// Metsänväen liikkeet. Jokainen liike on funktio, joka kirjoittaa asennon lukuina (p) ajan, tahdin tai askeleen mukaan.
// Jalat lasketaan käänteisesti jalkaterän paikasta, joten askel pysyy maassa ja sama tanssi sopii kaikille ruumiinrakenteille.
import * as T from './lib/three.module.js';
import {aim,hinge} from './puppet.js';

const {sin,cos,PI,abs,min,max,floor,sqrt}=Math,TAU=PI*2;
const S=x=>sin(x*TAU),C=x=>cos(x*TAU),fr=x=>x-floor(x),lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>k*k*(3-2*k),clamp=(x,a=0,b=1)=>min(b,max(a,x)),ramp=(a,b,x)=>ease(clamp((x-a)/(b-a)));
const dip=b=>.5+.5*C(b),hop=b=>abs(sin(b*PI)),pick=(n,seed)=>{const x=sin(n*127.1+seed*311.7)*43758.5453;return x-floor(x)};

// Lantio h, selkä s, rinta c, pää n; kädet al/ar: f eteen, o sivulle, t kierto, e kyynärpää, h ranne; jalat l/r: paikka, p kärki alas, w kärki ulos.
// Lx…Lw ja Rx…Rw: käden tavoitepiste ja sen paino.
const KEYS='hx hy hz hrx hry hrz sx sy sz cx cy cz nx ny nz turn alf alo alt ale alh arf aro art are arh lx ly lz lp lw rx ry rz rp rw Lx Ly Lz Lw Rx Ry Rz Rw mouth lids grip'.split(' ');
const arms=(p,f,o,e,t=0)=>{p.alf=p.arf=f;p.alo=p.aro=o;p.ale=p.are=e;p.alt=p.art=t};
const left=(p,f,o,e,t=0)=>{p.alf=f;p.alo=o;p.ale=e;p.alt=t},right=(p,f,o,e,t=0)=>{p.arf=f;p.aro=o;p.are=e;p.art=t};
function rest(p,m,r){
 for(const k of KEYS)p[k]=0;
 const w=m.hx*1.12,toe=r.gait?.toe??.2;p.hy=-.022*m.L/.66;p.lx=w;p.rx=-w;p.lw=toe;p.rw=-toe;arms(p,.06,.13+.35*max(0,m.waist-m.sh+.04)+.25*m.belly,.22);p.mouth=1;p.lids=1;p.grip=1;
}
// Paino siirtyy jalalta toiselle: k = −1…1.
const weight=(p,m,k)=>{p.hx+=k*m.hx*.55;p.hrz+=-k*.05;p.sz+=k*.045;p.cz+=k*.03};
const lookAt=(p,y,x=0)=>{p.ny+=y;p.nx+=x};

export const gaits={ // kävelytyyli
 tavis:{},löntys:{bounce:1.7,arm:1.35,lean:.10,toe:.32,sway:1.4},marssi:{bounce:.7,arm:1.5,lean:-.04,toe:.05,sway:.5},vanha:{bounce:.5,arm:.35,lean:.12,toe:.28,sway:1.5,step:.72},
 keinu:{bounce:1,arm:.8,sway:2.4,toe:.1},hiippari:{bounce:.6,arm:.5,lean:.2,toe:0,high:1.6},hypellys:{bounce:3,arm:1.5,high:1.5,toe:.1},ankka:{bounce:1,arm:.6,sway:2.6,toe:.6,step:.8},hiihto:{ski:1,lean:.28,toe:0}
};
export const strideOf=(v,L,run,k=1)=>(run?1.05+.30*v:.52+.33*v)*(L/.66)**.8*k;
export const running=(v,L)=>v>3.6*sqrt(L/.66);
// K108: etunoja vie pään ja rinnan kääntymisakselin eteen, jolloin pää heilahti käännöksissä sivulle. Koko vartalo siirtyy taaksepäin noin pään ennakon verran,
// joten hahmo kääntyy pään ja rinnan ympäri. Siirto on sama lantiolle ja jaloille, joten askel ei luista.
function tasaa(p,m){const d=.7*(m.H*.32*sin(p.sx)+(m.cy-m.L-m.H*.6)*sin(p.sx+p.cx));p.hz-=d;p.lz-=d;p.rz-=d}
function walk(p,x){
 const {m,r,v,c}=x,g=x.gait,run=running(v,m.L),A0=strideOf(v,m.L,run,g.step||1),duty=run?.36:.6,A=min(m.L*.72,A0*duty/2),B=(g.bounce??1)*m.L/.66,u=C(c),sway=g.sway??1;
 if(g.ski)return ski(p,x);
 for(const [s,o] of[['l',0],['r',.5]]){
  const q=fr(c+o);let z,y=0,t;
  if(q<duty){const k=q/duty;z=A*(1-2*k);t=k<.2?-.38*(1-k/.2):k>.62?.95*ease((k-.62)/.38):0}
  else{const k=(q-duty)/(1-duty);z=lerp(-A,A,ease(k));y=(run?.24:.085*(g.high||1)+.02*B)*sin(PI*k**.8)*m.L/.66;t=lerp(.95,-.38,ease(k))}
  p[s+'z']=z*(run?.92:1)-(run?.05:0);p[s+'y']=y;p[s+'p']=t;p[s+'x']*=run?.55:.8;
 }
 if(run){p.hy=(-.085+.075*(.5-.5*C(2*(c-duty/2))))*m.L/.66;p.sx=.16+(g.lean||0);p.cx=.06;p.nx=-.18;const w=.85*(g.arm??1);p.arf=w*u+.05;p.alf=-w*u+.05;p.are=1.35+.35*u;p.ale=1.35-.35*u;p.alo=p.aro=.22;p.hry=-.26*u;p.cy=.42*u}
 else{p.hy=(-.03-.012*B-.022*B*C(2*c)-.03*min(1,v/3))*m.L/.66;p.sx=.045+(g.lean||0);p.nx=-.03-(g.lean||0)*.7+.03*B*C(2*c+.12);const w=(.32+.14*v)*(g.arm??1);p.arf=w*u+.05;p.alf=-w*u+.05;p.are=.32+.28*max(0,u);p.ale=.32+.28*max(0,-u);p.hry=-.17*u;p.cy=.26*u}
 p.hrz=-.045*sway*S(c);p.hx=.018*sway*S(c);p.sz=.05*sway*S(c);p.nz=-.035*sway*S(c);
 tasaa(p,m);
}
function ski(p,x){const {m,c}=x,u=C(c),A=m.L*.55;p.lz=A*u;p.rz=-A*u;p.lp=max(0,-u)*.6;p.rp=max(0,u)*.6;p.lx*=.8;p.rx*=.8;p.lw=p.rw=0;p.hy=-.10-.03*C(2*c);p.sx=.3;p.cx=.1;p.nx=-.3;p.arf=.2+1.0*u;p.alf=.2-1.0*u;p.are=.5;p.ale=.5;p.cy=.3*u;p.hry=-.2*u;tasaa(p,m)}

export const idles={
 seiso(p,{m,t,k}){weight(p,m,sin(t*.55+k*6));lookAt(p,.35*sin(t*.37+k*9)*ramp(.2,.6,abs(sin(t*.21+k))),.03*sin(t*.9))},
 katselu(p,{m,t,k}){weight(p,m,k>.5?.8:-.8);const q=S(t*.09+k);lookAt(p,.9*Math.sign(q)*ramp(.15,.5,abs(q)),-.06);p.cy=p.ny*.25},
 puuska(p,{m,t,k}){weight(p,m,k>.5?1:-1);arms(p,-.12,.95,1.75,-1.25);p.nx=.04*sin(t*1.3);p.ny=.2*sin(t*.4)},
 kädetristissä(p,{t}){left(p,.62,-.12,1.9,.85);right(p,.52,-.10,1.95,.85);p.sx=-.05;p.nz=.07*sin(t*.5);p.nx=.05},
 taskut(p,{m,t,k}){weight(p,m,.7*sin(t*.4+k*5));arms(p,.10,.24,.55,.5);p.cx=.07;p.nx=.05+.03*sin(t*1.1)},
 raapii(p,{t}){right(p,2.35,.55,2.25+.12*sin(t*17),.2);p.nz=-.16;p.nx=.1;p.ny=.15},
 venytys(p,{t}){const k=ramp(0,.9,t)*(1-ramp(2.6,3.6,t));arms(p,lerp(.06,2.95,k),lerp(.13,.35,k),lerp(.2,.35,k));p.cx=-.2*k;p.nx=-.25*k;p.hy+=.02*k;p.mouth=1+2.4*k;p.lids=1+1.5*k;p.lp=p.rp=.35*k},
 tahti(p,{b}){p.rp=-.38*dip(b);p.nx=.13*dip(b);p.hy-=.012*dip(b);p.arf=.12;p.are=.5},
 puhelin(p,{t}){right(p,.42,.02,1.72,.25);left(p,.05,.15,.4);p.nx=.34;p.ny=-.12;p.are+=.02*sin(t*8)},
 // Pahlav: puhelin silmien eteen molemmin käsin, polvet joustaen
 kuvaa(p,{m,t}){const k=ramp(0,.35,t);right(p,.42+.86*k,-.10,1.72-.52*k,.2);left(p,1.28*k,-.16*k,.4+.80*k);p.nx=.06;p.nz=.10*k;p.cx=.10*k;p.hy-=.035*k*m.L/.66;p.lz=.10*k;p.rz=-.10*k;p.arf+=.012*sin(t*5)},
 juoma(p,{t,k}){const u=fr(t*.11+k),q=ramp(.0,.06,u)*(1-ramp(.16,.22,u));right(p,lerp(.28,.95,q),lerp(.10,-.06,q),lerp(1.28,2.1,q),.15*q);p.nx=-.22*q;p.cx=-.06*q;weight(p,{hx:.08},.8*sin(t*.4+k*4));p.ny=.35*sin(t*.33+k*9)*(1-q)}
};
export const talks={
 selitys(p,{m,t,k}){weight(p,m,.6*sin(t*.7+k*5));const q=sin(t*3.1+k*7),w=sin(t*2.3);left(p,.55+.28*q,.28+.15*w,1.25-.3*q,-.35);right(p,.5-.25*w,.25-.12*q,1.2+.3*w,-.35);p.nx=.05*sin(t*4.4);p.nz=.07*w;p.ny=.12*sin(t*1.3);p.mouth=1+2.3*abs(sin(t*9)*sin(t*3.7+1))},
 osoitus(p,{t}){right(p,1.35+.05*sin(t*3),.35,.18);left(p,.02,.5,1.5,-1);p.cy=-.2;p.ny=-.25+.4*ramp(.5,.8,.5+.5*sin(t*1.2));p.mouth=1+2.2*abs(sin(t*8)*sin(t*3.1))},
 nyökky(p,{m,t}){weight(p,m,.7);left(p,.3,-.05,1.7,.6);right(p,1.05,-.12,2.35,.2);p.nx=.09+.11*max(0,sin(t*5.5))*ramp(0,.4,sin(t*1.1));p.nz=.1;p.mouth=1+1.4*abs(sin(t*7)*sin(t*2.2))}
};

// Tanssit. b on iskunumero: kokonaisluku = basso.
export const dances={
 tallaus(p,{m,b}){ // metsän perusaskel: polvi ylös joka iskulla, nyrkit pumppaavat
  const i=floor(b),f=b-i,s=i%2?'l':'r',q=sin(PI*min(1,f*1.25));p[s+'y']=.20*q*m.L/.66;p[s+'z']=.10*q;p[s+'p']=.35*q;p.hy-=(.075*dip(b)+.02)*m.L/.66;p.hx=(i%2?-1:1)*.035*q;p.sx=.13;p.cz=(i%2?1:-1)*.13*q;p.nx=.18*dip(b)-.05;
  const a=S(b/2);left(p,.75+.55*a,.32,1.65-.3*a,-.3);right(p,.75-.55*a,.32,1.65+.3*a,-.3)},
 humppa(p,{m,b}){ // näkymätön pari sylissä, pyöritään lattian ympäri
  const q=fr(b/2),s=q<.5?1:-1,k=ease(clamp(q%.5*2*1.4));p.turn=b*PI/8;p.hx=s*lerp(-.06,.06,k);p.hy-=.035*dip(b);p.hrz=-s*.07*k;p.sz=s*.10*k;p[(s>0?'l':'r')+'y']=.07*sin(PI*k);p.lx+=.05;p.rx-=.05;left(p,1.25,1.0,.55,.2);right(p,1.05,.15,1.55,.75);p.nz=-s*.08;p.nx=-.08;p.lids=1.3},
 aallot(p,{m,b}){ // kädet ovat vesikasveja
  const a=b/4;arms(p,2.35,.45,.5);p.alf+=.5*S(a);p.arf+=.5*S(a+.22);p.alo+=.42*C(a+.1);p.aro+=.42*C(a+.4);p.ale+=.45*S(a+.3);p.are+=.45*S(a+.55);p.alh=.6*S(a+.45);p.arh=.6*S(a+.7);p.hx=.065*S(a);p.hz=.045*C(a);p.hrz=-.12*S(a);p.hrx=.07*C(a);p.hy-=.03+.02*dip(b);p.sz=.12*S(a+.12);p.cz=.12*S(a+.25);p.nz=.16*S(a+.4);p.nx=-.12;p.lids=1.7;p.turn=.5*S(b/16)},
 halko(p,{b}){ // kirves ylös, halko kahtia
  const q=fr(b/2),u=q<.62?ease(q/.62):1-ramp(.62,.78,q);const f=lerp(.75,2.95,u);left(p,f,-.10,.35,.2);right(p,f,-.10,.35,.2);p.sx=lerp(.55,-.12,u);p.cx=lerp(.25,-.16,u);p.nx=lerp(-.3,-.1,u);p.hy-=lerp(.13,.0,u);p.lx+=.07;p.rx-=.07;p.lp=p.rp=.25*u;p.hz=lerp(-.06,.02,u);p.mouth=1+2.2*(1-u)*(q>.6?1:0)},
 kumijalka(p,{m,b}){ // polvet ovat lainassa
  const a=S(b/2),q=S(b);p.lw=.25+.65*a;p.rw=-.25+.65*a;p.hry=-.5*a;p.cy=.8*a;p.ny=-.3*a;p.hy-=(.12+.035*dip(b))*m.L/.66;p.lx+=.03;p.rx-=.03;p.lp=.28*max(0,q);p.rp=.28*max(0,-q);left(p,.5-.75*a,.55,1.25,-.2);right(p,.5+.75*a,.55,1.25,-.2);p.sx=.08;p.nx=.10*dip(b)},
 peikko(p,{m,b}){ // leveä haara, matala keinu, kädet laahaavat
  const a=S(b/4),z=m.L/.66;p.lx+=.15*z;p.rx-=.15*z;p.lw=.65;p.rw=-.65;p.hy-=(.20+.05*dip(b)-.03*abs(a))*z;p.hx=.16*a*z;p.hrz=.10*a;p.sx=.38;p.cx=.16;p.cz=-.16*a;p.nx=-.42+.15*dip(b);p.nz=.22*a;left(p,.35+.45*a,.55+.25*a,.5);right(p,.35-.45*a,.55-.25*a,.5);const s=a>0?'r':'l';p[s+'y']=.09*max(0,abs(a)-.55)*2.2;p.mouth=1+1.6*dip(b)},
 pogo(p,{m,b}){const h=hop(b),k=dip(b);p.ly=p.ry=.24*h*m.L/.66;p.hy+=.23*h*m.L/.66-.10*k;p.lp=p.rp=.7*h;p.lx*=.8;p.rx*=.8;arms(p,2.65+.2*h,.22,.55-.4*h);p.nx=-.15+.25*k;p.mouth=1+1.8*h},
 hyrrä(p,{b}){const a=b*.25;p.turn=-b*PI/2;arms(p,.15,1.35+.12*S(a),.2);p.alo+=.18;p.aro-=.18;p.sz=.12;p.nz=.2;p.nx=-.2;p.hy-=.03;const q=fr(b);const s=floor(b)%2?'l':'r';p[s+'y']=.075*sin(PI*q);p.lids=1.6},
 seinäruusu(p,{m,b,k}){ // suomalainen perusasetelma: yksi käsi taskussa, pää sanoo kaiken
  p.nx=.02+.24*dip(b);p.hy-=.015*dip(b);weight(p,m,.75*(k>.5?1:-1));left(p,.10,.22,.55,.5);right(p,.24,.14,1.36,.1);p.rp=-.22*dip(b+.5);p.cx=.05*dip(b)},
 perunannosto(p,{m,b}){ // kyykky, kuokka, nosto ja heitto olan yli
  const q=fr(b/4)*4,low=q<2?ramp(0,.6,q):1-ramp(2,2.8,q),dig=q<2?S(q)*.18:0,toss=ramp(2.6,3.2,q)*(1-ramp(3.5,4,q));p.hy-=.24*low*m.L/.66;p.hz=-.09*low;p.sx=.7*low-.15*toss;p.cx=.25*low;p.nx=-.35*low-.2*toss;p.lx+=.06;p.rx-=.06;left(p,lerp(.9,2.6,toss)+dig,.02,lerp(.35,1.7,toss));right(p,lerp(.9,2.6,toss)-dig,.02,lerp(.35,1.7,toss));p.cy=.45*toss;p.mouth=1+2*toss},
 kurki(p,{m,b}){ // soidintanssi: siivet auki, jalka ylhäällä, kumarrus
  const i=floor(b/4),q=fr(b/4),s=i%2?'l':'r',up=ramp(.02,.15,q)*(1-ramp(.72,.85,q)),bow=ramp(.8,.9,q)*(1-ramp(.93,1,q)),w=S(b/2);p[s+'y']=.33*up*m.L/.66;p[s+'z']=.12*up;p[s+'p']=.7*up;p[s+'x']*=.7;p.hx=(i%2?-1:1)*m.hx*.85*up;arms(p,-.1,1.35+.42*w*(.4+.6*up),.35-.3*w);p.alh=p.arh=.4*w;p.hy-=.02+.04*dip(b)+.09*bow;p.sx=.75*bow-.05;p.nx=-.2-.2*bow+.14*dip(b);p.nz=.1*w},
 soutu(p,{m,b}){const q=S(b/2),k=.5+.5*q;p.hy-=.21*m.L/.66;p.hz=lerp(-.11,.05,k);p.sx=lerp(-.22,.48,k);p.nx=-p.sx*.7;p.lz=p.rz=.10;p.lx+=.05;p.rx-=.05;arms(p,lerp(.55,1.35,k),.10,lerp(1.75,.25,k))},
 hiihtäjä(p,{m,b}){const a=S(b/2);p.lz=.24*a*m.L/.66;p.rz=-.24*a*m.L/.66;p.lp=.4*max(0,-a);p.rp=.4*max(0,a);p.lw=p.rw=0;p.hy-=.07+.02*dip(b);p.sx=.22;p.nx=-.1;left(p,.35-1.0*a,.12,.45);right(p,.35+1.0*a,.12,.45);p.cy=.3*a},
 taikuri(p,{b}){ // sormet kutovat valoa kasvojen edessä
  const a=b/2;left(p,1.15+.3*S(a),.15+.35*C(a),1.35+.3*S(a+.2),.2);right(p,1.15+.3*S(a+.5),.15+.35*C(a+.5),1.35+.3*S(a+.7),.2);p.alh=.7*S(b);p.arh=.7*S(b+.3);p.hx=.04*S(b/4);p.hrz=-.07*S(b/4);p.hy-=.05+.03*dip(b);p.nx=.16;p.ny=.2*S(b/8);p.sx=.10},
 letka(p,{m,b}){ // letkajenkka: potku, potku, hyppy taakse, eteen ja kolme eteen
  const q=fr(b/8)*8,z=m.L/.66;arms(p,.95,.18,.65);if(q<4){const s=q<2?'l':'r',f=fr(q),d=s==='l'?1:-1;p[s+'y']=.16*sin(PI*f)*z;p[s+'x']+=d*.20*sin(PI*f)*z;p[s+'z']=.08*sin(PI*f);p.hx=-d*.04*sin(PI*f);p.hy-=.03*dip(q)}else{const h=hop(q);p.ly=p.ry=.15*h*z;p.hy+=.15*h*z-.06*dip(q);p.lp=p.rp=.5*h;const zz=q<5?-ramp(4,5,q)*.13:q<6?-.13*(1-ramp(5,6,q)):.13*S((q-6)/4);p.lz=p.rz=p.hz=zz}p.nx=.05*S(q)}
};
// Työt, istuminen, soittaminen ja muut pitkät asennot.
export const chores={
 cheer(p,{m,b}){dances.pogo(p,{m,b});arms(p,2.8+.12*S(b),.42,.15)},
 wave(p,{m,t}){weight(p,m,-.7);right(p,2.5,.45+.28*sin(t*9),.45);p.nz=-.08;p.mouth=1.8},
 sit(p,{m,t}){p.hy=.40-m.L;p.hz=-.12;p.lz=p.rz=.26*m.L/.66;p.lx+=.03;p.rx-=.03;p.sx=.10+.02*sin(t*1.2);left(p,.55,.12,.85);right(p,.55,.12,.85);p.ny=.3*sin(t*.4)},
 // Hirven selässä: juuri on 0,55 m satulan alapuolella (trip.js).
 saddle(p,{m,t}){p.hy=.55-m.L;p.lx=.37;p.rx=-.37;p.ly=p.ry=.02;p.lz=p.rz=.12;p.lp=p.rp=-.15;p.lw=.25;p.rw=-.25;p.sx=.12+.03*sin(t*2.4);p.nx=-.10;Object.assign(p,{Lx:.16,Ly:.86,Lz:.44,Lw:1,Rx:-.16,Ry:.86,Rz:.44,Rw:1})},
 lotus(p,{m,t}){p.hy=.14-m.L;p.lx=m.hx*1.3;p.rx=-m.hx*1.3;p.lz=p.rz=.17;p.ly=p.ry=.05;p.lw=1.25;p.rw=-1.25;arms(p,.35,.62,.75,-.5);p.sx=-.02+.02*sin(t*.9);p.lids=2.4;p.cx=-.03+.03*sin(t*.9)},
 dj(p,{m,b,t}){p.hy-=.03+.035*dip(b);p.sx=.13;p.nx=.12+.20*dip(b);p.ny=.35*S(b/16)*ramp(.3,.7,abs(S(b/32)));p.hrz=.05*S(b/2);p.rp=-.25*dip(b);Object.assign(p,{Lx:.26+.05*S(b/4),Ly:m.L+m.H*.5,Lz:.40,Lw:1,Rx:-.26,Ry:m.L+m.H*.5+.03*hop(b*2),Rz:.40+.03*S(b/3),Rw:1})},
 ride(p,{m,c,seat=.745}){p.hy=seat-m.L;p.hz=-.20;p.hrx=.10;p.sx=.30;p.cx=.12;p.nx=-.42;const R=.155;for(const [s,o] of[['l',0],['r',.5]]){const a=(c+o)*TAU;p[s+'x']=(s==='l'?1:-1)*.10;p[s+'y']=.34+R*cos(a)-.02;p[s+'z']=.10+R*sin(a);p[s+'p']=.18+.22*sin(a);p[s+'w']=0}p.hrz=.045*S(c);p.sz=-.05*S(c);Object.assign(p,{Lx:.25,Ly:1.10,Lz:.42,Lw:1,Rx:-.25,Ry:1.10,Rz:.42,Rw:1})},
 fish(p,{m,t,k}){weight(p,m,.5*sin(t*.3));const u=fr(t*.07+k),j=ramp(.7,.73,u)*(1-ramp(.8,.9,u));right(p,.32+.35*j,.06,.52+.35*j);left(p,.42+.2*j,-.22,.75+.3*j,.3);p.sx=.05-.14*j;p.nx=.14-.1*j;p.ny=-.05+.2*sin(t*.23);p.mouth=1+1.6*j},
 haitari(p,{m,b,t}){const a=S(b/2),y=m.L+m.H*.52;p.hrz=.06*a;p.sz=-.05*a;p.hy-=.025*dip(b);p.rp=-.3*dip(b);p.nz=.14*a;p.nx=-.06;p.lids=1.35;p.mouth=1.5+.9*abs(S(b/4));Object.assign(p,{Lx:.235+.035*a,Ly:y,Lz:.25+m.belly,Lw:1,Rx:-.235-.035*a,Ry:y+.02*S(b),Rz:.25+m.belly,Rw:1})},
 kitara(p,{m,b}){const y=m.L+m.H*.38,z=.20+m.chest*.8+m.belly*.5;p.hrz=.05*S(b/2);p.hy-=.03*dip(b);p.lp=-.3*dip(b);p.nx=.10*dip(b);p.nz=.12*S(b/4);p.mouth=1+1.6*abs(S(b/2));Object.assign(p,{Lx:.40+.05*floor(fr(b/4)*4)/4,Ly:y+.17,Lz:z,Lw:1,Rx:-.04,Ry:y+.055*S(b),Rz:z+.05,Rw:1})},
 sweep(p,{m,t}){const a=sin(t*2.6);p.cy=.38*a;p.hx=.03*a;p.hry=.1*a;p.sx=.24;p.nx=.12;right(p,.55+.12*a,.05,1.42);left(p,.95-.12*a,-.28,.85,.3);p.lz=.10;p.rz=-.06},
 shovel(p,{m,t}){const q=fr(t*.32),d=ramp(0,.3,q)*(1-ramp(.34,.55,q)),u=ramp(.42,.62,q)*(1-ramp(.8,1,q));p.sx=.18+.42*d-.12*u;p.cy=.7*u;p.hy-=.10*d;right(p,.5+.3*u,.05,1.4-.35*d);left(p,.95+.5*u,-.25,.75,.3);p.nx=-.1;p.lz=.16;p.rz=-.10;p.lx+=.04},
 pick(p,{m,t}){const q=fr(t*.16),d=ramp(.06,.22,q)*(1-ramp(.62,.76,q));p.hy-=.23*d*m.L/.66;p.hz=-.07*d;p.sx=.12+.72*d;p.cx=.22*d;p.nx=-.25*d+.15;right(p,lerp(.2,.95,d),.05,lerp(1.2,.35+.15*sin(t*6),d));left(p,.15,.22,lerp(1.35,1.2,d))},
 letter(p,{m,t,k}){weight(p,m,.6*sin(t*.4+k));right(p,.45+.08*sin(t*2),.02,1.35);left(p,.35,-.05,1.2,.3);p.nx=.24-.4*ramp(.5,.8,sin(t*.5));p.ny=.25*ramp(.5,.8,sin(t*.5))},
 knit(p,{t}){left(p,.35,-.08,1.45+.06*sin(t*9),.45);right(p,.35,-.08,1.45-.06*sin(t*9),.45);p.nx=.25-.3*ramp(.6,.9,sin(t*.4));p.sx=.06},
 lauta(p,{m,t,k}){const a=sin(t*2.1+k*6);p.hy-=.13*m.L/.66;p.lz=.17;p.rz=-.17;p.sx=.24;p.cy=.35;p.ny=.45;p.hx=.04*a;arms(p,.35,.95+.25*a,.35,.2);p.nz=.08*a},
 steam(p,{m,t}){const q=fr(t*.2),u=ramp(.1,.35,q)*(1-ramp(.38,.52,q));right(p,lerp(.35,1.75,u),.12,lerp(1.15,.25,u));left(p,-.1,.9,1.7,-1.2);p.sx=lerp(.1,-.05,u);p.nx=-.05;p.mouth=1+2.2*ramp(.4,.5,q)*(1-ramp(.6,.8,q))},
 puu(p,{m,t}){p.rx=m.hx*.35;p.ry=m.knee*.92;p.rz=.02;p.rw=-1.3;p.rp=.7;p.hx=m.hx*.95+.008*sin(t*1.7);arms(p,2.95,.16,.25);p.lids=2.1;p.sz=.02*sin(t*1.1)},
 // Joogatunti (jooga.js): b = hengitys, 0 = keuhkot tyhjinä, 1 = täynnä.
 yVuori(p,{b}){arms(p,lerp(.05,.35,b),lerp(.30,2.72,b),.12);p.lp=p.rp=.30*ramp(.6,1,b);p.cx=-.10*b;p.nx=-.16*b;p.hy+=.012*b;p.lids=2.1},
 yPuu(p,{m,t,b}){p.rx=m.hx*.35;p.ry=m.knee*.92;p.rz=.02;p.rw=-1.3;p.rp=.7;p.hx=m.hx*.95+.008*sin(t*1.7);arms(p,lerp(1.05,2.85,b),lerp(-.06,.34,b),lerp(1.75,.30,b));p.lids=2.1;p.sz=.02*sin(t*1.1);p.hy+=.01*b},
 ySoturi(p,{m,b}){const z=m.L/.66;p.lx+=.36*z;p.rx-=.36*z;p.lw=1.35;p.rw=-.35;p.hx=lerp(.13,.05,b)*z;p.hy-=lerp(.23,.14,b)*z;arms(p,.0,lerp(1.18,1.58,b),.05);p.ny=1.15;p.cx=-.05*b;p.lids=1.5},
 yKyyhky(p,{m,b}){const z=m.L/.66;p.hy=.17-m.L;p.lx=m.hx*.4;p.lz=.30*z;p.ly=.04;p.lw=1.35;p.lp=.2;p.rx=-m.hx*1.05;p.rz=-.60*z;p.ry=.05;p.rp=1.15;p.sx=lerp(.62,-.10,b);p.cx=lerp(.28,-.16,b);p.nx=lerp(.25,-.30,b);arms(p,lerp(.95,2.55,b),lerp(.20,.42,b),lerp(.35,.18,b));p.lids=2.1},
 yLootus(p,{m,b}){p.hy=.14-m.L;p.lx=m.hx*1.3;p.rx=-m.hx*1.3;p.lz=p.rz=.17;p.ly=p.ry=.05;p.lw=1.25;p.rw=-1.25;arms(p,lerp(.35,.55,b),lerp(.62,2.62,b),lerp(.75,.32,b),lerp(-.5,0,b));p.sx=-.02;p.lids=2.4;p.cx=lerp(.05,-.10,b);p.nx=lerp(.10,-.14,b)},
 // Kyykkä: tahtaa = karttu takana ja katse neliössä, heitto = matala sivuheitto. Lavatanssit: pari vie, pari2 seuraa (peilikuva).
 tahtaa(p,{m,t}){const k=sin(t*2.4);p.hy-=.045*m.L/.66;p.lz=.20;p.rz=-.18;p.rw=-.7;p.sx=.12;p.cy=-.55-.06*k;p.ny=.50;p.nx=.06;right(p,-.62-.12*k,.62,.30,.2);left(p,.95,.12,.30)},
 heitto(p,{m,t}){const k=ramp(0,.20,t),r=ramp(.75,1.5,t);p.hy-=(.045+.05*k*(1-r))*m.L/.66;p.lz=.20+.12*k*(1-r);p.rz=-.18;p.rp=.7*k*(1-r);p.sx=.12+.22*k*(1-r);p.cy=lerp(-.55,.62,k)*(1-r);p.ny=lerp(.5,-.35,k)*(1-r);right(p,lerp(-.62,1.55,k)*(1-r)+.1*r,lerp(.62,.15,k),.18,.2);left(p,lerp(.95,-.55,k)*(1-r),.45,.4);p.mouth=1+1.4*k*(1-r)},
 pari(p,{m,b}){const y=m.L+m.H,a=S(b/4);p.ly=.085*max(0,S(b/2));p.ry=.085*max(0,-S(b/2));p.lz=.05*S(b/2);p.rz=-.05*S(b/2);p.hy-=.03*dip(b);p.hrz=.05*a;p.sz=-.06*a;p.nz=.07*a;p.nx=-.04;p.mouth=1.6+.5*abs(a);Object.assign(p,{Lx:.40,Ly:y*.86+.04*a,Lz:.40,Lw:1,Rx:-.14,Ry:y*.66,Rz:.52,Rw:1})},
 pari2(p,{m,b}){const y=m.L+m.H,a=S(b/4);p.ry=.085*max(0,S(b/2));p.ly=.085*max(0,-S(b/2));p.rz=.05*S(b/2);p.lz=-.05*S(b/2);p.hy-=.03*dip(b);p.hrz=-.05*a;p.sz=.06*a;p.nz=-.07*a;p.nx=-.08;p.mouth=1.7+.6*abs(a);Object.assign(p,{Rx:-.40,Ry:y*.90-.04*a,Rz:.40,Rw:1,Lx:.16,Ly:y*.86,Lz:.44,Lw:1})},
 poi(p,{b}){dances.aallot(p,{b});arms(p,1.4,.9,.5);p.alf+=.6*S(b/2);p.arf+=.6*S(b/2+.5);p.alo+=.4*C(b/2);p.aro+=.4*C(b/2+.5)}
};
export const moves={...idles,...talks,...dances,...chores,kuva(p){arms(p,.06,.13,.22)}}; // kuva: suorassa ja katse eteen muotokuvaa varten
const GRIP=new Set(['kuvaa','tahtaa','heitto','pari','pari2']); // kädet ovat varatut: oma esine ei ohjaa niitä
const HOLD={tuoppi:[.24,.12,1.33],kuppi:[.30,.05,1.28],puhelin:[.36,.02,1.35],kirje:[.2,.1,1.2],kori:[.12,.26,1.36],keppi:[.18,.16,1.30],onki:[.30,.10,.62],harava:[.35,.12,1.5],luuta:[.35,.12,1.5],lapio:[.35,.12,1.5],kauha:[.2,.15,1.3],sieni:[.4,.08,1.25],laulukirja:[.45,-.05,1.25],mikki:[.55,.02,1.75],lankakerä:[.3,0,1.35],vihta:[.2,.2,1.2]};

const A=new T.Vector3(),B=new T.Vector3(),K=new T.Vector3(),pole=new T.Vector3(),dir=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),E=new T.Euler();
export function mover(body,m,r){
 const {bone,inner}=body,P={},Q={},O={},k=pick(3,r.seed||1),gait=typeof r.gait==='object'?r.gait:gaits[r.gait]||{},idle=r.idle||['seiso','katselu',['puuska','kädetristissä','taskut','tahti'][floor(k*4)],'raapii','venytys'],talk=r.talk||Object.keys(talks);
 const all=Object.keys(dances),dance=r.dances||[0,1,2,3].map(i=>all[floor(pick(i+7,r.seed||1)*all.length)]),stoop=r.stoop||0;
 const x={m,r:{...r,gait},t:k*20,b:0,v:0,c:0,k,gait};
 let now=null,old=null,mix=1,fade=.25,pace=1,clock=k*20,hair=0,hairV=0,tipA=0,tipV=0,yLast=0,up=0,sway=0,last=null;
 const reach={L:null,R:null};
 const write=(o,layer)=>{rest(o,m,x.r);x.t=layer.t;layer.fn(o,x);if(r.hold&&layer.free!==false)for(const s of['L','R']){const h=HOLD[r.hold[s]];if(h){const a=s==='L'?'al':'ar';o[a+'f']=h[0]+.12*(o[a+'f']-.06);o[a+'o']=h[1];o[a+'e']=h[2];o[a+'t']=0;o[a+'h']=0}}return o};
 function play(name,time=.25,free){const fn=name==='walk'?walk:moves[name]||idles.seiso;if(now&&now.name===name)return;old=now;now={name,fn,t:0,free};mix=old&&time>0?0:1;fade=time||1}
 function limb(up,low,end,side,target,pole,front,lenA,lenB,w,rootQ,origin){ // käsi pisteeseen
  A.set(side*m.sx,m.sy-m.bones.chest[2],0).applyQuaternion(rootQ).add(origin);B.copy(target);const want=B.clone();hinge(A,B,lenA,lenB,pole,K);
  q3.copy(rootQ).invert();aim(dir.subVectors(K,A),front,q1);q2.copy(q3).multiply(q1);bone[up].quaternion.slerp(q2,w);
  aim(dir.subVectors(B,K),front,q2);q1.invert().multiply(q2);bone[low].quaternion.slerp(q1,w);return want;
 }
 const chestQ=new T.Quaternion(),chestP=new T.Vector3(),hipsQ=new T.Quaternion(),aimAt=new T.Vector3();
 function apply(p){
  const h=bone.hips,R=h.userData.rest;
  h.position.set(R.x+p.hx,R.y+p.hy,R.z+p.hz);h.quaternion.setFromEuler(E.set(p.hrx,p.hry,p.hrz,'YXZ'));hipsQ.copy(h.quaternion);
  bone.spine.quaternion.setFromEuler(E.set(p.sx+stoop*.55,p.sy,p.sz,'YXZ'));bone.chest.quaternion.setFromEuler(E.set(p.cx+stoop*.45,p.cy,p.cz,'YXZ'));
  bone.neck.quaternion.setFromEuler(E.set(p.nx*.35-stoop*.35,p.ny*.35,p.nz*.35,'YXZ'));bone.head.quaternion.setFromEuler(E.set(p.nx*.65-stoop*.55,p.ny*.65,p.nz*.65,'YXZ'));
  inner.rotation.y=p.turn;
  for(const [s,o,g] of[['l','L',1],['r','R',-1]]){
   let f=p['a'+s+'f'],out=p['a'+s+'o'],e=p['a'+s+'e'];if(up>0){const l=up*(o==='L'||r.hold?.R===undefined?1:.0+1);f=lerp(f,2.75,l);out=lerp(out,.28+g*sway,l);e=lerp(e,.28,l)}
   bone['arm'+o].quaternion.setFromEuler(E.set(-f,g*p['a'+s+'t'],g*out,'ZXY'));bone['fore'+o].quaternion.setFromEuler(E.set(-max(0,e),0,0,'XYZ'));bone['hand'+o].quaternion.setFromEuler(E.set(-p['a'+s+'h'],0,0,'XYZ'));
   // Jalka: lonkasta nilkkaan.
   A.set(g*m.hx,0,0).applyQuaternion(hipsQ).add(h.position);const t=p[s+'p'],yaw=p[s+'w'];
   B.set(p[s+'x'],p[s+'y']+m.ankle+.115*sin(max(0,t))+.05*sin(max(0,-t)),p[s+'z']-.035*sin(max(0,t)));
   pole.set(sin(yaw)*.9+g*.06,0,cos(yaw)).normalize();hinge(A,B,m.L-m.knee,m.knee-m.ankle,pole,K);
   aim(dir.subVectors(K,A),pole,q1);q3.copy(hipsQ).invert();bone['leg'+o].quaternion.copy(q3).multiply(q1);
   aim(dir.subVectors(B,K),pole,q2);bone['shin'+o].quaternion.copy(q1).invert().multiply(q2);
   bone['foot'+o].quaternion.copy(q2.invert()).multiply(q0.setFromEuler(E.set(t,yaw,0,'YXZ')));
  }
  if(p.Lw>.01||p.Rw>.01||reach.L||reach.R){
   chestP.copy(bone.spine.position).applyQuaternion(hipsQ).add(h.position);chestQ.copy(hipsQ).multiply(bone.spine.quaternion);
   chestP.add(aimAt.copy(bone.chest.position).applyQuaternion(chestQ));chestQ.multiply(bone.chest.quaternion);
   for(const [o,g] of[['L',1],['R',-1]]){const e=reach[o],w=e?e.w??1:p[o+'w'];if(!(w>.01))continue;
    aimAt.set(e?e.x:p[o+'x'],e?e.y:p[o+'y'],e?e.z:p[o+'z']);pole.set(g*.55,-.8,-.55).normalize();limb('arm'+o,'fore'+o,'hand'+o,g,aimAt,pole.clone(),new T.Vector3(-g*.3,.5,.8),m.up,m.fore,min(1,w),chestQ,chestP)}
  }
  const wide=clamp(p.lids,1,1/(r.eyes?.sleepy??.42));bone.lids.rotation.x=(max(wide,blink())-1)/shut*close;speak(p.mouth-1);
 }
 // Suu vaihtaa muotoa ilman liukua: puheessa yhdeksän kertaa sekunnissa, muuten sen mukaan, kuinka auki suu on (folk.js: SPEAK).
 const SUU=['A','E','O'],SIGH={steam:1,fish:1,sauna:1};let said='';
 function speak(o){
  let s='',name=now?.name;if(o>.22){const q=pick(floor(clock*9),k+5);s=talks[name]?(q<.2?'':q<.5?'A':q<.8?'E':'O'):SIGH[name]?'O':o>1.15?'A':'E'}
  if(s!==said){said=s;bone.mouth.scale.setScalar(s?0:1);for(const n of SUU)bone['suu'+n].scale.setScalar(n===s?1:0)}
  if(s==='A')bone.suuA.scale.y=clamp(.62+.2*o,.7,1.08);
 }
 for(const n of SUU)bone['suu'+n].scale.setScalar(0);
 // Luomi: lids 1 = lepo, 1/sleepy = kiinni. Kiertokulma riippuu siitä, kuinka auki silmä on (folk.js: E0).
 const shut=1/(r.eyes?.sleepy??.42)-1,close=Math.asin(max(-.6,min(.8,1.10-1.85*(r.eyes?.sleepy??.36))))+.62;
 const blink=()=>{const q=fr(clock/(3.1+k*2)+k);return q>.965?1/(r.eyes?.sleepy??.42):1};
 // Hiukset ja hatun kärki laahaavat perässä jousella.
 function dangle(dt,p){
  if(dt<=0)return;const y=p.hy,vel=clamp((y-yLast)/dt,-3,3);yLast=y;const push=-.16*vel-.05*min(6,x.v)-.6*(p.sx+p.cx)*.4;
  hairV+=((push-hair)*70-hairV*7.5)*dt;hair=clamp(hair+hairV*dt,-.7,.55);tipV+=((push*1.5-tipA)*46-tipV*4.6)*dt;tipA=clamp(tipA+tipV*dt,-.8,.8);
  bone.tail.rotation.set(-hair*.8-(p.nx+p.sx)*.35,0,-p.nz*.7-p.sz*.4);bone.tip.rotation.set(tipA*.7,0,-p.nz*.9);bone.chin.rotation.set(-hair*.5-(p.nx+p.sx+p.cx)*.45,0,-p.nz*.6);
 }
 function step(dt,speed=0,gesture=null,phase=0,beat){
  clock+=dt;pace=1;x.v=speed/(r.scale||1);x.b=beat??x.b+dt*1.6;
  if(speed>0&&gesture!=='ride'){
   const run=running(x.v,m.L);x.c+=x.v*dt/strideOf(x.v,m.L,run,gait.step||1);play('walk',.18);
  }else{
   if(gesture==='ride')x.c+=x.v*dt/3.1;
   let name=gesture;
   if(gesture==='dance'){const n=floor(x.b/8+phase*4);name=dance[floor(pick(n,(r.seed||1)+.37)*dance.length)]}
   else if(gesture==='talk')name=talk[floor(pick(floor(clock/4.5),k+2)*talk.length)];
   else if(!moves[gesture]){name=r.job&&gesture!=='lepo'&&pick(floor(clock/9),k+4)<.82?r.job:idle[floor(pick(floor(clock/(5.5+3*k)),k+1)*idle.length)]}
   play(name,gesture==='dance'?.28:.45,name===r.job||GRIP.has(name)||gesture==='dance'&&name!=='seinäruusu'?false:undefined);
  }
  now.t+=dt;if(old)old.t+=dt;mix=min(1,mix+dt/fade);
  write(P,now);
  if(mix<1&&old){write(Q,old);const w=ease(mix);
   // Pyörivä tanssi purkautuu lyhintä tietä.
   Q.turn=P.turn+Math.atan2(sin(Q.turn-P.turn),cos(Q.turn-P.turn));for(const i of KEYS)O[i]=lerp(Q[i],P[i],w);apply(O);dangle(dt,O);last=O}
  else{old=null;apply(P);dangle(dt,P);last=P}
 }
 // Ilme valokuvaa varten: silmät kiinni tai suu puheasennossa ('A','E','O').
 function face(eyes,s=''){bone.lids.rotation.x=eyes?(1/(r.eyes?.sleepy??.42)-1)/shut*close:0;bone.mouth.scale.setScalar(s?0:1);for(const n of SUU)bone['suu'+n].scale.setScalar(n===s?1:0);said=null}
 return {step,play,reach,face,lift(n,s=0){up=n;sway=s},get motion(){return now?.name},get pose(){return last},get cycle(){return x.c},dance};
}
