import * as T from './lib/three.module.js';
import {kit} from './shapes.js';
import {fitBuilding} from './building.js';

// Juhlaviikon kioski. Teltta ja valonauha ovat omia mallejaan (k73.js).
function stall(group,index){
 const k=kit(),wood=0x663e2c,linen=0xffeed2,stripe=[0xe84840,0xffbf36,0x34a7cd][index%3];
 for(const x of [-.87,.87])for(const z of [-.47,.47])k.box(wood,x,1.06,z,.08,2.12,.08);
 k.box(wood,0,.45,.39,1.87,.84,.38);
 k.box(0xca8950,0,.9,.36,2,.1,.59);
 for(let i=-3;i<=3;i++){
  const c=i%2?stripe:linen;
  k.box(c,i*.3,2.16,0,.3,.085,1.42,.12);
  k.box(c,i*.3,1.97,.69,.3,.22,.06);
  k.part('stone',i%2?0xef7c24:0xa8cc55,i*.22,1.04,.34,.11,.12,.11);
 }
 k.add(group);
}

export function village(scene,d){
 const stops=[],houses=new Map(),lamps=[],pools=[];
 for(const o of d.PLACES){
  // Löytämättömän paikan tontilla on kivijalka ja viitta. Talo tulee tilalle, kun paikka löytyy.
  const {plot}=o,x=plot.pier?plot.pier[2]+.4:(plot.left+plot.right)/2,z=plot.pier?o.doorY/20:(plot.top+plot.bottom)/2,k=kit();
  if(!plot.pier)k.box(0x817772,0,.16,0,3.98,.32,1.98); // lampi on lampi jo ennen löytämistä
  k.box(0x613830,0,.92,0,.13,1.5,.12);
  k.box(0xe4b267,0,1.45,0,1.26,.33,.13);
  const marker=k.add(scene,x,0,z),stop={...o,x:(plot.left+plot.right)/2,z:(plot.top+plot.bottom)/2,h:1.75};
  marker.name=o.id+'-viitta';stops.push(stop);houses.set(o.id,{marker,stop,place:o,lights:[]});
 }
 function setBuilding(id,model,include){
  const house=houses.get(id),{root,bounds}=fitBuilding(model,house.place),center=bounds.getCenter(new T.Vector3());
  root.name=id+'-glb';
  include(root);
  root.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=m.receiveShadow=true;
   const mat=m.material;
   if(mat.emissive&&mat.emissive.getHex()!==0)house.lights.push([mat,mat.emissiveIntensity]);
  });
  scene.add(root);house.marker.visible=false;
  Object.assign(house.stop,{x:center.x,z:center.z,h:bounds.max.y+.1});
  return root;
 }
 const stone=d.WO_K67S;
 stops.push({id:'stone',nimi:'Kummakivi',x:stone.x/20,z:stone.y/20,h:5.25});
 // Pihavalojen hehku ja valopilkku. Itse lyhty on malli (k73.js).
 const glow=document.createElement('canvas');glow.width=glow.height=64;
 const g=glow.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);
 f.addColorStop(0,'#ffb553');f.addColorStop(.4,'#ffae5377');f.addColorStop(1,'#ff9b4200');
 g.fillStyle=f;g.fillRect(0,0,64,64);
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(glow),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const pool=new T.MeshBasicMaterial({map:halo.map,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(const p of d.props){
  if(p.modelId!=='lamp')continue;
  const x=p.x/20,z=p.y/20,sprite=new T.Sprite(halo);sprite.scale.setScalar(2.4);sprite.position.set(x,2.58,z);scene.add(sprite);
  const spot=new T.Mesh(new T.PlaneGeometry(5.9,5.9),pool);spot.rotation.x=-Math.PI/2;spot.position.set(x,.04,z);scene.add(spot);
  lamps.push(sprite);pools.push(spot);
 }
 // Sillan lista sisältää vain juuri nyt aktiiviset kohteet. Uudelleenkäytä
 // kausimallit palatessa ja vapauta ne muun näkymän mukana.
 const events=new Map();
 function syncEvents(props,reveal){
  for(const group of events.values())group.visible=false;
  let stalls=0;
  for(const p of props){
   if(p.variant!=='stall')continue;
   let group=events.get(p.id);
   if(!group){
    group=new T.Group();group.name=p.id;
    stall(group,stalls);
    reveal.include(group);
    scene.add(group);events.set(p.id,group);
   }
   group.position.set(p.x/20,0,p.y/20);
   group.visible=true;
   stalls++;
  }
 }
 return {stops,setBuilding,syncEvents,light(day){
  for(const house of houses.values())for(const [mat,intensity] of house.lights)mat.emissiveIntensity=intensity*(1-.96*day);
  halo.opacity=1-day;pool.opacity=.67*(1-day);
  for(const a of [...lamps,...pools])a.visible=day<.97;
 }};
}
