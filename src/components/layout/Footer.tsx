import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { contact, site } from "@/lib/site-config";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <Link href="/" aria-label="TLB Studios home">
          <Logo />
        </Link>
        <p>
          {site.location}
          <br />
          Telugu &amp; English
        </p>
        <ul>
          <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
          <li>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer">
              Instagram {contact.instagramHandle}
            </a>
          </li>
        </ul>
        <p className="foot-legal">© {new Date().getFullYear()} TLB Studios</p>
      </div>
    </footer>
  );
}
