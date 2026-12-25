import * as T from './lib/three.module.js';

// Talon malli on metreissä. Se käännetään tontin suuntaan ja ovi sovitetaan pelin ovipisteeseen (plots.js).
export function fitBuilding(source,place){
 const {doorX,doorY,plot}=place;
 if(!plot||![doorX,doorY].every(Number.isFinite))throw Error('Sisäänkäynnin koordinaatit puuttuvat');
 const node=source.getObjectByName('door_main');
 if(!node)throw Error('door_main puuttuu');
 source.updateMatrixWorld(true);
 const door=node.getWorldPosition(new T.Vector3()),box=new T.Box3().setFromObject(source,true);
 if(Math.abs(door.y)>.02||Math.abs(box.min.y)>.02)throw Error('Ovi tai perustukset irti maasta');
 const root=new T.Group();
 root.rotation.y=plot.turn*Math.PI/2;
 root.position.set(doorX/20,0,doorY/20).sub(door.applyQuaternion(root.quaternion));
 root.add(source.clone(true));root.updateMatrixWorld(true);
 return {root,bounds:new T.Box3().setFromObject(root,true)};
}
