/* The Architecture of Intelligence. Raw WebGL2, no libraries.
   One blade, cut exactly to the chevron of the TLB mark, repeated 288 times, makes every monument on the page.
   Cyan light is the machine at work. Warm light is a person. */
(() => {
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const TOUCH = matchMedia("(hover:none)").matches; let RM = matchMedia("(prefers-reduced-motion:reduce)").matches, dirty = true;
const C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), L = (a, b, t) => a + (b - a) * t, S = (a, b, v) => { v = C((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const H = Math.SQRT1_2, PI = Math.PI, RAD = PI / 180;
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- page behaviour, works without WebGL ---------- */
const secs = $$("main>section"), isP = (s) => s.classList.contains("paper"), stage = secs.filter((s) => !isP(s)), paper = secs.filter(isP), cls = document.body.classList;
secs.filter((s) => s.dataset.n).forEach((s) => {
  $("#rail").insertAdjacentHTML("beforeend", `<li><a href="#${s.id}"><span>${s.dataset.n}</span><svg viewBox="0 0 30 20" aria-hidden="true"><path d="M5 16 15 6 25 16"/></svg></a></li>`);
  $("#dir").insertAdjacentHTML("beforeend", `<a href="#${s.id}">${s.dataset.n}<small>${s.dataset.d}</small></a>`);
});
$$(".open").forEach((b) => (b.onclick = () => $("#dlg").showModal())); $("#close").onclick = () => $("#dlg").close();
$$("#dir a").forEach((a) => (a.onclick = () => $("#dlg").close()));
const motion = (v) => { RM = v; dirty = true; document.documentElement.style.scrollBehavior = v ? "auto" : ""; $$(".mo").forEach((b) => { b.textContent = v ? "Play motion" : "Pause motion"; b.setAttribute("aria-pressed", v); }); };
$$(".mo").forEach((b) => (b.onclick = () => motion(!RM))); motion(RM);
let lv;
function nav() {
  const vh = innerHeight, box = (s) => s.getBoundingClientRect(), over = (y) => paper.some((p) => { const r = box(p); return r.top <= y && r.bottom >= y; }); let c = 0; secs.forEach((s, i) => { if (box(s).top <= vh * .5) c = i; });
  const st = isP(secs[c]) ? secs[box(secs[c]).top > 0 ? c - 1 : c + 1] : secs[c], l = secs.slice(0, c + 1).reverse().find((s) => s.dataset.n) || secs[0];
  const nx = secs[c + 1], dy = (s) => !!s && s.classList.contains("day"); cls.toggle("day", dy(st) || (dy(nx) && box(nx).top < vh * .68)); cls.toggle("onp", over(40)); cls.toggle("onb", over(vh - 24)); cls.toggle("onm", [-150, 0, 150].some((d) => over(vh / 2 + d)));
  if (l !== lv) { lv = l; $("#here").textContent = l.dataset.n; $$("#rail a").forEach((x) => x.hash === "#" + l.id ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")); }
}
addEventListener("scroll", nav, { passive: true }); addEventListener("resize", nav); nav();

/* ---------- the demonstration: scripted, and labelled as a simulation ---------- */
const CASES = [
  { n: "Dental lab", doc: "Work order", f: [["From", "A clinic, by WhatsApp"], ["Work", "Zirconia crown, tooth 26"], ["Needed", "Friday"]], odd: "The clinic’s note and photo name two different shades.",
    s: ["“Zirconia crown, upper left first molar, shade A2. Can we have it by Friday?”", "Crown, tooth 26, shade A2, due Friday. A photo is attached.", "Milling is free on Wednesday, glazing on Thursday. Friday is possible.", "Opened a work order and drafted a reply to the clinic.", "The photo label says A3. The note says A2. Stopped here."],
    d: "We have your crown for tooth 26 and can deliver on Friday. Your note says shade A2 and the photo says A3. Which one should we use?", alt: "Crown for tooth 26, ready Friday. Please confirm the shade: A2 or A3?", done: "Reply approved. The job waits for the shade, so nothing is milled twice." },
  { n: "Gym", doc: "Renewal message", f: [["Member", "Sample member"], ["Plan", "Ends on Sunday"], ["Usual time", "Evenings"]],
    s: ["A membership ends on Sunday. The last visit was three weeks ago.", "A renewal, and a member who may be drifting away.", "The evening trainer is free on Saturday at 6.", "Drafted a message that invites them back before it asks for money.", "No discount promised. The member agreed to messages. Nothing unusual."],
    d: "We have missed you in the evenings. Your plan ends on Sunday. Would you like a session with the trainer on Saturday at 6 before you decide?", alt: "Your plan ends on Sunday. The trainer is free on Saturday at 6 if you would like to come back in.", done: "Message approved. The trainer’s Saturday slot is held." },
  { n: "Salon", doc: "Booking change", f: [["Booking", "Hair colour, 5 pm today"], ["Wants", "Tomorrow"], ["Stylist", "The same one"]],
    s: ["“Running late at work. Can I move my 5 pm colour to tomorrow?”", "A change of booking, not a cancellation.", "The same stylist is free tomorrow at 4. One person is waiting for today at 5.", "Drafted the reply, and an offer for the person who is waiting.", "Colour needs two hours, and 4 pm leaves enough. Nothing unusual."],
    d: "No problem. Your stylist is free tomorrow at 4 pm, with enough time for the colour. Shall we move you there?", alt: "Tomorrow at 4 pm works, with the same stylist. Shall we move you?", done: "Reply approved. Today’s 5 pm is offered to the person waiting." },
  { n: "Distributor", doc: "Purchase order", f: [["Item", "Cooking oil, 15 litre tins"], ["Stock", "Below the safe level"], ["Supplier", "Sample supplier"]], odd: "The quantity is twice the usual order.",
    s: ["Evening stock count: cooking oil is below the safe level.", "A real shortage. It matches this week’s sales.", "Two suppliers can deliver before the weekend.", "Drafted a purchase order to the first supplier.", "The quantity is twice the usual order. Stopped here."],
    d: "Please supply cooking oil in 15 litre tins, twice our usual quantity, for delivery before Saturday. Kindly confirm the rate before dispatch.", alt: "Please supply our usual quantity of cooking oil in 15 litre tins before Saturday, and confirm the rate first.", done: "Order approved. The store team knows what is coming, and when." }];
const ROLE = ["Comes in", "Reader", "Planner", "Writer", "Checker", "You"];
const demo = { c: 0, k: 0, t: 0, rule: 0, done: false, auto: false, alt: false }, dx = $("#dx"), askb = $("#askb");
const btn = (t, f, c) => { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; b.onclick = f; return b; }, para = (t) => { const p = document.createElement("p"); p.textContent = t; return p; };
CASES.forEach((c, i) => $("#tabs").append(btn(c.n, () => run(i), ""))); $$("[data-r]").forEach((b) => (b.onclick = () => { demo.rule = +b.dataset.r; run(demo.c); }));
function paint(focus) {
  const c = CASES[demo.c], k = demo.k, end = k === 5; [...$("#tabs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === demo.c)); $$("[data-r]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.r === demo.rule));
  $("#steps").innerHTML = ROLE.map((r, i) => `<li class="${i <= k ? "on" : ""}${i === 5 && end ? " me" : ""}${i === k ? " cur" : ""}"><b data-l="Level ${i + 1} of 6">${r}</b><p>${i > k ? "" : i < 5 ? c.s[i] : demo.auto ? "Not asked. Your rule says only unusual work needs you." : demo.done ? "Approved by you." : "Nothing leaves until you say so."}</p></li>`).join("");
  $("#doc").classList.toggle("show", end); $("#dt").textContent = c.doc; $("#df").innerHTML = c.f.map(([a, b]) => `<dt>${a}</dt><dd>${k ? b : "Not read yet"}</dd>`).join("");
  if (!end || demo.fresh) { dx.value = k < 3 ? "" : demo.alt ? c.alt : c.d; demo.fresh = false; } dx.disabled = !end || demo.done; askb.innerHTML = "";
  if (end && !demo.done) askb.append(para((c.odd ? c.odd + " " : "") + "You can edit the draft."), btn("Approve", () => { demo.done = true; paint(1); }, "btn"), ...(demo.alt ? [] : [btn("Send back", () => { demo.alt = true; demo.k = 3; paint(); tick(); }, "line")]));
  else if (demo.done) askb.append(para(demo.auto ? c.done.replace(/^\w+ approved/, "Finished by itself") : c.done), btn("Next business", () => run((demo.c + 1) % 4), "line"));
  if (focus) askb.querySelector("button")?.focus({ preventScroll: true }); dirty = true;
}
function tick() { clearTimeout(demo.t); if (demo.k < 5) demo.t = setTimeout(() => { if (++demo.k === 5) { demo.fresh = true; if (demo.rule && !CASES[demo.c].odd && !demo.alt) demo.done = demo.auto = true; } paint(); tick(); }, RM ? 500 : 1350); }
function run(i) { Object.assign(demo, { c: i, k: 0, done: false, auto: false, alt: false, go: true }); paint(); tick(); }
paint(); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); demo.go || run(0); } }, { rootMargin: "-45% 0px" }).observe($("#action"));

const words = () => $("#msg").value.trim().split(/\s+/).filter(Boolean).length;
const wa = () => ($("#wa").href = "https://wa.me/919390196517?text=" + encodeURIComponent($("#msg").value.trim() || "Hello TLB, I would like to talk about a project.")); $("#msg").oninput = wa; wa(); $("#f").onsubmit = (e) => e.preventDefault();

/* ---------- WebGL, with drawn stills when it is missing, lost or too slow ---------- */
const cv = $("#gl"), gl = new URLSearchParams(location.search).has("still") ? null : cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); let off = false;
function stills() {
  if (off) return; off = true; document.documentElement.classList.add("nogl"); cv.remove();
  stage.forEach((s) => { const n = s.firstElementChild; n.style.opacity = n.style.pointerEvents = ""; n.insertAdjacentHTML("afterbegin", `<picture><source media="(max-width:820px)" srcset="img/s-m-${s.id}.jpg"><img class="post" src="img/s-d-${s.id}.jpg" alt="" loading="lazy" decoding="async"></picture>`); });
}
if (!gl || !gl.getExtension("EXT_color_buffer_float")) return stills();
cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stills(); });
gl.getExtension("OES_texture_float_linear");
const ARM = 26 * Math.SQRT2 / 16, ARMS = ARM.toFixed(6);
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
const LIGHT = `uniform sampler2DShadow sh;uniform mat4 SM;uniform vec3 sun;uniform float clip;
float box(vec3 d,vec3 c,vec3 u,vec2 h,float r){float k=dot(d,c);if(k<.02)return 0.;vec3 t=d/k;vec3 v=cross(c,u);vec2 q=abs(vec2(dot(t,u),dot(t,v)));vec2 e=smoothstep(h+r,max(h-r,0.),q);return e.x*e.y*(h.x/(h.x+r*.6));}
vec3 env(vec3 d,float r){vec3 n=vec3(0),w=n;
 if(day<.995){n=mix(vec3(.010,.012,.015),vec3(.030,.035,.042),smoothstep(-.3,1.,d.y));
 n+=vec3(1.,.95,.88)*7.*box(d,normalize(vec3(.12,1.,.25)),normalize(vec3(1.,-.12,0.)),vec2(.16,1.5),r);
 n+=vec3(.84,.92,1.)*5.5*box(d,normalize(vec3(-1.,.28,.30)),normalize(vec3(.3,0.,1.)),vec2(.09,1.3),r);
 n+=vec3(1.,.93,.84)*4.5*box(d,normalize(vec3(.9,.2,-.55)),normalize(vec3(.55,0.,.9)),vec2(.14,1.2),r);
 n+=vec3(.95,.97,1.)*.52*box(d,normalize(vec3(-.35,.42,1.)),normalize(vec3(1.,0.,.35)),vec2(.75,.42),r+.45);}
 if(day>.005){w=mix(vec3(.26,.24,.215),vec3(.66,.63,.585),smoothstep(-.45,.8,d.y+.25*d.x));
 w*=1.-.86*box(d,normalize(vec3(-.8,.25,.7)),normalize(vec3(.7,0.,.8)),vec2(.34,2.),r+.06);
 w*=1.-.8*box(d,normalize(vec3(.9,.5,.5)),normalize(vec3(.5,0.,-.9)),vec2(.22,2.),r+.06);
 w+=vec3(1.,.97,.92)*8.*box(d,normalize(vec3(.1,1.,.3)),vec3(1,0,0),vec2(.12,1.4),r)+vec3(1.,.98,.95)*7.*box(d,normalize(vec3(-.75,.35,.62)),normalize(vec3(.62,0.,.75)),vec2(.07,1.6),r)+vec3(.94,.97,1.)*4.*box(d,normalize(vec3(.62,.1,.78)),normalize(vec3(.78,0.,-.62)),vec2(.05,1.6),r);}
 return mix(n,w,day);}
float shadow(vec3 p,float a,int N){vec4 q=SM*vec4(p,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;
 float an=N<6?.6:fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,t=0.;for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*a,h=float(i)*2.4+an;t+=texture(sh,vec3(s.xy+vec2(cos(h),sin(h))*r,s.z-.0016));}return t/float(N);}
/* daylight enters through chevron-shaped openings */
float gobo(vec3 p){vec4 q=SM*vec4(p,1);vec2 w=q.xy/length(vec3(SM[0][0],SM[1][0],SM[2][0]));float t=(w.y+1.5+abs(w.x+1.))*.7071/6.4,b=abs(fract(t)-.5)*2.;return mix(1.,smoothstep(.30,.46,b),day);}
`;
const VH = COMMON + `layout(location=0)in vec4 c;layout(location=1)in vec4 o;layout(location=2)in vec4 a0;layout(location=3)in vec4 a1;layout(location=4)in vec4 a2;layout(location=5)in vec4 a3;layout(location=6)in vec4 a4;layout(location=7)in vec4 a5;
centroid out vec3 P,N,B;centroid out vec2 lp;flat out vec4 M;flat out vec3 X;centroid out vec3 U;centroid out vec2 K;flat out vec3 O;
const float H=.70710678,Q=.78539816;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`;
/* a plain block: light, thread, person */
const VL = VH + `void main(){M=a4;float pd=pxk*length(eye-a0.xyz);float b=min(max(.02*a3.w,2.3*pd),.45*min(a2.x,min(a2.y,a2.z)));vec3 p=c.xyz*(a2.xyz-b)+o.xyz*b;P=a0.xyz+rot(a1,p);N=rot(a1,normalize(o.xyz));B=rot(a1,vec3(1,0,0));U=p;float k=cos(a3.z),s=sin(a3.z);lp=a3.xy+mat2(k,s,-s,k)*p.xy/a3.w;X=vec3(a0.w,a2.w,a2.y);K=vec2(0);O=vec3(0);gl_Position=VP*vec4(P,1);}`;
/* a blade: the chevron of the mark, drawn between u0 and u1 of its centre line, r wide and h thick */
const VS = VH + `void main(){M=a4;float pd=pxk*length(eye-a0.xyz);float r=a2.x,h=a2.y,u0=a2.z,u1=a2.w,s=a3.x,m=u0+u1<0.?-1.:1.,k=clamp(min(-u0,u1)*5.,0.,1.),e=c.x<0.?-1.:1.,u=clamp(c.x,u0,u1);
 float an=mix(m*Q,c.y,k),na=mix(m*Q,o.x,k),cap=e<0.?smoothstep(.9,1.,-u0):smoothstep(.9,1.,u1),ic=step(.0005,c.w);
 float b=min(max(.014,1.7*pd/s),.45*min(h,r)),rr=r-b+b*o.y;vec2 D=vec2(sin(an),cos(an)),t=vec2(cos(an),-sin(an)),d2=vec2(sin(na),cos(na)),t2=e*vec2(cos(na),-sin(na));
 float cz=max(c.z,-mix(1.,1.41421,k));vec2 p=vec2(H*u,-H*abs(u))*${ARMS}+(cz*D+c.w*e*t*cap)*rr+t*cz*a5.x*sin(an)*1.41421*rr*(1.-cap)*step(.0001,max(abs(c.x-u),step(.5,abs(c.x))));
 vec2 nd=normalize(max(c.z,-1.)*d2+c.w*t2+1e-5);nd=normalize(mix(nd,t2,(1.-cap)*ic));vec3 l=vec3(p,o.w*(h-b)+b*o.z);
 P=a0.xyz+rot(a1,l*s);N=rot(a1,normalize(vec3(nd*o.y,o.z)));B=rot(a1,vec3(t,0));U=l;lp=p;X=vec3(a0.w,a3.y,0);K=vec2(min(1.,length(c.zw))*rr,o.z);O=vec3(a3.zw,r);
gl_Position=VP*vec4(P,1);}`;
const FH = COMMON + `centroid in vec3 P,N,B;centroid in vec2 lp;flat in vec4 M;flat in vec3 X;centroid in vec3 U;centroid in vec2 K;flat in vec3 O;out vec4 col;
vec3 lit(float i){return i<0.?WARM*-i:CY*i;}
`;
const FL = FH + `uniform float clip;float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
void main(){vec3 V=normalize(eye-P),n=normalize(N);vec2 sc=gl_FragCoord.xy*frame.xy*2.-1.;float fog=1.-exp(-pow(length(eye-P)*look.y,2.)),s=(abs(lp.x)-lp.y)*.7071,I=M.y;vec3 e;
  if(M.w>2.5){/* a person, for scale */vec2 q=U.xy/X.z;float ax=abs(q.x),d=min(length((q-vec2(0.,.83))*vec2(1.12,1.))-.125,cap(vec2(ax,q.y),vec2(.0,.52),vec2(.0,.06),.205-.05*smoothstep(.5,.0,q.y)));d=min(d,cap(vec2(ax,q.y),vec2(.085,.0),vec2(.10,-.96),.082));d=min(d,cap(vec2(ax,q.y),vec2(.215,.50),vec2(.265,-.06),.052));if(d>0.||fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>I)discard;e=vec3(.004)+WARM*.9*smoothstep(-.035,-.0,d)*M.x;}
  else if(M.w>1.5)e=WARM*I*(.30+2.6*pow(smoothstep(1.75,-.1,P.y),2.))*exp(-lp.x*lp.x*.5);
  else{float p=fract(s*.16-look.z*.16+X.x);e=lit(I)*(1.6+3.2*exp(-pow((p-.5)*7.,2.))*step(0.,M.x))*mix(1.,.10,smoothstep(.03,.36,abs(dot(n,V))));}
  col=vec4(mix(e,bg(sc),fog*.8),1);}`;
/* nothing is discarded here, so the graphics card can skip every hidden surface */
const FS = FH + LIGHT + `void main(){vec3 V=normalize(eye-P),n=normalize(N);vec2 sc=gl_FragCoord.xy*frame.xy*2.-1.;float dist=length(eye-P),fog=1.-exp(-pow(dist*look.y,2.));
 float t=(lp.y+abs(lp.x))*.7071,s=(abs(lp.x)-lp.y)*.7071;
 float sil=X.y,gls=M.z;
 /* bead-blasted titanium: a fine grain along each arm, gone before it can shimmer */
 vec3 A=normalize(B-n*dot(B,n)+1e-4),W=cross(n,A);vec2 g=vec2(s,mix(t,U.z*1.3,step(abs(K.y),.5)));float px=fwidth(g.y)*80.,gr=(n2(g*vec2(2.,80.)+X.x*91.)-.5)*(1.-smoothstep(.35,1.2,px));
 float cl=n2(P.xy*.7+P.z*.31)*.6+n2(P.zy*1.9+7.)*.4,ro=mix(.20,.24,sil)+.12*cl+min(.8,length(fwidth(N))*.55);/* a turning edge blurs what it mirrors, so it never sparkles */n=normalize(n+W*gr*.05*(1.-gls));
 /* blades shade each other: deep between them, open at the edge */
 float rn=K.y>0.?O.x:O.y,occ=mix(1./(1.+5.*max(0.,max(O.x,O.y)-O.z)),min(1.,exp(-(rn-K.x)*16.)),abs(K.y));
 vec3 r=reflect(-V,n);r=normalize(r*17.+(P-vec3(0,4,0))*mix(vec3(.7,.40,.7),vec3(1.2,.6,1.),day));float f=pow(1.-clamp(dot(n,V),0.,1.),5.);
 vec3 F0=mix(mix(vec3(.150,.153,.160),vec3(.027,.032,.040),day)*(.9+.2*cl),vec3(.80,.785,.755),sil),F=F0+(vec3(1)-F0)*f*mix(.7,.45,day);
 float sd=max(dot(n,sun),0.),shv=clip>-90.?1.:shadow(P+n*.06,.0022,5)*gobo(P);vec3 hv=normalize(sun+V);
 float ao=mix(.5,1.,smoothstep(0.,2.2,P.y-look.w))*mix(.10,1.,occ);
 vec3 c=env(r,ro)*F*smoothstep(.0,.14,dot(n,V))*mix(mix(.55,1.,shv),1.,.2)*ao;
 vec3 sc2=mix(vec3(.62,.66,.72),vec3(3.4,3.1,2.6),day);c+=sc2*shv*sd*occ*(mix(mix(vec3(.022,.023,.025),vec3(.010),day),vec3(.16),sil)+F*pow(max(dot(n,hv),0.),48.)*1.3);
 c+=mix(vec3(.010,.012,.014),mix(vec3(.004),vec3(.12,.114,.104),sil),day)*(.5+.5*n.y)*ao;
 /* the joint lights the two faces it separates */
 float up=.53-t,lo=t+.53,eh=smoothstep(2.0,1.,s),el=smoothstep(.2,1.,s)*smoothstep(3.1,2.2,s);
 vec3 j=lit(M.y)*eh*(exp(-max(up,0.)*15.)*.46+exp(-max(up,0.)*4.)*.07)+lit(M.x)*el*(exp(-max(lo,0.)*15.)*.46+exp(-max(lo,0.)*4.)*.07);
 c+=j*(.85+gr)*mix(1.,.25,day)*(1.-gls)*(.7+sil)*mix(.35,1.,occ);
 if(gls>.02){float e=pow(max(0.,1.-abs(dot(n,V))),1.6),ed=smoothstep(.06,.0,O.z-K.x)*abs(K.y);float wv=.5+.5*sin(look.z*.7+X.x*6.283);vec3 gc=min(env(r,.06),vec3(1.6))*(.10+.8*f)+mix(vec3(.010,.052,.064),vec3(.42,.62,.65),day)*(.35+1.3*e)*(.8+.4*wv)+CY*mix(.5,.35,day)*ed;float a=mix(.10,.72,max(e,ed*.7));c=mix(c,gc,gls);a=mix(1.,a,gls);c=mix(c,bg(sc),fog);col=vec4(c*a,a);return;}
 float mxc=max(c.r,max(c.g,c.b));c=c/(1.+max(0.,mxc-mix(.20,.55,day))*mix(2.6,.9,day));col=vec4(mix(c,bg(sc),fog),1);if(!(dot(col,col)<1e6))col=vec4(bg(sc),1);}`;
const FLOORV = COMMON + `layout(location=0)in vec2 c;out vec3 P;void main(){P=vec3(c.x*160.,look.w,c.y*160.);gl_Position=VP*vec4(P,1);}`;
const FLOORF = COMMON + LIGHT + `in vec3 P;out vec4 col;uniform sampler2D refl;void main(){vec2 uv=gl_FragCoord.xy*frame.xy,sc=uv*2.-1.;float dist=length(eye-P);vec3 V=(eye-P)/dist;float f=pow(clamp(1.-V.y,0.,1.),4.);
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
const DOWN = PF + `void main(){vec2 p=k.xy;vec3 c=(texture(a,u+p*vec2(-1,-1)).rgb+texture(a,u+p*vec2(1,-1)).rgb+texture(a,u+p*vec2(-1,1)).rgb+texture(a,u+p).rgb)*.25;if(k.z>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(k.z,k.z*2.4,m);c=min(c,vec3(6.));}if(!(dot(c,c)<1e6))c=vec3(0);col=vec4(c,1);}`;
const UP = PF + `void main(){vec2 p=k.xy;vec3 c=vec3(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(a,u+p*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.);col=vec4(c/16.*k.z,1);}`;
const FIN = PF + `void main(){vec3 c=texture(a,u).rgb+texture(b,u).rgb*k.x;vec2 d=u-.5;c*=1.-dot(d,d)*mix(.75,.22,k.y);c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(c,vec3(1./2.2));float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+k.z,vec2(.06711056,.00583715))))-.5;col=vec4(c+g*.011,1);}`;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
/* nothing asks for a result here, so the browser can compile off the main thread and the words stay usable */
const KP = gl.getExtension("KHR_parallel_shader_compile");
const prog = (v, f) => { const p = gl.createProgram(), s = [sh(gl.VERTEX_SHADER, v), sh(gl.FRAGMENT_SHADER, f)]; s.forEach((o) => gl.attachShader(p, o)); gl.linkProgram(p); let u; return { p, get u() { if (u) return u; u = {}; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), ...s.map((o) => gl.getShaderInfoLog(o))); for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return u; } }; };
const built = () => new Promise((res) => { const ck = () => !KP || Object.values(PR).every((x) => gl.getProgramParameter(x.p, KP.COMPLETION_STATUS_KHR)) ? res() : setTimeout(ck, 30); setTimeout(ck, 30); });
const PR = { m: prog(VS, FS), li: prog(VL, FL), sh: prog(VS, `#version 300 es
precision highp float;void main(){}`), fl: prog(FLOORV, FLOORF), bg: prog(QUADV, BGF), wd: prog(QUADV, WORDF), dn: prog(POSTV, DOWN), up: prog(POSTV, UP), fin: prog(POSTV, FIN) };

/* two meshes: a plain block, and the blade. The blade's vertices say where they sit on the mark; the shader does the rest. */
const cs = (t) => [Math.cos(t), Math.sin(t)], q4 = PI / 4, STR = 24, MAXI = 420;
const blk = (() => { const pts = [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([x, y, a]) => [0, 45, 90].map((d) => [x, y, ...cs((a + d) * RAD)])), v = [], ix = [], n = pts.length;
  for (const [z, a, b] of [[1, 0, 1], [1, 1, 0], [-1, 1, 0], [-1, 0, -1]]) for (const [x, y, nx, ny] of pts) v.push(x, y, z, 9, nx * a, ny * a, b, 0);
  for (let i = 1; i < n - 1; i++) ix.push(0, i, i + 1, 3 * n, 3 * n + i + 1, 3 * n + i); return { v, ix, n, r: 3 }; })();
const bld = (() => { const pts = [[0, 0, -Math.SQRT2, 0, q4], [1, q4, -1, 0, q4]]; for (let i = 0; i <= 8; i++) { const [a, b] = cs(PI - PI * i / 8); pts.push([1, q4, a, Math.max(b, .001), q4]); } pts.push([1, q4, 1, 0, q4]);
  for (let i = 0; i <= 5; i++) { const a = q4 - i * PI / 10; pts.push([0, a, 1, 0, a]); } pts.push([-1, -q4, 1, 0, -q4]); for (let i = 0; i <= 8; i++) { const [a, b] = cs(PI * i / 8); pts.push([-1, -q4, a, Math.max(b, .001), -q4]); } pts.push([-1, -q4, -1, 0, -q4], [0, 0, -Math.SQRT2, 0, -q4]);
  const v = [], ix = [], n = pts.length; for (const [z, a, b, mid] of [[1, 0, 1, 1], [1, 0, 1], [1, 1, 0], [-1, 1, 0], [-1, 0, -1], [-1, 0, -1, 1]]) for (const [u, va, cn, ct, na] of pts) v.push(u, va, mid ? 0 : cn, mid ? 0 : ct, na, a, b, z);
  return { v, ix, n, r: 5 }; })();
const mesh = [blk, bld].map(({ v, ix, n, r: rows }) => {
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); ix.push(a, a + n, b, b, a + n, b + n); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [0, 1].forEach((l) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, MAXI * STR * 4, gl.DYNAMIC_DRAW);
  for (let l = 0; l < 6; l++) { gl.enableVertexAttribArray(2 + l); gl.vertexAttribPointer(2 + l, 4, gl.FLOAT, false, STR * 4, l * 16); gl.vertexAttribDivisor(2 + l, 1); }
  return { vao, buf, n: ix.length, d: new Float32Array(MAXI * STR), gl: new Float32Array(MAXI * STR), o: 0, g: 0 };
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

/* ---------- twelve chevrons, sliced ---------- */
const NF = 12, NL = innerWidth < 821 ? 16 : 24, CH = 1.5, Y0 = .5 + 26 / 16, YC = 33 / 16, T = [0, 0, 0, 1], up = (j) => Y0 + CH * j, blades = [];
for (let j = 0; j < NF; j++) for (let k = 0; k < NL; k++) blades.push({ j, k, v: (k + .5) / NL, w: (j * NL + k + .5) / (NF * NL), r: R() });
/* a frame from three axes */
const qb = (x, y, z) => { const t = x[0] + y[1] + z[2]; let q; if (t > 0) q = [y[2] - z[1], z[0] - x[2], x[1] - y[0], 1 + t]; else if (x[0] > y[1] && x[0] > z[2]) q = [1 + x[0] - y[1] - z[2], x[1] + y[0], z[0] + x[2], y[2] - z[1]]; else if (y[1] > z[2]) q = [x[1] + y[0], 1 + y[1] - x[0] - z[2], y[2] + z[1], z[0] - x[2]]; else q = [z[0] + x[2], y[2] + z[1], 1 + z[2] - x[0] - y[1], x[1] - y[0]]; return norm4(q); };
const norm4 = (a) => { const n = 1 / Math.hypot(...a); return a.map((v) => v * n); };
/* the slow wave that runs through every monument. It never touches the front blade, which is always the exact mark. */
const wv = (j, v, p = 0) => .5 + .5 * Math.sin(j * .5 + v * 4.6 + 1.2 * Math.sin(v * 2.6 - j * .33) + p);
const stack = (j, v, D, x = 0, z = 0, amp = .17, len = .34) => { const f = S(.03, .34, 1 - v), l = j ? 1 - len * f * wv(j, v, 2.2) : 1; return { p: [x, up(j), z + L(-D, D, v)], q: T, s: 1, r: .5 - amp * f * wv(j, v), h: D / NL * .64, a: -l, b: l }; };
/* blades standing round a ring, every point turned to the centre */
const ring = (a, cx, cy, R0, s, t, o) => { const c = Math.cos(a), n = Math.sin(a), y = [-c, -n, 0], z = [-n, c, 0]; let q = qb([0, 0, -1], y, z); if (o.tw) q = qm(q, qz(o.tw)); return { p: [cx + c * R0, cy + n * R0, o.z || 0], q, s, r: o.r, h: o.h, a: -(o.l ?? 1), b: o.l ?? 1, m: o.m || 0 }; };
const tube = (w, t, cx, cy, sc, n) => { const a = -.9 + w * 8.1 + t * .03, g = Math.exp((w - 1) * 1.75) * sc, c = Math.cos(a), s = Math.sin(a), R0 = 3.5 * g, tl = norm([-s + .28 * c, c + .28 * s, -.10]), o = norm([c, s, 0]), x = norm(cross(o, tl)), y = cross(tl, x);
  return { p: [cx + c * R0, cy + s * R0, (w - 1) * 2.2 * sc], q: qm(qb(x, y, tl), qz(w * 3.4 + .25 * Math.sin(w * 9 + t * .25))), s: g * 1.02, r: .30 + .14 * Math.sin(w * 21), h: 3.5 * 8.1 / n * .36, a: -1, b: 1, m: S(.25, .95, w) }; };
const demoLight = Array(NF).fill(0), startLight = Array(NF).fill(0); let nm = { f: .5, g: 4.6, p: 0, a: .17, l: .3, c: 0 };
const D1 = (j) => 1.75 - .03 * j, D2 = (j) => 3.2 - .12 * j;
const lay = {
  tower: ({ j, v }) => stack(j, v, D1(j)),
  deep: ({ j, v }) => stack(j, v, D2(j), 0, -1.2 - .17 * j, .20, .42),
  three: (e, t) => { const { j, v } = e, g = j % 3, n = (j / 3) | 0, w = (n + v) / 4; if (g === 0) return ring(w * PI * 2 + t * .05, -PX + .2, PY, 2.3, .74, t, { r: .30 + .10 * Math.sin(w * PI * 6 - t * .4), h: .055, m: 1 }); if (g === 1) return { ...stack(n, v, 1.5, 0, 0, 0, 0), p: [0, Y0 * 1.22 + CH * 1.22 * n, L(-1.8, 1.8, v)], s: 1.22, r: e.k % 6 < 4 ? .5 : .38, h: 1.8 / NL / 1.22 * .98 }; return tube(w, t, PX - 1.5, PY - .35, .98, 4 * NL); },
  iris: (e, t) => { const { w, j } = e, o = e.k & 1, a = w * PI * 2 + t * .04, b = .5 + .5 * Math.sin(a * 3 - t * .35); return ring(a, 0, 6.55, o ? 4.35 : 4.75, o ? .98 + .14 * b : 1.02, t, { r: o ? .20 + .10 * b : .34 + .12 * b, h: o ? .05 : .075, l: o ? 1 : .92 - .20 * b, m: o ? 0 : 1 }); },
  wall: ({ j, k, v }) => { const c = j % 4, h = (j / 4) | 0, dn = c & 1, y = Y0 + 1.5 * h; return { p: [(c - 1.5) * 3.25, dn ? y - 1.625 : y, L(-1.9, 1.9, v)], q: dn ? qz(PI) : T, s: 1, r: k % 6 < 3 ? .5 : .36, h: 1.9 / NL * .99, a: -1, b: 1 }; },
  shell: ({ w }, t) => tube(w, t, .3, 6.2, 1.62, NF * NL),
  works: ({ j, k, v }) => { if (j < 5) return { ...stack(j, v, 1.7, 0, 0, .15, .3) }; const a = j < 9, n = a ? j - 5 : j - 9, on = k % 4 === 1, D = a ? 1.35 : 1.5; return { p: [a ? GX : GX * 2, up(n), L(-D, D, v) + .1], q: T, s: 1, r: on ? .48 : 0, h: .05, a: -1, b: 1, g: on ? 1 : 0 }; },
  lab: ({ j, k, v }) => { const a = +$("#r1").value, b = +$("#r2").value, c = +$("#r3").value, y = j * a * .62, D = L(2.1, 1.5, c), f = S(.03, .34, 1 - v), wa = .5 + .5 * Math.sin(j * nm.f + v * nm.g + nm.p), q = qm(qy(y), qx(-c * .55 * (j / 11))), o = qr(q, [0, 0, L(-D, D, v)]); return { p: [o[0], up(j) + b * .9 * j + o[1], o[2]], q, s: 1 + c * .34 * Math.sin(j * nm.f * 1.3 + nm.p) * f, r: .5 - nm.a * f * wa - (k % 4 > 2 ? .13 * f : 0), h: D / NL * .98, a: -1 + nm.l * f * (1 - wa), b: 1 - nm.l * f * wa }; },
  nave: ({ w, k }) => { const s = 2.15 + .16 * Math.sin(w * 26), z = 11 - w * 62; return { p: [0, 2.125 * s - .02, z], q: T, s, r: k % 6 ? .30 + .10 * Math.sin(w * 26 + 1) : .5, h: .030, a: -1, b: 1 }; },
};
/* cyan bars sit in the joints of anything that stands like a tower: position and half depth */
const bars = { tower: (j) => [0, up(j), 0, D1(j)], deep: (j) => [0, up(j), -1.2 - .17 * j, D2(j)], works: (j) => (j < 4 ? [0, up(j), 0, 1.7] : 0), lab: (j) => [0, up(j) + .9 * j * +$("#r2").value, 0, 1.6] };
let PX = 8, PY = 4.05, GX = 8.6;
/* scenes, in page order. Yaw and pitch in degrees. */
const G = { sun: [-.45, .8, .5] };
const scenes = {
  arrival: { lay: "deep", yaw: 33, pitch: -14.5, dist: 13.2, t: [0, 4.9, 0], fov: 58, sh: [.47, .0], shM: [.16, .56], distM: 17.5, fog: .022, seam: (j) => 1.25 * Math.exp(-j * .16), door: 1.5, gl: [.35, -.1], creep: [-7, 0, -1.2], man: [[.62, 3.25, .62]] },
  think: { lay: "deep", ex: 1, yaw: -46, pitch: 7, distK: 1.12, t: [0, YC, -2.5], fov: 58, floor: -7.5, fog: .024, gl: [0, 0], creep: [16, 0, 0] },
  learn: { lay: "tower", ex: 1, ln: 1, yaw: 0, pitch: 0, distK: 1, t: [0, YC, 0], fov: 58, floor: -7.5, fog: .019, seam: (j, p) => (j ? 0 : 1.5 * S(.42, .62, p)), gl: [0, 0] },
  build: { lay: "tower", yaw: 0, pitch: -2.2, dist: 42, t: [0, 9.2, 0], fov: 30, fog: .0088, seam: (j, p) => 1.25 * S(j / 15, j / 15 + .12, p + .12), gl: [0, -.45], creep: [-5, 0, 0], man: [[0, 3.2, .62]] },
  pillars: { lay: "three", yaw: 0, pitch: 3, dist: 36, t: [-.4, 4.1, 0], fov: 30, sh: [-.02, .10], yawM: -36, pitchM: 4, tM: [-.6, 4.4, 0], shM: [.04, .42], distM: 68, day: 1, fog: .0062, gl: [0, 0], creep: [-12, 0, 0] },
  ai: { lay: "iris", yaw: -30, pitch: 2, dist: 33, t: [0, 6.2, 0], fov: 36, sh: [.37, .02], shM: [0, .075], distM: 52, day: 1, fog: .0062, man: [[0, 4.6, 1.15]], gl: [.3, 0], creep: [18, 0, 0] },
  tech: { lay: "wall", yaw: 34, pitch: 7, dist: 25, t: [0, 2.9, 0], fov: 36, sh: [.16, .20], shM: [.1, .06], distM: 41, day: 1, fog: .0062, seam: () => .9, gl: [.2, 0], creep: [-14, 0, -1] },
  cre: { lay: "shell", yaw: -26, pitch: 4, dist: 31, t: [.6, 6.0, 0], fov: 38, sh: [.36, -.03], shM: [0, .04], distM: 47, day: 1, fog: .0062, gl: [.3, 0], creep: [34, 0, 0] },
  action: { lay: "tower", yaw: -28, pitch: -1, dist: 34, t: [0, 8.9, 0], fov: 36, sh: [.52, .05], shM: [.62, .40], distM: 56, fog: .0105, seam: (j) => demoLight[j], gl: [.44, -.3], creep: [8, 0, 0] },
  works: { lay: "works", yaw: -20, pitch: 3, dist: 30, t: [7.2, 3.7, 0], fov: 36, sh: [.17, .33], yawM: -14, tM: [5.8, 3.7, 0], shM: [0, .34], distM: 55, fog: .0115, seam: (j) => (j < 4 ? 1 : 0), gl: [.2, -.1], creep: [14, 0, 0], man: [[-.1, 2.9, .62]] },
  lab: { lay: "lab", yaw: -24, pitch: 2, dist: 33, t: [0, 9.2, 0], fov: 38, sh: [.38, .0], shM: [0, .40], distM: 60, fog: .0098, seam: () => .9 * (1 - .9 * S(.0, .3, Math.abs(+$("#r1").value) + +$("#r3").value)), gl: [.35, -.2], creep: [14, 0, 0] },
  people: { lay: "nave", yaw: 5, pitch: -1.5, dist: 15, t: [.2, 1.9, -8], fov: 50, sh: [.34, -.08], shM: [0, .40], distM: 17, fog: .019, gl: [.3, .0], creep: [-5, 0, -2], end: 1, man: [[.1, -9, 1.05]] },
  start: { lay: "deep", yaw: 0, pitch: -11, dist: 23, t: [0, 6.4, 0], fov: 52, sh: [.40, -.12], shM: [.02, .72], distM: 38, fog: .0145, door: .9, seam: (j) => startLight[j], gl: [.4, -.35], creep: [-6, 0, 0], man: [[0, 4.0, .62]] },
};
const order = stage.map((s) => scenes[s.id]); order.forEach((s, i) => { s.id = stage[i].id; s.seam ??= () => 0; s.floor ??= 0; s.sh ??= [0, 0]; s.creep ??= [0, 0, 0]; });
/* a name becomes a building: the letters set the wave, its depth and its rhythm */
$("#nm").oninput = () => { let h = 2166136261; for (const c of $("#nm").value.trim().toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619); const b = (n) => ((h >>> n) & 255) / 255, w = !$("#nm").value.trim(); nm = w ? { f: .5, g: 4.6, p: 0, a: .17, l: .3, c: 0 } : { f: L(.25, 1.5, b(0)), g: L(1.5, 11, b(8)), p: b(16) * 6.28, a: L(.10, .30, b(24)), l: L(.1, .62, b(5)) }; if (!w) { $("#r1").value = L(-.8, .8, b(11)); $("#r3").value = L(0, .9, b(19)); $("#r2").value = L(0, .35, b(3)); } };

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
let W = 0, HH = 0, Q = TOUCH ? .9 : 1, RT = {}, port = false;
const tex = (w, h, f = gl.R11F_G11F_B10F, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((q) => gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE)); return t; };
const fbo = (t, depth, w, h) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); f.r = r; } return { f, t, w, h, r: f.r }; };
const SMS = 1536, smT = tex(SMS, SMS, gl.DEPTH_COMPONENT24); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); const smF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, smF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, smT, 0); gl.drawBuffers([gl.NONE]);
function size() {
  port = innerWidth < innerHeight * .9; PX = port ? 6.4 : 8.2; GX = port ? 5.6 : 7.4; scenes.works.t[0] = GX; const d = Math.min(devicePixelRatio || 1, port ? 1.5 : 1.25) * Q; W = Math.round(cv.clientWidth * d); HH = Math.round(cv.clientHeight * d); cv.width = W; cv.height = HH;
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
  /* loose positions: the first blades of two chevrons keep their place on the line of sight, so they still draw the mark from there */
  const V = [0, YC, l.dist], N = 13; let q = 0; seed = 4242;
  const arm = [.24, .36, .45, .53, .64, .74], cuts = [0, 1].map(() => { const f = () => arm.map((v, i) => (i ? v + (R() - .5) * .05 : v)); return [-1, ...f().reverse().map((v) => -v), ...f(), 1]; });
  blades.forEach((e) => {
    if (e.j < 2 && e.k < N) { const k = Math.exp(L(Math.log(.50), Math.log(2.0), (q++ * .618) % 1)); e.E = e.F = { p: l3(V, [0, up(e.j), 0], k), q: T, s: k, r: .5, h: .045, a: cuts[e.j][e.k], b: Math.min(1, cuts[e.j][e.k + 1]), sk: 1, m: .85 }; return; }
    const ph = R() * PI * 2, far = q++ % 5 > 1, k = far ? L(2.2, 4.4, R()) : Math.exp(L(Math.log(.85), Math.log(2.2), R())), rr = L(4.6, 14, Math.sqrt(R())), z = L(.35, 1.15, R()) * (far ? 1.2 : k), sd = R() < .5 ? -1 : 1, c0 = L(.04, .6, R()), c1 = c0 + L(.12, .36, R()), whole = R() < .34, qq = qm(qy((R() - .5) * 1.6), qz((R() - .5) * .9));
    e.E = { p: l3(V, [Math.cos(ph) * rr, YC + Math.sin(ph) * rr * .75, 0], k), q: qq, s: z, r: .5, h: .06, a: whole ? -1 : sd > 0 ? c0 : -c1, b: whole ? 1 : sd > 0 ? c1 : -c0, sk: 1 };
    e.F = { ...e.E, p: l3(V, [Math.cos(ph) * (rr + 11), YC + Math.sin(ph) * (rr + 8), 0], k * 1.4 + 1.3), q: qm(qy(.7), qq) };
  });
}

/* ---------- labels that live on the blades ---------- */
const tagT = [[0, "A message at 11 pm"], [4, "Shade A2 or A3?"], [8, "Ends on Sunday"], [NL + 3, "Is 4 pm free?"], [NL + 7, "Below safe stock"], [NL + 11, "Who approves?"]], tagB = [[6, "A request arrives"], [7, "It is understood"], [8, "Records are checked"], [9, "A draft is written"], [10, "Rules are checked"], [11, "A person approves"]];
const tags = [...tagT, ...tagB].map(([i, t]) => { const s = document.createElement("span"); s.textContent = t; $("#tags").append(s); return { i, s }; });

/* ---------- frame ---------- */
let ys = scrollY, mx = 0, my = 0, px = 0, py = 0, tm = 8, last = 0, edges = [], cover = [];
const measure = () => { const vh = innerHeight; stage.forEach((s) => { const n = s.firstElementChild; n.style.top = Math.min(0, vh - n.offsetHeight) + "px"; }); edges = stage.map((s) => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY - vh]; }); cover = paper.map((s) => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY - vh]; }); nav(); };
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
["scroll", "input", "click"].forEach((n) => document.addEventListener(n, () => (dirty = true), { passive: true }));
const ease5 = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const get = (s, e, t) => (s.ex ? (s.ln ? e.F : e.E) : lay[s.lay](e, t));
/* one gesture for every change of scene: blades leave in order, ground first and back to front, the way a deck of cards is drawn across a table */
function mix(A, B, u, o, same) {
  const v = ease5(C(u * 1.5 - .5 * o)); if (v <= 0) return A; if (v >= 1) return B; const arc = same ? 0 : Math.sin(PI * v);
  return { p: [L(A.p[0], B.p[0], v), L(A.p[1], B.p[1], v) + arc * 1.1, L(A.p[2], B.p[2], v) + arc * 2.2 * (o - .5)], q: ql(A.q, B.q, v), s: L(A.s, B.s, v), r: L(A.r, B.r, v), h: L(A.h, B.h, v), a: L(A.a, B.a, v), b: L(A.b, B.b, v), m: L(A.m || 0, B.m || 0, v), g: L(A.g || 0, B.g || 0, v), sk: L(A.sk || 0, B.sk || 0, v) };
}
const mid = (l) => { const u = (l.a + l.b) / 2 * ARM, o = qr(l.q, [H * u * l.s, -H * Math.abs(u) * l.s, 0]); return [l.p[0] + o[0], l.p[1] + o[1], l.p[2] + o[2]]; };
const put = (M, g, v) => { const a = g ? M.gl : M.d, k = (g ? M.g++ : M.o++) * STR; a.set(v, k); };
const box = (p, q, h, sil, x, y, a, s, rnd, lo, hi, kind) => put(mesh[0], 0, [p[0], p[1], p[2], rnd, q[0], q[1], q[2], q[3], h[0], h[1], h[2], sil, x, y, a, s, lo, hi, 0, kind, 0, 0, 0, 0]);

function frame(now) {
  if (off) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!edges.length || !word.learn) return;
  if (RM && !dirty) return; dirty = false; if (!RM) tm += dt;
  const ease = RM ? 1 : 1 - Math.exp(-dt * 7.5); ys += (scrollY - ys) * (Math.abs(scrollY - ys) > innerHeight * 4 ? 1 : ease); if (Math.abs(scrollY - ys) < .4) ys = scrollY; px += ((RM ? 0 : mx) - px) * ease * .5; py += ((RM ? 0 : my) - py) * ease * .5;
  /* which two scenes, and how far between them. Under a paper page the scene changes unseen, and nothing is drawn. */
  let i = 0; while (i < stage.length - 1 && ys > edges[i + 1][0]) i++; let j = i, u = 0, pa = C((ys - edges[i][0]) / Math.max(1, edges[i][1] - edges[i][0]));
  if (ys > edges[i][1] && i < stage.length - 1) { u = C((ys - edges[i][1]) / (edges[i + 1][0] - edges[i][1])); if (RM || cover.some((c) => c[0] > edges[i][0] && c[1] < edges[i + 1][0])) u = u < .5 ? 0 : 1; pa = 1; if (u === 1) { i = j = i + 1; u = pa = 0; } else if (u > 0) j = i + 1; }
  const still0 = i === j, a = order[i], b = order[j], e = u * u * (3 - 2 * u);
  for (let k = 0; k < NF; k++) { const st = k >> 1, g = demo.done ? 1.35 : st < demo.k ? .95 : st === demo.k ? (st === 5 ? -1.7 - .35 * Math.sin(tm * 2.4) : 1.9) : .03, wl = words() > k ? -1.15 : .05; demoLight[k] += (g - demoLight[k]) * (RM ? 1 : 1 - Math.exp(-dt * 4)); startLight[k] += (wl - startLight[k]) * (RM ? 1 : 1 - Math.exp(-dt * 3)); }
  /* words leave before the building moves */
  order.forEach((s, k) => { const o = k === i ? (still0 ? 1 : 1 - S(.06, .40, u)) : k === j ? S(.62, .94, u) : cover.length && Math.abs(k - i) === 1 && !still0 ? 0 : still0 && Math.abs(k - i) === 1 && cover.some((c) => c[0] > Math.min(edges[k][0], edges[i][0]) && c[0] < Math.max(edges[k][0], edges[i][0])) ? 1 : 0, z = o.toFixed(2); if (s.o !== z) { s.o = z; const n = stage[k].firstElementChild; n.style.opacity = z; n.style.pointerEvents = o < .3 ? "none" : ""; } });
  if (cover.some((c) => scrollY >= c[0] - 1 && scrollY <= c[1] + 1 && ys >= c[0] - 1 && ys <= c[1] + 1)) { cnt = 0; return; }
  /* camera */
  const cam = (s, p) => { const m = port, w = s.id === "learn" ? (1 - S(0, .42, p)) * -30 : 0, c = s.creep; return { yaw: (m ? s.yawM ?? s.yaw : s.yaw) + w + c[0] * (p - .5), pitch: (m ? s.pitchM ?? s.pitch : s.pitch) + c[1] * (p - .5) + (s.id === "learn" ? w * -.16 : 0), dist: (m ? s.distM ?? s.dist : s.dist) + c[2] * (p - .5), t: m ? s.tM ?? s.t : s.t, sh: m ? s.shM ?? s.sh : s.sh, fov: s.fov }; };
  const near = u < .5 ? a : b, ln = near.id === "learn", ca = cam(a, pa), cb = cam(b, still0 ? pa : 0), idle = RM ? 0 : TOUCH ? 1 : .25, hold = (a.id === "learn" ? S(.4, .5, pa) : 1) * (1 - e) + e;
  const pw = { learn: 11, think: 7, people: 2.5 }[near.id] ?? 5, yaw = L(ca.yaw, cb.yaw, e) + px * pw + (ln ? (TOUCH && !RM ? Math.pow(Math.sin(tm * .42), 5) * 1.5 : 0) : Math.sin(tm * .45) * idle) * pw * .5 * hold, pitch = L(ca.pitch, cb.pitch, e) + py * pw * .3, dist = Math.exp(L(Math.log(ca.dist), Math.log(cb.dist), e)), tg = l3(ca.t, cb.t, e), fov = L(ca.fov, cb.fov, e), shx = L(ca.sh[0], cb.sh[0], e), shy = L(ca.sh[1], cb.sh[1], e);
  const floor = L(a.floor, b.floor, e), dy = L(a.day || 0, b.day || 0, S(.25, .75, u)), as = W / HH, f = Math.tan(fov / 2 * RAD);
  const ey = [tg[0] + dist * Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.max(floor + .35, tg[1] + dist * Math.sin(pitch * RAD)), tg[2] + dist * Math.cos(yaw * RAD) * Math.cos(pitch * RAD)];
  const Vm = view(ey, tg), Pm = persp(f, as, .3, 260, shx, shy), VP = mul(Pm, Vm);
  /* blades */
  mesh.forEach((m) => (m.o = m.g = 0)); const la = a.lay, lb = b.lay, kin = (s) => (!s.ex && (s.lay === "deep" || s.lay === "tower") ? 1 : 0), stay = still0 || (kin(a) && kin(b)), offs = stay ? 1 : 1 - S(.0, .16, u), on = stay ? 1 : S(.84, 1, u);
  const sm = Array.from({ length: NF }, (_, k) => k > NF - 2 ? 0 : stay ? L(a.seam(k, pa), b.seam(k, still0 ? pa : 0), e) : a.seam(k, pa) * offs + b.seam(k, 0) * on), dr = still0 ? a.door || 0 : (a.door || 0) * (1 - S(0, .1, u)) + (b.door || 0) * S(.7, 1, u);
  const dress = (near.ex ? near.ln : bars[near.lay] ? 1 : near.lay === "wall" ? .6 : 0);
  const bl = blades.map((q) => { const A = get(a, q, tm); return still0 ? A : mix(A, get(b, q, tm), u, q.j / NF * .62 + q.v * .38, stay); }), gp = [];
  for (let k = 0; k < bl.length - 1; k++) { const A = bl[k], B = bl[k + 1], d = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]) - A.h * A.s - B.h * B.s; gp[k] = C(1 - d / .4) * ((A.sk || 0) > .5 ? 0 : 1); }
  /* front blades first, so what they hide is never shaded */
  for (let i = bl.length - 1; i >= 0; i--) { const k = near.lay === "nave" ? bl.length - 1 - i : i;
    const l = bl[k], q = blades[k]; if (l.r < .02 || l.s < .02 || l.b - l.a < .004) continue; let lo = 0, hi = 0; if (near.lay === "nave" && q.k % 6 === 3) lo = (.25 + 1.5 * Math.pow(.5 + .5 * Math.cos(q.w * 38 - tm * .8), 6)) * offs;
    if (dress) { lo = q.j === 0 ? -dr * 1.1 : sm[q.j - 1] * dress; hi = sm[q.j] * dress; if (near.ln && (q.j > 1 || q.k > 12)) lo = hi = 0; if (near.lay === "works" && q.j > 4) lo = hi = 0; }
    if (near.lay === "iris" || near.lay === "three" && q.j % 3 === 0) { const a0 = (near.lay === "iris" ? q.w : ((q.j / 3 | 0) + q.v) / 4) * 6.283; hi = 2.2 * Math.pow(Math.max(0, Math.cos(a0 * 2 - tm * .5)), 10) * offs; }
    put(mesh[1], (l.g || 0) > .02, [l.p[0], l.p[1], l.p[2], q.r, l.q[0], l.q[1], l.q[2], l.q[3], l.r, l.h, l.a, l.b, l.s, l.m || 0, k < bl.length - 1 ? bl[k + 1].r * gp[k] : 0, k ? bl[k - 1].r * gp[k - 1] : 0, lo, hi, l.g || 0, 0, l.sk || 0, 0, 0, 0]);
  }
  /* light in the joints */
  const bar = (s, w) => { if (w < .01 || s.ex || !bars[s.lay]) return; for (let k = 0; k < NF - 1; k++) { const v = (stay ? sm[k] : s.seam(k, s === a ? pa : 0)) * w, z = bars[s.lay](k); if (Math.abs(v) < .015 || !z) continue; for (const side of [1, -1]) { const al = side > 0 ? -PI / 4 : -3 * PI / 4, c = [H * side * 1.15, -H * .62 + H * .53]; box([z[0] + c[0], z[1] + c[1], z[2]], qz(al), [.64, .014, z[3] - .06], 0, c[0], c[1], al, 1, k * .13, still0 && near.id !== "build" && near.id !== "action" ? -1 : 1, v, 1); } } };
  bar(a, stay ? 1 : offs); if (!stay) bar(b, on);
  if (dr > .02) box([0, .7, -.9], T, [1.5, .72, .03], 0, 0, 0, 0, 1, 0, 0, dr * 1.5, 2);
  const en = (a.end || 0) * (still0 ? 1 : offs) + (still0 ? 0 : (b.end || 0) * on); if (en > .02) box([0, 3, -54], T, [9, 8, .05], 0, 0, 0, 0, 12, 0, 0, en * 2.4, 2);
  for (const [s, w] of still0 ? [[a, 1]] : [[a, 1 - S(0, .15, u)], [b, S(.85, 1, u)]]) (s.man || []).forEach(([x, z, h]) => w > .02 && box([x, h / 2 + s.floor, z], qy(yaw * RAD), [h * .22, h / 2, .01], 0, 0, 0, 0, 1, 0, s.door || s.end ? 1 : .5, w * 1.01, 3));
  /* threads: which loose blades belong together */
  const th = a.id === "think" && b.id === "learn" ? S(.1, .8, u) : a.id === "learn" ? 1 - S(.40, .56, pa) : a.id === "think" ? S(.6, 1, pa) * .35 : 0, mk = blades.map((q, k) => (q.j < 2 && q.k < 13 ? k : -1)).filter((k) => k >= 0);
  if (th > .02) for (let k = 0; k < mk.length - 1; k++) { if (k / mk.length > th * 1.4) break; const A = mid(bl[mk[k]]), B = mid(bl[mk[k + 1]]), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], len = Math.hypot(...d) || 1, n = d.map((v) => v / len), q = norm4([0, -n[2], n[1], 1.0001 + n[0]]); box(l3(A, B, .5), q, [len / 2, .0085, .0085], 0, 0, 0, 0, 1, (k * .618) % 1, 1, .34 * Math.min(1, th * 1.5), 1); }
  mesh.forEach((m) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.d, 0, m.o * STR); if (m.g) gl.bufferSubData(gl.ARRAY_BUFFER, m.o * STR * 4, m.gl, 0, m.g * STR); });

  /* ---------- draw ---------- */
  const ext = C(dist * f * 1.5, 7, 22), sun = norm(G.sun), st = [tg[0], Math.max(floor, tg[1] * .75), tg[2]], Sv = view([st[0] + sun[0] * 40, st[1] + sun[1] * 40, st[2] + sun[2] * 40], st), So = new Float32Array([1 / ext, 0, 0, 0, 0, 1 / ext, 0, 0, 0, 0, -2 / 80, 0, 0, 0, -1, 1]), SM = mul(So, Sv);
  const fog = L(a.fog, b.fog, e), gx = L(a.gl[0], b.gl[0], e) * (port ? 0 : 1), gy = L(a.gl[1], b.gl[1], e) + (port ? .25 : 0);
  const common = (pr, vp, w, h, clip) => { gl.useProgram(pr.p); const n = pr.u; gl.uniformMatrix4fv(n.VP, false, vp); gl.uniform3fv(n.eye, ey); gl.uniform4f(n.look, dy, fog, tm, floor); gl.uniform4f(n.frame, 1 / w, 1 / h, gx, gy); if (n.pxk) gl.uniform1f(n.pxk, 2 * f / h); if (n.SM) { gl.uniformMatrix4fv(n.SM, false, SM); gl.uniform3fv(n.sun, sun); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, smT); gl.uniform1i(n.sh, 1); gl.activeTexture(gl.TEXTURE0); } if (n.clip !== undefined) gl.uniform1f(n.clip, clip); };
  const draw = (i, glass, skip = 1) => { const m = mesh[i], n = glass ? m.g : Math.ceil(m.o / skip); if (!n) return; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); const o = glass ? m.o * STR * 4 : 0; for (let l = 0; l < 6; l++) gl.vertexAttribPointer(2 + l, 4, gl.FLOAT, false, STR * 4 * skip, o + l * 16); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, n); };
  const strip = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, smF); gl.viewport(0, 0, SMS, SMS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.sh.p); gl.uniformMatrix4fv(PR.sh.u.VP, false, SM); gl.uniform1f(PR.sh.u.pxk, 0); draw(1);
  const wordQuad = (vp, w, h, k, rect, org, mode, al, wipe, clip) => { const W0 = word[k]; common(PR.wd, vp, w, h, clip); gl.bindTexture(gl.TEXTURE_2D, W0.t); gl.uniform1i(PR.wd.u.tx, 0); gl.uniform4fv(PR.wd.u.rect, rect); gl.uniform4fv(PR.wd.u.org, org); gl.uniform1f(PR.wd.u.mode, mode); gl.uniform1f(PR.wd.u.al, al); gl.uniform4f(PR.wd.u.wipe, wipe, .5, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); strip(); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); };
  const at = (id) => (a.id === id ? (still0 ? 1 : 1 - S(.05, .5, u)) : b.id === id ? S(.45, .95, u) : 0);
  const wT = at("think"), wL = at("learn"), wB = at("build"), bs = scenes.build;
  const scene = (vp, w, h, clip, mir) => {
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); common(PR.bg, vp, w, h, clip); gl.uniform1f(PR.bg.u.mode, 0); strip();
    if (!mir) { gl.enable(gl.DEPTH_TEST); common(PR.fl, vp, w, h, clip); gl.bindTexture(gl.TEXTURE_2D, RT.ref.t); gl.uniform1i(PR.fl.u.refl, 0); gl.disable(gl.CULL_FACE); strip(); gl.enable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); }
    if (!mir) { if (wT > .01) wordQuad(vp, w, h, "think", scenes.think.rect, [0, 0, 0, 0], 1, wT * .92, 1, clip); if (wL > .01) wordQuad(vp, w, h, "learn", scenes.learn.rect, [0, 0, 0, 0], 1, wL * .92, 1, clip); }
    gl.enable(gl.DEPTH_TEST); gl.frontFace(mir ? gl.CW : gl.CCW);
    common(PR.m, vp, w, h, clip); draw(1, 0, mir ? 2 : 1); /* the reflection is soft, every second blade is enough */ if (mesh[0].o) { common(PR.li, vp, w, h, clip); draw(0); }
    if (wB > .01) { const W0 = word.build, c = bs.cap; wordQuad(vp, w, h, "build", [0, 0, W0.w * c / 2, W0.h * c / 2], [bs.cx, floor - W0.base * c + (1 - wB) * -c * .6, -2.4, 0], 2, wB * .95, 1, clip); }
    if (mesh.some((m) => m.g)) { common(PR.m, vp, w, h, clip); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.cullFace(gl.FRONT); draw(1, 1); gl.cullFace(gl.BACK); draw(1, 1); gl.depthMask(true); gl.disable(gl.BLEND); }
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
  const vw = innerWidth, vh = cv.clientHeight, tT = a.id === "think" ? (still0 ? S(.02, .2, pa) : 1 - S(.05, .3, u)) : b.id === "think" ? S(.8, 1, u) : 0, tB = a.id === "build" ? (still0 ? 1 : 1 - S(.02, .3, u)) : 0;
  tags.forEach((g, k) => { const T1 = k < tagT.length; let al = T1 ? tT : tB * S((k - tagT.length) / 9, (k - tagT.length) / 9 + .12, pa); if (port && (T1 ? k % 2 : 0)) al = 0; if (al < .01) { if (g.o) { g.s.style.opacity = g.o = 0; } return; }
    const w = T1 ? mid(bl[g.i]) : [2.35, up(g.i) - 1.1, 1.6], c = [0, 1, 3].map((r) => VP[r] * w[0] + VP[r + 4] * w[1] + VP[r + 8] * w[2] + VP[r + 12]), X = (c[0] / c[2] * .5 + .5) * vw, Y = (.5 - c[1] / c[2] * .5) * vh; if (c[2] < .5 || X < 0 || X > vw - (port ? 150 : 330) || Y < 80) al = 0; g.s.style.opacity = g.o = al; g.s.style.transform = `translate(${X.toFixed(1)}px,${(Y - 12).toFixed(1)}px)`; });
  adapt(now);
}
/* keep it smooth on ordinary machines: lower the resolution, never the idea */
let cnt = 0, t0 = 0, slow = 0; function adapt(n) { if (document.hidden) { cnt = 0; return; } if (n < 2500) return; if (!cnt++) { t0 = n; return; } if (cnt > 45) { const ms = (n - t0) / (cnt - 1); cnt = 0; if (ms > 21 && ms < 400 && Q > .5) { Q = Math.max(.5, Q * .86); size(); slow = 0; } else if (ms > 70 && ms < 400 && Q <= .5 && ++slow > 3) stills(); } }
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { measure(); words3(); size(); dirty = true; }, 120); });
new ResizeObserver(measure).observe(document.body);
Promise.all([built(), Promise.race([Promise.all([300, 330].map((w) => document.fonts.load(`${w} 100px ${FONT}`, "THINKLEARBUD"))), new Promise((r) => setTimeout(r, 2500))])]).finally(() => { cv.style.opacity = 1; words3(); size(); measure(); dirty = true; requestAnimationFrame(frame); window.__d = { scenes, get Q() { return Q; } }; });
/* keyboard focus inside a scene brings that scene to rest */
document.addEventListener("focusin", (e) => { const s = e.target.closest?.("main>section"); if (!s || isP(s) || !e.target.matches(":focus-visible")) return; const k = stage.indexOf(s), [t, b] = edges[k] || []; if (scrollY < t - 2 || scrollY > b + 2) scrollTo({ top: t + (b - t) * .5, behavior: "instant" }); });
})();
