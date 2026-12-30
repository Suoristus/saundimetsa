// ================= mobile.js: mobiiliasettelu (ladataan meta.js:n jälkeen, ennen main.js:ää) =================
// Päälle kun laite on kosketuslaite (pointer:coarse), SETTINGS.touch==='on' tai osoitteessa ?mobile=1 (pois: ?mobile=0).
// Koko ruutu on pelialuetta: ei sivupalkkia. HUD on päällä kerroksena (#mb-ui): pikkuruudut (viikko, raha, energia, inspiraatio, krapula) + tavoite ylhäällä vasemmalla,
// muut tilastot ℹ️-laatikossa (vaakatasossa oikealta, pystytasossa alhaalta), mykistys/tauko/loki/koko näyttö ☰-valikossa oikealla ylhäällä.
// Maailmakartta (world.js) piirretään näytön kuvasuhteessa: canvas muutetaan koko näytön kokoiseksi ja world.js:n VW/VH/VZ kertovat näkymän (yksiköt) ja skaalan.
// Keikka (dj) täyttää ruudun ja toimii myös pystyssä (K94). Muissa canvas-näkymissä (bileet…) canvas on takaisin 800×520 ja sovitetaan ruutuun suhteet säilyttäen.
let MB=false,MB_LAND=false;
// K109: puhelimella pelataan kummin päin vain, vaaka on suositus. Kortti (#kaanna, saundimetsa.html) tulee hahmonluonnin jälkeen ('kyla') ja painokkaampana studiossa ('studio', kerran avausta kohti).
// Peli odottaa kortin ajan (window.MB_EHD, js/main.js). Kortti sulkeutuu napista tai kun puhelin kääntyy. sitten = mitä tehdään sulkemisen jälkeen.
let mbEhdK='',mbEhdS=null,mbEhdStu=false;
function mbEhdota(k,nimi,sitten){try{if(!MB||MB_LAND||window.MB_EHD||Math.min(innerWidth,innerHeight)>=600)return false;const e=$('kaanna'),q=s=>e.querySelector(s),st=k==='studio',can=djVoi();
  q('h2').textContent=st?LL('Studio toimii parhaiten vaakana','The studio works best in landscape'):LL('Kylä odottaa, ','The village awaits, ')+nimi+'!';
  q('p').textContent=st?LL('Käännä puhelin ennen kuin aloitat. Vaakana koko tahti näkyy yhdellä rivillä, ja biisin tekeminen on selvästi helpompaa.','Turn your phone before you start. In landscape the whole bar fits on one row, and making a track is much easier.'):LL('Vaakana näet enemmän metsää. Voit pelata myös pystyssä.','In landscape you see more of the forest. You can also play in portrait.');
  q('.kai').textContent=LL('Käännä vaakaan','Turn to landscape');q('.kai').hidden=!can;q('.silti').textContent=LL('Jatka pystyssä','Continue in portrait');
  q('small').textContent=can?'':LL('Käännä puhelin, niin kuva kääntyy. Jos ei käänny, ota pystylukitus pois päältä.','Turn your phone and the picture turns too. If it does not, switch off portrait lock.');
  e.classList.toggle('vahva',st);mbEhdK=k;mbEhdS=sitten||null;for(const n in KEYS)KEYS[n]=0;window.MB_EHD=true;document.body.classList.add('ehd');emit('ehdotus',k,'nahty');
  q('.kai').onclick=()=>{try{/** @type {any} */(window).LATAUS.lukko()}catch(x){}setTimeout(()=>mbEhdPois('ei-kaantynyt'),900)};q('.silti').onclick=()=>mbEhdPois('pysty');q(can?'.kai':'.silti').focus({preventScroll:true});return true}catch(e){return false}}
function mbEhdPois(miten){if(!window.MB_EHD)return;window.MB_EHD=false;try{document.body.classList.remove('ehd');/** @type {any} */(document.activeElement)?.blur?.()}catch(e){}const f=mbEhdS;mbEhdS=null;emit('ehdotus',mbEhdK,MB_LAND?'kaansi':miten);if(f)f()}
// K109: pystyssä sisätilat, bileet ja Intia näkyvät isona. 800×520-kuva on silloin ruutua leveämpi ja liukuu pelaajan mukana.
// mbVis() = kuvan näkyvä osa [vasen, oikea] kankaan yksiköissä: mittarit ja tekstit asetellaan sen mukaan. window.MB_FX = pelaajan paikka kuvassa (3D-näkymä kertoo).
let mbNakyy=[0,W];const mbVis=()=>mbNakyy,mbPan=()=>mbNakyy[1]-mbNakyy[0]<W-1;
on('screen',n=>{if(n==='studio'&&!mbEhdStu&&mbEhdota('studio'))mbEhdStu=true});
(function(){
 const q=(()=>{try{return new URLSearchParams(location.search).get('mobile')}catch(e){return null}})();
 const coarse=(()=>{try{return matchMedia('(pointer: coarse)').matches===true}catch(e){return false}})();
 const want=()=>q==='1'||(q!=='0'&&(SETTINGS.touch==='on'||(SETTINGS.touch!=='off'&&coarse)));
 try{MB=want()}catch(e){}
 const app=$('app'),stage=$('stage'),panel=$('panel'),logBox=$('log').parentNode,body=document.body;
 const el=(t,id,html,par)=>{const e=document.createElement(t);if(id)e.id=id;if(html)e.innerHTML=html;if(par)par.appendChild(e);return e};
 const ZL=1.25,ZP=1.6; // näkymän zoom: vaakatasossa 520/ZL yksikköä korkea, pystytasossa 800/ZP yksikköä leveä (isompi = lähempää)

 // --- päällyskerros: HUD-pikkuruudut, ☰-valikko, ℹ️-laatikko, opastus ---
 const ui=el('div','mb-ui'),bd=el('div','mb-bd',null,ui),hbox=el('div','mb-hbox',null,ui),row=el('div','mb-row',null,hbox),chips=el('div','mb-chips',null,row);
 const infoB=el('button','mb-infob','📊',row);infoB.setAttribute('aria-label',LL('Mittarit: mihin mikäkin vaikuttaa','Meters: what each one does'));infoB.title=LL('Mittarit','Meters');
 el('div','mb-vihje',LL('↻ Vaakana kuva on isompi','↻ The picture is bigger in landscape'),ui);
 const jB=el('button','mb-jb','📓',row);jB.setAttribute('aria-label',LL('Skenevihko','Scene Notebook'));jB.title=LL('Skenevihko','Scene Notebook');
 jB.onclick=()=>{jB.blur();try{if(typeof meAct==='function')meAct('journal')}catch(e){}};
 on('hud',()=>{try{const nc=typeof meJNewCount==='function'&&typeof meView!=='undefined'&&meView!=='journal'?meJNewCount():0;
  jB.classList.toggle('pulse',nc>0);jB.classList.toggle('has',nc>0);
  if(nc>0)jB.setAttribute('data-c',nc>9?'9+':String(nc));else jB.removeAttribute('data-c')}catch(e){}});
 const menuW=el('div','mb-menuw',null,ui),menuB=el('button','mb-menub','☰',menuW),menu=el('div','mb-menu',null,menuW);
 menuB.setAttribute('aria-label',LL('Valikko','Menu'));menuB.title=LL('Valikko','Menu');
 const drawer=el('div','mb-drawer','<div class="mb-dh"><b>📊 '+LL('Mittarit','Meters')+'</b><button class="mb-dx" aria-label="'+LL('Sulje','Close')+'">✕</button></div>',ui),dbody=el('div','mb-db',null,drawer),lista=el('div','al-mb',null,dbody);lista.addEventListener('click',alNappi); // mittarien selitykset: js/alku.js (K126)
 const openSt=(c,v)=>{body.classList.toggle(c,v)},closeAll=()=>{body.classList.remove('mb-menu','mb-info')};
 infoB.onclick=()=>{const v=!body.classList.contains('mb-info');closeAll();openSt('mb-info',v);infoB.blur();if(v){emit('teko','mittarit');alVihjePois();alPiirra()}};
 drawer.querySelector('.mb-dx').onclick=closeAll;
 menuB.onclick=()=>{const v=!body.classList.contains('mb-menu');closeAll();openSt('mb-menu',v);menuB.blur()};
 menu.addEventListener('click',()=>setTimeout(closeAll,0));
 bd.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();closeAll()});

 // --- rakenne: HUD, napit, tavoite ja opastus siirretään päällykerrokseen (alkuperäiset solmut, id:t säilyvät) ---
 const orig=[...app.children];let built=false;
 function build(){
  if(built)return;built=true;
  if(ui.parentNode!==body)body.appendChild(ui);
  dbody.appendChild($('hud'));
  const btns=$('me-btns'),goal=$('me-goal'),tut=$('me-tut');
  if(btns)menu.appendChild(btns);if(goal)hbox.appendChild(goal);if(tut)ui.appendChild(tut);
  logBox.id='mb-logbox';body.appendChild(logBox)}
 function unbuild(){
  if(!built)return;built=false;
  orig.forEach(e=>app.appendChild(e));closeAll()}

 // --- lisänapit (mykistys/tauko ovat meta.js:n #me-btns:ssä) ---
 const btns=$('me-btns');
 try{const mb=btns&&btns.querySelector('[data-a="mute"]'),pb=btns&&btns.querySelector('[data-a="pauseBtn"]');
  if(mb)mb.setAttribute('data-lbl',LL('Äänet','Sound'));if(pb)pb.setAttribute('data-lbl',LL('Tauko','Pause'))}catch(e){}
 const logB=el('button','mb-logb','📜',btns);logB.className='me-ib';logB.title=LL('Tapahtumaloki','Event log');logB.setAttribute('data-lbl',LL('Loki','Log'));
 logB.onclick=()=>{body.classList.toggle('mb-logopen');logB.blur()};
 let fsB=null;
 // Koko näyttö: toimii, kun selain sallii. Jos peli on toisen sivun sisällä tai iPhonessa, selain ei salli – silloin nappi kertoo, miten koko näyttöön pääsee.
 const standalone=(()=>{try{return matchMedia('(display-mode: fullscreen)').matches===true||matchMedia('(display-mode: standalone)').matches===true||navigator.standalone===true}catch(e){return false}})();
 const framed=(()=>{try{return window.top!==window}catch(e){return true}})();
 // Ohje näytetään vain omalle puhelimelle (iPhone tai Android), jotta se mahtuu matalalle vaakanäytölle.
 const ios=(()=>{try{return/iPhone|iPad|iPod/.test(navigator.userAgent)}catch(e){return false}})();
 const fsInfo=()=>{let o=$('mb-fsinfo');if(!o){o=el('div','mb-fsinfo','<div class="mb-fsbox"><h3>⛶ '+LL('Koko näyttö','Fullscreen')+'</h3><p>'+(framed?LL('Selain ei päästä sivun sisällä olevaa peliä koko näyttöön. Käännä puhelin vaakaan, niin näet enemmän.','The browser will not let a game inside a page go fullscreen. Turn your phone sideways to see more.'):LL('Tämä selain ei päästä peliä suoraan koko näyttöön. Kotinäytön kuvakkeesta se onnistuu:','This browser will not let the game go fullscreen directly. It works from a home screen icon:'))+'</p>'+(framed?'':'<ol>'+
   (ios?LL('<li>Paina selaimen Jaa-nappia.</li><li>Valitse <i>Lisää Koti-valikkoon</i>.</li>','<li>Tap the browser\'s Share button.</li><li>Choose <i>Add to Home Screen</i>.</li>'):LL('<li>Avaa selaimen ⋮-valikko.</li><li>Valitse <i>Lisää aloitusnäytölle</i> tai <i>Asenna sovellus</i>.</li>','<li>Open the browser\'s ⋮ menu.</li><li>Choose <i>Add to Home screen</i> or <i>Install app</i>.</li>'))+
   LL('<li>Käynnistä peli uudesta kuvakkeesta.</li></ol>','<li>Start the game from the new icon.</li></ol>'))+
   (ios&&!framed?LL('<p class="mb-dim">Kotinäytön pelillä on oma tallennuksensa. Jos olet jo pelannut, vie tallennus ensin täällä ja tuo se siellä kohdassa Tallennukset.</p>','<p class="mb-dim">The home screen game has its own save. If you have already played, first export your save here, then import it there under Saves.</p>'):'')+
   '<button class="main">'+LL('Selvä','Got it')+'</button></div>',body);
  o.querySelector('button').onclick=()=>{o.style.display='none'};o.addEventListener('click',e=>{if(e.target===o)o.style.display='none'})}o.style.display='flex'};
 try{if(!standalone){fsB=el('button','mb-fs','⛶',btns);fsB.className='me-ib';fsB.title=LL('Koko näyttö','Fullscreen');fsB.setAttribute('data-lbl',LL('Koko näyttö','Fullscreen'));
  const full=()=>{if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
   if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen){fsInfo();return}
   document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>fsInfo())};
  fsB.onclick=()=>{fsB.blur();full()};/** @type {any} */(window).mbFull=full}}catch(e){} // mbFull: sama toiminto alkuvalikossa (meta.js, K93)
 logBox.addEventListener('click',e=>{if(e.target===logBox)body.classList.remove('mb-logopen')});

 // --- osumamagneetti (K91): napautus, joka menee hieman ohi napista, osuu lähimpään nappiin. Oikea nappi voittaa aina, joten naapurit eivät varasta osumia. ---
 const MAG=18,near=(x,y)=>{let best=null,bd=MAG+.01,bx=0,by=0;
  document.querySelectorAll('button').forEach(b=>{if(b.disabled||b.classList.contains('cell')||b.classList.contains('st-sc'))return;const r=b.getBoundingClientRect();if(!(r.width>0&&r.height>0))return;
   const px=Math.max(r.left+2,Math.min(r.right-2,x)),py=Math.max(r.top+2,Math.min(r.bottom-2,y)),d=Math.hypot(x-px,y-py);if(d>=bd)return;
   const t=document.elementFromPoint(px,py);if(t!==b&&!b.contains(t))return;best=b;bd=d;bx=px;by=py});
  return best&&{b:best,x:bx,y:by}};
 let mag=null,magT=0;const magEv=(n,e)=>{try{mag.b.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:true,button:0,buttons:n==='pointerdown'?1:0,clientX:mag.x,clientY:mag.y}))}catch(x){}};
 try{addEventListener('pointerdown',e=>{if(mag&&e.isTrusted&&!e.isPrimary&&/** @type {any} */(e.target)?.closest?.('#trial-map,#trial-astra,#trial-stadi')){magEv('pointercancel',{pointerId:mag.id,pointerType:'touch'});mag=null} // toinen sormi kartalla = nipistys, ei napin painallus (K93)
   if(!MB||!e.isTrusted||e.button>0||!e.isPrimary)return;mag=null;const t=/** @type {any} */(e.target);
   if(!t||!t.closest||t.closest('button,select,input,textarea,a,label,[onclick],[role=button],.me-stick,.stg,.st-sub,.st-fc canvas'))return;
   const m=near(e.clientX,e.clientY);if(!m)return;mag={...m,id:e.pointerId,x0:e.clientX,y0:e.clientY};e.stopPropagation();magEv('pointerdown',e)},true);
  addEventListener('pointerup',e=>{const m=mag;if(!m||!e.isTrusted||e.pointerId!==m.id)return;e.stopPropagation();magEv('pointerup',e);mag=null;if(Math.hypot(e.clientX-m.x0,e.clientY-m.y0)>14)return;magT=Date.now();m.b.click()},true);
  addEventListener('pointercancel',e=>{if(mag&&e.isTrusted&&e.pointerId===mag.id){magEv('pointercancel',e);mag=null}},true);
  addEventListener('click',e=>{if(e.isTrusted&&Date.now()-magT<400){magT=0;e.stopPropagation();e.preventDefault()}},true)}catch(e){}

 // --- kartan pikanapit (M ja N) ---
 const ctx=el('div','mb-ctx','',stage);
 const mk=(t,lab,fn)=>{const b=el('button',null,t,ctx);b.setAttribute('aria-label',lab);b.title=lab;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!dlg)try{fn()}catch(x){}});return b};
 const ctxM=mk('🗺️',LL('Kartta ja pikamatka (M)','Map and fast travel (M)'),()=>{if(typeof woMap==='function')woMap()});
 const ctxN=mk(opIco(30),LL('Valitse, mihin opasnuoli osoittaa (N)','Choose where the guide arrow points (N)'),()=>opOpen(ctxN));ctxN.id='mb-op';
 // K14: game-icons-ikonit emojien tilalle kun ladattu (emoji-vara); päivittyy on('assets')
 const mbI=(n,px,emo)=>{let s='';try{s=asIcon(n,px)}catch(e){}return s||emo};
 function mbIcons(){try{infoB.innerHTML=mbI('sound-waves',18,'📊');jB.innerHTML=mbI('notebook',20,'📓');menuB.innerHTML=mbI('hamburger-menu',22,'☰');logB.innerHTML=mbI('open-book',20,'📜');if(fsB)fsB.innerHTML=mbI('expand',20,'⛶');
  ctxM.innerHTML=mbI('treasure-map',24,'🗺️');lastCh=null;hudSync()}catch(e){}}
 on('assets',k=>{if(k==='ico')mbIcons()});

 // --- HUD-pikkuruudut ja ℹ️-laatikko: rakennetaan HUD_STATS:sta, joten uudet tilastot tulevat laatikkoon automaattisesti ---
 // Aina näkyvät: viikko, raha, energia, inspiraatio (tunnistus funktion mukaan) sekä krapula (otsikon mukaan). Kaikki tilastot ovat lisäksi laatikossa (#hud).
 const CHIP=[HUD_STATS[0],HUD_STATS[1],HUD_STATS[3],HUD_STATS[4]],ICO=[['calendar','📅'],['treasure-map','💰'],['lightning-helix','⚡'],['star-formation','💡']],HG=/Krapula|Hangover/;
 const chipIco=i=>{let s='';try{s=asIcon(ICO[i][0],14)}catch(e){}return s||ICO[i][1]};
 const prev={};let lastCh=null,wasBad=false;
 function hudSync(){
  if(!MB||!S)return;
  let ch='',bad=false,chg=false;
  HUD_STATS.forEach(f=>{let a=null;try{a=f()}catch(e){}if(!a)return;
   const ci=CHIP.indexOf(f),m=/class="(lo|mid)"/.exec(stat(a[0],a[1],a[2])),cls=m?m[1]:'';
   if(ci>=0&&(ci<2||!alPiilo()||cls==='lo'||alNyt(String(a[0])))||HG.test(String(a[0]))){const b=a[2]!=null?Math.max(0,Math.min(100,+a[2]||0)):null;
    ch+='<span class="mb-chip '+cls+'" title="'+esc(String(a[0]).replace(/<[^>]*>/g,''))+'"><em>'+(ci>=0?chipIco(ci):'')+'</em><b>'+(ci>=0?'':a[0]+' ')+a[1]+'</b>'+(b!=null?'<u><i style="width:'+b+'%"></i></u>':'')+'</span>'}
   else{const k=String(a[0]),v=String(a[1]);if(prev[k]!=null&&prev[k]!==v)chg=true;prev[k]=v;if(cls==='lo')bad=true}});
  if(ch!==lastCh){lastCh=ch;chips.innerHTML=pxEmo(ch)}
  infoB.classList.toggle('bad',bad);
  if(chg||(bad&&!wasBad)){infoB.classList.remove('pulse');void infoB.offsetWidth;infoB.classList.add('pulse')}
  wasBad=bad}
 on('hud',hudSync);

 // --- tila ja skaalaus ---
 const rs=(w,h)=>{if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
 // maailmakartta: canvas = koko pelialue; VW×VH yksikköä näkyy, VZ = canvas-pikseliä per yksikkö
 // K14: työpöytä. Maailmanäkymässä (ikkuna ≥ 1000 px leveä) #app levenee (body.wide, max 1280 px) ja canvas täyttää sen: näkymä on 1/DESK_ZOOM-kertainen CSS-pikseleihin nähden eli karttaa näkyy enemmän,
 // ja canvasin pikselikoko = CSS-koko × min(devicePixelRatio,2) (terävä), VZ = canvas-pikseliä / maailmayksikkö. Muut näkymät: 800×520, korkeus rajattu ikkunaan ja keskitetty.
 const DESK_MIN=1000,DESK_ZOOM=1.1,DESK_DPR=2; // K53: terävämpi piirto (ennen 1,5)
 // K53: puhelimessa canvas seuraa näytön todellista tarkkuutta (dpr, enintään 3 tai kevennetyillä efekteillä 1,5), pikselibudjetti rajaa raskaimmat
 const MB_PXMAX=2.6e6,mbDpr=()=>{let d=+window.devicePixelRatio||1;try{if(SETTINGS.reduceFx)d=Math.min(d,1.5)}catch(e){}return Math.max(1,Math.min(3,d))};let deskOn=false;
 // deskCalc(sw,avail,dpr): stage-leveys ja käytettävissä oleva korkeus (CSS px) -> {w,h (CSS-koko), cw,ch (canvas-pikselit), VW,VH (yksiköt), VZ}; null jos leveys puuttuu
 function deskCalc(sw,avail,dpr,full){
  sw=Math.floor(+sw);if(!(sw>0))return null;
  const q=Math.max(1,Math.min(DESK_DPR,+dpr||1)),h=Math.max(360,Math.min(Math.floor(+avail)||0,full?1e5:Math.floor(sw*.75)));
  let vw=sw/DESK_ZOOM;try{if(typeof WO_W==='number'&&vw>WO_W)vw=WO_W}catch(e){}
  const cw=Math.round(sw*q),ch=Math.round(h*q),z=cw/vw;
  let vh=ch/z;try{if(typeof WO_H==='number'&&vh>WO_H)vh=WO_H}catch(e){}
  return{w:sw,h,cw,ch,VW:cw/z,VH:vh,VZ:z}}
 const mbWideS=s=>s==='world'||s==='kaupunki'||s==='valtaus'||s==='sisatila'; // K50: kaupunki käyttää kylän leveää näkymää
 const deskTop=()=>{try{return stage.getBoundingClientRect().top+(window.pageYOffset||0)}catch(e){return 120}};
 const PAN={inside:()=>window.MB_FX,party:()=>P&&PA_3D.iso?PA_3D.iso.point(P.x,P.y)[0]:W/2,intia:()=>window.MB_FX},panHal=()=>MB&&!MB_LAND&&!!PAN[screen]&&!PANELS[screen]&&!(String(screen)==='intia'&&(IA_G||iaT()?.hush));
 let panX=-1,panK=1,panW=0,panOn=false; // panOn = fit() on mitoittanut kuvan näin. Isolla tabletilla koko kuva mahtuu, eikä mbPan() silloin ole tosi (K114)
 function pan(dt){if(panOn!==panHal()&&stage.clientWidth>0)fit();if(!mbPan())return;const m=W*panK-panW,f=+PAN[screen]?.(),t=Math.max(0,Math.min(m,(f>0||f<0?f:W/2)*panK-panW/2));
  panX=panX<0||Math.abs(t-panX)>panW?t:panX+(t-panX)*(1-Math.exp(-6*dt));const x=Math.round(panX);stage.style.left=-x+'px';stage.style.setProperty('--mbVas',x+'px');stage.style.setProperty('--mbOik',Math.round(m)-x+'px');mbNakyy=[x/panK,(x+panW)/panK]}
 function fit(){
  if(panOn||mbPan()||stage.style.left){stage.style.width=stage.style.left=cv.style.top='';mbNakyy=[0,W]}panOn=false;
  if(!MB){
   const iw=window.innerWidth||0,ih=window.innerHeight||0,hu=typeof huOn!=='undefined'&&huOn,wide=mbWideS(screen)&&!PANELS[screen]&&(hu||iw>=DESK_MIN); // K79: hu = palkki on pelikuvan päällä (hud.js)
   // K15: valikko auki (body.me-open → overflow:hidden poistaa vierityspalkin): leveyttä ei mitata, ettei canvas jää palkin verran liian leveäksi; meta.js kutsuu mbFit():iä valikon sulkeuduttua
   if(wide===deskOn&&body.classList.contains('me-open')===true&&(!wide||cv.style.width!==''))return;
   if(wide!==deskOn){deskOn=wide;body.classList.toggle('wide',wide)}
   if(wide){const r=hu?deskCalc(stage.clientWidth,stage.clientHeight,window.devicePixelRatio,true):deskCalc(stage.clientWidth,ih-deskTop()-76,window.devicePixelRatio);
    if(r){VZ=r.VZ;VW=r.VW;VH=r.VH;woTopL=woTopR=0;rs(r.cw,r.ch);cv.style.width=r.w+'px';cv.style.height=r.h+'px';return}}
   cv.style.width=cv.style.height='';rs(W,H);VW=W;VH=H;VZ=1;woTopL=woTopR=0;
   if(hu){const k=Math.min(stage.clientWidth/W,(stage.clientHeight-HU_TOP-Math.max(HU_BOT,(+$('help').offsetHeight||0)+8))/H);if(k>0)cv.style.width=Math.floor(W*k)+'px';return}
   // matala ikkuna: 800×520-näkymä ei saa venyä ikkunaa korkeammaksi (keskitetään); ei kosketa kapeaan ikkunaan tai kun leveys puuttuu
   try{const sw=stage.clientWidth,k=Math.floor((ih-deskTop()-76)*W/H);if(sw>0&&ih>0&&k>=560&&k<sw-2)cv.style.width=k+'px'}catch(e){}
   return}
  if(deskOn){deskOn=false;body.classList.remove('wide')}
  const sw=stage.clientWidth,sh=stage.clientHeight;if(!(sw>0&&sh>0))return;
  if(mbWideS(screen)){
   let vw,vh;
   if(sw>=sh){vh=H/ZL;vw=vh*sw/sh}else{vw=W/ZP;vh=vw*sh/sw}
   if(vh>WO_H){vh=WO_H;vw=vh*sw/sh}if(vw>WO_W){vw=WO_W;vh=vw*sh/sw}
   let cw=Math.round(Math.max(vw*(sw>=sh?1.3:1.15),sw*mbDpr()));const k=cw*cw*sh/sw>MB_PXMAX?Math.sqrt(MB_PXMAX*sw/sh)/cw:1;cw=Math.round(cw*k);
   const z=cw/vw,ch=Math.round(vh*z);
   VZ=z;VW=cw/z;VH=ch/z;rs(cw,ch);cv.style.width=sw+'px';cv.style.height=sh+'px'}
  else if(/** @type {any} */(screen)==='dj'){const z=Math.min(2,mbDpr());VW=sw;VH=sh;VZ=z;woTopL=woTopR=0;rs(Math.round(sw*z),Math.round(sh*z));cv.style.width=sw+'px';cv.style.height=sh+'px'} // K94: keikka täyttää ruudun, yksikkö = CSS-pikseli (js/dj.js djLayout)
  else if(panHal()){panOn=true;VW=W;VH=H;VZ=1;woTopL=woTopR=0;rs(W,H);panW=sw;panK=Math.max(sw/W,Math.min(1.1,sh*.66/H));panX=-1;stage.style.width=Math.floor(W*panK)+'px';cv.style.width=Math.floor(W*panK)+'px';cv.style.height=Math.floor(H*panK)+'px';cv.style.top='44%';mbNakyy=[0,sw/panK];pan(0)}
  else{VW=W;VH=H;VZ=1;woTopL=woTopR=0;rs(W,H);const k=Math.min(sw/W,sh/H);cv.style.width=Math.floor(W*k)+'px';cv.style.height=Math.floor(H*k)+'px'}
  layout()}
 // HUD-kerroksen mitat -> world.js:lle (yksikköinä): piirtotekstit ja minikartta alkavat HUD-laatikon alta, ☰ siirtyy minikartan viereen
 function layout(){
  if(!MB)return;
  // K16: paneelinäkymissä (studio) sisältö alkaa HUD-rivin (📊, 📓, tavoite) alta ja päättyy opastuslaatikon yläpuolelle
  try{const pn=$('panel');if(pn){if(body.classList.contains('mb-pn')){const ab=$('app').getBoundingClientRect().top,hb=hbox.offsetHeight?hbox.getBoundingClientRect().bottom-ab:36;
   const vh=e=>e&&e.offsetHeight&&getComputedStyle(e).display!=='none'?e.offsetHeight+12:6; // opastus tai ensikerran vihje alareunassa
   const t=(body.classList.contains('mb-s-studio')?0:Math.max(44,Math.round(hb+8)))+'px',b=Math.max(vh($('me-tut')),vh($('me-hint')),typeof stOpVara==='function'?stOpVara():0)+'px';if(pn.style.paddingTop!==t)pn.style.paddingTop=t;if(pn.style.paddingBottom!==b)pn.style.paddingBottom=b}
   else if(pn.style.paddingTop||pn.style.paddingBottom){pn.style.paddingTop='';pn.style.paddingBottom=''}}}catch(e){}
  if(screen!=='world'||!(VW>0)||!cv.clientWidth){woTopL=woTopR=0;ui.style.setProperty('--mbR','6px');return}
  const cpu=cv.clientWidth/VW,bot=hbox.getBoundingClientRect().bottom-cv.getBoundingClientRect().top;
  woTopL=hbox.offsetHeight?Math.max(0,Math.round((bot+4)/cpu-8)):0;woTopR=0;
  // Jätä kartan nimikylteille vain ohjaimista ja opastuksesta vapaa alue.
  const tip=$('me-tut'),gap=MB_LAND?8:184;
  woBottom=(tip&&tip.offsetHeight?tip.offsetHeight+gap:MB_LAND?0:146)/cpu;
  ui.style.setProperty('--mbR','6px');
  try{body.style.setProperty('--mbHud',Math.max(0,Math.round(hbox.getBoundingClientRect().bottom))+'px')}catch(e){}} // toastit alkavat HUD-laatikon alta (pysty)
 function apply(){
  const on=want();MB=on;
  MB_LAND=on&&(window.innerWidth||0)>(window.innerHeight||0);
  body.classList.toggle('mob',on);body.classList.toggle('mb-land',MB_LAND);body.classList.toggle('mb-port',on&&!MB_LAND);body.classList.toggle('mb-ei',!on);if(!on||MB_LAND)mbEhdPois('kaansi');
  if(typeof huSync==='function'&&!on){unbuild();huSync()}
  if(on){if(typeof huSync==='function')huSync();build();try{if(!mePad.seen&&SETTINGS.touch!=='off'){mePad.seen=true;meSync()}}catch(e){}}else{unbuild();body.classList.remove('mb-logopen')}
  last='';sync();try{if(typeof meTutSync==='function')meTutSync()}catch(e){}hudSync();fit();requestAnimationFrame(fit)}
 let last='',lt=0;
 function sync(){
  const pn=!!PANELS[screen],canvas=!pn;
  const st=[MB,screen,!!dlg,canvas].join();if(st===last)return;last=st;
  body.className=body.className.replace(/\bmb-s-\S+/g,'').trim();body.classList.add('mb-s-'+screen);body.classList.toggle('mb-pn',MB&&pn);body.classList.toggle('mb-dlg',MB&&!!dlg);body.classList.toggle('mb-suuri',panHal());
  if(typeof huSync==='function')huSync();
  ctx.style.display=MB&&screen==='world'&&!dlg?'flex':'none';
  closeAll();fit();requestAnimationFrame(fit)}
 addEventListener('resize',apply);
 on('hud',()=>{if(deskOn&&!MB&&!(typeof huOn!=='undefined'&&huOn))fit()}); // työpöydän laaja näkymä: HUD:n korkeus voi muuttua -> canvasin korkeus mukaan
 try{window.mbFit=fit;window.mbDeskCalc=deskCalc;window.mbStage=stage;window.mbBody=body}catch(e){} // testit
 try{window.screen.orientation&&window.screen.orientation.addEventListener('change',()=>setTimeout(apply,120))}catch(e){}
 on('screen',sync);on('frame',dt=>{sync();if(MB)pan(dt);lt+=dt;if(lt>.25){lt=0;layout()}});on('ready',apply);
 // asetus "Kosketusohjain" vaikuttaa myös asetteluun
 const ms=typeof meSet==='function'?meSet:null;
 if(ms)window.meSet=function(k,v){const r=ms.apply(this,arguments);if(k==='touch')apply();return r};

 // --- iOS/Android: äänen herätys ensimmäisellä kosketuksella, tuplanapautuszoomin esto ---
 const wake=()=>{if(typeof ac!=='undefined')acWake(ac)};
 addEventListener('touchend',wake,{passive:true});addEventListener('pointerup',wake,{passive:true});
 let lastT=0;stage.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<320&&e.cancelable)e.preventDefault();lastT=n},{passive:false});

 // --- asennettava sovellus (vain https/localhost) ---
 try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}))}catch(e){}

 addCss(`html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
#mb-ui{display:none}select option{background:#1d1640;color:#fff4dc}select option:disabled{color:#9a90bd}
/* K91: näkyvää nappia isommat osuma-alueet */
body.mob .me-act::after{content:'';position:absolute;inset:-18px -14px -18px -22px;border-radius:50%}body.mob .me-stick::before{content:'';position:absolute;inset:-46px -46px -14px -14px}
body.mob :is(#mb-menub,#mb-ctx button)::after{content:'';position:absolute;inset:-4px -10px}body.mob #mb-ctx button{position:relative}body.mob #mb-menub{position:relative}body.mob #mb-menub::after{inset:-8px -8px -8px -12px}
body.mob{-webkit-tap-highlight-color:transparent;overscroll-behavior:none;touch-action:manipulation}
body.mob #stage{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.mob h1,body.mob #help{display:none!important}
html:has(body.mob){height:100%;overflow:hidden}body.mob{height:100%;overflow:hidden;min-height:0}
/* koko ruutu pelialueena: #app kiinni näkymään, turva-alueet reunuksina */
body.mob #app{position:fixed;inset:0;max-width:none;margin:0;display:flex;flex-direction:column;overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
body.mob #stage{flex:1;min-height:0;margin:0}
body.mob #stage canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:0;border-radius:0}
body.mob:not(.mb-s-world) #stage canvas{border-radius:8px}
body.mob #panel{flex:1;min-height:0;overflow:auto;margin:0;padding:44px 6px 6px;-webkit-overflow-scrolling:touch}
body.mob .me-ib{min-height:44px;min-width:44px;padding:2px 6px}
body.mob .me-box a{padding:12px 3px} /* tekijälinkit: isompi napautusalue (inline-padding ei muuta rivitystä) */
body.mob .cr-sw{width:44px;height:44px;min-height:44px!important}
body.mob #mb-ctx button:focus-visible,body.mob .me-act:focus-visible{outline:3px solid var(--g);outline-offset:2px}
body.mob .stat{padding:3px 6px;border-radius:7px}
body.mob .stat span{font-size:10px}body.mob .stat b{font-size:13px;line-height:1.25}
body.mob .bar{height:3px;margin-top:2px}
body.mob #dlg{--dp:11px;position:fixed;width:min(460px,calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom));z-index:50}
/* dialogin ollessa auki #app (pinoamiskonteksti) nostetaan HUD-kerroksen ja ilmoitusten (toastit) päälle, ettei mikään peitä otsikkoa tai nappeja; menu-overlay (me-open) pysyy päällimmäisenä */
body.mob.mb-dlg:not(.me-open) #app{z-index:101}
body.mob.mb-dlg:not(.me-open) #dlg.dlg-fix{z-index:102} /* paneelinäkymän dialogi on bodyssa, ei #app:n sisällä */
body.mob.mb-dlg:not(.me-open) #me-toasts{z-index:100}
body.mob #dlg h3{font-size:15px}body.mob #dlg p{font-size:14px}
body.mob #dlg button{padding:8px 12px;margin-top:5px;min-height:44px}
body.mob #dlg button .k{display:none}
body.mob #dlg button small{font-size:12.5px}
body.mob #dlg img.kv{width:calc(56px*var(--fk,1));height:calc(56px*var(--fk,1));margin:0 9px 3px 0}body.mob #dlg img.kvs{width:30px;height:30px;margin:-3px 7px -3px 0}
@media (max-height:430px){body.mob #dlg img.kv{width:calc(46px*var(--fk,1));height:calc(46px*var(--fk,1))}body.mob #dlg p{font-size:13px;margin-bottom:6px}body.mob #dlg h3{font-size:14px}body.mob #dlg button{margin-top:4px;padding:6px 10px}}
/* loki: liukuva paneeli */
body:not(.mob) #mb-logb{display:none}
body.mob #mb-logbox{display:block;position:fixed;left:0;right:0;bottom:0;z-index:40;margin:0;border-radius:12px 12px 0 0;max-height:45dvh;overflow:auto;transform:translateY(105%);transition:transform .2s;padding-bottom:max(12px,env(safe-area-inset-bottom))}
body.mob.mb-logopen #mb-logbox{transform:none;box-shadow:0 -8px 30px #000}
body.mob #mb-logbox .log{max-height:none}
body.mb-logopen #mb-logb{border-color:var(--g)}
/* päällyskerros */
body.mob #mb-ui{display:block;position:fixed;z-index:5;left:env(safe-area-inset-left);right:env(safe-area-inset-right);top:env(safe-area-inset-top);bottom:env(safe-area-inset-bottom);pointer-events:none;--mbR:6px}
#mb-ui>*{pointer-events:auto}
#mb-bd{display:none;position:fixed;inset:0;z-index:1}body.mb-menu #mb-bd,body.mb-info #mb-bd{display:block}
#mb-hbox{position:absolute;left:6px;top:6px;z-index:2;max-width:calc(100% - var(--mbR) - 52px);display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none!important}
#mb-row{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start;pointer-events:none}#mb-chips{display:contents}
body.mob:not(.mb-s-world):not(.mb-pn) #mb-hbox{display:none}
body.mb-pn #me-goal{display:none!important}
.mb-chip{display:inline-flex;align-items:center;gap:4px;background:rgba(20,14,40,.7);border-radius:8px;padding:3px 7px;font-size:11.5px;line-height:1.25;white-space:nowrap;color:var(--txt)}
.mb-chip em{display:inline-flex;font-style:normal;font-size:11px;color:var(--g)}.mb-chip em .gi{display:block}.mb-chip b{font-family:var(--fr,system-ui,sans-serif);font-weight:700;font-size:12px;letter-spacing:0}
#mb-infob,#mb-menub,#mb-ui .me-ib,#mb-ctx button{display:flex;align-items:center;justify-content:center}#mb-infob .gi,#mb-menub .gi,#mb-ctx .gi{display:block}
.mb-dh b{font-family:var(--fr,system-ui,sans-serif);font-weight:700;letter-spacing:.2px}
.mb-chip u{display:block;width:26px;height:4px;background:rgba(0,0,0,.55);border-radius:3px;overflow:hidden;text-decoration:none}
.mb-chip u i{display:block;height:100%;background:var(--g)}
.mb-chip.mid u i{background:var(--o)}.mb-chip.lo u i{background:var(--r)}.mb-chip.mid b{color:var(--o)}.mb-chip.lo b{color:var(--r)}
body.mob #me-goal{background:rgba(20,14,40,.7);border-radius:8px;padding:2px 7px;margin:0;min-height:0;font-size:11px;line-height:1.3;gap:5px;color:var(--dim)}
#mb-infob{pointer-events:auto;width:44px;height:44px;min-height:0;padding:0;border-radius:50%;text-align:center;font-size:14px;line-height:1;background:rgba(20,14,40,.7);border:2px solid rgba(255,255,255,.35)}
#mb-infob.bad{border-color:var(--r)}
/* #mb-hbox ja #mb-row ovat pointer-events:none -> lapsinapit tarvitsevat oman auto-arvon (muuten napautus menee kankaalle); napautusalue vähintään 44 px */
#mb-jb,#me-goal .me-jnew,#me-goal .me-go{pointer-events:auto}
#mb-jb{position:relative;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1;background:rgba(20,14,40,.7);border:2px solid rgba(255,255,255,.35)}
#mb-jb .gi{display:block}
#mb-jb.pulse{animation:mbPulse .7s 3}
#mb-jb.has{border-color:var(--o)}
#mb-jb.has::after{content:attr(data-c);position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:9px;background:var(--o);color:#120d24;font:700 10px/16px system-ui,sans-serif;text-align:center}
#mb-infob{position:relative;margin:0}#mb-infob::after{content:'';position:absolute;inset:-7px}
body.mob #me-goal .me-jnew{min-height:44px;padding-top:0;padding-bottom:0;margin-top:-6px;margin-bottom:-6px}
@keyframes mbPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,179,71,0)}50%{box-shadow:0 0 0 7px rgba(255,179,71,.6)}}
#mb-infob.pulse{animation:mbPulse .7s 3}
body.mb-info #mb-infob{border-color:var(--g)}
/* ☰-valikko */
#mb-menuw{position:absolute;top:6px;right:var(--mbR);z-index:3}
#mb-menub{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;text-align:center;font-size:20px;line-height:1;background:rgba(20,14,40,.7);border:2px solid rgba(255,255,255,.35)}
body.mb-menu #mb-menub{border-color:var(--g)}
#mb-menu{display:none;position:absolute;top:calc(100% + 6px);right:0;background:rgba(20,14,40,.95);border:1px solid var(--line);border-radius:12px;padding:6px}
body.mb-menu #mb-menu{display:block}
body.mob #me-btns{position:static;display:flex;flex-direction:column;gap:6px}
body.mob #me-btns .me-jb{display:none}
body.mob #me-btns .me-ib{width:auto;min-width:138px;padding:0 12px;gap:8px;justify-content:flex-start}
body.mob #me-btns .me-ib::after{content:attr(data-lbl);font-size:13px;font-weight:600;white-space:nowrap}
/* ℹ️-laatikko */
#mb-drawer{position:absolute;z-index:4;background:rgba(20,14,40,.94);border:1px solid var(--line);overflow:auto;visibility:hidden;transition:transform .2s,visibility .2s;padding:8px}
body.mb-info #mb-drawer{visibility:visible;transform:none!important}
.mb-dh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;color:var(--g)}
.mb-dx{width:44px;height:44px;min-height:0;padding:0;text-align:center;margin:-6px 0}
#mb-drawer #hud .stats{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:0}
#mb-drawer .stat{min-width:0}
/* opastus päällä */
body.mob #me-tut{position:absolute;z-index:2;margin:0;font-size:12px;padding:6px 8px;flex-wrap:wrap;gap:6px;background:linear-gradient(90deg,rgba(40,80,35,.94),rgba(70,30,100,.94))}body.mob #me-tut>div{flex-basis:100%}
body.mb-pn #me-tut{left:8px;right:8px;bottom:6px}
body.mob:not(.mb-s-world):not(.mb-pn) #me-tut,body.mb-dlg #me-tut{display:none!important}
body.mob .me-tn{font-size:10.5px}
/* kartan pikanapit */
#mb-ctx{display:none;position:absolute;right:10px;bottom:96px;flex-direction:column;gap:8px;z-index:4}
#mb-ctx button{width:48px;height:48px;border-radius:50%;padding:0;text-align:center;font-size:20px;background:rgba(20,14,40,.45);border:2px solid rgba(255,255,255,.35);touch-action:none}
/* DJ-setissä ohjainsauva ei peitä kaistoja; bileissä sauva repun yläpuolella */
body.mob.mb-s-dj #me-pad{display:none!important}
body.mob.mb-s-dj :is(#stage,#trial-gig,#stage canvas){border:0;border-radius:0}
body.mob.mb-s-dj #me-toasts{left:50%;right:auto;transform:translateX(-50%);align-items:center;opacity:.9}body.mb-land.mb-s-dj #me-toasts{top:4px;max-width:44vw}body.mb-port.mb-s-dj #me-toasts{top:calc(128px + env(safe-area-inset-top));max-width:86vw}
body.mob.mb-s-party .me-stick{bottom:22%}
/* vaakataso */
body.mb-land #mb-ctx{bottom:104px;right:14px}
body.mb-land .me-stick{width:112px;height:112px}body.mb-land .me-act{width:74px;height:74px}
body.mb-land #mb-drawer{top:0;bottom:0;right:0;width:clamp(210px,30%,300px);border-width:0 0 0 1px;transform:translateX(105%)}
body.mb-land #me-tut{left:134px;right:116px;bottom:8px}
body.mb-land #panel{padding:44px 6px 6px}
body.mb-land #me-toasts{left:calc(50% + 6px);right:auto;transform:none;align-items:flex-start;max-width:min(250px,calc(50vw - 160px))} /* ei peitä HUD-sirujen/📓-napin eikä minikartan väliä */
/* pystytaso */
body.mb-port .me-stick,body.mb-port.mb-s-party .me-stick{bottom:14px;width:118px;height:118px}body.mb-port .me-act{bottom:30px;width:76px;height:76px}body.mb-port #mb-ctx{flex-direction:row;right:auto;left:50%;transform:translateX(-50%);bottom:48px}
body.mb-port #me-pad::before{content:'';position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(rgba(10,7,22,0),rgba(10,7,22,.6) 45%)}
body.mb-port.mb-s-dj #me-pad::before{display:none}
body.mb-port.mb-suuri #me-pad{left:var(--mbVas,0);right:var(--mbOik,0)}body.mb-port.mb-suuri #me-toasts{top:calc(8px + env(safe-area-inset-top));max-width:calc(100vw - 72px)}
body.mob #me-goal.pieni{background:none!important;box-shadow:none!important;padding:0}body.mob #me-goal.pieni .me-go{min-height:44px;padding:4px 13px;border-radius:13px}body.mob #me-goal .me-jnew{display:none!important}body.mb-port #me-goal{align-items:center;padding:5px 5px 5px 9px;font-size:13px}body.mb-port #me-goal .me-go{min-height:44px;padding:4px 12px}
/* K109: pienenä näkyvissä paikoissa muistutus vaa'asta */
#mb-vihje{display:none;position:absolute;left:0;right:0;top:calc(50% - 32.5vw - 46px);text-align:center;color:#cfd0ee;font-size:14px;pointer-events:none}body.mb-port:not(.mb-s-world):not(.mb-s-dj):not(.mb-pn):not(.mb-dlg):not(.mb-suuri):not(.mb-s-kaupunki):not(.mb-s-valtaus):not(.mb-s-sisatila) #mb-vihje{display:block}
body.mb-port #mb-drawer{left:8px;right:8px;bottom:164px;max-height:50%;border-radius:12px;transform:translateY(120%)}
body.mb-port #mb-drawer #hud .stats{grid-template-columns:repeat(3,1fr)}
body.mb-port #me-tut{left:8px;right:8px;bottom:184px}
body.mb-port.mb-pn #me-tut{bottom:6px}
/* K121: pystykylässä opastus ei ole laatikko, vaan läpikuultava tausta seuraa tekstin rivejä (.me-tb = pelkkä tausta). Kartta näkyy ja sitä voi napauttaa muualta kuin napista. */
body.mob.mb-port.mb-s-world:not(.mb-pn) #me-tut{display:block;background:none;border:0;box-shadow:none;padding:0;max-height:none;overflow:visible;pointer-events:none;line-height:1.5;text-shadow:0 1px 2px #000c}
body.mb-port.mb-s-world:not(.mb-pn) #me-tut .me-tn{display:table;background:#180f2bb8;border-color:#9dffba66;margin:0 0 3px}
body.mb-port.mb-s-world:not(.mb-pn) #me-tut>div{position:relative}
body.mb-port.mb-s-world:not(.mb-pn) :is(.me-tx,.me-tb>span){position:relative;border-radius:8px;padding:3px 7px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
body.mb-port.mb-s-world:not(.mb-pn) .me-tb{display:block;position:absolute;inset:0;font-style:normal;opacity:.72;color:transparent;text-shadow:none}
body.mb-port.mb-s-world:not(.mb-pn) .me-tb>span{background:#180f2b}
body.mb-port.mb-s-world:not(.mb-pn) .me-tb :is(img,svg,canvas,.gi){visibility:hidden}
body.mob.mb-port.mb-s-world:not(.mb-pn) #me-tut button{pointer-events:auto;min-height:44px;margin:0;padding:0 11px;font-size:12px;background:#251b48cc;background-clip:padding-box;border:6px solid transparent;border-left-width:0;border-radius:16px;box-shadow:none;text-shadow:inherit}
body.mb-port #me-toasts{top:calc(var(--mbHud,90px) + 6px);right:auto;left:calc(8px + env(safe-area-inset-left));max-width:calc(100vw - 146px - env(safe-area-inset-left) - env(safe-area-inset-right))}
body.mb-port.mb-s-world #me-toasts{top:calc(var(--mbHud,90px) + 38px)}
body.mb-land #me-toasts{top:calc(58px + env(safe-area-inset-top))}
body.mb-land.mb-s-world #me-toasts,body.mb-land.mb-pn #me-toasts{top:calc(var(--mbHud,90px) + 6px)}
body.mob #me-tut{max-height:42dvh;overflow:auto}
body.mob .me-toast.ach{padding-right:32px}
body.mob.mb-land #me-tut{display:grid;grid-template-columns:1fr auto;gap:4px 10px;max-height:34dvh}
body.mob.mb-land #me-tut .me-tn{justify-self:start}
body.mob.mb-land #me-tut>div{grid-column:1}
body.mob.mb-land #me-tut button{grid-column:2;grid-row:1/3;max-width:128px}
body.mob.mb-s-studio #me-tut{grid-template-columns:auto 1fr auto;align-items:center;left:104px;right:8px;bottom:4px;padding:3px 6px;line-height:1.3}body.mob.mb-s-studio #me-tut>div{grid-column:2}body.mob.mb-s-studio #me-tut button{grid-column:3;grid-row:1}
body.mob.mb-port.mb-s-studio #me-tut{left:4px;right:4px;grid-template-columns:1fr auto}body.mob.mb-port.mb-s-studio #me-tut .me-tn{grid-column:1/-1;justify-self:start}body.mob.mb-port.mb-s-studio #me-tut>div{grid-column:1}body.mob.mb-port.mb-s-studio #me-tut button{grid-column:2;grid-row:2}body.mob.mb-port.mb-s-studio #me-tut:not([style*="none"]){display:grid!important}body.mb-port.mb-s-studio #me-toasts{top:auto;bottom:96px}body.mb-port.mb-s-studio:has(#st-op) #me-toasts{top:58px;bottom:auto}
body.mob.mb-land #me-hint{flex-wrap:nowrap;background:#180f2bf7}
body.mob.mb-land #me-hint>div{flex:1}
body.mob.mb-land:not(.mb-pn) #me-hint{bottom:calc(38px + env(safe-area-inset-bottom))}
body.mob #me-toasts{gap:4px}body.mob .me-toast{padding:5px 8px;gap:6px;border-radius:9px;font-size:12px}body.mob .me-te{font-size:18px}body.mob .me-toast i{display:none}
body.mob:not(.mb-port):not(.mb-land) #me-toasts{top:max(4px,env(safe-area-inset-top));right:max(4px,env(safe-area-inset-right));max-width:min(230px,45vw)}
/* K14: työpöydän laaja maailmanäkymä (fit()): #app levenee, canvas keskitetään; muut näkymät 800×520 keskellä */
body.wide #app{max-width:1280px}
body:not(.mob) canvas{margin:0 auto}
#mb-fsinfo{display:none;position:fixed;inset:0;z-index:200;background:rgba(10,7,22,.88);align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px}
.mb-fsbox{background:var(--panel);border:1px solid var(--g);border-radius:12px;padding:14px 16px;max-width:460px;max-height:100%;overflow:auto;font-size:14px}
.mb-fsbox h3{margin:0 0 8px}.mb-fsbox p{margin:0 0 8px}.mb-fsbox ol{margin:0 0 8px;padding-left:20px}.mb-fsbox li{margin-bottom:6px}.mb-dim{color:var(--dim);font-size:13px}.mb-fsbox button{width:100%;text-align:center}
/* Samat pyöristetyt kortit kuin 3D-valikoissa. Ohjaussauva säilyy pyöreänä. */
body.mob :is(#mb-menu,#mb-drawer,#mb-logbox,.mb-fsbox,#me-tut,#me-goal,.me-toast,.stat,.mb-chip,.mb-chip u,#mb-menu button,#me-tut button,#me-goal button,#mb-menub,#mb-jb,#mb-infob,#mb-ctx button){border-radius:11px}
body.mob :is(#mb-menu,.mb-fsbox,#me-tut){background:#180f2bf2;box-shadow:inset 0 1px 0 #ffffff1f,0 6px 20px #0008}
body.mob :is(#mb-menu button,#me-tut button,#mb-menub,#mb-ctx button){background:linear-gradient(180deg,#3a2c66e8,#251b48e8);box-shadow:inset 0 1px 0 #ffffff2b,0 2px 6px #0006;color:#fff4dc;border-color:#7b66b0}
body.mob #mb-menu button:active,body.mob #mb-ctx button:active{background:#183d37;border-color:#94ea77}
body.mob .mb-chip{box-shadow:inset 0 1px 0 #ffffff1a;background:#1c1438de}
`);
})();
