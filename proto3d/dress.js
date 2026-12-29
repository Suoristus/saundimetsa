// Kylän talojen omat tunnukset. Valmiit rakennusmallit pysyvät ennallaan, nämä asettuvat niiden päälle.
// Mitat ovat metreinä ovesta: x oikealle, z eteen. Kaikki on katolla, seinässä tai tontin esteen sisällä.
import * as T from './lib/three.module.js';
import {clay,geo,letters,mats,sculpt,seeded,shared} from './astra-kit.js';
import {cabinLife,pondLife} from './homes.js';
import {siwaLife} from './shopfront.js';
import {barrelLife,mooseLife,homesteadLife} from './places.js';
import {churchLife} from './kirkko.js';
import {extension} from './koti.js';

const {sin,cos,PI}=Math,TAU=PI*2,GOLD=0xffc24a,CREAM=0xfff0cf,INK=0x231a33,WOOD=0x7a4a30;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const spin=(g,x,y,z)=>{g.rotation.set(x,y,z);return g};
function board(s,text,x,y,z,px,ink,back=INK,frame=WOOD){
 const w=text.length*6*px+px*2,h=px*8.4;
 s.p.box(frame,x,y,z-.05,w+.16,h+.16,.07);s.p.box(back,x,y,z-.02,w,h,.07);
 for(const k of [-1,1])s.p.beam(0x3a3040,[x+k*w*.38,y-h/2,z-.07],[x+k*w*.38,y-h/2-.38,z-.22],.035);
 letters(s.g,text,ink,x+px/2,y,z+.05,px,.05);
}
function bulbs(s,A,B,sag,n){
 const at=k=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k-sag*4*k*(1-k),A[2]+(B[2]-A[2])*k],colors=[0xffd36a,0xff7fb8,0x7fe0ff,0xb8ff8a];
 for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n);s.p.beam(0x2b2838,a,b,.012,1,3);if(i)s.g.put(geo.ball(0),colors[i%4],a[0],a[1]-.08,a[2],[.06,.085,.06])}
}
// Pyöreät savupilvet nousevat, kasvavat ja haihtuvat.
function smoke(s,x,y,z,color=0xd9d6d2,n=5){
 for(let i=0;i<n;i++){const o=s.move(x,y,z,k=>k.p.put(geo.ball(1),color,0,0,0,1));
  s.tick(t=>{const k=(t*.16+i/n)%1;o.position.set(x+.5*k*k+.12*sin(t*.7+i*2),y+k*2.1,z-.35*k*k);o.scale.setScalar(.02+.34*sin(PI*Math.pow(k,.7)))})}
}

export const dresses={
 // Kuulokkeet savupiipun päällä ja nuotit, jotka karkaavat kotistudiosta. Laajennukset: koti.js.
 home(s,t,winter,peak,season=winter?'winter':'summer',home={level:0,works:false}){
  const x=1.35,y=4.42,z=-3.69,orange=0xff8a2a;
  const cans=s.move(x,y-.02,z,h=>{
   h.p.put(geo.ring(.12,16,PI),0x2c2f44,0,0,0,[.78,.86,1.1]);h.p.put(geo.ring(.06,16,PI),orange,0,.08,0,[.8,.86,1.6]);
   for(const k of [-1,1]){h.p.put(geo.cyl(1,12),0x2c2f44,k*.6,-.18,0,[.42,.26,.42],0,0,PI/2);h.p.put(geo.cyl(.82,12),orange,k*.82,-.18,0,[.5,.2,.5],0,0,-k*PI/2);h.g.put(geo.disc(12),0x7dffd8,k*.93,-.18,0,.16,0,PI/2)}
  });
  s.tick(t=>{const q=Math.abs(sin(t*3.6));cans.position.y=y-.02+.05*q;cans.rotation.set(0,-.35,.06*sin(t*3.6))});
  for(let i=0;i<3;i++){const c=[0xffe07a,0xff8fd0,0x86e8ff][i],o=s.move(x,y,z,k=>{k.g.put(geo.ball(1),c,0,0,0,[.13,.1,.08],0,0,.4);k.g.beam(c,[.1,.02,0],[.1,.46,0],.022,1,4);k.g.box(c,.19,.42,0,.2,.07,.03,0,0,-.5)});
   s.tick(t=>{const k=(t*.13+i/3)%1;o.position.set(x+.35*sin(t*1.1+i*2),y+.9+k*1.9,z);o.rotation.set(0,PI/4,.3*sin(t*2+i));o.scale.setScalar(1.15*sin(PI*k)+.01)})}
  extension(s,t,winter,season,home,{smoke,bulbs});
  s.label=6.4;
 },
 // Koko katto on kosketinsoitin. Johto on kytketty talon kylkeen.
 shop(s,t){
  const tilt=.445,W=5.2,n=17,w=W/n;
  const roof=s.move(-.22,3.44,-1.52,k=>{
   k.p.box(0x30243f,0,.09,0,W+.5,.24,2.05);k.p.box(0xe8543f,0,.14,1.03,W+.5,.16,.07);
   for(let i=0;i<n;i++)k.p.box(i%2?0xfff5dc:0xf4e6c6,(i-(n-1)/2)*w,.27,.33,w*.92,.14,1.25);
   for(let i=0;i<n-1;i++)if(![2,6].includes(i%7))k.p.box(0x1d1828,(i-n/2+1)*w,.37,.04,w*.56,.15,.68);
   for(let i=0;i<9;i++){k.p.put(geo.cyl(.8,9),[0xe8543f,0xffc24a,0x43b8c4][i%3],-2.2+i*.38,.3,-.65,[.13,.17,.13]);k.p.box(CREAM,-2.2+i*.38,.395,-.7,.025,.02,.1)}
   k.p.box(0x14202c,1.9,.24,-.65,1.15,.1,.42);
  });spin(roof,tilt,0,0);
  const screen=s.move(0,0,0,k=>{for(let i=0;i<9;i++)k.g.box(0x6affb8,1.45+i*.11,.31,-.65,.07,.03,.1+.2*Math.abs(sin(i*1.7)))});roof.add(screen);
  // Kahden äänen ikuinen riffi, asteikon säveliä.
  const riff=[0,4,7,4,9,7,4,2,0,4,7,11,9,7,5,2];
  for(const [step,c,shift] of [[.24,0xff5fc8,3],[.96,0x5fe8ff,0]]){const key=s.move(0,0,0,k=>k.g.box(c,0,.35,.42,w*.9,.03,1.02));roof.add(key);
   s.tick(t=>{const q=Math.floor(t/step),k=t/step-q;key.position.x=((riff[(q*(shift?1:5))%16]+shift)%n-(n-1)/2)*w;key.position.y=-.05*(1-k);key.scale.y=k<.8?1:.01})}
  s.p.tube(0x5a3fa0,[[2.5,3.7,-1.9],[3.05,3.75,-2.2],[3.02,2.9,-2.9],[2.86,2,-3.5],[2.88,.75,-3.1],[2.88,.55,-2.3],[2.9,1.1,-1.85],[2.95,1.5,-1.9]],.075,.075,6,34);
  s.p.box(0x2c2f44,2.72,1.5,-1.9,.09,.66,.66);s.p.put(geo.ring(.2,14),GOLD,2.78,1.5,-1.9,.2,0,PI/2);s.p.beam(0xd9dde2,[2.76,1.5,-1.9],[2.95,1.5,-1.9],.1);s.p.beam(0xe8543f,[2.88,1.5,-1.9],[2.99,1.5,-1.9],.17,.8,10);
  // Talon oma kylttipohja hehkuu yöllä valkoisena. Tumma levy sen edessä pitää tekstin luettavana.
  s.p.box(0x16324f,-.22,3.05,-.082,3.1,.72,.02);letters(s.g,t('LAITTEET','GEAR'),0x8df5ff,-.2,3.05,-.05,.058,.04);
  s.label=4.7;s.pool=[0x4fd8ff,.1,.9,3.6];
 },
 // Tuoppi kippistää katolla.
 bar(s,t){
  board(s,t('KANTABAARI','LOCAL BAR'),-.5,3.33,-.5,.062,u=>u<.5?0xffc061:0xff8a5a,0x43182c,0x8a5a34);
  const mug=s.move(1.95,3.86,-3.0,k=>{
   k.g.put(geo.cyl(.92,14),(x,y)=>y<.35?0xe88a18:y<.8?0xf7a526:0xffbf45,0,.74,0,[.62,1.32,.62]);
   for(let i=0;i<9;i++){const a=i*TAU/9;k.p.beam(0xe9f4f2,[.64*cos(a),.06,.64*sin(a)],[.6*cos(a),1.42,.6*sin(a)],.045,1,5)}
   k.p.put(geo.ring(.1,18),0xe9f4f2,0,.09,0,[.64,.64,.8],PI/2);
   for(let i=0;i<13;i++){const a=i*2.4,r=.5*Math.sqrt(i/13);k.p.put(geo.ball(1),()=>0xfff8e6,r*cos(a),1.47+.1*(1-r),r*sin(a),.25)}
   k.p.put(geo.ball(1),0xfff8e6,.5,1.22,.42,[.13,.24,.13]);k.p.put(geo.ball(1),0xfff8e6,.18,1.12,.62,[.1,.2,.1]);
   k.p.put(geo.ring(.17,12),0xe9f4f2,.82,.76,0,[.36,.44,.45]);
  });
  s.tick(t=>{const k=t%5,l=k<1.2?sin(k/1.2*PI):0;spin(mug,.05,-.5,-.12-.26*l);mug.position.y=3.86+.22*l});
  for(let i=0;i<5;i++){const o=s.move(0,0,0,k=>k.g.put(geo.ball(1),0xffe9b0,0,0,0,.09));s.tick(t=>{const k=(t*.22+i/5)%1;o.position.set(1.95+.4*sin(i*2.6+t*.6),5.5+k*1.5,-3+.3*cos(i*4));o.scale.setScalar(.2+1.1*sin(PI*k))})}
  s.p.box(0x6b3f2a,1.95,3.86,-3.05,1.5,.16,1.4);
  bulbs(s,[-3.45,2.78,-.46],[0,2.78,-.46],.2,11);bulbs(s,[0,2.78,-.46],[3.45,2.78,-.46],.2,11);
  s.label=6.0;s.pool=[0xffa63a,0,1.1,4.4];
 },
 // Jättivinyyli pyörii harjalla ja neula seuraa uraa.
 label(s,t){
  board(s,t('LEVYT','VINYL'),0,3.22,.02,.1,u=>u<.34?0xff5fae:u<.67?0xffc24a:0x4fe0d0,0x241a3a,0x8a5a34);
  const stand=s.move(.85,5.12,-2.2,()=>{});stand.rotation.y=PI/4;
  const disc=s.move(0,0,0,k=>{
   k.p.put(geo.cyl(1,30),0x17141f,0,0,0,[1.4,.09,1.4],PI/2);
   for(const r of [.62,.78,.94,1.1,1.26])k.p.put(geo.ring(.014,30),0x3d3850,0,0,.05,[r,r,1]);
   for(let i=0;i<2;i++)k.p.put(new T.CircleGeometry(1.34,6,i*PI+.2,.42),0x4b4562,0,0,.052);
   for(let i=0;i<8;i++)k.g.put(new T.CircleGeometry(.5,3,i*TAU/8,TAU/8),i%2?0xff5fae:0xffd84a,0,0,.06);
   k.p.put(geo.disc(10),INK,0,0,.075,.07);
  });stand.add(disc);
  const arm=s.move(1.25,1.15,.16,k=>{k.p.put(geo.cyl(1,10),0xc9ced6,0,0,0,[.2,.14,.2],PI/2);k.p.beam(0xe6eaf0,[0,0,.05],[-.38,-.95,.05],.04);k.p.box(0xe8543f,-.42,-1.05,.02,.17,.27,.1,0,0,-.35)});stand.add(arm);
  for(const k of [-1,1]){const leg=s.move(0,0,0,q=>q.p.beam(WOOD,[k*.8,-1.35,-.14],[0,0,-.12],.075));stand.add(leg)}
  s.tick(t=>{disc.rotation.z=-t*1.6;arm.rotation.z=.12*sin(t*.12)});
  // Kultalevy oikealla seinällä.
  s.p.box(0x4a2c22,2.84,1.65,-2.2,.07,1.15,1.05);s.p.box(CREAM,2.88,1.65,-2.2,.03,1,.9);s.p.put(geo.cyl(1,18),GOLD,2.9,1.7,-2.2,[.36,.05,.36],0,0,PI/2);s.p.put(geo.disc(10),0xc04a5a,2.932,1.7,-2.2,.11,0,PI/2);
  s.label=6.7;s.pool=[0xff6ab8,0,1,3.8];
 },
 // Kukaan ei tiedä, miten trukki pääsi katolle.
 job(s,t){
  board(s,t('VARASTO','DEPOT'),0,3.62,-.86,.072,0xffd23a,0x2b2a33,0x3a3f48);
  const truck=s.move(-1.35,3.15,-2.7,k=>{
   for(const [a,b] of [[-.55,.42],[.55,.42],[-.55,-.42],[.55,-.42]]){k.p.put(geo.cyl(1,10),0x22222b,a,.24,b,[.24,.18,.24],PI/2);k.p.put(geo.cyl(1,6),0xc9ced6,a,.24,b,[.1,.2,.1],PI/2)}
   k.p.box(0xffb81f,-.12,.52,0,1.35,.46,.76);k.p.box(0x2c2f36,-.72,.62,0,.28,.62,.78);k.p.box(0x2c2f36,-.2,.86,0,.4,.14,.42);k.p.box(0x2c2f36,-.4,1.08,0,.1,.5,.42);
   for(const [a,b] of [[-.62,.34],[-.62,-.34],[.34,.34],[.34,-.34]])k.p.beam(0x2c2f36,[a,.7,b],[a*.8,1.78,b],.035);k.p.box(0xffb81f,-.13,1.8,0,.95,.06,.8);
   for(const b of [-.24,.24])k.p.beam(0x4a4e58,[.66,.15,b],[.66,2.1,b],.05,1,4);
  });truck.rotation.y=-.55;
  const fork=s.move(.72,.3,0,k=>{for(const b of [-.24,.24])k.p.box(0x8a9099,.5,0,b,1,.05,.12);for(let i=0;i<4;i++)k.p.box(0xc49a62,.2+i*.22,.09,0,.14,.06,.95);k.p.box(0xc48a4e,.55,.44,0,.74,.62,.74);k.p.box(0xe9d9b0,.55,.44,0,.76,.64,.12);k.p.box(0xb87c42,.6,.93,.05,.46,.36,.5,0,.3)});truck.add(fork);
  const beacon=s.move(-.13,1.9,0,k=>k.g.put(geo.ball(1),0xff8a1f,0,0,0,[.1,.12,.1]));truck.add(beacon);
  s.tick(t=>{fork.position.y=.3+.55*(.5+.5*sin(t*.5))**2;beacon.scale.setScalar(.8+.45*Math.max(0,sin(t*2)))});
  const crates=[[1.2,0,-3.5,.95,.1],[2.25,0,-3.3,.9,-.15],[1.65,.95,-3.45,.85,.3],[1.4,0,-2.3,.75,-.3],[2.35,0,-2.2,.62,.2]];
  crates.forEach(([x,y,z,q,a],i)=>{const c=[0xc48a4e,0xb5763f,0xd6a263][i%3];s.p.box(c,x,3.15+y+q/2,z,q,q,q,0,a);s.p.box(CREAM,x,3.15+y+q/2,z,q+.02,q*.16,q+.02,0,a);for(const k of [-1,1])s.p.box(tone(c,.72),x,3.15+y+q/2+k*q*.44,z,q+.03,q*.1,q+.03,0,a)});
  // Varaston kissa nukkuu laatikon päällä.
  const cat=s.move(1.4,3.9,-2.3,k=>{k.p.put(geo.ball(1),0x3c3a48,0,.15,0,[.3,.17,.21]);k.p.put(geo.ball(1),0xf4efe6,.24,.21,.1,.13);for(const a of [-1,1])k.p.put(geo.cyl(.01,3),0x3c3a48,.24+a*.06,.35,.1+a*-.03,[.045,.1,.045]);k.p.tube(0x2f2d3a,[[-.26,.12,0],[-.3,.08,.2],[-.05,.07,.28],[.15,.08,.26]],.045)});
  s.tick(t=>{cat.scale.set(1,1+.05*sin(t*1.5),1)});
  s.label=5.4;s.pool=[0xffb23a,0,1,3.4];
 },
 // Maapallo pyörii ja pikkukone kiertää sitä ikuisesti.
 matka(s,t){
  s.p.box(0x17465c,0,3.22,-.312,3.3,.7,.02);letters(s.g,t('MATKAT','TRAVEL'),0xfff0b0,0,3.22,-.28,.074,.04);
  const r=seeded(5),land=Array.from({length:9},()=>{const a=r()*TAU,y=r()*1.5-.75,q=Math.sqrt(1-y*y);return[q*cos(a),y,q*sin(a),.28+.3*r()]});
  s.p.put(geo.cyl(.55,10),0x8a5a34,-.7,3.08,-2.3,[.72,.24,.72]);s.p.beam(GOLD,[-.7,3.15,-2.3],[-.7,3.5,-2.3],.09);
  const tilt=s.move(-.7,4.42,-2.3,k=>k.p.put(geo.ring(.055,26,PI*1.05),GOLD,0,0,0,[1.13,1.13,1.13],0,PI/4,-PI/2-.1));
  const ball=s.move(0,0,0,k=>{k.p.put(geo.ball(3),(x,y,z)=>{if(Math.abs(y)>.93)return 0xf4fbff;const l=Math.hypot(x,y,z);return land.some(q=>Math.hypot(x/l-q[0],y/l-q[1],z/l-q[2])<q[3])?tone(0x74b84a,.85+.3*Math.abs(sin(x*9+z*7))):0x2f8fd0},0,0,0,1);k.p.beam(GOLD,[0,-1.1,0],[0,1.1,0],.04)});tilt.add(ball);
  const plane=s.move(0,0,0,k=>{k.p.beam(CREAM,[-.3,0,0],[.26,0,0],.085,.9,8);k.p.put(geo.ball(1),CREAM,.26,0,0,[.15,.085,.085]);k.p.box(0xe8543f,.02,.02,0,.17,.03,.86);k.p.box(0xe8543f,-.28,.03,0,.1,.03,.3);k.p.box(0xe8543f,-.3,.13,0,.12,.2,.03);k.g.put(geo.ball(0),0xff5a5a,.02,.03,.44,.035);k.g.put(geo.ball(0),0x6aff8a,.02,.03,-.44,.035)});tilt.add(plane);
  s.tick(t=>{ball.rotation.set(0,t*.35,-.3,'ZYX');const a=-t*.8;plane.position.set(1.45*cos(a),.5*sin(a+.6),1.45*sin(a));plane.rotation.set(.25,-a-PI/2,.3*cos(a+.6),'YXZ');plane.rotation.y=PI/2-a+PI});
  for(const [x,y,z,w,h,d,c,a] of [[1.55,0,-2.5,1.25,.5,.75,0xb5533c,.1],[1.65,.5,-2.5,1.05,.4,.62,0x3f8a8c,-.2],[1.5,.9,-2.45,.7,.3,.46,0xe0a83a,.35]]){const Y=2.97+y+h/2;s.p.box(c,x,Y,z,w,h,d,0,a);for(const k of [-.3,.3])s.p.inside(x,Y,z,a,()=>s.p.box(CREAM,k*w,0,0,.07,h+.02,d+.02));s.p.inside(x,Y,z,a,()=>s.p.box(0x3a2a24,0,h*.12,d/2+.03,.24,.07,.05))}
  s.label=5.9;s.pool=[0x8ad8ff,0,1.1,3.6];
 },
 // Metsälampi ja Mohikaanin mökki: homes.js.
 lampi:pondLife,
 mohi:cabinLife,
 // Lootus hengittää: neljä sekuntia sisään, kuusi ulos.
 jooga(s){
  const y=4.36,z=-3.1,ring=(n,len,wide,rise,c,off)=>s.move(0,y,z,k=>{for(let i=0;i<n;i++)k.u.inside(0,0,0,i*TAU/n+off,()=>k.u.sheet(5,2,(u,v)=>[.1+len*sin(u*1.35),rise*(1-cos(u*1.5))+.03+.13*Math.abs(v-.5)*sin(PI*u),(v-.5)*wide*sin(PI*Math.min(1,.12+u*.88))],u=>u>.75?0xffd6ee:c))});
  const petals=[ring(9,1.5,.95,.85,0xe86ab8,0),ring(8,1.12,.8,1.25,0xf58ccc,.35),ring(6,.72,.6,1.45,0xffb0dc,.1)];
  const heart=s.move(0,y+.36,z,k=>{k.g.put(geo.ball(1),0xffe07a,0,0,0,.26);for(let i=0;i<8;i++)k.g.put(geo.ball(0),0xfff3b0,.3*cos(i*TAU/8),.12,.3*sin(i*TAU/8),.05)});
  s.tick(t=>{const k=t%10,b=k<4?.5-.5*cos(PI*k/4):.5+.5*cos(PI*(k-4)/6);petals.forEach((o,i)=>o.scale.set(.62+(.46-i*.05)*b,1.18-.42*b,.62+(.46-i*.05)*b));heart.scale.setScalar(.8+.5*b)});
  const flags=[0x4f8fe0,0xfff4dc,0xe8543f,0x5fb85a,0xffc83a];
  for(let j=0;j<8;j++){const a=j*TAU/8+TAU/16,B=[2.82*cos(a),2.62,z+2.82*sin(a)],A=[.35*cos(a),4.4,z+.35*sin(a)];let old=A;for(let i=1;i<=7;i++){const k=i/7,now=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k+.17+.1*sin(PI*k),A[2]+(B[2]-A[2])*k];s.p.beam(0xe8dcc0,old,now,.012,1,3);s.c.inside((old[0]+now[0])/2,(old[1]+now[1])/2,(old[2]+now[2])/2,-a,()=>s.c.box(flags[(i+j)%5],0,-.12,0,.23,.24,.015));old=now}}
  s.label=6.4;s.pool=[0xff7fd0,0,.9,4];
 },
 // Ruusuikkuna torniin ja naakat harjalle.
 kirkko(s){
  const colors=[0xe8543f,0x3f8fe0,0xffc83a,0x4fb87a];
  s.p.put(geo.ring(.13,18),CREAM,0,3.95,-.33,[.66,.66,.6]);for(let i=0;i<12;i++)s.g.put(new T.CircleGeometry(.62,3,i*TAU/12+.03,TAU/12-.06),colors[i%4],0,3.95,-.32);
  s.p.put(geo.disc(12),CREAM,0,3.95,-.31,.22);s.g.put(geo.disc(10),0xffe9a8,0,3.95,-.3,.16);
  for(let i=0;i<6;i++){const z=-4.1-i*.83,b=s.move(0,5.98,z,k=>{k.p.put(geo.ball(1),0x23232e,0,.16,0,[.11,.12,.19]);k.p.put(geo.ball(1),0x4a4e5c,0,.31,.12,.095);k.p.put(geo.cyl(.05,4),0x15151c,0,.31,.25,[.03,.12,.03],PI/2);k.p.box(0x1b1b24,0,.14,-.24,.1,.03,.2,.2);for(const a of [-1,1])k.g.put(geo.ball(0),0xe8f4ff,a*.07,.34,.17,.02)});
   s.tick(t=>{const k=(t*.5+i*1.7)%6,h=k<.5?sin(k*TAU):0;b.position.y=5.98+.28*Math.max(0,h);b.rotation.y=1.1*sin(Math.floor(t*.45+i*1.3)*2.1+i)+.5;b.rotation.x=.18*Math.max(0,sin(t*2.2+i*3)-.6)})}
 },
 // Löyly, vihdat ja pyyhe.
 sauna(s,t,winter,peak){
  smoke(s,...(peak||[1.4,4.3,-2.4]));
  for(const [x,a] of [[1.45,.1],[1.8,-.15],[-2.25,.12]]){s.p.beam(0xcaa46a,[x,2.32,.02],[x+a*.2,2.1,.02],.035);for(let i=0;i<11;i++)s.p.put(geo.ball(0),()=>tone(0x5f9a40,.75+.4*Math.abs(sin(i*3+x))),x+a*.4+.13*cos(i*2.4),2-i*.045,.02+.1*sin(i*2.4),[.11,.12,.09])}
 }
};

// Hormi haetaan mallista, jotta savu nousee oikeasta kohdasta.
function chimney(root,x,z){
 let best=null;const v=new T.Vector3();
 root.traverse(m=>{if(!m.isMesh||!/chimney/.test(m.material.name))return;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);if(!best||v.y>best.y+.01)best=v.clone()}});
 return best&&[best.x-x,best.y+.05,best.z-z];
}

// Lumi katolle: katon ylöspäin katsovat kolmiot nostetaan ja reunat taitetaan alas.
const ROOF=/katto|roof|turf|turve|sammal|moss/i;
export function snowCap(root,thick=.1){
 const k=clay(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3(),pos=[];
 root.updateMatrixWorld(true);
 root.traverse(m=>{
  if(!m.isMesh||!ROOF.test(m.material.name))return;
  const p=m.geometry.attributes.position,x=m.geometry.index,count=x?x.count:p.count;
  for(let i=0;i<count;i+=3){
   [A,B,C].forEach((v,o)=>v.fromBufferAttribute(p,x?x.getX(i+o):i+o).applyMatrix4(m.matrixWorld));
   if(n.subVectors(B,A).cross(e.subVectors(C,A)).normalize().y<.35)continue;
   const q=[A,B,C].map(v=>[v.x,v.y+thick,v.z]);pos.push(...q[0],...q[1],...q[2]);
   for(let j=0;j<3;j++){const a=q[j],b=q[(j+1)%3],c=[b[0],b[1]-thick,b[2]],d=[a[0],a[1]-thick,a[2]];pos.push(...a,...c,...b,...a,...d,...c)}
  }
 });
 if(!pos.length)return null;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));k.put(g,0xd3dfec);
 const o=new T.Mesh(k.geometry(0),mats.p);o.castShadow=o.receiveShadow=true;return o;
}

// Uudet paikat vaihtavat tunnuksensa vuodenajan mukana.
const fresh={sauna:barrelLife,party:mooseLife,joro:homesteadLife,siwa:siwaLife,kirkko:churchLife};

export function dressVillage(view,t){
 const {scene}=view,done=new Map(),snow=new Map(),pools=[];let time=0,season,mine={level:0,works:false};
 let glow;
 if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.4,'#ffffff66');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);glow=new T.CanvasTexture(cv)}
 const plane=new T.PlaneGeometry(1,1).rotateX(-PI/2),v=new T.Vector3();
 // Sama kurkistusaukko kuin rakennuksissa: katto-osa ei saa peittää pelaajaa.
 const before=scene.onBeforeRender;
 scene.onBeforeRender=(renderer,s,camera)=>{
  const cv=renderer.domElement;v.copy(view.hero.actor.position);v.y+=.88;v.project(camera);
  shared.avatar.value.set((v.x+1)*cv.width/2,(v.y+1)*cv.height/2,(v.z+1)/2);
  shared.radius.value=1.44*cv.height*camera.zoom/(camera.top-camera.bottom);
 };
 function drop(id){const m=done.get(id);if(!m)return;m.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});m.root.removeFromParent();done.delete(id)}
 function winter(on){
  for(const o of snow.values())o.visible=on;
  if(on)for(const {id} of view.town.stops){
   const house=!snow.has(id)&&scene.getObjectByName(id+'-glb');if(!house?.visible)continue;
   const o=snowCap(house);if(o){o.name='lumi-'+id;scene.add(o);snow.set(id,o)}else snow.set(id,new T.Object3D());
  }
 }
 function attach(){
  for(const stop of view.town.stops){
   const make=fresh[stop.id]||dresses[stop.id];if(!make||done.has(stop.id))continue;
   const house=scene.getObjectByName(stop.id+'-glb');if(!house?.visible)continue;
   const x=stop.doorX/20,z=stop.doorY/20,extra={},turn=(stop.plot?.turn||0)*PI/2;
   const m=sculpt(s=>{make(s,t,season==='winter',fresh[stop.id]?season:chimney(house,x,z),season,mine);extra.pool=s.pool});
   m.root.name='tunnus-'+stop.id;m.root.position.set(x,0,z);m.root.rotation.y=turn;scene.add(m.root);done.set(stop.id,m);
   if(m.root.userData.label)stop.h=Math.max(stop.h,m.root.userData.label);
   if(extra.pool&&glow&&!pools.some(p=>p.id===stop.id)){const [c,a,b,size]=extra.pool,o=new T.Mesh(plane,new T.MeshBasicMaterial({map:glow,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));o.position.set(x+a*cos(turn)+b*sin(turn),.045,z+b*cos(turn)-a*sin(turn));o.scale.set(size*1.5,1,size);o.renderOrder=1;scene.add(o);pools.push({id:stop.id,o})}
  }
 }
 return {
  update({frame:{environment:e}},dt){
   if(season!==e.season){season=e.season;for(const id of ['lampi','mohi','home',...Object.keys(fresh)])drop(id)}
   const h=e.home;if(h&&(h.level!==mine.level||h.works!==mine.works)){mine={level:h.level,works:h.works};drop('home')} // mökin remontti (K111)
   attach();winter(e.season==='winter');time+=e.reduceFx?dt*.3:dt;
   shared.time.value=time;shared.uv.value=.05+.6*e.night;
   for(const m of done.values())m.tick(time,{night:e.night,storm:e.storm,beat:0});
   for(const p of pools){p.o.material.opacity=.34*e.night;p.o.visible=e.night>.03}
  },
  dispose(){scene.onBeforeRender=before;for(const id of [...done.keys()])drop(id);snow.clear();pools.length=0}
 };
}
