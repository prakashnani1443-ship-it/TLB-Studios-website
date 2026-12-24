import Link from "next/link";
import Agent from "@/components/agent/Agent";
import Chrome from "@/components/home/Chrome";
import Demo from "@/components/home/Demo";
import Enquiry from "@/components/home/Enquiry";
import Pillars from "@/components/home/Pillars";
import Scene from "@/components/home/Scene";
import Stage from "@/components/home/Stage";
import { pillars } from "@/components/home/offer";
import { Status } from "@/components/work/Parts";
import { projects } from "@/lib/projects";
import { contact, site } from "@/lib/site-config";

/* Only facts that are already public on this page. */
const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  url: site.url,
  logo: `${site.url}/icon-512.png`,
  email: contact.email,
  sameAs: [contact.instagram],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Secunderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  knowsLanguage: ["en", "te"],
  knowsAbout: pillars.flatMap((p) => p.builds.map((b) => b.name)),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organisation).replace(/</g, "\\u003c"),
        }}
      />
      <a className="skip" href="#pillars">
        Skip to what we build
      </a>
      <Stage />
      <Chrome />
      <Agent />
      <main>
        <Scene id="arrival">
          <h1 className="stp">
            <span>We build AI </span>
            <span>for business</span>
          </h1>
          <div className="foot">
            <p className="lead">
              We design and build AI agents, business software and generative
              creative work.
            </p>
            <div className="row">
              <a className="btn" href="#start" data-talk>
                Start a project
              </a>
              <a className="line" href="#action">
                See an agent at work
              </a>
            </div>
          </div>
        </Scene>

        {/* The three words are drawn in the scene; these are for everyone who cannot see them there. */}
        <Scene id="think">
          <h2 className="sr w">Think</h2>
          <p className="lead">
            Every business starts as loose pieces. A message, a date, a stock
            count, the one person who knows the answer.
          </p>
        </Scene>
        <Scene id="learn">
          <h2 className="sr w">Learn</h2>
          <p className="lead">
            The pieces that matter have not moved. We found the place where they
            make sense.
          </p>
        </Scene>
        <Scene id="build">
          <h2 className="sr w">Build</h2>
          <p className="lead">
            Now they carry weight. Each level does one job and stands on the
            level below.
          </p>
        </Scene>

        <Scene id="pillars">
          <h2 className="sr">Three pillars, and what we build on them</h2>
          <Pillars />
        </Scene>

        <Scene id="action">
          <h2 className="stp">
            <span>Put a problem in </span>
            <span>at the ground floor.</span>
          </h2>
          <Demo />
        </Scene>

        <Scene id="works">
          <h2 className="stp">
            <span>One is </span>
            <span>rising now.</span>
          </h2>
          <p className="lead">
            It is still glass. It turns to metal the day it is in use.
          </p>
          <ul className="cards">
            {projects
              .filter((p) => p.featured)
              .map((p) => (
                <li key={p.slug}>
                  <Status project={p} />
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                  <Link className="line" href={`/work/${p.slug}`} prefetch={false}>
                    {p.title} case study
                  </Link>
                </li>
              ))}
          </ul>
        </Scene>

        <Scene id="people">
          <h2 className="stp">
            <span>Cyan is the machine. </span>
            <span>Warm light </span>
            <span>is a person.</span>
          </h2>
          <p className="lead">
            Software can do the reading, the sorting and the drafting. Someone
            still has to decide, and we build that moment in on purpose.
          </p>
        </Scene>

        <Scene id="start">
          <h2 className="stp">
            <span>What should </span>
            <span>we build first?</span>
          </h2>
          <Enquiry />
          <footer>
            <span>Secunderabad, Hyderabad</span>
            <span>Telugu and English</span>
            <a href={contact.instagram} target="_blank" rel="noopener">
              Instagram {contact.instagramHandle}
            </a>
            <Link href="/lab" prefetch={false}>
              The lab: turn a name into a tower
            </Link>
          </footer>
        </Scene>
      </main>
    </>
  );
}
