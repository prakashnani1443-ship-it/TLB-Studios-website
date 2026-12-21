"use client";

// Plays the scripted demonstration in cases.ts. It is a simulation: no model
// is called and nothing leaves the page.
import { useEffect, useReducer, useRef } from "react";
import { setStage, stage, useStill } from "@/lib/stage";
import { cases, roles } from "./cases";

/** The step where a person decides. The outcome is the step after it. */
const YOU = 5;

type State = {
  business: number;
  /** Ask a person every time, or only when something is unusual. */
  onlyUnusual: boolean;
  step: number;
  started: boolean;
  approved: boolean;
  /** Finished without asking, because the visitor's rule allowed it. */
  byRule: boolean;
  sentBack: boolean;
  draft: string;
  /** Counts runs, so the same business can be played again. */
  run: number;
};
type Action =
  | { do: "choose"; business?: number; onlyUnusual?: boolean }
  | { do: "advance" | "approve" | "send back" }
  | { do: "edit"; draft: string };

const opening: State = {
  business: 0,
  onlyUnusual: false,
  step: 0,
  started: false,
  approved: false,
  byRule: false,
  sentBack: false,
  draft: "",
  run: 0,
};

function play(s: State, action: Action): State {
  const { odd, draft, shorter } = cases[s.business];
  switch (action.do) {
    case "choose":
      return {
        ...opening,
        business: action.business ?? s.business,
        onlyUnusual: action.onlyUnusual ?? s.onlyUnusual,
        started: true,
        run: s.run + 1,
      };
    case "advance": {
      const step = Math.min(YOU, s.step + 1);
      const byRule = step === YOU && s.onlyUnusual && !odd && !s.sentBack;
      return {
        ...s,
        step,
        byRule,
        approved: byRule,
        draft: step === 3 ? (s.sentBack ? shorter : draft) : s.draft,
      };
    }
    case "approve":
      return { ...s, approved: true };
    case "send back":
      return { ...s, step: 2, sentBack: true, draft: "", run: s.run + 1 };
    case "edit":
      return { ...s, draft: action.draft };
  }
}

export default function Demo() {
  const still = useStill();
  const [s, act] = useReducer(play, opening);
  const root = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const c = cases[s.business];
  const yours = s.step === YOU;

  /* start when the visitor arrives */
  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        act({ do: "choose" });
      },
      { rootMargin: "-45% 0px" },
    );
    watcher.observe(root.current!.closest("section")!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!s.started || yours) return;
    const timer = setTimeout(() => act({ do: "advance" }), still ? 500 : 1350);
    return () => clearTimeout(timer);
  }, [s.started, s.step, s.run, yours, still]);

  /* the building behind lights up with it */
  useEffect(() => {
    setStage({ demo: { step: s.step, done: s.approved } });
  }, [s.step, s.approved]);
  useEffect(() => () => void (stage.demo = { step: 0, done: false }), []);

  /* the buttons change under the visitor's finger: keep the keyboard where the decision is */
  useEffect(() => {
    if (paper.current?.contains(document.activeElement) || document.activeElement === paper.current)
      answer.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [s.step, s.approved]);

  const said = (i: number) => {
    if (i < YOU) return i <= s.step ? c.steps[i] : "";
    if (i === YOU && yours)
      return s.byRule
        ? "Not asked. Your rule says only unusual work needs you."
        : s.approved
          ? "Approved by you."
          : "Nothing leaves until you say so.";
    if (i > YOU && s.approved)
      return s.byRule ? c.outcome.replace(/^\w+ approved/, "Finished by itself") : c.outcome;
    return "";
  };
  const reached = s.approved ? YOU + 1 : s.step;

  return (
    <div className="desk" ref={root}>
      <p className="sim">
        <b>Simulation</b>
        <span>
          Invented businesses and scripted steps. No AI model is called and nothing is sent.
        </span>
      </p>
      <div className="bar">
        <div className="tabs" role="group" aria-label="Choose a business">
          {cases.map((each, i) => (
            <button
              key={each.name}
              type="button"
              aria-pressed={i === s.business}
              onClick={() => act({ do: "choose", business: i })}
            >
              {each.name}
            </button>
          ))}
        </div>
        <div className="rule" role="group" aria-label="When a person must approve">
          <span>Ask a person</span>
          {[false, true].map((onlyUnusual) => (
            <button
              key={String(onlyUnusual)}
              type="button"
              aria-pressed={onlyUnusual === s.onlyUnusual}
              onClick={() => act({ do: "choose", onlyUnusual })}
            >
              {onlyUnusual ? "only if unusual" : "every time"}
            </button>
          ))}
        </div>
      </div>
      <div className="work">
        <ol className="steps">
          {roles.map((role, i) => (
            <li
              key={role}
              className={[i <= reached && "on", i === YOU && yours && "me", i === reached && "cur"]
                .filter(Boolean)
                .join(" ")}
            >
              <b data-l={`Step ${i + 1} of ${roles.length}`}>{role}</b>
              <p>{said(i)}</p>
            </li>
          ))}
        </ol>
        <div className={yours ? "doc show" : "doc"} ref={paper} tabIndex={-1}>
          <h3>{c.document}</h3>
          <dl>
            {c.fields.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{s.step ? value : "Not read yet"}</dd>
              </div>
            ))}
          </dl>
          <label htmlFor="draft">Draft</label>
          <textarea
            id="draft"
            value={s.draft}
            disabled={!yours || s.approved}
            onChange={(e) => act({ do: "edit", draft: e.target.value })}
          />
          <div className="ask" ref={answer} aria-live="polite">
            {yours && !s.approved && (
              <>
                <p>{c.odd ? `${c.odd} ` : ""}You can edit the draft.</p>
                <button type="button" className="btn" onClick={() => act({ do: "approve" })}>
                  Approve
                </button>
                {!s.sentBack && (
                  <button
                    type="button"
                    className="line"
                    onClick={() => {
                      paper.current?.focus({ preventScroll: true });
                      act({ do: "send back" });
                    }}
                  >
                    Send back
                  </button>
                )}
              </>
            )}
            {s.approved && (
              <>
                <p>
                  <span className="phone-only">{said(YOU + 1)} </span>
                  This was a simulation. Nothing was sent.
                </p>
                <button
                  type="button"
                  className="line"
                  onClick={() => {
                    paper.current?.focus({ preventScroll: true });
                    act({ do: "choose", business: (s.business + 1) % cases.length });
                  }}
                >
                  Next business
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
