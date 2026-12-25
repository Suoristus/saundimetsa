// Astrafestivaalin mallit koodina. Ajatus: metsä on itse rakentanut festivaalin.
// Mitat metreinä, julkisivu +Z, origo pohjan keskellä. Pohjat vastaavat pelin estealueita.
import * as T from './lib/three.module.js';
import {sculpt,geo,letters,picture,mandala,tiedye,seeded} from './astra-kit.js';

const PINK=0xff4fd8,GREEN=0x7dff6a,CYAN=0x43e0ff,ORANGE=0xffa63a,VIOLET=0xa25cff,YELLOW=0xffef6a;
const NEON=[PINK,GREEN,CYAN,ORANGE,VIOLET,YELLOW];
const WOOD=0x8a5a38,DARKWOOD=0x5b3a2a,PLANK=0xb07a49,BARK=0x6d4c36,PINE=0x2f6b45,SPRUCE=0x23573f,MOSS=0x6f9d42,STONE=0x7f8288,INK=0x2b2838;
const {PI,sin,cos,abs,floor}=Math,TAU=PI*2;
const pick=(a,i)=>a[((i%a.length)+a.length)%a.length];
const mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getHex();
const hash=(a,b=0)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-floor(n)};
const vary=(c,k,i)=>new T.Color(c).multiplyScalar(1+k*(hash(i,3)-.55)*1.5).getHex();

// ---------- yhteiset osat
function boards(s,color,x0,x1,z0,z1,y,step=.34,h=.1){
 const n=Math.round((x1-x0)/step),w=(x1-x0)/n;
 for(let i=0;i<n;i++)s.p.box(vary(color,.22,i+x0*7),x0+w*(i+.5),y-h/2-.012*hash(i),(z0+z1)/2,w*.93,h,z1-z0+.12*(hash(i,8)-.5));
}
export function mushroom(s,x,z,h,r,color=PINK,dots=0xfff4d8,y=0){
 s.p.tube(0xf3e2c4,[[x,y,z],[x+.06*h,y+h*.5,z],[x,y+h,z]],r*.2,r*.15,6,4);
 s.u.put(geo.dome(9),color,x,y+h*.93,z,[r,r*.68,r]);
 s.g.put(geo.disc(9),mix(color,0xffffff,.45),x,y+h*.93,z,[r*.93,r*.93,1],PI/2);
 for(let i=0;i<5;i++){const a=i*TAU/5+x*3,t=i%2?.95:.5;s.g.put(geo.ball(0),dots,x+cos(a)*r*sin(t),y+h*.93+r*.68*cos(t),z+sin(a)*r*sin(t),r*.11)}
}
function sapling(s,x,y,z,h,color=SPRUCE){
 s.p.beam(DARKWOOD,[x,y,z],[x,y+h*.4,z],h*.045,.8,5);
 for(let i=0;i<4;i++)s.p.put(geo.cyl(.02,7),vary(color,.16,i+x*9),x,y+h*(.34+i*.19),z,[h*(.31-i*.06),h*.31,h*(.31-i*.06)],0,i*.7+x);
}
// Äänitorni: kaappi, puuristikko, kartiot ja valorengas kartion ympärillä.
export function speakers(s,x,y,z,rows,w=1.05,ry=0,glow=VIOLET,h=.86){
 for(let i=0;i<rows;i++){
  const yy=y+h*(i+.5),lean=i*.012;
  s.p.inside(x,yy,z,ry,()=>{
   s.p.box(0x312d3e,0,0,0,w,h*.96,.82);s.p.box(0x4a4459,0,h*.44,.04,w*1.03,.045,.84);s.p.box(0x4a4459,0,-h*.44,.04,w*1.03,.045,.84);
   for(const k of [-1,1])s.p.box(0x4a4459,k*w*.49,0,.04,.045,h*.9,.84);
   for(const k of i%3===2?[-.24,.24]:[0]){
    const r=i%3===2?w*.2:w*.34;
    s.p.put(geo.ring(.16,14),0x6d677f,k*w,0,.415+lean,r);
    s.p.put(geo.cyl(.35,12),0x494357,k*w,0,.36,[r*.92,.1,r*.92],-PI/2);
    s.p.put(geo.ball(1),0x8b84a0,k*w,0,.38,[r*.34,r*.34,r*.2]);
   }
  });
  s.g.inside(x,yy,z,ry,()=>{for(const k of i%3===2?[-.24,.24]:[0])s.g.put(geo.ring(.045,14),glow,k*w,0,.43,(i%3===2?.2:.34)*w*1.12)});
 }
}
function decks(s,x,y,z,w=2.3){
 for(const k of [-1,1]){
  s.p.box(0x3a3747,x+k*w*.31,y+.05,z,.56,.1,.5);
  s.p.put(geo.cyl(1,14),0x6c6880,x+k*w*.31,y+.115,z+.05,[.18,.035,.18]);
  s.g.put(geo.ring(.09,14),k<0?CYAN:PINK,x+k*w*.31,y+.125,z+.05,.18,PI/2);
 }
 s.p.box(0x474357,x,y+.06,z,.5,.12,.52);
 for(let i=0;i<4;i++)s.g.box(pick(NEON,i),x-.16+i*.107,y+.13,z+.05,.035,.02,.26);
 s.p.box(0x8b8d9c,x+w*.02,y+.17,z-.36,.52,.03,.3);s.g.box(0x9be8ff,x+w*.02,y+.37,z-.5,.5,.34,.02,-.22);
}
// Köynnös lyhtyjä kahden pisteen välissä.
export function bulbs(s,A,B,sag,n,colors=[YELLOW,ORANGE,PINK,CYAN],size=.07){
 const at=k=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k-sag*4*k*(1-k),A[2]+(B[2]-A[2])*k];
 let last=A;
 for(let i=1;i<=n;i++){const q=at(i/n);s.p.beam(INK,last,q,.012,1,3);last=q;if(i<n)s.g.put(geo.ball(0),pick(colors,i),q[0],q[1]-size*1.2,q[2],[size,size*1.35,size])}
}
export function pennants(s,A,B,sag,n,colors=NEON){
 for(let i=0;i<n;i++){
  const k=(i+.5)/n,x=A[0]+(B[0]-A[0])*k,y=A[1]+(B[1]-A[1])*k-sag*4*k*(1-k),z=A[2]+(B[2]-A[2])*k,ry=Math.atan2(-(B[2]-A[2]),B[0]-A[0]),w=Math.hypot(B[0]-A[0],B[2]-A[2])/n*.42;
  s.u.inside(x,y,z,ry,()=>s.u.sheet(1,1,(u,v)=>[(u-.5)*2*w*(1-v),-v*w*2.1,0],pick(colors,i)));
 }
}
export function smoke(s,x,y,z,color=0xf4f1ea,n=5,size=.3,rise=2.4){
 const mat=new T.MeshLambertMaterial({color,transparent:true,opacity:.42,depthWrite:false});
 const puffs=Array.from({length:n},()=>{const o=new T.Mesh(geo.ball(1),mat);s.group.add(o);return o});
 s.tick(t=>puffs.forEach((o,i)=>{
  const k=(t*.16+i/n)%1;o.position.set(x+sin(k*5+i)*.22*k+k*.4,y+k*rise,z+cos(k*4+i*2)*.15*k);o.scale.setScalar(size*(.35+k*1.1)*(k>.8?(1-k)*5:1)+.001);
 }));
}
export function flames(s,x,y,z,size=.5){
 const tongues=[0xff6a22,0xffa52c,0xffe25e].map((c,i)=>s.move(x,y,z,k=>k.g.put(geo.cyl(.04,6),c,0,.5,0,[.42-.12*i,1-.2*i,.42-.12*i])));
 s.tick(t=>tongues.forEach((o,i)=>{const w=1+.16*sin(t*9+i*2)+.1*sin(t*17+i);o.scale.set(size*(1.1-.08*sin(t*7+i)),size*1.5*w,size);o.rotation.set(.07*sin(t*5+i),t*.7+i,.09*sin(t*6+i*3))}));
}
const swing=(s,o,a=.06,f=1.2,ph=0)=>s.tick(t=>{o.rotation.z=a*sin(t*f+ph);o.rotation.x=a*.6*sin(t*f*.8+ph*2)});
export function lantern(s,x,y,z,color=ORANGE,drop=.5,r=.17){
 const o=s.move(x,y,z,k=>{
  k.p.beam(INK,[0,0,0],[0,-drop,0],.012,1,3);k.p.put(geo.cyl(.35,8),DARKWOOD,0,-drop-.02,0,[r*1.05,.09,r*1.05]);
  k.g.put(geo.ball(1),color,0,-drop-r*1.1,0,[r,r*1.15,r]);k.p.put(geo.ring(.12,8),DARKWOOD,0,-drop-r*1.1,0,r*1.02,PI/2);
 });swing(s,o,.09,1.3,x*3+z);return o;
}
// Kangaskatto räystäslipareineen. Raidat syvyyssuunnassa.
function awning(k,colors,x0,x1,z0,z1,yBack,yFront,stripes=8,belly=.18,lip=.3){
 k.sheet(stripes*2,5,(u,v)=>{const x=x0+(x1-x0)*u;return[x,yBack+(yFront-yBack)*v-belly*4*v*(1-v)*(.55+.45*sin(u*PI)),z0+(z1-z0)*v]},(u)=>pick(colors,floor(u*stripes)));
 for(let i=0;i<stripes;i++){
  const w=(x1-x0)/stripes,x=x0+w*(i+.5);
  k.sheet(4,1,(u,v)=>[x+(u-.5)*w,yFront-v*lip*(.35+.65*sin(u*PI)),z1+.03*v],mix(pick(colors,i),0x000000,.1));
 }
}
function gable(s,colors,x0,x1,z0,z1,y,top,mat='c',rows=6){
 const zm=(z0+z1)/2;
 for(const side of [-1,1])s[mat].sheet(10,rows,(u,v)=>[x0+(x1-x0)*u,top+(y-top)*v-.1*sin(v*PI)*sin(u*PI),zm+side*(z1-z0)/2*v],(u,v)=>colors(u,v,side));
}
function counter(s,x0,x1,z,h=1.02,color=PLANK){
 for(let i=0;i<Math.round((x1-x0)/.26);i++){const x=x0+.13+i*.26;s.p.box(vary(color,.26,i*3+1),x,h/2,z,.24,h,.09)}
 s.p.box(mix(color,0xffffff,.2),(x0+x1)/2,h+.04,z-.08,x1-x0+.2,.09,.5);
}
const post=(s,x,z,h,r=.09,c=DARKWOOD,y=0)=>s.p.beam(vary(c,.2,x*5+z),[x,y,z],[x+.03*sin(z*9),y+h,z],r,.85,7);

// ---------- Suomisaundi-lava: metsänpeikon suu
export function suomisaundi(){return sculpt(s=>{
 const bark=(x,y,z)=>{const n=hash(floor(x*3),floor(y*3+z*2));return y>4.3+.8*n||n>.86?mix(MOSS,0x93b94c,hash(x*5,z)):mix(BARK,n<.4?0x4d3a30:0x88654a,hash(y*7,x)*.6)};
 const lump=(a,b)=>.13*sin(a*7+b*3)+.09*sin(a*13-b*5);
 // Kasvot suun reunasta otsalle, sitten kumpare taakse.
 s.p.sheet(26,5,(u,v)=>{const a=PI*u,x=3.3+v*1.15,y=3.45+v*2.95*Math.pow(sin(a),.7);return[cos(a)*(x+lump(u*3,v)*.7),Math.pow(sin(a),.62)*y+lump(u*2,v+2)*(u>.04&&u<.96?1:0),1.05+.95*sin(PI*Math.min(1,v*.9+.08))+lump(u,v*4)]},
  (u,v,x,y,z)=>v<.2?mix(0x9a5b4b,BARK,hash(u*31)):bark(x,y,z));
 s.p.sheet(22,6,(u,v)=>{const a=PI*u,k=1-.5*v*v;return[cos(a)*4.45*k,Math.pow(sin(a),.66)*(6.4-2.6*v*v)*(u>0&&u<1?1:0)+lump(u*2,v*3)*sin(a),1.3-5.2*v]},(u,v,x,y,z)=>bark(x,y+.6,z));
 // Kita ja nielu.
 s.c.sheet(18,3,(u,v)=>{const a=PI*u;return[cos(a)*3.3*(1-.12*v),Math.pow(sin(a),.62)*3.45*(1-.08*v),1.1-4.2*v]},(u,v)=>mix(0x7c2f5e,0x3d1d4c,v+hash(u*17)*.2));
 boards(s,PLANK,-3.35,3.35,-3.1,1.9,.95);
 s.p.box(DARKWOOD,0,.42,1.8,6.7,.86,.16);
 const wall=picture(512,288,(g,w,h)=>{
  tiedye(g,w,h,[0x2a0f5c,0x7a1fd0,0xff3fc8,0x18b6c9,0x1b2a78],5,3.4);
  for(let i=0;i<15;i++){ // UV-metsä: sieniä ja silmiä
   const x=w*(i+.5)/15+10*sin(i*9),b=h*(.99-.1*hash(i)),t=h*(.18+.3*hash(i,2)),c=['#7dff6a','#ff8fe6','#5ff0ff','#ffd35a'][i%4];
   g.strokeStyle='#fdf3d0';g.lineWidth=w*.012;g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+9*sin(i),b-t/2,x,b-t);g.stroke();
   g.fillStyle=c;g.beginPath();g.ellipse(x,b-t,w*.034,h*.07,0,PI,TAU);g.fill();
  }
  g.fillStyle='#fff9d6';for(const k of [-1,1]){g.beginPath();g.ellipse(w/2+k*w*.09,h*.32,w*.055,h*.1,0,0,7);g.fill()}
  g.fillStyle='#280f4d';for(const k of [-1,1]){g.beginPath();g.arc(w/2+k*w*.085,h*.33,h*.05,0,7);g.fill()}
 });
 const cloth=new T.Mesh(new T.PlaneGeometry(5.1,2.75),wall);cloth.position.set(0,2.33,-2.3);s.group.add(cloth);
 s.tick((t,e)=>wall.color.setScalar(.62+.3*e.night+.1*e.beat));
 // Pöytä: halkaistu tukki.
 s.p.put(geo.cyl(.96,10),0x9a6b45,0,1.42,.55,[.52,2.7,.46],0,0,PI/2);s.p.box(0xd9aa6e,0,1.83,.55,2.75,.06,.9);
 for(const k of [-1,1])s.p.put(geo.disc(10),0xe2b980,k*1.36,1.42,.55,[.5,.44,1],0,k*PI/2);
 letters(s.g,'SUOMISAUNDI',u=>mix(GREEN,CYAN,u),0,1.42,1.04,.037,.05);
 decks(s,0,1.87,.5);
 // Nenä, kulmat, korvat, hampaat.
 s.p.put(geo.ball(2),0xa8644e,0,4.02,2.5,[.62,.52,.72]);for(const k of [-1,1])s.p.put(geo.ball(1),0x4f3029,k*.23,3.75,2.98,[.13,.1,.1]);
 mushroom(s,.42,2.72,.3,.17,ORANGE,0xfff4d8,4.3);
 for(const k of [-1,1]){
  for(let i=0;i<7;i++)s.p.put(geo.cyl(.05,5),vary(SPRUCE,.3,i+k),k*(.7+i*.22),5.78-.05*i*i*.35+.1*sin(i*3),2.2-.05*i,[.16,.95,.16],1.1,0,-k*(1.15+.05*i));
  s.p.sheet(4,4,(u,v)=>{const w=sin(PI*Math.pow(v,.7))*.62;return[k*(4.1+v*1.75),4.0+(u-.5)*2*w+v*.85,.75+.32*cos(u*PI*2)-.4*v]},(u,v)=>v<.75&&abs(u-.5)<.26?0xc07b63:mix(BARK,MOSS,v));
  s.p.put(geo.cyl(.1,6),0xf2e4c0,k*1.95,3.0,1.62,[.17,.62,.15],PI);s.p.put(geo.cyl(.1,6),0xf2e4c0,k*.95,3.28,1.75,[.12,.42,.11],PI);
  // Sarvet: juuret, joissa lyhtyjä.
  const h=[[k*1.5,6.0,.7],[k*2.3,7.1,.4],[k*2.5,8.1,.1],[k*3.5,8.9,-.1]];s.p.tube(0xb39470,h,.2,.05,7,9);
  s.p.tube(0xb39470,[[k*2.35,7.3,.35],[k*1.7,7.9,.4],[k*1.6,8.7,.3]],.11,.035,6,5);s.p.tube(0xb39470,[[k*2.45,7.9,.15],[k*3.3,8.05,.6],[k*3.9,8.4,.8]],.1,.03,6,5);
  lantern(s,k*3.9,8.38,.8,k<0?PINK:GREEN,.55);lantern(s,k*1.62,8.6,.3,ORANGE,.5);lantern(s,k*3.45,8.85,-.1,CYAN,.7);
  // Kädet nojaavat lavan reunaan.
  s.p.tube(mix(BARK,MOSS,.25),[[k*4.25,3.0,.6],[k*4.65,1.9,1.7],[k*4.1,1.25,2.35]],.52,.34,8,6);
  for(let i=0;i<4;i++)s.p.tube(BARK,[[k*(4.35-i*.27),1.32,2.35],[k*(4.3-i*.31),1.35,2.95],[k*(4.27-i*.32),.75,3.12]],.15,.1,6,5);
  speakers(s,k*2.72,.95,1.05,3,.98,-k*.16,k<0?PINK:CYAN,.72);
 }
 // Silmät seuraavat pelaajaa ja räpäyttävät.
 const eyes=[-1,1].map(k=>{
  s.p.put(geo.ring(.16,14),0x59402f,k*1.32,5.02,1.86,.66,.12);
  const ball=s.move(k*1.32,5.02,1.72,o=>{o.g.put(geo.ball(2),0xfff3b8,0,0,0,.6);o.g.put(geo.disc(16),0x47d96a,0,0,.565,.34);o.g.put(geo.ring(.2,16),0x1c6b45,0,0,.56,.33);o.g.put(geo.disc(16),0x1b1430,0,0,.6,.19);o.g.put(geo.disc(8),0xffffff,.09,.1,.615,.06)});
  const lid=s.move(k*1.32,5.02,1.72,o=>o.p.put(geo.dome(12),mix(BARK,MOSS,.3),0,0,0,[.69,.69,.69]));
  return {ball,lid,k};
 });
 s.tick((t,e)=>{const blink=Math.max(0,1-abs(((t+.4)%5.3)-.25)*7);
  for(const {ball,lid} of eyes){ball.rotation.y=T.MathUtils.clamp(e.look?.yaw??.6,-.75,.75);ball.rotation.x=T.MathUtils.clamp(e.look?.pitch??.2,-.1,.5);lid.rotation.x=-.75+1.35*blink+.12*sin(t*.5)}});
 // Metsä päälaella.
 for(const [x,y,z,h] of [[-.9,6.25,-.2,1.9],[.35,6.3,-.8,2.6],[1.2,6.05,.1,1.4],[-2.2,5.2,-1.2,1.6],[2.5,4.9,-1.4,1.9]])sapling(s,x,y,z,h);
 mushroom(s,3.35,-.2,.75,.42,PINK,0xfff4d8,4.2);mushroom(s,-3.3,-.5,.6,.36,CYAN,0xfff4d8,4.35);mushroom(s,-2.75,.1,.4,.24,GREEN,0xfff4d8,5.0);
 // Subbaririvi kuin kallioseinä.
 for(let i=0;i<6;i++){const x=-2.4+i*.96;speakers(s,x,0,2.55,1,.9,0,pick([GREEN,PINK,CYAN],i),.8);s.p.put(geo.ball(1),vary(STONE,.25,i),x+.48,.2,2.95,[.2,.24,.17],i)}
 bulbs(s,[-3.2,3.0,1.9],[3.2,3.0,1.9],-.75,16,NEON,.055);
 // Puukiuas lavan edessä.
 for(let i=0;i<10;i++){const a=i*TAU/10;s.p.beam(0x55555f,[3.15+.4*cos(a),0,3.5+.4*sin(a)],[3.15+.36*cos(a),.75,3.5+.36*sin(a)],.13,1,5)}
 s.g.box(0xff7a24,3.15,.32,3.93,.4,.3,.05);for(let i=0;i<13;i++)s.p.put(geo.ball(0),vary(STONE,.4,i),3.15+.32*cos(i*2.4)*sqrt(i/13),.82+.13*hash(i),3.5+.32*sin(i*2.4)*sqrt(i/13),.15,i,i*2);
 s.p.beam(0x3e3c48,[3.15,.8,3.2],[3.15,2.5,3.2],.09);smoke(s,3.15,1.0,3.5,0xf7f4ec,6,.38,3);
 mushroom(s,-3.7,3.65,.62,.4,PINK);mushroom(s,-3.2,3.85,.36,.24,GREEN);mushroom(s,-4.1,3.2,.4,.26,ORANGE);mushroom(s,3.95,2.95,.5,.3,VIOLET);
 s.lamp(0,3,3,0xff69d8,1.3,14);s.lamp(3.2,1.2,4.2,0xff9a45,.7,7);s.label=8.4;
})}
const sqrt=Math.sqrt;

// ---------- Pyörre-lava: pyörivä kukka
export function pyorre(){return sculpt(s=>{
 boards(s,0x9a6a56,-4.5,4.5,-3.6,2.5,1);s.p.box(0x4b2d4a,0,.45,2.42,9,.9,.16);
 // Kaksi kiertyvää runkoa kannattelee kukkaa.
 for(const k of [-1,1]){
  s.p.tube(0x9b623f,[[k*4.3,0,-2.7],[k*3.4,2.6,-2.9],[k*4.2,5.2,-2.6],[k*2.9,8.2,-2.8]],.38,.16,8,14);
  for(let i=0;i<5;i++)s.p.put(geo.ball(1),vary(PINE,.25,i+k),k*(3.1+i*.42),8.1+.5*sin(i*2.2),-2.9+.5*cos(i*3),[.95-.1*i,.42,.8],0,i);
 }
 const wheel=(z,fn)=>s.move(0,5.15,z,fn);
 const fins=wheel(-2.75,k=>{
  for(let i=0;i<18;i++){const a0=i*TAU/18;
   k.u.sheet(7,2,(u,v)=>{const r=1.6+u*3.05,a=a0+1.05*u*u+(v-.5)*(.33*sin(PI*Math.min(1,u*.93+.1))+.02);return[cos(a)*r,sin(a)*r,.34*sin(v*PI)*(1-u*.5)]},u=>i%2?mix(0x6b21c9,0xff48c4,u):mix(0x2a42c8,0x35dfe4,u));
   const a=a0+1.05;k.g.put(geo.ball(0),pick(NEON,i),cos(a)*4.72,sin(a)*4.72,0,.13);
  }
  k.p.put(geo.ring(.045,36),0x5b3a2a,0,0,-.05,3.4);
 });
 const petals=wheel(-2.3,k=>{for(let i=0;i<12;i++){const a=i*TAU/12;
  k.u.sheet(5,2,(u,v)=>{const w=(v-.5)*.98*sin(PI*Math.pow(Math.min(1,u*.96+.04),.8)),r=1.0+u*1.75;return[cos(a)*r-sin(a)*w,sin(a)*r+cos(a)*w,.55*u*u+.18*sin(v*PI)]},(u,v)=>i%2?mix(0xff7a2e,0xffe25a,u):mix(0xff2f86,0xffa1d8,u))}});
 const disc=picture(512,512,(g,w,h)=>mandala(g,w,h,['#2b0b4f','#ff4fd8','#ffd84f','#43e0ff','#7dff6a','#a25cff','#ff7a3a'],12));
 const eye=new T.Mesh(new T.CircleGeometry(1.42,40),disc);eye.position.set(0,5.15,-2.02);s.group.add(eye);
 const halo=wheel(-1.9,k=>{k.g.put(geo.ring(.035,44),YELLOW,0,0,0,1.45);for(let i=0;i<24;i++){const a=i*TAU/24;k.g.put(geo.ball(0),i%2?PINK:CYAN,cos(a)*1.6,sin(a)*1.6,.02,.055)}});
 s.tick((t,e)=>{fins.rotation.z=-t*.13;petals.rotation.z=t*.21;petals.scale.setScalar(1+.045*e.beat);eye.rotation.z=-t*.3;halo.rotation.z=t*.5;eye.scale.setScalar(1+.035*e.beat);disc.color.setScalar(.72+.28*e.night)});
 // DJ-koppi: kotilo, jonka kierteessä kulkee valo.
 s.p.sheet(30,5,(u,v)=>{const a=u*TAU*1.6-.5,r=.18+u*1.12;return[cos(a)*r*1.35,1.75+sin(a)*r*.72,.95+.32*cos(v*PI)*(.35+u)]},(u,v)=>mix(0xffd3a1,0xc35fa8,(sin(u*70)*.5+.5)*.7+.2*v));
 for(let i=0;i<34;i++){const u=i/33,a=u*TAU*1.6-.5,r=.18+u*1.0;s.g.put(geo.ball(0),mix(ORANGE,PINK,u),cos(a)*r*1.35,1.75+sin(a)*r*.72,1.32,.05)}
 s.p.box(0x54304f,0,2.12,.35,2.9,.09,.95);s.p.box(0x54304f,0,1.55,.1,2.5,1.1,.2);decks(s,0,2.17,.4);
 // Täyskorkeat äänitornit; torneista kasvaa väkkärä.
 for(const k of [-1,1]){
  speakers(s,k*4.0,1,1.45,5,1.3,-k*.14,k<0?ORANGE:CYAN,.88);speakers(s,k*2.75,1,1.7,1,1,-k*.08,VIOLET,.8);
  s.p.beam(DARKWOOD,[k*4,5.4,1.45],[k*4,6.3,1.45],.05);
  const mill=s.move(k*4,6.35,1.55,m=>{for(let i=0;i<8;i++){const a=i*TAU/8;m.u.sheet(2,1,(u,v)=>{const r=.1+u*.78,b=a+(v-.5)*.62;return[cos(b)*r,sin(b)*r,.16*v]},pick(NEON,i))}m.g.put(geo.ball(1),YELLOW,0,0,.08,.13)});
  s.tick(t=>{mill.rotation.z=k*t*1.5});
 }
 for(let i=0;i<9;i++)speakers(s,-4+i,0,3.1,1,.93,0,pick([ORANGE,PINK],i),.86);
 // Laserit sytytetään hämärässä. Ei vilkkumista, vain hidas pyyhkäisy.
 const beamMat=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
 const rays=[GREEN,PINK,CYAN,GREEN,VIOLET,CYAN].map((c,i)=>{
  const g=new T.CylinderGeometry(.025,.11,17,5,1,true).translate(0,-8.5,0),o=new T.Mesh(g,beamMat(c));o.position.set((i-2.5)*.9,6.9,-1.6);s.group.add(o);return o});
 s.tick((t,e)=>rays.forEach((o,i)=>{o.visible=e.night>.25;o.material.opacity=.34*e.night;o.rotation.set(-1.02+.1*sin(t*.5+i),0,(i-2.5)*.17+.16*sin(t*.37+i*1.3))}));
 pennants(s,[-4.4,6.1,1.6],[4.4,6.1,1.6],.9,16);
 s.lamp(0,5,2.5,0xb06aff,1.7,18);s.lamp(0,2.2,4.5,0xff9a4a,.8,9);s.label=10;
})}

// ---------- Chill-lava: kuunsirppi, kankaat ja nukkuja riippumatossa
export function chilli(){return sculpt(s=>{
 for(let i=0;i<16;i++){const a=i*TAU/16;s.p.beam(vary(WOOD,.2,i),[cos(a)*3.35,0,sin(a)*3.35],[cos(a)*3.35,.42,sin(a)*3.35],.16,1,6)}
 s.p.put(geo.cyl(1,24),PLANK,0,.36,0,[3.35,.14,3.35]);
 const rug=picture(256,256,(g,w,h)=>mandala(g,w,h,['#7c2438','#f0b45a','#2f8a8a','#e8603c','#f7e2b0','#5b3a86'],10),0xc8583f);
 const mat=new T.Mesh(new T.CircleGeometry(2.55,36),new T.MeshLambertMaterial({map:rug.map,color:rug.map?0xffffff:0xc8583f}));mat.rotation.x=-PI/2;mat.position.set(.1,.445,.5);mat.receiveShadow=true;s.group.add(mat);
 // Kuu: ulompi ja siirretty sisempi kaari.
 const moon=[];for(let i=0;i<=30;i++){const a=.95+i/30*(TAU-1.9);moon.push(cos(a)*2.95,sin(a)*2.95)}
 for(let i=30;i>=0;i--){const a=1.32+i/30*(TAU-2.64);moon.push(1.05+cos(a)*2.3,sin(a)*2.3)}
 s.group.rotation.y=0;
 s.g.plate(moon,.34,(x,y)=>mix(0xffd987,0xfff5cf,hash(floor(x*2.4),floor(y*2.4))),-.1,3.3,-2.2);
 for(const [x,y,r] of [[-2.45,3.7,.28],[-1.95,1.9,.22],[-1.75,5.05,.19],[-2.6,2.7,.14]])s.p.put(geo.ring(.2,10),0xd9a75e,x,y,-1.85,r);
 s.p.put(geo.ball(1),0x6d4c36,-.2,.5,-2.05,[1.3,.55,.55]);
 // Kankaat kuun kärjestä tolppiin.
 const tops=[[-3,2.7,1.9],[-3.15,2.6,-1.5],[3,2.75,1.9],[3.1,2.65,-1.6]];for(const [x,y,z] of tops)post(s,x,z,y+.15,.08);
 const tip=[-2.2,4.9,-2.3],sail=(A,B,colors)=>s.u.sheet(6,5,(u,v)=>{const k=1-v,q=[0,1,2].map(i=>tip[i]*k+(A[i]*(1-u)+B[i]*u)*v);q[1]-=.55*sin(v*PI)*sin(u*PI);return q},(u,v)=>pick(colors,floor(v*5)));
 sail(tops[0],tops[1],[0xffc96b,0xf08a4b,0xd9536f,0x8b4a93,0x3e5aa0]);bulbs(s,[.6,6.05,-2.05],[3,2.9,1.9],.7,12);bulbs(s,[.6,6.05,-2.05],[3.1,2.8,-1.6],.5,9);bulbs(s,[3.1,2.8,-1.6],[3,2.9,1.9],.35,9);
 for(const [x,y,z,c,d] of [[.62,6.0,-2.0,0xffe6a0,1.5],[.45,.95+4.6,-1.9,PINK,.5],[-2.6,3.0,1.2,YELLOW,.4],[2.6,3.1,1.3,CYAN,.4]])lantern(s,x,y,z,c,d,.2);
 // Matala DJ-pöytä, tyynyt, teekannu.
 s.p.box(DARKWOOD,.3,.78,-.95,2,.09,.75);for(const k of [-1,1])s.p.box(WOOD,.3+k*.8,.6,-.95,.12,.32,.6);decks(s,.3,.84,-.95,1.9);
 letters(s.g,'CHILL',ORANGE,.3,.62,-.55,.045,.03);
 for(let i=0;i<11;i++){const a=-.25+i*.36,r=1.75+.6*hash(i);s.c.put(geo.ball(1),pick([0xd9536f,0x3a83a8,0xf0b45a,0x7a55a8,0x59b5a4],i),cos(a)*r,.56,.45+sin(a)*r,[.4,.15,.33],0,a)}
 s.p.put(geo.ball(1),0x4d6f8f,.25,.62,.9,[.17,.15,.17]);s.p.beam(0x4d6f8f,[.4,.62,.9],[.58,.74,.9],.03);smoke(s,.55,.78,.9,0xffffff,3,.09,.7);
 // Riippumatto ja nukkuja, jonka peitto kohoilee.
 post(s,2.15,2.55,1.9,.08,WOOD,.3);post(s,-1.9,2.95,1.9,.08,WOOD,.1);
 const hammock=s.move(.12,1.9,2.75,k=>{
  k.u.sheet(10,4,(u,v)=>{const x=(u-.5)*4,w=(v-.5)*.95*sin(PI*u);return[x,-1.05*sin(PI*u)+abs(v-.5)*.55*sin(PI*u),w]},(u,v)=>pick([0xf26d6d,0xffc96b,0x59b5a4],floor(u*12)));
  k.p.put(geo.ball(1),0xe0a47e,.85,-.66,0,.17);k.c.put(geo.cyl(.05,8),0x3a83a8,1.06,-.58,0,[.17,.45,.17],0,0,-1.35);k.p.put(geo.ball(1),0x7a55a8,-.1,-.82,0,[.82,.21,.3]);
 });s.tick(t=>{hammock.rotation.x=.12*sin(t*.9)});
 s.lamp(0,3.2,.8,0xffc777,1.4,12);s.label=6.8;
})}

// ---------- Sirkuslava
export function sirkus(){return sculpt(s=>{
 const S=[0xe2455a,0xfff0cf,0x2aa6a6,0xfff0cf],N=16,R=3.4;
 s.p.put(geo.cyl(1,N),0xd6a863,0,.17,0,[R,.34,R]);
 for(let i=0;i<N;i++){const a=(i+.5)*TAU/N;s.p.box(pick([0xe2455a,0xffd35a],i),cos(a)*R,.27,sin(a)*R,.12,.5,1.32,0,-a)}
 // Katto auki eteen: ruutukatto notkuu pilarien välissä.
 const roof=(u,v)=>{const a=u*TAU,r=.12+v*3.75;return[cos(a)*r,6.35-2.75*Math.pow(v,.62)-.13*abs(sin(a*N/2))*v,sin(a)*r]};
 s.c.sheet(N*2,6,roof,(u,v)=>v>.96?0xffd35a:pick(S,floor(u*N)));
 s.c.sheet(N*4,1,(u,v)=>{const a=u*TAU;return[cos(a)*3.87,3.5-v*(.22+.3*abs(sin(a*N/2))),sin(a)*3.87]},u=>pick(S,floor(u*N)+1));
 for(let i=0;i<N;i++){const a=i*TAU/N;if(i%2===0)s.p.beam(pick([0xe2455a,0xfff0cf],i/2),[cos(a)*3.45,.3,sin(a)*3.45],[cos(a)*3.45,3.62,sin(a)*3.45],.08);s.g.put(geo.ball(0),pick([YELLOW,ORANGE,PINK,CYAN],i),cos(a)*3.9,3.18,sin(a)*3.9,.1)}
 s.c.sheet(14,3,(u,v)=>{const a=PI+u*PI;return[cos(a)*3.3,.35+v*3.2,sin(a)*3.3]},u=>mix(pick(S,floor(u*14)),0x4a2350,.28));
 s.p.beam(0xffd35a,[0,.3,-.4],[0,7.1,-.4],.09);const flag=s.move(0,7.05,-.4,k=>k.u.sheet(5,2,(u,v)=>[u*1.15,-v*.6*(1-.75*u),.1*sin(u*6)],(u)=>u<.45?0xffd35a:0xe2455a));s.tick(t=>{flag.rotation.y=-.6+.28*sin(t*1.7);flag.scale.y=1+.06*sin(t*5)});
 // Trapetsi ja rengas liikkuvat eri tahtiin.
 const trap=(x,c,f,ph,ring)=>{const o=s.move(x,4.7,.7,k=>{for(const d of [-.28,.28])k.p.beam(0xf5e6c4,[d,0,0],[d*(ring?.2:1),-1.75,0],.016,1,3);if(ring)k.g.put(geo.ring(.07,20),c,0,-2.2,0,.45);else{k.p.beam(0xffd35a,[-.38,-1.75,0],[.38,-1.75,0],.045);}});s.tick(t=>{o.rotation.x=.34*sin(t*f+ph)});};
 trap(-1.25,PINK,1.25,0,true);trap(1.15,CYAN,1.05,1.4,false);
 // Tynnyripöytä ja valaistu tausta.
 for(const k of [-1,1]){s.p.put(geo.cyl(.88,10),0xb8593f,k*.68,.78,-1.35,[.45,.86,.45]);s.p.put(geo.ring(.06,12),0x4a3a40,k*.68,.95,-1.35,.44,PI/2)}
 s.p.box(0x7c3b86,0,1.25,-1.35,2.4,.1,.8);decks(s,0,1.31,-1.35,2);letters(s.g,'SIRKUS',u=>mix(YELLOW,PINK,u),0,2.95,-3.0,.13,.07);
 speakers(s,-2.45,.34,-1.35,3,.86,.45,PINK,.74);speakers(s,2.45,.34,-1.35,3,.86,-.45,YELLOW,.74);
 for(const [x,z,r,a,b] of [[-1.7,2.1,.42,0xe2455a,0xfff0cf],[1.9,1.7,.3,0x2aa6a6,0xffd35a],[2.35,2.1,.2,0xffd35a,0xe2455a]])s.p.put(geo.ball(2),(px)=>floor(px*5+20)%2?a:b,x,.34+r,z,r);
 const cycle=s.move(-.2,.34,1.75,k=>{k.p.put(geo.ring(.09,18),0x3c3448,0,.42,0,.38);for(let i=0;i<6;i++)k.p.beam(0xd6d2dc,[0,.42,0],[.36*cos(i*TAU/6),.42+.36*sin(i*TAU/6),0],.012,1,3);k.p.beam(0xe2455a,[0,.42,.07],[.05,1.2,.07],.035);k.p.put(geo.ball(1),0x3c3448,.05,1.24,.05,[.23,.07,.12])});s.tick(t=>{cycle.position.x=-.2+.65*sin(t*.55);cycle.rotation.z=-.09*cos(t*.55)});
 s.lamp(0,3,1,0xffb766,1.3,11);s.label=7.6;
})}

// ---------- Portti: kaksi toisiaan kohti kasvanutta mäntyä
export function portti(){return sculpt(s=>{
 for(const k of [-1,1]){
  s.p.tube((x,y)=>y<1.8?mix(0x5c4437,BARK,hash(y*3,x)):mix(0xc77a45,0xa35f38,hash(y*4,x)),[[k*2.15,0,0],[k*2.35,1.7,.05],[k*2.2,3.3,0],[k*1.4,4.5,0],[k*.2,4.85,0]],.4,.18,9,13);
  for(let i=0;i<5;i++){const a=i*1.25+k;s.p.tube(0x5c4437,[[k*2.15,.45,0],[k*2.15+cos(a)*.5,.14,sin(a)*.5],[k*2.15+cos(a)*.95,.02,sin(a)*.85]],.17,.05,5,4)}
  for(const [x,y,z,r] of [[2.75,4.3,.1,.95],[2.1,5.05,-.35,1.05],[3.25,3.75,-.3,.7],[1.35,5.45,.2,.85]])s.p.put(geo.ball(1),vary(PINE,.3,x*7+k),k*x,y,z,[r*1.15,r*.5,r],0,x);
  sapling(s,k*3.05,0,.45,1.5);sapling(s,k*3.4,0,-.5,1.1);
  lantern(s,k*1.55,4.2,.25,k<0?PINK:0xff8a5a,.75,.2);lantern(s,k*2.55,3.4,.45,k<0?ORANGE:GREEN,.5,.17);
  mushroom(s,k*2.75,.85,.42,.27,k<0?PINK:CYAN);mushroom(s,k*2.95,1.2,.24,.16,GREEN);
 }
 // Taivutettu lauta, johon kirjaimet on kiinnitetty.
 s.p.sheet(9,2,(u,v)=>[(u-.5)*3.5,3.5+v*.95+.2*sin(u*PI),.2+.03*sin(u*30)],(u,v)=>mix(0x4a2f4e,0x2e2140,hash(floor(u*9),v)));s.p.box(DARKWOOD,0,4.6,.1,3.4,.1,.14);
 letters(s.g,'ASTRA',u=>mix(GREEN,YELLOW,u),0,4.08,.28,.105,.09);
 for(const x of [-1.45,1.45])s.p.beam(INK,[x,4.35,.18],[x*.85,4.85,0],.025,1,4);
 // Tähti latvassa (festivaalin merkki: pieni puu tähden sisällä).
 const star=s.move(0,5.75,.05,k=>{const pts=[];for(let i=0;i<16;i++){const a=i*TAU/16+PI/2,r=i%2?.33:.78;pts.push(cos(a)*r,sin(a)*r)}k.g.plate(pts,.12,(x,y)=>mix(0xffe27a,0xff9f5a,abs(x)+abs(y)*.4),0,0,0);k.p.plate([-.2,-.18,.2,-.18,0,.3],.04,SPRUCE,0,0,.13)});s.tick((t,e)=>{star.rotation.z=.1*sin(t*.8);star.scale.setScalar(1+.04*e.beat)});
 pennants(s,[-2.1,3.1,.35],[2.1,3.1,.35],.28,11);
 s.lamp(0,3.4,1.2,0x9dff8a,1.1,10);s.label=6.6;
})}

// ---------- Rakennukset
function shed(s,w,d,h,wall,roof){ // vino mökki: lautaseinät ja turvekatto
 const n=Math.round(w/.3);
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;s.p.box(vary(wall,.24,i),x,h/2+.2,-d/2,w/n*.95,h,.1);}
 for(const k of [-1,1])for(let i=0;i<Math.round(d/.3);i++){const z=-d/2+(i+.5)*.3;s.p.box(vary(wall,.24,i+9),k*w/2,h/2+.2,z,.1,h+.35*(1-abs(z)/d*2),.285)}
 const peak=h+1.25;
 for(const side of [-1,1])s.p.sheet(9,4,(u,v)=>[(u-.5)*(w+.7),peak-v*1.15+.05*sin(u*19+v*7),side*v*(d/2+.45)],(u,v)=>typeof roof==='function'?roof(u,v,side):vary(roof,.3,floor(u*9)*5+floor(v*4)));
 for(const k of [-1,1])s.p.sheet(4,2,(u,v)=>[k*w/2,h+.2+v*(1-abs(u-.5)*2)*.95,(u-.5)*d],vary(wall,.2,k+4));
 s.p.beam(DARKWOOD,[-(w+.8)/2,peak+.03,0],[(w+.8)/2,peak+.03,0],.09);
}
const turf=(u,v)=>hash(floor(u*9),floor(v*4))>.7?0x9ac04f:mix(MOSS,0x4f7f3a,hash(u*8,v));
function wildflowers(s,w,d,h,n=12){for(let i=0;i<n;i++){const u=hash(i,1)-.5,v=hash(i,2);s.p.put(geo.cyl(.1,4),0x5f8f3b,u*w,h+1.36-v*1.12,v*(d/2+.4),[.035,.24,.035]);s.g.put(geo.ball(0),pick([0xfff2c8,0xffd35a,0xf59ad0],i),u*w,h+1.5-v*1.12,v*(d/2+.4),.055)}}

export function toimisto(t=(fi)=>fi){return sculpt(s=>{
 boards(s,WOOD,-2.2,2.2,-1.9,2,.24);shed(s,3.7,2.4,2.15,0x4f7f6c,(u,v)=>vary(0x536673,.35,floor(u*9)+floor(v*4)*3));
 s.p.inside(0,0,0,0,()=>{});
 s.p.box(0x3d6657,-.95,1.35,1.2,1.75,2.3,.1);s.p.box(0x3d6657,1.35,1.35,1.2,1.0,2.3,.1);s.p.box(0x3d6657,.38,2.36,1.2,1,.3,.1);
 s.p.box(0xc15f3f,.38,1.2,1.24,.86,1.98,.07);s.g.put(geo.ball(0),YELLOW,.7,1.2,1.31,.05);const star=[];for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.09:.22;star.push(cos(a)*r,sin(a)*r)}s.g.plate(star,.03,YELLOW,.38,1.72,1.28);
 s.g.box(0xffdf94,-.95,1.55,1.26,.98,.75,.03);s.p.box(0xf3ead2,-.95,1.55,1.28,.05,.8,.03);s.p.box(0xf3ead2,-.95,1.55,1.28,1.05,.05,.03);
 letters(s.g,t('ARTISTIT','ARTISTS'),CYAN,0,2.72,1.65,.062,.05);s.p.box(0x2e2140,0,2.72,1.58,3.1,.52,.07);
 // Lautasantenni on vanha wokki, vieressä keikkalaukkuja ja kaapelikela.
 s.p.beam(0x8b8d9c,[1.4,3.2,-.3],[1.4,4.05,-.3],.035);const dish=s.move(1.4,4.1,-.3,k=>{k.p.put(geo.dome(10),0x77727f,0,0,0,[.45,.2,.45],-2.2);k.g.put(geo.ball(0),PINK,0,.16,.3,.05)});s.tick(t=>{dish.rotation.y=.8*sin(t*.23)});
 for(const [x,y,z,w,h,c] of [[-1.75,.52,1.65,.75,.52,0x3b3d50],[-1.7,.95,1.62,.6,.32,0x7a3f5f],[1.8,.55,1.65,.5,.6,0x3b3d50]]){s.p.box(c,x,y,z,w,h,.5);for(const k of [-1,1])s.p.box(0xb7bac6,x+k*w*.48,y,z,.045,h*1.02,.52)}
 for(const k of [-1,1])s.p.put(geo.cyl(1,14),WOOD,-2.25+k*.16,.38,.9,[.38,.05,.38],0,0,PI/2);s.p.put(geo.cyl(1,12),0x2b2838,-2.25,.38,.9,[.24,.3,.24],0,0,PI/2);
 bulbs(s,[-2.1,2.45,1.75],[2.1,2.45,1.75],.2,12);s.lamp(0,2,2.6,0xffcf8a,.8,7);s.label=4.3;
})}
export function baari(t=fi=>fi){return sculpt(s=>{
 boards(s,WOOD,-2.2,2.2,-2,1.9,.2);shed(s,4,2.9,2.35,0x86563c,turf);wildflowers(s,3.9,2.9,2.35);
 counter(s,-1.85,1.85,1.35,1.12,0xa06a42);
 // Juomat: jättikokoinen kerkkälimonadi, joka kuplii.
 s.g.put(geo.cyl(.82,12),0xb7f06a,-1.05,1.72,1.2,[.34,.95,.34]);s.p.put(geo.ring(.08,12),0xe8f4e8,-1.05,2.2,1.2,.3,PI/2);s.p.put(geo.ring(.08,12),0xe8f4e8,-1.05,1.24,1.2,.35,PI/2);s.p.beam(0x8b8d9c,[-1.05,1.38,1.5],[-1.05,1.38,1.68],.035);
 for(let i=0;i<4;i++)s.p.put(geo.cyl(.05,5),vary(SPRUCE,.3,i),-1.05+.12*cos(i*2),2.4+.06*i,1.2+.12*sin(i*2),[.09,.42,.09],.3*cos(i),0,.3*sin(i));
 const fizz=[0,1,2,3].map(i=>s.move(-1.05+.16*cos(i*2.1),1.4,1.45,k=>k.g.put(geo.ball(0),0xf6ffd8,0,0,0,.045)));s.tick(tt=>fizz.forEach((o,i)=>{o.position.y=1.35+(tt*.35+i*.27)%.78}));
 for(let i=0;i<14;i++){const x=-1.6+i*.245;s.g.put(geo.cyl(.45,6),pick([0x7ddc6a,0xffb04a,0xf06ab0,0x6ac8f0,0xfff0b0],i),x,1.98+.62*(i%2),-1.25,[.075,.34,.075])}
 for(const y of [1.77,2.39])s.p.box(DARKWOOD,0,y,-1.28,3.5,.05,.28);
 for(let i=0;i<3;i++){s.p.put(geo.cyl(.94,9),vary(WOOD,.3,i),-.2+i*.85,.33,2.1,[.25,.66,.25]);s.p.put(geo.disc(9),0xdcae76,-.2+i*.85,.665,2.1,.235,-PI/2)}
 s.p.box(0x2e2140,0,3.05,1.96,2.3,.62,.08,-.12);letters(s.g,t('BAARI','BAR'),YELLOW,0,3.05,2.03,.085,.06);
 // Nuotiokahvi.
 for(let i=0;i<6;i++)s.p.put(geo.ball(0),vary(STONE,.3,i),1.75+.26*cos(i),.27,1.9+.26*sin(i),.12,i);flames(s,1.75,.25,1.9,.24);s.p.put(geo.cyl(.72,9),0x3a5f86,1.75,.86,1.9,[.17,.34,.17]);for(const a of [0,2.1,4.2])s.p.beam(INK,[1.75,1.5,1.9],[1.75+.42*cos(a),.2,1.9+.42*sin(a)],.018,1,4);smoke(s,1.8,1.05,1.9,0xffffff,3,.13,1);
 bulbs(s,[-2.3,2.5,1.95],[2.3,2.5,1.95],.28,14);for(const x of [-2.05,2.05])post(s,x,1.8,2.55,.09,WOOD,.2);
 s.lamp(0,2,2.4,0xffc56a,1.1,9);s.label=4.4;
})}
export function ruoka(t=fi=>fi){return sculpt(s=>{
 for(const x of [-2.2,2.2])for(const z of [-2,2])post(s,x,z,2.45,.09,0xd8cdb8);
 gable(s,(u)=>pick([0x3f9d63,0xfff6e2],floor(u*10)),-2.55,2.55,-2.35,2.35,2.4,3.75);
 for(let i=0;i<10;i++)for(const z of [-2.35,2.35])s.c.sheet(3,1,(u,v)=>[-2.55+.51*(i+u),2.4-v*.26*sin(PI*(.15+.7*u)),z],pick([0x3f9d63,0xfff6e2],i+1));
 counter(s,-1.9,.8,.9,.98,0xc08a55);
 // Sienikeittopata höyryää, lättypannu vieressä.
 s.p.put(geo.ball(2),0x45414f,-1.05,1.3,.75,[.52,.4,.45]);s.p.put(geo.ring(.12,16),0x6a6677,-1.05,1.52,.75,[.47,.41,.5],PI/2);s.p.put(geo.disc(14),0xe0b070,-1.05,1.56,.75,[.44,.38,1],-PI/2);
 for(let i=0;i<5;i++)s.p.put(geo.dome(7),0xc9804a,-1.05+.24*cos(i*2.2),1.57,.75+.2*sin(i*2.2),.08);
 const ladle=s.move(-1.05,1.56,.75,k=>k.p.beam(0xb9793f,[.12,-.05,0],[.38,.75,0],.026,1,5));s.tick(tt=>{ladle.rotation.y=tt*.9});smoke(s,-1.05,1.6,.75,0xffffff,5,.26,1.9);
 s.p.put(geo.cyl(1,14),0x45414f,.25,1.1,.8,[.33,.05,.33]);for(let i=0;i<5;i++)s.p.put(geo.cyl(1,10),i%2?0xe5a14e:0xf0bd6c,.62,1.08+.035*i,.72,[.2-.004*i,.03,.2]);s.p.put(geo.ball(0),0x4a3aa0,.62,1.3,.72,.09);
 // Pöytä, penkit, kulhot.
 for(const z of [-1.0]){s.p.box(PLANK,.1,.78,z,3.4,.08,.75);for(const d of [-.72,.72])s.p.box(WOOD,.1,.46,z+d,3.4,.07,.3);for(const x of [-1.3,1.5])for(const d of [-.72,0,.72])s.p.box(DARKWOOD,x,.24,z+d,.1,.46,.1);for(let i=0;i<5;i++)s.p.put(geo.dome(8),pick([0xfff6e2,0xd9536f,0x59b5a4],i),-1.2+i*.65,.95,z+.12*sin(i*4),[.14,.11,.14],PI)}
 // Jättisieni kylttinä.
 s.p.tube(0xf3e2c4,[[1.75,0,1.5],[1.68,.8,1.55],[1.78,1.55,1.5]],.24,.18,8,5);s.u.put(geo.dome(12),0xe2503f,1.76,1.5,1.5,[.78,.62,.78]);for(let i=0;i<8;i++){const a=i*2.4,k=.25+.12*(i%4);s.p.put(geo.ball(0),0xfff4d8,1.76+.78*sin(k*2)*cos(a),1.5+.62*cos(k*2),1.5+.78*sin(k*2)*sin(a),.085)}
 letters(s.g,t('RUOKA','FOOD'),ORANGE,-.45,2.62,2.42,.085,.05);bulbs(s,[-2.2,2.2,2.1],[2.2,2.2,2.1],.22,12);s.lamp(0,2,1.4,0xffd08a,.9,8);s.label=4;
})}
const loops=[0xff4fa8,0xffd84a,0x54d8ff,0x8ef06a,0x9d62ff,0xff8a3d];
export function pirista(){return sculpt(s=>{
 // Pyörillä kulkeva vankkuri, jonka kylki avautuu tiskiksi.
 for(const [x,z] of [[-1.35,1.05],[1.35,1.05],[-1.35,-1.35],[1.35,-1.35]]){s.p.put(geo.ring(.16,16),0xe0574f,x,.46,z,.4);for(let i=0;i<4;i++)s.p.box(0xffd84a,x,.46,z,.06,.78,.06,0,0,i*PI/4)}
 s.p.box(0x7a3f8f,0,.95,-.2,4,.16,2.5);
 for(let i=0;i<13;i++){const x=-1.86+i*.31;s.p.box(pick([0x35b7ae,0x2f9d9a],i),x,1.75,-1.35,.29,1.55,.09)}
 for(const k of [-1,1])for(let i=0;i<8;i++)s.p.box(pick([0xff7a9c,0xf0648c],i),k*1.98,1.75,-1.27+i*.31,.09,1.55,.29);
 s.p.box(0xffd84a,0,1.42,1.08,3.95,.12,.42);for(let i=0;i<13;i++)s.p.box(pick(loops,i),-1.86+i*.31,1.18,1.06,.28,.42,.08);
 // Pyöreä solmuvärjätty katto.
 const dye=picture(256,256,(g,w,h)=>tiedye(g,w,h,loops,2,2.6),0xff7ad0);const roofG=new T.CylinderGeometry(1.55,1.55,4.5,18,1,true,-PI/2,PI);roofG.rotateZ(PI/2);roofG.rotateX(0);
 const roof=new T.Mesh(roofG,dye);roof.position.set(0,2.45,-.1);roof.scale.set(1,.72,1);roof.rotation.x=0;s.group.add(roof);orientRoof(roof);
 s.tick((t,e)=>dye.color.setScalar(.72+.22*e.night));
 // Vaatteet tangolla: jokainen heiluu.
 s.p.beam(0xe9e2d0,[-1.8,2.42,.7],[1.8,2.42,.7],.03);
 for(let i=0;i<7;i++){const c=pick(loops,i*2+1),o=s.move(-1.5+i*.5,2.4,.72,k=>{const p=[-.13,0,-.3,-.16,-.22,-.28,-.15,-.2,-.16,-.68,.16,-.68,.15,-.2,.22,-.28,.3,-.16,.13,0];k.u.plate(p,.04,(x,y)=>floor(Math.hypot(x,y+.36)*14)%2?c:pick(loops,i+3),0,0,0)});swing(s,o,.07,1.5,i)}
 // Jättilasit katolla ja nukke UV-asussa.
 for(const k of [-1,1]){s.p.put(geo.ring(.13,18),PINK,k*.52,4.05,.35,.4);s.g.put(geo.disc(18),k<0?CYAN:YELLOW,k*.52,4.05,.33,.36);s.p.beam(PINK,[k*.9,4.15,.33],[k*1.05,4.1,-.6],.04)}s.p.beam(PINK,[-.15,4.08,.35],[.15,4.08,.35],.05);s.p.beam(DARKWOOD,[0,3.4,.3],[0,3.98,.3],.05);
 s.p.beam(0xe9e2d0,[2.05,0,1.75],[2.05,.75,1.75],.03);s.u.put(geo.cyl(.6,8),0x9d62ff,2.05,1.1,1.75,[.27,.75,.2]);s.u.put(geo.cyl(.45,10),0x8ef06a,2.05,.72,1.75,[.42,.35,.36]);s.p.put(geo.ball(1),0xf2d9bd,2.05,1.67,1.75,.17);s.u.put(geo.cyl(.05,8),0xff8a3d,2.05,1.95,1.75,[.26,.4,.26],.1);
 for(let i=0;i<4;i++)s.p.box(vary(PLANK,.2,i),-.42,.14+i*.21,1.95-i*.2,.8,.08,.24);
 bulbs(s,[-2.1,2.75,1.35],[2.1,2.75,1.35],.2,14,loops);s.lamp(0,2.2,1.8,0xff8ad8,1.1,8);s.label=4.8;
})}
const orientRoof=o=>{o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.min.y<-.2){o.geometry.rotateX(b.max.z>1?-PI/2:PI/2);o.geometry.computeBoundingBox();if(o.geometry.boundingBox.min.y<-.2)o.geometry.rotateX(PI)}};
function stall(s,colors,w=2.9){
 for(const x of [-w/2,w/2]){post(s,x,1.15,2.15,.07,WOOD);post(s,x,-1.25,2.75,.07,WOOD)}
 awning(s.u,colors,-w/2-.25,w/2+.25,-1.45,1.55,2.85,2.12,9,.16);counter(s,-w/2,w/2,.8,.92,0x9b5f7a);
 s.c.sheet(8,1,(u,v)=>[(u-.5)*w,.35+v*2.2,-1.3+.05*sin(u*20)],mix(colors[0],0x241a3a,.55));
}
export function koru(){return sculpt(s=>{
 stall(s,[0x9b4bd0,0xff6fc4,0x3fb8c8]);
 for(let i=0;i<7;i++){const x=-1.15+i*.39,h=.18+.2*hash(i);s.g.put(geo.cyl(.05,6),pick(NEON,i),x,1.02+h/2,.72,[.075,h,.075],.15*sin(i*3),0,.2*cos(i*2));s.g.put(geo.cyl(.05,6),pick(NEON,i),x+.09,1+h*.32,.8,[.05,h*.65,.05],.3,0,-.35)}
 for(let i=0;i<4;i++){const c=pick(NEON,i+1),o=s.move(-1.1+i*.73,2.12,.5,k=>{k.p.put(geo.ring(.07,14),0xf0dfb8,0,-.3,0,.2);for(let j=0;j<5;j++)k.p.beam(c,[.2*cos(j*TAU/5),-.3+.2*sin(j*TAU/5),0],[.2*cos((j+2)*TAU/5),-.3+.2*sin((j+2)*TAU/5),0],.008,1,3);for(const d of [-.12,0,.12])k.u.put(geo.cyl(.05,4),c,d,-.68-.05*(d===0),0,[.035,.3,.012],PI)});swing(s,o,.1,1.6,i)}
 // Kivi, jonka sisällä on kiteitä.
 s.p.put(geo.ball(1),0x6a6478,1.55,.35,1.55,[.42,.4,.36]);for(let i=0;i<8;i++)s.g.put(geo.cyl(.05,5),i%2?VIOLET:PINK,1.5+.16*cos(i),.48+.05*hash(i),1.78+.06*sin(i),[.05,.28,.05],1.1+.2*sin(i),0,.4*cos(i));
 s.lamp(0,1.8,1.4,0xd08aff,.8,6);s.label=3.4;
})}
export function taide(){return sculpt(s=>{
 stall(s,[0x62dc6a,0xffd84a,0xff7a4a,0xff5fb0,0x58c8f0],3.1);
 const art=[['#1b1450','#ff4fd8','#43e0ff','#ffef6a'],['#0e3b3a','#7dff6a','#ffd84f','#ff7a3a'],['#3c0f35','#ffa63a','#ff4f8a','#fff2c8']].map((c,i)=>picture(128,160,(g,w,h)=>{mandala(g,w,h,c,7+i*3)},[0xff4fd8,0x7dff6a,0xffa63a][i]));
 art.forEach((m,i)=>{const o=new T.Mesh(new T.PlaneGeometry(.72,.9),m),x=-1+i;o.position.set(x,1.72,-1.2);s.group.add(o);s.p.box(0xf0d9a8,x,1.72,-1.24,.82,1,.05);s.tick((t,e)=>m.color.setScalar(.7+.25*e.night))});
 for(let i=0;i<6;i++)mushroom(s,-1.2+i*.48,.75,.18+.05*(i%3),.13,pick([0xd98a4a,0xb8683a,0xe0a45a],i),0xfff4d8,.97);
 // Maalausteline ja maalipurkit.
 for(const x of [-.35,.35])s.p.beam(WOOD,[1.75+x*.8,0,1.75],[1.75+x*.2,1.55,1.5],.03);s.p.beam(WOOD,[1.75,0,1.1],[1.75,1.5,1.48],.03);
 const e=new T.Mesh(new T.PlaneGeometry(.8,.8),art[1]);e.position.set(1.75,1.05,1.7);e.rotation.x=-.2;s.group.add(e);
 for(let i=0;i<4;i++){s.p.put(geo.cyl(1,8),0xd8d4cc,1.15+i*.17,.09,1.95+.08*sin(i*3),[.075,.18,.075]);s.u.put(geo.disc(8),pick(NEON,i),1.15+i*.17,.185,1.95+.08*sin(i*3),.068,-PI/2)}
 s.lamp(0,1.8,1.4,0xffe08a,.8,6);s.label=3.4;
})}
export function telttasauna(){return sculpt(s=>{
 const H=2.35,N=8,skirt=(u,v)=>{const a=u*TAU+PI/8,sq=1/Math.max(abs(cos(a)),abs(sin(a))),r=(1.62+(1-v)*.14)*Math.min(sq,1.2);return[cos(a)*r,v*1.45,-.25+sin(a)*r]};
 const col=(u,v)=>mix(0x4f7a46,0x3c6240,hash(floor(u*16),floor(v*3)));
 s.c.sheet(N*2,3,skirt,(u,v)=>v<.3?0x34523a:col(u,v));s.c.sheet(N*2,4,(u,v)=>{const p=skirt(u,1),k=1-v;return[p[0]*k,1.45+v*(H-.75)-.1*sin(v*PI),-.25+(p[2]+.25)*k]},col);
 s.p.box(0x2b3a2e,0,.72,1.4,.78,1.35,.08,-.05);s.c.sheet(3,3,(u,v)=>[.4+u*.42,1.38-v*1.3,1.46+.16*sin(u*PI)],0x5f8f52);s.g.box(0xffb14a,-.85,.95,1.33,.42,.34,.05,-.06);s.p.box(0x34523a,-.85,.95,1.36,.04,.36,.05);
 // Piippu, savu, halot, kiulu, vihdat ja kantele.
 s.p.beam(0x4a4855,[.7,1.7,-.9],[.7,3.6,-.9],.085);s.p.put(geo.cyl(.2,8),0x4a4855,.7,3.72,-.9,[.2,.16,.2]);smoke(s,.7,3.85,-.9,0xf1eee6,7,.42,3.2);
 for(let i=0;i<9;i++){const r=i<4?0:i<7?1:2,c=i<4?i:i<7?i-4:i-7;s.p.put(geo.cyl(1,7),vary(0xa8704a,.3,i),-1.95,.13+r*.21,.35+(c+r*.5)*.25,[.12,.7,.12],0,0,PI/2);s.p.put(geo.disc(7),0xe6c08c,-1.59,.13+r*.21,.35+(c+r*.5)*.25,.11,0,PI/2)}
 s.p.put(geo.cyl(1.15,10),0xc98d55,1.35,.19,1.75,[.2,.36,.2]);s.p.put(geo.disc(10),0x7ec8e0,1.35,.33,1.75,.2,-PI/2);s.p.beam(0xe6c08c,[1.4,.3,1.8],[1.62,.72,1.9],.02);
 for(let i=0;i<3;i++){s.p.beam(0xe8e0d0,[-.62+i*.0,1.75,1.3],[-.62,1.5,1.36],.02);s.p.put(geo.ball(1),vary(0x6fae4a,.25,i),1.75+.12*i,1.0-.02*i,.95+.17*i,[.13,.32,.11],.1*i)}s.p.beam(WOOD,[1.75,1.4,.75],[1.95,1.4,1.5],.03);post(s,1.72,.7,1.45,.045);post(s,1.98,1.52,1.45,.045);
 s.p.plate([0,0,.95,0,.75,.3,.1,.42],.08,0xc98544,-1.55,.1,1.7,1,-.3,.2,.25);for(let i=0;i<5;i++)s.g.box(0xfff2c8,-1.1,.27+i*.045,1.83,.62,.008,.01,-.3,.2,.25);
 s.p.box(PLANK,.95,.42,2.05,1.2,.08,.34);for(const x of [.5,1.4])s.p.box(WOOD,x,.2,2.05,.08,.4,.3);
 s.lamp(-.6,1.1,2.2,0xffa04a,1,7);s.label=4;
})}
export function ensiapu(t=fi=>fi){return sculpt(s=>{
 for(const x of [-1.5,1.5])for(const z of [-1.3,1.3])post(s,x,z,2.1,.06,0xd9dde0);
 gable(s,(u,v)=>vary(0xf7f7f0,.08,floor(u*9)+v),-1.75,1.75,-1.6,1.6,2.1,3.05);
 s.c.sheet(6,1,(u,v)=>[(u-.5)*3.1,v*2.15,-1.35],0xe9eee8);for(const k of [-1,1])s.c.sheet(4,1,(u,v)=>[k*1.52,v*2.15,-1.35+u*1.6],0xdfe8df);
 // Ensiavun yleinen merkki: valkoinen risti vihreällä.
 s.p.box(0x2d9d5f,0,2.55,1.44,1.0,.9,.06,-.62);for(const [w,h] of [[.62,.2],[.2,.62]])s.g.box(0xffffff,0,2.56,1.5,w,h,.05,-.62);
 s.p.box(0x7fb8d8,-.55,.55,-.35,1.75,.16,.75);for(const x of [-1.25,.15])for(const z of [-.6,-.1])s.p.box(0xb7bac6,x,.25,z,.05,.5,.05);s.c.put(geo.ball(1),0xffffff,-1.2,.7,-.35,[.25,.1,.3]);
 s.p.box(0x2d9d5f,.95,.72,.75,.95,.09,.6);for(const x of [.6,1.3])s.p.box(0xb7bac6,x,.35,.75,.06,.7,.45);for(let i=0;i<4;i++)s.g.put(geo.cyl(.6,8),0x9fe4ff,.65+i*.19,.9,.75,[.06,.26,.06]);
 s.p.put(geo.cyl(.98,12),0x4a9fd0,-1.35,.38,1.35,[.3,.76,.3]);s.p.box(0xffffff,-1.35,.45,1.66,.26,.3,.02);lantern(s,0,2.6,.2,0xfff4d0,.3,.14);
 s.lamp(0,1.8,1.2,0xe8fff0,.8,6);s.label=3.5;
})}
export function liput(t=fi=>fi){return sculpt(s=>{
 // Lipunmyynti on jättimäinen linnunpönttö.
 for(let i=0;i<8;i++)s.p.box(vary(0xd9a05f,.25,i),-1.05+i*.3,1.35,.55,.28,2.1,.09);for(const k of [-1,1])for(let i=0;i<5;i++)s.p.box(vary(0xb87f49,.25,i+4),k*1.18,1.35,.42-i*.3,.09,2.1+.0*i,.28);s.p.box(0xb87f49,0,1.35,-.92,2.4,2.1,.08);
 s.p.put(geo.disc(20),0x3a2433,0,1.72,.605,.52);s.g.put(geo.disc(20),0xffdb8a,0,1.72,.61,.46);s.p.put(geo.ring(.13,20),0x8a5a38,0,1.72,.63,.54);
 s.p.put(geo.ball(1),0xe89a5a,.02,1.55,.62,[.26,.3,.16]);for(const k of [-1,1])s.p.put(geo.ball(0),INK,k*.09,1.64,.77,.035);s.p.put(geo.cyl(.05,5),0xffd84a,.02,1.55,.82,[.06,.16,.06],PI/2);
 for(const side of [-1,1])s.p.sheet(6,4,(u,v)=>[side*v*1.65,3.3-v*1.15+.04*sin(u*20),-1.15+u*2.1],turf);wildflowers(s,1.1,1,1.8,5);
 s.p.beam(WOOD,[0,1.02,.6],[0,1.02,1.0],.06);s.p.box(PLANK,0,.92,.78,2.1,.09,.5);
 s.p.box(0x2e2140,0,2.62,.78,2.3,.52,.07);letters(s.g,t('LIPUT','TICKETS'),GREEN,0,2.6,.85,t('LIPUT','TICKETS').length>5?.055:.072,.05);
 // Jono: pylväät ja värikäs köysi. Rannekkeita roikkuu tapista.
 for(const [x,z] of [[-1.35,1.35],[-.2,1.7],[1.35,1.35]])post(s,x,z,.9,.06,WOOD);s.p.tube(PINK,[[-1.35,.8,1.35],[-.8,.5,1.55],[-.2,.8,1.7]],.025,.025,4,6);s.p.tube(CYAN,[[-.2,.8,1.7],[.6,.5,1.6],[1.35,.8,1.35]],.025,.025,4,6);
 for(let i=0;i<5;i++)s.u.put(geo.ring(.16,10),pick(NEON,i),.7+.05*i,1.12+.05*i,.95,.09,.3*i,.4);
 s.lamp(0,1.8,1.6,0xffd98a,.8,6);s.label=3.6;
})}
export function pysakki(t=fi=>fi){return sculpt(s=>{
 for(const x of [-1.3,1.3]){post(s,x,-.9,2.35,.08,WOOD);post(s,x,.7,2.1,.08,WOOD)}
 s.p.sheet(8,3,(u,v)=>[(u-.5)*3.2,2.45-v*.3+.03*sin(u*24),-1.15+v*2.15],turf);for(let i=0;i<9;i++)s.p.box(vary(0x4f8fa0,.25,i),-1.2+i*.3,1.2,-.95,.28,2,.07);
 s.p.box(PLANK,0,.5,-.55,2.3,.08,.45);for(const x of [-.95,.95])s.p.box(WOOD,x,.25,-.55,.1,.5,.4);
 // Kaksi nukkujaa makuupusseissa ja koira.
 for(const [x,z,c,h] of [[-.45,.15,0xd9536f,0x59402f],[-.3,.55,0x3a83a8,0xd9a05f]]){s.c.put(geo.ball(1),c,x,.18,z,[.78,.17,.2]);s.p.put(geo.ball(1),0xe0a47e,x-.78,.2,z,.14);s.p.put(geo.dome(8),h,x-.8,.23,z,.15)}
 const dog=s.move(.95,.14,.4,k=>{k.p.put(geo.ball(1),0xc88a4a,0,.08,0,[.36,.2,.24]);k.p.put(geo.ball(1),0xc88a4a,-.33,.1,.12,[.16,.13,.14]);for(const d of [-.08,.1])k.p.put(geo.ball(0),0x7c4f2c,-.32,.17,.12+d,[.09,.1,.05]);k.p.put(geo.ball(0),INK,-.48,.1,.14,.035)});s.tick(tt=>{dog.scale.y=1+.06*sin(tt*1.8)});
 s.p.beam(0xb7bac6,[1.75,0,1.0],[1.75,2.7,1.0],.045);s.p.put(geo.cyl(1,20),0xffd84a,1.75,2.6,1.05,[.38,.05,.38],PI/2);const bus=[[0,0,.42,.22],[0,-.13,.36,.05]];for(const [x,y,w,h] of bus)s.p.box(0x2e2140,1.75+x,2.62+y,1.09,w,h,.02);for(const k of [-1,0,1])s.g.box(0xfff6d0,1.75+k*.12,2.65,1.105,.09,.09,.01);
 letters(s.g,t('BUSSI','BUS'),CYAN,0,2.05,.86,.05,.04);s.label=3;
})}

// ---------- Rekvisiitta
export function festaribussi(){return sculpt(s=>{
 s.p.box(0xffc23d,0,1.35,0,2.3,1.3,7.6);s.p.box(0xf26d4f,0,.78,0,2.34,.42,7.64);s.p.box(0xfff0cf,0,2.35,-.15,2.2,.75,7.2);s.p.box(0xffc23d,0,2.8,-.15,2.3,.16,7.4);
 for(const k of [-1,1]){for(let i=0;i<6;i++)s.g.box(0xbfeaff,k*1.12,2.32,-3+i*1.12,.04,.6,.92);for(const z of [-2.3,2.4]){s.p.put(geo.cyl(1,14),INK,k*1.05,.5,z,[.5,.3,.5],0,0,PI/2);s.p.put(geo.cyl(1,8),0xd8d4cc,k*1.2,.5,z,[.22,.06,.22],0,0,PI/2)}
  for(let i=0;i<9;i++)s.u.put(geo.ball(0),pick(loops,i),k*1.17,1.35+.25*sin(i*1.4),-3.3+i*.82,[.03,.26,.26])}
 s.g.box(0xbfeaff,0,2.3,3.6,1.9,.72,.05);for(const k of [-1,1])s.g.put(geo.ball(1),0xfff2b8,k*.8,1.1,3.8,.16);
 for(let i=0;i<5;i++)s.p.put(i%2?geo.box:geo.ball(1),pick([0xd9536f,0x59b5a4,0x7a55a8,0x3a83a8],i),.4*sin(i*2),3.1,-2.6+i*1.1,[.5,.3,.4],0,i);
})}
export function infotaulu(){return sculpt(s=>{
 for(const x of [-.95,.95])post(s,x,0,2.3,.08);s.p.box(0xdcc090,0,1.35,.02,1.95,1.15,.07);s.p.sheet(6,2,(u,v)=>[(u-.5)*2.4,2.5-v*.35,-.35+v*.8],turf);
 for(const [x,y,w,h,c] of [[-.6,1.5,.5,.68,0xfff6e2],[-.02,1.42,.42,.5,0xffd84a],[.5,1.55,.5,.36,0x8fe0e8],[.56,1.12,.42,.32,0xf59ad0]]){s.p.box(c,x,y,.07,w,h,.02,0,0,.05*sin(x*9));for(let i=0;i<4;i++)s.p.box(0x4a3f58,x,y+h*.3-i*h*.17,.085,w*(.7-.15*(i%2)),.03,.01)}
 s.p.put(geo.ball(0),0xe2455a,-.6,1.8,.09,.035);s.label=2.8;
})}
export function viitta(){return sculpt(s=>{post(s,0,0,2.5,.09);
 [[1.95,.35,0x59b5a4],[1.6,-.5,0xf26d6d],[1.25,.9,0xffd84a],[.92,-1.2,0x9d62ff]].forEach(([y,a,c],i)=>s.p.plate([0,-.13,.85,-.13,1.05,0,.85,.13,0,.13],.06,c,0,y+.3,0,1,0,a,.05*sin(i*4)));s.p.put(geo.ball(1),0xc88a4a,0,2.62,0,[.16,.18,.16]);s.g.put(geo.ball(0),YELLOW,.06,2.66,.14,.04);s.g.put(geo.ball(0),YELLOW,-.06,2.66,.14,.04)})}
export function nuotio(){return sculpt(s=>{
 for(let i=0;i<11;i++){const a=i*TAU/11;s.p.put(geo.ball(0),vary(STONE,.35,i),cos(a)*.75,.13,sin(a)*.75,[.2,.18,.2],i,i*2)}
 for(let i=0;i<5;i++){const a=i*TAU/5;s.p.beam(0x4b3428,[cos(a)*.55,.08,sin(a)*.55],[0,.55,0],.075,1,6)}flames(s,0,.12,0,.62);
 for(const a of [.5,2.3,3.9,5.3]){const x=cos(a)*1.85,z=sin(a)*1.85;s.p.put(geo.cyl(1,8),vary(WOOD,.3,a*4),x,.24,z,[.2,1.35,.2],0,-a,PI/2)}
 const sparks=[0,1,2,3,4].map(i=>s.move(0,0,0,k=>k.g.put(geo.ball(0),0xffc85a,0,0,0,.035)));s.tick(t=>sparks.forEach((o,i)=>{const k=(t*.4+i/5)%1;o.position.set(.35*sin(i*7+k*4),.6+k*2.3,.35*cos(i*5+k*3));o.scale.setScalar(1.1-k)}));
 smoke(s,0,1.1,0,0xcfc8c0,4,.32,3);s.p.box(0xc98544,1.5,.52,1.2,.3,.62,.1,0,.6,.35);s.p.beam(0xc98544,[1.62,.75,1.1],[1.95,1.35,.95],.035);
 s.lamp(0,1.1,0,0xff9040,1.7,10);
})}
export function hengailu(){return sculpt(s=>{
 const P=[[-2,-1.6],[2,-1.6],[-2,1.6],[2,1.6]];for(const [x,z] of P)post(s,x,z,2.6,.1,BARK);for(const z of [-1.6,1.6])s.p.beam(BARK,[-2.3,2.6,z],[2.3,2.6,z],.08);
 [0xff8f3f,0x9d62ff,0x43b8c8,0xff5fb0].forEach((c,i)=>s.u.sheet(8,2,(u,v)=>[-1.75+i*1.1+v*.85,2.62-.55*sin(u*PI),-1.6+u*3.2],u=>mix(c,0xffffff,.16*(floor(u*8)%2))));
 for(let i=0;i<10;i++){const a=i*2.4,r=.35+.42*sqrt(i);s.c.put(geo.ball(1),pick([0xffd84a,0xff5fb0,0x59b5a4,0x9d62ff,0xf26d4f],i),cos(a)*r,.14,sin(a)*r*.85,[.38,.14,.3],0,a)}
 s.c.sheet(6,4,(u,v)=>[(u-.5)*3.4,.03,(v-.5)*2.6],(u,v)=>pick([0xb8483f,0xf0b45a,0x2f8a8a],floor(u*6)+floor(v*4)));bulbs(s,[-2,2.5,1.6],[2,2.5,1.6],.35,12);s.lamp(0,2,0,0xffb060,.7,6);
})}
export function bajamajat(){return sculpt(s=>{[0x3a83c8,0x3f9d63,0x3a83c8].forEach((c,i)=>{const x=-1.25+i*1.25;
 s.p.box(c,x,1.1,0,1.1,2.1,1.1);s.p.box(mix(c,0xffffff,.35),x,1.05,.56,.78,1.8,.05);s.p.sheet(4,3,(u,v)=>[x+(u-.5)*1.22,2.15+.24*sin(u*PI),(v-.5)*1.22],0xf2f4f0);s.p.beam(0x6a6677,[x+.36,2.1,-.35],[x+.36,2.62,-.35],.05);s.g.put(geo.disc(10),i===1?0xff5a4a:0x7dff6a,x+.26,1.12,.6,.055);for(let j=0;j<3;j++)s.p.box(mix(c,0x000000,.25),x,1.72+j*.08,.59,.42,.035,.02)});
 s.p.plate([0,.17,-.15,.02,-.09,-.14,0,-.05,.09,-.14,.15,.02],.03,0xffd84a,0,1.42,.59);})}
export function vesi(t=fi=>fi){return sculpt(s=>{
 for(const x of [-1.1,1.1])post(s,x,-.5,2.3,.07,WOOD);s.u.sheet(9,4,(u,v)=>[(u-.5)*2.7,2.65-v*.55+.14*sin(u*9+v*2),-.95+v*1.75],(u,v)=>mix(0x3aa8dc,0xa8ecff,sin(u*9+v*2)*.4+.4));
 s.p.put(geo.cyl(1,14),0x5a8fc8,0,.98,-.35,[1.0,.62,.45],0,0,0);s.p.box(0xb9c4cc,0,.62,.32,2.3,.16,.55);s.p.box(0x7ed0e8,0,.7,.32,2.15,.03,.42);for(const x of [-.7,0,.7]){s.p.beam(0xd8dce4,[x,1.1,.05],[x,1.1,.32],.035);const d=s.move(x,1.05,.34,k=>k.g.put(geo.ball(0),0xa8ecff,0,0,0,[.03,.08,.03]));s.tick(tt=>{d.position.y=1.05-((tt*1.4+x)%1+1)%1*.34})}
 letters(s.g,t('VESI','WATER'),0xbdf3ff,0,2.15,.86,.062,.04);for(let i=0;i<4;i++)s.g.put(geo.cyl(.6,7),pick([0x9fe4ff,0xf59ad0,0xd8ff9a],i),-1.35+.02*i,.17,.35+i*.2,[.08,.33,.08]);s.lamp(0,1.6,1,0xa8d8ff,.3,5);
})}
function dome(s,x,z,r,a,b,ry=0){for(const k of [s.c])k.inside(x,0,z,ry,()=>{k.sheet(12,5,(u,v)=>{const th=u*TAU,ph=v*PI/2;return[cos(th)*cos(ph)*r*1.15,sin(ph)*r*.92,sin(th)*cos(ph)*r]},(u,v)=>floor(u*6)%2?a:b);k.sheet(3,3,(u,v)=>[(u-.5)*r*.8*(1-v*.6),v*r*.66,r*(1.03-.28*v*v)],0x2a2238);k.sheet(2,2,(u,v)=>[(.22+u*.4)*r,.05+v*.45*r,r*(1.08+.12*u)],mix(a,0xffffff,.3))})}
export function telttaryhma(){return sculpt(s=>{
 dome(s,-1.55,-.6,.95,0xf0b03a,0xe0843a,.5);dome(s,1.6,.5,.95,0x6fcf5a,0x48a856,-.3);dome(s,.25,-1.75,.9,0xe85fa0,0x9b4bb8,.1);
 for(const [x,z] of [[-.7,1.8],[.9,1.9],[-.6,.35],[.65,.1]])s.p.beam(0xb7bac6,[x,0,z],[x,1.75,z],.03);s.c.sheet(5,5,(u,v)=>[-.95+u*2.05,1.8+.22*sin(u*PI)*sin(v*PI),.05+v*2],(u,v)=>mix(0x2f8a9a,0x54b8c0,hash(floor(u*5),floor(v*5))));
 s.p.box(PLANK,0,.42,1.05,.9,.06,.55);for(const k of [-1,1])s.p.box(WOOD,k*.35,.2,1.05,.06,.4,.45);s.p.put(geo.cyl(.8,8),0x5a5f70,-.12,.52,1.05,[.1,.15,.1]);s.g.put(geo.ball(0),ORANGE,.28,.52,1.05,.07);
 for(const [x,c] of [[-.85,0xd9536f],[1.0,0x3a83a8]]){s.c.sheet(2,3,(u,v)=>[x+(u-.5)*.5,.38+.5*Math.max(0,v-.45),1.55+v*.55],c)}bulbs(s,[-1.55,1.3,.2],[1.6,1.3,.6],.18,9);
})}
export function kupoli(){return sculpt(s=>{dome(s,0,0,1.55,0xe85f3f,0x3aa0b8,.4);s.p.put(geo.ball(1),0x3f9d63,1.45,.2,1.35,[.45,.19,.2],0,.6);s.p.beam(DARKWOOD,[-1.5,0,1.2],[-1.5,2.2,1.2],.035);const f=s.move(-1.5,2.15,1.2,k=>k.u.sheet(5,2,(u,v)=>[u*.95,-v*.55,.07*sin(u*7)],(u,v)=>v<.5?0xffd84a:0xe85fa0));s.tick(t=>{f.rotation.y=.4*sin(t*1.3)})})}
function wheels(s,xs,z,r=.36){for(const x of xs)for(const k of [-1,1]){s.p.put(geo.cyl(1,14),INK,x,r,k*z,[r,.22,r],PI/2);s.p.put(geo.cyl(1,8),0xc8ccd6,x,r,k*(z+.08),[r*.5,.1,r*.5],PI/2)}}
export function asuntoauto(){return sculpt(s=>{
 s.p.box(0xf7ecd2,.3,1.55,0,4,1.95,1.95);s.p.box(0xf26d4f,.3,1.25,0,4.03,.3,1.98);s.p.box(0xffc23d,.3,1.0,0,4.03,.18,1.98);s.p.box(0xf7ecd2,-2.05,1.05,0,1.0,1.0,1.85);s.p.box(0xf26d4f,-2.1,.72,0,1.1,.35,1.88);s.g.box(0xbfeaff,-1.92,1.75,0,.5,.55,1.7,0,0,.45);wheels(s,[-1.75,1.4],.88);
 s.p.box(0x59b5a4,1.15,1.35,.99,.72,1.55,.04);s.g.box(0xffdf94,-.35,1.85,.99,1.1,.58,.04);s.p.box(0xfff6e2,-.35,1.85,1.0,.05,.6,.05);awning(s.u,[0xf26d4f,0xfff6e2],-.95,2.1,.98,2.5,2.45,2.05,8,.08,.2);for(const x of [-.8,1.95])s.p.beam(0xb7bac6,[x,0,2.4],[x,2.05,2.4],.03);
 s.p.box(0x7a55a8,.4,2.62,0,1.5,.2,1.2);s.p.beam(0x3a83a8,[-.8,2.72,.4],[1.7,2.72,.4],.11);s.g.put(geo.ball(1),0xfff2b8,-2.62,.85,.6,.12);s.g.put(geo.ball(1),0xfff2b8,-2.62,.85,-.6,.12);bulbs(s,[-.95,2.2,2.5],[2.1,2.2,2.5],.15,10);s.lamp(.5,1.7,2,0xffc56a,.6,5);
})}
export function auto(c=0x4f9fb0){return sculpt(s=>{s.p.box(c,0,.68,0,3.5,.62,1.6);s.p.put(geo.box,c,-.1,.42,0,[3.6,.2,1.64]);s.p.plate([-1.15,0,-.8,.62,.75,.62,1.2,0],1.4,mix(c,0xffffff,.2),0,.98,-.7);for(const k of [-1,1]){s.g.box(0xbfeaff,-.42,1.28,k*.71,.62,.42,.03);s.g.box(0xbfeaff,.38,1.28,k*.71,.66,.42,.03);s.g.put(geo.ball(1),0xfff2b8,-1.77,.72,k*.55,.11);s.g.put(geo.ball(0),0xff5a4a,1.77,.75,k*.6,.08)}wheels(s,[-1.1,1.15],.76,.33);s.p.box(0xd9536f,0,1.68,0,1.1,.13,.95);s.c.put(geo.ball(1),0x59b5a4,.1,1.83,0,[.6,.17,.3])})}
export function aggregaatti(){return sculpt(s=>{const box=s.move(0,0,0,k=>{k.p.box(0xf0b03a,0,.75,0,2,1.1,1.05);k.p.box(0x4a4459,0,.16,0,2.15,.16,1.15);for(let i=0;i<6;i++)k.p.box(0x6b4c1c,-.72+i*.16,.8,.54,.07,.6,.03);k.g.box(0x7dff6a,.6,1.02,.54,.4,.2,.03);k.p.box(0x4a4459,.6,.62,.54,.42,.4,.03);k.p.beam(0x4a4459,[-.7,1.25,-.2],[-.7,1.85,-.2],.07);k.p.sheet(3,1,(u,v)=>[-1+u*2,1.32,-.53+v*1.06],0xffc75a)});s.tick(t=>{box.position.y=.006*sin(t*44)});smoke(s,-.7,1.9,-.2,0xb8b4b0,3,.14,1.1);s.p.tube(INK,[[1.0,.4,.3],[1.5,.05,.7],[2.2,.04,.5],[2.9,.04,1.0]],.045,.045,5,9)})}
export function kattodeko(){return sculpt(s=>{ // tähtipurje: maalattu koivunrunko ja viisi lepakonsiipeä
 s.p.beam((x,y)=>hash(floor(y*4))>.55?0x4a3a50:0xf0e8da,[0,0,0],[0,4.8,0],.17,.7,8);
 const top=s.move(0,4.7,0,k=>{for(let i=0;i<8;i++){const a=i*TAU/8,b=TAU/16,long=i%2?2.6:3.5;k.u.sheet(6,4,(u,v)=>{const w=(v-.5)*2,r=u*long*(1-.42*abs(w)*u),th=a+w*b*(1-.15*u);return[cos(th)*r,.35-1.25*Math.pow(u,1.3)+.18*sin(PI*abs(w))*u,sin(th)*r]},(u,v)=>abs(v-.5)<.13||floor(u*6)%2?mix(0xff4fd8,0xffa1e8,u):mix(0x5a22b8,0x2a42c8,u));
  k.g.put(geo.cyl(.02,4),pick(NEON,i),cos(a)*long*.98,-1.35,sin(a)*long*.98,[.11,.32,.11],PI);k.g.put(geo.cyl(.02,4),pick(NEON,i),cos(a)*long*.98,-1.15,sin(a)*long*.98,[.11,.12,.11])}k.g.put(geo.ball(1),YELLOW,0,.42,0,.2)});
 s.tick(t=>{top.rotation.y=.16*sin(t*.3);top.position.y=4.7+.05*sin(t*1.1)});s.lamp(0,3.2,0,0xc26aff,.9,8);
})}
export function graffiti(){return sculpt(s=>{const art=picture(512,160,(g,w,h)=>{tiedye(g,w,h,[0xff4fa8,0xffd84a,0x54d8ff,0x8ef06a,0x9d62ff],1,1.7);
  for(const [x,y,r,c] of [[.2,.45,.27,'#fff6d8'],[.52,.58,.32,'#fff6d8'],[.83,.44,.25,'#fff6d8']]){g.lineWidth=h*.035;g.strokeStyle='#2a1240';g.fillStyle=c;g.beginPath();g.ellipse(x*w,y*h,r*h*1.45,r*h*.85,0,0,7);g.fill();g.stroke();g.fillStyle='#e2455a';g.beginPath();g.arc(x*w+6,y*h,r*h*.55,0,7);g.fill();g.fillStyle='#1b1030';g.beginPath();g.arc(x*w+8,y*h,r*h*.3,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x*w+r*h*.16+6,y*h-r*h*.2,r*h*.1,0,7);g.fill()}});
 const o=new T.Mesh(new T.PlaneGeometry(4.6,1.55),art);o.position.set(0,1.15,.09);s.group.add(o);s.p.box(DARKWOOD,0,1.15,0,4.7,1.66,.12);for(const x of [-2.2,0,2.2])post(s,x,-.1,2.2,.09,WOOD);for(let i=0;i<5;i++){s.p.put(geo.cyl(1,8),0xd8d4cc,-1.3+i*.24,.11,.5+.1*sin(i*3),[.06,.22,.06],i===2?PI/2:0,i);s.u.put(geo.cyl(.6,8),pick(NEON,i),-1.3+i*.24,i===2?.11:.25,.5+.1*sin(i*3),[.05,.07,.05])}s.tick((t,e)=>art.color.setScalar(.74+.2*e.night))})}
export function karrysauna(){return sculpt(s=>{ // tynnyrisauna pyörillä järven rannassa
 for(let i=0;i<22;i++){const a=i*TAU/22;s.p.box(vary(0xb87745,.28,i),0,1.55+cos(a)*1.05,sin(a)*1.05,3,.1,.31,a)}for(const x of [-1.2,0,1.2])s.p.put(geo.ring(.04,24),0x4a4855,x,1.55,0,1.1,0,PI/2);
 for(const x of [-1.42,1.42])s.p.put(geo.disc(22),(a,b,c)=>vary(0x9a6038,.3,floor(c*4)+9),x,1.55,0,1.02,0,PI/2);s.p.box(0x6b4028,1.46,1.35,.15,.06,1.35,.72);s.g.put(geo.disc(14),0xffc56a,1.5,1.7,.15,.22,0,PI/2);s.g.put(geo.disc(14),0xffc56a,.2,1.75,1.09,.3);s.p.put(geo.ring(.15,14),DARKWOOD,.2,1.75,1.09,.31);
 for(const x of [-.9,.9])s.p.box(DARKWOOD,x,.5,0,.2,.35,1.7);wheels(s,[-.2],1.0,.42);s.p.beam(0x4a4855,[-.9,2.4,0],[-.9,3.6,0],.09);s.p.put(geo.cyl(.2,8),0x4a4855,-.9,3.72,0,[.2,.16,.2]);smoke(s,-.9,3.85,0,0xf1eee6,6,.36,2.8);for(let i=0;i<3;i++)s.p.box(vary(PLANK,.2,i),1.75+i*.22,.52-i*.2,.15,.26,.08,.9);s.lamp(1.9,1.6,.2,0xffb35a,.8,6);
})}
export function sienikanto(){return sculpt(s=>{s.p.put(geo.cyl(.82,10),BARK,0,.38,0,[.72,.8,.72]);s.p.put(geo.disc(10),0xd9aa6e,0,.785,0,.58,-PI/2);for(const r of [.2,.38])s.p.put(geo.ring(.04,12),0xa87646,0,.79,0,r,PI/2);for(let i=0;i<5;i++){const a=i*1.3;s.p.tube(BARK,[[cos(a)*.6,.25,sin(a)*.6],[cos(a)*.95,.05,sin(a)*.95]],.16,.05,5,3)}
 mushroom(s,.95,.55,.95,.55,PINK);mushroom(s,1.4,.95,.5,.3,CYAN);mushroom(s,-.85,.85,.65,.38,GREEN);mushroom(s,-.25,1.1,.35,.22,ORANGE);mushroom(s,.2,-.05,.38,.26,VIOLET,0xfff4d8,.78);s.g.put(geo.ball(0),0xfff4a8,.55,.55,.62,.045);s.g.put(geo.ball(0),0xfff4a8,.4,.55,.7,.045);s.lamp(.3,1,.8,0xff7ae0,.7,5)})}
export function runko(){return sculpt(s=>{s.p.tube((x,y)=>y>.5?mix(MOSS,BARK,hash(x*4)*.5):BARK,[[-2.6,.35,.3],[-.8,.4,0],[1.2,.33,-.1],[2.7,.22,.15]],.4,.17,8,9);s.p.put(geo.disc(9),0xd9aa6e,-2.62,.35,.3,.39,0,-PI/2);for(const [x,z] of [[-1.4,.5],[.4,-.6],[1.5,.45]])s.p.beam(BARK,[x,.45,0],[x+.35,1.05,z],.08,.4,5);mushroom(s,-1,.45,.34,.22,ORANGE,0xfff4d8,.35);mushroom(s,-.5,.4,.24,.16,ORANGE,0xfff4d8,.35);mushroom(s,1.2,.5,.4,.24,GREEN);})}

export const buildings={astra_portti:portti,astra_bussi:pysakki,astra_ss:suomisaundi,astra_py:pyorre,astra_chill:chilli,astra_sirkus:sirkus,astra_backstage:toimisto,astra_baari:baari,astra_ruoka:ruoka,
 astra_pirista:pirista,astra_koru:koru,astra_taide:taide,astra_sauna:telttasauna,astra_ensiapu:ensiapu,astra_lippu:liput};
export const props={astra_infotaulu:infotaulu,astra_opaste_viitta:viitta,astra_nuotio:nuotio,astra_hengailu_alue:hengailu,astra_bajamaja:bajamajat,astra_vesipiste:vesi,astra_teltta_ryhma:telttaryhma,astra_teltta_kupoli:kupoli,
 astra_asuntoauto:asuntoauto,astra_auto:auto,astra_aggregaatti:aggregaatti,astra_kattodeko:kattodeko,astra_graffitiseina:graffiti,astra_karrysauna:karrysauna,astra_kanto_sienet:sienikanto,astra_kaatunut_puu:runko};
