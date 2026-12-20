import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import StatusBadge from "@/components/ui/StatusBadge";
import SystemBackdrop from "@/components/decor/SystemBackdrop";
import Reveal from "@/components/motion/Reveal";
import { site, getWorkItem } from "@/lib/site-config";
import { ArrowRightIcon } from "@/components/icons";

const tlbOs = getWorkItem("tlb-os")!;

// Dedicated spotlight for TLB-OS — the flagship internal product, previously
// just one card inside the generic Solutions grid.
export default function TlbOsSpotlight() {
  return (
    <section id="tlb-os" className="scroll-mt-16 relative py-20 sm:py-28">
      <SystemBackdrop />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal x={24} y={0} delay={0.1} className="lg:order-2">
            <div className="relative">
              <ImagePlaceholder
                image={tlbOs.images.cover}
                aspect="aspect-[4/3]"
                className="shadow-[0_30px_80px_-30px_rgba(34,211,238,0.35)]"
              />
              <div className="absolute left-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-border bg-ink/80 px-3 py-1.5 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent/45" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent/20" />
                <span className="ml-1 text-[10px] text-muted">tlb-os.vercel.app</span>
              </div>
              <Reveal
                delay={0.3}
                y={8}
                className="absolute -right-3 bottom-6 z-10 hidden rounded-xl border border-accent/30 bg-ink/90 px-3.5 py-2.5 shadow-lg sm:block"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wide text-accent">
                  Clients · Projects · Tasks
                </p>
                <p className="mt-0.5 text-[11px] text-muted">One connected workspace</p>
              </Reveal>
            </div>
          </Reveal>

          <div className="lg:order-1">
            <SectionHeading
              index="04"
              eyebrow="Business Systems"
              title="TLB-OS"
              description={tlbOs.description}
            />
            <Reveal x={20} y={0} delay={0.1}>
              <div className="mt-6 flex flex-wrap gap-2">
                <StatusBadge label={tlbOs.type} tone="type" />
                <StatusBadge label={tlbOs.status} tone="status" />
              </div>
              <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tlbOs.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-muted"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/work/tlb-os"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  View TLB-OS
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={site.tlbOsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
                >
                  TLB-OS Login
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
