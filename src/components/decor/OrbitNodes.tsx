"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

const nodes = [
  { label: "Think", cx: 200, cy: 60 },
  { label: "Learn", cx: 340, cy: 200 },
  { label: "Build", cx: 200, cy: 340 },
];

// Rounded loop connecting the three nodes — Think → Learn → Build → Think —
// via cubic-bezier arcs that bulge toward the outer ring, instead of a flat
// triangle. Reads as a cycle, not a static shape.
const LOOP_PATH =
  "M200 60 C 300 75, 340 130, 340 200 C 340 270, 300 325, 200 340 " +
  "C 100 325, 60 270, 60 200 C 60 130, 100 75, 200 60 Z";

// Traveling pulse keyframes approximating the same loop (a handful of points
// per arc so the motion reads as curved rather than a straight cut). cx/cy/
// opacity must stay the same length — Motion interpolates them in lockstep.
const loopWaypoints: [number, number][] = [
  [200, 60],
  [270, 70],
  [320, 120],
  [340, 200],
  [320, 280],
  [270, 330],
  [200, 340],
  [130, 330],
  [80, 280],
  [60, 200],
  [80, 120],
  [130, 70],
  [200, 60],
];
const pulseCx = loopWaypoints.map(([x]) => x);
const pulseCy = loopWaypoints.map(([, y]) => y);
const pulseOpacity = loopWaypoints.map((_, i) =>
  i === 0 || i === loopWaypoints.length - 1 ? 0 : 1,
);

// Lightweight orbit / node visual referencing the Think → Learn → Build
// cycle. The dashed ring drifts slowly; a pulse travels the loop; a subtle
// pointer-driven tilt adds depth on devices with a mouse.
export default function OrbitNodes() {
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 60, damping: 14 });
  const rotateY = useSpring(rawRotateY, { stiffness: 60, damping: 14 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 8);
    rawRotateX.set(-py * 8);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }

  return (
    <motion.div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className="relative mx-auto aspect-square w-full max-w-[420px]"
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        <motion.circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="#1c2740"
          strokeWidth="1"
          strokeDasharray="2 8"
          style={{ transformOrigin: "200px 200px" }}
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 60, ease: "linear", repeat: Infinity }}
        />
        <path
          d={LOOP_PATH}
          fill="none"
          stroke="#22d3ee"
          strokeOpacity="0.32"
          strokeWidth="1.4"
        />
        <circle cx="200" cy="200" r="4" fill="#22d3ee" fillOpacity="0.5" />
        {/* Slow data pulse tracing the loop, Think → Learn → Build → Think. */}
        <motion.circle
          r="3.5"
          fill="#22d3ee"
          animate={
            reduceMotion
              ? undefined
              : {
                  cx: pulseCx,
                  cy: pulseCy,
                  opacity: pulseOpacity,
                }
          }
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        />
        {nodes.map((node, i) => (
          <motion.circle
            key={node.label}
            cx={node.cx}
            cy={node.cy}
            r="7"
            fill={i === 1 ? "#8b5cf6" : "#22d3ee"}
            animate={
              reduceMotion
                ? undefined
                : { opacity: [0.6, 1, 0.6], scale: [1, 1.18, 1] }
            }
            transition={{
              duration: 7,
              repeat: Infinity,
              delay: (i * 7) / 3,
              ease: "easeInOut",
            }}
          />
        ))}
      </svg>

      <div className="pointer-events-none absolute inset-0">
        <span className="absolute left-1/2 top-[10%] -translate-x-1/2 text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Think
        </span>
        <span className="absolute right-[6%] top-1/2 -translate-y-1/2 text-xs font-medium uppercase tracking-[0.16em] text-violet">
          Learn
        </span>
        <span className="absolute bottom-[10%] left-1/2 -translate-x-1/2 text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Build
        </span>
      </div>
    </motion.div>
  );
}
