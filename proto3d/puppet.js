// Nuket: luuranko + muovailuvaha → yksi SkinnedMesh. Hahmot (folk.js) ja eläimet (critters.js) käyttävät tätä.
// Jokainen luu on lepoasennossa ilman kiertoa. Siksi asento voidaan laskea suoraan, ilman valmiita animaatioita.
import * as T from './lib/three.module.js';
import {clay,shared} from './astra-kit.js';

// Värin lisämerkit: uv(c) hehkuu yöllä ja klubilla, lit(c) aina.
export const uv=c=>c|0x1000000,lit=c=>c|0x2000000;
const KEEP=0x7000000,INK=0x4000000;
export const tone=(c,k)=>{const f=c&KEEP,q=o=>Math.min(255,Math.max(0,(c>>o&255)*k))|0;return f|q(16)<<16|q(8)<<8|q(0)};
export const blend=(a,b,k)=>{const q=o=>Math.round((a>>o&255)*(1-k)+(b>>o&255)*k);return (a&KEEP)|q(16)<<16|q(8)<<8|q(0)};

// Kuosit piirretään varjostimessa, joten ne ovat teräviä harvallakin verkolla.
// ink(vaha,nimi,[a,b,c],siemen,(u,v)→[u,v]) palauttaa pohjavärin, joka kantaa kuosin seuraavaan sheet-kutsuun.
export const inks=['sileä','raita','pallo','tasku','spiraali','ruutu','norja','siksak','solmu','sieni','silmä','raidat','maasto','kukka','huomio','hius','turkki','sulka'];
export function ink(k,name,[a,b,c],seed=0,map){
 const id=inks.indexOf(name);if(id<1)return a;
 k.print={id,b:b??a,c:c??a,seed:seed%97,map};return a|INK;
}
export const RAIN=[0xff4f6e,0xff9a2e,0xffe14a,0x6ee05a,0x35c9e8,0x8a62f0,0xf062c8];
const lin=x=>{const c=new T.Color(x);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const INKS=`
uniform float uvGlow;varying float vMark;varying vec4 vArt;varying vec3 vInkB,vInkC;float kGlow;float kW;
const vec3 kRain[7]=vec3[7](${RAIN.map(lin)});
float kS(float e,float x,float k){return smoothstep(e-kW*k-.0001,e+kW*k+.0001,x);}
float kH(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float kN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(kH(n),kH(n+1.),f.x),mix(kH(n+57.),kH(n+58.),f.x),f.y);}
vec3 kR(float k){k=fract(k)*7.;int i=int(k);return mix(kRain[i],kRain[(i+1)%7],smoothstep(.72,1.,fract(k)));}
vec3 kInk(vec3 a,vec3 b,vec3 c){
 float u=vArt.x,v=vArt.y,s=floor(vArt.w+.5),f=u-floor(u+.5);int id=int(vArt.z+.5);kW=max(fwidth(v),min(.1,abs(dFdx(u))+abs(dFdy(u))));
 vec2 p=vec2(f*4.3,(v-.62)*2.7);float d=length(p),t=atan(p.y,p.x);
 if(id==1)return mix(a,b,kS(.42,v,1.)*(1.-kS(.56,v,1.)));
 if(id==2){vec3 r=mix(b,a,kS(.44,d,4.));r=mix(r,a,kS(.30,d,4.)*(1.-kS(.36,d,4.)));return mix(c,r,kS(.2,d,4.));}
 if(id==3){float z=1.-kS(.012,abs(f),1.);vec2 q=abs(vec2(abs(f)-.115,v-.66))-vec2(.05,.075);float e=max(q.x,q.y*.7);vec3 r=mix(b,a,kS(0.,e,1.));r=mix(r,a*.55,kS(-.012,e,1.)*(1.-kS(.0,e,1.)));r=mix(r,c,1.-kS(.013,length(vec2(abs(f)-.115,(v-.69)*.6)),1.));return mix(r,a*.45,z);}
 if(id==4){if(d>1.12)return a;float k=t/6.2832*2.+d*2.1-s*.1;kGlow=1.;return mix(mix(kR(k),a*.5+.02,kS(1.02,d,4.)),a,kS(1.08,d,4.));}
 if(id==5){float x=fract(u*7.),y=fract(v*4.);float bx=kS(.5,x,7.),by=kS(.5,y,4.);vec3 r=mix(a,b,.5*bx);r=mix(r,b,.5*by);float l=max(1.-kS(.045,abs(x-.25),7.),1.-kS(.045,abs(y-.25),4.));return mix(r,c,l*.75);}
 if(id==6){float y=(1.-v)*30.,x=u*48.;vec2 g=floor(vec2(x,y));float i=mod(g.x,8.),j=g.y;bool on=false;vec3 q=b;
  if(j==4.||j==14.)on=mod(g.x,2.)<1.;else if(j==5.||j==13.)on=true;else if(j>=6.&&j<=12.){float r=abs(i-4.)+abs(j-9.);on=r==3.||r<=1.;if(r==2.){on=true;q=c;}}else if(j>16.)on=mod(g.x+floor(j/3.)*3.,6.)<1.&&mod(j,3.)<1.;
  float kn=.86+.14*abs(fract(x)-.5)*2.;return (on?q:a)*mix(kn,1.,min(1.,kW*20.));}
 if(id==7){float k=fract((v*2.6+abs(fract(u*6.)*2.-1.)*.42)*.8+s*.17)*4.;kGlow=k>2.&&k<3.?1.:.0;return k<1.?a:k<2.?b:k<3.?c:a*.6;}
 if(id==8){float n=kN(vec2(t*3.+9.,d*6.+s))*.16;float k=t/6.2832*3.+d*1.7+n+s*.13;kGlow=.8;return kR(k)*(.86+.22*sin(d*34.+t*7.+n*30.));}
 if(id==9){vec2 q=p+vec2(0.,.05);float h=length(q*vec2(1.,1.25));float top=(1.-kS(.6,h,4.))*kS(-.02,q.y,3.);float st=(1.-kS(.15+.05*sin(q.y*7.),abs(q.x),4.))*kS(-.5,q.y,3.)*(1.-kS(-.02,q.y,3.));vec3 r=mix(a,vec3(1.,.86,.62),st);
  float w=min(min(length(q-vec2(.05,.3))-.1,length(q-vec2(-.3,.13))-.075),min(length(q-vec2(.36,.12))-.06,length(q-vec2(-.16,.36))-.045));vec3 m=mix(vec3(1.,.95,.85),vec3(.88,.04,.05),kS(0.,w,4.));kGlow=top;return mix(r,m,top);}
 if(id==10){float e=.46*cos(min(1.57,abs(p.x)*1.75));vec3 r=mix(vec3(1.,.95,.86),c,kS(e,abs(p.y),4.));r=mix(r,a,kS(e+.1,abs(p.y),4.));if(abs(p.x)>.95)r=a;if(abs(p.y)<e){float k=length(p);r=mix(b*(.7+.5*sin(t*16.)*.3),r,kS(.33,k,4.));r=mix(vec3(.01),r,kS(.14,k,4.));}float ray=step(.55,sin(t*14.))*kS(.72,d,4.)*(1.-kS(1.,d,4.))*step(e+.16,abs(p.y));kGlow=ray;return mix(r,c,ray);}
 if(id==11)return mix(a,b,kS(.5,fract(v*4.5),4.5)*(1.-kS(.97,fract(v*4.5),4.5)));
 if(id==12){float n=kN(vec2(u*17.+s,v*8.)),m=kN(vec2(u*13.+40.,v*7.+s));return n>.6?b:m>.62?c:a;}
 if(id==13){vec2 g=vec2(u*7.,v*5.);g.x+=.5*mod(floor(g.y),2.);vec2 q=fract(g)-.5;float r=length(q),w=.27+.09*cos(atan(q.y,q.x)*5.+s);kGlow=r<w&&r>.1?.7:0.;return mix(c,mix(b,a,kS(w,r,6.)),kS(.1,r,6.));}
 if(id==14){float r=max(kS(.27,v,1.)*(1.-kS(.36,v,1.)),kS(.54,v,1.)*(1.-kS(.63,v,1.)));kGlow=1.+r;return mix(mix(a,a*.5,1.-kS(.008,abs(f),1.)),vec3(.82,.88,.9),r);}
 if(id==15){float n=kN(vec2(u*46.+s,v*1.3)),m=kN(vec2(u*118.+s,v*2.));vec3 r=a*(.58+.55*n+.26*m);float w=kH(floor(u*13.+n*.6)+s);if(distance(b,c)>.01&&w<.24)r=c*(.75+.4*m);return r*(1.+.38*exp(-pow((v-.34-.05*n)*6.,2.)));}
 if(id==16){float n=kN(vec2(u*64.,v*30.)),m=kN(vec2(u*9.+s,v*6.));return mix(a,b,smoothstep(.45,.8,m)*.7)*(.80+.36*n);}
 if(id==17){vec2 g=vec2(u*18.,v*16.);g.x+=.5*mod(floor(g.y),2.);vec2 q=fract(g)-vec2(.5,0.);float r=length(q*vec2(1.,.8));return mix(mix(b,a,.45),a,kS(.42,r,9.))*(.86+.22*kH(floor(g.x)+floor(g.y)*31.));}
 return a;
}
`;
// Yksi materiaali kaikille. Lämmin pohjavalo pehmentää varjot, ja reunavalo erottaa hahmon tummasta metsästä.
export const flesh=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
flesh.onBeforeCompile=s=>{
 s.uniforms.uvGlow=shared.uv;
 s.vertexShader='attribute float mark;attribute vec4 art,inkB,inkC;varying float vMark;varying vec4 vArt;varying vec3 vInkB,vInkC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMark=mark;vArt=art;vInkB=pow(inkB.rgb,vec3(2.2));vInkC=pow(inkC.rgb,vec3(2.2));');
 s.fragmentShader=INKS+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nkGlow=0.;if(vArt.z>.5)diffuseColor.rgb=kInk(vColor.rgb,vInkB,vInkC);').replace('#include <emissivemap_fragment>',`
  float rim=1.-abs(dot(normalize(normal),normalize(vViewPosition)));
  totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.075,.045,.035)+vec3(.24,.19,.25)*rim*rim*rim+(vMark>1.5||kGlow>1.5?.9:max(kGlow,vMark>.5?1.:0.)*uvGlow));`);
};
flesh.customProgramCacheKey=()=>'nukke';
// Näkymät siivoavat jälkensä. Yhteinen pinta ja mallipohjat säilyvät silti sivun ajan.
flesh.dispose=()=>{};
export const keep=g=>{g.dispose=()=>{};return g},drop=g=>T.BufferGeometry.prototype.dispose.call(g);

// Pehmeät normaalit, mutta taitteet (yli crease rad) jäävät teräviksi. Sama tulos kuin Three.js:n toCreasedNormals, mutta
// kulmat haetaan numerotaulusta eikä teksteistä: hahmon rakentaminen ei saa pysäyttää kuvaa (K115).
export function creased(pos,crease){
 const n=pos.length/3,nf=n/3,F=new Float64Array(nf*3),G=new Int32Array(n),K=new Int32Array(n*3),out=new Float32Array(n*3),limit=Math.cos(crease),grain=(1+1e-10)*1e2;
 let size=1024;while(size<n*2)size*=2;
 const slot=new Int32Array(size),first=new Int32Array(n);let groups=0;
 for(let f=0;f<nf;f++){
  const i=f*9,ax=pos[i]-pos[i+3],ay=pos[i+1]-pos[i+4],az=pos[i+2]-pos[i+5],cx=pos[i+6]-pos[i+3],cy=pos[i+7]-pos[i+4],cz=pos[i+8]-pos[i+5];
  const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax,l=Math.sqrt(x*x+y*y+z*z)||1;F[f*3]=x/l;F[f*3+1]=y/l;F[f*3+2]=z/l;
 }
 for(let v=0;v<n;v++){
  const i=v*3,x=K[i]=pos[i]*grain,y=K[i+1]=pos[i+1]*grain,z=K[i+2]=pos[i+2]*grain;
  let h=(Math.imul(x|0,73856093)^Math.imul(y|0,19349663)^Math.imul(z|0,83492791))&size-1;
  for(;;h=h+1&size-1){const g=slot[h];if(!g){first[groups]=v;slot[h]=++groups;G[v]=groups-1;break}const o=first[g-1]*3;if(K[o]===K[i]&&K[o+1]===K[i+1]&&K[o+2]===K[i+2]){G[v]=g-1;break}}
 }
 const start=new Int32Array(groups+1),list=new Int32Array(n);for(let v=0;v<n;v++)start[G[v]+1]++;for(let g=0;g<groups;g++)start[g+1]+=start[g];
 const fill=start.slice();for(let v=0;v<n;v++)list[fill[G[v]]++]=v/3|0;
 for(let v=0;v<n;v++){
  const f=(v/3|0)*3,x=F[f],y=F[f+1],z=F[f+2];let a=0,b=0,c=0;
  for(let k=start[G[v]],end=start[G[v]+1];k<end;k++){const o=list[k]*3;if(x*F[o]+y*F[o+1]+z*F[o+2]>limit){a+=F[o];b+=F[o+1];c+=F[o+2]}}
  const l=Math.sqrt(a*a+b*b+c*c)||1;out[v*3]=a/l;out[v*3+1]=b/l;out[v*3+2]=c/l;
 }
 return out;
}

// bones: {nimi:[vanhempi,x,y,z]} juuren koordinaateissa, vanhempi ensin.
// build(on): on('head') → vaha yhdelle luulle, on((x,y,z)=>['a','b',osuus]) → vaha kahden luun väliin.
export function sew(bones,build,crease=.75){
 const names=Object.keys(bones),index=Object.fromEntries(names.map((n,i)=>[n,i])),parts=new Map(),list=[];
 build(key=>{
  if(parts.has(key))return parts.get(key);
  if(typeof key==='string'&&!(key in index))throw Error('Luu puuttuu: '+key);
  const k=clay();parts.set(key,k);list.push([key,k]);return k;
 });
 const total=list.reduce((n,[,k])=>n+k.size/3,0),pos=new Float32Array(total*3),rgb=new Float32Array(total*3),mark=new Float32Array(total),inked=list.some(([,k])=>k.deco.length),art=inked&&new Float32Array(total*4),ib=inked&&new Uint8Array(total*4),ic=inked&&new Uint8Array(total*4),si=new Uint8Array(total*4),sw=new Uint8Array(total*4); // tiiviit luvut: yksi hahmo vie muuten 2,7 Mt
 let o=0;
 for(const [key,k] of list){
  if(!k.size)continue;
  const g=k.geometry(0),p=g.attributes.position.array;pos.set(p,o*3);rgb.set(g.attributes.color.array,o*3);mark.set(k.flags,o);
  for(const [at,u,v,U,V,p] of k.deco)[[u,v],[U,v],[U,V],[u,v],[U,V],[u,V]].forEach(([x,y],i)=>{
   const n=(o+at+i)*4;[x,y]=p.map?p.map(x,y):[x,y];art.set([x,y,p.id,p.seed],n);
   ib.set([p.b>>16&255,p.b>>8&255,p.b&255],n);ic.set([p.c>>16&255,p.c>>8&255,p.c&255],n);
  });
  for(let i=0;i<p.length/3;i++,o++){
   if(typeof key==='string'){si[o*4]=index[key];sw[o*4]=255;continue}
   const [a,b,w]=key(p[i*3],p[i*3+1],p[i*3+2]);
   si[o*4]=index[a];si[o*4+1]=index[b];const q=Math.round(w*255);sw[o*4]=255-q;sw[o*4+1]=q;
  }
  g.dispose();
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
 g.setAttribute('mark',new T.BufferAttribute(mark,1));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setAttribute('normal',new T.BufferAttribute(creased(pos,crease),3));
 if(inked){g.setAttribute('art',new T.BufferAttribute(art,4));g.setAttribute('inkB',new T.BufferAttribute(ib,4,true));g.setAttribute('inkC',new T.BufferAttribute(ic,4,true))} // ilman kuosia art on varjostimessa 0
 g.computeBoundingBox();
 const size=g.boundingBox.getSize(new T.Vector3());
 return {bones,names,geometry:g,height:g.boundingBox.max.y,reach:Math.max(size.x,size.y,size.z)};
}

// Uusi yksilö samasta mallista. Geometria on yhteinen, luuranko oma.
export function wake(model){
 const root=new T.Group(),inner=new T.Group(),bone={},bones=[];
 root.add(inner);
 for(const name of model.names){
  const [parent,x,y,z]=model.bones[name],b=new T.Bone(),p=parent&&model.bones[parent];
  b.name=name;b.position.set(x-(p?p[1]:0),y-(p?p[2]:0),z-(p?p[3]:0));b.userData.rest=b.position.clone();
  (parent?bone[parent]:inner).add(b);bone[name]=b;bones.push(b);
 }
 const mesh=new T.SkinnedMesh(model.geometry,flesh),v=new T.Matrix4();
 mesh.castShadow=mesh.receiveShadow=true;inner.add(mesh);
 const inverse=model.names.map(n=>{const [,x,y,z]=model.bones[n];return new T.Matrix4().makeTranslation(-x,-y,-z)});
 const skeleton=new T.Skeleton(bones,inverse);mesh.bind(skeleton,v);
 // Raajat liikkuvat laajemmalle kuin lepoasento. Karkea pallo riittää rajaukseen.
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,model.height/2,0),model.reach*1.1);
 mesh.boundingBox=new T.Box3().setFromCenterAndSize(mesh.boundingSphere.center,new T.Vector3().setScalar(model.reach*2));
 return {root,inner,bone,mesh,dispose(){root.removeFromParent();skeleton.dispose()}};
}

// Käännä luu niin, että sen −y osoittaa suuntaan dir ja +z mahdollisimman lähelle suuntaa front.
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4();
export function aim(dir,front,out){
 Y.copy(dir).negate().normalize();X.crossVectors(Y,front);
 if(X.lengthSq()<1e-8)X.set(1,0,0);
 X.normalize();Z.crossVectors(X,Y);return out.setFromRotationMatrix(M.makeBasis(X,Y,Z));
}
// Kahden luun raaja: lonkka A, tavoite C, mitat a ja b, taittosuunta pole. Palauttaa polven B ja osoittaa suunnat.
const D=new T.Vector3(),N=new T.Vector3();
export function hinge(A,C,a,b,pole,B){
 D.subVectors(C,A);const d=Math.min(a+b-.001,Math.max(Math.abs(a-b)+.001,D.length()));D.normalize();
 N.copy(pole).addScaledVector(D,-pole.dot(D));if(N.lengthSq()<1e-8)N.set(0,0,1);N.normalize();
 const c=(a*a+d*d-b*b)/(2*a*d);
 B.copy(A).addScaledVector(D,a*c).addScaledVector(N,a*Math.sqrt(Math.max(0,1-c*c)));
 return C.copy(A).addScaledVector(D,d);
}
// Jähmetä nykyinen asento tavalliseksi geometriaksi (monistettava takarivi).
export function freeze(rig){
 rig.root.updateMatrixWorld(true);rig.mesh.skeleton.update();
 const g=rig.mesh.geometry,n=g.attributes.position.count,pos=new Float32Array(n*3),v=new T.Vector3(),out=new T.BufferGeometry();
 for(let i=0;i<n;i++){rig.mesh.getVertexPosition(i,v);v.toArray(pos,i*3)}
 out.setAttribute('position',new T.BufferAttribute(pos,3));
 for(const id of ['color','mark','art','inkB','inkC'])if(g.attributes[id])out.setAttribute(id,g.attributes[id].clone());
 out.computeVertexNormals();return out;
}
