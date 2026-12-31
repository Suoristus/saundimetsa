// ================= Meta: aloitusruutu, opastus, saavutukset, asetukset, tallennukset, kosketus, viimeistely =================
// Ei omaa pelilogiikkaa: kuuntelee väylää (load, week, release, partyEnd, screen, hud, frame, ready) ja omistaa omat DOM-kerroksensa.
// Julkista muille: SETTINGS.reduceFx / .mute / .fontSize / .touch / .ambience, S.me (ks. on('load')), tapahtuma 'achievement'(saavutus).
const ME_SKEY=KEY+'_set',ME_HALL=KEY+'_hall',ME_BAK=KEY+'_bak',ME_SLOT=n=>KEY+'_s'+n,ME_HMAX=120,ME_SLOTS=3;
const meLS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const meJ=t=>{try{return JSON.parse(t)}catch(e){return null}};
const meN=(v,d)=>{v=+v;return isFinite(v)?v:(d||0)};
const meFi=n=>{try{return Math.round(meN(n)).toLocaleString(LL('fi','en'))}catch(e){return''+Math.round(meN(n))}};
// Ohjeteksti: pöytä (näppäimet) tai kosketus (MB). MB määritellään mobile.js:ssä, joten tarkistus tehdään vasta kutsuhetkellä.
const meK=(desk,touch)=>(typeof MB!=='undefined'&&MB)?touch:desk;

// ---------- Asetukset (oma localStorage-avain, ei S:ssä) ----------
const ME_SDEF={meVol:1,mute:false,reduceFx:false,cvd:false,fontSize:0,touch:'auto',ambience:true,sfx:true,hints:true,kysy:true,kutsu:false,harv:0,mitt:0,nain:false,nuoli:true,biisit:true,soky:false,mus:true,zoom:1,keikka:''};
function meLoadSettings(){
 const d=meJ(meLS.get(ME_SKEY))||{};let rm=false;
 try{rm=typeof matchMedia==='function'&&!!matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 SETTINGS.meVol=Math.max(0,Math.min(1,meN(d.meVol??d.vol,1)));
 SETTINGS.mute=!!d.mute;SETTINGS.reduceFx=d.reduceFx==null?rm:!!d.reduceFx;SETTINGS.cvd=!!d.cvd;
 SETTINGS.fontSize=Math.max(0,Math.min(2,Math.round(meN(d.fontSize))));
 SETTINGS.touch=['auto','on','off'].includes(d.touch)?d.touch:'auto';
 SETTINGS.ambience=d.ambience==null?true:!!d.ambience;SETTINGS.sfx=d.sfx==null?true:!!d.sfx;SETTINGS.hints=d.hints==null?true:!!d.hints;SETTINGS.kysy=d.kysy==null?true:!!d.kysy;SETTINGS.kutsu=!!d.kutsu;SETTINGS.harv=Math.max(0,Math.min(3,Math.floor(+d.harv||0)));SETTINGS.mitt=[1,2].includes(+d.mitt)?+d.mitt:0;SETTINGS.nain=!!d.nain;SETTINGS.nuoli=d.nuoli==null?true:!!d.nuoli;SETTINGS.soky=!!d.soky;SETTINGS.biisit=SETTINGS.soky&&d.biisit!==false; // K130: artistien biisit soivat vasta, kun pelaaja on itse valinnut (soky = kysytty)
 SETTINGS.mus=d.mus==null?true:!!d.mus; // mus: valikon musiikki (K126) · kutsu: pelaaja on vastannut, haluaako palautekysymyksiä (js/palaute.js, K120) · nuoli: opasnuoli kylässä (js/opas.js) · biisit: artistien biisit taustalla (js/soitin.js)
 SETTINGS.zoom=Math.max(.5,Math.min(2,meN(d.zoom,1)||1)); // kartan zoomaus (proto3d/zoomaus.js)
 SETTINGS.keikka=d.keikka==='p'||d.keikka==='v'?d.keikka:''; // keikan asento puhelimella (js/dj.js, K94)
 meApplySettings()}
function meSaveSettings(){const o={};for(const k in ME_SDEF)o[k]=SETTINGS[k];meLS.set(ME_SKEY,JSON.stringify(o))}
function meApplySettings(){
 SETTINGS.vol=SETTINGS.mute?0:SETTINGS.meVol;
 try{if(typeof master!=='undefined'&&master)master.gain.value=.6*(typeof vol==='number'?vol:1)*SETTINGS.vol}catch(e){}
 meAmbLast=-1;
 try{const c=document.body.classList;c.toggle('me-rfx',!!SETTINGS.reduceFx);c.toggle('me-f1',SETTINGS.fontSize===1);c.toggle('me-f2',SETTINGS.fontSize===2);c.toggle('me-cvd',!!SETTINGS.cvd)}catch(e){}
 meIcoSync()}
// K14: yläkulman pikanapit (vihko, mykistys, tauko): game-icons-ikoni tai emoji-vara
function meIcoSync(){try{
 const set=(e,n,emo)=>{if(!e)return;let s='';try{s=asIcon(n,22)}catch(x){}e.innerHTML=s||emo};
 set(meDom.jb,'notebook','📓');set(meDom.pbtn,'pause-button','⏸');set(meDom.mute,SETTINGS.mute?'sound-off':'sound-on',SETTINGS.mute?'🔇':'🔊')}catch(e){}}
function meSet(k,v){
 if(k==='vol'||k==='meVol'){SETTINGS.meVol=Math.max(0,Math.min(1,meN(v,1)));if(SETTINGS.meVol>0)SETTINGS.mute=false}
 else if(k==='fontSize')SETTINGS.fontSize=Math.max(0,Math.min(2,Math.round(meN(v))));
 else if(k==='keikka')SETTINGS.keikka=v==='p'||v==='v'?v:''; // K94: keikan asento puhelimella
 else if(k==='touch')SETTINGS.touch=['auto','on','off'].includes(v)?v:'auto';
 else if(k in ME_SDEF)SETTINGS[k]=v===true||v==='true'||v===1||v==='1';
 if(k==='biisit')SETTINGS.soky=true; // K130: pelaaja on valinnut itse
 if(k==='kysy'&&SETTINGS.kysy)SETTINGS.harv=0; // kysymykset uudelleen päälle: tavallinen väli
 meApplySettings();meSaveSettings();meSync()}

// ---------- Saavutukset ----------
// t: 's' tilasta (tarkistetaan aina, myös takautuvasti vanhalle tallennukselle), 'r' julkaisusta (x=biisi), 'p' bileistä (x=partyEnd-info)
const meQ=()=>Math.max(0,...((S&&S.tracks)||[]).map(t=>meN(t&&t.q)));
const meGearSum=()=>Object.values((S&&S.gear)||{}).reduce((a,b)=>a+meN(b),0);
const meSetOk=x=>x.kind==='set';
const ME_ACH=[
 {id:'eka',e:'🎹',n:LL('Ensimmäinen pörinä','First Whirr'),d:LL('Julkaise ensimmäinen biisisi.','Release your first track.'),t:'s',c:()=>S.tracks.length>=1},
 {id:'q50',e:'👍',n:LL('Ihan kelpo jumputus','Decent Thumping'),d:LL('Tee biisi, jonka laatu on vähintään 50.','Make a track with quality of at least 50.'),t:'s',c:()=>meQ()>=50},
 {id:'q75',e:'🔥',n:LL('Tanssilattian täyte','Dancefloor Filler'),d:LL('Tee biisi, jonka laatu on vähintään 75.','Make a track with quality of at least 75.'),t:'s',c:()=>meQ()>=75},
 {id:'q90',e:'🌋',n:LL('Kvanttikiuas kuumana','Quantum Kiln on Fire'),d:LL('Tee biisi, jonka laatu on vähintään 90.','Make a track with quality of at least 90.'),t:'s',c:()=>meQ()>=90},
 {id:'q100',e:'💯',n:LL('Täydellinen pörinä','Perfect Whirr'),d:LL('Tee sadan pisteen biisi. Metsä hiljenee kunnioituksesta.','Make a 100-point track. The forest falls silent in respect.'),t:'s',c:()=>meQ()>=100,h:1},
 {id:'t5',e:'💿',n:LL('Viiden biisin EP','Five-Track EP'),d:LL('Julkaise 5 biisiä.','Release 5 tracks.'),t:'s',c:()=>S.tracks.length>=5},
 {id:'t10',e:'📀',n:LL('Pitkäsoitto','Full-Length Album'),d:LL('Julkaise 10 biisiä.','Release 10 tracks.'),t:'s',c:()=>S.tracks.length>=10},
 {id:'t20',e:'🏭',n:LL('Pörinätehdas','Whirr Factory'),d:LL('Julkaise 20 biisiä. Nukutko sinä koskaan?','Release 20 tracks. Do you ever sleep?'),t:'s',c:()=>S.tracks.length>=20},
 {id:'q20',e:'🎨',n:LL('Taidetta se on tämäkin','It\'s Art, Too'),d:LL('Julkaise biisi, jonka laatu jää alle 20.','Release a track with quality below 20.'),t:'r',c:x=>meN(x.q,50)<20},
 {id:'pitka',e:'📜',n:LL('Otsikko pidempi kuin biisi','Title Longer Than the Track'),d:LL('Julkaise biisi, jonka nimessä on vähintään 40 merkkiä.','Release a track with a name of at least 40 characters.'),t:'r',c:x=>String(x.name||'').length>=40},
 {id:'nopea',e:'🪰',n:LL('Hirvikärpäsen tempo','Moose Fly Tempo'),d:LL('Julkaise biisi, jonka tempo on vähintään 165 BPM.','Release a track with a tempo of at least 165 BPM.'),t:'r',c:x=>meN(x.bpm)>=165},
 {id:'hidas',e:'🐌',n:LL('Suohumppa','Bog Bounce'),d:LL('Julkaise biisi, jonka tempo on enintään 125 BPM.','Release a track with a tempo of at most 125 BPM.'),t:'r',c:x=>x.bpm!=null&&meN(x.bpm,148)<=125},
 {id:'outo',e:'🌀',n:LL('Vinksin vonksin','Wibbly Wobbly'),d:LL('Julkaise biisi, jonka outous on vähintään 95.','Release a track with weirdness of at least 95.'),t:'r',c:x=>meN(x.w)>=95},
 {id:'siisti',e:'👔',n:LL('Liian siistiä suomisaundiksi','Too Tidy for Suomisaundi'),d:LL('Julkaise biisi, jonka outous on enintään 10.','Release a track with weirdness of at most 10.'),t:'r',c:x=>x.w!=null&&meN(x.w,55)<=10,h:1},
 {id:'hihna',e:'⚙️',n:LL('Liukuhihna','Assembly Line'),d:LL('Julkaise biisi kolmena viikkona putkeen.','Release a track three weeks in a row.'),t:'r',c:(x,st)=>st.relStreak>=3},
 {id:'tupla',e:'♻️',n:LL('Uusintapainos','Reissue'),d:LL('Julkaise kaksi samannimistä biisiä.','Release two tracks with the same name.'),t:'r',c:x=>S.tracks.filter(t=>t&&t.name===x.name).length>=2,h:1},
 {id:'keikka1',e:'🛋️',n:LL('Olohuoneen sankari','Living Room Hero'),d:LL('Soita ensimmäinen settisi loppuun.','Play your first set to the end.'),t:'p',c:meSetOk},
 {id:'selva',e:'💧',n:LL('Vesilinja','Water Line'),d:LL('Soita setti täysin selvin päin.','Play a set completely sober.'),t:'p',c:x=>meSetOk(x)&&meN(x.sek)<1},
 {id:'sekava',e:'😵‍💫',n:LL('Kuka mä oon ja mikä tää nappi on','Who Am I and What Is This Button'),d:LL('Soita setti loppuun pahasti sekaisin.','Play a set to the end while seriously out of it.'),t:'p',c:x=>meSetOk(x)&&meN(x.sek)>=60},
 {id:'acc90',e:'🎯',n:LL('Tarkka käsi','Steady Hand'),d:LL('Saavuta DJ-setissä vähintään 90 %:n osumatarkkuus.','Reach at least 90% hit accuracy in a DJ set.'),t:'p',c:x=>meSetOk(x)&&meN(x.acc)>=.9},
 {id:'acc98',e:'🤖',n:LL('Metronomi-ihminen','Human Metronome'),d:LL('Käytännössä täydellinen DJ-setti (98 %).','Practically perfect DJ set (98%).'),t:'p',c:x=>meSetOk(x)&&meN(x.acc)>=.98},
 {id:'acc20',e:'🫠',n:LL('Miksaus on mielentila','Mixing Is a State of Mind'),d:LL('Soita setti alle 20 % osumatarkkuudella.','Play a set with under 20% hit accuracy.'),t:'p',c:x=>meSetOk(x)&&x.acc!=null&&meN(x.acc)<.2,h:1},
 {id:'kombo',e:'🧙',n:LL('Sekaisin mutta tahdissa','Wasted but in Time'),d:LL('Pidä 90 %:n tarkkuus, vaikka maailma heiluu.','Keep 90% accuracy even while the world wobbles.'),t:'p',c:x=>meSetOk(x)&&meN(x.acc)>=.9&&meN(x.sek)>=35,h:1},
 {id:'sammui',e:'🌿',n:LL('Sammalpeti','Moss Bed'),d:LL('Sammu bileissä.','Pass out at a party.'),t:'p',c:x=>x.kind==='passout'},
 {id:'sammui3',e:'🐜',n:LL('Muurahaispesän vakioasiakas','Ant Hill Regular'),d:LL('Sammu kolme kertaa.','Pass out three times.'),t:'p',c:(x,st)=>st.passouts>=3,h:1},
 {id:'myoha',e:'⏰',n:LL('Akateeminen varttitunti','Academic Quarter'),d:LL('Myöhästy omalta keikaltasi kokonaan.','Miss your own gig entirely.'),t:'p',c:x=>x.kind==='late'},
 {id:'seura',e:'🦋',n:LL('Seurapiiriperhonen','Social Butterfly'),d:LL('Juttele viiden eri tyypin kanssa samoissa bileissä.','Chat with five different people at the same party.'),t:'p',c:x=>meN(x.chats)>=5},
 {id:'tanssi',e:'🕺',n:LL('Jalka vipattaa','Tapping Feet'),d:LL('Tanssi kolmesti samoissa bileissä.','Dance three times at the same party.'),t:'p',c:x=>meN(x.danced)>=3},
 {id:'suoraan',e:'🚶',n:LL('Suoraan asiaan','Straight to Business'),d:LL('Soita setti juttelematta kenellekään ja tanssimatta.','Play a set without chatting with anyone or dancing.'),t:'p',c:x=>meSetOk(x)&&!meN(x.chats)&&!meN(x.danced)},
 {id:'katto',e:'🎆',n:LL('Katto irtosi (vaikka oltiin ulkona)','The Roof Came Off (Even Though We Were Outside)'),d:LL('Soita setti huippufiiliksessä (95+).','Play a set at peak vibe (95+).'),t:'p',c:x=>meSetOk(x)&&meN(x.fiilis)>=95},
 {id:'vieras5',e:'🎟️',n:LL('Vakiokasvo','Familiar Face'),d:LL('Käy viisissä bileissä vieraana.','Attend five parties as a guest.'),t:'p',c:(x,st)=>st.guest>=5},
 {id:'omat',e:'🏕️',n:LL('Itse tehty, itse tanssittu','Home-Made, Home-Danced'),d:LL('Järjestä omat bileet ja soita niissä.','Throw your own party and play at it.'),t:'p',c:x=>meSetOk(x)&&x.mode==='own'},
 {id:'keikka10',e:'🎧',n:LL('Rutinoitunut','Seasoned'),d:LL('Soita 10 settiä.','Play 10 sets.'),t:'p',c:(x,st)=>st.sets>=10},
 {id:'keikka25',e:'🚐',n:LL('Pakettiauto on toinen koti','The Van Is a Second Home'),d:LL('Soita 25 settiä.','Play 25 sets.'),t:'p',c:(x,st)=>st.sets>=25},
 {id:'festari',e:'🎪',n:LL('Isolla lavalla','On the Big Stage'),d:LL('Soita festivaalilla.','Play at a festival.'),t:'p',c:(x,st)=>meSetOk(x)&&x.mode==='gig'&&((x.gig&&x.gig.venue==='festival')||st.maxLvl>=3)},
 {id:'kiertue',e:'✈️',n:LL('Passi mukaan','Passport Packed'),d:LL('Soita keikka ulkomailla tai Euroopan festarikiertueella.','Play a gig abroad or on a European festival tour.'),t:'p',c:(x,st)=>meSetOk(x)&&x.mode==='gig'&&(!!(x.gig&&x.gig.abroad)||st.maxLvl>=6)},
 {id:'legenda',e:'👑',n:LL('Suomisaundin legenda','Legend of Suomisaundi'),d:LL('Valloita Suuren Metsäfestivaalin päälava.','Conquer the main stage of the Great Forest Festival.'),t:'s',c:()=>!!S.won},
 {id:'fan100',e:'🙋',n:LL('Sata sielua','A Hundred Souls'),d:LL('Kerää 100 fania.','Gather 100 fans.'),t:'s',c:()=>S.fans>=100},
 {id:'fan1000',e:'🙌',n:LL('Tuhat tanssijaa','A Thousand Dancers'),d:LL('Kerää 1 000 fania.','Gather 1,000 fans.'),t:'s',c:()=>S.fans>=1000},
 {id:'fan10000',e:'🌍',n:LL('Kymppitonni','Ten Grand'),d:LL('Kerää 10 000 fania.','Gather 10,000 fans.'),t:'s',c:()=>S.fans>=10000},
 {id:'raha1000',e:'🧦',n:LL('Sukanvarsi','Sock Stash'),d:LL('Pidä tilillä 1 000 € kerralla.','Hold 1,000 € in your account at once.'),t:'s',c:()=>S.money>=1000},
 {id:'raha5000',e:'💰',n:LL('Metsäkapitalisti','Forest Capitalist'),d:LL('Pidä tilillä 5 000 € kerralla.','Hold 5,000 € in your account at once.'),t:'s',c:()=>S.money>=5000},
 {id:'miinus',e:'📉',n:LL('Tili punaisella','Account in the Red'),d:LL('Vie tilisi miinukselle.','Take your account into the negative.'),t:'s',c:()=>S.money<0},
 {id:'nosauna',e:'🥶',n:LL('Hikoilematon','Sweatless'),d:LL('Elä 10 viikkoa putkeen käymättä saunassa. Miten kehtaat.','Go 10 weeks in a row without visiting the sauna. How dare you.'),t:'s',c:st=>st.noSauna>=10},
 {id:'sauna5',e:'🛖',n:LL('Löylynlyöjä','Löyly Lord'),d:LL('Käy saunassa viitenä viikkona.','Visit the sauna on five weeks.'),t:'s',c:st=>st.sauna>=5},
 {id:'tyo5',e:'📦',n:LL('Trukkikortti','Forklift License'),d:LL('Tee päivätöitä viitenä viikkona.','Do day jobs on five weeks.'),t:'s',c:st=>st.job>=5},
 {id:'metsa5',e:'🍄',n:LL('Sienestäjä','Mushroom Picker'),d:LL('Tee viisi metsäretkeä.','Take five forest trips.'),t:'s',c:st=>st.forest>=5},
 {id:'akku',e:'🪫',n:LL('Akku tyhjä','Battery Dead'),d:LL('Laske energiasi viiteen tai alle.','Drop your energy to 5 or below.'),t:'s',c:()=>S.energy<=5},
 {id:'muusa',e:'✨',n:LL('Muusa kylässä','Muse Visiting'),d:LL('Nosta inspiraatio sataan.','Raise inspiration to 100.'),t:'s',c:()=>S.insp>=100},
 {id:'gear1',e:'🎛️',n:LL('Kirpparilta ylöspäin','Up from the Flea Market'),d:LL('Päivitä jokin laite.','Upgrade a piece of gear.'),t:'s',c:()=>meGearSum()>=1},
 {id:'gearmax',e:'🏆',n:LL('Legendaarinen kalusto','Legendary Rig'),d:LL('Päivitä kaikki laitteet huippuunsa.','Upgrade all your gear to the max.'),t:'s',c:()=>{const v=Object.values(S.gear||{});return v.length>=3&&v.every(x=>meN(x)>=3)}},
 {id:'vk26',e:'🗓️',n:LL('Puoli vuotta pörinää','Half a Year of Whirring'),d:LL('Selviä puolen vuoden (24 viikon) yli.','Survive past half a year (24 weeks).'),t:'s',c:()=>S.week>=24},
 {id:'vk52',e:'🎂',n:LL('Vuosi metsässä','A Year in the Forest'),d:LL('Selviä koko vuoden (48 viikkoa) yli.','Survive past a whole year (48 weeks).'),t:'s',c:()=>S.week>=49},
 {id:'tutor',e:'🎓',n:LL('Opinhaluinen','Eager Learner'),d:LL('Käy opastus loppuun.','Finish the tutorial.'),t:'s',c:st=>!!st.tutDone},
 {id:'vienti',e:'💾',n:LL('Varmuuden vuoksi','Just in Case'),d:LL('Vie tallennuksesi tekstinä talteen.','Export your save as text for safekeeping.'),t:'s',c:st=>!!st.exported},
 {id:'keraaja',e:'🧺',n:LL('Keräilijä','Collector'),d:LL('Avaa 25 saavutusta.','Unlock 25 achievements.'),t:'s',c:()=>Object.keys(S.me.ach).length>=25},
 // Uudempi sisältö (hahmot.js, party.js, studio.js). Kentät voivat puuttua, joten kaikki tarkistukset ovat varovaisia.
 {id:'mm_tutustu',e:'🪶',n:LL('Mohikaanin tuttavuus','Meeting Mullet Mohikaani'),d:LL('Tutustu Mullet Mohikaaniin.','Get to know Mullet Mohikaani.'),t:'s',c:()=>meN(S.hm?.mm?.met)>=1},
 {id:'mm_retki',e:'🧭',n:LL('Retkeilijä','Trail Hiker'),d:LL('Tee ensimmäinen opastusmatka Mohikaanin kanssa.','Take your first guided trip with Mohikaani.'),t:'s',c:()=>meN(S.hm?.mm?.trips)>=1},
 {id:'mm_oppi',e:'📚',n:LL('Viiden opin mies','Man of Five Lessons'),d:LL('Opi kaikki viisi opastusmatkan opetusta.','Learn all five lessons of the guided trips.'),t:'s',c:()=>Object.keys(S.hm?.mm?.perks||{}).length>=5},
 {id:'mohi_biisi',e:'💇',n:LL('Mohikaanin mitta','Mohikaani\'s Measure'),d:LL('Omista biisi Mullet Mohikaanille.','Dedicate a track to Mullet Mohikaani.'),t:'s',c:()=>(S.tracks||[]).some(t=>!!t&&t.ded==='mohi')},
 {id:'liekki_biisi',e:'🎤',n:LL('Liekin lämmöllä','With Liekki\'s Warmth'),d:LL('Omista biisi Liekki Late -managerille.','Dedicate a track to Liekki Late, your manager.'),t:'s',c:()=>(S.tracks||[]).some(t=>!!t&&t.ded==='liekki')},
 {id:'liekki_bileet',e:'🎉',n:LL('Liekin isot bileet','Liekki\'s Big Party'),d:LL('Soita loppuun Liekin järjestämät isot bileet.','Play to the end the big party thrown by Liekki.'),t:'p',c:x=>meSetOk(x)&&!!x.gig&&/Liekin|Liekki/.test(String(x.gig.n||''))},
 {id:'poliisi',e:'🚨',n:LL('Naapurin soitto','Neighbour\'s Call'),d:LL('Virkavalta sammutti bileesi. Naapuri kiittää.','The authorities shut down your party. The neighbour thanks you.'),t:'p',c:x=>x.kind==='police'},
 {id:'itamaa',e:'🧿',n:LL('Itämaan tuulet','Winds of the Orient'),d:LL('Julkaise biisi arabialaisella tai unkarilaisella asteikolla.','Release a track in the Arabic or Hungarian scale.'),t:'r',c:x=>!!x&&(x.sc==='arab'||x.sc==='hung')},
 {id:'bassoliuku',e:'🎢',n:LL('Bassoliukumäki','Bass Slide'),d:LL('Julkaise biisi, jonka bassorivillä on liukuja.','Release a track with slides in its bass line.'),t:'r',c:x=>!!x&&Array.isArray(x.p&&x.p.bsl)&&x.p.bsl.some(Boolean)},
 // Siwa2000-kauppa ja kalja studiossa (siwa.js). S.siwa voi puuttua, joten kaikki luetaan varovasti meN/?.-ketjulla.
 {id:'siwa_kanta',e:'🛒',n:LL('Siwan kanta-asiakas','Siwa Regular'),d:LL('Osta Siwa2000:sta ensimmäinen kalja tai Kari Pihvi.','Buy your first beer or Kari Pihvi from Siwa2000.'),t:'s',c:()=>meN(S.siwa?.st?.beers)>=1||meN(S.siwa?.st?.kp)>=1},
 {id:'siwa_sammui',e:'💤',n:LL('Sammui studioon','Passed Out in the Studio'),d:LL('Sammu studioon kaljasession jälkeen.','Pass out in the studio after a beer session.'),t:'s',c:()=>meN(S.siwa?.st?.passouts)>=1},
 {id:'siwa_hitti',e:'🎶',n:LL('Humalainen hitti','Drunken Hit'),d:LL('Julkaise biisi, joka syntyi kaljasession aikana.','Release a track that was born during a beer session.'),t:'s',c:()=>meN(S.siwa?.st?.drunkRel)>=1},
 {id:'siwa_pantti',e:'🍾',n:LL('Pullonpalauttaja','Bottle Returner'),d:LL('Palauta Siwan kassalle 24 tyhjää pulloa.','Return 24 empty bottles to the Siwa checkout.'),t:'s',c:()=>meN(S.siwa?.st?.pantti)>=24},
 {id:'siwa_kierre',e:'☕',n:LL('Kahvikierre','Coffee Spiral'),d:LL('Juo Kari Pihviä kahtena peräkkäisenä viikkona. Kahvi ei ole vitsi.','Drink Kari Pihvi two weeks in a row. Coffee is no joke.'),t:'s',c:()=>S.siwa?.crash?.lvl===2,h:1},
 {id:'siwa_pihvi',e:'🥴',n:LL('Mestari Pihvi','Master Pihvi'),d:LL('Juo kymmenen Kari Pihviä.','Drink ten Kari Pihvis.'),t:'s',c:()=>meN(S.siwa?.st?.kp)>=10},
 // Oma hahmo ja logo (K12)
 {id:'pc_nimi',e:'🎤',n:LL('Taiteilijanimi','Stage Name'),d:LL('Luo oma artisti ja valitse sille nimi.','Create your own artist and pick a name for them.'),t:'s',c:()=>pcHas()},
 {id:'pc_look',e:'🧑‍🎤',n:LL('Oma tyyli','Own Style'),d:LL('Muokkaa hahmosi ulkonäköä oletuksesta.','Change your character\'s look from the default.'),t:'s',c:()=>pcHas()&&!!S.pc.lk},
 {id:'pc_logo',e:'🖼️',n:LL('Brändi kuntoon','Brand in Order'),d:LL('Suunnittele artistillesi oma logo.','Design your artist a logo of your own.'),t:'s',c:()=>pcHas()&&!!S.pc.lg},
 {id:'pc_ren',e:'🔁',n:LL('Uusi nimi, uusi elämä','New Name, New Life'),d:LL('Vaihda artistinimesi kesken uran.','Change your artist name in the middle of your career.'),t:'s',c:()=>pcHas()&&meN(S.pc.ren)>=1,h:1},
 // Skenevihko ja vuosikortti (K13)
 {id:'k13a_vihko',e:'📓',n:LL('Muistiinpanoja metsästä','Notes from the Forest'),d:LL('Avaa Skenevihko (J).','Open the Scene Notebook (J).'),t:'s',c:()=>meN(meSt()&&meSt().jOpen)>=1},
 {id:'k13a_pin',e:'📌',n:LL('Silmällä pidettävä','Keeping an Eye on It'),d:LL('Kiinnitä merkintä Skenevihosta tavoitteeksi.','Pin an entry from the Scene Notebook as your goal.'),t:'s',c:()=>meN(meSt()&&meSt().jPin)>=1},
 {id:'k13a_kortti',e:'🎴',n:LL('Vuosi kortilla','The Year on a Card'),d:LL('Katso vuosikortti ”Vuosi skenessä”.','View the “Year in the Scene” card.'),t:'s',c:()=>meN(meSt()&&meSt().cards)>=1},
 {id:'k13a_kirjuri',e:'🖋️',n:LL('Skenen kirjuri','Scribe of the Scene'),d:LL('Selaa vihkoa ahkerasti – kahdenkymmenenviiden avauksen verran.','Browse the notebook diligently – twenty-five openings’ worth.'),t:'s',c:()=>meN(meSt()&&meSt().jOpen)>=25,h:1}];
// muiden moduulien saavutukset: window.ME_EXTRA=[...] (ladataan ennen meta.js:ää). kp:1 = vain kaupungeissa, piilossa kun ne ovat kiinni (K92)
if(Array.isArray(window.ME_EXTRA))window.ME_EXTRA.forEach(a=>{if(a&&a.id&&(!a.kp||kpAuki())&&!ME_ACH.some(b=>b.id===a.id))ME_ACH.push(a)});
const ME_ACHI={};ME_ACH.forEach(a=>ME_ACHI[a.id]=a);
let meHilj=false; // hahmonluonnin saavutukset kirjataan ilman ilmoituksia, jotta alku on rauhallinen (K126)
let meHall=(meJ(meLS.get(ME_HALL))||{}).ach||{};if(typeof meHall!=='object')meHall={};
const meSt=()=>S&&S.me&&S.me.st;
function meUnlock(id,quiet){
 const a=ME_ACHI[id];if(!a||!S||!S.me||S.me.ach[id])return false;
 S.me.ach[id]=S.week||1;
 if(!meHall[id]){meHall[id]=1;meLS.set(ME_HALL,JSON.stringify({ach:meHall}))}
 if(!quiet&&!meHilj){try{log('good',LL('🏆 Saavutus: '+a.n+'.','🏆 Achievement: '+a.n+'.'))}catch(e){}
  meToast('<span class="me-te">'+a.e+'</span><div><small>'+LL('Saavutus avattu','Achievement unlocked')+'</small><b>'+esc(a.n)+'</b><i>'+esc(a.d)+'</i></div>','ach');meChime()}
 emit('achievement',a);return true}
function meCheck(t,x,quiet){
 const st=meSt();if(!st)return;
 for(const a of ME_ACH){if(S.me.ach[a.id])continue;
  if(a.t!=='s'&&a.t!==t)continue;
  let ok=false;try{ok=a.t==='s'?a.c(st):a.c(x||{},st)}catch(e){}
  if(ok)meUnlock(a.id,quiet)}}
function meAchCount(){return S&&S.me?Object.keys(S.me.ach).filter(k=>ME_ACHI[k]).length:0}

// ---------- S.me: alustus ja tilastojen keruu ----------
// S.me={v,ach:{id:viikko},hist:[fanit viikoittain, enintään ME_HMAX],h0:pudotettujen viikkojen määrä,tut:opastusvaihe (-1=ei),st:{...laskurit}}
const ME_ST0={sets:0,gigs:0,own:0,guest:0,parties:0,passouts:0,lates:0,bestAcc:0,chats:0,danced:0,maxLvl:-1,earn:0,gigEarn:0,bestPay:0,
 sauna:0,job:0,forest:0,noSauna:0,noSaunaMax:0,relStreak:0,lastRel:0,peakFans:0,peakMoney:0,abroad:0,playS:0,collabs:0,bestWeek:0,relStreakMax:0,jOpen:0,jPin:0,cards:0};
const ME_TLMAX=90,ME_TLF=[100,1000,5000,10000,50000];let meNoTl=false;
let meSnap={money:0},mePrev={},meFl={};
on('load',s=>{
 if(!s)return;
 const old=!s.me||typeof s.me!=='object',fr=old&&s.week===1&&!(s.tracks||[]).length&&!s.fans;
 const m=s.me=old?{}:s.me;
 m.v=1;if(!m.ach||typeof m.ach!=='object')m.ach={};
 if(!Array.isArray(m.hist))m.hist=[];m.h0=meN(m.h0);
 if(!m.st||typeof m.st!=='object')m.st={};
 for(const k in ME_ST0)m.st[k]=meN(m.st[k],ME_ST0[k]);
 if(!m.st.places||typeof m.st.places!=='object')m.st.places={};
 // K13: Skenevihko – kiinnitetty merkintä (pin) ja nähdyt merkinnät (jseen); jinit=0 = vanha pelaaja, jonka nykyiset merkinnät merkitään nähdyiksi ensimmäisellä laskennalla
 m.pin=typeof m.pin==='string'?m.pin.slice(0,60):'';if(!m.jseen||typeof m.jseen!=='object'||Array.isArray(m.jseen)){m.jseen={};m.jinit=0}else m.jinit=m.jinit?1:0;
 meJC=null;meJNewSet=null;meSfxP=null;
 // K11: uramuistikirja (tl = [{w,k,a}], enintään ME_TLMAX) ja jo ilmoitetut fanivirstanpylväät (tlf)
 if(!Array.isArray(m.tl))m.tl=[];m.tl=m.tl.filter(e=>e&&typeof e==='object'&&typeof e.k==='string').slice(-ME_TLMAX).map(e=>({w:Math.max(1,meN(e.w,1)),k:e.k,a:String(e.a==null?'':e.a).slice(0,60)}));
 if(!m.tlf||typeof m.tlf!=='object'||Array.isArray(m.tlf))m.tlf={};
 if(old){for(const f of ME_TLF)if(meN(s.fans)>=f)m.tlf[f]=1}else for(const f of ME_TLF)if(m.tlf[f]==null&&meN(s.fans)>=f)m.tlf[f]=1; // vanhalle tallennukselle ei kirjata jälkikäteen kaikkea
 m.tut=m.tut==null?(fr?0:-1):meN(m.tut,-1);
 if(!m.hs||typeof m.hs!=='object'||Array.isArray(m.hs))m.hs={};meHint=null; // K16: näkymät, joiden ensikertojen vihje on jo näytetty
 m.hist=m.hist.slice(-ME_HMAX).map(v=>Math.max(0,meN(v)));
 for(const k in m.ach)if(!isFinite(+m.ach[k])||m.ach[k]===true||m.ach[k]==null)m.ach[k]=Math.max(1,meN(s.week,1));
 if(!m.hist.length)m.hist.push(meN(s.fans));
 m.st.peakFans=Math.max(m.st.peakFans,meN(s.fans));m.st.peakMoney=Math.max(m.st.peakMoney,meN(s.money));
 meSnap={money:meN(s.money)};mePrev={};meFl={};meTutFail=false;
 meNoTl=true;try{meCheck('s',null,old)}finally{meNoTl=false}meTutSync()}); // takautuvat saavutukset eivät täytä muistikirjaa
function meWeekPlace(){try{if(screen==='world'&&!P&&typeof nearPlace==='function'){const p=nearPlace();return p&&p.id||null}}catch(e){}return null}
// Viikon laji: career.js merkitsee viimeisimmän toimen (S.last). Se on tarkempi kuin se, missä pelaaja sattuu seisomaan; paikka on varalla.
const ME_ACTS={sauna:['sauna','saunailta','avanto','uinti','vihta'],job:['job'],forest:['forest','laavu','sieni','marja','hiihto','puro','rec']};
function meWeekAct(){const la=S&&S.last,pl=meWeekPlace();
 if(la)for(const k in ME_ACTS)if(ME_ACTS[k].includes(la))return k;
 return la?null:pl}
on('week',()=>{
 const st=meSt();if(!st)return;const m=S.me,pl=meWeekAct();
 m.hist.push(meN(S.fans));while(m.hist.length>ME_HMAX){m.hist.shift();m.h0++}
 if(pl){st.places[pl]=meN(st.places[pl])+1;if(pl==='job')st.job++;if(pl==='forest')st.forest++}
 if(pl==='sauna'){st.sauna++;st.noSauna=0}else{st.noSauna++;st.noSaunaMax=Math.max(st.noSaunaMax,st.noSauna)}
 st.peakFans=Math.max(st.peakFans,meN(S.fans));st.peakMoney=Math.max(st.peakMoney,meN(S.money));
 if(m.tut===3&&S.week>=meN(m.tutW)+2)meTutDone();
 meCheck('s');meTutSync()});
on('release',t=>{
 const st=meSt();if(!st)return;t=t||{};const w=meN(t.week,S.week);
 st.relStreak=st.lastRel&&w===st.lastRel+1?st.relStreak+1:(w===st.lastRel?st.relStreak:1);st.lastRel=w;
 if(S.me.tut>=0&&S.me.tut<2)S.me.tut=2;
 meCheck('r',t);meTutSync()});
on('partyEnd',i=>{
 const st=meSt();if(!st)return;i=i||{};const set=i.kind==='set';
 st.parties++;if(i.mode==='guest')st.guest++;
 if(i.kind==='passout')st.passouts++;if(i.kind==='late')st.lates++;
 st.chats+=meN(i.chats);st.danced+=meN(i.danced);
 if(set&&i.mode!=='guest'){st.sets++;i.mode==='own'?st.own++:st.gigs++;
  st.bestAcc=Math.max(st.bestAcc,Math.min(1,meN(i.acc)));
  // keikkaolio on usein kopio (caGig), joten taso haetaan nimellä; ulkomaankeikat (abroad) eivät kuulu GIGS-listaan
  if(i.mode==='gig'){let l=-1;try{if(typeof GIGS!=='undefined'){l=GIGS.indexOf(i.gig);if(l<0&&i.gig&&!i.gig.abroad)l=GIGS.findIndex(g=>g.n===i.gig.n)}}catch(e){}if(l<0)l=meN(i.lvl,0);st.maxLvl=Math.max(st.maxLvl,l);if(i.gig&&i.gig.abroad)st.abroad++}
  const pay=Math.max(0,Math.round(i.pay!=null?meN(i.pay):meN(S.money)-meSnap.money));st.gigEarn+=pay;st.bestPay=Math.max(st.bestPay,pay);
  if(S.me.tut>=0&&S.me.tut<3){S.me.tut=3;S.me.tutW=S.week}}
 else if(S.me.tut===2&&i.mode!=='guest')meTutFail=true;
 meCheck('p',i);meTutSync()});

// ---------- Uramuistikirja (K11): tärkeimmät tapahtumat aikajanalle ----------
// Rivi {w:viikko,k:laji,a:lisätieto}. Teksti muodostetaan vasta näytettäessä (meTlText), joten kielenvaihto ei jätä vanhaa kieltä.
function meTl(k,a){const m=S&&S.me;if(!m||!Array.isArray(m.tl))return false;
 m.tl.push({w:Math.max(1,meN(S.week,1)),k:String(k),a:String(a==null?'':a).slice(0,60)});while(m.tl.length>ME_TLMAX)m.tl.shift();return true}
const ME_TLK={ // laji → [emoji, teksti(a)]
 rel:a=>['💿',LL('Julkaisit biisin ”'+a+'”','You released the track “'+a+'”')],
 gig:a=>['🎪',LL('Keikka: '+a,'Gig: '+a)],
 own:a=>['🏕️',LL('Omat bileet'+(a?': '+a:''),'Your own party'+(a?': '+a:''))],
 pass:()=>['💤',LL('Sammuit bileissä','You passed out at a party')],
 police:()=>['🚨',LL('Poliisi sammutti bileet','The police shut down the party')],
 ach:a=>{const x=ME_ACHI[a];return[x?x.e:'🏆',LL('Saavutus: '+(x?x.n:a),'Achievement: '+(x?x.n:a))]},
 fans:a=>['🙌',LL('Fanimäärä rikkoi rajan '+meFi(a),'Your fan count passed '+meFi(a))],
 year:a=>['🎂',LL('Vuosi '+a+' täynnä','Year '+a+' completed')],
 collab:a=>['🤝',LL('Yhteisbiisi'+(a?': '+a:''),'Collaboration'+(a?': '+a:''))],
 abroad:a=>['✈️',LL('Ulkomaankeikka'+(a?': '+a:''),'Gig abroad'+(a?': '+a:''))],
 win:()=>['👑',LL('Pääsit Suuren Metsäfestivaalin päälavalle','You reached the main stage of the Great Forest Festival')],
 start:()=>['🌱',LL('Ura alkoi','The career began')]};
function meTlText(e){const f=ME_TLK[e.k];if(!f)return null;try{return f(e.a)}catch(x){return null}}
on('release',t=>{t=t||{};meTl('rel',t.name?String(t.name).slice(0,40):'?')});
on('partyEnd',i=>{i=i||{};
 if(i.kind==='police')return void meTl('police');
 if(i.kind==='passout')return void meTl('pass');
 if(i.kind==='set'&&i.mode==='own')return void meTl('own',i.gig&&i.gig.n?String(i.gig.n).slice(0,40):'');
 if(i.kind==='set'&&i.mode==='gig'&&i.gig&&i.gig.n)meTl('gig',String(i.gig.n).slice(0,40))});
on('achievement',a=>{if(a&&a.id&&!meNoTl)meTl('ach',a.id)});
on('collab',e=>{const st=meSt();if(st)st.collabs=meN(st.collabs)+1;meTl('collab',e&&e.who&&e.who!=='riekko'?'':'Riekko'/*nimi*/)});
on('abroad',e=>{meTl('abroad',e&&e.loc?String(e.loc).slice(0,30):'')});
on('week',()=>{const m=S&&S.me,st=meSt();if(!m||!st)return;
 const h=m.hist,d=h.length>1?meN(h[h.length-1])-meN(h[h.length-2]):0;if(d>st.bestWeek)st.bestWeek=d;
 st.relStreakMax=Math.max(meN(st.relStreakMax),meN(st.relStreak));
 for(const f of ME_TLF)if(!m.tlf[f]&&meN(S.fans)>=f){m.tlf[f]=1;meTl('fans',f)}
 if(S.week>1&&(S.week-1)%48===0&&!m.tlf['y'+S.week]){m.tlf['y'+S.week]=1;meTl('year',Math.floor((S.week-1)/48))}
 if(S.won&&!m.tlf.won){m.tlf.won=1;meTl('win')}});

// ---------- Seuraava tavoite ----------
// meGoalO: {t: tavoiterivin teksti, loc: paikan tai kohteen id ('' = ei paikkaa, puuttuu = päätellään tekstin emojista), y: lyhyt syy opasnuolen listaan (js/opas.js)}.
// Rivi, rakennuksen merkki ja opasnuoli käyttävät samaa tietoa, joten ne eivät voi olla eri mieltä.
const meG=(t,loc,y)=>({t,loc,y}),meGoal=()=>meGoalO().t,meGoalNext=()=>meGoalNextO().t,meJGoal=()=>{const o=meJGoalO();return o?o.t:''};
function meGoalO(){
 if(!S)return meG('','','');const tr=(S.tracks||[]).length;
 // kaupungin kadulla ja Astrassa rivi kertoo saman tehtävän, jota nuoli näyttää
 try{if(String(screen)==='kaupunki'&&kpGoalPl())return meG(kpGoalTxt(),'','')}catch(e){}
 if(S.sick>0)return meG(LL('Olet kipeänä. Lepää ensin kotona 🏠','You are sick. Rest at home first 🏠'),'home',LL('Lepää, niin toivut.','Rest and you will recover.'));
 if(S.tour)return meG(LL('Kiertue ”'+S.tour.n+'” on kesken. Jatka sitä Bileaukiolta 🎪','The tour “'+S.tour.n+'” is under way. Continue it at the Party Clearing 🎪'),'party',LL('Kiertue on kesken.','Your tour is under way.'));
 if(!tr)return S.energy<30?meG(LL('Lepää ensin saunassa 🛖, sitten kotiin 🏠 tekemään ensimmäinen biisi','Rest in the sauna first 🛖, then head home 🏠 to make your first track'),'sauna',meYLepo()):meG(LL('Tee ensimmäinen biisi kotistudiossa 🏠','Make your first track in the home studio 🏠'),'home',LL('Tee ensimmäinen biisi.','Make your first track.'));
 if(S.money<0)return S.energy<10?meG(LL('Tili on miinuksella, mutta et jaksa töihin. Käy ensin saunassa 🛖','Your account is in the red, but you are too tired to work. Visit the sauna first 🛖'),'sauna',meYLepo()):
  meG(LL('Tili on miinuksella – viikko varastolla 🏭 korjaa tilanteen','Your account is in the red – a week at the warehouse 🏭 will fix it'),'job',LL('Viikko töissä tuo rahaa.','A week at work brings money.'));
 try{const d=typeof caDue==='function'&&caDue();if(d&&!d.tour&&S.energy<30&&meMakOk())return meG(LL('Keikka ”'+d.n+'” on tällä viikolla, mutta tarvitset 30 energiaa. Syö ensin makkaraa Siwassa 🛒','The gig “'+d.n+'” is this week, but you need 30 energy. Eat sausages at Siwa first 🛒'),'siwa',LL('Makkara antaa energiaa eikä vie viikkoa.','A sausage gives energy and does not take a week.'));
  if(d)return meG(LL('Sovittu '+(d.tour?'kiertue':'keikka')+' tällä viikolla: ”'+d.n+'” – mene Bileaukiolle 🎪','Booked '+(d.tour?'tour':'gig')+' this week: “'+d.n+'” – head to the Party Clearing 🎪'),'party',d.tour?LL('Sovittu kiertue alkaa tällä viikolla.','Your booked tour starts this week.'):LL('Sovittu keikka on tällä viikolla.','Your booked gig is this week.'))}catch(e){}
 if(S.me?.tut===2&&S.energy>=30)return meG(LL('Soita ensimmäinen keikkasi Bileaukiolla 🎪','Play your first gig at the Party Clearing 🎪'),'party',LL('Soita ensimmäinen keikkasi.','Play your first gig.')); // opastus, rivi ja nuoli samaan paikkaan
 try{const u=typeof hmUrgent==='function'&&hmUrgent();if(u)return meG(u.txt,u.loc,u.y)}catch(e){}
 if(S.energy<30)return meG(LL('Energia vähissä – sauna 🛖 kutsuu','Low on energy – the sauna 🛖 is calling'),'sauna',meYLepo());
 // K13: ei kiireellistä -> kiinnitetty vihkomerkintä tai tärkein (p≥4) avoin merkintä
 try{const jg=meJGoalO();if(jg)return jg}catch(e){}
 return meGoalNextO()}
const meYLepo=()=>LL('Lepää, niin energia palautuu.','Rest to get your energy back.');
// Riittääkö raha makkaroihin, joilla energia nousee keikan vaatimaan 30:een?
const meMakOk=()=>{try{return S.money>=Math.ceil((30-S.energy)/12)*swMakP()}catch(e){return false}};
// Perusvirstanpylväs: seuraava keikka / loppupelin tavoitteet (myös vihkon oma "seuraava tavoite" -merkintä)
function meGoalNextO(){
 if(!S)return meG('','','');const st=meSt()||{},tr=(S.tracks||[]).length,G=typeof GIGS!=='undefined'&&Array.isArray(GIGS)?GIGS:[];
 const g=G[meN(st.maxLvl,-1)+1];
 if(S.won){ // loppupeli: raha perintöön, muuten virstanpylväät ja saavutukset
  try{if(typeof caLegN==='function'&&caLegN()<3&&meN(S.money)>=12000&&S.cr&&!S.cr.leg?.done)return meG(LL('Raha ja maine riittävät perintöön: Levy-yhtiö 💿 → Investoinnit → Perintö ('+caLegN()+' / 3)','You have the money and fame for a legacy: Record Label 💿 → Investments → Legacy ('+caLegN()+' / 3)'),'label',LL('Perintö-investointi odottaa.','A legacy investment is waiting.'))}catch(e){}
  try{if(typeof caMileN==='function'&&caMileN()<CA_MILE.length)return meG(LL('Olet legenda! Jäljellä virstanpylväitä '+(CA_MILE.length-caMileN())+' ja saavutuksia '+(ME_ACH.length-meAchCount()),'You are a legend! Milestones left: '+(CA_MILE.length-caMileN())+', achievements left: '+(ME_ACH.length-meAchCount())),'','')}catch(e){}
  return meG(LL('Olet legenda! Jäljellä saavutusten keräily: '+meAchCount()+' / '+ME_ACH.length,'You are a legend! Only achievement hunting left: '+meAchCount()+' / '+ME_ACH.length),'','')}
 if(!g)return meG(LL('Kaikki lavat on koluttu – tee vielä se täydellinen biisi','Every stage has been played – now make that perfect track'),'home',LL('Tee vielä se täydellinen biisi.','Now make that perfect track.'));
 const nf=Math.max(0,meN(g.fans)-meN(S.fans)),nt=Math.max(0,meN(g.tr)-tr),nr=Math.max(0,Math.ceil(meN(g.rep)-meN(S.rep))),need=[];
 if(nf)need.push(meFi(nf)+LL(' fania',nf===1?' fan':' fans'));if(nt)need.push(nt+LL(nt===1?' biisi':' biisiä',nt===1?' track':' tracks'));if(nr)need.push(nr+LL(' mainetta',' fame'));
 if(need.length)return meG(LL('Seuraava keikka: ”'+g.n+'” – tarvitset vielä '+need.join(', ').replace(/, ([^,]*)$/,' ja $1')+
  (nt?(S.insp<30?' · hae inspiraatiota metsästä 🍄':' · studioon 🏠'):nr&&!nf?' · mainetta saa keikoista, Kantabaarista 🍺 ja Suopursu-haastatteluista':' · soita keikkoja ja verkostoidu bileissä 🎪'),
  'Next gig: “'+g.n+'” – you still need '+need.join(', ').replace(/, ([^,]*)$/,' and $1')+
  (nt?(S.insp<30?' · find inspiration in the forest 🍄':' · off to the studio 🏠'):nr&&!nf?' · fame comes from gigs, Kantabaari 🍺 and Suopursu interviews':' · play gigs and network at parties 🎪')),
  ...(nt?S.insp<30?['forest',LL('Metsäretki antaa inspiraatiota.','A forest trip gives you inspiration.')]:['home',LL('Tee uusi biisi studiossa.','Make a new track in the studio.')]:nr&&!nf?['bar',LL('Täältä saa tuttavia ja vihjeitä keikoista.','You meet people here and hear about gigs.')]:['party',LL('Soita keikkoja ja tutustu väkeen.','Play gigs and get to know people.')]));
 return meG(LL('Keikka ”'+g.n+'” odottaa Bileaukiolla 🎪 (Avoimet lavat)'+(g.win&&!S.won?' – tämä on se suuri ilta!':''),'The gig “'+g.n+'” is waiting at the Party Clearing 🎪 (Open stages)'+(g.win&&!S.won?' – this is the big night!':'')),'party',LL('Seuraava keikka odottaa.','Your next gig is waiting.'))}

// ---------- Opastus ----------
const ME_ALKU=[520,440]; // uuden pelin aloituspaikka: niin kaukana kotiovesta, että opasnuoli näkyy
function meAlkuun(){wp.x=ME_ALKU[0];wp.y=ME_ALKU[1];wp.tx=null;wp.auto=null;wp.path=null}
let meTutFail=false,meTutHtml=null,meTutArm=0;
// K126: opastuksen kolmessa ensimmäisessä kohdassa opasnuoli näyttää tien ja tavoiterivi on piilossa. Rivi tulee, kun opastus on käyty tai ohitettu.
const meTutNyt=()=>!!S&&!!S.me&&S.me.tut>=0&&S.me.tut<3&&!S.won&&!(S.sick>0)&&SETTINGS.nuoli!==false;
function meTutDone(){const m=S&&S.me;if(!m||m.tut<0)return;m.tut=-1;m.st.tutDone=1;emit('opastus','valmis');meCheck('s');meTutSync()}
// ohitus vaatii toisen napautuksen 4 s sisällä, ettei opastus katoa vahingossa (puhelimella helppo osua)
function meTutSkip(){if(!S||!S.me)return;
 let b=null;try{b=meDom.tut&&meDom.tut.querySelector&&meDom.tut.querySelector('button[data-a="tutSkip"]')}catch(e){}
 if(b&&!(Date.now()-meTutArm<4000)){meTutArm=Date.now();b.textContent=LL('Ohitetaanko? Napauta uudelleen','Skip? Tap again');
  setTimeout(()=>{try{if(b.isConnected&&Date.now()-meTutArm>=3900)b.textContent=LL('Ohita opastus','Skip tutorial')}catch(e){}},4000);return}
 meTutArm=0;S.me.tut=-1;emit('opastus','ohitettu');meTutSync();try{save()}catch(e){}
 if(meTutOhi())meToast('<span class="me-te">🎓</span><div><b>'+LL('Opastus ohitettu','Tutorial skipped')+'</b><span>'+LL('Saat sen takaisin täältä: ','You can get it back here: ')+meK('⏸','☰ › '+LL('Tauko','Pause'))+' › <u>'+LL('Näytä opastus','Show the tutorial')+'</u></span></div>','',{now:true,ms:8000})}
// K128: ohitetun opastuksen saa takaisin taukovalikosta, kunnes ensimmäinen keikka on soitettu (sen jälkeen ei ole enää opastettavaa). Se jatkuu siitä, missä pelaaja on: meTutSync hyppää tehtyjen kohtien yli.
const meTutOhi=()=>!!S&&!!S.me&&S.me.tut<0&&!S.me.st.tutDone&&!(S.me.st.sets>0)&&!S.won;
function meTutPal(){if(!meTutOhi())return false;const m=S.me;m.tut=0;m.op=null;meTutFail=false;meTutArm=0;
 if(S.stOp==='ok'&&!(S.tracks||[]).length){delete S.stOp;delete S.stOp2} // myös studio tarjoaa opastustaan uudelleen, jos biisiä ei vielä ole
 emit('teko','opastus-takaisin');meClose();meTutSync();if(String(screen)==='studio')renderStudio();try{save()}catch(e){}return true}
function meTutText(){
 const m=S&&S.me;if(!m||m.tut<0||S.won)return'';const s=m.tut,sc=screen;
 if(sc==='dj')return'';
 if(s<2&&String(sc)!=='studio'&&S.energy<30&&!(S.tracks||[]).length)return LL('Biisin tekemiseen tarvitset 30 energiaa. Käy ensin saunassa 🛖 ja palaa sitten kotiin 🏠 studioon.','You need 30 energy to make a track. Visit the sauna 🛖 first, then return home 🏠 to the studio.');
 const nu=SETTINGS.nuoli!==false;
 if(s===0)return sc==='studio'?'':(uvAika()?LL('<b>Hyvää uutta vuotta!</b> ','<b>Happy New Year!</b> '):LL('<b>Tervetuloa metsään!</b> ','<b>Welcome to the forest!</b> '))+(nu?LL('Seuraa keltaista nuolta kotiin 🏠, ','Follow the yellow arrow home 🏠, '):LL('Kävele kotiin 🏠, ','Walk home 🏠, '))+LL('paina <b>E</b> ja valitse <b>Studioon</b>. ','press <b>E</b> and pick <b>To the studio</b>. ')+meK(LL('Liiku WASD- tai nuolinäppäimillä.','Move with WASD or the arrow keys.'),LL('Liiku ohjainsauvalla tai napauttamalla.','Move with the joystick or by tapping.'));
 if(typeof stOpAuki==='function'&&stOpAuki())return''; // K106: studiossa on oma opastus
 if(s===1)return sc==='studio'?typeof MB!=='undefined'&&MB?LL('Valitse jokaiselle soittimelle <b>valmis kuvio</b> tai napauta omat nuotit. Kuuntele ja <b>julkaise</b>.','Pick a <b>ready pattern</b> for each instrument or tap your own notes. Listen and <b>release</b>.'):LL('<b>Studio.</b> Aloita valmispaketeista tai naputtele ruudukkoon: potku joka iskulle, basso väleihin, liidi päälle. Kuuntele, lue vinkit ja <b>julkaise</b>, kun kuulostaa sopivan vinksahtaneelta.','<b>The studio.</b> Start from the ready-made packs or tap the grid: kick on every beat, bass in the gaps, lead on top. Listen, read the tips and <b>release</b> it when it sounds pleasantly warped.'):LL('Biisi jäi kesken – palaa kotiin 🏠 ja viimeistele se studiossa.','Your track is unfinished – go home 🏠 and finish it in the studio.');
 if(s===2)return sc==='party'?LL('<b>Keikkailta!</b> Etsi muistitikku 💾 ja katsele rauhassa ympärillesi. DJ-koppiin 🎧 voi mennä, kun olet valmis. Mitä selvempänä, sen parempi setti.','<b>Gig night!</b> Find the USB stick 💾 and take your time to look around. Go to the DJ booth 🎧 when you are ready. The more sober you are, the better the set.'):
  (meTutFail?LL('Se ei mennyt ihan putkeen. Ei hätää! ','That did not go so smoothly. No worries! '):LL('<b>Ensimmäinen biisi on ulkona!</b> ','<b>Your first track is out!</b> '))+(S.energy>=30?(nu?LL('Seuraa nuolta Bileaukiolle 🎪 ','Follow the arrow to the Party Clearing 🎪 '):LL('Kävele Bileaukiolle 🎪 ','Walk to the Party Clearing 🎪 '))+LL('ja valitse <b>Keikalle</b>.','and pick <b>To the gig</b>.'):
   meGoalO().loc==='siwa'?LL('Keikka on tällä viikolla, mutta energia ei riitä. Syö ensin makkaraa Siwassa 🛒.','Your gig is this week, but you are low on energy. Eat sausages at Siwa 🛒 first.'):LL('Energia ei riitä keikkaan. Käy ensin saunassa 🛖 ja sitten Bileaukiolla 🎪.','You do not have the energy for a gig. Visit the sauna 🛖 first, then the Party Clearing 🎪.'));
 return LL('<b>Keikka takana!</b> Kiirettä ei ole: viikko vaihtuu vain, kun teet jotain isompaa. ','<b>First gig done!</b> No rush: a week only passes when you do something bigger. ')+(meDom.goal&&opTarget()?meK(LL('Keltainen nappi ehdottaa aina seuraavaa paikkaa.','The yellow button always suggests where to go next.'),LL('Keltainen nappi ylhäällä ehdottaa aina seuraavaa paikkaa.','The yellow button at the top always suggests where to go next.')):'')}
function meTutSync(){
 const m=S&&S.me;if(!m)return;
 if(m.tut>=0&&m.tut<2&&(S.tracks||[]).length)m.tut=2;
 if(m.tut===0&&screen==='studio')m.tut=1;
 if(m.tut===2&&m.st.sets>0){m.tut=3;m.tutW=S.week}
 const h=meTutText();if(h===meTutHtml||!meDom.tut)return;meTutHtml=h;
 meDom.tut.style.display=h?'':'none';
 if(h)meDom.tut.innerHTML=pxEmo('<span class="me-tn">'+LL('Opastus ','Tutorial ')+(m.tut+1)+'/4</span><div><i class="me-tb" aria-hidden="true"><span>'+h+'</span></i><span class="me-tx">'+h+'</span></div><button data-a="'+(m.tut===3?'tutDone':'tutSkip')+'">'+(m.tut===3?LL('Selvä!','Got it!'):LL('Ohita opastus','Skip tutorial'))+'</button>')}

// ---------- K16: ensikertojen vihjeet ----------
// Kun pelaaja tulee näkymään ensimmäistä kertaa, ruudulle tulee lyhyt ohjauskortti. Puhelimella näkymien
// näppäinohje (#help) on piilossa, joten kosketusversio kerrotaan tässä. Asetuksista saa pois tai uudelleen näkyviin.
const ME_HSKIP=['world','dj','lento','jrscene','matka'],ME_ESCOWN=['fish','yoga','jrscene','inside','shaman','turkki'];
const ME_HINT={
 studio:()=>({e:'🎛️',t:LL('Studio','The studio'),d:LL('Aloita valmispaketista tai '+meK('klikkaa','napauta')+' ruudukkoon nuotteja. ▶ soittaa luonnoksen, ja vinkit kertovat mitä parantaa. Kun biisi kuulostaa omalta, <b>julkaise</b> se – laatu ratkaisee, paljonko faneja tulee.','Start from a ready-made pack or '+meK('click','tap')+' notes into the grid. ▶ plays the draft, and the tips tell you what to improve. When the track sounds like you, <b>release</b> it – quality decides how many fans you get.')}),
 party:()=>({e:'🎪',t:LL('Bileet','The party'),d:meK(LL('Liiku WASD/nuolilla, <b>E</b> = toiminto ja tanssi iskun tahdissa, Shift = juoksu, Q = ”ei nyt”, 1–6 = repun esineet.','Move with WASD/arrows, <b>E</b> = action and dancing on the beat, Shift = run, Q = “not now”, 1–6 = backpack items.'),LL('Liiku ohjainsauvalla tai napauttamalla. <b>E-nappi</b> = toiminto ja tanssi iskun tahdissa.','Move with the joystick or by tapping. The <b>E button</b> = action and dancing on the beat.'))+LL(' Etsi muistitikku 💾 ja mene DJ-koppiin 🎧, kun olet valmis.',' Find the USB stick 💾 and go to the DJ booth 🎧 when you are ready.')}),
 dj:()=>({e:'🎧',t:LL('DJ-setti','The DJ set'),d:meK(LL('Paina <b>D F J K</b> (tai nuolia), kun nuotti osuu kehykseen; pitkät nuotit pidetään pohjassa. <b>Välilyönti</b>: droppi iskulle ja miksauksen vaihto. <b>E</b>: Metsän henki, kun mittari on yli kolmanneksen.','Press <b>D F J K</b> (or the arrows) when a note hits the frame; hold the long notes. <b>Space</b>: drop on the beat and the mix change. <b>E</b>: Forest Spirit once the meter is over a third.'),LL('Napauta tai pidä <b>neljää pystykaistaa</b>, kun nuotti osuu kehykseen – usea sormi käy. <b>Keltainen nappi</b>: droppi, suodin ja miksauksen vaihto. <b>Vihreä nappi</b>: Metsän henki, kun mittari on yli kolmanneksen.','Tap or hold the <b>four vertical lanes</b> when a note hits the frame – several fingers work. <b>The yellow button</b>: drop, filter and mix change. <b>The green button</b>: Forest Spirit once the meter is over a third.'))}),
 fest:()=>({e:'🎡',t:LL('Oma festivaali','Your festival'),d:LL('Vaihda lavaa '+meK('numeroilla 1–3 tai nuolilla','napauttamalla välilehteä')+' ja hurraa '+meK('E-näppäimellä','napauttamalla lavaa')+'. Seuraa tunnelmaa: auta lavaa, jonka yleisö alkaa viilentyä.','Switch stages '+meK('with 1–3 or the arrows','by tapping a tab')+' and cheer '+meK('with E','by tapping the stage')+'. Watch the mood: help the stage whose crowd is cooling.')}),
 fish:()=>({e:'🎣',t:LL('Kalastus','Fishing'),d:LL(meK('Paina E','Napauta')+' heittääksesi siiman, ja '+meK('paina uudelleen','napauta uudelleen')+' heti, kun koho vajoaa.',meK('Press E','Tap')+' to cast, then '+meK('press again','tap again')+' right when the float sinks.')+(window.SW_F3?.()?LL(' Kelaa kala ylös napautuksin, mutta pidä tauko, kun siima punertaa.',' Tap to reel the fish in, but pause when the line turns red.'):'')}),
 yoga:()=>({e:'🧘',t:LL('Jooga','Yoga'),d:LL(meK('Paina E','Napauta')+', kun hengityksen ympyrä on suurimmillaan. Viisi hengitystä.',meK('Press E','Tap')+' when the breathing circle is at its largest. Five breaths.')}),
 inside:()=>({e:'🚪',t:LL('Sisällä','Indoors'),d:LL(meK('Liiku WASD/nuolilla ja paina E paikan vieressä. Esc vie ulos.','Liiku ohjainsauvalla tai napauttamalla, ja napauta paikkaa tai E-nappia toimiaksesi. Ulos pääset ovesta.'),meK('Move with WASD/arrows and press E next to a spot. Esc takes you outside.','Move with the joystick or by tapping, and tap a spot or the E button to act. Leave through the door.'))}),
 intia:()=>({e:'🌴',t:'Goa',d:LL(meK('Liiku WASD/nuolilla, E = toiminto.','Liiku ohjainsauvalla tai napauttamalla. Toimi E-napilla tai napauttamalla paikkaa.'),meK('Move with WASD/arrows, E = action.','Move with the joystick or by tapping. Act with the E button or by tapping a spot.'))}),
 shaman:()=>({e:'🌀',t:LL('Hengitys','Breathing'),d:LL(meK('Paina E','Napauta')+', kun valo supistuu pisteeksi.',meK('Press E','Tap')+' when the light shrinks to a point.')}),
 trip:()=>({e:'✨',t:LL('Opastusmatka','Guided trip'),d:LL('Valitse vaihtoehdot, '+meK('paina E','napauta')+' oikealla hetkellä ja seuraa tulikärpästä '+meK('hiirellä tai nuolilla','sormella')+'.','Choose options, '+meK('press E','tap')+' at the right moment and follow the firefly '+meK('with the mouse or arrows','with your finger')+'.')})};
let meHint=null;
function meHintTxt(s){try{const H=ME_HINT[s];if(H)return H();const sc=SCREENS[s];return sc&&sc.help?{e:'💡',t:LL('Ohjaus','Controls'),d:esc(String(sc.help))}:null}catch(e){return null}}
function meHintSync(){try{
 const el=meDom.hint;if(!el)return;const m=S&&S.me;
 if(meHint&&(meHint.s!==screen||!m||!SETTINGS.hints))meHint=null;
 if(!meHint&&m&&m.hs&&SETTINGS.hints&&!m.hs[screen]&&!ME_HSKIP.includes(screen)&&!(screen==='studio'&&m.tut>=0&&m.tut<2)&&!(typeof stOpAuki==='function'&&stOpAuki())){ // studion alku on jo opastuksessa
  const h=meHintTxt(screen);if(h)meHint={s:screen,h,shown:0};else m.hs[screen]=1}
 const vis=!!meHint&&!dlg&&!meView;
 if(vis&&!meHint.shown){meHint.shown=Date.now();m.hs[screen]=1;
  el.innerHTML=pxEmo('<span class="me-hn">'+meHint.h.e+'</span><div><b>'+meHint.h.t+'</b> '+meHint.h.d+'</div><button type="button" data-a="hintOk">'+LL('Selvä','Got it')+'</button>')}
 if(vis&&Date.now()-meHint.shown>18000)meHint=null; // häviää itsestään
 const d=meHint&&vis?'flex':'none';if(el.style.display!==d)el.style.display=d}catch(e){}}

// ---------- Tallennukset: vienti/tuonti, varmuuskopio, paikat ----------
const ME_B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function meB64e(str){const u=encodeURIComponent(str),b=[];
 for(let i=0;i<u.length;i++){if(u[i]==='%'){b.push(parseInt(u.substr(i+1,2),16));i+=2}else b.push(u.charCodeAt(i))}
 let o='';for(let i=0;i<b.length;i+=3){const n=b[i]<<16|(b[i+1]||0)<<8|(b[i+2]||0);
  o+=ME_B64[n>>18]+ME_B64[n>>12&63]+(i+1<b.length?ME_B64[n>>6&63]:'=')+(i+2<b.length?ME_B64[n&63]:'=')}
 return o}
function meB64d(s){s=String(s).replace(/[^A-Za-z0-9+/]/g,'');let u='';
 for(let i=0;i<s.length;i+=4){const c=[0,1,2,3].map(k=>i+k<s.length?ME_B64.indexOf(s[i+k]):-1),n=(c[0]<<18)|(Math.max(0,c[1])<<12)|(Math.max(0,c[2])<<6)|Math.max(0,c[3]);
  const by=[n>>16&255];if(c[2]>=0)by.push(n>>8&255);if(c[3]>=0)by.push(n&255);
  by.forEach(x=>u+='%'+(x<16?'0':'')+x.toString(16))}
 return decodeURIComponent(u)}
function meExport(){const st=meSt();if(st&&!st.exported){st.exported=1;meCheck('s')}return'SM1.'+meB64e(JSON.stringify(S))}
// meSanitize: hyväksyy vain järkevän näköisen tallennuksen ja täyttää puuttuvat peruskentät fresh()-oletuksilla
function meSanitize(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||!isFinite(+d.week)||+d.week<1||typeof d.money!=='number'||typeof d.fans!=='number')return null;
 let f={};try{f=fresh()}catch(e){}
 if(d.cal==null)d.cal=0;d.cal=Math.max(0,Math.min(47,Math.floor(+d.cal)||0));
 for(const k in f)if(d[k]==null)d[k]=f[k];
 for(const k of['week','money','fans','energy','insp']){if(!isFinite(+d[k]))return null;d[k]=+d[k]}
 // järkevät rajat: käsin muokattu tai vioittunut teksti ei saa tuoda peliin mahdottomia lukuja
 d.week=Math.max(1,Math.min(1e6,Math.floor(d.week)));d.fans=Math.max(0,Math.min(1e12,Math.round(d.fans)));d.money=Math.max(-1e9,Math.min(1e12,Math.round(d.money)));
 d.energy=Math.max(0,Math.min(100,d.energy));d.insp=Math.max(0,Math.min(100,d.insp));
 if(!Array.isArray(d.tracks)||!Array.isArray(d.log))return null;
 if(!d.gear||typeof d.gear!=='object')return null;
 if(d.tracks.some(t=>!t||typeof t!=='object'||!t.p||typeof t.p!=='object'||!isFinite(+t.q)))return null;
 d.log=d.log.filter(l=>Array.isArray(l)).slice(0,40);
 return d}
function meParse(txt){txt=String(txt||'').trim();if(!txt)return null;
 try{return meSanitize(igPura(JSON.parse(txt[0]==='{'?txt:meB64d(txt.replace(/^SM1\./,'')))))}catch(e){return null}}
const meBusy=()=>!!P;
function meBackup(){const c=meLS.get(KEY);if(c&&meJ(c))meLS.set(ME_BAK,JSON.stringify({t:Date.now(),d:c}))}
// meReload: lataa KEY-avaimen sisällön peliin ja palauttaa pelaajan kartalle (vain pelaajan napinpainalluksesta)
function meReload(d){
 try{if(typeof stop==='function')stop()}catch(e){}
 loadGame(d);try{if(typeof newStudio==='function')ST=newStudio()}catch(e){}
 dlg=null;renderDlg();renderHud();setScreen('world')}
function meImport(txt){
 if(meBusy())return false;const d=meParse(txt);if(!d)return false;
 meBackup();if(!meLS.set(KEY,JSON.stringify(d)))return false;emit('ura');meReload();return true}
// K86: tallennus linkistä (osoitteen loppu #tuo=SM1.…). Ladataan vain pelaajan vahvistuksella, nykyisestä jää varmuuskopio.
// meLink: linkin teksti odottaa vahvistusta (null = ei linkkiä, '' = rikkinäinen linkki)
let meLink=null;
function meLinkRead(h){try{const m=/^#tuo=(.+)$/.exec(String(h==null?location.hash:h));if(!m)return null;let t=m[1];try{t=decodeURIComponent(t)}catch(e){}return meParse(t)?t:''}catch(e){return null}}
function meLinkClear(){try{if(/^#tuo=/.test(location.hash)&&history.replaceState)history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function meLinkMake(){let b='';try{b=location.origin+location.pathname+location.search}catch(e){}return b+'#tuo='+meExport()}
function meLinkCheck(h){const t=meLinkRead(h);if(t==null)return false;meLink=t;meLinkClear();meShow('linkSave');return true}
function meSlotInfo(n){const o=meJ(meLS.get(typeof n==='number'?ME_SLOT(n):n));if(!o||!o.d)return null;const d=meJ(o.d);return d&&d.week?{t:o.t,week:d.week,fans:meN(d.fans),tracks:(d.tracks||[]).length,won:!!d.won}:null}
function meSlotSave(n){if(!S)return false;return meLS.set(ME_SLOT(n),JSON.stringify({t:Date.now(),d:JSON.stringify(S)}))}
function meSlotLoad(n){
 if(meBusy())return false;const o=meJ(meLS.get(typeof n==='number'?ME_SLOT(n):n)),d=o&&meParse(o.d);if(!d)return false;
 meBackup();if(!meLS.set(KEY,JSON.stringify(d)))return false;emit('ura');meReload();return true} // varmuuskopion palautus vaihtaa pelit keskenään (K118)
function meSlotDel(n){meLS.del(ME_SLOT(n))}
function meHasSave(){const d=meJ(meLS.get(KEY));return d&&d.week?d:null}
function meDoNew(){
 if(meBusy())return false;meBackup();
 try{if(typeof stop==='function')stop()}catch(e){}
 newGame();try{if(typeof newStudio==='function')ST=newStudio()}catch(e){}
 meAlkuun();
 dlg=null;renderDlg();setScreen('world');return true}

// ---------- DOM-apurit ja kerrokset ----------
const meDom={};
function meEl(tag,id,cls,parent,before){const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;
 try{if(parent){if(before)parent.insertBefore(e,before);else parent.appendChild(e)}}catch(x){}return e}
// Toastit: valikkokerroksen (body.me-open) ollessa auki pelin toastit jonotetaan eivätkä peitä valikkoa; näytetään sulkemisen jälkeen.
// opt.now = valikon omaan toimintoon liittyvä palaute (näytetään heti). Jono: max 4, ei kaksoiskappaleita, yli 30 s vanhat pudotetaan.
const meTQ=[];
function meMenuOpen(){try{return document.body.classList.contains('me-open')}catch(e){return false}}
function meToast(html,cls,opt){
 if(!meDom.toasts)return;
 const now=!!(opt&&opt.now);
 if(!now&&meMenuOpen()){meToastQ(html,cls);return}
 meToastShow(html,cls,now,opt&&opt.ms)}
function meToastQ(html,cls,t){
 cls=cls||'';for(let i=0;i<meTQ.length;i++)if(meTQ[i].h===html&&meTQ[i].c===cls)return;
 meTQ.push({h:html,c:cls,t:t||Date.now()});while(meTQ.length>4)meTQ.shift()}
function meToastShow(html,cls,now,ms){ms=ms||4200; // ms: näkyvissä oloaika
 // Puhelimessa pino peittäisi kartan ja toimintapainikkeet.
 if(!now&&typeof MB!=='undefined'&&MB&&meDom.toasts.children?.length){meToastQ(html,cls);return}
 try{const ch=meDom.toasts.children;for(let i=0;i<8&&ch&&ch.length>=4&&ch[0]&&ch[0].remove;i++)ch[0].remove()}catch(x){} // enintään neljä toastia kerrallaan
 const e=meEl('div',null,'me-toast '+(cls||'')+(now?' me-now':''),meDom.toasts);e.innerHTML=pxEmo(html);e._h=html;e._c=cls||'';try{e.setAttribute('role','status');if(ms!==4200)e.style.setProperty('--tt',ms+'ms')}catch(x){}
 if(cls!=='ach')sfx('pop',.7);
 setTimeout(()=>{try{e.classList.add('me-out')}catch(x){}},ms);setTimeout(()=>{try{e.remove();if(meTQ.length&&!meMenuOpen()&&!meDom.toasts.children.length)meToastFlush()}catch(x){}},ms+600)}
function meToastHold(){ // valikko aukeaa: jo näkyvät pelitoastit takaisin jonoon (ei peitä valikkoa)
 try{if(!meDom.toasts)return;const ch=Array.prototype.slice.call(meDom.toasts.children);const keep=meTQ.splice(0);
  ch.forEach(e=>{if(e._h&&!e.classList.contains('me-now')&&!e.classList.contains('me-out'))meToastQ(e._h,e._c);e.remove()});
  keep.forEach(q=>meToastQ(q.h,q.c,q.t))}catch(x){}}
function meToastFlush(){
 try{const nowT=Date.now();const q=meTQ.splice(0).filter(x=>nowT-x.t<30000);q.forEach((x,i)=>setTimeout(()=>{if(!meMenuOpen())meToastShow(x.h,x.c,false);else meToastQ(x.h,x.c,x.t)},i*350))}catch(x){}}
function meChime(){try{
 if(typeof sfx==='function'&&SETTINGS.sfx!==false){uiSnd('confirm',.45,0);sfx('ach',.85);return}
 if(typeof ac==='undefined'||!ac||ac.state!=='running'||!master||!SETTINGS.vol)return;
 [[660,0],[880,.09],[1320,.18]].forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(master);o.start(t);o.stop(t+.32)})}catch(e){}}
function meWake(){try{if(typeof actx==='function')actx()}catch(e){}meAmbStart()}

// ---------- Kerrosnäkymät (aloitus, tauko, asetukset, saavutukset, tilastot, tallennukset, ohje) ----------
let meView=null,meRoot='title',meMsg='',meAchF='all',meDelArm=0,meDelT=0;
const meScr={};let meRestore=false; // K15: näkymäkohtaiset vierityskohdat (palautetaan vain Takaisin-napilla)
const meLastAction=new Map();
function meMenuTab(e){
 const ov=meDom.ov;if(!ov)return;
 const items=Array.from(ov.querySelectorAll('button:enabled,input:enabled,textarea:enabled,select:enabled,a[href],[tabindex]'))
  .filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length);
 const i=items.indexOf(document.activeElement);
 if(i<0||(e.shiftKey?i===0:i===items.length-1)){
  e.preventDefault();const next=items[e.shiftKey?items.length-1:0];if(next)next.focus()
 }
}
// Saavutusluokat (K11): id:n perusteella; tuntematon id → 'muu'. Muiden moduulien (ME_EXTRA) id-etuliitteet luokitellaan säännöillä.
const ME_CATS=[['all','🏆',LL('Kaikki','All')],['studio','🎹',LL('Studio','Studio')],['keikat','🎪',LL('Keikat','Gigs')],['ura','📈',LL('Ura','Career')],['hahmot','🧑‍🎤',LL('Hahmot','People')],['matkat','✈️',LL('Matkat','Travel')],['henki','🙏',LL('Henki','Spirit')],['muu','🧺',LL('Muut','Other')]];
const ME_CATID={studio:'eka q50 q75 q90 q100 t5 t10 t20 q20 pitka nopea hidas outo siisti hihna tupla bassoliuku itamaa gear1 gearmax mohi_biisi liekki_biisi collab lp chart deal sa la mu',
 keikat:'keikka1 acc90 acc98 acc20 kombo sammui sammui3 myoha seura tanssi suoraan katto vieras5 omat keikka10 keikka25 festari kiertue legenda poliisi liekki_bileet selva sekava gig1 fest1 tour own win no1',
 ura:'fan100 fan1000 fan10000 raha1000 raha5000 miinus nosauna sauna5 tyo5 metsa5 akku muusa vk26 vk52 f1k f10k f50k rel1 year1 rep65 rich legacy',
 matkat:'abroad',muu:'tutor vienti keraaja'};
const ME_CATI={};for(const c in ME_CATID)ME_CATID[c].split(' ').forEach(i=>ME_CATI[i]=c);
function meAchCat(a){const id=a&&a.id||'';if(ME_CATI[id])return ME_CATI[id];
 if(/^(k13d_|k14d_)/.test(id))return'studio';
 if(/^(k8a_|k11a_|k11d_|k14c_|k13c_fest|k13c_sing$|k13c_turn$)/.test(id))return'keikat';
 if(/^(k69_|k70_|k71_|k88_|ia_|ul_|tk_|k13u_|k14g_|k21g_|k14e_israel$)/.test(id))return'matkat';
 if(/^(hk_|k11_cat$|k11_glass$|k11_bowl$|k13s_still$|k13s_clear$|k14f_kohtuus$)/.test(id))return'henki';
 if(/^(k8b_|k11b_|pc_|k13a_|k13c_tiedote$|k14e_epatikis$|k13b_hum$|k13b_door$|k13b_bridge$|k13b_requests$|k14b_epatikis$)/.test(id))return'ura';
 if(/^(k68_|k85_|mm_|siwa_|sw_|si_|k8e_|pahlav_|liekki|mohi|k11e_|k12h_|k13h_|k14e_|k14b_joro$|k14b_piha$|k13c_opettaja|k12_rk|k12_tuija$|k12_juke$|k12_board$|k12_kown$|k11_kara|k11_dart$|k11_raffle$|k11_vis$|k13s_|k14f_)/.test(id))return'hahmot';
 return'muu'}
const ME_HOLD={title:LL('⏸ Tauko','⏸ Paused'),text:LL('Peli on pysäytetty.','The game is paused.'),opts:[{t:LL('Jatka','Resume')}]};
// Kielivalinta: rivi päävalikkoon ja asetuksiin. Ensimmäisellä käynnistyksellä (ei sm_lang-avainta) rivi näytetään kaksikielisenä ja korostettuna.
const meLangFirst=()=>{try{return localStorage.getItem('sm_lang')==null}catch(e){return false}};
const meLangName=()=>LL('suomi','English');
const meLangBtn=(first)=>first&&meLangFirst()?meBtn('lang','🌐 Language / Kieli',EN?'Switch to suomi':'Switch to English · Vaihda englanniksi',{cls:'main'}):meBtn('lang',LL('🌐 Kieli: suomi','🌐 Language: English'),LL('Switch to English · Vaihda englanniksi','Vaihda suomeksi · Switch to Finnish'));
// Valikkonappien kuvakkeet (K11): vain päävalikon/taukovalikon toiminnoille
const ME_ICO={palaute:'💬',tutPal:'🎓',devlog:'📰',journal:'📓',create:'🎨',continue:'▶',heti:'⚡',new:'🌱',saves:'📂',igLogin:'👤',igTili:'☁️',tulossa:'🎁',soitto:'🎵',settings:'⚙️',ach:'🏆',stats:'📊',diary:'📖',credits:'❓',authors:'✨',title:'🏠',save:'💾',full:'⛶'};
// K14: game-icons-ikonit valikkoihin (asIcon, currentColor); ennen latausta / ilman ikonitiedostoa emoji-vara (ME_ICO). Näkymät piirretään uudelleen kun ikonit latautuvat (on('assets')).
const ME_ICN={journal:'notebook',tutPal:'backpack',create:'microphone',continue:'campfire',new:'mushroom',heti:'lightning-helix',saves:'save',igLogin:'globe',igTili:'globe',tulossa:'treasure-map',soitto:'musical-notes',settings:'settings-knobs',ach:'trophy',stats:'sound-waves',diary:'open-book',credits:'compass',authors:'rune-stone',title:'house',save:'save',full:'expand'};
const meIco=a=>{let s='';try{s=ME_ICN[a]?asIcon(ME_ICN[a],22):''}catch(e){}return s||ME_ICO[a]||''};
// K93: koko näyttö heti alkuvalikossa. Vain puhelimella ja selaimessa: kotinäytöltä avattu peli on jo koko näytössä (mbFull puuttuu, js/mobile.js).
const meFull=()=>{const w=/** @type {any} */(window);return typeof MB!=='undefined'&&MB&&typeof w.mbFull==='function'?w:null};
const meFullBtn=()=>meFull()?meBtn('full',document.fullscreenElement?LL('Pois koko näytöstä','Exit fullscreen'):LL('Koko näyttö','Fullscreen'),LL('Selaimen palkit piiloon','Hide the browser bars')):'';
// Devlog: oma sivu pelin vieressä (devlog/index.html), avautuu uuteen välilehteen
const ME_DEVLOG='devlog/index.html';
function meDevlog(){try{window.open(ME_DEVLOG+(EN?'#en':'#fi'),'_blank','noopener')}catch(e){}}
const meBtn=(a,t,sub,o)=>'<button data-a="'+a+'"'+(o&&o.v!=null?' data-v="'+o.v+'"':'')+(o&&o.dis?' disabled':'')+(o&&o.cls?' class="'+o.cls+'"':'')+'>'+(ME_ICO[a]&&!(o&&o.v!=null)?'<span class="me-i" aria-hidden="true">'+meIco(a)+'</span>':'')+t+(sub?'<small>'+sub+'</small>':'')+'</button>';
const meJBtn=()=>{const n=meJNewCount();return meBtn('journal',LL('Skenevihko','Scene Notebook')+(n?' <span class="me-jdot">'+n+'</span>':''),n?LL(n+' uutta merkintää · pikanäppäin J',n+' new entries · hotkey J'):LL('Tavoitteet, huhut ja kalenteri · pikanäppäin J','Goals, rumours and calendar · hotkey J'))};
const meBackBtn=()=>'<div class="me-foot">'+meBtn('back',LL('← Takaisin','← Back'))+'</div>';
const meDate=t=>{try{return new Date(t).toLocaleString(LL('fi','en-GB'),{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
// K12: pelaajan nimi ja logo valikoissa (nimi aina esc():n läpi)
const meWho=()=>{if(!pcHas())return'';const lg=pcLogoHTML(44),n=pcName();return'<div class="me-who">'+lg+'<div><b>'+esc(pcArtist())+'</b>'+(n?'<small>'+esc(n)+'</small>':'')+'</div></div>'};
const meMusOk=()=>SETTINGS.mus!==false&&meN(SETTINGS.vol,1)>0;
const meGate=()=>meMusGate&&typeof Audio!=='undefined'&&meMusOk(); // alkuportti: päävalikko odottaa ensimmäistä napautusta
const meStarted=()=>!!(S&&(S.week>1||(S.tracks||[]).length||S.fans>0));
const ME_VIEWS={
 palaute(){return typeof pfView==='function'?pfView():''}, // K22: palaute.js
 title(){const sv=meHasSave(),started=sv||(S&&(S.week>1||(S.tracks||[]).length)),who=pcHas()?esc(pcArtist())+' · ':'',uusi=alUusi()&&!meBusy(),heti=uusi&&!pcHas(); // heti: hahmoa ei vielä ole (K120) · uusi: ura on ihan alussa, joten valikossa on vain esittely ja kaksi nappia, loput Lisää-napin takana (K126)
  // Alkuportti: selain sallii musiikin vasta kosketuksen jälkeen, joten ensimmäinen napautus käynnistää biisin ja avaa vasta sitten valikon
  const gate=meGate();
  const logo=pxUrl(10).replace('.png','_alpha.png');
  return '<div class="me-logo"><div class="me-title" role="heading" aria-level="1"><img src="'+logo+'" alt="Saundimetsä"></div>'/*nimi*/+(uusi?'<p class="me-idea">'+alTeksti()+'</p>':'<div class="me-sub">'+LL('Suomisaundiartistin ura läppäristä päälavalle','A suomisaundi artist\'s career, from laptop to main stage')+'</div>')+(pcHas()?'<div class="me-pcl">'+pcLogoHTML(60)+'</div>':'')+'</div>'+
   (gate?'<div class="me-menu px-start">'+meBtn('start',LL('▶ Paina aloittaaksesi','▶ Press to start'),LL('Musiikki päälle ja valikkoon','Music on and into the menu'),{cls:'main'})+'</div>':
   (uusi?'<div class="me-menu me-uusi">'+(heti?meBtn('heti',LL('Pelaa','Play'),LL('Valmis hahmo, suoraan kylään','A ready-made character, straight to the village'),{cls:'main'})+meBtn('continue',LL('Luo oma hahmo','Create your own character'),LL('Nimi, ulkonäkö ja logo','Name, look and logo')):meBtn('continue',LL('Jatka','Continue'),esc(pcArtist()),{cls:'main'})+meBtn('create',LL('Oma hahmo ja logo','My character and logo')))+'<button class="me-ls" data-a="lisaa" aria-expanded="'+alLis+'" aria-controls="me-lisaa">'+LL('Lisää','More')+' <i aria-hidden="true">▾</i></button></div>':'')+
   '<div class="me-menu'+(meFull()?' me-pari':'')+'"'+(uusi?' id="me-lisaa"'+(alLis?'':' hidden'):'')+'>'+(uusi?'':meBtn('continue',started?LL('Jatka','Continue'):LL('Aloita ura','Start career'),started&&S?who+LL('Viikko '+S.week+' · '+meFi(S.fans)+' fania · '+(S.tracks||[]).length+' biisiä','Week '+S.week+' · '+meFi(S.fans)+' fans · '+(S.tracks||[]).length+' tracks'):LL('Luo hahmosi, sitten läppäri, kuulokkeet ja unelma','Create your character, then a laptop, headphones and a dream'),{cls:'main'}))+meFullBtn()+igBtn()+
   (uusi?'':meBtn('new',LL('Uusi peli','New game'),meBusy()?LL('Ei kesken bileiden','Not in the middle of a party'):started?LL('Nykyisestä otetaan varmuuskopio','Your current game is backed up first'):'',{dis:meBusy()||!started}))+
   (!uusi&&(pcHas()||meStarted())?meBtn('create',LL('Oma hahmo ja logo','My character and logo'),pcHas()?esc(pcArtist()):LL('Luo artistinimi, ulkonäkö ja logo','Create a stage name, look and logo')):'')+
   meBtn('saves',LL('Tallennukset','Saves'),LL('Paikat, vienti ja tuonti','Slots, export and import'))+meBtn('settings',LL('Asetukset','Settings'))+meBtn('ach',LL('Saavutukset','Achievements'),meAchCount()+' / '+ME_ACH.length)+meBtn('stats',LL('Tilastot','Statistics'))+(started?meJBtn():'')+meBtn('diary',LL('Uramuistikirja','Career diary'),LL('Tärkeimmät hetket aikajanalla','Key moments on a timeline'))+meBtn('palaute',LL('Anna palautetta','Send feedback'),LL('Bugi, idea tai tarinahuomio','A bug, an idea or a story note'))+meBtn('tulossa',LL('Tulossa','Coming up'),LL('Uusia tarinoita ja paikkoja','New stories and places'))+meBtn('devlog',LL('Devlog','Devlog'),LL('Kehityspäiväkirja: mitä peliin on tulossa','Development diary: what is coming to the game'))+meBtn('credits',LL('Ohje','Help'),LL('Näin peli toimii ja miten ohjaat','How the game works and how to control it'))+meBtn('authors',LL('Tekijät ja assetit','Credits and assets'),LL('Kiitokset, lisenssit ja musiikki','Thanks, licences and music'))+meLangBtn(true)+'</div>'+
   '<div class="me-vers">'+(started&&S?who+LL('Viikko '+S.week+' · '+meAchCount()+' / '+ME_ACH.length+' saavutusta','Week '+S.week+' · '+meAchCount()+' / '+ME_ACH.length+' achievements'):LL('Suomisaundia metsän syvyydestä','Finnish suomisaundi from deep in the forest'))+' · '+LL('versio ','version ')+PF_NIMI+'</div>')},
 pause(){return'<h2 class="me-h">'+(asIcon('pause-button',24)||'⏸')+' '+LL('Tauko','Paused')+'</h2><div class="me-menu">'+meBtn('continue',LL('Jatka peliä','Resume game'),meK('Esc',null),{cls:'main'})+(meTutOhi()?meBtn('tutPal',LL('Näytä opastus','Show the tutorial'),LL('Jatkuu siitä, missä olet nyt','Continues from where you are now')):'')+meBtn('create',LL('Oma hahmo ja logo','My character and logo'),pcHas()?esc(pcArtist()):null)+meBtn('settings',LL('Asetukset','Settings'))+meBtn('ach',LL('Saavutukset','Achievements'),meAchCount()+' / '+ME_ACH.length)+
   meJBtn()+soBtn()+meBtn('stats',LL('Tilastot','Statistics'))+meBtn('save',LL('Tallenna nyt','Save now'),LL('Peli tallentuu myös itsestään joka viikko','The game also saves itself every week'))+meBtn('saves',LL('Tallennukset','Saves'),LL('Paikat, vienti ja tuonti','Slots, export and import'))+meBtn('palaute',LL('Anna palautetta','Send feedback'),LL('Bugi, idea tai tarinahuomio','A bug, an idea or a story note'))+meBtn('credits',LL('Ohje','Help'))+meBtn('authors',LL('Tekijät ja assetit','Credits and assets'))+meLangBtn(false)+meBtn('title',LL('Päävalikkoon','Main menu'))+'</div>'},
 confirmNew(){return'<h2>'+LL('Aloitetaanko alusta?','Start over?')+'</h2><p>'+LL('Nykyinen ura (viikko '+(S?S.week:1)+', '+meFi(S&&S.fans)+' fania) korvataan uudella. Siitä jää varmuuskopio, jonka voi palauttaa Tallennukset-sivulta. Saavutusten kunniagalleria säilyy.','Your current career (week '+(S?S.week:1)+', '+meFi(S&&S.fans)+' fans) will be replaced with a new one. A backup is kept and can be restored from the Saves page. The achievement hall of fame stays.')+(igPel?' '+igVihje():'')+'</p><div class="me-menu">'+
   meBtn('newYes',LL('Kyllä, uusi ura','Yes, new career'),null,{cls:'main'})+meBtn('back',LL('Ei sittenkään','Never mind'))+'</div>'},
 // Jokainen asetus on yksi iso nappi, joka vaihtaa arvoa kierrossa (numeronäppäimet 1–5 toimivat, ja nappi on ≥44 px)
 settings(){const s=SETTINGS,si=n=>{let i='';try{i=asIcon(n[0],20)}catch(e){}return'<span class="me-si" aria-hidden="true">'+(i||n[1])+'</span>'},
   SI={vol:['sound-waves','🔊'],mute:['sound-on','🔈'],sfx:['speaker','🔔'],ambience:['pine-tree','🌲'],reduceFx:['echo-ripples','✨'],cvd:['eye-of-horus','👁'],fontSize:['open-book','🔠'],touch:['round-knob','👆'],hints:['light-bulb','💡'],kysy:['conversation','📮'],nuoli:['pin','➤'],biisit:['musical-notes','🎵'],mus:['musical-notes','🎵']},
   cyc=(l,sub,k,opts)=>{const i=Math.max(0,opts.findIndex(o=>String(o[0])===String(s[k]))),nx=opts[(i+1)%opts.length];
   return'<div class="me-sr">'+si(SI[k])+'<label>'+l+(sub?'<small>'+sub+'</small>':'')+'</label><button data-a="set" data-v="'+k+':'+nx[0]+'" aria-label="'+l+': '+opts[i][1]+'. '+LL('Vaihda','Change')+': '+nx[1]+'">'+opts[i][1]+'</button></div>'};
  return'<h2 class="me-h">'+(asIcon('settings-knobs',24)||'⚙️')+' '+LL('Asetukset','Settings')+'</h2><div class="me-menu" style="max-width:none;margin:0 0 10px">'+meBtn('create',LL('Oma hahmo ja logo','My character and logo'),pcHas()?esc(pcArtist()):LL('Luo artistinimi, ulkonäkö ja logo','Create a stage name, look and logo'))+'</div><div class="me-set">'+
   '<div class="me-sr">'+si(SI.vol)+'<label for="me-vol">'+LL('Äänenvoimakkuus','Volume')+' <b id="me-volv">'+Math.round(s.meVol*100)+' %</b></label><input id="me-vol" type="range" min="0" max="100" step="1" value="'+Math.round(s.meVol*100)+'" data-i="vol" aria-label="'+LL('Äänenvoimakkuus','Volume')+'"></div>'+
   cyc(LL('Äänet','Sound'),'','mute',[[false,LL('🔊 Päällä','🔊 On')],[true,LL('🔇 Mykistetty','🔇 Muted')]])+
   cyc(LL('Äänitehosteet','Sound effects'),LL('Napsahdukset, kolikot ja muut pienet äänet','Clicks, coins and other little sounds'),'sfx',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   cyc(LL('Taustaäänet kartalla','Ambient sounds on the map'),LL('Tuuli, sade, linnut ja kaukainen jumputus','Wind, rain, birds and distant thumping'),'ambience',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   cyc(LL('Valikon musiikki','Menu music'),'','mus',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   (soLista.length?cyc(LL('Artistien biisit','Tracks by artists'),LL('Soivat taustalla kylässä. Kuluttaa verkkoa.','Play in the background in the village. Uses data.'),'biisit',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]]):'')+
   cyc(LL('Vähennä välkettä ja efektejä','Reduce flashing and effects'),LL('Rauhallisemmat animaatiot ja valot','Calmer animations and lights'),'reduceFx',[[false,LL('Täydet efektit','Full effects')],[true,LL('Vähennetty','Reduced')]])+
   cyc(LL('Värisokeustila','Colour-blind mode'),LL('Muodot ja merkit värien rinnalle, erottuvampi paletti','Shapes and marks alongside colours, a more distinct palette'),'cvd',[[false,LL('Pois','Off')],[true,LL('Päällä','On')]])+
   cyc(LL('Tekstikoko','Text size'),'','fontSize',[[0,LL('Normaali','Normal')],[1,LL('Suuri','Large')],[2,LL('Suurin','Largest')]])+
   cyc(LL('Ensikertojen vihjeet','First-time tips'),LL('Lyhyt ohjauskortti, kun tulet uuteen näkymään','A short controls card when you enter a new view'),'hints',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   cyc(LL('Palautekysymykset','Feedback questions'),LL('Peli kysyy joskus lyhyesti, miltä jokin tuntui','The game sometimes asks briefly how something felt'),'kysy',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   cyc(LL('Opasnuoli','Guide arrow'),LL('Näyttää suunnan seuraavaan paikkaan','Points the way to your next place'),'nuoli',[[true,LL('Päällä','On')],[false,LL('Pois','Off')]])+
   (S&&S.me&&S.me.hs&&Object.keys(S.me.hs).length?'<div class="me-sr">'+si(SI.hints)+'<label>'+LL('Näytä vihjeet uudelleen','Show tips again')+'<small>'+LL('Nähdyt vihjeet tulevat taas näkyviin','Tips you have seen will show again')+'</small></label><button data-a="hintReset">'+LL('Nollaa','Reset')+'</button></div>':'')+
   cyc(LL('Kosketusohjain','Touch controls'),LL('Ohjainsauva ja toimintonappi pelialueella','Joystick and action button on the play area'),'touch',[['auto',LL('Automaattinen','Automatic')],['on',LL('Aina','Always')],['off',LL('Ei koskaan','Never')]])+
   '<div class="me-sr">'+si(['globe','🌐'])+'<label>Language / Kieli<small>'+LL('Peli latautuu uudelleen, edistys säilyy','The game reloads, your progress is kept')+'</small></label><button data-a="lang" aria-label="Language / Kieli: '+meLangName()+'">'+meLangName()+' → '+LL('English','suomi')+'</button></div>'+
   '</div>'+meBackBtn()},
 ach(){const own=S&&S.me?S.me.ach:{},all=ME_ACH,n=meAchCount(),cat=ME_CATS.some(c=>c[0]===meAchF)?meAchF:'all',
   inCat=a=>cat==='all'||meAchCat(a)===cat,list=all.filter(inCat),nc=list.filter(a=>own[a.id]).length,
   tabs=ME_CATS.map(c=>{const l=c[0]==='all'?all:all.filter(a=>meAchCat(a)===c[0]);if(!l.length)return'';const k=l.filter(a=>own[a.id]).length;
    return'<button data-a="achcat" data-v="'+c[0]+'" class="me-tab'+(c[0]===cat?' on':'')+'" aria-pressed="'+(c[0]===cat)+'">'+c[1]+' '+c[2]+'<small>'+k+' / '+l.length+'</small></button>'}).join('');
  const rank=a=>own[a.id]?0:meHall[a.id]?1:a.h?3:2;
  return meWho()+'<h2>'+LL('Saavutukset','Achievements')+' <small>'+n+' / '+all.length+'</small></h2><div class="me-prog"><i style="width:'+Math.round(n/Math.max(1,all.length)*100)+'%"></i></div>'+
   '<div class="me-tabs">'+tabs+'</div>'+
   (cat!=='all'?'<div class="me-cprog"><span>'+nc+' / '+list.length+'</span><div class="me-prog"><i style="width:'+Math.round(nc/Math.max(1,list.length)*100)+'%"></i></div></div>':'')+
   '<div class="me-achs">'+
   list.slice().sort((a,b)=>rank(a)-rank(b)||(meN(own[a.id])-meN(own[b.id]))).map(a=>{const u=own[a.id],hall=!u&&meHall[a.id],sec=a.h&&!u&&!hall;
    return'<div class="me-ach'+(u?' on':hall?' hall':sec?' sec':'')+'"><span>'+(sec?'❓':a.e)+'</span><div><b>'+(sec?LL('Salainen saavutus','Secret achievement'):esc(a.n))+'</b><i>'+(sec?LL('Selviää aikanaan. Tai vahingossa.','You will find out in time. Or by accident.'):esc(a.d))+'</i>'+
     (u?'<small>'+LL('Avattu viikolla '+meN(u,1),'Unlocked in week '+meN(u,1))+'</small>':hall?'<small>'+LL('Avattu aiemmalla uralla','Unlocked in a previous career')+'</small>':'')+'</div></div>'}).join('')+'</div>'+meBackBtn()},
 stats(){const st=meSt()||ME_ST0,tr=(S&&S.tracks)||[],best=tr.slice().sort((a,b)=>meN(b.q)-meN(a.q))[0],avg=tr.length?Math.round(tr.reduce((a,t)=>a+meN(t.q),0)/tr.length):0,
   wk=Math.max(1,meN(S&&S.week,1)),row=(l,v)=>'<div><span>'+l+'</span><b>'+v+'</b></div>',sec=(h,r)=>r?'<h3>'+h+'</h3><div class="me-stats">'+r+'</div>':'',
   ps=meN(st.playS),pt=Math.floor(ps/3600)+LL(' h ',' h ')+Math.floor(ps%3600/60)+LL(' min',' min'),
   gain=wk>1?Math.round(meN(S.fans)/(wk-1)):0,pm=((S&&S.me&&S.me.hist)||[]).length;
  return meWho()+'<h2>'+LL('Ura numeroina','Career in numbers')+'</h2>'+
   sec(LL('Ura','Career'),row(LL('Viikkoja takana','Weeks played'),S?S.week:1)+row(LL('Vuosia takana','Years played'),S?Math.floor((wk-1)/48):0)+row(LL('Peliaika','Play time'),pt)+
    row(LL('Faneja nyt / huippu','Fans now / peak'),meFi(S&&S.fans)+' / '+meFi(st.peakFans))+row(LL('Fanikasvu keskimäärin','Average fan growth'),gain?'+'+meFi(gain)+LL(' / vk',' / wk'):'–')+row(LL('Paras fanikasvuviikko','Best fan-growth week'),st.bestWeek?'+'+meFi(st.bestWeek):'–')+
    row(LL('Rahaa nyt / huippu','Money now / peak'),meFi(S&&S.money)+' € / '+meFi(st.peakMoney)+' €')+row(LL('Kaikki tulot yhteensä','Total income'),meFi(st.earn)+' €')+row(LL('Kalusto','Gear pieces'),meGearSum())+
    row(LL('Saavutuksia','Achievements'),meAchCount()+' / '+ME_ACH.length)+(typeof caMileN==='function'?row(LL('Virstanpylväitä','Milestones'),caMileN()+' / '+CA_MILE.length):''))+
   sec(LL('Biisit','Tracks'),row(LL('Biisejä julkaistu','Tracks released'),tr.length)+row(LL('Paras biisi','Best track'),best?esc(String(best.name).slice(0,28))+' ('+meN(best.q)+')':'–')+row(LL('Biisien keskilaatu','Average track quality'),tr.length?avg:'–')+
    row(LL('Pisin julkaisuputki','Longest release streak'),meN(st.relStreakMax)||meN(st.relStreak))+row(LL('Yhteisbiisejä','Collaborations'),meN(st.collabs)))+
   sec(LL('Keikat ja bileet','Gigs and parties'),row(LL('Soitettuja settejä','Sets played'),st.sets+(st.own?LL(' (omia bileitä '+st.own+')',' (own parties '+st.own+')'):''))+
    row(LL('Paras osumatarkkuus','Best hit accuracy'),st.sets?Math.round(st.bestAcc*100)+' %':'–')+row(LL('Keikkatienestit','Gig earnings'),meFi(st.gigEarn)+' €')+row(LL('Paras keikkapalkkio','Best gig pay'),meFi(st.bestPay)+' €')+
    row(LL('Bileitä vieraana','Parties as a guest'),st.guest)+row(LL('Juttutuokioita / tansseja','Chats / dances'),st.chats+' / '+st.danced)+row(LL('Sammumisia','Pass-outs'),st.passouts)+
    (st.abroad?row(LL('Ulkomaankeikkoja','Gigs abroad'),st.abroad):''))+
   sec(LL('Elämä metsässä','Life in the forest'),row(LL('Saunaviikkoja','Sauna weeks'),st.sauna)+row(LL('Pisin saunaton putki','Longest sauna-free streak'),st.noSaunaMax+LL(' vk',' wk'))+row(LL('Työ- / metsäviikkoja','Job / forest weeks'),st.job+' / '+st.forest)+
    (typeof caLegN==='function'&&caLegN()?row(LL('Perintöhankkeita','Legacy projects'),caLegN()+' / 3'):''))+
   '<h3>'+LL('Fanikäyrä','Fan curve')+'</h3><canvas id="me-graph" width="560" height="150" aria-label="'+LL('Fanien määrä viikoittain','Number of fans by week')+'"></canvas>'+
   '<div class="me-foot me-row">'+meBtn('diary',LL('Uramuistikirja','Career diary'))+meBtn('back',LL('← Takaisin','← Back'))+'</div>'},
 diary(){const m=S&&S.me,tl=(m&&m.tl)||[],cnt=tl.length;let last=null,h=meWho()+'<h2>'+LL('Uramuistikirja','Career diary')+' <small>'+cnt+'</small></h2><p class="me-dim">'+LL('Tärkeimmät hetket uralta, uusin ylhäällä.','The key moments of your career, newest on top.')+'</p>';
  const rows=tl.slice().reverse().map(e=>{const t=meTlText(e);return t?{w:e.w,e:t[0],t:t[1]}:null}).filter(Boolean);
  rows.push({w:1,e:'🌱',t:LL('Ura alkoi','The career began')});
  h+='<ol class="me-tl">';
  for(const r of rows){const y=Math.floor((r.w-1)/48)+1;if(y!==last){last=y;h+='<li class="me-tly">'+LL('Vuosi '+y,'Year '+y)+'</li>'}
   h+='<li><span class="me-tld">'+r.e+'</span><div><small>'+LL('Viikko ','Week ')+r.w+'</small>'+esc(r.t)+'</div></li>'}
  return h+'</ol><div class="me-foot me-row">'+meBtn('stats',LL('Tilastot','Statistics'))+meBtn('back',LL('← Takaisin','← Back'))+'</div>'},
 saves(){const busy=meBusy(),bak=meSlotInfo(ME_BAK);let h='<h2>'+LL('Tallennukset','Saves')+'</h2><p class="me-dim">'+LL('Peli tallentuu itsestään joka viikko. Paikat ovat erillisiä kopioita nykyisestä urasta.','The game saves itself every week. Slots are separate copies of your current career.')+(busy?' <b>'+LL('Lataus ja tuonti eivät onnistu kesken bileiden.','Loading and importing do not work in the middle of a party.')+'</b>':'')+'</p>';
  for(let n=1;n<=ME_SLOTS;n++){const i=meSlotInfo(n),arm=meDelArm===n&&Date.now()-meDelT<5000;
   h+='<div class="me-slot"><div><b>'+LL('Paikka ','Slot ')+n+'</b><small>'+(i?LL('Viikko '+i.week+' · '+meFi(i.fans)+' fania · '+i.tracks+' biisiä','Week '+i.week+' · '+meFi(i.fans)+' fans · '+i.tracks+' tracks')+(i.won?' · 👑':'')+' · '+meDate(i.t):LL('Tyhjä','Empty'))+'</small></div>'+
    meBtn('slotSave',LL('Tallenna','Save'),null,{v:n})+meBtn('slotLoad',LL('Lataa','Load'),null,{v:n,dis:!i||busy})+meBtn('slotDel',arm?'✕?':'✕',null,{v:n,dis:!i,cls:arm?'me-arm':''})+'</div>'}
  h+='<div class="me-slot"><div><b>'+LL('Varmuuskopio','Backup')+'</b><small>'+(bak?LL('Viikko '+bak.week+' · '+meFi(bak.fans)+' fania · '+meDate(bak.t),'Week '+bak.week+' · '+meFi(bak.fans)+' fans · '+meDate(bak.t)):LL('Syntyy, kun aloitat uuden pelin tai lataat toisen tallennuksen','Created when you start a new game or load another save'))+'</small></div>'+meBtn('bakLoad',LL('Palauta','Restore'),null,{dis:!bak||busy})+'</div>'+
   igTied(busy)+'<h3>'+LL('Vienti ja tuonti tekstinä','Export and import as text')+'</h3><textarea id="me-io" rows="4" spellcheck="false" placeholder="'+LL('Paina Vie ja kopioi, niin tallennus ilmestyy tähän tekstinä – tai liitä aiemmin viety teksti ja paina Tuo tekstistä.','Press Export and copy and your save appears here as text – or paste previously exported text and press Import from text.')+'"></textarea>'+
   '<div class="me-row">'+meBtn('export',LL('Vie ja kopioi','Export and copy'))+meBtn('import',LL('Tuo tekstistä','Import from text'),null,{dis:busy})+meBtn('exportLink',LL('🔗 Kopioi linkkinä','🔗 Copy as a link'))+'</div>';
  return h+meBackBtn()},
 credits(){return'<h2 class="me-h">'+(asIcon('compass',24)||'❓')+' '+LL('Ohje','Help')+'</h2>'+alKuvat()+'<div class="me-help"><p>'+LL('<b>Tavoite:</b> tee biisejä, kerää faneja ja keikkaile, kunnes seisot Suuren Metsäfestivaalin päälavalla.','<b>Goal:</b> make tracks, gather fans and play gigs until you stand on the main stage of the Great Forest Festival.')+'</p>'+
   '<p>'+LL('<b>Liikkuminen:</b> '+meK('WASD tai nuolet, tai napauta karttaa','liiku ohjainsauvalla tai napauta karttaa')+'. <b>Toiminto:</b> '+meK('E tai välilyönti','paina E-nappia')+'. <b>Valikot:</b> '+meK('numeronäppäimet 1–9','napauta vaihtoehtoa')+'. <b>Tauko:</b> '+meK('Esc tai ⏸-nappi','⏸-nappi')+'.',
    '<b>Moving:</b> '+meK('WASD or arrows, or tap the map','move with the joystick or tap the map')+'. <b>Action:</b> '+meK('E or space','press the E button')+'. <b>Menus:</b> '+meK('number keys 1–9','tap an option')+'. <b>Pause:</b> '+meK('Esc or the ⏸ button','the ⏸ button')+'.')+'</p>'+
   '<p>'+LL('<b>Viikko kuluu</b>, kun julkaiset biisin, käyt töissä, saunot, retkeilet tai bilettät. Kiirettä ei ole, sillä peli ei lopu mihinkään tiettyyn viikkoon. Energia kuluu tekemiseen, inspiraatio parantaa biisejä.','<b>A week passes</b> when you release a track, work, sauna, go hiking or party. There is no rush, as the game does not end in any particular week. Energy is spent on doing things, inspiration makes your tracks better.')+'</p>'+
   '<p>'+LL('<b>Keikalla</b> etsitään muistitikku ja mennään koppiin, kun olet valmis. Ensimmäisillä keikoilla aikaa on reilusti, myöhemmin vähemmän. DJ-setissä '+meK('painetaan D F J K (tai napautetaan kaistaa)','napautetaan kaistoja')+', kun nuotti osuu kehykseen.','<b>At a gig</b> you find the USB stick and go to the booth when you are ready. There is plenty of time at your first gigs, less later on. In the DJ set you '+meK('press D F J K (or tap the lane)','tap the lanes')+' when a note hits the frame.')+'</p>'+
   '<p>'+LL('<b>Kosketusnäytöllä</b> pelialueen vasemmassa alakulmassa on ohjainsauva ja oikeassa toimintonappi.','<b>On a touch screen</b> there is a joystick in the bottom left of the play area and an action button in the bottom right.')+'</p>'+
   '<h3>'+LL('Mihin mikäkin vaikuttaa','What each meter does')+'</h3>'+alMittarit()+'<h3>'+LL('Puhelimella','On a phone')+'</h3><p>'+LL('Peli toimii pystyssä ja vaakana. Vaakana näet enemmän, ja biisin tekeminen on helpompaa. Zoomaa karttaa nipistämällä tai napeilla <b>−</b> ja <b>+</b>. Koko näytön saat alkuvalikosta tai ☰-valikon napista <b>⛶</b>, ja <b>📜</b> avaa lokin. Tallennus säilyy vain tässä selaimessa – siirrä peli toiseen laitteeseen Tallennukset-valikon vienti- ja tuontitoiminnolla.','The game works in portrait and landscape. In landscape you see more, and making tracks is easier. Pinch the map or use <b>−</b> and <b>+</b> to zoom. Go fullscreen from the main menu or with <b>⛶</b> in the ☰ menu, and <b>📜</b> opens the log. Your save only lives in this browser – move the game to another device with the export and import in the Saves menu.')+'</p></div>'+
   '<h3>'+LL('Tekijät','Credits')+'</h3>'+ME_CR_PELI.map(t=>'<p class="me-dim">'+t+'</p>').join('')+'<div class="me-foot me-row">'+meBtn('authors',LL('Tekijät ja assetit','Credits and assets'))+meBtn('back',LL('← Takaisin','← Back'))+'</div>'}};
// ---------- Tekijät ja assetit (K14): assets/CREDITS.md pelissä – CC-BY-ikonien maininta on lisenssivelvoite ----------
// ME_CR_PELI: pelin ja valikkomusiikin tekijät, sama teksti Ohjeessa ja tällä sivulla.
const ME_CR_PELI=[LL('Sävellys, sanoitus ja sekoilu: sinä. Koodi: metsän tontut ja muutama ahkera tekoäly. Yhtään hirveä ei vahingoitettu, kaapeleita kyllä.','Composition, lyrics and shenanigans: you. Code: the forest gnomes and a few diligent AIs. No moose were harmed, though a few cables were.'),
 LL('Päävalikon musiikki: nimetön kappale, jonka on tehnyt <b>Suopunki</b>, pelin tekijän oma bändi.','Main menu music: an untitled track by <b>Suopunki</b>, the game maker\'s own band.')];
// ME_CR_IC: [tekijä, linkki, ikonien nimet] – sama sisältö kuin assets/CREDITS.md:ssä; ikonit näytetään pieninä (asIcon) ja nimet aina tekstinä.
const ME_CR_IC=[
 ['Lorc','http://lorcblog.blogspot.com','wine-glass open-book compass cog trophy treasure-map mushroom beer-stein pine-tree lotus echo-ripples lightning-helix sun moon cauldron rune-stone raven campfire globe grapes divided-spiral'/*nimi*/],
 ['Delapouite','https://delapouite.com','wine-bottle viking-helmet beer-horn commercial-airplane photo-camera notebook musical-notes compact-disc speaker forest backpack calendar pin house shopping-cart church fishing bus plug microphone star-formation thor-hammer sound-on sound-off hamburger-menu expand exit-door save palm-tree camel round-knob settings-knobs piano-keys drakkar wood-cabin family-house barrel cellar-barrels eye-of-horus'/*nimi*/],
 ['Skoll','','sound-waves'],
 ['Guard13007','https://guard13007.com','pause-button']];
const ME_CR_CC0=[
 ['Kenney','https://www.kenney.nl',LL('UI Pack 2.0 (fontit Kenney Future ja Kenney Future Narrow, jakoviivat, tähdet), UI pack: RPG extension (puupaneelit) ja Interface Sounds (käyttöliittymän äänet). Jaettu OpenGameArtin kautta.','UI Pack 2.0 (the Kenney Future and Kenney Future Narrow fonts, dividers, stars), UI pack: RPG extension (wooden panels) and Interface Sounds (interface sounds). Shared through OpenGameArt.'),'pine-tree'],
 ['Poly Haven','https://polyhaven.com',LL('Kylän maan, kallioiden, lautaseinien ja peltikattojen pinnat.','The surfaces of the village ground, rocks, plank walls and tin roofs.'),'forest'],
 ['ambientCG','https://ambientcg.com',LL('Moss002 – sammal kivissä ja kannoissa.','Moss002 – the moss on rocks and stumps.'),'mushroom'],
 ['Quaternius','https://quaternius.com',LL('Stylized Nature – rannan kaislat.','Stylized Nature – the reeds on the shore.'),'lotus'],
 ['rubberduck','https://opengameart.org',LL('100 CC0 SFX – ääniefektit: lasit, ovet, kattila, kone ym. (OpenGameArt).','100 CC0 SFX – sound effects: glasses, doors, pot, machine and more (OpenGameArt).'),'speaker']];
ME_VIEWS.authors=function(){
 const A=(u,t)=>u?'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+'</a>':t,
  ic=(n,px,emo)=>{let s='';try{s=asIcon(n,px)}catch(e){}return'<span class="me-ci" aria-hidden="true">'+(s||emo||'')+'</span>'},
  sec=(i,h,b,c)=>'<section class="me-cc'+(c?' '+c:'')+'"><h3>'+i+' '+h+'</h3>'+b+'</section>',
  chips=names=>'<div class="me-chips" aria-hidden="true">'+names.split(' ').map(n=>{let s='';try{s=asIcon(n,22)}catch(e){}return s?'<span class="me-chip" title="'+n+'">'+s+'</span>':''}).join('')+'</div>';
 return meWho()+'<h2 class="me-h">'+(asIcon('rune-stone',24)||'✨')+' '+LL('Tekijät ja assetit','Credits and assets')+'</h2>'+
  '<p class="me-dim">'+LL('Saundimetsä on rakennettu pienestä määrästä vapaasti käytettäviä aineistoja ja paljosta metsän sähkötuulesta. Kiitos kaikille tekijöille!','Saundimetsä is built from a handful of freely licensed assets and a lot of electric wind from the forest. Thank you to all the creators!')+'</p>'+
  sec(ic('compact-disc',22,'💿'),LL('Peli ja musiikki','The game and the music'),
   ME_CR_PELI.map(t=>'<p>'+t+'</p>').join('')+(soLista.length?'<p>'+LL('Kylän taustalla soivat biisit ovat artistien omia. Nimet ja linkit: Tauko → Soittolista.','The tracks playing in the village belong to the artists. Names and links: Pause → Playlist.')+'</p>':''))+
  sec(ic('musical-notes',22,'🎵'),LL('Kuvakkeet – CC BY 3.0','Icons – CC BY 3.0'),
   '<p>'+LL('Valikkojen ja tilastojen kuvakkeet ovat osoitteesta ','The icons in the menus and stats come from ')+A('https://game-icons.net','game-icons.net')+LL(', lisenssi ',', licensed under ')+A('https://creativecommons.org/licenses/by/3.0/','Creative Commons Attribution 3.0 (CC BY 3.0)')+LL('. Värit on vaihdettu pelin tyyliin sopiviksi.','. The colours have been changed to suit the game\'s style.')+'</p>'+
   ME_CR_IC.map(a=>'<div class="me-cr"><b>'+A(a[1],esc(a[0]))+'</b>'+chips(a[2])+'<small>'+a[2].split(' ').join(', ')+'</small></div>').join(''),'me-ccby')+
  sec(ic('star-formation',22,'⭐'),LL('Vapaat aineistot – CC0 (public domain)','Free assets – CC0 (public domain)'),
   ME_CR_CC0.map(a=>'<div class="me-cr"><b>'+ic(a[3],18,'')+' '+A(a[1],esc(a[0]))+'</b><small>'+a[2]+'</small></div>').join('')+
   '<p class="me-dim">'+LL('CC0-aineistojen mainitseminen ei ole pakollista, mutta kiitos kuuluu silti.','Crediting CC0 assets is not required, but the thanks are due all the same.')+'</p>')+
  sec(ic('compass',22,'🧊'),LL('3D-maailma – MIT','The 3D world – MIT'),
   '<p>'+LL('3D-kuvan piirtää ','The 3D picture is drawn by ')+A('https://threejs.org','Three.js')+LL(' (r170), © 2010–2024 Three.js Authors, lisenssi ',' (r170), © 2010–2024 Three.js Authors, licensed under ')+A('https://github.com/mrdoob/three.js/blob/r170/LICENSE','MIT')+'.</p>')+
  '<div class="me-foot me-row">'+meBtn('credits',LL('Ohje','Help'))+meBtn('back',LL('← Takaisin','← Back'))+'</div>'};
// ---------- Skenevihko (K13) ----------
// Rekisteri on core.js:ssä (jReg/jAll/jPinned). Tässä: oma tarjoaja meJournal, välimuistettu lista meJList, vihkonäkymä, kiinnitys ja vuosikortti.
// S.me.pin = kiinnitetyn merkinnän id · S.me.jseen = {id:1} nähdyt merkinnät · S.me.jinit = onko nähdyt-lista alustettu.
let meJC=null,meJNewSet=null,meJTab='open',meBack=null,meSfxP=null,meWrapR=null;
const ME_JG={ura:['📈',LL('Ura','Career')],hahmot:['🧑‍🎤',LL('Hahmot','People')],maailma:['🌲',LL('Maailma','World')],bileet:['🎪',LL('Bileet','Parties')],studio:['🎹',LL('Studio','Studio')],matkat:['✈️',LL('Matkat','Travel')],henki:['🙏',LL('Henki','Spirit')]};
const ME_JT=[['open','📋',LL('Avoimet','Open')],['rumor','👂',LL('Huhut','Rumours')],['cal','🗓️',LL('Kalenteri','Calendar')],['done','✅',LL('Tehdyt','Done')]];
const ME_SEAE=['🌱','☀️','🍂','❄️'];
const meSeaOf=w=>{try{return Math.floor(wkPos(w||1)/12)}catch(e){return 0}};
const meSeaName=w=>{const i=meSeaOf(w);return ME_SEAE[i]+' '+((typeof CA_SEAS!=='undefined'&&CA_SEAS[i])||[LL('kevät','spring'),LL('kesä','summer'),LL('syksy','autumn'),LL('talvi','winter')][i])};
const meStrip=t=>String(t==null?'':t).replace(/<[^>]*>/g,'');
function meJournal(){
 const out=[];if(!S||!S.me)return out;const m=S.me,wk=meN(S.week,1);
 try{if(m.tut>=0&&!S.won){const d=meTutText();if(d)out.push({id:'me_tut',g:'ura',e:'🎓',t:LL('Opastus: ensiaskeleet','Tutorial: first steps'),d,s:'open',p:2,loc:m.tut>2?'':S.energy<30?'sauna':m.tut<2?'home':'party',n:[Math.max(0,Math.min(3,meN(m.tut))),4]})}}catch(e){}
 try{const gn=meGoalNextO();if(gn.t)out.push({id:'me_next',g:'ura',e:'🎯',t:LL('Seuraava tavoite','Next goal'),d:esc(gn.t),s:'open',p:3,loc:gn.loc})}catch(e){}
 try{const nf=ME_TLF.concat([100000]).find(f=>meN(S.fans)<f);if(nf)out.push({id:'me_fans',g:'ura',e:'🙌',t:LL('Fanimäärä '+meFi(nf),'Reach '+meFi(nf)+' fans'),d:LL('Kasvata fanikuntaa keikoilla, julkaisuilla ja hyvillä biiseillä.','Grow your fan base with gigs, releases and good tracks.'),s:'open',p:2,n:[Math.floor(meN(S.fans)),nf]})}catch(e){}
 out.push({id:'me_ach',g:'ura',e:'🏆',t:LL('Saavutukset','Achievements'),d:LL('Päävalikon Saavutukset-sivulla näkyy, mitä on vielä löytämättä. Osa on salaisia.','The Achievements page in the menu shows what is still undiscovered. Some are secret.'),s:'open',p:1,n:[meAchCount(),ME_ACH.length]});
 try{const ny=Math.floor((wk-1)/48+1)*48+1;if(typeof caJournal!=='function'/*career.js kirjaa vuosikatsauksen itse*/)out.push({id:'me_year'+ny,g:'ura',e:'🎂',t:LL('Vuosikatsaus ja uusi teema','Yearly review and a new theme'),d:LL('Vuosi '+Math.floor((ny-1)/48)+' täyttyy: katsaus, vuosikortti ja uusi vuoden teema.','Year '+Math.floor((ny-1)/48)+' wraps up: a review, a year card and a new theme of the year.'),s:'cal',p:2,wk:ny})}catch(e){}
 try{if(!(S.cr&&S.cr.hist&&S.cr.hist.length)&&wk<=48)out.push({id:'me_rumor_year',g:'ura',e:'🎴',t:LL('Huhu vuoden kiertymisestä','A rumour about the turn of the year'),d:LL('Metsässä kuiskitaan, että kun vuosi on kierretty, skene muistaa kaiken ja antaa siitä kortin.','The forest whispers that when the year has gone round, the scene remembers everything and hands you a card.'),s:'rumor',p:1})}catch(e){}
 try{const a=m.ach||{};Object.keys(a).filter(k=>ME_ACHI[k]).sort((x,y)=>meN(a[y])-meN(a[x])).slice(0,6).forEach(k=>out.push({id:'me_a_'+k,g:'ura',e:ME_ACHI[k].e,t:ME_ACHI[k].n,d:esc(ME_ACHI[k].d||'')+' <small>'+LL('vk ','wk ')+meN(a[k])+'</small>',s:'done',p:1}))}catch(e){}
 try{const h=(S.cr&&S.cr.hist)||[];h.slice(-4).forEach(r=>{if(r&&r.y)out.push({id:'me_yr'+r.y,g:'ura',e:'📅',t:LL('Vuosi '+r.y+' takana','Year '+r.y+' done'),d:LL('Faneja ','Fans ')+(meN(r.fans)>=0?'+':'−')+meFi(Math.abs(meN(r.fans)))+' · '+LL('keikkoja ','gigs ')+meN(r.gigs)+' · '+LL('biisejä ','tracks ')+meN(r.tr),s:'done',p:1})})}catch(e){}
 try{if(typeof CA_MILE!=='undefined'&&S.cr&&S.cr.mile){const M=S.cr.mile;CA_MILE.filter(x=>M[x.id]!=null).sort((x,y)=>meN(M[y.id])-meN(M[x.id])).slice(0,6).forEach(x=>out.push({id:'me_m_'+x.id,g:'ura',e:x.e,t:x.n,d:esc(x.t||'')+' <small>'+LL('vk ','wk ')+meN(M[x.id])+'</small>',s:'done',p:1}))}}catch(e){}
 return out}
if(typeof jReg==='function')jReg(meJournal);
['week','release','partyEnd','achievement','pc'].forEach(ev=>on(ev,()=>{meJC=null}));
const meJCalOk=x=>x.s==='cal'&&x.wk!=null&&x.wk>=meN(S&&S.week,1)&&x.wk<=meN(S&&S.week,1)+12;
// Välimuistettu lista (jAll kutsuu muiden moduulien tarjoajia, joten ei joka framella)
function meJList(force){
 if(!S||!S.me)return[];const now=Date.now();
 if(!force&&meJC&&meJC.s===S&&meJC.w===S.week&&now<meJC.u)return meJC.l;
 let l=[];try{l=typeof jAll==='function'?jAll():[]}catch(e){l=[]}
 meJC={s:S,w:S.week,u:now+3500,l};
 if(!S.me.jinit){S.me.jinit=1;l.forEach(x=>{S.me.jseen[x.id]=1})} // myös uuden uran ensimmäiset merkinnät: merkki tulee vasta oikeasti uudesta (K126)
 return l}
function meJNewCount(){try{if(!S||!S.me||!S.me.jseen)return 0;return meJList().filter(x=>x.s!=='done'&&(x.s!=='cal'||meJCalOk(x))&&!S.me.jseen[x.id]).length}catch(e){return 0}}
// Tavoiterivi: kiinnitetty (📌) tai tärkein avoin (p≥4) merkintä; tyhjä = ei ohiteta perustavoitetta
function meJGoalO(){
 if(!S||!S.me)return null;const l=meJList(),pin=S.me.pin;let m=pin?l.find(x=>x.id===pin&&(x.s==='open'||x.s==='cal')):null;const pinned=!!m;
 // ilman kiinnitystä vain todella kiireellinen (p≥7) ohittaa vanhan, tarkan tavoitelogiikan (meGoalNext)
 if(!m){for(const x of l)if(x.s==='open'&&x.p>=7&&(!m||x.p>m.p))m=x}
 if(!m)return null;
 let loc='';try{const p=m.loc&&opPl(m.loc);if(p)loc=' · '+p.e+' '+p.n}catch(e){}
 return meG((pinned?'📌 ':'')+m.e+' '+meStrip(m.t)+(m.n?' ('+meFi(m.n[0])+' / '+meFi(m.n[1])+')':'')+(m.s==='cal'&&m.wk!=null?LL(' · vk '+m.wk,' · wk '+m.wk):'')+loc,m.loc||undefined,meStrip(m.t))}
function meJPin(id){
 if(!S||!S.me)return false;const m=S.me;
 if(!id||m.pin===id){m.pin='';meJC=null;return true}
 const e=meJList(true).find(x=>x.id===id);if(!e||e.s==='done'||e.s==='rumor')return false;
 m.pin=id;meJC=null;if(m.st)m.st.jPin=meN(m.st.jPin)+1;meCheck('s');return true}
function meJEntry(x,isNew){
 const pin=S&&S.me&&S.me.pin===x.id,can=x.s==='open'||x.s==='cal';let loc='';
 try{const p=x.loc&&opPl(x.loc);if(p)loc='<small class="me-jl">📍 '+esc(p.e+' '+p.n)+'</small>'}catch(e){}
 const pr=x.n&&x.n[1]>0?'<div class="me-prog me-jprog" role="progressbar" aria-valuemin="0" aria-valuemax="'+x.n[1]+'" aria-valuenow="'+Math.min(x.n[1],Math.max(0,x.n[0]))+'"><i style="width:'+Math.round(Math.max(0,Math.min(1,x.n[0]/x.n[1]))*100)+'%"></i></div><small class="me-jl">'+meFi(x.n[0])+' / '+meFi(x.n[1])+'</small>':'';
 return'<div class="me-j'+(isNew?' new':'')+(pin?' pin':'')+(x.s==='rumor'?' rum':'')+'"><span class="me-je" aria-hidden="true">'+esc(x.e)+'</span><div class="me-jbd"><b>'+esc(meStrip(x.t))+'</b>'+(isNew?' <em class="me-jn">'+LL('uusi','new')+'</em>':'')+(x.d?'<i>'+x.d+'</i>':'')+pr+loc+'</div>'+
  (can?'<button type="button" class="me-jp'+(pin?' on':'')+'" data-a="jpin" data-v="'+esc(x.id)+'" aria-pressed="'+pin+'" aria-label="'+esc(LL(pin?'Irrota kiinnitys: ':'Kiinnitä tavoitteeksi: ',pin?'Unpin: ':'Pin as goal: ')+meStrip(x.t))+'" title="'+LL('Kiinnitä tavoitteeksi','Pin as goal')+'">📌</button>':'')+'</div>'}
function meJGroups(list,seen){
 let h='';for(const g of Object.keys(ME_JG)){const l=list.filter(x=>x.g===g).sort((a,b)=>b.p-a.p);if(!l.length)continue;
  h+='<h3 class="me-jg">'+ME_JG[g][0]+' '+ME_JG[g][1]+'</h3>'+l.map(x=>meJEntry(x,seen.has(x.id))).join('')}
 return h}
ME_VIEWS.journal=function(){
 const l=meJList(true),S0=S.me,seen=meJNewSet||(meJNewSet=new Set(l.filter(x=>!S0.jseen[x.id]).map(x=>x.id)));
 l.forEach(x=>{S0.jseen[x.id]=1});S0.jinit=1;
 const wk=meN(S.week,1),cal=l.filter(meJCalOk).sort((a,b)=>a.wk-b.wk||b.p-a.p),by={open:l.filter(x=>x.s==='open'),rumor:l.filter(x=>x.s==='rumor'),cal,done:l.filter(x=>x.s==='done')};
 if(!by[meJTab])meJTab='open';
 const tabs=ME_JT.map(t=>{const n=by[t[0]].length,nw=by[t[0]].filter(x=>seen.has(x.id)).length;
  return'<button type="button" data-a="jtab" data-v="'+t[0]+'" class="me-tab'+(t[0]===meJTab?' on':'')+'" aria-pressed="'+(t[0]===meJTab)+'">'+t[1]+' '+t[2]+'<small>'+n+(nw&&t[0]!=='done'?' · '+nw+' '+LL('uutta','new'):'')+'</small></button>'}).join('');
 let body='';
 if(meJTab==='cal'){
  body='<p class="me-dim">'+LL('Nyt viikko '+wk+' · '+meSeaName(wk)+'. Seuraavat 12 viikkoa:','Now week '+wk+' · '+meSeaName(wk)+'. The next 12 weeks:')+'</p>';
  const rows=[];for(let w=wk;w<=wk+12;w++){const ev=cal.filter(x=>x.wk===w),ss=w>wk&&wkN(w)%12===0;if(ev.length||ss)rows.push([w,ev,ss])}
  if(!rows.length)body+='<p class="me-dim me-jempty">'+LL('Kalenterissa ei ole mitään seuraavalle kolmelle kuukaudelle. Metsä pitää hiljaisuutta.','Nothing on the calendar for the next three months. The forest keeps its silence.')+'</p>';
  for(const r of rows)body+='<h3 class="me-jg">'+LL('Viikko '+r[0],'Week '+r[0])+' <small>'+(r[0]===wk?LL('tällä viikolla','this week'):LL(r[0]-wk+' vk päästä','in '+(r[0]-wk)+' wk'))+' · '+meSeaName(r[0])+'</small></h3>'+(r[2]?'<div class="me-j sea"><span class="me-je" aria-hidden="true">'+ME_SEAE[meSeaOf(r[0])]+'</span><div class="me-jbd"><b>'+LL('Uusi vuodenaika alkaa','A new season begins')+'</b><i>'+meSeaName(r[0])+'</i></div></div>':'')+r[1].map(x=>meJEntry(x,seen.has(x.id))).join('')}
 else if(!by[meJTab].length)body='<p class="me-dim me-jempty">'+(meJTab==='open'?LL('Ei avoimia merkintöjä juuri nyt. Kierrä kylää ja metsää – jotain löytyy aina.','No open entries right now. Wander the village and the forest – something always turns up.'):meJTab==='rumor'?LL('Ei huhuja. Mene baariin kuuntelemaan, kuka puhuu kenestäkin.','No rumours. Go to the bar and listen to who is talking about whom.'):LL('Ei tehtyjä juttuja vielä. Ne kertyvät tähän, kun skene alkaa muistaa sinut.','Nothing done yet. They pile up here as the scene starts to remember you.'))+'</p>';
 else body=meJGroups(by[meJTab],seen);
 if(meJTab==='done'){const hist=(S.cr&&S.cr.hist)||[];if(hist.length)body+='<h3 class="me-jg">🎴 '+LL('Vuosikortit','Year cards')+'</h3><div class="me-row">'+hist.map((r,i)=>r&&r.y?meBtn('wrap',LL('Vuosi '+r.y,'Year '+r.y),null,{v:i}):'').reverse().join('')+'</div>'}
 const pin=S0.pin?l.find(x=>x.id===S0.pin&&(x.s==='open'||x.s==='cal')):null;
 return'<h2>📓 '+LL('Skenevihko','Scene Notebook')+'</h2><p class="me-dim">'+LL('Muistiinpanoja siitä, mitä metsässä on meneillään. Napauta 📌 niin tavoite näkyy yläreunassa ja kartalla.','Notes on what is going on in the forest. Tap 📌 and the goal shows at the top and on the map.')+(pin?' <b>📌 '+esc(meStrip(pin.t))+'</b>':'')+'</p><div class="me-tabs" role="group" aria-label="'+LL('Vihon osiot','Notebook sections')+'">'+tabs+'</div>'+body+
  '<div class="me-foot me-row">'+meBtn('diary',LL('Uramuistikirja','Career diary'))+meBtn('back',meBack==='close'?LL('← Takaisin peliin','← Back to the game'):LL('← Takaisin','← Back'))+'</div>'};
// ---------- Vuosikortti "Vuosi skenessä" (canvas): logo, hahmo ja vuoden isoimmat hetket ----------
const ME_TLP={win:9,fans:8,abroad:7,ach:6,own:5,collab:5,gig:4,rel:3,year:1,police:4,pass:2};
function meWrapMoments(r,max){
 const m=S&&S.me,tl=(m&&m.tl)||[],w0=meN(r.w0,1)||((r.y-1)*48+1),w1=w0+47;
 return tl.filter(e=>e&&e.w>=w0&&e.w<=w1&&ME_TLP[e.k]!=null&&e.k!=='year').map((e,i)=>({e,i,p:ME_TLP[e.k]+(e.k==='fans'?Math.log10(Math.max(1,meN(e.a)))/10:0)})).sort((a,b)=>b.p-a.p||a.i-b.i).slice(0,max||4).sort((a,b)=>a.i-b.i).map(o=>{const t=meTlText(o.e);return t?{w:o.e.w,e:t[0],t:t[1]}:null}).filter(Boolean)}
function meWrapOpen(r,back){
 if(!r||!S)return false;meWrapR=r;
 if(!meView){if(!dlg&&!PANELS[screen]&&mePauseOk())openDlg(ME_HOLD);meBack=back||'close'}else meBack=back||{show:meView,then:meBack};
 const st=meSt();if(st){st.cards=meN(st.cards)+1;meCheck('s')}
 meShow('wrapped');return true}
ME_VIEWS.wrapped=function(){const r=meWrapR;if(!r)return'<p>'+LL('Ei korttia.','No card.')+'</p>'+meBackBtn();
 return'<h2>🎴 '+LL('Vuosi '+r.y+' skenessä','Year '+r.y+' in the scene')+'</h2><div class="me-wrapw"><canvas id="me-wrap" width="360" height="600" role="img" aria-label="'+esc(LL('Vuosikortti: vuosi '+r.y+', faneja '+(meN(r.fans)>=0?'+':'−')+meFi(Math.abs(meN(r.fans)))+', keikkoja '+meN(r.gigs)+', biisejä '+meN(r.tr),'Year card: year '+r.y+', fans '+(meN(r.fans)>=0?'+':'−')+meFi(Math.abs(meN(r.fans)))+', gigs '+meN(r.gigs)+', tracks '+meN(r.tr)))+'"></canvas></div><div class="me-foot me-row">'+meBtn('wrapSave',LL('💾 Tallenna kuva','💾 Save image'))+meBtn('back',LL('← Takaisin','← Back'))+'</div>'};
function meWrapDraw(){try{
 const c=$('me-wrap'),g=c&&c.getContext&&c.getContext('2d'),r=meWrapR;if(!g||!r)return;
 const w=360,h=600,y=Math.max(1,meN(r.y,1)),PAL=[['#1b0f3d','#5a3aa8','#ff9ad5'],['#08202c','#1f5a6b','#7dff6a'],['#2a0f3a','#7a2f8a','#ffb347'],['#0b2b2a','#2f7a62','#4fc3ff']][(y-1)%4],rn=seeded(y*977+13);
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,PAL[0]);bg.addColorStop(.62,PAL[1]);bg.addColorStop(1,'#0a0716');g.fillStyle=bg;g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.25+rn()*.6).toFixed(2)+')';g.fillRect(Math.floor(rn()*w),Math.floor(rn()*h*.55),rn()>.9?2:1,rn()>.9?2:1)}
 for(let b=0;b<2;b++){g.beginPath();for(let x=0;x<=w;x+=6){const yy=118+b*26+Math.sin(x/46+b*1.7+y)*13;x?g.lineTo(x,yy):g.moveTo(x,yy)}g.strokeStyle=b?PAL[2]:'rgba(125,255,106,.8)';g.globalAlpha=.28;g.lineWidth=9;g.stroke();g.globalAlpha=1}
 // metsänreuna
 for(let k=0;k<3;k++){g.fillStyle=['#0d2a22','#0a1f1a','#06130f'][k];const base=h-18-k*0;for(let x=-10+k*9;x<w+20;x+=24+k*3){const th=70+rn()*60-k*12,tw=22+rn()*8;g.beginPath();g.moveTo(x,base+6);g.lineTo(x+tw/2,base-th);g.lineTo(x+tw,base+6);g.fill()}}
 g.fillStyle='#06130f';g.fillRect(0,h-14,w,14);
 const f=(s,wt)=>(wt||'700')+' '+s+'px system-ui,sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.75)';g.font=f(13,'600');g.fillText(LL('VUOSI','YEAR')+' '+y+' '+LL('SKENESSÄ','IN THE SCENE'),w/2,24);
 // logo / nimi
 if(pcHas()){try{const li=pcLogoImg(250,84);if(li)g.drawImage(li,w/2-125,38,250,84)}catch(e){}}else{g.fillStyle='#fff';g.font=f(26,'800');g.fillText(pcArtist(),w/2,78)}
 // hahmo
 g.save();g.translate(w/2-4,262);g.scale(3.2,3.2);try{const pic=window.CR_3D&&window.SM3D&&window.CR_3D.picture(window.SM3D.getPlayerAppearance(),{full:true,w:220,h:260});if(pic)g.drawImage(pic,-20,-43,41,48);else guy(g,0,0,pcSeasonLook(PLOOK,meSeaOf((y-1)*48+30),true)||PLOOK,0,false)}catch(e){}g.restore(); // K75: 3D-hahmo vuosikorttiin
 // tilastot
 const fa=meN(r.fans),cells=[[(fa>=0?'+':'−')+meFi(Math.abs(fa)),LL('faneja','fans')],[''+meN(r.gigs),LL('keikkaa','gigs')],[''+meN(r.tr),LL('biisiä','tracks')]];
 cells.forEach((cc,i)=>{const x=14+i*112,yy=292;g.fillStyle='rgba(10,7,22,.62)';g.beginPath();if(g.roundRect)g.roundRect(x,yy,104,58,10);else g.rect(x,yy,104,58);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.stroke();
  g.fillStyle=PAL[2];g.font=f(cc[0].length>6?18:24,'800');g.fillText(cc[0],x+52,yy+23);g.fillStyle='rgba(255,255,255,.7)';g.font=f(12,'500');g.fillText(cc[1],x+52,yy+44)});
 // hetket
 const mo=meWrapMoments(r,4);g.textAlign='left';g.fillStyle='rgba(255,255,255,.8)';g.font=f(12,'700');g.fillText(LL('ISOIMMAT HETKET','BIGGEST MOMENTS'),18,372);
 g.font=f(13,'500');
 if(!mo.length){g.fillStyle='rgba(255,255,255,.6)';g.fillText(LL('Rauhallinen vuosi. Metsä odotti.','A calm year. The forest waited.'),18,398)}
 mo.forEach((o,i)=>{const yy=396+i*28;g.font='16px system-ui,sans-serif';g.fillStyle='#fff';g.fillText(o.e,18,yy);g.font=f(13,'500');g.fillStyle='rgba(255,255,255,.92)';let t=meStrip(o.t);while(t.length>3&&g.measureText(t).width>262)t=t.slice(0,-2);if(t!==meStrip(o.t))t=t.trim()+'…';g.fillText(t,44,yy);g.fillStyle='rgba(255,255,255,.45)';g.font=f(10,'500');g.textAlign='right';g.fillText(LL('vk ','wk ')+o.w,w-18,yy);g.textAlign='left'});
 // loppuviisaus
 let v='';try{v=typeof caYearVerdict==='function'?caYearVerdict(r):''}catch(e){}
 g.textAlign='center';g.fillStyle='rgba(255,255,255,.7)';g.font='italic 12px system-ui,sans-serif';
 const words=String(v).split(' '),lines=[];let cur='';for(const wd of words){if(g.measureText(cur+' '+wd).width>w-48&&cur){lines.push(cur);cur=wd}else cur=cur?cur+' '+wd:wd}if(cur)lines.push(cur);
 lines.slice(0,3).forEach((ln,i)=>g.fillText(ln,w/2,524+i*16));
 g.fillStyle='rgba(255,255,255,.4)';g.font=f(10,'600');g.fillText('SAUNDIMETSÄ'/*nimi*/,w/2,h-8)}catch(e){}}
function meWrapSave(){try{const c=$('me-wrap');if(!c||!c.toDataURL)return false;const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='saundimetsa-vuosi-'+(meWrapR?meWrapR.y:'')+'.png';a.click();return true}catch(e){return false}}
// caYearDlg-kääre: vuosikatsaus-dialogiin tarjotaan vuosikortti (ei päällekkäistä dialogia; vanha dialogi palaa kortin jälkeen)
{const _f=typeof caYearDlg==='function'?caYearDlg:null;if(_f)window.caYearDlg=function(r,ro){const x=_f.apply(this,arguments);
 try{if(r&&dlg&&typeof dlg.text==='string'&&!dlg.mwrap){dlg.mwrap=1;meWrapPend=r;
  dlg.text+='<div style="margin-top:10px"><button type="button" class="me-jlink" onclick="meWrapFromDlg()">🖼️ '+LL('Vuosikortti: Vuosi '+r.y+' skenessä','Year card: Year '+r.y+' in the scene')+'</button></div>';renderDlg()}}catch(e){}return x}}
let meWrapPend=null;
// Vuosikortti avataan dialogin päälle (dialogi jää alle ja palaa näkyviin kortin sulkeuduttua)
function meWrapFromDlg(){if(meWrapPend)meWrapOpen(meWrapPend,'close')}
// ---------- Hahmonluonti (K12): artistinimi, ulkonäkö ja logo ----------
// Näkymä rakennetaan kerran (meShow('create')); napit muuttavat luonnosta meCr ja crSync() päivittää valinnat ja esikatselut ilman uudelleenrakennusta.
let meCr=null,crRaf=0,crDirty=true;
const CR_FONT=[LL('Pyöreä psykedeelinen','Round psychedelic'),LL('Terävä trance','Sharp trance'),LL('Käsinkirjoitettu','Handwritten'),LL('Pikseli','Pixel'),LL('Kaari / ympyrä','Circle badge'),LL('Pystypino','Stacked')],
 CR_PAL=[LL('UV-neon','UV neon'),LL('Fraktaali','Fractal'),LL('Metsä','Forest'),LL('Revontulet','Aurora'),LL('Mustavalko','Black and white'),LL('Kulta','Gold')],
 CR_SYM=[LL('Ei mitään','None'),LL('Sieni','Mushroom'),LL('Silmäkolmio','Eye triangle'),LL('Spiraali','Spiral'),LL('Kuu','Moon'),LL('Kuusi','Spruce'),'Yin-yang',LL('Salama','Lightning')],
 CR_LAY=[LL('Symboli vasemmalla','Symbol left'),LL('Symboli yllä','Symbol above'),LL('Symboli taustalla','Symbol behind')],
 CR_ARC=[LL('Suora','Straight'),LL('Kaari','Arch'),LL('Aalto','Wave')];
// Hauska suomisaundihenkinen artistinimiehdotus (aina eri kuin nykyinen)
function crName(cur){return niNimi(cur,meCr&&meCr.name||'')}
// Ehdotusrivi nimikentän alla (K102): napautus vie nimen kenttään, 🎲 vaihtaa ehdotukset
const crEhd=()=>((meCr&&meCr.nimet)||[]).map((n,i)=>'<button type="button" class="cr-c" data-a="cr" data-v="ehd:'+i+'" aria-pressed="false">'+esc(n)+'</button>').join('');
const crChip=(p,v,l)=>'<button type="button" class="cr-c" data-a="cr" data-v="'+p+':'+v+'" aria-pressed="false">'+l+'</button>';
const crGrp=(t,h)=>'<div class="cr-g"><h4>'+t+'</h4><div class="cr-row" role="group" aria-label="'+esc(t)+'">'+h+'</div></div>';
const crDiceB=(w,l)=>'<button type="button" class="cr-dice" data-a="cr" data-v="dice:'+w+'">🎲 '+l+'</button>';
// K109: valmis hahmo, nimi ja logo yhdellä napautuksella. Kaikkea voi vielä muuttaa, ja uudella napautuksella saa seuraavan.
const crAutoT=d=>'🎲 '+(d.auto?LL('Näytä toinen','Show another'):LL('Valitse puolestani','Choose for me'))+'<small>'+(d.auto?LL('Kelpaako? Paina Valmis.','Happy with this one? Press Done.'):LL('Valmis hahmo, nimi ja logo. Voit muuttaa niitä myöhemmin.','A ready-made character, name and logo. You can change them later.'))+'</small>';
function crHtml(){const d=meCr;if(!d)return'';const pg=i=>'linear-gradient(90deg,'+PC_PAL[i].c.join(',')+')';
 const title=d.mode==='new'?LL('Luo artistisi','Create your artist'):LL('Oma hahmo ja logo','My character and logo');
 const c3=window.CR_3D;
 const logo=crDiceB('logo',LL('Satunnainen logo','Random logo'))+
  '<div class="cr-g"><h4><label for="cr-ltext">'+LL('Logon teksti','Logo text')+'</label></h4><input id="cr-ltext" data-i="cr-ltext" maxlength="24" autocomplete="off" spellcheck="false" value="'+esc(d.logo.t||'')+'" placeholder="'+LL('Tyhjä = artistinimi','Empty = stage name')+'"></div>'+
  crGrp(LL('Fonttityyli','Font style'),CR_FONT.map((l,i)=>crChip('logo.f',i,l)).join(''))+
  crGrp(LL('Värit','Colours'),CR_PAL.map((l,i)=>'<button type="button" class="cr-c cr-pal" data-a="cr" data-v="logo.p:'+i+'" aria-pressed="false" style="--pg:'+pg(i)+'">'+l+'</button>').join(''))+
  crGrp(LL('Symboli','Symbol'),CR_SYM.map((l,i)=>crChip('logo.s',i,l)).join(''))+
  crGrp(LL('Asettelu','Layout'),CR_LAY.map((l,i)=>crChip('logo.l',i,l)).join(''))+
  crGrp(LL('Tekstin muoto','Text shape'),CR_ARC.map((l,i)=>crChip('logo.a',i,l)).join(''))+
  crGrp(LL('Hehku','Glow'),crChip('logo.g',1,LL('Päällä','On'))+crChip('logo.g',0,LL('Pois','Off')));
 const foot='<div id="cr-conf" class="cr-conf" hidden><b>'+LL('Vaihdetaanko artistinimi kesken uran?','Change your stage name in the middle of your career?')+'</b><p>'+LL('Vanha nimi "'+esc(d.orig)+'" korvataan kaikkialla pelissä uudella.','The old name "'+esc(d.orig)+'" is replaced everywhere in the game by the new one.')+'</p><div class="cr-row"><button type="button" class="main" data-a="crDone">'+LL('Kyllä, vaihda','Yes, change it')+'</button><button type="button" data-a="cr" data-v="unconf:">'+LL('Peruuta','Cancel')+'</button></div></div>'+
  '<div class="me-row cr-foot"><button type="button" class="main" id="cr-done" data-a="crDone">✔ '+LL('Valmis','Done')+'</button>'+(d.mode==='old'?'<button type="button" data-a="crSkip">'+LL('Ohita nyt','Skip for now')+'</button>':'<button type="button" data-a="crBack">'+LL('← Takaisin','← Back')+'</button>')+'</div>';
 return'<div class="'+(c3?'cr-3':'')+'"><h2>🎨 '+title+'</h2><p class="me-dim">'+(d.mode==='old'?LL('Tämä peli on alkanut ennen hahmonluontia. Anna artistillesi nimi ja ulkonäkö – tai ohita; valikosta löydät tämän myöhemmin.','This game began before character creation existed. Give your artist a name and a look – or skip; you can find this in the menu later.'):LL('Kuka sinä olet? Nimi, ulkonäkö ja logo näkyvät pelissä keikkajulisteista tilastoihin.','Who are you? Your name, look and logo show up all over the game, from gig posters to statistics.'))+'</p>'+
 (d.mode==='edit'?'':'<button type="button" class="cr-auto" data-a="cr" data-v="dice:kaikki">'+crAutoT(d)+'</button>')+
 '<div class="cr-wrap"><div class="cr-pv">'+(c3?c3.stage():'')+
  '<canvas id="cr-logo" width="360" height="120" role="img" aria-label="'+LL('Logon esikatselu','Logo preview')+'"></canvas>'+
  '<div class="cr-mini"><div><canvas id="cr-stk" width="132" height="60"></canvas><small>'+LL('Tarra','Sticker')+'</small></div><div><canvas id="cr-pst" width="132" height="60"></canvas><small>'+LL('Julisteen kulma','Poster corner')+'</small></div></div></div>'+
 '<div class="cr-ctl"><div class="cr-g"><h4><label for="cr-artist">'+LL('Artistinimi','Stage name')+'</label> <small>'+LL('(2–24 merkkiä)','(2–24 characters)')+'</small></h4><div class="cr-nm"><input id="cr-artist" data-i="cr-artist" maxlength="24" autocomplete="off" spellcheck="false" value="'+esc(d.artist)+'" placeholder="'+LL('esim. DJ Kantorepo','e.g. DJ Stumpwood')+'" aria-describedby="cr-err">'+
  '<button type="button" class="cr-ib" data-a="cr" data-v="dice:name" aria-label="'+LL('Ehdota nimeä','Suggest a name')+'" title="'+LL('Ehdota nimeä','Suggest a name')+'">🎲</button></div><div id="cr-ehd" class="cr-ehd" role="group" aria-label="'+LL('Nimiehdotuksia','Name ideas')+'">'+crEhd()+'</div><div id="cr-err" class="cr-err" role="alert"></div></div>'+
  '<div class="cr-g"><h4><label for="cr-name">'+LL('Oikea etunimi','First name')+'</label> <small>'+LL('(valinnainen – hahmot puhuttelevat sinua tällä)','(optional – characters will call you this)')+'</small></h4><input id="cr-name" data-i="cr-name" maxlength="20" autocomplete="off" spellcheck="false" value="'+esc(d.name)+'"></div>'+
  (c3?c3.dice():'')+'<div class="me-tabs cr-tabs" role="tablist">'+(c3?c3.tabs():[]).map(a=>'<button type="button" class="me-tab" data-a="cr" data-v="tab:'+a[0]+'" role="tab">'+a[1]+'</button>').join('')+'<button type="button" class="me-tab" data-a="cr" data-v="tab:logo" role="tab"><b>✨</b> '+LL('Logo','Logo')+'</button></div>'+
  (c3?c3.pages():'')+'<div class="cr-p" data-p="logo" hidden>'+logo+'</div></div></div>'+foot+'</div>'}
ME_VIEWS.create=()=>crHtml();
function crOpen(mode){if(!S)return false;crLuo(mode);meShow('create');return true}
// Pelaa heti (K120): valmis hahmo, nimi ja logo ilman hahmonluontia. Kaikkea voi muuttaa myöhemmin valikosta.
function crHeti(){if(!S||pcHas()||meStarted())return false;emit('teko','pelaa-heti');crLuo('new');meCr.heti=1;crDice('kaikki');crDone();return true}
function crLuo(mode){const has=pcHas();let last=null;try{last=pcNorm(meJ(meLS.get(KEY+'_pc')))}catch(e){}
 const useLast=!has&&last&&last.done,src=has?S.pc:(useLast?last:pcNorm({})),cp=o=>JSON.parse(JSON.stringify(o));
 if(mode==='old'&&S.pc&&!S.pc.ask){S.pc.ask=1;try{save()}catch(e){}}
 meCr={mode,nimet:/** @type {string[]} */([]),artist:has?S.pc.artist:(useLast?last.artist:(mode==='old'?crName(''):'')),name:has?S.pc.name:(useLast?last.name:''),look:cp(src.look),logo:cp(src.logo),sea:has?S.pc.sea:1,tab:window.CR_3D?'body':'logo',
  season:typeof caSeason==='function'?caSeason():0,orig:has?S.pc.artist:'',conf:false,ret:meView&&meView!=='create'?meView:meRoot};
 if(window.CR_3D)meCr.look=!has&&!useLast?window.CR_3D.start():window.CR_3D.fill(meCr.look);
 if(!has)meCr.nimet=niLista(5,meCr.artist,meCr.name);
 crDirty=true}
// Vanhalle tallennukselle (ei S.pc:tä) tarjotaan luontia kerran; tuoreessa pelissä aina kunnes hahmo on luotu
function crOffer(){try{if(S&&S.pc&&!pcHas()&&(!meStarted()||(!S.pc.skip&&!S.pc.ask))){crOpen(meStarted()?'old':'new');return true}}catch(e){}return false}
// Hahmon ja logon muutoshistoria: kaikki valinnat ja arvonnat voi kumota. Värin säätö vetämällä on yksi askel.
const crSnap=d=>JSON.stringify([d.look,d.logo]);
function crHist(d,was,p){const now=Date.now();d.hist=d.hist||[];if(!(p===d.lastP&&/^#/.test(d.lastV||'')&&now-(d.lastT||0)<900))d.hist.push(was);d.lastP=p;d.lastT=now;d.redo=[];if(d.hist.length>80)d.hist.shift()}
function crStep(d,w){const a=w==='undo'?(d.hist=d.hist||[]):(d.redo=d.redo||[]),b=w==='undo'?(d.redo=d.redo||[]):(d.hist=d.hist||[]);if(!a.length)return;b.push(crSnap(d));const q=JSON.parse(a.pop());d.look=q[0];d.logo=q[1];d.idea=null;d.lastP='';const t=$('cr-ltext');if(t)t.value=d.logo.t||''}
const crUndoB=()=>'<div class="cr-pvr cr-un"><button type="button" data-a="cr" data-v="undo:" id="cr-undo">↩ '+LL('Kumoa','Undo')+'</button><button type="button" data-a="cr" data-v="redo:" id="cr-redo" aria-label="'+LL('Tee uudelleen','Redo')+'"><span>'+LL('Tee uudelleen','Redo')+' </span>↪</button></div>';
function crSet(p,val){const d=meCr;if(!d)return;const was=crSnap(d);
 if(p==='tab')d.tab=val;else if(p==='pose')window.CR_3D?.pose(val);else if(p==='style')window.CR_3D?.style(d,val);else if(p==='mix')window.CR_3D?.toggle(d,val);else if(p==='idea')window.CR_3D?.pick(d,+val);
 else if(p==='undo'||p==='redo'){crStep(d,p);crSync();return}
 else if(/^xt?\./.test(p)){const x=d.look.x,k=p.slice(p.indexOf('.')+1);if(x&&k in x){if(p[1]==='t'){const a=['glasses','shades','rose'],on=x[k].includes(val);x[k]=x[k].filter(v=>v!==val&&!(a.includes(v)&&a.includes(val)));if(!on)x[k].push(val)}else x[k]=val||null;d.look.x=pcX(x);pcFlat(d.look);window.CR_3D?.face(k+':'+val)}}
 else if(p==='dice')crDice(val);else if(p==='ehd')crNimeksi(d.nimet&&d.nimet[+val]);else if(p==='unconf')d.conf=false;else if(p==='sea')d.sea=val==='1'?1:0;
 else{const m=/^(look|logo)\.(\w+)$/.exec(p);if(m&&d[m[1]]&&m[2] in d[m[1]]){d[m[1]][m[2]]=/^#/.test(val)||(m[1]==='look'&&(m[2]==='hat'||m[2]==='acc'))?(val||null):+val;if(m[1]==='look'&&d.look.x)pcFlat(d.look)}}
 if(crSnap(d)!==was){d.lastV=val;crHist(d,was,p);if(p!=='idea')d.idea=null}
 crSync()}
const crNimeksi=n=>{const d=meCr;if(!d||!n)return;d.artist=n;d.conf=false;const i=$('cr-artist');if(i)i.value=n};
function crDice(w){const d=meCr,r=n=>Math.floor(Math.random()*n);
 if(w==='name'){crNimeksi(crName(d.artist));d.nimet=niLista(5,d.artist,d.name);const e=$('cr-ehd');if(e){e.innerHTML=crEhd();e.scrollLeft=0}}
 else if(w==='kaikki'){d.auto=1;crDice('name');crDice('logo');d.logo.t='';const t=$('cr-ltext');if(t)t.value='';window.CR_3D?.auto(d);const b=meDom.ov&&meDom.ov.querySelector('.cr-auto');if(b)b.innerHTML=pxEmo(crAutoT(d))}
 else if(w==='logo'){d.logo.f=r(6);d.logo.p=r(6);d.logo.s=Math.random()<.85?1+r(7):0;d.logo.l=r(3);d.logo.a=Math.random()<.6?0:1+r(2);d.logo.g=Math.random()<.8?1:0}}
function crSync(){if(meCr&&!window.CR_3D)meCr.tab='logo';const d=meCr;if(!d||!meDom.ov)return;
 try{meDom.ov.querySelectorAll('[data-a="cr"][data-v]').forEach(b=>{const v=b.getAttribute('data-v'),i=v.indexOf(':'),p=v.slice(0,i),val=v.slice(i+1);let on=null;
   if(p==='tab')on=d.tab===val;else if(p==='ehd')on=!!d.nimet&&d.nimet[+val]===d.artist;else if(p==='pose')on=window.CR_3D?.posed===val;else if(/^x\./.test(p))on=String(d.look.x?.[p.slice(2)]??'')===val;else if(/^xt\./.test(p))on=!!d.look.x?.[p.slice(3)]?.includes(val);else if(p==='sea')on=String(d.sea)===val;else if(p==='idea')on=d.idea===val;else if(p==='style')on=d.sty===val;else if(p==='mix')on=!!window.CR_3D?.mix[val];
   else{const m=/^(look|logo)\.(\w+)$/.exec(p);if(m){let c=d[m[1]][m[2]];if(c==null)c='';on=String(c)===val}}
   if(on!==null){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')}});
  meDom.ov.querySelectorAll('.cr-p').forEach(e=>{e.hidden=e.getAttribute('data-p')!==d.tab});
  const a=pcClean(d.artist,PC_ARTMAX),n=Array.from(a).length,ok=n>=PC_ARTMIN,er=$('cr-err'),dn=$('cr-done'),cf=$('cr-conf');
  if(er)er.textContent=ok||!n&&!d.touched?'':LL('Nimessä pitää olla vähintään 2 merkkiä.','The name needs at least 2 characters.');
  if(dn)dn.disabled=!ok;if(cf)cf.hidden=!d.conf;
  for(const k of ['undo','redo']){const b=$('cr-'+k);if(b)b.disabled=!(k==='undo'?d.hist:d.redo)?.length}
 }catch(e){}
 crDirty=true}
function crDrawLogos(){const d=meCr;if(!d)return;const art=pcClean(d.artist,PC_ARTMAX)||LL('Artistinimi','Stage name'),o={logo:d.logo,artist:art};
 const cv0=id=>{const c=$(id),g=c&&c.getContext&&c.getContext('2d');if(g){g.clearRect(0,0,c.width,c.height)}return g?{g,w:c.width,h:c.height}:null};
 let k=cv0('cr-logo');if(k){k.g.fillStyle='#120d24';k.g.fillRect(0,0,k.w,k.h);pcLogoDraw(k.g,0,0,k.w,k.h,o)}
 k=cv0('cr-stk');if(k){const g=k.g;g.fillStyle='#f4f1e8';g.beginPath();if(g.roundRect)g.roundRect(2,2,k.w-4,k.h-4,12);else g.rect(2,2,k.w-4,k.h-4);g.fill();g.strokeStyle='#15101f';g.lineWidth=2;g.stroke();pcLogoDraw(g,6,4,k.w-12,k.h-8,Object.assign({mono:'#15101f',glow:false},o))}
 k=cv0('cr-pst');if(k){const g=k.g,gr=g.createLinearGradient(0,0,k.w,k.h);gr.addColorStop(0,'#1a1040');gr.addColorStop(1,'#3a1a5a');g.fillStyle=gr;g.fillRect(0,0,k.w,k.h);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.strokeRect(1,1,k.w-2,k.h-2);pcLogoDraw(g,k.w*.12,k.h*.1,k.w*.76,k.h*.8,o)}}
function crFrame(ts){crRaf=0;if(meView!=='create'||!meCr)return;
 try{if(crDirty){crDrawLogos();crDirty=false}}catch(e){}
 if(typeof requestAnimationFrame==='function')crRaf=requestAnimationFrame(crFrame)}
function crAfterShow(){crSync();if(window.CR_3D){window.CR_3D.sync=crSync;window.CR_3D.open()}if(!crRaf&&typeof requestAnimationFrame==='function')crRaf=requestAnimationFrame(crFrame);
 try{const i=$('cr-artist');if(i&&!i.value&&!(typeof MB!=='undefined'&&MB)&&i.focus)i.focus()}catch(e){}}
function crDone(){const d=meCr;if(!d)return;const a=pcClean(d.artist,PC_ARTMAX);
 if(Array.from(a).length<PC_ARTMIN){d.touched=1;crSync();try{$('cr-artist').focus()}catch(e){}return}
 if(d.mode==='edit'&&d.orig&&a!==d.orig&&!d.conf){d.conf=true;crSync();try{$('cr-conf').scrollIntoView({block:'nearest'})}catch(e){}return}
 meHilj=d.mode==='new';try{if(!pcSet({artist:a,name:d.name,look:d.look,logo:d.logo,sea:d.sea})){d.touched=1;crSync();return}}finally{meHilj=false}
 if(d.mode==='new'&&S.me){S.me.jinit=0;meJC=null;meAlkuun()} // vihko alkaa puhtaana
 meLS.set(KEY+'_pc',JSON.stringify(S.pc));meCr=null;
 if(d.mode==='edit'){meMsg=LL('Hahmo tallennettu.','Character saved.');meShow(d.ret&&ME_VIEWS[d.ret]&&d.ret!=='create'?d.ret:meRoot)}
 else if(d.mode!=='new'||!alKortti(d.heti)){meClose();const t=()=>meToast('<span class="me-te">🎤</span><div><b>'+esc(a)+'</b><i>'+(d.heti?LL('Tämä on sinun hahmosi. Ulkonäön ja nimen voi vaihtaa valikosta.','This is your character. You can change the look and name in the menu.'):d.mode==='new'?LL('Uusi ura alkaa. Läppäri, kuulokkeet ja unelma.','A new career begins. A laptop, headphones and a dream.'):LL('Hahmo luotu.','Character created.'))+'</i></div>');
  if(d.mode!=='new'||!mbEhdota('kyla',a,t))t()}}
function crLeave(skip){const d=meCr;meCr=null;if(skip&&S&&S.pc){S.pc.skip=1;try{save()}catch(e){}meClose();return}
 meShow(d&&d.ret&&ME_VIEWS[d.ret]&&d.ret!=='create'?d.ret:meRoot)}
function meShow(v){
 if(!ME_VIEWS[v])return;if(v==='create'&&!meCr){crOpen(pcHas()?'edit':meStarted()?'old':'new');return}const was=meView;meView=v;if(v==='title'||v==='pause')meRoot=v;
 if(v!=='saves'){meDelArm=0;meDelT=0}
 if(v!=='journal')meJNewSet=null;else if(was!=='journal'){const st=meSt();if(st){st.jOpen=meN(st.jOpen)+1;meCheck('s')}}
 try{for(const k in KEYS)KEYS[k]=0}catch(e){}
 if(!meDom.ov)return;
 // K15: näkymän vaihtuessa muistetaan lähtönäkymän vierityskohta (Takaisin palauttaa sen) ja uusi näkymä alkaa ylhäältä
 try{if(was&&was!==v){
  meScr[was]=meDom.ov.scrollTop||0;
  const a=document.activeElement;
  if(a&&meDom.ov.contains(a)&&a.getAttribute('data-a'))meLastAction.set(was,[a.getAttribute('data-a'),a.getAttribute('data-v')]);
  else meLastAction.delete(was)
 }}catch(e){}
 const restore=meRestore;meRestore=false;
 let h='';try{h=ME_VIEWS[v]()}catch(e){console.error('meta-näkymä '+v,e);h='<p>'+LL('Jokin meni vinoon.','Something went wonky.')+'</p>'+meBackBtn()}
 // K108: takaisin myös näkymän yläpäässä; nappi pysyy näkyvissä, kun näkymää rullataan
 const yl=h.includes('data-a="back"')&&v!=='confirmNew'?'back':''; // hahmonluonnissa Takaisin on aina näkyvissä alareunassa
 meDom.ov.innerHTML=pxEmo('<div class="me-box me-v-'+v+'">'+(yl?'<button class="me-yl" data-a="'+yl+'" title="'+LL('Takaisin','Back')+'" aria-label="'+LL('Takaisin','Back')+'">←</button>':'')+h+(meMsg?'<div class="me-msg">'+esc(meMsg)+'</div>':'')+'</div>'+alMus());meMsg='';
 meDom.ov.style.display='block';
 try{if(v!=='create'&&v!=='saves'&&!(typeof MB!=='undefined'&&MB))meDom.ov.querySelectorAll('.me-box button:not(.me-yl):not([hidden] *)').forEach((b,i)=>{if(i<(v==='journal'?4:v==='soitto'?2:9))b.setAttribute('data-n',i+1)})}catch(e){} // numeronäppäinvihjeet (pöytä)
 try{const wasOpen=document.body.classList.contains('me-open');document.body.classList.add('me-open');if(!wasOpen)meToastHold();if(was!==v){meDom.ov.scrollTop=restore&&meScr[v]?meScr[v]:0;
   const last=restore&&meLastAction.get(v);
   const target=last&&Array.from(meDom.ov.querySelectorAll('button[data-a]:enabled')).find(b=>b.getAttribute('data-a')===last[0]&&b.getAttribute('data-v')===last[1]&&b.getClientRects().length);
   const b=target||meDom.ov.querySelector('button:not(:disabled):not(.me-yl)');if(b&&b.focus)b.focus({preventScroll:true})}}catch(e){}
 if(v==='stats')meDrawGraph();if(v==='wrapped')meWrapDraw();if(v==='create')crAfterShow();meBgSync();meSync();if(v==='title')uuAvaa()}
function meClose(){
 meLastAction.clear();meView=null;meBack=null;meJNewSet=null;meRestore=false;meDelArm=0;meDelT=0;for(const k in meScr)delete meScr[k];if(meDom.ov)meDom.ov.style.display='none';
 try{document.body.classList.remove('me-open')}catch(e){}
 meToastFlush();
 if(dlg===ME_HOLD){dlg=null;renderDlg()}
 try{for(const k in KEYS)KEYS[k]=0}catch(e){}
 meBgSync();meSync();
 try{if(typeof mbFit==='function'){mbFit();if(typeof requestAnimationFrame==='function')requestAnimationFrame(mbFit)}}catch(e){}} // K15: työpöydän leveä tila mitataan uudelleen kun vierityspalkki palaa
const mePauseOk=()=>!(SCREENS[screen]&&SCREENS[screen].runInDlg);
// mePause: canvas-näkymässä peli pysäytetään tyhjällä dialogilla (upd ei pyöri kun dlg on asetettu); DJ-setissä taukoa ei tarjota
function mePause(){
 if(meView||!mePauseOk())return false;
 if(!dlg&&!PANELS[screen])openDlg(ME_HOLD);
 uiSnd('open',.5);meShow('pause');return true}
// Vihko pelistä (J / 📓-nappi): pysäyttää pelin kuten taukovalikko ja palaa Takaisin-napilla peliin
function meJournalOpen(){
 if(!S||meView||!mePauseOk())return false;
 if(!dlg&&!PANELS[screen])openDlg(ME_HOLD);else if(dlg&&dlg!==ME_HOLD)return false;
 meBack='close';uiSnd('open',.5);meShow('journal');return true}
// K14: käyttöliittymän äänet toiminnoittain (uiSnd rajoittaa tiheyttä; 'click' pysyy hiljaisena)
const ME_SND_BACK=['back','crBack','crSkip'],ME_SND_TOG=['set','mute','lang','jpin'],ME_SND_OK=['newYes','crDone','slotSave','save','export','import','start','bakLoad','slotLoad','wrapSave'];
function meActSnd(a){try{
 if(a==='continue'){uiSnd(meRoot==='pause'?'close':'confirm',.55,150);return}
 if(ME_SND_BACK.includes(a))uiSnd('back',.5);else if(ME_SND_TOG.includes(a))uiSnd('toggle',.5);else if(ME_SND_OK.includes(a))uiSnd('confirm',.5);
 else if(a==='cr'||a==='achcat'||a==='jtab'||a==='tutSkip'||a==='tutDone'||a==='wrap')uiSnd('select',.4);else if(a==='pauseBtn'||a==='journal')uiSnd('open',.5);else uiSnd('select',.5)}catch(e){}}
function meAct(a,v){
 meActSnd(a);
 switch(a){
  case'continue':meWake();if(crOffer())break;meClose();break;
  case'heti':meWake();if(!crHeti())meShow(meRoot);break;
  case'full':meWake();{const w=meFull();if(w)w.mbFull()}break;
  case'create':meWake();crOpen(pcHas()?'edit':meStarted()?'old':'new');break;
  case'cr':{const i=String(v).indexOf(':');crSet(String(v).slice(0,i),String(v).slice(i+1));
   try{if(meView==='create'){const q=meDom.ov.querySelector('[data-a="cr"][data-v="'+String(v).replace(/"/g,'')+'"]');if(q&&q.focus&&!/^dice/.test(String(v)))q.focus()}}catch(e){}break}
  case'crDone':crDone();break;
  case'crBack':crLeave(false);break;
  case'crSkip':crLeave(true);break;
  case'start':try{const lt=/** @type {any} */(window).LATAUS;if(MB&&lt&&!(window.matchMedia&&matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches))lt.lukko('vapaa')}catch(e){} // Android: koko näyttö heti ensimmäisestä napautuksesta (K91), asento saa olla kumpi vain (K109)
   meMusGate=false;meWake();meMusSync(true);meShow('title');igTick(Date.now());break;
  case'new':if(meHasSave()||(S&&S.week>1))meShow('confirmNew');else meAct('newYes');break;
  case'newYes':meWake();if(meDoNew()){crOpen('new')}else{meMsg=LL('Ei onnistu kesken bileiden.','Not possible in the middle of a party.');meShow(meRoot)}break;
  case'lang':setLang(EN?'fi':'en');break;
  case'back':{const b=meBack;meBack=null;meRestore=true;
   if(typeof b==='function'){meClose();b()}else if(b&&typeof b==='object'){meBack=b.then;meShow(b.show)}else if(b==='close')meClose();else if(b&&ME_VIEWS[b]&&b!=='create')meShow(b);else meShow(meRoot);break}
  case'goalGo':if(typeof woGoalGo==='function')woGoalGo();break;
  case'opas':opOpen(meDom.op);break;
  case'journal':meWake();if(meView){meBack=null;meShow('journal')}else meJournalOpen();break;
  case'jtab':meJTab=String(v||'open');meShow('journal');try{const b=meDom.ov.querySelector('[data-a="jtab"][data-v="'+meJTab+'"]');if(b&&b.focus)b.focus()}catch(e){}break;
  case'jpin':{const ok=meJPin(String(v||''));if(!ok)uiSnd('error',.5);meGoalTxt=null;meShow('journal');meSync();
   try{const b=meDom.ov.querySelector('[data-a="jpin"][data-v="'+String(v).replace(/"/g,'')+'"]');if(b&&b.focus)b.focus()}catch(e){}break}
  case'wrap':{const h=(S&&S.cr&&S.cr.hist)||[],r=h[+v];if(r){meBack=meView?{show:meView,then:meBack}:null;meWrapR=r;const st=meSt();if(st){st.cards=meN(st.cards)+1;meCheck('s')}meShow('wrapped')}break}
  case'wrapSave':{const ok=meWrapSave();meToast('<span class="me-te">'+(ok?'💾':'⚠️')+'</span><div><b>'+(ok?LL('Kuva tallennettu','Image saved'):LL('Tallennus ei onnistunut','Saving failed'))+'</b></div>',null,{now:true});break}
  case'achcat':meAchF=String(v||'all');meShow('ach');try{const b=meDom.ov.querySelector('[data-v="'+meAchF+'"]');if(b&&b.focus)b.focus()}catch(e){}break;
  case'title':case'pause':case'settings':case'ach':case'stats':case'diary':case'saves':case'credits':case'authors':meWake();if((a==='diary'&&(meView==='journal'||meView==='wrapped'||meView==='stats'))||(a==='authors'&&meView==='credits'))meBack={show:meView,then:meBack};meShow(a);break;
  case'save':try{save()}catch(e){}meMsg=LL('Tallennettu.','Saved.');meShow(meView||'pause');break;
  case'set':{const i=String(v).indexOf(':');meSet(String(v).slice(0,i),String(v).slice(i+1));meWake();meShow('settings');
   try{const b=meDom.ov.querySelector('[data-v^="'+String(v).slice(0,i)+':"]');if(b&&b.focus)b.focus()}catch(e){}break}
  case'mute':meWake();meSet('mute',!SETTINGS.mute);if(meView==='settings')meShow('settings');break;
  case'slotSave':meMsg=meSlotSave(+v)?LL('Tallennettu paikkaan '+v+'.','Saved to slot '+v+'.'):LL('Tallennus ei onnistunut (selaimen muisti täynnä?).','Saving failed (browser storage full?).');meShow('saves');break;
  case'slotLoad':if(meSlotLoad(+v)){meClose();meToast('<span class="me-te">📂</span><div><b>'+LL('Paikka '+(+v)+' ladattu','Slot '+(+v)+' loaded')+'</b><i>'+LL('Viikko ','Week ')+S.week+'</i></div>');crOffer()}else{meMsg=LL('Lataus ei onnistunut.','Loading failed.');meShow('saves')}break;
  case'slotDel':{const n=+v;if(!meSlotInfo(n))break;
   if(meDelArm===n&&Date.now()-meDelT<5000){meDelArm=0;meDelT=0;meSlotDel(n);meMsg=LL('Paikka '+n+' tyhjennetty.','Slot '+n+' cleared.')}
   else{meDelArm=n;meDelT=Date.now();meMsg=LL('Paina ✕ uudelleen 5 s sisällä tyhjentääksesi paikan '+n+'.','Press ✕ again within 5 s to clear slot '+n+'.')}
   meShow('saves');break};
  case'bakLoad':if(meSlotLoad(ME_BAK)){meClose();meToast('<span class="me-te">📂</span><div><b>'+LL('Varmuuskopio palautettu','Backup restored')+'</b><i>'+LL('Viikko ','Week ')+S.week+'</i></div>');crOffer()}else{meMsg=LL('Palautus ei onnistunut.','Restoring failed.');meShow('saves')}break;
  case'export':{const t=meExport();let ok=false;
   try{const p=navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(t);ok=!!p}catch(e){}
   meMsg=ok?LL('Tallennus on tekstinä alla ja kopioitu leikepöydälle.','Your save is below as text and copied to the clipboard.'):LL('Tallennus on tekstinä alla – kopioi se talteen.','Your save is below as text – copy it somewhere safe.');meShow('saves');
   try{const io=$('me-io');if(io){io.value=t;if(io.select)io.select()}}catch(e){}break}
  case'import':{let t='';try{t=String($('me-io').value||'')}catch(e){}
   if(meImport(t)){meClose();meToast('<span class="me-te">📥</span><div><b>'+LL('Tallennus tuotu','Save imported')+'</b><i>'+LL('Viikko '+S.week+' · edellisestä jäi varmuuskopio','Week '+S.week+' · your previous game was backed up')+'</i></div>');crOffer()}
   else{meMsg=LL('Teksti ei näytä Saundimetsän tallennukselta. Mitään ei muutettu.','That text does not look like a Saundimetsä save. Nothing was changed.');meShow('saves');try{$('me-io').value=t}catch(e){}}break}
  case'exportLink':{const t=meLinkMake();let ok=false;
   try{const p=navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(t);ok=!!p}catch(e){}
   meMsg=(ok?LL('Linkki on alla ja kopioitu leikepöydälle.','The link is below and copied to the clipboard.'):LL('Linkki on alla – kopioi se talteen.','The link is below – copy it somewhere safe.'))+' '+LL('Linkin avaaja saa tämän uran omaan peliinsä.','Whoever opens the link gets this career in their own game.');meShow('saves');
   try{const io=$('me-io');if(io){io.value=t;if(io.select)io.select()}}catch(e){}break}
  case'linkLoad':{const t=meLink;meLink=null;
   if(t&&meImport(t)){meClose();meToast('<span class="me-te">🔗</span><div><b>'+LL('Tallennus ladattu linkistä','Save loaded from the link')+'</b><i>'+LL('Viikko '+S.week+' · edellisestä jäi varmuuskopio','Week '+S.week+' · your previous game was backed up')+'</i></div>');crOffer()}
   else{meMsg=LL('Lataus ei onnistunut. Mitään ei muutettu.','Loading failed. Nothing was changed.');meShow(meRoot)}break}
  case'linkNo':meLink=null;meShow(meRoot);break;
  case'tutSkip':meTutSkip();break;
  case'tutPal':meTutPal();break;
  case'hintOk':meHint=null;meHintSync();break;
  case'hintReset':if(S&&S.me){S.me.hs={};meHint=null;try{save()}catch(e){}}meMsg=LL('Vihjeet näytetään taas, kun tulet näkymiin.','Tips will show again when you enter each view.');meShow('settings');break;
  case'tutDone':meTutDone();try{save()}catch(e){}break;
  case'pauseBtn':meWake();mePause();break;
  case'palaute':meWake();meShow('palaute');break;
  case'devlog':meDevlog();break;
  default:if(igAct(a)||soAct(a,v)||uuAct(a)||alAct(a))break;try{if(typeof pfAct==='function')pfAct(a,v)}catch(e){console.error('pfAct',e)}}}
function meDrawGraph(){try{
 const c=$('me-graph'),g=c&&c.getContext&&c.getContext('2d');if(!g||!S||!S.me)return;
 const h=S.me.hist,w=560,hh=150,L=44,B=20,T=10,max=Math.max(10,...h),n=h.length,cs=getComputedStyle(document.body),
  X=i=>L+(n>1?i/(n-1):0)*(w-L-8),Y=v=>T+(1-v/max)*(hh-T-B);
 g.clearRect(0,0,w,hh);g.font='11px system-ui,sans-serif';g.textBaseline='middle';
 for(let k=0;k<=2;k++){const v=max*k/2,y=Y(v);g.strokeStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(L,y);g.lineTo(w-8,y);g.stroke();g.fillStyle='#9a8fc4';g.textAlign='right';g.fillText(meFi(v),L-6,y)}
 g.textAlign='left';g.fillText(LL('vk ','wk ')+(meN(S.me.h0)+1),L,hh-8);g.textAlign='right';g.fillText(LL('vk ','wk ')+(meN(S.me.h0)+n),w-8,hh-8);
 if(n<2){g.textAlign='center';g.fillText(LL('Käyrä alkaa piirtyä, kun viikkoja kertyy.','The curve starts to draw once some weeks have passed.'),w/2,hh/2);return}
 g.beginPath();h.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));
 g.strokeStyle=(cs&&cs.getPropertyValue&&String(cs.getPropertyValue('--g')).trim())||'#7dff6a';g.lineWidth=2;g.lineJoin='round';g.stroke();
 g.lineTo(X(n-1),Y(0));g.lineTo(X(0),Y(0));g.closePath();g.fillStyle='rgba(125,255,106,.12)';g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(X(n-1),Y(h[n-1]),3,0,7);g.fill()}catch(e){}}

// ---------- Kosketusohjain ----------
const mePad={seen:false,id:null,k:{}};
function mePadSet(x,y){const k={a:x<-.35,d:x>.35,w:y<-.35,s:y>.35};
 for(const n in k){if(k[n])KEYS[n]=1;else if(mePad.k[n])KEYS[n]=0;mePad.k[n]=k[n]}}
function mePadMove(e){try{const r=meDom.stick.getBoundingClientRect(),R0=r.width/2||1;let x=(e.clientX-r.left-R0)/R0,y=(e.clientY-r.top-R0)/R0;const l=Math.hypot(x,y);
 if(l>1){x/=l;y/=l}if(!isFinite(x)||!isFinite(y))return;
 meDom.knob.style.transform='translate('+(x*R0*.55).toFixed(1)+'px,'+(y*R0*.55).toFixed(1)+'px)';mePadSet(x,y)}catch(x){}}
function mePadEnd(){mePad.id=null;mePadSet(0,0);try{meDom.knob.style.transform=''}catch(e){}}
const mePadOn=()=>SETTINGS.touch==='on'||(SETTINGS.touch!=='off'&&mePad.seen);

// ---------- Taustaäänimaisema kartalla (oma gain-solmu suoraan ulostuloon, kunnioittaa SETTINGS.vol) ----------
let meAmb=null,meAmbLast=-1;
function meAmbStart(){
 if(meAmb||!SETTINGS.ambience)return;
 try{if(typeof ac==='undefined'||!ac||!ac.createGain)return;
  const g=ac.createGain();g.gain.value=0;g.connect(ac.destination);
  // tuuli: silmukoitu ruskea kohina (saumaton ristiinhäivytys), hitaasti huojuva alipäästö
  const sr=ac.sampleRate,len=Math.floor(sr*4),n=Math.floor(sr*.25),raw=new Array(len+n);let l=0;
  for(let i=0;i<len+n;i++){l=(l+.02*(Math.random()*2-1))/1.02;raw[i]=l*3.2}
  const buf=ac.createBuffer(1,Math.max(1,len),sr),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=i<n?raw[i]*(i/n)+raw[len+i]*(1-i/n):raw[i];
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),wg=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),lfo2=ac.createOscillator(),lg2=ac.createGain();
  src.buffer=buf;src.loop=true;f.type='lowpass';f.frequency.value=420;f.Q.value=.4;wg.gain.value=.5;
  lfo.frequency.value=.07;lg.gain.value=230;lfo.connect(lg).connect(f.frequency);lfo2.frequency.value=.113;lg2.gain.value=.22;lfo2.connect(lg2).connect(wg.gain);
  src.connect(f).connect(wg).connect(g);src.start();lfo.start();lfo2.start();
  // kaukainen jumputus: matala siniaalto, jonka voimakkuutta saha-LFO iskuttaa noin 147 BPM:n tahtiin
  const o=ac.createOscillator(),tg=ac.createGain(),tf=ac.createBiquadFilter(),tl=ac.createOscillator(),tlg=ac.createGain();
  o.type='triangle';o.frequency.value=55;tg.gain.value=.07;tl.type='sawtooth';tl.frequency.value=2.45;tlg.gain.value=-.07;tl.connect(tlg).connect(tg.gain);const jg=ac.createGain();
  tf.type='lowpass';tf.frequency.value=130;o.connect(tg).connect(tf).connect(jg).connect(g);o.start();tl.start();
  // K113 sade: vaalea kohina kahdessa kaistassa (humina ja ropina), voimakkuus meAmbSaa:sta. Myrskytuuli = sama tuuli voimakkaampana.
  const wn=ac.createBuffer(1,Math.max(1,len),sr),wd=wn.getChannelData(0);for(let i=0;i<len;i++)wd[i]=(Math.random()*2-1)*(Math.random()<.0009?1:.32);
  const rs=ac.createBufferSource(),r1=ac.createBiquadFilter(),r2=ac.createBiquadFilter(),r2g=ac.createGain(),rg=ac.createGain();rs.buffer=wn;rs.loop=true;
  r1.type='bandpass';r1.frequency.value=950;r1.Q.value=.35;r2.type='highpass';r2.frequency.value=3800;r2g.gain.value=.35;rg.gain.value=0;rs.connect(r1).connect(rg);rs.connect(r2).connect(r2g).connect(rg);rg.connect(g);rs.start();
  meAmb={g,wg,rg,jg,next:0,saa:''}}catch(e){meAmb=null}}
// Sään äänet seuraavat viikon säätä: sade ropisee, myrskyssä tuuli ulvoo, lumisateessa ja sumussa on hiljaisempaa.
function meAmbSaa(){const w=woWeather(),st=woStormW(),k=w+(st?'!':'');if(!meAmb||!meAmb.rg||meAmb.saa===k)return;meAmb.saa=k;const t=ac.currentTime;
 meAmb.rg.gain.setTargetAtTime(w==='rain'?st?1.15:.8:0,t,1.4);meAmb.wg.gain.setTargetAtTime(st?1:w==='snow'||w==='fog'?.32:.5,t,1.4)}
function meBird(){try{
 const t0=ac.currentTime+.05,f0=R(2300,4300),k=2+Math.floor(R(0,4)),g=ac.createGain(),up=Math.random()<.5;g.gain.value=0;
 let dst=meAmb.g;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=R(-.8,.8);p.connect(meAmb.g);dst=p}
 g.connect(dst);const o=ac.createOscillator();o.type='sine';o.connect(g);
 for(let i=0;i<k;i++){const t=t0+i*R(.11,.16),f=f0*R(.92,1.08);
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(up?1.3:.78),t+.07);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(R(.02,.045),t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.085)}
 o.start(t0);o.stop(t0+k*.17+.2)}catch(e){}}
function meAmbSync(){
 if(!meAmb)return;try{
  let hid=false;try{hid=document.hidden===true}catch(e){}
  const music=typeof timer!=='undefined'&&!!timer,
   tgt=SETTINGS.ambience&&!hid&&!music&&screen==='world'&&!P&&meView!=='title'?(soSoi()?.3:.55)*meN(SETTINGS.vol,1):0; // K119: biisin alla metsä on hiljempaa eikä jumputa omaan tahtiinsa
  if(tgt!==meAmbLast){meAmbLast=tgt;meAmb.jg.gain.setTargetAtTime(soSoi()?0:1,ac.currentTime,.8);meAmb.g.gain.setTargetAtTime(tgt,ac.currentTime,tgt?1.2:.25)}
  if(tgt>0)meAmbSaa();
  // sateessa linnut laulavat harvoin, myrskyssä eivät lainkaan
  if(tgt>0&&ac.state==='running'&&time>meAmb.next){if(meAmb.next&&!woStormW()&&(woWeather()!=='rain'||Math.random()<.3))meBird();meAmb.next=time+R(2.5,8)}}catch(e){}}

// ---------- Aloitusnäkymän musiikki: Suopunki, pelin tekijän oma bändi (audio/indiamix.mp3) ----------
// Soi silmukkana päävalikossa, häivyttyy pois kun valikko suljetaan. Kunnioittaa äänenvoimakkuutta ja mykistystä.
// Selain sallii äänen vasta ensimmäisen kosketuksen/näppäimen jälkeen, joten soitto yritetään myös silloin.
// iPhone ei anna muuttaa voimakkuutta (volume on aina 1): häivytys lasketaan omaan muuttujaan, ja soitto pysäytetään silloin heti.
const ME_MUS_SRC='audio/indiamix.mp3';let meMus=null,meMusTry=0,meMusGate=true,meMusV=0;
function meMusSync(fromGesture){try{
 if(typeof Audio==='undefined')return;
 let hid=false;try{hid=document.hidden===true}catch(e){}
 // soi myös hahmonluonnin ajan, kun se on avattu päävalikosta (ei kesken pelin tehdyssä muokkauksessa)
 const want=(meView==='title'||(['create','uutta','versio'].includes(String(meView))&&meRoot==='title'))&&!hid&&meMusOk();
 if(want&&!meMus){meMus=new Audio(ME_MUS_SRC);meMus.loop=true;meMus.preload='auto';meMus.volume=0}
 if(!meMus)return;
 if(hid){if(!meMus.paused)meMus.pause();return}
 const tv=want?Math.min(1,.8*meN(SETTINGS.vol,1)):0,v=meMusV,nv=tv>v?Math.min(tv,v+.06):Math.max(tv,v-.1);
 meMusV=nv;meMus.volume=nv;const jumissa=Math.abs(meMus.volume-nv)>.02;
 if(want&&meMus.paused){const n=Date.now();if(fromGesture||n-meMusTry>1500){meMusTry=n;const p=meMus.play();if(p&&p.then)p.then(()=>{if(meMusGate){meMusGate=false;if(meView==='title')meShow('title')}},()=>{})}}
 if(!want&&(nv<=.001||jumissa)&&!meMus.paused)meMus.pause()}catch(e){}}
try{['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,()=>meMusSync(true),{passive:true,capture:true}));document.addEventListener('visibilitychange',()=>meMusSync())}catch(e){}

// ---------- Päävalikon tahti (kuva: proto3d/title.js) ----------
// Logo sykkii --beat-muuttujalla: kun valikkomusiikki soi, tahti lasketaan äänen currentTime-arvosta (ME_BPM), muuten logo hengittää rauhallisesti.
// Jos biisin tempo ei täsmää, säädä ME_BPM.
const ME_BPM=155,meBg={raf:0,t:0,last:0,beat:0};
function meBgFrame(ts){
 meBg.raf=0;
 try{
  if(meView!=='title')return;
  const rfx=!!SETTINGS.reduceFx,now=ts||Date.now();
  if(now-meBg.last>=(rfx?400:32)){
   meBg.t+=Math.min(.1,Math.max(0,(now-(meBg.last||now))/1000));meBg.last=now;
   let b;
   if(meMus&&!meMus.paused&&meMus.currentTime>0&&!rfx){const ph=(meMus.currentTime*ME_BPM/60)%1;b=Math.pow(1-ph,3)}else b=.18+.12*Math.sin(meBg.t*1.7);
   meBg.beat=b;try{meDom.ov.style.setProperty('--beat',b.toFixed(3))}catch(e){}}
  if(typeof requestAnimationFrame==='function')meBg.raf=requestAnimationFrame(meBgFrame)
 }catch(e){}}
function meBgSync(){try{
 const on=meView==='title';
 if(meDom.bg&&meDom.bg.style)meDom.bg.style.display=on?'block':'none';
 if(meDom.ov&&meDom.ov.classList)meDom.ov.classList.toggle('me-ttl',on);
 if(on&&!meBg.raf&&typeof requestAnimationFrame==='function'){meBg.last=0;meBg.raf=requestAnimationFrame(meBgFrame)}
 if(!on&&meBg.raf){try{cancelAnimationFrame(meBg.raf)}catch(e){}meBg.raf=0}}catch(e){}}

// ---------- Synkronointi: nappien, ohjaimen, tavoiterivin ja äänimaiseman tila ----------
let meGoL='',meGoalTxt=null,meTick=0,meJNc=-1;
function meSync(){
 try{
  const canvas=!PANELS[screen],pad=mePadOn()&&canvas&&!dlg&&!meView&&mePauseOk();
  if(meDom.pad){const d=pad?'block':'none';if(meDom.pad.style.display!==d){meDom.pad.style.display=d;if(!pad&&mePad.id!=null)mePadEnd()}}
  if(meDom.pbtn){const d=mePauseOk()?'':'none';if(meDom.pbtn.style.display!==d)meDom.pbtn.style.display=d}
  if(meDom.goal){const t=meTutNyt()?'':meGoal();if(t!==meGoalTxt){if(meGoalTxt===''&&t)meDom.goal.classList?.add('esiin');meGoalTxt=t;meDom.goalT.textContent=t;meDom.goal.style.display=t?'flex':'none'}}
  // paikkaan vievä tavoite on yksi nappi (K126): paikka ja lyhyt syy. Koko teksti on opasnuolen listassa (▾ tai puhelimen nuolinappi)
  if(meDom.go){const kyla=String(screen)==='world'&&!dlg;let pl=null,y='';try{pl=kyla&&!meTutNyt()?opTarget():null;if(pl)y=opSel()?LL('Oma valintasi','Your own pick'):opGoal()?.why||''}catch(e){}const d=pl?'':'none',o=kyla?'':'none';
   if(meDom.op.style.display!==o)meDom.op.style.display=o;const ot=pl?'▾':LL('Nuoli ▾','Arrow ▾');if(meDom.op.textContent!==ot)meDom.op.textContent=ot;if(meDom.go.style.display!==d)meDom.go.style.display=d;meDom.goal.classList?.toggle('pieni',!!(pl&&y));
   const l=pl?pl.s+'|'+y:'';if(pl&&meGoL!==l){meGoL=l;meDom.go.innerHTML='<b>➜ '+esc(pl.s)+'</b>'+(y?'<small>'+esc(y)+'</small>':'');meDom.go.setAttribute('aria-label',LL('Kävele: ','Walk: ')+pl.s+(y?'. '+y:''))}}
  if(!meView&&dlg===ME_HOLD){dlg=null;renderDlg()}
  const nc=meView==='journal'?0:meJNewCount();
  if(nc!==meJNc){meJNc=nc;
   if(meDom.jb){meDom.jb.classList.toggle('has',nc>0);if(nc>0)meDom.jb.setAttribute('data-c',nc>9?'9+':nc);else meDom.jb.removeAttribute('data-c')}
   if(meDom.jnew){meDom.jnew.style.display=nc>0?'':'none';meDom.jnew.textContent='📓 '+LL('uutta vihossa','new in notebook');meDom.jnew.setAttribute('aria-label',LL(nc+' uutta merkintää Skenevihossa',nc+' new entries in the Scene Notebook'))}}
 }catch(e){}
 meHintSync();meAmbSync();meMusSync();soSync()}
on('frame',dt=>{meTick+=dt;if(meTick>.15){meTick=0;meSync()}
 try{if(!meView&&dt>0&&dt<1&&S&&S.me&&S.me.st)S.me.st.playS=meN(S.me.st.playS)+dt}catch(e){}});
on('screen',s=>{
 meTutSync();meSync();
 if(SETTINGS.reduceFx)return;
 try{const e=PANELS[s]?$('panel'):$('stage');e.classList.remove('me-fade');void e.offsetWidth;e.classList.add('me-fade')}catch(e){}});

// ---------- HUD: muutosvälähdys ja tulojen seuranta ----------
function meNum(v){const m=String(v).replace(/<[^>]*>/g,'').replace(/[\s  ]/g,'').replace('−','-').match(/-?\d+/);return m?+m[0]:null}
on('hud',()=>{
 if(!S)return;
 const st=meSt(),mo=meN(S.money);if(st&&mo>meSnap.money)st.earn+=mo-meSnap.money;meSnap.money=mo;
 // K13: äänipalaute merkittävistä nousuista (korkeintaan yksi ääni per HUD-päivitys, ja vähintään 0,6 s välein)
 try{const now=Date.now(),cur={m:mo,f:meN(S.fans),r:meN(S.rep)};
  if(meSfxP&&meSfxP.s===S&&now-meSfxP.t>600){
   if(cur.m-meSfxP.m>=Math.max(20,Math.abs(meSfxP.m)*.04)){sfx('coin',.8);meSfxP.t=now}
   else if(cur.f-meSfxP.f>=Math.max(5,meSfxP.f*.03)||cur.r-meSfxP.r>=1){sfx('fame',.7);meSfxP.t=now}}
  if(!meSfxP||meSfxP.s!==S)meSfxP={s:S,t:now};meSfxP.m=cur.m;meSfxP.f=cur.f;meSfxP.r=cur.r}catch(e){}
 try{
  const now=Date.now(),vals=[];HUD_STATS.forEach(f=>{let a=null;try{a=f()}catch(e){}if(a)vals.push(a)});
  const els=$('hud').querySelectorAll('.stat');
  vals.forEach((a,i)=>{const k=String(a[0]),n=meNum(a[1]),p=mePrev[k];
   if(p!=null&&n!=null&&n!==p)meFl[k]={d:n-p,u:now+900};
   if(n!=null)mePrev[k]=n;
   const f=meFl[k],e=els[i];
   if(f&&f.u>now&&e&&e.classList){e.classList.add(f.d>0!==HUD_INV.includes(k)?'me-up':'me-dn');e.setAttribute('data-d',(f.d>0?'+':'−')+meFi(Math.abs(f.d)))}});
 }catch(e){}
 meTutSync();meSync()});

// ---------- DOM:n rakennus ja kuuntelijat ----------
(function(){
 let app=null,stage=null;try{app=$('app');stage=$('stage')}catch(e){}
 const body=document.body;
 meDom.bg=meEl('div','me-bg',null,body);try{meDom.bg.setAttribute('aria-hidden','true')}catch(e){}
 meDom.ov=meEl('div','me-ov',null,body);meDom.ov.setAttribute('role','dialog');meDom.ov.setAttribute('aria-label',LL('Valikko','Menu'));meDom.ov.setAttribute('aria-modal','true');
 meDom.toasts=meEl('div','me-toasts',null,body);meDom.toasts.setAttribute('aria-live','polite');
 const btns=meEl('div','me-btns',null,app);
 meDom.jb=meEl('button',null,'me-ib me-jb',btns);meDom.jb.setAttribute('data-a','journal');meDom.jb.setAttribute('aria-label',LL('Skenevihko (J)','Scene Notebook (J)'));meDom.jb.title=LL('Skenevihko (J)','Scene Notebook (J)');meDom.jb.textContent='📓';
 meDom.mute=meEl('button',null,'me-ib',btns);meDom.mute.setAttribute('data-a','mute');meDom.mute.setAttribute('aria-label',LL('Äänet päälle tai pois','Sound on or off'));meDom.mute.title=LL('Äänet päälle / pois','Sound on / off');
 meDom.pbtn=meEl('button',null,'me-ib',btns);meDom.pbtn.setAttribute('data-a','pauseBtn');meDom.pbtn.setAttribute('aria-label',LL('Tauko','Pause'));meDom.pbtn.title=LL('Tauko (Esc)','Pause (Esc)');meDom.pbtn.textContent='⏸';
 meDom.goal=meEl('div','me-goal',null,app,stage);meDom.goal.innerHTML='<span>🎯</span><b></b><button type="button" class="me-go" data-a="goalGo" style="display:none"></button><button type="button" class="me-op" data-a="opas" style="display:none"></button><button type="button" class="me-jnew" data-a="journal" style="display:none"></button>';
 meDom.goalT=meDom.goal.querySelector('b');meDom.go=meDom.goal.querySelector('.me-go');meDom.op=meDom.goal.querySelector('.me-op');meDom.op.title=LL('Valitse, mihin opasnuoli osoittaa (N)','Choose where the guide arrow points (N)');meDom.op.setAttribute('aria-label',meDom.op.title);meDom.op.setAttribute('aria-haspopup','menu');meDom.jnew=meDom.goal.querySelector('.me-jnew');
 meDom.tut=meEl('div','me-tut',null,app,stage);meDom.tut.style.display='none';
 meDom.hint=meEl('div','me-hint',null,body);meDom.hint.style.display='none';meDom.hint.setAttribute('role','status');
 meDom.pad=meEl('div','me-pad',null,stage);meDom.pad.style.display='none';
 meDom.stick=meEl('div',null,'me-stick',meDom.pad);meDom.knob=meEl('i',null,null,meDom.stick);
 meDom.act=meEl('button',null,'me-act',meDom.pad);meDom.act.textContent='E';meDom.act.setAttribute('aria-label',LL('Toiminto','Action'));
 const click=e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-a]');if(b&&!b.disabled){
  try{if(!meView&&b.blur)b.blur()}catch(x){} // pelin päällä olevat napit eivät jää fokukseen (välilyönti = toiminto)
  meAct(b.getAttribute('data-a'),b.getAttribute('data-v'))}};
 meDom.ov.addEventListener('click',click);btns.addEventListener('click',click);meDom.tut.addEventListener('click',click);meDom.hint.addEventListener('click',click);meDom.goal.addEventListener('click',click);
 meDom.ov.addEventListener('input',e=>{const t=e.target,di=t&&t.getAttribute&&t.getAttribute('data-i');
  if(di&&di.slice(0,3)==='cr-'&&meCr){const v=String(t.value||'');if(di==='cr-artist'){meCr.artist=pcClean(v,PC_ARTMAX);meCr.touched=1;meCr.conf=false}else if(di==='cr-name')meCr.name=pcClean(v,PC_NAMEMAX);else if(di==='cr-col'){crSet(t.getAttribute('data-k'),v);return}else if(di==='cr-ltext')meCr.logo.t=pcClean(v,PC_ARTMAX);crSync();return}
  if(t&&t.getAttribute&&t.getAttribute('data-i')==='vol'){meSet('vol',meN(t.value,100)/100);
  try{const v=$('me-volv');if(v)v.textContent=Math.round(SETTINGS.meVol*100)+' %'}catch(x){}}});
 meDom.ov.addEventListener('change',e=>{const t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-i')==='vol'){meWake();meChime()}});
 // ohjainsauva
 const st=meDom.stick;
 st.addEventListener('pointerdown',e=>{mePad.id=e.pointerId;try{st.setPointerCapture(e.pointerId)}catch(x){}mePadMove(e);e.preventDefault()});
 st.addEventListener('pointermove',e=>{if(mePad.id===e.pointerId)mePadMove(e)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>st.addEventListener(n,e=>{if(mePad.id===e.pointerId)mePadEnd()}));
 meDom.act.addEventListener('pointerdown',e=>{e.preventDefault();if(!dlg&&!meView)try{interact()}catch(x){}});
 addEventListener('touchstart',()=>{if(!mePad.seen){mePad.seen=true;meSync()}},{passive:true,capture:true});
 addEventListener('blur',()=>{if(mePad.id!=null)mePadEnd()});
 try{if(typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches===true)mePad.seen=true}catch(e){}
 // näppäimet: kaappausvaiheessa ennen coren kuuntelijaa
 addEventListener('keydown',e=>{
  const k=e.key,tg=e.target&&e.target.tagName,inp=tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT';
  if(meView){e.stopPropagation();
   if(k==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){meMenuTab(e);return}
   if(meView==='create'){
    if(k==='Escape'){e.preventDefault();meAct(meCr&&meCr.mode==='old'?'crSkip':'crBack')}
    else if(k==='Enter'&&inp&&tg==='INPUT'){e.preventDefault();crDone()}
    else if((k==='ArrowLeft'||k==='ArrowRight')&&!inp){const a=document.activeElement;if(a&&a.classList&&(a.classList.contains('cr-c')||a.classList.contains('cr-sw'))){const n=k==='ArrowLeft'?a.previousElementSibling:a.nextElementSibling;if(n&&n.focus){e.preventDefault();n.focus()}}}
    return}
   if(k==='Escape'){e.preventDefault();if(meView==='nain')meAct('nainOk');else if(meView===meRoot){if(meRoot==='pause')meAct('continue')}else meAct('back')}
   else if(!inp&&(k==='j'||k==='J')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(meView==='journal'||meView==='wrapped')){e.preventDefault();if(meView==='journal'&&meBack!=='close')meAct('back');else{meBack=null;meClose()}}
   else if(!inp&&k&&k.length===1&&k>='1'&&k<='9'){try{if(meView==='saves'||(meView==='journal'&&+k>4))return;const b=meDom.ov.querySelectorAll('.me-box button:not(.me-yl):not([hidden] *)')[+k-1];if(b&&!b.disabled){e.preventDefault();b.click()}else if(b){uiSnd('error',.5)}}catch(x){}}
   else if(!inp&&k==='0'&&meView!==meRoot){e.preventDefault();meBack=null;meShow(meRoot)}
   return}
  if((k==='j'||k==='J')&&!inp&&!dlg&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&S&&!PANELS[screen]&&mePauseOk()){if(meJournalOpen()){e.stopPropagation();e.preventDefault()}return}
  // K16: minipelit, joissa Esc = lopeta/ulos (ohjeteksti lupaa sen), käsittelevät Escin itse ennen taukovalikkoa
  if(k==='Escape'&&!inp&&!dlg&&!e.repeat&&ME_ESCOWN.includes(screen)){try{const sc=SCREENS[screen];if(sc&&sc.key&&sc.key(k,e)){e.stopPropagation();e.preventDefault();return}}catch(x){}}
  if(k==='Escape'&&!dlg&&typeof stEscKiinni==='function'&&stEscKiinni()){e.stopPropagation();e.preventDefault();return}
  if(k==='Escape'&&!inp&&!dlg&&!e.repeat&&mePauseOk()){mePause();e.stopPropagation();e.preventDefault()}
 },true);
 try{document.addEventListener('visibilitychange',()=>meAmbSync())}catch(e){}
})();
meLoadSettings();
// K12: hahmo luotu/muuttui -> saavutukset, HUD-pikkulogo; vuodenaika-asu kartalla
// K14: ikonit/fontit latautuivat -> piirretään avoin valikkonäkymä ja pikanapit uudelleen (emoji-vara -> game-icons); luontinäkymää ei kosketa (syötteet)
try{document.addEventListener('fullscreenchange',()=>{try{if(meView==='title')meShow('title')}catch(e){}})}catch(e){}
on('assets',k=>{try{if(k!=='ico'&&k!=='font')return;meIcoSync();if(meView&&['title','pause','settings','ach','stats','diary','credits','authors','journal','confirmNew'].includes(meView))meShow(meView)}catch(e){}});
on('pc',()=>{try{meCheck('s')}catch(e){}try{if(meView==='title'||meView==='pause'||meView==='settings')meShow(meView)}catch(e){}meHudLogo()});
let meHl=null,meHlV='';
function meHudLogo(){try{const h=$('hud');if(!h||!document.createElement)return;
 if(!pcHas()){if(meHl&&meHl.parentNode)meHl.parentNode.removeChild(meHl);return}
 if(!meHl){meHl=document.createElement('div');meHl.className='pc-hudl'}
 const k=pcArtist()+'|'+pcLogoVer();if(k!==meHlV){meHlV=k;meHl.innerHTML=pcLogoHTML(26)+'<b>'+esc(pcArtist())+'</b>'}
 if(h.firstChild!==meHl)h.insertBefore(meHl,h.firstChild)}catch(e){}}
on('hud',meHudLogo);
on('ready',()=>{meRoot='title';meShow('title');meSync()});
// K86: linkin tallennus kysytään heti alussa ja myös, jos linkki avataan samassa välilehdessä pelin ollessa auki
on('ready',()=>{meLinkCheck()});
try{addEventListener('hashchange',()=>{try{if(!meBusy())meLinkCheck()}catch(e){}})}catch(e){}
ME_VIEWS.linkSave=function(){const d=meLink?meParse(meLink):null,cur=meHasSave();let h='<h2>🔗 '+LL('Tallennus linkistä','Save from a link')+'</h2>';
 if(!d)return h+'<p>'+LL('Linkin tallennus on rikki tai vajaa. Mitään ei muutettu.','The save in the link is broken or incomplete. Nothing was changed.')+'</p>'+meBackBtn();
 const a=pcClean(d.pc&&d.pc.artist,PC_ARTMAX);
 h+='<p>'+LL('Linkissä on tallennus','The link contains a save')+(a?': <b>'+esc(a)+'</b>':'')+'<br>'+LL('Viikko '+d.week+' · '+meFi(d.fans)+' fania · '+d.tracks.length+' biisiä','Week '+d.week+' · '+meFi(d.fans)+' fans · '+d.tracks.length+' tracks')+'</p>';
 if(cur)h+='<p class="me-dim">'+LL('Nykyinen pelisi (viikko '+cur.week+') siirtyy varmuuskopioksi. Sen voi palauttaa Tallennukset-valikosta.','Your current game (week '+cur.week+') becomes the backup. You can restore it from the Saves menu.')+'</p>';
 return h+'<div class="me-row">'+meBtn('linkLoad',LL('📥 Lataa tallennus','📥 Load the save'),null,{dis:meBusy()})+meBtn('linkNo',LL('Ei, pidä nykyinen peli','No, keep my current game'))+'</div>'};

// ---------- Tyylit ----------
addCss(`
#app{position:relative}
#dlg{z-index:5;animation:me-pop .16s ease-out}
@keyframes me-pop{from{opacity:0;transform:translate(-50%,-47%) scale(.97)}to{opacity:1;transform:translate(-50%,-50%)}}
@keyframes me-fade{from{opacity:.25}to{opacity:1}}
#stage.me-fade,#panel.me-fade{animation:me-fade .28s ease-out}
button,select,input{transition:border-color .12s,background-color .12s,transform .06s}
button:active:not(:disabled){transform:translateY(1px)}
button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,.cell:focus-visible{outline:2px solid var(--g);outline-offset:2px}
#dlg button:hover:not(:disabled){box-shadow:inset 3px 0 0 var(--g)}
.stat{position:relative}
.stat.me-up{animation:me-up .9s ease-out}.stat.me-dn{animation:me-dn .9s ease-out}
@keyframes me-up{0%{border-color:var(--g);background:#234a2a}100%{}}
@keyframes me-dn{0%{border-color:var(--r);background:#4a2030}100%{}}
.stat[data-d]::after{content:attr(data-d);position:absolute;right:7px;top:4px;font-size:11px;font-weight:700;pointer-events:none;animation:me-rise .9s ease-out forwards}
.stat.me-up::after{color:var(--g)}.stat.me-dn::after{color:var(--r)}
@keyframes me-rise{0%{opacity:0;transform:translateY(5px)}20%{opacity:1}100%{opacity:0;transform:translateY(-7px)}}
.bar i{transition:width .35s ease-out}
.log{max-height:150px;scrollbar-width:thin;scrollbar-color:var(--line) transparent;line-height:1.4}
.log div{padding:3px 4px;border-radius:4px}
.log div:first-child{background:rgba(125,255,106,.07);font-weight:600}
.log div:nth-child(n+8){opacity:.72}
#me-btns{position:absolute;top:10px;right:12px;display:flex;gap:6px;z-index:6}
.me-ib{padding:3px 9px;font-size:15px;line-height:1.3;text-align:center;min-width:44px;min-height:44px}
#me-goal{display:flex;gap:7px;align-items:baseline;font-size:13px;color:var(--dim);margin:0 2px 7px;min-height:19px}
#me-goal b{font-weight:500;color:var(--txt)}
#me-goal .me-go{flex:none;font:600 12px system-ui,sans-serif;color:#15101f;background:#ffd84a;border:0;border-radius:6px;padding:2px 8px;cursor:pointer;align-self:center}#me-goal .me-go:hover,#me-goal .me-op:hover{filter:brightness(1.1)}
#me-goal .me-op{flex:none;font:700 14px system-ui,sans-serif;color:#15101f;background:#ffd84a;border:0;border-radius:6px;padding:2px 9px;cursor:pointer;align-self:center}body.mob #me-goal .me-op{display:none!important}
#me-goal .me-go b{display:block;font:700 13.5px/1.2 system-ui,sans-serif;color:inherit}#me-goal .me-go small{display:block;margin-top:1px;font:500 12px/1.2 system-ui,sans-serif;color:#4a3608}#me-goal .me-go{text-align:left}
#me-goal.pieni>span,#me-goal.pieni>b{display:none}@keyframes me-esiin{50%{box-shadow:0 0 0 5px #ffe27a66}}#me-goal.esiin .me-go{animation:me-esiin 1.1s ease-in-out 4}
#me-tut{display:flex;gap:10px;align-items:center;background:linear-gradient(90deg,rgba(61,122,47,.35),rgba(106,47,154,.35));border:1px solid var(--g);border-radius:10px;padding:8px 10px;margin:0 0 8px;font-size:14px;animation:me-fade .3s ease-out}
#me-tut>div{flex:1;min-width:0}.me-tb{display:none}#me-tut button{flex:none;font-size:13px;padding:6px 12px;min-height:44px}
.me-tn{flex:none;font-size:11px;font-weight:700;color:var(--g);border:1px solid var(--g);border-radius:20px;padding:1px 7px}
#me-hint{position:fixed;z-index:60;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 24px));display:flex;gap:10px;align-items:center;background:linear-gradient(90deg,rgba(40,80,35,.96),rgba(70,30,100,.96));border:1px solid var(--g);border-radius:12px;padding:9px 11px;font-size:14px;line-height:1.4;box-shadow:0 6px 24px rgba(0,0,0,.6);animation:me-fade .3s ease-out}
#me-hint>div{flex:1;min-width:0}#me-hint b{color:var(--g)}.me-hn{flex:none;font-size:24px}#me-hint button{flex:none;min-height:44px;padding:6px 14px;font-size:13px}
body.mob #me-hint{bottom:calc(env(safe-area-inset-bottom) + 166px);left:8px;right:8px;width:auto;transform:none;font-size:12.5px;padding:7px 8px;gap:7px;flex-wrap:wrap}
body.mob.mb-pn #me-hint{bottom:calc(env(safe-area-inset-bottom) + 6px)}body.mob.mb-land #me-hint{left:134px;right:116px;bottom:8px}
body.mob #me-hint>div{flex-basis:calc(100% - 40px)}body.mob .me-hn{font-size:20px}body.mob #me-hint button{margin-left:auto}
body.mob.mb-s-fest #me-pad{display:none!important}
#me-ov{display:none;position:fixed;inset:0;z-index:100;overflow:auto;background:radial-gradient(circle at 50% -10%,rgba(72,36,130,.6) 0%,rgba(10,7,22,.95) 60%),rgba(10,7,22,.9);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:me-fade .2s ease-out}
body.me-open{overflow:hidden}
.me-box{max-width:560px;margin:0 auto;padding:max(18px,5vh) 16px 28px}
.me-box h2 small{color:var(--dim);font-weight:400;font-size:14px;margin-left:6px}
.me-box h3{margin:16px 0 6px;font-size:15px}
.me-box p{margin:0 0 10px}.me-dim{color:var(--dim);font-size:13px}
.me-menu{display:grid;gap:7px;max-width:360px;margin:0 auto}
.me-menu button{width:100%;padding:10px 13px;min-height:48px}
.me-box button{min-height:44px}
.me-box button[data-n]::before{content:attr(data-n);display:inline-block;min-width:1.2em;margin-right:.4em;color:var(--dim);font-size:12px;font-weight:700}
.me-slot button[data-n]::before,.me-foot button[data-n]::before{display:none}
#dlg button{min-height:44px}
.me-logo{text-align:center;margin:2vh 0 20px}
.me-title{font-size:clamp(40px,11vw,68px);font-weight:800;letter-spacing:-1px;line-height:1.1;background:linear-gradient(90deg,var(--g),var(--p),var(--o),var(--g));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:me-hue 9s linear infinite;filter:drop-shadow(0 0 18px rgba(198,107,255,.35))}
@keyframes me-hue{to{background-position:300% 0}}
.me-sub{color:var(--dim);margin-top:4px}
.me-trees{font-size:26px;letter-spacing:4px;margin-bottom:4px}
.me-trees span{display:inline-block;animation:me-bob .816s ease-in-out infinite}
@keyframes me-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
#me-ov .me-box button.me-yl{position:sticky;top:max(8px,env(safe-area-inset-top));float:left;z-index:6;width:44px;height:44px;min-height:44px;margin:0 12px 8px 0;padding:0;font-size:20px;line-height:1;text-align:center;background:#3a2c74}
#me-ov .me-box button.me-yl:hover:enabled{background:#553f9e}
.me-box .me-yl+*+*{clear:left}
.me-foot{margin-top:16px}.me-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.me-msg{margin-top:12px;padding:8px 10px;border:1px solid var(--o);border-radius:9px;color:var(--o);font-size:14px}
.me-set{display:grid;gap:10px}
.me-sr{display:flex;gap:12px;align-items:center;justify-content:space-between;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 8px 6px 12px;min-height:56px}
.me-sr label{flex:1;min-width:0}
.me-sr button{flex:none;min-width:132px;max-width:52%;font-size:14px}
.me-set label small{display:block;color:var(--dim);font-size:12px}
.me-sr input[type=range]{flex:none;width:min(200px,42vw);height:44px}
.me-prog{height:6px;background:#000;border-radius:4px;overflow:hidden;margin-bottom:12px}.me-prog i{display:block;height:100%;background:linear-gradient(90deg,var(--g),var(--p))}
.me-achs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:7px}
.me-ach{display:flex;gap:10px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 10px;opacity:.55}
.me-ach>span{font-size:24px;flex:none;filter:grayscale(1)}
.me-ach.on{opacity:1;border-color:var(--g)}.me-ach.on>span{filter:none}.me-ach.hall{opacity:.8;border-style:dashed}
.me-ach b{display:block;font-size:14px}.me-ach i{display:block;font-style:normal;color:var(--dim);font-size:12px}.me-ach small{color:var(--g);font-size:11px}
.me-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 18px}
.me-stats div{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px dashed #2c2350;font-size:14px}
.me-stats span{color:var(--dim)}.me-stats b{text-align:right;font-variant-numeric:tabular-nums}
#me-graph{width:100%;height:auto;background:var(--panel);border:1px solid var(--line);border-radius:10px}
.me-slot{display:flex;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px}
.me-slot>div{flex:1;min-width:0}.me-slot small{display:block;color:var(--dim);font-size:12px}.me-slot button{flex:none;padding:6px 10px;font-size:14px;min-height:44px;min-width:44px}
#me-io{width:100%;font:12px/1.4 ui-monospace,Consolas,monospace;background:#120d24;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;resize:vertical;word-break:break-all}
#me-toasts{position:fixed;top:12px;right:12px;z-index:120;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(330px,calc(100vw - 24px))}
.me-toast{display:flex;gap:10px;align-items:center;background:rgba(22,16,44,.97);border:1px solid var(--line);border-radius:12px;padding:9px 12px;box-shadow:0 6px 24px rgba(0,0,0,.5);animation:me-tin .3s ease-out;transition:opacity .5s,transform .5s}
.me-toast.ach{border-color:var(--o)}.me-toast.me-out{opacity:0;transform:translateX(20px)}
.me-te{font-size:26px;flex:none}.me-toast small{display:block;color:var(--o);font-size:11px;text-transform:uppercase;letter-spacing:.5px}
.me-toast b{display:block}.me-toast i{display:block;font-style:normal;color:var(--dim);font-size:12px}
@keyframes me-tin{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
#me-pad{position:absolute;inset:0;z-index:3;pointer-events:none}
.me-stick{position:absolute;left:10px;bottom:10px;width:108px;height:108px;border-radius:50%;background:rgba(20,14,40,.32);border:2px solid rgba(255,255,255,.28);pointer-events:auto;touch-action:none}
.me-stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(125,255,106,.5);border:2px solid rgba(255,255,255,.5)}
.me-act{position:absolute;right:12px;bottom:16px;width:70px;height:70px;border-radius:50%;background:rgba(125,255,106,.3);border:2px solid rgba(255,255,255,.45);color:#fff;font-weight:800;font-size:22px;text-align:center;padding:0;pointer-events:auto;touch-action:none}
.me-act:active{background:rgba(125,255,106,.6)}
/* K11: elävä päävalikko, saavutusgalleria, muistikirja, HUD-pomppu, toastien ajastinpalkki */
#me-bg{display:none;position:fixed;inset:0;z-index:99;background:linear-gradient(#04021a,#150a38 60%,#32165a)}
#me-ov.me-ttl{background:linear-gradient(180deg,rgba(5,3,20,0) 0%,rgba(5,3,20,.2) 55%,rgba(5,3,20,.6) 100%);-webkit-backdrop-filter:none;backdrop-filter:none}
.me-v-title .me-title{transform:scale(calc(1 + var(--beat,0) * .05));filter:drop-shadow(0 0 calc(8px + var(--beat,0) * 26px) rgba(198,107,255,.55))}
.me-v-title .me-menu button{background:rgba(22,16,44,.74);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.me-v-title .me-menu button.main{background:linear-gradient(90deg,rgba(61,122,47,.78),rgba(106,47,154,.78));border-color:var(--g)}
.me-menu button{display:flex;align-items:center;gap:10px;text-align:left;flex-wrap:wrap}
.me-menu button small{flex-basis:100%;padding-left:34px;margin-top:-2px}
.me-i{flex:none;width:24px;text-align:center;font-size:17px}
.me-menu button:hover:not(:disabled){transform:translateX(3px)}
.me-vers{text-align:center;color:var(--dim);font-size:12px;margin-top:14px}
.me-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.me-tab{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 10px;font-size:13px}
.me-tab small{font-size:11px;color:var(--dim)}.me-tab.on{border-color:var(--g);background:#234a2a}
.me-cprog{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:12px;color:var(--dim)}.me-cprog .me-prog{flex:1;margin:0}
.me-ach.sec{opacity:.4}
.me-ach.on{background:linear-gradient(90deg,rgba(61,122,47,.18),var(--panel))}
.me-tl{list-style:none;margin:8px 0 0;padding:0 0 0 14px;border-left:2px solid var(--line)}
.me-tl li{position:relative;display:flex;gap:10px;align-items:center;padding:6px 0 6px 10px}
.me-tl .me-tld{flex:none;width:30px;height:30px;border-radius:50%;background:var(--panel);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:16px;margin-left:-31px}
.me-tl small{display:block;color:var(--dim);font-size:11px}
.me-tl .me-tly{padding:10px 0 2px 0;margin-left:-14px;font-weight:700;color:var(--o);font-size:13px;letter-spacing:.5px;text-transform:uppercase}
.stat.me-up b,.stat.me-dn b{display:inline-block;animation:me-bump .45s ease-out}
@keyframes me-bump{0%{transform:scale(1)}35%{transform:scale(1.22)}100%{transform:scale(1)}}
.me-toast{position:relative;overflow:hidden}
.me-toast::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--o);transform-origin:left;animation:me-tbar var(--tt,4.2s) linear forwards}
@keyframes me-tbar{to{transform:scaleX(0)}}
/* K20: tekstikoko = --fk-kerroin; core.js addCss kertoo kaikki CSS:n font-size:Npx-arvot sillä (calc(Npx*var(--fk,1))) */
body{font-size:calc(15px*var(--fk,1))}body.me-f1{--fk:1.15}body.me-f2{--fk:1.3}
body.me-rfx *,body.me-rfx *::before,body.me-rfx *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
@media (max-width:620px){
 #app{padding:8px}h1{font-size:19px}
 .stats{grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0}.stat{padding:4px 6px}.stat b{font-size:14px}
 #me-btns{top:5px;right:8px}#me-tut{flex-wrap:wrap;font-size:13px}
 #dlg{--dp:11px}#dlg button{padding:9px 10px}
 .grid{grid-template-columns:46px repeat(16,1fr);gap:1px}.grid .lbl{font-size:9px;overflow:hidden}
 .me-sr{flex-wrap:wrap}.me-sr button{max-width:none;width:100%}.me-sr input[type=range]{width:100%}
 .me-slot{flex-wrap:wrap}.me-slot>div{flex-basis:100%}
 .me-stick{width:92px;height:92px}.me-act{width:60px;height:60px}}
@media (pointer:coarse){button:not(.cell),select{min-height:40px}.me-ib,#dlg button,.me-box button{min-height:44px}}
/* K12: oma hahmo ja logo */
.me-who{display:flex;align-items:center;gap:10px;margin:0 0 8px;min-height:44px}.me-who b{display:block;font-size:17px}.me-who small{display:block;color:var(--dim);font-size:12px}
.me-pcl{margin-top:8px;min-height:44px}.me-pcl img,.me-who img{max-width:100%;height:auto;filter:drop-shadow(0 2px 8px rgba(0,0,0,.5))}
.pc-hudl{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:0 0 6px;min-height:28px;overflow:hidden}.pc-hudl b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--dim)}
.me-box.me-v-create{max-width:920px}
#me-ov button.cr-auto{display:block;width:100%;margin:0 0 12px;min-height:58px;padding:9px 16px;text-align:center;font-size:18px;font-weight:700;border:1px solid #ffd46d;background:linear-gradient(180deg,#7a4fc4,#4a2f8f)}#me-ov button.cr-auto small{display:block;margin-top:2px;font-size:13.5px;font-weight:400;opacity:.92}
.cr-wrap{display:grid;grid-template-columns:minmax(210px,290px) 1fr;gap:14px;align-items:start}
.cr-pv{position:sticky;top:6px;z-index:2;display:grid;gap:8px;justify-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px}
.cr-pv canvas{display:block;max-width:100%;height:auto;border-radius:9px}
#cr-logo{width:100%;background:#120d24}
.cr-pvr{display:flex;gap:8px;margin-top:-2px}.cr-un button{min-height:36px;font-size:13px;padding:4px 10px}.cr-un button:disabled{opacity:.4}.cr-ib{min-width:44px;min-height:44px;font-size:18px;padding:2px 8px}.cr-ib.on,.cr-c.on{border-color:var(--g);background:#234a2a}
.cr-mini{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.cr-mini>div{text-align:center}.cr-mini canvas{width:112px;height:auto}.cr-mini small{display:block;color:var(--dim);font-size:11px}
.cr-ctl{min-width:0}.cr-g{margin:0 0 12px}.cr-g h4{margin:0 0 5px;font-size:14px}.cr-g h4 small,.cr-g label small{color:var(--dim);font-weight:400}
.cr-ctl input[type=text],.cr-ctl input:not([type]){width:100%;min-height:44px;font-size:16px;background:#120d24;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:6px 10px}
.cr-nm{display:flex;gap:8px}.cr-nm input{flex:1;min-width:0}.cr-ehd{display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:2px;scrollbar-width:thin}.cr-ehd:empty{display:none}.cr-ehd .cr-c{flex:none;white-space:nowrap}
.cr-err{color:var(--o);font-size:13px;min-height:0}.cr-err:empty{display:none}
.cr-row{display:flex;flex-wrap:wrap;gap:6px}.cr-c{min-height:44px;min-width:44px;padding:4px 12px;font-size:14px}
.cr-pal{border-bottom:4px solid transparent;border-image:var(--pg) 1;border-image-slice:1}
.cr-sw{width:40px;height:40px;min-height:40px!important;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.35)}
.cr-sw.on{border-color:#fff;box-shadow:0 0 0 3px var(--g)}
.cr-dice{margin:0 0 10px;min-height:44px}.cr-hint{flex-basis:100%;color:var(--dim);font-size:12px}
.cr-tabs .me-tab{flex:1;flex-direction:row;justify-content:center;gap:6px;min-height:44px}.cr-tabs .me-tab.on{border-color:var(--g);background:#234a2a}
.cr-p[hidden],#cr-conf[hidden]{display:none}
.cr-conf{margin-top:12px;padding:10px;border:1px solid var(--o);border-radius:10px;background:rgba(80,40,10,.3)}.cr-conf p{margin:4px 0 8px;font-size:14px}
.cr-foot{margin-top:14px;position:sticky;bottom:0;padding:8px 0;background:linear-gradient(0deg,rgba(10,7,22,.96) 70%,rgba(10,7,22,0))}.cr-foot button{flex:1;min-height:48px}
@media (max-width:640px){.cr-wrap{grid-template-columns:1fr}.cr-pv{grid-template-columns:104px 1fr;gap:6px;padding:6px;align-items:center}
 .cr-pvr{flex-direction:row;flex-wrap:wrap;gap:4px;justify-self:start;margin:0}.cr-mini{display:none}.cr-sw{width:44px;height:44px;min-height:44px!important}}
@media (max-height:520px) and (min-width:560px){.cr-wrap{grid-template-columns:minmax(170px,32%) 1fr}.cr-mini{display:none}.me-box{padding-top:8px}}
@media (pointer:coarse){.cr-sw{width:44px;height:44px;min-height:44px!important}}
`);
// K13: Skenevihko, vuosikortti, uutta-merkit
addCss(`
.me-jb{position:relative}
.me-jb.has::after{content:attr(data-c);position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:9px;background:var(--o);color:#15101f;font-size:11px;font-weight:800;line-height:17px;text-align:center;padding:0 3px;pointer-events:none}
.me-jnew{flex:none;margin-left:auto;font-size:12px;padding:2px 9px;min-height:28px;border-color:var(--o);color:var(--o);animation:me-pulse 1.8s ease-in-out infinite}
body.me-rfx .me-jnew,body.mob .me-jnew{animation:none}
@keyframes me-pulse{50%{box-shadow:0 0 0 3px rgba(255,179,71,.25)}}
.me-jdot{display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:var(--o);color:#15101f;font-size:12px;font-weight:800;text-align:center}
.me-j{display:flex;gap:10px;align-items:flex-start;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 8px 8px 10px;margin:0 0 6px}
.me-j.new{border-color:var(--o);background:linear-gradient(90deg,rgba(255,179,71,.12),var(--panel))}
.me-j.pin{border-color:var(--g);background:linear-gradient(90deg,rgba(61,122,47,.25),var(--panel))}
.me-j.rum{border-style:dashed;opacity:.9}.me-j.sea{background:transparent;border-style:dotted}
.me-je{font-size:24px;flex:none;line-height:1.2}
.me-jbd{flex:1;min-width:0}.me-jbd b{font-size:14px}.me-jbd i{display:block;font-style:normal;color:var(--dim);font-size:12.5px;margin-top:2px}
.me-jn{font-style:normal;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;background:var(--o);color:#15101f;border-radius:6px;padding:1px 6px;margin-left:4px}
.me-jprog{height:7px;margin:6px 0 2px}.me-jl{display:block;color:var(--dim);font-size:11px}
.me-jp{flex:none;min-width:44px;min-height:44px;padding:0;font-size:18px;opacity:.55}.me-jp.on,.me-jp:hover{opacity:1}.me-jp.on{border-color:var(--g);background:#234a2a}
.me-jg{margin:14px 0 6px;font-size:14px}.me-jg small{color:var(--dim);font-weight:400}
.me-jempty{padding:12px 4px}
.me-jlink{min-height:44px;padding:6px 14px;border-color:var(--g)}
.me-wrapw{text-align:center}#me-wrap{width:100%;max-width:360px;height:auto;border-radius:14px;border:1px solid var(--line);box-shadow:0 8px 30px rgba(0,0,0,.5)}
.me-v-journal.me-box,.me-box.me-v-journal{max-width:640px}
@media (max-width:420px){.me-tab{padding:4px 6px;font-size:12px}.me-j{gap:7px}}
`);
// K14: visuaalinen ilme "revontulimetsä" – yömetsä, revontulet, neon-psykedelia; Kenney Future -otsikkofontit (varafontit), game-icons-ikonit, puuttuvat assetit eivät riko mitään
addCss(`
:root{--bg:#070514;--panel:#150f2b;--line:#3d3070;--txt:#ece8ff;--dim:#a79dd0;--aur:#5bffb0;--gold:#ffd84a;
 --fd:'Kenney Future Narrow','Kenney Future',system-ui,'Segoe UI',sans-serif;--fw:'Kenney Future','Kenney Future Narrow',system-ui,'Segoe UI',sans-serif}
body{background:radial-gradient(ellipse 90% 45% at 12% -8%,rgba(60,255,170,.15),transparent 70%),radial-gradient(ellipse 80% 42% at 90% -10%,rgba(188,92,255,.2),transparent 70%),
 radial-gradient(1.2px 1.2px at 8% 14%,#fff8,transparent),radial-gradient(1.2px 1.2px at 23% 6%,#fff6,transparent),radial-gradient(1.5px 1.5px at 41% 18%,#fffa,transparent),radial-gradient(1.2px 1.2px at 63% 9%,#fff7,transparent),radial-gradient(1.5px 1.5px at 78% 21%,#fff9,transparent),radial-gradient(1.2px 1.2px at 92% 12%,#fff6,transparent),
 linear-gradient(#090620,#0d0a1a 55%,#120a1e);background-attachment:fixed;line-height:1.5}
h1{font-family:var(--fw);font-weight:400;font-size:24px;letter-spacing:.6px;filter:drop-shadow(0 0 12px rgba(120,255,180,.22))}
h2,h3{font-family:var(--fd);font-weight:400;letter-spacing:.4px}
.me-h{display:flex;align-items:center;gap:10px}.me-h .gi{flex:none;color:var(--aur);filter:drop-shadow(0 0 6px rgba(91,255,176,.5))}
.me-box h2{padding-bottom:10px;margin-bottom:12px;background:linear-gradient(90deg,rgba(91,255,176,.85),rgba(198,107,255,.6) 45%,transparent) left bottom/100% 2px no-repeat}
.me-box h3{color:var(--aur)}
.panel{background:linear-gradient(180deg,rgba(32,24,66,.92),rgba(21,15,43,.95));box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 6px 22px rgba(0,0,0,.28)}
canvas{border-color:#3d3070;box-shadow:0 8px 30px rgba(0,0,0,.45)}
.help{font-size:12.5px;color:var(--dim)}
/* painikkeet: kohotettu reuna, hover-hehku, painallus */
button,select{letter-spacing:.1px;background:linear-gradient(180deg,#352a6c,#281f54);border-color:#4b3d8c;transition:border-color .12s,background .12s,transform .08s,box-shadow .12s}
button:hover:not(:disabled){border-color:var(--g);background:linear-gradient(180deg,#42347f,#30256a)}
.me-menu button,#dlg button,.me-box button,.me-ib{box-shadow:0 2px 0 rgba(8,5,24,.85)}
.me-menu button:active:not(:disabled),#dlg button:active:not(:disabled),.me-box button:active:not(:disabled),.me-ib:active:not(:disabled){transform:translateY(2px);box-shadow:none}
button:disabled{opacity:.45;filter:saturate(.35)}
button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,a:focus-visible,.cell:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px rgba(125,255,106,.5)}
/* dialogi: selkeä otsikko, numeromerkit, Takaisin-valinta hillitympi */
#dlg{background:linear-gradient(180deg,rgba(40,30,82,.985),rgba(17,12,36,.99));border:1px solid rgba(125,255,106,.55);border-radius:14px;box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 34px rgba(91,255,176,.12),0 20px 60px rgba(0,0,0,.75);line-height:1.5}
#dlg h3{background:#281e52;border-bottom:1px solid rgba(91,255,176,.3);color:var(--aur);font-size:17px;letter-spacing:.5px;border-radius:13px 13px 0 0}
#dlg p{font-size:15px;line-height:1.55}
#dlg button{position:relative;padding:10px 12px 10px 46px;margin-top:7px;min-height:46px;border-radius:10px;line-height:1.35;text-align:left}
#dlg button .k{position:absolute;left:11px;top:50%;transform:translateY(-50%);min-width:0;width:25px;height:25px;line-height:25px;margin:0;text-align:center;border-radius:50%;font-family:var(--fd);font-size:13px;color:#0d0a1a;background:var(--g);box-shadow:0 0 8px rgba(125,255,106,.4)}
#dlg button:disabled .k{background:#6f6896;box-shadow:none;color:#1b1535}
#dlg button small{margin-top:2px;color:#b8afe0}
#dlg button:hover:not(:disabled){transform:translateX(2px);box-shadow:inset 3px 0 0 var(--g),0 2px 0 rgba(8,5,24,.85)}
#dlg button:active:not(:disabled){transform:translateY(2px);box-shadow:none}
#dlg button.bk{background:transparent;border-style:dashed;color:var(--dim)}
#dlg button.bk .k{background:transparent;border:1px solid var(--dim);color:var(--dim);box-shadow:none;line-height:23px}
@media (max-height:430px){#dlg button{padding:6px 10px 6px 44px;min-height:44px}}
/* HUD-tilastot: ikoni, Kenney-numerot, värikoodattu palkki */
.stats{gap:6px}
.stat{--ac:var(--g);background:linear-gradient(180deg,rgba(34,26,70,.95),rgba(21,15,43,.95));border-color:#3d3070;border-radius:10px;padding:6px 9px 7px}
.stat span{font-size:11.5px;letter-spacing:.2px;color:var(--dim)}
.stat .si{display:inline-block;vertical-align:-2px;margin-right:5px;color:var(--ac);font-style:normal;line-height:1}.stat .si .gi{display:inline-block}
.stat b{font-family:var(--fd);font-weight:400;font-size:17px;letter-spacing:.3px;color:#fff}
.st-wk{--ac:#a79dd0}.st-mo{--ac:#ffd84a}.st-fa{--ac:#ff7ad1}.st-en{--ac:#7dff6a}.st-in{--ac:#c66bff}.st-tr{--ac:#4fc3ff}.st-hg{--ac:#ffb347}.st-ex{--ac:#ff5f7a}
.bar{height:5px;background:#05030f;border-radius:4px}.bar i{background:var(--ac,var(--g));border-radius:4px}.bar i.mid{background:var(--o)}.bar i.lo{background:var(--r)}
/* loki: värillinen kuula tyypin mukaan */
.log div::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;margin:0 8px 1px 2px;background:var(--dim)}
.log .ev::before{background:var(--o)}.log .good::before{background:var(--g)}.log .bad::before{background:var(--r)}
/* päävalikko */
.me-title{font-family:var(--fw);font-weight:400;font-size:clamp(26px,7.2vw,52px);letter-spacing:.5px;padding:0 .12em;max-width:100%;overflow-wrap:normal} /* Kenney Future on leveä: koko mitoitettu niin, ettei Ä leikkaudu gradienttilaatikosta */
.me-sub{display:flex;align-items:center;justify-content:center;gap:10px;font-family:var(--fd);letter-spacing:.8px;font-size:13.5px;color:#d3caf7;margin-top:8px}
.me-sub::before,.me-sub::after{content:'';flex:0 1 56px;min-width:18px;height:4px;background:url(assets/ui/divider.png) center/100% 100% no-repeat,linear-gradient(90deg,transparent,var(--p),transparent) center/100% 2px no-repeat}
.me-trees{letter-spacing:0;margin-bottom:6px;line-height:1}.me-trees span{width:34px;height:34px;margin:0 1px;vertical-align:bottom}.me-trees svg{width:30px;height:30px;display:inline-block;filter:drop-shadow(0 0 6px currentColor)}
.tr-t{color:#2fbf6a}.tr-m{color:#ff6fb5}.tr-c{color:#e0a86a}.tr-f{color:#ffb347}.tr-m svg{animation:me-hue2 7s linear infinite}
@keyframes me-hue2{to{filter:hue-rotate(360deg) drop-shadow(0 0 6px currentColor)}}
.me-menu{gap:8px}
.me-menu>button{font-family:var(--fd);font-size:15px;letter-spacing:.4px;border-radius:12px;padding:10px 14px;gap:12px}
.me-menu button small{font-family:system-ui,'Segoe UI',sans-serif;letter-spacing:0;font-size:12.5px;padding-left:42px;color:#b8afe0}
.me-i{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:9px;background:rgba(125,255,106,.1);color:var(--aur);font-size:17px}.me-i .gi{display:block}
.me-menu button.main .me-i{background:rgba(255,255,255,.2);color:#fff}
.me-menu button.main{animation:me-glow 3.2s ease-in-out infinite}
@keyframes me-glow{0%,100%{box-shadow:0 0 10px rgba(125,255,106,.18),0 2px 0 rgba(8,5,24,.85)}50%{box-shadow:0 0 24px rgba(125,255,106,.42),0 2px 0 rgba(8,5,24,.85)}}
.me-menu button:hover:not(:disabled){transform:translateX(3px)}
.me-box button[data-n]::before{font-family:var(--fd);min-width:1.7em;margin-right:.5em;padding:0 3px;text-align:center;color:var(--txt);background:rgba(255,255,255,.1);border-radius:6px}
.me-vers{color:var(--dim)}
/* asetukset */
.me-sr{gap:10px;border-radius:12px;background:linear-gradient(180deg,rgba(34,26,70,.9),rgba(21,15,43,.92))}
.me-si{flex:none;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:rgba(198,107,255,.15);color:#d8a6ff;font-size:17px}.me-si .gi{display:block}
.me-sr button{border-radius:999px;font-family:var(--fd);font-size:13.5px;text-align:center;letter-spacing:.3px}
/* välilehdet, saavutukset, tilastot */
.me-tab{font-family:var(--fd);letter-spacing:.3px;border-radius:10px}.me-tab small{font-family:system-ui,'Segoe UI',sans-serif}
.me-ach{position:relative;border-radius:12px;background:linear-gradient(180deg,rgba(34,26,70,.9),rgba(21,15,43,.92))}
.me-ach b{font-family:var(--fd);font-weight:400;font-size:14px;letter-spacing:.2px;padding-right:20px}
.me-ach i{color:#b8afe0}
.me-ach.on{border-color:var(--gold);background:linear-gradient(90deg,rgba(255,216,74,.14),rgba(21,15,43,.95))}
.me-ach.on::after{content:'';position:absolute;right:9px;top:9px;width:18px;height:18px;background:url(assets/ui/star.png) center/contain no-repeat,radial-gradient(circle,rgba(255,216,74,.7) 0 28%,transparent 32%)}
.me-stats b{font-family:var(--fd);font-weight:400}
.me-j{border-radius:12px}.me-jg{font-family:var(--fd);font-weight:400;color:var(--aur)}
/* tekijät ja assetit */
.me-cc{background:linear-gradient(180deg,rgba(34,26,70,.92),rgba(21,15,43,.94));border:1px solid var(--line);border-radius:12px;padding:12px 14px 6px;margin:0 0 12px}
.me-cc h3{display:flex;align-items:center;gap:8px;margin:0 0 8px}.me-cc p{margin:0 0 8px}
.me-cc a{color:var(--aur);text-underline-offset:3px}.me-cc a:hover{color:#fff}
.me-ccby{border-color:rgba(255,216,74,.55);box-shadow:0 0 18px rgba(255,216,74,.08)}
.me-ci{display:inline-flex;vertical-align:middle;color:var(--aur)}.me-ci .gi{display:block}
.me-cr{padding:8px 0 10px}.me-cr+.me-cr{border-top:1px dashed #2c2350}.me-cr b{font-family:var(--fd);font-weight:400;letter-spacing:.3px}
.me-cr small{display:block;color:var(--dim);font-size:12.5px;line-height:1.5;overflow-wrap:anywhere}
.me-chips{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
.me-chip{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(125,255,106,.08);color:var(--aur)}.me-chip .gi{display:block}
/* toastit */
.me-toast{background:linear-gradient(90deg,rgba(34,26,70,.98),rgba(21,15,43,.98));border-left:3px solid var(--g);border-radius:12px}
.me-toast b{font-family:var(--fd);font-weight:400;letter-spacing:.2px}
.me-toast.ach{border-color:var(--gold);background:url(assets/ui/star.png) right 10px top 10px/16px 16px no-repeat,linear-gradient(90deg,rgba(74,54,10,.97),rgba(21,15,43,.98));box-shadow:0 0 22px rgba(255,216,74,.25),0 6px 24px rgba(0,0,0,.5);padding-right:34px}
.me-ib .gi{display:block;margin:auto}
@media (prefers-reduced-motion:reduce){.me-menu button.main,.tr-m svg{animation:none}}
body.me-rfx .me-menu button.main,body.me-rfx .tr-m svg{animation:none}
`);
// K15 (bugikierros): Kenney Future / Future Narrow ovat vain isoja kirjaimia ja leveitä – pitkät suomenkieliset tekstit (korttien otsikot, nappien tekstit, tilastoarvot, chipit) luettavalla järjestelmäfontilla lihavoituna. Kenney Future jää vain näkymien pääotsikoille (h1, h2, .me-title) ja lyhyille numeroille.
addCss(`
:root{--fr:system-ui,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif}
.me-box h3,#dlg h3,.me-jg,.me-cc h3,.me-sub,.me-ach b,.me-jbd b,.me-cr b,.me-toast b,.me-stats b,.me-tab,.me-sr button,.me-menu>button{font-family:var(--fr);font-weight:700;letter-spacing:.1px;text-transform:none}
.stat b{font-family:var(--fr);font-weight:700;letter-spacing:0} /* HUD-arvot voivat olla tekstiä ("65 · Tunnettu") */
.me-ach b{font-size:14.5px;line-height:1.25;overflow-wrap:anywhere;hyphens:auto}
.me-ach i,.me-jbd i{overflow-wrap:anywhere}
.me-jbd b{overflow-wrap:anywhere}
.me-sub{font-weight:500;font-size:14px}
.me-stats b{font-weight:600;overflow-wrap:anywhere}
.me-menu>button{font-size:15.5px}
.me-sr button{font-size:14px}
.me-tab{font-size:13px;overflow-wrap:anywhere}
.me-box button,#dlg button{overflow-wrap:anywhere}
`);

// ================= K20: saavutettavuus (värisokeustila, canvas-kuvaus, näppäimistö) =================
// CSS: merkit värien rinnalle aina (loki, matala HUD-taso, miksausmittarin heikoin osa); värisokeustilassa (body.me-cvd) lisäksi Okabe–Ito-henkinen paletti,
// kuviolliset HUD-palkit ja studion nuottisoluihin rivityypin merkki. content:"x" / "" = koristemerkki, jota ruudunlukija ei lue.
addCss(`

#me-tut{max-width:100%}#me-tut>div{flex:1 1 12em;overflow-wrap:anywhere}
.me-arm{border-color:var(--r)!important;color:var(--r)!important}
.log .good::before,.log .bad::before,.log .ev::before{width:auto;height:auto;border-radius:0;background:none;margin:0 5px 0 0}
.log .good::before{content:"✔ ";content:"✔ " / ""}
.log .bad::before{content:"✖ ";content:"✖ " / ""}
.log .ev::before{content:"★ ";content:"★ " / ""}
.stat.lv-lo b::after{content:" ⚠";content:" ⚠" / "";color:var(--r)}
.st-mc.weak b::after{content:" !";content:" !" / ""}
body.me-cvd{--g:#56B4E9;--p:#CC79A7;--o:#F0E442;--r:#FF8A3D;--b:#9aa6ff;--k:#E69F00}
body.me-cvd .bar{height:8px}
body.me-cvd .bar i.mid{background:repeating-linear-gradient(135deg,var(--o) 0 4px,#000 4px 6px)}
body.me-cvd .bar i.lo{background:repeating-linear-gradient(90deg,var(--r) 0 2px,#000 2px 4px)}
body.me-cvd .stat.lv-mid b::after{content:" ▾";content:" ▾" / ""}
body.me-cvd .st-mc.weak .st-mt{outline-width:2px;outline-style:dashed}
body.me-cvd .stg .cell.on::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;line-height:1;color:#10081f;pointer-events:none}
body.me-cvd .stg .cell.on.kick::before{content:"●";content:"●" / ""}
body.me-cvd .stg .cell.on.snare::before{content:"■";content:"■" / ""}
body.me-cvd .stg .cell.on.clap::before{content:"▲";content:"▲" / ""}
body.me-cvd .stg .cell.on.hat::before{content:"◆";content:"◆" / ""}
body.me-cvd .stg .cell.on.ohat::before{content:"◇";content:"◇" / ""}
body.me-cvd .stg .cell.on.lead::before{content:"♪";content:"♪" / ""}
body.me-cvd .stg .cell.on.bass::before{content:"▼";content:"▼" / ""}
body.me-cvd .stg .cell.on.acid::before{content:"✱";content:"✱" / ""}
body.me-cvd .stg .cell.on.pad::before{content:"▬";content:"▬" / ""}
body.me-cvd .stg .cell.on.perc::before{content:"◉";content:"◉" / ""}
body.me-cvd .stg .cell.on.fx::before{content:"✦";content:"✦" / ""}
body.me-cvd .stg .cell.on.slide::before{content:"≈";content:"≈" / ""}
body.me-cvd .stg .cell.on.acc::before{content:"!";content:"!" / ""}
`/*nimi*/);

// Canvas (#cv) on kuva: kuvaus kertoo nykyisen näkymän ja paikan; ohje-rivi (#help) on aria-describedby. Päivitetään vain kun teksti muuttuu.
const A11Y_SCR={world:LL('Saundimetsän kartta','Saundimetsä map'),party:LL('Bileet','Party'),fest:LL('Festivaali','Festival'),dj:LL('DJ-setti','DJ set'),
 fish:LL('Kalastus','Fishing'),intia:LL('Intia','India'),jrscene:LL('Kohtaus','Scene'),matka:LL('Matkakohde','Trip destination'),lento:LL('Lentomatka','Flight'),shaman:LL('Shamaanimatka','Shamanic journey'),
 trip:LL('Opastusmatka','Guided trip'),turkki:LL('Turkin matka','Trip to Turkey'),yoga:LL('Joogatunti','Yoga class'),inside:LL('Sisätila','Indoors'),studio:LL('Studio','Studio')};
function a11yCvLabel(){try{const s=screen,base=A11Y_SCR[s]||LL('Pelinäkymä','Game view');let extra='';
 if(s==='world'&&typeof nearPlace==='function'&&typeof wp!=='undefined'&&wp){const p=nearPlace();extra=p&&p.n?LL('. Lähellä: ','. Near: ')+a11yPlain(p.n):''}
 else if(s==='inside'&&typeof SI!=='undefined'&&SI&&typeof PLACES!=='undefined'){const p=PLACES.find(z=>z.id===SI.id);extra=p&&p.n?': '+a11yPlain(p.n):''}
 else if((s==='party'||s==='fest')&&typeof P!=='undefined'&&P&&P.gig&&P.gig.n)extra=': '+a11yPlain(P.gig.n);
 return base+extra}catch(e){return LL('Peli','Game')}}
let a11yCvLast='';
function a11yCvSync(){try{const t=a11yCvLabel();if(t===a11yCvLast)return t;a11yCvLast=t;const c=$('cv');if(c&&c.setAttribute){c.setAttribute('role','img');c.setAttribute('aria-label',t);c.setAttribute('aria-describedby','help')}return t}catch(e){return''}}
let a11yCvT=0;
// Yhteinen pikselikehys, myös taukovalikossa ja kapealla näytöllä.
addCss(`
:root{--bg:#0e0a1e;--panel:#1b1530;--line:#51416d;--txt:#fff3dc;--dim:#bfb5d8;--g:#9ff785;--b:#73d8ff;--o:#ffca73}
body{background-color:#0e0a1e;background-image:linear-gradient(135deg,#15102a 25%,transparent 25%,transparent 75%,#15102a 75%),linear-gradient(135deg,#15102a 25%,#110d22 25%,#110d22 75%,#15102a 75%);background-size:28px 28px;background-position:0 0,14px 14px}
#cv,#dlg img.kv,.me-title img{image-rendering:pixelated;border-radius:0}
#cv{outline:2px solid #473a59;outline-offset:1px}
#me-bg{border:none}
#me-ov.me-ttl{background:linear-gradient(#05031d11,#08051e1a 65%,#08031838)}
#me-ov .me-v-title{max-width:780px;padding:2vh 14px 28px;display:flex;flex-direction:column;justify-content:center;min-height:96vh;min-height:96dvh}
#me-ov .me-logo{margin:0 auto 18px;width:100%}
#me-ov .me-title{padding:0;background:none;color:var(--txt);transform:none;filter:none;mix-blend-mode:screen}
.me-title img{display:block;width:min(100%,51vh,520px);margin:auto}
.me-v-title:has(.px-start) .me-title img{width:min(100%,88vh,690px)}
#me-ov .me-sub{color:#fff3d4;text-shadow:0 2px #100920,1px 0 4px #100920;font-size:clamp(14px,2.1vh,18px)}
#me-ov .me-menu,#dlg,.me-box:not(.me-v-title),#panel .panel,.me-box .panel,.me-ach,.me-box button,.stat,.me-ib,#dlg button,#panel button:not(.cell),#app select,#me-ov select,#me-ov input[type=text],.me-cr,.me-cc,.me-toast,.me-i,.me-jg,.me-tab,#app .panel{border-radius:2px}
#me-ov .me-box:not(.me-v-title),body #dlg{background:#140d28;border:15px solid #473060;border-image:url("${pxUrl(8)}") 38 38 38 38 / 24px / 3px stretch;box-shadow:0 14px 55px #060211ba}
#me-ov .me-box:not(.me-v-title){margin:clamp(8px,4vh,36px) auto;padding:18px;width:calc(100% - 16px)}
#dlg h3{background:#140d28;color:var(--g)}
#me-ov .me-menu{width:100%;gap:8px}
#me-ov .me-v-title .me-menu:not(.px-start){max-width:630px;grid-template-columns:repeat(2,minmax(0,1fr))}
.me-v-title .me-menu:not(.me-pari)>button[data-a=continue],.me-v-title .me-menu:not(.me-pari)>button:last-child:nth-child(even),.me-v-title .me-pari>button:last-child:nth-child(odd){grid-column:1/-1}
#me-ov .me-menu>button,body #dlg button,.me-box button:not(.cr-sw),#me-btns button{background:#251c40;color:#fff4dc;border:2px solid #675589;box-shadow:inset 0 2px #42345e,inset 0 -3px #140d28,0 2px #0e0820;animation:none;transition:none;min-width:0}
#me-ov .me-menu>button{padding:9px 13px;gap:6px;min-height:52px;backdrop-filter:none}
#me-ov .me-menu button small{color:#c7c1de;padding-left:34px}
#me-ov .me-menu>button.main,.me-box button.main,body #dlg button.main,.me-box button.sel{background:#183d37;border-color:#94ea77;box-shadow:inset 0 2px #467353,inset 0 -3px #102420,0 2px #0e0820;color:#e4ffbd}
#me-ov .me-menu>button:hover:enabled,body #dlg button:hover:enabled,.me-box button:not(.cr-sw):hover:enabled{background:#432457;border-color:#e48cff;transform:none}
body #dlg button:disabled{opacity:1;filter:none;background:#211c34;color:#d4cbdf;border-color:#554969;box-shadow:inset 0 -2px #151124}
body #dlg button:disabled small{color:#c3b9d5}
body #dlg button:disabled .k{background:#463c60;color:#ebe4f5}
#dlg .dlg-state{display:inline-block;margin-left:.5em;padding:2px 6px;font-size:12px;line-height:1.35;color:#ffdd97;background:#442d29;border-left:3px solid currentColor;vertical-align:middle}
#dlg .dlg-state.met{color:#bcf5c2;background:#163730}
body.me-cvd #dlg .dlg-state{color:#ffeb9e;background:#302538}
body.me-cvd #dlg .dlg-state.met{color:#bceaff;background:#162d43}
#me-ov{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
body.mob #me-hint{left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));max-height:42dvh;overflow:auto}
body.mob.mb-land #me-hint{left:calc(118px + env(safe-area-inset-left));right:calc(92px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom))}
#me-toasts .me-toast>div{min-width:0;overflow-wrap:anywhere}
#me-ov .px-start button{font-family:var(--fd);font-size:18px;text-align:center;justify-content:center;padding:16px}
#me-ov .px-start button small{padding:0;color:#e2efd2}
#me-ov .me-menu button[data-n]::before{display:none}
.me-v-title .me-vers{color:#e6d9fc;text-shadow:1px 1px 3px black}
#hud .stat{background:#1b1730;box-shadow:inset 0 -2px #110c24;border-color:#463961}
#hud .stat.st-en{display:block;height:auto;margin-top:0}
#hud .stat b{font-size:14px}
#dlg h3{margin-bottom:10px}
#me-ov .me-title{mix-blend-mode:normal}
#me-ov .me-v-title .me-logo,#me-ov .me-v-title .me-menu{min-width:0;max-width:100%}
#me-ov .me-v-title .px-start{max-width:360px}
#me-ov .me-title img{max-width:100%;height:auto}
@media(min-width:850px){body:not(.mob) #hud .stats{grid-template-columns:repeat(6,1fr) 1.55fr 1fr}}
@media(max-width:580px){#me-ov .me-sub::before,#me-ov .me-sub::after{display:none}}
#hud .stat .bar{border-radius:0;height:5px}
#hud .stat .bar i{background-image:repeating-linear-gradient(90deg,transparent 0 7px,#140d2859 7px 8px)}
#hud .st-en .si,#hud .st-mo .si,#hud .st-tr .si,#hud .st-fa .si{display:inline-block;background-image:url("${pxUrl(9)}");background-size:156.8px 74.4px;width:17px;height:18px;vertical-align:middle;image-rendering:pixelated;color:transparent;font-size:0}
#hud .stat .si svg{max-width:100%}
#hud :is(.st-en,.st-mo,.st-tr,.st-fa) .si svg{display:none}
#hud .st-en .si{background-position:-5px -54px}
#hud .st-mo .si{background-position:-57px -54px}
#hud .st-tr .si{background-position:-83px -54px}
#hud .st-fa .si{background-position:-108px -54px}
@media(max-width:580px){
 body:not(.mob) #app h1{font-size:clamp(12px,calc((100vw - 212px) / 10),22px);line-height:36px;letter-spacing:0}
 body:not(.mob) #hud .stats{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 body:not(.mob) #hud .stat{padding:4px;font-size:12px;overflow-wrap:anywhere}
 body:not(.mob) #hud .stat b{font-size:13px}
 #me-ov .me-v-title .me-menu:not(.px-start){grid-template-columns:1fr}
 #me-ov .me-box:not(.me-v-title){padding:9px;border-width:11px;border-image-width:17px}
 body #dlg{border-width:10px;border-image-width:17px}
}
@media(max-height:500px){
 #me-ov .me-logo{margin-bottom:10px}
 .me-v-title:has(.px-start) .me-title img{width:min(100%,80vh)}
 #me-ov .me-box:not(.me-v-title){padding:8px;margin:6px auto}
}
`);
on('screen',()=>{a11yCvSync()});
on('hud',()=>{a11yCvSync()});
on('frame',dt=>{a11yCvT+=dt;if(a11yCvT>.6){a11yCvT=0;a11yCvSync()}});

// ---------- K74: valikoiden ulkoasu ----------
// Tumma lasi, revontulireuna ja pyöreät napit. Kumoaa aiemman puisen kuvakehyksen kaikissa ikkunoissa ja dialogeissa.
addCss(`
:root{--aur:linear-gradient(115deg,#38f5b0,#3fb8ff 28%,#9a6bff 55%,#ff5fc0 78%,#ffc45a);--gls:linear-gradient(165deg,#291a55f0,#150f36f2 55%,#0d1c38f4)}
#me-ov .me-box:not(.me-v-title),body #dlg{background:var(--gls) padding-box,var(--aur) border-box;border:2px solid transparent;border-image:none;border-radius:22px;box-shadow:0 0 34px #7a5cff38,0 18px 60px #04020fc4}
#me-ov .me-box:not(.me-v-title){padding:22px 20px 20px}
body #dlg h3{top:calc(-1*var(--dp));background:#2a1d5c;border-radius:20px 20px 0 0;margin:calc(-1*var(--dp)) calc(-1*var(--dp)) 10px;padding:var(--dp) var(--dp) 8px;color:#fff0c4;border-bottom:1px solid #b69cff40;text-shadow:0 0 16px #ffb84a59}
#me-ov .me-menu>button,body #dlg button,.me-box button:not(.cr-sw),#me-btns button{border-radius:14px;border:1px solid #a58cff66;background:linear-gradient(180deg,#4a3a8ac7,#2a1f5ccc);box-shadow:inset 0 1px #ffffff2e,0 3px 10px #06031a80;color:#fff8ea;transition:background .14s,border-color .14s,box-shadow .14s,transform .14s}
#me-ov .me-menu>button:hover:enabled,body #dlg button:hover:enabled,.me-box button:not(.cr-sw):hover:enabled,#me-btns button:hover{background:linear-gradient(180deg,#6a4fbfdb,#40308ae0);border-color:#ffd98a;box-shadow:inset 0 1px #ffffff40,0 0 18px #ff8ad64d,0 4px 14px #06031a99}
#me-ov .me-menu>button:active:enabled,body #dlg button:active:enabled{transform:translateY(1px)}
#me-ov button:focus-visible,body #dlg button:focus-visible{outline:3px solid #ffe08a;outline-offset:2px}
#me-ov .me-menu>button.main,.me-box button.main,body #dlg button.main,.me-box button.sel{background:linear-gradient(180deg,#2fa878e6,#17665feb);border-color:#8dffc0;color:#f4ffe6;box-shadow:inset 0 1px #ffffff59,0 0 22px #38f5b04d,0 4px 14px #06031a99}
#me-ov .me-menu>button.main:hover:enabled,.me-box button.main:hover:enabled{background:linear-gradient(180deg,#3fc890f0,#1f8276f2);border-color:#ffe9a0}
#me-ov .me-menu>button:disabled{opacity:.62}
body #dlg button:disabled{background:#1d1738c9;border-color:#6a5c9466;box-shadow:none}
#me-ov .me-menu button small{color:#d6cdf2}
.me-i,.me-si{border-radius:10px!important;background:linear-gradient(160deg,#7dffc82e,#9a6bff3d);box-shadow:inset 0 0 0 1px #ffffff1f}
#me-ov .px-start button{border-radius:999px;font-size:20px;padding:17px 26px;animation:ttl-glow 2.4s ease-in-out infinite}
@keyframes ttl-glow{50%{box-shadow:inset 0 1px #ffffff59,0 0 44px #38f5b099,0 4px 14px #06031a99}}
body.me-rfx #me-ov .px-start button{animation:none}
#me-ov .me-sub{text-shadow:0 1px 8px #0a0626,0 0 3px #0a0626}
.me-sr,.me-slot,.me-ach,.me-jg,.me-cr,.me-cc,#me-graph{border-radius:14px!important;background:#ffffff0d;border-color:#a58cff3d}
.me-ach.on{border-color:#6affb0;background:#38f5b01a}
.me-tab,#me-ov select,#me-ov input[type=text],#me-io{border-radius:12px!important;border-color:#a58cff66}
.me-toast{border-radius:16px!important;background:var(--gls) padding-box,var(--aur) border-box;border:1px solid transparent}
#panel .panel,.me-box .panel,#app .panel{border-radius:16px}
#panel button:not(.cell),#app select{border-radius:10px}
#hud .stat{border-radius:12px;background:linear-gradient(180deg,#2c2258,#181236);border-color:#8f78d04d;box-shadow:inset 0 1px #ffffff17}
#hud .stat .bar{border-radius:5px;overflow:hidden}
#me-btns button{border-radius:12px}
@media(max-width:580px){#me-ov .me-box:not(.me-v-title){padding:14px 12px;border-width:2px}body #dlg{border-width:2px;border-radius:18px}}
`/*nimi*/);
