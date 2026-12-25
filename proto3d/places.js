// Tynnyrisauna, Hirvilava ja Jörön tila. Runko on malli (kylä lisää siihen kurkistusaukon), liikkuva osa tulee dress.js:n kautta.
// Mitat metreinä ovesta: x oikealle, z eteen.
import * as T from './lib/three.module.js';
import {clay,geo,letters,sculpt,seeded} from './astra-kit.js';
import {shell} from './homes.js';

const {sin,cos,PI,abs,min,max,floor,sqrt}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k,fr=x=>x-floor(x);
const ramp=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)},tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const SNOW=0xeaf2fb,UV=[0xff5fc8,0x5fe8ff,0xffe04a,0x9aff6a,0xff8a3a,0xb87aff];
const steam=(s,n,x,y,z,size,rise,rate,color=0xf0ece8,drift=.5)=>{for(let i=0;i<n;i++){const o=s.move(x,y,z,k=>k.p.put(geo.ball(1),color,0,0,0,1));s.tick(t=>{const k=fr(t*rate+i/n);o.position.set(x+drift*k*k+.12*sin(t*.7+i*2),y+rise*k,z-.35*k*k);o.scale.setScalar(.02+size*sin(PI*Math.pow(k,.7)))})}};

// ---- Sauna on jättiläistynnyri. Katolla kiuas, johon kauha heittää löylyt.
const R=2.12,CX=.05,CY=2.16,FRONT=-.42,WALL=-1.62,BACK=-4.72;
const bulge=z=>R*(1-.075*((z-(FRONT+BACK)/2)/((FRONT-BACK)/2))**2),HONEY=[0xc98444,0xb97438,0xd8944e,0xc07c3e];
export function barrel(){
 const k=clay(),roof=clay(),lit=clay(),n=28,Z=v=>lerp(FRONT,BACK,v),q=seeded(4);
 const skin=(off,z0=0,z1=1)=>(u,v)=>{const z=Z(lerp(z0,z1,v)),a=u*TAU,r=bulge(z)+off;return[CX+r*sin(a),CY+r*cos(a),z]};
 k.sheet(n*2,10,skin(0),(u,v)=>floor(u*n*2)%2?tone(HONEY[floor(u*n)%4],.93+.12*abs(sin(v*21+floor(u*n)*3))):HONEY[floor(u*n)%4]);k.sheet(n,3,skin(-.11,0,.36),(u)=>tone(HONEY[floor(u*n)%4],.80));
 k.sheet(n,1,(u,v)=>{const a=u*TAU,r=bulge(FRONT)-.11*v;return[CX+r*sin(a),CY+r*cos(a),FRONT]},(u)=>[0xf0c080,0xe4b070][floor(u*n)%2]);
 for(const v of[.05,.30,.62,.93]){const r=bulge(Z(v));k.put(geo.ring(.028,34),0x39343f,CX,CY,Z(v),[r+.012,r+.012,3.2]);for(let i=0;i<8;i++)k.put(geo.ball(0),0x9a94a2,CX+(r+.05)*sin(i*TAU/8+.3),CY+(r+.05)*cos(i*TAU/8+.3),Z(v),.040)}
 // Päreet: pyöristetyt tiilet turkooseina riveinä
 for(let r=0;r<6;r++){const a0=-1.02+r*.34+.17;for(const e of[0]){roof.sheet(22,2,(u,v)=>{const s=a0<0?-1:1,z=lerp(FRONT+.10,BACK-.08,s>0?1-u:u),row=min(5-r,r),a=s*(lerp(row*.34,row*.34+.42,v)+(v>.9?.035*abs(sin(u*22*PI)):0)),R2=bulge(z)+.055+.05*(2-row)*.6+.035*v;return[CX+R2*sin(a),CY+R2*cos(a),z]},(u,v)=>[0x2f8f8a,0x277c80,0x3aa096][(floor(u*22)+r*2)%3])}}
 roof.beam(0x1f5f66,[CX,CY+bulge(FRONT)+.17,FRONT+.12],[CX,CY+bulge(BACK)+.17,BACK-.1],.075,1,6);
 // Etuseinä, ovi ja pyöreä ikkuna, jossa löyly kiemurtelee
 for(let i=0;i<17;i++){const x=-1.92+i*.24,h=sqrt(max(0,1.98**2-x*x));k.box(i%2?0xe0ac6a:0xd49c58,CX+x,CY,WALL,.235,h*2,.10)}k.put(geo.disc(28),0x8a5430,CX,CY,BACK+.03,bulge(BACK)-.05,0,PI);
 k.box(0x6a3a24,CX,1.44,WALL+.08,1.16,2.12,.08);for(let i=0;i<5;i++)k.box([0xb0452e,0xc4553a][i%2],CX-.4+i*.2,1.42,WALL+.14,.192,2.0,.05);for(const y of[.72,2.12])k.box(0x6a2a20,CX,y,WALL+.175,.96,.09,.02);k.tube(0xf0d8a0,[[CX+.34,1.28,WALL+.17],[CX+.40,1.45,WALL+.25],[CX+.34,1.62,WALL+.17]],.026,.026,6,8);
 lit.put(geo.disc(18),0xffb84a,CX,1.72,WALL+.172,.25);k.put(geo.ring(.16,18),0xf0e0b8,CX,1.72,WALL+.18,[.26,.26,.25]);for(const e of[-1,0,1])k.tube(0x7a3a20,[0,.33,.66,1].map((v,i)=>[CX+e*.10+(i%2?.035:-.035),1.58+v*.28,WALL+.185]),.014,.010,4,8);
 for(const e of[-1,1]){k.put(geo.ring(.15,14),0xf0e0b8,CX+e*1.12,2.02,WALL+.08,[.28,.28,.3]);lit.put(geo.disc(14),0xffc85a,CX+e*1.12,2.02,WALL+.06,.26);k.box(0xf0e0b8,CX+e*1.12,2.02,WALL+.085,.035,.52,.02);k.box(0xf0e0b8,CX+e*1.12,2.02,WALL+.085,.52,.035,.02)}
 // Kuistin lattia, lauteet, askelmat ja kehto
 for(let i=0;i<13;i++)k.box(i%2?0xd8a566:0xc99058,CX-1.50+i*.25,.40,(FRONT+WALL)/2,.24,.07,1.16);
 for(const e of[-1,1]){k.box(0xe8bc80,CX+e*1.42,.86,(FRONT+WALL)/2,.52,.07,1.10);for(const z of[-.62,-1.36])k.box(0xa86a38,CX+e*1.36,.62,z,.07,.44,.07)}
 k.box(0xb5804a,CX,.12,-.20,1.5,.08,.34);k.box(0xc99058,CX,.27,-.36,1.4,.08,.26);for(const z of[-1.0,-2.5,-4.1]){k.box(0x6a4430,CX,.10,z,2.9,.20,.26);for(const e of[-1,1])k.plate([0,0,.62,0,.62,.62,.30,.30],.24,0x7a5238,CX+e*.72,.18,z-.12+(e<0?.24:0),1,0,e<0?PI:0)}
 // Kuistin tavarat: kiulu, juomat, pyyhe ja sauna-lyhty
 k.put(geo.cyl(1.12,12),0xe0a860,CX+1.40,1.02,-.78,[.15,.26,.15]);for(const y of[.95,1.09])k.put(geo.ring(.06,14),0x8a5a30,CX+1.40,y,-.78,[.165,.165,.25],PI/2);k.beam(0x9a6a3a,[CX+1.42,1.05,-.78],[CX+1.12,1.42,-.60],.018);
 for(const [z,c] of[[-1.12,0x5a9a3a],[-1.28,0xe8b04a]]){k.beam(c,[CX+1.36,.90,z],[CX+1.36,1.08,z],.042,.9,8);k.beam(c,[CX+1.36,1.08,z],[CX+1.36,1.18,z],.020)}
 k.sheet(3,4,(u,v)=>[CX-1.20-.03*sin(u*8)+.02,.90-.5*max(0,v-.45)/.55+(v<.45?.0:0),lerp(-.72,-1.12,u)-.0],(u,v)=>floor(v*8)%2?0xf6ead0:0x3f8fc0);for(let i=0;i<3;i++)k.put(geo.cyl(1,10),[0xf6ead0,0xff8ac0,0x5fc8d0][i],CX-1.50,.97+i*.0,-.72-i*.22,[.09,.34,.09],PI/2,PI/2);
 k.box(0x3a2418,CX,3.62,FRONT+.02,1.82,.50,.07);letters(lit,'SAUNA',0xffd27a,CX+.03,3.62,FRONT+.075,.056,.04);
 // Katon kiuas ja piippu
 const y=CY+bulge(-2.6);k.box(0x4a3a38,CX-.1,y+.12,-2.6,1.20,.24,1.10);k.put(geo.cyl(1.05,12),0x3a3640,CX-.1,y+.50,-2.6,[.56,.58,.56]);for(let i=0;i<12;i++){const a=i*TAU/12;k.beam(0x6a6472,[CX-.1+.60*cos(a),y+.24,-2.6+.60*sin(a)],[CX-.1+.64*cos(a),y+.86,-2.6+.64*sin(a)],.022,1,4)}k.put(geo.ring(.05,18),0x6a6472,CX-.1,y+.84,-2.6,[.64,.64,.6],PI/2);lit.box(0xff7a2e,CX-.1,y+.42,-2.02,.34,.24,.04);for(let i=0;i<3;i++)k.box(0x2a2630,CX-.22+i*.12,y+.42,-1.99,.025,.26,.03);
 for(let i=0;i<20;i++){const a=i*G,r=.50*sqrt(i/20);k.put(geo.ball(1),tone([0x8a8088,0x756c76,0x9a9098][i%3],.9+.2*q()),CX-.1+r*cos(a),y+.86+.14*(1-r*1.6),-2.6+r*sin(a),[.17,.13,.16],0,a)}lit.put(geo.disc(12),0xff6a24,CX-.1,y+.84,-2.6,.52,-PI/2);
 const ch=clay();ch.beam(0x5a5662,[CX+.95,3.7,-3.7],[CX+.95,5.55,-3.7],.17,1,10);ch.put(geo.ring(.12,12),0x7a7684,CX+.95,5.5,-3.7,[.18,.18,.25],PI/2);ch.put(geo.cyl(.1,10),0x3a3640,CX+.95,5.92,-3.7,[.30,.22,.30]);for(let i=0;i<3;i++)ch.beam(0x3a3640,[CX+.95+.15*cos(i*TAU/3),5.5,-3.7+.15*sin(i*TAU/3)],[CX+.95+.2*cos(i*TAU/3),5.83,-3.7+.2*sin(i*TAU/3)],.015,1,3);
 // Halkopino takana ja palju
 for(let r=0;r<5;r++)for(let i=0;i<6;i++){const z=-2.4-i*.24-.12*(r%2),x=CX+2.36;k.beam(0x9a6840,[x-.2,.15+r*.2,z],[x+.32,.15+r*.2,z],.103,1,7);k.put(geo.disc(7),0xf0cc90,x+.325,.15+r*.2,z,.093,0,PI/2)}
 k.sheet(18,2,(u,v)=>{const a=u*TAU,r=.84+.03*v;return[-2.95+r*sin(a),.06+.78*v,-2.1+r*cos(a)]},(u)=>floor(u*18)%2?0xb5723a:0xc8854a);k.sheet(18,1,(u,v)=>{const a=u*TAU,r=.87-.10*v;return[-2.95+r*sin(a),.84,-2.1+r*cos(a)]},0xe8bc80);for(const h of[.22,.62])k.put(geo.ring(.022,22),0x39343f,-2.95,h,-2.1,[.865,.865,1.2],PI/2);
 k.beam(0x3a3640,[-2.95,.9,-3.02],[-2.95,2.25,-3.02],.10,1,9);k.put(geo.cyl(.3,9),0x3a3640,-2.95,2.34,-3.02,[.19,.16,.19]);k.box(0x4a4450,-2.95,.55,-3.02,.34,.9,.30);lit.box(0xff7a2e,-2.95,.40,-3.18,.2,.2,.02);for(let i=0;i<2;i++)k.box(0xc99058,-2.95,.16+i*.22,-1.12+(-.16*i),.7,.07,.24);
 return shell([['runko',k],['katto',roof],['chimney',ch],['valot',lit,{emissive:0xff9a4a,emissiveIntensity:.75}]]);
}
export function barrelLife(s,t,winter){
 const y=CY+bulge(-2.6),px=CX-.1,pz=-2.6,T0=9;
 // Kauha kippaa veden kiukaalle, ja kuuma pilvi pöllähtää.
 s.p.beam(0x8a5a34,[px-1.28,3.6,pz],[px-1.28,y+1.40,pz],.075,.85,7);s.p.beam(0x8a5a34,[px-1.28,y+1.38,pz-.16],[px-1.28,y+1.38,pz+.16],.05);
 const ladle=s.move(px-1.28,y+1.40,pz,k=>{k.p.beam(0xe0a860,[-.95,.10,0],[1.02,0,0],.052,.85,7);k.p.put(geo.ball(1),0xc0442e,-.98,.10,0,.085);k.p.put(geo.dome(12),0xc07a3a,1.24,.16,0,[.31,.30,.31],PI);k.p.put(geo.ring(.08,14),0xe8bc80,1.24,.16,0,[.31,.31,.4],PI/2)});
 const water=s.move(1.24,.12,0,k=>k.g.put(geo.disc(12),winter?0xc8f0ff:0x6fd0f0,0,0,0,.28,-PI/2));ladle.add(water);
 s.tick(t=>{const q=t%T0,a=ramp(.4,1.1,q)*(1-ramp(2.0,3.0,q));ladle.rotation.z=.10*sin(t*1.1)*(1-a)-1.25*a;water.scale.setScalar(1-.96*ramp(.7,1.2,q)+.96*ramp(3.4,5.5,q));});
 for(let i=0;i<7;i++){const o=s.move(0,0,0,k=>k.g.put(geo.ball(0),0x8fe0ff,0,0,0,[.05,.09,.05]));s.tick(t=>{const q=t%T0-.95-i*.10,on=q>0&&q<.42;o.visible=on;if(on)o.position.set(px-.55+.45*q+.06*sin(i*4),y+1.35-2.6*q*q,pz+.10*cos(i*5))})}
 for(let i=0;i<13;i++){const a=i*G,o=s.move(0,0,0,k=>k.p.put(geo.ball(1),0xfbf6f0,0,0,0,1));s.tick(t=>{const k=(t%T0-1.3-i*.07)/3.3,on=k>0&&k<1;o.visible=on;if(!on)return;const r=.25+1.05*Math.pow(k,.6);o.position.set(px+r*cos(a)*.8,y+1.0+(1.0+.14*i)*Math.pow(k,.7),pz+r*sin(a)*.8);o.scale.setScalar((.24+.42*k)*sin(PI*Math.pow(k,.5))+.001)})}
 steam(s,5,CX+.95,6.0,-3.7,.32,2.0,.16,0xd9d6d2);steam(s,4,-2.95,2.45,-3.02,.13,.9,.3,0xc8c4c0,.3);steam(s,4,-2.95,.9,-2.1,winter?.30:.17,.9,.2,0xf6f2ee,.15);
 // Paljussa kelluu ankka ja saunatonttu kurkistaa piipun takaa.
 s.p.put(geo.disc(20),winter?0x8fd4e4:0x4fb8cc,-2.95,.74,-2.1,.79,-PI/2);const duck=s.move(-2.95,.76,-2.1,k=>{k.p.put(geo.ball(1),0xffd23a,0,.06,0,[.12,.09,.16]);k.p.put(geo.ball(1),0xffd23a,0,.20,.08,.085);k.p.put(geo.ball(0),0xff8a2a,0,.19,.17,[.05,.02,.05]);for(const e of[-1,1])k.p.put(geo.ball(0),0x18121e,e*.045,.225,.145,.016)});s.tick(t=>{duck.position.set(-2.95+.42*sin(t*.31),.76+.012*sin(t*2.3),-2.1+.40*sin(t*.23+1));duck.rotation.y=t*.4;duck.rotation.z=.08*sin(t*2.1)});
 const elf=s.move(CX+.95,5,-4.02,k=>{k.p.put(geo.ball(1),0x7a7a86,0,-.10,0,[.17,.26,.15]);k.p.put(geo.ball(1),0xf0b890,0,.20,.02,.15);k.p.put(geo.ball(1),0xf08a7a,0,.19,.17,.045);k.p.put(geo.ball(1),0xf4f0ea,0,.07,.11,[.14,.17,.08]);k.p.put(geo.cyl(.03,9),0xd0342c,0,.50,-.01,[.165,.46,.165],-.12);for(const e of[-1,1])k.p.put(geo.ball(0),0x18121e,e*.055,.235,.145,.020)});elf.rotation.y=.7;s.tick(t=>{const q=t%17,u=ramp(5,5.7,q)*(1-ramp(9.5,10.2,q));elf.position.set(CX+.95-.38*u,3.72+.62*u,-4.0+.1*u);elf.rotation.z=.30*u+.08*sin(t*3)*u;elf.visible=u>.01});
 // Vihdat ja kuistin valosarja
 for(const [x,a] of[[-.86,.10],[.98,-.12]]){s.p.beam(0xcaa46a,[CX+x,2.98,WALL+.12],[CX+x+a*.2,2.74,WALL+.14],.03);for(let i=0;i<12;i++)s.p.put(geo.ball(0),tone(0x5f9a40,.75+.4*abs(sin(i*3+x))),CX+x+a*.4+.12*cos(i*G),2.66-i*.042,WALL+.18+.08*sin(i*G),[.10,.11,.08])}
 for(let i=1;i<12;i++){const a=(i-6)*.21;s.g.put(geo.ball(0),UV[i%4],CX+(R-.24)*sin(a),CY+(R-.24)*cos(a)-.02,FRONT-.05,[.045,.06,.045])}
 if(winter)s.p.sheet(18,1,(u,v)=>{const a=u*TAU,r=.88-.11*v;return[-2.95+r*sin(a),.88+.04*sin(u*31),-2.1+r*cos(a)]},SNOW);
 s.label=6.9;s.pool=[0xffa84a,0,.8,4.2];
}

// ---- Hirvilava: hirvi seisoo lavan päällä, DJ soittaa etujalkojen välissä. Selässä solmuvärjätty loimi.
const FUR=[0x8a5a3c,0x7c4e34,0x986746],hide=(x,y,z)=>FUR[floor(abs(sin(x*5.1+floor(y*4)*2.3+z*3.7))*3)%3];
const dye=(u,v)=>{const a=u-.5,b=v-.5,r=Math.hypot(a,b);return UV[floor((r*7+Math.atan2(b,a)/TAU*3+8+.15*sin(r*40))*2)%6]};
export function moose(){
 const k=clay(),lit=clay();
 // Lava: tukkikehys, kansi ja askelmat
 for(let i=0;i<20;i++)k.box(i%2?0xa8703e:0xb87e48,-2.85+i*.30,.50,-2.75,.29,.08,4.1);for(const z of[-.76,-4.72])k.beam(0x7a4e30,[-3.0,.26,z],[3.0,.26,z],.24,1,9);for(const x of[-3,3])k.beam(0x7a4e30,[x,.26,-.72],[x,.26,-4.78],.24,1,9);
 for(let i=0;i<9;i++){const x=-2.6+i*.65;k.beam(0x8a5a38,[x,.24,-1.0],[x,.24,-.54],.225,1,10);k.put(geo.disc(14),0xf0cc90,x,.24,-.535,.205);lit.put(geo.ring(.10,14),UV[i%6],x,.24,-.53,[.13,.13,.2]);lit.put(geo.disc(8),UV[(i+2)%6],x,.24,-.525,.05)}
 // Jalat kuin pylväät, sorkat ja polvet
 for(const e of[-1,1])for(const [z,b] of[[-2.35,0],[-4.35,1]]){k.tube(hide,[[e*1.42,2.75,z],[e*1.50,1.95,z+(b?-.12:.08)],[e*1.46,1.45,z+(b?.10:0)],[e*1.50,.82,z],[e*1.52,.66,z+.03]],.34,.15,9,12);k.put(geo.ball(1),hide,e*1.48,1.52,z+(b?.08:.03),.215);k.beam(0xe8dcc8,[e*1.51,.80,z+.02],[e*1.51,1.22,z+.01],.165,.95,9);for(const h of[-1,1])k.put(geo.ball(1),0x2a2228,e*1.52+h*.09,.62,z+.10,[.11,.11,.19])}
 // Vartalo, säkäkyttyrä, kaula ja häntä
 k.put(geo.ball(3),hide,0,3.02,-3.35,[1.62,1.02,1.72]);k.put(geo.ball(2),hide,0,3.72,-2.72,[.98,.66,.85]);k.put(geo.ball(2),hide,0,2.95,-4.55,[1.35,.90,.75]);k.put(geo.ball(1),hide,0,3.15,-5.25,[.16,.34,.13],.5);k.tube(hide,[[0,3.55,-2.55],[0,3.92,-2.02],[0,4.15,-1.62]],.70,.50,10,8);
 // Loimi: solmuvärjätty kangas, reunassa hapsut
 lit.sheet(20,20,(u,v)=>{const a=(u-.5)*2.9,z=lerp(-4.55,-2.75,v),q=sqrt(max(.05,1-((z+3.35)/1.78)**2));return[1.70*q*sin(a),3.02+1.12*q*cos(a),z]},dye);for(const e of[-1,1])for(let i=0;i<16;i++){const z=lerp(-4.5,-2.8,i/15),q=sqrt(max(.05,1-((z+3.35)/1.78)**2)),x=e*1.70*q*sin(1.45),y=3.02+1.12*q*cos(1.45);k.beam(UV[i%6],[x,y,z],[x*1.03,y-.24,z],.030,.6,4)}
 // Kaiutintornit kelopölleistä
 for(const e of[-1,1]){const x=e*2.52,z=-1.72;k.box(0x2a2036,x,.98,z,.92,.90,.86);k.box(0x33284a,x,1.80,z-.03,.86,.68,.80);k.box(0x2a2036,x,2.42,z-.05,.78,.48,.70);lit.put(geo.ring(.13,20),0xff5fc8,x,.98,z+.44,[.35,.35,.3]);lit.put(geo.ring(.13,16),0x5fe8ff,x-.20,1.80,z+.38,[.16,.16,.3]);lit.put(geo.ring(.13,16),0x5fe8ff,x+.20,1.80,z+.38,[.16,.16,.3]);lit.put(geo.ring(.13,14),0xffe04a,x,2.42,z+.31,[.17,.17,.3]);for(const [a,b,c,r] of[[0,.98,.435,.31],[-.2,1.8,.375,.14],[.2,1.8,.375,.14],[0,2.42,.305,.15]])k.put(geo.disc(16),0x51486a,x+a,b,z+c,r);
  lit.put(geo.ring(.10,18),0xff5fc8,x+e*.47,.98,z,[.28,.28,.3],0,PI/2);k.box(0x4a3a6a,x,1.44,z,.96,.04,.90);k.box(0x4a3a6a,x,2.15,z,.90,.04,.84);for(let i=0;i<4;i++)k.put(geo.ball(1),0x5f9a40,x-.28+i*.19,2.69,z-.1+.12*sin(i*3),[.16,.09,.17])}
 // DJ-pöytä halkaistusta tukista: levysoittimet, mikseri ja läppäri
 k.beam(0x7a4e30,[-1.02,1.18,-1.55],[1.02,1.18,-1.55],.30,1,12);k.box(0xd8a566,0,1.40,-1.55,2.10,.07,.66);for(const e of[-1,1]){k.beam(0x6a4028,[e*.72,.52,-1.55],[e*.66,1.12,-1.55],.12,.9,7);k.box(0x2a2436,e*.62,1.48,-1.55,.56,.09,.50);k.put(geo.cyl(1,18),0x17141f,e*.66,1.54,-1.56,[.20,.03,.20]);lit.put(geo.disc(12),e>0?0xff5fc8:0x5fe8ff,e*.66,1.56,-1.56,.085,-PI/2);k.beam(0xd8d4e0,[e*.66+.20,1.56,-1.74],[e*.66+.11,1.57,-1.50],.012,1,4)}
 k.box(0x38304c,0,1.49,-1.55,.58,.11,.50);for(let i=0;i<12;i++)lit.put(geo.ball(0),UV[i%6],-.2+(i%4)*.133,1.56,-1.70+floor(i/4)*.13,.026);lit.put(geo.disc(22),0x9aff6a,0,1.12,-1.235,.20);k.put(geo.disc(5),0x2a1a30,0,1.12,-1.23,.13);
 // Sarvien juuret kiinnittyvät liikkuvaan päähän (life). Katoksen narut maahan ja valosarja.
 for(const e of[-1,1]){k.beam(0x8a5a34,[e*3.05,.5,-.80],[e*3.05,3.25,-.80],.07,.8,7);lit.put(geo.ball(1),0xffe07a,e*3.05,3.34,-.80,.12)}
 return shell([['runko',k],['valot',lit,{emissive:0xffffff,emissiveIntensity:.10}]]);
}
export function mooseLife(s,t,winter){
 const BEAT=142/60;
 // Pää: turpa, silmät, korvat ja lapiosarvet. Nyökkää tahdissa ja jauhaa.
 const head=s.move(0,4.18,-1.72,k=>{
  k.p.put(geo.ball(2),hide,0,.10,.05,[.50,.50,.56]);k.p.tube(hide,[[0,.02,.25],[0,-.22,.78],[0,-.50,1.20]],.42,.36,10,7);k.p.put(geo.ball(2),(x,y)=>tone(0xb08a6a,.95+.1*sin(y*9)),0,-.60,1.22,[.42,.34,.36]);for(const e of[-1,1]){k.p.put(geo.ball(1),0x2a1a1c,e*.19,-.46,1.50,[.09,.07,.05]);
   k.p.put(geo.ball(2),0xfff6e4,e*.42,.18,.44,[.20,.24,.20]);k.p.put(geo.dome(12),tone(0x8a5a3c,.8),e*.42,.30,.40,[.225,.16,.225],-.45);
   // Sarvet: kämmen ja seitsemän piikkiä, hehkuvat yöllä
   const pal=(u,v)=>{const a=lerp(-.25,1.75,u),tip=.16*abs(sin(u*7*PI/1+.2)),r=lerp(.40,1.42+tip,v);return[e*(.62+r*cos(a)*1.10),.52+r*sin(a)*.86+.12,-.18-.30*v+.22*sin(u*PI)*v]};
   k.u.sheet(21,4,pal,(u,v)=>v>.75?UV[floor(u*7)%6]:v>.5?0xffe8b8:0xe8c48a);for(let i=0;i<7;i++){const u=(i+.5)/7,a=pal(u,.96),A=lerp(-.25,1.75,u);k.u.beam(UV[i%6],a,[a[0]+e*.36*cos(A),a[1]+.36*sin(A),a[2]-.02],.075,.15,6);k.g.put(geo.ball(0),0xfff4c8,a[0]+e*.38*cos(A),a[1]+.38*sin(A),a[2]-.02,.05)}
   k.p.tube(0xd8b078,[[e*.26,.42,-.05],[e*.60,.62,-.12],[e*1.02,.74,-.22]],.13,.12,7,6)}
  for(let i=0;i<7;i++)k.u.put(new T.CircleGeometry(.24,3,i*TAU/7,TAU/14),UV[i%6],0,.32,.545,1,-.55);
 });
 for(const e of[-1,1]){const iris=s.move(e*.50,.19,.60,k=>{for(let i=0;i<6;i++)k.g.put(new T.CircleGeometry(.13,2,i*TAU/6,TAU/6),i%2?0xff5fc8:0x5fe8ff,0,0,0);k.p.put(geo.disc(10),0x140e1c,0,0,.006,.055)});iris.rotation.y=e*.42;head.add(iris);s.tick(t=>{iris.rotation.z=e*t*1.7});
  const ear=s.move(e*.48,.36,-.10,k=>{k.p.put(geo.ball(1),0x8a5a3c,e*.26,.05,0,[.30,.13,.09],0,0,e*.25);k.p.put(geo.ball(1),0xe0a890,e*.27,.05,.05,[.21,.08,.05],0,0,e*.25)});head.add(ear);s.tick(t=>{const q=fr(t*BEAT/2+(e>0?.5:0));ear.rotation.z=e*(-.15+.45*Math.exp(-5*q))})}
 const jaw=s.move(0,-.78,1.10,k=>{k.p.put(geo.ball(1),0x9a7454,0,0,0,[.33,.14,.32]);for(let i=0;i<9;i++)k.p.beam([0xff8ac0,0xffd84a,0x5fd8e0][i%3],[-.12+.03*i,-.08,-.02-.05*(i%3)],[-.10+.025*i,-.60-.10*sin(i*.4),-.04],.030,.4,4);k.p.beam(0x5a9a34,[.18,.08,.22],[.52,.02,.42],.018);for(let i=0;i<4;i++)k.p.put(geo.ball(0),0x78c048,.36+.05*i,.05+.03*(i%2),.32+.03*i,[.06,.02,.05])});head.add(jaw);
 s.tick(t=>{const b=t*BEAT,q=fr(b);head.rotation.x=.05+.085*Math.exp(-4*q);head.rotation.z=.045*sin(b*PI/4);head.rotation.y=.16*sin(t*.35);jaw.position.x=.05*sin(b*PI);jaw.position.y=-.78-.04*abs(sin(b*PI))});
 const tail=s.move(0,3.2,-5.2,k=>k.p.put(geo.ball(1),0xd8b890,0,-.12,-.1,[.13,.24,.10]));s.tick(t=>{tail.rotation.z=.5*sin(t*4)*max(0,sin(t*.6))});
 // Bassokartiot ja pöydän levyt elävät, nuotit nousevat.
 for(const e of[-1,1]){const cone=s.move(e*2.52,.98,-1.27,k=>{k.p.put(geo.disc(16),0x6a5c8c,0,0,0,.24);k.u.put(geo.disc(10),0xffe04a,0,0,.012,.09)});s.tick(t=>{const q=fr(t*BEAT);cone.position.z=-1.27+.05*Math.exp(-6*q);cone.scale.setScalar(1+.12*Math.exp(-6*q))});const d=s.move(e*.66,1.565,-1.56,k=>k.u.box(0xffffff,.13,.002,0,.09,.004,.02));s.tick(t=>{d.rotation.y=-t*3.5})}
 // Valosarja pylväiden ja sarvien välissä, viirit
 const span=(A,B,sag,n)=>{const at=v=>[lerp(A[0],B[0],v),lerp(A[1],B[1],v)-sag*4*v*(1-v),lerp(A[2],B[2],v)];for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n);s.p.beam(0x2b2838,a,b,.012,1,3);if(i)i%2?s.g.put(geo.ball(0),UV[i%6],a[0],a[1]-.08,a[2],[.06,.085,.06]):s.u.plate([-.13,0,.13,0,0,-.28],.01,UV[(i/2)%6],a[0],a[1],a[2])}};span([-3.05,3.25,-.8],[3.05,3.25,-.8],.34,22);for(const e of[-1,1])span([e*3.05,3.25,-.8],[e*1.3,3.6,-4.4],.25,12);
 // Laserit yöllä
 for(let i=0;i<6;i++){const o=s.move(i%2?1.5:-1.5,2.95,-1.55,k=>k.g.beam([0x7dff6a,0x5fe8ff,0xff5fc8][i%3],[0,0,0],[0,0,8.5],.013,1,3));s.tick((t,n)=>{o.visible=(n?.night||0)>.35;o.rotation.set(.18+.16*sin(t*.9+i*1.3),(i-2.5)*.20+.35*sin(t*.7+i),0,'YXZ')})}
 if(winter)for(const e of[-1,1])s.p.put(geo.dome(10),SNOW,e*2.52,2.66,-1.77,[.44,.14,.40]);
 s.label=6.6;s.pool=[0xff5fd0,0,1.6,6.4];
}

// ---- Jörön tila: hirsinen pitkätalo, laivan kaareva harja, turvekatto ja vuohi.
const JZ=-2.95,HW=3.16,arc=a=>Math.pow(abs(a),2.6);
const jroof=(u,v,s)=>{const a=u*2-1;return[a*HW,lerp(4.02+.80*arc(a),2.20+.30*arc(a),v)-.15*sin(PI*v),JZ+s*2.0*v]};
export function homestead(){
 const k=clay(),turf=clay(),lit=clay(),ch=clay(),q=seeded(17),LOG=[0x9a6238,0x8a5430,0xa87042,0x925a34],log=()=>LOG[q()*4|0],WX=2.72,F=-1.52,B=-4.38;
 for(let i=0;i<8;i++){const y=.30+i*.262,r=.145;for(const z of[F,B])if(z===B||y>2.05)k.beam(log(),[-WX-.28,y,z],[WX+.28,y,z],r,1,8);else for(const s of[-1,1])k.beam(log(),[s*.62,y,z],[s*(WX+.28),y,z],r,1,8);
  for(const s of[-1,1]){k.beam(log(),[s*WX,y+.12,F+.28],[s*WX,y+.12,B-.28],r,1,8);k.put(geo.disc(8),0xe8c088,s*(WX+.285),y,F,r*.86,0,s*PI/2);k.put(geo.disc(8),0xe8c088,s*WX,y+.12,F+.285,r*.86)}}
 k.box(0x7a7278,0,.08,(F+B)/2,WX*2+.3,.17,F-B+.3);for(let i=0;i<14;i++)k.put(geo.ball(1),[0x8f8c90,0xa39c94,0x78767e][i%3],-2.7+i*.415,.16,F+.13,[.24,.15,.20]);
 // Päätykolmiot pystylaudasta ja pyöreä ikkuna
 for(const s of[-1,1]){for(let i=0;i<13;i++){const z=B+.02+i*(F-B)/12.6,v=min(1,abs(z-JZ)/2.0),top=lerp(4.02+.80*arc(WX/HW),2.20+.30*arc(WX/HW),v)-.15*sin(PI*v)-.06;if(top>2.3)k.box(i%2?0xb0703c:0x9e6234,s*WX,(top+2.25)/2,z,.10,top-2.25,.225)}k.put(geo.ring(.15,16),0xf0e0b8,s*(WX+.07),3.12,JZ,[.30,.30,.3],0,PI/2);lit.put(geo.disc(16),0xffc85a,s*(WX+.06),3.12,JZ,.28,0,PI/2);k.box(0xf0e0b8,s*(WX+.08),3.12,JZ,.02,.56,.04);k.box(0xf0e0b8,s*(WX+.08),3.12,JZ,.02,.04,.56)}
 // Turvekatto, tuohireuna ja räystäslauta
 for(const s of[-1,1]){turf.sheet(26,8,(U,v)=>{const u=s>0?1-U:U,p=jroof(u,v,s);return[p[0],p[1]+.20+.05*abs(sin(u*37+v*23)),p[2]]},(u,v)=>[0x6fae3a,0x5a9a34,0x82be44,0x649f38][floor(abs(sin(floor(u*26)*12.9+floor(v*8)*78.2))*400)%4]);k.sheet(26,4,(u,v)=>{const p=jroof(u,v,s);return[p[0],p[1]-.02,p[2]]},0x7a5030);
  k.sheet(26,1,(u,v)=>{const p=jroof(u,1,s);return[p[0],p[1]-.05+.27*v,p[2]+s*.01]},(u)=>floor(u*26)%2?0xf2e8d8:0xd8c8a8);for(const e of[0,1])k.sheet(1,8,(u,v)=>{const p=jroof(e,v,s);return[p[0]+(e?.02:-.02),p[1]-.10+.33*u,p[2]]},(u,v)=>floor(v*8)%2?0x8a4e2a:0x9c5c34);
  const pole=[];for(let i=0;i<=8;i++){const p=jroof(i/8,.985,s);pole.push([p[0],p[1]+.24,p[2]+s*.03])}k.tube(0x8a5a38,pole,.06,.06,6,16)}
 const ridge=[];for(let i=0;i<=10;i++){const p=jroof(i/10,0,1);ridge.push([p[0],p[1]+.24,p[2]])}k.tube(0x7a4c2c,ridge,.09,.09,7,20);
 // Lohikäärmeen päät harjan jatkeena: lempeä katse, kihara harja
 for(const s of[-1,1]){const x=s*HW,y=5.02;k.tube(0x8a4e2a,[[x-s*.1,y,JZ],[x+s*.34,y+.22,JZ],[x+s*.52,y+.68,JZ],[x+s*.40,y+1.08,JZ]],.16,.12,8,10);k.put(geo.ball(1),0x9a5a30,x+s*.48,y+1.18,JZ,[.24,.17,.16]);k.put(geo.ball(1),0x9a5a30,x+s*.72,y+1.12,JZ,[.19,.10,.12]);k.tube(0xd83a2c,[[x+s*.86,y+1.08,JZ],[x+s*1.02,y+1.0,JZ],[x+s*1.06,y+1.12,JZ]],.026,.012,5,6);for(const e of[-1,1]){k.put(geo.ball(1),0xffd84a,x+s*.54,y+1.26,JZ+e*.13,.055);k.put(geo.ball(0),0x15101f,x+s*.575,y+1.265,JZ+e*.165,.028);k.put(geo.ball(0),0x3a2018,x+s*.88,y+1.15,JZ+e*.06,.022)}for(let i=0;i<5;i++)k.put(geo.ball(1),i%2?0xe0a83a:0xc8542e,x+s*(.26+.02*i),y+1.30-.20*i,JZ,[.10,.10,.06])}
 // Ovi: veistetyt pylväät, solmukuvio ja kilvet
 k.box(0x5a3422,0,1.22,F+.03,1.30,2.12,.20);for(let i=0;i<5;i++)k.box(i%2?0x3f7a8a:0x357080,-.42+i*.21,1.18,F+.15,.20,1.96,.05);for(const y of[.66,1.76]){k.box(0x2a2430,-.12,y,F+.185,.74,.075,.02);k.put(geo.ring(.24,10),0x2a2430,.30,y,F+.185,[.08,.08,.1])}lit.put(geo.ball(1),0xffd23a,.38,1.16,F+.21,.045);
 for(const s of[-1,1]){k.beam(0x8a5230,[s*.80,.1,F+.62],[s*.80,2.30,F+.62],.12,.92,8);for(let i=0;i<9;i++){const a=i*.9;lit.put(geo.ball(0),[0xffc83a,0xe8743a][i%2],s*.80+.115*sin(a),.35+i*.215,F+.62+.115*cos(a),[.045,.075,.045])}k.put(geo.ball(1),0xd8a04a,s*.80,2.32,F+.62,.14)}k.beam(0x7a4c2c,[-1.05,2.28,F+.62],[1.05,2.28,F+.62],.085,1,7);
 for(let i=0;i<7;i++)k.box(i%2?0xb5804a:0xa27040,-.90+i*.30,.13,F+.42,.29,.09,.80);k.box(0x9a6a3c,0,.06,F+.92,1.5,.10,.24);
 // Ikkunat ja puolipyöreä kilpirivi räystään alla
 for(const s of[-1,1]){const x=s*1.72;k.box(0xf2e8d0,x,1.36,F+.13,.98,.92,.10);lit.box(0xffc85a,x,1.36,F+.17,.80,.74,.05);k.box(0xf2e8d0,x,1.36,F+.205,.05,.74,.02);k.box(0xf2e8d0,x,1.36,F+.205,.80,.05,.02);k.box(0x8a5230,x,.80,F+.26,1.02,.16,.22);for(let i=0;i<7;i++)k.put(geo.ball(0),[0xff6a5a,0xffd84a,0xffffff][i%3],x-.40+i*.133,.95+.03*(i%2),F+.28,.062);
  k.box(0x2f7fa8,x-.62,1.36,F+.15,.22,.90,.05);k.box(0x2f7fa8,x+.62,1.36,F+.15,.22,.90,.05)}
 for(const [x,a,b] of[[-2.45,0xc8402f,0xf0d8a0],[-.98,0x2f6a9a,0xffc83a],[.98,0x3f8a4a,0xf0d8a0],[2.45,0xe0a02e,0x7a2a24]]){const y=x*x>4?1.90:1.86,X=x*1.0;k.put(geo.cyl(1,18),a,X,y,F+.24,[.27,.05,.27],PI/2);for(let i=0;i<2;i++)k.put(new T.CircleGeometry(.255,4,i*PI+.4,PI/2),b,X,y,F+.27);k.put(geo.ring(.10,16),0x4a4450,X,y,F+.27,[.265,.265,.3]);k.put(geo.dome(9),0xc4ccd4,X,y,F+.27,[.075,.06,.075],PI/2)}
 // Köynnös kiipeää oikeaa pylvästä räystäälle, rypäleet roikkuvat
 k.tube(0x6a4a32,[[1.05,0,F+.62],[.92,.7,F+.74],[1.0,1.5,F+.66],[1.35,2.12,F+.66],[2.2,2.22,F+.60],[2.9,2.34,F+.58]],.045,.02,6,16);
 // Kivipiippu
 for(let i=0;i<10;i++)for(let j=0;j<5;j++){const a=j*TAU/5+(i%2)*.6;ch.put(geo.ball(1),tone([0x8f8c90,0xa39c94,0x78767e][(i+j)%3],.9+.2*q()),-1.45+.24*cos(a),3.05+i*.235,-3.55+.24*sin(a),[.25,.17,.25],0,a)}ch.box(0x5a565e,-1.45,5.42,-3.55,.86,.10,.86);
 // Tynnyri ja saappaat oven pielessä
 k.put(geo.cyl(.86,12),0xa86a38,-1.28,.40,F+.62,[.27,.34,.27]);k.put(geo.cyl(1.16,12),0xa86a38,-1.28,.16,F+.62,[.235,.30,.235]);for(const y of[.14,.32,.50])k.put(geo.ring(.06,14),0x39343f,-1.28,y,F+.62,[.27,.27,.4],PI/2);
 return shell([['runko',k],['turve',turf],['chimney',ch],['valot',lit,{emissive:0xff9a4a,emissiveIntensity:.7}]]);
}
export function homesteadLife(s,t,winter,season='summer'){
 const q=seeded(23),F=-1.52;
 // Kukat ja heinä katolla huojuvat kolmessa ryhmässä
 for(let b=0;b<3;b++){const g=s.move(0,0,0,k=>{for(let i=0;i<34;i++){const e=i%3?1:-1,u=.03+.94*q(),v=.04+.9*q(),p=jroof(u,v,e),h=.16+.20*q(),x=p[0],y=p[1]+.20,z=p[2],lean=.05*(q()-.5);k.p.beam(winter?0xd8c890:[0x7ac040,0x5a9a34][i%2],[x,y,z],[x+lean,y+h,z],.020,.3,3);if(!winter&&i%2===0){const c=season==='autumn'?[0xe0862a,0xc8542e,0xffd84a][i%3]:[0xffd84a,0xff7ab8,0xffffff,0x8a9aff][(i/2|0)%4];for(let j=0;j<5;j++)k.p.put(geo.ball(0),c,x+lean+.05*cos(j*TAU/5),y+h,z+.05*sin(j*TAU/5),.038);k.p.put(geo.ball(0),0xffb52e,x+lean,y+h+.025,z,.030)}}});s.tick(t=>{g.position.x=.022*sin(t*1.5+b*2);g.position.z=.014*sin(t*1.9+b)})}
 // Vuohi laiduntaa katolla
 const goat=s.move(0,0,0,k=>{k.p.put(geo.ball(2),(x,y,z)=>x+z*.4>.05?0xf6f0e6:0xb8885a,0,.52,0,[.20,.21,.36]);for(const e of[-1,1])k.p.put(geo.ball(0),0xb8885a,0,.60,-.38,[.04,.10,.05]);for(let i=0;i<5;i++)k.p.beam(0xf0e8dc,[-.14+.07*i,.40,-.05],[-.15+.075*i,.24,-.05],.045,.4,4)}),legs=[-1,1].flatMap(e=>[-1,1].map(f=>{const o=s.move(e*.11,.42,f*.22,k=>{k.p.beam(0xe8dfd2,[0,0,0],[0,-.38,0],.048,.7,6);k.p.put(geo.ball(0),0x3a2e2c,0,-.40,.01,[.05,.035,.06])});goat.add(o);o.f=e*f;return o})),neck=s.move(0,.62,.28,k=>{k.p.beam(0xf6f0e6,[0,0,0],[0,.24,.17],.115,.8,8);k.p.put(geo.ball(1),0xf6f0e6,0,.30,.26,[.105,.115,.17]);k.p.put(geo.ball(1),0xe0b8a0,0,.27,.40,[.07,.06,.05]);k.p.beam(0xe8e0d4,[0,.21,.33],[0,.03,.34],.045,.1,5);for(const e of[-1,1]){k.p.tube(0x8a7a62,[[e*.05,.38,.20],[e*.09,.56,.12],[e*.13,.60,-.04]],.032,.012,6,6);k.p.put(geo.ball(1),0xb8885a,e*.15,.33,.18,[.09,.03,.05],0,0,-e*.3);k.p.put(geo.ball(0),0xffc83a,e*.085,.33,.33,.030);k.p.put(geo.ball(0),0x15101f,e*.10,.33,.345,.016)}k.p.put(geo.ring(.2,10),0xc8402f,0,.08,.06,[.11,.11,.12],PI/2+.6);k.g.put(geo.ball(1),0xffd23a,0,.02,.17,.045)});goat.add(neck);
 s.tick(t=>{const w=26,c=fr(t/w),go=c<.5?ramp(.06,.40,c):1-ramp(.56,.90,c),walk=c>.06&&c<.40||c>.56&&c<.90,u=lerp(.30,.80,go),p=jroof(u,.34,1),p2=jroof(u+.01,.34,1);goat.position.set(p[0],p[1]+.18,p[2]);const dir=c<.5?1:-1,slope=Math.atan2(p2[1]-p[1],p2[0]-p[0]);goat.rotation.set(-dir*slope,dir*PI/2-(walk?0:dir*.5),0,'YXZ');for(const l of legs)l.rotation.x=walk?.42*sin(t*7*l.f):0;const eat=walk?0:ramp(.2,.6,sin(t*.8)+.7);neck.rotation.x=eat*(1.55+.10*sin(t*8));neck.position.y=.62-.05*eat});
 // Rypäleköynnös räystäällä
 if(!winter)for(let i=0;i<26;i++){const v=i/25,x=lerp(.95,3.0,Math.pow(v,.8)),y=i<7?.45+i*.25:2.22+.12*v+.12*(q()-.5),z=F+.72+.10*(q()-.5);s.p.put(geo.ball(0),(season==='autumn'?[0xd8552a,0xe89a2e]:[0x4a9a3a,0x62b048])[i%2],x,y,z,[.15,.12,.07]);if(season!=='spring'&&i>8&&i%4===0)for(const [a,b] of[[-.05,0],[.05,0],[0,-.03],[-.03,-.09],[.03,-.09],[0,-.16]])s.p.put(geo.ball(1),i%8?0x7a2f9a:0x5a2a8a,x+a,y-.16+b,z+.05,.052)}
 // Tuulikellot ja lyhty kuistilla
 s.p.beam(0x2b2838,[0,2.28,F+.62],[0,2.10,F+.62],.01,1,3);const lamp=s.move(0,2.12,F+.62,k=>{k.g.put(geo.ball(1),0xffb85a,0,-.16,0,[.11,.14,.11]);k.p.put(geo.cyl(.3,8),0x3a3440,0,-.02,0,[.13,.08,.13]);k.p.put(geo.cyl(1,8),0x3a3440,0,-.30,0,[.09,.03,.09])});s.tick(t=>{lamp.rotation.z=.08*sin(t*1.4)});
 for(let i=0;i<4;i++){const o=s.move(-.62+i*.10,2.22,F+.66,k=>{k.p.beam(0xe8e0d0,[0,0,0],[0,-.12,0],.005,1,3);k.p.beam([0xd8a04a,0xc8d0d8][i%2],[0,-.12,0],[0,-.42-.05*i,0],.022,1,6)});s.tick(t=>{o.rotation.z=.12*sin(t*2.3+i);o.rotation.x=.10*sin(t*1.7+i*2)})}
 steam(s,5,-1.45,5.55,-3.55,.34,2.1,.15,0xdcd8d4);
 s.label=6.7;s.pool=[0xffa84a,0,.7,4];
}
export const models=()=>[[barrel,barrelLife],[moose,mooseLife],[homestead,homesteadLife]].map(([a,b])=>{const root=a(),m=sculpt(s=>b(s,v=>v,false));root.add(m.root);const box=new T.Group();box.add(root);root.scale.setScalar(.15);let t=0;return{root:box,step(dt){m.tick(t+=dt,{night:0})},dispose(){box.removeFromParent()}}});
