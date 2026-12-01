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
const DJLOOK={skin:'#c68650',hair:'#2b1d0e',shirt:'#15131c',pants:'#2a2a3a',hat:'cap',acc:'phones',hc:'#2d6cdf'};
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
 const k=se+'|'+[L.skin,L.hair,L.hs,L.shirt,L.pants,L.hat,L.hc,L.acc,L.dt,L.hood,L.big].join();if(PC_SL[k])return PC_SL[k];if(Object.keys(PC_SL).length>40)PC_SL={};const o=Object.assign({},L);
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
function guy(g,x,y,L,ph,mv,jump){ // x,y = jalkojen kohta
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
// Tähtitaivas: palauttaa esirenderöidyn spriten (w×h), jossa tähdet ja himmeä vyö. Sama siemen → sama taivas.
function mkStars(w,h,n,seed){return spr(w,h,g=>{const r=seeded((seed|0)+7);for(let i=0;i<(n|0);i++){const x=r()*w,y=r()*h*.8,s=r(),a=.3+r()*.7;g.fillStyle='rgba(255,255,255,'+a.toFixed(2)+')';g.fillRect(Math.round(x),Math.round(y),s>.93?2:1,s>.93?2:1)}})}
// Revontulinauha: t = aika (s), kaistat piirretään pystysuorina pehmeinä viiruina. Kevyt (≈ w/6 suorakulmiota per nauha).
function auroraBand(g,w,y0,amp,t,hue,alpha,step){step=step||6;const A=alpha==null?.16:alpha;
 for(let x=0;x<w;x+=step){const k=x/w,yy=y0+Math.sin(k*5+t*.5)*amp+Math.sin(k*11-t*.8)*amp*.35,hh=amp*2.2+Math.sin(k*7+t*.6)*amp*.8;
  const gr=g.createLinearGradient(0,yy-hh,0,yy+hh*.3);gr.addColorStop(0,'hsla('+hue+',90%,60%,0)');gr.addColorStop(.55,'hsla('+(hue+(k*40)|0)+',90%,62%,'+A+')');gr.addColorStop(1,'hsla('+hue+',90%,60%,0)');g.fillStyle=gr;g.fillRect(x,yy-hh,step+.5,hh*1.3)}}

// ================= Puut ja rakennukset =================
// Puut: kolme kerrosta, varjopuoli, valopuoli ja kantavarjo. sn = lumi.
function mkPine(cols,sn){return spr(48,64,g=>{shadow(g,24,58,14);g.fillStyle='#4a3119';g.fillRect(21,46,6,12);g.fillStyle='#6b4a28';g.fillRect(21,46,2.5,12);
 [[44,18],[34,15],[23,11]].forEach(([y,w],i)=>{g.fillStyle=cols[i];poly(g,[24,y-22,24+w,y+4,24-w,y+4]);
  g.fillStyle='rgba(0,0,0,.2)';poly(g,[24,y-22,24+w,y+4,24+w/3,y+4]);g.fillStyle='rgba(255,255,255,.1)';poly(g,[24,y-22,24-w,y+4,24-w/3,y+4]);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(24-w+1,y+2,w*2-2,2.2);
  if(sn){g.fillStyle='#f4f9ff';poly(g,[24,y-22,24+w*.55,y-6,24+w*.2,y-9,24,y-5,24-w*.25,y-9,24-w*.55,y-6])}})})}
function mkLeaf(trunk,C,birch){return spr(48,64,g=>{shadow(g,24,58,14);g.fillStyle=trunk;g.fillRect(21,38,6,20);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(24.5,38,2.5,20);
 if(birch){g.fillStyle='#3a3530';[41,47,53].forEach(y=>g.fillRect(21+(y%3),y,3,1.5))}
 if(!C){g.strokeStyle=trunk;g.lineWidth=2;[[24,38,12,20],[24,38,36,22],[24,40,24,12],[24,46,14,34],[24,46,35,33]].forEach(a=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()});
  g.fillStyle='#f4f9ff';[[12,20],[36,22],[24,12],[18,29],[30,28]].forEach(a=>ell(g,a[0],a[1],4,2));return}
 g.fillStyle='rgba(0,0,0,.22)';ell(g,24,38,17,6);
 [[C[0],24,30,15],[C[1],15,26,10],[C[2],33,27,10],[C[3],23,19,10]].forEach(([c,x,y,r])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.arc(x+r*.25,y+r*.3,r*.78,-.2,2.6);g.fill()});
 g.fillStyle='rgba(255,255,255,.17)';[[19,17,5],[11,23,3.5],[28,25,3.5],[22,27,4]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()})})}
const PINE=mkPine(['#14502d','#1b6337','#237a44']),PINE2=mkPine(['#0f4030','#15523c','#1c684b']);
const LEAFT=mkLeaf('#5a3d22',['#1f6b33','#2a8140','#2a8140','#37984d']);
const TREES=[PINE,PINE,PINE2,LEAFT];
function win(g,x,y){g.fillStyle='#5a381e';g.fillRect(x-1.2,y-1.2,14.4,14.4);g.fillStyle='#ffe9a0';g.fillRect(x,y,12,12);g.fillStyle='rgba(150,90,20,.2)';g.fillRect(x,y+8,12,4);
 g.strokeStyle='#6b3f22';g.lineWidth=1.3;g.beginPath();g.moveTo(x+6,y);g.lineTo(x+6,y+12);g.moveTo(x,y+6);g.lineTo(x+12,y+6);g.stroke();g.fillStyle='#4a2c16';g.fillRect(x-2,y+12.5,16,2)}
function mush(g,x,y,s){g.fillStyle='#e8dcc0';g.fillRect(x-5*s,y-22*s,10*s,22*s);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+1.5*s,y-22*s,3.5*s,22*s);
 g.fillStyle='#d6362f';g.beginPath();g.arc(x,y-22*s,17*s,Math.PI,0);g.fill();g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.arc(x,y-22*s,17*s,Math.PI*1.5,0);g.lineTo(x,y-22*s);g.fill();
 g.fillStyle='#a8231f';g.fillRect(x-17*s,y-23*s,34*s,2.2*s);g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(x-6*s,y-30*s,6*s,Math.PI*1.1,Math.PI*1.6);g.lineTo(x-6*s,y-27*s);g.fill();
 g.fillStyle='#fff';[[-8,-28],[2,-33],[9,-26],[-2,-25]].forEach(([a,b])=>{g.beginPath();g.arc(x+a*s,y+b*s,2.4*s,0,7);g.fill()})}
// rakennuksen esirenderöinti: ääriviiva (source-in -ääriviiva 4 suuntaan) + pehmeä maavarjo; fn piirtää vain rungon (110x100, kanta (55,92))
function mkBld(sw,fn){const body=spr(110,100,fn),ol=spr(110,100,q=>{[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>q.drawImage(body,d[0],d[1]));q.globalCompositeOperation='source-in';q.fillStyle='rgba(22,12,30,.8)';q.fillRect(0,0,110,100)});
 const c=spr(110,100,g=>{g.fillStyle='rgba(0,0,0,.14)';ell(g,58,92,sw+7,(sw+7)*.3);shadow(g,55,92,sw);g.drawImage(ol,0,0);g.drawImage(body,0,0)});c.ol=1;return c}
function bWall(g,x,y,w,h,c,ln){g.fillStyle=c;g.fillRect(x,y,w,h);if(ln){g.fillStyle=ln;for(let i=y+6;i<y+h-4;i+=6)g.fillRect(x,i,w,1)}
 g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x,y,3,h);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+w-5,y,5,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+h-6,w,6)}
function bGable(g,x0,x1,ax,ay,by,c1,c2){g.fillStyle=c1;poly(g,[x0,by,ax,ay,ax,by]);g.fillStyle=c2;poly(g,[ax,ay,x1,by,ax,by]);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=1;g.beginPath();
 for(let y=ay+5;y<by-1;y+=5){const f=(y-ay)/(by-ay);g.moveTo(ax-(ax-x0)*f,y);g.lineTo(ax+(x1-ax)*f,y)}g.stroke();g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0+2,by,x1-x0-4,3)}
function bDoor(g,x,y,w,h,c,knob){g.fillStyle='#2a1a0e';g.fillRect(x-1,y-1,w+2,h+1);g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+w/2,y,w/2,h);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+2,w/2-2,h/2-3);g.fillStyle=knob||'#ffd84a';g.fillRect(x+w-4,y+h*.55,2,2)}
const BSPR={ // 110x100, kanta kohdassa (55,92)
 home:mkBld(46,g=>{bWall(g,21,50,68,42,'#d8c7a0','rgba(90,70,40,.2)');
  g.fillStyle='#7a2b2a';g.fillRect(70,20,10,22);g.fillStyle='#5a1e1e';g.fillRect(70,20,10,3);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(70,23,3,19);
  bGable(g,9,101,55,15,52,'#c4504d','#a83c3a');g.fillStyle='#8a2f2d';g.fillRect(53,15,4,3);
  g.fillStyle='#a89a80';g.fillRect(44,90,22,3);bDoor(g,48,67,14,24,'#6b3f22');win(g,27,62);win(g,71,62);
  [27,71].forEach(x=>{g.fillStyle='#2f6b4a';g.fillRect(x-4.5,62,3,12);g.fillRect(x+13.5,62,3,12);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x-4.5,62,1,12);g.fillRect(x+13.5,62,1,12)});
  g.fillStyle='#2a1a0e';g.fillRect(65,70,1,2);g.fillStyle='#ffd84a';g.fillRect(64,72,3,4);g.fillStyle='#b8860b';g.fillRect(64,75,3,1);g.fillStyle='#7a4a22';g.fillRect(45,88,20,2);
  [27,71].forEach(x=>{g.fillStyle='#5a381e';g.fillRect(x-1,76,14,4);['#ff7ad1','#ffd84a','#ff5fa8','#fff'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(x+i*3.4,74,2.2,2.5)});g.fillStyle='#3f9a48';g.fillRect(x,76,12,1.5)});
  txt(g,'♪',55,42,'700 15px system-ui','#fff')}),
 shop:mkBld(50,g=>{bWall(g,15,44,80,48,'#4a4f78','rgba(255,255,255,.04)');g.fillStyle='#2a2d48';g.fillRect(13,40,84,5);g.fillStyle='#c66bff';g.fillRect(11,31,88,15);g.fillStyle='#a04fd8';g.fillRect(11,42,88,4);
  g.fillStyle='#ffe9a0';for(let i=0;i<9;i++)g.fillRect(14+i*9.6,30,3,2);txt(g,'KONEET',55,38.5,'700 10px system-ui','#fff');
  g.fillStyle='#2a2d48';g.fillRect(20,52,44,28);g.fillStyle='#9fe8ff';g.fillRect(22,54,40,24);g.fillStyle='rgba(255,255,255,.35)';poly(g,[24,54,34,54,26,78,22,78]);g.fillStyle='#f4f4f4';g.fillRect(27,66,30,8);g.fillStyle='#222';for(let i=0;i<7;i++)g.fillRect(30+i*4,66,2,5);
  g.fillStyle='#ffb347';[0,1,2].forEach(i=>{g.beginPath();g.arc(32+i*9,60,2.2,0,7);g.fill()});g.fillStyle='#ff5fa8';g.fillRect(50,59,10,2);
  g.fillStyle='#1c1e34';g.fillRect(69,59,18,33);g.fillStyle='#2a2d48';g.fillRect(70,60,16,32);g.fillStyle='#9fe8ff';g.fillRect(73,64,10,10);g.fillStyle='#ffd84a';g.fillRect(82,80,2,2);
  for(let i=0;i<11;i++){g.fillStyle=i%2?'#f4f4f4':'#c66bff';g.fillRect(19+i*4,48,4,3);g.beginPath();g.arc(21+i*4,51,2,0,Math.PI);g.fill()}
  g.fillStyle='rgba(0,0,0,.2)';g.fillRect(19,53,44,2);g.fillStyle='#ff5fa8';g.fillRect(71,50,14,6);g.fillStyle='#ffe9a0';g.fillRect(73,52,10,2)}),
 job:mkBld(54,g=>{g.fillStyle='#8a8f98';g.fillRect(9,46,92,46);g.fillStyle='#9aa0aa';g.beginPath();g.moveTo(9,48);g.quadraticCurveTo(55,14,101,48);g.fill();
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(9,48);g.quadraticCurveTo(55,14,55,26);g.lineTo(55,48);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(9,46,92,3);
  g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=1;for(let x=13;x<101;x+=6){g.beginPath();g.moveTo(x,46);g.lineTo(x,92);g.stroke()}
  g.fillStyle='rgba(0,0,0,.22)';g.fillRect(96,46,5,46);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(9,86,92,6);
  g.fillStyle='#3a3e46';g.fillRect(33,59,36,33);g.fillStyle='#4f545d';g.fillRect(34,60,34,32);g.strokeStyle='#6d727b';for(let y=64;y<92;y+=5){g.beginPath();g.moveTo(34,y);g.lineTo(68,y);g.stroke()}
  g.fillStyle='#a8763e';g.strokeStyle='#6b4a22';g.lineWidth=1;[[78,78,14],[82,65,13]].forEach(([x,y,s])=>{g.fillRect(x,y,s,s);g.strokeRect(x,y,s,s);g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+s);g.stroke()});
  g.fillStyle='#ffd84a';g.fillRect(14,52,16,6);g.fillStyle='#15101f';for(let i=0;i<4;i++)g.fillRect(16+i*4,52,2,6);
  g.fillStyle='#2a2d34';g.fillRect(45,54,2,4);g.fillRect(40,56,12,2);g.fillStyle='#ffe9a0';g.fillRect(42,58,8,2.5);
  for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffd84a':'#15101f';g.fillRect(34+i*4.2,88,4.2,3)}}),
 sauna:mkBld(44,g=>{for(let i=0;i<6;i++){g.fillStyle=i%2?'#7a5230':'#8d6239';g.fillRect(23,56+i*6,64,6);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(23,56+i*6,64,1.5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(23,60+i*6,64,2)}
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(82,56,5,36);g.fillStyle='#6b6b76';g.fillRect(70,28,8,16);g.fillStyle='#55555f';g.fillRect(70,28,3,16);g.fillStyle='#3a3a42';g.fillRect(69,27,10,3);
  bGable(g,13,97,55,30,58,'#4c4c58','#3d3d46');g.fillStyle='rgba(120,160,90,.35)';g.fillRect(17,56,76,2);
  bDoor(g,48,70,13,22,'#4a2e18');g.fillStyle='#5a381e';g.fillRect(69,67,11,11);g.fillStyle='#ffe9a0';g.fillRect(70,68,9,9);g.fillStyle='#5a381e';g.fillRect(74,68,1,9);
  g.fillStyle='#a67c4a';g.fillRect(26,84,16,3);g.fillStyle='#8d6239';g.fillRect(26,87,3,5);g.fillRect(39,87,3,5);
  [[93,89],[98,89],[95.5,84.5]].forEach(([x,y])=>{g.fillStyle='#e8e4da';g.beginPath();g.arc(x,y,2.8,0,7);g.fill();g.fillStyle='#a8763e';g.beginPath();g.arc(x,y,1.2,0,7);g.fill()});
  g.fillStyle='#6b4a22';g.fillRect(52,66,5,1.5);g.fillStyle='#c9a36a';g.fillRect(50,60,9,5);g.fillStyle='#4a2e18';g.fillRect(52,62,5,1)}),
 party:mkBld(50,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f4f4f4':'#ff5fa8';g.fillRect(17+i*9.5,58,9.6,34)}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(17,58,76,4);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(77,58,16,34);
  for(let i=0;i<8;i++){g.fillStyle=i%2?'#ff5fa8':'#f4f4f4';poly(g,[55,22,9+i*11.5,58,9+(i+1)*11.5+.5,58])}g.fillStyle='rgba(0,0,0,.16)';poly(g,[55,22,98,58,55,58]);
  g.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<8;i++){const x=9+i*11.5;poly(g,[x,58,x+5.7,63,x+11.5,58])}
  g.fillStyle='#1a0e2c';g.beginPath();g.moveTo(43,92);g.quadraticCurveTo(55,56,67,92);g.fill();g.fillStyle='#2a1840';g.beginPath();g.moveTo(46,92);g.quadraticCurveTo(55,64,64,92);g.fill();
  ['#ffd84a','#7dff6a','#4fc3ff','#ff7ad1','#ffd84a','#7dff6a'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(20+i*14,60+(i%2)*3,2,0,7);g.fill()});
  g.strokeStyle='#888';g.lineWidth=2;g.beginPath();g.moveTo(55,22);g.lineTo(55,6);g.stroke();g.fillStyle='#7dff6a';poly(g,[55,6,70,11,55,16])}),
 forest:mkBld(42,g=>{g.fillStyle='rgba(60,110,50,.5)';ell(g,52,91,34,5);mush(g,40,92,1.3);mush(g,72,92,.85);g.fillStyle='#4a3119';g.fillRect(89,62,6,30);g.fillStyle='#6b4a22';g.fillRect(90,62,3,30);
  g.fillStyle='#a8763e';poly(g,[80,58,100,58,107,64,100,70,80,70]);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(80,66,24,4);g.fillStyle='#4a3119';g.fillRect(84,62,14,1.5);g.fillRect(84,65,10,1.5)})};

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
 const pr=100;g.font=PC_FNT[fi](pr);const mw=pcMeasure(g,str,str.length*pr*.6),size=Math.max(4,Math.min(th*.74/(mode?1.4:1),tw*pr/mw*.95));return{k:'str',size,wid:Math.min(tw,mw*size/pr)}}
function pcTextDraw(g,pl,str,cx,cy,fi,mode,P,o){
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
// drawPanel9(g,img,x,y,w,h,edge?,sc?) – piirtää 9-slice-paneelin (asImg('panelBrown'|'panelBeige'|'insetBrown'|'insetBeige'|'btnBrown'…) tms.) alueelle x,y,w,h.
// edge = reunan leveys lähdekuvassa (oletus 16), sc = piirtoskaala (oletus 1; esim. 2 = kaksinkertainen reuna). Pikseligrafiikka: ei pehmennystä, kokonaislukukoordinaatit.
// Palauttaa true jos piirsi; false jos kuva puuttuu (assetit ovat valinnaisia → piirrä varapiirto, esim. drawPanel9(...)||piirraVara()).
function drawPanel9(g,img,x,y,w,h,edge,sc){
 try{if(!g||!img||!(img.naturalWidth>0)||!(img.naturalHeight>0))return false;
  const iw=img.naturalWidth,ih=img.naturalHeight,e=Math.max(1,Math.min(edge==null?16:+edge||16,Math.floor(Math.min(iw,ih)/2)-1)),k=sc>0?+sc:1;
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);if(!(w>0&&h>0))return false;
  let d=Math.round(e*k);d=Math.max(1,Math.min(d,Math.floor(w/2),Math.floor(h/2)));
  const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  const mw=iw-2*e,mh=ih-2*e,cw=w-2*d,ch=h-2*d;
  // kulmat
  g.drawImage(img,0,0,e,e,x,y,d,d);g.drawImage(img,iw-e,0,e,e,x+w-d,y,d,d);g.drawImage(img,0,ih-e,e,e,x,y+h-d,d,d);g.drawImage(img,iw-e,ih-e,e,e,x+w-d,y+h-d,d,d);
  // reunat ja keskus (venytetään)
  if(cw>0){g.drawImage(img,e,0,mw,e,x+d,y,cw,d);g.drawImage(img,e,ih-e,mw,e,x+d,y+h-d,cw,d)}
  if(ch>0){g.drawImage(img,0,e,e,mh,x,y+d,d,ch);g.drawImage(img,iw-e,e,e,mh,x+w-d,y+d,d,ch)}
  if(cw>0&&ch>0)g.drawImage(img,e,e,mw,mh,x+d,y+d,cw,ch);
  g.imageSmoothingEnabled=sm;return true}catch(e){return false}}
// fdFont(px,narrow?) – canvas-fonttimerkkijono otsikkofontilla ('Kenney Future', varafontit); ennen fontin latausta selain käyttää varafonttia
function fdFont(px,narrow,weight){return(weight||'600')+' '+(px||14)+'px '+(narrow?"'Kenney Future Narrow','Kenney Future'":"'Kenney Future','Kenney Future Narrow'")+',system-ui,sans-serif'}
// asIconDraw(g,nimi,x,y,px,väri) – piirtää game-icons-ikonin canvasille (Path2D, vasen yläkulma x,y, koko px); palauttaa false jos ikonia ei ole ladattu. Esim. asIconDraw(g,'wine-glass',x,y,18,'#fff')||emojiVara
function asIconDraw(g,name,x,y,px,col){try{const d=typeof AS!=='undefined'&&AS.ico&&AS.ico[name];if(!d||typeof Path2D==='undefined')return false;
 g.save();g.translate(x,y);g.scale(px/512,px/512);g.fillStyle=col||'#fff';g.fill(new Path2D(d));g.restore();return true}catch(e){return false}}

