// ================= KIERROS 97: kävijälaskuri =================
// Nimetön laskuri (GoatCounter): sivun avaus ja tapahtumien nimet. Ei evästeitä, ei tunnistetta, ei tallennuksen sisältöä, nimiä eikä osoitteen parametreja.
// Toimii vain virallisessa osoitteessa. Oma laite pois laskuista: avaa peli kerran osoitteella ?laskuri=0 (takaisin ?laskuri=1).
const MT_KOODI='saundimetsa'; // GoatCounter-tilin nimi; tyhjä = laskuri pois
const MT_EI='sm_laskuri_ei';
const mtPar=k=>{try{const m=new RegExp('[?&]'+k+'=([^&#]*)').exec(String(location.search||''));return m?m[1]:null}catch(e){return null}};
// vast = pelaajan itse antama vastaus: lähtee, vaikka selain pyytää olemaan seuraamatta
function mtOk(vast){try{if(!MT_KOODI)return false;
 if(location.hostname!=='suoristus.github.io'||!/^\/saundimetsa\//.test(location.pathname))return false;
 if(navigator.webdriver||!vast&&(navigator.doNotTrack==='1'||/** @type {any} */(navigator).globalPrivacyControl))return false;
 return localStorage.getItem(MT_EI)!=='1'}catch(e){return false}}
// p = polku tai tapahtuman nimi. Linkkiin voi lisätä ?ref=ig, niin lähde näkyy tilastossa omana rivinään.
// ns = joka kerta lasketaan. Muuten GoatCounter laskee saman kävijän saman nimen kerran 8 tunnissa.
function mtUrl(p,ev,ns){const q=['p='+encodeURIComponent(p),'t='+encodeURIComponent('Saundimetsä '/*nimi*/+PF_VER)];
 if(ns)q.push('ns=true');if(ev)q.push('e=true');else{let r=mtPar('ref')||'';if(!/^[a-z0-9_-]{1,24}$/i.test(r)){r='';try{if(document.referrer)r=new URL(document.referrer).origin}catch(e){}if(r===location.origin)r=''}if(r)q.push('r='+encodeURIComponent(r))}
 q.push('s='+[mtW('width'),mtW('height'),+window.devicePixelRatio||1].join(','),'rnd='+Math.random().toString(36).slice(2,8));
 return'https://'+MT_KOODI+'.goatcounter.com/count?'+q.join('&')}
function mtW(k){return Math.round(+((/** @type {any} */(window)).screen||{})[k]||0)}
let mtJono=[],mtAika=0,mtMaara=0;const MT_KATTO=900; // enintään näin monta lähetystä yhdellä avauksella
function mtLaske(p,ev,ns,vast){if(!mtOk(vast)||++mtMaara>MT_KATTO)return false;mtJono.push(mtUrl(p,ev,ns));mtAja();return true}
// Pyynnöt lähtevät yksi kerrallaan 0,35 s välein, ettei palvelu torju ryöppyä
function mtAja(){if(mtAika||!mtJono.length)return;try{const i=new Image();i.src=mtJono.shift()}catch(e){}mtAika=1;setTimeout(()=>{mtAika=0;mtAja()},350)}
function mtLoput(){while(mtJono.length){const u=mtJono.shift();try{if(!navigator.sendBeacon||!navigator.sendBeacon(u)){const i=new Image();i.src=u}}catch(e){}}}
// Kerran uraa kohti: S.mt muistaa lähetetyt. Ennen laskuria aloitetut urat eivät lähetä "ensimmäinen"-tapahtumia.
function mtKerran(k,nimi){if(!S||!S.mt||S.mt.v||S.mt[k])return;S.mt[k]=1;mtLaske(nimi||k,true)}
on('load',s=>{if(s&&(!s.mt||typeof s.mt!=='object'))s.mt=s.week>1||(s.tracks&&s.tracks.length)?{v:1}:{};if(s){const m=s.mt;for(const k of['n','o'])if(!m[k]||typeof m[k]!=='object'||Array.isArray(m[k]))m[k]={};if(typeof m.t!=='number'||!isFinite(m.t))m.t=s.week>1||s.tracks&&s.tracks.length?-1:0}mtOstot(s,1)}); // t = uran peliaika sekunteina, −1 = ei tiedossa
on('pc',()=>{if(S&&!(S.week>1)&&!(S.tracks||[]).length)mtKerran('uusi-peli')}); // hahmo valmis uuden uran alussa ("Aloita ura" ei kutsu newGamea)
on('newGame',()=>mtLaske('alusta-uudelleen',true));
on('release',()=>mtKerran('eka-biisi'));
on('partyEnd',i=>{const g=i&&i.gig;if(!g||i.kind!=='set'||i.mode==='guest')return;mtKerran('eka-keikka');if(g.kp==='astra')mtKerran('astra-keikka')});
on('ready',()=>{const v=mtPar('laskuri');try{if(v==='0')localStorage.setItem(MT_EI,'1');else if(v==='1')localStorage.removeItem(MT_EI)}catch(e){}mtLaske('/')});

// ================= KIERROS 98: kehityksen mittarit =================
// Mikä toimii, mikä on liian vaikeaa tai helppoa ja mihin peli jää. Nimessä on vain pelin omia id:itä ja luokkia, ei koskaan pelaajan tekstejä.
const MT_VK=/** @type {[number,string][]} */([[1,'1'],[4,'2-4'],[8,'5-8'],[16,'9-16'],[30,'17-30'],[52,'31-52'],[80,'53-80']]),MT_VKT=[2,3,5,8,12,20,30,52,78,104],MT_MIN=[1,5,15,30,60,120];
const mtVk=()=>{const w=S&&+S.week||1,b=MT_VK.find(x=>w<=x[0]);return'vk-'+(b?b[1]:'81')},mtL=()=>typeof MB!=='undefined'&&MB?'puhelin':'kone';
const mtLt=()=>typeof window!=='undefined'?/** @type {any} */(window).LATAUS:null;
const mtId=t=>String(t==null?'':t).replace(/[^\w-]/g,'').slice(0,32)||'x';
// eteneminen: viikot, opastus, saavutukset, matkat, loppu
on('ready',()=>{mtLaske('avaus/'+(S&&(S.week>1||S.tracks&&S.tracks.length)?'jatko/'+mtVk():'uusi'),true);mtLaske('kieli/'+(EN?'en':'fi'),true);
 const lt=mtLt();if(lt&&lt.jono)for(const x of lt.jono())mtLaske('alku/'+x,true)}); // K100: kielen valinta ja latauksen loppu (saundimetsa.html)
on('week',()=>{if(!S)return;if(MT_VKT.includes(S.week))mtKerran('vk'+S.week,'viikko/'+S.week);if(S.money<0)mtKerran('miinus','miinus/'+mtVk());if(S.ending)mtKerran('loppu','loppu/'+mtId(S.ending)+'/'+mtVk())});
on('opastus',t=>mtKerran('opastus','opastus/'+mtId(t)));
on('achievement',a=>{if(a&&!meNoTl)mtLaske('saavutus/'+mtId(a.id),true)});
on('india',e=>{if(e&&(e.what==='start'||e.what==='end'))mtKerran('i'+e.loc+e.what,'matka/'+(e.loc==='goa'?'goa':'himalaja')+(e.what==='start'?'/alku':'/loppu'))});
on('turkki',e=>{if(e&&(e.what==='start'||e.what==='end'))mtKerran('t'+e.what,'matka/turkki'+(e.what==='start'?'/alku':'/loppu'))});
on('israel',e=>{if(e&&e.phase)mtKerran('is'+mtId(e.phase),'matka/israel/'+mtId(e.phase))});
// vaikeus: biisin laatu, keikan arvosana, illan loppu, kalastus
on('release',t=>{const q=Math.max(0,Math.min(99,+(t&&t.q)||0)),a=Math.floor(q/20)*20;mtLaske('biisi/'+mtL()+'/'+a+'-'+(a+19),true,1)});
on('djEnd',d=>{if(!d)return;const l=mtL(),g=mtId(d.grade);mtKerran('eka-arvosana','eka-keikka/'+l+'/'+g);mtLaske('keikka/'+l+'/'+mtId(d.venue)+'/'+g,true,1);if(d.easy)mtLaske('keikka/'+l+'/helppo',true,1)});
on('partyEnd',i=>{if(i)mtLaske('ilta/'+mtId(i.mode)+'/'+mtId(i.kind),true,1)});
on('fish',i=>{const n=+(i&&i.n)||0;mtLaske('kalastus/'+(n<1?'0':n<3?'1-2':'3+'),true,1)});
// peliaika (vain näkyvissä) ja ruudunpäivitys: mitataan minuutin ajan, kun peli on ollut puoli minuuttia käynnissä
let mtT0=0,mtS=0,mtRn=0,mtRs=0,mtRv=0,mtLop=0,mtTi=0;
on('frame',()=>{if(!MT_KOODI)return;const n=typeof performance!=='undefined'?performance.now():0,d=(n-mtT0)/1000;mtT0=n;if(!(d>0&&d<1))return;
 const v=mtS;mtS+=d;mtNakAika(d);if((mtTi+=d)>=5){if(S&&S.mt&&S.mt.t>=0)S.mt.t+=mtTi;mtTi=0}for(const m of MT_MIN)if(v<m*60&&mtS>=m*60)mtLaske('aika/'+m+'min',true);
 if(mtRv||mtS<30||meView)return;mtRn++;mtRs+=d;if(mtRs<60)return;mtRv=1;const f=mtRn/mtRs;mtLaske('nopeus/'+mtL()+'/'+(f<20?'alle-20':f<30?'20-29':f<45?'30-44':'45+'),true)});
// mihin peli jäi: näkymä ja uran vaihe, kun sivu suljetaan
function mtPois(){if(!mtLop&&mtS>=5){mtLop=1;mtOstot(S);mtLaske('lopetus/'+mtL()+'/'+mtNak()+'/'+mtVk(),true)}mtLoput()}
// virheet: laji ja koodirivi. Viestiä ei lähetetä, koska siinä voi olla pelaajan tekstiä.
const mtVn=new Set();
function mtVirhe(e,f,r){try{if(!e&&!f)return;const m=/([\w.-]+\.m?js)(?:\?[^:\s)]*)?:(\d+)/.exec(String(e&&e.stack||'')),k='virhe/'+PF_VER+'/'+mtId(e&&e.name||'Error')+'/'+(m?m[1]+':'+m[2]:f?String(f).split('?')[0].split('/').pop().replace(/[^\w.-]/g,'').slice(0,30)+':'+(+r||0):'x');
 if(mtVn.has(k)||mtVn.size>4)return;mtVn.add(k);mtLaske(k,true)}catch(x){}}
try{if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('error',e=>{if(e&&(e.error||e.filename))mtVirhe(e.error,e.filename,e.lineno)});
 window.addEventListener('unhandledrejection',e=>{if(e&&e.reason instanceof Error)mtVirhe(e.reason)});
 window.addEventListener('pagehide',mtPois)}
 const ce=console.error;console.error=function(...a){const e=a.find(x=>x instanceof Error);if(e)mtVirhe(e);return ce.apply(console,a)}}catch(e){}

// ================= KIERROS 99: suosio, läpäisy, asento, ajankäyttö ja vastaukset =================
// Pelin muu koodi vain ilmoittaa: emit('teko',id), emit('osa',id,'alku'|'moka'|'kesken'|'lapi'), emit('tarina',id,vaihe).
const MT_KRT=[1,3,10,30,100],mtLk=(v,r)=>{let a=0;for(const x of r){if(v<x)return a?a+'-'+x:'alle-'+x;a=x}return a+'+'};
const mtMin=s=>mtLk(s/60,[2,5,10,20,40,90])+'min',mtUra=()=>S&&S.mt&&!S.mt.v?S.mt:null;
// Suosio ja toisto: montako kertaa sama asia tehdään uran aikana (1x, 3x, 10x, 30x, 100x)
let mtHil=0,mtSyo=0,mtPuh='',mtPuhT=0;
function mtTeko(id){mtHil=0;const m=mtUra();if(!m)return;const k=mtId(String(id).replace(/:/g,'-')),v=m.n[k]=(m.n[k]|0)+1;if(MT_KRT.includes(v))mtLaske('teko/'+k+'/'+v+'x',true)}
on('teko',mtTeko);on('week',()=>{mtHil=0});
on('dlg',d=>{mtHil=0;if(!d)return;let k=d.por;try{if(k===undefined)k=kvPackKey(d.title)||kvInfer(d.title)}catch(e){}if(!k||k==='player')return;if(k===mtPuh&&mtS-mtPuhT<20){mtPuhT=mtS;return}mtPuh=k;mtPuhT=mtS;mtTeko('puhe-'+k)});
on('screen',s=>{mtHil=0;if(s==='inside'&&SI)mtTeko('sisalla-'+SI.id);else if(s!=='world')mtTeko('nakyma-'+s)});
for(const [ev,id] of[['worec','aanitys'],['siwaGift','lahja'],['jrwine','viini'],['sisaJuke','jukeboksi'],['sisaGossip','juoru'],['abroad','ulkomaankeikka'],['lotto','lotto'],['release','biisi']])on(ev,()=>mtTeko(id));
on('collab',e=>mtTeko('yhteisbiisi-'+(e&&e.who||'x')));on('partyEnd',i=>{if(i)mtTeko('ilta-'+i.mode)});
// Läpäisy: aloitti, epäonnistui, jätti kesken, läpäisi (monennellako yrityksellä ja kuinka kauan meni). Jokaisesta osasta ensimmäinen läpäisy uraa kohti.
function mtOsa(id,v){const m=mtUra();if(!m)return;const k=mtId(id),e=m.o[k]&&typeof m.o[k]==='object'?m.o[k]:(m.o[k]={n:0,t:Math.round(m.t)}),p='osa/'+k+'/';if(e.k)return;
 if(v==='alku'){if(!e.a){e.a=1;mtLaske(p+'alku',true)}}
 else if(v==='moka'){e.n=(e.n|0)+1;if(e.n===1)mtLaske(p+'moka',true);if(e.n===10)mtLaske(p+'jumissa',true)}
 else if(v==='kesken'){if(!e.j){e.j=1;mtLaske(p+'kesken',true)}}
 else if(v==='lapi'){m.o[k]={k:1};const n=(e.n|0)+1;mtLaske(p+'lapi/yritys-'+(n<3?n:n<5?'3-4':n<10?'5-9':'10+'),true);if(e.a&&m.t>=0)mtLaske('osa-aika/'+k+'/'+mtMin(m.t-e.t),true)}}
on('osa',mtOsa);
on('opasAskel',a=>{const n=String(a||'').split('/').map(mtId).join('/');mtKerran('so-'+n,'studio-opastus/'+n)}); // K114: mihin askeleeseen studion opastus jää
on('fish',i=>mtOsa('kalastus',i&&i.n>0?'lapi':'moka'));on('kala',o=>mtLaske('kala/'+mtId(o),true,1));on('sisaDart',i=>{mtTeko('tikka');mtOsa('tikka',i&&i.pts>=28?'lapi':'moka')});
const mtMat=(id,w)=>{if(w==='start'){mtTeko('matka-'+id);mtOsa('matka-'+id,'alku')}else if(w==='end')mtOsa('matka-'+id,'lapi')};
on('india',e=>{if(e)mtMat(e.loc==='goa'?'goa':'himalaja',e.what)});on('turkki',e=>{if(e)mtMat('turkki',e.what)});
// Tarinoiden eteneminen
on('tarina',(id,v)=>mtKerran('s-'+mtId(id)+v,'tarina/'+mtId(id)+'/'+mtId(v)));
on('siwaArc',e=>{if(e&&e.s)emit('tarina','riekko',e.s)});on('sisaQuest',e=>{if(e)emit('tarina',e.who,e.id)});on('sisaTuija',e=>{if(e)emit('tarina','tuija',e.ch)});on('jrvst',()=>emit('tarina','joro','plugari'));
// Keikka: tasot, taidot, asento, ja jatkaako pelaaja huonon keikan jälkeen
let mtArv='';
on('djEnd',d=>{if(!d)return;mtArv=mtId(d.grade);const m=mtUra(),o=(a,b)=>!a?'ei':a<b?'osa':'kaikki';
 if(m){if(m.g)mtLaske('keikan-jalkeen/'+mtId(m.g)+'/jatkoi',true,1);m.g=mtArv}
 if(d.mixN)mtLaske('dj/miksaus/'+o(d.mixes,d.mixN),true,1);if(d.dropN)mtLaske('dj/pudotus/'+o(d.drops,d.dropN),true,1);
 mtLaske('dj/henki/'+(d.stars?'kylla':'ei'),true,1);if(S&&S.dj)mtLaske('dj/nopeus/'+mtId(S.dj.speed),true,1);
 if(mtL()==='puhelin')mtLaske('dj/asento/'+(MB_LAND?'vaaka':'pysty')+'/'+mtArv,true,1)});
on('partyEnd',i=>{const a=mtArv;mtArv='';if(!i||i.gig&&(i.gig.abroad||i.gig.kp))return;const ok=i.kind==='set'&&/^[SABC]$/.test(a);
 if(i.mode==='gig'){const l=mtId(i.lvl);mtOsa('keikka-taso-'+l,ok?'lapi':'moka');if(ok)mtKerran('taso'+l,'taso/'+l+'/'+mtVk())}else if(i.mode==='own')mtOsa('omat-bileet',ok?'lapi':'moka')});
// Kuinka kauan alku kestää, ja miltä talous näyttää tietyillä viikoilla
const mtAlku=k=>{const m=mtUra();if(m&&m.t>=0&&!m['a-'+k])mtKerran('a-'+k,'alkuaika/'+k+'/'+mtMin(m.t))};
on('opastus',v=>{if(v==='valmis')mtAlku('opastus')});on('release',()=>mtAlku('eka-biisi'));on('partyEnd',i=>{if(i&&i.kind==='set'&&i.mode!=='guest')mtAlku('eka-keikka')});
on('week',()=>{if(!mtUra())return;if([5,12,30,52].includes(S.week)){const p='tila/vk'+S.week+'/',k='tila'+S.week;mtKerran(k+'r',p+'raha/'+(S.money<0?'miinus':mtLk(S.money,[100,500,2000,10000,50000])));mtKerran(k+'f',p+'fanit/'+mtLk(S.fans,[50,250,1000,5000,25000]));mtKerran(k+'b',p+'biisit/'+mtLk(S.tracks.length,[1,3,6,12,25]))}
 if(S.stress>=70)mtKerran('uupumus','uupumus/'+mtVk());mtOstot(S)});
// Ostokset: verrataan viikoittain edelliseen (alku=1: vain muistiin)
let mtOs=null;
function mtOstot(s,alku){if(!s)return;const n={koti:+s.homeLv||0};for(const k in s.gear||{})n['laite-'+k]=+s.gear[k]||0;for(const k in s.own||{})n[k]=s.own[k]?1:0;
 if(!alku&&mtOs&&mtUra())for(const k in n)if(n[k]>(mtOs[k]||0))mtLaske('osto/'+mtId(k)+'/'+n[k],true);mtOs=n}
// Näkymä, jossa pelaaja on nyt. Latausruutu ja kielen valinta peittävät valikon, joten ne erotellaan siitä (K100).
const mtRu=()=>String(screen);
function mtNak(){const lt=mtLt();if(lt&&lt.kysyy)return'kielivalinta';if(lt&&lt.auki)return'lataus';if(meView)return'valikko-'+mtId(meView);if(typeof window!=='undefined'&&window.MB_EHD)return'kaanna-ehdotus'; // K109
 const r=mtRu();return r==='inside'&&SI?'sisalla-'+mtId(SI.id):r==='turkki'&&TK_G?'turkki-'+mtId(TK_G.k):r==='party'&&P?'party-'+mtId(P.mode):mtId(r)}
// Aika näkymittäin ja puhelimen asento näkymittäin (kun näkymässä on oltu yhteensä 10 s), latausaika, ikkunan korkeus, jumissa olo
const mtNa={},MT_NA=[[10,'10s'],[60,'1min'],[300,'5min'],[900,'15min'],[2700,'45min']],mtKr=new Set();
const mtKerta=k=>{if(mtKr.has(k))return;mtKr.add(k);mtLaske(k,true)}; // kerran avausta kohti
function mtNakAika(d){const k=mtNak(),pu=mtL()==='puhelin',v=mtNa[k]||0;mtNa[k]=v+d;for(const [s,n] of MT_NA)if(v<s&&v+d>=s)mtLaske('nakyma/'+k+'/'+n,true);
 if(pu){const a=MB_LAND?'vaaka':'pysty',q=k+'|'+a,w=(mtNa[q]||0)+d;mtNa[q]=w;if(w>=10)mtKerta('asento/'+k+'/'+a);
  if(MB_LAND&&w>=10)mtKerta('korkeus/'+mtLk(window.innerHeight,[330,360,390,430]))}
 if(window.SM_LAMMIN===1&&!mtNa._l){mtNa._l=1;mtLaske('lataus/'+mtL()+'/'+mtLk(performance.now()/1000,[5,10,20,40])+'s',true)}
 if(/^(world|sisalla|intia)/.test(k)&&!dlg&&mtS-mtSyo<30){mtHil+=d;if(mtHil>=120)mtKerta('jumissa/'+k+'/'+mtVk())}}
// Ehdotus kääntää puhelin (js/mobile.js mbEhdota): nahty, kaansi tai pysty (K109)
on('ehdotus',(k,m)=>mtKerta('ehdotus/'+mtId(k)+'/'+mtId(m)));
// Napit (vain pelin omat toimintojen nimet) ja ohjaustapa, kerran avausta kohti
try{if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('click',e=>{try{const t=/** @type {any} */(e.target),b=t&&t.closest&&t.closest('button');if(!b||!e.isTrusted)return;const a=b.getAttribute('data-a'),f=(/^(\w+)\(/.exec(b.getAttribute('onclick')||'')||[])[1];
  if(a==='set')mtKerta('asetus/'+mtId(String(b.getAttribute('data-v')).replace(':','-')));else if(a||f&&f!=='pickC')mtKerta('nappi/'+(a?'valikko-'+mtId(a):mtId(f)))}catch(x){}},true);
 const oh=t=>{mtSyo=mtS;if(['world','dj','party','studio'].includes(mtRu())&&typeof meView!=='undefined'&&!meView)mtKerta('ohjaus/'+mtL()+'/'+mtRu()+'/'+t)};
 document.addEventListener('keydown',e=>{if(e.isTrusted)oh('nappaimet')},true);
 document.addEventListener('pointerdown',e=>{if(e.isTrusted)oh(e.pointerType==='touch'?'kosketus':e.pointerType==='pen'?'kyna':'hiiri')},true);
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)mtKerta('koko-naytto')})}}catch(e){}
// Pelaajan vastaukset kysymyksiin (js/palaute.js)
on('kysymys',id=>mtLaske('kysymys/'+mtId(id),true,1));
on('vastaus',(id,v)=>mtLaske('vastaus/'+mtId(id)+'/'+mtId(v),true,1,1));
