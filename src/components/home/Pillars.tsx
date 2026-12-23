"use client";

// The three pillars and what each one carries. Scrolling reads them one by one, and the
// pillar being read steps forward in the scene. On a phone only that one is open.
import { useEffect, useRef, useState } from "react";
import { setStage } from "@/lib/stage";
import { pillars } from "./offer";

export default function Pillars() {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const section = list.current!.closest("section")!;
    const update = () => {
      const { top, height } = section.getBoundingClientRect();
      const way = -top / Math.max(1, height - innerHeight);
      setNow(Math.max(0, Math.min(pillars.length - 1, Math.floor(way * pillars.length))));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => setStage({ pillar: now }), [now]);

  return (
    <ul className="three" ref={list}>
      {pillars.map((p, i) => (
        <li key={p.name} className={i === now ? "on" : undefined}>
          <h3>{p.name}</h3>
          <div className="open">
            <p>{p.line}</p>
            {p.builds.map((b) => (
              <div key={b.name}>
                <q>{b.said}</q>
                <h4>{b.name}</h4>
                <p>{b.does}</p>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
