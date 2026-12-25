import * as T from './lib/three.module.js';

// Yksi polunvarsi metsäportin luona ja järven pohjoisranta. Ei uutta pelitilaa.
export function sites(world,keep){
 const {WO_G:g,WO_GW:w}=world;
 const free=[...world.props,...world.WO_POI,...keep];
 const out={brush:[],reed:[],rock:[]},occupied=[];
 const tile=(x,z)=>g[Math.floor(z)*w+Math.floor(x)];
 function scatter(shore,x0,x1,z0,z1){
  let seed=shore?231:577;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<920;i++){
   const x=x0+(x1-x0)*rand(),z=z0+(z1-z0)*rand();
   if(tile(x,z)!==0)continue;
   const kind=shore?((out.reed.length+out.rock.length)%4===0?'rock':'reed'):'brush';
   const radius=kind==='reed'?.68:1.08;
   // Tarkista koko ryhmän ala. Myös silta, pelto, vesi ja polku ovat kiellettyjä.
   let clear=true;
   for(let a=Math.floor(x-radius);a<=x+radius;a++)for(let b=Math.floor(z-radius);b<=z+radius;b++){
    if(tile(a,b)===0)continue;
    const dx=Math.max(0,Math.abs(a+.5-x)-.5),dz=Math.max(0,Math.abs(b+.5-z)-.5);
    if(dx*dx+dz*dz<radius*radius)clear=false;
   }
   if(!clear)continue;
   if(shore&&![0,1,2,3,4,5,6,7].some(k=>tile(x+2.25*Math.sin(k*Math.PI/4),z+2.25*Math.cos(k*Math.PI/4))===3))continue;
   if(!shore&&![-2,2].some(a=>tile(x+a,z)===1||tile(x,z+a)===1||tile(x+a,z)===2))continue;
   if(free.some(p=>(p.x/20-x)**2+(p.y/20-z)**2<4.2))continue;
   if(world.PLACES.some(p=>(p.doorX/20-x)**2+(p.doorY/20-z)**2<20))continue;
   if(occupied.some(p=>(p.x-x)**2+(p.z-z)**2<(shore?3:4)))continue;
   const v={x,z,angle:rand()*Math.PI*2,scale:.76+rand()*.16};
   out[kind].push(v);occupied.push(v);
   if(shore?out.rock.length+out.reed.length>=12:out.brush.length>=20)break;
  }
 }
 scatter(false,71,94,40,55);
 scatter(true,10,37,43,51);
 return out;
}

export function instances(scene,source,kind,points){
 const batch=[];
 if(!points.length)return batch;
 source.updateMatrixWorld(true);
 source.traverse(m=>{
  if(!m.isMesh)return;
  const mesh=new T.InstancedMesh(m.geometry,m.material,points.length);
  mesh.name='grove-'+kind;mesh.receiveShadow=true;
  const transform=new T.Object3D();
  for(const [i,p] of points.entries()){
   transform.position.set(p.x,0,p.z);
   transform.rotation.y=p.angle;
   transform.scale.setScalar(p.scale);
   transform.updateMatrix();
   mesh.setMatrixAt(i,transform.matrix.multiply(m.matrixWorld));
  }
  mesh.computeBoundingSphere();batch.push(mesh);scene.add(mesh);
 });
 return batch;
}

export function decorate(addModels,load,keep,high){
 const types=['brush','reed','rock'];
 return (view,building,borrow)=>{
  let season,quality,done=false,sitesByType;
  const base=addModels(view,building,borrow);
  const groups=[];
  function start(world){
   sitesByType=sites(world,keep);
   for(const id of types)load(id).then(source=>{
    if(done||!source)return;
    borrow(source);
    groups.push({id,n:sitesByType[id].length,batch:instances(view.scene,source,id,sitesByType[id])});
    quality=undefined;
   });
  }
  return {
   update(state,dt){
    if(!sitesByType)start(state.world);
    base.update(state,dt);
    const next=state.frame.environment.season,h=high();
    if(next===season&&quality===h)return;
    season=next;quality=h;
    for(const {id,n,batch} of groups)for(const obj of batch){
     obj.visible=id==='rock'||next!=='winter';
     obj.count=h?n:Math.ceil(n/2);
    }
   },
   dispose(){done=true;base.dispose()}
  };
 };
}
