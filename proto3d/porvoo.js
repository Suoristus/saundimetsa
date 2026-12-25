// Porvoo 3D:nä (K84): vanhankaupungin puutalot, rantamakasiinit ja maamerkit. Pohjat ja ovet: js/porvooulu.js. Kamera katsoo kaakosta, joten vain etelä- ja itäseinä koristellaan.
import {geo,sculpt,seeded} from './astra-kit.js';
import {tone,pick,lerp,turn,pane,words,window3,door,arch,awning,balcony,slope,gable,hip,chimney,dormer,flatRoof,specks,house,shop,mural} from './stadi-talot.js';
import {make,blocks,cross,smoke,crowdFlag} from './stadi-merkit.js';
import {bush,sapling,parked} from './hki-talot.js';
const PI=Math.PI,{sin,cos,floor}=Math;
const A=fn=>seed=>{const r=seeded(seed*157+61);return sculpt(s=>{s.label=fn(s,r,seed%3)||5})};
const W0=0xfaf4e6,RED=0xa8402f,TILE=[0xb8553c,0x9c4a3a,0x6a5a5c],face=(s,ry,out,fn)=>turn(s,ry?out:0,0,ry?0:out,ry,fn);

// ---- puutalon perusosat: lautavuoraus, nurkkalaudat, kivijalka ja katto
export const boards=(k,c,W,D,y0,y1,step=.24)=>{const h=y1-y0,y=(y0+y1)/2;for(let x=-W+.12;x<W;x+=step)k.put(geo.quad,tone(c,.84),x,y,D+.006,[.028,h,1]);for(let z=-D+.12;z<D;z+=step)k.put(geo.quad,tone(c,.84),W+.006,y,z,[.028,h,1],0,PI/2)};
export function wood(s,r,{W,D,t,base=.32,wall,trim=W0,roof,h=1.5,ridge='x',over=.26,stone=0x9a949c,south,east,top='gable'}){const k=s.p,y=base+t;
 k.box(stone,0,base/2,0,W*2+.1,base,D*2+.1);k.box(wall,0,base+t/2,0,W*2,t,D*2);boards(k,wall,W,D,base,y);
 for(const [x,z] of[[-W,D],[W,D],[W,-D]])k.box(trim,x,base+t/2,z,.16,t,.16);k.box(trim,0,base+.05,D+.02,W*2,.12,.05);k.box(trim,W+.02,base+.05,0,.05,.12,D*2);k.box(trim,0,y-.06,D+.03,W*2+.1,.14,.08);k.box(trim,W+.03,y-.06,0,.08,.14,D*2+.1);
 if(south)face(s,0,D,()=>south(W));if(east)face(s,PI/2,W,()=>east(D));
 if(top==='gable'){gable(s,roof,y,W,D,h,{wall:tone(wall,.96),over,ridge});return y+h}
 if(top==='hip'){hip(s,roof,y,W,D,h,Math.min(W,D)*.8,{over,n:16});return y+h}
 return mansard(s,roof,y,W,D,h,tone(wall,.96))}
// Taitekatto: jyrkkä alalape ja loiva ylälape
export function mansard(s,c,y,W,D,h,wall){const k=s.p,w=W+.16,d=D+.2,a=h*.62,b=D*.62;for(const e of[1,-1]){slope(k,[-w,y-.06,d*e],[w,y-.06,d*e],[w,y+a,b*e],[-w,y+a,b*e],c,e>0?18:1);slope(k,[-w,y+a,b*e],[w,y+a,b*e],[w,y+h,0],[-w,y+h,0],tone(c,1.08),e>0?18:1);k.box(tone(c,.75),0,y+a,b*e,w*2,.07,.07)}
 for(const x of[-W,W-.02])k.plate([-D,0,D,0,b,a,0,h-.02,-b,a],.02,wall,x,y,0,1,0,PI/2);k.box(tone(c,.7),0,y+h+.02,0,w*2,.08,.12);k.box(tone(c,.65),0,y-.08,d,w*2,.08,.08);return y+h}
const win=(s,r,x,y,o={})=>window3(s,r,x,y,.5,.76,{bars:2,head:1,trim:W0,...o});
const shutters=(s,x,y,c)=>{for(const e of[-1,1])s.p.box(c,x+e*.4,y,.03,.2,.84,.04)};
// Kyltti raudan varassa seinästä ulos
const sign=(s,x,y,c,fn)=>{const k=s.p;k.beam(0x2a2a34,[x,y+.36,.02],[x,y+.36,.7],.018,1,4);k.box(c,x,y,.44,.05,.5,.46);turn(s,x+.03,y,.44,PI/2,fn)};

export const porvooTalot={
 // Pitkä yksikerroksinen puutalo kadun suuntaan
 po_talo:A((s,r,v)=>{const wall=[0xe2b04e,0xe6a090,0xb04a38][v],H=wood(s,r,{W:3.4,D:2.05,t:2.0,wall,roof:TILE[v],h:1.75,
  south(){for(const x of[-2.75,-1.75,.75,1.7,2.65]){win(s,r,x,1.5,{box:r()<.45});if(v===1)shutters(s,x,1.5,0x4f7a6a)}door(s,r,-.5,0,{w:.74,h:1.34,step:3,wood:[0x3f6a5a,0x7a3a34,0x2f4a5a][v],trim:W0});s.p.plate([-.62,0,.62,0,0,.34],.2,W0,-.5,2.06,.0);s.lamp(-.5,1.9,.5,0xffc878,.4,4.5)},
  east(){for(const z of[-1,.85])win(s,r,z,1.5);window3(s,r,0,2.95,.44,.56,{bars:2,trim:W0})}});
  chimney(s,-1.3,H-.75,-.2,1.05,0xb06048);chimney(s,1.5,H-.75,-.2,.95,0xb06048);if(v!==1)dormer(s,r,.6,H-1.15,1.05,TILE[v],wall);bush(s.p,r,3.0,0,2.4,.26);return H}),
 // Pääty kadulle päin, ullakon luukku ja vintti
 po_paaty:A((s,r,v)=>{const wall=[0xa8c0c4,0xf0e2c0,0xc87a4a][v],H=wood(s,r,{W:2.05,D:2.85,t:2.7,wall,roof:TILE[(v+1)%3],h:1.9,ridge:'z',
  south(){for(const x of[-1.3,1.3])win(s,r,x,1.42,{box:r()<.6});door(s,r,0,0,{w:.76,h:1.4,step:3,wood:[0x7a3a34,0x3f6a5a,0x3a3a44][v],trim:W0});for(const x of[-1.25,0,1.25])window3(s,r,x,2.62,.44,.56,{bars:2,trim:W0});window3(s,r,0,3.75,.5,.66,{bars:2,trim:W0,head:1});for(const e of[-1,1])s.p.beam(W0,[e*2.2,2.95,.24],[0,4.92,.24],.05,1,4)},
  east(){for(const z of[-1.9,-.6,.7,1.9]){win(s,r,z,1.42);window3(s,r,z,2.62,.44,.5,{bars:2,trim:W0})}}});
  chimney(s,.2,H-.6,-1.0,.95,0xa85a48);return H}),
 // Kauppatalo taitekatolla
 po_kauppa:A((s,r,v)=>{const wall=[0xd88a78,0xe8c878,0x9cb48c][v],text=['KIRJAT','VILLA','LELUT'][v],roof=[0x5a4a4c,0xa84c38,0x5a4a4c][v],H=wood(s,r,{W:3.2,D:2.25,t:2.1,wall,roof,h:2.1,top:'mansard',
  south(){shop(s,r,-1.75,2.0,{text,color:0xffe08a,stripes:[[0x3f6a5a,W0],[0xb8453a,W0],[0x4a5a8a,W0]][v],y:1.12});door(s,r,.15,0,{w:.76,h:1.38,step:2,wood:0x5a3a2a,trim:W0});for(const x of[1.3,2.4])win(s,r,x,1.5,{box:1});
   sign(s,.95,2.35,0x2a2434,()=>{const c=[0xffe08a,0xff8ab8,0x8ae0ff][v];v===1?s.p.put(geo.ball(1),c,0,0,0,[.16,.16,.04]):s.p.box(c,0,0,.0,.26,.2,.04);s.p.box(0xfff6e0,0,-.02,.02,.03,.2,.03)});s.lamp(-1.7,2.0,.7,0xffc070,.55,6)},
  east(){for(const z of[-1.2,0,1.2])win(s,r,z,1.5);for(const z of[-.6,.6])window3(s,r,z,3.0,.44,.6,{bars:2,trim:W0})}});
  for(const x of[-1.7,0,1.7])dormer(s,r,x,2.95,2.0,roof,wall);chimney(s,-.9,H-.35,-.3,.85,0xb06048);chimney(s,1.4,H-.35,-.3,.85,0xb06048);
  for(let i=0;i<3;i++){s.p.box(0x8a5a34,-2.6+i*.55,.3,2.75,.46,.3,.34);for(let q=0;q<5;q++)s.p.put(geo.ball(0),[0xff7a8a,0xffd84a,0xffffff,0x5fa048][(q+i)%4],-2.75+i*.55+(q%3)*.14,.5,2.7+(q%2)*.14,.085)}return H}),
 // Kaksikerroksinen puutalo, yläkerran leikatut koristeet
 po_kaksi:A((s,r,v)=>{const wall=[0xf0dca0,0xb8523e,0xa8b8c8][v],H=wood(s,r,{W:2.7,D:2.3,t:3.7,wall,roof:[0x6a5a5c,0x5a4a4c,0xa84c38][v],h:1.35,
  south(){for(const x of[-2.0,-1.0,1.0,2.0]){win(s,r,x,1.45);win(s,r,x,3.1,{box:r()<.4})}win(s,r,0,3.1);door(s,r,0,0,{w:.86,h:1.45,step:3,wood:0x4a3a34,trim:W0});s.p.box(W0,0,2.24,.03,5.4,.12,.06);s.p.box([0x5a4a4c,0x5a4a4c,0xa84c38][v],0,2.05,.38,1.4,.07,.8,.2);for(const e of[-.6,.6])s.p.beam(W0,[e,1.6,.02],[e,2.0,.62],.03,1,4)},
  east(){for(const z of[-1.4,0,1.4]){win(s,r,z,1.45);win(s,r,z,3.1)}s.p.box(W0,0,2.24,.03,4.6,.12,.06);window3(s,r,0,4.5,.44,.5,{bars:2,trim:W0})}});
  chimney(s,-1.1,H-.55,-.2,.95,0xb06048);chimney(s,1.0,H-.55,-.2,.95,0xb06048);return H}),
 // Pieni punamullattu aitta tai vaja
 po_aitta:A((s,r,v)=>{const wall=[RED,0x8f3a30,0xb8785a][v],H=wood(s,r,{W:1.65,D:1.25,t:1.65,base:.2,wall,trim:v===2?W0:0xe8dcc8,roof:[0x5a4a4c,TILE[0],0x6a7064][v],h:1.15,
  south(){s.p.box(0x5a3a30,-.4,.95,.03,.95,1.4,.06);for(const e of[-1,1])s.p.beam(0x3a2a2a,[-.4+e*.42,.35,.07],[-.4-e*.42,1.55,.07],.025,1,4);window3(s,r,.95,1.15,.4,.44,{bars:2,trim:W0});for(let i=0;i<8;i++)s.p.put(geo.cyl(1,7),tone(0xc89a64,.8+.35*r()),.7+(i%4)*.2,.12+floor(i/4)*.19,.28,[.095,.5,.095],PI/2)},
  east(){window3(s,r,0,1.15,.4,.44,{bars:2,trim:W0});s.p.box(0x5a3a30,0,2.1,.03,.4,.5,.04)}});return H}),
 // Empire-talo: matala aumakatto, pilasterit ja ikkunoiden päätykolmiot
 po_empire:A((s,r,v)=>{const wall=[0xecd08a,0xd8b0a0,0xc4d0c0][v],roof=[0x6a7478,0x8a4a3c,0x5f6a78][v],H=wood(s,r,{W:4.95,D:2.5,t:2.7,base:.5,wall,roof,h:1.15,top:'hip',over:.24,
  south(W){for(let i=0;i<8;i++){const x=-W+.7+i*(W*2-1.4)/7;if(i===2)continue;win(s,r,x,1.98,{});s.p.plate([-.42,0,.42,0,0,.2],.08,W0,x,2.52,.03)}for(let i=0;i<=8;i++)s.p.box(W0,lerp(-W+.1,W-.1,i/8),1.85,.03,.13,2.6,.06);door(s,r,-W+.7+2*(W*2-1.4)/7,0,{w:.8,h:1.5,step:5,wood:[0x5a3a2a,0x3f5a4a,0x4a3a5a][v],trim:W0,canopy:roof});s.p.box(W0,0,2.96,.04,W*2+.1,.2,.09)},
  east(){for(const z of[-1.7,-.55,.6,1.75]){win(s,r,z,1.98);s.p.plate([-.42,0,.42,0,0,.2],.08,W0,z,2.52,.03)}}});
  for(const x of[-2.6,.4,2.8])chimney(s,x,H-.45,-.3,.85,0xb87058);if(v!==1)dormer(s,r,.9,H-.95,1.7,roof,wall);for(const x of[-4.2,1.2,3.8])bush(s.p,r,x,0,2.85,.3);return H}),
 // Länsirannan uudet päätytalot: aittojen muoto, isot ikkunat
 po_ranta:A((s,r,v)=>{const wall=[0xa8402f,0x3f4450,0xd89a48][v],k=s.p,W=2.45,D=2.9,t=4.1,trim=[0xf4ece0,0xd89a5a,0x3a3a44][v];k.box(0x8f8a94,0,.12,0,W*2+.1,.24,D*2+.1);k.box(wall,0,.2+t/2,0,W*2,t,D*2);boards(k,wall,W,D,.2,.2+t,.2);
  face(s,0,D,()=>{door(s,r,-1.35,0,{w:.8,h:1.5,step:1,wood:trim,trim:0x2f3440,canopy:trim});for(const [x,y,w,h] of[[.9,1.15,1.9,1.35],[-1.35,2.95,1.1,1.1],[.9,2.95,1.9,1.1]]){k.box(trim,x,y,.02,w+.12,h+.12,.05);for(const e of[-1,1])pane(s,r,x+e*w/4,y,.05,w/2-.05,h)}});
  face(s,PI/2,W,()=>{for(const z of[-1.75,0,1.75]){k.box(trim,z,1.15,.02,1.2,1.4,.05);pane(s,r,z,1.15,.05,1.08,1.28);k.box(trim,z,2.95,.02,1.2,1.2,.05);pane(s,r,z,2.95,.05,1.08,1.08)}balcony(s,r,0,2.3,.02,4.6,.8,{rail:0x4a5060,floor:0xc8b090});k.plate([-1.1,0,1.1,0,0,.95],.03,0x2f3440,0,.2+t+.25,.02);pane(s,r,0,.2+t+.62,.06,.7,.5)});
  gable(s,[0x4a4650,0x34363f,0x5a4a44][v],.2+t,W,D,2.1,{wall,over:.12});k.box(0x3a3a44,-.8,.2+t+1.7,-.6,.4,1.2,.4);k.box(0x2a3a5a,-.4,.2+t+1.18,1.3,2.2,.04,1.2,.62);bush(k,r,2.0,0,3.2,.28);return .2+t+2.1})
};

// ---- rantamakasiini: hirsirunko paalujen varassa, jokijulkisivu itään
const makasiini=(n,red,roof=0x5a4a4c)=>make(300+n,(s,r)=>{const k=s.p,W=3.6,D=2.02,t=n%3===0?3.3:2.9,b=.3;
 k.box(0x9a9298,-1.0,b/2,0,W*1.45,b,D*2+.06);for(const z of[-D+.2,0,D-.2])for(const x of[1.9,W-.15]){k.beam(0x5a4034,[x,-2.2,z],[x,b,z],.12,.95,6)}k.box(0x5a4034,W*.72,b-.06,0,2.2,.14,D*2);
 k.box(red,0,b+t/2,0,W*2,t,D*2);boards(k,red,W,D,b,b+t,.19);for(const [x,z] of[[W,D],[W,-D],[-W,D]])k.box(tone(red,.78),x,b+t/2,z,.12,t,.12);
 const luukku=(x,y,w,h)=>{k.box(tone(red,.7),x,y,.03,w+.1,h+.1,.05);k.box(tone(red,1.16),x,y,.06,w,h,.04);for(const e of[-1,1])k.box(0x2a2428,x-e*w*.2,y+e*h*.3,.09,w*.55,.05,.02);k.box(0x2a2428,x,y,.085,.03,h,.02)};
 face(s,PI/2,W,()=>{luukku(0,1.2,1.05,1.45);for(const e of[-1,1])window3(s,r,e*1.35,1.35,.42,.46,{bars:2,trim:W0});if(t>3)for(const e of[-1.2,1.2])window3(s,r,e,2.75,.36,.4,{bars:2,trim:W0});luukku(0,b+t+.32,.62,.8);k.beam(0x3a3034,[0,b+t+1.05,0],[0,b+t+1.05,.75],.05,.8,5);k.beam(0xc8b080,[0,b+t+1.0,.68],[0,b+t+.35,.68],.012,1,3)});
 face(s,0,D,()=>{if(n%2){luukku(-1.4,1.15,1.0,1.4);window3(s,r,.6,1.35,.42,.46,{bars:2,trim:W0});window3(s,r,2.2,1.35,.42,.46,{bars:2,trim:W0})}else{door(s,r,-1.6,0,{w:.76,h:1.34,step:1,wood:0x3f5a4a,trim:W0});for(const x of[-.2,1.1,2.4])window3(s,r,x,1.4,.42,.5,{bars:2,trim:W0,box:r()<.4})}});
 gable(s,roof,b+t,W,D,1.55,{wall:tone(red,.94),over:.24});k.box(0x7a7a4a,-1.2,b+t+.9,1.2,.7,.05,.34,.65);if(n%3===1)chimney(s,-1.4,b+t+1.0,-.3,.8,0xa85a48);return b+t+1.5});

export const porvooMerkit={
 // Tuomiokirkko: harmaakiviseinät, jyrkkä paanukatto ja tiilipääty valkoisine koristeineen
 po_kirkko:make(201,(s,r)=>{const k=s.p,W=7.9,D=3.5,t=3.3,h=6.3,st=0xb4aca8,br=0xb0573e,roof=0x3f3a42,wt=0xf8f2e6;
  k.box(tone(st,.8),0,.18,0,W*2+.4,.36,D*2+.4);k.box(st,0,t/2,0,W*2,t,D*2);face(s,0,D,()=>{for(let i=0;i<150;i++)k.put(geo.ball(0),tone([0xb4aca8,0xa8a0a4,0xc4b8ac][i%3],.8+.36*r()),(r()-.5)*W*2,.4+r()*(t-.5),-.02,[.26+.14*r(),.18+.08*r(),.07],0,0,r())});face(s,PI/2,W,()=>{for(let i=0;i<80;i++)k.put(geo.ball(0),tone([0xb4aca8,0xa8a0a4,0xc4b8ac][i%3],.8+.36*r()),(r()-.5)*D*2,.4+r()*(t-.5),-.02,[.26+.14*r(),.18+.08*r(),.07],0,0,r())});
  // katto: paanut riveittäin
  for(let i=0;i<9;i++){const a=i/9,b=(i+1)/9,q=u=>[lerp(D+.4,0,u),lerp(t-.35,t+h,u)];const [z0,y0]=q(a),[z1,y1]=q(b);slope(k,[-W-.3,y0,z0+.05],[W+.3,y0,z0+.05],[W+.3,y1,z1],[-W-.3,y1,z1],tone(roof,i%2?.92:1.12),34)}slope(k,[-W-.3,t-.35,-D-.4],[W+.3,t-.35,-D-.4],[W+.3,t+h,0],[-W-.3,t+h,0],roof,1);k.box(tone(roof,.7),0,t+h+.03,0,W*2+.7,.14,.2);
  // itäpääty: punatiiltä, valkoiset ristit ja kaarisyvennykset
  k.plate([-D,0,D,0,0,h-.1],.2,br,W-.12,t,0,1,0,PI/2);k.plate([-D,0,D,0,0,h-.1],.2,tone(br,.9),-W-.02,t,0,1,0,PI/2);
  face(s,PI/2,W+.09,()=>{for(let i=0;i<60;i++){const y=r()*h*.92,w=(D-.3)*(1-y/h);k.put(geo.quad,tone(br,.8+.36*r()),(r()-.5)*2*w,t+y,.006,[.3,.1,1])}
   for(const e of[-1,1])k.beam(wt,[e*(D-.05),t+.05,.02],[0,t+h-.15,.02],.07,1,4);for(const [y,n] of[[.55,5],[1.75,4],[2.95,3]])for(let i=0;i<n;i++){const x=(i-(n-1)/2)*1.02;k.box(wt,x,t+y,.02,.13,.86,.05);k.box(wt,x,t+y+.12,.02,.52,.13,.05)}k.put(geo.ring(.2,20),wt,0,t+4.15,.02,[.46,.46,.3]);k.put(geo.disc(18),tone(br,.7),0,t+4.15,.012,[.4,.4,1]);k.box(wt,0,t+4.15,.03,.1,.66,.04);k.box(wt,0,t+4.15,.03,.66,.1,.04);k.box(wt,0,t+.02,.03,D*2,.12,.08);
   arch(s,r,0,.7,.0,1.0,2.2,{trim:wt,kind:1});for(const e of[-2.1,2.1])arch(s,r,e,.9,.0,.62,1.7,{trim:wt,kind:1})});
  face(s,0,D,()=>{for(const x of[-6.4,-3.9,2.6,4.6,6.6]){arch(s,r,x,.85,.03,.72,2.0,{trim:wt,kind:1})}});
  // eteläinen asehuone
  const X=-.6,Z=4.55;k.box(st,X,1.35,Z-.45,3.1,2.7,1.9);turn(s,X,0,Z+.5,0,()=>{for(let i=0;i<26;i++)k.put(geo.ball(0),tone(0xb4aca8,.8+.36*r()),(r()-.5)*3,.3+r()*2.2,-.02,[.24,.17,.06],0,0,r());k.plate([-1.6,0,1.6,0,0,2.5],.16,br,0,2.6,-.12);for(const e of[-1,1])k.beam(wt,[e*1.55,2.66,.07],[0,5.0,.07],.06,1,4);for(const x of[-.62,0,.62]){k.box(wt,x,3.15,.07,.1,.62,.04);k.box(wt,x,3.25,.07,.36,.1,.04)}k.box(wt,0,4.1,.07,.1,.5,.04);k.box(wt,0,4.18,.07,.32,.1,.04);arch(s,r,0,.05,.02,1.15,1.9,{trim:wt,dark:0x5a3a2a});for(const e of[-.28,.28])k.box(0x7a4a30,e,.85,.1,.5,1.6,.04)});
  for(const e of[-1,1])slope(k,[X+e*1.8,2.35,Z+.62],[X,5.25,Z+.62],[X,5.25,Z-3.2],[X+e*1.8,2.35,Z-3.2],e>0?roof:tone(roof,1.15),6);
  k.beam(0xffd070,[W+.1,t+h,0],[W+.1,t+h+1.1,0],.04,.5,5);cross(k,W+.1,t+h+.7,0,.9);cross(k,-W-.1,t+h+.05,0,.9);s.lamp(X,2.1,Z+1.2,0xffd890,.6,8);s.lamp(W+1,2.4,0,0xffd890,.5,7);return t+h+.3}),
 // Kellotapuli: kivinen alaosa, punainen kellokerros ja musta huippu
 po_tapuli:make(202,(s,r)=>{const k=s.p,st=0xb4aca8,R=2.0;k.box(st,0,1.7,0,R*2,3.4,R*2);for(const [ry,a] of[[0,R],[PI/2,R]])face(s,ry,a,()=>{for(let i=0;i<46;i++)k.put(geo.ball(0),tone([st,0xa8a0a4,0xc4b8ac][i%3],.8+.36*r()),(r()-.5)*3.8,.2+r()*3,-.02,[.26,.18,.07],0,0,r());arch(s,r,0,.05,.02,.9,1.6,{trim:W0,dark:0x4a3228});k.box(W0,0,2.6,.03,.4,.6,.05);k.box(0x2a2230,0,2.6,.06,.28,.46,.03)});
  k.box(0x4a3a3a,0,3.45,0,4.4,.16,4.4);k.box(0x9c3f30,0,4.6,0,3.3,2.2,3.3);boards(k,0x9c3f30,1.65,1.65,3.5,5.7,.22);for(const [ry,a] of[[0,1.65],[PI/2,1.65]])face(s,ry,a,()=>{for(const e of[-.72,.72])arch(s,r,e,3.75,.02,.8,1.5,{trim:W0,dark:0x2a1f26})});
  slope(k,[-2.2,3.5,2.2],[2.2,3.5,2.2],[1.65,3.95,1.65],[-1.65,3.95,1.65],0x3f3a42,8);slope(k,[2.2,3.5,2.2],[2.2,3.5,-2.2],[1.65,3.95,-1.65],[1.65,3.95,1.65],0x3a353d,8);
  k.put(geo.cyl(.36,4),0x3f3a42,0,6.35,0,[2.75,1.3,2.75],0,PI/4);k.put(geo.cyl(.03,4),0x37323a,0,8.5,0,[1.0,3.1,1.0],0,PI/4);k.put(geo.ball(1),0xffd070,0,10.1,0,.17);cross(k,0,10.15,0,.8);
  const b=s.move(.72,5.05,1.72,q=>{q.p.put(geo.cyl(.55,12),0xd8a84a,0,-.32,0,[.26,.42,.26]);q.p.put(geo.ball(0),0xa87a34,0,-.58,0,.08)});s.tick(t=>{b.rotation.z=.5*sin(t*2.3)*Math.max(0,sin(t*.21))});return 10}),
 // Vanha raatihuone: punertava rappaus, taitekatto ja kellotorni
 po_raatihuone:make(203,(s,r)=>{const k=s.p,W=4.0,D=2.4,wall=0xd87a62,t=house(s,{r,H:W,D,wall,trim:W0,plinth:0x9a949c,floors:2,fh:1.6,base:.55,win:[.5,.9],bays:[7,4],heads:2,quoins:1,bands:1,winOpt:{bars:2},skip:(f,i,n)=>!f&&!n&&i===3,face(side){if(!side){door(s,r,0,0,{w:.95,h:1.5,step:4,wood:0x3f5a4a,trim:W0});k.plate([-.8,0,.8,0,0,.42],.2,W0,0,2.0,0);k.box(0x2a2434,0,2.32,.12,1.9,.36,.06);words(s,'MUSEO',0xffe08a,0,2.32,.17,.045)}}});
  mansard(s,0x4a4248,t,W,D,2.0,wall);for(const x of[-2.5,2.5]){dormer(s,r,x,t+.55,2.15,0x4a4248,wall);chimney(s,x*.7,t+1.7,-.4,.8,0xb06048)}
  k.box(wall,0,t+2.3,0,1.7,1.5,1.7);for(const [x,z] of[[-.85,.85],[.85,.85],[.85,-.85]])k.box(W0,x,t+2.3,z,.16,1.5,.16);k.box(W0,0,t+3.08,0,2.0,.16,2.0);
  for(const ry of[0,PI/2])face(s,ry,.86,()=>{s.g.put(geo.disc(24),0xfff4d8,0,t+2.42,.03,[.52,.52,1]);k.put(geo.ring(.09,22),0x3a3038,0,t+2.42,.03,[.54,.54,.4]);for(let i=0;i<12;i++)s.g.box(0x3a2a30,sin(i*PI/6)*.43,t+2.42+cos(i*PI/6)*.43,.05,.04,.08,.01,0,0,-i*PI/6);for(const [L,w,a] of[[.26,.06,.72],[.4,.04,.1]]){const h=s.move(0,t+2.42,.06,q=>q.g.box(0x2a2030,0,L/2,0,w,L,.012));s.tick(T=>{h.rotation.z=-(T/(a>.5?7200:600)+a)*PI*2})}});
  k.put(geo.cyl(.55,8),0x4a4248,0,t+3.4,0,[1.15,.55,1.15],0,PI/8);for(let i=0;i<8;i++)k.box(W0,sin(i*PI/4+.39)*.48,t+4.0,cos(i*PI/4+.39)*.48,.09,.8,.09);k.put(geo.cyl(.05,8),0x4a4248,0,t+4.9,0,[.72,1.0,.72],0,PI/8);k.beam(0xffd070,[0,t+5.3,0],[0,t+6.2,0],.03,.4,4);const f=s.move(0,t+5.95,0,q=>q.p.plate([0,0,.5,.1,.36,.0,.5,-.1],.02,0xffd070,0,0,0));s.tick(T=>{f.rotation.y=.8*sin(T*.4)});s.lamp(0,1.9,1.0,0xffd890,.5,6);return t+4.6}),
 mak1:makasiini(1,RED),mak2:makasiini(2,0x9c3a2e),mak3:makasiini(3,0xb04a34,0x6a4a40),mak4:makasiini(4,0xa03c30),mak5:makasiini(5,0xac4432),mak6:makasiini(6,0x98382c,0x6a4a40),mak7:makasiini(7,0xa8402f),mak8:makasiini(8,0xb04a36),
 // Puutalokahvila: vaaleanpunainen talo, terassi ja valonauha
 po_kahvila:make(205,(s,r)=>{const k=s.p,wall=0xf0b0a4,roof=0x5a4a4c,H=wood(s,r,{W:3.05,D:2.15,t:2.2,wall,roof,h:2.0,top:'mansard',
  south(){shop(s,r,1.35,2.3,{stripes:[0xd85a6a,W0],y:1.15});door(s,r,-.4,0,{w:.8,h:1.42,step:2,wood:0x3f7a6a,trim:W0});for(const x of[-2.45,-1.45])win(s,r,x,1.55,{box:1});k.box(0x3a2a34,1.35,2.45,.12,2.6,.46,.1);words(s,'KAHVILA',0xffe08a,1.35,2.45,.18,.05)},
  east(){for(const z of[-1.1,.2,1.4])win(s,r,z,1.55,{box:1});window3(s,r,0,3.2,.5,.66,{bars:2,trim:W0})}});for(const x of[-1.9,-.2])dormer(s,r,x,3.05,1.9,roof,wall);chimney(s,1.2,H-.3,-.3,.95,0xb06048);smoke(s,1.2,H+.75,-.3);
  for(let i=0;i<6;i++)k.box(tone(0xb8844f,.86+.24*r()),.55+i*.42,.09,3.05,.4,.12,1.7);for(const x of[1.05,2.4]){k.put(geo.cyl(1,12),W0,x,.78,3.1,[.36,.05,.36]);k.beam(0x3a3440,[x,.1,3.1],[x,.78,3.1],.04,1,5);for(const e of[-.5,.5]){k.put(geo.cyl(1,8),0xd85a6a,x+e,.46,3.1,[.17,.05,.17]);k.beam(0x3a3440,[x+e,.1,3.1],[x+e,.46,3.1],.03,1,4)}k.put(geo.cyl(.8,8),0xffffff,x-.1,.86,3.1,[.07,.1,.07]);k.put(geo.ball(0),0xc8843a,x+.14,.85,3.16,[.1,.06,.1])}
  for(const x of[.35,3.0])k.beam(0x5a4636,[x,0,3.85],[x,2.2,3.85],.04,1,5);for(let i=0;i<11;i++)s.g.put(geo.ball(0),[0xffe08a,0xffb0c8,0xfff0c0][i%3],.35+i*.265,2.15-.28*sin(i*PI/10),3.85,.05);s.lamp(1.6,1.9,3.2,0xffc890,.7,7);return H}),
 // Suukkopuoti: ikkunassa vaahtosuukkojen torni
 po_suukko:make(206,(s,r)=>{const k=s.p,wall=0xf6d48a,roof=0xa84c38,H=wood(s,r,{W:2.45,D:1.95,t:2.1,wall,roof,h:1.6,
  south(){shop(s,r,-1.15,1.9,{stripes:[0x7a3a4a,0xffd8e0],y:1.12});door(s,r,.45,0,{w:.76,h:1.36,step:2,wood:0x7a3a4a,trim:W0});win(s,r,1.6,1.5,{box:1});k.box(0x7a3a4a,-1.1,2.36,.12,2.1,.42,.1);words(s,'SUUKOT',0xffe8f0,-1.1,2.36,.18,.05)},east(){for(const z of[-.9,.9])win(s,r,z,1.5);window3(s,r,0,2.95,.42,.5,{bars:2,trim:W0})}});chimney(s,-.9,H-.6,-.2,.9,0xb06048);
  for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)k.put(geo.dome(8),[0x4a2a24,0x5a3228][i%2],1.55+(i-(3-j)/2)*.3,.14+j*.27,2.55,[.15,.27,.15]);const m=s.move(1.55,1.75,2.5,q=>{q.p.put(geo.dome(14),0x4a2a24,0,-.1,0,[.36,.62,.36]);q.p.put(geo.cyl(1,14),0xd8a870,0,-.14,0,[.38,.09,.38]);for(let i=0;i<4;i++)q.p.put(geo.ball(0),0xffe8f0,.2*cos(i*1.6),.2,.2*sin(i*1.6),.05)});k.beam(0x3a3440,[1.55,.1,2.5],[1.55,1.6,2.5],.04,.9,5);s.tick(t=>{m.rotation.y=t*.8});s.lamp(-.8,1.8,2.7,0xffc8b0,.5,5.5);return H}),
 // Runoilijan koti: keltainen empire-talo, puutarha ja lipputanko
 po_runoilija:make(207,(s,r)=>{const k=s.p,wall=0xf2cc5a,roof=0x6a7478,W=5.0,D=2.4,top=wood(s,r,{W,D,t:2.5,base:.55,wall,roof,h:1.3,top:'hip',
  south(){for(let i=0;i<8;i++){const x=-4.2+i*1.2;if(i===3||i===4)continue;win(s,r,x,1.9);shutters(s,x,1.9,0x4f7a5a);s.p.plate([-.42,0,.42,0,0,.2],.08,W0,x,2.42,.03)}door(s,r,0,.72,{w:.86,h:1.5,step:5,wood:0x3f6a4a,trim:W0});k.box(W0,0,2.5,.5,2.7,.2,1.3);k.plate([-1.4,0,1.4,0,0,.75],1.2,W0,0,2.58,-.05);for(const x of[-1.15,1.15]){k.put(geo.cyl(.9,10),W0,x,1.5,1.05,[.12,2.0,.12]);k.box(0xc8c0c0,x,.28,1.05,.34,.5,.34)}k.box(wall,0,1.5,.35,2.2,2.0,.7)},
  east(){for(const z of[-1.6,-.5,.6,1.7]){win(s,r,z,1.9);shutters(s,z,1.9,0x4f7a5a)}}});for(const x of[-2.4,2.2])chimney(s,x,top-.5,-.3,.9,0xb87058);
  // ruusut, sulkakynäpatsas ja runoilijan leivos
  for(let i=0;i<9;i++){const x=-4.6+i*1.15;if(Math.abs(x)<1.5)continue;bush(k,r,x,0,2.95,.3,0x5f8f48);for(let q=0;q<4;q++)k.put(geo.ball(0),[0xff6a8a,0xffe0e8,0xd83a5a][q%3],x+(r()-.5)*.5,.36+.2*r(),3.1+.15*r(),.07)}
  k.box(0xb8b0b4,3.0,.3,3.6,.7,.6,.7);k.put(geo.cyl(.85,14),0xc88a4a,3.0,.8,3.6,[.26,.42,.26]);k.put(geo.ring(.2,14),0xffffff,3.0,1.03,3.6,[.17,.17,.17],PI/2);k.put(geo.ball(0),0xd8304a,3.0,1.05,3.6,[.12,.06,.12]);k.sheet(8,3,(u,q)=>[3.3+u*.35+(q-.5)*.24*sin(u*PI),1.0+u*1.3,3.6],0xfaf8f0);crowdFlag(s,-4.8,0,3.7,4.2);s.lamp(0,2.1,3.8,0xffd890,.5,6);return top}),
 // Taidetehdas: tiilihalli, sahakatto, korkea piippu ja traktoriveistos
 po_taide:make(208,(s,r)=>{const k=s.p,wall=0xb25a42,W=7.3,D=3.6,t=4.2;k.box(wall,0,t/2,0,W*2,t,D*2);k.box(0x7a7078,0,.25,0,W*2+.1,.5,D*2+.1);face(s,0,D,()=>{specks(s,r,W,.6,t,wall,90);for(let i=0;i<=8;i++)k.box(tone(wall,.86),-W+.1+i*(W*2-.2)/8,t/2,.05,.26,t,.14);for(const x of[-6.3,-4.5,2.0,3.8]){arch(s,r,x,.75,.03,1.15,2.7,{trim:0xd8b8a0,kind:1});k.box(0x3a3440,x,1.8,.15,.05,2.1,.03);k.box(0x3a3440,x,1.9,.15,1.15,.05,.03)}});
  face(s,PI/2,W,()=>{specks(s,r,D,.6,t,wall,40);for(const z of[-2.2,0,2.2])arch(s,r,z,.75,.03,1.1,2.7,{trim:0xd8b8a0,kind:1})});k.box(tone(wall,1.15),0,t,0,W*2+.24,.22,D*2+.24);
  for(let i=0;i<5;i++){const x=-W+(i+.5)*W*2/5,a=W/5;slope(k,[x-a,t+.1,D],[x-a,t+.1,-D],[x+a,t+1.45,-D],[x+a,t+1.45,D],0x5a5f6c,8);k.plate([-a,0,a,0,a,1.36],.06,wall,x,t+.1,D-.06);turn(s,x+a+.02,0,0,PI/2,()=>{for(let j=0;j<8;j++)pane(s,r,-D+.45+j*.88,t+.78,.01,.8,1.12,1)})}
  // sisäänkäynti lasista, seinämaalaus ja kyltti
  turn(s,-1.6,0,D,0,()=>{k.box(0x2f3a4a,0,1.6,.4,2.5,3.2,.9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)pane(s,r,-.78+i*.78,.62+j*.98,.87,.7,.88,1);door(s,r,0,.85,{w:.9,h:1.5,step:1,wood:0x2a5a5a,trim:0xffd84a});k.box(0xffd84a,0,3.3,.5,2.8,.22,1.2);k.box(0x2a2434,0,3.75,.55,3.0,.62,.14);words(s,'TAIDE',[0xff8ab8,0xffd84a,0x8affd0][1],0,3.75,.65,.085)});turn(s,.4,0,D+.06,0,()=>mural(s,r,-.0,2.3,1.05));
  k.put(geo.cyl(.62,14),tone(wall,.95),5.4,7.2,-1.6,[.82,9.6,.82]);for(const y of[4.6,7.4,11.2])k.put(geo.cyl(1,14),0xe8d4b8,5.4,y,-1.6,[.82-.06*(y-4)/2,.2,.82-.06*(y-4)/2]);smoke(s,5.4,12,-1.6,0xffd0e8,5);
  // traktori sienten päällä
  turn(s,4.6,0,D+1.0,0,()=>{for(const e of[-.6,.6]){k.put(geo.cyl(.8,8),0xf4ecd8,e,.3,0,[.13,.6,.13]);s.u.put(geo.dome(10),0xff5f8a,e,.55,0,[.34,.24,.34])}k.box(0xe04a3a,.2,1.15,0,1.1,.42,.5);k.box(0xe04a3a,-.45,1.35,0,.5,.8,.55);for(const e of[-.32,.32]){k.put(geo.cyl(1,14),0x2a2a34,-.5,1.05,e,[.42,.16,.42],PI/2);k.put(geo.cyl(1,12),0xffd84a,-.5,1.05,e*1.06,[.2,.16,.2],PI/2);k.put(geo.cyl(1,12),0x2a2a34,.6,.92,e,[.24,.12,.24],PI/2)}k.beam(0x3a3440,[.45,1.3,0],[.45,1.85,0],.04,1,5)});
  s.lamp(-1.6,2.6,D+1.6,0xffc8a0,.8,8);return t+2}),
 // Vanha asema: museorata, katos ja lyhdyt
 po_asema:make(209,(s,r)=>{const k=s.p,wall=0xe8c46a,roof=0x7a4a40,H=wood(s,r,{W:4.6,D:1.9,t:2.4,wall,roof,h:1.7,south(){for(const x of[-3.6,-2.4,1.0,2.4,3.6])win(s,r,x,1.6);door(s,r,-1,0,{w:.86,h:1.45,step:1,wood:0x7a4034,trim:W0});door(s,r,-.0,0,{w:.7,h:1.4,step:1,wood:0x7a4034,trim:W0})},east(){for(const z of[-1,.9])win(s,r,z,1.6);window3(s,r,0,3.15,.5,.66,{bars:2,trim:W0,head:1})}});
  turn(s,1.7,0,.4,0,()=>{k.plate([-1.3,0,1.3,0,0,1.6],.12,wall,0,2.65,1.5);slope(k,[-1.55,2.45,1.75],[0,4.4,1.75],[0,4.4,-.8],[-1.55,2.45,-.8],roof,6);slope(k,[1.55,2.45,1.75],[0,4.4,1.75],[0,4.4,-.8],[1.55,2.45,-.8],tone(roof,.9),6);window3(s,r,0,3.2,.56,.7,{z:1.62,bars:2,trim:W0})});
  slope(k,[-4.7,2.45,3.1],[4.7,2.45,3.1],[4.7,2.8,1.9],[-4.7,2.8,1.9],tone(roof,1.1),18);for(let i=0;i<6;i++){const x=-4.5+i*1.8;k.beam(W0,[x,.05,3.0],[x,2.45,3.0],.05,1,5);for(const e of[-1,1])k.beam(W0,[x,2.05,3.0],[x+e*.34,2.42,3.0],.03,1,4)}for(let i=0;i<30;i++)k.plate([-.15,0,.15,0,0,-.18],.02,W0,-4.55+i*.314,2.44,3.1);k.box(0xc8bcb4,0,.08,2.6,9.6,.16,1.4);
  k.box(W0,-3.2,2.12,3.06,2.2,.38,.06);words(s,'PORVOO',0x3a3440,-3.2,2.12,3.1,.045);k.box(0xb87844,2.8,.52,2.4,1.5,.07,.42);for(const e of[-.6,.6])k.box(0x3a4452,2.8+e,.3,2.4,.06,.4,.36);const c=s.move(.9,1.95,3.0,q=>{q.p.put(geo.cyl(1,16),0x3a3440,0,0,0,[.26,.12,.26],PI/2);q.g.put(geo.disc(16),0xfff4d8,0,0,.07,[.21,.21,1])});for(const x of[-2.2,2.4])chimney(s,x,H-.6,-.3,.9,0xb06048);s.lamp(-1,2.1,2.8,0xffd890,.6,7);return H}),
 // Jokilaiva: höyrylaiva keula etelään
 po_laiva:make(210,(s,r)=>{const b=s.move(0,-1.0,0,q=>turn(q,0,0,0,-PI/2,()=>{const k=q.p,L=6.3,B=1.55,hull=(y0,y1,c,o=0)=>{for(const e of[-1,1])k.sheet(26,2,(u,v)=>{const x=lerp(-L+.3*(1-v),L-.9*(1-v),u),a=Math.pow(Math.abs(u*2-1),u>.5?2.6:4.5);return[x,lerp(y0,y1,v)+.28*Math.pow(Math.abs(u*2-1),3)*v,e*(B+o)*(1-a)*(.82+.18*v)]},c)};
   hull(-.5,.12,0x9a3a30);hull(.1,.85,0xf8f4ea,.02);hull(.78,.92,0x2f5a4a,.05);k.sheet(24,1,(u,v)=>{const x=lerp(-L,L,u),a=Math.pow(Math.abs(u*2-1),u>.5?2.6:4.5);return[x,.72,(v-.5)*2*B*(1-a)]},0xc89a62);
   k.box(0xf8f4ea,-.7,1.4,0,8.0,1.3,2.2);k.box(0x8a5a34,-.7,.86,0,8.04,.16,2.24);k.box(0xf0e8d8,-.6,2.1,0,8.8,.1,2.7);k.box(0xf8f4ea,1.7,2.65,0,1.9,1.05,1.7);k.box(0x8a5a34,1.7,3.24,0,2.3,.1,2.1);for(const e of[-1,1])turn(q,0,0,e*1.11,e>0?0:PI,()=>{for(let i=0;i<9;i++)pane(q,r,-4.2+i*.86+(e<0?1.4:0),1.5,.01,.6,.62,1)});for(const e of[-1,1])turn(q,1.7,0,e*.86,e>0?0:PI,()=>{for(const x of[-.6,0,.6])pane(q,r,x,2.75,.01,.5,.52,1)});turn(q,2.66,0,0,PI/2,()=>{for(const x of[-.5,0,.5])pane(q,r,x,2.75,.01,.44,.52,1)});
   for(const e of[-1,1]){for(let i=0;i<12;i++)k.beam(0xf8f4ea,[-4.8+i*.8,2.15,e*1.25],[-4.8+i*.8,2.6,e*1.25],.02,1,4);k.beam(0x8a5a34,[-4.9,2.62,e*1.25],[.6,2.62,e*1.25],.03,1,4)}
   k.put(geo.cyl(.88,14),0x24222e,-.7,3.4,0,[.42,2.6,.42]);k.put(geo.cyl(1,14),0xe8b03a,-.7,3.9,0,[.42,.34,.42]);k.put(geo.cyl(1,14),0x24222e,-.7,4.68,0,[.44,.1,.44]);k.beam(0xc8a060,[4.4,.8,0],[4.4,4.6,0],.06,.6,5);k.beam(0xc8a060,[-4.8,.8,0],[-4.8,3.8,0],.05,.6,5);
   for(let i=0;i<17;i++){const u=i/16;q.g.put(geo.ball(0),[0xffe08a,0xffb0c8,0x9ae0ff][i%3],lerp(4.4,-4.8,u),lerp(4.5,3.7,u)-.7*sin(u*PI)*(u<.52?.5:1),.0,.06)}for(let i=0;i<4;i++){q.c.sheet(8,2,(u,v)=>[-4.6+i*1.0+u*.9,2.95-.1*Math.abs(v-.5),(v-.5)*2.4],i%2?0xfff4e0:0xd84a3a)}for(const e of[-1,1])for(let i=0;i<3;i++)k.put(geo.ring(.24,14),i%2?0xff6a2a:0xffffff,3.3-i*3,1.1,e*1.6*(i?1:.86),[.2,.2,.2]);
   for(const z of[-1,1])k.beam(0xc8b080,[4.6,.8,z*.5],[4.2,.75,z*1.0],.03,1,4)}));
  s.tick(t=>{b.position.y=-1.0+.03*sin(t*.9);b.rotation.z=.012*sin(t*.7)});const k=s.p;k.beam(0xc8b080,[-.9,-.1,4],[-3.2,.5,5.4],.025,1,4);k.beam(0xc8b080,[-.9,-.1,-4],[-3.2,.5,-5.4],.025,1,4);k.box(0xb8895a,-2.0,.05,0,1.6,.08,.9,0,0,.12);smoke(s,0,3.9,-.7,0xe8e4ec,6);s.lamp(1.6,1.6,1,0xffd090,.7,8);return 4.4}),
 // Näsinmäen näköalapaikka: kivimuuri, kaukoputki ja penkki
 po_nasi:make(211,(s,r)=>{const k=s.p;k.put(geo.cyl(1,18),0xb8b0b0,0,.1,0,[1.7,.2,1.45]);for(let i=0;i<13;i++){const a=PI*.62+i*PI*1.25/12;k.box(tone(0xa8a0a4,.84+.3*r()),cos(a)*1.55,.5,-sin(a)*1.3,.4,.6,.34,0,a)}k.beam(0x4a5a6a,[.5,.2,-.2],[.5,1.15,-.2],.07,.9,7);k.inside(.5,1.3,-.2,-2.3,()=>{k.put(geo.cyl(.8,10),0xd8a84a,0,.05,0,[.12,.8,.12],PI/2-.2);k.put(geo.cyl(1,10),0x3a3440,0,-.03,-.4,[.13,.08,.13],PI/2-.2)});k.box(0xb87844,-.6,.52,.1,1.3,.07,.4);for(const e of[-.5,.5])k.box(0x3a4452,-.6+e,.32,.1,.06,.36,.34);s.u.put(geo.dome(9),0xff5f8a,-1.35,.92,-.5,[.16,.12,.16]);s.p.put(geo.cyl(.8,7),0xfff0d8,-1.35,.86,-.5,[.05,.14,.05]);k.beam(0x8a6a4a,[1.35,0,.8],[1.35,1.6,.8],.05,1,5);k.box(0xc89a62,1.35,1.45,.82,1.2,.5,.06,-.25);return 1.9}),
 // Linnanmäen kivi: humiseva siirtolohkare ja opastaulu
 po_linnanmaki:make(212,(s,r)=>{const k=s.p;for(const [x,y,z,a,b,c] of[[0,.55,-.1,1.15,.95,.75],[-.8,.25,.2,.6,.5,.5],[.85,.2,.15,.55,.42,.5]])k.put(geo.ball(1),()=>tone(0x9a949c,.8+.36*r()),x,y,z,[a,b,c],r()*.4,r()*3);for(let i=0;i<5;i++)k.put(geo.ball(0),tone(0x6f9a4a,.85+.3*r()),-.4+i*.2,1.42-.06*Math.abs(i-2),-.1,[.2,.08,.2]);const g=[0,1,2].map(i=>s.move(0,.8,.62,q=>q.u.put(geo.ring(.05,24),[0x8affd0,0xff8ab8,0xffd84a][i],0,0,0,[.3,.3,.3])));s.tick(t=>g.forEach((o,i)=>{const u=(t*.3+i/3)%1;o.scale.setScalar(.4+u*1.6);o.visible=u<.92;o.position.z=.66+u*.1}));k.beam(0x8a6a4a,[1.35,0,.5],[1.35,1.3,.5],.05,1,5);k.box(0xc89a62,1.35,1.2,.52,.7,.5,.06,-.25);return 2}),
 // Linja-autoasema: 50-luvun matala asema, laituri ja bussi
 st_porvoo_bussi:make(213,(s,r)=>{const k=s.p,wall=0xf0e0bc;k.box(0xb8b0b0,0,.06,.6,10.6,.12,5.4);k.box(wall,-.4,1.35,-.5,8.4,2.7,2.9);k.box(0x3f7a8a,-.4,2.78,-.3,9.4,.22,4.2);k.box(0xf8f4ea,-.4,2.92,-.3,9.1,.07,3.9);turn(s,-.4,0,.95,0,()=>{for(const x of[-3.4,-2.1,1.0,2.3,3.5]){k.box(0xffffff,x,1.35,.02,1.15,1.4,.05);pane(s,r,x,1.35,.06,1.03,1.28,1)}door(s,r,-.6,0,{w:1.0,h:1.6,step:1,wood:0x3f7a8a,trim:0xffffff})});turn(s,3.8,0,-.5,PI/2,()=>{for(const x of[-.7,.7])window3(s,r,x,1.45,.8,1.0,{bars:1,trim:0xffffff})});
  for(const x of[-4.6,-1.6,1.4,3.9])k.beam(0x3a5a6a,[x,.1,1.65],[x,2.7,1.65],.06,1,6);k.box(wall,4.4,2.4,-1.0,.9,4.8,.9);k.box(0x3f7a8a,4.4,4.86,-1.0,1.1,.14,1.1);for(const ry of[0,PI/2])turn(s,ry?4.86:4.4,3.9,ry?-1:-.54,ry,()=>{s.g.put(geo.disc(18),0xfff4d8,0,0,.01,[.34,.34,1]);k.put(geo.ring(.12,18),0x3a4452,0,0,.02,[.36,.36,.3]);k.box(0x2a2030,0,.1,.03,.04,.2,.01);k.box(0x2a2030,.07,0,.03,.16,.04,.01)});
  k.box(0x1f2f4a,-.4,3.3,1.4,3.4,.56,.12);words(s,'BUSSIT',0xffd84a,-.4,3.3,1.48,.07);for(const [x,c] of[[-3.8,0xffd84a],[2.7,0x8ae0ff]]){k.beam(0x5a6674,[x,0,2.7],[x,2.1,2.7],.04,1,5);k.box(0x2a5ab0,x,1.95,2.72,.4,.4,.05);s.g.box(c,x,1.95,2.75,.22,.14,.01)}k.box(0xb87844,.6,.5,1.35,1.8,.07,.4);for(const e of[-.7,.7])k.box(0x3a4452,.6+e,.3,1.35,.06,.4,.34);s.lamp(-.6,2.4,1.9,0xfff0c8,.7,8);return 3.4})
};

// ---- kalusteet
const P=fn=>[()=>{const r=seeded(97);return sculpt(s=>{s.label=fn(s,r)})}];
export const porvooKalusteet={
 po_kaivo:P((s,r)=>{const k=s.p;k.put(geo.cyl(1,16),0xb0a8a8,0,.4,0,[.72,.8,.72]);k.put(geo.cyl(1,16),0xd0c6c0,0,.84,0,[.8,.12,.8]);k.put(geo.cyl(1,14),0x2f5a6a,0,.905,0,[.56,.02,.56]);for(const e of[-.6,.6])k.beam(0x6a4a34,[e,.8,0],[e,2.0,0],.06,1,5);k.beam(0x8a6040,[-.7,1.7,0],[.7,1.7,0],.08,1,7);for(const e of[-1,1])slope(k,[-.95,1.85,e*.62],[.95,1.85,e*.62],[.95,2.4,0],[-.95,2.4,0],0xa84c38,6);const b=s.move(0,1.7,0,q=>{q.p.beam(0xc8b080,[0,0,0],[0,-.5,0],.015,1,3);q.p.put(geo.cyl(1.15,10),0x8a6040,0,-.62,0,[.13,.26,.13])});s.tick(t=>{b.position.y=1.7+.2*sin(t*.5);b.rotation.z=.06*sin(t*1.3)});return 2.4}),
 po_pyykki:P((s,r)=>{const k=s.p;for(const x of[-1.7,1.7]){k.beam(0x7a5a3e,[x,0,0],[x,1.8,0],.05,1,5);k.beam(0x7a5a3e,[x,1.75,-.4],[x,1.75,.4],.04,1,4)}for(const z of[-.35,.35])k.beam(0xe8e4dc,[-1.7,1.78,z],[1.7,1.78,z],.01,1,3);[[-1.2,.7,0xffffff],[-.35,.6,0xff9ab0],[.45,.75,0x8ac0e0],[1.2,.6,0xffd84a]].forEach(([x,w,c],i)=>{const m=s.move(x,1.76,i%2?.35:-.35,q=>q.c.sheet(5,4,(u,v)=>[(u-.5)*w,-v*.8,.05*sin(u*5+i)*v],i===2?(u,v)=>floor(v*8)%2?c:0xffffff:c));s.tick(t=>{m.rotation.x=.16*sin(t*1.6+i)})});k.put(geo.cyl(1.2,10),0xc89a62,.4,.16,.75,[.26,.3,.26]);return 1.9}),
 // Museoradan punainen kiskobussi kiskoillaan
 po_kiskobussi:P((s,r)=>{const k=s.p;k.box(0x8a8074,0,.03,0,19,.06,2.4);for(let i=0;i<30;i++)k.box(tone(0x6a4a34,.86+.3*r()),-9.3+i*.64,.08,0,.24,.06,1.9);for(const z of[-.5,.5])k.box(0xb8b4bc,0,.14,z,19,.08,.07);k.box(0x33303c,0,.42,0,7.4,.3,1.2);for(const x of[-2.6,-1.8,1.8,2.6])for(const z of[-.52,.52])k.put(geo.cyl(1,12),0x2a2834,x,.36,z,[.24,.1,.24],PI/2);k.box(0xc8382a,0,1.05,0,7.8,1.0,1.66);k.box(0xf4e6c0,0,1.86,0,7.76,.66,1.62);k.box(0xc8382a,0,1.44,0,7.84,.1,1.7);k.sheet(14,8,(u,v)=>[lerp(-3.95,3.95,u),2.18+.3*sin(v*PI),(v-.5)*1.7],0x8a8e98);
  face(s,0,.82,()=>{for(let i=0;i<8;i++)pane(s,r,-3.1+i*.88,1.86,.01,.66,.5,1);for(const x of[-3.55,3.55])k.box(0x9a2a20,x,1.35,.01,.5,1.6,.03)});face(s,PI/2,3.9,()=>{pane(s,r,0,1.86,.01,1.2,.56,1);for(const e of[-.5,.5])s.g.put(geo.disc(10),0xfff4c8,e,.95,.02,[.12,.12,1]);k.box(0xf4e6c0,0,1.15,.01,.5,.2,.02)});k.beam(0xd84a3a,[8.9,0,0],[8.9,1,0],.12,1,6);k.box(0xd84a3a,8.9,1,0,.3,.3,1.6);return 2.7}),
 // Soutuveneet kumollaan rannalla
 po_veneet:P((s,r)=>{const k=s.p;[[0,0,.3,0x3f7ab0],[.3,1.7,.2,0xe8e0d0],[-.1,-1.7,.36,0xb8453a]].forEach(([x,z,a,c])=>k.inside(x,.0,z,a,()=>{k.sheet(12,8,(u,v)=>{const L=(u-.5)*3.2,b=.62*(1-Math.pow(Math.abs(u*2-1),2.4));return[L,.08+sin(v*PI)*.52*(1-.5*Math.pow(Math.abs(u*2-1),3)),-cos(v*PI)*b]},(u,v)=>tone(c,floor(v*8)%2?.9:1.08));k.beam(tone(c,.7),[-1.5,.38,0],[1.5,.38,0],.04,1,4);k.beam(0xc89a62,[-.8,.06,.85],[.9,.06,.75],.03,1,4)}));return 1})
};
// Joella kulkeva vene, nokka +x-suuntaan
export const jokivene=()=>sculpt(s=>{const r=seeded(4),k=s.p;for(const e of[-1,1])k.sheet(18,2,(u,v)=>{const a=Math.pow(Math.abs(u*2-1),u>.5?2.4:5);return[lerp(-1.9,2.1-.3*(1-v),u),lerp(-.2,.42,v)+.14*Math.pow(Math.max(0,u*2-1),2)*v,e*.72*(1-a)*(.75+.25*v)]},(u,v)=>v>.6?0xf8f4ea:0x2f5a8a);k.sheet(16,1,(u,v)=>{const a=Math.pow(Math.abs(u*2-1),u>.5?2.4:5);return[lerp(-1.9,2.0,u),.3,(v-.5)*1.4*(1-a)]},0xc89a62);k.box(0xf8f4ea,.1,.72,0,1.5,.8,.95);k.box(0xb8453a,.1,1.15,0,1.75,.08,1.15);for(const e of[-1,1])turn(s,.1,0,e*.485,e>0?0:PI,()=>{for(const x of[-.42,.1,.55])pane(s,r,x,.78,.01,.36,.36,1)});turn(s,.86,0,0,PI/2,()=>pane(s,r,0,.78,.01,.7,.36,1));k.beam(0xe8e0d0,[-.4,1.15,0],[-.4,2.1,0],.025,.7,4);s.g.put(geo.ball(0),0xfff0b8,-.4,2.12,0,.06);k.put(geo.cyl(1,10),0x24222e,-.75,1.3,0,[.1,.5,.1]);for(const e of[-1,1])s.g.put(geo.ball(0),e>0?0x7dff6a:0xff5a4a,1.2,.62,e*.4,.05)});
// Veneet, luodot ja lokit [x, z, …] metreinä
export const porvooSeutu={boats:[[130.4,57.6,0xe04a4a],[130.2,73.8,0x3f8ac0],[134.6,99,0xffb83a],[152,74,0xf4f4f8],[151.4,78.4,0xe04a4a],[134.6,150.2,0x3f8ac0],[161,142,0xffb83a],[151.6,52,0xf4f4f8],[133,20,0x3f8ac0],[150,14,0xe04a4a]],isles:[[150,160,2.6],[143,9,2]],birds:[[140,60,6],[142,96,5],[150,140,5.5],[142,24,6],[80,48,17]]};
