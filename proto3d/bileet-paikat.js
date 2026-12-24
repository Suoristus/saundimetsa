// Bilepaikat 3D:nä: kotibileet, metsä, klubi, festari ja ulkomaan teemat. Kartta tulee pelistä (js/party.js, P.M),
// tämä antaa sille maan, seinät, lavat ja esineet. 36 pelin yksikköä = 1 metri, kartan keskipiste on origo.
import * as T from './lib/three.module.js';
import {clay,geo,letters,mandala,mats,peekable,picture,sculpt,seeded,tiedye} from './astra-kit.js';
import {buildings,props,bulbs,flames,lantern,mushroom,pennants,speakers} from './astra-models.js';
import {birch,pine,spruce,spread} from './astra-land.js';
import {buildStage,camel,palm,venues} from './gig-venues.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,INK=0x231a33,CREAM=0xfff0cf,WOOD=0x7a4a30,GOLD=0xffc24a;
export const K=36,NEON=[0x7dff6a,0xc66bff,0xffb347,0x4fc3ff];
const q=new T.Color(),tone=(c,k)=>q.set(c).multiplyScalar(k).getHex(),num=s=>typeof s==='number'?s:q.set(s).getHex(),hash=(a,b=0)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-floor(n)};
const inside=(z,x,y,m=0)=>x>z.x-m&&x<z.x+z.w+m&&y>z.y-m&&y<z.y+z.h+m;

// Paikan ilme: maa, polku, tanssialue, yön värit ja puulajit.
export const LOOK={
 livingroom:{ground:0x1a1526,bg:0x120d1e,hemi:[0xffe6c4,0x6a4a5a,1.55],sun:[0xffd6a0,1.1],trees:[]},
 club:{ground:0x120e1e,bg:0x08060f,hemi:[0xb49cff,0x3a2858,.95],sun:[0xb8a4ff,.55],trees:[]},
 forest:{ground:0x4f7f44,path:0x9a7048,floor:0x8a6844,bg:0x0c1c1c,hemi:[0x9fb4ff,0x3a5a42,1.05],sun:[0xb4c4ff,1.15],trees:['pine','pine','birch','spruce']},
 festival:{ground:0x5a8844,path:0xa87c50,floor:0x94704a,bg:0x141a2c,hemi:[0xb8a8ff,0x4a5a48,1.1],sun:[0xffc0a0,1.1],trees:['pine','birch','spruce']},
 desert:{ground:0xc89058,path:0xb07a48,floor:0x9a4a38,bg:0x1c1230,hemi:[0xb0a4ff,0x7a5a4a,1.1],sun:[0xffc8a0,1.1],trees:['rockpile']},
 jforest:{ground:0x3f6f4c,path:0x8f9088,floor:0xa8a868,bg:0x0c1a20,hemi:[0xa8d8e0,0x3a5a4a,1.1],sun:[0xb8e0ff,1.05],trees:['bamboo','cedar']},
 beach:{ground:0xdcbc84,path:0xc8a26c,floor:0xa07a54,bg:0x141a44,hemi:[0xc8b0ff,0x7a6a6a,1.15],sun:[0xffb890,1.15],trees:['palm']},
 mountain:{ground:0xbccbd8,path:0x8a8a90,floor:0x6a6e7a,bg:0x101a3a,hemi:[0xc0d4ff,0x5a6a78,1.1],sun:[0xc8dcff,1.1],trees:['spruce']},
 turkki:{ground:0x6f7560,path:0x9a8a6a,floor:0x5a5058,bg:0x080c24,hemi:[0xb0b8ff,0x5a5a58,1.05],sun:[0xc0c8ff,1.1],trees:['pine','spruce']}
};
export const look=id=>LOOK[id]||LOOK.forest;

// ---------- pienet esineet
const post=(s,x,z,h,r=.07,c=WOOD)=>s.p.beam(c,[x,0,z],[x,h,z],r,.85,7);
const bottle=(s,x,y,z,c)=>{s.g.put(geo.cyl(.9,6),c,x,y+.12,z,[.05,.24,.05]);s.g.put(geo.cyl(1,5),c,x,y+.28,z,[.02,.1,.02])};
const plank=(s,c,w,h,d,x,y,z,n)=>{for(let i=0;i<n;i++)s.p.box(tone(c,.82+.34*hash(i,c%97)),x-w/2+w*(i+.5)/n,y,z,w/n*.94,h,d)};
// Koju: tiski, raidallinen katos ja tavara tiskillä. goods(s) piirtää tarjottavan.
function stall(c,roof,goods,w=2,sign){return sculpt(s=>{
 plank(s,c,w,.95,.1,0,.48,.42,7);s.p.box(0xe0b070,0,.98,.34,w+.14,.07,.5);for(const x of [-w/2,w/2]){post(s,x,.4,2.05);post(s,x,-.5,2.35)}
 plank(s,tone(c,.75),w,1.2,.08,0,.6,-.52,6);const n=8;
 for(let i=0;i<n;i++)s.c.sheet(1,4,(u,v)=>[-w/2-.18+(w+.36)*(i+u)/n,2.45-.5*v-(v>.9?.16:0),-.66+1.5*min(1,v*1.1)],i%2?roof:CREAM);
 goods(s);if(sign)letters(s.g,sign,0xffe07a,0,1.86,.92,.05,.03);s.g.put(geo.ball(1),0xffd890,0,1.86,.1,.09);s.lamp(0,1.8,.7,0xffc070,.8,6);
})}
const tray=(s,x,c,n=5)=>{s.p.put(geo.cyl(1,12),0xb9c4cc,x,1.03,.36,[.26,.03,.2]);for(let i=0;i<n;i++)s.p.put(geo.cyl(1,10),tone(c,.85+.08*i),x,1.06+i*.035,.36,[.2,.03,.16])};
const pot=(s,x,c)=>{s.p.put(geo.cyl(1.05,12),0x4a4a58,x,1.2,.34,[.24,.36,.24]);s.p.put(geo.disc(12),c,x,1.36,.34,.23,-PI/2);s.p.beam(0xc9a060,[x+.05,1.35,.34],[x+.25,1.75,.3],.018)};
export function tent(c){const a=num(c),b=tone(a,.68);return sculpt(s=>{
 for(const k of [-1,1])s.c.sheet(4,4,(u,v)=>[k*(.95*(1-v))+k*.05*sin(v*PI),1.35*v-.06*sin(u*PI)*v,(u-.5)*2.1],(u,v)=>v>.72?tone(a,1.18):floor(u*4)%2?a:b);
 for(const z of [-1.05,1.05]){s.c.sheet(4,4,(u,v)=>{const x=(u-.5)*1.9*(1-v);return[x,1.33*v,z]},(u,v)=>z>0&&abs(u-.5)<.27&&v<.74?0x241a34:b);s.p.beam(0xb7bac6,[0,0,z*1.04],[0,1.42,z*1.04],.02)}
 s.g.put(geo.ball(0),0xffd890,0,.6,.7,.06);s.p.put(geo.ball(1),0x3f7f8a,.95,.15,1.25,[.34,.14,.14],0,.5);
})}
function gate(text){return sculpt(s=>{for(const x of [-1.35,1.35]){s.p.tube((a,y)=>tone(0x7a5236,.8+.3*hash(floor(y*6),x)),[[x,0,0],[x*1.04,1.4,.03],[x*.98,2.8,0]],.15,.11,7,8);mushroom(s,x*1.3,.35,.5,.24,x<0?0xff4fd8:0x7dff6a);lantern(s,x*.72,2.5,.16,x<0?0xffa63a:0x43e0ff,.32,.15)}
 plank(s,0xa8763e,3.3,.5,.12,0,2.72,0,1);s.p.box(0x7a5236,0,3.02,0,3.6,.1,.2);letters(s.g,text,0xffe07a,0,2.72,.08,.062,.04);pennants(s,[-1.4,2.42,.05],[1.4,2.42,.05],.2,9);bulbs(s,[-1.6,3.1,.1],[1.6,3.1,.1],-.25,11);s.lamp(0,2.2,.9,0xffd890,1,8)})}
function generator(){const m=props.astra_aggregaatti();m.root.scale.setScalar(.6);return m}
const scaled=(make,k,t)=>{const m=make(t),w=new T.Group();w.add(m.root);m.root.scale.setScalar(k);return{...m,root:w,lamps:m.lamps.map(l=>({...l,x:l.x*k,y:l.y*k,z:l.z*k,reach:l.reach*.9}))}};
function mixer(){return sculpt(s=>{for(const x of [-.85,.85])for(const z of [-.5,.45])post(s,x,z,2.1,.035,0x6d6a84);s.c.sheet(6,3,(u,v)=>[(u-.5)*2,2.12+.14*sin(u*PI),-.6+v*1.2],(u)=>floor(u*6)%2?0x5b3fa0:0x3a2a6a);
 s.p.box(0x3a3648,0,.45,0,1.5,.9,.6);s.p.box(0x55506a,0,.95,.02,1.6,.1,.75,.12);for(let i=0;i<12;i++){s.g.box(i%5?0x7dff6a:0xffd84a,-.66+i*.12,1.04,-.12+.06*(i%3),.05,.02,.1);s.p.box(0xc8c4d8,-.66+i*.12,1.03,.16,.03,.03,.16)}
 s.p.box(0x2a2638,.35,1.25,-.28,.5,.34,.03,-.2);s.g.box(0x8fe0ff,.35,1.25,-.262,.44,.28,.01,-.2);s.lamp(0,1.6,.2,0xb48cff,.6,5)})}
const infoboard=()=>props.astra_infotaulu();
function sofa(c,w=1.9){return sculpt(s=>{s.p.box(c,0,.28,0,w,.36,.8);s.p.box(tone(c,1.14),0,.68,-.34,w,.62,.22);for(const k of [-1,1]){s.p.box(tone(c,.86),k*w*.52,.42,0,.2,.52,.84);s.p.box(tone(c,1.24),k*w*.23,.5,.06,w*.43,.14,.62)}s.c.put(geo.ball(1),GOLD,-w*.33,.72,-.05,[.2,.18,.09],-.3,.3);s.c.put(geo.ball(1),0x4fb0a8,w*.33,.7,-.05,[.19,.17,.09],-.3,-.4)})}
function plant(){return sculpt(s=>{s.p.beam(0xc46a3f,[0,0,0],[0,.42,0],.19,1.25,8);for(let i=0;i<9;i++)s.c.inside(0,.42,0,i*TAU/9,()=>s.c.sheet(4,2,(u,v)=>[u*.55,.95*sin(u*2)-.15*u,(v-.5)*.24*sin(PI*min(1,u+.1))],i%2?0x4fa05a:0x3a8a50))})}
function bed(){return sculpt(s=>{s.p.box(WOOD,0,.2,0,2.3,.3,1.7);s.c.box(CREAM,0,.42,0,2.2,.22,1.6);s.c.sheet(8,5,(u,v)=>[-.35+u*1.5,.55+.05*sin(u*9+v*5),-.84+v*1.7],(u,v)=>(floor(u*4)+floor(v*4))%2?0x7a3fb0:0xc66bff);s.c.put(geo.ball(1),0xffffff,-.82,.6,-.38,[.26,.12,.36]);s.c.put(geo.ball(1),0xffe0f0,-.82,.6,.4,[.26,.12,.36]);s.p.box(tone(WOOD,1.2),-1.18,.62,0,.1,1.05,1.75);
 for(let i=0;i<9;i++)s.c.put(geo.ball(1),[0xd9536f,0x3f8a8c,0x3a3a5a,0xffb347][i%4],.35+.5*hash(i),.72+.05*i%.2,-.5+1.1*hash(i,2),[.3,.1,.22],0,i)})}
function fridge(){return sculpt(s=>{s.p.box(0xf2ead2,0,.95,0,.8,1.9,.7);s.p.box(0xd8ceb2,0,1.28,.36,.78,.02,.02);for(const y of [1.05,1.5])s.p.box(0x9aa0aa,.3,y,.38,.04,.26,.05);for(let i=0;i<7;i++)s.g.box(NEON[i%4],-.25+.5*hash(i),.5+1.2*hash(i,4),.36,.09,.09,.015,0,0,hash(i,7));bottle(s,-.2,1.9,0,0x7dff6a);bottle(s,.05,1.9,.1,0xffb347)})}
function tap(){return sculpt(s=>{s.p.box(0x6f8f96,0,.44,0,2.6,.88,.62);for(let i=0;i<4;i++){s.p.box(0x86a6ac,-.98+i*.65,.44,.32,.58,.74,.03);s.p.box(CREAM,-.8+i*.65,.62,.345,.04,.14,.02)}s.p.box(0xe0c8a0,0,.91,0,2.7,.06,.68);s.p.box(0xb9c4cc,.2,.93,.02,.7,.05,.42);s.p.tube(0xd8dce4,[[.2,.94,-.2],[.2,1.3,-.2],[.2,1.28,.05]],.03);
 for(let i=0;i<7;i++)s.p.put(geo.cyl(.8,8),[0xd9536f,0xffc24a,0x4fb0a8,CREAM][i%4],-1.1+i*.13+(i>3?.9:0),1.01,.05*sin(i*3),[.05,.14,.05]);s.p.box(0x2a2638,-.8,.93,0,.5,.03,.45);for(const x of [-.92,-.68])s.g.put(geo.ring(.12,12),0xff7a3a,x,.955,0,.09,PI/2);s.lamp(0,1.7,.6,0xffe0b0,.6,5)})}
function fusebox(){return sculpt(s=>{s.p.box(0x5a5a68,0,1.35,0,.62,.8,.16);s.p.box(0x72728a,.0,1.35,.09,.54,.72,.03);for(let i=0;i<8;i++)s.p.box(i===5?0xd9443c:0x2a2638,-.18+(i%4)*.12,1.5-.22*floor(i/4),.115,.06,.12,.03);s.g.plate([.03,.16,-.09,-.02,-.01,-.02,-.03,-.16,.09,.03,.01,.03],.02,0xffd84a,0,1.14,.11,.7);s.p.beam(0x3a3648,[0,1.75,0],[0,2.5,0],.035)})}
const DJTOP=(s,y,w)=>{for(const k of [-1,1]){s.p.box(0x2c2838,k*w*.31,y+.05,0,.5,.1,.46);s.p.put(geo.cyl(1,16),0x15121f,k*w*.31,y+.12,0,[.19,.03,.19]);s.g.put(geo.ring(.07,16),k<0?0xff4fd8:0x43e0ff,k*w*.31,y+.135,0,.18,PI/2)}s.p.box(0x474357,0,y+.06,0,.4,.12,.46);for(let i=0;i<4;i++)s.g.box(NEON[i],-.13+i*.088,y+.13,.04,.035,.02,.22);s.p.box(0x8b8d9c,0,y+.3,.27,.5,.34,.03,.2);s.p.put(geo.disc(10),0x7dff6a,0,y+.31,.295,.07,.2)};
// DJ-pöytä, yleisö +Z:ssa. Kangas saa paikan värit.
function booth(y,cloth,w=2){return sculpt(s=>{s.p.box(0x7a4a30,0,y+.94,0,w,.08,.7);for(const x of [-w*.46,w*.46])s.p.box(0x4a3040,x,y+.45,0,.08,.9,.6);s.u.sheet(16,4,(u,v)=>[(u-.5)*w*1.02,y+.94-.9*v,.37+.03*sin(u*46)*v],(u,v)=>v>.78?cloth[2]:hypot((u-.5)*w,(v-.45)*.9)<.24?0xfff0cf:cloth[floor(u*8)%2]);DJTOP(s,y+.98,w)})}
function triangle(){return sculpt(s=>{const L=[-2.3,0,-.9],R2=[2.3,0,-.9],top=[0,4.4,-.7];
 s.p.box(0x5a4038,0,.18,-.2,4.6,.36,2.6);for(let i=0;i<10;i++)s.p.box(tone(0x8a5a38,.8+.4*hash(i)),-2.07+i*.46,.38,-.2,.43,.05,2.6);
 for(const [a,b] of [[L,top],[R2,top],[L,R2]])s.p.beam(0x8a5a38,a,b,.1);s.u.sheet(10,10,(u,v)=>{const w=2.15*(1-v);return[(u-.5)*2*w,.2+4*v,-.95-.12*sin(u*PI)]},(u,v)=>NEON[(floor(v*9)+floor(abs(u-.5)*7))%4]);
 s.g.put(geo.ring(.05,24),0xffe07a,0,1.7,-.76,.62);s.g.put(geo.ball(1),0xfff0cf,0,1.7,-.78,[.24,.14,.05]);bulbs(s,[-2.3,.1,-.75],[0,4.4,-.6],0,14);bulbs(s,[0,4.4,-.6],[2.3,.1,-.75],0,14);
 for(const x of [-2,2])flames(s,x,.42,.7,.32);s.lamp(0,2.4,.8,0xffa04a,1.2,9);s.lamp(-2,1.2,1.2,0xff8a3a,.6,6)})}

// Teemakoristeet: laji → tekijä (s, siemen). Koordinaatit malliin nähden.
const TH={
 camel:(s,n)=>camel(s,0,0,n,n%2?0xb98a52:0xc79a5e),yak:(s,n)=>s.p.inside(0,0,0,n,()=>{const k=s.p,c=0x4a3024;k.put(geo.ball(1),c,0,1,0,[.95,.55,.5]);k.put(geo.ball(1),tone(c,1.25),0,.62,0,[.9,.34,.46]);for(const [a,b] of [[-.55,.24],[-.55,-.24],[.55,.24],[.55,-.24]])k.beam(tone(c,.7),[a,.7,b],[a,0,b],.11,.9,6);k.put(geo.ball(1),c,1.02,1.1,0,[.32,.28,.25]);k.put(geo.ball(1),0xc8b0a0,1.26,1,0,[.12,.13,.15]);for(const z of [-1,1])k.tube(0xece4cc,[[1,1.32,z*.18],[1.05,1.4,z*.48],[1.05,1.72,z*.55]],.05,.015);k.box(0xd9443c,0,1.5,0,.7,.07,.8);k.box(GOLD,0,1.55,0,.4,.05,.82)}),
 goat:(s,n)=>s.p.inside(0,0,0,n,()=>{const k=s.p,c=0xe8e0d0;k.put(geo.ball(1),c,0,.62,0,[.42,.25,.22]);for(const [a,b] of [[-.25,.12],[-.25,-.12],[.25,.12],[.25,-.12]])k.beam(tone(c,.8),[a,.5,b],[a,0,b],.045,.8,5);k.put(geo.ball(1),c,.46,.92,0,[.19,.15,.12]);k.beam(c,[.3,.7,0],[.42,.9,0],.1);k.put(geo.cyl(.05,5),0xb8a890,.52,.72,0,[.05,.18,.05],PI);for(const z of [-1,1])k.tube(0x8a7a60,[[.42,1.04,z*.06],[.34,1.24,z*.1],[.2,1.28,z*.12]],.03,.01);k.put(geo.ball(0),GOLD,.36,.68,0,.05)}),
 rock:(s,n)=>{s.p.put(geo.ball(1),()=>tone(0x8a8078,.8+.4*hash(n++)),0,.28,0,[.6,.42,.5],0,n);s.p.put(geo.ball(1),()=>tone(0x9a9086,.8+.4*hash(n++)),.42,.16,.26,[.3,.22,.28],0,n)},
 tent:s=>{for(let i=0;i<6;i++)s.c.sheet(1,3,(u,v)=>[-1.5+(i+u)*.5,1.75-.5*abs((i+u)/3-1)-.9*v*v,-.9+v*2],i%2?0x5a2a28:0xc8553a);for(const x of [-1.4,0,1.4])post(s,x,.85,x?1.05:1.3,.04);s.c.sheet(4,3,(u,v)=>[(u-.5)*2.2,.03,(v-.4)*1.5],(u,v)=>(floor(u*4)+floor(v*3))%2?0xd9536f:GOLD);for(let i=0;i<4;i++)s.c.put(geo.ball(1),NEON[i],-.8+i*.5,.14,-.1,[.24,.12,.2]);lantern(s,0,1.2,.4,0xffa63a,.2,.13);s.lamp(0,1,.6,0xffa050,.6,5)},
 cactus:s=>{s.p.put(geo.cyl(.85,8),0x3f8a4a,0,.7,0,[.18,1.4,.18]);s.p.put(geo.dome(8),0x4a9a54,0,1.4,0,.155);for(const k of [-1,1]){s.p.beam(0x3f8a4a,[0,.6+.15*k,0],[k*.42,.66+.15*k,0],.1);s.p.beam(0x4a9a54,[k*.42,.62+.15*k,0],[k*.42,1.15+.12*k,0],.1,.8)}s.u.put(geo.ball(0),0xff5fa8,0,1.58,0,.1)},
 rugs:(s,n)=>{s.c.sheet(8,6,(u,v)=>[(u-.5)*2.4,.025,(v-.5)*1.7],(u,v)=>{const e=min(u,1-u,v,1-v);return e<.1?GOLD:e<.22?0x7a1f34:(floor(u*8)+floor(v*6))%2?0xb8323f:0x3f7a8a});for(let i=0;i<4;i++)s.c.put(geo.ball(1),NEON[i],cos(i*1.6+n)*.7,.13,sin(i*1.6+n)*.5,[.27,.12,.22],0,i);s.p.put(geo.cyl(.7,8),0xd8a040,0,.16,0,[.1,.26,.1]);s.p.tube(0xd9536f,[[0,.2,0],[.4,.1,.2],[.7,.06,-.1]],.014)},
 torii:s=>{const r=0xd9443c;for(const k of [-1,1]){s.p.beam(r,[k*.95,0,0],[k*.86,2.3,0],.1,.9,9);s.p.box(0x2b2838,k*.95,.1,0,.3,.2,.3)}s.p.box(r,0,1.86,0,2.3,.12,.15);s.p.box(r,0,2.28,0,2.6,.13,.2);s.p.box(0x2b2838,0,2.4,0,2.9,.1,.28);s.p.box(0x2b2838,0,2.07,.02,.24,.28,.1);lantern(s,-.5,1.8,0,0xff7a5a,.15,.14);lantern(s,.5,1.8,0,0xffe0a0,.15,.14);s.lamp(0,1.6,.5,0xffb080,.6,5)},
 stonelan:s=>{s.p.put(geo.cyl(.8,6),0x8f938f,0,.3,0,[.15,.6,.15]);s.p.put(geo.cyl(1.2,6),0x9a9e98,0,.66,0,[.24,.12,.24]);s.g.box(0xffd28a,0,.85,0,.24,.26,.24);s.p.put(geo.cyl(.2,6),0x858a86,0,1.1,0,[.4,.24,.4]);s.lamp(0,.95,.35,0xffc07a,.5,4)},
 bamb:(s,n)=>{for(let i=0;i<8;i++){const a=i*2.4+n,x=cos(a)*.55*hash(i),z=sin(a)*.55*hash(i,2),h=3+1.8*hash(i,3);s.p.beam((x2,y)=>tone(0x6fae58,floor(y*2.4)%2?.8:1.08),[x,0,z],[x+.25*cos(a),h,z+.25*sin(a)],.055,.7,6);for(let j=0;j<4;j++)s.p.put(geo.ball(0),tone(0x7fc062,.75+.5*hash(i,j)),x+.25*cos(a)+.3*hash(j,i)-.15,h*.55+j*.42,z+.3*hash(i,j+5)-.15,[.36,.1,.2],hash(j)*2,j*2)}},
 sakura:(s,n)=>{s.p.tube(0x5a4038,[[0,0,0],[.12,.9,0],[-.1,1.7,.1]],.15,.08);for(let i=0;i<9;i++){const a=i*2.4+n;s.p.put(geo.ball(1),()=>tone(0xf4a8cc,.86+.3*hash(n++)),-.1+cos(a)*.7*(i?1:0),2.05+.35*sin(i*1.7),sin(a)*.65*(i?1:0),[.58,.44,.55],0,a)}for(let i=0;i<12;i++)s.p.put(geo.disc(5),0xffc8dc,cos(i*2.4)*1.1*hash(i),.03,sin(i*2.4)*1.1*hash(i),.06,-PI/2)},
 pond:s=>{for(let i=0;i<14;i++)s.p.put(geo.ball(0),()=>tone(0x8a8c90,.8+.4*hash(i)),cos(i*TAU/14)*1.35,.07,sin(i*TAU/14)*.95,[.2,.14,.18],0,i);s.p.sheet(12,3,(u,v)=>[cos(u*TAU)*1.3*v,.04,sin(u*TAU)*.9*v],(u,v)=>tone(0x2f7a94,.85+.4*hash(floor(u*12),floor(v*3))));for(let i=0;i<5;i++)s.p.put(geo.disc(8),0x4faa60,cos(i*2)*.7,.055,sin(i*2)*.45,.15,-PI/2);s.u.put(geo.ball(0),0xff9ac8,.3,.1,.2,.08);const f=s.move(0,0,0,k=>k.p.put(geo.ball(1),0xff8a3a,.8,.05,0,[.05,.02,.13]));s.tick(t=>{f.rotation.y=t*.5})},
 fluo:(s,n)=>{post(s,0,0,2.1,.03,0x3a3a44);const f=s.move(0,1.9,0,k=>k.u.sheet(6,3,(u,v)=>[u*1.05,-v*.72*(1-.4*u)+.06*sin(u*7),.07*sin(u*8)],(u,v)=>NEON[(n+floor(v*3))%4]));s.tick(t=>{f.rotation.y=.4*sin(t*1.4+n)})},
 board:(s,n)=>{s.u.put(geo.ball(2),(x,y)=>abs(x)<.05?0xffffff:NEON[n%4],0,.82,0,[.24,.86,.05],-.16);s.p.put(geo.ball(1),0xc8a878,0,.02,.02,[.35,.08,.25])},
 palm:(s,n)=>palm(s,0,0,3+hash(n),n%2?.7:-.7),
 sandcastle:s=>{const c=0xe4c48a;s.p.box(c,0,.18,0,1,.36,.8);for(const x of [-.45,.45])for(const z of [-.35,.35]){s.p.put(geo.cyl(.9,8),tone(c,1.05),x,.34,z,[.17,.68,.17]);s.p.put(geo.cyl(.05,8),tone(c,.9),x,.8,z,[.19,.26,.19])}s.p.put(geo.cyl(.85,8),tone(c,1.1),0,.6,0,[.24,.6,.24]);s.u.sheet(2,1,(u,v)=>[u*.26,1.2-v*.16,0],0xff5fa8);s.p.beam(WOOD,[0,.9,0],[0,1.22,0],.012);s.p.box(0x5a4038,0,.16,.405,.24,.3,.02)},
 stupa:s=>{s.p.box(0xe8e0d0,0,.16,0,1.5,.32,1.5);s.p.box(0xf4eee0,0,.4,0,1.15,.18,1.15);s.p.put(geo.dome(12),0xf8f4e8,0,.48,0,[.52,.6,.52]);s.p.box(0xf0d080,0,1.14,0,.3,.2,.3);for(const a of [0,PI/2,PI,-PI/2])for(const x of [-.06,.06])s.p.inside(0,1.15,0,a,()=>s.p.put(geo.ball(0),INK,x,0,.155,[.028,.02,.01]));for(let i=0;i<5;i++)s.p.put(geo.cyl(.8,8),0xe0a030,0,1.3+i*.09,0,[.15-.024*i,.08,.15-.024*i]);bulbs(s,[0,1.75,0],[1.1,.3,1.1],.1,7,[0x2f7fe0,0xf4f4f4,0xe2504c,0x3fb04a,0xffd84a]);bulbs(s,[0,1.75,0],[-1.1,.3,1.1],.1,7,[0x2f7fe0,0xf4f4f4,0xe2504c,0x3fb04a,0xffd84a]);s.lamp(0,1,.9,0xffdc8c,.5,5)},
 flagpole:(s,n)=>{post(s,0,0,2.7,.035,0x6a5a4a);const f=s.move(0,2.6,0,k=>[0x2f7fe0,0xf4f4f4,0xe2504c,0x3fb04a,0xffd84a].forEach((c,i)=>k.c.sheet(4,1,(u,v)=>[u*.5,-i*.38-v*.34,.05*sin(u*6+i)],c)));s.tick(t=>{f.rotation.y=.35*sin(t*1.6+n)})},
 cairn:(s,n)=>{for(let i=0,y=0;i<5;i++){const r=.38-.065*i;s.p.put(geo.ball(1),()=>tone([0x7e7e88,0x95959e,0x6e6e78][i%3],.9+.2*hash(n++)),.05*sin(i*3),y+r*.42,0,[r,r*.45,r*.85],0,i);y+=r*.8}},
 tritent:(s,n)=>{for(const k of [-1,1])s.u.sheet(5,5,(u,v)=>[k*1.05*(1-v),1.75*v,-.7+u*1.5],(u,v)=>floor(v*5)%2?NEON[n%4]:0x3a2f55);s.c.sheet(3,3,(u,v)=>[(u-.5)*2.1*(1-v),1.75*v,-.7],0x241d38);for(const z of [-.7,.8])s.p.beam(WOOD,[0,0,z],[0,1.8,z],.03);s.g.put(geo.ball(1),0xffb45a,0,.45,0,.13);s.lamp(0,.6,.6,0xffa04a,.6,5)},
 scope:s=>{for(let i=0;i<3;i++)s.p.beam(0x3a3a44,[0,.95,0],[cos(i*TAU/3)*.45,0,sin(i*TAU/3)*.45],.025);s.p.beam(0xe0e0ec,[-.3,.8,.1],[.35,1.4,-.12],.1);s.p.beam(0x4a4a5a,[.35,1.4,-.12],[.45,1.49,-.15],.12);s.g.put(geo.ball(0),0xff5a5a,-.28,.92,.12,.02)},
 logs:s=>{for(const [x,z,a] of [[0,.4,0],[-.6,-.3,1.1],[.6,-.3,-1.1]]){s.p.put(geo.cyl(1,8),0x7a5430,x,.17,z,[.16,.95,.16],0,a,PI/2)}s.p.put(geo.ball(0),0xff7a3a,0,.06,0,.1);flames(s,0,.05,0,.22)}
};
const DECO={
 mush:o=>sculpt(s=>{const c=[0xff4fa3,0x3fb4f0,0xa855e6][o.v|0],h=o.s||1;mushroom(s,0,0,1.75*h,.78*h,c);mushroom(s,.55*h,.3,.8*h,.36*h,NEON[o.v|0]);mushroom(s,-.45*h,.42,.5*h,.24*h,0xffef6a);s.lamp(0,1.2*h,.6,c,.6,5)}),
 ban:o=>sculpt(s=>{const c=NEON[o.c&3],d=NEON[(o.c+2)&3],k=o.s||1,H=2.5*k,W=1.35*k;for(const x of [-W/2,W/2])post(s,x,0,H+.1,.035);s.p.beam(WOOD,[-W/2-.1,H,0],[W/2+.1,H,0],.03);const f=s.move(0,H,0,m=>m.u.sheet(9,14,(u,v)=>[(u-.5)*W*.94,-v*H*.84,.05*sin(v*6)],(u,v)=>{const r=hypot((u-.5)*1.25,(v-.45)*2),a=Math.atan2(v-.45,u-.5);return o.f?(floor(r*7+a/TAU*3+9)%2?c:0x2a1a4a):r<.16?0xfff0cf:r<.62&&sin(a*8)*.12+r<.5?c:v<.08||v>.92?d:0x2e1c54}));s.tick(t=>{f.rotation.x=.035*sin(t*1.3+(o.ph||0))})}),
 dc:()=>sculpt(s=>{const f=s.move(0,1.9,.35,k=>{k.p.put(geo.ring(.07,18),0xe0c890,0,0,0,.34);for(let i=0;i<8;i++){const a=i*TAU/8;k.p.beam(0xf4ecd8,[cos(a)*.33,sin(a)*.33,0],[cos(a+1.6)*.1,sin(a+1.6)*.1,0],.007,1,3)}k.g.put(geo.ball(0),0xff9ad8,0,0,0,.05);for(const x of [-.2,0,.2]){k.p.beam(0xe0c890,[x,-.3,0],[x,-.62,0],.007,1,3);k.u.sheet(2,3,(u,v)=>[x+(u-.5)*.13*sin(PI*min(1,v+.15)),-.6-v*.36,0],[0xff7ad1,0x4fc3ff,0x7dff6a][(x*5+1)|0]||0xffb347)}});s.tick(t=>{f.rotation.y=.4*sin(t*.8);f.rotation.z=.08*sin(t*1.1)})}),
 post:o=>sculpt(s=>{post(s,0,0,1.95,.05);s.p.beam(WOOD,[0,1.85,0],[.3,1.98,0],.03);lantern(s,.3,1.98,0,NEON[o.c&3],.16,.18);s.lamp(.3,1.6,.2,NEON[o.c&3],.5,5)}),
 th:o=>sculpt(s=>(TH[o.t]||TH.rock)(s,floor((o.ph||0)*3)))
};
export const themed=Object.keys(TH);

// Esine pelin luettelosta: d.e = paBox-kuvake, d.tent = teltan väri, muuten lähin kohde kertoo lajin.
export function propModel(o,M,t){
 const d=o.d||{},home=M.indoor,near=Object.values(M.poi).map(p=>[hypot(p.x-o.x,p.y-o.y),p]).sort((a,b)=>a[0]-b[0])[0]?.[1];
 if(d.tent)return hash(o.x,o.y)<.3?scaled(props.astra_teltta_kupoli,.75):tent(d.tent);
 switch(d.e){
  case'🥞':return stall(0xa8763e,0xe2504c,s=>{tray(s,-.5,0xe8b060,6);tray(s,.1,0xe8b060,3);s.p.put(geo.cyl(1,10),0xc8304a,.62,1.1,.36,[.09,.2,.09])},1.9,t('LETUT','CREPES'));
  case'🌭':return stall(0xc8732e,0xe2504c,s=>{s.p.box(0x3a3648,0,1.06,.36,1.3,.1,.4);for(let i=0;i<7;i++)s.p.beam(0xc8553a,[-.5+i*.17,1.14,.22],[-.5+i*.17,1.14,.5],.04)},1.9,t('MAKKARA','SAUSAGE'));
  case'🍲':return stall(0x6a4a8a,0xe2504c,s=>{pot(s,-.4,0xd89040);pot(s,.35,0x7ab050)},2,t('KEITTO','SOUP'));
  case'☕':return stall(0x7a5a3a,0x4fc3ff,s=>{s.p.box(0xb0b4c4,-.4,1.25,.32,.5,.5,.36);s.g.box(0xff7a4a,-.4,1.3,.51,.1,.05,.01);for(let i=0;i<5;i++)s.p.put(geo.cyl(.8,8),CREAM,.05+i*.15,1.07,.4,[.05,.1,.05])},1.9,t('KAHVI','COFFEE'));
  case'🎟️':return stall(0x4a4f78,0xc66bff,s=>{for(let i=0;i<4;i++)s.p.box([0xffd84a,0xff7ad1,0x7dff6a,CREAM][i],-.5+i*.2,1.04,.36,.14,.05+.02*i,.24,0,.2*i);s.p.box(0x3a7a4a,.5,1.12,.34,.34,.2,.26)},1.7,t('LIPUT','TICKETS'));
  case'⚙️':return generator();case'🎚️':return mixer();case'📋':return infoboard();
  case'🚰':return home&&M.v==='club'?sculpt(s=>{s.p.tube(0xd8dce4,[[0,1.05,-.1],[0,1.4,-.1],[0,1.38,.12]],.03);s.p.box(0xb9c4cc,0,1.05,0,.5,.06,.4)}):tap();
  case'🧊':return fridge();case'🛏️':return bed();case'⚡':return fusebox();case'🪴':return plant();
  case'🛋️':return sofa(M.v==='club'?0x7a3fb0:0x2fb0a0,M.v==='club'?2.3:1.9);
  case'🧥':return sculpt(s=>{plank(s,0x4a4f78,2.1,.95,.12,0,.48,.3,7);s.p.box(0xe0b070,0,.98,.25,2.2,.07,.45);s.p.beam(0xb7bac6,[-1,1.75,-.25],[1,1.75,-.25],.025);for(const x of [-1,1])post(s,x,-.25,1.8,.03,0xb7bac6);for(let i=0;i<9;i++)s.c.put(geo.ball(1),[0xd9536f,0x3f8a8c,0x3a3a5a,0xffb347,0x5a8a4a][i%5],-.8+i*.2,1.36,-.25,[.09,.38,.22]);s.lamp(0,1.8,.4,0xc68cff,.6,5)});
  case'🥨':return sculpt(s=>{for(let i=0;i<4;i++)s.p.put(geo.ring(.25,10),0xc8843a,-.2+i*.13,1.12,0,.09,.4,i)});
 }
 if(!near)return tent('#ffb347');
 if(near.k==='gate')return gate(t('BILEET','PARTY'));
 if(near.k==='chill')return M.v==='festival'?hammocks():scaled(props.astra_hengailu_alue,.82);
 if(near.k==='water')return scaled(props.astra_vesipiste,.85,t);
 if(near.k==='fire')return scaled(props.astra_nuotio,.78);
 if(near.k==='van')return scaled(props.astra_asuntoauto,.8);
 return tent('#4fc3ff');
}
function hammocks(){return sculpt(s=>{const P=[[-2.2,-.8],[0,-1.3],[2.2,-.8],[-1.4,1],[1.4,1]];for(const [x,z] of P){s.p.tube(0x7a5236,[[x,0,z],[x+.06,1.5,z],[x,2.6,z]],.13,.09);s.p.put(geo.cyl(.03,8),0x2f6d4d,x,3,z,[.95,1.5,.95]);s.p.put(geo.cyl(.03,8),0x3a7d57,x,3.8,z,[.65,1.2,.65])}
 [[0,1,0xff8f3f],[1,2,0x9d62ff],[0,3,0x43b8c8],[2,4,0xff5fb0]].forEach(([a,b,c],i)=>{const A=P[a],B=P[b];const f=s.move(0,0,0,k=>k.u.sheet(9,3,(u,v)=>{const x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u,w=(v-.5)*.8*sin(u*PI),l=hypot(B[0]-A[0],B[1]-A[1]);return[x-(B[1]-A[1])/l*w,1.35-.65*sin(u*PI)+.5*w*w,z+(B[0]-A[0])/l*w]},(u,v)=>floor(u*9)%2?c:0xfff0cf));s.tick(t=>{f.position.x=.04*sin(t*1.1+i)})});lantern(s,0,2.1,-1.1,0xffa63a,.3,.16);s.lamp(0,1.6,.6,0xffb060,.7,6)})}

// ---------- maa, seinät ja reunat
export function ground(M,L){
 const X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K,edge=M.indoor?2:15,x0=X(0)-edge,x1=X(M.w)+edge,z0=Z(0)-edge,z1=Z(M.h)+edge,k=clay();
 if(M.indoor){k.box(L.ground,(x0+x1)/2,-.12,(z0+z1)/2,x1-x0,.1,z1-z0);return k.geometry()}
 const nx=Math.ceil((x1-x0)/.9),nz=Math.ceil((z1-z0)/.9),sea=M.v==='beach',path=[];
 for(const a of M.paths)for(let i=0;i<=24;i++){const u=i/24,v=1-u;path.push([0,1].map(j=>v*v*v*a[0][j]+3*v*v*u*a[1][j]+3*v*u*u*a[2][j]+u*u*u*a[3][j]))}
 let n=0;
 k.sheet(nx,nz,(u,v)=>{const x=x0+(x1-x0)*u,z=z0+(z1-z0)*v,out=max(0,X(0)-x,x-X(M.w),Z(0)-z,z-Z(M.h));return[x,sea?-min(.5,max(0,Z(60)-z)*.25):out>.5?(.25+.25*sin(x*.8+z*.5))*min(1,out/4):0,z]},(u,v,x,y,z)=>{
  const a=x*K+M.w/2,b=z*K+M.h/2,j=.86+.26*hash(++n);let c=L.ground;
  if(sea&&b<52)return tone(b>30?0xf4ead0:0x2c86a4,b>30?1:.75+.4*hash(n,3));
  const d=path.length?min(...path.map(p=>hypot(p[0]-a,p[1]-b))):999;
  if(M.floors.some(f=>{const e=.9+.16*sin(a*.05+b*.07);return hypot((a-f.x-f.w/2)/(f.w/2),(b-f.y-f.h/2)/(f.h/2))<1.12*e}))c=L.floor;
  else if(d<30+9*sin(a*.03))c=L.path;
  else if(M.dark.some(f=>inside(f,a,b,20*sin(a*.04))))return tone(c,j*.55);
  return tone(c,j)});
 return k.geometry();
}
export function puddles(M){const k=clay(),X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K;M.mud.forEach((m,i)=>{k.sheet(18,3,(u,v)=>{const a=u*TAU,r=v*(1+.1*sin(a*3+i)+.07*sin(a*7));return[X(m.x)+cos(a)*r*m.rx/K,.022+.004*i%.01,Z(m.y)+sin(a)*r*m.ry/K]},(u,v)=>v<.4&&!M.indoor?tone(0x6a7a94,.9+.3*hash(u*18,i)):tone(M.indoor?0x8a4a8a:0x5a4030,.85+.3*hash(u*18,v*3)))});return M.mud.length?k.geometry():null}

const FLOORS={Olohuone:'plank',Keittiö:'check','Kitchen':'check',Kylppäri:'tile',Eteinen:'plank2',Makuuhuone:'carpet',Vessat:'tile',Aula:'plank2',Baari:'plank',Takahuone:'carpet'};
// Sisätilat nukkekotina: takaseinät täyskorkeina, väliseinät ja etuseinät matalina, jotta mikään ei peitä pelaajaa.
export function interior(M,t){return sculpt(s=>{
 const X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K,club=M.v==='club';
 for(const z of M.rooms){const c=num(z.c),kind=FLOORS[z.n]||'club',x=X(z.x),y=Z(z.y),w=z.w/K,h=z.h/K;
  if(kind==='plank'||kind==='plank2'){const n=Math.round(h/.4);for(let i=0;i<n;i++){let a=0;while(a<w){const l=min(w-a,1.6+1.4*hash(i,a));s.p.box(tone(club?0x6a4058:0xa8744a,.78+.4*hash(i*7,a)*(kind==='plank'?1:.8)),x+a+l/2,-.05,y+h*(i+.5)/n,l*.99,.1,h/n*.94);a+=l}}}
  else if(kind==='club'){s.p.box(0x2a2342,x+w/2,-.06,y+h/2,w,.1,h)}
  else{const st=kind==='tile'?.5:kind==='check'?.62:1,nx=Math.round(w/st),nz=Math.round(h/st);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)s.p.box(kind==='carpet'?tone(c,1.25+.18*hash(i,j)):kind==='tile'?tone(club?0x6a9aa8:0x9ad0dc,.86+.22*hash(i,j)):(i+j)%2?0xe8dcc4:0x6f8f96,x+w*(i+.5)/nx,-.05,y+h*(j+.5)/nz,w/nx*(kind==='carpet'?1:.94),.1,h/nz*(kind==='carpet'?1:.94))}}
 // Seinät
 const wall=club?0x5a3a5e:0xd8b48a,trim=club?0xff4fd8:CREAM;
 for(const w of M.walls){if(w.c==='stage'||w.c==='fence'||w.c==='void')continue;const x=X(w.x),y=Z(w.y),a=w.w/K,b=w.h/K,hor=w.w>w.h,l=hor?a:b;
  if(w.c==='furn'){plank(s,0x7a3f52,a,1.0,b*.9,x+a/2,.5,y+b/2,floor(a/.35));s.p.box(0xe0a860,x+a/2,1.03,y+b/2,a+.12,.07,b+.16);for(const q of [1.7,2.2]){s.p.box(0x3a2438,x+a/2,q,Z(44),a,.06,.3);for(let i=0;i<a/.22;i++)if((i*7)%5)bottle(s,x+.15+i*.22,q+.03,Z(44),[0x7dff6a,0xffb347,0x4fc3ff,0xff6ab8,0xffe07a][i*3%5])}letters(s.g,t('BAARI','BAR'),GOLD,x+a/2,2.72,Z(40)+.1,.09,.05);continue}
  const back=hor?w.y<60:w.x<60,front=hor?w.y>M.h-60:w.x>M.w-60,H=back?club?3.3:2.7:front?.28:1;
  const n=max(1,Math.round(l/(club?.8:.42)));
  if(club&&back)for(let j=0;j<8;j++)for(let i=0;i<=n;i++){const o=(i+(j%2?.5:0))/n;if(o>1)continue;const c=()=>tone([0x6a3a58,0x5b3050,0x73405f][floor(hash(i,j)*3)],.8+.35*hash(j,i));hor?s.p.box(c(),x+a*o,.2+j*.4,y+b/2,l/n*.95,.37,b*(.9+.2*hash(i,j))):s.p.box(c(),x+a/2,.2+j*.4,y+b*o,a*(.9+.2*hash(i,j)),.37,l/n*.95)}
  else for(let i=0;i<n;i++){const c=back?tone(i%2?0x5f959a:0x6fa6a8,1):tone(wall,.92+.12*(i%2));hor?s.p.box(c,x+a*(i+.5)/n,H/2,y+b/2,a/n,H,b):s.p.box(c,x+a/2,H/2,y+b*(i+.5)/n,a,H,b/n)}
  s.p.box(back?0x3a2a44:trim,x+a/2,H+.03,y+b/2,a+.05,.07,b+.05);if(back){hor?s.p.box(trim,x+a/2,.12,y+b+.02,a,.2,.05):s.p.box(trim,x+a+.02,.12,y+b/2,.05,.2,b)}}
 if(club){ // neonputket takaseinillä
  const y=Z(30)+.24,x=X(30)+.24;for(let i=0;i<9;i++)s.g.beam(NEON[i%4],[X(440)+i*2.6,2.55,y],[X(440)+i*2.6+2.2,2.55,y],.035);for(let i=0;i<7;i++)s.g.beam(NEON[(i+2)%4],[x,2.55,Z(80)+i*3],[x,2.55,Z(80)+i*3+2.5],.035);letters(s.g,t('METSÄ','FOREST'),0x7dff6a,X(1230),1.75,y,.13,.05);
  for(let i=0;i<4;i++){const zz=Z(410+i*46);s.p.box(0x3a83a8,X(30)+.5,1,zz+.55,.75,2,1);s.p.box(0x7ac0d8,X(30)+.9,1,zz+.55,.04,1.7,.8)} // vessakopit
  for(let i=0;i<8;i++){const x2=X(M.X(470+i*110));s.p.put(geo.cyl(1,10),0x3a2c4a,x2,1,Z(838),[.34,.05,.34]);s.p.beam(0x8a86a0,[x2,0,Z(838)],[x2,1,Z(838)],.04);bottle(s,x2+.1,1.02,Z(838),NEON[i%4])}
 }else{
  // Kerrostalokodin yö: ikkunat, kuva, hylly, takit ja kylppäri
  const y=Z(40)+.21,win=(x,w)=>{s.p.box(CREAM,x,1.62,y,w+.2,1.35,.08);s.g.box(0x24366e,x,1.62,y+.03,w,1.15,.05);for(let i=0;i<14;i++)if(hash(i,x)<.6)s.g.box(hash(i,3)<.7?0xffd98a:0x8adfff,x-w/2+.15+(i%7)*(w-.2)/7,1.3+.32*floor(i/7),y+.062,.1,.13,.01);s.p.box(CREAM,x,1.62,y+.05,.05,1.2,.05);for(const k of [-1,1])s.c.sheet(6,2,(u,v)=>[x+k*(w/2+.18)+(u-.5)*.5,2.4-1.75*v,y+.14+.05*sin(u*18)],u=>floor(u*6)%2?0xe85f7a:0xc94a68)};
  win(X(M.X(130)),1.7);win(X(M.X(745)),1.3);
  const px=X(M.X(480)),art=new T.Mesh(new T.PlaneGeometry(1.1,1.1),picture(160,160,(g,w,h)=>mandala(g,w,h,['#241a4a','#7dff6a','#c66bff','#ffb347','#fff0cf'],10),0x9a5ad0));art.position.set(px,1.75,y+.03);s.group.add(art);s.p.box(0x7a5236,px,1.75,y,1.25,1.25,.05);
  const left=X(40)+.2;for(let j=0;j<3;j++){s.p.box(0x8a5a34,left+.14,.5+j*.55,Z(210),.32,.06,1.9);for(let i=0;i<14;i++)s.p.box([0xd9536f,GOLD,0x3f8a8c,0x6d5aa8,CREAM][floor(hash(i,j)*5)],left+.14,.7+j*.55,Z(210)-.85+i*.125,.24,.28+.1*hash(j,i),.1)}
  s.p.box(0x7a5236,left+.08,1.5,Z(M.flip?450:500),.06,.08,2);for(let i=0;i<6;i++)s.c.put(geo.ball(1),[0xd9536f,0x3f7f8a,0x3a3a5a,GOLD,0x5a8a4a][i%5],left+.16,1.12,Z(M.flip?450:500)-.8+i*.32,[.13,.42,.17]);
  for(let i=0;i<16;i++){const x=X(M.X(215+70*hash(i))),z=Z(455+60*hash(i,2));s.p.put(geo.ball(1),[0xb8442f,0x3a6b3a,0x2f5a8a,GOLD,0x4a3426][i%5],x,.07+.09*floor(i/7),z,[.09,.07,.17],0,i*1.3)} // kenkävuori
  const bx=X(M.X(348)),bz=Z(560);s.p.put(geo.cyl(.85,12),0xffffff,bx,.24,bz,[.24,.46,.3]);s.p.put(geo.cyl(1,12),0xf0f4f6,bx,.48,bz,[.27,.06,.32]);s.p.box(0xffffff,bx+(M.flip?.3:-.3),.6,bz,.2,.6,.5);s.p.box(0xe8f4f6,X(M.X(500)),.28,Z(425),2.1,.56,.75);s.p.box(0x7ad0e0,X(M.X(500)),.55,Z(425),1.9,.03,.55);for(let i=0;i<5;i++)s.p.put(geo.ball(1),0xffffff,X(M.X(500))-.6+i*.28,.58,Z(425),.13);
  const tx=X(M.X(720)),tz=Z(170);s.p.put(geo.cyl(1,14),0xc98f58,tx,.74,tz,[.62,.06,.62]);s.p.beam(WOOD,[tx,0,tz],[tx,.74,tz],.07);for(let i=0;i<5;i++)bottle(s,tx+.35*cos(i*1.3),.77,tz+.35*sin(i*1.3),NEON[i%4]);s.p.put(geo.cyl(1,12),0xffd890,tx,.79,tz,[.2,.03,.2]);
  bulbs(s,[X(50),2.5,Z(60)],[X(550),2.5,Z(60)],.35,22);bulbs(s,[X(56),2.5,Z(50)],[X(56),2.5,Z(390)],.35,14);
  s.lamp(X(M.X(740)),2,Z(170),0xfff0c8,1,8);s.lamp(X(M.X(760)),1.6,Z(450),0xc68cff,.8,8);s.lamp(X(M.X(180)),1.8,Z(500),0xffc080,.8,8);s.lamp(X(M.X(445)),1.8,Z(500),0xc8f4ff,.7,6);
 }
})}
export function fences(M,open){return sculpt(s=>{const X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K;for(const w of M.walls)if(w.c==='fence'){const hor=w.w>w.h,l=(hor?w.w:w.h)/K,n=max(2,Math.round(l/.5)),x=X(w.x+w.w/2),y=Z(w.y+w.h/2);for(let i=0;i<=n;i++){const o=-l/2+l*i/n;hor?post(s,x+o,y,1.05,.045,0x9a6a44):s.p.beam(0x9a6a44,[x,0,y+o],[x,1.05,y+o],.045,.85,7)}for(const h of [.4,.85])hor?s.p.box(0xc08a54,x,h,y,l,.1,.05):s.p.box(0xc08a54,x,h,y,.05,.1,l);s.g.put(geo.ball(0),0xffd84a,x,1.15,y,.05)}})}
export function bar(b){return sculpt(s=>{const l=b.w/K;const arm=s.move(-l/2,.9,0,k=>{for(let i=0;i<6;i++)k.p.box(i%2?0xfff4e0:0xe03a50,l*(i+.5)/6,0,0,l/6,.11,.07);k.g.put(geo.ball(0),0xff5a5a,l,.1,0,.07)});s.p.box(0x4a4459,-l/2,.45,0,.16,.95,.16);s.p.box(0x4a4459,l/2,.4,0,.1,.8,.1);arm.name='arm'})}

// Lava pelin lavan kohdalle. Palauttaa mallit, DJ:n paikan ja valotelineen korkeuden.
export function stageModel(M,i,t){
 const s=M.stages[i],id=M.v,g=new T.Group(),v=venues[id]||venues.forest,cloth=v.cloth,models=[],put=m=>{g.add(m.root);models.push(m);return m};
 if(s.small){put(booth(0,cloth,2.3)).root.position.z=.1;put(sculpt(k=>{for(const x of [-1,1])speakers(k,x*1.75,0,-.3,2,.62,-x*.2,cloth[x<0?0:1],.55)}));return{root:g,models,dj:[0,0,-.55],top:2.6,wide:1.1,small:true,at:[s.x,s.y-26]}}
 if(id==='turkki'){put(triangle());put(booth(.4,cloth,1.7)).root.position.z=.35;return{root:g,models,dj:[0,.4,-.3],top:4.2,wide:.6,at:[s.x,s.y-46]}}
 if(id==='festival'){const m=put([buildings.astra_ss,buildings.astra_py,buildings.astra_chill][i]?.(t)||buildings.astra_ss(t));const k=[.86,.86,.95][i]||.86;m.root.scale.setScalar(k);return{root:g,models,dj:null,top:4.6,wide:3,at:[s.x,s.y-12-[3.4,3,3][i]*k*K*.62]}}
 const st=buildStage(id==='jforest'?'jforest':id,v,t,g,null);models.push(...st.models);put(booth(v.floor,cloth,2)).root.position.z=.55;g.scale.set(.9,.95,.72);
 return{root:g,models,dj:[0,v.floor,-.15],top:v.floor+3.9,wide:3.4,at:[s.x,s.y-12-1.5*.72*K]};
}
// Tanssilattian matto tai kuvio
export function rug(M,f){
 const r=min(f.w,f.h)*(M.v==='livingroom'?.46:.4)/K,c=(venues[M.v]||venues.forest).cloth.map(n=>'#'+n.toString(16).padStart(6,'0'));
 const m=picture(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);mandala(g,w,h,[M.v==='livingroom'?'#5a1f3a':'#2a1c4a',...c,'#fff0cf'],12)},0x5a3a6a),o=new T.Mesh(new T.CircleGeometry(r,40).rotateX(-PI/2),m);return o;
}

// ---------- puusto ja taustat
const extra={
 bamboo:n=>{const k=clay(),s={p:k};TH.bamb(s,n);return k.geometry(.9)},
 cedar:n=>{const k=clay(),r=seeded(n);k.beam((x,y)=>tone(0x7a4632,.8+.3*r()),[0,0,0],[0,5,0],.24,.6,8);for(let i=0;i<4;i++)k.put(geo.cyl(.05,8),()=>tone(0x2f6a4a,.7+.5*r()),0,3+i*1.1,0,[1.25-i*.22,1.7,1.25-i*.22],0,i);return k.geometry(1)},
 palm:n=>{const k=clay();palm({p:k,c:k},0,0,3.9+.4*n,n%2?.8:-.6);return k.geometry(.9)},
 rockpile:n=>{const k=clay(),r=seeded(n+3);for(let i=0;i<5;i++)k.put(geo.ball(1),()=>tone(0xa87452,.72+.5*r()),(r()-.5)*.7,.2+i*.2,(r()-.5)*.6,[.62-.08*i,.32,.55-.07*i],0,i);return k.geometry(.6)},
 pine,birch,spruce
};
const SIZE={pine:.6,birch:.62,spruce:.56,cedar:.72,bamboo:.95,palm:.95,rockpile:1};
// Kamera katsoo kaakosta: korkea puu peittää sen takana olevan alueen. Tanssilattian, lavan ja kohteiden edessä puu jää matalaksi.
export function treeSpots(M){
 const spots=[...M.floors.map(f=>[f.x+f.w/2,f.y+f.h/2,max(f.w,f.h)*.55]),...Object.values(M.poi).map(o=>[o.x,o.y,85]),...M.stages.map(s=>[s.x,s.y,150])];
 return M.trees.map(o=>{const low=spots.some(([x,y,r])=>{const a=(o.x-x+o.y-y)*Math.SQRT1_2,b=abs(o.x-x-o.y+y)*Math.SQRT1_2;return a>0&&a<r+120&&b<r});return{x:o.x,y:o.y,low}});
}
export function forest(scene,M,L,high){
 if(!L.trees.length)return[];
 const X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K,r=seeded(M.w+(M.trees[0]?.x|0)),bag=new Map(),made=[];
 const add=(kind,n,x,z,s,mat='p')=>{const key=kind+n;if(!bag.has(key))bag.set(key,{kind,n,list:[]});bag.get(key).list.push([x,z,s,r()*TAU,.8+.35*r()])};
 for(const o of treeSpots(M)){const kind=L.trees[floor(r()*L.trees.length)],n=floor(r()*2);add(o.low&&kind!=='rockpile'?M.v==='beach'||M.v==='desert'?'rockpile':'spruce':kind,n,X(o.x),Z(o.y),o.low&&kind!=='rockpile'?M.v==='beach'||M.v==='desert'?.7:.2+.06*r():SIZE[kind]*(.85+.3*r()))}
 // Reunametsä kartan ulkopuolella. Kameran puolella vain matalaa.
 const n=high?M.w/12:M.w/22;for(let i=0;i<n*2;i++){const side=i%4,u=r(),d=1+r()*11,x=side===0?X(0)-d:side===1?X(M.w)+d:X(0)-8+(M.w/K+16)*u,z=side===2?Z(0)-d:side===3?Z(M.h)+d:Z(0)-8+(M.h/K+16)*u,front=side===1||side===3;
  if(side===2&&!['forest','festival'].includes(M.v))continue;if(M.stages.some(s=>abs(X(s.x)-x)<6&&z<Z(s.y)&&z>Z(s.y)-9))continue;const kind=L.trees[floor(r()*L.trees.length)];add(kind,floor(r()*2),x,z,SIZE[kind]*(front?.42:1)*(.9+.4*r()))}
 for(const {kind,n,list} of bag.values()){const g=extra[kind](n+1),o=spread(scene,g,mats.p,list,high);made.push(g,o)}
 return made;
}
// Vuorijono: jalusta jää aina kartan ulkopuolelle.
function ridge(s,z,w,n,h,c,snow){for(let i=0;i<n;i++){const H=h*(.7+.6*hash(i,h)),R=H*.62,x=-w/2-5+(w+10)*i/(n-1)+2*hash(i,3),zz=z-.6-R-(h>6?4:0);s.p.put(geo.cyl(.02,6),()=>tone(c,.75+.45*hash(H,x)),x,H/2-.3,zz,[R,H,R],0,i);if(snow)s.p.put(geo.cyl(.02,6),0xeaf2ff,x,H*.8-.28,zz,[R*.43,H*.42,R*.43],0,i)}}
// Tausta kartan yläreunan takana: huiput, dyynit tai meri veneineen.
export function horizon(M){const z=-M.h/2/K,w=M.w/K;return ({
 mountain:s=>{ridge(s,z,w,9,8,0x5a6c8c,1);ridge(s,z,w,10,4,0x71839f,1)},turkki:s=>{ridge(s,z,w,9,8,0x3a4470,1);ridge(s,z,w,11,3.4,0x5a5a5a,0)},desert:s=>{for(let i=0;i<9;i++)s.p.put(geo.ball(2),()=>tone(0xd09a62,.8+.3*hash(i,2)),-w/2+i*w/8,-.6,z-4-3*hash(i),[5+2*hash(i,4),2.4+1.5*hash(i,5),2.6])},
 beach:s=>{for(const [x,zz,c] of [[-9,-6,0xd9536f],[5,-9,0x3fc0c8]]){const o=s.move(x,-.2,z+zz,k=>{k.p.sheet(8,4,(u,v)=>{const l=(u-.5)*3.2,q2=.75*Math.pow(sin(PI*(u*.9+.05)),.6),a=PI*v;return[l,.55-.6*sin(a)*(q2/.75),cos(a)*q2]},(u,v)=>v>.4&&v<.6?CREAM:c);k.p.beam(WOOD,[0,.1,0],[0,3.2,0],.05);k.c.sheet(3,4,(u,v)=>[.08+1.5*u*(1-v),.7+2.4*v,.14*sin(u*3)],CREAM);k.g.put(geo.ball(1),0xffd890,0,3.3,0,.1)});s.tick(t=>{o.rotation.z=.05*sin(t+x);o.position.y=-.2+.06*sin(t*1.2+x)})}},
 jforest:s=>{for(let i=0;i<3;i++)s.p.put(geo.cyl(.35,9),tone(0x3a5a5a,.8+.2*i),-14+i*14,3,z-13,[9,9+i,6]);for(let i=0;i<6;i++)lantern(s,-w/2+3+i*w/6,3.1-.3*sin(i),z+.8,i%2?0xff7a5a:0xffe0a0,.3,.24)}
})[M.v]}
export const decoModel=o=>(DECO[o.k]||DECO.post)(o);
export const lanternPost=c=>DECO.post({c});
// Köynnökset: pelin 2D-kaari maan pinnalta mitattuna korkeudeksi.
export function strings(M,list){return sculpt(s=>{const X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K;for(const q of list){const dy=M.indoor?0:62,h=M.indoor?2.4:2.55,A=[X(q.x0),h,Z(q.y0+dy)],B=[X(q.x1),h,Z(q.y1+dy)],flag=q.b.some(b=>b.fl),lan=q.b.some(b=>b.lan),n=q.b.length+1;
 if(flag){pennants(s,A,B,.45,n,[0x2f7fe0,0xf4f4f4,0xe2504c,0x3fb04a,0xffd84a]);continue}bulbs(s,A,B,.5,n,NEON,.06);if(lan)q.b.forEach((b,i)=>{if(!b.lan)return;const u=(i+1)/n;lantern(s,A[0]+(B[0]-A[0])*u,h-.5*4*u*(1-u),A[2]+(B[2]-A[2])*u,NEON[b.c&3],.12,.16)})}})}
