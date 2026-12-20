// Centralized motion constants — durations, easing, and reusable variants.
// Change timing here rather than hand-tuning individual components.
import type { Variants, Transition } from "motion/react";

export const EASE_OUT = "easeOut";

export const DURATION = {
  fast: 0.3,
  base: 0.5,
  slow: 0.7,
} as const;

/** Per-item delay step used for scroll/entrance stagger sequences. */
export const STAGGER_STEP = 0.07;

export function fadeUpTransition(delay = 0, reduceMotion = false): Transition {
  return {
    duration: reduceMotion ? 0.01 : DURATION.base,
    delay: reduceMotion ? 0 : delay,
    ease: EASE_OUT,
  };
}

/** Fade + rise/slide variant. Pass y and/or x for the entrance direction. */
export function fadeVariants(
  { x = 0, y = 24 }: { x?: number; y?: number },
  reduceMotion: boolean,
): Variants {
  return {
    hidden: { opacity: 0, x: reduceMotion ? 0 : x, y: reduceMotion ? 0 : y },
    visible: { opacity: 1, x: 0, y: 0 },
  };
}

/** Orchestrates staggered entrance of direct children — used for the hero. */
export function staggerContainer(reduceMotion: boolean): Variants {
  return {
    hidden: {},
    visible: {
      transition: reduceMotion
        ? { staggerChildren: 0 }
        : { staggerChildren: STAGGER_STEP * 1.6, delayChildren: 0.05 },
    },
  };
}
