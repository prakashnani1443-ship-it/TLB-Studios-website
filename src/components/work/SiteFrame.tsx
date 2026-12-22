import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { contact } from "@/lib/site-config";

/** Header and footer for the quiet pages: projects, and the page that is not there. */
export default function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <a className="skip" href="#main">
        Skip to the content
      </a>
      <header>
        <Link className="logo" href="/" aria-label="TLB Studios, home">
          <Logo />
        </Link>
        <Link className="hd" href="/#contact">
          Start a project
        </Link>
      </header>
      <main id="main">{children}</main>
      <footer>
        <span>Secunderabad, Hyderabad</span>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <a href={contact.whatsapp} target="_blank" rel="noopener">
          WhatsApp
        </a>
        <a href={contact.instagram} target="_blank" rel="noopener">
          Instagram {contact.instagramHandle}
        </a>
      </footer>
    </div>
  );
}
