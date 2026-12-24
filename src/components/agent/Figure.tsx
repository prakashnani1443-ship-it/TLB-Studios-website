"use client";

// The character: three pictures that CSS and a small clock move. Nothing is drawn in 3D here,
// so it costs a phone almost nothing. The pictures come from design-exploration/agent/render.mjs.
import { useEffect, useRef } from "react";
import { useStill } from "@/lib/stage";

export type Mood = "calm" | "talk" | "glad";
const [SMILE, BLINK, SMALL, WIDE, GLAD] = [0, 1, 2, 3, 4];

export default function Figure({ mood = "calm", wave = false }: { mood?: Mood; wave?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const still = useStill();

  useEffect(() => {
    const show = (turn: number, face: number) => {
      if (head.current) head.current.style.backgroundPosition = `${turn * 25}% ${face * 25}%`;
    };
    const rest = mood === "glad" ? GLAD : SMILE;
    let turn = 2;
    show(turn, rest);
    if (still) return;

    let aim = 2;
    let lastMove = -1e9;
    const look = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const away = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      aim = Math.round(Math.min(4, Math.max(0, 2 - away * 5)));
      lastMove = performance.now();
    };
    addEventListener("pointermove", look, { passive: true });
    let tick = 0;
    let blink = 20;
    const clock = setInterval(() => {
      tick++;
      /* nobody is pointing: look around now and then, and mostly at the visitor */
      if (performance.now() - lastMove > 2500) aim = tick % 60 < 9 ? 1 : tick % 60 > 33 && tick % 60 < 40 ? 3 : 2;
      turn += Math.sign(aim - turn);
      if (tick > blink) blink = tick + 22 + Math.random() * 26;
      show(turn, tick === Math.floor(blink) ? BLINK : mood === "talk" ? [SMALL, WIDE, SMILE, WIDE][tick % 4] : rest);
    }, 110);
    return () => {
      removeEventListener("pointermove", look);
      clearInterval(clock);
    };
  }, [mood, still]);

  return (
    <span className={wave ? "fig wave" : "fig"} ref={box} aria-hidden="true">
      <span className="bob">
        <i className="body" />
        <i className="arm" />
        <span className="head" ref={head} />
      </span>
    </span>
  );
}
