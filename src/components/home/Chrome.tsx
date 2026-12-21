"use client";

// Header, level rail, phone dock and directory. Everything that floats above
// the page and has to know what is underneath it.
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { setStill, useStill } from "@/lib/stage";
import { levels } from "./levels";

function MotionSwitch() {
  const still = useStill();
  return (
    <button type="button" className="mo" onClick={() => setStill(!still)}>
      {still ? "Play motion" : "Pause motion"}
    </button>
  );
}

/** Where the visitor is, and which colours the floating parts need there. */
function read() {
  const sections = [...document.querySelectorAll<HTMLElement>("main > section")];
  if (!sections.length) return null; /* the visitor is on the way to another page */
  const vh = innerHeight;
  const box = sections.map((s) => s.getBoundingClientRect());
  const paper = (i: number) => sections[i].classList.contains("paper");
  const bright = (i: number) => !!sections[i]?.classList.contains("day");
  const covered = (y: number) =>
    sections.some((_, i) => paper(i) && box[i].top <= y && box[i].bottom >= y);

  let now = 0;
  box.forEach((b, i) => b.top <= vh * 0.5 && (now = i));
  /* beside a paper page, the scene that can still be seen decides */
  const scene = paper(now) ? (box[now].top > 0 ? now - 1 : now + 1) : now;
  const comes = bright(now + 1) && box[now + 1].top < vh * 0.68;
  const flags = [
    (bright(scene) || comes) && "day",
    covered(40) && "onp",
    covered(vh - 24) && "onb",
    [-150, 0, 150].some((d) => covered(vh / 2 + d)) && "onm",
  ];
  const passed = sections.slice(0, now + 1).map((s) => s.id);
  const level = levels.findLastIndex((l) => passed.includes(l.id));
  return { level: Math.max(0, level), look: flags.filter(Boolean).join(" ") };
}

export default function Chrome() {
  const [{ level, look }, setPlace] = useState({ level: 0, look: "" });
  const directory = useRef<HTMLDialogElement>(null);
  const open = () => directory.current?.showModal();
  const close = () => directory.current?.close();

  useEffect(() => {
    const update = () => {
      const next = read();
      if (next)
        setPlace((old) => (old.level === next.level && old.look === next.look ? old : next));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className={`chrome ${look}`}>
      <header>
        <a className="logo" href="#arrival" aria-label="TLB Studios, top of page">
          <Logo />
        </a>
        <MotionSwitch />
        <button type="button" onClick={open}>
          Directory
        </button>
        <a className="hd" href="#start">
          Start a project
        </a>
      </header>
      <nav aria-label="Levels">
        <ol className="rail">
          {levels.map((l, i) => (
            <li key={l.id}>
              <a href={`#${l.id}`} aria-current={i === level || undefined}>
                <span>{l.name}</span>
                <svg viewBox="0 0 30 20" aria-hidden="true">
                  <path d="M5 16 15 6 25 16" />
                </svg>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="dock">
        <button
          type="button"
          onClick={open}
          aria-label={`${levels[level].name}. Open the directory`}
        >
          <svg viewBox="0 0 30 26" aria-hidden="true">
            <path d="M5 13 15 3 25 13M5 23 15 13 25 23" />
          </svg>
          <span>{levels[level].name}</span>
        </button>
        <a href="#start">Start a project</a>
      </div>
      <dialog ref={directory} aria-label="Directory">
        <div className="top">
          <MotionSwitch />
          <button type="button" onClick={close}>
            Close
          </button>
        </div>
        <nav className="dir" aria-label="Directory">
          {levels.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={close}>
              {l.name}
              <small>{l.about}</small>
            </a>
          ))}
        </nav>
      </dialog>
    </div>
  );
}
