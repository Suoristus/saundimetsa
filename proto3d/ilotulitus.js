// Uudenvuoden raketit kylän yllä. Peli päättää, milloin ja mistä ammutaan (js/world.js, sillan environment.fireworks), ja tämä piirtää raketin sen iästä q (s).
// Kaikki lasketaan varjostimessa iästä, joten raketilla ei ole omaa tilaa. Kuvassa ei ole koko ruudun välähdystä.
import * as T from './lib/three.module.js';
const {sin,cos,PI,sqrt,random}=Math;
export const RISE=1.05,KINDS={
 pallo:{n:132,size:4.8,life:2.2,droop:.34,tail:.11},
 rengas:{n:96,size:4.6,life:2.1,droop:.30,tail:.09},
 paju:{n:116,size:5.2,life:3.4,droop:.42,tail:.30},
 hymy:{n:84,size:3.6,life:2.5,droop:.10,tail:.03,face:1}};
const HUES=[0xffa61f,0xff2580,0x18b8ff,0x3dff3a,0x9440ff,0xff4a14].map(c=>new T.Color().setHex(c,T.LinearSRGBColorSpace)); // suoraan kuvan väreinä: varjostin ei muunna niitä
// Tähtien suunnat. Hymy on tasossa ja kääntyy katsojaan päin: kehä, silmät ja suu.
export function stars(kind,rnd=random){
 const out=[],{n}=KINDS[kind];
 const ball=r=>{const z=2*rnd()-1,a=2*PI*rnd(),s=sqrt(1-z*z);return[s*cos(a)*r,z*r,s*sin(a)*r]};
 if(kind==='rengas')for(let i=0;i<n;i++){const a=2*PI*i/60,c=cos(a),s=sin(a),u=.68*s,v=.73*s;out.push(i<60?[.707*c-.354*u+.612*v,.866*u+.5*v,-.707*c-.354*u+.612*v]:ball(.36))} // rengas on vinossa kameraan nähden (iso.js), ei koskaan pelkkä viiva
 else if(kind==='hymy')for(let i=0;i<n;i++){
  if(i<44){const a=2*PI*i/44;out.push([cos(a),sin(a),0])}
  else if(i<60){const s=i<52?-1:1,a=2*PI*(i%8)/8;out.push([s*.36+.09*cos(a),.30+.14*sin(a),0])}
  else{const a=PI*(1.14+.72*(i-60)/(n-61));out.push([.60*cos(a),.04+.62*sin(a),0])}}
 else for(let i=0;i<n;i++)out.push(ball(kind==='paju'?.55+.45*rnd():.86+.14*rnd()));
 // Sekoitettu järjestys: puhelimella piirretään alkuosa, ja kuvio pysyy silti ehjänä
 if(kind!=='hymy')for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
function quads(dirs){
 const pos=[],dir=[],seed=[],idx=[];dirs.forEach((d,i)=>{const a=random(),b=random();for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){pos.push(x,y,0);dir.push(...d);seed.push(a,b)}const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('dir',new T.Float32BufferAttribute(dir,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,2));g.setIndex(idx);return g;
}
// Viiva kärjestä häntään ruudun tasossa. Leveys on vähintään vajaa kaksi kuvapistettä, jotta tähdet eivät katoa puhelimella.
const LINE=`vec4 h=projectionMatrix*viewMatrix*vec4(head,1.),b=projectionMatrix*viewMatrix*vec4(back,1.);vec2 H=h.xy*span,B=b.xy*span,v=H-B;float L=length(v);v=L>.0001?v/L:vec2(0.,1.);
 float r=max(wide,px*1.4);vec2 p=mix(B-v*r,H+v*r,position.y)+vec2(v.y,-v.x)*position.x*r;q=vec2(position.x,position.y);gl_Position=vec4(p/span,h.z,1.);`;
const HEAD='attribute vec3 dir;attribute vec2 seed;uniform vec3 base,right,up;uniform vec2 span;uniform float a,px;varying vec2 q;varying float glow,hot;';
const BURST=HEAD+`uniform float life,size,droop,tail,face,fx;
 vec3 at(float t){t=max(t,0.);vec3 d=face>.5?right*dir.x+up*dir.y:dir;return base+d*size*(1.-exp(-2.7*t))-vec3(0.,droop*t*t,0.);}
 void main(){float own=life*(face>.5?.94+.06*seed.x:.70+.30*seed.x),t=min(a,own),k=t/own;vec3 head=at(t),back=at(t-tail*(.4+.6*k));
  float tw=k>.5&&fx>.5&&face<.5?.55+.45*sin(a*31.+seed.y*60.):1.;glow=a<0.||a>=own?0.:(1.-k*k*k)*tw;hot=.9*exp(-a*6.);float wide=glow>0.?(face>.5?.21:.15+.13*seed.y)*(1.-.55*k):0.;${LINE}if(glow<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
// Nousu: kipinät syntyvät raketin reitille ja jäävät siihen hiipumaan. dir.x = kuinka kauan sitten kipinä syntyi (0–1)
const CLIMB=HEAD+`uniform float high;const float RISE=${RISE.toFixed(2)};
 vec3 way(float t){float x=clamp(t/RISE,0.,1.);return base+vec3(0.,high*(1.-(1.-x)*(1.-x)),0.);}
 void main(){float born=a-dir.x*.5,age=dir.x*.5;vec3 off=vec3(seed.x-.5,-.9*age,seed.y-.5)*age*1.5,head=way(born)+off,back=way(born-.035)+off;
  glow=born<=0.||born>RISE?0.:(1.-dir.x)*(1.-dir.x);hot=1.-dir.x;float wide=.10*(1.-.5*dir.x);${LINE}if(glow<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const LOOK='uniform vec3 one,two;varying vec2 q;varying float glow,hot;void main(){float c=1.-abs(q.x),core=c*c*c;vec3 k=mix(two,one,smoothstep(.1,.8,q.y));gl_FragColor=vec4((k*(c*.95+core*.8)+vec3(core*core)*(.22+hot))*(.18+.82*q.y*q.y)*min(1.,glow*1.5),1.);}';
// Valo: pehmeä hehku räjähdyksen ympärillä ja himmeä läikkä maassa sen alla
const HALO='uniform vec3 base;uniform vec2 span,size;varying vec2 q;void main(){q=position.xy;vec4 c=projectionMatrix*viewMatrix*vec4(base,1.);gl_Position=vec4(c.xy+q*size/span,0.,1.);}';
const SOFT='uniform vec3 one;uniform float power;varying vec2 q;void main(){float d=max(0.,1.-length(q));gl_FragColor=vec4(one*d*d*power,1.);}';
const paint=(vertexShader,fragmentShader,uniforms,depthTest)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthTest,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation});

export function fireworks(scene){
 const group=new T.Group(),shapes={},live=new Map(),span=new T.Vector2(),right=new T.Vector3(),up=new T.Vector3(),px={value:.02};group.name='raketit';scene.add(group);
 let climb=null,disc=null;const shape=k=>shapes[k]??=quads(stars(k));
 const mesh=(g,m,order)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;group.add(o);return o};
 function make(f){
  const kind=KINDS[f.kind]?f.kind:'pallo',K=KINDS[kind],one=HUES[(f.hue|0)%HUES.length],two=kind==='paju'?one:HUES[((f.hue|0)+2)%HUES.length],v=c=>({value:c}),share={span:v(span),right:v(right),up:v(up),px,one:v(one),two:v(two)};
  climb??=quads(Array.from({length:30},(_,i)=>[i/30,0,0]));disc??=new T.PlaneGeometry(2,2);
  const rise=mesh(climb,paint(CLIMB,LOOK,{...share,one:v(HUES[0]),two:v(HUES[5]),base:v(new T.Vector3()),a:v(0),high:v(f.h)},true),895);
  const burst=mesh(shape(kind),paint(BURST,LOOK,{...share,base:v(new T.Vector3()),a:v(-1),life:v(K.life),size:v(K.size),droop:v(K.droop),tail:v(K.tail),face:v(K.face||0),fx:v(1)},false),897);
  const light=(w,h)=>mesh(disc,paint(HALO,SOFT,{span:v(span),one:v(one),base:v(new T.Vector3()),size:v(new T.Vector2(w,h)),power:v(0)},false),896),halo=light(5.5,5.5),pool=light(8,4.4);
  return{K,rise,burst,halo,pool};
 }
 // list: [{id, x, y (pelin px), h (m), q (s laukaisusta), kind, hue}]
 function update(list,{camera,height=600,high=true,fx=true,ground=0}){
  const now=new Set();if(list.length){span.set((camera.right-camera.left)/2/camera.zoom,(camera.top-camera.bottom)/2/camera.zoom);px.value=2*span.y/height;right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1)}
  for(const f of list){now.add(f.id);let r=live.get(f.id);if(!r)live.set(f.id,r=make(f));
   const x=f.x/20,z=f.y/20,a=f.q-RISE,b=r.burst.material.uniforms,n=r.K.face||high?r.K.n:Math.round(r.K.n*.6);
   r.rise.visible=f.q<RISE+.5;r.rise.material.uniforms.base.value.set(x,ground,z);r.rise.material.uniforms.a.value=f.q;
   r.burst.visible=a>=0&&a<r.K.life;b.base.value.set(x,ground+f.h,z);b.a.value=a;b.fx.value=fx?1:0;r.burst.geometry.setDrawRange(0,6*r.K.n);if(n<r.K.n)r.burst.geometry.setDrawRange(0,6*n);
   const g=fx&&a>=0?Math.min(1,a/.06):0,soft=g*Math.exp(-2.4*a);r.halo.visible=r.pool.visible=soft>.02;r.halo.material.uniforms.base.value.set(x,ground+f.h,z);r.halo.material.uniforms.power.value=.42*soft;r.pool.material.uniforms.base.value.set(x,ground+.1,z);r.pool.material.uniforms.power.value=.30*soft}
  for(const [id,r] of live)if(!now.has(id)){for(const o of [r.rise,r.burst,r.halo,r.pool]){group.remove(o);o.material.dispose()}live.delete(id)}
 }
 return{update,group,count:()=>live.size,dispose(){update([],{});for(const g of [climb,disc,...Object.values(shapes)])g?.dispose();scene.remove(group)}};
}
