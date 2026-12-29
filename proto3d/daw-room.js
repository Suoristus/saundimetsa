// Kotistudio 3D: huone, ikkunan takainen metsä, pelaaja pöydän ääressä ja läppäri, jonka ruudulle DAW avautuu.
// Huone rakennetaan pelitilan kopiosta (daw.js: roomState). Tämä tiedosto ei lue eikä muuta peliä.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,shared,letters} from './astra-kit.js';
import {tone,blend,RAIN} from './puppet.js';
import {makeHero} from './hero.js';
import {folk} from './folk.js';
import {fromLook,people,someone,seedOf} from './folk-cast.js';
import {synth,monitor,monitorHeight,effects,extras,lava,cable} from './daw-gear.js';

const {sin,cos,PI,abs,min,max,floor,exp}=Math,TAU=PI*2,lerp=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep;
const W=3.6,BACK=-2.2,TOP=2.75,DESK=.80; // huoneen puolileveys, takaseinä, katto, pöydän korkeus
export const LID={w:.66,x:0,y:DESK+.032,z:-1.47,tilt:.20,pad:.022};
const SKY={spring:[0x9ad8f0,0xfbe6c4],summer:[0x6ac4f0,0xfff0b8],autumn:[0x8ab0d8,0xffc48a],winter:[0xa8c8e8,0xfbe0ea]},NIGHT=[0x141238,0x6a3f8a];
const NEEDLE={spring:0x4a9a4e,summer:0x2f8a4a,autumn:0x3a7a48,winter:0x5a8a86};

// ---- seinät ja lattia kodin tason mukaan: 0 mökki, 1 studiosiipi, 2 hirsipinta ja takka
function shell(s,o){
 const wall=[(x,y)=>{const a=floor((x+20)/.24)%2,b=floor((y+20)/.24)%2;return a^b?0xd98a4a:0xc8743e},(x,y)=>tone(0xc88a50,floor((x+20)/.17)%2?.98:.88),(x,y)=>tone(0xb87440,.80+.26*abs(sin((y+.02)*PI/.23)))][o.home];
 const span=(a,b,y0,y1,z)=>{ // paloiteltu seinä, jotta kuvio ja valo näkyvät
  const nx=Math.ceil((b-a)/.24),ny=Math.ceil((y1-y0)/.24);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const w=(b-a)/nx,h=(y1-y0)/ny,x=a+w*(i+.5),y=y0+h*(j+.5);z(x,y,w,h,wall(x,y))}};
 const back=(x,y,w,h,c)=>s.p.box(c,x,y,BACK-.05,w,h,.10),left=(x,y,w,h,c)=>s.p.box(c,-W-.05,y,x,.10,h,w),right=(x,y,w,h,c)=>s.p.box(c,W+.05,y,x,.10,h,w);
 span(-W,-WIN[0],0,TOP,back);span(WIN[0],W,0,TOP,back);span(-WIN[0],WIN[0],0,WIN[1],back);span(-WIN[0],WIN[0],WIN[2],TOP,back);span(BACK,3.6,0,TOP,left);span(BACK,3.6,0,TOP,right);
 if(o.home===2)for(let j=0;j<12;j++){const y=.12+j*.23;for(const e of[-1,1]){s.p.beam(tone(0xb87440,.9+.1*(j%2)),[e*WIN[0]+(e<0?-(W-WIN[0]):0),y,BACK],[e*WIN[0]+(e<0?0:W-WIN[0]),y,BACK],.105,1,7);}s.p.beam(tone(0xa86838,.9+.1*(j%2)),[-W,y,BACK],[-W,y,3.6],.105,1,7)}
 for(let i=0;i<24;i++)s.p.box(tone([0x9a6a48,0xa87446,0xb47e4c][o.home],.88+.05*(i*7%5)),0,-.04,BACK+.12+i*.245,W*2,.08,.236);
 s.p.box(0x5a3a2a,0,.06,BACK+.02,W*2,.12,.03);for(const e of[-1,1])s.p.box(0x5a3a2a,e*(W-.01),.06,.7,.03,.12,5.8);
 s.p.box(tone(0x7a4e34,.9),0,TOP+.05,.7,W*2,.1,5.8);for(let i=0;i<4;i++)s.p.box(0x6a4028,0,TOP-.06,BACK+.5+i*1.3,W*2,.14,.16);
}
const WIN=[1.42,.98,2.30];

// ---- ikkuna ja metsä sen takana
function outside(s,o){
 const r=seeded(31),night=o.night,[hi,lo]=SKY[o.season],a=blend(hi,NIGHT[0],night),b=blend(lo,NIGHT[1],night);
 s.g.sheet(1,14,(u,v)=>[-9+18*u,-1+8*v,-13],(u,v)=>blend(b,a,min(1,v*1.5)));
 if(night>.4){for(let i=0;i<70;i++)s.g.box(0xfff6d8,-7+14*r(),1.6+4*r(),-12.8,.03+.03*r(),.03+.03*r(),.01);s.g.put(geo.disc(18),0xfff2c4,1.9,3.35,-12.7,.46);s.g.put(geo.disc(18),blend(b,a,.8),2.1,3.45,-12.6,.40)}
 else s.g.put(geo.disc(18),0xfff8d0,-2.6,3.5,-12.7,.52);
 if(night>.4&&(o.winter||o.season==='autumn'))for(let i=0;i<3;i++){const m=s.move(0,0,-12.5,k=>k.g.sheet(22,1,(u,v)=>[-6+12*u,2.6+i*.5+.35*sin(u*9+i*2)+v*(.5+.3*sin(u*17+i)),i*.05],(u)=>blend([0x2a8a7a,0x3a7a9a,0x6a4a9a][i],a,.35+.3*abs(sin(u*23)))));s.tick(t=>{m.position.x=.25*sin(t*.12+i*2);m.scale.y=1+.05*sin(t*.3+i)})}
 const ground=blend(o.winter?0xf0f4fa:o.season==='autumn'?0xc8a050:0x7ab84a,0x1c2444,night*.82);s.g.sheet(1,1,(u,v)=>[-9+18*u,.55-.5*v,-12+9.3*v],ground);
 for(let row=0;row<3;row++)for(let i=0;i<16;i++){
  const z=-10.5+row*3,x=-6.6+i*.88+.5*r(),h=(1.5+1.3*r())*(row===2?.72:1),y=.45-.12*row;if(row===2&&abs(x)<.9)continue;
  const c=blend(blend(NEEDLE[o.season],b,.45-.2*row),0x141a38,night*.80),fir=r()<.72;
  s.g.box(blend(0x6a4a34,0x141a38,night*.8),x,y+h*.1,z,.07,h*.3,.07);
  if(fir)for(let k=0;k<4;k++){const w=h*(.27-.055*k);s.g.put(geo.cyl(.08,7),(X,Y,Z)=>o.winter&&Y>y+h*(.30+k*.19)?blend(0xf4f8ff,0x4a5a8a,night*.8):tone(c,X>x?1.10:.90),x,y+h*(.28+k*.19),z,[w,h*.27,w])}
  else{const q=blend(blend(o.season==='autumn'?[0xf0a030,0xe0602a,0xf4c84a][i%3]:o.season==='spring'?0xa8d860:0x6ab84a,b,.35-.15*row),0x141a38,night*.80);if(!o.winter)for(let k=0;k<4;k++)s.g.put(geo.ball(1),(X,Y)=>tone(q,.86+.3*smooth(Y,y+h*.4,y+h)),x+.16*sin(k*2.4),y+h*(.5+.11*k),z+.1*cos(k*2.4),h*(.20-.02*k))}
 }
 if(o.winter)for(let i=0;i<34;i++){const x=-2.6+5.2*r(),z=-2.7-2.6*r(),k=r(),f=s.move(x,0,z,m=>m.g.put(geo.ball(0),blend(0xffffff,0xb8c4ee,night),0,0,0,.016));s.tick(t=>{const q=(t*.055+k)%1;f.position.set(x+.16*sin(t*.7+i),2.9-2.6*q,z)})}
 else if(o.season==='summer'&&night>.4)for(let i=0;i<9;i++){const x=-1.5+3*r(),y=1.05+.7*r(),z=-3-1.4*r(),f=s.move(x,y,z,m=>m.g.put(geo.ball(0),0xe8ff8a,0,0,0,.018));s.tick(t=>{f.position.set(x+.3*sin(t*.4+i),y+.12*sin(t*.7+i*2),z);f.scale.setScalar(max(.01,sin(t*1.3+i*1.7)))})}
 // Tonttu kurkkaa ikkunasta silloin tällöin
 const elf=s.move(1.02,.6,-2.75,k=>{k.p.put(geo.ball(2),0xf0c09a,0,0,0,.12);k.p.put(geo.cyl(.02,8),0xd83a3a,0,.20,0,[.125,.30,.125]);k.p.put(geo.ball(1),0xf4f0e8,0,-.09,.05,[.10,.09,.08]);for(const e of[-1,1])k.p.put(geo.ball(0),0x1c1626,e*.045,.02,.108,.014);k.p.put(geo.ball(1),0xf0906a,0,-.015,.125,.026)});
 s.tick((t,e)=>{const q=(t+9)%41,u=smooth(q,0,.8)*(1-smooth(q,4.2,4.8));elf.position.y=.66+.54*u;elf.rotation.z=.10*sin(t*2.2)*u;elf.visible=u>.02});
}
function windowFrame(s,o){
 const c=o.home===2?0xf4ecdc:0xf0e4d0,[x,y0,y1]=WIN,m=(y0+y1)/2;for(const e of[-1,1])s.p.box(c,e*x,m,BACK+.03,.09,y1-y0+.12,.14);for(const y of[y0,y1])s.p.box(c,0,y,BACK+.03,x*2+.12,.08,.14);
 for(const e of[-1,1])s.p.box(c,e*.48,m,BACK-.02,.045,y1-y0,.05);s.p.box(c,0,y0+.02,BACK+.11,x*2+.28,.045,.26);
 const cloth=(u,v)=>{const k=floor(v*9+.6*sin(u*20));return RAIN[(k+7)%7]};for(const e of[-1,1])s.c.sheet(12,10,(u,v)=>[e*(x+.30-.44*u*(1-.35*sin(v*PI*.9))),y1+.12-(y1-y0+.34)*v,BACK+.17+.03*sin(u*22)],cloth);s.p.beam(0x8a5a34,[-x-.42,y1+.14,BACK+.18],[x+.42,y1+.14,BACK+.18],.018,1,6);
 // Ikkunalaudan aarteet: kaktus, käki ja jogurttipurkkitaimi
 s.p.put(geo.cyl(1.15,8),0xc8603a,-1.12,1.07,BACK+.13,[.05,.09,.05]);s.p.put(geo.ball(1),0x4a9a4e,-1.12,1.18,BACK+.13,[.05,.09,.05]);s.p.put(geo.ball(0),0xff7ab8,-1.12,1.275,BACK+.13,.022);
 s.p.put(geo.cyl(1.1,8),0xf4f0e8,1.20,1.06,BACK+.13,[.04,.075,.04]);for(let i=0;i<5;i++)s.p.beam(0x5aa84a,[1.20,1.09,BACK+.13],[1.20+.07*cos(i*1.3),1.20+.02*i,BACK+.13+.05*sin(i*1.3)],.008,.3,3);
}

// ---- pöytä, läppäri ja tavarat
function desk(s,o){
 const plank=(x,y,z)=>tone(0xc8864a,.90+.14*abs(sin(z*31+x*.8)));for(let i=0;i<5;i++)s.p.box(plank,0,DESK-.03,-1.92+i*.21,2.62,.055,.20);
 s.p.box(0x7a4a2a,0,DESK-.09,-.99,2.52,.06,.03);for(const x of[-1.2,1.2])for(const z of[-1.88,-1.02])s.p.beam(0x7a4a2a,[x*1.02,0,z],[x*.97,DESK-.05,z],.034,1.2,6);
 // Läppäri: tarroja, näppäimet ja saranat
 s.p.box(0x4a465c,0,DESK+.014,-1.245,.72,.028,.46);s.p.box(0x35324a,0,DESK+.029,-1.31,.66,.003,.23);
 for(let r=0;r<5;r++)for(let i=0;i<14;i++)s.p.box(r===0&&i<3?0xffb347:r===4&&i===13?0x7dff6a:0xe8e2f4,-.299+i*.046,DESK+.034,-1.40+r*.044,.038,.008,.035);
 s.p.box(0x5e5a74,0,DESK+.030,-1.085,.22,.004,.12);s.p.put(geo.disc(10),0xff7ad1,-.27,DESK+.0295,-1.09,.035,-PI/2);s.p.put(geo.disc(8),0x7dff6a,.26,DESK+.0295,-1.075,.030,-PI/2);s.g.put(geo.ball(0),0x7dff6a,.32,DESK+.028,-1.025,.005);
 // Mukit kertovat uupumuksesta: jokainen kahvi on yksi valvottu yö.
 const mugs=1+min(5,floor(o.stress/18)),at=[[.46,-1.10],[.60,-1.02],[-.52,-1.03],[.74,-1.12],[-.66,-1.10],[.56,-1.24]];
 for(let i=0;i<mugs;i++){const [x,z]=at[i],c=[0xe8504a,0xf4ecd8,0x4a9ab0,0xffc24a,0x9a6ad0,0x7ab84a][i];s.p.put(geo.cyl(1.05,10),c,x,DESK+.05,z,[.042,.095,.042]);s.p.put(geo.disc(9),0x4a2a1a,x,DESK+.090,z,.036,-PI/2);s.p.put(geo.ring(.24,8),c,x+.05,DESK+.05,z,[.026,.030,.026])}
 for(let i=0;i<4;i++){const f=s.move(.46,DESK+.12,-1.10,k=>k.c.put(geo.ball(1),0xf4f0ff,0,0,0,1));s.tick(t=>{const k=(t*.22+i/4)%1;f.position.set(.46+.022*sin(t*1.6+i*2)*k,DESK+.10+.20*k,-1.10);const q=.013*sin(PI*k);f.scale.set(q,q*1.8,q)})}
 // Vihko ja kynä
 s.p.box(0xfff6e0,-.46,DESK+.012,-1.16,.17,.018,.22,0,.22);s.p.box(0x7ab8ff,-.46,DESK+.023,-1.16,.13,.002,.012,0,.22);s.p.beam(0xffb347,[-.52,DESK+.03,-1.08],[-.40,DESK+.03,-1.14],.007,1,5);
 const lv=o.gear.mon;for(const e of[-1,1])s.group.add(prop(k=>monitor[lv](k,e),s,e*.70,DESK,-1.66,-e*.34));
 // Kissa nukkuu lämpimän kaiuttimen päällä
 const y=DESK+monitorHeight[lv][1];s.group.add(prop(k=>cat(k,lv===3),s,lv?.70:.99,lv===3||!lv?DESK:y,lv===3?-1.30:-1.66,lv?-.3:-.5));
 // Nurkkavalo ja piuhat
 s.p.put(geo.cyl(.9,10),0x2a2436,-1.14,DESK+.015,-1.78,[.08,.03,.08]);s.p.tube(0x2a2436,[[-1.14,DESK+.02,-1.78],[-1.18,DESK+.34,-1.80],[-1.02,DESK+.50,-1.62]],.012,.012,5,10);s.c.put(geo.cyl(.35,12),0xff8a3a,-.99,DESK+.46,-1.59,[.11,.12,.11],.35);s.g.put(geo.ball(1),0xfff0c0,-.98,DESK+.42,-1.57,.036);
 cable(s,0x1c1626,[-.34,DESK+.02,-1.40],[-.70,DESK+.02,-1.60],-.01);cable(s,0x1c1626,[.34,DESK+.02,-1.40],[.70,DESK+.02,-1.60],-.01);
 const own=o.own,sp=o.sp;if(sp.muuk)s.group.add(prop(extras.muuk,s,.98,DESK,-1.18,-.35));if(sp.dm)s.group.add(prop(extras.dm,s,-.98,DESK,-1.22,.30));if(sp.ehon)s.group.add(prop(extras.ehon,s,1.14,DESK,-1.62,-.45));if(sp.rec||own.recorder)s.group.add(prop(extras.rec,s,.36,DESK,-1.72,-.1));if(sp.kangas)s.group.add(prop(extras.kangas,s,-.36,DESK,-1.76,0));
}
// Osa omassa ryhmässään: samat ajastimet kuin huoneella.
function prop(make,s,x,y,z,ry=0){const m=sculpt(make);m.root.position.set(x,y,z);m.root.rotation.y=ry;s.tick((t,e)=>m.tick(t,e));return m.root}
function cat(s,loaf){
 const fur=(x,y,z)=>{const a=Math.atan2(z,x);return y<.035?0xfff2dc:floor((a+PI)*3.2)%2?0xb86a28:0xe8a050};
 const b=s.move(0,0,0,k=>{k.p.put(geo.ball(2),fur,0,.075,0,[.165,.082,.125]);k.p.tube((x)=>floor((x+1)*28)%2?0xb86a28:0xe8a050,[[-.14,.05,-.05],[-.17,.04,.08],[-.04,.035,.145],[.09,.03,.14]],.026,.018,6,14)});
 const h=s.move(.10,.095,.055,k=>{k.p.put(geo.ball(2),(x,y,z)=>z>.045&&y<.01?0xfff2dc:abs(x)<.016&&y>.02?0xb86a28:0xe8a050,0,0,0,[.072,.060,.062]);for(const e of[-1,1]){k.p.put(geo.cyl(.03,4),0xb86a28,e*.044,.062,-.005,[.024,.048,.014],0,0,-e*.2);k.p.beam(0x3a2418,[e*.018,.006,.061],[e*.044,.004,.053],.0035,1,3)}k.p.put(geo.ball(0),0xe07a80,0,-.010,.064,.008)});
 s.tick((t,e)=>{const q=1+.045*sin(t*1.5);b.scale.set(1,q,1);h.position.y=.095+.004*sin(t*1.5)+.010*e.beat*e.play;h.rotation.z=.12*sin(t*.13);h.rotation.x=.18+.05*sin(t*.4)});
}

// ---- muu huone
function furniture(s,o){
 const r=seeded(5),own=o.own;
 // Räsymatto
 for(let i=0;i<15;i++){const c=RAIN[(i*3+o.home)%7];s.p.box(tone(c,.78),-.1,.012,-.52+i*.17,2.5,.02,.16);}for(const e of[-1,1])for(let i=0;i<24;i++)s.p.box(0xe8dcc0,-.1+e*1.31,.010,-.56+i*.105,.13,.008,.02);
 // Syntikkateline vasemmalla, efektit oikealla
 const A=.62;s.group.add(prop(k=>{for(const e of[-1,1]){k.p.beam(0x3a3448,[e*.34,0,-.20],[e*.34,.74,.12],.018,1,5);k.p.beam(0x3a3448,[e*.34,0,.20],[e*.34,.74,-.12],.018,1,5)}k.p.box(0x3a3448,0,.745,0,.82,.02,.30);},s,-1.82,0,-1.05,A));
 s.group.add(prop(synth[o.gear.synth],s,-1.82,.757,-1.05,A));
 const rack=o.gear.fx>1;s.group.add(prop(effects[o.gear.fx],s,rack?1.84:.98,rack?0:DESK,rack?-1.35:-1.40,rack?-.45:-.2));
 // Levyhylly vasemmalla seinällä: selkämyksiä sitä enemmän, mitä enemmän biisejä on julkaistu
 const X=-W+.24;for(const y of[.04,.44,.84])s.p.box(0x9a6236,X,y,-.35,.44,.04,1.5);for(const z of[-1.1,.40])s.p.box(0x9a6236,X,.44,z,.44,.86,.04);
 const n=min(56,20+o.tracks*3);for(let i=0;i<n;i++){const row=i%2,k=floor(i/2),h=.28+.06*r();s.p.box(tone([0xde7367,0x426b89,0xe8b04a,0x669e79,0x8a5ab8,0xf0e4cc][floor(r()*6)],.9),X+.02,.065+row*.40+h/2,-1.04+k*.049,.32,h,.040,r()<.1?.12:0)}
 s.group.add(prop(k=>lava(k,0,0,0,1.25),s,X+.02,.86,-.92));s.p.put(geo.cyl(1.1,9),0x4a9ab0,X,.95,.18,[.11,.18,.11]);for(let i=0;i<9;i++){const a=i*2.4,h=.30+.34*r();s.c.sheet(4,1,(u,v)=>[X+(.05+.34*u*u)*cos(a)*.7+(v-.5)*.09*sin(PI*min(1,u+.1))*sin(a),1.0+h*sin(u*1.9),.18+(.05+.34*u*u)*sin(a)+(v-.5)*.09*sin(PI*min(1,u+.1))*cos(a)],tone(0x3f9a5a,.8+.05*(i%6)))}
 // Sohva vieraalle, pienessä mökissä patja lattialla
 if(o.home){const c=o.home===2?0x3f7a5a:0xb8506a;for(let i=0;i<2;i++)s.p.box(tone(c,1+.06*i),-W+.50,.30,1.12+i*.76,.80,.22,.74);s.p.box(tone(c,.85),-W+.16,.56,1.50,.24,.66,1.62);for(const z of[.66,2.34])s.p.box(tone(c,.78),-W+.46,.36,z,.86,.44,.18);s.p.box(0x5a3a2a,-W+.48,.10,1.5,.78,.16,1.56);s.p.box(0xffc24a,-W+.36,.58,.98,.14,.34,.36,0,0,.28);s.p.box(0x7a5ad0,-W+.36,.58,2.02,.14,.34,.36,0,.2,.28)}
 else{s.p.box(0xe8dcc8,-W+.52,.12,1.5,.96,.20,1.9);s.p.box(0x4a7ab8,-W+.54,.23,1.85,.98,.06,1.24);s.p.box(0xf8f4ea,-W+.50,.27,.82,.56,.11,.36);s.p.box(0xc89a60,-W+.34,.26,2.95,.5,.5,.5,0,.2);s.p.box(0xd8b078,-W+.34,.515,2.95,.52,.012,.10,0,.2)}
 // Takka toisen laajennuksen jälkeen, sitä ennen patteri
 if(o.home===2){const z=.0;s.group.add(prop(k=>{const st=(x,y,q)=>tone(0x9a948e,.82+.24*abs(sin(x*13+y*17+q*9)));k.p.box(st,0,.45,0,1.05,.90,.55);k.p.box(st,0,1.75,-.06,.62,1.75,.42);k.p.box(0x7a4a2a,0,.94,.03,1.22,.09,.66);k.p.box(0x1c1218,0,.40,.27,.62,.52,.03);for(let i=0;i<3;i++)k.p.beam(0x6a4028,[-.22+i*.06,.19+i*.05,.31],[.22-i*.04,.21+i*.05,.33],.045,1,6);for(let i=0;i<5;i++){const f=k.move(-.16+i*.08,.24,.33,m=>{m.g.put(geo.cyl(.02,5),[0xff6a22,0xffa52c,0xffe25e][i%3],0,.12,0,[.06,.26,.03])});k.tick(t=>f.scale.set(1,.7+.4*sin(t*(7+i)+i*2),1))}},s,W-.30,0,.35,-PI/2))}
 else s.group.add(prop(k=>{for(let i=0;i<11;i++)k.p.box(0xf0ece4,-.45+i*.09,.40,0,.07,.56,.08);k.p.box(0xf0ece4,0,.70,0,1.0,.04,.10)},s,2.75,0,BACK+.14));
 // Ovi oikealla
 s.p.box(0xf0e4d0,W-.01,1.03,2.05,.06,2.12,1.04);s.p.box(0x3f7f74,W-.04,1.02,2.05,.06,2.02,.92);for(const y of[.55,1.45])s.p.box(0x35695f,W-.075,y,2.05,.02,.66,.66);s.p.put(geo.ball(1),0xffd23a,W-.10,1.0,1.70,.04);s.p.box(0xe8504a,W-.09,1.72,2.05,.02,.20,.42);letters(s.p,'EXIT',0xfff4d8,W-.105,1.72,2.05,.015,.01,-PI/2);
 // Kasvi, kitara ja naulakko oikealla takana
 s.p.put(geo.cyl(1.2,9),0xc8603a,2.95,.17,-1.55,[.17,.34,.17]);for(let i=0;i<13;i++){const a=i*2.4,h=.9+.75*r(),l=.30+.24*r();s.p.beam(0x4a7a3a,[2.95,.32,-1.55],[2.95+l*.6*cos(a),.32+h*.8,-1.55+l*.6*sin(a)],.012,.6,4);s.p.put(geo.ball(1),tone(0x4aa85a,.8+.05*(i%7)),2.95+l*cos(a),.32+h,-1.55+l*sin(a)*.8,[.13,.05,.19],.5*sin(a),-a,.5)}
 // Valosarja katossa: lamput seuraavat biisiä
 for(let i=0;i<26;i++){const u=i/25,x=-W+.1+u*(W*2-.2),y=TOP-.22-.13*sin(u*PI*4)**2,c=[0xffbf6d,0xff6497,0x91f6d2,0xffe491,0xa88aff][i%5];s.p.beam(0x1c1626,[x,y+.03,BACK+.22],[x+(W*2-.2)/25,TOP-.19-.13*sin((i+1)/25*PI*4)**2,BACK+.22],.005,1,3);const l=s.move(x,y,BACK+.22,k=>k.g.put(geo.ball(1),c,0,0,0,[.032,.044,.032]));s.tick((t,e)=>l.scale.setScalar(e.play>.5?((e.step+i)%4===0?1.35:.75):.95+.2*sin(t*.9+i*1.3)))}
 // Lattialamppu
 s.p.beam(0x2a2436,[-2.75,0,-1.72],[-2.75,1.55,-1.72],.018,1,6);s.p.put(geo.cyl(1,12),0x2a2436,-2.75,.02,-1.72,[.17,.04,.17]);s.c.put(geo.cyl(.55,14),0xffc870,-2.75,1.62,-1.72,[.24,.30,.24]);s.g.put(geo.ball(1),0xfff0c0,-2.75,1.56,-1.72,.07);
 // Ostetut kamat
 if(own.decks||own.ctrl){s.p.box(0x8a5a34,2.55,.74,-.75,1.0,.05,.46,0,-1.15);for(const [a,b] of[[-.42,-.18],[.42,-.18],[-.42,.18],[.42,.18]]){const c=cos(-1.15),d=sin(-1.15);s.p.beam(0x6a4028,[2.55+a*c+b*d,0,-.75-a*d+b*c],[2.55+a*c+b*d,.72,-.75-a*d+b*c],.026,1,5)}s.group.add(prop(own.decks?extras.decks:extras.ctrl,s,2.55,.765,-.75,-1.15))}
 if(own.pa)s.group.add(prop(extras.pa,s,-3.18,0,-1.72,.6));if(own.press)s.group.add(prop(extras.press,s,-W+.18,0,2.95,PI/2));if(own.smoke)s.group.add(prop(extras.smoke,s,1.35,0,-.35,.3));if(own.phones)s.group.add(prop(extras.phones,s,-1.72,1.42,BACK+.07,0));
 if(own.lights)for(const e of[-1,1]){s.p.box(0x1c1626,e*2.0,TOP-.18,BACK+.5,.62,.07,.09);s.g.box(0x8a5aff,e*2.0,TOP-.222,BACK+.5,.56,.012,.05)}
 // Säkkituoli vieraalle
 s.p.put(geo.ball(2),(x,y,z)=>RAIN[floor((Math.atan2(z-GUEST.z,x-GUEST.x)/TAU+.5)*10)%7],GUEST.x-.02,.21,GUEST.z+.02,[.36,.225,.36]);
 // Tuoli
 if(own.chair){s.p.put(geo.ball(2),0x2a7a74,0,.40,HERO.z,[.24,.085,.21]);s.p.beam(0xc8ccd4,[0,.08,HERO.z],[0,.36,HERO.z],.03,1,7);for(let i=0;i<5;i++){const a=i*TAU/5;s.p.beam(0xc8ccd4,[0,.10,HERO.z],[.24*cos(a),.05,HERO.z+.24*sin(a)],.018,1,5);s.p.put(geo.ball(0),DARK,.25*cos(a),.03,HERO.z+.25*sin(a),.032)}}
 else{s.p.box(0xe8504a,0,.22,HERO.z,.44,.36,.36);for(let i=0;i<4;i++)for(const e of[-1,1])s.p.box(0xb83a38,e*.222,.12+i*.08,HERO.z,.006,.035,.30);for(let i=0;i<4;i++)s.p.box(0xb83a38,0,.12+i*.08,HERO.z+.182,.36,.035,.006);s.p.box(0xffd84a,0,.415,HERO.z,.42,.045,.34)}
}
const DARK=0x2a2436,HERO={z:-.70},GUEST={x:-1.28,z:-.02};

// Kuva seinällä: kangas tai kuva ja kehys.
function hang(scene,junk,image,x,y,z,ry,w,h,frame){
 const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;const g=new T.PlaneGeometry(w,h),m=new T.MeshLambertMaterial({map,transparent:true}),o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);junk.push(map,g,m);
 if(frame!==undefined){const b=new T.BoxGeometry(w+.05,h+.05,.02),c=new T.MeshLambertMaterial({color:frame}),q=new T.Mesh(b,c);q.position.copy(o.position).addScaledVector(new T.Vector3(sin(ry),0,cos(ry)),-.013);q.rotation.y=ry;scene.add(q);junk.push(b,c)}
 return o;
}
// Mandalakangas seinälle: hehkuu, jos UV-valot on ostettu.
function tapestry(s,x,y,z,ry,R,n){s.u.inside(x,y,z,ry,()=>{for(let r=6;r>0;r--)for(let i=0;i<n*(r>2?2:1);i++){const k=n*(r>2?2:1),a=(i+(r%2)/2)*TAU/k,q=R*r/6;s.u.put(geo.ball(1),RAIN[(r+i%2*2)%7],q*.80*cos(a),q*.80*sin(a),.004*(7-r),[q*.27,q*.13,.004],0,0,a)}s.u.put(geo.disc(14),0xfff0b0,0,0,.034,R*.13)});s.c.box(0x3a2466,x-sin(ry)*.012,y,z-cos(ry)*.012,ry?.004:R*2.15,R*2.15,ry?R*2.15:.004)}

// Kameran paikka, josta läppärin ruutu osuu täsmälleen annettuun suorakaiteeseen (pikseleinä).
export function screenPose(rect,vw,vh,fov=38){
 const h=T.MathUtils.clamp(LID.w*rect.h/rect.w,.30,.52),k=max(rect.w/LID.w,rect.h/h),dist=vh/2/Math.tan(fov*PI/360)/k,up=new T.Vector3(0,cos(LID.tilt),-sin(LID.tilt)),n=new T.Vector3(0,sin(LID.tilt),cos(LID.tilt));
 const at=new T.Vector3(LID.x,LID.y,LID.z).addScaledVector(up,LID.pad+h/2),shift=[-(rect.x+rect.w/2-vw/2)/k,(rect.y+rect.h/2-vh/2)/k],pos=at.clone().addScaledVector(n,dist).addScaledVector(up,shift[1]);pos.x+=shift[0];
 return {pos,quat:new T.Quaternion().setFromEuler(new T.Euler(-LID.tilt,0,0)),fov,h};
}
// Projektiomuunnos: w × h -kokoinen elementti neljään kulmaan [x,y] (vasen ylä, oikea ylä, oikea ala, vasen ala).
export function warp(w,h,q){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d;
 return [(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1];
}
export const ease=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2;

export function dawRoom(o,{screen:image,hero:withHero=true,shadows=true}={}){
 const bulge=o.home===2?.10:0,scene=new T.Scene(),junk=[],camera=new T.PerspectiveCamera(42,1.5,.05,30);scene.background=new T.Color(blend(0x2a1c3c,0x120c20,o.night));
 const model=sculpt(s=>{shell(s,o);windowFrame(s,o);desk(s,o);furniture(s,o);if(o.own.deco)tapestry(s,-W+.03+bulge,1.78,1.5,PI/2,.62,9);tapestry(s,2.55,1.72,BACK+.02+bulge,0,.44,7);s.label=0}),view=sculpt(s=>outside(s,o));
 scene.add(model.root,view.root);
 // Läppärin kansi. Korkeus seuraa paneelin mittasuhteita (fit).
 const lid=new T.Group(),lidMat=new T.MeshLambertMaterial({color:0x35324a}),edge=[0,1,2,3].map(()=>new T.Mesh(new T.BoxGeometry(1,1,.022),lidMat)),glass=new T.PlaneGeometry(1,1);lid.position.set(LID.x,LID.y,LID.z);lid.rotation.x=-LID.tilt;
 const map=image?new T.CanvasTexture(image):null;if(map)map.colorSpace=T.SRGBColorSpace;const glow=new T.MeshBasicMaterial(map?{map}:{color:0x241a4a}),screen=new T.Mesh(glass,glow),back=new T.Mesh(new T.BoxGeometry(1,1,.02),lidMat);lid.add(screen,back,...edge);scene.add(lid);junk.push(lidMat,glass,glow,back.geometry,...edge.map(e=>e.geometry));if(map)junk.push(map);
 let H=0;function fit(h){if(abs(h-H)<1e-4)return;H=h;const p=LID.pad;screen.scale.set(LID.w,h,1);screen.position.set(0,p+h/2,0);back.scale.set(LID.w+p*2,h+p*2,1);back.position.set(0,p+h/2,-.013);
  [[0,p/2,LID.w+p*2,p],[0,p*1.5+h,LID.w+p*2,p],[-LID.w/2-p/2,p+h/2,p,h],[LID.w/2+p/2,p+h/2,p,h]].forEach(([x,y,w,k],i)=>{edge[i].position.set(x,y,-.004);edge[i].scale.set(w,k,1)});lid.updateMatrixWorld(true)}
 fit(.44);
 // Seinän kuvat: artistin logo ja viimeisimpien julkaisujen kannet
 if(o.logo)hang(scene,junk,o.logo,-2.28,1.98,BACK+.03+bulge,0,.86,.31,0xc8864a);
 o.covers.forEach((c,i)=>hang(scene,junk,c,-W+.035+bulge,1.42+.50*(i%2),-1.02+.52*floor(i/2),PI/2,.40,.40,[0xe8b04a,0x3a3448,0xc85a4a,0x4a9ab0][i%4]));
 // Valot
 const day=1-o.night,sky=new T.HemisphereLight(blend(0xfff2e0,0x9a8ae0,o.night),0x8a5a48,lerp(1.5,.74,o.night)),sun=new T.DirectionalLight(blend(0xfff0d0,0xffb878,o.night),lerp(1.5,.85,o.night)),lamp=new T.PointLight(0xffa850,lerp(1.6,5.2,o.night),5,1.6),table=new T.PointLight(0xff9a4a,lerp(.5,1.7,o.night),2.2,1.6),beam=new T.PointLight(0x9a8aff,.9,1.7,1.5);
 sun.position.set(-1.6,3.4,3.6);sun.target.position.set(.1,.5,-1);sun.castShadow=shadows;Object.assign(sun.shadow.camera,{left:-4.4,right:4.4,top:3.4,bottom:-3.2,near:.1,far:12});sun.shadow.mapSize.set(1536,1024);sun.shadow.normalBias=.02;lamp.position.set(-2.6,1.5,-1.45);table.position.set(-.95,1.18,-1.45);beam.position.set(0,1.12,-1.2);scene.add(sky,sun,sun.target,lamp,table,beam);
 model.root.traverse(m=>{if(m.isMesh&&m.geometry.boundingBox===null)m.geometry.computeBoundingBox()});
 for(const m of[...model.root.children])if(m.isMesh)m.castShadow=false; // seinät eivät varjosta huonetta
 const uv=o.own.lights?new T.PointLight(0x7a4aff,lerp(1,4.5,o.night),7,1.2):null;if(uv){uv.position.set(0,2.3,-1);scene.add(uv)}
 const fire=o.home===2?new T.PointLight(0xff7a2a,2.4,4,1.5):null;if(fire){fire.position.set(W-.8,.5,.35);scene.add(fire)}
 // Pelaaja ja vieras
 const hero=withHero?makeHero(scene,r=>({...r,gear:(r.gear||[]).filter(g=>g!=='bag'&&g[0]!=='reppu'&&g[0]!=='bag')})):null;if(hero){hero.actor.position.set(0,0,HERO.z);hero.actor.rotation.y=PI}
 let guest=null;if(o.guest){guest=folk(people[o.guest]?fromLook(null,o.guest):someone(seedOf(o.guest)));guest.root.position.set(GUEST.x,-guest.feet,GUEST.z);guest.root.rotation.y=2.35;scene.add(guest.root)}
 const env={play:0,beat:0,step:0,turn:0,night:o.night},eye=new T.Vector3(),goal=new T.Vector3(),path=new T.Vector3(),m4=new T.Matrix4(),qa=new T.Quaternion(),corner=new T.Vector3();
 let time=0,seen=-1,beatT=0,bp=0;
 // Yleiskuva: vapaa etuseinä, joten kapeakin ruutu mahtuu peruuttamaan.
 function wide(aspect,t,calm){const far=max(1,1.42/aspect),d=calm?0:1;eye.set(2.55+.06*sin(t*.21)*d,2.12+.03*sin(t*.17)*d,-1.0+3.9*min(1.5,far));if(aspect<1)eye.x=1.5;goal.set(aspect<1?-.05:-.12,1.14,-1.15);return {eye,goal,fov:aspect<1?56:47}}
 // k: 0 = huone, 1 = ruutu täyttää paneelin paikan.
 function pose(k,rect,vw,vh,calm){
  const a=wide(vw/vh,time,calm),b=screenPose(rect,vw,vh),e=ease(k),i=1-e;fit(b.h);m4.lookAt(a.eye,a.goal,camera.up);qa.setFromRotationMatrix(m4);
  path.set(.62,1.72,.05);camera.position.set(0,0,0).addScaledVector(a.eye,i*i).addScaledVector(path,2*i*e).addScaledVector(b.pos,e*e);camera.quaternion.copy(qa).slerp(b.quat,smooth(e,0,.92));camera.fov=lerp(a.fov,b.fov,e);camera.aspect=vw/vh;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(hero)hero.actor.visible=e<.55;
 }
 // Ruudun kulmat pikseleinä sivulle.
 function corners(vw,vh){lid.updateWorldMatrix(true,true);return [[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]].map(([x,y])=>{corner.set(x,y,0).applyMatrix4(screen.matrixWorld).project(camera);return [(corner.x+1)*vw/2,(1-corner.y)*vh/2]})}
 const spots={synth:[-1.82,1.12+.12*o.gear.synth,-1.0],mon:[.72,DESK+monitorHeight[o.gear.mon][1]+.22,-1.62],fx:o.gear.fx>1?[1.84,o.gear.fx>2?1.52:.98,-1.3]:[1.0,1.12,-1.38],shelf:[-W+.3,1.22,-.35]};
 function spot(id,vw,vh){corner.set(...spots[id]).project(camera);return {x:(corner.x+1)*vw/2,y:(1-corner.y)*vh/2,on:abs(corner.z)<1&&abs(corner.x)<1.02&&abs(corner.y)<1.02}}
 function update(dt,{play=false,step=0,bpm=145,calm=false}={}){
  time+=dt;const beat=60/bpm;env.play=play?1:0;if(play){if(step!==seen){if(step%4===0)beatT=0;seen=step}beatT+=dt;bp+=dt/beat;env.turn+=dt;env.step=step;env.beat=(calm?.4:1)*exp(-beatT*7)}else{env.beat=0;seen=-1}
  const slow=calm?.35:1;model.tick(time*slow,env);view.tick(time*slow,env);shared.time.value=time;shared.radius.value=0;shared.uv.value=o.own.lights?lerp(.25,.8,o.night):.04;
  if(fire)fire.intensity=2.2+(calm?0:.5*sin(time*9)+.3*sin(time*23));beam.intensity=.8+.35*env.beat;
  if(hero){const g=hero.rig;hero.animate(time,dt,0,PI,false,'sit',bp);if(g){const z=g.root.scale.x,tap=play?.012*sin(bp*PI*2):.010*max(0,sin(time*5.3))*max(0,sin(time*.7));g.root.rotation.x=.02+(play?.035*exp(-beatT*6)*(calm?.3:1):0);g.root.position.y=-g.feet+.02;g.reach.L={x:.15/z,y:(DESK+.10+tap)/z,z:.47/z};g.reach.R={x:-.15/z,y:(DESK+.10-tap)/z,z:.47/z}}}
  if(guest)guest.step(dt,0,'sit',.4,bp),guest.root.rotation.x=play?.05*exp(-beatT*6)*(calm?.3:1):0;
 }
 function dispose(){hero?.dispose();guest?.dispose();for(const j of junk)j.dispose();for(const m of[model.root,view.root])m.traverse(x=>{if(x.isMesh)x.geometry.dispose()});sun.shadow.dispose();scene.clear()}
 return {scene,camera,screen,map,pose,corners,spot,spots,update,dispose,env,get hero(){return hero},get guest(){return guest}};
}
