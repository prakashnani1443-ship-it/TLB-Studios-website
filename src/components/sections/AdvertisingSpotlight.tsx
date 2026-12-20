import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import AdvertisingSystemVisual from "@/components/decor/AdvertisingSystemVisual";
import SystemBackdrop from "@/components/decor/SystemBackdrop";
import Reveal from "@/components/motion/Reveal";
import { services } from "@/lib/site-config";
import { ArrowRightIcon } from "@/components/icons";

const service = services.find((s) => s.id === "advertising-growth")!;

// Dedicated spotlight for Advertising & Growth — replaces its old spot inside
// the generic Solutions grid with a fuller, standalone section.
export default function AdvertisingSpotlight() {
  return (
    <section
      id="advertising"
      className="scroll-mt-16 relative border-y border-border bg-surface/40 py-20 sm:py-28"
    >
      <SystemBackdrop />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              index="03"
              eyebrow="Performance Marketing"
              title="Advertising & Growth"
              description={service.description}
            />
            <Reveal x={-20} y={0} delay={0.1}>
              <ul className="mt-6 flex flex-wrap gap-2">
                {service.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-border bg-ink px-4 py-1.5 text-sm text-muted"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="#contact"
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                Start a Campaign
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>

          <Reveal x={24} y={0} delay={0.1}>
            <AdvertisingSystemVisual />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
