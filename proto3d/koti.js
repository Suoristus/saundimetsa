// Pelaajan mökin laajennukset (K111): vanha kivijalka → studiosiipi → yläparvi ja takka.
// Rakennusmalli home.glb pysyy samana, nämä osat rakennetaan sen kylkeen ja katolle.
// Mitat metreinä ovesta: x oikealle, z eteen. Oikea kylki jää vapaaksi myöhempää autotallia varten.
import * as T from './lib/three.module.js';
import {geo,letters,seeded} from './astra-kit.js';

const {sin,cos,PI,abs,floor}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const SNOW=0xeaf2fb,TRIM=0xf4ecdc,RED=0x86301f,ROOF=0x343b48,TIN=0x2f7f86,PINE=[0xe0a860,0xd89a52,0xe8b46e,0xcf9049];
const A=-6,B=-2.92,M=(A+B)/2,ZF=-.80,ZB=-4.35,EAVE=2.42,TOP=3.82; // siipi

// Harjakatto z-suuntaan: laatta kummallekin lappeelle, valkoiset tuulilaudat ja saumat.
function gable(s,x,half,eave,top,z0,z1,winter,over=.30,tin=ROOF){
 const drop=(top-eave)/half,e=half+over,low=top-drop*e,th=.10;
 for(const d of[-1,1]){
  const at=(u,v,h)=>[x+d*e*u,lerp(top,low,u)+h,lerp(z0,z1,v)];
  s.p.sheet(1,1,(u,v)=>at(u,v,th),tin);s.p.sheet(1,1,(u,v)=>at(u,v,0),tone(tin,.7));s.p.sheet(1,1,(u,v)=>at(1,v,th*u),TRIM);
  for(const z of[z0,z1])s.p.beam(TRIM,[x,top+.02,z],[x+d*(e+.02),low+.02,z],.075,1,4);
  const n=Math.round(abs(z1-z0)/.46);for(let i=1;i<n;i++){const z=lerp(z0,z1,i/n);s.p.beam(tone(tin,1.25),[x,top+th+.01,z],[x+d*e,low+th+.01,z],.022,1,4)}
  if(winter)s.p.sheet(6,8,(u,v)=>{const p=at(u*.97,.02+v*.96,th);p[1]+=.03+.13*sin(PI*Math.min(1,.12+u*.85))*(.85+.15*sin(v*19+d));return p},SNOW);
 }
 s.p.beam(winter?SNOW:tone(tin,1.35),[x,top+th+(winter?.10:.02),z0],[x,top+th+(winter?.10:.02),z1],winter?.12:.05,1,6);
}
// Pystylaudoitus, jonka yläreuna seuraa päätykolmiota.
function boards(s,x,half,y,eave,top,z,colors,n){
 for(let i=0;i<n;i++){const w=half*2/n,X=x-half+w*(i+.5),t=top-(top-eave)*abs(X-x)/half-.03;s.p.box(colors[(i*7+(i>>1))%colors.length],X,(y+t)/2,z,w*.95,t-y,.10)}
}
const stone=(q,k=1)=>tone([0x9a948e,0x87827e,0xaaa39a,0x7c7a80][q()*4|0],k*(.9+.2*q()));

// ---- 0: vanha kivijalka odottaa pihalla
function footing(s,q,winter,season){
 for(const [a,b,n] of[[[A,ZF],[B-.3,ZF],8],[[A,ZB],[B-.3,ZB],8],[[A,ZF],[A,ZB],8]])for(let i=0;i<=n;i++){
  const x=lerp(a[0],b[0],i/n)+.10*(q()-.5),z=lerp(a[1],b[1],i/n)+.10*(q()-.5),r=.20+.08*q();
  s.p.put(geo.ball(1),stone(q),x,.18,z,[r*1.15,.18,r],0,q()*3);if(winter)s.p.put(geo.dome(7),SNOW,x,.29,z,[r,.12,r*.9]);
 }
 // Lautapino pressun alla ja pukki: laajennus on ollut mielessä pitkään.
 for(let r=0;r<4;r++)for(let i=0;i<4;i++)s.p.box(PINE[(i+r)%4],-4.35,.16+r*.09,ZB+.85+i*.21,2.3-.12*(r%2),.075,.19);
 s.c.sheet(8,5,(u,v)=>[-5.35+1.25*u,.60+.02*sin(u*22+v*7)-.42*Math.max(0,abs(v-.5)*2-.72)/.28,ZB+.68+1.0*v],(u,v)=>winter?SNOW:tone(0x3f8fc0,.88+.2*abs(sin(u*15+v*9))));
 for(const e of[-1,1]){s.p.beam(0xb8854e,[-3.95+e*.34,.04,-1.9],[-3.95+e*.34,.62,-1.7],.028);s.p.beam(0xb8854e,[-3.95+e*.34,.04,-1.5],[-3.95+e*.34,.62,-1.7],.028)}s.p.box(0xc89a5e,-3.95,.64,-1.7,.92,.06,.09);
 if(winter)return s.p.put(geo.dome(9),SNOW,-3.95,.66,-1.7,[.42,.08,.07]);
 const c=season==='autumn'?[0xd89a3a,0xc87a30]:[0x6fae44,0x5a9a3c];
 for(let i=0;i<26;i++){const x=lerp(A+.3,B-.6,q()),z=lerp(ZB+1.3,ZF-.25,q()),h=.22+.34*q(),a=q()*TAU;if(abs(x+3.95)<.6&&abs(z+1.7)<.4)continue;
  s.p.sheet(1,2,(u,v)=>[x+(u-.5)*.09*(1-v)*cos(a)+.12*v*v*sin(a),h*v,z+(u-.5)*.09*(1-v)*sin(a)+.12*v*v*cos(a)],c[i%2]);
  if(i%3===0&&season!=='autumn')for(let j=0;j<4;j++)s.p.put(geo.ball(0),season==='spring'?0xffd84a:0xe85aa8,x+.12*sin(a),h+j*.07,z+.12*cos(a),.045-.006*j)}
}

// ---- 1: studiosiipi. Päädyssä pyörii vinyyli, ikkunassa hehkuvat koneet ja punainen lamppu palaa.
function wing(s,q,winter,season,log){
 for(let i=0;i<11;i++)s.p.put(geo.ball(1),stone(q),lerp(A+.05,B-.1,i/10),.23,ZF+.03,[.22,.23,.14],0,q()*3);
 for(let i=0;i<9;i++)s.p.put(geo.ball(1),stone(q),A,.23,lerp(ZB,ZF,i/8),[.14,.24,.24],0,q()*3);
 s.p.box(0x6f6a68,M,.20,(ZF+ZB)/2,B-A-.1,.40,ZF-ZB-.1);
 const w=(B-A)/2;
 if(log){ // hirsipinta: pyöreät hirret ja vaaleat päät
  for(let i=0;i<9;i++)s.p.beam(tone(PINE[i%4],.86),[A-.16,.52+i*.225,ZF-.03],[B,.52+i*.225,ZF-.03],.125,1,8);
  for(let i=0;i<9;i++){s.p.beam(tone(PINE[(i+2)%4],.80),[A,.52+i*.225,ZF+.14],[A,.52+i*.225,ZB],.125,1,8);s.p.put(geo.disc(9),0xf2d090,A,.52+i*.225,ZF+.145,.10)}
  for(let i=0;i<5;i++){const y=2.56+i*.235,h=(TOP-.10-y)/(TOP-EAVE)*w;if(h>.12)s.p.beam(tone(PINE[(i+1)%4],.86),[M-h,y,ZF-.03],[M+h,y,ZF-.03],.125,1,8)}
 }else{boards(s,M,w,.40,EAVE,TOP,ZF-.03,PINE,16);s.p.box(PINE[1],A+.03,1.40,(ZF+ZB)/2,.10,2.0,ZF-ZB)}
 s.p.box(PINE[3],M,1.40,ZB+.05,w*2,2.0,.10);boards(s,M,w,2.3,EAVE,TOP,ZB+.05,[PINE[3]],8);
 if(!log)for(const x of[A+.04,B-.05])s.p.box(TRIM,x,1.40,ZF+.02,.14,2.05,.14);
 gable(s,M,w,EAVE,TOP,ZF+.38,ZB-.18,winter,.30,TIN);
 // Iso studioikkuna: lämmin valo, koneiden siluetit ja kukkalaatikko
 const y=1.42,W=1.92,H=1.16,z=ZF+.10;
 s.p.box(TRIM,M,y,z,W+.20,H+.20,.12);s.g.sheet(6,4,(u,v)=>[M+(u-.5)*W,y+(v-.5)*H,z+.065],(u,v)=>new T.Color(0x5a2f86).lerp(new T.Color(0xffa860),.15+.75*Math.max(0,1-Math.hypot(u-.62,(v-.55)*.8)*1.7)).getHex());
 s.p.box(0x241c30,M-.46,y-.36,z+.075,.86,.07,.02);for(let i=0;i<9;i++)s.g.box(i%3===1?0x3a3048:0xfff4e0,M-.82+i*.09,y-.315,z+.08,.07,.03,.02);
 for(const e of[-1,1])s.p.box(0x241c30,M-.46+e*.30,y-.47,z+.075,.04,.2,.02);s.p.box(0x241c30,M+.60,y-.28,z+.075,.38,.60,.02);
 for(const [d,r] of[[-.12,.12],[.12,.07]])s.g.put(geo.disc(14),0x6ad8ff,M+.60,y-.28+d*-1,z+.088,r);
 const eq=[];for(let i=0;i<7;i++)eq.push(s.move(M-.78+i*.105,y+.02,z+.082,k=>k.g.box([0x7dff9a,0x7dff9a,0xffe26a,0xff7ab8][i%4],0,.5,0,.07,1,.01)));
 s.tick(t=>eq.forEach((o,i)=>{o.scale.y=.06+.30*abs(sin(t*2.6+i*1.3)*cos(t*1.1+i*.7))}));
 for(const x of[-.32,.32])s.p.box(TRIM,M+x*W/.98,y,z+.10,.055,H,.05);s.p.box(TRIM,M,y+.24,z+.10,W,.05,.05);
 s.p.box(0x9a5a34,M,y-H/2-.20,z+.17,W+.05,.17,.24);
 if(winter)s.p.put(geo.dome(10),SNOW,M,y-H/2-.13,z+.17,[W/2,.12,.14]);
 else for(let i=0;i<13;i++){const x=M-W/2+.08+i*(W-.16)/12,c=(season==='autumn'?[0xe8883a,0xb84a6a,0xf0c04a]:season==='spring'?[0xffe05a,0xb88af0,0xffffff]:[0xff5fa8,0xffd84a,0xff8a3a])[i%3];s.p.put(geo.ball(0),0x4f9a3e,x,y-H/2-.08,z+.18,[.09,.08,.09]);s.p.put(geo.ball(0),c,x,y-H/2+.01+.04*sin(i*3),z+.20,.055)}
 // Pyörivä vinyyli päätykolmiossa
 const Y=2.98,R=.44;s.p.put(geo.ring(.12,22),TRIM,M,Y,ZF+.10,[R*1.08,R*1.08,.5]);
 const disc=s.move(M,Y,ZF+.13,k=>{k.p.put(geo.disc(26),0x17141f,0,0,0,R);for(const r of[.62,.76,.90])k.p.put(geo.ring(.012,24),0x4a4458,0,0,.008,[R*r,R*r,.4]);k.p.put(geo.disc(14),0xff8a2a,0,0,.012,R*.42);k.p.put(geo.disc(8),0xfff0c8,R*.22,0,.018,R*.10);k.p.put(geo.disc(8),0x17141f,0,0,.02,R*.06);k.p.sheet(1,1,(u,v)=>{const a=.5+v*.5,r=lerp(.48,.96,u)*R;return[r*cos(a),r*sin(a),.012]},0x5a5470)});
 s.tick(t=>{disc.rotation.z=-t*1.4});
 // Äänityslamppu oikealla
 s.p.box(0x2a2436,B-.36,2.20,ZF+.14,.44,.20,.10);letters(s.g,'REC',0xfff4e0,B-.32,2.20,ZF+.20,.018,.02);
 const rec=s.move(B-.52,2.20,ZF+.20,k=>k.g.put(geo.ball(1),0xff3a3a,0,0,0,.045));s.tick(t=>rec.scale.setScalar(t%1.6<1?1:.45));
 // Käki kääntyy harjalla tuulen mukaan
 const bird=s.move(M,TOP+.10,ZF+.30,k=>{k.p.beam(0x3a3440,[0,0,0],[0,.62,0],.022);k.p.beam(0x3a3440,[-.34,.42,0],[.36,.42,0],.018);k.p.put(geo.cyl(0,4),0xd84a3a,.42,.42,0,[.07,.16,.07],0,0,-PI/2);k.p.put(geo.ball(1),0x7a8696,0,.70,0,[.20,.10,.08],0,0,.12);k.p.put(geo.ball(1),0x8a96a6,.20,.78,0,.075);k.p.put(geo.cyl(0,4),0xffc23a,.29,.77,0,[.022,.09,.022],0,0,-PI/2);k.p.box(0x6a7686,-.27,.68,0,.24,.03,.09,0,0,-.1)});
 s.tick((t,e)=>{bird.rotation.y=.5+.55*sin(t*.31)+(e.storm?.5:.16)*sin(t*1.7)});
}

// ---- 2: yläparvi pääkatolle, kivipiippu siipeen
function loft(s,q,winter,season,kit){
 const X=-.92,w=1.12,Z=-1.45,E=3.62,P=4.92;
 boards(s,X,w,2.72,E,P,Z,[RED,tone(RED,1.12),tone(RED,.92)],12);for(const e of[-1,1]){s.p.box(tone(RED,e>0?1.05:.85),X+e*(w-.05),3.10,-2.35,.10,1.06,1.8);s.p.box(TRIM,X+e*(w-.05),3.18,Z+.03,.13,.92,.13)}
 boards(s,X,w,3.4,E,P,-4.05,[tone(RED,.9)],6);gable(s,X,w,E,P,Z+.34,-4.25,winter,.26);
 // Parven ikkuna: yöllä pieni valo, kesällä räsymatto tuulettuu
 s.p.box(TRIM,X,3.72,Z+.08,1.02,.98,.10);s.g.sheet(4,4,(u,v)=>[X+(u-.5)*.84,3.72+(v-.5)*.80,Z+.14],(u,v)=>new T.Color(0x6a3a5a).lerp(new T.Color(0xffd890),.2+.8*Math.max(0,1-Math.hypot(u-.3,v-.6)*1.5)).getHex());
 s.p.box(TRIM,X,3.72,Z+.16,.05,.82,.04);s.p.box(TRIM,X,3.86,Z+.16,.86,.05,.04);s.p.box(TRIM,X,3.20,Z+.18,1.12,.06,.20);
 for(const e of[-1,1])s.c.sheet(4,3,(u,v)=>[X+e*(.42-.17*u*(.5+v)),4.09-.66*v,Z+.152+.012*sin(u*14)],(u,v)=>[0xff7ab8,0xffd86a,0x6ad8c8][floor(v*3)%3]);
 s.g.put(geo.ball(1),0xffe9a0,X-.17,3.74,Z+.17,.05);
 if(!winter){const R=[0xe8504a,0xffa53a,0xffdc52,0x5fbf62,0x4aa3dc,0x8a62cf,0xf4ecdc],m=s.move(X+.05,3.24,Z+.29,k=>k.c.sheet(3,14,(u,v)=>[(u-.5)*.62,-.78*v,.03*sin(v*5+u)],(u,v)=>R[floor(v*14)%7]));s.tick((t,e)=>{m.rotation.x=.05+(e.storm?.16:.05)*sin(t*1.5)})}
 else{const o=s.move(X,4.40,Z+.14,k=>{for(let i=0;i<5;i++){const a=i*TAU/5;k.g.put(geo.cyl(0,4),0xffc85a,.10*sin(a),.10*cos(a),0,[.055,.20,.04],0,0,-a)}k.g.put(geo.ball(1),0xfff0b0,0,0,.02,.06)});s.tick(t=>o.scale.setScalar(1+.05*sin(t*1.3)))}
 // Luonnonkivinen piippu ja savu
 const cx=M+.62,cz=-3.55;for(let i=0;i<9;i++)for(let j=0;j<4;j++){const a=j*PI/2+(i%2)*.7;s.p.put(geo.ball(1),stone(q),cx+.17*cos(a),2.95+i*.235,cz+.17*sin(a),[.23,.15,.23],0,a)}
 s.p.box(0x5a565e,cx,5.02,cz,.72,.09,.72);if(winter)s.p.put(geo.dome(9),SNOW,cx,5.06,cz,[.34,.12,.34]);s.p.box(0x2a2630,cx,5.08,cz,.32,.06,.32);
 kit.smoke(s,cx,5.15,cz,0xd9d6d2,season==='summer'?2:5);
 kit.bulbs(s,[X,P+.12,Z+.36],[M,TOP+.16,ZF+.36],.42,14);
}

// ---- Talkooviikko: telineet, tikkaat ja kyltti
function works(s,t){
 const c=0xd8a860;for(const x of[-5.8,-4.45,-3.1])for(const z of[-.52,-.02]){s.p.beam(c,[x,0,z],[x,2.95,z],.045,1,6)}
 for(const y of[1.05,2.10]){for(let i=0;i<3;i++)s.p.box(PINE[i],M,y,-.45+i*.18,3.1,.05,.165);s.p.beam(c,[-5.9,y+.46,.02],[-3.0,y+.46,.02],.028)}
 s.p.beam(c,[-5.8,.1,.0],[-4.45,1.9,.0],.028);s.p.beam(c,[-4.45,1.9,.0],[-3.1,.1,.0],.028);
 const L=[-2.40,.15,2.40,-.72];for(const e of[-1,1])s.p.beam(0xe8c080,[L[0]+e*.19,0,L[1]],[L[0]+e*.17,L[2],L[3]],.032);for(let i=1;i<8;i++){const k=i/8;s.p.beam(0xe8c080,[L[0]-.19,L[2]*k,lerp(L[1],L[3],k)],[L[0]+.19,L[2]*k,lerp(L[1],L[3],k)],.022)}
 s.p.put(geo.cyl(1.15,10),0x4f8fc0,-3.5,1.20,-.25,[.11,.22,.11]);s.p.put(geo.cyl(1.15,10),0xe8543f,-5.2,2.25,-.25,[.11,.22,.11]);
 // Vasara nousee ja laskee itsekseen: kylän tontut auttavat.
 const h=s.move(-4.2,2.62,-.40,k=>{k.p.beam(0x9a6236,[0,-.34,0],[0,.06,0],.026);k.p.box(0x5a6070,0,.08,0,.12,.11,.26)});s.tick(q=>{const k=(q*1.5)%1;h.rotation.x=k<.3?-1.1*(1-(k/.3)**2):-1.1*sin((k-.3)/.7*PI/2)});
 const text=t('TALKOOT','AT WORK'),w=text.length*.058*6+.16;s.p.inside(-4.4,0,.10,0,()=>{for(const e of[-1,1])s.p.beam(0x7a5236,[e*w*.36,0,0],[e*w*.36,.95,0],.035)});s.p.box(0x7a5236,-4.4,.88,.14,w+.12,.52,.05);s.p.box(0xffd24a,-4.4,.88,.165,w,.42,.05);letters(s.p,text,0x3a2436,-4.37,.88,.195,.058,.03);
}

// home = {level: 0–2, works: talkoot tällä viikolla}
export function extension(s,t,winter,season,home,kit){
 const q=seeded(41+home.level);
 if(home.level<1)footing(s,q,winter,season);else wing(s,q,winter,season,home.level>1);
 if(home.level>1)loft(s,q,winter,season,kit);
 if(home.works&&home.level>0)works(s,t);
}
