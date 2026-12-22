// What each section of the page looks like: how the one tower stands, seen from
// where, in which light. Values that end in M replace the plain ones on an upright phone.
import { stage } from "@/lib/stage";
import { capabilityOf, capabilityY, type LayoutName } from "./layouts";
import { smooth, type V3 } from "./maths";

export type SceneId =
  | "top"
  | "capabilities"
  | "demo"
  | "work"
  | "about"
  | "contact"
  | "lab";

export type Scene = {
  id: SceneId;
  lay: LayoutName;
  /** camera, in degrees and metres. Always from a corner, so front and side are both seen. */
  yaw: number;
  pitch: number;
  dist: number;
  target: V3;
  fov: number;
  yawM?: number;
  pitchM?: number;
  distM?: number;
  targetM?: V3;
  /** where the tower sits on the screen */
  shift: [number, number];
  shiftM?: [number, number];
  /** how far the camera travels while the section is read: yaw, pitch, distance */
  creep: V3;
  fog: number;
  /** centre of the soft light behind everything */
  glow: [number, number];
  /** cyan light in joint j. Below zero is warm. */
  seam: (j: number) => number;
  /** warm light from the door */
  door: number;
  /** people for scale: x, z, height */
  people: V3[];
};

/** Everything a section may leave out. */
const PLAIN = {
  creep: [0, 0, 0] as V3,
  seam: (() => 0) as Scene["seam"],
  door: 0,
  people: [] as V3[],
};
type Written = Omit<Scene, "id" | keyof typeof PLAIN> & Partial<typeof PLAIN>;

export type Scenes = Record<SceneId, Scene>;

/** Light that the page switches and the engine eases. */
export type Light = { caps: number[]; demo: number[]; words: number[] };

export function createScenes(light: Light): Scenes {
  const written: Record<SceneId, Written> = {
    top: {
      lay: "deep",
      yaw: 38,
      pitch: -3,
      dist: 25,
      distM: 37,
      target: [0, 6.6, 0],
      fov: 36,
      shift: [0.49, 0],
      shiftM: [0.1, 0.5],
      creep: [-6, 2, -1.5],
      fog: 0.0075,
      glow: [0.42, -0.05],
      seam: (j) => 0.9 * Math.exp(-j * 0.3),
      door: 1.3,
      people: [[0.9, 3.4, 0.62]],
    },
    capabilities: {
      lay: "open",
      yaw: 44,
      pitch: 9,
      dist: 55,
      distM: 34,
      target: [0, 11, 0],
      /* a phone is too narrow for the whole tower: the camera goes to the group being read */
      get targetM(): V3 {
        return [0, light.caps.reduce((y, on, c) => y + on * capabilityY(c), 0), 0];
      },
      fov: 30,
      shift: [0.5, -0.06],
      shiftM: [0, 0.6],
      creep: [-14, 0, 0],
      fog: 0.0045,
      glow: [0.5, 0],
      seam: (j) =>
        capabilityOf(j) === capabilityOf(j + 1) ? 1.7 * light.caps[capabilityOf(j)] : 0,
    },
    demo: {
      lay: "tower",
      yaw: 30,
      pitch: 6,
      dist: 48,
      distM: 60,
      target: [0, 9.2, 0],
      fov: 30,
      shift: [0.66, -0.05],
      shiftM: [0.62, 0.4],
      creep: [-6, 0, 0],
      fog: 0.0045,
      glow: [0.6, -0.1],
      seam: (j) => light.demo[j],
    },
    work: {
      lay: "works",
      yaw: 28,
      pitch: 8,
      dist: 28.5,
      distM: 54,
      target: [4.3, 3.7, 0],
      targetM: [3.2, 3.7, 0],
      fov: 32,
      shift: [0.28, 0.3],
      shiftM: [0, 0.34],
      creep: [-10, 0, 0],
      fog: 0.006,
      glow: [0.3, 0.1],
      seam: (j) => (j < 4 ? 0.7 : 0),
      people: [[-0.1, 2.9, 0.62]],
    },
    about: {
      lay: "deep",
      yaw: 34,
      pitch: 5,
      dist: 12.5,
      distM: 19,
      target: [0.3, 2, 0.6],
      fov: 36,
      shift: [0.52, -0.1],
      shiftM: [0, 0.52],
      creep: [-8, 0, -1],
      fog: 0.012,
      glow: [0.4, 0.1],
      door: 1.7,
      people: [[0.35, 2.6, 0.85]],
    },
    contact: {
      lay: "deep",
      yaw: 30,
      pitch: 7,
      dist: 47,
      distM: 76,
      target: [0, 8.8, 0],
      fov: 30,
      shift: [0.5, -0.05],
      shiftM: [0.05, 0.53],
      creep: [-8, 0, 0],
      fog: 0.0045,
      glow: [0.48, -0.1],
      door: 0.9,
      seam: (j) => light.words[j],
      people: [[0, 4, 0.62]],
    },
    lab: {
      lay: "lab",
      yaw: 30,
      pitch: 7,
      dist: 46,
      distM: 66,
      target: [0, 9.4, 0],
      fov: 30,
      shift: [0.42, 0],
      shiftM: [0, 0.4],
      fog: 0.0045,
      glow: [0.42, -0.1],
      seam: () => 0.7 * (1 - 0.9 * smooth(0, 0.3, Math.abs(stage.lab.turn) + stage.lab.bloom)),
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
