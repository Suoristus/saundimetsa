// Vesi yhdestä rantakentästä: etäisyys rantaan metreinä (+ vedessä), järvi/puro ja kivien vaahto.
// Maasto (terrain.js) ja vesipinta lukevat samaa kenttää, joten ranta osuu aina kohdalleen.
import * as T from './lib/three.module.js';
import {kit,seeded} from './shapes.js';
import {RINGS} from './saa.js';

const K=4,SIGMA=2.7,MARGIN=36,cache=new WeakMap();
function blur(a,w,h,sigma){
 const r=Math.ceil(sigma*2.5),k=[];let sum=0;
 for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sigma*sigma));k.push(v);sum+=v}
 const b=new Float32Array(a.length),c=new Float32Array(a.length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=k[i+r]*a[y*w+Math.max(0,Math.min(w-1,x+i))];b[y*w+x]=s/sum}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=k[i+r]*b[Math.max(0,Math.min(h-1,y+i))*w+x];c[y*w+x]=s/sum}
 return c;
}
export function shore(d){
 const G=d.WO_G;if(cache.has(G))return cache.get(G);
 const gw=d.WO_GW,gh=d.WO_GH,w=gw*K,h=gh*K,wet=new Float32Array(w*h),lake=new Float32Array(w*h);
 const at=(x,z)=>x<0||z<0||x>=gw||z>=gh?0:G[z*gw+x];
 // Sillan alla on vettä vain oikean veden kohdalla, ei koko pitkospuiden matkalla.
 const under=(x,z)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const t=at(x+a,z+b);if(t===3||t===5)return t}return 0};
 for(let z=0;z<gh;z++)for(let x=0;x<gw;x++){
  let t=at(x,z);if(t===6)t=under(x,z);if(t!==3&&t!==5)continue;
  for(let b=0;b<K;b++)for(let a=0;a<K;a++){const i=(z*K+b)*w+x*K+a;wet[i]=1;if(t===3)lake[i]=1}
 }
 const m=blur(wet,w,h,SIGMA),l=blur(lake,w,h,SIGMA*2),n=blur(wet,w,h,SIGMA*2),dist=new Float32Array(w*h).fill(1e3);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,v=m[i]-.5;
  if([1,-1,w,-w].some(o=>(m[i+o]-.5)*v<=0))dist[i]=Math.min(1,Math.abs(v)/Math.max(.02,Math.hypot(m[i+1]-m[i-1],m[i+w]-m[i-w])/2));
 }
 const D=Math.SQRT2,pull=(i,o,c)=>{if(dist[i+o]+c<dist[i])dist[i]=dist[i+o]+c};
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;pull(i,-1,1);pull(i,-w,1);pull(i,-w-1,D);pull(i,-w+1,D)}
 for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;pull(i,1,1);pull(i,w,1);pull(i,w+1,D);pull(i,w-1,D)}
 const S=new Float32Array(w*h),L=new Float32Array(w*h),foam=new Float32Array(w*h);
 for(let i=0;i<S.length;i++){S[i]=Math.max(-4,Math.min(6,dist[i]/K))*(m[i]>.5?1:-1);L[i]=n[i]>.002?l[i]/n[i]:1}
 for(let x=0;x<w;x++){S[x]=S[w+x];S[(h-1)*w+x]=S[(h-2)*w+x]}
 for(let y=0;y<h;y++){S[y*w]=S[y*w+1];S[y*w+w-1]=S[y*w+w-2]}
 const mirror=(v,n)=>{v=((v%(2*n))+2*n)%(2*n);return v<n?v:2*n-1-v};
 const field={w,h,K,S,L,foam,
  at(x,z){ // kaksilineaarinen, kartan ulkopuolella peilikuva
   const a=x*K-.5,b=z*K-.5,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,g=(p,q)=>S[mirror(q,h)*w+mirror(p,w)];
   return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v;
  },
  lake:(x,z)=>L[Math.max(0,Math.min(h-1,z*K|0))*w+Math.max(0,Math.min(w-1,x*K|0))]};
 field.stones=stones(field,d);
 cache.set(G,field);return field;
}
// Kiviä puroon ja rannoille. Puron kivi kuohuttaa vettä alavirtaan (etelään).
function stones(f,d){
 const r=seeded(4242),out=[],G=d.WO_G,bridge=(x,z)=>{for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(G[Math.floor(z+b)*d.WO_GW+Math.floor(x+a)]===6)return true;return false};
 for(let n=0;n<26000&&out.length<560;n++){
  const x=r()*d.WO_GW,z=r()*d.WO_GH,s=f.at(x,z);if(s<-.5||s>.75)continue;
  const lake=f.lake(x,z)>.5,size=(lake?.10:.09)+.20*r()**2.2;
  if(lake&&(s>.35||r()<.45)||bridge(x,z)||out.some(p=>Math.hypot(p.x-x,p.z-z)<p.size+size+.12+(lake?.5:.25)*r()))continue;
  out.push({x,z,size,turn:r()*6.28,flat:.5+.35*r(),tone:r()});
  if(!lake&&s>-.05)for(let b=-2;b<=9;b++)for(let a=-4;a<=4;a++){
   const X=Math.round(x*K)+a,Z=Math.round(z*K)+b;if(X<0||Z<0||X>=f.w||Z>=f.h)continue;
   const q=Math.hypot(a/(1.1+size*7+.12*Math.max(0,b)),b<0?b/2:b/9);f.foam[Z*f.w+X]=Math.max(f.foam[Z*f.w+X],Math.max(0,1-q)*(.6+size*1.6));
  }
 }
 return out;
}

export function waterSurface(scene,d){
 const f=shore(d),gw=d.WO_GW,gh=d.WO_GH,half=T.DataUtils.toHalfFloat,data=new Uint16Array(f.w*f.h*4);
 for(let i=0;i<f.S.length;i++){data[i*4]=half(f.S[i]);data[i*4+1]=half(f.L[i]);data[i*4+2]=half(f.foam[i]);data[i*4+3]=half(1)}
 const map=new T.DataTexture(data,f.w,f.h,T.RGBAFormat,T.HalfFloatType);
 map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.needsUpdate=true;
 // Laatat vain sinne, missä on vettä (myös kartan reunan yli peilautuvalle purolle).
 const pos=[],lakeMask=[],tile=4;
 for(let z=-MARGIN;z<gh+MARGIN;z+=tile)for(let x=-MARGIN;x<gw+MARGIN;x+=tile){
  let best=-9;for(let b=0;b<=tile;b++)for(let a=0;a<=tile;a++)best=Math.max(best,f.at(x+a,z+b));
  if(best<-.8)continue;
  const X=x+tile,Z=z+tile,y=.026,l=f.lake(x+tile/2,z+tile/2)>.5?1:0;
  pos.push(x,y,z,x,y,Z,X,y,Z,x,y,z,X,y,Z,X,y,z);for(let i=0;i<6;i++)lakeMask.push(l);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('lakeMask',new T.Float32BufferAttribute(lakeMask,1));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{time:{value:0},day:{value:1},frozen:{value:0},rain:{value:0},dull:{value:0},mist:{value:scene.fog.color},range:{value:new T.Vector2()},field:{value:map},size:{value:new T.Vector2(gw,gh)}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`uniform float time,day,frozen,rain,dull;uniform vec3 mist;uniform vec2 range,size;uniform sampler2D field;varying vec3 p;
   ${RINGS}
   vec2 rnd(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
   float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(rnd(i).x,rnd(i+vec2(1,0)).x,f.x),mix(rnd(i+vec2(0,1)).x,rnd(i+vec2(1,1)).x,f.x),f.y);}
   // Soluverkko: valon juovat pohjassa
   float net(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=rnd(i+g);o=.5+.42*sin(time*.55+6.283*o);float e=length(g+o-f);if(e<a){b=a;a=e;}else if(e<b)b=e;}return b-a;}
   void main(){
    vec4 t=texture2D(field,p.xz/size);
    float wob=noise(p.xz*1.7+time*.12)-.5,s=t.r+.10*wob,lake=smoothstep(.42,.58,t.g),alpha=smoothstep(-.02,.07,t.r+.05*(noise(p.xz*3.1)-.5));
    if(alpha<.01)discard;
    // Järvi: kolme pehmeää syvyyssävyä, valoverkko matalassa, tuulen laikut syvällä
    vec3 shallow=vec3(.30,.62,.52),mid=vec3(.045,.36,.42),deep=vec3(.018,.15,.27);
    float dep=s+.35*(noise(p.xz*.55+3.)-.5);
    vec3 col=mix(shallow,mid,smoothstep(.10,1.0,dep));col=mix(col,deep,smoothstep(1.2,3.6,dep));
    float web=1.-smoothstep(.02,.13,net(p.xz*1.15+vec2(.25*wob,time*.03)));
    col+=web*vec3(.16,.24,.20)*(1.-smoothstep(.5,2.6,s))*.75;
    float gust=smoothstep(.52,.78,noise(p.xz*.16+vec2(time*.05,-time*.03)));
    float rip=sin(p.x*2.2+p.z*5.4+time*1.5+3.*noise(p.xz*.9))*.5+.5;
    col+=gust*smoothstep(.80,.98,rip)*vec3(.20,.30,.32)*smoothstep(.7,1.8,s);
    float ring=fract(s*1.25-time*.10+.5*noise(p.xz*.7));
    float foam=(1.-smoothstep(.035,.10,abs(s-.11-.035*sin(time*1.1+p.x*1.3+p.z))))*.85+smoothstep(.90,.97,ring)*(1.-smoothstep(.2,1.15,s))*.45;
    // Puro: vesi virtaa etelään, juovat ja kivien kuohu kulkevat mukana
    vec2 q=vec2(p.x*3.4+.9*sin(p.z*.7),p.z*.62-time*.95);
    float n1=noise(q),n2=noise(q*vec2(1.9,1.6)+7.),run=smoothstep(.56,.72,n1*.62+n2*.38);
    vec3 stream=mix(vec3(.26,.55,.50),vec3(.05,.33,.40),smoothstep(.05,.70,s));
    stream=mix(stream,vec3(.55,.80,.78),run*.42);
    float churn=smoothstep(.34,.60,t.b*(.55+.9*noise(vec2(p.x*5.,p.z*3.-time*2.6))));
    col=mix(stream,col,lake);foam=mix(max(churn*.62,(1.-smoothstep(.02,.07,abs(s-.07)))*.55),foam,lake);
    col=mix(col,vec3(.90,.97,.95),clamp(foam,0.,1.)*.9);
    // Harmaa taivas vie vedestä kirkkauden, sade tekee pintaan renkaita
    col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*vec3(.74,.96,1.04),.42*dull)*(1.-.20*dull);
    if(rain>.01)col+=rain*vec3(.34,.42,.44)*(rings(p.xz,time,.85)+.8*rings(p.xz+4.3,time*1.1+2.,.55));
    // Talvi: järvi jäätyy kokonaan, purossa jää kasvaa reunoilta ja keskellä solisee
    if(frozen>.5){
     vec2 e=vec2(p.x+.33*p.z,p.z-.33*p.x);
     float frost=noise(e*.8),crack=1.-smoothstep(.0,.035,abs(fract(e.y*.27+.16*abs(fract(e.x*.43)-.5)+.06*sin(e.x))-.5));
     vec3 ice=mix(vec3(.36,.62,.78),vec3(.72,.88,.96),.25+.5*frost);ice=mix(ice,vec3(.93,.98,1.),crack*.7);
     ice=mix(ice,vec3(.86,.92,.98),smoothstep(.58,.70,noise(p.xz*.42+9.))*.85);
     ice=mix(vec3(.93,.97,1.),ice,smoothstep(.05,.45,s));
     float cover=max(lake,1.-smoothstep(.28,.40,s+.22*wob));col=mix(col,ice,cover);
    }
    float depth=-(viewMatrix*vec4(p,1.)).z;
    gl_FragColor=vec4(mix(col*(.19+.81*day),mist,smoothstep(range.x,range.y,depth)),alpha);
    #include <colorspace_fragment>
   }`});
 const mesh=new T.Mesh(geo,mat);mesh.name='water';mesh.renderOrder=-1;scene.add(mesh);
 // Rantakivet omissa lohkoissaan
 const k=kit();k.part('stone',0xffffff,0,.2,0,1,.8,.92);const geoStone=k.geo(),stoneMat=new T.MeshLambertMaterial({vertexColors:true}),blocks=new Map(),m=new T.Object3D(),c=new T.Color();
 for(const s of f.stones){const id=(s.x/20|0)+','+(s.z/20|0);if(!blocks.has(id))blocks.set(id,[]);blocks.get(id).push(s)}
 for(const list of blocks.values()){
  const o=new T.InstancedMesh(geoStone,stoneMat,list.length);o.name='rantakivet';o.castShadow=o.receiveShadow=true;
  list.forEach((s,i)=>{m.position.set(s.x,0,s.z);m.rotation.set(0,s.turn,0);m.scale.set(s.size*1.25,s.size*s.flat*1.3,s.size);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,c.setHSL(.10+.45*s.tone*.3,.06+.05*s.tone,.40+.20*s.tone))});
  o.computeBoundingSphere();scene.add(o);
 }
 return mat.uniforms;
}
