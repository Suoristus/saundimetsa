// Pelaajan hahmo kaikissa näkymissä. Runkona on metsänväen pohja (folk.js).
// Kylä antaa pelaajan ulkonäön (SM3D state.look), ja muut näkymät käyttävät samaa.
import * as T from './lib/three.module.js';
import {folk} from './folk.js';
import {heroLook} from './folk-cast.js';

let look=null,key='null',version=0;
export const heroNow=()=>look;
export function dressHero(next){const k=JSON.stringify(next||null);if(k!==key){key=k;look=next;version++}}
// change: reseptin muutos yhdelle näkymälle, esim. ilman reppua.
export function makeHero(scene,change=r=>r){
 const actor=new T.Group();scene.add(actor);
 let me=null,mine=-1;
 function refresh(){if(mine===version)return;mine=version;me?.dispose();me=folk(change(heroLook(look)));me.root.position.y=-me.feet;actor.add(me.root)}
 refresh();
 return {actor,get rig(){return me},
  dispose(){me.dispose()},
  animate(t,dt,speed,heading,run,gesture=null,beat){
   refresh();const d=heading-actor.rotation.y;actor.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-15*dt));
   me.step(dt,speed,gesture,0,beat);
  }};
}
