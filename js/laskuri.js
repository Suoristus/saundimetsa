// ================= KIERROS 97: kävijälaskuri =================
// Nimetön laskuri (GoatCounter): sivun avaus ja neljä tapahtumaa. Ei evästeitä, ei tunnistetta, ei tallennuksen sisältöä, nimiä eikä osoitteen parametreja.
// Toimii vain virallisessa osoitteessa. Oma laite pois laskuista: avaa peli kerran osoitteella ?laskuri=0 (takaisin ?laskuri=1).
const MT_KOODI='saundimetsa'; // GoatCounter-tilin nimi; tyhjä = laskuri pois
const MT_EI='sm_laskuri_ei';
const mtPar=k=>{try{const m=new RegExp('[?&]'+k+'=([^&#]*)').exec(String(location.search||''));return m?m[1]:null}catch(e){return null}};
function mtOk(){try{if(!MT_KOODI)return false;
 if(location.hostname!=='suoristus.github.io'||!/^\/saundimetsa\//.test(location.pathname))return false;
 if(navigator.webdriver||navigator.doNotTrack==='1'||/** @type {any} */(navigator).globalPrivacyControl)return false;
 return localStorage.getItem(MT_EI)!=='1'}catch(e){return false}}
// p = polku tai tapahtuman nimi. Linkkiin voi lisätä ?ref=ig, niin lähde näkyy tilastossa omana rivinään.
function mtUrl(p,ev){const q=['p='+encodeURIComponent(p),'t='+encodeURIComponent('Saundimetsä '/*nimi*/+PF_VER)];
 if(ev)q.push('e=true');else{let r=mtPar('ref')||'';if(!/^[a-z0-9_-]{1,24}$/i.test(r)){r='';try{if(document.referrer)r=new URL(document.referrer).origin}catch(e){}if(r===location.origin)r=''}if(r)q.push('r='+encodeURIComponent(r))}
 q.push('s='+[mtW('width'),mtW('height'),+window.devicePixelRatio||1].join(','),'rnd='+Math.random().toString(36).slice(2,8));
 return'https://'+MT_KOODI+'.goatcounter.com/count?'+q.join('&')}
function mtW(k){return Math.round(+((/** @type {any} */(window)).screen||{})[k]||0)}
function mtLaske(p,ev){if(!mtOk())return false;try{const i=new Image();i.src=mtUrl(p,ev);return true}catch(e){return false}}
// Kerran uraa kohti: S.mt muistaa lähetetyt. Ennen laskuria aloitetut urat eivät lähetä "ensimmäinen"-tapahtumia.
function mtKerran(k){if(!S||!S.mt||S.mt.v||S.mt[k])return;S.mt[k]=1;mtLaske(k,true)}
on('load',s=>{if(s&&(!s.mt||typeof s.mt!=='object'))s.mt=s.week>1||(s.tracks&&s.tracks.length)?{v:1}:{}});
on('newGame',()=>mtLaske('uusi-peli',true));
on('release',()=>mtKerran('eka-biisi'));
on('partyEnd',i=>{const g=i&&i.gig;if(!g||i.kind!=='set'||i.mode==='guest')return;mtKerran('eka-keikka');if(g.kp==='astra')mtKerran('astra-keikka')});
on('ready',()=>{const v=mtPar('laskuri');try{if(v==='0')localStorage.setItem(MT_EI,'1');else if(v==='1')localStorage.removeItem(MT_EI)}catch(e){}mtLaske('/')});
