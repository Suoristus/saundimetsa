// K85: Käkiahon uudet pihat. Kertun tupa, Reiskan talo, Kaukon kalavaja, tanssilattia, kyykkäkenttä, kasvimaa, ilmoitustaulu, avanto ja niityn esineet.
// Sama muoto kuin yard.js: jokainen tekijä saa vahan (s), talven, vuodenajan ja siemenen. Origo on esineen maapiste, +z etelään. Mitat metreinä.
// Paikat ja estesolut: js/kyla.js (KY_TO, KY_ES, KY_BL).
import * as T from './lib/three.module.js';
import {geo,letters} from './astra-kit.js';
import {danced} from './plots.js';

const {sin,cos,PI,abs,min,max,floor,round,sqrt}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k,fr=x=>x-floor(x),pw=(x,e)=>Math.sign(x)*abs(x)**e;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),SNOW=0xeaf2fb,WHITE=0xfff6e4,GLOW=0xffd98a;
const cap=(k,x,y,z,w,h,d)=>k.put(geo.dome(10),SNOW,x,y,z,[w,h,d]);
const puffs=(s,n,x,y,z,{size=.16,rise=1.1,rate=.5,color=0xdcd8d2,drift=.45}={})=>{for(let i=0;i<n;i++){const o=s.move(x,y,z,k=>k.p.put(geo.ball(1),color,0,0,0,1));s.tick(t=>{const k=fr(t*rate+i/n);o.position.set(x+drift*k*k,y+rise*k,z-.2*k);o.scale.setScalar(size*(.25+1.1*k)*(1-k*k)+.001)})}};
const bush=(k,c,x,y,z,r,q,fine=1)=>{for(let i=0;i<6;i++){const a=i*G;k.put(geo.ball(fine),tone(c,.84+.3*q()),x+r*.55*cos(a)*(i?1:0),y+r*.30*(q()-.2),z+r*.55*sin(a)*(i?1:0),r*(.55+.25*q()))}};
// Ikkuna: puitteet, valo, ristikko ja kaksi pitsiverhoa. Seinä voi osoittaa etelään (ry 0) tai itään (ry π/2).
function pane(s,x,y,z,w,h,ry=0,{frame=WHITE,lace=true,light=GLOW}={}){
 for(const k of [s.p,s.g])k.inside(x,y,z,ry,()=>{
  if(k===s.g){k.box(light,0,0,.02,w,h,.03);return}
  for(const e of[-1,1]){k.box(frame,e*(w/2+.04),0,.04,.09,h+.17,.07);k.box(frame,0,e*(h/2+.04),.04,w+.17,.09,.07)}
  k.box(frame,0,0,.05,.045,h,.04);k.box(frame,0,h*.12,.05,w,.045,.04);k.box(tone(frame,.9),0,-h/2-.10,.09,w+.26,.05,.14);
  if(lace)for(const e of[-1,1])k.sheet(4,4,(u,v)=>[e*lerp(w*.48,w*(.05+.36*v),u),h*(.5-.86*v)-.02*abs(sin(u*9)),.045],(u,v)=>v>.8?0xffffff:0xf2ecff);
 });
}
const pelargoni=(s,x,y,z,w,q,winter,ry=0)=>s.p.inside(x,y,z,ry,()=>{const k=s.p;k.box(0x8a5a34,0,0,0,w,.14,.18);if(winter)return k.box(SNOW,0,.09,0,w*.96,.06,.17);for(let i=0;i<7;i++){const u=(i/6-.5)*w*.86;k.put(geo.ball(1),tone(0x4f9a3a,.85+.3*q()),u,.12,0,[.09,.09,.10]);k.put(geo.ball(1),i%3?0xe8324a:0xff8ab0,u+.02,.20+.05*(i%2),.03,.055)}});

// ---- Kertun tupa: punamultainen mökki, jonka katto on virkattu isoäidinneliöistä. Savupiipulla on pipo.
function kerttula(s,winter,season,q){
 const k=s.p,RED=[0xb4402e,0xa63a2a,0xc04a36],W=2.05,ZF=-1.05,ZB=-3.85,H=2.12,R=3.85,zm=(ZF+ZB)/2,D=(ZF-ZB)/2;
 for(let i=0;i<13;i++)k.put(geo.ball(1),tone(0x9a96a0,.85+.3*q()),-W+i*.342,.12,ZF+.02,[.21,.15,.15],0,i);for(let i=0;i<9;i++)k.put(geo.ball(1),tone(0x9a96a0,.85+.3*q()),W+.02,.12,ZB+i*.35,[.15,.15,.21],0,i);
 for(let i=0;i<9;i++)k.box(RED[i%3],0,.32+i*.215,zm,2*W+(i%2?.035:0),.212,2*D+(i%2?.035:0));
 for(const e of[-1,1])k.sheet(1,8,(u,v)=>[e*(W+.01),H+.06+v*(R-H-.10),zm+(u-.5)*2*D*(1-v)],(u,v)=>RED[floor(v*8)%3]);
 for(const x of[-W,W])for(const z of[ZF,ZB])k.box(WHITE,x,1.18,z,.17,1.96,.17);k.box(WHITE,W+.02,H+.04,zm,.07,.12,2*D);k.box(WHITE,0,H+.02,ZF+.02,2*W,.12,.07);
 // Katto: 8 × 4 neliötä lapetta kohden, reunassa simpukkapitsi
 const C=[0xf2b632,0xe8547a,0x3f9fc8,0x6ab04c,0xb46ad0,0xf0803a],LX=W+.46,LZ=D+.52,at=(e,x,v)=>[x,R+.06-v*(R-H+.42)-.05*sin(PI*v)+.03*sin(x*2.1),zm+e*LZ*v];
 const wool=(u,v)=>{const a=fr(u*8),b=fr(v*4),i=floor(u*8),j=floor(v*4),d=max(abs(a-.5),abs(b-.5))*2,n=i*5+j*3;if(winter&&v<.60+.07*sin(u*23))return SNOW;return d>.7?0xfff2d8:d>.3?C[n%6]:C[(n+2+i%2)%6]};
 for(const e of[-1,1]){k.sheet(48,24,(u,v)=>{const p=at(e,lerp(-LX,LX,u),v);p[1]+=.13;return p},wool);k.sheet(12,1,(u,v)=>at(e,lerp(-LX,LX,u),v),0x7a4a34);
  k.sheet(64,2,(u,v)=>{const p=at(e,lerp(-LX,LX,u),1);return[p[0],p[1]+.13-v*(.12+.09*abs(sin(u*PI*16))),p[2]+e*.02]},(u,v)=>v>.5?0xe8547a:0xfff2d8);
  for(const x of[-LX,LX])k.sheet(1,8,(u,v)=>{const p=at(e,x,v);return[x,p[1]+.13*u,p[2]]},(u,v)=>floor(v*16)%2?0xe8547a:0xfff2d8)}
 k.tube(winter?SNOW:0xe8547a,[[-LX,R+.20,zm],[0,R+.23,zm],[LX,R+.20,zm]],.07,.07,6,8);
 // Piippu ja pipo, jota kahvinkeiton höyry nostelee
 for(let y=0;y<6;y++)for(const [x,z] of[[-.14,-.12],[.14,-.12],[-.14,.12],[.14,.12]])k.box(tone(0xb06a50,.85+.3*q()),-1.05+x,R-.42+y*.17,zm+.42+z,.27,.155,.23);
 const pipo=s.move(-1.05,R+.66,zm+.42,h=>{h.p.sheet(18,6,(u,v)=>{const a=u*TAU,r=.36*cos(v*PI/2*.96)**.7;return[r*cos(a),.05+.44*sin(v*PI/2),r*sin(a)]},(u,v)=>v<.34?0xfff2d8:floor(v*6)%2?0x3f9fc8:0xf2b632);h.p.put(geo.ring(.24,18),0xfff2d8,0,.05,0,[.34,.34,.42],PI/2);h.p.put(geo.ball(1),0xe8547a,0,.55,0,.12);h.p.put(geo.ball(0),0xff8ab0,.04,.60,.04,.08)});
 s.tick(t=>{const p=max(0,sin(t*2.1))**6;pipo.position.y=R+.66+.20*p;pipo.rotation.z=.16*p*sin(t*.7);pipo.rotation.y=.2*sin(t*.4)});puffs(s,4,-1.05,R+.78,zm+.42,{size:.17,rate:.33,rise:1.3});
 // Kuisti: portaat, tolpat ja oma pieni neliökatto
 for(let i=0;i<8;i++)k.box(i%2?0xc8965c:0xd8a870,-.91+i*.26,.26,-.66,.25,.07,.82);k.box(0xb8804a,0,.12,-.16,1.5,.12,.30);for(const e of[-1,1]){k.beam(WHITE,[e*.95,.05,-.30],[e*.95,1.95,-.30],.06,1,8);k.beam(WHITE,[e*.95,.95,-.30],[e*.95,.95,-1.0],.035);for(let i=0;i<3;i++)k.beam(WHITE,[e*.95,.30,-.45-.2*i],[e*.95,.93,-.45-.2*i],.018,1,4)}
 for(const e of[-1,1])k.sheet(12,12,(u,v)=>[e*lerp(0,1.18,u),2.62-.62*u-.03*sin(PI*u),lerp(-1.1,-.12,v)],(u,v)=>{if(winter)return SNOW;const a=fr(u*2),b=fr(v*2),d=max(abs(a-.5),abs(b-.5))*2;return d>.7?0xfff2d8:d>.3?C[(floor(u*2)+floor(v*2)*2+(e>0?1:3))%6]:0xfff2d8});
 k.put(new T.CircleGeometry(.52,3,PI/2),0xfff2d8,0,2.10,-.16,[1.6,.62,1]);k.put(geo.ball(1),0xe8547a,0,2.18,-.12,.07);
 // Ovi: sininen, sydänikkuna, kranssi talvella
 k.box(WHITE,0,1.14,ZF+.03,.96,1.86,.07);k.box(0x3f8fb8,0,1.12,ZF+.07,.80,1.72,.05);for(const x of[-.2,0,.2])k.box(0x357ca0,x,.80,ZF+.10,.03,.95,.02);for(const e of[-1,1])s.g.put(geo.disc(10),GLOW,e*.07,1.60,ZF+.105,.10);s.g.put(new T.CircleGeometry(.16,3,-PI/2),GLOW,0,1.53,ZF+.105,1);k.put(geo.ball(1),0xf2b632,.30,1.08,ZF+.13,.045);
 if(winter){k.put(geo.ring(.26,16),0x2f7a3a,0,1.58,ZF+.14,[.22,.22,.3]);k.put(geo.ball(1),0xe8324a,0,1.36,ZF+.18,.06)}
 for(const e of[-1,1]){pane(s,e*1.48,1.42,ZF+.02,.62,.72);pelargoni(s,e*1.48,.94,ZF+.16,.80,q,winter)}pane(s,W+.03,1.42,zm,.74,.72,PI/2);pelargoni(s,W+.18,.94,zm,.92,q,winter,PI/2);
 s.g.put(geo.disc(14),GLOW,W+.045,2.86,zm,.21,0,PI/2);k.put(geo.ring(.16,16),WHITE,W+.05,2.86,zm,[.23,.23,.3],0,PI/2);
 // Lankakerä portaiden vieressä: katto on yhä kesken
 k.put(geo.ball(2),(x,y,z)=>tone(0xe8547a,.80+.32*abs(sin(x*19+y*27)*cos(z*23))),1.72,.34,-.34,.34);for(let i=0;i<4;i++)k.put(geo.ring(.045,18),0xff8ab0,1.72,.34,-.34,.335,i*.8,i*1.1);k.tube(0xe8547a,[[1.95,.55,-.30],[2.35,.9,-.45],[2.42,1.5,-.55],[LX-.03,H-.18,zm+LZ-.02]],.018,.018,4,14);
 for(const e of[-1,1])k.beam(0xc8a878,[1.70+e*.26,.12,-.12+e*.1],[1.74-e*.10,.86,-.42],.018,1,5);
 // Karviaispensaat ja kukkamaa vasemmalla
 for(const [x,z] of[[-1.75,-.45],[-2.25,-.95]]){if(winter){cap(k,x,0,z,.38,.34,.34);continue}bush(k,season==='autumn'?0xc8862a:0x4f8f3a,x,.30,z,.40,q);for(let i=0;i<9;i++)k.put(geo.ball(0),season==='autumn'?0xb03a5a:0xb8d86a,x+.36*cos(i*G),.26+.05*(i%5),z+.36*sin(i*G),.045)}
 if(!winter)for(let i=0;i<14;i++){const x=2.32+.12*sin(i*3),z=-3.7+i*.19,h=.34+.3*q(),c=[0xff7ab8,0xffffff,0xb87aff,0xffd84a][i%4];k.beam(0x5a9a34,[x,0,z],[x+.04,h,z],.016,.6,3);k.put(geo.ball(1),c,x+.04,h+.03,z,[.075,.06,.075])}
}

// ---- Reiskan talo: rintamamiestalo, joka kurtistaa kulmiaan. Katolla kuulotorvi osoittaa sinun studioosi.
function reiskala(s,winter,season,q){
 const k=s.p,W=1.80,ZF=-1.10,ZB=-4.0,H=2.35,R=4.65,zm=(ZF+ZB)/2,Y=[0xd2bf7c,0xc8b472,0xdcca8a],GR=0x3f6a4a;
 k.box(0x9a96a0,0,.16,zm,2*W+.12,.32,ZF-ZB+.12);k.box(Y[1],0,(H+.32)/2,zm,2*W,H-.32,ZF-ZB);
 for(let i=0;i<=14;i++)k.box(Y[i%3],-W+i*2*W/14,(H+.32)/2,ZF+.015,.19,H-.34,.05);for(let i=0;i<=10;i++)k.box(Y[i%3],W+.015,(H+.32)/2,ZB+i*(ZF-ZB)/10,.05,H-.34,.21);
 for(const z of[ZF+.02,ZB])k.sheet(14,8,(u,v)=>[(u-.5)*2*W*(1-v),H+v*(R-H-.08),z],(u,v)=>Y[floor(u*14)%3]);
 // Peltikatto saumoineen
 for(const e of[-1,1]){k.sheet(4,12,(u,v)=>[e*lerp(0,W+.38,u),R+.10-u*(R-H+.42)-.04*sin(PI*u),lerp(ZF+.42,ZB-.25,v)],(u,v)=>winter&&u<.8?SNOW:tone(GR,floor(v*12)%2?1:1.13));k.sheet(4,1,(u,v)=>[e*lerp(0,W+.38,u),R+.10-.14*v-u*(R-H+.42)-.04*sin(PI*u),ZF+.42],WHITE);
  if(!winter)for(let i=0;i<=6;i++)k.sheet(3,1,(u,v)=>[e*lerp(.03,W+.37,u),R+.13+.04*v-u*(R-H+.42)-.04*sin(PI*u),lerp(ZF+.40,ZB-.23,i/6)],tone(GR,.75))}
 // Kasvot: silmäikkunat, vihaiset kulmakarvat, silmäpussit ja viiksikatos suuoven päällä
 for(const e of[-1,1]){pane(s,e*.74,2.52,ZF+.03,.60,.50,0,{lace:false});k.box(GR,e*.72,2.98,ZF+.16,.92,.17,.20,0,0,e*.34);k.box(tone(GR,1.25),e*.72,3.05,ZF+.17,.88,.05,.21,0,0,e*.34);k.tube(tone(Y[1],.72),[[e*.42,2.13,ZF+.10],[e*.74,2.03,ZF+.13],[e*1.06,2.13,ZF+.10]],.035,.035,5,8);
  k.tube(GR,[[0,1.86,ZF+.36],[e*.40,1.94,ZF+.44],[e*.82,1.72,ZF+.42],[e*1.02,1.44,ZF+.36]],.115,.05,7,12);k.beam(GR,[e*.6,1.84,ZF+.40],[e*.6,1.55,ZF+.05],.03)}
 k.put(geo.ball(2),0xe0a080,0,2.18,ZF+.16,[.17,.24,.18]); // nenä on lyhty
 k.box(WHITE,0,1.02,ZF+.05,.98,1.50,.06);k.box(0x8a3a30,0,1.00,ZF+.09,.82,1.38,.05);for(let i=0;i<3;i++)k.box(tone(0x8a3a30,.8),0,.56+i*.42,ZF+.12,.66,.05,.02);k.put(geo.ball(1),0xd8b04a,.31,.98,ZF+.15,.045);k.box(0xa8a4ac,0,.13,ZF+.42,1.3,.26,.62);k.box(0xb8b4bc,0,.05,ZF+.86,1.5,.10,.32);
 // Verho liikahtaa: joku katsoo
 const peek=s.move(.74,2.46,ZF+.055,h=>{h.p.put(geo.ball(1),0x3a3040,0,0,0,[.12,.15,.02]);h.p.box(0xf0e6c8,-.16,.02,0,.12,.46,.015)});s.tick(t=>{const c=fr(t/11);peek.position.x=.74+.24*(c<.35?1:c<.42?1-(c-.35)/.07:c<.72?0:c<.76?(c-.72)/.04:1)});
 pane(s,W+.04,1.40,zm+.35,.66,.70,PI/2);
 // Kuulotorvi kääntyy sinne, missä jumputetaan
 k.beam(0x6a6470,[0,R,zm+.5],[0,R+.62,zm+.5],.06);
 const horn=s.move(0,R+.72,zm+.5,h=>{const prof=[[0,.05],[.25,.07],[.5,.12],[.72,.22],[.9,.40],[1.0,.56]];h.p.sheet(16,5,(u,v)=>{const p=prof[round(v*5)],a=u*TAU;return[p[0]*1.05-.2,p[1]*sin(a),p[1]*cos(a)]},(u,v)=>tone(0xd8a83a,.8+.35*abs(sin(u*PI*8))));h.p.put(geo.ring(.06,18),0xf0cc6a,.85,0,0,.56,0,PI/2);h.p.tube(0xb08a2a,[[-.2,0,0],[-.42,-.02,0],[-.46,-.3,0],[-.12,-.5,.0]],.05,.04,6,8)});
 s.tick(t=>{const b=max(0,sin(t*TAU*140/60/4))**3;horn.rotation.y=-.10+.28*sin(t*.31);horn.rotation.z=.10+.06*b;horn.scale.setScalar(1+.05*b)});
 for(let y=0;y<5;y++)for(const [x,z] of[[-.13,-.12],[.13,-.12],[-.13,.12],[.13,.12]])k.box(tone(0xa85a44,.85+.3*q()),-.9+x,R-.95+y*.19,ZB+.7+z,.25,.17,.23);puffs(s,4,-.9,R+.10,ZB+.7,{size:.2,rate:.25,rise:1.5});
 // Kieltokyltti, puutarhatonttu korvatulpat korvissa ja klapipino
 k.beam(0x7a5236,[-1.55,0,-.35],[-1.55,1.15,-.35],.045);k.box(WHITE,-1.55,1.10,-.30,.74,.42,.05,0,0,.05);letters(k,'HYS',0xc03a2a,-1.55,1.10,-.26,.036,.02);
 k.put(geo.cyl(.75,10),0x4a6ab0,1.55,.20,-.42,[.17,.40,.15]);k.put(geo.ball(1),0xf0b890,1.55,.48,-.42,.13);k.put(geo.cyl(.05,10),0xd2403a,1.55,.74,-.44,[.15,.40,.15],-.12);k.put(geo.ball(1),0xffffff,1.55,.40,-.33,[.12,.13,.08]);for(const e of[-1,1])k.put(geo.ball(1),0xffb52e,1.55+e*.14,.49,-.42,.05);
 for(let r=0;r<4;r++)for(let i=0;i<9-r%2;i++){const z=ZB+.35+i*.20+(r%2)*.1;k.put(geo.cyl(1,7),0x8a5a38,W+.30,.12+r*.17,z,[.095,.40,.095],0,0,PI/2);k.put(geo.disc(7),i%3?0xe8c48a:0xd8a868,W+.505,.12+r*.17,z,.088,0,PI/2)}if(winter)k.box(SNOW,W+.3,.76,ZB+1.15,.44,.09,1.8);
}

// ---- Omenapuu, jonka alaoksat hirvi on syönyt tasan omalta korkeudeltaan
function omenapuu(s,winter,season,q){const k=s.p,L=season==='autumn'?0xb8a03a:season==='spring'?0xf4d8e4:0x5a9a3a;
 k.tube(0x7a5a44,[[0,0,0],[.10,.7,.04],[-.04,1.4,0],[.06,2.0,.02]],.19,.12,7,10);for(let i=0;i<5;i++){const a=i*G,h=.7+.2*i;k.tube(0x8a6a50,[[0,h,0],[.28*cos(a),h+.12,.28*sin(a)],[.40*cos(a),h+.14,.40*sin(a)]],.06,.045,5,5);k.put(geo.disc(6),0xe8c898,.42*cos(a),h+.14,.42*sin(a),.05,0,PI/2-a)}
 for(let i=0;i<5;i++){const a=i*G+.4;k.tube(0x7a5a44,[[0,1.85,0],[.5*cos(a),2.2,.5*sin(a)],[.9*cos(a),2.45+.2*q(),.9*sin(a)]],.08,.03,5,6)}
 if(winter){for(let i=0;i<4;i++){const a=i*1.7,x=.8*cos(a),z=.8*sin(a),o=s.move(x,2.35,z,h=>{h.p.beam(0x6a5a4a,[0,0,0],[0,-.35,0],.008,1,3);h.p.put(geo.ball(1),0xc8a05a,0,-.46,0,.12);h.p.put(geo.ball(0),0x3a5ab0,.10,-.40,.05,[.07,.06,.09])});s.tick(t=>{o.rotation.z=.12*sin(t*1.3+i)})}for(let i=0;i<5;i++)cap(k,.6*cos(i*G),2.4,.6*sin(i*G),.24,.10,.18)}
 else{for(let i=0;i<15;i++){const a=i*G,d=.22+.075*i;k.put(geo.ball(1),tone(L,.82+.34*q()),d*cos(a),2.38+.42*(1-d*d*.55)+.12*q(),d*sin(a)*.95,[.42,.32,.40])}k.put(geo.cyl(1,16),tone(L,.74),0,2.12,0,[1.14,.06,1.08]); // tasainen purureuna
  if(season==='autumn'){for(let i=0;i<14;i++){const a=i*G;k.put(geo.ball(1),i%3?0xd8342a:0xf0c040,(.4+.055*i)*cos(a),2.15+.05*(i%4),(.4+.055*i)*sin(a)+.12,.085)}for(let i=0;i<4;i++)k.put(geo.ball(1),0xc83a2a,.6*cos(i*2+1),.07,.6*sin(i*2+1),.075)}}
 for(let i=0;i<10;i++){const a=i*TAU/10,b=(i+1)*TAU/10,r=.86;k.beam(0xb09068,[r*cos(a),0,r*sin(a)],[r*cos(a),.78,r*sin(a)],.035,.8,5);if(i!==2)for(const y of[.28,.60])k.beam(0xc8a878,[r*cos(a),y,r*sin(a)],[r*cos(b),y+.02,r*sin(b)],.022,1,4)}}

// ---- Kaukon kalavaja: katto on nurin käännetty vene
function kalavaja(s,winter,season,q){
 const k=s.p,W=1.62,ZF=-.62,ZB=-2.62,H=1.78,zm=(ZF+ZB)/2,B=[0x9a9088,0x8a8078,0xa89c90,0x7e766e];
 for(let i=0;i<13;i++)k.box(B[floor(q()*4)],-W+.125+i*.249,H/2+.05,ZF,.235,H-.05+.06*q(),.07);for(let i=0;i<8;i++)k.box(B[floor(q()*4)],W,H/2+.05,ZB+.125+i*.25,.07,H-.05+.06*q(),.235);k.box(0x5a524c,0,H/2,zm-.05,2*W-.1,H,ZF-ZB-.12);
 for(const x of[-W,W])for(const z of[ZF,ZB])k.beam(0x6a5a4a,[x,0,z],[x,H+.1,z],.085,.9,7);
 // Vene: limilaudat, valkoinen ja sininen reunalauta, köli ja evä
 const bw=v=>1.42*Math.pow(max(0,1-abs(v)**2.6),.7)+.03,keel=v=>1.02-.34*abs(v)**4,rim=v=>H-.04-.10*abs(v)**2.4;
 const roof=s.move(0,0,zm,h=>{const p=h.p;for(const e of[-1,1])for(let i=0;i<6;i++){const c=i===5?0xf6efdc:i===4?0x2f7fa8:[0x4a3428,0x563c2e,0x42302a][i%3];p.sheet(1,22,(u,vv)=>{const v=vv*2-1,a=(i+u)/6*PI/2;return[v*2.36,rim(v)+keel(v)*pw(cos(a),.86)+.02*(1-u),e*(bw(v)+.03*u)*pw(sin(a),.82)]},(u,vv)=>winter&&i<3?SNOW:tone(c,.92+.14*abs(sin(vv*37+i*5))))}
  p.tube(winter?SNOW:0x2f7fa8,Array.from({length:9},(_,i)=>{const v=i/4-1;return[v*2.38,rim(v)+keel(v)+.04,0]}),.055,.055,6,20);p.plate([-.02,0,.30,0,.24,.30,.10,.34],.05,0xe8543f,-2.2,H+.72,0)});roof.rotation.z=.015;
 k.box(0x4a3a34,0,.86,ZF+.05,1.02,1.62,.05);for(const e of[-1,1]){for(let i=0;i<2;i++)k.box(tone(0x3f7f8a,.9+.15*i),e*(.14+i*.24),.86,ZF+.09,.22,1.54,.05);k.box(0x2f5a64,e*.26,.42,ZF+.125,.46,.07,.02);k.box(0x2f5a64,e*.26,1.30,ZF+.125,.46,.07,.02)}
 // Kalan muotoinen ikkuna ja nimikyltti
 s.g.put(geo.disc(16),GLOW,-.02,1.02,ZF+.13,[.17,.10,1]);s.g.put(new T.CircleGeometry(.12,3,PI),GLOW,.20,1.02,ZF+.13,[.8,1,1]);k.put(geo.ball(0),0x2a2430,-.11,1.04,ZF+.15,.018);
 k.box(0xd8b47a,0,1.88,ZF+.30,1.5,.36,.06);letters(k,'KALA',0x2f5a78,0,1.88,ZF+.34,.044,.02);for(const e of[-1,1])k.beam(0x6a6470,[e*.6,2.05,ZF+.30],[e*.6,2.25,ZF+.05],.012,1,3);
 // Verkko itäseinällä ja kohot
 for(let i=0;i<9;i++){const z=ZB+.10+i*.23;for(const e of[-1,1])k.tube(0xb8c8b0,[[W+.07,1.62,z],[W+.12,1.0-.1*sin(i),z+e*.18],[W+.08,.42+.06*(i%3),z+e*.30]],.009,.009,3,5)}k.tube(0xe0cda0,[[W+.08,1.62,ZB+.05],[W+.10,1.54,zm],[W+.08,1.62,ZF-.05]],.022,.022,5,8);for(let i=0;i<8;i++)k.put(geo.ball(1),[0xe8543f,0xffffff,0xffc83a][i%3],W+.13,1.60-.06*sin(PI*i/7),ZB+.12+i*.25,[.065,.085,.065]);
 // Savustuspönttö ja kalat kuivumassa räystään alla
 k.put(geo.cyl(1,14),0x3a3640,-1.22,.52,-.16,[.26,.72,.26]);for(const y of[.30,.74])k.put(geo.ring(.07,14),0x6a6470,-1.22,y,-.16,[.265,.265,.4],PI/2);k.put(geo.cyl(.3,14),0x4a4650,-1.22,.95,-.16,[.28,.16,.28]);k.beam(0x3a3640,[-1.22,1.0,-.16],[-1.22,1.28,-.16],.05);k.box(0xe8a04a,-1.22,.26,.10,.16,.10,.02);s.g.box(0xff9a3a,-1.22,.26,.112,.11,.06,.01);puffs(s,5,-1.22,1.30,-.16,{size:.16,rate:.38,rise:1.3,color:0xc8ccd2});
 for(const [x,c] of[[.82,0x9ab8c8],[1.08,0xd8a05a],[1.34,0x9ab8c8]]){const o=s.move(x,1.70,ZF+.20,h=>{h.p.beam(0xe0cda0,[0,0,0],[0,-.10,0],.008,1,3);h.p.put(geo.ball(1),c,0,-.28,0,[.075,.19,.035]);h.p.put(new T.CircleGeometry(.11,3,PI/2),tone(c,.8),0,-.50,0,[.8,.8,1]);h.p.put(geo.ball(0),0x1a1426,.02,-.17,.03,.014)});s.tick(t=>{o.rotation.z=.10*sin(t*1.5+x*5)})}
 // Radio laatikon päällä: sama taajuus vuodesta 1988
 k.box(0xb08050,1.22,.18,-.16,.52,.36,.36);k.box(0xc83a3a,1.22,.50,-.16,.40,.26,.16);k.put(geo.disc(12),0x3a3040,1.13,.50,-.075,.085);k.box(0xf6ead0,1.31,.55,-.075,.13,.07,.01);k.beam(0xb8bcc8,[1.38,.62,-.16],[1.60,1.02,-.22],.008,1,3);
 for(let i=0;i<2;i++){const o=s.move(0,0,0,h=>{h.g.put(geo.ball(0),0xffe07a,0,0,0,[.055,.04,.02]);h.g.box(0xffe07a,.045,.08,0,.016,.17,.016)});s.tick(t=>{const c=fr(t*.35+i/2);o.position.set(1.25+.12*sin(c*7+i),.70+.62*c,-.10);o.scale.setScalar(sin(PI*c)+.001)})}
}

// ---- Dekokatos tanssipaikan yllä keväästä syksyyn: tähtikangas neljän pylvään varassa, sienilamppu ja valonauha.
// Kamera katsoo kaakosta 35 asteen kulmassa. Kangas on niin korkealla, että se peittää niittyä lavan takana eikä tanssijoita tai soittajaa.
const MASTS=[[-3.65,5.5,-1.75],[-3.45,6.0,1.25],[3.25,5.0,2.45],[3.35,5.3,-1.45]]; // lounas, kaakko (sivussa, ettei se osu tanssiparin eteen), koillinen, luode. Malli on käännetty itään.
const NEON=[0xff5fa8,0xffd84a,0x5fe0ff,0xa8ff6a,0xff8a2a,0xc88aff];
const wire=(s,A,B,sag,n,r=.07,L=NEON)=>{const at=u=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u)-sag*4*u*(1-u),lerp(A[2],B[2],u)];for(let i=0;i<n;i++){const a=at(i/n),c=at((i+1)/n);s.p.beam(0x3a3440,a,c,.011,1,3);if(i){s.g.put(geo.ball(1),L[i%L.length],a[0],a[1]-r*1.3,a[2],[r,r*1.35,r]);s.p.put(geo.cyl(1,5),0x3a3440,a[0],a[1]-.005,a[2],[.03,.05,.03])}}};
function dekokatos(s,winter,season,q){
 const k=s.p;s.yaw=PI/2;
 // Pylväät nauhoineen ja harusköydet
 const PEG=[[-3.80,-3.1],[-3.60,2.9],[4.5,3.5],[4.5,-2.5]];
 MASTS.forEach(([x,y,z],i)=>{k.beam(0xd9b27c,[x*.985,0,z*.985],[x,y+.12,z],.075,.72,8);k.put(geo.cyl(.8,8),0x6a4a34,x*.985,.07,z*.985,[.20,.14,.20]);for(let j=0;j<9;j++)s.u.put(geo.cyl(1,8),NEON[(j+i)%6],lerp(x*.985,x,j/9),.55+j*(y-1)/9,z,[.082-.0022*j,.20,.082-.0022*j]);
  s.u.put(geo.ball(1),NEON[i],x,y+.24,z,.13);k.beam(0xe8dcc0,[x,y-.05,z],[PEG[i][0],.05,PEG[i][1]],.012,1,3);k.beam(0x6a4a34,[PEG[i][0],0,PEG[i][1]],[PEG[i][0]*1.01,.24,PEG[i][1]*1.01],.035,.6,5)});
 // Kahdeksan kärkeä: neljä pylväissä, neljä valonauhan keskellä
 const TIP=[],C=[-.05,6.15,.30];MASTS.forEach((a,i)=>{const b=MASTS[(i+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2-.30,(a[2]+b[2])/2];TIP.push(a.map((n,j)=>j===1?n-.08:n*.95),m.map((n,j)=>j===1?n+.02:n*.97));wire(s,a,b,.30,10,.055);k.beam(0xe8dcc0,a,TIP[i*2],.014,1,3)});
 const edge=u=>{const m=u*8,i=floor(m)%8,f=m-floor(m),a=TIP[i],b=TIP[(i+1)%8],w=1-.24*Math.pow(sin(PI*f),.85);return[0,1,2].map(j=>j===1?lerp(a[1],b[1],f)+.16*sin(PI*f):lerp(a[j],b[j],f)*w)};
 const cloth=(u,v)=>{const e=edge(u%1),r=lerp(.05,1,v);return[lerp(C[0],e[0],r),lerp(C[1],e[1],r)-.42*sin(PI*r)*(1-.3*r),lerp(C[2],e[2],r)]};
 // Kuosi: aurinko, liekit, terälehdet ja silmät
 const dye=(u,v)=>{const m=u*8,p=abs(fr(m)-.5)*2,tip=round(m)%8,ray=abs(fr(u*16)-.5)*2;
  if(v>.955)return 0xffe07a;if(v>.90)return 0xff4f9a;
  if(v<.12)return 0xffe95a;if(v<.17)return fr(u*24)<.5?0xff5fa8:0xffe95a;
  if(v<.21+.17*ray)return 0xff8a1e;if(v<.27+.19*ray)return 0xf0348a;if(v<.31+.20*ray)return 0x7a2ad8;
  const h=(v-.60)/.31,d=Math.hypot(h,(1-p)*2.1);
  if(d<.16)return 0x1a1038;if(d<.36)return 0xfff6c8;if(d<.56)return tip%2?0x2ad0ff:0xffb81e;if(d<.80)return tip%2?0x1a7af0:0xff5a2a;if(d<.98)return tip%2?0x5fffc0:0xffe95a;
  return fr(u*48+floor(v*22)*.5)<.16?0xa8ff6a:0x34147a};
 s.u.sheet(128,26,cloth,dye);s.u.put(geo.ball(1),0xffe95a,C[0],C[1]+.06,C[2],[.22,.10,.22]);
 // Sienilamppu ja sen ympärillä kiertävät helmet
 const mob=s.move(0,C[1]-.15,C[2],h=>{h.p.beam(0x3a3440,[0,0,0],[0,-.72,0],.012,1,3);h.u.put(geo.dome(14),0xff3f4f,0,-1.02,0,[.44,.34,.44]);h.g.put(geo.cyl(.8,10),0xfff0c0,0,-1.16,0,[.17,.34,.17]);h.p.put(geo.disc(14),0xffe0c8,0,-1.02,0,.43,PI/2);for(let i=0;i<9;i++){const a=i*G,e=.35+.75*(i/9);h.g.put(geo.ball(0),0xfff6e4,.44*sin(e)*cos(a),-1.02+.34*cos(e),.44*sin(e)*sin(a),.052)}
  for(let i=0;i<8;i++){const a=i*TAU/8,x=.82*cos(a),z=.82*sin(a);h.p.beam(0x3a3440,[0,-.30,0],[x,-.62,z],.008,1,3);h.p.beam(0x3a3440,[x,-.62,z],[x,-.80-.14*(i%2),z],.008,1,3);h.g.put(geo.ball(1),NEON[i%6],x,-.88-.14*(i%2),z,.062)}});
 s.tick((t,e)=>{const w=e?.storm?2.2:1;mob.rotation.set(.035*w*sin(t*.9),t*.22,.03*w*sin(t*.7+1))});
}

// ---- Talvella tanssipaikka on lumen alla. Yhdet askelmerkit alkavat keskeltä ja päättyvät keskelle.
function lumipiha(s,winter,season,q){
 const b=s.boards,edge=u=>danced(u*TAU,.75);
 b.sheet(64,7,(u,v)=>{const [x,z]=edge(u%1);return[(x-62)*v,.016+.03*sin(PI*min(1,v*1.02))*(.6+.4*sin(u*40+v*9)),(z-39)*v]},(u,v)=>tone(0xd4e4f4,.965+.05*q()));
 for(const [x,,z] of MASTS){s.p.put(geo.cyl(.9,8),0x7a5236,x*.985,.13,z*.985,[.10,.26,.10]);s.p.put(geo.ball(1),SNOW,x*.985,.03,z*.985,[.34,.13,.30]);cap(s.p,x*.985,.25,z*.985,.13,.09,.13)} // katoksen pylväät on purettu talveksi, jalat jäivät
 for(let i=0;i<26;i++){const a=i*TAU/26,R=1.75*sin(a/2),A=a*1.5+.4,x=.4+R*cos(A),z=R*sin(A),h=A+PI/2+(i%2?.10:-.10),o=(i%2?1:-1)*.11,X=x+o*cos(A),Z=z+o*sin(A);for(const [d,w,l] of[[.06,.075,.13],[-.12,.055,.065]])b.put(geo.disc(9),0x93abc8,X+cos(h)*d,.062,Z+sin(h)*d,[l,w,1],-PI/2,-h)}
}

// ---- Tanssilattia: levitetään katoksen alle vain tanssiviikoiksi. Etukulmassa hengittävä haitari ja kyltti
function tanssilattia(s,winter,season,q){
 const k=s.p,b=s.boards,HW=3.0,HD=1.8;s.yaw=PI/2; // etureuna itään, kuten lavalla
 for(let r=0;r<14;r++){let x=-HW;while(x<HW-.05){const w=min(HW-x,1.1+1.3*q());b.box(tone([0xd8a464,0xc8935a,0xe0b074][floor(q()*3)],.94+.1*q()),x+w/2,.05,-HD+.13+r*.257,w-.02,.045,.243);x+=w}}
 for(const e of[-1,1]){k.box(0x8a5a38,0,.04,e*(HD+.05),HW*2+.2,.10,.10);k.box(0x8a5a38,e*(HW+.05),.04,0,.10,.10,HD*2+.1)}
 b.put(geo.disc(28),0xb8763a,0,.075,0,1.12,-PI/2);for(let i=0;i<16;i++){const a=i*TAU/16;b.put(new T.CircleGeometry(1.06,2,a-.17,.34),i%2?0xf2c14a:0xe89a3a,0,.079,0,1,-PI/2)}b.put(geo.disc(18),0x7a4a30,0,.083,0,.40,-PI/2);b.put(geo.disc(16),0xd2404a,0,.087,0,.30,-PI/2);
 // Lyhtynarut katoksen pylväästä pylvääseen (ei lavan puolella)
 const L=[0xffd36a,0xff8ac8,0x7fe0ff,0xb8ff8a],P=MASTS.map(([x,,z])=>[x*.99,3.05,z*.99]);
 wire(s,P[0],P[1],.30,7,.095,L);wire(s,P[1],P[2],.42,11,.095,L);wire(s,P[2],P[3],.30,7,.095,L);
 // Kyltti: haitarin palje viuhkana, TANSSIT-kirjaimet
 k.box(0x7a5236,-2.35,.34,HD+.62,.08,.68,.08);k.box(0x7a5236,-1.25,.34,HD+.62,.08,.68,.08);k.box(0x5a3a2c,-1.8,.62,HD+.64,1.72,.46,.07);k.box(0x2a1c34,-1.8,.62,HD+.68,1.58,.34,.03);letters(s.g,'TANSSIT',0xffe07a,-1.8,.62,HD+.705,.030,.02);
 const fan=s.move(-1.8,.86,HD+.62,h=>{h.p.sheet(24,1,(u,v)=>{const i=round(u*24),a=PI*i/24,r=lerp(.14,.78,v);return[r*cos(a),r*sin(a),(i%2?.09:-.09)*v]},u=>[0xd2404a,0xfff0d0][floor(u*24)>>1&1]);for(let i=1;i<8;i++){const a=PI*i/8;h.g.put(geo.ball(0),L[i%4],.83*cos(a),.83*sin(a),.02,.036)}h.p.put(new T.CircleGeometry(.17,14,0,PI),0xd8a83a,0,0,.10,1)});
 s.tick((t,e)=>{const a=sin(t*(e.night>.3?1.9:.7));fan.scale.set(1+.05*a,1-.03*a,1-.35*a);fan.rotation.z=.02*a});
 // Penkki, kahvipannu ja mukit
 k.box(0xb8804a,1.75,.40,HD+.62,1.7,.06,.32);for(const e of[-1,1])k.box(0x8a5a38,1.75+e*.7,.19,HD+.62,.08,.38,.28);k.put(geo.cyl(.8,10),0x3f8fc8,1.25,.53,HD+.62,[.10,.20,.10]);k.put(geo.ball(0),0x2a2430,1.25,.66,HD+.62,.025);for(let i=0;i<3;i++)k.put(geo.cyl(1,8),[0xffffff,0xffc83a,0xe8543f][i],1.6+i*.24,.47,HD+.60+.06*(i%2),[.045,.08,.045]);
}

// ---- Kyykkäkenttä: hiekka, neliö, heittoviiva ja karttuteline
function kyykkakentta(s,winter,season,q){
 const k=s.p,b=s.boards,sand=winter?0xd4e4f4:0xe0c48c;
 b.sheet(26,10,(u,v)=>[lerp(-5.1,5.1,u)+.10*sin(v*17)*(u===0||u===1?1:0),.012,lerp(-1.95,2.05,v)+.12*sin(u*29)*(v===0||v===1?1:0)],()=>tone(sand,.95+.09*q()));
 for(const x of[1.2,4.4])b.box(WHITE,x,.022,0,.07,.03,3.26);for(const z of[-1.6,1.6])b.box(WHITE,2.8,.022,z,3.26,.03,.07);b.box(0xd2503c,-4.4,.022,0,.09,.03,2.0);for(let i=0;i<3;i++)b.put(geo.disc(3),0xd2503c,-3.5+i*.5,.028,0,[.13,.10,1],-PI/2,0,-PI/2);
 // Teline: kartut, kyykkälaatikko ja kyltti
 for(const e of[-1,1])k.beam(0x7a5236,[-3.0+e*.85,0,-2.55],[-3.0+e*.85,1.05,-2.55],.05);k.beam(0x8a6240,[-3.9,.62,-2.50],[-2.1,.62,-2.50],.035);k.box(0xd8b47a,-3.0,1.16,-2.52,1.96,.40,.06);letters(k,'KYYKKÄ',0x7a3a2a,-3.0,1.14,-2.47,.045,.02);if(winter)k.box(SNOW,-3,1.40,-2.52,1.96,.09,.12);
 for(let i=0;i<4;i++){const x=-3.6+i*.36;k.beam(0xc8965c,[x,.03,-2.22],[x+.03,.86,-2.50],.055,.8,8);k.beam(0x8a4a34,[x+.02,.62,-2.42],[x+.03,.90,-2.51],.042,.95,8)}
 k.box(0x8a5a38,-1.55,.16,-2.42,.72,.32,.46);for(let i=0;i<8;i++)k.put(geo.cyl(1,9),i%3?0xe8c890:0xd8a868,-1.80+(i%4)*.17,.38+.05*(i>3),-2.52+.18*(i>3),[.075,.17,.075],.3*(i%3),i,.4*(i%2));
 // Katsomotukki ja pistetaulu
 k.beam(0x8a6240,[1.4,.24,-2.5],[4.2,.24,-2.5],.20,1,9);for(const x of[1.4,4.2])k.put(geo.disc(9),0xe8c890,x+(x>2?.005:-.005),.24,-2.5,.19,0,x>2?PI/2:-PI/2);for(const x of[1.9,3.7])k.box(0x6a4a34,x,.06,-2.5,.24,.14,.50);if(winter)k.box(SNOW,2.8,.46,-2.5,2.7,.08,.26);
 if(!winter)for(const [x,z] of[[-5.2,-1.2],[5.3,1.4],[4.9,-2.1]])for(let i=0;i<7;i++){const a=i*G;k.beam(0x6aa03a,[x+.12*cos(a),0,z+.12*sin(a)],[x+.24*cos(a),.24+.1*q(),z+.24*sin(a)],.014,.3,3)}
}

// ---- Ilmoitustaulu: laput, katos ja käki, joka kukkuu väärään aikaan
function ilmoitustaulu(s,winter,season,q){
 const k=s.p;for(const e of[-1,1]){k.beam(0x7a5236,[e*.70,0,0],[e*.70,1.86,0],.065,.9,7);k.put(geo.ball(1),0x9a96a0,e*.70,.05,.02,[.17,.10,.17])}k.box(0x8a5a38,0,1.22,-.01,1.42,.98,.08);k.box(0xd8a86a,0,1.22,.04,1.28,.84,.03);
 [[-.44,1.42,.30,.24,0xfff8ea,.06],[-.08,1.44,.26,.30,0xffe07a,-.05],[.30,1.40,.34,.24,0x8ad8f0,.04],[-.42,1.04,.28,.30,0xff9ac0,-.07],[-.04,1.02,.34,.22,0xfff8ea,.03],[.36,1.02,.24,.30,0xb8e88a,.08]].forEach(([x,y,w,h,c,a],i)=>{k.box(c,x,y,.065,w,h,.012,0,0,a);for(let j=0;j<3;j++)k.box(0x5a5468,x-.02,y+h*.22-j*h*.2,.074,w*(.7-.14*j),.018,.004,0,0,a);k.put(geo.ball(0),[0xd2404a,0x3f8fc8,0xffb52e][i%3],x,y+h*.40,.085,.028)});
 for(const e of[-1,1])k.sheet(3,8,(u,v)=>[e*lerp(0,.98,u),2.30-.42*u,lerp(-.36,.40,v)],(u,v)=>winter?SNOW:tone(0xa8503a,.86+.12*(floor(v*8)%2)+.1*(floor(u*3)%2)));k.put(new T.CircleGeometry(.62,3,PI/2),0xc8925a,0,1.99,.30,[1.12,.44,1]);
 k.box(0x7a4a30,0,2.50,.02,.44,.42,.36);for(const e of[-1,1])k.box(winter?SNOW:0x4a7a4a,e*.16,2.79,.02,.42,.06,.48,0,0,-e*.72);k.put(geo.disc(14),0x2a1c20,0,2.50,.205,.13);k.put(geo.ring(.14,14),0xf2c14a,0,2.50,.21,.145);
 const bird=s.move(0,2.48,.12,h=>{h.p.put(geo.ball(1),0x8a94a4,0,0,0,[.085,.09,.13]);h.p.put(geo.ball(1),0x9aa4b4,0,.09,.09,.07);h.p.put(geo.cyl(.05,5),0xf2b632,0,.09,.19,[.022,.09,.022],PI/2);for(const e of[-1,1])h.p.put(geo.ball(0),0x1a1426,e*.045,.11,.13,.014);for(let i=0;i<3;i++)h.p.box(0xe8ecf4,0,-.03+i*.03,.115-.01*i,.10,.012,.02)});
 s.tick(t=>{const c=fr(t/13)*13,out=c<2.6?min(1,c*5)*min(1,(2.6-c)*5):0;bird.position.z=.10+.26*out;bird.position.y=2.48+.03*out*abs(sin(c*TAU*.8));bird.rotation.x=.25*out*max(0,sin(c*TAU*.8))});
}

// ---- Kasvimaa: 0 multa, 1 taimet, 2 kasvusto, 3 sato, 4 lumi. Nurkassa variksenpelätin kuulokkeet päässä.
function plot(s,winter,season,q,v,kind){
 const k=s.p,b=s.boards;b.sheet(14,8,(u,w)=>[lerp(-2.25,2.25,u),.02,lerp(-.95,1.05,w)],()=>winter?tone(SNOW,.97+.04*q()):tone(0x5a3e2c,.86+.3*q()));
 for(let i=0;i<30;i++){const u=i/30,p=u<.35?[lerp(-2.35,2.35,u/.35),-1.02]:u<.5?[2.38,lerp(-1,1.1,(u-.35)/.15)]:u<.85?[lerp(2.35,-2.35,(u-.5)/.35),1.12]:[-2.38,lerp(1.1,-1,(u-.85)/.15)];k.put(geo.ball(1),winter&&i%2?SNOW:tone(0x9a96a0,.82+.34*q()),p[0],.07,p[1],[.17,.12,.13],0,i)}
 if(!winter)for(let r=0;r<3;r++)k.sheet(16,3,(u,w)=>[lerp(-2.0,2.0,u),.02+.12*sin(PI*w)*(.9+.12*sin(u*37+r)),-.62+r*.64+(w-.5)*.44],()=>tone(0x6b4a34,.84+.3*q()));
 for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=-1.8+i*.45+.04*sin(i*7+r),z=-.62+r*.64;if(winter||!v||v===4)continue;
  if(v===1){for(const e of[-1,1])k.put(geo.ball(0),tone(0x7ac04a,.9+.2*q()),x+e*.055,.19,z,[.065,.022,.04],0,e*.4,e*.4);k.beam(0x9ad06a,[x,.10,z],[x,.19,z],.012,1,3);continue}
  if(kind==='porkkana'){for(let j=0;j<5;j++){const a=j*TAU/5+i;k.tube(tone(0x4f9a34,.85+.3*q()),[[x,.12,z],[x+.10*cos(a),.36,z+.10*sin(a)],[x+.20*cos(a),.46,z+.20*sin(a)]],.016,.008,3,4);k.put(geo.ball(0),0x6ab84a,x+.18*cos(a),.46,z+.18*sin(a),[.07,.04,.07])}if(v===3)k.put(geo.cyl(.8,8),0xf08a2a,x,.17,z,[.07,.13,.07])}
  else if(kind==='kurpitsa'){if(i%2)continue;for(let j=0;j<4;j++){const a=j*G+i+r;k.put(geo.disc(7),tone(0x4f8a34,.8+.35*q()),x+.24*cos(a),.24+.05*j,z+.16*sin(a),.17,-PI/2+.3*cos(a),0,.3*sin(a))}
   if(v===3){const R0=.19+.07*q();for(let j=0;j<8;j++){const a=j*TAU/8;k.put(geo.ball(1),tone(0xf08a24,j%2?1:.88),x+R0*.42*cos(a),.06+R0*.8,z+R0*.42*sin(a),[R0*.62,R0*.82,R0*.62])}k.tube(0x5a7a34,[[x,.06+R0*1.5,z],[x+.03,.12+R0*1.7,z],[x+.09,.13+R0*1.8,z]],.026,.018,5,4)}else if(i%4===0)k.put(geo.ball(1),0xffc02e,x+.1,.32,z+.12,[.08,.05,.08])}
  else{bush(k,v===3?0x8a9a3a:0x4f8f3a,x,.22,z,.21,q,0);if(v===2&&i%2)for(let j=0;j<4;j++)k.put(geo.ball(0),j?0xffffff:0xffd84a,x+(j?.05*cos(j*2):0),.42,z+(j?.05*sin(j*2):0),.034);if(v===3&&i%2)for(let j=0;j<3;j++)k.put(geo.ball(1),0xd8a860,x+.13*cos(j*2.1),.10,z+.20+.05*sin(j*2),[.075,.06,.065])}
 }
 // Lapio, kastelukannu ja pelätin
 if(!winter){k.beam(0xb8804a,[2.05,.12,-.72],[2.22,1.10,-.90],.024);k.box(0x8a92a0,2.02,.14,-.69,.20,.28,.03,.18,0,-.1);k.put(geo.cyl(.86,12),0x3f8fc8,-2.05,.17,.86,[.14,.24,.14]);k.tube(0x3f8fc8,[[-1.93,.14,.86],[-1.76,.24,.86],[-1.68,.34,.86]],.022,.02,5,5);k.put(geo.ring(.12,10),0x357ca0,-2.05,.31,.86,[.10,.10,.12])}
 const crow=s.move(-1.95,0,-.80,h=>{const p=h.p;p.beam(0x7a5236,[0,0,0],[0,1.55,0],.035);p.beam(0x7a5236,[-.55,1.12,0],[.55,1.12,0],.028);p.put(geo.cyl(.66,10),0x4a6ab0,0,.92,0,[.24,.56,.17]);for(const e of[-1,1]){p.put(geo.cyl(.8,8),0x4a6ab0,e*.34,1.12,0,[.075,.40,.075],0,0,PI/2);for(let j=0;j<5;j++)p.beam(0xe8c84a,[e*.52,1.12,0],[e*(.66+.02*j),1.06+.03*j,.05*(j-2)],.010,1,3)}p.box(0xd2503c,.02,.92,.165,.12,.12,.02,0,0,.2);p.put(geo.ball(1),0xf0dca8,0,1.52,0,[.17,.19,.16]);for(const e of[-1,1]){p.put(geo.ball(0),0x2a2430,e*.065,1.55,.145,.022);p.put(geo.cyl(1,10),0xe8324a,e*.18,1.52,0,[.075,.07,.075],0,0,PI/2)}p.put(geo.ring(.11,14,PI),0x2a2430,0,1.54,0,[.19,.21,.3]);p.put(geo.cyl(1,14),0xd8b050,0,1.68,0,[.28,.03,.28]);p.put(geo.cyl(.8,12),0xe0ba5a,0,1.76,0,[.16,.16,.16]);if(winter)cap(p,0,1.82,0,.18,.09,.18)});
 s.tick(t=>{crow.rotation.z=.05*sin(t*TAU*140/60/4);crow.rotation.y=.35+.08*sin(t*.6)});
 if(winter){k.beam(0x7a5236,[1.5,0,.1],[1.5,1.5,.1],.03);for(let i=0;i<14;i++){const a=i*G;k.beam(tone(0xe0b850,.85+.3*q()),[1.5+.03*cos(a),.95,.1+.03*sin(a)],[1.5+.20*cos(a),1.42+.1*q(),.1+.20*sin(a)],.014,.6,3)}k.put(geo.ring(.2,10),0xd2404a,1.5,1.0,.1,[.06,.06,.1],PI/2)}
}

export const pihat={
 kerttula,reiskala,omenapuu,kalavaja,dekokatos,lumipiha,tanssilattia,kyykkakentta,ilmoitustaulu,
 // Avanto: sahattu reikä, jäälohkareet, tikkaat, höyry, pyyhe ja lyhty
 img69(s,winter,season,q){const k=s.p,b=s.boards;b.box(0x9ac4dc,0,.030,0,1.86,.02,1.44);b.box(0x123248,0,.044,0,1.52,.012,1.10);for(const [x,z,w,d] of[[0,-.60,1.66,.13],[0,.60,1.66,.13],[-.81,0,.13,1.10],[.81,0,.13,1.10]])k.box(0xc4e4f2,x,.055,z,w,.07,d);
  for(let i=0;i<5;i++)k.box(tone(0xb0dcf0,.92+.12*q()),-1.35-.12*(i%2),.17+.27*floor(i/2),-.62+.46*(i%2),.46,.26,.40,0,.3*(i%3),0);for(const e of[-1,1]){k.beam(0xc8965c,[e*.22+.2,.02,-.66],[e*.22+.2,.92,-.80],.035);k.beam(0xc8965c,[e*.22+.2,.90,-.80],[e*.22+.2,.62,-1.06],.030)}for(let i=0;i<3;i++)k.beam(0xe0b070,[-.02,.10+i*.24,-.67-.035*i],[.42,.10+i*.24,-.67-.035*i],.026);
  for(let i=0;i<2;i++){const o=s.move(0,.056,0,h=>h.p.put(geo.ring(.035,20),0x7ab8d4,0,0,0,1,PI/2));s.tick(t=>{const c=fr(t*.35+i/2);o.scale.set(.10+.50*c,1,.08+.36*c);o.visible=c<.85})}puffs(s,6,0,.08,0,{size:.30,rate:.22,rise:1.1,color:0xeef6ff,drift:.3});
  k.beam(0x7a5236,[1.25,0,-.55],[1.25,1.25,-.55],.04);k.box(0xe8543f,1.25,.86,-.50,.42,.52,.04);for(const y of[.72,.86,1.0])k.box(0xffffff,1.25,y,-.475,.42,.05,.01);k.box(0x3a3440,1.25,1.32,-.55,.16,.03,.16);s.g.put(geo.ball(1),0xffc85a,1.25,1.22,-.42,.07);for(const e of[-1,1]){k.put(geo.ball(1),0xd2404a,1.15+e*.10,.07,-.20,[.06,.06,.12]);k.put(geo.cyl(1,8),0xfff2d8,1.15+e*.10,.14,-.26,[.05,.10,.05])}},
 heinaseivas(s,winter,season,q){const k=s.p;k.beam(0x8a6a4a,[0,0,0],[.03,2.05,0],.035);k.sheet(14,9,(u,v)=>{const a=u*TAU,r=.62*Math.pow(1-v,.55)*(1+.14*sin(a*5+v*9))+.03;return[r*cos(a),.16+1.62*v,r*sin(a)]},()=>tone(season==='autumn'?0xd8b45a:0xc8c05a,.8+.36*q()));for(let i=0;i<16;i++){const a=i*G,r=.56;k.beam(0xe0c870,[r*cos(a),.35,r*sin(a)],[(r+.14)*cos(a),.06,(r+.14)*sin(a)],.012,.5,3)}if(q()>.6)k.put(geo.ball(1),0x3a3a48,.03,2.12,0,[.08,.09,.13])},
 heinakuorma(s,winter,season,q){const k=s.p;k.put(geo.cyl(1,20),()=>tone(0xd8b85a,.82+.32*q()),0,.62,0,[.62,1.15,.62],0,0,PI/2);for(const e of[-1,1]){for(let i=1;i<6;i++)k.put(geo.ring(.05,18),tone(0xc8a44a,.8+.09*i),e*.58,.62,0,.10*i,0,PI/2);}for(const x of[-.3,0,.3])k.put(geo.ring(.02,20),0xf4f0e0,x,.62,0,.625,0,PI/2);k.put(geo.ball(1),0x7a5236,.1,1.30,.1,[.12,.10,.09]);k.put(geo.ball(1),0x7a5236,.19,1.40,.14,.065)},
 kukkaketo(s,winter,season,q){const k=s.p;for(let i=0;i<34;i++){const a=i*G,d=.18*sqrt(i)*1.25,x=d*cos(a),z=d*sin(a)*.8,h=.22+.26*q(),kind=i%5;k.beam(0x6aa844,[x,0,z],[x+.05*sin(i),h,z],.013,.6,3);if(kind===0)for(let j=0;j<6;j++)k.put(geo.ball(0),j<3?0x8a5ae0:0xc88aff,x+.05*sin(i),h-.02+j*.05,z,[.05-.006*j,.035,.05-.006*j]);else{const c=[0,0xffffff,0xffd84a,0xff6a8a,0x5a8aff][kind];for(let j=0;j<5;j++)k.put(geo.ball(0),c,x+.05*sin(i)+.05*cos(j*TAU/5),h,z+.05*sin(j*TAU/5),[.036,.018,.036]);k.put(geo.ball(0),kind===1?0xffc02e:0xfff0c0,x+.05*sin(i),h+.015,z,.026)}}
  for(let i=0;i<2;i++){const o=s.move(0,.6,0,h=>{for(const e of[-1,1])h.p.put(geo.disc(6),i?0xffb52e:0x7ac8ff,e*.06,0,0,[.06,.08,1],-PI/2,0,e*.5);h.p.put(geo.ball(0),0x2a2430,0,0,0,[.012,.012,.05])});s.tick(t=>{o.position.set(1.1*sin(t*.5+i*3),.62+.16*sin(t*1.9+i),.8*cos(t*.37+i*2));o.rotation.y=t*.5;o.scale.x=.45+.55*abs(sin(t*9+i))})}},
 riukuaita(s,winter,season,q){const k=s.p;for(const x of[-1.2,0,1.2]){for(const e of[-1,1])k.beam(tone(0x9a8a78,.85+.25*q()),[x+.05,0,e*.10],[x-.05+.06*q(),1.12+.14*q(),e*.05],.032,.8,5)}for(let i=0;i<5;i++)k.beam(tone(0xa89884,.84+.3*q()),[-1.38,.12+i*.18,.02*(i%2)],[1.38,.32+i*.18,-.02*(i%2)],.038,.75,6);if(winter)k.beam(SNOW,[-1.3,.90,0],[1.3,1.10,0],.05,1,5)},
 // Kertun pyykkinarulla kuivuu vain villasukkia
 pyykkinaru(s,winter,season,q){const k=s.p;for(const z of[-1.3,1.3]){k.beam(0x7a5236,[0,0,z],[0,1.72,z],.05,.9,6);k.beam(0x7a5236,[-.22,1.62,z],[.22,1.62,z],.03)}k.tube(0xf4f0e0,[[0,1.62,-1.3],[0,1.50,0],[0,1.62,1.3]],.010,.010,4,10);const C=[0xe8547a,0xf2b632,0x3f9fc8,0x6ab04c,0xb46ad0,0xf0803a];
  for(let i=0;i<7;i++){const z=-1.02+i*.34,o=s.move(0,1.53,z,h=>{const p=h.p,c=C[i%6];for(let j=0;j<5;j++)p.put(geo.cyl(1,8),j%2?0xfff2d8:c,0,-.05-j*.065,0,[.062,.066,.062]);p.put(geo.ball(1),c,0,-.37,.0,.068);p.put(geo.ball(1),c,.0,-.38,.09,[.06,.055,.11]);p.box(0xd8a868,0,.02,0,.02,.09,.03)});s.tick(t=>{o.rotation.x=.16*sin(t*1.9+i*.8);o.rotation.z=.10*sin(t*1.3+i)})}},
 mehilaiset(s,winter,season,q){const k=s.p;[[-.42,0,0xffd84a],[.42,.12,0x7ac8e8]].forEach(([x,z,c],n)=>{for(const e of[-1,1])k.beam(0x7a5236,[x+e*.18,0,z],[x+e*.18,.18,z],.03);for(let i=0;i<3;i++)k.box(tone(c,i%2?1:.9),x,.32+i*.24,z,.52,.23,.46);k.box(0xfff6e4,x,1.02,z,.62,.07,.56);k.box(0x3a2a20,x,.26,z+.235,.22,.04,.02);k.box(0xc8925a,x,.22,z+.28,.30,.03,.10)});
  for(let i=0;i<7;i++){const o=s.move(0,.6,.3,h=>{h.p.put(geo.ball(0),0xffc02e,0,0,0,[.022,.022,.034]);h.p.put(geo.ball(0),0x2a2430,0,0,-.02,.018);h.p.put(geo.disc(5),0xffffff,0,.028,0,[.035,.02,1],-PI/2)});s.tick(t=>{const a=t*(1.1+.13*i)+i*2;o.position.set(.75*sin(a)+(i%2?.4:-.4),.55+.28*sin(t*2.3+i),.45+.42*cos(a*1.3));o.rotation.y=a+PI/2})}}
};
pihat.kasvimaa_0=(s,w,e,q)=>plot(s,w,e,q,0);pihat.kasvimaa_1=(s,w,e,q)=>plot(s,w,e,q,1);pihat.kasvimaa_4=(s,w,e,q)=>plot(s,w,e,q,4);
for(const id of['peruna','porkkana','kurpitsa'])for(const v of[2,3])pihat['kasvimaa_'+v+id]=(s,w,e,q)=>plot(s,w,e,q,v,id);
