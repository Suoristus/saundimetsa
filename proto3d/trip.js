// Mohikaanin opastusmatka 3D:nä. Peli laskee kokeet, ajoituksen ja pisteet (js/hahmot.js, TR).
// Tämä piirtää saman tilan: ratsastus Kelohirvellä kolmen maailman halki, kysyjät polulla ja kokeet esineinä.
// Kokeiden paikat ovat pelin 800×520-ruudun koordinaateissa, joten osoitin ja ajoitus osuvat samaan kohtaan kuin 2D:ssä.
import * as T from './lib/three.module.js';
import {geo,sculpt,shared} from './astra-kit.js';
import {heroNow,makeHero} from './hero.js';
import {folk} from './folk.js';
import {fromLook,heroLook} from './folk-cast.js';
import {EDGE,PART,KINDS,RAIN,at,buildWorld,curtain,gate,heading,lights,mushroom,pathX,pathY,road,sky,steamSea} from './trip-worlds.js';
import {asker,drumFace,flyingDrum,snagMoose,stones} from './trip-beings.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k,ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b),damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const VW=800,VH=520,FOV=54,NEAR=5.2,WIDE=2.15; // koe-esineiden etäisyys ja ratsastuksen leveys
const glow=(color,opacity=1,extra={})=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,...extra});
let puffMap;export function puff(){if(puffMap!==undefined)return puffMap;if(typeof document==='undefined')return puffMap=null;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'#ffffff80');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return puffMap=new T.CanvasTexture(c)}
export const kindAt=s=>s<EDGE[0]?0:s<EDGE[1]?1:2;

// Maailmojen järjestys arvotaan pelissä, joten kukin maailma rakennetaan omalle paikalleen ja matka hyppii niiden välillä portista.
// w = [ensimmäinen, toinen, kolmas] → matka s (−22…242) siirretään oikean maailman kohdalle.
export function shiftFor(order,s){const i=kindAt(s);return s+(KINDS.indexOf(order[i])-i)*PART}

export function tripView(D,{high=true}={}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,VW/VH,.1,140),far=lights.metsa.fog[1],own=[],order=[D.wl[0],D.wl[2],D.wl[4]];
 scene.add(cam);scene.fog=new T.Fog(0,10,60);
 const dome=sky(),lane=road(66),sea=steamSea();scene.add(dome.o,lane.o,sea.o);
 const worlds={},veils=[];for(const k of KINDS){const w=worlds[k]=buildWorld(k,high);scene.add(w.root)}
 [[150,-24,70,20,1],[166,24,80,24,2],[206,-30,60,26,4]].forEach(a=>{const c=curtain(...a);veils.push(c);scene.add(c.o)});
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),lamp=new T.PointLight(0xffffff,26,15,1.5),front=new T.PointLight(0xffe0b0,0,16,1.4);scene.add(hemi,sun,sun.target,lamp,front);
 // Portit: jokaisen osuuden lopussa seuraavan maailman värit
 const tone={metsa:[0x2fd08a,0x7a4fd8],sauna:[0xff7a3a,0xd03a8a],revontuli:[0x3affc0,0x4a5aff]};
 const gates=[0,1].map(i=>{const s=shiftFor(order,EDGE[i]-.01),g=gate(s,...tone[order[i+1]]);scene.add(g.o);return g});

 // Ratsu, pelaaja, Mohikaani ja rumpu
 const mount=new T.Group();scene.add(mount);const moose=snagMoose();mount.add(moose.root);
 const hero=makeHero(mount,r=>({...r,gear:(r.gear||[]).filter(g=>g!=='bag'&&g[0]!=='reppu'&&g[0]!=='bag')}));hero.actor.position.set(0,1.02,-.16);
 const guide=new T.Group();scene.add(guide);const drum=flyingDrum();guide.add(drum.root);
 const moh=folk({...fromLook(null,'mohikaani'),hold:undefined,job:undefined});moh.root.position.set(0,.02,-.28);guide.add(moh.root);
 const blobMat=new T.MeshBasicMaterial({color:0x05030c,transparent:true,opacity:.42,depthWrite:false,map:puff()}),blob=new T.Mesh(new T.PlaneGeometry(3,4.4).rotateX(-PI/2),blobMat),blob2=new T.Mesh(blob.geometry,blobMat);blob2.scale.setScalar(.8);scene.add(blob,blob2);
 // Kipinät: kerättävät polulla ja kerätyt sarvien ympärillä
 const spark=new T.IcosahedronGeometry(.17,0),gem=new T.MeshBasicMaterial({color:0xfff0a0,fog:false}),halo=(c,s=1)=>{const o=new T.Sprite(new T.SpriteMaterial({map:puff(),color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));o.scale.setScalar(s);return o};
 const items=Array.from({length:12},()=>{const o=new T.Group(),a=new T.Mesh(spark,gem),h=halo(0xffc84a,1.5);o.add(a,h);o.visible=false;scene.add(o);return{o,a,h}});
 const orbit=new T.InstancedMesh(new T.IcosahedronGeometry(.045,0),gem,45);orbit.frustumCulled=false;orbit.count=0;scene.add(orbit);const m4=new T.Matrix4(),v=new T.Vector3(),v2=new T.Vector3(),c1=new T.Color(),c2=new T.Color();
 const burst=Array.from({length:14},(_,i)=>{const o=halo(RAIN[i%7],.5);o.visible=false;scene.add(o);return{o,t:9,a:i/14*TAU}});let burstAt=new T.Vector3(),gotBefore=0;
 // Kiinteät valopölyhiukkaset leijuvat pelaajan ympärillä
 const dustN=high?150:80,dustG=new T.BufferGeometry(),dp=new Float32Array(dustN*3),dc=new Float32Array(dustN*3),seed=i=>{const x=sin(i*127.1)*43758.5453;return x-floor(x)};for(let i=0;i<dustN;i++){c1.set(RAIN[i%7]).lerp(c2.set(0xffffff),.35);dc.set([c1.r,c1.g,c1.b],i*3)}
 dustG.setAttribute('position',new T.BufferAttribute(dp,3));dustG.setAttribute('color',new T.BufferAttribute(dc,3));const dust=new T.Points(dustG,new T.PointsMaterial({size:.14,map:puff(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));dust.frustumCulled=false;scene.add(dust);
 const steam=Array.from({length:high?16:9},(_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:puff(),color:0xffe0dc,transparent:true,opacity:0,depthWrite:false,fog:false}));scene.add(o);return o});

 // Arvoitusten kysyjät odottavat pysähdyksillään
 const asks=[];D.stages.forEach((q,i)=>{if(typeof q!=='object')return;const n=HM_RIDDLE.indexOf(q);if(n<0)return;let me=null;if(n===10){me=folk({...heroLook(heroNow()),gear:[],hat:undefined});me.root.position.y=0}const a=asker(n,me);a.i=i;a.n=n;a.k=0;a.root.visible=false;const s=shiftFor(order,hmStop(i));a.s=s+(n===3||n===8?9.4:n===10?7.2:8.2);const p=at(a.s,0,-.1);a.root.position.set(...p);a.root.rotation.y=heading(a.s)+PI;scene.add(a.root);asks.push(a)});

 // ---- kokeiden esineet kameran edessä pelin ruutukoordinaateissa
 const U=2*Math.tan(FOV*PI/360)*NEAR/VH,hud=new T.Group();hud.position.z=-NEAR;cam.add(hud);{const l=new T.PointLight(0xfff0dc,3.4,8,1.3);l.position.set(-1,1.6,-1.6);cam.add(l)}const X=x=>(x-VW/2)*U,Yy=y=>(VH/2-y)*U;
 const show=(o,x,y,z=0)=>{o.visible=true;o.position.set(X(x),Yy(y),z)},group=()=>{const g=new T.Group();g.visible=false;hud.add(g);return g};
 const ringOf=(r,w,color,op=1)=>{const o=new T.Mesh(new T.TorusGeometry(r*U,w*U,8,48),new T.MeshBasicMaterial({color,transparent:true,opacity:op,fog:false,depthWrite:false}));return o};
 // Hengitys: lumme, joka aukeaa ja sulkeutuu
 const lily=group(),petals=[];{const model=sculpt(s=>{for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=(i+r*.5)/8*TAU,c=[0xff8ad8,0xffb0e8,0xffe0f4][r],h=s.move(0,0,.03*r,p=>p.u.sheet(5,7,(u,q)=>{const w=.30*sin(PI*min(1,q*.95+.05))*(1-.15*r);return[(u-.5)*w*2,q*(1-.18*r),.16*q*q+.10*abs(u-.5)]},(u,q)=>q>.8?0xffffff:q<.25?0xffc84a:c));petals.push({h,a,r})}s.g.put(geo.ball(2),0xffe88a,0,0,.12,[.17,.17,.10])});lily.add(model.root)}
 const goal=ringOf(105,2.4,0x7dff6a,.9),wave=ringOf(1,.022,0xc8ffd8,.95);lily.add(goal,wave);
 // Paluurumpu
 const tom=group(),skin=drumFace(),aim=ringOf(1,.028,0xffe696),edge=ringOf(44,2.2,0xffffff,.5);skin.root.scale.setScalar(42*U);tom.add(skin.root,aim,edge);const tomGlow=halo(0xff8c3c,1);tom.add(tomGlow);tomGlow.position.z=-.1;
 // Rytmi: kahdeksan sienirumpua
 const caps=Array.from({length:8},(_,i)=>{const g=group(),make=c=>{const m=sculpt(s=>{mushroom(s,0,-.36,0,.62,c,i)});g.add(m.root);return m.root};return{g,idle:make(0x4a4470),on:make(0xffa23a),hit:make(0x5fe07a),h:(()=>{const h=halo(0xffffff,1.1);h.position.z=-.2;g.add(h);return h})()}});
 // Tulikärpänen ja unisieppari-rengas
 const bug=group(),wings=[];{const m=sculpt(s=>{s.p.put(geo.ball(2),0x2a2038,0,.06,0,[.07,.10,.07]);s.p.put(geo.ball(1),0x5a2a3a,0,.17,.02,.06);s.g.put(geo.ball(2),0xe8ff6a,0,-.07,0,[.085,.12,.085]);for(const d of[-1,1]){s.g.put(geo.ball(0),0xffffff,d*.03,.185,.07,.018);s.p.beam(0x2a2038,[d*.02,.21,.02],[d*.07,.31,.04],.009,.4,4);wings.push(s.move(d*.04,.10,-.03,k=>k.g.sheet(4,6,(u,q)=>[d*q*.28,.10*sin(PI*q)*(u-.3)*2.2+.10*q,0],0xbfe8ff)))}});bug.add(m.root)}const bugGlow=halo(0xe8ff5a,1.5);bug.add(bugGlow);
 const net=group(),netOk=ringOf(hmFlyR()*.7,3,0xffffff),netR=ringOf(hmFlyR(),1.2,0xffffff,.45);{const m=sculpt(s=>{const R=hmFlyR()*.7*U;for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+3)/8*TAU;s.g.beam(0xd8c8ff,[cos(a)*R,sin(a)*R,0],[cos(b)*R,sin(b)*R,0],.005,1,4)}});net.add(m.root,netOk,netR);const f=[];for(let i=-1;i<2;i++){const q=sculpt(s=>{s.u.sheet(2,6,(u,w)=>[(u-.5)*.10*sin(PI*min(1,w+.1)),-.34*w,0],i?0x6ad8ff:0xff7ad1)});q.root.position.set(i*.15,-hmFlyR()*.7*U,0);net.add(q.root);f.push(q.root)}net.feathers=f}
 const dots=Array.from({length:7},()=>{const h=halo(0xfff07a,.34);h.visible=false;hud.add(h);return h}),tail=Array.from({length:18},()=>{const h=halo(0xffd84a,.4);h.visible=false;hud.add(h);return h});
 // Muistin polun kivet
 const rocks=stones().map((m,i)=>{const g=group(),slab=sculpt(s=>{s.p.put(geo.ball(2),(x,y)=>y>.30?0x7fb86a:blend3(x,y,i),0,0,-.16,[.50,.58,.17])});g.add(slab.root,m.root);m.root.position.z=.06;const h=halo(RAIN[i],2.1);h.position.z=-.4;g.add(h);return{g,m:m.root,slab:slab.root,h}});
 function blend3(x,y,i){return[0x5a5470,0x6a6484,0x4f4a66][floor(abs(sin(x*31+y*17+i))*3)]}

 let S=hmStop(-1),lx=0,vel=0,clock=0,cut=0,W1=new T.Vector3(1,0,0),mode=0,camOff=new T.Vector3(),was='',eye=0,done=0,lakeK=0;
 const shown=s=>shiftFor(order,min(263,max(-34,s))),tint=(hex,o)=>o.set(hex);
 function resize(w,h){cam.aspect=w/h;cam.updateProjectionMatrix()}
 function place(o,s,off,y){const p=at(s,off,y);o.position.set(...p);return o}
 function draw(renderer,D,{dt,fx}){
  clock+=dt;const t=clock,q=D.tap,ride=q?.k==='ride',st=D.st;done=st>=D.stages.length?done+dt:0;
  const s0=ride?hmRideS(st,q.t):st<0?hmStop(-1):hmStop(min(st,D.stages.length-1)),prev=S;S=s0;const v0=dt>0?max(0,min(16,(S-prev)/dt)):0;vel=damp(vel,v0,10,dt);
  const s=shown(S),kind=order[kindAt(S)],L=lights[kind];let snap=clock<=dt;if(kind!==was){if(was){cut=1;snap=true}was=kind}cut=max(0,cut-dt*1.6);
  const px=ride?-q.x*WIDE:0;mode=damp(mode,ride?0:1,3,dt);lx=damp(lx,ride?px:q?.k==='mem'||q?.k==='rhythm'?0:1.35*(typeof D.stages[st]==='object'?1:0),ride?12:3,dt);
  const beat=q?.k==='drum'?1-q.t*2.4%1:1-t*2.4%1,hush=!!q&&!ride;
  // Valo ja taivas
  const w=[0,0,0];w[KINDS.indexOf(kind)]=1;lane.u.kind.value=KINDS.indexOf(kind);dome.u.w.value.set(...w);const slow=fx?1:.35;dome.u.t.value=t*slow;lane.u.t.value=t*slow;lane.u.me.value=s;lane.u.beat.value=fx?beat*beat:0;
  for(const u of[dome.u,lane.u,sea.u]){const c=u.hor.value;c.setHex(L.hor,T.LinearSRGBColorSpace)}
  scene.fog.color.set(L.hor);scene.fog.near=L.fog[0];scene.fog.far=L.fog[1];hemi.color.set(L.sky);hemi.groundColor.set(L.ground);hemi.intensity=L.hemi;sun.color.set(L.sun);sun.intensity=L.power;lamp.color.set(L.glow);
  for(const k of KINDS)worlds[k].root.visible=k===kind;sea.o.visible=kind==='sauna';sea.u.t.value=t*slow;for(const c of veils){c.o.visible=kind==='revontuli';c.u.t.value=t*slow}
  worlds[kind].tick(t*(fx?1:.5),{});
  // Ratsu ja pelaaja
  const H=heading(s),lift=done?ease(done,0,5)*3:0;place(mount,s,lx,.12+lift);mount.rotation.set(-Math.atan2(pathY(s+.6)-pathY(s-.6),1.2)*.8,H+(ride?(px-lx)*.2:0),ride?(lx-px)*.10:0);
  moose.step(dt,vel*.82);const by=moose.bone?.body?.position.y??1.24,bob=by-1.24;hero.actor.position.y=1.02+bob;hero.actor.position.x=0;hero.animate(t,dt,0,0,false,'saddle',t*2.4);
  place(blob,s,lx,.17);blob.rotation.y=H;
  // Mohikaani lentää rummullaan edellä; kokeissa hän kääntyy pelaajaan päin
  const gs=s+lerp(8.2,typeof D.stages[st]==='object'?4.6:6.4,mode),go=lerp(-2.0+.5*sin(t*.6),-3.0,mode);place(guide,gs,go,1.25+.16*sin(t*1.7)+lift);guide.rotation.set(.05*sin(t*1.3),damp(guide.rotation.y,H+(hush||dlgOpen()?PI*.80:0),4,dt),.06*sin(t*1.1));
  const hitL=max(0,1-(t*2.4%2)*1.6),hitR=max(0,1-((t*2.4+1)%2)*1.6);moh.reach.L={x:.20,y:.42-.24*hitL,z:.52,w:1};moh.reach.R={x:-.20,y:.42-.24*hitR,z:.52,w:1};moh.step(dt,0,'lotus',0,t*2.4);drum.tick(t,{});place(blob2,gs,go,.18);
  place(lamp,s+1.4,lx,3.4);place(sun,s-6,9,14);place(sun.target,s+4,0,0);
  // Kipinät
  const list=ride?q.it:[];items.forEach((m,i)=>{const o=list[i];m.o.visible=!!o&&!o.h&&o.t>q.t-.05;if(!m.o.visible)return;const ss=shown(hmRideS(st,o.t));if(ss<s-1||abs(ss-s)>46){m.o.visible=false;return}place(m.o,ss,-o.x*WIDE,1.35+.14*sin(t*3+i));m.a.rotation.set(t*2,t*3,0);m.h.material.opacity=.7+.25*sin(t*6+i)});
  const sp=D.sp|0;if(ride&&q.got>gotBefore){burstAt.copy(mount.position).y+=1.7;burst.forEach(b=>b.t=0)}gotBefore=ride?q.got:0;
  for(const b of burst){b.t+=dt;b.o.visible=b.t<.55;if(b.o.visible){const k=b.t/.55;b.o.position.set(burstAt.x+cos(b.a)*1.6*k,burstAt.y+sin(b.a)*1.3*k,burstAt.z+vel*b.t*.9+.4);b.o.scale.setScalar(.7*(1-k)+.05)}}
  orbit.count=min(45,sp);for(let i=0;i<orbit.count;i++){const a=i*2.4+t*(1.1+.05*(i%5)),r=.75+.05*(i%7),z=s+.75;const p=at(z,lx,2.55+lift+bob+.28*sin(a*1.3+i));orbit.setMatrixAt(i,m4.makeTranslation(p[0]+cos(a)*r,p[1],p[2]+sin(a)*r*.6))}orbit.instanceMatrix.needsUpdate=true;
  // Pöly ja löyly
  for(let i=0;i<dustN;i++){const z=((seed(i)*40-s*1+t*.2)%40+40)%40-6,o=(seed(i+500)-.5)*20,p=at(s+z,o,.3+seed(i+900)*7+.5*sin(t*.5+i));dp.set(p,i*3)}dustG.attributes.position.needsUpdate=true;
  steam.forEach((o,i)=>{const on=kind==='sauna';o.visible=on;if(!on)return;const src=worlds.sauna.extra[i%worlds.sauna.extra.length],k=(t*.09+i*.137)%1;o.position.set(src[0]+.5*sin(t*.4+i)+k*1.5,src[1]+k*5,src[2]);o.scale.setScalar(1.2+4*k);o.material.opacity=.55*sin(PI*k)});
  // Portit
  gates.forEach((g,i)=>{const on=g.s-s<70&&order[i]===kind;g.o.visible=on;g.u.t.value=t*slow});
  // Kysyjät nousevat esiin, kun niitä lähestytään, ja väistyvät vastauksen jälkeen
  let near=null;for(const a of asks){const here=st===a.i&&(!ride||a.s-s<26);a.k=damp(a.k,here?1:0,here?3.2:5,dt);a.root.visible=a.k>.02&&order[kindAt(hmStop(a.i))]===kind;if(!a.root.visible)continue;near=a;const e=a.k*(1+.25*sin(a.k*PI));a.root.scale.setScalar(max(.01,e));a.tick(t,dt)}
  front.intensity=near?34*near.k:0;if(near)place(front,near.s-3.4,-1.6,4.4);
  // Kamera: ratsastaessa takana, kokeissa rauhallisempi, kysyjän kohdalla sivummalla
  const talk=near?near.k*mode:0;eye=damp(eye,talk,3,dt);const lake=damp(lakeK,near?.n===10?1:0,3,dt),back=lerp(6.4,lerp(7.2,5.6-1.2*lake,eye),mode),up=lerp(3.7,lerp(3.5,3.3+2.6*lake,eye),mode);lakeK=lake;
  const A=at(s-back,lx*.45-eye*1.5,up+lift*.6),B=at(s+lerp(7,9-3.4*lake,eye),lx*.25+eye*.25,lerp(lerp(1.5,1.9,mode),near?-.25-1.1*lake:1.5,eye)+lift*.8);
  if(snap)camOff.set(...A);else{const k=1-Math.exp(-dt*(ride?14:5));camOff.lerp(v.set(...A),k)}cam.position.copy(camOff);cam.up.set(fx?.05*sin(t*.3):0,1,0);cam.lookAt(...B);dome.o.position.copy(cam.position);
  trials(D,t,fx);
  const uv=shared.uv.value,rad=shared.radius.value;shared.uv.value=.42+(fx?.14*beat*beat:0);shared.radius.value=0;renderer.render(scene,cam);shared.uv.value=uv;shared.radius.value=rad;
 }
 const dlgOpen=()=>typeof dlg!=='undefined'&&!!dlg;
 function trials(D,t,fx){
  const q=D.tap;for(const o of hud.children)o.visible=false;if(!q)return;
  if(q.k==='breath'){const b=.5+.5*sin(q.t*2.1),r=25+b*80;show(lily,VW/2,VH/2-75);wave.scale.setScalar(r);wave.material.color.set(b>=.8?0x7dff6a:0xe8fff0);goal.material.opacity=b>=.8?1:.38;for(const p of petals){const k=r*U*(.94-.13*p.r);p.h.scale.set(k*(.55+.5*b),k,k);p.h.rotation.set((1-b)*(-.75-.15*p.r)*-1,0,p.a,'ZXY')}}
  else if(q.k==='drum'){const ph=q.t*2.4%1,b=max(0,1-ph*3),win=ph<.3||ph>.82;show(tom,VW/2,VH/2-75);skin.root.scale.setScalar(42*U*(1+.13*b));skin.root.rotation.z=.05*sin(t);tomGlow.scale.setScalar((150+110*b)*U);tomGlow.material.opacity=.35+.5*b;const ap=ph>.4?(ph-.4)/.6:0;aim.scale.setScalar(ph>.4?42+(1-ap)*95:42);aim.visible=ph>.4||win;aim.material.color.set(win?0x7dff6a:0xffe696)}
  else if(q.k==='rhythm'){const bi=min(3,floor(q.t/q.bar)),ps=floor(q.t%q.bar/q.step),lis=bi<2;caps.forEach((c,i)=>{const on=q.pat.includes(i),act=ps===i&&q.t<q.dur,used=!!q.used[bi+':'+i],k=q.t%q.step/q.step;show(c.g,VW/2+(i-3.5)*78,212);c.idle.visible=!on;c.on.visible=on&&!used;c.hit.visible=used;const b=act&&(on||!lis)?1-k:0;c.g.scale.set(1+.10*b,1-.20*b+(act?.12:0),1);c.g.scale.multiplyScalar(on?.98:.74);c.h.material.color.set(used?0x7dff6a:on&&lis?0xffa23a:0xffffff);c.h.material.opacity=act?.85*(1-k*.5):used?.45:0;c.h.visible=act||used})}
  else if(q.k==='fly'){const f=hmFly(q,q.t),R=hmFlyR(),inn=hypot(D.ox-f[0],D.oy-f[1])<R;show(bug,f[0],f[1],.05);bug.rotation.z=.25*sin(t*3);bugGlow.scale.setScalar(1.35+.2*sin(t*9));wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*(.2+.9*abs(sin(t*(fx?34:12)))));show(net,D.ox,D.oy);net.rotation.z=.08*sin(t*2);netOk.material.color.set(inn?0x7dff6a:0xffffff);netR.material.color.set(inn?0x7dff6a:0xffffff);net.feathers.forEach((o,i)=>o.rotation.z=.3*sin(t*2.6+i));dots.forEach((o,i)=>{const p=hmFly(q,q.t+(i+1)*.2);show(o,p[0],p[1]);o.material.opacity=.7-.085*i});D.trail.forEach((p,i)=>{const o=tail[i];if(!o)return;show(o,p[0],p[1],-.02);o.material.opacity=i/D.trail.length*.55})}
  else if(q.k==='mem'){const sh=hmMemShow(q),n=floor(q.t/q.step);rocks.forEach((r,i)=>{const on=q.t<sh?q.seq[n]===i&&q.t%q.step<q.step*.75:q.lit?.i===i&&q.t-q.lit.t<.35,got=q.t>=sh&&q.seq.slice(0,q.in).includes(i);show(r.g,hmMemX(i),HM_MEMY-6+3*sin(t*1.4+i));r.p=damp(r.p||0,on?1:0,on?26:9,1/60);r.g.scale.setScalar(.86+.17*r.p);r.m.scale.setScalar(1.05+.22*r.p);r.m.rotation.y=.25*sin(t*.9+i)+(got?.0:0);r.h.material.opacity=.95*r.p+(got?.35:0);r.h.visible=r.h.material.opacity>.02;r.g.position.z=.25*r.p})}
 }
 function dispose(){for(const a of asks)a.dispose();hero.dispose();moh.dispose();moose.dispose();const mats=new Set();scene.traverse(o=>{if(o.isSkinnedMesh||o.isSprite)return void(o.isSprite&&mats.add(o.material));if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.vertexColors)mats.add(o.material)});for(const m of mats)m.dispose();dust.material.dispose();orbit.dispose();scene.clear()}
 return{scene,cam,resize,draw,dispose,get flash(){return cut}};
}

export function installTrip({base,layer,prepare,restore,enabled}){
 const panel=document.createElement('div'),stageEl=base.parentElement;panel.id='trial-trip';panel.hidden=true;base.before(panel);
 addCss(`#stage.trip3d{isolation:isolate}#stage.trip3d #cv{background:transparent}#trial-trip{position:absolute;overflow:hidden;border-radius:12px;z-index:-1;background:#0b0718}#trial-trip[hidden]{display:none}
 #stage #trial-trip canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;border-radius:0;outline:0}
 body #stage.trip3d #dlg{top:auto;bottom:10px;transform:translate(-50%,0);width:min(620px,94%);max-height:62%;background:linear-gradient(180deg,rgba(34,20,66,.80),rgba(14,9,34,.92));border:2px solid #c8a8ffb0;border-image:none;border-radius:20px;box-shadow:0 10px 40px #0509,inset 0 0 30px #a070ff30;backdrop-filter:blur(3px)}
 #stage.trip3d #dlg h3{background:#251848;color:#ffe08a;text-shadow:0 0 14px #ffb84a80}#stage.trip3d #dlg button{border-radius:14px;background:rgba(120,90,200,.26);border:1px solid #b99cff70}#stage.trip3d #dlg button:hover:not(:disabled),#stage.trip3d #dlg button:focus-visible{background:rgba(150,110,240,.46);border-color:#ffe08a}
 body.mob #stage.trip3d #dlg{bottom:calc(8px + env(safe-area-inset-bottom));max-height:58dvh}`);
 let view,state,cv,failed=false,bugs=0,dirty=true,shown=false;
 const api=window.SM3D;new ResizeObserver(()=>{dirty=true}).observe(base);
 const here=()=>enabled()&&api.getCurrentScene()==='trip'&&!!TR,rfx=()=>typeof SETTINGS!=='undefined'&&!!SETTINGS.reduceFx;
 function finish(){panel.hidden=true;shown=false;stageEl.classList.remove('trip3d');if(cv){if(cv.parentNode===panel)layer.prepend(cv);cv=null;restore()}view?.dispose();view=state=null}
 function update(dt){
  if(!here()){if(view)finish();return}
  if(state!==TR)finish();const renderer=prepare(dirty);if(!renderer)return;
  if(!view){state=TR;view=tripView(TR,{high:renderer.shadowMap.enabled});dirty=true}
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Opastusmatka 3D','Guided trip 3D'))}
  if(dirty){const r=base.getBoundingClientRect(),s=stageEl.getBoundingClientRect();Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height);dirty=false}
  view.draw(renderer,TR,{dt:min(.05,dt),fx:!rfx()});panel.hidden=false;stageEl.classList.add('trip3d');shown=true;
 }
 // Tekstit ja mittarit läpinäkyvälle kankaalle 3D:n päälle
 function plate(g,text,x,y,size,color,bold=700,left){g.font=bold+' '+size+'px system-ui';let w=g.measureText(text).width;const room=y<60?W-(MB?210:130):W-36;while(w>room&&size>11){size--;g.font=bold+' '+size+'px system-ui';w=g.measureText(text).width}if(left)x+=w/2+13;g.fillStyle='rgba(16,9,38,.66)';g.beginPath();g.roundRect(x-w/2-13,y-size*.82,w+26,size*1.64,size*.8);g.fill();g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y+1)}
 function overlay(){
  const g=cx,D=TR,q=D.tap,fs=MB?22:15;g.save();g.setTransform(cv0(),0,0,cv0(),0,0);g.clearRect(0,0,W,H);
  // Matkan kulku: kokeet helminä, läpäistyt loistavat
  const n=D.stages.length,x0=W/2-(n-1)*15;const res=D.res||[];for(let i=0;i<n;i++){const x=x0+i*30,y=H-18;if(i){g.strokeStyle='rgba(255,240,200,.35)';g.lineWidth=2;g.beginPath();g.moveTo(x-21,y);g.lineTo(x-9,y);g.stroke()}g.beginPath();g.arc(x,y,i===D.st?8:6,0,7);g.fillStyle=res[i]===1?'#7dff6a':res[i]===0?'#7a5a8a':i===D.st?'#ffe08a':'rgba(30,18,60,.75)';g.fill();g.lineWidth=2;g.strokeStyle='#fff0c8';g.stroke()}
  if(!dlg){plate(g,'✨ '+(D.sp|0)+(D.re?'':(D.sp|0)>=HM_RETRY?MB?' ✓':LL(' · toinen yritys valmiina',' · second try ready'):' / '+HM_RETRY),10,H-22,fs-1,(D.sp|0)>=HM_RETRY&&!D.re?'#7dff6a':'#ffe08a',700,1)}
  if(q&&!dlg&&D.msg)plate(g,D.msg,W/2,MB?34:28,fs+1,'#fff8e8');
  if(q&&!dlg){
   if(q.k==='breath'||q.k==='drum')plate(g,q.hit+' / '+q.n+LL(' osumaa',' hits'),W/2,H/2+62,fs+1,'#ffd84a');
   if(q.k==='rhythm'){const bi=min(3,floor(q.t/q.bar)),lis=bi<2;plate(g,lis?LL('Kuuntele…','Listen…'):LL('Toista!','Repeat!'),W/2,118,MB?28:24,lis?'#8ad8ff':'#7dff6a');plate(g,LL('Kierros ','Round ')+(bi+1)+LL('/4 · osumia ','/4 · hits ')+q.hit+' / '+q.need+LL(' (riittää ',' (enough: ')+Math.ceil(q.need*.5)+')',W/2,290,fs,'#ffd84a')}
   if(q.k==='fly')plate(g,LL('Valossa ','In the light ')+Math.round(100*q.hit/max(.5,q.t))+LL(' % (riittää 40 %)',' % (40 % is enough)'),W/2,MB?74:62,fs,'#ffd84a');
   if(q.k==='mem'){const sh=hmMemShow(q);if(!MB)for(let i=0;i<6;i++)plate(g,String(i+1),hmMemX(i),HM_MEMY+66,14,'#fff8e8');if(q.t>=sh)plate(g,q.in+' / '+q.seq.length+(q.miss?LL(' · yksi virhe käytetty',' · one mistake used'):''),W/2,HM_MEMY-86,fs+1,'#ffd84a')}
  }
  const f=D.flash;if(f&&f.t>0&&f.t<=.5&&!dlg&&q?.k!=='mem')plate(g,f.x||(f.ok?LL('Osui!','Hit!'):LL('Ohi','Miss')),W/2,MB?112:92,22,f.ok?'#7dff6a':'#ff8a9a');
  if(D.cap&&D.cap.t>0&&!dlg){const e=3.2-D.cap.t,a=max(0,min(1,e/.7,D.cap.t/.8));g.globalAlpha=a;g.font='800 '+(MB?40:38)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.lineJoin='round';g.strokeStyle='rgba(20,8,46,.75)';g.strokeText(D.cap.txt,W/2,H-74);g.fillStyle='#fff4d0';g.fillText(D.cap.txt,W/2,H-74);g.globalAlpha=1}
  if(view?.flash>0){g.fillStyle='rgba(255,246,224,'+(view.flash*(rfx()?.25:.7)).toFixed(3)+')';g.fillRect(0,0,W,H)}
  if(D.t<1.2){g.fillStyle='rgba(8,4,20,'+(1-D.t/1.2).toFixed(2)+')';g.fillRect(0,0,W,H)}
  g.restore();
 }
 const cv0=()=>base.width/W;
 const wait=SCREENS.trip.draw;SCREENS.trip.draw=()=>shown&&TR?overlay():wait();
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;finish();console.warn('Matka 3D',e)}});
}
