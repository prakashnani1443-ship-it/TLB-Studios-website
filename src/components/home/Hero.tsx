"use client";

import { useState } from "react";
import { flows } from "@/lib/home-content";
import { site } from "@/lib/site-config";

export default function Hero() {
  const [active, setActive] = useState(0);
  const flow = flows[active];

  return (
    <section className="hero">
      <div className="hero-copy wrap">
        <p className="hero-tagline">{site.tagline}</p>
        <h1>
          <span>Websites, Enquiry Flows</span> <span>&amp; Digital Systems</span>{" "}
          <span>for Growing</span> <span>Businesses.</span>
        </h1>
        <p className="hero-sub">
          We help Hyderabad businesses turn manual enquiries, follow-ups and
          online gaps into simple digital workflows.
        </p>
        <div className="hero-actions">
          <a href="#demo" className="btn">Get a Demo</a>
          <a href="#how" className="link">See How It Works</a>
        </div>
        <p className="hero-place">
          {site.location}
          <br />
          Telugu &amp; English
        </p>
      </div>

      {/* The logo's own rising stroke is the timeline: each message sits higher
          on it than the last. */}
      <div className="stage">
        <svg className="stage-mark" viewBox="0 0 900 830" fill="none" aria-hidden="true">
          <g strokeWidth="96" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 944 560 384 1120 944" stroke="#fff" />
            <path className="climb" pathLength={1} d="M0 800 560 240 1120 800" stroke="var(--accent)" />
          </g>
        </svg>

        <div className="stage-head">
          <p>Example Workflow</p>
          <div role="group" aria-label="Choose a business" className="switch">
            {flows.map((f, i) => (
              <button key={f.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite">
          <ol key={flow.id} className="steps">
            {flow.steps.map((s, i) => (
              <li key={s.stage} className={`step step-${i}`}>
                <span className="step-top">
                  <b>{s.stage}</b>
                  <span>{s.time}</span>
                </span>
                <span className="step-text">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
