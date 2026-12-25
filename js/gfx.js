// ================= Grafiikka: apurit =================
// K20: tekstikoko (fsK 1 / 1.15 / 1.3) ulottuu canvas-teksteihin; kasvanut teksti sovitetaan leveyteen (ei saa kasvaa pienemmän oletuskoon alle)
function label(t,x,y,size,col){let s=size||13;const k=typeof fsK==='function'?fsK():1;
 if(k>1){s*=k;try{cx.font='600 '+s+'px system-ui,sans-serif';const w=+cx.measureText(String(t)).width||0,mx=Math.max(80,Math.min(x,W-x)*2-10);if(w>mx)s=Math.max(size||13,s*mx/w)}catch(e){}}
 cx.font='600 '+s+'px system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.75)';cx.strokeText(t,x,y);cx.fillStyle=col||'#fff';cx.fillText(t,x,y)}
function spr(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function poly(g,a){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function ell(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function shadow(g,x,y,r){g.fillStyle='rgba(0,0,0,.3)';ell(g,x,y,r,r*.28)}
function glow(g,x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
function txt(g,t,x,y,f,col){g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y)}
function moving(o){return o.tx!=null||!!(KEYS.w||KEYS.a||KEYS.s||KEYS.d||KEYS.ArrowLeft||KEYS.ArrowRight||KEYS.ArrowUp||KEYS.ArrowDown)}

// ================= Hahmot =================
// Look: {skin,hair,shirt,pants,hat,hc,player} + valinnaiset hs (tukka 0 lyhyt,1 pitkä,2 rastat,3 mullet,4 irokeesi,5 saparot,6 kalju),
// dt (paitakuvio 0–3), acc ('glasses'|'scarf'|'beard'|'bag'|'phones'). Puuttuvat kentät = oletus, vanhat kutsut toimivat sellaisenaan.
const SKIN=['#f2c9a0','#e0a878','#c68650','#8d5a34'],HAIR=['#2b1d0e','#7a4a1c','#d9b24a','#c66bff','#4fc3ff','#ff7ad1','#7dff6a','#eeeeee'],
 SHIRT=['#e2504c','#ffb347','#4fc3ff','#c66bff','#7dff6a','#ff7ad1','#f4f4f4','#2d6cdf','#e8e04a'],PANTS=['#2a2a3a','#3b3020','#1f3b5a','#4a2a5a'];
const PLOOK={skin:'#f2c9a0',hair:'#c66bff',shirt:'#7dff6a',pants:'#2a2a3a',hat:null,player:true,dt:1,hc:'#15101f'};
const GY_HS=[0,0,0,1,1,2,3,3,4,5,6],GY_ACC=['glasses','scarf','beard','bag','phones'];
function mkLook(){return{skin:rnd(SKIN),hair:rnd(HAIR),shirt:rnd(SHIRT),pants:rnd(PANTS),hat:Math.random()<.3?rnd(['wiz','beanie','cap']):null,hc:rnd(SHIRT),
 hs:rnd(GY_HS),dt:(Math.random()*4)|0,acc:Math.random()<.3?rnd(GY_ACC):null}}
// K12: oma hahmo. PLOOK päivitetään paikallaan (viittaus pysyy) kun S.pc ladataan tai muuttuu. cust=1: luotu hahmo (tavalliset silmät, kuulokkeet vain acc:'phones').
function pcApplyLook(){const P0={skin:'#f2c9a0',hair:'#c66bff',hs:0,shirt:'#7dff6a',pants:'#2a2a3a',hat:null,hc:'#15101f',acc:undefined,dt:1,hood:0,big:0};
 let has=false,lk=null;try{has=pcHas();lk=has?S.pc.look:null}catch(e){}
 for(const k in P0){if(P0[k]===undefined||P0[k]===null)delete PLOOK[k];else PLOOK[k]=P0[k]}
 PLOOK.hat=null;PLOOK.player=true;
 if(lk){for(const k in lk){if(lk[k]===null||lk[k]===undefined||lk[k]===0&&(k==='hood'||k==='big'))delete PLOOK[k];else PLOOK[k]=lk[k]}PLOOK.cust=1}else delete PLOOK.cust;
 PC_SL={}}
let PC_SL={};
// Vuodenaika-asu (talvella pipo ja kaulahuivi, kesällä aurinkolasit, syksyllä huivi): palauttaa välimuistissa olevan kopion; vain luodulle hahmolle ja kun S.pc.sea on päällä.
function pcSeasonLook(L,se,force){try{if(!L||!L.cust||!(force||(S&&S.pc&&S.pc.sea)))return L;if(se==null)se=typeof caSeason==='function'?caSeason():0;se=se|0;if(se<1&&se!==3&&se!==2)return L;
 const k=se+'|'+[L.skin,L.hair,L.hs,L.shirt,L.pants,L.hat,L.hc,L.acc,L.dt,L.hood,L.big].join()+(L.x?JSON.stringify(L.x):'');if(PC_SL[k])return PC_SL[k];if(Object.keys(PC_SL).length>40)PC_SL={};const o=Object.assign({},L);
 if(se===3){if(!o.hat){o.hat='beanie';if(o.hc===o.shirt)o.hc='#e2504c'}if(!o.acc)o.acc='scarf'}
 else if(se===1){if(!o.acc)o.acc='shades'}
 else if(se===2){if(!o.acc)o.acc='scarf'}
 return PC_SL[k]=o}catch(e){return L}}
const GY_OL='#1a1020';
function gyR(g,x,y,w,h,c){g.fillStyle=GY_OL;g.fillRect(x-.8,y-.8,w+1.6,h+1.6);g.fillStyle=c;g.fillRect(x,y,w,h)}
function gyBack(g,x,y,L,s){const hs=L.hs|0,hc=L.hair;g.fillStyle=hc;
 if(hs===1){g.beginPath();g.roundRect(x-8,y-33,16,25,5);g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+3,y-30,5,21)}
 else if(hs===3){g.beginPath();g.roundRect(x-5.5,y-31,11,17,3);g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+1.5,y-26,4,11)}
 else if(hs===2){g.lineCap='round';g.strokeStyle=hc;g.lineWidth=2.4;g.beginPath();for(let i=-3;i<=3;i++){g.moveTo(x+i*2.1,y-30);g.lineTo(x+i*2.7+s*.9*(i%2?1:-1),y-14+(i%2?0:2))}g.stroke();g.lineCap='butt'}
 else if(hs===5){ell(g,x-8.5,y-23+s*.6,2.8,4.6);ell(g,x+8.5,y-23-s*.6,2.8,4.6)}
 else if(hs===9){g.beginPath();g.roundRect(x-8,y-32,16,17,5);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+3,y-29,5,13)}}
function gyFront(g,x,y,L){const hs=L.hs|0,hc=L.hair;if(hs===6)return;g.fillStyle=hc;
 if(hs===4){poly(g,[x-3,y-31,x-2.5,y-39,x-.8,y-34,x,y-42,x+1.2,y-34,x+3,y-39,x+3,y-31]);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(x,y-28.5,6.6,Math.PI*1.08,Math.PI*1.92);g.fill();return}
 const sd=hs===1||hs===2?7:hs===3?3:hs===9?6:4;
 if(hs===7){g.beginPath();g.arc(x,y-36.2,3.5,0,7);g.fill();g.strokeStyle=GY_OL;g.lineWidth=1;g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-1.6,y-37.6,1.6,1.2);g.fillStyle=hc}
 g.beginPath();g.arc(x,y-28.5,6.8,Math.PI,0);g.fill();g.fillRect(x-6.8,y-29,2,sd);g.fillRect(x+4.8,y-29,2,sd);
 g.strokeStyle=GY_OL;g.lineWidth=1;g.beginPath();g.arc(x,y-28.5,7.2,Math.PI*1.02,Math.PI*1.98);g.stroke();
 g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1.2;g.beginPath();g.arc(x,y-28.5,5.2,Math.PI*1.1,Math.PI*1.55);g.stroke()}
const PX_ALIAS={mohi:'mohikaani',maybach:'tomi',pastori:'linnea',saunamies:'jussi'};
const PX_FACES=['player','liekki','joro','mohikaani','riekko','pahlav','dimmu','pena','tomi','olio','tuija','mirri'];
const PX_PEOPLE=new Map();
// K54: suoraan edestä (back=false) tai takaa: vasen puolisko ja sen peilikuva vastavaiheisesta askelkuvasta, jolloin jalat ja kädet vuorottelevat.
function pxStraight(L,back,frame){
 const s=back?33:31,A=pxCustom(L,back,frame,{st:1}),B=frame<0?A:pxCustom(L,back,(frame+4)&7,{st:1});
 return spr(68,120,g=>{g.imageSmoothingEnabled=false;g.drawImage(A,0,0,s,120,0,0,s,120);g.translate(2*s,0);g.scale(-1,1);g.drawImage(B,0,0,s,120,0,0,s,120)})}
// dir: 0–3 vinot (bitti 2 = selkä, bitti 1 = oikealle), K54: 4 alas, 5 oikealle, 6 ylös, 7 vasemmalle. phase = askeleen vaihe tai null.
function pxGuy(g,x,y,look,dir=0,scale=1,phase=null){
 const l=look==='player'?pcSeasonLook(PLOOK):look;
 if(!g||!l||!l.shirt||!(scale>0)||!Number.isFinite(scale)||typeof document==='undefined')return false;
 const frame=Number.isFinite(phase)?Math.floor(phase*8)&7:-1,v=dir>3?(dir&1?'side':dir===4?'sf':'sb'):dir>1?'b':'f',
  key=[v,frame,l.skin,l.hair,l.shirt,l.pants,l.hat,l.hc,l.acc,l.dt,l.hs,l.hood,l.big].join('|');
 let im=PX_PEOPLE.get(key);
 if(!im){im=v==='sf'||v==='sb'?pxStraight(l,v==='sb',frame):pxCustom(l,v==='side'?'side':v==='b',frame);if(PX_PEOPLE.size>=256)PX_PEOPLE.delete(PX_PEOPLE.keys().next().value);PX_PEOPLE.set(key,im)}
 const w=68,h=120,foot=110,base=v==='sf'?31:v==='sb'?33:34,flip=v==='side'?dir===5:v==='f'||v==='b'?!!(dir&1):false,r=scale*50/foot;
 // K53: pienennettäessä pehmennys (ei sahalaitaa), suurennettaessa terävät pikselit
 let z=1;try{const m=g.getTransform&&g.getTransform();if(m&&Number.isFinite(m.a))z=Math.hypot(m.a,m.b)}catch(e){}
 g.save();g.imageSmoothingEnabled=z*r<.95;g.translate(Math.round(x),Math.round(y));
 if(flip)g.scale(-1,1);
 g.drawImage(im,0,0,w,h,-Math.round(base*r),-Math.round(foot*r),Math.round(w*r),Math.round(h*r));g.restore();return true
}

// Luodun artistin ja kyläläisten oma pikselipiirto. Sama mittakaava seistessä ja kävellessä.
// K54: back='side' = sivukuva (kasvot vasemmalle). o.st = lähde suoralle etu/takakuvalle (pxStraight): jalat ja kädet keskilinjassa ilman sivuliikettä.
function pxCustom(L,back,frame=-1,o){
 return spr(68,120,g=>{
  const ink='#170f25',gold='#ffd46b',hi='#fff4c638',shade='#1e0e354d',deep='#1c102780',
   skin=L.skin||'#e4b088',hair=L.hair||'#422936',shirt=L.shirt,pants=L.pants||'#363047',
   hc=L.hc||'#fbcc58',hs=L.hs|0,hat=L.hat,acc=L.acc,b=L.big?3:0;
  const walk=frame>=0,a=frame*Math.PI/4,stride=walk?Math.cos(a):0,bob=walk?-[0,1,2,1][frame%4]:0,near=back?-1:1,st=!!(o&&o.st),LX=st?(back?33:31):34;
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function oval(x,y,w,h,c){
   g.fillStyle=c;
   for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/((h+.2)*(h+.2))));
    g.fillRect(x-r,y+j,2*r+1,1)}
  }
  // Portaattoman pehmennyksen sijasta kokonaisia pikselirivejä.
  function fill(c,p){
   let lo=120,up=0;
   for(let i=1;i<p.length;i+=2){lo=Math.min(lo,p[i]);up=Math.max(up,p[i])}
   const edges=[];g.fillStyle=c;
   for(let y=lo;y<up;y++){
    edges.length=0;
    for(let i=0,k=p.length-2;i<p.length;k=i,i+=2){
     const u=p[i+1],v=p[k+1];
     if((u>y)!==(v>y))edges.push(Math.round(p[i]+(y+.5-u)*(p[k]-p[i])/(v-u)))
    }
    edges.sort((m,n)=>m-n);
    for(let i=0;i<edges.length;i+=2)g.fillRect(edges[i],y,edges[i+1]-edges[i],1)
   }
  }
  function line(c,w,...p){
   g.fillStyle=c;g.beginPath();
   const o=w>>1;
   for(let i=2;i<p.length;i+=2){
    const dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],len=Math.max(1,Math.abs(dx),Math.abs(dy));
    for(let j=0;j<=len;j++)g.rect(p[i-2]+Math.round(dx*j/len)-o,p[i-1]+Math.round(dy*j/len)-o,w,w)
   }
   g.fill()
  }
  function patch(c,...p){fill(c,p);line(ink,1,...p,p[0],p[1])}
  function disc(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c)}
  function leg(side){
   const f=side*near,d=stride*f,lift=walk?Math.max(0,-Math.sin(a)*f):0;
   const q=st?0:1,x=LX+side*7,ax=x+Math.round(q*(-d*8+lift*4)),ay=102+f*3*q+Math.round((back?-4:4)*d-lift*8);
   const k=x-Math.round(q*(d*4+lift*6)),y=90+bob+f*q-Math.round(lift*3);
   const seam=(col,w,dx)=>line(col,w,x+dx,77+bob,k+dx,y,ax+dx,ay-3);
   // Kengät ja kaksivärinen pohja
   disc(ax-3,ay+3,10,6,'#656078');oval(ax-3,ay+2,9,4,'#272440');
   box(ax-11,ay+6,15,1,'#afa6be');box(ax-10,ay+7,11,1,'#787187');
   box(ax-11,ay+2,5,3,'#645f7f');box(ax-10,ay+2,4,1,'#e1d6dd');
   seam(ink,14,0);seam(pants,12,0);seam('#1d133334',4,4);seam('#e5deff1a',2,-4);
   line(shade,2,k-4,y+1,k+2,y-1);box(ax-5,ay,10,2,shade);box(ax-4,ay-1,5,1,hi);
   if(f<0&&!st)seam('#20103045',11,0);
   else{line(shade,1,x+side*4,81,k+side*4,y-2);box(k-4,y+3,5,1,hi)}
   if(!back){box(ax-6,ay+2,4,1,'#a4a1b4');box(ax-7,ay+4,4,1,'#888496')}
  }
  function arm(side){
   const f=side*near,sw=st?0:Math.round(f*stride*6),x=34+side*(14+b),y=48+(st?0:f*3);
   const elbow=x+side*3+Math.round(sw*.5),hand=x+side*4+sw,h=y+28-(st?Math.round(Math.max(0,-stride*side)*4):Math.round(Math.abs(sw)*.5));
   disc(hand,h,5,6,skin);box(hand+2,h-1,2,5,shade);box(hand-3,h,2,3,hi);box(hand-1,h+3,1,2,shade);
   const sleeve=(col,w,dx)=>line(col,w,x+dx,y+4,elbow+dx,y+13,hand+dx,h-8);
   sleeve(ink,12,0);sleeve(shirt,10,0);sleeve('#1d103324',3,3);sleeve('#ffffff12',2,-3);
   disc(x,y+3,6,6,shirt);oval(x,y+6,5,4,shirt);box(x-3,y,4,1,hi);
   line(shade,2,x+3,y+1,elbow+3,y+11);
   line(shade,2,elbow-3,y+14,elbow+2,y+12);box(hand-5,h-6,11,4,ink);box(hand-4,h-6,9,3,shirt);box(hand-4,h-5,9,2,shade);
   if(f<0&&!st)sleeve('#16092c29',9,0)
  }
  if(back==='side'){sideV();return}
  function sideV(){
   const LEG=f=>{const d=stride*f,lift=walk?Math.max(0,-Math.sin(a)*f):0,x=34,ax=x+Math.round(-d*11-lift*3),ay=104-Math.round(lift*7),
     kx=x+Math.round(-d*5-lift*6),ky=91+bob-Math.round(lift*3),seam=(c,w,dx)=>line(c,w,x+dx,77+bob,kx+dx,ky,ax+dx,ay-3);
    seam(ink,14,0);seam(pants,12,0);seam('#e5deff1a',2,-4);
    disc(ax-2,ay+3,9,5,'#656078');oval(ax-1,ay+2,7,3,'#272440');box(ax-12,ay+6,17,1,'#afa6be');box(ax-11,ay+7,14,1,'#787187');box(ax-11,ay+2,4,3,'#645f7f');
    if(f<0)seam('#20103045',11,0)};
   const ARM=f=>{const s=-stride*f,hx=34+Math.round(-s*9),hy=76-Math.round(Math.abs(s)*3),ex=36+Math.round(-s*4),ey=63,
     sleeve=(c,w,dx)=>line(c,w,34+dx,49,ex+dx,ey,hx+dx,hy-7);
    sleeve(ink,12,0);sleeve(shirt,10,0);sleeve('#ffffff12',2,-3);
    disc(hx,hy,5,6,skin);box(hx+1,hy-1,2,5,shade);box(hx-5,hy-7,11,4,ink);box(hx-4,hy-7,9,3,shirt);disc(34,51,7,7,shirt);
    if(f<0)sleeve('#16092c29',9,0)};
   oval(34,110,19,5,'#130d293d');LEG(-1);LEG(1);g.translate(0,bob);ARM(-1);
   patch(shirt,26-b,43,42,42,47,48,47,72,44,81,34,82,25-b,80,22-b,70,23-b,52);
   fill(shade,[40,43,47,48,47,72,44,81,38,81,42,70,42,52]);box(24-b,53,2,17,hi);
   if(L.hood){disc(43,45,8,6,shirt);oval(43,44,5,3,shade);box(25-b,48,1,10,'#fff3d4')}
   else if(L.dt===1)fill(hc,[23-b,58,47,58,47,64,23-b,64]);
   else if(L.dt===2)oval(29-b,65,2,2,hc);
   else if(L.dt===3)box(24-b,49,1,30,hc);
   if(acc==='bag'){line(ink,5,42,45,30,72);line('#916341',3,42,45,30,72);patch('#a85d36',44,62,53,62,53,77,44,78);box(45,66,8,3,shade);box(48,66,3,3,gold)}
   if(acc==='chain'){line(ink,3,27,44,25,54);line(gold,1,27,44,25,54);disc(25,56,2,3,gold)}
   ARM(1);
   if(acc==='scarf'){patch('#c74858',22,41,45,41,46,49,23,50);patch('#a43551',41,45,49,46,52,62,46,62);box(46,57,6,2,gold)}
   if(acc==='phones'){line('#40334d',3,24,46,38,43);disc(38,46,6,7,'#39314c');disc(38,46,4,5,'#77668e');box(36,45,4,2,'#65f5eb')}
   const cap0=hat!=='wiz'&&hs!==6&&hs!==4,ll=hs===9?43:hs===3?54:hs===1?60:0;
   if(cap0&&ll)patch(hair,38,22,52,24,55,ll-6,52,ll,47,ll-3,43,ll-6,40,40);
   if(cap0&&hs===2)for(let i=0;i<5;i++)lock(40+i*3,24+i*2,22+i*4,2+i,i);
   if(cap0&&hs===5){patch(hair,45,24,54,26,57,40,53,51,50,42);box(47,27,8,3,hc)}
   disc(33,26,18,18,skin);
   fill(skin,[17,20,15,27,11,32,14,35,15,39,19,44,27,46,33,44,30,30]);line(ink,1,15,25,12,31,11,32,14,35,15,39,19,44,26,46);
   fill(shade,[38,10,48,15,51,26,49,36,42,42,44,28]);line(shade,1,13,33,15,35);
   box(19,29,4,5,'#fff0d6');box(19,29,2,5,ink);box(19,33,2,1,'#6a4451');box(20,29,1,1,'#fffdf4');line(ink,2,17,26,23,25);
   line('#692a3d',1,15,40,20,40);oval(23,36,3,1,'#e9665840');
   if(acc==='glasses'||acc==='shades'){const p=[16,28,25,28,25,34,23,36,18,36,16,34,16,28];if(acc==='shades')fill('#272042',p);line(ink,2,...p);line(ink,1,25,30,36,31);
    line(acc==='shades'?'#6fcdd2':'#fff8df88',1,18,33,21,30)}
   if(acc==='beard'){fill(hair,[15,37,20,46,30,47,37,40,36,35,30,40,22,42,17,38]);line(ink,1,15,37,20,46,30,47,37,40)}
   if(cap0){
    patch(hair,16,22,17,14,23,9,33,6,44,8,51,14,53,24,52,33,48,40,41,41,38,34,37,25,30,21,22,20);
    fill(shade,[38,8,48,12,52,22,51,33,47,39,43,38,45,24]);line(hi,2,21,14,27,10);line(hi,2,31,9,38,8);
    if(!(hs===0||hs===3))fill(hair,[14,18,25,17,22,24,16,26]);
    if(hs===7&&!hat){disc(48,11,8,7,hair);line(hi,2,44,9,48,6);box(43,16,11,2,hc)}
   }else{
    fill(shade,[42,12,49,20,50,30,44,36,40,33,45,24]);box(25,12,7,2,hi);
    if(hs===4&&!hat){patch(hair,22,14,23,5,27,10,31,2,35,9,40,3,42,10,47,6,47,15,34,13);line(hi,2,26,10,29,6)}
   }
   disc(37,32,4,5,skin);box(36,31,2,4,shade);box(37,36,2,1,hi);
   if(hat){
    const cap=hat==='police'?'#30466b':hat==='wiz'?'#7443cc':hc;
    if(hat==='wiz'){disc(33,21,27,4,cap);patch(cap,17,21,30,6,42,1,44,7,49,21,36,24,24,24);fill(shade,[38,6,47,21,37,23]);box(31,14,2,6,gold);box(29,16,6,2,gold)}
    else if(hat==='crown'){patch(gold,15,10,22,17,28,6,34,16,41,6,46,16,52,10,50,22,35,25,17,24);line('#b26437',2,17,21,30,22,49,19);disc(29,18,3,3,'#ec4f78')}
    else if(hat==='tophat'){disc(33,21,25,4,cap);patch(cap,19,6,47,6,46,22,33,24,20,21);disc(33,6,14,3,cap);box(20,16,26,5,deep);box(22,10,3,5,hi)}
    else{
     if(hat!=='band'){patch(cap,14,21,15,14,21,8,30,5,40,5,49,9,54,16,54,22,39,25,22,24);fill(shade,[38,6,49,9,53,16,53,21,44,22,43,13]);line(hi,2,19,15,23,10,30,8)}
     if(hat==='beanie'){disc(38,6,6,4,cap);for(let i=0;i<5;i++)line(shade,1,30+i*2,9,20+i*7,19)}
     patch(cap,14,17,30,20,54,17,54,23,34,26,14,24);line(shade,1,15,23,32,25,52,22);
     if(hat==='beanie')for(let x=16;x<53;x+=3)box(x,20,1,4,shade);
     if(hat==='cap'||hat==='police'){patch(hat==='cap'?cap:'#242035',2,24,16,21,18,26,4,27);if(hat==='police')disc(22,15,4,4,gold)}
     if(hat==='fur'){disc(38,30,6,10,cap);disc(33,17,19,7,cap);box(40,28,3,6,shade)}
     if(hat==='sauna')disc(33,21,24,4,cap);
     if(hat==='band')patch(cap,50,20,56,22,58,34,53,32);
    }
   }
  }
  oval(34,110,23,5,'#130d293d');leg(-near);leg(near);
  g.translate(0,bob);if(!st)arm(-near);
  const mid=st?LX:back?37:30;
  patch(shirt,18-b,48,29,41,43,43,51+b,50,51+b,71,49+b,79,39,82,20-b,80,16-b,76,17-b,60);
  fill(shade,[38,47,51+b,50,49+b,77,39,81,31,80,39,76,42,60]);
  box(19-b,53,2,19,hi);line(shade,2,19-b,73,28,76,43,74);
  if(L.hood){
   if(!back){patch(shirt,23,66,34,66,39,72,37,76,21,75,20,71);box(23,66,11,1,hi);
    for(const x of [25,31]){box(x,49,1,11,'#fff3d4');box(x-1,59,3,2,ink)}}
  }else if(L.dt===1){fill(hc,[18-b,58,36,61,49+b,58,49+b,64,36,67,18-b,64]);box(39,61,9,4,shade)}
  else if(L.dt===2){for(const x of [mid-7,mid,mid+7])for(const y of [56,65,73])oval(x,y+(x===mid?2:0),2,2,hc)}
  else if(L.dt===3&&!back){box(mid-1,48,3,32,shade);box(mid,49,1,30,hc);box(mid-1,52,3,4,'#f3edc8')}
  if(acc==='bag'){line(ink,5,21,46,43,71);line('#916341',3,21,46,43,71);patch('#a85d36',35,67,48,65,49,78,36,80);box(36,71,12,3,shade);box(40,71,4,3,gold)}
  if(acc==='chain'&&!back){line(ink,3,18,47,23,55,29,59,40,49);line(gold,1,18,47,23,55,29,59,40,49);disc(29,60,3,4,gold)}
  arm(near);if(st)arm(-near);
  if(L.hood){disc(34,47,17,7,shirt);oval(34,46,13,5,shade)}
  if(acc==='scarf'){patch('#c74858',18,42,47,42,46,50,36,54,23,52,18,49);box(32,51,7,14,'#a43551');box(32,59,7,2,gold);line('#ffac80',1,21,48,28,50,40,49)}
  if(acc==='phones'){disc(32,47,16,6,'#40334d');if(!back)for(const cx of [21,40]){disc(cx,51,6,7,'#39314c');disc(cx,51,4,5,'#77668e');box(cx-2,50,4,2,'#65f5eb')}}
  if(!back&&acc!=='scarf'&&acc!=='phones'){disc(31,43,7,6,skin);oval(31,43,6,4,shade)}
  // Hiusten pituudet tulevat kasvojen taakse. Vain erikseen valittu parta ulottuu leualle.
  function lock(x,y,len,dx,i){
   const curl=Math.round(Math.sin(i*3+1)*2),end=x+dx,tip=y+len;
   const strand=(c,w,o)=>line(c,w,x+o,y,x+o+curl,y+7,end+o-curl,tip-6,end+o,tip);
   strand(ink,6,0);strand(hair,4,0);strand('#13092936',1,1);
   box(x+curl-1,y+5,2,2,hi);box(end-1,tip-2,2,2,shade);
   if(i%4===1){box(end-curl-2,tip-7,5,3,ink);box(end-curl-1,tip-6,4,1,gold)}
  }
  function lengths(){
   if(hs===2){
    if(back){oval(34,37,17,14,hair);for(let i=0;i<7;i++)lock(18+i*5,25+i%3,24+[0,5,8,7,9,4,0][i],i-2,i)}
    else{lock(16,18,21,-2,2);lock(46,21,32,7,2);lock(49,23,24,7,3);lock(45,24,26,2,1)}
   }else if(hs===5){
    for(const x of [15,52]){const d=x<34?-1:1;
     patch(hair,x-4,24,x+4,23,x+5+d*3,40,x+d*4,51,x-5+d*3,42);
     box(x-4,26,9,3,hc);line(hi,2,x-1,31,x+d*3,42)}
   }else if(hs===1||hs===9||hs===3){
    const l=hs===9?43:hs===3?54:60,x=back?(hs===3?24:15):39;
    if(st&&!back)patch(hair,11,22,20,22,21,l-6,17,l,12,l-3,10,l-10);
    patch(hair,x,23,51,22,55,l-7,52,l,48,l-4,45,l,42,l-3,x+4,l+1,x,l-4);
    for(let i=x+3;i<51;i+=4){line(shade,2,i,26,i+2,l-8,i,l-5);box(i+1,36,1,5,hi)}
    if(!back&&(hs!==3||st))lock(16,21,hs===9?17:24,-2,0)
   }
  }
  if(!back)lengths();
  disc(33,26,18,18,skin);
  if(!back){
   // Leuka, posket, ohimo ja nenän varjo.
   patch(skin,17,23,28,16,46,22,46,34,41,40,34,45,24,45,19,42,16,36);
   fill(shade,[17,23,44,21,45,33,40,40,33,45,24,45,31,43,37,39,39,31,36,25,24,24,17,27]);
   fill('#ffb37742',[18,35,22,34,24,36,20,38]);oval(35,36,3,1,'#e9665840');
   line('#fff0cb55',1,19,27,18,32);box(25,34,1,2,hi);line('#62233780',1,26,33,25,36,28,36);
   const glasses=acc==='glasses'||acc==='shades';
   for(const [x,w] of st?[[19,5]]:[[19,5],[30,7]]){
    const by=x===19?26:25;
    line(ink,2,x-1,by+1,x+1,by,x+w-2,by+1);
    if(acc!=='shades'){
     box(x,29,w,5,'#fff0d6');box(x,29,4,5,ink);box(x,33,3,1,'#6a4451');
     box(x+1,29,2,2,'#fffdf4');box(x-1,28,w+1,1,ink);box(x+w-1,29,1,1,ink)
    }
    if(glasses){
     const x0=x-2,x1=x+w+1;
     const p=[x0,28,x1,28,x1,34,x1-2,36,x0+2,36,x0,34,x0,28];
     if(acc==='shades')fill('#272042',p);
     line(ink,2,...p);line(acc==='shades'?'#6fcdd2':'#fff8df88',1,x+1,33,x+4,30)
    }
   }
   if(glasses){box(24,29,st?7:5,2,ink);box(38,29,7,2,ink)}
   if(acc==='beard'){
    patch(hair,19,37,23,40,34,39,41,33,40,41,34,48,29,51,23,48,19,43);
    box(25,39,8,3,skin);line(hi,1,23,42,26,46);box(31,44,2,3,shade)
   }
   line('#692a3d',1,24,40,30,40,32,38);box(25,41,4,1,'#aa4b4966');box(26,42,3,1,hi)
  }else lengths();
  if(hat!=='wiz'&&hs!==6&&hs!==4){
   // Kupu ja hiusraja vaihtuvat kampauksen mukaan.
   const short=hs===0||hs===3;
   const edge=back?[51,31,44,35,36,37,25,35,18,31,15,28]:
    short?[51,30,43,32,42,35,39,31,39,23,34,25,35,21,27,24,29,20,21,24,22,21,15,25]:
    hs===8||hs===7?[51,32,41,34,41,26,37,21,30,18,23,18,15,22]:
    [51,31,42,33,40,28,39,23,32,20,26,22,18,24,14,28];
   patch(hair,13,22,15,16,19,11,26,8,36,6,45,9,51,14,54,23,...edge);
   fill(shade,[34,7,44,9,51,15,53,24,50,30,42,31,45,22,42,16]);
   if(short){
    fill(hair,[14,19,11,19,17,14,15,13,24,9,22,7,34,7,33,5,43,8,48,14]);
    line(ink,1,13,22,11,19,17,14,15,13,24,9,22,7,34,7,33,5,43,8,50,13);
    for(let i=0;i<4;i++){const x=17+i*6,y=i===0?17:14;line(hi,2,x,y,x+6,y-3);line(shade,1,x+2,y+4,x+8,y+1)}
   }else for(let i=0;i<5;i++){
    const x=17+i*6,y=17-Math.min(i,4-i)*2;
    line(hi,2,x,y,x+3,y-3);line(shade,1,x+2,y+3,x+6,y);
   }
   if(back){
    const end=hs===9?41:hs===1||hs===2||hs===3?34:39;
    fill(hair,[16,23,52,22,50,end-5,42,end,33,end+1,24,end-2,18,end-5]);
    fill(shade,[19,27,24,end-6,32,end-4,44,end-7,50,24,49,end-5,40,end+1,30,end,23,end-2]);
    for(let i=0;i<5;i++){
     const x=19+i*6,y=22+(i*7)%4;
     line(shade,1,x,y,x+2,y+4,x+2,end-5);box(x+1,y-2,2,2,hi)
    }
    if(short||hs===8)line(ink,1,20,end-5,26,end,30,end-1,33,end+1,39,end,41,end-2,45,end-3,49,end-7)
   }
   if(hs===2){
    for(let i=0;i<6;i++){
     const x=18+6*i,y=8+Math.abs(i-3);
     line(ink,6,31+i,10,x+1,y+4,x-2,18+i%2*2);
     line(hair,4,31+i,10,x+1,y+4,x-2,18+i%2*2);box(x-1,y+4,2,2,hi)
    }
    if(!back){lock(46,16,14,-3,0);lock(50,17,20,2,1)}
    if(back)for(let i=0;i<6;i++)line(shade,2,17+i*6,20,20+i*6,25,19+i*6,31)
   }
   if(hs===7&&!hat){disc(back?26:44,10,9,7,hair);line(hi,2,back?22:40,9,back?26:44,6);box(back?21:39,15,11,2,hc)}
  }else{
   fill(shade,[42,12,49,20,50,30,44,36,40,33,45,24]);
   box(25,12,7,2,hi);box(22,14,3,2,hi);
   if(hs===4&&!hat){
    patch(hair,19,22,18,14,21,15,23,7,26,10,31,3,33,7,39,4,40,9,45,8,43,15,back?42:36,back?35:13,29,15);
    line(hi,2,22,17,25,12);line(hi,2,28,13,31,8);line(shade,2,34,12,38,8)
   }
  }
  const ear=back||st?16:45;
  disc(ear,33,4,5,skin);box(ear-2,32,4,1,shade);box(ear-1,33,2,2,shade);box(ear-1,36,2,1,hi);
  if(!back&&!st){box(ear-4,32,2,5,skin);box(ear-3,36,2,1,shade)}
  if(hat){
   const cap=hat==='police'?'#30466b':hat==='wiz'?'#7443cc':hc;
   if(hat==='wiz'){
    disc(33,21,27,4,cap);patch(cap,16,21,26,6,40,3,47,9,38,7,48,21,36,24,24,24);
    fill(shade,[38,8,47,21,37,23]);box(30,14,2,6,gold);box(28,16,6,2,gold)
   }else if(hat==='crown'){
    patch(gold,14,10,23,17,29,6,38,16,51,9,49,22,35,25,18,24);
    line('#b26437',2,17,21,30,22,49,19);disc(29,18,3,3,'#ec4f78')
   }else if(hat==='tophat'){
    disc(33,21,26,4,cap);patch(cap,17,6,48,6,46,22,33,24,19,21);
    disc(32,6,16,3,cap);box(20,16,26,5,deep);box(21,10,3,5,hi)
   }else{
    if(hat!=='band'){
     patch(cap,13,20,14,14,20,8,29,5,40,5,49,9,54,16,54,21,39,25,22,24);
     fill(shade,[35,6,48,9,53,16,53,21,43,22,42,13]);
     line(hi,2,18,15,22,10,29,8)
    }
    if(hat==='beanie'){
     disc(33,7,6,4,cap);
     for(let i=0;i<5;i++)line(shade,1,29+i*2,9,18+i*7,19)
    }
    patch(cap,13,17,29,20,53,17,54,23,34,26,14,24);
    line(shade,1,15,23,32,25,52,22);
    if(hat==='beanie')for(let x=16;x<53;x+=3)box(x,20,1,4,shade);
    if((hat==='cap'||hat==='police')&&!back){
     patch(hat==='cap'?cap:'#242035',17,21,41,23,29,27,8,25);
     if(hat==='police')disc(30,15,4,4,gold)
    }
    if(hat==='fur'){disc(50,27,6,10,cap);disc(33,17,19,7,cap);box(46,27,3,6,shade)}
    if(hat==='sauna'){disc(33,21,24,4,cap);line(ink,1,30,5,30,3,35,3,35,5)}
   }
  }
 })
}
function guy(g,x,y,L,ph,mv,jump){ // x,y = jalkojen kohta
 if(pxGuy(g,x,y-(jump||0),L,L.dir||0,.79,mv?ph*2:null))return;
 const s=mv?Math.sin(ph*12):0,j=jump||0,up=j>2.5,sh=Math.max(.5,1-Math.min(j,14)*.03);
 g.fillStyle='rgba(0,0,0,.35)';ell(g,x,y,9*sh,3.5*sh);
 if(L.player){g.strokeStyle='rgba(125,255,106,.8)';g.lineWidth=2;g.beginPath();g.ellipse(x,y,13,5.5,0,0,7);g.stroke()}
 y-=j;const yb=mv?y-Math.abs(s)*1.5:y; // vartalo hypähtelee askeleen tahdissa
 const la=9-Math.max(0,s)*3,ra=9+Math.min(0,s)*3;
 gyR(g,x-5,y-9,4,la,L.pants);gyR(g,x+1,y-9,4,ra,L.pants);g.fillStyle='#16111c';g.fillRect(x-5.5,y-9+la-2.5,5,2.5);g.fillRect(x+.5,y-9+ra-2.5,5,2.5);
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+2.5,y-9,2.5,ra-2.5);
 gyBack(g,x,yb,L,s);
 // vartalo
 const bw=L.big?2.2:0; // L.big: tukevampi vartalo
 g.fillStyle=GY_OL;g.beginPath();g.roundRect(x-7.8-bw,yb-22.8,15.6+bw*2,16.6,4.5+bw);g.fill();
 g.fillStyle=L.shirt;g.beginPath();g.roundRect(x-7-bw,yb-22,14+bw*2,15,4+bw);g.fill();
 g.fillStyle='rgba(0,0,0,.17)';g.beginPath();g.roundRect(x+2+bw,yb-22,5,15,3);g.fill();
 g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-6-bw,yb-21,2,9);
 // L.hood: hupparin kenguru-tasku ja nyörit
 if(L.hood){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.roundRect(x-5-bw*.5,yb-15,10+bw,5.5,2);g.fill();g.fillStyle='#d8d8de';g.fillRect(x-2.4,yb-21,1,5);g.fillRect(x+1.4,yb-21,1,4.2)}
 const dt=L.hood?0:L.dt|0;
 if(dt===1){g.fillStyle=L.hc||'#fff';g.fillRect(x-7,yb-16,14,2.2)}
 else if(dt===2){g.fillStyle=L.hc||'#fff';g.beginPath();g.arc(x,yb-14,2.6,0,7);g.fill()}
 else if(dt===3){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-.5,yb-21,1,14);g.fillStyle=L.hc||'#fff';g.fillRect(x-6,yb-12,3,2.5)}
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x-7,yb-9,14,2);g.fillStyle='#d8c27a';g.fillRect(x-1,yb-9,2,2);
 if(L.acc==='bag'){g.strokeStyle='#5a3d22';g.lineWidth=1.6;g.beginPath();g.moveTo(x-6,yb-21);g.lineTo(x+6,yb-9);g.stroke();g.fillStyle='#7a5230';g.fillRect(x+3,yb-12,6,5)}
 g.fillStyle=L.skin;poly(g,[x-3,yb-22,x+3,yb-22,x,yb-18.5]); // kaula-aukko
 // kädet
 if(up){gyR(g,x-10-bw,y-31,3,11,L.shirt);gyR(g,x+7+bw,y-31,3,11,L.shirt);g.fillStyle=L.skin;g.fillRect(x-10-bw,y-34,3,3);g.fillRect(x+7+bw,y-34,3,3)}
 else{const a=s*2.2;gyR(g,x-10-bw,yb-20+a,3,9,L.shirt);gyR(g,x+7+bw,yb-20-a,3,9,L.shirt);g.fillStyle=L.skin;g.fillRect(x-10-bw,yb-11+a,3,3);g.fillRect(x+7+bw,yb-11-a,3,3)}
 // pää
 const hy=yb;
 if(L.hood){g.fillStyle=L.shirt;g.beginPath();g.ellipse(x,hy-22,8.6,3.6,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,hy-21.6,6.6,2,0,0,Math.PI);g.fill()} // huppu niskassa
 g.fillStyle=L.skin;g.beginPath();g.arc(x,hy-27,6.5,0,7);g.fill();g.strokeStyle=GY_OL;g.lineWidth=1.1;g.stroke();
 g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.arc(x,hy-27,6.5,-.5,1.3);g.lineTo(x,hy-27);g.fill();
 gyFront(g,x,hy,L);
 g.fillStyle='rgba(235,100,100,.22)';ell(g,x-4.4,hy-24.6,1.6,1.1);ell(g,x+4.4,hy-24.6,1.6,1.1);
 g.fillStyle='#1a1020';
 if(L.player&&!L.cust)g.fillRect(x-5,hy-28,10,3);else{g.fillRect(x-3.5,hy-27,2,2);g.fillRect(x+1.5,hy-27,2,2);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-3.5,hy-27,.8,.8);g.fillRect(x+1.5,hy-27,.8,.8)}
 g.fillStyle='rgba(70,20,20,.6)';g.fillRect(x-1,hy-23.3,2,.8);
 if(L.acc==='shades'){g.fillStyle='#0c0a12';g.beginPath();g.roundRect(x-5.6,hy-28.4,4.6,3.2,1.2);g.roundRect(x+1,hy-28.4,4.6,3.2,1.2);g.fill();g.fillRect(x-1,hy-27.8,2,.9);g.fillStyle='rgba(160,200,255,.45)';g.fillRect(x-4.6,hy-27.9,1.4,.8);g.fillRect(x+2,hy-27.9,1.4,.8)}
 else if(L.acc==='glasses'){g.strokeStyle='#1a1020';g.lineWidth=1;g.beginPath();g.arc(x-2.6,hy-26,2.2,0,7);g.moveTo(x+4.8,hy-26);g.arc(x+2.6,hy-26,2.2,0,7);g.moveTo(x-.4,hy-26);g.lineTo(x+.4,hy-26);g.stroke()}
 else if(L.acc==='beard'){g.fillStyle=L.hair;g.beginPath();g.arc(x,hy-26.5,6.4,.15,Math.PI-.15);g.lineTo(x,hy-24);g.fill()}
 else if(L.acc==='scarf'){g.fillStyle=L.hc||'#e2504c';g.fillRect(x-7,yb-22,14,3.2);g.fillRect(x+3,yb-20,3,8);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+3,yb-16,3,1)}
 if(L.hat==='wiz'){g.fillStyle='#5b2d9a';poly(g,[x-9,hy-31,x+2,hy-49,x+9,hy-31]);g.fillStyle='#4a2380';poly(g,[x+2,hy-49,x+9,hy-31,x+1,hy-31]);g.fillStyle='#ffd84a';g.fillRect(x-1,hy-39,3,3);g.fillStyle='#46207a';g.fillRect(x-9,hy-32,18,2.5)}
 if(L.hat==='beanie'){g.fillStyle=L.hc||'#e2504c';g.beginPath();g.arc(x,hy-29.5,7.2,Math.PI,0);g.fill();g.beginPath();g.arc(x,hy-37.5,2.2,0,7);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-7,hy-31.2,14,1.6)}
 if(L.hat==='cap'){g.fillStyle=L.hc||'#2d6cdf';g.beginPath();g.arc(x,hy-29.5,7,Math.PI,0);g.fill();g.fillRect(x-2,hy-31.5,11,2.5);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-2,hy-29.5,11,.8)}
 // uudet päähineet (K11): sauna (huopahattu), fur (karvalakki), band (otsapanta), crown (kruunu), tophat (silinteri), police (virkalakki)
 if(L.hat==='sauna'){g.fillStyle='#cdbf9a';g.beginPath();g.ellipse(x,hy-31,9.4,2.2,0,0,7);g.fill();g.fillStyle=L.hc||'#e8dcc0';g.beginPath();g.roundRect(x-5.4,hy-39,10.8,9,3);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-5.4,hy-33,10.8,1.6)}
 else if(L.hat==='fur'){g.fillStyle=L.hc||'#7a5a40';g.beginPath();g.arc(x,hy-29.5,7.6,Math.PI,0);g.fill();g.fillRect(x-8.6,hy-31,3.2,8);g.fillRect(x+5.4,hy-31,3.2,8);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-7,hy-31.6,14,1.4);g.fillStyle='#ffd84a';g.fillRect(x-.8,hy-34.6,1.6,1.6)}
 else if(L.hat==='band'){g.fillStyle=L.hc||'#e2504c';g.fillRect(x-7,hy-31,14,2.4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-7,hy-30.4,14,.7);g.fillStyle=L.hc||'#e2504c';g.fillRect(x+6.4,hy-29.5,1.8,4.5)}
 else if(L.hat==='crown'){g.fillStyle='#ffd84a';poly(g,[x-6,hy-31,x-6,hy-37,x-3,hy-33.5,x,hy-38,x+3,hy-33.5,x+6,hy-37,x+6,hy-31]);g.fillStyle='#e2504c';g.fillRect(x-.9,hy-34,1.8,1.8)}
 else if(L.hat==='tophat'){g.fillStyle='#15101f';g.fillRect(x-4.8,hy-41,9.6,10);g.fillRect(x-8.4,hy-31.6,16.8,2);g.fillStyle=L.hc||'#c4172e';g.fillRect(x-4.8,hy-33.4,9.6,1.8)}
 else if(L.hat==='police'){g.fillStyle='#1c2a4a';g.beginPath();g.arc(x,hy-29.5,7.4,Math.PI,0);g.fill();g.fillRect(x-8.2,hy-31.2,16.4,2.6);g.fillStyle='#0c1426';g.fillRect(x-3,hy-29,10,1.4);g.fillStyle='#ffd84a';g.fillRect(x-1,hy-34,2,2.2)}
 if(L.acc==='chain'){g.strokeStyle='#ffd84a';g.lineWidth=1.1;g.beginPath();g.moveTo(x-4.5,yb-22);g.quadraticCurveTo(x,yb-13,x+4.5,yb-22);g.stroke();g.fillStyle='#ffd84a';g.fillRect(x-1,yb-15.6,2,2)}
 if((L.player&&!L.cust)||L.acc==='phones'){g.strokeStyle=(L.player||L.cust)?'#15101f':(L.hc||'#15101f');g.lineWidth=2.5;g.beginPath();g.arc(x,hy-28,8,Math.PI*1.05,Math.PI*1.95);g.stroke();g.fillStyle=g.strokeStyle;g.fillRect(x-9.5,hy-30,3.5,6);g.fillRect(x+6,hy-30,3.5,6)}}
function bubble(g,x,y,ch,col){g.fillStyle=col;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.strokeStyle='rgba(20,12,28,.7)';g.lineWidth=1.2;g.stroke();txt(g,ch,x,y+.5,'700 12px system-ui','#15101f')}
// Nimettyjen hahmojen valmiit ulkonäöt guy():lle (K11): glook('pahlav') → uusi kopio, valinnaiset ylikirjoitukset glook('pahlav',{shirt:'#222'}). Tuntematon avain → mkLook().
const GLOOK={
 pahlav:{skin:'#e6b48a',hair:'#15101f',hs:0,shirt:'#17171d',pants:'#101016',hat:'cap',hc:'#0e0e12',acc:'shades',hood:1,big:1,dt:0},
 dimmu:{skin:'#d8b08c',hair:'#a8a8b0',hs:1,shirt:'#2a2f3a',pants:'#3b3020',hat:'fur',hc:'#7a5a40',acc:'beard',dt:3},
 mohikaani:{skin:'#e0b08a',hair:'#3a2414',hs:3,shirt:'#b8432f',pants:'#3b3020',hat:null,acc:'beard',dt:3,hc:'#e8d8a8'},
 liekki:{skin:'#e6b48a',hair:'#d9541e',hs:4,shirt:'#f08a1c',pants:'#2a2a3a',dt:2,hc:'#ffd84a'},
 riekko:{skin:'#e8b890',hair:'#4a2e18',hs:1,shirt:'#4a6b2a',pants:'#3b3020',hat:'band',hc:'#e2504c',acc:'beard',dt:0},
 pastori:{skin:'#e8bfa0',hair:'#9a9aa0',hs:7,shirt:'#1a1a22',pants:'#1a1a22',acc:'glasses',dt:1,hc:'#f4f4f4'},
 kanttori:{skin:'#e0b08a',hair:'#3a2a1a',hs:0,shirt:'#5a4a6a',pants:'#2a2a3a',acc:'glasses',dt:0},
 kylalainen:{skin:'#e0a878',hair:'#7a4a1c',hs:0,shirt:'#5a5a3a',pants:'#3b3020',hat:'cap',hc:'#e2504c',dt:3},
 poliisi:{skin:'#e0a878',hair:'#2b1d0e',hs:0,shirt:'#2d4a8a',pants:'#1c2a4a',hat:'police',dt:0},
 saunamies:{skin:'#e8b890',hair:'#eeeeee',hs:6,shirt:'#f4f4f4',pants:'#f4f4f4',hat:'sauna',hc:'#e8dcc0',big:1,dt:0}};
function glook(k,over){const b=GLOOK[k];const o=Object.assign({},b||mkLook());if(over)Object.assign(o,over);return o}

// ================= Puut ja rakennukset =================
// Puut: kolme kerrosta, varjopuoli, valopuoli ja kantavarjo. sn = lumi.
function mkPine(cols,sn){return spr(48,64,g=>{shadow(g,24,58,14);g.fillStyle='#4a3119';g.fillRect(21,46,6,12);g.fillStyle='#6b4a28';g.fillRect(21,46,2.5,12);
 [[44,18],[34,15],[23,11]].forEach(([y,w],i)=>{g.fillStyle=cols[i];poly(g,[24,y-22,24+w,y+4,24-w,y+4]);
  g.fillStyle='rgba(0,0,0,.2)';poly(g,[24,y-22,24+w,y+4,24+w/3,y+4]);g.fillStyle='rgba(255,255,255,.1)';poly(g,[24,y-22,24-w,y+4,24-w/3,y+4]);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(24-w+1,y+2,w*2-2,2.2);
  if(sn){g.fillStyle='#f4f9ff';poly(g,[24,y-22,24+w*.55,y-6,24+w*.2,y-9,24,y-5,24-w*.25,y-9,24-w*.55,y-6])}})})}
const PINE=mkPine(['#14502d','#1b6337','#237a44']);
function win(g,x,y){g.fillStyle='#5a381e';g.fillRect(x-1.2,y-1.2,14.4,14.4);g.fillStyle='#ffe9a0';g.fillRect(x,y,12,12);g.fillStyle='rgba(150,90,20,.2)';g.fillRect(x,y+8,12,4);
 g.strokeStyle='#6b3f22';g.lineWidth=1.3;g.beginPath();g.moveTo(x+6,y);g.lineTo(x+6,y+12);g.moveTo(x,y+6);g.lineTo(x+12,y+6);g.stroke();g.fillStyle='#4a2c16';g.fillRect(x-2,y+12.5,16,2)}
function mush(g,x,y,s){g.fillStyle='#e8dcc0';g.fillRect(x-5*s,y-22*s,10*s,22*s);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+1.5*s,y-22*s,3.5*s,22*s);
 g.fillStyle='#d6362f';g.beginPath();g.arc(x,y-22*s,17*s,Math.PI,0);g.fill();g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.arc(x,y-22*s,17*s,Math.PI*1.5,0);g.lineTo(x,y-22*s);g.fill();
 g.fillStyle='#a8231f';g.fillRect(x-17*s,y-23*s,34*s,2.2*s);g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(x-6*s,y-30*s,6*s,Math.PI*1.1,Math.PI*1.6);g.lineTo(x-6*s,y-27*s);g.fill();
 g.fillStyle='#fff';[[-8,-28],[2,-33],[9,-26],[-2,-25]].forEach(([a,b])=>{g.beginPath();g.arc(x+a*s,y+b*s,2.4*s,0,7);g.fill()})}

// ================= Pelaajan logo (K12) =================
// S.pc.logo={t teksti ('' = artistinimi), f fontti 0–5, p paletti 0–5, s symboli 0–7, l asettelu 0–2, a kaari/aalto 0–2, g hehku 0/1}. Piirretään kokonaan canvas-koodilla.
// pcLogoDraw(g,x,y,w,h,opts?): laatikon vasen yläkulma (x,y) ja koko (w,h); logo sovitetaan ja keskitetään laatikkoon. opts: {mono:'#hex',glow:true|false,logo:{…},artist:'…'} (logo/artist = esikatselu ilman S.pc:tä).
// pcLogoImg(w,h,opts?) -> välimuistissa oleva canvas (uusi kun pcLogoVer() muuttuu) · pcLogoVer() -> numero · pcLogoHTML(px) -> '<img class="pc-logo" …>' tai ''.
const PC_PAL=[
 {c:['#ff2bd6','#8a3cff','#2bd9ff'],o:'#1a0838',g:'#c66bff'},
 {c:['#ffe14a','#ff4fa8','#7a3cff','#27e0ff'],o:'#10062a',g:'#ff7ad1'},
 {c:['#d8ff8a','#4fcf5a','#1f7a3c'],o:'#08210f',g:'#7dff6a'},
 {c:['#9dffd8','#4fc3ff','#b06bff'],o:'#06142a',g:'#4fffd0'},
 {c:['#ffffff','#b8b8c4'],o:'#000000',g:'#ffffff'},
 {c:['#fff3b0','#ffd84a','#b8860b'],o:'#2a1a02',g:'#ffd84a'}];
const PC_FNT=[
 s=>'800 '+s+'px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",system-ui,sans-serif',
 s=>'italic 900 '+s+'px Impact,"Arial Black","Haettenschweiler",sans-serif',
 s=>'italic 700 '+s+'px "Segoe Script","Brush Script MT","Lucida Handwriting","Comic Sans MS",cursive',
 s=>'700 '+s+'px "Courier New",Consolas,monospace',
 s=>'800 '+s+'px "Trebuchet MS","Segoe UI",system-ui,sans-serif',
 s=>'900 '+s+'px "Arial Black",Impact,system-ui,sans-serif'];
function pcMeasure(g,s,fb){let w=0;try{w=+g.measureText(s).width}catch(e){}return w>0&&isFinite(w)?w:fb}
function pcGrad(g,x0,y0,x1,y1,cols){const gr=g.createLinearGradient(x0,y0,x1,y1);cols.forEach((c,i)=>gr.addColorStop(cols.length>1?i/(cols.length-1):0,c));return gr}
// yksi merkkijono keskitettynä origoon: hehku, ääriviiva, liukuvärjäys ja kiilto
function pcGlyph(g,str,size,P,fi,o){
 g.font=PC_FNT[fi](size);g.textAlign='center';g.textBaseline='middle';g.lineJoin=fi===1?'miter':'round';g.miterLimit=2.2;
 const lw=Math.max(1,size*(fi===2?.1:.16));
 if(o.glow){g.save();g.shadowColor=o.mono||P.g;g.shadowBlur=size*.55;g.strokeStyle=o.mono||P.o;g.lineWidth=lw;g.strokeText(str,0,0);g.restore()}
 if(!o.mono){g.strokeStyle=P.o;g.lineWidth=lw;g.strokeText(str,0,0)}
 g.fillStyle=o.mono||pcGrad(g,0,-size*.5,0,size*.5,P.c);g.fillText(str,0,0);
 if(!o.mono){g.fillStyle=pcGrad(g,0,-size*.5,0,size*.05,['rgba(255,255,255,.5)','rgba(255,255,255,0)']);g.fillText(str,0,0)}}
// kirjaimet reittiä pitkin: mode 1 kaari, 2 aalto (kullekin kirjaimelle paikka ja kallistus)
function pcPathText(g,str,cx,cy,size,fi,mode,P,o){
 const ch=Array.from(str);g.font=PC_FNT[fi](size);const sp=size*.03,ws=ch.map(c=>pcMeasure(g,c,size*.6)),tot=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1),amp=size*(mode===1?.3:.2);let cum=0;
 ch.forEach((c,i)=>{const x=cx-tot/2+cum+ws[i]/2,u=tot>0?(x-cx)/(tot/2):0;cum+=ws[i]+sp;
  let y,sl;if(mode===1){y=cy+amp*u*u-amp*.5;sl=amp*2*u/(tot/2||1)}else{const k=Math.PI*1.4;y=cy+amp*Math.sin(u*k);sl=amp*Math.cos(u*k)*k/(tot/2||1)}
  g.save();g.translate(x,y);g.rotate(Math.atan(sl*.9));pcGlyph(g,c,size,P,fi,o);g.restore()})}
// pikselifontti: teksti pieneen apucanvasiin, skaalaus ilman pehmennystä
function pcPixPlan(g,str,tw,th){let mw=0;spr(4,4,q=>{q.font=PC_FNT[3](14);mw=pcMeasure(q,str,str.length*8.4)});if(!(mw>0))mw=str.length*8.4;
 const cw=Math.ceil(mw)+4,ch=20;let sc=Math.min(tw/cw,th*.9/ch);if(sc>=2)sc=Math.floor(sc);return{cw,ch,sc,wid:cw*sc}}
function pcPixDraw(g,str,cx,cy,pl,P,o){const{cw,ch,sc}=pl,pm=spr(cw,ch,q=>{q.font=PC_FNT[3](14);q.textBaseline='middle';q.textAlign='left';q.fillStyle='#fff';q.fillText(str,2,10)}),
 col=spr(cw,ch,q=>{q.drawImage(pm,0,0);q.globalCompositeOperation='source-in';q.fillStyle=o.mono||pcGrad(q,0,3,0,17,P.c);q.fillRect(0,0,cw,ch)}),
 ol=spr(cw,ch,q=>{[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(d=>q.drawImage(pm,d[0],d[1]));q.globalCompositeOperation='source-in';q.fillStyle=o.mono||P.o;q.fillRect(0,0,cw,ch)});
 g.save();g.imageSmoothingEnabled=false;const x0=cx-cw*sc/2,y0=cy-ch*sc/2;
 if(o.glow){g.shadowColor=o.mono||P.g;g.shadowBlur=sc*5}
 if(!o.mono||o.glow)g.drawImage(ol,x0,y0,cw*sc,ch*sc);g.shadowBlur=0;g.shadowColor='transparent';g.drawImage(col,x0,y0,cw*sc,ch*sc);g.restore()}
// suunnitelma: fontti, koko ja leveys annettuun laatikkoon
function pcTextPlan(g,str,fi,mode,tw,th){
 if(fi===3){const p=pcPixPlan(g,str,tw,th);return{k:'pix',p,wid:p.wid}}
 if(fi===5){const n=Array.from(str).length,cols=n>9?2:1,rows=Math.ceil(n/cols),size=Math.max(4,Math.min(th/rows*.95,tw/cols*.95));return{k:'stack',size,cols,rows,wid:cols*size*.95}}
 const pr=100;g.font=PC_FNT[fi](pr);const mw=pcMeasure(g,str,str.length*pr*.6),size=Math.max(4,Math.min(th*.74/(mode?1.4:1),tw*pr/mw*.95));
 // Suora sanamerkki kahdelle riville vain, jos kirjaimet kasvavat selvästi.
 if(!mode&&size<th*.29&&str.length>=13){
  const words=str.split(/\s+/),parts=words.length>1?words:Array.from(str),sep=words.length>1?' ':'';
  let cut=Math.ceil(parts.length/2);
  if(sep)for(let i=1;i<parts.length;i++){
   if(Math.abs(parts.slice(0,i).join(sep).length-str.length/2)<Math.abs(parts.slice(0,cut).join(sep).length-str.length/2))cut=i}
  const lines=[parts.slice(0,cut).join(sep),parts.slice(cut).join(sep)];
  const width=Math.max(...lines.map(s=>pcMeasure(g,s,s.length*pr*.6)));
  const fit=Math.min(th*.37,tw*pr/width*.95);
  if(fit>size*1.25)return{k:'pair',size:fit,wid:width*fit/pr,lines}
 }
 return{k:'str',size,wid:Math.min(tw,mw*size/pr)}}
function pcTextDraw(g,pl,str,cx,cy,fi,mode,P,o){
 if(pl.k==='pair'){
  for(let i=0;i<2;i++)pcTextDraw(g,{k:'str',size:pl.size},pl.lines[i],cx,cy+(i-.5)*pl.size*1.18,fi,0,P,o);
  return
 }
 if(pl.k==='pix')return pcPixDraw(g,str,cx,cy,pl.p,P,o);
 if(pl.k==='stack'){const ch=Array.from(str),{size,cols,rows}=pl;ch.forEach((c,i)=>{const col=Math.floor(i/rows),row=i%rows;g.save();g.translate(cx+(col-(cols-1)/2)*size*.95,cy+(row-(rows-1)/2)*size*.92);pcGlyph(g,c,size,P,fi,o);g.restore()});return}
 if(mode)return pcPathText(g,str,cx,cy,pl.size,fi,mode,P,o);
 g.save();g.translate(cx,cy);if(fi===1)g.transform(1,0,-.16,1,0,0);pcGlyph(g,str,pl.size,P,fi,o);g.restore()}
// symbolit (0 ei mitään, 1 sieni, 2 silmäkolmio, 3 spiraali, 4 kuu, 5 kuusi, 6 yin-yang, 7 salama)
function pcSym(g,id,cx,cy,r,P,o){if(!id||!(r>0))return;g.save();g.lineJoin='round';g.lineCap='round';
 const lw=Math.max(1,r*.11),mono=o.mono,fillS=()=>mono||pcGrad(g,cx,cy-r,cx,cy+r,P.c);
 const fin=(fs)=>{if(!mono){g.save();if(o.glow){g.shadowColor=P.g;g.shadowBlur=r*.45}g.strokeStyle=P.o;g.lineWidth=lw*1.7;g.stroke();g.restore()}
  else if(o.glow){g.save();g.shadowColor=mono;g.shadowBlur=r*.4;g.fillStyle=mono;g.fill();g.restore()}
  g.fillStyle=fs||fillS();g.fill()};
 const rr=(x,y,w,h,q)=>{if(g.roundRect)g.roundRect(x,y,w,h,q);else g.rect(x,y,w,h)};
 if(id===1){g.beginPath();rr(cx-r*.34,cy,r*.68,r*.95,r*.2);fin(mono||'#f4eedc');
  g.beginPath();g.ellipse(cx,cy+r*.05,r,r*.8,0,Math.PI,0);g.closePath();fin();
  if(!mono){g.fillStyle='rgba(255,255,255,.88)';[[-.45,-.32,.2],[.1,-.55,.17],[.5,-.22,.15],[-.05,-.15,.12]].forEach(s=>{g.beginPath();g.arc(cx+s[0]*r,cy+s[1]*r,s[2]*r,0,7);g.fill()})}}
 else if(id===2){g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r*.98,cy+r*.8);g.lineTo(cx-r*.98,cy+r*.8);g.closePath();fin();
  if(!mono){g.beginPath();g.moveTo(cx-r*.5,cy+r*.28);g.quadraticCurveTo(cx,cy-r*.28,cx+r*.5,cy+r*.28);g.quadraticCurveTo(cx,cy+r*.7,cx-r*.5,cy+r*.28);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle=P.o;g.lineWidth=lw*.6;g.stroke();
   g.fillStyle=P.o;g.beginPath();g.arc(cx,cy+r*.28,r*.16,0,7);g.fill();g.fillStyle='#fff';g.fillRect(cx-r*.05,cy+r*.2,r*.07,r*.07)}}
 else if(id===3){g.beginPath();const T=Math.PI*2*3.1;for(let t=0;t<=T;t+=.18){const q=r*(.05+.93*t/T);g[t?'lineTo':'moveTo'](cx+q*Math.cos(t),cy+q*Math.sin(t))}
  if(!mono){g.save();if(o.glow){g.shadowColor=P.g;g.shadowBlur=r*.45}g.strokeStyle=P.o;g.lineWidth=r*.3;g.stroke();g.restore()}
  g.strokeStyle=mono||pcGrad(g,cx-r,cy-r,cx+r,cy+r,P.c);g.lineWidth=r*.15;g.stroke()}
 else if(id===4){const R=r,ri=r*.82,d=r*.4,a=(R*R-ri*ri+d*d)/(2*d),hh=Math.sqrt(Math.max(0,R*R-a*a));
  g.beginPath();g.arc(cx-d/2,cy,R,Math.atan2(-hh,a),Math.atan2(hh,a),true);g.arc(cx+d/2,cy,ri,Math.atan2(hh,a-d),Math.atan2(-hh,a-d),false);g.closePath();fin();
  g.beginPath();[[0,-1],[.3,-.3],[1,0],[.3,.3],[0,1],[-.3,.3],[-1,0],[-.3,-.3]].forEach((p,i)=>g[i?'lineTo':'moveTo'](cx+r*.5+p[0]*r*.24,cy-r*.42+p[1]*r*.24));g.closePath();fin(mono||'#fff6c0')}
 else if(id===5){g.beginPath();[[0,-1],[.45,-.25],[.25,-.25],[.7,.25],[.4,.25],[.9,.72],[.14,.72],[.14,1],[-.14,1],[-.14,.72],[-.9,.72],[-.4,.25],[-.7,.25],[-.25,-.25],[-.45,-.25]].forEach((p,i)=>g[i?'lineTo':'moveTo'](cx+p[0]*r,cy+p[1]*r));g.closePath();fin()}
 else if(id===6){const lt=mono?null:'#f6f2ff',dk=mono||P.o;
  g.beginPath();g.arc(cx,cy,r,0,7);if(lt)fin(lt);else{g.strokeStyle=mono;g.lineWidth=lw*1.2;g.stroke()}
  g.beginPath();g.moveTo(cx,cy-r);g.arc(cx,cy,r,-Math.PI/2,Math.PI/2,false);g.arc(cx,cy+r/2,r/2,Math.PI/2,-Math.PI/2,false);g.arc(cx,cy-r/2,r/2,Math.PI/2,-Math.PI/2,true);g.closePath();g.fillStyle=dk;g.fill();
  g.fillStyle=dk;g.beginPath();g.arc(cx,cy-r/2,r*.12,0,7);g.fill();if(lt){g.fillStyle=lt;g.beginPath();g.arc(cx,cy+r/2,r*.12,0,7);g.fill()}
  if(!mono){g.beginPath();g.arc(cx,cy,r,0,7);g.strokeStyle=pcGrad(g,cx-r,cy-r,cx+r,cy+r,P.c);g.lineWidth=lw*1.3;g.stroke()}}
 else if(id===7){g.beginPath();[[.15,-1],[-.55,.1],[-.05,.1],[-.3,1],[.6,-.2],[.05,-.2]].forEach((p,i)=>g[i?'lineTo':'moveTo'](cx+p[0]*r,cy+p[1]*r));g.closePath();fin()}
 g.restore()}
// kehäversio: kolikkomainen merkki, teksti ylänkaarella ja symboli keskellä
function pcCircle(g,str,cx,cy,R,sid,P,o){
 if(!o.mono){g.fillStyle='rgba(10,6,24,.82)';g.beginPath();g.arc(cx,cy,R,0,7);g.fill()}
 g.save();if(o.glow){g.shadowColor=o.mono||P.g;g.shadowBlur=R*.14}g.strokeStyle=o.mono||pcGrad(g,cx-R,cy-R,cx+R,cy+R,P.c);g.lineWidth=R*.07;g.beginPath();g.arc(cx,cy,R*.93,0,7);g.stroke();g.restore();
 const Rt=R*.68,ch=Array.from(str);let size=R*.46;g.font=PC_FNT[4](size);let ws=ch.map(c=>pcMeasure(g,c,size*.6)),span=ws.reduce((a,b)=>a+b,0)/Rt;
 if(span>Math.PI*1.7){size*=Math.PI*1.7/span;g.font=PC_FNT[4](size);ws=ch.map(c=>pcMeasure(g,c,size*.6));span=ws.reduce((a,b)=>a+b,0)/Rt}
 let cum=0;ch.forEach((c,i)=>{const a=-Math.PI/2-span/2+(cum+ws[i]/2)/Rt;cum+=ws[i];g.save();g.translate(cx+Rt*Math.cos(a),cy+Rt*Math.sin(a));g.rotate(a+Math.PI/2);pcGlyph(g,c,size,P,4,o);g.restore()});
 pcSym(g,sid,cx,cy+R*.12,R*.34,P,o)}
function pcLogoPaint(g,x,y,w,h,L,artist,o){
 const P=PC_PAL[L.p]||PC_PAL[0],mono=o.mono||null,oo={mono,glow:o.glow===true||(o.glow==null&&!!L.g&&!mono)},fi=PC_FNT[L.f]?L.f:0,mode=L.a|0,sid=L.s|0;
 let str=String(L.t||artist||'').trim()||String(artist||'?');if(fi===1||fi===3||fi===5)str=str.toUpperCase();
 g.save();try{const pad=Math.min(w,h)*.05;x+=pad;y+=pad;w-=pad*2;h-=pad*2;if(!(w>2&&h>2))return;
  if(fi===4){pcCircle(g,str,x+w/2,y+h/2,Math.min(w,h)/2,sid,P,oo);return}
  const lay=sid?L.l|0:0,gap=Math.min(w,h)*.06;let tx=x,ty=y,tw=w,th=h,d=0;
  if(lay===0&&sid){d=Math.min(h,w*.34);tw=w-d-gap}else if(lay===1&&sid){d=Math.min(h*.46,w*.5);th=h-d-gap;ty=y+d+gap}
  const pl=pcTextPlan(g,str,fi,mode,tw,th);
  if(lay===2&&sid){const sr=Math.min(h,w*.7)*.55;g.save();g.globalAlpha=mono?.5:.34;pcSym(g,sid,x+w/2,y+h/2,sr,P,{mono,glow:false});g.restore();pcTextDraw(g,pl,str,x+w/2,y+h/2,fi,mode,P,oo)}
  else if(lay===1&&sid){pcSym(g,sid,x+w/2,y+d/2,d/2,P,oo);pcTextDraw(g,pl,str,x+w/2,ty+th/2,fi,mode,P,oo)}
  else if(sid){const grp=d+gap+pl.wid,ox=x+(w-grp)/2;pcSym(g,sid,ox+d/2,y+h/2,d/2*.94,P,oo);pcTextDraw(g,pl,str,ox+d+gap+pl.wid/2,y+h/2,fi,mode,P,oo)}
  else pcTextDraw(g,pl,str,x+w/2,y+h/2,fi,mode,P,oo)}
 finally{g.restore()}}
function pcLogoDraw(g,x,y,w,h,opts){try{opts=opts||{};const pc=(typeof S!=='undefined'&&S&&S.pc)||null,L=pcNorm({logo:opts.logo||(pc&&pc.logo)}).logo,art=opts.artist!=null?pcClean(opts.artist,PC_ARTMAX):pcArtist();pcLogoPaint(g,+x||0,+y||0,+w||0,+h||0,L,art,opts)}catch(e){}}
let PC_LSIG='',PC_LV=1,PC_IC={},PC_ICV=-1,PC_HC={};
function pcLogoVer(){let sig='';try{const l=S&&S.pc&&S.pc.logo;sig=(l?[l.t,l.f,l.p,l.s,l.l,l.a,l.g].join('|'):'')+'#'+pcArtist()}catch(e){}if(sig!==PC_LSIG){PC_LSIG=sig;PC_LV++}return PC_LV}
function pcLogoImg(w,h,opts){w=Math.max(8,w|0);h=Math.max(8,h|0);opts=opts||{};
 if(opts.logo||opts.artist!=null)return spr(w,h,g=>pcLogoDraw(g,0,0,w,h,opts));
 const v=pcLogoVer();if(v!==PC_ICV){PC_IC={};PC_ICV=v}
 const k=w+'x'+h+'|'+(opts.mono||'')+'|'+(opts.glow==null?'':+!!opts.glow);let c=PC_IC[k];
 if(!c){c=spr(w,h,g=>pcLogoDraw(g,0,0,w,h,opts));if(Object.keys(PC_IC).length>16)PC_IC={};PC_IC[k]=c}return c}
function pcLogoHTML(px){try{px=Math.max(12,Math.min(240,(+px||32)|0));const k=px+'|'+pcLogoVer();if(PC_HC[k]!==undefined)return PC_HC[k];
 const w=Math.round(px*3.6),c=pcLogoImg(w*2,px*2);let u='';try{u=c&&c.toDataURL?c.toDataURL('image/png'):''}catch(e){}
 const r=typeof u==='string'&&u.indexOf('data:')===0?'<img class="pc-logo" src="'+u+'" width="'+w+'" height="'+px+'" alt="'+esc(pcArtist())+'">':'';
 if(Object.keys(PC_HC).length>24)PC_HC={};PC_HC[k]=r;return r}catch(e){return''}}

// ---------- K14: asset-apurit canvas-piirtoon ----------

