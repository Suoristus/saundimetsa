// Helsingin sisätilat 3D:nä: vallattu toimisto, kommuunin kuusi huonetta, Otakko toisen, Iltakoulu, Batman, levykauppa ja halli.
// Esteet ja kohteet: js/sisatila.js (SI_HK). Täällä on vain näkymä. Koordinaatit ovat metrejä, lattia y=0, takaseinä z=BACK.
import {geo,letters,seeded} from './astra-kit.js';
import {blend} from './puppet.js';
import {fromLook,someone,RAIN} from './folk-cast.js';
import {synth,monitor,effects,extras,lava} from './daw-gear.js';
import {X,Z,BACK,FRONT,lerp,at,bottle,mug,candle,stool,shell,mat,frame,paper,garland,plant} from './rooms-kit.js';
import {mid,planks,set,rug,poster,award,wallLamp,plantlet,cassette,vinyl} from './rooms-kyla.js';

const {sin,cos,abs,min,max,PI,floor,hypot}=Math,TAU=PI*2,fr=v=>v-floor(v);
const yo=()=>{try{return woNight()}catch(e){return 0}},kausi=()=>{try{return caSeason()}catch(e){return 1}};
const PAIVA=()=>yo()>.35?0x3a4a9a:0xffe8b0; // valokeila ikkunasta
const HOT=[0xff5fa8,0x4fe0c8,0xffd84a,0x8a62f0,0xff8a3a,0x7dff6a];
const tiles=(a,b,n,m)=>(u,v)=>(floor(u*n)+floor(v*m))%2?a:b;

// ---------- Yhteiset kalusteet ----------
// Ikkuna, josta näkyvät Kallion katot. Yöllä naapureissa palaa valo.
function view(s,x,y,z,ry,w,h,{frameC=0xfaf4e8}={}){
 const n=yo()>.35,k=kausi(),sky=n?[0x3a3a86,0x141a48]:[[0xfff0c8,0x9ad8f0],[0xffe8b0,0x58b8f0],[0xffd890,0xf09a5a],[0xf4e4f4,0x8ab0e0]][k],q=5,seed=floor(abs(x*3+z*5))%7;
 const H=i=>.34+.26*fr(sin(i*12.9+seed)*43.7),C=i=>{const c=[0xe8b860,0xc85a48,0xd88a5a,0xe8d8b0,0x8ab0a0,0xd0908a][floor(fr(sin(i*7.3+seed)*91)*6)];return n?blend(c,0x1c2150,.62):c};
 at(s,x,y,z,ry,()=>{s.g.sheet(30,24,(u,v)=>[(u-.5)*w,(v-.5)*h,.03],(u,v)=>{const i=floor(u*q),a=fr(u*q),t=H(i),roof=t+.13*(1-abs(a*2-1));if(v<t){const b=floor(v*24)%4,c=floor(a*6);return(c===1||c===4)&&b>1?(n?(floor(i*5+v*24/4*3+c)%3?0xffd070:0x2a3060):0x5a7a98):C(i)}if(v<roof)return k===3?0xf0f6ff:n?0x2a2446:[0x5a4a58,0x4a8a78,0x8a4238][i%3];return n&&hypot((u-.74)*w/h,v-.84)<.07?0xfff4d0:blend(sky[0],sky[1],min(1,max(0,(v-.45)*1.9)))});
  frame(s,0,0,.07,w,h,frameC);s.p.box(frameC,0,0,.07,.05,h,.05);s.p.box(frameC,0,h*.16,.07,w,.05,.05);s.p.box(blend(frameC,0xffffff,.15),0,-h/2-.08,.16,w+.24,.07,.26)})}
function sofa(s,x,z,ry,w,c,quilt){at(s,x,0,z,ry,()=>{const d=blend(c,0x1a1024,.25);s.p.box(d,0,.16,0,w,.20,.86);s.c.box(d,0,.60,-.36,w,.70,.22,-.12);for(const e of[-1,1]){s.c.box(c,e*(w/2-.10),.42,0,.22,.46,.90);s.c.put(geo.cyl(1,12),c,e*(w/2-.10),.65,0,[.13,.88,.13],PI/2)}
 const n=max(2,Math.round((w-.4)/.8)),q=(w-.42)/n;for(let i=0;i<n;i++){s.c.put(geo.ball(2),i%2?c:blend(c,0xffffff,.08),(i-(n-1)/2)*q,.36,.06,[q*.54,.13,.44]);s.c.put(geo.ball(2),RAIN[(i*3+2)%7],(i-(n-1)/2)*q+.08,.66,-.16,[.21,.20,.10],-.2,0,.3*(i%2?-1:1))}
 if(quilt)s.c.sheet(8,10,(u,v)=>[-w*.30+(u-.5)*.85,v<.55?.96-.02*v:.96-.9*(v-.55),-.40+(v<.55?.0+.62*v:.36+.10*v)],(u,v)=>RAIN[(floor(u*4)+floor(v*5)*2)%7])})}
function chair(s,x,z,ry,c=0xa8673c){at(s,x,0,z,ry,()=>{for(const a of[-1,1])for(const b of[-1,1])s.p.beam(blend(c,0x1a1010,.3),[a*.20,0,b*.18],[a*.17,.45,b*.15],.026);s.p.box(c,0,.47,0,.46,.05,.42);for(const a of[-1,1])s.p.beam(c,[a*.19,.47,-.18],[a*.20,1.0,-.25],.024);for(const y of[.72,.92])s.p.box(c,0,y,-.225,.42,.10,.03,-.1)})}
function pubTable(s,fx,[x,z,w,d],c,i){s.p.box(c,x,.76,z,w,.08,d);s.p.box(blend(c,0x000000,.35),x,.70,z,w-.12,.06,d-.12);for(const e of[-1,1]){s.p.box(blend(c,0x000000,.25),x+e*(w/2-.3),.36,z,.12,.70,.16);s.p.box(blend(c,0x000000,.25),x+e*(w/2-.3),.05,z,.16,.09,d*.8)}mug(s,x-w*.28,.80,z+.12);mug(s,x+w*.24,.80,z-.14);if(i%2)mug(s,x+w*.05,.80,z+.22);candle(s,fx,x,.80,z,.14,i)}
// Baaritiski: B on koko este (hylly, myyjän tila ja tiski)
function bar(s,fx,B,{wood=0x7a4428,top=0xb8743a,trim=0xe0a83a,glow:G=0xffa040,glass=0x3a5a6a,seed=1}){
 const [x,,w]=mid(B),zb=Z(B[1]),zf=Z(B[1]+B[3])-.45,r=seeded(seed);
 s.p.box(wood,x,.52,zf,w,1.04,.62);for(let i=0,n=Math.round(w/.72);i<n;i++){const q=x-w/2+(i+.5)*w/n;s.p.box(blend(wood,0x000000,.28),q,.54,zf+.315,w/n-.14,.72,.02);s.p.box(blend(wood,0xffffff,.10),q,.54,zf+.325,w/n-.30,.54,.02)}
 s.p.box(top,x,1.08,zf+.04,w+.16,.09,.80);s.p.box(trim,x,.20,zf+.42,w,.05,.05);for(const e of[-1,0,1])s.p.beam(trim,[x+e*(w/2-.2),.20,zf+.42],[x+e*(w/2-.2),.20,zf+.30],.022);
 s.p.box(blend(wood,0x000000,.2),x,1.75,BACK+.16,w,2.3,.24);s.p.box(glass,x,1.95,BACK+.29,w-.3,1.6,.02);for(let j=0;j<3;j++){const y=1.25+j*.55;s.p.box(top,x,y,BACK+.42,w-.2,.05,.34);s.g.box(G,x,y-.035,BACK+.56,w-.3,.018,.02);for(let i=0,n=floor((w-.5)/.19);i<n;i++)if(r()>.12)bottle(s.p,[0x3a7a4a,0xa84a2a,0xd8a03a,0x2f5a8a,0x7a2a4a,0xe8e0c8,0x4aa8a0][floor(r()*7)],x-w/2+.32+i*.19,y+.03,BACK+.43,.34+.14*r(),.058)}
 fx.glow(x,2,BACK+.7,G,w*.75,.22,seed);
 const tx=x-w*.18;s.p.put(geo.cyl(1,12),trim,tx,1.34,zf,[.07,.44,.07]);s.p.box(trim,tx,1.55,zf,.62,.11,.12);for(let i=0;i<3;i++){s.p.beam(0xd8d8e0,[tx-.2+i*.2,1.52,zf+.05],[tx-.2+i*.2,1.38,zf+.14],.02);s.p.box([0xc8342a,0x2f8a4a,0xffd84a][i],tx-.2+i*.2,1.70,zf+.04,.055,.22,.05,.15)}
 for(let i=0;i<5;i++)mug(s,x+w*.20+(i%3)*.2,1.125,zf-.08+floor(i/3)*.22);for(let i=0,n=max(2,floor(w/1.35));i<n;i++)stool(s,x-w/2+.6+i*(w-1.2)/(n-1),zf+.95,.72,trim===0xe0a83a?0xb14547:HOT[i%6])}
const tubeSign=(s,fx,c,P,x,y,z,k=1,i=0,power=.5)=>{s.g.tube(c,P.map(p=>[x+p[0]*k,y+p[1]*k,z]),.030*k+.01,.030*k+.01,6,P.length*3);fx.glow(x,y,z+.25,c,2.3*k,power*.6,i)};
// Lepakko: korvat, siivet ja hammastettu alareuna
const lin=P=>a=>{for(let i=1;i<P.length;i++)if(a<=P[i][0])return lerp(P[i-1][1],P[i][1],(a-P[i-1][0])/(P[i][0]-P[i-1][0]));return P.at(-1)[1]};
const batTop=lin([[0,.16],[.07,.17],[.10,.38],[.17,.16],[.24,.14],[.45,.36],[.70,.40],[1,.14]]),batLow=lin([[0,-.42],[.14,-.22],[.22,-.26],[.36,-.04],[.52,-.20],[.64,0],[.80,-.12],[1,.14]]);
const bat=(k,c,x,y,z,w,flap=0)=>k.sheet(28,2,(u,v)=>{const q=u*2-1,a=abs(q);return[x+q*w,y+lerp(batLow(a),batTop(a),v)*w*.9+flap*a*a*w,z+.0]},c);
const batLine=(w)=>{const P=[];for(let i=0;i<=60;i++){const q=i/30-1;P.push([q*w,batTop(abs(q))*w*.9])}for(let i=60;i>=0;i--){const q=i/30-1;P.push([q*w,batLow(abs(q))*w*.9])}return P};
function brick(s,x,z0,z1,H,r){for(let j=0;j<floor(H(z0)/.17+20);j++){const y=.085+j*.17;for(let z=z0+(j%2)*.17;z<z1;z+=.34){if(y>H(z))continue;s.p.box(blend([0xb8583c,0xa84a34,0xc4684a,0x9a4430][floor(r()*4)],0x2a1420,.15*r()),x,y,z+.17,.34+.03*r(),.155,.325)}}}
const discoBall=(s,fx,x,y,z)=>{const b=s.move(x,y,z,k=>{k.p.sheet(22,12,(u,v)=>{const a=u*TAU,c=(v-.5)*PI;return[cos(c)*cos(a)*.42,sin(c)*.42,-cos(c)*sin(a)*.42]},(u,v)=>[0xf4f8ff,0xb8c8e0,0xffc0e0,0xa0f0e8][(floor(u*22)*5+floor(v*12)*3)%4]);k.p.beam(0x3a3448,[0,.4,0],[0,1.4,0],.012,1,4)});s.tick(t=>b.rotation.y=t*.7);fx.spots(x,z)};
// Levylaari: kannet rivissä, yksi puoliksi nostettuna
function crate(s,x,z,w,d,seed){const r=seeded(seed);s.p.box(0x9a6438,x,.36,z,w,.10,d);for(const e of[-1,1]){s.p.box(0xb87a48,x,.60,z+e*d/2,w,.44,.05);s.p.box(0xb87a48,x+e*w/2,.60,z,.05,.44,d);for(const f of[-1,1])s.p.beam(0x7a4a2a,[x+e*(w/2-.1),0,z+f*(d/2-.1)],[x+e*(w/2-.1),.36,z+f*(d/2-.1)],.05)}
 const n=floor(w/.62);for(let i=0;i<n;i++){const q=x-w/2+(i+.5)*w/n;s.p.box(0x7a4a2a,q+w/n/2,.62,z,.03,.40,d);for(let j=0;j<9;j++){const up=r()>.88?.22:0;s.p.box(blend(RAIN[floor(r()*7)],r()>.5?0xffffff:0x1a1024,.35*r()),q,.66+up+.03*r(),z-d/2+.14+j*(d-.26)/8,w/n-.10,.50,.022,-.16)}s.p.box(0xfff4d8,q,.99,z-d/2+.06,.30,.13,.015,-.16);s.p.box(0x3a2a4a,q,.99,z-d/2+.07,.20,.03,.015,-.16)}}

// ---------- Vallattu toimisto ----------
function valtaus(s,fx,D){
 const r=seeded(58),B=D.blocks,splash=Array.from({length:16},()=>[r(),r(),.02+.03*r(),floor(r()*6)]);
 shell(s,{top:3.5,rim:0x1a1830,skirt:0x4a5a78,wall:(u,v)=>v<.30?0x6a86a0:v<.33?0xffd84a:0xe8ecec,floor:{n:88,m:40,color:(u,v)=>{for(const [a,b,q,c] of splash)if(hypot((u-a)*2.2,v-b)<q)return HOT[c];return(floor(u*22)+floor(v*10))%2?0x5a6884:0x64738f}}});
 // Ikkunat ja mandalakankaat
 for(const [x,i] of[[-1.5,0],[4.0,1]]){view(s,x,2.45,BACK+.04,0,2.3,1.15,{frameC:0xd8e0e8});fx.shaft([x,2.4,BACK],[x+1,-1.5],PAIVA(),i)}
 for(const [x,c] of[[-3.9,0],[1.35,3]])s.c.sheet(24,24,(u,v)=>[x+(u-.5)*1.7,1.35+1.9*v,BACK+.09+.03*sin(u*19)],(u,v)=>{const a=u*2-1,b=v*2-1,q=hypot(a,b),w=Math.atan2(b,a);return q>.96?0x2a1a4a:HOT[(floor(q*7+.9*cos(w*8))+c+7)%6]});
 // Keittiö: hella, yhteinen kattila ja kaapit
 {const [x,z,w,d]=mid(B[0]);s.p.box(0xf0ead8,x,.46,z-.1,w,.92,d-.1);s.p.box(0x8a5a38,x,.95,z-.06,w+.08,.08,d);for(let i=0;i<5;i++){const q=x-w/2+(i+.5)*w/5;s.p.box([0xff8a6a,0x6ac0b0,0xffd070,0x9a86d0,0x7ab86a][i],q,.48,z+d/2-.14,w/5-.08,.74,.03);s.p.put(geo.ball(0),0x3a2a3a,q+.3,.62,z+d/2-.11,.035);s.p.box([0x6ac0b0,0xffd070,0x9a86d0,0x7ab86a,0xff8a6a][i],q,2.35,BACK+.28,w/5-.06,.8,.46)}
  s.p.box(0x2a2a36,x+.6,1.0,z-.05,1.1,.03,.7);for(const e of[-1,1])s.g.put(geo.ring(.12,16),0xff6a3a,x+.6+e*.27,1.02,z-.05,[.18,.18,.18],PI/2);s.p.put(geo.cyl(1,18),0xc84a3a,x+.33,1.22,z-.05,[.27,.38,.27]);s.p.put(geo.disc(18),0xf0a040,x+.33,1.40,z-.05,.25,-PI/2);for(let i=0;i<6;i++)s.p.put(geo.ball(0),[0xff7a3a,0x7ac04a][i%2],x+.33+.14*cos(i*1.1),1.41,z-.05+.14*sin(i*1.1),.05);s.p.beam(0xb87a48,[x+.38,1.36,z],[x+.62,1.75,z+.1],.022);fx.smoke(x+.33,1.5,z,0xffffff,1);
  s.p.box(0xb8c8d0,x-1.3,.985,z,.8,.03,.5);s.p.tube(0xd8e0e8,[[x-1.3,1,z-.2],[x-1.3,1.45,z-.2],[x-1.3,1.48,z],[x-1.3,1.36,z+.04]],.03);for(let i=0;i<5;i++)s.p.put(geo.cyl(1.1,12),0xf4f4f0,x-1.9,1.02+i*.03,z,[.17,.02,.17]);for(let i=0;i<7;i++){s.p.put(geo.cyl(1,8),[0xd84a3a,0x4a8a4a,0xe8b04a][i%3],x+1.35+i*.15,1.08,z-.15,[.05,.17,.05])}
  s.p.box(0xe8f0f4,X(248),.95,z-.05,.62,1.9,.7);for(let i=0;i<6;i++)paper(s,X(248)-.16+.16*(i%3),1.2+floor(i/3)*.34,z+.32,.13,.20,[0xffe07a,0xffb0c8,0xb0f0d8][i%3],i)}
 // Vessa: sininen koppi, ovi raollaan ja settilistat seinällä
 {const [x,z,w,d]=mid(B[1]),x0=x-w/2,x1=x+w/2;s.p.box(0x4a7ab0,x,1.0,z-d/2,w,2.0,.08);s.p.box(0x4a7ab0,x,.42,z+d/2,w,.84,.08);s.p.box(0x5a8ac0,x1,1.0,z-d/2+.28,.08,2.0,.56);s.p.box(0x6a9ad0,x1+.30,1.0,z+d/2-.10,.70,1.9,.06,0,-.5);s.p.put(geo.ball(0),0xffd84a,x1+.52,1.0,z+d/2+.06,.05);for(let i=0;i<9;i++)paper(s,x0+.25+(i%5)*.32,.85+floor(i/5)*.55,z-d/2+.06,.22,.34,[0xfff8e0,0xffd0e0,0xd0ffe0][i%3],i);s.p.put(geo.cyl(.75,14),0xf8f8f4,x0+.72,.22,z,[.26,.44,.30]);s.p.put(geo.ring(.25,16),0xf8f8f4,x0+.72,.46,z,[.27,.32,.2],PI/2);s.p.box(0xf0f0ec,x0+.26,.62,z,.26,.62,.56);s.p.put(geo.cyl(1,10),0xffffff,x0+1.2,.62,z-d/2+.14,[.09,.12,.09],PI/2);letters(s.g,'WC',0x7af0ff,x1+.06,1.75,z-d/2+.28,.055,.03,PI/2)}
 // Tiiliseinä, jonka läpi on murrettu käynti. Reunat hohtavat.
 {const x=X(270);brick(s,x,Z(196),Z(306),z=>3.1-.35*max(0,(z+1.4)*2.2)+.18*sin(z*9),r);brick(s,x,Z(390),Z(436),z=>1.15-.30*abs(z-1.9)+.12*sin(z*11),r);for(let i=0;i<9;i++)s.p.box([0xb8583c,0x9a4430][i%2],x+(r()-.5)*1.1,.07,lerp(Z(300),Z(400),r()),.30,.14,.16,0,r()*3);
  s.g.tube(0xff5fe0,[[x+.19,.05,Z(306)],[x+.21,1.0,Z(304)],[x+.20,1.8,Z(298)],[x+.19,2.5,Z(284)]],.035);s.g.tube(0x5affd8,[[x+.19,.05,Z(390)],[x+.20,.6,Z(392)],[x+.19,1.05,Z(402)]],.035);fx.glow(x+.3,1.2,Z(306),0xff5fe0,2.2,.35,1);fx.glow(x+.3,.6,Z(392),0x5affd8,1.5,.30,2)}
 // Olohuone: kuormalavasohva ja pikkupöytä
 {const [x,z,w,d]=mid(B[2]);s.p.box(0xb88a58,x,.10,z,w,.16,d);for(let i=0;i<8;i++)s.p.box(0xd0a470,x-w/2+.25+i*(w-.5)/7,.20,z,.34,.05,d);sofa(s,x,z-.05,0,w-.1,0xd8643a,1);plant(s,X(56),Z(470),1,1.4);rug(s,X(208),Z(400),1.35,.9,[0x8a62f0,0xffd84a,0xff5fa8,0x2a1a4a],8)}
 // Tanssilattia: hohtavat ruudut syttyvät vuorotellen
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x=-2.75+i*.74,z=-.25+j*.74,c=HOT[(i+j*2)%6];s.p.box(0x1c1830,x,.02,z,.72,.03,.72);s.p.box(blend(c,0x1c1830,.55),x,.035,z,.64,.02,.64);const o=s.move(x,.052,z,k=>k.g.box(c,0,0,0,.60,.012,.60));s.tick(t=>{const q=sin(t*2.4+i*1.7+j*2.9);o.visible=q>.35;o.scale.set(.6+.4*q,1,.6+.4*q)})}
 discoBall(s,fx,-.5,3.05,.9);
 // Neuvottelutila: pöytä, valkotaulu ja kompostiämpäri
 {const [x,z,w,d]=mid(B[5]);s.p.box(0xe0c090,x,.78,z,w,.08,d);for(const e of[-1,1])s.p.box(0x7a8698,x+e*(w/2-.4),.38,z,.10,.76,d*.7);for(let i=0;i<4;i++)chair(s,x-1.2+i*.8,z-.95,0,HOT[i]);for(let i=0;i<5;i++)s.p.box([0xffffff,0xffe89a,0xd0f0ff][i%3],x-1.3+i*.62,.83,z+.1*(i%2),.24,.012,.32,0,.3*(i%3-1));mug(s,x+.3,.82,z-.2);mug(s,x-1,.82,z+.3);s.p.put(geo.cyl(1.15,12),0x4a9a5a,x+w/2+.0,.98,z,[.17,.32,.17]);plantlet(s,x+w/2,1.14,z,7,.3);
  s.p.box(0xfafcff,x+.35,1.62,BACK+.14,2.3,1.0,.05);frame(s,x+.35,1.62,BACK+.16,2.3,1.0,0x9aa8b8);for(let i=0;i<5;i++){const h=.12+.13*i;s.p.box(HOT[i],x-.45+i*.24,1.24+h/2,BACK+.18,.16,h,.01)}s.p.tube(0xd8342c,[[x+.75,1.3,BACK+.18],[x+.95,1.5,BACK+.18],[x+1.1,1.42,BACK+.18],[x+1.38,1.95,BACK+.18]],.018,.018,4,10);for(let i=0;i<3;i++)s.p.box(0x3a4a6a,x-.35,2.03-i*.09,BACK+.18,.7-.15*i,.025,.01)}
 // Lasiväliseinä ja studio
 {const [x,z,,d]=mid(B[6]);for(const q of[-1,0,1])s.p.box(0xc8d0d8,x,1.15,z+q*d/2,.08,2.3,.08);for(const y of[.04,1.1,2.3])s.p.box(0xc8d0d8,x,y,z,.08,.07,d);for(let i=0;i<7;i++)s.p.box([0xffe07a,0xffb0c8,0xb0f0d8,0xb8c8ff][i%4],x+.05,.45+.42*(i%4),z-1.1+i*.36,.015,.17,.17,.15*(i%3-1))}
 {const [x,z,w,d]=mid(B[7]);s.p.box(0x4a3a5a,x,.76,z,w,.08,d);for(const e of[-1,1])s.p.box(0x8a98a8,x+e*(w/2-.35),.38,z,.6,.74,d-.3);for(let i=0;i<3;i++){const q=x-1.1+i*1.05;s.p.box(0x1c1826,q,1.50,z-.38,.92,.60,.06,0,(1-i)*.12);s.g.sheet(18,8,(u,v)=>[q+(u-.5)*.82,1.26+v*.48,z-.34],(u,v)=>v<.25+.5*abs(sin(u*(9+i*4)))*abs(sin(u*31+i))?[0x7dff6a,0xffb04a,0x6ac8ff][i]:0x142030);s.p.box(0x1c1826,q,1.0,z-.40,.08,.4,.08)}
  set(s,x-.9,.80,z+.22,0,1.35,k=>synth[2](k));set(s,x+.75,.80,z+.22,0,1.35,k=>synth[1](k));set(s,x+1.75,.80,z+.15,-.3,1.3,k=>effects[1](k));
  for(const e of[-1,1]){const q=x+e*(w/2+.10);s.p.box(0x8a98a8,q,1.05,z-.35,.62,2.1,.62);for(let j=0;j<3;j++){s.p.box(0x76869a,q,.42+j*.66,z-.03,.54,.58,.03);const o=s.move(q,.42+j*.66,z+.0,k=>{k.p.put(geo.cyl(.4,18),0x241e30,0,0,0,[.22,.10,.22],PI/2);k.p.put(geo.ring(.12,18),0xffd84a,0,0,.03,.22)});s.tick((t,v)=>o.scale.setScalar(1+.05*v.beat))}}
  s.c.sheet(30,8,(u,v)=>{const a=u*TAU;return[x+cos(a)*1.75*v,.024,Z(292)+.1-sin(a)*.62*v]},(u,v)=>v>.86?0x7dff6a:floor(v*8)%2?0x1c4a3a:0x24584a);fx.glow(x,.1,Z(292),0x7dff6a,3.4,.22,3);stool(s,x-.35,Z(276),.50,0x7dff6a)}
 // DJ-kärry tanssilattian reunalla
 {const [x,z,w,d]=mid(B[10]);s.p.box(0x5a6884,x,.44,z,w,.86,d);s.g.box(0xff5fa8,x-w/2-.01,.5,z,.015,.07,d-.2);s.g.box(0x4fe0c8,x-w/2-.01,.3,z,.015,.07,d-.2);set(s,x,.88,z,-PI/2,1.45,k=>extras.decks(k));set(s,x+.35,0,z-1.25,-PI/2-.2,1.3,k=>extras.pa(k))}
 // Patjat, tilkkutäkit ja seinävalot
 for(const [i,b] of[[0,B[8]],[1,B[9]]]){const [x,z,w,d]=mid(b),long=w>d;s.p.box(0xf0e8dc,x,.15,z,w,.26,d);s.c.sheet(14,10,(u,v)=>long?[x-w/2+.75+u*(w-.7),.37+.06*sin(u*7+v*5)*sin(PI*v),z+(v-.5)*(d+.1)]:[x+(u-.5)*(w+.1),.37+.06*sin(u*6+v*5)*sin(PI*u),z-d/2+.6+v*(d-.55)],(u,v)=>[[0x8a62f0,0xffd84a,0xff8a6a,0x4fc0b0],[0x3f8a9a,0xf4e2c0,0xd84a5a,0xe8b04a]][i][(floor(u*7)+floor(v*5)*3)%4]);s.c.put(geo.ball(2),[0xffe0ec,0xe0f4ff][i],long?x-w/2+.38:x,.36,long?z:z-d/2+.32,long?[.26,.12,.44]:[.6,.12,.24])}
 garland(s,[X(520),2.9,BACK+.3],[X(760),2.7,Z(300)],.3,18,(p,i)=>{s.g.put(geo.ball(0),HOT[i%6],p[0],p[1]-.06,p[2],.05)});set(s,X(652),0,Z(452),.4,2.2,k=>lava(k,0,0,0,1));fx.glow(X(652),.4,Z(452),0xff8a3a,1.5,.4,6);plant(s,X(754),Z(300)-.2,0,1.6);
 poster(s,-11.05,2.3,-2.9,PI/2,1.1,1.4,2);poster(s,-11.05,2.3,3.0,PI/2,1.1,1.4,5);
 mat(s,D,0xff5fa8,0x2a1a4a);
}

// ---------- Kommuuni ----------
const kommuuniLattia=(n,seed)=>({n:50,m:n,color:planks([0xc08a58,0xb07a4a,0xcc9864],n,seed)});
function olohuone(s,fx,D){
 const r=seeded(64),L=-7.6,R=7.6,B=D.blocks;
 shell(s,{left:L,right:R,top:3.7,rim:0x201430,skirt:0xf4e8d0,wall:(u,v)=>v<.34?0x2f6a68:v<.36?0xe8b84a:(floor(u*30)+floor(v*14))%7===0?0xf0a878:0xe89468,floor:kommuuniLattia(13,31)});
 for(const [x,i] of[[-4.7,0],[-.2,1]])view(s,x,2.45,BACK+.04,0,1.5,1.7,{frameC:0xfaf4e8});
 // Ovi rappukäytävään, takana valo
 {const x=X(322);s.p.box(0xfaf4e8,x,1.2,BACK+.06,1.25,2.4,.10);s.p.box(0x4a8a9a,x,1.16,BACK+.13,1.02,2.2,.07);for(const y of[.62,1.62])s.p.box(0x5a9aaa,x,y,BACK+.17,.72,.72,.02);s.p.put(geo.ball(0),0xffd84a,x+.38,1.1,BACK+.21,.06);s.p.box(0xe8c84a,x,1.95,BACK+.18,.34,.12,.02);
  for(let i=0;i<7;i++){const q=x-1.2+i*.36,z=BACK+.55+(i%2)*.12;if(abs(q-x)<.55)continue;for(const e of[0,.14])s.p.put(geo.ball(1),HOT[i%6],q+e,.07,z,[.06,.07,.15])}for(const e of[0,.10])s.p.beam(0xd8342c,[x+.95+e,.02,BACK+.5],[x+1.10+e,2.3,BACK+.12],.035,.7,5)}
 // Sohva vasemmalla, matto ja arkusta tehty pöytä
 {const [x,z,,d]=mid(B[0]);sofa(s,x,z,PI/2,d,0x8a4a9a,1);const [a,b,w,h]=mid(B[1]);rug(s,a+.2,b+.15,2.7,1.75,[0xd8504a,0xffd070,0x3f8a8a,0xf4e2c0,0x5a3a7a,0xff8a5a],10);s.p.box(0x9a683e,a,.24,b,w,.40,h);for(const e of[-1,1])s.p.box(0x5a5a68,a+e*w*.3,.24,b,.10,.42,h+.03);mug(s,a-.5,.44,b+.2);mug(s,a+.6,.44,b-.2);candle(s,fx,a+.1,.44,b+.1,.18,2);for(let i=0;i<5;i++)cassette(s.p,a-.1+.05*i,.44+i*.037,b-.35,HOT[i],.4*i);s.p.put(geo.ball(2),0x4a8a8a,a-.8,.58,b-.25,[.18,.15,.18]);fx.smoke(a-.8,.8,b-.25,0xffffff,.4)}
 // Levyseinä: kannet, soitin ja kaiuttimet
 {const [x,z,w]=mid(B[2]);for(let j=0;j<4;j++){s.p.box(0x7a4a2c,x,.05+j*.66,BACK+.42,w,.06,.72);if(j<3)for(let i=0;i<6;i++){const q=x-w/2+(i+.5)*w/6;s.p.box(0x7a4a2c,q-w/12,.38+j*.66,BACK+.42,.05,.64,.70);for(let k=0;k<11;k++)if(r()>.06)s.p.box(blend(RAIN[floor(r()*7)],r()>.5?0xffffff:0x1a1024,.4*r()),q-w/12+.09+k*.066,.35+j*.66,BACK+.42,.045,.52+.03*r(),.56,0,0,r()>.9?.12:0)}}s.p.box(0x7a4a2c,x+w/2,1.04,BACK+.42,.05,2.0,.70);
  set(s,x-.7,2.07,BACK+.45,0,1.3,k=>extras.decks(k));for(const e of[-1,1])set(s,x+e*(w/2-.35),2.07,BACK+.45,0,1.7,k=>monitor[2](k,e));fx.glow(x-.7,2.4,BACK+.8,0xffb060,1.7,.3,4)}
 // Puhallettava palmu ja pyörä
 {const [x,z]=mid(B[3]);sofa(s,x,z-.1,-PI/2,1.35,0xe8a83a);plant(s,x+.45,z+1.5,0,1.0)}
 for(let i=0;i<3;i++)poster(s,L+.05,2.55,-3.4+i*1.35,PI/2,1.0,1.3,i*2+1,.03*(i-1));
 garland(s,[L+.2,3.35,3.6],[R-.4,3.4,BACK+.3],.55,30,(p,i)=>{s.g.put(geo.ball(0),[0xffd890,0xffa070][i%2],p[0],p[1]-.07,p[2],.06)});
 {const l=s.move(-1.2,3.05,.4,k=>{k.c.put(geo.ball(2),0xfff0d0,0,0,0,[.55,.42,.55]);for(let i=0;i<4;i++)k.c.put(geo.ring(.02,22),0xe0b080,0,-.24+i*.16,0,.55*cos((i-1.5)*.42),PI/2);k.p.beam(0x3a2a30,[0,.4,0],[0,1.2,0],.012,1,4)});s.tick(t=>l.rotation.z=.03*sin(t*.7));fx.glow(-1.2,3.0,.4,0xffd8a0,2.6,.35,5)}
 plant(s,L+.55,BACK+.7,1,1.7);wallLamp(s,fx,X(640),2.3,BACK+.1,0xffb060,2);mat(s,D,0x2f6a68,0xe89468);
}
function keittio(s,fx,D){
 const L=-6.5,R=6.5,B=D.blocks,r=seeded(12);
 shell(s,{left:L,right:R,top:3.5,rim:0x1c2030,skirt:0xf8f0e0,wall:(u,v)=>v>.32&&v<.62?((floor(u*52)+floor(v*24))%2?0xffffff:0x8ad0c8):0xf8dc9a,floor:{n:32,m:22,color:tiles(0xd86a4a,0xf4e4c8,16,11)}});
 {const [x,z,w,d]=mid(B[0]);s.p.box(0x3f8a8a,x,.45,z-.08,w,.90,d-.15);s.p.box(0xc89058,x,.94,z-.04,w+.06,.08,d);const n=9;for(let i=0;i<n;i++){const q=x-w/2+(i+.5)*w/n;s.p.box(blend(0x4a9a98,0xffffff,.06*(i%2)),q,.47,z+d/2-.14,w/n-.07,.72,.03);s.p.box(0xffd84a,q,.72,z+d/2-.11,.24,.04,.04)}
  for(let j=0;j<2;j++){s.p.box(0xc89058,x-1.4,2.0+j*.55,BACK+.26,w-3.2,.05,.42);for(let i=0;i<21;i++)s.p.put(geo.cyl(1,8),[0xb0502a,0xe0a030,0x7a8a3a,0xd84a3a,0x8a5a3a,0xf0d890][floor(r()*6)],x-1.4-(w-3.4)/2+i*(w-3.4)/20,2.13+j*.55,BACK+.26,[.075,.20,.075]),s.p.put(geo.cyl(1,8),0xf4f0e4,x-1.4-(w-3.4)/2+i*(w-3.4)/20,2.25+j*.55,BACK+.26,[.08,.04,.08])}
  // Hella, kattilat ja huuva
  const h=x+w/2-1.15;s.p.box(0xf4f0e8,h,.47,z-.02,1.5,.95,d);s.p.box(0x2a2430,h,.45,z+d/2-.01,1.1,.5,.03);s.g.box(0xffa050,h,.45,z+d/2+.01,.95,.36,.01);fx.glow(h,.45,z+d/2+.2,0xff9040,1.5,.35,2);for(const [a,c,k] of[[-.35,0xd84a3a,.27],[.36,0x4a7ab0,.21]]){s.p.put(geo.cyl(1,16),c,h+a,1.10,z,[k,.28,k]);s.p.put(geo.disc(16),0xf0b050,h+a,1.23,z,k*.9,-PI/2);fx.smoke(h+a,1.3,z,0xffffff,.8)}for(let i=0;i<4;i++)s.p.put(geo.ball(0),0x2a2430,h-.5+i*.33,.80,z+d/2+.02,.05);
  s.p.sheet(4,3,(u,v)=>{const a=(u-.5)*lerp(1.7,.6,v);return[h+a,1.95+.75*v,BACK+lerp(.95,.45,v)]},0xc8743a);s.p.box(0xa85a2c,h,1.94,BACK+.5,1.75,.09,.95);s.p.box(0xc8743a,h,3.0,BACK+.28,.6,.8,.42);
  s.p.box(0xb8c4cc,x-1.6,.985,z,1.0,.03,.55);s.p.tube(0xe0e8f0,[[x-1.6,1,z-.25],[x-1.6,1.45,z-.25],[x-1.6,1.47,z],[x-1.6,1.33,z+.03]],.03);for(let i=0;i<8;i++)s.p.put(geo.cyl(1,14),[0xffffff,0xffd0c0,0xc0e8f0][i%3],x-2.6+i*.07,1.16,z-.1,[.17,.02,.17],0,0,1.35);
  s.p.put(geo.ball(2),0xd8dce4,x-.3,1.13,z,[.18,.16,.18]);s.p.tube(0x2a2430,[[x-.42,1.22,z],[x-.3,1.42,z],[x-.18,1.22,z]],.02);fx.smoke(x-.05,1.25,z,0xffffff,.9);for(let i=0;i<4;i++)s.p.put(geo.ball(1),[0xf0a030,0xd84a3a,0x9ac04a,0xf0c040][i],x+.55+.13*(i%2),1.05+.06*floor(i/2),z+.1*(i%3),.10)}
 // Jääkaappi täynnä magneetteja
 {const [x,z]=mid(B[1]);s.p.box(0xffd070,x,1.05,z-.05,1.35,2.0,1.1);s.p.put(geo.cyl(1,16),0xffd070,x,2.05,z-.05,[.675,.02,.55]);s.p.box(0xe0a840,x,1.42,z+.51,1.3,.03,.02);s.p.box(0xf4f4f8,x-.5,1.75,z+.56,.06,.36,.06);s.p.box(0xf4f4f8,x-.5,.95,z+.56,.06,.5,.06);for(let i=0;i<9;i++)paper(s,x-.22+.24*(i%3),1.02+.30*floor(i/3),z+.52,.17,.21,[0xfff8e0,0xffb0c8,0xb0f0d8,0xd0c8ff][i%4],i);plantlet(s,x+.3,2.12,z,10,.5)}
 // Iso pöytä ja eriparituolit
 {const [x,z,w,d]=mid(B[2]);s.p.box(0xa86a3c,x,.78,z,w,.10,d);for(const a of[-1,1])for(const b of[-1,1])s.p.beam(0x7a4a2a,[x+a*(w/2-.2),0,z+b*(d/2-.18)],[x+a*(w/2-.2),.74,z+b*(d/2-.18)],.07);s.c.sheet(30,4,(u,v)=>[x+(u-.5)*w,.836,z+(v-.5)*.55],(u,v)=>[0xd84a5a,0xfff0d8][(floor(u*30)+floor(v*4))%2]);for(let i=0;i<4;i++){chair(s,x-1.35+i*.9,z-1.05,0,[0x5a9a5a,0xd88a3a,0x7a6ac0,0xc85a4a][i])}chair(s,x-w/2-.45,z,PI/2,0xe0b04a);
  for(let i=0;i<5;i++)mug(s,x-1.6+i*.75,.83,z+(i%2?.42:-.42));s.p.put(geo.cyl(1.3,16),0x3f7a8a,x,.92,z,[.32,.16,.32]);for(let i=0;i<6;i++)s.p.put(geo.ball(1),[0xc8803a,0xe0a050][i%2],x+.16*cos(i*1.05),1.02,z+.16*sin(i*1.05),[.12,.09,.10]);s.p.box(0x7a4a28,x+1.1,.87,z+.02,.55,.10,.34);s.p.box(0x5a3018,x+1.1,.96,z+.02,.42,.14,.26);candle(s,fx,x-.8,.83,z,.16,1);cassette(s.p,x-1.2,.84,z+.1,0xffd84a,.5)}
 view(s,L+.05,2.2,1.2,PI/2,2.2,1.4,{frameC:0xfaf4e8});for(let i=0;i<5;i++){s.p.put(geo.cyl(1.2,9),[0xd8754a,0x4f8ac8][i%2],L+.28,1.50,.35+i*.42,[.12,.20,.12]);plantlet(s,L+.28,1.58,.35+i*.42,7,.32)}fx.shaft([L,2.1,1.2],[L+3,2],PAIVA(),1,true);
 {const l=s.move(X(398),2.55,Z(346),k=>{k.p.put(geo.cyl(.25,18),0xff7a4a,0,0,0,[.52,.34,.52]);k.g.put(geo.ball(1),0xffe8b0,0,-.14,0,.15);k.p.beam(0x2a2430,[0,.15,0],[0,1.4,0],.012,1,4)});s.tick(t=>l.rotation.z=.035*sin(t*.8));fx.glow(X(398),2.4,Z(346),0xffd8a0,2.0,.4,3)}
 poster(s,L+.05,2.4,-2.6,PI/2,1.0,1.3,0);plant(s,R-.6,3.8,1,1.6);mat(s,D,0x3f8a8a,0xf8dc9a);
}
function huone(s,fx,D){
 const L=-6.5,R=6.5,B=D.blocks;
 shell(s,{left:L,right:R,top:3.6,rim:0x141030,skirt:0xe8dcf8,wall:(u,v)=>{const q=hypot((u-.3)*3,(v-.62)*1.3);return q<.42?blend(0xff9a6a,0xffd890,q*2):blend(0x4a3a8a,0x8a5aa8,v)},floor:kommuuniLattia(13,53)});
 {const [x,z,w,d]=mid(B[0]);s.p.box(0x9a683e,x,.22,z,w,.36,d);s.p.box(0xb87e4a,x,.75,z-d/2,w+.1,1.3,.12);s.p.box(0xfff4e4,x,.46,z,w-.08,.22,d-.1);s.c.sheet(16,18,(u,v)=>[x+(u-.5)*(w+.28)*(1-.02*v),.69-.34*max(0,abs(u-.5)*2-.86)*3+.06*sin(u*8+v*5),z-d/2+1.15+v*(d-1.05)],(u,v)=>[0x4fc0b0,0xff8a6a,0xffd070,0x8a62f0,0xf4e8d8][(floor(u*5)*2+floor(v*6)*3)%5]);for(const e of[-1,1])s.c.put(geo.ball(2),[0xffe0ec,0xd8f0ff][(e+1)/2],x+e*.62,.68,z-d/2+.55,[.52,.17,.34]);
  s.p.box(0x7a4a2a,x+w/2+.55,.28,z-d/2+.4,.7,.54,.6);set(s,x+w/2+.55,.55,z-d/2+.4,0,2.4,k=>lava(k,0,0,0,1));fx.glow(x+w/2+.55,.95,z-d/2+.5,0xff8a4a,1.8,.5,1);for(let i=0;i<4;i++)s.p.box(RAIN[i],x+w/2+.36,.58+.05*i,z-d/2+.55,.26,.045,.34,0,.2*i)}
 {const [x,z,w,d]=mid(B[1]);s.p.box(0xc89058,x,.80,z,w,.08,d);for(const e of[-1,1])s.p.box(0x9a683e,x+e*(w/2-.3),.40,z,.5,.78,d-.2);set(s,x-.9,.84,z+.1,.05,1.35,k=>synth[0](k));s.p.box(0x2a2436,x+.6,1.18,z-.2,.95,.62,.05,-.1);s.g.sheet(16,8,(u,v)=>[x+.6+(u-.5)*.84,.93+v*.5,z-.16-.05*v],(u,v)=>(floor(u*16)*7+floor(v*8)*3)%5===0?HOT[floor(v*6)]:0x1c2440);s.p.box(0x3a3448,x+.6,.86,z+.22,.95,.03,.34);for(let i=0;i<3;i++)set(s,x+1.55,.84,z-.1,0,1.5,k=>i?0:monitor[1](k,1));set(s,x-1.85,.84,z-.1,0,1.5,k=>monitor[0](k,-1));mug(s,x+1.25,.84,z+.35);for(let i=0;i<6;i++)s.p.box([0xfff8e0,0xffe0ec][i%2],x-.05,.85+.012*i,z+.35,.30,.010,.22,0,.2*(i%3));chair(s,x-.1,z+1.25,PI,0xff8a5a)}
 view(s,X(512),2.35,BACK+.04,0,2.8,1.7,{frameC:0xfaf4ff});s.c.sheet(8,10,(u,v)=>[X(512)-1.75+(u-.5)*.75+.05*sin(v*8),3.35-2.0*v,BACK+.22+.07*sin(u*20)],(u)=>floor(u*8)%2?0xff8ab0:0xffa8c4);s.c.sheet(8,10,(u,v)=>[X(512)+1.75+(u-.5)*.75-.05*sin(v*8),3.35-2.0*v,BACK+.22+.07*sin(u*20)],(u)=>floor(u*8)%2?0xff8ab0:0xffa8c4);fx.shaft([X(512),2.2,BACK],[X(512)+.8,-1.2],PAIVA(),2);
 {const [x,z,w,d]=mid(B[2]);for(let j=0;j<4;j++){s.p.box(0xb87e4a,x,.08+j*.55,z,w,.06,d);if(j<3)for(let i=0;i<9;i++)s.p.box(RAIN[(i*3+j)%7],x,.32+j*.55,z-d/2+.2+i*.24,w-.15,.40-.05*(i%3),.13,(i%4===3)*.2)}for(const e of[-1,1])s.p.box(0x9a683e,x,.9,z+e*d/2,w,1.8,.07)}
 rug(s,.2,1.0,2.4,1.6,[0xff8a6a,0xffd070,0x4fc0b0,0x6a4aa0,0xf4e8d8],9);poster(s,L+.05,2.5,-3.5,PI/2,1.0,1.3,1);poster(s,L+.05,2.5,2.6,PI/2,1.0,1.3,3,.04);poster(s,X(316),2.4,BACK+.05,0,1.1,1.4,2,-.03);
 garland(s,[L+.2,3.2,3.2],[X(420),3.3,BACK+.2],.4,22,(p,i)=>s.g.put(geo.ball(0),[0xffe0a0,0xffa8d0,0xa0e8ff][i%3],p[0],p[1]-.06,p[2],.055));set(s,X(470),0,Z(440),.5,2.0,k=>extras.phones(k));for(let i=0;i<3;i++)s.c.put(geo.ball(1),[0xff5fa8,0xffd84a,0x4a5a9a][i],X(300)+i*.42,.09,Z(440)+.15*(i%2),[.24,.08,.17],0,i);
 plant(s,R-.65,BACK+.75,0,1.6);mat(s,D,0x6a4aa0,0xffd070);
}
function kellari(s,fx,D){
 const L=-7,R=7,B=D.blocks,r=seeded(93);
 shell(s,{left:L,right:R,top:3.2,rim:0x120e1c,skirt:0x4a3a2c,wall:(u,v)=>{const j=floor(v*16),i=floor(u*28+(j%2)*.5);return blend([0x8a6a7a,0x7a5c70,0x946f78][(i*5+j*3)%3],0x1c1428,.25)},floor:{n:40,m:26,color:(u,v)=>(floor(u*40)*7+floor(v*26)*3)%11?0x6a6474:0x767082}});
 // Munakennot takaseinällä
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=-3.4+i*.97,y=1.25+j*.50;s.p.box(blend([0xc8b8a0,0xb8a890,0xa8b0a0][(i+j)%3],0x6a5a5a,.1*r()),x,y,BACK+.06,.92,.46,.05);for(let a=0;a<4;a++)for(let b=0;b<2;b++)s.p.put(geo.cyl(.35,6),0xd0c0a8,x-.33+a*.22,y-.11+b*.22,BACK+.13,[.09,.12,.09],PI/2)}
 {const [x,z,w,d]=mid(B[0]);s.p.box(0x7a4c2c,x,.80,z,w,.10,d);for(const e of[-1,1])s.p.box(0x4a2e1c,x+e*(w/2-.15),.38,z,.2,.76,d-.2);s.p.box(0x7a4c2c,x,1.42,BACK+.65,w-.4,.07,.6);for(const e of[-1,1])s.p.box(0x4a2e1c,x+e*(w/2-.35),1.12,BACK+.65,.08,.58,.5);
  set(s,x-1.55,.86,z+.2,.12,1.5,k=>synth[1](k));set(s,x+.05,.86,z+.2,0,1.5,k=>synth[2](k));set(s,x+1.7,.86,z+.2,-.15,1.5,k=>extras.dm(k));set(s,x-1.0,1.46,BACK+.65,0,1.4,k=>synth[0](k));for(const e of[-1,1])set(s,x+e*2.1,1.46,BACK+.68,-e*.12,1.7,k=>monitor[2](k,e));set(s,x+.55,1.46,BACK+.65,0,1.5,k=>effects[1](k));
  stool(s,x-.1,z+1.35,.50,0xffb04a)}
 {const [x,z,,d]=mid(B[1]);sofa(s,x,z,PI/2,d,0x4a7a5a,1)}
 {const [x,z,w]=mid(B[2]);set(s,x,0,z-.1,-.1,1.75,k=>effects[3](k));set(s,x-1.45,0,BACK+1.0,.1,1.25,k=>extras.pa(k))}
 // Putki, joka hikoilee, ja kaapelikieppi
 for(const y of[2.85,3.02])s.p.tube(0xb8743a,[[L+.2,y,FRONT-.2],[L+.2,y,BACK+.25],[R-.2,y,BACK+.25]],.055,.055,8,6);for(let i=0;i<4;i++){const o=s.move(0,0,0,k=>k.g.put(geo.ball(0),0xa0e0ff,0,0,0,[.02,.04,.02]));s.tick(t=>{const q=fr(t*.35+i*.27);o.position.set(L+.25,2.8*(1-q*q),-2.5+i*1.5);o.visible=q>.05})}
 for(let i=0;i<5;i++)s.p.put(geo.ring(.06,18),[0xff6a8a,0x2a2438,0x7fe8c0,0x2a2438,0xffc24a][i],X(560),.05+i*.05,Z(420),.36-.02*i,PI/2);s.p.tube(0x2a2438,[[X(560)-.3,.05,Z(420)],[0,.03,1.6],[-.6,.03,-.4],[-.8,.03,Z(258)]],.025,.025,5,20);
 rug(s,0,.1,2.6,1.35,[0x8a3a5a,0xe8a04a,0x3a5a8a,0xf0dcb0,0x5a2a4a],9);set(s,X(240),0,Z(454),.3,1.35,k=>extras.pa(k));set(s,X(610),0,Z(330)+1.5,-.5,1.5,k=>extras.press(k));
 letters(s.g,'NAUHA',0xff5a4a,X(400),2.72,BACK+.34,.055,.04);const lamp=s.move(X(400),2.72,BACK+.30,k=>k.g.box(0x5a1420,0,0,0,1.85,.42,.02));s.tick(t=>lamp.visible=sin(t*1.6)>-.3);fx.glow(X(400),2.95,BACK+.5,0xff5a4a,2.2,.35,2);
 for(let i=0;i<2;i++)poster(s,L+.05,1.95,-3.6+i*6.4,PI/2,.95,1.25,i*3+2);wallLamp(s,fx,X(250),2.2,BACK+.1,0xffb050,1);fx.glow(X(590),1.8,BACK+1,0x7fe8c0,1.8,.25,4);mat(s,D,0x4a7a5a,0xe8a04a);
}
// ---------- Kattojen yllä ----------
const TAIVAS=()=>{const n=yo();return n>.6?0x1c2150:n>.2?0x8a5a8a:[0xa8d4ec,0x8accf0,0xc8a890,0xb8cce4][kausi()]};
// Kaupungin katot terassin takana ja vasemmalla. Yöllä ikkunat palavat.
function katot(s,fx,L){
 const r=seeded(171),n=yo()>.35,snow=kausi()===3,wall=[0xe8c070,0xd88a5a,0xc85a48,0xe8d8b0,0x9ab0a0,0xd0a0a0,0x8a98b8],dim=c=>n?blend(c,0x1c2150,.58):c;
 const house=(x,z,w,d,top,i)=>{const c=dim(wall[i%7]),roof=snow?dim(0xf0f6ff):dim([0x5a4a58,0x4a8a78,0x7a3a34,0x4a5468][i%4]);s.p.box(c,x,top-4,z,w,8,d);s.p.box(dim(0xf4ead8),x,top-.1,z,w+.16,.16,d+.16);
  if(i%3===1)s.p.box(roof,x,top+.06,z,w,.14,d);else{s.p.sheet(1,2,(u,v)=>[x+(u-.5)*(w+.2),top+1.1*(1-abs(v*2-1)),z+(.5-v)*(d+.2)],roof);for(const e of[-1,1])s.p.sheet(4,2,(u,v)=>{const q=e*(u*2-1);return[x+e*w/2,top+1.05*(1-abs(q))*v,z-q*d/2]},c)}
  for(let k=0;k<2;k++){const q=x-w*.3+k*w*.55;s.p.box(dim(0xa84a38),q,top+.85,z-d*.1,.32,1.3,.32);if(k&&i%2)fx.smoke(q,top+1.6,z-d*.1,n?0x8a90c0:0xffffff,.8)}
  for(let f=0;f<3;f++)for(let k=0,m=floor(w/.75);k<m;k++){const lit=n&&r()>.42;(lit?s.g:s.p).box(lit?[0xffd070,0xffb060,0xa0d8ff,0xff9ad0][floor(r()*4)]:dim(0x4a6a88),x-w/2+(k+.5)*w/m,top-.75-f*1.05,z+d/2+.02,.34,.56,.03)}for(let f=0;f<3;f++)for(let k=0,m=floor(d/.8);k<m;k++){const lit=n&&r()>.42;(lit?s.g:s.p).box(lit?0xffd070:dim(0x4a6a88),x+w/2+.02,top-.75-f*1.05,z-d/2+(k+.5)*d/m,.03,.56,.34)}};
 let i=0;for(let row=0;row<4;row++)for(let x=L-13+row;x<16;x+=0){const w=2.6+1.8*r(),z=BACK-3.6-row*3.4;house(x+w/2,z,w,2.6,-1.6+row*.25+1.1*r(),i++);x+=w+.15+(r()>.7?.8:0)}
 for(let row=0;row<3;row++)for(let z=BACK-1;z<9;){const d=2.4+1.4*r();house(L-3.4-row*3.6,z+d/2,2.8,d,-1.9+row*.2+.9*r(),i++);z+=d+.2}
 // Kallion kirkko, nosturi ja kuu
 {const x=2.5,z=BACK-13.5,c=dim(0xb0a8a8);s.p.box(c,x,1,z,2.1,9,2.1);s.p.box(dim(0xc8c0c0),x,5.5,z,2.3,.2,2.3);s.p.put(geo.cyl(.1,8),dim(0x5a9a80),x,6.7,z,[1.35,2.3,1.35]);s.p.beam(dim(0xffd84a),[x,7.8,z],[x,8.6,z],.05);for(const e of[-.45,.45])s.p.box(dim(0x3a3448),x+e,4.4,z+1.06,.4,1.1,.04);s.p.box(c,x-2.4,-1,z,3.2,5,2.0)}
 for(let k=0;k<2;k++){const x=-9+k*3,z=BACK-15;s.p.beam(dim(0xd88a3a),[x,-3,z],[x,5.6,z],.12,1,4);s.p.beam(dim(0xd88a3a),[x-1.2,5.2,z],[x+3.2,5.6,z],.09,1,4);s.g.put(geo.ball(0),0xff5a4a,x,5.8,z,.09)}
 if(n){fx.glow(-4,8.4,BACK-17,0xfff4d0,5,.35,1);s.g.put(geo.ball(2),0xfff8e0,-4,8.4,BACK-17,.75)}
 const gull=s.move(0,3,-8,k=>{k.p.put(geo.ball(1),0xffffff,0,0,0,[.10,.08,.22]);for(const e of[-1,1])k.p.sheet(3,2,(u,v)=>[e*u*.5,.16*sin(u*2.4),(v-.5)*.16*(1-.6*u)],0xf0f4f8);k.p.put(geo.cyl(0,5),0xffa83a,0,0,.24,[.03,.08,.03],PI/2)});s.tick(t=>{const a=t*.25;gull.position.set(6*cos(a),2.6+.5*sin(t*.7),-9+3*sin(a));gull.rotation.set(0,-a+0,.2*sin(t*.9))})}
// Kaide takana ja vasemmalla, talon seinä alhaalla edessä
function kansi(s,{L,R,back,floorC,rail,wall,m=22}){const cx=(L+R)/2,W=R-L,d=FRONT-back,cz=(FRONT+back)/2;s.p.sheet(40,m,(u,v)=>[lerp(L,R,u),0,lerp(back,FRONT,v)],floorC);s.p.box(0xe8dcc8,cx,-.16,cz,W+.4,.28,d+.4);s.p.box(wall,cx,-4.3,cz,W,8.1,d);const n=yo()>.35,r=seeded(5);for(let f=0;f<3;f++){for(let i=0,q=floor(W/1.5);i<q;i++){const lit=n&&r()>.4;s.p.box(0xf4ead8,L+(i+.5)*W/q,-1.55-f*1.9,FRONT+.02,.86,1.26,.05);(lit?s.g:s.p).box(lit?0xffd070:0x4a6a88,L+(i+.5)*W/q,-1.55-f*1.9,FRONT+.05,.66,1.06,.05)}for(let i=0;i<4;i++){const lit=n&&r()>.4;s.p.box(0xf4ead8,R+.02,-1.55-f*1.9,back+(i+.5)*d/4,.05,1.26,.86);(lit?s.g:s.p).box(lit?0xffd070:0x4a6a88,R+.05,-1.55-f*1.9,back+(i+.5)*d/4,.05,1.06,.66)}}
 const bars=(A,B,k)=>{s.p.beam(rail,[A[0],1.06,A[1]],[B[0],1.06,B[1]],.05);s.p.beam(rail,[A[0],.12,A[1]],[B[0],.12,B[1]],.03);for(let i=0;i<=k;i++)s.p.beam(rail,[lerp(A[0],B[0],i/k),.02,lerp(A[1],B[1],i/k)],[lerp(A[0],B[0],i/k),1.06,lerp(A[1],B[1],i/k)],i%6?.016:.04,1,5)};bars([L+.08,back+.08],[R-.08,back+.08],Math.round(W*4));bars([L+.08,back+.08],[L+.08,FRONT-.08],Math.round(d*4))}
const boxi=(s,x,y,z,w,i,ry=0)=>{at(s,x,y,z,ry,()=>{s.p.box([0xd8754a,0x4f8a8a,0xe0b04a][i%3],0,.14,0,w,.28,.32);s.p.box(0x4a3020,0,.285,0,w-.06,.02,.26);const r=seeded(70+i),snow=kausi()===3;for(let k=0,n=floor(w*9);k<n;k++){const q=(r()-.5)*(w-.1),h=.18+.22*r(),d=(r()-.5)*.2;s.p.tube(snow?0x8a7a6a:blend(0x2f8a4a,0x9adf5a,r()),[[q,.28,d],[q+.06*(r()-.5),.28+h*.6,d],[q+.16*(r()-.5),.28+h,d+.05]],.016,.008,4,3);if(!snow&&r()>.45)s.p.put(geo.ball(1),RAIN[floor(r()*7)],q+.1*(r()-.5),.30+h,d,.055)}})};
function parveke(s,fx,D){
 const L=-4.9,R=4.9,back=-2.95;katot(s,fx,L);kansi(s,{L,R,back,rail:0x2f5a5a,wall:0xe8b060,m:16,floorC:planks([0xb88a5c,0xa87a4e,0xc89a6a],16,4)});
 for(let i=0;i<4;i++)boxi(s,L+1.2+i*2.45,.78,back-.14,2.0,i);boxi(s,L-.14,.78,.2,2.2,4,PI/2);boxi(s,L-.14,.78,2.8,2.0,5,PI/2);
 {const [x,z]=mid(D.blocks[0]);s.p.put(geo.cyl(1,20),0x4fa8a0,x,.72,z,[.72,.05,.72]);s.p.beam(0x2f5a5a,[x,0,z],[x,.72,z],.05);s.p.put(geo.ring(.08,18),0x2f5a5a,x,.04,z,.38,PI/2);mug(s,x-.25,.75,z+.1);mug(s,x+.28,.75,z-.1);candle(s,fx,x,.75,z+.25,.12,1);chair(s,x+1.15,z-.1,-PI/2,0xff8a5a);chair(s,x-.05,z-1.15,0,0xffd070)}
 s.p.put(geo.cyl(1.2,14),0xd8754a,X(260),.3,Z(290),[.36,.6,.36]);plantlet(s,X(260),.62,Z(290),16,1.0);for(let i=0;i<3;i++){s.p.put(geo.cyl(1.2,10),[0x4f8ac8,0xe0b04a,0xd8754a][i],X(258)+i*.42,.14,Z(466)-.1*i,[.17,.28,.17]);plantlet(s,X(258)+i*.42,.3,Z(466)-.1*i,9,.45)}
 garland(s,[L+.1,2.5,FRONT-.3],[R-.1,2.5,back+.1],.45,24,(p,i)=>{s.g.put(geo.ball(0),[0xffe0a0,0xff9ac0,0x9ae8ff][i%3],p[0],p[1]-.07,p[2],.06);if(i%6===2)fx.glow(p[0],p[1]-.07,p[2],0xffd890,1.0,.25+.35*yo(),i)});for(const [x,z] of[[L+.1,FRONT-.3],[R-.1,back+.1]])s.p.beam(0x5a4030,[x,0,z],[x,2.55,z],.045);
 for(let i=0;i<5;i++)s.c.sheet(3,4,(u,v)=>[X(330)+i*.46+(u-.5)*.36,1.75-.55*v+.0,back+.22+.05*sin(u*3+v*4+i)],HOT[i]);s.p.beam(0xf0e8d8,[X(330)-.4,1.77,back+.2],[X(330)+2.3,1.77,back+.2],.01,1,4);for(const q of[-.4,2.3])s.p.beam(0x2f5a5a,[X(330)+q,1,back+.12],[X(330)+q,1.8,back+.2],.025);
 mat(s,D,0x4fa8a0,0xffd070);
}
function katto(s,fx,D){
 const L=-7.8,R=7.8,back=-3.6,B=D.blocks;katot(s,fx,L);kansi(s,{L,R,back,rail:0x5a4a78,wall:0xc86a50,m:20,floorC:(u,v)=>(floor(u*20)+floor(v*10))%2?0xb0a8b4:0xbcb4be});
 s.p.box(0xa87648,-1.6,.03,.6,7.0,.05,4.4);for(let i=0;i<12;i++)s.p.box(blend(0xc89058,0x8a5a38,.3*(i%3)),-1.6,.06,-1.42+i*.366,7.0,.03,.33);rug(s,-1.2,.75,2.4,1.5,[0xff5fa8,0xffd84a,0x4fe0c8,0x6a3aa0,0xff8a3a],9);
 {const [x,z,w,d]=mid(B[0]);s.p.box(0x9a683e,x,.36,z,w,.08,d);for(const e of[-1,1])s.p.box(0x7a4a2a,x+e*(w/2-.2),.18,z,.10,.34,d-.1);candle(s,fx,x-.6,.40,z,.2,1);candle(s,fx,x+.5,.40,z+.1,.14,2);mug(s,x-.2,.40,z+.3);mug(s,x+.9,.40,z-.2);s.p.put(geo.cyl(1.2,14),0x4f8ac8,x+.1,.46,z-.15,[.26,.12,.26]);for(let i=0;i<7;i++)s.p.put(geo.ball(0),0xf0c060,x+.1+.12*cos(i),.54,z-.15+.12*sin(i),.08)}
 {const [x,z,,d]=mid(B[1]);sofa(s,x,z,PI/2,d,0x3f7a9a,1)}
 // Kaiutin, palmu ja paistohetki
 {const [x,z]=mid(B[2]);set(s,x-.35,0,z,-.35,1.3,k=>extras.pa(k));s.p.put(geo.cyl(1.2,14),0xd8754a,x+.65,.3,z,[.36,.6,.36]);s.p.tube(0xa8743e,[[x+.65,.5,z],[x+.72,1.4,z],[x+.60,2.2,z]],.10,.07,7,6);for(let i=0;i<8;i++){const a=i*TAU/8;s.p.sheet(6,2,(u,v)=>{const w=.19*sin(PI*min(1,u+.1))*(v-.5)*2;return[x+.60+cos(a)*1.1*u-sin(a)*w,2.2+.4*sin(u*2.6)-.5*u*u,z+sin(a)*1.1*u+cos(a)*w]},u=>blend(0x2f8a4a,0x9adf5a,u));s.p.sheet(6,2,(u,v)=>{const w=.19*sin(PI*min(1,u+.1))*(.5-v)*2;return[x+.60+cos(a)*1.1*u-sin(a)*w,2.2+.4*sin(u*2.6)-.5*u*u,z+sin(a)*1.1*u+cos(a)*w]},u=>blend(0x2a7a44,0x7ac84a,u))}}
 for(let i=0;i<5;i++)boxi(s,L+1.6+i*2.6,.0,back+.38,2.0,i);{const x=X(626),z=Z(420);s.p.put(geo.ball(2),0xd8402c,x,.92,z,[.42,.30,.42]);for(let i=0;i<3;i++)s.p.beam(0x3a3448,[x+.35*cos(i*2.1),0,z+.35*sin(i*2.1)],[x+.2*cos(i*2.1),.8,z+.2*sin(i*2.1)],.03);s.g.put(geo.disc(16),0xff8a3a,x,1.13,z,.33,-PI/2);for(let i=0;i<5;i++)s.p.beam(0xb8583a,[x-.25+i*.12,1.17,z-.16],[x-.25+i*.12,1.17,z+.16],.035,1,6);fx.smoke(x,1.25,z,0xffffff,1);fx.glow(x,1.2,z,0xff8a3a,1.4,.4,4)}
 // Valosarjat tolpasta tolppaan
 const P=[[L+.3,FRONT-.4],[L+.3,back+.3],[1.2,back+.3],[R-.3,back+.3]];for(const [x,z] of P){s.p.beam(0x7a5a40,[x,0,z],[x,3.0,z],.055)}for(let k=0;k<3;k++)garland(s,[P[k][0],2.95,P[k][1]],[P[k+1][0],2.95,P[k+1][1]],.45,16,(p,i)=>{s.g.put(geo.ball(1),[0xffe0a0,0xffa8c8,0xa0f0e0,0xffd070][(i+k)%4],p[0],p[1]-.10,p[2],.07);if(i%5===2)fx.glow(p[0],p[1]-.1,p[2],0xffd890,1.3,.25+.35*yo(),i+k*3)});garland(s,[L+.3,2.95,FRONT-.4],[1.2,2.95,back+.3],.7,24,(p,i)=>s.g.put(geo.ball(1),HOT[i%6],p[0],p[1]-.10,p[2],.06));
 // Kattoluukku, josta tullaan ylös, ja kaukoputki
 {const x=X(520),z=Z(262)-.75;s.p.beam(0x5a4a78,[x-.25,0,z+.2],[x,1.2,z],.03);s.p.beam(0x5a4a78,[x+.25,0,z+.2],[x,1.2,z],.03);s.p.beam(0x5a4a78,[x,0,z-.25],[x,1.2,z],.03);s.p.beam(0xffd84a,[x+.15,1.18,z+.35],[x-.2,1.52,z-.5],.08,1.4,10);s.p.put(geo.ring(.2,12),0xc88a2a,x-.2,1.52,z-.5,.12)}
 mat(s,D,0x6a3aa0,0xffd84a);
}

// ---------- Otakko toisen ----------
function otakko(s,fx,D){
 const B=D.blocks,L=-9.3,R=9.3;
 shell(s,{left:L,right:R,top:3.6,rim:0x10131f,skirt:0x2a3450,panel:0x3a4a6a,panelH:1.1,wall:(u,v)=>(floor(v*30)%6===0||floor(u*60+floor(v*5)*3)%12===0)?0xd8a83a:0xf0c050,floor:{n:52,m:26,color:(u,v)=>(floor(u*26)*3+floor(v*13)*5)%7===0?0xc8503a:(floor(u*26)+floor(v*13))%2?0x3a4258:0x444e68}});
 bar(s,fx,B[0],{wood:0x2f4a6a,top:0xe0b060,trim:0xff7a4a,glow:0x4fe0d8,glass:0x16283a,seed:4});
 // Palvelinkaappipöydät: vilkkuvat valot jaloissa
 for(const [i,b] of[[0,B[3]],[1,B[4]]]){const [x,z,w,d]=mid(b);s.p.box(0x1c2030,x,.38,z,w-.3,.76,d-.2);s.p.box(0xa8e0e8,x,.80,z,w,.05,d);for(let j=0;j<4;j++){s.p.box([0x3a4460,0x465272][j%2],x,.14+j*.165,z+d/2-.09,w-.4,.14,.03);for(let k=0;k<9;k++){const o=s.move(x-w/2+.35+k*.17,.14+j*.165,z+d/2-.06,m=>m.g.put(geo.ball(0),[0x7dff6a,0x4fe0ff,0xffb04a][(k+j)%3],0,0,0,.024));s.tick(t=>o.visible=sin(t*(3+((k*7+j*3)%5))+k*2.1+j)>-.1)}}mug(s,x-.4,.83,z);mug(s,x+.45,.83,z+.15);candle(s,fx,x,.83,z-.15,.12,i+2);for(const e of[-1,1])stool(s,x+e*(w/2+.42),z,.50,HOT[i*2+(e+1)/2])}
 // DJ-koppi, jossa on maailman siistein kaapelointi
 {const [x,z,w,d]=mid(B[1]);s.p.box(0x232a42,x,.52,z+.2,w,1.04,d-.5);s.p.box(0xe0b060,x,1.07,z+.15,w+.1,.07,d-.3);for(let i=0;i<14;i++){const q=x-w/2+.25+i*(w-.5)/13,o=s.move(q,.15,z+d/2-.03,k=>k.g.box(HOT[i%6],0,.5,0,.13,1,.02));s.tick(t=>o.scale.y=.12+.62*abs(sin(t*3.1+i*.9)*sin(t*1.3+i*.4)))}set(s,x-.5,1.11,z+.15,0,1.5,k=>extras.decks(k));set(s,x+1.15,1.11,z+.1,-.2,1.4,k=>extras.dm(k));
  for(let i=0;i<7;i++)s.p.tube(RAIN[i],[[x+w/2+.05,1.0,z-.1+i*.05],[x+w/2+.22,.7,z-.1+i*.05],[x+w/2+.22,.1,z-.1+i*.05],[x+w/2+.22,.1,BACK+.2+i*.05]],.02,.02,5,8);for(const e of[-1,1])set(s,x+e*(w/2+.65),0,BACK+.75,-e*.25,1.35,k=>extras.pa(k));for(let i=0;i<2;i++){s.p.box(0x1a1e2e,x-.8+i*1.6,2.35,BACK+.12,1.35,.85,.08);s.g.sheet(18,10,(u,v)=>[x-.8+i*1.6+(u-.5)*1.24,1.98+v*.74,BACK+.17],(u,v)=>{const q=floor(v*10);return(floor(u*18)*(q*3+5+i)+q*7)%5<2?[0x7dff6a,0x4fe0ff][i]:0x0f1a2a})}fx.glow(x,2.4,BACK+.6,0x4fe0ff,3.4,.25,4)}
 // Jukeboksi
 {const [x,z,w]=mid(B[2]);at(s,x,0,z,PI/2,()=>{s.p.box(0xb8402c,0,.75,0,1.25,1.5,.85);s.p.put(geo.cyl(1,24),0xb8402c,0,1.5,0,[.625,.85,.625],PI/2);s.p.box(0x2a1a24,0,1.36,.43,.86,.62,.03);for(let i=0;i<3;i++){const P=[];const q=.57-.07*i;P.push([-q,.15,.44]);for(let j=0;j<=14;j++){const a=PI-j*PI/14;P.push([q*cos(a),1.5+q*sin(a),.44])}P.push([q,.15,.44]);s.g.tube([0xffb04a,0xff5fa8,0x4fe0c8][i],P,.028,.028,6,34)}for(let i=0;i<12;i++)s.g.box([0xfff0c0,0xffc0d8][i%2],-.30+(i%4)*.2,1.18+floor(i/4)*.17,.45,.16,.10,.01);s.p.box(0xe8c060,0,.55,.44,.86,.62,.03);for(let i=0;i<7;i++)s.p.box(0x8a5a20,-.33+i*.11,.55,.46,.03,.54,.02)});const v=s.move(x+.44,1.52,z,k=>{k.p.put(geo.cyl(1,20),0x18141f,0,0,0,[.26,.02,.26],0,0,PI/2);k.g.put(geo.cyl(1,10),0xffd84a,.01,0,0,[.08,.025,.08],0,0,PI/2);k.g.put(geo.ball(0),0xff5fa8,.02,.05,0,.02)});s.tick(t=>v.rotation.x=t*2.4);fx.glow(x+.7,1.3,z,0xffa060,2.6,.45,1)}
 // Japanilainen festarijuliste, Tallinnan torni ja kissa kaiuttimella
 poster(s,X(392),2.5,BACK+.05,0,1.25,1.6,1);for(let i=0;i<5;i++)s.p.box(0xc8342c,X(392)+.78,3.05-i*.24,BACK+.06,.12,.05,.02),s.p.box(0xc8342c,X(392)+.78,2.98-i*.24,BACK+.06,.03,.16,.02);poster(s,X(452),2.45,BACK+.05,0,1.0,1.3,3,.03);
 for(let i=0;i<4;i++){const x=X(340)+i*1.35,l=s.move(x,2.95,-.4+.5*(i%2),k=>{k.c.put(geo.ball(2),[0xff6a4a,0xffd070][i%2],0,0,0,[.30,.36,.30]);for(let j=-2;j<=2;j++)k.c.put(geo.ring(.02,18),0x8a2a1a,0,j*.12,0,.30*Math.sqrt(1-(j*.12/.36)**2),PI/2);k.p.box(0x2a1a1a,0,.36,0,.2,.05,.2);k.p.box(0x2a1a1a,0,-.36,0,.2,.05,.2);k.p.beam(0x2a1a1a,[0,.38,0],[0,1.1,0],.01,1,4)});s.tick(t=>l.rotation.z=.05*sin(t*.9+i));fx.glow(x,2.95,-.4+.5*(i%2),0xff9a5a,1.7,.35,i)}
 view(s,L+.05,2.3,.6,PI/2,1.8,1.3,{frameC:0xe8dcc8});poster(s,L+.05,2.4,3.3,PI/2,1.0,1.3,4);plant(s,R-.6,BACK+.7,0,1.5);
 letters(s.g,'OTAKKO TOISEN',u=>u<.5?0xff8a5a:0x5af0e0,X(225),3.14,BACK+.34,.072,.05);
 mat(s,D,0xff7a4a,0x2f4a6a);
}

// ---------- Iltakoulu ----------
function iltakoulu(s,fx,D){
 const B=D.blocks,L=-9.3,R=9.3;
 shell(s,{left:L,right:R,top:3.7,rim:0x1a1210,skirt:0x4a2c1a,panel:0x8a5632,panelH:1.45,wall:(u,v)=>(floor(u*44)%4===0)?0xc8a860:0xd8b870,floor:{n:52,m:15,color:planks([0x8e5a34,0x7e4e2c,0x9c663c],15,27)}});
 bar(s,fx,B[0],{wood:0x6a3a22,top:0xb8743a,trim:0xe0a83a,glow:0xffb050,glass:0x4a3a2a,seed:9});letters(s.g,'ILTAKOULU',0xffc860,X(596),3.14,BACK+.34,.075,.05);fx.glow(X(596),3.3,BACK+.5,0xffb050,3,.25,3);
 // Liitutaulu: nuotteja ja aaltomuoto, viereen karttakeppi, kello ja aakkoset
 {const x=X(352),y=2.35;s.p.box(0x2a5a44,x,y,BACK+.09,3.3,1.35,.05);frame(s,x,y,BACK+.12,3.3,1.35,0xa8703c);const c=0xf4f4e8;const W=[];for(let i=0;i<=40;i++)W.push([x-1.4+i*.035*2,y+.30+.20*sin(i*.9)*sin(i*.16),BACK+.135]);s.p.tube(c,W,.012,.012,4,60);for(let j=0;j<5;j++)s.p.box(c,x-.55,y-.14-j*.07,BACK+.125,1.6,.010,.006);for(let i=0;i<6;i++){const nx=x-1.2+i*.26,ny=y-.38+.07*((i*3)%5);s.p.put(geo.ball(0),c,nx,ny,BACK+.13,[.05,.035,.01]);s.p.box(c,nx+.045,ny+.12,BACK+.13,.012,.24,.006)}for(let i=0;i<3;i++)s.p.box([0xffd0a0,0xffb0c0,0xb0e8ff][i],x+.9,y-.15-i*.15,BACK+.13,.75-.15*i,.035,.006);s.p.box(0xb87a48,x,y-.74,BACK+.20,3.2,.05,.18);for(let i=0;i<5;i++)s.p.put(geo.cyl(1,6),[0xffffff,0xffe07a,0xffa0b0,0xa0e0ff,0xffffff][i],x-1.2+i*.2,y-.70,BACK+.20,[.018,.12,.018],0,0,PI/2);s.p.box(0x4a4a5a,x+1.2,y-.68,BACK+.2,.26,.08,.12);s.p.beam(0xd8a860,[x+1.95,.1,BACK+.35],[x+1.75,2.6,BACK+.15],.022);
  s.p.put(geo.cyl(1,24),0x6a3a22,x-2.25,3.05,BACK+.12,[.36,.10,.36],PI/2);s.p.put(geo.disc(24),0xfff8e8,x-2.25,3.05,BACK+.18,.30);const h=[.14,.23].map((l,j)=>s.move(x-2.25,3.05,BACK+.20,k=>k.p.box(0x2a1a1a,0,l/2,0,.03,l,.008)));s.tick(t=>{h[0].rotation.z=-t*.05;h[1].rotation.z=-t*.6})}
 // DJ-nurkka opettajan pöydällä
 {const [x,z,w,d]=mid(B[1]);s.p.box(0xa8703c,x,.80,z,w,.09,d);s.p.box(0x7a4a28,x,.42,z+d/2-.15,w-.2,.68,.06);for(const e of[-1,1])s.p.box(0x8a5632,x+e*(w/2-.3),.40,z-.05,.5,.76,d-.2);set(s,x-.35,.85,z+.05,0,1.5,k=>extras.decks(k));set(s,x+1.15,.85,z,-.2,1.4,k=>monitor[1](k,1));for(let i=0;i<3;i++)s.p.put(geo.ball(1),0xd8342c,x+.62+.0*i,.95+.0*i,z+.35,i?.001:.10);set(s,L+.95,0,BACK+.8,.5,1.35,k=>extras.pa(k));wallLamp(s,fx,x,2.35,BACK+.1,0xffb050,1);award(s,x-1.1,2.6,BACK+.05,0,.7);award(s,x+1.05,2.55,BACK+.05,0,.6,0xc8ccd4,0x1a3a3a)}
 for(let i=2;i<5;i++){const b=mid(B[i]);pubTable(s,fx,b,0x9a5c34,i);chair(s,b[0]-b[2]/2-.42,b[1],PI/2,0x8a5632);chair(s,b[0]+b[2]/2+.42,b[1],-PI/2,0x8a5632);if(i!==3)chair(s,b[0],b[1]-b[3]/2-.45,0,0x8a5632)}
 // Karttapallo, kirjahylly ja lamput
 {const x=L+.5,z=-1.2;for(let j=0;j<4;j++){s.p.box(0x7a4a28,x,.10+j*.55,z,.62,.06,1.9);if(j<3)for(let i=0;i<13;i++)s.p.box([0x8a3a2a,0x2f5a4a,0xc89a3a,0x3a4a7a,0x7a4a6a][(i*3+j)%5],x,.35+j*.55,z-.82+i*.135,.44,.40-.04*(i%4),.10,(i%6===5)*.18)}for(const e of[-1,1])s.p.box(0x7a4a28,x,.95,z+e*.95,.62,1.9,.06);const g=s.move(x,2.18,z,k=>k.p.sheet(18,10,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[cos(b)*cos(a)*.28,sin(b)*.28,-cos(b)*sin(a)*.28]},(u,v)=>sin(u*13+2*sin(v*7))*cos(v*9+u*5)>.1?0xc8a860:0x5a8aa8));s.p.put(geo.ring(.06,18),0xe0a83a,x,2.18,z,.33,0,.4);s.p.put(geo.cyl(.6,10),0x7a4a28,x,1.90,z,[.16,.10,.16]);s.tick(t=>g.rotation.y=t*.3)}
 for(const [x,z,i] of[[X(178),Z(376),0],[X(360),Z(344),1],[X(598),Z(418),2]]){const l=s.move(x,2.6,z,k=>{k.p.put(geo.cyl(.3,16),0x2f6a4a,0,0,0,[.42,.26,.42]);k.g.put(geo.ball(1),0xffe0a0,0,-.12,0,.12);k.p.beam(0x2a1a14,[0,.1,0],[0,1.4,0],.012,1,4)});s.tick(t=>l.rotation.z=.03*sin(t*.8+i));fx.glow(x,2.45,z,0xffc070,1.9,.4,i)}
 poster(s,L+.05,2.5,1.0,PI/2,1.0,1.3,3);poster(s,L+.05,2.5,2.4,PI/2,1.0,1.3,0,.03);plant(s,L+.6,FRONT-.8,1,1.4);mat(s,D,0x2f6a4a,0xd8b870);
}

// ---------- Batman ----------
function batman(s,fx,D){
 const B=D.blocks,L=-9.3,R=9.3,V=0xb07aff;
 shell(s,{left:L,right:R,top:3.7,rim:0x0e0a18,skirt:0x2a1c3a,panel:0x3a2850,panelH:1.2,wall:(u,v)=>{const a=fr(u*9)-.5,b=fr(v*3.2+(floor(u*9)%2)*.5)-.5;return abs(a)<.34&&b<batTop(abs(a)/.34)*.5&&b>batLow(abs(a)/.34)*.5?0x3a2a5a:0x4a3670},floor:{n:44,m:22,color:tiles(0x2a2236,0x4a3a58,22,11)}});
 bar(s,fx,B[0],{wood:0x33243f,top:0x7a4a8a,trim:0xffd84a,glow:V,glass:0x1a1430,seed:13});
 // Neonlepakko ja PUB
 {const x=X(239),y=3.18,P=batLine(.95);bat(s.g,0xffc83a,X(412),2.98,BACK+.16,.95);tubeSign(s,fx,0xfff0a0,P,X(412),2.98,BACK+.20,.98,1,.8);letters(s.g,'PUB',0xff5fa8,x,y,BACK+.34,.11,.06);fx.glow(x,y,BACK+.5,0xff5fa8,2.4,.45,2)}
 // Pahvilepakot katossa, jokaisella nimilappu
 for(let i=0;i<9;i++){const x=-7.6+i*1.85,z=-2.6+((i*5)%4)*1.5,c=[0x2a1c3a,0x6a4a9a,0x1c1428][i%3],b=s.move(x,3.15-.25*(i%2),z,k=>{k.p.put(geo.ball(1),c,0,0,0,[.10,.16,.09]);for(const e of[-1,1]){k.p.put(geo.cyl(0,4),c,e*.05,.17,0,[.035,.12,.03]);k.g.put(geo.ball(0),0xffe06a,e*.035,.05,.085,.018)}k.p.box(0xfff4d8,0,-.24,.02,.16,.08,.01);k.p.beam(0x5a4a6a,[0,.15,0],[0,.8,0],.008,1,4)}),W=[-1,1].map(e=>{const g=s.move(x,3.15-.25*(i%2),z,k=>k.p.sheet(9,2,(u,v)=>[e*(.06+.62*u),lerp(batLow(.15+.85*u),batTop(.15+.85*u),v)*.62,0],c));return[g,e]});s.tick(t=>{const a=.25*sin(t*.5+i);b.rotation.y=a;for(const [g,e] of W){g.rotation.set(0,a+e*(.25+.25*sin(t*2.2+i)),0)}})}
 // Pubivisa: pöytä, laput, mikrofoni ja pistetaulu
 {const b=mid(B[1]);pubTable(s,fx,b,0x6a4060,1);for(const e of[-1,1]){chair(s,b[0]+e*.65,b[1]-b[3]/2-.45,0,0x5a3a6a);chair(s,b[0]+e*(b[2]/2+.42),b[1],-e*PI/2,0x5a3a6a)}for(let i=0;i<4;i++)s.p.box([0xffffff,0xffe89a][i%2],b[0]-.9+i*.55,.82,b[1]+.25-.2*(i%2),.28,.01,.38,0,.3*(i%3-1));s.p.put(geo.cyl(1,12),0xd8342c,b[0]+.15,.86,b[1]+.35,[.09,.09,.09]);s.g.put(geo.ball(1),0xffd84a,b[0]+.15,.93,b[1]+.35,.07);
  const x=X(545),y=2.3;s.p.box(0x1c2a3a,x,y,BACK+.09,2.3,1.35,.05);frame(s,x,y,BACK+.12,2.3,1.35,0xffd84a);for(let i=0;i<4;i++){s.p.box(HOT[i],x-.75,y+.42-i*.27,BACK+.13,.55,.13,.01);for(let j=0;j<=4+((i*3)%5);j++)s.g.box(0xfff4d8,x-.30+j*.13,y+.42-i*.27,BACK+.13,.03,.15,.01)}s.g.put(geo.ring(.28,16),0xff5fa8,x+.88,y+.12,BACK+.14,.13);s.g.box(0xff5fa8,x+.90,y-.14,BACK+.14,.05,.12,.01);s.g.put(geo.ball(0),0xff5fa8,x+.90,y-.32,BACK+.14,.045)}
 {const b=mid(B[2]);pubTable(s,fx,b,0x6a4060,2);chair(s,b[0]-b[2]/2-.42,b[1],PI/2,0x5a3a6a);chair(s,b[0]+b[2]/2+.42,b[1],-PI/2,0x5a3a6a);const c=mid(B[4]);pubTable(s,fx,c,0x6a4060,3);chair(s,c[0]-c[2]/2-.42,c[1],PI/2,0x5a3a6a);chair(s,c[0],c[1]-c[3]/2-.45,0,0x5a3a6a)}
 // Tikkataulu ja juliste, johon tikka osui
 {const x=X(450),y=2.1;s.p.put(geo.cyl(1,30),0x1c1420,x,y,BACK+.10,[.56,.10,.56],PI/2);s.p.sheet(40,6,(u,v)=>{const a=u*TAU,q=.03+.45*v;return[x+cos(a)*q,y+sin(a)*q,BACK+.16]},(u,v)=>{const i=floor(u*20),j=floor(v*6);return j===5||j===3?(i%2?0xd8342c:0x2f8a4a):i%2?0xf4e8d0:0x1c1420});s.g.put(geo.ball(0),0xff4a4a,x,y,BACK+.17,.035);for(const [a,b,c] of[[.18,.10,0],[-.75,.32,1],[.92,-.1,2]]){s.p.beam(0xd8d8e0,[x+a,y+b,BACK+.12],[x+a+.03,y+b+.03,BACK+.38],.014,1,5);s.p.box(HOT[c],x+a+.035,y+b+.035,BACK+.42,.10,.10,.10,0,0,.7)}poster(s,x+1.05,y+.0,BACK+.05,0,.72,.95,2)}
 // Lasikaappi täynnä pikkulepakoita
 {const [x,z,w,d]=mid(B[3]);s.p.box(0x4a2c5a,x,1.15,z-.15,w,2.3,d-.4);s.p.box(0x1c1430,x,1.25,z+d/2-.34,w-.2,1.9,.02);for(let j=0;j<4;j++){s.p.box(0x7a5a9a,x,.42+j*.48,z+d/2-.24,w-.2,.03,.22);for(let i=0;i<5;i++)bat(s.p,[0xffd84a,0xff8ab0,0x8af0e0,0xc8a0ff,0x8a5030][(i+j*2)%5],x-w/2+.32+i*(w-.6)/4,.58+j*.48,z+d/2-.22,.13)}for(const e of[-1,1])s.p.box(0xffd84a,x+e*(w/2-.05),1.25,z+d/2-.13,.05,2.0,.04);s.g.box(0xffe0a0,x,2.18,z+d/2-.2,w-.3,.03,.03);fx.glow(x,1.4,z+d/2+.1,V,2.4,.3,5)}
 for(let i=0;i<2;i++)poster(s,L+.05,2.5,-2.6+i*4.6,PI/2,1.0,1.3,i*2+1);set(s,L+.8,0,1.0,PI/2,1.2,k=>extras.pa(k));{const l=s.move(X(566),2.6,Z(344),k=>{k.p.put(geo.cyl(.3,16),0x6a3a8a,0,0,0,[.48,.26,.48]);k.g.put(geo.ball(1),0xffe0a0,0,-.12,0,.12);k.p.beam(0x1a1020,[0,.1,0],[0,1.4,0],.012,1,4)});s.tick(t=>l.rotation.z=.03*sin(t*.8));fx.glow(X(566),2.45,Z(344),0xffc070,2,.4,0)}
 mat(s,D,0x6a3a8a,0xffd84a);
}

// ---------- Levykauppa ----------
function levyt(s,fx,D){
 const B=D.blocks,L=-9.3,R=9.3,r=seeded(33);
 shell(s,{left:L,right:R,top:3.7,rim:0x18202c,skirt:0x2a4a5a,wall:(u,v)=>{const q=fr(u*3+v*.8);return q<.33?0xf4c04a:q<.66?0xf0904a:0xe06050},floor:{n:48,m:20,color:(u,v)=>(floor(u*24)+floor(v*10))%2?0x3f6a78:0x4a7886}});
 // Seinähylly: kannet eteenpäin, alla pitkät rivit
 {const [x,z,w]=mid(B[0]);for(let j=0;j<2;j++){s.p.box(0x9a683e,x,.05+j*.58,z,w,.07,.95);for(let i=0;i<78;i++)s.p.box(blend(RAIN[floor(r()*7)],r()>.5?0xffffff:0x1a1024,.4*r()),x-w/2+.1+i*(w-.2)/77,.34+j*.58,z+.05,.07,.46,.62,0,0,r()>.94?.15:0)}s.p.box(0x9a683e,x,1.22,z,w,.07,.95);
  for(let j=0;j<2;j++){s.p.box(0x7a4a2a,x,1.42+j*.85,BACK+.22,w,.05,.22);for(let i=0;i<11;i++){const q=x-w/2+.52+i*(w-1.0)/10,c=[RAIN[(i*3+j)%7],RAIN[(i*5+j*2+3)%7],0xfff4d8,0x1c1430],k=(i*7+j*3)%5;s.p.sheet(9,9,(u,v)=>[q+(u-.5)*.74,1.45+j*.85+v*.74,BACK+.24-.08*v],(u,v)=>{const a=u-.5,b=v-.5,d=hypot(a,b);return k===0?(d<.32?c[1]:c[0]):k===1?(floor((u+v)*5)%2?c[0]:c[1]):k===2?(floor(d*9)%2?c[2]:c[0]):k===3?(b<.2*sin(u*9)?c[3]:c[1]):(abs(a)<.12||abs(b)<.12?c[2]:c[0])})}}
  for(let i=0;i<5;i++){s.p.box(0xfff4d8,x-w/2+1.0+i*(w-2)/4,1.33,z+.47,.9,.17,.02);s.p.box(HOT[i],x-w/2+1.0+i*(w-2)/4,1.33,z+.485,.6,.05,.01)}}
 for(const [i,b] of[[0,B[2]],[1,B[3]]]){const [x,z,w,d]=mid(b);crate(s,x,z,w,d,50+i*7)}
 // Tiski: levysoitin, kassa ja puoli metriä kasetteja
 {const [x,z,w,d]=mid(B[1]);s.p.box(0x2a4a5a,x,.50,z,w,1.0,d);for(let i=0;i<14;i++)vinyl(s,x-w/2+.30+(i%7)*(w-.6)/6,.30+.40*floor(i/7),z+d/2+.02,.19,0,PI/2),s.p.put(geo.disc(12),RAIN[(i*3)%7],x-w/2+.30+(i%7)*(w-.6)/6,.30+.40*floor(i/7),z+d/2+.035,.07);s.p.box(0xe0b060,x,1.03,z,w+.12,.07,d+.12);set(s,x-.95,1.07,z+.05,0,1.4,k=>extras.decks(k));s.p.box(0x7a2a3a,x+.75,1.24,z,.62,.34,.52);s.p.box(0x9a3a4a,x+.75,1.45,z-.14,.62,.26,.18,-.25);s.g.box(0x8affc0,x+.75,1.47,z-.03,.40,.10,.01,-.25);for(let i=0;i<12;i++)s.p.box(0xf4e8d0,x+.55+(i%4)*.13,1.42,z+.05+floor(i/4)*.09,.09,.03,.06);for(let i=0;i<12;i++)cassette(s.p,x+1.6,1.075+i*.036,z-.1,HOT[i%6],.12*(i%3-1));mug(s,x+.2,1.07,z+.4)}
 letters(s.g,'LEVYT',u=>HOT[floor(u*5)%6],X(626),3.05,BACK+.16,.15,.07);tubeSign(s,fx,0x4fe0c8,Array.from({length:33},(_,i)=>[.62*cos(i/32*TAU),.62*sin(i/32*TAU)]),X(626)+.0,2.05,BACK+.14,1,2,.6);tubeSign(s,fx,0xff5fa8,Array.from({length:17},(_,i)=>[.22*cos(i/16*TAU),.22*sin(i/16*TAU)]),X(626),2.05,BACK+.14,1,3,.4);{const d=s.move(X(626),2.05,BACK+.10,k=>{k.p.put(geo.disc(30),0x18141f,0,0,0,.58);for(let i=0;i<4;i++)k.p.put(geo.ring(.012,30),0x4a4458,0,0,.01,.26+i*.08);k.g.box(0xffd84a,.1,0,.02,.10,.03,.01)});s.tick(t=>d.rotation.z=-t*1.2)}
 // Kuuntelupiste
 {const [x,z,w,d]=mid(B[4]);s.p.box(0x9a683e,x,.50,z,w,1.0,d);s.p.box(0xe0b060,x,1.02,z,w+.1,.06,d+.1);set(s,x-.05,1.05,z-.1,0,1.25,k=>extras.decks(k));s.p.beam(0x2a2436,[x+.55,1.05,z-.45],[x+.55,1.95,z-.45],.03);set(s,x+.55,1.70,z-.38,0,1.9,k=>extras.phones(k));set(s,x-.55,1.05,z+.42,.4,1.6,k=>extras.phones(k));stool(s,x+.1,z+1.15,.50,0xff8a5a);fx.glow(x,1.6,z,0xffb060,1.6,.25,6)}
 rug(s,X(470),Z(300)+.1,1.3,.75,[0x18141f,0x2a2438,0x18141f,0x2a2438,0xffd84a],10);for(let i=0;i<3;i++)poster(s,L+.05,2.45,-1.6+i*1.75,PI/2,1.15,1.5,i*2);
 for(let i=0;i<6;i++){const x=-7.5+i*2.4,b=s.move(x,3.0-.2*(i%2),.8+.7*(i%3),k=>{vinyl(k,0,0,0,.34,0,PI/2);k.p.put(geo.disc(14),RAIN[i],0,0,.012,.12);k.p.put(geo.disc(14),RAIN[i],0,0,-.012,.12,PI);k.p.beam(0xd8c8a8,[0,.34,0],[0,1.0,0],.008,1,4)});s.tick(t=>b.rotation.y=.8*sin(t*.4+i*1.3))}
 plant(s,R-.6,FRONT-.9,0,1.6);mat(s,D,0xe06050,0xf4c04a);
}

// ---------- Musakauppa Vonkuva Transistori ----------
// Moduulikaappi: rivejä nuppeja, vilkkuvia valoja ja kytkentäjohtoja
function modular(s,fx,x,y,z,w,h,seed){const r=seeded(seed),n=floor(w/.62),m=floor(h/.62);s.p.box(0x7a4a2a,x,y,z,w+.16,h+.16,.34);
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=x-w/2+(i+.5)*w/n,p=y-h/2+(j+.5)*h/m,c=[0xe8e4dc,0x2a2a3a,0xd8c8a0,0x3a5a6a,0xc85a48][floor(r()*5)],u=blend(c,c===0x2a2a3a||c===0x3a5a6a?0xffffff:0x000000,.72);s.p.box(c,q,p,z+.18,w/n-.03,h/m-.03,.04);
  for(let a=0;a<3;a++)s.p.put(geo.cyl(.8,10),u,q-.16+a*.16,p+.12,z+.23,[.05,.07,.05],PI/2);for(let a=0;a<3;a++)s.p.put(geo.disc(8),0x121018,q-.16+a*.16,p-.16,z+.206,.035);
  const L=s.move(q-.16+.16*floor(r()*3),p,z+.22,k=>k.g.put(geo.ball(0),HOT[floor(r()*6)],0,0,0,.032)),f=1.2+r()*3,o=r()*6;s.tick(t=>L.visible=sin(t*f+o)>-.1)}
 for(let i=0;i<n*m*.55;i++){const a=[x+(r()-.5)*(w-.3),y+(r()-.5)*(h-.3)],b=[a[0]+(r()-.5)*1.6,y+(r()-.5)*(h-.3)];b[0]=max(x-w/2+.15,min(x+w/2-.15,b[0]));s.p.tube(HOT[i%6],[[a[0],a[1],z+.2],[a[0],a[1]-.05,z+.34],[(a[0]+b[0])/2,min(a[1],b[1])-.22,z+.42],[b[0],b[1]-.05,z+.34],[b[0],b[1],z+.2]],.018,.018,5,14)}
 fx.glow(x,y,z+.5,0x8af0e0,w*.6,.22,seed)}
function soitin(s,fx,D){
 const B=D.blocks,L=-9.3,R=9.3,r=seeded(82);
 shell(s,{left:L,right:R,top:3.8,rim:0x161428,skirt:0x2a3a5a,wall:(u,v)=>{const q=fr(u*9+.5*floor(v*8)),d=abs(q-.5)+abs(fr(v*8)-.5);return d<.18?0x58c0b4:0x3a9a94},floor:{n:60,m:26,color:(u,v)=>{const a=(floor(u*20)+floor(v*9))%3;return a?a===1?0x4a3a5e:0x54436a:0x5e4c76}}});
 // Syntikkaseinä: kaksi hyllyä koskettimia ja yläpuolella moduulikaappi
 {const [x,z,w]=mid(B[0]);for(let j=0;j<2;j++){const y=.50+j*.62;s.p.box(0xb87a48,x,y,z-.05,w,.06,.92);for(let i=0;i<4;i++)set(s,x-w/2+.98+i*(w-1.96)/3,y+.04,z+.02,0,1.3,k=>synth[(i+j*2)%4](k))}for(const e of[-1,0,1])s.p.box(0x7a4a2a,x+e*(w/2-.04),.6,z-.05,.08,1.2,.9);modular(s,fx,x,2.55,BACK+.22,w-.4,1.5,5);
  for(let i=0;i<4;i++){s.p.box(0xfff4d8,x-w/2+.98+i*(w-1.96)/3,.40,z+.44,.5,.13,.02);s.p.box(HOT[i],x-w/2+.98+i*(w-1.96)/3,.40,z+.455,.3,.04,.01)}}
 // Kaiutintorni
 {const [x,z,w]=mid(B[3]);for(let i=0;i<2;i++){const y=.62+i*1.18;s.p.box(0x2a2234,x,y,z,w-.1,1.12,.95);s.p.box(0xd8a04a,x,y+.57,z,w-.06,.03,.97);const c=s.move(x,y-.08,z+.48,k=>{k.p.put(geo.disc(24),0x14101c,0,0,0,.38);k.p.put(geo.ring(.10,24),0x6a5a7a,0,0,.02,[.38,.38,.3]);k.p.put(geo.ball(1),0xff8a3a,0,0,.02,[.12,.12,.06])});s.tick(t=>c.scale.z=1+.8*max(0,sin(t*7.7+i)));s.p.put(geo.disc(12),0x14101c,x,y+.42,z+.485,.09)}plant(s,x,z,2.42,1)}
 // Tiski: kassa ja kuusi laitetta myynnissä
 {const [x,z,w,d]=mid(B[1]);s.p.box(0x2a3a5a,x,.50,z,w,1.0,d);for(let i=0;i<7;i++)s.p.box(i%2?0xff8a3a:0xffd84a,x-w/2+(i+.5)*w/7,.50,z+d/2+.015,w/7-.08,.70,.02);s.p.box(0xe0b060,x,1.03,z,w+.12,.07,d+.12);
  for(let i=0;i<6;i++){const q=x-w/2+.36+i*(w-1.35)/5,c=[0x5ab86a,0x9aa0b0,0xf0d8a0,0xe86a8a,0xc83a4a,0x6a7af0][i];s.p.box(c,q,1.13,z+.18,.32,.13,.34,.18);s.p.put(geo.cyl(.8,10),0x18141f,q-.07,1.21,z+.18,[.045,.05,.045]);const l=s.move(q+.08,1.215,z+.2,k=>k.g.put(geo.ball(0),HOT[i],0,0,0,.035));s.tick(t=>l.visible=floor(t*2+i*.5)%2===0);s.p.box(0xfff4d8,q,1.08,z+.42,.22,.10,.015,-.2)}
  s.p.box(0x7a2a3a,x+w/2-.42,1.26,z-.08,.60,.36,.50);s.p.box(0x9a3a4a,x+w/2-.42,1.48,z-.18,.52,.16,.24,-.3);s.g.box(0x8affc0,x+w/2-.42,1.50,z-.05,.36,.07,.01,-.3);fx.glow(x,1.7,z,0xffd890,2.2,.25,3);
  letters(s.g,'VONKUVA',u=>HOT[floor(u*6)%6],x,3.22,BACK+.16,.085,.06);letters(s.g,'TRANSISTORI',0x4fe0ff,x,2.66,BACK+.16,.056,.05);for(let j=0;j<1;j++){s.p.box(0xb87a48,x,1.62,BACK+.24,w,.06,.42);for(let i=0;i<5;i++)set(s,x-w/2+.45+i*(w-.9)/4,1.66,BACK+.26,0,1.15,k=>i%2?effects[1](k):extras.dm(k))}}
 // Kokeilupöytä: kaksi syntikkaa, kuulokkeet ja jakkarat
 {const [x,z,w,d]=mid(B[2]);s.p.box(0xe8c890,x,.78,z,w,.08,d);for(const e of[-1,1])s.p.box(0xc85a48,x+e*(w/2-.3),.38,z,.12,.76,d-.2);set(s,x-1.15,.83,z,.06,1.5,k=>synth[2](k));set(s,x+.95,.83,z,-.06,1.5,k=>synth[3](k));set(s,x-.08,.83,z+.22,0,1.6,k=>extras.phones(k));for(const e of[-1,1])stool(s,x+e*1.05,z+1.12,.50,e<0?0x4fe0c8:0xff8a3a);rug(s,x,z+.7,2.5,1.25,[0xff8a3a,0x2a2438,0x4fe0c8,0x2a2438,0xffd84a],9)}
 // Korjauspöytä: avattu kotelo, kolvi, suurennuslamppu ja ruuvimuki
 {const [x,z,w,d]=mid(B[4]);s.p.box(0x9a683e,x,.86,z,w,.09,d);for(const a of[-1,1])for(const b of[-1,1])s.p.box(0x5a3a2a,x+a*(w/2-.1),.42,z+b*(d/2-.1),.1,.84,.1);s.p.box(0x3a3448,x-.25,.95,z,.95,.09,.55);s.p.box(0x2f8a5a,x-.25,1.0,z,.85,.02,.46);for(let i=0;i<16;i++)s.p.box([0x18141f,0xd8b04a,0xc8ccd8,0xc85a48][i%4],x-.6+(i%6)*.14,1.03,z-.15+floor(i/6)*.15,.07,.05,.05);
  s.p.beam(0xd8dce8,[x+.45,.92,z-.2],[x+.45,1.6,z-.25],.022);s.p.beam(0xd8dce8,[x+.45,1.6,z-.25],[x-.1,1.75,z-.05],.022);s.p.put(geo.cyl(.5,14),0xffd84a,x-.15,1.70,z-.03,[.17,.13,.17]);s.g.put(geo.disc(14),0xfff4c8,x-.15,1.63,z-.03,.12,PI/2);fx.glow(x-.15,1.45,z,0xffe8a0,1.2,.35,8);mug(s,x+.62,.91,z+.15);s.p.beam(0xff8a3a,[x+.25,.95,z+.25],[x+.5,.99,z+.05],.022);fx.smoke(x+.25,1.0,z+.25,0xffffff,.35)}
 for(let i=0;i<3;i++)poster(s,L+.05,2.4,-1.4+i*1.75,PI/2,1.1,1.45,i*2+1);
 // Kaapelikieput katossa
 for(let i=0;i<7;i++){const x=-7.4+i*2.45,c=s.move(x,3.05-.18*(i%2),.7+.6*(i%3),k=>{for(let j=0;j<3;j++)k.p.put(geo.ring(.10,22),HOT[i%6],0,j*.02,j*.05,[.30-.02*j,.34,.30]);k.p.beam(0xd8c8a8,[0,.3,0],[0,.95,0],.01,1,4)});s.tick(t=>{c.rotation.y=.5*sin(t*.35+i);c.rotation.z=.04*sin(t*.8+i)})}
 plant(s,R-.7,FRONT-.9,0,1.5);plant(s,L+.7,FRONT-.8,0,1.3);mat(s,D,0xff8a3a,0x2a3a5a);
}

// ---------- Hakaniemen halli ----------
function halli(s,fx,D){
 const B=D.blocks,r=seeded(19);
 shell(s,{top:4.3,rim:0x1c1a24,skirt:0x2f5a48,wall:(u,v)=>v>.86?0x3f7a5a:floor(v*22)%2&&v<.35?0xb85a40:v<.35?0xa84e38:0xf4e6c4,floor:{n:66,m:30,color:(u,v)=>{const i=floor(u*33),j=floor(v*15);return(i+j)%2?0xe8d8b8:(i*3+j)%5===0?0xa8583c:0x6a7a70}}});
 // Kaari-ikkunat ja teräspilarit
 for(const x of[-10.4,-3.6,3.5,10.4]){s.p.box(0x3f7a5a,x,2.15,BACK+.30,.26,4.3,.26);for(let j=0;j<5;j++)s.p.put(geo.ball(0),0x5a9a74,x,.5+j*.8,BACK+.45,.05);s.p.beam(0x3f7a5a,[x,3.4,BACK+.35],[x,4.25,BACK+1.5],.06)}
 for(const x of[-7,0,7]){s.g.sheet(14,8,(u,v)=>{const a=u*2-1;return[x+a*1.5,3.05+v*.95*Math.sqrt(1-a*a*.98)+.0,BACK+.05]},(u,v)=>(floor(u*14)%3===0?0xe8f4f0:blend(yo()>.5?0x2a3a7a:0xaee0f4,0xffffff,.15*(floor(v*8)%2))));s.p.tube(0x3f7a5a,Array.from({length:15},(_,i)=>{const a=PI*i/14;return[x+1.52*cos(a),3.05+.97*sin(a),BACK+.09]}),.07,.07,6,24);s.p.box(0x3f7a5a,x,3.03,BACK+.09,3.1,.10,.12)}
 // Koju: puinen etuosa, lasitiski, raidallinen katos ja kyltti
 const stall=(b,c,name,goods)=>{const [x,z,w,d]=mid(b),f=z+d/2;s.p.box(blend(c,0x1a1010,.25),x,.45,f-.35,w,.90,.66);for(let i=0,n=Math.round(w/.8);i<n;i++)s.p.box(c,x-w/2+(i+.5)*w/n,.46,f+.0,w/n-.12,.66,.03);s.p.box(0xf4ead8,x,.93,f-.35,w+.1,.07,.74);s.p.box(0xbfe4ec,x,1.30,f-.02,w,.05,.05);for(const e of[-1,1]){s.p.box(c,x+e*(w/2-.05),1.75,f-.05,.12,1.7,.12);s.p.box(c,x+e*(w/2-.05),1.75,z-d/2+.2,.12,3.0,.12)}
  s.c.sheet(Math.round(w*2.6),4,(u,v)=>[x+(u-.5)*(w+.4),2.95-.55*v,lerp(z-d/2+.1,f+.45,v)],u=>floor(u*Math.round(w*2.6))%2?0xfff4e0:c);s.c.sheet(Math.round(w*2.6)*3,1,(u,v)=>[x+(u-.5)*(w+.4),2.40-(.16+.10*abs(sin(u*Math.round(w*2.6)*PI)))*v,f+.45],u=>floor(u*Math.round(w*2.6))%2?0xfff4e0:c);
  s.p.box(0x3a2418,x,3.18,z-.1,name.length*.40+.5,.62,.09);letters(s.g,name,0xffe0a0,x,3.18,z-.03,.062,.04);goods(x,f-.35,w);fx.glow(x,2.1,f-.4,0xffd090,2.6,.28,floor(x))};
 stall(B[0],0x3f7ab0,'KALA',(x,z,w)=>{for(let i=0;i<60;i++)s.p.put(geo.ball(0),i%3?0xe8f8ff:0xc8e8f8,x+(r()-.5)*(w-.2),.98+.03*r(),z+(r()-.5)*.6,[.09,.05,.08]);for(let i=0;i<14;i++){const q=x-w/2+.35+i*(w-.7)/13;s.p.put(geo.ball(1),blend(0x9ab8d0,0x4a6a8a,.4*r()),q,1.05,z+.12,[.07,.05,.24]);s.p.put(geo.cyl(0,4),0x6a88a8,q,1.05,z-.16,[.08,.10,.02],-PI/2);s.p.put(geo.ball(0),0x1a1a24,q+.03,1.09,z+.28,.014)}for(let i=0;i<4;i++)s.p.put(geo.ball(2),0xff9a70,x-1.6+i*1.05,1.07,z-.22,[.36,.07,.12]);s.p.put(geo.ball(1),0xffe04a,x+w/2-.4,1.06,z-.2,[.10,.08,.08])});
 stall(B[1],0xc84a3a,'KEITTO',(x,z,w)=>{for(const [q,c] of[[-1.2,0xf4a878],[0,0xf0c070],[1.2,0x8ab86a]]){s.p.put(geo.cyl(1,20),0x8a8a98,x+q,1.20,z-.05,[.36,.46,.32]);s.p.put(geo.disc(20),c,x+q,1.42,z-.05,.32,-PI/2);s.p.beam(0xd8dce4,[x+q+.1,1.40,z],[x+q+.34,1.85,z+.05],.02);fx.smoke(x+q,1.55,z,0xffffff,1)}for(let i=0;i<4;i++){s.p.put(geo.cyl(1.4,12),0xfff8ec,x-1.85+i*.0+.0,1.0+i*.07,z+.15,[.15,.07,.15])}for(let i=0;i<3;i++)s.p.put(geo.ball(1),0x6a3a20,x+1.85,1.02+.07*i,z+.1,[.20,.05,.16])});
 stall(B[2],0xd89a3a,'LEIPÄ',(x,z,w)=>{for(let j=0;j<3;j++)for(let i=0;i<9-j;i++)s.p.put(geo.ball(1),blend([0x8a4a24,0xc88440,0xa8642e][(i+j)%3],0x3a1a0c,.2*r()),x-w/2+.40+j*.2+i*.46,1.04+j*.14,z-.12+.06*j,[.24,.13,.18],0,.3*(r()-.5));for(let i=0;i<5;i++)s.p.put(geo.ring(.45,14),0x7a4020,x-1.2+i*.6,1.05,z+.24,[.17,.17,.2],PI/2);for(let i=0;i<4;i++)s.p.put(geo.ring(.42,16),0x6a3418,x-1.5+i*1.0,2.15,z-.05,.23)});
 stall(B[3],0x5a3a2a,'KAHVI',(x,z,w)=>{s.p.box(0xc8803a,x-.6,1.35,z-.05,.95,.75,.5);s.p.put(geo.dome(14),0xc8803a,x-.6,1.72,z-.05,[.45,.28,.24]);s.p.put(geo.ball(0),0xffd84a,x-.6,2.02,z-.05,.07);for(let i=0;i<3;i++)s.p.beam(0xe0e4ec,[x-.9+i*.3,1.25,z+.2],[x-.9+i*.3,1.12,z+.28],.025);for(let i=0;i<8;i++)mug(s,x+.35+(i%4)*.24,.97+.0,z-.1+floor(i/4)*.26);fx.smoke(x-.6,1.7,z+.1,0xffffff,.9)});
 stall(B[5],0xe0b83a,'JUUSTO',(x,z,w)=>{for(let i=0;i<5;i++){const q=x-w/2+.42+i*(w-.8)/4;s.p.put(geo.cyl(1,18),[0xf4c84a,0xf0e0a0,0xe89a3a,0xf4d060,0xf8ecc8][i],q,1.08,z-.05,[.26,.24,.26]);for(let j=0;j<4;j++)s.p.put(geo.ball(0),0xb88420,q+.23*cos(j*.8+.4),1.08+.06*(j%2),z-.05+.23*sin(j*.8+.4),.045)}s.p.box(0xf4c84a,x,1.07,z+.26,.5,.18,.16,0,.3)});
 // Yhteinen pöytä: keittokulhot ja sanomalehti
 {const [x,z,w,d]=mid(B[4]);s.p.box(0xb87a48,x,.76,z,w,.09,d);for(const e of[-1,1])s.p.box(0x3f7a5a,x+e*(w/2-.4),.37,z,.12,.72,d*.8);for(let i=0;i<4;i++){stool(s,x-1.5+i*1.0,z-1.02,.48,0xc84a3a);const q=x-1.4+i*.95;s.p.put(geo.cyl(1.4,14),0xfff8ec,q,.86,z-.25,[.18,.10,.18]);s.p.put(geo.disc(14),0xf4b088,q,.905,z-.25,.20,-PI/2);if(i%2)fx.smoke(q,.95,z-.25,0xffffff,.45)}s.p.box(0xf0ece0,x+.3,.815,z+.32,.8,.012,.5,0,.15);for(let i=0;i<4;i++)s.p.box(0x5a5a68,x+.12+(i%2)*.36,.823,z+.22+floor(i/2)*.2,.28,.004,.12,0,.15);mug(s,x-1.0,.81,z+.3);s.p.put(geo.cyl(.8,10),0x4f8ac8,x-.2,.94,z+.05,[.09,.24,.09]);plantlet(s,x-.2,1.05,z+.05,8,.32)}
 for(const [x,z,i] of[[-6.5,1.6,0],[0,.6,1],[6.2,1.6,2],[-3.2,-1.2,3],[3.2,-1.2,4]]){const l=s.move(x,3.55,z,k=>{k.p.put(geo.cyl(.3,18),0x3f7a5a,0,0,0,[.46,.28,.46]);k.g.put(geo.ball(1),0xffe8b8,0,-.13,0,.14);k.p.beam(0x2a3a34,[0,.1,0],[0,1.3,0],.014,1,4)});s.tick(t=>l.rotation.z=.02*sin(t*.7+i));fx.glow(x,3.4,z,0xffd8a0,2.2,.35,i)}
 garland(s,[-10.8,3.9,3.4],[-3.4,4.0,-3.8],.5,18,(p,i)=>s.c.sheet(2,2,(u,v)=>[p[0]+(u-.5)*.34*(1-v),p[1]-.02-.36*v,p[2]],[0xc84a3a,0xfff4e0,0x3f7a5a,0xe0b83a][i%4]));
 mat(s,D,0x3f7a5a,0xe8d8b8);
}

// ---------- Väki, valot ja eläimet ----------
const BM=(skin,hair,type,top,c2,x={})=>({body:'normi',skin,hair:{type,color:hair},top:{type:'liivi',pattern:'tasku',colors:[top,c2,0xffd84a],under:0xfff4e4},legs:{color:0x2a2a38},shoes:{type:'maihari',color:0x2a1a14},...x});
const MYYJA=(skin,hair,type,c,hat)=>({body:'tukeva',skin,rosy:.5,hair:{type,color:hair},top:{type:'haalari',pattern:'raidat',colors:[c,0xfff4e4,c]},legs:{color:0x3a4a5a},shoes:{type:'maihari',color:0x2a1a14},...(hat?{hat}:{})});
const night=(a,b)=>yo()>.35?a:b;
export const helsinki={
 build:{valtaus,kommuuni_olohuone:olohuone,kommuuni_keittio:keittio,kommuuni_huone:huone,kommuuni_studio:kellari,kommuuni_parveke:parveke,kommuuni_katto:katto,otakko,iltakoulu,batman,levyt,halli,soitin},
 cast:{
  soitin:()=>[[{...someone(158),beard:{type:'pitkä',color:0x8a8a92},gear:['glasses']},618,202,0,0,'nyökky'],[someone(271,'bile'),248,292,0,PI,'tahti'],[someone(64),700,330,0,-PI/2,'katselu']],
  valtaus:()=>[[someone(154,'bile'),352,362,.05,.3,'dance'],[someone(233,'bile'),430,352,.05,-.6,'tahti'],[someone(82,'bile'),362,418,.05,PI*.8,'dance'],[someone(301,'bile'),512,356,0,-PI/2,'tahti'],[someone(19),96,428,.08,0,'sit'],[someone(64),158,428,.08,-.2,'sit'],[someone(37),214,276,0,PI*.9,'tahti'],[someone(271),344,232,0,.1,'selitys'],[someone(158,'bile'),628,274,.0,PI,'sit']],
  kommuuni_olohuone:()=>[[someone(154,'bile'),170,300,.06,PI/2,'sit'],[someone(301),170,352,.06,PI/2,'sit'],[someone(82,'bile'),572,284,0,PI,'raapii']],
  kommuuni_keittio:()=>[[someone(233),366,286,.02,0,'sit'],[someone(19),430,286,.02,0,'juoma'],[someone(64),500,266,0,PI,'tahti']],
  kommuuni_huone:()=>[],kommuuni_studio:()=>[[someone(271,'bile'),190,370,.06,PI/2,'sit']],
  kommuuni_parveke:()=>[],
  kommuuni_katto:()=>[[someone(158,'bile'),174,332,.06,PI/2,'sit'],[someone(37,'bile'),174,386,.06,PI/2,'sit'],[someone(82),630,392,0,.2,'juoma']],
  otakko:()=>[[BM(0xd8a07a,0x1c1420,'bun',0x2f4a6a,0xff7a4a),215,240,0,0,'katselu'],[fromLook(null,'archie'),449,276,0,.25,'nyökky'],[fromLook(null,'sirke'),540,392,0,PI*.25,'juoma'],[someone(301,'bile'),276,406,.02,PI/2,'sit'],[someone(19),400,406,.02,-PI/2,'sit'],[someone(233,'bile'),626,228,0,0,'tahti']],
  iltakoulu:()=>[[BM(0xe8bfa0,0x6a4a2a,'short',0x5a2a22,0xffd84a,{beard:{type:'mursu',color:0x6a4a2a}}),596,240,0,0,'katselu'],[someone(64),304,344,.02,PI/2,'sit'],[someone(19),416,344,.02,-PI/2,'juoma'],[someone(158),122,376,.02,PI/2,'sit'],[someone(82,'bile'),598,386,.02,0,'sit'],[someone(37),654,419,.02,-PI/2,'sit']],
  batman:()=>[[BM(0xe0b08a,0x18121c,'mohawk',0x2a1c3a,0xffd84a),239,240,0,0,'katselu'],[someone(271,'bile'),545,296,.02,0,'sit'],[someone(301),592,296,.02,0,'sit'],[someone(64),632,344,.02,-PI/2,'sit'],[someone(233,'bile'),312,405,.02,PI/2,'sit'],[someone(19),500,264,0,PI,'katselu']],
  levyt:()=>[[{...someone(37),beard:{type:'pitkä',color:0x4a2e1c},gear:['glasses']},626,202,0,0,'nyökky'],[someone(154),210,290,0,0,'raapii'],[someone(82,'bile'),298,390,0,0,'raapii'],[someone(301,'bile'),486,412,.02,PI,'tahti']],
  halli:()=>[[MYYJA(0xe8b090,0xd8d0c8,'munkki',0x3f7ab0,{type:'lippis',color:0xfff4e4}),158,214,0,0,'katselu'],[MYYJA(0xe8bfa0,0xb8602c,'bun',0xc84a3a),396,214,0,0,'tahti'],[MYYJA(0xc68a5a,0x2a1a14,'afro',0xd89a3a),634,214,0,0,'selitys'],[MYYJA(0xe0b088,0x3a2a1a,'bob',0x5a3a2a),112,376,0,.2,'katselu'],[MYYJA(0xf0c0a0,0xe0c070,'pigtails',0xe0b83a),688,376,0,-.2,'nyökky'],[fromLook(null,'mummo'),252,440,0,-PI/2,'katselu'],[someone(64),367,346,.02,0,'sit'],[someone(19),439,346,.02,0,'sit'],[someone(158),520,330,0,PI*.9,'juoma']]},
 look:{
  soitin:{wide:10.2,play:1,bg:0x12101e,hemi:[0xf4f0ff,0x5a5a80,1.3],sun:[0xfff0d8,1.25],lamps:[[-4,2.6,-2,0x8af0e0,16,7],[6.2,2.6,-2.4,0xffc070,16,6],[-1.5,2.4,1.6,0xffb0c8,12,6],[5.6,1.7,2.2,0xffe090,10,4.5]],uv:.6},
  valtaus:{play:1,bg:0x121426,hemi:[0xf0f0ff,0x5a5a80,1.3],sun:[0xfff4e0,1.2],lamps:[[-.5,2.6,.9,0xff6ad0,22,6],[-8.5,2.2,-2.6,0xffc080,14,6],[6.6,2.2,-2.4,0x8affa0,14,6],[-8,1.8,2.6,0xffa060,10,5],[7,1.8,2.6,0xb08aff,12,6]],uv:.75},
  kommuuni_olohuone:{wide:8.6,bg:0x1a1028,hemi:[0xffecd8,0x6a4a60,1.3],sun:[0xffe8c8,1.2],lamps:[[-1.2,2.6,.4,0xffc080,20,7],[4,2.4,-3,0xffb060,12,5],[-6,2,2.6,0xff8ab0,8,5]],uv:.5},
  kommuuni_keittio:{wide:7.5,bg:0x1a2030,hemi:[0xfff6e6,0x9a7a60,1.4],sun:[0xfff0d0,1.3],lamps:[[0,2.2,0,0xffd090,18,6.5],[2.2,1.4,-2.8,0xff9a50,10,4]],uv:.35},
  kommuuni_huone:{wide:7.5,bg:0x120e28,hemi:[0xf0e4ff,0x5a4680,1.2],sun:[0xffe8d8,1.1],lamps:[[-2.4,1.4,-2.2,0xff9060,16,5],[3,2,-3,0xa0b0ff,12,5.5],[-4,2.8,1,0xffc0a0,10,6]],uv:.55},
  kommuuni_studio:{wide:8,play:1,bg:0x0e0a16,hemi:[0xffe4d0,0x4a3a58,1.05],sun:[0xffe0c0,1.0],lamps:[[0,2.2,-2.4,0xffa050,24,6.5],[5.4,1.8,-2.6,0x7fe8c0,12,5],[-5,2,1.4,0xff7a90,12,5.5]],uv:.75},
  kommuuni_parveke:()=>({wide:5.8,bg:TAIVAS(),hemi:night([0xa0b0ff,0x5a4a70,1.0],[0xffffff,0xc8b098,1.7]),sun:night([0xc0c8ff,.7],[0xfff0d0,2.0]),lamps:[[0,2.2,.6,0xffc880,night(20,5),6]],uv:.35}),
  kommuuni_katto:()=>({wide:8.8,play:1,bg:TAIVAS(),hemi:night([0xa0b0ff,0x6a4a80,1.0],[0xffffff,0xc8b0a8,1.7]),sun:night([0xc0c8ff,.7],[0xfff0d0,2.0]),lamps:[[-3,2.5,.8,0xffc880,night(24,5),8],[4.6,2,1.4,0xff8a5a,night(14,4),6]],uv:.45}),
  otakko:{wide:10.2,play:1,bg:0x0e1220,hemi:[0xf4ecff,0x4a5070,1.2],sun:[0xffe8c8,1.1],lamps:[[-4.8,2.4,-2.4,0x5ae8e0,20,6.5],[6.2,2.4,-2.6,0xff7ab0,16,6],[0,2.6,.4,0xffa060,18,8],[-8,1.4,1,0xffa060,12,4.5]],uv:.7},
  iltakoulu:{wide:10.2,bg:0x160e0c,hemi:[0xffe4c0,0x5a3a2c,1.2],sun:[0xffe0b4,1.1],lamps:[[5.4,2.4,-2.4,0xffb060,22,7],[-6,2.2,.8,0xffb868,16,6],[-1.1,2.2,0,0xffc880,16,6.5],[5.5,2.2,2.2,0xffb868,12,5.5]],uv:.45},
  batman:{wide:10.2,bg:0x0c0816,hemi:[0xeadcff,0x4a3468,1.2],sun:[0xf4e4ff,1.0],lamps:[[-4.5,2.6,-2.6,0xb080ff,24,7],[-6,3,-3.4,0xffd84a,10,5],[4.6,2.2,0,0xffc070,18,6],[7.4,1.8,-2,0xb07aff,12,4.5],[-3,2.2,2.4,0xff8ab0,12,6]],uv:.8},
  levyt:{wide:10.2,play:1,bg:0x101a24,hemi:[0xfff8ec,0x5a7080,1.4],sun:[0xfff0d8,1.3],lamps:[[6.3,2.4,-3,0x6af0e0,14,6],[-4,2.6,-2,0xffd8a0,16,7],[2.4,2,1.4,0xffb070,10,5]],uv:.5},
  halli:{bg:0x18201e,hemi:[0xfffaf0,0x9a8a70,1.5],sun:[0xfff4dc,1.45],lamps:[[-6.6,2.4,-2.4,0xffe0b0,14,6],[0,2.4,-2.4,0xffc890,16,6],[6.4,2.4,-2.4,0xffe0a0,14,6],[-8,2,2,0xffc080,8,5]],uv:.3}},
 pets:{otakko:[['cat',536,197,1.70,.4]],batman:[['dog',430,440,.03,.7]],kommuuni_huone:[['cat',226,356,.62,.9]],iltakoulu:[['dog',470,420,.03,-.4]]}
};
