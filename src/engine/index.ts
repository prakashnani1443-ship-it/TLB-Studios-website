// The tower, in real time. Raw WebGL2, no libraries. The scroll position alone
// decides the picture: the camera walks once round one building while it opens,
// works, stands beside the next one, and closes again. Cyan light is the machine
// at work, warm light is a person.
import { stage } from "@/lib/stage";
import { CH, LEVELS, createLayouts, type Pose } from "./layouts";
import {
  H,
  NO_TURN,
  PI,
  RAD,
  clamp,
  lerp,
  lerp3,
  lerpQuat,
  smooth,
  smoother,
  turnY,
  turnZ,
  type Quat,
  type V3,
} from "./maths";
import { createRenderer, type Foot, type Shot } from "./renderer";
import { createScenes, type Scene, type SceneId } from "./scenes";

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
    g: lerp(A.g ?? 0, B.g ?? 0, v),
  };
}

/** Scenes whose tower stays standing while the camera moves on. */
const stands = (s: Scene) => s.lay === "deep" || s.lay === "tower" || s.lay === "open";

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
  const slices = innerWidth <= PHONE ? 16 : 24;
  const light = {
    caps: Array<number>(5).fill(0),
    demo: Array<number>(LEVELS).fill(0),
    words: Array<number>(LEVELS).fill(0),
  };
  const { blades, layouts, joints, feet, spread } = createLayouts(slices, light.caps);
  const scenes = createScenes(light);
  const renderer = createRenderer(gl);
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

  /* ---------- size ---------- */
  let upright = false;
  /* how much of the full resolution is drawn: a still picture gets all of it, a moving one what the machine can carry */
  const REST = 0;
  const MOVE = 1;
  const share = [1, touch ? 0.8 : 1];

  function size() {
    upright = innerWidth < innerHeight * 0.9;
    spread.works = upright ? 6.4 : 8.6;
    scenes.work.target[0] = spread.works / 2;
    const { clientWidth: w, clientHeight: h } = canvas;
    const density = Math.min(
      devicePixelRatio || 1,
      2,
      Math.max(0.8, Math.sqrt(4.2e6 / (w * h))),
    );
    renderer.resize(w * density, h * density, share);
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

    /* light follows the capability being read, the step of the demonstration, the words of the enquiry */
    const { demo } = stage;
    const toward = (list: number[], k: number, want: number, speed: number) => {
      list[k] += (want - list[k]) * (still ? 1 : 1 - Math.exp(-dt * speed));
    };
    light.caps.forEach((_, k) => toward(light.caps, k, k === stage.cap ? 1 : 0, 5));
    for (let k = 0; k < LEVELS; k++) {
      const step = k >> 1;
      const waiting = -1.5 - 0.35 * Math.sin(time * 2.4);
      const want = demo.done
        ? 1
        : step < demo.step
          ? 0.6
          : step === demo.step
            ? step === 5
              ? waiting
              : 1.4
            : 0.03;
      toward(light.demo, k, want, 4);
      toward(light.words, k, stage.words > k ? -1.15 : 0.05, 3);
    }

    /* words leave before the building moves */
    order.forEach((_, k) => {
      if (k === i) return show(k, resting ? 1 : 1 - smooth(0.06, 0.4, u));
      if (k === j) return show(k, smooth(0.62, 0.94, u));
      show(k, 0);
    });

    adapt(now, still || now - scrolledAt > 160 ? REST : MOVE);

    /* ---------- camera ---------- */
    const camera = (s: Scene, p: number) => {
      const pick = <T>(phone: T | undefined, wide: T) =>
        upright ? (phone ?? wide) : wide;
      return {
        yaw: pick(s.yawM, s.yaw) + s.creep[0] * (p - 0.5),
        pitch: pick(s.pitchM, s.pitch) + s.creep[1] * (p - 0.5),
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
    const HAND = 4;
    const breath = Math.sin(time * 0.4) * (still ? 0 : touch ? 0.8 : 0.25);
    const yaw =
      lerp(from.yaw, to.yaw, e) + (mouse.atX + breath * 0.5) * HAND;
    const pitch = lerp(from.pitch, to.pitch, e) + mouse.atY * HAND * 0.3;
    const dist = Math.exp(lerp(Math.log(from.dist), Math.log(to.dist), e));
    const target = lerp3(from.target, to.target, e);
    const tan = Math.tan((lerp(from.fov, to.fov, e) / 2) * RAD);
    const eye: V3 = [
      target[0] + dist * Math.sin(yaw * RAD) * Math.cos(pitch * RAD),
      Math.max(0.35, target[1] + dist * Math.sin(pitch * RAD)),
      target[2] + dist * Math.cos(yaw * RAD) * Math.cos(pitch * RAD),
    ];

    /* ---------- blades ---------- */
    renderer.begin();
    const stay = resting || (stands(a) && stands(b));
    const leaving = stay ? 1 : 1 - smooth(0, 0.16, u);
    const arriving = stay ? 1 : smooth(0.84, 1, u);
    const seams = Array.from({ length: LEVELS }, (_, k) => {
      if (k > LEVELS - 2) return 0;
      const next = b.seam(k);
      return stay
        ? lerp(a.seam(k), next, e)
        : a.seam(k) * leaving + next * arriving;
    });
    const door = resting
      ? a.door
      : a.door * (1 - smooth(0, 0.1, u)) + b.door * smooth(0.7, 1, u);
    const poses = blades.map((q) => {
      const A = layouts[a.lay](q);
      if (resting) return A;
      return between(
        A,
        layouts[b.lay](q),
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
      close[k] = clamp(1 - gap / 0.4);
    }
    /* and how closely each level sits on the next: the joint between them is dark unless it is lit */
    const tight = (k: number) => {
      const A = poses[k];
      const B = poses[k + slices];
      if (!A || !B) return 0;
      const gap = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]) - CH;
      return clamp(1 - Math.abs(gap) / 0.9);
    };
    /* front blades first, so what they hide is never shaded */
    for (let n = 0; n < poses.length; n++) {
      const k = poses.length - 1 - n;
      const l = poses[k];
      const q = blades[k];
      if (l.r < 0.02 || l.s < 0.02 || l.b - l.a < 0.004) continue;
      const lit = near.lay !== "works" || q.j < 5;
      const low = !lit ? 0 : q.j ? seams[q.j - 1] : door * -1.1;
      const high = lit ? seams[q.j] : 0;
      const g = l.g ?? 0;
      renderer.blades.add(
        // prettier-ignore
        [
          l.p[0], l.p[1], l.p[2], (k * 0.618) % 1,
          l.q[0], l.q[1], l.q[2], l.q[3],
          l.r, l.h, l.a, l.b,
          l.s, tight(k),
          k < poses.length - 1 ? poses[k + 1].r * close[k] : 0,
          k ? poses[k - 1].r * close[k - 1] : 0,
          low, high, g, tight(k - slices),
          0, 0, 0, 0,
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
    const quiet = resting && near.id !== "demo";
    const bars = (s: Scene, strength: number, next = s) => {
      const at = joints[s.lay];
      if (strength < 0.01) return;
      for (let k = 0; k < LEVELS - 1; k++) {
        const power = (stay ? seams[k] : s.seam(k)) * strength;
        const here = at(k);
        const there = joints[next.lay](k);
        if (Math.abs(power) < 0.015 || !here || !there) continue;
        const z = here.map((v, n) => lerp(v, there[n], e));
        for (const side of [1, -1]) {
          const turn = side > 0 ? -PI / 4 : (-3 * PI) / 4;
          const cx = H * side * 1.15;
          const cy = -H * 0.62 + H * 0.53;
          block({
            p: [z[0] + cx, z[1] + cy, z[2]],
            q: turnZ(turn),
            size: [0.64, 0.014, z[3] - 0.06],
            on: [cx, cy, turn, 1],
            seed: k * 0.13,
            flow: quiet ? -1 : 1,
            power,
            kind: 1,
          });
        }
      }
    };
    bars(a, stay ? 1 : leaving, stay ? b : a);
    if (!stay) bars(b, arriving);
    if (door > 0.02)
      block({
        p: [0, 0.7, -0.9],
        size: [1.5, 0.72, 0.03],
        power: door * 1.5,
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
          p: [x, tall / 2, z],
          q: turnY(yaw * RAD),
          size: [tall * 0.22, tall / 2, 0.01],
          flow: s.door ? 1 : 0.5,
          power: w * 1.01,
          kind: 3,
        });
    }
    /* where each building meets the floor */
    const foot = (s: Scene, w: number): Foot[] => [
      [...feet[s.lay], w],
      ...(s.lay === "works" ? [[spread.works, 0.1, 1.35, w * 0.5] as Foot] : []),
    ];
    const ground: Foot[] = resting ? foot(a, 1) : [...foot(a, 1 - e), ...foot(b, e)];

    /* ---------- draw ---------- */
    const shot: Shot = {
      eye,
      target,
      dist,
      tan,
      ground,
      time,
      shift: [
        lerp(from.shift[0], to.shift[0], e),
        lerp(from.shift[1], to.shift[1], e),
      ],
      fog: lerp(a.fog, b.fog, e),
      glow: [
        lerp(a.glow[0], b.glow[0], e) * (upright ? 0 : 1),
        lerp(a.glow[1], b.glow[1], e) + (upright ? 0.25 : 0),
      ],
      grain: still ? 0 : (now * 0.06) % 64,
    };
    const view = renderer.matrixOf(shot);
    renderer.render(shot, view, mode);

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
      if (stopped) return;
      measure();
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

  renderer.ready().then(() => {
    if (stopped) return;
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
