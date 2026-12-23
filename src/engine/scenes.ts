// What each section of the page looks like: which monument, seen from where,
// in which light. Values that end in M replace the plain ones on an upright phone.
import { stage } from "@/lib/stage";
import { YC, levelY, type Blade, type LayoutName, type Pose } from "./layouts";
import {
  NO_TURN,
  PI,
  RAD,
  lerp,
  lerp3,
  mulQuat,
  randomFrom,
  smooth,
  turnY,
  turnZ,
  type V3,
} from "./maths";
import type { Word } from "./words";

export type SceneId =
  | "arrival"
  | "think"
  | "learn"
  | "build"
  | "pillars"
  | "action"
  | "works"
  | "lab"
  | "people"
  | "start";

export type Rect = [number, number, number, number];

export type Scene = {
  id: SceneId;
  lay: LayoutName;
  /** the blades float free instead of standing in the layout */
  loose?: "scattered" | "found";
  /** camera, in degrees and metres */
  yaw: number;
  pitch: number;
  dist: number;
  target: V3;
  fov: number;
  yawM?: number;
  pitchM?: number;
  distM?: number;
  targetM?: V3;
  /** where the monument sits on the screen */
  shift: [number, number];
  shiftM?: [number, number];
  /** how far the camera travels while the section is read: yaw, pitch, distance */
  creep: V3;
  fog: number;
  /** 0 is the deep blue of the page, 1 a blue room with the light on */
  day: number;
  floor: number;
  /** centre of the soft light behind everything */
  glow: [number, number];
  /** cyan light in joint j, p is progress through the section. Below zero is warm. */
  seam: (j: number, p: number) => number;
  /** warm light from the door, and from the far end of the nave */
  door: number;
  end: number;
  /** people for scale: x, z, height */
  people: V3[];
  /** place of the word on the screen */
  rect: Rect;
};

/** Everything a section may leave out. */
const PLAIN = {
  dist: 30,
  shift: [0, 0] as [number, number],
  creep: [0, 0, 0] as V3,
  day: 0,
  floor: 0,
  glow: [0, 0] as [number, number],
  seam: (() => 0) as Scene["seam"],
  door: 0,
  end: 0,
  people: [] as V3[],
  rect: [0, 0, 0, 0] as Rect,
};
type Written = Omit<Scene, "id" | keyof typeof PLAIN> & Partial<typeof PLAIN>;

export type Scenes = Record<SceneId, Scene>;

/** What the visitor changes, eased by the engine. */
export type Light = {
  /** the light of each level */
  demo: number[];
  start: number[];
  /** how much each pillar is the one being read, and where that is, in metres from the middle */
  pillar: number[];
  focus: number;
  /** the door that opens when a person approves */
  door: number;
  /** and the room around it fills with light */
  room: number;
};

export function createScenes(light: Light): Scenes {
  const written: Record<SceneId, Written> = {
    arrival: {
      lay: "deep",
      yaw: 33,
      pitch: -14.5,
      dist: 13.2,
      distM: 17.5,
      target: [0, 4.9, 0],
      fov: 58,
      shift: [0.47, 0],
      shiftM: [0.16, 0.56],
      creep: [-7, 0, -1.2],
      fog: 0.022,
      glow: [0.35, -0.1],
      seam: (j) => 1.25 * Math.exp(-j * 0.16),
      door: 1.5,
      people: [[0.62, 3.25, 0.62]],
    },
    think: {
      lay: "deep",
      loose: "scattered",
      yaw: -46,
      pitch: 7,
      target: [0, YC, -2.5],
      fov: 58,
      creep: [16, 0, 0],
      fog: 0.024,
      floor: -7.5,
    },
    learn: {
      lay: "tower",
      loose: "found",
      yaw: 0,
      pitch: 0,
      target: [0, YC, 0],
      fov: 58,
      fog: 0.019,
      floor: -7.5,
      seam: (j, p) => (j ? 0 : 1.5 * smooth(0.42, 0.62, p)),
    },
    build: {
      lay: "tower",
      yaw: 0,
      pitch: -2.2,
      target: [0, 9.6, 0],
      fov: 30,
      creep: [-5, 0, 0],
      fog: 0.0088,
      glow: [0, -0.45],
      seam: (j, p) => 1.25 * smooth(j / 15, j / 15 + 0.12, p + 0.12),
      people: [[0, 3.2, 0.62]],
    },
    pillars: {
      lay: "three",
      yaw: 0,
      pitch: 3,
      dist: 45,
      get target(): V3 {
        return [light.focus * 0.12, 4.1, 0];
      },
      fov: 30,
      shift: [-0.08, 0.46],
      yawM: 0,
      pitchM: 4,
      distM: 42,
      /* a phone is too narrow for three: the camera walks from one to the next */
      get targetM(): V3 {
        return [light.focus, 4.3, 0];
      },
      shiftM: [0, 0.54],
      creep: [-14, 0, 0],
      day: 0.3,
      fog: 0.0062,
      seam: (j) => (j < 3 ? 1.6 * light.pillar[1] : 0),
    },
    action: {
      lay: "tower",
      yaw: -28,
      pitch: -1,
      dist: 34,
      distM: 56,
      target: [0, 8.9, 0],
      fov: 36,
      shift: [0.52, 0.05],
      shiftM: [0.62, 0.4],
      creep: [8, 0, 0],
      fog: 0.0105,
      glow: [0.44, -0.3],
      seam: (j) => light.demo[j],
      get door() {
        return light.door;
      },
      get day() {
        return light.room;
      },
      people: [[0.62, 3.1, 0.62]],
    },
    works: {
      lay: "works",
      yaw: -20,
      pitch: 3,
      dist: 27,
      target: [4.3, 3.7, 0],
      fov: 36,
      shift: [0.17, 0.33],
      yawM: -14,
      distM: 60,
      targetM: [3.2, 3.7, 0],
      shiftM: [0, 0.56],
      creep: [14, 0, 0],
      fog: 0.0115,
      glow: [0.2, -0.1],
      seam: (j) => (j < 4 ? 1 : 0),
      people: [[-0.1, 2.9, 0.62]],
    },
    lab: {
      lay: "lab",
      yaw: -24,
      pitch: 2,
      dist: 33,
      distM: 60,
      target: [0, 9.2, 0],
      fov: 38,
      shift: [0.38, 0],
      shiftM: [0, 0.4],
      creep: [14, 0, 0],
      fog: 0.0098,
      glow: [0.35, -0.2],
      seam: () => 0.9 * (1 - 0.9 * smooth(0, 0.3, Math.abs(stage.lab.turn) + stage.lab.bloom)),
    },
    people: {
      lay: "nave",
      yaw: 5,
      /* a tall screen is narrow: stand nearer the middle, so the far light is never behind a wall */
      yawM: 2,
      pitch: -1.5,
      dist: 15,
      distM: 17,
      target: [0.2, 1.9, -8],
      fov: 50,
      shift: [0.34, -0.08],
      shiftM: [0, 0.4],
      creep: [-5, 0, -2],
      fog: 0.019,
      glow: [0.3, 0],
      end: 1,
      people: [[0.1, -9, 1.05]],
    },
    start: {
      lay: "deep",
      yaw: 0,
      pitch: -11,
      dist: 23,
      distM: 38,
      target: [0, 6.4, 0],
      fov: 52,
      shift: [0.4, -0.12],
      shiftM: [0.02, 0.9],
      creep: [-6, 0, 0],
      fog: 0.0145,
      glow: [0.4, -0.35],
      door: 0.9,
      seam: (j) => light.start[j],
      people: [[0, 4, 0.62]],
    },
  };
  return Object.fromEntries(
    /* assigned the other way round, so a value that is read live stays live */
    Object.entries(written).map(([id, s]) => {
      const rest = Object.fromEntries(Object.entries(PLAIN).filter(([key]) => !(key in s)));
      return [id, Object.assign(s, rest, { id })];
    }),
  ) as unknown as Scenes;
}

/** Height of the word BUILD, in metres, and how far its missing I is from the middle. */
export type BuildWord = { cap: number; x: number };

/** Stands the camera of Think, Learn and Build so that the monument becomes the missing letter. */
export function fitWords(
  scenes: Scenes,
  words: { think: Word; learn: Word; build: Word },
  aspect: number,
  upright: boolean,
): BuildWord {
  const half = (s: Scene) => Math.tan((s.fov / 2) * RAD);
  /* cap height is a share of half the screen */
  const place = (w: Word, cap: number, x: number, y: number): Rect => [
    x,
    y,
    (w.w * cap) / (2 * aspect),
    (w.h * cap) / 2,
  ];

  const { think, learn, build } = scenes;
  const cap = upright
    ? Math.min(0.36, (1.5 * aspect) / words.learn.w)
    : (1.6 * aspect) / words.learn.w;
  learn.rect = place(words.learn, cap, upright ? 0 : -0.03, upright ? 0.18 : 0.12);
  learn.dist = learn.distM = 66 / 16 / (cap * half(learn));
  learn.shift = learn.shiftM = [
    learn.rect[0] + (words.learn.gapX / words.learn.w - 0.5) * 2 * learn.rect[2],
    learn.rect[1] + (words.learn.gapY / words.learn.h - 0.5) * 2 * learn.rect[3],
  ];

  think.dist = think.distM = learn.dist * 1.12;
  think.rect = place(
    words.think,
    ((upright ? 1.7 : 1.74) * aspect) / words.think.w,
    upright ? 0 : -0.03,
    upright ? 0.2 : 0.14,
  );
  think.shift = think.shiftM = [0, upright ? 0.16 : 0];

  const tall = upright ? 5.6 : 8.4;
  const need = (words.build.w * tall) / (upright ? 0.93 : 0.82) / aspect;
  build.dist = build.distM = Math.max(need, upright ? 0 : 25.5) / (2 * half(build));
  build.fog = 0.37 / build.dist;
  build.shift = build.shiftM = [0, upright ? 0.16 : 0.13];
  build.target = [0, upright ? 8 : 9.6, 0];
  return { cap: tall, x: (words.build.w / 2) * tall - words.build.gapX * tall };
}

/** Pieces of the first two chevrons that keep their place on the line of sight. */
export const KEPT = 13;

/** Scatters the blades so that, from one exact place, the loose parts still draw the mark. */
export function scatter(blades: Blade[], eyeDistance: number) {
  const random = randomFrom(4242);
  const eye: V3 = [0, YC, eyeDistance];
  let q = 0;
  const arm = [0.24, 0.36, 0.45, 0.53, 0.64, 0.74];
  const cuts = [0, 1].map(() => {
    const side = () => arm.map((v, i) => (i ? v + (random() - 0.5) * 0.05 : v));
    return [
      -1,
      ...side()
        .reverse()
        .map((v) => -v),
      ...side(),
      1,
    ];
  });
  blades.forEach((e) => {
    if (e.j < 2 && e.k < KEPT) {
      const k = Math.exp(lerp(Math.log(0.5), Math.log(2), (q++ * 0.618) % 1));
      e.scattered = e.found = {
        p: lerp3(eye, [0, levelY(e.j), 0], k),
        q: NO_TURN,
        s: k,
        r: 0.5,
        h: 0.045,
        a: cuts[e.j][e.k],
        b: Math.min(1, cuts[e.j][e.k + 1]),
        sk: 1,
        m: 0.85,
      };
      return;
    }
    /* the order of these random numbers decides the picture: do not sort them */
    const angle = random() * PI * 2;
    const far = q++ % 5 > 1;
    const k = far
      ? lerp(2.2, 4.4, random())
      : Math.exp(lerp(Math.log(0.85), Math.log(2.2), random()));
    const away = lerp(4.6, 14, Math.sqrt(random()));
    const size = lerp(0.35, 1.15, random()) * (far ? 1.2 : k);
    const side = random() < 0.5 ? -1 : 1;
    const c0 = lerp(0.04, 0.6, random());
    const c1 = c0 + lerp(0.12, 0.36, random());
    const whole = random() < 0.34;
    const turn = mulQuat(turnY((random() - 0.5) * 1.6), turnZ((random() - 0.5) * 0.9));
    const scattered: Pose = {
      p: lerp3(eye, [Math.cos(angle) * away, YC + Math.sin(angle) * away * 0.75, 0], k),
      q: turn,
      s: size,
      r: 0.5,
      h: 0.06,
      a: whole ? -1 : side > 0 ? c0 : -c1,
      b: whole ? 1 : side > 0 ? c1 : -c0,
      sk: 1,
    };
    e.scattered = scattered;
    e.found = {
      ...scattered,
      p: lerp3(
        eye,
        [Math.cos(angle) * (away + 11), YC + Math.sin(angle) * (away + 8), 0],
        k * 1.4 + 1.3,
      ),
      q: mulQuat(turnY(0.7), turn),
    };
  });
}
