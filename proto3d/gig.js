// Keikansoitto 3D:nä (?astra=1, portti 8787). Peli laskee nuotit, ajoituksen ja tunnelman (js/dj.js).
// Tämä lukee pelin tilaa ja piirtää keikkapaikan nuottiratojen taakse. Pelin tilaan ei kirjoiteta mitään.
import * as T from './lib/three.module.js';
import {makeHero} from './hero.js';
import {gauge,setFine,statue} from './folk.js';
import {preload,queue} from './esilataus.js';
import {seedOf,someone} from './folk-cast.js';
import {flesh} from './puppet.js';
import {clay,geo,mats,seeded,sculpt,shared} from './astra-kit.js';
import {buildStage,buildVenue} from './gig-venues.js';

const SPOT=1.5; // DJ soittaa lavan laidalla, jotta nuottiradat eivät peitä häntä
const {sin,cos,abs,min,max,PI,floor}=Math,TAU=PI*2,Y=new T.Vector3(0,1,0),COLORS=[0x7dff6a,0xc66bff,0xffb347,0x4fc3ff];
const wear=['flanelli','bailaaja1','neule','huppari','liivi','pipo','bailaaja2','takki'];
const home=id=>id==='livingroom'||id==='jforest';
// Paikat, joihin takarivin väki ei mahdu: [x, z, säde].
const avoid={forest:[[-4.7,9.8,1.3],[0,9.6,.4]],club:[[4.6,11.4,3.6],[-5.8,12.6,.8],[-3.9,12.6,.8]],desert:[[-7.6,11.6,1.6],[8.4,12.4,1.6],[-10,17,3.6],[10,19,3.8]],turkki:[[-5.6,8.4,1.3],[6,9.4,1.1]],
 beach:[[-6.4,11.4,1.4],[5,16,1.4],[-4.4,17,1.4],[8,13.5,2.6]],festival:[[-13,24,2.4],[15,27,2.4],[-17,31,4],[19,33,4],[12.6,18,3.6],[-11.6,20,3.6],[-14.5,16,2.4]]};

// Sama tahti kuin pelin omassa piirrossa (drawDJ): bp = iskut, pulse 1 → 0 iskun aikana.
export function pulseOf(D){
 const play=D.ph==='play'&&!D.od,sg=D.segs[D.k],bl=sg?sg.d*4:.405,bp=play?(D.t-(sg?sg.t0:0))/bl:D.vt/.405;
 return {play,bl,bp,pulse:1-(bp-floor(bp)),bar:floor(bp/4),hy:D.hype/100,dr:min(1,D.drop)};
}
// Ruudun yleisöpaikat metreiksi. Ruudun vasen on DJ:n selän takaa katsottuna +x. Päällekkäiset työnnetään erilleen.
export function standing(crowd,v){
 const half=v.wide*.62,p=crowd.map(c=>{const s=c.x<400?1:-1,u=s>0?(210-c.x)/195:(c.x-590)/195;return{x:s*(.8+u*(half-.8)),z:v.depth[0]+(292-c.y)/96*(v.depth[1]-v.depth[0])}});
 for(let n=0;n<40;n++)for(let i=0;i<p.length;i++)for(let j=0;j<i;j++){const a=p[i],b=p[j];let x=a.x-b.x,z=a.z-b.z,l=Math.hypot(x,z);if(l>=.78)continue;if(!l){x=.01*(i-j);l=abs(x)}const k=(.78-l)/l/2;a.x+=x*k;a.z+=z*k;b.x-=x*k;b.z-=z*k}
 for(const q of p){q.x=T.MathUtils.clamp(q.x,-half,half);q.z=T.MathUtils.clamp(q.z,v.depth[0],v.depth[1]+.3)}
 return p;
}
export function backRows(id,v){
 const r=seeded(77),list=[],z0=v.depth[1]+.7;
 for(let z=z0;list.length<v.mass&&z<z0+40;z+=.82){const half=v.wide*.6+(z-z0)*.5;for(let x=-half;x<=half&&list.length<v.mass;x+=.8){const a=x+(r()-.5)*.5,b=z+(r()-.5)*.5;if(!(avoid[id]||[]).some(q=>Math.hypot(a-q[0],b-q[1])<q[2]))list.push({x:a,z:b,r:r(),ph:r()<.5?0:.5,s:.92+.16*r(),c:r()})}}
 return list;
}
function canvas(w,h){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function soft(){const c=canvas(64,64);if(!c)return null;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.4,'#ffffff70');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
function skyMap(a,b,stars){const c=canvas(512,256),x=new T.Color(a),y=new T.Color(b);if(!c)return x;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256),r=seeded(3);q.addColorStop(0,'#'+x.getHexString());q.addColorStop(.72,'#'+y.getHexString());q.addColorStop(1,'#'+y.getHexString());g.fillStyle=q;g.fillRect(0,0,512,256);
 if(stars)for(let i=0;i<150;i++){g.fillStyle='rgba(255,250,230,'+(.25+.7*r()).toFixed(2)+')';const s=r()<.12?2:1;g.fillRect(r()*512,r()*r()*150,s,s)}const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m}
const glowing=(color,opacity=0,extra={})=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,...extra});

// Takarivi: kuusi jähmetettyä hahmoa, kukin kädet alhaalla ja ylhäällä.
function statues(i){setFine(.45);const r=someone(i*37+5,'bile');try{return[statue(r,['tallaus','kumijalka','seinäruusu'][i%3],.4+i*.13),statue({...r,hold:undefined},'cheer',.2+i*.1)]}finally{setFine(gauge())}}
// Metsän henki: sarvipäinen valohahmo, joka nousee lavalle tanssimaan soittajan viereen.
function forestSpirit(){
 const line=clay(),fill=clay(),eyes=clay();
 fill.sheet(14,9,(u,v)=>{const a=(u-.5)*PI*1.25,w=(1.15-.62*Math.pow(v,1.5))*(1+.12*sin(v*9));return[sin(a)*w,3.3-3.1*v,cos(a)*w*.55]},(u,v)=>v<.22?0x3fae5a:v<.6?0x2b8f5a:0x1c6a58);
 for(const s of [-1,1]){
  line.tube(0xc8ff9a,[[s*.42,3.15,0],[s*1.1,4.1,0],[s*1.25,5.2,0],[s*.95,6.2,0]],.13,.035,6,12);
  for(const [a,b,c] of [[1.12,4.15,.95],[1.27,4.95,.85],[1.12,5.6,.62]])line.tube(0xa6ff7a,[[s*a,b,0],[s*(a+c*.6),b+.22,0],[s*(a+c),b+.85*c+.1,0]],.075,.02,5,6);
  line.tube(0x8ef06a,[[s*.75,2.5,.4],[s*1.6,2.0,.7],[s*2.1,2.7,.9],[s*2.5,3.4,1]],.12,.05,6,10);for(let i=0;i<4;i++)line.beam(0xc8ff9a,[s*2.5,3.35,1],[s*(2.35+i*.17),3.95-.06*abs(i-1.5),1],.04,.5,5);
  eyes.put(geo.ball(1),0xfff6b0,s*.36,2.6,.58,[.17,.24,.08]);eyes.put(geo.ball(1),0x18301f,s*.33,2.58,.66,[.06,.13,.04]);
 }
 eyes.sheet(8,1,(u,v)=>[(u-.5)*.85,2.02-.18*sin(u*PI)-.09*v*sin(u*PI),.64],0xfff6b0);
 for(let i=0;i<9;i++){const a=(i/8-.5)*2.4;line.put(geo.cyl(.02,5),0x8ef06a,sin(a)*1.02,.7+.35*cos(i*2),cos(a)*.62,[.12,.8,.05],PI)}
 for(const [x,y] of [[-.6,3.35],[0,3.55],[.55,3.4]]){line.beam(0xfff0cf,[x,y-.25,.1],[x,y+.1,.1],.045);line.put(geo.dome(8),0xff7ac0,x,y+.05,.1,[.2,.16,.2])}
 const g=new T.Group(),m=[glowing(0xffffff,0,{vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:T.DoubleSide,fog:false}),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:T.DoubleSide,fog:false})];
 [fill,line,eyes].forEach((k,i)=>{const o=new T.Mesh(k.geometry(),m[i]);o.renderOrder=3+i;g.add(o)});g.rotation.y=PI;g.visible=false;
 return {root:g,show(k,t){g.visible=k>.01;if(!g.visible)return;m[0].opacity=.6*k;m[1].opacity=.8*k;m[2].opacity=k;}};
}
function dogModel(){return sculpt(s=>{const c=0xd99a55;s.p.put(geo.ball(1),c,0,.48,0,[.4,.2,.18]);s.p.put(geo.ball(1),c,.42,.72,0,[.2,.17,.16]);s.p.put(geo.ball(1),0xf4dcb4,.58,.67,0,[.12,.08,.09]);s.p.put(geo.ball(0),0x231a33,.69,.7,0,.04);
 for(const k of [-1,1]){s.p.box(0x9a6234,.36,.72,k*.16,.13,.26,.05,0,0,.2);s.p.put(geo.ball(0),0x231a33,.52,.77,k*.09,.03)}s.p.put(geo.ring(.2,10),0xd9443c,.27,.6,0,.15,0,PI/2);
 const legs=[[-.24,-1],[-.24,1],[.24,-1],[.24,1]].map(([x,k])=>s.move(x,.42,k*.1,q=>q.p.beam(c,[0,0,0],[0,-.42,0],.05,.8,5))),tail=s.move(-.36,.58,0,k=>k.p.beam(0xf4dcb4,[0,0,0],[-.26,.26,0],.05,.4,5));
 s.tick(t=>{legs.forEach((o,i)=>{o.rotation.z=.9*sin(t*17+(i%3?PI:0))});tail.rotation.x=.7*sin(t*21)})})}

// DJ-pöytä selän takaa: levyt, mikseri ja läppäri, jonka ruudulla kulkee soiva biisi.
function desk(parent,H,cloth,logo){
 const top=H+.96,W2=1.62,g=new T.Group();g.position.x=SPOT;parent.add(g);
 const s=sculpt(s=>{
  s.p.box(0x7a4a30,0,top-.04,.72,W2*2,.09,.86);for(const x of [-1.5,1.5])s.p.box(0x4a3040,x,H+.45,.72,.1,.9,.7);
  s.c.sheet(18,3,(u,v)=>[(u-.5)*W2*2.04,top-.02-.86*v,1.17+.035*sin(u*52)*v],(u,v)=>floor(u*9)%2?cloth[0]:v>.8?cloth[2]:cloth[1]);
  for(const k of [-1,1]){s.p.box(0x2c2838,k*.98,top+.055,.68,.98,.11,.74);s.p.box(0x474357,k*.98,top+.113,.68,.94,.012,.7);s.p.put(geo.cyl(1,12),0xb8b4c8,k*.98-.38,top+.16,.96,[.05,.1,.05]);s.p.beam(0xd8d4e4,[k*.98-.38,top+.21,.96],[k*.98-.3,top+.2,.55],.013);s.p.box(0xd8d4e4,k*.98-.27,top+.19,.52,.05,.04,.09)}
  s.p.box(0x38344a,0,top+.07,.68,.78,.14,.76);for(let i=0;i<4;i++)for(let j=0;j<3;j++)s.p.put(geo.cyl(.8,7),j?0xb8b4c8:COLORS[i],-.24+i*.16,top+.16,.93-j*.13,[.032,.05,.032]);
  s.p.box(0x8b8d9c,.0,top+.42,1.02,.66,.03,.36);for(const x of [-.28,.28])s.p.beam(0x6d6a84,[x,top,1.05],[x,top+.42,1.05],.02);s.p.box(0x4a4459,0,top+.65,1.2,.68,.45,.03,.2);
  s.p.put(geo.cyl(.85,9),0xff7a5a,-1.5,top+.09,1,[.06,.2,.06]);s.p.box(0xfff0cf,1.5,top+.03,.98,.12,.05,.16);
 });g.add(s.root);
 const plates=[1,-1].map((k,i)=>{ // ruudun vasen levy (deck 0) on +x
  const disc=clay();disc.put(geo.cyl(1,28),0x15121f,0,0,0,[.33,.022,.33]);for(const r of [.17,.22,.27,.31])disc.put(geo.ring(.012,28),0x3a3550,0,.012,0,r,PI/2);disc.put(geo.cyl(1,16),COLORS[i?3:1],0,.014,0,[.115,.012,.115]);disc.box(0xfff5ce,.22,.016,0,.18,.008,.02);
  const o=new T.Mesh(disc.geometry(),mats.p),rim=new T.Mesh(new T.TorusGeometry(.355,.014,6,36).rotateX(PI/2),new T.MeshBasicMaterial({color:0x514165}));o.position.set(k*.98+.08,top+.14,.68);rim.position.copy(o.position);rim.position.y-=.012;
  const pitch=new T.Mesh(new T.BoxGeometry(.07,.03,.035),new T.MeshBasicMaterial({color:0xc9c5de}));pitch.position.set(k*.98-.42,top+.13,.62);g.add(o,rim,pitch);return{o,rim,pitch}});
 const pads=[0,1,2,3].map(i=>{const o=new T.Mesh(new T.BoxGeometry(.12,.025,.08),new T.MeshBasicMaterial({color:COLORS[i]}));o.position.set(.225-i*.15,top+.15,.4);g.add(o);return o});
 const leds=[1,-1].map(k=>Array.from({length:7},(_,i)=>{const o=new T.Mesh(new T.BoxGeometry(.028,.012,.03),new T.MeshBasicMaterial());o.position.set(k*.345,top+.146,.42+i*.05);g.add(o);return o}));
 const c=canvas(320,208);let map,at=-1;
 if(c){map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(.63,.41),new T.MeshBasicMaterial({map,fog:false}));o.position.set(0,top+.652,1.18);o.rotation.set(-.2,PI,0,'YXZ');g.add(o)}
 if(logo&&c){const m=new T.CanvasTexture(logo);m.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(1.7,.62),new T.MeshBasicMaterial({map:m,transparent:true}));o.position.set(0,H+.52,1.24);g.add(o)}
 const col=new T.Color();
 return {draw(D,q,t,fx){
  s.tick(t,{});const act=D.k%2,on=q.play;
  plates.forEach((p,i)=>{const live=on&&i===act,cue=on&&i!==act&&D.mix;p.o.rotation.y=-(live?D.t*3.5:cue?D.t*3.5+D.mix.off*4:0)*(fx?1:.3);p.rim.material.color.set(live?0x7dff6a:cue?0x4fc3ff:0x514165);p.pitch.material.color.set(cue?0x4fc3ff:0xc9c5de);p.pitch.position.z=.62-(cue?T.MathUtils.clamp(D.mix.off*2,-1,1)*.2:0)});
  pads.forEach((o,i)=>{const h=D.held[i]||D.press[i]>0;o.material.color.set(COLORS[i]).multiplyScalar(h?1.25:.25+.35*(i===(q.bar&3)?q.pulse:.2));o.position.y=top+(h?.142:.15)});
  leds.forEach((row,k)=>row.forEach((o,i)=>o.material.color.set(i>5?0xff5f7a:i>3?0xffd84a:0x7dff6a).multiplyScalar((D.vu?.[k]||0)*7>i?1:.14)));
  const step=floor(t*(fx?15:5));if(!map||step===at)return;at=step;const g=c.getContext('2d'),sg=D.segs[D.k];g.fillStyle='#120c26';g.fillRect(0,0,320,208);
  if(sg?.sc?.E&&on){const n0=max(0,floor((D.t-sg.t0)/sg.d));for(let i=0;i<40;i++){const j=(n0+i)%sg.sc.E.length,h=6+sg.sc.E[j]*66;g.fillStyle=i<1?'#ffffff':sg.sc.K[j]?'#7dff6a':'#4fc3ff';g.fillRect(8+i*7.7,64-h/2,5,h)}}
  for(let i=0;i<8;i++){const h=5+(D.spec?.[i]||0)*66;g.fillStyle='#'+col.set(COLORS[i>>1]).getHexString();g.fillRect(10+i*38,200-h,30,h)}
  g.fillStyle='#2a2148';g.fillRect(8,112,304,7);g.fillStyle='#ffd84a';g.fillRect(8,112,304*T.MathUtils.clamp(D.t/D.end,0,1),7);map.needsUpdate=true;
 }};
}

export function gigView(D,models,t,{gig,artist='',logo=null,high:sunny=true}={}){
 const id=D.ven,scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1.54,.1,170),live=[],own=[];
 const {v,models:sites}=buildVenue(id,t,scene,f=>live.push(f),gig),H=v.floor,stage=buildStage(id,v,t,scene,gig),all=[...sites,...stage.models];
 const sky=skyMap(...v.sky,!home(id)&&id!=='club'||id==='jforest');scene.background=sky;if(sky.isTexture)own.push(sky);scene.fog=new T.Fog(v.sky[1],...v.fog);
 const hemi=new T.HemisphereLight(...v.hemi),sun=new T.DirectionalLight(...v.moon);sun.position.set(6,14,-7);sun.target.position.set(0,0,5);Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-9,near:1,far:36});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
 const near=[...sites,...stage.models].flatMap(m=>m.lamps.map(l=>({...l,p:new T.Vector3(l.x,l.y,l.z).applyEuler(m.root.rotation).add(m.root.position)}))).filter(l=>l.p.z<13).sort((a,b)=>a.p.length()-b.p.length()).slice(0,2);
 for(const l of near){const o=new T.PointLight(l.color,l.power*26,l.reach*1.5,1.6);o.position.copy(l.p);scene.add(o)}
 const wash=[[3.6,2.6],[-3.6,2.6],[0,6.5]].map(([x,z],i)=>{const o=new T.PointLight(COLORS[i],0,13,1.35);o.position.set(x,H+3.2,z);scene.add(o);return o});
 const key=new T.PointLight(0xffd9b0,16,5.5,1.5);key.position.set(SPOT-1.2,H+3,-1.3);scene.add(key);

 // Soittaja: valmis kylän päähahmo, jonka kädet viedään levyille.
 const hero=makeHero(scene,r=>({...r,gear:r.gear.filter(g=>g[0]!=='reppu'&&g!=='bag'&&g[0]!=='bag')})),actor=hero.actor;actor.position.set(SPOT,H,.02);actor.rotation.y=0;actor.traverse(o=>{if(o.isMesh)o.castShadow=true});
 const table=desk(scene,H,v.cloth,logo);

 // Eturivi: metsänväen hahmot. Takarivi: monistetut patsaat, joiden hyppy lasketaan samasta tahdista.
 const spots=standing(D.crowd,v),people=D.crowd.map((c,i)=>({c,...spots[i],glow:i%3===2,hot:i%2===0,up:0,side:c.x<400?1:-1}));
 people.forEach((p,i)=>{const near=new Map(wear.map((n,k)=>[n,((k*3+i*5)%8)*.01]));for(const o of people)if(o.type)near.set(o.type,near.get(o.type)+1/(.4+Math.hypot(o.x-p.x,o.z-p.z)));p.type=[...near].sort((a,b)=>a[1]-b[1])[0][0]});
 const rows=backRows(id,v),pool=rows.length,tint=new T.Color(),m4=new T.Matrix4(),q4=new T.Quaternion(),v3=new T.Vector3(),s3=new T.Vector3(),e3=new T.Euler();
 const mass=[],row=i=>{for(const g of statues(i)){const o=new T.InstancedMesh(g,flesh,pool);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);mass.push(o)}};
 const batch=(g,material,n)=>{const o=new T.InstancedMesh(g,material,max(1,n));o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);return o};
 const put=(o,i,x,y,z,s=1,rz=0,ry=0)=>o.setMatrixAt(i,m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(0,ry,rz)),typeof s==='number'?s3.setScalar(s):s3.set(...s))),hide=(o,i)=>put(o,i,0,-50,0,0);
 const sticks=batch(new T.CylinderGeometry(.028,.028,.42,5),new T.MeshBasicMaterial({fog:false}),people.length);people.forEach((p,i)=>sticks.setColorAt(i,tint.set(COLORS[i&3])));
 const phones=batch(new T.BoxGeometry(.1,.17,.02),new T.MeshBasicMaterial({color:0xdff4ff,fog:false}),people.length+pool);
 // Fanien kyltit artistin nimellä ja lippu, jossa on artistin logo.
 const fans=people.filter(p=>p.c.sg).map((p,i)=>{const c=canvas(320,96);if(!c)return null;const g=c.getContext('2d');g.fillStyle=['#fff3d0','#ffd9ec','#d6f6ff','#eaffd0'][i&3];g.fillRect(0,0,320,96);g.lineWidth=8;g.strokeStyle=['#d9536f','#6d5aa8','#2c7c9c','#3f8a4a'][i&3];g.strokeRect(6,6,308,84);const text=(i&1?'♥ ':'')+artist;let size=52;do g.font='800 '+size+'px system-ui';while(g.measureText(text).width>280&&--size>16);g.fillStyle='#2a1840';g.textAlign='center';g.textBaseline='middle';g.fillText(text,160,51);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const o=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(1.15,.345),new T.MeshBasicMaterial({map,side:T.FrontSide,color:0xd8d0e0})),b=new T.Mesh(new T.CylinderGeometry(.02,.02,.6,5),new T.MeshLambertMaterial({color:0x8a6a3a}));a.rotation.y=PI;b.position.set(0,-.4,.02);o.add(a,b);scene.add(o);return{o,p}}).filter(Boolean);
 let flag=null;const bearer=people.find(p=>p.c.tee&&p.z>v.depth[0]+1.4);
 if(bearer&&logo&&!home(id)){const map=new T.CanvasTexture(logo);map.colorSpace=T.SRGBColorSpace;const o=new T.Group(),geom=new T.PlaneGeometry(1.5,.62,10,1),cloth=new T.Mesh(geom.clone(),new T.MeshLambertMaterial({color:v.cloth[1],side:T.DoubleSide})),a=new T.Mesh(geom,new T.MeshBasicMaterial({map,transparent:true,side:T.FrontSide})),pole=new T.Mesh(new T.CylinderGeometry(.025,.025,2.4,5),new T.MeshLambertMaterial({color:0xd8d4e4}));for(const m of [cloth,a]){m.position.set(-.76,.8,0);m.rotation.y=PI}a.position.z=-.02;o.add(cloth,a,pole);scene.add(o);flag={o,p:bearer,geoms:[cloth.geometry,geom]}}

 // Valokeilat, laserit, savu, liekit, renkaat ja henki.
 const cone=new T.CylinderGeometry(.09,.95,1,18,1,true).translate(0,-.5,0),fade=[];for(let i=0;i<cone.attributes.position.count;i++){const k=Math.pow(1+cone.attributes.position.getY(i),1.6);fade.push(k,k,k)}cone.setAttribute('color',new T.Float32BufferAttribute(fade,3));
 const truss=!home(id),beams=Array.from({length:D.V.bm},(_,i)=>{const o=new T.Mesh(cone,glowing(0xffffff,0,{vertexColors:true}));truss?o.position.set(-3.4+(D.V.bm>1?i*6.8/(D.V.bm-1):3.4),H+3.7,1.2):o.position.set(1.7,H+2.75,1.1);o.scale.set(1.25,truss?12:6,1.25);o.renderOrder=2;scene.add(o);return o});
 const thread=new T.CylinderGeometry(.014,.014,1,5,1,true).translate(0,-.5,0),lasers=Array.from({length:D.V.las},(_,i)=>{const s=i%2?-1:1,o=new T.Mesh(thread,glowing(0xffffff));o.position.set(s*(3.9-(i>>1)*.25),H+3.85,1.25);o.scale.set(1,30,1);o.renderOrder=2;scene.add(o);return o});
 const puff=soft(),fog=Array.from({length:D.V.smoke?9:5},(_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:puff,color:new T.Color(v.sky[1]).lerp(tint.set(0xffffff),.45),transparent:true,opacity:0,depthWrite:false,fog:false}));o.scale.set(6+i%3*1.6,2.1+i%2*.7,1);o.renderOrder=1;scene.add(o);return o});
 const jets=truss&&id!=='club'?[-3.75,3.75].map(x=>{const o=new T.Group();[0xff6a22,0xffa52c,0xffe25e].forEach((c,i)=>{const f=new T.Mesh(new T.ConeGeometry(.3-.08*i,1-.18*i,7,1,true).translate(0,.5-.09*i,0),glowing(c,.75));o.add(f)});o.position.set(x,H,1.35);o.visible=false;scene.add(o);return o}):[];
 const wave=new T.Mesh(new T.RingGeometry(.9,1,48).rotateX(-PI/2),glowing(0xffffff));wave.position.set(0,.06,3);wave.visible=false;scene.add(wave);
 const spirit=forestSpirit(),size=.37;spirit.root.position.set(-1.98,H,.55);scene.add(spirit.root);
 const dog=dogModel();dog.root.visible=false;scene.add(dog.root);all.push(dog);
 const ballClay=clay(),wedge=[0xff5f7a,0xfff0cf,0x4fc3ff,0xffd84a];ballClay.put(geo.ball(2),(x,y,z)=>wedge[floor((Math.atan2(z,x)/TAU+.5)*8)%4],0,0,0,.42);const ball=new T.Mesh(ballClay.geometry(),mats.p);ball.visible=false;scene.add(ball);

 let time=0,ghost=0,energy=.3,hands=0,cut=null,age=0,surfer=null;const eye=new T.Vector3(),aimAt=new T.Vector3(),dir=new T.Vector3(),chain=new T.Quaternion(),want=new T.Quaternion(),toEye=new T.Vector3(),toAim=new T.Vector3();
 function dress(p){const make=models.get(p.type)||models.get('villager');if(!make)return false;if(p.rig&&p.real===models.has(p.type))return true;p.rig?.dispose();p.rig=make(undefined,{seed:seedOf(p.type+p.x.toFixed(2))});p.real=models.has(p.type);scene.add(p.rig.root);return true}

 // Yleisö kootaan pala kerrallaan ennen kuin sali näkyy (esilataus.js). Jos soitto alkaa heti, loput tehdään ensimmäisellä kuvalla.
 const prep=queue([...(pool?[0,1,2,3,4,5].map(i=>()=>row(i)):[]),...people.map(p=>()=>dress(p)),()=>{sun.castShadow=sunny}]);
 function draw(renderer,D,{dt=0,fx=true,high=true}={}){
  prep();
  const q=pulseOf(D),{play,bp,bl,bar,pulse,dr}=q;time+=dt;age+=dt;energy=T.MathUtils.damp(energy,play?q.hy:.3,5,dt);const hy=energy,hot=T.MathUtils.smoothstep(hy,.42,.72);hands=T.MathUtils.damp(hands,max(hot,dr>.05?1:0,D.starOn?.9:0),6,dt);
  // Valo sykkii pehmeästi, ei välky: syke on matala ja puolittuu nopeissa biiseissä.
  const beat=fx?pulse*pulse*(bl<.345?.5:1):.35,lit=min(1,.3+.7*hy+dr),hop=(1+hy*9+(dr*4+(D.starOn?3:0)+min(1,D.combo/40)*5+(D.singT>0?3:0)))*.026*(hy>.12?1:.3)*(D.V.jmp||1)*(fx?1:.45);
  shared.radius.value=0;shared.uv.value=.42+.3*hy;shared.time.value=time;sun.castShadow=high;
  const env={night:1,beat,look:{yaw:.25*sin(time*.4),pitch:.08}},L={colors:COLORS,bar,hy,pulse:beat};for(const m of all)m.tick(fx?time:time*.35,env);for(const f of live)f(L);
  hemi.intensity=v.hemi[2]*(.82+.3*hy+.25*dr);wash.forEach((o,i)=>{o.color.set(D.starOn&&i!==1?0x7dff6a:COLORS[(bar+i)&3]);o.intensity=(home(id)?12:46)*lit*(.5+.5*beat)*(1+.8*dr)});
  // Yleisö
  const jump=ph=>abs(sin((bp+ph)*PI))*hop,ev=D.ev,u=ev?1-ev.t/ev.T:0,wide=v.wide*.62;
  for(let i=0;i<people.length;i++){const p=people[i],out=D.gone-p.c.r;let x=p.x;
   if(out>0)x+=p.side*out*46;const away=abs(x)>v.wide+7;
   if(!dress(p)){hide(sticks,i);hide(phones,i);continue}
   const o=p.rig.root;o.visible=!away;if(away){hide(sticks,i);hide(phones,i);continue}
   const moved=p.last===undefined?0:(x-p.last)/(dt||1);p.last=x;const goes=out>0||abs(moved)>.05,face=goes&&abs(moved)>.05?Math.sign(moved)*PI/2:Math.atan2(SPOT*.5-x,-p.z),k=face-o.rotation.y;o.rotation.y+=Math.atan2(sin(k),cos(k))*(p.seen?1-Math.exp(-8*dt):1);p.seen=true;
   o.position.set(x,-p.rig.feet,p.z);const dance=!goes&&hy>.12&&fx;p.rig.step(dt,goes?min(3,abs(moved)):0,D.ph==='res'?'cheer':dance?hot>.6&&p.c.r>.45?'pogo':'dance':null,p.c.ph,bp+(p.c.r>.8?.5:0));
   const lift=!goes&&(p.glow||p.hot||p.c.sg||flag?.p===p||ev?.k==='phones'&&i%2)?p.c.sg||flag?.p===p?1:hands:0;p.up=T.MathUtils.damp(p.up,lift,7,dt);const sway=.24*sin(bp*PI+p.c.ph*6)*(fx?1:.4);p.rig.lift(p.up,sway);
   const tall=p.rig.height,hx=x+(i&1?-.34:.34)-sway*.5;p.glow&&p.up>.35&&!p.c.sg&&!(ev?.k==='phones'&&i%2)?put(sticks,i,hx,tall+.32,p.z-.1,1,sway*1.6):hide(sticks,i);
   ev?.k==='phones'&&i%2&&!goes?put(phones,i,x+.2-sway*.4,tall+.24,p.z-.14,min(1,ev.t*2,u*6),sway*.5):hide(phones,i)}
  if(pool){const stay=1-D.gone*.85;for(const o of mass)o.count=0; // vain kyseisen patsaan omat katsojat piirretään
   for(let i=0;i<pool;i++){const p=rows[i],k=people.length+i;if(p.r>stay){hide(phones,k);continue}
    const j=play||D.ph==='res'?jump(p.ph)*(.7+.6*p.c):0,a=Math.atan2(-p.x,-p.z),r=.1*sin(bp*PI+p.r*9)*hy,raised=p.r<hands*.75,me=mass[(i*5+floor(p.c*9))%6*2+(raised?1:0)];put(me,me.count++,p.x,j,p.z,p.s,r,a);
    ev?.k==='phones'&&p.r<.6?put(phones,k,p.x,1.95+j,p.z-.1,min(1,ev.t*2,u*6)*1.15):hide(phones,k)}for(const o of mass)o.instanceMatrix.needsUpdate=true}
  sticks.instanceMatrix.needsUpdate=phones.instanceMatrix.needsUpdate=true;
  for(const f of fans){const p=f.p,on=D.gone<=p.c.r&&p.rig;f.o.visible=!!on;if(on)f.o.position.set(p.x,p.rig.height+.72+jump(p.c.ph)+.05*sin(time*2.4+p.c.sgT),p.z-.12),f.o.rotation.z=.09*sin(bp*PI+p.c.sgT)*(fx?1:.3)}
  if(flag){const p=flag.p,on=D.gone<=p.c.r&&p.rig;flag.o.visible=!!on;if(on){flag.o.position.set(p.x,p.rig.height+.95+jump(p.c.ph),p.z);flag.o.rotation.z=.13*sin(bp*PI/2);for(const g of flag.geoms){const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,.1*(.75-a.getX(i))*sin(time*6+a.getX(i)*4));a.needsUpdate=true}}}
  // Setin hetket
  const sx=ev?(ev.side?-1:1)*(wide+1.5)*(1-2*u):0;dog.root.visible=ev?.k==='dog';if(dog.root.visible){dog.root.position.set(sx,.2+1.75*abs(sin(u*PI*5)),v.depth[0]+.7);dog.root.rotation.y=ev.side?0:PI}
  ball.visible=ev?.k==='ball';if(ball.visible){ball.position.set(sx,2.3+2*abs(sin(u*PI*3)),v.depth[0]+1.7);ball.rotation.set(time*2,time*3,0)}
  if(ev?.k==='surf'){if(!surfer&&models.get('bailaaja1')){surfer=models.get('bailaaja1')();surfer.root.rotation.order='YXZ';scene.add(surfer.root)}if(surfer){surfer.step(dt,0,'dance',0);surfer.root.rotation.set(-PI/2,(ev.side?1:-1)*PI/2,0);surfer.root.position.set(sx,1.95+.12*sin(u*PI*12)+hop*.4,v.depth[0]+1.5)}}else if(surfer){surfer.dispose();surfer=null}
  // Valot
  beams.forEach((o,i)=>{const s=i%2?-1:1,a=sin(bp*PI/4*s+i*1.3)*(fx?.5:.15);dir.set(a+(truss?-o.position.x*.06:0),truss?-.42-.13*sin(bp*PI/8+i):-1.1,1).normalize();o.quaternion.setFromUnitVectors(v3.set(0,-1,0),dir);o.material.color.set(COLORS[(i+bar)&3]);o.material.opacity=min(.75,(.2+.4*beat)*lit+.2*dr)*(home(id)?.55:1)});
  const fan=(bar%2?1:.6)+dr*.7;lasers.forEach((o,i)=>{const s=i%2?-1:1,k=i>>1,w=sin(bp*PI/2*(.5+k*.25)+i*1.7)*fan*(fx?1:.35);dir.set(-s*.5+w*.55,-.2+.1*cos(bp*PI/4+i),1).normalize();o.quaternion.setFromUnitVectors(v3.set(0,-1,0),dir);o.material.color.set(dr>.2?0xffffff:COLORS[(i+bar)&3]);o.material.opacity=min(.9,(.12+.5*beat+dr*.4)*(.25+.75*lit));o.visible=play||D.ph==='res'});
  const thick=(D.V.smoke?.1+.1*hy:.03)+(ev?.k==='fog'?.3*sin(u*PI):0);fog.forEach((o,i)=>{o.position.set((time*(.16+.04*(i%3))+i*2.9)%22-11,.75+.3*sin(time*.4+i),v.depth[0]+.6+i%5*1.7);o.material.opacity=thick*(1-abs(o.position.x)/11)});
  jets.forEach((o,i)=>{o.visible=dr>.03&&play;o.scale.set(.8+.3*sin(time*23+i),(fx?3.6:1.6)*dr*(1+.14*sin(time*31+i*2)),.8);o.rotation.y=time*3});
  wave.visible=dr>.02&&play&&fx;if(wave.visible){wave.scale.setScalar(1+(1-dr)*13);wave.material.opacity=.5*dr}
  ghost=T.MathUtils.damp(ghost,D.starOn>0?1:0,2.4,dt);spirit.show(ghost*(.85+.15*beat),time);if(spirit.root.visible){const k=size*(.4+.6*ghost),s=fx?1:.3;spirit.root.scale.set(k*(1+.05*beat*s),k*(1-.05*beat*s),k);spirit.root.position.y=H-.6*(1-ghost)+.16*abs(sin(bp*PI))*s;spirit.root.rotation.set(0,PI+.55*sin(bp*PI/4)*s,.09*sin(bp*PI/2)*s)}
  // Soittaja
  hero.animate(time,dt,0,0,false,D.ph==='res'?'cheer':'dj',bp);const ends=D.ph==='res',cheer=ends?1:max(0,dr-.35)*1.5;
  { // Kädet levyille ja nupeille. Osuma painaa käden alas, nostossa kädet nousevat.
   const g=hero.rig,z=g.root.scale.x,up=min(1,cheer),y=(1.0+.02*sin(time*3))/z;g.lift(up,.1*sin(bp*PI));
   for(const [o,s,a,b] of[['L',1,0,1],['R',-1,2,3]]){const press=D.held[a]||D.held[b]||D.press[a]>0||D.press[b]>0,side=D.held[b]||D.press[b]>0?1:0;g.reach[o]={x:(s*(.27+.05*side*s)+.03*sin(bp*PI/4))/z,y:y-(press?.055:0)+.03*abs(sin(bp*PI+s))*hy,z:(.42+(press?.03:.05*sin(bp*PI/2+s)))/z,w:1-up}}
  }
  table.draw(D,q,time,fx);
  // Kamera: valikon aikana salin puolelta, soittaessa DJ:n selän takaa. Alkulasku pysyy taustakankaan (z −3,45) edessä.
  const lava=D.ph==='play',mode=lava?'soitto':'sali';if(cut!==mode){cut=mode;age=0}const drift=fx?1:0;
  if(lava){const k=1-Math.pow(1-min(1,age/2.2),3),bob=fx?hy*.018*abs(sin(bp*PI)):0;toEye.set(-.12+.16*sin(time*.21)*drift,H+2.5+(home(id)?.4:2.6)*(1-k)+bob,-3.05-(home(id)?0:.3)*(1-k)+.12*dr*drift);toAim.set(-.05+.2*sin(time*.17)*drift,H+.72+.25*(1-k),3.2)}
  else{const z=stage.own?7.6:home(id)?3.9:6;toEye.set((home(id)?-.6:-1.2)+.7*sin(time*.12*drift+.7),H+(home(id)?1.75:2.1),z);toAim.set(home(id)?-.8:-1.7,H+(stage.own?1.9:1.15),-.4)}
  eye.copy(toEye);if(D.shake>0&&fx){eye.x+=.05*D.shake*sin(time*71);eye.y+=.05*D.shake*sin(time*83)}aimAt.copy(toAim);camera.position.copy(eye);camera.up.set(fx?.012*(D.sway||0)*sin(time*.9):0,1,0);camera.lookAt(aimAt);
  renderer.render(scene,camera);return q;
 }
 function resize(w,h){camera.aspect=w/h;camera.fov=w/h<1.2?62:52;camera.updateProjectionMatrix()}
 function dispose(){hero.dispose?.();for(const p of people)p.rig?.dispose();surfer?.dispose();for(const o of own)o.dispose();const shared3=new Set(Object.values(mats)),done=new Set();
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(!o.isMesh&&!o.isSprite)return;if(o.isMesh&&!done.has(o.geometry)){done.add(o.geometry);o.geometry.dispose()}for(const m of [o.material].flat())if(m&&!shared3.has(m)&&!done.has(m)){done.add(m);m.map?.dispose();m.dispose()}});puff?.dispose();sun.shadow.dispose();scene.clear()}
 return {scene,camera,prep,draw,resize,dispose,people,rows,id};
}

export function installGig({base,layer,models,prepare,restore,enabled}){
 const panel=document.createElement('div'),stageEl=base.parentElement;panel.id='trial-gig';panel.hidden=true;base.before(panel);
 addCss(`#stage.gig3d{isolation:isolate}#stage.gig3d #cv{background:transparent}#trial-gig{position:absolute;overflow:hidden;border-radius:12px;z-index:-1;background:#0b0718}#trial-gig[hidden]{display:none}
 #stage #trial-gig canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;border-radius:0;outline:0}`);
 const api=window.SM3D;let view,state,cv,failed=false,bugs=0,dirty=true,place='',ready=null;
 new ResizeObserver(()=>{dirty=true}).observe(base);
 const inside=()=>enabled()&&api.getCurrentScene()==='dj'&&typeof DJ!=='undefined'&&!!DJ&&!!P;
 function finish(){ready=null;panel.hidden=true;DJ_3D.on=DJ_3D.odota=false;stageEl.classList.remove('gig3d');if(cv){if(cv.parentNode===panel)layer.prepend(cv);cv=null;restore()}view?.dispose();view=state=null}
 function update(dt){
  if(!inside()){if(view)finish();return}
  const r=base.getBoundingClientRect(),s=stageEl.getBoundingClientRect(),at=[r.left-s.left,r.top-s.top,r.width,r.height].map(Math.round).join();if(at!==place){place=at;dirty=true}
  if(state!==DJ)finish();const renderer=prepare(dirty);if(!renderer)return;
  if(!view){state=DJ;let logo=null;try{logo=S.pc?.logo||+S.fans>=100?pcLogoImg(512,186):null}catch{}view=gigView(DJ,models,LL,{gig:P.gig,artist:djArt(),logo,high:renderer.shadowMap.enabled});ready=preload(view);dirty=true}
  if(DJ_3D.odota=!ready(renderer,DJ.ph==='play'))return;
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Keikka 3D','Gig 3D'))}
  if(dirty){Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height);dirty=false}
  view.draw(renderer,DJ,{dt:min(.05,dt),fx:!djRfx(),high:renderer.shadowMap.enabled});panel.hidden=false;stageEl.classList.add('gig3d');DJ_3D.on=true;
 }
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;finish();console.warn('Keikka 3D',e)}});
}
