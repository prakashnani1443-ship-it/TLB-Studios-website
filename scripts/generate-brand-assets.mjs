// Run with `node scripts/generate-brand-assets.mjs`.
// Draws the favicon set and the share image from the official TLB mark
// (same geometry as src/components/brand/Logo.tsx). Needs internet once to
// fetch the headline font.
import { ImageResponse } from "next/og.js";
import toIco from "to-ico";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve(import.meta.dirname, "../public");
const INK = "#0b0f14";
const CYAN = "#00d2e8";

const h = (type, style, children, props) => ({
  type,
  props: { style: { display: "flex", ...style }, children, ...props },
});
const svg = (viewBox, body) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`)}`;
const mark = (strokeWidth) =>
  `<g fill="none" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M34 84 60 58 86 84" stroke="#fff"/><path d="M34 60 60 34 86 60" stroke="${CYAN}"/></g>`;

async function png(tree, width, height, fonts) {
  const res = new ImageResponse(tree, { width, height, fonts });
  return Buffer.from(await res.arrayBuffer());
}

// Official app icon: rounded ink tile. iOS rounds its own corners.
const tile = (size, rx = 54) =>
  png(
    h("img", {}, undefined, {
      width: size,
      height: size,
      src: svg("0 0 240 240", `<rect width="240" height="240" rx="${rx}" fill="${INK}"/><g transform="translate(36 37.4) scale(1.4)">${mark(15)}</g>`),
    }),
    size,
    size,
  );

async function font(family, weight) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`)).text();
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)[1];
  return { name: "Jakarta", weight, style: "normal", data: await (await fetch(url)).arrayBuffer() };
}

const og = h(
  "div",
  { width: 1200, height: 630, position: "relative", background: INK, color: "#fff", fontFamily: "Jakarta" },
  [
    h("img", { position: "absolute", left: 540, top: 120 }, undefined, {
      width: 1000,
      height: 972,
      src: svg("24 24 72 70", mark(16)),
    }),
    h("div", { position: "absolute", left: 72, top: 64, fontSize: 30, fontWeight: 800 }, "TLB Studios"),
    h(
      "div",
      { position: "absolute", left: 70, top: 138, flexDirection: "column", fontSize: 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: -3 },
      ["Websites, Enquiry Flows", "& Digital Systems", "for Growing", "Businesses."].map((t) => h("div", {}, t)),
    ),
    h("div", { position: "absolute", left: 72, bottom: 60, fontSize: 26, color: "#a3afbc" }, "Secunderabad, Hyderabad"),
  ],
);

const write = (name, data) => writeFile(path.join(PUBLIC, name), data);
await write("icon-512.png", await tile(512));
await write("icon-192.png", await tile(192));
await write("apple-touch-icon.png", await tile(180, 0));
await write("favicon.ico", await toIco(await Promise.all([48, 32, 16].map((s) => tile(s)))));
await write("images/brand/og-image.png", await png(og, 1200, 630, [await font("Plus+Jakarta+Sans", 800)]));
console.log("Brand assets written to public/");
