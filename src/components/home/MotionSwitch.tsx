"use client";

import { setStill, useStill } from "@/lib/stage";

export default function MotionSwitch() {
  const still = useStill();
  return (
    <button type="button" className="mo" onClick={() => setStill(!still)}>
      {still ? "Play motion" : "Pause motion"}
    </button>
  );
}
