// K85: Pahlavin kirkkovahti 3D:nä. Säännöt ovat pelissä (js/henki.js: HK_PV, hkPvView), tämä piirtää näkökeilan maahan.
// Keila on viuhka, jonka säteet päättyvät seinään tai puuhun, joten maassa näkyy juuri se, minkä vahti näkee.
import * as T from './lib/three.module.js';

const TINT={look:0xffd23a,see:0xff3b34,friend:0x5dff8c,spent:0x9ab4ff},RING=[.05,.90,.945,1],EDGE=[.62,.24,.80,.80];
export function watcher(view){
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),c=new T.Color(),want=new T.Color();
 let mesh=null,n=0;
 function build(count){
  mesh?.geometry.dispose();mesh?.removeFromParent();n=count;const g=new T.BufferGeometry(),ix=[],W=RING.length;
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*W*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*W*4),4));
  for(let i=0;i<n-1;i++)for(let r=0;r<W-1;r++){const a=i*W+r,b=a+W;ix.push(a,a+1,b,b,a+1,b+1)}
  g.setIndex(ix);mesh=new T.Mesh(g,mat);mesh.name='vahti';mesh.frustumCulled=false;mesh.renderOrder=2;view.scene.add(mesh);
 }
 function update({frame},dt){
  const npc=frame.npcs.find(q=>q.view),v=npc?.view;
  if(!v||v.rays.length<2){if(mesh)mesh.visible=false;return}
  if(!mesh||n!==v.rays.length)build(v.rays.length);
  if(!mesh.visible)c.setHex(TINT[v.state]);mesh.visible=true;c.lerp(want.setHex(TINT[v.state]),1-Math.exp(-9*dt));
  const p=mesh.geometry.attributes.position,k=mesh.geometry.attributes.color,W=RING.length,dim=v.state==='spent'?.45:v.state==='see'?1.15:1;
  for(let i=0;i<n;i++){const a=v.angle-v.half+2*v.half*i/(n-1),l=v.rays[i]/20,rim=i===0||i===n-1?1.35:1;
   for(let r=0;r<W;r++){const j=i*W+r;p.setXYZ(j,npc.x/20+Math.cos(a)*l*RING[r],.07,npc.y/20+Math.sin(a)*l*RING[r]);k.setXYZW(j,c.r,c.g,c.b,Math.min(1,EDGE[r]*dim*rim*(r>1&&v.rays[i]<v.range-4?.55:1)))}}
  p.needsUpdate=k.needsUpdate=true;
 }
 return {update,dispose(){mesh?.geometry.dispose();mesh?.removeFromParent();mat.dispose()}};
}
// Vahdin kuva pelaajasta: sama 3D-maailma puhelimen korkeudelta. Palauttaa JPEG-osoitteen dialogiin tai tyhjän.
export function snapshot(renderer,view,hide,{from,to,side=0}){
 const w=Math.min(420,renderer.domElement.width,Math.floor(renderer.domElement.height*1.4)),h=Math.round(w/1.4),{scene,hero}=view,cam=new T.PerspectiveCamera(44,w/h,.1,90),P=new T.Vector3(to[0]/20,0,to[1]/20),el=renderer.domElement,gone=[],mist=scene.fog,near=mist?.near,far=mist?.far,bg=scene.background.clone(),turn=hero.actor.rotation.y;
 // Kulma: vahdin suunnasta, mutta niin että kirkko jää taustalle.
 let a=Math.atan2(from[0]-to[0],from[1]-to[1]);a=Math.max(-.62,Math.min(.62,a));
 cam.position.set(P.x+Math.sin(a)*4.3,1.55,P.z+Math.cos(a)*4.3);cam.up.set(.055,1,0).normalize();cam.lookAt(P.x+side,1.62,P.z);
 for(const o of[scene.getObjectByName('vahti'),...hide])if(o?.visible){o.visible=false;gone.push(o)}
 const scissor=renderer.getScissorTest(),ratio=renderer.getPixelRatio();let url='';
 try{
  if(mist){mist.near=16;mist.far=70}hero.actor.rotation.y=a+.45;hero.actor.updateMatrixWorld(true);
  renderer.setScissorTest(true);renderer.setScissor(0,0,w/ratio,h/ratio);renderer.setViewport(0,0,w/ratio,h/ratio);renderer.render(scene,cam);
  const pic=document.createElement('canvas');pic.width=w;pic.height=h;pic.getContext('2d').drawImage(el,0,el.height-h,w,h,0,0,w,h);url=pic.toDataURL('image/jpeg',.86);
 }finally{
  for(const o of gone)o.visible=true;if(mist){mist.near=near;mist.far=far}scene.background.copy(bg);hero.actor.rotation.y=turn;
  renderer.setScissorTest(scissor);renderer.setViewport(0,0,el.width/ratio,el.height/ratio);
 }
 return url;
}
