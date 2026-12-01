// ================= mobile.js: mobiiliasettelu (ladataan meta.js:n jälkeen, ennen main.js:ää) =================
// Päälle kun laite on kosketuslaite (pointer:coarse), SETTINGS.touch==='on' tai osoitteessa ?mobile=1 (pois: ?mobile=0).
// Koko ruutu on pelialuetta: ei sivupalkkia. HUD on päällä kerroksena (#mb-ui): pikkuruudut (viikko, raha, energia, inspiraatio, krapula) + tavoite ylhäällä vasemmalla,
// muut tilastot ℹ️-laatikossa (vaakatasossa oikealta, pystytasossa alhaalta), mykistys/tauko/loki/koko näyttö ☰-valikossa oikealla ylhäällä.
// Maailmakartta (world.js) piirretään näytön kuvasuhteessa: canvas muutetaan koko näytön kokoiseksi ja world.js:n VW/VH/VZ kertovat näkymän (yksiköt) ja skaalan.
// Muissa canvas-näkymissä (bileet, DJ…) canvas on takaisin 800×520 ja sovitetaan ruutuun suhteet säilyttäen.
let MB=false,MB_LAND=false;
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
 const infoB=el('button','mb-infob','📊',row);infoB.setAttribute('aria-label',LL('Tilastot','Stats'));infoB.title=LL('Tilastot','Stats');
 const jB=el('button','mb-jb','📓',row);jB.setAttribute('aria-label',LL('Skenevihko','Scene Notebook'));jB.title=LL('Skenevihko','Scene Notebook');
 jB.style.cssText='min-width:44px;min-height:44px';jB.onclick=()=>{jB.blur();try{if(typeof meAct==='function')meAct('journal')}catch(e){}};
 on('hud',()=>{try{jB.classList.toggle('pulse',typeof meJNewCount==='function'&&meJNewCount()>0&&typeof meView!=='undefined'&&meView!=='journal')}catch(e){}});
 const menuW=el('div','mb-menuw',null,ui),menuB=el('button','mb-menub','☰',menuW),menu=el('div','mb-menu',null,menuW);
 menuB.setAttribute('aria-label',LL('Valikko','Menu'));menuB.title=LL('Valikko','Menu');
 const drawer=el('div','mb-drawer','<div class="mb-dh"><b>📊 '+LL('Tilastot','Stats')+'</b><button class="mb-dx" aria-label="'+LL('Sulje','Close')+'">✕</button></div>',ui),dbody=el('div','mb-db',null,drawer);
 const openSt=(c,v)=>{body.classList.toggle(c,v)},closeAll=()=>{body.classList.remove('mb-menu','mb-info')};
 infoB.onclick=()=>{const v=!body.classList.contains('mb-info');closeAll();openSt('mb-info',v);infoB.blur()};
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
  ui.appendChild(rot);
  logBox.id='mb-logbox';body.appendChild(logBox)}
 function unbuild(){
  if(!built)return;built=false;
  orig.forEach(e=>app.appendChild(e));rot.remove();closeAll()}

 // --- lisänapit (mykistys/tauko ovat meta.js:n #me-btns:ssä) ---
 const btns=$('me-btns');
 const logB=el('button','mb-logb','📜',btns);logB.className='me-ib';logB.title=LL('Tapahtumaloki','Event log');
 logB.onclick=()=>{body.classList.toggle('mb-logopen');logB.blur()};
 let fsB=null;
 // Koko näyttö: toimii, kun selain sallii. Jos peli on toisen sivun sisällä (esim. claude.ai-linkki) tai iPhonessa, selain ei salli – silloin nappi kertoo, miten koko näyttöön pääsee.
 const standalone=(()=>{try{return matchMedia('(display-mode: fullscreen)').matches===true||matchMedia('(display-mode: standalone)').matches===true||navigator.standalone===true}catch(e){return false}})();
 const framed=(()=>{try{return window.top!==window}catch(e){return true}})();
 const fsInfo=()=>{let o=$('mb-fsinfo');if(!o){o=el('div','mb-fsinfo','<div class="mb-fsbox"><h3>⛶ '+LL('Koko näyttö','Fullscreen')+'</h3><p>'+(framed?LL('Peli on nyt toisen sivun sisällä, eikä puhelimen selain anna sen piilottaa selaimen palkkeja.','The game is embedded in another page, so your phone browser will not let it hide the browser bars.'):LL('Tämä selain ei anna pelin mennä koko näyttöön suoraan.','This browser will not let the game go fullscreen directly.'))+'</p>'+
   LL('<p><b>Näin pääset koko näyttöön:</b></p><ol><li>Avaa peli sen omasta osoitteesta (ei claude.ai-linkin kautta).</li><li>Lisää se kotinäytölle:<br><b>Android / Chrome:</b> ⋮-valikko → <i>Lisää aloitusnäytölle</i> tai <i>Asenna sovellus</i><br><b>iPhone / Safari:</b> Jaa-nappi → <i>Lisää Koti-valikkoon</i></li><li>Käynnistä peli kotinäytön kuvakkeesta. Se aukeaa koko näyttöön ilman selaimen palkkeja.</li></ol>','<p><b>How to go fullscreen:</b></p><ol><li>Open the game from its own address (not through a claude.ai link).</li><li>Add it to your home screen:<br><b>Android / Chrome:</b> ⋮ menu → <i>Add to Home screen</i> or <i>Install app</i><br><b>iPhone / Safari:</b> Share button → <i>Add to Home Screen</i></li><li>Launch the game from the home screen icon. It opens fullscreen without browser bars.</li></ol>')+
   '<p class="mb-dim">'+LL('Siihen asti: käännä puhelin vaakatasoon, niin peli täyttää ruudun niin hyvin kuin selain antaa.','Until then: turn your phone sideways and the game fills the screen as well as the browser allows.')+'</p><button class="main">'+LL('Selvä','Got it')+'</button></div>',body);
  o.querySelector('button').onclick=()=>{o.style.display='none'};o.addEventListener('click',e=>{if(e.target===o)o.style.display='none'})}o.style.display='flex'};
 try{if(!standalone){fsB=el('button','mb-fs','⛶',btns);fsB.className='me-ib';fsB.title=LL('Koko näyttö','Fullscreen');
  fsB.onclick=()=>{fsB.blur();if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
   if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen){fsInfo();return}
   document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{try{window.screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>fsInfo())}}}catch(e){}
 logBox.addEventListener('click',e=>{if(e.target===logBox)body.classList.remove('mb-logopen')});

 // --- kääntövihje pystytasossa: pieni suljettava siru (ei vie tilaa asettelusta) ---
 const rot=el('div','mb-rot','<span>📱↻</span><div>'+LL('Käännä puhelin <b>vaakaan</b> – isompi kuva','Turn your phone <b>sideways</b> – bigger view')+'</div><button aria-label="'+LL('Sulje','Close')+'">✕</button>');
 rot.querySelector('button').onclick=()=>{try{sessionStorage.setItem('mb_rot','1')}catch(e){}rot.style.display='none'};

 // --- kartan pikanapit (M ja N) ---
 const ctx=el('div','mb-ctx','',stage);
 const mk=(t,lab,fn)=>{const b=el('button',null,t,ctx);b.setAttribute('aria-label',lab);b.title=lab;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!dlg)try{fn()}catch(x){}});return b};
 const ctxM=mk('🗺️',LL('Kartta ja pikamatka (M)','Map and fast travel (M)'),()=>{if(typeof woMap==='function')woMap()});
 const ctxN=mk('🪧',LL('Opasteet päälle/pois (N)','Signposts on/off (N)'),()=>{if(typeof woHints!=='undefined')woHints=!woHints});
 // K14: game-icons-ikonit emojien tilalle kun ladattu (emoji-vara); päivittyy on('assets')
 const mbI=(n,px,emo)=>{let s='';try{s=asIcon(n,px)}catch(e){}return s||emo};
 function mbIcons(){try{infoB.innerHTML=mbI('sound-waves',18,'📊');jB.innerHTML=mbI('notebook',20,'📓');menuB.innerHTML=mbI('hamburger-menu',22,'☰');logB.innerHTML=mbI('open-book',20,'📜');if(fsB)fsB.innerHTML=mbI('expand',20,'⛶');
  ctxM.innerHTML=mbI('treasure-map',24,'🗺️');ctxN.innerHTML=mbI('pin',22,'🪧');lastCh=null;hudSync()}catch(e){}}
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
   if(ci>=0||HG.test(String(a[0]))){const b=a[2]!=null?Math.max(0,Math.min(100,+a[2]||0)):null;
    ch+='<span class="mb-chip '+cls+'" title="'+esc(String(a[0]).replace(/<[^>]*>/g,''))+'"><em>'+(ci>=0?chipIco(ci):'')+'</em><b>'+(ci>=0?'':a[0]+' ')+a[1]+'</b>'+(b!=null?'<u><i style="width:'+b+'%"></i></u>':'')+'</span>'}
   else{const k=String(a[0]),v=String(a[1]);if(prev[k]!=null&&prev[k]!==v)chg=true;prev[k]=v;if(cls==='lo')bad=true}});
  if(ch!==lastCh){lastCh=ch;chips.innerHTML=ch}
  infoB.classList.toggle('bad',bad);
  if(chg||(bad&&!wasBad)){infoB.classList.remove('pulse');void infoB.offsetWidth;infoB.classList.add('pulse')}
  wasBad=bad}
 on('hud',hudSync);

 // --- tila ja skaalaus ---
 const rs=(w,h)=>{if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
 // maailmakartta: canvas = koko pelialue; VW×VH yksikköä näkyy, VZ = canvas-pikseliä per yksikkö
 // K14: työpöytä. Maailmanäkymässä (ikkuna ≥ 1000 px leveä) #app levenee (body.wide, max 1280 px) ja canvas täyttää sen: näkymä on 1/DESK_ZOOM-kertainen CSS-pikseleihin nähden eli karttaa näkyy enemmän,
 // ja canvasin pikselikoko = CSS-koko × min(devicePixelRatio,2) (terävä), VZ = canvas-pikseliä / maailmayksikkö. Muut näkymät: 800×520, korkeus rajattu ikkunaan ja keskitetty.
 const DESK_MIN=1000,DESK_ZOOM=1.1;let deskOn=false;
 // deskCalc(sw,avail,dpr): stage-leveys ja käytettävissä oleva korkeus (CSS px) -> {w,h (CSS-koko), cw,ch (canvas-pikselit), VW,VH (yksiköt), VZ}; null jos leveys puuttuu
 function deskCalc(sw,avail,dpr){
  sw=Math.floor(+sw);if(!(sw>0))return null;
  const q=Math.max(1,Math.min(2,+dpr||1)),h=Math.max(360,Math.min(Math.floor(+avail)||0,Math.floor(sw*.75)));
  let vw=sw/DESK_ZOOM;try{if(typeof WO_W==='number'&&vw>WO_W)vw=WO_W}catch(e){}
  const cw=Math.round(sw*q),ch=Math.round(h*q),z=cw/vw;
  let vh=ch/z;try{if(typeof WO_H==='number'&&vh>WO_H)vh=WO_H}catch(e){}
  return{w:sw,h,cw,ch,VW:cw/z,VH:vh,VZ:z}}
 const deskTop=()=>{try{return stage.getBoundingClientRect().top+(window.pageYOffset||0)}catch(e){return 120}};
 function fit(){
  if(!MB){
   const iw=window.innerWidth||0,ih=window.innerHeight||0,wide=screen==='world'&&!PANELS[screen]&&iw>=DESK_MIN;
   // K15: valikko auki (body.me-open → overflow:hidden poistaa vierityspalkin): leveyttä ei mitata, ettei canvas jää palkin verran liian leveäksi; meta.js kutsuu mbFit():iä valikon sulkeuduttua
   if(wide===deskOn&&body.classList.contains('me-open')===true&&(!wide||cv.style.width!==''))return;
   if(wide!==deskOn){deskOn=wide;body.classList.toggle('wide',wide)}
   if(wide){const r=deskCalc(stage.clientWidth,ih-deskTop()-76,window.devicePixelRatio);
    if(r){VZ=r.VZ;VW=r.VW;VH=r.VH;woTopL=woTopR=0;rs(r.cw,r.ch);cv.style.width=r.w+'px';cv.style.height=r.h+'px';return}}
   cv.style.width=cv.style.height='';rs(W,H);VW=W;VH=H;VZ=1;woTopL=woTopR=0;
   // matala ikkuna: 800×520-näkymä ei saa venyä ikkunaa korkeammaksi (keskitetään); ei kosketa kapeaan ikkunaan tai kun leveys puuttuu
   try{const sw=stage.clientWidth,k=Math.floor((ih-deskTop()-76)*W/H);if(sw>0&&ih>0&&k>=560&&k<sw-2)cv.style.width=k+'px'}catch(e){}
   return}
  if(deskOn){deskOn=false;body.classList.remove('wide')}
  const sw=stage.clientWidth,sh=stage.clientHeight;if(!(sw>0&&sh>0))return;
  if(screen==='world'){
   let vw,vh;
   if(sw>=sh){vh=H/ZL;vw=vh*sw/sh}else{vw=W/ZP;vh=vw*sh/sw}
   if(vh>WO_H){vh=WO_H;vw=vh*sw/sh}if(vw>WO_W){vw=WO_W;vh=vw*sh/sw}
   const d=sw>=sh?1.3:1.15,cw=Math.round(vw*d),z=cw/vw,ch=Math.round(vh*z);
   VZ=z;VW=cw/z;VH=ch/z;rs(cw,ch);cv.style.width=sw+'px';cv.style.height=sh+'px'}
  else{VW=W;VH=H;VZ=1;woTopL=woTopR=0;rs(W,H);const k=Math.min(sw/W,sh/H);cv.style.width=Math.floor(W*k)+'px';cv.style.height=Math.floor(H*k)+'px'}
  layout()}
 // HUD-kerroksen mitat -> world.js:lle (yksikköinä): piirtotekstit ja minikartta alkavat HUD-laatikon alta, ☰ siirtyy minikartan viereen
 function layout(){
  if(!MB)return;
  // K16: paneelinäkymissä (studio) sisältö alkaa HUD-rivin (📊, 📓, tavoite) alta ja päättyy opastuslaatikon yläpuolelle
  try{const pn=$('panel');if(pn){if(body.classList.contains('mb-pn')){const ab=$('app').getBoundingClientRect().top,hb=hbox.offsetHeight?hbox.getBoundingClientRect().bottom-ab:36;
   const vh=e=>e&&e.offsetHeight&&getComputedStyle(e).display!=='none'?e.offsetHeight+12:6; // opastus tai ensikerran vihje alareunassa
   const t=Math.max(44,Math.round(hb+8))+'px',b=Math.max(vh($('me-tut')),vh($('me-hint')))+'px';if(pn.style.paddingTop!==t)pn.style.paddingTop=t;if(pn.style.paddingBottom!==b)pn.style.paddingBottom=b}
   else if(pn.style.paddingTop||pn.style.paddingBottom){pn.style.paddingTop='';pn.style.paddingBottom=''}}}catch(e){}
  if(screen!=='world'||!(VW>0)||!cv.clientWidth){woTopL=woTopR=0;ui.style.setProperty('--mbR','6px');return}
  const cpu=cv.clientWidth/VW,bot=hbox.getBoundingClientRect().bottom-cv.getBoundingClientRect().top;
  woTopL=hbox.offsetHeight?Math.max(0,Math.round((bot+4)/cpu-8)):0;woTopR=MB_LAND?0:woTopL;
  ui.style.setProperty('--mbR',(MB_LAND?Math.round(166*cpu):6)+'px');
  try{body.style.setProperty('--mbHud',Math.max(0,Math.round(hbox.getBoundingClientRect().bottom))+'px')}catch(e){}} // toastit alkavat HUD-laatikon alta (pysty)
 function apply(){
  const on=want();MB=on;
  MB_LAND=on&&(window.innerWidth||0)>(window.innerHeight||0);
  body.classList.toggle('mob',on);body.classList.toggle('mb-land',MB_LAND);body.classList.toggle('mb-port',on&&!MB_LAND);
  if(on){build();try{if(!mePad.seen&&SETTINGS.touch!=='off'){mePad.seen=true;meSync()}}catch(e){}}else{unbuild();body.classList.remove('mb-logopen')}
  last='';sync();try{if(typeof meTutSync==='function')meTutSync()}catch(e){}hudSync();fit();requestAnimationFrame(fit)}
 let last='',lt=0;
 function sync(){
  const pn=!!PANELS[screen],canvas=!pn;
  const st=[MB,screen,!!dlg,canvas].join();if(st===last)return;last=st;
  body.className=body.className.replace(/\bmb-s-\S+/g,'').trim();body.classList.add('mb-s-'+screen);body.classList.toggle('mb-pn',MB&&pn);body.classList.toggle('mb-dlg',MB&&!!dlg);
  ctx.style.display=MB&&screen==='world'&&!dlg?'flex':'none';
  let hid=false;try{hid=sessionStorage.getItem('mb_rot')==='1'}catch(e){}
  rot.style.display=MB&&!MB_LAND&&canvas&&screen!=='world'&&!hid?'flex':'none';
  closeAll();fit();requestAnimationFrame(fit)}
 addEventListener('resize',apply);
 on('hud',()=>{if(deskOn&&!MB)fit()}); // työpöydän laaja näkymä: HUD:n korkeus voi muuttua -> canvasin korkeus mukaan
 try{window.mbFit=fit;window.mbDeskCalc=deskCalc;window.mbStage=stage;window.mbBody=body}catch(e){} // testit
 try{window.screen.orientation&&window.screen.orientation.addEventListener('change',()=>setTimeout(apply,120))}catch(e){}
 on('screen',sync);on('frame',dt=>{sync();lt+=dt;if(lt>.25){lt=0;layout()}});on('ready',apply);
 // asetus "Kosketusohjain" vaikuttaa myös asetteluun
 const ms=typeof meSet==='function'?meSet:null;
 if(ms)window.meSet=function(k,v){const r=ms.apply(this,arguments);if(k==='touch')apply();return r};

 // --- iOS/Android: äänen herätys ensimmäisellä kosketuksella, tuplanapautuszoomin esto ---
 const wake=()=>{try{if(typeof ac!=='undefined'&&ac&&ac.state==='suspended')ac.resume()}catch(e){}};
 addEventListener('touchend',wake,{passive:true});addEventListener('pointerup',wake,{passive:true});
 let lastT=0;stage.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<320&&e.cancelable)e.preventDefault();lastT=n},{passive:false});

 // --- asennettava sovellus (vain https/localhost) ---
 try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}catch(e){}

 addCss(`
#mb-ui,#mb-rot{display:none}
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
body.mob.mb-dlg:not(.me-open) #me-toasts{z-index:100}
body.mob #dlg h3{font-size:15px}body.mob #dlg p{font-size:14px}
body.mob #dlg button{padding:8px 10px 8px 44px;margin-top:5px;min-height:44px}
body.mob #dlg button small{font-size:12.5px}
body.mob #dlg img.kv{width:calc(56px*var(--fk,1));height:calc(56px*var(--fk,1));margin:0 9px 3px 0}body.mob #dlg img.kvs{width:30px;height:30px;margin:-3px 7px -3px 0}
@media (max-height:430px){body.mob #dlg img.kv{width:calc(46px*var(--fk,1));height:calc(46px*var(--fk,1))}body.mob #dlg p{font-size:13px;margin-bottom:6px}body.mob #dlg h3{font-size:14px}body.mob #dlg button{margin-top:4px;padding:6px 10px 6px 44px}}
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
#mb-infob{pointer-events:auto;width:30px;height:30px;min-height:0;padding:0;border-radius:50%;text-align:center;font-size:14px;line-height:1;background:rgba(20,14,40,.7);border:2px solid rgba(255,255,255,.35)}
#mb-infob.bad{border-color:var(--r)}
/* #mb-hbox ja #mb-row ovat pointer-events:none -> lapsinapit tarvitsevat oman auto-arvon (muuten napautus menee kankaalle); napautusalue vähintään 44 px */
#mb-jb,#me-goal .me-jnew{pointer-events:auto}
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
body.mob #me-btns .me-ib{width:44px;padding:0}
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
/* kääntövihje */
body.mob #mb-rot{position:absolute;z-index:2;top:6px;left:6px;right:56px;gap:6px;align-items:center;font-size:11px;line-height:1.25;background:rgba(20,14,40,.8);border:1px solid var(--o);border-radius:16px;padding:3px 4px 3px 8px}
#mb-rot span{font-size:15px}#mb-rot div{flex:1}#mb-rot button{width:44px;height:44px;margin:-8px -2px -8px 0;min-height:0;min-width:0;padding:0;text-align:center;border-radius:50%}
/* kartan pikanapit */
#mb-ctx{display:none;position:absolute;right:10px;bottom:96px;flex-direction:column;gap:8px;z-index:4}
#mb-ctx button{width:48px;height:48px;border-radius:50%;padding:0;text-align:center;font-size:20px;background:rgba(20,14,40,.45);border:2px solid rgba(255,255,255,.35);touch-action:none}
/* DJ-setissä ohjainsauva ei peitä kaistoja; bileissä sauva repun yläpuolella */
body.mob.mb-s-dj #me-pad{display:none!important}
body.mob.mb-s-party .me-stick{bottom:22%}
/* vaakataso */
body.mb-land #mb-ctx{bottom:84px}
body.mb-land .me-stick{width:96px;height:96px}body.mb-land .me-act{width:62px;height:62px}
body.mb-land #mb-drawer{top:0;bottom:0;right:0;width:clamp(210px,30%,300px);border-width:0 0 0 1px;transform:translateX(105%)}
body.mb-land #me-tut{left:118px;right:92px;bottom:8px}
body.mb-land #panel{padding:44px 6px 6px}
body.mb-land #me-toasts{left:calc(50% + 6px);right:auto;transform:none;align-items:flex-start;max-width:min(250px,calc(50vw - 160px))} /* ei peitä HUD-sirujen/📓-napin eikä minikartan väliä */
/* pystytaso */
body.mb-port .me-stick,body.mb-port.mb-s-party .me-stick{bottom:14px;width:118px;height:118px}body.mb-port .me-act{bottom:30px;width:76px;height:76px}body.mb-port #mb-ctx{flex-direction:row;right:auto;left:50%;transform:translateX(-50%);bottom:48px}
body.mb-port #me-pad::before{content:'';position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(rgba(10,7,22,0),rgba(10,7,22,.6) 45%)}
body.mb-port.mb-s-dj #me-pad::before{display:none}
body.mb-port #mb-drawer{left:8px;right:8px;bottom:164px;max-height:50%;border-radius:12px;transform:translateY(120%)}
body.mb-port #mb-drawer #hud .stats{grid-template-columns:repeat(3,1fr)}
body.mb-port #me-tut{left:8px;right:8px;bottom:166px}
body.mb-port.mb-pn #me-tut{bottom:6px}
body.mb-port #me-toasts{top:calc(var(--mbHud,90px) + 6px);right:auto;left:8px;max-width:calc(100vw - 16px - 130px)}
body.mob #me-toasts{gap:4px}body.mob .me-toast{padding:5px 8px;gap:6px;border-radius:9px;font-size:12px}body.mob .me-te{font-size:18px}body.mob .me-toast i{display:none}
body.mob:not(.mb-port):not(.mb-land) #me-toasts{top:max(4px,env(safe-area-inset-top));right:max(4px,env(safe-area-inset-right));max-width:min(230px,45vw)}
/* K14: työpöydän laaja maailmanäkymä (fit()): #app levenee, canvas keskitetään; muut näkymät 800×520 keskellä */
body.wide #app{max-width:1280px}
body:not(.mob) canvas{margin:0 auto}
#mb-fsinfo{display:none;position:fixed;inset:0;z-index:200;background:rgba(10,7,22,.88);align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px}
.mb-fsbox{background:var(--panel);border:1px solid var(--g);border-radius:12px;padding:14px 16px;max-width:460px;max-height:100%;overflow:auto;font-size:14px}
.mb-fsbox h3{margin:0 0 8px}.mb-fsbox p{margin:0 0 8px}.mb-fsbox ol{margin:0 0 8px;padding-left:20px}.mb-fsbox li{margin-bottom:6px}.mb-dim{color:var(--dim);font-size:13px}.mb-fsbox button{width:100%;text-align:center}
`);
})();
