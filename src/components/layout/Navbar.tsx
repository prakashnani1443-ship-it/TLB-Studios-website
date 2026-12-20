"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { navLinks, site } from "@/lib/site-config";
import { MenuIcon, CloseIcon, ArrowRightIcon } from "@/components/icons";

const MotionLink = motion.create(Link);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuTransition = { duration: reduceMotion ? 0.01 : 0.25, ease: "easeInOut" as const };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-heading text-lg font-semibold tracking-tight text-foreground"
          onClick={() => setOpen(false)}
        >
          TLB <span className="text-accent">Studios</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => (
            <MotionLink
              key={link.href}
              href={link.href}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              className="text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              {link.label}
            </MotionLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href={site.tlbOsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            TLB-OS Login
          </a>
          <motion.a
            href="#contact"
            whileHover={reduceMotion ? undefined : { scale: 1.03 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="group inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink"
          >
            Start a Project
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </motion.a>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 text-foreground md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={menuTransition}
            style={{ overflow: "hidden" }}
            className="border-t border-border bg-ink px-4 pb-6 pt-2 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-2 py-3 text-base font-medium text-muted transition-colors hover:bg-surface hover:text-foreground active:scale-[0.98]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-col gap-2">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-ink active:scale-[0.98]"
              >
                Start a Project
                <ArrowRightIcon className="h-4 w-4" />
              </a>
              <a
                href={site.tlbOsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-2.5 text-center text-sm text-muted transition-colors hover:text-foreground active:scale-[0.98]"
              >
                TLB-OS Login
              </a>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
