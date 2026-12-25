import * as T from './lib/three.module.js';

// Kyläläiset: pelin paikat, liike ja eleet metsänväen hahmoille (folk-cast.js: enlist).
export function residents(api,models,makePin){
 const active=new Map(),point=new T.Vector3(),from=new T.Vector3(),Y=new T.Vector3(0,1,0),cord=new T.CylinderGeometry(.012,.012,1,4),rope=new T.MeshLambertMaterial({color:0xff5fa8});
 function drop(id,n){
  n.pet?.dispose();n.leash?.removeFromParent();n.pin?.remove();n.rig?.dispose();active.delete(id);
 }
 let season;
 function dispose(){for(const [id,n] of active)drop(id,n)}
 // Koiranulkoiluttajan koira kulkee hihnassa vähän edellä ja haistelee pysähdyksillä.
 function walkDog(scene,n,x,z,dt,speed,y){
  const a=n.rig.root.rotation.y,tx=x+Math.sin(a)*1.25+Math.cos(a)*.35,tz=z+Math.cos(a)*1.25-Math.sin(a)*.35;
  if(!n.pet){n.pet=models.get('dog')(null,{id:'koira'});n.pet.root.position.set(tx,y,tz);n.pet.root.rotation.y=a;n.leash=new T.Mesh(cord,rope);scene.add(n.pet.root,n.leash)}
  const o=n.pet.root,dx=tx-o.position.x,dz=tz-o.position.z,d=Math.hypot(dx,dz),k=1-Math.exp(-5*dt),v=dt>0?d*k/dt:0;
  o.position.set(o.position.x+dx*k,y,o.position.z+dz*k);if(d>.05){const t=Math.atan2(dx,dz)-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(t),Math.cos(t))*(1-Math.exp(-7*dt))}
  n.pet.step(dt,speed||v>.35?Math.max(v,speed):0);
  n.rig.bone.handL.getWorldPosition(from);n.pet.bone.neck.getWorldPosition(point);n.leash.position.copy(from).add(point).multiplyScalar(.5);n.leash.scale.set(1,from.distanceTo(point),1);n.leash.quaternion.setFromUnitVectors(Y,point.sub(from).normalize());
 }
 function update(scene,camera,{world,frame},dt){
  if(season!==frame.environment.season){dispose();season=frame.environment.season}
  for(const n of active.values())n.seen=false;
  for(const npc of frame.npcs){
   const {id,talk}=npc,x=npc.x/20,z=npc.y/20;
   const {modelId}=npc;
   const ground=world.WO_G[Math.floor(z)*world.WO_GW+Math.floor(x)]===6?.106:npc.raise||0;
   point.set(x,ground+.85,z).project(camera);
   if(Math.abs(point.x)>1.24||Math.abs(point.y)>1.4||Math.abs(point.z)>1)continue;
   let n=active.get(id);
   // Ohikulkijan laji selviää vasta, kun hän lähtee liikkeelle.
   const gait=id==='walker'?npc.speed||n?.gait||0:0;
   if(n&&(modelId!==n.type||talk!==n.talk||gait!==n.gait)){drop(id,n);n=null}
   if(!n){
    n={type:modelId,talk,gait,age:0,pin:talk?makePin(npc):null};
    active.set(id,n);
   }
   n.seen=true;
   if(!n.rig&&models.has(modelId)){
    const look=api.getNpcAppearance(id);
    n.rig=models.get(modelId)(look?.colors,{id,look,season,speed:gait});
    n.rig.root.rotation.y=Math.atan2(npc.dx,npc.dy);
    scene.add(n.rig.root);
   }
   const rig=n.rig;
   if(rig){
    const root=rig.root;
    root.position.set(x,ground-rig.feet,z);
    const close=frame.interaction?.type==='npc'&&frame.interaction.id===id;n.near=close?(n.near||0)+dt:0;
    // K85: juttukumppani katsoo pelaajaa, minipelissä suunta tulee peliltä.
    if((close||npc.talking)&&!npc.speed&&!frame.game&&frame.player){const a=Math.atan2(frame.player.x/20-x,frame.player.y/20-z)-root.rotation.y;root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-9*dt))}
    else{const delta=Math.atan2(npc.dx,npc.dy)-root.rotation.y;root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-14*dt))}
    // Lähelle tullessa tervehditään, dialogin aikana puhutaan. Fanit tanssivat. Muuten tehdään sitä, mitä päivän kulku sanoo (npc.gesture).
    const gesture=!rig.lift||frame.reduceFx&&!frame.game?null:npc.talking||close&&frame.inputBlocked?'talk':close&&n.near<1.6?'wave':npc.gesture||(String(id).startsWith("fan_")?'dance':null);
    rig.step(dt,npc.speed/20,gesture,(String(id).charCodeAt(String(id).length-1)%7)/7,npc.id===frame.game?.npc&&frame.game.beat!=null?frame.game.beat:undefined);
    if(gait===50&&models.has('dog'))walkDog(scene,n,x,z,dt,npc.speed/20,ground);
   }
   if(n.pin){
    point.set(x,ground+(rig?.height??1.1)+.14,z).project(camera);
    // Kupla pysyy näkyvissä myös pelaajan vieressä. Puhe (say) näkyy samassa kuplassa.
    n.pin.say?.(npc.say||null);
    if(frame.inputBlocked||Math.abs(point.z)>1)n.pin.hidden=true;
    else n.pin.place(point,frame.interaction?.type==='npc'&&frame.interaction.id===id);
   }
  }
  for(const [id,n] of active)if(!n.seen)drop(id,n);
 }
 return {dispose,update,rig:id=>active.get(id)?.rig};
}
