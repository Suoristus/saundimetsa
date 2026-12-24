// Keikkapaikat 3D:nä. Yleisön lattia on y = 0, DJ seisoo korkeudella floor ja katsoo +z-suuntaan yleisöön.
// Kaikki on koodilla mallinnettua kuten Astrassa (astra-kit). Paikan tunnus tulee pelistä (DJ_VEN).
import * as T from './lib/three.module.js';
import {clay,geo,letters,mandala,mats,picture,sculpt,seeded,tiedye} from './astra-kit.js';
import {buildings,props,bulbs,flames,lantern,mushroom,pennants,smoke,speakers} from './astra-models.js';
import {birch,pine,spread,spruce} from './astra-land.js';

const {sin,cos,PI,abs}=Math,TAU=PI*2,INK=0x231a33,CREAM=0xfff0cf,WOOD=0x7a4a30,GOLD=0xffc24a;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const css=c=>'#'+c.toString(16).padStart(6,'0');
function ground(s,color,w,z0,z1,n=26,bump=0,vary=.22){const r=seeded(17);
 s.p.sheet(n,n,(u,v)=>{const x=(u-.5)*w,z=z0+(z1-z0)*v;return[x,bump?bump*(.5+.5*sin(x*.31+z*.17))*T.MathUtils.smoothstep(Math.hypot(x,z-5),9,24):0,z]},()=>tone(color,1-vary/2+vary*r()))}
function planks(s,c,x0,x1,z0,z1,y,step=.42){const n=Math.round((x1-x0)/step),w=(x1-x0)/n,r=seeded(8);for(let i=0;i<n;i++)s.p.box(tone(c,.8+.35*r()),x0+w*(i+.5),y-.05,(z0+z1)/2,w*.95,.1,z1-z0)}
export function palm(s,x,z,h=5,lean=.8){
 s.p.tube((a,y)=>Math.floor(y*3)%2?0x8a6240:0x9f744c,[[x,0,z],[x+lean*.3,h*.5,z],[x+lean,h,z]],.2,.12,7,12);
 for(let i=0;i<9;i++){const a=i*TAU/9;s.c.inside(x+lean,h,z,a,()=>s.c.sheet(6,2,(u,v)=>[u*2.3,.5*sin(u*2.4)-1.15*u*u-.16*abs(v-.5)*2,(v-.5)*.72*sin(PI*Math.min(1,u+.12))],()=>i%2?0x3f9a56:0x57b05f))}
 for(let i=0;i<3;i++)s.p.put(geo.ball(1),0x6b452e,x+lean+.2*cos(i*2.1),h-.2,z+.2*sin(i*2.1),.15);
}
export function camel(s,x,z,ry,c=0xc79a5e){s.p.inside(x,0,z,ry,()=>{const k=s.p;
 k.put(geo.ball(1),c,0,1.45,0,[1,.5,.45]);for(const a of [-.35,.42])k.put(geo.ball(1),tone(c,1.06),a,1.92,0,[.34,.4,.3]);
 for(const [a,b] of [[-.7,.25],[-.7,-.25],[.7,.25],[.7,-.25]])k.beam(tone(c,.85),[a,1.3,b],[a+.04,0,b],.1,.7,6);
 k.tube(c,[[.85,1.5,0],[1.35,1.5,0],[1.5,2.1,0],[1.6,2.5,0]],.19,.12);k.put(geo.ball(1),c,1.75,2.55,0,[.3,.15,.14]);k.box(0xd9536f,.04,1.86,0,.5,.1,.96);k.box(GOLD,.04,1.7,0,.62,.08,.98);
})}
export function peaks(s,z,n,h,c,snow=true,seed=3){const r=seeded(seed);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(74/n)+r()*4-2,q=h*(.65+.6*r()),w=q*.95;s.p.put(geo.cyl(.02,6),()=>tone(c,.75+.45*r()),x,q/2-.5,z+r()*8,[w,q,w],0,r()*3);if(snow)s.p.put(geo.cyl(.02,6),()=>tone(0xeaf2ff,.85+.2*r()),x,q*.79-.43,z+r()*.4,[w*.44,q*.43,w*.44],0,r()*3)}}
function trees(group,list,mats2=mats.p){for(const [make,spots] of list)spread(group,make,mats2,spots)}
const ring=(r,n,x0,z0,z1,gap=7)=>{const a=[];while(a.length<n){const x=(r()-.5)*x0*2,z=z0+r()*(z1-z0);if(abs(x)<gap&&z<13)continue;a.push([x,z,.9+.5*r(),r()*7,.75+.35*r()])}return a};
const moonDisc=(s,x,y,z,r,c=0xfff3cf)=>{s.g.put(geo.disc(28),c,x,y,z,r,0,PI);for(const [a,b,q] of [[-.3,.25,.2],[.25,-.1,.15],[.05,.45,.1]])s.g.put(geo.disc(10),tone(c,.86),x+a*r,y+b*r,z-.05,q*r,0,PI)};
const bottle=(s,x,y,z,c)=>{s.g.put(geo.cyl(.9,6),c,x,y+.13,z,[.055,.26,.055]);s.g.put(geo.cyl(1,5),c,x,y+.31,z,[.022,.12,.022])};

const sofa=(s,x,z,ry,c)=>s.p.inside(x,0,z,ry,()=>{s.p.box(c,0,.32,0,2.3,.4,.95);s.p.box(tone(c,1.12),0,.8,.42,2.3,.75,.26);for(const k of [-1,1]){s.p.box(tone(c,.9),k*1.2,.5,0,.26,.62,1);s.p.box(tone(c,1.2),k*.52,.57,-.06,1,.16,.8)}s.p.box(GOLD,-.7,.85,.18,.46,.42,.16,.25,.2);s.p.box(0x4fb0a8,.75,.85,.18,.42,.42,.16,.2,-.3)});
const bar=(s,x,z,w)=>{for(let i=0;i<w/.3;i++)s.p.box(tone(0x5b3140,.8+.35*abs(sin(i*7))),x-w/2+.15+i*.3,.55,z,.28,1.1,.1);s.p.box(0xb87848,x,1.14,z-.1,w+.2,.1,.62);
 for(const y of [1.5,2.1]){s.p.box(0x3a2438,x,y,z+1,w,.07,.34);const c=[0x7dff6a,0xffb347,0x4fc3ff,0xff6ab8,0xffe07a];for(let i=0;i<w/.24;i++)if((i*7)%5)bottle(s,x-w/2+.2+i*.24,y+.03,z+1,c[(i*3)%5])}};

export const venues={
 livingroom:{floor:0,sky:[0x2a2350,0x2a2350],fog:[30,60],hemi:[0xffe2b8,0x6a4a5a,1.5],moon:[0xffc890,.9],depth:[2.1,4.7],wide:4.4,cloth:[0xd9536f,0xffc24a,0x3f8a8c],mass:0,
  build(s,t){
   planks(s,0xb87f4e,-4.8,4.8,-3.6,6.6,.0);const wall=(c,x,y,z,w,h,d)=>s.p.box(c,x,y,z,w,h,d);
   for(let i=0;i<24;i++){wall(i%2?0x4f7f86:0x5a8c92,-4.6+i*.4,2.2,6.6,.4,4.4,.12)}for(const k of [-1,1])for(let i=0;i<25;i++)wall(i%2?0x4a7780:0x54848c,k*4.8,2.2,-3.5+i*.41,.12,4.4,.41);
   for(let i=0;i<24;i++)wall(i%2?0xc9785a:0xd38765,-4.6+i*.4,2.2,-3.7,.4,4.4,.12);
   s.p.box(0xe8d8c0,0,4.45,1.5,9.8,.1,10.6);
   s.p.box(CREAM,0,.1,6.5,9.6,.2,.08);
   const rug=new T.Mesh(new T.CircleGeometry(2.1,36),picture(256,256,(g,w,h)=>mandala(g,w,h,['#5a1f3a','#ffc24a','#3f8a8c','#ff8a5a','#fff0cf'],10),0xa04a5a));rug.rotation.x=-PI/2;rug.position.set(0,.02,3.5);s.group.add(rug);
   // Ikkunasta näkyy lähiön yö: naapuritalon ikkunoita ja kuu.
   s.p.box(CREAM,2.35,1.75,6.5,2.5,1.75,.12);s.g.box(0x24366e,2.35,1.75,6.44,2.25,1.5,.04);const r=seeded(4);for(let i=0;i<24;i++)if(r()<.65)s.g.box(r()<.7?0xffd98a:0x8adfff,1.5+(i%8)*.24,1.2+Math.floor(i/8)*.27,6.41,.13,.15,.02);s.g.put(geo.disc(16),0xfff3cf,3.15,2.25,6.4,.16,0,PI);s.p.box(CREAM,2.35,1.75,6.38,.06,1.5,.05);
   s.c.sheet(8,2,(u,v)=>[3.4+u*.6,2.75-2.1*v,6.36+.07*sin(u*20)],(u)=>Math.floor(u*8)%2?0xe85f7a:0xc94a68);s.c.sheet(8,2,(u,v)=>[.75+u*.6,2.75-2.1*v,6.36+.07*sin(u*20)],(u)=>Math.floor(u*8)%2?0xe85f7a:0xc94a68);
   sofa(s,-2.7,5.75,0,0x6d5aa8);s.p.beam(0x3a3040,[-4.25,0,5.9],[-4.25,1.75,5.9],.035);s.g.put(geo.cyl(.6,10),0xffd28a,-4.25,1.9,5.9,[.32,.36,.32]);s.lamp(-4,1.8,5.4,0xffb56a,1,7);
   s.p.box(CREAM,4.35,1,4.6,.8,2,.85);s.p.box(0xc9c0a8,3.94,1.3,4.6,.03,.04,.84);s.g.box(0x7dffb0,3.93,1.6,4.8,.02,.16,.16);
   s.p.beam(0xc46a3f,[4.3,.0,2.9],[4.3,.5,2.9],.24,1.25,8);for(let i=0;i<8;i++)s.c.inside(4.3,.5,2.9,i*TAU/8,()=>s.c.sheet(4,2,(u,v)=>[u*.62,1.05*sin(u*2)-.2*u,(v-.5)*.25*sin(PI*Math.min(1,u+.1))],0x4fa05a));
   for(const [z,a] of [[1.2,'tiedye'],[3.6,'mandala']]){const p=new T.Mesh(new T.PlaneGeometry(1.1,1.5),picture(128,176,(g,w,h)=>a==='tiedye'?tiedye(g,w,h,[0xff4fa8,0xffd84a,0x54d8ff,0x8ef06a]):mandala(g,w,h,['#241a4a','#7dff6a','#c66bff','#ffb347']),0x9a5ad0));p.position.set(-4.72,1.75,z);p.rotation.y=PI/2;s.group.add(p)}
   pennants(s,[-4.6,2.8,6.2],[4.6,2.8,6.2],.35,18);bulbs(s,[-4.7,2.85,1],[4.7,2.85,4.4],.35,20);
   const cat=s.move(-2.2,1.2,5.95,k=>{k.p.put(geo.ball(1),0x2e2b38,0,.14,0,[.28,.15,.17]);k.p.put(geo.ball(1),0x2e2b38,.27,.22,-.05,.12);for(const a of [-1,1])k.p.put(geo.cyl(.01,3),0x2e2b38,.27+a*.06,.35,-.05,[.04,.09,.04]);for(const a of [-1,1])k.g.put(geo.ball(0),0xb8ff8a,.27+a*.045,.24,-.165,.02)});s.tick((t,e)=>{cat.scale.y=1+.05*sin(t*1.4)});
  }},
 forest:{floor:.55,sky:[0x0c1238,0x31508a],fog:[16,46],hemi:[0x9fb0ff,0x3a5a42,1.05],moon:[0xaebcff,1.1],depth:[2.3,8.4],wide:7,cloth:[0x7dff6a,0xc66bff,0xffb347],mass:46,
  build(s,t,group){
   ground(s,0x5d8a48,64,-14,40,30);ground2(s,0xa9794c,5.6,1.6,9.6);const r=seeded(21);
   trees(group,[[pine(5),ring(r,34,26,-8,32)],[birch(3),ring(r,26,24,-8,30)],[spruce(4),ring(r,70,30,9,38,9)]]);
   for(const [x,z,h,c] of [[-5.4,6.5,.8,0xff5fb0],[-5.9,7.1,.5,0x6aff9a],[5.2,8,.9,0x5fe0ff],[5.8,7.3,.5,0xffb84a],[-6.6,9.6,1.3,0xb06aff],[6.9,10.2,1.5,0xff6ab8]])mushroom(s,x,z,h,h*.5,c);
   moonDisc(s,13,15,48,2.6);bulbs(s,[-7,3.6,5],[0,3.9,9.5],.7,14);bulbs(s,[0,3.9,9.5],[7,3.6,5],.7,14);s.p.beam(WOOD,[0,0,9.6],[0,4,9.6],.09);
   s.p.inside(-4.7,0,9.8,0,()=>{for(let i=0;i<9;i++)s.p.put(geo.ball(0),0x77767c,.55*cos(i*.7),.08,.55*sin(i*.7),.17);for(let i=0;i<3;i++)s.p.beam(0x6b3f2a,[.4*cos(i*2.1),.05,.4*sin(i*2.1)],[-.1*cos(i*2.1),.5,-.1*sin(i*2.1)],.07)});flames(s,-4.7,.1,9.8,.75);s.lamp(-4.7,1,9.8,0xff9a4a,1.1,9);
   // Metsän silmät seuraavat bileitä puiden välistä.
   for(const [x,y,z] of [[-9,2.2,15],[8.3,1.6,14],[11.5,3,17],[-12,1.3,16]]){const e=s.move(x,y,z,k=>{for(const a of [-.2,.2]){k.g.put(geo.ball(1),0xd8ff6a,a,0,0,[.12,.15,.06]);k.p.put(geo.ball(0),INK,a,0,-.07,[.035,.12,.03])}});s.tick(t=>{e.scale.y=(t*.31+x)%4.1<.13?.06:1})}
  }},
 club:{floor:.5,sky:[0x0b0718,0x0b0718],fog:[18,42],hemi:[0xa88aff,0x3a2858,.8],moon:[0xb49aff,.5],depth:[2.2,8.2],wide:6.6,cloth:[0xff4fd8,0x4fc3ff,0xffe07a],mass:40,
  build(s,t,group,live){
   s.p.box(0x1b1428,0,-.05,5,20,.1,24);
   // Tanssilattian ruudut vaihtavat väriä iskulla.
   const tiles=Array.from({length:4},()=>clay());for(let i=0;i<11;i++)for(let j=0;j<8;j++)tiles[(i*3+j*5+(i*j%3))%4].box(0xffffff,(i-5)*1.05,.012,2.1+j*1.05,.98,.03,.98);
   const lit=tiles.map(k=>{const m=new T.MeshLambertMaterial({color:0x2a2440,emissive:0,emissiveIntensity:1});const o=new T.Mesh(k.geometry(),m);group.add(o);return m});
   live((L)=>lit.forEach((m,i)=>m.emissive.set(L.colors[(i+L.bar)&3]).multiplyScalar(.07+.33*L.hy*(i===(L.bar&3)?1:.35+.3*L.pulse))));
   const r=seeded(12),brick=(x,z,ry,w)=>s.p.inside(x,0,z,ry,()=>{for(let j=0;j<11;j++)for(let i=0;i<w/.9;i++)s.p.box(tone([0x6a3548,0x5b3044,0x733d4c][r()*3|0],.85+.3*r()),-w/2+.45+i*.9+(j%2?.22:-.22),.22+j*.44,0,.86,.4,.12+.05*r())});
   brick(0,14.2,0,18);brick(-8.8,5,PI/2,20);brick(8.8,5,PI/2,20);brick(0,-5,0,18);s.p.box(0x141020,0,5.05,5,19,.15,22);
   bar(s,4.6,11.6,6.4);letters(s.g,t('BAARI','BAR'),0xffc24a,4.6,3.25,13.9,.13,.05,PI);letters(s.g,t('METSÄ','FOREST'),0x7dff6a,-4.6,3.1,13.9,.16,.05,PI);
   s.p.tube(0x3a2c55,[[-8,4.5,-3],[-8,4.5,6],[-7.4,4.5,13]],.16);s.p.tube(0x4a3a6a,[[8,4.6,-3],[8,4.6,6],[7.2,4.6,13]],.22);
   for(const x of [-6.7,6.7])for(const z of [4,10]){s.p.box(0x2b2140,x,2.5,z,.6,5,.6);s.g.box(x<0?0xff4fd8:0x4fc3ff,x-Math.sign(x)*.32,2.4,z,.03,3.6,.08)}
   s.g.box(0x4dff9a,-7.2,2.75,14,.9,.32,.05);s.p.box(0x2f2a3a,-7.2,1.2,14.05,1.2,2.4,.1);
   const ball=s.move(0,4,5.4,k=>k.p.put(geo.ball(2),()=>tone(0xd8e4ff,.45+.8*r()),0,0,0,.52));s.p.beam(0x8a86a0,[0,4.5,5.4],[0,5,5.4],.02);s.tick(t=>{ball.rotation.y=t*.6});
   for(const x of [-5.8,-3.9])s.p.inside(x,0,12.6,0,()=>{s.p.put(geo.cyl(1,10),0x3a2c4a,0,.95,0,[.45,.06,.45]);s.p.beam(0x8a86a0,[0,0,0],[0,.95,0],.05);bottle(s,.1,.98,0,0x7dff6a)});
  }},
 festival:{floor:1.05,sky:[0x1a1550,0xd0608a],fog:[30,95],hemi:[0xc0a8ff,0x5a4a58,1.15],moon:[0xffb08a,1.2],depth:[2.6,9.6],wide:9,cloth:[0xff4fa8,0x54d8ff,0xffd84a],mass:330,
  build(s,t,group,live,add,gig){
   ground(s,0x6d8f45,120,-22,82,34,.5);ground2(s,0xb08456,15,1.6,20);const r=seeded(60);
   trees(group,[[pine(5),ring(r,46,46,-14,60,15)],[spruce(4),ring(r,110,56,36,72,22)],[birch(3),ring(r,22,40,-10,50,16)]]);
   add(props.astra_teltta_kupoli,-13,24,.6);add(props.astra_teltta_kupoli,15,27,-.4);add(props.astra_teltta_ryhma,-17,31,.3);add(props.astra_teltta_ryhma,19,33,-.7);add(props.astra_bajamaja,-14.5,16,PI/2+.4);
   add(buildings.astra_ruoka,12.6,18,PI+.5);add(buildings.astra_baari,-11.6,20,PI-.5);add(buildings.astra_sirkus,-23,40,PI-.3);
   add(gig?.stage==='astra_chill'?buildings.astra_py:buildings.astra_chill,21,44,PI+.4);
   for(const [x,z] of [[-7.4,8],[7.4,8],[-9.4,16],[9.4,16]]){s.p.beam(0x4a4459,[x,0,z],[x,4.6,z],.07);const f=s.move(x,4.5,z,k=>k.u.sheet(6,2,(u,v)=>[u*.2,-v*2.4*(1-.12*u),u*1.0-.0],(u,v)=>[0xff4fa8,0xffd84a,0x54d8ff,0x8ef06a][Math.floor(v*2)*2+(x>0?1:0)]));s.tick(t=>{f.rotation.y=.35*sin(t*1.3+x+z)+(x>0?PI:0)})}
   bulbs(s,[-9.4,4.4,16],[9.4,4.4,16],1,26);moonDisc(s,-24,20,86,4,0xffe2b0);
   // Ilmapallo, jossa joku katselee keikkaa ilmaiseksi.
   const b=s.move(-15,15,46,k=>{k.u.put(geo.ball(2),(x,y,z)=>Math.floor(Math.atan2(z,x)/TAU*10+10)%2?0xff5fa8:0xffd84a,0,2.4,0,[2.3,2.6,2.3]);k.p.box(WOOD,0,-1.3,0,.9,.7,.9);for(const a of [-1,1])for(const c of [-1,1])k.p.beam(CREAM,[a*.4,-1,c*.4],[a*1.1,.9,c*1.1],.02);k.g.put(geo.ball(1),0xffb347,0,-.2,0,.22)});s.tick(t=>{b.position.y=15+.6*sin(t*.3)});
  }},
 desert:{floor:.4,sky:[0x0a0d30,0xb8586a],fog:[26,80],hemi:[0xb8a8ff,0x7a5a4a,1.1],moon:[0xffc8a0,1.1],depth:[2.3,9],wide:7.5,cloth:[0xffb347,0xd9536f,0x3fb0a8],mass:70,
  build(s,t){
   ground(s,0xd8a468,110,-20,74,38,3.4,.12);
   for(const [x,z,q,c] of [[-9.5,17,1,0xd9536f],[10,19,1.15,0x3f8aa8],[17,27,.9,0xe0a83a]]){for(let i=0;i<12;i++){const a=i*TAU/12,b=(i+1)*TAU/12,R=3.1*q;s.c.sheet(1,3,(u,v)=>{const g=a+(b-a)*u,k=v;return[x+cos(g)*R*k,3.7*q-2*q*Math.pow(k,.72)*1.0,z+sin(g)*R*k]},i%2?c:CREAM);if(i!==9&&i!==8)s.c.sheet(1,1,(u,v)=>{const g=a+(b-a)*u;return[x+cos(g)*R,(1.72*(1-v))*q,z+sin(g)*R]},i%2?tone(c,.85):tone(CREAM,.85))}s.g.put(geo.ball(1),0xffb45a,x,1.4*q,z-.4,.22);s.lamp(x,1.3,z-2.6*q,0xffa04a,1,9)}
   camel(s,-7.6,11.6,.5);camel(s,-10.6,13,2.5,0xb98a52);camel(s,8.4,12.4,PI-.4,0xd2a86c);
   for(const [x,z,h] of [[-13,20,6],[14.5,16,5.4],[7,24,6.4],[-5.6,27,5.6]])palm(s,x,z,h,x>0?-.9:.9);
   for(const x of [-6.2,6.2]){s.p.put(geo.cyl(1.5,10),0x8a5a34,x,.8,6.6,[.32,.4,.32]);s.p.beam(0x4a3428,[x,0,6.6],[x,.6,6.6],.08);flames(s,x,1,6.6,.6);s.lamp(x,1.6,6.6,0xff8a3a,1,8)}
   peaks(s,58,8,9,0x8a4a4c,false,7);moonDisc(s,15,18,70,3.4,0xffe6bd);
  }},
 jforest:{floor:.35,sky:[0x0a1a2c,0x4f8a92],fog:[9,34],hemi:[0xa8d8e0,0x3a5a4a,1.1],moon:[0xb8e0ff,1],depth:[2.3,6.4],wide:5.8,cloth:[0xd9443c,0xfff0cf,0x2c3f6a],mass:0,
  build(s,t,group){
   ground(s,0x4f7f4a,60,-14,40,30);const r=seeded(9);
   for(let i=0;i<7;i++)for(let j=0;j<2;j++)s.p.put(geo.cyl(.94,7),0x9a9c98,(j-.5)*.9+.2*sin(i*3),.03,2.2+i*1.25,[.5,.08,.42],0,i);
   for(let i=0;i<40;i++){const x=(r()-.5)*44,z=8+r()*26;if(abs(x)<4.4&&z<20)continue;s.p.beam(()=>tone(0x7a4632,.7+.5*r()),[x,-.1,z],[x,17,z],.34+.22*r(),.6,8);s.p.put(geo.cyl(.05,8),()=>tone(0x2f6a4a,.7+.5*r()),x,13,z,[2.4,6,2.4])}
   // Portti, kivilyhdyt ja punasilta sumussa.
   const red=0xd9443c;for(const k of [-1,1]){s.p.beam(red,[k*2.5,0,11.5],[k*2.25,4.3,11.5],.2,.9,10);s.p.box(0x2b2838,k*2.5,.18,11.5,.62,.36,.62)}s.p.box(red,0,3.45,11.5,5.6,.24,.28);s.p.box(0x2b2838,0,4.42,11.5,6.9,.2,.52);s.p.box(red,0,4.22,11.5,6.4,.22,.4);s.p.box(0x2b2838,0,3.85,11.45,.5,.55,.2);
   for(const [x,z] of [[-4,4.4],[4,5],[-4.6,8],[4.6,8.6]]){s.p.put(geo.cyl(.8,6),0x8f938f,x,.45,z,[.2,.9,.2]);s.p.put(geo.cyl(1.2,6),0x9a9e98,x,.98,z,[.32,.16,.32]);s.g.box(0xffd28a,x,1.24,z,.34,.36,.34);s.p.put(geo.cyl(.2,6),0x858a86,x,1.58,z,[.56,.34,.56]);s.lamp(x,1.3,z-.4,0xffc07a,.7,5)}
   for(let i=0;i<7;i++)lantern(s,-3.6+i*1.2,3.5-.35*sin(i/6*PI),7.4,i%2?0xff7a5a:0xffe0a0,.25,.24);s.p.beam(INK,[-4.2,3.5,7.4],[4.2,3.5,7.4],.015,1,3);
   for(let i=0;i<26;i++){const x=(i%2?1:-1)*(5.4+r()*5),z=3+r()*9;s.p.beam(tone(0x6fae58,.8+.4*r()),[x,0,z],[x+.3*r(),5+3*r(),z],.07,.7,6);for(let j=0;j<4;j++)s.p.put(geo.ball(0),tone(0x7fc062,.75+.5*r()),x+.4*r()-.2,3.4+j*.9,z+.4*r()-.2,[.5,.14,.3],r(),r()*6)}
  }},
 beach:{floor:.5,sky:[0x141a52,0xff8a6a],fog:[32,95],hemi:[0xd0b0ff,0x7a6a6a,1.2],moon:[0xffb890,1.2],depth:[2.4,9],wide:8,cloth:[0xff7a5a,0xffd84a,0x3fc0c8],mass:120,
  build(s,t,group){
   ground(s,0xe8c98e,90,-18,21,26,0,.1);const r=seeded(6);
   s.p.sheet(40,24,(u,v)=>[(u-.5)*150,-.06,19+v*66],(u,v)=>tone(v<.04?0xf4ead0:0x2c7c9c,(v<.04?1:.62+.5*r())*(abs(u-.62)<.03+.05*v?1.55:1)));
   moonDisc(s,-17,8,84,5,0xffd09a);for(let i=0;i<26;i++){const z=26+i*2.1,o=s.move(-5-z*.14,.03,z,k=>k.g.box(0xffc890,0,0,0,1.1+1.9*r(),.02,.13));s.tick(t=>{o.scale.x=.55+.45*sin(t*1.7+i*2.3);o.position.x=-5-z*.14+.4*sin(t*.6+i)})}
   for(const [x,z,h,l] of [[-9,8,6,1.2],[-11,13,7,1],[9.6,9,6.4,-1.3],[12,15,7.2,-1],[-7.8,15.6,5.2,.8],[15,12,6,-.6]])palm(s,x,z,h,l);
   // Olkikattoinen rantabaari, päivänvarjoja ja veneitä.
   s.p.inside(8,0,13.5,PI-.4,()=>{for(let i=0;i<9;i++)s.p.box(tone(0xb98553,.8+.4*r()),-1.6+i*.4,.55,.9,.37,1.1,.09);s.p.box(0xd9aa6e,0,1.14,.95,3.8,.1,.6);for(const x of [-1.7,1.7])for(const z of [-.9,.9])s.p.beam(WOOD,[x,0,z],[x,2.4,z],.07);for(let i=0;i<4;i++)s.p.put(geo.cyl(.55,4),tone(0xd8b465,1.05-.09*i),0,2.35+i*.36,0,[3-.62*i,.42,2.1-.45*i],0,PI/4)});s.lamp(8,1.8,12,0xffb45a,1,8);
   for(const [x,z,a,b] of [[-6.4,11.4,0xff5f7a,CREAM],[5,16,0x3fc0c8,CREAM],[-4.4,17,0xffd84a,0xff7a5a]]){s.p.beam(CREAM,[x,0,z],[x+.15,2.3,z],.035);for(let i=0;i<8;i++)s.c.sheet(1,2,(u,v)=>{const g=(i+u)*TAU/8;return[x+.15+cos(g)*1.35*v,2.4-.5*v*v,z+sin(g)*1.35*v]},i%2?a:b)}
   for(const [x,z] of [[13,36],[-26,44],[4,52]]){const o=s.move(x,.1,z,k=>{k.p.sheet(8,4,(u,v)=>{const l=(u-.5)*5,q=1.1*Math.pow(sin(PI*(u*.9+.05)),.6),a=PI*v;return[l,.8-.9*sin(a)*(q/1.1),cos(a)*q]},(u,v)=>v>.4&&v<.6?0xfff0cf:0xd9536f);k.p.beam(WOOD,[0,.2,0],[0,4.4,0],.06);k.c.sheet(3,4,(u,v)=>[.1+2*u*(1-v),.9+3.2*v,.2*sin(u*3)],CREAM);k.g.put(geo.ball(1),0xffd28a,-1.6,1.1,0,.16)});s.tick(t=>{o.rotation.z=.05*sin(t*.8+x);o.position.y=.1+.08*sin(t*.7+z)})}
   bulbs(s,[-9,4.4,8.4],[9.4,4.4,9.3],1.1,26);
  }},
 mountain:{floor:.5,sky:[0x0d1a48,0x7aa0d8],fog:[26,85],hemi:[0xc0d4ff,0x5a6a78,1.2],moon:[0xc8dcff,1.2],depth:[2.3,8.4],wide:7,cloth:[0x54b8ff,0xffffff,0xff7a5a],mass:34,
  build(s,t,group){
   ground(s,0xdfe8f2,100,-18,64,30,2.6,.08);const r=seeded(14);peaks(s,50,8,24,0x5a6c8c);peaks(s,38,5,12,0x6a7c98,true,11);
   trees(group,[[spruce(4),ring(r,70,34,10,36,11)]]);
   for(const [x,z,c] of [[-9,16,0xb0543f],[10.5,18,0x8a5a34],[15.5,24,0xc4783f]]){s.p.box(c,x,1.2,z,3.6,2.4,2.8);for(let i=0;i<7;i++)s.p.box(tone(c,i%2?.8:1.1),x,.2+i*.34,z-1.42,3.62,.3,.05);for(const k of [-1,1]){s.p.box(0x4a3228,x+k*1.05,3.02,z,2.8,.16,3.4,0,0,-k*.62);s.p.box(0xf4f8ff,x+k*1.05,3.18,z,2.85,.22,3.5,0,0,-k*.62)}for(const k of [-1,1])s.g.box(0xffd28a,x+k*.95,1.35,z-1.47,.75,.75,.04);s.p.box(0x4a3228,x,.95,z-1.47,.7,1.6,.05);s.p.box(0x77767c,x+1,3.9,z+.4,.5,1.4,.5);smoke(s,x+1,4.7,z+.4,0xdfe6f0,4,.4);s.lamp(x,1.6,z-2.2,0xffb56a,.9,8)}
   // Gondolihissi kulkee yleisön yli vuorelle.
   const A=[-13,6,8],B=[14,15,40];for(const [x,y,z] of [A,[1,10.6,24.6],B]){s.p.beam(0x5a6478,[x,0,z],[x,y+.4,z],.16);s.p.box(0x5a6478,x,y+.4,z,1.6,.16,.3)}s.p.beam(0x2b3040,A,B,.03,1,4);
   for(let i=0;i<4;i++){const o=s.move(0,0,0,k=>{k.p.beam(0x2b3040,[0,0,0],[0,-.7,0],.03);k.p.box([0xff5f5f,0xffc24a,0x54b8ff,0x7dd87a][i],0,-1.25,0,1.1,1.05,.95);k.g.box(0xffe9b0,0,-1.15,0,1.13,.45,.98)});s.tick(t=>{const k=(t*.02+i/4)%1;o.position.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k);o.rotation.z=.05*sin(t+i)})}
   const flakes=s.move(0,0,0,k=>{for(let i=0;i<90;i++)k.g.put(geo.ball(0),0xffffff,(r()-.5)*24,r()*8,1+r()*18,.028)}),two=s.move(0,8,0,k=>{for(let i=0;i<90;i++)k.g.put(geo.ball(0),0xffffff,(r()-.5)*24,r()*8,1+r()*18,.028)});s.tick(t=>{const k=(t*.5)%8;flakes.position.set(.4*sin(t*.4),-k,0);two.position.set(.4*sin(t*.4),8-k,0)});
   moonDisc(s,-18,24,74,3,0xf4faff);
  }},
 turkki:{floor:.45,sky:[0x03061c,0x2c3f80],fog:[24,76],hemi:[0xb0b8ff,0x5a5a58,1.05],moon:[0xc0c8ff,1.1],depth:[2.3,8.4],wide:7,cloth:[0xd9443c,0x3f9ab0,0xffd84a],mass:50,
  build(s,t,group){
   ground(s,0x8a8a68,100,-18,60,30,2.4,.2);peaks(s,44,9,15,0x4a5478,true,5);const r=seeded(33);
   trees(group,[[pine(5),ring(r,30,32,-8,34,10)],[spruce(4),ring(r,34,34,14,36,12)]]);
   for(const x of [-7.6,7.6])for(let i=0;i<3;i++){const z=13+i*1.2;s.p.beam(0x8a5a38,[x-2.1,0,z],[x+.1,4.8,z],.09);s.p.beam(0x8a5a38,[x+2.1,0,z],[x-.1,4.8,z],.09)}
   for(const x of [-7.6,7.6]){for(const k of [-1,1])s.c.sheet(6,8,(u,v)=>[x+k*2.1*v,4.7*(1-v),12.8+2.8*u],(u,v)=>[0xd9443c,0x3f9ab0,0xffd84a,0x7a3a6a][Math.floor(v*8)%4]);s.g.put(geo.ball(1),0xffb45a,x,1.6,14,.26);s.lamp(x,1.6,12,0xffa04a,1,9)}
   for(const [x,z,q] of [[-5.6,8.4,1],[6,9.4,.8],[8.4,7,1.2]])s.p.put(geo.ball(1),()=>tone(0x8a8c9a,.75+.45*r()),x,.4*q,z,[1.1*q,.8*q,.9*q],0,x);
   const colors=[0xff7a5a,0xffd84a,0x54d8c8,0xc66bff];for(let i=0;i<8;i++)lantern(s,-5.6+i*1.6,3.9-.5*sin(i/7*PI),8.6,colors[i%4],.3,.22);s.p.beam(INK,[-6.4,3.9,8.6],[6.4,3.9,8.6],.015,1,3);
   moonDisc(s,12,19,62,2.3,0xf4f0ff);
  }}
};
// Tallattu alue tanssijoiden alla.
function ground2(s,color,r,z0,z1){const q=seeded(5);s.p.sheet(18,5,(u,v)=>[cos(u*TAU)*r*v*(1+.07*sin(u*40)),.015,(z0+z1)/2+sin(u*TAU)*(z1-z0)/2*v*(1+.07*sin(u*31))],()=>tone(color,.85+.3*q()))}

export function buildVenue(id,t,group,live,gig){
 const v=venues[id]||venues.forest,models=[];
 const add=(make,x,z,ry=0,arg=t)=>{const m=make(arg);m.root.position.set(x,0,z);m.root.rotation.y=ry;group.add(m.root);models.push(m)};
 const main=sculpt(s=>v.build(s,t,group,live,add,gig));group.add(main.root);models.push(main);
 return {v,models};
}

// DJ:n lava: koroke, valoteline, kangas ja pöytä. Astrassa selän takana on lava, jolla oikeasti soitetaan.
export function buildStage(id,v,t,group,gig){
 const H=v.floor,models=[],home=id==='livingroom',zen=id==='jforest',own=!!gig?.stage&&buildings[gig.stage];
 const push=m=>{group.add(m.root);models.push(m);return m};
 push(sculpt(s=>{
  if(H){planks(s,zen?0xa8764a:WOOD,-4.2,4.2,own?-2.6:-3.6,1.5,H,.42);s.p.box(0x2b2140,0,H/2-.05,own?-.5:-1,8.3,H-.1,own?3.9:5);for(const x of [-3,0,3])s.p.box(0x4a3040,x,H/2,1.52,.12,H,.06)}
  // Lavan tyhjä laita: monitorikaiutin, levylaukku, johto ja pari hehkusientä.
  if(!home){s.p.inside(-2.75,H,.85,PI,()=>{s.p.plate([-.42,0,.42,0,.42,.16,-.42,.62],1,0x3a3448,-.0,0,-.5,1,0,PI/2);s.p.put(geo.cyl(.35,12),0x6d677f,.02,.42,.0,[.3,.07,.3],0,0,-.5)});s.p.box(0x9a4a3a,-3.5,H+.2,-.2,.5,.4,.62,0,.3);const r=seeded(3);for(let i=0;i<7;i++)s.p.box([0xffc24a,0x4fb0a8,0xd9536f,CREAM][r()*4|0],-3.7+i*.065,H+.38,-.2,.03,.36,.5,0,.3);
   mushroom(s,-3.35,.95,.55,.3,v.cloth[0],0xfff4d8,H);mushroom(s,-3.72,.62,.34,.2,v.cloth[1],0xfff4d8,H);s.p.tube(INK,[[-.2,H+.03,.7],[-1,H+.03,.2],[-1.9,H+.03,.7],[-2.7,H+.03,.45]],.013,.013,4,14)}
  if(!home&&!zen){
   const top=H+3.95;for(const x of [-4,4]){for(const k of [-.12,.12])s.p.beam(0x8a86a0,[x+k,H,1.15],[x+k,top,1.15],.03,1,5);for(let i=0;i<8;i++)s.p.beam(0x6d6a84,[x-.12,H+i*.5,1.15],[x+.12,H+i*.5+.45,1.15],.018,1,4)}
   for(const y of [0,.26])s.p.beam(0x8a86a0,[-4.1,top+y,1.15],[4.1,top+y,1.15],.03,1,5);for(let i=0;i<16;i++)s.p.beam(0x6d6a84,[-4+i*.5,top+(i%2?.26:0),1.15],[-3.5+i*.5,top+(i%2?0:.26),1.15],.018,1,4);
   for(let i=0;i<6;i++)s.p.put(geo.cyl(.7,8),INK,-3.4+i*1.36,top-.16,1.15,[.15,.28,.15]);
   speakers(s,-5.25,0,1,H>.8?4:3,1.05,0,v.cloth[0]);speakers(s,5.25,0,1,H>.8?4:3,1.05,0,v.cloth[1]);
   pennants(s,[-4,top-.1,1.3],[4,top-.1,1.3],.5,16,v.cloth);
  }else if(home){speakers(s,-3.1,0,.35,2,.62,.25,v.cloth[0],.55);speakers(s,3.75,0,.35,2,.62,-.25,v.cloth[1],.55);
   for(let j=0;j<3;j++){s.p.box(0x8a5a34,-2.4,1.1+j*.62,-3.45,2.2,.07,.36);const r=seeded(j+2);for(let i=0;i<17;i++)s.p.box([0xd9536f,0xffc24a,0x3f8a8c,0x6d5aa8,CREAM][r()*5|0],-3.4+i*.125,1.34+j*.62,-3.45,.1,.32+.1*r(),.26)}
  }else{for(const k of [-1,1]){s.p.box(0x4a3228,k*3.1,H+1.1,-2.9,1.9,2.2,.09);for(let i=0;i<3;i++)for(let j=0;j<4;j++)s.g.box(0xffe6bd,k*3.1-.58+i*.58,H+.33+j*.52,-2.86,.52,.46,.06)}for(const x of [-3.4,3.4])lantern(s,x,H+2.9,.9,0xff7a5a,.3,.3)}
 }));
 if(own){const m=own(t),box=new T.Box3().setFromObject(m.root,true);m.root.position.set(0,0,-3-box.max.z);push(m)}
 else if(!home&&!zen){
  const w=7.4,h=3.5,cloth=new T.Mesh(new T.PlaneGeometry(w,h),picture(512,242,(g,W,H2)=>{tiedye(g,W,H2,v.cloth.concat(0x2a1a52),2,2.2);g.save();g.beginPath();g.arc(W/2,H2/2,H2*.47,0,7);g.clip();g.translate((W-H2)/2,0);mandala(g,H2,H2,['#1c1238',...v.cloth.map(css),'#fff0cf'],12);g.restore()},v.cloth[0]));
  cloth.position.set(0,H+2,-3.45);group.add(cloth);
 }
 return {models,own:!!own};
}
