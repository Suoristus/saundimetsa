// Mohikaanin matkan maailmat: metsähenkien lehto, kosminen sauna ja revontulten taivas.
// Polku kulkee z-suuntaan. Paikat annetaan polun varrella: s = matka metreinä, off = sivusuunta.
import * as T from './lib/three.module.js';
import {geo,sculpt,seeded,shared} from './astra-kit.js';
import {blend} from './puppet.js';

const {sin,cos,abs,min,max,PI,floor,hypot,pow}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k;
export const KINDS=['metsa','sauna','revontuli'];
export const PART=88,EDGE=[88,176],END=290; // maailman pituus, porttien paikat, polun loppu
export const pathX=s=>3.4*sin(s*.045)+2.2*sin(s*.021+1)-1.85;
export const pathY=s=>1.1*sin(s*.038)+.6*sin(s*.071+2);
export const heading=s=>Math.atan2(pathX(s+.5)-pathX(s-.5),1);
export const at=(s,off,y=0)=>{const a=heading(s);return[pathX(s)+off*cos(a),pathY(s)+y,s-off*sin(a)]};
const bump=(s,o)=>sin(s*.11+o*.23)*.9+sin(o*.31-s*.07+2)*.8+sin(s*.33+o*.41)*.28;
const rise=(k,s,o)=>{const a=max(0,abs(o)-3.4);return k==='metsa'?.10*a+bump(s,o)*min(1,a*.25)+.006*a*a:k==='sauna'?-4:.05*a+bump(s,o)*min(1,a*.22)*1.15+.012*a*a};
export const RAIN=[0xff4f8e,0xff9a2e,0xffe14a,0x6ee05a,0x35c9e8,0x8a62f0,0xf062c8];

// ---- varjostimet. Värit ovat näyttöväreinä, koska jälkikäsittelyä ei ole.
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .55*ns(p)+.28*ns(p*2.1+7.)+.17*ns(p*4.3+3.);}
vec3 hue(float h){return .55+.45*cos(6.2832*(h+vec3(0.,.33,.67)));}
float star(vec2 p,float n){vec2 q=p*n,i=floor(q);float r=h2(i);return r>.93?smoothstep(.16,.0,length(fract(q)-.5-.3*(vec2(h2(i+3.),h2(i+9.))-.5)))*(.45+.55*r):0.;}
`;
export function sky(){
 const u={t:{value:0},w:{value:new T.Vector3(1,0,0)},hor:{value:new T.Color()},fx:{value:1}};
 const m=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+`varying vec3 d;uniform float t,fx;uniform vec3 w,hor;
  vec3 wood(vec3 v,vec2 q){vec3 c=mix(vec3(.05,.27,.27),vec3(.045,.05,.19),smoothstep(.0,.75,v.y));c+=star(q,46.)*.8;
   vec3 m=normalize(vec3(-.30,.40,1.));float a=acos(dot(v,m));vec2 e=vec2(dot(v,vec3(1,0,0))-m.x,v.y-m.y);float th=atan(e.y,e.x);
   float p=.03*sin(th*8.+t*.25);c+=vec3(.9,1.,.75)*.30*exp(-a*5.);
   for(int i=0;i<4;i++){float r=.23+.085*float(i)+p*(1.+float(i)*.4);c+=hue(.30+.13*float(i)+t*.02)*.30*smoothstep(.013,.0,abs(a-r))*(.6+.4*sin(th*(8.+float(i)*4.)-t*.4));}
   float disc=smoothstep(.17,.155,a);c=mix(c,mix(vec3(.98,.95,.72),vec3(.80,.78,.60),smoothstep(.45,.7,fbm(e*16.))),disc);return c;}
  vec3 bath(vec3 v,vec2 q){float f=fbm(q*2.6+vec2(t*.012,0.)),g=fbm(q*3.4+f*2.2-vec2(0.,t*.02));
   vec3 c=mix(vec3(.13,.03,.22),vec3(.50,.10,.42),smoothstep(.35,.75,f));c=mix(c,vec3(1.,.50,.22),smoothstep(.52,.86,g)*.75);c=mix(c,vec3(.10,.45,.62),smoothstep(.55,.85,fbm(q*2.+11.))*.45);
   return c+star(q,40.)*1.+star(q+5.,80.)*.6;}
  vec3 north(vec3 v,vec2 q){vec3 c=mix(vec3(.05,.12,.30),vec3(.015,.02,.10),smoothstep(0.,.6,v.y));c+=star(q,44.)*.95+star(q+3.,90.)*.5;
   for(int i=0;i<3;i++){float k=float(i),x=q.x*(1.5+k*.35)+k*2.1,b=.16+.13*k+.09*sin(x*2.3+t*.13+k)+.05*sin(x*5.1-t*.21);float y=v.y-b;
    float ray=.45+.55*ns(vec2(x*15.+sin(t*.2+k)*.8,k*9.+t*.10));float a=smoothstep(0.,.018,y)*exp(-y*(5.2-k))*ray;c+=mix(vec3(.25,1.,.55),vec3(.75,.30,.95),clamp(y*3.6,0.,1.))*a*(.85-.14*k);}
   return c;}
  void main(){vec3 v=normalize(d);vec2 q=vec2(atan(v.x,v.z),v.y*1.3);vec3 c=vec3(0.);if(w.x>.001)c+=w.x*wood(v,q);if(w.y>.001)c+=w.y*bath(v,q);if(w.z>.001)c+=w.z*north(v,q);
   c=mix(c,hor,smoothstep(.13,-.03,v.y));gl_FragColor=vec4(c,1.);}`});
 const o=new T.Mesh(new T.SphereGeometry(60,40,24),m);o.renderOrder=-10;o.frustumCulled=false;return{o,u};
}
// Polku: metsässä virtaava raanu, saunassa lauteet, pohjoisessa jää.
export function road(far){
 const u={t:{value:0},hor:{value:new T.Color()},me:{value:0},beat:{value:0},kind:{value:0}},n=floor((END+40)/1),pos=[],uv=[],idx=[],W=2.9;
 for(let i=0;i<=n;i++){const s=i-40;for(let j=0;j<=6;j++){const k=j/3-1;pos.push(...at(s,-k*W,.05+.10*(1-k*k)));uv.push(k,s)}if(i<n)for(let j=0;j<6;j++){const a=i*7+j;idx.push(a,a+7,a+1,a+1,a+7,a+8)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,vertexShader:'varying vec2 q;varying float z;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:NOISE+`varying vec2 q;varying float z;uniform float t,me,beat,kind;uniform vec3 hor;
  float line(float x,float w){return smoothstep(w,w*.35,abs(x));}
  void main(){float x=abs(q.x),s=q.y,e=smoothstep(1.,.93,x);vec3 c;
   if(kind<.5){float k=fract(s*.5)-.5,d=abs(k)*1.6+x*.9;c=mix(vec3(.10,.24,.20),vec3(.16,.34,.24),step(.5,fract(d*3.)));
    c=mix(c,hue(.27+.10*sin(s*.09)+floor(d*3.)*.09),line(fract(d*3.-t*.22)-.5,.11)*.85);c=mix(c,vec3(1.,.82,.36),line(x-.88,.045));c=mix(c,vec3(.95,.38,.42),line(x-.80,.02));}
   else if(kind<1.5){float b=fract(s*1.25),r=h2(vec2(floor(s*1.25),3.));c=mix(vec3(.60,.36,.22),vec3(.82,.55,.34),r)*(.88+.16*ns(vec2(q.x*3.+r*9.,s*9.)));c*=.35+.65*smoothstep(.0,.07,b)*smoothstep(1.,.93,b);c=mix(c,vec3(1.,.55,.25),line(x-.9,.03)*.9);c*=.92+.10*beat;}
   else{float n=fbm(vec2(q.x*2.,s*.55)),k=abs(n-.5);c=mix(vec3(.36,.62,.82),vec3(.80,.93,1.),n);c=mix(c,vec3(.35,1.,.75),smoothstep(.035,.0,k)*.8);c=mix(c,vec3(.62,.42,.95),line(fract(s*.25-t*.10)-.5,.06)*(1.-x)*.7);c=mix(c,vec3(.95,.99,1.),smoothstep(.80,1.,x));}
   float near=exp(-abs(s-me-2.5)*.28);c+=vec3(1.,.95,.6)*near*(.07+.10*beat);
   float f=smoothstep(${far.toFixed(1)}*.35,${far.toFixed(1)},z);gl_FragColor=vec4(mix(c,hor,f),e);}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;return{o,u};
}
// Löylymeri kosmisen saunan alla
export function steamSea(){
 const u={t:{value:0},hor:{value:new T.Color()}};
 const m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 p;varying float z;void main(){p=(modelMatrix*vec4(position,1.)).xyz;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}',
  fragmentShader:NOISE+`varying vec3 p;varying float z;uniform float t;uniform vec3 hor;void main(){vec2 q=p.xz*.09;float a=fbm(q+vec2(t*.03,0.)+.8*fbm(q*1.7-t*.02));vec3 c=mix(vec3(.42,.12,.40),vec3(1.,.72,.62),smoothstep(.25,.72,a));c=mix(c,vec3(1.,.94,.88),smoothstep(.62,.85,a));gl_FragColor=vec4(mix(c,hor,smoothstep(22.,64.,z)),1.);}`});
 const o=new T.Mesh(new T.PlaneGeometry(190,150).rotateX(-PI/2),m);o.position.set(pathX(PART*1.5),-5.2,PART*1.5);return{o,u};
}
export function curtain(s,off,len,h,seed){
 const u={t:{value:0},k:{value:seed}},n=48,pos=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){const q=i/n,p=at(s+len*q,off+5*sin(q*7+seed)+2*sin(q*17+seed*2));for(const v of[0,1]){pos.push(p[0]+v*2,7+h*v+2*sin(q*5+seed),p[2]);uv.push(q*len*.2,v)}if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 q;uniform float t,k;void main(){q=uv;vec3 p=position;p.x+=1.4*sin(uv.x*1.7+t*.5+k)*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:NOISE+'varying vec2 q;uniform float t,k;void main(){float r=.35+.65*ns(vec2(q.x*7.+sin(t*.3+k)*1.5,k+t*.15)),a=smoothstep(0.,.10,q.y)*pow(1.-q.y,1.6)*r;gl_FragColor=vec4(mix(vec3(.20,1.,.50),vec3(.80,.25,.95),smoothstep(.15,.85,q.y)),a*.50);}'}));
 return{o,u};
}

// ---- metsähenkien lehto
function ancient(s,p,r,H,seed,talk){ // vanha puu: juuret, kasvot, kierteinen runko
 const [x,y,z]=p,k=s.p,q=seeded(seed),bark=(u,v)=>{const a=floor(u*20)*7%5;return blend([0x43304f,0x5c4166,0x4d3759,0x674a70,0x50395c][a],0x2f7a6a,max(0,.75-v*5)+.12*(floor(v*22)*3%4===0))};
 const skin=(u,v,out=0)=>{const a=u*TAU+v*1.1,f=out+r*(1+1.5*pow(1-v,7))*(1+.10*sin(a*5+v*9))*(1-.45*v);return[x+cos(a)*f+.5*r*sin(v*5+seed),y-.4+H*v,z+sin(a)*f+.4*r*cos(v*4+seed)]};k.sheet(20,16,skin,bark);
 for(let i=0;i<2;i++){const P=[];for(let j=0;j<=6;j++)P.push(skin(.5*i+j*.13+seed*.17,.03+j*.10,.02));s.u.tube(i?0x5affc0:0xc88aff,P,.05,.025,4,16)}
 for(let i=0;i<5;i++){const a=i/5*TAU+q(),l=r*(2.4+q());k.tube(0x4a3558,[[x+cos(a)*r*1.1,y+.7*r,z+sin(a)*r*1.1],[x+cos(a)*l*.75,y+.35*r,z+sin(a)*l*.75],[x+cos(a+.3)*l*1.15,y-.3,z+sin(a+.3)*l*1.15]],r*.34,r*.10,5,5)}
 const top=H*.72,c=[0x1fae8a,0x7a4fd8,0x2a8fd0,0xd24fa8][seed%4];
 for(let i=0;i<5;i++){const yy=y+top+i*r*1.35,R=r*(4.4-i*.72);s.u.sheet(16,3,(u,v)=>{const a=u*TAU,w=R*(1-v*.9)*(1+.16*sin(a*8));return[x+cos(a+i*.4)*w,yy+v*r*1.5-(1-v)*r*.5*(1+.35*sin(a*8)),z+sin(a+i*.4)*w]},(u,v)=>v<.34?blend(c,0xc8ff8a,.45):blend(c,0x0c1430,.35+.13*i-.1*v))}
 return{x,y,z,r};
}
function eyesOn(s,x,y,z,ry,r,blinkAt,col=0xffd75a){ // silmäpari, joka räpyttää
 const e=s.move(x,y,z,k=>{for(const a of[-1,1]){k.g.put(geo.ball(1),col,a*r*1.35,0,0,[r,r*.8,r*.5]);k.g.put(geo.ball(1),0x1a1026,a*r*1.35,0,r*.42,[r*.36,r*.62,r*.2])}});e.rotation.y=ry;
 s.tick(t=>{e.scale.y=max(.06,1-pow(max(0,sin(t*.8+blinkAt)),90))});return e;
}
export function mushroom(s,x,y,z,h,cap,seed,on=s.u){
 s.p.tube(0xe8dcc4,[[x,y-.2,z],[x+h*.08*sin(seed),y+h*.5,z],[x,y+h,z]],h*.12,h*.09,7,5);
 on.sheet(16,5,(u,v)=>{const a=u*TAU,w=h*.52*cos(v*PI/2)*(1+.05*sin(a*5+seed));return[x+cos(a)*w,y+h*.86+h*.46*sin(v*PI/2),z+sin(a)*w]},(u,v)=>v<.2?blend(cap,0x2a1440,.35):cap);
 const r=seeded(seed+3);for(let i=0;i<7;i++){const a=r()*TAU,v=.25+.6*r(),w=h*.53*cos(v*PI/2);s.g.put(geo.ball(1),0xfff6d8,x+cos(a)*w,y+h*.87+h*.46*sin(v*PI/2),z+sin(a)*w,[h*.05,h*.03,h*.05])}
}
function fern(s,x,y,z,h,c,a){s.u.tube(c,[[x,y-.1,z],[x+cos(a)*h*.15,y+h*.6,z+sin(a)*h*.15],[x+cos(a)*h*.45,y+h*.95,z+sin(a)*h*.45],[x+cos(a)*h*.72,y+h*.78,z+sin(a)*h*.72],[x+cos(a)*h*.62,y+h*.58,z+sin(a)*h*.62],[x+cos(a)*h*.48,y+h*.68,z+sin(a)*h*.48]],h*.045,h*.018,5,14)}
function ghost(s,p,seed,col=0xdffff0){ // menninkäinen, joka kurkkii
 const [x,y,z]=p,g=s.move(x,y,z,k=>{k.g.sheet(12,7,(u,v)=>{const a=u*TAU,w=.34*(v<.55?1-.12*sin(v*8):cos((v-.55)/.45*PI/2))*(v<.08?1+.12*sin(a*6):1);return[cos(a)*w,1.05*v,sin(a)*w*.8]},(u,v)=>blend(0x4fd8a8,col,min(1,v*1.4)));for(const a of[-1,1]){k.g.put(geo.ball(1),0x14202a,a*.12,.76,.24,[.05,.085,.04]);k.g.beam(col,[a*.12,.98,0],[a*.26,1.28,0],.04,.2,5)}k.g.put(geo.ball(1),0x14202a,0,.62,.27,[.05,.03,.03])});
 g.rotation.y=PI+(x>pathX(z)?.5:-.5);s.tick(t=>{const q=sin(t*.7+seed*2.1);g.position.y=y-1.1+1.1*T.MathUtils.smoothstep(q,-.35,.25)+.08*abs(sin(t*3+seed));g.rotation.z=.14*sin(t*1.7+seed)});
}
function woods(s,dense){
 const r=seeded(41),k='metsa',S0=-34,S1=PART+14;
 for(const d of[-1,1])s.p.sheet(dense?120:70,dense?26:18,(u,v)=>{const a=lerp(S0-14,S1,u),o=d*lerp(2.6,46,v*v);return at(a,o,rise(k,a,o)-(v?0:.12))},(u,v,x,y,z)=>{const n=(y*1.1+.25*sin(x*.6+z*.3)+40)%1;return n<.09?0x7fd070:n<.17?0x2f8f72:blend(0x1b4547,0x2f6a4a,v<.12?1:n)});
 let n=0;for(let a=S0+4;a<S1;a+=dense?5.6:8){for(const d of[-1,1]){const big=r(),o=d*(big<.42?7+3.4*r():11+9*r()),p=at(a+3*r(),o,0),R=big<.42?.85+.5*r():.5+.4*r();p[1]+=rise(k,a,o)-.3;const t=ancient(s,p,R,10+7*r(),n++);
   if(big<.42||r()<.35){const ry=PI-d*.55,f=[t.x+sin(ry)*R*1.02,t.y+2.5+R,t.z+cos(ry)*R*1.02];eyesOn(s,...f,ry,.24*R/.9,n*1.7);s.p.put(geo.ring(.32,10,PI),0x1a1026,f[0]+sin(ry)*.05,f[1]-.62*R,f[2]+cos(ry)*.05,[.32*R,.24*R,.3*R],0,ry,PI)}}}
 for(let i=0;i<(dense?58:34);i++){const a=lerp(S0,S1,r()),o=(r()<.5?-1:1)*(3.5+7*r()*r()),p=at(a,o,rise(k,a,o)-.05);if(r()<.55)mushroom(s,...p,.5+1.5*r()*r(),RAIN[floor(r()*7)],i);else fern(s,...p,.8+1.1*r(),blend(0x4fdf8a,0x8a62f0,r()),r()*TAU)}
 for(const [a,o] of[[-9,4.6],[4,-4.4],[15,4.4],[31,-4.6],[44,5],[55,-4.8],[72,-4.4],[79,4.8],[84,-5]])ghost(s,at(a,o,rise(k,a,o)),a);
 // Juuriportti polun yli ja siitä riippuvat himmelit
 for(const a of[-6,38,80]){for(const d of[-1,1]){const A=at(a,d*4.4,-.4),B=at(a,d*4.1,3.4),C=at(a,d*2.2,5.7),D=at(a,-d*.8,6.2);s.p.tube(0x553c66,[A,B,C,D],.42,.10,7,14);for(let i=0;i<3;i++){const q=at(a,d*(1+i*1.1),5.4-.5*i-r());s.u.put(geo.ball(0),RAIN[(i*2+a)%7],...q,[.17,.26,.17]);s.p.beam(0xd8c890,q,[q[0],q[1]+1.1,q[2]],.012,1,4)}}}
}
// ---- kosminen sauna
function cabin(s,x,y,z,ry,h){
 const put=(c,a,b,d,w,e,f)=>{const ca=cos(ry),sa=sin(ry);s.p.box(c,x+a*ca+d*sa,y+b,z-a*sa+d*ca,w,e,f,0,ry)};const log=[0x9a5a34,0xb4703e];
 for(let i=0;i<7;i++){for(const d of[-1,1])put(log[i&1],0,.18+i*.34,d*1.45,3.5,.32,.3);for(const d of[-1,1])put(log[i+1&1],d*1.6,.18+i*.34,0,.3,.32,3.2)}
 for(const d of[-1,1])for(let i=0;i<4;i++){const ca=cos(ry),sa=sin(ry),e=d*(.35+i*.42),yy=3.62-i*.30;s.p.box(i&1?0x3f8f5a:0x5fb06a,x+e*ca,y+yy,z-e*sa,.56,.14,3.9,0,ry,-d*.62)}
 const w=(a,b,d,W,H,c)=>{const ca=cos(ry),sa=sin(ry);s.g.box(c,x+a*ca+d*sa,y+b,z-a*sa+d*ca,W,H,.06,0,ry)};w(-.8,1.45,1.62,.8,.7,0xffc85a);w(.75,1.0,1.62,.85,1.7,0xff8a3a);put(0x6a3a24,-.8,1.45,1.66,.07,.7,.05);put(0x6a3a24,-.8,1.45,1.66,.8,.07,.05);put(0x8a8494,.8,3.7,-.6,.5,1.3,.5);
 s.p.put(geo.ball(1),0x3a2a4a,x,y-1.2,z,[2.6,1.7,2.4]);s.u.put(geo.dome(12),0x4fae6a,x,y-.35,z,[2.9,.5,2.7]);return[x+.8*cos(ry)-.6*sin(ry),y+4.5,z-.8*sin(ry)-.6*cos(ry)];
}
function stonePlanet(s,x,y,z,R,seed,ring){
 const m=s.move(x,y,z,k=>{const hot=(a,b,c)=>sin(a*7/R+seed)+sin(b*8/R+seed*2)+sin(c*7.5/R)>1.05;k.p.put(geo.ball(3),(a,b,c)=>hot(a,b,c)?0xff7a2a:blend(0x4a4258,0x7a6a80,.5+.5*sin(a*5+b*3)),0,0,0,R);k.g.put(geo.ball(2),0xff9a3a,0,0,0,R*.965);if(ring)for(let i=0;i<3;i++)k.u.sheet(40,1,(u,v)=>{const a=u*TAU,w=R*(1.45+i*.2+v*.14);return[cos(a)*w,.0,sin(a)*w]},RAIN[(seed+i)%7])});
 m.rotation.set(.5,0,.3);s.tick(t=>{m.rotation.y=t*.10*(seed&1?1:-1)});
}
function whisk(s,x,y,z,h,seed){ // vihtapuu: koivunoksat nippuna
 const r=seeded(seed);s.p.beam(0xf0ead8,[x,y-1.5,z],[x,y+h*.5,z],h*.055,.9,8);for(let i=0;i<4;i++)s.p.put(geo.ring(.18,12),0xd8a04a,x,y+h*(.40+.025*i),z,[h*.058,h*.058,h*.05],PI/2);
 for(let i=0;i<34;i++){const a=r()*TAU,e=.15+1.1*r(),l=h*(.35+.35*r()),c=[x,y+h*.5+l*cos(e)*.8,z],w=l*sin(e);s.u.put(geo.ball(1),blend(0x3fa85a,0xb8e86a,r()),x+cos(a)*w,c[1],z+sin(a)*w,[h*.10,h*.13,h*.045],e*.6,a,.4*r())}
}
function bucket(s,x,y,z,R,seed){const m=s.move(x,y,z,k=>{for(let i=0;i<14;i++){const a=i/14*TAU;k.p.box(i&1?0xd89a5a:0xc07f42,cos(a)*R,0,sin(a)*R,R*.46,R*1.5,R*.1,0,-a+PI/2)}for(const q of[-.5,.45])k.p.put(geo.ring(.04,20),0xffc04a,0,q*R,0,R*1.06,PI/2);k.g.put(geo.disc(20),0x6adfff,0,R*.55,0,R*.97,-PI/2);k.p.tube(0x7a4a2c,[[-R,R*.7,0],[-R*.7,R*1.5,0],[0,R*1.8,0],[R*.7,R*1.5,0],[R,R*.7,0]],R*.05,R*.05,6,12)});
 s.tick(t=>{m.rotation.set(.25*sin(t*.5+seed),t*.12,.3+.18*sin(t*.6+seed));m.position.y=y+.35*sin(t*.7+seed)})}
function towel(s,path,seed){ // pyyhe lentää kuin rausku
 const seg=[];const m=s.move(0,0,0,k=>{for(let i=0;i<7;i++)seg.push(k.move(0,0,0,q=>{const c=RAIN[seed%7];q.c.box(i%3===1?0xfff4e0:c,0,0,0,1.5-.05*abs(i-3),.035,.37);if(i===6)for(const a of[-1,1])q.g.put(geo.ball(1),0x1a1026,a*.3,.05,.05,.055);if(!i)q.c.box(0xfff4e0,0,0,-.26,1.3,.02,.14)}))});
 s.tick(t=>{const q=(t*.045+seed*.37)%1,p=path(q);m.position.set(...p);const n=path(min(1,q+.01));m.rotation.y=Math.atan2(n[0]-p[0],n[2]-p[2]);seg.forEach((o,i)=>{const w=t*2.4-i*.55;o.position.set(0,.22*sin(w),(i-3)*.35);o.rotation.x=-.45*cos(w)})});
}
function bath(s,dense){
 const r=seeded(17),S0=PART-32,S1=PART*2+12,chimneys=[];
 for(let a=S0;a<S1;a+=2.4)for(const d of[-1,1]){const p=at(a,d*2.75,0);s.p.beam(0x7a4630,[p[0],p[1]+.02,p[2]],[p[0],p[1]-6,p[2]],.09,1,6);if(floor(a/2.4)%2===0){s.p.beam(0x9a5a36,p,[p[0],p[1]+.95,p[2]],.055,1,6);s.g.put(geo.ball(1),0xffb84a,p[0],p[1]+1.05,p[2],.10)}}
 for(let a=S0;a<S1;a+=2)for(const d of[-1,1])s.p.beam(0x8a5030,at(a,d*2.72,-.06),at(a+2,d*2.72,-.06),.10,1,5);
 for(const [a,o,h,q] of[[74,-9,1,.8],[88,10,2.4,-.8],[101,8.5,.2,-.7],[114,-9,1.8,.8],[130,10.5,3,-.8],[143,-9.5,-.4,.7],[159,9,1.6,-.75],[172,-11,2.6,.8],[122,20,6,-.9],[151,-21,7,.9]]){const p=at(a,o,h);chimneys.push(cabin(s,...p,PI+q,1))}
 for(const [a,o,h,R] of[[92,15,8,2.2],[107,-15,7,2.6],[123,14,8.5,1.8],[137,-14,4.5,1.7],[153,17,9,3.4],[169,13,4,1.4],[182,-20,11,4.4],[80,-17,9,3]])stonePlanet(s,...at(a,o,h),R,floor(a),R>2.2);
 for(let i=0;i<(dense?13:8);i++){const a=lerp(S0+5,S1-4,(i+.5)/(dense?13:8)),d=i&1?1:-1,p=at(a,d*(5.6+4*r()),-3.2+1.5*r());whisk(s,...p,5.5+2.5*r(),i+3)}
 for(const [a,o,h,R] of[[84,-5.4,2.8,.6],[104,5.4,2.8,.6],[119,-5.6,3.4,.75],[140,5.6,3.6,.7],[162,-5.4,2.6,.6]])bucket(s,...at(a,o,h),R,a);
 for(let i=0;i<5;i++){const d=i&1?1:-1,a=88+i*15;towel(s,q=>at(a+q*34-6,d*(4.4+3*sin(q*5+i)),3.6+1.4*sin(q*7+i)+i*.35),i)}
 // Jättikauha heittää löylyä
 const lad=s.move(...at(127,-7.5,3),k=>{k.p.tube(0xb87a42,[[0,0,0],[2.2,.5,0],[4.4,1.6,0]],.13,.09,7,9);k.p.put(geo.dome(12),0xd8a05a,-.7,0,0,[.8,-.7,.8]);k.g.put(geo.disc(16),0x7ae4ff,-.7,-.02,0,.7,-PI/2)});s.tick(t=>{lad.rotation.z=.35+.45*sin(t*.9)});
 return chimneys;
}
// ---- revontulten taivas
function crystal(s,x,y,z,h,c,seed){const r=seeded(seed);for(let i=0;i<5;i++){const a=r()*TAU,l=h*(i?.35+.45*r():1),e=i?.25+.4*r():.05;s.u.beam(blend(c,0xffffff,.25*r()),[x,y-.2,z],[x+cos(a)*l*sin(e),y+l*cos(e),z+sin(a)*l*sin(e)],h*.13*(i?.7:1),.9,6);const t=[x+cos(a)*l*sin(e),y+l*cos(e),z+sin(a)*l*sin(e)];s.u.beam(0xf4ffff,t,[t[0]+cos(a)*l*.2*sin(e),t[1]+l*.22,t[2]+sin(a)*l*.2*sin(e)],h*.117*(i?.7:1),.02,6)}}
function snowTree(s,x,y,z,h,seed){ // tykkypuu, joka muistuttaa hahmoa
 const r=seeded(seed),lean=(r()-.5)*.3;for(let i=0;i<6;i++){const v=i/5,w=h*(.24-.17*v)*(1+.25*r());s.p.put(geo.ball(2),(a,b,c)=>b<y+h*v*.86+.1?0x9ab8e8:0xf2f8ff,x+lean*h*v*v+(r()-.5)*.2,y+h*.10+h*v*.82,z+(r()-.5)*.2,[w,w*.95,w],0,r()*3)}
}
function starDeer(s,p,size){ // tähtihirvi: tähdet ja viivat
 const P=[[0,0],[.5,.05],[1.2,.05],[1.45,-.1],[1.6,.55],[1.95,.75],[1.75,.95],[1.5,1.5],[1.95,1.6],[.05,-1],[.35,-.95],[1.2,-1],[1.5,-.9],[1.2,1.25],[2.2,1.2]],L=[[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[6,4],[6,7],[7,8],[7,13],[8,14],[0,9],[1,10],[2,11],[3,12]];
 const m=s.move(...p,k=>{for(const [a,b] of P)k.g.put(geo.ball(0),0xfff6c8,a*size,b*size,0,.055*size);for(const [a,b] of L)k.g.beam(0x6fc8ff,[P[a][0]*size,P[a][1]*size,0],[P[b][0]*size,P[b][1]*size,0],.010*size,1,4)});m.rotation.y=p[0]<0?.35:-.35;s.tick(t=>{m.position.y=p[1]+.5*sin(t*.35+p[2])});
}
function north(s,dense){
 const r=seeded(77),k='revontuli',S0=PART*2-34,S1=PART*3+34;
 for(const d of[-1,1])s.p.sheet(dense?120:70,dense?24:16,(u,v)=>{const a=lerp(S0,S1,u),o=d*lerp(2.6,52,v*v);return at(a,o,rise(k,a,o)-(v?0:.12))},(u,v,x,y,z)=>{const n=(y*.9+.4*sin(x*.4+z*.23)+40)%1;return n<.06?0x7adfe0:n<.11?0x8a94ee:blend(0xa8c4f0,0xf2f8ff,n)});
 for(let i=0;i<(dense?44:26);i++){const a=lerp(S0+3,S1,r()),d=r()<.5?-1:1,o=d*(5.4+17*r()),p=at(a,o,rise(k,a,o)-.2);snowTree(s,...p,2.4+3.4*r(),i)}
 for(let i=0;i<(dense?30:18);i++){const a=lerp(S0+3,S1,r()),d=r()<.5?-1:1,o=d*(3.8+5*r()),p=at(a,o,rise(k,a,o));crystal(s,...p,.7+1.9*r()*r(),[0x5adfff,0x8a8aff,0x6affc0,0xd88aff][i&3],i)}
 for(const [a,o] of[[164,-8],[188,7.5],[218,-8],[244,8.5]]){const p=at(a,o,rise(k,a,o)),[x,y,z]=p;s.p.sheet(12,1,(u,v)=>{const e=u*TAU;return[x+cos(e)*1.7*(1-v*.93),y-.2+3.1*v,z+sin(e)*1.7*(1-v*.93)]},u=>floor(u*12)&1?0xd8b88a:0xb88a5a);for(let i=0;i<5;i++){const e=i/5*TAU;s.p.beam(0x5a3a2a,[x+cos(e)*.12,y+2.7,z+sin(e)*.12],[x-cos(e)*.35,y+3.7,z-sin(e)*.35],.035,.7,5)}const q=PI-(o>0?.7:-.7);s.g.put(geo.cyl(.05,3),0xffb04a,x+sin(q)*1.28,y+.85,z+cos(q)*1.28,[.55,1.8,.12],-.44,q)}
 for(const p of[[-16,13,220],[15,15,240],[-8,20,268],[20,12,200]])starDeer(s,p,3.4);
 // Otava
 const O=[[0,0],[2,.5],[3.6,.2],[5.2,-.4],[5.6,-2],[8,-2.2],[8.2,-.1]];const c=at(262,-9,26);O.forEach(([a,b],i)=>{s.g.put(geo.ball(1),0xffffff,c[0]+a*2.2,c[1]+b*2.2,c[2],.26);const n=O[i+1]||O[3];s.g.beam(0x7ad8ff,[c[0]+a*2.2,c[1]+b*2.2,c[2]],[c[0]+n[0]*2.2,c[1]+n[1]*2.2,c[2]],.04,1,4)});
}
export function buildWorld(kind,dense){let extra;const m=sculpt(s=>{extra=kind==='metsa'?woods(s,dense):kind==='sauna'?bath(s,dense):north(s,dense)});m.extra=extra||[];m.kind=kind;return m}
// Portti maailmojen välissä: sarvikehä ja pyörivä kalvo
export function gate(s,a,b){
 const u={t:{value:0},a:{value:new T.Color(a)},b:{value:new T.Color(b)},k:{value:1}},m=sculpt(k=>{
  for(let i=0;i<28;i++){const q=i/28*TAU,q2=(i+1)/28*TAU,R=4.1;k.u.beam(RAIN[i%7],[cos(q)*R,sin(q)*R,0],[cos(q2)*R,sin(q2)*R,0],.22,1,7);if(i%2===0&&sin(q)>-.5){const w=.9+.5*(i%4?1:0);k.p.tube(0xe8dcc0,[[cos(q)*R,sin(q)*R,0],[cos(q+.06)*(R+w*.6),sin(q+.06)*(R+w*.6),0],[cos(q-.04)*(R+w*1.3),sin(q-.04)*(R+w*1.3),.1]],.12,.03,5,6)}}});
 const disc=new T.Mesh(new T.CircleGeometry(4.05,48),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 q;void main(){q=position.xy/4.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+'varying vec2 q;uniform float t,k;uniform vec3 a,b;void main(){float r=length(q),h=atan(q.y,q.x),s=.5+.5*sin(h*3.+r*9.-t*1.6),m=.5+.5*sin(h*12.-r*14.+t);vec3 c=mix(a,b,s)+hue(r-t*.08)*.25*m;gl_FragColor=vec4(c,(.80-.35*r)*k);}'}));
 const o=new T.Group();o.add(m.root,disc);o.position.set(pathX(s),pathY(s)+3.0,s);o.rotation.y=heading(s);return{o,u,s};
}
export const lights={ // horisontti, taivaan ja maan valo, päävalo, hohto
 metsa:{hor:0x12403f,sky:0xa8ffe0,ground:0x3a2a6a,hemi:1.5,sun:0xe8ffc0,power:1.6,glow:0x8affc0,fog:[13,60]},
 sauna:{hor:0x6e2350,sky:0xffc8e0,ground:0xa03a4a,hemi:1.55,sun:0xffd0a0,power:1.8,glow:0xffa04a,fog:[17,70]},
 revontuli:{hor:0x1d3a6a,sky:0xa8d8ff,ground:0x3a4a9a,hemi:.95,sun:0xb8f0ff,power:.95,glow:0x4ad0b0,fog:[17,74]}};
export {rise,shared};
