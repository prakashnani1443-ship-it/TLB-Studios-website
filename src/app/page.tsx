import Link from "next/link";
import Capabilities from "@/components/home/Capabilities";
import Chrome from "@/components/home/Chrome";
import Demo from "@/components/home/Demo";
import Enquiry from "@/components/home/Enquiry";
import Scene from "@/components/home/Scene";
import Stage from "@/components/home/Stage";
import { capabilities } from "@/components/home/offer";
import { Status } from "@/components/work/Parts";
import { projects } from "@/lib/projects";
import { contact, site } from "@/lib/site-config";

const method = [
  { word: "Think", does: "Find where the work gets stuck." },
  { word: "Learn", does: "Study your records, your rules and your words." },
  { word: "Build", does: "Put one working part in place, then the next." },
];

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
  knowsAbout: capabilities.map((c) => c.name),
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
      <a className="skip" href="#capabilities">
        Skip to what we build
      </a>
      <Stage />
      <Chrome />
      <main>
        <Scene id="top">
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
              <a className="btn" href="#contact">
                Start a project
              </a>
              <a className="line" href="#demo">
                See an agent at work
              </a>
            </div>
          </div>
        </Scene>

        <Scene id="capabilities">
          <h2>What we build</h2>
          <Capabilities />
        </Scene>

        <Scene id="demo">
          <h2>See an agent at work</h2>
          <Demo />
        </Scene>

        <Scene id="work">
          <div className="head">
            <h2>Selected work</h2>
            <p>Solid metal is live. Glass is still being built.</p>
          </div>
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

        <Scene id="about">
          <h2 className="stp">
            <span>Software does the work. </span>
            <span>A person decides.</span>
          </h2>
          <p className="lead">
            TLB is a studio in Secunderabad, Hyderabad, working in Telugu and
            English. We build the moment of approval in on purpose.
          </p>
          <dl className="method">
            {method.map((m) => (
              <div key={m.word}>
                <dt>{m.word}</dt>
                <dd>{m.does}</dd>
              </div>
            ))}
          </dl>
        </Scene>

        <Scene id="contact">
          <h2 className="stp">
            <span>What should </span>
            <span>we build first?</span>
          </h2>
          <Enquiry />
          <footer>
            <span>Secunderabad, Hyderabad</span>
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
