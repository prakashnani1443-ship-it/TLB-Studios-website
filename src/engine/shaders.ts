// Every surface on the page. The GLSL is kept close to how it was approved:
// change a number here and every scene changes with it. The air is always blue:
// `day` lifts it from the deep blue of the page to a lit blue room, never to white.
import { ARM } from "./maths";

const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 VP;uniform vec3 eye;uniform vec4 look;/* day, fog, time, floor */uniform vec4 frame;/* 1/w,1/h, glow x, glow y */uniform float pxk;
#define day look.x
const vec3 CY=vec3(0.,.50,.64),WARM=vec3(1.,.30,.05);
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);uvec2 q=uvec2(ivec2(i)+32768);
#define hh(a,b) (float(((q.x+a)*1597334677u^(q.y+b)*3812015801u)*(((q.x+a)*1597334677u^(q.y+b)*3812015801u)>>15|1u)&0xffffu)/65535.)
return mix(mix(hh(0u,0u),hh(1u,0u),f.x),mix(hh(0u,1u),hh(1u,1u),f.x),f.y);}
/* the scene is stored folded into 0..1 on a square root: edges next to bright light blend cleanly, and dark blues do not band */
vec4 put(vec3 c,float a){c=max(c,0.);return vec4(sqrt(c/(1.+max(c.r,max(c.g,c.b))))*a,a);}
vec3 take(vec3 c){c*=c;return c/max(.004,1.-max(c.r,max(c.g,c.b)));}
vec3 bg(vec2 s){vec2 d=(s-frame.zw)*vec2(1.15,1.);float g=exp(-dot(d,d)*1.9);
 vec3 n=vec3(.0029,.0097,.0323)+vec3(.0097,.0324,.1080)*g+vec3(.0049,.0162,.0540)*exp(-dot(d*vec2(.7,2.6),d*vec2(.7,2.6))*2.2);
 vec3 w=mix(vec3(.0081,.0270,.0900),vec3(.0051,.0171,.0570),smoothstep(-.2,1.,s.y))+vec3(.0124,.0414,.1380)*exp(-dot(d*vec2(.75,1.1),d*vec2(.75,1.1))*1.1);return mix(n,w,day);}
`;
const LIGHTING = `
#ifdef LITE
#define TAPS 3
#else
#define TAPS 5
#endif
uniform sampler2DShadow sh;uniform mat4 SM;uniform vec3 sun;uniform float clip;
float box(vec3 d,vec3 c,vec3 u,vec2 h,float r){float k=dot(d,c);if(k<.02)return 0.;vec3 t=d/k;vec3 v=cross(c,u);vec2 q=abs(vec2(dot(t,u),dot(t,v)));vec2 e=smoothstep(h+r,max(h-r,0.),q);return e.x*e.y*(h.x/(h.x+r*.6));}
vec3 env(vec3 d,float r){vec3 n=vec3(0),w=n;
 if(day<.995){n=mix(vec3(.0057,.0189,.0630),vec3(.0116,.0387,.1290),smoothstep(-.3,1.,d.y));
 n+=vec3(.90,.96,1.)*7.*box(d,normalize(vec3(.12,1.,.25)),normalize(vec3(1.,-.12,0.)),vec2(.16,1.5),r);
 n+=vec3(.78,.92,1.)*7.*box(d,normalize(vec3(-1.,.28,.30)),normalize(vec3(.3,0.,1.)),vec2(.09,1.3),r);
 n+=vec3(.86,.95,1.)*4.5*box(d,normalize(vec3(.9,.2,-.55)),normalize(vec3(.55,0.,.9)),vec2(.14,1.2),r);
 n+=vec3(.70,.88,1.)*.52*box(d,normalize(vec3(-.35,.42,1.)),normalize(vec3(1.,0.,.35)),vec2(.75,.42),r+.45);}
 if(day>.005){w=mix(vec3(.0103,.0342,.1140),vec3(.0391,.1305,.4350),smoothstep(-.45,.8,d.y+.25*d.x));
 w*=1.-.86*box(d,normalize(vec3(-.8,.25,.7)),normalize(vec3(.7,0.,.8)),vec2(.34,2.),r+.06);
 w*=1.-.8*box(d,normalize(vec3(.9,.5,.5)),normalize(vec3(.5,0.,-.9)),vec2(.22,2.),r+.06);
 w+=vec3(.88,.96,1.)*8.*box(d,normalize(vec3(.1,1.,.3)),vec3(1,0,0),vec2(.12,1.4),r)+vec3(.86,.95,1.)*7.*box(d,normalize(vec3(-.75,.35,.62)),normalize(vec3(.62,0.,.75)),vec2(.07,1.6),r)+vec3(.74,.90,1.)*4.*box(d,normalize(vec3(.62,.1,.78)),normalize(vec3(.78,0.,-.62)),vec2(.05,1.6),r);}
 return mix(n,w,day);}
float shadow(vec3 p,float a,int N){vec4 q=SM*vec4(p,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;
 float an=N<6?.6:fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,t=0.;for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*a,h=float(i)*2.4+an;t+=texture(sh,vec3(s.xy+vec2(cos(h),sin(h))*r,s.z-.0016));}return t/float(N);}
/* daylight enters through chevron-shaped openings */
float gobo(vec3 p){vec4 q=SM*vec4(p,1);vec2 w=q.xy/length(vec3(SM[0][0],SM[1][0],SM[2][0]));float t=(w.y+1.5+abs(w.x+1.))*.7071/6.4,b=abs(fract(t)-.5)*2.;return mix(1.,smoothstep(.30,.46,b),day);}
`;
const VERT_HEAD = COMMON + `layout(location=0)in vec4 c;layout(location=1)in vec4 o;layout(location=2)in vec4 a0;layout(location=3)in vec4 a1;layout(location=4)in vec4 a2;layout(location=5)in vec4 a3;layout(location=6)in vec4 a4;layout(location=7)in vec4 a5;
centroid out vec3 P,N;flat out vec3 B,C;/* the blade's own right and up */centroid out vec2 lp;flat out vec4 M;flat out vec4 X;centroid out vec3 U;centroid out vec2 K;flat out vec3 O;
const float H=.70710678,Q=.78539816;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`;
/* a plain block: light, thread, person */
export const LIGHT_VERT = VERT_HEAD + `void main(){M=a4;float pd=pxk*length(eye-a0.xyz);float b=min(max(.02*a3.w,2.3*pd),.45*min(a2.x,min(a2.y,a2.z)));vec3 p=c.xyz*(a2.xyz-b)+o.xyz*b;P=a0.xyz+rot(a1,p);N=rot(a1,normalize(o.xyz));B=rot(a1,vec3(1,0,0));C=rot(a1,vec3(0,1,0));U=p;float k=cos(a3.z),s=sin(a3.z);lp=a3.xy+mat2(k,s,-s,k)*p.xy/a3.w;X=vec4(a0.w,a2.w,a2.y,0);K=vec2(0);O=vec3(0);gl_Position=VP*vec4(P,1);}`;
/* a blade: the chevron of the mark, drawn between u0 and u1 of its centre line, r wide and h thick */
export const BLADE_VERT = VERT_HEAD + `void main(){M=a4;float pd=pxk*length(eye-a0.xyz);float r=a2.x,h=a2.y,/* once the gap between two blades is thinner than a dot it is closed: a solid side, not a woven one */far=a5.w>1.?smoothstep(.10,.30,pd/(a3.x*h)):0.,u0=a2.z,u1=a2.w,s=a3.x,m=u0+u1<0.?-1.:1.,k=clamp(min(-u0,u1)*5.,0.,1.),e=c.x<0.?-1.:1.,u=clamp(c.x,u0,u1);
 float an=mix(m*Q,c.y,k),na=mix(m*Q,o.x,k),cap=e<0.?smoothstep(.9,1.,-u0):smoothstep(.9,1.,u1),ic=step(.0005,c.w);
 h*=mix(1.,a5.w,far);float b=min(max(.014,2.3*pd/s),.30*min(h,r))*(1.-.9*far),rr=r-b+b*o.y;vec2 D=vec2(sin(an),cos(an)),t=vec2(cos(an),-sin(an)),d2=vec2(sin(na),cos(na)),t2=e*vec2(cos(na),-sin(na));
 float cz=max(c.z,-mix(1.,1.41421,k));vec2 p=vec2(H*u,-H*abs(u))*${ARM.toFixed(6)}+(cz*D+c.w*e*t*cap)*rr+t*cz*a5.x*sin(an)*1.41421*rr*(1.-cap)*step(.0001,max(abs(c.x-u),step(.5,abs(c.x))));
 vec2 nd=normalize(max(c.z,-1.)*d2+c.w*t2+1e-5);nd=normalize(mix(nd,t2,(1.-cap)*ic));vec3 l=vec3(p,o.w*(h-b)+b*o.z);
 P=a0.xyz+rot(a1,l*s);N=rot(a1,normalize(vec3(nd*o.y,o.z)));B=rot(a1,vec3(1,0,0));C=rot(a1,vec3(0,1,0));U=l;lp=p;X=vec4(a0.w,a3.y,a5.y,a5.z);K=vec2(min(1.,length(c.zw))*rr,o.z);O=vec3(a3.zw,r);
gl_Position=VP*vec4(P,1);}`;
const FRAG_HEAD = COMMON + `centroid in vec3 P,N;flat in vec3 B,C;centroid in vec2 lp;flat in vec4 M;flat in vec4 X;centroid in vec3 U;centroid in vec2 K;flat in vec3 O;out vec4 col;
vec3 lit(float i){return i<0.?WARM*-i:CY*i;}
`;
export const LIGHT_FRAG = FRAG_HEAD + `float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
void main(){vec3 V=normalize(eye-P),n=normalize(N);vec2 sc=gl_FragCoord.xy*frame.xy*2.-1.;float fog=1.-exp(-pow(length(eye-P)*look.y,2.)),s=(abs(lp.x)-lp.y)*.7071,I=M.y,al=1.;vec3 e;
  if(M.w>2.5){/* a person, for scale */vec2 q=U.xy/X.z;float ax=abs(q.x),d=min(length((q-vec2(0.,.83))*vec2(1.12,1.))-.125,cap(vec2(ax,q.y),vec2(.0,.52),vec2(.0,.06),.205-.05*smoothstep(.5,.0,q.y)));d=min(d,cap(vec2(ax,q.y),vec2(.085,.0),vec2(.10,-.96),.082));d=min(d,cap(vec2(ax,q.y),vec2(.215,.50),vec2(.265,-.06),.052));al=clamp(.5-d/max(fwidth(d),1e-4),0.,1.)*min(I,1.);if(al<=0.)discard;e=vec3(.004)+WARM*.42*smoothstep(-.022,-.0,d)*smoothstep(-.9,.9,q.y)*M.x;}
  else if(M.w>1.5){if(abs(lp.x)+lp.y>1.9)discard;/* the lit doorway stays under the slope of its arch */e=WARM*I*(.30+2.6*pow(smoothstep(1.75,-.1,P.y),2.))*exp(-lp.x*lp.x*.5);}
  else{float p=fract(s*.16-look.z*.16+X.x);e=lit(I)*(1.6+3.2*exp(-pow((p-.5)*7.,2.))*step(0.,M.x))*mix(1.,.10,smoothstep(.03,.36,abs(dot(n,V))));}
  col=vec4(put(mix(e,bg(sc),fog*.8),1.).rgb,al);}`;
/* nothing is discarded here, so the graphics card can skip every hidden surface */
export const BLADE_FRAG = FRAG_HEAD + LIGHTING + `void main(){vec3 V=normalize(eye-P),n=normalize(N);vec2 sc=gl_FragCoord.xy*frame.xy*2.-1.;float dist=length(eye-P),fog=1.-exp(-pow(dist*look.y,2.));
 float t=(lp.y+abs(lp.x))*.7071,s=(abs(lp.x)-lp.y)*.7071;
 float sil=X.y,gls=M.z,flank=1.-abs(K.y);
 /* bead-blasted titanium: a fine grain along each arm, gone before it can shimmer */
 vec3 A=B-C*clamp(lp.x/max(fwidth(lp.x),1e-4),-1.,1.);A=normalize(A-n*dot(A,n)+1e-4);vec3 W=cross(n,A);vec2 g=vec2(s,mix(t,U.z*1.3,step(abs(K.y),.5)));vec3 up1=normalize(B*sign(lp.x)+C);float px=fwidth(g.y),gr=(n2(g*vec2(1.6,80.)+X.x*91.)-.5)*(1.-smoothstep(.35,1.2,px*80.))
#ifndef LITE
 +(n2(g*vec2(.35,26.)+X.x*37.)-.5)*.27*(1.-smoothstep(.45,1.3,px*26.))
#endif
 ;gr*=1.-.8*flank;

#ifdef LITE
 float cl=n2(P.xy*.7+P.z*.31);
#else
 float cl=n2(P.xy*.7+P.z*.31)*.6+n2(P.zy*1.9+7.)*.4;
#endif
 float ro=mix(.20,.24,sil)+.12*cl+min(.8,length(fwidth(N))*.55);/* a turning edge blurs what it mirrors, so it never sparkles */n=normalize(n+W*gr*.05*(1.-gls));
 /* blades shade each other: deep between them, open at the edge */
 float rn=K.y>0.?O.x:O.y,occ=mix(1./(1.+5.*max(0.,max(O.x,O.y)-O.z)),min(1.,exp(-(rn-K.x)*16.)),abs(K.y));
 /* and so do the levels: the joint above and below is dark, so each level stands clear of the next */
 float side=dot(n,up1),joint=1.-flank*(X.z*smoothstep(.1,.8,side)+X.w*smoothstep(.1,.8,-side))*.80;
 joint*=1.-(1.-flank)*.50*(X.z*smoothstep(.30,.50,t)+X.w*smoothstep(.22,.50,-t));
 vec3 r=reflect(-V,n);r=normalize(r*17.+(P-vec3(0,4,0))*mix(vec3(.7,.40,.7),vec3(1.2,.6,1.),day));float f=pow(1.-clamp(dot(n,V),0.,1.),5.);
 vec3 F0=mix(mix(vec3(.180,.200,.222),vec3(.110,.128,.146),day)*(.9+.2*cl),vec3(.74,.785,.82),sil),F=F0+(vec3(1)-F0)*f*mix(.7,.45,day);
 float sd=max(dot(n,sun),0.),shv=clip>-90.?1.:shadow(P+n*.06,.0022,TAPS)*gobo(P);vec3 hv=normalize(sun+V);
 float ao=mix(.5,1.,smoothstep(0.,2.2,P.y-look.w))*mix(.09,1.,occ)*joint;
 vec3 c=env(r,ro)*F*smoothstep(.0,.14,dot(n,V))*mix(mix(.55,1.,shv),1.,.2)*ao;
 vec3 sc2=mix(vec3(1.05,1.22,1.38),vec3(1.4,1.8,2.2),day);c+=sc2*shv*sd*occ*joint*(mix(vec3(.018,.023,.029),vec3(.13,.16,.18),sil)+F*pow(max(dot(n,hv),0.),48.)*1.3);
 /* brushed metal: light runs across the grain in a soft band, and each arm catches it at its own angle */
 float th=dot(A,normalize(sun+normalize(V+(P-vec3(0,4,0))*vec3(.05,.09,.05)))),tk=dot(A,normalize(vec3(.35,.75,.2)+V));
 c+=F*(1.-gls)*occ*ao*(1.+gr*1.1)*(sc2*mix(.45,1.,shv)*pow(max(0.,1.-th*th),20.)*mix(.38,.13,day)+vec3(.55,.80,1.)*pow(max(0.,1.-tk*tk),9.)*.10);
 c+=mix(vec3(.0054,.0180,.0600),vec3(.0051,.0171,.0570),day)*(.5+.5*n.y)*ao;c*=1.+gr*.34*(1.-gls);
 /* a thin cold rim from behind, only where the metal turns away */
 c+=vec3(.42,.66,.90)*.40*pow(1.-clamp(dot(n,V),0.,1.),3.5)*smoothstep(.05,.8,dot(n,normalize(vec3(.75,.45,-.55))))*mix(.25,1.,occ)*(1.-gls)*(1.-.6*day);
 /* the joint lights the two faces it separates */
 float up=.53-t,lo=t+.53,eh=smoothstep(2.0,1.,s),el=smoothstep(.2,1.,s)*smoothstep(3.1,2.2,s);
 vec3 j=lit(M.y)*eh*(exp(-max(up,0.)*15.)*.46+exp(-max(up,0.)*4.)*.07)+lit(M.x)*el*(exp(-max(lo,0.)*15.)*.46+exp(-max(lo,0.)*4.)*.07);
 c+=j*(.85+gr)*(1.-gls)*(.7+sil)*mix(.35,1.,occ);
 if(gls>.02){float e=pow(max(0.,1.-abs(dot(n,V))),1.6),ed=smoothstep(.06,.0,O.z-K.x)*abs(K.y);float wv=.5+.5*sin(look.z*.7+X.x*6.283);vec3 gc=min(env(r,.06),vec3(1.6))*(.10+.8*f)+mix(vec3(.010,.052,.064),vec3(.030,.150,.200),day)*(.35+1.3*e)*(.8+.4*wv)+CY*.5*ed;float a=mix(.10,.72,max(e,ed*.7));c=mix(c,gc,gls);a=mix(1.,a,gls);c=mix(c,bg(sc),fog);col=put(c,a);return;}
 float mxc=max(c.r,max(c.g,c.b));c=c/(1.+max(0.,mxc-mix(.24,.55,day))*mix(2.3,1.6,day));c=mix(c,bg(sc),fog);if(!(dot(c,c)<1e6))c=bg(sc);col=put(c,1.);}`;
export const FLOOR_VERT = COMMON + `layout(location=0)in vec2 c;out vec3 P;void main(){P=vec3(c.x*160.,look.w,c.y*160.);gl_Position=VP*vec4(P,1);}`;
export const FLOOR_FRAG = COMMON + LIGHTING + `in vec3 P;out vec4 col;uniform sampler2D refl;uniform vec4 foot[4];/* x, z, half depth, presence */void main(){vec2 uv=gl_FragCoord.xy*frame.xy,sc=uv*2.-1.;float dist=length(eye-P);vec3 V=(eye-P)/dist;float f=pow(clamp(1.-V.y,0.,1.),4.);

#ifdef LITE
 float g=n2(P.xz*1.6);vec2 jt=vec2(0);
#else
 float g=n2(P.xz*.9)*.6+n2(P.xz*3.7)*.4;vec2 jt=(vec2(n2(P.xz*5.),n2(P.zx*5.+9.))-.5)*.0022;
#endif
 vec3 r=take(textureLod(refl,uv+jt,1.3+g).rgb)*.66+take(textureLod(refl,uv+jt*3.,3.2).rgb)*.34;
 /* light falls in a pool round each building, and its two feet press a dark line into the floor */
 float pool=0.,touch=0.;for(int i=0;i<4;i++){vec4 w=foot[i];if(w.w<.01)continue;vec2 q=P.xz-w.xy;pool+=w.w*exp(-dot(q,q)*.0075);
  float z=max(0.,abs(q.y)-w.z),leg=length(vec2(max(0.,abs(abs(q.x)-1.625)-.12),z)),in1=length(vec2(max(0.,abs(q.x)-1.5),z));touch=max(touch,w.w*max(.90*exp(-leg*2.6),.55*exp(-in1*1.3)));}
 pool=min(pool,1.);float shv=day<.01&&pool<.02?1.:shadow(P,mix(.0045,.011,day),TAPS*2)*gobo(P);
 /* large stone slabs, jointed like the logo: at 45 degrees */
 vec2 q=mat2(.7071,-.7071,.7071,.7071)*P.xz/4.25;vec2 e=abs(fract(q)-.5);float w=fwidth(q.x)+fwidth(q.y),jn=(1.-smoothstep(.0,.006+w,.5-max(e.x,e.y)))*(1.-smoothstep(.03,.16,w));
 vec3 n=vec3(.0023,.0077,.0255)*(1.+g)+pool*vec3(.0061,.0203,.0675)*(.9+.2*g)*mix(.06,1.,shv)+r*(.28+.45*f)*(.8+.2*g);n*=(1.-touch)*(1.-.30*jn);
 vec3 d=mix(vec3(.0070,.0234,.0780),vec3(.0157,.0522,.1740),shv)*(.94+.05*g);d+=r*(.10+.30*f);d*=(1.-.10*jn)*(1.-.8*touch);
 float fog=1.-exp(-pow(dist*look.y*1.15,2.));col=put(mix(mix(n,d,day),bg(sc),max(fog,smoothstep(60.,130.,length(P.xz)))),1.);}`;
export const QUAD_VERT = COMMON + `layout(location=0)in vec2 c;out vec2 u;uniform vec4 rect;uniform vec4 org;uniform float mode;void main(){u=c*.5+.5;if(mode<.5)gl_Position=vec4(c,.9999,1);else if(mode<1.5)gl_Position=vec4(rect.xy+c*rect.zw,.9998,1);else gl_Position=VP*vec4(org.xyz+vec3(c.x*rect.z,(c.y*.5+.5)*2.*rect.w,0),1);}`;
export const BACKDROP_FRAG = COMMON + `in vec2 u;out vec4 col;void main(){col=put(bg(u*2.-1.),1.);}`;
export const WORD_FRAG = COMMON + `in vec2 u;out vec4 col;uniform sampler2D tx;uniform float al,mode;void main(){float a=texture(tx,u).a*al;vec3 c=vec3(.74,.79,.83);if(mode>1.5){c*=mix(.45,1.1,u.y);}col=put(c,a);}`;
export const POST_VERT = `#version 300 es
layout(location=0)in vec2 c;out vec2 u;void main(){u=c*.5+.5;gl_Position=vec4(c,0,1);}`;
const POST_HEAD = `#version 300 es
precision highp float;in vec2 u;out vec4 col;uniform sampler2D a,b;uniform vec4 k;
vec3 take(vec3 c){c*=c;return c/max(.004,1.-max(c.r,max(c.g,c.b)));}
vec3 at(vec2 p){vec3 c=texture(a,p).rgb;return k.z>0.?take(c):c;}`;
export const DOWN_FRAG = POST_HEAD + `void main(){vec2 p=k.xy;vec3 c=(at(u-p)+at(u+p*vec2(1,-1))+at(u+p*vec2(-1,1))+at(u+p))*.25;if(k.z>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(k.z,k.z*2.4,m);c=min(c,vec3(6.));}if(!(dot(c,c)<1e6))c=vec3(0);col=vec4(c,1);}`;
export const UP_FRAG = POST_HEAD + `void main(){vec2 p=k.xy;vec3 c=vec3(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(a,u+p*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.);col=vec4(c/16.*k.z,1);}`;
export const FINISH_FRAG = POST_HEAD + `void main(){vec3 c=take(texture(a,u).rgb)+texture(b,u).rgb*k.x;vec2 d=u-.5;c*=1.-dot(d,d)*mix(.55,.45,k.y);c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(c,vec3(1./2.2));float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+k.z,vec2(.06711056,.00583715))))-.5;col=vec4(c+g*.0045,1);}`;/* half a step of noise: enough to stop banding, too little to see */

/** Depth only, for the shadow map. */
export const SHADOW_FRAG = `#version 300 es
precision highp float;void main(){}`;
