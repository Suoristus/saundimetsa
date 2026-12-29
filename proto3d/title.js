// Päävalikko 3D:nä: Saundimetsä-logo, laserit, revontulet, järvi, mökki ja metsälava tanssijoineen.
// Valikon napit ja tekstit ovat pelin omia (js/meta.js). Tämä piirtää taustan ja asettaa logon paikalle, jossa kuvalogo olisi.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,shared} from './astra-kit.js';
import {blend,uv} from './puppet.js';
import {folk} from './folk.js';
import {fromLook,heroLook,someone} from './folk-cast.js';
import {critters} from './critters.js';
import {cottage} from './shopfront.js';
import {RAIN,mushroom} from './trip-worlds.js';
import {FEET,LAMPS,gear,heavens,lift,meadow,meter,spruce,swirl,toadstools} from './title-metsa.js';
import {logo} from './logo.js';

const {sin,cos,abs,min,max,PI,floor}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k;
const FOV=46,CAM=[0,2.5,13.5],AIM=[0,3.6,0];
function stage(){return sculpt(s=>{const k=s.p,wood=[0x8a5a3a,0x9c6a44];for(let i=0;i<14;i++)k.box(wood[i&1],-2.6+i*.4,.42,0,.38,.12,3.0);k.box(0x4a3040,0,.18,1.42,5.6,.36,.08);for(let i=0;i<9;i++)s.g.put(geo.ball(1),RAIN[i%7],-2.4+i*.6,.44,1.52,.05);
  for(const [x,z] of[[-2.5,-1.3],[2.5,-1.3],[-2.5,1.3],[2.5,1.3]])k.tube(0x6a4634,[[x,.4,z],[x*1.03,2.2,z],[x*.94,4.1,z*.9]],.12,.08,6,8);
  // Purjekatto ja takakangas
  s.u.sheet(48,30,(u,v)=>{const a=(u-.5)*5.6,b=(v-.5)*3.4;return[a,4.55-.55*Math.pow(abs(u-.5)*2,2)-.35*Math.pow(abs(v-.5)*2,2)+.35*cos(u*PI*4)*.3,b]},(u,v)=>{const a=Math.atan2(v-.5,u-.5),r=Math.hypot(u-.5,v-.5);return blend(RAIN[floor((a/TAU*3+r*6+9)*7/3)%7],0x2a1450,.35)});
  s.u.sheet(56,40,(u,v)=>[(u-.5)*4.8,.55+3.3*v,-1.25+.10*sin(u*14)],(u,v)=>{const x=(u-.5)*1.5,y=v-.5,r=Math.hypot(x,y),a=Math.atan2(y,x),n=floor(r*9+.5*sin(a*8));return blend([0x2a1466,0x7a2ad8,0xe04fb0,0xffb04a,0xffd86a,0x38c8d8][(n+12)%6],0x1c0f40,.45)});
  // Kaiuttimet
  for(const d of[-1,1])for(let i=0;i<3;i++){const y=.75+i*.95,x=d*3.35;k.box(0x211b33,x,y,.3,1.15,.92,.9);for(const [a,b,r] of i<2?[[0,0,.36]]:[[-.27,0,.21],[.27,0,.21]]){const c=s.move(x+a,y+b,.77,q=>{q.p.put(geo.cyl(.5,18),0x4c4468,0,0,0,[r,.10,r],PI/2);q.u.put(geo.ring(.07,18),i<2?0x4fe0ff:0xff5fb0,0,0,.03,r*1.05);q.p.put(geo.ball(1),0x8a80a8,0,0,.03,[r*.36,r*.36,r*.2])});s.tick((t,e)=>c.scale.setScalar(1+.10*e.beat))}}
  k.box(0x3a2350,0,1.02,.35,2.1,.95,.7);k.box(0x5a3a7a,0,1.53,.35,2.3,.09,.85);s.g.box(0x7dff6a,0,1.30,.71,1.7,.05,.02);s.g.box(0xff5fb0,0,1.05,.71,1.3,.05,.02);s.g.box(0x4fc3ff,0,.80,.71,.9,.05,.02);
  for(const d of[-1,1]){const p=s.move(d*.62,1.60,.35,q=>{q.p.put(geo.cyl(1,20),0x15101f,0,0,0,[.29,.04,.29]);q.u.put(geo.ring(.04,20),d>0?0x7dff6a:0xffb347,0,.025,0,.22,PI/2)});s.tick(t=>{p.rotation.y=-t*3})}
 })}
export function titleView({look=null,high=true,rfx=false}={}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1.6,.1,150),models=[],people=[];cam.position.set(...CAM);scene.add(cam);scene.fog=new T.Fog(0x12284e,15,52);
 const far=heavens(),land=meadow(high),u=land.u;scene.add(far.sky,far.water,land.o);
 const add=(m,x,y,z,ry=0,k=1)=>{m.root.position.set(x,y,z);m.root.rotation.y=ry;m.root.scale.setScalar(k);scene.add(m.root);models.push(m);return m.root};
 // Puut kehystävät: mökin ja lavan edusta jää auki
 add(sculpt(s=>{const r=seeded(23);
  for(let i=0;i<(high?46:26);i++){const side=i&1?-1:1,x=side*(4.6+13*r()),z=-2.5-5.5*r();if(abs(x)<13.5&&z>-6.4)continue;spruce(s,x,lift(x,z)-.1,z,4.2+3.6*r()+(abs(x)>10?1.2:0),i,high,i%5===0)}
  for(const [x,z,h] of[[-13.2,-.6,7.6],[13.4,-.4,7.2],[-15.5,-3,8.8],[15.8,-3,8.4],[-5.4,-7.6,4.6],[5.2,-7.8,4.9],[-9.6,-7.4,6.6],[10,-7.4,6.9]])spruce(s,x,lift(x,z)-.1,z,h,floor(h*10),high,0);
  for(let i=0;i<(high?26:14);i++){const x=(r()<.5?-1:1)*(1.9+9*r()),z=8.5-13*r();mushroom(s,x,lift(x,z),z,.18+.42*r()*r(),RAIN[floor(r()*7)],i)}
  for(let i=0;i<(high?330:130);i++){const x=(r()-.5)*24,z=9.2-15*r()*r(),h=.12+.22*r(),y=lift(x,z);if(abs(x-1.2*sin(z*.35))<1.25)continue;for(let j=0;j<3;j++)s.p.beam(blend(0x1f6a50,0x6fd07a,r()),[x+(j-1)*.05,y-.02,z],[x+(j-1)*.05+.16*(r()-.5),y+h*(.7+.5*r()),z],.018,.1,3);if(i%5===0)s.g.put(geo.ball(0),RAIN[i%7],x,y+h+.05,z,.036)}
 }),0,0,0);
 // Kuu: hymyilevä sirppi logon vasemmalla puolella
 const moon=add(sculpt(s=>{const P=[];for(let i=0;i<=26;i++){const a=PI*.36+i/26*PI*1.28;P.push(cos(a)*2,sin(a)*2)}for(let i=0;i<=26;i++){const a=PI*1.52-i/26*PI*1.04;P.push(.72+cos(a)*1.62,sin(a)*1.62)}s.g.plate(P,.35,0xfff0b8);s.p.put(geo.ball(1),0x4a3a6a,-1.42,.32,.38,[.09,.16,.05]);s.p.put(geo.ring(.18,10,PI),0x4a3a6a,-1.32,-.42,.38,[.24,.18,.2],0,0,PI);s.g.put(geo.ball(1),0xffb0a0,-1.62,-.15,.36,[.16,.10,.05])}),-11,12.5,-30,.15,1.15);moon.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})});moon.position.set(0,0,0);const sickle=new T.Group();scene.add(sickle);sickle.add(moon);
 // Mökki, lava ja väki
 const left=new T.Group(),right=new T.Group();scene.add(left,right);
 {const m=sculpt(s=>cottage(s,false,'summer'));left.add(m.root);models.push(m)}
 {const m=stage();right.add(m.root);models.push(m)}
 const join=(group,recipe,x,y,z,ry,act,size=1)=>{const f=folk(recipe);f.root.position.set(x,y,z);f.root.rotation.y=ry;group.add(f.root);people.push({f,act,ph:people.length*.37,y});return f};
 let me;try{me=heroLook(look)}catch{me=heroLook(null)}join(right,{...me,gear:(me.gear||[]).filter(g=>g[0]!=='reppu'&&g!=='bag'&&g[0]!=='bag')},0,.48,-.42,0,'dj');
 const party=new T.Group();scene.add(party);
 // [hahmo, puoli, 0 = valikon vieressä … 1 = reunassa, z, katse]
 const crowd=[[someone(37,'bile'),-1,.10,2.3,.7],[someone(82,'bile'),1,.12,2.5,-.6],[fromLook(null,'mohikaani'),-1,.62,1.2,.8],[fromLook(null,'liekki'),1,.90,1.5,-.9],[someone(158,'bile'),1,.02,-2.2,-.4],[someone(233,'bile'),-1,.0,-2.6,.4]].slice(0,high?6:4);
 for(const [r,side,q,z,ry] of crowd){join(party,{...r,hold:undefined},0,.03,z,ry,'dance');people.at(-1).spot=[side,q,z]}
 const elk=critters.moose({id:'valikko'});elk.root.position.set(-1.9,-.05,-6.0);elk.root.rotation.y=1.2;scene.add(elk.root);const owl=critters.owl({id:'valikko'});owl.root.position.set(-1.0,3.95,-2.0);left.add(owl.root);

 // Kuvan reunat: hehkuvat sienet ja kaiutinpinot kuten alkuperäisessä logokuvassa
 const caps=toadstools(high),edges=[-1,1].map(d=>{const g=new T.Group(),m=sculpt(s=>gear(s,d,high));scene.add(g);m.root.position.set(-d*1.75,0,.15);m.root.rotation.y=-d*.30;g.add(m.root);models.push(m);const e=meter(u.t,u.beat);e.position.set(-d*.92,.62,.215);m.root.add(e);
  const wild=[[.30,-1.0,2.15,-.26,0],[-.42,-.75,1.35,.34,2],[.42,.10,1.25,-.30,1],[-.30,.25,.70,.30,0]].slice(0,high?4:3).map(([x,z,h,lean,c],i)=>{const o=caps.one(h,lean*d,c+(d>0?1:0));o.position.set(d*x,-.05,z);g.add(o);return{o,x:d*x,z,h,c:c+(d>0?1:0),i}});return{d,g,gear:m.root,wild}});
 // Logo kameran edessä. Paikka ja koko tulevat HTML-logon laatikosta.
 const mark=logo(high?1:.75),holder=new T.Group();holder.add(mark.root);cam.add(holder);const front=new T.PointLight(0xffffff,0,1);cam.add(front);
 const D=9,flow=swirl(u.t,u.beat);flow.position.set(0,-1.62,-.45);holder.add(flow);const rays=[],beam=new T.CylinderGeometry(1,.35,1,5,1,true).translate(0,.5,0),flare=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffffff80');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const light=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
 const shader=(c,white)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color().setHex(c,T.LinearSRGBColorSpace)},k:{value:1},w:{value:white}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 c;uniform float k,w;void main(){gl_FragColor=vec4(mix(c,vec3(1.),w*pow(1.-y,2.)),pow(1.-y,1.15)*k);}'});
 // Laserlaitteet: kaksi logon alla, neljä lavan katolla ja yksi pari metsässä
 const emit=(parent,x,y,z,n,colors,len,seed,behind)=>{const src=new T.Group();src.position.set(x,y,z);parent.add(src);const h=new T.Sprite(new T.SpriteMaterial({map:flare,color:colors[0],transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));h.scale.setScalar(behind?.8:1.4);src.add(h);
  for(let i=0;i<n;i++){const c=colors[i%colors.length],o=new T.Group();for(const [w,k] of high?[[.018,1.25],[.050,.42],[.13,.13]]:[[.020,1.3],[.085,.30]]){const m=new T.Mesh(beam,shader(c,k>1?.55:0));m.scale.set(w*(behind?.75:1),len,w*(behind?.75:1));m.userData.k=k;m.renderOrder=3;o.add(m)}src.add(o);rays.push({o,i,n,seed,behind,h})}return src};
 const G=[0x4dff6a,0x2affc8],P=[0xff3fae,0xc05aff],C=[0x3fd8ff,0x7a8aff];
 const boxes=[emit(holder,-1.9,-1.62,-.35,5,G,13,0,1),emit(holder,1.9,-1.62,-.35,5,P,13,2,1)];const kit=sculpt(s=>{for(const d of[-1,1]){s.p.box(0x2a2440,d*1.9,-1.68,-.30,.50,.22,.30);s.g.box(d<0?0x4dff6a:0xff3fae,d*1.9,-1.68,-.14,.32,.05,.02);for(const a of[-1,1])s.p.tube(0x1a1626,[[d*1.9+a*.19,-1.58,-.30],[d*1.9+a*.26,-1.38,-.26],[d*1.9+a*.20,-1.12,-.20]],.018,.018,5,8)}});holder.add(kit.root);
 emit(right,-1.9,4.3,.9,3,C,26,4);emit(right,1.9,4.3,.9,3,P,26,6);emit(scene,-14,5,-14,3,G,34,8);emit(scene,14,5,-14,3,C,34,10);
 // Tulikärpäset
 const N=high?90:45,fp=new Float32Array(N*3),fg=new T.BufferGeometry(),fr=seeded(5),fs=Array.from({length:N},()=>[(fr()-.5)*24,.3+4.5*fr()*fr(),9-14*fr(),fr()*TAU]);fg.setAttribute('position',new T.BufferAttribute(fp,3));const flies=new T.Points(fg,new T.PointsMaterial({map:flare,color:0xe4ff8a,size:.17,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));flies.frustumCulled=false;scene.add(flies);
 const hemi=new T.HemisphereLight(0x9ad8ff,0x3a2a5a,1.15),key=new T.DirectionalLight(0xc8f0ff,1.2),warm=new T.PointLight(0xffb060,26,12,1.5),spot=new T.PointLight(0xff5fc0,30,13,1.4),fill=new T.PointLight(0xffd8b0,20,14,1.5);key.position.set(-6,10,8);left.add(warm);warm.position.set(0,2.2,2.4);right.add(spot);spot.position.set(0,3.4,1.6);fill.position.set(0,3.2,7);scene.add(hemi,key,fill);
 let w=1,h=1,t=0,px=0,py=0,shown=true,seen='';const X=new T.Vector3(1,0,0),v=new T.Vector3(),col=new T.Color();
 function resize(W,H){w=W;h=H;cam.aspect=W/H;cam.updateProjectionMatrix();
  // Pystykuvassa mökki ja lava siirtyvät taaemmas ja lähemmäs keskustaa
  const half=Math.tan(FOV*PI/360)*cam.aspect,near=half>.62,x=near?min(8.2,half*13.2-2.2):half*17.5-.9,z=near?-1.6:-5.5;left.position.set(-x,.05,z);left.rotation.y=.42;left.scale.setScalar(near?1.05:.8);right.position.set(x,.05,z+.2);right.rotation.y=-.44;right.scale.setScalar(near?1:.8);
  arrange()}
 // Väki, sienet ja kaiuttimet valikon molemmin puolin. room = valikon puolikas leveys (0–1), jolloin kukaan ei jää nappien taakse.
 let room=.5,signBox=null,ready=0;
 function arrange(){const half=Math.tan(FOV*PI/360)*cam.aspect,near=half>.62,at=(q,z)=>q*half*(CAM[2]-z),inner=min(.62,room);let n=0;
  for(const p of people)if(p.spot){const [side,q,z]=p.spot,Z=near?z:4.2+.5*(n%2),x=side*(near?at(inner+.09+q*(.86-inner),Z):at(.62,Z));p.f.root.visible=near||n<2;p.goal=[x,near?lift(x,Z)+.02:.03,Z];p.foot=u.S.value[n++];if(!ready)p.f.root.position.set(...p.goal)}ready=near?1:0;
  let i=2;for(const e of edges){const z=near?4.7:4.7,k=near?1:.5,x=e.d*at(near?1.0:.98,z);e.g.position.set(x,near?lift(x,z)*.5:0,z);e.g.scale.setScalar(k);e.gear.scale.setScalar(near?.62:.8);e.gear.position.x=-e.d*(near?min(1.75,at(1-inner,z)*.50):1.55);
   for(const s of e.wild){u.L.value[i].set(x+s.x*k,z+s.z*k+.5*k,(.7+s.h*.8)*k,.34);u.C.value[i].setHex(caps.hue(s.c)[1],T.LinearSRGBColorSpace);i++}
   const g=e.gear.position;u.L.value[i].set(x+g.x*k,z+g.z*k+1.1*k,1.1*k,.30);u.C.value[i].setHex(e.d<0?0x4fe0ff:0xff5fb0,T.LinearSRGBColorSpace);i++}
  u.L.value[0].set(left.position.x+1.3,left.position.z+1.8,3.4,.55);u.C.value[0].setHex(0xffb060,T.LinearSRGBColorSpace);
  elk.root.position.x=near?-at(max(.12,inner-.06),-6):-.8;aim()}
 // Kuu logon vasemmalle puolelle, pystykuvassa sen yläreunan taakse
 function aim(b=signBox){signBox=b;const half=Math.tan(FOV*PI/360)*cam.aspect,tight=half<=.62,l=b?b.left/w*2-1:-.55,free=l+1,nx=tight?-.26:free>.2?-1+free*.52:-.86,ny=b?tight?1-(b.top+b.height*.02)/h*2:min(.74,1-(b.top+b.height*.42)/h*2):.6,r=tight?min(30,w*.075):min(h*.072,w*free*.17+14),far0=46;
  const pitch=Math.atan2(AIM[1]-CAM[1],CAM[2]),tan=Math.tan(FOV*PI/360),dir=v.set(nx*half,ny*tan,-1).applyAxisAngle(X,pitch);sickle.position.set(CAM[0],CAM[1],CAM[2]).addScaledVector(dir,far0);sickle.scale.setScalar(r/(h/2)*tan*far0/2.05);far.u.moon.value.set(dir.x/-dir.z,dir.y/-dir.z,r/(h/2)*tan);
  if(b){dir.set(((b.left+b.width/2)/w*2-1)*half,(1-(b.top+b.height*.55)/h*2)*tan,-1).applyAxisAngle(X,pitch);far.u.sign.value.set(dir.x/-dir.z,dir.y/-dir.z,b.width/w*half*1.02,b.height/h*tan*1.35)}else far.u.sign.value.set(0,9,1,1)}
 // box: HTML-logon paikka ruudulla (px) tai null, kun logo ei näy
 function fit(box){shown=!!box;holder.visible=shown;if(!box){if(seen){seen='';aim(null)}return}const u=2*Math.tan(FOV*PI/360)*D/h,H=mark.top-mark.low+.55,k=min(box.width*u/(mark.half*2+.10),box.height*u/H);holder.scale.setScalar(k);holder.position.set((box.left+box.width/2-w/2)*u,(h/2-box.top-box.height/2)*u-(mark.top+mark.low-.45)/2*k,-D);
  const key=[box.left,box.top,box.width,box.height,w,h].join();if(key!==seen){seen=key;const m=(mark.top-mark.low)*k/u,y=box.top+box.height/2-H*k/u/2;aim({left:box.left+box.width/2-mark.half*k/u,top:y,width:mark.half*2*k/u,height:m})}}
 function point(x,y){px=x;py=y}
 // Valikon napit leveytenä 0–1 kuvan keskeltä. Vain keskellä oleva valikko siirtää väkeä.
 function clear(r){const c=r?abs((r.left+r.right)/w-1):1,q=!r||c>.12?.5:max(.24,min(.62,r.width/w));if(abs(q-room)>.01){room=q;arrange()}}
 function draw(renderer,dt,{beat=0,fx=true}={}){t+=dt;const q=fx?t:t*.35,b=fx?beat:beat*.3;
  far.u.t.value=u.t.value=caps.t.value=q;u.beat.value=caps.beat.value=b;far.sky.position.copy(cam.position);
  cam.position.set(CAM[0]+(fx?.35*sin(t*.11)+.25*px:0),CAM[1]+(fx?.12*sin(t*.17)-.10*py:0),CAM[2]);cam.lookAt(v.set(...AIM));
  for(const m of models)m.tick(q,{beat:b,night:1,play:1});for(const p of people)if(p.goal){const o=p.f.root;o.position.lerp(v.set(...p.goal),1-Math.exp(-dt*3));p.foot.set(o.position.x,o.visible?o.position.z:99,.62)}
  for(const p of people)p.f.step(dt*(fx?1:.5),0,p.act,p.ph,t*155/60/2);elk.step(dt);owl.step(dt);moon.rotation.z=.05*sin(t*.4);
  mark.tick(q,b,px,py,fx);holder.rotation.set(fx?.03*sin(t*.7)-.05*py:0,fx?.05*sin(t*.5)+.09*px:0,0);
  for(const r of rays){const s=r.seed,a=(r.i-(r.n-1)/2),sp=fx?1:.2,swing=sin(t*.55*sp+s)*.42+sin(t*.23*sp+s*2)*.2;r.o.rotation.set(r.behind?-.10+.12*sin(t*.6*sp+r.i):.45*sin(t*.4*sp+s+r.i*.6)+(r.behind?0:-.35),0,a*(.26+.12*sin(t*.8*sp+s))+swing+(r.behind?(s?-.10:.10):0));for(const m of r.o.children)m.material.uniforms.k.value=m.userData.k*(.72+.5*b)*(r.behind?1:.95);r.h.material.opacity=.5+.4*b}
  spot.color.copy(col.setHSL(t*.06%1,.85,.62));spot.intensity=20+26*b;u.L.value[1].set(right.position.x-1.2,right.position.z+2.4,3.6,.45+.35*b);u.C.value[1].copy(spot.color);
  for(const e of edges)for(const s of e.wild)s.o.rotation.z=(fx?.025:.008)*sin(t*.8+s.i*1.7+e.d);
  for(let i=0;i<N;i++){const f=fs[i];fp[i*3]=f[0]+.6*sin(q*.5+f[3]);fp[i*3+1]=f[1]+.35*sin(q*.8+f[3]*2);fp[i*3+2]=f[2]+.4*cos(q*.4+f[3])}fg.attributes.position.needsUpdate=true;flies.material.opacity=.65+.35*sin(t*1.7);
  const g=shared.uv.value,r=shared.radius.value;shared.uv.value=.45+.25*b;shared.radius.value=0;renderer.render(scene,cam);shared.uv.value=g;shared.radius.value=r;
 }
 function dispose(){for(const p of people)p.f.dispose();elk.dispose();owl.dispose();mark.dispose();scene.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.geometry.dispose()});flare.dispose()}
 return{scene,cam,resize,fit,clear,point,draw,dispose,get logo(){return shown}};
}
// Oma piirtopinta, joka on olemassa vain valikon ajan
export function installTitle(){
 const rfx=()=>!!SETTINGS.reduceFx,body=document.body;let cv,renderer,view,raf=0,last=0,tick=0,dead=false,wide=0,tall=0;
 addCss('body.me3ok #me-bg{display:none!important}body.me3ok:not(.me3d) #me-ov.me-ttl{background:#0a0b22}body.me3ok #me-ov .me-title img{opacity:0}#me-3d{position:fixed;inset:0;width:100%;height:100%;z-index:99;background:#0a0b22}body.me3d #me-bg{display:none!important}body.me3d #me-ov .me-title{height:min(34vh,48vw,340px);max-width:100%}body.me3d #me-ov .me-title img{opacity:0;width:min(100%,92vh,860px);height:100%}body.me3d #me-ov .me-v-title:has(.px-start) .me-title{height:min(52vh,56vw,470px)}body.me3d #me-ov:not(.me-ttl){background:linear-gradient(rgba(10,6,28,.34),rgba(10,6,28,.58));-webkit-backdrop-filter:none;backdrop-filter:none}'+
  // puhelin vaakana: logo vasemmalla, valikko oikealla, eikä valikkoa tarvitse vierittää
  '@media (max-height:480px) and (orientation:landscape){#me-ov .me-v-title:not(:has(.px-start)){max-width:none;display:grid;grid-template-columns:minmax(0,37vw) minmax(0,1fr);gap:4px 16px;align-items:center;align-content:center;padding:4px 14px;min-height:100dvh}body.me3d #me-ov .me-v-title:not(:has(.px-start)) .me-title{height:min(50vh,24vw)}#me-ov .me-v-title .me-menu:not(.px-start){max-width:none;gap:5px;margin:0}#me-ov .me-v-title .me-menu:not(.px-start) button{min-height:46px;padding:4px 10px}#me-ov .me-v-title .me-menu:not(.px-start) button small{display:none}#me-ov .me-v-title .me-sub{font-size:12px}#me-ov .me-v-title .me-vers{grid-column:1/-1;margin:0;font-size:11px}}');
 body.classList.add('me3ok'); // vanha kuvalogo ja tausta eivät vilahda ennen 3D-kuvaa
 const want=()=>!dead&&!!meView&&(meView==='title'||meRoot==='title')&&!document.hidden;
 function start(){if(!cv){cv=document.createElement('canvas');cv.id='me-3d';cv.setAttribute('aria-hidden','true');body.append(cv);renderer=new T.WebGLRenderer({canvas:cv,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(view){dead=true;stop()}});
   const high=!matchMedia('(pointer:coarse)').matches&&innerWidth>=700;let look=null;try{look=window.SM3D?.getPlayerAppearance()||null}catch{}view=titleView({look,high})}
  body.classList.add('me3d');window.ME_3D=1;last=0;raf=requestAnimationFrame(loop)}
 function stop(){if(dead){body.classList.remove('me3ok');window.ME_3DX=1}cancelAnimationFrame(raf);raf=0;window.ME_3D=0;body.classList.remove('me3d');view?.dispose();view=null;if(renderer){renderer.dispose();renderer.forceContextLoss?.()}renderer=null;cv?.remove();cv=null;wide=0;try{meBgSync()}catch{}}
 function loop(now){raf=0;if(!want()){if(!document.hidden)stop();else{body.classList.contains('me3d')&&(raf=requestAnimationFrame(loop))}return}raf=requestAnimationFrame(loop);if(last&&now-last<15)return;window.ME_3DN=last&&now-last<70?(window.ME_3DN|0)+1:0;const dt=last?min(.05,(now-last)/1000):.016;last=now;
  try{const w=innerWidth,h=innerHeight;if(w!==wide||h!==tall){wide=w;tall=h;renderer.setPixelRatio(min(devicePixelRatio||1,Math.sqrt((w<700?1100000:2300000)/(w*h)),1.5));renderer.setSize(w,h,false);view.resize(w,h)}
   const e=meView==='title'?document.querySelector('#me-ov .me-title'):null;view.fit(e?e.getBoundingClientRect():null);if(e&&!(tick++%20))view.clear(document.querySelector('#me-ov .me-menu')?.getBoundingClientRect());view.draw(renderer,dt,{beat:meBg.beat||0,fx:!rfx()})}catch(x){console.warn('Valikko 3D',x);dead=true;stop()}}
 addEventListener('pointermove',e=>view?.point(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1),{passive:true});
 const check=()=>{if(want()&&!raf)try{start()}catch(e){dead=true;console.warn('Valikko 3D',e);stop()}};setInterval(check,200);on('frame',check);check();
}
