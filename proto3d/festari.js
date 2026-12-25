// Oma festivaali 3D:nä (SCREENS.fest, js/party.js): päälava, chill-teltta ja metsälava samalla aukiolla illasta aamunkoittoon.
// Peli laskee tunnelman, säät ja esiintyjät (FE). Tämä vain näyttää ne: kamera liukuu valitulle lavalle, ja lopussa aurinko nousee päälavan takaa.
import * as T from './lib/three.module.js';
import {place,look,ease,clamp,damp,lerp,mixc,hash,TAU} from './matka-kit.js';
import {clay,geo,mats,mandala,picture,sculpt,seeded,tiedye} from './astra-kit.js';
import {props,bulbs,flames,lantern,mushroom,pennants,smoke,speakers} from './astra-models.js';
import {birch,pine,spread,spruce} from './astra-land.js';
import {buildStage} from './gig-venues.js';
import {flesh,tone} from './puppet.js';
import {gauge,setFine,statue} from './folk.js';
import {folk,fromLook,someone} from './folk-cast.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,NEON=[0x7dff6a,0xc66bff,0xffb347,0x4fc3ff],WOOD=0x7a4a30,CREAM=0xfff0cf,INK=0x231a33;
// Lavat: paikka, suunta, kannen korkeus, yleisön määrä, soittajan paikka ja lavan värit
const SITES=[{x:0,z:0,ry:0,h:1.05,n:96,cloth:[0xff4fa8,0x54d8ff,0xffd84a]},{x:-25,z:11,ry:.92,h:.34,n:52,cloth:[0xff8a5a,0xffd27a,0xb06ad8]},{x:25,z:11,ry:-.92,h:.7,n:66,cloth:[0x7dff6a,0x4fc3ff,0xffb347]}];
// Taivas illasta yöhön (u 0–1) ja aamunkoitossa (1–2): ylä, keski, taivaanranta, tähdet, taivasvalo, avainvalon väri ja teho
const SKY=[[0,0x5a6ac0,0xf09a7a,0xffc890,0,1.35,0xffc08a,1.5],[.28,0x2c2c72,0x8a4a92,0xf0887a,.35,1.15,0xe0a0c0,1.0],[.5,0x0a0c30,0x24205c,0x4a3a82,1,1.0,0xb4bcff,.95],[1,0x080a28,0x1c1c50,0x3c3478,1,1.0,0xb4bcff,.95],[1.35,0x2a2c70,0x9a5a92,0xff9a80,.4,1.15,0xffb098,1.1],[1.7,0x5a74cc,0xf0a0a0,0xffc070,0,1.4,0xffc890,1.8],[2,0x4a96e4,0xffd0a8,0xffd878,0,1.55,0xffd898,2.4]];
const WHO={k13_fiia:'fiia',wo_fiia:'fiia',wo_paavo:'h_pelimanni',dimmu:'dimmu',pahlav:'pahlav',riekko:'riekko',tuija:'tuija',k14_joro:'joro',tk_kolmio:'kerem',k13_mohi:'mohikaani',k13_liekki:'liekki',k13_sammal:'liekki'};
const recipe=a=>{let q=null;try{q=a.L&&typeof a.L==='object'?b3LookOf(a.L):null}catch(e){}const id=WHO[a.id],r=fromLook(q,id||String(a.id||a.n),'bile');return{...r,hold:undefined}};

// Chill-teltta: raidallinen kangas neljän salon ja huipun varassa, mattoja, tyynyjä ja lyhtyjä.
function chillTent(){return sculpt(s=>{
 const C=[0xe8603c,0xffc96b,0xd9536f,0x8b4a93,0xf7e2b0],top=[0,6.1,-.6],R=[[-5.2,2.5,3.0],[-5.6,2.2,-3.6],[5.6,2.2,-3.6],[5.2,2.5,3.0]];
 for(const [x,y,z] of R){s.p.beam(WOOD,[x,0,z],[x*.985,y+.35,z*.985],.10,.8,7);s.p.beam(CREAM,[x,y+.2,z],[x*1.32,0,z*1.35],.018)}for(const e of[-1,1])s.p.beam(WOOD,[e*2.75,0,-2.2],[-e*.22,6.55,-.55],.12,.7,8);
 for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4];if(i===3)s.u.sheet(16,9,(u,v)=>{const k=1-v,q=[0,1,2].map(j=>top[j]*k+(a[j]*(1-u)+b[j]*u)*v);q[1]-=.75*sin(v*PI)*(.55+.45*sin(u*PI))-.55*v*sin(u*PI);return q},(u)=>C[floor(u*10)%5]);
  else s.u.sheet(16,9,(u,v)=>{const k=1-v,q=[0,1,2].map(j=>top[j]*k+(a[j]*(1-u)+b[j]*u)*v);q[1]-=.7*sin(v*PI)*(.6+.4*sin(u*PI))+.35*v*sin(u*PI);return q},u=>C[floor(u*10)%5])}
 // Takaseinä: mandalakangas
 s.c.sheet(44,4,(u,v)=>[(u-.5)*10.6,.1+2.5*v+.5*sin(u*PI)*v,-3.55+.05*sin(u*40)],u=>floor(u*22)%2?0x5b2f6e:0x7a3a72);
 {const o=new T.Mesh(new T.CircleGeometry(1.55,40),picture(384,384,(k,w,h)=>mandala(k,w,h,['#5b2f6e','#f0b45a','#2f8a8a','#e8603c','#f7e2b0','#d9536f'],12),0xe8603c));o.position.set(0,2.05,-3.42);s.group.add(o)}
 s.p.box(WOOD,0,.17,-1.1,5.2,.34,3.4);for(let i=0;i<9;i++)s.p.box(tone(0xa8703f,.85+.3*hash(i)),-2.32+i*.58,.35,-1.1,.55,.03,3.36);
 for(const [x,z,w,d,c] of [[-3.0,3.6,2.4,1.7,0xb8323f],[.2,4.1,2.6,1.8,0x3f7a8a],[3.3,3.5,2.3,1.6,0x7a55a8]])s.c.sheet(10,7,(u,v)=>[x+(u-.5)*w,.03,z+(v-.5)*d],(u,v)=>{const e=min(u,1-u,v,1-v);return e<.1?0xffc24a:(floor(u*8)+floor(v*6))%2?c:tone(c,.72)});
 for(let i=0;i<13;i++){const a=i*2.4,q=2.1+2.1*hash(i);s.c.put(geo.ball(1),[0xd9536f,0x3a83a8,0xf0b45a,0x7a55a8,0x59b5a4][i%5],cos(a)*q,.14,3.9+sin(a)*q*.45,[.36,.15,.31],0,a)}
 for(const [x,y,z,c,d] of [[-2.6,4.0,.9,0xffb347,.7],[2.6,4.0,.9,0xff7ad1,.8],[-1.2,4.6,.2,0xffe6a0,.5],[1.3,4.6,.2,0x7dd8ff,.6],[-4.6,2.8,2.7,0xffd84a,.4],[4.6,2.8,2.7,0x7dff6a,.4]])lantern(s,x,y,z,c,d,.24);
 bulbs(s,[-5.1,2.8,2.9],[0,5.7,-.4],.35,14);bulbs(s,[5.1,2.8,2.9],[0,5.7,-.4],.35,14);speakers(s,-3.5,0,-.6,2,.95,.2,0xff8a5a,.86);speakers(s,3.5,0,-.6,2,.95,-.2,0xb06ad8,.86);
 s.p.put(geo.cyl(.9,14),0x4a4459,-4.4,.32,1.7,[.42,.6,.42]);s.p.put(geo.ball(1),0x3f8a8a,-4.4,.80,1.7,[.24,.21,.24]);smoke(s,-4.2,1.0,1.7,0xffffff,4,.12,1.0);
})}
// Metsälavan taustakangas: UV-metsä, jonka sienten välistä katselee joku
function uvForest(k,w,h){let q=k.createLinearGradient(0,0,0,h);[[0,'#0c1440'],[.55,'#1c3f78'],[.8,'#1f7a78'],[1,'#0f4a44']].forEach(a=>q.addColorStop(...a));k.fillStyle=q;k.fillRect(0,0,w,h);const r=seeded(9);
 for(let i=0;i<90;i++){k.fillStyle='rgba(255,250,220,'+(.3+.7*r()).toFixed(2)+')';k.fillRect(r()*w,r()*h*.6,2.5,2.5)}q=k.createRadialGradient(w/2,h*.33,8,w/2,h*.33,h*.52);q.addColorStop(0,'#fff6c8');q.addColorStop(.30,'#ffe08a');q.addColorStop(.32,'rgba(255,190,110,.42)');q.addColorStop(1,'rgba(255,120,180,0)');k.fillStyle=q;k.fillRect(0,0,w,h);
 for(const [n,c,y,s] of[[26,'#163f5c',.86,.42],[20,'#0f2c48',.98,.52]])for(let i=0;i<n;i++){const x=w*(i+.5)/n+18*(r()-.5),t=h*s*(.6+.6*r());k.fillStyle=c;for(let j=0;j<4;j++){const a=t*(.17+.09*j),b=h*y-t+t*.23*j;k.beginPath();k.moveTo(x,b-t*.12);k.lineTo(x-a,b+t*.27);k.lineTo(x+a,b+t*.27);k.fill()}k.fillRect(x-4,h*y-6,8,40)}
 for(let i=0;i<13;i++){const x=w*(i+.5)/13+14*Math.sin(i*5),t=h*(.16+.24*hash(i,7)),b=h*.99,R2=w*(.030+.022*hash(i,8)),c=['#ff4fd8','#54e8ff','#ffc24a','#8ef06a','#b98aff'][i%5];k.shadowColor=c;k.shadowBlur=26;k.strokeStyle='#fff6d8';k.lineWidth=R2*.36;k.lineCap='round';k.beginPath();k.moveTo(x,b);k.quadraticCurveTo(x+9*Math.sin(i*3),b-t/2,x,b-t);k.stroke();k.fillStyle=c;k.beginPath();k.ellipse(x,b-t,R2,R2*.78,0,PI,TAU);k.quadraticCurveTo(x,b-t+R2*.34,x-R2,b-t);k.fill();k.shadowBlur=0;k.fillStyle='rgba(255,255,255,.85)';for(const [a,d,e] of[[-.5,.32,.13],[.05,.52,.16],[.52,.26,.11]]){k.beginPath();k.arc(x+a*R2,b-t-d*R2,e*R2,0,7);k.fill()}}
 for(const [x,y] of[[.20,.70],[.79,.66],[.63,.80]])for(const e of[-1,1]){k.fillStyle='#fff6b0';k.beginPath();k.ellipse(w*x+e*13,h*y,8,11,0,0,7);k.fill();k.fillStyle='#14203a';k.beginPath();k.arc(w*x+e*12,h*y+2,4.5,0,7);k.fill()}}
// Yleisön patsaat: kymmenen erilaista bilettäjää, kukin kädet alhaalla ja ylhäällä. Isoin tukka ja sienihattu vain kerran, jotta lava näkyy.
function crowdSet(n){const list=[],seen={};setFine(.45);for(let i=3;list.length<n*2&&i<400;i++){const r=someone(i,'bile'),h=r.hat?.type||r.hair.type,big=/afro|kihara|kärpäs|lieri|wiz|olki/.test(h)?'iso':h;if((seen[big]||0)>=(big==='iso'?1:2))continue;seen[big]=(seen[big]||0)+1;const j=list.length/2;list.push(statue(r,['tallaus','kumijalka','seinäruusu','aallot'][j%4],.4+j*.13),statue({...r,hold:undefined},'cheer',.2+j*.1))}setFine(gauge());return list}
// Metsälava: kelohirsistä koottu lava kahden ison kuusen ja jättisienten välissä.
function forestStage(){return sculpt(s=>{const BARK=0x6b4a34,H=.7;
 for(let i=0;i<14;i++)s.p.put(geo.cyl(1,8),()=>tone(0x9a6b45,.8+.35*hash(i)),0,H-.12,1.5-i*.36,[.19,8.4,.19],0,0,PI/2);for(let i=0;i<9;i++)s.p.put(geo.cyl(1,8),tone(BARK,.8+.4*hash(i)),-4+i,H/2,1.62,[.13,H,.13]);
 for(const e of[-1,1]){s.p.tube((x,y)=>tone(BARK,.8+.35*hash(floor(y*5),e)),[[e*4.1,0,.9],[e*3.95,2.6,.7],[e*4.15,5.0,.5]],.30,.20,9,14);s.p.tube(tone(BARK,1.1),[[e*4.05,3.2,.7],[e*4.9,3.9,.9],[e*5.3,4.8,.9]],.13,.05,7,8);lantern(s,e*5.2,4.6,.95,e<0?0x7dff6a:0xffb347,.6,.26)}
 s.p.tube(tone(BARK,1.05),[[-4.6,4.75,.55],[0,5.15,.55],[4.6,4.75,.55]],.22,.20,9,20);for(let i=0;i<30;i++){const x=-4.4+i*.303;s.c.sheet(1,3,(u,v)=>[x+(u-.5)*.24*(1-v),4.75+.32*cos(x*.33)-v*(.45+.55*hash(i)),.78],(u,v)=>mixc(0x5f8a3a,0x9ac85a,hash(i,2)))}
 // Taustakangas: hehkuva metsä
 {const o=new T.Mesh(new T.PlaneGeometry(7.5,3.75),picture(1024,512,uvForest,0x2a7a6a));o.position.set(0,H+2.15,-3.2);s.group.add(o);s.p.beam(tone(BARK,1.1),[-3.9,H+4.05,-3.2],[3.9,H+4.05,-3.2],.09)}
 for(const e of[-1,1]){speakers(s,e*5.3,0,.6,3,1.0,-e*.12,e<0?0x7dff6a:0x4fc3ff,.86);mushroom(s,e*6.6,.4,2.6,1.15,e<0?0xff5fa8:0x54b8ff);mushroom(s,e*7.4,1.4,1.4,.62,0xffb347);mushroom(s,e*5.9,1.9,.7,.36,0xc66bff)}
 bulbs(s,[-4.1,4.4,.9],[4.1,4.4,.9],.7,26,[0xffe9a8,0xffb0e0,0xffe9a8,0xa8ffd0],.075);
})}
const table=(s,h,c,w=1.5)=>{s.p.box(WOOD,0,h+.90,.35,w*2,.08,.8);s.c.sheet(16,3,(u,v)=>[(u-.5)*w*2.06,h+.92-.90*v,.77+.03*sin(u*50)*v],(u,v)=>floor(u*8)%2?c[0]:v>.8?c[2]:c[1]);
 for(const k of[-1,1]){s.p.box(0x2c2838,k*.62,h+.99,.36,.72,.10,.56);s.p.put(geo.cyl(1,20),0x15121f,k*.62,h+1.05,.34,[.23,.03,.23]);s.g.put(geo.ring(.07,20),k<0?0x54d8ff:0xff5fa8,k*.62,h+1.07,.34,.235,PI/2)}s.p.box(0x38344a,0,h+1.0,.36,.44,.13,.56);for(let i=0;i<4;i++)s.g.box(NEON[i],-.15+i*.10,h+1.07,.36,.035,.02,.30)};

export function festivalView(F,{high=true}={}){
 const L=look({night:1,sun:[-.16,.02,-1],disc:0,sunC:0xffc850,land:[.085,.06,.0,0],landA:0x2a3a52,landB:0x142a28,fog:[34,120],lamp:[-.35,.80,.50],uv:.5}),A=place(L,{high,fov:33,shadow:16}),g=A.scene,U=A.u,ns=max(1,min(3,F.ns)),v3=new T.Vector3(),c1=new T.Color();
 const cast=[],shows=[],off=[],lite=!high;
 // Maa, metsä ja festarialueen kalusteet
 A.build(s=>{const r=seeded(17);s.p.sheet(60,60,(u,v)=>{const x=(u-.5)*190,z=-60+150*v;return[x,.5*(.5+.5*sin(x*.31+z*.17))*ease(hypot(x*.8,z-12),30,60)-.02,z]},(u,v)=>tone(0x5f8a44,.86+.24*r()));
  const worn=(x,z,a,b,c)=>s.p.sheet(22,5,(u,v)=>[x+cos(u*TAU)*a*v*(1+.07*sin(u*40)),.012+.004*(1-v),z+sin(u*TAU)*b*v*(1+.07*sin(u*31))],()=>tone(c,.86+.28*r()));worn(0,10,10,9,0xa87c50);if(ns>1)worn(-18,16.5,8,7.5,0xa8804f);if(ns>2)worn(18,16.5,8,7.5,0x8a6844);
  for(const e of[-1,1]){s.p.beam(0x4a4459,[e*11,0,11],[e*11,5.0,11],.08);bulbs(s,[e*4.2,5.0,1.2],[e*11,4.9,11],.8,22)}
  for(const [x,z] of[[-7.6,7],[7.6,7],[-13,25],[13,25]]){s.p.beam(0x4a4459,[x,0,z],[x,4.8,z],.07);const f=s.move(x,4.7,z,k=>k.u.sheet(5,6,(u,v)=>[u*.95,-v*2.5*(1-.12*u),.0],(u,v)=>[0xff4fa8,0xffd84a,0x54d8ff,0x8ef06a][(floor(v*3)+(x>0?1:0))%4]));s.tick(t=>{f.rotation.y=.35*sin(t*1.3+x+z)+(x>0?PI:0)})}});
 const r=seeded(60),ring=(n,a,b,x0,x1)=>{const o=[];let guard=0;while(o.length<n&&guard++<4000){const w=r()*TAU,q=a+r()*(b-a),x=cos(w)*q*1.35,z=12+sin(w)*q;if(z>26&&abs(x)<26)continue;if(SITES.slice(0,ns).some(p=>hypot(x-p.x,z-p.z)<9||hypot(x-p.x-sin(p.ry)*14,z-p.z-cos(p.ry)*14)<11))continue;o.push([x,z,.9+.5*r(),r()*7,.75+.35*r()])}return o};
 spread(g,pine(5),mats.p,ring(lite?34:58,17,46),false);spread(g,spruce(4),mats.p,ring(lite?70:130,22,62),false);spread(g,birch(3),mats.p,ring(lite?14:26,17,38),false);
 for(const [k,x,z,ry] of[['astra_teltta_ryhma',-34,30,.8],['astra_teltta_ryhma',33,31,-.7],['astra_teltta_kupoli',-29,34,.5],['astra_bajamaja',17,1,-.6],['astra_nuotio',-12.4,6,0]])A.add(props[k](),x,0,z,ry);
 // Lavat omissa ryhmissään, jotta sama koodi asettaa soittajat ja yleisön jokaiselle.
 const stages=SITES.slice(0,ns).map((q,i)=>{const o=new T.Group();o.position.set(q.x,0,q.z);o.rotation.y=q.ry;g.add(o);
  if(i===0){const b=buildStage('festival',{floor:q.h,cloth:q.cloth},f=>f,o,null);for(const m of b.models)A.tick((t,e)=>m.tick(t,{night:1,beat:0,...e}))}
  else{const m=(i===1?chillTent:forestStage)();o.add(m.root);A.tick((t,e)=>m.tick(t,{night:1,beat:0,...e}))}
  const m=sculpt(s=>table(s,q.h,q.cloth,i===1?1.15:1.5));m.root.position.z=i===1?-.9:-.2;o.add(m.root);
  return{...q,i,o,dz:i===1?-1.05:-.32,wx:(x,z)=>q.x+x*cos(q.ry)+z*sin(q.ry),wz:(x,z)=>q.z-x*sin(q.ry)+z*cos(q.ry)}});
 // Päälavan valotaulu: festivaalin nimi, artistin nimi tai logo
 const sign=picture(768,200,(k,w,h)=>{const q=k.createLinearGradient(0,0,w,0);['#ff4fa8','#8a4ff0','#2f8ae0'].forEach((c,i)=>q.addColorStop(i/2,c));k.fillStyle='#120a26';k.fillRect(0,0,w,h);k.strokeStyle=q;k.lineWidth=12;k.strokeRect(12,12,w-24,h-24);const fit=(t,y,s,c)=>{do k.font='800 '+s+'px system-ui';while(k.measureText(t).width>w-80&&--s>18);k.fillStyle=c;k.textAlign='center';k.textBaseline='middle';k.fillText(t,w/2,y)};fit(String(F.name||'Festivaali'),80,74,'#ffe066');fit(typeof paArt==='function'?paArt():'',146,40,'#ffffff')},0xff4fa8);
 {const o=new T.Mesh(new T.PlaneGeometry(6.4,1.67),sign);o.position.set(0,6.35,1.25);g.add(o);A.build(s=>{s.p.box(INK,0,6.35,1.16,6.7,1.92,.14);for(const x of[-2.8,2.8])s.p.beam(0x8a86a0,[x,5.2,1.15],[x,5.5,1.15],.05)},0,0,0)}

 // Yleisö: lähimmät ovat eläviä hahmoja, muut monistettuja patsaita (gig.js).
 const pool=crowdSet(lite?6:10),kinds=pool.length/2,mass=stages.map(q=>{const rnd=seeded(77+q.i*13),list=[];let guard=0;while(list.length<q.n&&guard++<6000){const z=(q.i===1?5.4:3.4)+rnd()*(q.i===0?9.4:7.4),x=(rnd()-.5)*2*(5.6+(z-3)*.24);if(list.some(p=>hypot(p.x-x,p.z-z)<.72))continue;list.push({x,z,r:rnd(),ph:rnd()<.5?0:.5,s:.92+.16*rnd(),c:rnd(),k:floor(rnd()*kinds),tint:new T.Color(.80+.24*rnd(),.80+.24*rnd(),.80+.24*rnd())})}
  return{q,list,inst:pool.map(m=>{const o=new T.InstancedMesh(m,flesh,q.n);for(let j=0;j<q.n;j++)o.setColorAt(j,c1.set(0xffffff));o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);q.o.add(o);return o})}});
 const near=stages.map(q=>Array.from({length:lite?3:5},(_,i)=>{const f=folk({...someone(211+q.i*29+i*7,'bile'),...(i%2?{}:{hold:undefined})}),x=(i-(lite?1:2))*1.75+.4*sin(i*5+q.i),z=(q.i===0?11.2:10.2)+.5*cos(i*3);f.root.position.set(x,0,z);f.root.rotation.y=PI+.5*sin(i*2.7+q.i);q.o.add(f.root);cast.push(f);return{f,i,ph:hash(i,q.i)}}));
 const phones=new T.InstancedMesh(new T.BoxGeometry(.075,.12,.02),new T.MeshBasicMaterial({color:0xe8f6ff,fog:false}),130);phones.frustumCulled=false;g.add(phones);
 // Esiintyjät kävelevät lavalle sivusta ja poistuvat toiselta puolelta.
 function enter(a,st,slot,of){const q=stages[st];if(!q)return null;const f=a.hero?null:folk(recipe(a)),h=a.hero?A.hero(x=>({...x,gear:(x.gear||[]).filter(k=>k[0]!=='reppu'&&k!=='bag'&&k[0]!=='bag')})):null,p={a,st,f,h,x:-3.9,to:of>1?(slot-(of-1)/2)*1.5:0,ry:PI/2,out:0};if(f){q.o.add(f.root);cast.push(f)}shows.push(p);return p}
 function leave(p){p.out=1;p.to=4.4}
 let round=-1,guest=null,hero=null;
 function lineup(){
  if(F.ph==='dawn'){for(const p of shows)if(!p.a.hero&&!p.out)leave(p);if(!hero){hero=enter({hero:1},0,0,1);hero.x=-1.6}return}
  if(F.round!==round){round=F.round;for(const p of shows)if(!p.out&&p!==guest)leave(p);const acts=F.rounds[round]||[];for(const a of acts){const all=acts.filter(b=>b.st===a.st);const p=enter(a,a.st,all.indexOf(a),all.length);if(p)p.q=a}}
  for(const p of shows)if(!p.out&&p.q&&(p.q.gone||p.q.n!==(p.nm??=p.q.n))){leave(p);if(!p.q.gone){const n=enter(p.q,p.st,0,1);if(n)n.q=p.q}}
  if(F.gu&&!guest)guest=enter(F.gu.a,0,1,1),guest&&(guest.to=1.5);if(!F.gu&&guest){leave(guest);guest=null}
 }
 // Valokeilat ja värivalot seuraavat kuvassa olevaa lavaa.
 const cone=new T.CylinderGeometry(.09,1.05,1,18,1,true).translate(0,-.5,0),fade=[];for(let i=0;i<cone.attributes.position.count;i++){const k=Math.pow(1+cone.attributes.position.getY(i),1.6);fade.push(k,k,k)}cone.setAttribute('color',new T.Float32BufferAttribute(fade,3));
 const beams=stages.flatMap(q=>Array.from({length:q.i===0?6:4},(_,i)=>{const o=new T.Mesh(cone,new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})),n=q.i===0?6:4;o.position.set((i-(n-1)/2)*(q.i===0?1.36:q.i===1?1.5:2.1),q.i===0?4.8:q.i===1?3.9:4.7,q.i===0?1.2:.6);o.scale.set(1.2,q.i===1?6:12,1.2);o.renderOrder=2;q.o.add(o);return{o,q,i}}));
 const wash=[0,1,2].map(i=>A.lamp(0,3,2,NEON[i],0,14)),fire=A.lamp(-12.4,1.1,6,0xff8a3a,10,9);
 // Sade, konfetti ja aamun lyhdyt
 const drops=new T.InstancedMesh(new T.BoxGeometry(.018,.75,.018),new T.MeshBasicMaterial({color:0xb8d4ff,transparent:true,opacity:.5,fog:false}),lite?160:340);drops.frustumCulled=false;drops.visible=false;g.add(drops);
 const bits=Array.from({length:lite?90:170},(_,i)=>({a:hash(i)*TAU,v:2.2+3.4*hash(i,2),u:5.5+4.5*hash(i,3),s:hash(i,4),t:9})),conf=new T.InstancedMesh(new T.PlaneGeometry(.17,.11),new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}),bits.length);conf.frustumCulled=false;bits.forEach((b,i)=>conf.setColorAt(i,c1.set([0xff5fa8,0xffd84a,0x54d8ff,0x8ef06a,0xc66bff,0xffffff][i%6])));g.add(conf);
 const lamps=Array.from({length:18},(_,i)=>({x:-13+26*hash(i),z:-3+15*hash(i,2),v:.55+.5*hash(i,3),d:.4+2.6*hash(i,4)})),paper=(()=>{const k=clay();k.sheet(10,5,(u,v)=>{const a=u*TAU,q=.24*(.72+.42*sin(v*PI*.9+.3));return[cos(a)*q,-.3+.62*v,sin(a)*q]},(u,v)=>mixc(0xffe08a,0xff8a4a,v));return k.geometry()})(),paperI=new T.InstancedMesh(paper,mats.g,lamps.length);paperI.frustumCulled=false;paperI.visible=false;g.add(paperI);
 const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),s3=new T.Vector3(),put=(o,i,x,y,z,s=1,rx=0,ry=0,rz=0)=>o.setMatrixAt(i,m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),s3.setScalar(s)));
 const birds=Array.from({length:7},(_,i)=>{const m=sculpt(s=>{const w=[-1,1].map(e=>s.move(0,0,0,k=>k.p.sheet(3,1,(u,v)=>[e*u*.62,.10*sin(u*PI),(v-.5)*.26*(1-u*.7)],0x2a2438)));s.p.put(geo.ball(1),0x2a2438,0,0,0,[.07,.06,.24]);s.tick(t=>{const a=.65*sin(t*9+i*1.7);w[0].rotation.z=-a;w[1].rotation.z=a})});A.add(m);m.root.visible=false;return m.root});
 const eye=new T.Vector3(),aim=new T.Vector3(),toE=new T.Vector3(),toA=new T.Vector3();let first=true,time=0,hands=0,glow=1,cheers=F.cheers|0,had=false,blast=9,blastAt=[0,0],dawnAt=0,wide=33;
 function boom(x,z){blast=0;blastAt=[x,z];for(const b of bits)b.t=0}
 function light(u){let i=1;while(i<SKY.length-1&&u>SKY[i][0])i++;const a=SKY[i-1],b=SKY[i],k=clamp((u-a[0])/(b[0]-a[0]));const C=(n,o)=>o.setHex(mixc(a[n],b[n],k),T.LinearSRGBColorSpace);C(1,U.top.value);C(2,U.mid.value);C(3,U.hor.value);U.star.value=lerp(a[4],b[4],k);A.hemi.intensity=lerp(a[5],b[5],k);A.sun.color.setHex(mixc(a[6],b[6],k));A.sun.intensity=lerp(a[7],b[7],k);g.fog.color.setHex(mixc(a[3],b[3],k));L.uv=lerp(.55,.12,clamp(u-1))}
 function draw(renderer,{dt=0,fx=true}={}){
  const cur=min(F.cur,ns-1),q=stages[cur],dawn=F.ph==='dawn',du=dawn?clamp(F.dawn/9):0,power=F.out>0?0:1,hy=clamp((F.m[cur]||0)/100),beat=F.t*2.3,pulse=1-(beat-floor(beat)),kick=fx?pulse*pulse:.35;time+=dt;
  light(dawn?1+ease(du):clamp(feProg()*1.15));U.disc.value=dawn?.075:0;U.sunD.value.set(-.17,lerp(-.03,.155,ease(du,.05,.95)),-1).normalize();
  glow=damp(glow,power,5,dt);hands=damp(hands,dawn?1:F.cheerCD>2.6||F.sur>0?1:clamp((hy-.4)*1.5),5,dt);sign.color?.setScalar?.((.35+.65*glow)*(.9+.1*kick));
  if((F.cheers|0)!==cheers){cheers=F.cheers|0;boom(q.wx(0,5),q.wz(0,5))}if(!!F.gu!==had){had=!!F.gu;if(had)boom(0,4)}if(dawn&&!dawnAt){dawnAt=1;boom(0,5)}
  lineup();A.step(dt,beat,fx);
  // Soittajat
  for(let i=shows.length-1;i>=0;i--){const p=shows[i],s=stages[p.st],d=p.to-p.x,go=abs(d)>.05,sp=go?min(1.7,abs(d)/max(dt,.001)):0;p.x+=Math.sign(d)*min(abs(d),1.7*dt);
   if(p.out&&!go){if(p.f){p.f.root.removeFromParent();p.f.dispose();cast.splice(cast.indexOf(p.f),1)}shows.splice(i,1);continue}
   const want=go?(d>0?PI/2:-PI/2):0,k=want-p.ry;p.ry+=Math.atan2(sin(k),cos(k))*(1-Math.exp(-9*dt));const act=go?null:p.h?(du>.62?'wave':'cheer'):power?'dj':'raapii';
   const z=s.dz-(p.h?0:.12);if(p.f){p.f.root.position.set(p.x,s.h-p.f.feet,z);p.f.root.rotation.y=p.ry;p.f.step(dt,sp,act,hash(i),beat)}else Object.assign(p.h,{x:s.wx(p.x,z+1.35),z:s.wz(p.x,z+1.35),y:s.h,ry:p.ry+s.ry,act,speed:sp})}
  // Yleisö
  const jump=(fx?1:.35)*(.03+.24*hy)*(power?1:.12);let ph=0;
  mass.forEach(({q:s,list,inst},si)=>{const show=dawn?si===0||!lite:si===cur;for(const o of inst){o.visible=show;o.count=0}if(!show)return;const n=floor(list.length*(dawn?max(.6,min(1,.15+(F.cr[si]||0)/FE_STG[si].cap*.95)):min(1,.15+(F.cr[si]||0)/FE_STG[si].cap*.95)));
   for(let i=0;i<n;i++){const p=list[i],up=p.r<hands*.8,o=inst[p.k*2+(up?1:0)],y=abs(sin((beat+p.ph)*PI))*jump*(.7+.6*p.c);o.setColorAt(o.count,p.tint);put(o,o.count++,p.x,y,p.z,p.s,0,PI+Math.atan2(p.x,p.z+2)*.8,.08*sin(beat*PI+p.r*9)*hy);
    if(F.out>0&&si===cur&&i%2&&ph<130)put(phones,ph++,s.wx(p.x+.2,p.z-.2),1.95+.05*sin(time*2+i),s.wz(p.x+.2,p.z-.2),1,0,s.ry,.2*sin(time*1.6+i))}
   for(const o of inst)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true});phones.count=ph;phones.visible=ph>0;phones.instanceMatrix.needsUpdate=true;
  near.forEach((l,si)=>{for(const p of l){const on=si===cur||dawn&&si===0;p.f.root.visible=on;if(!on)continue;p.f.lift(hands>.55&&p.i%2===0?hands:0,.2*sin(beat*PI+p.i));p.f.step(dt,0,F.rainT>0&&hy<.45?'puuska':hy>.72&&p.i%3===0?'pogo':power?'dance':'katselu',p.ph,beat+(p.i%2?.5:0))}});
  // Valot
  for(const {o,q:s,i} of beams){const a=sin(beat*PI/6+i*1.3)*(fx?.5:.15),on=s===q||s.i===cur;o.visible=on;if(!on)continue;v3.set(a-(o.position.x)*.05,s.i===1?-1.2:-.46-.14*sin(beat*PI/9+i),1).normalize();o.quaternion.setFromUnitVectors(s3.set(0,-1,0),v3);o.material.color.setHex(NEON[(i+floor(beat/4))&3]);o.material.opacity=(.08+.24*kick*(.3+.7*hy))*glow*(1-.85*ease(du,.2,.8))}
  wash.forEach((o,i)=>{const x=[-2.6,2.6,0][i],z=i===2?6.5:2.4;o.position.set(q.wx(x,z),q.h+(i===2?3.6:3.2),q.wz(x,z));o.color.setHex(q.i===1?[0xffb060,0xff8ad0,0xffd890][i]:NEON[(i+floor(beat/4))&3]);o.intensity=(q.i===1?20:23)*glow*(.35+.65*hy)*(.55+.45*kick)*(1-.8*du)});fire.intensity=(F.out>0?26:12)*(1+.15*sin(time*11))*(1-.7*du);
  // Sää ja juhla
  drops.visible=F.rainT>0;if(drops.visible){for(let i=0;i<drops.count;i++){const x=eye.x+(hash(i)-.5)*26,z=eye.z+(hash(i,2)-.5)*26,y=9-((time*(fx?11:5)+hash(i,3)*10)%10);put(drops,i,x,y,z,1,0,0,.12)}drops.instanceMatrix.needsUpdate=true}
  blast+=dt;conf.visible=fx&&blast<5;if(conf.visible){bits.forEach((b,i)=>{const t=max(0,blast-.12*b.s),y=2.2+b.u*t-2.6*t*t*(t<1.1?1:1);const yy=t<1?2.2+b.u*t-3*t*t:max(.05,2.2+b.u-3-(1.15+.7*b.s)*(t-1));put(conf,i,blastAt[0]+cos(b.a)*b.v*min(t,1.6)+.3*sin(t*2+i),yy,blastAt[1]+sin(b.a)*b.v*min(t,1.6),yy>.06&&blast<4.4?1:0,t*4+i,t*3,i)});conf.instanceMatrix.needsUpdate=true}
  paperI.visible=dawn;if(dawn){lamps.forEach((p,i)=>{const t=max(0,F.dawn-p.d);put(paperI,i,p.x+.8*sin(t*.5+i),1.6+p.v*t*1.35,p.z-.25*t,t>0?min(1,t*2)*1.25:0,.08*sin(t+i),i)});paperI.instanceMatrix.needsUpdate=true}
  birds.forEach((o,i)=>{o.visible=dawn&&du>.3;o.position.set(-26+(F.dawn-2.7)*7.5+i*1.5*(i%2?1:.7),9.5+.7*sin(time+i)+abs(i-3)*.5,-9-i);o.rotation.y=PI/2;o.scale.setScalar(1.3)});
  // Kamera: valitun lavan yleisön yllä, lopussa nousu koko aukion ylle
  const back=q.i===0?20:18.5,sway=fx?1:0;toE.set(q.wx(1.1+1.1*sin(time*.13)*sway,back),q.i===0?6.4:5.6,q.wz(1.1+1.1*sin(time*.13)*sway,back));toA.set(q.wx(0,0),q.i===0?3.35:q.i===1?2.75:2.95,q.wz(0,0));
  if(dawn){const k=ease(du,.12,1);toE.set(lerp(1.6,5.5,k),lerp(6.4,8.6,k),lerp(20,30,k));toA.set(lerp(0,-.6,k),lerp(3.3,6.6,k),lerp(0,-2,k))}A.fov(lerp(wide,wide*1.28,dawn?ease(du,.12,1):0));L.lamp[0]=lerp(-.35,-.80,du);L.lamp[1]=lerp(.80,.46,du);L.lamp[2]=lerp(.50,.10,du);
  if(first){eye.copy(toE);aim.copy(toA);first=false}else{const k=1-Math.exp(-(dawn?2.2:3.4)*dt);eye.lerp(toE,k);aim.lerp(toA,k)}
  A.look([eye.x,eye.y,eye.z],[aim.x,aim.y,aim.z]);A.render(renderer,v3.set(lerp(q.wx(0,5),aim.x,.2),0,q.wz(0,5)).clone());
 }
 return{A,draw,resize(w,h){wide=w/h>1.9?29:w/h<1.2?42:33;A.resize(w,h);A.fov(wide)},dispose(){for(const f of cast)f.dispose();for(const m of pool)m.dispose();sign.map?.dispose?.();A.dispose()}};
}
