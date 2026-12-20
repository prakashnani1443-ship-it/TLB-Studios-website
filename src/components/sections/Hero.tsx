"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { site } from "@/lib/site-config";
import { ArrowRightIcon } from "@/components/icons";
import Reveal from "@/components/motion/Reveal";
import { fadeVariants, staggerContainer } from "@/components/motion/variants";
import LightTrail from "@/components/decor/LightTrail";
import OrbitNodes from "@/components/decor/OrbitNodes";
import { SketchArrow } from "@/components/decor/Sketch";

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const item = fadeVariants({ y: 16 }, !!reduceMotion);

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-32 left-1/3 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
        <div className="absolute -right-24 top-40 h-80 w-80 rounded-full bg-violet/20 blur-[110px]" />
        <LightTrail />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-4 pb-20 pt-20 sm:px-6 sm:pb-28 sm:pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        {/* Sequenced on-load entrance: eyebrow → headline → copy → CTAs. */}
        <motion.div
          className="max-w-2xl text-center lg:text-left"
          initial="hidden"
          animate="visible"
          variants={staggerContainer(!!reduceMotion)}
        >
          <motion.p
            variants={item}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-accent"
          >
            {site.eyebrow}
          </motion.p>
          <motion.h1
            variants={item}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="font-display text-7xl font-bold leading-[0.88] tracking-[-0.03em] text-foreground sm:text-8xl md:text-[6.5rem] md:leading-[0.85]"
          >
            {site.tagline.split(" ").map((word) => (
              <span key={word} className="block">
                {word}
              </span>
            ))}
          </motion.h1>
          <motion.p
            variants={item}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-muted lg:mx-0"
          >
            We design intelligent systems, digital experiences and growth
            infrastructure that help modern businesses operate smarter and
            scale better.
          </motion.p>

          <motion.div
            variants={item}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
          >
            <SketchArrow className="pointer-events-none absolute -left-16 -top-14 hidden h-14 w-14 -rotate-12 text-accent/40 lg:block" />
            <Link
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              Start a Project
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#work"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
            >
              Explore Our Work
            </Link>
          </motion.div>
        </motion.div>

        <Reveal trigger="load" delay={0.25} className="hidden lg:block">
          <OrbitNodes />
        </Reveal>
      </div>
    </section>
  );
}
