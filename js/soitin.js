// ================= soitin.js: artistien biisit kylän taustalla (K119) =================
// Biisit lähetetään ja hyväksytään virallisella sivustolla. Peli hakee sieltä soittolistan ja soittaa biisejä kylässä.
// Rajapinta: INTEGRATION.md "Soittolista". Jos sivusto ei vastaa, peli jatkuu ilman biisejä eikä kerro siitä mitään.
// Sivustolle lähtee vain biisin tunnus ja 'play' tai 'click'. Ei tietoa pelaajasta.
const SO_LV=1,SO_MAX=500;                  // soittolistan muodon versio, pisin luettelo
const SO_ALKU=3,SO_VK=2;                   // heti auki olevat biisit; sen jälkeen yksi lisää joka toinen viikko
const SO_NAK={world:1,inside:1,fish:1};    // näkymät, joissa biisit soivat (muualla peli soittaa omaansa)
const SO_VOIMA=.45,SO_LASKE=30;            // voimakkuus taustalla, soittokerran raja sekunteina
const SO_TUORE=18e5,SO_UUSI=6e5;           // listan haku uudelleen: onnistuneen ja epäonnistuneen haun jälkeen (ms)

let soLista=[];       // sivuston hyväksytyt biisit {id,artist,title,credits,audio,duration,links}
let soHaku=false,soHakuT=0; // haku käynnissä, seuraava haku aikaisintaan
let soA=null;         // ääni: sama elementti koko ajan, koska iPhone sallii soiton elementti kerrallaan
let soNyt=null;       // biisi, joka soi tai on tauolla
let soJono=[],soEd='';// arvotut tunnukset, edellinen biisi
let soV=0,soYrit=0;   // voimakkuus, viimeisin soittoyritys
let soTauko=0;        // seuraava biisi aikaisintaan (0 = ei vielä asetettu)
let soKuul=0,soPaik=0,soLask=false,soIlm=false; // kuunneltu aika, kohta, laskettu, ilmoitettu
let soVika=0;const soRikki=new Set(),soKlik=new Set(); // peräkkäiset virheet, toimimattomat biisit, jo lasketut linkit
let soPyysi=false;    // pelaaja painoi itse soimaan (datansäästö päällä)
let soB=null,soN=null,soM=null,soMA=false,soMK='',soMD=null,soKyT=0,soKysyt=false; // K130: musiikkinappi, puhelimen oma nappi, soitin, auki, piirretty sisältö, dialogi jonka päälle avattiin, kysymyksen ajastus, kysytty tällä kerralla
let soVeto=null;      // K132: kohta (s), johon pelaaja on juuri vetämässä kelausta

// ---------- Soittolista ----------
// Oma kone ja lähiverkko: tools/serve.js antaa testilistan samasta osoitteesta
const soKone=()=>{try{return/^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(String(location.origin))}catch(e){return false}};
function soOs(){try{if(soKone())return String(location.origin);return location.hostname==='suoristus.github.io'?IG_SIVUT[0]||'':''}catch(e){return''}}
const soTeksti=(t,n)=>typeof t==='string'?t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
const soLinkki=u=>typeof u==='string'&&u.length<=1000&&/^https:\/\/([a-z0-9-]+\.)+[a-z]{2,}([/?#][^\s"'<>\\`]*)?$/i.test(u);
const soPalv=u=>{const m=/^https:\/\/(?:www\.)?([^/?#]+)/i.exec(u);return m?m[1].toLowerCase():''};
// Vain sivuston oma äänitiedosto kelpaa. Palauttaa siistityn luettelon tai null, jos muoto on väärä.
function soTarkista(o,os){
 if(!o||typeof o!=='object'||o.v!==SO_LV||!Array.isArray(o.tracks)||!os)return null;const on=new Set(),r=[];
 for(const t of o.tracks){if(r.length>=SO_MAX)break;if(!t||typeof t!=='object')continue;
  const id=typeof t.id==='string'&&/^[\w-]{1,64}$/.test(t.id)?t.id:'',artist=soTeksti(t.artist,80),title=soTeksti(t.title,120);
  if(!id||on.has(id)||!artist||!title||typeof t.audio!=='string'||t.audio.length>1000||!t.audio.startsWith(os+'/')||/[\s"'<>\\]/.test(t.audio))continue;
  on.add(id);r.push({id,artist,title,credits:soTeksti(t.credits,200),audio:t.audio,duration:Math.max(0,Math.min(3600,+t.duration||0)),links:(Array.isArray(t.links)?t.links:[]).filter(soLinkki).slice(0,5)})}
 return r}
function soHae(){const os=soOs(),n=Date.now();if(!os||soHaku||n<soHakuT||typeof fetch!=='function')return false;
 soHaku=true;soHakuT=n+SO_UUSI;let kello=0,c=null;try{c=new AbortController();kello=setTimeout(()=>c.abort(),12000)}catch(e){}
 const loppu=()=>{soHaku=false;clearTimeout(kello)};
 try{fetch(os+'/api/music/playlist',{credentials:'omit',cache:'no-cache',signal:c?c.signal:undefined}).then(r=>r.ok?r.json():null).then(o=>{loppu();soUusi(soTarkista(o,os))}).catch(loppu)}catch(e){loppu()}
 return true}
function soUusi(l){if(!l)return;soLista=l;soHakuT=Date.now()+SO_TUORE;soRikki.clear();
 if(soNyt&&!l.some(t=>t.id===soNyt.id))soSeis(); // poistettu pelistä
 soAvaa();soPiirra()}

// ---------- Avautuminen: S.so.a = avatut tunnukset järjestyksessä ----------
const soS=()=>S.so&&Array.isArray(S.so.a)?S.so:(S.so={a:[]});
on('load',s=>{if(!s)return;const a=s.so&&Array.isArray(s.so.a)?s.so.a.filter(x=>typeof x==='string'&&/^[\w-]{1,64}$/.test(x)).slice(-SO_MAX):[];s.so={a};soJono=[]});
const soMaara=()=>Math.min(soLista.length,SO_ALKU+Math.floor((Math.max(1,+S.week||1)-1)/SO_VK));
const soAuki=()=>{const a=S?soS().a:[];return soLista.filter(t=>a.includes(t.id))};
// Avaa biisejä satunnaisessa järjestyksessä. Uusi biisi soi seuraavana.
function soAvaa(){if(!S||!soLista.length)return 0;const a=soS().a;let n=0;
 for(let k=soMaara()-soAuki().length;k>0;k--){const l=soLista.filter(t=>!a.includes(t.id));if(!l.length)break;const t=l[Math.floor(Math.random()*l.length)];a.push(t.id);soJono.unshift(t.id);n++}
 if(a.length>SO_MAX)a.splice(0,a.length-SO_MAX);return n}
on('week',()=>{soAvaa()});

// ---------- Soitto ----------
function soValitse(){const l=soAuki().filter(t=>!soRikki.has(t.id));if(!l.length)return null;soJono=soJono.filter(id=>l.some(t=>t.id===id));
 if(!soJono.length){soJono=l.map(t=>t.id);for(let i=soJono.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),x=soJono[i];soJono[i]=soJono[j];soJono[j]=x}}
 if(soJono.length>1&&soJono[0]===soEd)soJono.push(soJono.shift());
 const id=soJono.shift();return l.find(t=>t.id===id)||null}
function soLataa(t){
 if(!soA){soA=new Audio();soA.preload='auto';soA.addEventListener('ended',()=>{if(!soNyt)return;soLaske();soEd=soNyt.id;soSeis(12+Math.random()*18)});
  soA.addEventListener('error',()=>{if(!soNyt)return;soRikki.add(soNyt.id);soSeis(++soVika>=3?600:3)})}
 soNyt=t;soKuul=soPaik=0;soLask=soIlm=false;soV=0;soVeto=null;soYrit=0;soA.volume=0;soA.src=t.audio;soPiirra()}
function soSeis(s){soNyt=null;soTauko=Date.now()+(s||0)*1000;try{if(soA&&!soA.paused)soA.pause()}catch(e){}soPiirra()}
const soSaasto=()=>{try{const c=/** @type {any} */(navigator).connection;return!!c&&(c.saveData===true||c.type==='cellular')}catch(e){return false}};
const soPaalla=()=>SETTINGS.soky===true&&SETTINGS.biisit!==false&&(soPyysi||!soSaasto()); // K130: vasta pelaajan omasta valinnasta
// Paikka, jossa biisi saa soida: ei päävalikossa, bileissä, studiossa eikä lavatansseissa
const soPaikka=()=>!!(S&&SO_NAK[String(screen)]&&!P&&!(typeof timer!=='undefined'&&timer)&&!(meRoot==='title'&&meView)&&!(woMg&&woMg.k==='lava'));
const soSoi=()=>!!(soNyt&&soA&&!soA.paused);
function soSync(ele){try{
 if(typeof Audio==='undefined')return;const n=Date.now();let piilo=false;try{piilo=document.hidden===true}catch(e){}
 if(piilo){if(soA&&!soA.paused)soA.pause();return}
 const kuuluu=meN(SETTINGS.vol,1)>0,paikka=soPaikka(),halu=soPaalla()&&kuuluu&&paikka;
 if(paikka&&kuuluu&&n>=soHakuT)soHae(); // lista haetaan myös ennen valintaa, jotta biisejä voi tarjota
 if(soLista.length&&S&&soAuki().length<soMaara())soAvaa(); // ladattu tallennus: avatut biisit heti listaan
 soKysy(n,paikka&&kuuluu);soMini();
 if(halu&&!soNyt){if(!soTauko)soTauko=n+12000; // ensin hetki metsää
  if(soLista.length&&n>=soTauko){soAvaa();const t=soValitse();if(t)soLataa(t);else soTauko=n+30000}}
 if(!soNyt||!soA)return;
 const tv=halu?Math.min(1,SO_VOIMA*meN(SETTINGS.vol,1)):0;soV=tv>soV?Math.min(tv,soV+.03):Math.max(tv,soV-.08);soA.volume=soV;const jumissa=Math.abs(soA.volume-soV)>.02; // iPhone ei muuta voimakkuutta
 if(halu&&soA.paused&&!soA.ended&&(ele||n-soYrit>1500)){soYrit=n;const p=soA.play();if(p&&p.catch)p.catch(()=>{})}
 if(!halu&&(soV<=.001||jumissa)&&!soA.paused){soA.pause();soPiirra()}
 const k=meN(soA.currentTime),d=k-soPaik;soPaik=k;if(!soA.paused&&d>0&&d<3)soKuul+=d;
 if(!soIlm&&!soA.paused&&k>.2){soIlm=true;soVika=0;soPiirra();if(meView!=='soitto'&&!soMA)meToast('<span class="me-te">🎵</span><div><b>'+esc(soNyt.title)+'</b><i>'+esc(soNyt.artist)+'</i><small>'+LL('Napauta, niin soitin aukeaa','Tap to open the player')+'</small></div>','so-te',{ms:7000})}
 if(!soLask&&soKuul>=SO_LASKE)soLaske()}catch(e){}}
try{['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,()=>soSync(true),{passive:true,capture:true}));document.addEventListener('visibilitychange',()=>soSync());
 document.addEventListener('click',e=>{const a=/** @type {any} */(e.target)?.closest?.('a[data-so]');if(a)soLinkkiA(a.getAttribute('data-so'),a.href)},true)}catch(e){}

// ---------- Soittokerrat ja linkkien avaukset: vain biisin tunnus ----------
function soSano(id,type){if(!(soKone()||mtOk()))return false;
 try{const p=fetch(soOs()+'/api/music/event',{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({id,type})});if(p&&p.catch)p.catch(()=>{});return true}catch(e){return false}}
function soLaske(){if(!soNyt||soLask)return;const r=Math.min(SO_LASKE,(soNyt.duration||SO_LASKE)*.8);if(soKuul<r)return;soLask=true;soSano(soNyt.id,'play')}
function soLinkkiA(id,u){const k=id+' '+u;if(soKlik.has(k)||!soLista.some(t=>t.id===id))return;soKlik.add(k);soSano(id,'click')}

// ---------- Näkymä: Tauko → Soittolista ----------
const soMin=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),soAika=s=>s?soMin(s):'';
const soTek=t=>t.credits?'<span class="so-c">'+LL('Tekijät','Credits')+': '+esc(t.credits)+'</span>':'';
const soLinkit=t=>t.links.length?'<div class="so-l">'+t.links.map(u=>'<a href="'+esc(u)+'" data-so="'+t.id+'" target="_blank" rel="noopener noreferrer">'+esc(soPalv(u))+' ↗</a>').join('')+'</div>':'';
ME_VIEWS.soitto=()=>{const l=soAuki(),n=soNyt,on=soPaalla(),lisaa=soLista.length-l.length,p=soPaikka();
 return'<h2 class="me-h">'+(asIcon('musical-notes',24)||'🎵')+' '+LL('Soittolista','Playlist')+'</h2><p class="me-dim">'+LL('Artistien omia biisejä. Ne soivat taustalla, kun kuljet kylässä.','Tracks by real artists. They play in the background as you walk around the village.')+'</p>'+
  '<div class="so-n"><div><small>'+(!on?LL('Biisit eivät soi','Music is off'):!p?LL('Soi taas kylässä','Plays again in the village'):n?LL('Nyt soi','Now playing'):LL('Seuraava biisi alkaa pian','The next track starts soon'))+'</small>'+(n?'<b>'+esc(n.title)+'</b><span>'+esc(n.artist)+'</span>':'')+soKelaHtml()+'</div><div class="me-row">'+
  meBtn('soPaalle',on?LL('Lopeta soitto','Stop the music'):LL('Soita biisejä','Play music'))+(on?meBtn('soSeur',LL('Seuraava','Next'),null,{dis:!p||l.length<2}):'')+'</div></div>'+
  '<div class="so-t">'+l.map(t=>'<div class="so-b'+(n&&n.id===t.id?' so-s':'')+'"><button data-a="soTama" data-v="'+t.id+'"'+(p?'':' disabled')+' aria-label="'+LL('Soita','Play')+': '+esc(t.artist)+' – '+esc(t.title)+'">▶</button><div><b>'+esc(t.title)+'</b><span>'+esc(t.artist)+(t.duration?' · '+soAika(t.duration):'')+'</span>'+soTek(t)+soLinkit(t)+'</div></div>').join('')+'</div>'+
  (lisaa>0?'<p class="me-dim">'+LL('Lisää biisejä avautuu, kun urasi etenee.','More tracks open up as your career goes on.')+'</p>':'')+meBackBtn()};
function soPiirra(){try{if(meView!=='soitto'||!meDom.ov)return;const a=/** @type {any} */(document.activeElement),k=a&&meDom.ov.contains(a)?[a.getAttribute('data-a'),a.getAttribute('data-v')]:null,y=meDom.ov.scrollTop;meShow('soitto');meDom.ov.scrollTop=y;
 if(k&&k[0])for(const b of meDom.ov.querySelectorAll('button[data-a]'))if(b.getAttribute('data-a')===k[0]&&b.getAttribute('data-v')===k[1]){b.focus({preventScroll:true});break}}catch(e){}}
// Taukovalikon rivi näkyy vasta, kun sivustolta on saatu biisejä
const soBtn=()=>soLista.length&&String(screen)!=='studio'?meBtn('soitto',LL('Soittolista','Playlist'),soNyt&&soPaalla()?esc(soNyt.artist)+' – '+esc(soNyt.title):LL('Artistien biisejä kylän taustalla','Tracks by real artists in the village')):'';
// ---------- K132: kelaus ----------
// Säädin on soittimessa ja soittolistan yläosassa. Vedon aikana vain aika vaihtuu, ja biisi siirtyy, kun pelaaja päästää irti.
const soKesto=()=>{const d=soNyt&&soA?meN(soA.duration):0;return d>0?d:soNyt?soNyt.duration:0};
const soKohta=()=>soVeto!=null?soVeto:soNyt&&soA?meN(soA.currentTime):0;
const soKelaHtml=()=>'<div class="so-mk"'+(soNyt?'':' hidden')+'><span>'+soMin(soKohta())+'</span><input type="range" min="0" max="'+Math.max(1,Math.floor(soKesto()))+'" step="1" value="'+Math.floor(soKohta())+'" data-so-kela="1" aria-label="'+LL('Kohta biisissä','Position in the track')+'"><span>'+soMin(soKesto())+'</span></div>';
function soKelaa(s){if(!soNyt||!soA)return;const d=soKesto(),k=Math.max(0,Math.min(meN(s),d>1?d-1:0));try{soA.currentTime=k}catch(e){}soPaik=k;soKelaSync()}
function soKelaSync(){try{if(!soMA&&meView!=='soitto')return;const d=Math.floor(soKesto()),k=Math.min(d,Math.floor(soKohta())),ei=!soNyt||d<2;
 for(const e of/** @type {any} */(document.querySelectorAll('.so-mk'))){if(e.hidden!==ei)e.hidden=ei;if(ei)continue;const [a,r,b]=e.children,t=soMin(k),u=soMin(d);
  if(+r.max!==d)r.max=String(d);if(soVeto==null&&+r.value!==k)r.value=String(k);if(b.textContent!==u)b.textContent=u;
  if(a.textContent!==t){a.textContent=t;r.setAttribute('aria-valuetext',t+' / '+u)}r.style.setProperty('--k',(k/d*100).toFixed(1)+'%')}}catch(e){}}
function soIrti(){if(soVeto==null)return;const s=soVeto;soVeto=null;soKelaa(s);
 try{const a=/** @type {any} */(document.activeElement);if(a&&a.getAttribute('data-so-kela')&&!a.matches(':focus-visible'))a.blur()}catch(e){}} // hiiren jälkeen nuolinäppäimet ohjaavat taas peliä
try{document.addEventListener('input',e=>{const r=/** @type {any} */(e.target);if(r?.getAttribute?.('data-so-kela')){soVeto=meN(r.value);soKelaSync()}},true);
 ['change','pointerup','pointercancel'].forEach(t=>document.addEventListener(t,soIrti,true))}catch(e){}
// ---------- K130: musiikkinappi ja soitin ----------
// Biisit eivät soi itsestään. Kun kylässä on oltu hetki, paneeli kysyy kerran, haluaako pelaaja taustamusiikkia.
// Sen jälkeen 🎵-nappi avaa soittimen kaikkialla paitsi studiossa: biisin tiedot, kelaus, tauko, seuraava ja biisilista (K132).
// Nappi on yläreunan napeissa. Puhelimella se on kylässä ja sisällä suoraan ☰-napin alla, muualla ☰-valikossa.
const SO_KYSY=15e3; // kylässä oloaika ennen kysymystä (ms)
function soKysy(n,voi){if(SETTINGS.soky===true||soKysyt||!soLista.length){soKyT=0;return}
 const ok=voi&&!dlg&&!meView&&String(screen)==='world'&&!(typeof meTutNyt==='function'&&meTutNyt());if(!ok){soKyT=0;return}
 if(!soKyT)soKyT=n;else if(n-soKyT>=SO_KYSY){soKysyt=true;soMA=true;soMD=null;soMini()}}
function soNayta(){soMA=true;soMD=dlg;soKysyt=true;soMini()}
// Osat erikseen, jotta auki olevan paneelin napit pysyvät paikallaan (napautus ei katoa kesken uudelleenpiirron)
function soMiniOsat(){const n=soNyt,on=soPaalla(),l=soAuki().length,ky=SETTINGS.soky===true,p=soPaikka();
 const tila=!on?(n?LL('Tauolla','Paused'):LL('Biisit eivät soi','Music is off')):!p?LL('Soi taas kylässä','Plays again in the village'):meN(SETTINGS.vol,1)<=0?LL('Pelin äänet ovat pois päältä','The game sound is off'):n?LL('Nyt soi','Now playing'):LL('Seuraava biisi alkaa pian','The next track starts soon');
 return{m:ky?'p':'k',nyt:'<small>'+tila+'</small>'+(n?'<b>'+esc(n.title)+'</b><span>'+esc(n.artist)+'</span>'+soTek(n)+soLinkit(n):''),
  soi:on?'⏸ '+LL('Tauko','Pause'):'▶ '+LL('Soita','Play'),seurEi:!p||l<2&&!!n,lista:'☰ '+(ky?LL('Biisilista','Track list'):LL('Näytä biisit','Show the tracks'))+' ('+l+')'}}
function soMiniHtml(){const o=soMiniOsat(),x=meBtn('soSulje','✕',null,{cls:'so-mx'}).replace('<button','<button aria-label="'+LL('Sulje','Close')+'"'),lista='<div class="so-mr">'+meBtn('soListaan',o.lista)+'</div>';
 if(o.m==='k')return'<div class="so-mt">'+(asIcon('musical-notes',20)||'🎵')+' '+LL('Taustamusiikkia kylään?','Background music in the village?')+'</div>'+x+
  '<p>'+LL('Kylässä voi soida oikeiden suomisaundiartistien oikeita biisejä. Ne kuluttavat vähän verkkoa.','Real tracks by real suomisaundi artists can play while you walk around the village. They use a little data.')+'</p>'+
  '<div class="so-mr">'+meBtn('soKylla','▶ '+LL('Soita biisejä','Play music'))+meBtn('soEi',LL('Ei kiitos','No thanks'))+'</div>'+lista;
 return'<div class="so-mt">'+(asIcon('musical-notes',20)||'🎵')+' '+LL('Musiikki','Music')+'</div>'+x+'<div class="so-mn">'+o.nyt+'</div>'+soKelaHtml()+
  '<div class="so-mr">'+meBtn('soPaalle',o.soi)+meBtn('soSeur','⏭ '+LL('Seuraava','Next'),null,{dis:o.seurEi})+'</div>'+lista}
const soNappi=()=>!!S&&!!soLista.length&&String(screen)!=='studio'&&!(meRoot==='title'&&meView); // K132: nappi näkyy muualla paitsi studiossa (käyttäjän päätös) ja päävalikossa
function soMini(){try{if(typeof document==='undefined'||!document.body)return;
 if(!soB){const r=document.getElementById('me-btns');if(r){soB=document.createElement('button');soB.type='button';soB.className='me-ib so-ib';soB.setAttribute('data-a','soMini');
   const t=LL('Soitin: biisin tiedot, kelaus ja seuraava','Player: track info, seek and next');soB.title=t;soB.setAttribute('aria-label',t);soB.setAttribute('data-lbl',LL('Musiikki','Music'));soB.innerHTML=asIcon('musical-notes',22)||'🎵';r.insertBefore(soB,r.firstChild);
   meDom.toasts?.addEventListener('click',e=>{const k=/** @type {any} */(e.target)?.closest?.('.so-te');if(k){k.remove();soNayta()}})}}
 if(soB&&!soN){const w=document.getElementById('mb-menuw');if(w){soN=document.createElement('button');soN.type='button';soN.id='mb-so';soN.title=soB.title;soN.setAttribute('aria-label',soB.title);soN.innerHTML=soB.innerHTML;soN.addEventListener('click',()=>{soN.blur();meAct('soMini')});w.appendChild(soN)}} // js/mobile.js ladataan vasta tämän jälkeen
 if(!soM){soM=document.createElement('div');soM.id='so-m';soM.hidden=true;soM.setAttribute('role','dialog');soM.setAttribute('aria-label',LL('Musiikki','Music'));document.body.appendChild(soM);
  soM.addEventListener('click',e=>{const b=/** @type {any} */(e.target)?.closest?.('[data-a]');if(b&&!b.disabled){if(e.detail)b.blur();meAct(b.getAttribute('data-a'),b.getAttribute('data-v'))}}); // hiiren jälkeen välilyönti on taas pelin toiminto
  addEventListener('keydown',e=>{if(soMA&&!meView&&e.key==='Escape'){meAct('soSulje');e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('pointerdown',e=>{const k=/** @type {any} */(e.target);if(soMA&&SETTINGS.soky===true&&soM&&!soM.contains(k)&&!(soB&&soB.contains(k))&&!(soN&&soN.contains(k))){soMA=false;soMini()}},true)}
 const peli=soNappi();document.body.classList.toggle('so-nap',peli);
 if(soB){const d=peli?'':'none';if(soB.style.display!==d)soB.style.display=d;soB.classList.toggle('so-play',soSoi());soB.setAttribute('aria-expanded',String(soMA));if(soN){soN.classList.toggle('so-play',soSoi());soN.setAttribute('aria-expanded',String(soMA))}}
 if(soMA&&(meView||!peli||dlg&&dlg!==soMD)){soMA=false;if(SETTINGS.soky!==true)soKysyt=false} // valikko tai dialogi aukesi: kysymys tulee myöhemmin uudelleen
 if(!soMA){soMK='';if(!soM.hidden)soM.hidden=true;return}
 const o=soMiniOsat(),m=o.m+LL('fi','en');
 if(soMK!==m){soMK=m;soM.innerHTML=pxEmo(soMiniHtml());soM.hidden=false;soKelaSync();return}
 const aseta=(q,h)=>{const e=/** @type {any} */(soM.querySelector(q));if(e&&e._h!==h){e._h=h;e.innerHTML=pxEmo(h)}};
 aseta('.so-mn',o.nyt);aseta('[data-a="soPaalle"]',o.soi);aseta('[data-a="soListaan"]',o.lista);
 const s=/** @type {any} */(soM.querySelector('[data-a="soSeur"]'));if(s&&s.disabled!==o.seurEi)s.disabled=o.seurEi;soKelaSync()}catch(e){}}
function soAct(a,v){
 switch(a){
  case'soitto':meWake();meShow('soitto');return true;
  case'soPaalle':{const p=!soPaalla();soPyysi=p;meSet('biisit',p);soTauko=1;soSync(true);soPiirra();soMini();return true}
  case'soSeur':if(soNyt)soEd=soNyt.id;soSeis();if(!soPaalla()){soPyysi=true;meSet('biisit',true)}soSync(true);soPiirra();soMini();return true;
  case'soMini':if(soMA){soMA=false;soMini()}else soNayta();return true;
  case'soKylla':soPyysi=true;meSet('biisit',true);soTauko=1;soSync(true);soMini();return true;
  case'soEi':meSet('biisit',false);soMA=false;soMini();meToast('<span class="me-te">🎵</span><div>'+LL('Biisit saa soimaan myöhemmin musiikkinapista.','You can turn the music on later from the music button.')+'</div>');return true;
  case'soSulje':soMA=false;soMini();return true;
  case'soListaan':soMA=false;soMini();meWake();if(!meView){if(!dlg&&!PANELS[screen]&&mePauseOk())openDlg(ME_HOLD);meBack='close';meRoot='pause'}meShow('soitto');return true; // takaisin suoraan peliin
  case'soTama':{const t=soAuki().find(x=>x.id===v);if(!t||!soPaikka())return true;soPyysi=true;if(SETTINGS.biisit===false)meSet('biisit',true);if(!soNyt||soNyt.id!==t.id){soRikki.delete(t.id);soLataa(t)}soSync(true);soPiirra();return true}}
 return false}
addCss(`
.so-n{background:#7dff6a14;border:1px solid #7dff6a55;border-radius:14px;padding:12px;margin-bottom:12px}.so-n b{display:block;font-size:18px;overflow-wrap:anywhere}.so-n small{color:var(--dim)}.so-n span{font-size:14px;overflow-wrap:anywhere}
.so-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:8px}.so-b{display:flex;gap:10px;align-items:flex-start;background:#ffffff0d;border:1px solid #a58cff3d;border-radius:12px;padding:8px}.so-b.so-s{border-color:var(--g)}
.so-b>button{flex:none;width:44px;min-width:44px;height:44px;min-height:44px;padding:0;text-align:center;justify-content:center}.so-b>div{min-width:0;flex:1}.so-b b{display:block;font-size:15px;overflow-wrap:anywhere}.so-b span{font-size:13px;color:var(--dim);overflow-wrap:anywhere}
.so-b .so-c,.so-mn .so-c{display:block;margin-top:2px}.so-mn .so-c{font-size:13px;color:var(--dim,#c9bfe8)}
.so-l{display:flex;flex-wrap:wrap;gap:4px 14px}.so-l a{display:inline-flex;align-items:center;min-height:44px;font-size:14px;color:var(--g);overflow-wrap:anywhere}
#so-m{position:fixed;z-index:40;top:calc(62px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:min(340px,calc(100vw - 24px));max-height:calc(100vh - 74px);overflow:auto;padding:12px 14px;border:1px solid var(--hl,#b7a0ff57);border-radius:16px;background:linear-gradient(180deg,#2b1f58f7,#150f33fa);box-shadow:0 14px 50px #04020fd0;color:#f4eeff;font-size:14.5px}
#so-m[hidden]{display:none}#so-m p{margin:8px 0 2px;line-height:1.4}.so-mt{font-weight:700;font-size:16px;display:flex;align-items:center;gap:6px;padding-right:44px}
#so-m .so-mx{position:absolute;top:6px;right:6px;width:44px;min-width:44px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center}.so-mn{margin-top:6px}.so-mn small{display:block;color:var(--dim,#c9bfe8)}.so-mn b{display:block;font-size:17px;overflow-wrap:anywhere}.so-mn span{overflow-wrap:anywhere}
.so-mr{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.so-mr button{flex:1 1 auto;min-height:44px;padding:6px 12px;border-radius:14px;border:1px solid #a58cff66;background:linear-gradient(180deg,#4a3a8ac7,#2a1f5ccc);color:#fff8ea;font:inherit;cursor:pointer}.so-mr button:disabled{opacity:.45;cursor:default}
#me-btns .so-ib.so-play,#mb-so.so-play{border-color:var(--g,#7dff6a)!important}
.so-mk{display:flex;align-items:center;gap:10px;margin-top:4px}.so-mk[hidden]{display:none}.so-mk>span{flex:none;min-width:34px;font-size:13px;font-variant-numeric:tabular-nums;color:var(--dim,#c9bfe8)}.so-mk>span:last-child{text-align:right}
.so-mk input{flex:1;min-width:0;width:100%;height:44px;margin:0;padding:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:none}
.so-mk input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--g,#7dff6a) var(--k,0%),#ffffff2e var(--k,0%))}.so-mk input::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--g,#7dff6a) var(--k,0%),#ffffff2e var(--k,0%))}
.so-mk input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-7px;border:0;border-radius:50%;background:#fff8ea;box-shadow:0 1px 5px #0009}.so-mk input::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:#fff8ea;box-shadow:0 1px 5px #0009}
.so-mk input:focus-visible{outline:2px solid #ffd98a;outline-offset:-8px;border-radius:12px}
@media (max-height:480px){#so-m{top:calc(6px + env(safe-area-inset-top));right:calc(58px + env(safe-area-inset-right));max-height:calc(100vh - 12px);padding:8px 14px}.so-mr{margin-top:6px}}
.me-toast.so-te{pointer-events:auto;cursor:pointer}.me-toast.so-te small{margin-top:1px;color:var(--g,#7dff6a);font-size:12px;text-transform:none;letter-spacing:0}
#mb-so{display:none;position:absolute;top:calc(100% + 6px);right:0;width:44px;height:44px;min-height:0;padding:0;border-radius:11px;align-items:center;justify-content:center;font-size:18px;line-height:1;background:linear-gradient(180deg,#3a2c66e8,#251b48e8);border:2px solid #7b66b0;color:#fff4dc;box-shadow:inset 0 1px 0 #ffffff2b,0 2px 6px #0006}
body.mob.so-nap:not(.mb-menu):is(.mb-s-world,.mb-s-inside,.mb-s-fish) #mb-so{display:flex}body.mob.so-nap:is(.mb-s-world,.mb-s-inside,.mb-s-fish) #me-btns .so-ib{display:none}
`);
