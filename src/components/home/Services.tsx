// Each service shows a small piece of the thing it delivers instead of an icon.

function Website() {
  return (
    <div className="art art-site" aria-hidden="true">
      <div className="site-page">
        <div className="site-nav"><i /><span>Menu</span></div>
        <p>Your shop, open all night.</p>
        <span className="site-btn">Ask on WhatsApp</span>
        <div className="site-info"><span>Open today</span><span>10 am to 9 pm</span></div>
        <div className="site-info"><span>Find us</span><span>Directions</span></div>
      </div>
    </div>
  );
}

function Enquiries() {
  return (
    <div className="art art-flow" aria-hidden="true">
      <ul>
        {["Instagram DM", "WhatsApp", "Website", "Phone call"].map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <svg viewBox="0 0 100 200" preserveAspectRatio="none" fill="none">
        {[25, 75, 125, 175].map((y) => (
          <path
            key={y}
            d={`M0 ${y} 30 ${y} 70 100 100 100`}
            stroke="var(--accent)"
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <p>One list of enquiries</p>
    </div>
  );
}

function Reels() {
  return (
    <div className="art art-reels" aria-hidden="true">
      <p className="reel reel-a">Gym join ayye mundu 3 questions</p>
      <p className="reel reel-b" lang="te">మీ షాప్ ఆన్‌లైన్‌లో ఉందా?</p>
      <p className="reel reel-c">Eggless cake ela chestaru?</p>
    </div>
  );
}

function Automation() {
  return (
    <div className="art art-rule" aria-hidden="true">
      <p>
        When <mark>an order is confirmed</mark>, add it to{" "}
        <mark>Friday&apos;s list</mark> and message <mark>the kitchen</mark>.
      </p>
    </div>
  );
}

const services = [
  {
    title: "Websites & Landing Pages",
    text: "A fast page that answers the usual questions and gives people one clear way to reach you.",
    Art: Website,
  },
  {
    title: "Enquiry & Follow-up Flows",
    text: "Every message gets a quick reply and a reminder, whichever app it came from.",
    Art: Enquiries,
  },
  {
    title: "Telugu-English Reels & Instagram Clean-up",
    text: "Short videos in the language your customers speak, on a profile that explains what you do.",
    Art: Reels,
  },
  {
    title: "Automation & Simple Business Systems",
    text: "The jobs you repeat every day, written once as a rule and done for you.",
    Art: Automation,
  },
];

export default function Services() {
  return (
    <section id="services" className="wrap services">
      <h2>Four things we do for local businesses.</h2>
      <div className="service-grid">
        {services.map(({ title, text, Art }) => (
          <article key={title}>
            <Art />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
