// Kylän sää: sade, lumi, sumu, pilvien varjot, revontulet, myrskyn lehdet ja salama. Peli päättää sään (woWeather), tämä vain näyttää sen.
// Kamera katsoo ylhäältä, joten taivasta ei näy: ilma piirretään kuvan päälle ja valo muuttuu maassa.
import * as T from './lib/three.module.js';
const {min,max,sin,exp,PI}=Math,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp;

// Mitä mikin sää tekee. Arvot liukuvat, joten viikon vaihtuminen ei välähdä.
export const KINDS=['rain','snow','fog','cloud','aurora','storm'];
// Pilvisyys selkeällä viikolla vaihtelee viikon mukaan: osa viikoista on täysin pilvettömiä.
const mild=week=>{const q=Math.abs(Math.sin((week|0)*12.9898+4.1)*43758.5453)%1;return q<.35?0:.35+.65*(q-.35)/.65};
export function wanted(env){
 const w=env.weather,storm=env.storm?1:0;
 return{rain:w==='rain'?storm?1:.72:0,snow:w==='snow'?1:0,fog:w==='fog'?1:0,cloud:w==='clear'?mild(env.week):0,aurora:env.aurora?env.fireworks?.length?.22:1:0,storm};
}
// Salaman kirkkaus: yksi kirkas isku ja himmeä jälkivalo, ei räpsyntää.
export const flash=q=>q==null||q<0||q>.6?0:q<.05?q/.05:q<.16?1-.65*(q-.05)/.11:q<.22?.35+.25*(q-.16)/.06:.60*(1-(q-.22)/.38);

const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .58*n2(p)+.28*n2(p*2.1+7.3)+.14*n2(p*4.3+1.7);}`;
// Maahan osuvat pisarat ja lätäköt: maan (land.js) ja veden (water.js) varjostimet käyttävät samaa rengasta.
export const RINGS=`float rh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float rings(vec2 p,float t,float size){vec2 q=p/size,i=floor(q);float k=t*1.5+rh(i)*7.,a=fract(k);vec2 o=.5+.34*(vec2(rh(i+floor(k)),rh(i+floor(k)+5.))-.5);float d=length(q-i-o);return (1.-smoothstep(.03,.075,abs(d-.40*a)))*(1.-a)*step(.35,rh(i+floor(k)+9.));}\n`;

// Koko kuvan ilma yhdellä piirrolla. Väri on valmiiksi kerrottu peitolla: peitto 0 = pelkkä lisätty valo.
function air(){
 const u={t:{value:0},day:{value:1},fog:{value:0},cloud:{value:0},aurora:{value:0},wet:{value:0},bolt:{value:new T.Vector4(0,0,0,0)},tone:{value:new T.Color()},at:{value:new T.Vector2()},gx:{value:new T.Vector2()},gy:{value:new T.Vector2()},ratio:{value:1}};
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  vertexShader:'varying vec2 s;void main(){s=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:NOISE+`varying vec2 s;uniform float t,day,fog,cloud,aurora,wet,ratio;uniform vec4 bolt;uniform vec3 tone;uniform vec2 at,gx,gy;
  float zig(float y,float k){float a=0.;for(int i=0;i<4;i++){float f=pow(2.,float(i)),q=y*3.*f,j=floor(q);a+=(mix(h2(vec2(j,k)),h2(vec2(j+1.,k)),fract(q))-.5)/f;}return a;}
  void main(){vec2 p=at+gx*s.x+gy*s.y;vec4 c=vec4(0.);
   float calm=smoothstep(.10,.75,length(s*vec2(ratio,1.)-vec2(0.,-.04)));
   if(cloud>.01){float k=smoothstep(.46,.72,fbm(p*.050+vec2(t*.016,-t*.009)))*cloud*day;c=vec4(vec3(.05,.09,.20),1.)*k*.30;}
   if(fog>.01){float bank=smoothstep(.30,.78,fbm(p*vec2(.085,.085)+vec2(t*.028,-t*.018))),low=smoothstep(.35,.75,n2(p*.33+vec2(-t*.05,t*.03)));
    float a=fog*clamp(.10+.50*bank+.12*low*bank+.26*smoothstep(-.1,1.,s.y),0.,.80)*(.40+.60*calm);c=vec4(tone,1.)*a+c*(1.-a);}
   if(wet>.01){float a=wet*(.05+.10*smoothstep(.2,1.,s.y));c=vec4(tone,1.)*a+c*(1.-a);}
   if(aurora>.01){vec2 q=vec2(s.x*ratio+(p.x-p.y)*.004,s.y);vec3 l=vec3(0.);
    for(int i=0;i<3;i++){float k=float(i),x=q.x*(1.1+.2*k)+k*3.7,b=.34+.20*k+.10*sin(x*1.7+t*.16+k*2.)+.05*sin(x*4.3-t*.23+k),H=.30+.22*n2(vec2(x*1.4+t*.06,k)),y=(q.y-b)/H,
      ray=.35+.65*n2(vec2(x*16.+sin(t*.25+k)*2.,k*5.+t*.12)),on=smoothstep(.22,.62,n2(vec2(x*.9-t*.035,k*7.+2.)));
     l+=mix(vec3(.16,.95,.50),vec3(.62,.22,.95),smoothstep(.1,1.1,y))*(smoothstep(-.30,.12,y)*exp(-max(y,0.)*1.6)*ray+.30*exp(-abs(y)*8.))*on*(.62-.12*k);}
    float sheen=smoothstep(.40,.80,fbm(p*.075+vec2(t*.05,t*.03)));l=l*(.35+.65*calm)+mix(vec3(.06,.34,.20),vec3(.20,.09,.34),n2(p*.045-t*.03))*sheen*.42;
    c.rgb+=l*aurora;}
   if(bolt.w>.001){vec2 q=vec2(s.x*ratio,s.y);float e=bolt.w,down=step(bolt.y,q.y),v=(q.y-bolt.y)/max(.05,1.-bolt.y),x=bolt.x*ratio+zig(q.y,bolt.z)*.26*smoothstep(0.,.25,v);
    float d=abs(q.x-x),x2=x+(bolt.y+.55*(1.-bolt.y)-q.y)*.75+zig(q.y+3.,bolt.z+4.)*.10,on2=down*step(q.y,bolt.y+.55*(1.-bolt.y))*step(bolt.y+.22*(1.-bolt.y),q.y);
    float fade=smoothstep(-.02,.10,v),line=(.0060/(d+.0060)+.12*exp(-d*9.))*down*fade+.55*(.0035/(abs(q.x-x2)+.0035))*on2*fade;
    c.rgb+=e*(vec3(.80,.88,1.)*line*1.15+vec3(.30,.36,.52)*(.30+.55*exp(-1.6*length(q-vec2(x,bolt.y)))));}
   gl_FragColor=c;}`}));
 o.frustumCulled=false;o.renderOrder=900;return{o,u};
}
// Hiukkaset ruudun tasossa. Paikka kiertyy kuvan yli ja siirtyy kävelyn mukana, joten sade putoaa kylään eikä seuraa kameraa.
const FALL={
 rain:{size:'vec2 v=normalize(vec2(-wind*.55-.10,-1.));vec2 w=vec2(v.y,-v.x);float len=mix(.45,1.05,z)*(1.+.35*wind);vec2 o=v*corner.y*len+w*corner.x*px*mix(.9,1.7,z);vec2 move=v*mix(9.,15.,z);',
  look:'float a=smoothstep(0.,.55,q.y)*smoothstep(1.,.86,q.y)*(1.-abs(q.x));gl_FragColor=vec4(tone,a*power*mix(.20,.46,z));'},
 snow:{size:'float r=mix(.045,.115,z*z);vec2 o=corner*max(r,px*1.1);vec2 move=vec2(-.25-wind*2.6,-mix(.75,1.55,z));',sway:'p.x+=sin(t*(.6+.7*seed.x)+seed.y*40.)*.32;',
  look:'float a=smoothstep(1.,.45,length(q));gl_FragColor=vec4(tone,a*power*mix(.55,.95,z));'},
 leaf:{size:'float r=mix(.07,.13,z),a=t*(3.+5.*seed.x)+seed.y*30.;vec2 e=corner*vec2(r,r*.62*sin(t*(4.+3.*seed.y)+seed.x*20.));vec2 o=vec2(e.x*cos(a)-e.y*sin(a),e.x*sin(a)+e.y*cos(a));vec2 move=vec2(-7.-5.*seed.x,-1.6-1.5*seed.y);',sway:'p.y+=sin(t*(1.5+seed.x)+seed.y*30.)*.7;',
  look:'if(abs(q.x)*.9+q.y*q.y>1.)discard;vec3 k=seed3<.4?vec3(.86,.44,.12):seed3<.75?vec3(.93,.70,.20):vec3(.62,.24,.12);gl_FragColor=vec4(k*tone,power);'}
};
function fall(kind,n){
 const pos=[],seed=[],idx=[];for(let i=0;i<n;i++){const a=Math.random(),b=Math.random(),c=Math.random();for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(x,y,0);seed.push(a,b,c)}const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3)}
 const g=new T.BufferGeometry(),{size,sway='',look}=FALL[kind];g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,3));g.setIndex(idx);
 const u={t:{value:0},wind:{value:0},px:{value:.02},power:{value:0},tone:{value:new T.Color()},half:{value:new T.Vector2(1,1)},off:{value:new T.Vector2()}};
 const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  // Suuri alue jaetaan ruutuihin: laatikko on aina hieman kuvaa suurempi. Nopeus kerrotaan ajalla, joten puuska ei saa muuttaa nopeutta (hiutaleet hyppäisivät).
  vertexShader:`attribute vec3 seed;uniform float t,wind,px;uniform vec2 half_,off;varying vec2 q;varying float z,seed3;void main(){vec2 corner=position.xy;z=seed.z;seed3=fract(seed.x*7.3+seed.y*3.1);q=${kind==='rain'?'vec2(corner.x,corner.y*.5+.5)':'corner'};${size}
   vec2 box=half_*2.+vec2(3.);vec2 p=(fract(seed.xy+(move*t-off)/box)-.5)*box;${sway}p+=o;gl_Position=vec4(p/half_,0.,1.);}`,
  fragmentShader:`uniform vec3 tone;uniform float power;varying vec2 q;varying float z,seed3;void main(){${look}}`}));
 u.half_=u.half;delete u.half;o.frustumCulled=false;o.renderOrder=901;o.visible=false;o.name=kind;return{o,u,n};
}
export function weather(scene,camera){
 const now=Object.fromEntries(KINDS.map(k=>[k,0])),sky=air(),falls={},group=new T.Group();group.name='sää';group.add(sky.o);scene.add(group);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),tone=new T.Color(),grey=new T.Color(),NIGHT=new T.Color(0x36486e),DAY=new T.Color(0xc9d6da),SNOW=new T.Color(0xdfe8f2),MURK=new T.Color(0x7386b4);
 let first=true,quality,strike=-1,seed=0,side=1;
 // Maan piste ruudun kohdassa (x,y)
 const land=(v,x,y)=>{v.set(x,y,-1).unproject(camera);b.setFromMatrixColumn(camera.matrixWorld,2);return v.addScaledVector(b,-v.y/b.y)};
 const get=(kind,n)=>{if(!falls[kind]){falls[kind]=fall(kind,n);group.add(falls[kind].o)}return falls[kind]};
 function update(env,t,dt,{high=true,height=600,day=1}={}){
  const want=wanted(env),k=first?1:1-exp(-dt*.9);first=false;for(const n of KINDS){now[n]+=(want[n]-now[n])*k;if(Math.abs(now[n]-want[n])<.004)now[n]=want[n]}
  if(quality!==high){quality=high;for(const n in falls){const f=falls[n];group.remove(f.o);f.o.geometry.dispose();f.o.material.dispose();delete falls[n]}}
  const calm=env.reduceFx?.45:1,gust=.75+.25*sin(t*.31)+.16*sin(t*.83+1),shower=.80+.20*sin(t*.047+env.week),rain=now.rain*shower,wind=(.10+.90*now.storm)*gust;
  // Kuvan mitat metreinä ja paikka ruudun akseleilla
  const hw=(camera.right-camera.left)/2/camera.zoom,hh=(camera.top-camera.bottom)/2/camera.zoom;
  right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);const ox=camera.position.dot(right),oy=camera.position.dot(up);
  tone.copy(NIGHT).lerp(MURK,now.fog).lerp(DAY,day);
  const drop=(kind,n,power,color)=>{if(power<.01){if(falls[kind])falls[kind].o.visible=false;return}const f=get(kind,n),q=f.u;f.o.visible=true;q.t.value=t%3600;q.wind.value=kind==='rain'?.10+.55*want.storm:.08;q.px.value=2*hh/height;q.power.value=min(1,power);q.tone.value.copy(color);q.half_.value.set(hw,hh);q.off.value.set(ox,oy);
   f.o.geometry.setDrawRange(0,6*Math.round(f.n*clamp(power,.25,1)*calm))};
  drop('rain',high?1300:560,rain,grey.setHex(0xdcecff).multiplyScalar(.50+.50*day));
  drop('snow',high?950:430,now.snow,grey.setHex(0xffffff).multiplyScalar(.62+.38*day));
  drop('leaf',high?70:34,now.storm,grey.setHex(0xffffff).multiplyScalar(.42+.58*day));
  // Salama: paikka arvotaan iskun alussa, aina kuvan yläosaan pois pelaajan päältä
  const q=env.lightning,f=flash(q);if(q!=null&&q>=0&&(strike<0||q<strike)){side=-side;seed=(t*13.7)%50;sky.u.bolt.value.set(side*(.16+.44*(seed%1)),.10+.26*((seed*3.1)%1),seed,0)}strike=q==null?-1:q;sky.u.bolt.value.w=f*(q>.24?.35:1);
  const s=sky.u;s.t.value=t;s.day.value=day;s.fog.value=now.fog+.20*now.snow;s.cloud.value=now.cloud;s.aurora.value=now.aurora*(env.reduceFx?.6:1);s.wet.value=rain;s.tone.value.copy(tone);s.tone.value.lerp(SNOW,.6*day*max(now.snow,env.season==='winter'?now.fog:0));s.ratio.value=hw/hh;
  land(a,0,0);s.at.value.set(a.x,a.z);land(c,1,0);s.gx.value.set(c.x-a.x,c.z-a.z);land(c,0,1);s.gy.value.set(c.x-a.x,c.z-a.z);
  sky.o.visible=now.cloud*day>.01||s.fog.value>.01||now.aurora>.01||rain>.01||f>.001;
  // Valon ja maan muutokset kutsujalle
  return{rain,wet:now.rain,snow:now.snow,fog:now.fog,aurora:now.aurora,storm:now.storm,wind,flash:f,grey:max(now.rain*(.75+.25*now.storm),.85*now.fog,.34*now.snow),t};
 }
 return{update,now,group};
}
// Valo: harmaa taivas himmentää auringon ja varjot, revontulet värjäävät yön, salama valaisee hetkeksi kaiken.
const DULL=new T.Color(0x9fb0b8),DARK=new T.Color(0x1d2a42),PALE=new T.Color(0x465880),GREEN=new T.Color(0x6affb0),VIOLET=new T.Color(0xb68cff),BOLT=new T.Color(0xdfe9ff),mix=new T.Color();
export function tint(m,{fog,background,sun,sky},day){
 if(m.grey>0){mix.copy(DARK).lerp(PALE,m.fog).lerp(DULL,day);fog.color.lerp(mix,.62*m.grey);background.copy(fog.color);sun.intensity*=1-.68*m.grey*(1-.55*m.fog*(1-day));sky.intensity*=1-.16*m.grey*(1-m.fog);sun.color.lerp(mix.setHex(0xdbe6ee),.6*m.grey*day);sky.color.lerp(mix.setHex(0xcfdde6),.45*m.grey*day)}
 if(m.aurora>0){const k=m.aurora*(1-day),q=.5+.5*sin(m.t*.21);sky.color.lerp(mix.copy(GREEN).lerp(VIOLET,.55*q*q),.50*k);sky.intensity*=1+.45*k}
 if(m.flash>0){sky.color.lerp(BOLT,.7*m.flash);sky.intensity+=1.5*m.flash;sun.intensity+=1.1*m.flash;fog.color.lerp(BOLT,.30*m.flash);background.copy(fog.color)}
}
// Sumu lyhentää näkyvyyttä kuvan yläreunaa kohti, pelaajan ympärillä näkee aina.
export function haze(m,fog){const k=max(m.fog,.35*m.rain,.45*m.snow);if(k<=0)return;const span=fog.far-fog.near;fog.near-=span*.24*k;fog.far-=span*.36*k}
