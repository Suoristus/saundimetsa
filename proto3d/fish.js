// Metsälammen kalastus ja pilkkiminen 3D:nä. Säännöt, ajoitus ja saalis lasketaan pelissä (js/siwa.js, swFS).
// Tämä piirtää saman tilan: heitto, koho, tärppi, väsytys ja saalis. Vuodenaika vaihtaa taivaan, metsän ja jään.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,shared} from './astra-kit.js';
import {blend,tone} from './puppet.js';
import {critters} from './critters.js';
import {makeHero} from './hero.js';
import {puff} from './trip.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b),fr=x=>x-floor(x);
export const KINDS=['ahven','lahna','hauki','sarki','kiiski']; // sama järjestys kuin SW_FISH
const VW=800,VH=520,DECK=.42;
// Vuodenajat: kevätaamu, kesäyön rusko, syyshämärä ja revontulien talviyö
export const LOOK=[
 {top:0x4aa6d0,mid:0x9ad8dc,hor:0xffe2bc,sun:[-.62,.20,.75],sunC:0xfff0b8,disc:.055,wood:0x2f6a5c,deep:0x174f5c,shal:0x5aa89a,star:0,aur:0,fog:[16,58],sky:0xd8f4ff,ground:0x5a7a4a,hemi:1.7,key:0xffe8c0,power:2.1,leaf:[0x8fce5a,0x74ba4c,0xa8dc6a],pine:[0x2f7a4a,0x286a44,0x3a8a52],moss:[0x6aa84a,0x5a9844,0x7cb854],bug:0xf8ffc0},
 {top:0x3b4aa0,mid:0xe0709c,hor:0xffc26a,sun:[-.30,.085,.95],sunC:0xffb85a,disc:.075,wood:0x3a3560,deep:0x1c2c5c,shal:0x6a5a86,star:.25,aur:0,fog:[17,60],sky:0xffc8d8,ground:0x4a5a58,hemi:1.45,key:0xffb070,power:2.3,leaf:[0x6aa84a,0x5a9844,0x88b850],pine:[0x25604c,0x1f5244,0x2e6e50],moss:[0x5a8e48,0x4c7e42,0x6a9c4e],bug:0xfff07a},
 {top:0x18204e,mid:0x5c4688,hor:0xf4965a,sun:[.36,.34,.86],sunC:0xffeec0,disc:.080,wood:0x2c2850,deep:0x141f46,shal:0x54487a,star:.75,aur:0,fog:[15,54],sky:0xc8b8f0,ground:0x5a4638,hemi:1.35,key:0xffd2a0,power:1.9,leaf:[0xf08a2a,0xe85a2a,0xf8bc3a],pine:[0x23544a,0x1d483f,0x2c6050],moss:[0x9a7a3a,0x86703a,0xac8a40],bug:0xffb24a},
 {top:0x060c28,mid:0x12305c,hor:0x4a86ac,sun:[.42,.46,.78],sunC:0xe8f4ff,disc:.060,wood:0x16304c,deep:0x0c2440,shal:0x3a6a8a,star:1,aur:1,fog:[17,62],sky:0xb8dcff,ground:0x5a7898,hemi:1.55,key:0xcfe6ff,power:1.7,leaf:[0xe8f2fa,0xd8e8f4,0xf4faff],pine:[0x24505a,0x1e4650,0x2c5c64],moss:[0xe8f2fa,0xdceaf6,0xf6fbff],bug:0xffffff}];

// Lammen muoto: alle 1 on vettä. Sama kaava on veden varjostimessa.
export const shore=(x,z)=>{const X=x+.5,Z=z-10.5,a=Math.atan2(Z,X);return hypot(X/13,Z/11.5)/(1+.06*sin(3*a+1)+.04*sin(5*a))};
const rim=(a,e)=>{const k=e*(1+.06*sin(3*a+1)+.04*sin(5*a)),c=cos(a)/13,s=sin(a)/11.5,r=k/hypot(c,s);return[-.5+cos(a)*r,10.5+sin(a)*r]};

export const COMMON=`uniform float t,aur,star,disc;uniform vec3 top,mid,hor,sunD,sunC,wood;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .55*ns(p)+.28*ns(p*2.1+7.)+.17*ns(p*4.3+3.);}
vec3 heaven(vec3 v){float y=max(v.y,0.);vec2 q=vec2(atan(v.x,v.z),v.y*1.3);vec3 c=mix(hor,mid,smoothstep(0.,.27,y));c=mix(c,top,smoothstep(.18,.72,y));
 vec2 s=q*46.,i=floor(s);float r=h2(i);if(r>.93)c+=star*smoothstep(.05,.35,y)*smoothstep(.16,.0,length(fract(s)-.5-.3*(vec2(h2(i+3.),h2(i+9.))-.5)))*(.5+.5*sin(t*2.+r*90.));
 for(int k=0;k<3;k++){float K=float(k),x=q.x*(1.5+K*.35)+K*2.1,b=.20+.11*K+.08*sin(x*2.3+t*.13+K)+.04*sin(x*5.1-t*.21),d=v.y-b,ray=.45+.55*ns(vec2(x*15.+sin(t*.2+K)*.8,K*9.+t*.1));c+=aur*mix(vec3(.2,.95,.5),vec3(.7,.28,.9),clamp(d*3.6,0.,1.))*smoothstep(0.,.018,d)*exp(-max(d,0.)*(5.-K))*ray*(.72-.14*K);}
 float f=fbm(vec2(q.x*2.6+t*.006,v.y*10.));c=mix(c,mix(hor,vec3(1.),.25),smoothstep(.54,.74,f)*smoothstep(.03,.14,y)*smoothstep(.55,.22,y)*.5*(1.-aur));
 float a=acos(clamp(dot(v,sunD),-1.,1.));c+=sunC*(.34*exp(-a*9.)+.14*exp(-a*2.4));return mix(c,mix(sunC,vec3(1.),.25)*(.94+.06*ns(q*30.)),smoothstep(disc,disc*.93,a));}
float ridge(float a,float n,float s){float x=a*n,i=floor(x),f=abs(fract(x)-.5)*2.;return (.55+.45*h2(vec2(i,s)))*(1.-f*.85);}
vec3 far(vec3 v){vec3 c=heaven(v);float a=atan(v.x,v.z);float A=.105+.045*fbm(vec2(a*2.+4.,1.))+.035*ridge(a,26.,1.),B=.065+.05*fbm(vec2(a*3.,5.))+.045*ridge(a,17.,2.);
 c=mix(c,mix(wood,hor,.42),smoothstep(A+.004,A-.004,v.y));return mix(c,mix(wood,hor,.14),smoothstep(B+.004,B-.004,v.y));}
`;
export const raw=h=>new T.Color().setHex(h,T.LinearSRGBColorSpace); // varjostimien värit ovat näyttöväreinä, koska jälkikäsittelyä ei ole
const RN=6;
function waters(L,win,hole){
 const sun=new T.Vector3(...L.sun).normalize(),u={t:{value:0},aur:{value:L.aur},star:{value:L.star},disc:{value:L.disc},top:{value:raw(L.top)},mid:{value:raw(L.mid)},hor:{value:raw(L.hor)},sunD:{value:sun},sunC:{value:raw(L.sunC)},wood:{value:raw(L.wood)},
  deep:{value:raw(L.deep)},shal:{value:raw(L.shal)},eye:{value:new T.Vector3()},ring:{value:Array.from({length:RN},()=>new T.Vector4(0,0,99,1))},fishy:{value:new T.Vector4(0,0,0,0)},hole:{value:new T.Vector3(...hole)}};
 const dome=new T.Mesh(new T.SphereGeometry(70,40,24),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:COMMON+'varying vec3 d;void main(){gl_FragColor=vec4(far(normalize(d)),1.);}'}));dome.renderOrder=-10;dome.frustumCulled=false;
 const sea=new T.Mesh(new T.PlaneGeometry(36,32).rotateX(-PI/2).translate(-.5,0,10.5),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:COMMON+`varying vec3 p;uniform vec3 deep,shal,eye,hole;uniform vec4 ring[${RN}],fishy;
  float edge(vec2 q){vec2 k=q-vec2(-.5,10.5);float a=atan(k.y,k.x);return length(k/vec2(13.,11.5))/(1.+.06*sin(3.*a+1.)+.04*sin(5.*a));}
  void main(){vec2 q=p.xz;float e=edge(q),foam=0.;vec2 n=vec2(ns(q*1.2+vec2(t*.25,t*.12))-.5,ns(q*1.2+vec2(9.-t*.2,t*.22))-.5)*.085+vec2(ns(q*4.+t*.5)-.5,ns(q*4.+5.-t*.45)-.5)*.045;
   n*=mix(1.,.38,smoothstep(5.,15.,length(p-eye)));
   for(int i=0;i<${RN};i++){float w=ring[i].z;if(w<2.6){vec2 o=q-ring[i].xy;float d=length(o),r=w*1.25*ring[i].w,k=exp(-w*1.5)*smoothstep(0.,.1,w),b=smoothstep(.10,.0,abs(d-r))+.6*smoothstep(.08,.0,abs(d-r*.55));n+=o/(d+.01)*b*k*.4;foam+=b*k;}}
   vec3 v=normalize(p-eye),N=normalize(vec3(n.x,1.,n.y)),r=reflect(v,N);r.y=abs(r.y)+.004;float f=.12+.88*pow(1.-max(dot(-v,N),0.),2.6);
   vec3 mirror=far(r),c;vec2 o=q-fishy.xy;float ca=cos(fishy.z),sa=sin(fishy.z);o=vec2(o.x*ca-o.y*sa,o.x*sa+o.y*ca);float L=abs(fishy.w),body=length(o/vec2(.20*L+.02*sin(o.y*9.-t*9.),.62*L)),shade=fishy.w==0.?0.:smoothstep(1.,.55,body);
   ${win?`float d=length(q-hole.xy);vec3 ice=mix(vec3(.56,.74,.88),vec3(.86,.94,.99),fbm(q*.42));float g=abs(fbm(q*.55+3.)-.5),g2=abs(fbm(q*1.1+11.)-.5);ice=mix(ice,vec3(.40,.62,.80),smoothstep(.012,.0,g)*.7+smoothstep(.010,.0,g2)*.35);
   ice=mix(ice,mirror,.30);ice=mix(ice,vec3(.95,.98,1.),smoothstep(.50,.68,fbm(q*.30+vec2(2.,8.))));vec3 dark=mix(deep*.7,mirror,f*.55)+foam*.35;dark=mix(dark,deep*.2,shade*.8);c=mix(dark,ice,smoothstep(hole.z-.02,hole.z+.02,d));c=mix(c,vec3(1.),smoothstep(.20,.0,abs(d-hole.z-.10))*.7);e=0.;`
   :`c=mix(mix(deep,shal,smoothstep(.70,1.02,e)),mirror,min(1.,f+.18));c=mix(c,deep*.45,shade*.62);c+=sunC*smoothstep(.72,.9,ns(q*vec2(9.,5.)+vec2(t*.7,-t*.4)))*exp(-abs(atan(v.x,v.z)-atan(sunD.x,sunD.z))*9.)*.55;
   c=mix(c,mix(hor,vec3(1.),.6),clamp(foam*.55,0.,.8));float w=abs(e-.975+.012*sin(t*.9+q.x*1.7)+.010*sin(q.y*2.3-t*.7));c=mix(c,vec3(1.),smoothstep(.013,.004,w)*.5);`}
   gl_FragColor=vec4(mix(c,hor,smoothstep(14.,40.,length(p-eye))*.35),1.);}`}));sea.frustumCulled=false;
 return{u,dome,sea};
}

// ---- metsä ja ranta
function woods(s,L,season,high){
 const q=seeded(97),win=season===3,P=L.pine,V=L.leaf;
 const land=(x,z,e)=>-.10+.42*ease(e,1,1.12)+1.5*ease(e,1.25,2.2)+.10*sin(x*1.3+z*.7);
 s.p.sheet(high?84:60,9,(u,v)=>{const a=u*TAU,e=.985+1.75*v*v+.06*v,[x,z]=rim(a,e);return[x,land(x,z,e),z]},(u,v)=>v<.10?blend(win?0xc8dcec:0x7a6a4a,L.moss[0],v*8):L.moss[floor(q()*3)]);
 const spruce=(x,y,z,h,i)=>{const c=P[i%3];s.p.beam(0x5a4238,[x,y-.3,z],[x,y+h*.4,z],h*.035,.7,6);for(let j=0;j<5;j++){const r=h*(.235-.040*j),yy=y+h*(.17+.165*j);s.p.put(geo.cyl(.10,7),(X,Y)=>tone(c,.86+.07*j+.10*fr(X*7+Y*3)),x,yy+h*.10,z,[r,h*.25,r],.03*sin(i+j),i+j*.7);if(win)s.p.put(geo.cyl(.12,7),V[j%3],x,yy+h*.135,z,[r*.80,h*.19,r*.80],.03*sin(i+j),i+j*.7+.2)}};
 const birch=(x,y,z,h,i)=>{const l=.12*h*sin(i*3);s.p.beam(0xf0ece4,[x,y-.3,z],[x+l,y+h*.92,z],h*.030,.45,7);for(let j=0;j<6;j++)s.p.box(0x3a3440,x+l*(.12+.13*j),y+h*(.10+.12*j),z-h*.024,h*.035,h*.012,h*.01);
  if(win)for(let j=0;j<7;j++){const a=j*2.4,b=h*(.45+.07*j);s.p.beam(0xd8d4d8,[x+l*b/h,y+b,z],[x+l*b/h+cos(a)*h*.20,y+b+h*.16,z+sin(a)*h*.20],h*.010,.4,4)}
  else for(let j=0;j<6;j++){const a=j*2.4,R=h*(.15+.02*(j%3));s.p.put(geo.ball(1),(X,Y,Z)=>tone(V[(i+j)%3],.88+.2*fr(X*5+Y*7+Z*3)),x+l*.8+cos(a)*h*.12,y+h*(.62+.075*j),z+sin(a)*h*.12,[R,R*.82,R],a,a)}};
 const spots=[];for(let i=0;i<4000&&spots.length<(high?150:100);i++){const a=q()*TAU,e=1.07+1.0*q()**1.4,[x,z]=rim(a,e);if(z<4&&abs(x)<8.5||z<-4||hypot(x-8.4,z-17)<2.6||hypot(x+9.6,z-15.2)<2.2||spots.some(p=>hypot(p[0]-x,p[1]-z)<.95+.35*(e-1)))continue;spots.push([x,z,e]);const y=land(x,z,e),h=3.0+2.6*q()+2.2*(e-1);(q()<(e<1.25?.34:.14)?birch:spruce)(x,y,z,h,i)}
 // Kivet, sienet, kannot ja kaislat
 for(let i=0;i<26;i++){const a=q()*TAU,[x,z]=rim(a,.985+.05*q());if(z<3&&abs(x)<3)continue;const r=.18+.36*q();s.p.put(geo.ball(1),(X,Y)=>Y>r*.35?L.moss[i%3]:[0x7a7686,0x6a6678,0x8a8694][i%3],x,.02,z,[r*1.3,r*.8,r],q()*3,q()*3)}
 for(let i=0;i<16;i++){const a=q()*TAU,[x,z]=rim(a,1.05+.08*q());if(z<2.5)continue;const y=land(x,z,1.08)+.02,h=.22+.25*q();s.p.beam(0xf4e8d0,[x,y-.1,z],[x,y+h,z],h*.18,.8,6);(i%3?s.p:s.u).put(geo.dome(8),win?0xf4faff:[0xe0402f,0xd8762a,0x7af0c0][i%3],x,y+h*.85,z,[h*.55,h*.5,h*.55])}
 for(let b=0;b<3;b++){const o=s.move(0,0,0,k=>{for(let i=0;i<9;i++){const a=q()*TAU,[x,z]=rim(a,.93+.07*q());if(z<5.5&&abs(x)<6)continue;for(let j=0;j<8;j++){const c=j*2.4,X=x+.10*j*cos(c)*.8,Z=z+.10*j*sin(c)*.8,h=(win?.8:1.1)+.6*q(),t=win?0xd8c890:season===2?[0xc8a04a,0xb08a3a][j%2]:[0x6fa844,0x86bc50][j%2];k.p.sheet(1,3,(u,v)=>[X+cos(c)*.24*v*v+(u-.5)*.07*(1-v*.9),h*v-.05,Z+sin(c)*.24*v*v],t);if(j%3===0){k.p.beam(0xa89860,[X,0,Z],[X,h*.9,Z],.014,1,3);k.p.beam(0x6a3e22,[X,h*.86,Z],[X,h*1.1,Z],.05,.9,7)}}}});s.tick(t=>{o.position.x=.04*sin(t*1.1+b*2);o.rotation.z=.006*sin(t*1.1+b*2)})}
 // Laavu ja nuotio oikealla rannalla
 {const x=8.4,z=17,y=.30;s.p.beam(0x6a4a34,[x-1.2,y,z+.2],[x-1.2,y+1.7,z+.2],.07);s.p.beam(0x6a4a34,[x+1.2,y,z+.2],[x+1.2,y+1.7,z+.2],.07);s.p.beam(0x6a4a34,[x-1.5,y+1.7,z+.2],[x+1.5,y+1.7,z+.2],.07);for(let i=0;i<9;i++)s.p.beam(tone(0x8a6242,.85+.05*(i%4)),[x-1.4+i*.35,y+1.8,z+.1],[x-1.4+i*.35,y-.05,z+1.9],.10,.9,5);if(win)s.p.box(0xf4faff,x,y+1.0,z+1.12,3.1,.10,2.4,.81);
  for(let i=0;i<7;i++){const a=i*TAU/7;s.p.put(geo.ball(1),0x7a7686,x+.45*cos(a),y+.02,z-1.1+.45*sin(a),.15)}for(let i=0;i<3;i++)s.p.beam(0x5a3828,[x+.3*cos(i*2.1),y,z-1.1+.3*sin(i*2.1)],[x-.1*cos(i*2.1),y+.45,z-1.1-.1*sin(i*2.1)],.05);const f=[0,1,2].map(i=>s.move(x+.10*(i-1),y+.05,z-1.1,k=>k.g.put(geo.cyl(.02,6),[0xff7a20,0xffb43a,0xfff0a0][i],0,.32-.06*i,0,[.20-.05*i,.72-.16*i,.20-.05*i])));s.tick(t=>f.forEach((o,i)=>{o.scale.set(1+.15*sin(t*9+i),1+.28*sin(t*11+i*2),1);o.rotation.z=.10*sin(t*7+i)}))}
 // Silmäparit räpyttelevät kuusikossa
 for(let i=0;i<5;i++){const a=.35+i*.62,[x,z]=rim(a,1.13),e=s.move(x,1.1+.5*(i%3),z-.2,k=>{for(const d of[-1,1]){k.g.put(geo.ball(1),[0xffe07a,0xaaff8a,0xffb46a][i%3],d*.12,0,0,[.085,.075,.04]);k.g.put(geo.ball(0),0x14101e,d*.12,0,-.035,[.03,.055,.02])}});s.tick(t=>{const k=sin(t*.23+i*2.1);e.visible=k>-.25;e.scale.y=max(.06,1-Math.pow(max(0,sin(t*.9+i*1.7)),80))})}
 if(!win){for(let i=0;i<20;i++){let x,z;do{x=-9+17*q();z=3.5+15*q()}while(shore(x,z)>.88||shore(x,z)<.45||abs(x)<3&&z<10);const r=.24+.18*q(),o=s.move(x,.02,z,k=>{k.p.sheet(12,1,(u,v)=>{const a=.25+u*(TAU-.5);return[r*v*cos(a),.012+.02*v*sin(a*3),r*v*sin(a)]},u=>floor(u*12)%2?0x4fa04a:0x63b856);if(i%3===0)for(let c=0;c<3;c++)for(let j=0;j<7;j++){const a=j*TAU/7+c*.4,l=.19-.05*c;k.u.sheet(1,2,(u,v)=>{const w=(u-.5)*.11*sin(PI*(.15+.8*v)),h=.05+v*(.08+.07*c);return[cos(a)*l*v-sin(a)*w,h,sin(a)*l*v+cos(a)*w]},[0xffb0dc,0xffd6ee,0xfff4c8][c])}});s.tick(t=>{o.position.y=.02+.010*sin(t*1.2+i);o.rotation.y=.12*sin(t*.3+i)})}
  // Kuikkapari
  const loon=s.move(0,0,0,k=>{k.p.put(geo.ball(2),(x,y)=>y<.02?0xf4f4f0:fr(x*9+y*13)>.72?0xf4f4f0:0x22242e,0,.08,0,[.17,.14,.36]);k.p.tube(0x1c2430,[[0,.12,.26],[0,.32,.33],[0,.44,.36]],.06,.05,5,6);k.p.put(geo.ball(1),0x24343c,0,.48,.39,[.075,.07,.10]);k.p.put(geo.cyl(.1,5),0x2a2a34,0,.475,.53,[.025,.16,.025],PI/2);for(const e of[-1,1])k.g.put(geo.ball(0),0xff4a3a,e*.062,.50,.42,.018);k.p.put(geo.ring(.2,10),0xf4f4f0,0,.27,.31,.055,PI/2)});s.tick(t=>{const a=t*.055+2;loon.position.set(-3.6+3.4*cos(a),.01+.02*sin(t*1.6),12.5+2.2*sin(a));loon.rotation.set(0,Math.atan2(-3.4*sin(a),2.2*cos(a)),.03*sin(t*1.3))})}
}
// ---- laituri tavaroineen. Talvella sama paikka on pilkkileiri.
function pier(s,season,hole){
 const win=season===3;for(let i=0;i<17;i++){const z=-3.9+i*.33;s.p.box(tone(i%2?0xb0804e:0x9c6e42,.92+.16*abs(sin(i*7))),.04*sin(i*3),DECK-.04,z,2.5+.10*sin(i*5),.09,.30);if(win&&i%3)s.p.box(0xf4faff,.5*sin(i*2),DECK+.02,z,1.5,.05,.28)}
 for(const e of[-1,1]){s.p.box(0x7a5236,e*1.0,DECK-.14,-1.25,.12,.13,5.4);for(const z of[-3,-.9,1.25]){s.p.beam(0x6a4630,[e*1.22,-.9,z],[e*1.22,DECK+.34,z],.095,.94,8);s.p.put(geo.disc(8),win?0xf8fcff:0xd8b080,e*1.22,DECK+.343,z,.09,-PI/2)}}
 // Lyhty
 s.p.beam(0x2a2436,[-1.22,DECK+.3,1.25],[-1.22,DECK+1.05,1.25],.025);s.p.beam(0x2a2436,[-1.22,DECK+1.05,1.25],[-1.0,DECK+1.05,1.3],.02);s.p.box(0x2a2436,-1.0,DECK+.98,1.3,.20,.03,.20);s.p.box(0x2a2436,-1.0,DECK+.70,1.3,.20,.03,.20);for(const a of[-1,1])for(const b of[-1,1])s.p.beam(0x2a2436,[-1+a*.085,DECK+.70,1.3+b*.085],[-1+a*.085,DECK+.98,1.3+b*.085],.010,1,4);const f=s.move(-1.0,DECK+.82,1.3,k=>k.g.put(geo.ball(1),0xffd06a,0,0,0,[.05,.09,.05]));s.tick(t=>f.scale.y=1+.18*sin(t*9)+.1*sin(t*23));
 // Ämpäri, viehepakki, termos ja matkaradio
 const B=[.86,DECK,.62];s.p.put(geo.cyl(1.22,16),0x3f8fd0,B[0],B[1]+.20,B[2],[.21,.40,.21]);s.p.put(geo.ring(.08,18),0xe8f0f8,B[0],B[1]+.40,B[2],[.257,.257,.25],PI/2);s.p.put(geo.disc(16),win?0x2a5a7a:0x4a9ab8,B[0],B[1]+.345,B[2],.245,-PI/2);
 s.p.box(0xd8442f,-.86,DECK+.12,.10,.50,.20,.30,0,.2);s.p.box(0xf4e2c0,-.90,DECK+.30,-.08,.50,.04,.30,-1.0,.2);for(let i=0;i<5;i++)s.p.put(geo.ball(0),[0xffd84a,0x5ac8ff,0xff7ab0,0x9aff8a,0xffffff][i],-1.02+i*.075,DECK+.235,.12-.02*i,[.026,.026,.055]);
 s.p.put(geo.cyl(1,12),0x3f7a4a,-.92,DECK+.20,-.62,[.085,.38,.085]);s.p.put(geo.cyl(.9,12),0xe8e8e0,-.92,DECK+.43,-.62,[.075,.10,.075]);s.p.put(geo.cyl(1.05,10),0xffb43a,-.66,DECK+.08,-.55,[.06,.13,.06]);
 s.p.box(0x2f3a5a,.98,DECK+.19,-.02,.52,.32,.18,0,-.35);for(const e of[-1,1])s.p.put(geo.disc(12),0xff9a3a,.98+e*.15,DECK+.19,-.12+e*.052,.085,0,-.35);s.g.box(0x7affc0,.98,DECK+.29,-.12,.16,.04,.02,0,-.35);s.p.beam(0xc8d0d8,[1.16,DECK+.35,-.05],[1.32,DECK+.80,-.10],.008,1,4);
 if(win){const [x,z,r]=hole;s.p.put(geo.ring(.22,22),0xf8fcff,x,.03,z,[r+.10,r+.10,.45],PI/2);for(let i=0;i<9;i++){const a=i*2.4;s.p.put(geo.ball(1),0xe4f0fa,x+cos(a)*(r+.30+.12*(i%2)),.03,z+sin(a)*(r+.30),[.16,.09,.13],a,a)}
  // Kolme kaatunutta kalatuolia ja yksi hiljainen kuikka
  [[-2.2,3.6,.5,0xe8543f],[2.3,4.4,2.2,0x3f8fe0],[-1.6,5.6,4,0xffc83a]].forEach(([a,b,ry,c])=>s.p.inside(a,.20,b,ry,()=>{s.p.box(c,0,0,0,.05,.40,.40);for(const e of[-1,1]){s.p.beam(0xb8c0c8,[0,-.18,e*.17],[.42,-.16,-e*.17],.016);s.p.beam(0xb8c0c8,[0,.18,e*.17],[.42,.14,-e*.17],.016)}}));
  s.p.beam(0xe8543f,[1.35,0,2.6],[1.35,1.05,2.6],.035);s.p.tube(0x3a4450,[[1.35,1.05,2.6],[1.55,1.12,2.6],[1.55,1.30,2.6],[1.35,1.36,2.6]],.03,.03,6,6);const spiral=[];for(let i=0;i<=26;i++)spiral.push([1.35+.13*cos(i*.8),.05+i*.022,2.6+.13*sin(i*.8)]);s.p.tube(0xc8d0d8,spiral,.022,.022,4,26);
  const l=s.move(2.7,.02,6.4,k=>{k.p.put(geo.ball(2),(x,y)=>y<.10?0xf4f4f0:fr(x*9+y*13)>.72?0xf4f4f0:0x22242e,0,.16,0,[.20,.17,.38]);k.p.tube(0x1c2430,[[0,.22,.26],[0,.42,.34],[0,.55,.36]],.065,.055,5,6);k.p.put(geo.ball(1),0x24343c,0,.60,.40,[.085,.08,.11]);k.p.put(geo.cyl(.1,5),0x2a2a34,0,.595,.56,[.028,.18,.028],PI/2);for(const e of[-1,1])k.g.put(geo.ball(0),0xff4a3a,e*.072,.62,.43,.02)});s.tick(t=>l.rotation.set(0,-2.5+.35*sin(t*.4)*ease(sin(t*.17),0,.3),0))}
}

// ---- saalis. Nokka on +z, pituus noin 1.
const SPEC={ahven:{H:.20,W:.105,k:.74,c:(u,v)=>abs(u-.5)<.17?0xfff0c8:floor(v*8)%2?0x3c6a2c:0x9abc4e,fin:0xf4522a,eye:0xffd24a},lahna:{H:.30,W:.085,k:.86,c:(u,v)=>abs(u-.5)<.16?0xffe8b0:[0xc8984a,0xb8863e,0xd8ac5c][floor(u*14+v*9)%3],fin:0x6a4a3a,eye:0xffe07a},
 hauki:{H:.115,W:.095,k:1.12,c:(u,v)=>abs(u-.5)<.18?0xf8f0c8:fr(sin(floor(u*14)*3.7+floor(v*14)*5.1)*43)>.66?0xe0e07a:0x5a8a40,fin:0xd87a3a,eye:0xffe03a},sarki:{H:.16,W:.085,k:.66,c:(u,v)=>abs(u-.5)<.2?0xffffff:floor(v*12+u*8)%2?0xb0c4d4:0xc8dae6,fin:0xf0603a,eye:0xff5a3a},kiiski:{H:.17,W:.12,k:.54,c:(u,v)=>abs(u-.5)<.18?0xf4e8c0:fr(sin(floor(u*13)*7.1+floor(v*12)*3.3)*51)>.7?0x3a3a24:0x9a9450,fin:0x8a8444,eye:0xb88aff}};
export function fishModel(kind){
 const f=SPEC[kind],prof=v=>sin(PI*(.05+.86*Math.pow(v,.75)));let tail,jaw;
 const m=sculpt(s=>{s.p.sheet(18,16,(u,v)=>{const a=u*TAU,r=prof(v);return[-sin(a)*r*f.W,-cos(a)*r*f.H,lerp(.5,-.40,v)]},f.c);const y=f.H,p=(q,z,Y,fin=f.fin)=>s.p.plate(q,.014,fin,.007,Y,z,1,0,-PI/2,0);
  if(kind==='kiiski')for(let i=0;i<8;i++)s.p.put(geo.cyl(.02,4),i%2?0xe8d870:f.fin,0,y*(.98-.05*abs(i-3))+.05,.20-i*.062,[.014,.17-.012*i,.022],-.25);
  else p(kind==='hauki'?[0,0,-.05,.13,-.16,.10,-.17,0]:kind==='ahven'?[.10,0,.02,.17,-.10,.14,-.22,.02]:[.04,0,-.03,.17,-.12,.10,-.16,0],kind==='hauki'?-.20:.08,y*.88);
  p([0,0,-.06,-.13,-.16,-.08,-.12,0],kind==='hauki'?-.18:-.10,-y*.78);for(const e of[-1,1]){s.p.plate([0,0,-.17,-.07,-.15,.05],.012,f.fin,e*f.W*.92,-y*.18,.16,1,0,-PI/2+e*.5,0);s.p.put(geo.ball(2),0xffffff,e*f.W*.66,y*.42,.335,[.052,.062,.062]);s.g.put(geo.ball(1),f.eye,e*(f.W*.66+.034),y*.42,.345,[.026,.040,.040]);s.p.put(geo.ball(1),0x120c18,e*(f.W*.66+.052),y*.42,.352,[.012,.022,.022]);s.p.box(tone(f.c(.1,.5),.55),e*f.W*.72,y*.42+.070,.335,.03,.022,.13,.25*(kind==='hauki'?-1.6:1),0,-e*.3)}
  jaw=s.move(0,-y*.16,.44,k=>{k.p.put(geo.ball(1),0x5a1a2a,0,0,.02,[f.W*.52,.036,.055]);k.p.sheet(6,2,(u,v)=>{const a=(u-.5)*PI;return[sin(a)*f.W*.58,-.045+.02*v,.09*cos(a)*(1-v*.3)-.01]},f.c(.5,.1));if(kind==='hauki')for(let i=0;i<5;i++)k.p.put(geo.cyl(.05,4),0xffffff,(i-2)*.024,.005,.055-.006*abs(i-2),[.009,.045,.009])});
  tail=s.move(0,0,-.37,k=>k.p.plate([.06,0,-.10,.19,-.20,.21,-.13,0,-.20,-.21,-.10,-.19],.016,f.fin,.008,0,0,1,0,-PI/2,0));});
 m.root.scale.setScalar(f.k);return{root:m.root,step(t,wild=1){tail.rotation.y=.55*wild*sin(t*(8+7*wild));jaw.rotation.x=.10+.35*wild*max(0,sin(t*7))}};
}
const bootModel=()=>{const m=sculpt(s=>{const c=0x2f8a5c;s.p.tube(c,[[0,.52,-.08],[0,.15,-.08],[0,-.12,-.06]],.155,.135,8,14);s.p.put(geo.ball(2),c,0,-.17,.10,[.145,.125,.29]);s.p.box(0x1c2430,0,-.28,.05,.27,.06,.58);s.p.put(geo.ring(.12,16),0xffd84a,0,.50,-.08,[.165,.165,.16],PI/2);s.p.box(0x1c2430,0,-.27,-.14,.24,.10,.16);s.p.put(geo.disc(14),0x14241e,0,.525,-.08,.145,-PI/2);s.p.beam(0x5a9a3a,[0,.45,-.08],[.05,.82,-.06],.014);for(let i=0;i<6;i++){const a=i*TAU/6;s.p.put(geo.ball(0),0xffffff,.05+.07*cos(a),.82+.07*sin(a),-.05,[.045,.045,.02])}s.g.put(geo.ball(0),0xffd84a,.05,.82,-.03,.036)});return{root:m.root,step(){}}};

// Vapa ja siima: putki, jonka pisteet lasketaan joka kuvassa uudelleen.
function hose(n,sides,mat){
 const pos=new Float32Array(n*sides*3),idx=[];for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides;idx.push(a,a+sides,b,b,a+sides,b+sides)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(pos.length).fill(.577),3));g.setIndex(idx);const o=new T.Mesh(g,mat);o.frustumCulled=false;const d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),X=new T.Vector3(1,.02,.01);
 return{o,n,set(P,r){for(let i=0;i<n;i++){const p=P[min(n-1,i+1)],q=P[max(0,i-1)];d.subVectors(p,q);if(d.lengthSq()<1e-9)d.set(0,1,0);d.normalize();a.crossVectors(d,X).normalize();b.crossVectors(d,a);const R=r(i/(n-1));for(let j=0;j<sides;j++){const w=j/sides*TAU,k=(i*sides+j)*3,c=cos(w)*R,s=sin(w)*R;pos[k]=P[i].x+a.x*c+b.x*s;pos[k+1]=P[i].y+a.y*c+b.y*s;pos[k+2]=P[i].z+a.z*c+b.z*s}}g.attributes.position.needsUpdate=true}};
}

export function fishView(D,{season=1,high=true}={}){
 const L=LOOK[season],win=!!D.win||season===3,scene=new T.Scene(),cam=new T.PerspectiveCamera(48,VW/VH,.1,160),hole=[-.30,3.45,.52],home=new T.Vector3(...(win?[hole[0],.02,hole[1]]:[-.75,.03,7.4]));
 scene.fog=new T.Fog(L.hor,...L.fog);const W=waters(L,win,hole);scene.add(W.dome,W.sea);
 const world=sculpt(s=>{woods(s,L,season,high);pier(s,season,hole)});scene.add(world.root);
 const hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi),sun=new T.DirectionalLight(L.key,L.power),fill=new T.DirectionalLight(0xfff0e0,1.0),lamp=new T.PointLight(0xffb45a,season===0?3:9,7,1.6),fire=new T.PointLight(0xff8a3a,40,11,1.6);
 sun.position.set(L.sun[0]*20-6,14,4);sun.target.position.set(0,0,3);fill.position.set(3,5,-8);lamp.position.set(-1,DECK+.9,1.2);fire.position.set(8.4,1.2,15.6);if(high){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,far:50});sun.shadow.normalBias=.03}scene.add(hemi,sun,sun.target,fill,lamp,fire);
 const own=[],soft=(c,op,add)=>{const m=new T.SpriteMaterial({map:puff(),color:c,transparent:true,opacity:op,depthWrite:false,fog:false,...(add?{blending:T.AdditiveBlending}:{})});own.push(m);const o=new T.Sprite(m);scene.add(o);return o};
 const mist=Array.from({length:season===1?5:8},(_,i)=>{const o=soft(L.hor,season===0?.34:.20);o.scale.set(9+2*(i%3),1.5+.5*(i%2),1);return o}),fireGlow=soft(0xff8a3a,.55,1),fireMirror=soft(0xff8a3a,.40,1),lampGlow=soft(0xffb45a,.42,1),shine=soft(0xfff0a0,0,1);
 fireGlow.position.set(8.4,.8,15.8);fireGlow.scale.setScalar(4);fireMirror.position.set(6.6,.08,12.4);fireMirror.scale.set(1.0,2.6,1);lampGlow.position.set(-1,DECK+.82,1.3);lampGlow.scale.setScalar(1.5);
 // Tulikärpäset, lehdet tai lumi
 const N=win?(high?220:120):season===2?46:60,bugs=new T.InstancedMesh(new T.IcosahedronGeometry(win?.030:.028,0),new T.MeshBasicMaterial({color:L.bug,fog:false}),N);bugs.frustumCulled=false;scene.add(bugs);const drops=new T.InstancedMesh(new T.IcosahedronGeometry(.045,0),new T.MeshBasicMaterial({color:win?0xe8f4ff:0xd8f4ff}),26);drops.frustumCulled=false;drops.count=0;scene.add(drops);const m4=new T.Matrix4(),sq=new T.Vector3(),q0=new T.Quaternion();
 // Hirvi juo vastarannalla
 const elk=critters.moose({id:'lampi'});{const [x,z]=[-9.6,15.2];elk.root.position.set(x,.28,z);elk.root.rotation.y=2.2;scene.add(elk.root)}
 const hero=makeHero(scene,r=>({...r,hold:undefined,gear:(r.gear||[]).filter(g=>g!=='bag'&&g[0]!=='reppu'&&g[0]!=='bag')})),H0=[-.22,DECK,.72];hero.actor.position.set(...H0);
 const rodMat=new T.MeshLambertMaterial({color:0xc8843a}),lineMat=new T.MeshBasicMaterial({color:0xfdfdf4,fog:false}),rod=hose(12,6,rodMat),line=hose(14,4,lineMat);own.push(rodMat,lineMat);scene.add(rod.o,line.o);rod.o.castShadow=true;
 const grip=sculpt(s=>{s.p.beam(0x3a2a24,[0,0,-.30],[0,0,.12],.034,1,8);s.p.put(geo.cyl(1,14),0x3a4a6a,.02,-.075,.10,[.075,.05,.075],0,0,PI/2);s.p.put(geo.ring(.3,12),0xe8b84a,.05,-.075,.10,[.05,.05,.05],0,PI/2)}).root;scene.add(grip);const crank=sculpt(s=>{s.p.beam(0xd8d8e0,[0,0,0],[0,.10,0],.012);s.p.put(geo.ball(1),0xe8543f,.03,.10,0,.028)}).root;scene.add(crank);
 const cork=sculpt(s=>{s.p.put(geo.ball(2),(x,y)=>y>.015?0xff4a34:0xffffff,0,0,0,[.105,.12,.105]);s.p.put(geo.ring(.12,14),0x2a2436,0,.012,0,[.108,.108,.12],PI/2);s.p.beam(0xffe14a,[0,.10,0],[0,.27,0],.018,.8,6)}).root;scene.add(cork);
 const fishes=KINDS.map(fishModel),boot=bootModel();for(const f of[...fishes,boot]){f.root.visible=false;f.root.userData.kala=fishes.indexOf(f);scene.add(f.root)}
 const pail=Array.from({length:8},(_,i)=>{const o=sculpt(s=>{const c=SPEC[KINDS[i*3%5]];s.p.put(geo.ball(1),c.c(.1,.5),0,0,0,[.05,.12,.035]);s.p.plate([0,0,-.09,.16,0,.11,.09,.16],.014,c.fin,0,.08,0)}).root,a=i*2.4;o.position.set(.86+.13*cos(a),DECK+.42,.62+.13*sin(a));o.rotation.set(.3*sin(a),a,-.3*cos(a));o.visible=false;scene.add(o);return o});

 const v=new T.Vector3(),tip=new T.Vector3(),hand=new T.Vector3(),bait=new T.Vector3().copy(home),eye=new T.Vector3(1.30,2.30,-3.5),look=new T.Vector3(-.35,.7,5.5),P=Array.from({length:12},()=>new T.Vector3()),Q=Array.from({length:14},()=>new T.Vector3()),parts=[];
 let clock=0,key='',th=.8,bend=.05,yaw=0,fov=48,ringI=0,ringT=0,landed=false,bob=0,bobV=0,sx=0,nib=0,from=new T.Vector3(),cat=null,down=false,pull=0,got=D.got;
 const ring=(x,z,s=1)=>{W.u.ring.value[ringI].set(x,z,0,s);ringI=(ringI+1)%RN},splash=(x,z,n,p=1)=>{ring(x,z,.8+.4*p);for(let i=0;i<n&&parts.length<26;i++){const a=i*2.4;parts.push({x,y:.05,z,a:cos(a)*(.5+.5*fr(i*.37))*p,b:(1.6+1.5*fr(i*.71))*p,c:sin(a)*(.5+.5*fr(i*.53))*p,t:0})}};
 function resize(w,h){cam.aspect=w/h;cam.updateProjectionMatrix()}
 function draw(renderer,D,{dt,fx=true}){
  clock+=dt;const t=clock,ph=D.ph,T0=D.t,now=ph+D.c+(D.out||'');W.u.t.value=t;const fresh=now!==key;if(fresh){key=now;from.copy(bait);landed=false;ringT=0;nib=0;down=false;if(ph==='reel'){splash(home.x,home.z,8,.8);sx=0}if(ph==='res'&&(D.out==='early'||D.out==='snap'))splash(bait.x,bait.z,8,.7);cat=ph!=='res'?null:D.out==='fish'?fishes[D.fi]||fishes[0]:D.out==='boot'?boot:null;if(cat)splash(win?hole[0]:bait.x,win?hole[1]:max(2.4,bait.z),12,D.big?1.5:1)}
  for(const r of W.u.ring.value)r.z+=dt;
  // Vavan kulma, taipuma ja suunta vaiheittain
  let wantT=win?.25:.62,wantB=.10,wantY=0,rate=6,F=win?42:46;const run=ph==='reel'&&D.run>0,ten=ph==='reel'?D.ten:0;
  if(ph==='wait'&&T0<.75&&!win){wantT=T0<.32?2.15:.38;rate=T0<.32?9:16;wantB=T0<.32?-.15:.35}else if(ph==='wait')wantT=win?.22+.05*sin(t*2.4):.50;else if(ph==='bite'){wantT=.40;wantB=.45+.12*sin(t*24);rate=14;F-=5}
  else if(ph==='reel'){wantT=win?.7:.98;wantB=.42+.72*ten+(run?.22:0);wantY=.42*sin(t*(run?2.8:1.3))*D.d;F-=4}else if(ph==='res'){wantT=cat?1.22:.72;wantB=cat?.30:.04;F=cat?43:F}
  th=damp(th,wantT,rate,dt);bend=damp(bend,wantB,10,dt);yaw=damp(yaw,wantY,5,dt);pull=damp(pull,ph==='reel'&&D.t-D.tap<.16?1:0,16,dt);
  // Hahmo
  const g=ph==='res'&&(D.out==='fish'||D.out==='boot')?'fish':'fish';hero.actor.position.set(H0[0],H0[1]+(cat&&D.out==='fish'&&T0<1.1?.10*abs(sin(T0*9)):0),H0[2]);const rig=hero.rig;
  if(rig?.reach){const k=1/(rig.root?.scale.x||1);rig.reach.R={x:-.13*k,y:(.86+.05*pull)*k,z:.34*k,w:1};rig.reach.L={x:.04*k,y:(.98+.16*(th-.6)+.05*pull)*k,z:(.52-.10*max(0,th-.6))*k,w:1}}hero.animate(t,dt,0,yaw*.35,false,g,t);
  const LEN=win?1.15:2.75;hand.set(H0[0]-.06,H0[1]+.90+.05*pull,H0[2]+.42);P[0].copy(hand);for(let i=1;i<12;i++){const s=i/11,a=th-bend*s*s*1.5+.10*pull*(1-s);P[i].copy(P[i-1]).add(v.set(sin(yaw)*cos(a),sin(a),cos(yaw)*cos(a)).multiplyScalar(LEN/11))}tip.copy(P[11]);rod.set(P,s=>lerp(.027,.006,s));grip.position.copy(hand);grip.rotation.set(-th,yaw,0,'YXZ');crank.position.copy(hand).add(v.set(.09,-.05,.08));crank.rotation.x=ph==='reel'?-(1-D.d)*40-D.t*2:0;
  // Koho ja siiman pää
  cork.visible=true;let slack=.25,wet=false;const hang=()=>{bait.set(damp(bait.x,tip.x+.05*sin(t*1.7),9,dt),damp(bait.y,max(.25,tip.y-(win?.35:1.15)),9,dt),damp(bait.z,tip.z+.06*sin(t*1.3),9,dt));slack=.02};
  if(ph==='idle')hang();
  else if(ph==='wait'){if(T0<.75){if(win){bait.lerpVectors(from,home,ease(T0,.05,.7))}else if(T0<.36){hang();from.copy(bait)}else{const k=(T0-.36)/.39;bait.lerpVectors(from,home,k);bait.y+=2.3*4*k*(1-k)*.5}slack=.3}else{if(!landed){landed=true;splash(home.x,home.z,7,.6);bobV=-.9}wet=true;const left=D.wait-T0;for(const [i,a] of[[1,1.15],[2,.55]])if(left<a&&nib<i&&D.wait>1.7){nib=i;bobV=-.62;ring(home.x,home.z,.55)}}}
  else if(ph==='bite'){wet=true;ringT-=dt;if(ringT<=0){ringT=D.big?.20:.28;ring(home.x+.05*sin(t*9),home.z,D.big?1.5:1)}if(fresh)splash(home.x,home.z,D.big?12:6,D.big?1.1:.7)}
  if(wet){bobV+=(-bob*42-bobV*4.2)*dt;bob+=bobV*dt;const sink=ph==='bite'?-.20-.05*sin(t*26):0;bait.set(home.x+(ph==='bite'?.06*sin(t*21):.03*sin(t*.7)),home.y+.03+bob+sink+.012*sin(t*2.3),home.z+.03*cos(t*.6));cork.rotation.set(.12*sin(t*1.9)+(ph==='bite'?.5:0),0,.12*sin(t*1.5))}else cork.rotation.set(0,0,.1*sin(t*2));
  const fsh=W.u.fishy.value,size=D.big?1.9:1.15;fsh.w=0;
  if(ph==='wait'&&T0>.8){const left=D.wait-T0,k=ease(left,0,2.2),a=t*.5+D.c*2;fsh.set(home.x+(win?.3:3.4)*k*cos(a),home.z+(win?.2:2.2)*k*sin(a),0,win?.35:1.1*(1-.5*k));fsh.z=Math.atan2(home.x-fsh.x,home.z-fsh.y)}
  if(ph==='reel'){cork.visible=false;const near=win?0:3.0,k=min(1.25,max(0,D.d));sx=damp(sx,(win?.10:run?2.1:.9)*sin(t*(run?3.1:1.5)+D.c)*min(1,k+.2),4,dt);const x=win?hole[0]+sx:lerp(-.25,home.x,k)+sx,z=win?hole[1]+.08*cos(t*3):lerp(near,home.z+.6,k),px=bait.x,pz=bait.z;bait.set(damp(px,x,9,dt),.0,damp(pz,z,9,dt));fsh.set(bait.x,bait.z,Math.atan2(bait.x-px+1e-4,abs(bait.z-pz)+.02)+.5*sin(t*6),D.hk?.boot?.5:win?.45:size);ringT-=dt;if(ringT<=0){ringT=run?.16:.34;ring(bait.x,bait.z,run?1:.6);if(run)splash(bait.x,bait.z,3,.7)}slack=.02}
  // Saalis nousee, poseeraa ja sukeltaa ämpäriin
  for(const f of[...fishes,boot])f.root.visible=false;let laugh=null;
  if(ph==='res'){if(cat){cork.visible=false;const s0=win?v.set(hole[0],-.2,hole[1]).clone():v.set(from.x,-.25,max(2.4,from.z)).clone(),show=new T.Vector3(1.02,DECK+1.30+.03*sin(t*2),.50),B=new T.Vector3(.86,DECK+.40,.62),a=ease(T0,0,.55),b=ease(T0,2.45,3.0);cat.root.visible=T0<3.02;
    const p=s0.lerp(show,a);p.y+=1.3*sin(PI*a)*(1-a*.4);if(b>0){p.lerpVectors(show,B,b);p.y+=.8*sin(PI*b)}cat.root.position.copy(p);const k=(D.out==='boot'?.95:SPEC[KINDS[D.fi]||'ahven'].k*(D.big?1.5:1.05))*(1-.62*b);cat.root.scale.setScalar(k);cat.root.rotation.set(-.15-1.2*(1-a)+1.4*b,-PI*.60+.40*sin(t*1.4)*a+(1-a)*5,.10*sin(t*3),'YXZ');cat.step(t,T0<1?1:.45);bait.copy(p).y+=.10*k;slack=.02;if(T0>2.98&&!down){down=true;ring(3,3,0)}}
   else{const x=win?hole[0]:home.x+.55,z=win?hole[1]:home.z-.7;if(D.out==='miss'||D.out==='snap'||D.out==='slack'){const f=fishes[(D.fi??D.c)%5]||fishes[0],k=ease(T0,.15,.4)*(1-ease(T0,1.45,1.8));if(k>.01){laugh=f;f.root.visible=true;f.root.position.set(x,-.42+.62*k+.05*sin(t*13),z);f.root.rotation.set(-1.15+.12*sin(t*13),PI+.25*sin(t*5),0,'YXZ');f.root.scale.setScalar(SPEC[KINDS[fishes.indexOf(f)]].k*1.25);f.step(t,1)}if(T0<.2&&!landed){landed=true;ring(x,z,1)}}
    if(D.out==='early'){const a=ease(T0,0,1.2);fsh.set(home.x+5*a,home.z+3.5*a,Math.atan2(5,3.5),win?0:1.1*(1-a)+.01);if((ringT-=dt)<=0){ringT=.2;ring(home.x+5*a,home.z+3.5*a,.5)}}if(D.out==='snap')cork.visible=false;hang()}}
  cork.position.copy(bait);if(!wet&&cork.visible)cork.position.y-=.02;
  // Siima roikkuu löysänä tai kiristyy
  const loose=D.out==='snap'&&ph==='res'||false;for(let i=0;i<14;i++){const s=i/13;Q[i].lerpVectors(tip,loose?v.set(tip.x+.2*sin(t*3),tip.y-.6,tip.z+.2*cos(t*2)):bait,s);Q[i].y-=slack*sin(PI*s)*(1+.1*sin(t*2+s*4));if(ten>.55)Q[i].x+=.02*sin(t*70+i*2)*(ten-.5)}line.set(Q,()=>.0075);lineMat.color.set(ten>.72?0xff5a4a:ten>.5?0xffe08a:0xfdfdf4);
  if(D.got!==got||fresh){got=D.got;const hide=ph==='res'&&cat&&T0<2.95?(D.out==='fish'?D.big?2:1:0):0;pail.forEach((o,i)=>o.visible=i<got-hide)}else if(ph==='res'&&T0>2.95)pail.forEach((o,i)=>o.visible=i<got);pail.forEach((o,i)=>o.position.y=DECK+.42+.015*sin(t*5+i));
  shine.material.opacity=cat&&D.out==='fish'?.75*ease(T0,.4,.7)*(1-ease(T0,2.3,2.6)):0;shine.position.set(1.02,DECK+1.30,.95);shine.scale.setScalar(2.0+.25*sin(t*6));
  // Pisarat
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.b-=6.5*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;if(p.y<0||p.t>1.4)parts.splice(i,1)}drops.count=min(26,parts.length);parts.forEach((p,i)=>i<26&&drops.setMatrixAt(i,m4.makeTranslation(p.x,p.y,p.z)));drops.instanceMatrix.needsUpdate=true;
  for(let i=0;i<N;i++){const a=i*2.4,r=1.5+15*fr(i*.618);let x,y,z,s=1;if(win||season===2){const k=fr(i*.377+t*(win?.055:.035)*(1+fr(i*.7)));x=-9+18*fr(i*.618)+.5*sin(t*.8+i);y=7*(1-k);z=-1+18*fr(i*.271);s=season===2?1.7:1}else{x=-.5+r*.8*cos(a)+.8*sin(t*.4+i);y=.35+1.6*fr(i*.37)+.35*sin(t*.7+i*2);z=9+r*.55*sin(a)+.6*cos(t*.33+i);s=max(.05,.55+.75*sin(t*2.1+i*1.9))}m4.compose(v.set(x,y,z),q0,sq.setScalar(s));if(season===2)m4.scale(v.set(1.6,.25,1));bugs.setMatrixAt(i,m4)}bugs.instanceMatrix.needsUpdate=true;
  mist.forEach((o,i)=>o.position.set(-9+((i*4.3+t*.16)%19),.35+.12*sin(t*.3+i),7.5+1.6*(i%6)));const fl=.85+.10*sin(t*9)+.07*sin(t*23);fire.intensity=40*fl;fireGlow.scale.setScalar(4*fl);fireMirror.material.opacity=win?0:.40*fl;lamp.intensity=(season===0?3:9)*(.92+.08*sin(t*11));
  world.tick(t*(fx?1:.5),{});elk.step(dt,0,'eat');
  // Kamera hengittää, tarkentaa tärppiin ja kääntyy saaliin puoleen
  const show=cat&&T0<2.7,c=show?[1.55,2.02,-2.75]:ph==='reel'?[1.25,2.45,-3.35]:win?[1.35,2.55,-2.6]:[1.30,2.30,-3.5],l=show?[.30,1.42,2.2]:ph==='reel'?[bait.x*.45-.15,win?.6:.75,win?3.4:5]:win?[-.25,.75,3.8]:ph==='bite'?[-.45,.55,6]:[-.35,.95,5.6],kk=1-Math.exp(-dt*(show?4.5:2.6));
  if(clock<=dt){eye.set(...c);look.set(...l)}eye.lerp(v.set(...c),kk);look.lerp(v.set(...l),kk);cam.position.copy(eye);if(fx){cam.position.x+=.06*sin(t*.31);cam.position.y+=.04*sin(t*.47)}cam.lookAt(look);const f2=damp(fov,F,4,dt);if(abs(f2-fov)>1e-4){fov=f2;cam.fov=fov;cam.updateProjectionMatrix()}W.dome.position.copy(cam.position);W.u.eye.value.copy(cam.position);
  const uv=shared.uv.value,rad=shared.radius.value;shared.uv.value=season===0?.12:.38;shared.radius.value=0;renderer.render(scene,cam);shared.uv.value=uv;shared.radius.value=rad;
 }
 const point=()=>{v.copy(home).project(cam);return[(v.x*.5+.5)*VW,(.5-v.y*.5)*VH]};
 function dispose(){hero.dispose?.();elk.dispose();const mats=new Set(own);scene.traverse(o=>{if(o.isSkinnedMesh||o.isSprite)return;if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.vertexColors)mats.add(o.material)});for(const m of mats)m.dispose();sun.shadow.map?.dispose?.();scene.clear()}
 return{scene,cam,resize,draw,point,dispose};
}

export function installFish({base,layer,prepare,restore,enabled}){
 const panel=document.createElement('div'),stageEl=base.parentElement;panel.id='trial-fish';panel.hidden=true;base.before(panel);
 addCss(`#stage.fish3d{isolation:isolate}#stage.fish3d #cv{background:transparent}#trial-fish{position:absolute;overflow:hidden;border-radius:12px;z-index:-1;background:#0b1024}#trial-fish[hidden]{display:none}
 #stage #trial-fish canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;border-radius:0;outline:0}`);
 let view,state,cv,failed=false,bugs=0,dirty=true,shown=false;
 const api=window.SM3D;new ResizeObserver(()=>{dirty=true}).observe(base);
 const here=()=>enabled()&&api.getCurrentScene()==='fish'&&!!swFS,rfx=()=>typeof SETTINGS!=='undefined'&&!!SETTINGS.reduceFx,mob=()=>typeof MB!=='undefined'&&!!MB;
 function finish(){panel.hidden=true;shown=false;stageEl.classList.remove('fish3d');if(cv){if(cv.parentNode===panel)layer.prepend(cv);cv=null;restore()}view?.dispose();view=state=null}
 function update(dt){
  if(!here()){if(view)finish();return}
  if(state!==swFS)finish();const renderer=prepare(dirty);if(!renderer)return;
  if(!view){state=swFS;view=fishView(swFS,{season:swFS.win?3:min(2,typeof caSeason==='function'?caSeason():1),high:renderer.shadowMap.enabled});dirty=true}
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Kalastus 3D','Fishing 3D'))}
  if(dirty){const r=base.getBoundingClientRect(),s=stageEl.getBoundingClientRect();Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height);dirty=false}
  view.draw(renderer,swFS,{dt:min(.05,dt),fx:!rfx()});panel.hidden=false;stageEl.classList.add('fish3d');shown=true;
 }
 // Tekstit ja mittarit läpinäkyvälle kankaalle 3D:n päälle
 function plate(g,text,x,y,size,color){g.font='700 '+size+'px system-ui';while(g.measureText(text).width>W-70&&size>11)g.font='700 '+--size+'px system-ui';const w=g.measureText(text).width;g.fillStyle='rgba(10,16,38,.70)';g.beginPath();g.roundRect(x-w/2-15,y-size*.86,w+30,size*1.72,size*.86);g.fill();g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y+1)}
 function overlay(){
  const g=cx,D=swFS,m=mob(),fs=m?21:16,hint=typeof meDom!=='undefined'&&meDom.hint,up=hint&&hint.style.display==='flex'?(m?116:26):0; // ensikerran vihje on ruudun alalaidassa
  g.save();g.setTransform(base.width/W,0,0,base.width/W,0,0);g.clearRect(0,0,W,H);g.globalAlpha=1;
  plate(g,(D.win?LL('🎣 Pilkkiminen','🎣 Ice fishing'):LL('🎣 Kalastus','🎣 Fishing'))+LL(' · saalis ',' · catch ')+D.got,W/2,30,fs+1,'#fff8e0');
  // Heitot helminä: vihreä kala, kultainen iso, ruskea saapas, harmaa ohi
  for(let i=0;i<D.max;i++){const x=W/2+(i-(D.max-1)/2)*30,r=D.res?.[i],on=i===D.c-1&&r===undefined;g.beginPath();g.arc(x,m?66:60,on?9:7,0,7);g.fillStyle=r===2?'#ffd84a':r===1?'#7dff8a':r===-1?'#c08a5a':r===0?'#6a7090':on?'#ffffff':'rgba(16,22,50,.75)';g.fill();g.lineWidth=2;g.strokeStyle='#fff4d0';g.stroke()}
  if(D.ph==='bite'&&view){const [x,y]=view.point(),k=1+.18*sin(D.t*22);g.font='900 '+Math.round((m?74:60)*k)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.lineJoin='round';g.strokeStyle='rgba(30,12,30,.8)';g.strokeText('!',x,y-64);g.fillStyle='#ffd84a';g.fillText('!',x,y-64)}
  if(D.ph==='reel'){
   // Matka: kala lähestyy ämpäriä. Kireys: vihreästä punaiseen.
   const x0=W/2-170,w=340,y=H-(m?112:98)-up,k=max(0,min(1,D.d/1.4)),box=(X,Y,A,B,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(X,Y,A,B,r);g.fill()};
   box(x0-34,y-15,w+68,30,15,'rgba(10,16,38,.70)');box(x0,y-3,w,6,3,'rgba(255,255,255,.28)');box(x0,y-3,w*k,6,3,D.run>0?'#ffb04a':'#7ad8ff');g.font='22px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('🪣',x0-14,y);g.save();g.translate(x0+w*k,y+(D.run>0?3*sin(D.t*30):0));g.fillText('🐟',0,0);g.restore();
   const X=m?W-66:W-58,Y=130,A=26,B=220,q=max(0,min(1,D.ten));box(X-7,Y-34,A+14,B+44,20,'rgba(10,16,38,.70)');box(X,Y,A,B,12,'rgba(255,255,255,.16)');const G=g.createLinearGradient(0,Y+B,0,Y);G.addColorStop(0,'#5af08a');G.addColorStop(.55,'#ffe14a');G.addColorStop(1,'#ff4a4a');g.save();g.beginPath();g.roundRect(X,Y,A,B,12);g.clip();g.fillStyle=G;g.fillRect(X,Y+B*(1-q),A,B*q);g.restore();g.fillStyle='rgba(255,80,80,.9)';g.fillRect(X-3,Y+B*.16,A+6,3);
   g.font='700 '+(m?17:13)+'px system-ui';g.fillStyle=q>.72?'#ff9a8a':'#fff4d0';g.fillText(LL('Siima','Line'),X+A/2,Y-17)}
  const good=D.ph==='res'&&D.out==='fish';plate(g,D.msg,W/2,H-(m?50:44)-up,fs+(good||D.ph==='bite'?3:1),D.ph==='bite'?'#ffd84a':good?'#a8ff9a':D.ph==='reel'&&D.run>0?'#ffc27a':'#fff4dc');
  if(D.c===0&&D.ph==='idle'&&D.bob<1){g.fillStyle='rgba(6,8,24,'+(1-D.bob).toFixed(2)+')';g.fillRect(0,0,W,H)}
  try{mbxDraw(g)}catch(e){}g.restore();
 }
 const wait=SCREENS.fish.draw;SCREENS.fish.draw=()=>shown&&swFS?overlay():wait();
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;finish();console.warn('Kalastus 3D',e)}});
}
