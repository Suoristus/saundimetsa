// Joogatunti 3D:nä (SCREENS.yoga, js/henki.js): sama Hengitystila kuin kylässä, ja koko ryhmä liikkuu hengityksen tahdissa.
// Peli laskee hengityksen ja osumat. Tämä antaa pelille ympyrän paikan ruudulla (ring) ja näyttää tuloksen: täydellinen = terälehtiä, ohi = horjahdus.
import * as T from './lib/three.module.js';
import {place,look,damp,clamp,hash,mixc,TAU} from './matka-kit.js';
import {AAMU,buildRoom,effects,X,Z} from './rooms.js';
import {BACK} from './rooms-kit.js';
import {geo,sculpt} from './astra-kit.js';
import {someone} from './folk-cast.js';
import {critters} from './critters.js';

const {sin,cos,abs,floor,PI}=Math,CYCLE=5.2,POSE=['yVuori','yPuu','ySoturi','yKyyhky','yLootus'],bare=r=>({...r,hold:undefined,hat:undefined,shoes:{type:'paljas'}});
const RING=[3.02,2.62,BACK+.16,1.0]; // hengitysympyrä seinällä Aamun vieressä
export function yogaView(D,{high=true}={}){
 const L=look({top:0x3a2a30,mid:0x3a2a30,hor:0x3a2a30,fogC:0x3a2a30,fog:[40,90],sky:0xfff6ea,ground:0xe0b890,hemi:1.5,key:0xffe8c0,power:1.55,lamp:[.32,.84,.52],uv:.35}),A=place(L,{high,fov:31,shadow:9});A.S.dome.visible=false;A.scene.background=new T.Color(0x3a2a30);
 const anim=[],fx=effects(A.scene,A.own,anim),env={SI:null,time:0,beat:0,night:0,play:0,step:0,near:()=>true};
 const room=sculpt(s=>buildRoom('jooga',s,fx,SI_IN.jooga));A.scene.add(room.root);A.lamp(-5,2.6,-2.4,0xffe0a0,12,8);A.lamp(5.6,2.4,-2.6,0xffe0a0,10,8);
 // Aamu ja pelaaja ovat salin omilla matoilla. Kaksi oppilasta tuo omat mattonsa lähemmäs, jotta koko ryhmä mahtuu kuvaan.
 for(const [x,z,c] of [[-2.75,1.0,0x7ac0a8],[3.25,.35,0xf0b05a]])A.build(s=>{s.c.sheet(14,7,(u,v)=>[(u-.5)*2.7,.035,(v-.5)*1.2],(u,v)=>v<.15||v>.85||floor(u*14)%7===0?mixc(c,0xffffff,.4):c);s.c.put(geo.cyl(1,12),mixc(c,0x2a2030,.15),1.37,.09,0,[.085,1.2,.085],PI/2)},x,0,z);
 const act=()=>POSE[D.pi??0]||'yVuori',Q=[[A.who(bare(AAMU),X(400),Z(240),.12,null,{y:.05}),0],[A.who(bare(someone(154)),-2.75,1.0,.45,null,{y:.05}),.10],[A.who(bare(someone(19)),3.25,.35,-.45,null,{y:.05}),-.08]],me=A.hero(r=>({...r,shoes:{type:'paljas'},hat:undefined,gear:(r.gear||[]).filter(g=>!/reppu|phones|bag/.test(String(g[0]?.length>1?g[0]:g)))}));
 Object.assign(me,{x:X(400),z:Z(366)+.12,ry:.10,y:.05});
 const cat=critters.cat({id:'jooga'});cat.root.position.set(X(560),.03,Z(300));cat.root.rotation.y=-.6;A.scene.add(cat.root);
 // Terälehdet leijuvat ylös täydellisestä hengityksestä.
 const petals=Array.from({length:26},(_,i)=>({a:i*2.4,r:.35+.9*hash(i),v:.7+.8*hash(i,2),s:.6+.7*hash(i,3)}));let burst=9,wob=0,last=null;
 A.swarm(26,0xffa8cc,.055,(i,t,v)=>{const p=petals[i],q=burst*p.v/2.6;v.set(me.x+cos(p.a+burst)*p.r*(1+q),.4+2.6*q,me.z+sin(p.a+burst)*p.r*(1+q));return burst<2.6?p.s*sin(PI*clamp(q)):0});
 function draw(renderer,{dt=0,fx:on=true}={}){
  const c=(D.t%CYCLE)/CYCLE,breath=.5-.5*cos(c*TAU),pose=act();env.time=A.t;burst+=dt;wob=damp(wob,0,1.5,dt);
  if(D.flash&&D.flash!==last){last=D.flash;if(D.flash.k===2)burst=0;if(D.flash.k===0)wob=1}
  for(const [p] of Q)p.act=pose;me.act=pose;
  // Horjahdus: pelaaja heiluu ja tasaantuu.
  me.root.rotation.z=on?.16*wob*sin(A.t*9):0;
  A.step(dt,breath,on);room.tick(A.t,env);if(on)for(const f of anim)f(A.t);cat.step(dt);
  A.look([2.9+.12*sin(A.t*.13),2.5+.07*breath,9.2],[.50,1.32,-1.6]);A.render(renderer);
 }
 return{A,draw,resize:A.resize,dispose(){cat.dispose();A.dispose()},
  // Hengitysympyrän keskipiste ja säde pelin 800 × 520 -ruudulla
  ring(){const a=A.at(RING[0],RING[1],RING[2]),b=A.at(RING[0],RING[1]+RING[3],RING[2]);return a&&b?[a[0],a[1],abs(a[1]-b[1])]:null}};
}
