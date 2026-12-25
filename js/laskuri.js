// ================= KIERROS 97: kävijälaskuri =================
// Nimetön laskuri (GoatCounter): sivun avaus ja tapahtumien nimet. Ei evästeitä, ei tunnistetta, ei tallennuksen sisältöä, nimiä eikä osoitteen parametreja.
// Toimii vain virallisessa osoitteessa. Oma laite pois laskuista: avaa peli kerran osoitteella ?laskuri=0 (takaisin ?laskuri=1).
const MT_KOODI='saundimetsa'; // GoatCounter-tilin nimi; tyhjä = laskuri pois
const MT_EI='sm_laskuri_ei';
const mtPar=k=>{try{const m=new RegExp('[?&]'+k+'=([^&#]*)').exec(String(location.search||''));return m?m[1]:null}catch(e){return null}};
function mtOk(){try{if(!MT_KOODI)return false;
 if(location.hostname!=='suoristus.github.io'||!/^\/saundimetsa\//.test(location.pathname))return false;
 if(navigator.webdriver||navigator.doNotTrack==='1'||/** @type {any} */(navigator).globalPrivacyControl)return false;
 return localStorage.getItem(MT_EI)!=='1'}catch(e){return false}}
// p = polku tai tapahtuman nimi. Linkkiin voi lisätä ?ref=ig, niin lähde näkyy tilastossa omana rivinään.
// ns = joka kerta lasketaan. Muuten GoatCounter laskee saman kävijän saman nimen kerran 8 tunnissa.
function mtUrl(p,ev,ns){const q=['p='+encodeURIComponent(p),'t='+encodeURIComponent('Saundimetsä '/*nimi*/+PF_VER)];
 if(ns)q.push('ns=true');if(ev)q.push('e=true');else{let r=mtPar('ref')||'';if(!/^[a-z0-9_-]{1,24}$/i.test(r)){r='';try{if(document.referrer)r=new URL(document.referrer).origin}catch(e){}if(r===location.origin)r=''}if(r)q.push('r='+encodeURIComponent(r))}
 q.push('s='+[mtW('width'),mtW('height'),+window.devicePixelRatio||1].join(','),'rnd='+Math.random().toString(36).slice(2,8));
 return'https://'+MT_KOODI+'.goatcounter.com/count?'+q.join('&')}
function mtW(k){return Math.round(+((/** @type {any} */(window)).screen||{})[k]||0)}
let mtJono=[],mtAika=0;
function mtLaske(p,ev,ns){if(!mtOk())return false;mtJono.push(mtUrl(p,ev,ns));mtAja();return true}
// Pyynnöt lähtevät yksi kerrallaan 0,35 s välein, ettei palvelu torju ryöppyä
function mtAja(){if(mtAika||!mtJono.length)return;try{const i=new Image();i.src=mtJono.shift()}catch(e){}mtAika=1;setTimeout(()=>{mtAika=0;mtAja()},350)}
function mtLoput(){while(mtJono.length){const u=mtJono.shift();try{if(!navigator.sendBeacon||!navigator.sendBeacon(u)){const i=new Image();i.src=u}}catch(e){}}}
// Kerran uraa kohti: S.mt muistaa lähetetyt. Ennen laskuria aloitetut urat eivät lähetä "ensimmäinen"-tapahtumia.
function mtKerran(k,nimi){if(!S||!S.mt||S.mt.v||S.mt[k])return;S.mt[k]=1;mtLaske(nimi||k,true)}
on('load',s=>{if(s&&(!s.mt||typeof s.mt!=='object'))s.mt=s.week>1||(s.tracks&&s.tracks.length)?{v:1}:{}});
on('pc',()=>{if(S&&!(S.week>1)&&!(S.tracks||[]).length)mtKerran('uusi-peli')}); // hahmo valmis uuden uran alussa ("Aloita ura" ei kutsu newGamea)
on('newGame',()=>mtLaske('alusta-uudelleen',true));
on('release',()=>mtKerran('eka-biisi'));
on('partyEnd',i=>{const g=i&&i.gig;if(!g||i.kind!=='set'||i.mode==='guest')return;mtKerran('eka-keikka');if(g.kp==='astra')mtKerran('astra-keikka')});
on('ready',()=>{const v=mtPar('laskuri');try{if(v==='0')localStorage.setItem(MT_EI,'1');else if(v==='1')localStorage.removeItem(MT_EI)}catch(e){}mtLaske('/')});

// ================= KIERROS 98: kehityksen mittarit =================
// Mikä toimii, mikä on liian vaikeaa tai helppoa ja mihin peli jää. Nimessä on vain pelin omia id:itä ja luokkia, ei koskaan pelaajan tekstejä.
const MT_VK=/** @type {[number,string][]} */([[1,'1'],[4,'2-4'],[8,'5-8'],[16,'9-16'],[30,'17-30'],[52,'31-52'],[80,'53-80']]),MT_VKT=[2,3,5,8,12,20,30,52,78,104],MT_MIN=[1,5,15,30,60,120];
const mtVk=()=>{const w=S&&+S.week||1,b=MT_VK.find(x=>w<=x[0]);return'vk-'+(b?b[1]:'81')},mtL=()=>typeof MB!=='undefined'&&MB?'puhelin':'kone';
const mtId=t=>String(t==null?'':t).replace(/[^\w-]/g,'').slice(0,24)||'x';
// eteneminen: viikot, opastus, saavutukset, matkat, loppu
on('ready',()=>{mtLaske('avaus/'+(S&&(S.week>1||S.tracks&&S.tracks.length)?'jatko/'+mtVk():'uusi'),true);mtLaske('kieli/'+(EN?'en':'fi'),true)});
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
let mtT0=0,mtS=0,mtRn=0,mtRs=0,mtRv=0,mtLop=0;
on('frame',()=>{if(!MT_KOODI)return;const n=typeof performance!=='undefined'?performance.now():0,d=(n-mtT0)/1000;mtT0=n;if(!(d>0&&d<1))return;
 const v=mtS;mtS+=d;for(const m of MT_MIN)if(v<m*60&&mtS>=m*60)mtLaske('aika/'+m+'min',true);
 if(mtRv||mtS<30||meView)return;mtRn++;mtRs+=d;if(mtRs<60)return;mtRv=1;const f=mtRn/mtRs;mtLaske('nopeus/'+mtL()+'/'+(f<20?'alle-20':f<30?'20-29':f<45?'30-44':'45+'),true)});
// mihin peli jäi: näkymä ja uran vaihe, kun sivu suljetaan
function mtPois(){if(!mtLop&&mtS>=5){mtLop=1;mtLaske('lopetus/'+mtL()+'/'+(meView?'valikko-'+mtId(meView):mtId(screen))+'/'+mtVk(),true)}mtLoput()}
// virheet: laji ja koodirivi. Viestiä ei lähetetä, koska siinä voi olla pelaajan tekstiä.
const mtVn=new Set();
function mtVirhe(e,f,r){try{if(!e&&!f)return;const m=/([\w.-]+\.m?js)(?:\?[^:\s)]*)?:(\d+)/.exec(String(e&&e.stack||'')),k='virhe/'+PF_VER+'/'+mtId(e&&e.name||'Error')+'/'+(m?m[1]+':'+m[2]:f?String(f).split('?')[0].split('/').pop().replace(/[^\w.-]/g,'').slice(0,30)+':'+(+r||0):'x');
 if(mtVn.has(k)||mtVn.size>4)return;mtVn.add(k);mtLaske(k,true)}catch(x){}}
try{if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('error',e=>{if(e&&(e.error||e.filename))mtVirhe(e.error,e.filename,e.lineno)});
 window.addEventListener('unhandledrejection',e=>{if(e&&e.reason instanceof Error)mtVirhe(e.reason)});
 window.addEventListener('pagehide',mtPois)}
 const ce=console.error;console.error=function(...a){const e=a.find(x=>x instanceof Error);if(e)mtVirhe(e);return ce.apply(console,a)}}catch(e){}
