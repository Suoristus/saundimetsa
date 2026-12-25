// Metsän pikkutavarat: kerättävät, sienet, marjat, kukat, kivet, hyönteiset ja muutama kätketty hassutus.
// Kaikki on koodista muovailtua. Kasvusto täytetään pelaajan ympärille ruuduittain, aina samoihin paikkoihin.
import * as T from './lib/three.module.js';
import {clay,geo,shared,seeded} from './astra-kit.js';

const {sin,cos,PI,abs,min,max,floor,hypot}=Math,TAU=PI*2,G=2.39996;
const tone=(c,k)=>new T.Color(c).multiplyScalar(k).getHex(),lerp=(a,b,k)=>a+(b-a)*k;
export const hash=(x,y,n=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(n+1|0,1442695041);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

// Tuuli heiluttaa latvaa, juuri pysyy maassa. UV-pinta hehkuu yöllä. Ei kurkistusaukkoa: kasvit ovat matalia.
function breezy(uv,wind=1){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  s.uniforms.time=shared.time;s.uniforms.uvGlow=shared.uv;
  s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
    vec2 root=instanceMatrix[3].xz;
   #else
    vec2 root=modelMatrix[3].xz;
   #endif
   float bend=${wind.toFixed(2)}*.13*transformed.y*transformed.y*(sin(time*1.7+root.x*.7+root.y*.4)+.4*sin(time*4.1+root.x*2.3));
   transformed.x+=bend;transformed.z+=bend*.6;`);
  if(uv)s.fragmentShader='uniform float uvGlow;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*uvGlow;');
 };
 m.customProgramCacheKey=()=>'pikku'+uv+wind;return m;
}
export const paint={p:breezy(0),u:breezy(1),s:breezy(0,0),g:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})};

// ---- muodot
const blade=(k,c,x,z,a,h,w,out,y=0)=>k.sheet(1,3,(u,v)=>[x+cos(a)*out*v*v+(u-.5)*w*(1-v*.92)*-sin(a),y+h*(v-.18*v*v),z+sin(a)*out*v*v+(u-.5)*w*(1-v*.92)*cos(a)],(u,v)=>typeof c==='function'?c(v):v>.6?tone(c,1.18):c);
const petal=(k,c,x,y,z,a,l,w,up,from=.02)=>k.sheet(1,2,(u,v)=>{const r=from+l*v,q=(u-.5)*w*sin(PI*(.12+.80*v));return[x+cos(a)*r-sin(a)*q,y+up*v*(1.4-.4*v),z+sin(a)*r+cos(a)*q]},c);
const bloom=(k,c,mid,x,y,z,n,l,w,up=.03)=>{for(let i=0;i<n;i++)petal(k,c,x,y,z,i*TAU/n,l,w,up);k.put(geo.ball(0),mid,x,y+.018,z,[l*.36,l*.26,l*.36])};
function shroom(k,u,x,z,h,r,{cap,dots=0,stem=0xfff3df,gill=0xf3dcc0,dome=.72,lean=0,skirt=0}){
 const tx=x+lean*h,y=h;k.beam(stem,[x,0,z],[tx,y+.02,z],r*.34,.72,7);
 if(skirt)k.put(geo.cyl(.45,8),0xfffaf0,lerp(x,tx,.68),y*.68,z,[r*.44,r*.18,r*.44]);
 k.sheet(9,3,(a,v)=>{const q=v*PI/2,b=a*TAU;return[tx+r*sin(q)*cos(b),y+r*dome*cos(q)-(v>.99?r*.10:0),z+r*sin(q)*sin(b)]},typeof cap==='function'?cap:(a,v)=>v<.4?tone(cap,1.12):cap);
 k.put(geo.disc(9),gill,tx,y-r*.05,z,r*.95,PI/2);
 for(let i=0;i<dots;i++){const b=i*G,q=PI/2*(.15+.72*Math.sqrt((i+.3)/dots));u.put(geo.ball(0),0xfff8ea,tx+r*sin(q)*cos(b)*1.01,y+r*dome*cos(q)*1.02,z+r*sin(q)*sin(b)*1.01,[r*.15,r*.10,r*.15])}
}
const berryBush=(k,u,n,leaf,berry,{h=.34,r=.30,size=.052,cluster=1,seed=3}={})=>{const q=seeded(seed);
 for(let i=0;i<n;i++){const a=i*G,d=r*Math.sqrt((i+.5)/n),y=h*(1-.45*(d/r)**2)*(.8+.3*q()),x=d*cos(a),z=d*sin(a);k.beam(0x6a4a30,[x*.3,0,z*.3],[x,y,z],.011,.6,3);
  for(let j=0;j<4;j++)petal(k,tone(leaf,.8+.4*q()),x,y-.03*j,z,a+j*1.7,.13,.10,.05);
  if(berry&&i%2===0)for(let j=0;j<cluster;j++)u.put(geo.ball(size>.047?1:0),berry,x+.05*cos(a+j*2)*(j?1:.5),y+.02-.045*j,z+.05*sin(a+j*2)*(j?1:.5),size)}
};
const cone=(k,x,y,z,s,rz=0,c=0x8a5a34)=>k.inside(x,y,z,rz*2,()=>{for(let i=0;i<6;i++){const v=i/5,r=s*.42*sin(PI*(.22+.70*v));k.put(geo.cyl(.45,7),i%2?c:tone(c,.78),(v-.5)*s*1.5,s*.42,0,[r,s*.34,r],0,0,-PI/2+.0001)}});
const stone=(k,x,z,r,moss,seed=1)=>{const q=seeded(seed),b=k.size;k.put(geo.ball(1),(X,Y,Z)=>moss&&Y>r*.52?tone(0x7fae44,.85+.3*abs(sin(X*31+Z*17))):tone(0x9a9aa0,.80+.3*abs(sin(X*13+Y*9+Z*7))),x,r*.36,z,[r*(1+.3*q()),r*.62,r*(.8+.3*q())],0,q()*6);return b};
const snowy=(k,x,z,r,h)=>k.put(geo.dome(12),0xe4edf6,x,-.01,z,[r,h,r*.86]);

// Laji: s = seisova pinta (ei heilu), p = heiluva, u = UV. solid = heittää varjon.
export const kinds={
 karpassieni({s,u}){shroom(s,u,0,0,.34,.24,{cap:0xe8321f,dots:9,skirt:1});shroom(s,u,.30,.12,.20,.15,{cap:0xf04a28,dots:6,lean:.2});shroom(s,u,-.17,.24,.12,.09,{cap:0xe8321f,dots:4,dome:1})},
 tatti({s,u}){shroom(s,u,0,0,.24,.23,{cap:0xa8622c,stem:0xf0dfc0,gill:0xe8d8a0,dome:.62});shroom(s,u,-.27,.10,.15,.14,{cap:0xc07a3a,stem:0xf0dfc0,gill:0xe8d8a0,dome:.75})},
 kantarelli({s}){for(const [x,z,h,r] of[[0,0,.23,.17],[.22,.10,.17,.12],[-.17,.16,.19,.13],[.05,-.21,.14,.10]])s.sheet(9,3,(a,v)=>{const b=a*TAU,q=r*(.22+.78*v*v)*(1+.10*sin(b*4+x*9)*v);return[x+q*cos(b),h*(v-.12*max(0,v-.6)),z+q*sin(b)]},(a,v)=>v>.6?0xffc02e:0xf5a21c),s.put(geo.disc(9),0xf0a020,x,h*.86,z,r*.72,-PI/2)},
 taikahattu({s,u}){for(let i=0;i<6;i++){const a=i*G,d=.07+.05*i;shroom(s,u,d*cos(a),d*sin(a),.20+.05*(i%3),.065,{cap:0xb07ae0,stem:0xe8e0f8,dome:1.5,lean:.12*cos(i)});u.put(geo.ball(0),0x7dffe0,d*cos(a)+.12*cos(i)*(.20+.05*(i%3)),.31+.05*(i%3),d*sin(a),.022)}},
 mustikka({p,s}){berryBush(p,s,17,0x4f9238,0x3a4a9e,{size:.045})},
 puolukka({p,s}){berryBush(p,s,15,0x2f6e34,0xe0252e,{h:.25,cluster:3,size:.036,seed:8})},
 lakka({p,s}){for(let i=0;i<4;i++){const a=i*G,x=.2*cos(a)*(i?1:0),z=.2*sin(a)*(i?1:0),h=.24+.05*(i%2);p.beam(0x9a6a3a,[x,0,z],[x,h,z],.010,.7,4);for(let j=0;j<5;j++)petal(p,0x6fa040,x,h*.5,z,j*TAU/5+i,.15,.14,.02);for(let j=0;j<6;j++)s.put(geo.ball(0),j%2?0xffa62e:0xffc04a,x+.034*cos(j*G),h+.02+.02*(j%3),z+.034*sin(j*G),.034)}},
 saniainen({p}){for(let i=0;i<8;i++){const a=i*TAU/8+.2*(i%2),l=.52+.12*(i%3);p.sheet(2,7,(u,v)=>{const w=(u-.5)*.26*sin(PI*(.10+.85*v))*(1-.35*(floor(v*7)%2)),r=l*v;return[cos(a)*r-sin(a)*w,.42*sin(v*2.0)*(.8+.1*(i%3))+.02-abs(u-.5)*.04,sin(a)*r+cos(a)*w]},(u,v)=>floor(v*7)%2?0x5fa83c:0x7cc24c)}},
 valkovuokko({p}){for(let i=0;i<6;i++){const a=i*G,d=.10+.06*i,x=d*cos(a),z=d*sin(a),h=.17+.05*(i%2);p.beam(0x6a9a4a,[x,0,z],[x,h,z],.009,.8,3);for(let j=0;j<3;j++)petal(p,0x4f8f3e,x,h*.55,z,j*TAU/3+i,.12,.09,.01);bloom(p,0xffffff,0xffe15a,x,h,z,6,.085,.062)}},
 voikukka({p}){for(let j=0;j<7;j++)blade(p,0x5a9a38,0,0,j*TAU/7,.10,.10,.26);for(let i=0;i<4;i++){const a=i*G,x=.13*cos(a),z=.13*sin(a),h=.17+.06*(i%3);p.beam(0x9ac06a,[x*.3,0,z*.3],[x,h,z],.011,1,4);if(i===3)p.put(geo.ball(1),0xf4f4f0,x,h+.05,z,.068);else{p.put(geo.cyl(1,9),0xffcf1f,x,h+.015,z,[.075,.035,.075]);p.put(geo.ball(0),0xffe34a,x,h+.035,z,[.05,.022,.05])}}},
 leskenlehti({p}){for(let i=0;i<5;i++){const a=i*G,d=.05+.05*i,x=d*cos(a),z=d*sin(a),h=.10+.03*(i%3);p.beam(0xb08a6a,[x,0,z],[x,h,z],.013,.9,4);bloom(p,0xffd41f,0xf0a81a,x,h,z,9,.066,.030,.01)}},
 paivankakkara({p}){for(let i=0;i<6;i++){const a=i*G,d=.07+.05*i,x=d*cos(a),z=d*sin(a),h=.30+.10*(i%3);p.beam(0x5f9a3e,[x*.5,0,z*.5],[x,h,z],.010,.8,3);bloom(p,0xffffff,0xffc21f,x,h,z,10,.095,.036,.01);blade(p,0x5f9a3e,x*.5,z*.5,a,.16,.05,.08)}},
 kissankello({p,u}){for(let i=0;i<7;i++){const a=i*G,d=.08+.04*i,x=d*cos(a),z=d*sin(a),h=.28+.09*(i%3);p.beam(0x6a9a4a,[x*.4,0,z*.4],[x,h,z],.007,.8,3);u.put(geo.cyl(.35,6),0x7a7af0,x+.03,h-.04,z,[.050,.075,.050]);blade(p,0x6fa84a,x*.4,z*.4,a+1,.15,.03,.06)}},
 lupiini({p,u}){for(let i=0;i<4;i++){const a=i*G,d=.05+.07*i,x=d*cos(a),z=d*sin(a),h=.62+.12*(i%3),c=[0x9a5ae8,0xf07ac0,0x6a6af0,0xb070f0][i];p.beam(0x5f9a3e,[x*.5,0,z*.5],[x,h,z],.014,.7,4);for(let j=0;j<14;j++){const v=j/13,b=j*G;u.put(geo.ball(0),v>.75?tone(c,1.25):c,x+.055*(1-v*.7)*cos(b),h*(.48+.55*v),z+.055*(1-v*.7)*sin(b),.036*(1-v*.45))}for(let j=0;j<6;j++)petal(p,0x5f9a3e,x*.6,h*.26,z*.6,j*TAU/6+i,.14,.05,.05)}},
 apila({p,u}){for(let i=0;i<9;i++){const a=i*G,d=.06+.035*i,x=d*cos(a),z=d*sin(a);for(let j=0;j<3;j++)petal(p,0x58a040,x,.09,z,j*TAU/3+i,.07,.08,.01,0);if(i%2)u.put(geo.ball(1),0xf08ac8,x,.17,z,.05),p.beam(0x6a9a4a,[x,0,z],[x,.15,z],.008,1,3)}},
 heina({p}){for(let i=0;i<13;i++){const a=i*G,h=.36+.16*(i%4)/3;blade(p,i%3?0x86b040:0xa8c054,.05*cos(a),.05*sin(a),a,h,.045,.16)}for(let i=0;i<4;i++){const a=i*1.7+.4,x=.10*cos(a),z=.10*sin(a);p.beam(0xb0a860,[0,0,0],[x,.58,z],.007,.7,3);p.put(geo.ball(0),0xc8b070,x*1.1,.62,z*1.1,[.022,.075,.022])}},
 kuloheina({p}){for(let i=0;i<14;i++){const a=i*G;blade(p,i%3?0xd8b860:0xb88a40,.05*cos(a),.05*sin(a),a,.36+.05*(i%4),.04,.20)}},
 osmankaami({p}){for(let i=0;i<6;i++){const a=i*G,x=.05*i*cos(a),z=.05*i*sin(a);blade(p,0x5f9440,x,z,a,.95+.1*(i%3),.06,.20);if(i%2){p.beam(0x7a9a50,[x,0,z],[x+.03,1.0,z],.012,.8,4);p.beam(0x6a3e22,[x+.03,.82,z],[x+.032,1.05,z],.036,.9,7);p.beam(0xb09a60,[x+.032,1.05,z],[x+.034,1.15,z],.006,.5,3)}}},
 kurjenmiekka({p,u}){for(let i=0;i<7;i++){const a=i*G;blade(p,0x5a9a4a,.06*cos(a),.06*sin(a),a,.58,.065,.10)}for(let i=0;i<3;i++){const a=i*2.1,x=.10*cos(a),z=.10*sin(a),h=.58+.07*i;p.beam(0x5a9a4a,[x*.4,0,z*.4],[x,h,z],.013,.8,4);for(let j=0;j<3;j++){petal(u,0xffd52e,x,h,z,j*TAU/3+i,.15,.12,-.05);petal(u,0xffe67a,x,h,z,j*TAU/3+i+1,.07,.06,.10)}}},
 rentukka({p}){for(let i=0;i<8;i++){const a=i*G,d=.06+.03*i;p.put(geo.disc(7),i%2?0x3f8f3a:0x56a848,d*cos(a),.09+.02*(i%3),d*sin(a),.085,-PI/2+.2)}for(let i=0;i<6;i++){const a=i*G+1,d=.05+.04*i;bloom(p,0xffd21f,0xffb01a,d*cos(a),.17+.02*(i%2),d*sin(a),5,.066,.066,.02)}},
 lehdet({s}){const q=seeded(5);for(let i=0;i<20;i++){const a=i*G,d=.42*Math.sqrt(i/20),x=d*cos(a),z=d*sin(a),b=q()*TAU,c=[0xf0a020,0xe8602a,0xd8402a,0xf5c838,0xb8702e][i%5],l=.075+.03*q(),t=.05*q();s.sheet(1,2,(u,v)=>{const w=(u-.5)*l*1.3*sin(PI*(.1+.82*v)),r=l*2*(v-.5);return[x+cos(b)*r-sin(b)*w,.018+.10*(1-d/.45)*(i%3)/2+t*(u-.5)+.02*sin(v*PI),z+sin(b)*r+cos(b)*w]},c)}},
 kavyt({s}){cone(s,0,0,0,.17,.3);cone(s,.22,0,.14,.14,1.7);cone(s,-.10,0,.22,.12,2.8)},
 kivet({s}){stone(s,0,0,.24,1,2);stone(s,.28,.12,.13,0,5);stone(s,-.11,.25,.10,0,7)},
 hanki({s}){snowy(s,0,0,.62,.085);snowy(s,.46,.18,.36,.06)},
 huurre({p,s}){for(let i=0;i<9;i++){const a=i*G;blade(p,v=>v>.45?0xf2f8ff:0xa89a80,.05*cos(a),.05*sin(a),a,.40+.06*(i%4),.032,.15)}snowy(s,0,0,.20,.07)},
 varvut({p,s}){for(let i=0;i<7;i++){const a=i*G,x=.17*cos(a),z=.17*sin(a),h=.26+.06*(i%3);p.beam(0x6a4438,[x*.2,0,z*.2],[x,h,z],.011,.5,3);p.put(geo.ball(0),i%2?0xf4f9ff:0xe0252e,x,h,z,i%2?.04:.034)}snowy(s,0,0,.30,.09)},
 // Puiden juurella
 maapuu({s}){s.beam(0x7a5238,[-.75,.15,.05],[.72,.13,-.05],.155,.9,9);for(const e of[-1,1])s.put(geo.disc(9),0xe0b880,e*.745,.14,-e*.05,.135,0,PI/2);s.sheet(8,3,(u,v)=>{const a=lerp(-.9,.9,v);return[lerp(-.55,.45,u),.145+.165*cos(a)+.012*sin(u*30),.166*sin(a)-.01]},(u,v)=>tone(0x86b84a,.8+.35*abs(sin(u*23+v*9))));for(let i=0;i<5;i++)s.put(geo.dome(7),i%2?0xf0a848:0xe88a3a,-.5+i*.24,.16+.03*(i%2),.14,[.10,.045,.09],.3);s.beam(0x7a5238,[.2,.2,0],[.38,.46,.10],.045,.6,5)},
 kanto({s,u}){s.put(geo.cyl(.86,11),0x7a5238,0,.17,0,[.27,.34,.27]);s.put(geo.disc(11),0xe8c48a,0,.342,0,.232,-PI/2);for(const r of[.15,.08])s.put(geo.ring(.06,14),0xb88850,0,.345,0,[r,r,.06],PI/2);for(let i=0;i<5;i++){const a=i*TAU/5;s.beam(0x6a4630,[.18*cos(a),.13,.18*sin(a)],[.42*cos(a),-.02,.42*sin(a)],.075,.5,5)}for(let i=0;i<7;i++){const a=.4+i*.32;shroom(s,u,.31*cos(a),.31*sin(a),.10+.05*(i%3),.055,{cap:0xe8963a,dome:.8,stem:0xf0d8a8})}},
 keko({s}){s.sheet(12,5,(a,v)=>{const b=a*TAU,r=.52*Math.pow(v,.75)*(1+.05*sin(b*5));return[r*cos(b),.62*(1-Math.pow(v,1.5)),r*sin(b)]},(a,v)=>[0x7a4e2a,0x96683a,0x6a4224][floor(hash(floor(a*12),floor(v*5))*3)]);const q=seeded(4);for(let i=0;i<34;i++){const v=.2+.75*q(),b=q()*TAU,r=.52*Math.pow(v,.75),y=.62*(1-Math.pow(v,1.5));s.beam(i%3?0xb88648:0x5a3a20,[r*cos(b),y+.01,r*sin(b)],[(r+.09)*cos(b+.5),y-.03,(r+.09)*sin(b+.5)],.009,1,3)}for(let i=0;i<8;i++){const b=i*G,v=.3+.08*i,r=.53*Math.pow(v,.75);s.put(geo.ball(0),0x2a1614,r*cos(b),.62*(1-Math.pow(v,1.5))+.02,r*sin(b),[.030,.018,.018],0,b)}},
 sammalkivi({s}){stone(s,0,0,.42,1,9);stone(s,.42,.2,.18,1,4)},
 kaapa({s}){s.beam(0xf0e8dc,[0,0,0],[.02,.62,0],.12,.92,9);s.put(geo.disc(9),0xd8b080,.02,.625,0,.108,-PI/2);for(let i=0;i<3;i++)s.box(0x2a2430,.0,.14+i*.17,.113,.09,.022,.02);for(const [y,z,r] of[[.25,.05,.15],[.42,-.03,.12],[.53,.07,.09]]){s.put(geo.dome(8),0xb87a48,.13,y,z,[r,r*.5,r]);s.put(geo.disc(8),0xfff0d8,.13,y,z,r,PI/2)}},
 // Harvinaiset löydöt: ei tehtäviä, vain iloa tarkkasilmäisille.
 tonttu({s,u}){s.put(geo.cyl(.62,9),0x3f7fb8,0,.15,0,[.13,.24,.12]);s.put(geo.ball(1),0xf0b890,0,.32,.0,.092);s.sheet(9,4,(a,v)=>{const r=.112*v,b=a*TAU;return[r*cos(b)-.05*(1-v)**2,.66-.28*v,r*sin(b)-.02]},0xe8321f);s.sheet(7,3,(u2,v)=>{const a=lerp(-1.3,1.3,u2);return[.085*sin(a)*(1-.75*v),.315-.17*v,.075*cos(a)+.035*(1-v)]},0xfdf8ee);s.put(geo.ball(1),0xf09878,0,.325,.095,.027);for(const e of[-1,1]){s.put(geo.ball(0),0x1a1216,e*.035,.35,.082,.012);u.put(geo.cyl(1,9),0x7dff6a,e*.112,.33,0,[.045,.04,.045],0,0,PI/2);s.put(geo.ball(1),0x4a2c20,e*.06,.025,.03,[.05,.035,.075])}s.put(geo.ring(.12,12,PI),0x2a2438,0,.335,0,[.115,.125,.10])},
 kasetti({s,u}){s.inside(0,.05,0,.5,()=>{s.box(0x2c2838,0,0,0,.34,.05,.22,-.12,0,0);u.box(0xff7ad1,0,.028,-.012,.28,.012,.12,-.12);for(const e of[-1,1])s.put(geo.cyl(1,8),0xfff8ea,e*.07,.034,-.012,[.028,.014,.028])});s.tube(0x5a3a28,[[.14,.04,.05],[.32,.05,.12],[.30,.02,.32],[.48,.04,.30],[.55,.10,.18]],.010,.010,3,16)},
 saapas({p,s}){s.beam(0x3a8a4a,[0,.02,0],[0,.36,-.01],.092,1.12,9);s.put(geo.ball(1),0x3a8a4a,0,.06,.10,[.09,.07,.15]);s.box(0xf0dcb0,0,.012,.06,.17,.03,.32);s.put(geo.ring(.12,10),0xf0dcb0,0,.35,-.01,[.10,.10,.10],PI/2);p.put(geo.disc(9),0x4a3020,0,.35,-.01,.095,-PI/2);for(let i=0;i<5;i++){const a=i*G,x=.055*cos(a),z=.055*sin(a)-.01,h=.50+.05*(i%3);p.beam(0x5f9a3e,[x,.34,z],[x*2,h,z*2],.008,1,3);bloom(p,[0xff8ab8,0xffd84a,0xffffff][i%3],0xffc21f,x*2,h,z*2,6,.06,.05,.02)}},
 kivitorni({s,u}){let y=0;[.21,.165,.13,.10,.066].forEach((r,i)=>{(i%2?u:s).put(geo.ball(1),[0x8f929c,0x62e0d0,0xa8a49a,0xff8ad0,0xf0e4c8][i],.02*sin(i*2),y+r*.42,.02*cos(i*3),[r,r*.46,r*.88],0,i);y+=r*.80})},
 silmasieni({s,u}){shroom(s,u,0,0,.30,.22,{cap:0x5ac8b0,dome:.85,stem:0xf4f0dc});for(const e of[-1,1]){s.put(geo.ball(1),0xffffff,e*.055,.24,.055,[.040,.050,.03]);s.put(geo.ball(0),0x18121e,e*.05,.238,.082,[.018,.026,.01])}s.tube(0x18121e,[[-.035,.155,.075],[0,.135,.08],[.035,.155,.075]],.007,.007,3,6);for(let i=0;i<7;i++){const a=i*G,q=.3+.13*i;u.put(geo.ball(0),0xfff08a,.22*sin(q)*cos(a),.30+.19*cos(q),.22*sin(q)*sin(a),.028)}}
};
const solid='maapuu kanto keko sammalkivi kaapa saniainen tonttu karpassieni tatti lupiini osmankaami'.split(' ');
export const tables={ // niitty, metsä, ranta, puun juuri
 spring:[['voikukka','leskenlehti','heina','voikukka','kivet'],['valkovuokko','valkovuokko','saniainen','kavyt','kivet'],['rentukka','rentukka','heina','kivet'],['maapuu','kanto','keko','sammalkivi','kaapa','valkovuokko']],
 summer:[['paivankakkara','kissankello','lupiini','apila','heina','voikukka'],['mustikka','mustikka','saniainen','kantarelli','lakka','karpassieni'],['osmankaami','kurjenmiekka','heina','kivet'],['maapuu','kanto','keko','sammalkivi','kaapa','mustikka']],
 autumn:[['lehdet','kuloheina','tatti','lehdet','taikahattu'],['karpassieni','karpassieni','puolukka','tatti','kantarelli','lehdet','saniainen'],['osmankaami','kuloheina','lehdet','kivet'],['maapuu','kanto','keko','sammalkivi','kaapa','karpassieni','lehdet']],
 winter:[['huurre','hanki','huurre','varvut'],['varvut','hanki','kavyt','huurre'],['huurre','hanki','huurre'],['hanki','sammalkivi','kaapa','maapuu']]
};
const rare=['tonttu','kasetti','saapas','kivitorni','silmasieni'];

// ---- valmiit geometriat
const forms=new Map();
export function form(name){
 if(!forms.has(name)){const k={p:clay(),s:clay(),u:clay()};kinds[name](k);forms.set(name,Object.entries(k).filter(([,c])=>c.size).map(([id,c])=>[id,c.geometry(id==='u'?0:.10)]))}
 return forms.get(name);
}

// ---- kerättävät: iso kasvi, hehkuva rengas maassa ja tuikkeet, jotta löytö erottuu kasvustosta.
const loot={
 woodsorrel({p}){for(let i=0;i<11;i++){const a=i*G,d=.05+.028*i,x=d*cos(a),z=d*sin(a),h=.13+.05*(i%3);p.beam(0x9ac06a,[x*.6,0,z*.6],[x,h,z],.008,1,3);for(let j=0;j<3;j++)petal(p,i%2?0x7ed04a:0x9ae060,x,h,z,j*TAU/3+i,.10,.12,-.01,0);if(i%3===0){p.beam(0x9ac06a,[x*.5,0,z*.5],[x*.7,h+.13,z*.7],.007,1,3);bloom(p,0xffffff,0xffe15a,x*.7,h+.13,z*.7,5,.07,.055,.03)}}},
 blueberry({p,s}){berryBush(p,s,22,0x5fae40,0x4a5cd0,{h:.44,r:.36,size:.064,seed:2})},
 lingonberry({p,s}){berryBush(p,s,20,0x357a38,0xf02a34,{h:.34,r:.34,cluster:3,size:.050,seed:6})},
 chanterelle({s}){for(const [x,z,h,r] of[[0,0,.34,.25],[.29,.10,.25,.17],[-.24,.18,.28,.19],[.04,-.28,.21,.15]]){s.sheet(11,4,(a,v)=>{const b=a*TAU,q=r*(.20+.80*v*v)*(1+.12*sin(b*4+x*9)*v);return[x+q*cos(b),h*(v-.12*max(0,v-.6)),z+q*sin(b)]},(a,v)=>v>.6?0xc88a3a:0xe8c05a);s.put(geo.disc(11),0x9a6428,x,h*.80,z,r*.74,-PI/2)}},
 pinecone({s}){cone(s,0,.02,0,.32,.4,0x9a6438);cone(s,.26,0,.20,.24,1.9,0x9a6438);for(let i=0;i<7;i++)s.put(geo.ball(0),0xeef8ff,.14*cos(i*G),.24,.10*sin(i*G),.034);snowy(s,0,0,.38,.06)},
 bottle({u,s}){s.inside(0,0,0,.6,()=>{const c=0x3fae5a;for(const [a,b,r,q] of[[-.24,.08,.095,1],[.08,.19,.095,.40],[.19,.31,.038,1]])s.beam(c,[a,.09,0],[b,.09,0],r,q,10);s.beam(0xe0a838,[.30,.09,0],[.335,.09,0],.046,1,8);u.beam(0xfff0b0,[-.17,.09,0],[.02,.09,0],.098,1,10)})}
};
const lootForms=new Map(),glint=(()=>{const k=clay();for(let i=0;i<4;i++)k.plate([0,.13,.022,.022,-.022,.022],.004,0xfff6b8,0,0,0,1,0,0,i*PI/2);return k.geometry()})(),halo=(()=>{const k=clay();k.put(geo.ring(.035,28),0xffe88a,0,.02,0,[.50,.50,.3],PI/2);return k.geometry()})();
export const pickups=Object.fromEntries(Object.keys(loot).map(name=>[name,()=>{
 if(!lootForms.has(name)){const k={p:clay(),s:clay(),u:clay()};loot[name](k);lootForms.set(name,Object.entries(k).filter(([,c])=>c.size).map(([id,c])=>[id,c.geometry(.08)]))}
 const root=new T.Group(),plant=new T.Group();root.add(plant);
 for(const [id,g] of lootForms.get(name)){const o=new T.Mesh(g,paint[id]);o.castShadow=o.receiveShadow=true;plant.add(o)}
 const ring=new T.Mesh(halo,paint.g),stars=[0,1,2].map(()=>{const o=new T.Mesh(glint,paint.g);root.add(o);return o});root.add(ring);let t=0;
 return{root,wild:true,feet:0,height:.6,dispose(){root.removeFromParent()},step(dt){t+=dt;const b=abs(sin(t*2.4))**3;plant.scale.set(1.12-.05*b,1.12+.12*b,1.12-.05*b);plant.rotation.y=.25*sin(t*.8);ring.scale.setScalar(1+.10*sin(t*2.4));
  stars.forEach((o,i)=>{const k=(t*.45+i/3)%1,a=i*2.1+t*.7;o.position.set(.42*cos(a),.15+.75*k,.42*sin(a));o.rotation.set(-.6,PI/4,t);o.scale.setScalar(.95*sin(PI*k)+.001)})}};
}]));

// ---- kasvusto pelaajan ympärillä
export function habitat(world,keep=[]){
 const {WO_G:g,WO_GW:w,WO_GH:h}=world,out=new Uint8Array(w*h),shade=new Uint8Array(w*h),at=(x,z)=>x<0||z<0||x>=w||z>=h?1:g[z*w+x];
 const round=(x,z,r,fn)=>{for(let b=max(0,floor(z-r));b<=min(h-1,z+r);b++)for(let a=max(0,floor(x-r));a<=min(w-1,x+r);a++)if(hypot(a+.5-x,b+.5-z)<=r)fn(b*w+a)};
 for(const t of world.trees)round(t.x/20,t.y/20,3,i=>shade[i]++);
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
  if(at(x,z)!==0||[at(x-1,z),at(x+1,z),at(x,z-1),at(x,z+1)].includes(1))continue;
  let wet=false;for(let b=-2;b<=2&&!wet;b++)for(let a=-2;a<=2;a++)if([3,5].includes(at(x+a,z+b))){wet=true;break}
  out[z*w+x]=wet?3:shade[z*w+x]>1?2:1;
 }
 const clear=(list,r)=>{for(const p of list||[])round((p.doorX??p.x)/20,(p.doorY??p.y)/20,r,i=>out[i]=0)};
 if(w===170)for(let z=110;z<114;z++)for(let x=51;x<71;x++)out[z*w+x]=0; // asemalaituri
 clear(world.WO_POI,1.3);clear(keep,1.2);clear(world.props,1.1);clear(world.PLACES,2.1);
 return out;
}
export const reach={high:24,low:15};
export function scatter({world,area,x,z,r,season,share=1}){
 const {WO_GW:w,WO_GH:h}=world,out=new Map(),table=tables[season]||tables.summer,add=(name,...v)=>{if(!out.has(name))out.set(name,[]);out.get(name).push(v)};
 for(let b=max(0,floor(z-r));b<min(h,z+r);b++)for(let a=max(0,floor(x-r));a<min(w,x+r);a++){
  const kind=area[b*w+a];if(!kind||hypot(a+.5-x,b+.5-z)>r)continue;
  // Kolmen metrin laikku kasvaa samaa lajia, joten sienet ja kukat tulevat ryhminä.
  const A=floor(a/3),B=floor(b/3),list=table[kind-1],patch=hash(A,B,3),thick=(kind===2?.60:kind===3?.55:.40)*(.35+1.1*hash(A,B,4))*share*(season==='winter'?.55:1);
  if(hash(a,b,5)<.0035){add(rare[floor(hash(a,b,6)*rare.length)],a+.5,b+.5,.95+.2*hash(a,b,7),-PI/4*3+PI+.6*(hash(a,b,8)-.5));continue}
  for(let j=0;j<2;j++)if(hash(a,b,10+j)<thick*(j?.45:1)){const own=hash(a,b,20+j)<.74?patch:hash(a,b,30+j);add(list[floor(own*list.length)],a+.15+.7*hash(a,b,40+j),b+.15+.7*hash(a,b,50+j),.85+.5*hash(a,b,60+j),hash(a,b,70+j)*TAU)}
 }
 for(const t of world.trees){const a=t.x/20,b=t.y/20;if(t.landmark||hypot(a-x,b-z)>r)continue;const k=hash(t.x,t.y,1);if(k>.30*share)continue;
  const d=hash(t.x,t.y,2)*1.9-.2,list=table[3];add(list[floor(hash(t.x,t.y,3)*list.length)],a+.52*cos(d),b+.52*sin(d),.85+.3*hash(t.x,t.y,4),hash(t.x,t.y,5)*TAU)}
 return out;
}

// Perhoset, tulikärpäset, sudenkorennot ja putoavat lehdet.
const wing=(()=>{const k=clay();for(const [z,l,q] of[[.035,.15,.12],[-.045,.11,.10]])k.sheet(2,2,(u,v)=>[l*u,0,z+(v-.5)*q*sin(PI*(.25+.65*u))],0xffffff);return k.geometry()})(),dot=(()=>{const k=clay();k.put(geo.ball(1),0xffffff,0,0,0,1);return k.geometry()})(),leafGeo=(()=>{const k=clay();k.sheet(1,2,(u,v)=>[(u-.5)*.13*sin(PI*(.1+.8*v)),0,.17*(v-.5)],0xffffff);return k.geometry()})();
function flyers(scene,fine){
 const n=fine?14:7,m=new T.Object3D(),c=new T.Color(),white=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x222222}),glow=new T.MeshBasicMaterial({vertexColors:true}),wings=new T.InstancedMesh(wing,white,n*2),bugs=new T.InstancedMesh(dot,glow,fine?40:18),leaves=new T.InstancedMesh(leafGeo,white,fine?34:14);
 const hues=[0xffd23a,0xff8a3a,0x7ab8ff,0xffffff,0xff8ad0,0xffe87a];
 for(let i=0;i<n;i++)for(const s of[0,1])wings.setColorAt(i*2+s,c.set(hues[i%6]));for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,c.set([0xf0a020,0xe8602a,0xf5c838,0xd8402a][i%4]));for(let i=0;i<bugs.count;i++)bugs.setColorAt(i,c.set(i%4?0xd8ff5a:0x7dffd0));
 for(const o of[wings,bugs,leaves]){o.frustumCulled=false;scene.add(o)}
 const around=(v,p,r)=>p+((v-p+r)%(2*r)+2*r)%(2*r)-r; // sama lentäjä kiertää näkymän reunasta toiselle
 return{update(t,p,season,night){
  wings.visible=(season==='summer'||season==='spring')&&night<.45;bugs.visible=season==='summer'&&night>.35;leaves.visible=season==='autumn';
  if(wings.visible){for(let i=0;i<n;i++){const s=i*7.3,x=around(i*5.1+3*sin(t*.31+s)+t*.12*(i%2?1:-1),p.x,12),z=around(i*8.7+3*cos(t*.27+s*1.3),p.z,10),y=.75+.35*sin(t*1.3+s)+.12*sin(t*5+s),a=t*.4*(i%2?1:-1)+s+sin(t*.9+s),f=.25+1.0*abs(sin(t*9+s));
   for(const e of[1,-1]){m.position.set(x,y,z);m.rotation.set(0,a,e*f,'YXZ');m.scale.set(e*1.35,1.35,1.35);m.updateMatrix();wings.setMatrixAt(i*2+(e<0?1:0),m.matrix)}}wings.instanceMatrix.needsUpdate=true}
  if(bugs.visible){for(let i=0;i<bugs.count;i++){const s=i*3.7;m.position.set(around(i*3.3+1.6*sin(t*.4+s),p.x,12),.5+.55*(i%3)+.3*sin(t*.7+s),around(i*6.1+1.6*cos(t*.33+s),p.z,10));m.rotation.set(0,0,0);m.scale.setScalar(.060*max(0,sin(t*1.5+s*2.1))**.5*min(1,(night-.35)*4)+.0001);m.updateMatrix();bugs.setMatrixAt(i,m.matrix)}bugs.instanceMatrix.needsUpdate=true}
  if(leaves.visible){for(let i=0;i<leaves.count;i++){const s=i*4.1,k=(t*.13*(1+.3*sin(s))+i*.171)%1;m.position.set(around(i*4.3+2.5*k+.5*sin(t*1.7+s),p.x,13),4.2*(1-k)+.02,around(i*7.7+.5*cos(t*1.3+s),p.z,11));m.rotation.set(sin(t*2.3+s),t+s,1.1*sin(t*1.9+s));m.scale.setScalar(min(1,8*(1-k))+.001);m.updateMatrix();leaves.setMatrixAt(i,m.matrix)}leaves.instanceMatrix.needsUpdate=true}
 },dispose(){for(const o of[wings,bugs,leaves]){o.removeFromParent();o.dispose()}white.dispose();glow.dispose()}};
}

export function undergrowth(view,keep,high,fine=true){
 const {scene}=view,live=new Map(),m=new T.Object3D(),c=new T.Color();let world,area,at=null,mode='',time=0,air;
 function grow(x,z,season,full){
  const plan=scatter({world,area,x,z,r:full?reach.high:reach.low,season,share:fine?1:.6});
  for(const [name,g] of live)if(!plan.has(name))for(const o of g.list)o.visible=false;
  for(const [name,list] of plan){
   let g=live.get(name);
   if(!g||g.room<list.length){ // kasvata varaa vain tarvittaessa
    if(g)for(const o of g.list){o.removeFromParent();o.dispose()}
    const room=Math.ceil(list.length*1.5)+8;
    g={room,list:form(name).map(([id,geo])=>{const o=new T.InstancedMesh(geo,paint[id],room);o.name='pikku-'+name;o.frustumCulled=false;o.receiveShadow=true;scene.add(o);return o})};live.set(name,g);
   }
   list.forEach(([a,b,s,r],i)=>{m.position.set(a,0,b);m.rotation.set(0,r,0);m.scale.setScalar(s*1.16);m.updateMatrix();c.setScalar(.88+.24*hash(a*50,b*50,9));for(const o of g.list){o.setMatrixAt(i,m.matrix);o.setColorAt(i,c)}});
   for(const o of g.list){o.count=list.length;o.visible=true;o.castShadow=full&&solid.includes(name);o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  }
 }
 return{
  update({world:next,player,frame:{environment:e}},dt){
   time+=e.reduceFx?dt*.3:dt;const full=high();
   if(world!==next){if(!world||world.WO_G!==next.WO_G||world.trees!==next.trees)area=null;world=next}
   area??=habitat(world,keep);
   if(!at||mode!==e.season+full||hypot(at.x-player.x,at.z-player.z)>4){at={x:player.x,z:player.z};mode=e.season+full;grow(at.x,at.z,e.season,full)}
   air??=flyers(scene,fine);air.update(time,player,e.season,e.night);
  },
  dispose(){for(const g of live.values())for(const o of g.list){o.removeFromParent();o.dispose()}live.clear();air?.dispose()}
 };
}
// Hahmopajan rivi: kerättävät ensin, sitten koko kasvusto.
export const display=()=>[...Object.values(pickups).map(f=>f()),...Object.keys(kinds).map(name=>{const root=new T.Group();for(const [id,g] of form(name)){const o=new T.Mesh(g,paint[id]);o.castShadow=o.receiveShadow=true;root.add(o)}return{root,step(dt){shared.time.value+=dt/36},dispose(){root.removeFromParent()}}})];
