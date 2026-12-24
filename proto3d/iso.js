import * as T from './lib/three.module.js';

// world.js: u = x - y, v = (x + y) / 2. Yksi metri on 20 pelipikseliä.
export const ISO_YAW=Math.PI/4;
const axis=new T.Vector3(Math.sqrt(3/8),.5,Math.sqrt(3/8));
const canopy=26; // Harjun päällä seisova tornikin jää tämän alle.
export function isoCamera(){
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,120);
 let distance=56,depth=0;
 function frame(height){
  // Three zoomaa kuva-alan keskeltä. Pidä jalan kosketuspiste silti 54 prosentissa.
  const shift=.04*height/camera.zoom;
  camera.top=height/2+shift;camera.bottom=-height/2+shift;
  // Laajalla näytöllä myös lähimmän reunan latvat jäävät kameran eteen.
  depth=.54*height*Math.sqrt(3)/camera.zoom;
  distance=Math.max(56,depth+2*canopy+2);
  camera.far=distance+depth+4;
  camera.updateProjectionMatrix();
 }
 function resize(w,h,mobile){
  const scale=mobile?(w>=h?h/(520/1.25):w/(800/1.6)):w>=1000?1.1:Math.min(w/800,h/520);
  const height=h/(20*Math.SQRT2*scale),width=height*w/h;
  camera.left=-width/2;camera.right=width/2;
  frame(height);
 }
 function follow(target,zoom){
  if(camera.zoom!==zoom){
   camera.zoom=zoom;
   frame(camera.top-camera.bottom);
  }
  // Harjulta katsottaessa alempi maa jää kauemmas: kaukoraja siirtyy korkeuden mukana.
  const far=distance+depth+4+2*Math.max(0,target.y+1);
  if(Math.abs(camera.far-far)>.5){camera.far=far;camera.updateProjectionMatrix()}
  camera.position.copy(target).addScaledVector(axis,distance);
  camera.lookAt(target);camera.updateMatrixWorld();
 }
 function fog(mist,high){
  const scale=Math.max(1,depth/23);
  mist.near=distance+6*scale;
  mist.far=distance+(high?35:26)*scale;
 }
 return {camera,resize,follow,fog};
}

// Sovita valon kuva-ala ruudun kulmiin maassa ja latvojen tasolla.
// Valon suunnassa tarvitaan tilaa myös kuvan ulkopuolelta tuleville varjoille.
export function shadowFit(){
 const bounds=new T.Box3(),point=new T.Vector3(),back=new T.Vector3();
 const basis=new T.Matrix4(),inverse=new T.Matrix4(),zero=new T.Vector3();
 const center=new T.Vector3(),dir=new T.Vector3();
 return (camera,sun)=>{
  const shadow=sun.shadow,c=shadow.camera;
  if(!camera.isOrthographicCamera){
   Object.assign(c,{left:-13,right:13,top:13,bottom:-13,near:.1,far:65});
   shadow.bias=-.00035;
  }else{
   dir.subVectors(sun.position,sun.target.position).normalize();
   basis.lookAt(dir,zero,c.up);
   inverse.copy(basis).transpose();
   back.setFromMatrixColumn(camera.matrixWorld,2);
   bounds.makeEmpty();
   for(const x of [-1,1])for(const y of [-1,1])for(const h of [0,canopy]){
    point.set(x,y,0).unproject(camera);
    point.addScaledVector(back,(h-point.y)/back.y).applyMatrix4(inverse);
    bounds.expandByPoint(point);
   }
   bounds.getCenter(center);
   const w=Math.ceil(bounds.max.x-center.x)+1,h=Math.ceil(bounds.max.y-center.y)+1;
   // Kohdista ruudukko maailman koordinaatteihin, jotta kävely ei värisytä varjoja.
   const dx=2*w/shadow.mapSize.x,dy=2*h/shadow.mapSize.y;
   center.x=Math.round(center.x/dx)*dx;
   center.y=Math.round(center.y/dy)*dy;
   sun.target.position.copy(center).applyMatrix4(basis);
   const reach=bounds.max.z-center.z+canopy/dir.y+2;
   sun.position.copy(sun.target.position).addScaledVector(dir,reach);
   Object.assign(c,{left:-w,right:w,top:h,bottom:-h,near:.1,far:reach+center.z-bounds.min.z+2});
   shadow.bias=-.022/(c.far-c.near);
  }
  c.updateProjectionMatrix();
 };
}

// Avaa näköaukko vain pelaajan eteen osuvaan seinään tai kiveen.
export function cutaway(scene,actor){
 const center={value:new T.Vector3()},radius={value:0},pos=new T.Vector3();
 const materials=new Map();
 function prepare(mesh){
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material.transparent)return;
  const source=mesh.material;
  if(!materials.has(source)){
   const mat=source.clone();
   mat.onBeforeCompile=shader=>{
    shader.uniforms.avatar=center;shader.uniforms.radius=radius;
    shader.fragmentShader='uniform vec3 avatar; uniform float radius;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(radius>0. && gl_FragCoord.z<avatar.z){
      float d=distance(gl_FragCoord.xy,avatar.xy)/radius;
      if(d<1. && (d<.76 || fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))>(d-.76)*4.))discard;
     }`);
   };
   materials.set(source,mat);
  }
  mesh.material=materials.get(source);
 }
 function include(group){group.traverse(prepare)}
 include(scene);
 function update(camera,canvas){
  if(!camera.isOrthographicCamera){radius.value=0;return}
  pos.copy(actor.position);pos.y+=.88;pos.project(camera);
  center.value.set((pos.x+1)*canvas.width/2,(pos.y+1)*canvas.height/2,(pos.z+1)/2);
  radius.value=1.44*canvas.height*camera.zoom/(camera.top-camera.bottom);
 }
 return {update,include};
}
