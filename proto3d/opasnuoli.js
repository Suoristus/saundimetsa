// Opasnuoli: keltainen nuoli kiertää pelaajan jalkojen ympärillä ja kääntyy kohti seuraavaa paikkaa. Kohteen ovella on merkki.
// Kohde ja suunta tulevat pelistä (js/opas.js, sillan guide-kenttä). Sama nuoli kaikissa näkymissä: kylä, Astra, kaupungin kadut ja matkat.
import * as T from './lib/three.module.js';

const {PI,sin,min,max,hypot,atan2,exp}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v));
const YELLOW=0xffd84a,DARK=0x241438;
// Nuolen kärki osoittaa +z-suuntaan. e = reunuksen leveys.
function flat(points){const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ShapeGeometry(s).rotateX(PI/2)}
const arrow=()=>flat([[0,.66],[.47,-.36],[0,-.12],[-.47,-.36]]),edge=()=>flat([[0,.90],[.68,-.60],[0,-.27],[-.68,-.60]]);
const paint=(color,depthTest)=>new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthTest,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});

// ground(x,z) = maan korkeus. size = nuolen koko, reach = etäisyys pelaajasta metreinä.
export function guideArrow(scene,{ground=()=>0,size=1.02,reach=1.5,marker=true}={}){
 const root=new T.Group(),spin=new T.Group(),goal=new T.Group(),parts=[];root.name='opasnuoli';goal.name='opasmerkki';root.add(spin);scene.add(root,goal);
 // Joka osa piirretään kahdesti: himmeänä kaiken läpi ja kirkkaana näkyviltä osin. Näin pelaaja tai katto ei peitä nuolta kokonaan.
 function part(parent,geometry,color,order,y=0){return[false,true].map(front=>{const m=new T.Mesh(geometry,paint(color,front));m.position.y=y;m.renderOrder=(front?20:10)+order;m.frustumCulled=false;parent.add(m);parts.push({m,front,parent});return m})}
 part(spin,edge(),DARK,1);part(spin,arrow(),YELLOW,2,.012);
 const pin=new T.Group();
 if(marker){part(goal,new T.RingGeometry(.78,1.16,40).rotateX(PI/2),DARK,1);part(goal,new T.RingGeometry(.86,1.08,40).rotateX(PI/2),YELLOW,2,.012);
  goal.add(pin);const down=g=>g.rotateX(-PI/2).rotateZ(PI);part(pin,down(edge()),DARK,3);part(pin,down(arrow()),YELLOW,4,0)}
 root.visible=goal.visible=false;
 let angle=null,show=0,mark=0,time=0,last='',pop=0,at=null;
 // guide: {id, dx, dz (suunta), dist, x, z (kohde metreinä)} tai null
 function update({x,z,guide,dt=0,zoom=1,fx=true,camera}){
  time+=dt;const on=!!guide;
  if(on){const a=atan2(guide.dx,guide.dz);if(angle===null||show<.02)angle=a;else{let d=(a-angle)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;angle+=d*(1-exp(-9*dt))}
   if(guide.id!==last){last=guide.id;pop=fx&&show>.02?1:0;mark=0}at=guide}
  const want=on?clamp((guide.dist-3.5)/2):0;show+=(want-show)*(1-exp(-(want>show?7:11)*dt));mark+=((on?1:0)-mark)*(1-exp(-8*dt));pop=max(0,pop-dt*2.2);
  root.visible=show>.01;goal.visible=marker&&mark>.01&&!!at;
  const s=clamp(zoom**-.55,.8,1.9);
  if(root.visible){const r=reach*s+(fx?.07*sin(time*3.4):0),gx=x+sin(angle)*r,gz=z+Math.cos(angle)*r,y=max(ground(gx,gz),ground(gx+sin(angle)*.6*s,gz+Math.cos(angle)*.6*s),ground(gx-sin(angle)*.5*s,gz-Math.cos(angle)*.5*s));
   root.position.set(gx,y+.06,gz);spin.rotation.y=angle;spin.scale.setScalar(size*s*(1+.45*sin(pop*PI)*pop))}
  if(goal.visible){goal.position.set(at.x,ground(at.x,at.z)+.05,at.z);const w=fx?.5+.5*sin(time*2.6):.5;goal.scale.setScalar(1);pin.position.y=2.5+(fx?.16*sin(time*2.6):0);pin.scale.setScalar(.95*s);
   goal.children[0].scale.setScalar(1);for(const c of goal.children)if(c!==pin){c.scale.set(.9+.12*w,1,.9+.12*w)}
   if(camera)pin.rotation.y=atan2(camera.position.x-at.x,camera.position.z-at.z)}
  for(const {m,front,parent} of parts){const k=parent===spin?show:mark;m.material.opacity=k*(front?1:.8)}
 }
 return {update,root,goal,dispose(){for(const {m} of parts){m.geometry.dispose();m.material.dispose()}scene.remove(root,goal)}};
}
// Sillan guide-kenttä (pelin px, 20 px = 1 m) metreiksi
export const guideMeters=g=>g?{id:g.id,dx:g.dx,dz:g.dy,dist:g.dist/20,x:g.x/20,z:g.y/20}:null;
