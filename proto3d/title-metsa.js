// Päävalikon maisema: tähtitaivas ja revontulet, järvi, maa valoineen, kuuset, hehkuvat sienet ja kaiutinpinot (malli: alkuperäinen logokuva).
import * as T from './lib/three.module.js';
import {geo,seeded} from './astra-kit.js';
import {blend} from './puppet.js';
import {RAIN} from './trip-worlds.js';
const {sin,cos,abs,min,max,PI,floor,round,hypot}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k;
export const LAMPS=12,FEET=8;

// ---- varjostimet. Värit ovat näyttöväreinä. q = suunta kuvassa: x sivulle, y ylös, horisontti kohdassa -.052.
const BASE=`float h1(float x){return fract(sin(x*91.7+.3)*4373.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const SKY=BASE+`uniform float t;uniform vec3 moon;uniform vec4 sign;
vec3 aurora(vec2 q){vec3 c=vec3(0.);for(int i=0;i<4;i++){float k=float(i),x=q.x*(1.+.12*k)+k*2.7,
  b=.10+.105*k+.062*sin(x*2.3+t*.13+k*1.9)+.030*sin(x*5.7-t*.21+k*3.)+.10*q.x*(1.5-k),H=.085+.12*n1(x*1.9+t*.05+k*9.),y=(q.y-b)/H,
  ray=.30+.70*n1(x*30.+sin(t*.2+k)*2.5+y*.6),on=smoothstep(.16,.62,n1(x*1.25-t*.025+k*5.3+1.6));
  c+=mix(vec3(.22,1.,.52),vec3(.70,.22,1.),smoothstep(.05,1.25,y))*(smoothstep(-.10,.06,y)*exp(-max(y,0.)*1.45)*ray+.45*exp(-abs(y)*9.))*on*(1.12-.12*k);}return c;}
float pine(float x,float y,float w,float H,float s){float i=floor(x/w),h=H*(.45+.70*h1(i+s)),v=y/h;if(v>1.)return 0.;float r=.60*(1.-v)*(.50+.50*(1.-fract(v*6.)))+.02;return smoothstep(r+.06,r-.04,abs(fract(x/w)-.5));}
float row(vec2 q,float w,float H,float s){float y=q.y+.052,k=H*(.45+1.1*smoothstep(.05,.75,abs(q.x)));return max(step(y,k*.22),max(pine(q.x+s,y,w,k,s),pine(q.x+s+w*.5,y,w*.9,k*.85,s+7.)));}
vec3 heaven(vec2 q,float far){float y=q.y+.052;vec3 c=mix(vec3(.13,.24,.50),vec3(.030,.036,.150),smoothstep(-.02,.46,y));
 c+=vec3(.26,.05,.34)*exp(-max(y,0.)*5.)*smoothstep(-.2,.9,q.x)+vec3(.0,.18,.20)*exp(-max(y,0.)*6.)*smoothstep(.2,-.9,q.x);
 if(far<.5){vec2 g=q*42.,i=floor(g);float r=h2(i);vec2 f=fract(g)-.5-.55*(vec2(h2(i+3.),h2(i+9.))-.5);c+=step(.86,r)*smoothstep(.11,.0,length(f))*(.35+.65*h2(i+5.))*(.75+.25*sin(t*1.3+r*90.));
  g=q*6.5+.37;i=floor(g);r=h2(i+31.);f=abs(fract(g)-.5-.5*(vec2(h2(i+13.),h2(i+19.))-.5));c+=step(.74,r)*vec3(.85,.95,1.)*(.0016/(f.x*f.y*18.+.0016))*smoothstep(.22,.0,f.x+f.y)*(.55+.45*sin(t*.9+r*60.));}
 vec2 z=(q-sign.xy)/sign.zw;c+=aurora(q)*(1.-.72*smoothstep(1.5,.55,dot(z,z)));float m=length(q-moon.xy);c+=vec3(.42,.40,.30)*exp(-m*m/(moon.z*moon.z)*.35)*.55;
 vec3 haze=vec3(.12,.25,.46);c=mix(c,mix(haze,vec3(.10,.20,.40),.5),row(q,.030,.075,3.));c=mix(c,vec3(.055,.115,.26),row(q,.046,.115,17.));c=mix(c,vec3(.025,.055,.15),row(q,.072,.165,41.));return c;}
`;
const FAR='varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
export function heavens(){
 const u={t:{value:0},moon:{value:new T.Vector3(-.6,.4,.1)},sign:{value:new T.Vector4(0,9,1,1)}};
 const o=new T.Mesh(new T.SphereGeometry(90,40,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:SKY+'varying vec3 d;void main(){gl_FragColor=vec4(d.z>-.05?vec3(.03,.04,.12):heaven(d.xy/-d.z,0.),1.);}'}));o.renderOrder=-5;
 const w=new T.Mesh(new T.PlaneGeometry(130,34).rotateX(-PI/2),new T.ShaderMaterial({uniforms:u,vertexShader:FAR,fragmentShader:SKY+`varying vec3 p;
  void main(){vec3 d=p-cameraPosition;vec2 q=d.xy/-d.z;float dist=-d.z,r=(n2(vec2(p.x*.55+t*.10,p.z*1.9-t*.35))-.5)+.5*(n2(vec2(p.x*1.7-t*.2,p.z*5.+t*.6))-.5),k=.055*min(1.,16./dist);
  vec2 m=vec2(q.x+r*k*.35,-q.y-.104+r*k);vec3 c=heaven(m,1.)*vec3(.72,.80,.86)+vec3(.0,.02,.05);c+=vec3(.55,.75,.95)*smoothstep(.40,.62,r)*.22;gl_FragColor=vec4(c,1.);}`}));w.position.set(0,-.34,-24);
 return{sky:o,water:w,u};
}
// Maa: ruoho, polku, lamppujen valoläikät, tanssijoiden varjot ja rihmasto, joka sykkii tahdissa
export const lift=(x,z)=>.16*sin(x*.7+z*.5)+.10*sin(x*1.7)+.035*x*x*.12*min(1,abs(x)/9);
export function meadow(high){
 const u={t:{value:0},beat:{value:0},L:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,0,1,0))},C:{value:Array.from({length:LAMPS},()=>new T.Color(0))},S:{value:Array.from({length:FEET},()=>new T.Vector3(0,99,1))}};
 const nu=high?90:56,nv=high?46:30,g=new T.PlaneGeometry(64,19,nu,nv).rotateX(-PI/2),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i)+1.5,v=(11-z)/19;a.setXYZ(i,x,lift(x,z)-(v>.9?.5*(v-.9)*10:0),z)}g.computeVertexNormals();
 return{u,o:new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:BASE+`varying vec3 p,n;uniform float t,beat;uniform vec4 L[${LAMPS}];uniform vec3 C[${LAMPS}],S[${FEET}];
  void main(){vec2 q=p.xz;float a=n2(q*.55+3.),b=n2(q*2.3),f=n2(vec2(q.x*22.,q.y*7.)),g2=n2(q*31.);
   vec3 c=mix(vec3(.035,.125,.135),vec3(.075,.255,.190),smoothstep(.25,.80,a*.6+b*.4));c*=.72+.62*f*(.6+.4*g2);c+=vec3(.05,.13,.05)*smoothstep(.72,.95,f)*smoothstep(.45,.75,b);
   float wind=q.x-1.2*sin(q.y*.35),e=abs(wind)+.35*(b-.5)+.12*(g2-.5),wide=.95+.05*(q.y+9.),path=smoothstep(wide+.10,wide-.16,e)*step(q.y,10.);
   vec2 s=q*vec2(3.4,4.6),i=floor(s);float best=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=i+vec2(x,y);best=min(best,length(s-o-.5-.7*(vec2(h2(o),h2(o+7.))-.5)));}
   vec3 stone=mix(vec3(.30,.27,.38),vec3(.17,.14,.22),smoothstep(.12,.52,best))*(.85+.3*h2(i));stone=mix(stone,vec3(.235,.205,.30),smoothstep(5.,-3.,q.y));c=mix(c,stone,path);
   c*=.70+.5*n.y*n.y+.35*dot(n,vec3(-.5,.5,.4));
   vec3 l=vec3(.0);float glow=0.;for(int k=0;k<${LAMPS};k++){vec2 d=q-L[k].xy;float w=L[k].w*exp(-dot(d,d)/(L[k].z*L[k].z));l+=C[k]*w;glow+=w;}
   float vein=smoothstep(.055,.0,abs(n2(q*1.25+n2(q*3.)*.55)-.5))*(1.-path);c+=vein*l*(.10+.42*beat)*(.5+.5*sin(length(q)*2.-t*2.));
   c=c*(1.+2.3*l)+l*.02;float sh=0.;for(int k=0;k<${FEET};k++){vec2 d=(q-S[k].xy)*vec2(1.,1.7);sh=max(sh,exp(-dot(d,d)/(S[k].z*S[k].z)));}c*=1.-.62*sh;
   c=mix(c,vec3(.075,.16,.32),smoothstep(-1.,-9.,p.z)*.55);gl_FragColor=vec4(c,1.);}`}))};
}
// Kuusi: roikkuvat sahalaitaiset oksakerrokset, revontulten vihreä valo kärjissä
export function spruce(s,x,y,z,h,seed,high,glow){const r=seeded(seed),t=r()*TAU,N=high?9:6,n=high?18:12;s.p.beam(0x2c2034,[x,y-.3,z],[x,y+h*.4,z],h*.030,.8,6);
 for(let i=0;i<N;i++){const v=i/N,w=h*(.225-.185*v)*(.92+.16*r()),yy=y+h*(.10+.82*v),o=t+i*1.3;
  s.p.sheet(n,2,(u,q)=>{const j=round(u*n)%n,a=j/n*TAU+o,tip=j&1?.68:1,k=w*(1-q)*tip*(1+.10*sin(j*2.4+seed));return[x+cos(a)*k,yy-h*.050*(1-q)*(j&1?.25:1)+h*.165*q,z+sin(a)*k]},
   (u,q)=>{const a=u*TAU+o,lit=.5+.5*cos(a-2.3);return q<.5?blend(0x17454f,0x47a27c,.18+.62*lit+.20*((floor(u*n)*7+i*3)%5)/5):blend(0x0e2c3c,0x1f6058,lit)});
  if(glow&&i%3===1)for(let j=0;j<3;j++){const a=o+j*TAU/3;s.g.put(geo.ball(0),RAIN[(i+j+seed)%7],x+cos(a)*w*.93,yy-h*.055,z+sin(a)*w*.93,.05)}}}
// Iso hehkuva sieni yhtenä sorvattuna pintana: jalka, heltat ja lakki. Kuvio maalataan varjostimessa.
const RIB=[[.16,-.12,0],[.115,.08,0],[.085,.28,0],[.078,.46,0],[.09,.58,0],[.12,.655,0],[.13,.66,1],[.24,.645,1],[.36,.615,1],[.485,.575,1],[.495,.575,2],[.525,.60,2],[.52,.65,2],[.48,.74,2],[.40,.83,2],[.29,.905,2],[.15,.955,2],[.001,.97,2]];
const HUES=[[0x35128f,0xa24dff,0xf6c4ff,0x59e6ff],[0x1d2a9c,0x6b7dff,0xd8d0ff,0x4ff0e0],[0x6a168c,0xf25ad2,0xffd0f0,0x9adcff]];
export function toadstools(high){
 const t={value:0},beat={value:0},mats=HUES.map(h=>{const c=h.map(x=>({value:new T.Color().setHex(x,T.LinearSRGBColorSpace)}));return new T.ShaderMaterial({uniforms:{t,beat,dark:c[0],mid:c[1],top:c[2],edge:c[3]},side:T.DoubleSide,
  vertexShader:'attribute vec3 pic;varying vec3 k,n,e;void main(){k=pic;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:BASE+`varying vec3 k,n,e;uniform float t,beat;uniform vec3 dark,mid,top,edge;
  void main(){vec3 N=normalize(n);if(dot(N,e)<0.)N=-N;float a=k.x*6.2832,l=dot(N,normalize(vec3(-.35,.80,.50))),f=pow(1.-max(0.,dot(N,e)),3.),puls=.5+.5*sin(t*1.7+k.y*4.);vec3 c;
   if(k.z<.5){float s=n1(k.x*34.)*.5+.5*n1(k.x*17.+k.y*5.);c=mix(mix(dark,edge,.45),mix(top,edge,.35),s*.6+.4*smoothstep(-.4,.7,l));c*=.55+.75*smoothstep(.05,.62,k.y);}
   else if(k.z<1.5){float g=.5+.5*sin(a*46.);c=mix(dark*.8,mix(edge,top,.35),g*(.35+.65*smoothstep(.60,.10,k.y)));c*=.95+.35*puls+.5*beat;}
   else{float s=n1(k.x*40.+k.y*2.)*.6+.4*n1(k.x*90.);l+=.16*(s-.5);l=floor(l*7.+.5)/7.;c=mix(dark,mid,smoothstep(-.25,.52,l));c=mix(c,top,smoothstep(.62,1.02,l));
    vec2 q=vec2(k.x*13.,k.y*4.6),i=floor(q);float r=h2(i+3.),d=length((fract(q)-.5-.35*(vec2(r,h2(i+8.))-.5))*vec2(mix(.4,1.,1.-k.y*.6),1.));c=mix(c,mix(top,vec3(1.),.35),step(.42,r)*smoothstep(.27,.21,d)*step(k.y,.86));
    c=mix(c,edge,smoothstep(.14,.0,k.y)*.85);}
   c+=edge*f*(.45+.3*beat);c*=1.+.16*beat;gl_FragColor=vec4(c,1.);}`})});
 function one(h,lean,seed){const n=high?30:18,m=RIB.length,pos=[],pic=[],idx=[],cap=RIB.findIndex(p=>p[2]===2);
  for(let i=0;i<=n;i++){const a=i/n*TAU;RIB.forEach(([r,y,kind],j)=>{const w=r*(kind===2?1+.035*sin(a*3+seed):1+.10*sin(a*2+seed+y*6)),v=max(0,min(1,(y-.42)/.24)),th=-lean*.75*v*v*(3-2*v);let X=cos(a)*w,Z=sin(a)*w,Y=y-.60;[X,Y]=[X*cos(th)-Y*sin(th),X*sin(th)+Y*cos(th)];
    pos.push((X+lean*.42*max(0,y)**2)*h,(Y+.60)*h,Z*h);pic.push(i/n,kind===0?y:kind===1?(r-.13)/.355:(j-cap)/(m-1-cap),kind)});}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){if(RIB[j][2]!==RIB[j+1][2])continue;const a=i*m+j,b=a+m;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('pic',new T.Float32BufferAttribute(pic,3));g.setIndex(idx);g.computeVertexNormals();
  // Sauma pois: ensimmäisen ja viimeisen kierroksen normaalit samoiksi
  const N=g.attributes.normal;for(let j=0;j<m;j++){const x=N.getX(j)+N.getX(n*m+j),y=N.getY(j)+N.getY(n*m+j),z=N.getZ(j)+N.getZ(n*m+j),l=hypot(x,y,z)||1;N.setXYZ(j,x/l,y/l,z/l);N.setXYZ(n*m+j,x/l,y/l,z/l)}
  const o=new T.Mesh(g,mats[seed%3]);o.rotation.y=seed*1.7*0;return o}
 return{one,t,beat,hue:i=>HUES[i%3]};
}
// Kaiutinpino: iso ja pieni kaiutin, kasettiradio, vahvistin taajuusnäyttöineen ja johdot. d = kummalla puolella valikkoa.
export function gear(s,d,high){
 const k=s.p,body=0x2a2742,rim=0x4a4670,cone=(x,y,z,r,c)=>{const draw=(q,x,y,z)=>{q.p.put(geo.cyl(.5,18),0x57507e,x,y,z,[r,r*.30,r],PI/2);q.p.put(geo.ball(1),0x9a90c4,x,y,z+.03,[r*.36,r*.36,r*.22]);q.g.put(geo.ring(.075,20),c,x,y,z+.03,r*1.06)};if(!high)return draw(s,x,y,z);const m=s.move(x,y,z,q=>draw(q,0,0,0));s.tick((t,e)=>m.scale.setScalar(1+.11*e.beat))};
 const box=(x,y,z,w,h,e)=>{k.box(body,x,y+h/2,z,w,h,e);for(const a of[-1,1]){k.box(rim,x+a*(w/2-.02),y+h/2,z+e/2,.05,h,.03);k.box(rim,x,y+h/2+a*(h/2-.02),z+e/2,w,.05,.03)}};
 box(0,0,-.1,.92,1.62,.66);cone(0,.50,.25,.31,d<0?0x4fe0ff:0xff5fb0);cone(0,1.10,.25,.21,d<0?0x4fe0ff:0xff5fb0);k.put(geo.ball(1),0x14101f,0,1.44,.24,[.07,.07,.03]);
 box(d*.86,0,.05,.58,.98,.50);cone(d*.86,.32,.32,.19,0xb06cff);cone(d*.86,.70,.32,.125,0xb06cff);
 box(-d*.92,0,-.05,.84,.42,.56);box(-d*.92,.42,-.05,.76,.40,.50);for(let i=0;i<4;i++)s.g.put(geo.ball(1),RAIN[(i*2+3)%7],-d*.92-.27+i*.18,.21,.25,[.045,.045,.03]);
 // Kasettiradio
 const x=-d*.55,z=.78;k.box(0x7a7698,x,.29,z,1.06,.50,.26);k.box(0x3a3658,x,.29,z+.12,.98,.42,.04);k.tube(0x9a96b8,[[x-.42,.52,z],[x-.36,.72,z],[x+.36,.72,z],[x+.42,.52,z]],.028,.028,6,12);cone(x-.31,.27,z+.15,.14,0x7dff6a);cone(x+.31,.27,z+.15,.14,0x7dff6a);k.box(0x14101f,x,.24,z+.15,.27,.17,.02);for(const a of[-1,1])s.g.put(geo.ring(.2,10),0xffd86a,x+a*.06,.24,z+.165,.035);s.g.box(0xff5fb0,x,.42,z+.15,.27,.045,.02);
 // Johdot ja aaltoviiva
 const wire=(...p)=>k.tube(0x15121f,p,.026,.026,5,18);wire([d*.86,.12,.30],[d*1.2,.03,.75],[d*.7,.03,1.15],[d*.1,.03,.95],[x+d*.4,.05,z+.2]);wire([-d*.92,.10,.24],[-d*1.35,.03,.7],[-d*1.7,.03,1.2],[-d*2.1,.03,.8]);wire([0,.1,.24],[-d*.1,.03,.7],[d*.35,.03,.62],[d*.3,.03,.3]);
 const w=[];for(let i=0;i<=22;i++){const u=i/22;w.push([-d*(.85-1.7*u)-d*.05,.10+.20*sin(u*PI*9)*sin(u*PI)**2,1.36])}s.g.tube(d<0?0x4fe0ff:0xff5fb0,w,.016,.016,4,66);
}
export function meter(t,beat){return new T.Mesh(new T.PlaneGeometry(.60,.27),new T.ShaderMaterial({uniforms:{t,beat},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:BASE+'varying vec2 q;uniform float t,beat;void main(){float i=floor(q.x*12.),h=(.25+.65*n1(i*3.7+t*5.))*(.55+.45*beat),r=floor(q.y*8.)/8.;vec2 f=fract(q*vec2(12.,8.));float on=step(r,h)*step(.16,f.x)*step(.22,f.y);gl_FragColor=vec4(mix(vec3(.04,.05,.09),mix(vec3(.30,1.,.50),vec3(1.,.35,.75),smoothstep(.35,.85,r)),on),1.);}'}))}
// Virtaava väripyörre logon alla
export function swirl(t,beat,w=9.4,h=1.5){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:{t,beat},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:BASE+`varying vec2 q;uniform float t,beat;void main(){float x=q.x,m=.10+.52*cos(x*3.4)*-1.*(1.-.35*x*x)+.10*sin(x*5.-t*.5),fade=pow(max(0.,1.-abs(x)),.55),wide=.10+.24*fade;vec3 c=vec3(0.);
  for(int i=0;i<7;i++){float k=float(i)/6.-.5,y=m+k*wide*(1.+.5*sin(x*4.+t*.6+k*9.));float g=.016/(abs(q.y-y)+.016);c+=mix(vec3(.20,.42,1.),vec3(.80,.20,1.),clamp(k+.5+.25*sin(x*3.+t*.4),0.,1.))*g*(.5+.5*n1(x*9.-t*1.8+k*20.));}
  vec2 s=vec2(x*26.-t*.6,q.y*5.),j=floor(s);float r=h2(j);c+=step(.80,r)*smoothstep(.16,.0,length((fract(s)-.5-.4*(vec2(h2(j+2.),r)-.5))*vec2(1.,1.)))*vec3(.6,.85,1.)*(.5+.5*sin(t*3.+r*60.))*smoothstep(.55,.1,abs(q.y-m));
  c+=vec3(.45,.55,1.)*exp(-dot(vec2(x*7.,(q.y-m)*4.),vec2(x*7.,(q.y-m)*4.)))*(.35+.6*beat);gl_FragColor=vec4(c*fade*smoothstep(1.,.75,abs(q.y))*(.75+.35*beat),1.);}`}));o.renderOrder=-1;return o}
