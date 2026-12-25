// Kotistudion laitteet tasoittain (S.gear 0–3) ja muut kamat. Etupuoli +z, mitat metreinä, origo pöydän tai lattian pinnassa.
import {geo} from './astra-kit.js';
import {tone} from './puppet.js';

const {sin,cos,PI,abs,min,max,floor}=Math,TAU=PI*2;
const WOOD=0xb87842,DARK=0x2a2436,CREAM=0xf4e6c4,HOT=[0xff6a8a,0xffc24a,0x7fe8c0,0x7ab8ff,0xc890ff];
const knob=(s,x,y,z,c=CREAM,r=.016)=>{s.p.put(geo.cyl(.8,7),c,x,y,z,[r,.022,r]);s.p.box(0x1c1626,x,y+.013,z-r*.4,r*.35,.004,r*.9)};
// Koskettimet: valkoiset ja mustat omina palasina, soidessa muutama painuu.
function keys(s,n,x,y,z,w,d=.13,ghost=true){
 const k=w/n;for(let i=0;i<n;i++)s.p.box(i%2?0xfff8e6:0xf6ecd4,x-w/2+k*(i+.5),y,z,k*.90,.018,d);
 for(let i=0;i<n;i++)if(![2,6].includes(i%7)&&i<n-1)s.p.box(0x1c1626,x-w/2+k*(i+1),y+.016,z-d*.2,k*.52,.02,d*.6);
 if(ghost)for(let q=0;q<3;q++){const o=s.move(0,0,0,m=>m.g.box(HOT[q+1],0,0,0,k*.86,.004,d*.36));s.tick((t,e)=>{const i=(e.step*(q+2)+q*5)%n;o.visible=e.play>.5&&(e.step+q)%3===0;o.position.set(x-w/2+k*(i+.5),y+.012,z+d*.26)})}
}
const cable=(s,c,a,b,sag=.12,r=.007)=>s.p.tube(c,[a,[(a[0]+b[0])/2,min(a[1],b[1])-sag,(a[2]+b[2])/2+.03],b],r,r,4,7);
// Vilkkuva valorivi: valo palaa askelen mukaan, muuten hengittää hitaasti.
function leds(s,x,y,z,n,gap,c,offset=0){
 for(let i=0;i<n;i++){const o=s.move(x+i*gap,y,z,k=>k.g.put(geo.ball(0),typeof c==='number'?c:c[i%c.length],0,0,0,.0085));
  s.tick((t,e)=>{const on=e.play>.5?(e.step+offset+i*3)%n<2:sin(t*.8+i*1.9+offset)>.55;o.scale.setScalar(on?1.35:.55)})}
}

export const synth=[
 s=>{ // Kirpparilöytö: lasten kosketinsoitin, josta puuttuu yksi eläinnappi
  s.p.box(0xe8504a,0,.04,0,.60,.07,.25);s.p.box(0xc83c40,0,.012,0,.62,.02,.27);keys(s,12,-.02,.082,.045,.52,.12);
  for(let i=0;i<5;i++)if(i!==3)s.p.put(geo.ball(1),HOT[i],-.20+i*.085,.085,-.075,[.026,.018,.026]);else s.p.put(geo.cyl(1,8),0x4a2028,.055,.077,-.075,[.02,.004,.02]);
  s.p.box(CREAM,.235,.079,-.075,.075,.006,.06);s.p.box(0xe8d8a0,-.27,.078,.02,.05,.006,.20,0,.1);s.p.beam(0xd8d8e0,[.26,.08,-.10],[.34,.36,-.14],.004,1,4)},
 s=>{ // Kelvollinen: puupäätyinen analogi
  s.p.box(0x3a4a68,0,.045,0,.86,.07,.32);for(const e of[-1,1])s.p.box(WOOD,e*.445,.055,0,.03,.10,.34);s.p.box(0x2c3850,0,.092,-.095,.84,.03,.12,.22);
  keys(s,19,0,.088,.075,.80);for(let i=0;i<9;i++)knob(s,-.36+i*.07,.112,-.10,i%3?CREAM:0xffb347);s.g.box(0x7fe8c0,.34,.112,-.10,.10,.006,.05,.22);leds(s,-.36,.10,-.045,7,.05,0xff5f6a)},
 s=>{ // Kova: kaksi kerrosta ja kytkentäjohdot
  synth[1](s);for(const e of[-1,1]){s.p.beam(DARK,[e*.40,.06,-.12],[e*.36,.30,-.20],.014,1,5);s.p.beam(DARK,[e*.36,.30,-.24],[e*.36,.30,.02],.012,1,5)}
  s.p.box(0xe8dcc0,0,.335,-.12,.76,.06,.28);for(const e of[-1,1])s.p.box(0x8a4e2c,e*.39,.34,-.12,.026,.09,.30);keys(s,16,-.02,.373,-.055,.68,.12);
  for(let i=0;i<8;i++)knob(s,-.32+i*.066,.378,-.19,HOT[i%5],.018);s.p.box(DARK,.0,.52,-.27,.74,.30,.08);s.p.box(0x4a3e5c,0,.52,-.226,.70,.26,.006);
  for(let r=0;r<3;r++)for(let i=0;i<9;i++)s.p.put(geo.ring(.4,7),0xd8d0c0,-.30+i*.075,.43+r*.085,-.222,[.011,.011,.011]);
  for(const [a,b,c] of[[0,20,0],[2,13,1],[5,25,2],[7,10,3],[4,17,4]])cable(s,HOT[c],[-.30+a%9*.075,.43+floor(a/9)*.085,-.215],[-.30+b%9*.075,.43+floor(b/9)*.085,-.215],.10);leds(s,-.30,.655,-.22,10,.066,HOT,3)},
 s=>{ // Legendaarinen: kanteleen kielet, sarvet ja hohtavat sieninupit
  synth[1](s);const oak=(x,y,z)=>tone(0xa86a38,.84+.22*abs(sin(y*31+x*7)));
  for(const e of[-1,1]){s.p.beam(0x7a4a2a,[e*.42,.02,-.20],[e*.42,.84,-.32],.028,.8,6);s.p.tube(0xe8d6b0,[[e*.40,.80,-.31],[e*.56,.98,-.30],[e*.60,1.18,-.27]],.026,.008,6);s.p.tube(0xe8d6b0,[[e*.52,.94,-.30],[e*.70,1.00,-.24],[e*.78,1.12,-.22]],.018,.006,5);s.p.tube(0xe8d6b0,[[e*.57,1.04,-.29],[e*.50,1.14,-.25],[e*.49,1.22,-.24]],.014,.005,5)}
  s.p.box(oak,0,.48,-.28,.84,.58,.07,-.13);s.p.box(DARK,0,.42,-.237,.76,.36,.02,-.13);
  for(let r=0;r<4;r++)for(let i=0;i<10;i++){const x=-.33+i*.073,y=.29+r*.082,z=-.215-(y-.42)*.13;if((i+r)%3)s.p.put(geo.ring(.4,7),0xd8c8a0,x,y,z,.011);else{const c=HOT[(i+r*2)%5];s.p.put(geo.cyl(.8,6),CREAM,x,y,z+.012,[.007,.022,.007],PI/2);const o=s.move(x,y,z+.026,k=>k.g.put(geo.dome(8),c,0,0,0,[.020,.018,.020],PI/2));s.tick((t,e)=>o.scale.setScalar(.85+.25*(e.play>.5?((e.step+i*3+r)%4===0?1:0):.5+.5*sin(t+i+r*2))))}}
  for(const [a,b,c] of[[1,33,0],[4,28,1],[8,22,2],[12,37,3],[15,24,4],[31,6,0]])cable(s,HOT[c],[-.33+a%10*.073,.29+floor(a/10)*.082,-.19],[-.33+b%10*.073,.29+floor(b/10)*.082,-.19],.11,.008);
  for(let i=0;i<9;i++){const o=s.move(-.28+i*.07,.72,-.268,k=>k.g.beam(0xffe9a8,[0,-.075,0],[0,.075,0],.0028,1,3));s.tick((t,e)=>{o.position.x=-.28+i*.07+(e.play>.5&&(e.step+i)%5===0?.004*sin(t*90):0)})}
  leds(s,-.33,.615,-.225,12,.06,[0xffb347,0x7fe8c0],2)}
];

// Kartio, joka lyö potkun mukana.
function cone(s,x,y,z,r,c,rim=0x1c1626){
 s.p.put(geo.ring(.16,18),rim,x,y,z,[r,r,r]);const o=s.move(x,y,z,k=>{k.p.put(geo.cyl(.35,16),c,0,0,-.008,[r*.93,r*.34,r*.93],-PI/2);k.p.put(geo.ball(1),rim,0,0,r*.02,[r*.36,r*.36,r*.20])});
 s.tick((t,e)=>{o.position.z=z+r*.16*e.beat*e.play})
}
export const monitor=[
 (s,e)=>{ // Kirpparilöytö: mankka ja tietokonekaiutin, eivät ole pari
  if(e<0){s.p.box(0x4a5a78,0,.12,0,.34,.22,.13);s.p.box(0x8a98b4,0,.215,.066,.30,.03,.006);for(const q of[-1,1])cone(s,q*.105,.105,.068,.052,0x8a8a98);s.p.box(0x1c1626,0,.115,.068,.085,.06,.006);s.p.tube(0x8a98b4,[[-.14,.23,0],[-.13,.30,0],[.13,.30,0],[.14,.23,0]],.009,.009,5,10);s.p.beam(0xd8d8e0,[.13,.23,-.04],[.20,.50,-.08],.004,1,4)}
  else{s.p.box(0xd8ccb0,0,.11,0,.13,.22,.13);cone(s,0,.14,.066,.045,0x8a8070,0xa89c80);s.g.put(geo.ball(0),0x7dff6a,.035,.045,.068,.007);s.p.box(0xe8d060,-.02,.225,0,.14,.006,.05,0,.4)}},
 (s,e)=>{s.p.box(0x3a3448,0,.155,0,.20,.31,.19);s.p.box(0x4a445c,0,.155,.096,.18,.29,.006);cone(s,0,.115,.102,.070,0xb0a8bc);s.p.put(geo.disc(12),0x8a8298,0,.235,.102,.030);s.g.put(geo.ball(0),0x7ab8ff,.07,.035,.102,.007)},
 (s,e)=>{s.p.box((x,y)=>tone(WOOD,.88+.2*abs(sin(y*37))),0,.20,0,.26,.40,.24);s.p.box(DARK,0,.20,.121,.235,.375,.006);cone(s,0,.145,.127,.095,0xffcc4a);s.p.put(geo.disc(14),0xe8d8b0,0,.305,.127,.040);s.p.put(geo.ball(1),DARK,0,.305,.127,[.014,.014,.010]);leds(s,-.09,.035,.128,4,.022,0x7dff6a,e+2)},
 (s,e)=>{ // Legendaarinen: pöllöt, joiden silmät ovat elementit
  const fur=(x,y,z)=>tone(z>.05?0xe8c890:0xa8683a,.82+.25*abs(sin(y*46+x*23)));s.p.put(geo.ball(2),fur,0,.25,0,[.18,.27,.145]);for(const q of[-1,1]){s.p.put(geo.cyl(.02,5),0x8a5028,q*.105,.50,0,[.045,.12,.035],0,0,-q*.35);s.p.put(geo.ball(1),0x8a5028,q*.165,.21,-.01,[.045,.15,.09],0,0,q*.12);for(let i=0;i<3;i++)s.p.beam(0xffb347,[q*.06+(i-1)*.022,.012,.10],[q*.06+(i-1)*.028,.008,.155],.010,.6,4)}
  for(const q of[-1,1]){cone(s,q*.074,.345,.128,.066,0xffd84a,0x5a3018);const lid=s.move(q*.074,.345,.132,k=>k.p.put(geo.dome(9),0x8a5028,0,0,0,[.076,.070,.05],PI*.5));s.tick(t=>{const b=(t*.23+(e>0?.02:0))%1;lid.visible=b>.975})}
  s.p.put(geo.cyl(.05,4),0xffa63a,0,.275,.145,[.022,.055,.022],PI*.86);for(let r=0;r<3;r++)for(let i=0;i<4-r%2;i++)s.p.put(geo.ball(0),0xb87a42,(i-(3-r%2)/2)*.05,.20-r*.045,.138-r*.006,[.022,.013,.008])}
];
export const monitorHeight=[[.24,.23],[.31,.31],[.40,.40],[.56,.56]];

function lava(s,x,y,z,k=1){
 s.p.put(geo.cyl(.7,10),0xc8a04a,x,y+.03*k,z,[.05*k,.06*k,.05*k]);s.p.put(geo.cyl(.55,10),0xc8a04a,x,y+.31*k,z,[.032*k,.04*k,.032*k]);s.g.put(geo.cyl(.62,10),0x5a1a6a,x,y+.175*k,z,[.045*k,.23*k,.045*k]);
 for(let i=0;i<4;i++){const o=s.move(x,y,z,m=>m.g.put(geo.ball(1),[0xff8a3a,0xffb84a][i%2],0,0,0,1));s.tick((t,e)=>{const h=.5+.5*sin(t*(.28+.07*i)+i*1.9);o.position.set(x+.010*k*sin(t*.5+i),y+(.085+.17*h)*k,z+.030*k);const r=(.013+.006*sin(t*.6+i*2)+.004*e.beat*e.play)*k;o.scale.set(r,r*1.25,r)})}
}
export const effects=[
 s=>{s.p.put(geo.cyl(1,12),0xc84a3a,0,.065,0,[.06,.13,.06]);s.p.put(geo.cyl(1,12),0xe8c860,0,.075,0,[.0615,.05,.0615]);s.p.put(geo.cyl(1,12),0xb8b4b0,0,.133,0,[.062,.012,.062]);knob(s,0,.148,0,DARK,.024);s.g.put(geo.ball(0),0xff5f6a,.035,.145,.02,.008);s.p.tube(DARK,[[.05,.03,0],[.14,.01,.05],[.22,.01,-.05]],.007,.007,4)},
 s=>{for(let i=0;i<3;i++){const x=(i-1)*.13,c=[0xff8a3a,0x4ab8a0,0xb86ae0][i];s.p.box(c,x,.03,0,.105,.05,.17,.08);for(const q of[-1,1])knob(s,x+q*.026,.066,-.045,CREAM,.014);s.p.put(geo.cyl(1,9),0xd8d4e0,x,.062,.045,[.018,.016,.018]);if(i)s.p.tube(DARK,[[x-.075,.03,-.02],[x-.065,.05,-.03],[x-.055,.03,-.02]],.008,.008,4,4)}leds(s,-.13,.074,0,3,.13,0xff4a5a)},
 s=>rack(s,4),
 s=>{rack(s,5);const y=1.0; // Nauhakaiku, oskilloskooppi ja laavalamppu telineen päällä
  s.p.box(0x3a5a4a,-.09,y+.11,0,.34,.20,.22);s.p.box(CREAM,-.09,y+.11,.112,.31,.17,.006);for(const q of[-1,1]){const o=s.move(-.09+q*.075,y+.13,.122,k=>{k.p.put(geo.disc(14),0x5a3a2a,0,0,0,.055);k.p.put(geo.disc(9),0xd8d4e0,0,0,.003,.018);for(let i=0;i<3;i++)k.p.box(0xd8d4e0,.032*cos(i*TAU/3),.032*sin(i*TAU/3),.004,.020,.008,.002,0,0,i*TAU/3)});s.tick((t,e)=>{o.rotation.z=-(t*.35+e.turn*1.6)*(q>0?1:1.15)})}
  lava(s,.17,y,.02)}
];
function rack(s,n){
 const H=n*.19+.05;for(const e of[-1,1])s.p.box((x,y)=>tone(WOOD,.86+.2*abs(sin(y*21))),e*.285,H/2,0,.03,H,.40);s.p.box(WOOD,0,H,0,.62,.03,.42);s.p.box(0x1a1424,0,H/2,-.06,.55,H,.28);
 for(let i=0;i<n;i++){const y=.10+i*.19,c=[0x4a5a78,0x8a3a4a,0x3a6a5a,0xc89a4a,0x5a4a7a][i%5];s.p.box(c,0,y,.10,.54,.165,.09);if(i%2){for(let q=0;q<5;q++)knobFace(s,-.20+q*.066,y,.147,CREAM);s.g.box(0x7fe8c0,.19,y,.147,.10,.055,.004)}else{for(let q=0;q<3;q++)knobFace(s,-.20+q*.066,y,.147,0xffb347);leds(s,.02,y+.02,.15,8,.026,[0x7dff6a,0x7dff6a,0xffc24a],i*3);leds(s,.02,y-.025,.15,8,.026,[0x7dff6a,0x7dff6a,0xffc24a],i*5+1)}}
}
const knobFace=(s,x,y,z,c)=>{s.p.put(geo.cyl(.85,8),c,x,y,z+.008,[.019,.02,.019],PI/2);s.p.box(0x1c1626,x+.004,y+.008,z+.020,.004,.014,.003)};

// Muut kamat. Nimi on sama kuin tallennuksen avain (S.own, stSpOk).
export const extras={
 dm(s){s.p.box(0xe0d2b0,0,.035,0,.40,.055,.26);s.p.box(0x8a3a3a,0,.064,-.09,.38,.006,.05);for(let i=0;i<8;i++){const x=-.165+i*.047;s.p.box(0xfff6e0,x,.072,.07,.036,.018,.055);knob(s,x,.078,-.02,DARK,.013);const o=s.move(x,.086,.070,k=>k.g.box([0xff6a5a,0xff6a5a,0xffb347,0xffb347][i%4],0,0,0,.026,.004,.040));s.tick((t,e)=>{o.visible=e.play>.5&&e.step%8===i})}},
 muuk(s){s.p.box(0xc8ccd4,0,.03,0,.34,.045,.20,.10);s.p.tube(0x9a5ae0,Array.from({length:26},(_,i)=>{const a=i*.55,r=.006+i*.0021;return[-.10+r*cos(a),.056,-.02+r*sin(a)]}),.0045,.0045,4,50);for(let i=0;i<5;i++)knob(s,.0+i*.034,.066,-.05,0x3a3448,.012);for(let i=0;i<9;i++)s.p.box(i%2?0x2a2436:0xfff6e0,-.01+i*.019,.058,.045,.015,.01,.05)},
 ehon(s){s.p.box(0x2a6a7a,0,.075,0,.30,.15,.18);s.p.box(0xe8d8a8,0,.075,.092,.27,.12,.004);for(const q of[-1,1]){const o=s.move(q*.065,.085,.10,k=>{k.p.put(geo.disc(12),0x3a2a22,0,0,0,.042);k.p.box(0xd8d4e0,0,0,.003,.07,.007,.002);k.p.box(0xd8d4e0,0,0,.003,.007,.07,.002)});s.tick((t,e)=>{o.rotation.z=-(t*.5+e.turn*2)})}s.g.box(0xffb347,0,.030,.097,.14,.010,.003)},
 kangas(s){for(let i=0;i<3;i++){const o=s.move(0,.17,0,k=>k.g.put(geo.cyl(.02,4),[0xffd87a,0xff9ac0,0x8ae8ff][i],0,0,0,[.10-i*.026,.20-i*.05,.10-i*.026]));s.tick((t,e)=>{o.rotation.y=t*(.2+.15*i)*(i%2?-1:1);o.position.y=.17+.02*sin(t*.9+i)+.012*e.beat*e.play})}s.p.put(geo.cyl(.9,10),0xc89a5a,0,.02,0,[.11,.04,.11])},
 rec(s){s.p.box(0x4a4a5a,0,.03,0,.17,.05,.26);s.p.box(0xb8bcc8,0,.058,-.05,.14,.006,.10);s.g.box(0xff5f6a,.055,.061,.055,.016,.006,.016);for(let i=0;i<4;i++)s.p.box([0xffc24a,0x7fe8c0,0xff6a8a,0x7ab8ff][i],-.19+.01*(i%2),.012+i*.021,.02,.11,.019,.07,0,.12*i);s.p.put(geo.ball(1),0x9a8a7a,.0,.075,-.17,[.045,.045,.07]);s.p.beam(DARK,[0,.05,-.12],[0,.065,-.15],.012,1,5)},
 ctrl(s){s.p.box(0x2a2436,0,.03,0,.62,.05,.30);for(const q of[-1,1]){const o=s.move(q*.18,.062,.02,k=>{k.p.put(geo.cyl(.96,18),0x5a5470,0,0,0,[.092,.016,.092]);k.p.box(CREAM,0,.010,-.06,.010,.004,.04)});s.tick((t,e)=>{o.rotation.y=-e.turn*2.4});for(let i=0;i<4;i++)s.g.box(HOT[(i+(q>0?2:0))%5],q*.18-.06+i*.04,.058,.125,.028,.005,.024)}for(let i=0;i<3;i++)knob(s,-.03+i*.03,.066,-.08,CREAM,.010);s.p.box(0xd8d4e0,0,.060,.08,.012,.014,.03)},
 decks(s){for(const q of[-1,1]){s.p.box(0xc8ccd4,q*.34,.05,0,.42,.08,.34);const o=s.move(q*.36,.10,0,k=>{k.p.put(geo.cyl(1,22),0x18141f,0,0,0,[.145,.012,.145]);k.p.put(geo.cyl(1,12),q<0?0xffb347:0xff6a8a,0,.008,0,[.048,.004,.048]);k.p.box(0xfff6e0,.03,.011,0,.02,.002,.006)});s.tick((t,e)=>{o.rotation.y=-e.turn*3.4});s.p.beam(0xe8e8f0,[q*.34+.17,.13,-.12],[q*.34+.11,.115,.07],.006,1,4)}s.p.box(0x2a2436,0,.055,0,.22,.09,.34);for(let r=0;r<3;r++)for(const q of[-1,1])knob(s,q*.05,.108,-.12+r*.055,HOT[r],.014);for(const q of[-1,1])s.p.box(0xf0f0f6,q*.05,.106,.07,.022,.012,.014)},
 press(s){for(const e of[-1,1])s.p.box(WOOD,e*.27,.40,0,.05,.80,.04);for(const y of[.03,.77])s.p.box(WOOD,0,y,0,.58,.05,.04);s.c.box(0xf4ecd8,0,.40,-.005,.50,.70,.006);s.p.put(geo.dome(10),0x7a3ab8,0,.42,.004,[.13,.11,.008]);s.p.box(0xe8dcc0,0,.36,.004,.06,.14,.006);for(let i=0;i<5;i++)s.p.put(geo.disc(8),0xf4ecd8,-.08+i*.04,.45+.03*(i%2),.013,.014)},
 pa(s){for(let i=0;i<2;i++){const y=i*.62;s.p.box(0x241e30,0,y+.30,0,.56,.60,.44);s.p.box(0x342c44,0,y+.30,.222,.52,.56,.006);cone(s,0,y+.25,.23,.19,i?0xff8ac0:0x8a84a0);if(i)for(const q of[-1,1])s.p.put(geo.disc(10),0x8a84a0,q*.15,y+.51,.228,.045)}},
 smoke(s){s.p.box(0x2a2436,0,.09,0,.24,.15,.38);s.p.put(geo.cyl(.8,9),0x8a8a98,0,.10,.20,[.035,.05,.035],PI/2);s.g.box(0xff5f6a,.06,.168,-.1,.03,.006,.03);for(let i=0;i<6;i++){const o=s.move(0,.1,.3,k=>k.p.put(geo.ball(1),0xc8c0dc,0,0,0,1));s.tick(t=>{const k=(t*.14+i/6)%1;o.position.set(.10*sin(i*3+t*.4),.10+.34*k*k,.26+1.0*k);o.scale.setScalar(.02+.13*sin(PI*k))})}},
 phones(s){s.p.tube(DARK,Array.from({length:9},(_,i)=>[.10*cos(PI*i/8),.12*sin(PI*i/8),0]),.013,.013,6,18);for(const e of[-1,1]){s.p.put(geo.cyl(.9,10),0xff6a8a,e*.10,-.02,0,[.048,.035,.048],0,0,PI/2);s.p.put(geo.cyl(.9,10),DARK,e*.082,-.02,0,[.044,.02,.044],0,0,PI/2)}}
};
export {lava,cable};
