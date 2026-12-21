"use client";

// Loads the 3D engine after the words are on screen. The page is complete
// without it: the engine only ever adds the picture behind the text.
import { useEffect, useRef } from "react";

/** Asking for graphics can hold the page for a moment, so that waits until the first view is done. */
function whenQuiet(run: () => void, signal: AbortSignal) {
  const idle = () => {
    if (signal.aborted) return;
    /* Safari has no idle callback */
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 1200 });
    else setTimeout(run, 150);
  };
  if (document.readyState === "complete") idle();
  else addEventListener("load", idle, { once: true, signal });
}

export default function Stage() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const left = new AbortController();
    let stop: (() => void) | undefined;
    whenQuiet(() => {
      if (left.signal.aborted) return;
      import("@/engine").then(
        ({ start }) => {
          if (!left.signal.aborted && host.current) stop = start(host.current);
        },
        () => document.documentElement.classList.add("nogl"),
      );
    }, left.signal);
    return () => {
      left.abort();
      stop?.();
    };
  }, []);
  return <div ref={host} className="stage" aria-hidden="true" />;
}
