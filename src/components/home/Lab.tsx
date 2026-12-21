"use client";

// A name becomes a building: the letters set the wave, its depth and its rhythm.
import { useEffect, useState } from "react";
import { CALM, setStage, stage, type Wave } from "@/lib/stage";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The same name always gives the same building. */
function shapeOf(name: string): { wave: Wave; turn: number; lift: number; bloom: number } | null {
  if (!name) return null;
  let hash = 2166136261;
  for (const letter of name.toLowerCase())
    hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619);
  const part = (n: number) => ((hash >>> n) & 255) / 255;
  return {
    wave: {
      f: mix(0.25, 1.5, part(0)),
      g: mix(1.5, 11, part(8)),
      p: part(16) * 6.28,
      a: mix(0.1, 0.3, part(24)),
      l: mix(0.1, 0.62, part(5)),
    },
    turn: mix(-0.8, 0.8, part(11)),
    lift: mix(0, 0.35, part(3)),
    bloom: mix(0, 0.9, part(19)),
  };
}

const sliders = [
  { key: "turn", label: "Turn", min: -1 },
  { key: "lift", label: "Lift", min: 0 },
  { key: "bloom", label: "Bloom", min: 0 },
] as const;

export default function Lab() {
  const [lab, setLab] = useState(stage.lab);
  useEffect(() => setStage({ lab }), [lab]);

  return (
    <form className="panel" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="nm">Your business</label>
      <input
        id="nm"
        className="name"
        maxLength={24}
        placeholder="TLB Studios"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          const shape = shapeOf(e.target.value.trim());
          setLab((old) => shape ?? { ...old, wave: CALM });
        }}
      />
      <p className="note">
        Every name gives a different building from the same twelve parts. It is drawn here and not
        stored.
      </p>
      <div className="slide">
        {sliders.map(({ key, label, min }) => (
          <div key={key}>
            <label htmlFor={key}>{label}</label>
            <input
              id={key}
              type="range"
              min={min}
              max={1}
              step={0.01}
              value={lab[key]}
              onChange={(e) => {
                const value = +e.target.value;
                setLab((old) => ({ ...old, [key]: value }));
              }}
            />
          </div>
        ))}
      </div>
    </form>
  );
}
