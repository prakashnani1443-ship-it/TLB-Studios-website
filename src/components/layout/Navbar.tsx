"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { site } from "@/lib/site-config";

const links = [
  { label: "Services", href: "/#services" },
  { label: "How it works", href: "/#how" },
  { label: "Process", href: "/#process" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="nav" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap nav-row">
        <Link href="/" onClick={close} aria-label="TLB Studios home">
          <Logo />
        </Link>
        <nav id="site-menu" aria-label="Main" data-open={open}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>
          ))}
          <a href={site.tlbOsUrl} target="_blank" rel="noopener noreferrer" className="nav-login">
            Login
          </a>
        </nav>
        <Link href="/#demo" onClick={close} className="btn btn-small">Get a Demo</Link>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
