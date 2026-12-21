"use client";

// The enquiry opens WhatsApp or email with the visitor's own words. Nothing is
// sent from this page and nothing is stored.
import { useEffect, useState } from "react";
import { contact, whatsappLink } from "@/lib/site-config";
import { setStage } from "@/lib/stage";

export default function Enquiry() {
  const [message, setMessage] = useState("");
  const text = message.trim();
  useEffect(() => setStage({ words: text.split(/\s+/).filter(Boolean).length }), [text]);

  const email = text
    ? `mailto:${contact.email}?subject=${encodeURIComponent("A project for TLB")}&body=${encodeURIComponent(text)}`
    : `mailto:${contact.email}`;

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="msg">Tell us what takes too long. Your words light the building.</label>
      <textarea
        id="msg"
        placeholder="We answer the same thirty questions every day"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <div className="row">
        <a
          className="btn"
          href={whatsappLink(text || "Hello TLB, I would like to talk about a project.")}
          target="_blank"
          rel="noopener"
        >
          Send on WhatsApp
        </a>
        <a className="line" href={email}>
          {contact.email}
        </a>
      </div>
    </form>
  );
}
