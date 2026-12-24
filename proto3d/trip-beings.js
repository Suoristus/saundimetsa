// Matkan olennot: Kelohirvi, Mohikaanin rumpu, arvoitusten kysyjät ja kokeiden esineet.
import * as T from './lib/three.module.js';
import {clay,geo,mats,sculpt,seeded} from './astra-kit.js';
import {blend,drop} from './puppet.js';
import {critters} from './critters.js';
import {RAIN,mushroom} from './trip-worlds.js';

const {sin,cos,abs,min,max,PI,floor,pow}=Math,TAU=PI*2;
const pair=fn=>{for(const s of[-1,1])fn(s)};
// Kelohirvi: hirvi hopeanharmaata keloa, sarvet hehkuvat
export function snagMoose(){
 const rig=critters.moose({id:'kelohirvi'}),old=[];
 rig.root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry.clone(),p=g.attributes.position,c=g.attributes.color,m=g.attributes.mark,q=new T.Color();delete g.dispose;
  // Sarvet levitetään, jotta ne näkyvät pelaajan takaa.
  for(let i=0;i<p.count;i++){if(p.getY(i)>1.94&&abs(p.getX(i))>.15)p.setXYZ(i,p.getX(i)*1.5,1.94+(p.getY(i)-1.94)*1.75,p.getZ(i)*1.1-.07);const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=c.getX(i)*.3+c.getY(i)*.6+c.getZ(i)*.1;
   if(y>1.94&&abs(x)>.15||y>2.02){q.set(0x3fc8a0).lerp(new T.Color(0xd8a848),min(1,max(0,(y-1.98)*.9)));m.setX(i,2)}
   else{const ring=(y*7+.6*sin(z*9)+.4*sin(x*14)+20)%1,v=min(1,.32+l*2.2);if(l<.012){q.setRGB(.02,.015,.03)}else if(ring<.10){q.set(0x5ae0c8);m.setX(i,2)}else q.set(blend(0x5a5f78,0xc4c8d8,v*(ring<.55?1:.72)))}
   c.setXYZ(i,q.r,q.g,q.b)}
  old.push(g);o.geometry=g});
 return {...rig,step:rig.step,dispose(){rig.dispose();for(const g of old)drop(g)}};
}
// Mohikaanin lentävä poronnahkarumpu
export const flyingDrum=()=>sculpt(s=>{
 s.p.put(geo.cyl(1,28),0x8a5a34,0,-.13,0,[1.12,.26,1.12]);s.c.put(geo.disc(28),0xf0dfb8,0,.005,0,1.08,-PI/2);s.g.put(geo.ring(.02,32),0xffc85a,0,-.24,0,1.02,PI/2);
 const red=0xb0422a,dot=(a,r,w=.05)=>s.p.put(geo.disc(8),red,cos(a)*r,.013,sin(a)*r,w,-PI/2),bar=(a,b)=>s.p.beam(red,[a[0],.012,a[1]],[b[0],.012,b[1]],.018,1,4);
 for(let i=0;i<8;i++){const a=i/8*TAU;bar([cos(a)*.80,sin(a)*.80],[cos(a)*.95,sin(a)*.95]);dot(a+.39,.88,.035)}
 for(let i=0;i<10;i++){const a=i/10*TAU,c=RAIN[i%7],m=s.move(cos(a)*1.12,-.2,sin(a)*1.12,k=>{k.u.box(c,0,-.24,0,.05,.48,.02);k.p.put(geo.ball(1),0xffd86a,0,-.52,0,.05)});s.tick(t=>{m.rotation.z=.25*sin(t*2+i);m.rotation.x=.2*cos(t*1.7+i*2)})}
});

const smile=(k,x,y,z,w,c=0x1a1026,flip=0)=>k.p.put(geo.ring(.16,10,PI),c,x,y,z,[w,w*.7,w],0,0,flip?0:PI);
const eye=(s,x,y,z,r,iris=0x2a7a4a,phase=0)=>{ // iso silmä: valkuainen, iiris ja luomi
 s.g.put(geo.ball(2),0xfff8e8,x,y,z,[r,r,r*.6]);const m=s.move(x,y,z,k=>{k.g.put(geo.ball(1),iris,0,0,r*.42,[r*.62,r*.62,r*.3]);k.g.put(geo.ball(1),0x120c1c,0,0,r*.62,[r*.32,r*.32,r*.16]);k.g.put(geo.ball(0),0xffffff,r*.16,r*.2,r*.76,r*.09)});
 s.tick(t=>{m.position.x=x+r*.14*sin(t*.6);m.position.y=y+r*.06*sin(t*.9+1)});return m;
};
const lid=(s,x,y,z,r,c,closed=0,phase=0)=>{const m=s.move(x,y,z,k=>k.p.put(geo.dome(12),c,0,0,0,[r*1.14,r*1.14,r*.80]));s.tick(t=>{const b=closed||pow(max(0,sin(t*.75+phase)),60);m.rotation.x=-.45+1.45*b});return m};

// HM_RIDDLE-luettelon järjestys. Jokainen katsoo +z-suuntaan ja seisoo maassa.
const askers=[
 // Puhuva kanto
 s=>{const bark=0x7a5238,q=(a,v)=>1.35*(1+.9*pow(1-v,5))*(1+.07*sin(a*9));s.p.sheet(26,9,(u,v)=>{const a=u*TAU,r=q(a,v);return[cos(a)*r,2.5*v,sin(a)*r*.85]},(u,v)=>floor(u*52)&1?bark:0x5a3a2c);
  s.p.put(geo.disc(24),0xe8c48a,0,2.5,0,[1.36,1.16,1],-PI/2);for(const r of[.95,.65,.35])s.p.put(geo.ring(.03,24),0xb07a44,0,2.51,0,[r,r*.85,r],PI/2);
  for(let i=0;i<16;i++){const a=i/16*TAU;s.u.put(geo.ball(1),i&1?0x7fcf4a:0x4fa84a,cos(a)*1.32,2.45+.1*sin(i*3),sin(a)*1.12,[.34,.18+.1*(i%3),.3])}
  pair(d=>{eye(s,d*.50,1.62,1.10,.34,0x5fae3a);lid(s,d*.50,1.62,1.10,.34,0x6a4630);s.u.put(geo.ball(1),0x7fcf4a,d*.52,2.10,1.10,[.42,.11,.2],0,0,d*.18)});
  s.p.put(geo.ball(1),0x8a5a3c,0,1.22,1.28,[.22,.30,.26]);const jaw=s.move(0,.66,1.30,k=>{k.p.put(geo.ball(2),0x1e1018,0,0,0,[.52,.26,.14]);k.g.put(geo.ball(1),0xff7a8a,0,-.10,.07,[.26,.10,.08])});s.tick(t=>{jaw.scale.y=.35+.75*abs(sin(t*3.1))*max(.15,sin(t*.8))});
  mushroom(s,1.55,.9,.55,.75,0xff5a6e,4);mushroom(s,-1.6,.6,.6,.9,0xffb53a,5);mushroom(s,.55,2.5,-.3,.6,0x9a6aff,6)},
 // Varjo-DJ: peilikasvot ja kaksi hehkuvaa levyä
 s=>{const k=s.p;k.sheet(20,8,(u,v)=>{const a=u*TAU,r=(1.05-.62*v)*(1+.06*sin(a*6)*(1-v));return[cos(a)*r,3.1*v,sin(a)*r*.7-.2]},(u,v)=>v>.9?0x2c2340:0x17112a);
  s.u.sheet(20,1,(u,v)=>{const a=u*TAU,r=1.10+.06*sin(a*6);return[cos(a)*r,.03+.10*v,sin(a)*r*.7-.2]},0x9a5aff);
  const h=s.move(0,3.62,.0,m=>{m.p.put(geo.dome(16),0x1c1530,0,.1,-.12,[.70,.80,.66]);m.p.put(geo.ball(2),0x1c1530,0,0,-.18,[.62,.66,.52]);
   for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){const x=i*.095,y=j*.095;if(x*x/.27+y*y/.36<1)m.g.box(blend(0x5ad8ff,0xffd0f4,.5+.5*sin(i*1.7+j*2.3)),x,y,.36-.35*(x*x+y*y),.085,.085,.03,y*.6,x*.8)}
   pair(d=>{m.u.put(geo.cyl(1,14),0xff4fa8,d*.66,.02,-.05,[.24,.20,.24],0,0,PI/2)});m.p.put(geo.ring(.07,16,PI),0x3a2f5a,0,.05,-.05,[.68,.80,.68])});s.tick(t=>{h.rotation.z=.10*sin(t*2.6);h.rotation.y=.25*sin(t*.7)});
  k.box(0x2a2148,0,1.42,1.15,3.4,.22,1.0);k.box(0x1c1530,0,.7,1.2,3.0,1.3,.7);s.g.box(0x7dff6a,0,.95,1.56,2.4,.05,.02);s.g.box(0xff4fa8,0,.72,1.56,1.8,.05,.02);s.g.box(0x4fc3ff,0,.49,1.56,1.2,.05,.02);
  pair(d=>{const p=s.move(d*.92,1.56,1.15,m=>{m.p.put(geo.cyl(1,28),0x0f0b1c,0,0,0,[.44,.05,.44]);m.u.put(geo.ring(.03,28),d>0?0x7dff6a:0xffb347,0,.03,0,.34,PI/2);m.g.put(geo.disc(16),d>0?0xff4fa8:0x4fc3ff,0,.032,0,.15,-PI/2);m.g.box(0xffffff,.26,.035,0,.14,.01,.03)});s.tick(t=>{p.rotation.y=-t*2.4*d});
   s.p.tube(0x17112a,[[d*.55,2.6,0],[d*1.15,2.2,.4],[d*.95,1.66,1.1]],.17,.11,7,8);s.p.put(geo.ball(1),0x3a2f5a,d*.95,1.68,1.12,[.15,.08,.17])})},
 // Pöllöjen neuvosto (pöllöt lisätään eläiminä)
 s=>{s.p.tube(0x5f4632,[[-3.2,.2,-.2],[-2.2,1.5,0],[-.6,1.9,.1],[1,1.8,.05],[2.5,2.25,-.1],[3.4,3.1,-.3]],.32,.12,8,16);s.p.tube(0x5f4632,[[-2.9,-.2,-.2],[-3.2,1.6,-.4],[-3,3.8,-.6]],.34,.12,8,8);for(const [x,y] of[[-3,3.8],[3.4,3.1],[-2.2,1.6]])for(let i=0;i<6;i++)s.u.put(geo.ball(1),blend(0x4fbf6a,0x9a6aff,i/6),x+.4*sin(i*2),y+.25*cos(i*3),-.4+.3*sin(i*5),[.34,.16,.3])},
 // Suuri varjo: silmät ovat kaiuttimia
 s=>{s.p.sheet(30,14,(u,v)=>{const a=u*TAU,r=2.35*cos(pow(v,1.6)*PI/2)*(1+.07*sin(a*11+v*8))+.05;return[cos(a)*r,4.7*v,sin(a)*r*.72-.3]},(u,v)=>floor(u*60)&1?0x2c2050:0x221840);
  s.u.sheet(30,1,(u,v)=>{const a=u*TAU,r=2.46+.16*sin(a*11);return[cos(a)*r,.03+.14*v,sin(a)*r*.72-.3]},0x8a4fff);
  pair(d=>{s.p.put(geo.cyl(1,26),0x0e0a1a,d*.86,3.05,1.02,[.80,.24,.80],PI/2);s.u.put(geo.ring(.07,28),0xff5fa8,d*.86,3.05,1.16,.76);const m=s.move(d*.86,3.05,1.12,k=>{k.p.put(geo.cyl(.35,22),0x4a3a6a,0,0,0,[.62,.22,.62],PI/2);k.g.put(geo.ball(2),0xffd84a,0,0,.12,[.24,.24,.12])});s.tick(t=>{const b=pow(1-t*2.4%1,2);m.position.z=1.12+.16*b;m.scale.setScalar(1+.07*b)});
   s.p.tube(0x2c2050,[[d*2.0,2.2,0],[d*2.9,1.7,.7],[d*2.6,.7,1.5]],.42,.26,8,8);for(let i=0;i<4;i++)s.p.beam(0x3a2c66,[d*2.6-.24+i*.16,.72,1.6],[d*2.6-.30+i*.20,.20,1.95],.09,.3,5);
   s.p.tube(0x3a2c66,[[d*.9,4.35,-.2],[d*1.5,5.1,-.2],[d*1.35,5.8,-.2]],.22,.04,6,8)});
  const m=s.move(0,1.75,1.36,k=>{k.p.put(geo.ball(2),0x08050f,0,0,0,[1.0,.44,.18]);for(let i=0;i<7;i++)k.g.put(geo.cyl(0,4),0xfff0d8,-.72+i*.24,.26-.10*abs(i-3)*.5,.12,[.09,.24,.07],PI)});s.tick(t=>{m.scale.y=.75+.35*pow(1-t*2.4%1,2)})},
 // Kultainen ja kulunut kaapeli
 s=>{s.p.tube(0x6a4a34,[[-2.4,-.3,-.4],[-2.2,1.8,-.4],[-2.5,3.6,-.4],[-1.2,4.5,-.1],[1,4.4,0],[2.9,4.9,-.2]],.42,.10,8,18);for(let i=0;i<12;i++)s.u.put(geo.ball(1),blend(0x3fae6a,0xc8ff6a,(i%4)/4),-2.6+i*.5+.2*sin(i*4),4.7+.35*sin(i*2.3),-.3+.3*cos(i*3),[.55,.3,.45]);
  const cable=(x,c,c2,plug,seed,glow)=>{const m=s.move(x,4.35,.1,k=>{const S=glow?k.g:k.p;for(let i=0;i<3;i++)S.put(geo.ring(.06,22),i&1?c2:c,.04*sin(i*2),-1.1-.05*i,.09*i,[.62,.85,.8]);S.tube(c,[[0,0,0],[.05,-.2,.05],[0,-.4,.05]],.05,.05,6,4);S.tube(c,[[.5,-1.6,.1],[.42,-2.2,.2],[.1,-2.45,.25],[-.05,-2.9,.25]],.055,.055,6,8);k.p.put(geo.cyl(.8,10),plug,-.05,-3.05,.25,[.10,.34,.10]);k.g.put(geo.cyl(1,8),0xf4f0e0,-.05,-3.34,.25,[.04,.30,.04]);k.g.put(geo.ball(1),0xf4f0e0,-.05,-3.50,.25,.055);
    if(!glow)for(const [a,b] of[[.6,-1],[-.55,-1.3],[.42,-2.2]])k.p.put(geo.ball(1),0xd8d0c0,a,b,.12,[.10,.13,.10])});s.tick(t=>{m.rotation.z=.10*sin(t*1.1+seed);m.rotation.y=.4*sin(t*.5+seed)})};
  cable(-.55,0xffd24a,0xfff0a0,0xffb52e,0,1);cable(1.35,0x3a3446,0x4a4256,0x5a5a64,2,0)},
 // Tähdet kysyvät kuorossa: tähtikuvio, joka laulaa
 s=>{const ring=s.move(0,3.1,-.6,k=>{for(let i=0;i<40;i++){const a=i/40*TAU,r=2.7+.25*sin(i*2.4);k.g.put(geo.ball(0),RAIN[i%7],cos(a)*r,sin(a)*r,0,.05+.05*(i%3))}for(let i=0;i<12;i++){const a=i/12*TAU;k.g.beam(0x4f8adf,[cos(a)*2.4,sin(a)*2.4,0],[cos(a+TAU/12)*2.4,sin(a+TAU/12)*2.4,0],.012,1,4)}});s.tick(t=>{ring.rotation.z=t*.12});
  const star=(x,y,r,c,i)=>{const m=s.move(x,y,0,k=>{const P=[];for(let j=0;j<10;j++){const a=j/10*TAU+PI/2,q=r*(j&1?.50:1);P.push(cos(a)*q,sin(a)*q)}k.g.plate(P,r*.22,c,0,0,0);pair(d=>k.g.put(geo.ball(1),0x1a1238,d*r*.20,r*.10,r*.26,[r*.075,r*.12,r*.05]))}),o=s.move(x,y,0,k=>k.g.put(geo.ball(1),0x1a1238,0,-r*.18,r*.26,[r*.13,r*.13,r*.05]));s.tick(t=>{const b=.12*sin(t*1.4+i);m.position.y=y+b;o.position.y=y+b;m.rotation.z=.10*sin(t*1.1+i*2);o.scale.setScalar(.45+.75*abs(sin(t*2.4+i*.4)))})};
  star(0,3.4,1.25,0xffe88a,0);star(-1.75,2.2,.80,0x9ae0ff,1);star(1.75,2.2,.80,0xffa8e0,2);star(-.75,1.15,.55,0xb8ffb0,3);star(.8,1.1,.55,0xd0b8ff,4)},
 // Löylyhenki nousee kiukaasta
 s=>{for(let i=0;i<4;i++)s.p.box(i&1?0x5a5a6a:0x6a6a7c,0,.22+i*.30,0,2.3,.28,1.7);s.p.box(0x15101f,0,.55,.88,1.0,.7,.06);s.g.box(0xff8a2e,0,.50,.92,.8,.5,.03);const f=s.move(0,.28,.96,k=>{for(let i=0;i<5;i++)k.g.put(geo.cyl(0,5),i&1?0xffd84a:0xff5a2a,-.3+i*.15,.18,0,[.09,.4+.1*(i%2),.03])});s.tick(t=>{f.scale.y=.8+.3*sin(t*13)*sin(t*7)});
  const r=seeded(5);for(let i=0;i<26;i++){const a=r()*TAU,q=r();s.p.put(geo.ball(1),blend(0x4a4458,0x8a8094,r()),cos(a)*q*1.0,1.36+.24*r(),sin(a)*q*.7,[.28,.22,.26],r(),r()*3);if(i%4===0)s.g.put(geo.ball(0),0xff7a2a,cos(a)*q*.8,1.44,sin(a)*q*.6,.16)}
  const puffs=[[0,2.35,.0,.75],[0,3.2,.0,1.0],[-.55,2.75,.1,.6],[.55,2.75,.1,.6],[0,4.0,.05,.95],[-1.15,3.35,.2,.42],[1.15,3.35,.2,.42],[-1.6,3.9,.3,.34],[1.6,3.9,.3,.34],[.35,4.85,-.1,.40],[.10,5.35,-.1,.26]];
  puffs.forEach(([x,y,z,q],i)=>{const m=s.move(x,y,z,k=>k.g.put(geo.ball(2),(a,b,c)=>blend(0xd8a8c8,0xfff8f4,min(1,max(0,.55+b/q*.45+.2*c))),0,0,0,q));s.tick(t=>{m.position.set(x+.13*sin(t*1.1+y),y+.08*sin(t*1.6+i),z);m.scale.setScalar(1+.05*sin(t*2+i*1.3))})});
  const g=s.move(0,4.05,.92,k=>{pair(d=>k.g.put(geo.ball(1),0x3a2048,d*.33,.14,0,[.10,.17,.07]));k.g.put(geo.ball(1),0xff8aa8,-.55,-.12,-.06,[.14,.09,.05]);k.g.put(geo.ball(1),0xff8aa8,.55,-.12,-.06,[.14,.09,.05]);k.g.put(geo.ball(1),0x3a2048,0,-.24,.0,[.15,.18,.06])});s.tick(t=>{g.position.x=.13*sin(t*1.1+4);g.position.y=4.05+.08*sin(t*1.6+4)})},
 // Revontulikettu (kettu lisätään eläimenä): hehkuva häntäviuhka ja kinos
 s=>{s.p.put(geo.dome(20),(a,b)=>b>.8?0xffffff:0xbcd4f8,0,-.1,0,[3.0,1.35,2.0]);const strips=[];for(let i=0;i<9;i++)strips.push(s.move(0,1.5,-1.1,k=>{const c=[0x5affa0,0x6affd8,0x6ac8ff,0xb08aff,0xff8ae0][i%5];k.g.sheet(5,12,(u,v)=>{const w=(.10+.42*sin(v*PI*.9))*(1-.5*v);return[(u-.5)*w+.25*sin(v*4+i),3.7*v,-.5*sin(v*3)]},(u,v)=>blend(c,0x5a3aa8,pow(v,2.2)))}));
  s.tick(t=>strips.forEach((m,i)=>{m.rotation.z=(i-4)*.21+.10*sin(t*1.1+i*.7);m.rotation.x=-.25+.12*sin(t*.8+i)}))},
 // Tähtisauna: kolme planeettaa lauteilla
 s=>{for(let i=0;i<3;i++)s.p.box(i&1?0xc98a54:0xb87844,0,.9-.0*i,-.35+i*.36,6.0,.14,.32);for(let i=0;i<3;i++)s.p.box(i&1?0xb87844:0xc98a54,0,.38,.8+i*.34,6.0,.14,.30);for(const x of[-2.8,0,2.8]){s.p.box(0x8a5834,x,.42,-.1,.18,.9,.9);s.p.box(0x8a5834,x,.15,1.1,.18,.4,.8)}
  const planet=(x,R,a,b,i,make)=>{const m=s.move(x,.97+R,.05,k=>{k.p.put(geo.ball(3),(q,w)=>{const n=(w/R*2.6+.25*sin(q/R*5)+9)%1;return n<.45?a:b},0,0,0,R);k.c.sheet(24,2,(u,v)=>{const q=u*TAU,r=R*(1.03);return[cos(q)*r*cos(-.55+v*.35),R*sin(-.55+v*.35)*1.03,sin(q)*r*cos(-.55+v*.35)]},u=>floor(u*24)%6<2?0xfff4e0:RAIN[i*2]);make(k,R)});s.tick(t=>{m.rotation.z=.05*sin(t*1.2+i*2);m.position.y=.97+R+.03*sin(t*1.7+i)});return m};
  const look=(k,R,shut)=>pair(d=>{if(shut)k.p.put(geo.ring(.18,10,PI),0x2a1840,d*R*.34,R*.22,R*.90,[R*.17,R*.13,R*.1],0,0,PI);else{k.g.put(geo.ball(1),0xfff8e8,d*R*.34,R*.24,R*.86,[R*.19,R*.23,R*.1]);k.g.put(geo.ball(1),0x1a1026,d*R*.32,R*.24,R*.95,[R*.09,R*.12,R*.05])}});
  planet(-1.95,.80,0xff9a5a,0xffc87a,0,(k,R)=>{look(k,R);k.p.put(geo.ball(1),0x4a1830,0,-R*.18,R*.94,[R*.24,R*.26,R*.08]);k.u.sheet(30,1,(u,v)=>{const a=u*TAU,r=R*(1.35+.25*v);return[cos(a)*r,.25*cos(a)*R,sin(a)*r]},0xffe07a)});
  planet(.05,.92,0x4ac8b8,0x8ae8c8,1,(k,R)=>{look(k,R);smile(k,0,-R*.10,R*.93,R*.18);pair(d=>k.p.put(geo.ball(1),0x3aa898,d*R*1.02,R*.12,0,[R*.14,R*.30,R*.24]));k.p.tube(0x3aa898,[[R*.9,-R*.4,R*.3],[R*1.35,-R*.1,R*.45],[R*1.18,R*.3,R*.25]],R*.10,R*.09,6,7)});
  planet(2.0,.76,0x8a7ae8,0xb0a0ff,2,(k,R)=>{look(k,R,1);k.p.put(geo.ball(1),0x3a2a6a,0,-R*.24,R*.93,[R*.09,R*.09,R*.05]);k.c.put(geo.cyl(.05,12),0xe2504c,-R*.12,R*1.15,0,[R*.55,R*.9,R*.55],0,0,.25);k.c.put(geo.ball(1),0xffffff,-R*.36,R*1.62,0,R*.14)});
  for(let i=0;i<3;i++){const z=s.move(2.5,2.9,.3,k=>{k.g.box(0xd8d0ff,0,.13,0,.26,.05,.03);k.g.box(0xd8d0ff,0,-.13,0,.26,.05,.03);k.g.box(0xd8d0ff,0,0,0,.05,.32,.03,0,0,-.8)});s.tick(t=>{const q=(t*.28+i/3)%1;z.position.set(2.45+.5*q+.12*sin(q*9),2.4+1.6*q,.3);z.scale.setScalar(.5+.9*q*(1-max(0,q-.8)*5))})}},
 // Sammaleen haltija kasvaa kannosta
 s=>{s.p.sheet(18,3,(u,v)=>{const a=u*TAU,r=1.0*(1+.7*pow(1-v,4));return[cos(a)*r,.9*v,sin(a)*r]},(u)=>floor(u*36)&1?0x6a4a36:0x55392c);const r=seeded(9);
  const b=s.move(0,.8,0,k=>{for(let i=0;i<90;i++){const v=i/90,a=i*2.4,w=(1.0-.35*v)*sin(min(1,v*1.08+.18)*PI*.93+.1);k.u.put(geo.ball(1),blend(blend(0x2f8a4a,0xa8e85a,r()),0x4fd8b0,v*.4),cos(a)*w,.1+2.5*v,sin(a)*w*.85,[.32,.24,.30],r(),r()*3)}k.p.put(geo.ball(2),0xe8c89a,0,1.45,.52,[.66,.62,.42]);k.p.put(geo.ball(1),0xd8a878,0,1.32,.98,[.13,.15,.16]);smile(k,0,1.18,.88,.20,0x4a2030);
   for(const [x,z,h,c] of[[-.35,.1,.55,0xff5a6e],[.32,-.1,.70,0xffb53a],[.02,.25,.42,0x9a6aff]])mushroom(k,x,2.45,z,h,c,h*10);pair(d=>{eye(k,d*.27,1.60,.90,.20,0x8a5ae8);k.p.tube(0x8a6a4a,[[d*.85,.9,.3],[d*1.45,1.1,.7],[d*1.55,1.7,.9]],.09,.05,6,8);for(let j=0;j<3;j++)k.p.beam(0x8a6a4a,[d*1.55,1.68,.9],[d*(1.40+j*.16),2.0,.95],.035,.4,4)})});
  s.tick(t=>{b.rotation.z=.07*sin(t*1.2);b.scale.set(1,1+.02*sin(t*2),1)})},
 // Peilijärvi: pinnan alla näkyy pelaaja ilman kantamuksiaan
 s=>{const r=seeded(3);for(let i=0;i<22;i++){const a=i/22*TAU;s.p.put(geo.ball(1),(q,b)=>b>.18?0xffffff:0xa8bce8,cos(a)*3.0,.18,sin(a)*2.5,[.42+.2*r(),.26+.18*r(),.38])}for(const a of[.4,1.9,2.6,3.6,5.2])for(let j=0;j<3;j++)s.u.beam([0x5adfff,0x8a8aff,0x6affc0][j],[cos(a)*3.3,0,sin(a)*2.8],[cos(a)*3.3+.3*(j-1),1.1-.25*abs(j-1),sin(a)*2.8],.13,.05,6);
  for(let i=0;i<3;i++){const m=s.move(0,.37,0,k=>k.g.put(geo.ring(.008,40),0xc8fff0,0,0,0,1,PI/2));s.tick(t=>{const q=(t*.18+i/3)%1;m.scale.set(.4+2.3*q,1,.3+1.9*q);m.visible=q<.93})}}];
export function asker(i,hero){
 const m=sculpt(askers[i]),pets=[],mine=[];
 if(i===2)[[-1.7,1.85,.1,2.1],[.05,2.05,.1,2.5],[1.75,2.15,.05,2.1]].forEach(([x,y,z,k],n)=>{const o=critters.owl({id:'matka'+n}),q=o.root.scale.x*k/1.5;o.root.position.set(x,y,z);o.root.scale.setScalar(q);m.root.add(o.root);pets.push({o,q,n})});
 if(i===7){const o=critters.fox({id:'revontuli'}),q=o.root.scale.x*4.3;o.root.scale.setScalar(q);o.root.position.set(0,1.18,.1);m.root.add(o.root);pets.push({o,q,n:0})}
 if(i===10){const c=new T.Mesh(new T.CircleGeometry(1,48).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q;uniform float t;void main(){float a=sin(q.x*7.+sin(q.y*5.+t*.4)*1.2+t*.3),b=sin(q.x*17.-t*.5+q.y*3.);vec3 c=mix(vec3(.04,.12,.30),vec3(.20,.95,.60),smoothstep(.1,1.,a)*(.6+.4*b));c=mix(c,vec3(.65,.30,.95),smoothstep(.3,1.,-a)*.6);gl_FragColor=vec4(c,.88);}'}));c.scale.set(3,1,2.5);c.position.y=.32;c.renderOrder=1;m.root.add(c);mine.push(c);
  if(hero){hero.root.rotation.x=-PI/2;hero.root.scale.multiplyScalar(1.5);hero.root.scale.z*=.05;hero.root.position.set(0,.40,1.45);m.root.add(hero.root);pets.push({o:hero,n:0,mirror:1})}}
 return{root:m.root,tick(t,dt){m.tick(t,{});for(const c of mine)c.material.uniforms.t.value=t;for(const p of pets){if(p.mirror){p.o.step(dt,0,'wave');p.o.root.rotation.z=.05*sin(t*1.3);continue}p.o.step(dt);if(i===2){const w=[3.1,1.2,.0][p.n],b=pow(max(0,sin(t*w*TAU/2)),6);p.o.root.scale.set(p.q*(1+.05*b),p.q*(1+.10*b),p.q*(1+.05*b))}}},
  dispose(){for(const p of pets)p.o.dispose();for(const c of mine){c.geometry.dispose();c.material.dispose()}m.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.geometry.dispose()})}};
}
// Muistikivien merkit järjestyksessä: puu, sieni, tuli, kuu, sulka, pöllö
export const stones=()=>[
 k=>{for(let i=0;i<3;i++)k.u.put(geo.cyl(.05,8),i&1?0x5fd07a:0x3fae5a,0,-.10+i*.17,0,[.26-.055*i,.26,.26-.055*i]);k.p.box(0x9a6a40,0,-.30,0,.08,.16,.08)},
 k=>mushroom(k,0,-.32,0,.50,0xff4f5e,2),
 k=>{k.g.put(geo.ball(2),0xff6a22,0,-.12,0,[.21,.22,.13]);k.g.put(geo.cyl(0,10),0xff6a22,.02,.14,0,[.185,.40,.12],0,0,-.1);k.g.put(geo.ball(1),0xffe25e,0,-.15,.08,[.12,.15,.09]);k.g.put(geo.cyl(0,8),0xffe25e,0,.03,.08,[.10,.24,.07])},
 k=>{const P=[];for(let i=0;i<=14;i++){const a=PI*.32+i/14*PI*1.36;P.push(cos(a)*.29,sin(a)*.29)}for(let i=0;i<=14;i++){const a=PI*1.56-i/14*PI*1.12;P.push(.13+cos(a)*.235,sin(a)*.235)}k.g.plate(P,.09,0xffe88a,.06,0,-.04)},
 k=>{k.g.sheet(2,12,(u,v)=>{const w=.12*sin(PI*min(1,v*.92+.08))*(1-.25*v);return[(u-.5)*2*w+.10*sin(v*2.4)-.04,-.24+.56*v,.02*abs(u-.5)]},(u,v)=>v>.72?0xff5fa8:floor(v*12)&1?0x6ad8ff:0xd8f8ff);k.p.tube(0xfff4d8,[[-.10,-.36,.01],[-.03,-.05,.02],[.05,.28,.02]],.016,.008,5,8)},
 k=>{k.p.put(geo.ball(2),0xa07850,0,-.05,0,[.23,.29,.16]);k.p.put(geo.ball(2),0xe8d8b8,0,-.12,.07,[.15,.19,.12]);pair(d=>{k.g.put(geo.ball(1),0xfff4d8,d*.095,.09,.13,[.09,.09,.05]);k.g.put(geo.ball(1),0x1a1026,d*.095,.09,.17,[.045,.05,.03]);k.p.beam(0xa07850,[d*.12,.18,.02],[d*.17,.33,.0],.05,.1,5)});k.g.put(geo.cyl(0,5),0xffb52e,0,.02,.18,[.035,.08,.03],PI)}
].map(fn=>sculpt(k=>{fn(k)}));
export const drumFace=()=>sculpt(s=>{s.p.put(geo.cyl(1,32),0x8a5a34,0,0,-.10,[1.10,.2,1.10],PI/2);s.p.put(geo.disc(32),0xf0dfb8,0,0,.005,1.06);const red=0xb0422a,l=(a,b,w=.03)=>s.p.beam(red,[...a,.02],[...b,.02],w,1,4);
 s.p.put(geo.ring(.06,24),red,0,0,.01,.26);for(let i=0;i<8;i++){const a=i/8*TAU;l([cos(a)*.34,sin(a)*.34],[cos(a)*.52,sin(a)*.52])}for(const [x,y] of[[-.62,.35],[.62,-.4]]){l([x-.12,y],[x+.12,y]);l([x-.12,y],[x-.14,y-.16]);l([x+.12,y],[x+.13,y-.16]);l([x+.12,y],[x+.22,y+.12]);l([x+.22,y+.12],[x+.18,y+.24],.02);l([x+.22,y+.12],[x+.30,y+.22],.02)}
 l([-.75,-.45],[-.45,-.45]);l([-.6,-.45],[-.6,-.2]);l([.5,.5],[.75,.5]);l([.5,.5],[.62,.72]);l([.75,.5],[.62,.72])});
