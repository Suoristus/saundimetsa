// ================= alku.js: pelin alku uudelle pelaajalle (K126; ladataan uutta.js:n jälkeen, ennen mobile.js:ää) =================
// Esittely ja aloituskortti, mittarien laatikko napin takana sekä yksinkertainen näkymä, kunnes ensimmäinen biisi on julkaistu.
// SETTINGS.mitt: 0 = ei valittu (kaikki mittarit näkyvät kuten ennen), 1 = näkyvissä, 2 = vain viikko ja raha · SETTINGS.nain: aloituskortti on jo nähty tällä laitteella
const alUusi=()=>!!S&&!meStarted(); // ura on ihan alussa
const alPiilo=()=>SETTINGS.mitt===2;
const alTeksti=()=>LL('Olet suomisaundiartisti, jolla on läppäri ja iso unelma. Tee biisejä, soita keikkoja ja tutustu metsäkylän outoon väkeen. Soittotaitoa ei tarvita.','You are a suomisaundi artist with a laptop and a big dream. Make tracks, play gigs and get to know the odd folk of a forest village. No musical skills needed.');
// Mihin mikäkin mittari vaikuttaa ja mistä sitä saa lisää. Avain = HUD_ICO:n luokka
const AL_MIT={
 wk:LL('Vaihtuu vain, kun teet jotain isompaa, kuten julkaiset biisin. Kiirettä ei ole.','Only moves on when you do something bigger, like release a track. There is no rush.'),
 mo:LL('Keikoista, töistä ja pulloista. Kuluu elämiseen, laitteisiin ja matkoihin.','From gigs, work and bottles. Goes to living, gear and trips.'),
 fa:LL('Tulevat biiseistä ja keikoista. Avaavat isompia keikkoja.','Come from tracks and gigs. They open bigger gigs.'),
 en:LL('Kuluu biiseihin, keikkoihin ja töihin. Sauna ja lepo palauttavat.','Spent on tracks, gigs and work. The sauna and rest bring it back.'),
 in:LL('Parantaa biisejä. Lisää saat metsästä.','Makes your tracks better. Find more in the forest.'),
 tr:LL('Julkaisemasi biisit. Isompiin keikkoihin niitä tarvitaan useampi.','The tracks you have released. Bigger gigs need more of them.'),
 re:LL('Kasvaa keikoista ja haastatteluista. Avaa isompia keikkoja.','Grows from gigs and interviews. Opens bigger gigs.'),
 ex:LL('Kasvaa, jos paiskit töitä liikaa. Täytenä sairastut. Sauna ja metsä helpottavat.','Grows if you work too much. When it is full, you fall ill. The sauna and the forest help.'),
 hg:LL('Vie energiaa ja inspiraatiota, kunnes menee ohi.','Takes energy and inspiration until it passes.'),
 co:LL('Kasvaa, kun teet syntiä. Vie energiaa ja inspiraatiota. Kirkko ja jooga keventävät.','Grows when you sin. Drains energy and inspiration. The church and yoga ease it.')};
function alMittarit(){let h='';HUD_STATS.forEach(f=>{let a=null;try{a=f()}catch(e){}if(!a)return;
  const l=String(a[0]).replace(/^☕ /,''),i=hudIco(l),k=i?i[1]:'',b=a[2]!=null?Math.max(0,Math.min(100,+a[2]||0)):null,lv=(/ lv-(lo|mid)/.exec(stat(a[0],a[1],a[2]))||[])[1]||'';
  h+='<li class="'+lv+'"><span class="al-i" aria-hidden="true">'+(huIco(k)||i&&i[3]||'')+'</span><div><b>'+l+'</b> <strong>'+a[1]+'</strong>'+(b!=null?'<u aria-hidden="true"><i style="width:'+b+'%"></i></u>':'')+(AL_MIT[k]?'<p>'+AL_MIT[k]+'</p>':'')+'</div></li>'});
 return'<ul class="al-m">'+h+'</ul>'}
// Kolme kuvaa: biisi → keikka → isommat lavat. Samat kuvat kuin latausruudussa (tools/latauskuvat.mjs)
const AL_KUVAT=[['studio',LL('Tee biisi','Make a track'),LL('Kotona on studio. Muutama napautus, ja biisi soi.','Your studio is at home. A few taps and the track is playing.')],
 ['keikka',LL('Soita se keikalla','Play it at a gig'),LL('Keikoista saat faneja, mainetta ja rahaa.','Gigs bring you fans, fame and money.')],
 ['goa',LL('Pääse pidemmälle','Go further'),LL('Isommat lavat, paremmat laitteet ja matkat maailmalle.','Bigger stages, better gear and trips abroad.')]];
const alKuvat=()=>'<div class="al-ks">'+AL_KUVAT.map((k,i)=>'<div class="al-k"><img src="assets/kuvat/lataus/'+k[0]+'.webp" alt="" width="640" height="416"><div><b><em>'+(i+1)+'</em> '+k[1]+'</b><p>'+k[2]+'</p></div></div>').join('')+'</div>';
const alRauha=()=>LL('Kiirettä ei ole. Kun energia loppuu, käy saunassa.','There is no rush. When you run out of energy, visit the sauna.');
// ---------- Aloituskortti: kerran laitetta kohti, kun ensimmäinen hahmo on valmis ----------
let alHeti=false,alLis=false;const alPysty=()=>MB&&!MB_LAND&&Math.min(innerWidth,innerHeight)<600;
ME_VIEWS.nain=()=>'<h2>'+LL('Kylä odottaa, ','The village awaits, ')+esc(pcArtist())+'!</h2>'+alKuvat()+'<p class="al-r">'+alRauha()+(alPysty()?' '+LL('Peli toimii pystyssä ja vaakana. Vaakana näet enemmän.','The game works in portrait and landscape. In landscape you see more.'):'')+(alHeti?' '+LL('Nimen ja ulkonäön voit vaihtaa valikosta.','You can change your name and look in the menu.'):'')+'</p><div class="me-foot me-row">'+meBtn('nainOk',LL('Kylään','To the village'),null,{cls:'main'})+(alPysty()&&djVoi()?meBtn('nainKaanna',LL('Käännä vaakaan','Turn to landscape')):'')+'</div>';
function alKortti(heti){if(SETTINGS.nain)return false;alHeti=!!heti;if(alPysty())emit('ehdotus','kyla','nahty');meShow('nain');return true}
function alKylaan(){if(alPysty())emit('ehdotus','kyla','pysty');SETTINGS.nain=true;try{meSaveSettings()}catch(e){}meBack=null;meClose()}
function alAct(a){
 if(a==='nainOk')alKylaan();
 else if(a==='nainKaanna'){try{/** @type {any} */(window).LATAUS.lukko()}catch(e){}setTimeout(()=>{if(meView==='nain'){if(!alPysty())emit('ehdotus','kyla','kaansi');meShow('nain')}},900)}
 else if(a==='lisaa'){const e=$('me-lisaa'),b=meDom.ov&&meDom.ov.querySelector('[data-a="lisaa"]');if(!e||!b)return true;alLis=e.hidden;e.hidden=!e.hidden;b.setAttribute('aria-expanded',String(!e.hidden));if(!e.hidden&&e.scrollIntoView)e.scrollIntoView({block:'nearest',behavior:SETTINGS.reduceFx?'auto':'smooth'})}
 else if(a==='mus'){meSet('mus',SETTINGS.mus===false);if(SETTINGS.mus)meMusSync(true);else if(meMus){meMusV=0;meMus.volume=0;meMus.pause()}
  const b=meDom.ov&&meDom.ov.querySelector('.al-mus');if(b)b.outerHTML=pxEmo(alMus());const u=meDom.ov&&meDom.ov.querySelector('.al-mus');if(u)u.focus({preventScroll:true})}
 else return false;
 return true}
// Alkumusiikki pois tai päälle: nappi näkyy heti, kun musiikki alkaa soida, ja valinta jää muistiin
const alMus=()=>typeof Audio!=='undefined'&&!meGate()&&meN(SETTINGS.vol,1)>0&&meRoot==='title'&&['title','create'].includes(String(meView))?'<button type="button" class="al-mus" data-a="mus" aria-pressed="'+(SETTINGS.mus!==false)+'">'+(asIcon(SETTINGS.mus===false?'sound-off':'sound-on',18)||(SETTINGS.mus===false?'🔇':'🔊'))+'<span>'+(SETTINGS.mus===false?LL('Musiikki päälle','Music on'):LL('Musiikki pois','Music off'))+'</span></button>':'';
// ---------- Mittarit: nappi, laatikko ja piilotus ----------
// Piilossa oleva mittari käy näkyvissä, kun se muuttuu (5 s), ja pysyy näkyvissä, jos se on punaisella.
let alEd={},alEdS=null,alAuk=false;const alNy={},alNyt=l=>(alNy[l]||0)>Date.now();
const alB=document.createElement('button'),alD=document.createElement('div');
alB.id='al-b';alB.type='button';alD.id='al-dr';alD.hidden=true;
function alSync(){try{document.body.classList.toggle('al-mit',alPiilo());alB.innerHTML=(asIcon('sound-waves',20)||'📊')+'<i aria-hidden="true">▾</i>'}catch(e){}
 const t=LL('Mittarit: mihin mikäkin vaikuttaa','Meters: what each one does');alB.title=t;alB.setAttribute('aria-label',t);alB.setAttribute('aria-expanded',String(alAuk))}
const alSisus=()=>pxEmo(alMittarit()+'<div class="al-n"><button type="button" data-al="pida" aria-pressed="'+!alPiilo()+'">'+(alPiilo()?LL('Pidä mittarit näkyvissä','Keep the meters on screen'):LL('Näytä vain viikko ja raha','Show only the week and money'))+'</button><button type="button" data-al="ohje">'+LL('Näin peli toimii','How the game works')+'</button></div>');
function alPiirra(){const e=MB?$('al-mb'):alAuk?alD:null;if(e&&(!MB||document.body.classList.contains('mb-info')))e.innerHTML=alSisus()}
function alAuki(v){if(v===alAuk)return;alAuk=v;if(v)emit('teko','mittarit');alD.hidden=!v;alSync();if(v){if(alD.parentNode!==document.body)document.body.appendChild(alD);alPiirra();const r=alB.getBoundingClientRect();alD.style.left=Math.max(12,Math.min(innerWidth-12-alD.offsetWidth,r.left-20))+'px';alD.style.top=Math.round(r.bottom+8)+'px';alVihjePois()}}
function alPida(v){SETTINGS.mitt=v?1:2;try{meSaveSettings()}catch(e){}alSync();const u=()=>{try{renderHud()}catch(e){}};if(MB)u();else setTimeout(u,600)} // koneella mittarit liukuvat ensin paikoilleen
function alNappi(e){const b=/** @type {any} */(e.target).closest?.('[data-al]');if(!b)return;const a=b.getAttribute('data-al');uiSnd('select',.4);
 if(a==='pida'){alPida(alPiilo());alPiirra()}else{alAuki(false);document.body.classList.remove('mb-info');if(!meView&&mePauseOk()){if(!dlg&&!PANELS[screen])openDlg(ME_HOLD);meBack='close';meShow('credits')}}}
alB.onclick=()=>{alAuki(!alAuk);uiSnd('open',.4);alB.blur()};alD.addEventListener('click',alNappi);
on('hud',()=>{if(!S)return;const vert=alEdS===S,els=[...document.querySelectorAll('#hud .stat')];alEdS=S;let n=0,uusi=false;
 HUD_STATS.forEach(f=>{let a=null;try{a=f()}catch(e){}if(!a)return;const k=String(a[0]),v=String(a[1]),e=els[n++];if(vert&&alEd[k]!=null&&alEd[k]!==v){alNy[k]=Date.now()+5000;uusi=true}alEd[k]=v;if(e&&e.classList&&alNyt(k))e.classList.add('al-nyt')});
 if(uusi&&alPiilo())setTimeout(()=>{if(MB)try{renderHud()}catch(e){}else document.querySelectorAll('#hud .al-nyt'/*nimi*/).forEach(e=>{if(!Object.values(alNy).some(t=>t>Date.now()))e.classList.remove('al-nyt')})},5100);
 alPiirra()});
// ---------- Vihje: mittarit näkyvät hetken, sitten ne siirtyvät napin taakse ----------
// Aika kuluu vain, kun pelaaja on kylässä eikä mikään ikkuna ole auki.
let alVt=0,alV=null;
const alVihjeOk=()=>alUusi()&&pcHas()&&SETTINGS.hints!==false&&(SETTINGS.mitt===0||alVt>0)&&String(screen)==='world'&&!dlg&&!meView&&!window.MB_EHD&&(MB||huOn);
function alVihjePois(){if(alV)alV.remove();alV=null;document.body.classList.remove('al-vh');alB.classList.remove('hehku');const b=$('mb-infob');if(b)b.classList.remove('hehku');if(alVt>0){if(SETTINGS.mitt===0)alPida(false);alVt=-1}}
function alVihje(dt){if(alVt<0)return;if(!alVihjeOk()){if(alV){alV.hidden=true;document.body.classList.remove('al-vh')}return}
 alVt+=dt;if(alVt<2)return;const nap=MB?$('mb-infob'):alB;if(!nap)return;
 if(!alV){alV=document.createElement('button');alV.type='button';alV.id='al-v';alV.innerHTML='<b>'+LL('Mittarit ovat täällä','Your meters are here')+'</b><span>'+LL('Napauta, niin näet myös, mihin mikäkin vaikuttaa.','Tap to see what each one does.')+'</span>';alV.onclick=()=>{alVihjePois();if(MB)nap.click();else alAuki(true)};document.body.appendChild(alV);nap.classList.add('hehku')}
 const py=MB&&!MB_LAND;alV.hidden=false;document.body.classList.toggle('al-vh',py);const r=nap.getBoundingClientRect(),j=MB&&$('mb-jb'),q=j&&j.offsetWidth?j.getBoundingClientRect():r;
 if(py){alV.style.left='8px';alV.style.top=Math.round(r.bottom+9)+'px';alV.style.maxWidth=Math.min(300,innerWidth-80)+'px';alV.style.setProperty('--nx',Math.round(r.left+r.width/2-14)+'px')}
 else if(MB){alV.style.left=Math.round(q.right+12)+'px';alV.style.top=Math.round(r.top-2)+'px';alV.style.maxWidth=Math.max(150,Math.min(250,innerWidth-q.right-74))+'px'}
 else{alV.style.left=Math.round(Math.max(12,r.left-16))+'px';alV.style.top=Math.round(r.bottom+12)+'px'}
 alV.className=py?'yl py':MB?'vas':'yl';
 if(alVt>10&&SETTINGS.mitt===0)alPida(false);if(alVt>14)alVihjePois()}
on('frame',alVihje);on('load',()=>{if(alV)alV.remove();alV=null;alVt=0;document.body.classList.remove('al-vh')});on('assets',k=>{if(k==='ico')alSync()});on('ready',alSync);
on('screen',()=>alAuki(false));
addEventListener('keydown',e=>{if(alAuk&&e.key==='Escape'){alAuki(false);e.stopPropagation();e.preventDefault()}},true);
addEventListener('pointerdown',e=>{const n=/** @type {any} */(e.target);if(alAuk&&n&&!alD.contains(n)&&!alB.contains(n))alAuki(false)},true);
addCss(`
.me-box .me-idea{max-width:560px;margin:14px auto 0;padding:7px 14px;border-radius:16px;background:radial-gradient(closest-side,#0d0828b8,#0d082860 75%,#0d082800);color:#fff7e2;font-size:clamp(15.5px,2.3vh,18px);line-height:1.45;text-align:center;text-wrap:balance;text-shadow:0 1px 8px #0a0626,0 0 3px #0a0626}
#me-ov .me-v-title .me-menu.me-uusi{max-width:420px;grid-template-columns:1fr}
#me-ov .me-uusi>button.main{min-height:66px;font-size:19px}
#me-ov .me-v-title .me-uusi>button.me-ls{justify-self:center;align-self:center;width:auto;min-width:130px;margin:0 auto;text-align:center;min-height:44px;padding:6px 20px;background:#1a1240b0;border-color:#a58cff40;font-size:14px;box-shadow:none}
.me-ls i{font-style:normal;display:inline-block;transition:transform .2s}.me-ls[aria-expanded=true] i{transform:rotate(180deg)}
#me-lisaa{margin-top:12px}#me-lisaa[hidden]{display:none!important}
.al-ks{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}
.al-k{border-radius:14px;overflow:hidden;background:#ffffff12;border:1px solid #b7a0ff40}.al-k img{display:block;width:100%;height:auto;aspect-ratio:640/416;object-fit:cover}
.al-k>div{padding:9px 12px 11px}.al-k b{display:block;font-size:calc(16px*var(--fk,1));color:#ffe9a8}.al-k em{font-style:normal;color:#8dffc0;margin-right:3px}.al-k p{margin:3px 0 0;font-size:calc(14px*var(--fk,1));line-height:1.4;color:#efe8ff}
.al-r{margin:4px 2px 12px;line-height:1.45;color:#d9cff7}
.al-mus{position:absolute;z-index:3;top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));display:flex;align-items:center;gap:7px;min-height:44px;padding:6px 14px;border:1px solid #b7a0ff66;border-radius:22px;background:#1a1240d0;color:#f4eeff;font-size:13.5px;font-weight:650}.al-mus:hover{border-color:#ffd98a}.al-mus svg{display:block}
.me-v-nain .me-foot .main{text-align:center;justify-content:center;flex:1 1 200px;min-height:54px;font-size:18px}
@media(max-width:560px){.al-ks{grid-template-columns:1fr;gap:8px}.al-k{display:grid;grid-template-columns:38% 1fr;align-items:center}.al-k img{height:100%;min-height:92px;aspect-ratio:auto}}
@media(max-height:430px){.me-v-nain h2{margin:0 0 6px}.al-ks{margin:6px 0;gap:8px}.al-k img{aspect-ratio:640/215}.al-k>div{padding:5px 9px 7px}.al-k p{font-size:13px;line-height:1.3}.al-r{margin:2px 2px 6px;font-size:13px}.me-box .me-idea{margin-top:6px;font-size:14.5px}}
/* mittarit */
.al-m{list-style:none;margin:0;padding:0}.al-m li{display:flex;gap:10px;padding:8px 2px;border-top:1px solid #ffffff17}.al-m li:first-child{border-top:0}
.al-m .al-i{flex:none;width:24px;height:24px;margin-top:1px}.al-m .al-i svg{display:block;width:24px;height:24px}.al-m li>div{flex:1;min-width:0}
.al-m b{font-size:calc(14px*var(--fk,1));color:#fff3cc}.al-m strong{font-size:calc(14px*var(--fk,1));color:#fff;margin-left:4px}.al-m .lo strong{color:#ff9aa8}.al-m .mid strong{color:#ffd08a}
.al-m u{display:inline-block;vertical-align:middle;width:64px;height:6px;margin-left:8px;border-radius:4px;overflow:hidden;background:#0a0620b0;text-decoration:none}.al-m u i{display:block;height:100%;background:var(--g)}.al-m .lo u i{background:var(--r)}.al-m .mid u i{background:var(--o)}
.al-m p{margin:2px 0 0;font-size:calc(13px*var(--fk,1));line-height:1.35;color:#d3c9f2}
.al-n{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.al-n button{flex:1 1 150px;min-height:44px;padding:6px 12px;border-radius:12px;border:1px solid #a58cff66;background:linear-gradient(180deg,#4a3a8ac7,#2a1f5ccc);color:#fff8ea;font-size:13.5px;font-weight:650}
#al-b{display:none}body.hud3 #hu-bar #al-b{display:flex;align-items:center;justify-content:center;gap:4px;flex:none;width:58px;height:44px;margin-right:auto;padding:0;border:1px solid var(--hl);border-radius:14px;background:var(--hg);color:#efe8ff}
#al-b i{font-style:normal;font-size:12px;opacity:.85}#al-b[aria-expanded=true]{border-color:#ffd98a}
#al-dr{position:fixed;z-index:45;width:600px;max-width:calc(100vw - 24px);max-height:calc(100vh - 84px);overflow:auto;padding:8px 14px 12px;border:1px solid var(--hl,#b7a0ff57);border-radius:16px;background:linear-gradient(180deg,#2b1f58f7,#150f33fa);box-shadow:0 14px 50px #04020fd0}#al-dr[hidden]{display:none}
/* napit pysyvät näkyvissä laatikon alareunassa, vaikka mittareita on monta */
#al-dr .al-n,body.mb-port #mb-drawer .al-n{position:sticky;bottom:-12px;margin:0 -14px -12px;padding:9px 14px 12px;background:#170f36;border-top:1px solid #ffffff24}body.mb-port #mb-drawer .al-n{bottom:-8px;margin:0 -8px -8px;padding:8px}
body.hud3 #hud .stat{max-width:260px;transition:max-width .5s,padding .5s,opacity .35s}
body.hud3.al-mit #hud .stat:not(.st-wk,.st-mo,.lv-lo,.al-nyt){max-width:0!important;padding:0!important;opacity:0;overflow:hidden;visibility:hidden;transition:max-width .5s,padding .5s,opacity .35s,visibility 0s .5s}
#mb-drawer #hud{display:none}
#al-v{position:fixed;z-index:44;max-width:280px;padding:9px 13px;text-align:left;border:0;border-radius:13px;background:#ffe27a;color:#241a08;box-shadow:0 6px 24px #04020f99;font-size:13px;line-height:1.35;white-space:normal;animation:al-esiin .3s}#al-v[hidden]{display:none}
#al-v b{display:block;font-size:14.5px;color:#241a08}#al-v::before{content:'';position:absolute;width:12px;height:12px;background:inherit;transform:rotate(45deg)}#al-v.yl::before{top:-5px;left:39px}#al-v.py::before{left:var(--nx,16px)}body.mob.al-vh #me-goal{margin-top:74px}#al-v.vas::before{left:-5px;top:17px}
#al-b.hehku,#mb-infob.hehku{border-color:#ffe27a!important;box-shadow:0 0 0 3px #ffe27a66}
@keyframes al-esiin{from{opacity:0;transform:translateY(-6px)}}
body.me-rfx #al-v{animation:none}body.me-rfx #hud .stat{transition:none!important}
@media(prefers-reduced-motion:reduce){#al-v{animation:none}body.hud3 #hud .stat{transition:none!important}}
`/*nimi*/);
