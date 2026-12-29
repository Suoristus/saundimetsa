// ================= kaupunki.js: Helsingin kaupunkialueet (K50) =================
// SCREENS.kaupunki: iso yhtenäinen Stadi (Rautatieasema, Tuomiokirkko, Kauppatori, Kaisaniemi, Hakaniemi, Kallio, Sörnäinen, Suvilahti, Kalasatama/Sompasauna, Pasila)
// Itäkeskus, Kontula ja Espoo ovat samalla kartalla (helsinki.js, K83). Sama 2:1-projektio kuin kylässä: tasokoordinaatit x itään, y etelään, woIsoX/woIsoY.
// Rakennukset ovat assets/pixel-proto/stadi/-kuvia (puuttuva kuva piirretään laatikkona). Alue = KP_R[id]: kadut, puistot, aukiot, vesi, radat, sillat,
// maamerkit (b), kalusteet (pr), asemat (st). Korttelit täytetään katujen varsille siemennetyllä satunnaisella (kpFill), joten asettelu pysyy samana.
// Tila S.kp={r,x,y,n:{alue:käynnit},w:{viikkokohtaiset}}. Julkiset: kpOpen(), kpGo(alue,asema), kpHome(), kpTravel(back), KP_R.
// Pääsy: kylän Matkat & pysäkki → juna Stadiin, kun Stadi on auki (kommuunin vara-avain). Hinnat: juna 20 €, metro / lähijuna 3 €.
const KP_C=20,KP_DIR='assets/pixel-proto/stadi/',KP_IM={},KP_CAM={u:0,v:0};
let KP=/** @type {any} */(null),kpPl={x:0,y:0,tx:null,ty:null,path:null,pi:0,dir:1,str:0,walk:false,jt:0,jn:0},kpNear=null,kpToastT=0,kpToastS='';
// Alueet, joiden kuva tulee 3D:stä (proto3d/stadi.js, astra.js). vis = 3D-näkymä on esillä. Muut alueet (Tallinna, temppeli) piirtyvät vielä täällä.
const KP_3D={r:['stadi','porvoo','oulu','tampere','astra'],vis:false},kp3d=r=>!!r&&KP_3D.r.some(k=>KP_R[k]===r);
// Astran rakennusten vanhojen kuvien koot: 3D:n paikat ja ovet on laskettu niistä
const KP_MIT={astra_portti:[136,101],masala_bussipysakki:[87,65],astra_suomisaundi_lava:[355,238],astra_pyorre_lava:[406,272],astra_chillilava:[309,213],astra_sirkuslava:[343,241],astra_artistitoimisto:[181,120],astra_baari:[181,122],astra_ruokateltta:[217,137],
 pirista_ja_korista:[197,130],astra_basaari_koru:[129,89],astra_basaari_taide:[137,94],telttasauna_vihrea:[173,107],astra_ensiapu:[137,95],astra_lipunmyynti:[120,87]};
const kpMit=n=>{const m=KP_MIT[n];return m?{naturalWidth:m[0],naturalHeight:m[1]}:kpImg(n)};
function kpImg(n){if(!n||typeof Image==='undefined'||!PX_STADI.includes(KP_DIR+n+'.png'))return null; // vain Tallinnan ja Temppelin kaduilla sekä dialogeissa on kuvia (js/pixel.js)
 let i=KP_IM[n];
 if(!i){i=KP_IM[n]=new Image();i.onerror=()=>{i.bad=1};i.src=KP_DIR+n+'.png'}
 return i.complete===true&&!i.bad&&typeof i.naturalWidth==='number'&&i.naturalWidth>0?i:null}
// ---------- alueet ----------
// Rakennus: {im,x,y,sc,n?,id?,act?,k?(laatikon väri),h?(laatikon korkeus),door?[dx,dy]}. Asema: {id,x,y,t:'metro'|'juna',n,im}
const KP_R=/** @type {any} */({
 // Koko Helsinki (keskusta, Kallio, Pasila, Itäkeskus, Kontula, Espoo …) on yksi alue: ks. helsinki.js (K83)
 stadi:hsMk(HS_MAP),
 // Porvoo ja Oulu: ks. porvooulu.js (K84), Tampere: ks. tampere.js (K88)
 porvoo:hsMk(PU_PORVOO),oulu:hsMk(PU_OULU),tampere:hsMk(TA_TAMPERE)});
// Entiset omat alueet ovat nyt kaupunginosia: vanha tunnus vie kaupunginosan metroasemalle
const KP_ALIAS={itis:'itakeskus',kontula:'kontula',espoo:'espoo'};
// Pelaajan näkemät nimet ja metroasemien järjestys (länsi → itä)
const KP_METRO=['espoo','rautatientori','kaisaniemi','hakaniemi','sornainen','kalasatama','itakeskus','kontula'];
const KP_TALK=[LL('"Metro on taas myöhässä. Tai minä olen etuajassa."','"The metro is late again. Or I am early."'),LL('"Sompasaunalla on lauantaina vapaat löylyt. Ota oma pyyhe."','"Free sauna at Sompasauna on Saturday. Bring your own towel."'),
 LL('"Kalliossa kuulin eilen jonkun soittavan suomisaundia parvekkeelta. Naapurit tanssivat pihalla."','"In Kallio yesterday someone played suomisaundi from a balcony. The neighbours danced in the yard."'),
 LL('"Suvilahden skeittiparkki on vanhempi kuin osa skeittaajista."','"The Suvilahti skatepark is older than some of the skaters."'),LL('"Lokit vievät nakin, jos et pidä kiinni."','"The gulls will take your sausage if you don\'t hold on."'),
 LL('"Rautatieaseman lyhdynkantajat näkevät kaiken. Ne eivät kerro mitään."','"The lantern carriers at the station see everything. They tell nothing."'),LL('"Pasilassa rakennetaan aina jotain. Kukaan ei tiedä mitä."','"They are always building something in Pasila. Nobody knows what."'),
 LL('"Pasilan vallatussa toimistossa dekotetaan bileitä. Simeoni etsii apuvoimia."','"They are decorating for a party in the occupied office in Pasila. Simeoni is looking for helpers."')];
// ---------- geometria ----------
function kpIn(p,x,y){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi||1e-9)+xi)c=!c}return c}
function kpSegD(x,y,a,b,c,d){const dx=c-a,dy=d-b,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/l)):0;return Math.hypot(x-a-t*dx,y-b-t*dy)}
function kpRoadD(r,x,y){let m=1e9;for(const q of r.roads)for(let i=1;i+3<q.length;i+=2)m=Math.min(m,kpSegD(x,y,q[i],q[i+1],q[i+2],q[i+3])-q[0]/2);return m}
function kpF(b){if(b.tw)return b.tw/4; const im=kpMit(b.im)||kpMit(b.alt);return Math.max(16,((im?im.naturalWidth:b.w0||240)*(b.sc||1))/4)} // pohjaneliön puolisivu tasossa (kuvan leveys / 4)
function kpSc(b,im){return b.tw?b.tw/im.naturalWidth:b.sc||1}
// ---------- rakennus: estoruudukko, korttelit, kulkijat ----------
function kpBuild(r){const iN=kpImN(r),fix=r.fix;if(r.G&&r.imN===iN)return r;if(r.G)r.B=null; // kuva latautui: mitat muuttuivat, rakennetaan uudelleen (siemen pitää asettelun samana)
 const gw=Math.ceil(r.w/KP_C),gh=Math.ceil(r.h/KP_C),G=new Uint8Array(gw*gh);r.gw=gw;r.gh=gh;r.G=G;r.imN=iN;
 if(!r.B){const rr=seeded(r.seed||7),B=r.b.map(b=>Object.assign({w0:240},b));
  for(const s of r.st)B.push(Object.assign({id:'st_'+s.id,im:s.im,alt:s.alt,x:s.x,y:s.y,sc:s.sc||1,n:s.n,act:'st',st:s,k:'#d86a2a',h:40,w0:200},s.hw?{hw:s.hw,hd:s.hd,tw:s.tw,door:s.door}:{}));
  if(fix)hsPlots(r,rr,B);else{
  // korttelit: ruudukko koko alueelle; ei teille, aukioille, puistoihin, veteen, radalle, maamerkkien päälle eikä ovien eteen
  const doors=B.map(kpDoor),blk=[...r.water,...r.parks,...r.plaza,...r.rails],hit=(x,y,f)=>blk.some(p=>kpIn(p,x,y)||kpIn(p,x+f,y+f)||kpIn(p,x-f,y-f)||kpIn(p,x+f,y-f)||kpIn(p,x-f,y+f));
  for(let gy=60;gy<r.h;gy+=118)for(let gx=60+((gy/118)&1)*50;gx<r.w;gx+=118){const x=gx+(rr()-.5)*24,y=gy+(rr()-.5)*24,zone=(r.fill||[]).find(z=>x>=z.x0&&x<z.x1&&y>=z.y0&&y<z.y1);if(!zone)continue;
   const tr=zone.tw||[196,240],tw=tr[0]+rr()*(tr[1]-tr[0]),f=tw/4;if(x<f||y<f||x>r.w-f||y>r.h-f||kpRoadD(r,x,y)<f+10||hit(x,y,f+16))continue;
   if(B.some(o=>{const g=kpF(o)+f+(o.auto?6:26);return Math.abs(o.x-x)<g&&Math.abs(o.y-y)<g}))continue;
   if(doors.some(d=>Math.abs(d[0]-x)<f+30&&Math.abs(d[1]-y)<f+30))continue;
   B.push({im:zone.l[Math.floor(rr()*zone.l.length)],alt:zone.alt,x,y,tw,k:rr()<.5?'#b89a72':'#8a6a5a',h:110,auto:1})}}
  // K82: r.oma = tavallinen korttelitalo saa nimen ja oven (lähin annettua paikkaa), joten kaupungin asettelu ei muutu
  for(const o of r.oma||[]){let m=null,md=1e9;for(const b of B)if(b.auto){const d=Math.hypot(b.x-o.x,b.y-o.y);if(d<md){md=d;m=b}}if(m)Object.assign(m,{id:o.id,n:o.n,act:o.act})}
  r.B=B;
  const P=[];r.pr.forEach(p=>P.push(Object.assign({},p)));
  // katulamput ja puistopuut
  for(const q of r.roads){if(q[0]<(r.lampw||40))continue;for(let i=1;i+3<q.length;i+=2){const a=q[i],b=q[i+1],c=q[i+2],d=q[i+3],L=Math.hypot(c-a,d-b),nx=-(d-b)/L,ny=(c-a)/L;
   for(let s=120;s<L-60;s+=260){const x=a+(c-a)*s/L+nx*(q[0]/2+8),y=b+(d-b)*s/L+ny*(q[0]/2+8);if(fix?hsSpot(r,B,x,y,12):!B.some(o=>Math.abs(o.x-x)<kpF(o)+6&&Math.abs(o.y-y)<kpF(o)+6))P.push({im:q[0]<40?'kallio_puistolyhty':'katulamppu',x,y,sc:.8,lamp:1})}}}
  if(fix)hsGreen(r,rr,B,P);else for(const p of r.parks){let x0=1e9,y0=1e9,x1=0,y1=0;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
   const n=Math.round((x1-x0)*(y1-y0)/16000);for(let k=0;k<n;k++){const x=x0+30+rr()*(x1-x0-60),y=y0+30+rr()*(y1-y0-60);
    if(kpIn(p,x,y)&&!r.paths.some(q=>{for(let i=0;i+3<q.length;i+=2)if(kpSegD(x,y,q[i],q[i+1],q[i+2],q[i+3])<26)return true;return false})&&!P.some(o=>Math.hypot(o.x-x,o.y-y)<46)&&!B.some(o=>Math.abs(o.x-x)<kpF(o)+24&&Math.abs(o.y-y)<kpF(o)+24))
     P.push({im:r.trees?r.trees[Math.floor(rr()*r.trees.length)]:rr()<.5?'kallio_puistopuu_1':'kallio_puistopuu_2',x,y,sc:.9+rr()*.2,tree:1,blk:8})}}
  r.P=P;kpDeco(r);
  // kulkijat teiden varsilla
  const looks=[];try{for(const n of WO_NPC)if(n.L)looks.push(n.L)}catch(e){}
  r.V=kpVehMk(r);
  const RW=r.walk||r.roads;r.N=[];for(let k=0;RW.length&&k<Math.round(r.w*r.h/4e5);k++){const q=RW[Math.floor(rr()*RW.length)],i=1+2*Math.floor(rr()*((q.length-3)/2)),side=rr()<.5?-1:1;
   r.N.push({q,i,t:rr(),sp:(18+rr()*18)/Math.max(60,Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1])),dir:1,side,off:q[0]/2+4,L:looks.length?looks[Math.floor(rr()*looks.length)]:null,ph:rr()*6,x:0,y:0,d:1,tk:Math.floor(rr()*KP_TALK.length)})}}
 const set=(x,y,v)=>{const i=Math.floor(x/KP_C),j=Math.floor(y/KP_C);if(i>=0&&j>=0&&i<gw&&j<gh)G[j*gw+i]=v};
 if(!fix)for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=i*KP_C+10,y=j*KP_C+10;if(r.water.some(p=>kpIn(p,x,y))||r.rails.some(p=>kpIn(p,x,y))&&!r.bridges.some(p=>kpIn(p,x,y)))G[j*gw+i]=1;
  if(r.bridges.some(p=>kpIn(p,x,y)))G[j*gw+i]=0}
 if(fix)hsGrid(r,G,gw,gh,set);else for(const b of r.B){const f=kpF(b)*.9;for(let y=b.y-f;y<=b.y+f;y+=KP_C/2)for(let x=b.x-f;x<=b.x+f;x+=KP_C/2)set(x,y,1)}
 for(const p of r.P)if(p.blk)set(p.x,p.y,1);
 // ovien edustat auki (rakennuksen etelänurkan eteen)
 for(const b of r.B){if(fix&&!b.act)continue;const d=kpDoor(b);for(let k=-1;k<=1;k++)set(d[0]+k*10,d[1],0)}
 if(KP===r&&!kpFree(r,kpPl.x,kpPl.y))kpUnstick(r);
 return r}
function kpUnstick(r){for(let d=KP_C;d<400;d+=KP_C/2)for(let a=0;a<16;a++){const x=kpPl.x+Math.cos(a*.3927)*d,y=kpPl.y+Math.sin(a*.3927)*d;if(kpFree(r,x,y)){kpPl.x=x;kpPl.y=y;kpPl.path=null;kpPl.tx=null;return}}}
function kpImN(r){if(kp3d(r))return 1;let n=0;for(const b of r.b)if(kpImg(b.im))n++;for(const s of r.st)if(kpImg(s.im))n++;return n}
// Oven kynnys kuvan pikseleinä (stadi/kynnykset.txt). Muunnetaan ruudulta tasoon: kuvan alareunan keskikohta = pohjan etukulma (x+f, y+f).
const KP_KYN={rautatieasema:[110,394],tuomiokirkko:[65,381],sompasauna:[66,181],suvilahti_skeittiparkki:[110,225],suvilahti_kaasukello:[71,304],hakaniemen_halli:[81,246],
 metroasema_m:[47,172],pasila_juna_asema:[78,264],espoo_metroasema:[57,155],espoo_keskus:[107,328],kaupunkitalo_jugend:[47,254],kaupunkitalo_funkis:[49,267],kaupunkitalo_punatiili:[45,252],
 kommuuni:[74,224],levykauppa:[62,192],pasila_kerrostalo_1:[74,312],pasila_kerrostalo_2:[64,304],pasila_kauppakeskus:[108,210],pasila_vallattu_toimisto:[86,282],pasila_metroasema:[68,178],
 kallio_kerrostalo_1:[71,263],kallio_kerrostalo_2:[67,250],kallion_kirkko:[40,275],kallio_metroasema:[58,117],kurvi_kaareva_talo:[152,298],iltakoulu_pub:[32,231],batman_pub:[27,218],karitori_siwa2000:[31,221],
 presidentinlinna:[86,185],keskusta_arvorakennus:[66,174],kontula_ostari:[98,150],itis_kauppakeskus:[78,131],itis_metroasema:[52,103]};
function kpDoor(b){const f=kpF(b);if(b.door)return[b.x+b.door[0],b.y+b.door[1]];
 const n=kpMit(b.im)?b.im:kpMit(b.alt)?b.alt:null,q=n&&KP_KYN[n];
 if(q){const im=kpMit(n),k=kpSc(b,im),dx=q[0]*k-im.naturalWidth*k/2,dy=q[1]*k-im.naturalHeight*k;const x=b.x+f+dy+dx/2;let y=b.y+f+dy-dx/2+16;if(Math.abs(x-b.x)<f*.9+KP_C)y=Math.max(y,b.y+f*.9+16);return[x,y]} // kynnys pohjan sisällä → työnnetään seinän eteen
 return[b.x-f*.2,b.y+f+14]} // etuvasen seinä (etelä)
function kpFree(r,x,y){const i=Math.floor(x/KP_C),j=Math.floor(y/KP_C);return i>=0&&j>=0&&i<r.gw&&j<r.gh&&!r.G[j*r.gw+i]}
// ---------- reitinhaku (A*, 8 suuntaa) ----------
function kpPath(r,x0,y0,x1,y1){const gw=r.gw,gh=r.gh,G=r.G,ci=(x,y)=>Math.floor(y/KP_C)*gw+Math.floor(x/KP_C);
 let t=ci(x1,y1);if(t<0||t>=G.length)return[];
 if(G[t]){let best=-1,bd=1e9;const tx=t%gw,ty=(t/gw)|0;for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){const x=tx+dx,y=ty+dy;if(x<0||y<0||x>=gw||y>=gh||G[y*gw+x])continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=y*gw+x}}if(best<0)return[];t=best}
 const s=ci(x0,y0);if(s===t)return[[x1,y1]];
 const gS=new Float32Array(G.length).fill(1e9),from=new Int32Array(G.length).fill(-1),h=k=>Math.hypot(k%gw-t%gw,((k/gw)|0)-((t/gw)|0));gS[s]=0;
 // binäärikeko: f-arvo ja ruutu; vanhentuneet rivit ohitetaan
 const hF=[h(s)],hC=[s],done=new Uint8Array(G.length);
 const push=(f,c)=>{let i=hF.length;hF.push(f);hC.push(c);while(i){const p=(i-1)>>1;if(hF[p]<=f)break;hF[i]=hF[p];hC[i]=hC[p];i=p}hF[i]=f;hC[i]=c};
 const pop=()=>{const c=hC[0],f=hF.pop(),e=hC.pop(),n=hF.length;if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&hF[k+1]<hF[k])k++;if(hF[k]>=f)break;hF[i]=hF[k];hC[i]=hC[k];i=k}hF[i]=f;hC[i]=e}return c};
 while(hF.length){const c=pop();if(done[c])continue;done[c]=1;
  if(c===t)break;const cx=c%gw,cy=(c/gw)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=gw||y>=gh)continue;const n=y*gw+x;if(G[n]||(dx&&dy&&(G[cy*gw+x]||G[y*gw+cx])))continue;
   const g2=gS[c]+(dx&&dy?1.414:1);if(g2<gS[n]-1e-4){gS[n]=g2;from[n]=c;push(g2+h(n),n)}}}
 if(from[t]<0)return[];const out=[];for(let k=t;k!==s&&k>=0;k=from[k])out.push([(k%gw)*KP_C+10,((k/gw)|0)*KP_C+10]);out.reverse();
 if(!G[ci(x1,y1)])out[out.length-1]=[x1,y1];
 // oikaisu: hypätään pisteiden yli, jos suora on vapaa
 const sm=[];let cur=[x0,y0];for(let i=0;i<out.length;i++){if(i+1<out.length&&kpLos(r,cur,out[i+1]))continue;sm.push(out[i]);cur=out[i]}return sm}
// Onko suora vapaa?
function kpLos(r,a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=8){const x=a[0]+(b[0]-a[0])*d/L,y=a[1]+(b[1]-a[1])*d/L;if(!kpFree(r,x,y))return false}return true}
// ---------- tila ----------
function kpS(){if(!S)return{r:'stadi',x:0,y:0,n:{},w:{}};let k=S.kp;if(!k||typeof k!=='object')k=S.kp={};if(!k.n||typeof k.n!=='object')k.n={};if(!k.w||typeof k.w!=='object')k.w={};return k}
function kpWk(id){const k=kpS(),w=k.w[id];return w===S.week}
function kpOpen(){try{return !!(S&&kpAuki()&&(kpGold()||caStadiKey()||kpS().open))}catch(e){return false}}
function kpGo(id,stId){if(!kpAuki()&&id!=='astra')return false;/* K92 */const old=KP_ALIAS[id]?id:'';if(old){stId=stId||KP_ALIAS[id];id='stadi'}const r=KP_R[id];if(!r)return false;kpBuild(r);KP=r;const id0=stId||r.start,bb=r.B.find(o=>o.id===id0),st=r.st.find(s=>s.id===id0)||(bb?null:r.st[0]),b=bb||r.B.find(o=>o.st===st),d=b?kpDoor(b):[st.x,st.y+60];
 kpPl.x=d[0];kpPl.y=d[1]+12;kpPl.tx=null;kpPl.path=null;kpPl.auto=null;kpPl.dir=0;const k=kpS();k.r=id;k.n[id]=(k.n[id]|0)+1;if(old)k.n[old]=(k.n[old]|0)+1;k.open=1;hsAr='';
 try{if(typeof dlg!=='undefined'&&dlg){dlg=null;renderDlg()}}catch(e){}
 try{setScreen('kaupunki')}catch(e){return false}kpToast(r.n+(b&&b.n&&b.n!==r.n?' · '+b.n:''));try{save()}catch(e){}return true}
function kpHome(bus){KP=null;try{setScreen('world')}catch(e){}try{const p=PLACES.find(q=>q.id==='matka');if(bus){const a=WO_POI.find(q=>q.id==='k51_asema');wp.x=a.x;wp.y=a.y;wp.tx=null;wp.path=null;wp.auto=null}else if(p){wp.x=p.x;wp.y=woDoor(p)+8;wp.tx=null;wp.path=null;wp.auto=null}}catch(e){}
 log('',bus?LL('🚌 Festaribussi jätti sinut Käkiahon asemalle. Korvissa soi vielä basso.','🚌 The festival bus dropped you off at Käkiaho station. The bass is still ringing in your ears.'):LL('🚆 Juna toi sinut takaisin Käkiahoon. Pysäkillä tuoksuu kuusi.','🚆 The train brought you back to Käkiaho. The stop smells of spruce.'));try{save()}catch(e){}}
function kpToast(t){kpToastS=t;kpToastT=3}
function kpPay(n){if(S.money<n)return false;S.money-=n;try{sfx('coin')}catch(e){}return true}
// ---------- matkustus ----------
function kpTravel(st){const r=KP,here=st&&st.id,o=[];
 if(st&&st.t==='metro'){for(const id of KP_METRO){if(id===here)continue;const reg=Object.keys(KP_R).find(k=>KP_R[k].st.some(s=>s.id===id)),s=KP_R[reg].st.find(q=>q.id===id);
   o.push({t:'🚇 '+s.n,sub:(q=>q&&q.n!==s.n?q.n+' · ':'')(hsArea(KP_R[reg],s.x,s.y))+LL('metrolippu 3 €','metro ticket €3'),...dlgCost(3),fn:()=>{if(kpPay(3)){log('',LL('🚇 Metrolla: ','🚇 By metro: ')+s.n+'.');kpGo(reg,id)}}})}}
 for(const q of(st&&st.go)||[])o.push({t:(st.t==='bussi'?'🚌 ':'🚆 ')+q.t,sub:LL(q.p+' €','€'+q.p),...dlgCost(q.p),fn:()=>{if(kpPay(q.p)){log('',(st.t==='bussi'?'🚌 ':'🚆 ')+q.t+'.');kpGo(q.to,q.at)}}});
 if(st&&st.id==='pasila')o.push({t:'🚆 '+LL('Lähijuna Rautatieasemalle','Commuter train to the Central Station'),sub:LL('3 €','€3'),...dlgCost(3),fn:()=>{if(kpPay(3))kpGo('stadi','rautatieasema')}});
 return o}
// K91: rata Ouluun on poikki, kunnes Oulun oma päivitys tulee. Jos Oulussa on jo käyty (tai kuitti on taskussa), juna kulkee.
const KP_RATA=LL('Rata poikki · kukaan ei tiedä, milloin se avautuu','Line cut off · nobody knows when it reopens');
function kpRata(){try{return kpGold()||(kpS().n.oulu|0)>0}catch(e){return false}}
function kpAsema(){const o=[
 ...(kpGold()?[kpGoldOpt()]:[]),
 {t:'🚆 '+LL('Juna Käkiahoon','Train to Käkiaho'),sub:LL('20 € · takaisin kotikylään','€20 · back to your home village'),...dlgCost(20),fn:()=>{if(kpPay(20))kpHome()}},
 {t:'🚆 '+LL('Lähijuna Pasilaan','Commuter train to Pasila'),sub:LL('3 €','€3'),...dlgCost(3),fn:()=>{if(kpPay(3))kpGo('stadi','pasila')}},
 {t:'🚌 '+LL('Bussi Porvooseen','Bus to Porvoo'),sub:LL('12 € · vanha kaupunki ja joenranta','€12 · old town and riverside'),...dlgCost(12),fn:()=>{if(kpPay(12)){log('',LL('🚌 Bussi kiertää rannikkoa itään. Porvoon makasiinit punoittavat jo kaukaa.','🚌 The bus follows the coast east. The Porvoo warehouses glow red from afar.'));kpGo('porvoo')}}},
 {t:'🚆 '+LL('Juna Tampereelle','Train to Tampere'),sub:LL('25 € · Tammerkoski, Pispala ja kaksi järveä','€25 · rapids, Pispala and two lakes'),...dlgCost(25),fn:()=>{if(kpPay(25)){log('',LL('🚆 Juna ajaa peltojen halki sisämaahan. Joku vaunussa sanoo moro, ja puoli vaunua vastaa.','🚆 The train runs inland through the fields. Someone in the carriage says moro, and half the carriage answers.'));kpGo('tampere')}}},
 {t:'🚆 '+LL('Juna Ouluun','Train to Oulu'),sub:LL('45 € · Torinranta ja Toripolliisi','€45 · market shore and the Toripolliisi'),...dlgCost(45,kpRata()?'':KP_RATA),fn:()=>{if(kpPay(45)){log('',LL('🚆 Juna ajaa pohjoiseen. Metsä harvenee, taivas laajenee, ja joku syö evästä koko matkan.','🚆 The train runs north. The forest thins, the sky widens, and someone eats snacks the whole way.'));kpGo('oulu')}}},
 kpAstraBusOpt(),
 ...(kpNight()?[{t:'🌙 '+LL('Yöbussi Käkiahoon','Night bus to Käkiaho'),sub:LL('15 € · halvempi, mutta pysähtyy joka kylässä','€15 · cheaper, but stops in every village'),...dlgCost(15),fn:()=>{if(kpPay(15)){log('',LL('🌙 Yöbussi huojui pimeässä metsässä. Kuljettaja kuunteli koko matkan suomisaundia hiljaa.','🌙 The night bus swayed through the dark forest. The driver listened to suomisaundi quietly the whole way.'));kpHome()}}}]:[]),CLOSE];
 openDlg({title:'🚉 '+LL('Rautatieasema','Central Railway Station'),text:ulJourneyImage('kiertue_yojuna')+LL('Graniittiset lyhdynkantajat katsovat ohi kuin olisivat nähneet kaiken jo vuonna 1919. Taululla vilkkuu: Pasila, Tampere, Oulu, Käkiaho.','The granite lantern carriers look past you as if they had seen it all back in 1919. The board flickers: Pasila, Tampere, Oulu, Käkiaho.'),opts:o})}
// ---------- paikat ----------
const KP_ACT={
 asema:()=>kpAsema(),
 st:b=>{const s=b.st;openDlg({title:(s.t==='metro'?'🚇 ':s.t==='bussi'?'🚌 ':'🚆 ')+s.n,text:s.t==='bussi'?LL('Pysäkin katoksessa on aikataulu ja joku on piirtänyt siihen sienen. Bussi Helsinkiin lähtee pian.','The shelter has a timetable, and someone has drawn a mushroom on it. The bus to Helsinki leaves soon.'):s.go?LL('Asemalla tuoksuu kahvi ja jarrupölly. Juna Helsinkiin lähtee laiturilta yksi.','The station smells of coffee and brake dust. The train to Helsinki leaves from platform one.'):s.t==='metro'?LL('Oranssi juna liukuu laiturille. Kuulutus kertoo seuraavan aseman ensin suomeksi, sitten ruotsiksi, sitten hiljaisuudella.','The orange train glides to the platform. The announcement names the next station in Finnish, then Swedish, then silence.'):LL('Asemalla tuulee aina vähän. Lähijuna vie Rautatieasemalle.','It is always a bit windy at the station. The commuter train goes to the Central Station.'),opts:[...kpTravel(s),CLOSE]})},
 kirkko:()=>openDlg({title:'⛪ '+LL('Tuomiokirkko','Helsinki Cathedral'),text:LL('Portailla istuu turisteja, lokkeja ja yksi mies, joka soittaa kanteletta ilman kieliä. Kun kuuntelee tarpeeksi kauan, sen kuulee.','Tourists, gulls and one man playing a kantele without strings sit on the steps. If you listen long enough, you hear it.'),
  opts:[{t:LL('Istu portailla hetki','Sit on the steps for a while'),sub:kpWk('kirkko')?LL('Istuit jo tällä viikolla','You already sat here this week'):LL('+4 inspiraatiota (kerran viikossa)','+4 inspiration (once a week)'),dis:kpWk('kirkko'),fn:()=>{kpS().w.kirkko=S.week;S.insp=cl(S.insp+4);log('good',LL('Istuit Tuomiokirkon portailla. Kaupunki kuulosti hetken kanteleelta. +4 inspiraatiota.','You sat on the cathedral steps. For a moment the city sounded like a kantele. +4 inspiration.'));save()}},CLOSE]}),
 sompa:()=>openDlg({title:'🔥 Sompasauna',text:LL('Itse rakennettu sauna meren rannalla. Ovessa lukee: "Avoinna aina. Löylyt yhteiset, puut myös."','A self-built sauna by the sea. The door says: "Always open. The steam is shared, so is the firewood."'),
  opts:[{t:LL('Saunaan','Into the sauna'),sub:kpWk('sompa')?LL('Saunoit jo tällä viikolla','You already had a sauna this week'):LL('+12 energiaa, uupumus −6 (kerran viikossa, ilmainen)','+12 energy, exhaustion −6 (once a week, free)'),dis:kpWk('sompa'),fn:()=>{kpS().w.sompa=S.week;S.energy=cl(S.energy+12);try{caStress(-6)}catch(e){}log('good',LL('Sompasaunan löylyt ja meri. Joku kantoi puita, joku toi suolakurkkuja. +12 energiaa.','Sompasauna steam and the sea. Someone carried firewood, someone brought pickles. +12 energy.'));save()}},CLOSE]}),
 skeitti:()=>openDlg({title:'🛹 '+LL('Suvilahden skeittiparkki','Suvilahti skatepark'),text:LL('Betoni on täynnä graffiteja ja historiaa. Rampin reunalla joku miksaa kannettavalla, ja laudat kolisevat tahdissa.','The concrete is full of graffiti and history. Someone mixes on a laptop at the edge of the ramp, and the boards clatter in time.'),
  opts:[{t:LL('Äänitä lautojen rytmi','Record the rhythm of the boards'),sub:kpWk('skeitti')?LL('Äänitit jo tällä viikolla','Already recorded this week'):LL('+5 inspiraatiota (kerran viikossa)','+5 inspiration (once a week)'),dis:kpWk('skeitti'),fn:()=>{kpS().w.skeitti=S.week;S.insp=cl(S.insp+5);log('good',LL('Äänitit skeittiparkin kolinan. Siitä tulee hyvä virvelin korvike. +5 inspiraatiota.','You recorded the skatepark clatter. It will make a good snare substitute. +5 inspiration.'));save()}},CLOSE]}),
 kommuuni:()=>{if(!st2CommuneEnter())caStadi('kaupunki')},
 levyt:()=>openDlg({title:'💿 '+LL('Levykauppa','Record shop'),text:LL('Hyllyissä on vinyylejä, kasetteja ja yksi minidisc, jota kukaan ei uskalla koskea. Myyjä nyökkää: "Suomisaundi on vasemmalla, heti krautin jälkeen."','The shelves hold vinyl, tapes and one minidisc nobody dares to touch. The clerk nods: "Suomisaundi is on the left, right after krautrock."'),
  opts:[{t:LL('Kaiva levylaareja','Dig through the crates'),sub:kpWk('levyt')?LL('Kaivoit jo tällä viikolla','Already dug this week'):LL('+3 inspiraatiota (kerran viikossa)','+3 inspiration (once a week)'),dis:kpWk('levyt'),fn:()=>{kpS().w.levyt=S.week;S.insp=cl(S.insp+3);log('good',LL('Löysit laarista levyn, jonka kannessa on sieni ja traktori. +3 inspiraatiota.','You found a record with a mushroom and a tractor on the cover. +3 inspiration.'));save()}},CLOSE]}),
 halli:()=>kpWeekly('halli','🧺 '+LL('Hakaniemen halli','Hakaniemi Market Hall'),LL('Hallissa tuoksuu kala, kahvi ja vanha puu. Myyjä tarjoaa maistiaista: "Tämä on silakkaa, ei synteettistä."','The hall smells of fish, coffee and old wood. A vendor offers a taste: "This is herring, not synthetic."'),LL('Lohikeitto ja ruisleipä (8 €)','Salmon soup and rye bread (€8)'),'energy',10,8,kpQOpt('halli')),
 iltakoulu:()=>kpIltakoulu(),
 batman:()=>kpWeekly('batman','🦇 '+LL('Pubi Batman','Batman pub')/*nimi*/,LL('Tiskin yllä loistaa lepakko ja PUB-neon. Tänään on pubivisa: joukkueesi nimi on Basso Profundo, ja kysymys seitsemän koskee kaurapuuroa.','A bat and a PUB neon glow above the bar. It is quiz night: your team is called Basso Profundo, and question seven is about oat porridge.'),LL('Osallistu pubivisaan','Join the pub quiz'),'insp',4),
 havis:()=>kpFlavor('⛲ Havis Amanda',LL('Pronssineito seisoo suihkulähteessä selkä kaupunkiin päin, merileijonat syljeskelevät hänen jalkojensa juuressa. Lokki istuu hänen päässään kuin hattu.','The bronze maiden stands in the fountain with her back to the city, sea lions spouting at her feet. A gull sits on her head like a hat.')),
 linna:()=>kpFlavor('🏛️ '+LL('Presidentinlinna','Presidential Palace'),LL('Vartija seisoo liikkumatta. Kun hyräilet bassolinjaa, hänen kenkänsä naputtaa kerran tahtiin. Kumpikaan ei sano mitään.','The guard stands perfectly still. When you hum a bassline, his shoe taps once in time. Neither of you says a word.')),
 kurvi:()=>kpClub('kurvi','🏙️ Kurvi',LL('Kaareva talo kääntyy kulman ympäri kuin levysoittimen neula. Raitiovaunu kirskuu mutkassa, ja joku huutaa ikkunasta: "Hiljempaa!" Vaunulle.','The curved building bends around the corner like a turntable needle. A tram screeches in the bend, and someone shouts from a window: "Quieter!" At the tram.')),
 tori:()=>kpWeekly('tori','🐟 Kauppatori',LL('Kojuista saa kahvia, munkkeja ja silakkaa. Lokit tarkkailevat jokaista munkkia kuin levy-yhtiön A&R-väki demoja.','The stalls sell coffee, doughnuts and herring. The gulls watch every doughnut like label scouts watch demos.'),LL('Kahvi ja munkki torilla (4 €)','Coffee and a doughnut at the market (€4)'),'energy',6,4,kpQOpt('tori')),
 nakki:()=>kpWeekly('nakki','🌭 '+LL('Nakkikoju','Sausage stand'),LL('Kojun luukulta tuoksuu sinappi ja sipuli. Myyjä kysyy: "Kaikilla?" Kysymys tuntuu filosofiselta.','The stand smells of mustard and onion. The vendor asks: "With everything?" The question feels philosophical.'),LL('Makkara kaikilla (5 €)','A sausage with everything (€5)'),'energy',7,5),
 kallionkirkko:()=>kpFlavor('⛪ '+LL('Kallion kirkko','Kallio Church'),LL('Kirkon kellot soittavat sävelmää, jonka basso tuntuu kadulla asti. Joku sanoo, että siinä on suomisaundin ensimmäinen arpeggio.','The church bells play a tune whose bass you feel all the way down the street. Someone says it holds the first suomisaundi arpeggio.')),
 siwa:()=>{try{swShop()}catch(e){}},
 kauppakeskus:b=>b&&b.id==='itis_kk'?kpClub('itis','🛍️ '+LL('Kauppakeskus Itis','Itis shopping centre')/*nimi*/,LL('Kauppakeskuksen alla on parkkihalli, jossa kaiku kestää neljä tahtia. Vartija kertoo, että kerran kuussa siellä on bileet, ja autot siirretään yläkertaan.','Under the shopping centre is a car park where the echo lasts four bars. The guard says there is a party down there once a month, and the cars are moved upstairs.')):kpFlavor('🛍️ '+LL('Kauppakeskus','Shopping centre'),LL('Liukuportaat, lasikatto ja taustamusiikki, jonka joku on selvästi tehnyt kolmessa minuutissa. Sinä tekisit sen paremmin.','Escalators, a glass roof and background music that someone clearly made in three minutes. You would do it better.')),
 ostari:()=>kpClub('ostari','🏬 '+LL('Kontulan ostari','Kontula shopping centre'),LL('Ostarin käytävällä on pubi, kirpputori ja kioski. Seinällä on vanha keikkajuliste, jossa on sinun nimesi väärin kirjoitettuna. Melkein kuuluisa.','The shopping centre corridor has a pub, a flea market and a kiosk. An old gig poster on the wall has your name misspelled. Almost famous.')),
 toimisto:()=>kpToimisto(),
 alppi:()=>kpAlppi()||kpFlavor('🎶 '+LL('Alppipuiston lava','Alppipuisto stage'),LL('Kesäisin tässä soitetaan ilmaiskonsertteja. Nyt lavalla istuu kaksi varista ja yksi rumpali, joka odottaa bändiään.','Free concerts are played here in summer. Now two crows and one drummer waiting for his band sit on the stage.')),
 makasiini:()=>kpWeekly('makasiini','🏚️ '+LL('Rantamakasiinit','Riverside warehouses'),LL('Punamultaiset makasiinit heijastuvat jokeen. Joku soittaa laiturilla huuliharppua, ja sorsat pitävät tahtia.','The red ochre warehouses reflect in the river. Someone plays harmonica on the jetty, and the ducks keep time.'),LL('Istu laiturilla','Sit on the jetty'),'insp',3),
 pokahvila:()=>kpWeekly('pokahvila','☕ '+LL('Puutalokahvila','Wooden house café'),LL('Vanhan puutalon kahvilassa lattia narisee kuin vanha syntikka. Tiskillä on leivoksia, joiden päällä on hilloa ja sokerirengas.','The floor of the old wooden café creaks like an old synth. The counter has pastries topped with jam and a sugar ring.'),LL('Kahvi ja leivos (6 €)','Coffee and a pastry (€6)'),'energy',8,6),
 polliisi:()=>kpFlavor('👮 Toripolliisi',LL('Pullea pronssipoliisi seisoo torilla kädet selän takana. Hän on nähnyt kaikki Oulun festarit eikä ole tanssinut kertaakaan. Vielä.','The chubby bronze policeman stands on the market square, hands behind his back. He has seen every Oulu festival and never danced once. Yet.')),
 teatteri:()=>kpFlavor('🎭 '+LL('Teatteri','Theatre'),LL('Näyttämötornin ikkunasta kuuluu, kun joku harjoittelee ukkosta peltilevyllä. Hyvä sämple.','From the stage tower window you hear someone rehearsing thunder with a metal sheet. Good sample.')),
 kirjasto:()=>kpWeekly('kirjasto','📚 '+LL('Kirjasto','Library'),LL('Betonikirjaston musiikkihyllyssä on vanhoja syntikkakirjoja ja yksi nuottivihko, jonka nimi on Revontulten bassolinjat.','The music shelf of the concrete library has old synth books and one notebook called Basslines of the Northern Lights.'),LL('Lue hetki','Read for a while'),'insp',4),
 ratikka:o=>kpRide(o),
 pubi:()=>kpFlavor('🍺 '+LL('Pubi','Pub'),LL('Pubin nurkassa pelataan shakkia ja puhutaan skenestä. Joku tunnistaa sinut: "Sä oot se metsäjätkä!"','In the corner of the pub people play chess and talk about the scene. Someone recognises you: "You\'re that forest guy!"'))};
hsActs();
// Iltakoulu: pieni DJ-setti kerran viikossa (pientä rahaa ja faneja, maksaa energiaa)
function kpIltakoulu(){const done=kpWk('iltakoulu');openDlg({title:'🍺 '+LL('Pubi Iltakoulu','Iltakoulu pub')/*nimi*/,text:LL('Puupaneelit, tuoppien kilinä ja nurkassa pieni DJ-pöytä. Baarimikko nyökkää: "Torstaisin täällä soi suomisaundi. Tänään on torstai, jos haluat."','Wood panels, clinking pints and a small DJ table in the corner. The bartender nods: "Thursdays we play suomisaundi. Today is Thursday, if you want."'),
 opts:[{t:LL('Soita pieni DJ-setti','Play a small DJ set'),sub:done?LL('Soitit jo tällä viikolla','You already played this week'):LL('+30 €, faneja, −15 energiaa (kerran viikossa)','+€30, fans, −15 energy (once a week)'),dis:done||S.energy<15,
  fn:()=>{if(kpWk('iltakoulu')||S.energy<15)return;kpS().w.iltakoulu=S.week;S.money+=30;const g=caFans(12);caRep(.3);caXp('perf',3);S.energy=cl(S.energy-15);caStress(3);try{sfx('coin')}catch(e){}
   log('good',LL('Soitit Iltakoulun nurkassa tunnin setin. Joku tanssi pöydällä, baarimikko antoi 30 € ja ','You played an hour-long set in the corner of Iltakoulu. Someone danced on a table, the bartender gave you €30 and ')+LL('+'+g+' fania.','+'+g+' fans.'));save()}},
  {t:LL('Juttele tiskillä','Chat at the bar'),fn:()=>kpFlavor('🍺 '+LL('Pubi Iltakoulu','Iltakoulu pub')/*nimi*/,LL('Vakioasiakas kertoo, että täällä on aina ollut hyvä meininki, koska lattia on vanhaa puuta ja kestää tanssia. "Betoni ei svengaa", hän sanoo.','A regular tells you the vibe has always been good here because the floor is old wood and can take the dancing. "Concrete doesn\'t swing," he says.'))},CLOSE]})}
function kpFlavor(t,x){openDlg({title:t,text:x,opts:[CLOSE]})}
// Kerran viikossa saatava pieni hyöty (insp tai energy), valinnainen hinta
function kpWeekly(id,t,x,lab,k,n,p=0,more=null){const done=kpWk(id);openDlg({title:t,text:x,opts:[{t:lab,sub:done?LL('Tehty tällä viikolla','Done this week'):(k==='insp'?LL('+'+n+' inspiraatiota','+'+n+' inspiration'):LL('+'+n+' energiaa','+'+n+' energy'))+LL(' (kerran viikossa)',' (once a week)'),...(p?dlgCost(p,done?LL('Tehty tällä viikolla','Done this week'):''):{}),dis:done||(p>0&&S.money<p),
  fn:()=>{if(kpWk(id)||(p&&!kpPay(p)))return;kpS().w[id]=S.week;if(k==='insp')S.insp=cl(S.insp+n);else S.energy=cl(S.energy+n);log('good',t.replace(/^\S+\s/,'')+': '+(k==='insp'?LL('+'+n+' inspiraatiota.','+'+n+' inspiration.'):LL('+'+n+' energiaa.','+'+n+' energy.')));save()}},...(more||[]),CLOSE]})}
// ---------- K53: keikat vallatussa toimistossa ja kesällä Alppipuiston lavalla ----------
// kpGig: kerran viikossa soitettava keikka kuten Iltakoulun setti. o={e:energia,fans,rep,xp,insp,money,st:uupumus,log}
function kpGig(id,title,text,lab,o,more){const done=kpWk(id),e=o.e||15;
 openDlg({title,text,opts:[{t:lab,sub:done?LL('Soitit jo tällä viikolla','You already played this week'):(o.money?LL('+'+o.money+' €, ','+€'+o.money+', '):'')+LL('faneja, −'+e+' energiaa (kerran viikossa)','fans, −'+e+' energy (once a week)'),dis:done||S.energy<e,
  fn:()=>{if(kpWk(id)||S.energy<e)return;kpS().w[id]=S.week;if(o.money)S.money+=o.money;const g=caFans(o.fans);caRep(o.rep||.3);caXp('perf',o.xp||3);if(o.insp)S.insp=cl(S.insp+o.insp);S.energy=cl(S.energy-e);caStress(o.st||3);try{sfx('coin')}catch(x){}
   log('good',o.log+' '+LL('+'+g+' fania.','+'+g+' fans.'));save()}},...(more||[]),CLOSE]})}
function kpToimisto(inside){kpGig('toimisto','🏢 '+LL('Vallattu toimisto','Occupied office'),LL('Toimistotalon ikkunoissa roikkuu mandalakankaita. Ovella lukee: "Kokoukset joka tiistai. Bileet joka muu päivä." Kolmannen kerroksen avokonttori on tanssilattia, ja kahvihuoneessa on DJ-pöytä.','Mandala cloths hang in the office windows. The door says: "Meetings every Tuesday. Parties every other day." The third-floor open office is a dance floor, and the coffee room has a DJ table.'),
 LL('Soita valtausbileissä','Play at the squat party'),{e:20,fans:18,rep:.4,xp:4,insp:3,st:4,money:15,log:LL('Soitit avokonttorissa aamuun asti. Tulostin tulosti jonkun toiveesta flyerin, ja hattukeräys toi 15 €.','You played in the open office until morning. The printer printed a flyer on request, and the hat collection brought €15.')},
 [...(inside?[]:[{t:'🚪 '+LL('Astu sisään','Step inside'),sub:LL('Kävele toimiston huoneissa','Walk around the office rooms'),fn:()=>kpVtEnter()}]),{t:LL('Juttele kahvihuoneessa','Chat in the coffee room'),fn:()=>kpFlavor('🏢 '+LL('Vallattu toimisto','Occupied office'),LL('Joku on kirjoittanut valkotaululle viikon ohjelman: maanantaina kompostikurssi, keskiviikkona modulaarisyntikkapiiri, perjantaina bileet. Kalvosarjan otsikko on "Strategia 2030: enemmän bassoa".','Someone has written the week on the whiteboard: compost course on Monday, modular synth circle on Wednesday, party on Friday. The slide deck is titled "Strategy 2030: more bass".'))}])}
// Alppipuiston lava: ilmaiskonsertti vain kesällä (caSeason 1); muulloin palautetaan false ja näytetään tunnelmateksti
function kpAlppi(){let su=false;try{su=caSeason()===1}catch(e){}if(!su)return false;
 kpGig('alppi','🎶 '+LL('Alppipuiston lava','Alppipuisto stage'),LL('Kesäilta Alppipuistossa: viltit, piknikkorit ja lava, jolla on vapaa vuoro. Järjestäjä heiluttaa: "Ilmaiskonsertti, ei palkkiota, mutta koko Kallio kuulee."','A summer evening in Alppipuisto: blankets, picnic baskets and a stage with a free slot. The organiser waves: "Free concert, no fee, but all of Kallio will hear it."'),
  LL('Soita ilmaiskonsertti','Play a free concert'),{e:25,fans:30,rep:.6,xp:5,st:4,log:LL('Soitit Alppipuiston lavalla. Koko rinne tanssi, ja lokit kaartelivat tahdissa.','You played the Alppipuisto stage. The whole slope danced, and the gulls circled in time.')});return true}
// ---------- K53: ratikat, bussit ja lähijuna liikkuvat ----------
// Reitti {im,w (kadun leveys, 0 = radan keskellä),r:[x,y,…],sp,n}. Ajoneuvot sukkuloivat reitin päästä päähän oikeanpuoleista kaistaa ja pysähtyvät,
// kun pelaaja on edessä. Ne eivät estä kävelyä eivätkä tallennu. Kuvan pitkä akseli on tason x-suunta; y-suuntaisella kadulla kuva peilataan.
const KP_VEH=/** @type {any} */({stadi:KP_R.stadi.veh,porvoo:KP_R.porvoo.veh,oulu:KP_R.oulu.veh,tampere:KP_R.tampere.veh});
function kpVehMk(r){const id=Object.keys(KP_R).find(k=>KP_R[k]===r),V=[];
 for(const R of KP_VEH[id]||[]){let L=0;for(let i=0;i+3<R.r.length;i+=2)L+=Math.hypot(R.r[i+2]-R.r[i],R.r[i+3]-R.r[i+1]);R.L=L;
  for(let k=0;k<R.n;k++)V.push({R,d:L*(k+.5)/R.n,dir:k%2?-1:1,x:R.r[0],y:R.r[1],fl:0,stop:0})}
 kpCarsMk(r,V);for(const v of V)kpVehPos(v);return V}
function kpVehPos(v){const q=v.R.r;let d=v.d;for(let i=0;i+3<q.length;i+=2){const a=q[i],b=q[i+1],dx=q[i+2]-a,dy=q[i+3]-b,l=Math.hypot(dx,dy)||1;
  if(d<=l||i+5>=q.length){const t=Math.min(1,d/l),ux=dx/l*v.dir,uy=dy/l*v.dir,o=v.R.w/4;v.x=a+dx*t-uy*o;v.y=b+dy*t+ux*o;v.ux=ux;v.uy=uy;v.fl=Math.abs(dy)>Math.abs(dx)?1:0;return}d-=l}}
function kpVehUpd(r,dt){for(const v of r.V||[]){v.stop=v.R.mass||v.R.via!=null?0:Math.hypot(kpPl.x-v.x,kpPl.y-v.y)<70?1:0;if(v.stop)continue;
 v.d+=v.R.sp*dt*v.dir;if(v.d>v.R.L||v.d<0){v.dir=-v.dir;v.d=Math.max(0,Math.min(v.R.L,v.d))}kpVehPos(v)}}
function kpVehDraw(g,v,X,Y){if(v.R.bike)return kpVtBike(g,X,Y,2.4);if(v.R.car)return kpCarDraw(g,v,X,Y);const im=kpImg(v.R.im);
 if(!im){const ax=v.fl?0:1,ay=v.fl?1:0,c=[[-34,-10],[34,-10],[34,10],[-34,10]].map(([a,b])=>[a*ax-b*ay,a*ay+b*ax]),P=(dy,col)=>{g.fillStyle=col;g.beginPath();c.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X+woIsoX(a,b),Y+woIsoY(a,b)-dy));g.closePath();g.fill()};
  P(0,'#140d28');P(20,v.R.im==='ta_ratikka'?'#c8323a':v.R.im==='stadi_ratikka'?'#3a8a4a':v.R.im==='stadi_bussi'?'#2a5aa0':'#d8662a');return} // varapiirto: kadun suuntainen laatikko
 const w=Math.round(im.naturalWidth*.9),h=Math.round(im.naturalHeight*.9);g.save();g.translate(Math.round(X),Math.round(Y));if(v.fl)g.scale(-1,1);g.drawImage(im,-Math.round(w/2),-Math.round(h*.62),w,h);g.restore()}
// ---------- K58: Elävä Stadi – Pasilan skenemesta (Simeoni, Marjaana, Archie), bändi, ratikkakyyti, klubikeikat, äänimaisema ----------
// Tila: S.kp.q = Pasilan tarinan vaihe (0 alku, 1 UV-kangas haussa, 2 kangas tuotu, 3 keitto haussa, 4 keitto tuotu, 5 dekotettu, 6 valtausbileet soitettu, 7 bändi perustettu),
// S.kp.band = {n,w,g} (nimi, perustusviikko, keikat), S.kp.c = {klubi: viimeisen keikan viikko}. Karikatyyrit: ks. .agents/rules/tarina.md.
function kpQ(){return kpS().q|0}
function kpQs(n){const k=kpS();if((k.q|0)<n)k.q=n;try{save()}catch(e){}}
// Tavoiterivi kaupungin näytölle (tyhjä = ei tehtävää)
const kpSsAuki=()=>!kpAuki()&&kpAstra()&&kpQ()<10&&!!kpBand()&&arN()>=AR_NB&&kpAstraAuki('ss')&&!kpAstraSoi(), // K92: bändi pääsee Astran lavalle ilman Stadin tarinaa
 kpPyAuki=()=>!kpAuki()&&kpAstra()&&kpAstraSoi()&&kpAstraAuki('py')&&!(kpS().ag||{}).py; // K116: sen jälkeen päälava
function kpGoalTxt(qq){const q=qq==null?kpQ():qq|0;if(!kpAuki())return q===10||qq==null&&kpSsAuki()?LL('Soita bändin kanssa Suomisaundi-lavalla','Play the Suomisaundi stage with the band'):qq==null&&kpPyAuki()?LL('Soita Pyörre-lavalla, Astran päälavalla','Play the Whirl stage, Astra\'s main stage'):'';return['',LL('Osta UV-kangas Kauppatorilta Simeonille','Buy a UV cloth at Kauppatori for Simeoni'),LL('Juttele Marjaanan kanssa Pasilassa','Talk to Marjaana in Pasila'),LL('Hae keittoa Hakaniemen hallista','Fetch soup from Hakaniemi Market Hall'),
 LL('Vie keitto Marjaanalle Pasilaan','Take the soup to Marjaana in Pasila'),LL('Soita valtausbileet Archien kanssa Pasilassa','Play the squat party with Archie in Pasila'),LL('Archie haluaa puhua kanssasi Pasilassa','Archie wants to talk to you in Pasila'),
 LL('Soita bändikeikka klubilla (Kontula, Kurvi tai Itis)','Play a band gig at a club (Kontula, Kurvi or Itis)'),LL('Lautalla Tallinnaan (laituri Kauppatorin itäpuolella) ja soita Otakko toisessa','Take the ferry to Tallinn (quay east of Kauppatori) and play at Otakko toisen'),
 LL('Siret haluaa puhua kanssasi Otakko toisen edessä','Siret wants to talk to you in front of Otakko toisen'),
 LL('Astrafestivaali kesällä: festaribussi Rautatieasemalta, soita Suomisaundi-lavalla','Astra festival in summer: festival bus from the Central Station, play the Suomisaundi stage')][q]||''}
// Tehtävän paikka opasnuolelle (js/opas.js): {id,n,x,y} tai null. Vain silloin, kun kpGoalTxt kertoo tehtävän ja paikka on tällä alueella.
function kpGoalPl(){const r=KP;if(!r||!r.B||!kpGoalTxt())return null;const q=kpQ(),
  B=id=>{const b=r.B.find(o=>o.id===id);if(!b)return null;const d=kpDoor(b);return{id,n:b.n||id,x:d[0],y:d[1]}},
  C=ch=>{const c=kpChars().find(o=>o.ch===ch);return c?{id:ch,n:KP_CHN[ch]||ch,x:c.x,y:c.y}:null},P=a=>{const p=(r.P||[]).find(o=>o.act===a);return p?{id:a,n:p.n||a,x:p.x,y:p.y}:null};
 if(r===KP_R.astra)return q===10||kpSsAuki()?B('astra_ss'):kpPyAuki()?B('astra_py'):null;
 if(r===KP_R.tallinna)return q===8?B('otakko'):q===9?C('sirke'):null;
 if(r!==KP_R.stadi)return null;
 if(q===7)return['ostari','kurvi','itis_kk'].map(B).filter(Boolean).sort((a,b)=>Math.hypot(a.x-kpPl.x,a.y-kpPl.y)-Math.hypot(b.x-kpPl.x,b.y-kpPl.y))[0]||null;
 return q===1?P('tori'):q===2||q===4?C('marjaana'):q===3?B('halli'):q===5||q===6?C('archie'):q===8||q===9?P('lautta'):q===10&&kpAstraOpen()?B('rautatieasema'):null}
function kpBand(){const b=kpS().band;return b&&typeof b==='object'&&b.n?b:null}
const KP_CHN={simeoni:'Simeoni',marjaana:'Marjaana',archie:'Archie'};
// Hahmot seisovat vallatun toimiston oven edessä (Archie on kylässä Virosta)
function kpChars(){const r=KP;if(!r||!r.B)return[];if(r.CH&&r.CHn===r.imN)return r.CH;if(r===KP_R.tallinna){r.CHn=r.imN;return r.CH=kpTlnChars(r)}if(r===KP_R.tampere){r.CHn=r.imN;return r.CH=kpTaChars(r)}if(r===KP_R.astra)return kpAstraChars(r);if(r!==KP_R.stadi)return[];const b=r.B.find(o=>o.id==='pasila_vt');if(!b)return[];const d=kpDoor(b);
 r.CHn=r.imN;return r.CH=[{ch:'simeoni',x:d[0]+46,y:d[1]+22},{ch:'marjaana',x:d[0]+86,y:d[1]-6},{ch:'archie',x:d[0]-44,y:d[1]+40}]}
function kpChDraw(g,e,X,Y){const im=kpImg(KP_CHIM[e.ch]||e.ch),p=kpPl,dx=woIsoX(p.x,p.y)-X,back=p.x+p.y<e.x+e.y-30,slot=(back?2:0)+(dx>0?1:0);
 const cs=KP_CHS;shadow(g,X,Y,14*cs*2);if(im)g.drawImage(im,slot*66,0,66,120,Math.round(X-33*cs),Math.round(Y-110*cs),Math.round(66*cs),Math.round(120*cs));else{g.fillStyle='#ffd84a';g.fillRect(Math.round(X-6),Math.round(Y-40),12,40)}
 g.font='700 10px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';const s=KP_CHN[e.ch],w=g.measureText(s).width+8;
 g.fillStyle='rgba(21,16,31,.75)';g.fillRect(Math.round(X-w/2),Math.round(Y-120*cs-8),Math.round(w),13);g.fillStyle='#ffd84a';g.fillText(s,X,Y-120*cs-1)}
const KP_CH={
 simeoni(){const q=kpQ(),T='🪜 Simeoni',hi=LL('Simeoni seisoo vallatun toimiston ovella tikkaat olalla. Pitkät vaaleat hiukset ja viikset kuin vanhan ajan kilpa-autoilijalla. ','Simeoni stands at the door of the occupied office with a ladder on his shoulder. Long fair hair and a moustache like an old-school racing driver. ');
  if(q<1)return openDlg({title:T,text:hi+LL('"Moi! Täällä tehdään valtausbileet, mutta dekot on vielä kesken. Puuttuu UV-kangas, sellainen joka hehkuu kuin sienimetsä kuutamolla. Kauppatorin kojuista saa, jos ehdit käydä?"','"Hey! We\'re throwing a squat party here, but the decor isn\'t done. We\'re missing a UV cloth, the kind that glows like a mushroom forest in moonlight. The Kauppatori stalls have them, if you have time?"'),
   opts:[{t:LL('Lupaa hakea UV-kangas','Promise to fetch the UV cloth'),sub:LL('Kauppatori, etelässä meren rannalla','Kauppatori, by the sea in the south'),fn:()=>{kpQs(1);log('',LL('🪜 Simeoni tarvitsee UV-kankaan Kauppatorilta.','🪜 Simeoni needs a UV cloth from Kauppatori.'))}},CLOSE]});
  if(q<2)return kpFlavor(T,hi+LL('"Kauppatorilla on se koju, jossa myydään kaikkea lokinsulista UV-kankaisiin. Ratikalla pääsee nopeasti."','"Kauppatori has that stall that sells everything from gull feathers to UV cloth. The tram gets you there fast."'));
  if(q<5)return kpFlavor(T,LL('Simeoni nostaa UV-kankaan kattoon ja astuu taaksepäin. "Nyt näyttää siltä, että toimisto on kasvanut metsään. Marjaana hoitaa muut dekot, juttele hänen kanssaan."','Simeoni lifts the UV cloth to the ceiling and steps back. "Now it looks like the office has grown into a forest. Marjaana handles the rest of the decor, talk to her."'));
  if(q<6)return openDlg({title:T,text:LL('"Kaikki on valmista! Archie on kylässä Virosta, ja hän soittaa kanssasi. Avokonttori on tanssilattia, kahvihuone on chill-alue ja tulostin tulostaa flyereitä."','"Everything is ready! Archie is visiting from Estonia and will play with you. The open office is the dance floor, the coffee room is the chill area and the printer prints flyers."'),opts:[kpValtausOpt(),CLOSE]});
  kpWeekly('simeoni',T,LL('Simeoni piirtää valkotaululle seuraavien bileiden pohjapiirrosta. Lavalle on merkitty sieni, ja tiskille toinen sieni. "Sienet ovat tärkeitä", hän sanoo vakavasti.','Simeoni draws the floor plan of the next party on the whiteboard. The stage is marked with a mushroom, and the bar with another mushroom. "Mushrooms are important," he says seriously.'),LL('Auta rakentamaan lavaa','Help build the stage'),'insp',5)},
 marjaana(){const q=kpQ(),T='✨ Marjaana',hi=LL('Marjaana kiinnittää valosarjaa ikkunaan nopeammin kuin kukaan muu ehtisi edes avata paketin. ','Marjaana fixes a string of lights to the window faster than anyone else could open the package. ');
  if(q<2)return kpFlavor(T,hi+LL('"Simeoni puhuu dekoista, mutta mä teen ne. Kaikki Pasilan parhaat bileet on dekotettu tällä niittipyssyllä." Hän näyttää pyssyä kuin palkintoa.','"Simeoni talks about decor, but I make it. Every great party in Pasila was decorated with this staple gun." She shows the gun like a trophy.'));
  if(q<3)return openDlg({title:T,text:hi+LL('"Toit kankaan! Hieno. Seuraava ongelma: dekottajat on nälkäisiä. Hae Hakaniemen hallista iso kattila keittoa, niin homma etenee."','"You brought the cloth! Great. Next problem: the decorators are hungry. Fetch a big pot of soup from Hakaniemi Market Hall and things will move."'),
   opts:[{t:LL('Lupaa hakea keittoa','Promise to fetch soup'),sub:LL('Hakaniemen halli','Hakaniemi Market Hall'),fn:()=>{kpQs(3);log('',LL('✨ Marjaana tarvitsee kattilallisen keittoa Hakaniemen hallista.','✨ Marjaana needs a pot of soup from Hakaniemi Market Hall.'))}},CLOSE]});
  if(q<4)return kpFlavor(T,LL('"Halli on Hakaniemen torin laidalla. Pyydä isoin kattila, nämä tyypit syö kuin festarikansa."','"The hall is at the edge of Hakaniemi square. Ask for the biggest pot, this crew eats like a festival crowd."'));
  if(q<5)return openDlg({title:T,text:LL('Keitto katoaa kymmenessä minuutissa. Marjaana jakaa jokaiselle tehtävän: sinulle tulee UV-maalit ja peilipallo. "Nyt dekotetaan. Tästä tulee Pasilan kaunein avokonttori."','The soup vanishes in ten minutes. Marjaana gives everyone a job: you get the UV paints and the mirror ball. "Now we decorate. This will be the most beautiful open office in Pasila."'),
   opts:[{t:LL('Dekota toimisto yhdessä','Decorate the office together'),sub:S.energy<15?LL('Tarvitset 15 energiaa','You need 15 energy'):LL('−15 energiaa · bileet valmiiksi','−15 energy · the party gets ready'),dis:S.energy<15,fn:()=>{if(S.energy<15)return;S.energy=cl(S.energy-15);S.insp=cl(S.insp+6);try{caXp('soc',3)}catch(e){}kpQs(5);
    log('good',LL('✨ Dekotitte vallatun toimiston yhdessä. Archie saapui Virosta juuri, kun peilipallo alkoi pyöriä. +6 inspiraatiota.','✨ You decorated the occupied office together. Archie arrived from Estonia just as the mirror ball started spinning. +6 inspiration.'))}},CLOSE]});
  kpWeekly('marjaana',T,hi+LL('"Ensi bileisiin tehdään kokonainen sienimetsä kattoon. Tule auttamaan, niin opit miten valot ripustetaan niin, ettei kukaan kompastu niihin."','"For the next party we are building a whole mushroom forest on the ceiling. Come help and you will learn to hang lights so nobody trips over them."'),LL('Dekota Marjaanan kanssa','Decorate with Marjaana'),'insp',5)},
 archie(){if(kpTln())return kpArchieTln();if(kpAstra())return kpArchieAstra();const q=kpQ(),b=kpBand(),T='🧢 Archie Jacobson',tuttu=typeof arMet==='function'&&arMet(),hi=tuttu?LL('Archie heiluttaa jo kaukaa värikästä lippistään. ','Archie waves his colourful cap from far away. '):LL('Tulostimen alta pistävät esiin jonkun jalat. Perästä tulee kirjava lippis, paksut punaiset silmälasit ja viikset, joissa on väriainetta. "Konbanwa. Ei. Moi! Archie Jacobson, a-datsun. Mä tulin Virosta viikonlopuksi, kolme viikkoa sitten." ','Somebody\'s legs are sticking out from under the printer. After them come a colourful cap, thick red glasses and a moustache with toner in it. "Konbanwa. No. Moi! Archie Jacobson, a-datsun. I came from Estonia for the weekend, three weeks ago." ');
  if(typeof arMark==='function')arMark();if(b&&q===6)return kpQs(7),KP_CH.archie(); // K87: bändi perustettiin jo kotikylässä
  if(b&&q<5)return kpFlavor(T,hi+LL('"Bändi Stadissa! Mä autan Simeonia dekoissa, tai ainakin pidän tikkaita. Kun toimisto on valmis, soitetaan täällä yhdessä."','"The band is in Stadi! I am helping Simeoni with the decor, or at least holding the ladder. When the office is ready, we play here together."'));
  if(q<5)return kpFlavor(T,hi+LL('"Mulla on Tallinnassa pubi, Otakko toisen. Pöydät on vanhoista palvelinkaapeista, ja perjantaisin siellä soi suomisaundi. Soi se muinakin päivinä, mutta perjantaina se on tarkoitus." Hän virnistää. "Kun Simeonin bileet on dekotettu, soitetaan yhdessä."','"I have a pub in Tallinn, Otakko toisen. The tables are made of old server racks, and on Fridays they play suomisaundi. They play it on other days too, but on Fridays it is on purpose." He grins. "When Simeoni\'s party is decorated, we play together."'));
  if(q<6)return openDlg({title:T,text:hi+LL('"Bileet on valmiit! Mä soitan ensin, sä jatkat. Tai toisin päin. Tai yhtä aikaa, jos uskallat."','"The party is ready! I play first, you continue. Or the other way around. Or both at once, if you dare."'),opts:[kpValtausOpt(),CLOSE]});
  if(!b)return openDlg({title:T,text:LL('Archie istuu toimiston portailla kannettava sylissä. "Valtausbileet oli parempia kuin yksikään palvelinsali, jonka oon hakkeroinut. Perustetaanko bändi? Sä tuot metsän, mä tuon koneet."','Archie sits on the office steps with a laptop on his lap. "The squat party was better than any server room I ever hacked. Shall we start a band? You bring the forest, I bring the machines."'),
   opts:[...['Datsun & Metsä'/*nimi*/,'Pasilan Pikselipeikot'/*nimi*/,'Otakko Toisen Orkesteri'/*nimi*/].map(n=>({t:LL('Bändin nimeksi: ','Band name: ')+n/*nimi*/,fn:()=>{const k=kpS();k.band={n,w:S.week,g:0};kpQs(7);try{caFans(20);caRep(.5)}catch(e){}
     log('good',LL('🎸 Perustit Archien kanssa bändin '+n+'. Archie kirjoitti bändin nimen tulostimella A3-kokoon ja teippasi sen oveen.','🎸 You started the band '+n+' with Archie. Archie printed the band name in A3 size and taped it to the door.'))}})),{t:LL('Mietin vielä','Let me think'),fn:()=>{}}]});
  const tr=kpWk('treeni');openDlg({title:'🎸 '+b.n/*nimi*/,text:LL('Archie virittää syntikkaa ja puhuu puhelimeen japania. "Bändikeikoista: klubit maksaa vähän vähemmän, koska jaetaan, mutta väkeä tulee enemmän. Ja kun tuut joskus Viroon, Otakko toisen on aina auki."','Archie tunes a synth and talks Japanese on the phone. "About band gigs: the clubs pay a bit less because we split, but more people come. And when you come to Estonia some day, Otakko toisen is always open."'),
   opts:[{t:LL('Treenaa bändin kanssa','Rehearse with the band'),sub:tr?LL('Treenasitte jo tällä viikolla','You already rehearsed this week'):LL('+8 inspiraatiota, esiintymiskokemusta, −10 energiaa (kerran viikossa)','+8 inspiration, performance xp, −10 energy (once a week)'),dis:tr||S.energy<10,
    fn:()=>{if(kpWk('treeni')||S.energy<10)return;kpS().w.treeni=S.week;S.energy=cl(S.energy-10);S.insp=cl(S.insp+8);try{caXp('perf',3)}catch(e){}log('good',LL('🎸 Bänditreenit toimiston studiohuoneessa. Archie keksi uuden bassolinjan ja nimesi sen tiedostonimellä. +8 inspiraatiota.','🎸 Band rehearsal in the office studio room. Archie came up with a new bassline and named it like a file. +8 inspiration.'));save()}},CLOSE]})}};
function kpValtausOpt(){const e=S.energy<20;return{t:LL('Soita valtausbileet Archien kanssa','Play the squat party with Archie'),sub:e?LL('Tarvitset 20 energiaa','You need 20 energy'):LL('Täysi keikka · viikko kuluu','A full gig · the week passes'),dis:e,
 fn:()=>{if(S.energy<20)return;dlg=null;try{renderDlg()}catch(x){}caGo('gig',{n:LL('Pasilan valtausbileet','Pasila squat party'),venue:'club',pay:90,gain:160,hype:35,loc:'Pasila',kp:'valtaus'},2)}}}
on('partyEnd',i=>{try{const g=i&&i.gig;if(!g||!S)return;const k=kpS();
 if(g.kp==='valtaus'&&i.kind==='set'&&(k.q|0)===5&&kpBand()){kpQs(7);kpBand().g=(kpBand().g|0)+1;log('good',LL('🏢 Valtausbileet onnistuivat, ja bändi soitti ensi kertaa Stadissa! Seuraavaksi bändikeikka klubille.','🏢 The squat party worked, and the band played in Stadi for the first time! Next up: a band gig at a club.'))}
 else if(g.kp==='valtaus'&&i.kind==='set'&&(k.q|0)===5){kpQs(6);log('good',LL('🏢 Valtausbileet onnistuivat! Archie haluaa puhua kanssasi Pasilassa.','🏢 The squat party worked! Archie wants to talk to you in Pasila.'))}
 if(g.kp==='band'&&i.kind==='set'){const b=kpBand();if(b)b.g=(b.g|0)+1}}catch(e){}});
// Tehtävärivit Kauppatorilla ja hallissa
function kpQOpt(id){const q=kpQ();
 if(id==='tori'&&q===1)return[{t:LL('Osta UV-kangas Simeonille','Buy the UV cloth for Simeoni'),...dlgCost(12),dis:S.money<12,fn:()=>{if(!kpPay(12))return;kpQs(2);log('',LL('🐟 Kojun myyjä kääri UV-kankaan sanomalehteen. "Tää hehkuu pimeässä. Lokit ei tykkää."','🐟 The stall keeper wrapped the UV cloth in newspaper. "This glows in the dark. The gulls don\'t like it."'))}}];
 if(id==='halli'&&q===3)return[{t:LL('Tilaa keittoa valtausporukalle','Order soup for the squat crew'),...dlgCost(10),dis:S.money<10,fn:()=>{if(!kpPay(10))return;kpQs(4);log('',LL('🧺 Hallin myyjä ojensi kattilan: "Tuokaa kattila takaisin. Se on ollut täällä vuodesta 1914."','🧺 The vendor handed you a pot: "Bring the pot back. It has been here since 1914."'))}}];
 return[]}
// ---------- klubikeikat (oikea bilemoottori, kerran kolmessa viikossa / klubi) ----------
const KP_CLUB={ostari:{n:LL('Ostarin kellaribileet','Mall basement party'),fans:150,pay:150,gain:100,lvl:1,loc:'Kontula'},
 kurvi:{n:LL('Kurvin kellariklubi','Kurvi basement club'),fans:350,pay:230,gain:150,lvl:2,loc:'Kallio'},
 itis:{n:LL('Itiksen parkkihallibileet','Itis car park party'),fans:800,pay:330,gain:230,lvl:3,loc:LL('Itäkeskus','Itäkeskus')/*nimi*/}};
function kpClub(id,title,text){const c=KP_CLUB[id],k=kpS(),cd=k.c&&typeof k.c==='object'?k.c:(k.c={}),wait=cd[id]!=null&&S.week-cd[id]<3,few=S.fans<c.fans,low=S.energy<20,b=kpBand();
 const why=few?LL('Tarvitset '+c.fans+' fania','You need '+c.fans+' fans'):wait?LL('Seuraava keikka viikolla '+(cd[id]+3),'Next gig in week '+(cd[id]+3)):low?LL('Tarvitset 20 energiaa','You need 20 energy'):'';
 const go=(band)=>{if(few||wait||low)return;cd[id]=S.week;dlg=null;try{renderDlg()}catch(x){}
  caGo('gig',band?{n:b.n,venue:'club',pay:Math.round(c.pay*.9),gain:Math.round(c.gain*1.4),hype:15,loc:c.loc,kp:'band',club:id}:{n:c.n,venue:'club',pay:c.pay,gain:c.gain,loc:c.loc,kp:'club',club:id},c.lvl)};
 const o=[{t:LL('Soita keikka: ','Play a gig: ')+c.n,sub:why||LL('~'+c.pay+' € · ~'+c.gain+' fania · viikko kuluu','~€'+c.pay+' · ~'+c.gain+' fans · the week passes'),dis:!!why,fn:()=>go(false)}];
 if(b)o.push({t:'🎸 '+LL('Bändikeikka: ','Band gig: ')+b.n/*nimi*/,sub:why||LL('Archie mukana: enemmän faneja, palkkio jaetaan','With Archie: more fans, the fee is split'),dis:!!why,fn:()=>go(true)});
 openDlg({title,text,opts:[...o,CLOSE]})}
// ---------- ratikkakyyti pysäkiltä toiselle (2 €) ----------
function kpRide(o){const r=KP,here=o.tram,L=(r.P||[]).filter(p=>p.tram&&p.tram!==here);
 openDlg({title:'🚋 '+o.n,text:r===KP_R.tampere?LL('Punainen ratikka liukuu pysäkille lähes äänettä ja kilauttaa kerran. Kuljettaja sanoo: "Moro." Muuta ei tarvita.','The red tram glides to the stop almost without a sound and rings once. The driver says: "Moro." Nothing more is needed.'):LL('Vihreä ratikka kolisee pysäkille ja kilauttaa kelloa. Kuljettaja nyökkää kuin tuntisi sinut jo.','The green tram clatters to the stop and rings its bell. The driver nods as if he already knew you.'),
  opts:[...L.map(p=>({t:'🚋 '+p.n,...dlgCost(2),dis:S.money<2,fn:()=>{if(!kpPay(2))return;kpPl.x=p.x;kpPl.y=p.y+34;kpPl.tx=null;kpPl.path=null;kpPl.auto=null;if(!kpFree(r,kpPl.x,kpPl.y))kpUnstick(r);
   log('','🚋 '+p.n+'.');kpToast('🚋 '+p.n);kpAmbBell()}})),CLOSE]})}
function kpNight(){try{return woNight()>.45}catch(e){return false}}
// ---------- äänimaisema: liikenteen humina, lokit, ratikan kello, yöllä kaukainen basso ----------
let kpAmb=null,kpAmbT=-1;
function kpAmbStart(){if(kpAmb||!SETTINGS.ambience)return;try{if(typeof ac==='undefined'||!ac||!ac.createGain)return;
 const g=ac.createGain();g.gain.value=0;g.connect(ac.destination);const sr=ac.sampleRate,len=Math.floor(sr*3),buf=ac.createBuffer(1,len,sr),d=buf.getChannelData(0);let l=0;
 for(let i=0;i<len;i++){l=(l+.03*(Math.random()*2-1))/1.03;d[i]=l*3}const n=Math.floor(sr*.2);for(let i=0;i<n;i++){const a=i/n;d[i]=d[i]*a+d[len-n+i]*(1-a)}
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),tg=ac.createGain();src.buffer=buf;src.loop=true;f.type='lowpass';f.frequency.value=260;tg.gain.value=.6;src.connect(f).connect(tg).connect(g);src.start();
 const o=ac.createOscillator(),bg=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain(),bf=ac.createBiquadFilter();o.type='triangle';o.frequency.value=49;bg.gain.value=0;lf.type='sawtooth';lf.frequency.value=2.4;lg.gain.value=-.05;
 lf.connect(lg).connect(bg.gain);bf.type='lowpass';bf.frequency.value=120;o.connect(bg).connect(bf).connect(g);o.start();lf.start();kpAmb={g,tg,bg,next:0,bell:0}}catch(e){kpAmb=null}}
function kpAmbTone(f0,f1,dur,v,type){try{const t=ac.currentTime+.02,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(kpAmb.g);o.start(t);o.stop(t+dur+.05)}catch(e){}}
function kpAmbBell(){if(!kpAmb)return;kpAmbTone(1320,1300,.5,.05);setTimeout(()=>{if(kpAmb)kpAmbTone(1650,1620,.6,.04)},140)}
function kpAmbSync(){if(!SETTINGS.ambience){if(kpAmb&&kpAmbT){kpAmbT=0;kpAmb.g.gain.setTargetAtTime(0,ac.currentTime,.25)}return}kpAmbStart();if(!kpAmb)return;
 try{let hid=false;try{hid=document.hidden===true}catch(e){}const music=typeof timer!=='undefined'&&!!timer,nt=kpNight(),tgt=!hid&&!music&&String(screen)==='kaupunki'&&!P?.5*meN(SETTINGS.vol,1):0;
  if(tgt!==kpAmbT){kpAmbT=tgt;kpAmb.g.gain.setTargetAtTime(tgt,ac.currentTime,tgt?1:.25)}kpAmb.tg.gain.setTargetAtTime(KP===KP_R.astra?.06:nt?.25:.6,ac.currentTime,2);
  kpAmb.bg.gain.setTargetAtTime(nt&&KP&&KP!==KP_R.porvoo&&KP!==KP_R.oulu?.05:0,ac.currentTime,2);
  if(tgt>0&&ac.state==='running'&&time>kpAmb.next){kpAmb.next=time+R(4,11);if(!nt&&KP&&KP.water.length)kpAmbTone(R(1500,1900),R(900,1100),.35,.03,'triangle')}
  if(tgt>0&&ac.state==='running'&&time>kpAmb.bell&&(KP&&KP.V||[]).some(v=>/ratikka$/.test(v.R.im)&&!v.stop&&Math.hypot(v.x-kpPl.x,v.y-kpPl.y)<160)){kpAmb.bell=time+12;kpAmbBell()}}catch(e){}}
on('screen',s=>{if(kpAmb&&String(s)!=='kaupunki'&&kpAmbT){kpAmbT=0;try{kpAmb.g.gain.setTargetAtTime(0,ac.currentTime,.25)}catch(e){}}});
// ---------- K58: vallattu toimisto, toiminnot (3D-huone: sisatila.js SI_HK) ----------
const KP_VT_HS=[{id:'ovi',x:62,y:153,n:LL('Ulos','Exit')},{id:'vessa',x:46,y:146,n:LL('Vessa','Toilet')},{id:'olohuone',x:114,y:108,n:LL('Olohuone','Living room')},
 {id:'tanssi',x:155,y:152,n:LL('Tanssilattia','Dance floor')},{id:'reika',x:178,y:134,n:LL('Reikä seinässä','Hole in the wall')},{id:'keittio',x:182,y:72,n:LL('Keittiö','Kitchen')},
 {id:'neuvottelu',x:272,y:108,n:LL('Neuvotteluhuone','Meeting room')},{id:'studio',x:336,y:152,n:LL('Studiohuone','Studio room')},{id:'makuu',x:205,y:210,n:LL('Makuuhuone','Bedroom')},
 {id:'makuu2',x:262,y:178,n:LL('Toinen makuuhuone','Second bedroom')}];
function kpVtEnter(){if(!siHkIn('valtaus'))return kpToimisto(true);kpToast(LL('Vallattu toimisto','Occupied office'));try{kpS().vt=(kpS().vt|0)+1}catch(e){}}
function kpVtExit(){try{setScreen('kaupunki')}catch(e){}const b=KP&&KP.B&&KP.B.find(o=>o.id==='pasila_vt');if(b){const d=kpDoor(b);kpPl.x=d[0];kpPl.y=d[1]+12;kpPl.tx=null;kpPl.path=null}}
const KP_VT_ACT={
 ovi:()=>kpVtExit(),
 vessa:()=>kpFlavor('🚽 '+LL('Vessa','Toilet'),LL('Ovessa on lappu: "Vessa toimii, kun vetää kahdesti ja sanoo kiitos." Seinälle on kirjoitettu tusseilla kolmenkymmenen vuoden keikkojen settilistoja.','A note on the door: "The toilet works if you flush twice and say thank you." Thirty years of gig setlists are written on the wall in marker.')),
 olohuone:()=>kpWeekly('vt_olo','🛋️ '+LL('Olohuone','Living room'),LL('Kaksi huonetta on yhdistetty murtamalla väliseinään iso reikä. Sohvalla väitellään siitä, onko 147 vai 148 BPM oikea tempo auringonnousulle.','Two rooms were joined by knocking a big hole through the wall. On the sofa people argue whether 147 or 148 BPM is the right tempo for sunrise.'),LL('Liity väittelyyn','Join the debate'),'insp',4),
 tanssi:()=>kpToimisto(true),
 reika:()=>kpFlavor('🧱 '+LL('Reikä seinässä','Hole in the wall'),LL('Tiiliseinässä on reikä, josta mahtuu kävelemään. Reunat on maalattu UV-värillä. Joku on kirjoittanut viereen: "Arkkitehtuuria."','There is a hole in the brick wall big enough to walk through. Its edges are painted with UV paint. Someone has written next to it: "Architecture."')),
 keittio:()=>kpWeekly('vt_keittio','🍲 '+LL('Keittiö','Kitchen'),LL('Liedellä porisee yhteinen kattila. Jääkaapin ovessa on lista: "Kuka söi viimeisen ruisleivän? Ei se mitään, tässä on lisää."','A shared pot simmers on the stove. The fridge door has a list: "Who ate the last rye bread? Never mind, here is more."'),LL('Syö yhteisestä kattilasta','Eat from the shared pot'),'energy',6),
 neuvottelu:()=>kpFlavor('📋 '+LL('Neuvotteluhuone','Meeting room'),LL('Valkotaululla on viikon ohjelma: maanantaina kompostikurssi, keskiviikkona modulaarisyntikkapiiri, perjantaina bileet. Kalvosarjan otsikko on "Strategia 2030: enemmän bassoa".','The whiteboard has the week: compost course on Monday, modular synth circle on Wednesday, party on Friday. The slide deck is titled "Strategy 2030: more bass".')),
 studio:()=>{const b=kpBand();if(b)return KP_CH.archie();kpFlavor('🎛️ '+LL('Studiohuone','Studio room'),LL('Vihreä neonmatto, kolme näyttöä ja kaiuttimet, jotka on tehty vanhoista arkistokaapeista. Kaikki kuulostaa yllättävän hyvältä. Archie sanoo, että täällä voisi joskus treenata bändin kanssa.','A green neon rug, three screens and speakers built from old filing cabinets. It all sounds surprisingly good. Archie says a band could rehearse here some day.'))},
 makuu:()=>kpVtRest(),makuu2:()=>kpVtRest()};
function kpVtRest(){const done=kpWk('vt_lepo');openDlg({title:'🛏️ '+LL('Makuuhuone','Bedroom'),text:LL('Patjat lattialla ja ikkunassa mandalakangas. Bassoa kuuluu seinän läpi juuri sopivasti, kuin kehtolaulu.','Mattresses on the floor and a mandala cloth in the window. Bass comes through the wall just right, like a lullaby.'),
 opts:[{t:LL('Lepää hetki patjalla','Rest on a mattress for a while'),sub:done?LL('Lepäsit jo tällä viikolla','You already rested this week'):LL('+10 energiaa, uupumus −4 (kerran viikossa)','+10 energy, exhaustion −4 (once a week)'),dis:done,fn:()=>{if(kpWk('vt_lepo'))return;kpS().w.vt_lepo=S.week;S.energy=cl(S.energy+10);try{caStress(-4)}catch(e){}log('good',LL('🛏️ Torkuit vallatun toimiston patjalla. +10 energiaa.','🛏️ You dozed on a mattress in the occupied office. +10 energy.'));save()}},CLOSE]})}
// ---------- K59: Lautalla Viroon – Tallinna, Archien baari Otakko toisen ja Siret ----------
// Lautta lähtee Kauppatorin itäpuolen laiturilta (kaluste act:'lautta') ja tuo takaisin samaan paikkaan. Tallinna on oma alue KP_R.tallinna.
// Tarina jatkuu S.kp.q: 7 bändi perustettu → (ensimmäinen bändikeikka) 8 Archie kutsuu Tallinnaan → (keikka Otakko toisessa) 9 Siret haluaa puhua → 10 kutsu Astraan.
KP_KYN.otakko_toisen=[45,118];
const KP_LAUTTA={x:5180,y:4312,p:35};
KP_R.stadi.pr.push({im:'viro_lautta_laituri',x:KP_LAUTTA.x,y:KP_LAUTTA.y,sc:1.1,act:'lautta',n:LL('Lautta Tallinnaan','Ferry to Tallinn')});
// Tallinna: meri pohjoisessa, satama ja lauttalaituri, vanha kaupunki (Raatihuoneentori, Otakko toisen), Toompea lännessä, Kalamajan puutalot luoteessa.
KP_R.tallinna={n:LL('Tallinna','Tallinn')/*nimi*/,w:1800,h:1500,start:'tln_satama',seed:59,cobble:1,
 water:[[0,0,1800,0,1800,300,0,300]],
 parks:[[120,640,470,640,470,1120,120,1120],[1450,980,1760,980,1760,1400,1450,1400]],
 plaza:[[700,780,1010,780,1010,990,700,990],[1010,860,1236,860,1236,1080,1010,1080],[1272,640,1440,640,1440,1060,1272,1060],[1272,310,1600,310,1600,600,1272,600]],rails:[],bridges:[],
 roads:[[44,1250,420,1250,1440],[40,60,1220,1740,1220],[36,520,620,1740,620],[30,520,880,1250,880],[30,850,620,850,780],[30,520,620,520,1220],[30,60,440,1740,440]],
 paths:[[160,700,430,1080],[300,660,300,1100],[1480,1020,1730,1380]],
 b:[{id:'tln_satama',im:'viro_lautta_laituri',x:1250,y:330,sc:1.4,n:LL('Tallinnan satama','Port of Tallinn')/*nimi*/,act:'lautta',k:'#5a7a9a',h:30,w0:280},
  {id:'otakko',im:'otakko_toisen',x:1110,y:780,sc:1.25,n:'Otakko toisen'/*nimi*/,act:'otakko',k:'#c8a040',h:90,w0:284},
  {id:'tln_raatihuone',im:'keskusta_arvorakennus',x:860,y:1090,sc:1,n:LL('Raatihuone','Town Hall'),act:'raatihuone'},
  {id:'tln_kahvila',im:'porvoo_puutalo',x:630,y:1070,sc:1.15,n:LL('Vanhan kaupungin kahvila','Old Town café'),act:'tlnkahvila'}],
 pr:[{im:'porvoo_mukula_katu',x:780,y:850,sc:1},{im:'porvoo_mukula_katu',x:930,y:920,sc:1},{im:'katulamppu',x:860,y:800,sc:.8},
  {im:'kallio_penkki_istutus',x:300,y:880,sc:1,act:'toompea',n:LL('Toompean näköalatasanne','Toompea viewing platform')/*nimi*/},
  {im:'sisapiha_poyta',x:1190,y:990,sc:1},{im:'sisapiha_penkki',x:1060,y:1040,sc:1},{im:'sisapiha_pyorateline',x:1340,y:760,sc:1},{im:'stadi_kioski',x:1330,y:480,sc:.8,act:'tlnkioski',n:LL('Satamakioski','Harbour kiosk')}],
 st:[],
 talk:[LL('"Tere! Lautta toi taas puolet Helsingistä. Ne ostaa kaiken ja laulaa satamassa."','"Tere! The ferry brought half of Helsinki again. They buy everything and sing in the harbour."'),
  LL('"Raatihuoneen tornissa on Vana Toomas. Hän on vartioinut kaupunkia yli neljäsataa vuotta eikä ole kertaakaan tanssinut."','"Old Thomas stands on the Town Hall tower. He has guarded the city for over four hundred years and never danced once."'),
  LL('"Otakko toisen? Se amerikkalainen, joka puhuu japania ja soittaa suomalaista metsämusiikkia. Hyvä tyyppi."','"Otakko toisen? That American who speaks Japanese and plays Finnish forest music. Good guy."'),
  LL('"Kalamajan puutaloissa asuu taiteilijoita, kissoja ja yksi mies, joka rakentaa syntikoita vanhoista radioista."','"Artists, cats and one man who builds synths out of old radios live in the Kalamaja wooden houses."'),
  LL('"Toompealta näkee meren yli. Kirkkaalla säällä kuulemma Helsingin basson."','"From Toompea you can see across the sea. On a clear day, they say, the Helsinki bass too."')],
 fill:[{x0:500,y0:600,x1:1320,y1:1320,l:['kaupunkitalo_jugend','kaupunkitalo_punatiili','porvoo_puutalo','rotuaari_talo','stadi_rapattu_talo','stadi_kulmatalo_baari'],alt:'kaupunkitalo_punatiili'},
  {x0:0,y0:300,x1:500,y1:640,l:['porvoo_puutalo'],alt:'porvoo_puutalo',tw:[220,250]},
  {x0:1320,y0:300,x1:1800,y1:1500,l:['kaupunkitalo_funkis','pasila_kerrostalo_1','kaupunkitalo_jugend'],alt:'kaupunkitalo_funkis'},
  {x0:0,y0:1120,x1:1320,y1:1500,l:['kaupunkitalo_funkis','kaupunkitalo_jugend','kaupunkitalo_punatiili'],alt:'kaupunkitalo_funkis'}]};
KP_R.tallinna.pr.push(
 {im:'ulk_tallinna_terminaali',x:1470,y:347,sc:1.04},
 {im:'ulk_tallinna_vanhakaupunki',x:714,y:678,sc:.88}
);
KP_VEH.tallinna=[{im:'stadi_bussi',w:40,r:[60,1220,1740,1220],sp:70,n:1}];
KP_CHN.sirke='Siret';
taActs(); // Tampere (K88)
function kpTln(){return !!KP&&KP===KP_R.tallinna}
// Lautta molempiin suuntiin (35 €). Takaisin tullessa pelaaja seisoo Kauppatorin laiturilla.
function kpLautta(){const tln=kpTln(),p=KP_LAUTTA.p;
 openDlg({title:'⛴️ '+(tln?LL('Lautta Helsinkiin','Ferry to Helsinki'):LL('Lautta Tallinnaan','Ferry to Tallinn')),
  text:ulJourneyImage('kiertue_tallinnan_lautta')+(tln?LL('M/S Basso Baltica lepää laiturissa valot päällä. Kannella joku harjoittelee jo humppaa harmonikalla.','M/S Basso Baltica rests at the quay with its lights on. On deck someone is already practising a polka on the accordion.')
   :LL('Valkoinen M/S Basso Baltica keinuu laiturissa. Matka Tallinnaan kestää kaksi tuntia, ja kannella tärisee kuin subbarin vieressä. '+(kpQ()===8?'Archie odottaa sinua Otakko toisessa.':'Toisella puolella on vanha kaupunki ja Archien baari.'),'The white M/S Basso Baltica rocks at the quay. The trip to Tallinn takes two hours, and the deck shakes like standing next to a subwoofer. '+(kpQ()===8?'Archie is waiting for you at Otakko toisen.':'On the other side are the old town and Archie\'s bar.'))),
  opts:[{t:'⛴️ '+(tln?LL('Lautalla Helsinkiin','By ferry to Helsinki'):LL('Lautalla Tallinnaan','By ferry to Tallinn')),...dlgCost(p),dis:S.money<p,fn:()=>{if(!kpPay(p))return;
   if(tln){kpGo('stadi','rautatieasema');kpPl.x=KP_LAUTTA.x-30;kpPl.y=KP_LAUTTA.y+40;kpPl.tx=null;kpPl.path=null;kpPl.auto=null;if(KP&&!kpFree(KP,kpPl.x,kpPl.y))kpUnstick(KP);kpToast(LL('Helsinki · Kauppatori','Helsinki · Kauppatori'));
    log('',LL('⛴️ Lautta toi sinut takaisin Helsinkiin. Lokit saattoivat koko matkan.','⛴️ The ferry brought you back to Helsinki. Gulls escorted it all the way.'))}
   else{kpGo('tallinna');log('',LL('⛴️ Lautta ylitti Suomenlahden. Kannella joku soitti kannettavasta kaiuttimesta suomisaundia, ja puolet matkustajista tanssi.','⛴️ The ferry crossed the Gulf of Finland. On deck someone played suomisaundi from a portable speaker, and half the passengers danced.'))}}},CLOSE]})}
// Otakko toisen: Archien baari. Klubikeikka kerran kolmessa viikossa (bändi tai soolo), tiskillä juttelua.
KP_CLUB.otakko={n:LL('Otakko toisen: suomisaundiperjantai','Otakko toisen: suomisaundi Friday')/*nimi*/,fans:0,pay:210,gain:190,lvl:2,loc:LL('Tallinna','Tallinn')/*nimi*/};
function kpOtakko(){const q=kpQ();
 kpClub('otakko','🍻 Otakko toisen'/*nimi*/,LL('Pieni keltainen pubi vanhan kaupungin kujalla. Sisällä pöydät on tehty vanhoista palvelinkaapeista, seinällä on japanilainen festarijuliste ja nurkassa DJ-pöytä, jonka kaapelit on nipuitettu kauniimmin kuin missään palvelinsalissa. ','A small yellow pub in an old town alley. Inside, the tables are made of old server racks, a Japanese festival poster hangs on the wall and the DJ booth in the corner has its cables bundled more beautifully than in any server room. ')
  +(q===8?LL('<b>Archie on varannut teille perjantain.</b>','<b>Archie has booked Friday for you.</b>'):LL('Perjantaisin täällä soi suomisaundi.','Suomisaundi plays here on Fridays.')))}
// Archie ja Siret seisovat Otakko toisen edessä
function kpTlnChars(r){const b=r.B.find(o=>o.id==='otakko');if(!b)return[];const d=kpDoor(b);return[{ch:'archie',x:d[0]+44,y:d[1]+26},{ch:'sirke',x:d[0]+100,y:d[1]+60}]}
function kpArchieTln(){const q=kpQ(),b=kpBand(),T='🧢 Archie Jacobson';if(typeof arMark==='function')arMark();
 if(q<7)return kpFlavor(T,LL('Archie pyyhkii Otakko toisen ikkunaa ja sanoo jotain pitkää ja kohteliasta japaniksi. "Se tarkoitti tervetuloa", hän lisää. "Suurin osa. Kokeile jukeboksia. Siinä on sata nappia, ja mä vaihdoin kaikkiin suomisaundia."','Archie wipes the window of Otakko toisen and says something long and polite in Japanese. "That meant welcome," he adds. "Most of it. Try the jukebox. It has a hundred buttons, and I changed them all to suomisaundi."'));
 if(q===7)return kpFlavor(T,LL('"Hei, '+(b?b.n:'bändi')+' tarvitsee ensin yhden klubikeikan Suomessa. Kun se on soitettu, tullaan tänne näyttämään virolaisille, miltä metsä kuulostaa."','"Hey, '+(b?b.n:'the band')+' needs one club gig in Finland first. Once that is played, we come here and show the Estonians what the forest sounds like."'));
 if(q===8)return openDlg({title:T,text:LL('Archie halaa ja nostaa sinut melkein ilmaan. "Tulit! Perjantai on varattu, flyerit on tulostettu ja Siret on kertonut koko Kalamajalle. Mennään soittamaan!"','Archie hugs you and almost lifts you off the ground. "You came! Friday is booked, the flyers are printed and Siret has told all of Kalamaja. Let\'s go play!"'),opts:[{t:LL('Mene sisälle Otakko toiseen','Go inside Otakko toisen'),fn:kpOtakko},CLOSE]});
 const tr=kpWk('treeni');openDlg({title:'🎸 '+(b?b.n:'Archie')/*nimi*/,text:LL('Archie kokeilee uutta bassolinjaa baarin äänentoistolla. Laseja helisee hyllyssä tahdissa. "Otakko toisen on teidän kotistudio Virossa. Treenataanko?"','Archie tries a new bassline on the bar sound system. Glasses rattle on the shelf in time. "Otakko toisen is your home studio in Estonia. Shall we rehearse?"'),
  opts:[{t:LL('Treenaa baarin takahuoneessa','Rehearse in the back room'),sub:tr?LL('Treenasitte jo tällä viikolla','You already rehearsed this week'):LL('+8 inspiraatiota, esiintymiskokemusta, −10 energiaa (kerran viikossa)','+8 inspiration, performance xp, −10 energy (once a week)'),dis:tr||S.energy<10,
   fn:()=>{if(kpWk('treeni')||S.energy<10)return;kpS().w.treeni=S.week;S.energy=cl(S.energy-10);S.insp=cl(S.insp+8);try{caXp('perf',3)}catch(e){}log('good',LL('🎸 Treenit Otakko toisen takahuoneessa. Baarin kissa istui koko ajan kaiuttimen päällä. +8 inspiraatiota.','🎸 Rehearsal in the back room of Otakko toisen. The bar cat sat on the speaker the whole time. +8 inspiration.'));save()}},
   {t:LL('Mene sisälle Otakko toiseen','Go inside Otakko toisen'),fn:kpOtakko},CLOSE]})}
KP_CH.sirke=function(){if(kpAstra())return kpSirkeAstra();const q=kpQ(),T='🌾 Siret',hi=LL('Siret kumartuu ovesta ulos, ennen kuin otsa ehtii osua karmiin. "Tere!" ','Siret ducks out of the doorway before her forehead can hit the frame. "Tere!" ');
 if(q<9)return kpFlavor(T,hi+LL('"Archie puhuu teidän bändistä unissaankin. Viime yönä japaniksi. Tunnistin sanan ”metsä”." Hän ojentaa kupin. "Kahvia? Jonkun meillä täytyy hoitaa muutakin kuin koneet."','"Archie talks about your band even in his sleep. Last night in Japanese. I recognised the word ”forest”." She hands you a cup. "Coffee? Somebody at our place has to look after more than the machines."'));
 if(q===9)return openDlg({title:T,text:hi+LL('"Eilen yleisössä oli kaksi Astrafestivaalin järjestäjää. He kysyivät, soittaisiko '+(kpBand()?kpBand().n:'teidän bändi')+' Astrassa. Minä sanoin, että tietysti soittaa." Hän virnistää. "Toivottavasti se oli oikea vastaus."','"Yesterday two organisers of the Astra festival were in the crowd. They asked if '+(kpBand()?kpBand().n:'your band')+' would play at Astra. I said of course it would." She grins. "I hope that was the right answer."'),
  opts:[{t:LL('"Se oli juuri oikea vastaus!"','"That was exactly the right answer!"'),fn:()=>{kpQs(10);try{caRep(1);S.insp=cl(S.insp+5)}catch(e){}log('good',LL('🌲 Bändi on kutsuttu Astrafestivaalille! +5 inspiraatiota.','🌲 The band is invited to the Astra festival! +5 inspiration.'))}},CLOSE]});
 kpWeekly('sirke',T,hi+LL('"Lähdetäänkö kävelylle Kalamajaan? Näytän sulle pihan, jossa kasvaa kirsikkapuu ja asuu kolme kissaa, ja vanhan tehtaan, jonka seinät kaikuvat kuin katedraali."','"Shall we walk to Kalamaja? I will show you a yard with a cherry tree and three cats, and an old factory whose walls echo like a cathedral."'),LL('Kävele Siretin kanssa Kalamajassa','Walk with Siret in Kalamaja'),'insp',5)};
// Tallinnan paikat
KP_ACT.lautta=()=>kpLautta();
KP_ACT.otakko=()=>{if(!siHkIn('otakko'))kpOtakko()};
KP_ACT.raatihuone=()=>kpFlavor('🏛️ '+LL('Raatihuone','Town Hall'),LL('Gotiikkatornin huipulla seisoo Vana Toomas, vanha vartija tuuliviirinä. Torilla soittaa katusoittaja säkkipilliä, joka on viritetty melkein samaan sävellajiin kuin sinun viimeisin biisisi.','Old Thomas, the ancient guard, stands as a weather vane at the top of the Gothic tower. On the square a busker plays bagpipes tuned almost to the same key as your latest track.'));
KP_ACT.tlnkahvila=()=>kpWeekly('tlnkahvila','☕ '+LL('Vanhan kaupungin kahvila','Old Town café'),LL('Kahvilan ikkunassa on marsipaanifiguureja: kissa, kirkko ja yksi, joka näyttää etäisesti syntikalta. Myyjä vannoo, että se on lehmä.','The café window has marzipan figures: a cat, a church and one that looks vaguely like a synth. The clerk swears it is a cow.'),LL('Kahvi ja marsipaani (5 €)','Coffee and marzipan (€5)'),'energy',8,5);
KP_ACT.toompea=()=>kpWeekly('toompea','🏰 '+LL('Toompean näköalatasanne','Toompea viewing platform')/*nimi*/,LL('Punaiset tiilikatot laskeutuvat portaittain kohti merta. Kirkontornit, lokit ja kaukana satamassa lautta, joka näyttää leluhammasharjalta.','Red tiled roofs step down towards the sea. Church spires, gulls and far away in the harbour a ferry that looks like a toy toothbrush.'),LL('Katsele kaupunkia ja kuuntele','Look at the city and listen'),'insp',5);
KP_ACT.tlnkioski=()=>kpFlavor('🏪 '+LL('Satamakioski','Harbour kiosk'),LL('Kioskissa myydään postikortteja, villasukkia ja kartta, jossa Otakko toisen on merkitty käsin tähdellä. Myyjä sanoo, että Archie piirsi sen itse.','The kiosk sells postcards, woollen socks and a map with Otakko toisen marked by hand with a star. The clerk says Archie drew it himself.'));
on('partyEnd',i=>{try{const g=i&&i.gig;if(!g||!S||i.kind!=='set')return;const q=kpQ();
 if(g.kp==='band'&&q===7){kpQs(8);log('good',LL('📨 Archie kutsuu bändin soittamaan baariinsa Otakko toiseen Tallinnaan! Lautta lähtee Kauppatorin itäpuolelta.','📨 Archie invites the band to play at his bar Otakko toisen in Tallinn! The ferry leaves east of Kauppatori.'))}
 if(g.club==='otakko'&&q===8){kpQs(9);log('good',LL('🍻 Otakko toisen oli täynnä! Siret haluaa puhua kanssasi baarin edessä.','🍻 Otakko toisen was packed! Siret wants to talk to you in front of the bar.'))}}catch(e){}});
// ---------- K60: Astrafestivaali – käveltävä metsäfestari (kesäisin), Tino, Retu-Pekko, Piristä ja Korista, bändikeikka Suomisaundi-lavalla ----------
// Astra on keksitty karikatyyrifestivaali (tarina.md). Festaribussi lähtee Rautatieasemalta kesäviikoilla (caSeason()===1).
// Tila: S.kp.ag = {ss: vuosi, py: vuosi} (lavakeikat kerran vuodessa), S.kp.vt = [ostetut festarivaatteet]. Tarina: q10 kutsu → (keikka Suomisaundi-lavalla) q11.
const KP_CHIM={archie:'archie_jacobson',tino:'tino_hartikainen',retu:'retu_pekko_touhula',pirista:'pirista_pitaja'};
KP_CHN.tino='Tino Hartikainen';KP_CHN.retu='Retu-Pekko';KP_CHN.pirista=LL('Kojun pitäjä','Stall keeper');
KP_R.astra={n:LL('Astrafestivaali','Astra festival'),w:2000,h:1600,start:'astra_portti',seed:60,trees:['astra_manty','astra_koivu','astra_manty'],
 water:[[1680,0,2000,0,2000,1600,1680,1600]],
 parks:[[0,0,1680,0,1680,1600,0,1600]],plaza:[],rails:[],bridges:[],roads:[],
 walk:[[8,700,1520,700,1150,760,980,700,820],[8,760,980,1060,1000,1300,1000,1460,980],[8,1060,1000,1180,800,1250,560],[8,700,1150,430,1100,300,980],[8,1300,1000,1460,1180,1500,1300]],
 paths:[[700,1520,700,1150,760,980,700,820],[760,980,1060,1000,1300,1000,1460,980],[1060,1000,1180,800,1250,560],[700,1150,430,1100,300,980],[700,820,470,560,450,400],[1300,1000,1460,1180,1500,1300],[1180,800,1440,900]],
 b:[{id:'astra_portti',im:'astra_portti',x:700,y:1440,sc:1.2,n:LL('Astran portti','Astra gate'),act:'astraportti'},
  {id:'astra_bussi',im:'masala_bussipysakki',x:520,y:1500,sc:1.4,n:LL('Festaribussin pysäkki','Festival bus stop'),act:'astrabussi'},
  {id:'astra_ss',im:'astra_suomisaundi_lava',x:640,y:660,sc:1,n:LL('Suomisaundi-lava','Suomisaundi stage'),act:'astrass'},
  {id:'astra_py',im:'astra_pyorre_lava',x:1260,y:380,sc:1,n:LL('Pyörre-lava','Whirl stage')/*nimi*/,act:'astrapy'},
  {id:'astra_chill',im:'astra_chillilava',x:1480,y:820,sc:.9,n:LL('Chill-lava','Chill stage'),act:'astrachill'},
  {id:'astra_sirkus',im:'astra_sirkuslava',x:260,y:560,sc:.85,n:LL('Sirkuslava','Circus stage'),act:'astrasirkus'},
  {id:'astra_backstage',im:'astra_artistitoimisto',x:440,y:300,sc:1,n:LL('Artistitoimisto','Artist office'),act:'astrabackstage'},
  {id:'astra_baari',im:'astra_baari',x:1120,y:700,sc:1,n:LL('Festaribaari','Festival bar'),act:'astrabaari'},
  {id:'astra_ruoka',im:'astra_ruokateltta',x:930,y:1180,sc:.9,n:LL('Ruokateltta','Food tent'),act:'astraruoka'},
  {id:'astra_pirista',im:'pirista_ja_korista',x:1080,y:900,sc:1,n:'Piristä ja Korista'/*nimi*/,act:'pirista'},
  {id:'astra_koru',im:'astra_basaari_koru',x:1260,y:1120,sc:1,n:LL('Korubasaari','Jewellery bazaar'),act:'astrabasaari'},
  {id:'astra_taide',im:'astra_basaari_taide',x:1400,y:1080,sc:1,n:LL('Taidebasaari','Art bazaar'),act:'astrabasaari'},
  {id:'astra_sauna',im:'telttasauna_vihrea',x:1560,y:1300,sc:1,n:LL('Tinon telttasauna','Tino\'s tent sauna')/*nimi*/,act:'astrasauna'},
  {id:'astra_ensiapu',im:'astra_ensiapu',x:1010,y:1390,sc:1,n:LL('Ensiapu','First aid'),act:'astraensiapu'},
  {id:'astra_lippu',im:'astra_lipunmyynti',x:880,y:1470,sc:1,n:LL('Lipunmyynti','Ticket booth'),act:'astralippu'}],
 pr:[{im:'astra_infotaulu',x:780,y:1300,sc:1,act:'astrainfo',n:LL('Infotaulu','Info board')},{im:'astra_opaste_viitta',x:640,y:1200,sc:1},
  {im:'astra_nuotio',x:1320,y:1330,sc:1,act:'astranuotio',n:LL('Nuotio','Campfire')},{im:'astra_hengailu_alue',x:1160,y:1380,sc:.9},
  {im:'astra_bajamaja',x:500,y:1250,sc:.9,act:'astrabaja',n:LL('Bajamajat','Portable toilets')},{im:'astra_vesipiste',x:600,y:1060,sc:.9,act:'astravesi',n:LL('Vesipiste','Water point')},
  {im:'astra_teltta_ryhma',x:280,y:1220,sc:1},{im:'astra_teltta_ryhma',x:200,y:980,sc:1},{im:'astra_teltta_kupoli',x:420,y:1120,sc:1},{im:'astra_teltta_kupoli',x:360,y:860,sc:1},
  {im:'astra_asuntoauto',x:330,y:1440,sc:1},{im:'astra_auto',x:420,y:1380,sc:1},{im:'astra_auto',x:240,y:1360,sc:1},
  {im:'astra_aggregaatti',x:860,y:470,sc:.9},{im:'astra_kattodeko',x:950,y:860,sc:1},{im:'astra_graffitiseina',x:560,y:920,sc:1},
  {im:'astra_karrysauna',x:1600,y:1150,sc:1},{im:'astra_kanto_sienet',x:180,y:720,sc:1},{im:'astra_kaatunut_puu',x:1400,y:1450,sc:1},{im:'astra_kanto_sienet',x:1020,y:560,sc:1}],
 st:[],
 talk:[LL('"Mä tulin perjantaina ja nyt on... mikä päivä nyt on? Ihan sama, Suomisaundi-lavalla alkaa kohta."','"I came on Friday and now it is... what day is it? Never mind, the Suomisaundi stage starts soon."'),
  LL('"Tinon saunassa on kuulemma niin hyvät löylyt, että joku näki siellä Väinämöisen. Se oli Tino."','"They say Tino\'s sauna has steam so good that someone saw Väinämöinen in there. It was Tino."'),
  LL('"Pyörre-lavan subbarit liikuttaa järven pintaa. Kalat on oppineet tanssimaan."','"The Whirl stage subs ripple the lake surface. The fish have learned to dance."'),
  LL('"Toin teltan, makuupussin ja kolme kiloa sieniä... siis herkkusieniä. Keittoon."','"I brought a tent, a sleeping bag and three kilos of mushrooms... button mushrooms, I mean. For soup."'),
  LL('"Retu-Pekko on soittanut näissä metsissä ennen kuin puut kasvoi. Kysy siltä tarinoita."','"Retu-Pekko played in these woods before the trees grew. Ask him for stories."')],
 fill:[]};
function kpAstra(){return !!KP&&KP===KP_R.astra}
// Archie on Astrassa, kun bändi on perustettu (kaupunkien ollessa auki vasta tarinan kutsusta).
function kpAstraBand(){return kpQ()>=10||!kpAuki()&&!!kpBand()}
function kpAstraOpen(){try{return kpGold()||caSeason()===1}catch(e){return false}}
function kpYear(){return wkYr()}
function kpNextSummer(){const w=(S&&S.week)||1,s=wkAt(wkYr(),12);return w<s?s:s+48}
// Hahmot: Tino saunan luona, Retu-Pekko nuotiolla, kojun pitäjä kojulla, Archie ja Siret artistitoimiston edessä (kutsun jälkeen)
function kpAstraChars(r){const at=(id,dx,dy)=>{const b=r.B.find(o=>o.id===id);if(!b)return null;const d=kpDoor(b);return[d[0]+dx,d[1]+dy]},o=[];
 const add=(ch,p)=>{if(p)o.push({ch,x:p[0],y:p[1]})};add('tino',at('astra_sauna',-50,30));add('pirista',at('astra_pirista',50,30));
 {const n=r.P.find(p=>p.act==='astranuotio');if(n)o.push({ch:'retu',x:n.x-50,y:n.y+50})}
 if(kpAstraBand())add('archie',at('astra_backstage',40,30));if(kpQ()>=10)add('sirke',at('astra_backstage',90,40))
 return o}
// Festaribussi Rautatieasemalta (25 €, vain kesällä) ja takaisin
function kpAstraBusOpt(){const o=kpAstraOpen(),p=25;return{t:'🚌 '+LL('Festaribussi Astraan','Festival bus to Astra'),sub:o?LL(p+' € · metsäfestari kesäisin','€'+p+' · forest festival in summer'):LL('Astra on kesällä · seuraava kesä alkaa viikolla '+kpNextSummer(),'Astra is in summer · next summer starts in week '+kpNextSummer()),...(o?dlgCost(p):{}),dis:!o||S.money<p,
 fn:()=>{if(!kpAstraOpen()||!kpPay(p))return;log('',LL('🚌 Festaribussi ajoi metsäautotietä pitkin. Joku jakoi koko bussille mustikoita, ja kuljettaja soitti suomisaundia torvella.','🚌 The festival bus drove down a forest road. Someone shared blueberries with the whole bus, and the driver played suomisaundi on the horn.'));kpGo('astra')}}}
// ---------- K92 ja K116: Astraan suoraan Käkiahosta ----------
// K116 (käyttäjän päätös 29.12.2026): katsomaan pääsee kuka vain, kesällä festaribussilla Käkiahon asemalta. Lavoille pääsee vasta kokemuksella:
// ensin Suomisaundi-lava (ss), ja kun siellä on soitettu ja kaikki ulkomaanreissut on tehty, Pyörre-lava eli päälava (py). Kultainen kuitti ohittaa ehdot.
// Tila: S.kp.aw = odottava kirje (1 Suomisaundi-lava, 2 Pyörre-lava), S.kp.ak ja S.kp.ap = kutsujen viikot, S.kp.ag.v = 1, kun Suomisaundi-lavalla on soitettu.
const KP_AREQ={ss:[
 [LL('Ainakin yksi ulkomaanreissu','At least one trip abroad'),()=>(S.tk.done|0)>0||!!(S.ia.dm||S.ia.muuk||Object.keys(S.ia.visits||{}).length)||(S.ul.gigs|0)>0||((S.ul.jri||{}).st|0)>=6],
 [LL('Keikka kotibileissä','A gig at a house party'),()=>(S.cnt.livingroom|0)>0],
 [LL('Keikka metsäbileissä','A gig at a forest party'),()=>(S.cnt.forest|0)>0],
 [LL('Keikka klubilla','A gig at a club'),()=>(S.cnt.club|0)>0],
 [LL('Bändi Archien kanssa ja kaksi yhteistä biisiä','A band with Archie and two tracks together'),()=>!!kpBand()&&(kpQ()>=10||!kpAuki()&&arN()>=AR_NB)]],
py:[
 [LL('Keikka Astran Suomisaundi-lavalla','A gig on Astra\'s Suomisaundi stage'),()=>kpAstraSoi()],
 [LL('Turkin tähtivuoret','Turkey\'s Star Mountains'),()=>(S.tk.done|0)>0],
 [LL('Goan salainen ranta','The secret beach in Goa'),()=>!!S.ia.dm],
 [LL('Himalajan vuoret','The Himalayan mountains'),()=>!!S.ia.muuk],
 [LL('Israelin reissu Jörön kanssa','The Israel trip with Jörö'),()=>(S.ul.jri.st|0)>=6],
 [LL('1500 fania','1500 fans'),()=>S.fans>=1500]]};
const kpAstraSoi=()=>{const g=kpS().ag;return!!(g&&g.v)||kpQ()>=11}; // Suomisaundi-lavalla on soitettu
const kpAstraTeht=id=>KP_AREQ[id==='py'?'py':'ss'].map(([n,f])=>{let ok=false;try{ok=!!(S&&f())}catch(e){}return{n,ok}});
// Kerran saatu kutsu tai soitettu lava pysyy auki, myös vanhoissa tallennuksissa
function kpAstraAuki(id){try{const k=kpS(),g=k.ag||{};return kpGold()||(id==='py'?!!g.py||(k.ap|0)>0:!!g.ss||(k.ak|0)>0||kpAstraSoi())||kpAstraTeht(id).every(q=>q.ok)}catch(e){return false}}
const kpAstraEhdot=id=>kpAstraTeht(id).map(q=>(q.ok?'✔ ':'· ')+q.n).join('<br>');
function kpAstraLista(){return kpAstraAuki('ss')?'':'<br><br>'+LL('"Festaribussi Astraan lähtee tästä kesällä", mummo jatkaa. "Katsomaan pääsee kuka vain. Lavalle ne eivät päästä ihan ketä vain."','"The festival bus to Astra leaves from here in summer," she continues. "Anyone can go and look. They do not let just anyone on stage."')}
const kpAstraPuute=()=>openDlg({title:'🌲 '+LL('Miten Astran lavoille pääsee?','How Do You Get on Stage at Astra?'),text:'<b>'+LL('Suomisaundi-lava','Suomisaundi stage')+'</b><br>'+kpAstraEhdot('ss')+'<br><br><b>'+LL('Pyörre-lava, festivaalin päälava','Whirl stage, the festival\'s main stage')+'</b><br>'+kpAstraEhdot('py'),opts:[{t:LL('← Takaisin','← Back'),fn:()=>woK51Station()},CLOSE]});
function kpAstraTark(){try{if(!S||kpGold())return;const k=kpS();if(k.aw)return;
 if(!kpAuki()&&!k.ak&&!kpAstraSoi()&&kpAstraTeht('ss').every(q=>q.ok))k.aw=1;
 else if(!k.ap&&!(k.ag&&k.ag.py)&&kpAstraTeht('py').every(q=>q.ok))k.aw=2}catch(e){}}
on('week',kpAstraTark);on('load',kpAstraTark);
on('frame',()=>{if(!S||!S.kp||!S.kp.aw||dlg||P||String(screen)!=='world'||(typeof meView!=='undefined'&&meView)||(typeof woMg!=='undefined'&&woMg)||(S.tk&&S.tk.trip)||(S.ia&&S.ia.trip))return;kpAstraKirje()});
function kpAstraKirje(){const k=kpS(),su=caSeason()===1,py=(k.aw|0)===2;k.aw=0;if(py)k.ap=S.week||1;else k.ak=S.week||1;save();
 log('good',py?LL('🌀 Astra kutsuu sinut päälavalle! Pyörre-lava odottaa.','🌀 Astra invites you to the main stage! The Whirl stage is waiting.'):LL('🌲 Astra kutsuu bändin soittamaan Suomisaundi-lavalle!','🌲 Astra invites the band to play the Suomisaundi stage!'));
 openDlg({title:py?LL('🌀 Kirje, joka hohtaa pimeässä','🌀 A Letter That Glows in the Dark'):LL('🌲 Kirje, josta varisee neulasia','🌲 A Letter Shedding Pine Needles'),
  text:(py?LL('Pertti ojentaa kuoren kahdella kädellä. "Tämä hohti koko matkan. En tarvinnut lamppua."<br><br><i>"Hei taas! Suomisaundi-lavan edusta on yhä tampattu teidän jäljiltänne. Meille on tullut Turkista kortti, Goalta kasetti, Himalajalta pelkkä kaiku ja Israelista kuva, jossa kaikki hymyilevät. Nyt on päälavan vuoro. Pyörre-lavalla on sinun mentävä aukko. – Astra"</i><br><br>','Pertti hands over the envelope with both hands. "This glowed the whole way. I did not need a lamp."<br><br><i>"Hi again! The ground in front of the Suomisaundi stage is still trampled flat after you. We have received a postcard from Turkey, a cassette from Goa, just an echo from the Himalayas and a photo from Israel where everyone is smiling. Now it is time for the main stage. There is a gap on the Whirl stage exactly your size. – Astra"</i><br><br>')
   :LL('Pertti nojaa postipyörään ja pitelee kirjekuorta kuin vastasyntynyttä. "Tässä ei ole postimerkkiä. Tässä on käpy. Minä toin sen silti."<br><br><i>"Hei! Sinusta on puhuttu täällä jo jonkin aikaa. Joku kuuli sinut olohuoneessa, joku metsässä ja joku klubin narikkaan asti. Ulkomailta tuli kortti, jossa oli pelkkiä huutomerkkejä. Suomisaundi-lavalla on teidän mentävä aukko, joten ota Archie mukaan. – Astra"</i><br><br>','Pertti leans on the mail bike and holds an envelope like a newborn. "There is no stamp on this. There is a pine cone. I brought it anyway."<br><br><i>"Hi! We have been hearing about you for a while. Someone heard you in a living room, someone in the forest and someone all the way from a club cloakroom. A postcard came from abroad with nothing but exclamation marks on it. There is a gap on the Suomisaundi stage the size of your band, so bring Archie. – Astra"</i><br><br>'))+
  (su?LL('Festaribussi lähtee Käkiahon asemalta.','The festival bus leaves from Käkiaho station.'):LL('Festaribussi lähtee Käkiahon asemalta kesällä, viikosta '+kpNextSummer()+' alkaen.','The festival bus leaves Käkiaho station in summer, from week '+kpNextSummer()+' on.')),opts:[{t:LL('Laita kirje talteen','Keep the letter')}]})}
jReg(()=>{const a=[];try{if(!S||kpAuki())return a;const k=kpS(),b=kpBand(),su=kpAstraOpen(),wk=su?'':LL(' Seuraava kesä alkaa viikolla '+kpNextSummer()+'.',' Next summer starts in week '+kpNextSummer()+'.'),
  ss=kpAstraAuki('ss'),soi=kpAstraSoi(),loc=su?'k51_asema':'',bus=LL(' Festaribussi lähtee Käkiahon asemalta.',' The festival bus leaves from Käkiaho station.')+wk,
  puu=(id,j,e,t,d)=>{const T=kpAstraTeht(id),n=T.filter(q=>q.ok).length;if(n)a.push({id:j,g:'maailma',e,t,d:d+T.filter(q=>!q.ok).map(q=>q.n).join(' · ')+'.',s:'rumor',p:2,n:[n,T.length]})};
 if(!k.n.astra&&(ss||(S.cnt.gigs|0)>0))a.push({id:'k92_astra',g:'maailma',e:'🌲',t:LL('Bussi Astraan','The Bus to Astra'),d:kpGold()?LL('Kultainen kuitti kelpaa festaribussiin ympäri vuoden. Bussi lähtee Käkiahon asemalta.','The golden receipt is valid on the festival bus all year round. The bus leaves from Käkiaho station.'):(ss?LL('Kutsu Suomisaundi-lavalle on taskussa.','The invitation to the Suomisaundi stage is in your pocket.'):LL('Astrafestivaalia pääsee katsomaan kuka vain.','Anyone can go and see the Astra festival.'))+bus,s:'open',p:ss?(su?8:4):su?5:2,loc});
 if(!ss)puu('ss','k92_kutsu','🌲',LL('Astran lava','The Stage at Astra'),LL('Suomisaundi-lava kutsuu, kun olet kokenut tarpeeksi. Vielä puuttuu: ','The Suomisaundi stage invites you when you have seen enough. Still missing: '));
 else if(!soi){if(b&&k.n.astra)a.push({id:'k92_ss',g:'maailma',e:'🎸',t:LL('Bändi Astran lavalle','The Band on the Astra Stage'),d:arN()<AR_NB?LL('Tehkää Archien kanssa '+AR_NB+' yhteistä biisiä, niin Suomisaundi-lava on teidän.','Make '+AR_NB+' tracks with Archie and the Suomisaundi stage is yours.'):LL('Soita Archien kanssa Astran Suomisaundi-lavalla.','Play the Suomisaundi stage at Astra with Archie.')+bus,s:'open',p:su?8:4,loc:arN()<AR_NB?'home':loc})}
 else if(!kpAstraAuki('py'))puu('py','k116_puu','🌀',LL('Astran päälava','Astra\'s Main Stage'),LL('Suomisaundi-lava on soitettu. Pyörre-lava kutsuu, kun kaikki reissut on tehty. Vielä puuttuu: ','You have played the Suomisaundi stage. The Whirl stage invites you when you have made every trip. Still missing: '));
 else if(!(k.ag&&k.ag.py))a.push({id:'k116_py',g:'maailma',e:'🌀',t:LL('Astran päälavalle','To Astra\'s Main Stage'),d:LL('Soita Astran Pyörre-lavalla, festivaalin päälavalla.','Play the Whirl stage, the main stage at Astra.')+bus,s:'open',p:su?8:4,loc})}catch(e){}return a});
function kpAstraBus(){const p=25;openDlg({title:'🚌 '+LL('Festaribussin pysäkki','Festival bus stop'),text:LL('Pysäkin katoksessa nukkuu kaksi festarikävijää ja yksi koira, joka näyttää siltä kuin olisi ollut täällä kaikki kolme päivää.','Two festival-goers and a dog sleep under the shelter. The dog looks like it has been here all three days.'),
 opts:[...(!kpAuki()?[]:[{t:'🚌 '+LL('Bussi Helsinkiin','Bus to Helsinki'),...dlgCost(p),dis:S.money<p,fn:()=>{if(!kpPay(p))return;log('',LL('🚌 Festaribussi toi sinut takaisin Helsinkiin. Korvissa soi vielä basso.','🚌 The festival bus brought you back to Helsinki. The bass is still ringing in your ears.'));kpGo('stadi','rautatieasema')}}]),
  {t:'🚌 '+LL('Bussi Käkiahoon','Bus to Käkiaho'),...dlgCost(p),dis:S.money<p,fn:()=>{if(kpPay(p))kpHome(1)}},CLOSE]})}
// Lavakeikat kerran vuodessa: Suomisaundi-lava (bändi) ja Pyörre-lava (soolo). Ehdot: KP_AREQ
const KP_AGIG={ss:{n:LL('Astra: Suomisaundi-lava','Astra: Suomisaundi stage'),pay:520,gain:460,hype:40,lvl:3},py:{n:LL('Astra: Pyörre-lava','Astra: Whirl stage'),pay:650,gain:520,hype:30,lvl:3}};
function kpAstraGig(id,title,text){const c=KP_AGIG[id],k=kpS(),ag=k.ag&&typeof k.ag==='object'?k.ag:(k.ag={}),b=kpBand(),y=kpYear(),done=ag[id]===y,low=S.energy<25;
 const band=id==='ss',T=kpAstraAuki(id)?null:kpAstraTeht(id),need=T?LL('Ei vielä · koettu '+T.filter(q=>q.ok).length+'/'+T.length,'Not yet · done '+T.filter(q=>q.ok).length+'/'+T.length):!band?'':!b?LL('Tarvitset bändin','You need a band'):
  kpQ()<10&&arN()<AR_NB?LL('Tehkää ensin '+AR_NB+' biisiä Archien kanssa','First make '+AR_NB+' tracks with Archie'):'';
 if(T)text+='<br><br><b>'+LL('Lavalle pääsee soittamaan, kun tämä on koettu:','You can play this stage once you have done this:')+'</b><br>'+kpAstraEhdot(id);
 const why=need||(done?LL('Soitit täällä jo tänä kesänä','You already played here this summer'):low?LL('Tarvitset 25 energiaa','You need 25 energy'):'');
 openDlg({title,text,opts:[{t:(band?'🎸 ':'🎧 ')+LL('Soita: ','Play: ')+(band&&b?b.n/*nimi*/+' · ':'')+c.n,sub:why||LL('~'+c.pay+' € · ~'+c.gain+' fania · iso lava · viikko kuluu','~€'+c.pay+' · ~'+c.gain+' fans · big stage · the week passes'),dis:!!why,
  fn:()=>{if(why)return;ag[id]=y;dlg=null;try{renderDlg()}catch(x){}caGo('gig',{n:band&&b?b.n+' @ Astra':c.n,venue:'festival',pay:c.pay,gain:c.gain,hype:c.hype,loc:LL('Astrafestivaali','Astra festival'),kp:'astra',stage:id},c.lvl)}},CLOSE]})}
on('partyEnd',i=>{try{const g=i&&i.gig;if(!g||!S||i.kind!=='set'||g.kp!=='astra')return;
 const ag=kpS().ag,ens=!kpAuki()&&kpQ()<10&&!!ag&&!ag.v; // K92: ensimmäinen Astra-keikka ilman Stadin tarinaa, S.kp.ag.v=1
 if(g.stage==='ss'&&(kpQ()===10||ens)){if(ens)ag.v=1;else kpQs(11);const b=kpBand();if(b)b.g=(b.g|0)+1;try{caRep(3)}catch(e){}log('good',LL('🌲 Suomisaundi-lava räjähti! Koko metsä tanssi, ja Archie itki onnesta lippiksensä alla. Tästä keikasta puhutaan vielä vuosia.','🌲 The Suomisaundi stage exploded! The whole forest danced, and Archie cried with joy under his cap. People will talk about this gig for years.'))}}catch(e){}});
// Piristä ja Korista: viisi festarivaatetta (20 € kpl, +4 inspiraatiota, kerätään S.kp.vt)
const KP_VAATE=[['haalari',LL('Avaruushaalarit','Space overalls')],['kimono',LL('Psykekimono','Psychedelic kimono')],['sienihattu',LL('Sienihattu','Mushroom hat')],['turkki',LL('Tekoturkistakki','Faux fur coat')],['viitta',LL('UV-viitta','UV cape')]];
function kpPirista(){const k=kpS(),vt=Array.isArray(k.vt)?k.vt:(k.vt=[]),p=20;
 openDlg({title:'🦄 Piristä ja Korista'/*nimi*/,text:LL('Kojussa roikkuu kymmeniä hengareita: kimonoita, viittoja ja hattuja, jotka näyttävät sieniltä. Logossa on kori ja yksisarvinen. Pitkä punatukkainen pitäjä katsoo sinua silmälasiensa yli: "Sinulle sopisi jokin, joka hehkuu."','Dozens of hangers sway in the stall: kimonos, capes and hats that look like mushrooms. The logo has a basket and a unicorn. The tall red-haired keeper looks at you over her glasses: "Something that glows would suit you."')
  +(vt.length?'<br><br><small>'+LL('Vaatekaapissasi: ','In your wardrobe: ')+KP_VAATE.filter(v=>vt.includes(v[0])).map(v=>v[1]).join(', ')+'</small>':''),
  opts:[...KP_VAATE.map(([id,n])=>{const own=vt.includes(id);return{t:(own?'✓ ':'👘 ')+n,sub:own?LL('Sinulla on jo tämä','You already have this'):LL('+4 inspiraatiota','+4 inspiration'),...(own?{}:dlgCost(p)),dis:own||S.money<p,
   fn:()=>{if(own||!kpPay(p))return;vt.push(id);S.insp=cl(S.insp+4);log('good',LL('👘 Ostit Piristä ja Korista -kojusta: '+n+'. +4 inspiraatiota.','👘 You bought from Piristä ja Korista: '+n+'. +4 inspiration.'));
    if(vt.length===KP_VAATE.length){try{caRep(1)}catch(e){}log('good',LL('🦄 Koko Piristä ja Korista -mallisto on nyt sinun. Pitäjä kutsuu sinua kojun virallikseksi mallinukeksi.','🦄 The whole Piristä ja Korista collection is now yours. The keeper calls you the stall\'s official mannequin.'))}save();kpPirista()}}}),CLOSE]})}
KP_CH.tino=()=>kpWeekly('tino','🧖 Tino Hartikainen',LL('Suuren vihreän teltan suu aukeaa, ja höyryn seasta tulee ensin parta, sitten viikset ja viimeisenä haalistunut smiley-paita. "Kengät pois, puhelin kenkään", sanoo Tino. Sisällä on pimeää ja hiljaista, kunnes vesi osuu kiville. "Kuulitko?" – "Sihahduksen." – "En minä sitä. Sen jälkeen."','The mouth of the big green tent opens, and out of the steam comes first a beard, then a moustache and finally a faded smiley shirt. "Shoes off, phone in the shoe," says Tino. Inside it is dark and quiet until the water hits the stones. "Did you hear it?" – "The hiss." – "Not that. After it."'),LL('Löylyt Tinon telttasaunassa','Steam in Tino\'s tent sauna'),'energy',14);
KP_CH.retu=()=>kpWeekly('retu','🔥 Retu-Pekko "Selvä-R" Touhula'/*nimi*/,LL('Retu-Pekko istuu nuotiolla oranssit pyöreät lasit päässä ja kertoo, miten ensimmäisissä metsäbileissä aggregaatti oli lainattu mansikkatilalta ja valoina oli kolme taskulamppua ja kuu. "Ja silti se oli kaikkien aikojen paras ilta. Joka kerta on."','Retu-Pekko sits by the campfire with his round orange glasses on and tells how at the first forest parties the generator was borrowed from a strawberry farm and the lights were three torches and the moon. "And still it was the best night ever. Every time is."'),LL('Kuuntele Retu-Pekon tarinoita','Listen to Retu-Pekko\'s stories'),'insp',6);
KP_CH.pirista=()=>kpPirista();
function kpArchieAstra(){const q=kpQ(),b=kpBand(),T='🧢 Archie Jacobson';
 if(q===10||q<10&&kpAstraBand())return kpAstraGig('ss',T,LL('Archie kävelee artistitoimiston edessä edestakaisin ja puhuu itsekseen japania. "Suomisaundi-lava! Siinä on enemmän kaiuttimia kuin mun ensimmäisessä palvelinsalissa koneita. ','Archie walks back and forth in front of the artist office talking Japanese to himself. "The Suomisaundi stage! It has more speakers than my first server room had machines. ')+(kpAstraAuki('ss')?LL('Mennäänkö?"','Shall we go?"'):LL('Vielä ei ole meidän vuoro, mutta katsotaan jo valmiiksi, mihin piuhat menevät."','It is not our turn yet, but let us check where the cables go."')));
 return kpFlavor(T,LL('Archie istuu artistitoimiston portailla ja syö mustikoita lippiksestään. "'+(b?b.n:'Bändi')+' Astrassa. Kuka olisi uskonut, kun dekotettiin Pasilan toimistoa? No, Marjaana uskoi."','Archie sits on the steps of the artist office eating blueberries out of his cap. "'+(b?b.n:'The band')+' at Astra. Who would have believed it when we were decorating the Pasila office? Well, Marjaana did."'))}
function kpSirkeAstra(){return kpFlavor('🌾 Siret',LL('Siret on punonut hiuksiinsa kukkia ja tanssii chill-lavan suuntaan. "Tere! Tämä on kuin Kalamajan pihajuhlat, mutta metsässä ja kymmenentuhatta kertaa isommat."','Siret has braided flowers into her hair and dances towards the chill stage. "Tere! This is like a Kalamaja yard party, but in the forest and ten thousand times bigger."'))}
// Festarin paikat
KP_ACT.astraportti=()=>kpFlavor('🌲 '+LL('Astran portti','Astra gate'),LL('Puinen portti, jonka yllä hehkuu ASTRA. Lyhdyt keinuvat tuulessa, ja portin pielessä joku jakaa halauksia ilmaiseksi. Jono etenee tanssiaskelin.','A wooden gate with ASTRA glowing above it. Lanterns sway in the wind, and by the gatepost someone hands out free hugs. The queue moves forward in dance steps.'));
KP_ACT.astrabussi=()=>kpAstraBus();
KP_ACT.astrass=()=>kpAstraGig('ss','🌲 '+LL('Suomisaundi-lava','Suomisaundi stage'),LL('Massiivinen lava stackeineen, subbaririvi kuin kallioseinä ja UV-sienet, jotka hehkuvat pimeässä. Lavan vieressä savuaa puukiuas. Tämä on suomisaundin koti.','A massive stage with stacks, a row of subs like a cliff face and UV mushrooms glowing in the dark. A wood-fired stove smokes beside the stage. This is the home of suomisaundi.'));
KP_ACT.astrapy=()=>kpAstraGig('py','🌀 '+LL('Pyörre-lava','Whirl stage')/*nimi*/,LL('Festivaalin valtava päälava: mandaloita, lasereita ja täyskorkeat stackit. Kun basso potkaisee, männynneulaset putoavat tahdissa.','The festival\'s huge main stage: mandalas, lasers and full-height stacks. When the bass kicks, pine needles fall in time.'));
KP_ACT.astrachill=()=>kpWeekly('astrachill','🌙 '+LL('Chill-lava','Chill stage'),LL('Matot, tyynyt ja lyhdyt. Lavalla soi ambientia, jonka tahdissa järven aallot liplattavat. Joku nukkuu riippumatossa ja hymyilee unissaan.','Rugs, cushions and lanterns. Ambient plays on stage, and the lake ripples in time. Someone sleeps in a hammock, smiling in their sleep.'),LL('Lepää tyynyillä','Rest on the cushions'),'energy',10);
KP_ACT.astrasirkus=()=>kpFlavor('🎪 '+LL('Sirkuslava','Circus stage'),LL('Raidallisen katon alla roikkuu trapetsirenkaita. Akrobaatti tekee voltin juuri, kun breikki alkaa, ja laskeutuu dropin kohdalla. Yleisö taputtaa sekä akrobaatille että DJ:lle.','Trapeze rings hang under the striped roof. An acrobat flips just as the breakdown starts and lands on the drop. The crowd applauds both the acrobat and the DJ.'));
KP_ACT.astrabackstage=()=>kpAstraBand()?kpArchieAstra():kpFlavor('🎫 '+LL('Artistitoimisto','Artist office'),LL('Ovessa lukee: "Vain esiintyjille". Sisältä kuuluu, kun joku etsii kadonnutta USB-tikkua jo kolmatta tuntia.','The door says: "Performers only". From inside you hear someone who has been looking for a lost USB stick for three hours.'));
KP_ACT.astrabaari=()=>kpWeekly('astrabaari','🍹 '+LL('Festaribaari','Festival bar'),LL('Tiskillä myydään kuusenkerkkälimonadia ja kahvia, joka on keitetty nuotiolla. Baarimikolla on otsassa UV-maalilla piirretty kolmas silmä.','The bar sells spruce tip lemonade and coffee brewed over a campfire. The bartender has a third eye painted on his forehead in UV paint.'),LL('Kuusenkerkkälimonadi (6 €)','Spruce tip lemonade (€6)'),'energy',6,6);
KP_ACT.astraruoka=()=>kpWeekly('astraruoka','🍜 '+LL('Ruokateltta','Food tent'),LL('Teltassa höyryää sienikeitto, nuudelit ja lättyjä mustikkahillolla. Jonossa joku selittää, että lätyt on festarin tärkein lava.','Mushroom soup, noodles and pancakes with blueberry jam steam in the tent. Someone in the queue explains that pancakes are the festival\'s most important stage.'),LL('Sienikeitto ja lätyt (8 €)','Mushroom soup and pancakes (€8)'),'energy',10,8);
KP_ACT.pirista=()=>kpPirista();
KP_ACT.astrabasaari=()=>kpFlavor('🛍️ '+LL('Basaari','Bazaar'),LL('Kojuissa on käsin tehtyjä koruja, fraktaalimaalauksia ja puusta veistettyjä sieniä. Myyjä lupaa, että jokainen sieni on uniikki. Ne näyttävät kaikki samalta, ja juuri siksi ne ovat kauniita.','The stalls hold handmade jewellery, fractal paintings and mushrooms carved from wood. The seller promises every mushroom is unique. They all look the same, and that is exactly why they are beautiful.'));
KP_ACT.astrasauna=()=>KP_CH.tino();
KP_ACT.astraensiapu=()=>kpFlavor('⛑️ '+LL('Ensiapu','First aid'),LL('Ensiapuhoitaja jakaa laastareita, vettä ja aurinkorasvaa. "Juokaa vettä ja nukkukaa välillä", hän sanoo jokaiselle. Kukaan ei usko, mutta kaikki kiittävät.','The first aid nurse hands out plasters, water and sunscreen. "Drink water and sleep sometimes," she tells everyone. Nobody believes her, but everyone says thanks.'));
KP_ACT.astralippu=()=>kpFlavor('🎟️ '+LL('Lipunmyynti','Ticket booth'),LL('Lipunmyyjä kiinnittää ranteeseesi kangasrannekkeen. Siinä on pieni puu ja teksti ASTRA. "Älä leikkaa sitä pois. Ei kukaan leikkaa. Ne pysyy ranteessa vuosia."','The ticket seller fastens a fabric wristband on your wrist. It has a small tree and the text ASTRA. "Don\'t cut it off. Nobody does. They stay on for years."'));
KP_ACT.astrainfo=()=>kpFlavor('📋 '+LL('Infotaulu','Info board'),LL('Aikataulussa on kolme lavaa ja kymmeniä artisteja. ','The schedule has three stages and dozens of artists. ')+(kpBand()&&kpAstraAuki('ss')?LL('Suomisaundi-lavan kohdalla lukee isolla: <b>','Under the Suomisaundi stage it says in big letters: <b>')+esc(kpBand().n)+'</b>.':LL('Joku on kirjoittanut tussilla tyhjään kohtaan: "Sinun nimesi tähän?"','Someone has written in marker in an empty slot: "Your name here?"')));
KP_ACT.astranuotio=()=>KP_CH.retu();
KP_ACT.astrabaja=()=>kpFlavor('🚻 '+LL('Bajamajat','Portable toilets'),LL('Jonossa on kymmenen ihmistä, ja kaikki tanssivat. Osa musiikin takia.','There are ten people in the queue and all of them are dancing. Some because of the music.'));
KP_ACT.astravesi=()=>kpWeekly('astravesi','💧 '+LL('Vesipiste','Water point'),LL('Kylmää lähdevettä hanasta. Joku täyttää kahdeksaa pulloa koko leirin puolesta.','Cold spring water from the tap. Someone is filling eight bottles for the whole camp.'),LL('Täytä pullo ja huilaa','Fill a bottle and rest'),'energy',4);
// ---------- K61: lottokoneen kultainen kuitti avaa kaikki paikat ja tarinat suoraan ----------
function kpGold(){try{return !!(S&&S.lotto&&(S.lotto.cheat|0)>0)}catch(e){return false}}
const KP_GOLD_R=['stadi','itis','kontula','espoo','porvoo','tampere','oulu','tallinna','astra'];
const kpGoldOpt=()=>({t:'💎 '+LL('Kultainen kuitti: pikamatkat','The golden receipt: quick travel'),sub:kpAuki()?LL('Kaikki paikat ja tarinat suoraan','All places and stories directly'):LL('Matkat ja tarinat suoraan','Trips and stories directly'),fn:()=>kpGoldMenu()});
const kpName=id=>KP_R[id]?KP_R[id].n:KP_R.stadi.st.find(s=>s.id===KP_ALIAS[id]).n;
function kpGoldGo(id,st){if(!kpGold()||!kpAuki()&&id!=='astra')return false;if(SI)sisaExit();log('',LL('💎 Kultainen kuitti vie sinut suoraan perille.','💎 The golden receipt takes you straight there.'));return kpGo(id,st)}
function kpGoldTrip(fn){if(!kpGold())return;try{if(S.ia&&S.ia.trip||S.tk&&S.tk.trip)return openDlg({title:'💎',text:LL('Olet jo reissussa. Palaa ensin kotiin.','You are already on a trip. Go home first.'),opts:[CLOSE]})}catch(e){}
 if(KP){KP=null;try{setScreen('world')}catch(e){}}else if(SI)sisaExit();fn()}
function kpGoldOvi(id){const p=PLACES.find(q=>q.id===id);if(p){wp.x=p.x;wp.y=woDoor(p)+8;wp.tx=null;wp.path=null;wp.auto=null}} // kylässä oikean talon ovelle
// K96: Israelin tarina kuuluu Jörölle, joten kuitti vie ensin hänen tilalleen. Sen jälkeen lento Nimrodin keikalle (js/ulkomaat.js ulJrStory).
function kpGoldIl(){if(typeof jrMet==='function'&&!jrMet())return kpGoldTrip(()=>{kpGoldOvi('joro');placeMenu('joro')});if(!S.tracks.length)return;
 kpGoldTrip(()=>{const u=ul(),g=ulGig('il_desert');let o=u.offers.find(x=>x&&/^il_/.test(x.id));if(!o){o={k:(S.uid=(S.uid||1)+1),id:g.id,n:rnd(g.nm),loc:g.loc,pay:g.pay,gain:g.gain,fl:0,w:S.week,exp:S.week+5};u.offers.push(o)}o.fl=0;ulFly(o)})}
function kpGoldAr(){if(!kpBand())kpGoldTrip(()=>{kpGoldOvi('home');arMet()?arInvite():arMeet()})}
function kpGoldMenu(){if(!kpGold())return;const au=kpAuki(),nb=!S.tracks.length,bs=LL('tarvitset ainakin yhden biisin','you need at least one track'),ci=/** @type {any[]} */(KP_GOLD_R.filter(id=>(KP_R[id]||KP_ALIAS[id])&&(id==='astra'||kpAuki())).map(id=>({t:'🏙️ '+kpName(id),sub:id==='astra'?LL('Festivaali on auki koko vuoden','The festival is open all year'):id==='tallinna'?LL('Ilman lauttaa','No ferry needed'):'',fn:()=>kpGoldGo(id)}))),o=au?ci:[];
 if(!kpBand())o.push({t:'🧢 '+LL('Bändi Archien kanssa','A band with Archie'),sub:arMet()?LL('Archie tulee kylään','Archie comes to the village'):LL('Metsäbileiden jälkeen joku lippispäinen tulee juttelemaan','After a forest party someone in a cap comes to talk'),fn:()=>kpGoldAr()});
 if(au)o.push({t:'🏠 Käkiaho'/*nimi*/,sub:LL('Kotikylään','To your home village'),fn:()=>{dlg=null;renderDlg();kpHome()}});
 if(au)o.push({t:'🏘️ '+LL('Kallion kommuuni','Kallio commune'),fn:()=>caStadi('matka')});
 if(typeof iaStart==='function'&&IA_FLY)['goa','mt'].forEach(k=>o.push({t:(k==='goa'?'🌴 Goa':'🏔️ '+LL('Himalaja','Himalayas')),sub:LL('Intia ilman vuodenaikarajaa, lento kuitilla','India regardless of season, flight on the receipt'),fn:()=>{kpGoldTrip(()=>{S.ia=S.ia||{};S.ia.visits=S.ia.visits||{};S.money+=IA_FLY[k];iaStart(k)})}}));
 if(typeof tkStart==='function')o.push({t:'🏔️ '+LL('Turkin tähtivuoret','Turkey\'s Star Mountains'),sub:nb?bs:LL('Kolmio-kollektiivin keikka ilman kutsua ja vuodenaikaa','Kolmio-kollektiivi gig without an invite or the season'),dis:nb,fn:()=>{if(S.tracks.length)kpGoldTrip(()=>{S.money+=TK_FLY;tkStart()})}});
 {const jm=jrMet(),d=(S.ul.jri&&S.ul.jri.st|0)>=5;o.push(jm?{t:d?'🐫 '+LL('Israel: Nimrodin aavikkobileet','Israel: Nimrod\'s desert party'):'🍷 '+LL('Israelin reissu Jörön kanssa','The Israel trip with Jörö'),sub:nb?bs:LL('Lento kuitilla, matka vie kaksi viikkoa','Flight on the receipt, the trip takes two weeks'),dis:nb,fn:()=>kpGoldIl()}:
  {t:'🍷 '+LL('Jörön tila','Jörö\'s Homestead'),sub:LL('Tutustu Jöröön, niin Israelin reissu aukeaa','Get to know Jörö and the Israel trip opens'),fn:()=>kpGoldIl()})}
 if(!au)o.push(...ci);
 if(au)o.push({t:'📖 '+LL('Tarinat: Pasilasta Astraan','Stories: from Pasila to Astra'),sub:LL('Hyppää mihin tahansa lukuun','Jump to any chapter'),fn:()=>{kpGoldStory()}});
 o.push(CLOSE);
 openDlg({title:'💎 '+LL('Kultainen kuitti','The golden receipt'),text:au?LL('Lottokoneen kultainen kuitti kelpaa kaikkialle: junaan, lauttaan, lentokoneeseen ja festarin portille. Valitse, minne mennään.','The lotto machine\'s golden receipt is valid everywhere: on the train, the ferry, the plane and at the festival gate. Choose where to go.'):LL('Lottokoneen kultainen kuitti kelpaa lentokoneeseen, festaribussiin ja festarin portille. Junaan se ei auta, sillä rata on poikki. Valitse, minne mennään.','The lotto machine\'s golden receipt is valid on the plane, on the festival bus and at the festival gate. It is no help with the train, because the line is cut off. Choose where to go.'),opts:o})}
function kpGoldStory(){if(!kpGold()||!kpAuki())return;const q=kpQ(),o=[];
 for(let i=1;i<=10;i++)o.push({t:(i===q?'▶ ':'')+i+'. '+kpGoalTxt(i),fn:()=>kpGoldQ(i)});
 o.push({t:LL('← Takaisin','← Back'),fn:()=>kpGoldMenu()});
 openDlg({title:'📖 '+LL('Tarinan luvut','Story chapters'),text:LL('Kuitti siirtää tarinan valitsemasi luvun alkuun. Bändi perustetaan tarvittaessa automaattisesti.','The receipt moves the story to the start of the chapter you choose. The band is formed automatically if needed.'),opts:o})}
function kpGoldQ(i){if(!kpGold()||!kpAuki())return;const k=kpS();k.q=i;if(i>=7&&!kpBand())k.band={n:'Datsun & Metsä'/*nimi*/,w:S.week,g:0};try{save()}catch(e){}
 const st=i>=8&&i<=9?'tallinna':i>=10?'astra':'stadi';kpGoldGo(st,st==='stadi'?(i===1||i===3?null:'pasila'):null)}
// ---------- K62: kaupunkien syvennys – hahmot oikeaan kokoon, autot, katukalusteet, suojatiet, talojen vaihtelu, yövalot ja tarkempi vallattu toimisto ----------
// Kaikki piirretään koodilla tai olemassa olevista kuvista. Omat siemenet (seed+404/505), joten korttelien asettelu ei muutu. Ei tallennettavaa tilaa.
const KP_CHS=.5,KP_WL=[];let KP_NK=0,KP_NC=null; // KP_CHS hahmokuvien mittakaava (pelaaja ~50 px), KP_WL tämän ruudun valopisteet
const KP_CARC=['#c8323a','#2f5fb4','#e8e4da','#2a2a30','#7a8a94','#3f8a4a','#d8a13a','#6a3a8a','#9a4a2a'];
function kpCarsMk(r,V){const rr=seeded((r.seed||7)+404);
 for(const q of r.roads||[]){if(q[0]<40||q.length<5)continue;let L=0;for(let i=1;i+3<q.length;i+=2)L+=Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1]);
  const n=Math.max(1,Math.min(6,Math.round(L/600)));
  for(let k=0;k<n;k++){const u=rr(),kind=u<.14?'taxi':u<.3?'van':'car',c=kind==='taxi'?'#e8c020':kind==='van'&&rr()<.6?'#e6e2d8':KP_CARC[Math.floor(rr()*KP_CARC.length)];
   V.push({R:{r:q.slice(1),L,w:q[0]*.9,car:kind,c,sp:60+rr()*55,im:'',n:1},d:L*rr(),dir:rr()<.5?-1:1,x:q[1],y:q[2],fl:0,stop:0,ux:1,uy:0})}}}
function kpShade(c,k){const n=parseInt(String(c).slice(1),16)||0,f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'}
// Isometrinen särmiö: P tason pisteet keskipisteen suhteen, z0..z1 korkeus ruudulla. Vain katsojaan päin olevat sivut piirretään.
function kpPrism(g,X,Y,P,z0,z1,col,top){const S=(a,b,z)=>[X+woIsoX(a,b),Y+woIsoY(a,b)-z],n=P.length;let ar=0;for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n];ar+=A[0]*B[1]-B[0]*A[1]}const sg=ar>0?1:-1;
 for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],nx=(B[1]-A[1])*sg,ny=-(B[0]-A[0])*sg;if(nx+ny<=0)continue;
  const a=S(A[0],A[1],z0),b=S(B[0],B[1],z0),c=S(B[0],B[1],z1),d=S(A[0],A[1],z1);g.fillStyle=kpShade(col,nx>ny?.72:.88);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill()}
 g.fillStyle=top||col;g.beginPath();P.forEach((p,i)=>{const q=S(p[0],p[1],z1);if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1])});g.closePath();g.fill()}
function kpCarDraw(g,v,X,Y){const R=v.R,ux=v.ux||1,uy=v.uy||0,nx=-uy,ny=ux,van=R.car==='van',hl=van?19:16,hw=8;
 const pt=(f,s)=>[f*ux+s*nx,f*uy+s*ny],box=(f0,f1,s0,s1)=>[pt(f0,s0),pt(f1,s0),pt(f1,s1),pt(f0,s1)],sp=p=>[X+woIsoX(p[0],p[1]),Y+woIsoY(p[0],p[1])];
 g.fillStyle='rgba(10,10,20,.28)';g.beginPath();box(-hl-2,hl+2,-hw-2,hw+2).forEach((p,i)=>{const q=sp(p);if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1])});g.closePath();g.fill();
 g.fillStyle='#16141a';for(const [f,s] of [[-hl+5,-hw],[hl-5,-hw],[-hl+5,hw],[hl-5,hw]]){const q=sp(pt(f,s));g.beginPath();g.ellipse(q[0],q[1]-2,3,2.2,0,0,7);g.fill()}
 if(van){kpPrism(g,X,Y,box(-hl,hl,-hw,hw),3,20,R.c,kpShade(R.c,1.06));kpPrism(g,X,Y,box(hl-5,hl+.5,-hw+1.5,hw-1.5),11,18,'#2c3a4a')} // ohjaamon ikkuna
 else{kpPrism(g,X,Y,box(-hl,hl,-hw,hw),3,10,R.c,kpShade(R.c,1.08));kpPrism(g,X,Y,box(-hl+5,hl-6,-hw+1.5,hw-1.5),10,16,'#2c3a4a',kpShade(R.c,1.02));
  if(R.car==='taxi')kpPrism(g,X,Y,box(-2,2,-3,3),16,19,'#f4f0e0')}
 const lit=(f,col)=>{g.fillStyle=col;for(const s of [-hw+2,hw-2]){const q=sp(pt(f,s));g.fillRect(Math.round(q[0]-1),Math.round(q[1]-7),2,2)}};
 if(KP_NK>.25){lit(hl,'#fff6c8');const q=sp(pt(hl+34,0));KP_WL.push({x:q[0],y:q[1],r:34,a:.75,c:'rgba(255,240,190,.16)'})}
 lit(-hl,'#c8202a')}
// Katukalusteet jalkakäytäville, suojatiet risteyksiin, täytetalojen peilaus ja sävy
const KP_DECO=['stadi_roskis_tolppa','kallio_penkki_istutus','sisapiha_pyorateline','sisapiha_roskakatos','kallio_puistolyhty','stadi_roskis_tolppa','katu_mainospilari','katu_pyorarivi'];
function kpSegX(a,b,c,d,e,f,g2,h){const r1=c-a,s1=d-b,r2=g2-e,s2=h-f,den=r1*s2-s1*r2;if(Math.abs(den)<1e-6)return null;const t=((e-a)*s2-(f-b)*r2)/den,u=((e-a)*s1-(f-b)*r1)/den;return t>=0&&t<=1&&u>=0&&u<=1?[a+r1*t,b+s1*t]:null}
function kpDeco(r){const rr=seeded((r.seed||7)+505),B=r.B,P=r.P,doors=B.map(kpDoor);
 for(const q of r.roads||[]){if(q[0]<40)continue;for(let i=1;i+3<q.length;i+=2){const a=q[i],b=q[i+1],c=q[i+2],d=q[i+3],L=Math.hypot(c-a,d-b);if(L<100)continue;const nx=-(d-b)/L,ny=(c-a)/L;
  for(let s=60+rr()*80;s<L-50;s+=150+rr()*120){const sd=rr()<.5?-1:1,x=a+(c-a)*s/L+nx*sd*(q[0]/2+22),y=b+(d-b)*s/L+ny*sd*(q[0]/2+22),im=KP_DECO[Math.floor(rr()*KP_DECO.length)];
   if(x<20||y<20||x>r.w-20||y>r.h-20||kpRoadD(r,x,y)<14||(r.fix?!hsSpot(r,B,x,y,16):B.some(o=>Math.abs(o.x-x)<kpF(o)+10&&Math.abs(o.y-y)<kpF(o)+10))||P.some(o=>Math.hypot(o.x-x,o.y-y)<40)||doors.some(D=>Math.hypot(D[0]-x,D[1]-y)<56)||r.water.some(p=>kpIn(p,x,y))||r.rails.some(p=>kpIn(p,x,y)))continue;
   P.push({im,x,y,sc:im==='kallio_puistolyhty'?.75:im==='sisapiha_roskakatos'?.5:im==='katu_mainospilari'?.8:.7,lamp:im==='kallio_puistolyhty'?1:0,deco:1})}}}
 const XW=[],R=(r.roads||[]).filter(q=>q[0]>=40);
 for(let m=0;m<R.length;m++)for(let n=m+1;n<R.length;n++){const A=R[m],C=R[n];for(let i=1;i+3<A.length;i+=2)for(let j=1;j+3<C.length;j+=2){const p=kpSegX(A[i],A[i+1],A[i+2],A[i+3],C[j],C[j+1],C[j+2],C[j+3]);
  if(p&&!XW.some(o=>Math.hypot(o.x-p[0],o.y-p[1])<60))XW.push({x:p[0],y:p[1],a:[A[i+2]-A[i],A[i+3]-A[i+1],A[0]],b:[C[j+2]-C[j],C[j+3]-C[j+1],C[0]]})}}
 r.XW=XW;
 for(const o of B)if(o.auto){o.fx=rr()<.5?1:0;o.hu=Math.floor(rr()*5)}}
function kpGround2(g,r,sn){if(!r.XW)return;g.fillStyle=sn?'rgba(250,250,255,.8)':'rgba(236,232,220,.75)';
 for(const o of r.XW)for(const [A,Bq] of [[o.a,o.b],[o.b,o.a]]){const L=Math.hypot(A[0],A[1])||1,ux=A[0]/L,uy=A[1]/L,off=Bq[2]/2+14,ang=Math.atan2(uy,ux);
  for(const sd of [-1,1]){g.save();g.translate(o.x+ux*off*sd,o.y+uy*off*sd);g.rotate(ang);for(let w=-A[2]/2+4;w<A[2]/2-4;w+=9)g.fillRect(-8,w,16,5);g.restore()}}}
const KP_VARC=new Map(),KP_HUE=[0,0,-10,10,18],KP_BRI=[1,.92,1.04,.97,1.02];
function kpVar(im,e){const i=e.hu|0,h=KP_HUE[i]||0,br=KP_BRI[i]||1;if(!h&&br===1)return im;const key=im.src+'|'+i;let c=KP_VARC.get(key);if(c)return c;
 try{c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const q=c.getContext('2d');if(!q||!('filter' in q))return im;q.filter='hue-rotate('+h+'deg) brightness('+br+')';q.drawImage(im,0,0);KP_VARC.set(key,c);return c}catch(err){return im}}
// Ikkunat: kuvan valmiiksi keltaiset ikkunapikselit ryhmitellään; yöllä osa niistä syttyy (valopiste yövalaistukseen)
const KP_WINC=new Map();
function kpWinPts(im){let p=KP_WINC.get(im);if(p)return p;p=[];KP_WINC.set(im,p);
 try{const w=im.naturalWidth,h=im.naturalHeight;if(!(w>0&&h>0))return p;const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,w,h).data,C=4,cells=new Map();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,R=d[i],G=d[i+1],Bb=d[i+2];if(d[i+3]>200&&R>200&&G>150&&Bb<150&&R-Bb>70){const k=((y/C)|0)*1000+((x/C)|0),e=cells.get(k);if(e){e[0]+=x;e[1]+=y;e[2]++}else cells.set(k,[x,y,1])}}
  for(const e of cells.values())if(e[2]>=4)p.push([e[0]/e[2],e[1]/e[2]]);if(p.length>60)p.length=60}catch(err){}return p}
function kpWinLit(e,im,X,Yb,w,h){if(KP_NK<.3||KP_WL.length>260)return;const P=kpWinPts(im);if(!P.length)return;const k=w/im.naturalWidth,seed=Math.floor(e.x*7+e.y*13);
 for(let i=0;i<P.length;i++){if(((seed+i*2654435761)>>>0)%10<4)continue;const u=e.fx?im.naturalWidth-P[i][0]:P[i][0];KP_WL.push({x:X-w/2+u*k,y:Yb-h+P[i][1]*k,r:6,a:.9,c:'rgba(255,205,120,.45)',h:1})}}
// Yövalaistus: tumma kerros, johon lyhdyt, ovet, autojen valot, ikkunat ja pelaajan ympäristö leikkaavat valoalueet; päälle lämmin hehku
function kpNightFx(g,r,c,nk,t){const a=Math.min(.72,nk*.64);let cv=KP_NC;
 if(!cv){try{cv=KP_NC=document.createElement('canvas')}catch(e){cv=null}}
 const q=cv&&cv.getContext&&cv.getContext('2d');if(!q||typeof q.createRadialGradient!=='function'){g.fillStyle='rgba(12,14,56,'+(nk*.5).toFixed(3)+')';g.fillRect(0,0,VW,VH);return}
 const Wc=Math.max(1,Math.ceil(VW)),Hc=Math.max(1,Math.ceil(VH));if(cv.width!==Wc||cv.height!==Hc){cv.width=Wc;cv.height=Hc}
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,Wc,Hc);q.fillStyle='rgba(10,12,46,'+a.toFixed(3)+')';q.fillRect(0,0,Wc,Hc);
 const L=[],on=(x,y,m)=>x>-m&&x<VW+m&&y>-m&&y<VH+m;
 for(const p of r.P){const lamp=p.lamp||p.im==='katulamppu'||p.im==='kallio_puistolyhty'||p.im==='liikennevalot';if(!lamp)continue;const x=woIsoX(p.x,p.y)-c.u,y=woIsoY(p.x,p.y)-c.v;if(!on(x,y,120))continue;
  const tl=p.im==='liikennevalot';L.push({x,y:y-4,r:tl?34:80,a:.85,c:tl?'':'rgba(255,200,120,.15)'});L.push({x,y:y-(tl?44:p.im==='kallio_puistolyhty'?40:58)*(p.sc||1),r:tl?8:12,a:1,c:tl?['rgba(255,60,60,.6)','rgba(80,255,120,.6)'][Math.floor(t/6+p.x)%2]:'rgba(255,220,150,.5)',h:1})}
 for(const b of r.B){if(!b.act)continue;const d=kpDoor(b),x=woIsoX(d[0],d[1])-c.u,y=woIsoY(d[0],d[1])-c.v;if(on(x,y,80))L.push({x,y:y-6,r:b.st?70:54,a:.8,c:b.st?'rgba(255,170,90,.13)':'rgba(255,210,140,.11)'})}
 for(const w of KP_WL){const x=w.x-c.u,y=w.y-c.v;if(on(x,y,40))L.push({x,y,r:w.r,a:w.a,c:w.c,h:w.h})}
 {const x=woIsoX(kpPl.x,kpPl.y)-c.u,y=woIsoY(kpPl.x,kpPl.y)-c.v;L.push({x,y:y-10,r:46,a:.45,c:''})}
 q.globalCompositeOperation='destination-out';
 for(const l of L){const gr=q.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);gr.addColorStop(0,'rgba(0,0,0,'+l.a+')');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.save();q.translate(l.x,l.y);q.scale(1,l.h?1:.6);q.beginPath();q.arc(0,0,l.r,0,7);q.restore();q.fill()}
 g.drawImage(cv,0,0,Wc,Hc);g.globalCompositeOperation='lighter';
 for(const l of L){if(!l.c)continue;const R=l.h?l.r*1.5:l.r*.8,gr=g.createRadialGradient(l.x,l.y,0,l.x,l.y,R);gr.addColorStop(0,l.c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(l.x-R,l.y-R,R*2,R*2)}
 g.globalCompositeOperation='source-over'}
// ---------- vallattu toimisto: seinäkoristeet, jouluvalot, lisäkalusteet, asukkaat ja valot (kuvan pikselikoordinaatit) ----------
function kpVtBike(g,X,Y,k){g.strokeStyle='#2a2830';g.lineWidth=Math.max(1,k*.6);for(const o of [-4,4]){g.beginPath();g.ellipse(X+o*k,Y-3*k+o*.5*k,3*k,3*k,0,0,7);g.stroke()}g.strokeStyle='#c8323a';g.beginPath();g.moveTo(X-4*k,Y-5*k);g.lineTo(X,Y-6*k);g.lineTo(X+4*k,Y-1*k);g.moveTo(X,Y-6*k);g.lineTo(X+1*k,Y-9*k);g.stroke()}
CA_MENU.kaupunki=function(){dlg=null;renderDlg()}; // caStadi('kaupunki') palaa kaupunkiin (dialogi sulkeutuu)
// ---------- päivitys ----------
// Reitillä kulkija jäi seinää vasten: uusi reitti samaan paikkaan. Jos sekään ei auta, aloitetaan oman ruudun keskeltä.
function kpStuck(r,p,dt,wall){if(!wall){p.jt=Math.max(0,p.jt-dt/4);if(!p.jt)p.jn=0;return}p.jt+=dt;if(p.jt<.2)return;p.jt=.1;
 const e=p.path[p.path.length-1];if(++p.jn>1){p.x=(Math.floor(p.x/KP_C)+.5)*KP_C;p.y=(Math.floor(p.y/KP_C)+.5)*KP_C}
 const q=p.jn>6?[]:kpPath(r,p.x,p.y,e[0],e[1]);if(!q.length){p.path=null;p.tx=null;p.auto=null;p.jt=p.jn=0;return}p.path=q;p.pi=0;p.tx=q[0][0];p.ty=q[0][1]}
function updKaupunki(dt){const r=KP;if(!r){try{setScreen('world')}catch(e){}return}kpBuild(r);
 try{woDay=(woDay+dt/240)%1}catch(e){}if(kpToastT>0)kpToastT-=dt;
 const p=kpPl;if(p.path){if(p.tx==null)p.path=null;else{for(let d;p.pi<p.path.length-1&&(d=Math.hypot(p.path[p.pi][0]-p.x,p.path[p.pi][1]-p.y))<10&&(d<6||kpLos(r,[p.x,p.y],p.path[p.pi+1]));)p.pi++;p.tx=p.path[p.pi][0];p.ty=p.path[p.pi][1]}}
 let v=steer(p);if(p.tx==null&&(v[0]||v[1])){const x=v[1]+v[0],y=v[1]-v[0],k=Math.hypot(x,y);v=[x/k,y/k]}
 const sp=170,ox=p.x,oy=p.y,dx=v[0]*sp*dt,dy=v[1]*sp*dt;if(dx&&kpFree(r,p.x+dx,p.y))p.x+=dx;if(dy&&kpFree(r,p.x,p.y+dy))p.y+=dy;
 const d=Math.hypot(p.x-ox,p.y-oy);p.walk=d>.001;if(p.path&&p.tx!=null)kpStuck(r,p,dt,d<sp*dt*.4);if(p.walk){p.str=(p.str+d/68)%1;try{p.dir=woIsoTurn8(p.x-ox,p.y-oy,p.dir)}catch(e){}}
 else if(p.tx!=null&&!(v[0]||v[1]))p.tx=null;
 if(p.path&&p.pi>=p.path.length-1&&p.tx!=null&&Math.hypot(p.tx-p.x,p.ty-p.y)<6){p.tx=null;p.path=null}
 if(p.auto&&p.tx==null){const a=p.auto;p.auto=null;if(Math.hypot(a.x-p.x,a.y-p.y)<60)kpUse(a.o)}
 for(const n of r.N){const q=n.q,a=q[n.i],b=q[n.i+1],c=q[n.i+2],e=q[n.i+3];n.t+=n.sp*dt*n.dir;if(n.t>1||n.t<0){n.dir=-n.dir;n.t=Math.max(0,Math.min(1,n.t))}
  const L=Math.hypot(c-a,e-b)||1,nx=-(e-b)/L*n.side*n.off,ny=(c-a)/L*n.side*n.off,x=a+(c-a)*n.t+nx,y=b+(e-b)*n.t+ny;n.d=woIsoTurn(x-n.x,y-n.y,n.d||0);n.x=x;n.y=y}
 kpVehUpd(r,dt);if(r.areas)hsTick(r);kpNear=kpFindNear();kpAmbSync()}
function kpFindNear(){const r=KP,p=kpPl;let best=null,bd=46;
 for(const b of r.B){if(!b.act)continue;const d=kpDoor(b),k=Math.hypot(d[0]-p.x,d[1]-p.y);if(k<bd){bd=k;best={t:b.n||'',o:b,x:d[0],y:d[1]}}}
 for(const q of r.P||[]){if(!q.act)continue;const k=Math.hypot(q.x-p.x,q.y+24-p.y);if(k<bd){bd=k;best={t:q.n||'',o:q,x:q.x,y:q.y+24}}}
 for(const c of kpChars()){const k=Math.hypot(c.x-p.x,c.y-p.y);if(k<44&&k<bd){bd=k;best={t:KP_CHN[c.ch],o:{ch:c.ch},x:c.x,y:c.y}}}
 if(!best)for(const n of r.N){const k=Math.hypot(n.x-p.x,n.y-p.y);if(k<34&&k<bd){bd=k;best={t:LL('Juttele','Talk'),o:{npc:n},x:n.x,y:n.y}}}
 return best}
function kpUse(o){if(!o)return;if(o.ch){KP_CH[o.ch]();return}if(o.npc){openDlg({title:'💬 '+LL('Kaupunkilainen','City dweller'),text:(L=>L[o.npc.tk%L.length])(KP&&KP.talk||KP_TALK),opts:[CLOSE]});return}
 const f=KP_ACT[o.act];if(f)f(o)}
// ---------- piirto ----------
function kpCam(){const c=KP_CAM;c.u=Math.round(woIsoX(kpPl.x,kpPl.y)-VW*.5);c.v=Math.round(woIsoY(kpPl.x,kpPl.y)-VH*.54);return c}
function kpPoly(g,p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
function kpLine(g,q,o){g.beginPath();g.moveTo(q[o],q[o+1]);for(let i=o+2;i<q.length;i+=2)g.lineTo(q[i],q[i+1])}
function kpGround(g,r,t,win){const sn=win?1:0;
 g.fillStyle=sn?'#d8dde2':'#8d877e';g.fillRect(0,0,r.w,r.h);
 g.fillStyle=sn?'#c9d0d6':'#7f796f';for(let y=0;y<r.h;y+=80)for(let x=(y/80)%2?40:0;x<r.w;x+=80)g.fillRect(x,y,40,40);
 g.fillStyle=sn?'#eef2f4':'#5d7f3e';for(const p of r.parks){kpPoly(g,p);g.fill()}
 g.fillStyle=sn?'#e2e2de':'#b8ad96';for(const p of r.plaza){kpPoly(g,p);g.fill()}
 g.strokeStyle=sn?'#cfc8b8':'#c9b48a';g.lineCap='round';g.lineJoin='round';for(const q of r.paths){g.lineWidth=14;kpLine(g,q,0);g.stroke()}
 for(const p of r.rails){g.fillStyle='#6b6258';kpPoly(g,p);g.fill();g.strokeStyle='#3a3430';g.lineWidth=3;let x0=1e9,x1=0,y0=1e9,y1=0;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  for(let x=x0+30;x<x1-10;x+=44){g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.moveTo(x+14,y0);g.lineTo(x+14,y1);g.stroke()}}
 for(const q of r.roads){g.strokeStyle=sn?'#bfc4c8':'#a59e93';g.lineWidth=q[0]+14;kpLine(g,q,1);g.stroke()}
 for(const q of r.roads){g.strokeStyle=sn?'#8e949a':r.cobble?'#7a6e62':'#45434b';g.lineWidth=q[0];kpLine(g,q,1);g.stroke()}
 if(r.cobble&&!sn){g.fillStyle='rgba(40,30,24,.35)';for(const q of r.roads)for(let i=1;i+3<q.length;i+=2){const L=Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1]);for(let d=0;d<L;d+=9)for(let w=-q[0]/2+4;w<q[0]/2-2;w+=9){const u=d/L,x=q[i]+(q[i+2]-q[i])*u,y=q[i+1]+(q[i+3]-q[i+1])*u;g.fillRect(x+((q[i+3]-q[i+1])?w:((d/9)&1)*4),y+((q[i+3]-q[i+1])?((d/9)&1)*4:w),3,3)}}}
 g.setLineDash([16,18]);g.strokeStyle='rgba(240,236,220,.55)';g.lineWidth=2;for(const q of r.roads){if(q[0]<44)continue;kpLine(g,q,1);g.stroke()}g.setLineDash([]);kpGround2(g,r,sn);
 for(const p of r.bridges){g.fillStyle='#9a9288';kpPoly(g,p);g.fill();g.strokeStyle='#4a4038';g.lineWidth=4;g.stroke()}
 for(const p of r.water){g.fillStyle=win?'#c8dce8':'#2f6f9a';kpPoly(g,p);g.fill()}
 if(!win){g.strokeStyle='rgba(200,235,255,.35)';g.lineWidth=2;for(const p of r.water){let x0=1e9,x1=0,y0=1e9,y1=0;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  for(let y=y0+20;y<y1;y+=60)for(let x=x0+((y/60)%3)*30;x<x1;x+=150){const o=Math.sin(t*1.3+x*.01+y*.02)*8;g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o+26,y);g.stroke()}}}}
function kpBox(g,b,X,Y){const f=kpF(b)*2,h=b.h||80,c=b.k||'#9a8a7a'; // Y = etukulma; f = puolileveys ruudulla
 const P=(pts,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
 P([X-f,Y-f/2,X,Y,X,Y-h,X-f,Y-f/2-h],c);P([X,Y,X+f,Y-f/2,X+f,Y-f/2-h,X,Y-h],'#00000030');P([X,Y,X+f,Y-f/2,X+f,Y-f/2-h,X,Y-h],c+'b0');
 P([X-f,Y-f/2-h,X,Y-h,X+f,Y-f/2-h,X,Y-f-h],'#ffffff40');g.strokeStyle='#140d28';g.lineWidth=1.5;g.beginPath();g.moveTo(X-f,Y-f/2-h);g.lineTo(X,Y-f-h);g.lineTo(X+f,Y-f/2-h);g.lineTo(X,Y-h);g.closePath();g.moveTo(X,Y-h);g.lineTo(X,Y);g.stroke();
 g.fillStyle='rgba(255,230,150,.55)';for(let k=1;k<4;k++)for(let j=0;j<Math.min(4,Math.floor(h/28));j++)g.fillRect(Math.round(X-f+k*f/4-3),Math.round(Y-f/2+k*f/8-h+16+j*26),5,8)}
// Peittääkö rakennus (piirretään pelaajan jälkeen, ruudulla X±w/2, Yb−h..Yb) pelaajan hahmon?
function kpHides(e,X,Yb,w,h){const p=kpPl;if(e.x+e.y<=p.x+p.y)return false;const px=woIsoX(p.x,p.y),py=woIsoY(p.x,p.y)-28;return px>X-w/2+8&&px<X+w/2-8&&py>Yb-h+10&&py<Yb-6}
function kpDrawE(g,e,t,r){const X=woIsoX(e.x,e.y),Y=woIsoY(e.x,e.y);
 if(e===kpPl){g.save();g.translate(Math.round(X)-e.x,Math.round(Y)-e.y);if(typeof pxGuy!=='function'||!pxGuy(g,e.x,e.y,'player',e.dir,1,e.walk?e.str:null))guy(g,e.x,e.y,PLOOK,t*4,e.walk);g.restore();return}
 if(e.q){g.save();g.translate(Math.round(X)-e.x,Math.round(Y)-e.y);if(!(e.L&&typeof pxGuy==='function'&&pxGuy(g,e.x,e.y,e.L,e.d,1,(t*1.6+e.ph)%1)))guy(g,e.x,e.y,e.L||PLOOK,t*4+e.ph,true);g.restore();return}
 if(e.R){kpVehDraw(g,e,X,Y);return}
 if(e.ch){kpChDraw(g,e,X,Y);return}
 const im=kpImg(e.im)||kpImg(e.alt);
 if(e.B){const k=im?kpSc(e,im):1,w=im?Math.round(im.naturalWidth*k):kpF(e)*4,h=im?Math.round(im.naturalHeight*k):(e.h||80)+kpF(e)*2;
  g.globalAlpha=kpHides(e,X,Y+kpF(e),w,h)?.42:1; // K53: pelaajan edessä oleva talo läpikuultavaksi
  if(im){const vi=e.auto?kpVar(im,e):im;if(e.fx){g.save();g.translate(Math.round(X),0);g.scale(-1,1);g.drawImage(vi,-Math.round(w/2),Math.round(Y+kpF(e)-h),w,h);g.restore()}else g.drawImage(vi,Math.round(X-w/2),Math.round(Y+kpF(e)-h),w,h);if(g.globalAlpha===1)kpWinLit(e,im,X,Y+kpF(e),w,h)}else kpBox(g,e,X,Y+kpF(e));g.globalAlpha=1;return}
 if(im){const w=Math.round(im.naturalWidth*e.sc),h=Math.round(im.naturalHeight*e.sc);if(e.tree)shadow(g,X,Y,w*.25);g.drawImage(im,Math.round(X-w/2),Math.round(Y-h*.94),w,h)}}
function drawKaupunki(){const g=cx,r=KP,t=time;kpBuild(r);KP_WL.length=0;try{KP_NK=woNight()}catch(e){KP_NK=0}
 const c=kpCam(),win=(()=>{try{return woSeason()===3}catch(e){return false}})();g.setTransform(VZ,0,0,VZ,0,0);g.fillStyle=win?'#b8ccd8':'#24577a';g.fillRect(0,0,VW,VH);
 g.save();g.translate(-c.u,-c.v);g.save();g.transform(1,.5,-1,.5,0,0);kpGround(g,r,t,win);g.restore();
 const vis=o=>{const x=woIsoX(o.x,o.y)-c.u,y=woIsoY(o.x,o.y)-c.v;return x>-260&&x<VW+260&&y>-60&&y<VH+380};
 const E=[];for(const b of r.B)if(vis(b)){b.B=1;E.push(b)}for(const p of r.P)if(vis(p))E.push(p);for(const n of r.N)if(vis(n))E.push(n);for(const v of r.V||[])if(vis(v))E.push(v);for(const c of kpChars())if(vis(c))E.push(c);E.push(kpPl);
 E.sort((a,b)=>(a.x+a.y)-(b.x+b.y));for(const e of E)kpDrawE(g,e,t,r);
 if(kpPl.tx!=null&&kpPl.path&&kpPl.path.length){const e=kpPl.path[kpPl.path.length-1];g.strokeStyle='rgba(125,255,106,.7)';g.lineWidth=2;g.beginPath();g.ellipse(woIsoX(e[0],e[1]),woIsoY(e[0],e[1]),8+Math.sin(t*6)*2,4,0,0,7);g.stroke()}
 // nimikyltit
 g.font='700 11px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 for(const b of r.B){if(!b.n||!vis(b))continue;const im=kpImg(b.im)||kpImg(b.alt),X=woIsoX(b.x,b.y),Y=woIsoY(b.x,b.y)+kpF(b)-(im?im.naturalHeight*kpSc(b,im):(b.h||80)+kpF(b)*2)-10,s=b.n,w=g.measureText(s).width+10;
  g.fillStyle=b.st?'rgba(216,106,42,.9)':'rgba(21,16,31,.8)';g.fillRect(Math.round(X-w/2),Math.round(Y-8),Math.round(w),16);g.fillStyle='#fff';g.fillText(s,X,Y)}
 if(kpNear){const X=woIsoX(kpNear.x,kpNear.y),Y=woIsoY(kpNear.x,kpNear.y)-60,s='[E] '+kpNear.t,w=g.measureText(s).width+12;g.fillStyle='rgba(21,16,31,.9)';g.fillRect(Math.round(X-w/2),Math.round(Y-9),Math.round(w),18);g.fillStyle='#7dff6a';g.fillText(s,X,Y)}
 g.restore();
 try{const nk=woNight();if(nk>.02)kpNightFx(g,r,c,nk,t)}catch(e){}
 // HUD: alue, pikkukartta, ilmoitus
 g.font='700 12px system-ui,sans-serif';g.textAlign='left';g.fillStyle='rgba(21,16,31,.82)';const hn='🏙️ '+r.n,hw=g.measureText(hn).width+14;g.fillRect(8,8,hw,20);g.fillStyle='#ffd84a';g.fillText(hn,15,18);
 {const gt=kpGoalTxt();if(gt){const s2='🎯 '+gt,w2=g.measureText(s2).width+14;g.fillStyle='rgba(21,16,31,.82)';g.fillRect(8,32,w2,20);g.fillStyle='#7dff6a';g.fillText(s2,15,42)}}
 const k=Math.min(150/r.w,110/r.h),mw=r.w*k,mh=r.h*k,mx=VW-mw-10,my=10+(huOn&&cv.clientWidth?HU_TOP*VW/cv.clientWidth:0);g.fillStyle='rgba(21,16,31,.85)';g.fillRect(mx-4,my-4,mw+8,mh+8);g.save();g.translate(mx,my);g.scale(k,k);
 g.fillStyle='#6d675e';g.fillRect(0,0,r.w,r.h);g.fillStyle='#3e6a2c';for(const p of r.parks){kpPoly(g,p);g.fill()}g.fillStyle='#2f6f9a';for(const p of r.water){kpPoly(g,p);g.fill()}
 g.strokeStyle='#2a2830';g.lineWidth=30;for(const q of r.roads){kpLine(g,q,1);g.stroke()}g.fillStyle='#ff8a3a';for(const s of r.st)g.fillRect(s.x-40,s.y-40,80,80);
 g.fillStyle='#7dff6a';g.beginPath();g.arc(kpPl.x,kpPl.y,70,0,7);g.fill();g.restore();
 if(kpToastT>0){g.globalAlpha=Math.min(1,kpToastT);g.font='700 15px system-ui,sans-serif';g.textAlign='center';const w=g.measureText(kpToastS).width+24;g.fillStyle='rgba(21,16,31,.88)';g.fillRect(VW/2-w/2,VH*.18-14,w,28);g.fillStyle='#ffd84a';g.fillText(kpToastS,VW/2,VH*.18);g.globalAlpha=1}
 g.setTransform(1,0,0,1,0,0)}
// ---------- näkymä ----------
SCREENS.kaupunki={upd:dt=>updKaupunki(dt),draw(){if(!KP||kp3d(KP)){if(!KP_3D.vis)b3Ei()}else drawKaupunki()},
 help:LL('Liiku: WASD / nuolet tai napauta · E / välilyönti: toiminto · asemilta metrolla ja junalla muualle','Move: WASD / arrows or tap · E / space: action · travel by metro and train from the stations'),
 interact(){if(kpNear){kpPl.tx=null;kpPl.path=null;kpUse(kpNear.o)}},
 key(k){return false},
 pointer(x,y){const r=KP;if(!r)return;x/=VZ;y/=VZ;const c=kpCam(),q=woIsoAt(x,y,c);let tx=q.x,ty=q.y,auto=null;
  for(const b of r.B){if(!b.act)continue;const d=kpDoor(b),im=kpImg(b.im)||kpImg(b.alt),X=woIsoX(b.x,b.y)-c.u,Y=woIsoY(b.x,b.y)+kpF(b)-c.v,w=im?im.naturalWidth*kpSc(b,im):kpF(b)*4,h=im?im.naturalHeight*kpSc(b,im):(b.h||80)+kpF(b)*2;
   if(x>X-w/2&&x<X+w/2&&y>Y-h&&y<Y){tx=d[0];ty=d[1];auto={x:d[0],y:d[1],o:b};break}}
  for(const h of kpChars()){const X=woIsoX(h.x,h.y)-c.u,Y=woIsoY(h.x,h.y)-c.v;if(x>X-22&&x<X+22&&y>Y-64&&y<Y+4){tx=h.x;ty=h.y+26;auto={x:tx,y:ty,o:{ch:h.ch}};break}}
  const p=kpPl,path=kpPath(r,p.x,p.y,tx,ty);if(!path.length)return;p.path=path;p.pi=0;p.tx=path[0][0];p.ty=path[0][1];p.auto=auto}};
on('load',()=>{KP=null;try{if(typeof screen!=='undefined'&&(String(screen)==='kaupunki'||String(screen)==='valtaus'))setScreen('world')}catch(e){}});
// Kaupunkireissulla muut näkymät (studio, kellaristudio, dialogit) palaavat kaupunkiin eivätkä kylään. kpHome() ja lataus nollaavat KP:n ensin.
on('screen',s=>{if(KP&&String(s)==='world')setScreen('kaupunki')});

// ---------- K70: Lemminkäisen temppeli (Sipoon metsä, Porvoon bussilla) ----------
// Oikea paikka ja nimi (käyttäjän päätös 19.12.2026), kertoja Saaga-Seppo ja Kuopan kaksitoista ovat keksittyjä. Peli ei koskaan kerro, onko temppeli totta.
KP_R.temppeli={n:'Lemminkäisen temppeli'/*nimi*/,w:1400,h:1100,start:'tp_pysakki',seed:61,trees:['astra_manty','astra_manty','astra_koivu'],
 water:[[1160,0,1400,0,1400,1100,1160,1100]],parks:[[0,0,1160,0,1160,1100,0,1100]],plaza:[],rails:[],bridges:[],roads:[],
 walk:[[8,240,1000,420,800,560,660,700,500],[8,560,660,860,700,1080,720],[8,420,800,300,640]],
 paths:[[240,1000,420,800,560,660,700,500],[560,660,860,700,1080,720],[420,800,300,640]],
 b:[{id:'tp_pysakki',im:'masala_bussipysakki',x:220,y:900,sc:1.4,n:LL('Sipoon metsäpysäkki','Sipoo forest stop'),act:'tppysakki'},
  {id:'tp_kallio',im:'temppeli_kallio',x:740,y:420,sc:1.1,n:LL('Temppelikallio','Temple rock'),act:'tpkallio'}],
 pr:[{im:'astra_teltta_ryhma',x:520,y:740,sc:.9,act:'tpleiri',n:LL('Aarteenetsijöiden leiri','Treasure hunters\' camp')},{im:'astra_nuotio',x:380,y:700,sc:.9,act:'tpseppo',n:'Saaga-Seppo'/*nimi*/},
  {im:'astra_kanto_sienet',x:280,y:560,sc:1},{im:'astra_kaatunut_puu',x:920,y:600,sc:1},{im:'astra_jarvenranta',x:1090,y:780,sc:1,act:'tpranta',n:LL('Kallioranta','Rocky shore')}],
 st:[],
 talk:[LL('"Mä oon kaivanut täällä joka kesä vuodesta 1991. Löysin kerran nappulan. Se oli Mummon aarrejahdista."','"I\'ve been digging here every summer since 1991. Once I found a game piece. From Mummon aarrejahti."'),
  LL('"Seppo sanoo, että basso kuuluu kallion läpi täysikuulla. Mä kuulin vaan oman vatsani."','"Seppo says the bass comes through the rock at full moon. I only heard my own stomach."')],
 fill:[]};
KP_R.porvoo.st[0].go.push({to:'temppeli',at:'tp_pysakki',p:6,t:LL('Bussi Sipoon metsäpysäkille','Bus to the Sipoo forest stop')});
KP_GOLD_R.push('temppeli');
WO_REC.temppelikaiku={n:LL('Temppelin kaiku','Temple echo'),d:LL('Tunnelin perän kammiossa jokainen ääni palaa takaisin hitaampana ja syvempänä, kuin kallio miettisi ennen kuin vastaa. Lyöt kahta kiveä yhteen, ja kaiku tekee siitä rumpukomppia.','In the chamber at the end of the tunnel every sound comes back slower and deeper, as if the rock thinks before it answers. You knock two stones together and the echo turns it into a drum groove.')};
function kpTp(){const k=kpS();let t=k.tp;if(!t||typeof t!=='object')t=k.tp={};t.k=t.k|0;return t}
const KP_TPF=[[LL('pullonkorkki vuodelta 1984','a bottle cap from 1984'),2],[LL('vanha C-kasetti, jonka kyljessä lukee käsin GOA 84','an old cassette tape labelled GOA 84 by hand'),6],[LL('ruosteinen lusikka ja kolme nappia','a rusty spoon and three buttons'),2],[LL('rautakautinen kirveenterä!','an Iron Age axe blade!'),8]];
function kpTpPysakki(){openDlg({title:'🚌 '+LL('Sipoon metsäpysäkki','Sipoo forest stop'),text:LL('Pysäkin katoksessa on aikataulu, kaksi kuusenkäpyä ja tussilla piirretty nuoli metsään: ”TEMPPELI →”. Joku on lisännyt alle: ”ehkä”.','The shelter has a timetable, two spruce cones and an arrow in marker pointing into the forest: “TEMPLE →”. Someone has added below: “maybe”.'),
 opts:[{t:'🚌 '+LL('Bussi Porvooseen','Bus to Porvoo'),sub:'6 €',...dlgCost(6),fn:()=>{if(kpPay(6)){log('','🚌 '+LL('Bussi Porvooseen.','Bus to Porvoo.'));kpGo('porvoo','porvoo_bussi')}}},CLOSE]})}
const KP_TPS=[LL('”Lemminkäinen ei ollut mikään yksi mies, vaan kokonainen lafka. Ne soitti kalliossa rumpuja niin kovaa, että Pohjolan emäntä valitti meluhaitasta.”','“Lemminkäinen wasn\'t one man but a whole label. They played drums in the rock so loud that the Mistress of Pohjola filed a noise complaint.”'),
 LL('”Temppelin ovi on yhä tuolla alhaalla. Se ei avaudu lapiolla. Se avautuu oikealla taajuudella.”','“The temple door is still down there. A shovel won\'t open it. The right frequency will.”'),
 LL('”Kun risti tuli rannikolle, papit muurasivat sisäänkäynnin umpeen. Vuosi oli 987, ja se oli skenelle huono vuosi.”','“When the cross came to the coast, the priests walled up the entrance. The year was 987, and it was a bad year for the scene.”'),
 LL('”Kaikki saagat ei ole totta. Mutta kaikki totuudet ei ole saagoja. Ota lisää teetä.”','“Not every saga is true. But not every truth is a saga. Have some more tea.”')];
function kpTpSeppo(){const t=kpTp(),first=!t.h,done=kpWk('tpseppo');
 openDlg({title:'🔥 Saaga-Seppo'/*nimi*/,text:first?LL('Nuotiolla istuu harmaapartainen mies villapaidassa ja intialaisessa huivissa. ”Seppo. Saaga-Seppo, jos kysyt keneltä tahansa täällä.” Hän kaataa sinulle nokipannukahvia. ”Kuulin tämän tarinan Goan rannalla vuonna 1984 vanhalta reissaajalta, joka väitti olevansa täältä kotoisin. Tuon kallion alla on Lemminkäisen temppeli. Siellä kaikuu tuhat vuotta vanha basso. Ja nyt me kaivetaan.”','By the campfire sits a grey-bearded man in a wool jumper and an Indian scarf. “Seppo. Saaga-Seppo, if you ask anyone here.” He pours you coffee from a sooty kettle. “I heard this story on a beach in Goa in 1984 from an old traveller who claimed to be from here. Under that rock lies Lemminkäinen\'s Temple. A thousand-year-old bass echoes there. And now we dig.”'):
  LL('Saaga-Seppo sekoittaa kahvia oksalla. ','Saaga-Seppo stirs the coffee with a twig. ')+rnd(KP_TPS),
  opts:[{t:LL('Kuuntele saagaa','Listen to the saga'),sub:done?LL('Kuuntelit jo tällä viikolla','You already listened this week'):LL('+3 inspiraatiota (kerran viikossa)','+3 inspiration (once a week)'),dis:done,
   fn:()=>{if(kpWk('tpseppo'))return;kpS().w.tpseppo=S.week;kpTp().h=1;S.insp=cl(S.insp+3);log('good',LL('Saaga-Sepon tarina jäi soimaan päähän. +3 inspiraatiota.','Saaga-Seppo\'s tale kept ringing in your head. +3 inspiration.'));save()}},CLOSE]});
 if(first){t.h=1;save()}}
function kpTpLeiri(){const t=kpTp(),done=kpWk('tpkaivu'),e=10,k=t.k;
 const txt=k<5?LL('Kallion juurella on telttoja, termospulloja, metallinpaljastin ja ämpärikasa. Leirin kyltissä lukee KUOPAN KAKSITOISTA. Porukassa on eläkkeellä oleva maanmittari, kaksi opiskelijaa, yksi ennustaja ja Raili, joka tuli alun perin vain sienestämään. Jokaisella on oma teoriansa.','At the foot of the rock there are tents, thermos flasks, a metal detector and a pile of buckets. The camp sign says KUOPAN KAKSITOISTA (the Pit Twelve). The crew includes a retired land surveyor, two students, a fortune teller and Raili, who originally came only to pick mushrooms. Everyone has their own theory.'):
  LL('Kuopan kaksitoista on ripustanut Muinaisviraston kirjeen leirin ilmoitustaululle kehyksiin. Sen alle on kirjoitettu: ”Niin ne sanoi Troijastakin.” Tunnelin suu on nyt auki.','Kuopan kaksitoista have framed the Antiquities Office letter on the camp notice board. Under it someone has written: “That\'s what they said about Troy too.” The tunnel mouth is now open.');
 openDlg({title:'⛏️ '+LL('Aarteenetsijöiden leiri','Treasure hunters\' camp'),text:txt+(k?'<br><br>'+LL('Löytösi tähän mennessä: ','Your finds so far: ')+KP_TPF.slice(0,Math.min(k,4)).map(f=>f[0]).join(', ')+'.':''),
  opts:[{t:LL('Osallistu kaivutalkoisiin','Join the digging crew'),sub:done?LL('Kaivoit jo tällä viikolla','You already dug this week'):LL('−'+e+' energiaa · löytöjä (kerran viikossa)','−'+e+' energy · finds (once a week)'),dis:done||S.energy<e,fn:()=>kpTpDig()},CLOSE]})}
function kpTpDig(){const t=kpTp(),e=10;if(kpWk('tpkaivu')||S.energy<e)return;kpS().w.tpkaivu=S.week;S.energy=cl(S.energy-e);t.k++;
 if(t.k<=4){const f=KP_TPF[t.k-1];S.insp=cl(S.insp+f[1]);log('good',LL('Kaivutalkoot, löytö: '+f[0]+(/!$/.test(f[0])?'':'.')+' +'+f[1]+' inspiraatiota.','Digging crew: you found '+f[0]+(/!$/.test(f[0])?'':'.')+' +'+f[1]+' inspiration.'));
  if(t.k===4){caRep(.5);log('ev good',LL('Kuopan kaksitoista tanssii kirveenterän ympärillä. Saaga-Seppo itkee onnesta. Kirje lähtee Muinaisvirastoon.','Kuopan kaksitoista dance around the axe blade. Saaga-Seppo weeps with joy. A letter goes off to the Antiquities Office.'))}}
 else if(t.k===5){t.t=1;openDlg({title:'✉️ '+LL('Kirje Muinaisvirastolta','Letter from the Antiquities Office'),text:LL('”Arvoisa vastaanottaja. Tarkastuksessa todettiin, että kohde on luonnonmuodostuma. Kirveenterä on kiinnostava löytö, joka toimitetaan museon kokoelmiin. Kaivaminen omalla vastuulla. Ystävällisin terveisin, Muinaisvirasto.”<br><br>Kuopan kaksitoista lukee kirjeen ääneen kolme kertaa. Sitten Raili ottaa sorkkaraudan ja irrottaa laudat tunnelin suulta. ”No niin. Mennään katsomaan sitä luonnonmuodostumaa.”','“Dear recipient. The inspection found that the site is a natural formation. The axe blade is an interesting find and will be delivered to the museum collections. Digging at your own risk. Kind regards, Antiquities Office.”<br><br>Kuopan kaksitoista read the letter aloud three times. Then Raili takes a crowbar and pulls the planks off the tunnel mouth. “Right. Let\'s go and see this natural formation.”'),opts:[CLOSE]})}
 else{S.insp=cl(S.insp+2);log('good',LL('Kaivutalkoot: ämpärillinen hiekkaa ja yksi hyvä vitsi. +2 inspiraatiota.','Digging crew: a bucket of sand and one good joke. +2 inspiration.'))}
 save()}
function kpTpKallio(){const t=kpTp();
 if(!t.t)return openDlg({title:'🪨 '+LL('Temppelikallio','Temple rock'),text:LL('Sammaleinen graniittikallio, jonka huipulla istuu korppi. Juurella on laudoitettu tunnelin suu: kaivettu käsin vuosina 1987–1999, noin viisikymmentä metriä. Laudassa lukee: ”Avataan, kun on syytä.” Leirin porukka tietää lisää.','A mossy granite rock with a raven sitting on top. At its foot is a boarded-up tunnel mouth: dug by hand between 1987 and 1999, about fifty metres long. The plank says: “To be opened when there is good reason.” The camp crew knows more.'),opts:[CLOSE]});
 openDlg({title:'🕯️ '+LL('Tunneli','The tunnel'),text:LL('Otsalampun valo hyppii märillä kiviseinillä. Tunneli on matala ja kapea, ja joku on kiinnittänyt seinään köyden käsijohteeksi. Viidenkymmenen metrin päässä käytävä levenee pieneksi kammioksi. Kun sanot ”hei”, kallio vastaa hetken päästä: ”hei… hei… hei…” – joka kerta vähän matalammalla.','Your headlamp beam jumps along the wet stone walls. The tunnel is low and narrow, and someone has fixed a rope to the wall as a handrail. After fifty metres the passage widens into a small chamber. When you say “hi”, the rock answers after a moment: “hi… hi… hi…” – a little deeper every time.'),
  opts:[{t:'🎙️ '+LL('Äänitä kammion kaiku','Record the chamber echo'),sub:woS().rec.includes('temppelikaiku')?LL('Jo nauhalla','Already on tape'):LL('Uusi kenttä-äänitys','A new field recording'),fn:()=>woRec('temppelikaiku')},
   {t:'🎉 '+LL('Järjestä salaiset temppelibileet','Throw a secret temple party'),sub:t.bb?LL('Pidetty – kammio muistaa','Done – the chamber remembers'):LL('−30 energiaa · paljon faneja ja mainetta (kerran)','−30 energy · lots of fans and reputation (once)'),dis:!!t.bb||S.energy<30,fn:()=>kpTpParty()},
   {t:'🪨 '+LL('Kosketa kivilaattaa kammion perällä','Touch the stone slab at the back of the chamber'),sub:kpWk('tplaatta')?LL('Kosketit jo tällä viikolla','You already touched it this week'):LL('+4 inspiraatiota (kerran viikossa)','+4 inspiration (once a week)'),dis:kpWk('tplaatta'),fn:()=>kpTpLaatta()},CLOSE]})}
const KP_TPL=[LL('Laatan takaa kuuluu hidas humina, kuin joku soittaisi bassoa toisessa huoneessa toisella vuosisadalla.','From behind the slab comes a slow hum, as if someone were playing bass in another room, in another century.'),
 LL('Laatta on lämmin. Kammio ei ole. Kumpikaan ei selitä miksi.','The slab is warm. The chamber is not. Neither explains why.'),
 LL('Painat korvan laattaa vasten. Hiljaisuus. Sitten yksi isku, täsmälleen 145 BPM:n tahdissa. Sitten taas hiljaisuus.','You press your ear to the slab. Silence. Then one beat, exactly at 145 BPM. Then silence again.'),
 LL('Laatan reunassa on raapustus: se voi olla riimu, tai sitten joku on vain teroittanut siihen puukkoaan. Saaga-Seppo väittäisi jotain muuta.','There is a scratch on the edge of the slab – it might be a rune, or maybe someone just sharpened a knife on it. Saaga-Seppo would claim otherwise.')];
function kpTpLaatta(){if(kpWk('tplaatta'))return;kpS().w.tplaatta=S.week;S.insp=cl(S.insp+4);const t=kpTp();t.l=(t.l|0)+1;openDlg({title:'🪨 '+LL('Kivilaatta','The stone slab'),text:KP_TPL[(S.week|0)%KP_TPL.length]+'<br><br>'+LL('+4 inspiraatiota.','+4 inspiration.'),opts:[CLOSE]});save()}
function kpTpParty(){const t=kpTp();if(t.bb||S.energy<30)return;t.bb=1;S.energy=cl(S.energy-30);S.insp=cl(S.insp+10);const g=caFans(80);caRep(1.2);caXp('perf',6);caStress(4);try{sfx('coin')}catch(e){}
 log('ev good',LL('🎉 Salaiset temppelibileet! Kolmekymmentä ihmistä, yksi aggregaatti ja kaiku, joka soitti mukana. Kukaan ei kerro tästä kenellekään, joten kaikki kuulevat siitä. +'+g+' fania.','🎉 Secret temple party! Thirty people, one generator and an echo that played along. Nobody tells anyone about it, so everyone hears about it. +'+g+' fans.'));save()}
KP_ACT.tppysakki=()=>kpTpPysakki();
KP_ACT.tpseppo=()=>kpTpSeppo();
KP_ACT.tpleiri=()=>kpTpLeiri();
KP_ACT.tpkallio=()=>kpTpKallio();
KP_ACT.tpranta=()=>kpWeekly('tpranta','🌊 '+LL('Kallioranta','Rocky shore'),LL('Silokallio laskeutuu mereen. Aallot loiskivat tasaisesti, ja kaukana näkyy saaristo. Täällä on helppo uskoa mihin tahansa saagaan.','Smooth rock slopes into the sea. The waves lap steadily and the archipelago is visible in the distance. Here it is easy to believe any saga.'),LL('Istu rantakalliolla','Sit on the shore rock'),'energy',6);
jReg(()=>{const a=[];try{if(!S||!kpOpen())return a;const t=kpTp();
 if(!t.h&&!t.k)a.push({id:'k70_tp',g:'maailma',e:'🪨',t:LL('Temppeli kallion alla','The temple under the rock'),d:LL('Porvoon linja-autoasemalta pääsee bussilla Sipoon metsäpysäkille. Siellä kuulemma kaivetaan Lemminkäisen temppeliä.','From Porvoo bus station a bus goes to the Sipoo forest stop. Rumour says people are digging for Lemminkäinen\'s Temple there.'),s:'rumor',p:2});
 else if(!t.t)a.push({id:'k70_tp',g:'maailma',e:'⛏️',t:'Lemminkäisen temppeli'/*nimi*/,d:LL('Kaiva Kuopan kahdentoista kanssa kerran viikossa. Jotain on pakko löytyä.','Dig with Kuopan kaksitoista once a week. Something has to turn up.'),s:'open',p:2,n:[t.k,5]});
 else if(!t.bb)a.push({id:'k70_tp',g:'maailma',e:'🕯️',t:LL('Kaikukammio','The echo chamber'),d:LL('Tunneli on auki. Kammion kaiku kaipaa bileitä.','The tunnel is open. The chamber echo longs for a party.'),s:'open',p:2})}catch(e){}return a});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k70_kirves',kp:1,e:'🪓',n:LL('Luonnonmuodostuma','Natural Formation'),d:LL('Löydä kirveenterä Lemminkäisen temppelin kaivauksilta.','Find the axe blade at the dig at Lemminkäinen\'s Temple.'),t:'s',c:()=>{try{return(S.kp.tp.k|0)>=4}catch(e){return false}}},
 {id:'k70_bileet',kp:1,e:'🕯️',n:LL('Tuhannen vuoden basso','Thousand-Year Bass'),d:LL('Järjestä salaiset bileet temppelin kaikukammiossa.','Throw a secret party in the temple echo chamber.'),t:'g',c:()=>{try{return !!S.kp.tp.bb}catch(e){return false}}}]);

// ---------- K71: Goan vihje ja temppelin viimeinen nuotioilta ----------
if(kpAuki())IA_GOSS.push(LL('"Viime talvena tällä rannalla istui suomalainen vanha mies, jota kutsuttiin Saagaksi. Hän puhui kalliosta Sipoon metsässä, jonka alla kaikuu tuhat vuotta vanha basso. Kuulemma Porvoosta pääsee bussilla lähelle."','"Last winter an old Finnish man everyone called Saaga sat on this beach. He talked about a rock in the Sipoo forest with a thousand-year-old bass echoing beneath it. Apparently you can get close by bus from Porvoo."'));
// viimeinen nuotioilta: kivilaattaa kosketettu 5 kertaa ja on täysikuun viikko
function kpTpFinOpt(){const t=kpTp();if(t.fin||(t.l|0)<5)return null;const moon=woK67Moon();
 return{t:'🌕 '+LL('Viimeinen nuotioilta','The last campfire night'),sub:moon?LL('−10 energiaa · +12 inspiraatiota · +20 fania (kerran)','−10 energy · +12 inspiration · +20 fans (once)'):LL('Seppo odottaa täysikuuta (viikko '+woK69MoonWk()+')','Seppo is waiting for the full moon (week '+woK69MoonWk()+')'),dis:!moon||S.energy<10,fn:()=>kpTpFin()}}
function kpTpFin(){const t=kpTp();if(t.fin||(t.l|0)<5||!woK67Moon()||S.energy<10)return;t.fin=1;S.energy=cl(S.energy-10);S.insp=cl(S.insp+12);const g=caFans(20);
 openDlg({title:'🌕 '+LL('Viimeinen nuotioilta','The last campfire night'),text:LL('Täysikuu nousee meren yltä. Kuopan kaksitoista istuu nuotiolla, ja Raili on keittänyt sienikeittoa. Saaga-Seppo kertoo saagan loppuun asti ensimmäistä kertaa. Kun hän lopettaa, kallion sisältä kuuluu yksi syvä isku. Kukaan ei sano mitään. Sitten kaikki nauravat yhtä aikaa.<br><br>”Ehkä se oli aalto”, Seppo sanoo. ”Ehkä ei.”','The full moon rises over the sea. Kuopan kaksitoista sit by the fire, and Raili has made mushroom soup. Saaga-Seppo tells the saga all the way to the end for the first time. When he finishes, one deep beat comes from inside the rock. Nobody says anything. Then everyone laughs at once.<br><br>“Maybe it was a wave,” Seppo says. “Maybe not.”')+'<br><br>'+LL('−10 energiaa, +12 inspiraatiota, +'+g+' fania.','−10 energy, +12 inspiration, +'+g+' fans.'),opts:[CLOSE]});save()}
{const f0=kpTpSeppo;KP_ACT.tpseppo=()=>{f0();const o=kpTpFinOpt();if(o&&dlg&&dlg.opts){dlg.opts.splice(dlg.opts.length-1,0,o);renderDlg()}}}
jReg(()=>{const a=[];try{if(!S||!kpAuki()||!S.kp||!S.kp.tp)return a;const t=kpTp();if(t.bb&&!t.fin)a.push({id:'k71_fin',g:'maailma',e:'🌕',t:LL('Viimeinen nuotioilta','The last campfire night'),d:LL('Kosketa kammion kivilaattaa viidesti ja palaa Saaga-Sepon nuotiolle täysikuun viikolla.','Touch the chamber stone slab five times and return to Saaga-Seppo\'s fire in a full moon week.'),s:'open',p:1,n:[Math.min(5,t.l|0),5]})}catch(e){}return a});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([{id:'k71_saaga',kp:1,e:'🌕',n:LL('Saagan loppu','End of the Saga'),d:LL('Kuuntele Saaga-Sepon viimeinen nuotioilta täysikuun alla.','Hear Saaga-Seppo\'s last campfire night under the full moon.'),t:'s',c:()=>{try{return !!S.kp.tp.fin}catch(e){return false}}}]);
