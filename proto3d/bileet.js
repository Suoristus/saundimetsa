// Bileet 3D:nä: kotibileet, metsäbileet, klubi, festarialue ja ulkomaan bileet. Peli laskee säännöt, liikkeen ja
// törmäykset (js/party.js). Tämä lukee tilaa P ja piirtää paikan; mittaristo tulee pelin omasta paHud-funktiosta.
import * as T from './lib/three.module.js';
import {makeHero} from './hero.js';
import {folk,statue,tailor} from './folk.js';
import {preload,queue} from './esilataus.js';
import {fromLook,seedOf,someone} from './folk-cast.js';
import {critters} from './critters.js';
import {flesh} from './puppet.js';
import {mats,sculpt,shared} from './astra-kit.js';
import {K,NEON,bar,decoModel,fences,forest,ground,horizon,interior,lanternPost,look,propModel,puddles,rug,stageModel,strings} from './bileet-paikat.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,BPS=2.45,LASER={club:0x7dff6a,festival:0x7dff6a,beach:0xff4fa3,desert:0xffb347,mountain:0x4fc3ff,turkki:0xc66bff,forest:0x7dff6a,jforest:0xff7a5a};
const hex=(s,d)=>/^#[0-9a-f]{6}$/i.test(s||'')?parseInt(s.slice(1),16):d;
const canvas=(w,h,fn)=>{if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m};
const soft=()=>canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'#ffffff70');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
const additive=(color,opacity,extra)=>({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,...extra});

// Peräkkäiset siemenet antaisivat samannäköisiä ihmisiä, joten ne sekoitetaan.
export const face=i=>1+floor(((sin(i*12.9898+4.1)*43758.5453)%1+1)%1*9900);
export const DANCERS=26; // erilaista tanssijaa
// Kuka hahmo on: pelin ulkonäön värit, mutta metsänväen pohjasta tehty persoona.
export function recipe(n,i,mk){
 if(n.type==='d'){const j=i%DANCERS,r=someone(face(j),'bile');return n.sg?{...r,hold:undefined}:j%4===1?{...r,hold:{R:j%8<4?'hehku':'hehku2'}}:r}
 const L=n.L||(n.L=mk()),id=/Pahlav/.test(n.name)?'pahlav':/Dimmu/.test(n.name)?'dimmu':null;if(id)return fromLook({colors:{skin:L.skin,hair:L.hair,shirt:L.shirt,pants:L.pants,hat:L.hc}},id,'bile');
 const r=someone(seedOf(n.type+n.name),['nb','cook','guard','cop','bounce'].includes(n.type)?'kylä':'bile'),c=hex(L.shirt,0x5a8a5a),o={...r,skin:hex(L.skin,r.skin),hair:{...r.hair,color:hex(L.hair,r.hair?.color)},top:{...r.top,colors:[c,...(r.top.colors||[]).slice(1)]},legs:{...r.legs,color:hex(L.pants,r.legs.color)}};
 if(L.hat)o.hat={type:['wiz','beanie','cap'].includes(L.hat)?L.hat:'cap',color:hex(L.hc,c),second:0xfff4d8};
 switch(n.type){
  case'guard':return{...o,body:'karhu',top:{type:'liivi',pattern:'huomio',colors:[0xffe14a,0xd8dce4,0xff7a3a]},hat:{type:'cap',color:0xffe14a,second:0x2a2030},gear:[]};
  case'bounce':return{...o,body:'karhu',top:{type:'takki',pattern:'tasku',colors:[0x1c1a28,0x2c2a3c,0xffd84a]},legs:{type:'suora',color:0x1c1a28},hat:undefined,gear:['shades']};
  case'cop':return{...o,top:{type:'takki',pattern:'tasku',colors:[0x2a4a8a,0x1c2f5a,0xffd84a]},legs:{type:'suora',color:0x1c2236},hat:{type:'police',color:0x1c2f5a,second:0xffd84a},gear:[]};
  case'artist':return{...o,gear:[...(r.gear||[]),['phones',0x2a2438,0x7dff6a]]};
  case'coll':return{...o,hat:{type:'kärpässieni',color:0xf23c3c,second:0xfff4d8}};
  case'cook':return{...o,hold:{R:'kauha'},hat:{type:'huivi',color:0xe85f7a,second:0xfff4d8}};
  case'fan':return n.sg?o:{...o,hold:{R:'hehku'}};
  case'o':return{...o,gear:[...(r.gear||[]),['bag',0x5a4030,0x7dff6a]]};
 }
 return o;
}
// Tanssijan ele vireen mukaan. ph on pelin arpoma 0–7.
export function danceAct(n,ce,on){const h=n.ph||0;if(!on)return['katselu','puhelin','taskut','selitys'][floor(h)%4];if(ce<.25)return h<1.2?'puhelin':h>4.4&&h<5.2?'lotus':h<3?'juoma':'tahti';if(ce>.72&&h<1.8)return'cheer';if(ce>.6&&h>5.4)return'pogo';return'dance'}

export function partyView(p,{high=true,rfx=()=>false,mk=()=>({}),t=a=>a,artist=()=>'',models=true}={}){
 const M=p.M,L=look(M.v),X=x=>(x-M.w/2)/K,Z=y=>(y-M.h/2)/K,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,160),own=[],live=[],lamps=[],soften=soft();if(soften)own.push(soften);
 const night=new T.Color(L.bg),dawnC=new T.Color(0xd88a6a),sky=night.clone();scene.background=sky;
 const hemi=new T.HemisphereLight(...L.hemi),sun=new T.DirectionalLight(...L.sun),sunOff=new T.Vector3(-7,15,5),dawnSun=new T.Color(0xffb070),sunC=new T.Color(L.sun[0]);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:44});sun.shadow.mapSize.set(high?2048:1024,high?2048:1024);sun.shadow.normalBias=.04;sun.shadow.bias=-.0004;sun.castShadow=high;scene.add(hemi,sun,sun.target);
 const basic=(o,extra)=>{const m=new T.MeshBasicMaterial(additive(0xffffff,o,extra));own.push(m);return m},hold=o=>{scene.add(o);return o};
 function place(m,x,z,ry=0,y=0){m.root.position.set(x,y,z);m.root.rotation.y=ry;scene.add(m.root);const c=cos(ry),s=sin(ry);for(const l of m.lamps||[])lamps.push({p:new T.Vector3(x+l.x*c+l.z*s,y+l.y,z-l.x*s+l.z*c),c:l.color,w:l.power,r:l.reach});if(m.tick)live.push({tick:m.tick,x,z});return m}
 // ---- pysyvä paikka
 const land=hold(new T.Mesh(ground(M,L),mats.p));land.receiveShadow=true;const mud=puddles(M);if(mud){const o=hold(new T.Mesh(mud,mats.p));o.receiveShadow=true}
 if(M.indoor)place(interior(M,t),0,0);else{forest(scene,M,L,high);const back=horizon(M);if(back)place(sculpt(back),0,0)}
 if(M.walls.some(w=>w.c==='fence'))place(fences(M),0,0);
 const gates=M.bars.map(b=>{const m=place(bar(b),X(b.x+b.w/2),Z(b.y+b.h/2));let arm;m.root.traverse(o=>{if(o.name==='arm')arm=o});return{b,arm}});
 const pads=M.floors.map(f=>{if(M.v==='club'){ // valaistu ruutulattia: neljä väriryhmää
   const cx=X(f.x),cz=Z(f.y),nx=Math.round(f.w/K/1.1),nz=Math.round(f.h/K/1.1),mt=NEON.map(()=>{const m=new T.MeshLambertMaterial({color:0x2c2646,emissive:0});own.push(m);return m}),lists=NEON.map(()=>[]);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)lists[(i*3+j*5+i*j%3)%4].push([cx+f.w/K*(i+.5)/nx,cz+f.h/K*(j+.5)/nz]);
   const g=new T.BoxGeometry(f.w/K/nx*.94,.05,f.h/K/nz*.94);own.push(g);lists.forEach((l,i)=>{const o=new T.InstancedMesh(g,mt[i],l.length),q=new T.Matrix4();l.forEach(([a,b],n)=>o.setMatrixAt(n,q.makeTranslation(a,.02,b)));o.receiveShadow=true;o.frustumCulled=false;hold(o)});return{mt}}
  const o=rug(M,f);o.position.set(X(f.x+f.w/2),.05,Z(f.y+f.h/2));if(M.v!=='livingroom'){o.material.transparent=true;o.material.opacity=.5;o.material.depthWrite=false}hold(o);own.push(o.geometry,o.material);
  const r=min(f.w,f.h)*.4/K,ring=new T.Mesh(new T.RingGeometry(.97,1,56).rotateX(-PI/2),basic(.4));ring.position.set(o.position.x,.07,o.position.z);ring.scale.setScalar(r);own.push(ring.geometry);hold(ring);return{ring,r}});
 const stages=M.stages.map((s,i)=>{const m=stageModel(M,i,t);m.root.position.set(X(m.at[0]),0,Z(m.at[1]));hold(m.root);m.root.updateMatrixWorld(true);for(const k of m.models){if(k.tick)live.push({tick:k.tick,x:X(s.x),z:Z(s.y),r:16});for(const l of k.lamps||[])lamps.push({p:k.root.localToWorld(new T.Vector3(l.x,l.y,l.z)),c:l.color,w:l.power,r:l.reach})}
  let dj=null;if(m.dj&&(p.mode==='guest'||s!==M.booth)){dj=folk({...someone(301+i*17+M.w,'bile'),hold:undefined});dj.root.position.copy(m.root.localToWorld(new T.Vector3(...m.dj)));hold(dj.root)}return{...m,s,dj,x:X(s.x),z:Z(m.at[1])}});
 // ---- pelin aikana lisättävät: esineet, koristeet, köynnökset ja sytytetyt lyhdyt
 let nProp=0,nDeco=0,nStr=0,nLit=0;
 function grow(){
  for(;nProp<M.props.length;nProp++){const o=M.props[nProp],m=propModel(o,M,t),home=M.indoor,e=o.d?.e;let ry=0,x=X(o.x),z=Z(o.y);if(home){if(e==='🛋️'&&M.v==='livingroom'){x=X(M.flip?M.w-62:62)+(M.flip?-.35:.35);ry=M.flip?-PI/2:PI/2;z=Z(330)}if(e==='⚡'){const l=o.x<M.w/2;x=l?X(M.v==='club'?30:40)+.3:X(M.w-(M.v==='club'?30:40))-.3;ry=l?PI/2:-PI/2}if(e==='🚰'&&M.v!=='club'||e==='🧊')z=Z(40)+.62;if(e==='🛋️'&&M.v==='club'||e==='🛏️')z-=.2}else if(o.d?.tent)ry=.5*sin(o.x*3);else z-=.2;place(m,x,z,ry)}
  const d=p.deco;if(d){for(;nDeco<d.obj.length;nDeco++){const o=d.obj[nDeco];place(decoModel(o),X(o.x),Z(o.y),o.k==='ban'?PI/4*(sin(o.x)>0?1:.4):0)}if(nStr<d.str.length){place(strings(M,d.str.slice(nStr)),0,0);nStr=d.str.length}}
  for(;nLit<(p.lit?.length||0);nLit++){const o=p.lit[nLit];place(lanternPost(o.c),X(o.x),Z(o.y))}
 }
 grow();
 const glass=p.deco?.ball&&place(sculpt(s=>{const b=s.move(0,3.1,0,k=>{for(let i=0;i<10;i++)for(let j=0;j<18;j++){const a=i/9*PI,u=j/18*TAU,r=.36;k[(i+j)%5?'p':'g'].box((i*5+j*3)%7?0xc4d0ec:0xffffff,r*sin(a)*cos(u),r*cos(a),r*sin(a)*sin(u),.11,.1,.11,0,-u)}});s.tick(q=>{b.rotation.y=q*.6})}),X(p.deco.ball.x),Z(p.deco.ball.y));

 // ---- pelaaja ja väki
 const hero=makeHero(scene),player=hero.actor.position,crate=sculpt(s=>{s.p.box(0xa8763e,0,1.02,.42,.62,.4,.42);for(const y of [.88,1.14])s.p.box(0x7a5230,0,y,.42,.65,.06,.45);for(let i=0;i<4;i++)s.g.put(new T.CylinderGeometry(.04,.04,.14,6),NEON[i],-.2+i*.13,1.26,.42)});crate.root.visible=false;hero.actor.add(crate.root);
 const crew=new Map(),pool=new Map(),MAX=high?30:16;let boot=true,cast=null,mass=null;
 const variant=(n,i)=>n.type==='d'&&!n.sg?'d'+i%DANCERS:null;
 function enlist(n,i){const key=variant(n,i),free=key&&pool.get(key)?.pop();if(free){free.root.visible=true;return free}if(n.type==='dog'){const c=critters.dog({id:n.name});hold(c.root);return c}const r=folk(recipe(n,i,mk));r.key=key;r.root.traverse(o=>{if(o.isMesh)o.castShadow=high});hold(r.root);return r}
 function leave(n){const c=crew.get(n);if(!c)return;crew.delete(n);c.sign?.root.removeFromParent();c.sign?.off();const r=c.rig;r.root.visible=false;if(r.key){if(!pool.has(r.key))pool.set(r.key,[]);const list=pool.get(r.key);if(list.length<2){list.push(r);return}}r.root.removeFromParent();r.dispose?.()}
 // Kyltti: artistin nimi yleisön päällä
 function signOf(n){const text=(n.sgT&1?'♥ ':'')+artist(),map=canvas(256,80,g=>{g.fillStyle=['#fff3d0','#ffd9ec','#d6f6ff','#eaffd0'][n.sgT&3];g.fillRect(0,0,256,80);g.lineWidth=7;g.strokeStyle=['#d9536f','#6d5aa8','#2c7c9c','#3f8a4a'][n.sgT&3];g.strokeRect(5,5,246,70);let s=44;g.font='800 '+s+'px system-ui';while(g.measureText(text).width>220&&s>14)g.font='800 '+(--s)+'px system-ui';g.fillStyle='#2a1838';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,42)}),root=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(1,.31),new T.MeshBasicMaterial({map,side:T.DoubleSide,color:map?0xffffff:0xfff3d0})),b=new T.Mesh(new T.CylinderGeometry(.018,.018,.6,5),new T.MeshLambertMaterial({color:0x8a6a3a}));b.position.y=-.4;root.rotation.y=PI/4;root.add(a,b);hold(root);return{root,off(){map?.dispose();for(const o of [a,b]){o.geometry.dispose();o.material.dispose()}}}}
 const pose=i=>{cast||=[];const r=someone(face(i+30),'bile');cast[i*2]=statue(r,['tallaus','kumijalka','aallot','humppa'][i%4],.4+i*.13);cast[i*2+1]=statue({...r,hold:undefined},'cheer',.2+i*.1)};
 function statues(){for(let i=0;i<8;i++)if(!cast?.[i*2])pose(i);mass=cast.map(g=>{const o=new T.InstancedMesh(g,flesh,60);o.count=0;o.frustumCulled=false;return hold(o)})}
 // ---- kerättävät
 const tokens=new Map(),pins=new Map(),disc=new T.CircleGeometry(.62,24).rotateX(-PI/2);own.push(disc);
 function token(e){if(!tokens.has(e)){const map=canvas(128,152,g=>{g.fillStyle='#7a2f9a';g.beginPath();g.moveTo(64,150);g.lineTo(38,108);g.arc(64,62,56,2.2,.94);g.closePath();g.fill();g.fillStyle=e==='✨'?'#ffd84a':e==='🏮'?'#ffb06a':'#ff9ad8';g.beginPath();g.arc(64,62,51,0,7);g.fill();g.fillStyle='#fff6dc';g.beginPath();g.arc(64,62,42,0,7);g.fill();g.font='50px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1838';g.fillText(e,64,66)}),m=new T.SpriteMaterial({map,color:map?0xffffff:0xffd84a,depthTest:false,transparent:true,toneMapped:false});if(map)own.push(map);own.push(m);tokens.set(e,m)}return tokens.get(e)}
 const keeper=k=>recipe({type:'x',name:'holder'+floor(k.x),L:k.holder},0,mk);
 function pin(k){const g=new T.Group(),s=new T.Sprite(token(k.e)),d=new T.Mesh(disc,glowM);s.center.set(.5,0);s.scale.set(.82,.97,1);s.renderOrder=20;d.position.y=.06;g.add(d,s);g.position.set(X(k.x),0,Z(k.y));let who=null;if(k.holder){who=folk(keeper(k));who.root.position.copy(g.position);who.root.rotation.y=PI/4;hold(who.root)}hold(g);return{g,s,who,off(){g.removeFromParent();if(who){who.root.removeFromParent();who.dispose()}}}}
 const glowM=new T.MeshBasicMaterial(additive(0xffe08a,.5,{map:soften}));own.push(glowM);
 // ---- merkit: tahtirengas, osumarenkaat, seuraava kohde
 const thin=new T.RingGeometry(.9,1,40).rotateX(-PI/2),beat=new T.Mesh(thin,basic(.8,{depthTest:false,color:0x7dff6a})),aimR=new T.Mesh(new T.RingGeometry(.36,.42,32).rotateX(-PI/2),basic(.6,{depthTest:false,color:0xffffff})),hits=[0,1,2].map(()=>new T.Mesh(thin,basic(0,{depthTest:false})));own.push(thin,aimR.geometry);for(const o of [beat,aimR,...hits]){o.renderOrder=12;o.visible=false;hold(o)}
 const tube=new T.CylinderGeometry(1,1,1,24,1,true).translate(0,.5,0),fadeC=[];for(let i=0;i<tube.attributes.position.count;i++){const k=1-tube.attributes.position.getY(i);fadeC.push(k,k,k)}tube.setAttribute('color',new T.Float32BufferAttribute(fadeC,3));own.push(tube);
 const goals=[0xffb347,0x4fc3ff].map(c=>{const o=new T.Mesh(tube,basic(.5,{color:c,vertexColors:true,side:T.DoubleSide}));o.scale.set(.62,1.5,.62);o.visible=false;o.renderOrder=3;return hold(o)});
 // ---- valot: lähimmät lamput, lavan pesuvalot ja pelaajan oma hehku
 const spots=Array.from({length:high?4:2},()=>hold(new T.PointLight(0xffffff,0,8,1.6))),wash=[-1,1].map((k,i)=>hold(new T.PointLight(NEON[i],0,16,1.3))),mine=hold(new T.PointLight(0xffe8d0,3,6,1.4));
 const cone=new T.CylinderGeometry(.07,.8,1,16,1,true).translate(0,-.5,0),fade=[];for(let i=0;i<cone.attributes.position.count;i++){const k=Math.pow(1+cone.attributes.position.getY(i),1.5);fade.push(k,k,k)}cone.setAttribute('color',new T.Float32BufferAttribute(fade,3));own.push(cone);
 const beams=Array.from({length:high?6:4},()=>{const o=hold(new T.Mesh(cone,basic(0,{vertexColors:true,side:T.DoubleSide})));o.renderOrder=4;o.frustumCulled=false;return o}),line=new T.CylinderGeometry(.018,.018,1,5,1,true).translate(0,-.5,0);own.push(line);const lasers=Array.from({length:high?8:4},()=>{const o=hold(new T.Mesh(line,basic(0)));o.renderOrder=4;o.frustumCulled=false;return o});
 const haze=Array.from({length:high?7:3},()=>{const m=new T.SpriteMaterial({map:soften,color:0xcabfff,transparent:true,opacity:0,depthWrite:false});own.push(m);const o=hold(new T.Sprite(m));o.renderOrder=3;return o});
 const flies=(p.deco?.ff||[]).slice(0,high?26:10).map(f=>{const m=new T.SpriteMaterial(additive(0xd0ff80,0,{map:soften}));own.push(m);const o=hold(new T.Sprite(m));o.scale.setScalar(.34);return{o,m,f}});

 const el=.63,axis=new T.Vector3(cos(el)*Math.SQRT1_2,sin(el),cos(el)*Math.SQRT1_2),right=new T.Vector3(Math.SQRT1_2,0,-Math.SQRT1_2),aim=new T.Vector3(),v=new T.Vector3(),v2=new T.Vector3(),down=new T.Vector3(0,-1,0),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),one=new T.Vector3(),col=new T.Color();
 let half=9,tall=6,time=0,first=true,heading=PI,scan=0,shown=[],far=[],lx=0,lz=0,danceT=0,rings=0,combo=0;
 function resize(w,h){half=w<600?max(5.2,4.6*w/h):max(9,6*w/h);tall=half*h/w;camera.left=-half;camera.right=half;camera.top=tall;camera.bottom=-tall;first=true;frame(1,0)}
 function frame(k,roll){aim.lerp(v.set(player.x,.9,player.z),k);camera.position.copy(aim).addScaledVector(axis,60);camera.up.set(0,1,0);camera.lookAt(aim);if(roll)camera.rotateZ(roll);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 // Onko maan kohta kuvassa? Laskee kameran suunnissa ilman projisointia.
 const seen=(x,z,m)=>{const a=x-aim.x,b=z-aim.z;return abs((a-b)*Math.SQRT1_2)<half+m&&abs((a+b)*Math.SQRT1_2*sin(el))<tall+m+1};
 function people(dt,ce,on,bp){
  scan-=dt;if(scan<=0||first){scan=.3;const all=[];p.npcs.forEach((n,i)=>{const x=X(n.x),z=Z(n.type==='d'?n.hy:n.y);if(n.type==='d'&&(n.w||0)>(p.wave||0)||!seen(x,z,1.5))return;all.push({n,i,x,z,d:hypot(x-player.x,z-player.z)-(n.type==='d'?0:20)})});all.sort((a,b)=>a.d-b.d);shown=all.slice(0,MAX);far=all.slice(MAX);const keep=new Set(shown.map(a=>a.n));for(const n of [...crew.keys()])if(!keep.has(n))leave(n);
   if(far.length&&!mass)statues();if(mass){const count=mass.map(()=>0);for(const f of far){const k=(f.i*5%8)*2+(ce>.6&&f.i%3===0?1:0);f.k=k;f.at=count[k]<60?count[k]++:-1}mass.forEach((o,i)=>o.count=count[i])}}
  let made=0;const lim=boot?40:2;
  for(const {n,i} of shown){let c=crew.get(n);if(!c){if(made>=lim||!p.npcs.includes(n))continue;made++;c={rig:enlist(n,i),x:X(n.x),z:Z(n.y),ry:null,wait:0};if(n.sg)c.sign=signOf(n);crew.set(n,c)}
   const d=n.type==='d',x=X(d?n.hx:n.x),z=Z(d?n.hy:n.y),o=c.rig.root,dx=x-c.x,dz=z-c.z,sp=dt>0?hypot(dx,dz)/dt:0;c.x=x;c.z=z;c.sp=c.ry===null||d?0:c.sp*.8+.2*min(5,sp);
   let face,act=null;if(d){const s=stages.reduce((a,b)=>hypot(b.x-x,b.z-z)<hypot(a.x-x,a.z-z)?b:a);face=Math.atan2(s.x-x,s.z-z)+.55*sin(n.ph*3+time*.13);act=n.sg?(ce>.3?'cheer':'wave'):danceAct(n,ce,on)}
   else if(c.sp>.15)face=Math.atan2(dx,dz)||c.ry;
   else{const near=hypot(player.x-x,player.z-z);face=near<5?Math.atan2(player.x-x,player.z-z):PI/4+sin(n.ph);act=n.type==='thirst'?'raapii':n.type==='client'?'wave':n.type==='tale'||n.type==='philo'?'selitys':n.type==='cook'?'juoma':near<3.6&&n.talk?'wave':n.type==='bounce'||n.type==='guard'||n.type==='cop'?'kädetristissä':'katselu'}
   if(face===undefined||face!==face)face=c.ry??0;if(c.ry===null)c.ry=face;else{const k=face-c.ry;c.ry+=Math.atan2(sin(k),cos(k))*(1-Math.exp(-7*dt))}
   o.position.set(x,0,z);o.rotation.y=c.ry;c.rig.step(dt,c.sp>.15?c.sp:0,n.type==='dog'?undefined:act,(n.ph||0)/7,d?bp+(n.ph>5?.5:0):undefined);
   if(c.sign)c.sign.root.position.set(x,(c.rig.height||1.8)+.55+.07*abs(sin(bp*PI))*(on?1:0),z)}
  boot=false;
  if(mass&&far.length){const hop=on?.04+.16*ce:0;for(const f of far){if(f.at<0)continue;const s=stages[0];m4.compose(v.set(f.x,hop*abs(sin((bp+(f.i%2)*.5)*PI)),f.z),q4.setFromEuler(e3.set(0,Math.atan2(s.x-f.x,s.z-f.z)+.5*sin(f.i),0)),one.set(1,1,1));mass[f.k].setMatrixAt(f.at,m4)}for(const o of mass)o.instanceMatrix.needsUpdate=true}
 }
 function marks(ce,on,bp,floor3,next,side){
  const u=((bp%1)+1)%1;beat.visible=aimR.visible=floor3&&on;if(beat.visible){beat.position.set(player.x,.09,player.z);aimR.position.copy(beat.position);beat.scale.setScalar(.4+(1-u)*.95);beat.material.opacity=.3+.6*u}
  hits.forEach((o,i)=>{const r=p.rings?.[i];o.visible=!!r;if(!r)return;const k=r.t/.6;o.position.set(X(r.x),.1,Z(r.y));o.scale.setScalar(.3+k*(r.g?1.9:1.2));o.material.color.set(r.g?0xffd84a:0x7dff6a);o.material.opacity=(1-k)*.9});
  [next,side].forEach((g,i)=>{const o=goals[i],ok=g&&!(i&&side===next)&&!(p.dark&&!p.lamp)&&!(p.smoke>0);o.visible=!!ok;if(ok){o.position.set(X(g.x),.03,Z(g.y));o.material.opacity=.42+.16*sin(time*3+i)}});
  const alive=new Set(p.picks);for(const [k,o] of pins)if(!alive.has(k)){o.off();pins.delete(k)}
  for(const k of p.picks){let o=pins.get(k);if(!o){if(!seen(X(k.x),Z(k.y),4))continue;pins.set(k,o=pin(k))}const vis=!(k.far&&hypot(k.x-p.x,k.y-p.y)>140);o.g.visible=vis;if(o.who)o.who.root.visible=vis;if(!vis)continue;o.g.position.set(X(k.x),0,Z(k.y));o.s.position.y=(k.holder?2.05:.35)+.09*sin(time*3+k.x);o.who?.step(dtNow,0,'wave',.2)}
 }
 let dtNow=0;
 // Väki valmiiksi ennen kuin paikka näkyy: ensin lähimmät, sitten muut, takarivin patsaat ja kerättävien vartijat.
 const crowd=p.npcs.map((n,i)=>({n,i,d:hypot(n.x-p.x,n.y-p.y)})).sort((a,b)=>a.d-b.d),met=new Set();
 const prep=queue([...crowd.filter(({n,i})=>{const k=variant(n,i);if(n.type==='dog'||k&&met.has(k))return false;if(k)met.add(k);return true}).map(({n,i})=>()=>tailor(recipe(n,i,mk))),
  ...p.picks.filter(k=>k.holder).map(k=>()=>tailor(keeper(k))),...(p.npcs.length>MAX*1.5?[0,1,2,3,4,5,6,7].map(i=>()=>pose(i)).concat(()=>{if(!mass)statues()}):[]),
  // Yksi hahmo ja kerättävä paikalle, jotta niidenkin pinnat käännetään ajoissa
  ()=>{player.set(X(p.x),0,Z(p.y));frame(1,0);people(0,.3,true,0)},()=>{for(const k of p.picks)if(!pins.has(k)&&pins.size<3)pins.set(k,pin(k))}]);
 function lights(ce,on,bp,dawn){
  const pulse=on?1-((bp%1)+1)%1:0,calm=rfx(),b=calm?.35:pulse*pulse,s=stages.reduce((a,q)=>hypot(q.x-player.x,q.z-player.z)<hypot(a.x-player.x,a.z-player.z)?q:a),k=s.small?.42:1,bars=floor(bp/4);
  const near=lamps.map(l=>[l,hypot(l.p.x-player.x,l.p.z-player.z)]).sort((a,q)=>a[1]-q[1]);spots.forEach((o,i)=>{const l=near[i]?.[0];if(!l){o.intensity=0;return}o.position.copy(l.p);o.color.set(l.c);o.distance=l.r*1.5;o.intensity=l.w*(M.indoor?9:15)*(1-dawn*.7)*(1+.08*sin(time*11+i*2))*max(0,min(1,(15-near[i][1])/5))});
  wash.forEach((o,i)=>{o.position.set(s.x+(i?1:-1)*2.4*k,2.6+k,s.z+(s.small?1.4:3.6));o.color.set(NEON[(bars+i*2)&3]);o.intensity=on?(s.small?10:34)*(.45+.4*ce+.5*b)*(1-dawn*.6):0});
  mine.position.set(player.x,2.1,player.z);mine.intensity=(p.lamp?20:p.dark?1.2:4)*(1-dawn*.6);mine.distance=p.lamp?11:6;
  const dim=p.dark&&!p.lamp?.62:1;hemi.intensity=L.hemi[2]*(on?1:.62)*(1+.35*dawn)*dim;sun.intensity=L.sun[1]*(on?1:.75)*(1+1.1*dawn);sun.color.copy(sunC).lerp(dawnSun,dawn);sky.copy(night).lerp(dawnC,dawn*.75);sun.position.copy(player).add(sunOff);sun.target.position.copy(player);
  shared.uv.value=on?.38+.3*ce+.12*b:.12;
  pads.forEach((f,i)=>{if(f.mt)f.mt.forEach((m,j)=>m.emissive.set(NEON[(j+bars)&3]).multiplyScalar(on?.06+(.12+.5*ce)*(j===(floor(bp)&3)?.5+.5*b:.22):.01));else{f.ring.material.color.set(NEON[(bars+i)&3]);f.ring.material.opacity=on?.15+.5*ce*(.4+.6*b):.05;f.ring.scale.setScalar(f.r*(1+.05*b))}});
  beams.forEach((o,i)=>{const n=beams.length;o.visible=on;if(!on)return;o.position.set(s.x+(i/(n-1)-.5)*2*s.wide,s.top,s.z+(s.small?.2:.9));const w=calm?.25*sin(i*2):.75*sin(time*(.5+i*.11)+i*1.3);v.set(w+(s.small?0:.12*(i-n/2)),-1,.55+.4*sin(time*.4+i*2)).normalize();o.quaternion.setFromUnitVectors(down,v);o.scale.set(s.small?.7:1.25,s.top/-v.y,s.small?.7:1.25);o.material.color.set(NEON[(i+bars)&3]);o.material.opacity=min(.6,(.1+.3*ce)*(.6+.5*b))*(1-dawn*.7)});
  const zap=on&&!calm&&LASER[M.v]&&ce>(M.v==='forest'?.5:.38);lasers.forEach((o,i)=>{o.visible=!!zap;if(!zap)return;const n=lasers.length,a=(i/(n-1)-.5)*1.9+.45*sin(time*.8+i*.4),up=.06+.2*sin(time*.6+i*.8);o.position.set(s.x+(i-(n-1)/2)*.35*k,s.top-.3,s.z+.9);v.set(sin(a),up-.12,cos(a)).normalize();o.quaternion.setFromUnitVectors(down,v);o.scale.set(1,s.small?6:24,1);o.material.color.set(LASER[M.v]);o.material.opacity=min(.8,.2+.4*ce+.2*b)*(1-dawn*.8)});
  haze.forEach((o,i)=>{const r=(2.4+i%3*.9)*(s.small?.55:1);o.position.set(s.x+4.4*k*sin(i*2.4+time*(.05+i*.01)),.7+.25*sin(time*.3+i),s.z+(1.5+(i*2.3)%6.5)*k);o.scale.set(r*2,r,1);o.material.color.set(NEON[(i+bars)&3]).lerp(col.set(0xffffff),.55);o.material.opacity=(M.v==='livingroom'?.05:.09+.05*ce)*(on?1:.4)+(p.smoke>0?.16:0)});
  flies.forEach(({o,m,f})=>{o.position.set(X(f.x+sin(time*.6+f.ph)*30),.7+.4*sin(time*.7+f.ph*2),Z(f.y+cos(time*.45+f.ph*1.3)*20));m.opacity=(.1+.75*max(0,sin(time*2+f.ph*3)))*(1-dawn)});
 }
 function draw(renderer,{dt=0,ce=p.ce??.3,next=null,side=null,floor3=false,still=false}={}){
  dtNow=dt;time+=dt;grow();const on=!p.genOff,bp=p.time*BPS,x=X(p.x),z=Z(p.y),dx=x-lx,dz=z-lz,sp=first||dt<=0?0:min(6.5,hypot(dx,dz)/dt);lx=x;lz=z;if(sp>.05)heading=Math.atan2(dx,dz);player.set(x,0,z);
  if((p.rings?.length||0)>rings||p.combo>combo)danceT=1.6;rings=p.rings?.length||0;combo=p.combo||0;danceT-=dt;const dancing=danceT>0&&sp<.3;hero.animate(time,dt,sp>.05?sp:0,heading,false,dancing?(p.combo>7?'cheer':'dance'):p.sek>78&&sp<.05?'venytys':null,bp);crate.root.visible=p.crate===1;
  const wob=rfx()?0:max(0,p.sek-40)/60;frame(first?1:1-Math.exp(-6*dt),wob*.05*sin(time*1.1)+(p.fx?.dbl>0&&!rfx()?.03*sin(time*2):0));
  const dawn=p.mode==='guest'?max(0,min(1,(p.night-.7)/.35)):0;
  people(dt,ce,on,bp);marks(ce,on,bp,floor3,next,side);lights(ce,on,bp,dawn);
  const env={night:1-dawn,beat:on?max(0,1-(bp%1+1)%1):0,look:{yaw:.25*sin(time*.4),pitch:.05}};shared.time.value=time;for(const l of live)if(l.x===0&&l.z===0||hypot(l.x-player.x,l.z-player.z)<(l.r||14))l.tick(rfx()?time*.4:time,env);
  for(const s of stages)if(s.dj){s.dj.root.visible=hypot(s.x-player.x,s.z-player.z)<18;if(s.dj.root.visible)s.dj.step(dt,0,on?'dj':'raapii',0,bp)}
  for(const {b,arm} of gates)if(arm)arm.rotation.z=T.MathUtils.damp(arm.rotation.z,b.open?1.35:0,5,dt);
  first=false;
  // Esteisiin aukeaa reikä pelaajan kohdalle
  const was=[shared.radius.value,shared.avatar.value.clone()];v.copy(player);v.y+=.9;v.project(camera);const cv=renderer.domElement;shared.avatar.value.set((v.x+1)*cv.width/2,(v.y+1)*cv.height/2,(v.z+1)/2-.5/160);shared.radius.value=1.45*cv.height/(camera.top-camera.bottom);
  try{renderer.render(scene,camera)}finally{shared.radius.value=was[0];shared.avatar.value.copy(was[1]);shared.uv.value=0}
 }
 const project=(x,y,h=0)=>{v.set(X(x),h,Z(y)).project(camera);return[(v.x+1)/2,(1-v.y)/2]};
 function floorAt(a,b){ray.setFromCamera({x:2*a-1,y:1-2*b},camera);return ray.ray.intersectPlane(flat,v2)?{x:v2.x*K+M.w/2,y:v2.z*K+M.h/2}:null}
 const headOf=n=>crew.get(n)?.rig.height||1.8;
 function dispose(){for(const n of [...crew.keys()])leave(n);for(const l of pool.values())for(const r of l){r.root.removeFromParent();r.dispose()}for(const o of pins.values())o.off();for(const s of stages)s.dj?.dispose();hero.dispose?.();const keep=new Set(Object.values(mats));scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose();for(const m of [o.material].flat())if(!keep.has(m)&&m!==flesh){m.map?.dispose();m.dispose()}}});for(const o of own)o.dispose();sun.shadow.map?.dispose?.();scene.clear()}
 return{scene,camera,prep,resize,draw,project,ground:floorAt,headOf,dispose,get people(){return crew.size},get crowd(){return far.length}};
}

// Kytkentä peliin: sama kaava kuin keikalla ja opastusmatkalla (gig.js, trip.js).
export function installParty({base,layer,prepare,restore,enabled}){
 const panel=document.createElement('div'),stageEl=base.parentElement;panel.id='trial-party';panel.hidden=true;base.before(panel);
 addCss(`#stage.party3d{isolation:isolate}#stage.party3d #cv{background:transparent;image-rendering:auto}#trial-party{position:absolute;overflow:hidden;border-radius:12px;z-index:-1;background:#0b0718}#trial-party[hidden]{display:none}
 #stage #trial-party canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;border-radius:0;outline:0}`);
 let view,state,cv,failed=false,bugs=0,dirty=true,scale=1,ready=null;
 new ResizeObserver(()=>{dirty=true}).observe(base);
 const here=()=>enabled()&&screen==='party'&&!!P,rfx=()=>typeof SETTINGS!=='undefined'&&!!SETTINGS.reduceFx,mob=()=>typeof MB!=='undefined'&&!!MB;
 PA_3D.draw=overlay;
 const tap=SCREENS.party.pointer;SCREENS.party.pointer=function(x,y){return tap.call(this,x*W/base.width,y*H/base.height)}; // kankaan tarkkuus vaihtelee
 function finish(){PA_3D.odota=false;ready=null;panel.hidden=true;panel.style.filter='';stageEl.classList.remove('party3d');PA_3D.iso=null;if(base.width!==W){base.width=W;base.height=H}if(cv){if(cv.parentNode===panel)layer.prepend(cv);cv=null;restore()}view?.dispose();view=state=null}
 function update(dt){
  if(!here()){if(view)finish();return}
  if(state!==P)finish();const renderer=prepare(dirty);if(!renderer)return;
  if(!view){state=P;view=partyView(P,{high:renderer.shadowMap.enabled,rfx,mk:mkLook,t:LL,artist:paArt});ready=preload(view);dirty=true;window.CR_3D?.warm?.()}
  if(dirty){const r=base.getBoundingClientRect(),s=stageEl.getBoundingClientRect();Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height);scale=max(1,min(2.5,r.width/W*Math.min(3,devicePixelRatio||1)));dirty=false}
  if(PA_3D.odota=!ready(renderer))return;
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Bileet 3D','Party 3D'))}
  const nx=paTg(paNext()),side=paTg(P.tasks.find(k=>!k.done&&k.opt&&paTg(k)));
  view.draw(renderer,{dt:dlg?0:min(.05,dt),next:nx,side,floor3:onFloor()&&!dlg});
  // Sekavuus värjää kuvan, tuplakuva pehmentää sen
  const hs=max(P.sek,P.fx.col>0?70:0),f=rfx()?'':(hs>40?`hue-rotate(${Math.round(P.time*40*hs/50)%360}deg) saturate(${(1+hs/60).toFixed(2)}) `:'')+(P.fx.dbl>0?'blur(1.4px)':'');if(panel.style.filter!==f)panel.style.filter=f;
  panel.hidden=false;stageEl.classList.add('party3d');PA_3D.iso=iso;
 }
 const iso={point:(x,y)=>{const [a,b]=view.project(x,y);return[a*W,b*H]},from:(a,b)=>{const q=view.ground(a/W,b/H);return q?[q.x,q.y]:[P.x,P.y]}};
 // Tekstit, kuplat, sää ja mittarit läpinäkyvälle kankaalle. Tarkkuus seuraa näytön kokoa.
 function overlay(p){
  if(!view)return;const g=cx,t=p.time,M=p.M,w=Math.round(W*scale),h=Math.round(H*scale);if(base.width!==w||base.height!==h){base.width=w;base.height=h}
  g.save();g.setTransform(w/W,0,0,h/H,0,0);g.globalAlpha=1;g.filter='none';g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
  const at=(x,y,up)=>{const [a,b]=view.project(x,y,up);return[a*W,b*H]},near=(o,d)=>hypot(o.x-p.x,o.y-p.y)<d,on=!p.genOff,guest=p.mode==='guest',[sx,sy]=at(p.x,p.y,0),inside=(x,y)=>x>-40&&x<W+40&&y>-20&&y<H+30;
  if(!dlg){
   for(const k in M.poi){const o=M.poi[k];if(!o.n||!near(o,430))continue;const [x,y]=at(o.x,o.y,M.indoor?1.9:2.5);if(inside(x,y)){g.globalAlpha=near(o,150)?1:.72;label(paTx(o.n),x,y,near(o,150)?13:11.5);g.globalAlpha=1}}
   for(const s of M.stages){if(s.small)continue;const [x,y]=at(s.x,s.y-50,5.1);if(inside(x,y)&&(x<W-300||y>110))label(paTx(s.n),x,max(56,y),13,s===M.booth&&p.stageKnown&&!guest?'#ffd84a':'#fff')}
   for(const z of M.dark){const [x,y]=at(z.x+z.w/2,z.y+z.h/2,.2);if(inside(x,y))label(paTx(z.n),x,y,12,'#b8a8e4')}
   for(const n of p.npcs){if(n.type==='d'||!near(n,480))continue;const [x,y]=at(n.x,n.y,view.headOf(n)+.38);if(!inside(x,y))continue;const d=hypot(n.x-p.x,n.y-p.y);
    if(n.type==='dog'){if(n.talk)bubble(g,x,y+14,'!','#7dff6a');continue}
    if(n.stay){if(n.talk)bubble(g,x,y,n.type==='promo'?'€':n.type==='artist'?'♪':n.type==='thirst'?'💧':n.type==='bounce'?(p.pass?'✓':'X'):n.type==='legend'?'★':'!',n.type==='bounce'&&!p.pass||n.type==='nb'||n.type==='cop'?'#ff5f7a':n.type==='legend'?'#ffd84a':'#7dff6a');else if(n.q&&!n.q.done)bubble(g,x,y,'…','#4fc3ff');if(n.talk&&d<140)label(paTx(n.name),x,y-17,11.5,'#ffd84a')}
    else if(n.msg)bubble(g,x,y,'✉','#4fc3ff');
    else if(n.cd<=0&&d<230&&(n.type!=='guard'||p.sek>45))bubble(g,x,y,n.type==='fan'?'♥':n.type==='f'||n.type==='guard'?'!':'?',n.type==='f'?'#ffd84a':n.type==='fan'?'#ff7ad1':n.type==='guard'?'#ff5f7a':'#c66bff')}
   // Suuntanuolet pelaajan ympärillä: oranssi = seuraava tehtävä, sininen ontto = sivutehtävä
   const nx=paTg(paNext()),side=paTg(p.tasks.find(k=>!k.done&&k.opt&&paTg(k))),blind=p.dark&&!p.lamp||p.smoke>0;
   if(blind){if(nx||side)label('?',sx,sy-104,18,'#ffb347')}else for(const [tg,c,open] of [[nx,'#ffb347',0],[side!==nx?side:null,'#4fc3ff',1]]){if(!tg||near(tg,70))continue;const [x,y]=at(tg.x,tg.y,0),a=Math.atan2(y-sy,x-sx),R=open?74:62;g.save();g.translate(sx+cos(a)*R,sy-26+sin(a)*R*.72);g.rotate(a);g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(20,10,34,.85)';g.fillStyle=open?'rgba(20,10,34,.7)':c;g.beginPath();g.moveTo(15,0);g.lineTo(-8,-10);g.lineTo(-3,0);g.lineTo(-8,10);g.closePath();g.stroke();g.fill();if(open){g.lineWidth=2;g.strokeStyle=c;g.stroke()}g.restore()}
  }
  if(p.hid&&!dlg){const y=sy-104+5*sin(t*5);g.fillStyle='#ffe07a';g.strokeStyle='rgba(20,10,34,.85)';g.lineWidth=3;g.lineJoin='round';g.beginPath();g.moveTo(sx-10,y-12);g.lineTo(sx+10,y-12);g.lineTo(sx,y+2);g.closePath();g.stroke();g.fill()} // pelaaja löytyy väkijoukosta
  for(const k of p.conf){g.globalAlpha=min(1,k.l*2.5);g.fillStyle=k.c;g.fillRect(sx+(k.x-p.x)*1.1,sy-30+(k.y-p.y)*1.1,5,5)}g.globalAlpha=1;
  const dawn=guest?max(0,min(1,(p.night-.7)/.35)):0;
  paVeil(g,p,t,dawn*.55,on||p.dark,sx,sy-30);paHud(g,p,sx,sy+10,dawn);g.restore();
 }
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=++bugs>2;finish();console.warn('Bileet 3D',e)}});
}
