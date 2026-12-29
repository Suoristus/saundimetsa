// ================= jako.js: biisin jakaminen koodina (SM1-…) ja WAV-vienti. Latautuu studio.js:n jälkeen; ei muokkaa studio.js:ää =================
// Biisikoodi: SM1- + base64url. Sisältö (kaikki, mitä biisi tarvitsee soidakseen samanlaisena): tempo, outous, swing, sävellaji, asteikko, härörytmi, masterointi, tunnelma,
//   pyyhkäisyt, liidin/basson/hapon soundit, nuotit (rivit bittikartoiksi, hienojako 3 bittiä/askel), sovitus (osa+tahti) ja JSON-lisäosa (nimi, tarina, sämple, suodinkäyrät, basson kaiku, Emäs Akasha).
//   Ei mukana: omistus (ded), mykistykset/soolot, kumoushistoria, pois päältä olevien kaikujen asetukset. Lopussa 16-bittinen tarkistussumma.
//   Julkaistuja biisejä (S.tracks) ei voi jakaa: ne on litistetty sovitukseksi, josta tahtikirjasto A–D ei palaudu. Jaa biisi luonnoksena ennen julkaisua.
// Koodi on epäluotettavaa syötettä: pituusrajat, versiotarkistus, jokainen arvo rajataan tunnettuihin taulukoihin ja väleihin, nimet puhdistetaan ja esc():llä näytettäessä.
// Pelisääntö: tuotu biisi on kaverin tekemä -> ST.imp = {c: alkuperäinen koodi}; julkaisu (release) estetään, kunnes nuotteja on muutettu vähintään max(8, 30 % alkuperäisistä).
// Soundit ja rivit: koodin sisältö soi sellaisenaan kuunneltaessa (myös sinulle vielä lukitut tavalliset rivit ja soundit). Vain kollabon/erikoisavausten härö (Pätkä-rivi, kaverien ja Muukin soundit, härörytmi)
//   siivotaan stColSan:lla (myös muut erikoisaaltomuotoiset x-soundit, joiden avaus puuttuu: korvataan oletussoundilla), kuten luonnoksen palautuksessakin, jotta tuonti ja sivun uudelleenlataus antavat saman biisin.
//   Tuonnin jälkeen studion Tee uudelleen (redo) palauttaa nuotit ja asetukset mutta ei nimeä, tunnelmaa eikä tarinaa (studion redo-pino ei kanna niitä).
const JK_PRE='SM1-',JK_MAXC=6000,JK_MAXIN=20000,JK_MAXB=4500,JK_MAXX=3000,JK_MAXSEC=180;
const JK_B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
// jäädytetyt taulukot: koodin muoto ei saa muuttua, vaikka pelin rivit tai soundit lisääntyisivät (uudet lisätään aina loppuun)
const JK_ROWS=['l7','l6','l5','l4','l3','l2','l1','l0','lsu','asl','a4','a3','a2','a1','a0','pd2','pd1','pd0','bsl','b3','b2','b1','b0','bl1','bl2','rise','vox','laugh','mosq','bird','zap','glit','cuk','smp','cow','shk','wood','tomh','toml','ohat','hat','clap','snare','kick','acc'];
const JK_DRR=['kick','snare','clap','hat','ohat'],JK_G=['lead','bass','acid'],JK_WV=['sawtooth','square','triangle','sine'];
const JK_SC=['frd','pen','hm','fry','mol','dor','hum','arab','hung','koko','blues'],JK_SECT=['drop','intro','break','build','mini','outro'],JK_SWP=['off','up','dn','arc','wob'],JK_MST=['bal','loud','dyn'];
const JK_MOOD=['Aamusumu','Yömetsä'/*nimi*/,'Saunailta','Suonsilmä'/*nimi*/,'Avaruusmökki'/*nimi*/,'Juhannusyö'/*nimi*/,'Navettarave'];
const JK_X=['','muuk','sirk','kuol','jaw','kant','twist','mohi','liek','poro','betk','olio','muukb','didg','kangas','dyyn','modem'];
const JK_FIELDS=['p','arr','snd','swp','sv','pmp','bpm','w','sw','key','sc','mood','odd','name','mst','smp','story'];
let jkBusy=false,jkBusyTxt='';
try{if(typeof ST_DKEYS!=='undefined'&&ST_DKEYS.indexOf('imp')<0)ST_DKEYS.push('imp')}catch(e){} // tuontimerkintä säilyy luonnoksessa (sivun uudelleenlataus ei vapauta julkaisua)

// ---------- apurit ----------
function jkErr(c,x){const e=new Error('jk:'+c);e.jk=c;e.x=x;return e}
const jkInt=(v,lo,hi,d)=>{v=+v;return isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d};
const jkF01=v=>{v=+v;return isFinite(v)?Math.max(0,Math.min(1,v)):.5};
const jkOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function jkClean(s,max){s=String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩<>"&`\\]/g,'').replace(/[\ud800-\udfff]/g,'').replace(/\s+/g,' ').trim();return s.slice(0,max)}
function jkB64e(u){let s='';for(let i=0;i<u.length;i+=3){const n=(u[i]<<16)|((u[i+1]|0)<<8)|(u[i+2]|0);
 s+=JK_B64[(n>>18)&63]+JK_B64[(n>>12)&63]+(i+1<u.length?JK_B64[(n>>6)&63]:'')+(i+2<u.length?JK_B64[n&63]:'')}return s}
function jkB64d(s){if(!/^[A-Za-z0-9_-]*$/.test(s)||s.length%4===1)throw jkErr('bad');
 const o=new Uint8Array(Math.floor(s.length*3/4));let k=0,acc=0,bits=0;
 for(let i=0;i<s.length;i++){acc=(acc<<6)|JK_B64.indexOf(s[i]);bits+=6;if(bits>=8){bits-=8;o[k++]=(acc>>bits)&255;acc&=(1<<bits)-1}}
 return o.subarray(0,k)}
function jkU8e(s){let e;try{e=unescape(encodeURIComponent(s))}catch(x){e=unescape(encodeURIComponent(String(s).replace(/[\ud800-\udfff]/g,'')))}
 const o=new Uint8Array(e.length);for(let i=0;i<e.length;i++)o[i]=e.charCodeAt(i)&255;return o}
function jkU8d(u){let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);try{return decodeURIComponent(escape(s))}catch(x){throw jkErr('bad')}}
function jkSum(u,n){let a=0,b=0;for(let i=0;i<n;i++){a=(a+u[i])%255;b=(b+a)%255}return[a,b]}
function jkCopy(src){const o={};JK_FIELDS.forEach(k=>{if(src&&src[k]!==undefined&&src[k]!==null)o[k]=JSON.parse(JSON.stringify(src[k]))});stNorm(o);return o}

// ---------- koodaus ----------
// K82: Stadin laitteiden lisät ovat laajennusolion uusissa avaimissa, joten SM1-koodin muoto ei muutu ja vanhat koodit pysyvät samoina.
// x.p2 = tahdit E–H (rivimaski 6 t + 8 t / rivi + hienojakomaski 1 t + 24 t / rivi, base64) · x.a = koko sovitus "tahti,osa" -numeropareina, jos yli 8 paikkaa tai E–H käytössä
// x.w = E–H:n yhteiset pyyhkäisyt · x.sv = äänikohtaiset pyyhkäisyt (numerojono / ääni) · x.pu = Pumppu 1–3. Vanha peli ohittaa nämä ja soittaa 8 ensimmäistä paikkaa.
const JK_MAXA=24,jkSw=a=>a.map(v=>Math.max(0,JK_SWP.indexOf(v))).join(''),jkSwD=(s,n)=>Array.from({length:n},(_,i)=>{const k=typeof s==='string'?JK_SWP[+s[i]]:'';return k&&ST_SWP[k]?k:'off'});
function jkP2e(p){const o=[],mk=[0,0,0,0,0,0],R=JK_ROWS.filter((id,i)=>{const a=p[id],h=Array.isArray(a)&&a.slice(64,128).some(v=>v);if(h)mk[i>>3]|=1<<(i&7);return h});
 const sh=p.sh||{},D=JK_DRR.filter(r=>Array.isArray(sh[r])&&sh[r].slice(64,128).some(v=>v&7));if(!R.length&&!D.length)return'';
 o.push(...mk);R.forEach(id=>{const b=Array(8).fill(0);for(let i=0;i<64;i++)if(p[id][64+i])b[i>>3]|=1<<(i&7);o.push(...b)});
 o.push(D.reduce((m,r)=>m|1<<JK_DRR.indexOf(r),0));D.forEach(r=>{const b=Array(24).fill(0);for(let i=0;i<64;i++)for(let k=0;k<3;k++)if((sh[r][64+i]&7)>>k&1){const q=i*3+k;b[q>>3]|=1<<(q&7)}o.push(...b)});
 return jkB64e(Uint8Array.from(o))}
function jkP2d(s,p){const u=jkB64d(s);let i=6;const b=()=>{if(i>=u.length)throw jkErr('bad');return u[i++]};if(u.length<7)throw jkErr('bad');
 ROWS.forEach(r=>{while(p[r.id].length<128)p[r.id].push(0)});JK_DRR.forEach(r=>{while(p.sh[r].length<128)p.sh[r].push(0)});
 JK_ROWS.forEach((id,k)=>{if((u[k>>3]>>(k&7))&1){const a=[];for(let q=0;q<8;q++)a.push(b());if(p[id])for(let t=0;t<64;t++)p[id][64+t]=(a[t>>3]>>(t&7))&1}});
 const m=b();JK_DRR.forEach((r,k)=>{if((m>>k)&1){const a=[];for(let q=0;q<24;q++)a.push(b());for(let t=0;t<64;t++){let v=0;for(let c=0;c<3;c++){const q=t*3+c;if((a[q>>3]>>(q&7))&1)v|=1<<c}p.sh[r][64+t]=v}}})}
function jkEncode(src){
 const st=jkCopy(src),o=[],put=v=>o.push(v&255);
 put(jkInt(st.bpm,100,200,148)-100);put(jkInt(st.w,0,100,55));put(jkInt(st.sw,0,60,0));put(jkInt(st.key,0,11,0)|(st.odd?16:0));
 put(Math.max(0,JK_SC.indexOf(st.sc)));put(Math.max(0,JK_MST.indexOf(st.mst)));put(JK_MOOD.indexOf(st.mood)+1);
 const SW=st.sv?st.sv.lead:st.swp;{let a=0;for(let b=0;b<4;b++)a|=Math.max(0,JK_SWP.indexOf(SW[b]))<<(3*b);put(a);put(a>>8)}
 JK_G.forEach(g=>{const s=st.snd[g]||{};put(Math.max(0,JK_WV.indexOf(s.wv))|(Math.max(0,JK_X.indexOf(s.x||''))<<2));
  ['cut','res','dec','dly'].forEach(f=>put(Math.round(jkF01(s[f])*100)));put(jkInt((s.pre|0)+1,0,255,0))});
 const has=a=>Array.isArray(a)&&a.slice(0,64).some(v=>v),rows=JK_ROWS.filter(id=>has(st.p[id])),mk=[0,0,0,0,0,0];
 JK_ROWS.forEach((id,i)=>{if(rows.indexOf(id)>=0)mk[i>>3]|=1<<(i&7)});mk.forEach(put);
 rows.forEach(id=>{const a=st.p[id],b=Array(8).fill(0);for(let i=0;i<64;i++)if(a[i])b[i>>3]|=1<<(i&7);b.forEach(put)});
 {const sh=st.p.sh||{},pr=JK_DRR.filter(r=>Array.isArray(sh[r])&&sh[r].slice(0,64).some(v=>v&7));let m=0;JK_DRR.forEach((r,i)=>{if(pr.indexOf(r)>=0)m|=1<<i});put(m);
  pr.forEach(r=>{const b=Array(24).fill(0);for(let i=0;i<64;i++){const v=sh[r][i]&7;for(let k=0;k<3;k++)if(v>>k&1){const q=i*3+k;b[q>>3]|=1<<(q&7)}}b.forEach(put)})}
 const arr=st.arr.slice(0,8);put(arr.length);arr.forEach(a=>put((a.b&3)|(Math.max(0,JK_SECT.indexOf(a.t))<<2)));
 const x={},nm=jkClean(st.name,50),story=jkClean(st.story,140);if(nm)x.n=nm;if(story)x.s=story;
 if(typeof st.smp==='string'&&st.smp&&jkOwn(ST_SMP,st.smp))x.m=st.smp;
 const fc=st.p.fc;if(fc&&['b','d'].some(w=>Array.isArray(fc[w])&&fc[w].some(a=>a))){const ks=['b','d'].some(w=>Array.isArray(fc[w])&&fc[w].slice(4).some(a=>a))?[0,1,2,3,4,5,6,7]:[0,1,2,3];x.fc={b:ks.map(i=>fc.b&&stFcOk(fc.b[i])?fc.b[i]:null),d:ks.map(i=>fc.d&&stFcOk(fc.d[i])?fc.d[i]:null)}}
 if(st.p.bd&&st.p.bd.on)x.bd=stBdNorm(st.p.bd);
 if(st.p.ak&&+st.p.ak.on>0){const a=stAkNorm(st.p.ak);delete a.sl;x.ak=a}
 {const p2=st.p.kick.length>64?jkP2e(st.p):'',A=st.arr.slice(0,JK_MAXA);if(p2)x.p2=p2;if(A.length>8||A.some(a=>a.b>3))x.a=A.map(a=>''+a.b+Math.max(0,JK_SECT.indexOf(a.t))).join('');
  if(A.some(a=>Array.isArray(a.x)))x.k=A.map(a=>{const o=stOff(a);return ST_KAN.reduce((m,c,i)=>m|(o[c]?1<<i:0),0).toString(16).padStart(2,'0')}).join(''); // K106: osien suljetut kanavat
  if((p2||x.a)&&SW.slice(4).some(v=>v!=='off'))x.w=jkSw(SW.slice(4));if(st.sv&&ST_SVG.some(g=>st.sv[g].some(v=>v!=='off')))x.sv=ST_SVG.map(g=>jkSw(st.sv[g]));if(st.pmp>0)x.pu=st.pmp}
 const xb=jkU8e(JSON.stringify(x));if(xb.length>JK_MAXX)throw jkErr('len');put(xb.length);put(xb.length>>8);xb.forEach(put);
 const s=jkSum(o,o.length);put(s[0]);put(s[1]);
 const code=JK_PRE+jkB64e(Uint8Array.from(o));if(code.length>JK_MAXC)throw jkErr('len');return code}

// ---------- purku (epäluotettava syöte): palauttaa täyden studio-olion (newStudio-pohjalta) tai heittää jkErr-virheen ----------
function jkToken(raw){ // ensimmäinen koodin näköinen pätkä; välilyönnit/rivinvaihdot sen sisällä sallitaan varayrityksenä
 const re=/SM(\d{1,3})-([A-Za-z0-9_-]*)/,m=re.exec(raw);if(!m)return[];
 const c=[{v:m[1],t:m[2]}],m2=re.exec(raw.replace(/\s+/g,''));if(m2&&m2[2]!==m[2])c.push({v:m2[1],t:m2[2]});return c}
function jkDecode(raw){
 if(typeof raw!=='string'||!raw.trim())throw jkErr('empty');
 if(raw.length>JK_MAXIN)throw jkErr('len');
 const cs=jkToken(raw);if(!cs.length)throw jkErr('prefix');
 let last=null;
 for(const c of cs){try{if(c.v!=='1')throw jkErr('ver',c.v);if(c.t.length>JK_MAXC)throw jkErr('len');const sn=jkParse(jkB64d(c.t));sn.jkc=JK_PRE+c.t;return sn}
  catch(e){last=e;if(!e||!e.jk||(e.jk!=='sum'&&e.jk!=='trunc'&&e.jk!=='bad'))break}}
 throw last&&last.jk?last:jkErr('bad')}
function jkParse(u){
 if(u.length>JK_MAXB)throw jkErr('len');if(u.length<30)throw jkErr('trunc');
 const n=u.length-2,sm=jkSum(u,n);if(sm[0]!==u[n]||sm[1]!==u[n+1])throw jkErr('sum');
 let i=0;const b=()=>{if(i>=n)throw jkErr('trunc');return u[i++]};
 const sn=newStudio();
 sn.bpm=jkInt(100+b(),100,200,148);sn.w=jkInt(b(),0,100,55);sn.sw=jkInt(b(),0,60,0);{const k=b();sn.key=(k&15)%12;sn.odd=k&16?1:0}
 {const k=JK_SC[b()];sn.sc=k&&ST_SC[k]?k:'frd'}{const k=JK_MST[b()];sn.mst=k&&ST_MST[k]?k:'bal'}{const k=b();sn.mood=k>0&&JK_MOOD[k-1]?JK_MOOD[k-1]:''}
 {const v=b()|(b()<<8);sn.swp=[0,1,2,3].map(k=>{const a=JK_SWP[(v>>(3*k))&7];return a&&ST_SWP[a]?a:'off'})}
 JK_G.forEach(g=>{const f=b(),s=stSndCopy(g,0),x=JK_X[f>>2];s.wv=JK_WV[f&3];if(x)s.x=x;else delete s.x;
  ['cut','res','dec','dly'].forEach(q=>{s[q]=jkInt(b(),0,100,50)/100});s.pre=jkInt(b()-1,-1,ST_SND[g].length-1,-1);sn.snd[g]=s});
 const p={},mk=[];ROWS.forEach(r=>p[r.id]=Array(64).fill(0));for(let k=0;k<6;k++)mk.push(b());
 JK_ROWS.forEach((id,k)=>{if((mk[k>>3]>>(k&7))&1){const a=[];for(let q=0;q<8;q++)a.push(b());if(p[id])for(let s=0;s<64;s++)p[id][s]=(a[s>>3]>>(s&7))&1}});
 p.sh={};JK_DRR.forEach(r=>p.sh[r]=Array(64).fill(0));
 {const m=b();JK_DRR.forEach((r,k)=>{if((m>>k)&1){const a=[];for(let q=0;q<24;q++)a.push(b());
  for(let s=0;s<64;s++){let v=0;for(let t=0;t<3;t++){const q=s*3+t;if((a[q>>3]>>(q&7))&1)v|=1<<t}p.sh[r][s]=v}}})}
 const an=b();if(an<1||an>8)throw jkErr('bad');const arr=[];
 for(let k=0;k<an;k++){const v=b(),t=JK_SECT[(v>>2)&7];arr.push({b:v&3,t:t&&ST_SECT[t]?t:'drop'})}
 const xl=b()|(b()<<8);if(xl>JK_MAXX||i+xl!==n)throw jkErr('bad');
 let x={};if(xl>0){try{x=JSON.parse(jkU8d(u.subarray(i,i+xl)))}catch(e){throw jkErr('bad')}}
 if(!x||typeof x!=='object'||Array.isArray(x))x={};
 sn.name=(typeof x.n==='string'?jkClean(x.n,50):'')||LL('Kaverin biisi','A friend\'s track');sn.story=typeof x.s==='string'?jkClean(x.s,140):'';
 sn.smp=typeof x.m==='string'&&jkOwn(ST_SMP,x.m)?x.m:'';
 if(x.fc&&typeof x.fc==='object'){const f={b:[],d:[]};['b','d'].forEach(w=>{const a=Array.isArray(x.fc[w])?x.fc[w]:[];for(let k=0;k<(a.length>4?8:4);k++)f[w].push(Array.isArray(a[k])?stFcArr(a[k]):null)});p.fc=f}
 if(x.bd&&typeof x.bd==='object'&&!Array.isArray(x.bd))p.bd=stBdNorm(x.bd);
 if(x.ak&&typeof x.ak==='object'&&!Array.isArray(x.ak)){const a=stAkNorm(x.ak);delete a.sl;p.ak=a}
 if(typeof x.p2==='string'&&x.p2&&x.p2.length<=700)jkP2d(x.p2,p);
 const A=typeof x.a==='string'&&/^([0-7][0-9])+$/.test(x.a)?x.a.match(/../g).slice(0,JK_MAXA).map(q=>({b:+q[0],t:JK_SECT[+q[1]]||'drop'})):null;
 if(A&&A.some(a=>a.b>3))ROWS.forEach(r=>{while(p[r.id].length<128)p[r.id].push(0)});
 if(p.kick.length>64)sn.swp=sn.swp.concat(jkSwD(x.w,4));sn.sv=Array.isArray(x.sv)?Object.fromEntries(ST_SVG.map((g,i)=>[g,jkSwD(x.sv[i],8)])):null;sn.pmp=jkInt(x.pu,0,3,0);
 sn.p=p;sn.arr=A||arr;if(typeof x.k==='string'&&/^([0-9a-f]{2})+$/.test(x.k)&&x.k.length===sn.arr.length*2)sn.arr.forEach((a,i)=>{const m=parseInt(x.k.substr(i*2,2),16),X=ST_KAN.filter((c,k)=>m>>k&1);if(X.join()!==ST_KAN.filter(c=>ST_SECT[a.t].off[c]).join())a.x=X});sn.arrO=1;stNorm(sn);
 if(!jkNotes(sn.p).size)throw jkErr('nonotes');
 return sn}

// ---------- tuonnin pelisääntö: muokkausmäärä ----------
function jkNotes(p){const o=new Set();if(!p)return o;
 ROWS.forEach(r=>{if(r.type==='slide'||r.type==='acc'||r.id==='glit')return;const a=p[r.id];if(Array.isArray(a))for(let i=0;i<a.length;i++)if(a[i])o.add(r.id+':'+i)});
 ST_DRR.forEach(r=>{const a=p.sh&&p.sh[r];if(Array.isArray(a))for(let i=0;i<a.length;i++)if(a[i]&7)o.add('s'+r+':'+i+':'+(a[i]&7))});return o}
// null = ei tuotu biisi; muuten {ok,done,need,total}: ok = saa julkaista (nuotteja muutettu tarpeeksi)
function jkEditInfo(st){st=st||ST;const im=st&&st.imp;if(!im||typeof im.c!=='string')return null;
 let o;try{o=jkNotes(jkDecode(im.c).p)}catch(e){return null} // rikkinäinen merkintä ei lukitse biisiä ikuisesti
 const c=jkNotes(st.p);let d=0;o.forEach(k=>{if(!c.has(k))d++});c.forEach(k=>{if(!o.has(k))d++});
 const need=Math.max(8,Math.ceil(o.size*.3));return{ok:d>=need,done:Math.min(d,need),need,total:o.size}}
{const f=release;window.release=function(){try{const e=jkEditInfo();if(e&&!e.ok){jkBlockDlg(e);return false}}catch(x){}return f.apply(this,arguments)}}
function jkBlockDlg(e){try{stSfx('bad')}catch(x){}
 openDlg({title:LL('Tämä on kaverin biisi','This is a friend\'s track'),text:LL('Tuotua biisiä ei voi julkaista omanasi sellaisenaan. Muokkaa siitä oma versiosi: muuta vähintään '+e.need+' nuottia (nyt '+e.done+'). Soittaminen, kuunteleminen ja muokkaaminen onnistuvat koko ajan. Viikkoa ei kulunut.','A track you imported cannot be released as your own as it is. Make your own version: change at least '+e.need+' notes (now '+e.done+'). Listening, playing and editing work all the time. No week passed.'),opts:[{t:LL('Selvä','Got it')}]})}
function jkLocked(st){const o={rows:0,bars:0,snd:0};try{
 ROWS.forEach(r=>{if(r.type==='slide'||r.id==='acc')return;const a=st.p[r.id];if(Array.isArray(a)&&a.some(v=>v)&&(!stU(r.req)||!stSecOk(r.sec)))o.rows++});
 [1,2,3,4,5,6,7].forEach(b=>{if(b<stNB(st)&&!stU(ST_PATREQ[b])&&!barEmpty(st.p,b*16))o.bars++});
 JK_G.forEach(g=>{const s=st.snd[g],y=s&&s.pre>=0&&ST_SND[g][s.pre];if(y&&y.req&&!stU(y.req))o.snd++})}catch(e){}return o}

// ---------- jakaminen: koodi dialogissa ----------
const jkTaCss='width:100%;min-height:96px;font:13px/1.35 ui-monospace,Consolas,monospace;background:#120d24;color:#e9e4ff;border:1px solid #3a2d66;border-radius:8px;padding:8px;box-sizing:border-box;word-break:break-all;resize:vertical';
function jkShare(){
 try{stNorm(ST)}catch(e){}
 if(stNoteCount(ST)<1){jkNote(LL('Biisi on vielä tyhjä: ei mitään jaettavaa.','The track is still empty: nothing to share.'));return}
 let code;try{code=jkEncode(ST)}catch(e){jkNote(LL('Biisistä ei saatu tehtyä koodia (liian suuri).','Could not make a code of this track (too big).'));return}
 jkShowCode(code,ST.name,'',false)}
function jkShowCode(code,name,msg,sel){
 openDlg({title:LL('🔗 Biisikoodi: ','🔗 Song code: ')+esc(jkClean(name,50)||LL('nimetön','unnamed')),
  text:(msg?'<b>'+esc(msg)+'</b><br>':'')+LL('Lähetä tämä koodi kaverille. Hän liittää sen Tuo biisikoodi -napilla ja saa biisisi studioonsa muokattavaksi.<br>','Send this code to a friend. They paste it with the Import song code button and get your track in their studio to edit.<br>')+
   '<textarea id="jkta" readonly rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" style="'+jkTaCss+'" onfocus="this.select()">'+esc(code)+'</textarea><br><small>'+code.length+LL(' merkkiä. Vinkki: jaa biisi ennen julkaisua, julkaistua ei voi enää koodata.',' characters. Tip: share the track before releasing it, a released one can no longer be coded.')+'</small>',
  opts:[{t:LL('📋 Kopioi','📋 Copy'),fn:()=>jkClip(code,name)},{t:LL('Sulje','Close')}]});
 if(sel)setTimeout(()=>{try{const t=$('jkta');if(t&&t.focus){t.focus();t.select()}}catch(e){}},40)}
function jkClip(code,name){ // klikkauskäsittelijän sisällä; kehys (artifakti) voi estää leikepöydän -> teksti valitaan varalle
 const fail=()=>jkShowCode(code,name,LL('Automaattinen kopiointi ei onnistunut. Koodi on valittuna: paina Ctrl+C (puhelimella pitkä painallus ja Kopioi).','Automatic copy did not work. The code is selected: press Ctrl+C (on a phone, long-press and Copy).'),true);
 try{if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){navigator.clipboard.writeText(code).then(()=>jkShowCode(code,name,LL('Kopioitu leikepöydälle ✓','Copied to the clipboard ✓'),false),fail);return}}catch(e){}
 fail()}

// ---------- tuonti ----------
const jkErrT=e=>{const c=e&&e.jk;
 if(c==='empty')return LL('Liitä ensin biisikoodi tekstikenttään.','Paste a song code into the text box first.');
 if(c==='len')return LL('Koodi on liian pitkä. Liitä vain biisikoodi (SM1-…).','The code is too long. Paste only the song code (SM1-…).');
 if(c==='prefix')return LL('Tämä ei näytä Saundimetsä-biisikoodilta: koodi alkaa merkeillä SM1-.','This does not look like a Saundimetsä song code: a code starts with SM1-.');
 if(c==='ver')return LL('Koodi on toisesta versiosta (SM'+esc(e.x)+'). Päivitä peli tai pyydä kaveria jakamaan biisi uudelleen.','The code is from another version (SM'+esc(e.x)+'). Update the game or ask your friend to share the track again.');
 if(c==='nonotes')return LL('Koodissa ei ole yhtään nuottia.','The code has no notes.');
 return LL('Koodi on vioittunut tai katkennut. Kopioituiko se kokonaan, ilman ylimääräisiä merkkejä?','The code is damaged or cut short. Did it copy completely, without extra characters?')};
function jkImportDlg(prefill,err){
 openDlg({title:LL('📥 Tuo biisikoodi','📥 Import song code'),
  text:(err?'<b style="color:#ff5f7a">'+err+'</b><br>':'')+LL('Liitä kaverin lähettämä koodi. Biisi korvaa nykyisen studiossa (Kumoa palauttaa edellisen). Se on kaverin tekemä: voit muokata sitä, mutta et julkaista omanasi ennen kuin olet muuttanut siitä tarpeeksi.<br>','Paste the code your friend sent. The track replaces the current one in the studio (Undo restores the previous one). It is your friend\'s work: you can edit it, but you cannot release it as your own until you have changed enough of it.<br>')+
   '<textarea id="jkin" rows="4" maxlength="'+JK_MAXIN+'" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="SM1-…" style="'+jkTaCss+'">'+esc(prefill||'')+'</textarea>',
  opts:[{t:LL('📥 Tuo biisi','📥 Import track'),fn:()=>{const el=$('jkin'),v=el&&typeof el.value==='string'?el.value:String(prefill||'');
    const r=jkImportDo(v);if(!r.ok)jkImportDlg(v,r.msg);else jkImportOk(r)}},{t:LL('Peruuta','Cancel')}]});
 if(!err)setTimeout(()=>{try{const t=$('jkin');if(t&&t.focus)t.focus()}catch(e){}},60)}
// jkImportDo: ei heitä koskaan; palauttaa {ok:1,name,notes,need,lock} tai {ok:0,msg}
function jkImportDo(text){
 let sn;try{sn=jkDecode(text)}catch(e){return{ok:0,msg:jkErrT(e)}}
 try{const rep=jkApply(sn),e=jkEditInfo();return{ok:1,name:ST.name,notes:jkNotes(ST.p).size,need:e?e.need:0,lock:jkLocked(ST),rep}}catch(e){return{ok:0,msg:jkErrT(null)}}}
function jkApply(sn){
 stNorm(ST);
 const snap=JSON.parse(stSnapJ());snap.name=ST.name;snap.mood=ST.mood||'';snap.story=ST.story||''; // Kumoa palauttaa myös nimen, tunnelman ja tarinan
 ST.undo=Array.isArray(ST.undo)?ST.undo:[];ST.undo.push(JSON.stringify(snap));if(ST.undo.length>40)ST.undo.shift();ST.redo=[];
 try{stop()}catch(e){}
 JK_FIELDS.forEach(k=>{ST[k]=JSON.parse(JSON.stringify(sn[k]))});
 ST.bar=0;ST.mute={};ST.solo={};ST.ded='';ST.imp={c:sn.jkc};stSnapTag='';
 let rep=0;
 if(!stCollab){const x0=JK_G.map(g=>ST.snd[g]&&ST.snd[g].x||''),g0=ST.p.glit&&ST.p.glit.some(v=>v)?1:0,o0=ST.odd?1:0;
  stColSan(ST);rep=JK_G.filter((g,k)=>(ST.snd[g]&&ST.snd[g].x||'')!==x0[k]).length+g0+o0}
 stNorm(ST);try{stDraftSoon()}catch(e){}
 if(screen==='studio')renderStudio();return rep}
function jkImportOk(r){
 const l=r.lock,nl=l.rows+l.bars+l.snd;
 openDlg({title:LL('📥 Biisi tuotu: ','📥 Track imported: ')+esc(r.name),
  text:LL('Kumoa (↶) palauttaa edellisen biisisi.<br><br>Biisi on kaverin tekemä, joten et voi julkaista sitä omanasi sellaisenaan. Julkaisu aukeaa, kun olet muuttanut siitä vähintään <b>'+r.need+'</b> nuottia.','Undo (↶) brings back your previous track.<br><br>The track is your friend\'s work, so you cannot release it as your own as it is. Releasing opens once you have changed at least <b>'+r.need+'</b> notes.')+
   (nl?LL('<br><br>🔒 Biisissä on '+nl+' sinulle vielä lukittua osaa (rivejä, tahteja tai soundeja). Ne soivat kuunneltaessa, mutta niitä ei voi muokata ennen kuin avaat ne pelissä.','<br><br>🔒 The track has '+nl+' parts still locked for you (rows, bars or sounds). They play when you listen, but you cannot edit them until you unlock them in the game.'):'')+
   (r.rep?LL('<br><br>🎛 '+r.rep+' erikoisominaisuutta (soundi, Pätkä-rivi tai härörytmi) korvattiin oletuksella, koska ne avautuvat vain pelin tapahtumista.','<br><br>🎛 '+r.rep+' special features (a sound, the Stutter row or the weird rhythm) were replaced with defaults, as they only unlock through events in the game.'):''),
  opts:[{t:LL('▶ Kuuntele','▶ Listen'),fn:()=>{try{play(ST)}catch(e){}}},{t:LL('Sulje','Close')}]})}

// ---------- WAV-vienti ----------
// K118: upotettu peli saa ladata tiedostoja. Vain lukittu kehys (sandbox ilman omaa osoitetta) estää sen.
const jkFramed=()=>{try{return window.origin==='null'}catch(e){return true}};
function jkWavWhy(){ // '' = voi viedä; muuten syy tekstinä
 if(jkFramed())return LL('💾 WAV-vienti toimii verkkoversiossa (ei tässä upotetussa ikkunassa).','💾 WAV export works in the web version (not in this embedded window).');
 if(typeof OfflineAudioContext==='undefined'&&typeof webkitOfflineAudioContext==='undefined')return LL('💾 Tämä selain ei tue WAV-vientiä.','💾 This browser does not support WAV export.');
 if(typeof Blob==='undefined')return LL('💾 Tämä selain ei tue tiedoston lataamista.','💾 This browser cannot download files.');return''}
// WAV: 16-bittinen PCM, stereo; huippu rajataan 0,98:aan ja loppuun tulee 50 ms häivytys (ei naksahdusta)
function jkWavEnc(L,R,sr){
 const n=Math.min(L.length,R.length),bytes=n*4,u=new Uint8Array(44+bytes),dv=new DataView(u.buffer),w4=(o,s)=>{for(let k=0;k<4;k++)dv.setUint8(o+k,s.charCodeAt(k))};
 sr=jkInt(sr,8000,192000,44100);
 w4(0,'RIFF');dv.setUint32(4,36+bytes,true);w4(8,'WAVE');w4(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w4(36,'data');dv.setUint32(40,bytes,true);
 let pk=0;for(let i=0;i<n;i++){const a=Math.abs(L[i]),b=Math.abs(R[i]);if(a>pk)pk=a;if(b>pk)pk=b}
 const g=pk>.98?.98/pk:1,fd=Math.min(n,Math.round(sr*.05));
 for(let i=0;i<n;i++){const f=i>=n-fd?(n-i)/fd:1;
  for(let c=0;c<2;c++){let v=(c?R[i]:L[i])*g*f;if(!isFinite(v))v=0;v=v<-1?-1:v>1?1:v;dv.setInt16(44+i*4+c*2,Math.round(v<0?v*32768:v*32767),true)}}
 return u}
const jkFile=name=>(jkClean(name,60).replace(/[\/:*?|]/g,'').replace(/[. ]+$/,'')||'saundimetsa-biisi')+'.wav';
// jkBuild: renderöi biisin OfflineAudioContextiin SAMOILLA äänifunktioilla kuin soitto (actx, sched, stFire …). Studion globaalit (ac, väylät) vaihdetaan hetkeksi offline-kontekstiin,
// koko sekvenssi ajastetaan synkronisesti (ei await-väliä, jossa muu koodi näkisi väärän kontekstin) ja kaikki palautetaan finallyssä. Palauttaa {pr (AudioBuffer-lupaus), sec, sr, steps, passes}.
function jkBuild(st,opt){
 opt=opt||{};
 const cl=jkCopy(st),tr={p:stFlat(cl),bpm:stBpm(cl),w:cl.w,key:cl.key,sc:cl.sc,sw:cl.sw,swp:stSwpFlat(cl),sv:stSvFlat(cl),pmp:cl.pmp|0,snd:cl.snd,odd:cl.odd,mst:cl.mst,smp:cl.smp,name:cl.name};
 const len=patLen(tr.p),d=60/stBpm(tr)/4,pass=len*d;let passes=pass>20?1:Math.max(2,Math.ceil(24/pass)); // K82: pitkä biisi (yli 8 tahtia) viedään kerran
  if(passes*pass>JK_MAXSEC)passes=Math.max(1,Math.floor(JK_MAXSEC/pass));
 const steps=len*passes,t0=.05,tail=3,sec=t0+steps*d+tail,sr=44100,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!OC)throw jkErr('audio');
 try{if(timer)stop()}catch(e){}
 const off=new OC(2,Math.ceil(sec*sr),sr);
 const SV={ac,master,nbuf,stDuck,stDly,stDlyIn,stRevIn,stDuckL,stDuckLv,stCh,stFcBus,stBdN,stBdKey,stFcLive,stComp,stAn,stAkN,stAkKey,stAkCur,stAkTaps,cur,stepIdx,nextT,stCurLen},hadA=jkOwn(window,'AudioContext'),A0=window.AudioContext;
 let pr,bad=0;
 try{
  try{off.resume=()=>Promise.resolve()}catch(e){} // actx() kutsuu resume() suspended-tilassa; offline-konteksti ei salli sitä ennen renderöintiä
  ac=null;stCh={};stFcBus=null;stBdN=null;stBdKey='';stAn=null;stAkTaps={};stAkCur=null;cur=tr;stCurLen=len;
  window.AudioContext=function(){return off};
  actx();
  window.AudioContext=A0;
  master.gain.value=.6*(typeof vol==='number'&&isFinite(vol)?vol:1)*(ST_MST[tr.mst]||ST_MST.bal).gain; // vienti ei noudata pelin mykistystä
  stDly.delayTime.value=Math.min(1.4,d*3);
  for(let s=0;s<steps;s++){try{const m=stMap(s%len);sched(m.i,t0+s*d,m.off,m)}catch(e){bad++}}
  pr=off.startRendering();
 }finally{
  if(hadA)window.AudioContext=A0;else try{delete window.AudioContext}catch(e){window.AudioContext=undefined}
  ac=SV.ac;master=SV.master;nbuf=SV.nbuf;stDuck=SV.stDuck;stDly=SV.stDly;stDlyIn=SV.stDlyIn;stRevIn=SV.stRevIn;stDuckL=SV.stDuckL;stDuckLv=SV.stDuckLv;stCh=SV.stCh;stFcBus=SV.stFcBus;stBdN=SV.stBdN;stBdKey=SV.stBdKey;stFcLive=SV.stFcLive;
  stComp=SV.stComp;stAn=SV.stAn;stAkN=SV.stAkN;stAkKey=SV.stAkKey;stAkCur=SV.stAkCur;stAkTaps=SV.stAkTaps;cur=SV.cur;stepIdx=SV.stepIdx;nextT=SV.nextT;stCurLen=SV.stCurLen}
 return{pr,sec,sr,steps,passes,bad,off}}
function jkNote(html){try{if(typeof meToast==='function'&&typeof meDom!=='undefined'&&meDom.toasts){meToast(html);return}}catch(e){}
 try{openDlg({title:LL('Studio','Studio'),text:html,opts:[{t:LL('Selvä','Got it')}]})}catch(e){}}
function jkDownload(bytes,file){const b=new Blob([bytes],{type:'audio/wav'}),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download=file;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{try{a.remove();URL.revokeObjectURL(u)}catch(e){}},4000)}
function jkBusyUi(){try{const b=$('jkwav');if(b){b.disabled=jkBusy;b.textContent=jkBusy?jkBusyTxt:LL('💾 Vie WAV-tiedostona','💾 Export as WAV file')}}catch(e){}}
async function jkWavGo(){
 if(jkBusy)return; // tuplaklikkaus
 const why=jkWavWhy();if(why){jkNote(esc(why));return}
 try{stNorm(ST)}catch(e){}
 if(stNoteCount(ST)<1){jkNote(LL('Biisi on vielä tyhjä: ei mitään vietävää.','The track is still empty: nothing to export.'));return}
 jkBusy=true;jkBusyTxt=LL('⏳ Valmistellaan…','⏳ Preparing…');jkBusyUi();let tm=0;
 try{
  await new Promise(r=>setTimeout(r,80)); // anna selaimen piirtää odotusteksti ennen raskasta ajastusta
  const name=ST.name,job=jkBuild(ST),t0=Date.now(),sec=Math.round(job.sec);
  if(!job.pr||typeof job.pr.then!=='function')throw jkErr('audio');
  tm=setInterval(()=>{jkBusyTxt=LL('⏳ Renderöidään ','⏳ Rendering ')+sec+LL(' s ääntä… ',' s of audio… ')+Math.round((Date.now()-t0)/1000)+' s';jkBusyUi()},500);
  jkBusyTxt=LL('⏳ Renderöidään ','⏳ Rendering ')+sec+LL(' s ääntä…',' s of audio…');jkBusyUi();
  const buf=await job.pr,L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L,bytes=jkWavEnc(L,R,buf.sampleRate||job.sr),file=jkFile(name);
  jkDownload(bytes,file);
  jkNote('<b>💾 '+LL('WAV valmis','WAV ready')+'</b><br>'+esc(file)+' · '+sec+' s · '+(bytes.length/1048576).toFixed(1)+' MB')
 }catch(e){jkNote(LL('WAV-vienti epäonnistui: ','WAV export failed: ')+esc(e&&e.message?e.message:String(e)))}
 finally{if(tm)clearInterval(tm);jkBusy=false;jkBusyUi()}}

// ---------- käyttöliittymä: rivi Tyylipohja-valinnan jälkeen (studion renderöinnin ympärille, kuten siwa.js) ----------
function jkRow(){
 const why=jkWavWhy(),e=jkEditInfo();
 let h='<div class="row jk-row" id="jkrow"><button class="jk-b" onclick="jkShare()" title="'+esc(LL('Muuttaa biisin lyhyeksi tekstikoodiksi, jonka voi lähettää kaverille','Turns the track into a short text code you can send to a friend'))+'">'+LL('🔗 Jaa biisikoodina','🔗 Share as song code')+'</button>'+
  '<button class="jk-b" onclick="jkImportDlg()">'+LL('📥 Tuo biisikoodi','📥 Import song code')+'</button>'+
  (why?'<small class="st-dim jk-hint">'+esc(why)+'</small>':'<button class="jk-b" id="jkwav" onclick="jkWavGo()"'+(jkBusy?' disabled':'')+'>'+(jkBusy?esc(jkBusyTxt):LL('💾 Vie WAV-tiedostona','💾 Export as WAV file'))+'</button>');
 if(e)h+='<div class="st-dim jk-imp" style="flex-basis:100%">'+(e.ok?LL('📥 Tuotu biisi: muokkasit sitä tarpeeksi, voit julkaista sen omanasi.','📥 Imported track: you changed enough of it, you can release it as your own.'):LL('📥 Tuotu biisi (kaverin): muokattu '+e.done+'/'+e.need+' nuottia ennen kuin sen voi julkaista omanasi.','📥 Imported track (a friend\'s): '+e.done+'/'+e.need+' notes changed before you can release it as your own.'))+'</div>';
 return h+'</div>'}
function jkInject(){const p=$('panel');if(!p||!p.querySelector)return;
 const old=p.querySelector('#jkrow');if(old&&old.remove)old.remove();
 const t=p.querySelector('.st-tpl'),row=t&&t.closest?t.closest('.row'):null,h=jkRow();
 if(row&&row.insertAdjacentHTML)row.insertAdjacentHTML('afterend',h);else if(p.insertAdjacentHTML)p.insertAdjacentHTML('beforeend',h)}
{const f=renderStudio;window.renderStudio=function(){const r=f.apply(this,arguments);try{jkInject()}catch(e){}return r};PANELS.studio=window.renderStudio}
try{const s=document.createElement('style');s.textContent='.jk-row{align-items:center}.jk-row .jk-b{min-height:40px}body.mob .jk-row .jk-b{min-height:44px}.jk-hint{max-width:100%}';document.head.appendChild(s)}catch(e){}
