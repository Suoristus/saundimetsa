// ================= KIERROS 22: pelinsisäinen palaute =================
// Taukovalikon "Anna palautetta" avaa näkymän ME_VIEWS.palaute (meta.js kutsuu pfView / pfAct). Ladataan heti core.js:n jälkeen, jotta virherengas näkee mahdollisimman paljon.
// Lähetys: artifaktissa db-kyky (window.claude.use('db') + 'user'), polku palaute/<käyttäjä-id>/kpl/<avain> ja koontidokumentti palaute/<käyttäjä-id> {n,t}.
//   Vain osallistujaksi (Contributor) kutsuttu katsoja voi kirjoittaa; muille (linkillä katsovat, testit) palaute näytetään valmiina tekstinä kopioitavaksi.
//   Verkkoversiossa (ei artifaktia) Lähetä avaa lisäksi valmiiksi täytetyn GitHub-issuen (pfGhUrl, PF_GH) uuteen välilehteen.
// Pelin tiedot (versio, viikko, ruutu, asetukset, näytön koko, 6 lokiriviä, viimeiset virheet) liitetään vain, kun "Liitä pelin tiedot" on päällä; esikatselu näyttää sisällön.
// Ei sähköpostiosoitteita, ei selaimen tunnistetta, ei tallennusta S:ään. Luonnos muistetaan selaimessa (sm_pf_draft).
const PF_VER='v48',PF_NIMI='0.5'; // PF_VER = julkaisun numero (tools/release.js nostaa), PF_NIMI = pelaajalle näkyvä versio (K91)
const PF_ERR=[];
function pfErr(m){try{const s=String(m==null?'':m).replace(/\s+/g,' ').trim().slice(0,220);if(!s)return;
 let w='';try{w=typeof S!=='undefined'&&S&&S.week?'vk '+S.week+': ':''}catch(e){}PF_ERR.push(w+s);while(PF_ERR.length>6)PF_ERR.shift()}catch(e){}}
try{if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('error',e=>pfErr((e&&e.message)||'error'));
 window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;pfErr('promise: '+((r&&(r.message||r.code))||r||''))})}}catch(e){}
try{const ce=console.error;console.error=function(...a){try{pfErr(a.map(x=>x&&x.message?x.message:typeof x==='string'?x:String(x)).join(' '))}catch(e){}return ce.apply(console,a)}}catch(e){}

const PF_CATS=[['bug',LL('🐞 Bugi','🐞 Bug')],['idea',LL('💡 Idea','💡 Idea')],['story',LL('📖 Tarina','📖 Story')],['balance',LL('⚖️ Tasapaino','⚖️ Balance')],['other',LL('💬 Muu','💬 Other')]];
const PF_MAX=4000;
let PF={cat:'bug',txt:'',info:true,pv:false,st:'',busy:false,out:''};
let PF_DB=null; // null = ei vielä selvitetty, false = ei käytössä, {db,id} = käytössä
const pfLS={get(){try{return localStorage.getItem('sm_pf_draft')||''}catch(e){return''}},set(v){try{if(v)localStorage.setItem('sm_pf_draft',String(v).slice(0,PF_MAX));else localStorage.removeItem('sm_pf_draft')}catch(e){}}};
function pfDraft(v){PF.txt=String(v||'').slice(0,PF_MAX);pfLS.set(PF.txt)}
const pfInArtifact=()=>{try{return typeof window!=='undefined'&&!!window.claude&&typeof window.claude.use==='function'}catch(e){return false}};
const pfCatName=k=>(PF_CATS.find(c=>c[0]===k)||PF_CATS[4])[1];

function pfInfo(){const L=[];let s={};try{s=S||{}}catch(e){}
 L.push('Saundimetsä '/*nimi*/+PF_NIMI+' ('+PF_VER+') · '+(EN?'en':'fi'));
 try{L.push(LL('Viikko ','Week ')+(s.week||1)+' · '+LL('ruutu ','screen ')+(typeof screen==='string'?screen:'?')+(typeof dlg!=='undefined'&&dlg&&dlg.title&&typeof dlg.title==='string'?' · '+LL('dialogi ','dialog ')+String(dlg.title).replace(/<[^>]+>/g,'').slice(0,60):''))}catch(e){}
 try{L.push(LL('Raha ','Money ')+Math.round(+s.money||0)+' € · '+LL('fanit ','fans ')+Math.round(+s.fans||0)+' · '+LL('biisejä ','tracks ')+((s.tracks&&s.tracks.length)|0))}catch(e){}
 try{const st=SETTINGS||{};L.push(LL('Asetukset: ','Settings: ')+'fontSize '+(st.fontSize|0)+', reduceFx '+(st.reduceFx?1:0)+', cvd '+(st.cvd?1:0)+', touch '+(st.touch||'auto'))}catch(e){}
 try{L.push(LL('Näyttö ','Display ')+innerWidth+'×'+innerHeight+(typeof MB!=='undefined'&&MB?' · '+LL('mobiilitila','mobile mode'):''))}catch(e){}
 try{const lg=(s.log||[]).slice(0,6).map(x=>'  '+String((x&&x[1])||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').slice(0,140));if(lg.length)L.push(LL('Viimeisimmät lokirivit:','Latest log lines:'),...lg)}catch(e){}
 if(PF_ERR.length)L.push(LL('Viimeisimmät virheet:','Latest errors:'),...PF_ERR.map(x=>'  '+x));
 return L.join('\n').slice(0,PF_MAX)}
function pfText(t){return'['+pfCatName(PF.cat).replace(/^\S+\s/,'')+'] '+String(t==null?PF.txt:t).trim()+(PF.info?'\n\n--- '+LL('Pelin tiedot','Game info')+' ---\n'+pfInfo():'')}

let PF_DBP=null; // käynnissä oleva selvitys: rinnakkaiset kutsut odottavat samaa lupausta
function pfDbGet(){if(PF_DB!==null&&!PF_DBP)return Promise.resolve(PF_DB);if(!PF_DBP)PF_DBP=pfDbProbe().then(r=>{PF_DB=r;PF_DBP=null;return r},()=>{PF_DB=false;PF_DBP=null;return false});return PF_DBP}
async function pfDbProbe(){
 try{if(!pfInArtifact())return false;const c=window.claude,r=await Promise.all([c.use('db'),c.use('user')]),db=r[0],user=r[1];if(!db||!user)return false;
  let can=null;try{can=await user.can('data.write')}catch(e){}if(can===false)return false;
  const id=await user.id();if(!id||!/^[\w.:-]{1,128}$/.test(String(id)))return false;return{db,id:String(id)}}catch(e){return false}}
function pfGrab(){try{const t=$('pf-txt');if(t&&t.tagName==='TEXTAREA'&&typeof t.value==='string')pfDraft(t.value)}catch(e){}}
function pfRe(){try{if(typeof meView!=='undefined'&&meView==='palaute')meShow('palaute')}catch(e){}}
async function pfSend(){if(PF.busy)return false;pfGrab();const t=PF.txt.trim();if(t.length<3){PF.st='short';pfRe();return false}
 PF.busy=true;PF.st='sending';pfRe();let ok=false;
 try{const d=await pfDbGet();if(d){const k=Date.now().toString(36)+Math.random().toString(36).slice(2,6),now=Date.now();
   await d.db.collection('palaute/'+d.id+'/kpl').doc(k).set({cat:PF.cat,txt:t.slice(0,PF_MAX),info:PF.info?pfInfo():'',ver:PF_VER,lang:EN?'en':'fi',week:(typeof S!=='undefined'&&S&&S.week)|0,t:now});
   try{await d.db.doc('palaute/'+d.id).set({t:now,last:k})}catch(e){}ok=true}}
 catch(e){pfErr('palaute: '+((e&&(e.code||e.message))||e))}
 PF.busy=false;if(ok){PF.st='sent';PF.out='';pfDraft('');try{uiSnd('confirm',.5)}catch(e){}}else{PF.st='copy';PF.out=pfText(t)}pfRe();return ok}
// Verkkoversio (GitHub Pages): palaute valmiiksi täytettynä GitHub-issueksi julkiseen pelirepoon (vaatii pelaajalta GitHub-tunnuksen; muuten kopio)
const PF_GH='https://github.com/Suoristus/saundimetsa/issues/new';
const PF_GHMAX=6000; // osoitteen enimmäispituus koodattuna (GitHub hylkää liian pitkät)
function pfGhUrl(out){let b=String(out==null?pfText():out);const first=String(PF.txt||'').trim().split('\n')[0].slice(0,60),
  ti='['+pfCatName(PF.cat).replace(/^\S+\s/,'')+'] '+(first||LL('Palaute','Feedback'));
 const cut=LL('\n\n(teksti lyhennetty)','\n\n(text shortened)');let n=b.length;
 while(n>0&&encodeURIComponent(b.slice(0,n)).length>PF_GHMAX)n-=Math.max(20,Math.ceil(n*.1));if(n<b.length)b=b.slice(0,n)+cut;
 return PF_GH+'?title='+encodeURIComponent(ti)+'&body='+encodeURIComponent(b)}
function pfGh(){let ok=false;try{const u=pfGhUrl(PF.out||pfText());if(typeof window!=='undefined'&&typeof window.open==='function'){window.open(u,'_blank','noopener');ok=true}}catch(e){}return ok}
function pfCopy(){const t=PF.out||pfText();let ok=false;
 try{const p=navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(t);if(p){ok=true;if(p.catch)p.catch(()=>{})}}catch(e){}
 try{const o=$('pf-out');if(o&&o.select)o.select()}catch(e){}
 try{meMsg=ok?LL('Kopioitu leikepöydälle.','Copied to the clipboard.'):LL('Valitse teksti ja kopioi se itse.','Select the text and copy it yourself.')}catch(e){}return ok}
// meta.js: meAct(a,v) ohjaa tuntemattomat toiminnot tänne; palauttaa true, jos toiminto oli palautteen
function pfAct(a,v){
 switch(a){
  case'pfCat':pfGrab();if(PF_CATS.some(c=>c[0]===v))PF.cat=v;if(PF.st==='short')PF.st='';pfRe();return true;
  case'pfInfo':pfGrab();PF.info=!PF.info;pfRe();return true;
  case'pfPv':pfGrab();PF.pv=!PF.pv;pfRe();return true;
  case'pfSend':if(!pfInArtifact()){pfGrab();if(PF.txt.trim().length<3){PF.st='short';pfRe();return true}PF.out=pfText();PF.st='copy';pfGh();pfRe();return true}pfSend();return true;
  case'pfGh':pfGh();return true;
  case'pfCopyNow':pfGrab();if(PF.txt.trim().length<3){PF.st='short';pfRe();return true}PF.out=pfText();PF.st='copy';pfCopy();pfRe();return true;
  case'pfCopy':pfCopy();pfRe();return true;
  case'pfNew':PF.st='';PF.out='';pfRe();return true;
  case'pfEdit':PF.st='';pfRe();return true}
 return false}
function pfView(){try{if(PF_DB===null)pfDbGet()}catch(e){}
 if(!PF.txt&&!PF.st)PF.txt=pfLS.get();
 const h='<h2 class="me-h">💬 '+LL('Anna palautetta','Send feedback')+'</h2>',st=PF.st;
 if(st==='sent')return h+'<p role="status">'+LL('Kiitos! Palaute tallentui, ja tekijä lukee sen.','Thanks! Your feedback was saved, and the maker will read it.')+'</p><div class="me-menu">'+meBtn('pfNew',LL('Kirjoita toinen','Write another'))+'</div>'+meBackBtn();
 if(st==='copy'){const gh=!pfInArtifact(),u=gh?pfGhUrl(PF.out):'';
  return h+'<p role="status">'+(gh?LL('Palaute avautuu GitHubiin valmiiksi täytettynä uutena issuena: tarkista teksti ja paina siellä <b>Create</b>. Issue näkyy julkisesti, ja lähettämiseen tarvitaan GitHub-tunnus. Jos välilehti ei auennut tai tunnusta ei ole, kopioi teksti ja lähetä se tekijälle haluamallasi tavalla.','Your feedback opens on GitHub as a pre-filled new issue: check the text and press <b>Create</b> there. Issues are public, and sending one needs a GitHub account. If the tab did not open or you have no account, copy the text and send it to the maker any way you like.'):LL('Palautetta ei voitu tallentaa suoraan: se onnistuu vain, jos tekijä on kutsunut sinut peliin osallistujaksi. Kopioi teksti ja lähetä se tekijälle haluamallasi tavalla.','The feedback could not be saved directly: that only works if the maker has invited you to the game as a contributor. Copy the text and send it to the maker any way you like.'))+'</p>'+
  '<textarea id="pf-out" class="pf-ta" rows="9" readonly spellcheck="false" aria-label="'+LL('Palaute tekstinä','Feedback as text')+'">'+esc(PF.out)+'</textarea>'+
  '<div class="me-menu">'+(gh?meBtn('pfGh',LL('🐙 Avaa GitHubissa','🐙 Open on GitHub'),LL('Uusi välilehti, valmis issue','New tab, ready-made issue'),{cls:'main'}):'')+meBtn('pfCopy',LL('📋 Kopioi teksti','📋 Copy the text'),null,gh?null:{cls:'main'})+meBtn('pfEdit',LL('✏️ Muokkaa','✏️ Edit'))+'</div>'+
  (gh?'<p class="me-dim pf-lnk"><a href="'+esc(u)+'" target="_blank" rel="noopener">'+LL('Suora linkki GitHub-issueen','Direct link to the GitHub issue')+'</a></p>':'')+meBackBtn()}
 const cats='<div class="pf-cats" role="group" aria-label="'+LL('Palautteen aihe','Feedback topic')+'">'+PF_CATS.map(c=>'<button type="button" data-a="pfCat" data-v="'+c[0]+'" aria-pressed="'+(PF.cat===c[0])+'">'+c[1]+'</button>').join('')+'</div>';
 const ph={bug:LL('Mitä tapahtui, ja mitä odotit tapahtuvan? Missä olit ja mitä teit juuri ennen?','What happened, and what did you expect? Where were you and what did you do just before?'),idea:LL('Mitä haluaisit peliin?','What would you like to see in the game?'),story:LL('Mikä kohta tarinassa, ja mikä siinä ei toiminut?','Which part of the story, and what did not work?'),balance:LL('Mikä tuntui liian helpolta, vaikealta tai hitaalta?','What felt too easy, too hard or too slow?'),other:LL('Kerro vapaasti.','Tell us anything.')}[PF.cat]||'';
 return h+'<p class="me-dim">'+LL('Bugi, idea vai tarinahuomio? Kaikki palaute auttaa. Älä kirjoita tähän salasanoja tai muita henkilötietoja.','A bug, an idea or a note on the story? All feedback helps. Do not write passwords or other personal details here.')+'</p>'+cats+
  '<label for="pf-txt" class="pf-l">'+LL('Palaute','Feedback')+' <small>('+PF.txt.length+' / '+PF_MAX+')</small></label><textarea id="pf-txt" class="pf-ta" rows="6" maxlength="'+PF_MAX+'" placeholder="'+esc(ph)+'" oninput="pfDraft(this.value)">'+esc(PF.txt)+'</textarea>'+
  (st==='short'?'<p class="pf-warn" role="alert">'+LL('Kirjoita ensin vähän palautetta.','Write a little feedback first.')+'</p>':'')+
  '<div class="me-menu">'+meBtn('pfInfo',(PF.info?'☑ ':'☐ ')+LL('Liitä pelin tiedot','Attach game info'),LL('Versio, viikko, asetukset, näytön koko, viimeiset lokirivit ja virheet – auttaa korjaamaan bugeja','Version, week, settings, display size, latest log lines and errors – helps fix bugs'))+
  (PF.info?meBtn('pfPv',PF.pv?LL('Piilota tiedot','Hide the info'):LL('Näytä, mitä liitetään','Show what is attached')):'')+'</div>'+
  (PF.info&&PF.pv?'<pre class="pf-pv">'+esc(pfInfo())+'</pre>':'')+
  '<div class="me-menu">'+meBtn('pfSend',st==='sending'?LL('Lähetetään…','Sending…'):LL('📨 Lähetä','📨 Send'),pfInArtifact()?null:LL('Avaa valmiin GitHub-issuen (julkinen, vaatii tunnuksen) – tai kopioi teksti','Opens a ready-made GitHub issue (public, needs an account) – or copy the text'),{cls:'main',dis:st==='sending'})+
  meBtn('pfCopyNow',LL('📋 Kopioi tekstinä','📋 Copy as text'),LL('Jos haluat lähettää sen itse','If you would rather send it yourself'))+'</div>'+meBackBtn()}
try{addCss('.pf-cats{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pf-cats button{flex:1 1 auto;min-height:40px}.pf-l{display:block;margin:8px 0 4px;font-weight:600}.pf-l small{color:var(--dim);font-weight:400}'+
 '.pf-ta{width:100%;font:14px/1.45 system-ui,Segoe UI,sans-serif;background:#120d24;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;resize:vertical;overflow-wrap:anywhere}#pf-out{font:12px/1.4 ui-monospace,Consolas,monospace}'+
 '.pf-pv{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.4 ui-monospace,Consolas,monospace;background:#120d24;border:1px dashed var(--line);border-radius:8px;padding:8px;color:var(--dim);max-height:200px;overflow:auto}.pf-warn{color:var(--r)}.pf-lnk{text-align:center;margin-top:8px}.pf-lnk a{color:var(--b)}')}catch(e){}
