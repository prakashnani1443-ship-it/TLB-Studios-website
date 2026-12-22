// Twelve chevrons of the TLB mark, sliced into blades. Every scene is one way
// of standing the same blades.
import { stage } from "@/lib/stage";
import {
  NO_TURN,
  lerp,
  mulQuat,
  rotate,
  smooth,
  turnX,
  turnY,
  type Quat,
  type V3,
} from "./maths";

export const LEVELS = 12;
/** Height of one level, and of the lowest one. */
export const CH = 1.5;
const Y0 = 0.5 + 26 / 16;
export const levelY = (j: number) => Y0 + CH * j;
/** Half the width of a chevron: the mark itself, with air between its two strokes. */
const HALF = 0.455;

/** Where one blade stands and how it is cut. */
export type Pose = {
  p: V3;
  q: Quat;
  /** scale, half width, half thickness */
  s: number;
  r: number;
  h: number;
  /** the part of the chevron that is drawn, from -1 to 1 */
  a: number;
  b: number;
  /** glass */
  g?: number;
};

export type Blade = {
  /** level, slice, slice as 0 to 1 */
  j: number;
  k: number;
  v: number;
};

export type LayoutName = "tower" | "deep" | "open" | "works" | "lab";

/* The open tower: five groups of levels, one for each capability, the first on top. */
const GROUP = [4, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0];
const APART = 0.95;
export const capabilityOf = (j: number) => GROUP[j];
/** The middle of one group, for a camera that looks at it alone. */
export const capabilityY = (c: number) => levelY((GROUP.indexOf(c) + GROUP.lastIndexOf(c)) / 2) + APART * (4 - c) - 0.6;
const openY = (j: number) => levelY(j) + APART * (4 - GROUP[j]);

const towerDepth = (j: number) => 1.9 - 0.03 * j;
const deepDepth = (j: number) => 3.2 - 0.12 * j;
const deepBack = (j: number) => -1.2 - 0.17 * j;

export function createLayouts(slices: number, caps: number[]) {
  const NL = slices;
  const blades: Blade[] = [];
  for (let j = 0; j < LEVELS; j++)
    for (let k = 0; k < NL; k++) blades.push({ j, k, v: (k + 0.5) / NL });

  /** How far apart the two buildings stand. Closer together on an upright phone. */
  const spread = { works: 8.6 };
  /* the capability being read steps forward */
  const forward = (j: number) => 0.8 * caps[GROUP[j]];

  /** Cyan bars sit in the joints: position and half depth. */
  const joints: Record<LayoutName, (j: number) => [number, number, number, number] | null> = {
    tower: (j) => [0, levelY(j), 0, towerDepth(j)],
    deep: (j) => [0, levelY(j), deepBack(j), deepDepth(j)],
    open: (j) => [0, openY(j), forward(j), towerDepth(j)],
    works: (j) => (j < 4 ? [0, levelY(j), 0, 1.7] : null),
    lab: (j) => [0, levelY(j) + 0.9 * j * stage.lab.lift, 0, 1.6],
  };

  /* The slow wave that runs through the tower. It never touches the front
     blade, which is always the exact mark. */
  const wave = (j: number, v: number, p = 0) =>
    0.5 + 0.5 * Math.sin(j * 0.5 + v * 4.6 + 1.2 * Math.sin(v * 2.6 - j * 0.33) + p);

  const stack = (j: number, v: number, depth: number, y = levelY(j), z = 0, amp = 0.15, len = 0.3): Pose => {
    const f = smooth(0.03, 0.34, 1 - v);
    const l = j ? 1 - len * f * wave(j, v, 2.2) : 1;
    return {
      p: [0, y, z + lerp(-depth, depth, v)],
      q: NO_TURN,
      s: 1,
      r: HALF - amp * f * wave(j, v),
      h: (depth / NL) * 0.93,
      a: -l,
      b: l,
    };
  };

  const layouts: Record<LayoutName, (e: Blade) => Pose> = {
    tower: ({ j, v }) => stack(j, v, towerDepth(j)),
    deep: ({ j, v }) => stack(j, v, deepDepth(j), levelY(j), deepBack(j), 0.18, 0.38),
    open: ({ j, v }) => stack(j, v, towerDepth(j), openY(j), forward(j), 0.12, 0.2),
    /* solid metal is live, glass is still being built */
    works: ({ j, k, v }) => {
      if (j < 5) return stack(j, v, 1.7, levelY(j), 0, 0.13, 0.26);
      const n = Math.min(j - 5, 3);
      const on = j < 9 && k % 4 === 1;
      const depth = 1.35;
      return {
        p: [spread.works, levelY(n), lerp(-depth, depth, v) + 0.1],
        q: NO_TURN,
        s: 1,
        r: on ? HALF : 0,
        h: 0.05,
        a: -1,
        b: 1,
        g: on ? 1 : 0,
      };
    },
    /* a name and three sliders shape this one */
    lab: ({ j, k, v }) => {
      const { turn, lift, bloom, wave: n } = stage.lab;
      const depth = lerp(2.1, 1.5, bloom);
      const f = smooth(0.03, 0.34, 1 - v);
      const w = 0.5 + 0.5 * Math.sin(j * n.f + v * n.g + n.p);
      const q = mulQuat(turnY(j * turn * 0.62), turnX(-bloom * 0.55 * (j / 11)));
      const o = rotate(q, [0, 0, lerp(-depth, depth, v)]);
      return {
        p: [o[0], levelY(j) + lift * 0.9 * j + o[1], o[2]],
        q,
        s: 1 + bloom * 0.34 * Math.sin(j * n.f * 1.3 + n.p) * f,
        r: HALF - n.a * f * w - (k % 4 > 2 ? 0.13 * f : 0),
        h: (depth / NL) * 0.98,
        a: -1 + n.l * f * (1 - w),
        b: 1 - n.l * f * w,
      };
    },
  };

  /** Where a building stands on the floor: x, z, half depth. */
  const feet: Record<LayoutName, V3> = {
    tower: [0, 0, towerDepth(0)],
    deep: [0, deepBack(0), deepDepth(0)],
    open: [0, 0, towerDepth(0)],
    works: [0, 0, 1.7],
    lab: [0, 0, 1.8],
  };

  return { blades, layouts, joints, feet, spread };
}
