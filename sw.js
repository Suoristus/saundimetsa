// Offline-välimuisti: verkko ensin (aina tuorein versio), välimuisti varalla kun verkkoa ei ole.
importScripts('js/pixel.js');
const CACHE_PREFIX='saundimetsa-3d-'+self.registration.scope+'-';
const C=CACHE_PREFIX+'saundimetsa-v63';
const FILES=['./','saundimetsa.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','audio/indiamix.mp3',
 'assets/icons.json','assets/fonts/kenney-future.ttf','assets/fonts/kenney-future-narrow.ttf','assets/sfx/fx_bell_02.wav','assets/sfx/fx_dishes_02.wav','assets/sfx/fx_door_close_01.wav','assets/sfx/fx_door_open.wav','assets/sfx/fx_glass_01.wav','assets/sfx/fx_glass_02.wav','assets/sfx/fx_glass_03.wav','assets/sfx/fx_gong_01.wav','assets/sfx/fx_machine_02.wav','assets/sfx/fx_paper_02.wav','assets/sfx/fx_plop_01.wav','assets/sfx/fx_pot_01.wav','assets/sfx/fx_splash_01.wav','assets/sfx/fx_switch_01.wav','assets/sfx/fx_weird_03.wav','assets/sfx/fx_wooded_box_open.wav','assets/sfx/fx_wooden_01.wav','assets/sfx/ui_back_002.wav','assets/sfx/ui_bong_001.wav','assets/sfx/ui_click_002.wav','assets/sfx/ui_close_002.wav','assets/sfx/ui_confirmation_002.wav','assets/sfx/ui_drop_002.wav','assets/sfx/ui_error_004.wav','assets/sfx/ui_glitch_002.wav','assets/sfx/ui_glitch_004.wav','assets/sfx/ui_maximize_003.wav','assets/sfx/ui_open_002.wav','assets/sfx/ui_question_002.wav','assets/sfx/ui_scratch_003.wav','assets/sfx/ui_select_003.wav','assets/sfx/ui_toggle_002.wav','assets/ui/divider.png','assets/ui/rpg_panel_beige.png','assets/ui/rpg_panel_brown.png','assets/ui/star.png',
 ...PX_FILES.filter(Boolean),...PX_STADI,...Object.entries(PX_KUVAT).flatMap(([d,a])=>a.map(n=>pxKuva(d,n))),'assets/pixel-proto/10_logo_saundimetsa_alpha.png',
 ...['keikka','studio','kyla','kala','goa','trip','bileet','siwa','turkki','talvi','himalaja','astra'].map(n=>'assets/kuvat/lataus/'+n+'.webp'), // latausruutu (K109)
 ...['pixel','core','palaute','laskuri','gfx','kasvot','studio','jako','career','world','party','dj','hahmot','siwa','ulkomaat','intia','sisa','henki','turkki','helsinki','porvooulu','tampere','kaupunki','sisatila','laitteet','kyla','archie','nimet','opas','meta','mobile','hud','bridge3d','main'].map(n=>'js/'+n+'.js'),
 // 3D-koodi heti, mallit sitä mukaa kuin peli hakee ne. Luettelo = proto3d/pack.js (tools/check-3d-paketti.js vertaa).
 ...['peli','creator','kuvaamo','folk','astra-kit','shapes','puppet','moves','folk-cast','critters','trip-worlds','title','shopfront','homes','plots','trinkets','logo','trial','zoomaus','opasnuoli','pins','bridge','bridge-view','iso','hero','view','land','terrain','water','village','building','residents','models','options','k73','k73-list','grove','places','kirkko','tori','yard','pihat','station','kylapeli','vahti','dress','shop','daw','daw-room','daw-gear','rooms','rooms-kit','rooms-kyla','rooms-hki','astra','astra-models','astra-land','stadi','stadi-maa','stadi-talot','hki-talot','hki-merkit','stadi-merkit','porvoo','oulu','stadi-kalusteet','tampere','stadi-vaki','gig','gig-venues','trip','trip-beings','matkat','goa','bileet-paikat','matka-kit','fish','vuoret','lento','israel','turkki3d','bileet','jooga','festari','lib/three.module','lib/GLTFLoader','lib/BufferGeometryUtils'].map(n=>'proto3d/'+n+'.js')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&(k.startsWith(CACHE_PREFIX)||/^saundimetsa-v\d+$/.test(k))).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.status!==200)return r;const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return r})
  .catch(async()=>{
   const cache=await caches.open(C);
   const url=new URL(e.request.url);
   // Verkkopaketti ja projektikansio käyttävät samaa aloitussivua eri nimillä.
   if(url.pathname===new URL('index.html',self.registration.scope).pathname)
    return cache.match('saundimetsa.html');
   return cache.match(e.request,{ignoreSearch:true})
  }))});
