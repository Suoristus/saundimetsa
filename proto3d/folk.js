// Metsänväki: yksi hahmopohja, josta tehdään kaikki kylän, keikkojen ja festivaalin ihmiset.
// Resepti (olio) → vartalo, kasvot, karvat, vaatteet, päähine ja tavarat. Liikkeet ovat moves.js:ssä, valmiit henkilöt folk-cast.js:ssä.
// Mitat metreinä, kasvot kohti +z, vasen käsi +x. Väri uv(c) hehkuu UV-valossa, lit(c) aina.
import * as T from './lib/three.module.js';
import {geo as full,seeded,dense} from './astra-kit.js';
import {uv,lit,tone,blend,ink,RAIN,sew,wake,freeze,keep,drop} from './puppet.js';
import {mover} from './moves.js';

const {sin,cos,PI,abs,min,max,floor,sqrt,hypot,atan2}=Math,TAU=PI*2;
const step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerp=(a,b,k)=>a+(b-a)*k;
// Säde korkeuden mukaan: [[v,arvo],…] pehmeästi välipisteiden läpi.
const curve=pts=>v=>{let i=1;while(i<pts.length-1&&v>pts[i][0])i++;const [a,p]=pts[i-1],[b,q]=pts[i];return lerp(p,q,step(a,b,v))};
export {RAIN};

export const builds={
 normi:   {leg:.66,torso:.50,head:.245,sh:.20,hip:.155,waist:.145,chest:.17,belly:.01,limb:1},
 hintelä: {leg:.72,torso:.50,head:.235,sh:.17,hip:.125,waist:.105,chest:.135,belly:0,limb:.8},
 honkkeli:{leg:.90,torso:.56,head:.225,sh:.185,hip:.13,waist:.11,chest:.14,belly:0,limb:.82},
 tukeva:  {leg:.58,torso:.54,head:.255,sh:.235,hip:.205,waist:.225,chest:.215,belly:.06,limb:1.18},
 pallo:   {leg:.42,torso:.56,head:.25,sh:.215,hip:.25,waist:.30,chest:.235,belly:.08,limb:1.12},
 karhu:   {leg:.62,torso:.62,head:.25,sh:.30,hip:.19,waist:.215,chest:.27,belly:.03,limb:1.4},
 päärynä: {leg:.60,torso:.48,head:.245,sh:.175,hip:.235,waist:.165,chest:.16,belly:.01,limb:.98},
 mummo:   {leg:.44,torso:.46,head:.25,sh:.18,hip:.21,waist:.20,chest:.185,belly:.03,limb:.95},
 teini:   {leg:.62,torso:.42,head:.24,sh:.16,hip:.125,waist:.115,chest:.135,belly:0,limb:.78},
 lapsi:   {leg:.36,torso:.33,head:.24,sh:.132,hip:.112,waist:.115,chest:.12,belly:.015,limb:.74}
};
export const faces={pyöreä:{w:1,l:1,j:.14},pitkä:{w:.87,l:1.15,j:.24},kantti:{w:.98,l:1.03,j:-.06},muna:{w:.95,l:1.08,j:.36},nauris:{w:1.07,l:.93,j:.04}};
export const noses=['peruna','pitkä','nappi','koukku','leveä'];
export const hairs=['short','long','dreads','mullet','mohawk','pigtails','bald','bun','slicked','bob','kihara','afro','siili','pystö','munkki','puolidreadit'];
export const beards=['lyhyt','pitkä','letti','viikset','mursu','pukki','sänki'];
export const hats=['wiz','beanie','cap','sauna','fur','band','crown','tophat','police','kärpässieni','sarvet','olki','lieri','huppu','huivi','otsalamppu','kypärä','tonttu'];
export const tops={ // hiha 0–1, helma metreinä lantiosta alas, väljyys
 tee:{hiha:.42,helma:.05,puff:1.06},huppari:{hiha:1,helma:.05,puff:1.15},flanelli:{hiha:1,helma:.10,puff:1.10,auki:1},villapaita:{hiha:1,helma:.07,puff:1.14,kaulus:1},
 liivi:{hiha:0,helma:.04,puff:1.12,auki:1},takki:{hiha:1,helma:.30,puff:1.13,auki:1,kaulus:1},tuulipuku:{hiha:1,helma:.05,puff:1.22,kaulus:1},mekko:{hiha:.42,helma:.40,puff:1.04},
 haalari:{hiha:.42,helma:0,puff:1.05},poncho:{hiha:.5,helma:.02,puff:1.05},paljas:{hiha:0,helma:0,puff:1}
};
// Kuosit piirtää puppet.js: ink.
export const patterns=['sileä','raita','pallo','tasku','spiraali','ruutu','norja','siksak','solmu','sieni','silmä','raidat','maasto','kukka','huomio'];
export const pants=['suora','pussi','leveä','shortsi','trikoo','hame','pyyhe'];
export const shoes=['tossu','kumisaapas','maihari','villasukka','paljas','huopikas','sandaali'];

// ---- mitat ja luut
export function measure(r){
 const b={...builds.normi,...(typeof r.body==='object'?r.body:builds[r.body]||{})},L=b.leg,H=b.torso,y=L+H,arm=(L+H)*.385*(r.arm||1);
 const up=arm*.52,fore=arm*.48,ankle=.085,knee=ankle+(L-ankle)*.5,R=b.head,hx=max(.075,b.hip*.55),sx=b.sh+.02,sy=y-.065;
 const cy=y+.045+R*.9,cz=.015;
 return {...b,L,H,y,up,fore,ankle,knee,R,hx,sx,sy,cy,cz,bones:{
  hips:[null,0,L,0],spine:['hips',0,L+H*.28,0],chest:['spine',0,L+H*.6,0],neck:['chest',0,y-.01,0],head:['neck',0,y+.045,.005],
  lids:['head',0,cy+R*.07,cz+R*(.955-(r.eyes?.size||.235))],mouth:['head',0,cy-R*.42,cz+R*.86],...Object.fromEntries(Object.keys(SPEAK).map(n=>['suu'+n,['head',0,cy-R*.42,cz+R*.86]])),tail:['head',0,cy-R*.35,cz-R*.75],tip:['head',0,cy+R*1.3,cz],chin:['head',0,cy-R*.75,cz+R*.62],
  armL:['chest',sx,sy,0],foreL:['armL',sx,sy-up,0],handL:['foreL',sx,sy-up-fore,0],armR:['chest',-sx,sy,0],foreR:['armR',-sx,sy-up,0],handR:['foreR',-sx,sy-up-fore,0],
  legL:['hips',hx,L,0],shinL:['legL',hx,knee,0],footL:['shinL',hx,ankle,0],legR:['hips',-hx,L,0],shinR:['legR',-hx,knee,0],footR:['shinR',-hx,ankle,0]
 }};
}

let base=1,fine=1; // 1 = tarkka, .7 = puhelin, .45 = monistettava takarivi
export const setFine=k=>{if(k!==.45)base=k;fine=k},gauge=()=>base;
const rough=()=>fine<.6,hd=()=>dense.k>1,few=n=>rough()?max(4,Math.ceil(n*.5)):Math.round(n*dense.k);
// Lähikuva: sama hahmo tiheämmällä verkolla (muotokuvat, proto3d/kuvaamo.js).
export function closeUp(make){const k=dense.k,f=fine;dense.k=2;fine=1;try{return make()}finally{dense.k=k;fine=f}}
const geo={box:full.box,ball:(d=1)=>full.ball(rough()?max(0,d-1):hd()?min(4,d+2):d),cyl:(t,n=8)=>full.cyl(t,n<7&&!rough()?n:few(n)),ring:(r,n=16,arc)=>full.ring(r,few(n),arc,hd()?10:5),disc:(n=16)=>full.disc(few(n)),dome:(n=9)=>full.dome(few(n),hd()?10:4)};
const GROW=1.12; // kylän ovet ja talot on mitoitettu vähän isommalle väelle
const loft=(k,ring,nu,nv,color,a=0,b=1)=>k.sheet(max(6,Math.round(nu*fine)),rough()?max(1,Math.ceil(nv*.5)):nv,(u,v)=>{const [x,y,z,rx,rz]=ring(v),p=TAU*(a+(b-a)*u);return[x+rx*sin(p),y,z+rz*cos(p)]},color);

// ---- vaatteet ja vartalo
function torso(on,r,m){
 const t=tops[r.top.type]||tops.tee,skin=r.skin,[A,B,C]=r.top.colors,bare=r.top.type==='paljas',bib=r.top.type==='haalari',under=r.top.under||0xe9e4d6;
 const pantColor=r.legs.type==='hame'||r.legs.type==='pyyhe'?r.legs.color:r.legs.color;
 const spine=(x,y)=>y<m.L+m.H*.3?['hips','spine',step(m.L-.02,m.L+m.H*.3,y)]:y<m.L+m.H*.62?['spine','chest',step(m.L+m.H*.3,m.L+m.H*.62,y)]:['chest','neck',step(m.y-.05,m.y+.03,y)*.6];
 const width=curve([[0,m.hip*.62],[.16,m.hip],[.42,m.waist],[.74,m.chest],[.90,m.sh*.86],[1,.075]]),depth=curve([[0,m.hip*.6],[.16,m.hip*.92],[.42,m.waist*.92],[.74,m.chest*.82],[.90,m.chest*.62],[1,.07]]);
 const lo=m.L-.10,hi=m.y+.005,at=v=>lo+(hi-lo)*v,k=on(spine),waist=(m.L+m.H*.10-lo)/(hi-lo),print=ink(k,r.top.pattern,[r.top.pattern==='huomio'?uv(A):A,B,C],r.seed,(u,v)=>[u,(v-waist)/(1-waist)]);
 const front=(u,v)=>t.auki&&min(u,1-u)<.075+.05*v,skinny=(u,v)=>v>.955||r.top.type==='tee'&&v>.93;
 // Vatsa pullistaa vain etupuolta.
 const ring=(v,puff,extra=0)=>[0,at(v),-.012+m.belly*.4*sin(PI*min(1,max(0,(v-.05)/.75))),(width(v)+extra)*puff,(depth(v)+extra+m.belly*.75*sin(PI*min(1,max(0,(v-.05)/.75))))*puff];
 loft(k,v=>ring(v,v>waist&&v<.95&&!bare?t.puff:1),24,17,(u,v)=>{
  if(v<waist)return bare&&v>waist*.55?skin:v>waist-.055&&!bare&&r.belt!==0?(min(u,1-u)<.035?0xe0c060:r.belt||0x3a2a20):pantColor;
  if(bare||r.top.napa&&v<waist+r.top.napa)return skin;if(skinny(u,v))return t.kaulus?tone(A,.85):skin;
  if(bib)return min(u,1-u)<.13&&v<.74||v<.42?r.legs.color:v<.95&&abs(min(u,1-u)-.12)<.03?r.legs.color:print;
  return front(u,v)?under:print;
 });
 loft(on('neck'),v=>[0,m.y-.03+.10*v,.004,.062*m.limb**.5,.06*m.limb**.5],10,2,skin);
 // Helma roikkuu lantiolta. Pitkä helma seuraa kumpaakin reittä.
 const drop=r.top.hem??t.helma;
 if(!bare&&drop>.01){
  const top=m.L+m.H*.2,end=m.L-drop,long=drop>.15,flare=r.top.type==='mekko'?.13:long?.05:.012,kk=on((x,y)=>{const w=long?step(m.L-.02,end-.1,y)*min(1,abs(x)/(m.hx*.8))*.75:0;return['hips',x>0?'legL':'legR',w]}),hem=ink(kk,r.top.pattern,[A,B,C],r.seed,(u,v)=>[u,(lerp(top,end,v)-at(waist))/(hi-at(waist))]);
  loft(kk,v=>{const q=v*v;return[0,lerp(top,end,v),.004+m.belly*.32*(1-v),(lerp(width(.3),m.hip,min(1,v*2))+.014)*t.puff+flare*q,(lerp(depth(.3)+m.belly*.6,m.hip*.95+m.belly*.3,min(1,v*2))+.014)*t.puff+flare*q]},24,long?7:3,
   (u,v)=>v>(long?.9:.72)?tone(r.top.pattern==='kukka'?B:A,.74):t.auki&&min(u,1-u)<.075?(v<.35?under:pantColor):hem);
 }
 const c=on('chest'),X=m.sh,Y=m.y,D=depth(.76)*t.puff;
 if(t.kaulus)loft(on('neck'),v=>[0,Y-.035+.075*v,.004,.105-.012*v,.098-.012*v],12,2,tone(B,.95));
 if(r.top.type==='huppari'){
  if(r.hat?.type!=='huppu'){c.put(geo.ring(.36,12),A,0,Y-.015,-.045,[.125,.115,.13],PI/2-.35);c.put(geo.ball(1),tone(A,.86),0,Y-.05,-.115,[.12,.10,.075])}
  const p=on(spine);p.sheet(6,2,(u,v)=>{const w=(u-.5)*.95*m.waist*1.5,q=lerp(.36,.53,v);return[w*(1-.25*v),at(q),ring(q,t.puff)[2]+ring(q,t.puff)[4]*sqrt(max(.1,1-(w/(width(q)*t.puff))**2))+.016]},tone(A,.8));
  for(const s of[-1,1])c.beam(0xf0ead8,[s*.035,Y-.04,D*.72],[s*.04,Y-.16,D*1.03],.008,1,4);
 }
 if(r.top.type==='poncho'){const w=on((x,y)=>['chest',x>0?'armL':'armR',min(.6,step(X*.7,X*1.9,abs(x)))]);loft(w,v=>[0,lerp(Y+.02,m.L+m.H*.12,v),0,lerp(.09,X+.17,sqrt(v)),lerp(.085,m.chest+.10,sqrt(v))],28,9,(u,v)=>v>.93?((floor(u*28)%2)?B:C):v>.66&&v<.8?((floor(u*28)+floor(v*30))%2?B:uv(C)):v>.4&&v<.47?B:A)}
 if(r.top.type==='flanelli'||r.top.type==='takki')for(const s of[-1,1])c.box(tone(A,.8),s*.055,Y-.06,D*.62,.05,.09,.02,-.5,0,s*.5);
 if(r.top.type==='liivi')for(const s of[-1,1])c.box(tone(A,.72),s*X*.52,m.L+m.H*.68,D*.97,.075,.065,.03);
}
function limbs(on,r,m){
 const t=tops[r.top.type]||tops.tee,plainArm=['ruutu','raidat','siksak','solmu','maasto','kukka','norja','huomio'].includes(r.top.pattern),bare=r.top.type==='paljas';
 const P=r.legs,skin=r.skin,q=m.limb;
 for(const s of[1,-1]){
  const S=s>0?'L':'R',x=s*m.sx,elbow=m.sy-m.up,wrist=elbow-m.fore,len=m.up+m.fore,k=on((_,y)=>y>elbow+.09?['arm'+S,'chest',step(m.sy-.02,m.sy+.09,y)*.35]:['arm'+S,'fore'+S,step(elbow+.05,elbow-.05,y)]);
  const hiha=r.top.sleeve??(r.top.type==='liivi'||r.top.type==='haalari'?.42:t.hiha),base=r.top.type==='liivi'?r.top.under||0xe9e4d6:r.top.type==='haalari'?r.top.colors[0]:r.top.colors[0],loose=t.puff;
  const col=plainArm&&r.top.type!=='liivi'?ink(k,r.top.pattern,r.top.colors,r.seed+s+1,(u,v)=>[u*.45+.28,1-v*(cuff?1.05:.5)]):base,plain=typeof base==='number'?base:0,cuff=hiha>.9;
  loft(k,v=>{const w=q*lerp(.056,.036,v)*(hiha>0&&v<.2?.72:1);return[x,m.sy+.045-v*(len+.045),0,w,w]},9,10,skin);
  if(hiha>0){
   loft(k,v=>{const w=(v<.01?.3:1)*q*(lerp(.066,cuff?.056:.062,v)*(.55+.45*loose))+(cuff?.012*sin(PI*min(1,v*1.02)):0)+(v>.94&&cuff?-.008:0);return[x,m.sy+(v<.01?.066:.055)-v*(len*hiha+.05),0,w,w*1.04]},11,cuff?12:8,(u,v)=>cuff&&v>.92?tone(plain,.76):col);
   on('arm'+S).put(geo.ball(1),plain,x-s*.014,m.sy+.004,0,[q*.064*(.55+.45*loose),q*.066,q*.066*(.55+.45*loose)]);
  }else if(bare||r.top.type==='liivi')on('arm'+S).put(geo.ball(1),bare?skin:base,x-s*.012,m.sy+.01,0,q*.07);
  // Isot kädet: kämmen, sormet ja peukalo.
  const h=on('hand'+S),hs=.9+.12*q,mitt=r.gloves;
  h.put(geo.ball(1),mitt||skin,x,wrist-.045*hs,.004,[.036*hs,.052*hs,.046*hs]);
  if(mitt){h.put(geo.ball(1),mitt,x,wrist-.095*hs,.004,[.032*hs,.045*hs,.042*hs]);h.put(geo.cyl(.86,8),tone(mitt,1.35),x,wrist+.005,0,[.043*hs,.05,.043*hs])}
  else for(let i=0;i<3;i++)h.beam(tone(skin,.97),[x,wrist-.075*hs,(i-1)*.026*hs],[x-s*.010,wrist-.128*hs,(i-1)*.03*hs+.006],.0165*hs,.75,5);
  h.beam(mitt||skin,[x-s*.008,wrist-.04*hs,.034*hs],[x-s*.02,wrist-.088*hs,.068*hs],.017*hs,.8,5);
  // Jalka: housut, polvi ja kenkä.
  const X=s*m.hx,top=m.L+.035,leg=on((_,y)=>y>m.knee+.1?['leg'+S,'hips',step(m.L-.09,m.L+.05,y)*.75]:['leg'+S,'shin'+S,step(m.knee+.065,m.knee-.065,y)]);
  const thigh=max(.075,m.hip*.56),low=m.ankle-.025,span=top-low,shape={suora:[[0,thigh],[.5,.078*q],[1,.066*q]],pussi:[[0,thigh*1.05],[.4,.115*q],[.78,.115*q],[.93,.055*q],[1,.055*q]],leveä:[[0,thigh],[.45,.08*q],[1,.135*q]],shortsi:[[0,thigh*1.03],[1,.095*q]],trikoo:[[0,thigh*.92],[.5,.062*q],[1,.045*q]]}[P.type];
  const [pa,pb,pc]=[P.color,P.second||tone(P.color,1.5),P.third||0xffd84a],pp=ink(leg,P.pattern,[pa,pb,pc],r.seed+3,(u,v)=>[u*.5+.25,1-v]);
  if(!shape||P.type==='shortsi'||P.type==='trikoo'&&r.shoes.type==='paljas')loft(leg,v=>[X,lerp(top,m.ankle-.02,v),0,lerp(thigh*.8,.04*q,sqrt(v)),lerp(thigh*.8,.043*q,sqrt(v))],9,9,P.tights||skin);
  if(shape){const c=curve(shape),end=P.type==='shortsi'?m.knee-.01:P.type==='leveä'?.022:low;loft(leg,v=>[X,lerp(top,end,v),P.type==='leveä'?.012*v:0,c(v),c(v)*1.05],12,12,(u,v)=>P.stripe&&abs(u-(s>0?.25:.75))<.06?P.stripe:P.type==='pussi'&&v>.93?tone(pa,.7):P.patch&&s>0&&v>.42&&v<.6&&min(u,1-u)<.12?P.patch:pp)}
  shoe(on,r,m,S,s,X);
 }
 if(P.type==='hame'||P.type==='pyyhe'){
  const end=P.type==='hame'?m.L*(P.long||.42):m.L*.5,k=on((x,y)=>['hips',x>0?'legL':'legR',step(m.L,end-.05,y)*min(1,abs(x)/(m.hx*.8))*.8]),pp=ink(k,P.pattern,[P.color,P.second||tone(P.color,1.5),P.third||0xffd84a],r.seed+3,(u,v)=>[u,1-v]),f=P.type==='hame'?.14:.03;
  loft(k,v=>[0,lerp(m.L+m.H*.12,end,v),0,m.hip*1.04+f*v,m.hip*.98+m.belly*.5+f*v],26,8,(u,v)=>v>.9?P.second||tone(P.color,.7):P.type==='pyyhe'&&v>.7&&v<.8?0xe2504c:pp);
 }
}
function shoe(on,r,m,S,s,X){
 const f=on('foot'+S),{type,color:c,second:b=0xf4ecd8}=r.shoes,q=.86+.16*m.limb,z=.045,shaft=(top,w,color,n=5)=>loft(on((_,y)=>['foot'+S,'shin'+S,step(.075,.13,y)]),v=>[X,lerp(.05,top,v),-.004*(1-v),w*(1+.1*v),w*1.08*(1+.06*v)],11,n,color);
 const sole=(h,color,w=.062,l=.155)=>{f.put(geo.cyl(1,12),color,X,h/2,z,[w*q*1.1,h,l*q])},toe=(color,w,h,l,y=.05,dz=.035)=>f.put(geo.ball(2),color,X,y,z+dz,[w*q,h*q,l*q]);
 if(type==='kumisaapas'){sole(.026,0xf1e3b8);toe((x,y,zz)=>y<.036?0xf1e3b8:zz>.15?tone(c,1.2):c,.066,.052,.12);shaft(min(.31,m.knee-.02),.066*q,(u,v)=>v>.88?b:c,6)}
 else if(type==='maihari'){sole(.034,0x1b1820,.068);toe((x,y,zz)=>zz>.15?tone(c,1.35):c,.066,.054,.12);shaft(.22,.055*q,(u,v)=>v>.9?tone(c,1.5):min(u,1-u)<.09&&floor(v*10)%2?b:c)}
 else if(type==='villasukka'){toe((x,y,zz)=>zz>.14?0xd2473c:c,.058,.044,.12,.045);shaft(.24,.048*q,(u,v)=>v>.8?(floor(v*20)%2?0xd2473c:c):v>.62&&v<.72?0x3f7fb8:c,8)}
 else if(type==='huopikas'){sole(.03,0x6a4a30,.07);toe(c,.07,.058,.12);shaft(.27,.066*q,(u,v)=>v>.82?b:c)}
 else if(type==='paljas'||type==='sandaali'){toe(r.skin,.05,.036,.11,.036);for(let i=0;i<4;i++)f.put(geo.ball(0),r.skin,X+s*(i-1.6)*.022,.026,z+.142-.008*i*i*.5,.0165);if(type==='sandaali'){sole(.018,0x7a4a2c);f.box(c,X,.06,z+.05,.115*q,.014,.035);f.box(c,X,.075,z-.03,.11*q,.014,.03)}}
 else{sole(.032,b,.066);toe((x,y,zz)=>zz>.155?b:y>.062&&abs(x-X)<.026&&zz<.13?b:c,.062,.05,.12);f.put(geo.cyl(.9,9),c,X,.085,z-.05,[.055*q,.05,.065*q])}
}

// ---- pää
// Nenät: ylä- ja alareuna, korkeus, leveys, kärjen paikka ja pyöreys, tyven leveys ja korkeus (osuuksia pään säteestä).
const NOSE={peruna:{a:.12,b:-.30,h:.33,w:.205,t:.70,s:.24,w0:.075,h0:.055},pitkä:{a:.17,b:-.33,h:.45,w:.125,t:.76,s:.34,w0:.065,h0:.10},nappi:{a:.02,b:-.23,h:.175,w:.12,t:.58,s:.30,w0:.06,h0:.025},koukku:{a:.19,b:-.33,h:.33,w:.13,t:.60,s:.42,w0:.065,h0:.16,sag:.075},leveä:{a:.10,b:-.28,h:.23,w:.25,t:.70,s:.27,w0:.09,h0:.05}};
export const mouths=['hymy','virne','totinen','vino','avoin','irvi','kieli'],brows=['normi','ohuet','tuuheat','kulmikkaat','huolestuneet'];
function head(on,r,m){
 const {R,cy,cz}=m,f=faces[r.face]||faces.pyöreä,skin=r.skin,old=r.old,E=r.eyes||{},hi=!rough(),red=0xe8584a;
 const hump=(x,y,px,py,sx,sy)=>{const a=(abs(x)-px)/sx,b=(y-py)/sy;return Math.exp(-a*a-b*b)};
 // Pään pinta: p = kulma edestä, t = kulma päälaelta. Karvat ja lasit käyttävät samaa pintaa. Poskipäät, leuka ja otsa pullistuvat.
 const surf=(p,t,k=1,q=0)=>{let y=cos(t),s=sin(t),x=s*sin(p),z=s*cos(p);const low=max(0,-y);
  if(z>0)k+=(.045*hump(x,y,.50,-.24,.24,.2)+.05*hump(x,y,0,-.44,.34,.2)+.075*hump(x,y,0,-.84,.24,.13)+.025*hump(x,y,.3,.31,.26,.09))*min(1,z*3)-q*min(1,z*3);
  x*=f.w*(1-f.j*low**1.4);z*=1-.10*low+(z<0?.05*(1-low):0);return[x*R*k,cy+y*R*f.l*k,cz+z*R*k]};
 const spot=surf,skinAt=(p,t)=>{const y=cos(t),x=sin(t)*sin(p);return surf(p,t,1,.10*hump(x,y,.37,.07/f.l,.21,.17)+.028*hump(x,y,0,-.63,.26,.055)+.03*hump(x,y,.84,.22,.18,.3))};
 // Piste kasvojen pinnalla: x sivulle ja y ylös pään säteinä.
 const on2=(x,y,k=1)=>{const c=max(-.99,min(.99,y/f.l)),t=Math.acos(c),low=max(0,-c),q=max(-.99,min(.99,x/(sin(t)*f.w*(1-f.j*low**1.4))));return surf(Math.asin(q),t,k)};on2.R=R;
 const h=on('head'),stubble=r.beard?.type==='sänki',blush=.20+.35*(r.rosy??.26);
 // Verkko on tihein kasvojen kohdalla, sauma jää takaraivolle.
 h.sheet(Math.round(28*fine),Math.max(9,Math.round(19*fine)),(u,v)=>{const w=2*u-1;return skinAt(PI*(.52*w+.48*w*w*w),.02+v*(PI-.02))},(u,v,x,y,z)=>{
  const X=x/R,Y=(y-cy)/R,front=min(1,max(0,(z-cz)/R*2.2));let c=skin;
  if(front>0){c=blend(c,red,front*blush*hump(X,Y,.56,-.20,.25,.18));if(stubble)c=blend(c,r.beard.color,front*.34*step(-.16,-.34,Y)*step(1.02,.8,-Y));if(hi)c=tone(c,1-.09*front*hump(X,Y,.37,.02,.30,.20))}
  return tone(c,1-.13*step(-.55,-.95,Y));
 },hi);
 // Korvat: lehti, reuna, kuoppa ja nipukka.
 for(const s of[-1,1]){const [ax,ay,az]=spot(s*PI/2,PI*.54,1),q=R/.245,z=az-.012,pink=blend(skin,red,.22);h.put(geo.ball(1),pink,ax,ay,z,[.030,.072*q,.050*q],0,s*.35);
  if(hi){const C=[[.030,-.052],[.052,-.012],[.052,.034],[.020,.068],[-.022,.058],[-.038,.020]].map(([k,j])=>[ax+s*(.020+.10*k),ay+j*q,z-k*q*.86]);h.tube(tone(skin,1.04),C.reverse(),.0115*q,.0095*q,5,8);h.put(geo.ball(0),tone(pink,.72),ax+s*.019,ay+.012*q,z+.002,[.016,.036*q,.024*q],0,s*.35);h.put(geo.ball(0),blend(skin,red,.3),ax+s*.014,ay-.056*q,z+.012*q,[.016,.021*q,.017*q])}
  if(r.earring)h.put(geo.ring(.2,8),uv(r.earring),ax+s*.018,ay-.088,z+.012,.024,0,PI/2)}
 // Silmät: pallo kuopassa, värikalvo ja luomet. Yläluomi on oma luunsa ja kiertyy silmän päälle, kun hahmo räpyttää.
 const er=R*(E.size||.235),ex=R*.37,ey=cy+R*.07,ez=cz+R*.955-er,iris=E.color||0x5a3826,tilt=E.tilt||0;
 const E0=Math.asin(max(-.6,min(.8,1.10-1.85*(E.sleepy??.36)))),upper=a=>E0-.34*a*a+tilt*a,lower=a=>-.66+.30*a*a+tilt*a*.8;
 for(const s of[-1,1]){
  // a = −1 sisänurkka, 1 ulkonurkka; e = korkeuskulma
  const X=s*ex,at=(a,e,k)=>[X+er*k*sin(s*a*1.32)*max(.15,cos(e)),ey+er*k*sin(e),ez+er*k*cos(a*1.32)*cos(e)],px=X-s*er*(E.cross?.34:.07),lid=on('lids'),cover=blend(tone(skin,.95),E.shadow||skin,E.shadow?.6:0);
  if(hi)h.sheet(9,6,(u,v)=>at((2*u-1)*s*1.2,lerp(-1,1,v),1),0xfff9ee);else h.put(geo.ball(1),0xfff9ee,X,ey,ez,er);
  if(E.trip){for(let i=0;i<3;i++)h.put(geo.disc(10),uv(RAIN[(i*2+(s>0?0:3))%7]),px,ey-.002,ez+er*(1.02+.02*i),er*(.66-.19*i));h.put(geo.disc(7),0x14101c,px,ey-.002,ez+er*1.09,er*.15)}
  else{if(hi)h.put(geo.disc(18),tone(iris,.42),px,ey-er*.05,ez+er*.965,[er*.545,er*.57,er]);h.put(geo.ball(1),iris,px,ey-er*.05,ez+er*.89,[er*.47,er*.50,er*.165]);h.put(geo.ball(1),0x120d16,px,ey-er*.05,ez+er*.92,[er*.27,er*.29,er*.155]);
   h.put(geo.ball(0),lit(0xffffff),px+er*.19,ey+er*.18,ez+er*1.01,[er*.13,er*.14,er*.05]);if(hi)h.put(geo.ball(0),lit(0xd8e4ff),px-er*.17,ey-er*.24,ez+er*.995,[er*.06,er*.06,er*.04])}
  lid.sheet(hi?10:5,hi?7:4,(u,v)=>{const a=(2*u-1)*s;return at(a,lerp(upper(a),2.7,v),1.14)},cover);
  h.sheet(hi?10:5,hi?3:1,(u,v)=>{const a=(2*u-1)*s;return at(a,lerp(-1.75,lower(a),v),1.09)},(u,v)=>hi&&v>.66?blend(skin,red,.16):tone(skin,.97));
  if(hi){const edge=[-.94,-.5,0,.5,.96].map(a=>at(a,upper(a)+.03,1.16));lid.tube(E.lash?0x1d1420:tone(skin,.42),edge,.0045,E.lash?.0085:.0055,4,8)}
  if(E.lash)for(let i=0;i<3;i++){const a=.52+.24*i,A=at(a,upper(a)+.03,1.14);lid.beam(0x1d1420,A,[A[0]+s*er*(.16+.10*i),A[1]+er*(.26-.03*i),A[2]+er*.12],.0055,.35,3)}
  // Kulmat: kaari kulmaluun päällä.
  const bk=r.brows2||'normi',bw=(r.brow||1)*({ohuet:.6,tuuheat:1.65}[bk]||1),bc=old?0xe8e4da:r.brows||tone(r.hair.color&0xffffff,.75),wy=E.worry||bk==='huolestuneet'?.16:bk==='kulmikkaat'?-.10:0;
  const by=.07+er/R*(r.hat&&covers(r.hat.type)?1.06:1.36),B=[[.15,by+wy],[.30,by+.085+wy*.5],[.48,by+.075+(bk==='kulmikkaat'?.05:0)],[.65,by-.045-wy*.35]].map(([x,y])=>on2(s*x,y,1.018));
  h.tube(bc,hi?B:[B[0],B[2],B[3]],.0135*bw,.0055*bw,hi?6:4,hi?8:3);
  if(old&&hi)for(let i=0;i<2;i++)h.beam(tone(skin,.74),on2(s*.63,.05-.09*i,1.012),on2(s*.76,.09-.15*i,1.012),.0035,.4,3);
 }
 // Nenä on hahmon ryhti: selkä, kärki ja sieraimet samasta pinnasta.
 {const N=NOSE[r.nose]||NOSE.peruna,rosy=r.rosy??.26,prof=v=>(lerp(N.h0*step(0,.22,v),0,step(.45,.95,v))+N.h*Math.exp(-(((v-N.t)/N.s)**2)))*sqrt(max(0,1-step(.80,1,v)**2)),wide=v=>lerp(N.w0,N.w,step(.22,N.t+.08,v))*(v>.86?sqrt(max(.02,1-((v-.86)/.14)**2)):1);
  if(hi)nose(h,r,on2,rosy);
  else h.sheet(6,5,(u,v)=>{const a=(u-.5)*PI,y=lerp(N.a,N.b,v),x=wide(v)*sin(a),q=prof(v),wing=.035*N.w/.18*Math.exp(-(((v-.84)/.10)**2))*max(0,abs(sin(a))-.55)*2.2,p=on2(x+Math.sign(x)*wing,y-(N.sag||0)*step(.35,.8,v)*max(0,cos(a)),.985);p[2]+=R*q*max(0,cos(a))**.72;return p},(u,v)=>blend(skin,red,(.08+rosy)*step(.22,.72,v)*(.35+.65*sin(u*PI))))}
 mouth(on,r,on2,hi);
 if(old&&hi)for(const s of[-1,1])h.tube(tone(skin,.80),[on2(s*.25,-.17,1.008),on2(s*.36,-.30,1.010),on2(s*.40,-.46,1.006)],.0032,.0024,3,5);
 if(r.freckles)for(let i=0;i<10;i++){const s=i%2?1:-1,p=on2(s*(.34+.085*(i>>1)),-.13-.055*((i>>1)*2%3)-.02*(i%2),1.012);h.put(geo.ball(0),blend(skin,0x9a4a22,.5),...p,[.0068,.0068,.004])}
 if(r.paint)for(const s of[-1,1])for(let i=0;i<3;i++){const b=spot(s*(.62+.12*i),PI*(.56+.035*i),1.02);h.put(geo.ball(0),uv(RAIN[(i*2+(s>0?1:4))%7]),...b,.016-.002*i)}
 hair(on,r,m,surf);beard(on,r,m,surf);
}
// Nenä lähempää: selkä, pyöreä kärki, sieraimet ja niiden siivet savipalloina.
// tip = kärjen korkeus, r = kärjen säteet, out = kärjen etäisyys kasvoista, w = siiven [säde, sivulle], b = selän [paksuus, kohouma]. Mitat pään säteinä.
const CLAY={peruna:{tip:-.150,r:[.150,.135,.150],out:.115,w:[.078,.125],b:[.075,.04]},pitkä:{tip:-.205,r:[.108,.125,.150],out:.235,w:[.062,.098],b:[.070,.13]},nappi:{tip:-.120,r:[.098,.086,.095],out:.075,w:[.045,.080],b:[.050,.015]},koukku:{tip:-.225,r:[.098,.140,.125],out:.150,w:[.060,.098],b:[.080,.20]},leveä:{tip:-.150,r:[.150,.118,.135],out:.090,w:[.098,.165],b:[.090,.04]}};
function nose(h,r,on2,rosy){
 const N=CLAY[r.nose]||CLAY.peruna,{skin}=r,R=on2.R,red=0xe8584a,warm=blend(skin,red,.10+rosy*.62);
 const blob=(x,y,out,rx,ry,rz,top,low)=>{const p=on2(x,y,1);h.sheet(12,9,(u,v)=>{const a=u*TAU,t=PI*v;return[p[0]+R*rx*sin(t)*sin(a),p[1]+R*ry*cos(t),p[2]+R*(out+rz*sin(t)*cos(a))]},(u,v)=>blend(top,low,step(.15,.62,v)),true)};
 const [b,hump]=N.b,B=[[0,.13,-.02],[0,.02,hump*.62],[0,lerp(.02,N.tip,.55),lerp(hump,N.out,.5)],[0,N.tip+.02,N.out]].map(([x,y,o])=>{const p=on2(x,y,1);return new T.Vector3(p[0],p[1],p[2]+R*o)}),c=new T.CatmullRomCurve3(B);
 h.sheet(10,8,(u,v)=>{const p=c.getPoint(v),a=u*TAU,w=R*lerp(b*.9,N.r[0]*.80,step(.1,1,v));return[p.x+w*sin(a),p.y+w*.35*cos(a),p.z+w*.72*cos(a)-R*.03]},(u,v)=>blend(skin,warm,step(.45,1,v)),true);
 blob(0,N.tip,N.out,...N.r,blend(skin,warm,.55),warm);
 for(const s of[-1,1]){const [w,x]=N.w;blob(s*x,N.tip-N.r[1]*.30,N.out*.32,w,w*.86,w*1.05,blend(skin,warm,.4),warm);
  const p=on2(s*x*.62,N.tip-N.r[1]*.86,1);h.put(geo.ball(1),tone(warm,.42),p[0],p[1],p[2]+R*N.out*.62,[R*.034,R*.018,R*.045])}
}
// ---- suut: litteitä, selvärajaisia muotoja kasvojen pinnassa kuin leikkaa–liimaa-animaatiossa. Puhe vaihtaa muotoa napsahtaen (moves.js).
// Muoto: w puolileveys, up ja dn suuaukon ylä- ja alareuna (x = −1…1), top ja low hampaiden korkeus, kieli = kielen korkeus. Mitat pään säteinä.
const dome=(x,p=2,q=.5)=>max(0,1-abs(x)**p)**q,MY=-.40;
export const SPEAK={
 A:{w:.19,up:x=>.075*dome(x,3)-.01,dn:x=>-.235*dome(x),top:.062,kieli:.11},
 E:{w:.27,up:x=>.022+.035*x*x+.02*dome(x,4),dn:x=>.057-.165*dome(x,2.4,.62),top:.05,low:.032},
 O:{w:.098,up:x=>.07*dome(x),dn:x=>-.125*dome(x)}
};
const OPEN={
 virne:{w:.335,up:x=>-.035+.135*abs(x)**1.8,dn:x=>.10-.30*dome(x,2.2,.6),top:.085,kieli:.085},
 avoin:{w:.225,up:x=>-.015+.075*abs(x)**1.8,dn:x=>.06-.235*dome(x,2.2,.6),top:.05,kieli:.085},
 irvi:{w:.29,up:x=>.01+.06*x*x+.02*dome(x,6),dn:x=>.07-.20*dome(x,3.4,.55),top:1,rivi:1}
};
// Kiinni oleva suu: keskiviivan korkeus ja viivan paksuus
const LINE={hymy:[.25,x=>-.03+.085*abs(x)**1.9],totinen:[.17,x=>-.012+.004*x],vino:[.22,x=>x>0?-.02+.105*x**1.7:-.02+.012*x*x],suru:[.19,x=>.03-.085*abs(x)**1.9],kieli:[.25,x=>-.02+.08*abs(x)**1.9]};
function mouth(on,r,on2,hi){
 const kind=r.sad?'suru':r.mouth||'hymy',skin=r.skin,paint=r.eyes?.lash||r.lips?blend(skin,0xc02c48,r.lips??.62):0,dark=blend(0x2a0e14,skin,.10),hole=0x54121f,pink=0xe8647c,white=0xfffaf0;
 const strip=(k,n,x0,x1,hiY,loY,c,z)=>k.sheet(n,1,(u,v)=>{const x=-Math.cos(PI*u),X=lerp(x0,x1,(x+1)/2);return on2(X,MY+lerp(hiY(x,X),loY(x,X),v),z)},c);
 function open(k,s){
  const n=hi?14:8,{w,up,dn}=s,b=paint?.040:.023,mid=(up(0)+dn(0))/2;
  // Reuna: sama muoto vähän suurempana. Huulipuna leventää reunan.
  strip(k,n,-w-b,w+b,x=>up(x)+b,x=>dn(x)-b,paint?(u,v)=>paint:dark,1.012);if(paint)strip(k,n,-w-.012,w+.012,x=>up(x)+.012,x=>dn(x)-.012,dark,1.016);
  strip(k,n,-w,w,up,dn,hole,1.020);
  if(s.kieli){const t=.66;strip(k,hi?8:5,-w*t,w*t,x=>Math.min(up(x*t)-.02,dn(0)+s.kieli*dome(x)+.01),x=>dn(x*t),(u)=>abs(u-.5)<.08?tone(pink,.84):pink,1.025)}
  if(s.top)strip(k,n,-w*.95,w*.95,x=>up(x*.95)-.002,x=>max(dn(x*.95)+.004,up(x*.95)-s.top),u=>r.teeth&&abs(u-.5+.06*r.teeth)<.05?hole:white,1.029);
  if(s.low)strip(k,n,-w*.8,w*.8,x=>Math.min(up(x*.8),dn(x*.8)+s.low),x=>dn(x*.8)+.002,white,1.027);
  // Hammasrivien väliviivat
  if(s.rivi&&hi){const j=x=>lerp(up(x),dn(x),.52);strip(k,n,-w*.95,w*.95,x=>j(x)+.006,x=>j(x)-.006,dark,1.033);for(const x of[-.66,-.33,0,.33,.66])k.sheet(1,2,(u,v)=>on2(x*w+(u-.5)*.009,MY+lerp(up(x),dn(x),v),1.033),dark)}
 }
 const m=on('mouth');
 if(OPEN[kind])open(m,OPEN[kind]);
 else{const [w,c]=LINE[kind]||LINE.hymy,n=hi?16:8,t=x=>.0195*dome(x,3)+.0045;
  if(paint)strip(m,n,-w*.92,w*.92,x=>c(x)+(.040-.012*Math.exp(-((x/.16)**2)))*dome(x,1.6,.8)+.004,x=>c(x)-.052*dome(x,1.8,.8)-.004,paint,1.012);
  strip(m,n,-w,w,x=>c(x)+t(x),x=>c(x)-t(x),dark,1.018);
  // Suupielten poimut
  for(const s of kind==='totinen'||kind==='suru'?[]:kind==='vino'?[1]:[-1,1]){const y=c(s);m.sheet(4,1,(u,v)=>{const a=u*2-1;return on2(s*(w+.006+.020*(1-a*a))+(v-.5)*.017*dome(a,2,.8),MY+y+a*.040+.006,1.017)},dark)}
  if(kind==='kieli'){const q=.115,D=x=>-.02-.02-.185*dome(x,2.6,.5);strip(m,hi?10:6,-q-.018,q+.018,()=>-.024,x=>D(x)-.018,dark,1.022);strip(m,hi?10:6,-q,q,()=>-.026,D,u=>abs(u-.5)<.07?tone(pink,.82):pink,1.028)}
 }
 if(hi)for(const [n,s] of Object.entries(SPEAK))open(on('suu'+n),s);
}
// Suortuva: litteä, suippeneva kaistale pisteiden kautta. Leveä puoli seuraa päätä, ja hiuskuosi kulkee pituussuuntaan.
function lock(k,m,pts,w0,w1,color,{flat=.42,n=6,steps=pts.length*2,tip=.55}={}){
 const cu=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),memo=new Map(),T0=new T.Vector3();
 const frame=v=>{let f=memo.get(v);if(f)return f;const p=cu.getPoint(v),o=new T.Vector3(p.x,(p.y-m.cy)*.7,p.z-m.cz);cu.getTangent(v,T0);o.addScaledVector(T0,-o.dot(T0));if(o.lengthSq()<1e-8)o.set(0,0,1);o.normalize();
  const w=lerp(w0,w1,v)*sqrt(min(1,.12+v*9))*(v>tip?sqrt(max(.0004,1-((v-tip)/(1-tip))**2)):1);memo.set(v,f=[p,o,new T.Vector3().crossVectors(T0,o),w]);return f};
 k.sheet(rough()?5:n,rough()?max(2,steps>>1):steps,(u,v)=>{const [p,o,s,w]=frame(v),a=u*TAU,c=cos(a)*w,q=sin(a)*w*flat;return[p.x+s.x*c+o.x*q,p.y+s.y*c+o.y*q,p.z+s.z*c+o.z*q]},color);
}
const covers=t=>t&&!['band','otsalamppu','sarvet','crown'].includes(t);
function hair(on,r,m,surf){
 const {R,cy,cz}=m,h=on('head'),c=r.hair.color,s2=r.hair.second,style=r.hair.type,hat=covers(r.hat?.type),rnd=seeded(r.seed*7+11),strand=(u,k=26)=>{const i=floor(u*k);return s2&&i%4===0?s2:tone(c,.86+.07*((i*7)%4))},comb=k=>ink(k,'hius',[c,c,s2??c],r.seed);let turnI=0;const curl=(k,pts,w0,w1,o)=>{const i=turnI++,own=s2&&i%4===1?s2:tone(c,.9+.07*(i*7%4)),l=ink(k,'hius',[own,own,own],r.seed+i,(u,v)=>[u*.32,v]);lock(k,m,pts,w0,w1,l,o)};
 if(r.hat?.type==='huivi'||r.hat?.type==='huppu'&&style!=='long')return;
 // Hiusraja: edessä f, sivulla d, takana b (osuus päälaelta leukaan).
 const cap=(f,d,b,puff,color,jag=0)=>{const q=comb(h);return h.sheet(Math.round(26*fine),7,(u,v)=>{const p=u*TAU,q=cos(p),line=(q>0?lerp(d,f,q**.7):lerp(d,b,(-q)**.8))*PI+(v>=1?jag*((Math.round(u*26)%2)-.5):0);return surf(p,hat?.55+v*(line-.55):.01+v*line,1.05+puff*(hat?.25:1)*(.5+.5*cos(v*2.2)))},color||q)};
 const lag=on((x,y)=>['head','tail',step(cy-R*.25,cy-R*1.5,y)]);
 // Verho: hiukset kulmasta a kulmaan b, pituus l, leveneminen w.
 const veil=(a,b,l,w,from=.5,color,r0=1.09)=>{const ck=comb(lag);return lag.sheet(Math.round(18*fine),7,(u,v)=>{const p=lerp(a,b,u),[x,y,z]=surf(p,PI*from,r0),q=v*l*(1-.55*abs(u*2-1)**5)-.02*v*sin(u*23),back=max(0,-cos(p));return[x*(1+w*v)+.012*sin(u*40)*v,y-q,z*(1+w*.5*v)-back*.05*sin(v*PI*.6)]},color||ck)};
 if(style==='bald'||style==='munkki'){if(style==='munkki'||r.old){h.sheet(20,3,(u,v)=>surf(lerp(.32,.68,u)*TAU,PI*lerp(.44,.68,v),1.06+.04*sin(v*PI)),u=>strand(u,20))}h.put(geo.ball(0),lit(blend(r.skin,0xffffff,.6)),R*.3,cy+R*.86,cz+R*.36,[.02,.012,.02]);return}
 if(style==='siili'){cap(.27,.5,.66,-.02,()=>blend(r.skin,c,.72));return}
 if(style==='short'||style==='pystö'){cap(.25,.5,.68,.05,0,.16);if(!hat){
  if(style==='pystö')for(let i=0;i<17;i++){const p=i*2.4,t=.10+.70*sqrt(i/17),[x,y,z]=surf(p,t,1.0),[a,b,d]=surf(p,t*.96,1.24);curl(h,[[x,y,z],[a,b+.02,d],[x*1.55,y+.17-.05*t,cz+(z-cz)*1.5]],.046,.010,{flat:.7,tip:.7})}
  else for(let i=0;i<7;i++){const p=(i-3)*.25,j=i%2;curl(h,[surf(p*.55-.10,.12,1.07),surf(p*.9,.46,1.19+.02*j),surf(p+.10,.80+.05*j,1.12),surf(p+.17,.93+.06*j,1.07)],.056,.020,{flat:.5})}}}
 if(style==='slicked'){cap(.24,.48,.72,.09);if(!hat)for(let i=0;i<7;i++){const x=(i-3)*R*.23,j=i%2*.03;curl(h,[[x*.95,cy+R*.82,cz+R*.62],[x*1.05,cy+R*(1.16+j),cz+R*.12],[x*.95,cy+R*.80,cz-R*.92],[x*.75,cy-R*.38,cz-R*1.12]],.050,.024,{flat:.5,steps:8})}}
 if(style==='long'){const l=r.hair.length||.42;cap(.21,.46,.72,.09);veil(.175*TAU,.825*TAU,l,.16,.40);veil(.27*TAU,.73*TAU,l*.8,.26,.42,0,1.17);for(const s of[-1,1]){curl(lag,[...hat?[]:[surf(s*.16,PI*.06,1.09),surf(s*.70,PI*.23,1.14),surf(s*1.06,PI*.40,1.15)],surf(s*1.22,PI*.6,1.17),[s*R*1.07,cy-R*.5-l*.42,cz+R*.44],[s*R*.90,cy-R*.4-l*.86,cz+R*.42]],.060,.026,{flat:.40,steps:hat?6:9});curl(lag,[...hat?[]:[surf(s*.40,PI*.05,1.10),surf(s*1.05,PI*.24,1.16)],surf(s*1.42,PI*.5,1.19),[s*R*1.22,cy-R*.4-l*.40,cz+R*.16],[s*R*1.12,cy-R*.4-l*.95,cz+R*.18]],.066,.022,{flat:.36,steps:hat?5:8})}}
 if(style==='bob'){cap(.26,.5,.7,.09);veil(.17*TAU,.83*TAU,.17,.04,.40);h.sheet(12,3,(u,v)=>surf(lerp(-1.05,1.05,u),PI*lerp(.16,.385+.015*cos(u*26),v),1.12+.03*sin(v*PI)),comb(h))}
 if(style==='mullet'){cap(.26,.44,.6,.07,0,.12);veil(.33*TAU,.67*TAU,r.hair.length||.30,.22,.52);if(!hat)for(let i=0;i<7;i++){const p=(i-3)*.24,j=i%2;curl(h,[surf(p,.80,1.03),surf(p*.95,.60,1.22+.04*j),surf(p*.85+.06,.30,1.30+.05*j),surf(p*.7+.10,.05,1.22)],.050,.014,{flat:.6})}}
 if(style==='mohawk'){cap(.3,.44,.6,-.03,()=>blend(r.skin,c,.35));if(!hat)for(let i=0;i<9;i++){const t=-.95+i*.33,q=[0,cy+cos(t)*R*1.0,cz-sin(t)*R*1.0],l=.20*(1-.05*abs(i-3));h.put(geo.cyl(.08,4),i%2?uv(c):uv(s2||tone(c,1.25)),0,q[1]+cos(t)*l*.42,q[2]-sin(t)*l*.42,[.032,l,.062],-t)}
  veil(.44*TAU,.56*TAU,.16,.1,.55)}
 if(style==='pigtails'){cap(.24,.52,.74,.04);h.beam(tone(c,.7),[0,cy+R*1.05,cz+R*.3],[0,cy+R*.6,cz-R*.95],.008,1,4);for(const s of[-1,1])for(let i=0;i<7;i++){const y=cy-R*.35-i*.052,g=1-i*.06;lag.put(geo.ball(1),i===5?uv(r.hair.tie||0xf0509a):strand(i/7,7),s*(R*1.02+.012*(i%2?1:-1)),y,cz-R*.12+.02*i*.4,[.045*g,.036,.042*g])}}
 if(style==='bun'){cap(.24,.5,.7,.03);if(!hat){h.put(geo.ball(2),(x,y,z)=>strand(abs(sin(atan2(z,x)*2+y*30))*.99,9),0,cy+R*1.16,cz-R*.22,[.095,.085,.095]);h.put(geo.ring(.22,10),uv(r.hair.tie||0x4fd8c0),0,cy+R*1.02,cz-R*.18,.066,PI/2);}else lag.put(geo.ball(1),c,0,cy-R*.35,cz-R*1.1,.075)}
 if(style==='kihara'||style==='afro'){const big=style==='afro'?1:0;cap(.24,.5,.72,.06+.12*big);const n=big?46:34;for(let i=0;i<n;i++){const t=PI*(.05+.62*sqrt((i+.5)/n)),p=i*2.4,q=cos(p);if(q>.35&&t>PI*.33)continue;if(hat&&t<PI*.38)continue;h.put(geo.ball(1),strand(rnd()),...surf(p,t,1.10+.2*big),(.052+.02*rnd())*(1+.45*big))}}
 if(style==='dreads'||style==='puolidreadit'){const half=style==='puolidreadit';cap(.25,.5,.7,.04,half?(u=>u<.5&&u>.08?blend(r.skin,c,.4):strand(u)):0);const n=half?10:19;
  for(let i=0;i<n;i++){const p=half?lerp(.52,.90,i/(n-1))*TAU:lerp(.19,.81,i/(n-1))*TAU,l=(r.hair.length||.36)*(.8+.45*rnd()),w=.021+.008*rnd(),a=surf(p,PI*.3,1.08),b=surf(p,PI*.52,1.14),x=b[0]*(1.03+.12*rnd()),z=cz+(b[2]-cz)*(1.05+.12*rnd()),col=i%4===1&&s2?s2:strand(rnd());
   lag.tube(col,[a,b,[x,b[1]-l*.5,z],[x*.97+.02*(rnd()-.5),b[1]-l,z-.01]],w,w*.7,5,6);if(i%2)lag.put(geo.cyl(1,6),uv(RAIN[(i*3)%7]),x*.99,b[1]-l*(.6+.25*rnd()),z-.003,[w*1.5,.035,w*1.5])}
  if(!hat&&!half)for(let i=0;i<4;i++){const p=(i-1.5)*.5+PI;h.tube(strand(rnd()),[surf(p,.3,1.02),surf(p,.15,1.32),surf(p,.75,1.28)],.022,.018,5,5)}}
}
function beard(on,r,m,surf){
 const b=r.beard;if(!b)return;const {R,cy,cz}=m,h=on('head'),c=b.color,fur=k=>ink(k,'hius',[c,c,c],r.seed),col=u=>tone(c,.84+.1*((floor(u*17)*5)%4)),t=b.type;
 const jaw=(lift,puff,w=1.75)=>h.sheet(Math.round(16*fine),6,(u,v)=>{const p=lerp(-w,w,u),side=(abs(p)/w)**1.5,from=lerp(.69,.47,side);return surf(p,PI*lerp(from,lift,v),1.03+puff*sin(PI*min(1,.15+v*.9)))},fur(h));
 const tash=(w,l,d)=>{for(const s of[-1,1])lock(h,m,[[0,cy-R*.27,cz+R*1.0],[s*R*w*.55,cy-R*.30,cz+R*.99],[s*R*w,cy-R*.36-d*.5,cz+R*.84],[s*R*(w+l),cy-R*.34-d,cz+R*.72]],.036*(b.size||1),.012,ink(h,'hius',[c,c,c],r.seed+s,(u,v)=>[u*.3,v]),{flat:.72,tip:.7,steps:8})};
 if(t==='lyhyt'){jaw(.93,.06);tash(.3,.08,.02)}
 if(t==='viikset')tash(.36,.22,-.035);
 if(b.tupsu)h.put(geo.ball(1),c,0,cy-R*.80,cz+R*.86,[R*.09,R*.10,R*.06]);
 if(t==='mursu'){tash(.34,.1,.10);h.put(geo.ball(1),c,0,cy-R*.31,cz+R*1.0,[R*.3,R*.1,R*.1])}
 if(t==='pukki'){tash(.22,.02,.02);h.beam(c,[0,cy-R*.62,cz+R*.82],[0,cy-R*1.12,cz+R*.92],R*.13,.25,6)}
 if(t==='pitkä'||t==='letti'){
  jaw(.95,.10);tash(.34,.14,.03);const l=b.length||.30,braid=t==='letti',k=on((x,y)=>['head','chin',step(cy-R*.7,cy-R*1.25,y)]);
  if(braid)for(const s of l>.36?[-1,1]:[0])for(let i=0;i<7;i++){const g=1-i*.09;k.put(geo.ball(1),i===5?uv(0x4fe0d0):col(i/7),s*R*.28+.012*(i%2?1:-1),cy-R*.95-i*l*.14,cz+R*(.72+.03*i),[.056*g,.036,.046*g])}
  else k.sheet(16,8,(u,v)=>{const p=lerp(-1.3,1.3,u),q=step(0,.24,v),w=max(0,v-.06)/.94,[x,y,z]=surf(p,PI*lerp(.72,.78,q),1.0+.12*q);return[x*(1+.16*q-.73*w**1.6),y-w*l*(1-.35*abs(u*2-1)**2),z+.02*sin(v*PI)-.02*v+.012*sin(u*44)*v]},fur(k));
 }
}

// ---- päähineet ja lisävarusteet
function crownwear(on,r,m){
 const o=r.hat;if(!o)return;const {R,cy,cz}=m,lids=[],h=on(()=>['head','head',0]),c=o.color,b=o.second||tone(c,.72),big=['afro'].includes(r.hair.type)?1.1:1,q=R*1.16*big,Y=cy+R*.30;
 const bend=(pts,r0,n,color)=>{const k=on((x,y)=>['head','tip',step(cy+R*.9,cy+R*1.6,y)]),cu=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));lids.push(k);k.sheet(14,n,(u,v)=>{const p=cu.getPoint(min(1,v)),w=r0*(1-v)**.8+.006,a=u*TAU;return[p.x+w*sin(a),p.y+.25*w*cos(a)*0,p.z+w*cos(a)]},color)};
 switch(o.type){
  case'wiz':bend([[0,Y+.0,cz],[.02,Y+.18,cz-.01],[-.02,Y+.34,cz-.05],[-.13,Y+.42,cz-.12]],q*1.02,9,(u,v)=>floor(v*9)===0?uv(b):(floor(u*14)*5+floor(v*9)*3)%11===0?lit(0xffe27a):floor(v*9)%4===3?uv(b):c);
   h.put(geo.cyl(.93,18),tone(c,.85),0,Y+.005,cz,[q*1.62,.022,q*1.62],.06);on('tip').put(geo.ball(1),lit(0xffd84a),-.14,Y+.41,cz-.13,.036);break;
  case'tonttu':if(o.piippa){bend([[0,Y,cz],[0,Y+.20,cz],[.015,Y+.38,cz-.03],[.05,Y+.54,cz-.10]],q*1.03,10,(u,v)=>v<.10?b:c);break}bend([[0,Y,cz],[0,Y+.16,cz],[.05,Y+.28,cz-.08],[.12,Y+.2,cz-.22]],q*1.03,8,(u,v)=>v<.14?0xf6efe0:c);on('tip').put(geo.ball(1),0xf6efe0,.12,Y+.19,cz-.23,.05);break;
  case'beanie':h.sheet(18,6,(u,v)=>{const t=PI*.5*(1-v),a=u*TAU;return[q*1.02*sin(t)*sin(a),Y+q*(.98)*cos(t)*(1+.06*v),cz-.012+q*1.04*sin(t)*cos(a)]},(u,v)=>floor(v*6)===2?b:floor(v*6)===3&&floor(u*18)%2?b:c);loft(h,v=>[0,Y-.045+.085*v,cz-.008,q*1.06,q*1.08],18,1,u=>floor(u*36)%2?tone(c,.8):tone(c,.95));if(o.pom!==0){const p=on('tip');for(let i=0;i<7;i++)p.put(geo.ball(1),i%2?b:tone(b,1.2),.035*sin(i*2.4),Y+q*1.12+.02*cos(i*1.7),cz+.035*cos(i*2.4),.042)}break;
  case'cap':h.put(geo.dome(14),(x,y,z)=>tone(o.palat?o.palat[floor((atan2(x,z-cz)+PI)/TAU*12)%o.palat.length]:c,.93+.1*(floor((atan2(x,z-cz)+PI)/TAU*6+.5)%2)),0,Y-.01,cz-.01,[q*1.03,q*.86,q*1.05]);h.put(geo.ball(1),b,0,Y+q*.32,cz+(o.back?-1:1)*q*.93,[q*.27,q*.21,q*.10],o.back?.35:-.35);{const back=o.back?-1:1;h.sheet(14,8,(u,v)=>{const a=lerp(-1.12,1.12,u),w=v<.5?v*2:2-v*2,k=1.0+.66*w*sqrt(max(0,cos(a*1.28)));return[back*sin(a)*q*1.01*(1+(k-1)*.35),Y+.022-q*(.13*w+.20*sin(a)**2)-(v>.5?.016:0),cz+back*cos(a)*q*1.03*k]},(u,v)=>tone(c,v>.5?.5:.78),true)}h.put(geo.ball(0),b,0,Y+q*.85,cz,.018);break;
  case'sauna':h.put(geo.cyl(1,18),tone(c,.9),0,Y-.008,cz,[q*1.42,.02,q*1.42]);h.sheet(16,6,(u,v)=>{const a=u*TAU,w=q*(1.02-.28*v-(v>.8?.55*(v-.8)*5*.6:0));return[w*sin(a),Y+v*.24,cz+w*cos(a)]},(u,v)=>floor(v*6)===1?b:c);h.put(geo.ring(.2,8),b,0,Y+.25,cz,.03);break;
  case'fur':h.put(geo.dome(12),c,0,Y+.02,cz-.01,[q*1.03,q*.95,q*1.05]);for(let i=0;i<13;i++){const a=(i/12-.5)*2.1;h.put(geo.ball(1),tone(b,.9+.12*(i%3)),q*1.04*sin(a),Y+.055,cz+q*1.04*cos(a),[.05,.075,.045])}for(const s of[-1,1]){h.put(geo.ball(1),b,s*q*1.02,Y-.085,cz-.01,[.045,.15,.10]);h.beam(tone(c,.6),[s*q,Y-.2,cz],[s*q*.93,Y-.3,cz+.03],.006,1,3)}break;
  case'band':h.put(geo.ring(.075,24),uv(c),0,Y+.02,cz,[q*.93,q*.95,.36],PI/2-.12);for(let i=0;i<8;i++){const a=i*TAU/8;h.put(geo.ball(0),i%2?0xfff4d8:uv(b),q*1.0*sin(a),Y+.02+.02*cos(a),cz+q*1.02*cos(a),.017)}on('tail').beam(c,[R*.1,cy+R*.3,cz-R*1.12],[R*.32,cy-R*.6,cz-R*1.25],.022,.5,4);if(o.feather)for(let i=0;i<2;i++)for(let j=0;j<4;j++){const v=j*.085,x=-q*.72-i*.05;h.put(geo.box,j===3?0x2a1a20:i?0xd8502c:0xfff4e0,x-v*(.35+.3*i),Y+.09+v,cz-q*.55,[.012,.09,.075*(1-.18*j)],0,.5,.35+.3*i)}break;
  case'crown':loft(h,v=>[0,Y+.08+.10*v,cz,q*.78,q*.78],14,1,lit(0xe0a92e));for(let i=0;i<7;i++){const a=i*TAU/7;h.put(geo.cyl(.02,4),0xffd84a,q*.78*sin(a),Y+.225,cz+q*.78*cos(a),[.04,.10,.04]);h.put(geo.ball(0),lit(RAIN[i]),q*.8*sin(a),Y+.29,cz+q*.8*cos(a),.022)}break;
  case'tophat':h.put(geo.cyl(1,20),0x1a1524,0,Y+.03,cz,[q*1.35,.02,q*1.35],-.05);loft(h,v=>[0,Y+.03+.30*v,cz-.01,q*(.86+.1*v*v),q*(.86+.1*v*v)],18,5,(u,v)=>v<.3?uv(c):0x221b2e);h.put(geo.cyl(1,18),0x2a2238,0,Y+.33,cz-.01,[q*.96,.012,q*.96]);break;
  case'police':h.put(geo.cyl(1.15,18),0x1c2a4a,0,Y+.09,cz,[q*1.02,.12,q*1.02],-.08);h.put(geo.cyl(1,18),0x0c1426,0,Y+.03,cz,[q*1.02,.05,q*1.02]);h.put(geo.cyl(.9,12),0x0a0d18,0,Y+.01,cz+q*.72,[q*.66,.018,q*.5],.25);h.put(geo.ball(0),lit(0xffd84a),0,Y+.1,cz+q*1.13,.035);break;
  case'kärpässieni':h.put(geo.dome(18),(x,y,z)=>uv(c),0,Y+.03,cz,[q*1.75,q*1.12,q*1.75],-.05);h.put(geo.cyl(.8,18),0xf6e8c8,0,Y+.02,cz,[q*1.7,.035,q*1.7],PI-.05);for(let i=0;i<15;i++){const t=.18+1.15*sqrt(i/15),a=i*2.4;h.put(geo.ball(1),0xfff8ec,q*1.75*sin(t)*sin(a),Y+.03+q*1.12*cos(t),cz+q*1.75*sin(t)*cos(a),[.05-.012*(i%3),.03,.05-.012*(i%3)],t*cos(a),0,-t*sin(a))}break;
  case'sarvet':h.put(geo.ring(.07,20,PI),0x5a3a22,0,Y-.02,cz,[q*.95,q*.97,1.0]);for(const s of[-1,1]){const a=[s*R*.62,cy+R*.98,cz];h.tube(0xd8b98a,[a,[s*R*1.2,a[1]+.10,cz-.02],[s*R*1.55,a[1]+.27,cz+.02]],.026,.012,6,6);h.beam(0xd8b98a,[s*R*1.05,a[1]+.07,cz-.01],[s*R*1.55,a[1]+.09,cz+.07],.016,.4,5);h.beam(0xd8b98a,[s*R*1.38,a[1]+.17,cz],[s*R*1.85,a[1]+.24,cz+.05],.014,.4,5);h.put(geo.ball(1),lit(s>0?0xff7fb8:0x7fe0ff),s*R*1.55,a[1]+.28,cz+.02,.024)}break;
  case'olki':h.put(geo.cyl(.97,22),(x,y,z)=>floor(hypot(x,z-cz)*60)%2?c:tone(c,.88),0,Y+.015,cz,[q*1.62,.02,q*1.62],-.04);loft(h,v=>[0,Y+.01+.16*v,cz,q*(1-.12*v-.5*max(0,v-.8)),q*(1-.12*v-.5*max(0,v-.8))],18,5,(u,v)=>v<.35?uv(b):c);h.put(geo.cyl(1,14),c,0,Y+.165,cz,[q*.78,.012,q*.78]);break;
  case'lieri':loft(h,v=>[0,Y-.055+.075*v,cz,q*(1.42-.4*v),q*(1.42-.4*v)],18,2,(u,v)=>floor(u*18)%3===0?uv(b):c);h.put(geo.cyl(.86,16),c,0,Y+.10,cz,[q*1.02,.17,q*1.04]);h.put(geo.ring(.05,16),b,0,Y+.04,cz,[q*1.03,q*1.05,.6],PI/2);break;
  case'huppu':h.sheet(20,9,(u,v)=>{const p=lerp(.13,.87,u)*TAU,t=PI*lerp(0,.86,v);const [x,y,z]=[sin(t)*sin(p),cos(t),sin(t)*cos(p)];return[x*R*1.2,cy+y*R*1.18+R*.04,cz-.02+z*R*1.22]},()=>c);h.tube(tone(c,.78),[-2.5,-1.6,-.8,0,.8,1.6,2.5].map(a=>[R*1.02*sin(a),cy+R*.06+R*1.12*cos(a),cz+R*(.55-.12*cos(a))]),.032,.032,6,18);break;
  case'huivi':h.sheet(22,8,(u,v)=>{const p=u*TAU,q2=cos(p),t=PI*v*(q2>0?lerp(.6,.27,q2**.6):lerp(.6,.82,(-q2)**.7));const [x,y,z]=[sin(t)*sin(p),cos(t),sin(t)*cos(p)];return[x*R*1.12,cy+y*R*1.12,cz-.01+z*R*1.12]},(u,v)=>v>.86?uv(b):(floor(u*22)+floor(v*8)*2)%5===0?uv(b):c);h.put(geo.ball(1),b,0,cy-R*1.0,cz+R*.62,[.04,.032,.03]);for(const s of[-1,1]){h.beam(c,[s*.01,cy-R*1.0,cz+R*.62],[s*.075,cy-R*1.42,cz+R*.62],.032,.4,4);h.beam(c,[s*R*.95,cy-R*.35,cz+R*.2],[0,cy-R*1.0,cz+R*.6],.035,.7,5)}break;
  case'otsalamppu':h.put(geo.ring(.06,20),0x2b2838,0,Y+.03,cz,[q*.95,q*.97,.4],PI/2-.1);h.box(0x3a3648,0,Y+.05,cz+q*1.06,.075,.055,.05);h.put(geo.ball(1),lit(0xfff6c8),0,Y+.05,cz+q*1.14,[.028,.024,.02]);break;
  case'kypärä':h.put(geo.dome(16),(x,y,z)=>abs(x)<.03||abs(abs(x)-.1)<.018?b:c,0,Y-.01,cz-.015,[q*1.1,q*1.02,q*1.2]);for(const s of[-1,1])h.beam(0x2b2838,[s*q*1.0,Y,cz],[0,cy-R*1.02,cz+R*.42],.009,1,4);h.put(geo.ball(0),lit(0xff4a4a),0,Y+.05,cz-q*1.2,.028);break;
 }
 // Lieri nousee otsalta, jotta kasvot näkyvät pelin yläkamerasta.
 const back={wiz:.30,olki:.34,lieri:.26,kärpässieni:.30,sauna:.24,tophat:.22,beanie:.17,cap:.12,tonttu:.14,fur:.10,police:.12,kypärä:.10}[o.type];
 if(back)for(const k of[h,on('tip'),...lids])k.tilt(cy,cz,-back);
}
function gear(on,r,m){
 const {R,cy,cz}=m,h=on('head'),c=on('chest'),ex=R*.37,ey=cy+R*.07,ez=cz+R*1.02,D=m.chest*.82*(tops[r.top.type]?.puff||1),front=D+m.belly*.4;
 for(const g of r.gear||[]){
  const [t,a=0xe2504c,b=0xffd84a]=Array.isArray(g)?g:[g];
  if(t==='glasses'&&Array.isArray(g)){ // [‘glasses’, kehys, linssi, 1 = kulmikas]
   const w=R*.31,q=R*.21,z=ez+.016,th=R*.075;for(const s of[-1,1]){const x=s*ex*1.04;if(g[3]){for(const e of[-1,1]){h.box(a,x,ey+e*q,z,w*2+th,th,.02);h.box(a,x+e*w,ey,z,th,q*2+th,.02)}}else h.put(geo.ring(.16,16),a,x,ey,z,[R*.27,R*.26,R*.3]);h.box(uv(b),x-s*w*.62,ey+q*.62,z+.004,w*.5,q*.34,.006,0,0,.35);h.beam(a,[x+s*w,ey+q*.3,z],[s*R*1.0,ey+.01,cz],.011,1,4)}h.box(a,0,ey+q*.35,z,ex*.6,th*.9,.018);
  }else if(t==='glasses'||t==='shades'||t==='rose'){
   for(const s of[-1,1]){h.put(geo.ring(.13,14),t==='glasses'?0x2a2030:uv(a),s*ex,ey,ez+.012,[R*.26,R*.25,R*.3]);if(t!=='glasses')h.put(geo.cyl(1,14),t==='rose'?uv(s>0?a:b):0x120e1a,s*ex,ey,ez+.012,[R*.25,.014,R*.24],PI/2);if(t==='shades')h.box(lit(0x9ad8ff),s*ex-R*.07,ey+R*.08,ez+.022,R*.12,.012,.004,0,0,.5);h.beam(0x2a2030,[s*(ex+R*.24),ey+.01,ez],[s*R*1.0,ey+.01,cz],.007,1,4)}
   h.beam(0x2a2030,[-ex*.36,ey+.01,ez+.014],[ex*.36,ey+.01,ez+.014],.008,1,4);
  }else if(t==='phones'){const w=R*1.13;h.put(geo.ring(.075,16,PI),a,0,cy+R*.05,cz-.01,[w,R*1.24,1.25*w]);for(const s of[-1,1]){h.put(geo.cyl(1,12),a,s*w*.99,cy,cz-.01,[.078,.055,.078],0,0,PI/2);h.put(geo.cyl(.8,12),uv(b),s*w*1.1,cy,cz-.01,[.05,.03,.05],0,0,-s*PI/2)}}
  else if(t==='kaulakuulokkeet'){c.put(geo.ring(.13,14,PI*1.5),a,0,m.y-.02,.02,[.125,.12,.17],-PI/2+.35,0,PI*.75);for(const s of[-1,1])c.put(geo.cyl(1,10),uv(b),s*.105,m.y-.07,D*.72,[.045,.035,.045],PI/2-.5)}
  else if(t==='scarf'){loft(on('neck'),v=>[0,m.y-.045+.10*v,.008,.125+.022*sin(v*PI),.12+.022*sin(v*PI)],14,4,(u,v)=>floor(u*14)%4===0?b:a);c.box(a,.06,m.y-.17,D*.92,.075,.26,.03,-.12);for(let i=0;i<2;i++)c.box(b,.06,m.y-.22-i*.045,D*.96+.004,.078,.018,.032,-.12)}
  else if(t==='chain'){c.put(geo.ring(.065,18),lit(0xd9a52c),0,m.y-.10,D*.42,[.115,.135,.12],-.75);c.put(geo.disc(9),lit(0xffd84a),0,m.y-.215,D*1.02+.01,.034)}
  else if(t==='glowneck'){for(let i=0;i<14;i++){const p=i*TAU/14;c.put(geo.ball(0),lit(RAIN[i%7]),.115*sin(p),m.y-.045-.045*max(0,cos(p)),.01+.115*cos(p),.018)}}
  else if(t==='bag'){c.beam(tone(a,.7),[-m.sh*.7,m.y-.03,D*.5],[m.sh*.75,m.L+m.H*.34,front*.95],.014,1,4);c.beam(tone(a,.7),[-m.sh*.7,m.y-.03,-D*.3],[m.sh*.9,m.L+m.H*.3,-D*.6],.014,1,4);const k=on('hips'),x=m.hip*1.12+.05;k.box(a,x,m.L+.03,.02,.09,.17,.23,0,0,-.08);k.box(tone(a,1.2),x+.012,m.L+.075,.02,.095,.09,.24,0,0,-.08);k.box(b,x+.062,m.L+.05,.02,.01,.03,.035)}
  else if(t==='reppu'){c.box(a,0,m.L+m.H*.62,-D-.085,.29,.36,.16);c.box(tone(a,.8),0,m.L+m.H*.44,-D-.185,.22,.14,.06);c.box(b,0,m.L+m.H*.62+.15,-D-.10,.30,.07,.17);c.put(geo.cyl(1,10),tone(b,.8),0,m.y+.07,-D-.08,[.07,.36,.07],0,0,PI/2);for(const s of[-1,1])c.tube(tone(a,.65),[[s*.105,m.y-.02,-D*.6],[s*.125,m.y+.012,.01],[s*.13,m.y-.12,D*.95],[s*.13,m.L+m.H*.45,D*.7]],.018,.018,4,7);if(r.seed%2)c.put(geo.ball(1),uv(0xf23c3c),.17,m.L+m.H*.4,-D-.12,[.045,.03,.045])}
  else if(t==='vyölaukku'){const k=on('hips'),z=m.hip*.95+m.belly*.8+.035;k.put(geo.ball(1),uv(a),0,m.L+.05,z,[.115,.055,.05]);k.beam(b,[-.08,m.L+.06,z+.045],[.08,m.L+.06,z+.045],.006,1,3)}
  else if(t==='essu'){const k=on((x,y)=>['spine','hips',step(m.L+m.H*.3,m.L,y)]),z=v=>lerp(front+.03,m.hip*1.05+m.belly+.055,min(1,v*1.6));k.sheet(6,8,(u,v)=>[(u-.5)*lerp(.18,m.hip*2.1,min(1,v*1.5)),lerp(m.L+m.H*.72,m.L-.2,v),z(v)-abs(u-.5)**2*.32],(u,v)=>v>.86||u<.15||u>.84?b:(floor(u*6)+floor(v*8))%4===0?uv(b):a)}
  else if(t==='kamera'){c.box(0x23202c,0,m.L+m.H*.62,front+.045,.12,.08,.06);c.put(geo.cyl(1,10),0x15121c,0,m.L+m.H*.62,front+.09,[.032,.05,.032],PI/2);for(const s of[-1,1])c.beam(0x23202c,[s*.05,m.L+m.H*.65,front+.03],[s*.07,m.y,D*.3],.007,1,3)}
  else if(t==='siivet'){for(const s of[-1,1])for(const [u,q,l] of[[.12,1,.30],[-.12,-.55,.22]]){c.put(geo.ball(1),uv(s*q>0?a:b),s*(.06+l*.6),m.L+m.H*.72+u,-D-.05,[l*.62,l*.42,.012],0,s*.35,s*q*.6);c.put(geo.ball(0),lit(0xfff0a0),s*(.06+l*.8),m.L+m.H*.72+u*1.5,-D-.035,[l*.16,l*.14,.014])}}
  else if(t==='häntä'){const k=on('hips');k.tube(a,[[0,m.L+.06,-m.hip*.9],[.05,m.L-.05,-m.hip-.16],[-.04,m.L-.20,-m.hip-.20],[.04,m.L-.30,-m.hip-.30]],.05,.03,7,8);k.put(geo.ball(1),b,.04,m.L-.31,-m.hip-.31,[.05,.06,.06])}
 }
}
// Käteen otettavat esineet. +z on ylös, kun kyynärvarsi on vaakasuorassa.
export const things={
 tuoppi(k){k.put(geo.cyl(.92,10),lit(0xe59a24),0,0,.03,[.042,.10,.042],PI/2);k.put(geo.ball(1),0xfff6e2,0,0,.085,[.046,.044,.022]);k.put(geo.ring(.2,8),0xe9f4f2,0,-.055,.03,[.032,.038,.03],0,PI/2)},
 kuppi(k){k.put(geo.cyl(.8,9),0xf4ecd8,0,0,.02,[.036,.07,.036],-PI/2);k.put(geo.disc(8),0x4a2a1a,0,0,.054,.03)},
 keppi(k){k.beam(0x7a4e2c,[0,0,.10],[0,0,-.72],.015,.8,6);k.put(geo.ring(.25,8,PI),0x7a4e2c,0,-.035,.10,[.035,.05,.06],0,PI/2)},
 kori(k){k.put(geo.ring(.07,12,PI),0x8a5a30,0,0,-.10,[.105,.13,.15],PI/2);k.put(geo.cyl(.78,12),(x,y,z)=>floor(z*50)%2?0xb57a42:0x96602f,0,0,-.16,[.12,.11,.12],-PI/2);for(let i=0;i<6;i++)k.put(geo.ball(1),i%2?0xd98a2a:uv(0xf23c3c),.07*sin(i*2.4),.07*cos(i*2.4),-.10,[.04,.04,.028])},
 onki(k){k.beam(0xb5803e,[0,0,-.18],[0,0,1.55],.013,.35,5);k.put(geo.cyl(1,8),0x3a3648,0,-.03,.06,[.03,.04,.03]);k.beam(0xe8f4ff,[0,0,1.54],[0,-.62,.05],.0035,1,3);k.put(geo.ball(1),uv(0xff5a3a),0,-.62,.03,.028)},
 harava(k){k.beam(0xb5803e,[0,0,.45],[0,0,-.85],.015,1,5);k.box(0x7a4e2c,0,0,-.86,.36,.03,.035);for(let i=0;i<9;i++)k.beam(0x7a4e2c,[-.16+i*.04,0,-.86],[-.16+i*.04,-.02,-.95],.007,.6,3)},
 luuta(k){k.beam(0xb5803e,[0,0,.45],[0,0,-.7],.015,1,5);k.put(geo.cyl(.35,9),(x,y,z)=>0xc8963e,0,0,-.80,[.09,.26,.055],PI/2)},
 lapio(k){k.beam(0xb5803e,[0,0,.42],[0,0,-.72],.016,1,5);k.box(0x4a7fc0,0,.03,-.86,.34,.03,.30,-.1);k.beam(0x3a3040,[-.07,0,.42],[.07,0,.42],.016,1,5)},
 hehku(k){k.beam(lit(0x7dff6a),[0,0,-.05],[0,0,.24],.014,1,6);k.put(geo.ball(0),lit(0xd8ffd0),0,0,.25,.018)},
 hehku2(k){k.beam(lit(0xff5fc8),[0,0,-.05],[0,0,.24],.014,1,6);k.put(geo.ball(0),lit(0xffd8f0),0,0,.25,.018)},
 kirje(k){k.box(0xfff4d8,0,0,.05,.14,.012,.10);k.box(0xd2473c,.045,-.008,.075,.025,.006,.025)},
 puhelin(k){k.box(0x1d1a28,0,-.005,.05,.065,.012,.125);k.box(lit(0x9ae8ff),0,.004,.05,.055,.004,.105)},
 kauha(k){k.beam(0xc79a5a,[0,0,-.10],[0,0,.46],.012,1,5);k.put(geo.dome(9),0xd8b070,0,0,.50,[.055,.045,.055],PI)},
 mikki(k){k.beam(0x2b2838,[0,0,-.03],[0,0,.10],.016,1.2,7);k.put(geo.ball(1),0x9aa0ac,0,0,.125,.032)},
 sieni(k){k.beam(0xfff0d8,[0,0,-.02],[0,0,.07],.02,.8,6);k.put(geo.dome(10),uv(0xf23c3c),0,0,.065,[.062,.045,.062],PI/2);for(let i=0;i<4;i++)k.put(geo.ball(0),0xfff8ec,.036*sin(i*1.6),.036*cos(i*1.6),.095,.011)},
 vihta(k){k.beam(0x8a5a30,[0,0,-.06],[0,0,.08],.018,1,5);for(let i=0;i<14;i++)k.put(geo.ball(0),i%2?0x5f9a40:0x7db84c,.055*sin(i*2.4),.055*cos(i*2.4),.10+.018*i,[.045,.03,.05])},
 vihko(k){k.box(0xd98a2a,0,0,.05,.15,.022,.19);k.box(0xfff8e4,.004,.012,.05,.135,.012,.175);for(let i=0;i<4;i++)k.box(0x6a7ab0,0,.019,-.005+i*.035,.10,.002,.006);k.beam(0xe2504c,[.06,.03,-.02],[.10,.05,.13],.008,.6,5)},
 laulukirja(k){k.box(0x2f5a9a,0,0,.05,.17,.02,.12);k.box(0xfff4d8,0,.008,.05,.16,.012,.11)},
 lankakerä(k){k.put(geo.ball(1),uv(0xf0509a),0,0,.05,.05);for(const s of[-1,1])k.beam(0xc9ced6,[s*.02,0,.02],[s*.10,.02,.18],.005,.5,4)},
 poi(k){k.beam(0xe8e4f0,[0,0,0],[0,-.42,0],.005,1,3);k.put(geo.ball(1),lit(0xff8a2a),0,-.45,0,.06)}
};
// Rinnalla kannettavat soittimet.
const chestThings={
 haitari(c,m,D){const y=m.L+m.H*.52,z=D+.12;for(let i=0;i<9;i++)c.box(i%2?0xb8302e:0x8a2024,(i-4)*.026,y,z,.024,.27-.02*(i%2),.17-.02*(i%2));for(const s of[-1,1])c.box(s>0?0x2a2233:0xc03a34,s*.145,y,z,.06,.31,.19);for(let i=0;i<8;i++)c.box(0xfff8ea,-.182,y-.12+i*.034,z+.04,.018,.028,.08);for(let i=0;i<12;i++)c.put(geo.ball(0),0xfff8ea,.182,y-.10+(i%4)*.06,z-.05+(i>>2)*.05,.011)},
 saz(c,m,D){const y=m.L+m.H*.36,z=D+.09+m.belly*.5;c.put(geo.ball(2),0xb8652a,-.10,y-.03,z-.01,[.15,.105,.075]);c.put(geo.cyl(1,16),0xe8b468,-.10,y-.03,z+.05,[.14,.012,.095],PI/2);c.put(geo.disc(10),0x2a1820,-.06,y-.02,z+.06,.022);c.beam(0x5a3420,[.02,y+.01,z+.045],[.62,y+.27,z+.03],.015,.8,5);for(let i=0;i<4;i++)c.beam(0xf4e8d0,[.52+i*.03,y+.225+i*.013,z+.0],[.52+i*.03,y+.225+i*.013,z+.075],.006,1,4);c.beam(0xf4f0e8,[-.17,y-.055,z+.062],[.60,y+.265,z+.052],.003,1,3)},
 kitara(c,m,D){const y=m.L+m.H*.38,z=D+.09+m.belly*.5;c.put(geo.cyl(1,16),0xd98a3a,-.09,y-.03,z,[.15,.075,.15],PI/2);c.put(geo.cyl(1,14),0xd98a3a,.06,y+.03,z,[.115,.075,.115],PI/2);c.put(geo.disc(10),0x2a1820,-.01,y,z+.04,.042);c.beam(0x6b3f2a,[.12,y+.05,z+.03],[.52,y+.21,z+.02],.02,.9,5);c.box(0x4a2a1c,.56,y+.225,z+.02,.10,.055,.03,0,0,.38);c.box(uv(0xf0509a),-.17,y-.05,z+.041,.05,.05,.004,0,0,.7)}
};

// ---- valmis hahmo
const cache=new Map();
export const recipeKey=r=>JSON.stringify(r);
const fill=r=>({seed:1,body:'normi',skin:0xf2c9a0,face:'pyöreä',nose:'peruna',scale:1,...r,
 hair:{type:'short',color:0x7a4a1c,...r.hair},top:{type:'tee',pattern:'sileä',...r.top,colors:[0x7dff6a,0xfff4d8,0xffd84a].map((c,i)=>r.top?.colors?.[i]??c)},
 legs:{type:'suora',color:0x2a2a3a,pattern:'sileä',...r.legs},shoes:{type:'tossu',color:0xb8442f,...r.shoes}});
export function tailor(recipe){
 const r=fill(recipe),key=recipeKey([r,fine,dense.k]);
 if(cache.has(key))return cache.get(key);
 const m=measure(r),model=sew(m.bones,on=>{
  torso(on,r,m);limbs(on,r,m);head(on,r,m);crownwear(on,r,m);gear(on,r,m);
  for(const S of['L','R'])if(things[r.hold?.[S]]){const [,x,y,z]=m.bones['hand'+S],k=on('hand'+S);k.inside(x,y-.075,z+.012,0,()=>things[r.hold[S]](k))}
  if(chestThings[r.carry])chestThings[r.carry](on('chest'),m,m.chest*.82*(tops[r.top.type]?.puff||1));
 });
 keep(model.geometry);model.m=m;model.r=r;model.key=key;cache.set(key,model);
 // Vanhat mallit vapautuvat, kun pajassa arvotaan satoja hahmoja.
 if(cache.size>160){const [k,old]=cache.entries().next().value;if(!old.users){drop(old.geometry);cache.delete(k)}}
 return model;
}
// Kertakäyttöinen malli (muotokuva) pois muistista
export const forget=recipe=>{const key=recipeKey([fill(recipe),fine,dense.k]),m=cache.get(key);if(m&&!m.users){drop(m.geometry);cache.delete(key)}};
// Sama rajapinta kuin npcModelin tekijällä: {root,step,dispose,feet,height}. Lisäksi pose, lift ja reach.
export function folk(recipe){
 const model=tailor(recipe),body=wake(model),{m}=model,r={...model.r,scale:model.r.scale*GROW},move=mover(body,m,r);
 model.users=(model.users||0)+1;body.root.scale.setScalar(r.scale);let gone=false;
 return {...move,root:body.root,mesh:body.mesh,bone:body.bone,recipe:r,measures:m,feet:0,height:(m.cy+m.R*1.12)*r.scale,
  get cycle(){return move.cycle},get pose(){return move.pose},get motion(){return move.motion},
  dispose(){if(gone)return;gone=true;model.users--;body.dispose()}};
}
// Asento talteen monistettavaksi: takarivin yleisö piirretään kerralla.
export function statue(recipe,motion,time=0){
 const rig=folk(recipe);rig.play(motion,0);rig.step(0,0,motion,0);rig.step(time||1e-4,0,motion,0);
 const g=freeze(rig);g.scale(GROW,GROW,GROW);rig.dispose();return g;
}
