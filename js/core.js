// ================= core.js: yhteinen runko (ÄLÄ muokkaa muista moduuleista käsin – laajenna rekistereiden kautta) =================
// ---------- Apurit ----------
const $=id=>document.getElementById(id);
const cl=v=>Math.max(0,Math.min(100,Math.round(v)));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const R=(a,b)=>a+Math.random()*(b-a);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---------- Kieli (fi/en) ----------
// LL('suomeksi','in English') palauttaa tekstin valitulla kielellä. Kieli luetaan kerran latauksessa; vaihto tallentaa ja lataa sivun uudelleen,
// joten myös latausvaiheessa rakennetut taulukot (tapahtumat, tuotteet…) tulevat oikealla kielellä. Nimet pysyvät suomeksi.
// SM_KIELI = arvattu kieli, kun pelaaja ei ole vielä valinnut (latausruutu, saundimetsa.html, K100).
const LANG=(()=>{try{const l=localStorage.getItem('sm_lang')||/** @type {any} */(window).SM_KIELI;return l==='en'?'en':'fi'}catch(e){return'fi'}})();
const EN=LANG==='en';
/** Kaksikielinen teksti: suomi aina, englanti kun EN-kieli on valittu.
 * @param {any} fi @param {any} [en] @returns {any} (yleensä merkkijono; joskus luku tai funktio) */
function LL(fi,en){return EN&&en!=null?en:fi}
function setLang(l){try{localStorage.setItem('sm_lang',l==='en'?'en':'fi')}catch(e){}try{if(typeof save==='function')save()}catch(e){}try{sessionStorage.setItem('sm_uud','1')}catch(e){}try{location.reload()}catch(e){}}
// K20: kaikki font-size:Npx kerrotaan tekstikokokertoimella --fk (1 / 1.15 / 1.3, body.me-f1/-f2 asettaa); kerroin 1 = ennallaan
const FK_RE=/font-size:\s*([0-9.]+)px/g;
function addCss(css){const s=document.createElement('style');s.textContent=String(css).replace(FK_RE,'font-size:calc($1px*var(--fk,1))');document.head.appendChild(s)}

// ---------- Tapahtumaväylä ----------
// Tapahtumat: 'load'(S) uusi/ladattu peli – varmista omat kenttäsi; 'week'(S) viikko vaihtui; 'release'(track);
// 'partyEnd'(info) bileet/keikka päättyi; 'screen'(nimi); 'hud'() HUD piirretty; 'frame'(dt); 'ready'() kaikki ladattu.
const BUS={};
/** Tilaa pelitapahtuma (esim. 'week', 'release', 'partyEnd', 'frame', 'load').
 * @param {string} ev @param {(...a:any[])=>void} fn */
function on(ev,fn){(BUS[ev]=BUS[ev]||[]).push(fn)}
/** Lähetä pelitapahtuma; kuuntelijan virhe ei kaada muita. @param {string} ev @param {...any} a */
function emit(ev,...a){(BUS[ev]||[]).forEach(f=>{try{f(...a)}catch(e){console.error('emit '+ev,e)}})}

// ---------- Tila ----------
const KEY='saundimetsa2';
const SETTINGS={vol:1,sfx:true};
let S=null;
// ---------- Skenevihko (K13): yhteinen merkintärekisteri ----------
// jReg(fn): fn() palauttaa taulukon merkintöjä {id,g,e,t,d,s:'open'|'rumor'|'done'|'cal',p,loc,wk,n:[nyt,max]}. jAll(): kaikki (kaatuva tarjoaja ohitetaan). jPinned(): kiinnitetty merkintä (S.me.pin) tai null.
const J_PROV=[],J_G=['ura','hahmot','maailma','bileet','studio','matkat','henki'],J_S=['open','rumor','done','cal'];
function jReg(fn){if(typeof fn==='function'&&!J_PROV.includes(fn)){J_PROV.push(fn);try{if(typeof meJC!=='undefined')meJC=null}catch(e){}}return J_PROV.length}
function jNorm(x){if(!x||typeof x!=='object'||x.id==null||x.t==null)return null;
 const p=+x.p,wk=+x.wk,n=Array.isArray(x.n)&&x.n.length>=2&&isFinite(+x.n[0])&&isFinite(+x.n[1])?[+x.n[0],+x.n[1]]:null;
 return{id:String(x.id),g:J_G.includes(x.g)?x.g:'ura',e:x.e==null?'📌':String(x.e),t:String(x.t),d:x.d==null?'':String(x.d),s:J_S.includes(x.s)?x.s:'open',p:isFinite(p)?Math.max(0,Math.min(9,p)):3,loc:x.loc?String(x.loc):'',wk:isFinite(wk)&&x.wk!=null?wk:null,n}}
function jAll(){const out=[],seen={};
 for(const fn of J_PROV.slice()){let a=null;try{a=fn()}catch(e){a=null}
  if(!Array.isArray(a))continue;
  for(const x of a){let m=null;try{m=jNorm(x)}catch(e){}if(!m||seen[m.id])continue;if(m.s==='cal'&&m.wk==null)continue;seen[m.id]=1;out.push(m)}}
 return out}
function jPinned(){try{const id=S&&S.me&&S.me.pin;if(!id)return null;const l=typeof meJList==='function'&&S.me?meJList():jAll();return l.find(m=>m.id===id&&m.s!=='done'&&m.s!=='rumor')||null}catch(e){return null}}
// ---------- Äänitehosteet (K13): sfx(nimi,voimakkuus) – lyhyet syntetisoidut Web Audio -äänet; hiljainen ilman käyttäjän elettä (myös node-testeissä) ----------
let SFX_OK=false,SFX_CTX=null;const SFX_LAST={};
// iPhone: pelin äänet kuuluvat, vaikka äänettömän kytkin on päällä (muuten studio olisi mykkä)
try{const q=/** @type {any} */(navigator).audioSession;if(q)q.type='playback'}catch(e){}
// Pysähtynyt ääni takaisin käyntiin. iPhonella tila on puhelun tai lukituksen jälkeen 'interrupted' eikä 'suspended'.
function acWake(c){try{if(c&&c.resume&&(c.state==='suspended'||c.state==='interrupted')){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
(function(){try{const un=()=>{SFX_OK=true;acWake(sfxCtx())};
 ['pointerdown','keydown','touchstart'].forEach(n=>{try{addEventListener(n,un,{capture:true,passive:true})}catch(e){}})}catch(e){}})();
function sfxCtx(){try{
 if(typeof ac!=='undefined'&&ac&&ac.createOscillator)return ac;
 if(typeof actx==='function'&&SFX_OK){const c=actx();if(c&&c.createOscillator)return c}
 if(!SFX_CTX){const C=typeof AudioContext!=='undefined'?AudioContext:typeof webkitAudioContext!=='undefined'?webkitAudioContext:null;if(!C||!SFX_OK)return null;SFX_CTX=new C()}
 return SFX_CTX&&SFX_CTX.createOscillator?SFX_CTX:null}catch(e){return null}}
// nuotti: [aika s, taajuus Hz, kesto s, tyyppi, voimakkuus, liuku-taajuus?]; k = kohina [aika, kesto, suodin Hz, voimakkuus, suodintyyppi]
const SFX_DEF={
 click:{n:[[0,900,.04,'square',.05,600]]},
 ok:{n:[[0,660,.08,'triangle',.12],[.07,990,.14,'triangle',.12]]},
 bad:{n:[[0,220,.12,'sawtooth',.1,150],[.1,160,.2,'sawtooth',.1,110]]},
 coin:{n:[[0,1318,.06,'square',.07],[.06,1760,.18,'square',.07]]},
 fame:{n:[[0,523,.1,'triangle',.1],[.08,659,.1,'triangle',.1],[.16,784,.1,'triangle',.1],[.24,1046,.25,'triangle',.11]]},
 door:{n:[[0,140,.14,'sine',.2,70]],k:[[0,.08,500,.1,'lowpass']]},
 step:{n:[[0,110,.05,'sine',.08,70]],k:[[0,.04,700,.05,'lowpass']]},
 ach:{n:[[0,660,.12,'triangle',.13],[.09,880,.12,'triangle',.13],[.18,1320,.35,'triangle',.13],[.18,1760,.35,'sine',.05]]},
 pop:{n:[[0,500,.07,'sine',.12,900]]},
 whoosh:{k:[[0,.3,2400,.12,'bandpass',300]]},
 bell:{n:[[0,880,.6,'sine',.12],[0,1760,.4,'sine',.05],[0,2640,.25,'sine',.03]]},
 cam:{k:[[0,.03,3000,.12,'highpass'],[.07,.05,2000,.1,'highpass']],n:[[0,1500,.02,'square',.04]]},
 splash:{k:[[0,.35,1800,.12,'bandpass',500]],n:[[0,300,.15,'sine',.06,120]]},
 fire:{k:[[0,.12,1200,.06,'highpass'],[.1,.08,1500,.05,'highpass'],[.19,.1,1000,.05,'highpass']]},
 paper:{k:[[0,.12,4000,.07,'highpass'],[.08,.08,3000,.05,'highpass']]},
 zap:{n:[[0,1800,.18,'sawtooth',.07,200]]},
 heart:{n:[[0,70,.12,'sine',.25],[.16,60,.14,'sine',.2]]},
 // K14: käyttöliittymäänien synteettiset varat (soivat vain jos assets/sfx/ui_*.wav-näytettä ei ole ladattu)
 uiSelect:{n:[[0,720,.05,'triangle',.06,520]]},uiOpen:{n:[[0,420,.09,'sine',.07,660]]},uiClose:{n:[[0,600,.07,'sine',.06,380]]},uiBack:{n:[[0,540,.07,'sine',.07,340]]},
 uiError:{n:[[0,200,.1,'sawtooth',.06,140]]},uiToggle:{n:[[0,620,.04,'square',.035],[.05,840,.05,'square',.035]]},uiConfirm:{n:[[0,660,.07,'triangle',.08],[.06,990,.12,'triangle',.08]]}};
// UI-äänen apuri: uiSnd('select'|'open'|'back'|'error'|'toggle'|'confirm'|'close',vol?) – oma nopeusrajoitus (ei ruuhkaa nopeassa klikkailussa), kunnioittaa asetuksia (sfx-funktion kautta)
const UI_LAST={};
function uiSnd(k,vol,gap){try{const n=typeof performance!=='undefined'&&performance.now?performance.now():Date.now(),g=gap==null?90:gap;if(UI_LAST[k]&&n-UI_LAST[k]<g)return false;UI_LAST[k]=n;
 return sfx('ui'+String(k).charAt(0).toUpperCase()+String(k).slice(1),vol==null?.6:vol)}catch(e){return false}}
function sfx(name,vol){try{
 const now=typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
 if(typeof asSnd==='function'){const sk=AS_SND[name]?name:SFX_SMP[name];if(sk){
  // K15: rajoitus näytteen avaimella (ei nimellä): 'door' ja 'doorOpen' samasta tapahtumasta (world + sisa/siwa) eivät soi kahdesti; ovet 450 ms, muut 60 ms
  const lk='s:'+sk,gap=(AS_SCFG[sk]&&AS_SCFG[sk].gap)||60;if(SFX_LAST[lk]&&now-SFX_LAST[lk]<gap)return true;if(asSnd(sk,vol)){SFX_LAST[lk]=now;return true}}}
 const d=SFX_DEF[name];if(!d||!SFX_OK||!SETTINGS||SETTINGS.sfx===false||SETTINGS.mute||!(SETTINGS.vol>0))return false;
 if(SFX_LAST[name]&&now-SFX_LAST[name]<45)return false;SFX_LAST[name]=now;
 const c=sfxCtx();if(!c||c.state==='suspended')return false;
 const v=Math.max(0,Math.min(1.5,vol==null?1:+vol||0))*SETTINGS.vol*.55,t0=c.currentTime+.005,out=c.createGain();out.gain.value=v;out.connect(c.destination);
 (d.n||[]).forEach(a=>{const o=c.createOscillator(),g=c.createGain(),t=t0+a[0];o.type=a[3];o.frequency.setValueAtTime(a[1],t);if(a[5])o.frequency.exponentialRampToValueAtTime(a[5],t+a[2]);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,a[4]),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+a[2]);o.connect(g);g.connect(out);o.start(t);o.stop(t+a[2]+.03)});
 (d.k||[]).forEach(a=>{const len=Math.max(1,Math.floor(c.sampleRate*a[1])),b=c.createBuffer(1,len,c.sampleRate),ch=b.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=t0+a[0];s.buffer=b;f.type=a[4];f.frequency.setValueAtTime(a[2],t);if(a[5])f.frequency.exponentialRampToValueAtTime(a[5],t+a[1]);
  g.gain.setValueAtTime(a[3],t);g.gain.exponentialRampToValueAtTime(.0001,t+a[1]);s.connect(f);f.connect(g);g.connect(out);s.start(t)});
 return true}catch(e){return false}}
// ---------- Assetit (K14): pienet CC0/CC-BY-tiedostot assets/-kansiossa – tekijät ja lisenssit assets/CREDITS.md ----------
// KAIKKI VALINNAISIA: jos fetch/kuva/ääni puuttuu (node-testit, offline ilman välimuistia, vanha selain), peli piirtää koodilla ja syntetisoi äänet kuten ennen.
// asImg(avain) → ladattu <img> tai null (piirrä aina varapiirto, kun null) · asSnd(avain,vol) → true jos näyte soi · asIcon(nimi,px?,luokka?) → inline-SVG (fill=currentColor) tai ''
// asReady(laji) → 'img'|'snd'|'ico'|'font' valmiina? · tapahtuma emit('assets',laji) kun laji latautuu · sfx(nimi) soittaa myös AS_SND-näytteet nimellä (esim. sfx('glass')), ja SFX_SMP ohjaa vanhoja nimiä näytteisiin.
const AS_IMG={panelBrown:'assets/ui/rpg_panel_brown.png',panelBeige:'assets/ui/rpg_panel_beige.png',divider:'assets/ui/divider.png',star:'assets/ui/star.png'};
PX_FILES.forEach((url,n)=>{if(url&&n!==10)AS_IMG['px'+n]=url});AS_IMG.emo=pxKuva('kuvakkeet','tavarat');
const AS_SND={glass:['fx_glass_01','fx_glass_02','fx_glass_03'],cork:'fx_plop_01',doorOpen:'fx_door_open',doorClose:'fx_door_close_01',gong:'fx_gong_01',bellS:'fx_bell_02',paperS:'fx_paper_02',splashS:'fx_splash_01',
 wood:'fx_wooden_01',box:'fx_wooded_box_open',machine:'fx_machine_02',weird:'fx_weird_03',pot:'fx_pot_01',shutter:'fx_switch_01',dishes:'fx_dishes_02',
 uiBack:'ui_back_002',uiBong:'ui_bong_001',uiClick:'ui_click_002',uiClose:'ui_close_002',uiConfirm:'ui_confirmation_002',uiDrop:'ui_drop_002',uiError:'ui_error_004',glitch:['ui_glitch_002','ui_glitch_004'],
 uiMax:'ui_maximize_003',uiOpen:'ui_open_002',uiQuestion:'ui_question_002',scratch:'ui_scratch_003',uiSelect:'ui_select_003',uiToggle:'ui_toggle_002'};
// K15: näytekohtaiset asetukset: v = voimakkuuskerroin, d = enimmäiskesto s (häivytys loppuun), gap = vähimmäisväli ms (saman näytteen toisto). Ovi soi jokaisella paikkaan astumisella, joten hiljaisemmaksi ja ei tuplana.
const AS_SCFG={doorOpen:{v:.55,d:.5,gap:450},doorClose:{v:.55,d:.5,gap:450}};
const AS_FONTS=[['Kenney Future','assets/fonts/kenney-future.ttf'],['Kenney Future Narrow','assets/fonts/kenney-future-narrow.ttf']];
// vanha sfx-nimi → AS_SND-avain; näyte soi jos ladattu, muuten vanha synteettinen ääni. 'click' jää tarkoituksella ilman näytettä (hiljainen); ach/ok/coin/fame/pop pysyvät synteettisinä.
const SFX_SMP={bad:'uiError',door:'doorOpen',bell:'bellS',paper:'paperS',splash:'splashS',cam:'shutter'};
const AS={img:{},raw:{},buf:{},ico:null,font:0,ok:{},started:0};
function asOn(){try{return typeof fetch==='function'&&typeof document!=='undefined'&&document.createElement&&typeof location!=='undefined'&&/^https?:$/.test(location.protocol)}catch(e){return false}}
function asReady(k){return !!AS.ok[k]}
function asImg(k){const i=AS.img[k];return i&&i.complete&&i.naturalWidth>0?i:null}
function asIcon(n,px,cls){try{const d=AS.ico&&AS.ico[n];if(!d)return'';px=px||18;return'<svg class="gi'+(cls?' '+cls:'')+'" width="'+px+'" height="'+px+'" viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="'+d+'"/></svg>'}catch(e){return''}}
function asDecode(){const c=sfxCtx();if(!c||!c.decodeAudioData)return;for(const f in AS.raw){const a=AS.raw[f];if(!a||AS.buf[f]!==undefined)continue;AS.buf[f]=null;
 try{const p=c.decodeAudioData(a.slice(0),b=>{AS.buf[f]=b},()=>{});if(p&&p.then)p.then(b=>{AS.buf[f]=b},()=>{})}catch(e){}}}
function asSnd(k,vol){try{if(!SFX_OK||!SETTINGS||SETTINGS.sfx===false||SETTINGS.mute||!(SETTINGS.vol>0))return false;let f=AS_SND[k];if(!f)return false;if(Array.isArray(f))f=f[Math.floor(Math.random()*f.length)];
 const c=sfxCtx();if(!c||c.state==='suspended')return false;asDecode();const b=AS.buf[f];if(!b)return false;
 const s=c.createBufferSource(),g=c.createGain();const cf=AS_SCFG[k],gv=Math.max(0,Math.min(1.5,vol==null?1:+vol||0))*SETTINGS.vol*.6*(cf&&cf.v||1);s.buffer=b;g.gain.value=gv;s.connect(g);g.connect(c.destination);
 if(cf&&cf.d&&g.gain.setValueAtTime&&g.gain.linearRampToValueAtTime){const t=c.currentTime;g.gain.setValueAtTime(gv,t+Math.max(.05,cf.d-.12));g.gain.linearRampToValueAtTime(0,t+cf.d)}
 s.start();if(cf&&cf.d&&s.stop)s.stop(c.currentTime+cf.d+.02);return true}catch(e){return false}}
function asLoad(){if(AS.started||!asOn())return;AS.started=1;
 try{let n=0,okN=0;const ks=Object.keys(AS_IMG),done=()=>{if(++n===ks.length&&okN){AS.ok.img=1;emit('assets','img')}}; // yksi epäonnistunut kuva ei saa estää ilmoitusta muista
  ks.forEach(k=>{const i=new Image();i.onload=()=>{okN++;done()};i.onerror=done;i.src=AS_IMG[k];AS.img[k]=i})}catch(e){}
 fetch('assets/icons.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&typeof j==='object'){AS.ico=j;AS.ok.ico=1;emit('assets','ico')}}).catch(()=>{});
 try{if(typeof FontFace==='function'&&document.fonts)AS_FONTS.forEach(([n,u])=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return;const ff=new FontFace(n,b);return ff.load().then(x=>{document.fonts.add(x);if(++AS.font===AS_FONTS.length){AS.ok.font=1;try{document.documentElement.classList.add('as-font')}catch(e){}}emit('assets','font')})}).catch(()=>{}))}catch(e){}
 const fs=new Set();for(const k in AS_SND)[].concat(AS_SND[k]).forEach(f=>fs.add(f));let m=0;
 fs.forEach(f=>fetch('assets/sfx/'+f+'.wav').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)AS.raw[f]=a;if(++m===fs.size){AS.ok.snd=1;emit('assets','snd');if(SFX_OK)asDecode()}}).catch(()=>{++m}))}
// ladataan heti kun skriptit ovat ajettu (ei estä pelin käynnistymistä); äänet puretaan ensimmäisen eleen jälkeen
try{if(asOn())setTimeout(asLoad,0)}catch(e){}
// Paikallinen HTML toimii ilman fetch-kutsuja ja palvelinta.
if(typeof location!=='undefined'&&location.protocol==='file:'){
 let left=PX_FILES.filter((u,n)=>u&&n!==10).length;
 PX_FILES.forEach((url,n)=>{if(!url||n===10)return;const i=new Image();AS.img['px'+n]=i;
  i.onload=i.onerror=()=>{if(--left===0)emit('assets','img')};i.src=url})}
try{addEventListener('pointerdown',()=>{try{asDecode()}catch(e){}},{capture:true,passive:true,once:true})}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}emit('save')}
// Vanhat/rikkinäiset tallennukset: perusluvut, taulukot ja oliot palautetaan järkeviksi ennen moduulien 'load'-käsittelijöitä
function fixSave(d){d.cal=Math.max(0,Math.min(47,Math.floor(+d.cal)||0)); // vanha tallennus: vuosi alkoi keväästä
 const f=fresh(),num=(v,def,lo,hi)=>{v=v==null||v===''||typeof v==='boolean'?NaN:+v;return isFinite(v)?Math.max(lo,Math.min(hi,v)):def};
 d.week=Math.max(1,Math.floor(num(d.week,1,1,1e6)));d.money=num(d.money,f.money,-1e9,1e12);d.fans=Math.max(0,num(d.fans,0,0,1e12));
 d.energy=num(d.energy,f.energy,0,100);d.insp=num(d.insp,f.insp,0,100);
 if(!Array.isArray(d.tracks))d.tracks=[];d.tracks=d.tracks.filter(t=>t&&typeof t==='object');
 if(!Array.isArray(d.log))d.log=f.log;if(!d.gear||typeof d.gear!=='object')d.gear=f.gear;
 for(const k in f.gear)d.gear[k]=num(d.gear[k],0,0,9);return d}
// d0 = tila suoraan (pilvitallennus, kun selain estää oman tallennuksen; K118)
function loadGame(d0){S=fresh();try{const d=d0||JSON.parse(localStorage.getItem(KEY));if(d&&typeof d==='object'&&d.week)S=fixSave(d)}catch(e){}emit('load',S)}
function newGame(){S=fresh();emit('load',S);save();renderHud();emit('newGame',S)}
// ---------- Kaupungit kiinni (K92) ----------
// Stadi, Porvoo, Tampere, Oulu, Tallinna ja temppeli tulevat omissa päivityksissään. Versiossa 0.5 kaupungeista on auki vain Astra, ja sinne lähtee bussi Käkiahon asemalta.
// Kehityspalvelimessa kaupungit saa auki osoitteella ?kaupungit=1. tools/build-web.js poistaa valinnan julkaisusta. Testit asettavat KP_AUKI:n (tools/smoke.js).
const KP_DEV=false;
const kpAuki=()=>!!(KP_DEV||/** @type {any} */(globalThis).KP_AUKI);
// ---------- Kalenteri (K91) ----------
// S.week = pelattu viikko (1…). S.cal = monesko viikko vuodesta oli menossa, kun peli alkoi: 0 vanhoissa tallennuksissa (kevään alku), uusi peli alkaa jouluviikosta.
// Vuodessa on 48 viikkoa: kevät 0–11, kesä 12–23, syksy 24–35, talvi 36–47. Testit asettavat WK_KEVAT:n, jolloin peli alkaa keväästä.
// K127: oikea vuodenvaihde (27.12.–6.1.) pelaajan kellosta. Kokeiluun ja testeihin: globalThis.SM_UV = 1 tai 0.
function uvAika(d){const o=/** @type {any} */(globalThis).SM_UV;if(!d&&o!=null)return !!o;d=d||new Date();const m=d.getMonth(),p=d.getDate();return m===11&&p>=27||m===0&&p<=6}
const WK_JOULU=39,WK_UUSI=40,wkAlku=()=>/** @type {any} */(globalThis).WK_KEVAT?0:WK_JOULU;
const wkOff=()=>(S&&S.cal)|0,wkN=w=>(+(w||(S&&S.week))||1)-1+wkOff(); // viikkoja kalenterin alusta
const wkPos=w=>wkN(w)%48,wkYr=w=>Math.floor(wkN(w)/48),wkAt=(y,p)=>y*48+p+1-wkOff(); // viikko vuodessa 0…47, vuosi 0…, ja takaisin peliviikoksi
/** Lisää lokirivi (uusin ensin, enintään 40). @param {''|'good'|'bad'|'ev'|string} c luokka @param {string} t HTML-teksti */
function log(c,t){S.log.unshift([c,t]);if(S.log.length>40)S.log.pop()}

// ---------- Pelaajan oma hahmo (K12): S.pc ----------
// S.pc={artist,name,look:{skin,hair,hs,shirt,pants,hat,hc,acc,dt,hood,big,x},logo:{t,f,p,s,l,a,g},done,ask,skip,sea,ren,lg,lk,v:1}
// Julkinen (kaikki turvallisia myös kun S===null): pcArtist() pcName() pcCall() pcHas() pcSet(p) · gfx.js: PLOOK (päivittyy), pcLogoDraw/pcLogoImg/pcLogoVer/pcLogoHTML · tapahtuma emit('pc',S.pc)
// Artistinimi on käyttäjän syötettä: < ja > poistetaan jo tallennuksessa, mutta HTML:ään nimi laitetaan silti aina esc():n läpi.
const PC_LOOK0={skin:'#f2c9a0',hair:'#c66bff',hs:0,shirt:'#7dff6a',pants:'#2a2a3a',hat:null,hc:'#15101f',acc:'phones',dt:1,hood:0,big:0};
const PC_HATS=['beanie','cap','wiz','sauna','fur','band','crown','tophat','police'],PC_ACCS=['glasses','shades','beard','scarf','phones','chain','bag'];
const PC_ARTMIN=2,PC_ARTMAX=24,PC_NAMEMAX=20;
function pcClean(s,max){const t=String(s==null?'':s).replace(/[<>\u0000-\u001f\u007f]/g,'').replace(/[\u200b-\u200f\u2028\u2029]/g,'').replace(/\s+/g,' ').trim(),a=Array.from(t);return a.length>max?a.slice(0,max).join('').trim():t}
const pcCol=(v,d)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v.toLowerCase():d;
const pcInt=(v,lo,hi,d)=>{v=v==null||v===''||typeof v==='boolean'||typeof v==='object'?NaN:+v;return isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d};
// K75: look.x = 3D-hahmon tarkka asu (valinnainen, null vanhoissa tallennuksissa). Nimet ovat proto3d/folk.js:n osia. Vanhat kentät (hs, hat, acc, dt, hood, big) jäävät 2D-näkymälle ja muotokuville.
const PC_X={h:['short','long','dreads','mullet','mohawk','pigtails','bald','bun','slicked','bob','kihara','afro','siili','pystö'/*nimi*/,'munkki','puolidreadit'],
 bt:['lyhyt','pitkä'/*nimi*/,'letti','viikset','mursu','pukki','sänki'/*nimi*/],ht:['beanie','cap','wiz','sauna','fur','band','crown','tophat','police','kärpässieni'/*nimi*/,'sarvet','olki','lieri','huppu','huivi','otsalamppu','kypärä'/*nimi*/,'tonttu'],
 tp:['tee','huppari','flanelli','villapaita','liivi','takki','tuulipuku','mekko','haalari','poncho'],pt:['sileä'/*nimi*/,'raita','pallo','tasku','spiraali','ruutu','norja','siksak','solmu','sieni','silmä'/*nimi*/,'raidat','maasto','kukka','huomio'],
 lg:['suora','pussi','leveä'/*nimi*/,'shortsi','trikoo','hame'],lp:['sileä'/*nimi*/,'siksak','solmu','raidat','ruutu','maasto'],sh:['tossu','kumisaapas','maihari','villasukka','paljas','huopikas','sandaali'],
 fc:['pyöreä'/*nimi*/,'pitkä'/*nimi*/,'kantti','muna','nauris'],ns:['peruna','pitkä'/*nimi*/,'nappi','koukku','leveä'/*nimi*/],bd:['normi','hintelä'/*nimi*/,'honkkeli','tukeva','pallo','karhu','päärynä'/*nimi*/,'mummo'],
 es:['normi','isot','uniset','vinot','surumieli','pienet'],br:['normi','ohuet','tuuheat','kulmikkaat','huolestuneet'],su:['hymy','virne','totinen','vino','avoin','irvi','kieli'],
 gr:['reppu','phones','kaulakuulokkeet','glasses','shades','rose','scarf','chain','glowneck','bag','vyölaukku'/*nimi*/,'kamera','essu','siivet','häntä'/*nimi*/],fx:['freckles','paint','earring','lash','trip','gloves']},PC_XC={ec:'#5a3826',h2:null,bc:null,hc2:'#fff4d8',c2:'#41aba2',c3:'#ffc954',l2:'#c66bff',sc:'#b8442f',gc:'#b35434',gc2:'#f6a144'};
// Uuden pelin lähtöhahmo 3D:ssä: sama asu, jossa pelaaja kulki ennen hahmonluontia
const PC_LOOK3={skin:'#f2c9a0',hair:'#c66bff',hs:0,shirt:'#20747b',pants:'#2a2a3a',hat:'beanie',hc:'#f17729',acc:'phones',dt:0,hood:1,big:0,x:{h:'short',bt:null,ht:'beanie',tp:'huppari',pt:'spiraali',lg:'suora',lp:'sileä'/*nimi*/,sh:'maihari',fc:'pyöreä'/*nimi*/,ns:'peruna',bd:'normi',es:'normi',br:'normi',su:'hymy',gr:['reppu','phones'],fx:[],ec:'#5a3826',h2:null,bc:null,hc2:'#ffc954',c2:'#41aba2',c3:'#ffc954',l2:'#c66bff',sc:'#b8442f',gc:'#b35434',gc2:'#f6a144'}};
function pcX(x){if(!x||typeof x!=='object'||Array.isArray(x))return null;const o={};for(const k in PC_X){const a=PC_X[k];if(k==='gr'||k==='fx')o[k]=Array.isArray(x[k])?a.filter(v=>x[k].includes(v)):[];else o[k]=a.includes(x[k])?x[k]:k==='bt'||k==='ht'?null:a[0]}
 for(const k in PC_XC)o[k]=pcCol(x[k],PC_XC[k]);return o}
// Tarkka asu → vanhat kentät (muotokuvat, 2D-kadut). Muuttaa oliota L.
function pcFlat(L){const x=L&&L.x;if(!x)return L;const H={kihara:0,afro:0,siili:6,pystö:4,munkki:6,puolidreadit:2},T={kärpässieni:'cap',olki:'cap',lieri:'tophat',huppu:'beanie',huivi:'band',otsalamppu:'band',kypärä:'cap',tonttu:'beanie',sarvet:'band'};
 L.hs=x.h in H?H[x.h]:Math.max(0,PC_X.h.indexOf(x.h));L.hat=x.ht?T[x.ht]||x.ht:null;L.hood=x.tp==='huppari'?1:0;L.big=x.bd==='tukeva'||x.bd==='pallo'||x.bd==='karhu'?1:0;L.dt={sileä:0,raita:1,raidat:1,pallo:2,sieni:2,tasku:3}[x.pt]||0;
 const g=x.gr,has=k=>g.includes(k);L.acc=has('shades')||has('rose')?'shades':has('glasses')?'glasses':x.bt?'beard':has('scarf')?'scarf':has('phones')||has('kaulakuulokkeet')?'phones':has('chain')||has('glowneck')?'chain':has('bag')||has('vyölaukku'/*nimi*/)?'bag':null;return L}
function pcNorm(r){r=r&&typeof r==='object'&&!Array.isArray(r)?r:{};const lk=r.look&&typeof r.look==='object'?r.look:{},lg=r.logo&&typeof r.logo==='object'?r.logo:{},D=PC_LOOK0;
 const look={skin:pcCol(lk.skin,D.skin),hair:pcCol(lk.hair,D.hair),hs:pcInt(lk.hs,0,9,0),shirt:pcCol(lk.shirt,D.shirt),pants:pcCol(lk.pants,D.pants),hat:PC_HATS.includes(lk.hat)?lk.hat:null,hc:pcCol(lk.hc,D.hc),
  acc:lk.acc===undefined?D.acc:(PC_ACCS.includes(lk.acc)?lk.acc:null),dt:pcInt(lk.dt,0,3,1),hood:lk.hood?1:0,big:lk.big?1:0,x:pcX(lk.x)};
 const logo={t:pcClean(lg.t,PC_ARTMAX),f:pcInt(lg.f,0,5,0),p:pcInt(lg.p,0,5,0),s:pcInt(lg.s,0,7,1),l:pcInt(lg.l,0,2,0),a:pcInt(lg.a,0,2,0),g:lg.g===undefined?1:(lg.g?1:0)};
 const artist=pcClean(r.artist,PC_ARTMAX),ok=(r.done===1||r.done===true)&&Array.from(artist).length>=PC_ARTMIN;
 return{artist,name:pcClean(r.name,PC_NAMEMAX),look,logo,done:ok?1:0,ask:r.ask?1:0,skip:r.skip?1:0,sea:r.sea===undefined?1:(r.sea?1:0),ren:pcInt(r.ren,0,99,0),lg:r.lg?1:0,lk:r.lk?1:0,v:1}}
function pcArtist(){try{const a=pcClean(S&&S.pc&&S.pc.artist,PC_ARTMAX);if(a)return a}catch(e){}return LL('Tuntematon artisti','Unknown artist')}
function pcName(){try{return pcClean(S&&S.pc&&S.pc.name,PC_NAMEMAX)}catch(e){return''}}
function pcCall(){return pcName()||pcArtist()}
function pcHas(){try{return !!(S&&S.pc&&S.pc.done===1&&Array.from(pcClean(S.pc.artist,PC_ARTMAX)).length>=PC_ARTMIN)}catch(e){return false}}
// pcSet({artist,name,look,logo,sea}): tallentaa hahmon (puuttuvat kentät säilyvät). Palauttaa false jos artistinimi on liian lyhyt.
function pcSet(p){if(!S)return false;p=p&&typeof p==='object'?p:{};const old=S.pc&&typeof S.pc==='object'?S.pc:{},had=pcHas(),n=pcNorm(Object.assign({},old,p,{done:1}));
 if(Array.from(n.artist).length<PC_ARTMIN)return false;
 if(had&&old.artist!==n.artist)n.ren=Math.min(99,pcInt(old.ren,0,99,0)+1);
 {const k=JSON.stringify(n.look);if(k!==JSON.stringify(pcNorm({}).look)&&k!==JSON.stringify(pcNorm({look:PC_LOOK3}).look))n.lk=1}if(JSON.stringify(n.logo)!==JSON.stringify(pcNorm({}).logo))n.lg=1;
 S.pc=n;try{pcApplyLook()}catch(e){}try{save()}catch(e){}emit('pc',S.pc);return true}
on('load',s=>{if(!s)return;s.pc=pcNorm(s.pc);try{pcApplyLook()}catch(e){}});
/** @type {string} */
let screen='world',dlg=null,P=null,time=0;

// ---------- Näkymärekisterit ----------
// SCREENS[nimi]={upd(dt),draw(),key?(k,e)->bool,pointer?(x,y),interact?(),help?,runInDlg?}  (canvas-näkymät)
// PANELS[nimi]=()=>{ $('panel').innerHTML=... }                                               (HTML-näkymät, canvas piilossa)
const SCREENS={},PANELS={};
const HELP=LL('Liiku: WASD / nuolet tai napauta karttaa · Toiminto: E tai välilyönti · Valinnat: numeronäppäimet','Move: WASD / arrows or tap the map · Action: E or space · Choices: number keys');
// staattiset tekstit (html:n <title>, <html lang>, #help) asetetaan kielen mukaan
try{document.documentElement.lang=LANG;document.title=LL('Saundimetsä – artistipeli','Saundimetsä – the artist game');
 const hp=document.getElementById('help');if(hp)hp.textContent=HELP;
 const am=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(am)am.setAttribute('content','Saundimetsä'/*nimi*/)}catch(e){}
function setScreen(s){screen=s;const st=!!PANELS[s];
 $('stage').style.display=st?'none':'block';$('panel').style.display=st?'block':'none';
 $('help').style.display=st?'none':'block';$('help').textContent=(SCREENS[s]&&SCREENS[s].help)||HELP;
 if(st)PANELS[s]();renderHud();emit('screen',s)}

// Tavarakuvakkeet (pixel.js pxEmo)
addCss('.em{display:inline-block;width:1.45em;height:1.45em;vertical-align:-.36em;margin:-.15em .05em;background:url('+pxKuva('kuvakkeet','tavarat')+') 0 0/1000% auto no-repeat;font-style:normal}h3 .em,h2 .em{width:1.6em;height:1.6em}');
// ---------- Dialogit ----------
// openDlg({title,text?,opts:[{t,sub?,dis?,fn?}]}) – title/text ovat HTML:ää (käytä esc() käyttäjän tekstille). Valinta sulkee dialogin ja ajaa fn:n.
/** @typedef {{t:any,sub?:any,dis?:any,fn?:any,[k:string]:any}} DlgOpt  Dialogin valinta: t = teksti, sub = pieni selite, dis = pois käytöstä, fn = toiminto */
/** @typedef {{title:any,text?:any,por?:any,opts?:DlgOpt[],[k:string]:any}} Dlg  Dialogi: por = muotokuvan avain (kasvot.js) */
// Valinnan ehto ja näkyvä selite muodostetaan samoista tiedoista.
function dlgCost(price,blocked='',owned=false){
 if(owned)return {dis:true,met:true};
 const missing=Math.ceil(price-S.money);
 const why=blocked||(missing>0?LL('Puuttuu '+missing+' €','Need '+missing+' € more'):'');
 return {dis:!!why,why}
}
function dlgStatus(o){
 if(!o.dis)return '';
 if(o.met)return '<span class="dlg-state met">✓ '+LL('Hankittu','Acquired')+'</span>';
 return o.why?'<span class="dlg-state">'+esc(o.why)+'</span>':''
}
/** Avaa dialogin (korvaa edellisen). @param {Dlg} d */
function openDlg(d){dlg=d;renderDlg();emit('dlg',d)}
let dlgShown=null,dlgT=0;
// K16: #dlg on #stagen lapsi, ja HTML-paneelinäkymissä (studio) #stage on piilossa -> dialogi siirretään silloin body:n lapseksi,
// muuten se olisi näkymätön mutta lukitsisi syötteen
function dlgHost(e,show){try{const st=$('stage'),pn=show&&!!PANELS[screen];
 if(pn&&e.parentNode!==document.body){document.body.appendChild(e);e.classList.add('dlg-fix')}
 else if(!pn&&st&&e.parentNode!==st){st.appendChild(e);e.classList.remove('dlg-fix')}}catch(x){}}
function renderDlg(){const e=$('dlg');dlgHost(e,!!dlg);if(!dlg){if(dlgShown)dlgRestoreFocus();dlgShown=null;e.style.display='none';return}
 if(!Array.isArray(dlg.opts))dlg.opts=[];
 dlg.opts=dlg.opts.filter(o=>o&&typeof o==='object');
 if(!dlg.opts.some(o=>!o.dis))dlg.opts.push(CLOSE); // umpikuja: ikkunasta pitää aina päästä pois
 e.style.display='block';e.classList?.toggle('dlg-2',!!dlg.kaksi); // kaksi:true = valinnat kahdessa palstassa
 e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');
 // numeronäppäimet 1–9; yli yhdeksännet valinnat saavat pisteen numeron tilalle (ei pikanäppäintä)
 // kasvokuva (kasvot.js): d.por = avain (tai false = ei kuvaa); puuttuessa päätellään otsikosta. Tekstin kanssa kuva kelluu vasemmalla, muuten pieni otsikon vieressä.
 let pi='',pis='';try{if(typeof kvImg==='function'){if(dlg.text)pi=kvImg(dlg,false);else pis=kvImg(dlg,true)}}catch(err){pi=pis=''}
 const yl=dlgYlI();e.innerHTML=pxEmo('<h3>'+(yl<0?'':'<button class="dlg-yl" title="'+LL('Takaisin','Back')+'" aria-label="'+LL('Takaisin','Back')+'" onclick="pickC('+yl+')">←</button>')+pis+(dlg.title==null?'':dlg.title)+'</h3>'+(dlg.text?(pi?'<div class="kvb">'+pi+'<p>'+dlg.text+'</p></div>':'<p>'+dlg.text+'</p>'):'')+dlg.opts.map((o,i)=>'<button '+(o.dis?'disabled':'')+(dlgIsBack(o)?' class="bk"':'')+' onclick="pickC('+i+')"><b class="k">'+(i<9?(i+1):'•')+'</b> '+(o.t==null?'':o.t)+dlgStatus(o)+(o.sub?'<small>'+o.sub+'</small>':'')+'</button>').join(''))+'<i class="dlg-vi" aria-hidden="true" onclick="dlgAlas()">▼</i>';dlgVih();
 if(dlg!==dlgShown){dlgShown=dlg;dlgT=(typeof performance!=='undefined'&&performance.now)?performance.now():0;e.scrollTop=0;
  // K14: avautumisääni (ei taukoruudulle eikä heti valinnan perään ketjutetuille dialogeille)
  try{if(!(typeof ME_HOLD!=='undefined'&&dlg===ME_HOLD)&&(!dlgT||!dlgPickT||dlgT-dlgPickT>260))uiSnd('open',.5,200)}catch(err){}
  // sisääntuloanimaatio (CSS .dlg-in): käynnistetään uudelleen jokaiselle uudelle dialogille
  try{e.classList.remove('dlg-in');void e.offsetWidth;e.classList.add('dlg-in')}catch(err){}
  dlgFocus(e)}}
// K104: pitkässä dialogissa näkyy alhaalla ▼, kun tekstiä tai nappeja on vielä alempana (puhelimessa ei näy vierityspalkkia)
function dlgVih(){try{const e=$('dlg');e.classList.toggle('dlg-yla',!!dlg&&dlgYlI()>=0&&(dlg.opts.length>2||e.scrollHeight-e.clientHeight>18));e.classList.toggle('dlg-lis',!!dlg&&e.scrollHeight-e.scrollTop-e.clientHeight>18)}catch(err){}}
function dlgAlas(){try{const e=$('dlg');e.scrollBy({top:e.clientHeight*.8,behavior:'smooth'})}catch(err){}}
try{$('dlg').addEventListener('scroll',dlgVih,{passive:true});addEventListener('resize',dlgVih)}catch(err){}
try{addCss('#dlg .dlg-vi{display:none}#dlg.dlg-lis .dlg-vi{display:block;position:sticky;bottom:calc(-1*var(--dp,14px));height:44px;margin:-44px 0 0;line-height:56px;text-align:center;font-style:normal;font-size:20px;color:#ffe066;cursor:pointer;background:linear-gradient(180deg,rgba(17,12,36,0),rgba(17,12,36,.96) 70%)}')}catch(err){}
// K20: fokus dialogin ensimmäiseen valittavaan nappiin (ei kirjoittaessa; ei kosketuslaitteilla, MB = mobile.js:n kosketustila). Aiempi fokus muistetaan ja palautetaan suljettaessa.
let dlgPrevF=null;
function dlgFocus(e){try{if(typeof document==='undefined'||!e||!e.querySelector)return;
 const a=document.activeElement,tg=a&&a.tagName;
 if(a&&!(e.contains&&e.contains(a))&&a!==document.body&&tg!=='BODY'&&tg!=='CANVAS'&&tg!=='HTML')dlgPrevF=a;
 if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(a&&a.isContentEditable))return;
 if(typeof MB!=='undefined'&&MB)return;
 const b=e.querySelector('button:not(:disabled):not(.dlg-yl)');if(b&&b.focus)b.focus({preventScroll:true})}catch(err){}}
function dlgRestoreFocus(){try{const p=dlgPrevF;dlgPrevF=null;if(!p||typeof document==='undefined')return;
 const a=document.activeElement,e=$('dlg');if(a&&a!==document.body&&!(e&&e.contains&&e.contains(a)))return; // käyttäjä on jo siirtänyt fokuksen muualle
 if(document.contains&&!document.contains(p))return;if(p.focus)p.focus({preventScroll:true})}catch(err){}}
// Tab pysyy modaalissa dialogissa
function dlgTab(e){try{if(!dlg||typeof document==='undefined')return false;const d=$('dlg'),bs=d&&d.querySelectorAll?Array.from(d.querySelectorAll('button:not(:disabled),input,select,textarea,[tabindex="0"]')):[];if(!bs.length)return false;
 const a=document.activeElement,i=bs.indexOf(a),last=bs.length-1;
 if(e.shiftKey){if(i<=0){bs[last].focus();return true}}else if(i<0||i===last){bs[0].focus();return true}
 return false}catch(err){return false}}
// Klikkaus: ohita tuplanapautuksen toinen klikkaus, joka osuisi heti avautuneen uuden dialogin samaan kohtaan
function pickC(i){const n=(typeof performance!=='undefined'&&performance.now)?performance.now():0;if(n&&dlgT&&n-dlgT<220)return;pick(i)}
let dlgPickT=0;
const DLG_BACK=/^(Takaisin|Sulje|Peruuta|Poistu|Ei kiitos|Ei sittenkään|Back|Close|Cancel|Leave|Exit|No thanks|Never mind)/i;
// K108: takaisin-nappi otsikkorivillä, ettei pitkää valikkoa tarvitse rullata. Se valitsee dialogin oman Takaisin- tai Sulje-valinnan; tarinan "Ei kiitos" jää valinnaksi. Muu poistumisvalinta merkitään yl:1.
const DLG_YL=/^(Takaisin|Sulje(?! silm)|Peruuta|Back|Close(?! your)|Cancel)/i,dlgYlI=()=>{const A=dlg&&dlg.opts||[];for(let i=A.length-1;i>=0;i--){const o=A[i];if(o&&!o.dis&&(o===CLOSE||o.yl||DLG_YL.test(String(o.t).replace(/<[^>]+>|^[^A-Za-zÅÄÖåäö]+/g,''))))return i}return-1};
try{addCss('body #dlg h3 button.dlg-yl{display:none;position:absolute;left:8px;top:0;bottom:0;transform:none!important;width:44px;height:44px;min-height:44px;margin:auto 0;padding:0;font-size:20px;line-height:1;text-align:center}body #dlg.dlg-yla h3{min-height:52px;padding-left:62px;display:flow-root;align-content:center}body #dlg.dlg-yla h3 button.dlg-yl{display:block}')}catch(err){}
const dlgIsBack=o=>o===CLOSE||(o&&DLG_BACK.test(String(o.t).replace(/<[^>]+>|^[^A-Za-zÅÄÖåäö]+/g,'')));
function pick(i){const o=dlg&&dlg.opts&&dlg.opts[i];if(o&&o.dis){uiSnd('error',.5);return}if(!o)return;
 try{dlgPickT=(typeof performance!=='undefined'&&performance.now)?performance.now():0;uiSnd(dlgIsBack(o)?'back':'select',.5,60)}catch(err){}
 dlg=null;try{if(o.fn)o.fn()}finally{renderDlg();renderHud()}}
// Esc: Sulje-valinta tai viimeinen "Takaisin/Sulje/Peruuta/Poistu"-valinta (jos ei ole poissa käytöstä)
function dlgEsc(){if(!dlg||!dlg.opts)return false;const i=dlg.opts.includes(CLOSE)?dlg.opts.indexOf(CLOSE):dlg.opts.length-1,o=dlg.opts[i];
 if(!o||o.dis||(o!==CLOSE&&!dlgIsBack(o))){const y=dlgYlI();if(y<0)return false;pick(y);return true}
 if(o===CLOSE){uiSnd('back',.5,60);dlg=null;renderDlg();return true}pick(i);return true}
// K14: nuolinäppäimet siirtävät fokuksen dialogin valintojen välillä (Enter/välilyönti valitsee fokusoidun napin); numerot ja Esc toimivat kuten ennen
function dlgNav(k){try{if(!dlg||(k!=='ArrowDown'&&k!=='ArrowUp'))return false;const e=$('dlg'),bs=e&&e.querySelectorAll?Array.from(e.querySelectorAll('button:not(:disabled):not(.dlg-yl)')):[];if(!bs.length)return false;
 const a=document.activeElement,i=bs.indexOf(a),n=k==='ArrowDown'?(i<0?0:(i+1)%bs.length):(i<0?bs.length-1:(i-1+bs.length)%bs.length);bs[n].focus();return true}catch(err){return false}}
const CLOSE={t:LL('Sulje','Close')};

// ---------- HUD ----------
// HUD_STATS: lista funktioita -> [otsikko, arvo, palkki%?]. Moduulit saavat lisätä/poistaa.
const HUD_STATS=[()=>[LL('Viikko','Week'),S.week],()=>[LL('Raha','Money'),S.money+' €'],()=>[LL('Fanit','Fans'),S.fans.toLocaleString(LL('fi','en'))],()=>[LL('Energia','Energy'),S.energy,S.energy],()=>[LL('Inspiraatio','Inspiration'),S.insp,S.insp],()=>[LL('Biisit','Tracks'),S.tracks.length]];
// palkin väri: matala energia/inspiraatio punaisella, keskitaso oranssilla; uupumus ja omatunto ovat käänteisiä (korkea = paha)
// molempien kielten otsikot (HUD-rivit käännetään moduuleissa; väri ei saa riippua kielestä)
const HUD_INV=['Uupumus','Omatunto','Burnout','Exhaustion','Stress','Conscience','Guilt'],HUD_LOW=['Energia','Inspiraatio','Energy','Inspiration'];
// K14: HUD-tilastojen ikonit (game-icons, emoji-vara): otsikon mukaan [luokka, ikoni, emoji]; tuntematon otsikko = ei ikonia (moduulien omat otsikot säilyvät sellaisinaan)
const HUD_ICO=[[/^(Viikko|Week)$/i,'wk','calendar','📅'],[/^(Raha|Money)$/i,'mo','treasure-map','💰'],[/^(Fanit|Fans)$/i,'fa','speaker','📣'],[/^(Energia|Energy)$/i,'en','lightning-helix','⚡'],[/^(Inspiraatio|Inspiration)$/i,'in','star-formation','💡'],[/^(Biisit|Tracks)$/i,'tr','compact-disc','💿'],[/^(Krapula|Hangover)$/i,'hg','beer-stein','🍺'],[/^(Uupumus|Burnout|Exhaustion)$/i,'ex','cauldron','🔥'],[/^(Maine|Rep)$/i,'re','trophy','⭐'],[/^(Omatunto|Conscience)$/i,'co','rune-stone','💙']];
function hudIco(l){const t=String(l).replace(/<[^>]*>/g,'').trim();for(const h of HUD_ICO)if(h[0].test(t))return h;return null}
// K20: HTML pois, entiteetit pois (aria-label / elävä alue)
function a11yPlain(s){return String(s==null?'':s).replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()}
function stat(l,v,bar){let c='';if(bar!=null&&(HUD_INV.includes(l)||HUD_LOW.includes(l))){const b=+bar||0,bad=HUD_INV.includes(l)?100-b:b;c=bad<=20?' lo':bad<=45?' mid':''}
 const h=hudIco(l),ic=h?'<em class="si" aria-hidden="true">'+((typeof asIcon==='function'&&asIcon(h[2],14))||h[3])+'</em>':'';
 const pl=a11yPlain(l),pv=a11yPlain(v),lv=c.indexOf('lo')>=0?LL(' (heikko)',' (poor)'):c.indexOf('mid')>=0?LL(' (kohtalainen)',' (fair)'):'';
 return'<div class="stat'+(h?' st-'+h[1]:'')+(c?' lv-'+c.trim():'')+'" role="group" aria-label="'+esc(pl+' '+pv+lv)+'"><span>'+ic+l+'</span><b>'+v+'</b>'+(bar!=null?'<div class="bar"><i class="'+c.trim()+'" style="width:'+Math.max(0,Math.min(100,+bar||0))+'%"></i></div>':'')+'</div>'}
// ikonien latauduttua HUD piirretään uudelleen (emoji → game-icons)
on('assets',k=>{if(k==='ico'||k==='font'||k==='img'){try{if(S)renderHud();if(k==='img'&&dlg)renderDlg()}catch(e){}}});
function renderHud(){
 $('hud').innerHTML=pxEmo('<div class="stats">'+HUD_STATS.map(f=>{const a=f();return a?stat(a[0],a[1],a[2]):''}).join('')+'</div>');
 $('log').innerHTML=pxEmo(S.log.map(l=>'<div class="'+l[0]+'">'+esc(l[1])+'</div>').join(''));a11yLog();emit('hud')}
// K20: lokin uusimmat rivit luetaan ääneen erillisestä (visuaalisesti piilotetusta) elävästä alueesta; koko lokia ei lueta uudelleen joka piirrolla.
// Muistetaan viimeksi nähty rivi (taulukko-olio); uudet rivit = ne, jotka ovat sen edellä. Lataus/uusi peli (tuntematon rivi) vain alustaa muistin.
let a11yLast=null;
function a11yLogNew(log){if(!Array.isArray(log)||!log.length){a11yLast=null;return[]}
 const top=log[0],i=a11yLast?log.indexOf(a11yLast):-1;a11yLast=top;
 if(i<=0)return[];return log.slice(0,Math.min(i,3)).reverse().map(l=>a11yPlain(l&&l[1])).filter(Boolean)}
function a11yLog(){try{const n=a11yLogNew(S&&S.log);if(!n.length)return;
 let e=$('logLive');if(!e){e=document.createElement('div');e.id='logLive';e.setAttribute('role','status');e.setAttribute('aria-live','polite');e.setAttribute('aria-atomic','true');
  e.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap';document.body.appendChild(e)}
 e.textContent=n.join('. ')}catch(err){}}
// K20: tekstikokokerroin canvas-teksteille: 1 / 1.15 / 1.3 (Asetukset > Tekstikoko)
function fsK(){try{return[1,1.15,1.3][SETTINGS.fontSize|0]||1}catch(e){return 1}}
// "bold 14px sans" -> kerrottu fontti; pieniä fontteja ei kasvateta yli leikkausrajan (max = px-katto)
function fsF(f,max){try{const k=fsK();if(k===1)return f;return String(f).replace(/(\d+(?:\.\d+)?)px/,(m,n)=>{let v=Math.round(n*k*10)/10;if(max&&v>max)v=Math.max(+n,max);return v+'px'})}catch(e){return f}}

// ---------- Syöte ----------
const cv=$('cv'),cx=cv.getContext('2d'),W=800,H=520,KEYS={};
addEventListener('keydown',e=>{
 if(e.key==='Tab'&&dlg&&dlgTab(e)){e.preventDefault();return}
 if(dlg&&e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target&&e.target.tagName==='BUTTON'){e.preventDefault();return} // pohjassa pidetty Enter ei saa valita dialogista
 if(!e.key||e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA')return; // e.key puuttuu selaimen automaattitäytön tapahtumista
 const k=e.key.length===1?e.key.toLowerCase():e.key,sc=SCREENS[screen];
 // HTML-näkymissä (studio jne.) näppäimet kuuluvat näkymälle – paitsi kun dialogi on auki: silloin numerot ja Esc toimivat myös siellä
 if(PANELS[screen]){if(dlg&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(k>='1'&&k<='9'){pick(+k-1);e.preventDefault()}else if(k==='Escape'&&dlgEsc())e.preventDefault();else if(dlgNav(k))e.preventDefault()}return}
 if(dlg){if(k>='1'&&k<='9'){pick(+k-1);e.preventDefault()}else if(k==='Escape'){if(dlgEsc())e.preventDefault()}else if(dlgNav(k))e.preventDefault();return}
 if(sc&&sc.key&&sc.key(k,e)){e.preventDefault();return}
 KEYS[k]=1;
 if(k==='e'||k===' '||k==='Enter'){interact();e.preventDefault()}
 if(k.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{if(!e.key)return;const k=e.key.length===1?e.key.toLowerCase():e.key;KEYS[k]=0});
addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=0});
cv.addEventListener('pointerdown',e=>{
 if(dlg)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height,sc=SCREENS[screen];
 if(sc&&sc.pointer)sc.pointer(x,y)});
// steer(o): palauttaa yksikkövektorin näppäimistä tai kohteesta o.tx/o.ty (napautusliike)
function steer(o){let x=0,y=0;
 if(KEYS.ArrowLeft||KEYS.a)x--;if(KEYS.ArrowRight||KEYS.d)x++;if(KEYS.ArrowUp||KEYS.w)y--;if(KEYS.ArrowDown||KEYS.s)y++;
 if(x||y){o.tx=null;o.auto=null}
 else if(o.tx!=null){const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);if(d<6)o.tx=null;else{x=dx/d;y=dy/d}}
 const l=Math.hypot(x,y);return l?[x/l,y/l]:[0,0]}
function interact(){const sc=SCREENS[screen];if(sc&&sc.interact)sc.interact()}
