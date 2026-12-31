// ================= integraatio.js: virallinen sivusto (K118). Kirjautuminen ja pilvitallennus postMessage-viesteillä, tallennus JSON-tiedostona, tulevat tarinat =================
// Rajapinta ja viestit: INTEGRATION.md. Ilman sivustoa tästä jäävät käyttöön vain tiedostovienti ja Tulossa-näkymä.
// Peli ei käsittele salasanoja, maksuja eikä kirjautumista: sivusto hoitaa ne ja kertoo pelille vain pelaajan tunnuksen ja näyttönimen.

// ---------- Asetukset ----------
// Sivustot, joiden sisällä peli keskustelee. Täsmällinen osoite kuten location.origin sen antaa ('https://www.esimerkki.fi'), ei jokerimerkkejä.
const IG_SIVUT=['https://saundimetsa.jauntyhatch1024.chatgpt.site','https://saundimetsa.fun','https://www.saundimetsa.fun']; // ensimmäiseltä haetaan myös soittolista (js/soitin.js)
const IG_V=1,IG_TV=1; // rajapinnan ja tallennusmuodon versio
const IG_MUOTO='saundimetsa-save',IG_META='saundimetsa2_meta',IG_MAX=4e6; // suurin viesti/tallennus merkkeinä
const IG_VALI=10000,IG_VAST=20000; // tallennusten väli ja vastauksen odotus (ms)

// Lisätarinat (K118): tunniste ei muutu koskaan. Vain nimi, esittely ja teaserkuva: maksullinen sisältö ei saa olla julkisessa lähdekoodissa.
const IG_DLC=[
 {id:'sm.tarina.oulu',k:'oulu',n:'Oulu',a:LL('Pohjoiseen omalla autolla','North in your own car'),t:LL('Junarata on poikki, mutta pihan perällä seisoo vanha autonromu. Jos sen saa kuntoon ennen talvea, edessä on ajomatka räntäsateesta lumipyryyn.','The railway is cut off, but an old wreck of a car stands behind the yard. Get it running before winter and you face a drive from sleet into a snowstorm.')},
 {id:'sm.tarina.stadi',k:'stadi',n:'Stadi',a:LL('Vallattu toimisto ja iso kaupunki','An occupied office and a big city'),t:LL('Kellareita, ratikoita ja klubeja. Pasilassa Simeoni ja Marjaana pitävät vallattua toimistoa, ja satamasta lähtee lautta Tallinnaan.','Basements, trams and clubs. In Pasila, Simeoni and Marjaana run an occupied office, and a ferry leaves the harbour for Tallinn.')},
 {id:'sm.tarina.tampere',k:'tampere',n:'Tampere',a:LL('Raput, tehtaat ja punainen ratikka','Stairs, mills and a red tram'),t:LL('Pispalan rapuissa on enemmän rytmiä kuin luulisi. Joku harjulla tietää, montako askelmaa niissä on ja miksi sillä on väliä.','There is more rhythm in the stairs of Pispala than you would think. Someone on the ridge knows how many steps there are, and why it matters.')},
 {id:'sm.tarina.porvoo',k:'porvoo',n:'Porvoo',a:LL('Punaiset ranta-aitat ja vanha luola','Red riverside houses and an old cave'),t:LL('Mukulakiviä, jokiveneitä ja tie, joka vie Lemminkäisen temppelille. Luolassa on kaiku, jota ei saa mistään laitteesta.','Cobblestones, river boats and a road that leads to the Temple of Lemminkäinen. The cave has an echo no machine can give you.')},
 {id:'sm.tarina.venaja',k:'venaja',lu:1,n:LL('Venäjä','Russia'),a:LL('Zystem-festivaalit pakkasyössä','The Zystem festival on a frosty night'),t:LL('Talvifestivaali, jossa jokaisella on kaksi takkia ja yksi termospullo.','A winter festival where everyone has two coats and one thermos.')},
 {id:'sm.tarina.japani',k:'japani',lu:1,n:LL('Japani','Japan'),a:LL('Miten suomisaundi päätyi maailman toiselle laidalle','How suomisaundi ended up on the other side of the world'),t:LL('Pienet metsäbileet, kohtelias yleisö ja basso, joka ymmärretään ilman sanoja.','Small forest parties, a polite crowd and bass that needs no words.')}];

// ---------- Tila ----------
let igEmo=null;       // sivuston ikkuna (null = peliä pelataan ilman sivustoa)
let igOs='';          // sivuston osoite, '' = ei vielä tiedossa
let igYht=false;      // sivusto on vastannut
let igPel=null;       // {id,name} tai null = ei kirjautunut
let igPilvi;          // undefined = ei tiedossa, null = pilvi on tyhjä, muuten {id,rev,t,sum,data}
let igAvoin='';       // 'lataa' | 'kysy' = päätös odottaa päävalikkoa tai pelaajaa
let igOdo=null;       // lähetetty tallennus, joka odottaa vastausta {id,rev,sid,n,t}
let igVika=null;      // viimeisin epäonnistuminen {k:koodi,n:montako}
let igN=0,igMuut=0,igLah=-1; // viestinumero, muutosten laskuri ja viimeksi lähetetty muutos
let igSeur=0,igHuhu=0,igHuhuT=0,igUusiU=false,igNayt=false,igOma=false,igKorv=false;
let igOmist=new Set(); // omistetut lisätarinat (vain näyttötieto)
let igM=null;         // tallennuksen tiedot: INTEGRATION.md "Paikallinen tallennus"

// ---------- Tallennuksen tunnus ja JSON-muoto ----------
function igUuid(){try{if(crypto&&typeof crypto.randomUUID==='function'){const u=crypto.randomUUID();if(typeof u==='string')return u}}catch(e){}
 let s='';for(let i=0;i<32;i++)s+=(i===12?4:i===16?8+(Math.random()*4|0):Math.random()*16|0).toString(16);
 return s.replace(/^(.{8})(.{4})(.{4})(.{4})/,'$1-$2-$3-$4-')}
const igLuku=(v,d)=>typeof v==='number'&&isFinite(v)&&v>=0?Math.floor(v):d;
function igMeta(){
 if(igM)return igM;const m=meJ(meLS.get(IG_META)),ok=m&&typeof m==='object'&&typeof m.id==='string'&&m.id;
 igM=ok?{id:m.id,rev:igLuku(m.rev,0),base:igLuku(m.base,null),bid:typeof m.bid==='string'?m.bid:null,t:igLuku(m.t,0)||Date.now(),om:typeof m.om==='string'?m.om:null,muu:m.muu?1:0,lah:Array.isArray(m.lah)?m.lah.filter(x=>typeof x==='string').slice(-8):[]}
  :{id:igUuid(),rev:0,base:null,bid:null,t:Date.now(),om:null,muu:1,lah:[]};
 return igM}
function igMetaTal(){if(igM)meLS.set(IG_META,JSON.stringify(igM))}
const igIso=t=>{try{return new Date(t).toISOString()}catch(e){return new Date().toISOString()}};
// Aloitettu ura: tyhjää peliä ei lähetetä pilveen, ja sen päälle saa ladata pilven pelin kysymättä
const igAlk=d=>!!(d&&(d.week>1||d.fans>0||(d.tracks||[]).length||d.pc&&d.pc.done===1));
const igSum=d=>({artist:pcClean(d&&d.pc&&d.pc.artist,PC_ARTMAX)||'',week:meN(d&&d.week,1),fans:meN(d&&d.fans),tracks:((d&&d.tracks)||[]).length});
// Viimeksi tallennettu peli. Jos selain estää tallennuksen (upotettu sivu ja estetyt evästeet), luetaan suoraan käynnissä oleva peli.
const igData=()=>{const d=meJ(meLS.get(KEY));return d&&d.week?d:meJ(JSON.stringify(S))};
function igPaketti(d){const m=igMeta();d=d||igData();
 return{format:IG_MUOTO,saveVersion:IG_TV,gameVersion:PF_VER,saveId:m.id,rev:m.rev,savedAt:igIso(m.t),summary:igSum(d),data:d}}
// igPura: tuotu JSON -> pelin tila (meParse, js/meta.js). Muut kuin oman muodon oliot palautetaan sellaisinaan, uudempi muoto = null.
const igPura=o=>!o||o.format!==IG_MUOTO?o:igLuku(o.saveVersion,99)<=IG_TV?o.data:null;
// Pilven tallennuksen tarkistus: {id,rev,t,sum,data} tai virhekoodi
function igTark(s){
 if(!s||typeof s!=='object'||s.format!==IG_MUOTO||typeof s.saveId!=='string'||!/^[\w-]{1,64}$/.test(s.saveId)||igLuku(s.rev,-1)<0)return'BAD_SAVE';
 if(igLuku(s.saveVersion,0)<1)return'BAD_SAVE';if(s.saveVersion>IG_TV)return'NEWER_SAVE';
 let j='';try{j=JSON.stringify(s.data)||''}catch(e){return'BAD_SAVE'}
 if(j.length>IG_MAX)return'TOO_LARGE';
 const d=meSanitize(meJ(j)),t=Date.parse(s.savedAt);if(!d)return'BAD_SAVE';
 return{id:s.saveId,rev:igLuku(s.rev,0),t:isFinite(t)?t:0,at:String(s.savedAt),sum:igSum(d),data:d}}

// Uusi ura, ladattu paikka tai tuotu tallennus: uusi tunnus. Viimeksi nähty pilvitallennus jää muistiin, jotta sen päälle ei kirjoiteta vahingossa.
function igUusi(){if(!igEmo&&!meLS.get(IG_META))return;const v=igMeta();
 igM={id:igUuid(),rev:0,base:v.base,bid:v.bid,t:Date.now(),om:igPel?igPel.id:null,muu:1,lah:[]};igUusiU=true;igMuut++;igMetaTal()}
on('ura',igUusi);on('newGame',igUusi);
on('save',()=>{if(!igEmo)return;
 if(meView&&meRoot==='title'&&meView!=='create'||igOma)return; // päävalikossa peli ei etene: käynnistyksen omat tallennukset eivät ole muutoksia
 const m=igMeta();m.t=Date.now();m.muu=1;igMuut++;igMetaTal()});

// ---------- Kumpi tallennus jatkuu ----------
// igPaatos: puhdas sääntö (taulukko INTEGRATION.md:ssä). m = tiedot, alk = selaimessa on aloitettu ura, c = pilven tallennus tai null, pid = pelaaja
function igPaatos(m,alk,c,pid){
 if(!alk)return c?'lataa':'ok';
 if(m.om!==pid)return'kysy'; // ilman kirjautumista pelattu tai toisen pelaajan ura
 if(!c)return'laheta';
 if(c.id!==m.bid)return'kysy';
 if(c.rev>m.base)return m.id===m.bid&&!m.muu?'lataa':'kysy';
 return c.rev<m.base||m.id!==m.bid||m.muu?'laheta':'ok'}
function igVertaa(){
 if(!igPel||igPilvi===undefined)return;const m=igMeta(),c=igPilvi;
 // Oma lähetys, jonka vahvistus jäi matkalle: ei ristiriitaa
 if(c&&m.om===igPel.id&&c.id===m.id&&m.lah.includes(c.at)&&!(c.id===m.bid&&c.rev<=m.base)){m.base=c.rev;m.bid=c.id;m.rev=Math.max(m.rev,c.rev);if(m.t===c.t)m.muu=0;igMetaTal()}
 const p=igPaatos(m,igUusiU||igAlk(igData()),c,igPel.id);igAvoin='';
 if(!c&&p==='ok'){m.om=igPel.id;m.base=m.bid=null;igMetaTal()}
 if(p==='laheta'){m.base=c?c.rev:null;m.bid=c?c.id:null;m.muu=1;igMetaTal();igSeur=Math.min(igSeur,Date.now())}
 else if(p!=='ok'){igAvoin=p;igAvaa()}
 igPiirra()}
// Avoin päätös tehdään vain päävalikossa: uraa ei vaihdeta kesken pelaamisen
function igAvaa(){
 if(!igAvoin||!igPel||meView==='uutta'||meView==='versio')return; // päivitysilmoituksen jälkeen (igTick yrittää uudelleen)
 if(meView!=='title'||meBusy()){if(!igNayt&&meView!=='igTili'){igNayt=true;meToast('<span class="me-te">☁️</span><div><b>'+LL('Tilillä on toinen tallennus','Your account has another save')+'</b><i>'+LL('Avaa päävalikko, niin voit jatkaa sitä.','Open the main menu to continue it.')+'</i></div>')}return}
 if(igAvoin==='lataa'){const a=igAlk(igData());if(igLataa(igPilvi,a))meToast('<span class="me-te">☁️</span><div><b>'+LL('Peli haettu tililtäsi','Game loaded from your account')+'</b><i>'+LL('Viikko ','Week ')+S.week+'</i></div>',null,{now:true});return}
 if(!meGate()&&!igOhi){igOhi=true;meShow('igTili')}}
let igOhi=false; // valinta on jo näytetty: sen jälkeen siihen pääsee päävalikon omasta rivistä
// Pilven peli käyttöön. vara = nykyisestä jää varmuuskopio
function igLataa(c,vara){
 if(!c||meBusy())return false;if(vara)meBackup();
 const v=meView,d=meJ(JSON.stringify(c.data));igOma=true;
 try{meLS.set(KEY,JSON.stringify(d));igM={id:c.id,rev:c.rev,base:c.rev,bid:c.id,t:c.t||Date.now(),om:igPel?igPel.id:null,muu:0,lah:[]};igMetaTal();igUusiU=false;igAvoin='';igOdo=null;igMuut++;igLah=igMuut;meReload(d)}
 finally{igOma=false}
 if(v)meShow('title');return true}
// Selaimen peli tilille. korv = pelaaja valitsi sen itse pilven pelin sijaan, joka jää varmuuskopioksi
function igPida(){
 if(!igPel)return;const m=igMeta(),c=igPilvi;
 if(c&&igAlk(c.data))meLS.set(ME_BAK,JSON.stringify({t:Date.now(),d:JSON.stringify(c.data)}));
 m.om=igPel.id;m.base=c?c.rev:null;m.bid=c?c.id:null;m.rev=Math.max(m.rev,c?c.rev:0);m.muu=1;igKorv=!!c;igAvoin='';igMuut++;igMetaTal();igSeur=0;igTick(Date.now())}

// ---------- Viestit ----------
const igOlio=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
function igSano(type,payload,os){if(!igEmo)return'';const id=Date.now().toString(36)+'-'+(++igN);
 try{igEmo.postMessage({app:'saundimetsa',v:IG_V,type,id,payload},os||igOs)}catch(e){return''}return id}
function igValmis(){const d=igData(),m=igMeta(),p={gameVersion:PF_VER,protocol:IG_V,saveVersion:IG_TV,lang:EN?'en':'fi',
  local:igAlk(d)?{saveId:m.id,rev:m.rev,savedAt:igIso(m.t),summary:igSum(d)}:null,dlc:IG_DLC.map(x=>x.id)};
 (igOs?[igOs]:IG_SIVUT).forEach(o=>igSano('GAME_READY',p,o))} // selain toimittaa viestin vain, jos emosivun osoite on täsmälleen sama
function igVirhe(m,code){igSano('ERROR',{replyTo:m.id,code})}
function igViesti(e){
 if(!igEmo||e.source!==igEmo||!igSallittu(e.origin)||igOs&&e.origin!==igOs)return;
 const m=e.data;if(!igOlio(m)||m.app!=='saundimetsa'||typeof m.type!=='string')return;igOs=e.origin;
 m.id=typeof m.id==='string'?m.id.slice(0,64):'';
 if(m.v!==IG_V){igVirhe(m,'UNSUPPORTED_VERSION');return}
 const p=m.payload;if(!igOlio(p)){igVirhe(m,'BAD_MESSAGE');return}
 switch(m.type){
  case'SET_PLAYER':{let q=null;
   if(p.player!==null){const n=igOlio(p.player)?p.player:{};if(typeof n.id!=='string'||!n.id||n.id.length>128){igVirhe(m,'BAD_MESSAGE');return}
    q={id:n.id,name:pcClean(typeof n.name==='string'?n.name:'',40)||LL('Pelaaja','Player')}}
   igYht=true;const sama=!!(q&&igPel&&q.id===igPel.id);igPel=q;
   if(!sama){igPilvi=undefined;igAvoin='';igOdo=null;igVika=null;igSeur=0;igOhi=igNayt=false}
   igPiirra();return}
  case'LOAD_SAVE':{if(!igPel){igVirhe(m,'NO_PLAYER');return}
   const c=p.save===null?null:igTark(p.save);
   if(typeof c==='string'){igVirhe(m,c);igVika={k:c,n:1};igPiirra();return}
   igPilvi=c;igVika=null;igOhi=igNayt=false;igVertaa();return}
  case'SAVE_CONFIRMED':{const o=igOdo;if(!igPel||!o||p.replyTo!==o.id)return;igOdo=null;const g=igMeta();
   if(p.ok===true){igVika=null;igKorv=false;g.base=o.rev;g.bid=o.sid;igPilvi=o.c; // pilvessä on nyt tämä, vaikka ura olisi vaihtunut vastausta odottaessa
    if(g.id===o.sid)igUusiU=false;if(igMuut===o.n){g.muu=0;g.lah=[]}igMetaTal();if(igAvoin)igVertaa();else igPiirra();return}
   if(p.code==='CONFLICT'){const c=p.save===null?null:igTark(p.save);if(typeof c==='string')igEpa('ERROR');else{igPilvi=c;igSeur=Date.now()+IG_VALI;igVertaa()}return}
   if(p.code==='NOT_LOGGED_IN'){igPel=null;igPilvi=undefined;igAvoin='';igPiirra();return}
   igEpa(p.code==='TOO_LARGE'?'TOO_LARGE':'ERROR');return}
  case'SET_DLC':{if(!Array.isArray(p.owned)){igVirhe(m,'BAD_MESSAGE');return}igOmist=new Set(IG_DLC.map(x=>x.id).filter(x=>p.owned.includes(x)));return}
  default:igVirhe(m,'BAD_MESSAGE')}}
function igEpa(k,t){igVika={k,n:(igVika?igVika.n:0)+1};igSeur=(t||Date.now())+(k==='TOO_LARGE'?300000:Math.min(300000,30000*Math.pow(2,igVika.n-1)));igPiirra()}
function igLaheta(t){const m=igMeta(),d=igData();if(!igAlk(d))return false;
 if(igLah!==igMuut||m.rev<=(m.base||0)){m.rev=Math.max(m.rev,m.base||0)+1;igLah=igMuut} // sama sisältö uudelleen samalla numerolla
 m.om=igPel.id;const s=igPaketti(d);if(!m.lah.includes(s.savedAt))m.lah=m.lah.concat(s.savedAt).slice(-8);igMetaTal();
 const id=igSano('SAVE_GAME',{save:s,baseRev:m.base,baseSaveId:m.bid,replace:igKorv||!!(m.bid&&m.bid!==m.id)});if(!id){igEpa('ERROR');return false}
 igOdo={id,rev:m.rev,sid:m.id,n:igMuut,t,c:{id:m.id,rev:m.rev,t:m.t,at:s.savedAt,sum:s.summary,data:d}};igSeur=t+IG_VALI;igPiirra();return true}
const igVoi=()=>!!(igEmo&&igPel&&igPilvi!==undefined&&!igAvoin&&!igOdo&&igMeta().muu);
// Kaikki ajastus yhdessä paikassa, kerran sekunnissa
function igTick(t){
 if(!igEmo)return;
 if(!igYht&&t>=igHuhuT){igHuhu++;igHuhuT=t+(igHuhu<10?1000:15000);igValmis()}
 if(igOdo&&t-igOdo.t>IG_VAST){igOdo=null;igEpa('ERROR',t)}
 if(igAvoin&&meView==='title'&&!meBusy())igVertaa(); // tilanne on voinut muuttua odottaessa
 if(igVoi()&&t>=igSeur)igLaheta(t)}
// Kirjautuminen on sivuston asia: peli vain pyytää sitä
function igKirjaudu(){igSano('REQUEST_LOGIN',{reason:'menu'})}

// ---------- Käynnistys ----------
const igKone=o=>{try{return/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(String(o))}catch(e){return false}};
let igDev=false; // kokeilu omalla koneella: sekä peli että sivu ovat osoitteessa localhost tai 127.0.0.1 (tools/integraatio-koe.html)
const igSallittu=o=>typeof o==='string'&&(IG_SIVUT.includes(o)||igDev&&igKone(o));
function igAloita(emo,oma,arvio){ // emo = emosivun ikkuna, oma = pelin osoite, arvio = selaimen kertoma emosivun osoite ('' = ei kerro)
 igEmo=null;igDev=igKone(oma);if(!emo)return false;
 if(arvio?!igSallittu(arvio):!IG_SIVUT.length)return false;
 igEmo=emo;igOs=arvio||'';igTick(Date.now());return true}
on('ready',()=>{try{
 const w=window;if(!w.parent||w.parent===w||typeof w.parent.postMessage!=='function')return;
 let a='';try{const l=location.ancestorOrigins;a=l&&typeof l[0]==='string'?l[0]:document.referrer?new URL(document.referrer).origin:''}catch(e){}
 w.addEventListener('message',igViesti);
 if(!igAloita(w.parent,location.origin,a)){w.removeEventListener('message',igViesti);return}
 setInterval(()=>igTick(Date.now()),1000);
 const heti=()=>{if(igVoi()&&!(igVika&&Date.now()<igSeur))igLaheta(Date.now())}; // välilehti piiloon: viimeisin tallennus lähtee heti
 document.addEventListener('visibilitychange',()=>{if(document.hidden)heti()});w.addEventListener('pagehide',heti)}catch(e){console.error('integraatio',e)}});

// ---------- Näkymät ----------
function igTilaTxt(){
 if(!igPel)return'';
 if(igAvoin==='kysy')return LL('Valitse, mikä peli jatkuu','Choose which game to continue');
 if(igVika)return{BAD_SAVE:LL('Tilin tallennus ei aukea. Peli on tallessa tässä selaimessa.','The save on your account does not open. The game is saved in this browser.'),NEWER_SAVE:LL('Tilin peli on tehty uudemmalla versiolla. Lataa sivu uudelleen.','The game on your account was made with a newer version. Reload the page.'),TOO_LARGE:LL('Peli on liian iso tilille. Se on tallessa tässä selaimessa.','The game is too big for your account. It is saved in this browser.')}[igVika.k]||LL('Tiliin ei saada yhteyttä. Peli on tallessa tässä selaimessa.','Your account cannot be reached. The game is saved in this browser.');
 if(igPilvi===undefined)return LL('Haetaan tallennusta…','Looking for your save…');
 if(igOdo)return LL('Tallennetaan…','Saving…');
 const m=igMeta();return m.muu&&igAlk(igData())?LL('Tallentuu tilillesi hetken päästä','Will be saved to your account in a moment'):m.bid?LL('Tallennettu tilille ','Saved to your account ')+meDate(m.t):LL('Peli tallentuu tilillesi','Your game will be saved to your account')}
// Päävalikon rivi: Kirjaudu tai tilin tila. Näkyy vain, kun sivusto on vastannut.
function igBtn(){if(!igEmo||!igYht)return'';
 return igPel?meBtn('igTili',igAvoin==='kysy'?LL('Valitse tallennus','Choose a save'):esc(igPel.name),'<span class="ig-tila">'+igTilaTxt()+'</span>'):meBtn('igLogin',LL('Kirjaudu','Log in'),LL('Peli talteen ja mukaan toiselle laitteelle','Keep your game safe and take it to another device'))}
const igVihje=()=>igPel?LL('Tilillesi tallentuu se peli, jota pelaat. Kun vaihdat peliä, myös tilin peli vaihtuu.','Your account keeps the game you are playing. When you switch games, the one on your account changes too.'):'';
let igPiirt='';
function igPiirra(){try{ // tila päivitetään paikallaan, ja näkymä piirretään uudelleen vain, kun nappi vaihtuu
 const v=meView,k=(igPel?igPel.id+igPel.name:'')+igYht+igAvoin;
 if(k!==igPiirt&&(v==='title'||v==='igTili')){igPiirt=k;meShow(v==='igTili'&&!igPel?'title':v);return}
 if(v&&meDom.ov)meDom.ov.querySelectorAll('.ig-tila').forEach(e=>{e.textContent=igTilaTxt()})}catch(e){}}
const igKortti=(o,s,t,a,b)=>'<div class="ig-k"><small>'+o+'</small><b>'+esc(s.artist||LL('Tuntematon artisti','Unknown artist'))+'</b><span>'+LL('Viikko '+s.week+' · '+meFi(s.fans)+' fania · '+s.tracks+' biisiä','Week '+s.week+' · '+meFi(s.fans)+' fans · '+s.tracks+' tracks')+'</span><span>'+(t?meDate(t):'')+'</span>'+meBtn(a,b,null,{dis:meBusy()})+'</div>';
ME_VIEWS.igTili=()=>{
 if(!igPel)return'<h2>'+LL('Oma tili','Your account')+'</h2><p>'+LL('Et ole kirjautunut.','You are not logged in.')+'</p>'+meBackBtn();
 if(igAvoin!=='kysy')return'<h2>'+esc(igPel.name)+'</h2><p class="ig-tila">'+igTilaTxt()+'</p><p class="me-dim">'+igVihje()+'</p>'+meBackBtn();
 const d=igData(),m=igMeta(),c=igPilvi,vieras=m.om!==null&&m.om!==igPel.id;
 if(c)return'<h2>'+LL('Kumpi peli jatkuu?','Which game continues?')+'</h2><p>'+LL('Toinen jää varmuuskopioksi Tallennukset-sivulle.','The other one stays as a backup on the Saves page.')+'</p><div class="ig-kk">'+
  igKortti(LL('Tililläsi','On your account'),c.sum,c.t,'igPilvi',LL('Jatka tätä','Continue this'))+igKortti(LL('Tässä selaimessa','In this browser'),igSum(d),m.t,'igOma',LL('Jatka tätä','Continue this'))+'</div>'+
  (meBusy()?'<p class="me-dim">'+LL('Valinta onnistuu bileiden jälkeen.','You can choose after the party.')+'</p>':'')+'<div class="me-foot">'+meBtn('igOhi',LL('Päätä myöhemmin','Decide later'))+'</div>';
 return'<h2>'+LL('Tallennetaanko tämä peli tilillesi?','Save this game to your account?')+'</h2><p>'+(vieras?LL('Selaimessa on peli, jota on pelattu toisella tilillä.','This browser has a game that was played on another account.'):LL('Tililläsi ei ole vielä peliä.','There is no game on your account yet.'))+'</p><div class="ig-kk">'+
  igKortti(LL('Tässä selaimessa','In this browser'),igSum(d),m.t,'igOma',LL('Tallenna tilille','Save to account'))+'</div><div class="me-foot me-row">'+(vieras?meBtn('igAlusta',LL('Aloita uusi peli','Start a new game'),null,{dis:meBusy()}):'')+meBtn('igOhi',LL('Ei vielä','Not yet'))+'</div>'};
ME_VIEWS.tulossa=()=>'<h2>'+LL('Tulossa','Coming up')+'</h2><p>'+LL('Näitä tarinoita tehdään parhaillaan. Ne avautuvat peliin yksi kerrallaan.','These stories are in the making. They open up in the game one by one.')+'</p><div class="ig-tt">'+
 IG_DLC.map(x=>'<div class="ig-t"><img src="assets/tulossa/'+x.k+'.webp" alt="" loading="lazy" width="640" height="360"><div><b>🔒 '+x.n+'</b><i>'+x.a+'</i><span>'+x.t+'</span><small>'+LL('Tulossa myöhemmin','Coming later')+(x.lu?' · '+LL('luonnoskuva','concept picture'):'')+'</small></div></div>').join('')+'</div>'+meBackBtn();
// Tallennukset-sivun tiedosto-osa
const igTied=busy=>'<h3>'+LL('Siirrä toiselle laitteelle','Move to another device')+'</h3><div class="me-row">'+meBtn('igVie',LL('Tallenna tiedostoksi','Save to a file'))+meBtn('igTuo',LL('Avaa tiedostosta','Open from a file'),null,{dis:busy})+'</div>'+(igPel?'<p class="me-dim">'+igVihje()+'</p>':'');
function igVie(){try{const st=meSt();if(st&&!st.exported){st.exported=1;meCheck('s')}
 const m=igMeta();if(!igEmo)m.t=Date.now();igMetaTal();
 const u=URL.createObjectURL(new Blob([JSON.stringify(igPaketti(meJ(JSON.stringify(S))))],{type:'application/json'})),a=document.createElement('a');
 a.href=u;a.download='saundimetsa-viikko-'+S.week+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>{try{URL.revokeObjectURL(u)}catch(e){}},8000);return true}catch(e){return false}}
function igTuotu(t){
 if(meImport(t)){meClose();meToast('<span class="me-te">📥</span><div><b>'+LL('Tallennus avattu','Save opened')+'</b><i>'+LL('Viikko '+S.week+' · edellisestä jäi varmuuskopio','Week '+S.week+' · your previous game was backed up')+'</i></div>');crOffer();return true}
 meMsg=LL('Tiedosto ei näytä Saundimetsän tallennukselta. Mitään ei muutettu.','That file does not look like a Saundimetsä save. Nothing was changed.');meShow('saves');return false}
function igTuo(){try{const i=document.createElement('input');i.type='file';i.accept='.json,.txt,application/json,text/plain';i.style.display='none';
 i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;if(f.size>IG_MAX*2){igTuotu('');return}f.text().then(igTuotu,()=>igTuotu(''))};document.body.appendChild(i);i.click()}catch(e){}}
function igAct(a){
 switch(a){
  case'igLogin':meWake();igKirjaudu();return true;
  case'igTili':case'tulossa':meWake();meShow(a);return true;
  case'igPilvi':if(igLataa(igPilvi,igAlk(igData())))meToast('<span class="me-te">☁️</span><div><b>'+LL('Peli haettu tililtäsi','Game loaded from your account')+'</b><i>'+LL('Viikko ','Week ')+S.week+'</i></div>',null,{now:true});return true;
  case'igOma':igPida();meShow(meRoot);return true;
  case'igAlusta':if(meDoNew()){igVertaa();crOpen('new')}return true;
  case'igOhi':meShow(meRoot);return true;
  case'igVie':meMsg=igVie()?LL('Tallennus on ladattu tiedostona.','Your save was downloaded as a file.'):LL('Tiedoston tallennus ei onnistunut tässä selaimessa.','Saving a file did not work in this browser.');meShow('saves');return true;
  case'igTuo':igTuo();return true}
 return false}
addCss(`
.ig-kk{display:flex;gap:10px;flex-wrap:wrap}.ig-k{flex:1 1 220px;display:flex;flex-direction:column;gap:3px;background:#ffffff0d;border:1px solid #a58cff3d;border-radius:14px;padding:12px}
.ig-k small{color:var(--dim)}.ig-k b{font-size:18px;overflow-wrap:anywhere}.ig-k span{font-size:14px}.ig-k button{margin-top:8px;min-height:44px}
.ig-tt{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}.ig-t{background:#ffffff0d;border:1px solid #a58cff3d;border-radius:14px;overflow:hidden}
.ig-t img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:#171230}.ig-t>div{padding:10px 12px;display:flex;flex-direction:column;gap:3px}.ig-t b{font-size:17px}.ig-t i{font-style:normal;color:var(--g);font-size:14px}.ig-t span{font-size:14px}.ig-t small{color:var(--dim)}
`);
