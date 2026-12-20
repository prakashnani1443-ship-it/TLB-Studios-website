"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { fadeUpTransition, fadeVariants } from "./variants";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  /** Horizontal entrance offset — negative enters from the left. */
  x?: number;
  /** HTML tag to render — use "li" inside an <ol>/<ul>. Defaults to "div". */
  as?: "div" | "li";
  /**
   * "scroll" (default) triggers once when the element enters the viewport.
   * "load" animates immediately on mount — use for above-the-fold content
   * like the hero, which is already in view before any scroll happens.
   */
  trigger?: "scroll" | "load";
};

const tags = { div: motion.div, li: motion.li };

// Shared fade/rise entrance used across sections. Falls back to a static
// render when the user prefers reduced motion.
export default function Reveal({
  children,
  delay = 0,
  className,
  y = 24,
  x = 0,
  as = "div",
  trigger = "scroll",
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const Tag = tags[as];
  const variants = fadeVariants({ x, y }, !!reduceMotion);
  const transition = fadeUpTransition(delay, !!reduceMotion);

  const triggerProps =
    trigger === "scroll"
      ? { whileInView: "visible", viewport: { once: true, margin: "-80px" } }
      : { animate: "visible" };

  return (
    <Tag
      className={className}
      initial="hidden"
      variants={variants}
      transition={transition}
      {...triggerProps}
    >
      {children}
    </Tag>
  );
}
