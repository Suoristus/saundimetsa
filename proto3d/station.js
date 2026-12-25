// Käkiahon asema: jättiläiskäkikello radan varressa. Rata kulkee koko kartan halki, ja kiskobussi pysähtyy laiturilla.
// Aseman origo on rakennuksen etureuna radan puolella (61, 111.3). Mitat metreinä.
import * as T from './lib/three.module.js';
import {clay,geo,letters,sculpt,seeded} from './astra-kit.js';
import {paint} from './trinkets.js';
import {folk} from './folk.js';

const {sin,cos,PI,abs,min,max,floor}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k,fr=x=>x-floor(x);
const ramp=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)},tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),SNOW=0xeaf2fb;
export const RAIL=115,STOP=61,HALT=[61,111.3],WEST=-34,EAST=206;
// Kierros: tyhjä rata, tulo 14 s, seisonta 13 s, lähtö 14 s.
export const LOOP=84,timetable=t=>{const c=t%LOOP;if(c<30)return null;if(c<44){const k=(c-30)/14;return{x:lerp(WEST,STOP,1-(1-k)**2.4),stop:0}}if(c<57)return{x:STOP,stop:min(ramp(44,45.4,c),1-ramp(55,56.6,c))};if(c<71){const k=(c-57)/14;return{x:lerp(STOP,EAST,k**2.2),stop:0}}return null};

export function track(winter){
 const k=clay(),q=seeded(31),L=EAST-WEST,n=360;
 const at=(u,v)=>{const x=lerp(WEST,EAST,u),a=abs(v*2-1),plat=x>52&&x<70&&v<.5;return[x,a>.62?lerp(.13,-.02,(a-.62)/.38)+.015*sin(x*3.1+v*9):.13,RAIL+(v*2-1)*(plat?1.02:1.42)]};
 k.sheet(n,6,at,()=>winter?tone(0xdfe8f0,.94+.06*q()):tone([0x9a9088,0x8a817c,0xa89e92][q()*3|0],.86+.24*q()));
 for(let x=WEST+.3;x<EAST;x+=.62)k.box(winter&&(x*7|0)%3?0xc8ccd4:tone(0x6a4a34,.85+.35*q()),x,.155,RAIL+.03*(q()-.5),.24,.09,2.05,0,.03*(q()-.5));
 for(const e of[-1,1]){k.box(0x6a5a58,(WEST+EAST)/2,.225,RAIL+e*.72,L,.09,.10);k.box(0xc4ccd6,(WEST+EAST)/2,.285,RAIL+e*.72,L,.035,.07)}
 for(let i=0;i<360;i++){const x=lerp(WEST,EAST,q()),e=q()<.5?-1:1;if(x>51&&x<71&&e<0)continue;k.put(geo.ball(0),tone(0x958b84,.8+.4*q()),x,.03,RAIL+e*(1.2+.5*q()),[.07+.07*q(),.06,.08+.05*q()],0,q()*6)}
 if(!winter)for(let i=0;i<220;i++){const x=lerp(WEST,EAST,q()),e=q()<.5?-1:1;if(x>51&&x<71&&e<0)continue;const z=RAIL+e*(1.35+.5*q()),c=[0xb06ad8,0xff8ac0,0xffffff,0xffd84a][q()*4|0],h=.28+.35*q();k.beam(0x5a9a34,[x,0,z],[x+.05,h,z],.014,.5,3);for(let j=0;j<4;j++)k.put(geo.ball(0),c,x+.05,h-.05*j,z,.050-.006*j)}
 return k;
}
// Laituri on pelaajan alla, joten sen lankut eivät saa kurkistusaukkoa.
export function platform(winter){
 const k=clay();for(let i=0;i<54;i++)k.box(winter?tone(0xdfe8f0,.95+.05*(i%2)):tone(i%2?0xb88a5a:0xa87c50,.94+.10*abs(sin(i*4.1))),-8.1+i*.306,-.01,1.62,.288,.05,1.62);
 k.box(0xffd84a,0,.018,2.30,16.5,.008,.10);k.box(0xb8b4b0,0,.0,2.55,16.6,.10,.26);k.box(0x7a7680,0,-.02,2.66,16.6,.10,.06);return k;
}
export function halt(s,winter){
 const p=s.p,q=seeded(14),W=2.95,F=-.62,B=-6.0,OCH=[0xe8b04a,0xdca23e,0xf0bc58],H=2.95,TOP=6.35,edge=v=>[lerp(0,3.30,v),lerp(TOP,2.62,v)-.18*sin(PI*v)];
 p.box(0x8a8690,0,.13,(F+B)/2,W*2+.16,.28,F-B+.16);
 for(let i=0;i<24;i++){const x=-W+.123+i*(W*2/24),v=min(1,abs(x)/3.30),top=edge(v)[1]-.10;for(const z of[F,B])p.box(OCH[i%3],x,(top+.26)/2,z,.238,top-.26,.10)}
 for(const e of[-1,1])for(let i=0;i<20;i++){const z=lerp(F,B,(i+.5)/20);p.box(OCH[(i+1)%3],e*W,1.58,z,.10,2.66,.262)}
 for(const e of[-1,1])for(const z of[F+.02,B-.02])p.box(0xfaf4e6,e*W,1.60,z,.24,2.75,.16);p.box(0xfaf4e6,0,2.98,F+.06,W*2+.1,.14,.08);p.box(0xfaf4e6,0,.36,F+.06,W*2+.1,.14,.08);
 // Katto: tiilenpunaiset paanut, veistetty tammenlehtireuna kuin käkikellossa
 for(const e of[-1,1]){p.sheet(9,16,(u,v)=>{const a=edge(u);return[e*a[0],a[1]+.12+.05*fr(u*9)*0,lerp(F+.36,B-.42,v)]},(u,v)=>winter?SNOW:[0xb8402e,0xa03626,0xc84e38][(floor(u*9)+floor(v*16)*2)%3]);p.sheet(9,1,(u,v)=>{const a=edge(u);return[e*a[0],a[1]-.02,lerp(F+.36,B-.42,v)]},0x7a4a2c);p.sheet(9,1,(u,v)=>{const a=edge(u);return[e*a[0],a[1]-.24+.38*v,F+.37]},0x7a4226);
  for(let i=0;i<9;i++){const a=edge((i+.6)/9),r=.30-.02*(i%2),b=e*(.9-.3*(i%3));for(let j=-1;j<=1;j++)p.put(geo.ball(1),[0x5a8a34,0x74a63e,0x4a7a2e][(i+j+3)%3],e*a[0]+.17*j,a[1]-.10-.06*abs(j),F+.44,[r*.62,r*.40,.07],0,0,b+j*.7);if(i%2)for(let j=0;j<2;j++)p.put(geo.ball(1),0xd8a04a,e*a[0]+.10*j-.05,a[1]-.32,F+.46,[.06,.085,.06])}
  p.sheet(1,16,(u,v)=>{const a=edge(1);return[e*(a[0]+.01),a[1]-.12+.30*u,lerp(F+.36,B-.42,v)]},(u,v)=>floor(v*16)%2?0xfaf4e6:0xe8dcc0)}
 p.beam(0x7a4226,[0,TOP+.16,F+.42],[0,TOP+.16,B-.45],.10,1,7);
 // Kellotaulu männynkävyin ja numeroin
 p.put(geo.cyl(1,28),0x6a3a22,0,4.05,F+.10,[.86,.14,.86],PI/2);p.put(geo.disc(28),0xfff6e0,0,4.05,F+.18,.74);p.put(geo.ring(.07,28),0xe0b04a,0,4.05,F+.18,[.76,.76,.6]);for(let i=0;i<12;i++){const a=i*TAU/12;p.box(0x4a2a1c,.60*sin(a),4.05+.60*cos(a),F+.19,i%3?.045:.075,i%3?.10:.17,.02,0,0,-a)}
 // Käen luukku päädyn huipussa
 p.box(0x6a3a22,0,5.32,F+.06,.78,.80,.10);p.box(0x2a1812,0,5.30,F+.115,.56,.60,.02);
 for(const e of[-1,1]){const d=s.move(e*.28,5.30,F+.13,k=>k.p.box(0xc8543a,-e*.14,0,0,.28,.60,.04));s.tick((t,n)=>{d.rotation.y=e*2.1*n.cuckoo})}
 const bird=(k,g,z)=>{k.put(geo.ball(1),0x6a7a90,0,0,0,[.17*g,.17*g,.27*g],-.25);k.put(geo.ball(1),0x7c8ca4,0,.19*g,.17*g,.13*g);k.put(geo.ball(1),0xf0ece0,0,-.06*g,.10*g,[.14*g,.12*g,.17*g]);for(let i=0;i<3;i++)k.box(0x4a5468,0,-.02*g-.05*g*i,.262*g-.03*g*i,.18*g,.018*g,.02*g);k.put(geo.cyl(.05,5),0xffb52e,0,.18*g,.33*g,[.04*g,.15*g,.04*g],PI/2);for(const e of[-1,1]){k.put(geo.ball(0),0xffe07a,e*.085*g,.225*g,.255*g,.034*g);k.put(geo.ball(0),0x15101f,e*.095*g,.225*g,.278*g,.019*g);k.put(geo.ball(1),0x5a6a80,e*.16*g,0,-.05*g,[.05*g,.11*g,.23*g],-.25)}k.box(0x4a5468,0,.03*g,-.34*g,.13*g,.03*g,.30*g,.25)};
 const cuckoo=s.move(0,5.22,F,k=>bird(k.p,1.25));s.tick((t,n)=>{const c=n.cuckoo,b=abs(sin(t*3.2));cuckoo.position.set(0,5.24,F-.35+1.15*c);cuckoo.rotation.x=c*.30*b;cuckoo.visible=c>.02});
 // Kyltti: viimeisen O:n sisällä istuu piirretty käki
 p.box(0x173f5a,0,2.62,F+.17,4.55,.78,.08);p.box(0xfaf4e6,0,3.04,F+.17,4.66,.07,.13);p.box(0xfaf4e6,0,2.20,F+.17,4.66,.07,.13);letters(s.g,'KÄKIAHO',0xfff4d0,-.03,2.58,F+.23,.100,.05);p.inside(1.68,2.55,F+.24,.2,()=>bird(p,.40));
 // Ovi, lippuluukku ja ikkunat
 p.box(0xfaf4e6,-2.02,1.22,F+.06,1.12,2.02,.10);p.box(0x2f6a5a,-2.02,1.18,F+.10,.92,1.86,.08);s.g.box(0xffd68a,-2.02,1.62,F+.145,.62,.70,.02);p.box(0x2f6a5a,-2.02,1.62,F+.16,.05,.70,.02);p.put(geo.ball(1),0xffd23a,-1.70,1.10,F+.17,.045);p.box(0xb8b4b0,-2.02,.12,F+.42,1.2,.20,.5);
 p.box(0xfaf4e6,1.98,1.40,F+.06,1.30,1.16,.10);s.g.box(0xffd68a,1.98,1.42,F+.115,1.10,.94,.02);for(let i=1;i<4;i++)p.box(0xfaf4e6,1.43+i*.275,1.42,F+.13,.03,.94,.02);p.box(0x7a4226,1.98,.84,F+.24,1.42,.08,.34);
 for(const e of[-1,1])for(const z of[-2.1,-4.4]){p.box(0xfaf4e6,e*(W+.05),1.62,z,.08,1.20,1.10);s.g.box(0xffd68a,e*(W+.10),1.62,z,.02,1.00,.90);p.box(0xfaf4e6,e*(W+.115),1.62,z,.02,1.00,.05);p.box(0xfaf4e6,e*(W+.115),1.62,z,.02,.05,.90);p.box(0x7a4226,e*(W+.18),.96,z,.24,.14,1.10);if(!winter)for(let i=0;i<7;i++){p.put(geo.ball(0),0x5aa040,e*(W+.2),1.06,z-.42+i*.14,[.10,.08,.09]);p.put(geo.ball(0),[0xff6a5a,0xffd84a,0xffffff][i%3],e*(W+.24),1.15+.03*(i%2),z-.42+i*.14,.06)}}
 // Heiluri ja käpypunnukset
 p.box(0x6a3a22,0,1.28,F+.07,1.02,1.76,.08);p.box(0x2a1812,0,1.28,F+.115,.86,1.60,.02);const pen=s.move(0,2.02,F+.20,k=>{k.p.beam(0xe0b04a,[0,0,0],[0,-1.02,0],.022,1,5);k.p.put(geo.cyl(1,18),0xffc83a,0,-1.10,0,[.19,.05,.19],PI/2);k.p.put(geo.ring(.10,18),0xc8902e,0,-1.10,.02,[.18,.18,.3])});s.tick(t=>{pen.rotation.z=.26*sin(t*PI*1.2)});
 for(const e of[-1,1]){const w=s.move(e*.72,2.2,F+.46,k=>{k.p.beam(0xc8a04a,[0,.62,0],[0,.18,0],.012,1,3);for(let r=0;r<5;r++)for(let i=0;i<6;i++){const a=i*TAU/6+r*.5,R=.125*sin(PI*(r+1.2)/6.4);k.p.put(geo.ball(0),r%2?0x9a5e34:0x7a4628,R*cos(a),.10-r*.085,R*sin(a),[.062,.055,.062])}});s.tick(t=>{w.position.y=1.42+e*.42*sin(t*.11)})}
 const hands=[[.34,.045,12],[.54,.030,1]].map(([l,w,h])=>{const o=s.move(0,4.05,F+.215,k=>k.p.box(0x2a1a1c,0,l/2-.05,0,w,l,.02));return[o,h]});p.put(geo.ball(1),0xc8902e,0,4.05,F+.22,.05);s.tick(t=>{for(const [o,h] of hands)o.rotation.z=-t*.12/h-2.1});
 // Penkki, matkalaukut, maitotonkat, lyhty ja kukkatynnyri
 for(const x of[2.75,4.45]){p.box(0x3a4a52,x,.20,-.20,.07,.40,.38);p.beam(0x3a4a52,[x,.40,-.34],[x,.92,-.46],.03)}for(let i=0;i<3;i++)p.box(0xc89058,3.60,.41,-.08-i*.13,1.95,.045,.11);for(let i=0;i<2;i++)p.box(0xc89058,3.60,.64+i*.18,-.41-i*.035,1.95,.13,.035);
 for(const [x,y,w,h,c,r] of[[-3.55,0,.74,.46,0x9a4a34,.1],[-3.50,.46,.62,.36,0x3f7a8a,-.15],[-4.15,0,.40,.56,0xd8a04a,.3]])p.inside(x,y,-.45,r,()=>{p.box(c,0,h/2,0,w,h,.28);for(const e of[-1,1])p.box(0xf4e4c0,e*w*.3,h/2,0,.05,h+.012,.30);p.put(geo.ring(.2,8,PI),0x3a2a24,0,h,0,[.08,.07,.12])});
 for(const x of[-4.75,-5.10]){p.put(geo.cyl(.94,10),0xb8c0c8,x,.27,-.42+.1*(x<-5),[.155,.54,.155]);p.put(geo.cyl(.6,10),0xb8c0c8,x,.60,-.42+.1*(x<-5),[.145,.14,.145]);p.put(geo.cyl(1,10),0xc8d0d8,x,.70,-.42+.1*(x<-5),[.11,.07,.11])}
 for(const x of[-5.7,5.6]){p.beam(0x2f4a44,[x,0,-.1],[x,2.55,-.1],.055,.8,7);p.tube(0x2f4a44,[[x,2.45,-.1],[x,2.75,.05],[x,2.72,.36],[x,2.60,.40]],.030,.024,5,8);s.g.put(geo.ball(1),0xffdf90,x,2.44,.40,[.13,.14,.13]);p.put(geo.cyl(.3,10),0x2f4a44,x,2.60,.40,[.20,.12,.20])}
 p.put(geo.cyl(1.12,12),0xa86a38,5.05,.22,-.35,[.26,.44,.26]);if(!winter)for(let i=0;i<14;i++){const r=.24*Math.sqrt(i/14);p.put(geo.ball(0),i%2?0x5aa040:[0xff6a8a,0xffd84a,0xb87aff][i%3],5.05+r*cos(i*G),.50+.10*(1-r*3)+.04*(i%2),-.35+r*sin(i*G),.085)}else p.put(geo.dome(9),SNOW,5.05,.44,-.35,[.27,.12,.27]);
 p.beam(0x9a4e3c,[1.55,4.2,-4.5],[1.55,6.35,-4.5],.24,.95,4);p.box(0x7a3a2c,1.55,6.35,-4.5,.46,.10,.46);for(let i=0;i<4;i++){const o=s.move(0,0,0,k=>k.p.put(geo.ball(1),0xdcd8d4,0,0,0,1));s.tick(t=>{const k=fr(t*.15+i/4);o.position.set(1.55+.5*k*k,6.5+1.9*k,-4.5-.3*k*k);o.scale.setScalar(.02+.30*sin(PI*k**.7))})}
 // Siipiopastin radan toisella puolella
 p.beam(0xf0f0ee,[8.2,0,5.55],[8.2,4.6,5.55],.075,.7,7);for(let i=0;i<4;i++)p.beam(0xd2402e,[8.2,.5+i*1.0,5.55],[8.2,.9+i*1.0,5.55],.078,1,7);const arm=s.move(8.2,4.3,5.63,k=>{k.p.box(0xd2402e,-.55,0,0,1.15,.20,.04);k.p.put(geo.disc(14),0xd2402e,-1.12,0,.025,.18);k.p.put(geo.disc(12),0xffffff,-1.12,0,.03,.10);k.p.box(0xffffff,-.40,0,.025,.10,.20,.01);k.g.put(geo.ball(1),0xffb040,.16,0,.02,.085)});s.tick((t,n)=>{arm.rotation.z=-.78*n.signal});
 s.label=6.9;
}
// Kiskobussi: pyöreäposkinen lättähattu, kylkeen on yöllä ilmestynyt aaltoja. Keula itään.
const CREAM=0xf8ecce,RED=0xb8382e,UVS=[0xff5fc8,0xffc83a,0x5fe8ff,0x9aff6a];
export function railbus(s){
 const p=s.p,L=12.4,h=L/2,W=1.24,body=s.move(0,0,0,b=>{const k=b.p,end=x=>Math.pow(max(0,1-Math.pow(abs(x)/h,7)),.32),sec=(u,y)=>W*(y>2.5?Math.sqrt(max(0,1-((y-2.5)/.62)**2))*.98+.02:1);
  const side=(y0,y1,c,off=0,n=44)=>{for(const e of[-1,1])k.sheet(n,1,(u,v)=>{const x=-h*cos(u*PI),y=lerp(y0,y1,v);return[x*(1+off*.02),y,e*(sec(u,y)*end(x*.985)+off+.02)]},c)};
  side(.55,.72,0x3a3440);side(.72,1.52,(u,v)=>RED);side(1.52,1.60,0xffd23a,.01);side(1.60,2.50,CREAM);for(let i=0;i<5;i++)side(2.50+i*.124,2.50+(i+1)*.124,i<1?0xffd23a:i%2?0x8a2a26:0x982f29);
  for(const e of[-1,1]){for(let j=0;j<4;j++)b.u.sheet(50,1,(u,v)=>{const x=lerp(-4.9,4.9,u);return[x,.92+j*.115+.09*sin(x*1.9+j*.5)+.10*v,e*(W+.045)]},UVS[j]);
   for(let i=0;i<9;i++){const x=-4.4+i*1.1;if(i===2||i===6)continue;k.box(0x2a3448,x,2.06,e*(W+.03),.88,.64,.05);b.g.box(0xffeab8,x,2.06,e*(W+.062),.76,.52,.01);if(i%3!==1){k.put(geo.ball(1),[0x8a5a3c,0xe8b04a,0x3a2a4a][i%3],x-.05,1.98,e*(W+.03),[.13,.14,.06]);k.box([0x3f8a7a,0xb8486a,0x5a6ab8][i%3],x-.05,1.83,e*(W+.05),.30,.10,.05)}}
   for(let i=0;i<4;i++)k.beam(0x9aa2ac,[-4.5+i*3,2.94,e*.70],[-4.3+i*3,3.02,e*.70],.05,1,5)}
  for(const f of[-1,1]){b.g.sheet(6,2,(u,v)=>{const z=(u-.5)*1.72,x=h*Math.pow(max(0,1-Math.pow(abs(z)/W/1.02,1/.32)),1/7);return[f*(x+.035),1.70+.72*v,z]},(u)=>floor(u*6)%3===0?0x86c4dc:0xa8dcea);k.box(0x2a3448,f*(h+.045),2.06,0,.03,.76,.06);for(const e of[-1,1]){k.put(geo.ring(.18,14),0xf0ece0,f*(h-.10),1.16,e*.72,[.17,.17,.3],0,PI/2);b.g.put(geo.disc(12),f>0?0xfff2c0:0xff6a4a,f*(h-.07),1.16,e*.72,.14,0,f*PI/2);k.beam(0x3a3440,[f*(h-.2),.72,e*.62],[f*(h+.20),.72,e*.62],.055,1,7);k.put(geo.disc(12),0x4a4450,f*(h+.21),.72,e*.62,.17,0,f*PI/2)}k.put(geo.ring(.16,14,PI),0xffd23a,f*(h+.01),1.12,0,[.36,.18,.35],0,PI/2,PI)}
  k.box(0x4a4450,-1.2,3.16,0,1.6,.20,.9);k.beam(0x4a4450,[2.1,3.0,.45],[2.1,3.42,.45],.09,1,8);b.g.box(0xffe07a,h-.55,2.98,0,.12,.20,.80);letters(b.p,'STADI',0x231a33,h-.47,2.98,0,.026,.03,PI/2)});
 for(const x of[-3.9,3.9]){p.box(0x2a2632,x,.52,0,2.5,.22,1.5);for(const e of[-1,1]){p.box(0x3a3440,x,.46,e*.92,2.3,.20,.10);for(const d of[-.78,.78]){const o=s.move(x+d,.62,e*.72,k=>{k.p.put(geo.cyl(1,16),0x4a4654,0,0,0,[.34,.10,.34],PI/2);k.p.put(geo.disc(14),0x8a8694,0,0,e*.055,.26,0,e>0?0:PI);for(let i=0;i<4;i++)k.p.box(0x3a3644,.15*cos(i*PI/2),.15*sin(i*PI/2),e*.06,.06,.06,.02)});s.tick((t,n)=>{o.rotation.z=-n.x/.34})}}}
 // Ovet liukuvat auki laiturin puolelta (−z)
 for(const x of[-2.2,2.2]){p.box(0x2a2030,x,1.55,-(W+.028),.94,1.86,.03);for(const e of[-1,1]){const d=s.move(x,1.55,-(W+.07),k=>{k.p.box(0xffd23a,e*.235,0,0,.46,1.84,.05);k.g.box(0xffeab8,e*.235,.38,-.03,.30,.76,.01)});s.tick((t,n)=>{d.position.x=x+e*.42*n.stop})}p.box(0xffd23a,x,1.55,W+.05,.92,1.84,.04);s.g.box(0xffeab8,x,1.93,W+.075,.62,.76,.01)}
 for(let i=0;i<6;i++){const o=s.move(0,0,0,k=>k.p.put(geo.ball(1),0x8a8690,0,0,0,1));s.tick((t,n)=>{const k=fr(t*.6+i/6);o.position.set(2.1-(1.2+2.6*(1-n.stop)*(n.moving))*k,3.5+1.1*k,.45);o.scale.setScalar(.03+.24*sin(PI*k**.7))})}
 s.tick(t=>{body.position.y=.012*sin(t*23);body.rotation.x=.006*sin(t*5)});s.label=3.5;
}
// Mummo tietää joka junan myöhästymisen. Vilkuttaa, kun juna tulee tai pelaaja kävelee ohi.
const granny=()=>({body:'mummo',scale:.96,seed:41,old:1,stoop:.10,gait:'vanha',face:'nauris',nose:'pitkä',rosy:.5,eyes:{sleepy:.3,lash:1},hair:{type:'bun',color:0xf0ece4},top:{type:'villapaita',pattern:'norja',colors:[0x8a4fb0,0xfff0d8,0xffc83a]},legs:{type:'hame',color:0x3f7a6a,second:0xffd84a},shoes:{type:'huopikas',color:0x5a4a5a},hat:{type:'huivi',color:0xe0486a,second:0xfff0d8},gear:['glasses']});

export function station(view){
 const {scene}=view,live=[],env={cuckoo:0,signal:0,stop:0,x:0,moving:0};let season,time=22,here,stop,rails,bus,her,put=false;
 const add=(k,mat,name)=>{const o=new T.Mesh(k.geometry(),mat);o.name=name;o.receiveShadow=true;scene.add(o);live.push(o);return o};
 function clear(){for(const o of live.splice(0)){o.traverse(m=>{if(m.isMesh)m.geometry.dispose()});o.removeFromParent()}her?.dispose();her=null}
 function build(winter){
  rails=add(track(winter),paint.s,'rata');rails.castShadow=false;const deck=add(platform(winter),paint.s,'asemalaituri');deck.position.set(HALT[0],0,HALT[1]);
  here=sculpt(s=>halt(s,winter));here.root.name='kakiaho-asema';here.root.position.set(HALT[0],0,HALT[1]);
  bus=sculpt(railbus);bus.root.name='kiskobussi';bus.root.position.set(WEST,0,RAIL);bus.root.visible=false;for(const m of[here,bus]){scene.add(m.root);live.push(m.root)}
  her=folk(granny());her.root.name='asemamummo';her.root.position.set(HALT[0]+3.35,0,HALT[1]-.20);scene.add(her.root);
 }
 return{
  get train(){return bus?.root},get time(){return time},set time(v){time=v},
  update({world,player,frame:{environment:e}},dt){
   if(world.WO_GW!==170){if(put){clear();put=false;season=null}return}
   if(season!==e.season){season=e.season;clear();build(season==='winter');put=true}
   const near=Math.hypot(player.x-HALT[0],player.z-HALT[1])<24,c=time%LOOP;
   time+=(e.reduceFx?dt*.6:dt)*(near&&(c<28||c>72)?3:1); // laiturilla ei tarvitse odottaa
   const now=time%LOOP,run=timetable(time);env.signal=ramp(26,27.5,now)*(1-ramp(60,61.5,now));env.cuckoo=ramp(38,38.5,now)*(1-ramp(46,46.6,now));env.stop=run?.stop||0;env.moving=run&&run.stop===0?1:0;env.night=e.night;
   if(run){env.x=run.x;bus.root.position.x=run.x}bus.root.visible=!!run&&abs(run.x-player.x)<62&&player.z>58;if(bus.root.visible)bus.tick(time,env);
   const close=player.z>66&&abs(player.x-HALT[0])<58;here.root.visible=her.root.visible=close;if(!close)return;here.tick(time,env);
   const greet=now>34&&now<58||Math.hypot(player.x-her.root.position.x,player.z-her.root.position.z)<3.2;her.root.position.z=HALT[1]+(greet?.28:-.20);her.root.rotation.y=greet?.25:0;her.step(dt,0,greet?'wave':'sit',.3,time*2);
  },
  dispose(){clear()}
 };
}
export const models=()=>[halt,railbus].flatMap((make,i)=>[false,...i?[]:[true]].map(w=>{const m=sculpt(s=>make(s,w)),root=new T.Group();root.add(m.root);if(!i){root.add(new T.Mesh(platform(w).geometry(),paint.s))}root.scale.setScalar(i?.085:.10);const box=new T.Group();box.add(root);let t=36;return{root:box,step(dt){t+=dt;m.tick(t,{cuckoo:ramp(38,38.5,t%12+30),signal:.5,stop:.5+.5*sin(t),x:0,moving:0})},dispose(){box.removeFromParent()}}}));
