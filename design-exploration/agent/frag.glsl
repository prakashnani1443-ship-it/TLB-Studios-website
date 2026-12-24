#version 300 es
precision highp float;
uniform vec2 R; uniform float K; uniform float ZM,PART,YAW,FACE; out vec4 O;
#define sat(x) clamp(x,0.,1.)
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=sat(dot(q,d)/dot(d,d));return length(q-d*h)-mix(r,s,h);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
float chv(vec2 p,float w){p.x=abs(p.x);return seg(p,vec2(0),vec2(w,-w*.92));}
float logo(vec2 p,float w){return min(chv(p,w),chv(p+vec2(0,w*.95),w))-w*.27;}
float ext(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 1 light shell 2 dark glass 3 navy metal 4 cyan light 5 skin 6 eye 7 cloth 8 orange 9 floor
vec3 hd(vec3 p){p-=vec3(0,1.17,0);p.xz*=rot(YAW);p.xy*=rot(-YAW*.22);return p;}
vec2 map(vec3 p){
 vec2 d=PART>.5?vec2(9.):vec2(p.y+.36,9.);vec3 h=hd(p);vec3 a=vec3(abs(h.x),h.yz);
 if(K<.5){
  float s=rbox(h,vec3(.53,.42,.40),.36);
  float win=rr(h.xy-vec2(0,-.02),vec2(.41,.285),.23);
  float groove=abs(win)-.012;
  float shell=smax(s,-max(win,-h.z),.03);
  d=U(d,vec2(shell,1.));
  d=U(d,vec2(smax(s+.012,max(win+.014,-h.z),.02),2.));
  float e=length(vec2(length(a.yz),0.))-.15;d=U(d,vec2(ext(length(a.yz)-.15,a.x-.55,.055,.03),3.));
  d=U(d,vec2(length(vec2(length(a.yz)-.095,a.x-.606))-.012,4.));
  d=U(d,vec2(ext(logo(h.xy-vec2(0,.60),.105),h.z,.05,.02),3.));
  float b=ell(p-vec3(0,.34,0),vec3(.33,.39,.29));b=smax(b,p.y-.62,.06);
  d=U(d,vec2(b,1.));d=U(d,vec2(length(vec2(length(p.xz)-.17,p.y-.655))-.045,3.));
  d=U(d,vec2(cap(p,vec3(.33,.50,.02),vec3(.56,.62,.16),.075,.062),1.));d=U(d,vec2(cap(p,vec3(.56,.62,.16),vec3(.66,.86,.24),.062,.085),1.));
  d=U(d,vec2(cap(p,vec3(-.33,.50,.02),vec3(-.50,.22,.12),.075,.082),1.));
 }else if(K<1.5){
  if(PART<.5||PART>2.5){float f=max(abs(h.x)*.68+h.y*.74-.30,-h.y-.36);f=smax(f,abs(h.x)-.40,.12);
  d=U(d,vec2(ext(f,h.z-.03,.27,.07),2.));
  for(int i=0;i<4;i++){float n=float(i);float z=h.z-.235+n*.155;float r=chv(h.xy-vec2(0,.50+.012*n),.44)-.115;d=U(d,vec2(ext(r,z,.066,.035),3.));}
  d=U(d,vec2(ext(chv(h.xy-vec2(0,.50),.42)-.05,h.z+.0,.28,.01),4.));}
  if(PART<1.5){for(int i=0;i<3;i++){float n=float(i);float w=.27-.045*n;vec2 q=p.xy-vec2(0,.66-.215*n);d=U(d,vec2(ext(chv(q,w)-.095,p.z,.2-.03*n,.045),3.));d=U(d,vec2(ext(chv(q+vec2(0,.11),w*.8)-.03,p.z,.15-.03*n,.01),4.));}
  d=U(d,vec2(cap(p,vec3(-.38,.44,.02),vec3(-.52,.18,.12),.06,.075),3.));}
  if(PART<.5||(PART>1.5&&PART<2.5)){d=U(d,vec2(cap(p,vec3(.38,.44,.02),vec3(.60,.52,.16),.06,.05),3.));d=U(d,vec2(cap(p,vec3(.60,.52,.16),vec3(.70,.76,.22),.05,.075),3.));}
 }else{
  float s=ell(h,vec3(.445,.43,.41));s=smin(s,ell(h-vec3(0,-.16,.07),vec3(.34,.25,.31)),.12);
  vec3 e=a-vec3(.168,-.015,.335);float eye=ell(e,vec3(.118,.142,.085));
  s=smax(s,-(eye-.004),.012);s=smin(s,length(h-vec3(0,-.125,.425))-.026,.05);
  float lid=max(ell(e,vec3(.128,.151,.094)),-(e.y-.118+e.x*.06));s=smin(s,lid,.012);
  float mo=length(vec2(length(h.xy-vec2(0,-.135))-.115,h.z-.40));if(h.y<-.205)s=smax(s,-(mo-.011),.02);
  d=U(d,vec2(s,5.));d=U(d,vec2(eye,6.));
  float br=length(vec3(a.x-.17,(a.y-.205+pow(abs(a.x-.17),2.)*2.2)*1.5,0.))-.0;
  d=U(d,vec2(cap(a,vec3(.10,.192,.385),vec3(.235,.178,.325),.016,.011),3.));
  float ho=ell(h-vec3(0,.02,-.045),vec3(.535,.535,.49));float op=length((h.xy-vec2(0,-.045))/vec2(.40,.41))-1.;
  ho=smax(abs(ho+.03)-.03,-max(op*.38,-h.z+.0),.05);d=U(d,vec2(ho,7.));
  d=U(d,vec2(length(vec2(op*.40-.012,h.z-.30+dot(h.xy,h.xy)*.62))-.020,4.));
  vec3 g=h-vec3(0,.52,.17);g.yz*=rot(-.95);d=U(d,vec2(ext(logo(g.xy,.075),g.z,.035,.012),1.));
  float b=ell(p-vec3(0,.30,0),vec3(.33,.42,.27));b=smin(b,ell(p-vec3(0,.02,0),vec3(.31,.17,.26)),.12);d=U(d,vec2(b,7.));
  d=U(d,vec2(length(vec2(length((p.xz)/vec2(1.,.9))-.245,p.y-.655))-.062,7.));
  float ar=smin(cap(p,vec3(.27,.50,.02),vec3(.52,.56,.16),.095,.08),cap(p,vec3(.52,.56,.16),vec3(.62,.80,.24),.08,.085),.03);d=U(d,vec2(ar,7.));
  d=U(d,vec2(ell(p-vec3(.645,.90,.26),vec3(.072,.09,.06)),5.));d=U(d,vec2(cap(p,vec3(.60,.87,.27),vec3(.565,.93,.29),.026,.022),5.));
  d=U(d,vec2(cap(p,vec3(-.27,.50,.02),vec3(-.44,.18,.14),.095,.09),7.));d=U(d,vec2(ell(p-vec3(-.465,.10,.17),vec3(.07,.085,.065)),5.));
 }
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0007,-.0007);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec2 march(vec3 o,vec3 r,float T){float t=.0;for(int i=0;i<150;i++){vec2 d=map(o+r*t);if(d.x<.0004*(1.+t))return vec2(t,d.y);t+=d.x*.72;if(t>T)break;}return vec2(-1);}
float box(vec3 r,vec3 d,float w,float s){return smoothstep(w-s,w+s,dot(r,normalize(d)));}
vec3 env(vec3 r,float s){vec3 c=mix(vec3(.012,.03,.09),vec3(.035,.10,.32),smoothstep(-.4,.7,r.y));
 c+=vec3(1.,.98,.95)*2.6*box(r,vec3(-.7,.75,.65),.88,.03+s);c+=vec3(.7,.85,1.)*1.1*box(r,vec3(.2,1.,.1),.86,.05+s);
 c+=vec3(.0,.62,.78)*2.2*box(r,vec3(1.,.15,-.35),.80,.06+s);c+=vec3(1.,.36,.10)*1.3*box(r,vec3(-1.,-.05,-.5),.86,.06+s);return c;}
float sh(vec3 o,vec3 l){float k=1.,t=.03;for(int i=0;i<28;i++){float d=map(o+l*t).x;k=min(k,7.*d/t);t+=clamp(d,.02,.15);if(k<.01||t>2.4)break;}return sat(k);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<6;i++){float h=.035*float(i);a+=(h-map(p+n*h).x)*w;w*=.72;}return sat(1.-2.6*a);}
// faces: 0 smile, 1 blink, 2 and 3 talking, 4 glad, with eyes like the logo
float eyes(vec2 q,out float m){vec2 a=vec2(abs(q.x)-.165,q.y-.03);float e=rr(a,vec2(.052,.088),.052);if(FACE>.5&&FACE<1.5)e=rr(a+vec2(0,.02),vec2(.062,.014),.014);if(FACE>3.5)e=chv(a-vec2(0,.045),.062)-.021;
 float s=abs(length(q-vec2(0,-.055))-.085)-.012;s=max(s,q.y+.105);if(FACE>1.5&&FACE<2.5)s=ell(vec3(q-vec2(0,-.140),0.),vec3(.036,.030,1.));if(FACE>2.5)s=max(length((q-vec2(0,-.118))*vec2(1.,1.12))-.066,q.y+.118);m=min(e,s);return m;}
vec3 bgc(vec3 r){vec2 q=r.xy;float g=exp(-dot(q-vec2(.0,.02),q-vec2(0,.02))*9.);return mix(vec3(.0016,.005,.017),vec3(.008,.040,.165),g);}
vec3 shade(vec3 p,vec3 r,float id,bool deep){
 vec3 n=nor(p),l=normalize(vec3(-.6,.85,.7)),h=hd(p);float A=ao(p,n),S=sh(p+n*.004,l),D=sat(dot(n,l)),F=pow(1.-sat(dot(n,-r)),5.);vec3 q=reflect(r,n);
 vec3 amb=mix(vec3(.02,.05,.14),vec3(.13,.23,.48),n.y*.5+.5);vec3 rim=vec3(0.,.62,.80)*pow(sat(dot(n,normalize(vec3(.9,.25,-.55)))),2.)*1.1+vec3(1.,.32,.08)*pow(sat(dot(n,normalize(vec3(-.9,0.,-.6)))),2.)*.5;
 vec3 key=vec3(1.,.97,.92)*2.1*D*S;float m;
 if(id<1.5){vec3 c=vec3(.70,.78,.88);if(K<.5&&p.y<.62&&p.z>.0&&abs(p.x)<.25){float g=logo(p.xy-vec2(0,.47),.085);c=mix(c,vec3(.05,.10,.2),1.-smoothstep(.012,.016,g));vec3 o=c*(key+amb+rim)*A*.55+env(q,.22)*(.05+.6*F)*A;return o+vec3(0.,.70,.90)*1.9*(1.-smoothstep(-.004,.002,g))+vec3(0.,.4,.55)*.35*exp(-max(g,0.)*26.);}
  return c*(key+amb+rim)*A*.55+env(q,.16)*(.06+.7*F)*mix(.4,1.,S)*A;}
 if(id<2.5){vec3 o=vec3(.004,.010,.026)*(key+amb)+env(q,.02)*(.045+.75*F)*A;vec2 u=K<.5?h.xy:(h.xy-vec2(YAW*.10,-.06))*1.08;if(h.z>.05){eyes(u,m);float ln=.86+.14*smoothstep(-.3,.3,sin(h.y*520.));o+=vec3(.10,.86,1.)*2.3*ln*(1.-smoothstep(-.004,.003,m))+vec3(0.,.42,.60)*.55*exp(-max(m,0.)*24.);}return o;}
 if(id<3.5){vec3 c=vec3(.23,.31,.44);float b=K>1.5?.0:1.;return c*(key*.32+amb*.7+rim*.8)*A*.7+env(q,.07)*mix(vec3(.36,.46,.62),vec3(1),F)*.55*mix(.35,1.,S)*A*(.3+.7*b);}
 if(id<4.5)return vec3(.03,.78,.95)*1.7+.25*env(q,.1);
 if(id<5.5){vec3 c=vec3(.56,.74,.90);vec2 ck=(vec2(abs(h.x),h.y)-vec2(.255,-.155))*vec2(1.,1.3);if(h.z>.1&&p.y>.7&&abs(p.x)<.45)c=mix(c,vec3(.95,.50,.46),.42*exp(-dot(ck,ck)*170.));
  if(h.y<-.19&&h.z>.2){float mo=abs(length(h.xy-vec2(0,-.135))-.115);c=mix(c,vec3(.10,.10,.22),(1.-smoothstep(.006,.013,mo))*smoothstep(-.200,-.212,h.y));}
  float w=sat(dot(n,l)*.62+.38);vec3 o=c*(vec3(1.,.96,.93)*1.75*w*mix(.42,1.,S)+amb*1.15+rim*.8)*A*.62;o+=c*vec3(.05,.20,.32)*pow(1.-sat(dot(n,-r)),2.4)*.9;return o+env(q,.3)*(.035+.35*F)*A;}
 if(id<6.5){vec2 e=vec2(h.x-sign(h.x)*.168,h.y+.015)-vec2(-.012,.004);float d=length(e*vec2(1.,.92)),an=atan(e.y,e.x);vec3 c=vec3(.88,.93,.97);
  float fi=.5+.5*sin(an*34.+sin(an*11.)*3.);vec3 ir=mix(vec3(0.,.16,.34),vec3(.02,.74,.92),smoothstep(.095,.036,d)*(.55+.45*fi)+.25*smoothstep(.03,-.07,e.y));ir*=smoothstep(.094,.080,d)*.85+.15;
  c=mix(c,ir,1.-smoothstep(.088,.092,d));c=mix(c,vec3(.003,.008,.02),1.-smoothstep(.040,.045,d));
  vec3 o=c*(vec3(1.35)*(D*.6+.4)+amb)*mix(.45,1.,A)*.72;o+=env(q,.015)*(.05+.6*F);o+=vec3(1.7)*(1.-smoothstep(.015,.020,length(e-vec2(-.030,.040))))+vec3(.8)*(1.-smoothstep(.007,.011,length(e-vec2(.030,-.036))));return o;}
 if(id<7.5){vec3 c=vec3(.026,.062,.165);float k=0.;if(p.y<.66&&p.z>0.){float g=logo(p.xy-vec2(-.0,.44),.075);k=1.-smoothstep(-.004,.002,g);c*=1.-.45*(1.-smoothstep(.004,.008,abs(p.x)))*step(p.y,.30);}
  float we=sin(p.x*330.)*sin(p.y*330.)*.06;vec3 o=c*(1.+we)*(key*.9+amb*1.6+rim*1.3)*A;o+=vec3(.10,.22,.50)*pow(1.-sat(dot(n,-r)),3.)*.55*A;return o+vec3(.02,.72,.90)*1.7*k;}
 vec3 c=vec3(.006,.018,.060);return c*(key*.6+amb*2.)*mix(.25,1.,A);}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 o=vec3(.35,.86,4.6),t=vec3(.05,.70,0);vec3 f=normalize(t-o),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f);vec3 r=normalize(f*ZM+x*u.x+y*u.y);
 vec3 vb=vec3(dot(r,x),dot(r,y),0.);vec3 bg=bgc(vb*3.2/ZM*ZM*.72);vec3 c=bg;vec2 h=march(o,r,PART>.5?8.:14.);
 if(h.x>0.){vec3 p=o+r*h.x;c=shade(p,r,h.y,true);if(h.y>8.5){vec3 q=reflect(r,vec3(0,1,0));q=normalize(q+vec3(sin(p.x*90.),0.,sin(p.z*70.))*.004);vec2 g=march(p+vec3(0,.003,0),q,5.);if(g.x>0.)c+=shade(p+q*g.x,q,g.y,false)*.30*exp(-g.x*.9);c+=vec3(0.,.16,.24)*exp(-dot(p.xz,p.xz)*5.);c=mix(bg,c,exp(-max(length(p.xz)-.5,0.)*.75));}}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float al=PART>.5&&h.x<0.?0.:1.;O=vec4(pow(sat(c),vec3(1./2.2))*al,al);}
