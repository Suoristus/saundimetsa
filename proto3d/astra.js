// Astrafestivaali 3D:nä (?astra=1, portti 8787). Peli liikuttaa pelaajaa ja päättää toiminnot; tämä vain piirtää ja välittää napautukset.
import * as T from './lib/three.module.js';
import {makeHero} from './hero.js';
import {seedOf} from './folk-cast.js';
import {isoCamera,shadowFit} from './iso.js';
import {shared} from './astra-kit.js';
import {buildings,props,festaribussi} from './astra-models.js';
import {festivalGround,hides} from './astra-land.js';
import {zoomNow,zoomWheel} from './zoomaus.js';
import {preload,queue} from './esilataus.js';
import {guideArrow,guideMeters} from './opasnuoli.js';

// Esteet ruutuina mallin mukaan: [puolileveys, puolisyvyys] tai lista osista [x, z, puolileveys, puolisyvyys].
const solid={astra_asuntoauto:[2.4,.9],astra_auto:[1.7,.7],astra_bajamaja:[1.8,.5],astra_vesipiste:[1.1,.5],astra_teltta_kupoli:[1.4,1.3],astra_aggregaatti:[1,.5],astra_graffitiseina:[2.2,.2],
 astra_infotaulu:[.9,.2],astra_nuotio:[.6,.6],astra_kanto_sienet:[.7,.7],astra_kaatunut_puu:[2.3,.3],astra_karrysauna:[1.5,1],astra_teltta_ryhma:[[-1.55,-.6,.8,.8],[1.6,.5,.8,.8],[.25,-1.75,.8,.8]]};
const yaw={astra_auto:[.35,-.4],astra_teltta_kupoli:[.2,-.5],astra_kaatunut_puu:[.5],astra_opaste_viitta:[.4],astra_asuntoauto:[.1]};
// Pelin ruudukko suljetaan portin kohdalta. Kokeessa portista kävellään läpi ja teltat ovat oikeasti edessä.
export function adaptGrid(r){
 const set=(x,z,v)=>{const i=Math.floor(x),j=Math.floor(z);if(i>=0&&j>=0&&i<r.gw&&j<r.gh)r.G[j*r.gw+i]=v};
 for(const p of r.P){const s=solid[p.im];if(!s)continue;
  for(const [a,b,w,h] of Array.isArray(s[0])?s:[[0,0,...s]])for(let z=Math.floor(p.y/20+b-h);z<=p.y/20+b+h;z++)for(let x=Math.floor(p.x/20+a-w);x<=p.x/20+a+w;x++)set(x,z,1)}
 const site={buildings:r.B.map(b=>({x:b.x,y:b.y,halfSize:kpF(b)}))};for(const p of r.P)if(p.tree&&hides(site,p))set(p.x/20,p.y/20,0);
 const gate=r.B.find(b=>b.id==='astra_portti');for(let z=gate.y/20-2.5;z<gate.y/20+3;z+=1)for(const x of [-.5,.5])set(gate.x/20+x,z,0);
 for(const x of [-3.5,-2.5,2.5,3.5])for(const z of [-.5,.5])set(gate.x/20+x,gate.y/20+z,1);
}
const crowd=[ // [lava, x, z, asu] lavan edessä, metreinä sen keskeltä
 ['astra_ss',-2.6,7.4,'bailaaja1'],['astra_ss',.6,6.6,'pipo'],['astra_ss',2.4,7.6,'liivi'],['astra_ss',-1.0,8.4,'flanelli'],['astra_ss',4.0,6.3,'neule'],['astra_ss',1.2,9,'bailaaja2'],['astra_ss',3.4,9,'huppari'],
 ['astra_py',-3.6,7.2,'takki'],['astra_py',.8,7,'bailaaja2'],['astra_py',2.6,8,'bailaaja1'],['astra_py',4.4,6.9,'flanelli'],['astra_py',-.6,8.8,'liivi'],['astra_py',3.6,9.6,'pipo'],['astra_py',1.4,10,'neule'],
 ['astra_sirkus',1.6,5.6,'huppari'],['astra_sirkus',3.2,4.6,'bailaaja1'],['astra_sirkus',.6,6.7,'takki'],['astra_chill',2.6,5,'neule'],['astra_hengailu_alue',2.5,1.2,'bailaaja2'],['astra_nuotio',2.3,.9,'flanelli']];

export function festivalView(d,models,t,{high=true}={}){
 const scene=new T.Scene(),iso=isoCamera(),fit=shadowFit(),target=new T.Vector3(),v=new T.Vector3();
 scene.background=new T.Color();scene.fog=new T.Fog(0xffffff,10,60);
 const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(0xfff4e3,0x8a9a78,1.5);sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;scene.add(sun,sky,sun.target);
 const land=festivalGround(scene,d),items=[],lamps=[];
 function add(id,build,x,z,ry=0,extra){
  const m=build(extra??t);m.root.position.set(x,0,z);m.root.rotation.y=ry;scene.add(m.root);m.root.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(m.root,true),ball=box.getBoundingSphere(new T.Sphere());
  items.push({id,...m,x,z,ball});for(const l of m.lamps){const p=new T.Vector3(l.x,l.y,l.z).applyMatrix4(m.root.matrixWorld);lamps.push({...l,x:p.x,y:p.y,z:p.z})}
 }
 for(const b of d.buildings)if(buildings[b.modelId==='masala_bussipysakki'?'astra_bussi':b.id])add(b.id,buildings[b.id],b.x/20,b.y/20);
 const seen={},paint=[0x4f9fb0,0xd98a3f];
 for(const p of d.props)if(props[p.modelId]){const n=seen[p.modelId]=(seen[p.modelId]??-1)+1;add(p.id,props[p.modelId],p.x/20,p.y/20,yaw[p.modelId]?.[n]??0,p.modelId==='astra_auto'?paint[n%2]:undefined)}
 add('festaribussi',festaribussi,24.4,82.6,Math.PI/2+.04);lamps.push(...land.lamps);
 // Maahan lankeavat valoläikät ovat halpa tapa saada jokainen kojuhohtamaan.
 const pools=[];
 if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.35,'#ffffff70');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);const map=new T.CanvasTexture(cv),plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  for(const l of lamps){const o=new T.Mesh(plane,new T.MeshBasicMaterial({map,color:l.color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));o.position.set(l.x,.05,l.z);o.scale.setScalar(l.reach*1.15);o.renderOrder=1;scene.add(o);pools.push([o,l])}}
 const bulbs=Array.from({length:4},()=>{const l=new T.PointLight(0xffffff,0,12,1.6);scene.add(l);return l});
 const hero=makeHero(scene),player=hero.actor.position,shadow=new T.Mesh(new T.CircleGeometry(.38,15),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x1e2833,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const at=id=>d.buildings.find(b=>b.id===id)||d.props.find(p=>p.modelId===id);
 const halo=new T.PointLight(0xffd9b0,0,6,1.5);scene.add(halo);const people=new Map(),guide=guideArrow(scene);
 const dancers=crowd.map(([id,x,z,type],i)=>{const b=at(id);return{id:'yleiso_'+i,type,x:b.x/20+x,z:b.y/20+z,face:id==='astra_nuotio'||id==='astra_hengailu_alue'?-1.9:Math.PI,dx:0,dz:0,phase:(i*.37)%1,dance:!/nuotio|hengailu/.test(id)}});
 function person(id,type,x,z,angle,speed,gesture,dt,phase){
  v.set(x,.9,z).project(iso.camera);let n=people.get(id);
  if(Math.abs(v.x)>1.2||Math.abs(v.y)>1.35){if(n){n.rig.dispose();people.delete(id)}return null}
  if(n&&n.type!==type&&models.has(type)){n.rig.dispose();n=null}
  if(!n){const make=models.get(type)||models.get('villager');if(!make)return null;n={rig:make(undefined,{seed:seedOf(id)}),type:models.has(type)?type:'villager'};n.rig.root.rotation.y=angle;scene.add(n.rig.root);people.set(id,n)}
  const o=n.rig.root,k=angle-o.rotation.y;o.position.set(x,-n.rig.feet,z);o.rotation.y+=Math.atan2(Math.sin(k),Math.cos(k))*(1-Math.exp(-9*dt));n.rig.step(dt,speed,gesture,phase,gesture&&n.rig.lift?time*140/60:undefined);n.used=true;return n;
 }
 const walkers=['flanelli','bailaaja1','neule','huppari','liivi','pipo','bailaaja2','takki'],faces={tino:'tino',retu:'retu',pirista:'emanta',archie:'archie',sirke:'sirke'};
 const C=c=>new T.Color(c),night=C(0x1d2350),noon=C(0xbfe0cf),dusk=C(0xf29a86),moon=C(0x8a96ff),gold=C(0xffa468),light=C(0xfff0cf),look={yaw:.6,pitch:.2};
 let prev,time=0;
 // Lavojen edustan väki kootaan ennen kuin alue näkyy. Muut tulevat kuvaan yksitellen.
 const prep=queue([...dancers.map(q=>()=>{const make=models.get(q.type)||models.get('villager');make?.(undefined,{seed:seedOf(q.id)}).dispose()}),()=>{sun.castShadow=high;const q=dancers[0],make=q&&(models.get(q.type)||models.get('villager'));if(make){const rig=make(undefined,{seed:seedOf(q.id)});rig.root.position.set(q.x,-50,q.z);scene.add(rig.root);people.set(q.id,{rig,type:q.type})}}]);
 function draw(renderer,frame,{zoom=1,dark=0,hour=12,fx=true,dt=0}){
  time+=dt;const p=frame.player,x=p.x/20,z=p.y/20,speed=p.speed?Math.hypot(x-player.x,z-player.z)/(dt||1):0;player.set(x,0,z);hero.animate(time,dt,p.speed?Math.min(8.5,speed||8):0,Math.atan2(p.dx,p.dy),false);
  if(!prev||target.distanceToSquared(player)>16)target.copy(player);else target.lerp(player,1-Math.exp(-12*dt));prev=true;
  shadow.position.set(x,.03,z);guide.update({x,z,guide:guideMeters(frame.guide),dt,zoom,fx,camera:iso.camera});halo.position.set(x+.6,2.4,z+.6);halo.intensity=9*dark;iso.follow(target,zoom);const high=renderer.shadowMap.enabled;sun.castShadow=high;land.detail(high);
  const day=1-dark,warm=Math.max(0,1-Math.abs(dark-.42)*2.6),angle=(hour-6)*Math.PI/12,e=Math.abs(Math.sin(angle));
  scene.fog.color.copy(noon).lerp(dusk,warm*.75).lerp(night,Math.pow(dark,.8));scene.background.copy(scene.fog.color);iso.fog(scene.fog,true);scene.fog.near+=9;scene.fog.far+=26;
  sky.color.copy(light).lerp(moon,dark);sky.groundColor.set(0x8a9a78).lerp(C(0x5a3f86),dark);sky.intensity=1.62-.92*dark;
  sun.color.copy(light).lerp(gold,warm).lerp(moon,dark);sun.intensity=2.15-1.55*dark;sun.target.position.copy(target);sun.position.copy(target).add(v.set(Math.cos(angle)*18-6,10+e*18,14));if(high)fit(iso.camera,sun);
  v.copy(player);v.y+=.88;v.project(iso.camera);const cv=renderer.domElement;shared.avatar.value.set((v.x+1)*cv.width/2,(v.y+1)*cv.height/2,(v.z+1)/2);shared.radius.value=1.44*cv.height*iso.camera.zoom/(iso.camera.top-iso.camera.bottom);
  shared.uv.value=.06+.62*dark;shared.time.value=time;
  const beat=fx?Math.pow(1-(time*140/60)%1,2.5):0,stage=at('astra_ss');look.yaw=Math.atan2(x-stage.x/20,z-stage.y/20-1.7);look.pitch=Math.atan2(3.8,Math.hypot(x-stage.x/20,z-stage.y/20));
  const env={night:dark,beat,look},half=Math.hypot(iso.camera.right,iso.camera.top)/zoom+3;
  for(const m of items){v.copy(m.ball.center).sub(target);const right=(v.x-v.z)*Math.SQRT1_2,up=v.y*.866-(v.x+v.z)*.3536;m.root.visible=Math.abs(right)<iso.camera.right/zoom+m.ball.radius+2&&Math.abs(up)<iso.camera.top/zoom+m.ball.radius+4;if(m.root.visible)m.tick(fx?time:time*.35,env)}
  land.tick(time,env);
  const close=lamps.map(l=>[Math.hypot(l.x-x,l.z-z)-l.reach*.35,l]).sort((a,b)=>a[0]-b[0]);
  bulbs.forEach((o,i)=>{const [q,l]=close[i];o.position.set(l.x,l.y,l.z);o.color.set(l.color);o.distance=l.reach*1.5;o.intensity=l.power*34*dark*T.MathUtils.clamp(1.6-q/16,0,1)*(1+.12*beat)});
  for(const [o,l] of pools)o.material.opacity=.3*Math.min(1.2,l.power)*dark*(1+.15*beat);
  for(const n of people.values())n.used=false;
  frame.people.forEach((n,i)=>person(n.id,walkers[i%walkers.length],n.x/20,n.y/20,Math.atan2(n.dx,n.dy),n.speed/20,null,dt));
  const heads=[];for(const c of frame.characters){const n=person(c.id,faces[c.id]||'villager',c.x/20,c.y/20,Math.atan2(x-c.x/20,z-c.y/20),0,null,dt);if(n)heads.push({...c,h:n.rig.height})}
  // Tanssijat väistävät pelaajaa ja palaavat paikoilleen.
  for(const n of dancers){let a=n.x+n.dx-x,b=n.z+n.dz-z,l=Math.hypot(a,b)||.01;const push=l<1?(1-l)*6*dt:0,back=Math.exp(-1.4*dt);n.dx=n.dx*(l<1.3?1:back)+a/l*push;n.dz=n.dz*(l<1.3?1:back)+b/l*push;person(n.id,n.type,n.x+n.dx,n.z+n.dz,n.face,0,n.dance&&fx?'dance':null,dt,n.phase)}
  for(const [id,n] of people)if(!n.used){n.rig.dispose();people.delete(id)}
  renderer.render(scene,iso.camera);return heads;
 }
 function dispose(){hero.dispose?.();for(const n of people.values())n.rig.dispose();people.clear();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh)o.geometry.dispose?.();const m=o.material;if(m?.map)m.map.dispose()});sun.shadow.dispose();scene.clear()}
 return {scene,camera:iso.camera,prep,resize:iso.resize,draw,dispose,items};
}

export function installAstra({base,layer,dialog,models,button,prepare,restore,enabled}){
 const panel=document.createElement('div'),menu=document.createElement('div');panel.id='trial-astra';menu.id='trial-astra-tools';panel.hidden=menu.hidden=true;dialog.before(panel,menu);
 addCss(`#trial-astra{position:absolute;overflow:hidden;border-radius:10px;isolation:isolate}
 #stage #trial-astra canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;image-rendering:auto}
 #trial-astra button,#trial-astra-tools button,#trial-astra-tools select{font:600 13px system-ui;color:#fff4d2;background:#2a1846ec;border:1px solid #b98cff8c;border-radius:9px;cursor:pointer;padding:5px 9px;white-space:nowrap}
 #trial-astra button{position:absolute;transform:translate(-50%,-100%)}#trial-astra button:hover,#trial-astra button:focus-visible{background:#7dff6a;color:#1a1030}#trial-astra button[hidden]{display:none}
 #trial-astra button.talk{border-radius:12px 12px 12px 3px;background:#ffd84a;color:#2a1240}#trial-astra button.act{bottom:5%;left:50%;transform:translateX(-50%);background:#7dff6a;color:#1a1030;font-size:15px;padding:8px 16px;z-index:2}
 #trial-astra p{position:absolute;top:8px;right:8px;max-width:52%;margin:0;padding:5px 10px;border-radius:9px;background:#1a1030d8;color:#fff4d2;font:600 13px system-ui;pointer-events:none}#trial-astra p:empty{display:none}#trial-astra p.toast{top:auto;bottom:17%;right:50%;transform:translateX(50%)}
 #trial-astra-tools{position:absolute;top:8px;left:8px;display:flex;gap:5px}#trial-astra-tools[hidden]{display:none}#trial-astra-tools select{max-width:150px}
 body.mob #trial-astra-tools{top:calc(60px + env(safe-area-inset-top));left:6px}body.mob #trial-astra p{top:calc(108px + env(safe-area-inset-top))}body.mob #trial-astra p.toast{top:auto}body.mob #trial-astra button.act{bottom:auto;top:62%;min-height:44px}`);
 const api=window.SM3D,ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3();
 let view,active,grid,cv,failed=false,bugs=0,dirty=true,ready=null;const pins=new Map(),select=document.createElement('select');
 menu.append(select);select.setAttribute('aria-label',LL('Kävele festivaalilla','Walk around the festival'));
 const goal=document.createElement('p'),toast=document.createElement('p');toast.className='toast';panel.append(goal,toast);
 const act=button(panel,'',()=>SCREENS.kaupunki.interact());act.className='act';
 new ResizeObserver(()=>{dirty=true}).observe(base);
 const inside=()=>enabled()&&KP===KP_R.astra&&api.getCurrentScene()==='kaupunki';
 // Reitti ja saapumistoiminto kuten SCREENS.kaupunki.pointer.
 function walk(x,y,o){if(dlg||!inside())return;const p=kpPl,path=kpPath(KP,p.x,p.y,x,y);if(!path.length)return;p.path=path;p.pi=0;p.tx=path[0][0];p.ty=path[0][1];p.auto=o?{x,y,o}:null}
 const visit=id=>{const b=KP.B.find(q=>q.id===id);if(b)walk(...kpDoor(b),b)};
 const meet=id=>{const c=kpChars().find(q=>q.ch===id);if(c)walk(c.x,c.y+26,{ch:id})};
 select.onchange=()=>{const id=select.value;select.selectedIndex=0;select.blur();if(id)visit(id)};
 function click(e){const r=cv.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},view.camera);
  const hit=ray.intersectObjects(view.items.filter(m=>m.root.visible&&active.buildings.some(b=>b.id===m.id)&&ray.ray.intersectsSphere(m.ball)).map(m=>m.root),true)[0];
  if(hit){let o=hit.object;while(o&&!view.items.some(m=>m.root===o))o=o.parent;return visit(view.items.find(m=>m.root===o).id)}
  if(ray.ray.intersectPlane(floor,point))walk(point.x*20,point.z*20)}
 function finish(){
  panel.hidden=true;KP_3D.vis=false;
  if(cv){cv.removeEventListener('click',click);cv.removeEventListener('wheel',zoomWheel);if(cv.parentNode===panel)layer.prepend(cv);cv=null;if(layer.hidden)base.removeAttribute('aria-hidden');restore()}
  view?.dispose();view=active=ready=null;for(const b of pins.values())b.remove();pins.clear();select.replaceChildren();
 }
 function pin(key,text,cls,go,x,y,z,taken,w,h){
  let b=pins.get(key);if(!b){b=button(panel,text,go);b.className=cls;pins.set(key,b)}
  point.set(x,y,z).project(view.camera);const X=(1+point.x)*w/2,Y=(1-point.y)*h/2,half=14+text.length*4.2,box=[X-half,Y-30,X+half,Y];
  b.hidden=!!dlg||X<half||X>w-half||Y<78||Y>h-10||taken.some(q=>q[0]<box[2]&&box[0]<q[2]&&q[1]<box[3]&&box[1]<q[3]);if(!b.hidden){taken.push(box);b.style.left=Math.round(X)+'px';b.style.top=Math.round(Y)+'px'}b.seen=true;
 }
 function update(dt){
  if(!inside()){menu.hidden=true;if(view)finish();return}
  menu.hidden=!!dlg;
  if(active&&active.revision!==api.getCityData().revision)finish();
  if(KP.G!==grid){adaptGrid(KP);grid=KP.G}
  const renderer=prepare(dirty);if(!renderer)return;
  if(!view){active=api.getCityData();view=festivalView(active,models,LL,{high:renderer.shadowMap.enabled});ready=preload(view);dirty=true;select.append(new Option(LL('Kävele…','Walk to…'),''),...active.buildings.map(b=>new Option(b.name,b.id)))}
  if(!ready(renderer))return;
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Astrafestivaali 3D','Astra festival 3D'));cv.addEventListener('click',click);cv.addEventListener('wheel',zoomWheel,{passive:false})}
  const w=base.clientWidth||base.getBoundingClientRect().width,h=base.getBoundingClientRect().height;
  if(dirty){const r=base.getBoundingClientRect(),s=base.parentElement.getBoundingClientRect();Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height,document.body.classList.contains('mob')||r.width<600);dirty=false}
  panel.hidden=false;KP_3D.vis=true;base.setAttribute('aria-hidden','true');
  const frame=api.getCityFrame(),heads=view.draw(renderer,frame,{zoom:zoomNow(),dark:T.MathUtils.clamp(woNight(),0,1),hour:woDay*24,fx:woFx(),dt:dlg?0:Math.min(.05,dt)}),taken=[[w/2-24,h*.54-62,w/2+24,h*.54+8]];if(document.body.classList.contains('mob'))taken.push([6,h-180,118,h]);
  for(const b of pins.values())b.seen=false;
  for(const c of heads)pin('ch_'+c.id,c.name,'talk',()=>meet(c.id),c.x/20,c.h+.25,c.y/20,taken,w,h);
  const near=frame.interaction;for(const b of active.buildings)if(!(near?.type==='building'&&near.id===b.id)){const m=view.items.find(q=>q.id===b.id);if(m?.root.visible)pin(b.id,b.name,'',()=>visit(b.id),b.x/20,(m.root.userData.label??m.ball.center.y*2)*.9+.4,b.y/20,taken,w,h)}
  for(const b of pins.values())if(!b.seen)b.hidden=true;
  act.hidden=!near||!!dlg;if(near){const text='[E] '+near.text;if(act.textContent!==text)act.textContent=text}
  const g=dlg?'':frame.goal||'';if(goal.textContent!==g)goal.textContent=g;const q=!dlg&&kpToastT>0?a11yPlain(String(kpToastS||'')):'';if(toast.textContent!==q)toast.textContent=q;
 }
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;menu.hidden=true;finish();console.warn('Astra 3D',e)}});
}
