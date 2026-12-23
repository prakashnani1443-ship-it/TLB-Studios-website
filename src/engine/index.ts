// The Architecture of Intelligence, in real time. Raw WebGL2, no libraries.
// The scroll position alone decides the picture: down builds, up takes apart,
// stopping holds. Cyan light is the machine at work, warm light is a person.
import { stage } from "@/lib/stage";
import {
  CH,
  LEVELS,
  createLayouts,
  levelY,
  middle,
  type Pose,
} from "./layouts";
import {
  ARM,
  H,
  NO_TURN,
  PI,
  RAD,
  clamp,
  lerp,
  lerp3,
  lerpQuat,
  norm4,
  smooth,
  smoother,
  turnY,
  turnZ,
  type Quat,
  type V3,
} from "./maths";
import { createRenderer, type Foot, type Shot } from "./renderer";
import {
  KEPT,
  createScenes,
  fitWords,
  scatter,
  type BuildWord,
  type Light,
  type Scene,
  type SceneId,
} from "./scenes";
import { drawWords, wordFont, type Words } from "./words";

const PHONE = 820;

/** One gesture for every change of scene: blades leave in order, the way a deck of cards is drawn across a table. */
function between(
  A: Pose,
  B: Pose,
  u: number,
  order: number,
  straight: boolean,
): Pose {
  const v = smoother(clamp(u * 1.5 - 0.5 * order));
  if (v <= 0) return A;
  if (v >= 1) return B;
  const arc = straight ? 0 : Math.sin(PI * v);
  return {
    p: [
      lerp(A.p[0], B.p[0], v),
      lerp(A.p[1], B.p[1], v) + arc * 1.1,
      lerp(A.p[2], B.p[2], v) + arc * 2.2 * (order - 0.5),
    ],
    q: lerpQuat(A.q, B.q, v),
    s: lerp(A.s, B.s, v),
    r: lerp(A.r, B.r, v),
    h: lerp(A.h, B.h, v),
    a: lerp(A.a, B.a, v),
    b: lerp(A.b, B.b, v),
    m: lerp(A.m ?? 0, B.m ?? 0, v),
    g: lerp(A.g ?? 0, B.g ?? 0, v),
    sk: lerp(A.sk ?? 0, B.sk ?? 0, v),
    far: lerp(A.far ?? 1, B.far ?? 1, v),
  };
}

/** Scenes whose tower stays standing while the camera moves on. */
const stands = (s: Scene) =>
  !s.loose && (s.lay === "deep" || s.lay === "tower");

type End = (why: "slow" | "lost") => void;

/** Builds the world inside host. Returns a function that takes it all down, or null without WebGL2. */
function build(host: HTMLElement, fail: End): (() => void) | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  const gone = new AbortController();
  const { signal } = gone;
  let stopped = false;
  let raf = 0;

  const touch = matchMedia("(hover: none)").matches;
  const phone = innerWidth <= PHONE;
  const slices = phone ? 16 : 24;
  const light: Light = {
    demo: Array<number>(LEVELS).fill(0),
    start: Array<number>(LEVELS).fill(0),
    pillar: [1, 0, 0],
    focus: 0,
    door: 0,
    room: 0,
  };
  const { blades, layouts, joints, spread, feet } = createLayouts(slices, light.pillar);
  const scenes = createScenes(light);
  const renderer = createRenderer(gl, phone);
  host.append(canvas);

  /* ---------- the page: scenes stand still in their sections ---------- */
  const sections = [...document.querySelectorAll<HTMLElement>("main > section")].filter(
    (s) => s.id in scenes,
  );
  const insides = sections.map((s) => s.firstElementChild as HTMLElement);
  const order = sections.map((s) => scenes[s.id as SceneId]);
  const shown: string[] = [];
  let edges: [number, number][] = [];

  const measure = () => {
    const vh = innerHeight;
    /* a text that is taller than the screen starts higher, so its end can always be read */
    insides.forEach(
      (n) => (n.style.top = `${Math.min(0, vh - n.offsetHeight)}px`),
    );
    edges = sections.map((s) => {
      const r = s.getBoundingClientRect();
      return [r.top + scrollY, r.bottom + scrollY - vh];
    });
    stage.dirty = true;
  };
  const show = (k: number, opacity: number) => {
    const value = opacity.toFixed(2);
    if (shown[k] === value) return;
    shown[k] = value;
    insides[k].style.opacity = value;
    insides[k].style.pointerEvents = opacity < 0.3 ? "none" : "";
  };

  /* ---------- labels that live on the blades ---------- */
  const labels = document.createElement("div");
  labels.className = "tags";
  host.append(labels);
  const label = (text: string, scene: "think" | "build", at: number) => {
    const node = document.createElement("span");
    node.textContent = text;
    node.className = scene;
    labels.append(node);
    return { node, scene, at, alpha: 0 };
  };
  const tags = [
    label("A message at 11 pm", "think", 0),
    label("Shade A2 or A3?", "think", 4),
    label("Ends on Sunday", "think", 8),
    label("Is 4 pm free?", "think", slices + 3),
    label("Below safe stock", "think", slices + 7),
    label("Who approves?", "think", slices + 11),
    label("A request arrives", "build", 6),
    label("It is understood", "build", 7),
    label("Records are checked", "build", 8),
    label("A draft is written", "build", 9),
    label("Rules are checked", "build", 10),
    label("A person approves", "build", 11),
  ];

  /* ---------- size ---------- */
  const family = getComputedStyle(document.body).fontFamily;
  let words: Words | undefined;
  let buildWord: BuildWord = { cap: 0, x: 0 };
  let upright = false;
  /* how much of the full resolution is drawn: a still picture gets all of it, a moving one what the machine can carry */
  const REST = 0;
  const MOVE = 1;
  const share = [1, touch ? 0.7 : 1];

  function size() {
    upright = innerWidth < innerHeight * 0.9;
    spread.pillars = upright ? 6.4 : 8.2;
    spread.works = upright ? 6.4 : 8.6;
    scenes.works.target[0] = spread.works / 2;
    /* a short phone needs the lower part for the words */
    const short = innerHeight < 740;
    scenes.pillars.distM = short ? 54 : 42;
    scenes.pillars.shiftM = [0, short ? 0.64 : 0.54];
    const { clientWidth: w, clientHeight: h } = canvas;
    const density = Math.min(
      devicePixelRatio || 1,
      phone ? 1.6 : 2,
      Math.max(0.8, Math.sqrt(4.2e6 / (w * h))),
    );
    renderer.resize(w * density, h * density, share);
    if (!words) return;
    buildWord = fitWords(scenes, words, renderer.aspect, upright);
    scatter(blades, scenes.learn.dist);
    stage.dirty = true;
  }

  /* keep it smooth on ordinary machines: lower the resolution, never the idea. A share that
     was lowered is tried again later, and after every failed try it waits twice as long. */
  const FLOOR = [0.8, 0.55];
  let counted = 0;
  let since = 0;
  let tooSlow = 0;
  let good = 0;
  let patience = 5;
  let tried = false;
  let mode = REST;
  function adapt(now: number, want: number) {
    if (want !== mode || now < 2500) {
      mode = want;
      counted = 0;
    }
    canvas.dataset.quality =
      share[mode].toFixed(2); /* seen by the speed checks */
    if (stage.still || now < 2500) return;
    if (!counted++) {
      since = now;
      return;
    }
    if (counted <= (mode === REST ? 24 : 32)) return;
    const ms = (now - since) / (counted - 1);
    counted = 0;
    if (ms >= 400) return; /* the page was asleep, not slow */
    const change = (by: number) => {
      share[mode] = clamp(share[mode] * by, FLOOR[mode], 1);
      renderer.reshape(mode, share[mode]);
    };
    /* at rest the picture is drawn every second time, so there is room for a slower one */
    if (ms > (mode === REST ? 46 : 21)) {
      if (tried) patience *= 2;
      tried = false;
      good = 0;
      if (share[mode] > FLOOR[mode]) change(0.86);
      else if (ms > 90 && ++tooSlow > 3) fail("slow");
    } else {
      tooSlow = 0;
      if (mode === MOVE && share[MOVE] < 1 && ms < 18 && ++good >= patience) {
        good = 0;
        tried = true;
        change(1.1);
      }
    }
  }

  /* ---------- one frame ---------- */
  let y = scrollY;
  let time = 8;
  let last = 0;
  let scrolledAt = 0;
  let odd = false;
  let sinceYes = 0;
  const crest = Array<number>(LEVELS).fill(0);
  const mouse = { x: 0, y: 0, atX: 0, atY: 0 };

  function frame(now: number) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    /* nothing but breath and slow light: every second picture is enough, and each one is sharper */
    const idle =
      mode === REST &&
      scrollY === y &&
      Math.abs(mouse.x - mouse.atX) + Math.abs(mouse.y - mouse.atY) < 0.03;
    if (idle && !stage.still && !stage.dirty && (odd = !odd)) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const { still } = stage;
    if (still && !stage.dirty) return;
    stage.dirty = false;
    if (!still) time += dt;

    /* follow the page closely, and jump when it jumps */
    const ease = still ? 1 : 1 - Math.exp(-dt * 7.5);
    y += (scrollY - y) * (Math.abs(scrollY - y) > innerHeight * 4 ? 1 : ease);
    if (Math.abs(scrollY - y) < 0.4) y = scrollY;
    else scrolledAt = now;
    mouse.atX += ((still ? 0 : mouse.x) - mouse.atX) * ease * 0.5;
    mouse.atY += ((still ? 0 : mouse.y) - mouse.atY) * ease * 0.5;

    /* which two scenes, and how far between them */
    let i = 0;
    while (i < order.length - 1 && y > edges[i + 1][0]) i++;
    let j = i;
    let u = 0;
    let progress = clamp(
      (y - edges[i][0]) / Math.max(1, edges[i][1] - edges[i][0]),
    );
    if (y > edges[i][1] && i < order.length - 1) {
      u = clamp((y - edges[i][1]) / (edges[i + 1][0] - edges[i][1]));
      if (still) u = u < 0.5 ? 0 : 1;
      progress = 1;
      if (u === 1) {
        i = j = i + 1;
        u = progress = 0;
      } else if (u > 0) j = i + 1;
    }
    const resting = i === j;
    const a = order[i];
    const b = order[j];
    const e = u * u * (3 - 2 * u);

    /* light climbs level by level: the demonstration in pairs, the enquiry word by word */
    const { demo } = stage;
    const toward = (now: number, want: number, speed: number) =>
      still ? want : now + (want - now) * (1 - Math.exp(-dt * speed));
    /* the moment of approval: one wave of light from the ground to the roof, then all of it stays lit */
    sinceYes = demo.done ? sinceYes + dt : 0;
    for (let k = 0; k < LEVELS; k++) {
      const step = k >> 1;
      const waiting = -1.7 - 0.35 * Math.sin(time * 2.4);
      const passed = sinceYes * 8 - k;
      crest[k] = demo.done && !still ? Math.exp(-(passed - 1) * (passed - 1) * 0.22) : 0;
      const want = demo.done
        ? passed > 0 || still
          ? 2.8 + 5 * crest[k]
          : 0.6
        : step < demo.step
          ? 0.95
          : step === demo.step
            ? step === 5
              ? waiting
              : 1.9
            : 0.03;
      light.demo[k] = toward(light.demo[k], want, demo.done ? 9 : 4);
      light.start[k] = toward(light.start[k], stage.words > k ? -1.15 : 0.05, 3);
    }
    light.door = toward(light.door, demo.done && (still || sinceYes > 1.3) ? 1.6 : 0, 3);
    light.room = toward(light.room, demo.done ? 0.55 : 0, demo.done ? 2 : 4);
    for (let k = 0; k < 3; k++)
      light.pillar[k] = toward(light.pillar[k], k === stage.pillar ? 1 : 0, 4.5);
    light.focus = spread.pillars * (light.pillar[2] - light.pillar[0]);

    /* words leave before the building moves */
    order.forEach((_, k) =>
      show(
        k,
        k === i
          ? resting
            ? 1
            : 1 - smooth(0.06, 0.4, u)
          : k === j
            ? smooth(0.62, 0.94, u)
            : 0,
      ),
    );

    adapt(now, still || now - scrolledAt > 160 ? REST : MOVE);

    /* ---------- camera ---------- */
    const camera = (s: Scene, p: number) => {
      const entering = s.id === "learn" ? (1 - smooth(0, 0.42, p)) * -30 : 0;
      const pick = <T>(phone: T | undefined, wide: T) =>
        upright ? (phone ?? wide) : wide;
      return {
        yaw: pick(s.yawM, s.yaw) + entering + s.creep[0] * (p - 0.5),
        pitch:
          pick(s.pitchM, s.pitch) + s.creep[1] * (p - 0.5) + entering * -0.16,
        dist: pick(s.distM, s.dist) + s.creep[2] * (p - 0.5),
        target: pick(s.targetM, s.target),
        shift: pick(s.shiftM, s.shift),
        fov: s.fov,
      };
    };
    const near = u < 0.5 ? a : b;
    const from = camera(a, progress);
    const to = camera(b, resting ? progress : 0);
    /* the hand of the visitor, and a slow breath when there is no hand */
    const hand =
      ({ learn: 11, think: 7, people: 2.5 } as Record<string, number>)[
        near.id
      ] ?? 5;
    const breath =
      near.id === "learn"
        ? touch && !still
          ? Math.pow(Math.sin(time * 0.42), 5) * 1.5
          : 0
        : Math.sin(time * 0.45) * (still ? 0 : touch ? 1 : 0.25);
    const hold =
      (a.id === "learn" ? smooth(0.4, 0.5, progress) : 1) * (1 - e) + e;
    const yaw =
      lerp(from.yaw, to.yaw, e) + mouse.atX * hand + breath * hand * 0.5 * hold;
    const pitch = lerp(from.pitch, to.pitch, e) + mouse.atY * hand * 0.3;
    const dist = Math.exp(lerp(Math.log(from.dist), Math.log(to.dist), e));
    const target = lerp3(from.target, to.target, e);
    const tan = Math.tan((lerp(from.fov, to.fov, e) / 2) * RAD);
    const floor = lerp(a.floor, b.floor, e);
    const eye: V3 = [
      target[0] + dist * Math.sin(yaw * RAD) * Math.cos(pitch * RAD),
      Math.max(floor + 0.35, target[1] + dist * Math.sin(pitch * RAD)),
      target[2] + dist * Math.cos(yaw * RAD) * Math.cos(pitch * RAD),
    ];

    /* ---------- blades ---------- */
    renderer.begin();
    const pose = (s: Scene, q: (typeof blades)[number]): Pose => {
      const l = (s.loose && q[s.loose]) || layouts[s.lay](q, time);
      const up = s.id === "action" ? crest[q.j] : 0;
      return up > 0.01 ? { ...l, s: l.s * (1 + 0.07 * up) } : l;
    };
    const stay = resting || (stands(a) && stands(b));
    const leaving = stay ? 1 : 1 - smooth(0, 0.16, u);
    const arriving = stay ? 1 : smooth(0.84, 1, u);
    const seams = Array.from({ length: LEVELS }, (_, k) => {
      if (k > LEVELS - 2) return 0;
      const next = b.seam(k, resting ? progress : 0);
      return stay
        ? lerp(a.seam(k, progress), next, e)
        : a.seam(k, progress) * leaving + next * arriving;
    });
    const door = resting
      ? a.door
      : a.door * (1 - smooth(0, 0.1, u)) + b.door * smooth(0.7, 1, u);
    const dress = near.loose
      ? near.loose === "found"
        ? 1
        : 0
      : joints[near.lay]
        ? 1
        : 0;

    const poses = blades.map((q) => {
      const A = pose(a, q);
      if (resting) return A;
      return between(
        A,
        pose(b, q),
        u,
        (q.j / LEVELS) * 0.62 + q.v * 0.38,
        stay,
      );
    });
    /* how closely each blade sits against the next: that is where they shade each other */
    const close: number[] = [];
    for (let k = 0; k < poses.length - 1; k++) {
      const A = poses[k];
      const B = poses[k + 1];
      const gap =
        Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]) -
        A.h * A.s -
        B.h * B.s;
      close[k] = (A.sk ?? 0) > 0.5 ? 0 : clamp(1 - gap / 0.4);
    }
    /* and how closely each level sits on the next: the joint between them is dark unless it is lit */
    const rise = slices * (near.lay === "three" ? 3 : 1);
    const tight = (k: number) => {
      const A = poses[k];
      const B = poses[k + rise];
      if (!A || !B || (A.sk ?? 0) > 0.5) return 0;
      const gap = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]) / A.s - CH;
      return clamp(1 - Math.abs(gap) / 0.9);
    };
    /* front blades first, so what they hide is never shaded */
    for (let n = 0; n < poses.length; n++) {
      const k = near.lay === "nave" ? n : poses.length - 1 - n;
      const l = poses[k];
      const q = blades[k];
      if (l.r < 0.02 || l.s < 0.02 || l.b - l.a < 0.004) continue;
      let low = 0;
      let high = 0;
      if (near.lay === "nave" && q.k % 6 === 3)
        low =
          (0.25 +
            1.5 * Math.pow(0.5 + 0.5 * Math.cos(q.w * 38 - time * 0.8), 6)) *
          leaving;
      if (dress) {
        const level = near.lay !== "three" ? q.j : q.j % 3 === 1 ? (q.j / 3) | 0 : LEVELS;
        low = level === 0 ? door * -1.1 : (seams[level - 1] ?? 0) * dress;
        high = (seams[level] ?? 0) * dress;
        const loosePart = near.loose === "found" && (q.j > 1 || q.k >= KEPT);
        if (loosePart || (near.lay === "works" && q.j > 4)) low = high = 0;
      }
      if (near.lay === "three" && q.j % 3 === 0) {
        const turn = (((q.j / 3) | 0) + q.v) / 4 * 2 * PI;
        high =
          (0.6 + 2 * light.pillar[0]) *
          Math.pow(Math.max(0, Math.cos(turn * 2 - time * 0.5)), 10) *
          leaving;
      }
      const g = l.g ?? 0;
      renderer.blades.add(
        // prettier-ignore
        [
          l.p[0], l.p[1], l.p[2], q.r,
          l.q[0], l.q[1], l.q[2], l.q[3],
          l.r, l.h, l.a, l.b,
          l.s, l.m ?? 0,
          k < poses.length - 1 ? poses[k + 1].r * close[k] : 0,
          k ? poses[k - 1].r * close[k - 1] : 0,
          low, high, g, 0,
          l.sk ?? 0, tight(k), tight(k - rise), l.far ?? 1,
        ],
        g > 0.02,
      );
    }

    /* ---------- light ---------- */
    type Block = {
      p: V3;
      q?: Quat;
      size: V3;
      /** place and angle on the mark, and scale */
      on?: [number, number, number, number];
      seed?: number;
      flow?: number;
      power: number;
      kind: 1 | 2 | 3;
    };
    const block = ({
      p,
      q = NO_TURN,
      size: z,
      on = [0, 0, 0, 1],
      seed = 0,
      flow = 0,
      power,
      kind,
    }: Block) =>
      renderer.blocks.add(
        // prettier-ignore
        [p[0], p[1], p[2], seed, q[0], q[1], q[2], q[3], z[0], z[1], z[2], 0, ...on, flow, power, 0, kind, 0, 0, 0, 0],
      );
    const quiet = resting && near.id !== "build" && near.id !== "action";
    const bars = (s: Scene, strength: number, p: number) => {
      const at = joints[s.lay];
      if (strength < 0.01 || s.loose || !at) return;
      for (let k = 0; k < LEVELS - 1; k++) {
        const power = (stay ? seams[k] : s.seam(k, p)) * strength;
        const z = at(k);
        if (Math.abs(power) < 0.015 || !z) continue;
        for (const side of [1, -1]) {
          const turn = side > 0 ? -PI / 4 : (-3 * PI) / 4;
          const cx = H * side * 1.15 * z[4];
          const cy = (-H * 0.62 + H * 0.53) * z[4];
          block({
            p: [z[0] + cx, z[1] + cy, z[2]],
            q: turnZ(turn),
            size: [0.64 * z[4], 0.014 * z[4], z[3] - 0.06],
            on: [cx / z[4], cy / z[4], turn, z[4]],
            seed: k * 0.13,
            flow: quiet ? -1 : 1,
            power,
            kind: 1,
          });
        }
      }
    };
    bars(a, stay ? 1 : leaving, progress);
    if (!stay) bars(b, arriving, 0);
    if (door > 0.02)
      block({
        p: [0, 0.7, -0.9],
        size: [1.5, 0.72, 0.03],
        power: door * 1.5,
        kind: 2,
      });
    const end =
      a.end * (resting ? 1 : leaving) + (resting ? 0 : b.end * arriving);
    if (end > 0.02)
      block({
        p: [0, 3, -54],
        size: [9, 8, 0.05],
        on: [0, 0, 0, 12],
        power: end * 2.4,
        kind: 2,
      });
    const visitors: [Scene, number][] = resting
      ? [[a, 1]]
      : [
          [a, 1 - smooth(0, 0.15, u)],
          [b, smooth(0.85, 1, u)],
        ];
    for (const [s, w] of visitors) {
      if (w <= 0.02) continue;
      for (const [x, z, tall] of s.people)
        block({
          p: [x, tall / 2 + s.floor, z],
          q: turnY(yaw * RAD),
          size: [tall * 0.22, tall / 2, 0.01],
          flow: s.door || s.end ? 1 : 0.5,
          power: w * 1.01,
          kind: 3,
        });
    }
    /* threads: which loose blades belong together */
    const thread =
      a.id === "think" && b.id === "learn"
        ? smooth(0.1, 0.8, u)
        : a.id === "learn"
          ? 1 - smooth(0.4, 0.56, progress)
          : a.id === "think"
            ? smooth(0.6, 1, progress) * 0.35
            : 0;
    if (thread > 0.02) {
      const parts = poses.filter(
        (_, k) => blades[k].j < 2 && blades[k].k < KEPT,
      );
      for (
        let k = 0;
        k < parts.length - 1 && k / parts.length <= thread * 1.4;
        k++
      ) {
        const A = middle(parts[k], ARM);
        const B = middle(parts[k + 1], ARM);
        const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
        const long = Math.hypot(d[0], d[1], d[2]) || 1;
        block({
          p: lerp3(A, B, 0.5),
          q: norm4([0, -d[2] / long, d[1] / long, 1.0001 + d[0] / long]),
          size: [long / 2, 0.0085, 0.0085],
          seed: (k * 0.618) % 1,
          flow: 1,
          power: 0.34 * Math.min(1, thread * 1.5),
          kind: 1,
        });
      }
    }

    /* ---------- draw ---------- */
    const presence = (id: SceneId) =>
      a.id === id
        ? resting
          ? 1
          : 1 - smooth(0.05, 0.5, u)
        : b.id === id
          ? smooth(0.45, 0.95, u)
          : 0;
    const wall = presence("build");
    const foot = (s: Scene, w: number): Foot[] =>
      s.loose || s.floor < 0 ? [] : feet(s.lay).map((at) => [...at, w]);
    const shot: Shot = {
      eye,
      target,
      dist,
      tan,
      floor,
      ground: resting ? foot(a, 1) : [...foot(a, 1 - e), ...foot(b, e)],
      time,
      shift: [
        lerp(from.shift[0], to.shift[0], e),
        lerp(from.shift[1], to.shift[1], e),
      ],
      day: lerp(a.day, b.day, smooth(0.25, 0.75, u)),
      fog: lerp(a.fog, b.fog, e),
      glow: [
        lerp(a.glow[0], b.glow[0], e) * (upright ? 0 : 1),
        lerp(a.glow[1], b.glow[1], e) + (upright ? 0.25 : 0),
      ],
      grain: still ? 0 : (now * 0.06) % 64,
      flat: (["think", "learn"] as const)
        .map((id) => ({
          word: words![id],
          rect: scenes[id].rect,
          alpha: presence(id),
        }))
        .filter((f) => f.alpha > 0.01),
      wall:
        wall > 0.01
          ? { word: words!.build, ...buildWord, alpha: wall }
          : undefined,
    };
    const view = renderer.matrixOf(shot);
    renderer.render(shot, view, mode);

    /* ---------- labels ---------- */
    const vw = innerWidth;
    const vh = canvas.clientHeight;
    const scattered =
      a.id === "think"
        ? resting
          ? smooth(0.02, 0.2, progress)
          : 1 - smooth(0.05, 0.3, u)
        : b.id === "think"
          ? smooth(0.8, 1, u)
          : 0;
    const built =
      a.id === "build" ? (resting ? 1 : 1 - smooth(0.02, 0.3, u)) : 0;
    tags.forEach((g, k) => {
      let alpha = scattered;
      if (g.scene === "build") {
        const turn = (g.at - 6) / 9;
        alpha = built * smooth(turn, turn + 0.12, progress);
      } else if (upright && k % 2) alpha = 0;
      if (alpha >= 0.01) {
        const p: V3 =
          g.scene === "think"
            ? middle(poses[g.at], ARM)
            : [2.35, levelY(g.at) - 1.1, 1.6];
        const [cx, cy, cw] = [0, 1, 3].map(
          (r) =>
            view[r] * p[0] +
            view[r + 4] * p[1] +
            view[r + 8] * p[2] +
            view[r + 12],
        );
        const X = ((cx / cw) * 0.5 + 0.5) * vw;
        const Y = (0.5 - (cy / cw) * 0.5) * vh;
        if (cw < 0.5 || X < 0 || X > vw - (upright ? 150 : 330) || Y < 80)
          alpha = 0;
        else
          g.node.style.transform = `translate(${X.toFixed(1)}px,${(Y - 12).toFixed(1)}px)`;
      } else alpha = 0;
      if (alpha !== g.alpha) g.node.style.opacity = String((g.alpha = alpha));
    });
  }

  /* ---------- listen ---------- */
  const listen = (target: EventTarget, type: string, run: (e: Event) => void) =>
    target.addEventListener(type, run, { signal, passive: true });
  listen(window, "pointermove", (event) => {
    const p = event as PointerEvent;
    if (p.pointerType !== "mouse") return;
    mouse.x = (p.clientX / innerWidth) * 2 - 1;
    mouse.y = (p.clientY / innerHeight) * 2 - 1;
  });
  listen(document, "scroll", () => (stage.dirty = true));
  listen(document, "visibilitychange", () => (counted = 0));
  let settle: ReturnType<typeof setTimeout>;
  listen(window, "resize", () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (stopped || !words) return;
      measure();
      words = drawWords(gl, family, innerWidth < innerHeight * 0.9, words);
      size();
    }, 120);
  });
  /* keyboard focus inside a scene brings that scene to rest */
  listen(document, "focusin", (event) => {
    const node = event.target as HTMLElement;
    const k = sections.findIndex((s) => s.contains(node));
    if (k < 0 || !edges[k] || !node.matches(":focus-visible")) return;
    const [top, bottom] = edges[k];
    if (scrollY < top - 2 || scrollY > bottom + 2)
      scrollTo({ top: top + (bottom - top) * 0.5, behavior: "instant" });
  });
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      fail("lost");
    },
    { signal },
  );
  const watcher = new ResizeObserver(measure);

  Promise.all([renderer.ready(), wordFont(family)]).finally(() => {
    if (stopped) return;
    words = drawWords(gl, family, innerWidth < innerHeight * 0.9);
    size();
    measure();
    watcher.observe(document.body);
    canvas.style.opacity = "1";
    raf = requestAnimationFrame(frame);
  });

  return () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    clearTimeout(settle);
    gone.abort();
    watcher.disconnect();
    insides.forEach(
      (n) => (n.style.opacity = n.style.pointerEvents = n.style.top = ""),
    );
    labels.remove();
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

/**
 * Starts the engine inside host and returns the way to stop it. Where it can
 * not run, or runs too slowly to be a pleasure, the page shows drawn stills.
 */
export function start(host: HTMLElement): () => void {
  const root = document.documentElement;
  const stills = (on: boolean) => root.classList.toggle("nogl", on);
  let stop: (() => void) | null = null;
  let retry: ReturnType<typeof setTimeout>;
  let losses = 0;

  const run = () => {
    stop = build(host, (why) => {
      stop?.();
      stills(true);
      /* phones take the graphics away from pages in the background: ask again */
      if (why === "lost" && ++losses < 4)
        retry = setTimeout(() => {
          stills(false);
          run();
        }, 1500);
    });
    if (!stop) stills(true);
  };

  /* ?still shows the drawn stills on purpose, for checks and screenshots */
  if (new URLSearchParams(location.search).has("still")) stills(true);
  else run();

  return () => {
    clearTimeout(retry);
    stop?.();
    stills(false);
  };
}
