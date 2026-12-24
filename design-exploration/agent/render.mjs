// Draws the character once, as pictures the page can move: body, raised arm, and the head
// in five directions and five faces. Needs playwright-core and Chrome: node render.mjs <folder of a project that has it>
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const { chromium } = createRequire(process.argv[2] + "/package.json")("playwright-core");
const frag = readFileSync(new URL("frag.glsl", import.meta.url), "utf8"), out = new URL("../../public/images/agent/", import.meta.url); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] }); const p = await b.newPage(); await p.setContent("<canvas width=1500 height=1770></canvas>");
const files = await p.evaluate(async (frag) => {
  const c = document.querySelector("canvas"), g = c.getContext("webgl2", { preserveDrawingBuffer: true }), P = g.createProgram(), W = c.width, H = c.height;
  for (const [t, s] of [[g.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}"], [g.FRAGMENT_SHADER, frag]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw g.getShaderInfoLog(x); g.attachShader(P, x); }
  g.linkProgram(P); g.useProgram(P); g.enable(g.SCISSOR_TEST); g.viewport(0, 0, W, H); const u = (n, v) => g.uniform1f(g.getUniformLocation(P, n), v); g.uniform2f(g.getUniformLocation(P, "R"), W, H); u("K", 1); u("ZM", 3.3);
  const draw = async (part, yaw, face, [x0, y0, w, h]) => { u("PART", part); u("YAW", yaw); u("FACE", face); const s = 250; for (let y = H - y0 - h; y < H - y0; y += s) for (let x = x0; x < x0 + w; x += s) { g.scissor(x, y, s, s); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); } g.finish(); await new Promise((r) => setTimeout(r, 0)); };
  const sheet = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; const x = k.getContext("2d"); x.imageSmoothingQuality = "high"; return [k, x]; };
  const res = {}, all = [0, 0, W, H], head = [300, 60, 900, 900], f = 360;
  for (const [n, part] of [["body", 1], ["arm", 2]]) { await draw(part, 0, 0, all); const [k, x] = sheet(600, 708); x.drawImage(c, 0, 0, 600, 708); res[n] = k.toDataURL("image/webp", 0.88); }
  const [k, x] = sheet(5 * f, 5 * f); for (let face = 0; face < 5; face++) for (let i = 0; i < 5; i++) { await draw(3, (2 - i) * 0.24, face, head); x.drawImage(c, ...head, i * f, face * f, f, f); } res.head = k.toDataURL("image/webp", 0.8);
  return res;
}, frag);
for (const [n, d] of Object.entries(files)) { const buf = Buffer.from(d.split(",")[1], "base64"); writeFileSync(new URL(n + ".webp", out), buf); console.log(n, buf.length); }
await p.setContent(`<body style="margin:0;background:#0a1a36;display:flex">` + Object.values(files).map((d) => `<img src="${d}" style="height:700px">`).join("")); await p.setViewportSize({ width: 1890, height: 700 }); await p.screenshot({ path: process.argv[3] }); await b.close();
