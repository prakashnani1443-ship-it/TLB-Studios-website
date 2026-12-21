// Twelve chevrons of the TLB mark, sliced into blades. Every monument on the
// page is one way of standing the same blades.
import { stage } from "@/lib/stage";
import {
  H,
  NO_TURN,
  PI,
  cross,
  lerp,
  mulQuat,
  norm,
  quatFromAxes,
  randomFrom,
  rotate,
  smooth,
  turnX,
  turnY,
  turnZ,
  type Quat,
  type V3,
} from "./maths";

export const LEVELS = 12;
/** Height of one level, of the lowest level, and of the centre of the mark. */
const CH = 1.5;
const Y0 = 0.5 + 26 / 16;
export const YC = 33 / 16;
export const levelY = (j: number) => Y0 + CH * j;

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
  /** silver, glass, and free of its neighbours */
  m?: number;
  g?: number;
  sk?: number;
};

export type Blade = {
  /** level, slice, slice as 0 to 1, place in the whole as 0 to 1 */
  j: number;
  k: number;
  v: number;
  w: number;
  r: number;
  /** Think: scattered. Learn: only the parts that matter are left. */
  scattered?: Pose;
  found?: Pose;
};

export type LayoutName =
  "tower" | "deep" | "three" | "iris" | "wall" | "shell" | "works" | "lab" | "nave";

const towerDepth = (j: number) => 1.75 - 0.03 * j;
const deepDepth = (j: number) => 3.2 - 0.12 * j;

/** Cyan bars sit in the joints of anything that stands like a tower: position and half depth. */
export const joints: Partial<
  Record<LayoutName, (j: number) => [number, number, number, number] | null>
> = {
  tower: (j) => [0, levelY(j), 0, towerDepth(j)],
  deep: (j) => [0, levelY(j), -1.2 - 0.17 * j, deepDepth(j)],
  works: (j) => (j < 4 ? [0, levelY(j), 0, 1.7] : null),
  lab: (j) => [0, levelY(j) + 0.9 * j * stage.lab.lift, 0, 1.6],
};

export function createLayouts(slices: number) {
  const NL = slices;
  const random = randomFrom(7);
  const blades: Blade[] = [];
  for (let j = 0; j < LEVELS; j++)
    for (let k = 0; k < NL; k++)
      blades.push({
        j,
        k,
        v: (k + 0.5) / NL,
        w: (j * NL + k + 0.5) / (LEVELS * NL),
        r: random(),
      });

  /** How far apart things stand. Closer together on an upright phone. */
  const spread = { pillars: 8, works: 8.6 };

  /* The slow wave that runs through every monument. It never touches the front
     blade, which is always the exact mark. */
  const wave = (j: number, v: number, p = 0) =>
    0.5 + 0.5 * Math.sin(j * 0.5 + v * 4.6 + 1.2 * Math.sin(v * 2.6 - j * 0.33) + p);

  const stack = (
    j: number,
    v: number,
    depth: number,
    x = 0,
    z = 0,
    amp = 0.17,
    len = 0.34,
  ): Pose => {
    const f = smooth(0.03, 0.34, 1 - v);
    const l = j ? 1 - len * f * wave(j, v, 2.2) : 1;
    return {
      p: [x, levelY(j), z + lerp(-depth, depth, v)],
      q: NO_TURN,
      s: 1,
      r: 0.5 - amp * f * wave(j, v),
      h: (depth / NL) * 0.64,
      a: -l,
      b: l,
    };
  };

  /** Blades standing round a ring, every point turned to the centre. */
  const ring = (
    a: number,
    cx: number,
    cy: number,
    radius: number,
    s: number,
    cut: { r: number; h: number; l?: number; m?: number },
  ): Pose => {
    const c = Math.cos(a);
    const n = Math.sin(a);
    const l = cut.l ?? 1;
    return {
      p: [cx + c * radius, cy + n * radius, 0],
      q: quatFromAxes([0, 0, -1], [-c, -n, 0], [-n, c, 0]),
      s,
      r: cut.r,
      h: cut.h,
      a: -l,
      b: l,
      m: cut.m ?? 0,
    };
  };

  /** Blades wound along a growing spiral: the shell. */
  const tube = (w: number, t: number, cx: number, cy: number, size: number, n: number): Pose => {
    const a = -0.9 + w * 8.1 + t * 0.03;
    const g = Math.exp((w - 1) * 1.75) * size;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const radius = 3.5 * g;
    const along = norm([-s + 0.28 * c, c + 0.28 * s, -0.1]);
    const x = norm(cross(norm([c, s, 0]), along));
    const y = cross(along, x);
    return {
      p: [cx + c * radius, cy + s * radius, (w - 1) * 2.2 * size],
      q: mulQuat(quatFromAxes(x, y, along), turnZ(w * 3.4 + 0.25 * Math.sin(w * 9 + t * 0.25))),
      s: g * 1.02,
      r: 0.3 + 0.14 * Math.sin(w * 21),
      h: ((3.5 * 8.1) / n) * 0.36,
      a: -1,
      b: 1,
      m: smooth(0.25, 0.95, w),
    };
  };

  const layouts: Record<LayoutName, (e: Blade, t: number) => Pose> = {
    tower: ({ j, v }) => stack(j, v, towerDepth(j)),
    deep: ({ j, v }) => stack(j, v, deepDepth(j), 0, -1.2 - 0.17 * j, 0.2, 0.42),
    /* one third of the blades for each pillar */
    three: (e, t) => {
      const { j, v } = e;
      const n = (j / 3) | 0;
      const w = (n + v) / 4;
      const PX = spread.pillars;
      const PY = 4.05;
      if (j % 3 === 0)
        return ring(w * PI * 2 + t * 0.05, -PX + 0.2, PY, 2.3, 0.74, {
          r: 0.3 + 0.1 * Math.sin(w * PI * 6 - t * 0.4),
          h: 0.055,
          m: 1,
        });
      if (j % 3 === 1)
        return {
          ...stack(n, v, 1.5, 0, 0, 0, 0),
          p: [0, Y0 * 1.22 + CH * 1.22 * n, lerp(-1.8, 1.8, v)],
          s: 1.22,
          r: e.k % 6 < 4 ? 0.5 : 0.38,
          h: (1.8 / NL / 1.22) * 0.98,
        };
      return tube(w, t, PX - 1.5, PY - 0.35, 0.98, 4 * NL);
    },
    iris: ({ w, k }, t) => {
      const odd = k & 1;
      const a = w * PI * 2 + t * 0.04;
      const b = 0.5 + 0.5 * Math.sin(a * 3 - t * 0.35);
      return ring(a, 0, 6.55, odd ? 4.35 : 4.75, odd ? 0.98 + 0.14 * b : 1.02, {
        r: odd ? 0.2 + 0.1 * b : 0.34 + 0.12 * b,
        h: odd ? 0.05 : 0.075,
        l: odd ? 1 : 0.92 - 0.2 * b,
        m: odd ? 0 : 1,
      });
    },
    wall: ({ j, k, v }) => {
      const c = j % 4;
      const down = c & 1;
      const y = Y0 + 1.5 * ((j / 4) | 0);
      return {
        p: [(c - 1.5) * 3.25, down ? y - 1.625 : y, lerp(-1.9, 1.9, v)],
        q: down ? turnZ(PI) : NO_TURN,
        s: 1,
        r: k % 6 < 3 ? 0.5 : 0.36,
        h: (1.9 / NL) * 0.99,
        a: -1,
        b: 1,
      };
    },
    shell: ({ w }, t) => tube(w, t, 0.3, 6.2, 1.62, LEVELS * NL),
    /* solid metal is live, glass is still being built */
    works: ({ j, k, v }) => {
      if (j < 5) return stack(j, v, 1.7, 0, 0, 0.15, 0.3);
      const first = j < 9;
      const n = first ? j - 5 : j - 9;
      const on = k % 4 === 1;
      const depth = first ? 1.35 : 1.5;
      return {
        p: [first ? spread.works : spread.works * 2, levelY(n), lerp(-depth, depth, v) + 0.1],
        q: NO_TURN,
        s: 1,
        r: on ? 0.48 : 0,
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
        r: 0.5 - n.a * f * w - (k % 4 > 2 ? 0.13 * f : 0),
        h: (depth / NL) * 0.98,
        a: -1 + n.l * f * (1 - w),
        b: 1 - n.l * f * w,
      };
    },
    nave: ({ w, k }) => {
      const s = 2.15 + 0.16 * Math.sin(w * 26);
      return {
        p: [0, 2.125 * s - 0.02, 11 - w * 62],
        q: NO_TURN,
        s,
        r: k % 6 ? 0.3 + 0.1 * Math.sin(w * 26 + 1) : 0.5,
        h: 0.03,
        a: -1,
        b: 1,
      };
    },
  };

  return { blades, layouts, spread };
}

/** Where the middle of a drawn piece is, for threads and labels. */
export const middle = (l: Pose, arm: number): V3 => {
  const u = ((l.a + l.b) / 2) * arm;
  const o = rotate(l.q, [H * u * l.s, -H * Math.abs(u) * l.s, 0]);
  return [l.p[0] + o[0], l.p[1] + o[1], l.p[2] + o[2]];
};
