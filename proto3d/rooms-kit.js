// Sisätilojen yhteiset osat: koordinaatit, huoneen kuori ja pienet kalusteet (rooms.js, rooms-kyla.js).
import {geo,seeded} from './astra-kit.js';
import {blend} from './puppet.js';
import {RAIN} from './folk-cast.js';

const {sin,cos,min,PI,floor}=Math,TAU=PI*2;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const X=x=>(x-400)/36,Z=y=>(y-346)/36;
export const BACK=-4.9,LEFT=-11.1,RIGHT=11.1,FRONT=4.9;
// Sama siirto kaikille vahoille
export const at=(s,x,y,z,ry,fn)=>s.p.inside(x,y,z,ry,()=>s.g.inside(x,y,z,ry,()=>s.u.inside(x,y,z,ry,()=>s.c.inside(x,y,z,ry,fn))));
export const bottle=(k,c,x,y,z,h=.34,r=.055)=>{k.put(geo.cyl(1,7),c,x,y+h*.32,z,[r,h*.64,r]);k.put(geo.cyl(.45,7),c,x,y+h*.72,z,[r,h*.18,r]);k.put(geo.cyl(1,6),c,x,y+h*.90,z,[r*.42,h*.22,r*.42])};
export const mug=(s,x,y,z)=>{s.p.put(geo.cyl(1.05,9),0xf0a52a,x,y+.10,z,[.065,.18,.065]);s.p.put(geo.ball(1),0xfff6e0,x,y+.20,z,[.075,.045,.075]);s.p.put(geo.ring(.2,8),0xe8dcc0,x+.085,y+.10,z,[.05,.05,.05])};
export const candle=(s,fx,x,y,z,h=.2,i=0)=>{s.p.put(geo.cyl(1,7),0xfff2d6,x,y+h/2,z,[.035,h,.035]);const f=s.move(x,y+h+.05,z,k=>k.g.put(geo.ball(1),0xffc84a,0,0,0,[.028,.06,.028]));s.tick(t=>f.scale.set(1,1+.22*sin(t*13+i*2)+.1*sin(t*29+i),1));fx.glow(x,y+h+.06,z,0xffa040,.75,.55,i)};
export function table(s,fx,x,z,r=.78,cloth=0x8a3a4a,i=0){s.p.put(geo.cyl(1,16),0x5a3420,x,.76,z,[r,.09,r]);s.p.put(geo.cyl(1,16),cloth,x,.815,z,[r*.86,.02,r*.86]);s.p.put(geo.cyl(.7,8),0x3e2416,x,.38,z,[.11,.74,.11]);s.p.put(geo.cyl(.5,10),0x3e2416,x,.05,z,[.40,.09,.40]);candle(s,fx,x,.83,z,.12,i)}
export function stool(s,x,z,h=.52,c=0xb14547){s.p.put(geo.cyl(1,12),0x3a241a,x,h,z,[.27,.05,.27]);s.p.put(geo.ball(1),c,x,h+.05,z,[.25,.075,.25]);for(let j=0;j<3;j++){const a=j*TAU/3;s.p.beam(0x5a3a26,[x+cos(a)*.24,0,z+sin(a)*.24],[x+cos(a)*.12,h,z+sin(a)*.12],.026)}}
// Huoneen kuori: lattia, takaseinä ja vasen seinä. Etu- ja oikea puoli ovat auki.
export function shell(s,{floor:F,wall,skirt,panel=0,panelH=1.15,top=3.5,rim=0x2a1f38,left:L=LEFT,right:R=RIGHT,logs}){
 const W=R-L,cx=(L+R)/2;s.p.box(rim,cx,-.27,0,W+.3,.5,10.1);s.p.sheet(F.n||44,F.m||20,(u,v)=>[lerp(L,R,u),0,lerp(BACK,FRONT,v)],F.color);
 if(logs){ // Hirret: joka toinen kerros on toisella seinällä puolta väliä ylempänä, välissä sammal
  const n=Math.round(top/.36),q=seeded(9),part=(A,B,k)=>{for(let i=0;i<k;i++){const P=u=>A.map((v,o)=>lerp(v,B[o],u));s.p.beam(blend(logs[floor(q()*logs.length)],0x2a1810,.14*q()),P(i/k),P((i+1)/k),.205,1,8)}};
  s.p.sheet(1,1,(u,v)=>[lerp(L,R,u),top*v,BACK-.02],0x4c5230);s.p.sheet(1,1,(u,v)=>[L-.02,top*v,lerp(FRONT,BACK,u)],0x4c5230);
  for(let j=0;j<n;j++){part([L-.42,.18+j*.36,BACK-.06],[R,.18+j*.36,BACK-.06],6);part([L-.06,.36+j*.36,BACK-.40],[L-.06,.36+j*.36,FRONT],5);s.p.put(geo.disc(10),0xd8a868,L-.43,.18+j*.36,BACK-.06,.17,0,-PI/2);s.p.put(geo.disc(10),0xd8a868,L-.06,.36+j*.36,FRONT+.01,.17)}
  s.p.box(skirt,cx,top+.12,BACK-.06,W+.7,.16,.5);s.p.box(skirt,L-.06,top+.12,0,.5,.16,10.3);return}
 const w=(u,v,x,y,z)=>typeof wall==='function'?wall(u,v,x,y,z):wall,nw=Math.round(W*2);
 s.p.sheet(nw,12,(u,v)=>[lerp(L,R,u),top*v,BACK],w);s.p.sheet(20,12,(u,v)=>[L,top*v,lerp(FRONT,BACK,u)],w);
 s.p.box(rim,cx,top/2,BACK-.14,W+.3,top,.26);s.p.box(rim,L-.14,top/2,0,.26,top,10.1);s.p.box(skirt,cx,top+.05,BACK-.08,W+.4,.13,.42);s.p.box(skirt,L-.08,top+.05,0,.42,.13,10.2);
 if(panel){for(let i=0,n=floor(W/.665);i<=n;i++)if(L+.33+i*.665<R)s.p.box(blend(panel,0x1c1018,(i%3)*.09),L+.33+i*.665,panelH/2,BACK+.05,.63,panelH,.09);for(let i=0;i<15;i++)s.p.box(blend(panel,0x1c1018,(i%3)*.09),L+.05,panelH/2,BACK+.33+i*.665,.09,panelH,.63)}
 s.p.box(skirt,cx,panel?panelH+.04:.10,BACK+.07,W-.1,panel?.10:.20,.15);s.p.box(skirt,L+.07,panel?panelH+.04:.10,0,.15,panel?.10:.20,9.7)}
export const mat=(s,D,c1,c2)=>{const [x,y]=[400,484];s.c.sheet(12,6,(u,v)=>[X(x)+(u-.5)*2.4,.025,Z(y)-.25+(v-.5)*1.1],(u,v)=>(floor(u*12)+floor(v*6))%2?c1:c2)};
export const frame=(s,x,y,z,w,h,c=0x7a4a26)=>{for(const e of[-1,1]){s.p.box(c,x+e*w/2,y,z,.09,h+.09,.10);s.p.box(c,x,y+e*h/2,z,w+.09,.09,.10)}};
export const paper=(s,x,y,z,w,h,c,i=0,ink=0x5a4a6a)=>{s.p.box(c,x,y,z,w,h,.02,0,0,(i%3-1)*.09);for(let j=0;j<3;j++)s.p.box(ink,x-.02*j,y+h*(.24-j*.2),z+.015,w*(.7-.12*j),h*.055,.01,0,0,(i%3-1)*.09);s.g.put(geo.ball(0),RAIN[i%7],x,y+h*.42,z+.03,.03)};
export const garland=(s,A,B,sag,n,fn)=>{const P=u=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u)-sag*4*u*(1-u),lerp(A[2],B[2],u)];for(let i=0;i<n;i++){s.p.beam(0x2a2030,P(i/n),P((i+1)/n),.012,1,4);fn(P((i+.5)/n),i)}};
export const plant=(s,x,z,i,h=1.5)=>{s.p.put(geo.cyl(1.25,12),[0xd8754a,0x4f8ac8][i%2],x,.26,z,[.30,.52,.30]);s.p.put(geo.ring(.14,14),0xfff0d0,x,.48,z,[.37,.37,.37],PI/2);const g=s.move(x,.5,z,k=>{const r=seeded(40+i);for(let j=0;j<13;j++){const a=j*2.4,q=.35+.5*r(),y=h*(.35+.65*r());k.p.sheet(5,1,(u,v)=>{const w=.13*sin(PI*min(1,u+.08))*(v-.5)*2;return[cos(a)*q*u-sin(a)*w,y*Math.sin(u*PI*.62),sin(a)*q*u+cos(a)*w]},blend(0x2f8a4a,0x9adf5a,r()));k.p.sheet(5,1,(u,v)=>{const w=.13*sin(PI*min(1,u+.08))*(.5-v)*2;return[cos(a)*q*u-sin(a)*w,y*Math.sin(u*PI*.62),sin(a)*q*u+cos(a)*w]},blend(0x2a7a44,0x7ac84a,r()))}});s.tick(t=>g.rotation.set(.03*sin(t*.7+i),0,.04*sin(t*.9+i*2)))};
