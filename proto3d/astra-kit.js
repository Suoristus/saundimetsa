// Astran muovailuvaha: yhdistää palat yhteen geometriaan materiaaleittain.
// Neljä pintaa: p = maalattu, c = kaksipuolinen kangas, u = UV-kangas (hehkuu yöllä), g = valo.
import * as T from './lib/three.module.js';
import {seeded} from './shapes.js';
export {seeded};

export const shared={avatar:{value:new T.Vector3()},radius:{value:0},uv:{value:0},time:{value:0},snow:{value:0}};
// Sama kurkistusaukko kuin iso.js:n cutaway, mutta toimii myös monistetuille puille.
function peek(mat,extra){
 mat.onBeforeCompile=s=>{
  s.uniforms.avatar=shared.avatar;s.uniforms.radius=shared.radius;s.uniforms.uvGlow=shared.uv;s.uniforms.time=shared.time;
  s.fragmentShader='uniform vec3 avatar;uniform float radius,uvGlow,time;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(radius>0.&&gl_FragCoord.z<avatar.z){
    float d=distance(gl_FragCoord.xy,avatar.xy)/radius;
    if(d<1.&&(d<.76||fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))>(d-.76)*4.))discard;
   }`);
  extra?.(s);
 };
 mat.customProgramCacheKey=()=>'astra'+(extra||'');
 return mat;
}
const uvLight=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*uvGlow;')};
// Lumi jää ylöspäin katsoville pinnoille (kaupungin talvi).
export const snowy=s=>{s.uniforms.snow=shared.snow;s.fragmentShader='uniform float snow;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(snow>0.){vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.82,.94),snow*smoothstep(.6,.85,abs(dot(normalize(vNormal),up))));}')};
// Ikkunalasi. Punainen kanava = ikkunan arpa, vihreä = laji (pimeä/kauppa/bileet). Osa ikkunoista syttyy illalla.
const glass=s=>{
 s.vertexShader='varying vec3 wAt;varying float wId;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 wq=vec4(position,1.);wId=.37;
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;wId=fract(dot(instanceMatrix[3].xz,vec2(.1317,.3771)));
 #endif
 wAt=(modelMatrix*wq).xyz;`);
 s.fragmentShader='varying vec3 wAt;varying float wId;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 float id=fract(vColor.r*7.13+vColor.b*3.71+wId),kind=vColor.g;
 float glint=smoothstep(.42,.5,fract((wAt.x-wAt.z)*.21+wAt.y*.16))*(1.-smoothstep(.62,.72,fract((wAt.x-wAt.z)*.21+wAt.y*.16)));
 vec3 pane=mix(vec3(.10,.15,.24),vec3(.24,.36,.48),fract(id*5.3)*.7+glint*.55);
 float lit=kind>.1?1.:step(.56,id),dusk=clamp((uvGlow-.04)*1.7,0.,1.);
 vec3 lamp=mix(vec3(1.,.70,.32),vec3(1.,.84,.55),fract(id*11.));
 if(kind>.6||(kind<.1&&fract(id*37.)>.9))lamp=fract(id*53.)<.34?vec3(.78,.36,1.):fract(id*53.)<.67?vec3(.25,.85,1.):vec3(1.,.4,.7);
 diffuseColor.rgb=mix(pane,lamp,lit*(kind>.1?.2+.4*dusk:.04+.3*dusk));`)
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=lamp*lit*(dusk*.85+(kind>.1?.05:0.));');
};
export const mats={
 w:peek(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),glass),
 p:peek(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),snowy),
 c:peek(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),
 u:peek(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uvLight),
 g:peek(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
};
export const peekable=peek;

const plain=new WeakMap();
const flat=g=>{if(!g.index)return g;if(!plain.has(g))plain.set(g,g.toNonIndexed());return plain.get(g)};
const cache=new Map();
const shape=(key,fn)=>{if(!cache.has(key))cache.set(key,flat(fn()));return cache.get(key)};
export const geo={
 box:shape('box',()=>new T.BoxGeometry()),
 quad:shape('quad',()=>new T.PlaneGeometry()),
 ball:(d=1)=>shape('ball'+d,()=>new T.IcosahedronGeometry(1,d)),
 cyl:(top=1,n=8)=>shape('cyl'+top+'/'+n,()=>new T.CylinderGeometry(top,1,1,n)),
 ring:(r=.1,n=16,arc=Math.PI*2,k=5)=>shape('ring'+r+'/'+n+'/'+arc+'/'+k,()=>new T.TorusGeometry(1,r,k,n,arc)),
 disc:(n=16)=>shape('disc'+n,()=>new T.CircleGeometry(1,n)),
 dome:(n=9,k=4)=>shape('dome'+n+'/'+k,()=>new T.SphereGeometry(1,n,k,0,Math.PI*2,0,Math.PI/2))
};

// Muotokuvissa ja kuvakkeissa pinnat jaetaan tiheämmin: dense.k = 1 pelissä, 2 kuvassa.
export const dense={k:1};
export function clay(){
 const pos=[],rgb=[],flags=[],deco=[],v=new T.Vector3(),a=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();
 const up=new T.Vector3(0,1,0),stack=[new T.Matrix4()],place=new T.Vector3(),size=new T.Vector3();
 // Väri voi olla luku tai funktio (kolmion keskipiste → luku). Kolmiolla on yksi väri.
 function bake(g,color,each){
  const at=g.attributes.position,fn=typeof color==='function';
  m.premultiply(stack.at(-1));
  let tone=color;if(!fn)c.set(color);
  for(let i=0;i<at.count;i+=3){
   const start=pos.length;
   for(let k=0;k<3;k++){v.fromBufferAttribute(at,i+k).applyMatrix4(m);pos.push(v.x,v.y,v.z)}
   if(each){for(let k=0;k<3;k++){c.set(each[i+k]);rgb.push(c.r,c.g,c.b);flags.push(each[i+k]>>24&3)}continue}
   if(fn)c.set(tone=color((pos[start]+pos[start+3]+pos[start+6])/3,(pos[start+1]+pos[start+4]+pos[start+7])/3,(pos[start+2]+pos[start+5]+pos[start+8])/3));
   // Värin ylimmät bitit kertovat hehkun: 1 = UV-valossa, 2 = aina.
   const mark=tone>>24&3;
   for(let k=0;k<3;k++){rgb.push(c.r,c.g,c.b);flags.push(mark)}
  }
 }
 function put(g,color,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0){
  if(rx.isQuaternion)q.copy(rx);else q.setFromEuler(e.set(rx,ry,rz,'YXZ'));
  if(Array.isArray(s))size.set(...s);else size.setScalar(s);
  m.compose(place.set(x,y,z),q,size);bake(flat(g),color);
 }
 const box=(color,x,y,z,w,h,d,rx,ry,rz)=>put(geo.box,color,x,y,z,[w,h,d],rx,ry,rz);
 function beam(color,A,B,r,top=1,n=6){
  a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const l=a.length();
  const turn=new T.Quaternion().setFromUnitVectors(up,a.normalize());
  put(geo.cyl(top,n),color,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,[r,l,r],turn);
 }
 // Kaareva putki pisteiden kautta. r voi oheta loppua kohti.
 // Yhtenäinen pinta: renkaat seuraavat toisiaan ilman saumoja, ja päät ovat kiinni.
 function tube(color,points,r,r2=r,n=6,steps=points.length*3){
  n=Math.max(n,Math.round(Math.min(n,8)*dense.k));steps=Math.round(steps*dense.k);
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),P=[],tri=[],T0=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3();
  for(let i=0;i<=steps;i++){const p=curve.getPoint(i/steps);curve.getTangent(i/steps,T0);
   if(!i)N.set(Math.abs(T0.y)>.9?1:0,Math.abs(T0.y)>.9?0:1,0);
   N.addScaledVector(T0,-N.dot(T0));if(N.lengthSq()<1e-9)N.set(T0.y,-T0.x,T0.z+.1).addScaledVector(T0,-(T0.z+.1)*T0.z);N.normalize();B.crossVectors(T0,N);
   const k=T.MathUtils.lerp(r,r2,i/steps);P.push([...Array(n)].map((_,j)=>{const w=j/n*Math.PI*2,c=Math.cos(w)*k,s=Math.sin(w)*k;return[p.x+N.x*c+B.x*s,p.y+N.y*c+B.y*s,p.z+N.z*c+B.z*s]}),[p.x,p.y,p.z])}
  const at=i=>P[i*2],mid=i=>P[i*2+1];
  for(let j=0;j<n;j++){const q=(j+1)%n;tri.push(...mid(0),...at(0)[q],...at(0)[j],...mid(steps),...at(steps)[j],...at(steps)[q]);
   for(let i=0;i<steps;i++)tri.push(...at(i)[j],...at(i)[q],...at(i+1)[q],...at(i)[j],...at(i+1)[q],...at(i+1)[j])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri,3));m.identity();bake(g,color);
 }
 // Pinta funktiosta (u,v) → [x,y,z]. Väri (u,v,x,y,z) ruuduittain.
 // smooth = väri lasketaan jokaiselle kulmalle ja liukuu ruudun yli (iho).
 function sheet(nu,nv,fn,color,smooth){
  if(dense.k>1){nu=Math.round(nu*dense.k);if(nv>1)nv=Math.round(nv*dense.k)}
  const tri=[];const colors=[];const at=(i,j,P)=>color(i/nu,j/nv,...P);
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const A=fn(i/nu,j/nv),B=fn((i+1)/nu,j/nv),C=fn((i+1)/nu,(j+1)/nv),D=fn(i/nu,(j+1)/nv);
   tri.push(...A,...B,...C,...A,...C,...D);
   if(smooth){const a=at(i,j,A),b=at(i+1,j,B),c2=at(i+1,j+1,C),d=at(i,j+1,D);colors.push(a,b,c2,a,c2,d);continue}
   const k=typeof color==='function'?color((i+.5)/nu,(j+.5)/nv,...A.map((n,o)=>(n+C[o])/2)):color;
   colors.push(k,k);
   // Kuosi (puppet.js: ink) tarvitsee ruudun paikan kankaalla.
   if(k&0x4000000)deco.push([pos.length/3+(i*nv+j)*6,i/nu,j/nv,(i+1)/nu,(j+1)/nv,this.print]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri,3));
  let n=0;m.identity();if(smooth)bake(g,0,colors);else bake(g,()=>colors[n++]);
 }
 // Levy ääriviivasta [x,y, x,y …], paksuus z-suuntaan.
 function plate(points,depth,color,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0){
  const sh=new T.Shape();for(let i=0;i<points.length;i+=2)i?sh.lineTo(points[i],points[i+1]):sh.moveTo(points[0],points[1]);
  put(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false}),color,x,y,z,s,rx,ry,rz);
 }
 function inside(x,y,z,ry,fn){
  const next=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z).premultiply(stack.at(-1));
  stack.push(next);fn();stack.pop();
 }
 // Kallista koko tähänastinen vaha x-akselin ympäri pisteessä (y,z).
 function tilt(y,z,a){const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<pos.length;i+=3){const Y=pos[i+1]-y,Z=pos[i+2]-z;pos[i+1]=y+Y*c-Z*s;pos[i+2]=z+Y*s+Z*c}}
 // shade: tummenna maan rajaa, jotta mallit istuvat alustaansa ilman jälkikäsittelyä.
 function geometry(shade=0){
  const g=new T.BufferGeometry();
  if(shade)for(let i=1;i<pos.length;i+=3){
   const k=.62+.38*T.MathUtils.smoothstep(pos[i],-.05,shade);
   rgb[i-1]*=k;rgb[i]*=k;rgb[i+1]*=k;
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();return g;
 }
 return {put,box,beam,tube,sheet,plate,inside,tilt,geometry,flags,deco,print:null,get size(){return pos.length}};
}

// Yksi malli: vaha kullekin pinnalle, liikkuvat osat, lamput ja animaatio.
export function sculpt(build){
 const root=new T.Group(),ticks=[],lamps=[];
 function part(parent){
  const group=new T.Group();parent.add(group);
  const s={group,p:clay(),c:clay(),u:clay(),g:clay(),w:clay(),
   move:(x,y,z,fn)=>{const k=part(group);k.group.position.set(x,y,z);fn(k);k.bake(0);return k.group},
   tick:fn=>ticks.push(fn),lamp:(x,y,z,color,power=1,reach=11)=>lamps.push({x,y,z,color,power,reach}),
   bake(shade){
    for(const id of ['p','c','u','g','w'])if(s[id].size){
     const o=new T.Mesh(s[id].geometry(id==='g'||id==='w'?0:shade),mats[id]);
     o.castShadow=id!=='g'&&id!=='w';o.receiveShadow=id==='p'||id==='c';group.add(o);
    }
   }};
  return s;
 }
 const s=part(root);build(s);s.bake(.75);root.userData.label=s.label;
 return {root,lamps,tick:(t,env)=>{for(const fn of ticks)fn(t,env)}};
}

// 5 × 5 -pikselifontti. Kirjaimet ovat hehkuvia kuutioita kuten 2D-pelin kylteissä.
const font={A:'.###. #...# ##### #...# #...#',B:'####. #...# ####. #...# ####.',C:'.#### #.... #.... #.... .####',D:'####. #...# #...# #...# ####.',
 E:'##### #.... ####. #.... #####',F:'##### #.... ####. #.... #....',G:'.#### #.... #..## #...# .####',H:'#...# #...# ##### #...# #...#',
 I:'..#.. ..#.. ..#.. ..#.. ..#..',J:'....# ....# ....# #...# .###.',K:'#...# #..#. ###.. #..#. #...#',L:'#.... #.... #.... #.... #####',
 M:'#...# ##.## #.#.# #...# #...#',N:'#...# ##..# #.#.# #..## #...#',O:'.###. #...# #...# #...# .###.',P:'####. #...# ####. #.... #....',
 R:'####. #...# ####. #..#. #...#',S:'.#### #.... .###. ....# ####.',T:'##### ..#.. ..#.. ..#.. ..#..',U:'#...# #...# #...# #...# .###.',
 0:'.###. #..## #.#.# ##..# .###.',2:'####. ....# .###. #.... #####',
 V:'#...# #...# #...# .#.#. ..#..',W:'#...# #...# #.#.# ##.## #...#',X:'#...# .#.#. ..#.. .#.#. #...#',Y:'#...# .#.#. ..#.. ..#.. ..#..'};
for(const k in font)font[k]=font[k].replaceAll(' ','');
export function letters(k,text,color,x,y,z,px=.08,depth=.05,ry=0){
 const width=[...text].reduce((n,ch)=>n+(ch==='I'?4:ch===' '?3:6),-1);
 k.inside(x,y,z,ry,()=>{
  let left=-width/2;
  for(const ch of text){
   const base=ch==='Ä'?'A':ch==='Ö'?'O':ch,bits=font[base],shift=ch==='I'?-1:0;
   if(!bits){left+=3;continue}
   for(let r=0;r<5;r++)for(let i=0;i<5;i++)if(bits[r*5+i]==='#'){
    let n=1;while(i+n<5&&bits[r*5+i+n]==='#')n++;
    k.box(typeof color==='function'?color(left/width+.5):color,(left+shift+i+n/2)*px,(2-r)*px,0,n*px*.97,px*.97,depth);i+=n-1;
   }
   if(base!==ch)for(const d of [1,3])k.box(typeof color==='function'?color(left/width+.5):color,(left+d+.5)*px,3.6*px,0,px*.9,px*.9,depth);
   left+=ch==='I'?4:6;
  }
 });
 return width*px;
}

// ---- piirretyt kankaat (vain selaimessa; testissä pelkkä väri)
export function picture(w,h,draw,fallback=0x8a4fd8){
 const mat=peek(new T.MeshBasicMaterial({side:T.DoubleSide}));
 if(typeof document==='undefined'){mat.color.set(fallback);return mat}
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);
 mat.map=new T.CanvasTexture(cv);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
 return mat;
}
export function mandala(g,w,h,colors,n=12){
 g.fillStyle=colors[0];g.fillRect(0,0,w,h);g.translate(w/2,h/2);
 const R=w/2;
 for(let k=0;k<7;k++){
  const r=R*(1-k*.135),petals=n*(k%2?1:2)/(k>3?2:1)|0;
  g.fillStyle=colors[1+k%(colors.length-1)];g.strokeStyle=colors[0];g.lineWidth=R*.014;
  for(let i=0;i<petals;i++){
   g.save();g.rotate((i+(k%2)/2)*Math.PI*2/petals);
   const a=Math.PI*r*.62/petals;
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(a*1.5,-r*.45,a*1.3,-r*.8,0,-r);g.bezierCurveTo(-a*1.3,-r*.8,-a*1.5,-r*.45,0,0);g.fill();g.stroke();
   g.fillStyle=colors[1+(k+2)%(colors.length-1)];g.beginPath();g.arc(0,-r*.78,a*.34,0,7);g.fill();
   g.fillStyle=colors[1+k%(colors.length-1)];g.restore();
  }
 }
 g.fillStyle='#fffbe0';g.beginPath();g.arc(0,0,R*.075,0,7);g.fill();
}
const hex=c=>[c>>16&255,c>>8&255,c&255];
// Solmuvärjäys: kierre, jonka säteet lainehtivat.
export function tiedye(g,w,h,colors,arms=3,twist=9){
 const d=g.createImageData(w,h),p=colors.map(hex);
 for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){
  const a=(x/w-.5)*w/h,b=y/h-.5,r=Math.hypot(a,b),th=Math.atan2(b,a);
  let k=(th*arms/6.283+r*twist+.16*Math.sin(th*9+r*21)+100)%1*p.length;
  const i=k|0,f=Math.min(1,Math.max(0,(k-i-.6)/.4)),A=p[i%p.length],B=p[(i+1)%p.length],e=.9+.1*Math.sin(r*90+th*7);
  for(let j=0;j<3;j++)d.data[o+j]=(A[j]*(1-f)+B[j]*f)*e;
  d.data[o+3]=255;
 }
 g.putImageData(d,0,0);
}
