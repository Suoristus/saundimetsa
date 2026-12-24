// Israelin tarinakohtaukset 3D:nä: koneen portaat, yhteiskuva lennolla ja Tomi Maybachin klubi-ilta. Ajoitus ja tekstit: js/ulkomaat.js (UL_JS).
import * as T from './lib/three.module.js';
import {geo,letters} from './astra-kit.js';
import {tone} from './puppet.js';
import {lantern,speakers} from './astra-models.js';
import {people,someone} from './folk-cast.js';
import {looks} from './goa.js';
import {airport} from './lento.js';
import {TAU,clamp,damp,ease,fr,hash,lerp,look,mixc,noise,place,plane,terrain} from './matka-kit.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAG={joro:'#ffcf6a',me:'#7dff6a',may:'#9ad0ff',own:'#ff9a7a'},MAY='Tomi Maybach';
const joro=()=>looks(UL_JRL.joro,'joro_joro',{hold:undefined}),may=()=>looks(UL_JRL.may,'maybach',{body:'normi',nose:'pitkä',eyes:{sleepy:.5},hair:{type:'short',color:0x2b1d0e,length:.2},top:{type:'takki',pattern:'tasku',colors:[0x2a2a3a,0x4a4a62,0xd8b84a],under:0xe8e8f0},gear:['glasses',['kaulakuulokkeet',0x16141f,0x54d8ff]]});
const owner=()=>looks(UL_JRL.own,'klubinomistaja',{body:'pallo',nose:'leveä',brow:1.6,beard:{type:'viikset',color:0x2a1c10},hair:{type:'short',color:0x2a1c10,length:.12},top:{type:'liivi',pattern:'raita',colors:[0x5a4a2a,0xd8b84a,0xe8dcc0],under:0xe8dcc0},gear:['glasses','chain'],hold:{R:'puhelin'}});
// Siirrä hahmo paikkaan: vauhti ja suunta lasketaan todellisesta liikkeestä
function to(p,x,y,z,dt,face){const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz,y-p.y);p.speed=dt>0?min(1.7,d/dt):0;if(d>.004)p.ry=Math.atan2(dx,dz);else{p.speed=0;if(face!==undefined)p.ry+=clamp(Math.atan2(sin(face-p.ry),cos(face-p.ry)),-4*dt,4*dt)}p.x=x;p.y=y;p.z=z}
const base=A=>({A,resize:A.resize,dispose:A.dispose});

// ---------- 1) Koneen portaat ----------
const B=[2.6,0,2.6],P=[6.2,2.62,-1.0],DOOR=[7.6,2.62,-1.75];
function stairsView(D,{high}){
 const A=airport(high,true),me=A.hero(),jo=A.who(joro(),-9,2.4,PI/2),ma=A.who(may(),DOOR[0],DOOR[2],-.5,null,{y:DOOR[1]}),pl=plane({door:true});ma.on=false;
 A.add(pl,.4,3.55,-4.4,0,2);pl.gear.visible=true;
 A.build(s=>{const p=s.p;p.box(0xffe2a0,0,1.05,-.30,1.25,2.1,.05);s.g.box(0xffe8b8,0,1.05,-.25,1.10,2.0,.02);p.box(0x2f7fd0,-.72,1.05,-.05,.14,2.3,.5);p.box(0x2f7fd0,.72,1.05,-.05,.14,2.3,.5);p.box(0x2f7fd0,0,2.2,-.05,1.58,.14,.5);p.box(0xf2f4f8,1.5,1.05,.16,1.25,2.1,.10);p.box(0x9ad8ff,1.5,1.45,.22,.34,.44,.02);s.lamp(0,1.6,1.0,0xffc878,2.4,8)},DOOR[0],DOOR[1],DOOR[2]-.28);
 A.build(s=>{const p=s.p,N=11,ry=PI/4,dx=(P[0]-B[0])/N,dy=P[1]/N,dz=(P[2]-B[2])/N;for(let i=0;i<N;i++){const y=(i+1)*dy;p.put(geo.box,i%2?0x8a94ac:0x7a849c,B[0]+dx*(i+.5),y-.06,B[2]+dz*(i+.5),[.56,.12,1.7],0,ry);s.g.put(geo.box,0xffd84a,B[0]+dx*(i+.04),y+.005,B[2]+dz*(i+.04),[.05,.02,1.6],0,ry)}
  p.box(0x7a849c,7.1,P[1]-.07,-1.25,2.5,.14,1.7);for(const e of[-1,1]){const o=[e*.62,0,e*.62];const a=[B[0]+o[0],.95,B[2]+o[2]],b=[P[0]+o[0],P[1]+.95,P[2]+o[2]];p.beam(0xf4f0e4,a,b,.045);p.beam(0x6a748c,[a[0],.05,a[2]],[b[0],P[1]-.12,b[2]],.09);for(let i=0;i<5;i++){const k=i/4,x=lerp(a[0],b[0],k),z=lerp(a[2],b[2],k),y=P[1]*k;p.beam(0xe0483f,[x,y,z],[x,y+.95,z],.03)}}
  for(const [x,z] of[[6.4,-.6],[7.9,-.6]])p.beam(0x5a647c,[x,0,z],[x,P[1]-.1,z],.10);for(const x of[6.7,7.5,8.3])p.beam(0xe0483f,[x,P[1],-.44],[x,P[1]+.95,-.44],.03);p.beam(0xf4f0e4,[6.7,P[1]+.95,-.44],[8.3,P[1]+.95,-.44],.04);p.box(0x5a647c,7.1,.36,-.7,2.3,.3,1.1);for(const x of[6.2,8.1])p.put(geo.cyl(1,12),0x2a2630,x,.26,-.1,[.26,.18,.26],PI/2)});
 // Laukkukärry ja kartiot
 A.build(s=>{const p=s.p;p.box(0xf0b03a,0,.42,0,2.3,.16,1.2);for(const x of[-.8,.8])for(const e of[-1,1])p.put(geo.cyl(1,12),0x2a2630,x,.2,e*.5,[.2,.14,.2],PI/2);[[0xc8583a,-.7,.7],[0x3f8ac0,.1,.7],[0x7a5ab0,.75,.68],[0x4aa86a,-.3,1.12]].forEach(([c,x,y])=>{p.box(c,x,y,0,.68,.42,.85);p.box(0xffe07a,x,y,.43,.69,.07,.02)});p.beam(0x5a5a68,[-1.1,.45,0],[-1.9,.5,0],.04)},-5.4,0,-1.2,.35);
 for(const [x,z] of[[-1.6,.6],[1.2,4.8],[9.6,2.4]])A.build(s=>{s.p.put(geo.cyl(.18,12),(a,y)=>y>.28&&y<.44?0xffffff:0xff7a2a,0,.36,0,[.2,.7,.2]);s.p.box(0xff7a2a,0,.03,0,.5,.06,.5)},x,0,z);
 const at=u=>{if(u<=1){const k=max(-.2,u);return[lerp(-8.5,B[0]-.3,k),0,lerp(2.4,B[2]+.3,k)]}const s=min(1,u-1);return[lerp(B[0],P[0],s),max(0,P[1]*s-.02),lerp(B[2],P[2],s)]};let first=true;
 const V=base(A);V.draw=(renderer,{dt,fx})=>{const J=UL_JS;if(!J)return;const t=J.t,u=clamp(t/4.2)+clamp((t-4.2)/2)*.52,q=at(u),w=at(u-.17);if(first){me.x=q[0];me.z=q[2];jo.x=w[0];jo.z=w[2];me.ry=jo.ry=PI/2;first=false}
  to(me,q[0],q[1],q[2],J.wait?0.001:dt,PI*.72);to(jo,w[0],w[1],w[2],J.wait?0.001:dt,PI*.70);const cap=J.caps[J.ci],who=cap&&t>=cap.a?cap.who:'';
  jo.act=jo.speed?null:who===UL_JRN?'selitys':'seiso';me.act=me.speed?null:who===ulCall()?'osoitus':'katselu';ma.on=t>3.2;ma.act=who===MAY||t>8.6&&t<12?(sin(t*1.3)>0?'wave':'selitys'):'seiso';ma.y=DOOR[1];
  const k=ease(t,1.5,6);A.step(dt,t,fx);A.look([lerp(-2.6,2.0,k),lerp(2.8,3.3,k),lerp(13.2,12.6,k)],[lerp(0,4.1,k),lerp(2.1,2.75,k),-1],first?undefined:3,dt);A.fov(42);A.render(renderer,A.aim.set(2,0,0).clone())};
 V.tags=()=>[[jo,UL_JRN,TAG.joro],[me,ulCall(),TAG.me],...(ma.on?[[ma,MAY,TAG.may]]:[])].map(([p,n,c])=>{const a=A.at(p.x,p.y+2.02,p.z);return a&&[n,a[0],a[1],c]}).filter(a=>a&&a[0]&&a[1]>10&&a[1]<790);
 return V;
}

// ---------- 2) Yhteiskuva koneessa ----------
function cabinView(D,{high}){
 const A=place(look({top:0x2a68c0,mid:0x7ab8ec,hor:0xeaf4ff,sun:[.35,.45,-.8],land:[0,0,0,0],fogC:0xeaf4ff,fog:[60,160],hemi:1.9,ground:0xb0a0a8,sky:0xf4f8ff,power:1.5,key:0xfff0d8,lamp:[.35,.55,.75],uv:.05}),{high,fov:34,shadow:5}),X=[-1.62,0,1.62];
 A.build(s=>{const p=s.p,W=0xe4e8f0,sg=(a,x)=>Math.sign(x)*Math.pow(abs(x),a);
  for(const x of X){p.sheet(48,3,(u,v)=>{const a=u*TAU,c=cos(a),q=sin(a),m=max(abs(c),abs(q)),ex=.52*sg(.62,c),ey=.72*sg(.62,q);return[x+lerp(ex,.81*c/m,v),1.62+lerp(ey,1.0*q/m,v),-1+.09*(1-v)*(1-v)]},(u,v)=>v<.2?0xc4ccda:W);p.sheet(48,1,(u,v)=>{const a=u*TAU;return[x+.52*sg(.62,cos(a)),1.62+.72*sg(.62,sin(a)),-.91-.3*v]},0xb4bccc);p.sheet(6,2,(u,v)=>[x-.5+u,2.32-.20*v,-1.02],0xf6f8fc)}
  p.box(W,0,.3,-1,12,.66,.06);for(const e of[-1,1])p.box(W,e*4.4,1.6,-1,3.96,2.2,.06);p.box(0x2f7fd0,0,.56,-.95,12,.07,.03);p.box(0xffd24a,0,.48,-.95,12,.04,.03);p.box(W,0,2.72,-1,12,.24,.06);
  p.sheet(1,8,(u,v)=>[-6+12*u,2.82+.62*sin(v*PI/2),-1+1.0*(1-cos(v*PI/2))],0xeef1f7);for(let i=0;i<6;i++){const x=-4.05+i*1.62;p.box(0xf8fafe,x,2.86,-.45,1.54,.5,.9);p.box(0xc4ccda,x,2.68,.02,.34,.07,.04);s.g.box(0xfff6dc,x,2.58,-.2,1.3,.03,.12)}
  p.box(0x4a5a80,0,.0,0,12,.06,4.5)});
 // Istuinrivit: takana seinän vieressä ja edessä selkänojat kameraan päin
 const seat=(s,x,z)=>{const p=s.p,c=0x2f5aa8;p.box(c,x,.62,z,1.24,.98,.22);p.put(geo.cyl(1,10),c,x,1.10,z,[.11,1.24,.11],0,0,PI/2);p.box(0xe8eaf2,x,1.03,z+.02,.72,.28,.25);p.box(tone(c,.75),x,.45,z+.13,1.0,.42,.04);p.box(0xc8ccd8,x,.70,z+.14,.9,.05,.05);s.p.box(0xffd84a,x+.2,.60,z+.16,.24,.20,.01);for(const e of[-1,1])p.box(0x6a7286,x+e*.70,.62,z-.12,.10,.12,.52)};
 const row=A.build(s=>{for(const x of[...X,-3.24,3.24])seat(s,x,.62)});
 // Siipi ja ohi lipuvat pilvet ikkunoiden takana
 A.build(s=>{s.p.plate([-3.4,0,1.0,0,3.6,-5.5,2.4,-5.5],.16,0xd8dee8,0,.55,-4,1,-PI/2+.05);s.p.box(0x2f7fd0,3.0,1.0,-9.6,1.1,.9,.1);s.g.put(geo.ball(0),0x54ff8a,3.0,1.5,-9.6,.13)});
 const m=new T.MeshLambertMaterial({color:0xf4f4fc});A.swarm(high?90:50,0,1,(i,t,v)=>{const g=i%9,k=floor(i/9);v.set(24-fr(hash(k,1)+t*.045)*48+3.2*(hash(i,2)-.5),-2.4+(k%3)*1.0+1.0*hash(i,3),-14-2*(k%4)+1.5*hash(i,4));return .5+.9*hash(g,k)},m,2);
 const jo=A.who(joro(),X[0]+.18,.02,.10),me=A.hero(),ma=A.who(may(),X[2]-.18,.02,-.10);me.x=0;me.z=.0;
 const V=base(A);let shot=0,W1=800,H1=520;V.resize=(w,h)=>{W1=w;H1=h;A.resize(w,h)};
 V.draw=(renderer,{dt,fx})=>{const J=UL_JS;if(!J)return;const t=J.t,pose=t>2.3&&t<4.1,cap=J.caps[J.ci],who=cap&&t>=cap.a?cap.who:'';jo.act=pose?'cheer':who===UL_JRN?'selitys':'seiso';me.act=pose?'cheer':'seiso';ma.act=pose?'wave':who===MAY?'raapii':'seiso';
  const b=.012*sin(t*2.1)*(fx?1:0);A.step(dt,t*2,fx);A.look([.10*sin(t*.35),1.62+b,5.6],[0,1.52+b,0]);A.render(renderer,A.aim.set(0,1,0).clone());
  // Polaroidin kuva otetaan tästä kohtauksesta laukaisuhetkellä
  if(!shot&&t>=3.55){shot=1;const far=[jo.x,ma.x];try{jo.x=-.80;ma.x=.80;row.root.visible=false;A.step(0,t*2,fx);A.look([.05,1.55,4.5],[0,1.36,0]);A.render(renderer,A.aim.clone());const src=renderer.domElement,c=document.createElement('canvas');c.width=624;c.height=570;const h=src.height*.98,w=h*208/190;c.getContext('2d').drawImage(src,(src.width-w)/2,src.height*.01,w,h,0,0,624,570);UL_JSB.ph3=c;UL_JSB.k3=JSON.stringify([PLOOK])}catch(e){}[jo.x,ma.x]=far;row.root.visible=true;A.step(0,t*2,fx);A.look([.10*sin(t*.35),1.62+b,5.6],[0,1.52+b,0]);A.render(renderer,A.aim.set(0,1,0).clone())}};
 V.tags=()=>UL_JS.t>3.4?[]:[[jo,UL_JRN,TAG.joro],[me,ulCall(),TAG.me],[ma,MAY,TAG.may]].map(([p,n,c])=>{const a=A.at(p.x,2.06,p.z);return a&&[n,a[0],a[1],c]}).filter(Boolean);
 return V;
}

// ---------- 3) Maybachin klubi-ilta Tel Avivissa ----------
const PALS=[['#ff2a8a','#2a0a3a'],['#22d8ff','#06203a'],['#ffd024','#2a1a04'],['#7dff6a','#082a10'],['#ff7a2a','#2a0a04']],BEAM=[0xff50aa,0x50c8ff,0xffdc50,0x8cff78,0xc878ff];
function clubView(D,{high}){
 const A=place(look({top:0x080412,mid:0x120a24,hor:0x1a0e30,land:[0,0,0,0],sun:[0,-1,0],disc:0,fogC:0x140a26,fog:[14,34],hemi:1.7,sky:0xc8a8ff,ground:0x5a3a7a,key:0xffd8f0,power:2.1,lamp:[-.25,.8,.6],uv:.6,fill:0x8ab0ff,fillP:.7}),{high,fov:42,shadow:10});
 A.build(s=>{const p=s.p;for(let i=0;i<18;i++)for(let j=0;j<13;j++)p.box((i+j)%2?0x3a2460:0x2a1a4a,-8.5+i,-.04,-5.4+j,.98,.08,.98);
  p.box(0x2a1a48,0,2.7,-6.1,18,5.6,.3);for(let i=0;i<18;i++)p.box(i%2?0x34205a:0x2e1c50,-8.5+i,2.7,-5.92,.5,5.6,.06);for(const e of[-1,1])p.box(0x261640,e*9.1,2.7,.4,.3,5.6,13);p.box(0x1a1030,0,5.5,-1,18,.2,11);
  p.box(0x3a2868,0,.42,-4.6,8.4,.84,2.4);for(let i=0;i<17;i++)s.g.box(BEAM[i%5],-4+i*.5,.80,-3.38,.32,.07,.03);
  for(const e of[-1,1])speakers(s,e*5.2,0,-4.7,3,1.25,-e*.22,0xff5fa8,1.02);
  p.box(0x0c0818,0,3.15,-5.86,5.5,3.0,.12);for(const e of[-1,1]){p.box(0x5a4a88,e*2.8,3.15,-5.84,.12,3.2,.2)}for(const y of[1.6,4.72])p.box(0x5a4a88,0,y,-5.84,5.7,.12,.2);
  // Koppi: pöytä, levysoittimet ja mikseri
  p.box(0x241a3a,0,1.32,-3.95,2.9,.96,.8);p.box(0x54407e,0,1.82,-3.95,3.0,.08,.92);for(const e of[-1,1]){p.put(geo.cyl(1,20),0x15101f,e*.88,1.89,-3.95,[.34,.05,.34]);p.put(geo.cyl(1,10),0xe8543f,e*.88,1.925,-3.95,[.11,.03,.11])}p.box(0x3a3258,0,1.90,-3.95,.62,.10,.62);for(let i=0;i<8;i++)s.g.put(geo.ball(0),BEAM[i%5],-.21+(i%4)*.14,1.97,-4.05+.2*floor(i/4),.03);
  for(let i=0;i<9;i++)p.put(geo.ring(.16,16),0x9a8ad0,-1.0+i*.25,1.3+.12*(i%2),-3.53,[.16,.16,.10]);
  // Baaritiski vasemmalla, takaovi ja pistorasia oikealla
  p.box(0x5a3426,-8.1,.55,-1.2,1.1,1.1,5);p.box(0xc87a44,-8.1,1.14,-1.2,1.3,.10,5.2);for(let i=0;i<12;i++){const c=[0x54d8a0,0xffb04a,0xff6a8a,0x6ab0ff][i%4];s.g.put(geo.cyl(.8,8),c,-8.75,1.95+.62*(i%2),-3.2+i*.36,[.07,.36,.07])}p.box(0x7a4a34,-8.8,1.72,-1.2,.35,.06,4.6);p.box(0x7a4a34,-8.8,2.34,-1.2,.35,.06,4.6);
  p.box(0x120a20,7.75,1.15,-5.88,1.35,2.3,.08);p.box(0x7a5ac0,7.02,1.15,-5.86,.10,2.4,.14);p.box(0x7a5ac0,8.48,1.15,-5.86,.10,2.4,.14);p.box(0x7a5ac0,7.75,2.36,-5.86,1.56,.10,.14);s.g.box(0x5aff9a,7.75,2.66,-5.84,.8,.24,.05);
  p.box(0xe8e4dc,3.9,.62,-3.36,.34,.40,.05);for(const e of[-1,1])p.box(0x2a2a30,3.9+e*.06,.62,-3.33,.03,.09,.02)});
 const lit=A.build(s=>{letters(s.g,'HUMMUS',0x9affe6,5.0,3.75,-5.80,.085,.05);s.g.put(geo.ring(.045,30),0xff8ad0,5.0,3.75,-5.82,[1.85,.62,.6]);for(let i=0;i<9;i++)lantern(s,-8+i*2,5.3,-.5-(i%3)*1.6,BEAM[i%5],.4,.16);s.lamp(5.0,3.5,-4.6,0x7affd8,1.3,7)}),dead=A.build(s=>{letters(s.p,'HUMMUS',0x3a6a5a,5.0,3.75,-5.80,.085,.05)});
 const plug=A.build(s=>{s.p.tube(0x15101f,[[1.5,1.5,-3.7],[2.0,1.0,-3.2],[3.0,.93,-3.2],[3.9,.62,-3.3]],.035,.035,6,14);s.p.box(0xf4f0e8,3.9,.62,-3.29,.12,.16,.08)}),pull=A.build(s=>{s.p.tube(0x15101f,[[1.5,1.5,-3.7],[1.7,.5,-2.9],[2.0,.35,-2.6],[2.35,1.28,-2.15]],.035,.035,6,14);s.p.box(0xf4f0e8,2.36,1.38,-2.13,.10,.18,.08)});
 const cv=document.createElement('canvas');cv.width=204;cv.height=124;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const scr=new T.Mesh(new T.PlaneGeometry(5.4,2.95),new T.MeshBasicMaterial({map:tex,fog:false}));scr.position.set(0,3.15,-5.77);A.scene.add(scr);
 const beams=BEAM.map((c,i)=>{const q=new T.ConeGeometry(.95,7.4,20,1,true).translate(0,-3.7,0),o=new T.Mesh(q,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));o.position.set(-5.2+i*2.6,5.4,-2.2);A.scene.add(o);return o}),wash=A.lamp(0,4.2,-2.2,0xff50aa,16,13),spot=A.lamp(2.7,3.4,-1.2,0xfff0c8,0,7);
 const sign=A.build(s=>{s.p.beam(0x8a6a44,[0,-1.1,0],[0,.3,0],.03);s.p.box(0xf6f2e6,0,.42,0,3.0,.56,.05);s.p.box(0x3a2a20,0,.42,-.01,3.08,.64,.04);letters(s.p,'CALIFORNIA HOMOSAPIENSS'/*nimi*/,0xc4172e,0,.52,.035,.0208,.02)},-1.2,2.45,.6);
 const crowd=[];for(let i=0;i<(high?25:15);i++){const r=i%3,x=-6.0+12.6*fr(i*.618+.1),z=[-1.5,.2,1.9][r]+.7*(hash(i,2)-.5);if(r&&x<-1.7)continue;if(r===0&&x>1.0&&x<4.2)continue;if(r&&x>.6&&x<3.6)continue;crowd.push(A.who(someone(4242+i*31,'bile'),x,z,PI+(hash(i,3)-.5)*1.1,'dance',{q:hash(i,5)*TAU,w:5+3*hash(i,6)}))}
 for(let i=0;i<(high?5:3);i++)crowd.push(A.who(someone(9100+i*37,'bile'),-1.2+i*(high?1.7:2.9),2.7+.5*hash(i,7),PI+(hash(i,3)-.5),'dance',{q:hash(i,5)*TAU,w:5+3*hash(i,6)}));
 const ma=A.who(may(),0,-4.65,0,'dj',{y:1.0}),jo=A.who(joro(),-2.75,1.2,PI-.55),me=A.hero(),ow=A.who(owner(),7.7,-5.2,0);me.x=-3.95;me.z=1.0;me.ry=PI-.7;ow.on=false;ow.f.reach&&(ow.f.reach.L??={x:0,y:0,z:0,w:0});let paint=-1,wide=1;
 const V=base(A);V.resize=(w,h)=>{wide=w;A.resize(w,h)};
 V.draw=(renderer,{dt,fx})=>{const J=UL_JS;if(!J)return;const t=J.t,ta=t+J.idle,dark=!!J.dark,A0=dark?9:2+min(4,J.cuts)*1.9,c0=J.caps[J.ci],cap=c0&&t>=c0.a?c0:null,talk=cap?.who||'',cutting=J.cut>0;
  // Taustaruutu
  if(floor(ta*24)!==paint){paint=floor(ta*24);const p=dark?['#120c1c','#0c0814']:PALS[J.cuts%5];g.fillStyle=p[1];g.fillRect(0,0,204,124);if(!dark){g.fillStyle=p[0];for(let i=0;i<14;i++){const h=10+abs(sin(t*(3+i*.37)+i))*94;g.fillRect(6+i*14,120-h,10,h)}g.globalAlpha=.6;g.beginPath();g.arc(102,44,22+(J.cuts%3)*4+3*sin(ta*9),0,7);g.fill();g.globalAlpha=1}tex.needsUpdate=true}
  beams.forEach((o,i)=>{o.visible=!dark;const a=fx?sin(t*(.8+i*.23)+i*1.7)*.55:(i%2?.4:-.4);o.rotation.set(-.25+.2*sin(t*.5+i)*(fx?1:0),0,a)});wash.color.setHex(BEAM[J.cuts%5]);wash.intensity=dark?0:14+(fx?5*sin(ta*8):0);
  lit.root.visible=!dark;dead.root.visible=dark;plug.root.visible=!dark||t<16.8;pull.root.visible=dark;A.hemi.intensity=damp(A.hemi.intensity,dark?.75:1.7,8,dt);A.sun.intensity=dark?.8:2.1;A.fill.intensity=dark?.25:.7;
  // Yleisö tanssii kovemmin joka leikkauksesta, ja kovimmin hiljaisuudessa
  for(const p of crowd){p.y=(.5+.5*sin(ta*p.w+p.q))*A0*.030;p.act=dark&&t>=22?'cheer':'dance'}
  ma.act=cutting?'cheer':talk===MAY?'selitys':dark?'kädetristissä':'dj';ma.ry=dark?.55:0;
  const o0=t-11.6,k=clamp(o0/5);ow.on=o0>-.4;const e=k*(2-k),pth=e<.35?[lerp(7.7,6.6,e/.35),lerp(-5.2,-2.3,e/.35)]:[lerp(6.6,2.7,(e-.35)/.65),-2.3];if(ow.on)to(ow,pth[0],0,pth[1],J.wait?.001:dt,talk===ulJsOwn()||dark?-1.0:PI);ow.act=ow.speed?null:talk===ulJsOwn()?(sin(ta*1.1)>-.2?'osoitus':'selitys'):dark?'puhelin':'seiso';spot.intensity=dark?13:0;
  me.act=dark?'katselu':'tahti';jo.act=talk===UL_JRN?'selitys':dark?'kädetristissä':'tahti';jo.ry=talk===UL_JRN?PI+1.1:PI-.55;
  sign.root.visible=t>=22&&t<28.2;sign.root.position.y=2.35+.12*sin(ta*6)*(fx?1:.3);sign.root.rotation.z=.08*sin(ta*5)*(fx?1:.3);
  const z=fx?1:.2,near=ease(t,11.8,16.5)*(1-ease(t,29.5,31.5));A.step(dt,ta*2.35,fx);A.look([lerp(-.2,.4,near)+.5*sin(t*.2)*z,3.1,lerp(8.9,8.2,near)],[lerp(-.1,.4,near),2.05,-2.4],2.5,dt);A.fov(47);const at=A.aim.set(0,0,-1).clone();
  // Leikkaus: kuva viipaloituu vaakakaistoiksi (rauhallisessa tilassa pelkkä himmennys, jonka 2D-kerros piirtää)
  if(cutting&&fx){const v=renderer.getSize(new T.Vector2()),n=6,h=Math.ceil(v.y/n),au=renderer.shadowMap.autoUpdate,s0=floor(ta*22+J.cut*22);renderer.setScissorTest(true);for(let i=0;i<n;i++){const j=(hash(i,s0)-.5)*(hash(s0,i)<.45?.24:.05)*v.x;renderer.setScissor(0,i*h,v.x,h);A.cam.setViewOffset(v.x,v.y,j,0,v.x,v.y);A.render(renderer,at);renderer.shadowMap.autoUpdate=false}renderer.shadowMap.autoUpdate=au;renderer.setScissorTest(false);A.cam.clearViewOffset()}else A.render(renderer,at)};
 V.tags=()=>[[me,ulCall(),TAG.me],[jo,UL_JRN,TAG.joro],...(ow.on?[[ow,ulJsOwn(),TAG.own]]:[])].map(([p,n,c])=>{const a=A.at(p.x,2.05,p.z);return a&&[n,a[0],a[1],c]}).filter(a=>a&&a[1]>10&&a[1]<790);
 return V;
}
export function storyView(D,o={}){return({stairs:stairsView,photo:cabinView,club:clubView}[D.k]||clubView)(D,{high:o.high!==false})}
