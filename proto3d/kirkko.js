// K85: Käkiahon puukirkko. Keltamultaiset laudat, paanukatto, kellotapuli ja lasimaalaukset. Runko on malli, eläväinen osa (kello, naakat, ruusuikkuna, kynttilät) tulee dress.js:n kautta.
// Mitat metreinä ovesta: x oikealle, z eteen. Tontti on 6 × 9 m (plots.js).
import * as T from './lib/three.module.js';
import {clay,geo,sculpt,seeded} from './astra-kit.js';
import {shell} from './homes.js';

const {sin,cos,PI,abs,max,floor}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k,fr=x=>x-floor(x);
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),WHITE=0xfff6e4,SNOW=0xeaf2fb,GOLD=0xf0c04a;
const W=2.15,ZF=-2.50,ZB=-9.0,H=2.75,R=5.15,TW=1.08,TF=-.86,TB=-2.95,TH=3.95,BELL=4.95; // laiva ja torni
const GLASS=[0xe8543f,0x3f8fe0,0xffc83a,0x4fb87a,0xb46ad8,0xf08a3a],TAR=[0x4c4654,0x565060,0x433c4a];
const ridge=(e,v)=>[e*(W+.62)*v,lerp(R,H-.34,Math.pow(v,.90)),0];
const paanu=(u,v,nu,nv)=>{const a=abs(fr(u*nu)-.5)*2,b=abs(fr(v*nv)-.5)*2;return abs(a+b-1)<.17?0xa8523f:TAR[(floor(u*nu*6)+floor(v*nv*6)*2)%3]};
// Kaari-ikkuna: valkoinen pieli ja värilasit. Tekijä k = pinta, lit = valot. Taso osoittaa +z:aan, käännä inside-kutsulla.
function arched(k,lit,w,h){
 k.box(WHITE,0,h/2-.02,-.02,w+.20,h+.10,.09);k.put(new T.CircleGeometry(w/2+.10,14,0,PI),WHITE,0,h,.026,1);k.box(WHITE,0,-.10,.05,w+.34,.07,.18);
 const nx=3,ny=5;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)lit.box(GLASS[(i*2+j*3+(i*j)%2)%6],(i-1)*w/nx,(j+.5)*h/ny,.035,w/nx-.025,h/ny-.025,.02);
 for(let i=0;i<5;i++)lit.put(new T.CircleGeometry(w/2-.02,3,i*PI/5+.03,PI/5-.06),GLASS[(i*2+1)%6],0,h+.01,.036,1);
}
export function church(){
 const k=clay(),roof=clay(),lit=clay(),q=seeded(31),Y=[0xe2b050,0xd8a546,0xeaba5c],zc=(ZF+ZB)/2,L=ZF-ZB,tc=(TF+TB)/2;
 // Kivijalka
 k.box(0x8c8892,0,.16,zc,2*W+.14,.32,L+.14);k.box(0x8c8892,0,.16,tc,2*TW+.16,.32,TF-TB+.16);for(let i=0;i<22;i++)k.put(geo.ball(1),tone(0x9a96a0,.82+.34*q()),W+.05,.17,ZB+.15+i*.30,[.13,.17,.18],0,i);
 // Laiva: pystylaudat rimoineen
 k.box(Y[1],0,.32+(H-.32)/2,zc,2*W,H-.32,L);for(let i=0;i<=24;i++){k.box(Y[i%3],W+.015,.32+(H-.32)/2,ZB+i*L/24,.05,H-.36,.13);if(i%2)k.box(Y[(i+1)%3],-W-.015,.32+(H-.32)/2,ZB+i*L/24,.05,H-.36,.13)}
 for(const z of[ZF,ZB])k.sheet(16,8,(u,v)=>[(u-.5)*2*W*(1-v),H-.02+v*(R-H-.06),z+(z===ZF?.01:-.01)],(u,v)=>Y[floor(u*16)%3]);for(let i=0;i<=5;i++)for(const e of[-1,1])k.box(Y[i%3],e*(TW+.12+i*.19),.32+(H-.32)/2,ZF+.02,.12,H-.36,.05);
 for(const x of[-W,W])for(const z of[ZF,ZB])k.box(WHITE,x,.32+(H-.32)/2,z,.20,H-.34,.20);k.box(WHITE,W+.03,H-.05,zc,.08,.14,L);k.box(WHITE,W+.03,.40,zc,.08,.10,L);
 for(let i=0;i<4;i++)k.inside(W+.045,1.0,ZF-1.0-i*1.45,PI/2,()=>lit.inside(W+.045,1.0,ZF-1.0-i*1.45,PI/2,()=>arched(k,lit,.62,1.05)));
 // Paanukatto: ruutukuvio, taittuvat räystäät ja harjapaanut
 for(const e of[-1,1]){const f=u=>e<0?u:1-u;roof.sheet(42,14,(u,v)=>{const p=ridge(e,v);return[p[0],p[1]+.10,lerp(ZF+.30,ZB-.30,f(u))]},(u,v)=>paanu(f(u),v,7,2)); // f: pinta ylöspäin kummallakin lappeella, lumi tarvitsee sen
 k.sheet(1,8,(u,v)=>{const p=ridge(e,v);return[p[0],p[1]-.04+.16*u,ZF+.31]},WHITE);k.sheet(10,1,(u,v)=>{const p=ridge(e,1);return[p[0],p[1]-.05+.15*v,lerp(ZF+.30,ZB-.30,u)]},WHITE);k.sheet(2,6,(u,v)=>{const p=ridge(e,v);return[p[0],p[1]-.05,lerp(ZF+.30,ZB-.30,u)]},0x6a4a38)}
 for(let i=0;i<22;i++)k.box(i%2?0xa8523f:0x5a5262,0,R+.12,lerp(ZF+.2,ZB-.2,i/21),.20,.10,.22,0,0,PI/4);
 // Torni: laudat, valkoiset nurkat, listat ja kellokerros
 k.box(Y[1],0,.32+(TH-.32)/2,tc,2*TW,TH-.32,TF-TB);for(let i=0;i<=10;i++){k.box(Y[i%3],-TW+i*TW/5,.32+(TH-.32)/2,TF+.015,.13,TH-.36,.05);k.box(Y[(i+1)%3],TW+.015,.32+(TH-.32)/2,TB+i*(TF-TB)/10,.05,TH-.36,.13)}
 for(const x of[-TW,TW])for(const z of[TF,TB]){k.box(WHITE,x,.32+(TH-.32)/2,z,.20,TH-.34,.20);k.box(WHITE,x*.94,(TH+BELL)/2+.05,lerp(tc,z,.94),.20,BELL-TH+.1,.20)}
 for(const [y,o] of[[TH,.18],[BELL+.08,.24]]){k.box(WHITE,0,y,tc,2*TW+2*o,.13,TF-TB+2*o);k.box(tone(WHITE,.86),0,y-.10,tc,2*TW+o,.08,TF-TB+o)}
 k.box(0x3a2c34,0,TH+.10,tc,2*TW-.2,.04,TF-TB-.2);for(const [x,z,ry] of[[0,TF-.05,0],[TW-.05,tc,PI/2],[-TW+.05,tc,PI/2],[0,TB+.05,0]])k.inside(x,0,z,ry,()=>{for(const e of[-1,1])k.tube(WHITE,[[e*.86,BELL-.30,0],[e*.50,BELL-.10,0],[0,BELL-.03,0]],.06,.06,5,6);k.box(WHITE,0,TH+.26,0,1.7,.07,.07);for(let i=0;i<7;i++)k.box(WHITE,-.72+i*.24,TH+.16,0,.05,.18,.05)});
 // Tornin huippu: kahdeksankulmainen, juuresta levenevä
 roof.sheet(8,9,(u,v)=>{const a=-(u+1/16)*TAU,r=(1.64*Math.pow(1-v,1.0)+.24*Math.pow(max(0,1-v*2.6),2))+.045;return[r*cos(a),BELL+.13+2.35*v,tc+r*sin(a)]},(u,v)=>floor(v*9)===3||floor(v*9)===6?0xa8523f:TAR[(floor(u*8)+floor(v*9))%3]);
 k.put(geo.ball(2),GOLD,0,BELL+2.58,tc,.125);k.box(GOLD,0,BELL+2.95,tc,.06,.62,.06);k.box(GOLD,0,BELL+3.04,tc,.38,.06,.06);
 // Ovi: kaari, pariovi saranoineen ja kiviportaat
 k.box(WHITE,0,1.18,TF+.03,1.36,1.80,.10);k.put(new T.CircleGeometry(.68,18,0,PI),WHITE,0,2.06,TF+.085,1);for(const e of[-1,1]){k.box(0x9a3a30,e*.265,1.16,TF+.09,.51,1.72,.06);for(let i=0;i<3;i++)k.box(tone(0x9a3a30,.82),e*(.12+i*.155),1.16,TF+.125,.03,1.66,.015);for(const y of[.62,1.62])k.tube(0x2e2834,[[e*.50,y,TF+.14],[e*.24,y,TF+.14],[e*.14,y+.07,TF+.14]],.026,.014,5,6);k.put(geo.ball(1),GOLD,e*.07,1.12,TF+.15,.04)}
 for(let i=0;i<5;i++)lit.put(new T.CircleGeometry(.54,3,i*PI/5+.04,PI/5-.08),GLASS[(i*2)%6],0,2.07,TF+.095,1);for(let i=0;i<2;i++)k.box(i?0xa8a4ae:0x98949e,0,.08+.12*(1-i),TF+.42+.24*i,1.9+.4*i,.16,.52);
 // Kiviaita portin kahta puolta
 for(const e of[-1,1])for(let i=0;i<6;i++)for(let r=0;r<2;r++)k.put(geo.ball(1),tone(0x9c98a2,.82+.32*q()),e*(1.50+i*.235+(r?.10:0)),.14+r*.20,-.62+.04*sin(i*3),[.17,.13,.14],0,i+r);
 return shell([['runko',k],['katto',roof],['valot',lit,{emissive:0xffa85a,emissiveIntensity:.38}]]);
}
export function churchLife(s,t,winter,season){
 const zc=(TF+TB)/2,q=seeded(8);
 // Ruusuikkuna tornissa
 s.p.put(geo.ring(.13,20),WHITE,0,3.18,TF+.08,[.54,.54,.55]);for(let i=0;i<12;i++)s.g.put(new T.CircleGeometry(.50,3,i*TAU/12+.03,TAU/12-.06),GLASS[i%4],0,3.18,TF+.085);s.p.put(geo.disc(12),WHITE,0,3.18,TF+.095,.18);s.g.put(geo.disc(10),0xffe9a8,0,3.18,TF+.105,.13);
 // Kello heilahtaa hiljaa, tunnin välein kunnolla
 const bell=s.move(0,BELL-.08,zc,k=>{k.p.beam(0x5a4636,[-.5,0,0],[.5,0,0],.05);k.p.sheet(16,6,(u,v)=>{const a=u*TAU,r=[.09,.20,.23,.25,.29,.38,.40][Math.round(v*6)];return[r*cos(a),-.10-.52*v,r*sin(a)]},(u,v)=>tone(0xd8a23a,.85+.3*abs(sin(u*PI*3))));k.p.put(geo.ball(1),0x4a3a30,0,-.66,0,.075)});
 s.tick(t=>{const c=fr(t/30),loud=c<.20?sin(c/.20*PI):0;bell.rotation.x=(.05+.55*loud)*sin(t*3.1)});
 // Naakat harjalla
 for(let i=0;i<5;i++){const y=R+.20,b=s.move(0,y,-3.7-i*1.05,k=>{k.p.put(geo.ball(1),0x23232e,0,.12,0,[.11,.12,.19]);k.p.put(geo.ball(1),0x5a5e6c,0,.27,.12,.095);k.p.put(geo.cyl(.05,4),0x15151c,0,.27,.25,[.03,.12,.03],PI/2);k.p.box(0x1b1b24,0,.10,-.24,.1,.03,.2,.2);for(const a of[-1,1])k.g.put(geo.ball(0),0xe8f4ff,a*.07,.30,.17,.02)});
  s.tick(t=>{const k=(t*.5+i*1.7)%6,h=k<.5?sin(k*TAU):0;b.position.y=y+.28*max(0,h);b.rotation.y=1.1*sin(floor(t*.45+i*1.3)*2.1+i)+.5;b.rotation.x=.18*max(0,sin(t*2.2+i*3)-.6)})}
 // Lyhdyt oven pielissä
 for(const e of[-1,1]){s.p.beam(0x2e2834,[e*.86,2.02,TF+.05],[e*.86,2.08,TF+.30],.018);s.p.put(geo.cyl(.4,6),0x2e2834,e*.86,2.02,TF+.30,[.10,.08,.10]);s.g.put(geo.ball(1),0xffd07a,e*.86,1.90,TF+.30,[.065,.085,.065]);s.p.box(0x2e2834,e*.86,1.80,TF+.30,.14,.02,.14)}
 // Kirkkomaan reuna itäpuolella: pyöreitä kiviä, kesällä kukat, talvella kynttilät lumessa
 for(let i=0;i<4;i++){const x=2.68,z=-3.0-i*1.5;s.p.sheet(12,3,(u,v)=>{const a=PI*u;return[x+.20*cos(a),v*(.20+.26*sin(a)),z+.05]},tone(0xa8a4b0,.9+.05*i));s.p.sheet(12,1,(u,v)=>{const a=PI*u;return[x+.20*cos(a),.20+.26*sin(a),z+.05-.14*v]},0x8f8b98);if(winter){s.p.put(geo.dome(8),SNOW,x,.44,z-.02,[.19,.07,.11]);s.p.put(geo.dome(9),SNOW,x,0,z+.30,[.30,.10,.22])}
  else for(let j=0;j<5;j++){const a=j*G;s.p.beam(0x5a9a34,[x+.13*cos(a),0,z+.24+.07*sin(a)],[x+.14*cos(a),.16,z+.24+.08*sin(a)],.010,1,3);s.p.put(geo.ball(0),season==='autumn'?[0xc86ab0,0xffffff][j%2]:[0xffffff,0xff9ac0,0xffd84a][(i+j)%3],x+.14*cos(a),.18,z+.24+.08*sin(a),.045)}
  if(winter||season==='autumn'){const f=s.move(x+.02,.15,z+.34,k=>k.g.put(geo.ball(1),0xffc85a,0,0,0,[.035,.065,.035]));s.p.put(geo.cyl(1,9),0xd2404a,x+.02,.07,z+.34,[.05,.12,.05]);s.tick(t=>{f.scale.set(1+.15*sin(t*9+i*2),1+.25*sin(t*11+i*3),1)})}}
 if(winter)for(let i=0;i<8;i++){const e=i%2?1:-1,z=-.18,x=e*(.75+floor(i/2)*.42),f=s.move(x,.17,z,k=>k.g.put(geo.ball(1),0xffc85a,0,0,0,[.04,.07,.04]));s.p.put(geo.cyl(1.2,8),0xdceaf6,x,.07,z,[.075,.14,.075]);s.tick(t=>{f.scale.y=1+.25*sin(t*10+i*1.7)})}
 s.label=7.0;s.pool=[0xffb86a,0,.9,3.6];
}
export const models=()=>[false,true].map(w=>{const root=church(),m=sculpt(s=>churchLife(s,v=>v,w,w?'winter':'summer'));root.add(m.root);const box=new T.Group();box.add(root);root.scale.setScalar(.12);let t=0;return{root:box,step(dt){m.tick(t+=dt,{night:0})},dispose(){box.removeFromParent()}}});
