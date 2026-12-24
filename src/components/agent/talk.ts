// What the character on the homepage says. These are written answers, not a live AI model, and
// the page says so. Every fact here is already public on the site: add no prices and no promises.
import { pillars } from "@/components/home/offer";

export type Lang = "en" | "te";
export const steps = ["business", "need", "today", "when", "name"] as const;
export type Step = (typeof steps)[number];
export type Brief = Partial<Record<Step | "more", string>>;

/** The first thing not known yet. */
export const nextStep = (brief: Brief) => steps.find((s) => !brief[s]);

const builds = pillars.flatMap((p) => p.builds);

/* the six things TLB builds, in the order of offer.ts, and the words people use for them */
const needs: { hear: RegExp; te: { said: string; does: string } }[] = [
  {
    hear: /agent|chat ?bot|repl(y|ies)|same question|enquir|inquir|customer support|ఏజెంట్|బాట్|రిప్లై|ప్రశ్నలు/i,
    te: {
      said: "రోజూ అవే ప్రశ్నలకు జవాబు ఇస్తున్నాం",
      does: "దానికి AI agent సరిపోతుంది. ప్రతి message చదివి, మీ సమాచారంతోనే reply సిద్ధం చేస్తుంది. తేడాగా ఉన్నవి మీకు పంపుతుంది.",
    },
  },
  {
    hear: /automat|remind|forget|forgot|follow.?up|handover|approval|ఆటోమేష|గుర్తు|మర్చిపో|మరిచిపో/i,
    te: {
      said: "పనులు మధ్యలో మర్చిపోతున్నాం",
      does: "దానికి business automation సరిపోతుంది. Reminders, handovers, approvals తమంతట తామే ముందుకు వెళ్తాయి.",
    },
  },
  {
    hear: /software|crm|erp|\bsheets?\b|excel|billing|stock|inventory|record|సాఫ్ట్‌?వేర్|స్టాక్|లెక్కలు|రికార్డ్/i,
    te: {
      said: "అన్నీ sheets లో, chats లో ఉన్నాయి",
      does: "దానికి ఒక software system సరిపోతుంది. Customers, orders, పనులు, staff అన్నీ ఒకే చోట, మీరు పని చేసే పద్ధతిలోనే.",
    },
  },
  {
    hear: /web ?site|web ?page|\bapps?\b|booking|book online|online order|e-?commerce|వెబ్|యాప్|బుకింగ్/i,
    te: {
      said: "Website లేదా app కావాలి",
      does: "Customers వాళ్ళే book చేసుకుని, అడిగి, order పెట్టి, చూసుకునే website లేదా web app తయారు చేస్తాం.",
    },
  },
  {
    hear: /brand|\blogo\b|identity|look like everyone|design|బ్రాండ్|లోగో|డిజైన్/i,
    te: {
      said: "అందరిలాగే కనిపిస్తున్నాం",
      does: "కదిలే, స్పందించే, కొత్త కొత్తగా తయారయ్యే brand identity చేస్తాం. ఈ page కూడా అలాంటిదే.",
    },
  },
  {
    hear: /content|\bposts?\b|reels?|caption|instagram|social media|poster|marketing|కంటెంట్|పోస్ట్|రీల్|ఇన్‌?స్టా|మార్కెటింగ్/i,
    te: {
      said: "ఏం post చేయాలో తెలియట్లేదు",
      does: "దానికి content system సరిపోతుంది. Plan, రాయడం, approve, publish అన్నీ ఒక పద్ధతిలో, Telugu లో, English లో.",
    },
  },
];
const said = (i: number, lang: Lang) =>
  lang === "te" ? needs[i].te.said : i === 3 ? "We need a website or an app" : builds[i].said.replace(/\.$/, "");
const does = (i: number, lang: Lang) =>
  lang === "te" ? needs[i].te.does : `That is what we call ${builds[i].name.toLowerCase().replace("ai ", "AI ")}. ${builds[i].does}`;

const words = {
  en: {
    hello: ["Hi, I am the TLB agent.", "Tell me about your business and I will write the brief for you. What do you do?"],
    ask: {
      business: "What does your business do?",
      need: "What takes too much of your time, or what do you want to build?",
      today: "Where does that work happen today?",
      when: "When would you like to have it?",
      name: "Last one. What is your name?",
    },
    chips: {
      business: ["Shop or brand", "Clinic or lab", "Gym or salon", "Food or events", "Office or services"],
      today: ["WhatsApp", "Sheets or Excel", "Paper", "An app we have", "Nowhere yet"],
      when: ["As soon as possible", "In 1 to 3 months", "Just looking"],
      name: [],
    },
    good: { business: "Good to know.", need: "Understood. A person at TLB will read that in your own words.", today: "Then we can start from there.", when: "Noted." },
    done: (name: string) => [
      `Thank you, ${name}. Your brief is ready.`,
      "Press the button and it opens in WhatsApp. Nothing reaches TLB until you send it there.",
    ],
    added: "Added to your brief.",
    labels: { business: "Business", need: "Needs", today: "Today", when: "When", name: "Name", more: "Also" },
    letter: "Hello TLB, this is my brief from your website.",
  },
  te: {
    hello: ["నమస్తే! నేను TLB agent ని.", "మీ business గురించి చెప్పండి, మీకు ఏం కావాలో నేను రాసిపెడతాను. మీరు ఏం చేస్తారు?"],
    ask: {
      business: "మీ business ఏంటి?",
      need: "ఏ పనికి ఎక్కువ time పోతోంది? లేదా ఏం build చేయాలనుకుంటున్నారు?",
      today: "ఆ పని ఇప్పుడు ఎక్కడ జరుగుతోంది?",
      when: "ఇది ఎప్పటికి కావాలి?",
      name: "చివరి ప్రశ్న. మీ పేరు?",
    },
    chips: {
      business: ["Shop లేదా brand", "Clinic లేదా lab", "Gym లేదా salon", "Food లేదా events", "Office లేదా services"],
      today: ["WhatsApp", "Excel లేదా sheets", "పేపర్ మీద", "ఇప్పటికే app ఉంది", "ఇంకా ఎక్కడా లేదు"],
      when: ["వీలైనంత త్వరగా", "1 నుంచి 3 నెలల్లో", "ఊరికే చూస్తున్నాను"],
      name: [],
    },
    good: { business: "బాగుంది.", need: "అర్థమైంది. మీ మాటల్లోనే TLB లో ఒకరు చదువుతారు.", today: "అయితే అక్కడి నుంచే మొదలుపెట్టొచ్చు.", when: "రాసుకున్నాను." },
    done: (name: string) => [
      `థాంక్స్, ${name}. మీ brief సిద్ధంగా ఉంది.`,
      "Button నొక్కితే WhatsApp లో తెరుచుకుంటుంది. మీరు అక్కడ send చేసేదాకా TLB కి ఏమీ చేరదు.",
    ],
    added: "మీ brief లో చేర్చాను.",
    labels: { business: "Business", need: "కావాల్సింది", today: "ఇప్పుడు", when: "ఎప్పటికి", name: "పేరు", more: "ఇంకా" },
    letter: "నమస్తే TLB, మీ website నుంచి నా brief.",
  },
};
export const copy = (lang: Lang) => words[lang];
export const chips = (step: Step, lang: Lang): string[] =>
  step === "need" ? needs.map((_, i) => said(i, lang)) : words[lang].chips[step];

/* what people ask back. The first match answers. */
const questions: { hear: RegExp; en: string; te: string }[] = [
  {
    hear: /how much|(what|your).*(price|pricing|cost|charge|fee|rate)|\b(price|pricing|cost|charges?|fees?|quotation|quote|budget|entha)\s*\??$|\bentha\b.*(avut|cost|tisuk)|ఎంత (అవు|ఖర్చు|తీసు)|ధర|ఖర్చు|రేటు|ఫీజు/i,
    en: "There is no fixed price here, because it depends on the work. Send the brief and TLB will answer that directly.",
    te: "ఇక్కడ fixed price లేదు, పనిని బట్టి ఉంటుంది. Brief పంపితే TLB నేరుగా చెబుతుంది.",
  },
  {
    hear: /how long|how many (days|weeks|months)|ఎన్ని (రోజు|నెల|వార)/i,
    en: "That depends on the work too. TLB will give you a date after reading the brief.",
    te: "అది కూడా పనిని బట్టి ఉంటుంది. Brief చదివాక TLB date చెబుతుంది.",
  },
  {
    hear: /are you (an? )?(real|ai|bot|robot|human|person)|chatgpt|real ai|నువ్వు (ai|మనిషి|బాట్|రోబో)|మీరు (ai|మనిషి|బాట్|రోబో)/i,
    en: "I am a guide with written answers, not a live AI. A person at TLB reads every brief that is sent.",
    te: "నేను ముందే రాసిన జవాబులు చెప్పే guide ని, live AI కాదు. మీరు పంపే brief ని TLB లో మనిషే చదువుతారు.",
  },
  {
    hear: /where (are you|is tlb)|your (address|location|office)|which city|ఎక్కడ ఉ(న్నా|ంటా)|అడ్రస్/i,
    en: "TLB is in Secunderabad, Hyderabad, and works in Telugu and English.",
    te: "TLB సికింద్రాబాద్, హైదరాబాద్ లో ఉంది. Telugu, English రెండింట్లో పని చేస్తుంది.",
  },
  {
    hear: /what (do|can) (you|tlb)|(what|your) services|what is tlb|who (are|is) (you|tlb)|ఏం చేస్తారు|ఏమి చేస్తారు|ఏమేం చేస్తారు/i,
    en: "TLB builds AI agents, business automation, software systems, websites and apps, brand identities and content systems.",
    te: "TLB AI agents, business automation, software systems, websites, apps, brand identity, content systems తయారు చేస్తుంది.",
  },
  {
    hear: /your (phone|number|contact|email)|call me|contact (you|tlb|details|number)|(speak|talk) (to|with) (a |some|tlb)|కాల్ చే|నంబర్|ఫోన్ చే/i,
    en: "You can write to TLB on WhatsApp at +91 93901 96517, or at tlbstudios59@gmail.com.",
    te: "TLB కి WhatsApp లో +91 93901 96517 కి, లేదా tlbstudios59@gmail.com కి రాయొచ్చు.",
  },
];
/* before we know the business, "clothing brand" is who they are and "I want an app" is what they need */
const wants = /\b(need|want|build|make me|looking for|kavali|cheyali|cheyyali)\b|కావాలి|చేయాలి|చెయ్యాలి/i;
const greeting = /^(hi+|hello|hey|namaste|namaskaram|నమస్తే|నమస్కారం|హాయ్|హలో)[\s!.]*$/i;

/** Hears one message: what to remember, and what to say back. */
export function hear(text: string, brief: Brief, lang: Lang, chosen = false): { brief: Brief; say: string[] } {
  const t = words[lang];
  const step = nextStep(brief);
  const again = step ? [t.ask[step]] : [];
  if (!chosen) {
    if (greeting.test(text)) return { brief, say: [lang === "te" ? "నమస్తే!" : "Hello!", ...again] };
    const asked = questions.find((q) => q.hear.test(text));
    if (asked) return { brief, say: [asked[lang], ...again] };
  }
  if (!step) return { brief: { ...brief, more: [brief.more, text].filter(Boolean).join(". ") }, say: [t.added] };

  const need = chosen ? chips("need", lang).indexOf(text) : needs.findIndex((n) => n.hear.test(text));
  const answer = need >= 0 ? does(need, lang) : t.good.need;
  /* some people start with what they want: keep that, and still ask who they are */
  if (step === "business" && !chosen && need >= 0 && wants.test(text) && !brief.need) {
    return { brief: { ...brief, need: text }, say: [answer, t.ask.business] };
  }
  const answered = step === "name" ? text.replace(/^(my name is|my name's|i am|i'm|this is|నా పేరు|నేను)\s+/i, "").replace(/[.!]+$/, "") : text;
  const known = { ...brief, [step]: answered };
  const next = nextStep(known);
  if (!next) return { brief: known, say: t.done(answered) };
  return { brief: known, say: [step === "need" ? answer : t.good[step as keyof typeof t.good], t.ask[next]] };
}

export function letter(brief: Brief, lang: Lang) {
  const { labels, letter: first } = words[lang];
  const lines = ([...steps, "more"] as const).flatMap((s) => (brief[s] ? [`${labels[s]}: ${brief[s]}`] : []));
  return [first, "", ...lines].join("\n");
}
