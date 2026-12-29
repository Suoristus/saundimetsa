import * as T from './lib/three.module.js';
import {makeHero} from './hero.js';
import {landscape} from './land.js';
import {village} from './village.js';
import {cutaway,shadowFit} from './iso.js';
import {tint} from './saa.js';

// Sama kylä molemmille tietolähteille. Kutsuja omistaa kellon, ohjauksen ja kameran.
export function villageView(d){
 const scene=new T.Scene(),desired=new T.Vector3();
 scene.background=new T.Color();scene.fog=new T.Fog(0xaccdbf,12,39);
 const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(0xfff4e3,0xa0ae8d,1.55);
 const fitShadow=shadowFit();
 sun.shadow.mapSize.set(1024,1024);
 sun.shadow.normalBias=.035;
 scene.add(sky,sun,sun.target);
 const land=landscape(scene,d);
 const buildings=new T.Group();scene.add(buildings);
 const town=village(buildings,d);
 const hero=makeHero(scene),{actor}=hero,player=actor.position;
 const reveal=cutaway(buildings,actor);
 const shadow=new T.Mesh(new T.CircleGeometry(.38,15),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x1e2833,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const night=new T.Color(0x203454),noon=new T.Color(0xc3decc),dusk=new T.Color(0xf6b078);
 const moon=new T.Color(0x9cadff),gold=new T.Color(0xffae6a),light=new T.Color(0xfff0cf);
 function update(time,hour,target,high,camera,canvas,brightness,mood){
  shadow.position.copy(player);shadow.position.y+=.013;
  const angle=(hour-6)*Math.PI/12,elevation=Math.sin(angle);
  const day=brightness??T.MathUtils.smoothstep(elevation,-.21,.27),warm=1-T.MathUtils.smoothstep(elevation,.05,.65);
  scene.fog.color.copy(night).lerp(noon,day).lerp(dusk,warm*day*.79);
  scene.background.copy(scene.fog.color);
  sky.intensity=.48+day*1.19;sky.color.copy(moon).lerp(light,day);
  sun.color.copy(light).lerp(gold,warm).lerp(moon,1-day);
  sun.intensity=.41+day*1.77;
  if(mood)tint(mood,{fog:scene.fog,background:scene.background,sun,sky},day);
  sun.target.position.set(Math.round(player.x*4)/4,0,Math.round(player.z*4)/4);
  sun.position.copy(sun.target.position).add(desired.set(Math.cos(angle)*22,8+Math.abs(elevation)*20,10));
  if(high)fitShadow(camera,sun);
  town.light(day);
  land.update(time,day,target,high,camera,sun,mood);
  reveal.update(camera,canvas);
 }
 return {scene,hero,sun,land,town,reveal,update};
}
