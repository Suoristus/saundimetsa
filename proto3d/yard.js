// Pihan ja metsän isommat esineet: vene, traktori, lippu, laituri, autot, Jörön pihan tavarat ja muut pelin esteet.
// Jokainen tekijä saa vahan (s), vuodenajan ja siemenen. Origo on esineen maapiste, +z etelään. Mitat metreinä.
import * as T from './lib/three.module.js';
import {clay,geo,letters,mats,sculpt,seeded} from './astra-kit.js';
import {paint} from './trinkets.js';
import {cottage} from './shopfront.js';
import {pihat} from './pihat.js';

const {sin,cos,PI,abs,min,max,floor,sqrt}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),SNOW=0xeaf2fb;
const cap=(s,x,y,z,w,h,d)=>s.p.put(geo.dome(10),SNOW,x,y,z,[w,h,d]);
// Rengas: kulutuspinta ripoineen, kaareva vanne ja pultit. Akseli x-suuntaan.
export function wheel(k,x,y,z,r,w,rim,lugs=14){
 k.put(geo.cyl(1,20),0x26222c,x,y,z,[r*.93,w*.86,r*.93],0,0,PI/2);k.put(geo.ring(.17,20),0x2e2934,x,y,z,[r*.86,r*.86,w*2.1],0,PI/2);
 for(let i=0;i<lugs;i++){const a=i*TAU/lugs;k.put(geo.box,0x3a3440,x+(i%2?.18:-.18)*w,y+r*.955*cos(a),z+r*.955*sin(a),[w*.62,r*.10,r*.13],a,0,0)}
 for(const e of[-1,1]){const X=x+e*w*.47;k.put(geo.disc(18),rim,X,y,z,r*.60,0,e*PI/2);k.put(geo.ring(.10,18),tone(rim,1.18),X,y,z,[r*.58,r*.58,r*.5],0,PI/2);k.put(geo.cyl(.8,10),tone(rim,.72),X+e*.02,y,z,[r*.20,.06,r*.20],0,0,-e*PI/2);for(let i=0;i<5;i++){const a=i*TAU/5;k.put(geo.ball(0),0xe8e0cc,X+e*.02,y+r*.36*cos(a),z+r*.36*sin(a),r*.055)}}
}
const puffs=(s,n,x,y,z,{size=.16,rise=1.1,rate=.7,color=0x6a6470,drift=.5}={})=>{for(let i=0;i<n;i++){const o=s.move(x,y,z,k=>k.p.put(geo.ball(1),color,0,0,0,1));s.tick(t=>{const k=(t*rate+i/n)%1;o.position.set(x+drift*k*k,y+rise*k,z-.2*k);o.scale.setScalar(size*(.25+1.1*k)*(1-k*k)+.001)})}};
const leafball=(k,c,x,y,z,r,q)=>{for(let i=0;i<5;i++){const a=i*G;k.put(geo.ball(1),tone(c,.86+.3*q()),x+r*.55*cos(a)*(i?1:0),y+r*.30*(q()-.3),z+r*.55*sin(a)*(i?1:0),r*(.55+.25*q()))}};

// ---- Limisaumainen soutuvene, vedetty telojen päälle rantaan
const bw=v=>.60*Math.pow(max(0,1-abs(v)**2.3),.75)+.012,sheer=v=>.50+.24*abs(v)**2.4,keel=v=>.10+.36*abs(v)**4.5;
const hull=(v,t,o=0)=>{const a=t*PI/2;return[(bw(v)+o)*Math.pow(sin(a),.82),lerp(keel(v),sheer(v),1-Math.pow(cos(a),.9))-o*.5*(1-t),v*1.72]};
export function boat(s,winter){
 const g=s.move(0,.10,0,h=>{const k=h.p,N=5;
  for(const e of[-1,1]){
   for(let i=0;i<N;i++){ // laudat limittyvät kuin oikeassa veneessä
    const c=i===N-1?0xf6efdc:i===N-2?0x2f7fa8:[0x8a4f28,0x9c5c30,0x82481f][i%3];
    k.sheet(1,18,(u,v)=>{const p=hull(v*2-1,(i+u)/N,.030*(1-u));return[e*p[0],p[1],p[2]]},(u,v)=>tone(c,.92+.14*abs(sin(v*37+i*5))));
   }
   k.sheet(6,18,(u,v)=>{const p=hull(v*2-1,u,-.028);return[e*p[0],p[1]+.022,p[2]]},(u,v)=>tone(0xc8935a,.86+.2*abs(sin(u*19+v*3))));
   const rail=[];for(let i=0;i<=12;i++){const v=i/6-1,p=hull(v,1);rail.push([e*p[0],p[1]+.02,p[2]])}k.tube(0xe0b070,rail,.032,.032,6,24);
   for(const v of[-.62,-.36,-.10,.16,.42,.66]){const rib=[];for(let i=0;i<=5;i++){const p=hull(v,i/5,-.045);rib.push([e*p[0],p[1]+.03,p[2]])}k.tube(0x9a6434,rib,.020,.020,4,8)}
   for(const z of[-.10,.62]){k.put(geo.ring(.25,8,PI),0x6a7078,e*(bw(z/1.72)+.01),sheer(z/1.72)+.05,z,[.045,.06,.05],PI,PI/2)}
   k.tube(0x7a4320,[[0,keel(e)+.02,e*1.70],[0,.52,e*1.80],[0,.84,e*1.86]],.050,.038,6,6);
  }
  k.beam(0x7a4320,[0,.09,-1.5],[0,.09,1.5],.040,1,6);
  for(const [z,w] of[[-.95,.60],[-.05,1.02],[.88,.70]]){k.box(0xd8a566,0,.40,z,w,.045,.24);k.box(0xb8804a,0,.37,z+.10,w*.94,.05,.03)}
  for(let i=-2;i<=2;i++)k.box(tone(0xb8804a,.9+.06*(i&1)),i*.10,.155,0,.088,.022,1.9);
  // Airot, äyskäri, köysikerä ja ongenvapa
  for(const e of[-1,1]){k.beam(0xe8c890,[e*.10,.46,-1.12],[e*.30,.52,1.35],.024,.9,6);k.sheet(2,4,(u,v)=>[e*(.30+.03*v)+(u-.5)*.15*sin(PI*min(1,.25+v*.8)),.52+.01*v,1.32+.52*v],(u,v)=>v>.62?0xe8543f:0xe8c890);k.beam(0x3a3440,[e*.205,.488,.18],[e*.225,.495,.42],.030,1,6)}
  k.put(geo.cyl(1.15,10),0xe8543f,.22,.24,-.52,[.10,.14,.10]);k.tube(0xf4f0e0,[[.10,.27,-.52],[.18,.46,-.52],[.34,.27,-.52]],.010,.010,4,8);
  for(let i=0;i<3;i++)k.put(geo.ring(.16,16),0xe0cda0,-.12,.19+i*.035,1.12,[.15-.012*i,.15-.012*i,.12],PI/2);
  // Nimi keulassa: kolme lumpeenlehteä ja silmä, jotta vene näkee sumussa
  for(const e of[-1,1]){const p=hull(-.80,.90,.02);h.u.put(geo.disc(14),0xffffff,e*(p[0]+.035),p[1],p[2],[.085,.060,1],0,e*(PI/2+.52*e*0)+0);k.put(geo.disc(10),0x1a1426,e*(p[0]+.045),p[1],p[2],.036,0,e*PI/2)}
  if(winter){k.sheet(8,12,(u,v)=>{const a=(v*2-1)*.93,b=bw(a)*.93;return[(u*2-1)*b,sheer(a)-.02+.16*sin(PI*u)*sin(PI*v),a*1.72]},SNOW)}
 });
 g.rotation.set(0,0,.10);
 for(const z of[-.85,.75]){s.p.beam(0x8a5a34,[-.85,.09,z],[.85,.09,z+.10],.09,.96,8);for(const e of[-1,1])s.p.put(geo.disc(8),0xe0b880,e*.852,.09,z+(e>0?.10:0),.084,0,e*PI/2)}
 s.p.beam(0x6a4a34,[-.2,0,2.55],[-.2,.52,2.50],.05,.85,6);s.p.tube(0xe0cda0,[[0,.80,1.90],[-.10,.42,2.20],[-.20,.42,2.50]],.016,.016,4,8);
 s.yaw=PI/2+.18;
}
// ---- Traktori: tyhjäkäynti 140 BPM, pakoputken läppä on hihat
export function tractor(s,winter){
 const RED=0xd23a2c,CREAM=0xf6ead0;
 if(winter){ // talviteloilla pressun alla
  s.p.sheet(18,10,(u,v)=>{const a=u*TAU,q=v,top=1.45+.28*cos(a*1)-.12*cos(2*a),r=q<.55?lerp(.02,.92,q/.55):lerp(.92,1.12+.06*sin(a*9),(q-.55)/.45),y=q<.55?top-.10*(q/.55)**2+.05*sin(a*4)*q:lerp(top-.10,.04,(q-.55)/.45);return[r*.82*sin(a),y,r*1.62*cos(a)+.15]},(u,v)=>floor(u*18)%2?0x3f7a58:0x4a8a64);
  s.p.sheet(14,4,(u,v)=>{const a=u*TAU,r=v*.86;return[r*.80*sin(a),1.60+.28*cos(a)*v-.12*cos(2*a)*v-.12*v*v,r*1.55*cos(a)+.15]},SNOW);
  for(const z of[-.8,.35,1.2])s.p.tube(0xe8c84a,[[-.98,.06,z],[-.84,1.2,z],[0,1.66,z],[.84,1.2,z],[.98,.06,z]],.022,.022,5,16);
  for(const [x,z] of[[-.72,-.75],[.72,-.75],[-.6,1.5],[.6,1.5]])s.p.put(geo.ball(1),0x8c8a92,x*1.5,.10,z,[.18,.13,.16]);s.yaw=.75;return;
 }
 for(const e of[-1,1]){wheel(s.p,e*.68,.74,-.55,.74,.36,CREAM,18);wheel(s.p,e*.50,.38,1.08,.38,.20,CREAM,12)}
 s.p.beam(0x3a3440,[-.6,.74,-.55],[.6,.74,-.55],.10);s.p.beam(0x3a3440,[-.45,.38,1.08],[.45,.38,1.08],.055);s.p.box(0x3a3440,0,.56,.35,.34,.26,1.5);
 const body=s.move(0,0,0,h=>{const k=h.p,HX=(u,z)=>{const a=(u-.5)*PI*1.12,n=.62;const c=cos(a),d=sin(a),w=.31-.045*max(0,z-.9);return[w*Math.sign(d)*Math.pow(abs(d),n),.72+.50*Math.sign(c)*Math.pow(abs(c),n)*(c>0?1:.3)]};
  // Pyöreä konepelti, raita ja jäähdyttimen säleikkö, joka hymyilee
  k.sheet(14,8,(u,v)=>{const z=lerp(.02,1.42,v),p=HX(u,z);return[p[0],p[1]+.02*sin(PI*v),z]},(u,v)=>abs(u-.5)<.07?CREAM:v>.12&&v<.62&&(u<.24||u>.76)&&floor(v*28)%2?0x9a2a20:RED);
  k.sheet(14,3,(u,v)=>{const p=HX(u,1.42);return[p[0]*(1-v),lerp(p[1],.95,v),1.42+.06*sin(v*PI/2)]},0xe4dcc8);
  for(let i=-3;i<=3;i++)k.box(0x4a4450,i*.066,.93+.0*i,1.49,.024,.46-.035*abs(i),.02);
  k.tube(0x3a3440,[[-.24,.70,1.50],[-.10,.63,1.53],[.10,.63,1.53],[.24,.70,1.50]],.028,.028,6,10);
  for(const e of[-1,1]){k.beam(0x3a3440,[e*.24,1.02,1.22],[e*.44,1.10,1.28],.025);k.put(geo.cyl(.72,14),RED,e*.44,1.12,1.25,[.135,.17,.135],-PI/2);k.put(geo.ring(.14,14),CREAM,e*.44,1.12,1.345,[.125,.125,.12]);h.g.put(geo.ball(1),0xfff0b0,e*.44,1.12,1.33,[.112,.112,.05]);k.put(geo.ball(0),0x2a2430,e*.44-.02,1.10,1.385,.036)}
  // Lokasuojat, penkki, ratti ja sateenvarjo
  for(const e of[-1,1])k.sheet(10,3,(u,v)=>{const a=lerp(-.62,2.35,u);return[e*lerp(.44,.92,v),.76+.83*sin(a)+.02*sin(PI*v),-.55+.83*cos(a)]},(u,v)=>v>.66?CREAM:RED);
  k.box(0x3a3440,0,.80,-.35,.60,.10,.80);k.beam(0x5a5460,[0,.85,-.62],[0,1.08,-.66],.045);k.sheet(8,5,(u,v)=>[(u-.5)*.46,1.10+.10*(2*u-1)**2+.22*max(0,v-.6)/.4+.02*sin(u*20),lerp(-.38,-.82,v)],0x2f7fa8);
  k.beam(0x3a3440,[0,1.02,.05],[0,1.30,-.14],.022);k.put(geo.ring(.10,18),0x2a2430,0,1.32,-.16,[.19,.19,.19],1.0);for(let i=0;i<3;i++)k.beam(0x6a6470,[0,1.31,-.15],[.18*sin(i*TAU/3),1.31+.09*cos(i*TAU/3),-.15+.14*cos(i*TAU/3)*-1*-.6],.012,1,4);
  k.beam(0xc89058,[-.42,.80,-.62],[-.42,2.55,-.66],.026,.9,6);
  h.c.sheet(16,4,(u,v)=>{const a=u*TAU,r=1.02*sin(v*1.25);return[-.42+r*sin(a),2.60-.36*(1-cos(v*1.25))*1.35-.05*v*abs(sin(a*4)),-.66+r*cos(a)]},(u,v)=>[0xffc83a,0xff5fa8,0x4fd8c0,0x7a4fd8,0xff8a2a,0xf6ead0,0x3f8fe0,0xd2473c][floor(u*16)%8]);k.put(geo.ball(1),0xffe07a,-.42,2.64,-.66,.055);
  // Moottorin kylki, kasettiradio ja evässäkki
  for(let i=0;i<4;i++)k.beam(0x8a8490,[.30,.66,.30+i*.17],[.36,.90,.30+i*.17],.030,1,6);k.beam(0x8a8490,[.36,.92,.26],[.36,.92,.85],.034);
  k.box(0x2a2436,-.34,1.03,.02,.10,.18,.30);for(const z of[-.06,.10]){h.u.put(geo.ring(.2,10),0x5fe8ff,-.395,1.03,z,[.052,.052,.1],0,PI/2)}h.g.box(0xffc83a,-.395,1.095,.02,.01,.02,.16);
  // Aura perässä
  k.beam(0x5a5460,[0,.52,-1.0],[0,.60,-2.0],.05);k.beam(0x2f7fa8,[-.55,.62,-1.45],[.45,.62,-2.05],.05);for(let i=0;i<3;i++){const x=-.42+i*.38,z=-1.53-i*.23;k.beam(0x2f7fa8,[x,.62,z],[x,.26,z-.04],.035);k.sheet(4,4,(u,v)=>[x-.06+.26*u*u+.03*v,.05+.34*v,z+.22-.34*u-.08*v*u],0xc4ccd4)}
 });
 const flap=s.move(.17,1.93,.62,k=>k.p.put(geo.disc(10),0x5a5460,0,0,.05,.062,-PI/2));
 body.add(flap);flap.position.set(.17,1.94,.57);
 const pipe=s.move(0,0,0,k=>{k.p.beam(0x5a5460,[.17,1.16,.62],[.17,1.92,.62],.050,.92,9);k.p.beam(0x7a7480,[.17,1.35,.62],[.17,1.66,.62],.085,1,10)});body.add(pipe);
 s.tick((t,e)=>{const b=t*140/60,q=b%1;body.position.y=.022*Math.exp(-6*q);body.rotation.z=.006*sin(b*PI);flap.rotation.x=-.2-.9*Math.exp(-7*((b*2)%1))*(b%1>.5?1:.55)});
 puffs(s,5,.17,2.0,.62,{size:.17,rate:.47,rise:1.25});s.label=2.9;s.yaw=1.42;
}
// ---- Suomen lippu: kangas laskee ja nousee tuulen mukana. Oikeat mittasuhteet 18 × 11.
export function flag(s){
 const H=7.2,W=3.0,L=W*11/18,nx=18,ny=11,pos=new Float32Array(nx*ny*18),rgb=new Float32Array(nx*ny*18),at=new Float32Array((nx+1)*(ny+1)*3),white=new T.Color(0xfbfcff),blue=new T.Color(0x174a9c);
 for(let i=0;i<4;i++)s.p.put(geo.ball(1),[0x8f8c90,0xa39c94][i%2],.30*cos(i*PI/2+.6),.07,.30*sin(i*PI/2+.6),[.22,.13,.20]);s.p.put(geo.cyl(.86,10),0x9c9aa0,0,.10,0,[.24,.20,.24]);
 s.p.beam(0xf4f4f2,[0,.1,0],[0,H,0],.070,.62,10);s.p.put(geo.ball(1),0xffc83a,0,H+.07,0,[.12,.10,.12]);s.p.box(0x9aa0a8,.08,1.15,0,.06,.16,.04);s.p.beam(0xd8d4c8,[.075,1.15,.02],[.055,H-.1,.02],.008,1,3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
 let o=0;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const c=i>=5&&i<8||j>=4&&j<7?blue:white;for(let k=0;k<6;k++,o+=3)c.toArray(rgb,o)}
 const cloth=new T.Mesh(g,mats.c);cloth.name='siniristi';cloth.castShadow=true;cloth.frustumCulled=false;s.group.add(cloth);
 // K108: aallon vaihe kertyy pienin askelin. Aika × vaihteleva tuuli kiihdyttäisi aallot myrskyksi, kun peli on ollut pitkään auki.
 let run=0,last=0;
 const wave=(t,e)=>{
  const wind=(e?.storm?1.45:1)*(.80+.18*sin(t*.23)+.10*sin(t*.61+1)),droop=max(0,.95-wind)*.8,turn=.66+.14*sin(t*.17);
  run+=max(0,min(.1,t-last))*(.9+2.9*wind*wind);last=t;
  for(let i=0;i<=nx;i++){const u=i/nx;for(let j=0;j<=ny;j++){
   const v=j/ny,q=(i*(ny+1)+j)*3,ph=u*6.4-run+v*1.1,amp=(.04+.15*u)*(.45+.65*wind),w=amp*sin(ph)+amp*.35*sin(ph*1.9+v*3),x=W*u*(1-.10*wind*u-.34*droop*u),y=-L*v-droop*.95*u*u*W*.62-.05*u*sin(ph*.6);
   at[q]=x*cos(turn)+w*sin(turn)+.05;at[q+1]=H-.12+y;at[q+2]=-x*sin(turn)+w*cos(turn)}}
  let o=0;const c=(i,j)=>{const q=(i*(ny+1)+j)*3;pos[o++]=at[q];pos[o++]=at[q+1];pos[o++]=at[q+2]};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){c(i,j);c(i,j+1);c(i+1,j+1);c(i,j);c(i+1,j+1);c(i+1,j)}
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();
 };
 wave(0);s.tick(wave);s.label=H+.4;
}
// ---- Keikkapaku ja kiertuebussi samasta korista
function wagon(s,{len,h,w,body,roof,stripe,windows,winter,load}){
 const k=s.p,z0=-len/2,z1=len/2,R=.40;for(const e of[-1,1])for(const z of[z0+len*.20,z1-len*.17])wheel(k,e*(w/2-.10),R,z,R,.24,0xf2ead8,12);
 const sec=(u,v)=>{const a=u*PI,x=-cos(a),q=Math.pow(max(0,sin(a)),.34);return[Math.sign(x)*Math.pow(abs(x),.42)*w/2*(1-.10*max(0,q-.7)),lerp(.42,h,q)]};
 k.sheet(20,len>5?18:12,(u,v)=>{const p=sec(u),n=min(1,min(v,1-v)*9);return[p[0]*lerp(.90,1,Math.sqrt(n)),.42+(p[1]-.42)*lerp(.93,1,Math.sqrt(n)),lerp(z0,z1,v)]},(u,v,x,y)=>y>h-.16?roof:body);
 // Aaltoraidat ja ajo-ovi
 for(const e of[-1,1]){for(const [i,c] of stripe.entries())k.sheet(26,1,(u,v)=>[e*(w/2+.012+.002*i),.80+.17*i-.17*v+.09*sin(u*len*2.4)+.17,lerp(z0+.12,z1-.12,u)],c);k.sheet(1,1,(u,v)=>[e*(w/2+.006),lerp(.46,h*.84,v),z1-len*.10-(1-u)*.62],tone(body,.90));k.box(0xe8e4d8,e*(w/2+.02),h*.50,z1-len*.10-.52,.02,.03,.12)}
 for(const e of[-1,1])k.sheet(20,2,(u,v)=>{const p=sec(u);return[p[0]*.90*(1-v),lerp(.42+(p[1]-.42)*.93,.42,v),e*(len/2+.04*sin(v*PI))]},body);k.box(0x2a2430,0,.40,0,w*.94,.08,len*.98);
 for(const e of[-1,1])for(const [a,b] of windows){k.box(0x2a3448,e*(w/2-.005),h*.70,lerp(z0,z1,(a+b)/2),.03,h*.27,(b-a)*len+.06);s.g.box(0x9fd4e4,e*(w/2+.008),h*.70,lerp(z0,z1,(a+b)/2),.02,h*.22,(b-a)*len-.04)}
 k.box(0x2a3448,0,h*.70,z1+.03,w*.84,h*.32,.05);s.g.box(0xa8dcea,0,h*.70,z1+.06,w*.78,h*.27,.02);k.box(0x2a3448,0,h*.70,z1+.075,.03,h*.27,.01);
 for(const e of[-1,1]){k.put(geo.ring(.18,14),0xf2ead8,e*w*.33,.80,z1+.055,[.14,.14,.2]);s.g.put(geo.disc(12),0xfff0b0,e*w*.33,.80,z1+.07,.12);s.g.box(0xff4a3a,e*w*.38,.85,z0-.06,.14,.10,.02);k.beam(0x2a2430,[e*w*.5,h*.62,z1-.25],[e*(w*.5+.16),h*.68,z1-.18],.015,1,4);k.box(0x2a2430,e*(w*.5+.18),h*.68,z1-.18,.05,.20,.12)}
 k.box(0xd8d4cc,0,.46,z1+.08,w*.98,.14,.10);k.box(0xd8d4cc,0,.46,z0-.08,w*.98,.14,.10);k.box(0x3a3440,0,.62,z1+.06,w*.42,.10,.03);
 load?.(k,h,z0,z1);if(winter)k.sheet(8,10,(u,v)=>[(u-.5)*w*.92,h-.02+.13*sin(PI*u)*Math.pow(sin(PI*v),.4),lerp(z0+.1,z1-.1,v)],SNOW);
}
const van=(s,winter)=>{wagon(s,{len:3.9,h:1.95,w:1.62,body:0xf09a3a,roof:0xf6ead0,stripe:[0xf6ead0,0x2f8f9a],windows:[[.62,.80],[.12,.30],[.36,.54]],winter,load(k,h){for(const x of[-.55,.55])k.beam(0x6a6470,[x,h+.10,-1.4],[x,h+.10,.6],.022);for(const z of[-1.2,-.3,.5])k.beam(0x6a6470,[-.6,h+.10,z],[.6,h+.10,z],.022);k.box(0x2a2436,-.18,h+.42,-.85,.70,.60,.62);k.put(geo.ring(.16,16),0xff5fa8,-.18,h+.42,-.53,[.22,.22,.2]);k.put(geo.disc(14),0x4a445c,-.18,h+.42,-.532,.19);k.box(0xb8804a,.36,h+.25,.1,.45,.26,.5);k.beam(0x7a4fd8,[.1,h+.18,-1.3],[.5,h+.18,-.3],.09,1,8)}});s.g.box(0xffd84a,0,2.02,1.55,.6,.16,.06);s.yaw=PI/2-.2;s.label=2.9};
const bus=(s,winter)=>{wagon(s,{len:6.4,h:2.55,w:1.95,body:0x5a3fa0,roof:0x35246a,stripe:[0xff5fa8,0xffc83a],windows:[[.06,.19],[.22,.35],[.38,.51],[.54,.67],[.72,.84]],winter,load(k,h,z0){k.box(0x35246a,0,h+.10,-1.2,1.1,.22,2.2);k.put(geo.dome(12),0xd8d4cc,.3,h+.02,1.3,[.32,.22,.32])}});
 for(const e of[-1,1])for(let i=0;i<4;i++){const z=-2.4+i*1.45;s.u.put(geo.ring(.16,14),[0x7dffe0,0xffe04a,0xff8ad0,0x9aff6a][i],e*.985,1.02,z,[.20,.20,.1],0,PI/2);s.u.put(geo.disc(12),0xffffff,e*.99,1.02,z,.10,0,e*PI/2);s.p.put(geo.disc(8),0x1a1426,e*.995,1.02,z,.045,0,e*PI/2)}
 letters(s.g,'KEIKALLE',0xffe07a,0,2.33,3.24,.034,.03);s.yaw=PI/2;s.label=3.2};

// ---- Metsän ja pihan muut esteet
const trunkTree=(k,c,h,r,lean=0)=>{k.tube(c,[[0,0,0],[lean*.3,h*.35,.03],[lean*.7,h*.7,-.03],[lean,h,0]],r,r*.55,9,10);for(let i=0;i<5;i++){const a=i*TAU/5+.3;k.beam(c,[r*.5*cos(a),.16,r*.5*sin(a)],[r*2.1*cos(a),-.03,r*2.1*sin(a)],r*.42,.4,5)}};
const post=(s,h)=>s.p.beam(0x7a5236,[0,0,0],[0,h,0],.055,.9,6);
export const odds={
 boat,tractor,flag,img59:van,img60:bus,pispala_puutalo_1:cottage,
 kelo(s,winter){const q=seeded(3);trunkTree(s.p,0xb4a998,4.1,.24,.14);for(let i=0;i<7;i++){const a=i*G,y=1.5+i*.36,l=.75-.06*i;s.p.tube(tone(0xa89c8a,.9+.2*q()),[[.1,y,0],[.1+l*.6*cos(a),y+.16,l*.6*sin(a)],[.1+l*cos(a),y+.05+.3*q(),l*sin(a)]],.055,.018,5,5)}s.p.put(geo.ball(1),0x3a2c26,.09,2.05,.20,[.10,.14,.06]);
  if(winter)cap(s,.14,4.05,0,.17,.12,.17);const b=s.move(.10,2.55,.23,k=>{k.p.put(geo.ball(1),0x1c1a24,0,0,0,[.075,.15,.075],.25);k.p.put(geo.ball(1),0xf4efe6,0,-.01,-.035,[.05,.11,.05],.25);k.p.put(geo.ball(1),0xe03a2a,0,-.13,0,[.055,.06,.05]);k.p.box(0x1c1a24,0,-.21,-.05,.06,.16,.02,.5)}),h=s.move(0,.17,.02,k=>{k.p.put(geo.ball(1),0x1c1a24,0,0,0,.062);k.p.put(geo.ball(0),0xe03a2a,0,.05,.01,[.05,.035,.05]);k.p.put(geo.cyl(.1,4),0x8a8490,0,0,-.10,[.016,.12,.016],-PI/2);for(const e of[-1,1])k.p.put(geo.ball(0),0xffffff,e*.045,.015,-.03,.014)});b.add(h);b.rotation.y=0;s.tick(t=>{const k=(t%3.2);h.rotation.x=k<.9?.35*abs(sin(k*42)):0;h.position.z=.02-(k<.9?.03*abs(sin(k*42)):0)})},
 strike(s,winter){for(const e of[-1,1])s.p.tube((e>0?0x2e2624:0x3a302a),[[e*.05,0,0],[e*.12,.9,0],[e*(.20+.1*(e>0)),1.8,.02],[e*.42,e>0?2.9:2.3,0]],.19,.05,7,8);s.p.sheet(2,6,(u,v)=>[(u-.5)*.22*(1-v)+.0,.25+1.5*v,.17-.05*v],0xe8a860);for(let i=0;i<5;i++)s.g.put(geo.ball(0),0xff8a2a,.05*cos(i*3),.25+i*.27,.185,.022);for(const [a,y] of[[.5,1.3],[2.6,1.7],[4,1.1]])s.p.beam(0x2e2624,[0,y,0],[.6*cos(a),y+.28,.6*sin(a)],.05,.3,5);if(winter)cap(s,-.42,2.3,0,.10,.07,.10);else puffs(s,3,.40,2.85,0,{size:.13,rate:.25,color:0x9a96a0,rise:.9,drift:.25})},
 mound(s,winter){s.p.put(geo.ball(2),(x,y,z)=>winter?SNOW:y>.20?0x8a6440:tone(0x6b4a2e,.85+.3*abs(sin(x*31+z*23))),0,.02,0,[.72,.34,.52]);s.p.beam(0xc89058,[.34,.1,.05],[.36,1.15,.05],.028);s.c.sheet(3,2,(u,v)=>[.37+.44*u,1.12-.30*v*(1-.3*u),.05+.05*sin(u*5)],0xe03a2c);s.p.beam(0xb8804a,[-.45,.05,.42],[-.60,.98,.20],.022);s.p.box(0x9aa4b0,-.42,.12,.46,.20,.28,.03,-.25)},
 hatch(s,winter){s.p.box(0x5a3a2a,0,.13,0,1.36,.26,1.30);for(let i=0;i<6;i++)s.p.box(i%2?0xb07a48:0xc48c58,-.52+i*.208,.30,.02,.19,.07,1.16,.10);s.p.box(0x3a3440,0,.36,.02,.02,.02,1.14,.10);for(const z of[-.36,.38])for(const e of[-1,1])s.p.box(0x3a3440,e*.40,.355-.10*z*.9,z,.46,.03,.09,.10);for(const e of[-1,1])s.p.put(geo.ring(.2,10),0xe0b84a,e*.12,.37,.10,[.07,.07,.1],PI/2-.1);for(const [x,c] of[[-.52,0xe8543f],[-.34,0x7a3f8a]]){s.p.put(geo.cyl(1,10),c,x,.10,.86,[.08,.17,.08]);s.p.put(geo.cyl(1,10),0xf6ead0,x,.21,.86,[.085,.05,.085])}if(winter)s.p.box(SNOW,0,.38,-.05,1.38,.10,1.2,.10)},
 duck(s,winter){for(let i=0;i<13;i++){const a=i*G,d=.18+.10*(i%5),h=.75+.09*(i%4);s.p.sheet(1,3,(u,v)=>[d*cos(a)*1.5+(u-.5)*.05*(1-v)+.10*v*v*cos(a),h*v,d*sin(a)+.08*v*v],winter?0xd8c890:i%2?0x6fa844:0x5a9440)}const o=s.move(.35,.10,.32,k=>{k.p.put(geo.ball(2),0xffd23a,0,.10,0,[.19,.15,.25]);k.p.put(geo.ball(2),0xffd23a,0,.33,.13,.135);k.p.put(geo.ball(1),0xff8a2a,0,.30,.27,[.075,.032,.08]);k.p.put(geo.ball(1),0xf0b82a,0,.17,-.24,[.07,.07,.08]);for(const e of[-1,1]){k.p.put(geo.ball(0),0x18121e,e*.065,.37,.235,.026);k.p.put(geo.ball(1),0xf5c42e,e*.17,.13,-.02,[.05,.08,.14])}});o.rotation.y=.7;s.tick(t=>{o.position.y=.07+.03*sin(t*1.7);o.rotation.z=.10*sin(t*1.3)})},
 deco_bed(s,winter,e,q){s.p.box(0x8a5a34,0,.14,0,1.42,.26,.46);s.p.box(0xa8703e,0,.27,0,1.50,.05,.54);s.p.box(0x4a3226,0,.28,0,1.36,.06,.40);if(winter){s.p.put(geo.ball(1),SNOW,0,.30,0,[.70,.14,.22]);return}for(let i=0;i<15;i++){const x=-.62+i*.088,z=.13*sin(i*2.7),h=.24+.16*q();s.p.beam(0x4f9038,[x,.28,z],[x+.03*sin(i),.28+h,z],.013,1,3);s.p.put(geo.ball(0),0x5aa040,x+.04,.34,z,[.07,.05,.06]);const c=e==='autumn'?[0xe0662a,0xffc83a,0xb84a8a][i%3]:[0xff5fa8,0xffd84a,0xffffff,0xb87aff][i%4];for(let j=0;j<5;j++)s.p.put(geo.ball(0),c,x+.045*cos(j*TAU/5),.28+h,z+.045*sin(j*TAU/5),[.036,.024,.036]);s.p.put(geo.ball(0),0xffb52e,x,.295+h,z,.024)}},
 deco_lant(s,winter){post(s,1.24);s.p.beam(0x7a5236,[-.02,1.18,0],[.26,1.24,0],.032);s.p.beam(0x3a3440,[.22,1.23,0],[.22,1.12,0],.008,1,3);const o=s.move(.22,1.12,0,k=>{k.g.put(geo.cyl(.86,8),0xffc85a,0,-.16,0,[.075,.19,.075]);k.p.put(geo.cyl(.2,8),0x3a4a58,0,-.02,0,[.12,.09,.12]);k.p.put(geo.cyl(1,8),0x3a4a58,0,-.27,0,[.095,.04,.095]);for(let i=0;i<4;i++)k.p.beam(0x3a4a58,[.082*cos(i*PI/2),-.27,.082*sin(i*PI/2)],[.075*cos(i*PI/2),-.05,.075*sin(i*PI/2)],.009,1,3)});s.tick(t=>{o.rotation.z=.10*sin(t*1.3);o.rotation.x=.05*sin(t*1.9)});if(winter)cap(s,0,1.24,0,.09,.07,.09)},
 deco_wood(s,winter,e,q){for(const x of[-.72,.72])s.p.beam(0x7a5236,[x,0,0],[x,.92,0],.045);s.p.box(0x7a5236,0,.05,0,1.5,.07,.42);for(let r=0;r<4;r++)for(let i=0;i<7-(r===3?1:0);i++){const x=-.60+i*.198+(r%2)*.09,y=.18+r*.175,c=tone(0x9a6a40,.85+.3*q());if(x>.66)continue;s.p.beam(c,[x,y,-.24],[x,y,.22],.092,1,7);s.p.put(geo.disc(7),0xf0cc90,x,y,.224,.084);s.p.put(geo.ring(.12,8),0xc89858,x,y,.226,[.05,.05,.05])}if(winter)s.p.put(geo.ball(1),SNOW,0,.84,0,[.74,.12,.26]);else s.p.sheet(4,1,(u,v)=>[(u-.5)*1.62,.98-.10*v+.01*sin(u*9),lerp(-.32,.34,v)],(u)=>floor(u*4)%2?0x3f7a58:0x4a8a64)},
 deco_line(s,winter){const L=2.5;for(const x of[0,L]){s.p.beam(0x7a5236,[x,0,0],[x,1.78,0],.05,.9,6);s.p.beam(0x7a5236,[x,1.70,-.22],[x,1.70,.22],.028)}for(const z of[-.18,.18]){const p=[];for(let i=0;i<=8;i++)p.push([L*i/8,1.72-.16*sin(PI*i/8),z]);s.p.tube(0xe8e4d8,p,.007,.007,3,8)}
  const wash=(x,z,c,kind,i)=>{const w=kind==='paita'?.50:.30,h=kind==='lakana'?.78:kind==='housut'?.62:.44,o=s.move(x,1.72-.16*sin(PI*x/L),z,k=>{k.c.sheet(4,4,(u,v)=>{const bell=kind==='paita'&&v<.34?1:kind==='paita'?.62:kind==='lakana'?1.9:1;return[(u-.5)*w*bell,-h*v,.03*sin(u*7+v*4)]},(u,v)=>kind==='housut'&&v>.36&&abs(u-.5)<.13?0:typeof c==='function'?c(u,v):c);for(const e of[-1,1])k.p.box(0xf0c84a,e*w*.38,.01,0,.03,.07,.03)});s.tick(t=>{o.rotation.x=(winter?.03:.24)*sin(t*1.8+i*.9)+.06*sin(t*4+i)})};
  wash(.42,.18,0xff5fa8,'paita',0);wash(1.02,.18,(u,v)=>[0xffc83a,0xff7ab0,0x5fd8e0,0x9a6ae0][floor((Math.hypot(u-.5,v-.5)*2+Math.atan2(v-.5,u-.5)/TAU*2+4)*2)%4],'lakana',1);wash(1.62,.18,0x3f6a9a,'housut',2);wash(2.12,.18,0xf4f4ee,'paita',3);wash(.7,-.18,0x7dd06a,'housut',4);wash(1.8,-.18,(u,v)=>floor(v*4)%2?0xe8543f:0xf6ead0,'lakana',5)},
 box(s){const crate=(x,y,z,q,a,c)=>s.p.inside(x,y,z,a,()=>{s.p.box(c,0,q/2,0,q*.94,q*.94,q*.94);for(const e of[-1,1])for(const f of[-1,1]){s.p.box(tone(c,1.2),e*q*.44,q/2,f*q*.44,q*.12,q,q*.12);s.p.box(tone(c,1.2),0,q/2+e*q*.44,f*q*.46,q,q*.12,q*.06);s.p.box(tone(c,1.2),f*q*.46,q/2+e*q*.44,0,q*.06,q*.12,q)}});crate(0,0,0,.62,.15,0xb5763f);crate(.12,.62,-.02,.42,-.35,0xc48a4e);crate(-.55,0,.22,.36,.5,0xa86a38);for(let i=0;i<5;i++)s.p.put(geo.ball(1),[0xe8543f,0x7ab84a][i%2],-.55+.09*cos(i*G),.38,.22+.09*sin(i*G),.065)},
 ant(s,winter){s.p.put(geo.ball(2),(x,y,z)=>winter?SNOW:tone(0x8a6038,.78+.5*abs(sin(x*41+y*17+z*37))),0,-.05,0,[.92,.98,.84]);if(winter)return;const q=seeded(8);for(let i=0;i<60;i++){const a=q()*TAU,v=q()*1.3,r=.92*cos(v),y=.92*sin(v),x=r*cos(a),z=r*.92*sin(a);s.p.beam([0xb88850,0x6a4426,0x9a7040][i%3],[x,y,z],[x+.16*(q()-.5),y+.09*q(),z+.16*(q()-.5)],.011,1,3)}for(let i=0;i<14;i++){const o=s.move(0,0,0,k=>{for(const [z,r] of[[0,.022],[.04,.016],[-.045,.026]])k.p.put(geo.ball(0),0x3a1a14,0,.02,z,r);if(i%4===0)k.p.put(geo.ball(0),0x7ab84a,0,.06,.02,[.05,.015,.04])});s.tick(t=>{const k=(t*.09*(1+.3*(i%3))+i/14)%1,a=i*G+k*1.4,v=1.25*(i%2?k:1-k),r=.96*cos(v);o.position.set(r*cos(a),.96*sin(v)-.03,r*.92*sin(a));o.rotation.set(0,-a+(i%2?PI:0),0)})}},
 big(s,winter,season){const q=seeded(21);trunkTree(s.p,0x7a5236,2.4,.30);for(let i=0;i<6;i++){const y=1.55+i*.62,r=1.55-.23*i;s.p.sheet(14,2,(u,v)=>{const a=u*TAU+i*.4,R=lerp(.10,r*(1+.10*(floor(u*14+.01)%2)),v);return[R*sin(a),y+.95-1.0*v+.10*v*(floor(u*14+.01)%2),R*cos(a)]},(u,v)=>winter&&v<.75?SNOW:tone([0x1f5f48,0x287552,0x328c58][i%3],.9+.25*q()))}
  s.p.beam(0x7a5236,[.2,1.75,.5],[1.35,1.95,1.05],.055,.5,6);if(season==='spring'||season==='summer'){const b=s.move(1.15,2.02,.97,k=>{k.p.put(geo.ball(1),0x7a8490,0,.10,0,[.10,.10,.18],-.3);k.p.put(geo.ball(1),0x8a94a0,0,.22,.13,.078);k.p.put(geo.cyl(.1,4),0xffb52e,0,.21,.22,[.02,.08,.02],PI/2);k.p.box(0x4a5460,0,.08,-.24,.09,.025,.22,.25);for(let i=0;i<4;i++)k.p.box(0xe8e4dc,0,.03,-.02+i*.045,.15,.02,.018);for(const e of[-1,1])k.p.put(geo.ball(0),0x1a1218,e*.055,.245,.175,.016)});b.rotation.y=.7;s.tick(t=>{const k=t%4,c=k<1.5?abs(sin(k*PI/.75)):0;b.rotation.x=.38*c;b.position.y=2.02-.03*c})}},
 shroom(s,winter){for(const [x,z,h,r] of[[0,0,.85,.56],[.52,.25,.42,.28],[-.42,.34,.30,.21]]){s.p.tube(0xe8f0d8,[[x,0,z],[x+.04,h*.5,z],[x,h,z]],r*.28,r*.20,9,6);s.u.sheet(16,5,(u,v)=>{const a=u*TAU,q=v*1.5;return[x+r*sin(q)*sin(a),h-.05+r*.72*cos(q)-r*.05,z+r*sin(q)*cos(a)]},(u,v)=>v>.8?0x2f8f4a:0x5fe05a);s.p.put(geo.disc(16),0xd8f0c0,x,h,z,r*.95,PI/2);for(let i=0;i<7;i++){const a=i*G,q=.3+.9*(i/7);s.u.put(geo.ball(1),0xf4ffd0,x+r*sin(q)*sin(a),h-.05+r*.70*cos(q),z+r*sin(q)*cos(a),[r*.12,r*.06,r*.12])}}for(let i=0;i<6;i++){const o=s.move(0,0,0,k=>k.g.put(geo.ball(0),0xb8ff8a,0,0,0,.028));s.tick(t=>{const k=(t*.12+i/6)%1,a=i*2.1+t*.4;o.position.set(.7*cos(a),.3+1.1*k,.7*sin(a));o.scale.setScalar(sin(PI*k)+.01)})}if(winter)cap(s,0,1.18,0,.30,.09,.30)},
 cache(s,winter){s.p.put(geo.cyl(.86,12),(x,y,z)=>tone(0x7a5236,.8+.4*abs(sin(Math.atan2(z,x)*9))),0,.27,0,[.42,.54,.42]);s.p.put(geo.disc(12),0xe8c48a,0,.545,0,.36,-PI/2);for(const r of[.12,.22,.30])s.p.put(geo.ring(.05,16),0xb88850,0,.548,0,[r,r,.06],PI/2);s.p.put(geo.disc(10),0x1a1210,.16,.20,.395,[.15,.17,1],0,.38);s.g.box(0x5fc8ff,.17,.15,.41,.16,.10,.05,0,.38);if(winter)cap(s,0,.54,0,.40,.13,.40)},
 // Viitta: nuoli ja rypäleterttu. Jörön luo ei eksy.
 jsign(s,winter){post(s,1.5);s.p.plate([-.52,-.17,.42,-.17,.66,0,.42,.17,-.52,.17],.07,0xc58b52,.02,1.18,.035);s.p.plate([-.46,-.02,.36,-.02,.36,.0,-.46,.0],.01,0x8a5a30,.02,1.05,.11);const g=(x,y)=>{for(const [a,b] of[[-.06,.04],[0,.05],[.06,.04],[-.03,-.02],[.03,-.02],[0,-.08]])s.p.put(geo.ball(1),0x7a3f9a,x+a,y+b,.13,.040);s.p.put(geo.ball(0),0x5aa040,x+.03,y+.12,.13,[.06,.03,.03])};g(-.28,1.19);s.p.plate([0,-.05,.24,-.05,.24,-.11,.38,.0,.24,.11,.24,.05,0,.05],.015,0xf6ead0,.02,1.19,.108);for(const x of[-.16,.18])s.p.put(geo.ball(1),0x7a9a4a,x,.06,.08,[.13,.10,.11]);if(winter)s.p.box(SNOW,.05,1.38,.07,1.1,.07,.13);s.yaw=.35},
 // Lasten puumaja: liput, köysitikkaat ja lyhty
 jtree(s,winter,season,q){trunkTree(s.p,0x7a5236,3.4,.32,.1);const C=season==='autumn'?0xd87a2a:season==='winter'?0:0x5a9a3a;for(const [a,y] of[[.4,2.7],[2.4,2.9],[4.4,3.0]]){s.p.tube(0x7a5236,[[.08,y,0],[.8*cos(a),y+.5,.8*sin(a)],[1.25*cos(a),y+.95,1.25*sin(a)]],.12,.05,6,5);if(C)leafball(s.p,C,1.3*cos(a),y+1.15,1.3*sin(a),.72,q);else cap(s,1.25*cos(a),y+.95,1.25*sin(a),.18,.08,.18)}if(C)leafball(s.p,C,.1,4.35,0,.95,q);
  for(let i=0;i<7;i++)s.p.box(tone(0xb8804a,.88+.05*(i%3)),-.78+i*.26,1.62,.25,.24,.07,1.55);for(const [x,z] of[[-.8,.95],[.8,.95]])s.p.beam(0x7a5236,[x,1.6,z],[x*.25,.75,.12],.05);
  s.p.box(0xd8a060,-.05,2.15,.10,1.15,1.0,.95);for(let i=0;i<6;i++)s.p.box(0xb87c42,-.53+i*.192,2.15,.58,.02,.98,.02);s.p.box(0x4a2c1a,.24,2.03,.59,.34,.74,.03);s.g.box(0xffd36a,-.28,2.25,.59,.32,.30,.03);s.p.box(0x4a2c1a,-.28,2.25,.61,.03,.30,.02);s.p.box(0x4a2c1a,-.28,2.25,.61,.32,.03,.02);
  for(const e of[-1,1])s.p.sheet(4,3,(u,v)=>[-.05+e*lerp(0,.82,u),3.08-.52*u,lerp(-.52,.74,v)],(u,v)=>floor(v*3+u*4)%2?0xc8402f:0xa83026);s.p.beam(0x7a5236,[-.6,3.0,.3],[-.6,3.95,.3],.02);const f=s.move(-.6,3.9,.3,k=>k.c.plate([0,0,.46,-.14,0,-.28],.012,0x5fd8e0));s.tick(t=>{f.rotation.y=.4*sin(t*2.3)});
  for(const e of[-1,1])s.p.tube(0xe0cda0,[[.62+e*.14,1.62,1.0],[.70+e*.14,.85,1.12],[.78+e*.14,.04,1.2]],.014,.014,4,6);for(let i=0;i<6;i++)s.p.beam(0xc89058,[.49+.026*i,.20+i*.235*1,1.19-.03*i],[.93-.0*i+.0,.20+i*.235,1.19-.03*i],.020,1,5);const sw=s.move(-.95,3.05,.55,k=>{for(const e of[-1,1])k.p.beam(0xe0cda0,[e*.17,0,0],[e*.17,-2.35,0],.011,1,3);k.p.put(geo.ring(.32,14),0x2e2934,0,-2.42,0,[.24,.24,.24],PI/2)});s.tick(t=>{sw.rotation.x=.16*sin(t*1.5)})},
 jswords(s,winter){s.p.put(geo.cyl(.9,12),0x7a5236,0,.26,0,[.40,.52,.40]);s.p.put(geo.disc(12),winter?SNOW:0xe8c48a,0,.525,0,.36,-PI/2);for(const [e,a] of[[-1,.32],[1,-.28]])s.p.inside(e*.13,.50,.02,0,()=>{s.p.box(0xe8c890,-a*.55,.62,0,.085,1.15,.035,0,0,a);s.p.box(0x7a5236,-a*.22,.27,0,.30,.06,.06,0,0,a);s.p.put(geo.ball(1),0xe8543f,-a*1.12,1.20,0,.045)});const d=s.move(.50,.36,.34,k=>{k.p.put(geo.cyl(1,20),0xc8402f,0,0,0,[.38,.05,.38],PI/2);for(let i=0;i<4;i++)k.p.put(new T.CircleGeometry(.36,5,i*PI/2,PI/4),0xffc83a,0,0,.03);k.p.put(geo.ring(.09,20),0x8a8490,0,0,.02,[.37,.37,.4]);k.p.put(geo.dome(10),0xc4ccd4,0,0,.02,[.11,.09,.11],PI/2)});d.rotation.set(-.32,.35,0)},
 jgarden(s,winter,season,q){for(let r=0;r<4;r++){const z=.35+r*.68;s.p.sheet(12,3,(u,v)=>[lerp(-2.15,2.15,u),.02+.13*sin(PI*v)*(.9+.1*sin(u*40)),z+(v-.5)*.44],winter?SNOW:(u,v)=>tone(0x6a4a30,.85+.3*abs(sin(u*51+v*9))));if(winter)continue;for(let i=0;i<9;i++){const x=-1.95+i*.488,h=season==='spring'?.4:1;if(r===0){for(let j=0;j<6;j++){const a=j*TAU/6;s.p.sheet(1,2,(u,v)=>[x+cos(a)*.21*v*h-sin(a)*(u-.5)*.13,.13+.16*sin(v*2.2)*h,z+sin(a)*.21*v*h+cos(a)*(u-.5)*.13],j%2?0x6fbf4a:0x8ad860)}s.p.put(geo.ball(1),0xb8f08a,x,.20,z,.075*h)}
   else if(r===1){s.p.beam(0xb8905a,[x,.1,z],[x,.1+.95*h,z],.013,1,3);for(let j=0;j<4;j++)s.p.put(geo.ball(0),0x4a8a3a,x+.07*cos(j*2),.22+j*.18*h,z+.07*sin(j*2),[.12,.08,.10]);if(h===1)for(let j=0;j<4;j++)s.p.put(geo.ball(1),j%2?0xe8402a:0xf07a2a,x+.09*cos(j*2.4+i),.26+j*.17,z+.10*abs(sin(j*2.4+i)),.050)}
   else if(r===2){for(let j=0;j<5;j++){const a=j*TAU/5+i;s.p.sheet(1,2,(u,v)=>[x+.10*v*cos(a)+(u-.5)*.03,.12+.30*v*h,z+.10*v*sin(a)],0x5aa040)}if(h===1)s.p.put(geo.cyl(1.2,7),0xf0802a,x,.12,z,[.036,.08,.036])}
   else if(i%2===0){s.p.tube(0x4a8a3a,[[x,.1,z],[x+.2,.16,z+.12],[x+.45,.12,z+.02]],.018,.012,4,5);if(h===1)for(let j=0;j<8;j++)s.p.put(geo.ball(1),j%2?0xf08a2a:0xe0721e,x+.20+.10*cos(j*TAU/8),.20,z+.10*sin(j*TAU/8),[.10,.13,.10]);s.p.put(geo.ball(0),0x5aa040,x,.17,z,[.16,.06,.14])}}}
  for(let i=0;i<=12;i++){const x=-2.3+i*.383;s.p.beam(0xd8c8a0,[x,0,3.05],[x,.52+.03*sin(i*3),3.05],.030,.7,5)}s.p.beam(0xd8c8a0,[-2.35,.36,3.05],[2.35,.36,3.05],.018)},
 jvines(s,winter,season,q){const n=4;for(let i=0;i<=n;i++)s.p.beam(0x7a5236,[(i-n/2)*1.3,0,0],[(i-n/2)*1.3,1.32,0],.045,.85,6);for(const y of[.70,1.18])s.p.beam(0x6a6470,[-n*.65,y,0],[n*.65,y,0],.008,1,3);
  for(let i=0;i<n;i++){const x=(i-n/2+.5)*1.3;s.p.tube(0x6a4a32,[[x,0,0],[x+.05,.35,.02],[x-.04,.72,0],[x+.02,1.16,0]],.048,.024,6,7);for(const e of[-1,1])s.p.tube(0x6a4a32,[[x,.72,0],[x+e*.3,.78,.02],[x+e*.58,.71,0]],.024,.012,5,4);if(winter){cap(s,x,1.16,0,.20,.07,.10);continue}
   const c=season==='autumn'?[0xd8552a,0xe89a2e,0xb83a3a]:season==='spring'?[0x8ad060,0xa8e070]:[0x3f8a3a,0x55a548,0x347a34],m=season==='spring'?10:20;for(let j=0;j<m;j++){const a=q()*1.16-.58,y=.60+.72*q(),z=.10*(q()-.5)+.05,r=.10+.05*q();s.p.sheet(3,2,(u,v)=>{const w=(u-.5)*2*r*sin(PI*(.18+.75*v));return[x+a+w,y-r*1.5*v+.02*abs(u-.5),z+.05*v+.04*abs(u-.5)]},tone(c[j%c.length],.88+.3*q()))}
   if(season!=='spring')for(let g=0;g<3;g++){const X=x-.40+g*.40,Y=.60+.06*(g%2),C=season==='autumn'?0x4a2468:g%2?0x7a2f9a:0x5a2a8a;for(const [a,b,d] of[[-.05,0,0],[.05,0,0],[0,.01,.05],[-.03,-.075,.02],[.035,-.075,.02],[0,-.145,.02],[0,-.20,.02]])s.p.put(geo.ball(1),C,X+a,Y+b,.10+d,.046)}}},
 jepa(s,winter){for(const x of[-.62,.62])s.p.beam(0x7a5236,[x,0,0],[x,1.35,0],.06,.9,6);for(let i=0;i<6;i++)s.p.box(tone(0xa87042,.86+.08*(i%3)),0,.42+i*.20,-.05,1.5,.185,.05);for(const e of[-1,1])s.p.sheet(3,1,(u,v)=>[e*.95*u,1.86-.36*u,lerp(-.35,.38,v)],winter?SNOW:0x5a9a34);s.p.box(0x1a1622,0,1.30,.02,1.22,.40,.05);letters(s.g,'EPÄTIKIS',0xffd84a,0,1.32,.055,.022,.012);
  const d=s.move(0,.76,.05,k=>{k.p.put(geo.cyl(1,26),0xe8b428,0,0,0,[.27,.025,.27],PI/2);for(const r of[.12,.17,.22])k.p.put(geo.ring(.02,24),0xb8860b,0,0,.016,[r,r,.4]);k.p.put(geo.disc(12),0x7a3a2a,0,0,.018,.075);k.g.plate([0,.012,.20,.05,.20,.0,0,-.012],.002,0xfff4c0,.02,.04,.018)});s.tick(t=>{d.rotation.z=.5*sin(t*.5)})},
 // Sammalkivi hengittää, raapustus hehkuu
 jboulder(s,winter){const o=s.move(0,0,0,k=>{k.p.put(geo.ball(2),(x,y,z)=>y>.86?(winter?SNOW:tone(0x5f9a4a,.85+.35*abs(sin(x*13+z*17)))):tone(0x7d828c,.86+.25*abs(sin(x*7+y*9+z*5))),0,.52,0,[1.12,.88,.95],0,.5);if(!winter)for(let i=0;i<12;i++){const a=i*G;k.p.put(geo.ball(1),tone(0x6aa850,.85+.03*i),.72*cos(a)*(.4+.05*i),1.22-.02*i,.6*sin(a)*(.4+.05*i),[.24,.10,.20])}});s.tick(t=>{const b=1+.022*sin(t*1.1);o.scale.set(b,2-b+.02*sin(t*1.1),b)});const m=s.move(.42,.62,.80,k=>{k.g.put(geo.ring(.09,18),0x9fe8ff,0,0,0,[.17,.17,.2]);for(const a of[.6,2.6,4.7])k.g.beam(0x9fe8ff,[.24*cos(a),.24*sin(a),0],[.38*cos(a),.38*sin(a),-.03],.014,1,4)});m.rotation.y=.48;s.tick(t=>{m.scale.setScalar(.9+.12*sin(t*1.3))})},
 jhollow(s,winter,season,q){trunkTree(s.p,0x6a4a34,3.2,.44,.1);const C=season==='autumn'?0xc8662a:0x4f8a3a;for(const [a,y] of[[.3,2.5],[2.2,2.7],[4.2,2.9]]){s.p.tube(0x6a4a34,[[.08,y,0],[.75*cos(a),y+.4,.75*sin(a)],[1.2*cos(a),y+.8,1.2*sin(a)]],.15,.06,6,5);if(!winter)leafball(s.p,C,1.25*cos(a),y+1.0,1.25*sin(a),.70,q);else cap(s,1.2*cos(a),y+.8,1.2*sin(a),.2,.09,.2)}s.p.put(geo.ring(.24,16),0x8a6444,.10,1.42,.36,[.23,.31,.4],0,.25);s.p.put(geo.disc(16),0x120c0a,.10,1.42,.375,[.21,.29,1],0,.25);const e=s.move(.10,1.44,.41,k=>{for(const x of[-.08,.08]){k.g.put(geo.disc(12),0xffe07a,x,0,0,.060);k.p.put(geo.disc(8),0x15101f,x,0,.008,.026)}k.p.plate([-.02,0,.02,0,0,-.06],.01,0xe8a02e,0,-.05,.01)});e.rotation.y=.25;s.tick((t,n)=>{e.visible=(n?.night||0)>.15;e.scale.y=(t%4.3)<.16?.08:1})},
 jlakka(s,winter,season,q){for(let i=0;i<9;i++){const a=i*G,d=.18+.075*i;s.p.put(geo.ball(1),winter?SNOW:tone(0x8a9a3a,.85+.3*q()),d*cos(a),.06,d*sin(a),[.30,.13,.26])}if(winter)return;for(let i=0;i<13;i++){const a=i*G+.8,d=.10+.058*i,x=d*cos(a),z=d*sin(a),h=.22+.10*q();s.p.beam(0x6a8a3a,[x,.08,z],[x,.08+h,z],.010,1,3);s.p.put(geo.ball(0),0x5f9a40,x+.05,.14+h*.4,z,[.10,.022,.09]);const c=season==='spring'?0xffffff:season==='autumn'?0xf08a2a:0xffa62e;for(let j=0;j<5;j++)s.p.put(geo.ball(0),c,x+.034*cos(j*TAU/5),.10+h,z+.034*sin(j*TAU/5),.034)}for(const [x,z] of[[-.8,.2],[.75,.45],[.3,-.6]]){s.p.beam(0xb8c088,[x,0,z],[x+.03,.55,z],.008,1,3);s.p.put(geo.ball(1),0xffffff,x+.03,.58,z,[.06,.075,.06])}},
 epast(s){post(s,1.35);s.p.box(0x2f6a78,0,1.45,.02,.62,.82,.06);s.p.box(0xe8f0f0,0,1.45,.055,.54,.74,.01);s.p.inside(.04,1.42,.065,0,()=>{s.p.box(0xd9d2bd,0,0,0,.32,.42,.008,0,0,-.10);s.p.put(geo.disc(16),0x4a4a52,0,.02,.008,.12);s.p.put(geo.disc(10),0xc98a96,0,.02,.012,.045);s.p.box(0xa89f8f,0,-.15,.008,.22,.025,.004,0,0,-.10)});s.p.sheet(4,1,(u,v)=>[(u-.5)*.80,1.92+.06*sin(PI*u),lerp(-.12,.26,v)],0x2f8f9a)}
};
// Vanhan puisen laiturin kansi (WO_PIER2) ulottuu järven keskelle.
export function pier(s,winter){
 const L=7.6;for(let i=0;i<30;i++)s.boards.box(tone(i%3?0xb88450:0xa57040,.90+.2*abs(sin(i*5.3))),-L+.13+i*.253+.01*sin(i*3),.075,.02*sin(i*7),.232,.06,1.16+.10*sin(i*11));
 for(let x=-L+.15;x<0;x+=1.45)for(const e of[-1,1]){const h=.30+.10*abs(sin(x*3+e));s.p.beam(0x6a4a34,[x,-.05,e*.60],[x,h,e*.60],.075,.92,7);s.p.put(geo.disc(7),winter?SNOW:0xd8b080,x,h+.002,e*.60,.069,-PI/2)}
 for(const e of[-1,1]){s.p.beam(0x5a3f2c,[-L+.55,.35-.45,e*.18-.72+(e>0?.0:0)],[-L+.55,.62,e*.18-.72],.030);}for(let i=0;i<4;i++)s.p.beam(0xc89058,[-L+.55,-.02+i*.17,-.90],[-L+.55,-.02+i*.17,-.54],.022);
 s.p.inside(-L+1.3,.10,.28,-.3,()=>{for(const e of[-1,1])s.p.box(0x7a5236,e*.42,.16,0,.06,.32,.28);s.p.box(0xc89058,0,.34,0,1.05,.05,.32)});
 s.p.put(geo.cyl(1.15,12),0x4f8fc0,-L+2.35,.25,-.36,[.14,.28,.14]);s.p.put(geo.ring(.4,14),0xe8543f,-1.6,.15,.42,[.19,.19,.2],PI/2);for(let i=0;i<4;i++)s.p.put(geo.box,0xffffff,-1.6+.19*cos(i*PI/2),.16,.42+.19*sin(i*PI/2),[.09,.10,.09],0,i);
}

const near=(list,p,r)=>list.find(q=>Math.hypot(q.x-p.x,q.y-p.y)<r);
// 3D-talo on 2D-kuvaa leveämpi, joten keikkapaku seisoo sen vieressä pihalla ja pyykit kuivuvat puron puolella.
const spots={img59_480_250:[27.7,14.2],deco_line_330_338:[12.7,17.7]};
Object.assign(odds,pihat); // K85: uudet pihat
export const known=new Set([...Object.keys(odds),'spot']);
// Asettaa esineet paikoilleen, vaihtaa ne vuodenajan mukana ja vapauttaa lopuksi.
export function yard(view){
 const {scene}=view,live=new Map();let season,prior,time=0;
 const drop=(id,m)=>{m.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});m.root.removeFromParent();live.delete(id)};
 function place(id,x,z,make,turn=0){
  const boards=clay();let yaw=0;
  const m=sculpt(s=>{s.boards=boards;make(s,season==='winter',season,seeded(1+(x*31+z*17|0)));yaw=s.yaw||0});
  if(boards.size){const o=new T.Mesh(boards.geometry(),paint.s);o.receiveShadow=true;m.root.add(o)}
  m.root.name='piha-'+id;m.root.position.set(x,0,z);m.root.rotation.y=yaw+turn;scene.add(m.root);m.at=[x,z];live.set(id,m);
 }
 return{
  update({world,player,frame:{environment:e}},dt){
   if(season!==e.season||prior!==world){
    if(season!==e.season){season=e.season;for(const [id,m] of [...live])drop(id,m)}
    prior=world;const seen=new Set(['laituri']);
    if(!live.has('laituri')&&world.WO_GW===170)place('laituri',37.4,55.5,pier);
    const poi=world.WO_POI||[],home=world.PLACES.find(p=>p.id==='joro');
    for(const p of world.props||[]){
     let kind=p.modelId;if(kind==='spot'){const q=near(poi,p,20);kind={kapseli:'mound',kellari:'hatch',ankka:'duck'}[q?.id]||'mound'}
     if(!odds[kind]||poi.some(q=>q.secret&&Math.hypot(q.x-p.x,q.y-p.y)<46)||!home?.discovered&&/^j(tree|swords|garden|vines|epa)/.test(kind))continue;
     seen.add(p.id);if(!live.has(p.id))place(p.id,...(spots[p.id]||[p.x/20,p.y/20]),odds[kind]);
    }
    for(const [id,m] of [...live])if(!seen.has(id))drop(id,m);
   }
   time+=e.reduceFx?dt*.3:dt;
   for(const m of live.values()){const d=(m.at[0]-player.x)**2+(m.at[1]-player.z)**2;m.root.visible=d<52*52;if(d<34*34)m.tick(time,{night:e.night,storm:e.storm,beat:0})}
  },
  dispose(){for(const [id,m] of [...live])drop(id,m)}
 };
}
// Hahmopajan rivi
export const showcase=(season='summer')=>Object.entries({...odds,pier}).map(([name,make])=>{const boards=clay(),m=sculpt(s=>{s.boards=boards;make(s,season==='winter',season,seeded(5));s.group.rotation.y=(s.yaw||0)});if(boards.size)m.root.add(new T.Mesh(boards.geometry(),paint.s));const root=new T.Group();root.add(m.root);root.name=name;const b=new T.Box3().setFromObject(root),z=b.getSize(new T.Vector3()),k=1/Math.max(z.x,z.z,z.y*.8);m.root.position.set(-(b.min.x+b.max.x)/2,0,-(b.min.z+b.max.z)/2);const fit=new T.Group();fit.add(root);root.scale.setScalar(k);let t=0;return{root:fit,name,step(dt){m.tick(t+=dt,{night:.5})},dispose(){fit.removeFromParent()}}});
