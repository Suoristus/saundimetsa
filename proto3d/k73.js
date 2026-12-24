import * as T from './lib/three.module.js';
import {decodeGLB} from './models.js';
import {files,houses,animals,treeFiles,pickups,propIds} from './k73-list.js';
import {nearby} from './bridge.js';

// Pidä latvus ja runko samassa instanssierässä. Kuoren rasteri korvataan lajivärillä.
function treeGeometry(scene,id){
 const pos=[],rgb=[],v=new T.Vector3(),isBirch=id.startsWith('birch');
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,a=g.attributes.position,c=m.material.color.clone();
  if(m.material.map)c.set(isBirch?0xe3e1cf:id.startsWith('deadpine')?0x918479:0x784c35);
  for(let i=0;i<(g.index?.count||a.count);i++){
   v.fromBufferAttribute(a,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld);
   pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.computeVertexNormals();g.name=id;
 return g;
}

export function prepare(id,g){
 if(treeFiles.includes(id))return treeGeometry(g.scene,id);
 // Rekisteri ja ohjekyltti jäävät peittoon. Pelin omat nimet säilyvät.
 g.scene.traverse(m=>{
  if(!m.isMesh)return;
  const mat=m.material;
  if(['mat_plate','mat_ala_tyonna','mat_shop_sign','mat_matka_sign'].includes(mat.name)){
   mat.map=mat.emissiveMap=null;
   mat.color.set(mat.name==='mat_plate'?0xaab5b3:mat.name==='mat_ala_tyonna'?0x946435:0x164464);
  }
  m.castShadow=m.receiveShadow=true;
 });
 return g.scene;
}

async function fetchModel(id){
 const res=await fetch(new URL('./assets/k73/'+id+'.glb',import.meta.url),{signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('HTTP '+res.status);
 return prepare(id,await decodeGLB(await res.arrayBuffer()));
}

// Yksi välimuisti sivua kohden. made = koodista tehdyt mallit {id:()=>malli}, loput ladataan tiedostoista. ready lupaa, että kaikki on haettu.
export function assets(made={},read=fetchModel){
 const bank=new Map(),queue=[...Object.keys(made),...files];
 async function load(){
  while(queue.length){
   const id=queue.shift();
   try{const model=await(made[id]?made[id]():read(id));if(model)bank.set(id,model)}
   catch(e){console.warn('Kylän malli / '+id,e.message)}
  }
 }
 return {ready:Promise.all([1,2,3,4].map(load)),attach:(view,building,borrow)=>populate(view,building,borrow,bank)};
}

export function populate(view,building,borrow,bank){
 const {scene,reveal}=view,used=new Set(),fixed=new Map(),moving=new Map(),glow=new Map();
 let previous,revision=-1,season;
 const treeCopies=new Map();
 function vegetation(next){
  view.land.useTrees((id,second)=>{
   const key=id+(next==='winter'?'_winter':second?'_2':'');
   const source=bank.get(key);
   if(!source)return;
   if(!treeCopies.has(key)){
    const g=source.clone();
    if(next==='autumn'&&(id==='birch'||id==='broadleaf')){
     const c=g.attributes.color,tint=new T.Color(id==='birch'?0xf3b632:0xe17626);
     for(let i=0;i<c.count;i++)if(c.getY(i)>c.getX(i)&&c.getY(i)>c.getZ(i))c.setXYZ(i,tint.r,tint.g,tint.b);
    }
    treeCopies.set(key,g);
   }
   return treeCopies.get(key);
  });
 }
 function prop(key,id,p){
  if(!bank.has(id))return;
  let obj=fixed.get(key);
  if(!obj){
   const source=bank.get(id);
   borrow(source);
   obj=source.clone(true);obj.name='ag-'+key;
   reveal.include(obj);
   obj.traverse(o=>{
    if(o.material?.emissive?.getHex()&&!glow.has(o.material))glow.set(o.material,o.material.emissiveIntensity);
   });
   fixed.set(key,obj);scene.add(obj);
  }
  obj.visible=true;
  obj.position.set(p.x/20,0,p.y/20);
  if(id==='light_string')obj.position.x-=2.625;
  if(id==='pispala_puutalo')obj.scale.setScalar(.54);
  if(id==='boulder'&&p.rx)obj.scale.set(p.rx/22,Math.min(1.7,p.ry/19),p.ry/19);
  return obj;
 }
 let staticAnimals=[],owl;
 function sync(world){
  owl=world.trees.find(t=>t.landmark==='owl');
  for(const p of world.PLACES){
   if(!houses.includes(p.id)||!p.discovered&&!p.plot?.pier||used.has(p.id)||!bank.has(p.id))continue;
   used.add(p.id);
   try{building(p.id,bank.get(p.id))}catch(e){console.warn('Sovitus / '+p.id,e.message)}
  }
  for(const obj of fixed.values())obj.visible=false;
  staticAnimals=[];
  const home=world.PLACES.find(p=>p.id==='joro');
  for(const p of world.props){
   const id=propIds[p.modelId];
   if(!id||p.variant==='ala_tyonna'||!bank.has(id))continue;
   if(!home?.discovered&&['jbarrels','jbench','jrune','jswing'].includes(id))continue;
   if(world.WO_POI.some(q=>q.secret&&(p.poiId===q.id||Math.hypot(q.x-p.x,q.y-p.y)<46)))continue;
   if(animals.includes(id))staticAnimals.push({...p,modelId:id,speed:0,dx:.45,dy:1});
   else prop(p.id,id,p);
   if(id==='boulder_2')staticAnimals.push({...p,id:'raven',modelId:'raven',speed:0,dx:1,dy:1,alt:1.13});
  }
 }
 // Oravan peliolio liukuu 13 m/s ja katoaa puun juureen. Näkyvä orava loikkii perässä ja kiipeää runkoa pitkin latvaan.
 function scamper(n,x,z,dt,gone){
  const {obj,rig}=n,s=n.run??={x,z,y:0,up:false};
  if(!gone){if(s.up&&s.y>1){s.x=x;s.z=z}s.up=false;n.goal=[x,z]}
  // Paikallaan oleva orava ei jää patsaaksi: lyhyitä loikkia puun ympärillä, välillä nököttää.
  s.rest=(s.rest??1)-dt;if(gone||n.goal&&Math.hypot(n.goal[0]-(s.gx??n.goal[0]),n.goal[1]-(s.gz??n.goal[1]))>.01){s.off=null;s.rest=1.2}
  [s.gx,s.gz]=n.goal||[x,z];
  if(s.rest<0){s.step=(s.step||0)+1;const a=s.step*2.4+x,r=.35+.55*((s.step*.618+z)%1);s.off=s.step%4?[r*Math.cos(a)+.35,r*Math.sin(a)+.35]:null;s.rest=1.4+2.2*((s.step*.377+x)%1)}
  const gx=s.gx+(s.off?.[0]||0),gz=s.gz+(s.off?.[1]||0),d=Math.hypot(gx-s.x,gz-s.z);
  if(d>26){s.x=gx;s.z=gz}
  let v=0;
  if(s.y>0&&!s.up){s.y=Math.max(0,s.y-2.4*dt);obj.rotation.set(Math.PI/2,Math.atan2(.45,.15),0,'YXZ');v=2.4}
  else if(d>.12){v=Math.min(5.4,2.2+d*1.5);const k=Math.min(1,v*dt/d),a=Math.atan2(gx-s.x,gz-s.z),t=a-obj.rotation.y;s.x+=(gx-s.x)*k;s.z+=(gz-s.z)*k;obj.rotation.set(0,obj.rotation.y+Math.atan2(Math.sin(t),Math.cos(t))*(1-Math.exp(-16*dt)),0,'YXZ')}
  else if(gone){s.up=true;s.y=Math.min(3,s.y+2.8*dt);obj.rotation.set(-Math.PI/2,Math.atan2(-.45,-.15),0,'YXZ');v=2.8}
  else obj.rotation.x=0;
  const k=s.y>0?1:0;
  obj.position.set(s.x-.30*k,s.y,s.z-.10*k);obj.visible=s.y<2.9;rig.step(dt,v,v?'walk':'idle');
  // Loikka on pienellä eläimellä liioiteltu, jotta se erottuu pelin etäisyydeltä.
  if(!s.y&&v&&rig.bone?.body)obj.position.y=Math.max(0,rig.bone.body.position.y-.17)*2.6*(rig.root.scale.y||1);
 }
 function actor(p,player,dt){
  const {id,modelId}=p;
  if(!bank.has(modelId))return;
  const x=p.x/20,z=p.y/20;
  if((x-player.x)**2+(z-player.z)**2>26*26)return;
  let n=moving.get(id);
  if(n&&n.season!==season){drop(id,n);n=null} // talviturkki
  if(!n){
   const rig=bank.get(modelId)({id,season,count:p.count}),obj=rig.root;
   obj.name='ag-'+id;scene.add(obj);
   n={obj,rig,season};moving.set(id,n);
  }
  n.seen=true;
  const {obj,rig}=n;
  if(modelId==='squirrel'){scamper(n,x,z,dt,false);return}
  // Pelin nopeus voi puuttua liikkuvalta eläimeltä: mittaa se kuljetusta matkasta.
  let speed=p.speed/20,dx=p.dx,dy=p.dy;
  if(dt>0){const a=x-(n.px??x),b=z-(n.pz??z),l=Math.hypot(a,b);n.v=l<2?(n.v||0)+(l/dt-(n.v||0))*Math.min(1,dt*10):0;if(!speed&&n.v>.15&&modelId!=='birds'){speed=n.v;if(l>1e-4){dx=a;dy=b}}n.px=x;n.pz=z}
  obj.position.set(x,(p.alt??0)-(rig.feet||0),z);
  const heading=Math.atan2(dx,dy),d=heading-obj.rotation.y;
  if(rig.turn)rig.turn(heading);else obj.rotation.y=n.known?obj.rotation.y+Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-12*dt)):heading;
  n.known=true;rig.step(dt,speed,p.curled?'curl':p.animation);
 }
 function drop(key,n){
  n.rig.dispose();n.obj.removeFromParent();moving.delete(key);
 }
 function update(state,dt){
  const {frame,world,player}=state,next=frame.environment.season;
  if(previous!==world||revision!==bank.size||season!==next){
   if(next!==season){treeCopies.clear();season=next}
   vegetation(next);sync(world);previous=world;revision=bank.size;
  }
  for(const [m,v] of glow)m.emissiveIntensity=v*(.07+.93*frame.environment.night);
  for(const n of moving.values())n.seen=false;
  for(const p of staticAnimals)actor(p,player,dt);
  for(const p of frame.animals)actor(p,player,dt);
  for(const p of frame.vehicles)actor(p,player,dt);
  if(owl&&frame.environment.night>.35&&!frame.animals.some(p=>p.modelId==='owl'))
   actor({...owl,id:'owl',modelId:'owl',speed:0,dx:0,dy:1,alt:2.6},player,dt);
  for(const p of nearby(state).values())if(pickups.includes(p.modelId))actor({...p,dx:0,dy:1},player,dt);
  for(const [key,n] of moving)if(!n.seen){
   if(n.goal&&(n.goal[0]-player.x)**2+(n.goal[1]-player.z)**2<26*26&&(n.idle=(n.idle||0)+dt)<9)scamper(n,0,0,dt,true);
   else drop(key,n);
  }else n.idle=0;
 }
 function dispose(){
  for(const [key,n] of moving)drop(key,n);
  fixed.clear();treeCopies.clear();glow.clear();
 }
 return {update,dispose};
}
