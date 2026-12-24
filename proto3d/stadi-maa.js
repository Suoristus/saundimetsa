// Kaupunkien maa (Helsinki, Porvoo, Oulu): mäet, rannat, kadut, kiskot, aukiot, puistot, meri, ratakuilu, tunnelit, vallit ja metrosilta.
// Kadut ja puistot tulevat kaupunkisillan datasta, maaston muodot pelin kartasta (js/helsinki.js, hsHt).
import * as T from './lib/three.module.js';
import {clay,geo,seeded,shared,snowy,mats,peekable} from './astra-kit.js';

export const tone=(c,k)=>{const r=Math.min(255,(c>>16&255)*k)|0,g=Math.min(255,(c>>8&255)*k)|0,b=Math.min(255,(c&255)*k)|0;return r<<16|g<<8|b};
export const SEA=-.75,PIT=-2.3;const OUT=46; // reunan jatke, meren pinta ja ratakuilun pohja metreinä
export const within=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1]||1e-9)+p[i])c=!c;return c};
const metres=a=>a.map(v=>v/20);
const box=p=>{const x=p.filter((_,i)=>!(i%2)),z=p.filter((_,i)=>i%2);return[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]};
// Ajoneuvojen ja kiskojen reitti pyöristetyin kulmin. d kulkee pelin omaa murtoviivaa.
export function route(points,R=2.4){
 const q=metres(points),at=[0];for(let i=2;i<q.length;i+=2)at.push(at.at(-1)+Math.hypot(q[i]-q[i-2],q[i+1]-q[i-1]));
 const len=at.at(-1),raw=d=>{let i=0;while(i<at.length-2&&d>at[i+1])i++;const k=(d-at[i])/(at[i+1]-at[i]||1);return[q[2*i]+(q[2*i+2]-q[2*i])*k,q[2*i+1]+(q[2*i+3]-q[2*i+1])*k,i]};
 return {len,at(d,side=0){
  let [x,z,i]=raw(d),dx=q[2*i+2]-q[2*i],dz=q[2*i+3]-q[2*i+1];
  for(let n=1;n<at.length-1;n++)if(Math.abs(d-at[n])<R){const A=raw(at[n]-R),B=raw(at[n]+R),t=(d-at[n]+R)/(2*R),u=1-t,cx=q[2*n],cz=q[2*n+1];
   x=u*u*A[0]+2*u*t*cx+t*t*B[0];z=u*u*A[1]+2*u*t*cz+t*t*B[1];dx=2*u*(cx-A[0])+2*t*(B[0]-cx);dz=2*u*(cz-A[1])+2*t*(B[1]-cz)}
  const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;return[x-dz*side,z+dx*side,dx,dz];
 }};
}

// ---- pinnat. Maahan ei tehdä näköaukkoa, siksi oma varjostin.
const ground=(m,f=snowy)=>{m.onBeforeCompile=s=>{s.uniforms.snow=shared.snow;f(s)};return m};
const flatMat=ground(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
// Vallin jyrkkäkin rinne saa lumen
const bankMat=peekable(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),s=>{snowy(s);s.fragmentShader=s.fragmentShader.replace('smoothstep(.6,.85','smoothstep(.15,.45')});
function tile(size,draw,color=0xffffff,snow=1){
 const mat=ground(new T.MeshLambertMaterial({vertexColors:true}),s=>{snowy(s);s.fragmentShader=s.fragmentShader.replace('snow*smoothstep(.6,.85',snow.toFixed(2)+'*snow*smoothstep(.3,.6')});
 mat.customProgramCacheKey=()=>'maa'+snow;mat.color.set(color);
 if(typeof document==='undefined')return mat;
 const cv=document.createElement('canvas');cv.width=cv.height=size;draw(cv.getContext('2d'),size,seeded(size+draw.length*7+color%97));
 mat.map=new T.CanvasTexture(cv);mat.map.colorSpace=T.SRGBColorSpace;mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping;mat.map.anisotropy=8;return mat;
}
const speck=(g,n,r,list,n2)=>{for(let i=0;i<n2;i++){g.fillStyle=list[r()*list.length|0];const w=1+r()*3;g.fillRect(r()*n,r()*n,w,w*.8)}};
const grain={
 yard:(g,n,r)=>{g.fillStyle='#e9e6dc';g.fillRect(0,0,n,n);speck(g,n,r,['#ffffff66','#c9c2ae88','#d8d2c077'],1500)},
 slab:(g,n,r)=>{g.fillStyle='#b6aea2';g.fillRect(0,0,n,n);const k=n/8;for(let y=0;y<8;y++)for(let x=-1;x<8;x++){g.fillStyle=['#d8d0c3','#cfc7ba','#e0d8cb','#c8c0b4'][r()*4|0];g.fillRect((x+(y%2)/2)*k+1.5,y*k+1.5,k-3,k-3)}speck(g,n,r,['#ffffff33','#7a706433'],500)},
 sett:(g,n,r)=>{g.fillStyle='#8d8178';g.fillRect(0,0,n,n);const k=n/16;for(let y=0;y<16;y++)for(let x=-1;x<16;x++){g.fillStyle=['#c9b8a8','#bda999','#d6c7b6','#b3a497','#cdb3a2'][r()*5|0];g.beginPath();g.roundRect((x+(y%2)/2)*k+1,y*k+1,k-2,k-2,3);g.fill()}},
 road:(g,n,r)=>{g.fillStyle='#6d6a74';g.fillRect(0,0,n,n);speck(g,n,r,['#7d7a86','#5f5c68','#8a8792aa','#57546088'],3200)},
 grass:(g,n,r)=>{g.fillStyle='#86b45a';g.fillRect(0,0,n,n);for(let i=0;i<900;i++){g.strokeStyle=['#9cc86a','#74a24e','#a8d070','#6a9848'][r()*4|0];g.lineWidth=1.4;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*4-2,y-3-r()*5);g.stroke()}for(let i=0;i<26;i++){g.fillStyle=['#fff6d8','#ffe07a','#ffd0e8'][i%3];g.fillRect(r()*n,r()*n,3,3)}},
 sand:(g,n,r)=>{g.fillStyle='#dcc496';g.fillRect(0,0,n,n);speck(g,n,r,['#eedbb0','#c8ae7e','#b89c6c99'],1800)},
 // Yksi raide: ratapölkyt ja kiskot sepelillä. Leveys 2,3 m, jakso 2,4 m.
 rail:(g,n,r)=>{g.fillStyle='#7d7468';g.fillRect(0,0,n,n);speck(g,n,r,['#948a7c','#675f55','#a89d8e','#5a534a'],4200);for(let i=0;i<4;i++){g.fillStyle=['#6b4a34','#5d402d','#74523a'][i%3];g.fillRect(n*.18,(i+.28)*n/4,n*.64,n*.105)}for(const x of [.31,.69]){g.fillStyle='#4a4650';g.fillRect((x-.022)*n,0,n*.044,n);g.fillStyle='#d6d2d8';g.fillRect((x-.009)*n,0,n*.018,n)}}
};
let surface;
const surfaces=()=>surface??={yard:tile(256,grain.yard),slab:tile(256,grain.slab,0xffffff,.6),sett:tile(256,grain.sett,0xffffff,.62),road:tile(256,grain.road,0xffffff,.35),grass:tile(256,grain.grass),sand:tile(256,grain.sand,0xffffff,.55),rail:tile(256,grain.rail)};

// ---- maaston ruudukko: korkeudet 2 metrin välein, lisäviivat laitureiden, radan ja siltojen reunoilla
function field(map,W,H,holes,state,under,decks){
 const lines=(n,k)=>{const s=new Set();for(let v=0;v<=n;v+=2)s.add(v);s.add(n);for(let v=6;v<OUT;v+=8){s.add(-v);s.add(n+v)}s.add(-OUT);s.add(n+OUT);for(const p of holes)p.forEach((v,i)=>{if(i%2===k)s.add(v)});const a=[...s].sort((x,y)=>x-y);return a.filter((v,i)=>!i||v-a[i-1]>.02)};
 const xs=lines(W,0),zs=lines(H,1),nx=xs.length,nz=zs.length,h=new Float32Array(nx*nz),kind=new Uint8Array(nx*nz),base=new Uint8Array(nx*nz),cx=x=>Math.max(.01,Math.min(W-.01,x)),cz=z=>Math.max(.01,Math.min(H-.01,z));
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const v=hsHt(map,cx(xs[i]),cz(zs[j]));h[i*nz+j]=Math.abs(v)<.004?0:v;if(i+1<nx&&j+1<nz){const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;kind[i*nz+j]=state(x,z);base[i*nz+j]=under(x,z)}}
 // kind: 0 maa, 1 laiturivesi, 2 ratakuilu, 4 silta (pinta aina tasossa 0), base = mitä sillan alla on; flat = koko ruutu tasainen
 const table=(a,n)=>{const t=new Uint16Array(n+2*OUT+2);let i=0;for(let v=0;v<t.length;v++){while(i+2<a.length&&a[i+1]<=v-OUT)i++;t[v]=i}return t},tx=table(xs,Math.ceil(W)),tz=table(zs,Math.ceil(H));
 const find=(a,t,v)=>{let i=t[Math.max(0,Math.min(t.length-1,Math.floor(v+OUT)))];while(i+2<a.length&&a[i+1]<=v)i++;return i},ix=x=>find(xs,tx,x),iz=z=>find(zs,tz,z);
 const flat=(i,j)=>kind[i*nz+j]>0||!(h[i*nz+j]||h[i*nz+j+1]||h[(i+1)*nz+j]||h[(i+1)*nz+j+1]);
 const inCell=(i,j,x,z)=>{if(kind[i*nz+j])return 0;const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]),a=h[i*nz+j],d=h[(i+1)*nz+j+1];return v>=u?a+v*(h[i*nz+j+1]-a)+u*(d-h[i*nz+j+1]):a+u*(h[(i+1)*nz+j]-a)+v*(d-h[(i+1)*nz+j])};
 const node=(i,j)=>{const a=Math.max(0,i-1),b=Math.min(nx-1,i+1),c=Math.max(0,j-1),d=Math.min(nz-1,j+1),gx=(h[b*nz+j]-h[a*nz+j])/(xs[b]-xs[a]),gz=(h[i*nz+d]-h[i*nz+c])/(zs[d]-zs[c]),l=Math.hypot(gx,1,gz);return[-gx/l,1/l,-gz/l]};
 const normal=(i,j,x,z)=>{if(flat(i,j))return[0,1,0];const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]),A=node(i,j),B=node(i+1,j),C=node(i,j+1),D=node(i+1,j+1);return[0,1,2].map(k=>(A[k]*(1-u)+B[k]*u)*(1-v)+(C[k]*(1-u)+D[k]*u)*v)};
 const land=(x,z)=>{const i=ix(x),j=iz(z);return inCell(i,j,x,z)};
 // Kävelypinta: portaat, tasanteet ja laiturit maan päällä
 const height=(x,z)=>{for(const q of decks)if(x>=q.x0&&x<=q.x1&&z>=q.y0&&z<=q.y1)return q.h0+(q.h1-q.h0)*(q.ax==='y'?(z-q.y0)/(q.y1-q.y0):(x-q.x0)/(q.x1-q.x0));return land(x,z)};
 return {xs,zs,nx,nz,h,base,ix,iz,flat,inCell,normal,node,land,height};
}
const clip=(p,a,b,c)=>{const o=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],u=a*A[0]+b*A[1]+c,v=a*B[0]+b*B[1]+c;if(u>=0)o.push(A);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);o.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t])}}return o};

// Pinnat samaan geometriaan. Kolmiot leikataan maaston ruutuihin, joten ne seuraavat mäkiä tarkasti. m = kuvion jakso metreinä.
function sheet(F,m,mz=m){
 const parts=new Map(),c=new T.Color();
 const bin=(x,z)=>{const k=Math.floor(x/80)+','+Math.floor(z/80);if(!parts.has(k))parts.set(k,{pos:[],uv:[],rgb:[],nor:[]});return parts.get(k)};
 const emit=(poly,y,k,i,j)=>{const q=bin(poly[0][0],poly[0][1]);c.set(k??0xffffff);const at=poly.map(([x,z])=>[x,(i<0?0:F.inCell(i,j,x,z))+y,z,i<0?[0,1,0]:F.normal(i,j,x,z)]);
  for(let n=1;n+1<at.length;n++)for(const p of [at[0],at[n],at[n+1]]){const s=i<0?1:relief(p[3],p[1]);q.pos.push(p[0],p[1],p[2]);q.uv.push(p[0]/m,-p[2]/mz);q.rgb.push(c.r*s,c.g*s,c.b*s);q.nor.push(...p[3])}};
 // Kolmio [x,z] × 3, korkeus y maasta
 const tri=(y,A,B,C,k)=>{
  if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>0)[B,C]=[C,B];
  const i0=F.ix(Math.min(A[0],B[0],C[0])),i1=F.ix(Math.max(A[0],B[0],C[0])),j0=F.iz(Math.min(A[1],B[1],C[1])),j1=F.iz(Math.max(A[1],B[1],C[1]));let flat=true;
  for(let i=i0;i<=i1&&flat;i++)for(let j=j0;j<=j1;j++)if(!F.flat(i,j)){flat=false;break}
  if(flat)return emit([A,B,C],y,k,-1);
  for(let i=i0;i<=i1;i++){const row=clip(clip([A,B,C],1,0,-F.xs[i]),-1,0,F.xs[i+1]);if(row.length<3)continue;
   for(let j=j0;j<=j1;j++){const p=clip(clip(row,0,1,-F.zs[j]),0,-1,F.zs[j+1]);if(p.length<3)continue;if(F.flat(i,j)){emit(p,y,k,-1);continue}
    const a=1/(F.xs[i+1]-F.xs[i]),b=1/(F.zs[j+1]-F.zs[j]),e=-F.zs[j]*b+F.xs[i]*a;for(const s of [1,-1]){const q=clip(p,-a*s,b*s,e*s);if(q.length>2)emit(q,y,k,i,j)}}}};
 const quad=(y,A,B,C,D,k)=>{tri(y,A,B,C,k);tri(y,A,C,D,k)};
 return {tri,quad,rect:(y,a,b,c2,d,k)=>quad(y,[a,b],[a,d],[c2,d],[c2,b],k),
  poly(y,p,k){const v=[];for(let i=0;i<p.length;i+=2)v.push(new T.Vector2(p[i],p[i+1]));for(const [a,b,e] of T.ShapeUtils.triangulateShape(v,[]))tri(y,[v[a].x,v[a].y],[v[b].x,v[b].y],[v[e].x,v[e].y],k)},
  // Pyöreäpäinen nauha murtoviivasta
  strip(y,p,half,k,round=1){for(let i=0;i+3<p.length;i+=2){const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],l=Math.hypot(dx,dz)||1,a=-dz/l*half,b=dx/l*half;quad(y,[p[i]+a,p[i+1]+b],[p[i]-a,p[i+1]-b],[p[i+2]-a,p[i+3]-b],[p[i+2]+a,p[i+3]+b],k)}
   if(round)for(let i=0;i<p.length;i+=2)for(let n=0;n<12;n++){const a=n*Math.PI/6,b=a+Math.PI/6;tri(y,[p[i],p[i+1]],[p[i]+Math.sin(a)*half,p[i+1]+Math.cos(a)*half],[p[i]+Math.sin(b)*half,p[i+1]+Math.cos(b)*half],k)}},
  mesh(scene,mat){for(const q of parts.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(q.rgb,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.nor,3));const o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o)}}};
}

function water(){
 const mat=new T.MeshLambertMaterial({color:0x3b8fb2,transparent:true});
 mat.onBeforeCompile=s=>{
  s.uniforms.time=shared.time;s.uniforms.uvGlow=shared.uv;s.uniforms.snow=shared.snow;
  s.vertexShader='attribute float deep;varying float vDeep;varying vec3 wpos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwpos=position;vDeep=deep;');
  s.fragmentShader='varying float vDeep;varying vec3 wpos;uniform float time,uvGlow,snow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float wave=sin(wpos.x*2.1+sin(wpos.z*1.3+time*.5)*1.4+time*.8)*sin(wpos.z*2.7-time*.6+wpos.x*.6);
   float ripple=sin(wpos.x*1.1+wpos.z*3.4+sin(wpos.x*.7+time*.3)*2.2+time*.7);
   float broad=sin(wpos.x*.13+time*.05)*sin(wpos.z*.17-time*.04);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.36,.52),.35+.3*broad);
   diffuseColor.rgb+=vec3(.16,.2,.2)*smoothstep(.9,1.,ripple)*smoothstep(-.1,.7,wave);
   // Matala vesi on kirkasta ja turkoosia, ja rantaviivassa kulkee vaahto.
   float shallow=1.-smoothstep(.0,.9,vDeep);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.68,.70),shallow*.6);
   float foam=smoothstep(.10,.03,abs(vDeep-.10-.05*sin(time*.8+wpos.x*.5+wpos.z*.4)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.98,.97),foam*.75);
   diffuseColor.a=mix(.42,1.,smoothstep(0.,.75,vDeep));diffuseColor.a=max(diffuseColor.a,foam*.8);
   float ice=snow*smoothstep(-.35,.15,sin(wpos.x*.31+sin(wpos.z*.23)*2.)+sin(wpos.z*.41));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.90,.95),ice*.85);diffuseColor.a=max(diffuseColor.a,ice*.95);`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uvGlow*vec3(.30,.20,.14)*smoothstep(.86,1.,ripple)*(.6+.4*wave);');
 };
 return mat;
}

// Rinteen valoisuus: kameraan ja aurinkoon päin kääntyvä rinne on vaaleampi, jotta mäet erottuvat
const relief=(N,y)=>Math.max(.7,Math.min(1.28,1+.95*(.45*N[0]+.77*N[1]+.45*N[2]-.77)+.02*Math.max(0,Math.min(7,y))));
const smooth=T.MathUtils.smoothstep,mixer=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getHex();
// Kivet, muurit, kaiteet ja rakenteet 64 metrin paloina, jotta vain näkyvät piirretään.
function builder(scene,mat,shadow=true){const bins=new Map(),at=(x,z)=>{const k=Math.floor(x/64)+','+Math.floor(z/64);if(!bins.has(k))bins.set(k,clay());return bins.get(k)};
 return {at,box:(c,x,y,z,...a)=>at(x,z).box(c,x,y,z,...a),beam:(c,A,B,...a)=>at(A[0],A[2]).beam(c,A,B,...a),put:(g,c,x,y,z,...a)=>at(x,z).put(g,c,x,y,z,...a),
  bake(shade=0){for(const k of bins.values())if(k.size){const o=new T.Mesh(k.geometry(shade),mat);o.receiveShadow=shadow;o.castShadow=shadow;scene.add(o)}}}}

// map = pelin kartta (KP): mäet, rannat, kalliot, tunnelit, metrosilta ja portaat
export function cityGround(scene,d,{map,crossings=[],trams=[]}={}){
 const W=d.width/20,H=d.height/20,M=surfaces(),r=seeded(1950),roads=d.roads.map(q=>({w:q.width/20,p:metres(q.points)}));
 const seas=map.quay,rails=d.rails.map(metres),bridges=d.bridges.map(metres),sands=map.sand.map(metres),lamps=[],covers=[];
 const clampX=x=>Math.max(.01,Math.min(W-.01,x)),clampZ=z=>Math.max(.01,Math.min(H-.01,z)),onBridge=(x,z)=>bridges.some(p=>within(p,x,z));
 const under=(x,z)=>{x=clampX(x);z=clampZ(z);return seas.some(p=>within(p,x,z))?1:rails.some(p=>within(p,x,z))?2:0},state=(x,z)=>onBridge(clampX(x),clampZ(z))?4:under(x,z);
 const F=field(map,W,H,[...seas,...rails,...bridges],state,under,map.decks),{xs,zs,nx,nz,h,base}=F;
 const noise=(x,z)=>.5+.28*Math.sin(x*.21+Math.sin(z*.17)*2)+.22*Math.sin(z*.29+x*.11);
 // Vehreys ja kiveys kaupunginosittain, pehmeästi rajoilla
 const lush={Pispala:.62,Santalahti:.6,Pyynikki:.85,Näsinniemi:.5,Näsinkallio:.75,Amuri:.45,Kaakinmaa:.4,Tehtaankoski:.14,Keskustori:.05,Tammerkoski:.2,Laukontori:.1,Juhannuskylä:.55,Kyttälä:.12,Asema:.12,Ratina:.45,Hatanpää:.75,Viikinsaari:.9,Tammela:.4,Kaleva:.6,Hervanta:.62,Nuuksio:.85,Espoo:.5,Matinkylä:.62,Pasila:.32,Vallila:.55,Sörnäinen:.22,Alppila:.55,Töölö:.4,Kallio:.2,Hakaniemi:.12,Suvilahti:.12,Kalasatama:.26,Sompasaari:.45,Kaisaniemi:.4,Kruununhaka:.1,Kamppi:.12,Katajanokka:.3,Kaivopuisto:.4,Keskusta:.02,Kulosaari:.62,Kontula:.62,Itäkeskus:.42,Vuosaari:.6,
  Vanhakaupunki:.3,Rantamakasiinit:.16,'Linnanmäki':.8,'Näsinmäki':.8,Taidetehtaanranta:.5,Raatihuoneentori:.12,Empirekaupunki:.38,'Länsilaita':.68,Kokonniemi:.75,Tarmola:.55,
  Nallikari:.6,Hietasaari:.7,Pikisaari:.5,Torinranta:.04,'Vänmanninsaari':.34,Linnansaari:.7,Hupisaaret:.72,Rotuaari:.02,Toppila:.4,Tuira:.55,Raksila:.52,Hollihaka:.55,Asema:.3,Karjasilta:.55};
 const gw=Math.ceil(W/8)+2,gh=Math.ceil(H/8)+2,grid=new Float32Array(gw*gh);for(let i=0;i<gw;i++)for(let j=0;j<gh;j++){const a=hsArea(map,clampX(i*8)*20,clampZ(j*8)*20);grid[i*gh+j]=a?lush[a.n]??.4:.45}
 const green=(x,z)=>{const u=clampX(x)/8,v=clampZ(z)/8,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return(grid[i*gh+j]*(1-a)+grid[(i+1)*gh+j]*a)*(1-b)+(grid[i*gh+j+1]*(1-a)+grid[(i+1)*gh+j+1]*a)*b};
 const sandy=(x,z)=>{let s=0;for(const p of sands)if(x>p[0]-2&&x<p[2]+2&&z>p[1]-2&&z<p[3]+2){const e=Math.min(x-p[0],p[2]-x,z-p[1],p[3]-z)+(noise(z*2,x*2)-.5)*4;s=Math.max(s,smooth(e,-1,3))}return s};
 const land=(x,z,y,up)=>{const n=noise(x,z),n2=noise(z,x),g=smooth(n+green(x,z)-.5+(y>.25?.35:0),.1,.5),stone=1-smooth(green(x,z),.08,.35);
  let c=mixer(mixer(mixer(0xb5b27c,0xc6bd8c,n2),mixer(0xb9b2b4,0xc9c2be,n2),stone),mixer(0x86b05c,0x9cc06a,noise(x*2,z)),g);
  if(up<.93)c=mixer(c,mixer(0x9a9490,0xb4aca4,noise(x*3,z*3)),smooth(.93-up,0,.1)*(.35+.65*noise(x*2.3,z*1.9)));
  const s=sandy(x,z);if(y<-.02){c=mixer(mixer(0x9c9484,0x6d7468,smooth(-y,.2,1.3)),0xe2cd9a,s)}else if(s>0&&y<.6)c=mixer(c,0xf0dcae,s);
  return c};
 // Maa 40 metrin paloina
 const chunks=new Map(),wall=builder(scene,flatMat),solid=builder(scene,mats.p),sea=[],deep=[];
 for(let i=0;i+1<nx;i++)for(let j=0;j+1<nz;j++){
  const s=base[i*nz+j],a=xs[i],b=xs[i+1],c=zs[j],e=zs[j+1],q=[h[i*nz+j],h[i*nz+j+1],h[(i+1)*nz+j+1],h[(i+1)*nz+j]];
  if(!s){
   if(Math.max(...q)>-1.45){const key=(a/40|0)+','+(c/40|0);if(!chunks.has(key))chunks.set(key,{pos:[],rgb:[],nor:[],uv:[]});const o=chunks.get(key),C=new T.Color();
    const at=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([u,v],n)=>{const N=F.node(u,v);return[xs[u],q[n],zs[v],N,land(xs[u],zs[v],q[n],N[1])]});
    for(const n of [0,1,2,0,2,3]){const p=at[n];o.pos.push(p[0],p[1],p[2]);o.nor.push(...p[3]);o.uv.push(p[0]/5,-p[2]/5);C.set(p[4]).multiplyScalar(relief(p[3],p[1]));o.rgb.push(C.r,C.g,C.b)}}
   if(Math.min(...q)<SEA+.2){const D=q.map(v=>Math.max(0,Math.min(1,(SEA-v+.02)/.9)));for(const [n,x,z] of [[0,a,c],[1,a,e],[2,b,e],[0,a,c],[2,b,e],[3,b,c]]){sea.push(x,SEA,z);deep.push(D[n])}}}
  if(s===1)for(const [x,z] of [[a,c],[a,e],[b,e],[a,c],[b,e],[b,c]]){sea.push(x,SEA,z);deep.push(1)}
  if(!s)continue;
  // Laiturin tai kuilun seinä sinne, missä naapuri on kuivaa maata
  const low=s===1?SEA-.35:PIT,col=s===1?0xb7a596:0x9a9290,face=(A,B)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(l/1.1)),t=-low/3;if(A[0]<-8||A[1]<-8||A[0]>W+8||A[1]>H+8)return;
   for(let p=0;p<n;p++)for(let y=0;y<3;y++){const X=A[0]+(B[0]-A[0])*(p+.5)/n,Z=A[1]+(B[1]-A[1])*(p+.5)/n;wall.box(tone(col,.78+.32*r()),X,low+(y+.5)*t,Z,A[0]===B[0]?.16:l/n-.05,t-.05,A[0]===B[0]?l/n-.05:.16)}
   if(state((a+b)/2,(c+e)/2)!==4)wall.box(tone(col,1.16),(A[0]+B[0])/2,.03,(A[1]+B[1])/2,A[0]===B[0]?.34:l,.12,A[0]===B[0]?l:.34)};
  const dry=(u,v,p,o)=>u>=0&&v>=0&&u+1<nx&&v+1<nz&&!base[u*nz+v]&&h[p]>-.3&&h[o]>-.3;
  if(dry(i-1,j,i*nz+j,i*nz+j+1))face([a,c],[a,e]);if(dry(i+1,j,(i+1)*nz+j,(i+1)*nz+j+1))face([b,c],[b,e]);
  if(dry(i,j-1,i*nz+j,(i+1)*nz+j))face([a,c],[b,c]);if(dry(i,j+1,i*nz+j+1,(i+1)*nz+j+1))face([a,e],[b,e]);
 }
 for(const q of chunks.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(q.rgb,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.nor,3));const o=new T.Mesh(g,M.yard);o.receiveShadow=true;scene.add(o)}
 if(sea.length){const g=new T.BufferGeometry(),n=new Float32Array(sea.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('position',new T.Float32BufferAttribute(sea,3));g.setAttribute('deep',new T.Float32BufferAttribute(deep,1));g.setAttribute('normal',new T.BufferAttribute(n,3));const o=new T.Mesh(g,water());o.name='meri';scene.add(o)}

 const flat={park:sheet(F,3.2),forest:sheet(F,3.2),plaza:sheet(F,2.2),path:sheet(F,2.6),walk:sheet(F,2.8),curb:sheet(F,4),road:sheet(F,4)},paint=sheet(F,4);
 d.parks.forEach((q,k)=>{const p=metres(q),wood=/kuusi|manty/.test(map.parkt[k]?.[1][0]||'');(wood?flat.forest:flat.park).poly(.012,p,wood?0xb8c49a:undefined);if(!wood)flat.curb.strip(.03,[...p,p[0],p[1]],.08,0xcfc4b4,0)});
 for(const q of d.plazas){const p=metres(q),[a,b,c,e]=box(p);flat.plaza.poly(.016,p);
  // Ruusukuvio aukion keskellä
  const cx=(a+c)/2,cz=(b+e)/2,R=Math.min(6,Math.min(c-a,e-b)*.36);if(R>1.8)for(let n=0;n<16;n++){const A=n*Math.PI/8,B=(n+1)*Math.PI/8;flat.plaza.tri(.021,[cx,cz],[cx+Math.sin(A)*R,cz+Math.cos(A)*R],[cx+Math.sin(B)*R,cz+Math.cos(B)*R],n%2?0xe8b8a4:0xf6e8d4)}}
 // Kiveys talojen ympärille ja polku ovelta kadulle
 const boxes=map.B.map(b=>[b.x/20,b.y/20,kpHx(b)/20,kpHy(b)/20,b]);
 for(const [x,z,hw,hd,b] of boxes){if(hw<1.7||/kaasu|skeitti|laavu|sompa|uimakoppi|maailman|stadion|laiva|linna|majakka|sauna|nasi|pato|porras|vene|lava|kesa$/.test(b.id||''))continue;const k=[0xe4dcd4,0xd8d0c8,0xece4d8][Math.abs(b.x+b.y|0)%3],soil=/huvila|puutalo|rivitalo|lamelli|piste|koulu|po_talo|po_aitta|po_ranta|ou_puu|ou_mokki|ta_pispa|ta_korkea|ta_torppa|ta_tahti|ta_50|ta_elem/.test(b.im);
  if(b.flat){if(b.im==='hs_autot')flat.road.rect(.02,x-hw,z-hd,x+hw,z+hd);else flat.path.rect(.02,x-hw,z-hd,x+hw,z+hd);continue}
  if(!soil)flat.walk.rect(.018,x-hw-.35,z-hd-.35,x+hw+.75,z+hd+.9,k);
  const D=kpDoor(b),X=D[0]/20,Z=z+hd;let best=9,to=null;for(const q of roads)for(let i=0;i+3<q.p.length;i+=2){const a=q.p[i],c=q.p[i+1],u=q.p[i+2]-a,v=q.p[i+3]-c,t=Math.max(0,Math.min(1,((X-a)*u+(Z+.6-c)*v)/(u*u+v*v||1))),g=Math.hypot(X-a-u*t,Z+.6-c-v*t)-q.w/2-.5;if(g>0&&g<best){best=g;to=[a+u*t,c+v*t]}}
  if(!to)continue;const free=(A,B)=>{const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])*2);for(let i=1;i<n;i++){const u=A[0]+(B[0]-A[0])*i/n,v=A[1]+(B[1]-A[1])*i/n;if(boxes.some(o=>!o[4].flat&&Math.abs(u-o[0])<o[2]+.3&&Math.abs(v-o[1])<o[3]+.3))return false}return true};
  const A=[X,Z+.6],Q=[to[0],Z+.6];if(Math.abs(to[1]-Z)<1.2||Math.abs(to[0]-X)<.6){if(free(A,to))flat.walk.strip(.02,[X,Z,...A,...to],.55,k)}else if(free(A,Q)&&free(Q,to))flat.walk.strip(.02,[X,Z,...A,...Q,...to],.55,k);else if(free(A,to))flat.walk.strip(.02,[X,Z,...A,...to],.55,k)}
 for(const p of d.paths)flat.path.strip(.024,metres(p.points),.66);
 // Pyörätiet: punertava pinta ja keskiviiva
 for(const b of map.baana||[]){const p=metres(b);flat.walk.strip(.026,p,1.12);flat.curb.strip(.03,p,.98,0xb9705c);for(let i=0;i+3<p.length;i+=2){const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],l=Math.hypot(dx,dz),u=dx/l,v=dz/l;for(let s=.5;s<l-.6;s+=1.5){const x=p[i]+u*s,z=p[i+1]+v*s;paint.quad(.036,[x-v*.035,z+u*.035],[x+v*.035,z-u*.035],[x+u*.7+v*.035,z+v*.7-u*.035],[x+u*.7-v*.035,z+v*.7+u*.035],0xf6ecd8)}}}
 for(const [i,q] of roads.entries()){if(i<(map.cob|0)){flat.walk.strip(.026,q.p,q.w/2+.3,0xc4bab2);flat.plaza.strip(.036,q.p,q.w/2,0xf4f2f4);flat.plaza.strip(.04,q.p,.17,0xc8c0be,0);continue} // mukulakivikuja: vesikouru keskellä
  flat.walk.strip(.026,q.p,q.w/2+1.15);flat.curb.strip(.034,q.p,q.w/2+.13,0xf1e9dc);flat.road.strip(.042,q.p,q.w/2)}
 const xw=crossings.map(o=>({x:o.x/20,z:o.y/20,arms:[[o.a,o.b],[o.b,o.a]]})),far=(x,z,k)=>!xw.some(o=>Math.abs(o.x-x)<k&&Math.abs(o.z-z)<k);
 const isTram=(x,z)=>trams.some(q=>{for(let i=0;i+3<q.length;i+=2){const a=q[i]/20,b=q[i+1]/20,c=q[i+2]/20-a,e=q[i+3]/20-b,k=Math.max(0,Math.min(1,((x-a)*c+(z-b)*e)/(c*c+e*e||1)));if(Math.hypot(x-a-c*k,z-b-e*k)<.3)return true}return false});
 for(const q of roads){if(q.w<2.1)continue;for(let i=0;i+3<q.p.length;i+=2){const dx=q.p[i+2]-q.p[i],dz=q.p[i+3]-q.p[i+1],l=Math.hypot(dx,dz),u=dx/l,v=dz/l;
  for(let s=1.2;s<l-1;s+=1.9){const x=q.p[i]+u*s,z=q.p[i+1]+v*s;if(far(x,z,2.9)&&!isTram(x,z))paint.quad(.05,[x-v*.05,z+u*.05],[x+v*.05,z-u*.05],[x+u*.9+v*.05,z+v*.9-u*.05],[x+u*.9-v*.05,z+v*.9+u*.05],0xf4eeda)}}}
 for(const o of xw)for(const [A,B] of o.arms){if(map.cob&&Math.min(A[2],B[2])<40)continue;const l=Math.hypot(A[0],A[1])||1,u=A[0]/l,v=A[1]/l,off=B[2]/40+.75;
  for(const side of [-1,1]){const cx=o.x+u*off*side,cz=o.z+v*off*side;if(state(cx,cz)%4)continue;for(let w=-A[2]/40+.2;w<A[2]/40-.1;w+=.42){const x=cx-v*w,z=cz+u*w;paint.quad(.052,[x-u*.45-v*.12,z-v*.45+u*.12],[x-u*.45+v*.12,z-v*.45-u*.12],[x+u*.45+v*.12,z+v*.45-u*.12],[x+u*.45-v*.12,z+v*.45+u*.12],0xf6f1e2)}}}
 // Raitiokiskot: suorilla pitkät palat, kaarteissa lyhyet
 for(const p of trams){const q=route(p);for(const lane of [-.55,.55])for(const g of [-.25,.25]){let last=q.at(0,lane+g),from=0;for(let s=.6;s<q.len+.6;s+=.6){const e=Math.min(s,q.len),n=q.at(e,lane+g);if(e<q.len&&e-from<7&&Math.abs(n[2]-last[2])+Math.abs(n[3]-last[3])<.001){const t=q.at(Math.min(e+.6,q.len),lane+g);if(Math.abs(t[2]-last[2])+Math.abs(t[3]-last[3])<.001)continue}
   for(const [w,k,y] of [[.055,0x4a4652,.053],[.02,0xc9c4cc,.056]])paint.quad(y,[last[0]-last[3]*w,last[1]+last[2]*w],[last[0]+last[3]*w,last[1]-last[2]*w],[n[0]+n[3]*w,n[1]-n[2]*w],[n[0]-n[3]*w,n[1]+n[2]*w],k);last=n;from=e}}}

 // Ratakuilu: raiteet, ajojohdot, laiturit ja sillat
 for(const p of rails){const [a,b,c,e]=box(p),n=Math.floor((c-a-.6)/2.3),x0=(a+c)/2-n*1.15,top=b<=0?b-OUT:b,bot=e>=H?e+OUT:e;
  const plane=(x1,z1,x2,z2,y,mat,rep)=>{const g=new T.PlaneGeometry(x2-x1,z2-z1).rotateX(-Math.PI/2),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,rep?uv.getX(i):uv.getX(i)*(x2-x1)/4,uv.getY(i)*(z2-z1)/(rep||4));g.setAttribute('color',new T.BufferAttribute(new Float32Array(12).fill(1),3));const o=new T.Mesh(g,mat);o.position.set((x1+x2)/2,y,(z1+z2)/2);o.receiveShadow=true;scene.add(o)};
  plane(a,top,c,bot,PIT-.02,M.yard);
  // Kuilu jatkuu kartan reunan yli
  for(let i=0;i<n;i++)plane(x0+i*2.3,top,x0+2.3+i*2.3,bot,PIT+.01,M.rail,2.4);
  for(let z=b+7;z<bot;z+=14){if([0,1.5,-1.5].some(k=>onBridge((a+c)/2,z+k)))continue;
   for(const x of [a+.35,c-.35])wall.beam(0x5e6a72,[x,PIT,z],[x,2.1,z],.07,.8,5);wall.box(0x5e6a72,(a+c)/2,2.05,z,c-a-.6,.09,.09);
   for(let i=0;i<n;i++)wall.box(0xd8a24a,x0+1.15+i*2.3,1.88,z,.07,.28,.07)}
  for(let z=top;z<bot;z+=26)for(let i=0;i<n;i++)wall.box(0x33303c,x0+1.15+i*2.3,1.75,Math.min(z+13,(z+bot)/2),.022,.022,Math.min(26,bot-z));
  for(const [z0,z1] of map.perron||[[14,32],[e-21,e-1]])for(const i of [1,3]){const x=x0+i*2.3;wall.box(0xcdbfae,x,PIT+.28,(z0+z1)/2,.62,.56,z1-z0);for(const g of [-.27,.27])wall.box(0xffd84a,x+g,PIT+.57,(z0+z1)/2,.05,.02,z1-z0);
   for(let z=z0+2;z<z1-1;z+=4)wall.beam(0x3f6a5c,[x,PIT+.5,z],[x,PIT+2.1,z],.05,1,5);wall.box(0x4f8a74,x,PIT+2.15,(z0+z1)/2,1.05,.08,z1-z0-1.6)}}
 // Radan tunnelin suu pohjoispäässä: juna katoaa mustan aukon taakse maan alle
 for(const [a,c,z] of map.portal||[]){const n=Math.floor((c-a-.6)/2.3),x0=(a+c)/2-n*1.15;wall.box(0x1b1822,(a+c)/2,PIT/2-.1,z+.1,c-a-.7,-PIT-.3,.06);wall.box(0xc8bdb0,(a+c)/2,.42,z-.1,c-a+1.6,1.05,.6);wall.box(0xe4dace,(a+c)/2,.98,z-.1,c-a+1.9,.14,.8);for(let i=0;i<=n;i++)wall.box(0xb8ada2,x0+i*2.3,PIT/2,z+.16,.24,-PIT,.2);for(let i=0;i<n;i++){const x=x0+1.15+i*2.3;solid.put(geo.disc(8),i%2?0x5fd07a:0xff6a5a,x,-.2,z+.18,[.07,.07,1])}for(const e of [a-.5,c+.5]){solid.beam(0x3a4452,[e,.9,z],[e,2.9,z],.05,.8,6);solid.put(geo.ball(1),0xfff0c8,e,3.0,z,.15);lamps.push({x:e,y:2.9,z,color:0xffd890,power:.5,reach:6})}}
 // Sillat: kivinen kaarisilta veden yli, teräskaiteinen radan yli
 const deck=sheet(F,2.8);
 // Kevyt puukantinen silta: valkoiset kaiteet, pitkissä kaari kummallakin puolella
 function light(X,Z,along,len,w){const P=(t,o)=>along?[X+t,Z+o]:[X+o,Z+t],bx=(k,c2,t,o,y,l,b,h2)=>{const [x,z]=P(t,o);k.box(c2,x,y,z,along?l:b,h2,along?b:l)},bm=(c2,t,o,y,t2,o2,y2,R)=>{const [x,z]=P(t,o),[u,v]=P(t2,o2);solid.beam(c2,[x,y,z],[u,y2,v],R,1,5)},n=Math.round(len/.46),steel=0xf4f2ee,long=len>24;
  bx(wall,0x6a4a38,0,0,-.2,len,w-.3,.2);for(let i=0;i<n;i++)bx(wall,tone(0xb88a5c,.86+.26*r()),-len/2+(i+.5)*len/n,0,-.035,len/n-.03,w+.1,.1);
  const m=Math.max(2,Math.round(len/2.2)),A=t=>{const u=Math.abs(t)/(len*.42);return u<1?3.1*(1-u*u):0};for(const e of [-1,1]){const o=e*(w/2-.06);for(let i=0;i<=m;i++){const t=-len/2+i*len/m;bm(steel,t,o,-.1,t,o,.92,.035);if(i<m){const q=t+len/m;bm(steel,t,o,.9,q,o,.9,.035);bm(0xd8d4cc,t,o,.45,q,o,.45,.018);bm(0xd8d4cc,t,o,.68,q,o,.68,.018);if(long){const y=A(t),y2=A(q);if(y||y2)bm(steel,t,o,Math.max(y,.0),q,o,Math.max(y2,.0),.09);if(y>1)bm(0xd8d4cc,t,o,.9,t,o,y,.02)}}}
   for(let t=-len/2+1.5;t<len/2;t+=long?9:4)bm(0x7a6a60,t,o*.8,-1.9,t,o*.8,-.2,.12)}
  for(const t of long?[-len/2+.4,0,len/2-.4]:[-len/2+.3]){const [x,z]=P(t,w/2-.06);if(!long)solid.beam(0x3a4452,[x,.8,z],[x,2.2,z],.04,.8,6);solid.put(geo.ball(1),0xfff0c8,x,long?1.12:2.3,z,.12);lamps.push({x,y:long?1.3:2.2,z,color:0xffd890,power:.45,reach:5.5})}}
 for(const p of bridges){const [a,b,c,e]=box(p),wet=!rails.some(q=>within(q,(a+c)/2,(b+e)/2)),along=c-a>e-b,len=along?c-a:e-b,X=(a+c)/2,Z=(b+e)/2;
  if(map.kevyt&&wet&&Math.min(c-a,e-b)<5){light(X,Z,along,len,Math.min(c-a,e-b));continue}
  wall.box(wet?0xcbb8a4:0xaaa2a0,X,-.17,Z,c-a+(along?.6:0),.36,e-b+(along?0:.6));deck.rect(.018,a-.2,b-.2,c+.2,e+.2);
  for(const k of [-1,1]){const n=Math.round(len/1.05),ex=k*((c-a)/2-.12),ez=k*((e-b)/2-.12);
   for(let i=0;i<=n;i++){const t=-len/2+i*len/n,x=X+(along?t:ex),z=Z+(along?ez:t);if(wet){wall.box(0xd9c8b2,x,.34,z,i%4?.14:.34,i%4?.5:.8,i%4?.14:.34);if(!(i%12)){solid.beam(0x3a4452,[x,.7,z],[x,2.3,z],.045,.8,6);solid.put(geo.ball(1),0xfff0c8,x,2.42,z,.15);lamps.push({x,y:2.4,z,color:0xffd890,power:.5,reach:6})}}else wall.box(0x3f4a58,x,.36,z,.05,.62,.05)}
   wall.box(wet?0xe4d5c0:0x52606e,X+(along?0:ex),.66,Z+(along?ez:0),along?len:wet?.3:.08,wet?.14:.07,along?wet?.3:.08:len)}
  if(wet){const m=Math.max(2,Math.round(len/5));for(const k of [-1,1])for(let i=0;i<m;i++){const t=-len/2+(i+.5)*len/m,x=X+(along?t:k*((c-a)/2+.31)),z=Z+(along?k*((e-b)/2+.31):t);
    wall.box(0xc4b09c,x,-.62,z,along?len/m:.02,.9,along?.02:len/m);wall.put(geo.disc(14),0x3a3444,x+(along?0:k*.03),SEA-.05,z+(along?k*.03:0),[len/m*.4,.58,1],0,along?0:Math.PI/2);wall.box(0xb09c88,X+(along?-len/2+i*len/m:0),-.9,Z+(along?0:-len/2+i*len/m),along?.7:c-a+.9,.9,along?e-b+.9:.7)}}}
 deck.mesh(scene,M.slab);

 // Portaat, tasanteet ja puulaiturit (ilman kurkistusaukkoa, jotta askelma ei katoa jalkojen alta)
 for(const q of map.decks){const w=q.x1-q.x0,l=q.y1-q.y0,X=(q.x0+q.x1)/2,Z=(q.y0+q.y1)/2;
  if(q.pier){const along=q.ax==='x',L=along?w:l,B=along?l:w;for(let i=0,n=Math.round(L/.42);i<n;i++){const t=-L/2+(i+.5)*L/n;wall.box(tone(0xb8895a,.84+.3*r()),X+(along?t:0),q.h0-.05,Z+(along?0:t),along?L/n-.04:B,.09,along?B:L/n-.04)}
   for(let t=-L/2+.4;t<L/2;t+=2.4)for(const k of [-1,1])solid.beam(0x6a4a34,[X+(along?t:k*(B/2-.1)),-1.8,Z+(along?k*(B/2-.1):t)],[X+(along?t:k*(B/2-.1)),q.h0+.32,Z+(along?k*(B/2-.1):t)],.09,.9,6);continue}
  if(q.h0===q.h1){wall.box(0xdcd4cc,X,q.h0/2-.01,Z,w,q.h0,l);continue}
  const n=Math.round((q.h0-q.h1)/.177);for(let i=0;i<n;i++){const y=q.h0-(i+1)*(q.h0-q.h1)/n+.09,z=q.y0+(i+.5)*l/n;for(let k=0;k<5;k++)wall.box(tone(0xe2dad0,.93+.1*r()),q.x0+(k+.5)*w/5,y/2,z,w/5-.02,y,l/n)}
  for(const k of [-1,1]){const x=X+k*(w/2+.25);for(let i=0;i<4;i++){const y=q.h0-i*(q.h0-q.h1)/4;wall.box(0xcfc6bc,x,y/2,q.y0+(i+.5)*l/4,.6,y,l/4);wall.box(0xe8e0d6,x,y+.04,q.y0+(i+.5)*l/4,.72,.1,l/4+.06)}}}
 for(const s of map.steps){const q=metres(s.slice(0,4)),w=s[4]/20,L=Math.hypot(q[2]-q[0],q[3]-q[1]),u=(q[2]-q[0])/L,v=(q[3]-q[1])/L,a=Math.atan2(u,v),n=Math.max(8,Math.round(Math.abs(F.land(q[0],q[1])-F.land(q[2],q[3]))/.17));
  for(let i=0;i<n;i++){const t=(i+.5)/n*L,x=q[0]+u*t,z=q[1]+v*t,y=F.land(x,z);wall.box(tone(0xc8bfb6,.92+.14*r()),x,y-.12,z,w,.36,L/n+.02,0,a)}
  for(const k of [-1,1]){let P=null;for(let i=0;i<=4;i++){const x=q[0]+u*L*i/4+v*k*w/2,z=q[1]+v*L*i/4-u*k*w/2,y=F.land(x,z);solid.beam(0x3a4452,[x,y,z],[x,y+.85,z],.035,1,5);if(P)solid.beam(0x3a4452,P,[x,y+.85,z],.03,1,5);P=[x,y+.85,z]}}}

 // Kalliot ja vallit. Kuori häviää, kun pelaaja on tunnelissa, ja jäljelle jää leikkauskuva.
 for(const m of map.mass){const shell=clay(),core=clay(),glow=clay(),turf=clay(),bank=m.k==='valli',CUT=2.55,xRoad=m.road==='x';
  const top=(x,z)=>{const a=Math.min(x-m.x0,m.x1-x),b=Math.min(z-m.y0,m.y1-z),t=m.road?xRoad?b:a:Math.min(a,b);return bank?m.h*smooth(t,0,m.w):m.h*Math.sin(Math.min(1,Math.max(0,t)/m.w)*Math.PI/2)*(1+.1*Math.sin(x*1.3+z*.7)*Math.min(1,t/2))+(t>.1?.12*Math.sin(x*2.9)*Math.sin(z*2.3):0)};
  const MOUTH=7.4,span=xRoad?m.x1-m.x0:m.y1-m.y0,axis=(x,z)=>xRoad?[x-m.x0,z-(m.y0+m.y1)/2]:[z-m.y0,x-(m.x0+m.x1)/2],
   knoll=(x,z)=>{let [s,o]=axis(x,z);s=Math.min(s,span-s);const w=(xRoad?m.y1-m.y0:m.x1-m.x0)/2,q=Math.sin(Math.min(1,Math.max(0,s)/5.6)*Math.PI/2),e=smooth(w-Math.abs(o),0,w-1.9);return(m.h+3.1+.25*Math.sin(s*1.3+o))*q*e};
  const cut=m.tn.map(t=>({...t,o:t.hw+.42})),gl=(lo,hi,ax)=>{const s=new Set([lo,hi]);for(let v=lo;v<hi;v+=bank?2.2:.9)s.add(v);if(bank)for(let i=1;i<5;i++){const w=m.w*i/4;if((ax==='z')===xRoad){s.add(lo+w);s.add(hi-w)}else for(const v of [.7*i,.9+1.1*i,MOUTH]){s.add(lo+v);s.add(hi-v)}}for(const t of cut)if((t.ax==='x')===(ax==='z')){s.add(t.at-t.o);s.add(t.at+t.o)}const a=[...s].filter(v=>v>=lo&&v<=hi).sort((a,b)=>a-b);return a.filter((v,i)=>!i||v-a[i-1]>.05)},X=gl(m.x0,m.x1,'x'),Z=gl(m.y0,m.y1,'z');
  const hole=(x,z)=>cut.find(t=>Math.abs((t.ax==='x'?z:x)-t.at)<t.o),rock=(x,z,y)=>bank?mixer(0x7fa850,0x9aba62,noise(x*2,z*2)):mixer(mixer(0x8f8a92,0xb4aca8,noise(x*4,z*3)),0x7f9a5a,y>m.h*.82?smooth(noise(x*3,z*3),.45,.75):0);
  const cell=(k,a,b,c,e,f,col)=>k.sheet(1,1,(u,v)=>{const x=a+(b-a)*u,z=c+(e-c)*v;return[x,f(x,z),z]},col);
  for(let i=0;i+1<X.length;i++)for(let j=0;j+1<Z.length;j++){const a=X[i],b=X[i+1],c=Z[j],e=Z[j+1],x=(a+b)/2,z=(c+e)/2,t=hole(x,z),s=axis(x,z)[0],end=bank&&Math.min(s,span-s)<MOUTH,f=end?knoll:top,y=f(x,z);if(t&&(bank||y<3.05))continue;
   cell(bank?turf:shell,a,b,c,e,f,end?tone(rock(x,z,y),.92+.028*y):rock(x,z,y));if(!bank&&!t)cell(core,a,b,c,e,(u,v)=>Math.min(top(u,v)-.06,CUT),y>CUT?tone(0x5a5460,.94+.1*noise(x*5,z*5)):rock(x,z,y))}
  for(const t of cut){const along=t.ax==='x',lo=along?m.x0:m.y0,hi=along?m.x1:m.y1,L=hi-lo,mid=(lo+hi)/2,P=(s,o)=>along?[s,t.at+o]:[t.at+o,s];
   if(bank){ // alikulku: tukimuurit ja silta tien alla
    for(const k of [-1,1]){const n=Math.round(L/1.1);for(let i=0;i<n;i++){const s=lo+(i+.5)*L/n,[x,z]=P(s,k*(t.hw+.21)),y=Math.max(.3,top(x,z));for(let q=0;q<Math.ceil(y/.55);q++)core.box(tone(0xb4a898,.84+.26*r()),x,Math.min(y-.2,q*.55+.27),z,along?L/n-.03:.42,.52,along?.42:L/n-.03);core.box(0xd8ccba,x,y+.05,z,along?L/n:.56,.12,along?.56:L/n)}}
    const w=(xRoad?m.y1-m.y0:m.x1-m.x0)-2*m.w+.7,[cx,cz]=P(mid,0);core.box(0xc4bab0,cx,m.h-.2,cz,along?w:t.hw*2+1.2,.4,along?t.hw*2+1.2:w);for(const k of [-1,1]){const [x,z]=P(mid+k*w/2,0);core.box(0xe0a040,x,m.h-.22,z,along?.08:t.hw*2-.2,.2,along?t.hw*2-.2:.08);glow.box(0xfff0c0,...((q)=>[q[0],m.h-.44,q[1]])(P(mid+k*w*.25,0)),along?.2:1.1,.06,along?1.1:.2);lamps.push({x:P(mid+k*w*.25,0)[0],y:2.6,z:P(mid+k*w*.25,0)[1],color:0xffe0a0,power:.6,reach:6})}
    // Seinämaalauksia alikulussa
    for(let i=0;i<4;i++){const [x,z]=P(mid-w*.35+i*w*.24,-t.hw+.02),c=[0xff5f8a,0x5fd0ff,0xffd84a,0x8aff9a][i];core.box(c,x,1.0+.12*(i%2),z,along?.8:.03,.7,along?.03:.8);core.box(tone(c,.6),x,1.0+.12*(i%2),z+(along?.01:0),along?.34:.035,.34,along?.035:.34)}
    continue}
   // kalliotunneli: betoniputki, valot, katto ja suuaukot
   const n=Math.round(L/1.4);for(const k of [-1,1])for(let i=0;i<n;i++){const [x,z]=P(lo+(i+.5)*L/n,k*(t.hw+.21));core.box(tone(i%2?0xcfc6ba:0xc4bab0,.95+.08*r()),x,CUT/2,z,along?L/n:.42,CUT,along?.42:L/n);const [u,v]=P(lo+(i+.5)*L/n,k*(t.hw-.01));core.box(t.hw>2.5?0xe0a040:0x4fa8a0,u,.95,v,along?L/n:.03,.16,along?.03:L/n)}
   for(const k of [-1,1]){const [x,z]=P(mid,k*(t.hw+.21));shell.box(0xc4bab0,x,CUT+.2,z,along?L:.42,.42,along?.42:L)}{const [x,z]=P(mid,0);shell.box(0xb4aaa0,x,3.02,z,along?L:t.hw*2+1,.34,along?t.hw*2+1:L)}
   for(let i=0;i<Math.round(L/4);i++){const [x,z]=P(lo+(i+.5)*4*L/Math.round(L/4)/4,0);for(const k of [-1,1]){const [u,v]=P(lo+(i+.5)*L/Math.round(L/4),k*(t.hw-.06));glow.box(0xffe8b0,u,2.2,v,along?.9:.08,.12,along?.08:.9)}const [u,v]=P(lo+(i+.5)*L/Math.round(L/4),0);lamps.push({x:u,y:2.3,z:v,color:0xffdf9a,power:.75,reach:6.5})}
   for(const k of [-1,1]){const s=k<0?lo:hi,q=P(s,0),W2=t.hw*2;shell.box(0xd8cec2,q[0],2.98,q[1],along?.5:W2+1.9,.7,along?W2+1.9:.5);for(const e of [-1,1]){const o=P(s,e*(t.hw+.5));core.box(0xd0c6ba,o[0],1.32,o[1],along?.5:.9,2.64,along?.9:.5)}glow.box(0xffd070,q[0]+(along?k*.27:0),2.8,q[1]+(along?0:k*.27),along?.03:W2*.8,.07,along?W2*.8:.03)}}
  // Metsää kallion laella
  if(!bank)for(let i=0;i<9;i++){const x=m.x0+m.w+(m.x1-m.x0-2*m.w)*r(),z=m.y0+m.w+(m.y1-m.y0-2*m.w)*r(),y=top(x,z)-.1,q=.8+.5*r();shell.beam(0x7a5236,[x,y,z],[x,y+1.1*q,z],.09,.6,5);for(let k=0;k<3;k++)shell.put(geo.cyl(.05,7),tone(0x3f7a48,.85+.25*r()),x,y+(1+k*.62)*q,z,[(.95-.24*k)*q,1.05*q,(.95-.24*k)*q])}
  if(!bank)for(let i=0;i<26;i++){const a=r()*6.28,x=(m.x0+m.x1)/2+Math.cos(a)*(m.x1-m.x0)*.5,z=(m.y0+m.y1)/2+Math.sin(a)*(m.y1-m.y0)*.5;if(hole(x,z)||x<m.x0-.3||x>m.x1+.3||z<m.y0-.3||z>m.y1+.3)continue;core.put(geo.ball(0),tone(0x9a949a,.8+.35*r()),x,.1,z,[.5+.4*r(),.4+.3*r(),.5+.3*r()],r()*3,r()*3)}
  // Moottoritie vallin päällä: asfaltti, viivat, kaiteet, valot ja tunnelin suut päissä
  if(m.road){const L=xRoad?m.x1-m.x0:m.y1-m.y0,c=xRoad?(m.y0+m.y1)/2:(m.x0+m.x1)/2,lo=xRoad?m.x0:m.y0,P=(s,o)=>xRoad?[lo+s,c+o]:[c+o,lo+s],bx=(col,s,o,y,l,b,t)=>{const [x,z]=P(s,o);core.box(col,x,y,z,xRoad?l:b,t,xRoad?b:l)};
   for(let s=MOUTH-4;s<L-MOUTH+3.9;s+=8){const l=Math.min(8,L-MOUTH+4-s);bx(0x6d6a74,s+l/2,0,m.h+.02,l,3.3,.06);for(const k of [-1,1]){bx(0xf4eeda,s+l/2,k*1.5,m.h+.056,l,.07,.01);bx(0xc8ccd4,s+l/2,k*1.78,m.h+.42,l,.05,.2);for(let q=1;q<l;q+=2)bx(0x8a92a0,s+q,k*1.78,m.h+.2,.07,.07,.44)}for(let q=.6;q<l;q+=2)bx(0xf4eeda,s+q,0,m.h+.056,1,.07,.01)}
   for(let s=11;s<L-9;s+=17){const [x,z]=P(s,-1.95);if(cut.some(t=>Math.abs((t.ax==='x'?z:x)-t.at)<t.o))continue;core.beam(0x5a6674,[x,m.h,z],[x,m.h+3.2,z],.05,.7,6);bx(0x5a6674,s,-1.4,m.h+3.2,.1,1.2,.07);const [u,v]=P(s,-.95);glow.box(0xffe8b8,u,m.h+3.14,v,.3,.05,.3);lamps.push({x:u,y:m.h+3,z:v,color:0xffd890,power:.55,reach:8,base:m.h})}
   for(const k of [0,1]){const at=v=>k?L-v:v;for(const e of [-1,1])bx(0xc4bab0,at(6.1),e*1.95,m.h+1.1,2.6,.3,2.1);bx(0x2a2630,at(4.7),0,m.h+1,.2,3.7,2);bx(0x4a4450,at(6.1),0,m.h+2.2,2.6,3.7,.1);
    // Otsamuuri seuraa kummun muotoa, keskellä on ajoaukko
    const w=(xRoad?m.y1-m.y0:m.x1-m.x0),N=Math.round(w/.5);for(let i=0;i<N;i++){const o=(i+.5)/N*w-w/2,[x,z]=P(at(MOUTH-.3),o),y=knoll(x,z)+.18,lo=Math.abs(o)<1.85?m.h+2.2:0;if(y>lo+.1)bx(tone(0xc4bab0,.93+.12*r()),at(MOUTH),o,(y+lo)/2,.34,w/N-.015,y-lo);if(y>.5)bx(0xdcd2c6,at(MOUTH),o,y+.04,.5,w/N+.01,.12)}
    bx(0xe0a040,at(MOUTH+.2),0,m.h+2.36,.06,3.6,.2);for(const e of [-1,1]){const [u,v]=P(at(MOUTH+.22),e*1.2);glow.box(0xffe8b0,u,m.h+2.1,v,xRoad?.1:.4,.1,xRoad?.4:.1)}}}
  const add=(k,mat,shadow)=>{if(!k.size)return null;const o=new T.Mesh(k.geometry(0),mat);o.castShadow=shadow;o.receiveShadow=shadow;scene.add(o);return o};
  add(core,mats.p,true);{const o=add(turf,bankMat,false);if(o)o.receiveShadow=true} // nurmi ei varjosta itseään, jottei loiva valo raidoita sitä
  add(glow,mats.g,false);const o=add(shell,mats.p,true);if(o)covers.push({x0:m.x0-.4,y0:m.y0-.4,x1:m.x1+.4,y1:m.y1+.4,o})}

 // Metrosilta: kansi, kaiteet, kiskot, pilarit, laiturit ja suuaukko Kallion rinteessä
 const lines=map.via.map(q=>{const w=route(q.p.map(v=>v*20),7),y=s=>q.h0+(q.h-q.h0)*smooth(s,0,q.ramp),end=w.len+(q.p.at(-1)<=0?OUT:0),step=1.5;
  for(let s=3;s<end;s+=step){const l=Math.min(step,end-s),[x,z,dx,dz]=w.at(s+l/2),yaw=Math.atan2(-dz,dx),Y=y(s+l/2),pitch=Math.atan2(y(s+l)-y(s),l),B=(col,o,h2,len,b,t)=>solid.box(col,x-dz*o,Y+h2,z+dx*o,len,t,b,0,yaw,pitch);
   B(0xc8beb4,0,-.24,l+.04,q.hw*2,.32);B(0xa89e98,0,-.46,l+.04,q.hw*1.1,.2);for(const k of [-1,1]){B(0xd8d0c8,k*(q.hw-.06),.1,l+.04,.12,.42);B(0x4a4650,k*.42,-.045,l+.04,.07,.07)}B(0x6b4a34,0,-.07,.3,1.3,.03);B(0x6b4a34,0,-.07,.3,1.3,.03)}
  for(const [x,z,dx,dz] of hsPillars(map)){const Y=nearS(w,x,z),t=y(Y)-.55,g=F.land(x,z);solid.box(0xbab0a8,x,(t+g)/2,z,.7,t-g,.7);solid.box(0xcac0b6,x,t-.1,z,Math.abs(dz)*q.hw*1.7+.8,.36,Math.abs(dx)*q.hw*1.7+.8);solid.box(0x8f8790,x,g+.12,z,1,.3,1)}
  {const [x,z]=w.at(0),X=x+7.5,R=4.6,C=.7,dome=(a,b)=>{const u=Math.min(1,(a-x+C)/6),e=smooth(R-Math.abs(b-z),0,R-1.7);return Math.max(F.land(a,b)-.05,(q.h0+3.5)*Math.sin(Math.max(0,u)*Math.PI/2)*e)};
   for(let i=0;i<14;i++)for(let j=0;j<14;j++){const a0=x-C+(X-x+C)*i/14,a1=x-C+(X-x+C)*(i+1)/14,b0=z-R+2*R*j/14,b1=z-R+2*R*(j+1)/14,y=dome((a0+a1)/2,(b0+b1)/2);if(y>F.land((a0+a1)/2,(b0+b1)/2)+.04)solid.at(x,z).sheet(1,1,(u,v)=>{const a=a0+(a1-a0)*u,b=b0+(b1-b0)*v;return[a,dome(a,b),b]},tone(mixer(0x7fa850,0x9aba62,noise(a0*2,b0*2)),.9+.026*y))}
   for(let i=0;i<18;i++){const o=(i+.5)/18*2*R-R,y=dome(X-.2,z+o)+.18,g=F.land(X,z+o)-.2,lo=Math.abs(o)<1.6?q.h0+2.35:g;if(y>lo+.1)solid.box(tone(0xc4bab0,.93+.12*r()),X,(y+lo)/2,z+o,.36,y-lo,2*R/18-.015);if(Math.abs(o)<1.6)solid.box(0xb8aea4,X,(q.h0-.5+g)/2,z+o,.36,Math.max(.1,q.h0-.5-g),2*R/18-.015);solid.box(0xdcd2c6,X,y+.04,z+o,.5,.12,2*R/18+.01)}
   solid.box(0x2a2630,x+3,q.h0+1,z,.2,2.9,3.2);for(const e of [-1,1])solid.box(0xb4aaa0,x+5.2,q.h0+1,z+e*1.68,4.4,2.7,.16);solid.box(0x4a4450,x+5.2,q.h0+2.42,z,4.4,.1,3.3);solid.box(0xf07a28,X+.2,q.h0+2.5,z,.06,.24,3.2)}
  // Asemalaiturit sillan kyljessä
  for(const b of map.B){if(!b.st||b.st.t!=='metro')continue;const X=b.x/20,Z=b.y/20,s=nearS(w,X,Z),[x,z,dx,dz]=w.at(s);if(Math.hypot(x-X,z-Z)>9)continue;const side=Math.sign(-dz*(X-x)+dx*(Z-z))||1,yaw=Math.atan2(-dz,dx),Y=y(s),o=side*(q.hw+.85),at=(t,e,f)=>f(x+dx*t-dz*e,z+dz*t+dx*e);
   for(const k of [side,-side]){const e=k*(q.hw+.85);at(0,e,(u,v)=>{solid.box(0xd0c6bc,u,Y+.22,v,15,.22,1.7,0,yaw);solid.box(0x4a5a70,u,Y+2.75,v,14.4,.12,2.1,0,yaw)});at(0,k*(q.hw+.1),(u,v)=>solid.box(0xffd84a,u,Y+.35,v,15,.03,.12,0,yaw));for(let t=-6.4;t<=6.5;t+=3.2)at(t,e+k*.5,(u,v)=>{solid.beam(0x4a5a70,[u,Y+.3,v],[u,Y+2.7,v],.055,1,6)});at(0,e+k*.8,(u,v)=>solid.box(0x5a6a80,u,Y+.85,v,14.8,.9,.05,0,yaw));for(const t of [-5,5])at(t,e+k*.6,(u,v)=>{const g=F.land(u,v);solid.box(0xbab0a8,u,(Y+g)/2,v,.4,Y-g,.4)});
    at(0,e,(u,v)=>{solid.box(0xf07a28,u,Y+2.45,v,5.2,.5,.08,0,yaw);lamps.push({x:u,y:Y+2.4,z:v,color:0xffe0b0,power:.6,reach:7,base:Y+.35})})}}
  return {at:s=>[...w.at(s),y(s)],y,len:w.len,from:s=>nearS(w,...s)}});

 // Pihojen aidat ja pensasaidat
 for(const p of map.P)if(p.fence){const live=(p.x*7+p.y*3|0)%3;for(const [a,b,c,e] of hsFence(map,p)){const x0=a/20,z0=b/20,x1=c/20,z1=e/20,L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/(live?.62:.24))),yaw=Math.atan2(z0-z1,x1-x0);
   if(live)for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;solid.put(geo.ball(0),tone(live>1?0x4f8a44:0x5f9a48,.84+.32*r()),x,F.land(x,z)+.36,z,[.46,.46+.08*r(),.34],r(),yaw)}
   else{for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;solid.put(geo.quad,0xf4efe4,x,F.land(x,z)+.38,z,[.12,.72,1],0,yaw)}for(const y of [.2,.56])solid.beam(0xe4dccc,[x0,F.land(x0,z0)+y,z0],[x1,F.land(x1,z1)+y,z1],.03,1,4)}}}
 // Kivijalka rinnetalojen alle
 for(const [x,z,hw,hd,b] of boxes){const y=F.height(kpDoor(b)[0]/20,kpDoor(b)[1]/20);let lo=y;for(const a of [-1,0,1])for(const c of [-1,0,1])lo=Math.min(lo,F.land(x+a*hw,z+c*hd));if(!b.flat&&!/laiva/.test(b.id||'')&&lo<y-.04)solid.box(0x8f8790,x,(y+lo)/2-.15,z,hw*2+.06,y-lo+.34,hd*2+.06)}

 flat.park.mesh(scene,M.grass);flat.forest.mesh(scene,M.grass);flat.plaza.mesh(scene,M.sett);flat.path.mesh(scene,M.sand);flat.walk.mesh(scene,M.slab);flat.curb.mesh(scene,flatMat);flat.road.mesh(scene,M.road);paint.mesh(scene,flatMat);wall.bake();solid.bake();
 return {state,noise,green,land:F.land,height:F.height,covers,lamps,lines,W,H,SEA};
}
// Lähin kohta reitillä (mitta reitin alusta)
function nearS(w,x,z){let best=1e9,at=0;for(let s=0;s<=w.len;s+=.5){const q=w.at(s),g=Math.hypot(q[0]-x,q[1]-z);if(g<best){best=g;at=s}}return at}
