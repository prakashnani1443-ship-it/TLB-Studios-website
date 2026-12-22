import Link from "next/link";
import Chrome from "@/components/home/Chrome";
import Demo from "@/components/home/Demo";
import Enquiry from "@/components/home/Enquiry";
import Lab from "@/components/home/Lab";
import Scene from "@/components/home/Scene";
import Stage from "@/components/home/Stage";
import { Facts, Preview, Section, Status } from "@/components/work/Parts";
import { projects } from "@/lib/projects";
import { contact, site } from "@/lib/site-config";

const pillars = [
  {
    id: "ai",
    name: ["Artificial ", "Intelligence"],
    line: "Reads, prepares and asks.",
  },
  { id: "tech", name: ["Technology"], line: "Keeps the work running." },
  { id: "cre", name: ["Creativity"], line: "Makes it worth noticing." },
];

const asks = [
  {
    said: "We answer the same questions all day.",
    name: "AI agents",
    does: "An agent reads each message, prepares the answer from your own information and passes the odd ones to you.",
    first: "your WhatsApp enquiries",
  },
  {
    said: "Things get forgotten between people.",
    name: "Business automation",
    does: "Reminders, handovers and approvals move on their own, and nothing waits in someone’s memory.",
    first: "one job that is often late",
  },
  {
    said: "Everything lives in sheets and chats.",
    name: "Software systems",
    does: "One system for customers, orders, tasks and staff, shaped to the way you already work.",
    first: "the sheet everyone is afraid to touch",
  },
  {
    said: "Customers have to call us for everything.",
    name: "Digital products",
    does: "A website or web app where people can book, ask, order and check for themselves.",
    first: "the question you hear most",
  },
  {
    said: "We look like everyone else.",
    name: "Generative creative experiences",
    does: "An identity that moves, answers and keeps producing new work from its own rules. This page is one.",
    first: "your logo",
  },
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
  knowsAbout: asks.map((a) => a.name),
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
      <a className="skip" href="#ask">
        Skip to what we build
      </a>
      <Stage />
      <Chrome />
      <main>
        <Scene id="arrival">
          <h1 className="stp">
            <span>The architecture </span>
            <span>of intelligence</span>
          </h1>
          <div className="foot">
            <p className="lead">
              We design and build AI agents, business software and generative
              creative work.
            </p>
            <div className="row">
              <a className="btn" href="#start">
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
          <h2 className="sr">Three pillars</h2>
          <p className="lead">
            TLB stands on three pillars. Take one away and it is a different
            company.
          </p>
          <ul className="three">
            {pillars.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <b>
                    {p.name[0]}
                    {p.name[1] && <br />}
                    {p.name[1]}
                  </b>
                  <span>{p.line}</span>
                </a>
              </li>
            ))}
          </ul>
        </Scene>
        <Scene id="ai" className="pil">
          <h2 className="stp">
            <span>Artificial </span>
            <span>Intelligence</span>
          </h2>
          <div>
            <p className="lead">
              Many specialists around one decision. The decision stays yours.
            </p>
            <div className="caps">
              <div>
                <h3>AI agents</h3>
                <p>
                  Read messages and records, prepare the reply, and say when
                  something looks wrong.
                </p>
              </div>
              <div>
                <h3>Business automation</h3>
                <p>
                  Repeated work runs by itself and stops for a person where it
                  matters.
                </p>
              </div>
            </div>
          </div>
        </Scene>
        <Scene id="tech" className="pil">
          <h2>Technology</h2>
          <div>
            <p className="lead">
              The part that carries the load, every day, without being noticed.
            </p>
            <div className="caps">
              <div>
                <h3>Software systems</h3>
                <p>
                  One place for customers, orders, tasks and staff, in place of
                  scattered sheets.
                </p>
              </div>
              <div>
                <h3>Digital products</h3>
                <p>
                  Websites and web apps that customers can use on any phone.
                </p>
              </div>
            </div>
          </div>
        </Scene>
        <Scene id="cre" className="pil">
          <h2>Creativity</h2>
          <div>
            <p className="lead">
              The same parts, turned until they surprise you.
            </p>
            <div className="caps">
              <div>
                <h3>Generative experiences</h3>
                <p>
                  Identities, scenes and installations made from rules, so they
                  never run out.
                </p>
              </div>
              <div>
                <h3>Content systems</h3>
                <p>
                  A repeatable way to plan, write, approve and publish, in
                  Telugu and English.
                </p>
              </div>
            </div>
          </div>
        </Scene>

        <section className="sheet" id="ask">
          <div className="two">
            <h2 className="stp">
              <span>You say it </span>
              <span>plainly.</span>
            </h2>
            <p className="lead">
              You do not need to know what it is called. These are the five
              things we build, and what people say just before they need one.
            </p>
          </div>
          <ul className="asks">
            {asks.map((a) => (
              <li key={a.name}>
                <q>{a.said}</q>
                <div>
                  <h3>{a.name}</h3>
                  <p>{a.does}</p>
                  <small>Start with: {a.first}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Scene id="action">
          <h2 className="stp">
            <span>Put a problem in </span>
            <span>at the ground floor.</span>
          </h2>
          <Demo />
        </Scene>

        <Scene id="works">
          <h2 className="stp">
            <span>One stands. </span>
            <span>One is rising.</span>
          </h2>
          <p className="lead">
            Solid metal is live. Glass is still being built. When a project
            launches, its building turns to metal.
          </p>
        </Scene>
        <section className="sheet" id="projects">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <article className="prj" key={p.slug}>
                <div className="two">
                  <h3>{p.title}</h3>
                  <div>
                    <Status project={p} />
                    <p>
                      {p.problem} {p.answer}
                    </p>
                  </div>
                </div>
                <div
                  className="spread"
                  tabIndex={0}
                  role="group"
                  aria-label={`${p.title}: interface and architecture`}
                >
                  <Preview project={p} />
                  <Section project={p} />
                </div>
                <Facts project={p} />
                <Link
                  className="line"
                  href={`/work/${p.slug}`}
                  prefetch={false}
                >
                  More about {p.title}
                </Link>
              </article>
            ))}
        </section>

        <Scene id="lab">
          <h2 className="stp">
            <span>Type a name. </span>
            <span>Raise it.</span>
          </h2>
          <Lab />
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
          </footer>
        </Scene>
      </main>
    </>
  );
}
