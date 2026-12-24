// Says a few things to the character and checks what it understood: node scripts/check-agent.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const read = (p) => stripTypeScriptTypes(readFileSync(new URL(`../src/components/${p}`, import.meta.url), "utf8"));
const code = read("home/offer.ts") + read("agent/talk.ts").replace(/^import .*offer";$/m, "");
const { hear, letter, nextStep, chips, steps } = await import(`data:text/javascript,${encodeURIComponent(code)}`);
const know = (text, brief = {}, lang = "en") => hear(text, brief, lang).brief;

/* who they are is not what they need */
for (const who of ["I have a clothing brand", "I am a travel agent", "We are an interior design studio", "low cost furniture shop", "car services and repair", "మా దగ్గర ఒక బట్టల షాప్ ఉంది"])
  assert.deepEqual(know(who), { business: who }, who);
assert.deepEqual(know("I need a website"), { need: "I need a website" });
assert.deepEqual(know("నాకు ఒక వెబ్‌సైట్ కావాలి", {}, "te"), { need: "నాకు ఒక వెబ్‌సైట్ కావాలి" });
/* a question is answered and never written into the brief */
for (const ask of ["how much does it cost?", "What are your charges", "price?", "are you a real AI", "where are you located", "ఎంత ఖర్చు అవుతుంది", "Hi", "నమస్తే"])
  assert.deepEqual(know(ask), {}, ask);
assert.match(hear("we need an app for booking", { business: "Gym" }, "en").say[0], /digital products/);
assert.equal(know("My name is Ravi.", { business: "a", need: "b", today: "c", when: "d" }).name, "Ravi");
/* the chips alone lead to a finished brief, in both languages */
for (const lang of ["en", "te"]) {
  let brief = {};
  for (let step; (step = nextStep(brief)); ) brief = hear(chips(step, lang)[0] ?? "Ravi", brief, lang, step !== "name").brief;
  assert.deepEqual(Object.keys(brief), [...steps]);
  assert.equal(letter(brief, lang).split("\n").length, 7);
}
console.log("the character understands");
