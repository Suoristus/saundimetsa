// SM3D v1. Vain näkymä muuntaa pikselit metreiksi. Reitit ja aika jäävät pelille.
export function villageData(data,previous){
 if(data.cellSize!==20||data.grid.length!==data.gridWidth*data.gridHeight)throw Error('Kylän ruudukko ei täsmää');
 const stone=data.landmarks.find(p=>p.id==='kummakivi');
 if(!stone)throw Error('Kummakiven sijainti puuttuu');
 // K72:n puusto ei vaihdu saman maailman sisällä. Uusi tallennus tyhjentää välimuistin.
 const trees=previous?.id===data.id?previous.trees:data.trees.map(({id,x,y,species,variant,scale,landmark})=>
  ({id,x,y,species,variant,scale,landmark}));
 return {
  id:data.id,revision:data.revision,cellPx:data.cellSize,
  WO_GW:data.gridWidth,WO_GH:data.gridHeight,WO_G:data.grid,
  WO_PATHS:data.paths.map(p=>[p.width,...p.points]),
  WO_LAKE:data.water.lakes.map(l=>[l.x,l.y,l.rx,l.ry]),
  WO_BROOK:data.water.brooks.find(p=>p.id==='brook')?.points||[],
  WO_K67S:{x:stone.x,y:stone.y,a:stone.radius},
  PLACES:data.buildings.map(b=>({...b,nimi:b.name})),trees,
  WO_POI:data.pointsOfInterest,props:data.props,bridges:data.bridges,
  zones:data.zones,water:data.water,iceWalkable:data.iceWalkable
 };
}

export const HOLE=[36.1,50.4]; // avannon keskikohta (js/world.js: WO_PIMG, 722 ja 1008)
// Askelten vaihe seuraa pelin ilmoittamaa liikettä, ei koepalan omaa nopeustaulukkoa.
export function posePlayer(hero,{world,player,frame},time,dt){
 const {x,z,speed,heading}=player;
 const tile=world.WO_G[Math.floor(z)*world.WO_GW+Math.floor(x)];
 hero.actor.position.set(x,tile===6 ? .106 : tile===3&&world.iceWalkable ? .027 : 0,z);
 const game=frame?.game; // K85: minipelin liike ja tahti
 if(game?.id==='dive')hero.actor.position.set(HOLE[0],-1.02+.05*Math.sin(time*2.2),HOLE[1]);
 hero.animate(time,dt,speed,heading,false,game?.gesture||null,game?.beat??undefined);
}

// K72 poimii kävellessä. Esteen sisään jäävää pulloa ei voi valita reitin päätepisteeksi.
const pickupSpots=new WeakMap();
function pickupSpot(world,p){
 let cache=pickupSpots.get(world);
 if(!cache){cache=new Map();pickupSpots.set(world,cache)}
 const key=p.id+'/'+p.x+'/'+p.y;
 if(cache.has(key))return cache.get(key);
 const open=(x,y)=>{
  const t=world.WO_G[Math.floor(y/20)*world.WO_GW+Math.floor(x/20)];
  return t!==2&&t!==5&&(t!==3||world.iceWalkable);
 };
 // Sama kuuden pikselin törmäysraja kuin woFree. Reitin ratkaisee edelleen SM3D.goTo.
 const offsets=[0,-4,4,-8,8,-11,11];
 for(const dy of offsets)for(const dx of offsets){
  const x=p.x+dx,y=p.y+dy;
  if(x<8||y<8||x>world.WO_GW*20-8||y>world.WO_GH*20-8)continue;
  if(open(x-6,y-6)&&open(x+6,y-6)&&open(x-6,y+6)&&open(x+6,y+6)){
   const spot={...p,walkX:x,walkY:y};cache.set(key,spot);return spot;
  }
 }
 cache.set(key,null);return null;
}

// Käytä vain pelin tämänhetkisiä kohteita. Älä lisää salaisuuksia edes valikkoon.
export function nearby({frame,world}){
 const result=new Map();
 function include(p,kind){
  const x=p.x-frame.player.x,y=p.y-frame.player.y;
  if(x*x+y*y>280*280)return;
  const target=kind==='item'?pickupSpot(world,p):p;
  if(target)result.set(kind+'/'+p.id,target);
 }
 for(const p of world.WO_POI)if(p.secret===false&&!p.done)include(p,'poi');
 for(const p of frame.pickups)include(p,'item');
 return result;
}

export function approach(link,targets,key){
 const p=targets.get(key);
 if(!p)return false;
 return key.startsWith('poi/')?link.interact('poi',p.id):link.walkTo(p.walkX/20,p.walkY/20);
}

// Kiinnitä vasta valmiiseen näkymään. draw on synkroninen eikä käynnistä pelisilmukkaa.
export function attachWorld(api,{draw,show,release}){
 if(api.version!==1)throw Error('Tuntematon SM3D-versio');
 let world,look,dirty=true,visible=false,closed=false;
 const off=[];
 function hide(){
  if(visible){visible=false;api.setMoveInput(0,0)}
  show(false);
  return false;
 }
 function clearWorld(){
  world=look=null;dirty=true;
  hide();
  release?.();
 }
 function detach(){
  if(closed)return;
  closed=true;
  api.setRenderer(null);
  for(const stop of off)stop();
  clearWorld();
 }
 function render(){
  try{
   if(closed||api.getCurrentScene()!=='world')return hide();
   const frame=api.getFrameState(),p=frame.player;
   if(!p||frame.scene!=='world')return hide();
   if(dirty){
    world=villageData(api.getWorldData(),world);
    dirty=false;
   }
   look??=api.getPlayerAppearance();
   const player={x:p.x/20,z:p.y/20,speed:p.speed/20,heading:Math.atan2(p.dx,p.dy)};
   if(draw({world,frame,player,look})!==true)return hide();
   show(true);visible=true;
   return true;
  }catch(error){
   detach();
   throw error;
  }
 }
 function ready(){return visible&&!closed&&!api.isInputBlocked()}
 try{
  show(false);
  off.push(api.subscribe('worldChanged',()=>{dirty=true}));
  off.push(api.subscribe('saveLoaded',clearWorld));
  off.push(api.subscribe('appearanceChanged',next=>{look=next}));
  off.push(api.subscribe('sceneChanged',({scene})=>{if(scene!=='world')hide()}));
  api.setRenderer(render);
 }catch(error){detach();throw error}
 return {
  detach,
  move:(x,z)=>ready()&&api.setMoveInput(x,z),
  walkTo:(x,z)=>ready()&&api.goTo(x*20,z*20),
  interact:(type,id)=>ready()&&(type?api.interactWith(type,id):api.interact())
 };
}
