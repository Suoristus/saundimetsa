// Offline-välimuisti: verkko ensin (aina tuorein versio), välimuisti varalla kun verkkoa ei ole.
// K110: yksi versio kerrallaan. Koodi tarkistetaan aina palvelimelta, koska selaimen oma välimuisti voi antaa vanhan tiedoston uusien sekaan,
// ja varakopioon lisätään vain puuttuvat tiedostot, jotta vanhan version kopioon ei tule uuden version koodia.
importScripts('js/pixel.js');
const CACHE_PREFIX='saundimetsa-3d-'+self.registration.scope+'-';
const C=CACHE_PREFIX+'saundimetsa-v76';
const FILES=['./','saundimetsa.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','audio/indiamix.mp3',
 'assets/icons.json','assets/fonts/kenney-future.ttf','assets/fonts/kenney-future-narrow.ttf','assets/sfx/fx_bell_02.wav','assets/sfx/fx_dishes_02.wav','assets/sfx/fx_door_close_01.wav','assets/sfx/fx_door_open.wav','assets/sfx/fx_glass_01.wav','assets/sfx/fx_glass_02.wav','assets/sfx/fx_glass_03.wav','assets/sfx/fx_gong_01.wav','assets/sfx/fx_machine_02.wav','assets/sfx/fx_paper_02.wav','assets/sfx/fx_plop_01.wav','assets/sfx/fx_pot_01.wav','assets/sfx/fx_splash_01.wav','assets/sfx/fx_switch_01.wav','assets/sfx/fx_weird_03.wav','assets/sfx/fx_wooded_box_open.wav','assets/sfx/fx_wooden_01.wav','assets/sfx/ui_back_002.wav','assets/sfx/ui_bong_001.wav','assets/sfx/ui_click_002.wav','assets/sfx/ui_close_002.wav','assets/sfx/ui_confirmation_002.wav','assets/sfx/ui_drop_002.wav','assets/sfx/ui_error_004.wav','assets/sfx/ui_glitch_002.wav','assets/sfx/ui_glitch_004.wav','assets/sfx/ui_maximize_003.wav','assets/sfx/ui_open_002.wav','assets/sfx/ui_question_002.wav','assets/sfx/ui_scratch_003.wav','assets/sfx/ui_select_003.wav','assets/sfx/ui_toggle_002.wav','assets/ui/divider.png','assets/ui/rpg_panel_beige.png','assets/ui/rpg_panel_brown.png','assets/ui/star.png',
 ...PX_FILES.filter(Boolean),...PX_STADI,...Object.entries(PX_KUVAT).flatMap(([d,a])=>a.map(n=>pxKuva(d,n))),'assets/pixel-proto/10_logo_saundimetsa_alpha.png',
 ...['keikka','studio','kyla','kala','goa','trip','bileet','siwa','turkki','talvi','himalaja','astra'].map(n=>'assets/kuvat/lataus/'+n+'.webp'), // latausruutu (K109)
 ...['pixel','core','palaute','laskuri','gfx','kasvot','studio','jako','career','world','party','dj','hahmot','siwa','ulkomaat','intia','sisa','henki','turkki','helsinki','porvooulu','tampere','kaupunki','sisatila','laitteet','kyla','archie','nimet','opas','meta','integraatio','soitin','uutta','alku','mobile','hud','bridge3d','main'].map(n=>'js/'+n+'.js'),
 // 3D-koodi heti, mallit sitä mukaa kuin peli hakee ne. Luettelo = proto3d/pack.js (tools/check-3d-paketti.js vertaa).
 ...['peli','creator','kuvaamo','folk','astra-kit','shapes','puppet','moves','folk-cast','critters','trip-worlds','title','title-metsa','shopfront','homes','koti','plots','trinkets','logo','trial','zoomaus','opasnuoli','saa','ilotulitus','pins','bridge','bridge-view','iso','hero','view','land','terrain','water','village','building','residents','models','options','k73','k73-list','grove','places','kirkko','tori','yard','pihat','station','kylapeli','vahti','dress','shop','daw','daw-room','daw-gear','rooms','rooms-kit','rooms-kyla','rooms-hki','astra','astra-models','astra-land','stadi','stadi-maa','stadi-talot','hki-talot','hki-merkit','stadi-merkit','porvoo','oulu','stadi-kalusteet','tampere','stadi-vaki','gig','gig-venues','trip','trip-beings','matkat','goa','bileet-paikat','matka-kit','fish','vuoret','lento','israel','turkki3d','bileet','jooga','festari','esilataus','lib/three.module','lib/GLTFLoader','lib/BufferGeometryUtils'].map(n=>'proto3d/'+n+'.js')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'no-cache'})).catch(()=>{})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&(k.startsWith(CACHE_PREFIX)||/^saundimetsa-v\d+$/.test(k))).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const q=e.request,url=new URL(q.url);
 if(q.method!=='GET'||url.origin!==location.origin)return;
 const koodi=/\.(js|html)$/.test(url.pathname),sivu=q.mode==='navigate',avain=sivu?url.origin+url.pathname:q;
 // Tarkka haku: ignoreSearch jokaisella pyynnöllä hidasti pelin avaamista yli sekunnin
 const kopio=caches.open(C).then(c=>c.match(avain)).catch(()=>{});
 e.respondWith((koodi||sivu?fetch(sivu?q.url:q,{cache:'no-cache'}):fetch(q)).then(async r=>{
   if(r.status===200&&!await kopio){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(avain,cp)).catch(()=>{}))}
   return r})
  .catch(async err=>{
   if(q.headers.has('x-sm-tuore'))throw err; // latausruutu hakee tuoretta tiedostoa (saundimetsa.html tuore): vanha kopio ei kelpaa
   // Verkkopaketti ja projektikansio käyttävät samaa aloitussivua eri nimillä.
   if(url.pathname===new URL('index.html',self.registration.scope).pathname)
    return (await caches.open(C)).match('saundimetsa.html');
   const k=await kopio||await (await caches.open(C)).match(q,{ignoreSearch:true});if(k)return k;throw err
  }))});
