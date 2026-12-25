// Metsälampi ja Mohikaanin mökki. Runko on tässä mallina, eläväinen osa (ruoho, savu, kalat) asetetaan dress.js:n kautta.
// Mitat metreinä ovesta: x oikealle, z eteen. Mökki on isäntänsä näköinen: lasit, viiksikatos ja katolla takatukka.
import * as T from './lib/three.module.js';
import {clay,geo,sculpt,seeded} from './astra-kit.js';
import {plotData,pondAt} from './plots.js';
import {paint} from './trinkets.js';

const {sin,cos,PI,abs,min,max,floor}=Math,TAU=PI*2,G=2.39996,lerp=(a,b,k)=>a+(b-a)*k;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
// Runko käyttää omia materiaaleja, koska kylä lisää niihin kurkistusaukon.
export function shell(parts){
 const root=new T.Group(),door=new T.Object3D();door.name='door_main';root.add(door);
 for(const [name,k,extra] of parts){const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...extra});mat.name=name;const o=new T.Mesh(k.geometry(name==='runko'?.7:0),mat);o.name=name;o.castShadow=o.receiveShadow=true;root.add(o)}
 return root;
}

// ---- Mohikaanin mökki
const ZF=-1.95,ZB=-5.3,WX=2.15,EAVE=2.35,TOP=4.75,OX=2.62;
const slope=(s,v)=>[s*lerp(0,OX,v),lerp(TOP,EAVE-.42,v)-.10*sin(PI*v)];
export function cabin(){
 const k=clay(),turf=clay(),lit=clay(),q=seeded(12),LOG=[0x9a5e34,0x8a5230,0xa86a3c],log=()=>LOG[q()*3|0];
 // Hirsikehikko ristinurkin
 for(let i=0;i<9;i++){const y=.27+i*.255,r=.142,e=.30;
  for(const z of[ZF,ZB])if(z===ZB||y>2.25)k.beam(log(),[-WX-e,y,z],[WX+e,y,z],r,1,8);else for(const s of[-1,1])k.beam(log(),[s*.58,y,z],[s*(WX+e),y,z],r,1,8);
  if(i<8)for(const s of[-1,1])k.beam(log(),[s*WX,y+.12,ZF+e],[s*WX,y+.12,ZB-e+.05],r,1,8);
  for(const s of[-1,1])for(const [a,b,c,d] of[[s*(WX+e+.003),y,ZF,0],[s*WX,y+.12,ZF+e+.003,1]])if(i<8||!d)k.put(geo.disc(8),0xe8c088,a,b,c,r*.86,0,d?0:s*PI/2);
 }
 for(let i=0;i<9;i++){const y=2.56+i*.245,w=(TOP-.12-y)/(TOP-EAVE)*WX;if(w>.1)for(const z of[ZF,ZB])k.beam(log(),[-w,y,z],[w,y,z],.140,1,8)}
 for(const [x,z] of[[-WX,ZF],[WX,ZF],[-WX,ZB],[WX,ZB],[0,ZB]])k.put(geo.ball(1),0x8a8a92,x,.17,z,[.36,.17,.33]);k.box(0x6a625c,0,.07,(ZF+ZB)/2,WX*2,.14,ZF-ZB);
 // Turvekatto: siisti edestä, villi takaa. Paksu reuna ja tuohinauha.
 for(const s of[-1,1]){
  turf.sheet(6,16,(u,v)=>{const p=slope(s,u),z=lerp(ZF+.62,ZB-.32,v),wild=max(0,(v-.45)/.55);return[p[0],p[1]+.20+.10*wild*abs(sin(u*17+v*31)),z]},(u,v)=>v<.45?(floor(v*20)%2?0x8cc84a:0x74b03c):tone([0x5f9a34,0x4f8a30,0x73aa3a][floor(abs(sin(u*41+v*67))*3)%3],1));
  k.sheet(6,1,(u,v)=>{const p=slope(s,u);return[p[0],p[1]+.20*v,ZF+.62]},0x6a4a2c);k.sheet(6,1,(u,v)=>{const p=slope(s,u);return[p[0],p[1]-.03,lerp(ZF+.62,ZB-.32,v)]},0x7a5234);
  k.sheet(1,8,(u,v)=>{const p=slope(s,1);return[p[0]+.01*s,p[1]-.06+.26*u,lerp(ZF+.64,ZB-.34,v)]},(u,v)=>floor(v*16)%2?0xf2e8d8:0xe0d0b8);
  const a=slope(s,0),b=slope(s,1);k.beam(0x7a4a2a,[a[0],a[1]-.02,ZF+.68],[b[0]+s*.14,b[1]-.12,ZF+.68],.085,1,6); // tuulilaudat menevät harjalla ristiin
  k.beam(0x7a4a2a,[0,TOP+.02,ZF+.68],[-s*.36,TOP+.44,ZF+.72],.080,.7,6);
 }
 // Kasvot: pyöreät aurinkolasit päätykolmiossa, lamppunenä, viiksikatos ja ovi.
 for(const s of[-1,1]){k.put(geo.ring(.13,22),0x1f1a26,s*.60,3.22,ZF+.20,[.46,.46,.7]);lit.put(geo.disc(22),(x,y)=>y>3.30?0xffa62e:y>3.10?0xff7a2e:0xf0508a,s*.60,3.22,ZF+.17,.44);lit.beam(0xfff0d0,[s*.60-.20,3.32,ZF+.185],[s*.60-.05,3.47,ZF+.185],.030,1,4);k.beam(0x1f1a26,[s*1.02,3.26,ZF+.20],[s*1.36,3.30,ZF+.05],.045,1,5)}
 k.tube(0x1f1a26,[[-.20,3.26,ZF+.2],[0,3.34,ZF+.22],[.20,3.26,ZF+.2]],.045,.045,5,5);
 k.beam(0x4a2f22,[0,2.98,ZF+.1],[0,2.92,ZF+.40],.05);lit.put(geo.ball(2),0xffb870,0,2.80,ZF+.42,[.17,.20,.17]);
 // Viikset ovat olkikatos kahdella koivulla.
 const lip=(u,v,w)=>{const s=u*2-1,a=abs(s),x=s*1.86,mid=2.50-.10*a-.62*a**2.2+.34*max(0,a-.80)/.2,th=.27*Math.sqrt(max(0,1-a**3))*(a<.1?.72+2.8*a:1)+.02;return[x,mid+(w-.5)*2*th-.24*v*(1-.3*a),lerp(ZF+.10,ZF+1.42,v)]};
 for(const w of[0,1])k.sheet(26,4,(u,v)=>lip(u,v,w),(u,v)=>tone(w?0x7a4a26:0x4a2c1a,.80+.4*abs(sin(u*61+v*3))));k.sheet(26,2,(u,w)=>lip(u,1,w),(u)=>tone(0x8a5630,.75+.5*abs(sin(u*83))));
 for(let i=0;i<40;i++){const u=(i+.5)/40,A=lip(u,1,.75),B=lip(u,1,0);k.beam(tone(0x6a4022,.8+.5*q()),A,[B[0]*1.03,B[1]-.07-.05*q(),B[2]+.05],.030,.4,3)}
 for(const s of[-1,1]){k.beam(0xf2ebe0,[s*1.32,.15,-.68],[s*1.30,2.25,-.68],.070,.9,8);for(let i=0;i<5;i++)k.box(0x2c2630,s*1.31,.42+i*.38,-.615,.07,.03,.02)}
 // Kuisti, ovi ja portaat
 for(let i=0;i<11;i++)k.box(i%2?0xb5804a:0xa27040,-1.68+i*.336,.13,-1.20,.32,.09,1.45);k.box(0x7a5436,0,.05,-1.2,3.6,.09,1.38);k.box(0xb5804a,0,.045,-.36,1.1,.09,.26);
 k.box(0x4a2f22,0,1.23,ZF+.03,1.24,2.18,.18);for(let i=0;i<5;i++)k.box([0x2f7f86,0x37929a][i%2],-.4+i*.2,1.21,ZF+.13,.19,2.02,.05);for(const y of[.62,1.80])k.box(0x1f5a62,0,y,ZF+.165,.98,.10,.03);lit.put(geo.ball(1),0xffd23a,.36,1.18,ZF+.20,.045);
 lit.put(geo.disc(12),0xffc85a,0,1.55,ZF+.170,.17);k.put(geo.ring(.16,14),0xf0e0b8,0,1.55,ZF+.175,[.18,.18,.2]);k.box(0xd8504a,0,.19,-1.32,.82,.03,.42);for(const s of[-1,1])k.box(0xffd86a,s*.30,.196,-1.32,.06,.03,.42);
 // Kuistin tavarat: keinutuoli, saappaat, kirves ja didgeridoo
 k.inside(1.02,.18,-1.18,-.5,()=>{const c=0xc06a34;for(const s of[-1,1]){k.tube(c,[[s*.25,.10,.36],[s*.25,.02,.10],[s*.25,.02,-.15],[s*.25,.12,-.42]],.025,.025,5,8);k.beam(c,[s*.25,.04,.18],[s*.25,.62,.20],.025);k.beam(c,[s*.25,.04,-.2],[s*.25,1.10,-.34],.025);k.beam(c,[s*.27,.62,.24],[s*.27,.62,-.26],.028)}k.box(c,0,.38,0,.5,.05,.46);for(let i=0;i<4;i++)k.box(c,-.16+i*.107,.74,-.27,.05,.62,.03,-.2);k.box(0x7a5ae0,0,.43,0,.42,.06,.38);k.box(0xffc83a,0,.88,-.27,.44,.34,.03,-.2)});
 for(const s of[0,1]){k.beam(0x3a8a4a,[-.86-s*.20,.18,-1.55],[-.86-s*.20,.50,-1.56],.075,1.1,8);k.put(geo.ball(1),0x3a8a4a,-.86-s*.20,.23,-1.45,[.075,.06,.13])}
 k.beam(0x9a5a2a,[-1.50,.18,-1.62],[-1.38,1.72,-1.76],.075,.65,8);for(const [v,c] of[[.3,0xffc83a],[.45,0xe8543f],[.6,0x43b8c4],[.75,0xffc83a]])k.beam(c,[lerp(-1.50,-1.38,v),lerp(.18,1.72,v),lerp(-1.62,-1.76,v)],[lerp(-1.50,-1.38,v+.05),lerp(.18,1.72,v+.05),lerp(-1.62,-1.76,v+.05)],.082-.02*v,1,8);
 // Oikean seinän ikkuna, halkopino ja savupiippu
 k.box(0xf2e8d0,WX+.10,1.50,-3.0,.14,1.06,1.16);lit.box(0xffc85a,WX+.155,1.50,-3.0,.06,.84,.94);k.box(0xf2e8d0,WX+.19,1.50,-3.0,.04,.05,.94);k.box(0xf2e8d0,WX+.19,1.50,-3.0,.04,.84,.05);k.box(0x8a5230,WX+.22,.90,-3.0,.20,.14,1.10);
 for(let r=0;r<4;r++)for(let i=0;i<5-(r>2?1:0);i++){const z=-2.15-.21*i-.1*(r%2)-.0,x=-WX-.42;k.beam(0x8a5a38,[x-.24,.16+r*.19,z-.6],[x+.2,.16+r*.19,z-.6],.098,1,7);k.put(geo.disc(7),0xf0cc90,x-.245,.16+r*.19,z-.6,.088,0,-PI/2)}
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){const a=j*PI/2+(i%2)*.5;k.put(geo.ball(1),tone([0x8f8c90,0xa39c94,0x78767e][(i+j)%3],.9+.2*q()),-1.15+.20*cos(a),3.05+i*.26,-4.30+.20*sin(a),[.24,.17,.24],0,a)}
 k.box(0x5a565e,-1.15,5.36,-4.30,.84,.10,.84);for(const [a,b] of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])k.box(0x8f8c90,-1.15+a,5.50,-4.30+b,.12,.22,.12);k.box(0x5a565e,-1.15,5.64,-4.30,.94,.08,.94);
 return shell([['runko',k],['turve',turf],['valot',lit,{emissive:0xff9a4a,emissiveIntensity:.75}]]);
}
// Ruoho kasvaa: siisti etupää, irokeesi harjalla ja pitkä takatukka maahan asti. Juhlat ovat tietenkin takana.
export function cabinLife(s,t,winter){
 const q=seeded(7),g=(c,k=1)=>winter?tone(q()<.5?0xdfe8f0:0xb8b08a,k):tone(c,k),greens=[0x6fae3a,0x5a9a34,0x86c048,0x4a8a30];
 const strand=(k,x,y,z,pts,w,c)=>k.sheet(1,pts.length-1,(u,v)=>{const p=pts[Math.round(v*(pts.length-1))];return[x+p[0],y+p[1],z+p[2]+(u-.5)*w*(1-.75*v)]},(u,v)=>v>.72&&!winter?tone(c,1.25):c);
 // Irokeesi: korkein keskellä, latvat hehkuvat yöllä.
 const crest=s.move(0,TOP+.12,0,k=>{for(let i=0;i<52;i++){const v=i/51,z=lerp(ZF+.55,ZB-.2,v),h=(.42+.36*sin(PI*min(1,v*1.15)))*(.8+.35*q()),x=(q()-.5)*.20,c=g(greens[i%4]);k.p.beam(c,[x,0,z],[x*2.6,h*.72,z+.05],.050,.62,4);k.u.beam(winter?0xf4f9ff:[0xb8f04a,0xffe04a,0xff7ad0][i%3],[x*2.6,h*.72,z+.05],[x*3.4,h,z+.09],.031,.1,4)}});
 s.tick(t=>{crest.rotation.z=.035*sin(t*1.6)+.02*sin(t*4.3)});
 // Takatukka: kolme kerrosta kortta kummallakin lappeella.
 for(let b=0;b<4;b++){const locks=s.move(0,0,0,k=>{for(const e of[1,-1])for(let i=0;i<(e>0?15:7);i++){const z=lerp(-3.62,-5.55,(i+b/4)/(e>0?15:7)),from=.42+.5*q(),A=slope(e,from),E=slope(e,1),drop=winter?.7+.5*q():1.15+.75*q()+.3*(z<-4.6),c=g(greens[(i+b)%4],.85+.3*q()),y0=A[1]+.26;
   strand(k.p,0,0,z,[[A[0],y0,0],[lerp(A[0],E[0],.6),lerp(A[1],E[1],.6)+.36,.02],[E[0]+e*.12,E[1]+.27,.04],[E[0]+e*.27,E[1]-.10,.05],[E[0]+e*(.24+.06*q()),E[1]-drop*.6,.03],[E[0]+e*(.20+.10*q()),max(.06,E[1]-drop),.0]],.17+.09*q(),c);
   if(!winter&&i%3===b%3){const f=[0xffd84a,0xff8ac8,0xffffff,0x8ac8ff][(i+b)%4],y=E[1]+.05-.5*q();for(let j=0;j<5;j++)k.u.put(geo.ball(0),f,E[0]+e*.31,y+.05*sin(j*TAU/5),z+.05*cos(j*TAU/5),.034);k.p.put(geo.ball(0),0xffb52e,E[0]+e*.335,y,z,.028)}}});
  s.tick(t=>{locks.position.z=.035*sin(t*1.3+b*1.4);locks.position.x=.018*sin(t*1.9+b)})}
 // Etulappeen parturi: työnnettävä ruohonleikkuri on jäänyt kesken rivin.
 if(!winter){const m=s.move(0,0,0,k=>{k.p.put(geo.cyl(1,12),0xd8382a,0,.13,0,[.12,.40,.12],0,0,PI/2);for(const e of[-1,1]){k.p.put(geo.cyl(1,12),0x2a2430,e*.24,.13,0,[.14,.06,.14],0,0,PI/2);k.p.beam(0xe8e0d0,[e*.16,.14,0],[e*.08,.66,.42],.018)}k.p.beam(0xc89050,[-.17,.68,.44],[.17,.68,.44],.028)}),p=slope(1,.50);m.position.set(p[0],p[1]+.20,-3.42);m.rotation.set(0,PI,-.80,'ZYX')}
 // Rukousliput harjalta riukuun
 const flags=[0x4f8fe0,0xfff4dc,0xe8543f,0x5fb85a,0xffc83a],A=[.34,TOP+.42,ZF+.72],B=[2.86,3.05,-.62];s.p.beam(0x8a5a34,[2.86,0,-.62],[2.86,3.15,-.62],.055,.75,6);s.g.put(geo.ball(1),0xffd23a,2.86,3.2,-.62,.075);
 for(let i=0;i<9;i++){const v=(i+.5)/9,at=v=>[lerp(A[0],B[0],v),lerp(A[1],B[1],v)-1.4*v*(1-v),lerp(A[2],B[2],v)],p=at(v);s.p.beam(0xe8dcc0,at(i/9),at((i+1)/9),.012,1,3);const f=s.move(...p,k=>k.c.sheet(2,2,(u,w)=>[(u-.5)*.26,-.31*w,.03*sin(u*6+w*3)],flags[i%5]));f.rotation.y=-.20;s.tick(t=>{f.rotation.x=.22*sin(t*2.1+i*.8)+.10*sin(t*5+i)})}
 // Bileet takatukan juurella: kaiuttimet, valosarja ja discopallo.
 const box=s.move(2.72,0,-5.05,k=>{for(const [y,h] of[[.36,.72],[1.02,.56]]){k.p.box(0x241c30,0,y,0,.56,h,.62);for(const z of h>.6?[0]:[-.14,.14]){k.u.put(geo.ring(.16,16),h>.6?0xff5fc8:0x5fe8ff,.285,y,z,h>.6?[.22,.22,.2]:[.105,.105,.2],0,PI/2);k.p.put(geo.disc(14),0x46405a,.284,y,z,h>.6?.19:.09,0,PI/2)}}});box.rotation.y=-.55;
 s.tick((t,e)=>{const q=(t*2.42)%1;box.scale.set(1+.03*(1-q),1+.045*(1-q),1+.03*(1-q))});
 const colors=[0xffd36a,0xff7fb8,0x7fe0ff,0xb8ff8a];for(let i=0;i<=12;i++){const v=i/12,x=OX+.20,z=lerp(ZF+.6,ZB-.25,v),y=EAVE-.46-.10*abs(sin(v*PI*3));s.g.put(geo.ball(0),colors[i%4],x,y-.06,z,[.05,.07,.05]);if(i){const w=(i-1)/12;s.p.beam(0x2b2838,[x,EAVE-.46-.10*abs(sin(w*PI*3)),lerp(ZF+.6,ZB-.25,w)],[x,y,z],.010,1,3)}}
 // Kirves pölkyssä ja savu
 s.p.put(geo.cyl(.94,10),0x7a5238,-2.45,.17,-1.05,[.22,.34,.22]);s.p.put(geo.disc(10),0xe8c48a,-2.45,.342,-1.05,.2,-PI/2);s.p.beam(0xc89050,[-2.45,.42,-1.05],[-2.12,.88,-.85],.026);s.p.box(0xc8d0d8,-2.46,.43,-1.05,.10,.20,.05,0,.5,-.5);
 for(let i=0;i<5;i++){const o=s.move(0,0,0,k=>k.p.put(geo.ball(1),0xdcd8d4,0,0,0,1));s.tick(t=>{const k=(t*.15+i/5)%1;o.position.set(-1.15+.6*k*k+.1*sin(t*.7+i*2),5.75+k*2.1,-4.30-.35*k*k);o.scale.setScalar(.02+.34*sin(PI*Math.pow(k,.7)))})}
 s.label=6.0;s.pool=[0xff7ac8,2.6,-3.8,4.6];
}

// Mallin luvut ovat lammen alkuperäisissä ruuduissa, pondAt siirtää ne kartalle.
const pondHome=()=>{const {water,pier:[a,b,c,d]}=plotData('lampi'),[u,v]=pondAt;return{water:(x,z)=>water(x+u,z+v),pier:[a-u,b-v,c-u,d-v]}};
// ---- Metsälampi. Vesi, jää ja laiturin kannet tulevat kartan ruuduista (plots.js), tässä on kaikki muu.
export function pond(){
 const k=clay(),lit=clay(),{pier}=pondHome(),X=x=>x-63,Z=z=>z-33.5,[x0,z0,x1,z1]=pier;
 for(const x of[x0+.15,x1-.15])for(let z=z0+.1;z<z1;z+=1.4){k.beam(0x6a4a34,[X(x),0,Z(z)],[X(x),.40+.10*sin(z*5+x),Z(z)],.075,.92,8);k.put(geo.disc(8),0xd8b080,X(x),.402+.10*sin(z*5+x),Z(z),.069,-PI/2)}
 // Kyltti, penkki ja ämpäri
 k.beam(0x7a5236,[X(x1)+.42,0,.02],[X(x1)+.42,1.30,.02],.055,.9,6);k.plate([-.46,-.16,.34,-.16,.54,0,.34,.16,-.46,.16],.06,0xc58b52,X(x1)+.46,1.12,.04);k.plate([-.26,0,-.16,.075,.05,.085,.16,.03,.27,.10,.24,0,.27,-.10,.16,-.03,.05,-.085,-.16,-.075],.02,0x2f6a78,X(x1)+.42,1.12,.105);
 k.inside(-3.35,0,.35,.35,()=>{for(const s of[-1,1]){k.beam(0x6a4a34,[s*.55,0,0],[s*.55,.38,0],.10,.95,7)}k.box(0xc89058,0,.43,0,1.5,.09,.38);k.box(0xc89058,0,.80,-.22,1.5,.20,.06,-.15);for(const s of[-1,1])k.beam(0x6a4a34,[s*.5,.4,-.16],[s*.5,.92,-.24],.035)});
 return shell([['runko',k]]);
}
export function pondLife(s,t,winter){
 const {water,pier}=pondHome(),X=x=>x-63,Z=z=>z-33.5,q=seeded(17),deep=(x,z,m=0)=>water(x,z)<1-m,[x0,z0,x1]=pier;
 // Laiturin kansi on kuin maata: kurkistusaukko ei saa puhkaista sitä pelaajan jalkojen alta.
 const deck=clay();for(let i=0;i<12;i++)deck.box(tone(i%2?0xc08a52:0xa97544,.92+.16*abs(sin(i*7))),X((x0+x1)/2)+.03*sin(i*3),.075,Z(z0)+.125+i*.25,x1-x0-.10+.06*sin(i*5),.06,.225);
 const boards=new T.Mesh(deck.geometry(),paint.s);boards.receiveShadow=true;s.group.add(boards);
 const spots=(n,test,seed)=>{const r=seeded(seed),out=[];for(let i=0;i<4000&&out.length<n;i++){const x=54+13*r(),z=25+11*r();if(test(x,z)&&!out.some(p=>Math.hypot(p[0]-x,p[1]-z)<.62))out.push([x,z,r()])}return out};
 const free=(x,z,m=.5)=>x<x0-m||x>x1+m||z<z0-m;
 // Kaislikko reunoilla
 const reeds=[0,1,2].map(b=>s.move(0,0,0,k=>{for(const [x,z,r] of spots(8,(x,z)=>{const w=water(x,z);return w>.72&&w<1.03&&free(x,z,1.1)&&z<33.4&&(z<31||x<60)},40+b))for(let i=0;i<7;i++){const a=i*G+r*6,px=X(x)+.07*i*cos(a),pz=Z(z)+.07*i*sin(a),h=(winter?.8:1.15)+.35*q(),c=winter?0xd8c890:[0x6fa844,0x86bc50,0x5a9440][i%3];
   k.p.sheet(1,3,(u,v)=>[px+cos(a)*.22*v*v+(u-.5)*.055*(1-v*.9),h*v,pz+sin(a)*.22*v*v],c);if(i%3===0){k.p.beam(0x6a3e22,[px,h*.86,pz],[px+.01,h*1.08,pz],.045,.9,7);k.p.beam(0xa89860,[px,0,pz],[px,h*.88,pz],.012,1,3)}}}));
 reeds.forEach((o,b)=>s.tick(t=>{o.position.x=.03*sin(t*1.2+b*2);o.rotation.z=.006*sin(t*1.2+b*2)}));
 // Vene kiinni laiturissa
 const boat=s.move(X(x0)-.80,.06,Z(z0)+1.35,k=>{const hull=(u,v,w=1)=>{const a=lerp(-1,1,v),b=.40*w*(1-abs(a)**2.6)*1.05+.01;return[(u*2-1)*b*(.72+.28*abs(u*2-1)),.33*(abs(u*2-1)**2)+.10*a*a,a*1.12*w]};k.p.sheet(8,12,(u,v)=>hull(u,v),(u)=>abs(u-.5)>.36?0xf4ecd8:0xd8443a);k.p.sheet(8,12,(u,v)=>{const p=hull(u,v,.95);return[p[0],p[1]+.03,p[2]]},0xb8804a);for(const z of[-.45,.30])k.p.box(0xd8a868,0,.27,z,.72,.04,.22);for(const e of[-1,1])k.p.beam(0xe8cc98,[e*.15,.31,-.75],[e*.22,.33,.85],.022);for(const e of[-1,1])k.p.box(0xe8cc98,e*.225,.33,.92,.11,.02,.30);if(winter)k.p.put(geo.dome(10),0xf4f9ff,0,.20,0,[.42,.22,.95])});
 s.p.tube(0xe8d8b0,[[X(x0)+.15,.42,Z(z0)+.1],[X(x0)-.25,.20,Z(z0)+.12],[X(x0)-.72,.42,Z(z0)+.32]],.014,.014,4,8);
 if(!winter)s.tick(t=>{boat.position.y=.03+.025*sin(t*1.1);boat.rotation.set(.02*sin(t*.9),.10+.05*sin(t*.33),.04*sin(t*1.3))});else boat.rotation.set(0,.1,.10);
 // Onki telineessä laiturin päässä ja ämpärillinen ahvenia
 const tip=[X(x1)-.10,1.42,Z(z0)-1.25],cork=[tip[0]+.06,.05,tip[2]-.12];s.p.beam(0x9a6a3a,[X(x1)-.25,.16,Z(z0)+.62],tip,.022,.35,5);s.p.beam(0x6a4a34,[X(x1)-.2,.12,Z(z0)+.18],[X(x1)-.2,.55,Z(z0)+.18],.03);s.p.beam(0xf4f4f0,tip,cork,.005,1,3);
 s.p.put(geo.cyl(1.2,12),0x4f8fc0,X(x0)+.36,.30,Z(z0)+.45,[.15,.30,.15]);s.p.put(geo.ring(.08,12),0xe8e8e8,X(x0)+.36,.45,Z(z0)+.45,[.18,.18,.2],PI/2);for(let i=0;i<3;i++){const a=i*2;s.p.put(geo.ball(1),0x9ab06a,X(x0)+.36+.05*cos(a),.50,Z(z0)+.45+.05*sin(a),[.035,.12,.055],.3*cos(a));s.p.put(geo.cyl(.1,3),0xe8602a,X(x0)+.36+.07*cos(a),.64,Z(z0)+.45+.07*sin(a),[.06,.10,.02])}
 if(winter){ // Pilkkireikä, kolme tuolia (yksi kaatunut) ja kuikka, joka ei suostu muuttamaan.
  const hx=58.9,hz=30.3;s.p.put(geo.disc(16),0x14384a,X(hx),.034,Z(hz),.34,-PI/2);s.p.put(geo.ring(.18,16),0xf4f9ff,X(hx),.05,Z(hz),[.40,.40,.35],PI/2);
  for(let i=0;i<3;i++){const a=i*2.1+.4,c=[0xe8543f,0x3f8fe0,0xffc83a][i];s.p.inside(X(hx)+1.0*cos(a),i===2?.16:0,Z(hz)+1.0*sin(a),-a,()=>{const l=i===2;s.p.box(c,0,l?.10:.36,0,l?.05:.40,l?.40:.04,.38);for(const e of[-1,1]){if(l){s.p.beam(0xb8c0c8,[0,0,e*.16],[.34,.02,-e*.16],.014)}else{s.p.beam(0xb8c0c8,[e*.17,0,.15],[-e*.17,.36,.15],.014);s.p.beam(0xb8c0c8,[e*.17,0,-.15],[-e*.17,.36,-.15],.014)}}})}
  s.p.beam(0xe8543f,[X(hx)+.45,.03,Z(hz)+.2],[X(hx)+.15,.34,Z(hz)+.05],.02);
 }else{
  const corks=s.move(...cork,k=>{k.u.put(geo.ball(1),0xff4a3a,0,.05,0,[.06,.07,.06]);k.p.put(geo.ball(1),0xffffff,0,0,0,[.058,.055,.058])});s.tick(t=>{const bite=max(0,sin(t*.7)-.93)*14;corks.position.y=.05+.018*sin(t*2.3)-.07*bite*abs(sin(t*11))});
  // Lumpeet keinuvat, osassa kukka
  spots(15,(x,z)=>deep(x,z,.22)&&free(x,z,.8)&&!(x>x0-2.2&&z>z0-.2),77).forEach(([x,z,r],i)=>{const o=s.move(X(x),.045,Z(z),k=>{const R=.21+.13*r;k.p.sheet(12,1,(u,v)=>{const a=.25+u*(TAU-.5);return[R*v*cos(a),.012+.016*v*sin(a*3),R*v*sin(a)]},(u)=>floor(u*12)%2?0x4fa04a:0x5fb452);if(i%2===0)for(let c=0;c<2;c++)for(let j=0;j<8;j++){const a=j*TAU/8+c*.4,l=.15-.05*c;k.u.sheet(1,2,(u,v)=>{const w=(u-.5)*.085*sin(PI*(.15+.8*v)),d=.02+l*v;return[cos(a)*d-sin(a)*w,.03+.05*c+.10*v*v,sin(a)*d+cos(a)*w]},c?0xffffff:i%4?0xffd0ea:0xfff4fa)}if(i%2===0)k.p.put(geo.ball(0),0xffc83a,0,.07,0,[.045,.05,.045])});o.rotation.y=r*6;s.tick(t=>{o.position.y=.045+.010*sin(t*1.4+i);o.rotation.z=.03*sin(t*1.1+i*2)})});
  // Hauki hyppää, renkaat leviävät
  const pike=s.move(0,0,0,k=>{k.p.sheet(8,9,(u,v)=>{const a=u*TAU,r=.105*sin(PI*(.06+.88*v**.8));return[r*.62*sin(a),r*cos(a),lerp(.46,-.42,v)]},(u,v)=>abs(u-.5)<.2?0xf4f0d0:floor(v*9+u*4)%3?0x6f9a4a:0x8fbc5c);k.p.plate([0,0,-.16,.15,-.10,0,-.16,-.15],.015,0xd87a3a,0,0,-.40,1,0,-PI/2);k.p.plate([0,0,-.12,.12,-.18,0],.012,0xd87a3a,0,.06,-.20,1,0,-PI/2);for(const e of[-1,1])k.g.put(geo.ball(0),0xffe07a,e*.045,.035,.31,.018)}),rings=[0,1,2].map(()=>s.move(0,.04,0,k=>k.g.put(geo.ring(.035,26),0xc8eef0,0,0,0,[1,1,.3],PI/2)));
  const holes=spots(5,(x,z)=>deep(x,z,.45)&&free(x,z,1.5),9);
  s.tick(t=>{const n=floor(t/6.5),k=t/6.5-n,h=holes[n%holes.length],a=n*2.3,j=(k-.30)/.17,x=X(h[0]),z=Z(h[1]);if(j>0&&j<1){pike.position.set(x+(j-.5)*1.15*sin(a),-.15+1.02*4*j*(1-j),z+(j-.5)*1.15*cos(a));pike.rotation.set((j-.5)*2.3,a,.5*sin(j*9),'YXZ')}pike.visible=j>0&&j<1;rings.forEach((o,i)=>{const e=(k-.29-(i?.165+.03*i:0))/.26;o.position.set(x+(i?.55:-.55)*sin(a),.04+.004*i,z+(i?.55:-.55)*cos(a));o.visible=e>0&&e<1;o.scale.setScalar(.08+.80*max(0,min(1,e)))})});
  // Sorsaemo ja kolme poikasta kiertävät omaa kehäänsä
  const duck=(small)=>s.move(0,0,0,k=>{const b=small?0xf0c84a:0x9a7048,q=small?.55:1;k.p.put(geo.ball(1),b,0,.09*q,0,[.13*q,.10*q,.20*q]);k.p.put(geo.ball(1),small?0xf5d868:0x7a5434,0,.25*q,.15*q,.085*q);k.p.put(geo.ball(0),0xf0902a,0,.235*q,.25*q,[.035*q,.016*q,.06*q]);k.p.put(geo.cyl(.1,4),b,0,.14*q,-.20*q,[.06*q,.11*q,.04*q],-.9);for(const e of[-1,1]){k.p.put(geo.ball(0),0x18121e,e*.055*q,.275*q,.20*q,.014*q);k.p.put(geo.ball(1),small?0xe0b43a:0x6a4a30,e*.10*q,.12*q,-.02*q,[.04*q,.065*q,.14*q])}}),fam=[0,1,2,3].map(i=>duck(i>0)),cx=59.3,cz=31.2;
  s.tick(t=>{fam.forEach((o,i)=>{const a=-t*.22+i*.30+(i?.16:0),r=1.15+.10*sin(a*3);o.position.set(X(cx)+r*1.45*cos(a),.03+.012*sin(t*3+i),Z(cz)+r*.72*sin(a));o.rotation.y=Math.atan2(1.45*sin(a),-.72*cos(a));o.rotation.z=.06*sin(t*4+i)})});
  // Sudenkorennot
  for(let i=0;i<3;i++){const c=[0x4fd8ff,0x7dff8a,0xff8ad0][i],o=s.move(0,0,0,k=>{k.u.beam(c,[0,0,-.20],[0,0,.07],.014,1.4,5);k.p.put(geo.ball(0),0x2a4a5a,0,0,.09,.026)}),w=s.move(0,0,0,k=>{for(const e of[-1,1])for(const z of[0,.05])k.g.sheet(2,1,(u,v)=>[e*.17*u,.02,z+(v-.5)*.045],0xe0f8ff)});o.add(w);s.tick(t=>{const a=t*.7+i*2,h=sin(t*.9+i*3);o.position.set(X(60.6)+2.6*sin(a*.7)+.6*h,.75+.25*sin(t*1.7+i),Z(30.2)+1.7*cos(a));o.rotation.y=a+h*2;w.scale.y=1+22*sin(t*46+i)})}
 }
 s.label=2.3;s.pool=winter?null:[0x5fd8e8,-2.2,-3.2,5];
}
// Hahmopajan rivi: mökki ja lampi kesällä ja talvella pienoiskoossa.
export const models=()=>[[cabin,cabinLife],[pond,pondLife]].flatMap(([a,b])=>[false,true].map(winter=>{const root=a(),m=sculpt(s=>b(s,v=>v,winter));root.add(m.root);const box=new T.Group();box.add(root);root.scale.setScalar(.16);let t=0;return{root:box,step(dt){m.tick(t+=dt,{night:0})},dispose(){box.removeFromParent()}}}));
