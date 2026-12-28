// Pelin 3D:n käynnistys. Kylä, kaupungit, sisätilat, bileet, keikat ja matkat näkyvät vain 3D:nä.
// SM3D_LATAA pitää odotuskuvan (js/bridge3d.js b3Ei) esillä, kunnes mallit ja näkymät ovat valmiina. Enintään 25 s.
// K91: latausruutu (LATAUS, saundimetsa.html) peittää kaiken, kunnes kylä on piirretty kerran ja päävalikko pyörii tasaisesti. Enintään 60 s.
const note=document.createElement('div');note.id='lataa-3d';note.setAttribute('role','status');note.textContent=LL('3D-kylä latautuu…','Loading the 3D village…');
addCss(`#lataa-3d{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:3;pointer-events:none;background:#152b29ef;color:#fff4cd;border:1px solid #e8dfaa72;border-radius:14px;padding:5px 12px;font-size:13px;font-weight:bold}
body.mob #lataa-3d{top:calc(58px + env(safe-area-inset-top))}body:not(.mb-s-world) #lataa-3d{display:none}
#ei-3d{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:#0b0718d9}#ei-3d[hidden]{display:none}
#ei-3d>div{max-width:440px;background:#1c1533;color:#fff4dc;border:1px solid #e8b64c;border-radius:16px;padding:20px 22px;font-size:15px;line-height:1.5}
#ei-3d h2{margin:0 0 8px;font-size:20px;color:#ffd46d}#ei-3d p{margin:0 0 10px}#ei-3d button{min-height:44px;padding:8px 16px;margin:4px 8px 0 0;border-radius:11px;border:1px solid #e8b64c;background:#e8b64c;color:#1c1533;font-weight:bold;font-size:15px;cursor:pointer}
#ei-3d button+button{background:none;color:#ffe9b8}`);
document.getElementById('stage')?.append(note);
// Ilmoitus, kun selain ei pysty 3D:hen (old) tai lataus katkesi.
function sorry(old){
 globalThis.SM3D_EI=true; // odotuskuvan tilalle teksti
 globalThis.mtLaske?.(old?'3d/ei-webgl':'3d/lataus-katkesi',true);
 const box=document.createElement('div');box.id='ei-3d';box.setAttribute('role','alertdialog');box.setAttribute('aria-labelledby','ei-3d-t');
 box.innerHTML='<div><h2 id="ei-3d-t">'+LL('3D-kuva ei käynnisty','The 3D view does not start')+'</h2><p>'+
  (old?LL('Pelin maailma piirretään 3D:nä, ja siihen tarvitaan WebGL 2. Tämä selain ei tarjoa sitä juuri nyt.','The game world is drawn in 3D, which needs WebGL 2. This browser does not offer it right now.')+'</p><p>'+
   LL('Päivitä selain, laita selaimen asetuksista laitteistokiihdytys päälle tai kokeile toista laitetta.','Update your browser, turn on hardware acceleration in its settings, or try another device.')
  :LL('Osa pelin tiedostoista jäi lataamatta. Tarkista verkkoyhteys ja lataa sivu uudelleen.','Some game files did not load. Check your connection and reload the page.'))+
  '</p><p>'+LL('Tallennuksesi on turvassa.','Your save is safe.')+'</p><button type="button">'+LL('Lataa uudelleen','Reload')+'</button><button type="button">'+LL('Jatka ilman kuvaa','Continue without the view')+'</button></div>';
 const [again,close]=box.querySelectorAll('button');close.onclick=()=>box.remove();
 // Pelkkä uusi lataus voi antaa saman vanhan tiedoston välimuistista, joten koodi haetaan ensin palvelimelta (enintään 15 s)
 again.onclick=()=>{again.disabled=true;again.textContent=LL('Haetaan…','Fetching…');Promise.race([old?0:ruutu.tuoreet?.(),odota(15000)]).finally(()=>location.reload())};
 document.body.append(box);again.focus();
}
const can=()=>{try{const g=document.createElement('canvas').getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return !!g}catch{return false}};
const auki=()=>{globalThis.SM3D_LATAA=false;note.remove()},ruutu=globalThis.LATAUS||{askel(){},valmis(){}},odota=ms=>new Promise(r=>setTimeout(r,ms));
const valmis=()=>{ruutu.valmis();globalThis.SM_LAMMIN=1}; // SM_LAMMIN: valikon takana ei enää piirretä peliä (js/main.js)
if(!can()){console.warn('WebGL 2 puuttuu');auki();valmis();sorry(true)}
else{
 globalThis.SM3D_LATAA=true;setTimeout(auki,25000);setTimeout(valmis,60000);ruutu.askel(5);
 let vajaa=0;const ei=e=>{vajaa++;throw e}; // tiedosto ei latautunut (eri asia kuin virhe käynnistyksessä)
 const creator=import('./creator.js').catch(ei).then(m=>m.installCreator()).catch(e=>console.warn('Hahmonluonti 3D',e.message));
 // Valikko käynnistyy vasta, kun raskas lataus on ohi, joten sen ensimmäinen kuva ei nyi
 const title=import('./title.js').catch(ei).then(m=>{ruutu.askel(6);return m}).catch(e=>console.warn('Valikko 3D',e.message));
 const trial=import('./trial.js').then(m=>{ruutu.askel(8);return Promise.all([m.ready.then(()=>ruutu.askel(11)),m.scenes.then(()=>{vajaa+=m.puuttuu.length;ruutu.askel(12)})])}).then(()=>true).catch(async e=>{console.error('3D ei käynnisty',e);await ruutu.korjaa?.();sorry(false);return false}).finally(auki);
 (async()=>{
  const [,m,ok]=await Promise.all([creator,title,trial]);
  if(ok&&vajaa)await ruutu.korjaa?.(); // K110: jokin näkymä jäi pois. Jos uusi haku ei auta, peli jatkuu ilman sitä.
  // Kylä piirretään kerran latausruudun takana: mallit ja varjostimet ovat valmiina, kun pelaaja pääsee kylään
  if(ok&&screen==='world')for(let i=0;i<100&&!b3Shown;i++)await odota(60);
  ruutu.askel(14);m?.installTitle();
  // Valikko näytetään, kun se on piirtynyt kahdeksan kertaa peräkkäin ilman nykäystä (enintään 6 s)
  const t0=performance.now();while(performance.now()-t0<6000&&(globalThis.ME_3DN|0)<8){await odota(50);if(!meView)break;if(globalThis.ME_3DX)break}
  ruutu.askel(16);await odota(260);valmis();
 })();
}
