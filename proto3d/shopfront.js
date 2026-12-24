// Siwa2000 ja kesämökki. Siwan katolla on jättiostoskärry, ja kesämökki nukkuu olkihattu silmillä.
// Mitat metreinä ovesta (mökillä pihan reunasta): x oikealle, z eteen.
import * as T from './lib/three.module.js';
import {clay,geo,letters,sculpt,seeded} from './astra-kit.js';
import {shell} from './homes.js';

const {sin,cos,PI,abs,min,max,floor,sqrt}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k,fr=x=>x-floor(x);
const ramp=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)},tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),SNOW=0xeaf2fb;
const pw=(v,n)=>Math.sign(v)*Math.pow(abs(v),n);
const BLUE=0x1466b4,DEEP=0x17406f,YEL=0xffc83a,CREAM=0xf4f4ee,RED=0xd8302c,TIN=0xdfe3e4,SALMON=0xe8806a;
// Vino kyltti omilla kirjaimilla: jokainen veto on litteä nauha. 1 yksikkö = kirjaimen korkeus.
const GLYPH={S:[[[.62,.86],[.42,.97],[.16,.90],[.12,.68],[.34,.54],[.56,.42],[.54,.14],[.28,.03],[.02,.14]]],I:[[[.14,1],[.14,0]]],W:[[[.06,1],[.20,.02]],[[.20,.02],[.42,.86]],[[.42,.86],[.64,.02]],[[.64,.02],[.80,1]]],A:[[[.02,0],[.36,1]],[[.36,1],[.66,0]],[[.14,.30],[.60,.30]]],2:[[[.06,.76],[.16,.94],[.42,.96],[.54,.76],[.44,.52],[.06,.04]],[[.02,.06],[.58,.06]]],0:[[[.30,.96],[.10,.82],[.06,.5],[.10,.18],[.30,.04],[.50,.18],[.54,.5],[.50,.82],[.30,.96]]]},WIDE={S:.78,I:.40,W:.98,A:.84,2:.72,0:.72};
function sign(k,text,x,y,z,h,color,fat=.20){
 let at=x-[...text].reduce((n,c)=>n+WIDE[c],-.12)*h/2;for(const c of text){for(const line of GLYPH[c]){const curve=line.length>2?new T.CatmullRomCurve3(line.map(p=>new T.Vector3(p[0],p[1],0))):new T.LineCurve3(new T.Vector3(...line[0],0),new T.Vector3(...line[1],0));
  k.sheet(line.length>2?22:1,1,(u,v)=>{const p=curve.getPoint(u),d=curve.getTangent(u),q=(v-.5)*fat,X=p.x-d.y*q,Y=p.y+d.x*q;return[at+(X+.26*(Y-.5))*h,y+(Y-.5)*h,z]},color)}at+=WIDE[c]*h}
}
// Pyöristetty pohjakaava: isolla potenssilla lähes suorakaide.
const HX=3.98,HZ=2.36,CZ=-3.08,plan=(u,k=1)=>{const a=u*TAU;return[HX*k*pw(sin(a),.24),CZ+HZ*k*pw(cos(a),.24)]};
export function siwa(){
 const k=clay(),roof=clay(),lit=clay(),F=CZ+HZ;
 const wall=(y0,y1,c,off=1)=>k.sheet(72,1,(u,v)=>{const p=plan(u,off);return[p[0],lerp(y0,y1,v),p[1]]},c);
 // Punatiili, betonisokkeli ja profiilipeltinen otsa kuin vanhassa lähikaupassa
 const tile=seeded(4);wall(0,.42,0x9a9a9c,1.014);k.sheet(110,15,(u,v)=>{const p=plan(u);return[p[0],lerp(.42,2.72,v),p[1]]},()=>[0xa8472f,0xb4523a,0x9c3f2a,0xbc5c40][tile()*4|0]);
 k.sheet(260,1,(u,v)=>{const p=plan(u,1.022+.006*(floor(u*260+.01)%2));return[p[0],lerp(2.66,3.62,v),p[1]]},u=>floor(u*260+.01)%2?TIN:0xc4cacd);wall(2.62,2.70,0xaab2b6,1.034);k.sheet(72,1,(u,v)=>{const p=plan(u,lerp(1.034,.95,v));return[p[0],3.62,p[1]]},0xf2f4f4);k.sheet(72,1,(u,v)=>{const p=plan(u,.95);return[p[0],lerp(3.62,3.22,v),p[1]]},0x8a949a);
 roof.sheet(48,1,(u,v)=>{const p=plan(u,.95*(1-v));return[p[0],3.22,v===1?CZ:p[1]]},(u)=>floor(u*48)%2?0x4a5866:0x546372);
 // Näyteikkunat, joissa hyllyt notkuvat tavaraa
 const q=seeded(9),good=[0xe8543f,0xffc83a,0x4fb87a,0x3f8fe0,0xff8ac0,0xf6f0e2,0x8a5ad0];
 for(const e of[-1,1]){const x=e*2.14;k.box(DEEP,x,1.60,F+.01,2.22,1.62,.10);lit.box(0xffe6a8,x,1.60,F+.045,2.04,1.44,.06);for(let r=0;r<3;r++){const y=.96+r*.47;k.box(0xc8a070,x,y,F+.10,2.02,.035,.09);for(let i=0;i<13;i++){const h=.15+.17*q(),c=good[q()*7|0],X=x-.92+i*.153;i%4===1?k.beam(c,[X,y+.02,F+.11],[X,y+.02+h,F+.11],.052,.7,7):k.box(c,X,y+.02+h/2,F+.11,.115,h,.075)}}k.box(DEEP,x,1.60,F+.15,.045,1.46,.03);k.box(CREAM,x,2.16,F+.155,2.06,.32,.012);k.box(BLUE,x,2.31,F+.16,2.06,.10,.014);k.box(BLUE,x,.985,F+.165,2.06,.09,.014);k.box(RED,x,.915,F+.165,2.06,.055,.014);sign(k,'SIWA',x,2.145,F+.172,.17,BLUE,.22);k.box(0xf4f0e8,x,.76,F+.10,2.30,.07,.20)}
 // Liukuovi ja valokyltti
 k.box(DEEP,0,1.36,F+.03,1.72,2.34,.14);for(const e of[-1,1]){lit.box(0xbfe8ea,e*.40,1.30,F+.11,.70,1.98,.04);k.box(BLUE,e*.06,1.30,F+.14,.05,1.98,.03);k.box(BLUE,e*.74,1.30,F+.14,.05,1.98,.03);k.beam(0xc8d0d8,[e*.14,1.02,F+.19],[e*.14,1.62,F+.19],.022);k.box(BLUE,e*.40,1.02,F+.135,.60,.07,.01);k.box(RED,e*.40,.95,F+.135,.60,.04,.01)}k.box(0xb03a30,0,.045,F+.46,1.7,.05,.80);k.box(0x9aa0a8,0,.10,F+.12,1.8,.20,.34);
 // Raitamarkiisi liuskoineen
 for(let i=0;i<20;i++){const x0=-3.35+i*.335,c=i%2?0xf6d8cc:SALMON;k.sheet(1,4,(u,v)=>[x0+u*.335,2.98-.52*v+.06*sin(PI*v),F+.05+.82*v],c);k.put(geo.disc(10),c,x0+.1675,2.45,F+.872,.1675)}
 // Kyltti kaiteella: valaistut reunat
 k.box(0xc4cacd,0,3.86,F+.12,5.30,1.30,.20);lit.box(0xfbfbf6,0,3.86,F+.20,5.12,1.12,.10);sign(k,'SIWA',-.98,3.96,F+.262,.66,BLUE,.25);sign(k,'2000',1.36,3.96,F+.262,.60,BLUE,.20);k.sheet(30,1,(u,v)=>[lerp(-2.2,2.34,u),3.44+.05*sin(PI*u)+(v-.5)*.10*(.25+1.1*u),F+.264],RED);
 // Aukioloajat ja päivän tarjous
 k.box(BLUE,-3.42,1.95,F+.04,.72,.94,.03);k.box(CREAM,-3.42,1.90,F+.06,.66,.70,.02);k.box(RED,-3.42,1.50,F+.06,.66,.05,.02);letters(k,'7–23',BLUE,-3.42,2.0,F+.075,.026,.01);letters(k,'9–23',BLUE,-3.42,1.74,F+.075,.026,.01);
 // Pakastearkku, kärryjono, pullonpalautus ja seinämaalaus
 k.box(0xf2f6f8,3.16,.46,F+.42,1.24,.80,.62);k.box(0x3f9fd0,3.16,.92,F+.42,1.30,.09,.68);for(let i=0;i<3;i++){const x=2.80+i*.36,c=[0xff7ab0,0xffc83a,0x7a4a2a][i];k.put(geo.ball(1),c,x,.60,F+.735,[.10,.11,.03]);k.beam(0xe0a860,[x,.52,F+.735],[x,.30,F+.735],.070,1,4)}
 for(let i=0;i<3;i++){const x=-3.35+i*.30,z=F+.44;for(const e of[-1,1]){k.beam(0xc8d0d8,[x-.26,.44,z+e*.22],[x+.30,.52,z+e*.24],.018,1,4);k.beam(0xc8d0d8,[x-.26,.86,z+e*.24],[x+.36,.88,z+e*.26],.018,1,4);k.put(geo.cyl(1,8),0x2a2430,x-.20,.09,z+e*.20,[.075,.05,.075],PI/2);k.put(geo.cyl(1,8),0x2a2430,x+.24,.09,z+e*.20,[.075,.05,.075],PI/2);for(let j=0;j<5;j++)k.beam(0xc8d0d8,[x-.24+j*.13,.46+.015*j,z+e*.23],[x-.26+j*.15,.87,z+e*.25],.010,1,3);k.beam(0x8a9098,[x-.20,.12,z+e*.2],[x-.24,.45,z+e*.21],.018,1,4)}k.beam(BLUE,[x-.34,.98,z-.26],[x-.34,.98,z+.26],.032,1,6)}
 const X=-HX;k.box(0x2f8a5a,X-.13,1.12,-1.75,.34,1.62,1.02);k.box(0xf6f0e2,X-.31,1.58,-1.75,.02,.42,.86);lit.put(geo.disc(16),0x9affc0,X-.32,1.05,-1.75,.19,0,-PI/2);k.put(geo.disc(14),0x14201c,X-.33,1.05,-1.75,.135,0,-PI/2);for(let i=0;i<3;i++)k.beam([0x3fae5a,0x8a5a2a,0xd8e8f0][i],[X-.33,1.45,-2.0+i*.25],[X-.33,1.70,-2.0+i*.25],.045,.5,7);
 for(let i=0;i<7;i++){const z=-1.4-i*.17,c=[0x3fae5a,0x8a5a2a][i%2];k.beam(c,[X-.24,.0,z],[X-.24,.20,z],.055,1,7);k.beam(c,[X-.24,.20,z],[X-.24,.32,z],.024,1,6)}
 // Maalaus: aurinko, jolla on lakritsipatukkasäteet
 for(let i=0;i<14;i++){const a=i*TAU/14,c=good[i%7];k.sheet(1,3,(u,v)=>{const r=lerp(.42,.92,v),b=a+(u-.5)*.30+.35*v;return[X-.02,1.98+r*sin(b)*.86,-3.75+r*cos(b)]},c)}k.put(geo.disc(20),YEL,X-.025,1.98,-3.75,.40,0,-PI/2);for(const e of[-1,1]){k.put(geo.disc(10),0x231a33,X-.035,2.06,-3.75+e*.14,.055,0,-PI/2)}k.put(geo.ring(.14,10,PI),0x231a33,X-.03,1.93,-3.75,[.15,.12,.2],0,PI/2,PI);
 // Katon laitteet
 k.box(0xc8ccd4,-3.0,3.52,-4.4,.9,.6,.8);k.put(geo.disc(12),0x4a5060,-3.0,3.83,-4.4,.30,-PI/2);k.beam(0x9aa0a8,[3.2,3.2,-4.6],[3.2,4.6,-4.6],.03);for(let i=0;i<4;i++)k.beam(0x9aa0a8,[2.9+.05*i,3.95+i*.17,-4.6],[3.5-.05*i,3.95+i*.17,-4.6],.014,1,4);
 return shell([['runko',k],['katto',roof],['valot',lit,{emissive:0xffb060,emissiveIntensity:.55}]]);
}
// Jättikärry rullaa katolla edestakaisin ja ostokset heiluvat kyydissä.
export function siwaLife(s,t,winter){
 const cart=s.move(0,3.26,-3.2,k=>{const p=k.p,C=0xd4dce4,at=(u,y,e)=>[lerp(-1.35,1.62,u)+.16*(y-.5),y,e*(.72+.10*(y-.5))];
  for(const e of[-1,1]){for(let i=0;i<=11;i++)p.beam(C,at(i/11,.52,e),at(i/11,1.56,e),.024,1,4);for(let j=0;j<5;j++)p.beam(j===4?BLUE:C,at(0,.52+j*.26,e),at(1,.52+j*.26,e),j===4?.050:.024,1,5);p.beam(0x9aa2ac,[-1.25,.22,e*.62],[1.35,.30,e*.62],.045);p.beam(0x9aa2ac,[-1.25,.22,e*.62],[-1.40,.55,e*.70],.045);p.beam(0x9aa2ac,[-1.36,.5,e*.72],[-1.92,1.92,e*.76],.045)}
  for(let i=0;i<=5;i++){const e=i/2.5-1;for(const u of[0,1])p.beam(C,[at(u,.52,1)[0],.52,e*.72],[at(u,1.56,1)[0],1.56,e*.82],.024,1,4);p.beam(C,[at(0,.52,1)[0],.52,e*.72],[at(1,.52,1)[0],.52,e*.72],.024,1,4)}for(const u of[0,1])p.beam(BLUE,at(u,1.56,-1),at(u,1.56,1),.050);p.beam(BLUE,[-1.94,1.95,-.80],[-1.94,1.95,.80],.075,1,8);p.box(YEL,-1.94,1.96,0,.13,.17,.55);p.box(0xe8543f,-1.62,1.30,0,.05,.42,1.1);
  // Ostokset: patonki, salaatti, juusto, banaanit ja lenkkimakkara
  p.beam(0xd89a4a,[.85,.8,-.35],[1.42,2.75,-.45],.20,.75,8);for(let i=0;i<4;i++)p.beam(0xf4d090,[.93+i*.11,1.35+i*.33,-.26],[1.16+i*.11,1.42+i*.33,-.26],.045,1,4);
  for(let i=0;i<16;i++){const a=i*G,r=.10+.42*(i/16);p.put(geo.ball(1),i%2?0x5fb83a:0x8ad860,.82+r*cos(a),1.66+.28*(1-i/16),.18+r*sin(a),[.27,.20,.27],0,a)}
  p.plate([0,0,.95,0,.95,.42,0,.62],.62,0xffc83a,-.45,1.36,-.62,1,0,.2);for(const [a,b,r] of[[.2,.25,.10],[.55,.14,.07],[.75,.28,.08]])p.put(geo.disc(10),0xd89a20,-.45+a*.98+.125,1.36+b,-.62+.61-a*.2+.02,r,0,.2);
  for(let i=0;i<5;i++)p.tube(i%2?0xffd84a:0xf4c82e,[[-.15,2.02,.55],[.05+.05*i,1.94+.05*i,.72],[.42,1.72+.10*i,.80-.02*i],[.70,1.86+.12*i,.70]],.085,.045,6,8);p.beam(0x6a4a2a,[-.22,2.10,.50],[-.12,2.0,.56],.06);
  p.tube(0xb8442e,Array.from({length:13},(_,i)=>{const a=i/13*TAU*.93;return[-.95+.42*cos(a),1.62+.30*sin(a)+.15,.80+.08*sin(a*2)]}),.115,.115,8,26);p.beam(0xf6ead0,[-.53,1.75,.82],[-.50,1.62,.82],.05)});
 // Maitotölkki, jolla on lehmän laikut ja hymy
 const milk=s.move(-.55,.62,-.22,k=>{const p=k.p;p.box(0xf8f6f0,0,.85,0,.88,1.70,.88);p.box(BLUE,0,.32,0,.90,.42,.90);for(const e of[-1,1])p.sheet(1,2,(u,v)=>[(u-.5)*.88,1.70+.46*v,e*.44*(1-v)],0xe8eef4);p.box(BLUE,0,2.24,0,.88,.22,.06);for(const [x,y,r] of[[-.22,1.35,.16],[.25,.95,.13],[.10,1.52,.09]]){p.put(geo.disc(9),0x2a2436,x,y,.445,[r,r*.8,1]);p.put(geo.disc(9),0x2a2436,-.445,y,-x,[r*.8,r,1],0,-PI/2)}for(const e of[-1,1]){p.put(geo.disc(10),0x15101f,e*.16-.02,1.16,.452,.045);p.put(geo.disc(10),0x15101f,-.452,1.16,e*.16,.045,0,-PI/2)}p.put(geo.ring(.16,8,PI),0xd8504a,-.02,1.06,.45,[.10,.07,.2],0,0,PI);p.put(geo.ring(.16,8,PI),0xd8504a,-.45,1.06,0,[.10,.07,.2],0,PI/2,PI)});cart.add(milk);
 const wheels=[-1.1,1.2].flatMap(x=>[-1,1].map(e=>{const o=s.move(x,.20,e*.62,k=>{k.p.put(geo.cyl(1,14),0x2a2430,0,0,0,[.21,.12,.21],PI/2);for(let i=0;i<4;i++)k.p.box(YEL,.10*cos(i*PI/2),.10*sin(i*PI/2),e*.065,.07,.07,.02)});cart.add(o);return o}));
 s.tick(t=>{const x=1.55*sin(t*.42),v=cos(t*.42);cart.position.x=x;cart.rotation.z=-.022*sin(t*.42*2)+.008*sin(t*19)*abs(v);for(const w of wheels)w.rotation.z=-x/.21;milk.rotation.z=.10*sin(t*1.7)-.07*v});
 // Neonkäsi AUKI-kyltin alla ja pullo palautukseen
 s.p.box(0x231a33,-1.14,2.20,CZ+HZ+.17,.62,.24,.05);const open=s.move(-1.14,2.20,CZ+HZ+.21,k=>letters(k.g,t('AUKI','OPEN'),0xff5f8a,.01,0,0,.022,.02));s.tick(t=>{open.visible=t%7<6.4||t%.24<.12});
 const X=-HX-.62,bottle=s.move(X,1.05,-1.75,k=>{k.p.beam(0x3fae5a,[-.16,0,0],[.06,0,0],.062,1,8);k.p.beam(0x3fae5a,[-.16,0,0],[-.32,0,0],.050,.45,8)});s.tick(t=>{const c=t%6;bottle.visible=c<2.2;bottle.position.set(X+.52*ramp(1.2,2.1,c),1.05+.05*sin(t*5)*(c<1.2),-1.75);bottle.rotation.y=PI;bottle.rotation.x=t*2});
 if(winter)for(let i=0;i<9;i++)s.p.put(geo.ball(1),SNOW,-2.7+i*.675,4.42,CZ+HZ+.12,[.40,.09+.03*(i%2),.17]);
 s.label=6.4;s.pool=[0x8ac8ff,0,.9,5];
}

// ---- Kesämökki nukkuu päiväunta: ikkunat ovat luomet, ovi suu ja katto vanha olkihattu.
export function cottage(s,winter,season='summer',q=seeded(5)){
 const Z=-2.62,RX=2.12,RZ=1.62,P=(u,k=1)=>{const a=u*TAU;return[RX*k*pw(sin(a),.52),Z+RZ*k*pw(cos(a),.52)]},SKY=[0x7cc4dc,0x6cb6d2,0x8accdf],F=Z+RZ;
 for(let i=0;i<22;i++){const p=P((i+.3)/22,1.03);s.p.put(geo.ball(1),tone([0x9c9aa2,0x86848e][i%2],.9+.2*q()),p[0],.13,p[1],[.27,.17,.22],0,i)}
 s.p.sheet(52,3,(u,v)=>{const p=P(u,1+.035*sin(PI*v));return[p[0],.22+2.42*v,p[1]]},(u)=>SKY[floor(u*52)%3]);for(const y of[.30,2.50])s.p.sheet(52,1,(u,v)=>{const p=P(u,1.025);return[p[0],y+.13*v,p[1]]},0xfaf4e6);
 // Kuisti kaiteineen
 for(let i=0;i<15;i++)s.p.box(i%2?0xd8a870:0xc8965c,-2.17+i*.31,.24,-.52,.30,.08,1.06);for(const x of[-2.2,-.75,.75,2.2])s.p.beam(0xa87444,[x,0,-.06],[x,.24,-.06],.07);s.p.box(0xc8965c,0,.10,.14,1.2,.09,.30);
 for(const e of[-1,1]){for(const x of[.78,2.26])s.p.beam(0xfaf4e6,[e*x,.24,-.07],[e*x,.92,-.07],.045);s.p.beam(0xfaf4e6,[e*.78,.90,-.07],[e*2.26,.90,-.07],.038);for(let i=1;i<6;i++)s.p.beam(0xfaf4e6,[e*(.78+i*.247),.28,-.07],[e*(.78+i*.247),.88,-.07],.018,1,4)}
 // Kasvot: suuri suu-ovi, nenälyhty ja nukkuvat silmät
 s.p.put(geo.disc(24),0xfaf4e6,0,1.18,F+.045,[.62,1.02,1]);s.p.put(geo.disc(24),0xd2503c,0,1.16,F+.075,[.52,.92,1]);for(const x of[-.26,0,.26])s.p.box(0xb03e30,x,1.16,F+.085,.025,1.62*sqrt(1-(x/.52)**2),.02);s.g.put(geo.disc(12),0xffd27a,0,1.62,F+.09,.15);s.p.put(geo.ball(1),0xffd23a,.34,1.12,F+.11,.05);
 s.p.box(0xf6ead0,0,1.30,F+.10,.42,.18,.02);for(let i=0;i<2;i++)s.p.box(0x4a3a4a,-.02*i,1.335-i*.06,F+.115,.32-.08*i,.022,.01);
 s.p.put(geo.ball(2),0xf08a6a,0,2.18,F+.12,[.17,.14,.16]);
 for(const e of[-1,1]){const x=e*1.22;s.p.put(geo.disc(22),0xfaf4e6,x,1.62,F+.05,[.50,.50,1]);s.g.put(geo.disc(20),0xffdf98,x,1.60,F+.07,.41);const lid=s.move(x,1.62,F+.085,k=>{k.p.put(new T.CircleGeometry(.44,16,0,PI),0x4f9cc0,0,0,.01);k.p.tube(0x2f5a78,Array.from({length:7},(_,i)=>[-.44+i*.147,-.10*sin(PI*i/6),.03]),.026,.026,5,12);for(let i=0;i<5;i++)k.p.beam(0x2f5a78,[-.30+i*.15,-.10+.02*abs(i-2),.03],[-.38+i*.19,-.24+.03*abs(i-2),.05],.016,.5,4)});s.tick(t=>{const w=ramp(12,12.4,t%19)*(1-ramp(14.6,15.2,t%19));lid.position.y=1.60+.22*w+.012*sin(t*.9)});
  s.p.box(0xa87444,x,.98,F+.20,.98,.16,.24);if(!winter)for(let i=0;i<8;i++){s.p.put(geo.ball(0),0x5aa040,x-.42+i*.12,1.08,F+.22,[.09,.07,.09]);s.p.put(geo.ball(0),[0xff6a8a,0xffd84a,0xffffff,0xb87aff][i%4],x-.42+i*.12,1.16+.03*(i%2),F+.26,.055)}
  // Kylkien pyöreät ikkunat
  s.p.put(geo.ring(.16,18),0xfaf4e6,e*(RX+.03),1.60,Z,[.42,.42,.4],0,PI/2);s.g.put(geo.disc(16),0xffdf98,e*(RX+.035),1.60,Z,.40,0,PI/2);s.p.box(0xfaf4e6,e*(RX+.05),1.60,Z,.03,.80,.045);s.p.box(0xfaf4e6,e*(RX+.05),1.60,Z,.03,.045,.80)}
 // Olkihattu: lieri lerppaa, kuvussa punainen nauha ja päivänkakkara. Nousee ja laskee hengityksen tahdissa.
 const straw=[0xe8c46a,0xd8b050,0xf2d684],weave=(u,v)=>winter&&v>.0?SNOW:straw[(floor(u*64)+floor(v*14)*2)%3];
 const hat=s.move(0,2.60,Z,h=>{const k=h.p,rim=(u,r)=>{const a=u*TAU;return .10*sin(a*3+.6)*r*r-.26*r*r+.30*r*r*max(0,sin(a+2.3))**2};
  k.sheet(64,5,(u,v)=>{const a=u*TAU,r=lerp(1.0,1.62+.035*sin(a*7),v);return[RX*r*sin(a),.26+rim(u,(r-1)/.62),RZ*1.10*r*cos(a)]},(u,v)=>winter?SNOW:straw[(floor(u*64)+floor(v*5)*2)%3]);k.sheet(64,2,(u,v)=>{const a=u*TAU,r=lerp(.92,1.62+.035*sin(a*7),v);return[RX*r*sin(a),.20+rim(u,max(0,(r-1)/.62)),RZ*1.10*r*cos(a)]},0xb08a40);
  k.sheet(48,8,(u,v)=>{const a=u*TAU,r=v>=1?0:1.02*pw(cos(v*PI/2*.98),.42);return[RX*r*sin(a),.26+1.72*Math.pow(sin(v*PI/2),.86)+.05*sin(a*2),RZ*1.10*r*cos(a)]},(u,v)=>winter&&v>.45?SNOW:straw[(floor(u*48)+floor(v*8)*2)%3]);
  k.sheet(48,1,(u,v)=>{const a=u*TAU,r=1.045-.012*v;return[RX*r*sin(a),.28+.42*v,RZ*1.10*r*cos(a)]},(u)=>floor(u*48)%4===0?0xfaf4e6:0xd2404a);
  const at=(k2,x,y,z,r)=>{for(let i=0;i<11;i++){const a=i*TAU/11;k2.put(geo.ball(1),0xffffff,x+r*cos(a)*.72,y+r*sin(a),z+r*cos(a)*-.72,[r*.40,r*.40,r*.28])}k2.put(geo.ball(1),0xffc02e,x+.04,y,z+.04,r*.48)};at(k,1.50,.58,1.30,.34);k.sheet(1,3,(u,v)=>[1.18-.55*v,.52-.12*v-.20*v*v,1.55+.30*v+(u-.5)*.22],0x5aa040)});
 s.tick(t=>{const b=sin(t*.9);hat.position.y=2.60+.045*b;hat.rotation.set(.055+.012*b,.0,-.05+.008*sin(t*.45))});
 // Vino piippu ja zzz-savu
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){const a=j*PI/2+(i%2)*.7;s.p.put(geo.ball(1),tone([0xb0604a,0x9a4e3c,0xc47258][(i+j)%3],.92+.16*q()),-.95-.02*i+.17*cos(a),3.80+i*.20,Z-.45+.17*sin(a),[.19,.13,.19],0,a)}
 for(let i=0;i<4;i++){const o=s.move(0,0,0,k=>{const c=[0xffffff,0xc8e8ff,0xffe0f0,0xfff0b0][i];k.g.box(c,0,.16,0,.34,.07,.06);k.g.box(c,0,-.16,0,.34,.07,.06);k.g.box(c,0,0,0,.07,.40,.06,0,0,-.80)});o.rotation.y=PI/4;s.tick(t=>{const k=fr(t*.10+i/4);o.position.set(-1.1+.55*k+.18*sin(t*.8+i*2),5.45+2.0*k,Z-.45);o.scale.setScalar((.45+1.0*k)*sin(PI*Math.pow(k,.8))+.001);o.rotation.z=.25*sin(t*.7+i)})}
 // Keinutuoli peittoineen, kahvipannu ja tiskivati ("tiskaa jälkesi")
 const chair=s.move(-1.55,.28,-.50,k=>{const c=0xc06a34;for(const e of[-1,1]){k.p.tube(c,[[e*.24,.14,.38],[e*.24,.02,.12],[e*.24,.02,-.16],[e*.24,.16,-.42]],.026,.026,5,8);k.p.beam(c,[e*.24,.04,.18],[e*.24,.60,.20],.026);k.p.beam(c,[e*.24,.04,-.2],[e*.24,1.08,-.34],.026);k.p.beam(c,[e*.26,.60,.24],[e*.26,.60,-.26],.030)}k.p.box(c,0,.38,0,.48,.05,.44);for(let i=0;i<4;i++)k.p.box(c,-.16+i*.107,.74,-.27,.05,.60,.03,-.2);for(let i=0;i<5;i++)for(let j=0;j<4;j++)k.p.box([0xff7ab0,0xffc83a,0x5fd8e0,0x9a6ae0,0x7ad86a][(i+j*2)%5],-.19+i*.095,.415,-.16+j*.11,.093,.03,.108)});chair.rotation.y=.35;s.tick(t=>{chair.rotation.x=.11*sin(t*1.5)});
 s.p.put(geo.cyl(1,12),0xe0b070,1.42,.66,-.48,[.28,.05,.28]);s.p.beam(0xa87444,[1.42,.26,-.48],[1.42,.64,-.48],.05);s.p.put(geo.cyl(.62,10),0x3f7fc8,1.38,.80,-.50,[.12,.24,.12]);s.p.put(geo.ball(0),0xf6ead0,1.38,.95,-.50,.04);s.p.tube(0x3f7fc8,[[1.48,.76,-.46],[1.58,.84,-.42],[1.61,.92,-.41]],.026,.018,5,5);s.p.put(geo.ring(.18,10),0x2a2430,1.27,.82,-.54,[.08,.09,.1],0,.6);s.p.put(geo.cyl(1,9),0xffffff,1.55,.72,-.64,[.05,.08,.05]);
 for(let i=0;i<3;i++){const o=s.move(0,0,0,k=>k.p.put(geo.ball(1),0xf6f2ee,0,0,0,1));s.tick(t=>{const k=fr(t*.35+i/3);o.position.set(1.62+.06*sin(t*2+i),1.0+.5*k,-.40);o.scale.setScalar(.075*sin(PI*k)+.001)})}
 s.p.put(geo.cyl(1.18,14),0x9ab0c0,2.62,.34,-1.35,[.34,.28,.34]);for(const e of[-1,1])s.p.beam(0xa87444,[2.62+e*.24,0,-1.35],[2.62-e*.10,.24,-1.35],.035);for(let i=0;i<9;i++)s.p.put(geo.ball(1),0xf4fbff,2.62+.24*cos(i*G)*sqrt(i/9)*1.2,.50,-1.35+.24*sin(i*G)*sqrt(i/9)*1.2,.095);for(let i=0;i<4;i++)s.p.put(geo.cyl(1,14),[0xffffff,0xff9ac0,0xffffff,0x8ad0e8][i],2.52+i*.055,.60+.02*i,-1.32,[.20,.022,.20],0,0,1.2);s.p.beam(0xe8543f,[2.74,.48,-1.2],[2.86,.80,-1.1],.02);
 // Kukkapenkki ja riippuva lyhtynaru
 if(!winter)for(let i=0;i<20;i++){const u=.10+.30*(i/20)+(i%2?.45:0),p=P(u,1.20),h=.26+.24*q(),c=season==='autumn'?[0xe0862a,0xc8542e,0xffd84a][i%3]:[0xff7ab8,0xffd84a,0xffffff,0x8a9aff][i%4];s.p.beam(0x5a9a34,[p[0],0,p[1]],[p[0]+.03,h,p[1]],.018,.5,3);for(let j=0;j<5;j++)s.p.put(geo.ball(0),c,p[0]+.03+.06*cos(j*TAU/5),h,p[1]+.06*sin(j*TAU/5),.048);s.p.put(geo.ball(0),0xffb52e,p[0]+.03,h+.03,p[1],.035)}
 s.label=5.4;
}
export const models=()=>[...[false,true].map(w=>()=>{const root=siwa(),m=sculpt(s=>siwaLife(s,v=>v,w));root.add(m.root);return[root,m]}),...['summer','winter'].map(e=>()=>{const m=sculpt(s=>cottage(s,e==='winter',e)),root=new T.Group();root.add(m.root);return[root,m]})].map(make=>{const [root,m]=make(),box=new T.Group();box.add(root);root.scale.setScalar(.125);let t=0;return{root:box,step(dt){m.tick(t+=dt,{night:0})},dispose(){box.removeFromParent()}}});
