// Kaupungin talot: yhteiset rakennusosat ja 18 talotyyppiä. Kamera katsoo aina kaakosta, joten vain etelä- ja itäseinä koristellaan.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,letters} from './astra-kit.js';
import {tone} from './stadi-maa.js';
export {tone};
const PI=Math.PI,{floor,sin,cos}=Math;
export const pick=(r,a)=>a[floor(r()*a.length)];
export const lerp=(a,b,k)=>a+(b-a)*k;
// Siirrä ja käännä kaikkia pintoja yhtä aikaa.
export const turn=(s,x,y,z,ry,fn)=>{
 // Myös liikkuvat osat (move) siirtyvät: kääre saa saman paikan ja kulman.
 const was=s.move,m=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);
 s.move=(a,b,c,f)=>{let inner;const g=was(0,0,0,k=>{inner=k.move(a,b,c,f)});m.decompose(g.position,g.quaternion,g.scale);return inner};
 try{turnAll(s,x,y,z,ry,fn)}finally{s.move=was}};
const turnAll=(s,x,y,z,ry,fn)=>s.p.inside(x,y,z,ry,()=>s.g.inside(x,y,z,ry,()=>s.w.inside(x,y,z,ry,()=>s.c.inside(x,y,z,ry,()=>s.u.inside(x,y,z,ry,fn)))));
// Laji: 0 asunto, 1 kauppa tai kahvila, 2 bileet
export const pane=(s,r,x,y,z,w,h,kind=0,rx=0,ry=0)=>s.w.put(geo.quad,(20+r()*235|0)<<16|[0,150,255][kind]<<8|(r()*255|0),x,y,z,[w,h,1],rx,ry);
export const words=(s,text,color,x,y,z,px=.06,ry=0)=>letters(s.g,text,color,x,y,z,px,.05,ry);

export function window3(s,r,x,y,w,h,{trim=0xf0e6d4,kind=0,bars=1,sill=1,z=0,head=0,box:flowers=0}={}){
 const k=s.p;k.box(trim,x,y,z+.02,w+.13,h+.13,.06);pane(s,r,x,y,z+.056,w,h,kind);
 if(bars){k.box(trim,x,y,z+.065,.035,h,.02);if(bars>1)k.box(trim,x,y+h*.2,z+.065,w,.035,.02)}
 if(sill)k.box(tone(trim,.9),x,y-h/2-.08,z+.07,w+.24,.07,.15);
 if(head)k.box(trim,x,y+h/2+.12,z+.07,w+.26,.09,.14);
 if(flowers){k.box(0x7a4a30,x,y-h/2,z+.17,w*.9,.12,.15);for(let i=0;i<5;i++)s.p.put(geo.ball(0),[0xff5f7a,0xffd84a,0xffffff,0xff8ad0,0x6fae4a][i],x-w*.36+i*w*.18,y-h/2+.1,z+.19,.075)}
}
export function door(s,r,x,z=0,{w=.72,h=1.5,wood=0x6a4028,trim=0xf0e6d4,step=2,canopy=0,glass=1}={}){
 const k=s.p;for(let i=0;i<step;i++)k.box(0xb8aca0,x,.05+i*.09,z+.22+.17*(step-i),w+.5+.24*(step-1-i),.1+.0*i,.42);
 const y=step*.1;k.box(trim,x,y+h/2+.04,z+.03,w+.2,h+.12,.08);k.box(wood,x,y+h/2,z+.07,w,h,.06);k.box(tone(wood,.7),x,y+h/2,z+.105,.03,h,.02);
 if(glass)for(const e of[-1,1])pane(s,r,x+e*w*.24,y+h*.68,z+.106,w*.32,h*.42,1);
 s.p.put(geo.ball(0),0xffd070,x+.06,y+h*.45,z+.12,.035);
 if(canopy){k.box(canopy,x,y+h+.2,z+.34,w+.6,.09,.75);for(const e of[-1,1])k.beam(0x3a3440,[x+e*(w/2+.2),y+h+.6,z+.05],[x+e*(w/2+.2),y+h+.22,z+.6],.018,1,3)}
}
// Pyöreäkaarinen aukko
export function arch(s,r,x,y,z,w,h,{trim=0xe8d8c0,dark=0x2a2230,kind=-1}={}){
 const pts=(W,H)=>{const a=[-W/2,0,W/2,0];for(let i=0;i<=10;i++)a.push(cos(i*PI/10)*W/2,H-W/2+sin(i*PI/10)*W/2);return a};
 s.p.plate(pts(w+.3,h+.15),.07,trim,x,y,z);if(kind<0)s.p.plate(pts(w,h),.03,dark,x,y,z+.06);
 else{pane(s,r,x,y+(h-w/2)/2,z+.1,w,h-w/2,kind);const c=(20+r()*235|0)<<16|[0,150,255][kind]<<8|128;s.w.put(geo.disc(18),c,x,y+h-w/2,z+.098,[w/2,w/2,1])}
}
export function awning(s,x,y,z,w,d,colors=[0xd9423f,0xfff4e0]){const n=Math.max(4,Math.round(w/.22));
 s.c.sheet(n,2,(u,v)=>[x+(u-.5)*w,y-.34*v*v-.05*v,z+d*v],u=>colors[floor(u*n)%2]);s.c.sheet(n*2,1,(u,v)=>[x+(u-.5)*w,y-.39-v*(.08+.05*Math.abs(sin(u*n*PI))),z+d],u=>colors[floor(u*n)%2])}
export function balcony(s,r,x,y,z,w,d,{rail=0x3c3a48,floor:base=0xd8cfc4,solid=0,stuff=1}={}){const k=s.p;
 k.box(base,x,y,z+d/2,w,.09,d);if(solid){k.box(solid,x,y+.24,z+d,w,.44,.05);for(const e of[-1,1])k.box(tone(solid,.86),x+e*w/2,y+.24,z+d/2,.05,.44,d)}
 else{const n=Math.round(w/.14);for(let i=0;i<=n;i++)k.box(rail,x-w/2+i*w/n,y+.24,z+d,.022,.42,.022);k.box(rail,x,y+.46,z+d,w,.04,.04);for(const e of[-1,1])k.box(rail,x+e*w/2,y+.46,z+d/2,.04,.04,d)}
 if(stuff&&r()<.5){const f=pick(r,[0,1,2]);if(!f)for(let i=0;i<4;i++)k.put(geo.ball(0),pick(r,[0x5fa048,0xff6a8a,0xffd84a]),x-w*.35+i*w*.22,y+.5,z+d-.05,.09);
  else if(f===1)s.c.sheet(3,2,(u,v)=>[x-w*.3+u*w*.5,y+.5-v*.4,z+d+.04+.02*sin(u*6)],pick(r,[0xffffff,0x6ac0d8,0xe88aa8]));else k.put(geo.ball(1),0x4f9a48,x+w*.3,y+.4,z+d*.4,[.16,.26,.16])}}
export function round(s,r,x,y,z,R,h,floors,{wall,trim,ribbon=0,n=6}){ // pyöreä kulmatorni: kaari etelästä itään
 s.p.put(geo.cyl(1,20),wall,x,y+h/2,z,[R,h,R]);const fh=h/floors;
 for(let f=0;f<floors;f++){for(let i=0;i<n;i++){const a=-.35+i*(PI/2+.7)/(n-1),px=x+sin(a)*(R+.012),pz=z+cos(a)*(R+.012);if(!ribbon)s.p.box(trim,px,y+(f+.52)*fh,pz,R*.42,fh*.62,.05,0,a);pane(s,r,x+sin(a)*(R+.05),y+(f+.52)*fh,z+cos(a)*(R+.05),R*(ribbon?.5:.3),fh*(ribbon?.45:.5),0,0,a)}s.p.put(geo.cyl(1,20),trim,x,y+(f+1)*fh-.04,z,[R+.06,.09,R+.06])}}

// ---- katot
const seam=(c,n)=>u=>tone(c,floor(u*n)%2?.93:1.05);
export const slope=(k,A,B,C,D,c,n=10)=>k.sheet(n,1,(u,v)=>[0,1,2].map(i=>lerp(lerp(A[i],B[i],u),lerp(D[i],C[i],u),v)),seam(c,n));
export function gable(s,c,y,W,D,h,{over=.22,wall=0xffffff,ridge='x'}={}){const k=s.p;
 const go=(W,D)=>{const w=W+over,d=D+over,e=y-over*h/D;slope(k,[-w,e,d],[w,e,d],[w,y+h,0],[-w,y+h,0],c);slope(k,[-w,e,-d],[w,e,-d],[w,y+h,0],[-w,y+h,0],c,1);
  for(const x of[-W,W-.02])k.plate([-D,0,D,0,0,h-.03],.02,wall,x,y,0,1,0,PI/2);k.box(tone(c,.72),0,y+h+.02,0,w*2,.08,.12);k.box(tone(c,.65),0,e-.02,d,w*2,.08,.08)};
 if(ridge==='x')go(W,D);else turn(s,0,0,0,PI/2,()=>go(D,W))}
export function hip(s,c,y,W,D,h,inset,{over=.18,n=10}={}){const k=s.p,w=W+over,d=D+over,a=W-inset,b=D-inset,t=y+h;
 slope(k,[-w,y,d],[w,y,d],[a,t,b],[-a,t,b],c,n);slope(k,[w,y,d],[w,y,-d],[a,t,-b],[a,t,b],tone(c,.92),n);slope(k,[-w,y,-d],[w,y,-d],[a,t,-b],[-a,t,-b],c,1);slope(k,[-w,y,d],[-w,y,-d],[-a,t,-b],[-a,t,b],c,1);
 if(a>.05&&b>.05)k.box(tone(c,1.08),0,t,0,a*2,.06,b*2);k.box(tone(c,.7),0,y-.03,0,w*2,.09,d*2)}
export function chimney(s,x,y,z,h=.8,c=0xa85a40,smoke=0){s.p.box(c,x,y+h/2,z,.34,h,.34);s.p.box(tone(c,.75),x,y+h,z,.44,.1,.44);s.p.box(0x3a3038,x,y+h+.07,z,.2,.06,.2)}
export function flatRoof(s,r,y,W,D,{c=0x8a8490,rim=0xd8d2cc,gear=1}={}){const k=s.p;k.box(c,0,y+.02,0,W*2,.05,D*2);for(const e of[-1,1]){k.box(rim,0,y+.13,e*(D-.05),W*2+.08,.26,.12);k.box(rim,e*(W-.05),y+.13,0,.12,.26,D*2+.08)}
 if(gear){k.box(tone(rim,.92),-W*.25,y+.45,-D*.2,W*.7,.8,D*.6);k.box(0x5a5664,-W*.25,y+.88,-D*.2,W*.78,.07,D*.68);k.box(0xb8bcc4,W*.5,y+.24,D*.25,.5,.36,.4);k.put(geo.cyl(1,10),0x4a4a56,W*.5,y+.43,D*.25,[.15,.03,.15]);k.put(geo.cyl(1,8),0x9aa0a8,W*.45,y+.35,-D*.5,[.09,.6,.09]);
  if(r()<.6){k.beam(0x4a4a56,[-W*.6,y,D*.45],[-W*.6,y+1.3,D*.45],.022,1,4);for(let i=0;i<4;i++)k.box(0x4a4a56,-W*.6,y+.75+i*.16,D*.45,.5-.07*i,.02,.02)}}}
export function dormer(s,r,x,y,z,c,wall,ry=0){turn(s,x,y,z,ry,()=>{s.p.box(wall,0,.2,-.2,.56,.56,.7);window3(s,r,0,.2,.32,.36,{z:.15,sill:0,trim:0xf4ead8});slope(s.p,[-.4,.42,.25],[0,.72,.25],[0,.72,-.6],[-.4,.42,-.6],c,2);slope(s.p,[.4,.42,.25],[0,.72,.25],[0,.72,-.6],[.4,.42,-.6],tone(c,.9),2)})}
// Hajatiiliä ja rapautumia: halpa tapa rikkoa iso tasainen seinä.
export function specks(s,r,w,y0,y1,c,n=18){for(let i=0;i<n;i++)s.p.put(geo.quad,tone(c,.82+.34*r()),(r()-.5)*w*1.85,lerp(y0,y1,r()),.008,[.2+.12*r(),.085,1])}

// ---- yleinen talo. H = seinän puolikas metreinä.
export function house(s,o){
 const {r,H=2.45,D=H,floors=4,fh=1.18,base=1.45,wall,trim=0xf2e8d6,plinth=0x8f8790,win=[.5,.72],bays=[4,3],winOpt={},brick=0}=o,k=s.p,top=base+floors*fh;
 k.box(wall,0,top/2,0,H*2,top,D*2);k.box(plinth,0,.2,0,H*2+.1,.4,D*2+.1);if(o.ground)k.box(o.ground,0,base/2,0,H*2+.04,base,D*2+.04);
 k.box(trim,0,base-.02,0,H*2+.12,.1,D*2+.12);if(o.bands)for(let f=1;f<floors;f++)k.box(trim,0,base+f*fh-.03,0,H*2+.05,.07,D*2+.05);if(o.cornice!==0)k.box(trim,0,top-.07,0,H*2+.22,.16,D*2+.22);
 const faces=[[0,H,D,bays[0]],[PI/2,D,H,bays[1]]];
 faces.forEach(([ry,half,out,n],side)=>turn(s,ry?out:0,0,ry?0:out,ry,()=>{
  if(brick)specks(s,r,half,base,top,wall,22);
  if(o.quoins)for(const e of[-1,1])for(let y=base+.15;y<top-.2;y+=.34)k.box(trim,e*(half-.12),y,.012,.3+.1*(floor(y/.34)%2),.2,.05);
  if(o.pilasters)for(let i=0;i<=n;i++)k.box(trim,lerp(-half+.1,half-.1,i/n),(base+top)/2,.03,.16,top-base,.1);
  for(let f=0;f<floors;f++)for(let i=0;i<n;i++){const x=lerp(-half,half,(i+.5)/n),y=base+(f+.5)*fh;if(o.skip?.(side,i,f))continue;
   if(o.ribbon){if(!i)k.box(tone(wall,.93),0,y,.01,half*1.86,win[1]+.1,.03);window3(s,r,x,y,half*1.74/n,win[1],{trim,bars:1,sill:0,...winOpt})}
   else window3(s,r,x,y,win[0],win[1],{trim,bars:2,head:o.heads&&f<o.heads,box:o.flowers&&r()<o.flowers,...winOpt});
   if(o.balconies?.(side,i,f))balcony(s,r,x,y-win[1]/2-.18,.02,Math.min(1.25,half*1.7/n),.5,o.balconyOpt)}
  o.face?.(side,half,n)}));
 return top;
}
// Kivijalan liike: iso ikkuna, markiisi ja kyltti
export function shop(s,r,x,w,{text='',color=0xffd84a,stripes=[0xd9423f,0xfff4e0],kind=1,back=0x2a2433,y=.75,z=0}={}){
 s.p.box(0x3a3440,x,y,z+.03,w+.14,.98,.06);const n=Math.max(1,Math.round(w/.7));for(let i=0;i<n;i++)pane(s,r,x+lerp(-w/2,w/2,(i+.5)/n),y,z+.07,w/n-.05,.88,kind);
 if(stripes)awning(s,x,y+.66,z+.04,w+.3,.52,stripes);if(text){const px=Math.min(.052,(w+.5)/(text.length*6));s.p.box(back,x,y+.86,z+.1,Math.max(w,text.length*6*px)+.16,px*8,.1);words(s,text,color,x,y+.86,z+.17,px)}}
const street=(s,r,x)=>door(s,r,x,0,{canopy:r()<.4?0x4a4450:0});

const B=(fn,H=2.45)=>seed=>{const r=seeded(seed*131+7);return sculpt(s=>{s.label=fn(s,r,H,seed)||7})};
const metal=[0x5c6c86,0x66707e,0x4f6478],copper=[0x58b08a,0x4ca394,0x6dbb8e];
export const talot={
 kallio_kerrostalo_1:B((s,r,H,v)=>{const wall=[0xa9533d,0xb8694a,0x96483f][v%3],names=['KAHVILA','KIRPPIS','PARTURI'];
  const t=house(s,{r,H,wall,ground:0x7d7480,floors:4,bays:[4,3],brick:1,bands:0,heads:4,skip:(f,i,n)=>!f&&i===1&&n<3,balconies:(f,i,n)=>f&&i===1&&n>0,
   face(side,h,n){if(!side){s.p.box(wall,-h/4,3.6,.12,.95,3.3,.24);for(let f=0;f<3;f++)window3(s,r,-h/4,2.5+f*1.1,.5,.7,{z:.25,bars:2});slope(s.p,[-h/4-.6,5.2,.4],[-h/4+.6,5.2,.4],[-h/4,5.7,0],[-h/4,5.7,0],0x58b08a,4);street(s,r,.35);shop(s,r,-1.45,1.35,{text:names[v%3]});shop(s,r,1.6,1.05,{text:'BAARI',color:0xff7ad0,stripes:null,kind:2})}else shop(s,r,0,2.2,{stripes:[0x3f7a5a,0xfff4e0]})}});
  gable(s,metal[v%3],t,H,H,1.35,{wall});dormer(s,r,-1.1,t+.42,H-.75,metal[v%3],0xe8d8c0);dormer(s,r,1.1,t+.42,H-.75,metal[v%3],0xe8d8c0);chimney(s,.6,t+.9,-.4);chimney(s,-1.3,t+.8,-.3,.7);return t+1.2}),
 kallio_kerrostalo_2:B((s,r,H,v)=>{const wall=[0xd6a45e,0xcfa878,0xbf9a6a][v%3],text=['PESULA','LEIPOMO','DIVARI'][v%3];
  const t=house(s,{r,H,wall,ground:0xa8763e,floors:4,bays:[4,3],balconies:(f,i,n)=>f?i===1:i===3&&n%2===1,face(side){if(!side){for(const x of[-1.22,1.22])s.p.box(0xe4c890,x,3.8,.03,.14,4.7,.08);street(s,r,0);shop(s,r,-1.5,1.35,{text,color:0x8af0ff,stripes:null});shop(s,r,1.5,1.35,{text:v%2?'KUKAT':'RAVINTOLA',stripes:[0xc8543a,0xffe0a8]})}else{shop(s,r,.4,1.8,{stripes:null});if(v%2)mural(s,r,-.1,3.6)}}});
  gable(s,copper[v%3],t,H,H,1.25,{wall});chimney(s,.5,t+.85,-.35);return t+1.1}),
 kaupunkitalo_jugend:B((s,r,H,v)=>{const wall=[0xe9b04f,0x9fc0a0,0xe6a890][v%3],c=0x4a4456;
  const t=house(s,{r,H,wall,floors:4,bays:[4,4],heads:4,bands:1,skip:(f,i)=>f?i===0:i===3,face(side,h){if(!side){arch(s,r,-.7,.05,.02,.85,1.5);shop(s,r,.55,.95,{stripes:null})}else shop(s,r,-.5,1.9,{stripes:[0x3f6a5a,0xf4ecd8]});for(const x of[-1.7,-.3])s.p.put(geo.ring(.18,10),0xf6e6c4,side?-x-.6:x,5.55,.04,[.3,.3,.3])}});
  hip(s,c,t,H,H,1.35,1.0);for(const x of[-1.4,-.2])dormer(s,r,x,t+.3,H-.28,c,wall);dormer(s,r,H-.28,t+.3,-.6,c,wall,PI/2);
  round(s,r,H-.35,.0,H-.35,.92,t+.9,5,{wall:tone(wall,1.05),trim:0xf6ead0,n:4});s.p.put(geo.cyl(.03,14),0x4ca38a,H-.35,t+1.75,H-.35,[1.06,1.8,1.06]);s.p.put(geo.cyl(1,14),0x3f8a74,H-.35,t+.92,H-.35,[1.1,.12,1.1]);s.p.beam(0xffd070,[H-.35,t+2.6,H-.35],[H-.35,t+3.2,H-.35],.03,.2,4);
  chimney(s,-1.6,t+.9,-.6);return t+2.4}),
 kaupunkitalo_punatiili:B((s,r,H,v)=>{const wall=[0xa8463c,0xb85a44,0x8f4248][v%3],c=0x474252;
  const t=house(s,{r,H,wall,floors:4,bays:[4,4],brick:1,bands:1,quoins:1,face(side,h){if(!side){door(s,r,-1.25,0,{canopy:0xe8d8c0});arch(s,r,1.2,.02,.02,1.15,1.62);window3(s,r,-.1,.85,.5,.6,{bars:2});s.p.box(0xe8d4b8,.62,4.2,.05,.2,5.4,.12);s.p.plate([-.75,0,.75,0,.55,.7,0,1.35,-.55,.7],.12,wall,.62,6.1,-.02);s.p.put(geo.ring(.2,12),0xe8d4b8,.62,6.6,.12,[.24,.24,.24])}else for(let i=0;i<4;i++)window3(s,r,-1.84+i*1.22,.85,.5,.6,{bars:2})}});
  hip(s,c,t,H,H,1.3,1.05);dormer(s,r,-1.3,t+.28,H-.28,c,wall);dormer(s,r,H-.28,t+.28,.3,c,wall,PI/2);for(const x of[-1.7,-.4,1.2])chimney(s,x,t+.8,-.5+.2*x,.9);return t+1.5}),
 kaupunkitalo_funkis:B((s,r,H,v)=>{const wall=[0xf4efe4,0xe4e8ec,0xf6e4cc][v%3],rail=[0x3c4a5a,0x2f6a6a,0x7a4a3a][v%3];
  const t=house(s,{r,H,wall,trim:0xffffff,plinth:0xb8b0a8,floors:5,fh:1.1,ribbon:1,win:[.6,.5],bays:[4,3],cornice:0,skip:(f,i)=>f?i===0:i===3,face(side){if(!side){door(s,r,-1.2,0,{canopy:0xffffff,wood:0x5a3a2a});window3(s,r,.4,.8,1.3,.55,{kind:1})}}});
  for(let f=0;f<5;f++){const y=1.55+f*1.1;s.p.put(geo.cyl(1,22),0xffffff,H-.62,y-.06,H-.62,[1.02,.1,1.02]);s.p.put(geo.ring(.03,24),rail,H-.62,y+.42,H-.62,1.0,PI/2);for(let i=0;i<9;i++){const a=-.3+i*.27;s.p.box(rail,H-.62+sin(a),y+.2,H-.62+cos(a),.025,.42,.025);if(i<4)pane(s,r,H-.62+sin(a*1.9+.1)*.74,y+.5,H-.62+cos(a*1.9+.1)*.74,.4,.8,0,0,a*1.9+.1)}}
  flatRoof(s,r,t,H,H,{rim:0xffffff});return t+.6}),
 pasila_kerrostalo_1:B((s,r,H,v)=>{const wall=[0xb9b2a4,0xc4bcb4,0xaab0b0][v%3],ac=[0x6ac0c8,0xe8a84a,0xc87ab0][v%3];
  const t=house(s,{r,H,wall,trim:0xd8d2c6,plinth:0x7a7670,floors:6,fh:1.06,base:1.2,win:[.46,.5],bays:[5,4],winOpt:{bars:1},cornice:0,balconies:(f,i)=>!f&&(i===0||i===4),balconyOpt:{solid:tone(wall,1.1)},face(side,h){for(let f=0;f<=6;f++)s.p.box(tone(wall,.84),0,1.2+f*1.06-.02,.004,h*2,.03,.02);for(const x of[-.5,.5])s.p.box(tone(wall,.84),x*h,4.3,.004,.03,6.3,.02);if(!side){door(s,r,0,0,{canopy:ac,step:1});s.p.box(ac,0,4.2,.02,.12,5.8,.04)}else if(v%2)mural(s,r,0,4.4,1.7)}});
  flatRoof(s,r,t,H,H,{rim:0xcac2b6});return t+.5}),
 pasila_kerrostalo_2:B((s,r,H,v)=>{const wall=[0xeae6da,0xe0e4e8,0xf0dcc0][v%3],low=[0x9a4a3e,0x4f6a86,0x5f7a5a][v%3],b=0x7ab8d0;
  const t=house(s,{r,H,wall,trim:0xffffff,plinth:tone(low,.7),floors:6,fh:1.06,base:1.2,ground:low,win:[.46,.5],bays:[5,4],winOpt:{bars:1},cornice:0,skip:(f,i)=>!f&&(i===0||i===3),face(side,h){s.p.box(low,0,2.25,.012,h*2,2.1,.02);if(side){for(let f=0;f<2;f++)for(let i=0;i<4;i++)window3(s,r,-h+(i+.5)*h/2,1.73+f*1.06,.46,.5,{bars:1});return}
   for(const i of[0,3]){const x=lerp(-h,h,(i+.5)/5);for(let f=0;f<6;f++){const y=1.2+f*1.06;s.p.box(0xf4f0e8,x,y+.02,.32,.96,.09,.62);s.p.box(b,x,y+.3,.62,.94,.46,.035);pane(s,r,x,y+.76,.6,.9,.5);for(const e of[-1,1])s.p.box(0xf4f0e8,x+e*.47,y+.5,.6,.04,1.0,.05)}s.p.box(0xf4f0e8,x,1.2+6*1.06,.32,.98,.08,.64)}door(s,r,-.05,0,{canopy:low,step:1})}});
  flatRoof(s,r,t,H,H,{c:0x5a5866,rim:0xf0ece4});return t+.5}),
 rotuaari_talo:B((s,r,H,v)=>{const wall=[0xcbbb9a,0xb8c4b0,0xd8b8a0][v%3];const t=house(s,{r,H,wall,ground:0x8a8288,floors:3,bays:[4,3],heads:3,face(side){if(!side){street(s,r,-1.5);shop(s,r,.55,2.6,{text:['KIRJAT','SYNTIKAT','KANKAAT'][v%3],color:0xffe08a,stripes:[0x4f7ac0,0xfff4e0]})}else shop(s,r,0,2.6,{stripes:null})}});gable(s,metal[v%3],t,H,H,1.25,{wall});chimney(s,-.8,t+.8,-.3);return t+1}),
 tampere_keskustatalo:B((s,r,H,v)=>{const wall=[0xc87e4e,0xb87a5e,0xd89a6a][v%3];const t=house(s,{r,H,wall,ground:0x8a8288,floors:3,bays:[4,3],face(side){if(!side){street(s,r,-1.5);shop(s,r,.55,2.6,{text:['TEATTERI','KEMIKALIO','HATUT'][v%3],stripes:null})}else shop(s,r,0,2.4,{stripes:[0xe8a83a,0xfff4e0]})}});gable(s,metal[(v+1)%3],t,H,H,1.2,{wall});s.p.box(wall,1.5,t+.35,1.5,1.2,1.3,1.2);s.p.put(geo.cyl(.02,4),0x58b08a,1.5,t+1.45,1.5,[1.05,.95,1.05],0,PI/4);return t+1.3}),
 stadi_funkis_talo:B((s,r,H,v)=>{const wall=[0xf2ddd2,0xdce8dc,0xf4e8c4][v%3];const t=house(s,{r,H,wall,trim:0xfff8ee,plinth:0xa89898,floors:4,fh:1.16,ribbon:1,win:[.6,.55],bays:[4,3],cornice:0,skip:(f,i)=>!f&&i===3||f&&i===0,face(side){if(!side){door(s,r,-1.5,0,{canopy:0xfff8ee});shop(s,r,.2,1.5,{stripes:[0x3f8a74,0xfff4e0]})}else shop(s,r,-.6,1.6,{stripes:[0x3f8a74,0xfff4e0]})}});
  for(let f=0;f<4;f++){const y=1.5+f*1.16;s.p.put(geo.cyl(1,20),0xfff8ee,H-.6,y+.14,H-.6,[1.0,.5,1.0]);for(let i=0;i<3;i++){const a=.15+i*.63;pane(s,r,H-.6+sin(a)*.8,y+.75,H-.6+cos(a)*.8,.5,.62,0,0,a)}}
  flatRoof(s,r,t,H,H,{c:0x7a6a80,rim:0xfff8ee});chimney(s,-1.7,t,-1,.9,0xf2ddd2);return t+.7}),
 stadi_tiilitalo:B((s,r,H,v)=>{const wall=[0xc24a38,0xb05548,0xc8693e][v%3];const t=house(s,{r,H,wall,floors:3,bays:[4,3],brick:1,flowers:.35,balconies:(f,i)=>!f&&(i===1||i===2),balconyOpt:{rail:0x5a4636},face(side){if(!side){door(s,r,.55,0,{wood:0x3f6a4a});shop(s,r,-1.2,1.8,{text:['KAHVILA','JÄÄTELÖ','PIZZA'][v%3]});window3(s,r,1.75,.85,.55,.65,{kind:1,box:1})}else for(const x of[-1.4,0,1.4])window3(s,r,x,.85,.55,.65,{bars:2})}});gable(s,0x5a4450,t,H,H,1.3,{wall});chimney(s,-1.4,t+.5,.2,1.1,wall);chimney(s,1.3,t+.5,.2,1.1,wall);return t+1.3}),
 stadi_rapattu_talo:B((s,r,H,v)=>{const wall=[0xf0a49a,0xf4c98a,0xa8c4d8][v%3];const t=house(s,{r,H,wall,ground:tone(wall,.9),floors:3,bays:[5,3],heads:3,bands:1,trim:0xfbe8d4,winOpt:{bars:2},win:[.42,.7],face(side){if(!side){arch(s,r,1.1,.02,.02,1.0,1.4,{dark:0x4a3440});door(s,r,-1.45);window3(s,r,-.3,.85,.42,.6,{bars:2})}else for(const x of[-1.5,0,1.5])window3(s,r,x,.85,.42,.6,{bars:2});for(let i=0;i<11;i++)s.p.box(0xfbe8d4,-2.2+i*.44,4.82,.08,.12,.14,.14)}});hip(s,0x6a6a7c,t,H,H,1.0,.9);for(const x of[-1,1])dormer(s,r,x,t+.2,H-.3,0x6a6a7c,wall);for(const x of[-1.5,.3])chimney(s,x,t+.6,-.5,.8,wall);return t+1.1}),
 stadi_kulmatalo_baari:B((s,r,H,v)=>{const wall=0xf4e0bc,wood=[0xa85a34,0x5f6a3e,0x8a4a5a][v%3],roof=[0xc2473a,0x4f7a5a,0x5a6a9a][v%3],t=house(s,{r,H,wall,trim:wood,ground:tone(wood,1.1),floors:1,fh:1.5,bays:[2,2],win:[.8,.8],flowers:1,winOpt:{box:1,kind:1,bars:2},cornice:0,face(side,h){for(const x of[-h+.08,0,h-.08])s.p.box(wood,x,2.2,.03,.16,1.55,.08);if(!side){door(s,r,1.15,0,{wood:0x3f6a44});shop(s,r,-.75,2.0,{text:['MYSLI','TEETUPA','VOHVELI'][v%3],color:0xffd84a})}else shop(s,r,0,2.6)}});hip(s,roof,t,H,H,1.35,1.5);chimney(s,1,t+.5,-.6,1.2,0xb0785a);return t+1.2}),
 keskusta_arvorakennus:B((s,r,H,v)=>{const wall=[0x9ab4d0,0xe8d090,0xd8b0a8][v%3];const t=house(s,{r,H,wall,plinth:0x8a868e,ground:tone(wall,.93),base:1.35,floors:2,fh:1.35,bays:[4,3],win:[.55,.85],heads:2,trim:0xfdf6ea,pilasters:1,winOpt:{bars:2},face(side){if(!side){door(s,r,.05,0,{w:.9,canopy:0});s.p.plate([-1.1,0,1.1,0,0,.6],.16,0xfdf6ea,0,3.95,.06)}for(const x of side?[-1.7,0,1.7]:[-1.8,-.95,1.0,1.85])window3(s,r,x,.75,.5,.6,{bars:1})}});hip(s,copper[v%3],t,H,H,1.05,1.3);chimney(s,-.9,t+.6,-.3,.8,0xf0e8dc);return t+1}),
 itis_elementtitalo:B((s,r,H,v)=>{const wall=[0xd8b8a8,0xc8c4b8,0xb8c8c4][v%3],c=[[0xffb42a,0xf07a2a],[0x3fa8a0,0x7ad0a8],[0xd85a8a,0x8a5ac8]][v%3];const t=house(s,{r,H,wall,trim:0xf0e4dc,plinth:0x7a5a5a,floors:5,fh:1.12,base:1.15,win:[.5,.52],bays:[5,3],winOpt:{bars:1},cornice:0,balconies:(f,i,n)=>!f&&(i===0||i===4),balconyOpt:{solid:c[0]},face(side){if(!side){door(s,r,0,0,{canopy:c[1],step:1});for(const i of[0,4])for(let f=1;f<5;f+=2)s.p.box(c[1],lerp(-H,H,(i+.5)/5),1.15+(f+.5)*1.12-.2,.545,1.0,.44,.03)}}});flatRoof(s,r,t,H,H,{c:0x6a5a64,rim:0xe8d0c0});for(const x of[-1.7,1.4]){s.p.beam(0x6a6a74,[x,t,1],[x,t+.8,1],.04,1,5);s.p.put(geo.dome(12),0xf4f0ea,x+.15,t+.9,1.15,[.45,.14,.45],1.1,.6)}return t+.6}),
 masala_liikekeskus:B((s,r,H,v)=>{const w=[0xe4dccc,0xd0d8dc,0xe8cfae][v%3],text=['MARKET','KIRPPIS','KEBAB'][v%3];s.p.box(w,0,.95,0,H*2,1.9,H*2);s.p.box(0x9a5a30,0,1.95,0,H*2+.3,.42,H*2+.3);for(let i=0;i<22;i++){s.p.box(0x7a4424,-H+i*.23,1.95,H+.155,.05,.4,.03);s.p.box(0x7a4424,H+.155,1.95,-H+i*.23,.03,.4,.05)}s.p.box(0x6a6672,0,2.18,0,H*2+.2,.06,H*2+.2);for(const [x,z] of[[-1,-.6],[1.1,.4]])s.p.box(0xb8bcc4,x,2.4,z,.7,.4,.6);
  turn(s,0,0,H,0,()=>{shop(s,r,-1.45,1.5,{stripes:null});shop(s,r,1.45,1.5,{stripes:null});door(s,r,0,0,{w:.9,canopy:0x4a5a7a,step:1,wood:0x3a5a7a});s.p.box(0x2a2433,0,2.25,.24,text.length*.42+.3,.56,.12);words(s,text,[0x8aff7a,0xffd84a,0xff8a5a][v%3],0,2.25,.32,.066)});turn(s,H,0,0,PI/2,()=>shop(s,r,0,3,{stripes:null}));return 2.6}),
 pasila_lasitoimisto:B((s,r,H,v)=>{const rim=[0xd8ccd0,0xb8c4cc,0xe8dcc0][v%3],c=[0x3fa89a,0x4f86c0,0x8a7ac8][v%3];const t=house(s,{r,H,wall:c,trim:rim,plinth:0x6a6470,floors:5,fh:1.14,base:1.6,ribbon:1,bands:1,win:[.9,.86],bays:[5,4],winOpt:{trim:tone(c,.8)},face(side,h){for(const e of[-1,1])s.p.box(rim,e*(h-.08),3.6,.04,.2,7.2,.12);shop(s,r,side?0:.95,side?3.6:2.2,{stripes:null});if(!side)door(s,r,-1.1,0,{w:1.1,canopy:rim,step:1,wood:0x2a5a5a})}});flatRoof(s,r,t,H,H,{rim});return t+.6}),
 tampere_tehdas:B((s,r,H,v)=>{const wall=[0xa85440,0x96584a,0xb8724a][v%3];const t=house(s,{r,H,wall,floors:2,fh:1.5,base:.7,brick:1,bays:[4,4],win:[.72,1.0],winOpt:{bars:2,trim:0xc8b8a4},trim:0xc87a5a,face(side){if(!side)door(s,r,-.6,0,{wood:0x4a5a4a})}});gable(s,metal[v%3],t,H,H,1.1,{wall});s.p.put(geo.cyl(.78,12),wall,1.4,t+1.3,-1.3,[.42,3.6,.42]);s.p.put(geo.cyl(1,12),0xe8d4b8,1.4,t+3.0,-1.3,[.4,.16,.4]);return t+1.4})
};
// Seinämaalaus: suuri sieni, spiraali tai lintu
export function mural(s,r,x,y,k=1.3){const z=.02,c=pick(r,[[0xff5f8a,0xffd84a,0x3fc8c0],[0x8a5af0,0xff9a3a,0x7ae05a],[0x3f8af0,0xff6a4a,0xffe08a]]);
 s.u.put(geo.disc(24),c[2],x,y,z,[k,k,1]);for(let i=0;i<12;i++){const a=i*PI/6;s.u.put(geo.disc(5),c[1],x+cos(a)*k*.86,y+sin(a)*k*.86,z+.008,[k*.13,k*.13,1])}
 s.u.plate([-.18,-.75,.18,-.75,.13,.1,-.13,.1],.004,0xfff0d0,x,y,z+.012,k);const cap=[];for(let i=0;i<=12;i++)cap.push(cos(i*PI/12)*.68,.02+sin(i*PI/12)*.62);s.u.plate(cap,.004,c[0],x,y,z+.018,k);for(const [a,b,q] of[[-.3,.25,.1],[.05,.42,.12],[.34,.2,.08]])s.u.put(geo.disc(10),0xfff6e0,x+a*k,y+b*k,z+.03,[q*k,q*k,1]);
 for(const e of[-1,1])s.u.put(geo.disc(8),0x2a2030,x+e*.07*k,y-.2*k,z+.03,[.03*k,.045*k,1])}

// ---- monistus: vain ruudulla näkyvät kappaleet piirretään
export function batch(scene,models,spots){ // spots: [x,z,ry,sx,sy,tint,malli,korkeus]
 const sets=models.map((model,m)=>{const own=spots.filter(q=>(q[6]??0)===m);if(!own.length)return null;model.root.updateMatrixWorld(true);
  const rows=own.map(([x,z,ry=0,sx=1,sy=sx,tint=0xffffff,,y=0])=>({x,z,y,m:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(sx,sy,sx)),c:new T.Color(tint)}));
  const parts=[];model.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld),i=new T.InstancedMesh(g,o.material,rows.length);i.castShadow=o.castShadow;i.receiveShadow=o.receiveShadow;i.frustumCulled=false;i.count=0;if(o.castShadow)i.setColorAt(0,rows[0].c);scene.add(i);parts.push(i)});
  return{rows,parts}}).filter(Boolean);
 return {update(see){for(const {rows,parts} of sets){let n=0;for(const q of rows)if(see(q.x,q.z,q.y)){for(const p of parts){p.setMatrixAt(n,q.m);if(p.instanceColor)p.setColorAt(n,q.c)}n++}for(const p of parts){p.count=n;p.visible=n>0;if(!n)continue;for(const [a,w] of [[p.instanceMatrix,16],[p.instanceColor,3]])if(a){a.clearUpdateRanges();a.addUpdateRange(0,n*w);a.needsUpdate=true}}}}};
}
