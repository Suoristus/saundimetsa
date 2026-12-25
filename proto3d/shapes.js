import * as T from './lib/three.module.js';

export function seeded(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export const matte=new T.MeshLambertMaterial({vertexColors:true});
const primitives={
 blade:new T.ConeGeometry(1,1,4,1,true),
 branch:new T.CylinderGeometry(.76,1,1,5,1,true),
 box:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(1),leaf:new T.IcosahedronGeometry(1),
 cone:new T.ConeGeometry(1,1,7),log:new T.CylinderGeometry(1,1,1,8),
 disc:new T.CylinderGeometry(1,1,1,20),round:new T.DodecahedronGeometry(1,1)
};
for(const [k,g] of Object.entries(primitives))if(g.index)primitives[k]=g.toNonIndexed();

// Kootaan eriväriset osat yhteen geometriaan.
export function kit(){
 const pos=[],rgb=[],v=new T.Vector3(),m=new T.Matrix4(),c=new T.Color(),up=new T.Vector3(0,1,0);
 function part(type,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const q=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  m.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
  const attr=primitives[type].attributes.position;
  c.set(color);
  for(let i=0;i<attr.count;i++){
   v.fromBufferAttribute(attr,i).applyMatrix4(m);
   pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
  }
 }
 function beam(color,x,y,z,X,Y,Z,r,type='log'){
  const dir=new T.Vector3(X-x,Y-y,Z-z);
  part(type,color,(x+X)/2,(y+Y)/2,(z+Z)/2,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
 }
 function geo(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  return g;
 }
 function add(parent,x=0,y=0,z=0,mat=matte){
  const a=new T.Mesh(geo(),mat);
  a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;parent.add(a);
  return a;
 }
 return {part,beam,geo,add,box:(...a)=>part('box',...a)};
}
