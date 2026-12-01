// ================= henki.js: joogapaikka, kirkko ja synti-/mielenrauhajärjestelmä =================
// Julkinen: hkS() (S.hk normalisoituna), hkAdd(n) (synti ±, palauttaa muutoksen), hkSyn(), hkLabel(), hkYoga() (joogataso 0–5), hkConf(kind), hkTrip(ok),
// hkPray(), hkCandle(), hkConfess(), hkOrgan(), hkConcert(), hkYogaStart(), hkGong(), hkLaugh(), SCREENS.yoga, SI_IN.kirkko / SI_IN.jooga, CA_MENU.kirkko / CA_MENU.jooga.
// Tila: S.hk={syn,pk,pr,cd,org,cf,cn,tr,conf,take,lc,gg,both,cw,lastCf,lastCn,sore,daze,hang,yg:{xp,n,last},wk:{w,…},sn:{cans,po,kp,ri}}.
// Wrapatut: paTake, nextWeek, startParty, endParty, renderHud, spDrink, spBeer, hmTripOut. Tapahtuma: emit('henki',{what,…}).
const hkN=(v,d,lo,hi)=>{v=+v;return isFinite(v)?Math.max(lo,Math.min(hi,v)):d};
const HK_YGXP=[0,5,14,28,48,75],HK_POSE=[LL('Vuori','Mountain'),LL('Puu','Tree'),LL('Soturi','Warrior'),LL('Kyyhky','Pigeon'),LL('Lootus','Lotus')],HK_YGLV=[LL('Aloittelija','Beginner'),LL('Vuori','Mountain'),LL('Puu','Tree'),LL('Soturi','Warrior'),LL('Kyyhky','Pigeon'),LL('Lootus','Lotus')];
const HK_UNL=['',LL('energiaa +1 / vk','energy +1 / wk'),LL('gongikylpy aukeaa, DJ-ajoitus +4 %','gong bath unlocks, DJ timing +4 %'),LL('energiaa +2 / vk, nauruympyrä ja Puunasento DJ-kopissa','energy +2 / wk, laughter circle and Tree Pose in the DJ booth'),LL('DJ-ajoitus +8 %','DJ timing +8 %'),LL('energiaa +3 / vk, DJ-ajoitus +10 %, Lootus','energy +3 / wk, DJ timing +10 %, Lotus')];

// ---------- Tila ----------
function hkS(){if(!S)return{syn:0,pk:0,yg:{xp:0,n:0,last:0},wk:{w:0},sn:{cans:0,po:0,kp:0,ri:0}};
 const h=(S.hk&&typeof S.hk==='object')?S.hk:(S.hk={});h.syn=hkN(h.syn,0,0,100);h.pk=Math.max(h.syn,hkN(h.pk,0,0,100));
 for(const k of['pr','cd','org','cf','cn','tr','conf','take','lc','gg','both','cw','lastCf','lastCn','sore','daze','hang'])h[k]=Math.max(0,Math.floor(+h[k]||0));
 const y=(h.yg&&typeof h.yg==='object')?h.yg:(h.yg={});for(const k of['xp','n','last'])y[k]=Math.max(0,Math.floor(+y[k]||0));
 if(!h.fr||typeof h.fr!=='object')h.fr={};for(const k of['li','to','aa'])h.fr[k]=Math.max(0,Math.floor(+h.fr[k]||0));
 for(const k of['bless','bn','lastDuet','lastPriv','pl','pd','lk','lv','lcw'])h[k]=Math.max(0,Math.floor(+h[k]||0));
 if(!h.k11||typeof h.k11!=='object')h.k11={};for(const k of['cat','glass','kol','inc','bowl'])h.k11[k]=Math.max(0,Math.floor(+h.k11[k]||0)); // K11: kirkon kissa, värilasit, kolehti, suitsuke, laulukulho
 if(!h.wk||typeof h.wk!=='object')h.wk={w:0};
 if(!h.sn||typeof h.sn!=='object'){const st=S.siwa&&S.siwa.st||{};h.sn={cans:st.cans|0,po:st.passouts|0,kp:st.kp|0,ri:(S.hm&&S.hm.mm&&S.hm.mm.ritual)|0}}
 return h}
on('load',()=>{hkS();hkY=null});
const hkSyn=()=>Math.round(hkS().syn);
const hkYoga=()=>{let l=0;const x=hkS().yg.xp;HK_YGXP.forEach((v,i)=>{if(x>=v)l=i});return l};
const hkLabel=()=>{const s=hkS().syn;return s<10?LL('Puhdas','Clean'):s<30?LL('Kevyt','Light'):s<55?LL('Painaa','Heavy-ish'):s<80?LL('Raskas','Heavy'):LL('Syntipukki','Scapegoat')};
// viikon sisäiset laskurit (nollautuvat viikon vaihtuessa)
function hkW(){const h=hkS();if(h.wk.w!==S.week)h.wk={w:S.week};return h.wk}
function hkOnce(k){const w=hkW();if(w[k])return false;w[k]=1;return true}
const hkSt=n=>{try{typeof caStress==='function'?caStress(n):(S.stress=cl((S.stress||0)+n))}catch(e){}};
const hkEn=n=>{S.energy=cl(S.energy+n)};
// synti ± n; palauttaa todellisen muutoksen (negatiivinen = väheni)
function hkAdd(n){if(!S)return 0;const h=hkS(),a=h.syn;h.syn=Math.max(0,Math.min(100,Math.round((a+n)*10)/10));if(h.syn>h.pk)h.pk=h.syn;
 if(a<100&&h.syn>=100)log('bad',LL('😈 Omatunto on musta kuin vanhan syntikan taustavalo. Syntiä 100.','😈 Your conscience is black as the backlight of an old synth. Sin 100.'));
 else if(a<60&&h.syn>=60)log('bad',LL('Omatunto alkaa painaa: takaraivossa kolkuttaa pieni, sinnikäs ääni.','Your conscience is getting heavy: a small, stubborn voice knocks at the back of your head.'));
 else if(a>=30&&h.syn<30)log('good',LL('Mieli keveni. Omatunto on taas melko kirkas.','Your mind feels lighter. Your conscience is fairly clear again.'));
 return h.syn-a}
const hkRed=n=>-hkAdd(-n);
function hkSayS(title,text,small,fn,por){openDlg({por:por||undefined,title,text:text+(small?'<br><small>'+small+'</small>':''),opts:[{t:LL('Jatka','Continue'),fn}]})}

// ---------- Vakiohahmojen ystävyys: Linnea (li), Toivo (to), Aamu (aa) ----------
const HK_FRL=[0,6,16,32],HK_FRNM=[LL('Tuttu','Acquaintance'),LL('Vakiovieras','Regular'),LL('Ystävä','Friend'),LL('Luotettu','Trusted')],HK_WHO={li:LL('Pastori Linnea','Pastor Linnea'),to:LL('Kanttori Toivo','Cantor Toivo'),aa:LL('Opettaja Aamu','Teacher Aamu')};
const hkFl=k=>{const f=hkS().fr[k]|0;let l=0;HK_FRL.forEach((v,i)=>{if(f>=v)l=i});return l};
function hkFr(k,n){if(!S||!HK_WHO[k])return;const h=hkS(),a=hkFl(k);h.fr[k]=(h.fr[k]|0)+n;const b=hkFl(k);if(b>a)log('good',HK_WHO[k]+LL(': ystävyys syveni (',': friendship deepened (')+HK_FRNM[b]+').')}
const hkFrTxt=k=>LL('<br><small>Ystävyys: ','<br><small>Friendship: ')+HK_FRNM[hkFl(k)]+' ('+(hkS().fr[k]|0)+(HK_FRL[hkFl(k)+1]?'/'+HK_FRL[hkFl(k)+1]:'')+')</small>';
const hkSeason=()=>{try{return typeof caSeason==='function'?caSeason():-1}catch(e){return-1}};

// ---------- Synnin kertyminen ----------
const HK_TAKE={kalja:1.5,hirvi:1,tee:3,peili:3,kuohu:2,siirappi:2,keitto:2,kiisseli:3};
function hkTake(it){if(!S||!it)return;const h=hkS(),tol=(typeof P!=='undefined'&&P&&P.tol&&P.tol[it.id])|0;h.take++;
 const d=(HK_TAKE[it.id]??2)+Math.min(2,Math.max(0,tol-1)*.5);hkAdd(d);
 if(h.take===1)log('',LL('Pieni ääni takaraivossa kuiskaa: omatunto. Se ei ole vihainen, vain hieman huolissaan.','A small voice whispers at the back of your head: conscience. It isn\'t angry, just a little worried.'))}
{const _pt=window.paTake;if(typeof _pt==='function')window.paTake=function(it){const r=_pt.apply(this,arguments);try{hkTake(r||it)}catch(e){}return r}}
// väliin jäänyt sovittu keikka = rikottu lupaus
{const _nw=window.nextWeek;if(typeof _nw==='function')window.nextWeek=function(){let m=0;try{m=(S.offers||[]).filter(o=>o&&o.acc&&o.w<=S.week).length}catch(e){}
 const r=_nw.apply(this,arguments);if(m>0&&S){try{hkAdd(m*4);log('bad',LL('Lupaus petettiin: väliin jäänyt keikka painaa omatuntoa (+'+m*4+' syntiä).','A promise was broken: the missed gig weighs on your conscience (+'+m*4+' sin).'))}catch(e){}}return r}}
// inspiraatiokatto korkealla synnillä
const hkCap=()=>{const h=S&&S.hk;return h&&h.syn>50?100-Math.floor((h.syn-50)*.4):100};
{const _rh=window.renderHud;if(typeof _rh==='function')window.renderHud=function(){try{if(S&&S.hk){const c=hkCap();if(S.insp>c)S.insp=c}}catch(e){}return _rh.apply(this,arguments)}}
HUD_STATS.push(()=>S&&S.hk&&S.hk.syn>=30?[LL('Omatunto','Conscience'),hkLabel(),S.hk.syn]:null);
const HK_BAD=[
 ()=>{hkEn(-8);return''+LL('😣 Näit painajaisunta, jossa kompressori vaati anteeksipyyntöä. Heräsit väsyneenä (−8 energiaa).','😣 You had a nightmare where a compressor demanded an apology. You woke up tired (−8 energy).')},
 ()=>{S.insp=cl(S.insp-8);return''+LL('🌫️ Huono omatunto jyskyttää päässä, eikä yksikään biisi-idea pääse läpi (−8 inspiraatiota).','🌫️ Your guilty conscience pounds in your head and not a single track idea gets through (−8 inspiration).')},
 ()=>{const m=Math.min(Math.max(0,S.money),25);S.money-=m;return''+LL('💸 Hajamielisenä unohdit lompakon kauppaan. Sait sen takaisin, mutta kympin ja kolikoita puuttui (−'+m+' €).','💸 Absent-minded, you left your wallet at the shop. You got it back, but a tenner and some coins were missing (−'+m+' €).')},
 ()=>{hkSt(6);return''+LL('😬 Kuulit kadulla jonkun nauravan ja luulit sen koskevan sinua. Ei koskenut. Uupumus +6.','😬 You heard someone laughing in the street and assumed it was about you. It wasn\'t. Burnout +6.')}];

// ---------- Viikkotapahtumat ----------
function hkWeek(){if(!S)return;const h=hkS(),w=S.week,st=(S.siwa&&S.siwa.st)||{},cans=st.cans|0,po=st.passouts|0,kp=st.kp|0,ri=(S.hm&&S.hm.mm&&S.hm.mm.ritual)|0;
 const add=Math.min(5,Math.max(0,cans-h.sn.cans)*.7)+Math.max(0,po-h.sn.po)*4+Math.max(0,kp-h.sn.kp)*1.5+Math.max(0,ri-h.sn.ri)*3;h.sn={cans,po,kp,ri};
 if(add>=.4){hkAdd(add);if(add>=2)log('bad',LL('Viikon elämäntapa kasvatti syntiä: +'+Math.round(add)+'. Kalja, kahvi ja savu painavat.','This week\'s lifestyle added to your sin: +'+Math.round(add)+'. Beer, coffee and smoke weigh you down.'))}
 if(w%2===0&&h.syn>0)hkAdd(-1);
 const s=h.syn;
 if(s>=40){hkEn(-2);hkSt(1)}if(s>=60){hkEn(-2);if(Math.random()<.3){const m=rnd(HK_BAD)();log('ev bad',m);hkDream(m,1)}}if(s>=80)hkSt(2);
 if(s>=50&&w%3===0)log('bad',LL('Huono omatunto kolkuttaa: uni on levotonta ja ajatukset kiertävät. Kirkko tai joogamatto voisi auttaa.','Your guilty conscience is knocking: sleep is restless and thoughts go in circles. A church or a yoga mat might help.'));
 if(s<=15&&w>1){S.insp=cl(S.insp+2);if(w%4===0)log('good',LL('Hyvä omatunto: nukuit kuin tukki ja biisi-ideat tulevat itsestään (+2 inspiraatiota viikossa).','Clear conscience: you slept like a log and track ideas come on their own (+2 inspiration per week).'));
  if(w%4===0)hkDream(LL('☀️ Nukuit kuin tukki ja heräsit selkeänä: biisi-ideat tulevat itsestään.','☀️ You slept like a log and woke up clear-headed: track ideas come on their own.'),0)}
 if(s<=5)h.cw++;else h.cw=0;
 if(h.hang===w){hkEn(-8);log('bad',LL('🍺 Torilla tunnustettu synti on edelleen päässä: krapula (−8 energiaa).','🍺 The sin confessed at the square is still in your head: hangover (−8 energy).'))}
 if(h.sore===w){hkEn(-6);log('bad',LL('🧘 Joogan jäljiltä lihakset muistuttavat itsestään: ensimmäinen kerta jättää jälkensä (−6 energiaa).','🧘 After yoga your muscles remind you they exist: the first time leaves its mark (−6 energy).'))}
 if(h.daze>=w){hkEn(-5);S.insp=cl(S.insp+10);log('ev',rnd([LL('🍄 Metsämatkan jälkeen maailma on yhä hieman liian tarkka. Muistat sanoja kaksi kertaa, ja yksi niistä oli "kuusi". (+10 inspiraatiota, −5 energiaa)','🍄 After the forest trip the world is still a bit too sharp. You remember words twice, and one of them was "spruce". (+10 inspiration, −5 energy)'),LL('🍄 Sekavuusviikko: kaikki biisi-ideat tulevat kerralla ja jokainen näyttää väriltä. (+10 inspiraatiota, −5 energiaa)','🍄 Foggy week: all the track ideas come at once and each one looks like a colour. (+10 inspiration, −5 energy)')]))}
 const y=hkYoga();if(y>0){hkEn(Math.floor((y+1)/2))}
 const c=hkCap();if(S.insp>c)S.insp=c}
on('week',()=>{try{hkWeek()}catch(e){console.error('hkWeek',e)}});

// ---------- Saavutukset ----------
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'hk_pray',e:'🙏',n:LL('Hiljainen hetki','A quiet moment'),d:LL('Rukoile kirkossa ensimmäisen kerran.','Pray in the church for the first time.'),t:'s',c:()=>(S.hk?.pr|0)>=1},
 {id:'hk_organ',e:'🎹',n:LL('Urkujen huminaa','Hum of the organ'),d:LL('Kuuntele kanttorin urkuja.','Listen to the cantor\'s organ.'),t:'s',c:()=>(S.hk?.org|0)>=1},
 {id:'hk_confess',e:'🕊️',n:LL('Kevyempi mieli','A lighter mind'),d:LL('Ripittäydy kirkossa.','Confess in the church.'),t:'s',c:()=>(S.hk?.cf|0)>=1},
 {id:'hk_yoga3',e:'🧘',n:LL('Soturi-asento','Warrior pose'),d:LL('Nouse joogassa tasolle 3.','Reach level 3 in yoga.'),t:'s',c:()=>(S.hk?.yg?.xp|0)>=HK_YGXP[3]},
 {id:'hk_yoga5',e:'🪷',n:LL('Lootus','Lotus'),d:LL('Nouse joogassa huipputasolle 5.','Reach the top level 5 in yoga.'),t:'s',c:()=>(S.hk?.yg?.xp|0)>=HK_YGXP[5]},
 {id:'hk_clean',e:'😇',n:LL('Puhdas omatunto','Clean conscience'),d:LL('Pääse syntimittarissa nollaan, kun se on ollut ainakin 30.','Get the sin meter down to zero after it has been at least 30.'),t:'s',c:()=>(S.hk?.pk|0)>=30&&(S.hk?.syn||0)<=0},
 {id:'hk_sinner',e:'🐐',n:LL('Syntipukki','Scapegoat'),d:LL('Nosta synti sataan.','Raise your sin to a hundred.'),t:'s',c:()=>(S.hk?.pk|0)>=100},
 {id:'hk_trip',e:'🍄',n:LL('Metsän sivukautta','Along the forest\'s side path'),d:LL('Pyyhi syntisi sienimatkalla.','Wipe away your sins on a mushroom trip.'),t:'s',h:1,c:()=>(S.hk?.tr|0)>=1},
 {id:'hk_both',e:'☯️',n:LL('Kaksi rauhaa','Two kinds of peace'),d:LL('Käy samalla viikolla sekä kirkossa että joogassa.','Visit both the church and yoga in the same week.'),t:'s',h:1,c:()=>(S.hk?.both|0)>=1}]);
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k8e_hkfr',e:'🤝',n:LL('Hiljaisten talojen vakiovieras','Regular of the quiet houses'),d:LL('Syvennä ystävyys kirkon tai joogapaikan väen kanssa luotettujen tasolle.','Deepen your friendship with the church or yoga folks to the trusted level.'),t:'s',c:()=>['li','to','aa'].some(k=>(S.hk?.fr?.[k]|0)>=HK_FRL[3])},
 {id:'k8e_bless',e:'🕯️',n:LL('Siunattu setti','Blessed set'),d:LL('Pyydä pastori Linnealta siunaus keikalle.','Ask Pastor Linnea to bless a gig.'),t:'s',h:1,c:()=>(S.hk?.bn|0)>0}]);
const hkBoth=()=>{const w=hkW();if(w.kk&&w.yg&&!w.bo){w.bo=1;hkS().both++}};

// ---------- Kartan paikat ----------
if(!PLACES.some(p=>p.id==='kirkko'))PLACES.push({id:'kirkko',x:270,y:580,e:'⛪',n:LL('Kirkko','Church'),s:LL('Kirkko','Church')});
if(!PLACES.some(p=>p.id==='jooga'))PLACES.push({id:'jooga',x:360,y:800,e:'🧘',n:LL('Joogapaikka Hengitystila','Hengitystila Yoga Studio'),s:LL('Jooga','Yoga')});
BSPR.kirkko=BSPR.kirkko||mkBld(46,g=>{
 bWall(g,16,54,78,38,'#ece4d0','rgba(0,0,0,.07)');bWall(g,41,28,28,30,'#e4dcc6','rgba(0,0,0,.07)');
 g.fillStyle='#3a2f2a';poly(g,[11,56,27,40,83,40,99,56]);g.fillStyle='rgba(255,255,255,.1)';poly(g,[27,40,83,40,80,44,30,44]);
 g.fillStyle='#2f3a44';poly(g,[38,30,55,4,72,30]);g.fillStyle='rgba(255,255,255,.15)';poly(g,[55,4,72,30,64,30]);
 g.fillStyle='#e6c24a';g.fillRect(54,-4,2,10);g.fillRect(51,-1,8,2);
 g.fillStyle='#1a1a22';g.fillRect(50,33,10,12);g.fillStyle='#e6b83a';g.fillRect(52,38,6,5);g.fillRect(54,35,2,4);
 [[24,60],[76,60]].forEach(([x,y])=>{g.fillStyle='#3a2a20';g.fillRect(x-1,y-1,12,18);g.fillStyle='#ffe28a';g.fillRect(x,y,10,16);g.beginPath();g.arc(x+5,y,5,Math.PI,0);g.fill();g.fillStyle='rgba(120,60,20,.25)';g.fillRect(x+5,y,5,16)});
 bDoor(g,47,66,16,26,'#6a2a1c');g.fillStyle='#8a8478';g.fillRect(44,91,22,3);g.fillRect(46,89,18,3);
 g.fillStyle='#4a6b30';[[18,88],[92,88]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,6,0,7);g.fill()});
 g.fillStyle='#e6c24a';g.fillRect(53,56,4,3)});
BSPR.jooga=BSPR.jooga||mkBld(48,g=>{
 bWall(g,14,46,82,46,'#d8c49a','rgba(0,0,0,.06)');g.fillStyle='#4f7a4a';poly(g,[8,50,24,30,86,30,102,50]);g.fillStyle='#6a9a5a';poly(g,[24,30,86,30,82,35,28,35]);
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(10,48,92,3);
 g.fillStyle='#4a3a28';g.fillRect(20,56,40,26);g.fillStyle='#bfe4f0';g.fillRect(22,58,36,22);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(22,58,12,22);g.fillStyle='#4a3a28';g.fillRect(39,58,2,22);
 g.fillStyle='#4a8a4a';g.beginPath();g.arc(30,76,4,0,7);g.fill();g.beginPath();g.arc(48,74,5,0,7);g.fill();
 bDoor(g,70,64,16,28,'#8a5a34');
 g.strokeStyle='#4a3a28';g.lineWidth=1.2;g.beginPath();g.moveTo(14,42);g.quadraticCurveTo(54,56,98,40);g.stroke();
 ['#e2504c','#ffd84a','#4fc3ff','#7dff6a','#ffffff','#ff9a2e','#c66bff'].forEach((c,i)=>{const x=20+i*11,y=44+Math.sin(i*.9)*3;g.fillStyle=c;poly(g,[x,y,x+8,y,x+4,y+9])});
 g.fillStyle='#fff';g.beginPath();g.arc(78,50,6,0,7);g.fill();g.fillStyle='#e8a0c0';[0,1,2,3,4].forEach(i=>{g.beginPath();g.ellipse(78+Math.cos(i*1.26-1.57)*3,50+Math.sin(i*1.26-1.57)*3,2,3,i*1.26,0,7);g.fill()});
 g.fillStyle='#6b4a2a';g.fillRect(96,70,6,16);g.fillStyle='#3f7a34';g.beginPath();g.arc(99,66,8,0,7);g.fill();g.fillStyle='#5a9a44';g.beginPath();g.arc(96,63,5,0,7);g.fill();
 g.fillStyle='#7a5a3a';g.fillRect(8,84,8,6);g.fillStyle='#4a8a4a';g.beginPath();g.arc(12,82,5,0,7);g.fill()});
try{if(typeof WO_LIT==='object'){WO_LIT.kirkko=[-18,2,18,2];WO_LIT.jooga=[-26,0]}}catch(e){}
CA_MENU.jooga=function(){sisaEnter('jooga')};
// Kirkkoon ei pääse pikamatkalla: ovelle pitää hiipiä itse Pahlavin ohi
{const p=PLACES.find(q=>q.id==='kirkko');if(p){p.noFast=1;p.noFastTxt=LL('Ei pikamatkaa – Pahlav vahtii ovea, hiivi itse','No fast travel – Pahlav is watching the door, sneak there yourself')}}

// ---------- Pahlav Fart väijyy kirkon lähellä ----------
// Kiertää kirkkoa reittiä pitkin ja vilkuilee ympärilleen; näkökeila näkyy maassa. Jos pelaaja menee kirkkoon Pahlavin nähden,
// tämä ottaa kuvan ja julkaisee sen IG:ssä (maine laskee, kerran viikossa). Puut ja talot peittävät näkyvyyden (woLos).
// Paikalla, kun pelaajalla on vähintään yksi julkaistu biisi. Tila: S.hk.ph (kuvia), S.hk.phw (viikko), S.hk.snk (livahduksia).
// reitti kulkee edestakaisin kirkon pohjois-, itä- ja eteläpuolella (länsipuolella on joki)
// K13: reilumpi läpäisy: kapeampi ja lyhyempi keila (135 px / ±31°), kuva vaatii ~0,4 s yhtäjaksoista näkyvyyttä (n.sus), ystävälle (ystävyys 25) ei kuvata
const HK_PV_R=135,HK_PV_A=.55,HK_PV_SUS=.4,HK_PV_FR=25,HK_PV_WP=[[265,515],[350,515],[358,585],[350,642],[262,642]];
function hkPvNext(n){if(Math.random()<.18)n.dir=-n.dir;let i=n.wi+n.dir;if(i<0||i>=HK_PV_WP.length){n.dir=-n.dir;i=n.wi+n.dir}n.wi=i}
const hkPvOn=()=>!!S&&(S.tracks||[]).length>=1;
const hkKirkkoDoor=()=>{const p=PLACES.find(q=>q.id==='kirkko');return p?[p.x,woDoor(p)]:[270,610]};
const HK_PV=(function(){const L=Object.assign({},(typeof SP_ART==='object'&&SP_ART.pahlav&&SP_ART.pahlav.L)||{skin:'#e6b48a',hair:'#3a2a1c',hs:0,shirt:'#1b1b22',pants:'#2a2a34',hat:'cap',hc:'#111116',acc:'shades',hood:1,big:1});
 return{id:'pahlav_k',e:'📸',n:'Pahlav Fart'/*nimi*/,x:-3000,y:-3000,ax:270,ay:580,r:0,L,LW:L,ph:1.3,mv:false,w:0,sp:36,wi:0,dir:1,fa:0,fta:0,lk:0,st:0,see:false,ago:99,sus:0,fr:false,on:false,
  upd:dt=>hkPvUpd(dt),dr:(g,n,t,s)=>hkPvDraw(g,n,t,s),talk:()=>hkPvTalk()}})();
WO_NPC.push(HK_PV);
function hkPvUpd(dt){const n=HK_PV;
 if(!hkPvOn()){if(n.on){n.on=false;n.x=n.y=-3000;n.see=false}return}
 if(!n.on){n.on=true;n.wi=(Math.random()*HK_PV_WP.length)|0;n.x=HK_PV_WP[n.wi][0];n.y=HK_PV_WP[n.wi][1];n.w=R(1,3);n.mv=false}
 if(Math.hypot(n.x-wp.x,n.y-wp.y)<44){n.mv=false;n.fta=Math.atan2(wp.y-n.y,wp.x-n.x);n.w=Math.max(n.w,.8)} // pelaaja vieressä: kääntyy katsomaan
 else if(n.mv){const p=HK_PV_WP[n.wi],dx=p[0]-n.x,dy=p[1]-n.y,l=Math.hypot(dx,dy);
  if(l<6){n.mv=false;n.w=R(1.8,3.8);n.lk=0}
  else{const ox=n.x,oy=n.y;woMove(n,dx/l*n.sp*dt,dy/l*n.sp*dt,5);n.fta=Math.atan2(dy,dx);if(dx)n.d=dx<0?-1:1;
   if(Math.hypot(n.x-ox,n.y-oy)<n.sp*dt*.3){if((n.st+=dt)>1){n.st=0;hkPvNext(n)}}else n.st=0}}
 else{n.w-=dt;n.lk-=dt;
  if(n.lk<=0){n.lk=R(.8,1.6);const d=hkKirkkoDoor();n.fta=Math.random()<.38?Math.atan2(d[1]-n.y,d[0]-n.x):R(-Math.PI,Math.PI)}
  if(n.w<=0){hkPvNext(n);n.mv=true}}
 // katse kääntyy pehmeästi kohti tavoitesuuntaa
 let da=Math.atan2(Math.sin(n.fta-n.fa),Math.cos(n.fta-n.fa));const mx=3.2*dt;n.fa+=Math.max(-mx,Math.min(mx,da));
 // näkökeila
 const dx=wp.x-n.x,dy=wp.y-n.y,d=Math.hypot(dx,dy);let a=Math.atan2(dy,dx)-n.fa;a=Math.atan2(Math.sin(a),Math.cos(a));
 n.see=d<HK_PV_R&&(d<40||Math.abs(a)<HK_PV_A)&&woLos(n.x,n.y-4,wp.x,wp.y-4);
 n.ago=n.see?0:(n.ago||0)+dt; // n.ago: sekunteja siitä, kun Pahlav viimeksi näki pelaajan
 n.sus=n.see?Math.min(1.5,(n.sus||0)+dt):Math.max(0,(n.sus||0)-dt*1.6); // n.sus: epäilys, kuva vaatii HK_PV_SUS
 try{n.fr=(siS().sp.fr.pahlav|0)>=HK_PV_FR;const h=hkS();if(!h.phHint&&d<230){h.phHint=1;if(typeof woToast==='function')woToast(LL('📸 Pahlavin näkökeila: punainen = hän näkee sinut, keltainen = ei. Odota hänen selkäänsä tai kierrä puiden kautta.','📸 Pahlav\'s field of view: red = he sees you, yellow = he doesn\'t. Wait for his back to turn, or circle round behind the trees.'))}}catch(e){}}
function hkPvDraw(g,n,t,s){if(!n.on||!S)return;
 const spent=(hkS().phw|0)===S.week; // K13: kamera on käytetty tällä viikolla (kuva julkaistu): keila himmeän sininen
 try{const cy=n.y-4,c=spent?'150,170,255':n.fr?'120,255,150':n.see?'255,70,70':'255,225,120',gr=g.createRadialGradient(n.x,cy,8,n.x,cy,HK_PV_R);
  gr.addColorStop(0,'rgba('+c+','+(spent?.16:n.see?.4:.3)+')');gr.addColorStop(1,'rgba('+c+',0)');
  g.fillStyle=gr;g.beginPath();g.moveTo(n.x,cy);g.arc(n.x,cy,HK_PV_R,n.fa-HK_PV_A,n.fa+HK_PV_A);g.closePath();g.fill()}catch(e){}
 woDrNpc(g,n,t,s);
 // puhelin kädessä katseen suuntaan
 const hx=n.x+Math.cos(n.fa)*12,hy=n.y-17+Math.sin(n.fa)*3;g.fillStyle='#0c0c12';g.fillRect(hx-2.6,hy-4.5,5.2,8.5);g.fillStyle=n.see?'#ff5a5a':'#7fb8ff';g.fillRect(hx-1.7,hy-3.5,3.4,5.5);
 if(spent)bubble(g,n.x-13,n.y-48,'💤','#8899cc');else if(n.fr&&n.see)bubble(g,n.x-13,n.y-48,'👍','#7dff96');else if(n.see)bubble(g,n.x-13,n.y-48,n.sus>=HK_PV_SUS?'!':'?',n.sus>=HK_PV_SUS?'#ff5a5a':'#ffb347')}
const HK_PV_CAP=[[ '"Suomisaundin lupaus bongattu kirkon ovelta 🙏😇 Mitähän tässä kadutaan? #saundimetsä #pyhäbassari"','"Suomisaundi\'s rising star spotted at the church door 🙏😇 Wonder what they\'re sorry for? #saundimetsä #holybassline"'],
 ['"Lauantaina 150 bpm, sunnuntaina rippituoli 😂 #kirkkoreivi #tuplaelämä"','"150 bpm on Saturday, confession booth on Sunday 😂 #churchrave #doublelife"'],
 ['"Kun bileet meni vähän liian hyvin 🙈⛪ #anteeksi #suomisaundi"','"When the party went a little too well 🙈⛪ #sorry #suomisaundi"'],
 ['"Nähty: kuka hiippailee kirkkoon aurinko vielä matalalla? 👀 Vastaus kuvassa. #paparazzi #metsänpoika"','"Spotted: who\'s sneaking into church with the sun still low? 👀 Answer in the pic. #paparazzi #forestkid"'],
 ['"Kymmenen biisiä, yksi anteeksipyyntö 🎶⛪ #bassolla #katumus"','"Ten tracks, one apology 🎶⛪ #bassandrepentance #sorry"'],
 ['"Ovi aukeaa, basso hiljenee 🕯️ Kuka tämä salaperäinen kirkkovieras on? Spoiler: se on se tyyppi. #kirkkoreivi"','"Door opens, bass goes quiet 🕯️ Who is this mysterious churchgoer? Spoiler: it\'s that guy. #churchrave"'],
 ['"Päivän muotikuva: hupparit pois, hartiat alas, synnit sisään ⛪👟 #pyhäsunnuntai"','"Outfit of the day: hoods off, shoulders down, sins in ⛪👟 #holysunday"']];
// K12: jos pelaajalla on hahmo, osa kuvateksteistä mainitsee artistinimen (esc: teksti menee HTML-dialogiin)
function hkPvCaps(n){const a=siRawA();if(!a)return HK_PV_CAP;const e=esc(a);
 return HK_PV_CAP.concat([['"Artisti '+e+' bongattu kirkon ovelta 🙏😇 Bassoa vai rukousta? #kirkkoreivi"','"Artist '+e+' spotted at the church door 🙏😇 Bass or prayer? #churchrave"'],
  ['"'+e+' – lauantaina 150 bpm, sunnuntaina rippituoli 😂 #tuplaelämä"','"'+e+' – 150 bpm on Saturday, confession booth on Sunday 😂 #doublelife"'],
  ['"Kuka tämä salaperäinen kirkkovieras on? Spoiler: '+e+' ⛪👀 #paparazzi"','"Who is this mysterious churchgoer? Spoiler: '+e+' ⛪👀 #paparazzi"'],
  ['"Kirkkosarja, osa '+n+': '+e+' katuu. Mitä? Kommenttikenttä auki 🕯️ #synti&subbari"','"Church series, part '+n+': '+e+' repents. What for? Comments open 🕯️ #sin&sub"']]);}
function hkPvPhoto(){const h=hkS();h.phw=S.week;h.ph=(h.ph|0)+1;fx13('cam');setTimeout(()=>fx13('bad',.6),420);
 const loss=Math.min(8,3+Math.round((+S.rep||0)*.05));try{caRep(-loss)}catch(e){S.rep=Math.max(0,(+S.rep||0)-loss)}
 h.pl=loss;h.pd=0;h.lk=150+Math.floor(Math.random()*350); // K11: viimeisimmän kuvan menetys ja tykkäykset (Pahlav kommentoi ja voi poistaa kuvan Torilla)
 const c=rnd(hkPvCaps(h.ph));
 log('bad',LL('📸 Pahlav Fart kuvasi sinut menossa kirkkoon ja julkaisi kuvan IG:ssä. Maine −'+loss+'.','📸 Pahlav Fart snapped you walking into church and posted it on IG. Fame −'+loss+'.'));
 try{woToast(LL('📸 Klik! Kuva lähti IG:hen.','📸 Click! The photo went up on IG.'))}catch(e){}
 try{renderHud()}catch(e){}save();emit('henki',{what:'photo'});
 openDlg({title:LL('📸 Klik!','📸 Click!'),text:LL('Kirkon ovella kuuluu kameran laukaisuääni. Pahlav Fart seisoo mustassa hupparissaan puhelin pystyssä ja virnistää aurinkolasiensa takaa. Hetken päästä kuva on IG:ssä:','At the church door you hear a camera shutter. Pahlav Fart stands there in his black hoodie with his phone up, grinning behind his sunglasses. A moment later the photo is on IG:')+
  '<br><br><i>'+LL(c[0],c[1])+'</i><br><br>'+LL('Maine −'+loss+'. Seuraavalla kerralla kannattaa katsoa, mihin suuntaan Pahlav tähyilee, ja livahtaa sisään hänen selkänsä takaa. (Hän ehtii julkaista vain yhden kuvan viikossa – ja jos tuot hänelle kaljan Torille, hän saattaa poistaa tämän.)','Fame −'+loss+'. Next time, watch which way Pahlav is looking and slip in behind his back. (He only gets one post a week – and if you bring him a beer at the square, he might delete this one.)'),
  opts:[{t:LL('⛪ Mene silti sisään','⛪ Go in anyway'),fn:()=>sisaEnter('kirkko')},{t:LL('🚶 Käänny takaisin','🚶 Turn back')}]})}
function hkPvTalk(){try{woS().seen['n_pahlav_k']=1}catch(e){}const h=hkS();
 const L=[LL('"Mä en väijy. Mä dokumentoin. New Yorkissa tätä sanotaan katutaiteeksi."','"I\'m not lurking. I\'m documenting. In New York they call this street art."'),
  LL('"Kirkko on skenen paras kuvauspaikka. Valo on hyvä, ja syyllisyys näkyy naamasta."','"The church is the best photo spot in the scene. The light is good, and the guilt shows on people\'s faces."'),
  LL('"Ethän sä oo menossa tonne sisään? Sano jos oot, mä otan hyvän kulman."','"You\'re not going in there, are you? Tell me if you are, I\'ll get a good angle."'),
  LL('"Mulla on kaksitoista tonnia seuraajaa. Ne haluaa nähdä, kuka katuu ja mitä."','"I\'ve got twelve thousand followers. They want to see who\'s repenting and for what."')];
 openDlg({title:'📸 Pahlav Fart',text:rnd(L)+hkPvPc()+(h.ph?'<br><br>'+LL('"Sun kuva keräs muuten '+(h.lk||300)+' tykkäystä. Kiitti vaan! Jos kuva kismittää, tuo kalja Torille, niin jutellaan."','"Your photo got '+(h.lk||300)+' likes, by the way. Cheers! If it bugs you, bring a beer to the square and we\'ll talk."'):''),opts:[{t:LL('Selvä…','Right…')}]})}
// Ovella: true = Pahlav kuvasi (sisäänmeno odottaa dialogia), false = jatketaan sisään (ja kirjataan livahdus)
function hkPvGate(){const n=HK_PV;if(!S||!n.on)return false;const h=hkS();
 if(n.ago<.9&&n.sus>=HK_PV_SUS&&(h.phw|0)!==S.week){
  if(n.fr){if(hkOnce('pvm')){log('good',LL('📸 Pahlav huomasi sinut kirkon ovella, nosti peukun ja laski puhelimen: "Ystäviä ei kuvata."','📸 Pahlav spotted you at the church door, gave a thumbs-up and lowered his phone: "We don\'t photograph friends."'));fx13('heart',.8)}return false}
  try{woS().seen.p_kirkko=1}catch(e){}hkPvPhoto();return true}
 if(Math.hypot(n.x-wp.x,n.y-wp.y)<260&&n.ago>=1.2&&hkOnce('pvs')){h.snk=(h.snk|0)+1;log('good',LL('🥷 Livahdit kirkkoon Pahlavin huomaamatta.','🥷 You slipped into the church without Pahlav noticing.'))}
 return false}
CA_MENU.kirkko=function(){if(hkPvGate())return;sisaEnter('kirkko')};
// sisa.js ohjaa SI_IN-paikkojen ovet suoraan sisään, joten tarkistus tehdään myös enterPlace-kääreessä
{const _ep=enterPlace;window.enterPlace=function(id){
 if(id==='kirkko'&&S&&!(S.sick>0)&&!S.tour&&hkPvGate()){try{wp.path=null;wp.tx=null;wp.auto=null}catch(e){}return}
 return _ep.apply(this,arguments)}}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'hk_ig',e:'📸',n:LL('Kirkkopaparazzi','Church paparazzi'),d:LL('Jää Pahlavin kameraan kirkon ovella.','Get caught on Pahlav\'s camera at the church door.'),t:'s',h:1,c:()=>(S.hk?.ph|0)>=1},
 {id:'hk_sneak',e:'🥷',n:LL('Kirkkohiiri','Church mouse'),d:LL('Livahda kirkkoon Pahlavin lähellä ilman, että hän huomaa.','Slip into the church near Pahlav without him noticing.'),t:'s',c:()=>(S.hk?.snk|0)>=1}]);

// ---------- Kirkko: piirto ----------
const HK_PASTOR={skin:'#e8bfa0',hair:'#8a8a90',hs:2,shirt:'#1c1c24',pants:'#1c1c24',hat:null},HK_KANT={skin:'#e0b08a',hair:'#3a2a1a',hs:0,shirt:'#5a4a6a',pants:'#2a2a3a',acc:'beard'},HK_AAMU={skin:'#d9a878',hair:'#2b1d0e',hs:5,shirt:'#f4efe0',pants:'#6a8a6a',hat:null};
function hkBgKirkko(g){g.fillStyle='#d9cfb4';g.fillRect(0,0,W,176);g.fillStyle='rgba(0,0,0,.07)';for(let x=0;x<W;x+=22)g.fillRect(x,0,2,176);
 g.fillStyle='#5a4a3a';g.fillRect(0,168,W,10);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,168,W,2);
 for(let j=0;j<10;j++){g.fillStyle=j%2?'#8a6a46':'#7e6040';g.fillRect(0,178+j*35,W,35)}g.fillStyle='rgba(0,0,0,.14)';for(let x=0;x<W;x+=70)for(let j=0;j<10;j++)g.fillRect(x+((j*29)%70),178+j*35,2,35);
 const pal=['#c0392b','#e6b83a','#2f6fb5','#3a8a4a','#9a4ab0'];[90,230,570,710].forEach((x,k)=>{g.fillStyle='#3a2a20';g.fillRect(x-4,34,58,98);g.fillStyle='#23305a';g.fillRect(x,38,50,90);g.beginPath();g.arc(x+25,38,25,Math.PI,0);g.fill();
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){g.fillStyle=pal[(i+j+k)%5];g.fillRect(x+2+j*16,52+i*15,14,13)}g.fillStyle='#3a2a20';g.fillRect(x+24,24,3,104);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,38,10,90)});
 g.fillStyle='#e6c24a';g.fillRect(396,30,8,66);g.fillRect(380,48,40,8);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(396,30,3,66);
 g.fillStyle='#7a1f2a';g.fillRect(366,178,68,342);g.fillStyle='#caa24a';g.fillRect(366,178,3,342);g.fillRect(431,178,3,342);g.fillStyle='rgba(0,0,0,.12)';for(let y=190;y<520;y+=24)g.fillRect(369,y,62,2);
 g.fillStyle='#16101c';g.fillRect(0,503,W,17);g.fillStyle='#6a4a2a';g.fillRect(352,490,96,30);g.fillStyle='#8a5a34';g.fillRect(358,494,84,26);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(400,494,42,26);txt(g,LL('ULOS','EXIT'),400,486,'700 9px system-ui','#ffcf6a')}
const hkKkPew=g=>{g.fillStyle='rgba(0,0,0,.25)';ell(g,90,32,92,5);g.fillStyle='#4a2f18';g.fillRect(6,26,5,8);g.fillRect(169,26,5,8);g.fillStyle='#7a5230';g.fillRect(2,18,176,8);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(2,18,176,2);g.fillStyle='#5a3a20';g.fillRect(2,2,176,14);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(2,13,176,3);g.fillStyle='#6a4426';for(let x=14;x<176;x+=30)g.fillRect(x,4,2,10)};
const hkKkAltar=g=>{g.fillStyle='rgba(0,0,0,.25)';ell(g,60,60,62,5);g.fillStyle='#8a8478';g.fillRect(8,42,104,14);g.fillStyle='#e8e2d4';g.fillRect(14,20,92,26);g.fillStyle='#c0392b';g.fillRect(14,20,92,5);g.fillStyle='#caa24a';g.fillRect(14,25,92,2);
 g.fillStyle='#caa24a';g.fillRect(28,8,3,14);g.fillRect(89,8,3,14);g.fillRect(25,20,9,3);g.fillRect(86,20,9,3);g.fillStyle='#f4efe0';g.fillRect(28,2,3,7);g.fillRect(89,2,3,7);
 g.fillStyle='#e6c24a';g.fillRect(58,0,4,22);g.fillRect(52,6,16,4)};
const hkKkOrgan=g=>{g.fillStyle='rgba(0,0,0,.25)';ell(g,65,104,66,5);g.fillStyle='#4a2f18';g.fillRect(6,40,118,62);g.fillStyle='#5a3a20';g.fillRect(10,44,110,54);
 for(let i=0;i<11;i++){const h=34+((i*7)%5)*5+(i>5?(10-i)*3:i*3);g.fillStyle=i%2?'#d8c48a':'#e6d49a';g.fillRect(12+i*10,40-h*.55,8,h*.55+4);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(14+i*10,44-h*.4,4,5)}
 g.fillStyle='#f4efe0';g.fillRect(16,70,98,14);g.fillStyle='#1a1a22';for(let i=0;i<14;i++)g.fillRect(20+i*7,70,3,8);g.fillStyle='#3a2410';g.fillRect(10,84,110,5)};
const hkKkCandle=g=>{g.fillStyle='rgba(0,0,0,.25)';ell(g,30,64,28,4);g.fillStyle='#3a3a44';g.fillRect(26,22,4,40);g.fillRect(8,60,44,4);g.fillStyle='#4a4a54';g.fillRect(8,24,44,6);
 [[12,12],[24,10],[36,12],[46,14],[18,18],[30,16]].forEach(([x,y],i)=>{g.fillStyle='#f4efe0';g.fillRect(x,y+4,5,12);g.fillStyle='#ffd84a';g.fillRect(x+1.5,y,2,4)})};
const SI_KIRKKO={n:LL('⛪ Kirkko','⛪ Church'),b:[30,770,200,492],start:[400,455],hi:[LL('Kirkko. Täällä saa olla hiljaa.','Church. Here you\'re allowed to be quiet.'),LL('Kirkon ovi narisee kohteliaasti.','The church door creaks politely.'),LL('Löysit kylän pienen puukirkon. Ilma tuoksuu vahalta ja vanhalta puulta, ja jostain kuuluu urkujen matala huminan sävel. Kukaan ei kysy, mitä soitat – täällä kysytään vain, jaksatko.','You found the village\'s small wooden church. The air smells of wax and old wood, and from somewhere comes the low hum of an organ. Nobody asks what you play – here they only ask whether you\'re coping.')],
 blocks:[[124,296,172,22],[124,376,172,22],[504,296,172,22],[504,376,172,22],[344,196,112,20],[644,190,122,20],[64,236,52,22]],
 fur:[{k:'p1',x:120,y:286,w:180,h:36,sy:322,fn:hkKkPew},{k:'p2',x:120,y:366,w:180,h:36,sy:402,fn:hkKkPew},{k:'p3',x:500,y:286,w:180,h:36,sy:322,fn:hkKkPew},{k:'p4',x:500,y:366,w:180,h:36,sy:402,fn:hkKkPew},
  {k:'al',x:340,y:150,w:120,h:64,sy:214,fn:hkKkAltar},{k:'or',x:635,y:100,w:130,h:110,sy:206,fn:hkKkOrgan},{k:'ca',x:62,y:190,w:60,h:70,sy:258,fn:hkKkCandle}],
 npcs:()=>[{x:262,y:230,L:HK_PASTOR},{x:690,y:224,L:HK_KANT},{x:590,y:356,L:Object.assign(mkLook(),{hat:null})}],bg:hkBgKirkko,vig:1,
 spots:()=>[{x:400,y:240,n:LL('Alttari','Altar'),e:'🙏',fn:hkPrayMenu},{x:92,y:284,n:LL('Kynttilät','Candles'),e:'🕯️',fn:hkCandleMenu},{x:262,y:258,n:HK_WHO.li,e:'⛪',fn:hkPastor},{x:690,y:252,n:HK_WHO.to,e:'🎹',fn:hkKantori},
  {x:214,y:346,n:LL('Penkki','Pew'),e:'🪑',fn:hkSit},{x:166,y:252,n:LL('Värilasi-ikkuna','Stained glass'),e:'🪟',fn:hkGlass},{x:520,y:252,n:LL('Kolehtihaarukka','Collection plate'),e:'🪙',fn:hkKolehti},{x:650,y:342,n:LL('Kirkon kissa','Church cat'),e:'🐈',fn:hkCat},{x:400,y:480,n:LL('Ulos','Exit'),e:'🚪',fn:sisaExit}],ents:hkKkEnts,
 lit(g,t){const rf=SETTINGS.reduceFx;
  // kynttilöiden ja alttarikynttilöiden lepattava loiste (jokaisella oma tahtinsa)
  [[92,214],[400,166]].forEach(([x,y],i)=>siLamp(g,x,y,i?110:70,'rgba(255,190,90,.5)',.5+Math.sin(t*9+i)*.05+Math.sin(t*23+i*3)*.04));
  [[76.5,202],[88.5,200],[100.5,202],[110.5,204],[82.5,208],[94.5,206],[369.5,148],[430.5,148]].forEach(([x,y],i)=>siLamp(g,x,y,16,'rgba(255,200,90,.7)',.45+Math.sin(t*(14+i*1.7)+i*2)*.2+Math.sin(t*31+i)*.08));
  // värilasien valokeilat lattialle + lepattavat pölyhiukkaset keilassa
  [90,230,570,710].forEach((x,i)=>{const a=.5+Math.sin(t*.5+i)*.08;siLamp(g,x+25,200,120,['rgba(200,80,80,.22)','rgba(230,190,60,.22)','rgba(60,120,200,.22)','rgba(90,170,90,.22)'][i],a);
   g.globalAlpha=.55+Math.sin(t*.5+i)*.1;g.drawImage(siCache('kb'+i,170,320,q=>{const gr=q.createLinearGradient(0,0,0,320),c=['200,80,80','230,190,60','60,120,200','90,170,90'][i];gr.addColorStop(0,'rgba('+c+',.34)');gr.addColorStop(1,'rgba('+c+',0)');q.fillStyle=gr;poly(q,[0,0,50,0,125,320,70,320])}),x,132);
   if(!rf)for(let k=0;k<3;k++){const p=(t*.045+i*.31+k*.33)%1;g.globalAlpha=.5*Math.sin(p*Math.PI);g.fillStyle='#fff';g.fillRect(x+22+p*72+Math.sin(t*.7+k+i)*7,138+p*260,1.6,1.6)}});g.globalAlpha=1}};
// Kirkon elämää: kissa nukkuu takapenkillä, kynttilän liekit lepattavat, urkurin jalka tahdittaa
function hkKkEnts(E,g,t){
 E.push({y:323,d:()=>{const br=Math.sin(t*1.6)*.8;g.fillStyle='#d8883a';ell(g,652,308+br*.3,13,5+br*.5);g.beginPath();g.arc(662,303,5,0,7);g.fill();poly(g,[659,299,660,293,663,298]);poly(g,[664,298,667,294,667,300]);
  g.fillStyle='#b8682a';g.fillRect(645,303,2,4);g.fillRect(651,302,2,4);g.strokeStyle='#d8883a';g.lineWidth=2.2;g.beginPath();g.moveTo(640,310);g.quadraticCurveTo(630,306+Math.sin(t*.8)*2,634,300+(Math.sin(t*.35)>.93?4:0));g.stroke();
  if(Math.sin(t*.45)>.2){const z=(t*.6)%1;g.globalAlpha=1-z;txt(g,'z',670+z*8,292-z*14,'700 10px system-ui','#fff');g.globalAlpha=1}}});
 E.push({y:259,d:()=>{[[76.5,206],[88.5,204],[100.5,206],[110.5,208],[82.5,212],[94.5,210]].forEach(([x,y],i)=>{const f=Math.sin(t*(14+i*1.7)+i*2)*1.4;g.fillStyle='#ff9a2e';poly(g,[x-1.6,y,x+f*.4,y-5-Math.abs(f),x+1.6,y]);g.fillStyle='#ffe07a';poly(g,[x-.8,y,x+f*.3,y-3,x+.8,y])})}});
 // K12: alttarikynttilöiden liekit (kynttilän kärki on altarin spriten (28|89, 2) = maailmassa y 152)
 E.push({y:215,d:()=>{[369.5,430.5].forEach((x,i)=>{const f=Math.sin(t*(12+i*2.3)+i*3)*1.2,y=152;g.fillStyle='#ff9a2e';poly(g,[x-1.7,y,x+f*.4,y-6-Math.abs(f),x+1.7,y]);g.fillStyle='#ffe07a';poly(g,[x-.9,y,x+f*.3,y-3.5,x+.9,y])})}});
 E.push({y:207,d:()=>{const k=Math.max(0,Math.sin(t*2.3))*3;g.fillStyle='#16101c';g.fillRect(654,206+k*.3,6,3);g.fillStyle='#3a2410';g.fillRect(668,206,6,3)}})}

// ---------- Kirkko: toiminnot ----------
const HK_PRAY=[LL('Polvistut penkkiin ja annat ajatusten laskeutua. Hetken päästä bassotkin hiljenevät pään sisällä.','You kneel at the pew and let your thoughts settle. After a while even the basslines in your head go quiet.'),LL('Suljet silmät. Takaraivossa pyörinyt kick-silmukka hidastuu, ja jäljelle jää vain kynttilöiden tasainen, lämmin hiljaisuus.','You close your eyes. The kick loop spinning at the back of your head slows down, leaving only the steady, warm silence of the candles.'),LL('Sanot hiljaa ääneen sen, mitä et ole kehdannut sanoa kenellekään. Kirkko ei vastaa, mutta se ei myöskään keskeytä.','You quietly say out loud what you haven\'t dared tell anyone. The church doesn\'t answer, but it doesn\'t interrupt either.')];
function hkPrayMenu(){const h=hkS();openDlg({title:LL('🙏 Alttari','🙏 Altar'),text:LL('Alttarin yllä kimaltaa ristin kulta. Syntiä: <b>','The gold of the cross glimmers above the altar. Sin: <b>')+hkSyn()+'</b> ('+hkLabel()+').',opts:[{t:LL('🙏 Rukoile hiljaa','🙏 Pray quietly'),sub:hkW().pray?LL('Toinen kerta samalla viikolla: pienempi vaikutus','Second time in a week: smaller effect'):LL('Synti −12, uupumus −8 · vie hetken, energia −3','Sin −12, burnout −8 · takes a moment, energy −3'),fn:hkPray},CLOSE]});void h}
function hkPray(){const h=hkS(),first=hkOnce('pray'),d=hkRed(first?12:4),sOld=S.stress;hkSt(first?-8:-3);hkEn(-3);h.pr++;fx13('bell',.6);hkW().kk=1;hkBoth();
 let x=rnd(HK_PRAY);if(!first)x+=LL(' Pastori vilkaisee sinua ystävällisesti: tällä viikolla olet jo ollut täällä.',' The pastor glances at you kindly: you\'ve already been here this week.');
 let ex=LL('Synti −'+Math.round(d)+', uupumus −'+(sOld-S.stress)+', energia −3.','Sin −'+Math.round(d)+', burnout −'+(sOld-S.stress)+', energy −3.');
 if(Math.random()<.2){try{caRep(-1)}catch(e){}x+=LL('<br><br>Ikkunan ulkopuolella kulkee skenekavereita. Yksi pysähtyy: "Hei, tuo on se suomisaundi-tyyppi – kirkossa!" Toinen vastaa: "Sielläkin on hyvä akustiikka." Maine −1.','<br><br>Scene friends are walking past outside the window. One stops: "Hey, that\'s the suomisaundi guy – in church!" Another replies: "The acoustics are good there too." Fame −1.')}
 log('good',LL('🙏 Rukoilit hiljaa kirkossa. Mieli kevenee (synti −'+Math.round(d)+').','🙏 You prayed quietly in the church. Your mind lightens (sin −'+Math.round(d)+').'));save();emit('henki',{what:'pray'});hkSayS(LL('🙏 Rukous','🙏 Prayer'),x,ex)}
function hkCandleMenu(){const w=hkW(),n=w.cd|0;openDlg({title:LL('🕯️ Kynttilät','🕯️ Candles'),text:LL('Kynttilätelineessä palaa pieni liekkimeri. Jokaisen takana on joku ajatus, jota ei sanota ääneen.','A little sea of flames burns in the candle stand. Behind each one is a thought that isn\'t said out loud.'),opts:[{t:LL('🕯️ Sytytä kynttilä','🕯️ Light a candle'),sub:n>=3?LL('Kolme kynttilää viikossa riittää','Three candles a week is enough'):LL('2 € · synti −3, inspiraatio +3 ('+n+'/3 tällä viikolla)','2 € · sin −3, inspiration +3 ('+n+'/3 this week)'),dis:n>=3||S.money<2,fn:hkCandle},CLOSE]})}
function hkCandle(){const w=hkW();if((w.cd|0)>=3||S.money<2)return;w.cd=(w.cd|0)+1;S.money-=2;fx13('fire');hkS().cd++;hkW().kk=1;hkBoth();const d=hkRed(3);S.insp=cl(S.insp+3);save();
 hkSayS(LL('🕯️ Kynttilä','🕯️ Candle'),rnd([LL('Sytytät kynttilän. Liekki värähtää kuin pieni sinipuoli, vakiintuu ja alkaa palaa tasaisesti.','You light a candle. The flame flickers like a tiny blue-white spark, settles and starts to burn steadily.'),LL('Kynttilän valo heijastuu alttarin kullasta. Joku takarivissä niiskaisee, ja tuntuu että kaikilla on jokin oma tarinansa.','The candlelight reflects off the altar gold. Someone in the back row sniffles, and it feels like everybody has a story of their own.')]),LL('Synti −'+Math.round(d)+', inspiraatio +3, raha −2 €.','Sin −'+Math.round(d)+', inspiration +3, money −2 €.'))}
function hkSit(){const h=hkS();if(!hkOnce('sit'))return hkSayS(LL('🪑 Penkki','🪑 Pew'),LL('Istut taas penkille, mutta tänään olet jo hiljentynyt tarpeeksi. Pehmeä hiljaisuus pysyy silti mukanasi.','You sit on the pew again, but you\'ve already quieted down enough today. The soft silence stays with you anyway.'),'');
 hkW().kk=1;hkBoth();hkEn(4);hkSt(-3);const d=hkRed(1);save();hkSayS(LL('🪑 Penkki','🪑 Pew'),LL('Istut keskelle penkkiä ja annat korvien tottua hiljaisuuteen. Kirkko huminaa, kuin se hengittäisi omaa matalaa bassoaan.','You sit in the middle of the pew and let your ears get used to the silence. The church hums as if breathing its own low bass.'),LL('Energia +4, uupumus −3, synti −'+Math.round(d)+'.','Energy +4, burnout −3, sin −'+Math.round(d)+'.'));void h}
// K12: Linnea puhuttelee pelaajaa ja muistaa aiemmat käynnit (rippi, konsertti, Pahlavin kuva, tauot). Muisti: h.lv = viimeisin käyntiviikko pastorilla, h.lcw = viimeisin muistettu aihe.
function hkLinLine(){if(!S)return'';const h=hkS(),N=siRawN()?esc(siRawN()):'',gap=h.lv>0?S.week-h.lv:0,first=!h.lv,lines=[];h.lv=S.week;
 if(first)lines.push([1,LL('"Tervetuloa'+(N?', '+N:'')+'. Tässä talossa ei kysytä, mitä soitat."','"Welcome'+(N?', '+N:'')+'. In this house nobody asks what you play."')]);
 if(gap>=8)lines.push([2,LL('"'+(N?N+'. ':'')+'Kauan sitten, '+gap+' viikkoa. Kynttilät ovat palaneet ilman sinua, mutta eivät ole pahoittaneet mieltään."','"'+(N?N+'. ':'')+'It\'s been a long time, '+gap+' weeks. The candles have burned without you, but they haven\'t taken offence."')]);
 if(h.cf>0&&S.week-h.lastCf<=3&&h.lastCf>0)lines.push([3,LL('"Viimeksi puhuimme viikolla '+h.lastCf+'. Mieli on kai vähän kevyempi?"','"We last talked in week '+h.lastCf+'. The mind is a little lighter, I hope?"')]);
 if(h.cn>0&&S.week-h.lastCn<=6&&h.lastCn>0)lines.push([4,LL('"Kuoro puhuu vieläkin konsertistasi. Altto on pyytänyt nuottia, vaikka siinä ei ole nuotteja."','"The choir still talks about your concert. The alto has asked for the score, though there isn\'t one."')]);
 if(h.ph>0&&!h.pd)lines.push([5,LL('Linnea nostaa kulmaansa: "Kuulin, että herra Fart kuvasi sinut ovellamme. Ovi ei ole syyllinen. Kuva oli ihan hyvä."','Linnea raises an eyebrow: "I heard Mr. Fart photographed you at our door. The door isn\'t guilty. The photo was rather good."')]);
 if(h.syn>=60)lines.push([6,LL('Hän katsoo sinua pitkään. "'+(N?N+', ':'')+'kannat paljon. Sitä ei tarvitse kantaa yksin."','She looks at you for a long moment. "'+(N?N+', ':'')+'you\'re carrying a lot. You don\'t have to carry it alone."')]);
 if(!lines.length&&N&&(S.week+h.lcw)%2===0)lines.push([7,LL('"Hei, '+N+'. Kahvia on, jos aika riittää."','"Hello, '+N+'. There\'s coffee, if you have time."')]);
 // sama aihe ei toistu peräkkäin
 const pick=lines.find(x=>x[0]!==h.lcw)||lines[0];if(!pick)return'';h.lcw=pick[0];return'<br><br><i>'+pick[1]+'</i>'}
function hkPvPc(){const N=siRawN()?esc(siRawN()):'';if(!N)return'';return'<br><br>'+rnd([LL('"Hei, '+N+'! Seis, älä liiku, valo on just hyvä."','"Hey, '+N+'! Freeze, don\'t move, the light is just right."'),LL('"'+N+', hymyile vähän katuvasti. Ei, vähän vähemmän."','"'+N+', smile a little repentantly. No, a bit less."')])}
const HK_PTALK=[LL('"Täällä ei kysytä, mitä soitat. Kysytään vain, jaksatko." Pastori Linnea hymyilee.','"Here we don\'t ask what you play. We only ask whether you\'re coping." Pastor Linnea smiles.'),LL('"Minulle kerrottiin, että metsässä soi jumputus, josta tulee hyvä mieli. Samaa tässäkin talossa yritetään, tosin kolmella sointuasteella."','"I\'ve been told there\'s a thumping in the forest that makes people feel good. This house tries the same thing, though with three chord degrees."'),LL('"Syntiä on ehkä vähemmän kuin luulet. Mutta jos se painaa, sen saa laskea tähän pöydälle."','"There may be less sin than you think. But if it weighs on you, you can lay it down on this table."')];
function hkPastor(){const h=hkS(),can=S.week-h.lastCf>=4||!h.cf;
 openDlg({title:ic14('church','⛪')+' '+HK_WHO.li,text:LL('Pastori Linnea istuu etupenkissä villapaita päällä ja tarkistaa sunnuntain virsiä. Hän katsoo sinua lämpimästi. Syntiä: <b>','Pastor Linnea sits in the front pew in a woollen cardigan, checking Sunday\'s hymns. She looks at you warmly. Sin: <b>')+hkSyn()+'</b> ('+hkLabel()+').'+hkLinLine()+hkFrTxt('li'),opts:[
  {t:LL('💬 Juttele','💬 Chat'),sub:hkW().pa?LL('Juteltu jo tällä viikolla','Already chatted this week'):LL('Synti −5, inspiraatio +4 · kerran viikossa','Sin −5, inspiration +4 · once a week'),dis:!!hkW().pa,fn:hkPastorTalk},
  {t:LL('🕊️ Ripittäydy','🕊️ Confess'),sub:hkSyn()<8?LL('Ei juuri mitään tunnustettavaa','Hardly anything to confess'):can?LL('Synti −35, uupumus −10 · koko viikko menee, energia −5','Sin −35, burnout −10 · takes the whole week, energy −5'):LL('Edellisestä ripistä alle 4 viikkoa','Less than 4 weeks since the last confession'),dis:hkSyn()<8||!can,fn:hkConfess},
  {t:LL('☕ Kirkkokahvit','☕ Church coffee'),sub:hkFl('li')<2?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[2]:hkW().kv?LL('Juotu jo tällä viikolla','Already had some this week'):LL('Ilmainen · energia +4, uupumus −4, synti −3','Free · energy +4, burnout −4, sin −3'),dis:hkFl('li')<2||!!hkW().kv,fn:hkKahvit},
  {t:LL('🕯️ Pyydä siunaus keikalle','🕯️ Ask for a blessing for a gig'),sub:hkFl('li')<3?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[3]:hkS().bless>=S.week?LL('Siunaus on jo voimassa','The blessing is already active'):LL('Seuraavan setin esitys +3 % · voimassa tämän ja ensi viikon','Next set\'s performance +3 % · valid this week and next'),dis:hkFl('li')<3||hkS().bless>=S.week,fn:hkBless},CLOSE]})}
const HK_PWIN=[LL('"Talvella kirkko on parasta: kynttilät palavat, ikkunat huurtuvat, ja urut kuulostavat siltä kuin ne soittaisivat itseään lämpimiksi."','"The church is best in winter: the candles burn, the windows fog up, and the organ sounds like it\'s warming itself up."'),LL('"Joulun alla tänne tulee ihmisiä, jotka eivät ole käyneet vuoteen. Silloin minä en kysy mitään, vaan tarjoan kahvia."','"Before Christmas people come here who haven\'t been in a year. Then I don\'t ask anything, I just offer coffee."')];
function hkPastorTalk(){if(!hkOnce('pa'))return;hkW().kk=1;hkBoth();const d=hkRed(5);S.insp=cl(S.insp+4);hkFr('li',2);save();hkSayS('⛪ '+HK_WHO.li,rnd(hkSeason()===3?HK_PTALK.concat(HK_PWIN):HK_PTALK),LL('Synti −'+Math.round(d)+', inspiraatio +4, ystävyys +2.','Sin −'+Math.round(d)+', inspiration +4, friendship +2.'))}
function hkKahvit(){if(hkFl('li')<2||!hkOnce('kv'))return;hkW().kk=1;hkBoth();hkEn(4);hkSt(-4);const d=hkRed(3);hkFr('li',2);let of=null;if(Math.random()<.3&&S.tracks.length&&typeof caOffer==='function'){try{of=caOffer()}catch(e){}}
 save();hkSayS(LL('☕ Kirkkokahvit','☕ Church coffee'),LL('Linnea kaataa kahvit sakristian pöydälle ja tuo lautaselle pullaa, jonka kyljessä on kynttilänvahan jälkiä. Kirkkokuoron sopraano kertoo, että hänen pojanpoikansa tekee "sellaista tunkkaavaa elektroa". Linnea hymyilee: "Kuuntelen kaikkea, jos se on tehty kuuntelemalla."'+(of?'<br><br>Kuoron altto on tuttu järjestäjä ja kuiskaa nimen: <b>'+esc(of.n)+'</b>, viikolla '+of.w+'.':''),'Linnea pours the coffee on the sacristy table and brings a plate of buns with candle wax marks on the side. The church choir\'s soprano says her grandson makes "that kind of musty electro". Linnea smiles: "I listen to everything, as long as it\'s made by listening."'+(of?'<br><br>The choir\'s alto is a promoter you know and whispers a name: <b>'+esc(of.n)+'</b>, week '+of.w+'.':'')),LL('Energia +4, uupumus −4, synti −'+Math.round(d)+', ystävyys +2.','Energy +4, burnout −4, sin −'+Math.round(d)+', friendship +2.'),null,'linnea')}
function hkBless(){const h=hkS();if(hkFl('li')<3||h.bless>=S.week)return;h.bless=S.week+1;h.bn++;hkFr('li',2);hkW().kk=1;hkBoth();save();
 hkSayS(LL('🕯️ Siunaus','🕯️ Blessing'),LL('Linnea laskee kätensä olallesi ja sanoo hiljaa: "Soita niin kuin kuuntelisit. Muu hoituu." Kirkon kynttilät huojahtavat, vaikka ovi on kiinni. Tuntuu, että ensi esiintymisen bassot osuvat kohdalleen.','Linnea rests her hand on your shoulder and says quietly: "Play as if you were listening. The rest will sort itself out." The church candles sway even though the door is shut. It feels like the bass at your next performance will land just right.'),LL('Seuraava DJ-setti (tämä tai ensi viikko): esitys +3 %. Ystävyys +2.','Next DJ set (this week or next): performance +3 %. Friendship +2.'),null,'linnea')}
function hkConfess(){const h=hkS();if(h.syn<8||(h.cf&&S.week-h.lastCf<4))return;const d=hkRed(35);hkSt(-10);hkEn(-5);h.cf++;h.lastCf=S.week;hkW().kk=1;hkBoth();hkFr('li',3);
 log('good',LL('🕊️ Ripitit koko sydämesi pastori Linnealle. Synti −'+Math.round(d)+'.','🕊️ You confessed your whole heart to Pastor Linnea. Sin −'+Math.round(d)+'.'));emit('henki',{what:'confess'});
 nextWeek();hkS().lastCf=S.week;save();
 hkSayS(LL('🕊️ Rippi','🕊️ Confession'),LL('Linnea kuuntelee loppuun asti, ei säpsähdä kertaakaan ja sanoo vain: "Tuo oli kaikki. Nyt saa mennä keveämmin." Keskustelu venyi, ja ilta vaihtui toiseksi illaksi: viikko vierähti.','Linnea listens to the very end, doesn\'t flinch once and says only: "That was everything. Now you may go lighter." The conversation stretched on, and one evening turned into the next: a week went by.'),LL('Synti −'+Math.round(d)+', uupumus −10, energia −5. Uusi viikko alkoi.','Sin −'+Math.round(d)+', burnout −10, energy −5. A new week began.'))}
function hkKantori(){const n=S.week-hkS().lastCn;
 openDlg({title:'🎹 '+HK_WHO.to,text:LL('Kanttori Toivo istuu urkujen ääressä ja pitää pitkää pohjasävelnuottia. Kirkko soi kuin yksi iso reverb.','Cantor Toivo sits at the organ holding a long drone note. The church rings like one big reverb.')+hkFrTxt('to'),opts:[
  {t:LL('🎶 Kuuntele urkuja','🎶 Listen to the organ'),sub:hkW().org?LL('Kuunneltu jo tällä viikolla','Already listened this week'):LL('Inspiraatio +12, tuotantotaito +4, synti −2 · energia −2','Inspiration +12, production skill +4, sin −2 · energy −2'),dis:!!hkW().org,fn:hkOrgan},
  {t:LL('💬 Kysy akustiikasta','💬 Ask about acoustics'),sub:LL('Kerran viikossa · inspiraatio +3','Once a week · inspiration +3'),dis:!!hkW().kq,fn:hkKantTalk},
  {t:LL('🎼 Kirkkokonsertti','🎼 Church concert'),sub:S.tracks.length<2?LL('Tarvitset vähintään 2 biisiä','You need at least 2 tracks'):hkS().cn&&n<6?LL('Seuraava konsertti viikon '+(hkS().lastCn+6)+' jälkeen','Next concert after week '+(hkS().lastCn+6)):LL('Ambient-setti · palkkio, fanit, synti −8 · energia −10, vie viikon','Ambient set · payout, fans, sin −8 · energy −10, takes a week'),dis:S.tracks.length<2||(hkS().cn>0&&n<6)||S.energy<12,fn:hkConcert},
  {t:LL('🎵 Sointuvinkki','🎵 Chord tip'),sub:hkFl('to')<2?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[2]:hkW().sv?LL('Saatu jo tällä viikolla','Already got one this week'):LL('Tuotantotaito +6 · kerran viikossa','Production skill +6 · once a week'),dis:hkFl('to')<2||!!hkW().sv,fn:hkSointu},
  {t:LL('🎹 Soita urkuja yhdessä','🎹 Play the organ together'),sub:hkFl('to')<3?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[3]:hkS().lastDuet&&S.week-hkS().lastDuet<4?LL('Seuraava duetto viikon '+(hkS().lastDuet+4)+' jälkeen','Next duet after week '+(hkS().lastDuet+4)):LL('Inspiraatio +20, tuotantotaito +8, synti −3 · energia −5','Inspiration +20, production skill +8, sin −3 · energy −5'),dis:hkFl('to')<3||(hkS().lastDuet>0&&S.week-hkS().lastDuet<4)||S.energy<5,fn:hkDuet},CLOSE]})}
function hkSointu(){if(hkFl('to')<2||!hkOnce('sv'))return;try{caXp('prod',6)}catch(e){}hkFr('to',2);save();
 hkSayS(LL('🎵 Sointuvinkki','🎵 Chord tip'),rnd([LL('Toivo painaa kaksi koskettinta ja pitää kolmatta vain ajatuksessa. "Älä soita kolmatta. Anna kuulijan lisätä se itse. Siitä biisi tulee hänen omansa."','Toivo presses two keys and holds the third only in thought. "Don\'t play the third. Let the listener add it themselves. That\'s how the track becomes theirs."'),LL('Toivo näyttää, miten sointu kääntyy: sama kolmisointu, eri pohjasävel. "Pidä basso paikallaan ja muuta kaikki muu. Kuulostaa uudelta, vaikka on vanhaa."','Toivo shows how a chord inverts: same triad, different bass note. "Keep the bass in place and change everything else. It sounds new even though it\'s old."'),LL('"Ennen kuin lisäät toisen äänen, kuuntele, mitä ensimmäinen vielä haluaa kertoa."','"Before you add a second sound, listen to what the first one still wants to say."')]),LL('Tuotantotaito +6, ystävyys +2.','Production skill +6, friendship +2.'),null,'toivo')}
function hkDuet(){const h=hkS();if(hkFl('to')<3||(h.lastDuet>0&&S.week-h.lastDuet<4)||S.energy<5)return;h.lastDuet=S.week;hkEn(-5);S.insp=cl(S.insp+20);try{caXp('prod',8)}catch(e){}const d=hkRed(3);hkFr('to',3);hkW().kk=1;hkBoth();save();
 hkSayS(LL('🎹 Duetto','🎹 Duet'),LL('Toivo siirtyy penkillä sivuun ja nyökkää toiselle manuaalille. Hän pitää pohjasävelen, sinä rakennat sen päälle hitaasti nousevan melodian. Kirkon kaiku nielee kaiken kahdeksi sekunniksi ja palauttaa sen kauniimpana. Kun viimeinen sävel haihtuu, kumpikaan ei sano mitään pitkään aikaan.','Toivo shifts aside on the bench and nods at the second manual. He holds the drone, and you build a slowly rising melody on top. The church echo swallows everything for two seconds and returns it more beautiful. When the last note fades, neither of you says anything for a long time.'),LL('Inspiraatio +20, tuotantotaito +8, synti −'+Math.round(d)+', energia −5, ystävyys +3.','Inspiration +20, production skill +8, sin −'+Math.round(d)+', energy −5, friendship +3.'),null,'toivo')}
function hkOrgan(){if(!hkOnce('org'))return;const h=hkS();h.org++;hkFr('to',2);hkW().kk=1;hkBoth();S.insp=cl(S.insp+12);try{caXp('prod',4)}catch(e){}hkEn(-2);const d=hkRed(2);save();emit('henki',{what:'organ'});
 hkSayS(LL('🎶 Urut','🎶 Organ'),LL('"Pidän pohjasävelen auki. Pitkä pedaalinuotti – siitä kaikki alkaa." Matala urkupisteääni täyttää kirkon, ja pää täyttyy pad- ja bassoideoista, jotka tuntuvat melkein liian isoilta mahtumaan läppärille.','"I keep the drone open. A long pedal note – that\'s where everything begins." A low organ pedal tone fills the church, and your head fills with pad and bass ideas that feel almost too big to fit on a laptop.'),LL('Inspiraatio +12, tuotantotaito +4, synti −'+Math.round(d)+', energia −2.','Inspiration +12, production skill +4, sin −'+Math.round(d)+', energy −2.'))}
function hkKantTalk(){if(!hkOnce('kq'))return;S.insp=cl(S.insp+3);hkFr('to',1);save();hkSayS('🎹 '+HK_WHO.to,rnd([LL('"Tämä talo kaikuu seitsemän sekuntia. Jokainen sointu ehtii ajatella itsensä kahdesti."','"This house echoes for seven seconds. Every chord has time to think itself over twice."'),LL('"Pedaalinuotti on hitain basso, jonka tiedän. Se ei jumputa, se asuu."','"A pedal note is the slowest bass I know. It doesn\'t thump, it lives."'),LL('"Moni tulee tänne vain kuuntelemaan akustiikkaa. En pahastu. Akustiikka on rukous sekin."','"Many come here just to listen to the acoustics. I don\'t mind. Acoustics is a kind of prayer too."')]),LL('Inspiraatio +3.','Inspiration +3.'))}
function hkConcert(){const h=hkS();if(S.tracks.length<2||(h.cn&&S.week-h.lastCn<6)||S.energy<12)return;const q=typeof topAvg==='function'?topAvg():40,pay=Math.round(40+q*.8);
 S.money+=pay;let fans=0;try{fans=caFans(Math.round(6+q/8))}catch(e){}hkEn(-10);hkSt(-4);const d=hkRed(8);try{caRep(1)}catch(e){}h.cn++;h.lastCn=S.week;hkW().kk=1;hkBoth();hkFr('to',3);
 let x=LL('Soitat kirkossa ambient-setin: pitkiä padeja, hidasta bassoa ja kaikua, joka kantaa sointuja seitsemän sekuntia. Yleisö istuu penkeissä aivan hiljaa, ja lopuksi joku sanoo: "Kiitos."','You play an ambient set in the church: long pads, slow bass and an echo that carries the chords for seven seconds. The audience sits in the pews completely silent, and at the end someone says: "Thank you."');
 if(Math.random()<.25){try{caRep(-1)}catch(e){}x+=LL(' Pari skenekaveria kuiskii takarivissä, että hienoa, mutta onko tämä enää suomisaundia. Maine −1 (ja +1 konsertista).',' A couple of scene friends whisper in the back row that it\'s lovely, but is this even suomisaundi any more. Fame −1 (and +1 from the concert).')}
 log('good',LL('🎼 Kirkkokonsertti: +'+pay+' €, +'+fans+' fania, synti −'+Math.round(d)+'.','🎼 Church concert: +'+pay+' €, +'+fans+' fans, sin −'+Math.round(d)+'.'));emit('henki',{what:'concert'});
 nextWeek();hkS().lastCn=S.week;save();hkSayS(LL('🎼 Kirkkokonsertti','🎼 Church concert'),x,LL('Palkkio +'+pay+' €, fanit +'+fans+', synti −'+Math.round(d)+', energia −10. Konsertti vei viikon.','Payout +'+pay+' €, fans +'+fans+', sin −'+Math.round(d)+', energy −10. The concert took a week.'))}

// ---------- K11: kirkon ja joogan pienet hetket (kukin kerran viikossa, pienet palkinnot) ----------
const HK_GL=[LL('Ensimmäisessä ikkunassa mies seisoo myrskyssä ja soittaa pientä torvea. Taustalla meri nousee ja laskee kuin basso. Alla lukee: "Hän ei lopettanut."','In the first window a man stands in a storm playing a small horn. In the background the sea rises and falls like a bassline. Below it reads: "He did not stop."'),
 LL('Toisessa ikkunassa nainen kantaa lyhtyä kolmen kyyhkysen läpi. Punainen lasi hehkuu hänen kasvoillaan. Kyyhkyset näyttävät huolestuneilta.','In the second window a woman carries a lantern through three pigeons. Red glass glows on her face. The pigeons look worried.'),
 LL('Kolmannessa ikkunassa joukko ihmisiä istuu nuotion ympärillä eikä sano mitään. Lasi on sinistä, ja jokaisen varjossa on pieni soitin.','In the third window a group sits around a campfire saying nothing. The glass is blue, and every shadow holds a small instrument.'),
 LL('Neljännessä ikkunassa metsä nousee vuoren päälle ja kaikki puut kuuntelevat samaa ääntä. Lasin alareunaan joku on raaputtanut hennon tähden.','In the fourth window a forest rises up a mountain and all the trees listen to the same sound. Someone has scratched a faint star into the bottom of the glass.')];
function hkGlass(){const k=hkS().k11,i=k.glass%HK_GL.length,first=hkOnce('gl');let ex='';
 if(first){k.glass++;hkW().kk=1;hkBoth();S.insp=cl(S.insp+3);const d=hkRed(1);save();ex=LL('Inspiraatio +3, synti −'+Math.round(d)+'.','Inspiration +3, sin −'+Math.round(d)+'.')}else ex=LL('Olet jo katsellut lasia tällä viikolla – valo on silti kaunista.','You\'ve already studied the glass this week – the light is still lovely.');
 hkSayS(LL('🪟 Värilasi-ikkuna','🪟 Stained glass'),HK_GL[first?i:(k.glass+HK_GL.length-1)%HK_GL.length],ex)}
function hkKolehti(){const w=hkW(),done=!!w.kol;openDlg({title:LL('🪙 Kolehtihaarukka','🪙 Collection plate'),text:LL('Pitkävartinen haarukka on nojallaan pylvääseen, ja sen päässä on pieni, kulunut tyyny. Kolikoiden kilinä kuulostaa pieneltä gongilta. "Anna, mitä voit. Tai mitä et." Linnea ei seuraa.','A long-handled plate leans against a pillar with a small, worn cushion at the end. The clink of coins sounds like a tiny gong. "Give what you can. Or what you can\'t." Linnea isn\'t watching.'),opts:[{t:LL('🪙 Anna 5 €','🪙 Give 5 €'),sub:done?LL('Olet jo antanut tällä viikolla','You already gave this week'):LL('5 € · synti −4, ystävyys Linneaan +1 · kerran viikossa','5 € · sin −4, friendship with Linnea +1 · once a week'),dis:done||S.money<5,fn:hkKolGive},CLOSE]})}
function hkKolGive(){if(!hkOnce('kol')||S.money<5)return;S.money-=5;hkS().k11.kol++;hkW().kk=1;hkBoth();const d=hkRed(4);hkFr('li',1);save();
 hkSayS(LL('🪙 Kolehti','🪙 Collection'),rnd([LL('Kolikko putoaa tyynylle ja jää hetkeksi kimaltamaan. Jostain takaa kuuluu hiljainen "Kiitos".','The coin lands on the cushion and glimmers for a moment. From somewhere behind you a quiet "Thank you" is heard.'),LL('Pudotat kolikot kilisten. Pastori Linnea nyökkää kaukaa, mutta ei sano mitään, ja se on juuri oikein.','You drop the coins with a clink. Pastor Linnea nods from afar but says nothing, which is exactly right.')]),LL('Raha −5 €, synti −'+Math.round(d)+', ystävyys +1.','Money −5 €, sin −'+Math.round(d)+', friendship +1.'))}
function hkCat(){const k=hkS().k11,first=hkOnce('cat');
 if(!first)return hkSayS(LL('🐈 Kirkon kissa','🐈 Church cat'),LL('Kissa avaa yhden silmän, katsoo sinua ja sulkee sen. Se on ilmeisesti jo antanut sinulle tämän viikon armon.','The cat opens one eye, looks at you and closes it again. Apparently you\'ve already had this week\'s grace.'),'');
 k.cat++;hkW().kk=1;hkBoth();hkSt(-4);hkEn(1);save();
 hkSayS(LL('🐈 Kirkon kissa','🐈 Church cat'),rnd([LL('Rapsutat oranssia kissaa korvan takaa. Se kehrää niin matalalla taajuudella, että se on melkein subbasso. Pastori sanoo: "Se on meidän urkurin harjoittelija."','You scratch the orange cat behind the ear. It purrs at such a low frequency that it\'s almost a sub bass. The pastor says: "That\'s our organist\'s apprentice."'),LL('Kissa venyttää tassunsa penkin yli ja painaa kynnet kevyesti sinun hihaasi: "Jää vielä hetkeksi." Jäät.','The cat stretches a paw across the pew and lightly presses claws into your sleeve: "Stay a little longer." You stay.')]),LL('Uupumus −4, energia +1.','Burnout −4, energy +1.'))}

// ---------- Jooga: piirto ----------
function hkBgJooga(g){g.fillStyle='#efe6d2';g.fillRect(0,0,W,172);g.fillStyle='rgba(0,0,0,.05)';for(let x=0;x<W;x+=40)g.fillRect(x,0,2,172);
 [[90,200],[510,200]].forEach(([x,w])=>{g.fillStyle='#5a4a32';g.fillRect(x-6,26,w+12,116);g.fillStyle='#bfe4f0';g.fillRect(x,32,w,104);g.fillStyle='#8fc07a';g.fillRect(x,96,w,40);g.fillStyle='#4f8a46';[[18,74],[60,70],[110,76],[160,72]].forEach(([a,b])=>{g.beginPath();g.arc(x+a,b+24,26,0,7);g.fill()});g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x,32,w*.28,104);g.fillStyle='#5a4a32';g.fillRect(x+w/2-2,32,4,104)});
 g.fillStyle='#b8996a';g.fillRect(0,164,W,10);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(0,164,W,2);
 for(let j=0;j<10;j++){g.fillStyle=j%2?'#cdb48a':'#c4aa7e';g.fillRect(0,174+j*35,W,35)}g.fillStyle='rgba(0,0,0,.08)';for(let x=0;x<W;x+=90)for(let j=0;j<10;j++)g.fillRect(x+((j*37)%90),174+j*35,2,35);
 g.fillStyle='#3a5a3a';g.fillRect(330,18,140,28);g.fillStyle='#e8f0d8';g.fillRect(333,21,134,22);txt(g,'HENGITYSTILA',400,32,'800 14px system-ui','#3a5a3a');
 g.fillStyle='#16101c';g.fillRect(0,503,W,17);g.fillStyle='#8a6a40';g.fillRect(352,490,96,30);g.fillStyle='#caa870';g.fillRect(358,494,84,26);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(400,494,42,26);txt(g,LL('ULOS','EXIT'),400,486,'700 9px system-ui','#6a4a20')}
const hkYgMat=(c,w,h)=>g=>{g.fillStyle='rgba(0,0,0,.18)';ell(g,w/2,h-3,w/2,4);g.fillStyle=c;g.fillRect(2,4,w-4,h-10);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(2,4,w-4,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(2,h-10,w-4,3);g.fillStyle='rgba(255,255,255,.12)';for(let x=10;x<w-8;x+=14)g.fillRect(x,8,2,h-18)};
const hkYgGong=g=>{g.fillStyle='rgba(0,0,0,.22)';ell(g,45,108,44,5);g.fillStyle='#5a3a20';g.fillRect(6,6,6,100);g.fillRect(78,6,6,100);g.fillRect(2,4,86,6);g.fillRect(2,100,20,6);g.fillRect(68,100,20,6);
 g.fillStyle='#c9a63a';g.beginPath();g.arc(45,56,32,0,7);g.fill();g.fillStyle='#e6c85a';g.beginPath();g.arc(45,56,26,0,7);g.fill();g.fillStyle='#b8902a';g.beginPath();g.arc(45,56,10,0,7);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(36,46,8,0,7);g.fill()};
const hkYgPlant=g=>{g.fillStyle='rgba(0,0,0,.22)';ell(g,26,76,22,4);g.fillStyle='#8a5a34';g.fillRect(10,56,32,20);g.fillStyle='#6a4426';g.fillRect(10,56,32,4);
 [[26,8,-.3],[26,14,.5],[26,10,0],[26,18,-.7],[26,20,.9]].forEach(([x,y,a],i)=>{g.save();g.translate(x,56);g.rotate(a);g.fillStyle=i%2?'#3f7a34':'#4f9a44';g.beginPath();g.ellipse(0,-22,7,24,0,0,7);g.fill();g.restore()})};
const hkYgTea=g=>{g.fillStyle='rgba(0,0,0,.25)';ell(g,46,56,48,4);g.fillStyle='#8a5a34';g.fillRect(2,16,88,12);g.fillStyle='#6a4426';g.fillRect(6,28,6,24);g.fillRect(78,28,6,24);g.fillStyle='#f0ece0';g.fillRect(14,2,22,14);g.fillStyle='#7aa86a';g.fillRect(16,6,18,6);g.fillStyle='#e8e0d0';[44,56,68].forEach(x=>g.fillRect(x,8,8,8));g.fillStyle='rgba(255,255,255,.4)';g.fillRect(22,-6,2,6)};
const HK_JGSTU=[{skin:'#e8bfa0',hair:'#6a2a2a',hs:4,shirt:'#e86a9a',pants:'#3a3a52',hat:null},{skin:'#d9a878',hair:'#2b1d0e',hs:1,shirt:'#4a9a9a',pants:'#3a3a52',hat:null}];
const SI_JOOGA={n:'🧘 Hengitystila'/*nimi*/,b:[30,770,200,492],start:[400,455],hi:[LL('Hengitystila. Kenkä ovelle.','Hengitystila. Shoes at the door.'),LL('Joogapaikalla tuoksuu mäntyöljy ja rauha.','The yoga studio smells of pine oil and peace.'),LL('Löysit kylän joogapaikan Hengitystilan. Lattialla on mattoja, ikkunassa vihreitä kasveja ja katossa värikkäitä rukouslippuja. Opettaja Aamu nyökkää: "Tervetuloa. Kengät voi jättää ovelle, huolet vaikka kaappiin."','You found the village yoga studio Hengitystila. There are mats on the floor, green plants in the window and colourful prayer flags on the ceiling. Teacher Aamu nods: "Welcome. Shoes can be left at the door, worries in the cupboard if you like."')],
 blocks:[[650,262,62,22],[44,258,36,16],[718,258,36,16],[44,452,84,16]],
 fur:[{k:'m1',x:100,y:326,w:100,h:44,sy:322,fn:hkYgMat('#7ab0a0',100,44)},{k:'m2',x:100,y:396,w:100,h:44,sy:392,fn:hkYgMat('#c08aa8',100,44)},{k:'m3',x:600,y:326,w:100,h:44,sy:322,fn:hkYgMat('#e0a850',100,44)},{k:'m0',x:350,y:344,w:100,h:44,sy:340,fn:hkYgMat('#5a9a6a',100,44)},
  {k:'mt',x:350,y:212,w:100,h:44,sy:208,fn:hkYgMat('#8a78b8',100,44)},{k:'go',x:630,y:162,w:90,h:112,sy:276,fn:hkYgGong},{k:'p1',x:36,y:196,w:52,h:80,sy:272,fn:hkYgPlant},{k:'p2',x:716,y:196,w:52,h:80,sy:272,fn:hkYgPlant},{k:'te',x:40,y:410,w:92,h:60,sy:466,fn:hkYgTea}],
 npcs:()=>[{x:400,y:240,L:HK_AAMU},{x:150,y:360,L:HK_JGSTU[0]},{x:650,y:360,L:HK_JGSTU[1]}],bg:hkBgJooga,vig:1,
 spots:()=>[{x:400,y:268,n:HK_WHO.aa,e:'🧘',fn:hkAamu},{x:400,y:392,n:LL('Oma matto','Your mat'),e:'🪷',fn:hkYogaMenu},{x:680,y:304,n:LL('Gongi','Gong'),e:'🔔',fn:hkGongMenu},{x:640,y:440,n:LL('Nauruympyrä','Laughter circle'),e:'😄',fn:hkLaughMenu},{x:150,y:480,n:LL('Teepiste','Tea corner'),e:'🍵',fn:hkTea},{x:522,y:282,n:LL('Suitsuke','Incense'),e:'🪔',fn:hkIncense},{x:268,y:306,n:LL('Laulukulho','Singing bowl'),e:'🥣',fn:hkBowl},{x:400,y:480,n:LL('Ulos','Exit'),e:'🚪',fn:sisaExit}],ents:hkJgEnts,
 dyn(g,t){['#e2504c','#ffd84a','#4fc3ff','#7dff6a','#fff','#ff9a2e','#c66bff'].forEach((c,i)=>{const x=60+i*100,y=10+Math.sin(i*.8)*5+Math.sin(t*1.5+i)*2;g.fillStyle='#4a3a28';g.fillRect(x,y-2,100,1.5);for(let k=0;k<5;k++){const xx=x+6+k*19,yy=y+Math.sin(t*2+k+i)*1.2;g.fillStyle=['#e2504c','#ffd84a','#4fc3ff','#7dff6a','#fff'][(i+k)%5];poly(g,[xx,yy,xx+12,yy,xx+6,yy+15])}})},
 lit(g,t){siLamp(g,190,90,150,'rgba(255,245,200,.3)',.5);siLamp(g,610,90,150,'rgba(255,245,200,.3)',.5);siLamp(g,675,220,56,'rgba(255,220,100,.45)',.4+Math.sin(t*3)*.12);
  siLamp(g,522,252,26,'rgba(255,120,40,.6)',.35+Math.sin(t*5)*.1); // suitsukkeen hehku
  [190,610].forEach((x,i)=>{g.globalAlpha=.5+Math.sin(t*.4+i)*.08;g.drawImage(siCache('jb'+i,260,330,q=>{const gr=q.createLinearGradient(0,0,0,330);gr.addColorStop(0,'rgba(255,245,200,.3)');gr.addColorStop(1,'rgba(255,245,200,0)');q.fillStyle=gr;poly(q,[20,0,120,0,240,330,110,330])}),x-90,136);
   if(!SETTINGS.reduceFx)for(let k=0;k<4;k++){const p=(t*.04+i*.2+k*.25)%1;g.globalAlpha=.55*Math.sin(p*Math.PI);g.fillStyle='#fff';g.fillRect(x-60+p*130+Math.sin(t*.6+k)*6,145+p*250,1.6,1.6)}});g.globalAlpha=1}};
// Joogasalin elämää: suitsukkeen savu kiemurtelee, kasvit huojuvat, laulukulho kaikuu
const hkJgBowl=g=>{g.fillStyle='rgba(0,0,0,.22)';ell(g,14,15,14,3);g.fillStyle='#8a5a34';ell(g,14,10,12,6);g.fillStyle='#c9a63a';ell(g,14,7,11,4);g.fillStyle='#6a4426';ell(g,14,8,8,2.4)};
function hkJgEnts(E,g,t){
 E.push({y:285,d:()=>{g.fillStyle='#5a3a20';g.fillRect(516,264,12,4);g.fillStyle='#8a5a34';g.fillRect(521,236,2,28);g.fillStyle='#ff6a2a';g.fillRect(521,234,2,3);
  if(SETTINGS.reduceFx)return;g.lineWidth=1.4;for(let k=0;k<3;k++){g.strokeStyle='rgba(235,235,240,'+(.32-k*.07).toFixed(2)+')';g.beginPath();for(let i=0;i<=20;i++){const p=i/20,x=522+Math.sin(p*6+t*1.6+k*2)*(3+p*9)+p*(k-1)*6,y=233-p*74;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}}});
 E.push({y:310,d:()=>{g.drawImage(siCache('jgbowl',28,20,hkJgBowl),254,296);const r=(SI&&SI.bwT!=null)?t-SI.bwT:9;if(r<2.4){g.strokeStyle='rgba(255,230,140,'+(.6*(1-r/2.4)).toFixed(2)+')';g.lineWidth=1.5;g.beginPath();g.ellipse(268,304,10+r*14,3+r*4,0,0,7);g.stroke()}}});
 [[62,252],[742,252]].forEach(([x,y],i)=>E.push({y:278,d:()=>{for(let k=0;k<3;k++){const a=(k-1)*.5+Math.sin(t*.9+i*2+k)*.12;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=k%2?'#4f9a44':'#6ab05a';g.beginPath();g.ellipse(0,-30,4,17,0,0,7);g.fill();g.restore()}}}))}
function hkIncense(){const k=hkS().k11,first=hkOnce('inc');
 if(!first)return hkSayS(LL('🪔 Suitsuke','🪔 Incense'),LL('Tikku on sammunut, mutta tuoksu pysyy huoneessa ja ilmassa leijuu vielä ohut kierre. Tänään olet jo rauhoittunut tarpeeksi.','The stick has burned out, but the scent lingers and a thin curl still floats in the air. You\'ve already settled down enough today.'),'');
 k.inc++;fx13('fire',.6);hkW().yg=1;hkBoth();hkSt(-3);S.insp=cl(S.insp+2);const d=hkRed(1);save();
 hkSayS(LL('🪔 Suitsuke','🪔 Incense'),rnd([LL('Sytytät suitsuketikun ja katsot, kuinka savu kiemurtaa kattoa kohti kuin hidas basso-ostinato. Aamu kuiskaa: "Se on sama kuvio kuin hengityksesi, vain näkyvänä."','You light an incense stick and watch the smoke wind toward the ceiling like a slow bass ostinato. Aamu whispers: "It\'s the same pattern as your breath, only visible."'),LL('Mäntyöljyn ja santelipuun tuoksu täyttää huoneen. Joku nurkassa huokaisee kuuluvasti, ja sinä huomaat tekeväsi samoin.','The scent of pine oil and sandalwood fills the room. Someone in the corner exhales audibly, and you catch yourself doing the same.')]),LL('Uupumus −3, inspiraatio +2, synti −'+Math.round(d)+'.','Burnout −3, inspiration +2, sin −'+Math.round(d)+'.'))}
function hkBowl(){const k=hkS().k11,first=hkOnce('bowl');if(SI)SI.bwT=time;
 if(!first)return hkSayS(LL('🥣 Laulukulho','🥣 Singing bowl'),LL('Kulho kaikuu vielä hetken hiljaa, kun hipaiset sen reunaa. Se on jo antanut tämän viikon sävelen.','The bowl still resonates softly as you brush its rim. It has already given you this week\'s note.'),'');
 k.bowl++;fx13('bell',.9);hkW().yg=1;hkBoth();hkEn(2);hkSt(-4);S.insp=cl(S.insp+4);let ex=LL('Energia +2, uupumus −4, inspiraatio +4.','Energy +2, burnout −4, inspiration +4.');if(hkYoga()>=1){hkS().yg.xp++;ex+=LL(' Joogapisteet +1.',' Yoga points +1.')}save();
 hkSayS(LL('🥣 Laulukulho','🥣 Singing bowl'),LL('Kierrät puisen nuijan kulhon reunaa. Ääni nousee hitaasti: ensin yksi sävel, sitten sen yläsävelet, ja lopulta koko huone soi yhtä hiljaista A:ta. Tämän äänen haluaisit sämplätä, mutta et rohkene.','You circle the wooden mallet around the bowl\'s rim. The sound rises slowly: first one note, then its overtones, and finally the whole room rings with one quiet A. You\'d like to sample this sound, but you don\'t dare.'),ex)}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k11_cat',e:'🐈',n:LL('Kirkon kissaihminen','Church cat person'),d:LL('Rapsuta kirkon kissaa.','Pet the church cat.'),t:'s',c:()=>(S.hk?.k11?.cat|0)>=1},
 {id:'k11_glass',e:'🪟',n:LL('Lasin läpi','Through the glass'),d:LL('Katso kirkon värilasi-ikkunat kaikki neljä kertaa.','Look at the church stained-glass windows four times.'),t:'s',c:()=>(S.hk?.k11?.glass|0)>=4},
 {id:'k11_bowl',e:'🥣',n:LL('Yksi hiljainen A','One quiet A'),d:LL('Soita joogapaikan laulukulhoa.','Play the yoga studio singing bowl.'),t:'s',c:()=>(S.hk?.k11?.bowl|0)>=1}]);

SI_IN.kirkko=SI_KIRKKO;SI_IN.jooga=SI_JOOGA;

// ---------- Jooga: toiminnot ----------
const hkYgCost=()=>hkYoga()>=3?12:15;
function hkYgInfo(){const x=hkS().yg.xp,l=hkYoga(),nx=HK_YGXP[l+1];return''+LL('Taso <b>'+l+'</b> – '+HK_YGLV[l]+(nx?' ('+x+'/'+nx+' pistettä)':' (huipputaso)'),'Level <b>'+l+'</b> – '+HK_YGLV[l]+(nx?' ('+x+'/'+nx+' points)':' (top level)'))}
function hkAamu(){const l=hkYoga();
 openDlg({title:'🧘 '+HK_WHO.aa,text:LL('Aamu istuu mattonsa reunalla jalat ristissä ja hymyilee kuin ei olisi kiire mihinkään. ','Aamu sits on the edge of her mat, legs crossed, smiling as if there were no hurry anywhere. ')+hkYgInfo()+LL('.<br><small>Tunti '+hkYgCost()+' €. Tasolla 1–2 ensikertalaisen lihakset voivat olla huomenna kipeät.</small>','.<br><small>A class costs '+hkYgCost()+' €. At levels 1–2 a first-timer\'s muscles may be sore tomorrow.</small>')+hkFrTxt('aa'),opts:[
  {t:LL('💬 Juttele','💬 Chat'),sub:LL('Aamun neuvoja','Aamu\'s advice'),fn:()=>{if(hkOnce('fra'))hkFr('aa',2);hkSayS('🧘 '+HK_WHO.aa,rnd((hkSeason()===1?[LL('"Kesäiltoina vien matot pihalle. Naapurin kukko kuuluu taustalla, ja jotenkin se on aina oikeassa tahdissa."','"On summer evenings I take the mats out to the yard. The neighbour\'s rooster is crowing in the background, and somehow it\'s always in time."')]:hkSeason()===3?[LL('"Pimeällä hengitys näkyy höyrynä. Se on hyvä muistutus: sinä tosiaan vaikutat ilmaan."','"In the dark your breath shows as steam. It\'s a good reminder: you really do affect the air."')]:[]).concat([LL('"Hengitys on ainoa soitin, joka on aina mukana. Se ei tarvitse virtaa, eikä siinä ole latenssia."','"Breath is the only instrument that\'s always with you. It needs no power and has no latency."'),LL('"Kun biisi on jumissa, älä pakota. Hengitä ulos hitaasti. Samoin biisi."','"When a track is stuck, don\'t force it. Breathe out slowly. Same goes for the track."'),LL('"Joskus paras asento on makuuasento. Sitä kutsutaan lepoasennoksi, ja se on ammattilaisten laji."','"Sometimes the best pose is lying down. It\'s called the resting pose, and it\'s a professionals\' sport."'),LL('"Älä vertaa itseäsi muihin. Ne ovat eri matoilla."','"Don\'t compare yourself to others. They\'re on different mats."')])),'',()=>hkAamu())}},
  {t:LL('📜 Asennot ja palkinnot','📜 Poses and rewards'),sub:LL('Taso '+l+' / 5','Level '+l+' / 5'),fn:()=>hkSayS(LL('📜 Asennot','📜 Poses'),LL('Opit joogassa viisi asentoa: ','You learn five poses in yoga: ')+HK_POSE.map((p,i)=>(l>i?'<b>'+p+'</b>':p)).join(' → ')+'.<br><br>'+HK_UNL.slice(1).map((u,i)=>(l>i?'✔ ':'• ')+LL('Taso ','Level ')+(i+1)+': '+u).join('<br>'),'',()=>hkAamu())},
  {t:LL('🌅 Aamuhengitys','🌅 Morning breathing'),sub:hkFl('aa')<2?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[2]:hkW().ah?LL('Tehty jo tällä viikolla','Already done this week'):LL('Ilmainen · uupumus −6, synti −2, energia +2','Free · burnout −6, sin −2, energy +2'),dis:hkFl('aa')<2||!!hkW().ah,fn:hkAamuH},
  {t:LL('🧎 Yksityisohjaus','🧎 Private session'),sub:hkFl('aa')<3?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+HK_FRNM[3]:l<1?LL('Tarvitset ensin yhden tunnin (taso 1)','You need one class first (level 1)'):hkS().lastPriv&&S.week-hkS().lastPriv<4?LL('Seuraava kerta viikon '+(hkS().lastPriv+4)+' jälkeen','Next time after week '+(hkS().lastPriv+4)):LL('25 € · joogapisteet +4, uupumus −8','25 € · yoga points +4, burnout −8'),dis:hkFl('aa')<3||l<1||S.money<25||(hkS().lastPriv>0&&S.week-hkS().lastPriv<4),fn:hkPriv},CLOSE]})}
function hkAamuH(){if(hkFl('aa')<2||!hkOnce('ah'))return;hkEn(2);hkSt(-6);const d=hkRed(2);hkFr('aa',1);save();
 hkSayS(LL('🌅 Aamuhengitys','🌅 Morning breathing'),LL('Aamu istuttaa sinut matolle ennen muita ja pyytää vain laskemaan hengityksiä. Kymmenen sisään, kymmenen ulos. Seitsemännellä kierroksella kuulet, miten talon putket hyrisevät C-sävelen ympärillä.','Aamu sits you on a mat before the others and only asks you to count breaths. Ten in, ten out. On the seventh round you hear the building\'s pipes humming around a C.'),LL('Energia +2, uupumus −6, synti −'+Math.round(d)+', ystävyys +1.','Energy +2, burnout −6, sin −'+Math.round(d)+', friendship +1.'),null,'aamu')}
function hkPriv(){const h=hkS();if(hkFl('aa')<3||hkYoga()<1||S.money<25||(h.lastPriv>0&&S.week-h.lastPriv<4))return;S.money-=25;h.lastPriv=S.week;h.yg.xp+=4;hkSt(-8);hkFr('aa',3);hkW().yg=1;hkBoth();const lv=hkYoga();save();
 hkSayS(LL('🧎 Yksityisohjaus','🧎 Private session'),LL('Aamu korjaa asentoasi parilla sormenpäällä: pieni kosketus hartiaan, toinen lapaluuhun. "Ei sinun tarvitse yrittää kovemmin. Riittää, että olet täällä kokonaan." Selkä suoristuu tavalla, jota et ole tuntenut vuosiin.','Aamu corrects your posture with a couple of fingertips: a small touch to the shoulder, another to the shoulder blade. "You don\'t have to try harder. It\'s enough that you\'re fully here." Your back straightens in a way you haven\'t felt in years.'),LL('Raha −25 €, joogapisteet +4 (taso '+lv+'), uupumus −8, ystävyys +3.','Money −25 €, yoga points +4 (level '+lv+'), burnout −8, friendship +3.'),null,'aamu')}
function hkYogaMenu(){const l=hkYoga(),done=hkW().ygs,c=hkYgCost();
 openDlg({title:ic14('lotus','🪷')+' '+LL('Oma matto','Your mat'),text:LL('Matto on sinun. ','The mat is yours. ')+hkYgInfo()+LL('. Seuraavaksi harjoitellaan asentoa <b>','. Next up we practise the <b>')+HK_POSE[Math.min(l,4)]+LL('</b>.<br><small>Minipeli: hengitä sisään ja paina E (tai napauta) kun ympyrä on suurimmillaan. Viisi hengitystä.</small>','</b> pose.<br><small>Minigame: breathe in and press E (or tap) when the circle is at its largest. Five breaths.</small>'),opts:[
  {t:LL('🧘 Aloita tunti','🧘 Start the class'),sub:done?LL('Tunti jo tällä viikolla','Already had a class this week'):S.money<c?LL('Ei riitä rahaa ('+c+' €)','Not enough money ('+c+' €)'):S.energy<8?LL('Liian väsynyt','Too tired'):c+LL(' € · uupumus −, synti −, energia −',' € · burnout −, sin −, energy −')+Math.max(2,6-l),dis:!!done||S.money<c||S.energy<8,fn:hkYogaStart},CLOSE]})}
function hkTea(){const w=hkW();openDlg({title:LL('🍵 Teepiste','🍵 Tea corner'),text:LL('Pöydällä höyryää kannu yrttitee ja pieni lappu: "Ota kupillinen, jätä hymy." Teepiste on lahjoituspohjainen.','A pot of herbal tea steams on the table with a small note: "Take a cup, leave a smile." The tea corner runs on donations.'),opts:[{t:LL('🍵 Juo kuppi yrttiteetä','🍵 Drink a cup of herbal tea'),sub:w.tea?LL('Joit jo tällä viikolla','You already had some this week'):LL('1 € · energia +3, uupumus −2','1 € · energy +3, burnout −2'),dis:!!w.tea||S.money<1,fn:()=>{w.tea=1;S.money--;hkEn(3);hkSt(-2);save();hkSayS(LL('🍵 Yrttitee','🍵 Herbal tea'),LL('Tee tuoksuu kamomillalta ja jostain, mitä ei tunnista. Se on yllättävän hyvää.','The tea smells of chamomile and something you can\'t identify. It\'s surprisingly good.'),LL('Energia +3, uupumus −2, raha −1 €.','Energy +3, burnout −2, money −1 €.'))}},CLOSE]})}
function hkGongMenu(){const l=hkYoga(),w=hkW();openDlg({title:LL('🔔 Gongi','🔔 Gong'),text:LL('Suuri gongi roikkuu puisessa kehikossa. Opettaja Aamu antaa sen pitää hiljaa, kunnes joku on valmis.','A large gong hangs in a wooden frame. Teacher Aamu lets it stay silent until somebody is ready.'),opts:[{t:LL('🔔 Gongikylpy','🔔 Gong bath'),sub:l<2?LL('Aukeaa joogatasolla 2','Unlocks at yoga level 2'):w.gg?LL('Kylpy jo otettu tällä viikolla','Already had a bath this week'):LL('20 € · inspiraatio +15, synti −5, uupumus −5 · energia −3','20 € · inspiration +15, sin −5, burnout −5 · energy −3'),dis:l<2||!!w.gg||S.money<20,fn:hkGong},CLOSE]})}
function hkGong(){const l=hkYoga(),w=hkW();if(l<2||w.gg||S.money<20)return;w.gg=1;S.money-=20;fx14('gong','bell',1.2);hkW().yg=1;hkBoth();const h=hkS();h.gg++;S.insp=cl(S.insp+15+(l>=4?5:0));hkSt(-5);hkEn(-3);const d=hkRed(5);save();emit('henki',{what:'gong'});
 hkSayS(LL('🔔 Gongikylpy','🔔 Gong bath'),LL('Makaat matolla silmät kiinni. Gongi alkaa kuiskata, nousee ja laskeutuu aalloiksi, ja jossain kohtaa et enää erota, soiko se huoneessa vai pääsi sisällä. Kun ääni vaimenee, korvissa soi vielä pitkään pieni, kirkas yläsävel.'+(Math.random()<.2?' Naapurin koira ulvoo mukana sävelkorkeudella, joka on melkein oikea.':''),'You lie on the mat with your eyes closed. The gong starts to whisper, rises and falls in waves, and at some point you can no longer tell whether it\'s sounding in the room or inside your head. When the sound fades, a small, bright overtone keeps ringing in your ears for a long time.'+(Math.random()<.2?' The neighbour\'s dog howls along at a pitch that is almost right.':'')),LL('Inspiraatio +'+(15+(l>=4?5:0))+', synti −'+Math.round(d)+', uupumus −5, energia −3, raha −20 €.','Inspiration +'+(15+(l>=4?5:0))+', sin −'+Math.round(d)+', burnout −5, energy −3, money −20 €.'))}
function hkLaughMenu(){const l=hkYoga(),w=hkW();openDlg({title:LL('😄 Nauruympyrä','😄 Laughter circle'),text:LL('Mattojen keskellä on tyhjä ympyrä, jossa pidetään nauruhetkiä: ensin teeskennellään, sitten ei enää tarvitse.','There\'s an empty circle in the middle of the mats where laughter sessions are held: first you fake it, then you no longer need to.'),opts:[{t:LL('😄 Nauravaa joogaa','😄 Laughter yoga'),sub:l<3?LL('Aukeaa joogatasolla 3','Unlocks at yoga level 3'):w.lc?LL('Naurettu jo tällä viikolla','Already laughed this week'):LL('Ilmainen · uupumus −10, synti −4, inspiraatio +3 · energia −4','Free · burnout −10, sin −4, inspiration +3 · energy −4'),dis:l<3||!!w.lc,fn:hkLaugh},CLOSE]})}
function hkLaugh(){if(hkYoga()<3||hkW().lc)return;hkW().lc=1;hkW().yg=1;hkBoth();hkS().lc++;hkSt(-10);hkEn(-4);S.insp=cl(S.insp+3);const d=hkRed(4);save();
 hkSayS(LL('😄 Nauruympyrä','😄 Laughter circle'),LL('Aamu aloittaa "ho-ho, ha-ha-ha", ja kolmannella kierroksella koko ryhmä oikeasti nauraa. Vatsalihaksia kolottaa hyvällä tavalla, ja jossain vaiheessa joku nauraa niin, että sama lause alkaa uudestaan.','Aamu starts with "ho-ho, ha-ha-ha", and by the third round the whole group is genuinely laughing. Your abs ache in a good way, and at some point someone laughs so hard that the same sentence starts over.'),LL('Uupumus −10, synti −4, inspiraatio +3, energia −4.','Burnout −10, sin −4, inspiration +3, energy −4.'))}

// ---------- Jooga: hengitysminipeli ----------
let hkY=null;const HK_YP=5.2,HK_YN=5;
function hkYogaStart(){const c=hkYgCost();if(!S||hkW().ygs||S.money<c||S.energy<8)return;
 hkY={t:0,res:[null,null,null,null,null],flash:null,pose:HK_POSE[Math.min(hkYoga(),4)]};for(const k in KEYS)KEYS[k]=0;setScreen('yoga')}
function hkYPress(){if(!hkY)return;const b=Math.floor(hkY.t/HK_YP);if(b<0||b>=HK_YN||hkY.res[b]!=null)return;
 const d=Math.abs(hkY.t%HK_YP-HK_YP/2),win=hkYoga()>=4?.38:.45;
 hkY.res[b]=d<=.18?2:d<=win?1:0;hkY.flash={t:.9,k:hkY.res[b]}}
SCREENS.yoga={help:LL('Joogatunti: paina E / välilyönti tai napauta, kun hengityksen ympyrä on suurimmillaan · Esc: keskeytä','Yoga class: press E / space or tap when the breathing circle is at its largest · Esc: cancel'),
 upd(dt){if(!hkY)return setScreen(typeof SI!=='undefined'&&SI?'inside':'world');dt=Math.min(dt,.1);hkY.t+=dt;if(hkY.flash){hkY.flash.t-=dt;if(hkY.flash.t<=0)hkY.flash=null}
  const b=Math.floor(hkY.t/HK_YP);for(let i=0;i<Math.min(b,HK_YN);i++)if(hkY.res[i]==null)hkY.res[i]=0;
  if(hkY.t>=HK_YP*HK_YN)hkYogaEnd()},
 key(k){if(k==='Escape'&&hkY){hkY=null;setScreen(typeof SI!=='undefined'&&SI?'inside':'world');return true}return false},
 pointer(x,y){if(mbxHit(x,y)){if(hkY){hkY=null;setScreen(typeof SI!=='undefined'&&SI?'inside':'world')}return}hkYPress()},interact(){hkYPress()}, // mobiili: ✕-nappi keskeyttää tunnin
 draw(){const g=cx;g.fillStyle='#1c2a3a';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(W/2,H/2,20,W/2,H/2,420);gr.addColorStop(0,'rgba(120,200,170,.35)');gr.addColorStop(1,'rgba(20,30,50,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(!hkY)return;const T=hkY,c=(T.t%HK_YP)/HK_YP,r=50+70*(.5-.5*Math.cos(c*6.2832)),b=Math.min(HK_YN-1,Math.floor(T.t/HK_YP)),d=Math.abs(T.t%HK_YP-HK_YP/2),near=d<=.45;
  g.strokeStyle=near?'rgba(180,255,190,.9)':'rgba(255,255,255,.35)';g.lineWidth=near?4:2;g.setLineDash([8,8]);g.beginPath();g.arc(W/2,250,120,0,7);g.stroke();g.setLineDash([]);
  g.fillStyle='rgba(150,230,200,.5)';g.beginPath();g.arc(W/2,250,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(W/2,250,r*.6,0,7);g.fill();
  label(c<.5?LL('Hengitä sisään…','Breathe in…'):LL('Hengitä ulos…','Breathe out…'),W/2,250,22,'#fff');label(LL('Asento: ','Pose: ')+T.pose,W/2,60,20,'#ffe066');label(LL('Paina kun ympyrä koskettaa kehää','Press when the circle touches the ring'),W/2,92,13,'#cfd8e8');
  for(let i=0;i<HK_YN;i++){const x=W/2-80+i*40,v=T.res[i];g.fillStyle=v==null?(i===b?'rgba(255,255,255,.5)':'rgba(255,255,255,.18)'):v===2?'#ffe066':v===1?'#7dff6a':'#e2504c';g.beginPath();g.arc(x,420,11,0,7);g.fill()}
  label(LL('Hengitys ','Breath ')+(b+1)+' / '+HK_YN,W/2,452,13,'#fff');
  if(T.flash){g.globalAlpha=Math.min(1,T.flash.t*2);label([LL('Ohi','Miss'),LL('Hyvä!','Good!'),LL('Täydellinen!','Perfect!')][T.flash.k],W/2,170,24,['#e2504c','#7dff6a','#ffe066'][T.flash.k]);g.globalAlpha=1}mbxDraw(g)}};
function hkYogaEnd(){const T=hkY;hkY=null;setScreen(typeof SI!=='undefined'&&SI?'inside':'world');if(T)hkYogaDone(T.res.filter(v=>v>=1).length,T.res.filter(v=>v===2).length,T.pose)}
// tunnin tulos: hits 0–5, perf = täydelliset
function hkYogaDone(hits,perf,pose){const c=hkYgCost();if(S.money<c)return;S.money-=c;const h=hkS(),l0=hkYoga();hkW().ygs=1;hkW().yg=1;hkBoth();
 h.yg.xp+=1+hits+(perf>=3?1:0);h.yg.n++;hkFr('aa',2);h.yg.last=S.week;const l1=hkYoga(),en=Math.max(2,6-l0);
 const st0=S.stress;hkSt(-(3+Math.round(hits*1.5)));hkEn(-en);const d=hkRed(2+hits);let ex=LL('Uupumus −'+(st0-S.stress)+', synti −'+Math.round(d)+', energia −'+en+', raha −'+c+' €.','Burnout −'+(st0-S.stress)+', sin −'+Math.round(d)+', energy −'+en+', money −'+c+' €.');
 if(l1<=1||hits<=1&&l1<=2){h.sore=S.week+1;ex+=LL(' Lihakset ovat huomenna kipeät.',' Your muscles will be sore tomorrow.')}
 let x=[LL('Hengitys oli hukassa, mutta matto kesti. Aamu: "Ensi kerralla jo paremmin."','Your breathing was all over the place, but the mat held up. Aamu: "Better next time."'),LL('Hengitys löytyi puolivälissä. Mieli rauhoittui.','You found your breath halfway through. Your mind calmed down.'),LL('Hengitys ja liike kulkivat suurimman osan ajasta yhdessä.','Breath and movement went together most of the time.'),LL('Tunti sujui hyvin: tunsit selän oikenevan ja hartioiden laskeutuvan.','The class went well: you felt your back straighten and your shoulders drop.'),LL('Lähes täydellinen hengitys. Jopa Aamu nyökkäsi.','Almost perfect breathing. Even Aamu nodded.'),LL('Täydellinen tunti: hengitys ja liike menivät yhtä aikaa, ja hetken ajan kaikki huolet olivat pienempiä kuin kuuntelemasi hengitys.','A perfect class: breath and movement were in sync, and for a moment all your worries were smaller than the breath you were listening to.')][hits];
 x=LL('Asento: <b>','Pose: <b>')+esc(pose||HK_POSE[0])+'</b>. '+x;
 if(l1>l0){x+=LL('<br><br>🎉 <b>Taso '+l1+': '+HK_YGLV[l1]+'!</b> Uutta: '+HK_UNL[l1]+'.','<br><br>🎉 <b>Level '+l1+': '+HK_YGLV[l1]+'!</b> New: '+HK_UNL[l1]+'.');log('good',LL('🧘 Jooga: taso '+l1+' ('+HK_YGLV[l1]+').','🧘 Yoga: level '+l1+' ('+HK_YGLV[l1]+').'))}
 save();emit('henki',{what:'yoga',hits,lv:l1});hkSayS(LL('🧘 Joogatunti','🧘 Yoga class'),x,ex)}
// passiiviset joogabonukset bileissä: Puunasento (taso 3) ja DJ-ajoitus
{const _sp=window.startParty;if(typeof _sp==='function')window.startParty=function(){const r=_sp.apply(this,arguments);try{const l=hkYoga();if(typeof P!=='undefined'&&P&&l>=3&&!P.hkPose){P.hkPose=1;P.fiilis=cl((P.fiilis||0)+(l>=5?6:3));if(typeof toast==='function')toast(LL('🌳 Puunasento DJ-kopissa: tasapaino ja rauha (+fiilistä)','🌳 Tree Pose in the DJ booth: balance and calm (+vibe)'))}}catch(e){}return r}}
{const _ep=window.endParty;if(typeof _ep==='function')window.endParty=function(kind){try{if(typeof P!=='undefined'&&P&&kind==='set'&&P.perf!=null&&!P.hkPerf){P.hkPerf=1;let m=1+.02*hkYoga();if(hkS().syn>=80)m*=.96;if(hkS().bless>=S.week){m*=1.03;hkS().bless=0}P.perf=P.perf*m}}catch(e){}return _ep.apply(this,arguments)}}

// ---------- Kalja spugejen kanssa ----------
// Yhteinen tunnustus: pieni synnin lasku, mutta energiaa kuluu ja krapulan riski kasvaa. kind: 'bench' (penkki) | 'legend' (legendan kanssa)
function hkConf(kind){if(!S)return null;const h=hkS(),w=hkW();w.cf=(w.cf|0)+1;h.conf++;const big=w.cf<=2,d=hkRed(big?(kind==='bench'?3:2):1),en=kind==='bench'?3:2;hkEn(-en);
 const hang=Math.random()<(w.cf>=3?.45:.25);if(hang)h.hang=S.week+1;save();emit('henki',{what:'conf',kind});return{d,en,hang}}
function hkConfNote(r){if(!r||typeof dlg==='undefined'||!dlg)return;dlg.text=(dlg.text||'')+LL('<br><small>🍺 Yhteistä tunnustamista: synti −'+Math.round(r.d)+', energia −'+r.en+'. Krapulan riski kasvaa.</small>','<br><small>🍺 Confessing together: sin −'+Math.round(r.d)+', energy −'+r.en+'. Hangover risk rises.</small>');renderDlg()}
{const _sd=window.spDrink;if(typeof _sd==='function')window.spDrink=function(){let had=false;try{had=siwaS().beer>=1}catch(e){}const r=_sd.apply(this,arguments);if(had)try{hkConfNote(hkConf('bench'))}catch(e){}return r}}
{const _sb=window.spBeer;if(typeof _sb==='function')window.spBeer=function(){let had=false;try{had=siwaS().beer>=1}catch(e){}const r=_sb.apply(this,arguments);if(had)try{hkConfNote(hkConf('legend'))}catch(e){}return r}}

// ---------- Sienimatka ----------
// Mohikaanin opastusmatka: onnistunut matka pyyhkii synnin (jäljelle jää enintään 6), jälkivaikutuksena sekavuusviikot ja inspiraatiopiikki.
function hkTrip(ok){if(!S)return;const h=hkS(),before=h.syn;h.tr++;
 if(ok){h.syn=Math.min(h.syn,6);S.insp=cl(S.insp+30);try{caXp('prod',6)}catch(e){}h.daze=S.week+1;
  log('good',LL('🍄 Metsämatka pyyhki mielestä vanhan painolastin (synti '+Math.round(before)+' → '+Math.round(h.syn)+'). Maailma on silti hetken kirkkaampi kuin pitäisi.','🍄 The forest trip wiped the old ballast from your mind (sin '+Math.round(before)+' → '+Math.round(h.syn)+'). The world is still brighter than it should be for a while.'))}
 else{hkAdd(-20);log('good',LL('🍄 Matka jäi pinnalliseksi, mutta jotain irtosi mielestä.','🍄 The trip stayed shallow, but something came loose in your mind.'))}
 save();emit('henki',{what:'trip',ok})}
{const _to=window.hmTripOut;if(typeof _to==='function')window.hmTripOut=function(){let ok=true;try{const T=typeof TR!=='undefined'&&TR;if(T&&T.stages)ok=T.score>=Math.ceil(T.stages.length*.6)}catch(e){}
 const r=_to.apply(this,arguments);try{hkTrip(ok)}catch(e){}return r}}

// ============================================================================================
// K13: omatunto näkyviin (painajaiset / selkeys), hiljainen hetki, Skenevihko
// ============================================================================================
function hkK13(){const h=hkS();if(!h.k13||typeof h.k13!=='object')h.k13={};for(const k of['still','dream','clear'])h.k13[k]=Math.max(0,Math.floor(+h.k13[k]||0));return h.k13}
let HK_DREAM=null; // {t, txt, bad}: yöllinen uni tai selkeä aamu, näytetään bannerina hetken
on('load',()=>{try{hkK13();HK_DREAM=null}catch(e){}});
const hkTm=()=>typeof time==='number'?time:0;
function hkDream(txt,bad){HK_DREAM={t:hkTm(),txt:String(txt||'').replace(/<[^>]*>/g,''),bad:bad?1:0};try{hkK13().dream++}catch(e){}}
const HK_AC={};const hkSp=(k,w,h,fn)=>HK_AC[k]||(HK_AC[k]=spr(w,h,fn));
// K15: maailmanäkymässä canvas on isompi kuin W×H (työpöydän leveä asettelu, mobiili): piirretään VW×VH-yksiköissä VZ-skaalalla, jotta aura peittää koko ruudun
function hkAuraDraw(scr){if(!S||!S.hk||typeof cx==='undefined'||!cx)return;let w=W,h=H,z=1;
 try{if(scr==='world'&&typeof VZ==='number'&&VZ>0&&VW>0&&VH>0){z=VZ;w=VW;h=VH}}catch(e){}
 const g=cx;g.save();try{g.setTransform(z,0,0,z,0,0);hkAuraDraw0(scr,w,h)}finally{g.restore()}}
function hkAuraDraw0(scr,W,H){const g=cx,t=hkTm(),syn=+S.hk.syn||0,rf=!!(typeof SETTINGS!=='undefined'&&SETTINGS&&SETTINGS.reduceFx);
 if(syn>=65&&scr!=='studio'){ // korkea omatunto: tummuva, sykkivä reunavarjo; yli 80 hetkittäinen punainen välähdys
  g.globalAlpha=Math.min(.6,(syn-60)/65)*(.85+.15*Math.sin(t*1.3));
  g.drawImage(hkSp('nm',W,H,q=>{const gr=q.createRadialGradient(W/2,H/2,H*.26,W/2,H/2,W*.66);gr.addColorStop(0,'rgba(40,0,30,0)');gr.addColorStop(1,'rgba(36,0,44,.9)');q.fillStyle=gr;q.fillRect(0,0,W,H)}),0,0,W,H);
  if(syn>=80&&!rf&&Math.sin(t*.9)>.95){g.globalAlpha=.1;g.fillStyle='#a0103c';g.fillRect(0,0,W,H)}
  g.globalAlpha=1}
 else if(syn<=8&&(S.week|0)>1&&scr!=='studio'){ // matala omatunto: lämmin, kirkas kehys ja leijuvat valohiukkaset
  g.globalAlpha=.55+.1*Math.sin(t*.8);
  g.drawImage(hkSp('cl',W,H,q=>{const gr=q.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.7);gr.addColorStop(0,'rgba(255,240,190,0)');gr.addColorStop(1,'rgba(255,236,170,.3)');q.fillStyle=gr;q.fillRect(0,0,W,H)}),0,0,W,H);
  if(!rf)for(let i=0;i<6;i++){const p=(t*.05+i/6)%1;g.globalAlpha=.5*Math.sin(p*Math.PI);g.fillStyle='#fff6c8';g.fillRect((i*131+Math.sin(t*.5+i)*18)%W,H-p*H,2,2)}
  g.globalAlpha=1}
 // uni / selkeä aamu -banneri
 if(HK_DREAM&&scr!=='studio'){const a=t-HK_DREAM.t;if(a>=0&&a<7.5){let s=HK_DREAM.txt,l2='';if(s.length>62){const i=s.lastIndexOf(' ',62);l2=s.slice(i+1);s=s.slice(0,i)}
  g.globalAlpha=Math.max(0,Math.min(1,a/.7,(7.5-a)/1.2))*.92;g.fillStyle=HK_DREAM.bad?'rgba(30,6,40,.82)':'rgba(255,248,214,.88)';g.fillRect(70,30,W-140,l2?44:28);
  g.strokeStyle=HK_DREAM.bad?'#a050c0':'#e6c24a';g.lineWidth=1;g.strokeRect(70.5,30.5,W-141,l2?43:27);
  label(s,W/2,l2?42:44,13,HK_DREAM.bad?'#f0d8ff':'#4a3a10');if(l2)label(l2,W/2,60,13,HK_DREAM.bad?'#f0d8ff':'#4a3a10');g.globalAlpha=1}}
 // hiljainen hetki (kirkko / jooga)
 if(scr==='inside'&&SI&&SI.still){const T=SI.still,a=t-T.t0,D=7.5;if(a<0||a>D){SI.still=null;return}
  const env=Math.sin(Math.PI*Math.min(1,a/D)),px=SI.p.x,py=SI.p.y;g.globalAlpha=.34*env;g.fillStyle='#0a0614';g.fillRect(0,0,W,H);g.globalAlpha=1;
  g.save();g.globalCompositeOperation='lighter';
  if(T.kind==='jooga'){for(let k=0;k<3;k++){const r=(a*.5+k/3)%1;g.strokeStyle='rgba(255,170,210,'+(.5*(1-r)*env).toFixed(3)+')';g.lineWidth=2;g.beginPath();g.ellipse(px,py+6,18+r*110,6+r*34,0,0,7);g.stroke()}}
  else{g.globalAlpha=.5*env;g.drawImage(hkSp('beam',140,H,q=>{const gr=q.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,236,170,.6)');gr.addColorStop(1,'rgba(255,236,170,0)');q.fillStyle=gr;poly(q,[40,0,100,0,140,H,0,H])}),px-70,0,140,H);g.globalAlpha=1}
  const br=Math.sin(a*1.45),rad=26+br*12;g.strokeStyle='rgba(255,240,200,'+(.55*env).toFixed(3)+')';g.lineWidth=2;g.beginPath();g.arc(px,py-24,rad,0,7);g.stroke();g.restore();
  if(!rf)for(let i=0;i<14;i++){const p=(a*.12+i*.071)%1,x=px+Math.sin(i*5.1+a*.8)*(30+p*80),y=py-p*210;g.globalAlpha=Math.sin(p*Math.PI)*.8*env;g.fillStyle=T.kind==='jooga'?(i%2?'#ffb6d4':'#ffe6a0'):'#fff2b8';if(T.kind==='jooga'){g.save();g.translate(x,y);g.rotate(a+i);g.fillRect(-2,-1,4,2);g.restore()}else g.fillRect(x,y,2,2)}
  g.globalAlpha=Math.min(1,env*1.6);label(br>0?LL('Hengitä sisään…','Breathe in…'):LL('…ja ulos.','…and out.'),W/2,H-56,17,'#fff6d8');g.globalAlpha=1}}
['inside','world','studio'].forEach(k=>{const sc=SCREENS[k];if(sc&&typeof sc.draw==='function'){const d=sc.draw;sc.draw=function(){const r=d.apply(this,arguments);try{hkAuraDraw(k)}catch(e){}return r}}});
// studio: selkeä mieli tuntuu, syyllinen mieli kuiskii (kerran viikossa, pienet vaikutukset)
on('screen',s=>{try{if(s!=='studio'||!S||!S.hk)return;const syn=S.hk.syn||0,w=hkW();
 if(syn<=10&&(S.week|0)>1&&!w.clr){w.clr=1;hkK13().clear++;S.insp=cl(S.insp+1);if(typeof toast==='function')toast(LL('✨ Selkeä mieli: studio tuntuu valoisalta (+1 inspiraatio)','✨ Clear mind: the studio feels bright (+1 inspiration)'))}
 else if(syn>=70&&!w.nms){w.nms=1;hkSt(1);if(typeof toast==='function')toast(LL('🌫️ Omatunto kuiskii studiossa: ajatus karkaa (uupumus +1). Kirkko tai jooga auttaa.','🌫️ Your conscience whispers in the studio: thoughts drift (burnout +1). Church or yoga helps.'))}}catch(e){}});
// hiljainen hetki: kirkon keskikäytävä ja joogasalin nurkka. Animaatio aina, palkinto kerran viikossa.
function hkStill(kind){if(!S||!SI)return;kind=kind||SI.id;const w=hkW(),first=!w.still,k=hkK13();SI.still={t0:hkTm(),kind,first};fx13('bell',.8);if(kind==='jooga')w.yg=1;else w.kk=1;hkBoth();
 if(first){w.still=1;k.still++;S.insp=cl(S.insp+3);hkSt(-2);const d=hkRed(1);log('good',LL('🕊️ Hiljainen hetki: seisoit paikoillasi ja annoit mielen laskeutua (+3 inspiraatiota).','🕊️ A quiet moment: you stood still and let your mind settle (+3 inspiration).'));save();emit('henki',{what:'still'});
  SI.cap={txt:LL('Hiljainen hetki: inspiraatio +3, uupumus −2, synti −'+Math.round(d)+'.','Quiet moment: inspiration +3, burnout −2, sin −'+Math.round(d)+'.'),t:5}}
 else SI.cap={txt:LL('Olet jo ollut hiljaa tällä viikolla – hetki on silti kaunis.','You\'ve already been quiet this week – the moment is beautiful anyway.'),t:4}}
{const a=SI_KIRKKO.spots;SI_KIRKKO.spots=()=>{const r=a();r.push({x:400,y:350,n:LL('Hiljainen hetki','Quiet moment'),e:'🕊️',fn:()=>hkStill('kirkko')});return r}}
{const a=SI_JOOGA.spots;SI_JOOGA.spots=()=>{const r=a();r.push({x:262,y:432,n:LL('Hiljainen hetki','Quiet moment'),e:'🌸',fn:()=>hkStill('jooga')});return r}}
// ---------- Skenevihko ----------
function hkJournal(){if(!S)return[];const o=[],h=hkS(),k=hkK13(),wk=S.week,syn=Math.round(h.syn),l=hkYoga(),T=(S.tracks||[]).length;
 const tt=LL('Omatunto: ','Conscience: ')+hkLabel()+' ('+syn+'/100)';
 const eff=syn>=80?LL('Seuraukset: inspiraatiokatto '+hkCap()+', −4 energiaa ja +3 uupumusta viikossa, painajaisia ja tummuva näkymä.','Effects: inspiration cap '+hkCap()+', −4 energy and +3 burnout per week, nightmares and a darkening view.'):syn>=60?LL('Seuraukset: inspiraatiokatto '+hkCap()+', −4 energiaa viikossa ja satunnaisia painajaisia.','Effects: inspiration cap '+hkCap()+', −4 energy per week and occasional nightmares.'):syn>=40?LL('Seuraukset: −2 energiaa ja +1 uupumusta viikossa.','Effects: −2 energy and +1 burnout per week.'):syn<=15?LL('Hyvä omatunto: +2 inspiraatiota viikossa'+(syn<=8?' ja selkeä mieli studiossa':'')+'.','Clear conscience: +2 inspiration per week'+(syn<=8?' and a clear mind in the studio':'')+'.'):LL('Ei vielä haittaa.','No ill effects yet.');
 const how=LL('<br><br><b>Keinot laskea syntiä:</b><br>⛪ rukous alttarilla (−12, kerran viikossa), kynttilät (2 €, −3), Linnean ripitys (−35, 4 vk välein, tarvitsee synnin ≥ 8), penkki ja hiljainen hetki<br>🧘 jooga, gongi, nauruympyrä, suitsuke ja laulukulho<br>🍺 yhteinen tunnustaminen Torilla (pieni, mutta krapulariski)<br>🍄 metsämatka voi pyyhkiä kaiken<br>Joka toinen viikko synti laskee itsestään −1.<br><br><b>Mikä nostaa:</b> aineet, kahvi ja savu, sammuminen, väliin jäänyt keikka, rippien ja ritualien viikkoannokset.','<br><br><b>Ways to lower sin:</b><br>⛪ prayer at the altar (−12, once a week), candles (2 €, −3), Linnea\'s confession (−35, every 4 weeks, needs sin ≥ 8), the pew and the quiet moment<br>🧘 yoga, the gong, the laughter circle, incense and the singing bowl<br>🍺 confessing together at the square (small, but hangover risk)<br>🍄 a forest trip can wipe everything<br>Every second week sin drops −1 by itself.<br><br><b>What raises it:</b> substances, coffee and smoke, passing out, a missed gig, weekly doses of rituals.');
 o.push({id:'hk_state',g:'henki',e:syn>=60?'😈':syn<=15?'😇':'🕊️',t:tt,s:'open',p:syn>=50?7:syn>=30?5:3,n:[syn,100],loc:'kirkko',d:eff+how});
 // Linnean ripitys / konsertti / duetto -kalenteri
 if(h.cf&&wk-h.lastCf<4)o.push({id:'hk_cf',g:'henki',e:'🕊️',t:LL('Ripitys taas mahdollinen','Confession possible again'),s:'cal',wk:h.lastCf+4,p:3,loc:'kirkko',d:LL('Pastori Linnea ottaa sinut vastaan viikolla '+(h.lastCf+4)+'.','Pastor Linnea will see you in week '+(h.lastCf+4)+'.')});
 if(h.lastCn>0&&wk-h.lastCn<6)o.push({id:'hk_cn',g:'henki',e:'🎹',t:LL('Kirkkokonsertti taas mahdollinen','Church concert possible again'),s:'cal',wk:h.lastCn+6,p:2,loc:'kirkko',d:LL('Kanttori Toivo kysyy uudestaan viikolla '+(h.lastCn+6)+'.','Cantor Toivo asks again in week '+(h.lastCn+6)+'.')});
 if(h.lastDuet>0&&wk-h.lastDuet<4)o.push({id:'hk_duet',g:'henki',e:'🎶',t:LL('Duetto Toivon kanssa','Duet with Toivo'),s:'cal',wk:h.lastDuet+4,p:2,loc:'kirkko',d:LL('Uusi duetto onnistuu viikolla '+(h.lastDuet+4)+'.','A new duet works out in week '+(h.lastDuet+4)+'.')});
 // viikon rauhat
 {const w=hkW();o.push({id:'hk_week',g:'henki',e:'🕯️',t:LL('Viikon hiljaiset hetket','This week\'s quiet moments'),s:'open',p:2,loc:'kirkko',d:LL('Tällä viikolla: rukous '+(w.pray?'✔':'–')+' · hiljainen hetki '+(w.still?'✔':'–')+' · jooga '+(w.ygs?'✔':'–')+' · kynttilät '+(w.cd|0)+'/3. Käy sekä kirkossa että joogassa samalla viikolla ("Kaksi rauhaa").','This week: prayer '+(w.pray?'✔':'–')+' · quiet moment '+(w.still?'✔':'–')+' · yoga '+(w.ygs?'✔':'–')+' · candles '+(w.cd|0)+'/3. Visit both the church and yoga in the same week ("Two kinds of peace").')})}
 // jooga
 {const nx=HK_YGXP[l+1],x=h.yg.xp,w=hkW();o.push({id:'hk_yoga',g:'henki',e:'🧘',t:LL('Jooga: '+HK_YGLV[l],'Yoga: '+HK_YGLV[l]),s:l>=5?'done':'open',p:3,loc:'jooga',n:nx?[x,nx]:undefined,d:LL('Oma matto: 5 asentoa rytmissä, kerran viikossa. Taso nostaa energiaa viikossa ja DJ-ajoitusta. '+(w.ygs?'Tämän viikon tunti tehty.':'Tämän viikon tunti on vielä tekemättä.'),'Your mat: 5 poses in rhythm, once a week. The level raises weekly energy and DJ timing. '+(w.ygs?'This week\'s class is done.':'This week\'s class is still to do.'))});
  if(w.ygs)o.push({id:'hk_yoga_n',g:'henki',e:'🧘',t:LL('Seuraava joogatunti','Next yoga class'),s:'cal',wk:wk+1,p:2,loc:'jooga',d:LL('Uusi tunti ensi viikolla.','A new class next week.')})}
 // ystävät
 [['li','⛪'],['to','🎹'],['aa','🧘']].forEach(([f,e])=>{const lv=hkFl(f);if((h.fr[f]|0)>0||lv>0)o.push({id:'hk_fr_'+f,g:'hahmot',e,t:HK_WHO[f]+': '+HK_FRNM[lv],s:lv>=3?'done':'open',p:2,n:lv<3?[h.fr[f]|0,HK_FRL[lv+1]]:undefined,loc:f==='aa'?'jooga':'kirkko',d:lv>=3?LL('Luotettu ystävä.','A trusted friend.'):LL('Ystävyys avaa uusia keinoja: '+({li:'siunaus (3), kahvit (2), ripitys',to:'sointuneuvot (2), duetto (3)',aa:'aamuhetki (2), yksityistunti (3)'})[f],'Friendship unlocks new options: '+({li:'blessing (3), coffee (2), confession',to:'chord advice (2), duet (3)',aa:'morning moment (2), private lesson (3)'})[f])})});
 // Pahlavin kirkkopartio
 if(hkPvOn()){const spent=(h.phw|0)===wk,seen=!!(h.ph||h.phHint||h.snk);
  if(!seen)o.push({id:'hk_pv0',g:'maailma',e:'⛪',t:LL('Kirkon ympärillä liikkuu joku','Someone is lurking around the church'),s:'rumor',p:3,loc:'kirkko',d:LL('Kirkon lähellä on kuulemma nähty mies puhelin kädessä. Jos menet kirkkoon, kannattaa katsoa ympärillesi.','A man with a phone has reportedly been seen near the church. If you\'re going into the church, look around first.')});
  else o.push(spent?{id:'hk_pv',g:'maailma',e:'📸',t:LL('Pahlavin kamera on tyhjä','Pahlav\'s camera is spent'),s:'cal',wk:wk+1,p:3,loc:'kirkko',d:LL('Hän on jo julkaissut kuvan tällä viikolla: kirkkoon pääsee rauhassa. Ensi viikolla vahti jatkuu.','He has already posted a photo this week: you can go to church in peace. Next week the watch continues.')}:{id:'hk_pv',g:'maailma',e:'📸',t:LL('Pahlav vahtii kirkon ovea','Pahlav is watching the church door'),s:'open',p:4,loc:'kirkko',d:LL('Keila näkyy maassa: punainen = hän näkee sinut, keltainen = ei, vihreä = ystävä. Kuva vaatii hetken yhtäjaksoista näkyvyyttä – odota hänen katsovan muualle tai kierrä puiden taakse. Livahduksia: '+(h.snk|0)+'.','The cone shows on the ground: red = he sees you, yellow = he doesn\'t, green = a friend. A photo needs a moment of unbroken sight – wait until he looks away or circle behind the trees. Sneak-ins: '+(h.snk|0)+'.')})}
 return o}
if(typeof jReg==='function')jReg(hkJournal);
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k13s_still',e:'🕊️',n:LL('Kuuntele hiljaisuutta','Listening to the silence'),d:LL('Pidä hiljainen hetki kirkossa tai joogapaikalla.','Take a quiet moment at the church or the yoga studio.'),t:'s',c:()=>(S.hk?.k13?.still|0)>=1},
 {id:'k13s_clear',e:'✨',n:LL('Selkeä mieli','Clear mind'),d:LL('Astu studioon, kun omatunto on lähes puhdas.','Step into the studio when your conscience is nearly clean.'),t:'s',c:()=>(S.hk?.k13?.clear|0)>=1}]);

// ============================================================================================
// K14: Jörön kotiviini ja henki (kohtuus), äänet ja ikonit
// Tila S.hk.k14={jw:bittimaski 1=Linnea 2=Aamu (Jörön viinistä juteltu)}. Jörön viini on kohtuullista: HK_TAKE.joroviini on mitätön, hkJrWine() lisää syntiä enintään 0,3 / viikko.
// Julkinen: hkJrWine() (hahmot.js/E voi kutsua maistelun jälkeen, tai emit('jrwine')), hkJrTalk(who 'li'|'aa'). S.jr luetaan vain suojatusti.
// ============================================================================================
function hkK14(){const h=hkS();let k=h.k14;if(!k||typeof k!=='object')k=h.k14={};k.jw=Math.max(0,Math.min(3,Math.floor(+k.jw||0)));return k}
on('load',()=>{try{hkK14()}catch(e){}});
HK_TAKE.joroviini=.2;
function hkJrWine(){if(!S)return 0;try{return hkOnce('jrw')?hkAdd(.3):0}catch(e){return 0}}
on('jrwine',()=>{try{hkJrWine()}catch(e){}});
const hkJrN=()=>{try{return Object.keys((S.jr&&S.jr.wn)||{}).length}catch(e){return 0}};
function hkJrTalk(who){const k=hkK14(),bit=who==='aa'?2:1,first=!(k.jw&bit),n=hkJrN(),li=who!=='aa';let ex='';
 if(first){k.jw|=bit;S.insp=cl(S.insp+2);hkFr(li?'li':'aa',1);ex=LL('Inspiraatio +2, ystävyys +1.','Inspiration +2, friendship +1.');save();emit('henki',{what:'jorowine',who:li?'li':'aa'})}
 const t=li?LL('Linnea kuuntelee ja hymyilee: "Metsän viikinki ja hänen jumalten nimiset viininsä. Sakramenttiviiniä se ei ole, mutta kohtuus on vanhempi hyve kuin yksikään jumala. Pieni maistiainen ystävien kesken ei paina omatuntoa – tavat painavat, eivät maistiaiset."'+(n>=3?' Hän nostaa kulmaansa: "Jo kolme eri versiota? Siinä on jo harrastus. Mutta onhan virsikirjassakin useampi painos."':''),'Linnea listens and smiles: "The Viking of the forest and his wines named after gods. It isn\'t sacramental wine, but moderation is an older virtue than any god. A small taste among friends doesn\'t weigh on the conscience – habits weigh, not tastings."'+(n>=3?' She raises an eyebrow: "Three different versions already? That\'s a hobby. But the hymnal has several editions too."':''))
  :LL('Aamu istuu hetken hiljaa ja sanoo sitten: "Viini on kuin hengitys: sitä ei saa pidättää eikä siihen saa hukkua. Jos se maistuu kohtuudella, se on vain maku. Ja se, että hän tarjoaa lapsille mehua ja kuskille vettä, on jo puoli joogaa."','Aamu sits quietly for a moment and then says: "Wine is like breath: you mustn\'t hold it or drown in it. If it\'s taken in moderation, it\'s just a flavour. And the fact that he offers the kids juice and the driver water is already half of yoga."'+(n>=3?' She smiles: "Three different versions? Sounds like the tea corner."':''));
 hkSayS(li?ic14('church','⛪')+' '+HK_WHO.li:ic14('lotus','🪷')+' '+HK_WHO.aa,t,ex,li?()=>hkPastor():()=>hkAamu(),li?'linnea':'aamu')}
{const add=(nm,who)=>{const f=window[nm];if(typeof f!=='function')return;window[nm]=function(){const r=f.apply(this,arguments);
 try{if(jr14Met()&&dlg&&dlg.opts&&screen==='inside'){const k=hkK14(),done=!!(k.jw&(who==='aa'?2:1));dlg.opts.splice(Math.max(0,dlg.opts.length-1),0,{t:LL('🍷 Kysy Jörön viinistä','🍷 Ask about Jörö\'s wine'),sub:done?LL('Keskustelu käyty','Already discussed'):LL('Ilmainen · inspiraatio +2, ystävyys +1 · kerran','Free · inspiration +2, friendship +1 · once'),fn:()=>hkJrTalk(who)});renderDlg()}}catch(e){}
 return r}};
 add('hkPastor','li');add('hkAamu','aa')}
// äänet: värilasi ja penkki
{const w=(nm,fn)=>{const f=window[nm];if(typeof f==='function')window[nm]=fn(f)};
 w('hkGlass',f=>function(){fx14('glass',null,.5);return f.apply(this,arguments)});
 w('hkSit',f=>function(){fx14('wood',null,.5);return f.apply(this,arguments)})}
function hkJournal14(){if(!S||!jr14Met())return[];const k=hkK14();if((k.jw&3)===3)return[];
 return[{id:'k14f_hk_wine',g:'henki',e:'🍷',t:LL('Jörön viini ja kohtuus','Jörö\'s wine and moderation'),s:'open',p:2,loc:'kirkko',n:[(k.jw&1?1:0)+(k.jw&2?1:0),2],d:LL('Kysy pastori Linnealta (kirkko) ja opettaja Aamulta (jooga) mitä he ajattelevat Jörön kotiviinistä. Maistelu on kohtuullista eikä paina omatuntoa merkittävästi.','Ask Pastor Linnea (church) and Teacher Aamu (yoga) what they think of Jörö\'s home wine. Tasting is moderate and doesn\'t weigh much on the conscience.')}]}
if(typeof jReg==='function')jReg(hkJournal14);
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k14f_kohtuus',e:'🍷',n:LL('Kohtuus kunniassa','Moderation in honour'),d:LL('Juttele sekä pastori Linnean että opettaja Aamun kanssa Jörön viinistä.','Talk to both Pastor Linnea and Teacher Aamu about Jörö\'s wine.'),t:'s',c:()=>((S.hk?.k14?.jw|0)&3)===3}]);
