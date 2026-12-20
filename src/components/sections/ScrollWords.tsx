"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

const words = ["AI Automation", "Digital Systems", "Branding", "Growth"];

function ScrollWord({ word, direction }: { word: string; direction: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.15"],
  });
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [60 * direction, 0, -60 * direction]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.25, 1, 0.25]);

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { x, opacity }}
      className="font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl md:text-6xl"
    >
      <span className={direction === 1 ? "text-foreground" : "text-accent"}>{word}</span>
    </motion.div>
  );
}

// Cinematic scroll-linked transition between the product sections and
// Process — each word drifts in from alternating directions and fades as it
// crosses the viewport center, tied directly to scroll position.
export default function ScrollWords() {
  return (
    <section className="overflow-hidden py-24 sm:py-32" aria-hidden="true">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 text-center sm:px-6 lg:px-8">
        {words.map((word, i) => (
          <ScrollWord key={word} word={word} direction={i % 2 === 0 ? 1 : -1} />
        ))}
      </div>
    </section>
  );
}
