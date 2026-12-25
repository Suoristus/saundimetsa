// Päävalikko 3D:nä: Saundimetsä-logo, laserit, revontulet, järvi, mökki ja metsälava tanssijoineen.
// Valikon napit ja tekstit ovat pelin omia (js/meta.js). Tämä piirtää taustan ja asettaa logon paikalle, jossa kuvalogo olisi.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,shared} from './astra-kit.js';
import {blend,uv} from './puppet.js';
import {folk} from './folk.js';
import {fromLook,heroLook,someone} from './folk-cast.js';
import {critters} from './critters.js';
import {cottage} from './shopfront.js';
import {RAIN,curtain,mushroom,sky} from './trip-worlds.js';
import {logo} from './logo.js';

const {sin,cos,abs,min,max,PI,floor}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k;
const FOV=46,CAM=[0,2.5,13.5],AIM=[0,3.6,0];
// Kuusi, jonka oksat roikkuvat: kerrokset ja hehkuvat kärjet
function spruce(s,x,y,z,h,seed,glow){const r=seeded(seed),t=r()*TAU;s.p.beam(0x3a2a3a,[x,y-.3,z],[x,y+h*.4,z],h*.035,.8,6);
 for(let i=0;i<6;i++){const v=i/6,w=h*(.24-.20*v),yy=y+h*(.12+.80*v),n=11;s.p.sheet(n,2,(u,q)=>{const a=u*TAU+t+i,k=w*(1-q)*(1+.20*sin(a*n*.5));return[x+cos(a)*k,yy-h*.055*(1-q)*(1+.5*sin(a*3))+h*.20*q,z+sin(a)*k]},(u,q)=>q<.5?blend(0x1f5a52,0x3a8a5a,(floor(u*n)%3)/3):0x163f48);
  if(glow&&i%2===0)for(let j=0;j<4;j++){const a=t+i+j*TAU/4+.4;s.g.put(geo.ball(0),RAIN[(i+j+seed)%7],x+cos(a)*w*.95,yy-h*.06,z+sin(a)*w*.95,.05)}}}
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
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1.6,.1,150),models=[],people=[];cam.position.set(...CAM);scene.add(cam);scene.fog=new T.Fog(0x142a4c,16,58);
 const dome=sky();dome.u.w.value.set(0,0,1);dome.u.hor.value.setHex(0x1b3c62,T.LinearSRGBColorSpace);dome.o.rotation.y=PI;scene.add(dome.o);
 const add=(m,x,y,z,ry=0,k=1)=>{m.root.position.set(x,y,z);m.root.rotation.y=ry;m.root.scale.setScalar(k);scene.add(m.root);models.push(m);return m.root};
 // Maa, polku, järvi ja puut
 add(sculpt(s=>{const r=seeded(23);
  s.p.sheet(high?110:70,high?60:40,(u,v)=>{const x=(u-.5)*60,z=11-19*v;return[x,.16*sin(x*.7+z*.5)+.10*sin(x*1.7)+.035*x*x*.12*min(1,abs(x)/9)-(v>.9?.5*(v-.9)*10:0),z]},(u,v,x,y,z)=>{const p=abs(x-1.2*sin(z*.35))/(.9+.08*(z+9));if(p<1&&z<9)return blend(0x6a5a62,0x8a7468,sin(x*9+z*7)*.5+.5);const n=(x*.35+sin(z*.8+x*.3)*.6+40)%1;return n<.16?0x4f9a5a:blend(0x1f4f48,0x2f6f50,n)});
  for(let i=0;i<(high?54:30);i++){const side=r()<.5?-1:1,x=side*(5.2+15*r()),z=-1-7*r();if(abs(x)<9.5&&z>-3.6)continue;spruce(s,x,0,z,4+4.5*r(),i,i%4===0)}
  for(let i=0;i<34;i++){const a=(i/33-.5)*2;spruce(s,a*42,-.8,-38-5*r(),7+5*r(),i+90,0)}
  for(let i=0;i<(high?30:16);i++){const x=(r()<.5?-1:1)*(2.3+9*r()),z=9-13*r();mushroom(s,x,.02,z,.25+.75*r()*r(),RAIN[floor(r()*7)],i)}
  for(let i=0;i<(high?130:60);i++){const x=(r()-.5)*24,z=9.5-14*r(),h=.16+.22*r();if(abs(x)<1.4)continue;s.u.beam(blend(0x3fae6a,0xa8f07a,r()),[x,0,z],[x+.1*(r()-.5),h,z],.02,.1,3);if(i%3===0)s.g.put(geo.ball(0),RAIN[i%7],x,h+.03,z,.035)}
 }),0,0,0);
 const wu={t:{value:0},beat:{value:0}},water=new T.Mesh(new T.PlaneGeometry(120,34).rotateX(-PI/2),new T.ShaderMaterial({uniforms:wu,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform float t,beat;float w(vec2 q){return sin(q.x*.9+sin(q.y*1.7+t*.7)*1.3+t*.4)*.5+sin(q.x*2.3-q.y*2.9+t*.9)*.3;}
  void main(){float d=clamp((-p.z-8.)/30.,0.,1.),r=w(p.xz*vec2(.5,1.3));vec3 c=mix(vec3(.05,.13,.26),vec3(.12,.34,.46),d);float a=sin(p.x*.20+r*.7+t*.12);c+=vec3(.15,.95,.55)*smoothstep(.15,.95,a)*(.25+.45*d);c+=vec3(.70,.25,.90)*smoothstep(.35,1.,-a)*(.22+.35*d);
  float m=exp(-pow((p.x+7.5*(1.-d*-.35))/(1.3+.8*r),2.));c+=vec3(1.,.95,.72)*m*.55*step(.05,fract(p.z*.9+r*.8));c+=smoothstep(.62,.80,r)*.10;gl_FragColor=vec4(c,1.);}`}));water.position.set(0,-.34,-24);scene.add(water);
 // Kuu: hymyilevä sirppi logon vasemmalla puolella
 const moon=add(sculpt(s=>{const P=[];for(let i=0;i<=26;i++){const a=PI*.36+i/26*PI*1.28;P.push(cos(a)*2,sin(a)*2)}for(let i=0;i<=26;i++){const a=PI*1.52-i/26*PI*1.04;P.push(.72+cos(a)*1.62,sin(a)*1.62)}s.g.plate(P,.35,0xfff0b8);s.p.put(geo.ball(1),0x4a3a6a,-1.42,.32,.38,[.09,.16,.05]);s.p.put(geo.ring(.18,10,PI),0x4a3a6a,-1.32,-.42,.38,[.24,.18,.2],0,0,PI);s.g.put(geo.ball(1),0xffb0a0,-1.62,-.15,.36,[.16,.10,.05])}),-11,12.5,-30,.15,1.15);moon.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})});
 const veils=[[-8,-26,60,15,1.3],[-4,20,60,17,3.1]].map(a=>{const c=curtain(...a);c.o.rotation.y=PI/2;c.o.position.set(-28,3,-36);scene.add(c.o);return c});
 // Mökki, lava ja väki
 const left=new T.Group(),right=new T.Group();scene.add(left,right);
 {const m=sculpt(s=>cottage(s,false,'summer'));left.add(m.root);models.push(m)}
 {const m=stage();right.add(m.root);models.push(m)}
 const join=(group,recipe,x,y,z,ry,act,size=1)=>{const f=folk(recipe);f.root.position.set(x,y,z);f.root.rotation.y=ry;group.add(f.root);people.push({f,act,ph:people.length*.37,y});return f};
 let me;try{me=heroLook(look)}catch{me=heroLook(null)}join(right,{...me,gear:(me.gear||[]).filter(g=>g[0]!=='reppu'&&g!=='bag'&&g[0]!=='bag')},0,.48,-.42,0,'dj');
 const party=new T.Group();scene.add(party);
 [[someone(37,'bile'),-3.9,3.0,.9],[someone(82,'bile'),3.7,3.4,-.9],[fromLook(null,'mohikaani'),-2.7,1.3,.5],[fromLook(null,'liekki'),2.6,1.5,-.4],[someone(158,'bile'),5.2,1.6,-1.0],[someone(233,'bile'),-5.3,1.2,1.1]].slice(0,high?6:4).forEach(([r,x,z,ry])=>join(party,{...r,hold:undefined},x,.03,z,ry,'dance'));
 const elk=critters.moose({id:'valikko'});elk.root.position.set(-1.9,-.05,-6.4);elk.root.rotation.y=1.9;scene.add(elk.root);const owl=critters.owl({id:'valikko'});owl.root.position.set(-1.0,3.95,-2.0);left.add(owl.root);

 // Logo kameran edessä. Paikka ja koko tulevat HTML-logon laatikosta.
 const mark=logo(high?1:.75),holder=new T.Group();holder.add(mark.root);cam.add(holder);const front=new T.PointLight(0xffffff,0,1);cam.add(front);
 const D=9,rays=[],beam=new T.CylinderGeometry(1,.35,1,5,1,true).translate(0,.5,0),flare=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffffff80');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const light=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
 const shader=c=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)},k:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(mix(c,vec3(1.),.25*(1.-y)),pow(1.-y,1.25)*k);}'});
 // Laserlaitteet: kaksi logon alla, neljä lavan katolla ja yksi pari metsässä
 const emit=(parent,x,y,z,n,colors,len,seed,behind)=>{const src=new T.Group();src.position.set(x,y,z);parent.add(src);const h=new T.Sprite(new T.SpriteMaterial({map:flare,color:colors[0],transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));h.scale.setScalar(behind?.8:1.4);src.add(h);
  for(let i=0;i<n;i++){const c=colors[i%colors.length],o=new T.Group();for(const [w,k] of[[.017,1.25],[.075,.30]]){const m=new T.Mesh(beam,shader(c));m.scale.set(w*(behind?.75:1),len,w*(behind?.75:1));m.userData.k=k;m.renderOrder=3;o.add(m)}src.add(o);rays.push({o,i,n,seed,behind,h})}return src};
 const G=[0x4dff6a,0x2affc8],P=[0xff3fae,0xc05aff],C=[0x3fd8ff,0x7a8aff];
 const boxes=[emit(holder,-1.9,-.86,-.35,5,G,13,0,1),emit(holder,1.9,-.86,-.35,5,P,13,2,1)];const kit=sculpt(s=>{for(const d of[-1,1]){s.p.box(0x2a2440,d*1.9,-.92,-.30,.50,.22,.30);s.g.box(d<0?0x4dff6a:0xff3fae,d*1.9,-.92,-.14,.32,.05,.02)}});holder.add(kit.root);
 emit(right,-1.9,4.3,.9,3,C,26,4);emit(right,1.9,4.3,.9,3,P,26,6);emit(scene,-14,5,-14,3,G,34,8);emit(scene,14,5,-14,3,C,34,10);
 // Tulikärpäset
 const N=high?90:45,fp=new Float32Array(N*3),fg=new T.BufferGeometry(),fr=seeded(5),fs=Array.from({length:N},()=>[(fr()-.5)*24,.3+4.5*fr()*fr(),9-14*fr(),fr()*TAU]);fg.setAttribute('position',new T.BufferAttribute(fp,3));const flies=new T.Points(fg,new T.PointsMaterial({map:flare,color:0xe4ff8a,size:.17,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));flies.frustumCulled=false;scene.add(flies);
 const hemi=new T.HemisphereLight(0x9ad8ff,0x3a2a5a,1.15),key=new T.DirectionalLight(0xc8f0ff,1.2),warm=new T.PointLight(0xffb060,26,12,1.5),spot=new T.PointLight(0xff5fc0,30,13,1.4),fill=new T.PointLight(0xffd8b0,20,14,1.5);key.position.set(-6,10,8);left.add(warm);warm.position.set(0,2.2,2.4);right.add(spot);spot.position.set(0,3.4,1.6);fill.position.set(0,3.2,7);scene.add(hemi,key,fill);
 let w=1,h=1,t=0,px=0,py=0,shown=true;const v=new T.Vector3(),col=new T.Color();
 function resize(W,H){w=W;h=H;cam.aspect=W/H;cam.updateProjectionMatrix();
  // Pystykuvassa mökki ja lava siirtyvät taaemmas ja lähemmäs keskustaa
  const half=Math.tan(FOV*PI/360)*cam.aspect,near=half>.62,x=near?min(8.2,half*13.2-2.2):half*17.5-.9,z=near?-1.6:-5.5;left.position.set(-x,.05,z);left.rotation.y=.42;left.scale.setScalar(near?1.05:.8);right.position.set(x,.05,z+.2);right.rotation.y=-.44;right.scale.setScalar(near?1:.8);
  // Pystykuvassa vain kaksi tanssijaa polun reunoilla
  let n=0;for(const p of people)if(p.act==='dance'){const [X,Z]=p.at??=[p.f.root.position.x,p.f.root.position.z];p.f.root.visible=near||n<2;p.f.root.position.set(near?X:[-1,1][n%2]*half*6.2,.03,near?Z:4.6+.5*(n%2));n++}
  moon.position.x=-half*(near?27:24);moon.position.y=near?14.2:15.8}
 // box: HTML-logon paikka ruudulla (px) tai null, kun logo ei näy
 function fit(box){shown=!!box;holder.visible=shown;if(!box)return;const u=2*Math.tan(FOV*PI/360)*D/h,k=min(box.width*u/(mark.half*2+.75),box.height*u/3.35);holder.scale.setScalar(k);holder.position.set((box.left+box.width/2-w/2)*u,(h/2-box.top-box.height/2)*u-.62*k,-D)}
 function point(x,y){px=x;py=y}
 function draw(renderer,dt,{beat=0,fx=true}={}){t+=dt;const q=fx?t:t*.35,b=fx?beat:beat*.3;
  dome.u.t.value=q;dome.o.position.copy(cam.position);wu.t.value=q;for(const c of veils)c.u.t.value=q;
  cam.position.set(CAM[0]+(fx?.35*sin(t*.11)+.25*px:0),CAM[1]+(fx?.12*sin(t*.17)-.10*py:0),CAM[2]);cam.lookAt(v.set(...AIM));
  for(const m of models)m.tick(q,{beat:b,night:1,play:1});for(const p of people)p.f.step(dt*(fx?1:.5),0,p.act,p.ph,t*155/60/2);elk.step(dt);owl.step(dt);moon.rotation.z=.05*sin(t*.4);
  mark.tick(q,b,px,py,fx);holder.rotation.set(fx?.03*sin(t*.7)-.05*py:0,fx?.05*sin(t*.5)+.09*px:0,0);
  for(const r of rays){const s=r.seed,a=(r.i-(r.n-1)/2),sp=fx?1:.2,swing=sin(t*.55*sp+s)*.42+sin(t*.23*sp+s*2)*.2;r.o.rotation.set(r.behind?-.10+.12*sin(t*.6*sp+r.i):.45*sin(t*.4*sp+s+r.i*.6)+(r.behind?0:-.35),0,a*(.26+.12*sin(t*.8*sp+s))+swing+(r.behind?(s?-.10:.10):0));for(const m of r.o.children)m.material.uniforms.k.value=m.userData.k*(.72+.5*b)*(r.behind?1:.95);r.h.material.opacity=.5+.4*b}
  spot.color.copy(col.setHSL(t*.06%1,.85,.62));spot.intensity=20+26*b;
  for(let i=0;i<N;i++){const f=fs[i];fp[i*3]=f[0]+.6*sin(q*.5+f[3]);fp[i*3+1]=f[1]+.35*sin(q*.8+f[3]*2);fp[i*3+2]=f[2]+.4*cos(q*.4+f[3])}fg.attributes.position.needsUpdate=true;flies.material.opacity=.65+.35*sin(t*1.7);
  const g=shared.uv.value,r=shared.radius.value;shared.uv.value=.45+.25*b;shared.radius.value=0;renderer.render(scene,cam);shared.uv.value=g;shared.radius.value=r;
 }
 function dispose(){for(const p of people)p.f.dispose();elk.dispose();owl.dispose();mark.dispose();scene.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.geometry.dispose()});flare.dispose()}
 return{scene,cam,resize,fit,point,draw,dispose,get logo(){return shown}};
}
// Oma piirtopinta, joka on olemassa vain valikon ajan
export function installTitle(){
 const rfx=()=>!!SETTINGS.reduceFx,body=document.body;let cv,renderer,view,raf=0,last=0,dead=false,wide=0,tall=0;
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
   const e=meView==='title'?document.querySelector('#me-ov .me-title'):null;view.fit(e?e.getBoundingClientRect():null);view.draw(renderer,dt,{beat:meBg.beat||0,fx:!rfx()})}catch(x){console.warn('Valikko 3D',x);dead=true;stop()}}
 addEventListener('pointermove',e=>view?.point(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1),{passive:true});
 const check=()=>{if(want()&&!raf)try{start()}catch(e){dead=true;console.warn('Valikko 3D',e);stop()}};setInterval(check,200);on('frame',check);check();
}
