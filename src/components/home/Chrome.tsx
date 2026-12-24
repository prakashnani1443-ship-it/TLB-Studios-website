"use client";

// Header, section rail, phone dock and directory: everything that floats above the page.
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { levels } from "./levels";
import MotionSwitch from "./MotionSwitch";

/** The section the visitor is in. */
const read = () =>
  Math.max(
    0,
    levels.findLastIndex(({ id }) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      return top !== undefined && top <= innerHeight * 0.5;
    }),
  );

export default function Chrome() {
  const [level, setLevel] = useState(0);
  const directory = useRef<HTMLDialogElement>(null);
  const open = () => directory.current?.showModal();
  const close = () => directory.current?.close();

  useEffect(() => {
    const update = () => setLevel(read());
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="chrome">
      <header>
        <a className="logo" href="#arrival" aria-label="TLB Studios, top of page">
          <Logo />
        </a>
        <MotionSwitch />
        <button type="button" onClick={open}>
          Directory
        </button>
        <a className="hd" href="#start" data-talk>
          Start a project
        </a>
      </header>
      <nav aria-label="Sections">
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
        <a href="#start" data-talk>
          Start a project
        </a>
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
