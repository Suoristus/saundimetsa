// Matkojen yhteinen pohja: taivas, meri, maasto, näyttämö ja ajoneuvot. Näkymät: goa.js, vuoret.js, lento.js, israel.js, turkki3d.js.
import * as T from './lib/three.module.js';
import {geo,letters,sculpt,shared} from './astra-kit.js';
import {tone} from './puppet.js';
import {folk} from './folk.js';
import {makeHero} from './hero.js';
import {COMMON,raw} from './fish.js';
import {puff} from './trip.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math;
export const TAU=PI*2,VW=800,VH=520,lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b),fr=x=>x-floor(x),hash=(a,b=0)=>fr(sin(a*127.1+b*311.7)*43758.5453);
export const noise=(x,z)=>{const i=floor(x),j=floor(z),f=ease(x-i),g=ease(z-j);return lerp(lerp(hash(i,j),hash(i+1,j),f),lerp(hash(i,j+1),hash(i+1,j+1),f),g)};
export const mixc=(a,b,k)=>{k=clamp(k);const q=o=>Math.round((a>>o&255)*(1-k)+(b>>o&255)*k);return q(16)<<16|q(8)<<8|q(0)};

// Taivas: pohja lammen varjostimesta (tähdet, revontulet, pilvet, aurinko) ja kaksi vuori- tai kukkularivistöä. L: katso look().
const SKY=COMMON.slice(0,COMMON.indexOf('float ridge(')).replace('atan(v.x,v.z)','atan(v.x,-v.z)').replace('return mix(c,mix(sunC,vec3(1.),.25)','return mix(c,max(c+.05,mix(sunC,vec3(1.),.45))')+`uniform vec3 landA,landB,snowC;uniform vec4 land;uniform float milky,seaF;
float rr(float a,float n,float s,float J){float x=a*n+s*7.3,i=floor(x),f=fract(x),h0=h2(vec2(i,s)),h1=h2(vec2(i+1.,s));float soft=mix(h0,h1,f*f*(3.-2.*f)),peak=(1.-abs(f-.5)*2.)*(.45+.55*h0);return mix(soft,peak,J);}
vec3 place(vec3 v){vec3 c=heaven(v);float a=atan(v.x,-v.z);
 if(milky>0.){vec3 n=normalize(vec3(.55,.62,.35));float b=abs(dot(v,n)),w=fbm(vec2(a*3.,v.y*6.))*.16;float m=smoothstep(.30,.0,b+w-.05)*smoothstep(.0,.2,v.y);c+=milky*m*(vec3(.30,.26,.46)+.22*fbm(vec2(a*9.,v.y*14.)));vec2 s=vec2(a,v.y)*95.,i=floor(s);float r=h2(i);if(r>.90-.10*m)c+=milky*(.25+.7*m)*smoothstep(.22,.0,length(fract(s)-.5))*(.6+.4*sin(t*2.+r*80.));}
 if(land.x>0.){float J=land.z,A=land.x*(.42+.58*(rr(a,7.,1.,J)*.72+rr(a,19.,2.,J)*.28));float d=A-v.y;vec3 k=mix(landA,hor,.18);if(land.w>0.){float f7=fract(a*7.+7.3)-.5,w=ns(vec2(a*26.,v.y*38.))-.5,side=mix(.5,smoothstep(-.03,.03,f7+w*.55),smoothstep(.5,.36,abs(f7))),z=abs(fract(a*24.+w*.8)-.5)*2.;k*=mix(.72,1.12,side);k=mix(k,mix(snowC*.70+landA*.18,snowC,side),smoothstep(.02,-.02,d-land.x*(.16+.24*z))*land.w);}c=mix(c,k,smoothstep(-.002,.002,d));}
 if(land.y>0.){float J=land.z,B=land.y*(.40+.60*(rr(a,11.,5.,J)*.6+rr(a,31.,6.,J)*.4));c=mix(c,mix(landB,hor,.08),smoothstep(-.002,.002,B-v.y));}
 return c;}
`;
const NIGHT={top:0x070a24,mid:0x1c1a4a,hor:0x4a3a72,sunC:0xf4f0ff,disc:.045,star:1,sky:0xa8b0f0,ground:0x3a3450,key:0xb8c4ff,hemi:1.15,power:1.2,uv:.5};
export const look=o=>({top:0x3a8ad0,mid:0x9ad4e8,hor:0xffe8c4,sun:[.4,.35,-.8],sunC:0xfff2c0,disc:.05,star:0,aur:0,milky:0,landA:0x7a88a0,landB:0x4a6a5a,land:[0,0,0,0],snowC:0xf4f8ff,deep:0x1c6a8a,shal:0x5ac4b8,fog:[26,90],sky:0xe8f4ff,ground:0x8a7a5a,hemi:1.5,key:0xffe8c0,power:2.3,uv:.12,...(o.night?NIGHT:{}),...o});
export function sky(L,size=110){
 const u={t:{value:0},aur:{value:L.aur},star:{value:L.star},disc:{value:L.disc},top:{value:raw(L.top)},mid:{value:raw(L.mid)},hor:{value:raw(L.hor)},sunD:{value:new T.Vector3(...L.sun).normalize()},sunC:{value:raw(L.sunC)},wood:{value:raw(L.landB)},
  landA:{value:raw(L.landA)},landB:{value:raw(L.landB)},snowC:{value:raw(L.snowC)},land:{value:new T.Vector4(...L.land)},milky:{value:L.milky},seaF:{value:0},deep:{value:raw(L.deep)},shal:{value:raw(L.shal)},eye:{value:new T.Vector3()},shore:{value:new T.Vector4(0,.4,.35,0)}};
 const dome=new T.Mesh(new T.SphereGeometry(size,48,28),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY+'varying vec3 d;void main(){gl_FragColor=vec4(place(normalize(d)),1.);}'}));dome.renderOrder=-10;dome.frustumCulled=false;
 return{u,dome};
}
// Rantaviiva: vesi alkaa, kun z < shoreZ(x). Sama kaava on varjostimessa. shore = [z, aalto, taajuus, luode].
export const shoreZ=(q,x)=>q[0]+q[1]*sin(x*q[2])+q[1]*.6*sin(x*q[2]*2.3+1.3);
export function sea(S,q,w=220,d=110){
 S.u.shore.value.set(...q,0);
 const o=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(0,0,q[0]+4-d/2),new T.ShaderMaterial({uniforms:S.u,transparent:true,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:SKY+`varying vec3 p;uniform vec3 deep,shal,eye;uniform vec4 shore;
  void main(){vec2 q=p.xz;float far1=length(p-eye),e=shore.x+shore.y*sin(q.x*shore.z)+shore.y*.6*sin(q.x*shore.z*2.3+1.3)-q.y;
   vec2 n=vec2(ns(q*vec2(.7,1.3)+vec2(t*.2,t*.35))-.5,ns(q*vec2(.8,1.5)+vec2(9.-t*.2,t*.4))-.5)*.14+vec2(ns(q*3.+t*.6)-.5,ns(q*3.+5.-t*.5)-.5)*.07;n*=mix(1.,.22,smoothstep(8.,45.,far1));
   vec3 v=normalize(p-eye),N=normalize(vec3(n.x,1.,n.y)),r=reflect(v,N);r.y=abs(r.y)+.004;float f=.06+.94*pow(1.-max(dot(-v,N),0.),3.4);
   vec3 mirror=place(r),c=mix(mix(shal,deep,smoothstep(.5,13.,e)),mirror,min(.85,f*.9));
   float g=max(dot(normalize(reflect(v,normalize(vec3(n.x*2.2,1.,n.y*2.2)))),sunD),0.);c+=sunC*(pow(g,260.)*.8+pow(g,40.)*.10);
   float foam=0.;for(int i=0;i<3;i++){float K=float(i),x=fract(t*.075+K/3.),z=mix(9.,-.15,x),wd=mix(.55,.22,x);float l=e-z+.35*ns(vec2(q.x*.7+K*9.,t*.3))-.3*sin(q.x*.35+K*2.);foam+=smoothstep(wd,.0,abs(l))*smoothstep(.0,.25,x)*(.35+.65*ns(q*vec2(3.,6.)+K*3.+t*.3));}
   float edge=e+.16*sin(t*.55+q.x*.5)+.10*ns(vec2(q.x*2.,t*.5));foam+=smoothstep(.34,.06,abs(edge-.1))*1.1;c=mix(c,mix(vec3(1.),hor,.12),clamp(foam,0.,.92));
   c=mix(c,hor,smoothstep(45.,130.,far1)*.55);gl_FragColor=vec4(c,smoothstep(-.12,.10,edge)*mix(.62,1.,smoothstep(.0,2.6,e)+clamp(foam,0.,1.)));}`}));
 o.position.y=.02;o.frustumCulled=false;o.renderOrder=1;return o;
}
// Maasto: korkeus h(x,z) ja väri c(x,z,h) ruudukkona. Tiheämpi keskellä, jossa pelaaja kulkee.
// Pinta on sileä ja vain ottaa varjoja vastaan, joten matalakaan aurinko ei tee siihen raitoja.
const soil=new T.MeshLambertMaterial({vertexColors:true});
export function terrain(w,d,x0,z0,h,c,nx=110,nz=74){
 const P=[],C=[],I=[],k=new T.Color();for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=i/nx*2-1,b=j/nz*2-1,x=x0+w/2*(a*.55+.45*a*a*a),z=z0+d/2*(b*.55+.45*b*b*b),y=h(x,z);P.push(x,y,z);k.setHex(c(x,z,y));C.push(k.r,k.g,k.b);if(i<nx&&j<nz){const q=j*(nx+1)+i;I.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,soil);o.receiveShadow=true;return o;
}

// Näyttämö: kohtaus, kamera, valot, hahmot ja varjot. Näkymä siirtää hahmojen x, z, ry, speed ja act -kenttiä ja kutsuu step().
export function place(L,{high=true,fov=38,ground=()=>0,shadow=15}={}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(fov,VW/VH,.1,240),S=sky(L),ticks=[],folks=[],own=[],v=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3();let clock=0,seen=false;
 scene.fog=new T.Fog(L.fogC??L.hor,...L.fog);scene.add(S.dome,cam);
 const hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi),sun=new T.DirectionalLight(L.key,L.power),fill=new T.DirectionalLight(L.fill??0xfff0e0,L.fillP??.9),q=L.lamp||[-.45,.8,.55];scene.add(hemi,sun,sun.target,fill);fill.position.set(2,4,9);
 if(high){sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:1,far:80});sun.shadow.normalBias=.035;sun.shadow.bias=-.0004}
 const A={scene,cam,S,u:S.u,sun,hemi,fill,ground,own,eye,aim,folks,get t(){return clock},
  add(m,x=0,y=0,z=0,ry=0,k=1){const r=m.root||m;r.position.set(x,y,z);r.rotation.y=ry;if(k!==1)r.scale.setScalar(k);scene.add(r);if(m.tick)ticks.push(m.tick);return m},
  build(fn,x,y,z,ry,k){return A.add(sculpt(fn),x,y,z,ry,k)},
  // Ihminen tai eläin. act = liike (moves.js), speed m/s, y = lisäkorkeus maasta
  who(r,x,z,ry=0,act=null,o={}){const f=r.root?r:folk(r),p={f,root:f.root,x,z,ry,act,speed:0,y:0,ph:hash(x,z),on:true,...o};if(o.k)f.root.scale.multiplyScalar(o.k);scene.add(f.root);folks.push(p);return p},
  hero(change){const h=makeHero(scene,change),p={h,root:h.actor,x:0,z:0,ry:0,act:null,speed:0,y:0,on:true,hero:true};folks.push(p);return p},
  soft(c,op,add,size=1){const m=new T.SpriteMaterial({map:puff(),color:c,transparent:true,opacity:op,depthWrite:false,fog:false,...(add?{blending:T.AdditiveBlending}:{})});own.push(m);const o=new T.Sprite(m);o.scale.setScalar(size);o.renderOrder=3;scene.add(o);return o},
  lamp(x,y,z,c,power,reach=9){const l=new T.PointLight(c,power,reach,1.6);l.position.set(x,y,z);scene.add(l);return l},
  // Leijuva parvi (tulikärpäset, itiöt, hiutaleet): fn(i,t,v) asettaa paikan ja palauttaa koon
  swarm(n,c,size,fn,mat,detail=0){const m=mat||new T.MeshBasicMaterial({color:c,fog:false}),o=new T.InstancedMesh(new T.IcosahedronGeometry(size,detail),m,n),m4=new T.Matrix4(),q0=new T.Quaternion(),k=new T.Vector3();o.frustumCulled=false;scene.add(o);const upd=t=>{for(let i=0;i<n;i++){const s=max(.001,fn(i,t,v)??1);o.setMatrixAt(i,m4.compose(v,q0,k.setScalar(s)))}o.instanceMatrix.needsUpdate=true};ticks.push(upd);return o},
  tick(f){ticks.push(f)},
  look(e,a,k,dt){if(!seen||k===undefined){eye.set(...e);aim.set(...a);seen=true}else{const f=1-Math.exp(-k*dt);eye.lerp(v.set(...e),f);aim.lerp(v.set(...a),f)}cam.position.copy(eye);cam.lookAt(aim)},
  fov(f){if(abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}},
  resize(w,h){cam.aspect=w/h;cam.updateProjectionMatrix()},
  step(dt,beat,fx=true){clock+=dt;S.u.t.value=clock;for(const f of ticks)f(clock*(fx?1:.45),{});
   for(const p of folks){p.root.visible=p.on;if(!p.on)continue;p.root.position.set(p.x,(p.flat?0:ground(p.x,p.z))+p.y,p.z);if(p.hero)p.h.animate(clock,dt,p.speed,p.ry,p.speed>3.2,p.act,beat);else{p.root.rotation.y=p.ry;p.f.step(dt,p.speed,p.act,p.ph,beat)}}},
  render(renderer,at=aim){sun.position.set(at.x+q[0]*30,at.y+q[1]*30,at.z+q[2]*30);sun.target.position.copy(at);S.dome.position.copy(cam.position);S.u.eye.value.copy(cam.position);const a=shared.uv.value,b=shared.radius.value;shared.uv.value=L.uv;shared.radius.value=0;renderer.render(scene,cam);shared.uv.value=a;shared.radius.value=b},
  at(x,y,z){v.set(x,y,z).project(cam);return v.z>1?null:[(v.x*.5+.5)*VW,(.5-v.y*.5)*VH,v.z]},
  pick(sx,sy,y=0){v.set(sx/VW*2-1,1-sy/VH*2,.5).unproject(cam).sub(cam.position);if(v.y>-.01)return null;const k=(y-cam.position.y)/v.y;return[cam.position.x+v.x*k,cam.position.z+v.z*k]},
  dispose(){for(const p of folks)(p.h||p.f).dispose?.();const mats=new Set(own);scene.traverse(o=>{if(o.isSkinnedMesh||o.isSprite)return;if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[]))if(!m.vertexColors)mats.add(m)});for(const m of mats){m.map?.isCanvasTexture&&m.map!==puff()&&m.map.dispose();m.dispose()}sun.shadow.map?.dispose?.();scene.clear()}};
 return A;
}

// ---- ajoneuvot: keula +x
const RUB=0x2a2630,GLASS=0xbfeaff;
export function wheel(s,x,y,z,r=.36,c=0xd8d8e0){const o=s.move(x,y,z,k=>{k.p.put(geo.cyl(1,14),RUB,0,0,0,[r,.24,r],PI/2);for(const e of[-1,1]){k.p.put(geo.cyl(1,10),c,0,0,e*.125,[r*.55,.02,r*.55],PI/2);for(let i=0;i<5;i++)k.p.put(geo.box,tone(c,.7),cos(i*TAU/5)*r*.30,sin(i*TAU/5)*r*.30,e*.14,[r*.42,.05,.02],0,0,i*TAU/5)}});return o}
const roll=(m,list)=>{m.spin=0;m.tick=(f=>(t,e)=>{f?.(t,e);for(const w of list)w.rotation.z=-m.spin})(m.tick);return m};
// Kervan: Kolmio-kollektiivin kermanvärinen matkailuauto. Kyljessä punainen kilim-kuvio, keulassa sininen nazar-silmä, katolla matot ja kaiuttimet.
export function van(name='KERVAN'){const W=[];return roll(sculpt(s=>{const p=s.p,C=0xf6ead0,B=0x1f5fc0,R=0xc2362e,Y=0xffc83a;
 p.box(C,-.25,1.35,0,4.1,1.55,1.9);p.put(geo.box,C,-.25,2.16,0,[3.9,.14,1.78]);p.box(C,2.05,.98,0,.85,.86,1.84);p.sheet(1,2,(u,v)=>[1.80+.55*(1-v),1.40+.72*v,(u-.5)*1.72],GLASS);for(const e of[-1,1]){p.plate([1.78,1.36,2.38,1.36,1.80,2.12],.05,C,0,0,e*.90);s.g.plate([1.86,1.46,2.18,1.46,1.86,1.94],.02,GLASS,0,0,e*.94)}
 for(const e of[-1,1]){p.box(R,-.05,.98,e*.955,4.5,.34,.03);for(let i=0;i<13;i++){const x=-2.10+i*.342;p.box(i%2?Y:0xfff4e0,x,.98,e*.972,.17,.17,.02,0,0,PI/4);p.box(i%2?B:R,x,.98,e*.984,.08,.08,.02,0,0,PI/4)}for(const y of[.83,1.13])p.box(0x2a2436,-.05,y,e*.974,4.5,.03,.01);for(const x of[-1.75,-.55,.65]){p.box(0xfff8e8,x,1.68,e*.955,.98,.62,.03);s.g.box(0xffdf94,x,1.68,e*.97,.86,.50,.03);p.sheet(4,3,(u,v)=>[x-.43+.30*u,1.93-.5*v,e*(.99+.02*sin(u*19))],0xe88a4a);p.sheet(4,3,(u,v)=>[x+.13+.30*u,1.93-.5*v,e*(.99+.02*sin(u*19))],0xe88a4a)}letters(p,name,0x2a2436,1.30,1.24,e*.985,.047,.03,e>0?0:PI)}
 for(const [c,r,k] of[[B,.235,0],[0xffffff,.165,.02],[0x7ad0ff,.115,.04],[0x14121e,.06,.06]])p.put(geo.cyl(1,18),c,2.485+k*.6,1.02,0,[r,.03,r],0,0,PI/2);
 p.box(0x4a4650,.0,.55,0,4.7,.16,1.7);p.box(0xc8c8d0,2.52,.66,0,.12,.20,1.9);p.box(0xc8c8d0,-2.36,.66,0,.12,.20,1.9);for(const e of[-1,1]){s.g.put(geo.ball(1),0xfff2b8,2.47,1.02,e*.66,[.08,.15,.15]);s.g.box(0xff4a3a,-2.31,1.0,e*.76,.04,.22,.14)}
 for(const e of[-1,1])p.beam(0x6a5a4a,[-2,2.42,e*.7],[1.4,2.42,e*.7],.035);for(const x of[-1.9,-.3,1.3]){p.beam(0x6a5a4a,[x,2.42,-.72],[x,2.42,.72],.03);for(const e of[-1,1])p.beam(0x6a5a4a,[x,2.18,e*.70],[x,2.42,e*.70],.03)}for(const e of[-1,1]){p.box(0x241e30,-1.45,2.72,e*.36,.62,.56,.62);for(const [y,r] of[[2.62,.19],[2.88,.09]]){p.put(geo.cyl(1,14),0x4a4258,-1.45,y,e*.675,[r,.02,r],PI/2);p.put(geo.cyl(1,12),e>0?0xff8a3a:0x4fd0c8,-1.45,y,e*.685,[r*.62,.02,r*.62],PI/2)}}for(const [x,c,d,z,y] of[[-.55,R,Y,-.3,2.60],[-.55,0x2f7a6a,0xfff0d0,.12,2.60],[-.55,0x6a3a8a,Y,-.09,2.88],[.75,0xd98a2a,R,0,2.58]]){p.put(geo.cyl(1,12),c,x,y,z,[.17,1.0,.17],0,0,PI/2);for(const e of[-1,1]){p.put(geo.cyl(1,12),d,x+e*.36,y,z,[.176,.10,.176],0,0,PI/2);p.put(geo.ring(.25,12),d,x+e*.505,y,z,[.09,.09,.05],0,PI/2)}}
 for(const x of[-1.45,1.50])for(const e of[-1,1])W.push(wheel(s,x,.38,e*.86,.38))}),W)}
export function jeep(c=0x3f7a4a){const W=[];return roll(sculpt(s=>{const p=s.p,O=0xf28a2e;p.box(c,-.1,.92,0,3.5,.50,1.62);p.box(tone(c,1.1),1.25,1.20,0,1.1,.16,1.5);p.box(O,-.1,.90,.82,3.5,.13,.02);p.box(O,-.1,.90,-.82,3.5,.13,.02);p.box(0x3a3440,-.1,.60,0,3.7,.16,1.4);
 p.box(0x5a4030,.15,1.22,-.36,.5,.12,.55);p.box(0x5a4030,.15,1.22,.36,.5,.12,.55);p.box(0x5a4030,-.05,1.48,-.36,.12,.5,.55);p.box(0x5a4030,-.05,1.48,.36,.12,.5,.55);p.box(0x5a4030,-1.0,1.24,0,1.0,.12,1.3);
 for(const e of[-1,1]){p.beam(0x2a2630,[.70,1.16,e*.72],[.45,1.95,e*.70],.04);p.beam(0x2a2630,[-1.75,1.16,e*.72],[-1.65,1.95,e*.70],.04);p.beam(0x2a2630,[.45,1.95,e*.70],[-1.65,1.95,e*.70],.04);s.g.put(geo.ball(1),0xfff6c8,1.70,1.02,e*.55,[.09,.16,.16]);s.g.box(0xff4a3a,-1.87,1.0,e*.62,.03,.16,.14)}p.beam(0x2a2630,[.45,1.95,-.70],[.45,1.95,.70],.04);for(const z of[-.45,-.15,.15,.45])s.g.put(geo.ball(1),0xfff6c8,.52,2.04,z,.09);
 p.sheet(1,1,(u,v)=>[.70-.25*v,1.20+.72*v,(u-.5)*1.36],0x8ac0d0);p.beam(0x2a2630,[.35,1.28,.36],[.52,1.40,.36],.03);p.put(geo.ring(.12,14),0x2a2630,.35,1.44,.36,[.17,.17,.17],0,PI/2-.3);p.put(geo.cyl(1,14),RUB,-1.98,1.12,0,[.36,.2,.36],0,0,PI/2);
 for(let i=0;i<4;i++)p.box(0x2a2630,1.66,.98,-.24+i*.16,.03,.28,.07);for(const x of[-1.2,1.15])for(const e of[-1,1])W.push(wheel(s,x,.45,e*.76,.45,0xe8d8b0))}),W)}
export function taxi(){const W=[];return roll(sculpt(s=>{const p=s.p,Y=0xf6c22e,K=0x24222c;p.box(K,0,.70,0,3.6,.46,1.56);p.put(geo.box,Y,0,.98,0,[3.62,.12,1.58]);p.plate([-1.3,0,-1.0,.62,.55,.62,1.05,0],1.38,Y,0,1.02,-.69);for(const e of[-1,1]){s.g.box(GLASS,-.52,1.32,e*.71,.62,.36,.02);s.g.box(GLASS,.20,1.32,e*.71,.62,.36,.02);s.g.put(geo.ball(1),0xfff2b8,1.80,.78,e*.52,.12);s.g.box(0xff5a4a,-1.81,.78,e*.56,.03,.14,.18)}s.g.box(0xfff6d8,-.1,1.74,0,.46,.18,.20);p.box(0xc8c8d0,1.84,.52,0,.1,.12,1.5);p.box(0xc8c8d0,-1.84,.52,0,.1,.12,1.5);p.beam(0x6a5a4a,[-.9,1.70,-.6],[.5,1.70,-.6],.025);p.beam(0x6a5a4a,[-.9,1.70,.6],[.5,1.70,.6],.025);p.box(0x9a4a3a,-.62,1.84,.12,.56,.26,.8);for(const x of[-1.15,1.15])for(const e of[-1,1])W.push(wheel(s,x,.33,e*.70,.33))}),W)}
// Vuoristobussi: maalattu täyteen kukkia ja raitoja, katolla matkatavaraa
export function hillbus(c=0xd9483f){const W=[];return roll(sculpt(s=>{const p=s.p;p.box(c,-.2,1.62,0,6.2,1.9,2.1);p.box(0xffc83a,-.2,1.10,0,6.24,.22,2.14);p.box(0x2f8ac0,-.2,.86,0,6.24,.22,2.14);p.put(geo.box,0xf4ead0,-.2,2.62,0,[6.1,.14,2.0]);p.box(tone(c,.9),3.1,1.05,0,.9,.9,1.9);
 for(const e of[-1,1]){for(let i=0;i<5;i++)s.g.box(0xffe8b0,-2.6+i*1.08,2.05,e*1.06,.82,.62,.02);for(let i=0;i<8;i++){const x=-2.9+i*.8;for(let j=0;j<5;j++)p.put(geo.ball(0),[0xffffff,0xffe14a,0xff8ac8][i%3],x+.10*cos(j*TAU/5),1.42+.10*sin(j*TAU/5),e*1.07,.055);p.put(geo.ball(0),0xe8803a,x,1.42,e*1.08,.05)}s.g.put(geo.ball(1),0xfff2b8,3.56,1.12,e*.66,.15);p.beam(0x5a4a3a,[-3,2.86,e*.8],[2.4,2.86,e*.8],.03)}
 s.g.box(GLASS,2.92,2.08,0,.02,.7,1.7);[[0x8a4a2a,-2.2,1],[0x3f8a5a,-1.1,.8],[0xe8b03a,-.1,1.1],[0x6a4a9a,1.0,.7]].forEach(([k,x,w],i)=>p.box(k,x,2.95+.1*(i%2),.2*(i%2?1:-1),w,.5+.12*i%.3,1.1));for(let i=0;i<9;i++)s.c.sheet(1,1,(u,v)=>[-2.9+i*.64+.3*u,2.58-.24*v*(1-abs(u-.5)*2+.2),1.08],[0xffe14a,0x3fb0e8,0xff6a8a,0x6ad06a][i%4]);
 for(const x of[-1.9,2.3])for(const e of[-1,1])W.push(wheel(s,x,.46,e*.92,.46,0xffd84a))}),W)}
// Matkustajakone: kermanvalkoinen runko, sininen ja keltainen raita, sininen pyrstö. Pituus 15 m.
const wing=(k,c,A,B,a,b,h)=>k.sheet(8,4,(u,v)=>{const w=u*TAU,l=lerp(a,b,v);return[lerp(A[0],B[0],v)+l*.5*cos(w),lerp(A[1],B[1],v)+h*lerp(1,.4,v)*sin(w),lerp(A[2],B[2],v)]},c);
export function plane({door=false}={}){const E=[];const m=sculpt(s=>{const p=s.p,C=0xf2f4f8,B=0x2f7fd0,Y=0xffd24a,prof=x=>{const n=clamp((7.6-x)/2.6),r=clamp((x+7.6)/5.4);return 1.02*Math.pow(sin(n*PI/2),.62)*lerp(.18,1,ease(r))},up=x=>.62*(1-ease(clamp((x+7.6)/5.4)));
 p.sheet(20,30,(u,v)=>{const x=-7.6+15.2*v,r=prof(x),a=u*TAU;return[x,up(x)+r*cos(a),r*sin(a)]},(u,v,x,y,z)=>{const h=y-up(x);return x<-6.6?B:h>-.02&&h<.16?B:h>-.16&&h<=-.02?Y:h<-.45?0xc4ccda:C});
 for(let i=0;i<19;i++){const x=-4.6+i*.5;for(const e of[-1,1])s.g.put(geo.ball(0),door?0xffe8b0:0x9ad8ff,x,.42,e*(prof(x)*.92+.015),[.10,.14,.05])}
 s.g.sheet(6,2,(u,v)=>{const a=(u-.5)*1.9,x=6.30-.48*v,r=prof(x);return[x+.02,r*cos(a*.7)*(.60+.32*v)+.03,r*sin(a)*.95]},0x4a6a90);
 p.plate([0,0,-.7,2.5,-1.8,2.5,-2.2,0],.16,B,-4.9,1.0,-.08);p.plate([-1.02,1.5,-.70,2.5,-1.8,2.5,-1.88,1.9],.17,Y,-4.9,1.0,-.085);
 for(const e of[-1,1]){wing(p,0xd8dee8,[.9,-.34,e*.6],[-2.0,.25,e*7.4],3.0,1.0,.16);wing(p,C,[-6.0,.72,e*.2],[-7.1,.95,e*2.7],1.6,.7,.08);p.put(geo.box,B,-2.1,.62,e*7.42,[.9,.75,.06],e*.2,0,-.3);
  for(const [x,z] of[[.9,2.6]]){p.put(geo.cyl(.82,14),C,x,-.78,e*z,[.46,1.7,.46],0,0,-PI/2);p.put(geo.ring(.16,16),B,x+.86,-.78,e*z,[.44,.44,.5],0,PI/2);p.box(0xc4ccda,x-.2,-.42,e*z,1.1,.4,.12);E.push(s.move(x+.84,-.78,e*z,k=>{k.p.put(geo.cyl(.05,8),0x5a6478,.06,0,0,[.12,.2,.12],0,0,-PI/2);for(let i=0;i<9;i++)k.p.put(geo.box,0x7a849a,0,.21*cos(i*TAU/9),.21*sin(i*TAU/9),[.02,.36,.09],i*TAU/9)}))}}
 s.g.put(geo.ball(1),0xff4a4a,-2.2,.35,-7.45,.10);s.g.put(geo.ball(1),0x4aff7a,-2.2,.35,7.45,.10)}),T0=m.tick;
 m.gear=sculpt(s=>{for(const [x,z] of[[5.2,0],[-.4,-1.1],[-.4,1.1]]){s.p.beam(0x9aa4b4,[x,-.7,z],[x,-1.55,z],.07);for(const e of[-.13,.13])s.p.put(geo.cyl(1,12),RUB,x,-1.62,z+e,[.26,.16,.26],PI/2)}}).root;m.root.add(m.gear);
 m.tick=(t,e)=>{T0?.(t,e);for(const o of E)o.rotation.x=t*18};return m;
}
