export type V3 = [number, number, number];
export type Quat = [number, number, number, number];

/** Half of the square root of two: the slope of the mark. */
export const H = Math.SQRT1_2;
export const PI = Math.PI;
export const RAD = PI / 180;
/** Length of one arm of the mark's chevron, in stroke widths. */
export const ARM = (26 * Math.SQRT2) / 16;
export const NO_TURN: Quat = [0, 0, 0, 1];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eased 0 to 1 while v goes from a to b. */
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/** Repeatable random numbers, so the loose parts always fall the same way. */
export const randomFrom = (seed: number) => () =>
  ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a: V3): V3 => {
  const n = 1 / Math.hypot(a[0], a[1], a[2]);
  return [a[0] * n, a[1] * n, a[2] * n];
};

export const norm4 = (a: Quat): Quat => {
  const n = 1 / Math.hypot(a[0], a[1], a[2], a[3]);
  return [a[0] * n, a[1] * n, a[2] * n, a[3] * n];
};
export const turnX = (a: number): Quat => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
export const turnY = (a: number): Quat => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
export const turnZ = (a: number): Quat => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
export const mulQuat = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const rotate = (q: Quat, v: V3): V3 => {
  const [x, y, z, w] = q;
  const a = y * v[2] - z * v[1] + w * v[0];
  const b = z * v[0] - x * v[2] + w * v[1];
  const c = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)];
};
export const lerpQuat = (a: Quat, b: Quat, t: number): Quat => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  return norm4([
    lerp(a[0], b[0] * s, t),
    lerp(a[1], b[1] * s, t),
    lerp(a[2], b[2] * s, t),
    lerp(a[3], b[3] * s, t),
  ]);
};
/** The turn that carries the world axes onto x, y and z. */
export const quatFromAxes = (x: V3, y: V3, z: V3): Quat => {
  const t = x[0] + y[1] + z[2];
  if (t > 0) return norm4([y[2] - z[1], z[0] - x[2], x[1] - y[0], 1 + t]);
  if (x[0] > y[1] && x[0] > z[2])
    return norm4([1 + x[0] - y[1] - z[2], x[1] + y[0], z[0] + x[2], y[2] - z[1]]);
  if (y[1] > z[2]) return norm4([x[1] + y[0], 1 + y[1] - x[0] - z[2], y[2] + z[1], z[0] - x[2]]);
  return norm4([z[0] + x[2], y[2] + z[1], 1 + z[2] - x[0] - y[1], x[1] - y[0]]);
};

/* 4 by 4 matrices, column first, as WebGL reads them */
export const mulMat = (a: Float32Array, b: Float32Array) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] +
        a[r + 4] * b[c * 4 + 1] +
        a[r + 8] * b[c * 4 + 2] +
        a[r + 12] * b[c * 4 + 3];
  return o;
};
export const lookAt = (eye: V3, target: V3) => {
  const z = norm([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  // prettier-ignore
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
};
/** f is the tangent of half the field of view. shiftX and shiftY slide the picture without bending it. */
export const perspective = (
  f: number,
  aspect: number,
  near: number,
  far: number,
  shiftX: number,
  shiftY: number,
) =>
  // prettier-ignore
  new Float32Array([
    1 / (f * aspect), 0, 0, 0,
    0, 1 / f, 0, 0,
    -shiftX, -shiftY, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ]);
