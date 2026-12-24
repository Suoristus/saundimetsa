// Astran metsä, polut, järvi ja valoköynnökset. Kaikki sijainnit tulevat kaupunkisillan datasta.
import * as T from './lib/three.module.js';
import {clay,geo,mats,peekable,sculpt,seeded,shared} from './astra-kit.js';

const EDGE=16,LAKE=84,TAU=Math.PI*2;
export function pathDistance(paths){
 const lines=paths.map(p=>p.points.map(v=>v/20));
 return (x,z)=>{let best=99;for(const q of lines)for(let i=0;i+3<q.length;i+=2){
  const a=q[i],b=q[i+1],c=q[i+2]-a,d=q[i+3]-b,k=Math.max(0,Math.min(1,((x-a)*c+(z-b)*d)/(c*c+d*d||1)));
  best=Math.min(best,Math.hypot(x-a-c*k,z-b-d*k));
 }return best};
}
const shore=z=>LAKE-.2+.5*Math.sin(z*.31)+.35*Math.sin(z*.83+1);

function ground(scene,d){
 const w=d.width/20,h=d.height/20,W=w+EDGE*2,H=h+EDGE*2,s=16;
 const mat=new T.MeshLambertMaterial({color:0x6d9a4c});
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=W*s;cv.height=H*s;
  const g=cv.getContext('2d'),r=seeded(60);
  g.scale(s,s);g.fillStyle='#6f9c49';g.fillRect(0,0,W,H);g.translate(EDGE,EDGE);
  const blob=(x,z,a,b,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,z,a,b,t,0,7);g.fill()};
  for(let i=0;i<2600;i++)blob(r()*W-EDGE,r()*H-EDGE,.6+r()*3.2,.4+r()*2,['#3f7d4024','#8db94e22','#2f6b4a20','#a8a24b18'][r()*4|0],r()*3);
  // Neulasmatto puiden alla.
  for(const p of d.props)if(p.kind==='tree'){blob(p.x/20,p.y/20,2.1,1.7,'#7a5a3a30');blob(p.x/20,p.y/20,1.2,1,'#6b4a3040')}
  g.lineCap=g.lineJoin='round';
  const line=(q,width,c)=>{g.lineWidth=width;g.strokeStyle=c;g.beginPath();g.moveTo(q[0]/20,q[1]/20);for(let i=2;i<q.length;i+=2)g.lineTo(q[i]/20,q[i+1]/20);g.stroke()};
  for(const [n,c] of [[3.6,'#9a8f4a55'],[2.8,'#b98a52aa'],[2.2,'#d3a467']])for(const p of d.paths)line(p.points,n,c);
  // Tanssilattiat ja ovien edustat ovat tallautuneet paljaiksi.
  for(const b of d.buildings){const k=b.halfSize/20,x=b.x/20,z=b.y/20,big=k>3.3;
   for(const [m,c] of [[1.25,'#9a8f4a44'],[1.05,'#c0945a88'],[.82,'#d3a467cc']])blob(x+(big?0:-.2),z+k+(big?2.3:.5),(big?k*1.15:k)*m,(big?3.6:1.3)*m,c);
   blob(x,z,k*1.12,k*1.08,'#5b4a3355');}
  for(const p of d.paths)line(p.points,1.7,'#e0b67a66');
  for(let i=0;i<26000;i++){const x=r()*W-EDGE,z=r()*H-EDGE;g.fillStyle=r()<.5?'#fff2b01c':'#3a2a1820';g.fillRect(x,z,.06+r()*.2,.06+r()*.09)}
  // Hiekkaranta.
  for(const [off,c] of [[2.6,'#c9b27a55'],[1.7,'#dcc68eaa'],[.9,'#ead9a6']]){g.fillStyle=c;g.beginPath();g.moveTo(W,-EDGE);for(let z=-EDGE;z<=h+EDGE;z+=.5)g.lineTo(shore(z)-off+.2*Math.sin(z*2.1),z);g.lineTo(W,h+EDGE);g.fill()}
  // Käpyjä, terälehtiä ja konfettia tanssilattioilla.
  for(const b of d.buildings)if(b.halfSize>66)for(let i=0;i<90;i++){const a=r()*7,k=Math.sqrt(r())*4;g.fillStyle=['#ff4fd8','#ffd84a','#43e0ff','#7dff6a'][i%4]+'b0';g.fillRect(b.x/20+Math.cos(a)*k*1.2,(b.y+b.halfSize)/20+2.4+Math.sin(a)*k*.75,.1,.06)}
  mat.color.set(0xffffff);mat.map=new T.CanvasTexture(cv);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
 }
 const o=new T.Mesh(new T.PlaneGeometry(W,H),mat);o.rotation.x=-Math.PI/2;o.position.set(w/2,0,h/2);o.receiveShadow=true;scene.add(o);
 const far=new T.Mesh(new T.PlaneGeometry(420,420),new T.MeshLambertMaterial({color:0x6c9548}));far.rotation.x=-Math.PI/2;far.position.set(w/2,-.06,h/2);scene.add(far);
}

function lake(scene,h){
 const pts=[],x1=128;
 for(let z=-EDGE;z<h+EDGE;z+=1){const a=shore(z),b=shore(z+1);pts.push(a,0,z,b,0,z+1,x1,0,z+1,a,0,z,x1,0,z+1,x1,0,z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({color:0x2f86a0});
 mat.onBeforeCompile=s=>{
  s.uniforms.time=shared.time;s.uniforms.uvGlow=shared.uv;
  s.vertexShader='varying vec3 wpos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwpos=position;');
  s.fragmentShader='varying vec3 wpos;uniform float time,uvGlow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float edge=84.-.2+.5*sin(wpos.z*.31)+.35*sin(wpos.z*.83+1.);float off=wpos.x-edge;
   diffuseColor.rgb=mix(vec3(.36,.68,.62),diffuseColor.rgb,smoothstep(0.,3.4,off));
   float wave=sin(wpos.x*2.1+sin(wpos.z*1.3+time*.5)*1.4+time*.8)*sin(wpos.z*2.7-time*.6+wpos.x*.6);
   float ripple=sin(wpos.x*1.1+wpos.z*3.4+sin(wpos.x*.7+time*.3)*2.2+time*.7);diffuseColor.rgb+=vec3(.1,.13,.12)*smoothstep(.9,1.,ripple)*smoothstep(-.1,.7,wave);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.88),(1.-smoothstep(.04,.13,abs(off-.28-.18*sin(time*.9+wpos.z*.4))))*.75);`)
  .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=uvGlow*(vec3(.34,.12,.42)*exp(-pow((wpos.z-19.-.0*wpos.x)/9.,2.))+vec3(.4,.2,.05)*exp(-pow((wpos.z-65.)/6.,2.)))*exp(-max(0.,wpos.x-84.)*.06)*(.7+.3*ripple*wave);`);
 };
 const o=new T.Mesh(g,mat);o.position.y=.03;scene.add(o);
}

// ---------- puut
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
export function pine(seed){const k=clay(),r=seeded(seed),bend=r()*.5-.25;
 k.tube((x,y)=>y<2?tone(0x6d5040,.85+.3*r()):tone(0xc4773f,.8+.35*r()),[[0,0,0],[bend*.5,2.2,.1],[bend,4.4,0],[bend*.7,6.6,.05]],.26,.1,7,8);
 for(let i=0;i<8;i++){const a=i*2.4,y=4.7+i*.33,q=1.15*(1-i*.085);const x=bend+Math.cos(a)*q,z=Math.sin(a)*q;if(i<6)k.beam(0x9a6038,[bend,y-.35,0],[x*.8,y,z*.8],.06,.5,4);k.put(geo.ball(1),()=>tone(0x377a4c,.78+.42*r()),x,y+.12,z,[1.12-i*.05,.42,1.0-i*.04],.12*Math.cos(a),a,.12)}
 k.put(geo.ball(1),()=>tone(0x3f8752,.85+.4*r()),bend*.7,7.35,0,[.8,.42,.75]);return k.geometry(.9)}
export function birch(seed){const k=clay(),r=seeded(seed),bend=r()*.6-.3;
 k.tube((x,y,z)=>r()<.17?0x3a3436:tone(0xf1ece0,.88+.14*r()),[[0,0,0],[bend*.4,2,.08],[bend,4,0],[bend*1.3,6,0]],.17,.06,7,12);
 for(let i=0;i<9;i++){const a=i*2.4,y=3.1+i*.42,q=.95*(1-i*.07),x=bend*(y/5)+Math.cos(a)*q,z=Math.sin(a)*q;k.put(geo.ball(1),()=>tone(0x86bd48,.78+.4*r()),x,y,z,[.82,.66,.78],0,a);k.put(geo.ball(0),()=>tone(0x79ad42,.8+.35*r()),x*1.15,y-.62,z*1.15,[.3,.5,.3])}
 k.put(geo.ball(1),()=>tone(0x97cb52,.9+.3*r()),bend*1.3,6.6,0,[.68,.7,.68]);return k.geometry(.9)}
export function spruce(seed){const k=clay(),r=seeded(seed);k.beam(0x59402f,[0,0,0],[0,2,0],.18,.8,6);
 for(let i=0;i<6;i++)k.put(geo.cyl(.03,8),()=>tone(0x2f6d4d,.72+.45*r()),0,1.4+i*1.02,0,[1.75-i*.27,1.65-.08*i,1.75-i*.27],.03*Math.sin(i*4),i*.8,.03);return k.geometry(1.2)}
function plant(kind,seed){const k=clay(),r=seeded(seed);
 if(kind==='grass')for(let i=0;i<7;i++){const a=i*.9,x=.13*Math.cos(a),z=.13*Math.sin(a);k.put(geo.cyl(.02,3),tone(0x7fb045,.75+.5*r()),x,.17,z,[.035,.24+.2*r(),.035],.35*Math.sin(a),0,-.35*Math.cos(a))}
 if(kind==='fern')for(let i=0;i<7;i++){const a=i*TAU/7;k.sheet(4,2,(u,v)=>{const l=u*.62,w=(v-.5)*.24*Math.sin(Math.PI*Math.min(1,u*.9+.12));return[Math.cos(a)*l-Math.sin(a)*w,.08+.46*Math.sin(u*2.1)-Math.abs(v-.5)*.08,Math.sin(a)*l+Math.cos(a)*w]},()=>tone(0x4f9a4a,.75+.45*r()))}
 if(kind==='berry'){for(let i=0;i<6;i++)k.put(geo.ball(0),()=>tone(0x467f48,.75+.5*r()),.2*Math.cos(i*2.1),.14+.05*(i%3),.2*Math.sin(i*2.1),[.17,.13,.17],i);for(let i=0;i<6;i++)k.put(geo.ball(0),0x4a58b8,.26*Math.cos(i*1.7),.21,.26*Math.sin(i*1.7),.035)}
 if(kind==='stone'){k.put(geo.ball(1),()=>tone(0x8b8e92,.75+.4*r()),0,.14,0,[.42,.3,.36]);k.put(geo.dome(7),0x73a044,-.05,.27,0,[.3,.16,.26])}
 if(kind==='flower'){for(let i=0;i<4;i++){const x=.12*Math.cos(i*1.9),z=.12*Math.sin(i*1.9);k.beam(0x5f9a40,[x,0,z],[x*1.3,.27,z*1.3],.012,1,3);k.put(geo.ball(0),0xfff3d0,x*1.3,.3,z*1.3,[.07,.045,.07])}}
 return k.geometry(0)}
export function spread(scene,geometry,mat,spots,shadow=false){
 if(!spots.length)return;
 const o=new T.InstancedMesh(geometry,mat,spots.length),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color();
 spots.forEach(([x,z,s,a,tint=1],i)=>{m.compose(new T.Vector3(x,0,z),q.setFromAxisAngle(up,a),new T.Vector3(s,s*(.94+.12*Math.sin(i*7)),s));o.setMatrixAt(i,m);o.setColorAt(i,c.setScalar(tint))});
 o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o;
}

// Kamera katsoo kaakosta. Puu ei saa seistä lavan tai kojun ja kameran välissä.
export function hides(d,p){return d.buildings.some(b=>{const x=(p.x-b.x)/20,z=(p.y-b.y)/20,f=b.halfSize/20,along=(x+z)*Math.SQRT1_2,side=Math.abs(x-z)*Math.SQRT1_2;return along>0&&along<(f>3?15:10.5)&&side<f*1.15+1.7})}
export function festivalGround(scene,d){
 const w=d.width/20,h=d.height/20,r=seeded(1060),near=pathDistance(d.paths),pads=d.buildings.map(b=>[b.x/20,b.y/20,b.halfSize/20]);
 const things=d.props.filter(p=>p.kind!=='tree').map(p=>[p.x/20,p.y/20]);
 ground(scene,d);lake(scene,h);
 const free=(x,z,gap=1.5)=>x<shore(z)-1.2&&near(x,z)>gap&&!pads.some(([a,b,f])=>Math.abs(x-a)<f+.4&&z>b-f-.4&&z<b+f+(f>3.3?5.2:1.8))&&!things.some(([a,b])=>Math.hypot(a-x,b-z)<2.5);
 const pines=[[],[]],birches=[[],[]],spruces=[[]];
 d.props.filter(p=>p.kind==='tree'&&!hides(d,p)).forEach((p,i)=>(p.modelId==='astra_koivu'?birches:pines)[i%2].push([p.x/20,p.y/20,.86+.3*r(),r()*7,.88+.22*r()]));
 // Reunametsä kartan ulkopuolella. Etelässä puut alkavat kauempaa, jotta portti näkyy.
 for(let i=0;i<620;i++){const x=r()*(w+EDGE*2)-EDGE,z=r()*(h+EDGE*2)-EDGE;if(x>-1.2&&x<w&&z>-1.2&&z<h+(x>18&&x<44?14:5)||x>shore(z)-2.5)continue;
  const near2=[...pines,...birches,...spruces].some(l=>l.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.9));if(near2)continue;const k=r(),spot=[x,z,.85+.4*r(),r()*7,.72+.28*r()];(k<.52?spruces[0]:k<.84?pines[i%2]:birches[i%2]).push(spot)}
 // Vastaranta sulkee näkymän järven takana.
 for(let i=0;i<70;i++)spruces[0].push([119+r()*8,r()*(h+EDGE*2)-EDGE,.8+.5*r(),r()*7,.62+.2*r()]);
 pines.forEach((l,i)=>spread(scene,pine(5+i*8),mats.p,l,true));birches.forEach((l,i)=>spread(scene,birch(3+i*6),mats.p,l,true));spread(scene,spruce(4),mats.p,spruces[0],true);
 const scatter=(n,gap)=>{const a=[];for(let i=0;i<n*3&&a.length<n;i++){const x=r()*w,z=r()*(h+3);if(free(x,z,gap))a.push([x,z,.7+.7*r(),r()*7,.8+.35*r()])}return a};
 const small=[spread(scene,plant('grass',2),mats.p,scatter(1500,1.35)),spread(scene,plant('fern',5),mats.c,scatter(330,2.4)),spread(scene,plant('berry',7),mats.p,scatter(380,1.9))].filter(Boolean).map(o=>[o,o.count]);
 spread(scene,plant('stone',9),mats.p,scatter(95,1.7),true);spread(scene,plant('flower',11),mats.p,scatter(420,1.3));
 // UV-sienet hehkuvat poluille.
 const caps=clay();caps.put(geo.cyl(.7,5),0xf3e2c4,0,.11,0,[.03,.22,.03]);caps.put(geo.dome(7),0xffffff,0,.2,0,[.13,.1,.13]);
 const shrooms=spread(scene,caps.geometry(),mats.u,scatter(150,1.2));if(shrooms){const c=new T.Color();for(let i=0;i<shrooms.count;i++)shrooms.setColorAt(i,c.set([0xff5fd0,0x6aff9a,0x5fe0ff,0xffb84a][i%4]))}
 // Kaislat, laituri, vene ja kelluvat lyhdyt.
 const water=sculpt(s=>{
  for(let i=0;i<150;i++){const z=r()*(h+16)-8;if(z>50&&z<69)continue;const x=shore(z)+.3+r()*1.6;s.p.beam(r()<.5?0x7fa04a:0xa8a85a,[x,0,z],[x+.12*Math.sin(i),.8+r()*.7,z+.1],.022,.4,3)}
  for(let i=0;i<17;i++)s.p.box([0xa87646,0x94663c,0xb98553][i%3],83.2+i*.42,.32,61.5,.37,.07,1.35);for(let i=0;i<4;i++)for(const k of [-.6,.6])s.p.beam(0x5b3a2a,[84.4+i*1.75,-.1,61.5+k],[84.4+i*1.75,.65,61.5+k],.075);
  s.lamp(89.6,1.2,61.5,0xffb35a,.8,7);
  const boat=s.move(87.4,.12,58.6,k=>{k.p.sheet(10,6,(u,v)=>{const l=(u-.5)*3.2,q=.72*Math.pow(Math.sin(Math.PI*(u*.9+.05)),.6),a=Math.PI*v;return[l,.5-.52*Math.sin(a)*(q/.72),Math.cos(a)*q]},(u,v)=>Math.floor(v*6)%2?0xd9536f:0xc4445f);for(const x of [-.6,.5])k.p.box(0xd9aa6e,x,.32,0,.3,.05,1.1);k.p.beam(0xd9aa6e,[-1,.5,.4],[1.2,.6,.9],.035)});
  s.tick(t=>{boat.rotation.x=.05*Math.sin(t*.9);boat.position.y=.12+.03*Math.sin(t*.7)});
  for(let i=0;i<16;i++){const z=12+i*3.9+2*Math.sin(i*5),x=shore(z)+3+7*Math.abs(Math.sin(i*2.7)),o=s.move(x,.1,z,k=>{k.p.box(0xb98553,0,0,0,.42,.05,.42);k.g.put(geo.cyl(.8,6),[0xffb35a,0xff8ad0,0xffe08a,0x8adfff][i%4],0,.2,0,[.15,.34,.15])});s.tick(t=>{o.position.set(x+.4*Math.sin(t*.12+i),.1+.03*Math.sin(t+i),z+.5*Math.cos(t*.1+i*2))})}
 });
 // Valoköynnös polkujen yllä siksakkina.
 const strings=sculpt(s=>{
  const colors=[0xffe08a,0xffb35a,0xff8ad0,0x8adfff,0xb8ff8a],blocked=(x,z)=>pads.some(([a,b,f])=>Math.abs(x-a)<f+.2&&Math.abs(z-b)<f+.2);
  for(const p of d.paths){const q=p.points.map(v=>v/20);let side=1,last=null,carry=3;
   for(let i=0;i+3<q.length;i+=2){const dx=q[i+2]-q[i],dz=q[i+3]-q[i+1],l=Math.hypot(dx,dz);let at=carry;
    for(;at<l;at+=6.5){const x=q[i]+dx*at/l-dz/l*side*1.75,z=q[i+1]+dz*at/l+dx/l*side*1.75;side=-side;if(blocked(x,z)||x>shore(z)-1){last=null;continue}
     s.p.beam(0x6b4a35,[x,0,z],[x,3.2,z],.055,.8,5);s.g.put(geo.ball(0),0xffe9b0,x,3.3,z,.1);
     if(last&&Math.hypot(last[0]-x,last[1]-z)<9){let old=[last[0],3.15,last[1]];for(let n=1;n<=9;n++){const k=n/9,now=[last[0]+(x-last[0])*k,3.15-.55*4*k*(1-k),last[1]+(z-last[1])*k];s.p.beam(0x2b2838,old,now,.011,1,3);old=now;if(n<9)s.g.put(geo.ball(0),colors[n%5],now[0],now[1]-.09,now[2],[.065,.09,.065])}}
     last=[x,z]}carry=at-l}}
 });
 for(const m of [water,strings])scene.add(m.root);
 // Matala laatu (puhelin) piirtää kolmanneksen pienestä kasvillisuudesta.
 return {detail(high){for(const [o,n] of small)o.count=high?n:Math.round(n/3)},tick(t,e){water.tick(t,e)},lamps:water.lamps};
}
