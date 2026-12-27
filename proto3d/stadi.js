// Kaupungit 3D:nä: Helsinki (Espoosta Itäkeskukseen samassa kartassa), Porvoo, Oulu ja Tampere. Peli liikuttaa pelaajaa ja päättää toiminnot; tämä piirtää ja välittää napautukset.
// Talot, kadut, ovet ja reitit ovat pelin omasta datasta (js/kaupunki.js), joten tallennukset ja kävelyreitit eivät muutu.
import * as T from './lib/three.module.js';
import {makeHero} from './hero.js';
import {seedOf} from './folk-cast.js';
import {critters} from './critters.js';
import {isoCamera,shadowFit} from './iso.js';
import {shared,sculpt,geo,seeded} from './astra-kit.js';
import {cityGround,route} from './stadi-maa.js';
import {talot,batch} from './stadi-talot.js';
import {uudet} from './hki-talot.js';
import {byId as hkiMerkit} from './hki-merkit.js';
import {porvooTalot,porvooMerkit,porvooKalusteet,porvooSeutu,jokivene} from './porvoo.js';
import {ouluTalot,ouluMerkit,ouluKalusteet,ouluSeutu} from './oulu.js';
import {tampereTalot,tampereMerkit,tampereKalusteet,tampereSeutu,taRatikka} from './tampere.js';
import {pienet,isot as yhteiset,puu,vaunu,bussi,metrojuna,lahijuna,auto,vene} from './stadi-kalusteet.js';
import {placeLife,skate,board} from './stadi-vaki.js';
import {zoomNow,zoomWheel} from './zoomaus.js';
import {guideArrow,guideMeters} from './opasnuoli.js';

const S2=Math.SQRT1_2,regions=['stadi','porvoo','oulu','tampere'];
// omat = mallit, jotka on tehty talon oikeaan kokoon (ei skaalata pohjan mukaan)
const omat={...uudet,...porvooTalot,...ouluTalot,...tampereTalot},malli={...talot,...omat},byId={...hkiMerkit,...porvooMerkit,...ouluMerkit,...tampereMerkit},isot={...yhteiset,...porvooKalusteet,...ouluKalusteet,...tampereKalusteet,stadi_bussi:[bussi]};
// Veneet, luodot ja lokit [x, z, …] metreinä
const hkiBoats=[[214,221.6,0xe04a4a],[221,222.6,0xf4f4f8],[228,221.4,0x3f8ac0],[236,223,0xffb83a],[204,129,0x3f8ac0],[214,133,0xe04a4a],[248,130.6,0xf4f4f8],[256,133,0xffb83a],[292,204,0xe04a4a],[298,190,0xf4f4f8],[340,40,0x3f8ac0],[339.6,72,0xffb83a],[98,180,0xf4f4f8],[96,120,0xe04a4a],[100,72,0x3f8ac0],[44,240,0xffb83a],[326,166,0x3f8ac0],[376,214,0xe04a4a],[434,233,0xf4f4f8],[350,160,0xe04a4a]];
const hkiIsles=[[238,240,3.4],[318,186,3],[96,214,2.8],[340,206,3.6],[100,92,2.2],[404,240,3.2],[142,250,2.8],[296,240,2.6]];
const hkiBirds=[[216,214,5],[232,222,7],[244,212,6],[204,130,6],[250,128,6],[116,184,5],[322,162,4.6],[430,222,5],[270,224,7],[96,150,6],[346,100,6],[176,242,5]];

const seutu={stadi:{boats:hkiBoats,isles:hkiIsles,birds:hkiBirds},porvoo:porvooSeutu,oulu:ouluSeutu,tampere:tampereSeutu};

export function cityView(id,d,r,models,season){
 const {boats,isles,birds}=seutu[id]||seutu.stadi;
 const scene=new T.Scene(),iso=isoCamera(),fit=shadowFit(),target=new T.Vector3(),v=new T.Vector3(),winter=season===3;
 scene.background=new T.Color();scene.fog=new T.Fog(0xffffff,10,60);
 const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(0xfff4e3,0x9a94a0,1.5);sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;scene.add(sun,sky,sun.target);
 const trams=[...new Map((r.V||[]).filter(q=>/ratikka$/.test(q.R.im)).map(q=>[q.R,q.R.r])).values()];
 const ground=cityGround(scene,d,{map:r,crossings:r.XW||[],trams}),H=ground.height;
 const items=[],lamps=ground.lamps.map(l=>({...l,floor:l.base??H(l.x,l.z)}));
 function add(key,m,x,z,ry=0,y=0,k=1,rect=null){
  m.root.position.set(x,y,z);m.root.rotation.y=ry;m.root.scale.setScalar(k);scene.add(m.root);m.root.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(m.root,true),ball=box.getBoundingSphere(new T.Sphere()),label=m.root.userData.label;
  // Katto, joka häviää pelaajan ollessa sisällä (Citykäytävä)
  items.push({id:key,...m,x,z,ball,tag:label?y+label*k*.9+.4:y+(box.max.y-y)*.9+.4,roof:rect&&m.root.getObjectByName('katto'),rect});
  for(const l of m.lamps){const p=new T.Vector3(l.x,l.y,l.z).applyMatrix4(m.root.matrixWorld);lamps.push({...l,x:p.x,y:p.y,z:p.z,floor:H(p.x,p.z)})}
 }
 // Tunnetut rakennukset yksittäin, muut talot monistuksena
 const spots=new Map(),put=(key,row)=>{if(!spots.has(key))spots.set(key,[]);spots.get(key).push(row)};
 for(const [i,b] of d.buildings.entries()){const x=b.x/20,z=b.y/20,q=r.B[i],y=H(b.doorX/20,b.doorY/20);
  if(byId[b.id]){add(b.id,byId[b.id](),x,z,0,y,q.k&&q.k>0?q.k:1,b.id==='citykaytava'?[x-q.hw/20-.3,z-q.hd/20-.3,x+q.hw/20+.3,z+q.hd/20+.3]:null);continue}
  const kind=malli[b.modelId]?b.modelId:'kaupunkitalo_punatiili',n=seedOf('talo'+Math.round(b.x)+'_'+Math.round(b.y)),k=omat[b.modelId]?1:kpHx(q)/20/2.62,t=.93+.13*((n>>4)%10)/10,c=new T.Color(t,t*(.97+.05*((n>>2)%3)/2),t*(.95+.08*((n>>6)%3)/2));
  put('talo:'+kind,[x,z,0,k,k*(omat[b.modelId]?1:.95+.12*((n>>3)%8)/7),c.getHex(),n%(malli[kind]?.n||3),y])}
 const seen={};
 for(const p of d.props){if(p.modelId==='hs_aita')continue;const x=p.x/20,z=p.y/20,y=H(x,z),n=seen[p.modelId]=(seen[p.modelId]??-1)+1,h=seedOf(p.id+id);
  if(p.kind==='tree')put('puu:'+(/kuusi/.test(p.modelId)?2:/manty/.test(p.modelId)?3:p.modelId.endsWith('2')?1:0),[x,z,h,.9+.25*(h%10)/10,.9+.3*((h>>3)%10)/10,0xffffff,0,y]);
  else if(p.modelId==='hs_kallio')put('pieni:hs_kallio',[x,z,h,.8+.4*(h%10)/10,.8+.5*((h>>3)%10)/10,0xffffff,0,y]);
  else if(pienet[p.modelId]){put('pieni:'+p.modelId,[x,z,p.modelId==='katulamppu'?-Math.PI*(h%2)/2:0,1,1,0xffffff,0,y]);if(p.kind==='lamp'){const tall=p.modelId==='katulamppu';lamps.push({x:x+(tall?.4:0),y:y+(tall?3.3:2.2),z,floor:y,color:0xffc878,power:tall?.62:.5,reach:tall?7:5.5})}}
  else if(isot[p.modelId]){const a=isot[p.modelId];add(p.id,a[n%a.length](),x,z,0,y)}}
 // Pensaat seinustoille, kukat ja ruohot nurmelle
 const dice=seeded(505),spot=(kind,x,z,k)=>put('pieni:'+kind,[x,z,dice()*6,k,k,0xffffff,0,H(x,z)]);
 for(const q of r.B)if(q.auto&&!q.flat){const x=q.x/20,z=q.y/20,f=q.hw/20,g=q.hd/20,D=kpDoor(q)[0]/20;for(let u=-g+.6;u<g-.3;u+=1.3)if(dice()<.4&&hsRoadD(r,(x+f+.45)*20,(z+u)*20)>30)spot('pensas',x+f+.42,z+u,.8+.4*dice());for(const u of[-f+.35,f-.3])if(Math.abs(x+u-D)>1&&dice()<.5)spot(dice()<.5?'pensas':'ruukku',x+u,z+g+.5,.8+.3*dice())}
 for(let gx=1;gx<d.width/20;gx+=1.9)for(let gz=1;gz<d.height/20;gz+=1.9){const x=gx+dice()*1.6,z=gz+dice()*1.6,k=dice(),X=x*20,Z=z*20,at=hsAt(r,X,Z);if(k>.5||at&29||winter)continue;const park=at&2;if(!park&&(k>.36||ground.noise(x,z)+ground.green(x,z)-.5<.42))continue;if(!kpFree(r,X,Z)||hsRoadD(r,X,Z)<30||hsPathD(r,X,Z)<16||hsBusy(r,X,Z,4)||r.B.some(b=>kpOn(b,X,Z,18)))continue;
  spot(k<.13?'kukat':'ruoho',x,z,.8+.5*dice())}
 // Metsä jatkuu kartan reunojen takana, joten maailma ei lopu viivaan
 {const w=d.width/20,h=d.height/20,edge=(x,z)=>{const a=Math.max(.5,Math.min(w-.5,x)),b=Math.max(.5,Math.min(h-.5,z)),u=x-a,q=z-b,out=Math.hypot(u,q);if(out<1.4||ground.state(x,z)||H(x,z)<-.01||hsRoadD(r,a*20,b*20)<90||r.via.some(o=>Math.abs(o.p.at(-2)-x)<5&&z<2))return;const k=dice();put('puu:'+(k<.42?2:k<.68?3:k<.84?1:0),[x,z,dice()*6,.95+.4*dice(),.95+.45*dice(),0xffffff,0,H(x,z)])};
  for(let x=-30;x<w+30;x+=3.1)for(let z=-31;z<h+30;z+=3.1){if(x>0&&x<w&&z>0&&z<h){z=Math.floor((h-z)/3.1)*3.1+z;continue}const far=Math.max(-x,x-w,-z,z-h);if(dice()<(far<10?.8:.55))edge(x+dice()*2.4,z+dice()*2.4)}}
 // Rantakivet ja kaislat rantaviivaan, lohkareet rinteisiin
 for(const p of r.coast)for(let i=0;i+3<p.length;i+=2){const L=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1])/20;for(let s=dice()*2;s<L;s+=.9+dice()*2.4){const x=(p[i]+(p[i+2]-p[i])*s/L)/20+(dice()-.5)*2.4,z=(p[i+1]+(p[i+3]-p[i+1])*s/L)/20+(dice()-.5)*2.4,k=dice();if(r.sand.some(q=>x*20>q[0]-20&&x*20<q[2]+20&&z*20>q[1]-20&&z*20<q[3]+20)&&k>.06||hsAt(r,x*20,z*20)&16||hsRoadD(r,x*20,z*20)<30||r.decks.some(q=>q.pier&&x>q.x0-1&&x<q.x1+1&&z>q.y0-1&&z<q.y1+1))continue;spot(k<.62?'kivi':'kaisla',x,z,.7+.8*dice())}}
 for(let i=0;i<2600;i++){const x=dice()*d.width/20,z=dice()*d.height/20,a=H(x,z);if(a<.4||Math.hypot(H(x+1,z)-a,H(x,z+1)-a)<.22||hsRoadD(r,x*20,z*20)<34||hsPathD(r,x*20,z*20)<34||hsBusy(r,x*20,z*20,8)||r.B.some(b=>kpOn(b,x*20,z*20,24)))continue;spot('kivi',x,z,.8+1.1*dice())}
 const batches=[...spots].map(([key,rows])=>{const [type,name]=key.split(':');return batch(scene,type==='talo'?Array.from({length:malli[name].n||3},(_,n)=>rows.some(q=>q[6]===n)?malli[name](n):null):[type==='puu'?puu(+name,season)():pienet[name]()],rows)});
 {for(const [i,[x,z,c]] of boats.entries())if(!winter||i%3)add('vene_'+i,vene(c)(),x,z,(i*1.7)%6,-.72);
  for(const [i,[x,z,R]] of isles.entries())add('saari_'+i,sculpt(s=>{const q=s.p;for(let j=0;j<9;j++)q.put(geo.ball(1),[0x9a9aa4,0xaca8ac,0x8a8a98][j%3],Math.cos(j*2.4)*R*.55,-.1,Math.sin(j*2.4)*R*.45,[R*.42,.75,R*.36],j,j)}),x,z,i,-.6)}
 // Lamppujen valoläikät maassa yhtenä monistuksena
 let glow=null;if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.35,'#ffffff70');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);
  glow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}),lamps.length);
  const m=new T.Matrix4();lamps.forEach((l,i)=>{m.makeScale(l.reach*1.15,1,l.reach*1.15).setPosition(l.x,l.floor+.08,l.z);glow.setMatrixAt(i,m);glow.setColorAt(i,new T.Color(l.color).multiplyScalar(l.power))});glow.frustumCulled=false;glow.renderOrder=1;scene.add(glow)}
 const bulbs=Array.from({length:4},()=>{const l=new T.PointLight(0xffffff,0,12,1.6);scene.add(l);return l});
 const hero=makeHero(scene),player=hero.actor.position,shadow=new T.Mesh(new T.CircleGeometry(.38,15),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x1e2833,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const halo=new T.PointLight(0xffd9b0,0,6,1.5);scene.add(halo);
 const mark=new T.Mesh(new T.RingGeometry(.3,.4,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x7dff6a,transparent:true,opacity:.8,depthWrite:false}));mark.visible=false;scene.add(mark);
 const guide=guideArrow(scene,{ground:H});
 // Lumisade tai syyslehdet pelaajan ympärillä
 const flakes=season>=2?new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:winter?0xffffff:0xffffff,side:T.DoubleSide}),winter?260:46):null;if(flakes){flakes.frustumCulled=false;const c=new T.Color();for(let i=0;i<flakes.count;i++)flakes.setColorAt(i,c.set(winter?0xffffff:[0xf0a23a,0xd9702f,0xe8c84a][i%3]));scene.add(flakes)}
 // Ajoneuvot
 const paths=new Map(),bikes=(r.V||[]).filter(q=>q.R.bike).map((q,i)=>({q,i,path:route(q.R.r,1.6),x:0,z:0})),cars=(r.V||[]).filter(q=>!q.R.bike&&!(q.R.vesi&&winter)).map(q=>{if(!paths.has(q.R))paths.set(q.R,route(q.R.r,1.9));
  const kind=q.R.im,over=q.R.via!=null?ground.lines[q.R.via]:null,train=kind==='stadi_lahijuna',laiva=!!q.R.vesi,parts=laiva?[[jokivene().root,0]]:/ratikka$/.test(kind)?[[1,0],[0,0],[0,1]].map(([a,b])=>kind==='ta_ratikka'?taRatikka(a,b):vaunu(a,b)).map((m,i)=>[m.root,(1-i)*2.5]):kind==='stadi_metrojuna'?[[1,0],[0,0],[0,0],[0,1]].map(([a,b],i)=>[metrojuna(a,b).root,(1.5-i)*5.6]):train?[[1,0],[0,0],[0,1]].map(([a,b],i)=>[lahijuna(a,b).root,(1-i)*6]):kind?[[bussi().root,0]]:[[auto(q.R.car,q.R.c||'#c84a4a'),0]];
  for(const [o] of parts)scene.add(o);
  // Junat kulkevat radan mukaan, vallin autot vallin päällä ja muut maan pinnalla
  return{q,parts,path:paths.get(q.R),over,shift:over?over.from([q.R.r[0]/20,q.R.r[1]/20]):0,side:train?1.15:q.R.w/80*q.dir,fixed:train,rail:/ratikka$/.test(kind)||train||!!over,level:train?-2.25:laiva?-.75:q.R.mass?3.46:null,mass:!!q.R.mass,yaw:null,reach:over||train?5:4}});
 const life=placeLife(id,d,H,b=>{const k=r.B[d.buildings.indexOf(b)].k;return k>0?k:1}).filter(n=>!winter||!n.summer),people=new Map(),gulls=birds.map(([x,z,y],i)=>({x,z,y,i,b:null}));
 const park=d.buildings.find(b=>b.id==='skeitti'),skaters=park?[0,1].map(n=>({n,rig:null,board:null})):[];
 const on=(x,z,pad=3,h=0)=>{const a=x-target.x,b=z-target.z;return Math.abs((a-b)*S2)<halfW+pad&&Math.abs((h-target.y)*.866-(a+b)*.3536)<halfH+pad};
 let halfW=20,halfH=16,time=0,prev=false,seenAt=null,visible=0,near=[];
 function person(key,make,x,y,z,angle,speed,gesture,dt,phase){
  let n=people.get(key);if(!on(x,z,1.5,y)){if(n){n.rig.dispose();people.delete(key)}return null}
  if(!n){n={rig:make()};n.rig.root.rotation.y=angle;scene.add(n.rig.root);people.set(key,n)}
  const o=n.rig.root,k=angle-o.rotation.y;o.position.set(x,y-n.rig.feet,z);o.rotation.y+=Math.atan2(Math.sin(k),Math.cos(k))*(1-Math.exp(-9*dt));n.rig.step(dt,speed,gesture,phase,gesture&&n.rig.lift?time*140/60:undefined);n.used=true;return n;
 }
 const type=(t,key)=>()=>(models.get(t)||models.get('villager'))(undefined,{seed:seedOf(key),season:winter?'winter':undefined});
 const walkers=['flanelli','takki','neule','pipo','huppari','flanelli','bailaaja1','liivi'],named=new Set(['simeoni','marjaana','archie','sirke','ta_pena','ta_liisa','ta_maija']);
 const C=c=>new T.Color(c),night=C(0x232652),noon=winter?C(0xd4e2ec):C(0xc4dfe8),dusk=C(0xf2a28e),moon=C(0x8e98ff),gold=C(0xffa468),aurora=C(0x6affb0),light=winter?C(0xf4f6ff):C(0xfff2d8);
 function draw(renderer,frame,{zoom=1,dark=0,hour=12,fx=true,dt=0}){
  time+=dt;const p=frame.player,x=p.x/20,z=p.y/20,speed=p.speed?Math.hypot(x-player.x,z-player.z)/(dt||1):0,foot=H(x,z);player.set(x,foot+.02,z);hero.animate(time,dt,p.speed?Math.min(8.5,speed||8):0,Math.atan2(p.dx,p.dy),false);
  if(!prev||target.distanceToSquared(player)>40)target.set(x,foot,z);else{v.set(x,foot,z);target.lerp(v,1-Math.exp(-12*dt))}prev=true;
  for(const c of ground.covers)c.o.visible=!(x>c.x0&&x<c.x1&&z>c.y0&&z<c.y1);for(const m of items)if(m.roof)m.roof.visible=!(x>m.rect[0]&&x<m.rect[2]&&z>m.rect[1]&&z<m.rect[3]);
  guide.update({x,z,guide:guideMeters(frame.guide),dt,zoom,fx,camera:iso.camera});shadow.position.set(x,foot+.07,z);halo.position.set(x+.6,foot+2.4,z+.6);halo.intensity=9*dark;iso.follow(target,zoom);halfW=iso.camera.right/zoom;halfH=Math.max(iso.camera.top,-iso.camera.bottom)/zoom;
  const high=renderer.shadowMap.enabled;sun.castShadow=high;
  const warm=Math.max(0,1-Math.abs(dark-.42)*2.6),angle=(hour-6)*Math.PI/12,e=Math.abs(Math.sin(angle));
  scene.fog.color.copy(noon).lerp(dusk,warm*.75).lerp(night,Math.pow(dark,.8));scene.background.copy(scene.fog.color);iso.fog(scene.fog,true);scene.fog.near+=14;scene.fog.far+=40;
  sky.color.copy(light).lerp(moon,dark);sky.groundColor.set(0x9a94a0).lerp(C(0x5a3f86),dark);if(id==='oulu'&&winter&&dark>.4)sky.color.lerp(aurora.setHSL(.40+.10*Math.sin(time*.13),.75,.62),(dark-.4)*(.42+.28*Math.sin(time*.37)*Math.sin(time*.11+1))); // revontulten hehku
  sky.intensity=(winter?1.3:1.6)-(winter?.6:.82)*dark;
  sun.color.copy(light).lerp(gold,warm).lerp(moon,dark);sun.intensity=(winter?1.75:2.2)-(winter?1.15:1.55)*dark;sun.target.position.copy(target);sun.position.copy(target).add(v.set(Math.cos(angle)*14+4,12+e*16,14));if(high)fit(iso.camera,sun);
  v.copy(player);v.y+=.88;v.project(iso.camera);const cv=renderer.domElement;shared.avatar.value.set((v.x+1)*cv.width/2,(v.y+1)*cv.height/2,(v.z+1)/2);shared.radius.value=2.3*cv.height*iso.camera.zoom/(iso.camera.top-iso.camera.bottom);
  shared.uv.value=.04+.62*dark;shared.time.value=time;shared.snow.value=winter?.92:0;
  // Monistukset päivitetään vain, kun kamera on siirtynyt metrin.
  const spot=Math.round(target.x)+','+Math.round(target.z)+','+halfW.toFixed(1);if(spot!==seenAt){seenAt=spot;visible=0;const see=(a,b,h)=>{const u=a-target.x,w=b-target.z,right=Math.abs((u-w)*S2)<halfW+8.5,up=(h-target.y)*.866-(u+w)*.3536;const ok=right&&up<halfH+6&&up>-halfH-15;if(ok)visible++;return ok};for(const b of batches)b.update(see);near=lamps.map(l=>[Math.hypot(l.x-x,l.z-z)-l.reach*.35,l]).filter(q=>q[0]<26).sort((a,b)=>a[0]-b[0]).slice(0,8)}
  const beat=fx?Math.pow(1-(time*140/60)%1,2.5):0,env={night:dark,beat,look:{yaw:0,pitch:0}};
  for(const m of items){v.copy(m.ball.center).sub(target);const right=(v.x-v.z)*S2,up=v.y*.866-(v.x+v.z)*.3536;m.root.visible=Math.abs(right)<halfW+m.ball.radius+2&&Math.abs(up)<halfH+m.ball.radius+4;if(m.root.visible)m.tick(fx?time:time*.35,env)}
  for(const c of cars){const {q}=c,want=q.R.w/80*q.dir;if(!c.fixed)c.side+=(want-c.side)*(1-Math.exp(-3*dt));
   for(const [o,off] of c.parts){const s=q.d/20+(c.rail?off:0),over=c.over?.at(s+c.shift),[a,b,dx,dz]=over||c.path.at(s,c.side),y=over?over[4]:c.level??H(a,b)+.05;o.visible=on(a,b,c.reach,y)&&!(over&&s+c.shift<2.6)&&!(c.mass&&(s<1.4||s>c.path.len-1.4));if(!o.visible){c.yaw=null;continue}o.position.set(a,y,b);
    const l=c.rail?1.2:.9,tilt=over?Math.atan2(c.over.y(s+c.shift+1)-c.over.y(s+c.shift-1),2):c.level==null?Math.atan2(H(a+dx*l,b+dz*l)-H(a-dx*l,b-dz*l),2*l)*(c.rail||q.dir>0?1:-1):0;o.rotation.order='YXZ';o.rotation.z=tilt;const yaw=Math.atan2(-dz*(c.rail?1:q.dir),dx*(c.rail?1:q.dir));if(c.rail||c.yaw===null)c.yaw=yaw;else{const k=yaw-c.yaw;c.yaw+=Math.atan2(Math.sin(k),Math.cos(k))*(1-Math.exp(-5*dt))}o.rotation.y=c.yaw}}
  if(glow)glow.material.opacity=.52*dark*(1+.08*beat);
  bulbs.forEach((o,i)=>{const n=near[i];if(!n){o.intensity=0;return}const l=n[1],q=Math.hypot(l.x-x,l.z-z)-l.reach*.35;o.position.set(l.x,l.y,l.z);o.color.set(l.color);o.distance=l.reach*1.5;o.intensity=l.power*30*dark*T.MathUtils.clamp(1.6-q/16,0,1)*(1+.1*beat)});
  for(const n of people.values())n.used=false;
  frame.people.forEach((n,i)=>person(n.id,type(walkers[i%walkers.length],n.id),n.x/20,H(n.x/20,n.y/20)+.03,n.y/20,Math.atan2(n.dx,n.dy),n.speed/20,null,dt));
  const heads=[];for(const c of frame.characters){const n=person(c.id,type(named.has(c.id)?c.id:'villager',c.id),c.x/20,H(c.x/20,c.y/20)+.03,c.y/20,Math.atan2(x-c.x/20,z-c.y/20),0,null,dt);if(n)heads.push({...c,h:H(c.x/20,c.y/20)+n.rig.height})}
  // Pyöräilijät ajavat pyöräteitä pitkin, myös talvella
  for(const b of bikes){const {q}=b,[a,c,dx,dz]=b.path.at(q.d/20,q.R.w/40*q.dir);person('pyora_'+b.i,()=>critters.bike({make:type(walkers[(b.i*3+1)%walkers.length],'pyora'+b.i+id)}),a,H(a,c)+.05,c,Math.atan2(dx*q.dir,dz*q.dir),(q.v||q.R.sp||80)/20,null,dt)}
  for(const n of life){if(!n.still){n.dx??=n.dz=0;const a=n.x+n.dx-x,b=n.z+n.dz-z,l=Math.hypot(a,b)||.01,push=l<.9?(.9-l)*6*dt:0,back=Math.exp(-1.4*dt);n.dx=n.dx*(l<1.2?1:back)+a/l*push;n.dz=n.dz*(l<1.2?1:back)+b/l*push}
   person(n.id,n.make,n.x+(n.dx||0),n.still?n.y:H(n.x+n.dx,n.z+n.dz)+.03,n.z+(n.dz||0),n.face,0,fx||!/pogo|hyrrä|tallaus|peikko|aallot/.test(n.gesture)?n.gesture:null,dt,n.phase)}
  for(const s of skaters){const q=skate(fx?time:time*.4,s.n),K=1.15,a=park.x/20+q.x*K,b=park.y/20+q.z*K;q.y*=K;const n=person('skeitti_'+s.n,type('pipo','skeitti'+s.n),a,q.y+.09,b,q.yaw+Math.PI/2,0,'lauta',dt);
   if(!s.board){s.board=sculpt(k=>board(k.p)).root;s.board.rotation.order='YXZ';scene.add(s.board)}s.board.visible=!!n;s.board.position.set(a,q.y+.02,b);s.board.rotation.set(q.pitch,q.yaw,0);if(n)n.rig.root.rotation.y=q.yaw+1.1}
  for(const g of gulls){const a=time*.42+g.i*1.9,R=2.6+g.i%3,X=g.x+Math.cos(a)*R,Z=g.z+Math.sin(a)*R*.8;if(!on(X,Z,2,g.y)||winter&&g.i%2){if(g.b){g.b.dispose();g.b.root.removeFromParent();g.b=null}continue}
   if(!g.b){g.b=critters.gull({scale:1.15});scene.add(g.b.root)}g.b.root.position.set(X,g.y+.5*Math.sin(time*.7+g.i),Z);g.b.root.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a)*.8);g.b.step(dt,.5+.5*Math.sin(time*.5+g.i*2))}
  if(flakes){const m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),w=halfW*2.4;for(let i=0;i<flakes.count;i++){const a=(i*.618)%1,b=(i*.377)%1,f=winter?.9+.6*a:.55+.3*b,X=((a*w+time*.5-target.x)%w+w)%w-w/2,Z=((b*w-target.z)%w+w)%w-w/2,Y=9-((time*f+i*1.37)%9);q.setFromEuler(new T.Euler(winter?-.5:time*2+i,.785+(winter?0:Math.sin(time+i)),winter?0:time+i));s.setScalar(winter?.055+.05*b:.13);m.compose(v.set(target.x+X+.3*Math.sin(time*1.4+i),Y,target.z+Z),q,s);flakes.setMatrixAt(i,m)}flakes.instanceMatrix.needsUpdate=true}
  const goal=p.target;mark.visible=!!goal;if(goal){mark.position.set(goal.x/20,H(goal.x/20,goal.y/20)+.08,goal.y/20);mark.scale.setScalar(1+.15*Math.sin(time*6))}
  for(const [key,n] of people)if(!n.used){n.rig.dispose();people.delete(key)}
  renderer.render(scene,iso.camera);shared.snow.value=0;return heads;
 }
 // Samat valot ja varjot kuin piirrossa, muuten käännetyt varjostimet eivät kelpaa.
 async function warm(renderer){sun.castShadow=renderer.shadowMap.enabled;for(const o of scene.children)if(o.isInstancedMesh)o.visible=true;await renderer.compileAsync?.(scene,iso.camera)}
 function dispose(){hero.dispose?.();for(const n of people.values())n.rig.dispose();people.clear();for(const g of gulls)g.b?.dispose();scene.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.dispose()}else if(o.isMesh&&!o.userData.keep)o.geometry.dispose?.()});glow?.material.map.dispose();sun.shadow.dispose();shared.snow.value=0;scene.clear()}
 return {scene,camera:iso.camera,resize:iso.resize,draw,warm,dispose,items,height:H,get visible(){return visible}};
}

export function installStadi({base,layer,dialog,models,button,prepare,restore,enabled}){
 const panel=document.createElement('div'),menu=document.createElement('div');panel.id='trial-stadi';menu.id='trial-stadi-tools';panel.hidden=menu.hidden=true;dialog.before(panel,menu);
 addCss(`#trial-stadi{position:absolute;overflow:hidden;border-radius:10px;isolation:isolate}
 #stage #trial-stadi canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;image-rendering:auto}
 #trial-stadi button,#trial-stadi-tools button,#trial-stadi-tools select{font:600 13px system-ui;color:#fff4d2;background:#1d2846ec;border:1px solid #8cc4ff8c;border-radius:9px;cursor:pointer;padding:5px 9px;white-space:nowrap}
 #trial-stadi button{position:absolute;transform:translate(-50%,-100%)}#trial-stadi button:hover,#trial-stadi button:focus-visible{background:#7dff6a;color:#1a1030}#trial-stadi button[hidden]{display:none}
 #trial-stadi button.st{background:#c8551eec;border-color:#ffc08a}#trial-stadi button.talk{border-radius:12px 12px 12px 3px;background:#ffd84a;color:#2a1240}#trial-stadi button.act{bottom:5%;left:50%;transform:translateX(-50%);background:#7dff6a;color:#1a1030;font-size:15px;padding:8px 16px;z-index:2}
 #trial-stadi p{position:absolute;top:8px;right:8px;max-width:52%;margin:0;padding:5px 10px;border-radius:9px;background:#141c34d8;color:#fff4d2;font:600 13px system-ui;pointer-events:none}#trial-stadi p:empty{display:none}#trial-stadi p.toast{top:auto;bottom:17%;right:50%;transform:translateX(50%)}
 #trial-stadi-tools{position:absolute;top:8px;left:8px;display:flex;gap:5px}#trial-stadi-tools[hidden]{display:none}#trial-stadi-tools select{max-width:170px}
 #trial-stadi .load{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:linear-gradient(#2a3566,#5a4a86 60%,#f0a07a);color:#fff4d2;font:700 22px system-ui;text-align:center;transition:opacity .35s}#trial-stadi .load.off{opacity:0;pointer-events:none}
 #trial-stadi .load i{display:block;width:220px;height:6px;margin:14px auto 0;border-radius:3px;background:repeating-linear-gradient(90deg,#fff4d2 0 22px,#fff4d233 22px 44px);animation:kp-rail .7s linear infinite}@keyframes kp-rail{to{background-position:44px 0}}@media (prefers-reduced-motion:reduce){#trial-stadi .load i{animation:none}}
 body.hud3 #trial-stadi p:not(.toast){top:66px;right:12px;max-width:min(38%,420px)}body.hud3 #trial-stadi-tools,body.hud3 #trial-astra-tools{top:auto;bottom:48px;left:12px;z-index:3}
 body.mob #trial-stadi-tools{top:calc(60px + env(safe-area-inset-top));left:6px}body.mob #trial-stadi p{top:calc(108px + env(safe-area-inset-top))}body.mob #trial-stadi p.toast{top:auto}body.mob #trial-stadi button.act{bottom:auto;top:62%;min-height:44px}`);
 const api=window.SM3D,ray=new T.Raycaster(),point=new T.Vector3();
 let ready=false,wait=null,view,active,region,cv,failed=false,bugs=0,dirty=true,season=1;const pins=new Map(),select=document.createElement('select');
 menu.append(select);select.setAttribute('aria-label',LL('Kävele kaupungilla','Walk around the city'));
 const goal=document.createElement('p'),toast=document.createElement('p'),load=document.createElement('div');toast.className='toast';load.className='load';panel.append(goal,toast,load);
 const act=button(panel,'',()=>SCREENS.kaupunki.interact());act.className='act';
 new ResizeObserver(()=>{dirty=true}).observe(base);
 const inside=()=>enabled()&&KP&&api.getCurrentScene()==='kaupunki'&&regions.some(k=>KP===KP_R[k]);
 function walk(x,y,o){if(dlg||!inside())return;const p=kpPl,path=kpPath(KP,p.x,p.y,x,y);if(!path.length)return;p.path=path;p.pi=0;p.tx=path[0][0];p.ty=path[0][1];p.auto=o?{x,y,o}:null}
 const visit=id=>{const b=KP.B.find(q=>q.id===id);if(b)walk(...kpDoor(b),b)};
 const meet=id=>{const c=kpChars().find(q=>q.ch===id);if(c)walk(c.x,c.y+26,{ch:id})};
 select.onchange=()=>{const id=select.value;select.selectedIndex=0;select.blur();if(id)visit(id)};
 function click(e){const r=cv.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},view.camera);
  const hit=ray.intersectObjects(view.items.filter(m=>m.root.visible&&active.buildings.some(b=>b.id===m.id&&b.action)&&ray.ray.intersectsSphere(m.ball)).map(m=>m.root),true)[0];
  if(hit){let o=hit.object;while(o&&!view.items.some(m=>m.root===o))o=o.parent;return visit(view.items.find(m=>m.root===o).id)}
  // Napautus osuu maaston pintaan: edetään sädettä pitkin, kunnes ollaan maassa.
  const o=ray.ray.origin,q=ray.ray.direction;for(let t=(o.y-11)/-q.y,i=0;i<120;i++,t+=.15){point.copy(o).addScaledVector(q,t);if(point.y<=Math.max(-.7,view.height(point.x,point.z)))return walk(point.x*20,point.z*20)}}
 function finish(){
  panel.hidden=true;KP_3D.vis=false;
  if(cv){cv.removeEventListener('click',click);cv.removeEventListener('wheel',zoomWheel);if(cv.parentNode===panel)layer.prepend(cv);cv=null;if(layer.hidden)base.removeAttribute('aria-hidden');restore()}
  view?.dispose();view=active=null;ready=false;wait=null;load.classList.remove('off');for(const b of pins.values())b.remove();pins.clear();select.replaceChildren();
 }
 function pin(key,text,cls,go,x,y,z,taken,w,h,top){
  let b=pins.get(key);if(!b){b=button(panel,text,go);b.className=cls;pins.set(key,b)}
  point.set(x,y,z).project(view.camera);const X=(1+point.x)*w/2,Y=(1-point.y)*h/2,half=14+text.length*4.2,box=[X-half,Y-30,X+half,Y];
  b.hidden=!!dlg||X<half||X>w-half||Y<top||Y>h-10||taken.some(q=>q[0]<box[2]&&box[0]<q[2]&&q[1]<box[3]&&box[1]<q[3]);if(!b.hidden){taken.push(box);b.style.left=Math.round(X)+'px';b.style.top=Math.round(Y)+'px'}b.seen=true;
 }
 function place(){const r=base.getBoundingClientRect(),s=base.parentElement.getBoundingClientRect();Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});return r}
 function cover(){if(panel.hidden){place();panel.hidden=false;KP_3D.vis=true;act.hidden=true;goal.textContent=toast.textContent='';load.innerHTML='<div>'+LL('Seuraava asema','Next station')+'<br>'+esc(a11yPlain(String(KP.n)))+'<i></i></div>'}}
 // Pelin kartta rakentuu uudelleen, kun kuvat latautuvat. Odotetaan, että se on valmis.
 function settled(dt){const rev=api.getCityData().revision;if(!wait||wait.rev!==rev||wait.map!==KP)wait={rev,map:KP,t:0,sum:wait?.map===KP?wait.sum:0};wait.t+=dt;wait.sum+=dt;cover();return wait.t>.2||wait.sum>2.5}
 function update(dt){
  if(!inside()){menu.hidden=true;if(view)finish();return}
  menu.hidden=!!dlg;
  if(active&&(region!==KP||active.revision!==api.getCityData().revision))finish();
  if(!view&&!settled(dt))return;
  if(!view){active=api.getCityData();region=KP;try{season=woSeason()}catch(e){season=1}view=cityView(regions.find(k=>KP_R[k]===KP),active,KP,models,season);dirty=true;
   select.append(new Option(LL('Kävele…','Walk to…'),''),...active.buildings.filter(b=>b.name&&b.action).sort((a,b)=>a.name.localeCompare(b.name,'fi')).map(b=>new Option(b.name,b.id)))}
  const renderer=prepare(dirty);if(!renderer)return;
  // Varjostimet käännetään taustalla latausruudun alla, jotta peli ei pysähdy.
  if(!ready){if(!wait.go){wait.go=1;wait.sum=0;const mine=view,done=()=>{if(view===mine)ready=true};view.warm(renderer).then(done,done)}cover();if((wait.sum+=dt)<8&&!ready)return}
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Kaupunki 3D','City 3D')+': '+active.name);cv.addEventListener('click',click);cv.addEventListener('wheel',zoomWheel,{passive:false})}
  const w=base.clientWidth||base.getBoundingClientRect().width,h=base.getBoundingClientRect().height,mob=document.body.classList.contains('mob');
  if(dirty){const r=place();view.resize(r.width,r.height,mob||r.width<600);dirty=false}
  panel.hidden=false;KP_3D.vis=true;load.classList.add('off');base.setAttribute('aria-hidden','true');
  const frame=api.getCityFrame(),heads=view.draw(renderer,frame,{zoom:zoomNow(),dark:T.MathUtils.clamp(woNight(),0,1),hour:woDay*24,fx:woFx(),dt:dlg?0:Math.min(.05,dt)});
  const bar=typeof huOn!=='undefined'&&huOn,taken=[[w/2-24,h*.54-62,w/2+24,h*.54+8]];if(bar)for(const [x,y,a,b] of huRects())taken.push([x-a/2,y-b,x+a/2,y]);
  const near=frame.interaction,top=bar?100:mob?frame.goal&&!dlg?178:138:78;act.hidden=!near||!!dlg;if(near){const text='[E] '+near.text;if(act.textContent!==text)act.textContent=text;const a=20+text.length*4.6;taken.push(mob?[w/2-a,h*.62,w/2+a,h*.62+44]:[w/2-a,h*.95-40,w/2+a,h])}
  for(const b of pins.values())b.seen=false;
  for(const c of heads)pin('ch_'+c.id,c.name,'talk',()=>meet(c.id),c.x/20,c.h+.25,c.y/20,taken,w,h,top);
  // Lähimmät nimet ensin, jotta ne saavat paikkansa.
  for(const b of active.buildings.filter(b=>b.name&&b.action).sort((a,b)=>Math.hypot(a.x-frame.player.x,a.y-frame.player.y)-Math.hypot(b.x-frame.player.x,b.y-frame.player.y)))if(!(near?.type==='building'&&near.id===b.id)){
   const m=view.items.find(q=>q.id===b.id);if(m?.root.visible)pin(b.id,b.name,b.station?'st':'',()=>visit(b.id),b.x/20,m.tag,b.y/20,taken,w,h,top)}
  for(const b of pins.values())if(!b.seen)b.hidden=true;
  const g=dlg?'':frame.goal||'';if(goal.textContent!==g)goal.textContent=g;const q=!dlg&&kpToastT>0?a11yPlain(String(kpToastS||'')):'';if(toast.textContent!==q)toast.textContent=q;
 }
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;menu.hidden=true;finish();console.warn('Kaupunki 3D',e)}});
}
