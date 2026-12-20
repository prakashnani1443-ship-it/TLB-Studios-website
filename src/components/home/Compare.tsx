"use client";

import { useState, type CSSProperties } from "react";
import { register } from "@/lib/home-content";

export default function Compare() {
  const [split, setSplit] = useState(45);

  return (
    <section id="how" className="compare">
      <div className="wrap">
        <div className="compare-head">
          <h2>The same four enquiries, in a notebook and in a system.</h2>
          <p>
            <b>Example Workflow.</b>{" "}
            Drag the handle to go from manual to
            digital. These are made-up entries, not a client&apos;s records.
          </p>
        </div>

        <div className="book" style={{ "--split": `${split}%` } as CSSProperties}>
          <div className="book-side digital">
            <p className="book-title">Digital</p>
            <ul>
              {register.map((r) => (
                <li key={r.title}>
                  <b>{r.title}</b>
                  <span>{r.status}</span>
                  <span className="next">{r.next}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="book-side paper">
            <p className="book-title">Manual</p>
            <ul>
              {register.map((r) => (
                <li key={r.note}>{r.note}</li>
              ))}
            </ul>
          </div>
          <div className="book-handle" aria-hidden="true">
            <svg viewBox="0 0 48 24" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 4 6 12 14 20M34 4 42 12 34 20" />
            </svg>
          </div>
          {/* A native range input gives mouse, touch and keyboard control. */}
          <input
            type="range"
            min={4}
            max={96}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Compare the notebook with the digital system"
            aria-valuetext={`${split}% notebook, ${100 - split}% digital`}
          />
        </div>
      </div>
    </section>
  );
}
