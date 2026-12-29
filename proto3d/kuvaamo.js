// Kuvaamo: hahmojen muotokuvat dialogeihin. Sama valo valmiille kuville (tools/kuvaamo.mjs) ja pelaajan omalle hahmolle (creator.js).
import * as T from './lib/three.module.js';
import {folk,forget,closeUp} from './folk.js';
import {shared} from './astra-kit.js';

const PI=Math.PI;
// Lämmin päävalo edestä, viileä täyte sivulta ja kaksi värillistä reunavaloa takaa kuin keikkalavalta.
export function lights(scene){
 const add=(l,x,y,z)=>{l.position.set(x,y,z);scene.add(l);return l};
 scene.add(new T.HemisphereLight(0xfff4ff,0xe8a890,1.95));
 add(new T.DirectionalLight(0xffe6c0,2.1),1.8,2.6,4.6);add(new T.DirectionalLight(0x9fd0ff,.8),-3.5,1.2,3);
 add(new T.DirectionalLight(0xff7ae0,3.2),-2.6,2.8,-3);add(new T.DirectionalLight(0x6affc0,2.1),3.2,2,-3);
 return scene;
}
const FRAMES=[[0,''],[1,''],[0,'A'],[0,'E'],[0,'O']]; // lepo, silmät kiinni ja kolme puheasentoa
// Kuvan varjostimet taustalla ennen ensimmäistä kuvaa: käännös veisi muuten yli sekunnin dialogin avautuessa (K115).
export async function ready(renderer){
 const rig=folk(bare({})),scene=lights(new T.Scene()),cam=new T.PerspectiveCamera(20,1,.1,40);scene.add(rig.root);renderer.setClearColor(0,0);
 try{renderer.compile(scene,cam);for(let i=0;i<120&&!renderer.info.programs.every(p=>p.isReady());i++)await new Promise(r=>setTimeout(r,25));renderer.setPixelRatio(1);renderer.setSize(SHEET.size*2,SHEET.size*2,false);renderer.render(scene,cam)}finally{rig.dispose()}
}
// Arkki: vasemmalla kasvot, oikealla päällekkäin paikat: silmät kiinni ja suut A, E ja O. Samat luvut ovat js/kasvot.js:n tyyleissä.
export const SHEET={size:192,width:288,eyes:[58,60,96,42],mouth:[80,102,58,36]};
const bare=r=>({...r,hold:{},carry:undefined,gear:(r.gear||[]).filter(g=>!['reppu','bag','siivet','häntä','vyölaukku'].includes(Array.isArray(g)?g[0]:g))});
const person=(recipe,once)=>{const rig=closeUp(()=>folk(bare(recipe)));rig.step(0,0,'kuva',0,2);rig.step(.5,0,'kuva',0,2);const m=rig.measures;
 return{root:rig.root,face:rig.face,dispose(){rig.dispose();if(once)closeUp(()=>forget(bare(recipe)))},at:p=>p.set(0,m.cy-m.bones.head[2],m.cz).applyMatrix4(rig.bone.head.matrixWorld),R:m.R*rig.root.scale.x}};
// Eläin: head = pään paikka ja koko. Kuvat ovat samoja, joten eläin ei puhu.
const animal=(rig,[x,y,z,R])=>({root:rig.root,face(){},dispose(){rig.dispose?.()},at:p=>rig.root.localToWorld(p.set(x,y,z)),R});
// renderer on lainassa: koko ja läpinäkyvyys asetetaan tässä. subject = resepti tai {rig, head}.
// once: malli on tiheä ja tarvitaan vain tähän kuvaan, joten se vapautetaan heti.
export function sheet(renderer,subject,{yaw=.26,over=2,once=false}={}){
 const {size,width,eyes,mouth}=SHEET,who=subject.rig?animal(subject.rig,subject.head):person(subject,once),scene=lights(new T.Scene()),cam=new T.PerspectiveCamera(20,1,.1,40),c=document.createElement('canvas'),g=c.getContext('2d');
 c.width=width;c.height=size;scene.add(who.root);who.root.rotation.y=yaw;who.root.updateMatrixWorld(true);
 const p=who.at(new T.Vector3()),R=who.R,d=R*1.70/Math.tan(cam.fov*PI/360);
 p.y-=R*.12;cam.position.set(p.x,p.y+R*.18,p.z+d);cam.lookAt(p);cam.updateMatrixWorld();
 renderer.setPixelRatio(1);renderer.setSize(size*over,size*over,false);renderer.setClearColor(0,0);
 const u=shared.uv.value,r=shared.radius.value;shared.uv.value=.30;shared.radius.value=0;g.imageSmoothingQuality='high';
 try{FRAMES.forEach(([shut,say],i)=>{who.face(shut,say);renderer.render(scene,cam);const el=renderer.domElement;if(!i)return g.drawImage(el,0,0,size,size);
  const [x,y,w,h]=i===1?eyes:mouth;g.drawImage(el,x*over,y*over,w*over,h*over,size,i===1?0:eyes[3]+(i-2)*h,w,h)})}
 finally{shared.uv.value=u;shared.radius.value=r;who.dispose()}
 return c;
}
