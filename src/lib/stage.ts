// The one place where the page talks to the 3D engine. React writes here,
// the engine reads it every frame. Nothing here depends on WebGL, so the
// page works the same when the engine never starts.
import { useSyncExternalStore } from "react";

export type Wave = { f: number; g: number; p: number; a: number; l: number };
export const CALM: Wave = { f: 0.5, g: 4.6, p: 0, a: 0.17, l: 0.3 };

export const stage = {
  /** Motion is paused, by the visitor or by their system setting. */
  still: false,
  /** Something changed: draw once more, even while motion is paused. */
  dirty: true,
  /** Something opaque lies over the whole scene: no need to draw it. */
  covered: false,
  /** Which of the three pillars is being read. */
  pillar: 0,
  demo: { step: 0, done: false },
  /** Words written in the enquiry form. Each one lights a level. */
  words: 0,
  lab: { turn: 0.16, lift: 0, bloom: 0.1, wave: CALM },
};

export function setStage(change: Partial<Omit<typeof stage, "still" | "dirty" | "covered">>) {
  Object.assign(stage, change, { dirty: true });
}

const listeners = new Set<() => void>();
export function setStill(still: boolean) {
  stage.still = still;
  stage.dirty = true;
  document.documentElement.toggleAttribute("data-still", still);
  listeners.forEach((tell) => tell());
}
if (typeof window !== "undefined") {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  stage.still = reduce.matches;
  reduce.addEventListener("change", () => setStill(reduce.matches));
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}
export const useStill = () =>
  useSyncExternalStore(
    subscribe,
    () => stage.still,
    () => false,
  );
