// Kylän eläimet ja pyöräilijä. Nelijalkaiset jakavat yhden luurangon, linnut toisen; laji on lista mittoja, muotoja ja tapoja.
// Tekijä: critters.hare({id,season}) → {root,step(dt,nopeus,ele),dispose,feet,height}. Sama rajapinta kuin ihmisillä.
import * as T from './lib/three.module.js';
import {clay,geo,mats} from './astra-kit.js';
import {uv,lit,tone,blend,ink,sew,wake,aim,hinge,keep,flesh} from './puppet.js';
import {folk} from './folk.js';

const {sin,cos,PI,abs,min,max,floor,sqrt,hypot}=Math,TAU=PI*2,S=x=>sin(x*TAU),C=x=>cos(x*TAU);
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=k=>k*k*(3-2*k),ramp=(a,b,x)=>ease(clamp((x-a)/(b-a))),fr=x=>x-floor(x),pick=(n,s)=>fr(sin(n*127.1+s*311.7)*43758.5453);
const damp=(a,b,l,dt)=>lerp(b,a,Math.exp(-l*dt)),seedOf=id=>{let h=7;for(const c of String(id||'x'))h=h*31+c.charCodeAt(0)|0;return (abs(h)%997)/997};

// Muoto pisteiden läpi: [x,y,z,leveys,korkeus]. u = 0 selässä, .5 vatsassa.
const V3=(...a)=>new T.Vector3(...a);
function hose(k,pts,nu,nv,color){
 const path=new T.CatmullRomCurve3(pts.map(p=>V3(p[0],p[1],p[2])),false,'centripetal'),size=new T.CatmullRomCurve3(pts.map(p=>V3(p[3],p[4]??p[3],0)),false,'centripetal'),n=V3(),X=V3(1,0,0);
 k.sheet(nu,nv,(u,v)=>{const t=min(1,max(0,v)),p=path.getPoint(t),d=path.getTangent(t),s=size.getPoint(t),a=u*TAU;n.crossVectors(d,X).normalize();
  const w=max(.002,s.x)*sin(a),h=max(.002,s.y)*cos(a);return[p.x+w,p.y+n.y*h,p.z+n.z*h]},color);
}
const fur=(k,a,b,seed=1,belly=null,edge=.32)=>{const c=ink(k,'turkki',[a,b,b],seed);return belly===null?()=>c:(u,v)=>abs(u-.5)<.5-edge?belly:c};
const eyes=(h,x,y,z,r,iris=0x1a1218)=>{for(const s of[-1,1]){h.put(geo.ball(1),iris,s*x,y,z,r);h.put(geo.ball(0),lit(0xffffff),s*x*1.06,y+r*.45,z+r*.62,r*.36)}};

// ---- nelijalkaiset
const LEGS=['FL','FR','BL','BR'];
function quadruped(s,build){
 const {by,fz,bz}=s,B={body:[null,0,by,0],front:['body',0,by,fz*.3],rear:['body',0,by,bz*.3],neck:['front',...s.neck],head:['neck',...s.head],earL:['head',...s.ear],earR:['head',-s.ear[0],s.ear[1],s.ear[2]],tail:['rear',...s.tail],tail2:['tail',...s.tail2||s.tail]};
 for(const n of LEGS){const q=n[0]==='F'?s.fore:s.hind,x=(n[1]==='L'?1:-1)*q[0][0];['a','b','c'].forEach((e,i)=>{B[n+e]=[i?n+'abc'[i-1]:n[0]==='F'?'front':'rear',x,q[i][0+(i?0:1)],q[i][1+(i?0:1)]]})}
 const trunk=(x,y,z)=>z<0?['body','rear',ramp(-.02*by,bz*.55,z)]:['body','front',ramp(.02*by,fz*.55,z)];
 const model=sew(B,on=>build(on,trunk,(n,color,sock,r)=>{ // jalka: reisi, sääri ja tassu
  const q=n[0]==='F'?s.fore:s.hind,x=(n[1]==='L'?1:-1)*q[0][0],up=n[0]==='F'?'front':'rear',k=on((_,y)=>y>q[1][0]+(q[0][1]-q[1][0])*.75?[n+'a',up,ramp(q[0][1]-.03,q[0][1]+r[0]*.6,y)*.7]:[n+'a',n+'b',ramp(q[1][0]+r[1],q[1][0]-r[1],y)]);
  hose(k,[[x*.92,q[0][1]+r[0]*.55,q[0][2],.004],[x,q[0][1]-.005,q[0][2],r[0]*.8,r[0]*1.25],[x,lerp(q[0][1],q[1][0],.6),lerp(q[0][2],q[1][1],.6),r[1]*1.25,r[1]*1.5],[x,q[1][0],q[1][1],r[1]],[x,lerp(q[1][0],q[2][0],.6),lerp(q[1][1],q[2][1],.6),r[2]],[x,q[2][0]*.5,q[2][1],r[2]*1.05]],8,9,(u,v)=>v>.62?sock:typeof color==='function'?color(u,v):color);
 }),.9);
 keep(model.geometry);return{model,s};
}
const P0=()=>({y:0,z:0,pitch:0,roll:0,yaw:0,front:0,rear:0,bend:0,neck:0,nyaw:0,head:0,hyaw:0,hroll:0,earL:0,earR:0,tail:0,tails:0,tail2:0,tail2s:0,FLx:0,FLy:0,FLz:0,FLp:0,FRx:0,FRy:0,FRz:0,FRp:0,BLx:0,BLy:0,BLz:0,BLp:0,BRx:0,BRy:0,BRz:0,BRp:0,hide:0});
const KEYS=Object.keys(P0());
const qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),qd=new T.Quaternion(),E=new T.Euler(),v1=V3(),v2=V3(),v3=V3(),v4=V3(),ZP=V3(0,0,1),pole=V3(),dir=V3();
function prowl({model,s},{id,scale=1}={}){
 const body=wake(model),{bone,inner,root}=body,k=seedOf(id),idle=P0(),want=P0(),go=P0(),out=P0(),x={s,k,t:k*50,c:k,v:0,q:0};let w=0;
 root.scale.setScalar((s.scale||1)*scale);
 // Lepoasennon suunnat: raaja käännetään siitä kohti uutta suuntaa.
 const legs=LEGS.map(n=>{const q=n[0]==='F'?s.fore:s.hind,g=n[1]==='L'?1:-1,h=V3(g*q[0][0],q[0][1],q[0][2]),m=V3(g*q[0][0],q[1][0],q[1][1]),f=V3(g*q[0][0],q[2][0],q[2][1]);
  return{n,front:n[0]==='F',h,f,a:m.distanceTo(h),b:f.distanceTo(m),ra:aim(dir.subVectors(m,h),ZP,new T.Quaternion()).invert(),rb:aim(dir.subVectors(f,m),ZP,new T.Quaternion()).invert(),bend:Math.sign((m.z-h.z)*(f.y-h.y)-(f.z-h.z)*(m.y-h.y))<=0?1:-1}});
 for(const l of legs)if(s.bends)l.bend=s.bends[l.front?0:1];
 function apply(p){
  const b=bone.body;inner.position.z=p.z;b.position.set(0,s.by+p.y,0);b.quaternion.setFromEuler(E.set(p.pitch,p.yaw,p.roll,'YXZ'));
  bone.front.quaternion.setFromEuler(E.set(p.front,p.bend,0,'YXZ'));bone.rear.quaternion.setFromEuler(E.set(p.rear,-p.bend,0,'YXZ'));
  bone.neck.quaternion.setFromEuler(E.set(p.neck,p.nyaw,0,'YXZ'));bone.head.quaternion.setFromEuler(E.set(p.head,p.hyaw,p.hroll,'YXZ'));
  bone.earL.rotation.set(p.earL,0,0);bone.earR.rotation.set(p.earR,0,0);bone.tail.rotation.set(p.tail,p.tails,0);bone.tail2.rotation.set(p.tail2,p.tail2s,0);
  for(const l of legs){
   const f=l.front?bone.front:bone.rear,{n}=l;qa.copy(b.quaternion).multiply(f.quaternion);
   v1.copy(l.h);v1.y-=s.by;v1.z-=(l.front?s.fz:s.bz)*.3;v1.applyQuaternion(qa).add(v4.copy(f.position).applyQuaternion(b.quaternion)).add(b.position);
   v2.set(l.f.x+p[n+'x'],l.f.y+p[n+'y'],l.f.z+p[n+'z']);pole.set(0,.05,l.bend);hinge(v1,v2,l.a,l.b,pole,v3);
   aim(dir.subVectors(v3,v1),ZP,qb).multiply(l.ra);qd.copy(qa).invert();bone[n+'a'].quaternion.copy(qd).multiply(qb);
   aim(dir.subVectors(v2,v3),ZP,qc).multiply(l.rb);bone[n+'b'].quaternion.copy(qb.invert()).multiply(qc);
   bone[n+'c'].quaternion.copy(qc.invert()).multiply(qd.setFromEuler(E.set(p[n+'p'],0,0)));
   const q=1-p.hide*.99;bone[n+'a'].scale.setScalar(q);
  }
  bone.neck.scale.setScalar(1-p.hide*.6);
 }
 function step(dt,speed=0,gesture=null){
  const sc=root.scale.x;x.t+=dt;x.v=speed/sc;x.g=gesture;
  for(const i of KEYS)want[i]=0;s.idle(want,x);for(const i of KEYS)idle[i]=damp(idle[i],want[i],i[0]==='e'?18:7,dt);
  const moving=speed>.02;w=damp(w,moving?1:0,moving?16:9,dt);
  if(moving||w>.01){if(moving)x.c+=x.v*dt/s.stride(x.v);for(const i of KEYS)go[i]=0;s.move(go,x);for(const i of KEYS)out[i]=lerp(idle[i],go[i],w);apply(out)}else apply(idle);
 }
 step(0);return{root,step,feet:0,wild:true,height:model.height*root.scale.x,bone,dispose:body.dispose};
}
// Askel: jalka on maassa osuuden duty ja kulkee silloin tasan maan nopeudella.
function tread(p,c,A,lift,duty,at,flick=.7){for(const n of LEGS){const q=fr(c+at[n]);if(q<duty){p[n+'z']+=A*(1-2*q/duty);p[n+'p']+=flick*ramp(.7,1,q/duty)}else{const k=(q-duty)/(1-duty);p[n+'z']+=lerp(-A,A,ease(k));p[n+'y']+=lift*sin(PI*k);p[n+'p']+=flick*(1-k)*1.4}}}
const WALK={BL:0,FL:.25,BR:.5,FR:.75},TROT={FL:0,BR:.03,FR:.5,BL:.53},GALLOP={BL:0,BR:.10,FL:.46,FR:.58};
const gallop=(p,{s,c,v},A,h)=>{tread(p,c,A,h*.9,.30,GALLOP);p.y+=h*(.35+.65*S(c+.62));p.pitch+=.16*S(c+.30);p.front+=-.22*S(c+.05);p.rear+=.30*S(c+.05);p.neck+=-.14*S(c+.32);p.tail+=.25+.25*S(c)};
// Loikka: ensin pysähdys ja kyyristys, sitten heitto. Runko on ilmassa, vaikka pelin eläin liukuu tasaisesti.
function leap(p,{c},len,h,crouch){
 const q=fr(c),air=clamp((q-.34)/.56),up=q>.34&&q<.90?sin(PI*air):0,push=ramp(.16,.36,q)*(1-ramp(.36,.50,q)),land=ramp(.82,.95,q)*(1-ramp(.95,1,q)*.4)+(q<.16?(1-ramp(0,.16,q))*.6:0);
 p.z+=len*(clamp((q-.30)/.62)-q);p.y+=h*up-crouch*(1-air)*(q<.34?ramp(0,.2,q):.6*land);p.pitch+=-.42*push+.48*ramp(.60,.90,q)*(1-ramp(.93,1,q));
 p.front+=.10*up-.22*land;p.rear+=.5*land-.35*up*(1-air*.6);
 for(const n of['BL','BR']){p[n+'y']+=(h*.95)*up;p[n+'z']+=q<.40?-len*.10*ramp(.2,.40,q)*2:lerp(-len*.22,len*.13,ramp(.42,.86,q));p[n+'p']+=1.25*ramp(.26,.42,q)*(1-ramp(.55,.88,q))}
 for(const n of['FL','FR']){const e=n==='FL'?0:.04;p[n+'y']+=h*up*.9+.04*ramp(.2,.34,q)*(1-ramp(.8,.86+e,q));p[n+'z']+=len*.10*ramp(.30,.55,q)*(1-ramp(.84+e,.99,q));p[n+'p']+=.8*ramp(.2,.4,q)*(1-ramp(.6,.8,q))}
}
// Joutilaisuus: vaihtaa puuhaa muutaman sekunnin välein.
const chore=(x,every,...list)=>list[floor(pick(floor(x.t/every),x.k+1)*list.length)],twitch=(p,x)=>{const a=fr(x.t*.31+x.k),b=fr(x.t*.43+x.k*3);if(a<.05)p.earL+=.5*sin(a*TAU*40);if(b<.05)p.earR+=.5*sin(b*TAU*40)};
const stand={look(p,x){p.nyaw=.55*sin(x.t*.8+x.k*9);p.neck=-.12;p.hroll=.1*sin(x.t*.5)},graze(p,x,d=1){p.neck=d;p.head=.25+.07*sin(x.t*9);p.nyaw=.25*sin(x.t*.6)},sit(p,x,a,y,z){p.pitch=-a;p.y=y;p.z=z;p.neck=a*.55;p.head=a*.35}};

const herd={};
herd.hare=winter=>quadruped({by:.25,fz:.22,bz:-.26,neck:[0,.29,.15],head:[0,.355,.20],ear:[.032,.415,.185],tail:[0,.29,-.29],fore:[[.058,.21,.145],[.115,.125],[.024,.150]],hind:[[.088,.235,-.13],[.125,-.075],[.028,-.17]],scale:1.35,stride:v=>v>4?1.55+.055*v:.80+.10*v,
  move(p,x){const f=x.v>4;leap(p,x,x.s.stride(x.v),f?.30:.23,.05);p.earL=p.earR=f?-.95:-.35-.25*sin(fr(x.c)*PI);p.neck=f?.15:0},
  idle(p,x){const g=chore(x,3.4,'ruoho','pysty','pesu','kuulo','ruoho');twitch(p,x);
   if(g==='ruoho'){p.neck=.75;p.head=.18+.10*sin(x.t*16);p.front=.12;p.y=-.02}
   if(g==='pysty'){p.pitch=-.95;p.y=.045;p.z=-.05;p.neck=.55;p.head=.35;p.hyaw=.7*S(x.t*.16);for(const n of['FL','FR']){p[n+'y']=.24;p[n+'z']=-.04;p[n+'p']=1.1}p.earL=.12;p.earR=.12}
   if(g==='pesu'){p.pitch=-.8;p.y=.03;p.neck=.85;p.head=.45+.15*sin(x.t*13);for(const [n,s] of[['FL',1],['FR',-1]]){p[n+'y']=.25+.05*sin(x.t*13);p[n+'z']=.03;p[n+'x']=-s*.02;p[n+'p']=.8}}
   if(g==='kuulo'){p.neck=-.15;p.earL=.35*sin(x.t*1.7);p.earR=-.5+.35*sin(x.t*2.3);p.hyaw=.4*sin(x.t)}}},
 (on,trunk,leg)=>{const a=winter?0xf6f4f0:0xb0875a,b=winter?0xdfe3ea:0x7d5a3a,belly=winter?0xffffff:0xf3e8d2,k=on(trunk),n=on('neck'),h=on('head');
  hose(k,[[0,.23,-.315,.006],[0,.245,-.285,.085,.09],[0,.262,-.17,.135,.135],[0,.262,-.03,.125,.115],[0,.25,.09,.095,.09],[0,.285,.18,.066,.062],[0,.31,.21,.01]],16,11,fur(k,a,b,2,belly,.30));
  hose(n,[[0,.27,.10,.06],[0,.32,.17,.06],[0,.36,.21,.05]],9,3,a);
  hose(h,[[0,.36,.135,.01],[0,.375,.17,.062,.066],[0,.375,.235,.072,.07],[0,.355,.30,.05,.05],[0,.345,.345,.032,.034],[0,.34,.365,.006]],12,8,fur(h,a,b,4,belly,.33));
  h.put(geo.ball(0),0xe88a8a,0,.357,.363,[.015,.011,.009]);eyes(h,.062,.385,.262,.019);for(const s of[-1,1])h.put(geo.ball(1),belly,s*.022,.335,.345,[.024,.02,.022]);
  for(const [e,s] of[['earL',1],['earR',-1]]){const q=on(e);hose(q,[[s*.03,.40,.19,.018,.012],[s*.042,.50,.165,.036,.012],[s*.058,.61,.12,.034,.011],[s*.066,.69,.085,.004]],8,7,(u,v)=>v>.84?0x2a2024:abs(u-.5)<.2?0xe8a898:a)}
  on('tail').put(geo.ball(1),0xffffff,0,.295,-.32,[.056,.06,.056]);
  for(const n of LEGS)leg(n,a,winter?0xffffff:belly,n[0]==='F'?[.032,.022,.017]:[.080,.036,.022]);
  for(const s of[1,-1]){const q=s>0?'L':'R';on('F'+q+'c').put(geo.ball(1),belly,s*.058,.022,.17,[.024,.02,.04]);on('B'+q+'c').put(geo.ball(1),belly,s*.088,.024,-.115,[.030,.024,.092])}});
herd.fox=winter=>quadruped({by:.42,fz:.28,bz:-.28,neck:[0,.47,.24],head:[0,.58,.34],ear:[.055,.655,.31],tail:[0,.44,-.32],tail2:[0,.36,-.56],fore:[[.075,.38,.21],[.20,.235],[.035,.215]],hind:[[.085,.40,-.20],[.21,-.27],[.035,-.215]],bends:[1,-1],scale:1.18,stride:v=>v>4?1.7+.07*v:.62+.22*v,
  move(p,x){if(x.v>4){gallop(p,x,.26,.13);p.neck+=.35;p.tail=.75+.15*S(x.c);p.earL=p.earR=-.5}else{tread(p,x.c,x.s.stride(x.v)*.25,.075,.5,TROT);p.y=.012*C(2*x.c);p.neck=.12;p.head=-.05;p.tails=.25*S(x.c);p.tail=.18;p.tail2s=.35*S(x.c-.15);p.bend=.05*S(x.c)}},
  idle(p,x){const g=chore(x,5,'istu','haistelu','katse','istu','venytys');twitch(p,x);p.tails=.3*sin(x.t*1.3);
   if(g==='istu'){p.pitch=-.62;p.y=-.115;p.z=-.02;p.neck=.42;p.head=.22;p.hyaw=.6*sin(x.t*.7);p.rear=.25;p.tails=1.3;p.tail2s=.9+.2*sin(x.t*2);p.tail=.55;for(const n of['BL','BR'])p[n+'z']=.12;for(const n of['FL','FR'])p[n+'z']=-.05}
   if(g==='haistelu'){p.neck=.95;p.head=.1+.08*sin(x.t*11);p.nyaw=.4*sin(x.t);p.front=.1}
   if(g==='katse'){stand.look(p,x);p.FLy=.09;p.FLz=.03;p.FLp=.9}
   if(g==='venytys'){p.pitch=.30;p.y=-.05;p.neck=-.35;p.head=-.3;for(const n of['FL','FR'])p[n+'z']=.17;p.tail=-.4}}},
 (on,trunk,leg)=>{const a=0xe8702a,b=0xb84a18,w=0xfff4e2,ink1=0x2a2028,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.17,.27,z)]),h=on('head');
  hose(k,[[0,.41,-.33,.01],[0,.42,-.28,.085,.09],[0,.43,-.12,.092,.10],[0,.42,.06,.095,.105],[0,.42,.20,.105,.125],[0,.45,.29,.06,.07],[0,.47,.31,.01]],14,11,fur(k,a,b,1,w,.30));
  hose(n,[[0,.40,.17,.085,.10],[0,.48,.26,.08,.09],[0,.57,.33,.062,.066]],12,5,(u,v)=>abs(u-.5)<.24?w:a);
  hose(h,[[0,.585,.27,.01],[0,.60,.30,.075,.07],[0,.595,.36,.088,.072],[0,.565,.44,.048,.042],[0,.55,.52,.024,.022],[0,.548,.545,.006]],12,9,(u,v)=>abs(u-.5)<.27?w:a);
  h.put(geo.ball(1),ink1,0,.556,.548,.018);eyes(h,.050,.605,.418,.017,0x2a1a10);
  for(const [e,s] of[['earL',1],['earR',-1]]){const q=on(e);q.put(geo.cyl(.02,4),a,s*.058,.70,.305,[.042,.12,.026],0,0,-s*.2);q.put(geo.cyl(.02,4),ink1,s*.066,.735,.301,[.024,.06,.02],0,0,-s*.2)}
  hose(on((x,y,z)=>['tail','tail2',ramp(-.42,-.62,z)]),[[0,.44,-.30,.03],[0,.42,-.40,.07],[0,.37,-.54,.105],[0,.33,-.68,.10],[0,.33,-.80,.05],[0,.335,-.86,.005]],11,10,(u,v)=>v>.72?w:v>.62?blend(a,w,.4):a);
  for(const n of LEGS){leg(n,a,ink1,n[0]==='F'?[.050,.027,.021]:[.072,.032,.022]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.ball(1),ink1,s*(f?.075:.085),.026,(f?.215:-.215)+.022,[.029,.026,.044])}});
herd.moose=winter=>quadruped({by:1.28,fz:.55,bz:-.55,neck:[0,1.48,.50],head:[0,1.72,.82],ear:[.12,1.86,.74],tail:[0,1.36,-.78],fore:[[.17,1.12,.42],[.60,.45],[.10,.43]],hind:[[.18,1.18,-.46],[.62,-.62],[.10,-.50]],bends:[1,-1],scale:1,stride:v=>v>4?2.8+.15*v:1.35+.35*v,
  move(p,x){const f=x.v>4,A=min(.62,x.s.stride(x.v)*(f?.25:.33));tread(p,x.c,A,f?.30:.20,f?.5:.64,f?TROT:WALK,.6);p.y=(f?.05:.02)*C(2*x.c);p.neck=.10+.07*C(2*x.c+.1);p.head=f?-.25:.05;p.roll=.03*S(x.c);p.bend=.04*S(x.c);p.earL=p.earR=f?-.6:0},
  idle(p,x){const g=chore(x,7,'laidun','katse','pureksi');twitch(p,x);p.tail=.3+.25*sin(x.t*3);
   if(g==='laidun'){p.neck=.86;p.head=.35+.06*sin(x.t*6);p.FLz=.16;p.FRz=-.10;p.front=.10}
   if(g==='katse'){p.nyaw=.6*sin(x.t*.5+x.k*7);p.neck=-.12;p.head=-.05;weigh(p,x)}
   if(g==='pureksi'){p.head=.10;p.hroll=.07*sin(x.t*5);p.hyaw=.05*sin(x.t*5+1);p.nyaw=.2}}},
 (on,trunk,leg)=>{const a=0x5f4330,b=0x3f2c22,pale=0xb9a58c,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.42,.64,z)]),h=on('head');
  hose(k,[[0,1.28,-.80,.02],[0,1.30,-.70,.22,.25],[0,1.28,-.40,.28,.31],[0,1.24,-.05,.30,.33],[0,1.28,.30,.28,.38],[0,1.36,.52,.20,.32],[0,1.42,.64,.02]],18,12,fur(k,a,b,3,b,.36));
  hose(n,[[0,1.36,.36,.17,.28],[0,1.52,.58,.13,.20],[0,1.70,.80,.10,.13]],12,5,fur(n,a,b,5));
  hose(h,[[0,1.76,.68,.02],[0,1.78,.76,.115,.12],[0,1.74,.90,.10,.11],[0,1.64,1.08,.085,.09],[0,1.55,1.24,.105,.11],[0,1.50,1.32,.075,.07],[0,1.49,1.35,.01]],13,11,(u,v)=>v>.72?tone(a,.82):a);
  for(const s of[-1,1])h.put(geo.ball(0),0x1a1216,s*.055,1.54,1.325,.022);eyes(h,.098,1.79,.86,.026);
  on('neck').beam(b,[0,1.50,.80],[0,1.24,.76],.05,.35,6);
  for(const [e,s] of[['earL',1],['earR',-1]])hose(on(e),[[s*.09,1.85,.75,.02],[s*.20,1.92,.71,.05,.02],[s*.31,1.95,.67,.004]],7,5,a);
  // Lapiosarvet, joissa kasvaa hieman naavaa.
  for(const s of[-1,1]){h.tube(0xd8c39a,[[s*.05,1.86,.74],[s*.18,1.95,.72],[s*.30,2.0,.68]],.045,.05,6,6);const palm=(u,v)=>{const q=lerp(.24,.66,v),e=lerp(-.20,.24,u)*lerp(.45,1,sin(min(1,v*1.1)*PI/2));return[s*q,1.97+.34*v*v+.08*(2*u-1)**2*v,.68+e]};h.sheet(6,5,palm,0xd8c39a);for(let i=0;i<5;i++){const a=palm((i+.3)/4.6,.96),b=(i-2)*.05;h.beam(0xeadcb6,a,[a[0]+s*.07,a[1]+.20-abs(i-2)*.025,a[2]+b],.034,.15,5)}h.beam(0xeadcb6,[s*.26,1.99,.72],[s*.30,2.10,.94],.032,.15,5);h.put(geo.ball(0),0x9ab86a,s*.42,1.99,.66,[.06,.08,.045])}
  on('tail').beam(b,[0,1.38,-.77],[0,1.22,-.84],.05,.4,6);
  for(const n of LEGS){leg(n,(u,v)=>v>.40?pale:a,pale,n[0]==='F'?[.13,.062,.043]:[.18,.070,.045]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.cyl(.75,8),0x2a2024,s*(f?.17:.18),.05,f?.445:-.485,[.066,.10,.08])}});
const weigh=(p,x)=>{p.roll=.02*sin(x.t*.6);p.BLy=.05*ramp(.6,.9,sin(x.t*.3));p.BLp=.4*ramp(.6,.9,sin(x.t*.3))};
herd.cow=()=>quadruped({by:.98,fz:.52,bz:-.52,neck:[0,1.08,.52],head:[0,1.20,.80],ear:[.13,1.30,.76],tail:[0,1.18,-.70],tail2:[0,.80,-.76],fore:[[.19,.80,.42],[.42,.45],[.08,.43]],hind:[[.20,.84,-.46],[.44,-.55],[.08,-.48]],bends:[1,-1],scale:1.05,stride:v=>1.1+.3*v,
  move(p,x){tread(p,x.c,.32,.12,.64,WALK);p.neck=.1+.06*C(2*x.c);p.tails=.3*S(x.c)},
  idle(p,x){const g=chore(x,8,'laidun','laidun','märehdi','katse');twitch(p,x);const w=ramp(.3,.8,sin(x.t*.9+x.k*4));p.tails=w*.9*sin(x.t*5);p.tail2s=w*.9*sin(x.t*5-.8);weigh(p,x);
   if(g==='laidun'){p.neck=.88;p.head=.42;p.hyaw=.18*sin(x.t*2.1);p.hroll=.08*sin(x.t*4.2);p.FLz=.12}
   if(g==='märehdi'){p.hroll=.10*sin(x.t*4.4);p.hyaw=.08*sin(x.t*4.4+1.2);p.head=.08}if(g==='katse'){p.nyaw=.7*sin(x.t*.5);p.neck=-.1}}},
 (on,trunk,leg)=>{const w=0xfbf3e4,b=0x4a2c22,pink=0xf0a8a0,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.44,.64,z)]),h=on('head'),spots=q=>{const c=ink(q,'maasto',[w,b,b],7,(u,v)=>[.35*(1+cos(u*TAU)),v+.22*sin(u*TAU)]);return()=>c};
  hose(k,[[0,1.0,-.76,.02],[0,1.02,-.68,.23,.24],[0,.98,-.40,.30,.32],[0,.94,-.02,.33,.35],[0,.98,.34,.29,.33],[0,1.04,.54,.20,.24],[0,1.06,.62,.02]],18,12,spots(k));
  hose(n,[[0,1.02,.40,.17,.22],[0,1.12,.60,.13,.17],[0,1.20,.78,.10,.12]],12,4,spots(n));
  hose(h,[[0,1.24,.68,.02],[0,1.26,.74,.13,.13],[0,1.22,.86,.115,.12],[0,1.12,1.02,.092,.09],[0,1.06,1.12,.105,.085],[0,1.05,1.17,.02]],13,10,(u,v)=>v>.70?pink:abs(u-.5)>.36&&v>.2?w:b);
  for(const s of[-1,1]){h.put(geo.ball(0),0x6a3038,s*.05,1.08,1.155,.018);h.tube(0xf0e2c0,[[s*.08,1.36,.76],[s*.18,1.42,.76],[s*.21,1.53,.80]],.03,.008,6,6)}eyes(h,.112,1.26,.88,.027);
  for(const [e,s] of[['earL',1],['earR',-1]])hose(on(e),[[s*.11,1.30,.76,.02],[s*.21,1.29,.75,.055,.025],[s*.31,1.25,.75,.006]],7,4,b);
  on('neck').put(geo.cyl(.7,9),lit(0xd9a52c),0,.86,.66,[.075,.13,.075]);on('neck').put(geo.ring(.10,14),0x8a3a2a,0,1.02,.62,[.16,.21,.2],.35);
  on('rear').put(geo.ball(1),pink,0,.66,-.34,[.15,.11,.15]);
  hose(on((x,y)=>['tail','tail2',ramp(.95,.70,y)]),[[0,1.18,-.70,.03],[0,1.02,-.78,.026],[0,.78,-.78,.02],[0,.60,-.77,.018]],6,6,w);on('tail2').put(geo.ball(1),b,0,.55,-.77,[.05,.10,.05]);
  for(const n of LEGS){leg(n,w,w,n[0]==='F'?[.12,.062,.045]:[.16,.068,.046]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.cyl(.78,8),0x3a2a28,s*(f?.19:.20),.042,f?.44:-.47,[.068,.085,.075])}});
herd.bear=()=>quadruped({by:.72,fz:.42,bz:-.42,neck:[0,.84,.42],head:[0,.96,.62],ear:[.12,1.10,.56],tail:[0,.80,-.56],fore:[[.20,.66,.36],[.36,.38],[.07,.36]],hind:[[.20,.64,-.34],[.36,-.24],[.07,-.34]],bends:[1,1],scale:1.25,stride:v=>1.0+.3*v,
  move(p,x){tread(p,x.c,.28,.12,.62,WALK);p.neck=.2;p.roll=.06*S(x.c);p.bend=.08*S(x.c)},
  // Karhu istuu, keinuu omaan tahtiinsa ja heiluttaa tassua.
  idle(p,x){const g=chore(x,6,'keinu','moi','raavi','keinu'),b=x.t*1.05;twitch(p,x);p.pitch=-1.12;p.y=-.16;p.z=-.05;p.neck=.72;p.head=.36;for(const [n,s] of[['BL',1],['BR',-1]]){p[n+'z']=.52;p[n+'x']=s*.12;p[n+'y']=.05;p[n+'p']=-1.1}
   for(const [n,s] of[['FL',1],['FR',-1]]){p[n+'y']=.50;p[n+'z']=-.14;p[n+'x']=s*.06;p[n+'p']=.4}
   p.roll=.10*S(b/2);p.hroll=.16*S(b/2+.1);p.hyaw=.25*sin(x.t*.4);
   if(g==='moi'){p.FRy=1.02;p.FRx=-.22+.12*sin(x.t*7);p.FRz=-.10;p.FRp=-.6;p.hyaw=.1}
   if(g==='raavi'){p.FLy=.72+.05*sin(x.t*12);p.FLx=-.16;p.FLz=-.10;p.head=.55}}},
 (on,trunk,leg)=>{const a=0x6a4630,b=0x4a2f22,m=0xc09468,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.32,.50,z)]),h=on('head');
  hose(k,[[0,.72,-.58,.02],[0,.74,-.50,.25,.26],[0,.72,-.22,.32,.32],[0,.72,.08,.30,.31],[0,.76,.34,.26,.29],[0,.82,.50,.02]],18,11,fur(k,a,b,2,blend(a,m,.45),.34));
  hose(n,[[0,.78,.28,.20,.23],[0,.90,.48,.17,.18],[0,.97,.62,.13,.13]],12,4,fur(n,a,b,4));
  hose(h,[[0,.98,.46,.02],[0,1.0,.54,.16,.155],[0,.99,.64,.165,.15],[0,.93,.76,.085,.08],[0,.91,.86,.062,.056],[0,.91,.885,.01]],14,9,(u,v)=>v>.58?m:a);
  h.put(geo.ball(1),0x1f161a,0,.935,.875,[.034,.026,.022]);eyes(h,.078,1.03,.755,.020);for(const [e,s] of[['earL',1],['earR',-1]]){on(e).put(geo.ball(1),a,s*.125,1.12,.55,[.055,.058,.028]);on(e).put(geo.ball(1),m,s*.123,1.115,.573,[.034,.036,.016])}
  // Karhu kuuntelee metsää kuulokkeista.
  h.put(geo.ring(.09,16,PI),0x2a2438,0,1.0,.60,[.178,.185,.26]);for(const s of[-1,1]){h.put(geo.cyl(1,12),0x2a2438,s*.172,1.0,.60,[.068,.045,.068],0,0,PI/2);h.put(geo.cyl(1,12),uv(0xff5fa8),s*.198,1.0,.60,[.046,.02,.046],0,0,PI/2)}
  on('tail').put(geo.ball(1),a,0,.80,-.58,.07);for(const n of LEGS){leg(n,a,b,n[0]==='F'?[.15,.10,.082]:[.17,.115,.088]);const s=n[1]==='L'?1:-1,z=n[0]==='F'?.36:-.34;on(n+'c').put(geo.ball(1),b,s*.20,.055,z+.045,[.092,.058,.125]);on(n+'c').put(geo.ball(1),m,s*.20,.018,z+.05,[.06,.022,.08]);for(let i=-1;i<2;i++)on(n+'c').beam(0xe8dcc0,[s*.20+i*.045,.045,z+.15],[s*.20+i*.047,.025,z+.175],.012,.3,4)}});
herd.squirrel=winter=>quadruped({by:.15,fz:.11,bz:-.12,neck:[0,.18,.09],head:[0,.225,.13],ear:[.028,.268,.115],tail:[0,.16,-.15],tail2:[0,.34,-.23],fore:[[.034,.125,.075],[.065,.062],[.012,.078]],hind:[[.048,.135,-.07],[.07,-.03],[.014,-.09]],scale:1.75,stride:v=>v>1?.78+.02*v:.4,
  move(p,x){leap(p,x,x.s.stride(x.v),.16,.02);p.tail=1.05+.35*S(x.c+.2);p.tail2=.5+.3*S(x.c);p.earL=p.earR=-.3},
  idle(p,x){const g=chore(x,2.6,'syö','syö','katse','häntä');twitch(p,x);p.tail=.05*sin(x.t*2);
   if(g!=='häntä'){p.pitch=-.9;p.y=.03;p.z=-.015;p.neck=.6;p.head=.35;for(const [n,s] of[['FL',1],['FR',-1]]){p[n+'y']=.148;p[n+'z']=.012;p[n+'x']=-s*.018;p[n+'p']=.5}p.tail=.35}
   if(g==='syö'){p.head=.45+.10*sin(x.t*22);p.neck=.7}if(g==='katse')p.hyaw=1.0*Math.sign(sin(x.t*2.1));if(g==='häntä'){p.tail=.5*sin(x.t*16);p.tail2=.4*sin(x.t*16-1);p.neck=-.2}}},
 (on,trunk,leg)=>{const a=winter?0x9a8a86:0xc8552a,b=winter?0x6f6468:0x8a3518,w=0xfff2e0,k=on(trunk),n=on('neck'),h=on('head');
  hose(k,[[0,.145,-.165,.004],[0,.15,-.14,.052,.055],[0,.155,-.05,.062,.066],[0,.15,.04,.052,.055],[0,.165,.10,.038,.038],[0,.18,.12,.005]],12,9,fur(k,a,b,2,w,.31));hose(n,[[0,.16,.06,.036],[0,.20,.11,.034]],8,2,a);
  hose(h,[[0,.23,.085,.005],[0,.235,.11,.040,.042],[0,.23,.145,.042,.040],[0,.215,.185,.020,.021],[0,.213,.197,.003]],10,7,(u,v)=>abs(u-.5)<.2?w:a);h.put(geo.ball(0),0x2a1a18,0,.217,.196,.007);eyes(h,.036,.24,.155,.0115);
  for(const [e,s] of[['earL',1],['earR',-1]]){on(e).put(geo.cyl(.05,4),a,s*.028,.29,.112,[.016,.055,.010]);for(let i=-1;i<2;i++)on(e).beam(b,[s*.028,.31,.112],[s*.028+i*.010,.352,.108],.004,.2,3)}
  hose(on((x,y)=>['tail','tail2',ramp(.24,.38,y)]),[[0,.155,-.145,.016],[0,.18,-.205,.045],[0,.27,-.245,.066],[0,.37,-.225,.072],[0,.45,-.245,.062],[0,.49,-.31,.038],[0,.485,-.345,.004]],10,11,fur(on((x,y)=>['tail','tail2',ramp(.24,.38,y)]),a,b,3)()&0xffffff);
  for(const n of LEGS){leg(n,a,b,n[0]==='F'?[.020,.012,.010]:[.046,.018,.012]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.ball(1),b,s*(f?.034:.048),.012,f?.09:-.06,[.013,.011,f?.018:.040])}
  on('FLc').put(geo.ball(1),0x8a5a2a,.016,.022,.095,[.022,.028,.022]);on('FLc').put(geo.dome(6),0x5a3a1c,.016,.034,.095,[.024,.016,.024])});
herd.hedgehog=()=>quadruped({by:.12,fz:.10,bz:-.10,neck:[0,.11,.12],head:[0,.105,.15],ear:[.045,.15,.14],tail:[0,.09,-.17],fore:[[.055,.085,.075],[.05,.08],[.012,.078]],hind:[[.06,.085,-.08],[.05,-.075],[.012,-.08]],bends:[1,-1],scale:1.8,stride:v=>.16+.05*v,
  move(p,x){tread(p,x.c,.045,.022,.55,TROT,.3);p.roll=.07*S(x.c);p.head=.1*sin(x.t*8);p.y=.004*C(2*x.c)},
  idle(p,x){if(x.g==='curl'){p.hide=1;p.neck=1.2;p.y=.005;p.roll=.05*sin(x.t*2);p.pitch=.12*sin(x.t*1.3);return}p.neck=.12;p.head=.12*sin(x.t*9)*ramp(.1,.4,sin(x.t*.8+x.k*5));p.nyaw=.5*sin(x.t*.7+x.k*4)}},
 (on,trunk,leg)=>{const s0=0x5a4636,tip=0xd8c29a,f=0xc8a27a,k=on(trunk),h=on('head');
  hose(k,[[0,.10,-.185,.005],[0,.115,-.15,.075,.07],[0,.125,-.04,.115,.105],[0,.12,.07,.095,.09],[0,.11,.14,.05,.05],[0,.105,.16,.005]],14,9,(u,v)=>abs(u-.5)<.16?f:s0);
  for(let i=0;i<130;i++){const v=(i+.5)/130,z=-.165+.30*v,a=(i*2.39996)%(PI*1.36)-PI*.68,w=sqrt(max(0,1-((z+.03)/.17)**2)),x=.112*w*sin(a),y=.122+.10*w*cos(a),l=.055;k.beam(i%3?tip:s0,[x*.9,y-.006,z],[x*1.32,y+l*(.5+.5*cos(a)),z-.03],.0075,.1,3)}
  hose(h,[[0,.112,.105,.05,.05],[0,.108,.155,.042,.040],[0,.095,.20,.018,.018],[0,.093,.222,.004]],10,6,f);h.put(geo.ball(0),0x1f161a,0,.096,.222,.011);eyes(h,.030,.125,.170,.009);for(const [e,s] of[['earL',1],['earR',-1]])on(e).put(geo.ball(1),f,s*.046,.148,.135,[.018,.02,.009]);
  for(const n of LEGS){leg(n,f,f,[.02,.014,.012]);const s=n[1]==='L'?1:-1;on(n+'c').put(geo.ball(0),tone(f,.8),s*(n[0]==='F'?.055:.06),.011,n[0]==='F'?.087:-.07,[.014,.010,.022])}});
herd.dog=()=>quadruped({by:.42,fz:.24,bz:-.24,neck:[0,.50,.20],head:[0,.62,.27],ear:[.07,.70,.24],tail:[0,.48,-.27],tail2:[0,.62,-.30],fore:[[.075,.38,.17],[.20,.19],[.04,.175]],hind:[[.08,.40,-.17],[.21,-.24],[.04,-.185]],bends:[1,-1],scale:1.1,stride:v=>v>4?1.5+.05*v:.55+.2*v,
  move(p,x){tread(p,x.c,min(.2,x.s.stride(x.v)*.25),.07,.5,TROT);p.y=.015*C(2*x.c);p.tails=.5*S(x.c*2);p.neck=-.05+.05*C(2*x.c);p.earL=p.earR=.15*S(2*x.c)},
  idle(p,x){const g=chore(x,4,'istu','haistelu','istu');twitch(p,x);p.tails=.7*sin(x.t*11);if(g==='istu'){p.pitch=-.6;p.y=-.10;p.neck=.42;p.head=.15;p.hyaw=.5*sin(x.t*.8);for(const n of['BL','BR'])p[n+'z']=.10}else{p.neck=1;p.head=.1+.06*sin(x.t*12);p.nyaw=.5*sin(x.t)}}},
 (on,trunk,leg)=>{const a=0x4a4a55,w=0xf4ece0,b=0x2f2f3a,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.13,.23,z)]),h=on('head');
  hose(k,[[0,.42,-.30,.01],[0,.43,-.25,.10,.11],[0,.42,-.05,.11,.12],[0,.42,.12,.115,.13],[0,.46,.25,.07,.08],[0,.48,.27,.01]],14,9,fur(k,a,b,2,w,.30));hose(n,[[0,.42,.12,.10,.12],[0,.52,.21,.09,.10],[0,.61,.26,.07,.08]],12,4,(u,v)=>abs(u-.5)<.25?w:a);
  hose(h,[[0,.63,.17,.01],[0,.645,.21,.085,.08],[0,.635,.29,.085,.075],[0,.60,.37,.042,.04],[0,.59,.43,.03,.03],[0,.59,.45,.005]],12,8,(u,v)=>abs(u-.5)<.27||v>.62?w:a);h.put(geo.ball(1),0x1a1418,0,.602,.445,.018);eyes(h,.046,.655,.352,.016,0x3a6a9a);
  for(const [e,s] of[['earL',1],['earR',-1]])on(e).put(geo.cyl(.03,4),a,s*.066,.745,.225,[.036,.10,.022],0,0,-s*.12);n.put(geo.ring(.12,14),uv(0xff5fa8),0,.545,.225,[.092,.10,.09],-1.0);
  hose(on((x,y)=>['tail','tail2',ramp(.52,.66,y)]),[[0,.47,-.26,.035],[0,.57,-.34,.055],[0,.67,-.30,.06],[0,.70,-.21,.045],[0,.67,-.16,.005]],9,7,(u,v)=>v>.55?w:a);
  for(const n of LEGS){leg(n,(u,v)=>v>.45?w:a,w,n[0]==='F'?[.05,.030,.025]:[.075,.034,.026]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.ball(1),w,s*(f?.075:.08),.028,(f?.175:-.185)+.02,[.032,.027,.044])}});
herd.cat=()=>quadruped({by:.27,fz:.17,bz:-.17,neck:[0,.32,.15],head:[0,.385,.20],ear:[.045,.45,.185],tail:[0,.31,-.20],tail2:[0,.42,-.32],fore:[[.05,.245,.125],[.13,.135],[.028,.125]],hind:[[.055,.255,-.12],[.14,-.165],[.028,-.13]],bends:[1,-1],scale:1.35,stride:v=>.42+.22*v,
  move(p,x){tread(p,x.c,min(.13,x.s.stride(x.v)*.3),.045,.6,WALK);p.bend=.07*S(x.c);p.tail=-.5;p.tail2=-.3+.15*S(x.c);p.neck=.1},
  idle(p,x){const g=chore(x,6,'istu','pesu','istu','venytys');twitch(p,x);p.tails=.9*sin(x.t*.9);p.tail2s=.7*sin(x.t*.9-1);
   if(g!=='venytys'){p.pitch=-.72;p.y=-.055;p.neck=.5;p.head=.24;p.hyaw=.4*sin(x.t*.5);p.tail=.75;for(const n of['BL','BR'])p[n+'z']=.10;for(const n of['FL','FR'])p[n+'z']=-.035}
   if(g==='pesu'){p.FLy=.20+.03*sin(x.t*8);p.FLz=-.02;p.FLx=-.02;p.head=.5+.12*sin(x.t*8);p.hyaw=.35}
   if(g==='venytys'){p.pitch=.36;p.y=-.03;p.neck=-.4;p.rear=-.15;p.tail=-1.1;for(const n of['FL','FR'])p[n+'z']=.13}}},
 (on,trunk,leg)=>{const a=0xe8a050,b=0xb86a28,w=0xfff2dc,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.10,.16,z)]),h=on('head'),st=(u,v)=>abs(u-.5)<.19?w:floor(v*11)%2?b:a;
  hose(k,[[0,.27,-.215,.005],[0,.28,-.18,.066,.07],[0,.272,-.03,.074,.08],[0,.275,.10,.066,.075],[0,.30,.17,.04,.045],[0,.31,.19,.005]],13,11,st);hose(n,[[0,.28,.09,.058,.066],[0,.34,.155,.05,.055],[0,.38,.19,.045]],10,3,(u)=>abs(u-.5)<.25?w:a);
  hose(h,[[0,.395,.135,.005],[0,.40,.16,.066,.060],[0,.395,.215,.070,.060],[0,.38,.255,.035,.03],[0,.375,.268,.004]],12,7,(u,v)=>v>.70?w:floor(u*13)%4===0?b:a);h.put(geo.ball(0),0xe07a80,0,.388,.268,[.010,.007,.007]);
  for(const s of[-1,1]){h.put(geo.ball(1),uv(0x9ae05a),s*.032,.405,.246,[.016,.017,.011]);h.put(geo.ball(0),0x14101a,s*.033,.405,.256,[.0045,.013,.004]);for(let i=-1;i<2;i++)h.beam(0xfff8ee,[s*.02,.38,.262],[s*.095,.38+i*.018,.25],.0022,1,3)}
  for(const [e,s] of[['earL',1],['earR',-1]])on(e).put(geo.cyl(.03,4),a,s*.044,.468,.18,[.026,.058,.016],0,0,-s*.12);
  hose(on((x,y,z)=>['tail','tail2',ramp(-.25,-.34,z)]),[[0,.31,-.19,.022],[0,.35,-.27,.024],[0,.44,-.33,.024],[0,.53,-.33,.022],[0,.57,-.30,.004]],8,9,(u,v)=>floor(v*9)%2?b:a);
  for(const n of LEGS){leg(n,a,w,n[0]==='F'?[.032,.020,.017]:[.050,.024,.018]);const s=n[1]==='L'?1:-1,f=n[0]==='F';on(n+'c').put(geo.ball(1),w,s*(f?.05:.055),.018,(f?.125:-.13)+.014,[.021,.018,.030])}});

// ---- linnut
export const plumage={ // koko, selkä, vatsa, siipi, pää, pyrstön pituus, nokka
 varis:{size:1.25,back:0x8f949e,belly:0xa9adb6,wing:0x24232e,head:0x1f1e28,tail:.17,beak:0x2a2832,long:1.1},
 harakka:{size:1.15,back:0x1f2230,belly:0xfbf8f0,wing:0x2a5a8a,head:0x181a24,tail:.34,beak:0x22212b,patch:0xfbf8f0},
 talitiainen:{size:.86,back:0x7a9a4a,belly:0xffd93a,wing:0x5a7a9a,head:0x1f2330,tail:.13,beak:0x2a2832,cheek:0xffffff,stripe:0x1f2330},
 punatulkku:{size:.95,back:0x7a8a9e,belly:0xf0503f,wing:0x262a38,head:0x1f2330,tail:.13,beak:0x2a2832,patch:0xf4f4f8},
 kyyhky:{size:1.3,back:0xf6f4f8,belly:0xffffff,wing:0xf2f0f6,head:0xffffff,tail:.15,beak:0xf0a0a0,long:1.25},
 lokki:{size:1.35,back:0xb8c4d2,belly:0xffffff,wing:0xc4d0dc,head:0xffffff,tail:.13,beak:0xffb52e,tips:0x24232e,long:1.35},
 korppi:{size:2.0,back:0x22222e,belly:0x2a2a38,wing:0x191922,head:0x22222e,tail:.20,beak:0x16161e,long:1.15,shag:1}
};
const nests=new Map();
function birdModel(name){
 if(nests.has(name))return nests.get(name);const f=plumage[name],w=f.long||1;
 const m=sew({body:[null,0,.155,0],head:['body',0,.215,.075],tail:['body',0,.16,-.10],wingL:['body',.062,.185,.02],tipL:['wingL',.062+.15*w,.185,.0],wingR:['body',-.062,.185,.02],tipR:['wingR',-.062-.15*w,.185,.0],legL:['body',.032,.095,.0],legR:['body',-.032,.095,.0]},on=>{
  const b=on('body'),h=on('head'),t=on('tail'),plumes=(k,c)=>ink(k,'sulka',[c,tone(c,.7),c],3);
  const back=plumes(b,f.back);hose(b,[[0,.15,-.135,.004],[0,.155,-.10,.046,.044],[0,.15,-.02,.083,.082],[0,.16,.055,.074,.080],[0,.195,.095,.046,.05],[0,.215,.10,.005]],14,10,(u,v)=>abs(u-.5)<.27?(f.stripe&&abs(u-.5)<.045?f.stripe:f.belly):back);
  h.put(geo.ball(2),(x,y,z)=>f.cheek&&y<.232&&y>.196&&abs(x)>.026?f.cheek:f.head,0,.225,.095,[.052,.050,.055]);h.put(geo.cyl(.05,5),f.beak,0,.217,.162,[.017,.062,.015],PI/2);eyes(h,.036,.238,.126,.0125,0x16121c);h.put(geo.ball(0),lit(0xffffff),.041,.244,.134,.004);
  if(f.shag)for(let i=0;i<6;i++)h.beam(f.head,[(i-2.5)*.013,.19,.12],[(i-2.5)*.018,.155,.135],.010,.2,4);
  t.sheet(3,3,(u,v)=>[(u-.5)*(.05+.05*v),.158-.02*abs(u-.5)-.012*v,-.10-f.tail*v*(1-.16*abs(u-.5)*2)],(u)=>f.patch&&f.tail<.2&&u>.9?f.patch:f.wing);
  for(const [e,s] of[['L',1],['R',-1]]){
   const a=on('wing'+e),c=on('tip'+e),x0=.055,l=.158*w;a.sheet(3,4,(u,v)=>[s*(x0+l*u),.186+.012*sin(PI*u),.055-.13*v*(1-.05*u)],(u,v)=>f.patch&&v>.25&&v<.6?f.patch:v<.45?blend(f.wing,f.back,.4):f.wing);
   c.sheet(5,3,(u,v)=>[s*(x0+l-.022+(l*1.15+.022)*u),.184+.014*(1-u),lerp(.055-.085*u*u,-.078-.020*u+.022*sin(u*5*PI)**2,v)],u=>f.tips&&u>.6?f.tips:u>.7?tone(f.wing,.75):f.wing);
   const g=on('leg'+e);g.beam(0xd8863a,[s*.032,.10,0],[s*.034,.012,.004],.0068,.9,4);for(let i=-1;i<2;i++)g.beam(0xd8863a,[s*.034,.010,.004],[s*.034+i*.018,.005,.040],.006,.6,3);g.beam(0xd8863a,[s*.034,.010,.004],[s*.034,.005,-.022],.006,.6,3)}
 },.8);
 keep(m.geometry);nests.set(name,m);return m;
}
// f: 0 = siivet kiinni selässä, 1 = levällään; flap: lyönti −1…1.
function plume(rig,{open=0,flap=0,pitch=0,roll=0,head=0,yaw=0,tilt=0,tail=0,leg=0}){
 const {bone}=rig;bone.body.rotation.set(pitch,0,roll);bone.head.rotation.set(head-pitch*.8,yaw,tilt);bone.tail.rotation.set(tail,0,0);bone.legL.rotation.x=bone.legR.rotation.x=leg;
 for(const [e,s] of[['L',1],['R',-1]]){const a=bone['wing'+e],b=bone['tip'+e];a.rotation.set(lerp(.05,0,open),s*lerp(1.32,.05,open),s*lerp(-.42,flap*.95,open),'YXZ');b.rotation.set(0,s*lerp(.16,0,open),s*lerp(-.05,flap*.55-.15,open),'YXZ');b.scale.x=lerp(.62,1,open)}
}
const bird=(name,scale=1)=>{const b=wake(birdModel(name));b.root.scale.setScalar(plumage[name].size*1.55*scale);return b};
// Parvi: jokainen lintu nokkii, hyppii, katselee ja lähtee omaan tahtiinsa.
function flock({id,season,count=4}={}){
 const root=new T.Group(),k=seedOf(id),n=max(3,min(6,count)),kinds=season==='winter'?['punatulkku','talitiainen']:['harakka','talitiainen','varis','lokki','talitiainen'],name=kinds[floor(pick(3,k)*kinds.length)];
 const birds=Array.from({length:n},(_,i)=>{const b=bird(name,.92+.18*pick(i,k)),a=i*2.4+k*6,r=.35+.42*sqrt(i);root.add(b.root);return{b,i,x:r*sin(a),z:r*cos(a),y:0,tx:0,tz:0,face:a*1.7,hop:0,s:pick(i+9,k),t:pick(i+4,k)*9,air:0,wing:0}});
 for(const q of birds){q.tx=q.x;q.tz=q.z}
 let away=false,ft=0,shy=0;
 function step(dt,speed=0,gesture){
  const fly=gesture==='fly';if(fly&&!away){away=true;ft=0}else if(!fly&&away){away=false;shy=0;for(const q of birds){q.y=5+3*q.s;q.x=q.tx-2.5+q.s;q.z=q.tz-7-3*q.s;q.wait=.15*q.i+q.s*.8;q.landing=1}}
  ft+=dt;
  for(const q of birds){
   const {b,s}=q,o=b.root;q.t+=dt;let pose={};
   if(away){ // hyppy, jyrkkä nousu ja kaarto omaan suuntaan
    const u=max(0,ft-.07*q.i-.12*s);if(!u){pose.head=-.3}else{const v=3.4+2.2*s;q.air=min(1,q.air+dt*5);q.x+=(q.i%2?1:-1)*(.35+.8*s)*dt*min(1,u);q.z+=v*min(1,u*1.6)*dt;q.y+=(3.1-min(1.9,u*.55))*dt;q.face=lerp(q.face,(q.i%2?1:-1)*.22,min(1,dt*5));const fl=q.t*(name==='talitiainen'||name==='punatulkku'?11:6.4),gl=u>1.4?ramp(.3,.7,sin(u*2.2+s*9)):0;pose={open:q.air,flap:S(fl)*(1-gl)+.18*gl,pitch:-.5+.35*min(1,u),roll:.25*sin(u*1.7+s*6),leg:-1.1*q.air,tail:.1};q.y+=.10*S(fl+.25)*(1-gl)*dt*6}
    o.visible=ft<6.5;
   }else if(q.landing){
    if((q.wait-=dt)>0){o.visible=false;continue}o.visible=true;const dx=q.tx-q.x,dz=q.tz-q.z,d=hypot(dx,dz),k2=min(1,dt*1.9);q.x+=dx*k2;q.z+=dz*k2;q.y+=(d>.6?(d*.62-q.y):-q.y)*min(1,dt*3);q.face=Math.atan2(dx,dz)*(d>.2?1:0)+(d>.2?0:q.face);const fl=q.t*(d>1.5?6:10);pose={open:1,flap:d>3?.2+.15*S(fl/3):S(fl)*.9,pitch:d>1.5?.12:-.75,leg:d>1.5?-1:.4,tail:.5};
    if(d<.12&&q.y<.04){q.y=0;q.landing=0;q.air=0}
   }else{ // maassa
    q.air=max(0,q.air-dt*4);const slot=floor(q.t/1.5),r=pick(slot,s*7+1),f=fr(q.t/1.5);
    if(slot!==q.slot){q.slot=slot;q.ox=q.x;q.oz=q.z;q.of=q.face;if(r<.34){const a=q.t*2.1+s*9,l=.28+.35*pick(slot,s);let x=q.x+sin(a)*l,z=q.z+cos(a)*l;const h=hypot(x,z);if(h>1.35){x*=.5;z*=.5}q.tx=x;q.tz=z}}
    if(r<.34){const h=min(1,f*1.7),j=floor(h*3)/3,e=fr(h*3),kk=h>=1?1:(j+ease(e)/3);q.x=lerp(q.ox,q.tx,kk);q.z=lerp(q.oz,q.tz,kk);q.y=h<1?.10*sin(PI*e):0;const a=Math.atan2(q.tx-q.ox,q.tz-q.oz);q.face=q.of+Math.atan2(sin(a-q.of),cos(a-q.of))*min(1,f*6);pose={pitch:-.12+.2*q.y,open:h<1?.16*sin(PI*e):0,flap:.6,tail:-.2*sin(PI*e)}}
    else if(r<.72){const pk=ramp(.1,.25,f)*(1-ramp(.75,.9,f));pose={pitch:.72*pk+.10*pk*abs(sin(q.t*13)),head:.25*pk,tail:-.35*pk}}
    else if(r<.93)pose={yaw:1.1*Math.sign(sin(slot*7+s*20))*ramp(0,.08,f)*(1-ramp(.6,.68,f)),tilt:.25*sin(slot),pitch:-.14,tail:.25*max(0,sin(f*TAU*3))};
    else pose={open:.75*sin(PI*f),flap:S(q.t*7),pitch:-.3*sin(PI*f)};
    if(!r)q.y=0;
   }
   o.position.set(q.x,q.y,q.z);o.rotation.y=q.face;plume(b,pose);
  }
 }
 // Pelin parvi vaihtaa suuntaa lähtiessään. Linnut pysyvät silti paikoillaan.
 function turn(a){const d=root.rotation.y-a;if(abs(d)<1e-6)return;const c=cos(d),s=sin(d);for(const q of birds){for(const [i,j] of[['x','z'],['tx','tz'],['ox','oz']]){const x=q[i]||0,z=q[j]||0;q[i]=x*c+z*s;q[j]=z*c-x*s}q.face+=d;q.of=(q.of||0)+d}root.rotation.y=a}
 step(0);return{root,step,turn,feet:0,wild:true,height:.6,dispose(){root.removeFromParent();for(const q of birds)q.b.dispose()}};
}
function raven({id}={}){
 const b=bird('korppi'),k=seedOf(id);let t=k*9,z=0;
 return{root:b.root,feet:0,wild:true,height:.9,dispose:b.dispose,step(dt){t+=dt;const slot=floor(t/2.4),r=pick(slot,k),f=fr(t/2.4),caw=r<.34?max(0,sin(f*TAU*2))*ramp(0,.1,f)*(1-ramp(.8,1,f)):0,flap=r>.8?sin(PI*f):0;plume(b,{pitch:-.22+.45*caw,head:-.35*caw,yaw:r>.34&&r<.8?1.0*(r<.57?1:-1)*ramp(0,.1,f)*(1-ramp(.85,1,f)):0,tilt:.2*sin(slot*3),open:max(.35*caw,.8*flap),flap:S(t*4)*flap+.3*caw,tail:-.2*caw})}};
}
let owlModel;
function owl({id}={}){
 owlModel??=keepModel(sew({body:[null,0,.02,0],head:['body',0,.34,0],lids:['head',0,.445,.105],wingL:['body',.13,.30,0],wingR:['body',-.13,.30,0]},on=>{const a=0x8a6a4a,w=0xe8d8b8,b=on('body'),h=on('head'),c=ink(b,'sulka',[a,0x5a4230,a],4);
  hose(b,[[0,.0,.0,.03],[0,.04,.0,.10],[0,.17,.0,.145,.135],[0,.30,.0,.12],[0,.36,.0,.06]],14,8,(u)=>abs(u-.5)>.30?ink(b,'sulka',[w,a,w],2)&&w:c);
  h.put(geo.ball(2),a,0,.435,0,[.15,.125,.13]);for(const s of[-1,1]){h.put(geo.cyl(1,14),w,s*.060,.445,.112,[.066,.02,.066],PI/2);h.put(geo.ball(1),lit(0xffb52e),s*.058,.447,.122,[.040,.040,.018]);h.put(geo.ball(0),0x14101a,s*.058,.447,.138,[.020,.020,.008]);on('lids').put(geo.dome(9),tone(a,.8),s*.058,.445,.118,[.046,.046,.03]);h.beam(a,[s*.085,.53,.02],[s*.125,.625,.0],.034,.1,5);b.beam(0xd8a03a,[s*.05,.02,.06],[s*.055,.0,.11],.018,.7,4);hose(on('wing'+(s>0?'L':'R')),[[s*.135,.33,0,.02],[s*.155,.22,-.01,.03,.085],[s*.13,.08,-.03,.02,.06],[s*.11,.02,-.05,.004]],8,6,tone(a,.8))}h.put(geo.cyl(.05,5),0x3a2a20,0,.415,.142,[.02,.045,.02],PI*.86)}));
 const b=wake(owlModel),k=seedOf(id);let t=k*20,yaw=0;b.root.scale.setScalar(1.5);
 return{root:b.root,feet:0,wild:true,height:.95,dispose:b.dispose,step(dt){t+=dt;const s=floor(t/2.7);yaw=damp(yaw,[0,1.5,-1.4,.5,2.6,-.6][floor(pick(s,k)*6)],9,dt);b.bone.head.rotation.set(0,yaw,pick(s,k+1)>.6?.42:0);b.bone.body.rotation.z=.03*sin(t*1.1);const q=fr(t/3.4);b.bone.lids.scale.y=.25+1.75*(q>.95?1:0);b.bone.lids.position.y=.105}};
}
const keepModel=m=>{keep(m.geometry);return m};

// ---- pyörä ja pyöräilijä. Mitat vastaavat liikettä moves.js: ride.
let bikeParts;
function bike({make}={}){
 if(!bikeParts){
  const f=clay(),w=clay(),c=clay(),frame=0x2fb8a8,dark=0x2a2438,chrome=0xd8dee6;
  // Runko: matala mummopyörä, lokasuojat, kori ja viiri.
  f.tube(frame,[[0,.92,.44],[0,.60,.46],[0,.36,.24],[0,.34,.08]],.026,.026,7,10);f.beam(frame,[0,.34,.10],[0,.67,-.18],.022,1,7);f.beam(chrome,[0,.64,-.17],[0,.69,-.19],.016,1,6);
  for(const s of[-1,1]){f.beam(frame,[s*.035,.34,.08],[s*.045,.31,-.44],.012,1,5);f.beam(frame,[s*.02,.60,-.13],[s*.045,.31,-.44],.011,1,5);f.beam(chrome,[s*.045,.60,.47],[s*.045,.31,.57],.014,1,5);f.tube(chrome,[[0,.97,.43],[s*.12,1.03,.47],[s*.25,1.06,.36],[s*.26,1.05,.28]],.012,.012,5,8);f.beam(uv(0xff5fa8),[s*.252,1.06,.38],[s*.262,1.05,.26],.021,1,6)}
  f.beam(chrome,[0,.90,.44],[0,.98,.43],.015,1,6);f.put(geo.ball(2),0x5a3a2a,0,.695,-.20,[.10,.035,.13]);
  for(const [z,a,b] of[[-.44,-.5,2.3],[.57,-.35,1.7]])f.sheet(9,2,(u,v)=>{const q=lerp(a,b,u);return[(v-.5)*.075,.31+.335*sin(q),z-.335*cos(q)*(z>0?-1:1)*(z>0?-1:1)]},uv(0xff7ad1));
  f.box(chrome,0,.70,-.47,.15,.012,.28);f.box(0x8a5a30,0,.80,-.47,.24,.18,.27);f.box(0x1d1a28,0,.83,-.33,.20,.12,.012);for(const s of[-1,1])f.put(geo.cyl(1,10),uv(s>0?0x7dff6a:0xffb347),s*.05,.83,-.322,[.036,.012,.036],PI/2);
  f.put(geo.cyl(1.15,12),(x,y,z)=>floor(y*40)%2?0xc98a4a:0xa86a34,0,.86,.62,[.12,.17,.10]);for(let i=0;i<5;i++)f.put(geo.ball(1),i%2?0xe8a02e:0xfff0d0,.055*sin(i*2.4),.955,.62+.05*cos(i*2.4),[.045,.03,.045]);
  f.put(geo.ball(1),lit(0xfff4c0),0,.72,.56,[.036,.036,.03]);f.put(geo.ball(0),lit(0xff4a4a),0,.60,-.80,.022);f.beam(chrome,[-.05,.70,-.60],[-.05,1.72,-.66],.007,.6,4);f.sheet(4,2,(u,v)=>[-.05+.02*sin(u*5),1.70-.17*v*(1-u*.9)-.05*u,-.66-.30*u],uv(0xffe14a));
  w.put(geo.ring(.085,24),dark,0,0,0,[.29,.29,.36],0,PI/2);w.put(geo.ring(.03,20),chrome,0,0,0,[.262,.262,.3],0,PI/2);for(let i=0;i<9;i++){const a=i*TAU/9;w.beam(chrome,[0,0,0],[0,.26*cos(a),.26*sin(a)],.004,1,3)}w.put(geo.ball(0),uv(0xffb347),0,.17,0,[.012,.03,.02]);w.put(geo.ball(1),chrome,0,0,0,.03);
  c.put(geo.cyl(1,14),chrome,.04,0,0,[.065,.012,.065],0,0,PI/2);for(const s of[1,-1]){c.beam(chrome,[s*.055,0,0],[s*.065,s*.155,0],.013,1,5)}
  bikeParts=[f,w,c].map(k=>{const g=keep(k.geometry());return g});
 }
 const root=new T.Group(),tilt=new T.Group(),mesh=(g,x,y,z)=>{const o=new T.Mesh(g,mats.p);o.castShadow=true;o.position.set(x,y,z);tilt.add(o);return o};root.add(tilt);
 mesh(bikeParts[0],0,0,0);const rear=mesh(bikeParts[1],0,.31,-.44),front=mesh(bikeParts[1],0,.31,.57),crank=mesh(bikeParts[2],0,.34,.10);
 const rider=make?make():folk({seed:77,body:'normi',scale:1,skin:0xe0a878,nose:'peruna',rosy:.4,eyes:{sleepy:.3},hair:{type:'long',color:0xd9541e,length:.36},beard:{type:'viikset',color:0xd9541e},top:{type:'tee',pattern:'silmä',colors:[0x4fc3ff,0xffd84a,0xfff4d8]},legs:{type:'shortsi',color:0x6a3a8a},shoes:{type:'villasukka',color:0xf0e8d8},hat:{type:'cap',color:0xff7ad1,second:0xffe14a},gear:[['scarf',0xffe14a,0xff5fa8]]}),z=rider.root.scale.x;
 rider.root.scale.setScalar(1);tilt.add(rider.root);root.scale.setScalar(z);let t=0;
 return{root,feet:0,wild:true,height:rider.height,dispose(){rider.dispose();root.removeFromParent()},step(dt,speed=0){t+=dt;const v=speed/z;rider.step(dt,speed,'ride');rear.rotation.x+=v*dt/.31;front.rotation.x=rear.rotation.x+.6;crank.rotation.x=rider.cycle*TAU;tilt.rotation.z=.035*sin(rider.cycle*TAU)}};
}

// Matkojen eläimet (Goa, vuoret, aavikko). c = [turkki, varjo] vaihtaa värin; tapa 'eat' pitää pään maassa.
const nibble=(p,x)=>{p.neck=.95;p.head=.35+.10*sin(x.t*11);p.hyaw=.12*sin(x.t*3)};
herd.goat=(_,c=[0xf0ead8,0xb8ae98],big=0)=>quadruped({by:.62,fz:.30,bz:-.30,neck:[0,.74,.28],head:[0,.98,.42],ear:[.07,1.02,.40],tail:[0,.76,-.42],fore:[[.10,.52,.25],[.29,.27],[.045,.255]],hind:[[.11,.54,-.27],[.31,-.35],[.045,-.29]],bends:[1,-1],scale:big?1.75:1.12,stride:v=>v>3?1.3+.08*v:.62+.28*v,
  move(p,x){if(x.v>3)gallop(p,x,.20,.13);else{tread(p,x.c,.17,.09,.60,WALK);p.neck=.08+.10*C(2*x.c);p.tails=.4*S(x.c*2)}p.tail=-.5},
  idle(p,x){const g=x.g==='eat'?'laidun':x.g==='daze'?'pyörä':chore(x,5,'laidun','katse','laidun','märehdi');twitch(p,x);p.tail=-.4+.3*sin(x.t*9)*ramp(.4,.9,sin(x.t*.9+x.k*5));
   if(g==='laidun')nibble(p,x);if(g==='pyörä'){p.hroll=.5*sin(x.t*8);p.nyaw=.4*cos(x.t*8);p.roll=.06*sin(x.t*6);p.neck=.2}
   if(g==='katse'){p.nyaw=.7*sin(x.t*.6);p.neck=-.12;p.hroll=.22*sin(x.t*.7)}if(g==='märehdi'){p.hroll=.09*sin(x.t*7);p.head=.10}}},
 (on,trunk,leg)=>{const [a,b]=c,horn=0x8a7a60,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.24,.36,z)]),h=on('head');
  hose(k,[[0,.66,-.44,.02],[0,.67,-.39,.13,.14],[0,.64,-.22,.165,.18],[0,.61,.0,.175,.195],[0,.64,.20,.15,.18],[0,.69,.32,.10,.13],[0,.70,.37,.02]],16,11,fur(k,a,b,5,b,.34));
  hose(n,[[0,.64,.22,.095,.13],[0,.78,.33,.075,.10],[0,.96,.41,.06,.07]],11,5,fur(n,a,b,6));
  hose(h,[[0,1.00,.34,.01],[0,1.01,.38,.066,.070],[0,.99,.46,.060,.064],[0,.93,.56,.044,.046],[0,.90,.61,.040,.036],[0,.89,.635,.008]],12,9,fur(h,a,b,7,b,.36));
  for(const s of[-1,1]){h.put(geo.ball(0),0x3a2a2c,s*.018,.915,.632,.010);
   h.tube((x,y,z)=>floor((y*9+z*7)*(big?2.2:3))%2?horn:tone(horn,.72),big?[[s*.045,1.06,.37],[s*.10,1.24,.30],[s*.22,1.30,.16],[s*.33,1.20,.08],[s*.38,1.08,.13]]:[[s*.035,1.06,.38],[s*.055,1.18,.33],[s*.075,1.23,.22],[s*.085,1.21,.14]],big?.042:.026,.007,7,12)}
  h.tube(b,[[0,.875,.55],[0,.79,.54],[0,.71,.50]],.034,.004,6,5);eyes(h,.062,1.015,.47,.017,0xd8a830);for(const s of[-1,1])h.box(0x14101a,s*.079,1.015,.475,.006,.006,.018);
  for(const [e,s] of[['earL',1],['earR',-1]])hose(on(e),[[s*.05,1.03,.40,.014],[s*.12,1.01,.39,.034,.014],[s*.19,.95,.39,.004]],7,4,b);
  on('neck').put(geo.ring(.12,12),0xc0392b,0,.80,.34,[.088,.112,.10],.65);on('neck').put(geo.cyl(.65,8),lit(0xe8b03a),0,.69,.42,[.040,.075,.040]);
  hose(on('tail'),[[0,.74,-.41,.030],[0,.79,-.47,.030],[0,.86,-.48,.006]],7,4,a);
  for(const q of LEGS){leg(q,a,b,q[0]==='F'?[.058,.032,.024]:[.085,.036,.025]);const s=q[1]==='L'?1:-1,f=q[0]==='F';on(q+'c').put(geo.cyl(.8,7),0x2e2624,s*(f?.10:.11),.024,f?.262:-.283,[.034,.050,.040])}});
herd.sheep=(_,c=[0xf4ecdc,0x3a3034])=>quadruped({by:.52,fz:.26,bz:-.26,neck:[0,.66,.26],head:[0,.80,.36],ear:[.07,.83,.34],tail:[0,.62,-.38],fore:[[.10,.42,.20],[.24,.215],[.04,.205]],hind:[[.11,.42,-.20],[.25,-.25],[.04,-.215]],bends:[1,-1],scale:1.12,stride:v=>v>3?1.1+.08*v:.5+.28*v,
  move(p,x){if(x.v>3)gallop(p,x,.17,.10);else{tread(p,x.c,.14,.07,.62,WALK);p.neck=.10+.08*C(2*x.c)}},
  idle(p,x){const g=x.g==='eat'?'laidun':chore(x,6,'laidun','märehdi','katse','laidun');twitch(p,x);if(g==='laidun')nibble(p,x);if(g==='märehdi'){p.hroll=.10*sin(x.t*7);p.head=.1}if(g==='katse')p.nyaw=.6*sin(x.t*.6)}},
 (on,trunk,leg)=>{const [a,d]=c,k=on(trunk),n=on('neck'),h=on('head');
  for(let i=0;i<46;i++){const v=(i+.5)/46,z=-.36+.70*v,A=i*2.4,w=.20*sqrt(max(.05,1-((z+.01)/.44)**2));k.put(geo.ball(1),tone(a,.88+.16*pick(i,3)),w*sin(A),.57+w*.95*cos(A),z,.085+.03*pick(i,5))}k.put(geo.ball(2),tone(a,.9),0,.57,0,[.19,.19,.36]);
  hose(n,[[0,.62,.24,.09],[0,.74,.32,.07],[0,.80,.36,.05]],10,3,a);
  hose(h,[[0,.84,.29,.01],[0,.84,.33,.068,.07],[0,.82,.41,.058,.060],[0,.76,.51,.040,.040],[0,.745,.545,.006]],11,8,d);for(let i=0;i<5;i++)h.put(geo.ball(1),a,(i-2)*.026,.895,.325+.01*(i%2),.036);eyes(h,.058,.835,.41,.017);
  for(const [e,s] of[['earL',1],['earR',-1]])hose(on(e),[[s*.05,.84,.335,.012],[s*.12,.825,.33,.030,.014],[s*.17,.79,.33,.004]],7,4,d);
  on('tail').put(geo.ball(1),a,0,.58,-.40,[.05,.075,.05]);
  for(const q of LEGS){leg(q,d,d,q[0]==='F'?[.045,.028,.022]:[.055,.030,.023]);const s=q[1]==='L'?1:-1,f=q[0]==='F';on(q+'c').put(geo.cyl(.8,7),0x201a1c,s*(f?.10:.11),.020,f?.212:-.208,[.030,.042,.036])}});
herd.camel=(_,c=[0xd0a468,0xa87a44])=>quadruped({by:1.42,fz:.48,bz:-.48,neck:[0,1.46,.52],head:[0,2.12,1.00],ear:[.07,2.20,.96],tail:[0,1.45,-.72],tail2:[0,1.12,-.80],fore:[[.17,1.18,.40],[.62,.42],[.08,.40]],hind:[[.18,1.20,-.44],[.64,-.54],[.08,-.46]],bends:[1,-1],scale:1.05,stride:v=>1.4+.35*v,
  move(p,x){tread(p,x.c,.40,.14,.62,{FL:.25,BL:0,FR:.75,BR:.5});p.neck=.07*C(2*x.c);p.roll=.03*S(x.c);p.tails=.3*S(x.c)},
  idle(p,x){const g=chore(x,7,'märehdi','katse','märehdi','ylväs');twitch(p,x);p.tails=.5*sin(x.t*2)*ramp(.3,.8,sin(x.t*.7));if(g==='märehdi'){p.hroll=.10*sin(x.t*4);p.hyaw=.10*sin(x.t*4+1)}if(g==='katse'){p.nyaw=.6*sin(x.t*.4);p.neck=.12}if(g==='ylväs'){p.neck=-.1;p.head=-.16}}},
 (on,trunk,leg)=>{const [a,b]=c,k=on(trunk),n=on((x,y,z)=>['front','neck',ramp(.44,.62,z)]),h=on('head');
  hose(k,[[0,1.44,-.76,.02],[0,1.45,-.68,.20,.22],[0,1.42,-.40,.28,.30],[0,1.38,0,.31,.34],[0,1.40,.36,.26,.31],[0,1.42,.56,.17,.22],[0,1.42,.64,.02]],18,12,fur(k,a,b,8,b,.36));
  k.put(geo.ball(2),(x,y)=>y>1.95?b:a,0,1.74,-.05,[.21,.34,.34]);
  hose(n,[[0,1.40,.46,.15,.22],[0,1.36,.70,.115,.15],[0,1.55,.90,.095,.11],[0,1.88,.94,.080,.09],[0,2.12,.98,.070,.075]],12,9,fur(n,a,b,9));for(let i=0;i<7;i++)n.put(geo.ball(0),b,0,1.27+.10*i,.80+.04*min(i,3),[.05,.07,.045]);
  hose(h,[[0,2.17,.90,.01],[0,2.18,.95,.085,.088],[0,2.15,1.06,.082,.080],[0,2.06,1.20,.066,.062],[0,2.01,1.28,.070,.056],[0,2.00,1.32,.01]],12,9,fur(h,a,b,10));eyes(h,.080,2.18,1.05,.022);for(const s of[-1,1]){h.box(b,s*.088,2.213,1.05,.02,.016,.06);h.put(geo.ball(0),0x4a3024,s*.026,2.045,1.315,.012)}
  for(const [e,s] of[['earL',1],['earR',-1]])hose(on(e),[[s*.055,2.22,.94,.016],[s*.085,2.30,.93,.026,.014],[s*.10,2.35,.93,.004]],7,4,b);
  hose(on((x,y)=>['tail','tail2',ramp(1.30,1.08,y)]),[[0,1.45,-.72,.028],[0,1.25,-.80,.022],[0,1.0,-.80,.018]],6,5,a);on('tail2').put(geo.ball(1),b,0,.96,-.80,[.04,.09,.04]);
  // Satulaloimi, tupsut ja riimu
  const cloth=(u,v)=>{const e=min(v,1-v);return e<.14?0xffc24a:floor(u*9)%2?0xd9536f:0x3f8a9a};k.sheet(12,8,(u,v)=>{const A=(v-.5)*2.5;return[.335*sin(A),1.40+.37*cos(A)*(abs(A)>1?.9:1),-.34+u*.56]},cloth);for(const s of[-1,1])for(let i=0;i<6;i++)k.put(geo.ball(0),i%2?uv(0xff5fa8):0xffc24a,s*.33,1.42,-.30+i*.10,[.028,.06,.028]);
  h.put(geo.ring(.14,12),0xc0392b,0,2.08,1.17,[.080,.076,.08]);n.put(geo.ring(.14,12),0xc0392b,0,1.62,.90,[.115,.13,.12],1.1);n.put(geo.cyl(.7,8),lit(0xe8b03a),0,1.50,1.03,[.045,.08,.045]);
  for(const q of LEGS){leg(q,a,b,q[0]==='F'?[.115,.060,.042]:[.150,.062,.042]);const s=q[1]==='L'?1:-1,f=q[0]==='F';on(q+'c').put(geo.ball(1),b,s*(f?.17:.18),.035,f?.42:-.45,[.075,.042,.10])}});
const made=new Map(),beast=name=>({id,season,c,big}={})=>{const w=season==='winter',key=name+(w?'_w':'')+(c?c.join():'')+(big?'_iso':'');if(!made.has(key))made.set(key,herd[name](w,c,big));return prowl(made.get(key),{id})};
// Yksi lentävä lintu: step(dt, liito 0…1). Paikan antaa näkymä.
const flier=name=>({scale=1}={})=>{const b=bird(name,scale);let t=0;return{root:b.root,dispose:b.dispose,height:.45*scale,step(dt,glide=0){t+=dt;plume(b,{open:1,flap:S(t*(name==='kyyhky'?4.6:2.2))*(1-glide)+.16*glide,pitch:-.12,leg:-1.1,tail:.1})}}};
export const critters={dove:flier('kyyhky'),gull:flier('lokki'),eagle:flier('korppi'),...Object.fromEntries(Object.keys(herd).map(n=>[n,beast(n)])),birds:flock,raven,owl,bike};
// Hahmopajan rivi.
export const parade=()=>[...Object.keys(herd).map(n=>critters[n]({id:n})),critters.hare({id:'h2',season:'winter'}),...Object.keys(plumage).map((n,i)=>{const b=bird(n);let t=i;return{root:b.root,dispose:b.dispose,feet:0,step(dt,v){t+=dt;b.root.position.y=v?.9:0;plume(b,v?{open:1,flap:S(t*4),leg:-1}:{pitch:.6*max(0,sin(t*2)),yaw:sin(t)})}}}),owl({id:'o'}),bike()];
