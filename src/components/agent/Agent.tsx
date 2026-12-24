"use client";

// The character meets the visitor on the first screen, then waits in the corner. Opened, it asks
// five short questions and turns the answers into a brief the visitor sends on WhatsApp.
// Nothing is sent or stored from this page.
import { useEffect, useRef, useState } from "react";
import { contact, whatsappLink } from "@/lib/site-config";
import { count } from "@/lib/count";
import { stage } from "@/lib/stage";
import Figure from "./Figure";
import { type Brief, type Lang, chips, copy, hear, letter, nextStep, steps } from "./talk";

type Line = { me: boolean; text: string };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function Agent() {
  const [home, setHome] = useState(true);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [brief, setBrief] = useState<Brief>({});
  const [log, setLog] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [news, setNews] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLDivElement>(null);
  /** what has been said in full, and which run of speech is the current one */
  const all = useRef<Line[]>([]);
  const run = useRef(0);

  const t = copy(lang);
  const step = nextStep(brief);

  /* on the first screen it stands on the headline; further down it waits in the corner */
  useEffect(() => {
    const place = () => {
      setHome(scrollY < innerHeight * 0.45);
      const h1 = document.querySelector("#arrival h1")?.getBoundingClientRect();
      if (h1 && scrollY < innerHeight * 0.45)
        button.current?.parentElement?.style.setProperty("--up", `${innerHeight - h1.top}px`);
    };
    place();
    addEventListener("scroll", place, { passive: true });
    addEventListener("resize", place);
    const hello = setTimeout(() => setReady(true), 1400);
    return () => {
      removeEventListener("scroll", place);
      removeEventListener("resize", place);
      clearTimeout(hello);
    };
  }, []);

  /* every "Start a project" on the page opens the conversation; without scripts it is a plain link */
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("[data-talk]")) return;
      e.preventDefault();
      dialog.current?.showModal();
      setOpen(true);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  /* on a phone the conversation covers the scene, so the scene can rest */
  useEffect(() => {
    stage.covered = open && innerWidth <= 820;
  }, [open]);

  /* the phone keyboard covers the page instead of shrinking it, so follow what is really visible */
  useEffect(() => {
    const seen = window.visualViewport;
    if (!open || !seen) return;
    const fit = () => {
      dialog.current?.style.setProperty("--seen", `${seen.height}px`);
      dialog.current?.toggleAttribute("data-tight", seen.height < 560);
    };
    fit();
    seen.addEventListener("resize", fit);
    return () => seen.removeEventListener("resize", fit);
  }, [open]);

  useEffect(() => {
    if (words.current) words.current.scrollTop = words.current.scrollHeight;
  }, [log, busy]);

  async function say(lines: string[], before: Line[] = all.current) {
    const mine = ++run.current;
    all.current = [...before, ...lines.map((line) => ({ me: false, text: line }))];
    setNews(lines.join(" "));
    if (stage.still) return setLog(all.current);
    setBusy(true);
    setLog(before);
    for (const [i, line] of lines.entries()) {
      await wait(i ? 380 : 260);
      const parts = line.split(" ");
      for (let n = 1; n <= parts.length; n++) {
        if (mine !== run.current) return;
        setLog([...before, ...lines.slice(0, i).map((l) => ({ me: false, text: l })), { me: false, text: parts.slice(0, n).join(" ") }]);
        await wait(46);
      }
    }
    if (mine === run.current) setBusy(false);
  }

  const greeted = useRef(false);
  useEffect(() => {
    if (!open || greeted.current) return;
    greeted.current = true;
    count("opened");
    void say(copy("en").hello, []);
  }, [open]);

  function send(message: string, chosen = false) {
    const said = message.trim();
    if (!said) return;
    /* whoever writes in Telugu is answered in Telugu */
    const speak: Lang = /[\u0c00-\u0c7f]/.test(said) && !chosen ? "te" : lang;
    setLang(speak);
    const heard = hear(said, brief, speak, chosen);
    const next = nextStep(heard.brief);
    if (next !== step) count(next ?? "finished");
    setBrief(heard.brief);
    setText("");
    void say(heard.say, [...all.current, { me: true, text: said }]);
  }
  function speak(to: Lang) {
    setLang(to);
    void say(step ? (all.current.length < 3 ? copy(to).hello : [copy(to).ask[step]]) : copy(to).done(brief.name ?? ""), all.current.length < 3 ? [] : undefined);
  }
  function restart() {
    setBrief({});
    void say([t.ask.business], []);
  }

  const options = step ? chips(step, lang) : [];
  const known = ([...steps, "more"] as const).filter((s) => brief[s]);

  return (
    <>
      <div className={home ? "bot home" : "bot"}>
        <button type="button" ref={button} data-talk aria-label="Talk to the TLB agent">
          <Figure wave={home && ready} mood={open ? "glad" : "calm"} />
          {home && ready && (
            <span className="hey">
              Hi, I am the TLB agent. What does your business do?
              <b lang="te">తెలుగులో కూడా మాట్లాడొచ్చు</b>
            </span>
          )}
        </button>
      </div>
      <dialog className="talk" ref={dialog} aria-label="Talk to the TLB agent" onClose={() => setOpen(false)}>
        <div className="top">
          <button type="button" lang={lang === "en" ? "te" : "en"} onClick={() => speak(lang === "en" ? "te" : "en")}>
            {lang === "en" ? "తెలుగు" : "English"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <div className="meet">
          {open && <Figure mood={busy ? "talk" : step ? "calm" : "glad"} wave={!step} />}
          <dl aria-label="Your brief">
            {known.map((s) => (
              <div key={s}>
                <dt>{t.labels[s]}</dt>
                <dd>{brief[s]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="log" ref={words} tabIndex={0} role="group" aria-label="Conversation">
          {log.map((line, i) => (
            <p key={i} className={line.me ? "me" : undefined}>
              {line.text}
            </p>
          ))}
        </div>
        <p className="sr" role="status">
          {news}
        </p>
        <div className="say">
          {!busy && (
            <div className="chips">
              {options.map((o) => (
                <button type="button" key={o} onClick={() => send(o, true)}>
                  {o}
                </button>
              ))}
              {!step && (
                <>
                  <a className="btn" href={whatsappLink(letter(brief, lang))} target="_blank" rel="noopener" onClick={() => count("whatsapp")}>
                    Send on WhatsApp
                  </a>
                  <a
                    className="line"
                    onClick={() => count("email")}
                    href={`mailto:${contact.email}?subject=${encodeURIComponent("A project for TLB")}&body=${encodeURIComponent(letter(brief, lang))}`}
                  >
                    Email
                  </a>
                  <button type="button" onClick={restart}>
                    {lang === "te" ? "మళ్ళీ మొదలుపెట్టు" : "Start again"}
                  </button>
                </>
              )}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label={step ? t.ask[step] : t.labels.more}
              placeholder={lang === "te" ? "ఇక్కడ రాయండి" : "Write here"}
              enterKeyHint="send"
              autoComplete={step === "name" ? "given-name" : "off"}
              maxLength={300}
            />
            <button type="submit">{lang === "te" ? "పంపు" : "Send"}</button>
          </form>
          <p className="note">
            {lang === "te"
              ? "ముందే రాసిన జవాబులు, live AI కాదు. మీరు పంపేదాకా మీ జవాబులు ఈ page దాటి వెళ్ళవు."
              : "Written answers, not live AI. Your answers stay on this page until you send them."}
          </p>
        </div>
      </dialog>
    </>
  );
}
