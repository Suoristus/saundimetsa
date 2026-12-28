// Goan ranta ja salainen poukama 3D:nä. Säännöt, paikat ja tekstit ovat pelissä (js/intia.js); tämä piirtää saman tilan.
import * as T from './lib/three.module.js';
import {geo,letters,mandala,mats,picture} from './astra-kit.js';
import {lit,tone,uv} from './puppet.js';
import {bulbs,flames,lantern,pennants,smoke,speakers} from './astra-models.js';
import {palm} from './gig-venues.js';
import {decoModel} from './bileet-paikat.js';
import {critters} from './critters.js';
import {fromLook,heroLook,someone} from './folk-cast.js';
import {guideArrow} from './opasnuoli.js';
import {TAU,VH,VW,clamp,damp,ease,fr,hash,lerp,look,mixc,noise,place,sea,shoreZ,taxi,terrain} from './matka-kit.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math;
export const K=26,X=x=>(x-400)/K,Z=y=>(y-300)/K; // pelin kartta metreiksi, sama mittakaava joka suuntaan
export const deco=(t,ph=0)=>decoModel({k:'th',t,ph});
export const looks=(L,id,more)=>({...fromLook(typeof b3LookOf==='function'?b3LookOf(L):{},id),...more});
const LOGO=(g,w,h,bg='#fff4dc')=>{g.fillStyle=bg;g.fillRect(0,0,w,h);let ok=false;try{ok=ulLogoDraw(g,w*.08,h*.1,w*.84,h*.8,{mono:'#2a1c4a'})}catch(e){}if(!ok){let n='SAUNDI';try{n=ulArt()}catch(e){}g.fillStyle='#2a1c4a';g.textAlign='center';g.textBaseline='middle';let f=h*.5;g.font='900 '+f+'px system-ui';while(g.measureText(n).width>w*.86&&f>8)g.font='900 '+(f*=.9)+'px system-ui';g.fillText(n,w/2,h/2)}};
// Banderolli pelaajan logolla ja juliste ilmoitustaululla
export function banner(w,h){const m=picture(512,Math.round(512*h/w),(g,a,b)=>{LOGO(g,a,b);g.strokeStyle='#e8543f';g.lineWidth=12;g.strokeRect(6,6,a-12,b-12)},0xfff4dc),o=new T.Mesh(new T.PlaneGeometry(w,h,10,2),m);return o}
export function poster(){const m=picture(192,256,(g,a,b)=>{mandala(g,a,b,['#3a1a5a','#ff5fa8','#ffc24a','#3fd0c8','#fff0cf'],12);g.save();g.translate(0,b*.68);LOGO(g,a,b*.32);g.restore()},0x8a4fd8);return new T.Mesh(new T.PlaneGeometry(.75,1),m)}
export const boards=s=>{for(const x of[-.55,.55])s.p.beam(0x7a5230,[x,0,0],[x,1.75,0],.045);s.p.box(0x9a6a3e,0,1.15,0,1.25,1.2,.06);s.p.box(0x6a4426,0,1.8,0,1.4,.09,.22)};

// ---- kävely: pelaaja, kamera, paikkojen merkit ja napautus. pin(h) = merkin korkeus metreinä.
export function walker(A,{pin,camZ=.6,limit=8.5,eyeY=5.0,change,back=11.6}){
 const hero=A.hero(change),ring=new T.Mesh(new T.RingGeometry(.30,.42,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:.8,depthTest:false,fog:false}));ring.renderOrder=4;ring.visible=false;A.scene.add(ring);
 const log=A.build(s=>{s.p.put(geo.cyl(1,10),(x,y)=>tone(0x8a5a30,.85+.3*hash(floor(x*20),floor(y*9))),0,0,0,[.13,1.9,.13],0,0,PI/2);for(const e of[-1,1])s.p.put(geo.cyl(1,10),0xe8c088,e*.955,0,0,[.115,.02,.115],0,0,PI/2)});log.root.visible=false;
 let last=null,seen=0,placed=[];const nuoli=guideArrow(A.scene,{ground:(x,z)=>A.ground(x,z)});
 const W={hero,placed,step(dt,p,carry){
   const x=X(p.x),z=Z(p.y);if(last&&hypot(x-last.x,z-last.z)<3){const dx=x-last.x,dz=z-last.z,v=hypot(dx,dz)/max(.001,dt);hero.speed=v>.15?damp(hero.speed,v,14,dt):0;if(v>.15)hero.ry=Math.atan2(dx,dz)}last={x,z};hero.x=x;hero.z=z;seen+=dt;
   {const g=opTrip();nuoli.update({x,z,dt,fx:woFx(),camera:A.cam,guide:g&&{id:g.id,dx:g.dx,dz:g.dy,dist:g.dist/K+1.8,x:X(g.x),z:Z(g.y)}})}
   ring.visible=p.tx!=null;if(ring.visible){const rx=X(p.tx),rz=Z(p.ty);ring.position.set(rx,A.ground(rx,rz)+.05,rz);ring.scale.setScalar(1+.15*sin(A.t*8))}
   log.root.visible=!!carry;if(carry){const y=A.ground(x,z)+1.42;log.root.position.set(x+cos(hero.ry)*-.24,y+.02*sin(A.t*9),z+sin(hero.ry)*.24);log.root.rotation.set(0,hero.ry+PI/2,.05)}},
  camera(dt,fx,o={}){const m=min(limit,max(-limit,hero.x)),cx=m*.86,cz=1.0+(hero.z-1.0)*camZ,t=A.t,b=fx?1:0;A.look([cx+.12*sin(t*.21)*b,eyeY+(o.y||0)+.06*sin(t*.33)*b,cz+back+(o.z||0)],[lerp(cx,hero.x,.22),1.75+(o.ly||0),cz-6],3.2,dt)},
  // Merkit: emoji-nappi aina, nimi kun paikka on lähellä tai näkymä juuri avautui. Päällekkäiset nousevat ylemmäs.
  pins(g,near){const mb=typeof MB!=='undefined'&&!!MB,R=mb?17:13,list=[];placed.length=0;
   for(const h of iaHs()){if(h!==near&&iaDn(h))continue;const x=X(h.x),z=Z(h.y)-.5,q=A.at(x,A.ground(x,z)+pin(h),z);if(!q||q[0]<-20||q[0]>VW+20)continue;const d=hypot(h.x-IA_P.x,h.y-IA_P.y);list.push({h,x:clamp(q[0],R+4,VW-R-4),y:clamp(q[1],46,VH-70),d,z:q[2],on:h===near})}
   {const q=A.at(hero.x,A.ground(hero.x,hero.z)+2.1,hero.z);if(q)window.MB_FX=q[0];if(q)for(const o of list)if(o.on&&abs(o.x-q[0])<44)o.y=min(o.y,q[1]-R*1.5)}
   list.sort((a,b)=>a.on-b.on||b.d-a.d);const done=[];
   for(const o of[...list].reverse()){for(let i=0;i<8&&done.some(q=>abs(q.x-o.x)<R*2.4&&abs(q.y-o.y)<R*(q.d<120?3.5:2.1));i++)o.y-=R*1.1;o.y=max(42,o.y);done.push(o);placed.push(o)}
   for(const o of list){const a=o.on?1:clamp(1.15-o.d/900,.55,1),r=o.on?R*1.25:R;g.globalAlpha=a;g.fillStyle=o.on?'#ffd84a':'rgba(24,16,44,.78)';g.strokeStyle=o.on?'#fff8e0':'rgba(255,244,214,.75)';g.lineWidth=1.8;g.beginPath();g.arc(o.x,o.y,r,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(o.x-5,o.y+r-1);g.lineTo(o.x+5,o.y+r-1);g.lineTo(o.x,o.y+r+7);g.closePath();g.fill();g.globalAlpha=1;g.font=Math.round(r*1.12)+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(o.h.e,o.x,o.y+1);
    const n=o.on?1:max(clamp(1.6-o.d/110),clamp((5-seen)/1.2)*.9);if(n>.05){const s=o.on?(mb?19:15):(mb?15:12);g.globalAlpha=n;g.font='700 '+s+'px system-ui';const w=g.measureText(iaNm(o.h)).width+16,y=o.y-r-s*.95,x=clamp(o.x,w/2+3,VW-w/2-3);g.fillStyle='rgba(24,16,44,.82)';g.beginPath();g.roundRect(x-w/2,y-s*.75,w,s*1.5,s*.75);g.fill();g.fillStyle=o.on?'#ffe066':'#fff6e0';g.fillText(iaNm(o.h),x,y+1);g.globalAlpha=1}}},
  tap(x,y){const r=typeof MB!=='undefined'&&MB?34:26;let b=null,bd=r;for(const o of placed){const d=hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=o.h}}if(b)return[b.x,b.y-20];const q=A.pick(x,y);if(!q)return[clamp(x,24,776),100];return[400+q[0]*K,300+q[1]*K]}};
 return W;
}

// ---- rannan rakennelmat
const WOODS=[0x9a6a3e,0x8a5a32,0xa87848],plank=i=>tone(WOODS[i%3],.88+.25*hash(i,3));
const thatch=(s,w,d,y,h,c=0xc89a50)=>{for(const e of[-1,1])s.c.sheet(16,5,(u,v)=>[(u-.5)*(w+.7),y+h*(1-v)-.10*sin(v*PI)-.10*hash(floor(u*16),7)*(v>.95),e*(d/2+.45)*v],(u,v)=>tone(c,.72+.5*hash(floor(u*30),floor(v*5))));for(let i=0;i<9;i++)s.p.put(geo.ball(1),tone(c,.7+.3*hash(i)),(i/8-.5)*(w+.6),y+h,0,[.32,.12,.2]);for(const e of[-1,1])s.p.sheet(1,1,(u,v)=>[e*w/2,y+h*(1-v),(u-.5)*(d+.5)*v],0x7a5230)};
export function hut({w=3.2,d=2.6,wall=0xe8a04a,door=0x3a8a9a,stilts=.45,porch=true}={}){return s=>{const p=s.p,y0=stilts;
 for(const a of[-1,1])for(const b of[-1,1])p.beam(0x6a4426,[a*w*.46,0,b*d*.46],[a*w*.46,y0+2.1,b*d*.46],.07);p.box(0x8a5a32,0,y0,0,w+.2,.12,d+.2);for(let i=0;i<14;i++)p.box(tone(wall,.86+.22*hash(i,4)),(i/13-.5)*(w-.15),y0+1.05,d/2-.06,w/14.2,2.0,.07);p.box(tone(wall,.8),0,y0+1.05,-d/2+.06,w,2,.07);for(const e of[-1,1])p.box(tone(wall,.9),e*(w/2-.05),y0+1.05,0,.07,2,d);
 p.box(door,-w*.18,y0+.92,d/2,.78,1.72,.06);p.box(0xffe0a0,-w*.18+.26,y0+.9,d/2+.04,.06,.06,.04);s.g.box(0xffd890,w*.24,y0+1.18,d/2,.78,.66,.04);for(const e of[-1,0,1])p.box(0x6a4426,w*.24+e*.36,y0+1.18,d/2+.03,.05,.74,.04);p.box(0x6a4426,w*.24,y0+.80,d/2+.06,.94,.07,.16);for(const e of[-1,1])p.box(door,w*.24+e*.62,y0+1.18,d/2+.03,.34,.72,.05,0,e*.3);
 thatch(s,w,d+(porch?.6:0),y0+1.95,1.25);if(porch){for(let i=0;i<9;i++)p.box(plank(i),(i/8-.5)*w,y0-.02,d/2+.62,w/9.4,.08,1.15);for(const e of[-1,1])p.beam(0x6a4426,[e*w*.47,0,d/2+1.1],[e*w*.47,y0+1.72,d/2+1.05],.055);p.beam(0x6a4426,[w*.08,y0+.72,d/2+1.12],[w*.47,y0+.72,d/2+1.12],.035);for(let i=0;i<3;i++)p.box(0x8a5a32,-w*.18,y0*(.75-.3*i),d/2+1.3+.2*i,.95,.07,.24);
  lantern(s,w*.36,y0+1.78,d/2+1.0,0xffb84a,.25,.13);pennants(s,[-w/2,y0+1.85,d/2+1.12],[w/2,y0+1.85,d/2+1.12],.12,9);s.c.sheet(8,3,(u,v)=>[w*.02+u*w*.42,y0+.92-.34*sin(u*PI)-.05*v,d/2+.40+.42*v],(u)=>floor(u*8)%2?0xf062a8:0x3fc0c8)}}}
function market(s){const p=s.p,F=[0xff5f8a,0xffb347,0x3fc0c8,0x9a62e0,0x6ad06a];for(const a of[-1.7,1.7])for(const b of[-.8,.8])p.beam(0x7a5230,[a,0,b],[a,2.35-(b>0?.25:0),b],.05);for(let i=0;i<9;i++)s.c.sheet(2,5,(u,v)=>[(i+u)/9*4-2,2.52-.38*v+.10*sin(v*PI),-1.05+2.3*v],i%2?0xfff0d4:0xe8487a);for(let i=0;i<9;i++)s.c.sheet(3,1,(u,v)=>[(i+u)/9*4-2,2.14-.24*v*sin(u*PI),1.25],i%2?0xfff0d4:0xe8487a);
 p.box(0x8a5a32,0,.72,.35,3.5,.09,1.1);for(let i=0;i<8;i++)p.box(plank(i),-1.53+i*.437,.36,.86,.40,.7,.05);for(let i=0;i<6;i++)s.c.sheet(4,6,(u,v)=>[-1.62+i*.62+.52*u,2.2-1.05*v,-.75+.05*sin(u*9+i)],(u,v)=>{const q=hypot(u-.5,v-.5)*8;return F[(floor(q)+i)%5]});
 for(let i=0;i<16;i++){const x=-1.5+(i%8)*.42,z=.10+floor(i/8)*.42;if(i%3===0){p.put(geo.cyl(.7,9),[0xd8a23a,0xb85a30][i%2],x,.88,z,[.12,.20,.12]);p.put(geo.ball(1),0xf0d060,x,.99,z,[.09,.05,.09])}else if(i%3===1)p.put(geo.cyl(.05,9),[0xe8842a,0xd8402a,0xf0c030,0x7a3a1a][i%4],x,.90,z,[.17,.26,.17]);else for(let j=0;j<4;j++)p.put(geo.ball(1),F[(i+j)%5],x+.07*cos(j*1.6),.82+.03*(j===3),z+.07*sin(j*1.6),.06)}
 for(let i=0;i<4;i++)s.g.put(geo.ball(1),0xffd070,-1.3+i*.87,1.98,.95,.07);s.lamp(0,1.9,.6,0xffc070,.6,5)}
function chai(s){const p=s.p;hutTop(s,3.6,2.4,0x9a5ac0);p.box(0x8a5a32,0,.52,.75,3.2,.95,.12);p.box(0xc8884a,0,1.03,.82,3.5,.08,.62);for(let i=0;i<7;i++)p.box([0xffc23d,0x3fa0b8,0xe8543f][i%3],-1.38+i*.46,.55,.82,.38,.62,.03);
 p.put(geo.cyl(.9,14),0xc87a3a,-.9,1.24,.80,[.27,.34,.27]);p.put(geo.dome(12),0xd88a44,-.9,1.41,.80,[.25,.13,.25]);p.beam(0xc87a3a,[-.66,1.26,.80],[-.42,1.40,.80],.035);s.g.put(geo.ball(1),0xff8a3a,-.9,1.09,.80,[.16,.05,.16]);for(let i=0;i<7;i++){p.put(geo.cyl(1.2,8),0xd8783a,-.15+i*.23,1.14,.78+.10*(i%2),[.055,.13,.055]);p.put(geo.disc(8),0xb06a30,-.15+i*.23,1.206,.78+.10*(i%2),.055,-PI/2)}
 for(let j=0;j<2;j++){p.box(0x7a5230,0,1.55+j*.42,-.95,3.0,.05,.28);for(let i=0;i<10;i++)p.put(geo.cyl(.85,8),[0xd84a3a,0xf0b83a,0x3f9a8a,0xe8e0d0][(i+j)%4],-1.35+i*.3,1.69+j*.42,-.95,[.09,.22,.09])}
 smoke(s,-.9,1.55,.80,0xffffff,4,.12,1.0);for(let i=0;i<3;i++)lantern(s,-1.3+i*1.3,2.2,1.25,[0xffb84a,0xff7ab0,0x7ae0d0][i],.3,.14);
 for(const [x,z] of[[-1.6,2.3],[1.7,2.4]]){p.put(geo.cyl(1,12),0x8a4a5a,x,.42,z,[.55,.07,.55]);p.beam(0x5a3a26,[x,0,z],[x,.4,z],.07);for(const e of[-1,1])p.put(geo.ball(1),[0xe8543f,0xf0b83a][e>0?1:0],x+e*.85,.13,z,[.30,.14,.30]);p.put(geo.cyl(1.2,8),0xd8783a,x+.12,.52,z,[.05,.12,.05])}}
const hutTop=(s,w,d,c)=>{for(const a of[-1,1])for(const b of[-1,1])s.p.beam(0x7a5230,[a*w/2,0,b*d/2],[a*w/2,2.25,b*d/2],.06);thatch(s,w,d,2.2,1.0);s.p.box(c,0,1.1,-d/2+.05,w,2.1,.06)};
export function beachStage(s){const p=s.p,C=[0xff4fa8,0xffb23a,0x3fd0c8,0x9a5ae8];p.box(0x6a4428,0,.22,0,5.0,.44,2.6);for(let i=0;i<12;i++)p.box(plank(i+3),-2.3+i*.418,.46,0,.39,.05,2.6);for(const e of[-1,1])p.tube(0x7a5230,[[e*2.35,0,-1.1],[e*2.5,1.9,-1.1],[e*1.7,3.3,-1.05],[0,3.95,-1.0]],.09,.06);
 s.u.sheet(22,12,(u,v)=>{const a=(u-.5)*2;return[a*2.35*(1-.34*v*v),.55+3.25*v*(1-.20*a*a),-1.15-.28*cos(a*PI/2)]},(u,v)=>{const x=(u-.5)*2,y=(v-.46)*1.7,r=hypot(x,y),a=Math.atan2(y,x);return r<.16?0xfff4c0:C[floor(r*7+abs(sin(a*4))*1.3)%4]});
 for(let i=0;i<8;i++)s.u.sheet(1,6,(u,v)=>{const a=(i+u)/8*5-2.5;return[a*(1+.1*v),4.0-1.2*v-.5*sin(v*PI)*.6-.15*abs(a)*v,-1.0+3.2*v]},C[i%4]);for(const e of[-1,1]){p.beam(0x7a5230,[e*2.75,0,2.1],[e*2.75,2.5,2.1],.05);speakers(s,e*2.95,0,-.1,3,.95,-e*.25,e<0?0xff4fa8:0x3fd0c8,.8)}
 p.box(0x4a2a5a,0,.90,.35,1.7,.85,.6);s.u.sheet(6,2,(u,v)=>[-.95+1.9*u,1.32-.8*v,.67+.02*sin(u*20)],(u,v)=>C[floor(u*6+v*2)%4]);p.box(0x2a2436,0,1.36,.35,1.6,.08,.5);for(const e of[-1,1]){p.put(geo.disc(16),0x14121e,e*.48,1.41,.35,.2,-PI/2);s.g.put(geo.disc(8),C[e>0?0:2],e*.48,1.415,.35,.07,-PI/2)}s.g.box(0x9aff7a,0,1.41,.35,.24,.02,.2);bulbs(s,[-2.75,2.5,2.1],[2.75,2.5,2.1],.35,14);
 for(const e of[-1,1]){p.beam(0x5a3a26,[e*3.7,0,1.7],[e*3.7,1.25,1.7],.05);flames(s,e*3.7,1.25,1.7,.3)}s.lamp(0,2.6,1.2,0xff9ac0,1,8)}
const boat=(c,c2)=>s=>{s.p.sheet(14,6,(u,v)=>{const x=(u-.5)*4.4,w=.62*Math.pow(max(0,sin(PI*(u*.92+.04))),.55),a=PI*v;return[x,.50+.42*Math.pow(abs(u-.5)*2,3)-.55*sin(a),cos(a)*w]},(u,v)=>v<.10||v>.90?0xfff4dc:abs(v-.5)>.27?c:c2);for(let i=-1;i<2;i++)s.p.box(0xa87848,i*1.0,.42,0,.22,.05,1.05);for(const x of[-1.0,.9])s.p.beam(0x7a5230,[x,.6,0],[x,.75,1.9],.035);s.p.sheet(8,2,(u,v)=>[-1.5+3*u,.10+.16*sin(u*PI)+.10*v,1.9+(v-.5)*.2],c2);for(const e of[-1,1]){s.p.put(geo.disc(10),0xffffff,1.75,.66,e*.33,.11,0,e>0?.5:PI-.5);s.p.put(geo.disc(8),0x201a28,1.77,.66,e*.345,.055,0,e>0?.5:PI-.5)}};

const DAY=()=>look({top:0x3a7cc8,mid:0xf0a088,hor:0xffc688,sun:[.34,.125,-.93],sunC:0xffe2a0,disc:.062,landA:0x7a7aa8,landB:0x4a7a6a,land:[.024,.011,0,0],deep:0x1a7894,shal:0x62d0bc,fog:[34,120],sky:0xffe8d8,ground:0xc89a62,hemi:1.55,key:0xffd8a4,power:2.7,lamp:[.50,.70,.10],fill:0xffe4c8,fillP:1.5,uv:.16});
const NIGHT=()=>look({night:1,top:0x0c0c34,mid:0x3a2468,hor:0x8a4a8a,sun:[-.22,.17,-.95],disc:.052,sunC:0xfff4dc,milky:.55,star:.8,landA:0x3a2c5c,landB:0x241c40,land:[.05,.035,.4,0],deep:0x14204e,shal:0x3f5a96,fog:[26,90],sky:0xb8a4ff,ground:0x5a4470,hemi:1.35,key:0xd8ccff,power:1.7,lamp:[-.35,.7,-.35],fill:0xb8a0ff,fillP:.9,uv:.55});

export function goaView(D,{high=true}={}){
 const L=DAY(),q0=[-8.4,.55,.31],G=(x,z)=>{const e=z-shoreZ(q0,x);return min(.02,.02+(e-1.8)*.085)*(e<1.8)+max(0,noise(x*.35,z*.35)-.45)*.34*ease(e,2,6)*(abs(x)>12||z>8.5?1.6:.55)};
 const A=place(L,{high,fov:42,ground:G}),low=iaLow();
 A.add(terrain(86,58,0,8,G,(x,z,h)=>{const e=z-shoreZ(q0,x),n=noise(x*1.7,z*1.7),path=abs(z-(2.4+.9*sin(x*.33)))<.75+.4*n&&abs(x)<14;let c=mixc(0xf4d49c,0xe4bb7e,n);if(e<2.6)c=mixc(0xb8905e,c,ease(e,.3,2.6));if(path)c=mixc(c,0xd4a468,.55);if(z>9.5||abs(x)>15)c=mixc(c,0x7aa04a,ease(noise(x*.5+4,z*.5),.45,.62)*.8);return c}));
 const wave=sea(A.S,q0);A.scene.add(wave);A.u.shore.value.w=0;
 // Rakennukset pelin paikkoihin (paikka on oven tai tiskin edessä)
 A.build(hut({w:3.6,wall:0xf0a850}),X(130),0,Z(330)-2.0,.18);A.build(market,X(330),0,Z(300)-.9,.05);A.build(chai,X(560),0,Z(340)-1.6,-.10);A.build(beachStage,X(420),0,Z(190)-1.0);A.build(hut({w:3.0,d:2.3,wall:0x5ab0c0,door:0xe8543f,porch:false,stilts:.2}),X(650),0,Z(240)-1.7,-.22);
 A.build(s=>{const F=[0xffb347,0xff5f8a,0x3fc0c8,0xffe14a];s.p.box(0x7a5230,0,.62,0,2.4,.10,.7);for(let i=0;i<11;i++){const x=-1.05+i*.21;i%2?s.p.put(geo.ball(1),F[i%4],x,.78,0,[.09,.12,.09]):s.p.put(geo.cyl(.6,8),F[(i+1)%4],x,.77,.05,[.08,.2,.08])}for(let i=0;i<7;i++)s.c.sheet(2,3,(u,v)=>[-1.3+i*.42+.32*u,2.0-.6*v,-.35+.03*sin(v*5)],F[i%4])},X(650),0,Z(240)-.05,-.22);
 // Eksyttävät kujat: maalattu kaari kahden talon välissä
 A.build(s=>{const p=s.p;for(const [e,c,h] of[[-1,0xff8a9a,2.9],[1,0x7ac8e0,3.4]]){p.box(c,e*2.15,h/2,-1.3,2.3,h,3.0);p.box(0xfff0d8,e*2.15,h+.06,-1.3,2.45,.14,3.15);s.g.box(0xffdf94,e*2.2,h*.62,.22,.6,.62,.04);p.box(0xfff0d8,e*2.2,h*.62-.4,.27,.85,.08,.14);p.box(tone(c,.72),e*1.3,.95,.215,.02,1.9,.05);for(let i=0;i<4;i++)p.put(geo.ball(1),0xff5fa8,e*2.2-.33+i*.22,h*.62-.30,.30,.09)}
  p.tube(0xffc23d,[[-1.05,0,.3],[-1.1,1.7,.3],[-.6,2.55,.3],[0,2.85,.3],[.6,2.55,.3],[1.1,1.7,.3],[1.05,0,.3]],.17,.17,8,18);for(let i=0;i<9;i++){const a=PI*(i/8);s.u.put(geo.ball(0),uv([0xff5fa8,0x3fd0c8][i%2]),-1.08*cos(a),1.72+1.12*sin(a),.46,.075)}for(let i=0;i<4;i++)for(let j=0;j<5;j++)s.c.sheet(1,1,(u,v)=>[-1.0+j*.42+.26*u,2.9-.12*i-.34*v,-.5-i*.8],[0xffffff,0xffb347,0xff7ab0,0x7ae0d0,0xc8a0ff][(i+j)%5]);for(let i=0;i<8;i++)p.box(plank(i),0,.03,-.2-i*.42,1.9,.05,.34)},X(240),0,Z(235)-1.0,.12);
 // Kivinen polku poukamaan
 A.build(s=>{for(let i=0;i<9;i++)s.p.put(geo.ball(1),()=>tone(0x9a7a68,.8+.4*hash(i,3)),(hash(i,1)-.2)*4.4,.5+.8*hash(i,2),-2.6+i*.55,[1.0+.8*hash(i,4),.9+1.2*hash(i,5),.9],0,i);for(let i=0;i<7;i++)s.p.put(geo.cyl(1,8),0xc8a888,-.6+i*.45,.05+.05*i,1.2-i*.38,[.34,.09,.26],0,i);s.p.beam(0x7a5230,[-1.1,0,1.6],[-1.1,1.6,1.6],.05);s.p.plate([-.55,-.16,.35,-.16,.62,0,.35,.16,-.55,.16],.06,0xffc23d,-.8,1.35,1.62);s.p.put(geo.ball(1),0x4a9a5a,2.6,2.2,-1.8,[.9,.5,.7])},X(735)+.4,0,Z(430)-.8);
 const cab=A.add(taxi(),X(80)-1.3,0,Z(462)-2.0,.3);cab.spin=0;
 A.build(s=>{s.p.box(0xf4f4ff,0,.36,0,.48,.05,.46);s.p.box(0xf4f4ff,0,.70,.22,.48,.52,.05,.12);for(const a of[-.2,.2])for(const b of[-.18,.18])s.p.beam(0xe0e0f0,[a,.36,b],[a*1.15,0,b*1.15],.022);s.p.put(geo.ball(1),0x7a5230,.62,.14,.1,.15);s.p.beam(0xff5fa8,[.64,.24,.1],[.72,.44,.06],.012)},X(480),0,Z(452)-.4);
 A.build(s=>{boards(s)},X(505),0,Z(252)-.3,-.1);const po=poster();A.add(po,X(505),1.18,Z(252)-.255,-.1);const ban=banner(2.5,.85);A.add(ban,X(420),4.35,Z(190)-1.9);A.build(s=>{for(const e of[-1.3,1.3])s.p.beam(0x7a5230,[e,2.6,-.05],[e,4.9,-.05],.045)},X(420),0,Z(190)-1.9);
 // Valoköynnökset, palmut, veneet, riippumatto
 A.build(s=>{const P=[[X(130)+1.6,2.7,Z(330)-.9],[-6.6,3.1,1.2],[X(330)-1.8,2.6,Z(300)-.5],[X(330)+1.8,2.6,Z(300)-.5],[1.9,3.1,1.4],[X(560)-1.7,2.7,Z(340)-.6]];for(let i=0;i<5;i++)if(i!==2)bulbs(s,P[i],P[i+1],.35,11,[0xffe08a,0xffb35a,0xff8ad0,0x8adfff]);for(const i of[1,4])s.p.beam(0x7a5230,[P[i][0],0,P[i][2]],P[i],.05);
  for(const [x,z,h,l] of[[-14.4,-3.4,6.2,1.4],[-13.2,2.2,5.2,-1],[-8.2,-4.8,5.4,1.2],[4.2,-1.6,5.0,-.8],[13.4,-4.4,6.0,-1.5],[14.6,.6,5.2,-1],[-16.5,6,6,1.5],[17,6.5,6,-1.3],[-19,-1,7,1.4],[19.5,-2.5,6.6,-1.6]])palm(s,x,z,h,l);
  s.p.tube(0xf4e8d0,[[-14.0,1.5,-2.4],[-13.6,.95,-.6],[-13.0,1.5,1.4]],.02,.02,4,10);s.c.sheet(10,4,(u,v)=>[-14.0+u*1.0+(v-.5)*.95*sin(u*PI),1.45-.62*sin(u*PI)+.30*abs(v-.5),-2.2+u*3.4],(u,v)=>[0xff5fa8,0xffc23d,0x3fc0c8][floor(v*6)%3]);
  for(let i=0;i<26;i++){const x=-15+30*hash(i,1),z=-4+13*hash(i,2);if(i%3)s.p.put(geo.ball(1),[0xfff0e0,0xffc8b0,0xe8b0a0][i%3],x,.05,z,[.07,.04,.06]);else s.p.beam(0x9a7a5a,[x,.05,z],[x+.5,.07,z+.2],.025)}});
 [[-10.6,-6.4,.5,0xe8543f,0x3f9ac0],[7.4,-6.5,-.35,0x3fa08a,0xffc23d],[10.6,-7.0,-.7,0x3f7ac8,0xf4f0e0]].forEach(([x,z,ry,a,b])=>A.add({root:A.build(boat(a,b)).root},x,G(x,z)-.02,z,ry));
 for(const [x,z] of[[-5.2,-26],[16,-34]]){const o=A.build(boat(0xc84a5a,0xf0e0c0),x,0,z,.4);A.build(s=>{s.p.beam(0x7a5230,[0,.4,0],[0,3.6,0],.05);s.c.sheet(4,5,(u,v)=>[.1+2.1*u*(1-v),.9+2.6*v,.18*sin(u*3)],0xfff0d0)},x,0,z,.4);A.tick(t=>{o.root.position.y=-.15+.08*sin(t*1.2+x)})}
 // Rumpupiiri ja katusoittajat
 const dx=X(240),dz=Z(430);A.add(deco('logs'),dx,0,dz-1.2);for(const [i,d] of[0,1,2,3,4].entries()){const a=-.5+PI*(.05+i*.27),x=dx+1.75*cos(a+PI),z=dz-1.2-1.35*sin(a);const r=someone(410+i*7,i%2?'bile':'kylä');A.who({...r,hat:i===0?{type:'huivi',color:0xe8543f,second:0xffd84a}:r.hat,skin:[0x8d5a34,0xc68650,0xf2c9a0,0xa8693c,0x6a4428][i],hold:undefined},x,z,Math.atan2(dx-x,dz-1.2-z),i===3?'kitara':'sit',i===3?{}:{});if(i!==3)A.build(s=>{s.p.put(geo.cyl(.72,10),[0xc8783a,0x3f8ab0,0xd84a5a][i%3],0,.26,0,[.19,.5,.19]);s.p.put(geo.disc(12),0xfff0d8,0,.515,0,.19,-PI/2);s.p.put(geo.ring(.1,12),0xffd84a,0,.44,0,[.19,.19,.19],PI/2)},x+(dx-x)*.26,0,z+(dz-1.2-z)*.26)}
 // Ihmiset
 const N=typeof IA_NPC!=='undefined'?IA_NPC.goa:[];const mk=(i,id,more)=>looks(N[i]?.L||{},id,more);
 A.who(mk(0,'mahesh',{beard:{type:'pitkä',color:0xf0f0f0,length:.26},hat:{type:'huivi',color:0xff9a3a,second:0xffd84a},legs:{type:'pussi',color:0x8a5a34},shoes:{type:'sandaali',color:0x6a4426},body:'hintelä',old:true}),X(590),Z(366)-1.5,-.15,'steam');
 A.who(mk(1,'priya',{hair:{type:'long',color:0x2b1d0e,length:.42},top:{type:'mekko',colors:[0xff7ad1,0xffd84a,0x4a2a5a],pattern:'kukka'},shoes:{type:'sandaali',color:0xc8963a}}),X(360),Z(316)-1.2,.1,'talk');
 A.who(mk(2,'sunil',{shoes:{type:'sandaali',color:0x6a4426},legs:{type:'shortsi',color:0x2a2a3a}}),X(155)+.4,Z(352),.6,null);
 const crowd=[];for(let i=0;i<(high?13:8);i++){const r=someone(900+i*13,'bile'),a=i*2.4,x=X(420)+(hash(i,1)-.5)*6.2,z=Z(190)+1.4+hash(i,2)*1.9;crowd.push(A.who({...r,shoes:{type:i%2?'paljas':'sandaali',color:0x8a5a34},gear:(r.gear||[]).filter(g=>g[0]!=='siivet')},x,z,PI+(hash(i,3)-.5)*1.1,'dance'))}
 A.who({...someone(77,'bile'),hold:undefined,hat:{type:'wiz',color:0x8a4ae0,second:0xffd84a}},X(420),Z(190)-1.35,0,'dj',{y:.46});
 const strolls=[[someone(31,'bile'),-7.4,1],[someone(58,'kylä'),-6.9,-1]].map(([r,z,d],i)=>A.who({...r,shoes:{type:'paljas',color:0}},i*9-6,z,0,null,{d,v:.9+.2*i}));
 const cow=A.who(critters.cow({id:'goa'}),-3,-5.6,1.4),dog=A.who(critters.dog({id:'ranta'}),2.4,5.0,1),gulls=[0,1,2,3].map(i=>{const g=critters.gull({scale:1.3});A.scene.add(g.root);return g}),sun=new T.Color();
 const w=walker(A,{pin:h=>({130:3.3,330:2.7,560:3.0,420:3.9,735:2.1,80:2.0,480:1.4,240:h.y<300?3.2:1.7,230:2.2,650:2.7})[h.x]??2});
 const base={top:A.u.top.value.clone(),mid:A.u.mid.value.clone(),hor:A.u.hor.value.clone()},gold={top:new T.Color(.42,.30,.55),mid:new T.Color(1,.48,.42),hor:new T.Color(1,.80,.36)};let tide=low?1:0,rise=0;
 return{A,tap:w.tap,resize:A.resize,dispose:A.dispose,
  draw(renderer,{dt,fx}){const t=A.t,I=iaT();if(!I)return;w.step(dt,IA_P,I.carry);const b=t*2.35;
   tide=damp(tide,iaLow()?1:0,.8,dt);A.u.shore.value.x=q0[0]-1.9*tide;
   for(const p of strolls){p.x+=p.d*p.v*dt;p.speed=p.v;p.ry=p.d*PI/2;if(abs(p.x)>13)p.d=-Math.sign(p.x)}
   {const u=fr(t/46),go=u<.42||(u>.5&&u<.92),d=u<.5?1:-1;cow.speed=go?.42:0;cow.act=go?null:'eat';cow.x+=d*cow.speed*dt;cow.ry=damp(cow.ry,d*PI/2,2,dt)}
   {const dX=w.hero.x+1.3-dog.x,dZ=w.hero.z+.5-dog.z,d=hypot(dX,dZ),go=d>1.5?min(3.4,d*.9):0;dog.speed=damp(dog.speed,go,6,dt);if(dog.speed<.12)dog.speed=0;if(d>.4&&dog.speed){dog.ry+=Math.atan2(sin(Math.atan2(dX,dZ)-dog.ry),cos(Math.atan2(dX,dZ)-dog.ry))*min(1,dt*7);dog.x+=sin(dog.ry)*dog.speed*dt;dog.z+=cos(dog.ry)*dog.speed*dt}}
   gulls.forEach((g,i)=>{const a=t*(.16+.03*i)+i*1.7,r=7+2*i;g.root.position.set(r*cos(a)*1.5,4.6+.7*i+.5*sin(t*.5+i),-11+r*.6*sin(a));g.root.rotation.y=-a;g.step(dt,ease(sin(t*.6+i*2),-.2,.5))});
   {const a=ban.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,.07*sin(a.getX(i)*2.4+t*2.6)*(fx?1:.2));a.needsUpdate=true}
   const p=typeof I.srT==='number'?(time-I.srT)/7:9,k=p>=0&&p<1?sin(p*PI):0;rise=damp(rise,k,4,dt);if(rise>.002||A.u.disc.value!==L.disc)for(const n of['top','mid','hor'])A.u[n].value.copy(base[n]).lerp(gold[n],rise);
   A.u.sunD.value.set(lerp(.34,.04,rise),lerp(.125,k?.015+.14*min(1,p*1.6):.125,rise),-.93).normalize();A.u.disc.value=L.disc*(1+.7*rise);A.sun.color.set(L.key).lerp(sun.set(0xffa040),rise);
   A.step(dt,b,fx);w.camera(dt,fx,{ly:.5*rise});A.render(renderer,w.hero.root.position)},
  pins:(g,n)=>w.pins(g,n)};
}

// ---------- Salainen poukama: kivipylväät, raunioitunut lava ja maailman ensimmäinen saundi ----------
export function coveView(D,{high=true}={}){
 const L=NIGHT(),q0=[-7.6,.7,.27],G=(x,z)=>{const e=z-shoreZ(q0,x);return min(.02,.02+(e-1.8)*.085)*(e<1.8)+max(0,noise(x*.4+9,z*.4)-.4)*.42*ease(e,2,6)};
 const A=place(L,{high,fov:42,ground:G});A.add(terrain(80,54,0,7,G,(x,z,h)=>{const e=z-shoreZ(q0,x),n=noise(x*1.5,z*1.5);let c=mixc(0xc8a8b8,0xa888a4,n);return e<2.6?mixc(0x7a6488,c,ease(e,.3,2.6)):c}));A.scene.add(sea(A.S,q0));
 // Kallioseinät sulkevat poukaman sivuilta
 A.build(s=>{for(const e of[-1,1])for(let i=0;i<15;i++){const z=-13+i*1.8,x=e*(14.6+1.9*hash(i,e)+(i<4?-i*.2-2+.4*i:0)),h=3+3.6*hash(i,e+4)+(i<6?1.4:0);s.p.put(geo.ball(1),(a,y)=>tone(y>h*.62?0x7a6a92:0x5c4a78,.78+.4*hash(floor(a*3),floor(y*3)+i)),x,h*.32,z,[1.9+hash(i,2),h*.72,1.6],0,i);if(i%2)s.p.put(geo.ball(1),0x3f6a62,x-e*.8,h*.86,z,[.9,.35,.7])}for(let i=0;i<9;i++)s.p.put(geo.ball(1),()=>tone(0x6a5a88,.8+.4*hash(i)),-12+24*hash(i,7),.0,-9.6-2.5*hash(i,8),[.7+.7*hash(i,9),.5+.5*hash(i,5),.6],0,i);palm(s,-11.6,-4.4,5.4,1.6);palm(s,11.8,-3.4,6,-1.8);palm(s,12.6,5.4,5,-1)});
 // Pylväät: potkun, basson ja melodian merkit syttyvät, kun ne on tutkittu
 const glows=[],pil=(x,z,k)=>{const g=A.build(s=>{const p=s.p,c=0x9a8ab0;p.box(tone(c,.8),0,.15,0,1.3,.3,1.3);p.put(geo.cyl(.86,10),(a,y)=>tone(c,.80+.34*hash(floor(y*2.4),floor(a*4)+k)),0,1.65,0,[.46,2.8,.46]);p.put(geo.ball(1),tone(c,1.1),0,3.05,0,[.52,.20,.52]);p.put(geo.ball(1),0x4a7a68,.18,3.18,.05,[.38,.12,.3]);for(let i=0;i<4;i++)p.put(geo.ring(.08,18),tone(c,.62),0,.55+i*.62,0,[.47-.015*i,.47-.015*i,.5],PI/2)},x,0,z,k),m=new T.MeshBasicMaterial({color:[0xffb04a,0x5affc8,0xff7ae0][k],transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}),pts=[];
  if(k===0)pts.push(...Array.from({length:40},(_,i)=>[.30*cos(i*TAU/39),.30*sin(i*TAU/39)]));else if(k===1)pts.push(...Array.from({length:40},(_,i)=>[-.34+i*.0174,.18*sin(i*.48)]));else for(let i=0;i<40;i++){const a=i*.36,r=.04+.0075*i;pts.push([r*cos(a),r*sin(a)])}
  const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([a,b])=>new T.Vector3(a,b,.44+.0-a*a*.5))),60,.032,6),m);tube.position.set(x,1.75,z);A.scene.add(tube);const sp=A.soft([0xffb04a,0x5affc8,0xff7ae0][k],0,1,3.4);sp.position.set(x,1.7,z+.3);glows.push({m,sp,k})};
 pil(X(170),Z(300)-.7,0);pil(X(300),Z(390)-.7,1);pil(X(650),Z(320)-.7,2);
 // Raunioitunut lava ja kaivuukuoppa
 const rx=X(430),rz=Z(262);A.build(s=>{const p=s.p,c=0xa898b8;for(let i=0;i<3;i++)p.put(geo.cyl(1,12),tone(c,.74+.1*i),0,.12+.2*i,-1.5,[3.3-.45*i,.24,2.1-.3*i]);for(const [x,h,l] of[[-2.2,2.6,0],[-1.2,3.0,0],[1.3,1.5,.10],[2.3,2.4,-.06]]){p.put(geo.cyl(.9,9),(a,y)=>tone(c,.82+.3*hash(floor(y*3),floor(x*5))),x,.6+h/2,-2.4,[.24,h,.24],0,0,l);p.box(tone(c,1.08),x+l*-h*.5,.65+h,-2.4,.62,.18,.62)}p.box(c,-1.7,3.75,-2.4,1.8,.32,.6);p.put(geo.cyl(.9,9),tone(c,.9),1.7,.50,.2,[.25,2.2,.25],PI/2,.7);for(let i=0;i<9;i++)p.box(tone(c,.75+.4*hash(i)),-3+6*hash(i,2),.62,-2.3+1.7*hash(i,3),.3+.3*hash(i,4),.24,.3,0,i);
  for(let i=0;i<7;i++)p.put(geo.ball(1),0x4a7a68,-3+i,.55,-2.6+.6*hash(i,6),[.5,.16,.3]);const pts=[];for(let i=0;i<34;i++){const a=i*.42,r=.03+.026*i;pts.push([r*cos(a),.665,-1.5+r*.7*sin(a)])}s.p.tube(0x5a4a78,pts,.03,.03,5,60)},rx,0,rz);
 const pit=A.build(s=>{s.p.put(geo.ball(2),(x,y)=>tone(0x9a7e94,.8+.4*hash(floor(x*9),floor(y*9))),.75,.10,.12,[.62,.42,.50]);s.p.put(geo.disc(18),0x3a2a48,0,.05,0,[.55,.42,1],-PI/2);s.p.beam(0x8a5a32,[1.0,.3,.1],[1.25,1.35,.0],.03);s.p.plate([-.12,0,.12,0,.1,-.28,0,-.36,-.1,-.28],.03,0xa8b0c0,.98,.38,.1)},rx,0,rz+.55),glow=A.soft(0xffd890,0,1,5);glow.position.set(rx,1.0,rz-.6);
 const beam=new T.Mesh(new T.CylinderGeometry(1.5,.5,16,24,1,true),new T.ShaderMaterial({uniforms:{t:A.u.t,k:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 q;varying float f;void main(){q=uv;f=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;varying float f;uniform float t,k;void main(){float s=.5+.5*sin(q.x*50.+t*1.5)*sin(q.x*31.-t);gl_FragColor=vec4(mix(vec3(1.,.85,.5),vec3(.6,.8,1.),q.y)*k*(.10+.16*s)*f*f*(1.-q.y)*smoothstep(0.,.12,q.y),1.);}'}));beam.position.set(rx,8,rz-.6);beam.visible=false;A.scene.add(beam);
 A.build(s=>{s.p.beam(0x7a5230,[0,0,0],[0,1.7,0],.05);lantern(s,.32,1.7,0,0xffb84a,.25,.15);s.p.beam(0x7a5230,[0,1.7,0],[.36,1.7,0],.03);for(let i=0;i<6;i++)s.p.put(geo.cyl(1,8),0x8a7a98,-.4-i*.55,.05,.4+.2*sin(i),[.32,.08,.25],0,i);s.lamp(.3,1.4,0,0xffb84a,1,6)},X(70)+.2,0,Z(450)-.5);A.lamp(X(70)+.5,1.5,Z(450)-.3,0xffb060,9,7);const heart=A.lamp(rx,1.6,rz,0xffd890,0,12);
 const crab=A.build(s=>{s.p.put(geo.ball(1),0xe8643f,0,.10,0,[.17,.09,.13]);for(const e of[-1,1]){s.p.put(geo.ball(1),0xf07a4a,e*.20,.14,.13,[.075,.06,.06]);s.p.beam(0xe8643f,[e*.05,.17,.09],[e*.05,.25,.11],.01);s.p.put(geo.ball(0),0x1a1420,e*.05,.26,.115,.022);for(let i=0;i<3;i++)s.p.beam(0xc84a2a,[e*.13,.09,-.08+i*.08],[e*.28,.0,-.12+i*.11],.014)}});
 let hush=0;A.swarm(high?90:50,0xfff29a,.035,(i,t,v)=>{const a=i*2.4+t*(.05+.12*hush),r=lerp(3+10*hash(i,1),.6+1.6*hash(i,1),hush*.85);v.set(rx*hush+r*cos(a)+.6*sin(t*.5+i),.5+2.6*hash(i,2)+.3*sin(t*.8+i*2)+hush*3*fr(t*.12+hash(i,4)),lerp(0,rz-.6,hush)+r*.62*sin(a));return .5+.8*max(0,sin(t*2+i*1.9))});
 const w=walker(A,{pin:h=>({70:2.3,170:3.7,300:3.7,650:3.7,430:2.4})[h.x]??2});
 return{A,tap:w.tap,resize:A.resize,dispose:A.dispose,
  draw(renderer,{dt,fx}){const t=A.t,I=iaT(),a=S.ia;if(!I)return;w.step(dt,IA_P,I.carry);const all=(a.posts&7)===7,sing=I.hush?ease(I.hush.t,0,3):0;hush=damp(hush,sing,3,dt);A.u.shore.value.x=q0[0]-1.4*(iaLow()?1:0)-3.4*hush;
   for(const q of glows){const on=a.posts&(1<<q.k)?1:0,p=on*(.75+.25*sin(t*3+q.k*2))+hush;q.m.opacity=min(1,p+.06);q.sp.material.opacity=.34*p}
   const k=(all&&!a.dm?.55+.15*sin(t*3):a.dm?.16:0)+hush;glow.material.opacity=min(1,k);glow.scale.setScalar(4.4+.5*sin(t*3)+5*hush);heart.intensity=16*k;beam.visible=hush>.01;beam.material.uniforms.k.value=hush;pit.root.visible=a.dig>0;pit.root.scale.setScalar(.45+.07*min(8,a.dig|0));
   A.u.aur.value=.9*hush;A.u.milky.value=L.milky+.7*hush;crab.root.position.set(5+2.2*sin(t*.3),G(5,3)+.0,3.4+.4*sin(t*.7));crab.root.rotation.y=.2*sin(t);A.step(dt,t*2,fx);w.camera(dt,fx,{y:-.5*hush,z:-2.2*hush,ly:1.4*hush});A.render(renderer,w.hero.root.position)},
  pins:(g,n)=>w.pins(g,n)};
}
