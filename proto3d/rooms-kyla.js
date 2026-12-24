// Kylän sisätilat 3D:nä, osa 2: Mohikaanin mökki, Jörön tila, laitekauppa, levy-yhtiö, varasto, sauna ja matkatoimisto.
// Esteet ja kohteet: js/sisatila.js (SI_KY). Täällä on vain näkymä. Koordinaatit ovat metrejä, lattia y=0, takaseinä z=BACK.
import {geo,letters,seeded} from './astra-kit.js';
import {blend} from './puppet.js';
import {fromLook,people,someone,RAIN} from './folk-cast.js';
import {synth,monitor,effects,extras,lava} from './daw-gear.js';
import {X,Z,BACK,FRONT,lerp,at,bottle,mug,candle,stool,shell,mat,frame,paper,garland,plant} from './rooms-kit.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,fr=v=>v-floor(v);
const kausi=()=>{try{return caSeason()}catch(e){return 1}}; // 0 kevät, 1 kesä, 2 syksy, 3 talvi
export const mid=([x,y,w,h])=>[X(x+w/2),Z(y+h/2),w/36,h/36];
export const planks=(c,n,seed=3)=>{const r=seeded(seed),tone=Array.from({length:n*9},()=>r());return(u,v)=>{const j=floor(v*n),i=floor(u*8+j*.37)%9;return blend(c[(j*5+i*3)%c.length],0x1c1014,.16*tone[j*9+i])}};
// Osa omassa koordinaatistossa, tarvittaessa suurennettuna
export const set=(s,x,y,z,ry,k,fn)=>{const g=s.move(x,y,z,fn);g.rotation.y=ry;g.scale.setScalar(k);return g};
const crate=(k,x,y,z,w,h,d,c=0xa8733c)=>{k.box(blend(c,0x1c1014,.35),x,y+h/2,z,w*.94,h*.9,d*.94);for(let i=0;i<3;i++){const q=y+h*(.18+i*.32);for(const e of[-1,1]){k.box(c,x,q,z+e*d/2,w,h*.24,.03);k.box(c,x+e*w/2,q,z,.03,h*.24,d)}}for(const a of[-1,1])for(const b of[-1,1])k.box(blend(c,0x1c1014,.2),x+a*w*.48,y+h/2,z+b*d*.48,.06,h,.06)};
export const rug=(s,x,z,rx,rz,col,n=9)=>s.c.sheet(40,n,(u,v)=>{const a=u*TAU,q=v;return[x+cos(a)*rx*q,.022+.004*(1-v),z-sin(a)*rz*q]},(u,v)=>col[floor(v*n)%col.length]);
export const cassette=(k,x,y,z,c,ry=0)=>k.box(c,x,y+.02,z,.17,.035,.11,0,ry);
export const vinyl=(s,x,y,z,r,c,rx=0,ry=0,rz=0)=>{s.p.put(geo.cyl(1,22),0x18141f,x,y,z,[r,.018,r],rx,ry,rz)};
// Ikkuna, josta näkyy järvi ja metsä vuodenajan mukaan. Paikallinen +z osoittaa huoneeseen.
export function view(s,x,y,z,ry,w,h,{frameC=0x7a4a26,lake=true,night=false}={}){
 const k=kausi(),sky=night?[0x141a48,0x3a3a86]:[[0x9ad8f0,0xfff0c8],[0x58b8f0,0xffe8b0],[0xf09a5a,0xffd890],[0x8ab0e0,0xf4e4f4]][k],wood=night?0x10203a:[0x4a9a4a,0x2f8a48,0xc8782a,0xc8d8e8][k],land=night?0x22305a:[0x8ac85a,0x5ab04a,0xd8a040,0xf4f8ff][k],water=night?0x2a4a8a:[0x6ab8d8,0x3a98d0,0x5a88b0,0xd8e8f8][k];
 at(s,x,y,z,ry,()=>{s.g.sheet(26,20,(u,v)=>[(u-.5)*w,(v-.5)*h,.03],(u,v)=>{const tree=.46+.10*abs(sin(u*31))+.07*sin(u*9+1);if(v>tree)return hypot((u-.74)*w/h,v-.80)<.085?(night?0xfff4d0:0xfff8c8):blend(sky[1],sky[0],min(1,(v-.4)*1.8));if(v>.40)return blend(wood,0x0c1420,.18*((floor(u*26)*7)%3));return lake&&v>.12?blend(water,0xffffff,.16*((floor(u*26)*5+floor(v*20)*3)%4===0)):blend(land,0x1c2a18,.07*((floor(u*26)+floor(v*20)*3)%3))});
  frame(s,0,0,.07,w,h,frameC);s.p.box(frameC,0,0,.07,.05,h,.05);s.p.box(frameC,0,h*.10,.07,w,.05,.05);s.p.box(blend(frameC,0xffffff,.15),0,-h/2-.08,.16,w+.24,.07,.26)})}
// Juliste: kuvio lasketaan ruuduista. Ei tekstiä eikä oikeita nimiä.
const MOTIF=[
 (u,v)=>{const x=u-.5,y=v-.52,d=hypot(x*1.1,y);return v<.16?(floor(u*9)%2?1:3):y>0&&d<.36?(hypot(fr(u*4)-.5,fr(v*5)-.5)<.26?4:2):y<=0&&abs(x)<.09?4:0}, // kärpässieni
 (u,v)=>{const x=u-.5,y=v-.55,d=hypot(x,y),a=Math.atan2(y,x);return v<.14?3:d<.15?4:d<.40&&sin(a*9+d*18)>0?2:d<.42?1:0}, // aurinko
 (u,v)=>{const x=u-.5,y=v-.5,d=hypot(x,y),a=Math.atan2(y,x);return sin(a*2+d*26)>.1?1+floor(d*7)%4:0}, // spiraali
 (u,v)=>{const t=.32+.30*abs(sin(u*11+.6));return v<t?1:v<t+.08?3:hypot(u-.7,v-.82)<.12?4:0}, // kuusikko ja kuu
 (u,v)=>{const x=abs(u-.5),y=v-.45;return hypot(x*1.3,y)<.17?2:x>.05&&x<.44&&abs(y-.14-x*.55)<.045?4:x>.24&&x<.30&&y>.2&&y<.42?4:hypot(x-.07,y-.05)<.03?3:v<.12?3:0}, // hirvi
 (u,v)=>{const a=hypot(u-.35,v-.6),b=hypot(u-.66,v-.4);return a<.22?1+floor(a*22)%2:b<.2?3+floor(b*20)%2:fr((u+v)*6)<.18?2:0}]; // levyt
const INK=[[0x2a1a4a,0xff5fa8,0xffd84a,0x4fe0c8,0xfff4d8],[0x163a4a,0xff8a3a,0xffd84a,0xff5f7a,0xfff4d8],[0xf4e2b8,0xd2473c,0x2f6a5a,0xe0a030,0x2a1a3a],[0x3a1430,0x7dff6a,0xffb347,0x8a62f0,0xffe9f4],[0x124a38,0xffe06a,0xf062c8,0x6affe0,0xfff8e0],[0xe86a4a,0x2a2050,0xffe9a8,0x3ab0a0,0xffffff]];
export const poster=(s,x,y,z,ry,w,h,i,tilt=0)=>at(s,x,y,z,ry,()=>{const m=MOTIF[i%6],c=INK[(i*5+floor(i/6))%6];s.p.sheet(14,18,(u,v)=>{const a=(u-.5)*w,b=(v-.5)*h;return[a*cos(tilt)-b*sin(tilt),a*sin(tilt)+b*cos(tilt),.02]},(u,v)=>c[m(u,v)]);for(const e of[-1,1])s.g.put(geo.ball(0),RAIN[(i+e+7)%7],e*w*.42*cos(tilt)-h*.46*sin(tilt),h*.46*cos(tilt)+e*w*.42*sin(tilt),.04,.028)});
// Kultalevy tai muu levy kehyksessä
export const award=(s,x,y,z,ry,k,c=0xe8b83a,bg=0x2a1a3a)=>at(s,x,y,z,ry,()=>{s.p.box(0x5a3420,0,0,.03,k,k*1.18,.06);s.p.box(bg,0,0,.065,k*.86,k*1.04,.01);s.p.put(geo.disc(24),c,0,k*.09,.075,k*.36);for(const q of[.29,.22])s.p.put(geo.ring(.02,24),blend(c,0x3a2408,.35),0,k*.09,.08,k*q);s.p.put(geo.disc(12),0xb0304a,0,k*.09,.085,k*.11);s.p.box(0xf4e2b8,0,-k*.40,.075,k*.5,k*.10,.01)});
export const wallLamp=(s,fx,x,y,z,c=0xffb050,i=0)=>{s.p.beam(0x4a3a30,[x,y,z],[x,y+.10,z+.30],.025);s.p.put(geo.cyl(.55,10),0xc8762e,x,y+.12,z+.34,[.16,.18,.16]);s.g.put(geo.ball(1),c,x,y+.0,z+.34,.09);fx.glow(x,y,z+.36,c,1.7,.42,i)};
const tail=(k,A,B,c,n=3)=>{for(let i=0;i<n;i++)k.beam(c[i%c.length],[A[0]+(i-1)*.05,A[1],A[2]],[B[0]+(i-1)*.12,B[1]-.05*(i%2),B[2]],.012,1,4)};
const feather=(k,x,y,z,l,a,c,tip=0x2a1a20)=>{for(let j=0;j<4;j++){const u=(j+.5)/4,q=l*u;k.box(j===3?tip:c,x+sin(a)*q,y+cos(a)*q,z,.075*(1-.35*u),l/4*1.02,.014,0,0,-a)}k.beam(0xf4e8d0,[x,y,z+.01],[x+sin(a)*l,y+cos(a)*l,z+.01],.006,1,4)};

// ---------- Mohikaanin mökki ----------
function mohi(s,fx,D){
 const r=seeded(76),L=-6.9,R=6.9;
 shell(s,{left:L,right:R,top:3.6,logs:[0x9a6438,0x8a5630,0xa87044,0x7e4c2a],skirt:0x4a2c1a,rim:0x20141a,floor:{n:46,m:13,color:planks([0x8a5a36,0x9a683e,0x7c4e2e],13)}});
 // Takka luonnonkivistä: holvi, tuli ja takanreunus täynnä muistoja
 const [tx,tz,tw]=mid(D.blocks[0]),fz=tz+.55,stone=[0x8a8290,0x6e6878,0xa09488,0x787080,0x9a8e9a];
 s.p.box(0x3a3440,tx,1.8,tz-.35,tw-.35,3.6,1.45);
 for(let j=0;j<11;j++)for(let i=0;i<8;i++){const y=.16+j*.33,x=tx-tw/2+.24+(i+(j%2)*.5)*.49;if(x>tx+tw/2-.1)continue;const o=abs(x-tx)<.86&&y<1.35-.35*abs(x-tx);if(!o)s.p.put(geo.ball(1),blend(stone[floor(r()*5)],0x2a2030,.2*r()),x+.05*r(),y,fz-.12-(y>1.9?.12:0),[.27,.18,.16+.05*r()],0,0,r()*.5)}
 for(let j=0;j<11;j++)for(let i=0;i<3;i++)s.p.put(geo.ball(1),blend(stone[floor(r()*5)],0x2a2030,.2*r()),tx+tw/2-.16,.16+j*.33,fz-.45-i*.46-(j%2)*.2,[.15,.18,.26]);
 s.p.sheet(12,8,(u,v)=>{const x=(u-.5)*1.62;return[tx+x,.06+v*(1.34-.5*(x*1.15)**2),fz-.06]},(u,v)=>blend(0x2a0f12,0x120a14,v));
 s.p.box(0x5a5262,tx,.05,fz+.36,tw+.1,.10,.85);for(let i=0;i<7;i++)s.p.put(geo.ball(1),stone[i%5],tx-tw/2+.3+i*.52,.10,fz+.75,[.26,.07,.13]);
 for(const [a,b,q] of[[-.45,.35,.1],[.42,-.30,.22],[-.25,.45,.30]])s.p.beam(0x5a3420,[tx+a,.18+q,fz+.02],[tx+b,.20+q,fz+.14],.085,1,7);
 for(let i=0;i<7;i++){const f=s.move(tx-.42+i*.14,.26,fz+.08,k=>{k.g.put(geo.cyl(.03,6),[0xff6a1a,0xffa02a,0xffd84a][i%3],0,.5,0,[.13-.012*abs(i-3),1,.07])});s.tick(t=>{f.scale.y=(.62-.09*abs(i-3))*(1+.30*sin(t*(8+i)+i*2)+.14*sin(t*19+i));f.rotation.z=.12*sin(t*5+i)})}
 fx.glow(tx,.75,fz+.35,0xff8a30,3.6,.62,2);fx.glow(tx,.12,fz+1.3,0xff7a20,4.6,.20,5);
 for(let i=0;i<9;i++){const e=s.move(0,0,0,k=>k.g.put(geo.ball(0),0xffb040,0,0,0,.018));s.tick(t=>{const q=fr(t*.30+i/9);e.position.set(tx+.5*sin(i*3+q*5),.5+1.3*q,fz+.22);e.scale.setScalar(1.2*(1-q))})}
 s.p.box(0x6a3f22,tx,1.78,fz+.08,tw+.35,.15,.52);s.p.box(0x8a5a34,tx,1.865,fz+.08,tw+.30,.03,.48);
 candle(s,fx,tx-1.55,1.88,fz+.1,.26,1);candle(s,fx,tx-1.32,1.88,fz+.18,.16,2);candle(s,fx,tx+1.55,1.88,fz+.1,.22,3);
 for(let i=0;i<3;i++){const x=tx-.95+i*.24,h=.20+.07*(i%2);s.p.put(geo.cyl(.7,8),0xf4ead4,x,1.88+h/2,fz+.12,[.045,h,.045]);s.p.put(geo.dome(9),0xd8342c,x,1.86+h,fz+.12,[.13,.11,.13]);for(let j=0;j<4;j++)s.p.put(geo.ball(0),0xfff8ec,x+.075*cos(j*1.7),1.94+h,fz+.12+.075*sin(j*1.7),.02)}
 {const x=tx+.55;s.p.put(geo.cyl(.8,9),0x4a7a8a,x,2.0,fz+.12,[.11,.25,.11]);for(let i=0;i<5;i++)feather(s.p,x+(i-2)*.03,2.08,fz+.12,.52+.08*(i%2),(i-2)*.26,[0xf4ead8,0xd8502c,0x4ab0a0,0xe8b83a,0xb86ad0][i])}
 // Suuri sulkapäähine takan yllä: kaari sateenkaaren väreissä, pantana helmikirjonta
 {const y=2.42,z=fz-.02;s.p.put(geo.disc(24),0x5a3420,tx,y+.12,z-.06,[.86,.62,1]);for(let i=0;i<17;i++){const a=(i-8)*.165;feather(s.p,tx+sin(a)*.26,y+cos(a)*.10,z+.02+.004*(i%2),.68-.10*abs(a),a,i%2?0xfff4e0:RAIN[floor(i/2)%7],i%2?0xd8402c:0x2a1a30)}s.p.tube(0xd8402c,[[tx-.36,y-.06,z+.06],[tx,y+.10,z+.10],[tx+.36,y-.06,z+.06]],.055,.055,6,10);for(let i=0;i<9;i++){const u=(i-4)/4;s.g.put(geo.ball(0),[0x4fe0c8,0xffd84a][i%2],tx+u*.33,y+.10-.14*u*u,z+.16,.024)}for(const e of[-1,1])tail(s.p,[tx+e*.38,y-.06,z+.06],[tx+e*.44,y-.42,z+.10],[0xffd84a,0xd8402c,0x4fe0c8])}
 // Nokipannu koukussa tulen edessä
 {const x=tx+.98,z=fz+.55;s.p.tube(0x2a2630,[[x+.42,.1,z-.05],[x+.42,1.05,z-.05],[x+.2,1.28,z],[x,1.22,z]],.028);const p=s.move(x,1.20,z,k=>{k.p.tube(0x3a3642,[[-.17,-.42,0],[-.10,-.10,0],[0,-.02,0],[.10,-.10,0],[.17,-.42,0]],.014);k.p.put(geo.cyl(.72,14),0x241f2a,0,-.56,0,[.22,.32,.22]);k.p.put(geo.cyl(.2,10),0x3a3440,0,-.38,0,[.16,.06,.16]);k.p.put(geo.ball(0),0xc8a04a,0,-.33,0,.03);k.p.tube(0x241f2a,[[-.17,-.62,.02],[-.30,-.52,.02],[-.34,-.40,.02]],.045,.025);k.p.put(geo.ring(.1,14),0x6a4a3a,0,-.68,0,[.205,.205,.2],PI/2)});s.tick(t=>p.rotation.z=.05*sin(t*1.3));fx.smoke(x-.3,.92,z,0xfff4e8,.8)}
 // Kantopöytä: vuosirenkaat, puusteja ja kuksat
 {const [x,z]=mid(D.blocks[1]);s.p.sheet(22,4,(u,v)=>{const a=u*TAU,q=(1.02+.05*sin(a*5)+.04*sin(a*9))*(1.14-.14*v);return[x+cos(a)*q,.50*v,z-sin(a)*q*.72]},(u)=>blend(0x6a4426,0x3a2416,.5*(floor(u*22)%2)));s.p.sheet(26,8,(u,v)=>{const a=u*TAU,q=v*(1.02+.05*sin(a*5)+.04*sin(a*9));return[x+cos(a)*q,.505,z-sin(a)*q*.72]},(u,v)=>floor(v*8)%2?0xe0b070:0xc89050);
  for(let i=0;i<6;i++){const a=i*1.05+.3;s.p.beam(0x5a3a20,[x+cos(a)*.95,.16,z+sin(a)*.66],[x+cos(a)*1.32,.02,z+sin(a)*.95],.11,.4,6)}for(let i=0;i<7;i++){const a=i*.9;s.p.put(geo.ball(1),blend(0x5a8a3a,0x8ab84a,r()),x+cos(a)*1.02,.10+.18*r(),z+sin(a)*.72,[.14,.07,.12])}
  s.p.put(geo.cyl(1.1,16),0x4a7a8a,x+.18,.535,z+.12,[.33,.05,.26]);for(let i=0;i<5;i++){const a=i*1.256,bx=x+.18+.17*cos(a),bz=z+.12+.12*sin(a);s.p.put(geo.cyl(.9,9),0xc8803a,bx,.60,bz,[.095,.09,.085]);s.p.put(geo.ring(.25,9),0x7a3f1a,bx,.65,bz,[.055,.05,.05],PI/2);s.p.put(geo.ball(0),0xfff4e0,bx+.02,.66,bz,.02)}
  for(const [a,b] of[[-.55,.22],[.62,-.20],[-.10,-.42]]){s.p.put(geo.cyl(1.25,9),0xb87a42,x+a,.565,z+b,[.075,.11,.075]);s.p.put(geo.disc(9),0x2a1610,x+a,.615,z+b,.085,-PI/2);s.p.box(0xb87a42,x+a+.14,.60,z+b,.12,.03,.05);fx.smoke(x+a,.66,z+b,0xffffff,.28)}}
 // Istuinkanto ja toinen vieraalle
 for(const [x,z,q] of[[...mid(D.blocks[2]).slice(0,2),.44],[-.35,.95,.36]]){s.p.put(geo.cyl(.92,14),0x6a4426,x,.18,z,[q,.36,q]);s.p.put(geo.disc(14),0xd8a868,x,.365,z,q*.90,-PI/2);for(const k of[.6,.3])s.p.put(geo.ring(.05,14),0xb07a40,x,.37,z,q*k,PI/2);s.c.put(geo.cyl(1,14),0xd8502c,x,.385,z,[q*.72,.035,q*.72])}
 // Räsymatto kierteellä
 rug(s,-1.6,.55,3.9,2.45,[0xc8442f,0xe8b04a,0x3f8a7a,0xf4e2c0,0x6a3a6a,0xe07a3a,0x2f5a7a],11);
 // Tuliaishylly vasemmalla seinällä
 {const [,z,,d]=mid(D.blocks[3]),x=L+.62,wd=0x7a4a28;for(const e of[-1,1])s.p.box(wd,x,1.05,z+e*d/2,.72,2.1,.08);for(const y of[.12,.72,1.32,1.92]){s.p.box(0x96643a,x,y,z,.74,.07,d+.1);if(y>1.9)continue;}s.p.box(0x5a3620,L+.28,1.05,z,.05,2.0,d);
  const P=(j,i,n)=>z-d/2+(i+.5)*d/n; // paikka hyllyllä
  for(let i=0;i<4;i++){const q=P(0,i,4),c=[0xd8402c,0x3f8a9a,0xe8b83a,0x7a4aa0][i],h=.30+.06*(i%2);s.p.box(c,x,.16+h/2,q,.42,h,.42,0,.1*(i-1));s.p.box(0xfff0d0,x,.16+h/2,q,.44,h+.01,.07,0,.1*(i-1));s.p.box(0xfff0d0,x,.16+h/2,q,.07,h+.01,.44,0,.1*(i-1));for(const e of[-1,1])s.p.put(geo.ball(1),0xffd84a,x,.20+h,q+e*.07,[.05,.04,.08])}
  for(let i=0;i<3;i++){const q=P(1,i,5);s.c.box([0xe8dcc0,0xc8442f,0x3f7a6a][i],x+.02,.82+i%2*.02,q,.34,.13,.30);s.c.box([0xc8442f,0xfff0d0,0xffd84a][i],x+.02,.82+i%2*.02,q,.345,.045,.305)} // villasukat
  for(let i=0;i<4;i++){const q=P(1,3,5)+i*.17-.05;s.p.put(geo.cyl(1,9),[0xb0302a,0xd88a2a,0x6a3a7a,0x4a7a3a][i],x+.05,.87,q,[.07,.20,.07]);s.p.put(geo.cyl(1,9),0xf0d890,x+.05,.99,q,[.075,.04,.075])}
  for(let i=0;i<11;i++)s.p.box(RAIN[(i*3)%7],x+.08,1.47,z-d/2+.16+i*.115,.30,.20,.085,0,0,(i%4===3)*.16);for(let i=0;i<5;i++)cassette(s.p,x+.05,1.36+i*.04,z+d/2-.35,[0x2a2438,0xf4e2b8,0xd8502c,0x3f8a9a,0xffd84a][i],.15*(i%3-1)+PI/2);
  s.p.put(geo.ball(1),0x4a7a5a,x,2.12,z-.7,[.20,.17,.20]);plantlet(s,x,2.2,z-.7);s.p.put(geo.cyl(.8,10),0xc88a4a,x,2.08,z+.2,[.17,.24,.17]);for(let i=0;i<6;i++)feather(s.p,x+.02*(i-3),2.18,z+.2,.42,(i-2.5)*.2,[0x8a5a34,0xf4ead8,0x4a3a30][i%3]);s.p.put(geo.ball(2),0xe0aa3a,x+.05,2.10,z+.95,[.17,.15,.17])}
 // Kasettipöytä ja metsäradio, yllä julisteet
 {const [x,z,w]=mid(D.blocks[4]);s.p.box(0x9a683e,x,.86,z,w,.09,.98);s.p.box(0x7a4c2a,x,.62,z-.08,w-.25,.36,.72);for(let i=0;i<3;i++){s.p.box(0x8e5c34,x-w/3+i*w/3,.62,z+.30,w/3-.10,.28,.03);s.p.put(geo.ball(1),0xd9a83a,x-w/3+i*w/3,.62,z+.34,.035)}for(const e of[-1,1])for(const f of[-1,1])s.p.beam(0x6a3f22,[x+e*(w/2-.12),0,z+f*.38],[x+e*(w/2-.12),.82,z+f*.38],.05);
  set(s,x-.95,.91,z+.05,.08,1.9,k=>{k.p.box(0xc83a34,0,.15,0,.52,.29,.17);k.p.box(0xf0e2c0,0,.255,.088,.48,.055,.006);for(const q of[-1,1]){k.p.put(geo.ring(.16,14),0xd8d0c0,q*.165,.115,.09,.085);k.p.put(geo.disc(14),0x2a2430,q*.165,.115,.088,.082);k.p.put(geo.disc(10),0x5a5264,q*.165,.115,.095,.035)}k.p.box(0x2a2430,0,.12,.09,.12,.085,.01);k.p.tube(0xd8d0c0,[[-.22,.29,0],[-.20,.38,0],[.20,.38,0],[.22,.29,0]],.012);k.p.beam(0xd8d8e0,[.22,.29,-.05],[.36,.58,-.08],.005,1,4);for(const q of[-1,1]){const o=k.move(q*.030,.12,.098,m=>{m.p.put(geo.ring(.3,6),0xf4efe0,0,0,0,.017)});k.tick(t=>o.rotation.z=-t*2.4)}});
  set(s,x+.55,.91,z,-.12,1.7,k=>{k.p.box(0x8a5a34,0,.16,0,.40,.30,.18);k.p.put(geo.cyl(1,16),0x8a5a34,0,.30,0,[.20,.18,.10],PI/2);k.p.sheet(9,7,(u,v)=>[-.16+.19*u,.08+.17*v,.094],(u,v)=>(floor(u*9)+floor(v*7))%2?0xd8b070:0x6a4020);k.g.box(0xffc860,.10,.23,.094,.12,.06,.006);for(const q of[-1,1])k.p.put(geo.cyl(1,10),0xf0e2c0,.10+q*.035,.11,.10,[.024,.02,.024],PI/2);k.p.tube(0x4a9a3a,[[-.15,.40,0],[-.19,.52,0],[-.10,.62,.02]],.012,.005);k.p.put(geo.ball(0),0xd8402c,-.10,.62,.02,.025)});fx.glow(x+.75,1.35,z+.3,0xffc060,.9,.35,4);
  for(let i=0;i<9;i++)cassette(s.p,x+1.25+.20*(i%2),.905+floor(i/2)*.037,z-.12+.22*(i%3===0),[0x2a2438,0xf4e2b8,0xd8502c,0x3f8a9a,0xffd84a][i%5],(r()-.5)*.6);
  poster(s,x-1.35,2.36,BACK+.17,0,.92,1.18,0,.03);poster(s,x-.30,2.44,BACK+.17,0,.88,1.12,2,-.04);poster(s,x+.72,2.32,BACK+.17,0,.92,1.18,4,.02);poster(s,x+1.72,2.46,BACK+.17,0,.86,1.08,3,-.03)}
 // Rannekkeet riippuvat rivissä kahden julisteen välissä
 garland(s,[tx+1.95,3.30,BACK+.35],[R-.2,3.36,BACK+.35],.10,20,(p,i)=>s.c.box(RAIN[i%7],p[0],p[1]-.13-.05*(i%3),p[2],.06,.26+.1*(i%3),.012));
 // Matkarumpu: kalvossa hirvi ja aurinko, reunalla hohtaa
 {const [x,z]=mid(D.blocks[5]);for(const a of[.5,2.6,4.7])s.p.beam(0x6a3f22,[x+cos(a)*.85,0,z+sin(a)*.55],[x+cos(a)*.55,.55,z+sin(a)*.36],.06);s.p.put(geo.cyl(.96,24),0xa8683a,x,.74,z,[.92,.42,.62]);for(let i=0;i<12;i++){const a=i*TAU/12;s.p.beam(0xf0e0c0,[x+cos(a)*.93,.56,z+sin(a)*.63],[x+cos(a+.26)*.90,.92,z+sin(a+.26)*.60],.012,1,4)}
  s.p.sheet(24,9,(u,v)=>{const a=u*TAU;return[x+cos(a)*v*.88,.955,z-sin(a)*v*.59]},(u,v)=>{const a=u*TAU,px=cos(a)*v,py=sin(a)*v;return v>.88?0xd8402c:v>.78?0xf0dcb0:abs(px)<.09&&abs(py)<.32?0x7a2a1a:hypot(abs(px)-.32,py-.30)<.13?0x7a2a1a:hypot(px,py+.52)<.14?0xe8902a:0xf0dcb0});
  const ring=s.move(x,.965,z,k=>k.g.put(geo.ring(.025,30),0x6affe0,0,0,0,[.94,.64,1],PI/2));s.tick(t=>{const q=fr(t*.55);ring.scale.setScalar(1+.28*q);ring.position.y=.965+.35*q;ring.visible=q<.92});fx.glow(x,1.6,z,0x5affd8,1.8,.13,6);
  s.p.beam(0x8a5a34,[x+.2,.99,z+.22],[x+.85,1.08,z+.36],.028);s.c.put(geo.ball(1),0xd8402c,x+.18,1.0,z+.21,[.12,.09,.09]);
  for(let i=0;i<6;i++){const m=s.move(0,0,0,k=>k.g.put(geo.ball(0),[0x6affe0,0xb08aff,0xffe06a][i%3],0,0,0,.035));s.tick(t=>{const q=fr(t*.12+i/6),a=t*.6+i*1.05+q*4;m.position.set(x+cos(a)*(.3+.5*q),1.05+1.7*q,z+sin(a)*(.2+.35*q));m.scale.setScalar(1.3*sin(PI*q))})}}
 // Vuode ja tilkkutäkki
 {const [x,z,w,d]=mid(D.blocks[6]);s.p.box(0x7a4a28,x,.26,z,w+.1,.34,d);for(const e of[-1,1]){s.p.box(0x8e5c34,x,.48+(e<0)*.16,z+e*(d/2+.02),w+.18,.74+(e<0)*.32,.09);for(const f of[-1,1])s.p.put(geo.ball(1),0xc88a4a,x+f*(w/2+.04),.90+(e<0)*.32,z+e*(d/2+.02),.075)}
  s.c.sheet(8,16,(u,v)=>{const a=(u-.5)*2;return[x+a*(w/2+.08),.60-.20*abs(a)**5+.03*sin(v*9+u*5),z+d/2-.06-v*(d-.75)]},(u,v)=>[0xd8502c,0xe8b84a,0x3f8a8a,0xf4e2c0,0x7a4a8a,0x5a9a4a][(floor(u*4)*2+floor(v*8)*3)%6]);s.c.put(geo.ball(2),0xfff4e0,x,.66,z-d/2+.42,[w*.40,.13,.26])}
 // Ikkuna ja valokeila, kattovalo juurakosta, kuusenoksat ja hyllyn yllä unisieppari
 view(s,L+.16,1.98,2.55,PI/2,1.9,1.35);fx.shaft([L+.2,1.9,2.55],[-4.4,1.9],0xffd890,1,true);
 {const l=s.move(1.1,3.45,.7,k=>{k.p.beam(0x5a4030,[0,0,0],[0,.7,0],.02,1,4);for(let i=0;i<6;i++){const a=i*TAU/6;k.p.tube(0x6a4426,[[0,0,0],[cos(a)*.32,-.10,sin(a)*.32],[cos(a+.3)*.60,.05,sin(a+.3)*.60]],.045,.018);k.p.put(geo.cyl(1,7),0xfff2d6,cos(a+.3)*.60,.13,sin(a+.3)*.60,[.03,.13,.03]);k.g.put(geo.ball(0),0xffc84a,cos(a+.3)*.60,.24,sin(a+.3)*.60,[.03,.06,.03])}});s.tick(t=>l.rotation.set(.02*sin(t*.7),t*.05,.02*sin(t*.9)));fx.glow(1.1,3.55,.7,0xffb050,2.6,.35,7)}
 {const c=s.move(L+.55,2.75,-.2,k=>{k.p.put(geo.ring(.06,20),0x8a5a34,0,0,0,.34,0,PI/2);for(let i=0;i<7;i++){const a=i*TAU/7,b=a+TAU*3/7;k.p.beam(0xf4ead8,[0,sin(a)*.33,cos(a)*.33],[0,sin(b)*.33,cos(b)*.33],.007,1,3)}k.g.put(geo.ball(0),0x4fe0c8,0,0,0,.04);for(let i=0;i<3;i++){k.p.beam(0xd8b080,[0,-.32,(i-1)*.2],[0,-.62-.12*(i%2),(i-1)*.2],.007,1,3);k.p.box([0xf4ead8,0xd8502c,0x4ab0a0][i],0,-.80-.12*(i%2),(i-1)*.2,.012,.36,.09)}});s.tick(t=>c.rotation.y=.25*sin(t*.6))}
 // Halkopino takan vieressä ja saappaat oven luona
 for(let j=0;j<4;j++)for(let i=0;i<4-(j>2);i++){const x=tx-tw/2-.32-.0*i,z=fz-.95+i*.30+(j%2)*.1;s.p.put(geo.cyl(1,8),0x7a4c2a,x-.30,.16+j*.27,z,[.14,.72,.14],0,0,PI/2);s.p.put(geo.disc(8),0xe0b070,x+.065,.16+j*.27,z,.135,0,PI/2)}
 for(const e of[0,1]){s.p.put(geo.cyl(.95,8),0x3f6b3a,2.15+e*.26,.24,4.15,[.10,.42,.11]);s.p.put(geo.ball(1),0x3f6b3a,2.15+e*.26,.07,4.28,[.10,.08,.19])}
 mat(s,D,0x7a3a2a,0xc88a4a);
}
export const plantlet=(s,x,y,z,n=9,h=.4)=>{for(let j=0;j<n;j++){const a=j*2.4;s.p.tube(blend(0x3f9a4a,0x9ad85a,(j%3)/2),[[x,y-.05,z],[x+cos(a)*.13,y+h*.5,z+sin(a)*.13],[x+cos(a)*.27,y+h*(.4+.2*(j%3)),z+sin(a)*.27]],.022,.008,4,4)}};

// ---------- Jörön tupa ----------
function joro(s,fx,D){
 const r=seeded(14),L=-9.3,R=9.3;
 shell(s,{left:L,right:R,top:3.6,logs:[0x6e4630,0x7c5038,0x64402a,0x87583c],skirt:0x3a2418,rim:0x1a141c,floor:{n:52,m:13,color:planks([0xa8784a,0x9a6c40,0xb48454],13,8)}});
 // VST-labra: pitkä pöytä, kuvaputkia, johtoja ja lasikuvun alla Emäs Akasha
 {const [x,z,w,d]=mid(D.blocks[0]);s.p.box(0x7a4c2a,x,.86,z,w,.10,d);for(const e of[-1,1])s.p.box(0x5a3620,x+e*(w/2-.10),.41,z,.12,.82,d-.2);s.p.box(0x8a5a34,x,1.62,BACK+.42,w,.07,.55);for(const e of[-1,0,1])s.p.beam(0x5a3620,[x+e*(w/2-.2),.9,BACK+.3],[x+e*(w/2-.2),1.62,BACK+.3],.04);
  const tube=(q,c,k,i)=>{s.p.box(0xcabfa4,q,1.24,z-.28,.78,.62,.60);s.p.box(0x2a2436,q,1.26,z+.03,.64,.46,.03);s.p.box(0xb0a58a,q,.94,z-.2,.5,.06,.5);const n=12,bars=Array.from({length:n},(_,j)=>s.move(q-.27+j*.049,1.06,z+.05,m=>m.g.box(c,0,.5,0,.034,1,.008)));s.tick(t=>bars.forEach((b,j)=>b.scale.y=.04+.32*abs(k?sin(t*2+j*.55)*cos(t*.7+j*.2):sin(t*(1.4+j*.21)+i+j))));fx.glow(q,1.25,z+.3,c,1.5,.32,i)};
  tube(x-1.75,0x6affa0,0,1);tube(x-.85,0xffb347,1,2);
  set(s,x+.35,.91,z+.06,0,1.35,k=>synth[3](k));
  // Kupu: pyörivä tetraedri ja hengittävä hehku
  const ax=x+1.75,az=z+.02;s.p.put(geo.cyl(.9,18),0x5a3420,ax,.98,az,[.42,.14,.42]);s.p.put(geo.ring(.12,20),0xe0b04a,ax,1.06,az,.38,PI/2);for(let i=0;i<8;i++)s.g.put(geo.ball(0),RAIN[i%7],ax+.42*cos(i*TAU/8),.99,az+.42*sin(i*TAU/8),.022);
  const em=s.move(ax,1.42,az,k=>{k.g.put(geo.cyl(.01,4),0xb08aff,0,.02,0,[.22,.38,.22]);k.g.put(geo.cyl(.01,4),0x5affd8,0,-.02,0,[.22,.38,.22],PI);k.p.put(geo.ring(.05,18),0xffe08a,0,0,0,.30,1.2)});s.tick(t=>{em.rotation.set(.3*sin(t*.5),t*.9,0);em.scale.setScalar(1+.08*sin(t*2.2))});for(let i=0;i<6;i++){const a=i*PI/6;s.g.put(geo.ring(.010,20,PI),0x9ae8ff,ax,1.06,az,[.40,.78,.40],0,a)}fx.glow(ax,1.4,az,0x9a7aff,2.2,.5,3);
  for(const [a,b,c] of[[-1.75,-.85,0xff6a8a],[-.85,.1,0xffc24a],[.5,1.5,0x7fe8c0],[-1.6,.9,0x7ab8ff]])s.p.tube(c,[[x+a,.95,z+.45],[x+(a+b)/2,.78,z+d/2+.04],[x+b,.95,z+.42]],.02,.02,5);
  for(let i=0;i<9;i++){const q=x-w/2+.35+i*.5,h=.22+.12*r(),y=1.655;if(i%3===0){s.p.box([0x4a5a78,0x8a3a4a,0x3a6a5a][i/3],q,y+.12,BACK+.42,.42,.24,.36);for(let j=0;j<4;j++)s.g.put(geo.ball(0),RAIN[(i+j)%7],q-.13+j*.085,y+.14,BACK+.61,.017)}else if(i%3===1)bottle(s.p,[0x5a2a4a,0x3a6a4a,0x8a4a2a][i%3],q,y,BACK+.42,.42,.07);else{s.p.put(geo.cyl(.8,8),0xc88a4a,q,y+h/2,BACK+.42,[.10,h,.10]);plantlet(s,q,y+h,BACK+.42,6,.24)}}
  stool(s,x-.6,z+d/2+.55,.50,0x3f7a6a)}
 // Muistojen seinä: sarvikypärä, kultalevy ja puumiekat lappuineen
 {const x=.05,z=BACK+.16;s.p.put(geo.disc(20),0x4a2c1a,x,2.72,z,[.62,.52,1]);s.p.put(geo.dome(14),0x9a9aa8,x,2.58,z+.10,[.36,.44,.24]);s.p.put(geo.ring(.12,18),0xc8963a,x,2.60,z+.10,[.36,.24,.24],PI/2);s.p.box(0xc8963a,x,2.76,z+.30,.07,.34,.05,-.3);for(const e of[-1,1])s.p.tube(0xf0e4c8,[[x+e*.32,2.66,z+.10],[x+e*.62,2.78,z+.12],[x+e*.72,3.14,z+.10]],.10,.018,7);s.g.box(0xffe0a0,x,3.24,z+.22,.34,.03,.05);fx.glow(x,2.9,z+.3,0xffd890,1.9,.3,4);
  award(s,x-1.45,2.45,z,0,.92);award(s,x-2.55,2.30,z,0,.62,0xc8ccd4,0x1a3a3a);
  for(let i=0;i<3;i++){const a=(i-1)*.5,X0=x+1.55,y=2.40;s.p.beam(0xc8925a,[X0-.75*sin(a),y-.62*cos(a),z+.02+.03*i],[X0+.75*sin(a),y+.62*cos(a),z+.02+.03*i],.045,.4,5);s.p.beam(0x8a4a2a,[X0-.38*sin(a)-.17*cos(a),y-.31*cos(a)+.17*sin(a),z+.04+.03*i],[X0-.38*sin(a)+.17*cos(a),y-.31*cos(a)-.17*sin(a),z+.04+.03*i],.035,1,5)}
  paper(s,x+1.18,1.52,z,.44,.30,0xfff6d8,1);paper(s,x+1.86,1.46,z,.44,.30,0xffd0e0,2);
  for(let i=0;i<4;i++){const q=x-.75+i*.5;s.p.box(0x6a4426,q,1.62,z,.36,.44,.05);s.p.box([0xbfe8ff,0xffe0a0,0xd0f0c0,0xffd0e0][i],q,1.62,z+.03,.29,.37,.01);s.p.put(geo.ball(0),0xffd84a,q-.07,1.72,z+.04,.04);s.p.put(geo.ball(1),[0xc8442f,0x3f8a5a,0x7a4aa0,0xe0a030][i],q+.02,1.58,z+.04,[.08,.06,.01])}}
 // Viinitynnyrit telineessä: käsin kirjoitetut etiketit, hanat ja lamput
 {const [x,z,w]=mid(D.blocks[2]);const barrel=(q,y,k,i)=>{const n=9;s.p.sheet(18,n,(u,v)=>{const a=u*TAU,b=k*(.84+.16*sin(PI*v));return[q+cos(a)*b,y+sin(a)*b,z+.78-v*1.5]},(u,v)=>{const j=floor(v*n);return j===1||j===7?0x5a5664:j===4?0x4a4654:blend(0xa86a38,0x4a2a18,.30*((floor(u*18)*5)%3)/2)});s.p.put(geo.disc(18),0xb87a44,q,y,z+.775,k*.84);s.p.put(geo.ring(.06,18),0x5a5664,q,y,z+.78,k*.84);s.p.box(0xfff4d8,q,y+k*.22,z+.79,k*.95,k*.42,.012,0,0,.03*(i-1));for(let j=0;j<3;j++)s.p.box(0x6a3a5a,q-.03*j,y+k*(.34-j*.11),z+.80,k*(.62-.16*j),.018,.006,0,0,.03*(i-1));s.p.put(geo.ball(1),[0xb0304a,0x7a4ab0,0xe0a030,0x3f9a6a,0xd8607a][i%5],q+k*.30,y+k*.12,z+.80,[.07,.07,.01]);s.p.beam(0xd8a83a,[q,y-k*.45,z+.78],[q,y-k*.45,z+1.0],.035);s.p.beam(0xd8a83a,[q,y-k*.45+.10,z+.94],[q,y-k*.45-.08,z+.96],.026)};
  s.p.box(0x4a2c1a,x,.10,z,w,.16,1.3);for(let i=0;i<3;i++)barrel(x-w/2+.86+i*1.60,.92,.78,i);s.p.box(0x4a2c1a,x-.1,1.72,z-.1,w-.9,.10,1.0);for(let i=0;i<2;i++)barrel(x-.85+i*1.6,2.36,.60,i+3);
  for(const q of[-.95,.95]){s.p.put(geo.cyl(.9,9),0x8a5230,x+q*.84,.10,z+1.12,[.16,.2,.16]);s.p.put(geo.disc(9),0x6a1a3a,x+q*.84,.205,z+1.12,.13,-PI/2)}
  for(let i=0;i<4;i++)bottle(s.p,[0x4a1a3a,0x2a4a3a,0x6a3a1a][i%3],x+w/2-.12-(i%2)*.18,1.77,z-.2+i*.17,.44,.07);wallLamp(s,fx,x+w/2-.2,2.95,BACK+.2,0xffb050,3)}
 // Leivinuuni vasemmalla seinällä: arina hehkuu ja pellillinen pullaa jäähtyy
 {const [x,z,w,d]=mid(D.blocks[4]),W=0xf4ecdc;s.p.box((q,y,k)=>blend(W,0xc8b8a0,.18*((floor(y*7)+floor(k*5))%2)),x-.2,1.05,z,w+.4,2.1,d+.2);s.p.box(W,x-.5,2.85,z-.3,w-.6,1.7,1.0);s.p.box(0xc85a3a,x-.2,2.12,z,w+.5,.08,d+.32);s.p.box(0x8a4a32,x-.1,.12,z,w+.6,.22,d+.34);
  const fxx=x+w/2+.01;at(s,fxx,.98,z,PI/2,()=>{s.p.sheet(12,6,(u,v)=>[(u-.5)*1.15,v*(.72-.9*(u-.5)**2),.015],0x1a0c10);for(let i=0;i<11;i++){const a=PI*i/10;s.p.box([0xc85a3a,0xa84630][i%2],.62*cos(a),.12+.60*sin(a),.05,.17,.13,.12,0,0,a+PI/2)}s.p.box(0x5a5262,0,-.05,.18,1.5,.09,.42);for(let i=0;i<5;i++)s.g.put(geo.ball(1),[0xff6a1a,0xffa02a][i%2],-.36+i*.18,.07,.03,[.10,.07,.03])});
  for(let i=0;i<4;i++){const f=s.move(fxx+.03,1.04,z-.3+i*.2,k=>k.g.put(geo.cyl(.03,5),[0xff7a1a,0xffc040][i%2],0,.5,0,[.05,1,.09]));s.tick(t=>f.scale.y=.32*(1+.3*sin(t*9+i*2)))}fx.glow(fxx+.3,1.2,z,0xff8a30,2.6,.55,5);
  s.p.box(0x3a3440,fxx+.20,.985,z+1.0,.55,.03,.7);for(let i=0;i<9;i++)bun(s,fxx+.04+(i%3)*.17,1.0,z+.80+floor(i/3)*.19,.09);
  for(let i=0;i<3;i++){s.p.put(geo.cyl(.9,10),[0xc85a3a,0x3f7a8a,0xe0b040][i],x-.4+.42*i,2.28,z+.75-.2*i,[.14,.26,.14])}for(let i=0;i<4;i++){s.p.beam(0x8a8a98,[fxx+.05,1.9,z-.9+i*.2],[fxx+.05,1.52,z-.9+i*.2],.018);s.p.put(geo.ball(1),[0xc8a04a,0xb0b0bc][i%2],fxx+.05,1.46,z-.9+i*.2,[.03,.09,.07])}}
 // Perheen pöytä: pullavuori, mehukannu ja penkit
 {const [x,z,w,d]=mid(D.blocks[1]);s.p.box(0xb87e48,x,.76,z,w,.09,d);s.c.sheet(26,5,(u,v)=>[x+(u-.5)*(w+.02),.812,z+(v-.5)*d*.46],(u,v)=>v<.2||v>.8?0xfff4e0:floor(u*26)%2?0xc8442f:0xfff4e0);for(const e of[-1,1]){s.p.box(0x8a5a34,x+e*(w/2-.3),.38,z,.12,.72,d-.3);s.p.box(0xa87040,x,.44,z+e*(d/2+.32),w-.3,.08,.34);for(const f of[-1,1])s.p.box(0x7a4c2a,x+f*(w/2-.5),.21,z+e*(d/2+.32),.10,.42,.28)}
  s.p.put(geo.cyl(1.12,18),0xf0e2c0,x-.15,.85,z,[.46,.05,.36]);for(let j=0;j<4;j++)for(let i=0;i<9-j*2;i++){const a=i*TAU/(9-j*2)+j;bun(s,x-.15+cos(a)*(.33-.09*j),.87+j*.10,z+sin(a)*(.25-.07*j),.105)}
  s.p.put(geo.cyl(.8,12),0xf0f0e8,x+.85,1.0,z-.1,[.14,.38,.14]);s.p.put(geo.cyl(1,12),0xd8405a,x+.85,.98,z-.1,[.135,.22,.135]);s.p.tube(0xf0f0e8,[[x+.97,1.12,z-.1],[x+1.10,1.02,z-.1],[x+.98,.90,z-.1]],.022);for(const [a,b] of[[-1.1,.3],[.5,.34],[1.3,.26],[-1.0,-.34],[.3,-.38]]){s.p.put(geo.cyl(1.1,9),[0xc85a3a,0x3f8a9a,0xe0b040][floor(abs(a*7))%3],x+a,.875,z+b,[.07,.12,.07]);s.p.put(geo.disc(9),0xd8405a,x+a,.94,z+b,.068,-PI/2)}candle(s,fx,x+.35,.82,z+.02,.22,6)}
 // Epätikis-nurkka: johtopuhelin, kelanauhuri ja levylaatikot
 {const [x,z,w,d]=mid(D.blocks[3]);s.p.box(0x7a4c2a,x,.72,z,w,.08,d);for(const e of[-1,1])for(const f of[-1,1])s.p.beam(0x5a3620,[x+e*(w/2-.08),0,z+f*(d/2-.08)],[x+e*(w/2-.1),.7,z+f*(d/2-.1)],.045);
  s.p.box(0x6a3a22,x-.38,.86,z+.18,.40,.18,.34,-.1);s.p.put(geo.disc(12),0xf0e2c0,x-.38,.965,z+.20,.11,-PI/2);s.p.tube(0x5a2e1a,[[x-.60,.98,z+.14],[x-.50,1.06,z+.14],[x-.26,1.06,z+.14],[x-.16,.98,z+.14]],.045);s.p.tube(0x3a2018,Array.from({length:14},(_,i)=>[x-.14+.04*cos(i*2)+.02*i,.90-.05*i,z+.30+.04*sin(i*2)]),.012,.012,4,26);
  s.p.box(0xc8b89a,x+.34,1.02,z-.12,.66,.50,.32);for(const e of[-1,1]){const o=s.move(x+.34+e*.16,1.12,z+.05,k=>{k.p.put(geo.disc(16),0x5a3a2a,0,0,0,.13);k.p.put(geo.ring(.08,16),0xd8d0c0,0,0,.004,.13);for(let i=0;i<3;i++)k.p.box(0xd8d0c0,.05*cos(i*2.09),.05*sin(i*2.09),.008,.09,.02,.004,0,0,i*2.09)});s.tick(t=>o.rotation.z=-t*1.8)}s.g.box(0xffc860,x+.34,.88,z+.05,.30,.05,.01);
  for(let c=0;c<2;c++){const q=x-.35+c*.85,k=z+d/2+.52;crate(s.p,q,0,k,.72,.42,.52,0xb8803e);for(let i=0;i<10;i++)s.p.box(blend(RAIN[(i*3+c)%7],0x3a2a3a,.25),q-.28+i*.062,.40,k,.04,.42,.42,0,0,.06)}
  award(s,8.0,2.35,BACK+.16,0,.01)}
 // Kudottu ryijymatto, kuivuvat yrtit, ikkuna ja lasten leikit
 rug(s,-1.0,.95,3.7,2.35,[0x2f5a4a,0xe0b04a,0x8a2f3a,0xf0dcb8,0x3f7a8a,0xc85a3a],10);
 for(let i=0;i<9;i++){const x=-7+i*1.75,z=-1.8,b=s.move(x,3.55,z,k=>{for(let j=0;j<7;j++){const a=(j-3)*.16;k.p.beam([0x7aa04a,0xb0884a,0x5a8a5a][i%3],[0,0,0],[sin(a)*.4,-.55-.1*(j%2),.10*cos(j)],.018,.5,4);k.p.put(geo.ball(0),[0xb08ae0,0xffd84a,0xe07a9a,0xf0e0c0][(i+j)%4],sin(a)*.42,-.60-.1*(j%2),.10*cos(j),.05)}k.p.put(geo.ball(0),0xd8b080,0,-.05,0,.05)});s.tick(t=>b.rotation.z=.04*sin(t*.8+i))}s.p.beam(0x5a3a22,[-8.6,3.62,-1.8],[8.6,3.62,-1.8],.07,1,7);
 view(s,L+.16,2.0,3.0,PI/2,1.9,1.35);fx.shaft([L+.2,1.9,3.0],[-6.6,2.7],0xffe0a0,1,true);
 {const x=2.35,z=2.6;for(let i=0;i<7;i++)s.p.box([0xd8402c,0x3f8ac8,0xffd84a,0x5aa04a][i%4],x+.27*(i%3)-.2,.12+floor(i/3)*.22,z+.12*(i%2),.21,.21,.21,0,i*.4);s.p.beam(0xc8925a,[x-1.1,.06,z+.7],[x-.1,.06,z+.95],.05,.4,5);s.p.beam(0x8a4a2a,[x-.98,.07,z+.55],[x-.88,.07,z+.92],.035,1,5);s.p.box(0xe07a3a,x+1.1,.22,z+.2,.5,.2,.26,0,.5);for(const e of[-1,1])for(const f of[-1,1])s.p.put(geo.cyl(1,9),0x2a2438,x+1.1+e*.17+f*.06,.10,z+.2+f*.13-e*.08,[.09,.05,.09],PI/2,.5)}
 mat(s,D,0x2f5a4a,0xe0b04a);
}
const bun=(s,x,y,z,r)=>{s.p.put(geo.ball(1),0xd08a3e,x,y+r*.55,z,[r,r*.68,r]);s.p.put(geo.ball(0),0xfff6e0,x+r*.2,y+r*1.12,z,[r*.34,r*.14,r*.3])};

// ---------- Laitekauppa ----------
function shop(s,fx,D){
 const r=seeded(40),L=-9.3,R=9.3;
 shell(s,{left:L,right:R,top:3.6,rim:0x1a1830,skirt:0xff8a3a,wall:(u,v,x,y)=>v<.30?0x1f5a68:v<.335?0xffb84a:v<.37?0xff6a4a:(floor(u*36)+floor(v*12))%2?0x2a7a84:0x2d808a,floor:{n:38,m:20,color:(u,v)=>(floor(u*19)+floor(v*10))%2?0x3a3050:0xd8c8b0}});
 // Neonnimi ja johtoseinä kassan takana
 letters(s.g,'URHO',k=>blend(0xff5fa8,0xffd84a,k),0,2.86,BACK+.14,.13,.07);fx.glow(0,2.8,BACK+.7,0xff7aa0,4.6,.34,1);
 s.p.box(0xc89a5e,0,1.72,BACK+.06,5.6,1.35,.07);for(let i=0;i<15;i++){const x=-2.55+i*.365,c=RAIN[(i*3)%7],l=.45+.35*r();s.p.box(0x8a8a98,x,2.26,BACK+.16,.03,.05,.16);s.p.tube(c,[[x-.06,2.24,BACK+.2],[x-.09,2.24-l,BACK+.2],[x,2.16-l,BACK+.2],[x+.09,2.24-l,BACK+.2],[x+.06,2.24,BACK+.2]],.022,.022,5,12)}
 // Lasitiski: vitriinissä hehkuvia pedaaleja, päällä kassakone ja juotosnurkka
 {const [x,z,w,d]=mid(D.blocks[0]);s.p.box(0x4a3428,x,.18,z,w,.36,d);s.p.box(0x1a2438,x,.60,z-.1,w-.1,.52,d-.3);s.p.box(0xe0a050,x,1.02,z,w+.14,.10,d+.12);for(let i=0;i<=5;i++)s.p.box(0xd8d0c0,x-w/2+i*w/5,.68,z+d/2-.02,.05,.62,.05);s.g.box(0x9ae8ff,x,.945,z+d/2-.08,w-.2,.03,.03);
  for(let i=0;i<10;i++){const q=x-w/2+.35+i*(w-.7)/9,c=[0xff8a3a,0x4ab8a0,0xb86ae0,0xffd84a,0xff6a8a][i%5];s.p.box(c,q,.46,z+d/2-.18,.30,.12,.24,.2);s.g.put(geo.ball(0),i%2?0x7dff6a:0xff5f6a,q,.55,z+d/2-.18,.022);for(const e of[-1,1])s.p.put(geo.cyl(.8,7),0xfff4e0,q+e*.07,.54,z+d/2-.10,[.03,.05,.03])}fx.glow(x,.6,z+d/2+.1,0x7ae0ff,3.6,.22,2);
  at(s,x+1.65,1.07,z-.05,-.15,()=>{s.p.box(0x7a3aa0,0,.14,0,.62,.28,.46);s.p.box(0x9a5ac0,0,.34,-.08,.56,.22,.30,-.4);s.g.box(0x7dff6a,0,.42,.07,.36,.10,.02,-.4);for(let i=0;i<9;i++)s.p.box(0xfff0d0,-.16+(i%3)*.16,.29,.10+floor(i/3)*.07,.10,.03,.05)});
  const q=x-1.55;s.p.box(0x3a5a4a,q,1.09,z,.85,.03,.55);s.p.box(0x2a8a5a,q+.05,1.12,z+.02,.42,.03,.30);for(let i=0;i<10;i++)s.p.box(RAIN[i%7],q-.10+(i%5)*.075,1.15,z-.05+floor(i/5)*.13,.05,.04,.04);s.p.beam(0xff8a3a,[q+.52,1.30,z+.12],[q+.30,1.18,z+.06],.03);s.p.beam(0xd0d0d8,[q+.30,1.18,z+.06],[q+.20,1.13,z+.04],.012);s.g.put(geo.ball(0),0xffc040,q+.19,1.13,z+.04,.025);fx.smoke(q+.19,1.16,z+.04,0xd8e8ff,.55);
  s.p.tube(0x5a5a68,[[q-.42,1.1,z-.2],[q-.40,1.55,z-.25],[q-.1,1.72,z-.1]],.022);s.p.put(geo.cyl(.45,10),0xff6a4a,q-.05,1.66,z-.06,[.15,.16,.15],.4);fx.glow(q,1.4,z,0xffd890,1.1,.4,3)}
 // Syntikkaseinä: kolme tasoa ja räkki, kaikki vilkkuu
 {const [x,z,w]=mid(D.blocks[1]);for(let j=0;j<2;j++){s.p.box(0x2a2440,x-.55,.72+j*.62,z-.10-j*.35,w-1.2,.06,.60);s.p.box(0xff8a3a,x-.55,.70+j*.62,z+.20-j*.35,w-1.2,.05,.03)}for(const e of[-1,1])s.p.beam(0x5a5270,[x-.55+e*1.55,0,z+.12],[x-.55+e*1.55,1.42,z-.60],.045);
  set(s,x-1.35,.76,z-.08,0,1.35,k=>synth[1](k));set(s,x+.18,.76,z-.08,0,1.35,k=>synth[2](k));set(s,x-1.30,1.38,z-.45,0,1.25,k=>synth[0](k));set(s,x+.95,0,z-.40,0,.01,k=>k.p.box(0,0,0,0,1,1,1));
  set(s,x+1.75,0,z-.15,-.05,1.45,k=>effects[2](k));s.p.box(0x8a5230,x-.55,2.18,BACK+.32,w-1.0,.07,.62);for(const [q,i] of[[-1.9,1],[-1.2,1],[-.3,2],[.5,2]])set(s,x+q,2.21,BACK+.36,0,1.5,k=>monitor[i](k,1));set(s,x+1.25,2.21,BACK+.34,0,.01,k=>k.p.box(0,0,0,0,1,1,1))}
 // DJ-nurkka: levysoittimet, kontrolleri ja kuulokeseinä
 {const [x,z,w]=mid(D.blocks[2]);s.p.box(0x2a2036,x,.42,z+.1,w-.2,.84,1.0);for(let i=0;i<8;i++)s.g.box(RAIN[i%7],x-w/2+.35+i*(w-.7)/7,.42,z+.61,.09,.62,.015);s.p.box(0xe8dcc8,x,.87,z+.1,w,.07,1.12);set(s,x-.95,.91,z+.1,0,1.55,k=>extras.decks(k));set(s,x+1.15,.91,z+.1,0,1.6,k=>extras.ctrl(k));
  s.p.box(0xc89a5e,x,2.10,BACK+.06,w-.3,1.30,.07);for(let i=0;i<8;i++){const q=x-w/2+.62+(i%4)*1.12,y=2.42-floor(i/4)*.62;s.p.box(0x8a8a98,q,y+.08,BACK+.14,.05,.05,.14);set(s,q,y-.12,BACK+.22,0,1.55,k=>{const c=RAIN[i%7];k.p.tube(0x2a2436,Array.from({length:9},(_,j)=>[.10*cos(PI*j/8),.12*sin(PI*j/8),0]),.014,.014,6,14);for(const e of[-1,1]){k.p.put(geo.cyl(.9,10),c,e*.10,-.02,0,[.05,.035,.05],0,0,PI/2);k.p.put(geo.disc(10),0x2a2436,e*.12,-.02,0,.034,0,e*PI/2)}})}fx.glow(x,.5,z+1,0xb06aff,3.8,.22,5)}
 // Bilenurkka: kaiutinpinot, savukone, valotanko ja peilipallo
 {const [x,z]=mid(D.blocks[3]);set(s,x-.55,0,z-.62,PI/2-.35,1.25,k=>extras.pa(k));set(s,x-.55,0,z+.60,PI/2-.1,1.25,k=>extras.pa(k));set(s,x+.72,0,z+.70,PI/2,1.4,k=>extras.smoke(k));
  s.p.beam(0x8a8a98,[x+.5,0,z-.55],[x+.5,2.7,z-.55],.035);s.p.beam(0x8a8a98,[x+.5,2.65,z-1.1],[x+.5,2.65,z+.9],.035);for(let i=0;i<4;i++){const q=z-1.0+i*.6,c=RAIN[(i*2)%7];s.p.put(geo.cyl(.8,10),0x2a2436,x+.5,2.48,q,[.12,.22,.12],0,0,-.5);s.g.put(geo.ball(1),c,x+.56,2.38,q,.09);fx.glow(x+.6,2.35,q,c,1.0,.45,i)}
  const b=s.move(x+.1,3.15,z+1.6,k=>{k.p.sheet(14,9,(u,v)=>{const a=u*TAU,q=(v-.5)*PI;return[cos(q)*cos(a)*.36,sin(q)*.36,cos(q)*sin(a)*.36]},(u,v)=>[0xe8f0ff,0xa8b8d8,0xffd0f0,0xc0ffe8][(floor(u*14)*3+floor(v*9)*2)%4]);k.p.beam(0x2a2030,[0,.3,0],[0,1,0],.015)});s.tick(t=>b.rotation.y=t*.7)}
 // Studiotarvikkeet: tuoli, mikki, painokehikko ja nauhuri pöydällä
 {const [x,z,w,d]=mid(D.blocks[4]);s.p.box(0x3f8a8a,x,.02,z,w+.5,.04,d+.5);at(s,x-.55,0,z+.1,-.6,()=>{for(let i=0;i<5;i++){const a=i*TAU/5;s.p.beam(0x2a2436,[0,.12,0],[cos(a)*.34,.05,sin(a)*.34],.03);s.p.put(geo.ball(0),0x1a1424,cos(a)*.34,.05,sin(a)*.34,.05)}s.p.beam(0x8a8a98,[0,.1,0],[0,.5,0],.04);s.c.put(geo.ball(2),0xff6a4a,0,.56,0,[.36,.10,.34]);s.c.put(geo.ball(2),0xff6a4a,0,1.05,-.30,[.33,.38,.09]);s.p.beam(0x2a2436,[0,.55,-.28],[0,.9,-.34],.03)});
  set(s,x+.72,0,z-.35,-.3,1.35,k=>extras.press(k));s.p.box(0xb87e48,x+.65,.62,z+.62,1.15,.07,.62);for(const e of[-1,1])s.p.box(0x8a5a34,x+.65+e*.5,.3,z+.62,.07,.6,.5);set(s,x+.4,.66,z+.62,.1,1.6,k=>extras.rec(k));s.p.beam(0x8a8a98,[x+1.0,.66,z+.6],[x+1.0,1.15,z+.6],.018);s.p.put(geo.ball(1),0xc8c8d4,x+1.0,1.24,z+.6,[.07,.10,.07]);s.p.put(geo.ring(.08,14),0x2a2436,x+1.0,1.24,z+.6,.12)}
 // Paitarekki
 {const [x,z,w]=mid(D.blocks[5]);for(const e of[-1,1]){s.p.beam(0xb8b8c8,[x+e*w/2,0,z],[x+e*w/2,1.55,z],.03);s.p.beam(0xb8b8c8,[x+e*w/2,.04,z-.3],[x+e*w/2,.04,z+.3],.03)}s.p.beam(0xb8b8c8,[x-w/2,1.55,z],[x+w/2,1.55,z],.03);
  for(let i=0;i<8;i++){const c=[0x2a2050,0xff6a4a,0xffd84a,0x2f8a8a,0xf4e8d0,0x8a4ab0,0x5aa04a,0xe85a8a][i],q=x-w/2+.2+i*(w-.4)/7;s.c.box(c,q,1.12,z,.07,.66,.52);s.c.box(c,q,1.32,z,.065,.22,.86);s.p.beam(0x8a8a98,[q,1.46,z],[q,1.56,z],.012,1,4)}
  const X0=x+w/2+.06;at(s,X0,1.12,z,PI/2,()=>{s.c.box(0x2a2050,0,0,0,.56,.68,.04);s.c.box(0x2a2050,0,.20,0,.90,.24,.04);s.p.sheet(10,10,(u,v)=>[(u-.5)*.36,(v-.5)*.36,.03],(u,v)=>[0x2a2050,0xd8402c,0xfff4e0,0xfff4e0,0xfff4e0][MOTIF[0](u,v)])})}
 // Julisteet ja modulaarikaappi vasemmalla seinällä, laatikot
 poster(s,L+.05,2.35,-2.4,PI/2,1.0,1.3,5);poster(s,L+.05,2.40,3.6,PI/2,.95,1.25,1);
 {const x=5.9,z=3.7;crate(s.p,-4.9,0,3.85,.8,.5,.6);for(let i=0;i<11;i++)s.p.tube(RAIN[i%7],[[-5.2+i*.06,.5,3.7],[-5.1+i*.05,.72,3.85],[-4.9+i*.04,.48,4.0]],.018,.018,4,6);plant(s,8.75,3.9,1,1.7)}
 garland(s,[L+.2,3.45,1.5],[2.6,3.5,BACK+.3],.35,22,(p,i)=>s.g.put(geo.ball(1),RAIN[i%7],p[0],p[1]-.07,p[2],.06));
 mat(s,D,0xff8a3a,0x2a2440);
}

// ---------- Levy-yhtiö ----------
function label(s,fx,D){
 const r=seeded(33),L=-9.3,R=9.3;
 shell(s,{left:L,right:R,top:3.6,rim:0x1c1428,skirt:0xd8a04a,wall:(u,v)=>v<.32?(floor(u*88)%2?0x7a4a2a:0x6a3e24):v<.35?0xd8a04a:floor(u*22)%2?0x6a2f5a:0x632b54,floor:{n:44,m:18,color:(u,v)=>{const a=floor(u*22),b=floor(v*9);return(a+b)%2?0x5a4258:0x6e5268}}});
 rug(s,-.1,1.2,4.3,2.5,[0xd8a04a,0x8a2f5a,0xe8c890,0x3a6a7a,0xc85a4a],8);
 // Jättilevy vastaanoton takana: pyörii hitaasti, etiketissä kuusi
 {const x=0,y=2.36,z=BACK+.24,o=s.move(x,y,z,k=>{k.p.sheet(40,10,(u,v)=>{const a=u*TAU;return[cos(a)*v*1.12,sin(a)*v*1.12,0]},(u,v)=>v>.36?(floor(v*20)%2?0x1c1726:floor(u*40)%10<2?0x4a4460:0x2a2438):v>.33?0xffd84a:0xff6a4a);for(let j=0;j<3;j++)k.p.put(geo.cyl(.02,3),0xfff0d0,0,.14-.13*j,.02,[.09+.035*j,.13,.02]);k.p.put(geo.ball(0),0x1a1424,0,0,.02,.04)});s.tick(t=>o.rotation.z=-t*.55);s.g.put(geo.ring(.02,40),0xff7ab8,x,y,z-.02,1.20);fx.glow(x,y,z+.3,0xff6aa0,3.9,.30,1)}
 // Vastaanottotiski: kaareva, puurimoitettu
 {const [x,z,w,d]=mid(D.blocks[0]);const P=(u,q)=>[x+(u-.5)*w,z+d/2+q-.30*(2*u-1)**2];for(let i=0;i<22;i++){const u=(i+.5)/22,[a,b]=P(u,0);s.p.box(i%2?0xc88a4a:0xa86a38,a,.50,b-.05,w/22+.01,1.0,.12)}s.p.sheet(22,1,(u,v)=>{const [a,b]=P(u,.10-v*.85);return[a,1.05,b]},0xf0dcb8);s.p.sheet(22,1,(u,v)=>{const [a,b]=P(u,.10);return[a,.97+.08*v,b]},0xd8a04a);s.g.box(0xffb84a,x,.08,z+d/2-.02,w*.7,.03,.03);
  at(s,x-1.35,1.06,z+.1,.2,()=>{s.p.box(0xd8402c,0,.06,0,.36,.12,.32,-.1);s.p.put(geo.disc(10),0xfff4e0,0,.125,.02,.08,-PI/2);s.p.tube(0xb0302a,[[-.20,.16,-.02],[-.12,.23,-.02],[.12,.23,-.02],[.20,.16,-.02]],.04)});s.p.put(geo.cyl(.8,10),0x3f8a8a,x+1.45,1.20,z+.05,[.12,.28,.12]);plantlet(s,x+1.45,1.36,z+.05,8,.4);for(let i=0;i<5;i++)s.p.put(geo.ball(1),[0xff7ab8,0xffd84a,0xffffff][i%3],x+1.45+.2*cos(i*1.3),1.68+.07*(i%2),z+.05+.2*sin(i*1.3),.075);
  s.p.box(0x2a2436,x+.35,1.34,z-.12,.72,.46,.06,0,-.1);s.g.box(0x8ae8ff,x+.35,1.34,z-.16,.64,.38,.01);s.p.box(0x2a2436,x+.35,1.08,z-.12,.26,.05,.2);for(let i=0;i<4;i++)s.p.box([0xfff6d8,0xbfe8ff,0xffd0e0][i%3],x-.55+.03*i,1.065+.02*i,z+.12,.34,.02,.44,0,.1*i)}
 // Demolaatikko: jalallinen postilaatikko ja kasettivyöry
 {const [x,z,w]=mid(D.blocks[1]);s.p.box(0xb0302a,x,.95,z-.1,1.15,1.1,.75);s.p.put(geo.cyl(1,20),0xb0302a,x,1.50,z-.1,[.575,.75,.575],PI/2);s.p.put(geo.cyl(1,20),0x8a2420,x,1.50,z-.1,[.585,.68,.585],PI/2);s.p.box(0x1a1020,x,1.38,z+.29,.80,.15,.03);s.p.box(0xffd84a,x,1.50,z+.30,.90,.05,.05);s.p.box(0xfff4d8,x,.95,z+.285,.60,.40,.02);for(let i=0;i<3;i++)s.p.box(0x5a4a6a,x,1.06-.10*i,z+.30,.42-.09*i,.03,.01);for(const e of[-1,1])s.p.box(0x5a1a1a,x+e*.45,.20,z-.1,.12,.42,.55);
  for(let i=0;i<34;i++){const a=r()*PI,q=.25+.75*r();cassette(s.p,x+cos(a)*q*1.15,.01+.16*(1-q)*r()*2,z+.42+sin(a)*q*.7,[0x2a2438,0xf4e2b8,0xff6a4a,0x3f8a9a,0xffd84a,0x8a62f0][floor(r()*6)],r()*3)}for(let i=0;i<4;i++)cassette(s.p,x-.24+i*.16,1.36+.03*(i%2),z+.34,RAIN[i+1],PI/2-.3+.2*i);
  const f=s.move(x+.66,1.35,z-.1,k=>{k.p.beam(0xd8d0c0,[0,0,0],[0,.55,0],.025);k.p.box(0xffd84a,0,.46,.12,.03,.20,.28)});s.tick(t=>f.rotation.x=.12*sin(t*1.7))}
 // Kassakaappi
 {const [x,z]=mid(D.blocks[2]);s.p.box(0x2f6a4a,x,.78,z,1.45,1.5,1.0);s.p.box(0x3f8a5e,x,.80,z+.51,1.22,1.26,.05);const o=s.move(x+.05,.88,z+.60,k=>{k.p.put(geo.ring(.12,18),0xe8b83a,0,0,0,.24);for(let i=0;i<4;i++)k.p.beam(0xe8b83a,[0,0,0],[.30*cos(i*PI/2),.30*sin(i*PI/2),0],.025);k.p.put(geo.ball(1),0xfff0b0,0,0,.02,.07)});s.tick(t=>o.rotation.z=1.2*sin(t*.4));for(const e of[-1,1])for(const f of[-1,1])s.p.put(geo.ball(0),0xe8b83a,x+e*.53,.80+f*.55,z+.54,.04);for(const e of[-1,1])s.p.box(0x1f4a34,x+e*.55,.04,z,.2,.08,.8);
  s.p.put(geo.ball(2),0xff9ac0,x-.2,1.72,z,[.30,.22,.21]);for(const e of[-1,1])s.p.put(geo.cyl(.1,4),0xe87aa8,x-.2+.18,1.90,z+e*.10,[.05,.10,.05]);s.p.put(geo.cyl(1,8),0xe87aa8,x+.11,1.70,z,[.07,.07,.07],0,0,PI/2);s.p.box(0x5a2038,x-.2,1.935,z,.13,.01,.03);for(const e of[-1,1])for(const f of[-1,1])s.p.put(geo.cyl(1,6),0xe87aa8,x-.2+e*.15,1.56,z+f*.1,[.045,.10,.045])} // säästöpossu
 // Levypaino: mäntä iskee, väriä vaihtava levy ja hihna
 {const [x,z,w,d]=mid(D.blocks[3]);s.p.box(0x3a4a68,x,.35,z,w,.70,d-.3);s.p.box(0xffb84a,x,.72,z,w+.05,.06,d-.2);for(let i=0;i<9;i++)s.p.box(i%2?0x1a1828:0xffc83a,x-w/2+.22+i*.43,.14,z+d/2-.13,.43,.14,.03);const hx=x-.75;for(const e of[-1,1])for(const f of[-1,1])s.p.beam(0xb8bcc8,[hx+e*.68,.7,z+f*.55],[hx+e*.68,2.35,z+f*.55],.055,1,8);s.p.box(0xd8503a,hx,2.45,z,1.75,.36,1.45);s.p.box(0xffd84a,hx,2.45,z+.735,1.2,.10,.02);s.p.put(geo.cyl(1,20),0x5a6078,hx,.80,z,[.62,.12,.62]);
  const head=s.move(hx,1.6,z,k=>{k.p.put(geo.cyl(1,20),0x8a90a8,0,0,0,[.62,.18,.62]);k.p.put(geo.cyl(1,12),0xd0d4e0,0,.5,0,[.17,.9,.17])}),disc=[0,1,2,3].map(i=>s.move(hx,.88,z,k=>{k.p.put(geo.cyl(1,22),[0xff5fa8,0x4fe0c8,0xffd84a,0x8a62f0][i],0,0,0,[.52,.035,.52]);k.p.put(geo.cyl(1,14),0xfff4e0,0,.02,0,[.17,.02,.17])}));
  s.tick(t=>{const q=t*.55,k=fr(q),n=floor(q)%4;head.position.y=1.62-.56*max(0,sin(k*PI*2))**.6;disc.forEach((o,i)=>{const now=i===n,old=i===(n+3)%4;o.visible=now||old&&k<.5;const u=old?k/.5:0;o.position.x=hx+2.35*u;o.position.y=.88+(old?.05:0)})});fx.smoke(hx+.5,1.0,z+.5,0xe8f0ff,.6);
  s.p.box(0x2a2436,x+1.05,.79,z,1.75,.05,.80);for(let i=0;i<6;i++)s.p.beam(0x8a90a8,[x+.35+i*.28,.80,z-.42],[x+.35+i*.28,.80,z+.42],.045,1,7);for(let i=0;i<14;i++)vinyl(s,x+w/2-.34,.84+i*.035,z+.02*(i%3),.42,0);for(let i=0;i<5;i++)s.p.put(geo.cyl(1,14),RAIN[(i*2)%7],x+w/2-.34,1.345+.001*i,z,[.14-.02*i,.012,.14-.02*i]);
  s.g.put(geo.ball(1),0xff5f6a,hx-.7,2.70,z+.5,.07);s.g.put(geo.ball(1),0x7dff6a,hx-.45,2.70,z+.5,.07);s.p.tube(0x6a7088,[[hx,2.6,z-.5],[hx,3.1,z-.5],[L+.3,3.2,z-.5]],.10)}
 // Legendojen seinä: muotokuvat varjokuvina, kultalevyt ja palkintokäpy
 {const y=2.42;for(let i=0;i<5;i++){const x=3.35+i*1.22;if(i%2)award(s,x,y+.12,BACK+.05,0,.86,[0xe8b83a,0xc8ccd4][(i>>1)%2]);else{const c=[0x3a6a8a,0x8a4a6a,0x4a7a4a][i/2];frame(s,x,y+.08,BACK+.08,.86,1.08,0xd8a04a);s.p.box(c,x,y+.08,BACK+.06,.86,1.08,.03);s.p.put(geo.ball(1),0x241c30,x,y+.18,BACK+.09,[.19,.23,.02]);s.p.put(geo.ball(1),0x241c30,x,y-.28,BACK+.09,[.34,.20,.02]);if(i===0)for(const e of[-1,1])s.p.tube(0x241c30,[[x+e*.12,y+.36,BACK+.09],[x+e*.3,y+.48,BACK+.09],[x+e*.32,y+.60,BACK+.09]],.03,.01);if(i===2)s.p.put(geo.cyl(.1,8),0x241c30,x,y+.46,BACK+.09,[.17,.26,.02]);if(i===4)for(let j=0;j<5;j++)s.p.beam(0x241c30,[x+(j-2)*.05,y+.36,BACK+.09],[x+(j-2)*.10,y+.56,BACK+.09],.03,.3,4)}}
  s.p.box(0x7a4a2a,5.8,1.36,BACK+.26,4.6,.07,.46);for(let i=0;i<4;i++){const x=4.2+i*1.05;s.p.put(geo.cyl(.8,10),0x3a2a3a,x,1.46,BACK+.28,[.14,.12,.14]);if(i%2)s.p.put(geo.ball(1),0xe8b83a,x,1.66,BACK+.28,[.11,.17,.11]);else{s.p.put(geo.cyl(1.7,10),0xe8b83a,x,1.68,BACK+.28,[.09,.22,.09]);for(const e of[-1,1])s.p.put(geo.ring(.18,10),0xe8b83a,x+e*.17,1.70,BACK+.28,.07)}}for(const x of[3.6,5.8,8.0]){s.p.beam(0x3a2a20,[x,3.42,BACK+.1],[x,3.42,BACK+.6],.02);s.p.put(geo.cyl(.5,10),0xd8a04a,x,3.36,BACK+.6,[.12,.14,.12]);fx.glow(x,3.1,BACK+.4,0xffd890,1.8,.30,x)}}
 // Maapallo: neuloja ja lankoja maasta toiseen
 {const [x,z]=mid(D.blocks[4]);for(let i=0;i<3;i++){const a=i*TAU/3;s.p.beam(0x6a3e24,[x+cos(a)*.5,0,z+sin(a)*.5],[x,.62,z],.05)}s.p.put(geo.ring(.045,24),0xd8a04a,x,1.22,z,.76,0,.5,.4);const land=(u,v)=>sin(u*13+2*sin(v*7))*cos(v*9+u*5)>.12;const g=s.move(x,1.22,z,k=>{k.p.sheet(26,16,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[cos(b)*cos(a)*.64,sin(b)*.64,-cos(b)*sin(a)*.64]},(u,v)=>v<.08||v>.92?0xf4f8ff:land(u,v)?[0x6ab84a,0xe0b84a,0x4a9a5a][floor(u*5+v*3)%3]:0x2f7ac0);for(let i=0;i<9;i++){const a=i*2.3,b=.9*sin(i*1.7),q=.66;const P=[cos(b)*cos(a)*q,sin(b)*q,cos(b)*sin(a)*q];k.g.put(geo.ball(0),RAIN[i%7],...P,.045)}});g.rotation.z=.35;s.tick(t=>g.rotation.y=t*.35)}
 // Kokoelmalaarit
 {const [x,z,w,d]=mid(D.blocks[5]);for(const e of[-1,1]){const q=x+e*w/4;s.p.box(0xa86a38,q,.46,z,w/2-.06,.10,d);for(const f of[-1,1]){s.p.box(0xb87a44,q,.66,z+f*d/2,w/2-.06,.38,.06);s.p.box(0xb87a44,q+f*(w/4-.05),.66,z,.06,.38,d)}for(let i=0;i<11;i++)s.p.box(blend(RAIN[(i*4+(e>0?2:0))%7],0x2a1a30,.15*(i%3)),q,.78+.02*(i%2),z-d/2+.12+i*(d-.24)/10,w/2-.2,.52,.028,-.16)}for(const e of[-1,1])for(const f of[-1,1])s.p.beam(0x5a3620,[x+e*(w/2-.1),0,z+f*(d/2-.1)],[x+e*(w/2-.1),.45,z+f*(d/2-.1)],.045)}
 poster(s,L+.05,2.4,-2.9,PI/2,1.0,1.3,2);poster(s,L+.05,2.4,3.5,PI/2,1.05,1.35,4);award(s,L+.05,2.45,2.1,PI/2,.8);plant(s,8.7,-4.2,0,1.9);plant(s,-8.7,3.9,1,1.6);
 mat(s,D,0x8a2f5a,0xd8a04a);
}

// ---------- Varasto ----------
function job(s,fx,D){
 const r=seeded(52),L=-10.2,R=10.2,BOX=[0xc89a5e,0xb8864c,0xd8b078,0xa8743e];
 shell(s,{left:L,right:R,top:4.0,rim:0x1a1e28,skirt:0xffb83a,wall:(u,v)=>v<.26?0x4a5a6a:v<.29?0xffb83a:floor(u*82)%2?0x7a8e9e:0x70849a,floor:{n:51,m:24,color:(u,v)=>{const x=lerp(L,R,u),z=lerp(BACK,FRONT,v);return abs(z+1.95)<.10||abs(z-2.45)<.10?0xffc83a:abs(x-2.9)<.10&&z>-1.95&&z<2.45?0xffc83a:blend(0x8a929a,0x6a727c,.5*(((floor(u*51)*7+floor(v*24)*5)%5)/5))}}});
 const pack=(k,x,y,z,w,h,d,i)=>{const c=BOX[i%4];k.box(c,x,y+h/2,z,w,h,d);k.box(0xe8d8b0,x,y+h/2,z,w*.16,h+.01,d+.01);if(i%3===0){k.put(geo.dome(8),0xd8402c,x+w*.27,y+h*.52,z+d/2+.005,[w*.14,h*.20,.02]);k.box(0xf4ead4,x+w*.27,y+h*.42,z+d/2+.01,w*.08,h*.2,.02)}else if(i%3===1)for(let j=0;j<3;j++)k.box(0x4a3a30,x+w*.27,y+h*(.3+j*.13),z+d/2+.01,w*.26,h*.05,.01);else k.box([0x4fb0d8,0xff7a5a,0x7ac85a][i%3],x+w*.27,y+h*.5,z+d/2+.01,w*.26,h*.34,.01)};
 const pallet=(k,x,y,z,w=1.3,d=1.0)=>{for(const e of[-1,0,1])k.box(0x8a5a34,x+e*w*.44,y+.07,z,.10,.12,d);for(let i=0;i<5;i++)k.box(0xb8804a,x,y+.15,z-d/2+.10+i*(d-.2)/4,w,.035,d*.15)};
 // Kuormalavahylly: siniset tolpat, oranssit palkit, neljä väliä ja kolme kerrosta
 {const [x,z,w]=mid(D.blocks[0]),n=4,q=w/n;for(let i=0;i<=n;i++){const X0=x-w/2+i*q;for(const e of[-.52,.52])s.p.box(0x2f6ac0,X0,1.85,z+e,.11,3.7,.11);for(let j=0;j<5;j++)s.p.beam(0x2f6ac0,[X0,.2+j*.7,z+(j%2?-.5:.5)],[X0,.9+j*.7,z+(j%2?.5:-.5)],.03,1,4)}
  for(let j=0;j<3;j++){const y=j*1.25;if(j)for(const e of[-.52,.52])s.p.box(0xff8a2a,x,y,z+e,w,.13,.07);for(let i=0;i<n;i++){const X0=x-w/2+(i+.5)*q,k=(i*3+j*5)%6;if(k===4)continue;pallet(s.p,X0,y+(j?.05:0),z,q*.86);const b=y+(j?.22:.17);if(k===1){for(let a=0;a<3;a++)for(let c=0;c<2;c++){s.p.put(geo.cyl(1,14),[0x3f8ad0,0xd8402c,0x4aa05a][a],X0-.75+a*.75,b+.36,z-.24+c*.48,[.24,.72,.24]);s.p.put(geo.ring(.08,14),0xe8e8f0,X0-.75+a*.75,b+.36,z-.24+c*.48,[.245,.245,.3],PI/2)}}else if(k===2){for(let a=0;a<5;a++){const g=[0xc8b090,0xb89c78][a%2];s.p.put(geo.ball(1),g,X0-.7+(a%3)*.65,b+.16+floor(a/3)*.28,z,[.42,.17,.42])}}else{let i2=0;for(let a=0;a<3;a++){const h=.42+.22*r();pack(s.p,X0-.72+a*.72,b,z+.08*r(),.62,h,.80,i2+++i*2+j);if(r()>.35)pack(s.p,X0-.72+a*.72+.05*r(),b+h,z,.50,.32,.62,i2+++j*3+i)}}
    if(k===3)s.c.sheet(1,1,(u,v)=>[X0+(u-.5)*q*.84,b+v*.9,z+.47],0xbcd8e8)}}
  for(let i=0;i<n;i++)s.p.box([0xffd84a,0x7ae0c0,0xff9ac0,0x9ac8ff][i],x-w/2+(i+.5)*q,1.25,z+.57,.5,.16,.02)}
 // Trukki: keula hyllyä kohti, haarukka nousee ja laskee, vilkku pyörii
 {const [x,z]=mid(D.blocks[1]),Y=0xffb21a;at(s,x,0,z,0,()=>{s.p.box(Y,-.55,.72,0,1.75,.72,1.15);s.p.box(0x2a2a36,-1.35,.80,0,.30,.95,1.12);s.p.box(0x2a2a36,-.25,1.12,0,.75,.12,.8);s.p.box(0x2a2a36,-.62,1.42,0,.14,.6,.7,0,0,.12);for(const a of[-1.15,.30])for(const e of[-1,1]){s.p.put(geo.cyl(1,14),0x1c1a24,a,.32,e*.50,[.33,.24,.33],PI/2);s.p.put(geo.cyl(1,10),0xe8e0d0,a,.32,e*.63,[.15,.02,.15],PI/2)}for(const a of[-1.2,.28])for(const e of[-1,1])s.p.beam(0x2a2a36,[a,1.0,e*.52],[a+(a<0?.12:-.05),2.45,e*.48],.045);s.p.box(Y,-.48,2.48,0,1.55,.07,1.12);for(let i=0;i<4;i++)s.p.box(0x2a2a36,-.95+i*.32,2.52,0,.07,.04,1.0);for(const e of[-1,1])s.p.box(0x3a3a48,.62,1.45,e*.36,.12,2.7,.12);s.p.box(0x3a3a48,.62,2.75,0,.12,.10,.84);s.p.put(geo.ring(.10,16),0x1c1a24,.12,1.30,0,.20,.5,PI/2);s.p.beam(0x1c1a24,[.28,1.0,0],[.12,1.30,0],.03);for(const e of[-1,1])s.g.put(geo.ball(1),0xfff4c8,.36,.92,e*.42,[.05,.09,.09]);for(let i=0;i<6;i++)s.p.box(i%2?0x1c1a24:Y,-1.51,.52+i*.12,0,.02,.12,1.0)});
  const fork=s.move(x+.72,.25,z,k=>{k.p.box(0x3a3a48,0,.25,0,.08,.5,.95);for(const e of[-1,1])k.p.box(0x5a5a6a,.55,.03,e*.28,1.1,.06,.14);pallet(k.p,.68,.05,0,1.05,1.0);pack(k.p,.45,.24,-.22,.5,.46,.46,0);pack(k.p,.95,.24,-.18,.42,.34,.46,1);pack(k.p,.68,.24,.27,.9,.30,.42,2)});s.tick(t=>fork.position.y=.12+.55*(.5-.5*cos(t*.55)));
  const lamp=s.move(x-.48,2.60,z,k=>k.g.put(geo.cyl(.8,10),0xff7a1a,0,0,0,[.10,.15,.10]));s.tick(t=>lamp.scale.setScalar(1+.25*max(0,sin(t*7))));fx.glow(x-.48,2.62,z,0xff8a20,1.8,.5,3)}
 // Työnjohtajan pöytä, vuorolista ja kellokortti
 {const [x,z,w,d]=mid(D.blocks[2]);s.p.box(0x8a6a4a,x,.84,z,w,.09,d);s.p.box(0x4a5a6a,x-w/2+.45,.40,z,.8,.80,d-.15);for(let i=0;i<3;i++)s.p.box(0xb8c4d0,x-w/2+.45,.18+i*.25,z+d/2-.06,.66,.20,.02);s.p.box(0x4a5a6a,x+w/2-.10,.4,z,.10,.8,d-.15);s.p.box(0xd8ccb0,x+.85,1.22,z-.1,.70,.56,.55);s.g.box(0x7dff9a,x+.85,1.24,z+.185,.54,.38,.01);for(let i=0;i<3;i++)s.p.box(0x1a3a28,x+.80-.04*i,1.36-.11*i,z+.195,.36-.08*i,.035,.005);s.p.box(0xfff6d8,x-.1,.90,z+.1,.40,.02,.52,0,.2);mug(s,x-1.0,.88,z+.15);
  s.p.box(0xf4f0e4,x,2.42,BACK+.06,2.7,1.35,.06);frame(s,x,2.42,BACK+.09,2.7,1.35,0x8a929a);for(let i=0;i<7;i++)for(let j=0;j<4;j++)s.p.box((i*3+j*2)%5===0?0xff7a5a:(i+j*3)%4===0?0x5ab0e0:(i*j)%3===1?0x7ac85a:0xdcd4c0,x-1.08+i*.36,2.86-j*.29,BACK+.10,.30,.22,.015);
  const c=X(522);s.p.box(0x3a4a5a,c,1.72,BACK+.16,.72,1.0,.28);s.p.put(geo.disc(22),0xfff8e8,c,1.98,BACK+.31,.25);const h=[.13,.20].map((l,i)=>s.move(c,1.98,BACK+.325+.004*i,k=>k.p.box(i?0xd8402c:0x2a2436,0,l/2,0,.026,l,.006)));s.tick(t=>{h[0].rotation.z=-t*.05;h[1].rotation.z=-t*.6});s.p.box(0x15101f,c,1.50,BACK+.31,.44,.05,.02);for(let i=0;i<8;i++)s.p.box([0xfff0b8,0xbfe8ff,0xffd0d8][i%3],c+.62+(i%4)*.17,2.05-floor(i/4)*.42,BACK+.09,.13,.32,.03);fx.glow(c,2.0,BACK+.5,0xfff0c8,1.3,.28,2)}
 // Kahviautomaatti, joka hymyilee
 {const [x,z]=mid(D.blocks[3]);at(s,x,0,z,-PI/2+PI/2,()=>{s.p.box(0xc8402c,0,1.0,0,1.1,2.0,1.25);s.p.box(0xfff0d8,0,1.42,.63,.94,.94,.03);s.p.box(0x2a1a18,-.12,.62,.63,.54,.42,.04);s.p.put(geo.cyl(1.2,9),0xfff4e0,-.12,.54,.72,[.075,.15,.075]);for(let i=0;i<6;i++)s.g.box(RAIN[i],.30,1.72-i*.12,.66,.16,.07,.02);for(const e of[-1,1])s.p.put(geo.ball(1),0x2a1a18,-.14+e*.16,1.56,.65,[.045,.07,.02]);s.p.tube(0x2a1a18,[[-.34,1.34,.655],[-.14,1.22,.665],[.06,1.34,.655]],.024)});fx.smoke(x-.12,.66,z+.72,0xffffff,.45);fx.glow(x,1.4,z+.9,0xffc890,1.9,.25,4)}
 // Lava keskellä: kiedottu pino ja karannut kissanpentuääninen kaiutin
 {const [x,z]=mid(D.blocks[4]);pallet(s.p,x,0,z,1.8,1.1);for(let i=0;i<6;i++)pack(s.p,x-.55+(i%3)*.55,.18+floor(i/3)*.44,z,.52,.43,.86,i+1);pack(s.p,x-.2,1.06,z,.7,.30,.6,3);s.p.box(0x2a2436,x+.42,1.22,z+.05,.42,.32,.24,0,.3);for(const e of[-1,1])s.p.put(geo.disc(12),0xffb84a,x+.47+e*.10,1.22,z+.18-e*.03,.075,0,.3);s.p.beam(0xc8c8d4,[x+.6,1.38,z],[x+.72,1.75,z-.05],.008,1,4)}
 // Nosto-ovi ja valoputket
 {const z=1.6;at(s,L+.04,0,z,PI/2,()=>{for(let i=0;i<9;i++)s.p.box(i%2?0xd8dce4:0xc8ced8,0,.17+i*.34,.05,3.3,.33,.08);for(const e of[-1,1])for(let i=0;i<8;i++)s.p.box(i%2?0x1c1a24:0xffc83a,e*1.75,.2+i*.40,.08,.18,.40,.12);s.p.box(0x5a6470,0,3.22,.12,3.8,.24,.3);for(let i=0;i<4;i++)s.g.box(0xd8f0ff,-1.05+i*.7,2.05,.10,.5,.24,.01)});poster(s,L+.05,2.4,-1.8,PI/2,1.0,1.3,4)}
 for(let i=0;i<3;i++){const x=-6+i*6;s.g.box(0xe8f4ff,x,3.9,.2,2.6,.07,.24);for(const e of[-1,1])s.p.beam(0x3a4450,[x+e*1.1,3.9,.2],[x+e*1.1,5.2,.2],.015,1,4);const o=s.move(x,3.84,.2,k=>k.g.box(0xf4faff,0,0,0,2.4,.05,.16));if(i===1)s.tick(t=>o.visible=!(fr(t*.13)>.94&&fr(t*9)>.5));fx.glow(x,3.75,.2,0xd8ecff,3.4,.24,i)}
 {const x=6.6,z=3.7;for(let i=0;i<3;i++)s.p.put(geo.cyl(.55,12),0xff7a2a,x+i*.7,.30,z+.1*(i%2),[.17,.56,.17]);for(let i=0;i<3;i++){s.p.put(geo.cyl(.8,12),0xfff4e8,x+i*.7,.34,z+.1*(i%2),[.135,.13,.135]);s.p.box(0xff7a2a,x+i*.7,.02,z+.1*(i%2),.42,.04,.42)}}
 mat(s,D,0xffb83a,0x2a2a36);
}

// ---------- Sauna ----------
function sauna(s,fx,D){
 const r=seeded(61),L=-7.7,R=7.7,W=[0xd8a468,0xc8935a,0xe0b078,0xd09c60],k0=kausi();
 shell(s,{left:L,right:R,top:3.5,rim:0x2a1a14,skirt:0x8a5a34,wall:(u,v,x,y)=>W[floor(v*12)*3%4],floor:{n:62,m:20,color:(u,v)=>{const x=lerp(L,R,u);return x<1.3?((floor(u*62)+floor(v*20))%2?0x6a7a80:0x788a90):blend(0xb88450,0x7a4c2a,.4*((floor(v*20)*7%5)/5))}}});
 for(let i=0;i<13;i++){s.p.box(0xa87444,lerp(L,R,.5),.14+i*.29,BACK+.02,R-L,.018,.03);s.p.box(0xa87444,L+.02,.14+i*.29,0,.03,.018,9.7)}
 // Lauteet kolmessa tasossa: rimat, tukipuut, laudeliinat ja kiulu
 {const [x,,w]=mid(D.blocks[0]);const T=[[-4.15,1.36,1.3],[-3.05,.92,.85],[-2.12,.46,.80]];for(const [z,y,d] of T){for(let i=0;i<5;i++)s.p.box(W[(i*3)%4],x,y,z-d/2+.09+i*(d-.18)/4,w,.07,d/5-.035);s.p.box(0xb87e48,x,y-.13,z+d/2-.05,w,.15,.06);for(let i=0;i<5;i++)s.p.box(0xa06c3c,x-w/2+.12+i*(w-.24)/4,y/2,z+d/2-.08,.10,y,.10)}
  for(let i=0;i<4;i++)s.p.beam(0xb87e48,[x-w/2+.15+i*2,1.9,BACK+.14],[x-w/2+1.35+i*2,1.9,BACK+.14],.045);s.p.box(0xb87e48,x,2.02,BACK+.10,w,.10,.05);s.p.box(0xb87e48,x,1.72,BACK+.10,w,.10,.05);
  for(const [q,z,y,c] of[[-1.75,-4.0,1.41,0xf4e8d0],[.55,-4.0,1.41,0xd8604a],[2.35,-3.05,.97,0x5a9aa0]])s.c.sheet(8,5,(u,v)=>[x+q+(u-.5)*.95,y+.012+.02*sin(u*8),z+(v-.5)*.75],(u,v)=>floor(v*5)%2?c:blend(c,0xffffff,.45));
  const bx=x+1.55;s.p.put(geo.cyl(1.12,14),0xc8935a,bx,1.14,-3.0,[.21,.34,.21]);for(const y of[1.05,1.24])s.p.put(geo.ring(.05,16),0x8a5a34,bx,y,-3.0,[.225,.225,.3],PI/2);s.p.put(geo.disc(14),0x5ab0d0,bx,1.316,-3.0,.21,-PI/2);s.p.beam(0xb87e48,[bx+.05,1.28,-2.98],[bx+.55,1.62,-2.75],.022);s.p.put(geo.ball(1),0xc8762e,bx+.02,1.26,-3.0,[.09,.07,.09])}
 // Kiuas: tynnyrikiuas naamalla, kivet hohtavat ja löyly nousee
 {const [x,z]=mid(D.blocks[1]);s.p.box(0x5a6068,x,.05,z,1.75,.10,1.6);s.p.put(geo.cyl(1,20),0x2e2c38,x,.72,z,[.62,1.24,.62]);for(const y of[.24,1.22])s.p.put(geo.ring(.05,20),0x5a5868,x,y,z,[.64,.64,.8],PI/2);s.p.box(0x1a1820,x,.55,z+.60,.56,.44,.08);s.g.box(0xff7a20,x,.55,z+.645,.44,.32,.01);for(let i=0;i<4;i++)s.p.box(0x1a1820,x-.165+i*.11,.55,z+.655,.03,.34,.01);for(const e of[-1,1])s.g.put(geo.ball(1),0xffb040,x+e*.20,1.0,z+.60,[.07,.05,.03]);
  for(let i=0;i<34;i++){const a=i*2.4,q=.58*Math.sqrt(i/34);s.p.put(geo.ball(1),blend([0x6a6470,0x8a8490,0x585260][i%3],0xff5a20,i<12?.35:.08),x+cos(a)*q,1.42+.22*(1-q)+.05*r(),z+sin(a)*q,[.15,.12,.14])}s.p.put(geo.cyl(1,12),0x3a3844,x,2.7,z-.30,[.15,2.2,.15]);s.p.put(geo.ring(.2,14),0x5a5868,x,3.40,z-.30,.17,PI/2);
  for(const e of[-1,1]){s.p.beam(0xb87e48,[x+e*.92,0,z+.78],[x+e*.92,1.05,z+.78],.05);s.p.beam(0xb87e48,[x+e*.92,0,z-.7],[x+e*.92,1.05,z-.7],.05);s.p.beam(0xc8935a,[x+e*.92,1.0,z-.7],[x+e*.92,1.0,z+.78],.045)}s.p.beam(0xc8935a,[x-.92,1.0,z+.78],[x+.92,1.0,z+.78],.045);
  fx.glow(x,.6,z+.9,0xff7a20,2.7,.55,1);fx.smoke(x,1.6,z,0xfff4ec,1.5);fx.smoke(x-.35,1.6,z+.1,0xfff4ec,1.1);
  const f=s.move(0,0,0,k=>k.g.put(geo.ball(0),0xffb060,0,0,0,.02));s.tick(t=>{const q=fr(t*.8);f.position.set(x+.2*sin(t*3),1.6+q*.5,z);f.scale.setScalar(1-q)})}
 // Matala väliseinä: hirsinen reunus ja kaide
 {const [x,z,,d]=mid(D.blocks[2]);s.p.box(0xb87e48,x,.52,z,.16,1.04,d);s.p.box(0xe0b078,x,1.08,z,.28,.09,d+.08);for(let i=0;i<6;i++)s.p.box(0x9a683a,x+.09,.52,z-d/2+.28+i*d/6,.02,.96,.03);for(const e of[-1,1]){s.p.beam(0xa06c3c,[x,0,z+e*(d/2)],[x,2.0,z+e*(d/2)],.075);s.p.put(geo.ball(1),0xe0b078,x,2.05,z+e*(d/2),.11)}for(let i=0;i<3;i++){const q=z-.9+i*.85;s.c.sheet(4,6,(u,v)=>[x+.17,1.13-.72*v,q+(u-.5)*.55],(u,v)=>floor(v*6)%2?[0xd8604a,0x4a9aa8,0xe8b84a][i]:0xfff4e4)}}
 // Vihdanteko: koivunoksapino, valmiit vihdat ja paljusoikko
 {const [x,z]=mid(D.blocks[3]);const vihta=(k,X0,Y0,Z0,q=1)=>{k.put(geo.cyl(.8,7),0xd8c8a8,X0,Y0,Z0,[.045*q,.34*q,.045*q]);for(let i=0;i<16;i++){const a=i*2.4,e=.10+.10*r();k.put(geo.ball(0),blend(0x3f8a3a,0x9ad05a,r()),X0+cos(a)*e*q,Y0-(.20+.42*r())*q,Z0+sin(a)*e*q,[.10*q,.12*q,.05*q],a,a)}};
  s.p.put(geo.cyl(1.1,18),0xb87e48,x-.15,.30,z-.35,[.68,.56,.56]);for(const y of[.16,.46])s.p.put(geo.ring(.03,20),0x6a5a4a,x-.15,y,z-.35,[.73,.60,.6],PI/2);s.p.put(geo.disc(18),0x6ab8c8,x-.15,.592,z-.35,[.68,.56,1],-PI/2);for(let i=0;i<9;i++){const a=i*1.9;s.p.put(geo.ball(0),0x5aa84a,x-.15+.45*cos(a),.60,z-.35+.36*sin(a),[.10,.02,.06],0,a)}
  for(let i=0;i<12;i++){const a=(r()-.5)*.6;s.p.beam(0xf0ece0,[x-.75,.08+.05*(i%4),z+.45+.07*i],[x+.35,.10+.05*(i%3),z+.45+.07*i+a],.022,.5,5);for(let j=0;j<4;j++)s.p.put(geo.ball(0),blend(0x3f8a3a,0x8ac850,r()),x+.15+.5*r(),.16+.12*r(),z+.45+.07*i+a,[.11,.05,.09],r()*3,r()*3)}
  s.p.beam(0xa06c3c,[L+.25,2.55,z-1.4],[L+.25,2.55,z+1.4],.05);for(let i=0;i<5;i++){const v=s.move(L+.34,2.42,z-1.15+i*.58,k=>vihta(k.p,0,-.05,0,1.25));s.tick(t=>v.rotation.x=.05*sin(t*1.1+i))}}
 // Pukuhuoneen pöytä: makkaraa, sinappia ja limua
 {const [x,z,w,d]=mid(D.blocks[4]);s.p.box(0xc8935a,x,.76,z,w,.09,d);for(const e of[-1,1]){s.p.box(0xa06c3c,x+e*(w/2-.3),.38,z,.12,.72,d-.3);s.p.box(0xb87e48,x,.44,z+e*(d/2+.36),w-.2,.08,.36);for(const f of[-1,1])s.p.box(0xa06c3c,x+f*(w/2-.4),.21,z+e*(d/2+.36),.10,.42,.30)}
  s.p.put(geo.cyl(1.1,18),0xf4ead8,x-.35,.84,z,[.44,.05,.34]);for(let i=0;i<6;i++){const q=z-.17+(i%3)*.16;s.p.tube(0xa8432a,[[x-.62,.90+.07*floor(i/3),q],[x-.36,.92+.07*floor(i/3),q+.03],[x-.10,.90+.07*floor(i/3),q]],.045,.045,6,5);for(let j=0;j<3;j++)s.p.box(0x5a2016,x-.5+j*.14,.945+.07*floor(i/3),q+.02,.02,.012,.07,0,.5)}
  s.p.put(geo.cyl(.8,9),0xffc83a,x+.35,.92,z+.12,[.07,.22,.07]);s.p.put(geo.cyl(.2,8),0xd8402c,x+.35,1.07,z+.12,[.05,.09,.05]);for(let i=0;i<4;i++)bottle(s.p,[0xff8a3a,0x7ac85a,0xff8a3a,0xe85a7a][i],x+.75+(i%2)*.24,.81,z-.18+floor(i/2)*.30,.38,.065);s.p.put(geo.cyl(1.1,9),0xffb060,x-1.1,.90,z+.2,[.07,.16,.07]);s.p.put(geo.cyl(1.1,9),0xffb060,x-1.2,.90,z-.24,[.07,.16,.07]);
  {const X0=x+1.45;s.p.box(0x2a2436,X0,.82,z,.22,.03,.22);for(const a of[-1,1])for(const b of[-1,1])s.p.beam(0x2a2436,[X0+a*.09,.82,z+b*.09],[X0+a*.09,1.14,z+b*.09],.012,1,4);s.p.put(geo.cyl(.1,4),0x2a2436,X0,1.20,z,[.17,.14,.17],0,PI/4);candle(s,fx,X0,.83,z,.16,3)}}
 // Järviovi: kesällä yöuinti, talvella avanto, muulloin kaunis näkymä
 {const x=X(612),w=1.9;view(s,x,1.52,BACK+.06,0,w,2.5,{frameC:0x7a4a26});s.p.put(geo.ball(1),0xe0b04a,x+w/2-.18,1.35,BACK+.22,.055);s.p.box(0x7a4a26,x,.10,BACK+.30,w+.2,.14,.5);if(k0===3)s.p.put(geo.disc(20),0x1a3a5a,x+.12,.82,BACK+.13,[.42,.10,1]);if(k0===1)for(let i=0;i<4;i++)s.p.box(0x9a6a3a,x-.05,.50+.10*i,BACK+.13,.52-.09*i,.05,.01);fx.shaft([x,1.7,BACK+.2],[x,-3.4],k0===3?0xc8e0ff:0xffe0a0,2,false);
  for(const [q,c] of[[-1.72,0xf4e8d0],[1.38,0xd8604a]]){s.p.box(0x8a5a34,x+q,2.12,BACK+.08,.5,.12,.06);s.p.put(geo.ball(0),0xe0b04a,x+q,2.10,BACK+.16,.04);s.c.sheet(6,8,(u,v)=>[x+q+(u-.5)*.55+.03*sin(v*7+u*4),2.08-1.15*v,BACK+.17+.05*sin(u*9)],(u,v)=>v>.85||v<.1?blend(c,0x2a1a30,.35):c)}}
 {const x=2.2;s.p.box(0x8a5a34,x,2.35,BACK+.10,1.7,.10,.30);for(let i=0;i<3;i++){s.p.put(geo.dome(12),[0xe8dcc0,0xd8c8a0,0xc8d0b8][i],x-.55+i*.55,2.40,BACK+.18,[.21,.27,.19]);s.p.put(geo.ring(.12,14),[0xc04a3a,0x4a8a5a,0x3f7a9a][i],x-.55+i*.55,2.42,BACK+.18,[.215,.2,.2],PI/2)}wallLamp(s,fx,x,2.95,BACK+.1,0xffb050,5)}
 view(s,L+.12,2.1,-.7,PI/2,1.15,.95,{lake:false});fx.shaft([L+.2,2.0,-.7],[-5.7,-.3],0xffc890,1,true);
 // Räsymatot, ritilä ja puut
 for(let j=0;j<2;j++)s.c.sheet(26,6,(u,v)=>[2.0+u*4.9,.02,1.25+j*1.45+v*.95],(u,v)=>[0xc8442f,0xf4e2c0,0x3f8a9a,0xe8b84a,0x7a4a7a,0xf4e2c0,0x5a9a5a][floor(u*26+j*3)%7]);
 for(let i=0;i<9;i++)s.p.box(0xc8935a,-3.6+i*.42,.05,1.0,.26,.06,2.6);for(const z of[0,2])s.p.box(0xa06c3c,-1.92,.03,z,3.7,.04,.10);
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){s.p.put(geo.cyl(1,8),0xf0ece0,6.2+i*.36+j*.18,.18+j*.30,4.0,[.17,.8,.17],PI/2);s.p.put(geo.disc(8),0xe0b070,6.2+i*.36+j*.18,.18+j*.30,4.41,.16)}
 mat(s,D,0x3f8a9a,0xf4e2c0);
}

// ---------- Matkatoimisto ----------
const VISTA=[ // seinämaisemat: hiekkaranta, vuoret, kaupunki yöllä
 (u,v)=>{if(v<.30)return blend(0xf4d890,0xe0b868,fr(u*17+v*9)*.5);if(v<.52)return blend(0x2fb0c8,0x8ae8e0,v<.34?.9:.25*(floor(v*40+u*3)%2));return hypot(u-.72,v-.76)<.10?0xfff0b0:blend(0xffb46a,0x5ac0e8,min(1,(v-.52)*2))},
 (u,v)=>{const a=.34+.42*max(0,1-abs(u-.36)*2.6),b=.26+.34*max(0,1-abs(u-.78)*2.9);return v<.16?0x5aa05a:v<a?(v>a-.14?0xffffff:0x7a6aa0):v<b?(v>b-.10?0xf4f4ff:0x9a86b8):blend(0xffd0a0,0x7ab0f0,min(1,(v-.3)*1.5))},
 (u,v)=>{const h=.24+.42*abs(sin(floor(u*9)*2.3+1));return v<h?(floor(u*27)%3===1&&floor(v*20)%2?0xffe08a:0x2a2050):hypot(u-.78,v-.84)<.07?0xfff4d0:blend(0xf0609a,0x2a2a7a,min(1,v*1.2))}];
function matka(s,fx,D){
 const r=seeded(88),L=-9.3,R=9.3;
 const isle=(x,z)=>max(1-hypot((x+5.2)/2.5,(z-.6)/1.5),1-hypot((x+3.4)/1.5,(z-2.9)/1.1),1-hypot((x-1.6)/2.5,(z-.5)/1.2),1-hypot((x-5.8)/2.2,(z+.5)/1.5),1-hypot((x-3.6)/1.6,(z-3.2)/.9),1-hypot((x+.8)/1.1,(z+2.2)/.8))+.14*sin(x*3.1)*cos(z*3.7);
 shell(s,{left:L,right:R,top:3.6,rim:0x142238,skirt:0xf4ead8,wall:(u,v)=>v<.30?0x2f6a9a:v<.33?0xffd84a:blend(0xffd8a8,0x8ad0f0,min(1,(v-.33)*1.6)),floor:{n:74,m:39,color:(u,v)=>{const x=lerp(L,R,u),z=lerp(BACK,FRONT,v),k=isle(x,z);return k>.34?0x5aa85a:k>.14?0x8ac86a:k>.02?0xf0d890:k>-.10?0x5ac0d8:(floor(u*37)+floor(v*20))%2?0x2f86b8:0x338cc0}}});
 // Lentoreitit lattiassa: katkoviivat ja pienet valot
 {const P=[[-5.2,.6],[1.6,.5],[5.8,-.5],[3.6,3.2],[-3.4,2.9]];for(let i=0;i<5;i++){const a=P[i],b=P[(i+2)%5];for(let j=0;j<12;j++){const u=(j+.5)/12,h=.5*sin(PI*u);s.p.box(0xfff8e8,lerp(a[0],b[0],u)+h*.4,.022,lerp(a[1],b[1],u)-h*.5,.20,.012,.05,0,-Math.atan2(b[1]-a[1],b[0]-a[0]))}const o=s.move(a[0],.05,a[1],k=>k.g.put(geo.ring(.12,14),0xff5a6a,0,0,0,.16,PI/2));s.tick(t=>o.scale.setScalar(1+.35*max(0,sin(t*2.2+i*1.3))));s.g.put(geo.ball(0),0xff5a6a,a[0],.06,a[1],.06)}}
 // Tiski kuin lentokoneen runko: pyöreät ikkunat, raita ja kaksi työpistettä
 {const [x,z,w,d]=mid(D.blocks[0]);s.p.box(0xf4f0e8,x,.50,z,w,1.0,d);for(const e of[-1,1])s.p.put(geo.cyl(1,18),0xf4f0e8,x+e*w/2,.50,z,[d/2,1.0,d/2]);s.p.box(0xff6a4a,x,.30,z+d/2+.01,w,.14,.02);s.p.box(0x2f6a9a,x,.18,z+d/2+.01,w,.07,.02);for(let i=0;i<8;i++){const q=x-w/2+.35+i*(w-.7)/7;s.p.put(geo.disc(14),0x9ab0c0,q,.68,z+d/2+.012,.17);s.g.put(geo.disc(14),i%3===1?0xffe0a0:0x8ae0ff,q,.68,z+d/2+.02,.13)}s.p.box(0xd89a58,x,1.04,z,w+.5,.09,d+.2);
  for(const q of[-1.35,.95]){s.p.box(0x2a3a50,x+q,1.42,z-.05,.74,.48,.06,0,.1);s.g.box(0x9af0e0,x+q,1.42,z-.09,.64,.40,.01,0,.1);s.p.box(0x2a3a50,x+q,1.13,z-.05,.24,.10,.18)}for(let i=0;i<9;i++)s.p.box(RAIN[i%7],x-.25+(i%3)*.18,1.10+.012*i,z+.22,.16,.012,.30,0,.1*(i%4-1));
  s.p.put(geo.cyl(.9,10),0xffd84a,x+w/2-.1,1.18,z,[.10,.2,.10]);for(let i=0;i<3;i++){s.p.beam(0xb8b8c8,[x+w/2-.1+(i-1)*.05,1.25,z],[x+w/2-.1+(i-1)*.14,1.62,z],.008,1,4);s.c.box([0xffffff,0x3a7ad0,0xff7a4a][i],x+w/2-.02+(i-1)*.14,1.56,z,.18,.12,.01)}}
 // Neljä kelloa eri aikavyöhykkeillä
 for(let i=0;i<4;i++){const x=-5.0+i*1.12,y=2.95,z=BACK+.10;s.p.put(geo.cyl(1,22),[0xff6a4a,0xffd84a,0x4ab8a0,0x8a62d0][i],x,y,z,[.40,.10,.40],PI/2);s.p.put(geo.disc(22),0xfffaf0,x,y,z+.06,.33);for(let j=0;j<12;j++)s.p.box(0x2a2a3a,x+.27*sin(j*PI/6),y+.27*cos(j*PI/6),z+.07,.02,.045,.005,0,0,-j*PI/6);const h=[.15,.24].map((l,j)=>s.move(x,y,z+.08+.004*j,k=>k.p.box(j?0xd8402c:0x2a2a3a,0,l/2,0,.032-.01*j,l,.006)));s.tick(t=>{h[0].rotation.z=-(t*.04+i*1.7);h[1].rotation.z=-(t*.48+i*.4)});s.g.put(geo.ball(0),RAIN[i*2%7],x,y-.52,z,.045)}
 // Maisemakuvat
 for(const [x,y,w,h,i] of[[-6.9,2.0,1.9,1.5,0],[1.2,2.35,2.3,1.6,1],[3.9,2.45,1.9,1.45,2]]){s.g.sheet(26,18,(u,v)=>[x+(u-.5)*w,y+(v-.5)*h,BACK+.06],VISTA[i]);frame(s,x,y,BACK+.09,w,h,0xf4ead8);fx.glow(x,y,BACK+.5,[0xffd890,0xc8b0ff,0xff8ac0][i],2.4,.16,i)}
 // Iso maapallo
 {const [x,z]=mid(D.blocks[1]);s.p.put(geo.cyl(.5,14),0xd89a58,x,.24,z,[.62,.48,.62]);s.p.put(geo.ring(.04,28),0xe8b83a,x,1.32,z,.98,0,.4,.4);const land=(u,v)=>sin(u*13+2*sin(v*7))*cos(v*9+u*5)>.12,g=s.move(x,1.32,z,k=>{k.p.sheet(30,18,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[cos(b)*cos(a)*.84,sin(b)*.84,-cos(b)*sin(a)*.84]},(u,v)=>v<.08||v>.92?0xf4f8ff:land(u,v)?[0x6ab84a,0xe0b84a,0x4a9a5a][floor(u*5+v*3)%3]:0x2f7ac0);for(let i=0;i<7;i++){const a=i*2.3,b=.8*sin(i*1.7),q=.86;k.g.put(geo.ball(0),RAIN[i%7],cos(b)*cos(a)*q,sin(b)*q,cos(b)*sin(a)*q,.05)}});g.rotation.z=.35;s.tick(t=>g.rotation.y=t*.3)}
 // Stadin nurkka: raitiovaunun keula lippuautomaattina
 {const [x,z,w,d]=mid(D.blocks[2]);const G=0x2f8a4a,C=0xf4e8c0;s.p.box(G,x,.72,z-.1,w,1.1,d);s.p.box(C,x,1.36,z-.1,w,.22,d);s.p.box(G,x,2.36,z-.1,w,.32,d);for(const e of[-1,1])s.p.box(C,x+e*(w/2-.07),1.85,z-.1,.14,.8,d);s.p.box(0x9ad8e8,x,1.85,z+d/2-.16,w-.28,.76,.03);s.p.box(C,x,1.85,z+d/2-.13,.07,.76,.04);s.g.box(0xffb84a,x,2.37,z+d/2-.09,1.1,.20,.02);for(let i=0;i<3;i++)s.p.box(0x3a2a14,x-.3+i*.3,2.37,z+d/2-.075,.18,.10,.01);for(const e of[-1,1]){s.p.put(geo.cyl(1,14),0xe8e0c8,x+e*.68,.86,z+d/2-.09,[.17,.06,.17],PI/2);s.g.put(geo.disc(14),0xfff4c8,x+e*.68,.86,z+d/2-.05,.13)}s.p.box(0x2a2a36,x,.20,z+d/2-.05,w+.05,.18,.14);s.p.box(0xffd84a,x,.62,z+d/2-.085,.44,.34,.02);s.p.box(0x2a2a36,x,.62,z+d/2-.07,.30,.05,.01);s.p.beam(0x3a3a48,[x-.5,2.5,z-.2],[x,3.15,z-.2],.025);s.p.beam(0x3a3a48,[x+.5,2.5,z-.2],[x,3.15,z-.2],.025);s.p.beam(0x3a3a48,[x-.55,3.17,z-.2],[x+.55,3.17,z-.2],.03);fx.glow(x,.9,z+d/2+.2,0xfff0c0,2.4,.25,4)}
 // Odotuspenkki, matkalaukut ja reppu
 {const [x,z,w,d]=mid(D.blocks[3]);s.p.box(0x2a3a50,x,.32,z+.05,w,.08,.12);for(let i=0;i<4;i++){const q=x-w/2+.46+i*.9,c=[0xff6a4a,0xffd84a,0x4ab8a0,0x8a62d0][i];s.c.box(c,q,.44,z,.78,.10,.70);s.c.box(c,q,.80,z-.36,.78,.62,.09,-.12)}for(const e of[-1,1])s.p.beam(0x2a3a50,[x+e*(w/2-.3),0,z+.05],[x+e*(w/2-.3),.34,z+.05],.05);
  for(const [q,k,c,h] of[[-2.35,.1,0xc85a3a,.72],[-2.2,-.75,0x3f7a9a,.54]]){const X0=x+q,Z0=z+k;s.p.box(c,X0,h/2+.06,Z0,.34,h,.62);for(const e of[-1,1])s.p.box(0x4a2a1a,X0,h/2+.06,Z0+e*.17,.355,h+.01,.06);s.p.tube(0x4a2a1a,[[X0,h+.05,Z0-.12],[X0,h+.16,Z0],[X0,h+.05,Z0+.12]],.022);for(let i=0;i<4;i++)s.p.put(geo.disc(8),RAIN[(i*2+1)%7],X0+.18,.22+.13*i,Z0+(i%2?.06:-.07),.07,0,PI/2)}}
 // Esiteseinä vasemmalla ja rantanurkka
 {const [x,z,w,d]=mid(D.blocks[4]);s.p.box(0xd89a58,x-.3,1.15,z,.12,2.3,d);for(let j=0;j<4;j++){s.p.box(0xb87a40,x+.02-.08*j,.30+j*.52,z,.42,.06,d);for(let i=0;i<8;i++){const q=z-d/2+.24+i*(d-.4)/7;s.p.box(RAIN[(i*3+j*2)%7],x+.02-.08*j,.55+j*.52,q,.04,.40,.30,0,0,.18);s.p.box(0xfff8e8,x+.045-.08*j,.62+j*.52,q,.04,.10,.22,0,0,.18)}}}
 {const x=-7.7,z=3.5;s.p.sheet(18,3,(u,v)=>{const a=u*TAU,q=v*(1.35+.12*sin(a*3));return[x+cos(a)*q,.03+.10*(1-v*v),z-sin(a)*q*.8]},(u,v)=>blend(0xf4dc9a,0xe0bc70,r()));s.p.tube(0xa8743e,[[x-.3,0,z],[x-.15,1.0,z],[x+.15,2.1,z+.05]],.13,.08,7);for(let i=0;i<8;i++){const a=i*TAU/8;s.p.sheet(6,2,(u,v)=>{const w=.20*sin(PI*min(1,u+.1))*(v-.5)*2;return[x+.15+cos(a)*1.25*u-sin(a)*w,2.12+.45*sin(u*2.6)-.55*u*u,z+.05+sin(a)*1.25*u+cos(a)*w]},(u)=>blend(0x2f8a4a,0x9adf5a,u));s.p.sheet(6,2,(u,v)=>{const w=.20*sin(PI*min(1,u+.1))*(.5-v)*2;return[x+.15+cos(a)*1.25*u-sin(a)*w,2.11+.45*sin(u*2.6)-.55*u*u,z+.05+sin(a)*1.25*u+cos(a)*w]},0x2a7a44)}for(let i=0;i<3;i++)s.p.put(geo.ball(1),0x7a4a26,x+.15+.13*cos(i*2.1),2.02,z+.05+.13*sin(i*2.1),.10);s.p.put(geo.ball(2),0xff6a4a,x+.95,.26,z+.35,.21);s.p.put(geo.ring(.12,16),0xfff4e0,x+.95,.26,z+.35,.20,.4,.5)}
 // Pienoiskone kiertää katossa ja vetää viiriä
 {const p=s.move(0,3.05,0,k=>{k.p.put(geo.ball(2),0xf4f0e8,0,0,0,[.20,.20,.72]);k.p.put(geo.ball(1),0x2f6a9a,0,.10,.42,[.13,.10,.18]);k.p.box(0xff6a4a,0,.02,.08,1.75,.045,.34);k.p.box(0xff6a4a,0,.06,-.62,.68,.035,.20);k.p.box(0xff6a4a,0,.24,-.64,.04,.40,.22);for(const e of[-1,1])k.p.put(geo.cyl(.8,9),0x8a98a8,e*.48,-.07,.20,[.075,.26,.075],PI/2);for(let i=0;i<7;i++)k.c.box(RAIN[i],0,.02*(i%2),-1.05-i*.22,.012,.26,.20);k.p.beam(0xd8d0c0,[0,.04,-.7],[0,.02,-2.4],.01,1,3)});s.tick(t=>{const a=t*.42;p.position.set(.6+4.0*cos(a),3.05+.10*sin(t*1.3),-.2+2.1*sin(a));p.rotation.set(0,Math.atan2(-4.0*sin(a),2.1*cos(a)),.22,'YXZ')})}
 poster(s,L+.05,2.45,-3.2,PI/2,1.0,1.3,3);plant(s,8.6,4.0,0,1.7);
 mat(s,D,0xff6a4a,0xfff4e0);
}

// ---------- Väki, valot ja eläimet ----------
const URHO={body:'tukeva',skin:0xe8bfa0,nose:'peruna',old:1,eyes:{sleepy:.3},hair:{type:'munkki',color:0xb8b0a8},beard:{type:'mursu',color:0xc8c0b8},top:{type:'liivi',pattern:'tasku',colors:[0xd8602a,0xffd84a,0x2a2436],under:0xf4e8d0},legs:{color:0x2f3a5a},shoes:{type:'tossu',color:0x4a3426},gear:['glasses']};
const VASTAANOTTO={...someone(154),eyes:{lash:1,shadow:0x4fd8c0},hair:{type:'bun',color:0x2a1a24},top:{type:'takki',pattern:'raidat',colors:[0xe0a030,0x8a2f5a,0xfff4d8],under:0xfff4e0,hem:.12},gear:['glasses']};
const PAINAJA={body:'normi',skin:0xb87a50,hair:{type:'puolidreadit',color:0x2a1a14},top:{type:'haalari',pattern:'sileä',colors:[0x3f6a9a,0xffd84a,0xfff0d0]},legs:{color:0x3f6a9a},shoes:{type:'maihari',color:0x2a1a14},gear:['phones']};
const TYONJOHTO={...fromLook(null,'make'),hold:{R:'kuppi'}};
const VARASTO=(skin,hair,type)=>({body:'normi',skin,hair:{type,color:hair},top:{type:'tee',pattern:'huomio',colors:[0xffb21a,0xfff4d8,0x3a3a48],sleeve:.5},legs:{color:0x35506a},shoes:{type:'maihari',color:0x4a3426},hat:{type:'kypärä',color:0xfff0d0}});
const SAUNOJA={body:'tukeva',skin:0xe8a88a,rosy:.6,hair:{type:'short',color:0x6a4426},beard:{type:'lyhyt',color:0x6a4426},top:{type:'paljas'},legs:{type:'pyyhe',color:0x4a9aa8,second:0xfff4e4},shoes:{type:'paljas'},hat:{type:'sauna',color:0xd8c8a0,second:0x4a8a5a}};
const KYLPYTAKKI=(skin,hair,type,c)=>({body:'normi',skin,rosy:.5,eyes:{lash:1},hair:{type,color:hair},top:{type:'mekko',colors:[c,0xfff4e4,c]},legs:{type:'suora',color:c},shoes:{type:'villasukka',color:0xe8dcc0}});
const VIRKAILIJA={body:'normi',skin:0xd9a878,eyes:{lash:1},hair:{type:'bob',color:0x3a1a2a},top:{type:'liivi',pattern:'tasku',colors:[0x2f6a9a,0xffd84a,0xff6a4a],under:0xfff8ee},legs:{color:0x24406a},shoes:{color:0xff6a4a},gear:[['scarf',0xff6a4a,0xffd84a]]};
export const village={
 build:{mohi,joro,shop,label,job,sauna,matka},
 cast:{
  mohi:n=>[[fromLook(null,'mohikaani'),255,346,0,n[0]?.ban?-PI/2:PI/2,'sit']],
  joro:()=>[[fromLook(null,'joro_joro'),500,310,0,.15,'juoma'],[fromLook(null,'joro_vaimo'),262,356,0,PI/2,'puuska'],[fromLook(null,'joro_lapsi1'),330,320,.06,0,'sit'],[fromLook(null,'joro_lapsi2'),452,420,0,-.4,'tahti']],
  shop:()=>[[URHO,400,238,0,0,'katselu'],[someone(82),208,284,0,PI,'tahti'],[someone(233,'bile'),668,286,0,PI-.3,'dance']],
  label:()=>[[VASTAANOTTO,400,238,0,0,'puhelin'],[PAINAJA,254,346,0,-PI/2,'tahti'],[someone(37),566,384,0,PI/3,'selitys']],
  job:()=>[[TYONJOHTO,640,214,0,0,'juoma'],[VARASTO(0xc68650,0x2a1a14,'dreads'),186,371,.62,PI/2,'sit'],[VARASTO(0xe8bfa0,0xd8a040,'pigtails'),330,300,0,PI*.9,'pick']],
  sauna:()=>[[people.h_sauna({}),206,214,.98,.15,'sit'],[SAUNOJA,296,214,.98,-.1,'sit'],[KYLPYTAKKI(0xe8b890,0xc8602a,'bun',0xf4e8d8),550,288,.02,0,'sit'],[KYLPYTAKKI(0x9a6a44,0x2a1a18,'afro',0x5a9aa8),612,288,.02,0,'sit']],
  matka:()=>[[VIRKAILIJA,300,238,0,.1,'selitys'],[someone(19),588,421,.04,0,'sit'],[someone(64),446,346,0,PI*.8,'katselu']]},
 look:{
  mohi:{wide:7.9,bg:0x1a1018,hemi:[0xffe2c0,0x5a3a34,1.15],sun:[0xffe0b0,1.05],lamps:[[-2.2,1.1,-2.2,0xff8a30,30,6.5],[1.1,2.9,.9,0xffb060,20,8],[4.2,2.2,-.4,0x5affd8,1,3],[4.2,2.4,-3.2,0xffc070,12,5]],uv:.55},
  joro:{wide:10.2,bg:0x17131c,hemi:[0xffe8cc,0x5a4038,1.25],sun:[0xffe6c0,1.15],lamps:[[-7,1.3,.8,0xff8a30,22,5.5],[-1.4,2.4,.6,0xffc070,16,7],[-4.4,2,-2.6,0xa08aff,10,4.5],[6.2,2.6,-2.2,0xffa850,16,5.5]],uv:.5},
  shop:{wide:10.2,play:1,bg:0x120f22,hemi:[0xf0ecff,0x5a4a70,1.35],sun:[0xfff0d8,1.25],lamps:[[0,2.6,-3.2,0xff7aa0,16,6],[-6,2.6,-2,0x8ad8ff,12,6],[6,2.4,-2,0xc08aff,14,6],[-6.6,2,2,0xffa040,12,5]],uv:.7},
  label:{wide:10.2,bg:0x170f20,hemi:[0xffeedc,0x5a3a5a,1.3],sun:[0xffecd0,1.25],lamps:[[0,2.4,-3.2,0xff8ab0,14,6],[5.8,2.8,-3.2,0xffd080,18,6],[-6.6,2.2,1.6,0xffc070,14,6],[3.8,2.2,2.2,0xffb060,8,5]],uv:.5},
  job:{wide:11.1,bg:0x10141c,hemi:[0xf0f6ff,0x5a6470,1.5],sun:[0xfff4e0,1.35],lamps:[[-4,3.2,0,0xe0f0ff,14,8],[5.5,2.6,-2.4,0xffe0b0,14,6],[-6,2.8,1.2,0xff9a40,8,4.5]],uv:.35},
  sauna:{wide:8.7,bg:0x1c1210,hemi:[0xffe8cc,0x6a4430,1.2],sun:[0xffe0b4,1.1],lamps:[[.1,1.0,-1.7,0xff7a28,24,5.5],[-3.6,2.6,-1.6,0xffb870,12,6],[5,2.4,.6,0xffc070,18,6.5]],uv:.4},
  matka:{wide:10.2,bg:0x0f1c30,hemi:[0xf8fcff,0x6a90b0,1.5],sun:[0xfff4d8,1.4],lamps:[[-2.4,2.6,-2.6,0xffe0b0,14,6.5],[6.4,2.6,-1.6,0xffe8b0,12,6],[-7.4,2.6,2.6,0xffd890,8,5]],uv:.4}},
 pets:{mohi:[['cat',612,440,.60,2.2]],joro:[['dog',214,430,.03,.7]],job:[['cat',446,404,.03,.4]]}
};
