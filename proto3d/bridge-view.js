import {isoCamera} from './iso.js';
import {posePlayer} from './bridge.js';
import {dressHero} from './hero.js';
import {villageView} from './view.js';
import {matte,kit} from './shapes.js';
import {stormCells} from './land.js';
import {guideArrow,guideMeters} from './opasnuoli.js';
import {haze,weather} from './saa.js';
import {fireworks} from './ilotulitus.js';

// Näytteenotto pelin piirrosta, ei omaa ruutuajastinta. Yksi mittausikkuna kerrallaan.
export function frameMeter(duration=5000){
 let start,previous,intervals=[];
 return now=>{
  if(now==null||previous==null||now<previous){
   start=previous=now;intervals=[];return null;
  }
  intervals.push(now-previous);previous=now;
  const elapsed=now-start;
  if(elapsed<duration)return null;
  intervals.sort((a,b)=>a-b);
  const frames=intervals.length;
  const sample={frames,elapsed,fps:1000*frames/elapsed,p95:intervals[Math.ceil(.95*frames)-1],max:intervals.at(-1)};
  start=now;intervals=[];
  return sample;
 };
}

// Yhden kylän ulkonäkymä. Aika sekunteina vaikuttaa vain hahmoon, veteen ja kameraan.
// Sama näkymä hoitaa vuodenkierron. Uusi tallennus vaihtaa näkymän.
export function bridgeView(world,renderer,residents,addModels){
 const view=villageView(world),iso=isoCamera();
 const {scene,hero,sun}=view,player=hero.actor.position,target=player.clone(),guide=guideArrow(scene,{ground:()=>player.y}),air=weather(scene,iso.camera),rockets=fireworks(scene);
 const initialStorm=stormCells(world);
 const borrowed=new Set();
 function borrow(model){
  // Mallipohja omistaa geometriat ja kuvat. Näkymä omistaa leikkaavat materiaalit.
  model.traverse(o=>{
   if(!o.isMesh)return;
   borrowed.add(o.geometry);borrowed.add(o.material);
   if(o.material.map)borrowed.add(o.material.map);
  });
 }
 function building(id,model){
  if(disposed||!model||!world.PLACES.some(p=>p.id===id))return;
  borrow(model);
  return view.town.setBuilding(id,model,view.reveal.include);
 }
 let previous,checked,compatible=true,disposed=false,fallen,focus=0;const spot=target.clone(),aim=target.clone();let spotZoom=1; // K85: minipelin kuvakulma
 const extra=addModels?.(view,building,borrow);
 function syncMap(next){
  if(world.trees!==next.trees||world.WO_GW!==next.WO_GW||world.WO_GH!==next.WO_GH)return false;
  const storm=stormCells(next);
  if(!world.WO_G.every((v,i)=>v===next.WO_G[i]||
   (initialStorm.has(i)&&[0,1].includes(next.WO_G[i]))||
   (storm.has(i)&&[0,1].includes(v))))return false;
  if(storm.size){
   if(!fallen){
    const trunk=kit();
    trunk.beam(0xe4dec7,0,.22,-.5,0,.22,.5,.21);
    for(let i=-3;i<=3;i++)trunk.box(0x453731,.16,.29,i*.128,.09,.08,.026);
    for(const s of [-1,1])trunk.beam(0xc38442,0,.22,s*.5,0,.22,s*.504,.165);
    trunk.beam(0xbdb7a5,0,.27,.12,.26,.56,.2,.08);
    fallen=trunk.add(scene);fallen.name='myrsky';
   }
   const first=Math.min(...storm);
   fallen.scale.z=storm.size;
   fallen.position.set(first%next.WO_GW+.5,0,Math.floor(first/next.WO_GW)+storm.size/2);
  }
  if(fallen)fallen.visible=storm.size>0;
  view.town.syncEvents(next.props,view.reveal);
  return true;
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  residents?.dispose();hero.dispose?.();
  extra?.dispose();rockets.dispose();
  // Sprite-geometria ja matte ovat yhteisiä.
  const resources=new Set();
  scene.traverse(o=>{
   if(o.isInstancedMesh)resources.add(o);
   if(o.isMesh)resources.add(o.geometry);
   if(o.material&&o.material!==matte){
    resources.add(o.material);
    if(o.material.map)resources.add(o.material.map);
   }
  });
  for(const item of resources)if(!borrowed.has(item))item.dispose();
  borrowed.clear();
  sun.shadow.dispose();
  scene.clear();
 }
 function draw(state,time,zoom=1){
  if(disposed)return false;
  const {world:next,frame:{environment}}=state;
  if(checked!==next){
   checked=next;
   compatible=syncMap(next);
  }
  if(!compatible)return false;
  const dt=previous===undefined?0:Math.min(.05,Math.max(0,time-previous));
  extra?.update(state,dt);
  if(state.look)dressHero(state.look);
  posePlayer(hero,state,time,dt);
  if(previous===undefined||time-previous>.25||target.distanceToSquared(player)>9)target.copy(player);
  else target.lerp(player,1-Math.exp(-14*dt));
  previous=time;
  const high=renderer.shadowMap.enabled;
  sun.castShadow=high;
  // Minipelin aikana kamera siirtyy pehmeästi pelipaikalle ja takaisin.
  const shot=state.frame.game?.camera;if(shot){spot.set(shot.x/20,0,shot.y/20);spotZoom=shot.z}
  focus=Math.min(1,Math.max(0,focus+(shot?dt:-dt)*1.7));
  const k=focus*focus*(3-2*focus);iso.follow(k?aim.copy(target).lerp(spot,k):target,k?zoom+(spotZoom*(phone?1.15:1)-zoom)*k:zoom);
  const mood=air.update(environment,time,dt,{high,height:renderer.domElement.height,day:1-environment.night});
  iso.fog(scene.fog,high);haze(mood,scene.fog);
  rockets.update(environment.fireworks||[],{camera:iso.camera,height:renderer.domElement.height,high,fx:!environment.reduceFx,ground:player.y});
  view.land.climate(environment.season,next.iceWalkable);
  guide.update({x:player.x,z:player.z,guide:guideMeters(state.frame.guide),dt,zoom,fx:!environment.reduceFx,camera:iso.camera});
  residents?.update(scene,iso.camera,state,dt);
  view.update(time,environment.dayTime*24,k?aim:target,high,iso.camera,renderer.domElement,1-environment.night,mood);
  renderer.render(scene,iso.camera);
  return true;
 }
 let phone=false;const resize=(w,h,mobile)=>{phone=mobile;iso.resize(w,h,mobile)};
 return {draw,dispose,building,resize,scene,hero,sun,camera:iso.camera,stops:view.town.stops};
}
