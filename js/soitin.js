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
 soNyt=t;soKuul=soPaik=0;soLask=soIlm=false;soV=0;soYrit=0;soA.volume=0;soA.src=t.audio;soPiirra()}
function soSeis(s){soNyt=null;soTauko=Date.now()+(s||0)*1000;try{if(soA&&!soA.paused)soA.pause()}catch(e){}soPiirra()}
const soSaasto=()=>{try{const c=/** @type {any} */(navigator).connection;return!!c&&(c.saveData===true||c.type==='cellular')}catch(e){return false}};
const soPaalla=()=>SETTINGS.biisit!==false&&(soPyysi||!soSaasto());
// Paikka, jossa biisi saa soida: ei päävalikossa, bileissä, studiossa eikä lavatansseissa
const soPaikka=()=>!!(S&&SO_NAK[String(screen)]&&!P&&!(typeof timer!=='undefined'&&timer)&&!(meRoot==='title'&&meView)&&!(woMg&&woMg.k==='lava'));
const soSoi=()=>!!(soNyt&&soA&&!soA.paused);
function soSync(ele){try{
 if(typeof Audio==='undefined')return;const n=Date.now();let piilo=false;try{piilo=document.hidden===true}catch(e){}
 if(piilo){if(soA&&!soA.paused)soA.pause();return}
 const halu=soPaalla()&&meN(SETTINGS.vol,1)>0&&soPaikka();
 if(halu&&!soNyt){if(n>=soHakuT)soHae();if(!soTauko)soTauko=n+12000; // ensin hetki metsää
  if(soLista.length&&n>=soTauko){soAvaa();const t=soValitse();if(t)soLataa(t);else soTauko=n+30000}}
 if(!soNyt||!soA)return;
 const tv=halu?Math.min(1,SO_VOIMA*meN(SETTINGS.vol,1)):0;soV=tv>soV?Math.min(tv,soV+.03):Math.max(tv,soV-.08);soA.volume=soV;const jumissa=Math.abs(soA.volume-soV)>.02; // iPhone ei muuta voimakkuutta
 if(halu&&soA.paused&&!soA.ended&&(ele||n-soYrit>1500)){soYrit=n;const p=soA.play();if(p&&p.catch)p.catch(()=>{})}
 if(!halu&&(soV<=.001||jumissa)&&!soA.paused){soA.pause();soPiirra()}
 const k=meN(soA.currentTime),d=k-soPaik;soPaik=k;if(!soA.paused&&d>0&&d<3)soKuul+=d;
 if(!soIlm&&!soA.paused&&k>.2){soIlm=true;soVika=0;soPiirra();if(meView!=='soitto')meToast('<span class="me-te">🎵</span><div><b>'+esc(soNyt.title)+'</b><i>'+esc(soNyt.artist)+'</i></div>')}
 if(!soLask&&soKuul>=SO_LASKE)soLaske()}catch(e){}}
try{['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,()=>soSync(true),{passive:true,capture:true}));document.addEventListener('visibilitychange',()=>soSync());
 document.addEventListener('click',e=>{const a=/** @type {any} */(e.target)?.closest?.('a[data-so]');if(a)soLinkkiA(a.getAttribute('data-so'),a.href)},true)}catch(e){}

// ---------- Soittokerrat ja linkkien avaukset: vain biisin tunnus ----------
function soSano(id,type){if(!(soKone()||mtOk()))return false;
 try{const p=fetch(soOs()+'/api/music/event',{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({id,type})});if(p&&p.catch)p.catch(()=>{});return true}catch(e){return false}}
function soLaske(){if(!soNyt||soLask)return;const r=Math.min(SO_LASKE,(soNyt.duration||SO_LASKE)*.8);if(soKuul<r)return;soLask=true;soSano(soNyt.id,'play')}
function soLinkkiA(id,u){const k=id+' '+u;if(soKlik.has(k)||!soLista.some(t=>t.id===id))return;soKlik.add(k);soSano(id,'click')}

// ---------- Näkymä: Tauko → Soittolista ----------
const soAika=s=>s?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'';
const soLinkit=t=>t.links.length?'<div class="so-l">'+t.links.map(u=>'<a href="'+esc(u)+'" data-so="'+t.id+'" target="_blank" rel="noopener noreferrer">'+esc(soPalv(u))+' ↗</a>').join('')+'</div>':'';
ME_VIEWS.soitto=()=>{const l=soAuki(),n=soNyt,on=soPaalla(),lisaa=soLista.length-l.length,p=soPaikka();
 return'<h2 class="me-h">'+(asIcon('musical-notes',24)||'🎵')+' '+LL('Soittolista','Playlist')+'</h2><p class="me-dim">'+LL('Artistien omia biisejä. Ne soivat taustalla, kun kuljet kylässä.','Tracks by real artists. They play in the background as you walk around the village.')+'</p>'+
  '<div class="so-n"><div><small>'+(!on?LL('Biisit eivät soi','Music is off'):!p?LL('Soi taas kylässä','Plays again in the village'):n?LL('Nyt soi','Now playing'):LL('Seuraava biisi alkaa pian','The next track starts soon'))+'</small>'+(n?'<b>'+esc(n.title)+'</b><span>'+esc(n.artist)+'</span>':'')+'</div><div class="me-row">'+
  meBtn('soPaalle',on?LL('Lopeta soitto','Stop the music'):LL('Soita biisejä','Play music'))+(on?meBtn('soSeur',LL('Seuraava','Next'),null,{dis:!p||l.length<2}):'')+'</div></div>'+
  '<div class="so-t">'+l.map(t=>'<div class="so-b'+(n&&n.id===t.id?' so-s':'')+'"><button data-a="soTama" data-v="'+t.id+'"'+(p?'':' disabled')+' aria-label="'+LL('Soita','Play')+': '+esc(t.artist)+' – '+esc(t.title)+'">▶</button><div><b>'+esc(t.title)+'</b><span>'+esc(t.artist)+(t.duration?' · '+soAika(t.duration):'')+'</span>'+(t.credits?'<span class="so-c">'+LL('Tekijät','Credits')+': '+esc(t.credits)+'</span>':'')+soLinkit(t)+'</div></div>').join('')+'</div>'+
  (lisaa>0?'<p class="me-dim">'+LL('Lisää biisejä avautuu, kun urasi etenee.','More tracks open up as your career goes on.')+'</p>':'')+meBackBtn()};
function soPiirra(){try{if(meView!=='soitto'||!meDom.ov)return;const a=/** @type {any} */(document.activeElement),k=a&&meDom.ov.contains(a)?[a.getAttribute('data-a'),a.getAttribute('data-v')]:null,y=meDom.ov.scrollTop;meShow('soitto');meDom.ov.scrollTop=y;
 if(k&&k[0])for(const b of meDom.ov.querySelectorAll('button[data-a]'))if(b.getAttribute('data-a')===k[0]&&b.getAttribute('data-v')===k[1]){b.focus({preventScroll:true});break}}catch(e){}}
// Taukovalikon rivi näkyy vasta, kun sivustolta on saatu biisejä
const soBtn=()=>soLista.length?meBtn('soitto',LL('Soittolista','Playlist'),soNyt&&soPaalla()?esc(soNyt.artist)+' – '+esc(soNyt.title):LL('Artistien biisejä kylän taustalla','Tracks by real artists in the village')):'';
function soAct(a,v){
 switch(a){
  case'soitto':meWake();meShow('soitto');return true;
  case'soPaalle':{const p=!soPaalla();soPyysi=p;meSet('biisit',p);soTauko=1;soSync(true);soPiirra();return true}
  case'soSeur':if(soNyt)soEd=soNyt.id;soSeis();soSync(true);soPiirra();return true;
  case'soTama':{const t=soAuki().find(x=>x.id===v);if(!t||!soPaikka())return true;soPyysi=true;if(SETTINGS.biisit===false)meSet('biisit',true);if(!soNyt||soNyt.id!==t.id){soRikki.delete(t.id);soLataa(t)}soSync(true);soPiirra();return true}}
 return false}
addCss(`
.so-n{background:#7dff6a14;border:1px solid #7dff6a55;border-radius:14px;padding:12px;margin-bottom:12px}.so-n b{display:block;font-size:18px;overflow-wrap:anywhere}.so-n small{color:var(--dim)}.so-n span{font-size:14px;overflow-wrap:anywhere}
.so-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:8px}.so-b{display:flex;gap:10px;align-items:flex-start;background:#ffffff0d;border:1px solid #a58cff3d;border-radius:12px;padding:8px}.so-b.so-s{border-color:var(--g)}
.so-b>button{flex:none;width:44px;min-width:44px;height:44px;min-height:44px;padding:0;text-align:center;justify-content:center}.so-b>div{min-width:0;flex:1}.so-b b{display:block;font-size:15px;overflow-wrap:anywhere}.so-b span{font-size:13px;color:var(--dim);overflow-wrap:anywhere}
.so-b .so-c{display:block;margin-top:2px}
.so-l{display:flex;flex-wrap:wrap;gap:4px 14px}.so-l a{display:inline-flex;align-items:center;min-height:44px;font-size:14px;color:var(--g);overflow-wrap:anywhere}
`);
