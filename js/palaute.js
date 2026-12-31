// ================= KIERROS 22: pelinsisäinen palaute =================
// Taukovalikon "Anna palautetta" avaa näkymän ME_VIEWS.palaute (meta.js kutsuu pfView / pfAct). Ladataan heti core.js:n jälkeen, jotta virherengas näkee mahdollisimman paljon.
// Lähetys: artifaktissa db-kyky (window.claude.use('db') + 'user'), polku palaute/<käyttäjä-id>/kpl/<avain> ja koontidokumentti palaute/<käyttäjä-id> {n,t}.
//   Vain osallistujaksi (Contributor) kutsuttu katsoja voi kirjoittaa; muille (linkillä katsovat, testit) palaute näytetään valmiina tekstinä kopioitavaksi.
//   Verkkoversiossa (ei artifaktia) Lähetä avaa lisäksi valmiiksi täytetyn GitHub-issuen (pfGhUrl, PF_GH) uuteen välilehteen.
// Pelin tiedot (versio, viikko, ruutu, asetukset, näytön koko, 6 lokiriviä, viimeiset virheet) liitetään vain, kun "Liitä pelin tiedot" on päällä; esikatselu näyttää sisällön.
// Ei sähköpostiosoitteita, ei selaimen tunnistetta, ei tallennusta S:ään. Luonnos muistetaan selaimessa (sm_pf_draft).
const PF_VER='v76',PF_NIMI='0.67'; // PF_VER = julkaisun numero (tools/release.js nostaa), PF_NIMI = pelaajalle näkyvä versio (K91)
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
  case'pfSend':if(!pfInArtifact()){pfGrab();if(PF.txt.trim().length<3){PF.st='short';pfRe();return true}PF.out=pfText();PF.st='copy';pfGh();if(S&&!(S.week-S.pfv<4)){S.pfv=S.week;pfKiitosT(LL('Mukavaa, että kerroit.','Nice of you to tell.'))}pfRe();return true}pfSend();return true; // S.pfv: kiitos omin sanoin annetusta palautteesta enintään kerran neljässä viikossa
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

// ================= KIERROS 99: satunnainen kysymys pelin lomassa =================
// Äskeisen tehtävän jälkeen (tai joskus muuten) kysytään mielipidettä. Vastaus on yksi napautus: emit('vastaus',aihe,arvo) → js/laskuri.js. Ei tarvitse tunnuksia.
// K120: ennen ensimmäistä kysymystä pelaajalta kysytään kerran, haluaako hän auttaa kehittämisessä (SETTINGS.kutsu). Joo = kysymyksiä, ei = ei yhtään.
// Enintään 6 kysymystä avausta kohti, 5 min välein, sama aihe kerran uraa kohti (S.pfk). Pois: "Älä kysy enää" tai Asetukset → Palautekysymykset (SETTINGS.kysy).
// Vain virallisessa pelissä. Kokeilu: ?kysy=1 (kysyy heti jokaisesta).
try{addCss('#dlg.dlg-2 button{display:inline-block;width:calc(50% - 4px);vertical-align:top}#dlg.dlg-2 button:nth-of-type(odd){margin-right:8px}#dlg.dlg-2 button:nth-of-type(7){width:100%;margin-right:0}')}catch(e){}
const PF_VAST={ // vastausten lajit
 taito:[['sopiva',LL('😄 Sopivan haastavaa','😄 Just challenging enough')],['vaikea',LL('😖 Liian vaikeaa','😖 Too hard')],['helppo',LL('😴 Liian helppoa','😴 Too easy')],['epaselva',LL('🤷 En tajunnut ideaa','🤷 I did not get it')]],
 juttu:[['hyva',LL('😄 Tykkäsin','😄 I liked it')],['ok',LL('😐 Ihan ok','😐 It was okay')],['tylsa',LL('😴 Vähän tylsä','😴 A bit dull')],['epaselva',LL('🤷 Meni ohi','🤷 It went over my head')]],
 joo:[['joo',LL('😄 Joo','😄 Yes')],['valilla',LL('😐 Välillä','😐 Sometimes')],['ei',LL('🤷 En oikein','🤷 Not really')]],
 maara:[['sopiva',LL('😄 Sopivasti','😄 Just right')],['liikaa',LL('😵 Liikaa','😵 Too much')],['vahan',LL('🔍 Lisääkin voisi olla','🔍 There could be more')],['en-lue',LL('🤷 En lue niitä','🤷 I do not read it')]]};
const PF_KYS={ // aihe → [kysymys, vastausten laji]
 keikka:[LL('Miltä keikan soittaminen tuntui?','How did playing the gig feel?'),'taito'],biisi:[LL('Miltä biisin tekeminen tuntui?','How did making a track feel?'),'taito'],
 kalastus:[LL('Miltä kalastus tuntui?','How did the fishing feel?'),'taito'],jooga:[LL('Miltä joogatunti tuntui?','How did the yoga class feel?'),'taito'],avanto:[LL('Miltä avantosukellus tuntui?','How did the ice dive feel?'),'taito'],tikka:[LL('Miltä tikanheitto tuntui?','How did the darts feel?'),'taito'],
 shamaani:[LL('Miltä shamaanimatka tuntui?','How did the shamanic journey feel?'),'taito'],'mohikaani-matka':[LL('Miltä Mohikaanin opastusmatka tuntui?','How did Mohikaani\'s guided trip feel?'),'taito'],
 'turkki-auto':[LL('Miltä auton työntäminen tuntui?','How did pushing the van feel?'),'taito'],'turkki-vuohet':[LL('Miltä vuohien paimentaminen tuntui?','How did herding the goats feel?'),'taito'],'turkki-kieleke':[LL('Miltä kielekkeellä kulkeminen tuntui?','How did crossing the ledge feel?'),'taito'],
 'matka-goa':[LL('Mitä pidit Goan matkasta?','What did you think of the Goa trip?'),'juttu'],'matka-himalaja':[LL('Mitä pidit vuorten matkasta?','What did you think of the mountain trip?'),'juttu'],'matka-turkki':[LL('Mitä pidit Turkin matkasta?','What did you think of the Turkey trip?'),'juttu'],'matka-israel':[LL('Mitä pidit Israelin matkasta?','What did you think of the trip to Israel?'),'juttu'],
 suunta:[LL('Tiedätkö yleensä, mitä tehdä seuraavaksi?','Do you usually know what to do next?'),'joo'],ohjaus:[LL('Tuntuuko liikkuminen ja ohjaaminen hyvältä?','Do moving and controlling the game feel good?'),'joo'],huumori:[LL('Naurattaako peli?','Does the game make you laugh?'),'joo'],
 aani:[LL('Kuulostavatko musiikki ja äänet hyvältä?','Do the music and sounds sound good?'),'joo'],raha:[LL('Miltä rahan ansaitseminen tuntuu?','How does earning money feel?'),'taito'],
 alku:[LL('Tiesitkö pelin alussa, mitä pitää tehdä?','Did you know what to do at the start of the game?'),'joo'],tarinat:[LL('Kiinnostavatko kylän hahmot ja tarinat?','Do the characters and stories of the village interest you?'),'joo'],teksti:[LL('Onko pelissä sopivasti luettavaa?','Is there the right amount to read in the game?'),'maara'],jatko:[LL('Tekeekö mieli jatkaa pelaamista?','Do you feel like playing on?'),'joo']};
const PF_YLEIS=['suunta','ohjaus','huumori','aani','raha','jatko','tarinat','teksti'],PF_ENINT=6,PF_VALI=300,PF_KUTSU_VK=5; // K121: kutsu aikaisintaan viikolla 5
let pfkAihe='',pfkJalki='',pfkT=0,pfkN=0,pfkEd=-1e9,pfkS=0,pfkRauha=0;
const pfkKoe=()=>{try{return/[?&]kysy=1(&|$)/.test(location.search||'')}catch(e){return false}};
const pfkPaikka=()=>{try{return pfkKoe()||location.hostname==='suoristus.github.io'&&/^\/saundimetsa\//.test(location.pathname)&&!navigator.webdriver}catch(e){return false}};
const pfkKysytty=()=>{if(!S.pfk||typeof S.pfk!=='object'||Array.isArray(S.pfk))S.pfk={};return S.pfk};
// K122: kiitokseksi 50 € pelirahaa ja 5 syntiä pois (käyttäjän päätös), sama vastauksesta riippumatta. Palkinto on ilmoituksen otsikossa, koska puhelimella näkyy vain se. "Ei nyt" harventaa: väli tuplaantuu ja enimmäismäärä puolittuu (SETTINGS.harv 0–3).
const PF_KIITOS=50,PF_SYNTI=5,pfHarv=()=>Math.max(0,Math.min(3,Math.floor(+SETTINGS.harv||0))),pfVali=()=>PF_VALI*2**pfHarv(),pfEnint=()=>Math.max(1,PF_ENINT>>pfHarv());
function pfKiitos(){if(!S)return'';S.money+=PF_KIITOS;let d=0;try{d=Math.round(-hkAdd(-PF_SYNTI))}catch(e){}return' +'+PF_KIITOS+' €'+(d>0?LL(', synti −'+d,', sin −'+d):'')}
function pfKiitosT(t){const k=pfKiitos();try{meToast('<span class="me-te">📮</span><div><b>'+LL('Kiitos!','Thank you!')+k+'</b><i>'+t+'</i></div>','',{now:true})}catch(e){}}
function pfkEhdota(id,p){if(!S||!PF_KYS[id]||SETTINGS.kysy===false||!pfkPaikka())return false;
 if(!SETTINGS.kutsu){if(pfkN||!pfkKoe()&&(S.week<PF_KUTSU_VK||pfkS<120))return false;pfkJalki=pfkKysytty()[id]?'':id;pfkAihe='kutsu';pfkT=pfkS;return true}
 if(!pfkKoe()&&(pfkKysytty()[id]||pfkN>=pfEnint()||pfkS<120||pfkS-pfkEd<pfVali()||Math.random()>=p*2))return false;pfkAihe=id;pfkT=pfkS;return true}
// Kutsu (K120). "Joo" jälkeen kysytään heti siitä, mitä pelaaja juuri teki.
function pfkKutsu(){pfkN++;const v=(k,f)=>()=>{SETTINGS.kutsu=true;meSet('kysy',k);emit('vastaus','kutsu',k?'joo':'ei');f()};
 openDlg({por:false,title:'📮 '+LL('Haluatko auttaa pelin kehittämisessä?','Would you like to help develop the game?'),text:LL('Peli kysyy silloin tällöin lyhyesti, miltä jokin tuntui. Vastaat yhdellä napautuksella ja nimettömästi. Kiitokseksi saat joka vastauksesta '+PF_KIITOS+' € pelirahaa ja vähän syntejä anteeksi.<br><br><small>Voit lopettaa milloin tahansa: valitse kysymyksessä ”Älä kysy enää” tai avaa Asetukset → Palautekysymykset.</small>','Now and then the game briefly asks how something felt. You answer with one tap, without your name. As a thank-you, each answer earns you €'+PF_KIITOS+' of game money and a few sins forgiven.<br><br><small>You can stop at any time: choose “Do not ask again” in a question, or open Settings → Feedback questions.</small>'),
  opts:[{t:LL('😄 Joo, kysy vain','😄 Yes, ask away'),fn:v(true,()=>{if(pfkJalki){pfkAihe=pfkJalki;pfkT=pfkS}})},{t:LL('Ei kiitos','No thanks'),fn:v(false,()=>{})}]})}
function pfkKysy(id){const [q,laji]=PF_KYS[id],v=PF_VAST[laji];pfkKysytty()[id]=1;pfkN++;pfkEd=pfkS;emit('kysymys',id);
 openDlg({por:false,kaksi:true,title:'📮 '+q,text:LL('Vastaus lähtee nimettömänä pelin tekijälle.','Your answer goes to the maker of the game without your name.'),
  opts:v.map(([a,t])=>({t,fn:()=>{emit('vastaus',id,a);pfKiitosT(LL('Vastaus on matkalla metsän halki.','Your answer is on its way through the forest.'))}}))
  .concat([{t:LL('✍️ Kerron omin sanoin','✍️ I will tell it in my own words'),fn:()=>{if(!PF.txt)pfDraft(q+' ');PF.cat=laji==='taito'?'balance':'other';PF.st='';meAct('palaute')}},{t:LL('Ei nyt (ja kysy harvemmin)','Not now (and ask less often)'),fn:()=>{emit('vastaus',id,'ei-nyt');SETTINGS.harv=Math.min(3,pfHarv()+1);meSaveSettings()}},{t:LL('Älä kysy enää','Do not ask again'),fn:()=>{emit('vastaus',id,'ala-kysy');meSet('kysy',false)}}])})}
on('load',()=>{pfkAihe=pfkJalki=''});
on('osa',(id,v)=>{if(v==='lapi'||v==='kesken')pfkEhdota(id,.35)});
on('partyEnd',i=>{if(i&&i.kind==='set'&&i.mode!=='guest')pfkEhdota('keikka',.35)});on('release',()=>pfkEhdota('biisi',.35));
on('fish',()=>pfkEhdota('kalastus',.35));on('sisaDart',()=>pfkEhdota('tikka',.35));
on('india',e=>{if(e&&e.what==='end')pfkEhdota(e.loc==='goa'?'matka-goa':'matka-himalaja',.6)});on('turkki',e=>{if(e&&e.what==='end')pfkEhdota('matka-turkki',.6)});on('israel',e=>{if(e&&e.phase==='done')pfkEhdota('matka-israel',.6)});
on('week',()=>{if(pfkAihe||!S)return;if(S.week>2&&S.week<10&&!pfkKysytty().alku&&pfkEhdota('alku',.25))return;if(S.week>2){const a=PF_YLEIS.filter(k=>!pfkKysytty()[k]);if(a.length)pfkEhdota(a[Math.floor(Math.random()*a.length)],.1)}});
// Kysymys näytetään vasta, kun pelaaja seisoo rauhassa kylässä tai sisällä. Yli 90 s vanhaa aihetta ei enää kysytä.
const pfkVapaa=()=>['world','inside'].includes(String(screen))&&!dlg&&!meView&&!P&&!window.MB_EHD&&!Object.keys(KEYS).some(k=>KEYS[k])&&!(typeof wp!=='undefined'&&wp&&wp.tx!=null); // myös js/uutta.js
on('frame',dt=>{pfkS+=dt;if(!pfkAihe)return;if(pfkS-pfkT>90){pfkAihe='';return}
 pfkRauha=pfkVapaa()?pfkRauha+dt:0;if(pfkRauha<1.5)return;pfkRauha=0;const id=pfkAihe;pfkAihe='';if(id==='kutsu')pfkKutsu();else pfkKysy(id)});
