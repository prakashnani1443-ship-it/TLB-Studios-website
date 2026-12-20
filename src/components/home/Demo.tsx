"use client";

import { useState } from "react";
import { demoBusinesses, demoNeeds } from "@/lib/home-content";
import { contact, whatsappLink } from "@/lib/site-config";

export default function Demo() {
  const [business, setBusiness] = useState(demoBusinesses[0]);
  const [need, setNeed] = useState(1);
  const message = `Hi TLB Studios, I run a ${business}. Can I see a demo of ${demoNeeds[need].phrase}?`;

  return (
    <section id="demo" className="demo">
      <div className="wrap demo-grid">
        <div>
          <h2>Get a demo for your business.</h2>
          <fieldset>
            <legend>I run a</legend>
            {demoBusinesses.map((b) => (
              <label key={b}>
                <input type="radio" name="business" checked={b === business} onChange={() => setBusiness(b)} />
                <span className="capitalize">{b}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>I want to see</legend>
            {demoNeeds.map((n, i) => (
              <label key={n.label}>
                <input type="radio" name="need" checked={i === need} onChange={() => setNeed(i)} />
                <span>{n.label}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="demo-send">
          <p className="bubble" aria-live="polite">{message}</p>
          <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="btn">
            Get a Demo on WhatsApp
          </a>
          <p className="demo-note">
            WhatsApp opens with this message ready. You press send.
          </p>
          <p className="demo-other">
            Or write to{" "}
            <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>
            <br />
            or message{" "}
            <a className="link" href={contact.instagram} target="_blank" rel="noopener noreferrer">
              {contact.instagramHandle}
            </a>{" "}
            on Instagram.
          </p>
        </div>
      </div>
    </section>
  );
}
