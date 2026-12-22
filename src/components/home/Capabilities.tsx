"use client";

// Five things TLB builds. The one being read is lit, here and on the tower,
// where each of them is a group of levels. Without motion or scripts it is a plain list.
import { useEffect, useRef, useState } from "react";
import { setStage } from "@/lib/stage";
import { capabilities } from "./offer";

export default function Capabilities() {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const section = list.current!.closest("section")!;
    const update = () => {
      const { top, height } = section.getBoundingClientRect();
      const way = -top / Math.max(1, height - innerHeight);
      const last = capabilities.length - 1;
      setNow(Math.max(0, Math.min(last, Math.floor(way * capabilities.length))));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => setStage({ cap: now }), [now]);

  return (
    <ul className="caps" ref={list}>
      {capabilities.map((c, i) => (
        <li key={c.name} className={i === now ? "on" : undefined}>
          <h3>{c.name}</h3>
          <p>{c.does}</p>
        </li>
      ))}
    </ul>
  );
}
