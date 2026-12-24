// K85: kyykkä oikealla kentällä. Laskenta on pelissä (js/kyla.js: kySim), tämä vain piirtää kyykät, kartun ja tähtäysnuolen SM3D-tilasta (frame.game).
import * as T from './lib/three.module.js';
import {clay,geo} from './astra-kit.js';
import {paint} from './trinkets.js';

const PI=Math.PI,UP=new T.Vector3(0,1,0);
export function villageGames(view,rigOf=()=>null){
 const root=new T.Group();root.name='kyykka';root.visible=false;view.scene.add(root);
 const make=fn=>{const k=clay();fn(k);const o=new T.Mesh(k.geometry(.5),paint.s);o.castShadow=true;root.add(o);return o};
 // Kyykkä: sorvattu puukalikka, punainen rengas. Origo keskellä.
 const pins=Array.from({length:10},(_,i)=>make(k=>{k.put(geo.cyl(1,12),i%2?0xf0cc92:0xe4b878,0,0,0,[.088,.20,.088]);for(const y of[-.055,.055])k.put(geo.cyl(1,12),0xc83a30,0,y,0,[.0905,.026,.0905]);k.put(geo.disc(12),0xfae0b4,0,.1015,0,.084,-PI/2);k.put(geo.disc(12),0xfae0b4,0,-.1015,0,.084,PI/2)}));
 const tilt=pins.map(()=>0);
 const bat=make(k=>{k.put(geo.cyl(.94,12),0xc88a4c,0,-.10,0,[.066,.62,.066]);k.put(geo.cyl(.86,10),0x7a4a34,0,.31,0,[.046,.22,.046]);k.put(geo.ball(1),0x7a4a34,0,.42,0,.052);for(const y of[-.32,-.24])k.put(geo.cyl(1,12),0xf2c14a,0,y,0,[.069,.03,.069])});
 // Nuoli maassa: katkoviiva ja kärki. Voimavaiheessa nuoli venyy.
 const arrow=new T.Mesh((()=>{const k=clay();for(let i=0;i<6;i++)k.box(0xffe14a,.5+i*.5,0,0,.30,.012,.09);k.put(geo.disc(3),0xffe14a,3.62,0,0,.26,-PI/2);return k.geometry(0)})(),paint.g);root.add(arrow);
 const H=new T.Vector3(),F=new T.Vector3(),q=new T.Quaternion(),spin=new T.Quaternion();
 function update({frame},dt){
  const game=frame.game,on=!!game?.pieces;root.visible=on;if(!on)return;
  game.pieces.forEach((p,i)=>{const o=pins[i],flat=p.dn?1:0;if(!p.dn)tilt[i]=0;tilt[i]+=(flat-tilt[i])*(1-Math.exp(-11*dt));
   o.position.set(p.x,p.y+.10-.012*tilt[i],p.z);q.setFromAxisAngle(H.set(Math.cos(p.a),0,Math.sin(p.a)),tilt[i]*PI/2+(p.y>.02?p.s*.02:0));o.quaternion.copy(q)});
  const b=game.bat;
  if(b){bat.visible=true;bat.position.set(b.x,b.y+.02,b.z);bat.quaternion.setFromUnitVectors(UP,H.set(Math.cos(b.a),0,Math.sin(b.a)))} // tanko pelaa vaakatasossa
  else{ // karttu heittäjän kädessä
   const rig=game.thrower==='player'?view.hero.rig:rigOf(game.thrower),hand=rig?.bone?.handR,fore=rig?.bone?.foreR;bat.visible=!!(hand&&fore);
   if(bat.visible){hand.getWorldPosition(H);fore.getWorldPosition(F);F.sub(H).normalize();bat.quaternion.setFromUnitVectors(UP,F);bat.position.copy(H).addScaledVector(F,-.30)}
  }
  arrow.visible=game.phase==='aim'||game.phase==='pow'||game.phase==='opp';
  if(arrow.visible){const me=game.thrower==='player'?frame.player:frame.npcs.find(n=>n.id===game.thrower);if(me){arrow.position.set(me.x/20+.1,.05,me.y/20);arrow.quaternion.copy(spin.setFromAxisAngle(UP,-game.angle));const k=game.phase==='pow'?.55+1.05*game.power:1;arrow.scale.set(k,1,1)}}
 }
 return {update,dispose(){for(const o of[...pins,bat,arrow])o.geometry.dispose();root.removeFromParent()}};
}
