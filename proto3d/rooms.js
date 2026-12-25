// Kylän sisätilat 3D:nä: Siwa2000, Kantabaari, kirkko ja Hengitystila. Muut huoneet: rooms-kyla.js, yhteiset osat: rooms-kit.js.
// Esteet, paikat, toiminnot ja väki tulevat pelin omista huoneista (js/sisa.js, js/henki.js). Tämä tekee vain näkymän.
import * as T from './lib/three.module.js';
import {geo,letters,sculpt,seeded,shared} from './astra-kit.js';
import {blend,uv} from './puppet.js';
import {fromLook,folk,people,someone,RAIN} from './folk-cast.js';
import {critters} from './critters.js';
import {makeHero} from './hero.js';
import {X,Z,BACK,LEFT,RIGHT,FRONT,lerp,at,bottle,mug,candle,table,stool,shell,mat,frame,paper,garland,plant} from './rooms-kit.js';
import {village} from './rooms-kyla.js';
import {helsinki} from './rooms-hki.js';
export {X,Z};

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,fr=v=>v-floor(v);
// ---------- Siwa2000 ----------
function siwa(s,fx,D){
 const blue=0x1a55b4,red=0xd8302c,white=0xf4f2e8,steel=0x9ab0c0,C=[0xe84a4a,0xf2a832,0x5fb04a,0x2f8ac8,0xb04a8a,0xf4dc6a,0x7a4ad0,0xff8a5a],r=seeded(12);
 shell(s,{floor:{n:46,m:20,color:(u,v)=>(floor(u*23)+floor(v*10))%2?0xcfdfe0:0xe9efe6},wall:(u,v)=>v>.80?blue:v>.76?red:v<.17?blue:v<.20?red:0xf2f1e6,skirt:0x17407e,rim:0x173259});
 letters(s.g,'SIWA2000',0xffffff,X(652),3.12,BACK+.06,.085,.05);
 const goods=(x,y,z,w,n,kind)=>{for(let i=0;i<n;i++){const u=x+((i+.5)/n-.5)*w,c=C[floor(r()*8)],q=w/n;if(kind===0)s.p.box(c,u,y+.15,z,q*.82,.30,.24,0,(r()-.5)*.12);else if(kind===1)s.p.put(geo.cyl(1,9),c,u,y+.12,z,[q*.36,.24,q*.36]);else if(kind===2)bottle(s.p,c,u,y,z,.36,q*.30);else s.p.put(geo.ball(1),c,u,y+.12,z,[q*.42,.14,.13],0,r()*3);if(kind<2)s.p.box(0xfff6e0,u,y+.14,z+(kind?q*.36:.125),q*.5,.08,.015)}};
 const shelf=(x,z,w,d,h,rows,both)=>{s.p.box(steel,x,h/2,z,w,h,.10);for(const e of[-1,1])s.p.box(blue,x+e*(w/2+.03),h/2,z,.08,h+.08,d);for(let j=0;j<rows;j++){const y=.12+j*(h-.1)/rows;for(const e of both?[-1,1]:[1]){s.p.box(white,x,y,z+e*d*.25,w,.05,d*.5);s.p.box(j%2?red:blue,x,y,z+e*(d*.5+.01),w,.09,.03);goods(x,y+.03,z+e*d*.30,w-.15,floor(w/(j===1?.24:.30)),(j+(e>0?0:2))%4)}}s.p.box(red,x,h+.05,z,w+.14,.10,d*(both?.5:.7))};
 const B=D.blocks,c=([x,y,w,h])=>[X(x+w/2),Z(y+h/2),w/36,h/36];
 {const [x,z,w,d]=c(B[0]);shelf(x,z,w,d,1.95,4,0);letters(s.p,'RUOKA',white,x,2.10+.12,z+.1,.05,.04)}
 {const [x,z,w,d]=c(B[1]);shelf(x,z,w,d,1.30,3,1)}
 {const [x,z,w,d]=c(B[2]);s.p.box(red,x,.55,z,w,1.10,d);s.p.box(0xffd84a,x,1.13,z,w+.12,.10,d+.12);at(s,x+w/2-.1,1.95,z,PI/2*.6,()=>{s.p.box(0xffd84a,0,0,-.04,1.9,1.0,.10);s.p.box(red,0,0,.02,1.72,.84,.04);letters(s.g,'LOTTO',0xfff6c0,0,0,.05,.062,.03)});const ball=s.move(x-.2,1.62,z+.2,k=>{for(let i=0;i<14;i++){const a=i*2.4,y=1-2*(i+.5)/14,q=Math.sqrt(1-y*y);k.p.put(geo.ball(1),[0xffd84a,0xffffff,0x5fd0ff,0xff7ad1][i%4],cos(a)*q*.24,y*.24,sin(a)*q*.24,.085)}k.p.put(geo.ring(.05,18),0xc8a83a,0,0,0,.40);k.p.put(geo.ring(.05,18),0xc8a83a,0,0,0,.40,0,PI/2)});s.tick(t=>{ball.rotation.set(t*.8,t*.5,0)});s.p.put(geo.cyl(.5,8),0xc8a83a,x-.2,1.22,z+.2,[.16,.12,.16])}
 {const [x,z,w,d]=c(B[3]);s.p.box(blue,x,.50,z+.12,w,1.0,d-.2);s.p.box(white,x,.62,z+d/2+.03,w-.2,.18,.03);s.p.box(red,x,.80,z+d/2+.03,w-.2,.07,.03);s.p.box(0xe8dcc0,x,1.04,z+.12,w+.15,.09,d);s.p.box(0x2a2a38,x+.75,1.10,z+.18,3.3,.04,.62);
  for(let i=0;i<4;i++)s.p.put(geo.ball(1),C[i*2],x+1.8-i*.55,1.24,z+.2,[.14,.13,.12]);s.p.box(0x2a2f42,x-1.0,1.40,z+.05,.62,.50,.16,-.12);s.g.box(0x7dffb0,x-1.0,1.42,z+.145,.50,.34,.02,-.12);s.p.box(0x3a3f56,x-1.0,1.13,z+.25,.7,.10,.42);
  for(let i=0;i<3;i++)s.p.put(geo.cyl(1.1,10),[red,white,blue][i],x-2.4+i*.24,1.22,z+.2,[.09,.26,.09]);s.p.put(geo.cyl(1,14),0x9a5a34,x-1.75,1.13,z+.3,[.32,.05,.32]);for(let i=0;i<7;i++){const a=i*TAU/7;s.p.put(geo.ring(.36,9),0xd89a4a,x-1.75+cos(a)*.17,1.19,z+.3+sin(a)*.17,.075,PI/2)}
  // Takaseinän tupakkakaapin tilalla karkit ja C-kasetit
  s.p.box(0x17407e,x,2.05,BACK+.16,5.2,1.35,.24);for(let j=0;j<3;j++){s.p.box(white,x,1.52+j*.44,BACK+.30,5.0,.04,.22);goods(x,1.54+j*.44,BACK+.34,4.9,j===1?22:16,j===1?0:3)}}
 {const [x,z,w,d]=c(B[4]);s.p.box(steel,x,1.15,z,w,2.3,d);s.p.box(0x3fa04a,x-w/2-.03,1.15,z,.08,2.1,d*.9);s.p.box(0x3fa04a,x,1.15,z+d/2+.03,w*.9,2.1,.08);s.p.put(geo.disc(20),0x12202a,x,1.35,z+d/2+.08,.34);s.p.put(geo.ring(.12,20),0xffd84a,x,1.35,z+d/2+.09,.36);
  const eyes=s.move(x,1.92,z+d/2+.1,k=>{for(const e of[-1,1]){k.g.put(geo.disc(14),0xffffff,e*.22,0,0,.13);k.p.put(geo.disc(10),0x12202a,e*.22,0,.01,.06)}});s.tick(t=>eyes.scale.y=t%4.7<.14?.1:1);const L=s.move(x,2.20,z+d/2+.09,k=>k.g.box(0x8aff7a,0,0,0,1.1,.10,.03));fx.glow(x,1.6,z+d/2+.3,0x7dff6a,1.7,.3);s.tick((t,e)=>{const on=e.SI?.rtT!=null&&e.time-e.SI.rtT<2.2;L.scale.x=on?.6+.4*abs(sin(t*18)):1});letters(s.p,'PULLOT',0xfff6e0,x,.55,z+d/2+.08,.042,.03)}
 // Kaljakaappi, tarjouskori ja ilmoitustaulu
 {const x=X(356),z=BACK+.55;s.p.box(0x17407e,x,1.45,z-.1,2.7,2.9,.8);s.g.box(0x9ae4ff,x,1.42,z+.20,2.36,2.42,.03);for(let j=0;j<4;j++){s.p.box(white,x,.32+j*.58,z+.33,2.36,.04,.26);for(let i=0;i<9;i++)j%2?s.p.put(geo.cyl(1,9),C[(i+j)%5],x-1.04+i*.26,.48+j*.58,z+.34,[.09,.26,.09]):bottle(s.p,[0x7a4a1c,0x3a7a3a,0x7a4a1c][(i+j)%3],x-1.04+i*.26,.34+j*.58,z+.34,.44,.075)}for(const e of[-1,0,1])s.p.box(white,x+e*1.22,1.42,z+.50,.08,2.5,.05);s.g.box(0xffffff,x,2.74,z+.32,2.3,.18,.03);letters(s.p,'KYLMÄÄ',blue,x,2.72,z+.35,.032,.02);fx.glow(x,1.4,z+.7,0x7ad8ff,3.2,.26)}
 {const x=X(490),z=BACK+.75;s.p.box(red,x,.42,z,2.0,.84,.95);s.p.box(0xffd84a,x,.86,z,2.1,.09,1.05);for(let i=0;i<18;i++)s.p.put([geo.box,geo.ball(1)][i%2],C[i%8],x-.8+(i%6)*.32,1.0+.08*r(),z-.3+floor(i/6)*.3,[.24,.20,.22],r(),r()*3);at(s,x,2.0,z-.45,0,()=>{s.p.plate([-.95,-.5,-.80,-.15,-1.05,.12,-.70,.30,-.72,.66,-.32,.52,0,.80,.30,.54,.70,.70,.68,.30,1.05,.14,.80,-.16,.95,-.52,.40,-.44,0,-.68,-.40,-.44],.06,0xffd84a);letters(s.p,'ALE',red,0,.04,.09,.14,.04)})}
 {const x=X(236),y=2.75-.05;s.p.box(0xb07a44,x+.1,y,BACK+.08,2.3,.92,.06);frame(s,x+.1,y,BACK+.12,2.3,.92);for(let i=0;i<7;i++)paper(s,x-.80+(i%4)*.58,y+(i>3?-.22:.2),BACK+.13,.40,.34,[0xfff6d8,0xbfe8ff,0xffd0e0,0xe0ffc0][i%4],i)}
 // Kärryt, sateenvarjo ja ovimatto
 for(let i=0;i<2;i++)at(s,-3.4-i*.55,0,3.6,.3,()=>{const w=.62;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])s.p.put(geo.ball(1),0x2a2a38,a*w*.4,.07,b*.4,.07);for(let j=0;j<4;j++){s.p.box(j===3?red:steel,0,.42+j*.14,.42,w,.03,.03);s.p.box(j===3?red:steel,0,.42+j*.14,-.42,w,.03,.03);for(const e of[-1,1])s.p.box(j===3?red:steel,e*w/2,.42+j*.14,0,.03,.03,.86)}for(let j=0;j<5;j++)for(const e of[-1,1]){s.p.box(steel,-w/2+j*w/4,.62,e*.42,.02,.44,.02)}s.p.box(steel,0,.40,0,w,.03,.84);for(const e of[-1,1])s.p.beam(steel,[e*w*.4,.1,.35],[e*w*.45,.95,.62],.02);s.p.beam(red,[-w/2,.95,.62],[w/2,.95,.62],.035)});
 mat(s,D,blue,0x2f6ac8);
}

// ---------- Kantabaari ----------
function bar(s,fx,D){
 const r=seeded(31),wood=[0x8a5632,0x966038,0x7c4c2a],GL=[0x3a9a5a,0xc87a2a,0x4a8ad0,0xb0405a,0xe8d8a0,0x8a5ad0];
 shell(s,{floor:{n:60,m:15,color:(u,v)=>{const j=floor(v*15);return blend(wood[(j*7+floor(u*8+j*.37))%3],0x2a1614,.10*((floor(u*60)+j)%4===0))}},wall:(u,v)=>{const a=fr(u*22),b=fr(v*7);return hypot(a-.5,(b-.5)*.8)<.20?0xc89a4a:floor(u*44)%2?0x2f6a58:0x2a6050},skirt:0x5a3420,panel:0x7a4628,rim:0x24161c});
 // Tiski: etulevy kuin puhallinsoitin, paksu kansi ja messinkiputki
 const [bx,by,bw,bh]=D.blocks[0],x0=X(bx),x1=X(bx+bw),zf=Z(by+bh),cx=(x0+x1)/2,w=x1-x0;
 s.p.box(0x4a2618,cx,.52,zf-.34,w,1.04,.62);for(let i=0;i<14;i++){const x=x0+.45+i*(w-.9)/13;s.p.put(geo.cyl(1,10),i%2?0x9a5a30:0x844a28,x,.52,zf-.04,[.38,.90,.07]);s.p.put(geo.ball(1),0xd9a83a,x,.86,zf+.03,.045)}
 s.p.box(0xb8763e,cx,1.09,zf-.32,w+.34,.11,.92);s.p.box(0xd89a58,cx,1.152,zf-.32,w+.24,.02,.80);s.p.beam(0xe0b04a,[x0,.20,zf+.16],[x1,.20,zf+.16],.035,1,8);
 for(const x of[215,267,319,371,450,502,554,606])stool(s,X(x),Z(279)+.05,.66,[0xb14547,0x854a82][floor(x/52)%2]);
 // Hanat: kolme metsänhenkeä
 for(let i=0;i<3;i++){const x=cx-2.0+i*.46,y=1.16;s.p.put(geo.cyl(.8,10),0xe0b04a,x,y+.17,zf-.42,[.075,.34,.075]);s.p.put(geo.ball(1),[0xe2504c,0x5fb04a,0x5a8ae0][i],x,y+.44,zf-.42,[.13,.11,.13]);s.p.put(geo.cyl(.1,8),[0xe2504c,0x5fb04a,0x5a8ae0][i],x,y+.60,zf-.42,[.12,.26,.12],-.15);for(const e of[-1,1])s.g.put(geo.ball(0),0xffffff,x+e*.05,y+.45,zf-.30,.022);s.p.beam(0xe0b04a,[x,y+.22,zf-.36],[x,y+.17,zf-.20],.028)}
 for(let i=0;i<5;i++)mug(s,cx+.4+i*.72+.1*r(),1.17,zf-.18-.25*r());s.p.box(0x2a2a38,cx+3.9,1.34,zf-.5,.62,.36,.40);s.p.box(0xd8a83a,cx+3.9,1.56,zf-.55,.5,.12,.3,-.4);s.g.box(0x7dff6a,cx+3.9,1.42,zf-.29,.34,.10,.02);s.p.put(geo.cyl(1.1,12),0xf4efe0,cx-.8,1.20,zf-.5,[.16,.07,.16]);for(let i=0;i<8;i++)s.p.put(geo.ball(0),0xd89a4a,cx-.8+.09*cos(i*2.4),1.26,zf-.5+.09*sin(i*2.4),.045);
 // Pullohylly ja peili
 s.p.box(0x3e2114,cx,2.05,BACK+.16,w*.86,1.85,.26);s.g.box(0x3a6a6a,cx,2.14,BACK+.30,w*.80,1.52,.02);for(let j=0;j<3;j++){const y=1.36+j*.52;s.p.box(0x8a5230,cx,y,BACK+.40,w*.82,.05,.30);for(let i=0;i<30;i++)if(r()>.10)bottle(s.p,GL[floor(r()*6)],cx-w*.39+i*w*.78/29,y+.03,BACK+.40+.06*(r()-.5),.30+.12*r(),.062)}
 letters(s.g,'KANTABAARI',(k)=>blend(0x6aff8a,0xffe06a,k),cx,3.26,BACK+.32,.082,.06);fx.glow(cx,3.2,BACK+.7,0x5aff8a,5.2,.30,7);
 // Hirvenpää kuulokkeissa, nyökkää tahdissa
 {const h=s.move(LEFT+.45,2.55,-1.6,k=>{k.p.inside(0,0,0,PI/2,()=>{k.p.put(geo.cyl(1,14),0x5a3420,0,0,-.22,[.55,.10,.62],PI/2);k.p.put(geo.ball(2),0x7a5034,0,.02,.16,[.27,.30,.38]);k.p.put(geo.ball(2),0x8e6444,0,-.16,.52,[.22,.20,.32]);k.p.put(geo.ball(1),0x4a2c1c,0,-.12,.80,[.16,.11,.07]);for(const e of[-1,1]){k.p.put(geo.ball(1),0xfffbef,e*.18,.12,.40,.085);k.p.put(geo.ball(1),0x1a1016,e*.20,.12,.47,.045);k.p.tube(0xd8b888,[[e*.16,.28,.05],[e*.55,.42,.02],[e*.95,.75,.05]],.07,.05,6);for(let i=0;i<4;i++)k.p.beam(0xd8b888,[e*(.45+i*.16),.40+i*.10,.03],[e*(.42+i*.20),.72+i*.12,.10],.05,.4);k.p.put(geo.cyl(1,14),0xff5fa8,e*.31,.05,.14,[.15,.12,.15],0,0,PI/2)}k.p.tube(0x2a2438,[[-.33,.08,.14],[-.24,.36,.14],[0,.43,.14],[.24,.36,.14],[.33,.08,.14]],.035)})});s.tick((t,e)=>{h.rotation.z=(e.SI?.juke&&e.time<e.SI.juke.until?.16:.05)*sin(t*(e.SI?.juke?9:1.2))})}
 // Takahuone, tikkataulu, ilmoitustaulu, kanta-asiakkaat ja juliste
 {const x=X(72),z=BACK+.1;s.p.box(0x3a1f14,x,1.25,z,1.35,2.5,.14);const k=s.move(x,0,z+.1,q=>q.c.sheet(18,8,(u,v)=>[(u-.5)*1.16,.08+2.2*v,.07*sin(u*TAU*4)],(u,v)=>RAIN[floor(v*8+u*3)%7]));s.tick(t=>k.scale.x=1+.02*sin(t));s.p.put(geo.cyl(1.4,10),0xffc83a,x,2.76,z+.1,[.13,.26,.10]);s.p.put(geo.cyl(1,10),0xc88a2a,x,2.58,z+.1,[.12,.06,.09]);for(const e of[-1,1])s.p.put(geo.ring(.2,10),0xffc83a,x+e*.18,2.78,z+.1,.08)}
 {const x=X(150)-.0,y=1.95,z=BACK+.12;s.p.box(0x2a1a14,x,y,z,1.25,1.35,.06);for(const [q,c] of[[.52,0x15101f],[.44,0xe8dcc0],[.33,0xd2403c],[.29,0xe8dcc0],[.14,0x3f9a4a],[.06,0xd2403c]])s.p.put(geo.disc(24),c,x,y,z+.04+(.52-q)*.05,q);for(let i=0;i<10;i++){const a=i*TAU/10;s.p.beam(0xb8b0a0,[x+cos(a)*.14,y+sin(a)*.14,z+.075],[x+cos(a)*.44,y+sin(a)*.44,z+.06],.007,1,4)}fx.glow(x,y+.9,z+.5,0xffe0a0,1.6,.35);s.p.put(geo.cyl(.4,12),0x2f6a4a,x,2.92,z+.45,[.26,.16,.26]);s.p.beam(0x2a2030,[x,2.98,z+.45],[x,3.2,z],.018);
  const dart=s.move(x,y,z,k=>{k.p.beam(0xcfd2d8,[0,0,.05],[0,0,.24],.018);k.p.box(0xe2504c,0,0,.30,.14,.02,.12);k.p.box(0xe2504c,0,0,.30,.02,.14,.12)});dart.visible=false;s.tick((t,e)=>{const d=e.SI?.dart;if(!d){dart.visible=false;return}const q=min(1,(e.time-d.t)/.4);dart.visible=e.time-d.t<6;dart.position.set(lerp(X(d.x0),x+(d.dy||0)*.012,q),lerp(1.4,y-(d.dy||0)*.02,q)+.35*sin(PI*q),lerp(Z(d.y0||320),z+.05,q))})}
 {const x=X(705)+.35;s.p.box(0xb07a44,x,1.95,BACK+.08,2.1,1.35,.06);frame(s,x,1.95,BACK+.12,2.1,1.35);for(let i=0;i<8;i++)paper(s,x-.72+(i%4)*.48,2.28-floor(i/4)*.62,BACK+.13,.38,.48,[0xfff6d8,0xbfe8ff,0xffd0e0,0xe0ffc0][i%4],i)}
 for(let i=0;i<5;i++){const x=X(646)-.05+(i%2)*.52-.25,y=2.92-floor(i/2)*.56;s.p.put(geo.disc(14),0xc8923a,x,y,BACK+.10,.24);s.p.put(geo.disc(14),[0x8ad0e0,0xf0b0c0,0xc0e08a,0xf0d080,0xb0a0e0][i],x,y,BACK+.12,.19);s.p.put(geo.ball(1),0xe8b890,x,y+.01,BACK+.14,[.10,.12,.05]);s.p.put(geo.ball(1),[0x5a3420,0xd9541e,0x2a2a38,0xc8c8d0,0x8a5ad0][i],x,y+.09,BACK+.15,[.11,.07,.05])}
 {s.p.box(0x1e2a48,LEFT+.10,2.35,1.4,.05,1.5,1.05);s.p.box(0xffb84a,LEFT+.13,2.92,1.4,.03,.18,.86);s.p.box(0xffb84a,LEFT+.13,1.78,1.4,.03,.10,.86);s.p.put(geo.disc(18),0xff5fa8,LEFT+.14,2.38,1.4,.34,0,PI/2);s.p.put(geo.disc(18),0x4fe0c8,LEFT+.155,2.38,1.4,.22,0,PI/2);s.p.put(geo.disc(18),0xffe06a,LEFT+.17,2.38,1.4,.10,0,PI/2)}
 // Pöydät
 const c=([x,y,w,h])=>[X(x+w/2),Z(y+h/2)];[[1,0x8a3a4a],[2,0x3a6a8a],[3,0x7a5a2a]].forEach(([i,col])=>{const [x,z]=c(D.blocks[i]);table(s,fx,x,z,.80,col,i);mug(s,x-.35,.83,z+.2);mug(s,x+.38,.83,z-.16)});
 for(const [x,z] of[[X(120),Z(352)],[X(222),Z(352)],[X(283),Z(432)],[X(379),Z(432)],[X(497),Z(384)],[X(590),Z(384)]])stool(s,x,z,.36,0x6a3a5a);
 // Jukeboksi: hymyilevä kaari, jossa väri kiertää ja palkit elävät
 {const [x,y,w,h]=D.blocks[4],jx=X(x+w/2),jz=Z(y+h/2);at(s,jx,0,jz,-.0,()=>{s.p.box(0x7a2a3a,0,.75,-.1,1.5,1.5,1.5);s.p.put(geo.cyl(1,22),0x7a2a3a,0,1.5,-.1,[.75,1.5,.75],PI/2);s.p.put(geo.disc(24),0xffe8b0,0,1.5,.66,.60);s.p.box(0x2a1428,0,.88,.66,1.16,.62,.04);s.p.box(0xe0b04a,0,.16,.68,1.3,.20,.10);for(let i=0;i<7;i++)s.p.box(0xe0b04a,-.48+i*.16,.38,.67,.05,.24,.04);for(const e of[-1,1]){s.p.put(geo.ball(1),0xffffff,e*.22,1.62,.68,[.12,.15,.05]);s.p.put(geo.ball(1),0x1a1016,e*.22,1.60,.72,[.055,.075,.03])}s.p.tube(0xb0304a,[[-.26,1.34,.69],[0,1.22,.70],[.26,1.34,.69]],.028)});
  const arcs=[0,1,2,3,4,5,6].map(i=>s.move(jx,1.5,jz+.66,k=>k.g.put(geo.ring(.07,6,PI/7),RAIN[i],0,0,.02,.68,0,0,i*PI/7)));const bars=[...Array(8)].map((_,i)=>s.move(jx-.44+i*.125,.60,jz+.69,k=>k.g.box(i<5?0x7dff6a:i<7?0xffd84a:0xff5f6a,0,.5,0,.09,1,.02)));
  s.tick((t,e)=>{const on=e.SI?.juke&&e.time<e.SI.juke.until;bars.forEach((b,i)=>b.scale.y=.07+.42*abs(sin(t*(3+i*.7)*(on?1.6:1)+i))*(on?1:.5));arcs.forEach((a,i)=>a.scale.setScalar(1+.05*sin(t*(on?8:3)-i)))});fx.glow(jx,1.3,jz+1,0xff5fa0,3.4,.4,3);
  for(let i=0;i<5;i++){const n=s.move(jx,2,jz,k=>{const c=RAIN[i+1];k.g.put(geo.ball(1),c,0,0,0,[.10,.075,.05]);k.g.beam(c,[.085,.02,0],[.085,.42,0],.018,1,4);k.g.box(c,.16,.36,0,.17,.08,.03,0,0,-.4)});s.tick((t,e)=>{const on=e.SI?.juke&&e.time<e.SI.juke.until,k=fr(t*.33+i/5);n.visible=!!on;n.position.set(jx+.6*sin(k*7+i),2.2+1.9*k,jz+.3*cos(i*2));n.scale.setScalar(1.5*sin(PI*k))})}}
 // Karaokelava ja diskopallo
 {const [x,y,w,h]=D.blocks[5],kx=X(x+w/2),kz=Z(y+h/2);s.p.put(geo.cyl(1,26),0x4a1a3a,kx,.13,kz,[1.55,.26,1.2]);s.p.put(geo.cyl(1,26),0x8a3a6a,kx,.27,kz,[1.50,.03,1.15]);for(let i=0;i<14;i++){const a=i*TAU/14;s.g.put(geo.ball(0),RAIN[i%7],kx+cos(a)*1.54,.18,kz+sin(a)*1.19,.055)}
  s.p.beam(0xb8b8c8,[kx+.35,.28,kz+.45],[kx+.35,1.35,kz+.45],.02);s.p.put(geo.ball(1),0x2a2a38,kx+.35,1.42,kz+.45,[.07,.09,.07]);s.p.box(0x1a1a24,kx-1.0,1.15,kz-.6,.12,1.2,.12);at(s,kx-.95,1.75,kz-.5,.7,()=>{s.p.box(0x1a1a24,0,0,0,1.30,.84,.16);s.g.box(0x3a2a7a,0,0,.09,1.16,.70,.02);for(let i=0;i<3;i++)s.g.box([0xffe06a,0xffffff,0x6affe0][i],-.1+.06*i,.18-i*.17,.11,.8-.16*i,.07,.01)});
  const ball=s.move(kx,3.1,kz,k=>{k.p.sheet(14,9,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[cos(b)*cos(a)*.34,sin(b)*.34,cos(b)*sin(a)*.34]},(u,v)=>[0xe8f0ff,0xa8b8d8,0xffd0f0,0xc0ffe8][(floor(u*14)*3+floor(v*9)*2)%4]);k.p.beam(0x2a2030,[0,.3,0],[0,1.2,0],.015)});s.tick(t=>ball.rotation.y=t*.8);fx.spots(kx,kz)}
 garland(s,[LEFT+.2,3.35,3.4],[RIGHT-.4,3.5,BACK+.2],.55,30,(p,i)=>{s.g.put(geo.ball(1),RAIN[i%7],p[0],p[1]-.08,p[2],.075)});
 // K76: samettiloosi vasemmalla seinällä, lamput tiskin yllä, pöytien matot, tynnyrit, liitutaulu ja naulakko
 {const x=LEFT+.42,z0=-.5,z1=4.3,d=z1-z0,z=(z0+z1)/2;s.p.box(0x4a2618,x,.20,z,.74,.40,d);for(let i=0;i<6;i++){const q=z0+(i+.5)*d/6;s.c.box(i%2?0xb03048:0xa02a42,x+.02,.46,q,.78,.16,d/6-.03);s.c.put(geo.ball(1),i%2?0xb03048:0xa02a42,x-.26,.92,q,[.17,.42,d/12-.015]);for(let j=0;j<2;j++)s.p.put(geo.ball(0),0xe8b84a,x-.09,.80+j*.24,q,.028)}s.p.box(0x6a3a22,x-.30,1.36,z,.20,.09,d+.1);for(const e of[z0,z1])s.p.box(0x6a3a22,x,.52,e,.82,1.04,.10);
  for(const [q,c] of[[.3,0xffd84a],[2.0,0x4fb0a0],[3.7,0xff7aa8]])s.c.put(geo.ball(1),c,x-.02,.68,q,[.13,.20,.21]);
  for(const q of[-.1,3.0]){s.p.beam(0xe0b04a,[LEFT+.06,2.0,q],[LEFT+.42,2.1,q],.02);s.g.put(geo.ball(1),0xffd08a,LEFT+.46,1.98,q,.11);s.p.put(geo.cyl(.5,10),0xc83a5a,LEFT+.46,2.10,q,[.19,.17,.19]);fx.glow(LEFT+.5,1.95,q,0xffa050,2.0,.42,q)}}
 for(let i=0;i<4;i++){const x=cx+[-5.2,-2.5,3.9,5.9][i],z=zf-.15,c=[0xe0503c,0xf0b03a,0x4ab08a,0xe0503c][i];s.p.beam(0x2a1a20,[x,3.0,z],[x,4.6,z],.014,1,4);s.p.put(geo.cyl(.25,14),c,x,2.92,z,[.36,.26,.36]);s.p.put(geo.ring(.06,16),0xf0d090,x,2.80,z,.35,PI/2);s.g.put(geo.ball(1),0xffe0a0,x,2.80,z,.13);fx.glow(x,2.7,z,0xffb860,2.1,.40,i)}
 [[1,0xc8442f,0xe8c890],[2,0x2f7a8a,0xf0d8a0],[3,0xc88a2a,0x6a2a4a]].forEach(([i,a,b])=>{const [x,z]=c(D.blocks[i]);s.c.sheet(30,6,(u,v)=>{const q=u*TAU;return[x+cos(q)*v*1.75,.022,z-sin(q)*v*1.25]},(u,v)=>floor(v*6)%2?a:floor(u*30)%5===0?0xfff0d0:b)});
 {const x=X(705)+2.05,z=BACK+.55;for(const [a,y,k] of[[-.42,.40,0],[.42,.40,1],[0,1.12,2]]){s.p.put(geo.cyl(1,14),0xa86a38,x+a,y,z,[.36,.72,.36]);for(const e of[-.22,.22])s.p.put(geo.ring(.05,14),0x5a5664,x+a,y+e,z,[.37,.37,.4],PI/2);s.p.put(geo.disc(14),0x8a5230,x+a,y+.365,z,.32,-PI/2)}s.p.put(geo.ball(2),0xf0a52a,x,1.72,z,[.22,.24,.20]);s.p.put(geo.cyl(1,10),0xfff6e0,x,1.95,z,[.17,.09,.16]);for(const e of[-1,1])s.p.put(geo.ball(0),0x1a1016,x+e*.08,1.76,z+.19,.028)}
 {const x=x0-1.02;s.p.box(0x5a3420,x,2.55,BACK+.10,.10,.01,.01);const y=2.72,q=X(646)+1.35;s.p.box(0x7a4a26,q,y,BACK+.08,1.30,.86,.06);s.p.box(0x20302c,q,y,BACK+.12,1.16,.72,.02);for(let i=0;i<3;i++){s.g.box([0xffe9b0,0xffb0c8,0xb0f0d8][i],q+.12,y+.20-i*.20,BACK+.14,.62-.12*(i%2),.045,.01);s.g.put(geo.ball(0),[0xffc040,0xff7aa8,0x7ae0b0][i],q-.42,y+.20-i*.20,BACK+.14,.05)}}
 {const x=-9.9,z=4.35;s.p.beam(0x5a3420,[x+1.5,0,z],[x+1.5,1.9,z],.05);for(let i=0;i<4;i++){const a=i*PI/2+.4;s.p.beam(0x5a3420,[x+1.5,1.75,z],[x+1.5+.28*cos(a),1.95,z+.28*sin(a)],.028);s.p.beam(0x5a3420,[x+1.5,.12,z],[x+1.5+.34*cos(a),.02,z+.34*sin(a)],.035)}s.c.put(geo.cyl(.35,9),0x3f6a8a,x+1.74,1.32,z+.08,[.20,1.0,.15]);s.c.put(geo.cyl(.35,9),0xc85a3a,x+1.28,1.36,z+.06,[.19,.9,.15]);s.p.put(geo.dome(10),0x7a5a34,x+1.5,1.95,z,[.18,.15,.18]);s.p.put(geo.cyl(1,14),0x7a5a34,x+1.5,1.95,z,[.30,.02,.30])}
 mat(s,D,0x7a2a3a,0x4a1a2a);
}

// ---------- Kirkko ----------
const glass=[(x,y)=>{ // sieni
  if(hypot(x*1.1,(y-.15)*1.5)<.52&&y>.12)return (floor(x*6+9)+floor(y*7))%4===0?0xfff4e0:0xf04a4a;if(abs(x)<.14&&y<.14&&y>-.55)return 0xfff0c8;return y<-.5?0x4ab05a:(floor(x*4+9)+floor(y*5+9))%2?0xff9a7a:0xffb48a},
 (x,y)=>{const r=hypot(x,y),a=Math.atan2(y,x);return r<.26?0xfff6c0:r<.7&&fr(a/TAU*12+9)<.55?0xffc83a:(floor(r*6))%2?0xffa04a:0xffdf8a}, // aurinko
 (x,y)=>{const q=hypot(x*1.1+.08,y*2.1);if(q<.62)return x>.2&&abs(y)<.08?0x1a2a5a:floor(x*8+20)%2?0xffb04a:0xff8a5a;if(x<-.48&&abs(y)<.30*(-x-.3)*2.2)return 0xffb04a;return (floor(y*8+sin(x*6)*1.2+20))%2?0x3a8ae0:0x5ab0f4}, // kala
 (x,y)=>{if(abs(x)<.62-(((y+.75)*1.9)%.62)*.85&&y>-.6&&y<.8)return floor(y*9+20)%2?0x3fa04a:0x5fc85a;return y<-.6?0x8a5a3a:floor((x+y)*4+20)%2?0x9ae0a8:0xc0f0b0}]; // kuusi
function kirkko(s,fx,D){
 const plank=[0xc89a68,0xd4a874,0xbe8e5c],r=seeded(8);
 shell(s,{floor:{n:44,m:18,color:(u,v)=>plank[(floor(v*18)*5+floor(u*7+floor(v*18)*.4))%3]},wall:(u,v)=>v>.82?0xb8d4e0:floor(v*12)%2?0xf6f0de:0xefe7d2,skirt:0x6a90a8,panel:0x7aa2b8,panelH:.95,top:4.1,rim:0x3a4a5a});
 // Räsymatto käytävällä
 s.c.sheet(6,44,(u,v)=>[(u-.5)*1.7,.02,lerp(-2.4,4.75,v)],(u,v)=>{const j=floor(v*44);return u<.17||u>.83?0xf4ead0:[0xc84a5a,0xf0b84a,0x3f8a9a,0xf4ead0,0x6a4a8a,0xe07a4a,0x5a9a5a][(j*3+floor(j/5))%7]});
 // Penkit: siniset, päädyissä kaiverretut sydämet
 for(const [x,y,w,h] of D.blocks.slice(0,4)){const px=X(x+w/2),pz=Z(y+h/2)+.05,u=w/36+.15;s.p.box(0x4f86a4,px,.44,pz-.05,u,.08,.52);s.p.box(0x5a94b2,px,.80,pz+.22,u,.66,.07,-.10);s.p.box(0xc89a68,px,1.14,pz+.26,u+.08,.06,.12);for(const e of[-1,1]){s.p.box(0x3f7290,px+e*u/2,.56,pz+.02,.10,1.12,.66);s.p.put(geo.ball(1),0xe0b04a,px+e*u/2,1.20,pz+.02,.09);for(const q of[-1,1])s.p.put(geo.ball(1),0xf4ead0,px+e*(u/2+.055),.74,pz+q*.07,[.02,.09,.09]);s.p.put(geo.ball(1),0xf4ead0,px+e*(u/2+.055),.66,pz,[.02,.10,.08])}for(let i=0;i<3;i++)s.p.box([0x7a2a3a,0x2a4a3a,0x3a3a6a][i],px-u*.3+i*u*.3,.52,pz+.05,.20,.07,.28,0,r())}
 // Alttari ja alttaritaulu: järvi, aurinko ja kyyhky
 {const [x,y,w,h]=D.blocks[4],ax=X(x+w/2),az=Z(y+h/2)-.15;s.p.box(0xd8ae78,0,.09,az+.25,5.2,.18,1.9);s.p.box(0xf4efe2,ax,.66,az,w/36,.98,.72);s.c.sheet(16,3,(u,v)=>[ax+(u-.5)*2.9,1.18-.62*v,az+.40+.04*sin(u*TAU*4)*v],(u,v)=>v>.66?0xe0b04a:0xfffaf0);s.p.box(0xfffaf0,ax,1.18,az,3.2,.06,.86);
  for(const e of[-1,1])for(let i=0;i<3;i++){s.p.put(geo.cyl(.6,8),0xe0b04a,ax+e*(.75+i*.30),1.26,az,[.07,.10,.07]);candle(s,fx,ax+e*(.75+i*.30),1.30,az,.26+.12*(2-i),i+e*3)}
  s.p.box(0xfaf4e4,ax,1.34,az+.05,.5,.05,.34,-.25);
  const A=(x,y)=>{const sun=hypot(x*1.0,(y-.18)*1.0);if(y<-.12){const g=abs(x)<.12+.12*abs(sin(y*31));return g?0xfff0a8:floor(y*22+sin(x*5)*1.4+40)%2?0x3a7ab0:0x5a9ac8}if(sun<.24)return 0xfff6c8;if(sun<.62&&fr(Math.atan2(y-.18,x)/TAU*16+9)<.5)return 0xffdf8a;return blend(0xffb48a,0x8ac0e8,min(1,y*1.1+.15))};
  at(s,ax,2.62,BACK+.12,0,()=>{s.g.sheet(26,30,(u,v)=>{const x=u*2-1,y=v*2-1;const q=y>.35?Math.sqrt(max(0,1-((y-.35)/.65)**2)):1;return[x*q*1.05,y*1.25,.02]},(u,v)=>{const y=v*2-1,q=y>.35?Math.sqrt(max(0,1-((y-.35)/.65)**2)):1;return A((u*2-1)*q,y*.8)});const P=[];for(let i=0;i<=20;i++){const a=i/20*PI;P.push([cos(a)*1.12,.44+sin(a)*.90,.06])}s.p.tube(0xe0b04a,[[1.12,-1.32,.06],...P,[-1.12,-1.32,.06]],.075,.075,6,40);s.p.box(0xe0b04a,0,-1.32,.06,2.5,.14,.14);for(const e of[-1,1]){s.p.put(geo.cyl(1,10),0xfaf4e4,e*1.38,-.3,.08,[.13,2.1,.13]);s.p.put(geo.ball(1),0xe0b04a,e*1.38,.82,.08,.17)}});
  const dove=s.move(ax,3.15,BACK+.40,k=>{k.p.put(geo.ball(1),0xffffff,0,0,0,[.16,.12,.11]);k.p.put(geo.ball(1),0xffffff,.17,.07,0,.075);k.p.put(geo.cyl(0,5),0xffa84a,.27,.06,0,[.02,.07,.02],0,0,-PI/2)});const wing=[-1,1].map(e=>{const g=s.move(ax,3.2,BACK+.42,k=>k.p.sheet(4,3,(u,v)=>[-.06-.16*u*v-.1*(v-.5),.05*sin(PI*u),e*(.05+.40*u)],0xf0f4ff));return[g,e]});s.tick(t=>{const y=3.12+.06*sin(t*1.3);dove.position.y=y;for(const [g,e] of wing){g.position.y=y+.04;g.rotation.x=-e*(.35+.35*sin(t*3.2))}});fx.glow(ax,2.7,BACK+.6,0xffd88a,3.2,.16)}
 // Urut: pillit ovat kuusikko
 {const [x,y,w,h]=D.blocks[5],ox=X(x+w/2),oz=Z(y+h/2)-.35;s.p.box(0x4f86a4,ox,.72,oz-.1,w/36+.25,1.44,.92);s.p.box(0xe0b04a,ox,1.46,oz-.1,w/36+.36,.09,1.0);for(let i=0;i<13;i++){const e=abs(i-6),H=2.25-.23*e+(i%2)*.16,px=ox-1.56+i*.26,p=s.move(px,1.50,oz-.22,k=>{k.p.put(geo.cyl(1,10),i%2?0xe8c868:0xd4d8e0,0,H*.5,0,[.105,H,.105]);k.p.box(0x3a2a1a,0,.32,.10,.09,.10,.03);k.p.put(geo.cyl(0,9),0x4a9a5a,0,H+.18,0,[.15,.38,.15])});s.tick(t=>p.scale.y=1+.012*sin(t*4+i*1.7))}
  s.p.box(0x3a2418,ox,.92,oz+.52,1.9,.10,.36);for(let i=0;i<22;i++)s.p.box(0xfffbef,ox-.86+i*.082,.985,oz+.55,.07,.03,.26);for(let i=0;i<15;i++)s.p.box(0x1a1016,ox-.82+i*.118,1.01,oz+.49,.04,.04,.15);s.p.box(0xfffbef,ox,1.42+.10,oz+.40,.7,.44,.03,-.25);s.p.box(0x7a4a28,ox-.2,.46,Z(224)+.18,1.0,.08,.36);for(const e of[-1,1])s.p.box(0x5a3420,ox-.2+e*.42,.22,Z(224)+.18,.07,.44,.32);
  for(let i=0;i<4;i++){const n=s.move(ox,3,oz,k=>{k.g.put(geo.ball(1),0xffe8a0,0,0,0,[.08,.06,.04]);k.g.beam(0xffe8a0,[.07,.02,0],[.07,.32,0],.014,1,4)});s.tick(t=>{const k=fr(t*.16+i/4);n.position.set(ox-1.2+i*.8+.2*sin(t+i),3.0+1.1*k,oz+.1);n.scale.setScalar(1.3*sin(PI*k))})}}
 // Kynttilätelineet
 {const [x,y,w,h]=D.blocks[6],kx=X(x+w/2),kz=Z(y+h/2);for(let j=0;j<3;j++){s.p.box(0x3a3440,kx,.62+j*.24,kz-.12+.0-j*.16,1.5,.05,.18);for(let i=0;i<5;i++)candle(s,fx,kx-.58+i*.29,.645+j*.24,kz-.12-j*.16,.10+.10*r(),i+j*5)}for(const e of[-1,1])s.p.beam(0x3a3440,[kx+e*.7,0,kz-.1],[kx+e*.7,1.1,kz-.44],.03)}
 // Lasimaalaukset ja niiden valo lattialla
 const pane=(x,y,z,ry,k,floorAt)=>{at(s,x,y,z,ry,()=>{s.g.sheet(16,24,(u,v)=>{const a=u*2-1,b=v*2-1,q=b>.4?Math.sqrt(max(0,1-((b-.4)/.6)**2)):1;return[a*q*.62,b*1.12,.02]},(u,v)=>{const b=v*2-1,q=b>.4?Math.sqrt(max(0,1-((b-.4)/.6)**2)):1;return glass[k]((u*2-1)*q,b*.95)});for(let i=1;i<6;i++)s.p.box(0x4a4450,0,-1.12+i*.36,.04,1.2,.022,.03);for(const e of[-.31,0,.31])s.p.box(0x4a4450,e,-.1,.04,.022,1.9,.03);const P=[];for(let i=0;i<=14;i++){const a=i/14*PI;P.push([cos(a)*.67,.45+sin(a)*.72,.05])}s.p.tube(0xfaf6ea,[[.67,-1.18,.05],...P,[-.67,-1.18,.05]],.06,.06,6,30);s.p.box(0xfaf6ea,0,-1.2,.08,1.55,.12,.22)});fx.shaft([x,y,z],floorAt,[0xff8a6a,0xffd86a,0x6ab0ff,0x8ae88a][k],k)};
 pane(X(166)-.1,2.45,BACK+.05,0,0,[X(166)+.9,-1.9]);pane(-3.3,2.45,BACK+.05,0,1,[-2.5,-1.9]);pane(3.6,2.45,BACK+.05,0,2,[4.4,-1.9]);pane(LEFT+.05,2.45,1.4,PI/2,3,[-7.9,2.3]);
 // Kolehtihaavi
 {const x=X(520),z=Z(236);s.p.put(geo.cyl(.6,10),0x5a3420,x,.05,z,[.28,.10,.28]);s.p.beam(0x7a4a28,[x,0,z],[x,1.35,z],.03);s.p.put(geo.ring(.12,16),0xe0b04a,x+.0,1.35,z,.20,PI/2);s.c.sheet(12,4,(u,v)=>{const a=u*TAU,q=.19*(1-.55*v*v);return[x+cos(a)*q,1.35-.42*v,z+sin(a)*q]},(u,v)=>v>.7?0xe0b04a:0x7a2a4a);for(let i=0;i<3;i++)s.p.put(geo.cyl(1,8),0xffd84a,x-.05+i*.06,1.28,z,[.05,.02,.05],.3*i)}
 // Laivamalli ja kruunu katossa, kello
 {const g=s.move(-7.2,3.3,2.7,k=>{const H=(u,v)=>{const a=(u-.5)*PI;return[1.05*(u*2-1),-.05-.34*cos(a)*Math.pow(v,.6)+.10*abs(u*2-1)**3,.0+(.5-v)*0+ .24*cos(a)*(1-v)]};k.p.sheet(14,4,H,(u,v)=>v<.3?0xfaf4e4:0x8a4a2a);k.p.sheet(14,4,(u,v)=>{const p=H(1-u,v);return[p[0],p[1],-p[2]]},(u,v)=>v<.3?0xfaf4e4:0x7a4026);k.p.sheet(10,2,(u,v)=>[1.0*(u*2-1),.0+.10*abs(u*2-1)**3,(v-.5)*.46*cos((u-.5)*PI)],0xd8ae78);for(const [x,h] of[[-.5,.85],[0,1.1],[.5,.8]]){k.p.beam(0x5a3420,[x,0,0],[x,h,0],.022);for(let j=0;j<2;j++)k.c.sheet(5,3,(u,v)=>[x+(u-.5)*(.52-j*.14)+.06*sin(PI*v),.16+(h-.24)*(j+v)/2,.12*sin(PI*u)*sin(PI*v)],0xfffaf0);k.p.box([0xe2504c,0xffd84a,0x3f8ae0][floor(x*2+1)],x+.09,h+.05,0,.18,.09,.01)}k.p.beam(0x3a3440,[0,1.1,0],[0,2.4,0],.012,1,4)});s.tick(t=>g.rotation.set(.05*sin(t*.8),.5+.10*sin(t*.25),.06*sin(t*.6)))}
 mat(s,D,0x3f7290,0x5a94b2);
}

// ---------- Hengitystila ----------
function jooga(s,fx,D){
 const plank=[0xe8c896,0xf0d4a6,0xe0bc88],r=seeded(19);
 shell(s,{floor:{n:44,m:20,color:(u,v)=>plank[(floor(v*20)*3+floor(u*6+floor(v*20)*.41))%3]},wall:(u,v)=>blend(0xf8e6d2,0xf4c8c0,v*.8),skirt:0xa8794a,top:3.9,rim:0x5a4034});
 // Suuret pyöreät ikkunat metsään
 const view=(x,y,k)=>{const sun=hypot(x-.3*k,y-.35);if(sun<.20)return 0xfffbe0;const h=-.25+.10*sin(x*5+k)+.05*sin(x*13),tree=-.05+.45*abs(fr(x*3.2+k*.3)-.5)*-1.6+.32;if(y<h)return floor((x+y)*9+40)%2?0x7ac86a:0x8ad878;if(y<tree)return floor(x*20+40)%2?0x3f9a6a:0x4aaa72;return blend(0xffe8b8,0x9adcf0,min(1,max(0,y*.8+.35)))};
 const round=(x,z,ry,k)=>at(s,x,2.12,z,ry,()=>{s.g.sheet(30,30,(u,v)=>{const a=u*2-1,b=v*2-1;return[a*Math.sqrt(1-b*b/2)*1.28,b*Math.sqrt(1-a*a/2)*1.28,.03]},(u,v)=>{const a=u*2-1,b=v*2-1;return view(a*Math.sqrt(1-b*b/2),b*Math.sqrt(1-a*a/2),k)});s.p.put(geo.ring(.085,30),0xa8794a,0,0,.07,1.32);s.p.box(0xa8794a,0,0,.06,.06,2.56,.05);s.p.box(0xa8794a,0,0,.06,2.56,.06,.05)});
 round(-5.6,BACK+.03,0,-1);round(5.0,BACK+.03,0,1);round(LEFT+.03,-.6,PI/2,.4);fx.shaft([-5.6,2.1,BACK],[-4.5,-1.6],0xffeeb0,1);fx.shaft([5.0,2.1,BACK],[6.1,-1.6],0xffeeb0,2);fx.shaft([LEFT,2.1,-.6],[-7.8,.4],0xffeeb0,3);
 // Mandalakangas Aamun takana
 s.c.sheet(36,36,(u,v)=>[(u-.5)*3.0,.75+2.7*v,BACK+.10+.03*sin(u*17)],(u,v)=>{const x=u*2-1,y=v*2-1,q=hypot(x,y),a=Math.atan2(y,x),p=q*(1+.16*cos(a*8));if(q>.97)return 0xb0506a;if(p<.14)return 0xffe08a;const j=floor(p*8);return[0xe0708a,0xf4b05a,0x4f9aa0,0x7a5aa8,0xf0e0b8,0xd85a6a,0x3f7a8a,0x8a4a8a][(j+(cos(a*16)>.4?1:0))%8]});s.p.beam(0x8a5a34,[-1.7,3.48,BACK+.12],[1.7,3.48,BACK+.12],.045);
 // Rukousliput ja köynnös
 garland(s,[LEFT+.2,3.6,2.6],[RIGHT-.5,3.7,BACK+.3],.75,32,(p,i)=>s.c.sheet(2,3,(u,v)=>[p[0]+(u-.5)*.40,p[1]-.02-.42*v,p[2]+.05*sin(v*3+i)],[0x3f8ae0,0xffffff,0xe2504c,0x4fae5a,0xffd84a][i%5]));
 // Matot
 const yoga=(x,z,c,rx=1.4,rz=.62)=>{s.c.sheet(16,7,(u,v)=>[x+(u-.5)*rx*2,.03,z+(v-.5)*rz*2],(u,v)=>v<.15||v>.85?blend(c,0xffffff,.35):floor(u*16)%8===0?blend(c,0xffffff,.5):c);s.c.put(geo.cyl(1,12),blend(c,0x2a2030,.15),x+rx+.02,.09,z,[.09,rz*2,.09],PI/2)};
 yoga(X(400),Z(240)+.0,0x9a86d0);yoga(X(150),Z(362),0x7ac0a8);yoga(X(650),Z(362),0xf0b05a);yoga(X(400),Z(366),0x5ab06a,1.5,.70);yoga(X(150),Z(432),0xd890b8);
 {const x=X(400),z=Z(366);const f=s.move(x,.08,z,k=>{for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=i*TAU/8+j*.4;k.p.put(geo.ball(1),j?0xffd0e4:0xff9ac0,cos(a)*(.24-.09*j),.05+.06*j,sin(a)*(.24-.09*j),[.14,.05,.08],0,-a,.5)}k.g.put(geo.ball(1),0xffe88a,0,.12,0,.07)});s.tick((t,e)=>{f.visible=!e.near(400,366);f.scale.setScalar(1+.05*sin(t*1.4))})}
 // Gongi: aurinko, joka hymyilee
 {const [x,y,w,h]=D.blocks[0],gx=X(x+w/2),gz=Z(y+h/2);for(const e of[-1,1]){s.p.beam(0x8a5230,[gx+e*1.12,0,gz],[gx+e*1.05,2.7,gz],.075);s.p.box(0x8a5230,gx+e*1.12,.06,gz,.16,.12,.9)}s.p.tube(0xa8673c,[[gx-1.3,2.62,gz],[gx,2.86,gz],[gx+1.3,2.62,gz]],.085);const g=s.move(gx,2.7,gz,k=>{for(const e of[-1,1])k.p.beam(0xd8c8a8,[e*.5,0,0],[e*.42,-.62,0],.016,1,4);k.p.put(geo.cyl(1,30),0xe0aa3a,0,-1.38,0,[.90,.08,.90],PI/2);k.p.put(geo.ring(.07,30),0xffd36a,0,-1.38,.03,.88);k.p.put(geo.disc(24),0xf4c85a,0,-1.38,.05,.60);for(const e of[-1,1])k.p.tube(0x7a4a1a,[[e*.34,-1.24,.07],[e*.22,-1.32,.07],[e*.10,-1.24,.07]],.022);k.p.tube(0x7a4a1a,[[-.22,-1.52,.07],[0,-1.64,.07],[.22,-1.52,.07]],.024)});s.tick(t=>{g.rotation.x=.05*sin(t*1.5);g.rotation.z=.02*sin(t*1.1)});fx.glow(gx,1.4,gz+.4,0xffd86a,2.6,.28)}
 plant(s,X(62),Z(266),0,1.8);plant(s,X(736),Z(266),1,1.7);
 for(let i=0;i<3;i++){const x=-9.6+i*9.3,p=s.move(x,3.55,-3.6,k=>{k.p.beam(0xd8c8a8,[0,0,0],[0,.6,0],.012,1,4);k.p.put(geo.ball(1),[0xe07a5a,0x5a9ab0,0xe0b04a][i],0,-.12,0,[.26,.20,.26]);for(let j=0;j<9;j++){const a=j*.7,q=.26;k.p.tube(blend(0x3f9a4a,0x9ad85a,(j%3)/2),[[cos(a)*.15,0,sin(a)*.15],[cos(a)*q*1.3,-.05,sin(a)*q*1.3],[cos(a)*q*1.5,-.55-.12*(j%4),sin(a)*q*1.5]],.035,.02,5,5)}});s.tick(t=>p.rotation.z=.04*sin(t*.8+i*2))}
 // Teepiste
 {const [x,y,w,h]=D.blocks[3],tx=X(x+w/2),tz=Z(y+h/2);s.p.box(0xa8673c,tx,.40,tz,w/36,.08,.86);for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])s.p.beam(0x8a5230,[tx+a*1.0,0,tz+b*.32],[tx+a*.95,.38,tz+b*.30],.045);s.p.put(geo.ball(2),0x3f8a8a,tx-.35,.64,tz,[.25,.21,.25]);s.p.put(geo.ball(1),0xffd84a,tx-.35,.86,tz,.05);s.p.tube(0x3f8a8a,[[tx-.14,.62,tz],[tx+.02,.70,tz],[tx+.06,.84,tz]],.045,.03);s.p.tube(0x3f8a8a,[[tx-.56,.74,tz],[tx-.74,.68,tz],[tx-.57,.54,tz]],.028);for(let i=0;i<4;i++)s.p.put(geo.cyl(1.2,10),[0xf4b0a0,0xfff0d0,0xa8d8c0,0xd0b8f0][i],tx+.30+(i%2)*.32,.50,tz-.16+floor(i/2)*.32,[.075,.12,.075]);fx.smoke(tx+.06,.95,tz,0xffffff,.5)}
 // Suitsuke ja laulukulho
 {const x=X(522),z=Z(268);s.p.box(0x7a4a28,x,.06,z,.62,.09,.22);s.p.beam(0xa8673c,[x-.1,.1,z],[x+.05,.95,z],.016);s.g.put(geo.ball(1),0xff7a3a,x+.05,.97,z,.034);fx.smoke(x+.05,1.0,z,0xd8d0f0,1);fx.glow(x+.05,.98,z,0xff8a4a,.6,.5)}
 {const x=X(268),z=Z(300);s.c.put(geo.cyl(1,16),0xb0506a,x,.07,z,[.42,.13,.42]);s.p.sheet(18,5,(u,v)=>{const a=u*TAU,q=.16+.17*Math.sin(v*PI*.5);return[x+cos(a)*q,.14+.27*v,z+sin(a)*q]},(u)=>floor(u*18)%3?0xd8a03a:0xf0c05a);s.p.put(geo.disc(16),0x8a5a1a,x,.24,z,.26,-PI/2);s.p.beam(0x8a5230,[x+.45,.18,z+.1],[x+.72,.24,z-.12],.04);for(let i=0;i<3;i++){const g=s.move(x,.44,z,k=>k.g.put(geo.ring(.02,26),0xffe8a0,0,0,0,1,PI/2));s.tick((t,e)=>{const q=e.SI?.bwT!=null?(e.time-e.SI.bwT)/2.6-i*.18:9;g.visible=q>0&&q<1;g.scale.set(.3+2.2*q,1,.3+2.2*q)})}}
 // Nauruympyrä: tyynyt, jotka nauravat
 for(let i=0;i<6;i++){const a=i*TAU/6+.3,x=X(640)+cos(a)*1.05,z=Z(436)+sin(a)*.72,c=RAIN[i],g=s.move(x,.14,z,k=>{k.c.put(geo.ball(2),c,0,0,0,[.33,.14,.30]);for(const e of[-1,1])k.p.put(geo.ball(1),0x2a1a30,e*.10,.12,.06,[.035,.02,.05]);k.p.tube(0x2a1a30,[[-.10,.125,.15],[0,.10,.22],[.10,.125,.15]],.016,.016,5,6)});s.tick(t=>{const q=max(0,sin(t*2+i*1.05));g.position.y=.14+.10*q*q;g.rotation.y=.2*sin(t+i)+.7})}
 mat(s,D,0xd890b8,0x9a86d0);
}

// ---------- Väki ----------
const TUIJA=people.tuija();
const PASTORI={body:'honkkeli',skin:0xe8bfa0,face:'pitkä',eyes:{sleepy:.35},hair:{type:'slicked',color:0x8a8a90},top:{type:'takki',colors:[0x1c1c24,0x2a2a38,0xffffff],under:0xffffff,hem:.45},legs:{color:0x1c1c24},shoes:{type:'maihari',color:0x15101f}};
const KANTTORI={body:'pallo',skin:0xe0b08a,nose:'peruna',hair:{type:'pystö',color:0x3a2a1a},beard:{type:'lyhyt',color:0x3a2a1a},top:{type:'takki',pattern:'raidat',colors:[0x5a4a6a,0xffd84a,0x8a7aa0],under:0xf4efe0,hem:.3},legs:{color:0x2a2a3a},shoes:{type:'maihari',color:0x2a1a14}};
export const AAMU={body:'normi',skin:0xd9a878,eyes:{lash:1,sleepy:.6},hair:{type:'bun',color:0x2b1d0e},top:{type:'mekko',pattern:'kukka',colors:[0xf4efe0,0xf0b05a,0x9a86d0]},legs:{type:'pussi',color:0x6a8a6a},shoes:{type:'paljas'}};
// [resepti, x, y, korkeus, suunta, asento]. Paikat ovat pelin huonekoordinaatteja.
const CAST={
 siwa:()=>[[people.riekko_siwa(),652,208,0,0,'katselu'],[someone(37),262,345,0,PI,'raapii']],
 bar:n=>[[TUIJA,400,212,0,0,'katselu'],[someone(82),120,352,.02,PI/2,'sit'],[someone(233,'bile'),222,352,.02,-PI/2,'sit'],[someone(158,'bile'),590,384,.02,-PI/2,'sit'],[someone(64),267,281,.30,PI,'sit'],[someone(301,'bile'),502,281,.30,PI,'sit'],[someone(19),18,402,.10,PI/2,'sit'],[someone(271,'bile'),610,316,0,PI*.35,'tahti'],...(n[4]?[[fromLook(null,'liekki'),283,432,.02,PI/2,'sit']]:[])],
 kirkko:()=>[[PASTORI,262,232,0,.35,'nyökky'],[KANTTORI,684,231,.10,PI,'sit'],[someone(64),616,310,.05,PI,'sit']],
 jooga:()=>[[AAMU,400,240,.05,0,'lotus'],[{...someone(154),shoes:{type:'paljas'}},150,362,.05,0,'lotus'],[{...someone(19),shoes:{type:'paljas'}},650,362,.05,0,'lotus']]};
const LOOK={ // tausta, taivasvalo, aurinko, lisävalot [x,y,z,väri,teho,kantama], uv-hehku
 siwa:{bg:0x18304a,hemi:[0xffffff,0xc8d0d8,1.75],sun:[0xfffaf0,1.55],lamps:[[-5,3,0,0xffffff,12,12],[5,3,0,0xffffff,12,12]],uv:.4},
 bar:{bg:0x140c14,hemi:[0xffdcb8,0x5a3444,1.3],sun:[0xffe0b8,1.15],lamps:[[0,2.9,-1.9,0xffb060,24,9],[-6.4,1.7,.4,0xffa050,14,5],[8.3,2.2,.8,0xff5fa0,26,6.5],[6.9,2.4,3,0x7a6aff,18,5],[-2,2.4,2.6,0xffa050,14,6]],uv:.8},
 kirkko:{bg:0x1e2c3a,hemi:[0xf4f8ff,0xb89a78,1.45],sun:[0xfff0d0,1.45],lamps:[[0,2.4,-2.6,0xffc870,9,8],[-8.7,1.8,-2,0xffa850,16,5]],uv:.35},
 jooga:{bg:0x3a2a30,hemi:[0xfff6ea,0xe0b890,1.55],sun:[0xffe8c0,1.65],lamps:[[-5,2.4,-2.6,0xffe0a0,12,8],[5.6,2.4,-2.6,0xffe0a0,12,8]],uv:.35}};
const BUILD={siwa,bar,kirkko,jooga,...village.build,...helsinki.build};Object.assign(CAST,village.cast,helsinki.cast);Object.assign(LOOK,village.look,helsinki.look);const PETS={...village.pets,...helsinki.pets};
export const rooms=Object.keys(BUILD);
// Joogatunti (jooga.js) kokoaa saman salin omaan näkymäänsä.
export const buildRoom=(id,s,fx,D)=>BUILD[id](s,fx,D);
const spot=()=>{if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'#ffffff70');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)};

// Hehkut, savut ja valokeilat. own = vapautettavat, anim = funktiot, joita kutsutaan joka kuvassa ajalla t.
export function effects(scene,own,anim){
 const tex=spot();if(tex)own.push(tex);
 const additive=(c,o)=>{const m={map:tex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false};return m};
 return {
  glow(x,y,z,c,size,o=.5,i=0){const m=new T.SpriteMaterial(additive(c,o)),p=new T.Sprite(m);p.position.set(x,y,z);p.scale.setScalar(size);scene.add(p);own.push(m);anim.push(t=>{m.opacity=o*(1+.12*sin(t*9+i*2)+.08*sin(t*21+i))})},
  smoke(x,y,z,c,k=1){for(let i=0;i<7;i++){const m=new T.SpriteMaterial({map:tex,color:c,transparent:true,opacity:.2,depthWrite:false}),p=new T.Sprite(m);scene.add(p);own.push(m);anim.push(t=>{const q=fr(t*.13+i/7);p.position.set(x+.16*sin(q*7+t*.6)*q*1.6,y+1.7*k*q,z+.1*cos(q*6+t*.5)*q);p.scale.setScalar((.12+.5*q)*k);m.opacity=.22*sin(PI*q)})}},
  // Valokeila ikkunasta lattialle
  shaft([x,y,z],[fxx,fz],c,i,side=abs(x-LEFT)<.2){const w=.62,g=new T.BufferGeometry(),a=side?[x,y+.9,z-w,x,y+.9,z+w]:[x-w,y+.9,z,x+w,y+.9,z],b=side?[fxx+.9,.03,fz-w,fxx+.9,.03,fz+w]:[fxx-w,.03,fz+1.4,fxx+w,.03,fz+1.4];const P=[...a,...b];g.setAttribute('position',new T.Float32BufferAttribute([...P.slice(0,3),...P.slice(6,9),...P.slice(3,6),...P.slice(3,6),...P.slice(6,9),...P.slice(9,12)],3));const col=[];for(const k of[.55,0,.55,.55,0,0])col.push(k,k,k);g.setAttribute('color',new T.Float32BufferAttribute(col,3));const m=new T.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),o=new T.Mesh(g,m);scene.add(o);own.push(g,m);anim.push(t=>m.opacity=.40+.08*sin(t*.5+i));
   const pm=new T.MeshBasicMaterial(additive(c,.38)),pg=new T.PlaneGeometry(2.4,2.0).rotateX(-PI/2),pool=new T.Mesh(pg,pm);pool.position.set(fxx+(side?.5:0),.035,fz+(side?0:.8));scene.add(pool);own.push(pm,pg)},
  // Diskopallon täplät lattialla
  spots(x,z){for(let i=0;i<14;i++){const m=new T.MeshBasicMaterial(additive(RAIN[i%7],.5)),g=new T.PlaneGeometry(.5,.5).rotateX(-PI/2),o=new T.Mesh(g,m);scene.add(o);own.push(m,g);anim.push(t=>{const a=t*.35+i*.45,q=1.2+2.6*((i*7%14)/14);o.position.set(max(LEFT+.4,min(RIGHT-.4,x+cos(a)*q)),.04,max(-4.4,min(4.6,z+sin(a)*q*.9)))})}}};
}
export function roomView(id,D,{npcs=[],high=true,rfx=()=>false}={}){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120),L=typeof LOOK[id]==='function'?LOOK[id]():LOOK[id],own=[],anim=[];scene.background=new T.Color(L.bg);
 const fx=effects(scene,own,anim);
 const model=sculpt(s=>BUILD[id](s,fx,D));scene.add(model.root);
 const sun=new T.DirectionalLight(L.sun[0],L.sun[1]);sun.position.set(5,13,8);sun.castShadow=high;Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:1,far:34});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,new T.HemisphereLight(...L.hemi));
 for(const [x,y,z,c,p,r] of L.lamps){const l=new T.PointLight(c,p,r,1.6);l.position.set(x,y,z);scene.add(l)}
 const cast=CAST[id](npcs).map(([r,x,y,h,ry,act],i)=>{const f=folk(r);f.root.position.set(X(x),h,Z(y));f.root.rotation.y=ry;scene.add(f.root);return{f,act,i,x,y}});
 const pets=[];if(id==='kirkko'){const c=critters.cat({id:'kirkko'});c.root.position.set(X(650),.48,Z(309));c.root.rotation.y=.9;scene.add(c.root);pets.push(c)}
 if(id==='bar'){const c=critters.dog({id:'bar'});c.root.position.set(X(340),.03,Z(396));c.root.rotation.y=.8;scene.add(c.root);pets.push(c)}
 if(id==='jooga'){const c=critters.cat({id:'jooga'});c.root.position.set(X(560),.03,Z(300));c.root.rotation.y=-.6;scene.add(c.root);pets.push(c)}
 for(const [kind,x,y,h,ry] of PETS[id]||[]){const c=critters[kind]({id});c.root.position.set(X(x),h,Z(y));c.root.rotation.y=ry;scene.add(c.root);pets.push(c)}
 const hero=makeHero(scene),player=hero.actor.position,axis=new T.Vector3(Math.sqrt(3/8),.5,Math.sqrt(3/8)),v=new T.Vector3(),aim=new T.Vector3(0,1.1,0),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
 let heading=PI,t=0,first=true,half=9;
 const wide=L.wide||11.6,zoom=min(1,wide/11.6*1.06);
 function resize(w,h){half=(w<600?max(5.4,4.7*w/h):max(8.8,5.7*w/h))*(w<600?1:zoom);camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top;first=true;place()}
 // Kamera seuraa pelaajaa, mutta ei huoneen reunojen yli.
 function place(k=1){const m=max(0,wide-half);aim.lerp(v.set(max(-m,min(m,player.x)),1.25,max(-1.6,min(-.15,player.z*.5-.9))),k);camera.position.copy(aim).addScaledVector(axis,46);camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function draw(renderer,p,dt,SI,time=0){
  const sg=SI?.sg,px=X(sg?sg[0]:p.x),pz=Z(sg?sg[1]-24:p.y),dx=px-player.x,dz=pz-player.z,speed=first||dt<=0||sg?0:min(4.2,hypot(dx,dz)/dt);t+=dt;if(speed>.01)heading=Math.atan2(dx,dz);if(sg)heading=.7;player.set(px,sg?.28:0,pz);
  hero.animate(t,dt,speed,heading,false,sg?'wave':null);place(first?1:1-Math.exp(-5*dt));first=false;
  const env={SI,time,beat:max(0,sin(t*8)),night:0,play:L.play||0,step:floor(t*8)%16,near:(x,y)=>hypot(p.x-x,p.y-y)<60},party=id==='bar'&&(sg||SI?.juke&&time<SI.juke.until);model.tick(t,env);if(!rfx())for(const a of anim)a(t);
  for(const c of cast){const close=hypot(p.x-c.x,p.y-c.y)<95;c.f.step(dt,0,c.act==='katselu'&&close?'nyökky':c.act==='sit'&&party?'sit':c.act,c.i*.31)}for(const c of pets)c.step(dt);
  // Kalusteisiin aukeaa reikä, kun pelaaja on niiden takana
  const g=shared.uv.value,r=shared.radius.value,A=shared.avatar.value.clone();v.copy(player);v.y+=.9;v.project(camera);const cv=renderer.domElement;shared.avatar.value.set((v.x+1)*cv.width/2,(v.y+1)*cv.height/2,(v.z+1)/2-.6/120);shared.radius.value=1.3*cv.height/(camera.top-camera.bottom);shared.uv.value=L.uv;
  try{renderer.render(scene,camera)}finally{shared.uv.value=g;shared.radius.value=r;shared.avatar.value.copy(A)}
 }
 const project=(p,h=0)=>{v.set(X(p.x),h,Z(p.y)).project(camera);return[(v.x+1)/2,(1-v.y)/2]};
 function floorAt(a,b){ray.setFromCamera({x:2*a-1,y:1-2*b},camera);return ray.ray.intersectPlane(ground,v)?{x:v.x*36+400,y:v.z*36+346}:null}
 function dispose(){for(const c of cast)c.f.dispose();for(const c of pets)c.dispose();hero.dispose?.();model.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});for(const o of own)o.dispose();sun.shadow.map?.dispose?.();scene.clear()}
 return{scene,camera,resize,draw,project,ground:floorAt,dispose};
}
