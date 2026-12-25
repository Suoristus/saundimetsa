// Sillanpään tori ulkoalueena: ostari, kiveys, penkit, kärry, tynnyrituli ja torin väki.
// Paikat ovat samat kuin js/sisa.js: SP_OX (pelipikseleinä). Origo on torin saapumispiste.
import * as T from './lib/three.module.js';
import {clay,geo,letters,sculpt,seeded} from './astra-kit.js';
import {folk,people,someone,RAIN} from './folk-cast.js';
import {blend} from './puppet.js';
import {critters} from './critters.js';
import {shell} from './homes.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k,fr=v=>v-floor(v);
export const TORI=[770,640];
const at=(x,y)=>[(x-TORI[0])/20,(y-TORI[1])/20];
const SNOW=0xeef4ff;

// Ostari: matala laatikko, jolla on kasvot. Pitsa ja kebab auki, levykauppa kiinni.
export function mall(){
 const k=clay(),lit=clay(),X0=-4.45,X1=4.45,Z0=-6.95,Z1=-5.25,H=2.75;
 k.box(0xd8cdb8,0,H/2,(Z0+Z1)/2,X1-X0,H,Z1-Z0);
 for(let i=0;i<30;i++)for(let j=0;j<3;j++)k.box([0xc87a5a,0xb86a4e,0xd48a68][(i*2+j)%3],X0+.15+i*.297,.12+j*.2,Z1+.02,.27,.17,.06);
 k.box(0x3f7a8a,0,H+.10,(Z0+Z1)/2,X1-X0+.45,.26,Z1-Z0+.5);k.box(0xf4ead0,0,H-.08,Z1+.20,X1-X0+.45,.12,.10);
 // Raidallinen lippa
 for(let i=0;i<24;i++)k.box(i%2?0xfff4e0:0xe2504c,-4.25+i*.176,2.18,Z1+.42,.176,.05,.86,.32);for(let i=0;i<24;i++)k.box(i%2?0x3fb0a0:0xfff4e0,.22+i*.176,2.18,Z1+.42,.176,.05,.86,.32);
 // Vasen luukku: uuni hehkuu. Oikea: levykaupan himmeä ikkuna
 lit.box(0xffc46a,-3.05,1.36,Z1+.03,1.75,.86,.04);k.box(0x7a4a2a,-3.05,.90,Z1+.18,2.0,.08,.40);for(const e of[-1,1])k.box(0x7a4a2a,-3.05+e*.94,1.36,Z1+.05,.10,1.0,.10);
 k.put(geo.cyl(1,14),0xd89a4a,-3.5,1.0,Z1+.20,[.24,.05,.24]);for(let i=0;i<6;i++)k.put(geo.ball(0),0xe2403a,-3.5+.13*cos(i*2.1),1.03,Z1+.20+.13*sin(i*2.1),.035);k.put(geo.cyl(.55,10),0xa8583a,-2.55,1.28,Z1+.12,[.15,.62,.15]);k.beam(0xc8c8d0,[-2.55,.94,Z1+.12],[-2.55,1.72,Z1+.12],.02);
 k.box(0x2f4a5a,-.72,1.02,Z1+.03,1.15,2.04,.05);lit.box(0xffe8b0,-.72,1.18,Z1+.06,.90,1.55,.02);k.box(0x2f4a5a,-.72,1.18,Z1+.075,.06,1.6,.02);
 k.box(0x3a4a5a,2.25,1.30,Z1+.03,2.9,1.25,.05);k.box(0x24304a,2.25,1.30,Z1+.06,2.7,1.06,.02);
 for(let i=0;i<4;i++){const x=1.35+i*.62;k.put(geo.disc(18),0x15101f,x,1.18+.12*(i%2),Z1+.075,.25);k.put(geo.disc(12),RAIN[i*2%7],x,1.18+.12*(i%2),Z1+.08,.09)}k.box(0xf4ead0,2.95,1.56,Z1+.085,.72,.24,.01,0,0,-.12);for(let i=0;i<3;i++)k.box(0x8a5a34,2.0+i*.1,.98+.2*i,Z1+.095,1.5,.10,.03,0,0,.10*(i-1));
 // Silmät katolla: ostari katselee toria
 for(const e of[-1,1]){k.put(geo.cyl(1,14),0xf4ead0,e*.42-.7,H+.50,Z1-.1,[.27,.42,.27],PI/2);k.put(geo.disc(16),0xffffff,e*.42-.7,H+.50,Z1+.115,.22);k.put(geo.disc(12),0x1a1430,e*.42-.66,H+.46,Z1+.125,.10)}
 letters(lit,'PITSA',0xff7a5a,-3.55,H+.58,Z1+.05,.075,.06);letters(lit,'KEBAB',0xffd84a,-3.05,H+.12,Z1+.30,.040,.04);letters(k,'LEVYT',0xf4ead0,2.35,H+.58,Z1+.05,.075,.06);
 for(const [x,c] of[[-1.9,0x8a8a98],[.9,0x9a9aa8]]){k.box(c,x,H+.45,Z0+.6,.7,.5,.6);k.put(geo.cyl(1,10),0x5a5a68,x,H+.72,Z0+.6,[.2,.06,.2])}
 return shell([['runko',k],['valot',lit,{emissive:0xffa050,emissiveIntensity:.8}]]);
}
function ground(winter){return sculpt(s=>{const r=seeded(7),n=46,edge=(a)=>{const c=cos(a),q=sin(a),k=1/Math.pow(Math.pow(abs(c)/5.35,5)+Math.pow(abs(q)/4.0,5),.2);return k*(1+.025*sin(a*7)+.02*sin(a*13))};
 const C=winter?[0xdfe8f4,0xcfdcec,0xe8eef8]:[0xb8a898,0xc8b4a0,0xa89888,0xc0a090],Cz=-1.35;
 s.p.sheet(72,12,(u,v)=>{const a=-u*TAU,k=edge(a)*v;return[cos(a)*k,.035,Cz+sin(a)*k]},(u,v,x,y,z)=>{const d=hypot(x-.1,(z+1.0));if(!winter&&d<1.9){const a=Math.atan2(z+1.0,x-.1),j=floor(d*4.2);return blend([0xe2705a,0xf4c45a,0x4fb0a0,0x8a62c0,0xf4ead0][(j+(cos(a*8)>.35?1:0))%5],0xb8a898,.25)}if(v>.9)return winter?0xc8d4e4:0x8a7a6e;return C[(floor(x*2+40)*3+floor(z*2+40)*5+floor(u*72))%C.length]});
 // Kivireunus, polku länteen ja itään
 for(let i=0;i<64;i++){const a=i/64*TAU,k=edge(a)+.05;if(abs(sin(a))<.24)continue;s.p.put(geo.ball(1),blend(0x9a9098,0x7a7480,r()),cos(a)*k,.05,Cz+sin(a)*k,[.17,.09+.04*r(),.13],0,r()*3)}
 for(const e of[-1,1])for(let i=0;i<9;i++)s.p.put(geo.cyl(1,8),C[i%C.length],e*(5.45+(i%5)*.24),.022,-2.1+(i%3)*.34+.1*r(),[.20,.03,.18],0,r()*3);
 // Katukivillä hyppyruudukko
 if(!winter)for(let i=0;i<6;i++)for(const e of i%3===2?[-.17,.17]:[0]){const x=-.4+i*.36;s.p.box(0xfff4e0,x,.04,1.75+e,.32,.012,.31);s.p.box([0xf48aa0,0x8ad0e0,0xf4d06a][i%3],x,.043,1.75+e,.26,.012,.25)}
})}
function props(winter,season){return sculpt(s=>{const wood=[0xa8683c,0xb8784a,0x9a5c34],cap=(x,y,z,w,d)=>{if(winter)s.p.put(geo.ball(1),SNOW,x,y,z,[w/2,.07,d/2])};
 const bench=(x,z,c)=>{for(let i=0;i<4;i++){s.p.box(wood[i%3],x,.42,z-.18+i*.125,1.75,.05,.11);if(i<3)s.p.box(wood[(i+1)%3],x,.62+i*.14,z-.28-i*.03,1.75,.11,.04,-.2)}for(const e of[-1,1]){s.p.tube(c,[[x+e*.74,.02,z+.22],[x+e*.74,.36,z+.18],[x+e*.74,.40,z-.22],[x+e*.74,1.0,z-.38]],.04);s.p.tube(c,[[x+e*.84,.64,z-.24],[x+e*.90,.70,z],[x+e*.84,.64,z+.20],[x+e*.80,.40,z+.16]],.03);s.p.beam(c,[x+e*.74,.38,z-.2],[x+e*.74,.02,z-.30],.04)}cap(x,1.02,z-.38,1.7,.1)};
 {const [x,z]=at(735,604);bench(x,z,0x3f8a7a);for(let i=0;i<3;i++)s.p.put(geo.cyl(1,8),[0xe2504c,0x4fb0e0,0xffc83a][i],x+.95+i*.13,.085,z+.42+.1*(i%2),[.045,.13,.045])}
 {const [x,z]=at(820,648);bench(x,z,0xc8604a);s.p.put(geo.ball(1),0xd8b88a,x+.5,.50,z,[.16,.06,.11]);s.p.box(0xf4ead0,x-.4,.455,z+.02,.42,.012,.3,0,.3)}
 // Muovituolit
 for(const [x,z,ry,c] of[[-.35,-2.3,.9,0xffffff],[.4,-.55,2.7,0xf4c45a]])s.p.inside(x,0,z,ry,()=>{s.p.box(c,0,.40,0,.44,.05,.44);s.p.box(c,0,.68,-.21,.44,.52,.045,-.12);for(const a of[-1,1])for(const b of[-1,1])s.p.beam(c,[a*.19,.40,b*.18],[a*.23,0,b*.23],.026)});
 // Kauppakärry kallellaan
 {const [x,z]=at(730,670),c=0x9ab0c0,g=s.move(x,.02,z,k=>{for(let j=0;j<5;j++){const y=.36+j*.10,w=.27+j*.015,d=.36+j*.03,q=j===4?0xe2504c:c;for(const e of[-1,1]){k.p.box(q,0,y,e*w,d*2,.022,.022);k.p.box(q,e*d,y,0,.022,.022,w*2)}}for(let i=0;i<7;i++)for(const e of[-1,1])k.p.beam(c,[-.34+i*.113,.34,e*.27],[-.42+i*.14,.78,e*.33],.010,1,4);k.p.box(c,0,.34,0,.72,.02,.54);for(const a of[-1,1])for(const b of[-1,1]){k.p.beam(c,[a*.28,.34,b*.2],[a*.32,.10,b*.24],.018);k.p.put(geo.cyl(1,10),0x2a2a38,a*.32,.06,b*.24,[.06,.04,.06],PI/2)}k.p.beam(0xe2504c,[.62,.86,-.28],[.62,.86,.28],.03);for(const b of[-1,1])k.p.beam(c,[.44,.76,b*.28],[.62,.86,b*.28],.018);for(let i=0;i<9;i++)k.p.put(geo.cyl(.6,7),[0x3fae5a,0x8a5a2a,0x4fb0a0][i%3],-.25+(i%3)*.24,.46+.1*floor(i/3),-.15+.15*floor(i/3),[.05,.26,.05],i,0,1.3)});g.rotation.set(.06,.5,.09)}
 // Kaljakorit ja lokki
 {const [x,z]=at(850,610);for(let i=0;i<5;i++){const c=[0xe2504c,0xffb43a,0x3f8ad0,0xe2504c,0x4fae5a][i],a=i<3?0:1,y=(i<3?i:i-3)*.36,X=x+(a?-.05:0),Zz=z+(a?.58:0);s.p.box(c,X,y+.18,Zz,.72,.32,.50,0,(i%2-.5)*.14);for(let j=0;j<6;j++)if(i===2||i===4)s.p.put(geo.cyl(.6,7),0x7a4a1c,X-.24+(j%3)*.24,y+.40,Zz-.11+floor(j/3)*.22,[.05,.14,.05])}cap(x,1.2,z,.7,.5);
  const gull=s.move(x,1.16,z,k=>{k.p.put(geo.ball(1),0xffffff,0,.20,0,[.13,.12,.22]);k.p.put(geo.ball(1),0x9aa4b4,0,.25,-.06,[.14,.08,.24]);k.p.put(geo.ball(1),0xffffff,0,.38,.16,.09);k.p.put(geo.cyl(0,6),0xffa83a,0,.37,.28,[.03,.12,.03],PI/2);for(const e of[-1,1]){k.p.put(geo.ball(0),0x15101f,e*.07,.40,.20,.018);k.p.beam(0xffa83a,[e*.05,.10,0],[e*.05,0,0],.014,1,4)}});s.tick(t=>{gull.rotation.y=.8+.9*sin(t*.4)*abs(sin(t*.23));gull.position.y=1.10+.02*sin(t*3)})}
 // Tynnyrituli
 {const [x,z]=at(790,590);s.p.put(geo.cyl(1,16),0x6a4a4a,x,.42,z,[.34,.84,.34]);for(const y of[.10,.42,.78])s.p.put(geo.ring(.07,18),0x4a3438,x,y,z,[.35,.35,.4],PI/2);for(let i=0;i<9;i++){const a=i*TAU/9;s.g.put(geo.ball(0),0xff8a2a,x+cos(a)*.345,.24+.26*(i%2),z+sin(a)*.345,.045)}s.g.put(geo.disc(16),0xffb03a,x,.85,z,.30,-PI/2);
  for(let i=0;i<5;i++){const a=i*TAU/5,f=s.move(x+.13*cos(a)*(i?1:0),.84,z+.13*sin(a)*(i?1:0),k=>{k.g.put(geo.cyl(0,6),[0xff7a2a,0xffa83a,0xff5f2a,0xffc84a,0xff8a2a][i],0,.26,0,[.13,.52,.13]);k.g.put(geo.cyl(0,5),0xfff0a0,0,.14,.03,[.07,.28,.07])});s.tick(t=>{f.scale.set(1+.15*sin(t*11+i),.75+.35*abs(sin(t*(6+i)+i*2)),1+.15*cos(t*9+i));f.rotation.z=.12*sin(t*5+i)})}
  for(let i=0;i<7;i++){const f=s.move(x,1,z,k=>k.g.put(geo.ball(0),0xffc85a,0,0,0,.025));s.tick(t=>{const k=fr(t*.42+i/7);f.position.set(x+.22*sin(i*5+k*6),1.1+1.5*k,z+.2*cos(i*3+k*5));f.scale.setScalar(1.2*(1-k))})}}
 // Pullokori, ilmoitustolppa ja kriitikkotaulu
 {const [x,z]=at(690,650);s.p.put(geo.cyl(1.12,16),0x3fa05a,x,.42,z,[.34,.84,.34]);s.p.put(geo.ring(.12,18),0xfff4d8,x,.86,z,[.38,.38,.38],PI/2);s.p.put(geo.disc(14),0x14301f,x,.85,z,.33,-PI/2);s.p.put(geo.ring(.2,14,PI*1.5),0xfff4d8,x,.46,z+.37,[.14,.14,.1]);for(let i=0;i<5;i++)s.p.put(geo.cyl(.55,7),[0x3fae5a,0xc8d0d8,0x8a5a2a][i%3],x-.16+i*.08,.95,z+.08*(i%2),[.045,.28,.045],.3,0,.3*(i-2));
  for(const e of[-1,1]){s.p.put(geo.ball(1),0xffffff,x+e*.12,.68,z+.36,[.075,.09,.04]);s.p.put(geo.ball(1),0x15101f,x+e*.11,.67,z+.395,[.035,.045,.02])}}
 {const [x,z]=at(690,570);s.p.put(geo.cyl(.9,12),0xd8c8a8,x,1.0,z,[.30,2.0,.30]);s.p.put(geo.cyl(.2,14),0x3f7a8a,x,2.18,z,[.46,.36,.46]);s.p.put(geo.ball(1),0xffc83a,x,2.40,z,.08);for(let i=0;i<16;i++){const a=i*2.4,y=.45+(i%5)*.32;s.p.inside(x+sin(a)*.305,y,z+cos(a)*.305,a,()=>{s.p.box([0xf48aa0,0xfff4d8,0x8ad0e0,0xf4d06a,0xb8a0f0][i%5],0,0,0,.26,.30,.012,0,0,(i%3-1)*.1);s.p.box(0x4a3a5a,0,.07,.01,.17,.03,.01);s.p.put(geo.ball(0),RAIN[i%7],0,-.05,.01,[.06,.06,.01])})}cap(x,2.3,z,.8,.8)}
 {const [x,z]=at(730,550);for(const e of[-1,1])s.p.beam(0x7a4a2a,[x+e*.62,0,z],[x+e*.62,1.75,z],.05);s.p.box(0x4a6a5a,x,1.18,z+.04,1.3,.90,.06);s.p.box(0x7a4a2a,x,1.72,z+.06,1.55,.10,.24);for(let i=0;i<5;i++){s.p.put(geo.ball(0),i<3?0xffd84a:0x7a8a7a,x-.44+i*.22,1.44,z+.09,.055);if(i<3)s.p.box(0xfff4d8,x-.36+i*.36,1.06,z+.08,.30,.42,.012,0,0,(i-1)*.07)}cap(x,1.80,z+.06,1.5,.24)}
 // Lehmus, jossa on lyhtyjä
 {const [x,z]=at(850,570),q=seeded(3);s.p.tube(0x6a4a3a,[[x,0,z],[x+.06,.9,z],[x-.05,1.7,z+.05]],.19,.11,8);for(let i=0;i<4;i++){const a=i*TAU/4+.4;s.p.tube(0x6a4a3a,[[x,1.4,z],[x+cos(a)*.4,1.9,z+sin(a)*.4],[x+cos(a)*.8,2.4,z+sin(a)*.8]],.07,.03,6)}
  const L=season==='autumn'?[0xf0a83a,0xe0702a,0xffd05a]:season==='spring'?[0x9ae06a,0xb8f08a,0x7acc5a]:[0x4fae4a,0x6ac85a,0x3f9a4a];const crown=s.move(x,2.35,z,k=>{for(let i=0;i<(winter?0:15);i++){const a=i*2.4,h=.9*(i/15),d=.95*Math.sqrt(1-Math.pow(h/.95-.25,2)*.6);k.p.put(geo.ball(1),L[i%3],cos(a)*d*.8,h,sin(a)*d*.8,[.50,.40,.50],0,q()*3)}if(!winter)k.p.put(geo.ball(1),L[1],0,1.05,0,[.65,.45,.65]);for(let i=0;i<7;i++){const a=i*TAU/7;k.p.beam(0x3a2a3a,[cos(a)*.85,.05,sin(a)*.85],[cos(a)*.85,-.32,sin(a)*.85],.008,1,3);k.g.put(geo.ball(1),RAIN[i],cos(a)*.85,-.40,sin(a)*.85,[.09,.12,.09])}});s.tick(t=>crown.rotation.set(.02*sin(t*.8),0,.025*sin(t*.63)))}
 // Lyhtynaru ostarilta tolpalle ja puulle
 const rope=(A,B,sag,n)=>{const P=u=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u)-sag*4*u*(1-u),lerp(A[2],B[2],u)];for(let i=0;i<n;i++){s.p.beam(0x2a2030,P(i/n),P((i+1)/n),.010,1,3);const p=P((i+.5)/n);s.g.put(geo.ball(0),RAIN[i%7],p[0],p[1]-.07,p[2],.06)}};
 {const a=at(690,570),b=at(850,570);rope([a[0],2.35,a[1]],[-.7,2.9,-5.1],.35,12);rope([-.7,2.9,-5.1],[b[0],2.55,b[1]],.4,15)}
 // Kyyhkyt säikkyvät pelaajaa ja palaavat
 for(let i=0;i<5;i++){const bx=[-.9,-.2,.7,1.7,-1.6][i],bz=[.6,1.1,.3,1.9,2.0][i],b=s.move(bx,.04,bz,k=>{const c=[0x8a90a4,0x9aa0b4,0xb8a8a0,0x7a8298,0xf0f0f4][i];k.p.put(geo.ball(1),c,0,.14,0,[.085,.085,.14]);k.p.put(geo.ball(1),blend(c,0x3a7a6a,.5),0,.24,.09,[.055,.075,.055]);k.p.put(geo.ball(1),c,0,.30,.11,.055);k.p.put(geo.cyl(0,5),0xe8a040,0,.29,.18,[.016,.05,.016],PI/2);k.p.box(blend(c,0x3a3a4a,.4),0,.15,-.17,.09,.02,.14);for(const e of[-1,1])k.p.beam(0xe07050,[e*.03,.07,0],[e*.03,0,.02],.009,1,3)}),w=[-1,1].map(e=>s.move(0,0,0,k=>k.p.sheet(3,2,(u,v)=>[e*.30*u,.02*sin(u*PI),-.10+.18*v*(1-u*.4)],0x9aa0b4)));let off=-9;
  s.tick((t,e)=>{const p=e.player;if(t-off>6&&p&&hypot(p[0]-bx,p[1]-bz)<1.5)off=t;const q=(t-off)/4.5,fly=q>=0&&q<1,up=fly?sin(q*PI):0,go=fly?(q<.5?q*2:2-q*2):0,x=bx+go*(i%2?-2.4:2.2),z=bz-go*1.8;b.position.set(x,.04+2.6*up,z);const peck=fly?0:max(0,sin(t*3+i*1.7))**4;b.rotation.set(.55*peck,fly?(q<.5?-2.2:.9)*(i%2?1:-1):sin(t*.35+i)*1.6,0,'YXZ');w.forEach((o,j)=>{o.visible=fly;o.position.set(x,.04+2.6*up+.17,z);o.rotation.set(0,b.rotation.y,(j?1:-1)*.9*sin(t*26))})})}
})}
const SITTER=[{...someone(82),beard:{type:'pitkä',color:0x7a4a22,length:.2},hold:undefined},{...someone(311),hat:{type:'cap',color:0xffd84a,second:0x3f7a8a},hold:undefined}];
export function tori(view){
 const {scene}=view,live=[],crowd=[],env={night:0,beat:0,player:null};let season,time=0,built=false,cat,glow;
 function clear(){for(const c of crowd.splice(0))c.f.dispose();cat?.dispose();cat=null;for(const m of live.splice(0)){m.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});m.root.removeFromParent()}for(const c of scene.children.filter(o=>o.name==='torin-väki'))c.removeFromParent()}
 function build(){const winter=season==='winter',X=TORI[0]/20,Z=TORI[1]/20;for(const m of[ground(winter),props(winter,season)]){m.root.position.set(X,0,Z);m.root.name='tori';scene.add(m.root);live.push(m)}live[0].root.traverse(o=>{if(o.isMesh)o.castShadow=false});
  const warm=r=>winter?{...r,hat:{type:'beanie',color:0xe2504c,second:0xfff4d8}}:r,put=(r,x,y,ry,act,h=0)=>{const f=folk(warm(r)),[a,b]=at(x,y);f.root.position.set(X+a,h,Z+b);f.root.rotation.y=ry;f.root.name='torin-väki';scene.add(f.root);crowd.push({f,act})};
  put(SITTER[0],727,604,.25,'sit',.02);put(SITTER[1],745,604,-.35,'sit',.02);put({...someone(57),hold:undefined},778,574,.75,'puuska');
  cat=critters.cat({id:'tori'});cat.root.name='torin-väki';scene.add(cat.root);
  if(!glow&&typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#ffffff66');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);glow=new T.Mesh(new T.PlaneGeometry(7,6).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:0xff9a3a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));const [a,b]=at(790,590);glow.position.set(X+a,.05,Z+b);glow.renderOrder=1;scene.add(glow)}
  built=true}
 return{update({world,player,frame:{environment:e}},dt){
   if(!world.PLACES.some(p=>p.id==='spuge'))return;
   if(!built||season!==e.season){season=e.season;clear();build()}
   time+=e.reduceFx?dt*.4:dt;const near=hypot(player.x-TORI[0]/20,player.z-TORI[1]/20)<34;for(const m of live)m.root.visible=near;for(const c of crowd)c.f.root.visible=near;cat.root.visible=near;if(!near)return;
   env.night=e.night;env.player=[player.x-TORI[0]/20,player.z-TORI[1]/20];for(const m of live)m.tick(time,env);for(const [i,c] of crowd.entries())c.f.step(dt,0,c.act,i*.4);
   // Kulkukissa kiertää ostarin edustaa
   const q=(time*.02)%1,out=q<.5,u=out?q*2:2-q*2,walk=fr(time*.02*4)<.7;cat.root.position.set(TORI[0]/20-4.6+9.2*u,.03,TORI[1]/20-4.75);cat.root.rotation.y=out?PI/2:-PI/2;cat.step(dt,walk?.37:.37);
   if(glow)glow.material.opacity=(.10+.5*e.night)*(1+.1*sin(time*11)+.08*sin(time*23))},
  dispose(){clear();if(glow){glow.removeFromParent();glow.geometry.dispose();glow.material.map.dispose();glow.material.dispose();glow=null}}};
}
export const models=()=>[()=>{const root=new T.Group();root.add(mall());const a=ground(false),b=props(false,'summer');root.add(a.root,b.root);root.scale.setScalar(.12);const box=new T.Group();box.add(root);let t=0;return{root:box,step(dt){b.tick(t+=dt,{night:0,player:null})},dispose(){box.removeFromParent()}}}].map(f=>f());
