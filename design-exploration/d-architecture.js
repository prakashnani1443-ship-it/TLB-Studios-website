/* The Architecture of Intelligence. Raw WebGL2, no libraries.
   Twelve chevrons taken from the TLB mark (stroke = 1 unit, 45 degree arms, 1.5 units apart) make every scene on the page.
   Light lives only in the joint between two chevrons: cyan where the machine works, warm where a person decides. */
(() => {
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, TOUCH = matchMedia("(hover:none)").matches;
const C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), L = (a, b, t) => a + (b - a) * t, S = (a, b, v) => { v = C((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const H = Math.SQRT1_2, PI = Math.PI, RAD = PI / 180;
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- page behaviour, works without WebGL ---------- */
const secs = $$("main>section"), levels = secs.filter((s) => s.dataset.n);
levels.forEach((s) => {
  $("#rail").insertAdjacentHTML("beforeend", `<li><a href="#${s.id}"><span>${s.dataset.n}</span><svg viewBox="0 0 30 20" aria-hidden="true"><path d="M5 16 15 6 25 16"/></svg></a></li>`);
  $("#dir").insertAdjacentHTML("beforeend", `<a href="#${s.id}">${s.dataset.n}<small>${s.dataset.d}</small></a>`);
});
$("#open").onclick = () => $("#dlg").showModal(); $("#close").onclick = () => $("#dlg").close();
$$("#dir a").forEach((a) => (a.onclick = () => $("#dlg").close()));

const CASES = [
  { n: "A caterer", s: ["“Is 14 February free? About 400 guests, all vegetarian.”", "An event enquiry. Date, guest count and menu type found.", "That day is open in the kitchen calendar. Tastings are free on Thursday.", "Drafted a reply with the vegetarian menus and two tasting times.", "No price has been promised. A question about allergies was added."], alt: "Rewrote it shorter, with one tasting time.", done: "Reply sent. The date is held, and the tasting is in the calendar." },
  { n: "A clinic", s: ["“I can’t come today. Can I move my appointment?”", "A patient wants to move a visit. Nothing urgent is mentioned.", "Two openings tomorrow with the same doctor.", "Drafted a reply offering both times.", "No medical detail is included. The name matches the record."], alt: "Rewrote it to offer the later time first.", done: "Reply sent. Today’s slot is open again for someone else." },
  { n: "A distributor", s: ["Stock count: cooking oil is below its safe level.", "A shortage, not a typing error. It matches this week’s sales.", "Two suppliers can deliver before the weekend.", "Drafted a purchase order for the usual quantity.", "Within the buying limit. The supplier’s details match the file."], alt: "Rewrote it for half the usual quantity.", done: "Order placed, and the store team knows when to expect it." }];
const ROLE = ["Comes in", "Reader", "Planner", "Writer", "Checker", "You"];
const demo = { c: 0, k: 0, t: 0, done: false, alt: false }, steps = $("#steps"), ask = $("#ask");
CASES.forEach((c, i) => { const b = document.createElement("button"); b.textContent = c.n; b.onclick = () => run(i); $("#tabs").append(b); });
const btn = (t, f, c) => { const b = document.createElement("button"); b.className = c; b.textContent = t; b.onclick = f; return b; };
function paint() {
  const c = CASES[demo.c]; [...$("#tabs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === demo.c));
  steps.innerHTML = ""; ROLE.forEach((r, i) => { const li = document.createElement("li"), on = i <= demo.k; li.className = (on ? "on" : "") + (i === 5 && on ? " me" : ""); li.innerHTML = `<b>${r}</b><p></p>`; li.lastChild.textContent = !on ? "" : i === 3 && demo.alt ? c.alt : i < 5 ? c.s[i] : demo.done ? c.done : "Nothing leaves the building until you say so."; steps.append(li); });
  ask.innerHTML = "";
  if (demo.k === 5 && !demo.done) ask.append(btn("Approve", () => { demo.done = true; paint(); ask.querySelector("button")?.focus({ preventScroll: true }); }, "btn"), ...(demo.alt ? [] : [btn("Ask for a change", () => { demo.alt = true; demo.k = 3; paint(); tick(); }, "line")]));
  else if (demo.done) ask.append(btn("Run the next one", () => run((demo.c + 1) % 3), "line"));
}
function tick() { clearTimeout(demo.t); if (demo.k < 5) demo.t = setTimeout(() => { demo.k++; paint(); tick(); }, RM ? 500 : 1250); }
function run(i) { Object.assign(demo, { c: i, k: 0, done: false, alt: false, go: true }); paint(); tick(); }
paint(); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); demo.go || run(0); } }, { rootMargin: "-45% 0px" }).observe($("#action"));

const words = () => $("#msg").value.trim().split(/\s+/).filter(Boolean).length;
const wa = () => ($("#wa").href = "https://wa.me/919390196517?text=" + encodeURIComponent($("#msg").value.trim() || "Hello TLB, I would like to talk about a project.")); $("#msg").oninput = wa; wa();
$("#hint").textContent = TOUCH ? "Watch the mark drift apart and return. It only exists from here." : "Move your cursor. From anywhere else, the A falls apart.";

/* ---------- WebGL ---------- */
const cv = $("#gl"), gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
if (!gl || !gl.getExtension("EXT_color_buffer_float")) { document.documentElement.classList.add("nogl"); secs.forEach((s) => s.classList.remove("day")); return; }
gl.getExtension("OES_texture_float_linear");
const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 VP;uniform vec3 eye;uniform vec4 look;/* day, fog, time, floor */uniform vec4 frame;/* 1/w,1/h, glow x, glow y */uniform float pxk;
#define day look.x
const vec3 CY=vec3(0.,.50,.64),WARM=vec3(1.,.72,.40);
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);uvec2 q=uvec2(ivec2(i)+32768);
#define hh(a,b) (float(((q.x+a)*1597334677u^(q.y+b)*3812015801u)*(((q.x+a)*1597334677u^(q.y+b)*3812015801u)>>15|1u)&0xffffu)/65535.)
return mix(mix(hh(0u,0u),hh(1u,0u),f.x),mix(hh(0u,1u),hh(1u,1u),f.x),f.y);}
vec3 bg(vec2 s){vec2 d=(s-frame.zw)*vec2(1.15,1.);float g=exp(-dot(d,d)*1.9);
 vec3 n=vec3(.0035,.0045,.0055)+vec3(.030,.036,.043)*g+vec3(.030,.021,.012)*exp(-dot(d*vec2(.7,2.6),d*vec2(.7,2.6))*2.2);
 vec3 w=mix(vec3(.66,.62,.565),vec3(.50,.475,.44),smoothstep(-.2,1.,s.y))+vec3(.62,.57,.49)*exp(-dot(d*vec2(.75,1.1),d*vec2(.75,1.1))*1.1);return mix(n,w,day);}
`;
const VS = COMMON + `layout(location=0)in vec3 c;layout(location=1)in vec3 o;layout(location=2)in vec4 a0;layout(location=3)in vec4 a1;layout(location=4)in vec4 a2;layout(location=5)in vec4 a3;layout(location=6)in vec4 a4;
centroid out vec3 P,N,B;centroid out vec2 lp;flat out vec4 M;flat out vec3 X;centroid out vec3 U;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){float b=min(max(.02*a3.w,2.3*pxk*length(eye-a0.xyz)),.45*min(a2.x,min(a2.y,a2.z)));vec3 p=c*(a2.xyz-b)+o*b;P=a0.xyz+rot(a1,p);N=rot(a1,normalize(o));B=rot(a1,vec3(1,0,0));U=p;
float k=cos(a3.z),s=sin(a3.z);lp=a3.xy+mat2(k,s,-s,k)*p.xy/a3.w;M=a4;X=vec3(a0.w,a2.w,a2.x);gl_Position=VP*vec4(P,1);}`;
const LIGHT = `uniform sampler2DShadow sh;uniform mat4 SM;uniform vec3 sun;uniform float clip;
float box(vec3 d,vec3 c,vec3 u,vec2 h,float r){float k=dot(d,c);if(k<.02)return 0.;vec3 t=d/k;vec3 v=cross(c,u);vec2 q=abs(vec2(dot(t,u),dot(t,v)));vec2 e=smoothstep(h+r,max(h-r,0.),q);return e.x*e.y*(h.x/(h.x+r*.6));}
vec3 env(vec3 d,float r){
 vec3 n=mix(vec3(.010,.012,.015),vec3(.030,.035,.042),smoothstep(-.3,1.,d.y));
 n+=vec3(1.,.95,.88)*7.*box(d,normalize(vec3(.12,1.,.25)),normalize(vec3(1.,-.12,0.)),vec2(.16,1.5),r);
 n+=vec3(.84,.92,1.)*5.5*box(d,normalize(vec3(-1.,.28,.30)),normalize(vec3(.3,0.,1.)),vec2(.09,1.3),r);
 n+=vec3(1.,.93,.84)*4.5*box(d,normalize(vec3(.9,.2,-.55)),normalize(vec3(.55,0.,.9)),vec2(.14,1.2),r);
 n+=vec3(.95,.97,1.)*.52*box(d,normalize(vec3(-.35,.42,1.)),normalize(vec3(1.,0.,.35)),vec2(.75,.42),r+.45);
 vec3 w=mix(vec3(.26,.24,.215),vec3(.66,.63,.585),smoothstep(-.45,.8,d.y+.25*d.x));
 w*=1.-.86*box(d,normalize(vec3(-.8,.25,.7)),normalize(vec3(.7,0.,.8)),vec2(.34,2.),r+.06);
 w*=1.-.8*box(d,normalize(vec3(.9,.5,.5)),normalize(vec3(.5,0.,-.9)),vec2(.22,2.),r+.06);
 w+=vec3(1.,.97,.92)*8.*box(d,normalize(vec3(.1,1.,.3)),vec3(1,0,0),vec2(.12,1.4),r)+vec3(1.,.98,.95)*7.*box(d,normalize(vec3(-.75,.35,.62)),normalize(vec3(.62,0.,.75)),vec2(.07,1.6),r)+vec3(.94,.97,1.)*4.*box(d,normalize(vec3(.62,.1,.78)),normalize(vec3(.78,0.,-.62)),vec2(.05,1.6),r);
 return mix(n,w,day);}
float shadow(vec3 p,float a,int N){vec4 q=SM*vec4(p,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;
 float an=N<6?.6:fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,t=0.;for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*a,h=float(i)*2.4+an;t+=texture(sh,vec3(s.xy+vec2(cos(h),sin(h))*r,s.z-.0016));}return t/float(N);}
/* daylight enters through chevron-shaped openings */
float gobo(vec3 p){vec4 q=SM*vec4(p,1);vec2 w=q.xy/length(vec3(SM[0][0],SM[1][0],SM[2][0]));float t=(w.y+1.5+abs(w.x+1.))*.7071/6.4,b=abs(fract(t)-.5)*2.;return mix(1.,smoothstep(.30,.46,b),day);}
`;
const FS = COMMON + LIGHT + `centroid in vec3 P,N,B;centroid in vec2 lp;flat in vec4 M;flat in vec3 X;centroid in vec3 U;out vec4 col;
vec3 lit(float i){return i<0.?WARM*-i:CY*i;}
void main(){if(P.y<clip)discard;vec3 V=normalize(eye-P),n=normalize(N);vec2 sc=gl_FragCoord.xy*frame.xy*2.-1.;float dist=length(eye-P),fog=1.-exp(-pow(dist*look.y,2.));
 float t=(lp.y+abs(lp.x))*.7071,s=(abs(lp.x)-lp.y)*.7071;
 if(M.w>.5){/* light */float I=M.y;vec3 e;if(M.w>1.5)e=WARM*I*(.35+2.6*pow(smoothstep(1.7,-.1,P.y-(X.z<1.?6.2:0.)),2.)*exp(-P.x*P.x*(X.z<1.?0.:1.6)));else{float p=fract(s*.16-look.z*.22+X.x);e=lit(I)*(1.9+4.*exp(-pow((p-.5)*9.,2.))*step(0.,M.x))*mix(1.,.12,smoothstep(.03,.36,abs(dot(n,V))));}
  col=vec4(mix(e,bg(sc),fog*.8),1);return;}
 float sil=X.y,gls=M.z;
 /* brushed grain runs along each member and fades before it can shimmer */
 vec3 A=normalize(B-n*dot(B,n)+1e-4),W=cross(n,A);vec2 g=vec2(dot(U,vec3(1,.02,.02)),dot(U,vec3(0,1,1)));float px=fwidth(g.y)*70.,gr=(n2(g*vec2(2.2,70.)+X.x*91.)-.5)*(1.-smoothstep(.35,1.2,px));
 float ro=mix(.16,.22,sil)+.10*n2(g*vec2(1.1,9.)+X.x*37.);n=normalize(n+W*gr*.085*(1.-gls));
 vec3 r=reflect(-V,n);r=normalize(r*17.+(P-vec3(0,4,0))*mix(vec3(.6,.16,.6),vec3(1.5,.75,1.2),day));float f=pow(1.-max(dot(n,V),0.),5.);
 vec3 F0=mix(mix(vec3(.135,.140,.150),vec3(.030,.032,.036),day)*(.86+.28*X.x),vec3(.80,.79,.765),sil),F=F0+(vec3(1)-F0)*f*mix(.75,.5,day);
 float sd=max(dot(n,sun),0.),shv=clip>-90.?1.:shadow(P+n*.06,.0022,5)*gobo(P);vec3 hv=normalize(sun+V);
 float ao=mix(.55,1.,smoothstep(0.,1.6,P.y-look.w));
 vec3 c=env(r,ro)*F*smoothstep(.0,.14,dot(n,V))*mix(mix(.62,1.,shv),1.,.25)*ao;
 vec3 sc2=mix(vec3(.55,.60,.68),vec3(3.4,3.1,2.6),day);c+=sc2*shv*sd*(mix(mix(vec3(.020,.022,.025),vec3(.0085),day),vec3(.15),sil)+F*pow(max(dot(n,hv),0.),70.)*1.6);
 c+=mix(vec3(.012,.014,.017),mix(vec3(.0025),vec3(.10,.096,.09),sil),day)*(.5+.5*n.y)*ao;
 /* the joint lights the two faces it separates, and grazes the front */
 float up=.53-t,lo=t+.53,eh=smoothstep(2.0,1.,s),el=smoothstep(.2,1.,s)*smoothstep(3.1,2.2,s);vec2 d2=normalize(vec2(sign(lp.x),1.));float gz=.82+gr*2.2;
 vec3 j=lit(M.y)*eh*(exp(-max(up,0.)*17.)*.42+exp(-max(up,0.)*4.)*.06)+lit(M.x)*el*(exp(-max(lo,0.)*17.)*.42+exp(-max(lo,0.)*4.)*.06);
 c+=j*gz*mix(1.,.25,day)*(1.-gls)*(.7+sil);
 if(gls>.02){float e=pow(1.-abs(dot(n,V)),1.8),bv=smoothstep(.985,.80,max(max(abs(dot(normalize(N),normalize(B))),abs(dot(normalize(N),normalize(cross(N,B)+1e-5)))),0.));float wv=.5+.5*sin(look.z*.7+X.x*6.283);vec3 gc=min(env(r,.06),vec3(1.5))*(.08+.8*f)+mix(vec3(.010,.052,.064),vec3(.50,.70,.73),day)*(.35+1.5*e)*(.7+.5*wv)+CY*(.10+.22*wv)*e;float a=mix(.13,.80,e);c=mix(c,gc,gls);a=mix(1.,a,gls);c=mix(c,bg(sc),fog);col=vec4(c*a,a);return;}
 c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.55)*.9);col=vec4(mix(c,bg(sc),fog),1);}`;
const FLOORV = COMMON + `layout(location=0)in vec2 c;out vec3 P;void main(){P=vec3(c.x*160.,look.w,c.y*160.);gl_Position=VP*vec4(P,1);}`;
const FLOORF = COMMON + LIGHT + `in vec3 P;out vec4 col;uniform sampler2D refl;void main(){vec2 uv=gl_FragCoord.xy*frame.xy,sc=uv*2.-1.;float dist=length(eye-P);vec3 V=(eye-P)/dist;float f=pow(1.-V.y,4.);
 float g=n2(P.xz*.9)*.6+n2(P.xz*3.7)*.4;vec2 jt=(vec2(n2(P.xz*5.),n2(P.zx*5.+9.))-.5)*.004;
 vec3 r=textureLod(refl,uv+jt,1.1+g*1.1).rgb*.6+textureLod(refl,uv+jt*3.,3.4).rgb*.4;float shv=day<.01?1.:shadow(P,.011,10)*gobo(P);
 /* large stone slabs, jointed like the logo: at 45 degrees */
 vec2 q=mat2(.7071,-.7071,.7071,.7071)*P.xz/4.25;vec2 e=abs(fract(q)-.5);float w=fwidth(q.x)+fwidth(q.y),jn=(1.-smoothstep(.0,.006+w,.5-max(e.x,e.y)))*(1.-smoothstep(.03,.16,w));
 vec3 n=vec3(.0045,.0052,.006)*(1.+g)+r*(.30+.45*f)*(.8+.2*g);n*=1.-.45*jn;
 vec3 d=mix(vec3(.50,.475,.445),vec3(1.34,1.24,1.08),shv)*(.94+.05*g);d=mix(d,r*1.02,.16+.35*f);d*=1.-.10*jn;
 float fog=1.-exp(-pow(dist*look.y*1.15,2.));col=vec4(mix(mix(n,d,day),bg(sc),max(fog,smoothstep(60.,130.,length(P.xz)))),1);}`;
const QUADV = COMMON + `layout(location=0)in vec2 c;out vec2 u;uniform vec4 rect;uniform vec4 org;uniform float mode;void main(){u=c*.5+.5;if(mode<.5)gl_Position=vec4(c,.9999,1);else if(mode<1.5)gl_Position=vec4(rect.xy+c*rect.zw,.9998,1);else gl_Position=VP*vec4(org.xyz+vec3(c.x*rect.z,(c.y*.5+.5)*2.*rect.w,0),1);}`;
const BGF = COMMON + `in vec2 u;out vec4 col;void main(){col=vec4(bg(u*2.-1.),1);}`;
const WORDF = COMMON + `in vec2 u;out vec4 col;uniform sampler2D tx;uniform float al,clip,mode;uniform vec4 wipe;void main(){float a=texture(tx,u).a*al;a*=smoothstep(0.,.25,wipe.x*1.25-abs(u.x-wipe.y));vec3 c=mix(vec3(.80,.76,.70),vec3(.012,.014,.016),day);if(mode>1.5){c*=mix(.45,1.1,u.y);}col=vec4(c*a,a);}`;
const POSTV = `#version 300 es
layout(location=0)in vec2 c;out vec2 u;void main(){u=c*.5+.5;gl_Position=vec4(c,0,1);}`;
const PF = `#version 300 es
precision highp float;in vec2 u;out vec4 col;uniform sampler2D a,b;uniform vec4 k;`;
const DOWN = PF + `void main(){vec2 p=k.xy;vec3 c=(texture(a,u+p*vec2(-1,-1)).rgb+texture(a,u+p*vec2(1,-1)).rgb+texture(a,u+p*vec2(-1,1)).rgb+texture(a,u+p).rgb)*.25;if(k.z>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(k.z,k.z*2.4,m);c=min(c,vec3(6.));}col=vec4(c,1);}`;
const UP = PF + `void main(){vec2 p=k.xy;vec3 c=vec3(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(a,u+p*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.);col=vec4(c/16.*k.z,1);}`;
const FIN = PF + `void main(){vec3 c=texture(a,u).rgb+texture(b,u).rgb*k.x;vec2 d=u-.5;c*=1.-dot(d,d)*mix(.75,.22,k.y);c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(c,vec3(1./2.2));float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+k.z,vec2(.06711056,.00583715))))-.5;col=vec4(c+g*.011,1);}`;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
/* nothing asks for a result here, so the browser can compile off the main thread and the words stay usable */
const KP = gl.getExtension("KHR_parallel_shader_compile");
const prog = (v, f) => { const p = gl.createProgram(), s = [sh(gl.VERTEX_SHADER, v), sh(gl.FRAGMENT_SHADER, f)]; s.forEach((o) => gl.attachShader(p, o)); gl.linkProgram(p); let u; return { p, get u() { if (u) return u; u = {}; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), ...s.map((o) => gl.getShaderInfoLog(o))); for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return u; } }; };
const built = () => new Promise((res) => { const ck = () => !KP || Object.values(PR).every((x) => gl.getProgramParameter(x.p, KP.COMPLETION_STATUS_KHR)) ? res() : setTimeout(ck, 30); setTimeout(ck, 30); });
const PR = { m: prog(VS, FS), sh: prog(VS, `#version 300 es
precision highp float;flat in vec4 M;void main(){if(M.w>.5||M.z>.6)discard;}`), fl: prog(FLOORV, FLOORF), bg: prog(QUADV, BGF), wd: prog(QUADV, WORDF), dn: prog(POSTV, DOWN), up: prog(POSTV, UP), fin: prog(POSTV, FIN) };

/* three parts make every chevron: a beam, a rounded end and a rounded corner */
const arc = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(L(a, b, i / n) * RAD)), cs = (t) => [Math.cos(t), Math.sin(t)];
const corner = (x, y, a) => arc(a, a + 90, 2, (t) => [x, y, ...cs(t)]);
const shapes = [[...corner(1, 1, 0), ...corner(-1, 1, 90), ...corner(-1, -1, 180), ...corner(1, -1, 270)], [...arc(-90, 90, 14, (t) => [...cs(t), ...cs(t)]), [.03, 1, 0, 1], [.03, 1, -H, H], [.03, 1, -1, 0], [.03, -1, -1, 0], [.03, -1, -H, -H], [.03, -1, 0, -1]], [...arc(0, 90, 10, (t) => [...cs(t), ...cs(t)]), ...corner(-1, 1, 90), ...corner(-1, -1, 180), ...corner(1, -1, 270)]];
const STR = 20, MAXI = 420;
const mesh = shapes.map((pts) => {
  const n = pts.length, v = [], ix = []; for (const [z, a, b] of [[1, 0, 1], [1, H, H], [1, 1, 0], [-1, 1, 0], [-1, H, -H], [-1, 0, -1]]) for (const [x, y, nx, ny] of pts) v.push(x, y, z, nx * a, ny * a, b);
  for (let r = 0; r < 5; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); ix.push(a, a + n, b, b, a + n, b + n); }
  for (let i = 1; i < n - 1; i++) ix.push(0, i, i + 1, 5 * n, 5 * n + i + 1, 5 * n + i);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [0, 1].forEach((l) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, l * 12); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, MAXI * STR * 4, gl.DYNAMIC_DRAW);
  for (let l = 0; l < 5; l++) { gl.enableVertexAttribArray(2 + l); gl.vertexAttribPointer(2 + l, 4, gl.FLOAT, false, STR * 4, l * 16); gl.vertexAttribDivisor(2 + l, 1); }
  return { vao, buf, n: ix.length, d: new Float32Array(MAXI * STR), o: 0, g: 0 };
});
const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

/* ---------- small maths ---------- */
const qz = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)], qy = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)], qx = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qr = (q, v) => { const [x, y, z, w] = q, a = y * v[2] - z * v[1] + w * v[0], b = z * v[0] - x * v[2] + w * v[1], c = x * v[1] - y * v[0] + w * v[2]; return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)]; };
const ql = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, r = a.map((v, i) => L(v, b[i] * s, t)), n = 1 / Math.hypot(...r); return r.map((v) => v * n); };
const l3 = (a, b, t) => [L(a[0], b[0], t), L(a[1], b[1], t), L(a[2], b[2], t)], norm = (a) => { const n = 1 / Math.hypot(...a); return a.map((v) => v * n); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; };
const view = (e, t) => { const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (f, as, n, fr, sx, sy) => new Float32Array([1 / (f * as), 0, 0, 0, 0, 1 / f, 0, 0, -sx, -sy, (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0]);

/* ---------- the parts ---------- */
const NF = 12, CH = 1.5, Y0 = .5 + 26 / 16, ARM = 26 * Math.SQRT2 / 16, YC = 33 / 16, parts = [];
for (let j = 0; j < NF; j++) {
  const add = (m, x, y, a, hx, hy) => parts.push({ j, m, x, y, a, hx, hy, zo: (R() - .5), zs: R(), r: R(), r2: R() });
  add(2, 0, 0, PI / 4, .5, .5);
  const W = [.24, .52, .24];
  for (const side of [1, -1]) {
    const a = side > 0 ? -PI / 4 : -3 * PI / 4, dx = H * side, dy = -H, px = H * side, py = H; /* along, outward */
    let t = -.5; W.forEach((w, wi) => { const cut = wi === 1 ? [.5, L(1.1, 1.75, R()), ARM] : [.5, ARM]; const tc = t + w / 2; t += w; for (let i = 1; i < cut.length; i++) { const c = (cut[i] + cut[i - 1]) / 2; add(0, dx * c + px * tc, dy * c + py * tc, a, (cut[i] - cut[i - 1]) / 2 - .004, w / 2 - .004), (parts[parts.length - 1].in = wi === 1 ? 1 : 0); } });
    add(1, dx * ARM, dy * ARM, a, .5, .5);
  }
}
/* layouts: where each of the twelve chevrons stands in each scene */
const T = [0, 0, 0, 1], up = (j) => Y0 + CH * j;
const lay = {
  tower: (j) => ({ p: [0, up(j), 0], q: T, s: 1, d: 1.75 - .035 * j }),
  deep: (j) => ({ p: [0, up(j), -1.2 - .16 * j], q: T, s: 1, d: 3.1 - .12 * j }),
  iris: (j, t) => { const k = j >> 1, a = k * PI / 3 + t * .05, r = (j & 1 ? 1.02 : 2.52) + .55; return { p: [Math.sin(a) * -r, 6.9 + Math.cos(a) * r, j & 1 ? .25 : 0], q: qz(a + PI), s: 1, d: j & 1 ? .62 : .42 }; },
  wall: (j) => { const c = j % 4, h = (j / 4) | 0, dn = c & 1, y = Y0 + 1.5 * h; return { p: [(c - 1.5) * 3.25, dn ? y - 1.625 : y, (c & 1 ? -.04 : 0)], q: dn ? qz(PI) : T, s: 1, d: 1.5 - h * .22 - (dn ? .06 : 0) }; },
  shell: (j, t) => { const k = NF - 1 - j, s = 1.62 * Math.pow(.872, k), a = -.5 - k * .545 + t * .04, r = 2.95 * s; return { p: [Math.cos(a) * r, 7 + Math.sin(a) * r, -k * .16], q: qz(a), s, d: .78 * s }; },
  works: (j) => { const k = j % 4; if (j < 4) return { p: [0, up(k), 0], q: T, s: 1, d: 1.5 - k * .18, m: k & 1 }; if (j < 8) return { p: [GX + (k - 1.1) * 1.56, 2.125, 0], q: qz(-PI / 2), s: 1, d: .55, g: 1 }; const a = k * PI / 2; return { p: [GX * 2 + Math.sin(a) * 2.35, Y0, Math.cos(a) * 2.35], q: qy(a), s: 1, d: .42, g: 1 }; },
  lab: (j) => { const a = +$("#r1").value, b = +$("#r2").value, c = +$("#r3").value, r = c * 2.6, y = j * a * .85; return { p: [Math.sin(y) * r, Y0 + (CH + b * .9 - c * .25) * j, Math.cos(y) * r], q: qm(qy(y), qx(-c * .5)), s: 1 - c * .022 * j, d: L(1.5, .42, C(Math.abs(a) * 2 + c)), m: 0 }; },
  row: (j) => { const k = j >> 1; return { p: [k * 1.9, Y0 + (j & 1) * CH, -k * 5.2], q: T, s: 1, d: .8 }; },
};
/* scenes, in page order. yaw and pitch in degrees; w is the width that must stay in view on a narrow screen */
const G = { sun: [-.45, .8, .5] };
const scenes = {
  arrival: { lay: "deep", yaw: 31, pitch: -14.5, dist: 12.4, t: [0, 4.4, 0], fov: 56, sh: [.46, .02], shM: [.16, .47], distM: 15.5, fog: .026, seam: (j) => 1.3 * Math.exp(-j * .12), door: 1.7, gl: [.35, -.1], creep: [-7, 0, -1.2] },
  think: { lay: "tower", ex: 1, yaw: -46, pitch: 7, distK: 1.12, t: [0, YC, -2.5], fov: 58, sh: [0, 0], floor: -7.5, fog: .024, seam: () => 0, gl: [0, 0], creep: [16, 0, 0] },
  learn: { lay: "tower", ex: 1, ln: 1, yaw: 0, pitch: 0, distK: 1, t: [0, YC, 0], fov: 58, floor: -7.5, fog: .019, seam: (j, p) => (j ? 0 : 1.5 * S(.42, .62, p)), gl: [0, 0] },
  build: { lay: "tower", yaw: 0, pitch: -2.2, dist: 42, t: [0, 9.2, 0], fov: 30, sh: [0, .10], shM: [0, .12], fog: .0088, seam: (j, p) => 1.25 * S(j / 15, j / 15 + .12, p + .12), gl: [0, -.45], creep: [-5, 0, 0], w: 1 },
  action: { lay: "tower", yaw: -28, pitch: -1, dist: 34, t: [0, 8.9, 0], fov: 36, sh: [.44, .05], shM: [.66, .40], distM: 56, fog: .0105, seam: (j) => demoLight[j], gl: [.44, -.3], creep: [8, 0, 0] },
  ai: { lay: "iris", yaw: -24, pitch: 3, dist: 25, t: [0, 6.6, 0], fov: 36, sh: [.36, .02], shM: [0, .40], distM: 38, day: 1, fog: .0078, seam: (j) => (j & 1 ? 0 : .9), core: 1, gl: [.3, 0], creep: [16, 0, 0], sil: (j) => (j & 1) },
  tech: { lay: "wall", yaw: 33, pitch: 8, dist: 24, t: [0, 2.9, 0], fov: 36, sh: [.12, .20], shM: [.1, .48], distM: 35, day: 1, fog: .0078, seam: () => .9, gl: [.2, 0], creep: [-14, 0, -1] },
  cre: { lay: "shell", yaw: -22, pitch: 5, dist: 25, t: [.6, 6.4, 0], fov: 38, sh: [.29, .0], shM: [0, .36], distM: 44, day: 1, fog: .0078, seam: () => 0, gl: [.3, 0], creep: [30, 0, 0], sil: (j) => 1 - S(2, 11, j) },
  os: { lay: "works", yaw: 30, pitch: 7, dist: 20, t: [0, 4.0, 0], fov: 34, sh: [.22, .34], shM: [0, .46], distM: 30, day: 1, fog: .0082, seam: (j) => (j < 3 ? 1 : 0), gl: [.2, .1], creep: [-12, 0, 0] },
  content: { lay: "works", yaw: 22, pitch: 8, dist: 16, t: [15, 2.6, 0], fov: 34, sh: [.22, .40], shM: [0, .52], distM: 27, fog: .016, seam: (j) => (j > 3 && j < 7 ? .5 : 0), gl: [.25, .2], creep: [-12, 0, 0] },
  hostel: { lay: "works", yaw: 28, pitch: 24, dist: 20, t: [30, 2.0, 0], fov: 34, sh: [.22, .38], shM: [0, .52], distM: 31, fog: .014, seam: () => 0, gl: [.25, .2], creep: [-14, 0, 0] },
  lab: { lay: "lab", yaw: -22, pitch: 6, dist: 30, t: [0, 9.4, 0], fov: 38, sh: [.38, .0], shM: [0, .36], distM: 54, fog: .0098, seam: () => .9 * (1 - .7 * S(.05, .5, Math.abs(+$("#r1").value) + +$("#r2").value)), gl: [.35, -.2], creep: [14, 0, 0] },
  people: { lay: "row", yaw: -27, pitch: 2, dist: 15, t: [1.2, 2.1, -1], fov: 40, sh: [.42, .06], shM: [-.1, .46], distM: 21, fog: .021, seam: (j) => (j === 0 ? -2.6 : j & 1 ? 0 : .55), gl: [.3, .0], creep: [-8, 0, 0] },
  start: { lay: "deep", yaw: 0, pitch: -11, dist: 22, t: [0, 6.2, 0], fov: 52, sh: [.40, -.12], shM: [0, .56], distM: 38, fog: .0155, door: .9, seam: (j) => startLight[j], gl: [.4, -.35], creep: [-6, 0, 0] },
};
const order = secs.map((s) => scenes[s.id]); order.forEach((s, i) => { s.id = secs[i].id; s.sil ??= () => 0; s.seam ??= () => 0; s.floor ??= 0; s.sh ??= [0, 0]; s.creep ??= [0, 0, 0]; });
const demoLight = Array(NF).fill(0), startLight = Array(NF).fill(0);

/* ---------- words set into the space ---------- */
const FONT = '"Ysabeau Office"', word = {};
function makeWord(k, rows, weight, lead = 1.15) { /* rows of strings and {gap: capHeights}; a phone stacks the letters into a poster */
  const c = document.createElement("canvas"), x = c.getContext("2d"), px = rows.length > 1 ? 300 : 420, f = `${weight} ${px}px ${FONT},Optima,sans-serif`; x.font = f;
  const cap = x.measureText("H").actualBoundingBoxAscent, tr = cap * .08, ls = rows.map((row) => { let w = 0, gap; const at = []; row.forEach((t) => { if (t.gap) { gap = w + t.gap * cap / 2; w += t.gap * cap; } else for (const ch of t) { const m = x.measureText(ch); w += m.actualBoundingBoxLeft; at.push([ch, w]); w += m.actualBoundingBoxRight + tr; } }); if (at.length && !row.at(-1).gap) w -= tr; return { w, gap, at }; });
  const w = Math.max(...ls.map((l) => l.w)), n = rows.length, o = { w: (w + 8) / cap, h: 1.12 + (n - 1) * lead, base: .06 };
  c.width = Math.ceil(w) + 8; c.height = Math.ceil(cap * o.h); x.font = f; x.fillStyle = "#fff";
  ls.forEach((l, i) => { const l0 = 4 + (w - l.w) / 2, y = cap * (1.06 + i * lead); l.at.forEach(([ch, q]) => x.fillText(ch, l0 + q, y)); if (l.gap !== undefined) { o.gx = (l0 + l.gap) / cap; o.gy = o.h - 1.06 - i * lead + .5; } });
  const t = word[k]?.t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((q) => gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  word[k] = Object.assign(o, { t });
}
const words3 = () => { const p = innerWidth < innerHeight * .9; makeWord("think", p ? ["THI", "NK"].map((s) => [s]) : [["THINK"]], 300); makeWord("learn", p ? [["LE"], [{ gap: 1.03 }], ["RN"]] : [["LE", { gap: 1.2 }, "RN"]], 330); makeWord("build", [["BU", { gap: p ? 1.0 : .62 }, "LD"]], 330); };

/* ---------- targets ---------- */
let W = 0, HH = 0, Q = TOUCH ? .9 : 1, RT = {}, port = false, GX = 18; /* distance between projects, shorter on a phone so one is always in view */
const tex = (w, h, f = gl.R11F_G11F_B10F, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((q) => gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE)); return t; };
const fbo = (t, depth, w, h) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); f.r = r; } return { f, t, w, h, r: f.r }; };
const SMS = 1536, smT = tex(SMS, SMS, gl.DEPTH_COMPONENT24); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); const smF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, smF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, smT, 0); gl.drawBuffers([gl.NONE]);
function size() {
  port = innerWidth < innerHeight * .9; GX = port ? 8.5 : 18; scenes.content.t[0] = GX; scenes.hostel.t[0] = GX * 2; const d = Math.min(devicePixelRatio || 1, port ? 1.5 : 1.25) * Q; W = Math.round(cv.clientWidth * d); HH = Math.round(cv.clientHeight * d); cv.width = W; cv.height = HH;
  Object.values(RT).flat().forEach((r) => { gl.deleteFramebuffer(r.f); r.t && gl.deleteTexture(r.t); r.r && gl.deleteRenderbuffer(r.r); r.c && gl.deleteRenderbuffer(r.c); }); RT = {};
  const ms = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.R11F_G11F_B10F, W, HH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.DEPTH_COMPONENT24, W, HH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
  RT.ms = { f: ms, c, r: z }; RT.main = fbo(tex(W, HH), 0); const rw = (W * .4) | 0, rh = (HH * .4) | 0; RT.ref = fbo(tex(rw, rh, undefined, true), 1, rw, rh);
  RT.bl = []; for (let i = 1, w = W, h = HH; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); RT.bl.push(fbo(tex(w, h), 0, w, h)); } RT.bl.forEach((r) => r);
  fit();
}
/* stand the camera exactly where the loose parts read as the mark, at the size of the missing A */
function fit() {
  if (!word.learn) return; const as = W / HH, l = scenes.learn, wd = word.learn, tan = Math.tan(l.fov / 2 * RAD);
  const set = (wd, cap, cx, cy) => [cx, cy, wd.w * cap / (2 * as), wd.h * cap / 2]; /* cap height as a share of half the screen */
  const cL = port ? Math.min(.36, 1.5 * as / wd.w) : 1.6 * as / wd.w; l.rect = set(wd, cL, port ? 0 : -.03, port ? .18 : .12); l.dist = l.distM = (66 / 16) / (cL * tan);
  l.sh = [l.rect[0] + (wd.gx / wd.w - .5) * 2 * l.rect[2], l.rect[1] + (wd.gy / wd.h - .5) * 2 * l.rect[3]]; l.shM = l.sh;
  const t = scenes.think, tw = word.think; t.dist = t.distM = l.dist * t.distK; t.rect = set(tw, (port ? 1.70 : 1.74) * as / tw.w, port ? 0 : -.03, port ? .20 : .14); t.sh = t.shM = [0, port ? .16 : 0];
  const b = scenes.build, bw = word.build, cw = port ? 5.6 : 8.4; b.cap = cw; b.gapx = bw.w / 2 * cw - bw.gx * cw; const need = bw.w * cw / (port ? .93 : .82) / as, tb = Math.tan(b.fov / 2 * RAD); b.dist = Math.max(need, port ? 0 : 25.5) / (2 * tb); b.distM = b.dist; b.fog = .37 / b.dist; b.sh = [0, port ? .16 : .13]; b.shM = b.sh; b.t = [b.gapx * -0 + 0, port ? 8 : 9.6, 0]; b.sx = -0;
  b.sh[0] = -(b.gapx * -1) * 0; b.cx = b.gapx;
  /* loose positions */
  const V = [0, YC, l.dist]; let q = 0; seed = 4242;
  parts.forEach((e) => {
    const P = [e.x, e.y + up(e.j), 0];
    if (e.j < 2) { const k = Math.exp(L(Math.log(.50), Math.log(2.0), ((q++ * .618) % 1))); e.k = k; e.E = { p: l3(V, P, k), q: qz(e.a), h: [e.hx * k, e.hy * k, .20 * k] }; e.F = e.E; }
    else { const ph = R() * PI * 2, far = q++ % 5 > 1, k = far ? L(2.2, 4.2, R()) : Math.exp(L(Math.log(.8), Math.log(2.2), R())), rr = L(4.2, 13, Math.sqrt(R())), z = L(.6, 1.45, R()) * (far ? 1.1 : k), qq = qm(qy(R() * 6), qx(R() * 6)); e.k = k;
      e.E = { p: l3(V, [Math.cos(ph) * rr, YC + Math.sin(ph) * rr * .75, 0], k), q: qq, h: e.m ? [.26 * z, .26 * z, .16 * z] : [(.5 + e.hx) * z * 1.5, (.06 + e.hy * .6) * z, .16 * z] };
      const k2 = k * 1.4 + 1.3; e.F = { p: l3(V, [Math.cos(ph) * (rr + 11), YC + Math.sin(ph) * (rr + 8), 0], k2), q: qm(qy(1), qq), h: e.E.h }; }
  });
}

/* ---------- labels that live on the parts ---------- */
const tagT = [[0, "A message at 11 pm"], [5, "400 guests"], [14, "14 February"], [23, "Is the kitchen free?"], [29, "Last year’s menu"], [37, "Who approves?"]], tagB = [[6, "Message arrives"], [7, "Request understood"], [8, "Calendar checked"], [9, "Reply drafted"], [10, "Rules checked"], [11, "A person approves"]];
const tags = [...tagT, ...tagB].map(([i, t]) => { const s = document.createElement("span"); s.textContent = t; $("#tags").append(s); return { i, s }; });

/* ---------- frame ---------- */
let ys = scrollY, mx = 0, my = 0, px = 0, py = 0, tm = 0, last = 0, dirty = true, cur = -1, edges = [];
const measure = () => { const vh = innerHeight; secs.forEach((s) => { const n = s.firstElementChild; n.style.top = Math.min(0, vh - n.offsetHeight) + "px"; }); edges = secs.map((s) => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY - vh]; }); };
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
addEventListener("scroll", () => (dirty = true), { passive: true }); document.addEventListener("input", () => (dirty = true)); document.addEventListener("click", () => (dirty = true));
const mixS = (a, b, t, f) => L(f(a), f(b), t);
/* a chevron moves as one piece; it only comes apart in THINK and LEARN */
const frameOf = (s, j, t) => { const l = lay[s.lay](j, t); return { p: l.p, q: l.q, s: l.s, d: l.d, m: l.m ?? s.sil(j), g: l.g || 0 }; };
function glide(a, b, j, u, t) {
  const A = frameOf(a, j, t); if (a === b || u <= 0) return A; const B = frameOf(b, j, t), st = C(u * 1.45 - .45 * j / (NF - 1)), v = st * st * st * (st * (st * 6 - 15) + 10), same = a.lay === b.lay || (a.lay === "tower" && b.lay === "deep"), arc = same ? 0 : Math.sin(PI * v), an = j * 2.4;
  return { p: [L(A.p[0], B.p[0], v) + Math.cos(an) * 2.6 * arc, L(A.p[1], B.p[1], v) + (1.1 + Math.sin(an)) * 1.5 * arc, L(A.p[2], B.p[2], v) + Math.sin(an) * 2.6 * arc], q: ql(A.q, B.q, v), s: L(A.s, B.s, v), d: L(A.d, B.d, v), m: L(A.m, B.m, v), g: L(A.g, B.g, v) };
}
const seat = (e, l) => { const z = l.d - (e.in ? .07 + .05 * e.zs : .03 * e.zs), o = qr(l.q, [e.x * l.s, e.y * l.s, 0]); return { p: [l.p[0] + o[0], l.p[1] + o[1], l.p[2] + o[2]], q: qm(l.q, qz(e.a)), h: [e.hx * l.s, e.hy * l.s, z], s: l.s, m: l.m, g: l.g }; };
const loosen = (e, s) => { const E = s.ln ? e.F : e.E; return { p: E.p, q: E.q, h: E.h, s: e.j < 2 ? e.k : 1, m: e.j < 2 ? .92 : 0, g: 0 }; };
let I = null;
const put = (m, p, q, h, sil, x, y, a, s, r, lo, hi, g, kind) => { const M = mesh[m], b = I === "g" ? M.gl : null, arr = b || M.d, k = (b ? M.g++ : M.o++) * STR; arr.set([p[0], p[1], p[2], r, q[0], q[1], q[2], q[3], h[0], h[1], h[2], sil, x, y, a, s, lo, hi, g, kind], k); };
mesh.forEach((m) => (m.gl = new Float32Array(120 * STR)));

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!edges.length || !word.learn) return;
  if (RM && !dirty) return; dirty = false; if (!RM) tm += dt;
  const ease = RM ? 1 : 1 - Math.exp(-dt * 7.5); ys += (scrollY - ys) * (Math.abs(scrollY - ys) > innerHeight * 4 ? 1 : ease); px += (mx - px) * ease * .5; py += (my - py) * ease * .5;
  /* which two scenes, and how far between them */
  let i = 0; while (i < secs.length - 1 && ys > edges[i + 1][0]) i++; let j = i, u = 0, pa = C((ys - edges[i][0]) / Math.max(1, edges[i][1] - edges[i][0])), pb = 0;
  if (ys > edges[i][1] && i < secs.length - 1) { j = i + 1; u = C((ys - edges[i][1]) / (edges[j][0] - edges[i][1])); if (RM) u = u < .5 ? 0 : 1; pa = 1; }
  const still0 = i === j, a = order[i], b = order[j], e = u * u * (3 - 2 * u), near = u < .5 ? i : j;
  if (near !== cur) { cur = near; document.body.classList.toggle("day", secs[cur].classList.contains("day")); const id = (secs.slice(0, cur + 1).reverse().find((s) => s.dataset.n) || secs[0]).id; $$("#rail a").forEach((x) => x.hash === "#" + id ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")); }
  /* lights that answer the visitor */
  for (let k = 0; k < NF; k++) { const st = k >> 1, g = demo.done ? 1.35 : st < demo.k ? .95 : st === demo.k ? (st === 5 ? -1.7 - .35 * Math.sin(tm * 2.4) : 1.9) : .03, wl = words() > k ? -1.15 : .05; demoLight[k] += (g - demoLight[k]) * (RM ? 1 : 1 - Math.exp(-dt * 4)); startLight[k] += (wl - startLight[k]) * (RM ? 1 : 1 - Math.exp(-dt * 3)); }
  /* camera */
  const cam = (s, p) => { const m = port, w = s.id === "learn" ? (1 - S(0, .42, p)) * -30 : 0, c = s.creep; return { yaw: s.yaw + w + c[0] * (p - .5), pitch: s.pitch + c[1] * (p - .5) + (s.id === "learn" ? w * -.16 : 0), dist: (m ? s.distM ?? s.dist : s.dist) + c[2] * (p - .5), t: s.id === "build" ? [0, s.t[1], 0] : s.t, sh: m ? s.shM ?? s.sh : s.sh, fov: s.fov }; };
  const ca = cam(a, pa), cb = cam(b, pb), idle = RM ? 0 : TOUCH ? 1 : .25, hold = (a.id === "learn" ? S(.4, .5, pa) : 1) * (1 - e) + e;
  const pw = { learn: 11, think: 7 }[order[near].id] ?? 5, yaw = L(ca.yaw, cb.yaw, e) + px * pw + (order[near].id === 'learn' ? (TOUCH ? Math.pow(Math.sin(tm * .42), 5) * 1.5 : 0) : Math.sin(tm * .45)) * (order[near].id === 'learn' ? (RM ? 0 : 1) : idle) * pw * .5 * hold, pitch = L(ca.pitch, cb.pitch, e) + py * pw * .3, dist = Math.exp(L(Math.log(ca.dist), Math.log(cb.dist), e)), tg = l3(ca.t, cb.t, e), fov = L(ca.fov, cb.fov, e), shx = L(ca.sh[0], cb.sh[0], e), shy = L(ca.sh[1], cb.sh[1], e);
  const floor = L(a.floor, b.floor, S(0, 1, e)), dy = L(a.day || 0, b.day || 0, S(.25, .75, u)), as = W / HH, f = Math.tan(fov / 2 * RAD);
  const ey = [tg[0] + dist * Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.max(floor + .35, tg[1] + dist * Math.sin(pitch * RAD)), tg[2] + dist * Math.cos(yaw * RAD) * Math.cos(pitch * RAD)];
  const Vm = view(ey, tg), Pm = persp(f, as, .3, 260, shx, shy), VP = mul(Pm, Vm);
  /* parts */
  /* words leave before the building moves */
  order.forEach((s, k) => { const o = k === i ? (still0 ? 1 : 1 - S(.06, .40, u)) : k === j ? S(.62, .94, u) : 0, z = o.toFixed(2); if (s.o !== z) { s.o = z; const n = secs[k].firstElementChild; n.style.opacity = z; n.style.pointerEvents = o < .3 ? 'none' : ''; } });
  mesh.forEach((m) => (m.o = m.g = 0)); const seamA = (k) => (k < 0 || k >= NF ? 0 : a.seam(k, pa)), seamB = (k) => (k < 0 || k >= NF ? 0 : b.seam(k, pb)), la = a.lay;
  const still = a === b, kin = (s) => (s === "deep" || s === "tower" ? 1 : 0), stay = still || (!a.ex && !b.ex && kin(la) && kin(b.lay)), off = stay ? 1 : 1 - S(.0, .16, u), on = stay ? 1 : S(.84, 1, u);
  const sm = Array.from({ length: NF }, (_, k) => stay ? L(seamA(k), seamB(k), e) : seamA(k) * off + seamB(k) * on), dr = still ? a.door || 0 : (a.door || 0) * (1 - S(0, .3, u)) + (b.door || 0) * S(.7, 1, u);
  const pos = [], fr = Array.from({ length: NF }, (_, k) => glide(a, b, k, u, tm)), open = (a.ex || b.ex) && !still, pair = u < .5 ? la : b.lay;
  for (const q of parts) {
    let r = !open ? (a.ex ? loosen(q, a) : seat(q, fr[q.j])) : null;
    if (open) { const A = a.ex ? loosen(q, a) : seat(q, frameOf(a, q.j, tm)), B = b.ex ? loosen(q, b) : seat(q, frameOf(b, q.j, tm)), st = C(u * 1.55 - .55 * (q.j / NF * .55 + q.r * .45)), v = st * st * st * (st * (st * 6 - 15) + 10); r = { p: l3(A.p, B.p, v), q: ql(A.q, B.q, v), h: l3(A.h, B.h, v), s: L(A.s, B.s, v), m: L(A.m, B.m, v), g: 0 }; }
    pos.push(r.p); const alone = pair === "works" ? q.j % 4 === 0 : pair === "row" ? !(q.j & 1) : pair === "iris" || pair === "shell", lo = q.j === 0 ? -dr * 1.1 : alone ? 0 : sm[q.j - 1], hi = q.j === NF - 1 ? 0 : sm[q.j];
    I = r.g > .02 ? "g" : null; put(q.m, r.p, r.q, r.h, r.m, q.x, q.y, q.a, r.s, q.r, lo || 0, hi, r.g, 0);
  }
  I = null;
  /* light in the joints */
  const loose = a.ex && still ? (a.ln ? 1 : 0) : 1;
  for (let k = 0; k < NF - 1; k++) {
    const v = sm[k] * loose; if (Math.abs(v) < .015) continue; const fl = a.ex && (still || u < .5), { p, q, s, d } = fl ? frameOf(a, k, tm) : fr[k], dz = fl ? .02 : d - .05;
    for (const side of [1, -1]) { const al = side > 0 ? -PI / 4 : -3 * PI / 4, c = [H * side * (.62 + .53), -H * .62 + H * .53, 0], o = qr(q, c.map((n) => n * s)); put(0, [p[0] + o[0], p[1] + o[1], p[2] + o[2]], qm(q, qz(al)), [.64 * s, .016 * s, dz], 0, c[0], c[1], al, s, k * .13, still && a.id !== "build" && a.id !== "action" ? -1 : 1, v, 0, 1); }
  }
  if (dr > .02) put(0, [0, -.31, .95], qz(PI / 4), [1.2, 1.2, .03], 0, 0, 0, 0, 1, 0, 0, dr * 1.5, 0, 2);
  const core = still ? a.core || 0 : (a.core || 0) * off + (b.core || 0) * on; if (core > .02) [0, PI].forEach((z) => put(1, [0, 6.9, .1], qz(z), [.62 * core, .62 * core, .12], 0, 0, 0, 0, 1, 0, 0, core * 1.2, 0, 2));
  /* threads: which loose parts belong together */
  const th = a.id === "think" && b.id === "learn" ? S(.1, .8, u) : a.id === "learn" ? 1 - S(.40, .56, pa) : a.id === "think" ? S(.6, 1, pa) * .35 : 0;
  if (th > .02) { const M = parts.filter((q) => q.j < 2).length; for (let k = 0; k < M - 1; k++) { if (k / M > th * 1.4) break; const A = pos[k], B = pos[k + 1], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], len = Math.hypot(...d), n = d.map((v) => v / len), ax = [0, -n[2], n[1]], q = norm4([ax[0], ax[1], ax[2], 1 + n[0]]); put(0, l3(A, B, .5), q, [len / 2, .0085, .0085], 0, 0, 0, 0, 1, R0(k), 1, .34 * Math.min(1, th * 1.5), 0, 1); } }
  mesh.forEach((m) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.d, 0, m.o * STR); if (m.g) gl.bufferSubData(gl.ARRAY_BUFFER, m.o * STR * 4, m.gl, 0, m.g * STR); });

  /* ---------- draw ---------- */
  const ext = C(dist * f * 1.5, 7, 22), sun = norm(G.sun), st = [tg[0], Math.max(floor, tg[1] * .75), tg[2]], Sv = view([st[0] + sun[0] * 40, st[1] + sun[1] * 40, st[2] + sun[2] * 40], st), So = new Float32Array([1 / ext, 0, 0, 0, 0, 1 / ext, 0, 0, 0, 0, -2 / 80, 0, 0, 0, -1, 1]), SM = mul(So, Sv);
  const fog = L(a.fog, b.fog, e), gx = L(a.gl[0], b.gl[0], e) * (port ? 0 : 1), gy = L(a.gl[1], b.gl[1], e) + (port ? .25 : 0);
  const common = (pr, vp, w, h, clip) => { gl.useProgram(pr.p); const n = pr.u; gl.uniformMatrix4fv(n.VP, false, vp); gl.uniform3fv(n.eye, ey); gl.uniform4f(n.look, dy, fog, tm, floor); gl.uniform4f(n.frame, 1 / w, 1 / h, gx, gy); if (n.pxk) gl.uniform1f(n.pxk, 2 * f / h); if (n.SM) { gl.uniformMatrix4fv(n.SM, false, SM); gl.uniform3fv(n.sun, sun); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, smT); gl.uniform1i(n.sh, 1); gl.activeTexture(gl.TEXTURE0); } if (n.clip !== undefined) gl.uniform1f(n.clip, clip); };
  const draw = (glass) => { for (const m of mesh) { const n = glass ? m.g : m.o; if (!n) continue; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); const o = glass ? m.o * STR * 4 : 0; for (let l = 0; l < 5; l++) gl.vertexAttribPointer(2 + l, 4, gl.FLOAT, false, STR * 4, o + l * 16); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, n); } };
  const strip = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, smF); gl.viewport(0, 0, SMS, SMS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.sh.p); gl.uniformMatrix4fv(PR.sh.u.VP, false, SM); draw();
  const wordQuad = (vp, w, h, k, rect, org, mode, al, wipe, clip) => { const W0 = word[k]; common(PR.wd, vp, w, h, clip); gl.bindTexture(gl.TEXTURE_2D, W0.t); gl.uniform1i(PR.wd.u.tx, 0); gl.uniform4fv(PR.wd.u.rect, rect); gl.uniform4fv(PR.wd.u.org, org); gl.uniform1f(PR.wd.u.mode, mode); gl.uniform1f(PR.wd.u.al, al); gl.uniform4f(PR.wd.u.wipe, wipe, .5, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); strip(); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); };
  const at = (id) => (a.id === id ? (still ? 1 : 1 - S(.05, .5, u)) : b.id === id ? S(.45, .95, u) : 0);
  const wT = at("think"), wL = at("learn"), wB = at("build"), bs = scenes.build;
  const scene = (vp, w, h, clip, mir) => {
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); common(PR.bg, vp, w, h, clip); gl.uniform1f(PR.bg.u.mode, 0); strip();
    if (!mir) { gl.enable(gl.DEPTH_TEST); common(PR.fl, vp, w, h, clip); gl.bindTexture(gl.TEXTURE_2D, RT.ref.t); gl.uniform1i(PR.fl.u.refl, 0); gl.disable(gl.CULL_FACE); strip(); gl.enable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); }
    if (!mir) { if (wT > .01) wordQuad(vp, w, h, "think", scenes.think.rect, [0, 0, 0, 0], 1, wT * .92, 1, clip); if (wL > .01) wordQuad(vp, w, h, "learn", scenes.learn.rect, [0, 0, 0, 0], 1, wL * .92, 1, clip); }
    gl.enable(gl.DEPTH_TEST); gl.frontFace(mir ? gl.CW : gl.CCW);
    common(PR.m, vp, w, h, clip); draw();
    if (wB > .01) { const W0 = word.build, c = bs.cap; wordQuad(vp, w, h, "build", [0, 0, W0.w * c / 2, W0.h * c / 2], [bs.cx, floor - W0.base * c + (1 - wB) * -c * .6, -2.4, 0], 2, wB * .95, 1, clip); }
    if (mesh.some((m) => m.g)) { common(PR.m, vp, w, h, clip); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.cullFace(gl.FRONT); draw(1); gl.cullFace(gl.BACK); draw(1); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.frontFace(gl.CCW);
  };
  const mirM = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * floor, 0, 1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RT.ref.f); gl.viewport(0, 0, RT.ref.w, RT.ref.h); scene(mul(VP, mirM), RT.ref.w, RT.ref.h, floor - .02, 1); gl.bindTexture(gl.TEXTURE_2D, RT.ref.t); gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RT.ms.f); gl.viewport(0, 0, W, HH); scene(VP, W, HH, -99, 0);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RT.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, RT.main.f); gl.blitFramebuffer(0, 0, W, HH, 0, 0, W, HH, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  /* bloom */
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(quad); gl.useProgram(PR.dn.p); gl.uniform1i(PR.dn.u.a, 0); let src = { t: RT.main.t, w: W, h: HH };
  RT.bl.forEach((r, k) => { gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); gl.viewport(0, 0, r.w, r.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform4f(PR.dn.u.k, .5 / src.w * (k ? 1.5 : 1), .5 / src.h * (k ? 1.5 : 1), k ? 0 : L(.42, 1.5, dy), 0); strip(); src = r; });
  gl.useProgram(PR.up.p); gl.uniform1i(PR.up.u.a, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let k = RT.bl.length - 1; k > 0; k--) { const r = RT.bl[k - 1], s = RT.bl[k]; gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); gl.viewport(0, 0, r.w, r.h); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform4f(PR.up.u.k, 1 / s.w, 1 / s.h, .86, 0); strip(); } gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, HH); gl.useProgram(PR.fin.p); gl.uniform1i(PR.fin.u.a, 0); gl.uniform1i(PR.fin.u.b, 2); gl.uniform4f(PR.fin.u.k, L(.17, .07, dy), dy, RM ? 0 : (now * .06) % 64, 0); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, RT.bl[0].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.main.t); strip();
  /* labels */
  const vw = innerWidth, vh = cv.clientHeight, tT = a.id === "think" ? (still ? S(.02, .2, pa) : 1 - S(.1, .6, u)) : b.id === "think" ? S(.8, 1, u) : 0, tB = a.id === "build" ? (still ? 1 : 1 - S(.02, .3, u)) : 0;
  tags.forEach((g, k) => { const T1 = k < tagT.length; let al = T1 ? tT : tB * S((k - tagT.length) / 9, (k - tagT.length) / 9 + .12, pa); if (port && (T1 ? k % 2 : 0)) al = 0; if (al < .01) { if (g.o) { g.s.style.opacity = g.o = 0; } return; }
    const w = T1 ? pos[g.i] : [2.35, up(g.i) - 1.1, 1.6], c = [0, 1, 3].map((r) => VP[r] * w[0] + VP[r + 4] * w[1] + VP[r + 8] * w[2] + VP[r + 12]), X = (c[0] / c[2] * .5 + .5) * vw, Y = (.5 - c[1] / c[2] * .5) * vh; if (c[2] < .5 || X < 0 || X > vw - (port ? 150 : 330) || Y < 80) al = 0; g.s.style.opacity = g.o = al; g.s.style.transform = `translate(${X.toFixed(1)}px,${(Y - 12).toFixed(1)}px)`; });
  adapt(now);
}
const norm4 = (a) => { const n = 1 / Math.hypot(...a); return a.map((v) => v * n); }, R0 = (k) => (k * .618) % 1;
/* keep it smooth on ordinary machines: lower the resolution, never the idea */
let cnt = 0, t0 = 0; function adapt(n) { if (document.hidden || !document.hasFocus() && 0) return; if (n < 2500) return; if (!cnt++) { t0 = n; return; } if (cnt > 45) { const ms = (n - t0) / (cnt - 1); cnt = 0; if (ms > 21 && ms < 400 && Q > .5) { Q = Math.max(.5, Q * .86); size(); } } }
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { measure(); words3(); size(); dirty = true; }, 120); });
new ResizeObserver(measure).observe(document.body);
Promise.all([built(), Promise.race([Promise.all([300, 330].map((w) => document.fonts.load(`${w} 100px ${FONT}`, "THINKLEARBUD"))), new Promise((r) => setTimeout(r, 2500))])]).finally(() => { cv.style.opacity = 1; words3(); size(); measure(); dirty = true; requestAnimationFrame(frame); window.__d = { scenes, get Q() { return Q; } }; });
/* keyboard focus inside a scene brings that scene to rest */
document.addEventListener("focusin", (e) => { const s = e.target.closest?.("main>section"); if (!s || !e.target.matches(":focus-visible")) return; const k = secs.indexOf(s), [t, b] = edges[k] || []; if (scrollY < t - 2 || scrollY > b + 2) scrollTo({ top: t + (b - t) * .5, behavior: "instant" }); });
})();
