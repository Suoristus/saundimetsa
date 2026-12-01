// turkki.js – Turkin vuoristokeikka (kierros 9): matkailuautoretki, möhnän työntö, eksynyt tähtiyö, maastoauto, kolmiolava, vuohet ja EHON-kaikupaketti. Latautuu henki.js:n jälkeen.
// Tila: S.tk={inv,call,ehon,trips,yr,done,push,calm,ride,goat,trip}. trip on käynnissä oleva reissu (tallentuu, jatkuu latauksessa):
//   {ph,mode,ob,sp,agit,wk,gn,mood,broke,nib,dmg,fs,inParty,pay,gain,r1}. Vaiheet ph: drive → night → rescue → gig1 → day2 → follow → gig2 → end.
// Julkiset: tkVisible(), tkTravel(). Tapahtuma: emit('turkki',{what:'start'|'gig'|'ehon'|'end'}). Party.js kutsuu tkStageDraw() Turkin kolmiolavan piirtoon.
const TK_FLY=380,TK_PH=['drive','night','rescue','gig1','day2','follow','gig2','end'],TK_SX=500;
let TK_G=null;
const tkS=()=>{if(!S.tk||typeof S.tk!=='object')S.tk={};return S.tk};
const tkT=()=>S&&S.tk&&S.tk.trip||null;
const tkCalm=()=>typeof SETTINGS!=='undefined'&&!!SETTINGS&&!!SETTINGS.reduceFx;
const tkYr=()=>Math.floor((S.week-1)/48);
const tkLim=(v,a,b)=>Math.max(a,Math.min(b,v));
const tkSay=(title,text,opts,por)=>{const d={title,text,opts};if(por)d.por=por;openDlg(d)};
const tkOk=(title,text,fn,por)=>tkSay(title,text,[{t:LL('Jatka','Continue'),fn}],por);
const tkSafe=(f)=>{try{return f()}catch(e){return 0}};

on('load',()=>{const k=tkS();
 for(const n of['inv','call','ehon','trips','done','push','calm','ride','goat'])if(typeof k[n]!=='number'||!isFinite(k[n]))k[n]=0;
 if(typeof k.yr!=='number'||!isFinite(k.yr))k.yr=-1;
 if(!k.trip||typeof k.trip!=='object')k.trip=null;
 else{const T=k.trip;if(!TK_PH.includes(T.ph))T.ph='drive';if(!['full','again','lite'].includes(T.mode))T.mode='full';
  for(const n of['ob','sp','agit','wk','gn','mood','broke','nib','dmg','fs','pay','gain'])if(!(T[n]>=0)||!isFinite(T[n]))T[n]=0;T.inParty=0;if(T.gb&&typeof T.gb==='object')T.gb={b:Math.max(0,Math.min(3,Math.round(+T.gb.b)||0)),n:Math.max(0,Math.min(12,Math.round(+T.gb.n)||0))};else delete T.gb}
 TK_G=null});

// ---------- Saavutukset ----------
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'tk_push',e:'⚫',n:LL('Möhnänpuskija','Sludge Pusher'),d:LL('Työnnä matkailuauto ylös mustasta möhnästä.','Push the camper van up out of the black sludge.'),t:'s',c:()=>!!S.tk?.push},
 {id:'tk_stars',e:'🌌',n:LL('Tähtien alla','Under the Stars'),d:LL('Auta ystävä rauhallisesti läpi tähtiyön.','Calmly help a friend through the starry night.'),t:'s',c:()=>!!S.tk?.calm},
 {id:'tk_ride',e:'🤣',n:LL('Naurukyyti','Laughing Ride'),d:LL('Ahtaudu maastoautoon ja naura koko matka.','Squeeze into the off-road car and laugh the whole way.'),t:'s',c:()=>!!S.tk?.ride},
 {id:'tk_goat',e:'🐐',n:LL('Vuohikuiskaaja','Goat Whisperer'),d:LL('Rauhoita pukki ja vuohilauma pilaamatta kaikkea.','Calm the billy goat and the herd of goats without ruining everything.'),t:'s',c:()=>!!S.tk?.goat},
 {id:'tk_ehon',e:'🕊️',n:'EHON',d:LL('Ota vastaan muinaisen kerjäläisen kaikupaketti.','Accept the ancient beggar\'s echo pack.'),t:'s',h:1,c:()=>!!S.tk?.ehon}]);

// ---------- Kutsu ja näkyvyys ----------
// Kun skenemaine on vähintään 55 ja Muuk 313 on hankittu, Turkista tulee kerran keikkakutsu (puhelu seuraavalla kartalle paluulla).
on('week',()=>{if(!S||!S.ia)return;const k=tkS();
 // vihje: Muuk 313 saatu mutta maine ei vielä riitä → kerran skenehuhu Turkin vuoristobileistä
 if(!k.inv&&!k.hint&&S.ia.muuk&&(S.rep||0)>=35&&(S.rep||0)<55){k.hint=1;log('ev',LL('🗞️ Skenehuhu: Turkin vuorilla Kolmio-kollektiivi järjestää syksyisin tähtitaivasbileet kolmion muotoisella lavalla. Sinne kutsutaan kuulemma vain artisteja, joiden maine on kiirinyt kauas (maine 55+).','🗞️ Scene rumour: up in the Turkish mountains, Kolmio-kollektiivi throws starry-sky parties on a triangle-shaped stage every autumn. Word is they only invite artists whose fame has travelled far (fame 55+).'))}
 if(!k.inv&&S.ia.muuk&&(S.rep||0)>=55){k.inv=1;k.call=1;
 log('good',LL('📞 Turkista tuli keikkakutsu: Kolmio-kollektiivi haluaa sinut vuoristoon soittamaan kaksi yötä. Lennot hoituvat matkatoimistosta.','📞 A gig invitation arrived from Turkey: Kolmio-kollektiivi wants you to play two nights in the mountains. Flights are arranged through the travel agency.'))}});
const tkVisible=()=>!!(S&&S.tk&&S.tk.inv&&S.ia&&S.ia.muuk);
function tkCall(){const k=tkS(),a=caSeason()===2;
 tkSay(LL('📞 Liekki soittaa','📞 Liekki Calls'),LL('"Kuuntele nyt, tämä on hyvä. Turkista soitti Kolmio-kollektiivi. Heillä on vuoristokylän yläpuolella pieni kolmion muotoinen lava ja kaksi yötä tähtibileitä. He ovat kuulleet sinusta ja haluavat sinut vieraaksi." Liekki naurahtaa. "Tähtitaivas on kuulemma niin kirkas, että siitä kuuluu sihinää."<br><br>"Bileet ovat syksyllä','"Listen, this is good. Kolmio-kollektiivi called from Turkey. They have a small triangle-shaped stage above a mountain village and two nights of star parties. They have heard about you and want you as a guest." Liekki chuckles. "Apparently the starry sky is so bright you can hear it hiss."<br><br>"The party is in autumn')+(a?LL(', eli nyt',', so right now'):'')+LL('. Matkatoimiston Marjatta järjestää lennot (','. Marjatta at the travel agency arranges the flights (')+TK_FLY+LL(' €). Kaverit Tepi, Nelli ja Jope kantavat kaiuttimet, jos pyydät heidät mukaan. Ota hyvät kengät ja vara-akku, sillä siellä ei välttämättä ole kenttää."',' €). Your friends Tepi, Nelli and Jope will carry the speakers if you ask them along. Bring good shoes and a spare battery, because there might not be any signal there."'),
  [{t:LL('Kuulostaa upealta!','Sounds amazing!')},{t:LL('Mietin asiaa','I\'ll think about it')}],'liekki');k.call=0}
on('frame',()=>{if(!S||!S.tk)return;const T=tkT();
 if(S.tk.call&&!dlg&&!P&&screen==='world'&&!T&&!(S.ia&&S.ia.trip)&&!(typeof meView!=='undefined'&&meView)&&!(typeof woMg!=='undefined'&&woMg)){S.tk.call=0;tkCall();return}
 if(!T||dlg||P||T.inParty)return;if(screen==='world')setScreen('turkki')});

// ---------- Matka: matkatoimiston rivi ----------
function tkTravel(){const k=tkS();
 if(tkT())return setScreen('turkki');
 if(S.ia&&S.ia.trip)return tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),LL('Olet jo toisella reissulla. Palaa ensin kotiin.','You are already on another trip. Go home first.'),[CLOSE]);
 const s=caSeason(),pos=((S.week-1)%48)+1,M=LL('Matkatoimiston Marjatta ','Marjatta at the travel agency ');
 if(s!==2)return tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),M+(s===0?LL('selaa vuoristokylän esitettä: "Keväällä rinteillä on vielä lunta, ja tie on kiinni. Kolmio-kollektiivin bileet ovat syksyllä. Tule silloin."','browses the mountain village brochure: "In spring there is still snow on the slopes, and the road is closed. Kolmio-kollektiivi\'s parties are in autumn. Come then."'):s===1?LL('kopauttaa lippua kämmeneen: "Kesällä sinun paikkasi on kotona, sillä festarikausi on käynnissä. Kolmio-kollektiivi odottaa sinua vasta syksyllä, kun yöt tummuvat ja tähdet tulevat esiin."','taps a ticket against her palm: "In summer your place is at home, because festival season is on. Kolmio-kollektiivi is only expecting you in autumn, when the nights darken and the stars come out."'):LL('vilkaisee ikkunasta lumisadetta: "Talvella vuoristotiet ovat lumen alla, eikä matkailuautolla pääse minnekään. Syksy on oikea aika."','glances at the snowfall outside the window: "In winter the mountain roads are buried in snow and a camper van won\'t get anywhere. Autumn is the right time."')),[CLOSE]);
 if(k.yr===tkYr()&&k.trips>0)return tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),M+LL('kääntää kalenterin sivua: "Olet jo käynyt Turkissa tänä syksynä. Kolmio-kollektiivi kutsuu sinut uudestaan ensi syksynä."','turns a page of the calendar: "You have already been to Turkey this autumn. Kolmio-kollektiivi will invite you again next autumn."'),[CLOSE]);
 if(pos>34)return tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),M+LL('laskee viikkoja: "Syksy alkaa olla lopussa, ja reissu vie kaksi viikkoa. Odotetaan ensi syksyä."','counts the weeks: "Autumn is almost over, and the trip takes two weeks. Let\'s wait for next autumn."'),[CLOSE]);
 if((S.offers||[]).some(o=>o&&o.acc&&o.w<=S.week+3))return tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),M+LL('naputtaa kalenteria: "Sinulla on sovittu keikka lähiviikoilla. Hoida se ensin ja tule sitten takaisin."','taps the calendar: "You have a gig booked in the coming weeks. Deal with that first and then come back."'),[CLOSE]);
 const why=!S.tracks.length?LL('tarvitset ainakin yhden biisin','you need at least one track'):S.money<TK_FLY?LL('raha ei riitä lentoihin','not enough money for the flights'):S.energy<30?LL('energiaa tarvitaan 30+','energy 30+ needed'):'';
 const mode=k.ehon?'lite':k.trips>0?'again':'full';
 tkSay(LL('🏔️ Turkin tähtivuoret','🏔️ Turkey\'s Star Mountains'),mode==='full'?LL('Kolmio-kollektiivi on varannut sinulle ja kavereille matkailuauton, jolla ajetaan lentokentältä vuoristoon. Perillä odottavat pieni kolmiolava, tähtitaivas ja kaksi yötä bileitä. Matka vie kaksi viikkoa. Tie on pitkä ja ilta tummenee helposti.','Kolmio-kollektiivi has booked a camper van for you and your friends to drive from the airport to the mountains. Waiting at the end are a small triangle stage, a starry sky and two nights of partying. The trip takes two weeks. The road is long and the evening darkens easily.'):LL('Kolmio-kollektiivi kutsuu sinut uudelleen. Tällä kertaa järjestäjät noutavat teidät itse lentokentältä, joten tie sujuu.','Kolmio-kollektiivi invites you again. This time the organizers pick you up from the airport themselves, so the journey goes smoothly.')+(mode==='lite'?LL(' Soitat kaksi iltaa, ja vuohet ovat tällä kertaa laitumella.',' You play two evenings, and the goats are out at pasture this time.'):'')+LL(' Reissu vie kaksi viikkoa.',' The trip takes two weeks.'),
  [{t:LL('Osta lennot ja lähde','Buy the flights and go'),sub:why||TK_FLY+LL(' € · −10 energiaa · kaksi viikkoa',' € · −10 energy · two weeks'),dis:!!why,fn:tkStart},{t:LL('Ei vielä','Not yet')}])}
function tkStart(){tkSfx('paperS',.8);const k=tkS(),mode=k.ehon?'lite':k.trips>0?'again':'full';
 S.money-=TK_FLY;S.energy=cl(S.energy-10);k.trips++;k.yr=tkYr();
 k.trip={ph:mode==='full'?'drive':'rescue',mode,ob:0,sp:0,agit:0,wk:0,gn:0,mood:0,broke:0,nib:0,dmg:0,fs:0,inParty:0,pay:0,gain:0,r1:null,intro:1};
 try{ulDiary('tk',LL(ulArt()+' lensi Turkin vuorille'+(k.trips>1?' ('+k.trips+'. kerta)':'')+', lennot '+TK_FLY+' €.',ulArt()+' flew to the Turkish mountains'+(k.trips>1?' (trip no. '+k.trips+')':'')+', flights '+TK_FLY+' €.'))}catch(e){}
 log('',LL('✈ Lensit Turkkiin. Lennot −','✈ You flew to Turkey. Flights −')+TK_FLY+' €.');emit('turkki',{what:'start',mode});save();
 {const go=()=>setScreen('turkki');if(typeof ulFlightTo==='function')ulFlightTo('tk','tk',LL('Turkki','Turkey'),go);else go()}}

// ---------- Vaiheiden ohjaus ----------
function tkResume(){const T=tkT();if(!T||dlg||TK_G||P)return;
 const f={drive:tkDrive,night:tkNight,rescue:tkRescue,gig1:tkGig1,day2:tkDay2,follow:tkFollow,gig2:tkGig2,end:tkEnd}[T.ph];if(f)f();else{T.ph='drive';tkDrive()}}
on('screen',s=>{if(s==='turkki')tkResume()});
const tkNext=ph=>{const T=tkT();if(!T)return;T.ph=ph;TK_G=null;save();tkResume()};

// ---------- 1) Tie: kolme estettä ----------
function tkDrive(){const T=tkT();
 if(T.intro){T.intro=0;return tkOk(LL('✈️ Turkki','✈️ Turkey'),LL('Kone laskeutuu iltapäivällä, ja ilma tuoksuu paahdetulle leivälle, hiekalle ja bensalle. Mukanasi ovat ystäväsi <b>Tepi</b> sekä Nelli ja Jope, jotka lupasivat kantaa kaiuttimia ja nauraa kaikelle. Kolmio-kollektiivin järjestäjät ovat vuokranneet teille kermanvärisen matkailuauton, jonka kylkeen joku on maalannut nimen <b>Kaiku</b>. Kartassa on punainen rasti: kolmiolava vuoristokylän yläpuolella. Matka on pitkä, ja ilta tummenee jo.','The plane lands in the afternoon, and the air smells of toasted bread, sand and gasoline. With you are your friends <b>Tepi</b>, Nelli and Jope, who promised to carry speakers and laugh at everything. The organizers from Kolmio-kollektiivi have rented you a cream-colored camper van with the name <b>Kaiku</b> painted on its side. There is a red cross on the map: the triangle stage above the mountain village. The journey is long, and evening is already falling.'),()=>tkDrive())}
 const o=T.ob|0;
 if(o===0)return tkSay(LL('🪨 Kivivyöry','🪨 Rockslide'),LL('Serpentiinitie kapenee, ja rinteeltä alkaa rapista kiviä. Ennen kuin ehdit jarruttaa, tien poikki on kasa lohkareita. Nelli kurkistaa ikkunasta: "'+ulCall()+', onko tuo tie vai taidenäyttely?"','The serpentine road narrows, and stones start crumbling from the slope. Before you can brake, there is a pile of boulders across the road. Nelli peeks out of the window: "'+ulCall()+', is that a road or an art exhibition?"'),[
  {t:LL('Raivaa kivet käsin','Clear the rocks by hand'),sub:LL('−8 energiaa · porukan yhteishenki nousee','−8 energy · team spirit rises'),fn:()=>{S.energy=cl(S.energy-8);T.mood++;tkOk(LL('🪨 Yhteistyötä','🪨 Teamwork'),LL('Kannatte kivet tien reunalle ketjussa, ja Jope pitää tahtia huutamalla: "Yks, kaks, kolme!" Kädet hiertyvät, mutta tie aukeaa ja kaikkia naurattaa.','You carry the rocks to the roadside in a chain, and Jope keeps the pace by shouting: "One, two, three!" Hands get scraped, but the road opens up and everyone is laughing.'),tkOb)}},
  {t:LL('Ajele varovasti reunaa pitkin','Drive carefully along the edge'),sub:LL('ei vaivaa · auton kylkeen tulee naarmu','no effort · the side of the car gets a scratch'),fn:()=>{T.dmg++;tkOk(LL('🪨 Kapeaa','🪨 Tight Squeeze'),LL('Vasen pyörä kulkee rotkon reunalla, ja oikea kylki raapii kallioseinää. Ääni on kuin joku vetäisi veistä peltipurkin läpi. Pääsette ohi, mutta Kaikuun jää kauniit raidat.','The left wheel rolls along the edge of the gorge, and the right side scrapes the rock wall. The sound is like someone dragging a knife through a tin can. You get past, but Kaiku is left with some beautiful stripes.'),tkOb)}},
  {t:LL('Pysäytä ohi ajava traktori','Flag down a passing tractor'),sub:LL('−20 € · kuski raivaa kivet','−20 € · the driver clears the rocks'),dis:S.money<20,fn:()=>{S.money-=20;tkOk(LL('🪨 Traktori','🪨 Tractor'),LL('Hymyilevä ukko pysäyttää traktorin, katsoo kiviä ja nostaa ne kauhalla sivuun kuin keksejä. Hän ottaa vastaan 20 € ja lupaa, ettei vuori kiukuttele enää tänään. Kuulostaa lupaukselta, jonka vuori ehkä rikkoo.','A smiling old man stops his tractor, looks at the rocks and lifts them aside with the bucket like cookies. He accepts 20 € and promises the mountain won\'t act up anymore today. That sounds like a promise the mountain might break.'),tkOb)}}]);
 if(o===1)return tkSay(LL('⚫ Musta möhnä','⚫ Black Sludge'),LL('Tien pinta muuttuu äkkiä mustaksi ja kiiltäväksi. Joku on levittänyt tielle paksun kerroksen tahmeaa möhnää, jotta tie ei pölyäisi. Kaiku ajaa siihen, pyörät alkavat sutia, ja auto pysähtyy kuin liimaan. Moottori ulvoo, mutta mikään ei liiku.<br><br>Ei auta muu kuin ulos ja työntämään.<br><small>Hakkaa E / välilyöntiä tai napauta ruutua, kun merkki on vihreällä alueella. Auto valuu takaisin, jos lopetat.</small>','The road surface suddenly turns black and shiny. Someone has spread a thick layer of sticky sludge on the road to keep the dust down. Kaiku drives into it, the wheels start spinning, and the van stops as if glued. The engine howls, but nothing moves.<br><br>There is nothing to do but get out and push.<br><small>Hammer E / space or tap the screen when the marker is in the green zone. The van slides back if you stop.</small>'),[{t:LL('Työnnetään!','Let\'s push!'),fn:tkPushStart}]);
 return tkSay(LL('🐑 Lammaslauma','🐑 Flock of Sheep'),LL('Mutkan takaa tulee vastaan ruskeita ja valkoisia lampaita, joita on aivan liikaa. Tie on täynnä villaa, ja keskellä seisoo paimen-ukko sauvaan nojaten. Hän katsoo teitä kuin te olisitte se, joka on tiellä.','Around the bend come brown and white sheep, far too many of them. The road is full of wool, and in the middle stands an old shepherd leaning on his staff. He looks at you as if you were the one in the way.'),[
  {t:LL('Odota rauhassa, kun lauma kulkee','Wait calmly while the flock passes'),sub:LL('ei kuluja · porukka rentoutuu','no cost · the crew relaxes'),fn:()=>{T.mood++;tkOk(LL('🐑 Villavirta','🐑 River of Wool'),LL('Sammutat moottorin ja kuuntelet kellojen kilinää. Lampaat valuvat auton ohi, ja yksi jää hetkeksi tuijottamaan sinua ikkunasta. Tepi huokaisee: "Tää on jo parasta, '+ulCall()+'."','You turn off the engine and listen to the jingling of bells. The sheep flow past the van, and one stays for a moment to stare at you through the window. Tepi sighs: "This is already the best, '+ulCall()+'."'),tkOb)}},
  {t:LL('Osta paimenelta juustoa ja kysy tietä','Buy cheese from the shepherd and ask for directions'),sub:LL('−12 € · energiaa +4','−12 € · energy +4'),dis:S.money<12,fn:()=>{S.money-=12;S.energy=cl(S.energy+4);T.mood++;tkOk(LL('🧀 Juustoa ja ohjeita','🧀 Cheese and Directions'),LL('Paimen myy suolaista, kovaa juustoa ja neuvoo: "Kolmannen kiven jälkeen vasemmalle, sitten suoraan, kunnes on pimeää." Neuvo kuulostaa epäilyttävän tarkalta. Juusto on silti hyvää.','The shepherd sells salty, hard cheese and advises: "After the third rock go left, then straight until it\'s dark." The advice sounds suspiciously precise. The cheese is good anyway.'),tkOb)}},
  {t:LL('Soita torvea','Honk the horn'),sub:LL('lampaat säikähtävät · tunnelma kärsii','the sheep get spooked · the mood suffers'),fn:()=>{T.mood--;T.dmg++;tkOk(LL('📯 Torvi','📯 The Horn'),LL('Torvi kajahtaa vuoristossa, ja koko lauma säntää eri suuntiin. Paimen heiluttaa sauvaa ja huutaa jotain, mitä ette ymmärrä. Yksi lammas hyppää Kaiun konepellille, ja siihen jää pieni, sympaattinen kuoppa.','The horn blares across the mountains, and the whole flock scatters in different directions. The shepherd waves his staff and shouts something you can\'t understand. One sheep jumps onto Kaiku\'s hood, leaving a small, endearing dent.'),tkOb)}}])}
function tkOb(){const T=tkT();T.ob=(T.ob|0)+1;save();if(T.ob>=3){T.sp=0;return tkNext('night')}tkDrive()}

// Möhnän työntö: rytmiminipeli
function tkPushStart(){tkSfx('machine',.8);TK_G={k:'push',pos:0,t:0,streak:0,fl:0,parts:[],msg:'',msgT:0,rate:.07,vx:190}}
// kierros 13: leveämpi vihreä vyöhyke (aiemmin .62–.95) ja äänipalaute
const TK_PW0=.42,TK_PW1=.99;
const tkSfx=(n,v)=>{try{if(typeof sfx==='function')sfx(n,v)}catch(e){}};
const tkMob=()=>{try{return typeof MB!=='undefined'&&!!MB}catch(e){return false}};
const tkShWin=r=>Math.max(.5,(tkMob()?.62:.7)-Math.min(5,r&&r.miss|0)*.04);
function tkPushHit(){const G=TK_G;if(!G||G.k!=='push')return false;const ph=(G.t%.55)/.55,good=ph>=TK_PW0&&ph<=TK_PW1;
 tkSfx(good?'step':'pop',good?.8:.4);
 if(good){G.streak++;G.pos+=.075+Math.min(.03,G.streak*.006);G.msg=LL('Hyvä!','Good!');G.msgT=.5}else{G.streak=0;G.pos+=.03;G.msg='';G.msgT=0}
 G.fl=.25;if(!tkCalm())for(let i=0;i<6;i++)G.parts.push({x:G.vx-46,y:438,vx:-60-Math.random()*140,vy:-80-Math.random()*100,l:.7,s:2+Math.random()*3});return true}
function tkPushUpd(dt){const G=TK_G;G.t+=dt;if(G.fl>0)G.fl-=dt;if(G.msgT>0)G.msgT-=dt;
 G.pos=Math.max(0,G.pos-G.rate*(G.t>30?.6:1)*dt);G.vx=190+Math.min(1,G.pos)*430;
 if(!tkCalm()&&G.pos<1&&G.parts.length<50&&Math.random()<dt*10)G.parts.push({x:G.vx-46,y:438,vx:-40-Math.random()*120,vy:-60-Math.random()*90,l:.7,s:2+Math.random()*3});
 for(const q of G.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=360*dt;q.l-=dt}G.parts=G.parts.filter(q=>q.l>0);
 if(G.pos>=1)tkPushDone()}
function tkPushDone(){const T=tkT();TK_G=null;tkSfx('uiConfirm',.7);S.tk.push=1;T.mood++;log('good',LL('Työnsit matkailuauton ylös mustasta möhnästä. Kaikki ovat mudassa, mutta nauravat.','You pushed the camper van up out of the black sludge. Everyone is covered in mud, but laughing.'));
 tkOk(LL('⚫ Ylös möhnästä!','⚫ Out of the Sludge!'),LL('Auto hytkähtää, pyörät saavat otteen, ja Kaiku lipuu möhnän reunalle kuin kaakao kupista. Kaikki rojahtavat tienvarteen mustina kuin pikkuhiilet. Nelli näyttää omaa kättään: "Mä olen nyt öljyliitua." Jope kysyy, onko kukaan nähnyt hänen toista kenkäänsä. Se löytyy möhnän keskeltä.','The van jerks, the wheels grip, and Kaiku slides to the edge of the sludge like cocoa out of a cup. Everyone flops down by the roadside, black as little lumps of coal. Nelli looks at her own hand: "I\'m basically an oil pastel now." Jope asks if anyone has seen his other shoe. It turns up in the middle of the sludge.'),tkOb)}

// ---------- 2) Eksytty tähtiyö: neuvontapuzzle ----------
const TK_ADV=[
 {q:LL('"Ne tähdet… ne tulevat alas. Ne katsovat mua. Sydän hakkaa, eikä mulla ole ilmaa. Mä en pysty hengittämään."','"Those stars… they\'re coming down. They\'re watching me. My heart is pounding and I can\'t get any air. I can\'t breathe."'),a:1,
  o:[[LL('"Ei ne ole tulossa mihinkään. Älä hössötä!"','"They aren\'t going anywhere. Don\'t fuss!"'),LL('Tepi vetäytyy taaksepäin ja katsoo sinua kuin et ymmärtäisi mitään. "Ei sulla ole hajuakaan!" Hänen hengityksensä kiihtyy. Kieltäminen ei auta, kun pelko on todellinen. Ensin pitää olla läsnä.','Tepi pulls back and looks at you as if you understood nothing. "You have no idea!" His breathing speeds up. Denial doesn\'t help when the fear is real. First you have to be present.')],
   [LL('"Hengitetään yhdessä. Sisään nenän kautta neljään asti, ulos hitaasti suun kautta. Minä lasken."','"Let\'s breathe together. In through the nose to four, out slowly through the mouth. I\'ll count."')],
   [LL('"Tuijota tähtiä suoraan, niin ne pelkäävät sinua."','"Stare the stars straight in the eye, and they\'ll be scared of you."'),LL('Tepi katsoo ylös ja älähtää. Tähtien tuijottaminen vain tuo ne lähemmäs. Hänen pitäisi saada jotain rauhallista katsottavaa ja hengittää.','Tepi looks up and yelps. Staring at the stars only brings them closer. He should have something calm to look at, and breathe.')]],
  ok:LL('Lasket ääneen ja hengität Tepin kanssa. Kolmannella kierroksella hänen hartiansa laskeutuvat. "Okei… okei. Laske vielä."','You count out loud and breathe along with Tepi. On the third round his shoulders drop. "Okay… okay. Count some more."')},
 {q:LL('"Kuuletko sä ne äänet kallion takaa? Ne puhuvat mulle ja sanovat, että mun pitää lähteä niiden mukaan."','"Can you hear those voices behind the cliff? They\'re talking to me and saying I have to go with them."'),a:2,
  o:[[LL('"Mä en kuule mitään. Sä kuvittelet, eikä siellä ole ketään."','"I don\'t hear anything. You\'re imagining it, there\'s nobody there."'),LL('Tepi tuijottaa sinua loukkaantuneena. "Sä et usko mua." Väittely ei hiljennä ääniä, vaan työntää hänet kauemmas sinusta.','Tepi stares at you, hurt. "You don\'t believe me." Arguing doesn\'t quiet the voices, it only pushes him further away from you.')],
   [LL('"Ne ovat varmaan oikeita ja tärkeitä. Mene vain niiden luo, minä odotan."','"They\'re probably real and important. Just go to them, I\'ll wait."'),LL('Tepi astuu kohti kallion reunaa. Säikähdät: harhojen mukana ei kannata lähteä, ja reuna on jyrkkä. Nyt täytyy pysäyttää hänet lempeästi.','Tepi steps toward the edge of the cliff. You get scared: it isn\'t wise to follow delusions, and the edge is steep. Now you must stop him gently.')],
   [LL('"Uskon, että ne kuulostavat sulle todellisilta, ja se pelottaa. Mä en itse kuule niitä, mutta olen tässä. Ei lähdetä minnekään, vaan pysytään auton lähellä."','"I believe they sound real to you, and that\'s scary. I can\'t hear them myself, but I\'m here. We\'re not going anywhere, we\'ll stay close to the van."')]],
  ok:LL('Tepi vilkaisee kalliota ja sitten sinua. "Sä uskot, että mä pelkään." Hän nyökkää hitaasti. "Okei. Mä en lähde." Äänet eivät häviä kokonaan, mutta ne alkavat tuntua kauempana.','Tepi glances at the cliff and then at you. "You believe that I\'m scared." He nods slowly. "Okay. I\'m not going." The voices don\'t disappear completely, but they start to feel farther away.')},
 {q:LL('"Mä en tiedä missä mä oon. Onko tää oikeasti, vai onko tää joku… Mikä tää on?"','"I don\'t know where I am. Is this real, or is this some… What is this?"'),a:0,
  o:[[LL('"Nimeä viisi asiaa, jotka näet tässä ja nyt. Auto, kivi, omat kengät… mitä näet?"','"Name five things you can see here and now. The van, a rock, your own shoes… what do you see?"')],
   [LL('"Älä mieti sitä. Anna vain virrata, kyllä tämä menee ohi."','"Don\'t think about it. Just let it flow, it will pass."'),LL('Tepi katsoo ympärilleen yhä sekavampana. "Mutta kun mä en voi vain antaa virrata." Hän tarvitsee jotain konkreettista, johon tarttua.','Tepi looks around, even more confused. "But I can\'t just let it flow." He needs something concrete to hold on to.')],
   [LL('"Mietitään yhdessä, onko maailma vain simulaatio."','"Let\'s think together about whether the world is just a simulation."'),LL('Tepi alkaa hengittää nopeammin. Juuri nyt maailman arvoitukset ovat huono aihe. Keksi jotain, mikä tuo hänet takaisin tähän hetkeen.','Tepi starts breathing faster. Right now the mysteries of the world are a bad topic. Come up with something that brings him back to this moment.')]],
  ok:LL('Tepi laskee hitaasti: "Auto. Jopen kenkä. Kivi, jossa on halkeama. Sun… sun hattu. Ja kuu… ei, ei kuuta. Tähdet." Hänen äänensä tasaantuu jokaisella sanalla. "Nämä on oikeita."','Tepi counts slowly: "The van. Jope\'s shoe. A rock with a crack. Your… your hat. And the moon… no, no moon. Stars." His voice steadies with every word. "These are real."')},
 {q:LL('"Mulla on kylmä. Ja jano. Ja mä tärisen."','"I\'m cold. And thirsty. And I\'m shaking."'),a:2,
  o:[[LL('"Haetaan kaikille vielä lisää sitä outoa karkkia, niin ilta jatkuu."','"Let\'s get everyone some more of that weird candy, so the night goes on."'),LL('Ei. Lisää ei tarvita: se pahentaisi oloa, ja Tepin sydän hakkaa jo valmiiksi. Hänelle tarvitaan jotain ihan muuta.','No. More isn\'t needed: it would make things worse, and Tepi\'s heart is already pounding. He needs something else entirely.')],
   [LL('"Mene yksin kävelylle, niin lämpenet."','"Go for a walk by yourself, you\'ll warm up."'),LL('Pimeässä vuoristossa ei kannata kävellä yksin, ja Tepin ei pitäisi olla nyt yksin. Kävely pitäisi tehdä jonkun kanssa tai jättää tekemättä.','It isn\'t wise to walk alone in the dark mountains, and Tepi shouldn\'t be alone right now. A walk should be done with someone or not at all.')],
   [LL('"Peitto hartioille, vettä ja jotain lämmintä juotavaa. Istutaan auton viereen alas."','"A blanket around your shoulders, some water and something warm to drink. Let\'s sit down next to the van."')]],
  ok:LL('Nelli kaivaa autosta villahuovan ja Jope kaataa termospullosta lämmintä teetä. Tepi puristaa mukia molemmin käsin ja juo hitaasti. Hampaat lakkaavat kalisemasta. "Kiitos, että te olette tässä."','Nelli digs a wool blanket out of the van and Jope pours warm tea from a thermos. Tepi grips the mug with both hands and drinks slowly. His teeth stop chattering. "Thanks for being here."')},
 {q:LL('"Entä jos tää ei lopu koskaan? Entä jos mä en palaa takaisin normaaliksi?"','"What if this never ends? What if I never go back to normal?"'),a:0,
  o:[[LL('"Tämä menee ohi. Pysyn tässä vierellä koko yön, ja jos olo ei helpotu, haetaan aamulla apua yhdessä."','"This will pass. I\'ll stay right here beside you all night, and if you don\'t feel better, we\'ll get help together in the morning."')],
   [LL('"Mä menen nukkumaan. Sä pärjäät kyllä itse."','"I\'m going to sleep. You\'ll manage on your own."'),LL('Tepi jää yksin ja pelko palaa. Hän ei halua olla yksin juuri nyt. Läsnäolo on tärkeintä.','Tepi is left alone and the fear returns. He doesn\'t want to be alone right now. Presence matters most.')],
   [LL('"Älä sano noin. Ei kukaan halua kuulla sellaista."','"Don\'t say that. Nobody wants to hear that."'),LL('Tepi vaikenee ja painaa pään alas. Pelkojen hiljentäminen ei auta: ne pitää kuulla ja ottaa vakavasti.','Tepi falls silent and lowers his head. Silencing fears doesn\'t help: they have to be heard and taken seriously.')]],
  ok:LL('Tepi nojaa olkaasi vasten. Hän ei sano mitään pitkään aikaan, mutta hänen hengityksensä on tasainen. "Okei. Pysy tässä." Sinä pysyt.','Tepi leans against your shoulder. He says nothing for a long time, but his breathing is steady. "Okay. Stay here." You stay.')}];
function tkNight(){const T=tkT();TK_G={k:'night'};
 if(!T.sin){T.sin=1;return tkSay(LL('🌌 Eksyksissä','🌌 Lost'),LL('Maisema on muuttunut mustaksi ja loputtomaksi. Tie loppui jonnekin, kartta on väärin päin, eikä kenelläkään ole kenttää. Pysäytät auton hiekkaiselle tasanteelle ja sammutat moottorin. Hiljaisuus on valtava.<br><br>Yläpuolella on koko Linnunrata, niin tiheänä, että se näyttää maitoiselta pilveltä. Nelli ja Jope makaavat auton katolla ja nauravat tähdille. Kaikki ovat todella sidukoissa, ja tähdet tuntuvat tulevan lähemmäs jokaisella hengityksellä.<br><br>Tepi seisoo tasanteen reunalla jäykkänä. Hänen silmänsä ovat suuret, ja hän kuiskaa jotain itsekseen. Hänen olonsa on lähtenyt käsistä, ja hän tarvitsee sinua.','The landscape has turned black and endless. The road ended somewhere, the map is upside down, and nobody has any signal. You stop the van on a sandy plateau and turn off the engine. The silence is enormous.<br><br>Above you is the whole Milky Way, so dense it looks like a milky cloud. Nelli and Jope lie on the roof of the van laughing at the stars. Everyone is really high, and the stars seem to come closer with every breath.<br><br>Tepi stands stiffly at the edge of the plateau. His eyes are wide, and he whispers something to himself. He is overwhelmed, and he needs you.'),[{t:LL('Mene Tepin luo','Go to Tepi'),fn:tkAdv}],'npc:Tepi')}
 tkAdv()}
function tkAdv(){const T=tkT(),i=T.sp|0;if(i>=TK_ADV.length)return tkNightEnd();const d=TK_ADV[i];
 tkSay('🌌 Tepi ('+(i+1)+'/'+TK_ADV.length+')',d.q+LL('<br><small>Millä tavalla autat?</small>','<br><small>How do you help?</small>'),d.o.map((x,j)=>({t:x[0],fn:()=>{if(j===d.a){T.sp=i+1;T.agit=Math.max(0,(T.agit|0)-1);tkOk('🌌 Tepi',d.ok,tkAdv,'npc:Tepi')}else{T.agit=Math.min(6,(T.agit|0)+1);tkSay('🌌 Tepi',x[1],[{t:LL('Yritä uudelleen','Try again'),fn:tkAdv},tkQ()],'npc:Tepi')}}})).concat(tkQ()),'npc:Tepi')}
function tkNightEnd(){const T=tkT();S.tk.calm=1;T.mood+=2;log('good',LL('Autoit Tepin tähtiyön läpi: hengitys, maadoitus ja läsnäolo toimivat.','You helped Tepi through the starry night: breathing, grounding and presence work.'));
 tkOk(LL('🌌 Hiljainen yö','🌌 A Quiet Night'),LL('Tepi on nukahtamaisillaan huovan alla pää auton ovea vasten. Hän vilkaisee vielä taivasta, joka on yhä sama mutta ei enää pelota. "Ne on vain tähtiä", hän mutisee. "Hyviä tähtiä."<br><br>Nelli ja Jope ovat hiljaa ja katsovat sinua vähän kunnioittavasti. Sitten kaukaa kallion takaa alkaa nousta valoa.<br><small>Pelin ulkopuolella: jos joku on oikeasti vaarassa tai ei rauhoitu, soita hätänumeroon 112.</small>','Tepi is about to fall asleep under the blanket, his head against the van door. He glances at the sky once more, still the same but no longer frightening. "They\'re just stars," he mumbles. "Good stars."<br><br>Nelli and Jope are quiet and look at you with a bit of respect. Then light begins to rise from behind the cliff far away.<br><small>Outside the game: if someone is truly in danger or does not calm down, call the emergency number 112.</small>'),()=>tkNext('rescue'),'npc:Tepi')}

// ---------- 3) Maastoauto ja naurukyyti ----------
function tkRescue(){const T=tkT(),full=T.mode==='full';
 if(T.intro){T.intro=0;}
 tkSay(full?LL('🚙 Valoja pimeässä','🚙 Lights in the Dark'):LL('🚙 Kyyti','🚙 The Ride'),full?LL('Kaukaa kallionkulman takaa pilkahtaa valo, sitten toinen. Maa tärisee, ja pimeydestä syöksyy kovaa vauhtia nopea maastoauto, joka sutaisee pölypilvessä aivan viereesi. Ovesta hyppää kaksi hahmoa.<br><br>"Täällä te olette!" huutaa <b>Kerem</b>. "Ette ilmoittaneet mitään, eikä kenelläkään ole kenttää, joten lähdettiin etsimään. Me ollaan Kolmio-kollektiivista. <b>Aylin</b>, ota se kaiutinlaukku! Kaikki kyytiin, nyt heti!"','A light flickers from behind a bend in the rocks far away, then another. The ground trembles, and a fast off-road car comes charging out of the darkness and skids in a cloud of dust right next to you. Two figures jump out of the doors.<br><br>"There you are!" shouts <b>Kerem</b>. "You didn\'t let us know anything, and nobody has any signal, so we came looking. We\'re from Kolmio-kollektiivi. <b>Aylin</b>, grab that speaker bag! Everybody in, right now!"'):LL('Lentokentän ovelta kuuluu tuttu murina: <b>Kerem</b> ja <b>Aylin</b> Kolmio-kollektiivista saapuvat nopealla maastoautolla ja heiluttavat. "Hyppää kyytiin, vuorille ajetaan lyhyempää reittiä! Tällä kertaa ei eksytä!" Koko porukka kavereineen ahtautuu autoon juuri ja juuri.','From the airport door comes a familiar rumble: <b>Kerem</b> and <b>Aylin</b> from Kolmio-kollektiivi arrive in their fast off-road car, waving. "Hop in, we\'re taking a shorter route to the mountains! We won\'t get lost this time!" The whole crew and their friends just barely squeeze into the car.'),
  [{t:LL('Ahtaudu kyytiin','Squeeze in'),fn:()=>{TK_G={k:'cut',id:'rescue',t:0,dur:13}}}],'npc:Kerem')}
function tkRideEnd(){const T=tkT();TK_G=null;S.tk.ride=1;T.mood+=2;
 tkOk(LL('🤣 Naurukyyti','🤣 Laughing Ride'),LL('Maastoauto pomppii kivien yli täydessä lastissa. Kaikki mahtuvat kyytiin juuri ja juuri: kolme takapenkillä, kaksi syleillä ja yksi kaiutinlaukun päällä. Kerem ajaa kuin ei olisi huomista, ja jokaisessa mutkassa joku huutaa. Sitten joku alkaa nauraa, ja sitten kaikki.<br><br>Naurette hysteerisesti koko matkan, kunnes poskilihaksiin sattuu ja Jope hikkailee. Perillä rinteellä hehkuu pieni kolmion muotoinen lava, kuin joku olisi pysäyttänyt tähdenlennon puuhökkeliksi.','The off-road car bounces over rocks with a full load. Everybody fits in just barely: three in the back seat, two in laps and one on top of the speaker bag. Kerem drives like there\'s no tomorrow, and at every bend somebody screams. Then somebody starts laughing, and then everyone does.<br><br>You laugh hysterically the whole way, until your cheek muscles hurt and Jope gets the hiccups. At the end, a small triangle-shaped stage glows on the slope, as if someone had turned a shooting star into a wooden shack.'),()=>tkNext('gig1'),'npc:Kerem')}

// ---------- kierros 12: paluumatkat – Aylin ja kylä tunnistavat sinut (S.tk.trips ≥ 2); kolmannella reissulla kolmio kutsuu kunniavieraaksi (+8 % palkka) ----------
const tkHon=()=>((S&&S.tk&&S.tk.trips)|0)>=3?1.08:1;
function tkRevisit(){const T=tkT(),k=S.tk,n=k.trips|0;if(!T||n<2)return'';if(!T.rv){T.rv=1;S.insp=cl(S.insp+3)}
 return LL('<br><br><small>Aylin on kaivertanut kolmion palkkiin pienen merkin ja nimesi: "'+esc(ulArt())+'". Vuohet tulevat tervehtimään, ja yksi niistä pitää kellon suussaan. (Inspiraatio +3'+(n>=3?', kunniavieras: palkka +8 %':'')+'.)</small>','<br><br><small>Aylin has carved a tiny mark and your name into the beam of the triangle: "'+esc(ulArt())+'". The goats come to say hello, and one of them holds a bell in its mouth. (Inspiration +3'+(n>=3?', guest of honor: pay +8 %':'')+'.)</small>')}
// ---------- 4) Keikka yö 1 ----------
const TK_GIG={n:LL('Kolmiobileet, 1. yö','Triangle Party, Night 1'),fans:0,tr:3,pay:460,gain:340,venue:'turkki',loc:LL('Turkin vuoristo','Turkish Mountains'),abroad:true};
function tkGig1(){const T=tkT(),no=!S.tracks.length;
 tkSay(LL('🔺 Kolmiolava','🔺 The Triangle Stage'),ulPoster(TK_GIG.n,TK_GIG.loc,'tk')+LL('Rinteen reunalla seisoo pieni, kolmion muotoinen puuhökötys, jonka sisällä hehkuu lämmin valo. Rakennetta pitävät pystyssä lyhtyköynnökset ja lujaa tahtoa. Ylhäällä tähtiä on niin paljon, että lava näyttää olevan taivaan sisällä.<br><br><b>Aylin</b> nostaa peukun: "Kaksi yötä, '+ulCall()+'. Ensimmäinen on tänään. Saat vettä, hedelmiä ja kaiken, mitä tarvitset."','At the edge of the slope stands a small triangle-shaped wooden shack with a warm light glowing inside. The structure is held up by lantern vines and sheer willpower. There are so many stars above that the stage seems to be inside the sky.<br><br><b>Aylin</b> gives a thumbs up: "Two nights, '+ulCall()+'. The first one is tonight. You get water, fruit and everything you need."')+tkRevisit(),
  [{t:no?LL('Jammaile ilman biisejä','Jam without tracks'):LL('Soita ensimmäinen ilta','Play the first evening'),sub:no?LL('ei biisejä · lyhyt vapaamuotoinen setti','no tracks · short freeform set'):LL('n. ','approx. ')+TK_GIG.pay+LL(' €, n. ',' €, approx. ')+TK_GIG.gain+LL(' fania · kolmiolava',' fans · triangle stage'),fn:no?tkSimG1:tkGigGo},{t:LL('Kierrä ensin kylänraitilla','Stroll through the village first'),sub:LL('tori, muusikot ja matkamuistot · ei kuluta aikaa','market, musicians and souvenirs · takes no time'),dis:(T.vi|0)>=3,fn:tkVillage}],'npc:Aylin')}
// kierros 11: vuoristokylän tori ja paikalliset muusikot ennen ensimmäistä iltaa (enintään kolme tekoa per reissu)
function tkSvOwn(id){try{return!!(S.ul&&S.ul.sv&&S.ul.sv[id])}catch(e){return false}}
function tkSvGet(id){try{return typeof ulSv==='function'?ulSv(id):false}catch(e){return false}}
function tkVillage(){const T=tkT(),n=T.vi|0;
  tkSay(LL('🏘️ Vuoristokylä','🏘️ The Mountain Village'),LL('Rinteen alla on pieni kylä: kivitaloja, savupiippuja ja tori, jonka kojut on levitetty maahan huovilla. Kaikki ovat jo kuulleet, että lava seisoo. Lapset seuraavat sinua ja huutavat jotain, mikä kuulostaa "bass" tai "bus".','Below the slope lies a little village: stone houses, chimneys and a market whose stalls are spread on the ground on blankets. Everyone has already heard that the stage is up. Children follow you shouting something that sounds like "bass" or "bus".')+(n>=3?LL('<br><small>Olet jo kiertänyt kylän tarpeeksi.</small>','<br><small>You have already walked the village enough.</small>'):''),[
   {t:LL('Osta nazar-silmä','Buy a nazar eye'),sub:LL('8 € · matkamuisto · +3 inspiraatiota','8 € · souvenir · +3 inspiration'),dis:S.money<8||tkSvOwn('tk_nazar')||n>=3,fn:()=>{S.money-=8;T.vi=n+1;tkSvGet('tk_nazar');S.insp=cl(S.insp+3);tkOk(LL('🧿 Nazar','🧿 Nazar'),LL('Myyjä, jolla on kolme silmälasia päällekkäin, kiinnittää sinulle sinisen lasisilmän. "Se katsoo, kun et jaksa." Vuohi vieressä tuijottaa yhtä lailla, nappaa sitten tarjottimelta samanlaisen silmän ja syö sen.','The vendor, wearing three pairs of glasses on top of each other, pins a blue glass eye on you. "It watches when you cannot." A goat nearby stares just as intently, then snatches a similar eye from the tray and eats it.'),tkVillage)}},
   {t:LL('Osta pieni kilim-matto','Buy a little kilim rug'),sub:LL('15 € · matkamuisto · energia +4','15 € · souvenir · energy +4'),dis:S.money<15||tkSvOwn('tk_kilim')||n>=3,fn:()=>{S.money-=15;T.vi=n+1;tkSvGet('tk_kilim');S.energy=cl(S.energy+4);tkOk(LL('🧶 Kilim','🧶 Kilim'),LL('Matossa on kolme kolmiota ja yksi pieni vuohi. "Tämä on teidän lavanne kuviossa", kauppias sanoo, ja alkaa selittää, miksi. Sinä nyökkäät kohteliaasti kolmesti.','The rug has three triangles and one small goat. "This is your stage in pattern form," the vendor says, and begins to explain why. You nod politely three times.'),tkVillage)}},
   {t:LL('Kuuntele ja soita kyläläisten kanssa','Listen and play with the villagers'),sub:LL('+8 inspiraatiota · tunnelma +1 · matkamuisto','+8 inspiration · vibe +1 · souvenir'),dis:n>=3||!!T.vm,fn:()=>{T.vi=n+1;T.vm=1;T.mood=(T.mood|0)+1;S.insp=cl(S.insp+8);try{caXp('soc',2)}catch(e){}tkSvGet('tk_saz');tkOk(LL('🪕 Saz ja pyykkilauta','🪕 Saz and Washboard'),LL('Kolme vanhaa miestä soittaa saz-kielisoitinta ja kaksi nuorta pelaa sille ritilän rytmiä. Sinä lisäät bassolinjan, jota he eivät tunne, ja se sopii. Vanhin pitää peukalon ylhäällä koko kappaleen. Lopuksi hän työntää plektran taskuusi.','Three old men play the saz and two young ones tap a grid rhythm on it. You add a bassline they do not know, and it fits. The eldest keeps his thumb up for the entire song. In the end he slips a plectrum into your pocket.'),tkVillage)}},
   {t:LL('Takaisin lavalle','Back to the stage'),fn:()=>tkGig1()}],'npc:Aylin')}
function tkGigGo(){const T=tkT();T.gn=1;T.inParty=1;emit('turkki',{what:'gig'});startParty('gig',{...TK_GIG},2);if(!P){T.inParty=0;return}P.fiilis=cl(P.fiilis+(T.mood|0)*3)}
function tkSimG1(){const T=tkT(),pay=180,gain=120;S.money+=pay;caFans(gain);caRep(1);T.pay+=pay;T.gain+=gain;T.r1={pay,gain,kind:'set',acc:.4};T.gn=1;log('good',LL('Turkin ensimmäinen ilta: vapaa jammi, +','Turkey\'s first evening: free jam, +')+pay+' €, +'+gain+LL(' fania.',' fans.'));
 tkOk(LL('🔺 Jammi tähtien alla','🔺 Jam Under the Stars'),LL('Ei biisejä, mutta on kolmiolava, kaiuttimet ja hyvä porukka. Soitat vapaasti ja yleisö tanssii mukana. Palkka on pieni, mutta tunnelma on iso.<br><small>+','No tracks, but there is a triangle stage, speakers and a good crowd. You play freely and the audience dances along. The pay is small, but the vibe is big.<br><small>+')+pay+' €, +'+gain+LL(' fania</small>',' fans</small>'),()=>tkNext(T.mode==='lite'?'gig2':'day2'))}
// Keikan jälkeen peli palaa maailmaan: lasketaan tulos ja jatketaan reissua (frame-kuuntelija vie takaisin näkymään)
on('partyEnd',info=>{const T=tkT();if(!T||!T.inParty)return;T.inParty=0;T.wk=(T.wk|0)+1;
 try{ulDiary('tk',LL(ulArt()+' soitti kolmiolavalla ensimmäisen illan'+(info&&info.pay?': +'+Math.round(info.pay)+' €.':'.'),ulArt()+' played the first evening on the triangle stage'+(info&&info.pay?': +'+Math.round(info.pay)+' €.':'.')))}catch(e){}
 T.r1={pay:+(info&&info.pay)||0,gain:+(info&&info.gain)||0,kind:info&&info.kind,acc:+(info&&info.acc)||0};T.pay+=T.r1.pay;T.gain+=T.r1.gain;T.ph=T.mode==='lite'?'gig2':'day2';TK_G=null;save()});

// ---------- 5) Päivä 2: pukki ja naarasvuohilauma ----------
const TK_GC=[['#f0ead8','#b8ae98'],['#8a6a4a','#5a4430'],['#2e2a2a','#18161a'],['#c8b898','#8a7a60'],['#e6d2b0','#a89070']];
function tkDay2(){const T=tkT();if(T.gb){T.broke=T.gb.b;T.nib=T.gb.n;delete T.gb} // keskeytetty tai kesken jäänyt vuohitehtävä alkaa alusta ilman edellisen yrityksen vahinkoja
 tkSay(LL('☀️ Toinen päivä','☀️ Day Two'),LL('Aamulla laakso on sinisenä ja leiri levällään: kaiuttimia, kaapeleita ja varalaitteita nurmella. Järjestäjät ovat tuoneet varta vasten hedelmäkorin, jossa on appelsiineja, omenoita, päärynöitä ja vesimeloneita.<br><br>"Täällä käy joka vuosi yksi vuohi", sanoo Aylin. "Iso. Hedelmät ovat sitä varten, ettei se hajoita kaikkea." Rinteeltä kuuluu kumea töminä, ja jostain tulee suuri pukki, jonka sarvet ovat kuin kaksi kierrettyä kaarta.<br><small>Napauta pukkia heittääksesi hedelmän, tai paina E / välilyöntiä, kun tähtäin on pukin kohdalla. Pukki tarvitsee noin neljä hedelmää. Älä päästä sitä lavalle!</small>','In the morning the valley is blue and the camp is sprawled out: speakers, cables and spare gear on the grass. The organizers have specially brought a fruit basket with oranges, apples, pears and watermelons.<br><br>"One goat comes here every year," says Aylin. "A big one. The fruit is so it won\'t wreck everything." A dull thudding comes from the slope, and from somewhere a huge billy goat appears, with horns like two curled arcs.<br><small>Tap the goat to throw a fruit, or press E / space when the crosshair is over the goat. The goat needs about four fruits. Don\'t let it onto the stage!</small>'),
  [{t:LL('Ota hedelmäkori ja asetu paikoillesi','Take the fruit basket and get into position'),fn:()=>tkGoatStart(0)}],'npc:Aylin')}
function tkGoatStart(st){const T=tkT();if(st===0)T.gb={b:T.broke|0,n:T.nib|0}; // K21: keskeytys palauttaa vahingot reissun alkutilaan
 TK_G={k:'goat',st,t:0,fr:st?6:9,fly:[],parts:[],goats:[],buck:null,aim:{x:400,y:400},msg:'',msgT:0,thr:0,fk:0,hits:0,gone:0};
 if(st===0)TK_G.buck={x:-90,y:392,v:38,state:'run',tm:0,fed:0,need:4,ph:0};
 else for(let i=0;i<9;i++)TK_G.goats.push({x:-60-i*85-Math.random()*30,y:340+Math.floor(Math.random()*5)*22,v:26+Math.random()*10,state:'run',tm:0,ph:Math.random()*7,c:TK_GC[i%TK_GC.length],fed:0,gone:0})}
function tkThrow(x,y,direct){const G=TK_G;if(!G||G.k!=='goat'||G.fr<=0||G.thr>0)return false;G.fr--;G.thr=.28;G.fk++;
 G.fly.push({x:tkLim(x,10,790),y:tkLim(direct?y+22:y,300,480),t:0,d:.42,k:G.fk%4,done:0});return true}
function tkLand(f){const G=TK_G,T=tkT();let tg=null,bd=1e9,b=0;
 if(G.buck&&G.buck.state!=='leave'&&Math.abs(G.buck.x-f.x)<84&&Math.abs(G.buck.y-f.y)<72){tg=G.buck;b=1;bd=Math.abs(G.buck.x-f.x)}
 for(const q of G.goats)if((q.state==='run'||q.state==='nib')&&Math.abs(q.x-f.x)<46&&Math.abs(q.y-f.y)<46&&Math.abs(q.x-f.x)<bd){tg=q;bd=Math.abs(q.x-f.x)}
 if(!tg){G.msg=LL('Hukkaan meni!','Missed!');G.msgT=.9;return}
 G.hits++;G.fed=(G.fed|0)+1;
 if(tg===G.buck){tg.fed++;tg.state='eat';tg.tm=1.3;G.msg=tg.fed>=tg.need?LL('Pukki on täynnä!','The billy goat is full!'):LL('Pukki mutustaa (','The billy goat munches (')+tg.fed+'/'+tg.need+')';G.msgT=1.4}
 else{tg.fed=1;tg.state='eat';tg.tm=1;G.msg=LL('Namnam!','Yum yum!');G.msgT=.9}
 if(!tkCalm())for(let i=0;i<7;i++)G.parts.push({x:f.x,y:f.y-10,vx:(Math.random()-.5)*160,vy:-60-Math.random()*90,l:.6,c:i%2?'#ff9a2e':'#e2504c'})}
function tkGoatUpd(dt){const G=TK_G,T=tkT();G.t+=dt;if(G.msgT>0)G.msgT-=dt;if(G.thr>0)G.thr-=dt;
 G.aim.x=400+Math.sin(G.t*1.25)*330;G.aim.y=395+Math.sin(G.t*.83)*60;
 for(const f of G.fly){f.t+=dt;if(f.t>=f.d&&!f.done){f.done=1;tkLand(f)}}G.fly=G.fly.filter(f=>f.t<f.d+.3);
 for(const q of G.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=380*dt;q.l-=dt}G.parts=G.parts.filter(q=>q.l>0);
 const b=G.buck;
 if(b){b.ph+=dt*(b.state==='run'||b.state==='leave'?1:.3);
  if(b.state==='run'){b.x+=b.v*dt;if(b.x>=TK_SX-95){T.broke=Math.min(3,T.broke+1);G.crash=(G.crash|0)+1;
    if(b.fed<b.need&&G.fr<=0&&!G.fly.length){b.state='rage';b.tm=2.4;T.broke=Math.min(3,T.broke+1);G.msg=LL('Hedelmät loppuivat, ja pukki iskee kasaan!','The fruit ran out, and the billy goat smashes into the gear!');G.msgT=3}
    else if(G.crash>=3){b.state='rage';b.tm=2;G.msg=LL('Pukki kyllästyy ja syö loput hedelmäkorista.','The billy goat gets bored and eats the rest of the fruit basket.');G.msgT=3;G.fr=0}
    else{b.state='daze';b.tm=1.7;b.x=Math.max(-40,b.x-190);b.need=Math.max(2,b.need-1);G.msg=LL('Pukki rysäyttää kaiuttimiin! Kamaa meni rikki.','The billy goat crashes into the speakers! Some gear got broken.');G.msgT=2.4}}}
  else if(b.state==='eat'){b.tm-=dt;if(b.tm<=0)b.state=b.fed>=b.need?'leave':'run'}
  else if(b.state==='daze'){b.tm-=dt;if(b.tm<=0)b.state=b.fed>=b.need?'leave':'run'}
  else if(b.state==='rage'){b.tm-=dt;if(b.tm<=0)b.state='leave'}
  else if(b.state==='leave'){b.x+=150*dt;b.y-=16*dt;if(b.x>880)return tkBuckDone()}}
 if(G.st===1){for(const q of G.goats){q.ph+=dt;
   if(q.state==='run'){q.x+=q.v*dt;if(q.x>=TK_SX-80){q.state='nib';q.tm=1.2;T.nib=Math.min(12,T.nib+1)}}
   else if(q.state==='nib'||q.state==='eat'){q.tm-=dt;if(q.tm<=0)q.state='leave'}
   else if(q.state==='leave'){q.x+=80*dt;q.y-=7*dt;if(q.x>860)q.gone=1}}
  if(G.goats.every(q=>q.gone))tkHerdDone()}}
function tkBuckDone(){const T=tkT();TK_G=null;
 tkSay(LL('🐐 Pukki jatkaa matkaansa','🐐 The Billy Goat Moves On'),LL('Pukki mutustaa viimeisen appelsiininsa silmät sirrillään, puhaltaa pitkän huokauksen ja lampsii leirin ohi mäkeä ylös kuin mitään ei olisi tapahtunut. ','The billy goat munches its last orange with squinted eyes, lets out a long sigh and ambles past the camp up the hill as if nothing had happened. ')+(T.broke?LL('Maassa on '+T.broke+' rikkoutunutta kamaa, mutta lava seisoo.','There are '+T.broke+' pieces of broken gear on the ground, but the stage is still standing.'):LL('Mikään ei mennyt rikki.','Nothing broke.'))+LL('<br><br>Kellojen kalina alkaa kuulua rinteeltä. Pukin perästä valuu esiin jättimäinen naarasvuohilauma: kymmeniä pehmeitä, kellokaulaisia vuohia, jotka eivät ole lainkaan aggressiivisia, mutta syövät kaiken, mihin ne pääsevät käsiksi. Hedelmiä on nyt vähemmän, eikä niitä tarvitse antaa jokaiselle.','<br><br>The clanging of bells starts to come from the slope. Behind the billy goat pours a gigantic herd of female goats: dozens of soft, bell-necked goats that are not aggressive at all, but eat everything they can get their mouths on. There is less fruit now, and you do not need to give it to every goat.'),[{t:LL('Kohti laumaa','Toward the herd'),fn:()=>tkGoatStart(1)}],'npc:Aylin')}
function tkHerdDone(){const T=tkT(),pen=tkPenalty();TK_G=null;delete T.gb;if(T.broke<=1){S.tk.goat=1}
 const f=S.ia&&S.ia.goat,ex=T.mode!=='lite'&&!S.tk.ehon;
 tkSay(LL('🐐 Lauma jatkaa','🐐 The Herd Moves On'),LL('Viimeinen vuohi kilistää pois, ja leiri on äkkiä hiljainen. ','The last goat jingles away, and the camp is suddenly quiet. ')+(T.broke||T.nib?LL('Vahinkoja: ','Damage: ')+(T.broke?T.broke+LL(' rikkoutunutta kamaa',' broken pieces of gear'):'')+(T.broke&&T.nib?LL(' ja ',' and '):'')+(T.nib?T.nib+LL(' nakerrettua johtoa',' chewed cables'):'')+LL(' (korvaukset n. ',' (compensation approx. ')+pen+LL(' € keikkapalkasta).',' € from the gig pay).'):LL('Kaikki on ehjänä, ja Aylin ojentaa sinulle viimeisen meloninpalan kunniamerkiksi.','Everything is intact, and Aylin hands you the last piece of melon as a medal of honor.'))+LL('<br><br>Vuohet eivät mene alas laaksoon vaan ylös, vuoren seinämää kohti.','<br><br>The goats don\'t go down into the valley but up, toward the mountain wall.')+(ex&&f?LL(' Edellisen vuorimatkan outo neuvo kaikuu päässäsi: <b>"seuraa vuohia"</b>. Kun tarkennat katseesi, näet seinämän reunassa kapean kielekkeen, jota pitkin vuohet kipuavat peräkkäin. Aiemmin et huomannut sitä lainkaan.',' The strange advice from the earlier mountain trip echoes in your head: <b>"follow the goats"</b>. As you focus your gaze, you see a narrow ledge at the edge of the wall, along which the goats climb one after another. You hadn\'t noticed it before at all.'):ex?LL(' Ne katoavat seinämälle ja sulavat siihen kuin kiveen. Katsot ja katsot, mutta seinämä näyttää yhtenäiseltä kalliolta. Tuntuu, että jokin vanha neuvo olisi pitänyt kuulla, ennen kuin näet, minne ne menevät.',' They vanish onto the wall and melt into it as if into stone. You look and look, but the wall looks like solid rock. It feels like some old piece of advice should have been heard before you can see where they go.'):LL(' Ne katoavat seinämälle ja sulavat siihen kuin kiveen.',' They vanish onto the wall and melt into it as if into stone.')),
  ex&&f?[{t:LL('Seuraa vuohia','Follow the goats'),sub:LL('kapea kieleke, shamaanikokemus ja jotain muuta','narrow ledge, shamanic experience and something else'),fn:()=>{T.fs=0;tkNext('follow')}},{t:LL('Anna vuohien mennä','Let the goats go'),sub:LL('EHON jää tältä reissulta','You will miss EHON on this trip'),fn:()=>tkNext('gig2')}]:[{t:LL('Jatka','Continue'),fn:()=>tkNext('gig2')}])}
const tkPenalty=()=>{const T=tkT();return T?(T.broke|0)*70+(T.nib|0)*8:0};

// ---------- 6) Vuohia seuraamassa: kieleke, shamaanikokemus, kerjäläinen ----------
function tkFollow(){const T=tkT();
 if(T.fs===0)return tkSay(LL('🪨 Kieleke','🪨 The Ledge'),LL('Astut kielekkeelle. Se on kämmenen levyinen, ja vuohet sipsuttavat siinä edelläsi kuin kävelykadulla. Alhaalla on pelkkää sinistä ilmaa. Tuuli käy kylkeen.<br><small>Merkki kallistuu tuulen mukana. Paina nuolia tai A / D (tai napauta ruudun vasenta tai oikeaa puolta), niin merkki siirtyy sille puolelle. Pidä se vihreällä alueella, kunnes pääset perille.</small>','You step onto the ledge. It is only a palm wide, and the goats trot along it ahead of you as if on a pedestrian street. Below is nothing but blue air. The wind hits your side.<br><small>The marker tilts with the wind. Press the arrow keys or A / D (or tap the left or right side of the screen) and the marker moves to that side. Keep it in the green zone until you get across.</small>'),[{t:LL('Astu eteenpäin','Step forward'),fn:tkLedgeStart}]);
 if(T.fs===1)return tkSay(LL('🔔 Kellojen kehä','🔔 Circle of Bells'),LL('Kieleke levenee pieneksi tasanteeksi, jossa on neljä kuivunutta nuotiokiveä ja valtava näkymä. Vuohet asettuvat piiriin, ja niiden kellot kalisevat kerran yhtä aikaa. Sitten uudelleen. Kalinan väleistä alkaa kuulua hiljaista ääntä, ja maa sykkii. Ilma on ohutta, ja tähdet nousevat päiväsaikaankin esiin kuin ne olisivat odottaneet.<br><br>Sulje silmät.<br><small>Napauta tai paina E / välilyöntiä, kun valo supistuu pisteeksi.</small>','The ledge widens into a small plateau with four dried-out campfire stones and a vast view. The goats settle into a circle, and their bells clang once at the same time. Then again. A quiet sound begins to be heard between the clangs, and the ground pulses. The air is thin, and the stars come out even in daytime as if they had been waiting.<br><br>Close your eyes.<br><small>Tap or press E / space when the light shrinks to a point.</small>'),[{t:LL('Sulje silmät','Close your eyes'),fn:tkShStart}]);
 tkBegStart()}
function tkLedgeStart(){TK_G={k:'ledge',p:0,b:0,v:0,t:0,slips:0,fl:0,msg:'',msgT:0,tap:0}}
function tkLedgeUpd(dt){const G=TK_G;G.t+=dt;if(G.fl>0)G.fl-=dt;if(G.msgT>0)G.msgT-=dt;
 const wind=(Math.sin(G.t*.9)*.55+Math.sin(G.t*2.1+1.3)*.4)*Math.max(.45,1-.18*G.slips);let inp=0;
 if(KEYS.ArrowLeft||KEYS.a)inp--;if(KEYS.ArrowRight||KEYS.d)inp++;
 G.v+=(wind*1.05+G.b*1.15+inp*2.2)*dt+G.tap;G.tap=0;G.v*=Math.pow(.3,dt);G.b+=G.v*dt;
 if(Math.abs(G.b)>1){G.slips++;G.p=Math.max(0,G.p-.15);G.b=0;G.v=0;G.fl=.6;G.msg=LL('Liukastuit! Pidit kiinni seinästä.','You slipped! You held on to the wall.');G.msgT=1.6}
 else if(Math.abs(G.b)<.85)G.p+=dt/17;
 if(G.p>=1)tkLedgeDone()}
function tkLedgeDone(){TK_G=null;const T=tkT();T.fs=1;save();tkOk(LL('🪨 Perillä','🪨 Made It'),LL('Viimeinen askel, ja jalka löytää leveämpää kalliota. Olet selvinnyt kielekkeestä. Vuohi pysähtyy, katsoo sinua suorakulmaisilla silmillään ja näyttää hyväksyvän.','One last step, and your foot finds wider rock. You have made it across the ledge. A goat stops, looks at you with its rectangular eyes and seems to approve.'),tkResume)}
// Shamaanikokemus: kolme rytmikoetta ja kaksi arvoitusta
const TK_SHS=[{k:'ring',need:3,dur:3.7,x:LL('Kellot kalisevat tasaista tahtia, ja hengityksesi hidastuu sen mukana. "Kun valo supistuu pisteeksi, napauta."','The bells clang at a steady pace, and your breathing slows along with it. "When the light shrinks to a point, tap."')},
 {k:'rid',w:LL('Kellojen ääni','Sound of the Bells'),q:LL('"Kuka näyttää tien, kun tietä ei ole?"','"Who shows the way when there is no road?"'),o:[LL('Kartta','The map'),LL('Se, joka kulkee edellä ja kuuntelee kelloa','The one who walks ahead and listens to the bell'),LL('Navigaattori','The GPS')],a:1,h:LL('Mieti vuohia: kuka kulki edellä, kun tietä ei näkynyt?','Think of the goats: who walked ahead when no road could be seen?')},
 {k:'ring',need:4,dur:3.1,x:LL('Tasanteen yllä taivas syvenee violetiksi, ja tähdet valuvat kallion pintaa pitkin kuin sula hopea. "Nyt rytmi."','Above the plateau the sky deepens to violet, and the stars run down the rock face like molten silver. "Now the rhythm."')},
 {k:'rid',w:LL('Kaiku','Echo'),q:LL('"Mitä tapahtuu kaiulle, kun sille antaa tilaa?"','"What happens to an echo when you give it room?"'),o:[LL('Se palaa takaisin hieman muuttuneena','It comes back slightly changed'),LL('Se katoaa','It disappears'),LL('Se pysyy täysin samana','It stays exactly the same')],a:0,h:LL('Kaiku ei koskaan palaa täysin samanlaisena kuin lähti.','An echo never comes back exactly the way it left.')},
 {k:'ring',need:5,dur:2.5,x:LL('Kaikki kalina ja valo sulautuvat yhdeksi. Et kuule kelloja vaan oman sykkeesi. "Soita yhdessä niiden kanssa."','All the clanging and light merge into one. You do not hear the bells but your own pulse. "Play together with them."')},{k:'end'}];
function tkShStart(){TK_G={k:'sham',st:-1,t:0,ring:null,fl:0,ok:0};tkShNext()}
function tkShNext(){const s=TK_G;if(!s||s.k!=='sham')return;s.st++;s.ring=null;const d=TK_SHS[s.st];
 if(d.k==='ring')tkSay(LL('🌌 Koe ','🌌 Trial ')+((s.st/2)+1|0)+'/3',d.x,[{t:LL('Valmis','Ready'),fn:()=>{s.ring={t:0,hit:0,miss:0,need:d.need,dur:d.dur}}},tkQ()]);
 else if(d.k==='rid')tkShRid(d);else tkShEnd()}
function tkShRid(d){tkSay('🔮 '+d.w,d.q,d.o.map((x,i)=>({t:x,fn:()=>i===d.a?tkShNext():tkSay('🔮 '+d.w,d.h,[{t:LL('Yritän uudelleen','I\'ll try again'),fn:()=>tkShRid(d)},tkQ()])})).concat(tkQ()))}
function tkShHit(){const s=TK_G,r=s&&s.k==='sham'&&s.ring;if(!r||dlg)return false;const f=r.t/r.dur;
 if(f>=tkShWin(r)){r.hit++;s.fl=.5;s.ok=1;r.t=0;tkSfx('ok');if(r.hit>=r.need){s.ring=null;tkShNext()}}else{s.fl=.4;s.ok=0;r.t=0;tkSfx('pop',.5)}return true}
function tkShEnd(){const T=tkT();tkSay(LL('✨ Matka päättyy','✨ The Journey Ends'),LL('Kaikki sulautuu yhdeksi sävyksi. Hetken ajan olet kaikki ne, jotka ovat koskaan soittaneet vuorella, ja ne ovat sinä. Sitten kellot kilahtavat vielä kerran. Kun avaat silmäsi, taivas on vaaleanpunainen ja tasanteella on iso, sammaleinen kivi, jota et äsken huomannut.','Everything merges into a single tone. For a moment you are everyone who has ever played on the mountain, and they are you. Then the bells chime once more. When you open your eyes, the sky is pink and on the plateau there is a large mossy rock that you didn\'t notice earlier.'),[{t:LL('Katso ympärillesi','Look around'),fn:()=>{TK_G=null;T.fs=2;save();tkResume()}}])}
function tkBegStart(){TK_G={k:'cut',id:'beg',t:0,s:0,x:60,t3:0}}
function tkBegTalk(asked){const opts=[{t:LL('Ota vastaan EHON-kaikupaketti','Accept the EHON echo pack'),fn:tkBegTake}];
 if(!asked)opts.unshift({t:LL('Kysy hänen nimeään','Ask for his name'),fn:()=>tkSay(LL('🧓 Muinainen kerjäläinen','🧓 Ancient Beggar'),LL('Hän hymyilee, ja hymy on vähintään tuhat vuotta vanha. "Nimi on kaiku, joka palaa liian myöhään. Anna sen olla." Hän ei kerro nimeään.','He smiles, and the smile is at least a thousand years old. "A name is an echo that comes back too late. Let it be." He does not tell his name.'),[{t:LL('Jatka','Continue'),fn:()=>tkBegTalk(1)}],'npc:Kerjäläinen'/*nimi*/)});
 tkSay(LL('🧓 Muinainen kerjäläinen','🧓 Ancient Beggar'),LL('Kiven vierestä astuu esiin hahmo, joka näyttää muinaiselta kerjäläiseltä: kulunut viitta, haalistunut parta ja silmät, jotka ovat nähneet kaiken kahdesti. Hän ei sano nimeään. Hän ojentaa sinulle liinaan käärityn pienen paketin, johon on kaiverrettu <b>EHON</b>.<br><br>"Ota. Kaiku ei kuulu sille, joka sen löytää, vaan sille, joka antaa sille tilaa."','A figure steps out from beside the rock, looking like an ancient beggar: a worn cloak, a faded beard and eyes that have seen everything twice. He does not say his name. He hands you a small package wrapped in cloth, with <b>EHON</b> carved into it.<br><br>"Take it. An echo does not belong to the one who finds it, but to the one who gives it room."'),opts,'npc:Kerjäläinen'/*nimi*/)}
function tkBegTake(){const k=S.tk,G=TK_G;if(!k.ehon){k.ehon=1;S.insp=cl(S.insp+25);caRep(3);log('good',LL('Muinainen kerjäläinen antoi sinulle EHON-kaikupaketin. Studion bassoon aukeaa erillinen kaiku.','The ancient beggar gave you the EHON echo pack. A separate echo opens up for the studio bass.'));emit('turkki',{what:'ehon'})}save();if(G)G.s=2}
function tkBegEnd(){const T=tkT();TK_G=null;T.fs=3;
 tkOk(LL('🕊️ Kyyhkynen','🕊️ The Dove'),LL('Kerjäläinen kävelee ison kiven taakse. Odotat, mutta kiven takaa ei kuulu askeleita. Sieltä lähtee vain lentoon kyyhkynen, joka kaartaa yllesi, räpyttelee kerran siipiään ja katoaa kohti punaista taivasta. Kiven takana on tyhjää hiekkaa ja yksi vaalea höyhen.<br><br>Kädessäsi on yhä pieni paketti: <b>EHON-kaikupaketti</b>. Studion bassoon aukeaa erillinen kaiku: voit valita intervallin, palautteen ja määrän.<br><small>🕊️ EHON saatu. +25 inspiraatiota, +3 mainetta.</small>','The beggar walks behind the large rock. You wait, but no footsteps are heard from behind it. All that takes off from there is a dove, which circles over you, flaps its wings once and vanishes toward the red sky. Behind the rock there is only empty sand and a single pale feather.<br><br>In your hand is still the small package: the <b>EHON echo pack</b>. A separate echo opens up for the studio bass: you can choose the interval, feedback and amount.<br><small>🕊️ EHON received. +25 inspiration, +3 reputation.</small>'),()=>tkNext('gig2'))}

// ---------- 7) Yö 2 ja kotiinpaluu ----------
function tkGig2(){const T=tkT(),r1=T.r1||{},base=r1.kind==='set'?tkLim(.7+(+r1.acc||0)*.6,.7,1.3):.6,pen=tkPenalty(),pay=m=>Math.round(380*base*m*(1+(S.rep||0)/250)*tkHon());
 tkSay(LL('🔺 Toinen yö','🔺 Night Two'),ulPoster(LL('Kolmiobileet, 2. yö','Triangle Party, Night 2'),TK_GIG.loc,'tk')+LL('Illan hämärtyessä kolmiolavan valot syttyvät uudelleen. Tänään yleisö on isompi: kylästä on tullut väkeä kantaen mattoja, termospulloja ja lapsia. Vuohenkellot kuuluvat vielä jostain kaukaa.','As evening dims, the lights of the triangle stage come on again. Tonight the crowd is bigger: people have come from the village carrying rugs, thermoses and children. Goat bells can still be heard from somewhere far away.')+(pen?LL('<br><small>Rikkoutuneet kamat ja nakertuneet johdot vähennetään palkasta: −','<br><small>Broken gear and chewed cables are deducted from the pay: −')+pen+' €.</small>':'')+LL('<br><br>Miten soitat toisen illan?','<br><br>How do you play the second evening?'),[
  {t:LL('Tähtisetti','Star Set'),sub:LL('rauhallinen ja pitkä · −15 energiaa · n. ','calm and long · −15 energy · approx. ')+pay(1)+' €',fn:()=>tkGig2Go(1,15,0,LL('Soitit pitkän, kaarevan tähtisetin, jonka aikana yleisö makasi selällään ja katsoi taivasta.','You played a long, arching star set, during which the audience lay on their backs and watched the sky.'))},
  {t:LL('Täysi vauhti','Full Speed'),sub:LL('tulinen kolmiolava · −25 energiaa · n. ','fiery triangle stage · −25 energy · approx. ')+pay(1.2)+' €',fn:()=>tkGig2Go(1.2,25,0,LL('Soitit täysillä. Lyhdyt heiluivat, kolmiolava tärisi, ja Kerem tanssi kuin kuolematon.','You played at full blast. The lanterns swayed, the triangle stage shook, and Kerem danced like an immortal.'))},
  {t:LL('Yhteissoitto vuohenkellojen kanssa','Jam with the Goat Bells'),sub:LL('tunnelmallinen · −15 energiaa · inspiraatio +10 · n. ','atmospheric · −15 energy · inspiration +10 · approx. ')+pay(1.05)+' €',fn:()=>tkGig2Go(1.05,15,10,LL('Joku toi pitkän vuohenkellon, ja soitit sen kanssa. Kello löi tahtia, vaikka kukaan ei ollut opettanut sille 4/4:ää.','Somebody brought a long goat bell, and you played along with it. The bell kept the beat, even though nobody had taught it 4/4.'))}],'npc:Aylin')}
function tkGig2Go(mul,en,insp,txt){const T=tkT(),r1=T.r1||{},base=r1.kind==='set'?tkLim(.7+(+r1.acc||0)*.6,.7,1.3):.6;
 const gross=Math.round(380*base*mul*(1+(S.rep||0)/250)*tkHon()),gain=Math.round(280*base*mul),pen=Math.min(tkPenalty(),gross),net=gross-pen;
 S.energy=cl(S.energy-en);S.insp=cl(S.insp+insp);S.money+=net;const gg=caFans(gain);caRep(1.6);T.pay+=net;T.gain+=gg;
 try{ulDiary('tk',LL(ulArt()+' soitti Turkin kolmiolavalla toisen illan: +'+net+' €, +'+gg+' fania.',ulArt()+' played the second evening on the Turkish triangle stage: +'+net+' €, +'+gg+' fans.'))}catch(e){}
 log('good',LL('Turkin toinen ilta: +','Turkey\'s second evening: +')+net+' €'+(pen?LL(' (vahinkoja −',' (damages −')+pen+' €)':'')+', +'+gg+LL(' fania.',' fans.'));
 tkOk(LL('🌠 Toinen yö','🌠 Night Two'),txt+LL('<br><br>Palkkio <b>','<br><br>Payment <b>')+gross+' €</b>'+(pen?LL(', josta vahinkoja −',', of which damages −')+pen+' €':'')+LL(', yleisö <b>+',', audience <b>+')+gg+LL(' fania</b>. Hyvästellessä sanot Keremille: "Tulkaa Suomeen, metsä kuuntelee." Kerem nyökkää: "Tulemme tarkistamaan." Aamulla järjestäjät halaavat teitä jokaista ja pakkaavat teidät kyytiin. Matkaa kotiin riittää, ja kaikki nukkuvat.',' fans</b>. As you say goodbye you tell Kerem: "Come to Finland, the forest listens." Kerem nods: "We will come and check." In the morning the organizers hug every one of you and pack you into the ride. There is a long way home, and everyone sleeps.'),()=>tkNext('end'),'npc:Kerem')}
function tkEnd(){const T=tkT();if(!T)return;const k=S.tk,w=Math.max(1,2-(T.wk|0));k.trip=null;k.done++;TK_G=null;setScreen('world');
  try{if(typeof ulEchoAdd==='function')ulEchoAdd('tk',LL('Turkin vuoristo','the Turkish mountains'));if(k.goat&&T.mode!=='lite')tkSvGet('tk_bell')}catch(e){}
 for(let i=0;i<w;i++)nextWeek();S.energy=cl(S.energy-8);
 log('good',LL('Palasit Turkista. Kaksi yötä kolmiolavalla, ','You returned from Turkey. Two nights on the triangle stage, ')+(T.pay|0)+LL(' € palkkaa ja ',' € in pay and ')+(T.gain|0)+LL(' uutta fania',' new fans')+(k.ehon&&T.mode!=='lite'?LL(' sekä EHON-kaikupaketti',' plus the EHON echo pack'):'')+'.');
 emit('turkki',{what:'end',weeks:w,mode:T.mode});save();renderHud();
 openDlg({title:LL('✈️ Kotona taas','✈️ Home Again'),text:LL('Laukussa on hiekkaa, villaa ja mustaa möhnää. Turkin reissu tuotti <b>','Your bag is full of sand, wool and black sludge. The trip to Turkey earned <b>')+(T.pay|0)+LL(' €</b> ja <b>',' €</b> and <b>')+(T.gain|0)+LL(' fania</b>.',' fans</b>.')+(T.broke?LL(' Vuohet saivat ',' The goats broke ')+T.broke+LL(' kamaa hajalle.',' pieces of gear.'):'')+(T.mode==='full'&&S.tk.calm?LL(' Tepi soitti sinulle jo lentokentältä ja kiitti vielä kerran: "Kiitos, '+ulCall()+'."',' Tepi already called you from the airport and thanked you once more: "Thank you, '+ulCall()+'."'):'')+(k.ehon&&T.mode==='full'?LL('<br><br>EHON-kaikupaketti on mukanasi. Studion basso osaa nyt kaiun.','<br><br>The EHON echo pack is with you. The studio bass now has echo.'):'')+(T.mode==='full'&&!k.ehon?LL('<br><br>Vuohien katoaminen vuoren seinämään jäi kaivertamaan mieltä. Ehkä ensi syksynä.','<br><br>The goats vanishing into the mountain wall keeps nagging at you. Maybe next autumn.'):'')+LL('<br><small>Reissu vei kaksi viikkoa.</small>','<br><small>The trip took two weeks.</small>'),opts:[{t:LL('Jatka','Continue')}]})}

// ---------- K21: minipelin keskeytys (Esc / ✕-nappi / dialogin Keskeytä-valinta) ----------
// Palaa reissun nykyisen vaiheen dialogiin: vaihetta EI merkitä suoritetuksi, ei palkintoa eikä lisärangaistusta. Yritys voidaan aloittaa heti uudelleen.
function tkQuitOk(){const G=TK_G;return!!(G&&tkT()&&!tkT().inParty&&(G.k==='push'||G.k==='goat'||G.k==='ledge'||G.k==='sham'||G.k==='night'||(G.k==='cut'&&G.id==='rescue')))}
function tkQuit(){if(!tkQuitOk())return false;const T=tkT(),G=TK_G;
 if(G.k==='goat'&&T.gb){T.broke=T.gb.b;T.nib=T.gb.n;delete T.gb}
 if(G.k==='night'){T.sin=0;T.sp=0;T.agit=0}
 TK_G=null;dlg=null;try{renderDlg()}catch(e){}tkSfx('pop',.5);
 log('',LL('Keskeytit tehtävän. Vaihe jää kesken, ja voit yrittää uudelleen heti.','You stopped the task. The step stays unfinished, and you can try again right away.'));
 save();tkResume();return true}
const tkQ=()=>({t:LL('⏹ Keskeytä ja palaa','⏹ Stop and go back'),sub:LL('vaihe jää kesken, ei palkintoa','the step stays unfinished, no reward'),fn:tkQuit});

// ---------- Päivitys ja syötteet ----------
function tkUpd(dt,T){const G=TK_G;
 if(!G){if(!dlg)tkResume();return}
 if(G.k==='push')tkPushUpd(dt);
 else if(G.k==='goat')tkGoatUpd(dt);
 else if(G.k==='ledge')tkLedgeUpd(dt);
 else if(G.k==='sham'){G.t+=dt;if(G.fl>0)G.fl-=dt;const r=G.ring;if(r){r.t+=dt;if(r.t>=r.dur){r.t=0;r.miss++;G.fl=.4;G.ok=0}}}
 else if(G.k==='cut'){G.t+=dt;if(G.id==='rescue'){if(G.t>=G.dur)tkRideEnd()}else if(G.id==='beg')tkBegUpd(dt)}}
function tkBegUpd(dt){const G=TK_G;
 if(G.s===0){G.x=Math.min(360,G.x+70*dt);if(G.x>=360){G.s=1;tkBegTalk(0)}}
 else if(G.s===2){G.x+=65*dt;if(G.x>=612){G.s=3;G.t3=0}}
 else if(G.s===3){G.t3+=dt;if(G.t3>3.6)tkBegEnd()}}
function tkAct(){const G=TK_G;if(!G)return;
 if(G.k==='push')tkPushHit();else if(G.k==='goat')tkThrow(G.aim.x,G.aim.y,false);else if(G.k==='sham')tkShHit();else if(G.k==='cut'&&G.t>1&&G.id==='rescue')G.t=G.dur}
function tkPtr(x,y){const G=TK_G;if(!G)return;if(typeof mbxHit==='function'&&mbxHit(x,y)&&tkQuitOk()){tkQuit();return}
 if(G.k==='push')tkPushHit();else if(G.k==='goat')tkThrow(x,y,true);else if(G.k==='sham')tkShHit();else if(G.k==='ledge')G.tap+=(x<W/2?-1.1:1.1);else if(G.k==='cut'&&G.t>1&&G.id==='rescue')G.t=G.dur}
SCREENS.turkki={help:LL('Toimi: napauta tai paina E / välilyöntiä · kielekkeellä nuolet tai A / D · Esc tai ✕ keskeyttää tehtävän','Act: tap or press E / space · on the ledge use the arrow keys or A / D · Esc or ✕ stops the task'),
 key(k){if(k==='Escape'&&tkQuitOk()){tkQuit();return true}return false},
 upd(dt){const T=tkT();if(!T){setScreen('world');return}tkUpd(dt,T)},
 pointer(x,y){tkPtr(x,y)},interact(){tkAct()},draw(){tkDraw(cx)}};

// ================= Grafiikka =================
const TK_L={tepi:{skin:'#e0b08a',hair:'#3a2a1a',shirt:'#4fc3ff',pants:'#2a2a3a',hs:3,dt:2,hc:'#fff'},
 nelli:{skin:'#f2c9a0',hair:'#ff7ad1',shirt:'#c66bff',pants:'#2a2a3a',hs:5,dt:1,hc:'#fff'},
 jope:{skin:'#c68650',hair:'#2b1d0e',shirt:'#ffb347',pants:'#1f3b5a',hs:4,dt:3,hc:'#15101f',acc:'glasses'},
 kerem:{skin:'#d9a070',hair:'#1a1210',shirt:'#3e5a3a',pants:'#3b3020',hs:0,acc:'beard',dt:0,hat:'cap',hc:'#e08a2e'},
 aylin:{skin:'#e0b08a',hair:'#3a1a10',shirt:'#e2504c',pants:'#2a2a3a',hs:1,dt:2,hc:'#fff'},
 beg:{skin:'#b88a62',hair:'#e8e8e8',shirt:'#6e5c44',pants:'#4a4030',hs:1,acc:'beard',dt:0}};
const TK_BG={},TK_PAL=['#7dff6a','#c66bff','#ffb347','#4fc3ff'];let TK_TW=null,TK_CROWD=null;
const tkBg=k=>TK_BG[k]||(TK_BG[k]=spr(W,H,g=>TK_ART[k](g)));
function tkGrad(g,y0,y1,a,b){const r=g.createLinearGradient(0,y0,0,y1);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,y0,W,y1-y0)}
function tkGrad3(g,y0,y1,a,b,c){const r=g.createLinearGradient(0,y0,0,y1);r.addColorStop(0,a);r.addColorStop(.55,b);r.addColorStop(1,c);g.fillStyle=r;g.fillRect(0,y0,W,y1-y0)}
function tkRange(g,rn,y0,n,hmin,hmax,col,snow){for(let i=0;i<n;i++){const x=-40+i*(W+80)/(n-1)+(rn()-.5)*40,h=hmin+rn()*(hmax-hmin),w=70+rn()*80;g.fillStyle=col;poly(g,[x-w,y0,x-w*.3,y0-h*.7,x,y0-h,x+w*.35,y0-h*.62,x+w,y0]);
 if(snow){g.fillStyle=snow;poly(g,[x-w*.3,y0-h*.7+h*.1,x,y0-h,x+w*.35,y0-h*.62+h*.08,x+w*.12,y0-h*.6,x,y0-h*.74,x-w*.14,y0-h*.58])}}}
function tkStarField(g,rn,n,ymax){for(let i=0;i<n;i++){const s=rn(),x=rn()*W,y=rn()*ymax,z=s>.94?2.4:s>.72?1.6:1.1;g.fillStyle='rgba(255,255,255,'+(.25+s*.7).toFixed(2)+')';g.fillRect(x,y,z,z)}}
function tkPines(g,rn,y,n,col,h0){g.fillStyle=col;for(let i=0;i<n;i++){const x=rn()*W,h=h0+rn()*h0*.7;poly(g,[x-h*.22,y,x,y-h,x+h*.22,y])}}
const TK_ART={
 // ilta-aurinko, serpentiinitie ja vuoret
 road:g=>{const rn=seeded(5);tkGrad3(g,0,270,'#14123c','#b04a78','#f6b46a');
  g.fillStyle='#fff';for(let i=0;i<70;i++){g.globalAlpha=.1+rn()*.5;g.fillRect(rn()*W,rn()*130,1.3,1.3)}g.globalAlpha=1;
  g.save();g.globalCompositeOperation='lighter';glow(g,590,238,160,'rgba(255,190,120,.55)');g.restore();g.fillStyle='#ffd8a0';g.beginPath();g.arc(590,240,34,0,7);g.fill();
  tkRange(g,rn,290,6,110,200,'#5b4a86','#e8d8ee');tkRange(g,rn,310,8,50,120,'#3a2f66',null);
  g.fillStyle='#2b2a4c';g.beginPath();g.moveTo(0,300);for(let x=0;x<=W;x+=40)g.lineTo(x,286+Math.sin(x*.011)*16+Math.sin(x*.031)*6);g.lineTo(W,340);g.lineTo(0,340);g.fill();
  tkGrad(g,310,H,'#2c3a2e','#131a16');g.fillStyle='rgba(255,200,150,.08)';for(let i=0;i<60;i++)ell(g,rn()*W,320+rn()*60,30+rn()*50,4+rn()*5);
  g.fillStyle='#2c2a34';g.fillRect(0,360,W,86);g.fillStyle='#3a3844';g.fillRect(0,360,W,5);g.fillStyle='#d8d0b0';g.fillRect(0,368,W,2);g.fillRect(0,438,W,2);
  g.fillStyle='#e8d878';for(let x=-10;x<W;x+=64)g.fillRect(x,402,34,3);g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<260;i++)g.fillRect(rn()*W,370+rn()*66,2,1.5);
  g.fillStyle='#8a8a94';for(let x=14;x<W;x+=46){ell(g,x,355,8,5);ell(g,x+20,452,7,4)}
  [[34,H+14,2.3],[766,H+14,2.5],[110,330,.8],[690,326,.9],[330,322,.7]].forEach(([x,y,s])=>{g.drawImage(PINE,x-24*s,y-58*s,48*s,64*s)})},
 // Linnunrata ja kirkas tähtitaivas
 night:g=>{const rn=seeded(21);tkGrad(g,0,H,'#01030d','#0d1a3e');
  g.save();g.translate(440,170);g.rotate(-.45);for(let i=-3;i<=3;i++)glow(g,i*150,0,200,'rgba(140,150,230,.11)');
  for(let i=0;i<1100;i++){const x=(rn()+rn()+rn()-1.5)*760,y=(rn()+rn()+rn()-1.5)*120;g.fillStyle='rgba(225,232,255,'+(.06+rn()*.34).toFixed(2)+')';g.fillRect(x,y,1+rn()*1.2,1+rn()*1.2)}
  g.fillStyle='rgba(2,4,14,.35)';for(let i=0;i<7;i++){g.beginPath();g.ellipse((rn()-.5)*600,(rn()-.5)*30,50+rn()*60,5+rn()*7,0,0,7);g.fill()}g.restore();
  tkStarField(g,rn,240,360);
  for(let i=0;i<13;i++){const x=40+rn()*720,y=20+rn()*250;g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.moveTo(x,y-6);g.lineTo(x,y+6);g.stroke();g.fillStyle='#fff';g.fillRect(x-1,y-1,2.5,2.5)}
  tkRange(g,rn,430,7,100,230,'#0a1228','rgba(150,170,230,.2)');tkRange(g,rn,452,9,40,110,'#060b1a',null);
  g.fillStyle='#04070e';g.fillRect(0,440,W,H-440);tkPines(g,rn,446,34,'#03050a',34);
   /* kierros 11: kaukainen vuoristokylä rinteellä – lämpimiä ikkunoita ja yksi nuotio */g.save();g.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const vx=520+rn()*190,vy=452+rn()*12;g.fillStyle='rgba(255,196,120,'+(.55+rn()*.4).toFixed(2)+')';g.fillRect(vx,vy,2.2,2.2)}glow(g,590,458,30,'rgba(255,170,90,.22)');glow(g,120,462,22,'rgba(255,150,70,.25)');g.restore();g.fillStyle='rgba(255,170,80,.9)';g.fillRect(119,461,3,3);
  g.fillStyle='rgba(120,130,170,.1)';for(let i=0;i<40;i++)ell(g,rn()*W,450+rn()*60,20+rn()*40,3+rn()*4);
  g.fillStyle='#0b1018';for(let i=0;i<9;i++)ell(g,rn()*W,470+rn()*40,14+rn()*20,6+rn()*6)},
 // vuohiketo, lavan paikka ja kallioseinämä oikealla
 day:g=>{const rn=seeded(8);tkGrad(g,0,300,'#4f9ee6','#d6ecfa');
  g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<9;i++){const x=rn()*W,y=30+rn()*120,w=40+rn()*70;ell(g,x,y,w,10+rn()*8);ell(g,x+w*.5,y-8,w*.6,10)}
  tkRange(g,rn,300,6,90,190,'#7f94b8','#f4f8ff');tkRange(g,rn,312,8,40,100,'#587052',null);tkGrad(g,296,H,'#78a850','#3c6a34');
  g.fillStyle='rgba(30,70,30,.14)';for(let i=0;i<40;i++)ell(g,rn()*W,310+rn()*210,40+rn()*60,6+rn()*10);
  const fc=['#fff','#ffd24a','#ff7ad1','#c66bff'];for(let i=0;i<200;i++){g.fillStyle=fc[i&3];g.fillRect(rn()*W,320+rn()*200,2,2)}
  g.fillStyle='#8a7a68';poly(g,[690,0,800,0,800,H,760,H,742,330,712,200]);g.fillStyle='#6e6050';poly(g,[744,0,800,0,800,H,772,H,762,300,748,150]);
  g.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<16;i++)g.fillRect(700+rn()*20,i*34+rn()*10,100,2);g.fillStyle='rgba(255,255,255,.14)';poly(g,[690,0,702,0,716,210,744,330,736,330,712,200]);
  g.fillStyle='rgba(0,0,0,.12)';ell(g,720,H-6,60,10)},
 // pystysuora kallioseinämä ja kieleke
 cliff:g=>{const rn=seeded(14);tkGrad(g,0,360,'#6e5e50','#43372e');
  for(let y=24;y<350;y+=10+rn()*14){g.fillStyle='rgba('+(rn()<.5?'0,0,0':'255,235,210')+','+(.04+rn()*.07).toFixed(2)+')';g.fillRect(0,y,W,3+rn()*5)}
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1.4;for(let i=0;i<18;i++){let x=rn()*W,y=20+rn()*200;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rn()-.5)*16;y+=14+rn()*16;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(70,110,50,.5)';for(let i=0;i<24;i++)ell(g,rn()*W,200+rn()*130,8+rn()*14,3+rn()*4);
  tkGrad(g,0,34,'#a8d0f4','#7fa8d8');g.fillStyle='#43372e';g.beginPath();g.moveTo(0,34);for(let x=0;x<=W;x+=24)g.lineTo(x,22+rn()*26);g.lineTo(W,60);g.lineTo(0,60);g.fill();
  tkGrad(g,349,H,'#4a5c7e','#c8d6ea');g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<14;i++)ell(g,rn()*W,370+rn()*140,50+rn()*70,6+rn()*10);
  g.fillStyle='rgba(30,50,40,.4)';for(let i=0;i<10;i++){const x=rn()*W;poly(g,[x-30,H,x,490-rn()*30,x+30,H])}
  g.fillStyle='#8a7860';g.fillRect(0,330,W,14);g.fillStyle='#a8957a';g.fillRect(0,330,W,4);g.fillStyle='#2e241c';g.fillRect(0,344,W,5);g.fillStyle='rgba(0,0,0,.2)';for(let x=0;x<W;x+=34)g.fillRect(x,334,2,9)},
 // auringonlasku tasanteella
 plat:g=>{const rn=seeded(31);tkGrad3(g,0,300,'#2b1a52','#d8607a','#ffb06a');g.fillStyle='#fff';for(let i=0;i<50;i++){g.globalAlpha=.1+rn()*.4;g.fillRect(rn()*W,rn()*120,1.4,1.4)}g.globalAlpha=1;
  g.save();g.globalCompositeOperation='lighter';glow(g,160,290,220,'rgba(255,180,120,.5)');g.restore();
  tkRange(g,rn,320,6,120,220,'#5a3c70','rgba(255,214,200,.55)');tkRange(g,rn,340,8,40,120,'#3a2a50',null);
  tkGrad(g,326,H,'#6a5048','#2a2024');g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<50;i++)ell(g,rn()*W,340+rn()*180,12+rn()*30,3+rn()*6);
  g.fillStyle='#4a3a3a';for(let i=0;i<14;i++){const x=rn()*W,y=350+rn()*160;ell(g,x,y,8+rn()*10,5+rn()*5)}
  g.fillStyle='rgba(255,170,130,.12)';ell(g,400,H-20,420,50)}};
function tkTwinkle(g,t){if(!TK_TW){const rn=seeded(77);TK_TW=[];for(let i=0;i<26;i++)TK_TW.push([rn()*W,rn()*300,rn()*7])}
 g.fillStyle='#fff';for(const s of TK_TW){g.globalAlpha=tkCalm()?.8:.3+.7*Math.abs(Math.sin(t*1.3+s[2]));g.fillRect(s[0]-1,s[1]-1,3,3);if(g.globalAlpha>.8)g.fillRect(s[0]-3,s[1]+.2,7,1)}g.globalAlpha=1}
function tkGlowL(g,x,y,r,col,a){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a==null?1:a;glow(g,x,y,r,col);g.restore()}
function tkCone(g,x,y,dir,len,hw,a){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,246,200,'+a+')';poly(g,[x,y,x+dir*len,y-hw,x+dir*len,y+hw]);g.fillStyle='rgba(255,246,200,'+a*.7+')';poly(g,[x,y,x+dir*len*.7,y-hw*.55,x+dir*len*.7,y+hw*.55]);g.restore()}
function tkBar(g,x,y,w,h,v,col,txt){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=col;g.fillRect(x,y,w*tkLim(v,0,1),h);if(txt)label(txt,x+w/2,y+h/2+1,12)}

// Matkailuauto (kylki, oikealle päin): x,y = renkaiden pohja
function tkVan(g,x,y,s,tilt,spin,lit){g.save();g.translate(x,y);g.rotate(tilt||0);g.scale(s,s);shadow(g,0,1,82);
 g.fillStyle='#d9d2bc';g.beginPath();g.roundRect(-74,-72,148,58,[12,22,5,5]);g.fill();g.fillStyle='#efe9d6';g.beginPath();g.roundRect(-74,-72,148,30,[12,22,0,0]);g.fill();
 g.fillStyle='#2f9aa8';g.fillRect(-74,-42,148,6);g.fillStyle='#e2504c';g.fillRect(-74,-35,148,3);
 g.fillStyle=lit?'#ffd88a':'#3b4a66';g.fillRect(-60,-64,24,17);g.fillRect(-32,-64,24,17);g.fillRect(-4,-64,20,17);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-60,-64,24,3);g.fillRect(-32,-64,24,3);g.fillRect(-4,-64,20,3);
 g.fillStyle='#3b4a66';poly(g,[34,-68,58,-68,70,-44,34,-44]);g.fillStyle='rgba(255,255,255,.25)';poly(g,[38,-66,46,-66,40,-46,36,-46]);
 g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.2;g.strokeRect(22,-66,12,50);
 g.fillStyle='#8a5a38';g.fillRect(-56,-80,52,8);g.fillStyle='#5a3a24';g.fillRect(-56,-80,52,2);g.fillStyle='#4a3a64';g.fillRect(-10,-78,22,6);
 /* kierros 11: markiisi, lyhtyköynnös, tarra ja takavalo */g.fillStyle='#e2504c';poly(g,[-64,-49,-18,-49,-22,-42,-68,-42]);g.fillStyle='#fff3d8';poly(g,[-50,-49,-40,-49,-44,-42,-54,-42]);poly(g,[-36,-49,-26,-49,-30,-42,-40,-42]);
  g.strokeStyle='#4a3a2a';g.lineWidth=1.2;g.beginPath();g.moveTo(-70,-74);g.quadraticCurveTo(-20,-66,34,-74);g.stroke();
  for(let i=0;i<7;i++){const bx=-66+i*16,by=-70+Math.sin(i/6*Math.PI)*4;g.fillStyle=lit?TK_PAL[i&3]:'#5a5a6a';g.beginPath();g.arc(bx,by,2,0,7);g.fill()}
  g.fillStyle='#2f9aa8';g.beginPath();g.arc(24,-22,5,0,7);g.fill();g.fillStyle='#fff';poly(g,[21,-23,24,-27,27,-23]);g.fillStyle=lit?'#ff4a3a':'#6a2a2a';g.fillRect(-78,-30,4,8);
  g.fillStyle='#8a8a94';g.fillRect(66,-22,10,6);g.fillStyle=lit?'#fff3a0':'#cfc8a0';g.beginPath();g.arc(70,-34,5,0,7);g.fill();g.fillStyle='#e2504c';g.fillRect(-76,-34,3,7);
 [-44,44].forEach(wx=>{g.fillStyle='#2a2630';g.beginPath();g.arc(wx,-13,17,Math.PI,0);g.fill();g.fillStyle='#16131a';g.beginPath();g.arc(wx,-13,14,0,7);g.fill();g.fillStyle='#8a8a94';g.beginPath();g.arc(wx,-13,6,0,7);g.fill();
  g.strokeStyle='#cfcfd8';g.lineWidth=2;for(let i=0;i<4;i++){const a=(spin||0)+i*Math.PI/2;g.beginPath();g.moveTo(wx,-13);g.lineTo(wx+Math.cos(a)*6,-13+Math.sin(a)*6);g.stroke()}});
 g.restore()}
// Nopea maastoauto: dir 1 = oikealle, -1 = vasemmalle
function tkJeep(g,x,y,s,dir,spin,lit){g.save();g.translate(x,y);g.scale(s*(dir||1),s);shadow(g,0,1,72);
 g.fillStyle='#3d5a3c';g.beginPath();g.roundRect(-58,-50,116,32,6);g.fill();g.fillStyle='#4a6c48';g.beginPath();g.roundRect(-58,-50,116,12,[6,6,0,0]);g.fill();g.fillStyle='#e0852e';g.fillRect(-58,-32,116,4);
 g.fillStyle='#3d5a3c';poly(g,[-6,-50,2,-72,34,-72,44,-50]);g.fillStyle='#2c3a4e';poly(g,[0,-52,6,-68,30,-68,38,-52]);g.fillStyle='rgba(255,255,255,.22)';poly(g,[8,-66,16,-66,10,-54,4,-54]);
 g.strokeStyle='#222';g.lineWidth=2;g.beginPath();g.moveTo(-58,-50);g.lineTo(-58,-62);g.lineTo(-8,-62);g.lineTo(-8,-50);g.stroke();
 g.fillStyle='#222';g.fillRect(-2,-77,40,4);g.fillStyle=lit?'#fff6b0':'#aaa';for(let i=0;i<5;i++)g.fillRect(2+i*8,-81,5,4);
 g.fillStyle='#16131a';g.beginPath();g.arc(-62,-34,10,0,7);g.fill();g.fillStyle='#8a8a94';g.beginPath();g.arc(-62,-34,4,0,7);g.fill();
 g.fillStyle=lit?'#fffbd0':'#ccc';g.beginPath();g.arc(56,-38,5.5,0,7);g.fill();g.fillStyle='#222';g.fillRect(52,-24,10,5);
 g.strokeStyle='#333';g.lineWidth=1.4;g.beginPath();g.moveTo(-50,-62);g.lineTo(-54,-96);g.stroke();g.fillStyle='#e2504c';poly(g,[-54,-96,-40,-92,-54,-86]);
 [-36,36].forEach(wx=>{g.fillStyle='#16131a';g.beginPath();g.arc(wx,-18,18,0,7);g.fill();g.fillStyle='#2a2630';for(let i=0;i<10;i++){const a=(spin||0)+i*.628;g.fillRect(wx+Math.cos(a)*17-1.5,-18+Math.sin(a)*17-1.5,3,3)}g.fillStyle='#9a9aa4';g.beginPath();g.arc(wx,-18,8,0,7);g.fill();g.fillStyle='#555';g.beginPath();g.arc(wx,-18,3,0,7);g.fill()});
 g.restore()}
function tkRock(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);shadow(g,0,2,40);g.fillStyle='#5a5448';poly(g,[-40,0,-34,-34,-10,-52,18,-48,38,-26,42,0]);g.fillStyle='#7a7466';poly(g,[-34,-34,-10,-52,18,-48,6,-30,-20,-24]);g.fillStyle='rgba(0,0,0,.25)';poly(g,[18,-48,38,-26,42,0,22,0,26,-24]);g.fillStyle='rgba(255,255,255,.12)';poly(g,[-30,-30,-12,-48,-6,-40,-24,-26]);g.restore()}
function tkFruit(g,x,y,k,r){r=r||6;g.save();g.translate(x,y);
 if(k===0){g.fillStyle='#ff9a2e';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(-r*.3,-r*.3,r*.3,0,7);g.fill()}
 else if(k===1){g.fillStyle='#e2504c';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='#3a8a3a';poly(g,[0,-r,r*.7,-r*1.5,r*.2,-r*.6])}
 else if(k===2){g.fillStyle='#3f9a4a';g.beginPath();g.arc(0,0,r*1.2,0,7);g.fill();g.strokeStyle='#1f6a2a';g.lineWidth=1.4;g.beginPath();g.arc(0,0,r*1.2,-1,1);g.moveTo(0,-r*1.2);g.lineTo(0,r*1.2);g.stroke()}
 else{g.fillStyle='#bcd04a';g.beginPath();g.ellipse(0,r*.2,r*.8,r*1.1,0,0,7);g.fill();g.fillStyle='#8a6a30';g.fillRect(-1,-r*1.2,2,r*.5)}
 g.restore()}
// Vuohi: o={d:suunta,c,k:värit,big,walk,ph,eat}; x,y = jalkojen kohta
function tkGoat(g,x,y,s,o){const d=o.d||1,big=!!o.big,c=o.c||'#e6dcc4',k=o.k||'#a89a7c',w=o.walk?Math.sin((o.ph||0)*8)*4:0,hx=o.eat?38:34,hy=o.eat?-12:-44;
 g.save();g.translate(x,y);g.scale(s*d,s);shadow(g,0,0,big?36:26);g.lineCap='round';g.strokeStyle=k;g.lineWidth=big?5.5:4;
 [[-17,w],[-10,-w],[11,-w],[18,w]].forEach(([lx,a])=>{g.beginPath();g.moveTo(lx,-17);g.lineTo(lx+a*.5,-1);g.stroke()});
 g.fillStyle=k;ell(g,0,-24,26,14);g.fillStyle=c;ell(g,0,-26,25,13);g.fillStyle='rgba(255,255,255,.2)';ell(g,-4,-32,14,4);g.fillStyle=c;poly(g,[-24,-30,-32,-38,-26,-24]);
 g.fillStyle=c;poly(g,[14,-36,24,-30,hx-4,hy+8,hx-10,hy-4]);ell(g,hx,hy,10,6.5);g.fillStyle=k;ell(g,hx+8,hy+2,5,4);g.fillStyle='#1a1410';g.beginPath();g.arc(hx+2,hy-2,1.5,0,7);g.fill();
 g.fillStyle=k;poly(g,[hx-6,hy-5,hx-14,hy-2,hx-7,hy+1]);poly(g,[hx+4,hy+5,hx+10,hy+16,hx,hy+8]);
 g.strokeStyle=big?'#d8cdb0':'#cfc4a8';g.lineWidth=big?5:2.4;g.beginPath();g.moveTo(hx-3,hy-5);g.quadraticCurveTo(hx-8,hy-(big?32:12),hx-(big?28:12),hy-(big?18:5));g.stroke();
 if(big){g.strokeStyle='rgba(60,40,20,.5)';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(hx-8-i*3,hy-14-i*4);g.lineTo(hx-3-i*3,hy-10-i*4);g.stroke()}}
 else{g.fillStyle='#e8c24a';g.beginPath();g.arc(hx-5,hy+11,2.6,0,7);g.fill()}
 g.restore()}
function tkSheep(g,x,y,s,ph){g.save();g.translate(x,y);g.scale(s,s);shadow(g,0,0,18);g.strokeStyle='#2a2420';g.lineWidth=2.4;g.beginPath();g.moveTo(-6,-8);g.lineTo(-6,0);g.moveTo(6,-8);g.lineTo(6,0);g.stroke();
 g.fillStyle='#f4f0e4';[[-8,-14,9],[0,-17,10],[8,-14,9],[-2,-10,10]].forEach(([a,b,r])=>{g.beginPath();g.arc(a,b,r,0,7);g.fill()});g.fillStyle='#3a2e28';ell(g,13,-15+Math.sin(ph||0)*1,5,4.5);g.restore()}
function tkDove(g,x,y,s,ph){g.save();g.translate(x,y);g.scale(s,s);const f=Math.sin(ph)*.8;
 g.fillStyle='#e8e8f0';ell(g,0,0,12,6);ell(g,11,-3,4.5,4);g.fillStyle='#d8a050';poly(g,[15,-3,20,-2,15,-1]);g.fillStyle='#c8c8d8';poly(g,[-10,0,-22,3,-22,-3]);
 g.fillStyle='#fff';g.save();g.rotate(-f);poly(g,[-2,-1,6,-16,-12,-14,-8,-2]);g.restore();g.fillStyle='#f4f4fa';g.save();g.rotate(f*.5);poly(g,[-2,1,4,10,-8,8]);g.restore();g.fillStyle='#222';g.beginPath();g.arc(12,-4,.9,0,7);g.fill();g.restore()}
// kierros 12: kolmiolavan banderolli – pelaajan logo ja artistinimi kankaalla, joka roikkuu narusta kolmion sisällä (piirretään DJ:n taakse)
function tkBanner(g,x,y,t,on,beat,calm){const sw=calm||!on?0:Math.sin(t*1.8)*1.5,nm=ulArt(),tn=nm.length>13?nm.slice(0,12)+'…':nm;
 g.strokeStyle='#6a4630';g.lineWidth=2.5;g.beginPath();g.moveTo(x-32,y);g.lineTo(x+32,y);g.stroke();
 if(on&&!calm)tkGlowL(g,x,y+14,46,'rgba(160,120,255,.5)',.25+.2*beat);
 g.fillStyle='#1c1238';poly(g,[x-28,y+1,x+28,y+1,x+28+sw,y+28,x-28+sw,y+28]);g.strokeStyle=on?'#ffd24a':'#8a7040';g.lineWidth=1;g.beginPath();g.moveTo(x-28,y+1);g.lineTo(x+28,y+1);g.lineTo(x+28+sw,y+28);g.lineTo(x-28+sw,y+28);g.closePath();g.stroke();
 if(!ulLogoDraw(g,x-23+sw/2,y+3,46,16,{}))txt(g,tn,x+sw/2,y+11,'700 9px system-ui,sans-serif','#fff');
 txt(g,tn,x+sw/2,y+23,'700 7px system-ui,sans-serif',on?'#ffd24a':'#b8a070');
 for(let i=0;i<4;i++){g.fillStyle=TK_PAL[i];g.fillRect(x-24+i*16+sw,y+28,3,4)}}
// Pieni kolmion muotoinen lavahökötys: x = keskikohta, by = lavan pohja
function tkTri(g,x,by,w,h,t,beat,on,dj,calm){const hw=w/2,ay=by-h,b9=by-9;shadow(g,x,by+2,hw*1.15);
 g.fillStyle='#34261c';g.fillRect(x-hw-10,by-9,w+20,13);g.fillStyle='#5a4030';g.fillRect(x-hw-10,by-9,w+20,3);
 g.fillStyle='#0b0924';poly(g,[x-hw,b9,x,ay,x+hw,b9]);
 if(on){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(110,80,255,'+(.3+.2*beat).toFixed(2)+')';poly(g,[x-hw*.82,b9,x,ay+h*.13,x+hw*.82,b9]);g.fillStyle='rgba(255,170,100,'+(.2+.12*beat).toFixed(2)+')';poly(g,[x-hw*.52,b9,x,ay+h*.4,x+hw*.52,b9]);g.restore()}
 g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.4;for(let i=1;i<4;i++){const ya=ay+i*h*.15,hh=hw*(1-i*.17);g.beginPath();g.moveTo(x-hh,b9);g.lineTo(x,ya);g.lineTo(x+hh,b9);g.stroke()}
 tkBanner(g,x,by-104,t,on,beat,calm);
 if(dj){guy(g,x,by-14,DJLOOK,t,false,on?beat*3:0)}
 g.fillStyle='#1d1a27';g.fillRect(x-30,by-30,60,15);g.fillStyle=on?'#9fe8ff':'#2a3a44';g.fillRect(x-24,by-28,48,5);for(let i=0;i<7;i++){g.fillStyle=on?TK_PAL[(i+Math.floor(t*6))&3]:'#3a3648';g.fillRect(x-26+i*8,by-20,5,3)}
 g.lineJoin='round';g.strokeStyle='#8a5a38';g.lineWidth=9;g.beginPath();g.moveTo(x-hw,b9);g.lineTo(x,ay);g.lineTo(x+hw,b9);g.stroke();g.strokeStyle='#c08a58';g.lineWidth=2.4;g.beginPath();g.moveTo(x-hw+4,b9-3);g.lineTo(x-1,ay+6);g.stroke();
 const cy=b9-(h-9)*.42,ch=hw*.58;g.strokeStyle='#6a4630';g.lineWidth=5;g.beginPath();g.moveTo(x-ch,cy);g.lineTo(x+ch,cy);g.stroke();
 for(let i=1;i<9;i++){const u=i/9,p=[[x-hw+hw*u,b9-(h-9)*u],[x+hw-hw*u,b9-(h-9)*u]];for(let q=0;q<2;q++){const al=calm?.9:.55+.4*Math.sin(t*3+i*1.3+q);g.fillStyle=TK_PAL[(i+q)&3];g.globalAlpha=on?al:.35;g.beginPath();g.arc(p[q][0],p[q][1],2.6,0,7);g.fill()}}g.globalAlpha=1;
 g.strokeStyle='#555';g.lineWidth=1.6;g.beginPath();g.moveTo(x,ay);g.lineTo(x,ay-18);g.stroke();g.fillStyle='#ffd84a';poly(g,[x,ay-18,x+15,ay-13,x,ay-8]);
 [-1,1].forEach(sd=>{const sx=x+sd*(hw+22);g.fillStyle='#15131c';g.fillRect(sx-14,by-46,28,42);g.strokeStyle='#3a3648';g.strokeRect(sx-14,by-46,28,42);[-30,-14].forEach(yy=>{g.fillStyle='#2b2838';g.beginPath();g.arc(sx,by+yy,8+(on?beat*1.6:0),0,7);g.fill();g.fillStyle='#4a4660';g.beginPath();g.arc(sx,by+yy,3,0,7);g.fill()})});
 /* kierros 11: viirinauha kärjestä kaiutintorneihin, riippulyhdyt ja lavan eteen leijuva savu */
  [-1,1].forEach(sd=>{const ex=x+sd*(hw+22),ey=by-46;g.strokeStyle='rgba(30,24,40,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(x,ay);g.quadraticCurveTo(x+sd*hw*.7,ay+h*.5,ex,ey);g.stroke();
   for(let i=1;i<7;i++){const u=i/7,fx=(1-u)*(1-u)*x+2*(1-u)*u*(x+sd*hw*.7)+u*u*ex,fy=(1-u)*(1-u)*ay+2*(1-u)*u*(ay+h*.5)+u*u*ey;g.fillStyle=TK_PAL[(i+(sd>0?1:0))&3];g.globalAlpha=on?.95:.55;poly(g,[fx-3,fy,fx+3,fy,fx,fy+8+(calm?0:Math.sin(t*3+i)*1.5)])}g.globalAlpha=1});
  [-.34,.34].forEach(u=>{const lx=x+u*w,ly=by-30;g.strokeStyle='#3a2a1c';g.lineWidth=1;g.beginPath();g.moveTo(lx,ly-14);g.lineTo(lx,ly);g.stroke();g.fillStyle=on?'#ffb347':'#5a4a38';g.beginPath();g.arc(lx,ly+3,4.5,0,7);g.fill()});
  if(on&&!calm){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const k=((t*.3+i/5)%1);g.fillStyle='rgba(160,140,255,'+((1-k)*.1).toFixed(3)+')';g.beginPath();g.ellipse(x+Math.sin(k*5+i*2)*hw*.6,by-4-k*40,16+k*26,5+k*7,0,0,7);g.fill()}g.restore()}
  if(on&&!calm)tkGlowL(g,x,by-50,hw*1.1,'rgba(150,110,255,.45)',.35+.3*beat)}
// Party.js kutsuu tätä, kun Turkin keikan lava piirretään (ctx on kameransiirretty)
function tkStageDraw(g,t,beat,resident,s,ce,on,calm,lite,ph){tkTri(g,s.x,s.y-12,170,130,t,beat,on,resident,calm)}

// DJ-näkymän Turkki-teema (dj.js:n DJ_VEN/DJ_TH/DJ_PTS-rekisterit; jos niitä ei ole, keikka käyttää metsäteemaa)
if(typeof DJ_VEN!=='undefined'&&!DJ_VEN.turkki){DJ_VEN.turkki={n:LL('Turkin vuoristo','Turkish Mountains'),crowd:22,las:2,bm:3,smoke:0};
 if(typeof DJ_PTS!=='undefined')DJ_PTS.turkki=[[90,70,40,1],[710,70,40,3],[400,36,30,0],[240,150,34,2],[560,150,34,0]];
 if(typeof DJ_TH!=='undefined')DJ_TH.turkki=(g,r)=>{let gr=g.createLinearGradient(0,0,0,170);gr.addColorStop(0,'#01030c');gr.addColorStop(1,'#1c2a58');g.fillStyle=gr;g.fillRect(0,0,W,170);
  g.fillStyle='rgba(190,200,255,.1)';for(let i=0;i<9;i++)ell(g,i*100,60+Math.sin(i)*14,130,16);
  /* kierros 11: Linnunrata-kaista */g.save();g.translate(400,70);g.rotate(-.18);for(let i=-3;i<=3;i++)glow(g,i*130,0,110,'rgba(150,160,240,.09)');for(let i=0;i<420;i++){const x=(r()+r()+r()-1.5)*700,y=(r()+r()+r()-1.5)*50;g.fillStyle='rgba(225,232,255,'+(.08+r()*.3).toFixed(2)+')';g.fillRect(x,y,1+r()*1.1,1+r()*1.1)}g.restore();
   for(let i=0;i<130;i++){g.fillStyle='rgba(255,255,255,'+(.2+r()*.7).toFixed(2)+')';g.fillRect(r()*W,r()*120,1.5,1.5)}
  for(let x=-30,k=0;x<W+60;x+=120+r()*60,k++){const hh=60+r()*60;g.fillStyle=k%2?'#141a30':'#0e1224';poly(g,[x-100,170,x,170-hh,x+100,170]);g.fillStyle='rgba(180,200,255,.4)';poly(g,[x-24,170-hh+28,x,170-hh,x+24,170-hh+28,x+10,170-hh+22,x,170-hh+32,x-10,170-hh+22])}
  g.fillStyle='#04070e';for(let x=0;x<W;x+=28+r()*12){const hh=30+r()*22;poly(g,[x-10,172,x,172-hh,x+10,172])}
  [[70,40],[730,40]].forEach(([x,y])=>{g.fillStyle='#8a5a38';poly(g,[x-36,170,x,y,x+36,170]);g.fillStyle='#0b0924';poly(g,[x-26,170,x,y+16,x+26,170]);g.fillStyle='#ffd84a';poly(g,[x,y,x+10,y+4,x,y+8])});
  g.fillStyle='#2a3430';g.fillRect(0,168,W,140);for(let i=0;i<300;i++){g.fillStyle=r()<.5?'rgba(220,230,255,.07)':'rgba(0,0,0,.14)';g.fillRect(r()*W,170+r()*130,2,3)}
  [[120,262,1],[690,258,.8]].forEach(([x,y,s])=>{g.fillStyle='#5a5a66';ell(g,x,y,30*s,16*s);g.fillStyle='#7a7a88';ell(g,x-5,y-5*s,18*s,9*s)})}}

// ---------- Näkymien piirto ----------
const TK_NAME={drive:LL('Matka vuorille','Journey to the Mountains'),night:LL('Eksyksissä','Lost'),rescue:LL('Maastoauto','Off-road Car'),gig1:LL('Yö 1','Night 1'),day2:LL('Päivä 2','Day 2'),follow:LL('Vuohien perässä','Following the Goats'),gig2:LL('Yö 2','Night 2'),end:LL('Kotimatka','Journey Home')};
function tkDraw(g){const T=tkT();if(!T){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 const G=TK_G,is=(k,id)=>G&&G.k===k&&(!id||G.id===id)?G:null;
 if(T.ph==='drive')tkDrawRoad(g,T,is('push'));
 else if(T.ph==='night')tkDrawNight(g,T);
 else if(T.ph==='rescue')tkDrawRescue(g,T,is('cut','rescue'));
 else if(T.ph==='day2')tkDrawGoat(g,T,is('goat'));
 else if(T.ph==='follow'){if(T.fs===0)tkDrawLedge(g,T,is('ledge'));else if(T.fs===1)tkDrawSham(g,T,is('sham'));else tkDrawBeg(g,T,is('cut','beg'))}
 else tkDrawArrive(g,T);
 g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,24);label(LL('🏔️ Turkki · ','🏔️ Turkey · ')+(TK_NAME[T.ph]||''),230,12,13);label(S.money+' €',730,12,13);
 if(tkQuitOk()){if(!tkMob())label(LL('Esc: keskeytä','Esc: stop'),620,12,12);else try{mbxDraw(g)}catch(e){}}}
function tkDrawRoad(g,T,G){const t=time,ob=T.ob|0,push=G&&G.k==='push',calm=tkCalm();
 g.drawImage(tkBg('road'),0,0);g.fillStyle='rgba(6,4,28,'+(.1*ob).toFixed(2)+')';g.fillRect(0,0,W,H);
 if(ob===1){const pos=push?G.pos:0,vx=190+Math.min(1,pos)*430,st=push&&pos<1,spin=st?t*16:0;
  g.fillStyle='#07070b';g.beginPath();g.moveTo(130,372);for(let x=130;x<=730;x+=30)g.lineTo(x,370+Math.sin(x*.05)*3);g.lineTo(730,444);for(let x=730;x>=130;x-=30)g.lineTo(x,442+Math.sin(x*.07)*3);g.closePath();g.fill();
  g.fillStyle='rgba(120,130,170,.22)';for(let i=0;i<10;i++){const x=150+((i*61+t*8)%570);g.fillRect(x,378+(i%4)*14,24,2)}
  tkVan(g,vx,432,1.1,st?Math.sin(t*22)*.012:0,spin,true);
  g.fillStyle='#07070b';g.beginPath();g.moveTo(100,425);for(let x=100;x<=760;x+=22)g.lineTo(x,424+Math.sin(x*.09+t)*2.4);g.lineTo(760,450);g.lineTo(100,450);g.fill();
  g.fillStyle='rgba(160,170,210,.25)';for(let i=0;i<14;i++)ell(g,120+i*46,438+(i%3)*2,12,1.6);
  if(!calm){g.fillStyle='#07070b';for(let i=0;i<6;i++){const bx=180+i*95+Math.sin(t*1.7+i)*4,r=3+Math.abs(Math.sin(t*2+i*1.9))*3;g.beginPath();g.arc(bx,436,r,0,7);g.fill();g.fillStyle='rgba(180,190,230,.3)';g.beginPath();g.arc(bx-1,435,r*.4,0,7);g.fill();g.fillStyle='#07070b'}}
  [TK_L.tepi,TK_L.nelli,TK_L.jope,PLOOK].forEach((L,i)=>{const px=vx-98-i*26,lean=st?.2+Math.sin(t*9+i)*.04:.05;g.save();g.translate(px+(st?Math.sin(t*13+i)*2:0),438);g.rotate(lean);guy(g,0,0,L,t*.4,false,0);g.restore()});
  if(push){for(const q of G.parts){g.globalAlpha=Math.min(1,q.l*2);g.fillStyle='#050508';g.beginPath();g.arc(q.x,q.y,q.s,0,7);g.fill()}g.globalAlpha=1;
   const ph=(G.t%.55)/.55;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(230,36,340,50);g.fillStyle='#2a3a2a';g.fillRect(250+TK_PW0*300,44,(TK_PW1-TK_PW0)*300,18);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(250,44,300,18);g.fillStyle=G.fl>0?'#7dff6a':'#fff';g.fillRect(250+ph*300-3,40,6,26);
   tkBar(g,250,70,300,8,G.pos,'#ffb347');label(G.msgT>0?G.msg:(MB?LL('Napauta ruutua vihreällä alueella','Tap the screen in the green zone'):LL('E / välilyönti vihreällä alueella','E / space in the green zone')),400,98,14,G.msgT>0?'#7dff6a':'#fff');label(LL('Auto etenee ','Van progress ')+Math.round(Math.min(1,G.pos)*100)+' %',400,114,12)}}
 else{tkVan(g,ob===0?200:210,432,1.1,0,0,true);[TK_L.tepi,TK_L.nelli].forEach((L,i)=>guy(g,300+i*26,440,L,t*.2,false,0));
  if(ob===0){[[540,430,1.5],[600,436,1.1],[505,418,1.2],[560,404,1.4],[640,440,.8]].forEach(p=>tkRock(g,p[0],p[1],p[2]));
   if(!calm){g.fillStyle='#6a6458';for(let i=0;i<6;i++){const u=(t*.8+i*.37)%1;g.fillRect(500+i*28+Math.sin(i)*8,250+u*170,3,3)}g.fillStyle='rgba(180,170,150,.18)';for(let i=0;i<4;i++)ell(g,520+i*36,400-((t*6+i*9)%30),26+i*3,10)}}
  else{for(let i=0;i<16;i++){const x=440+(i%8)*38+Math.sin(t*.8+i)*5,y=398+Math.floor(i/8)*30+(i%3)*4;tkSheep(g,x,y,1.05,t+i)}
   guy(g,690,432,{skin:'#c68650',hair:'#cfcfcf',shirt:'#8a5a38',pants:'#3b3020',hs:6,acc:'beard',dt:0},t*.3,false,0);g.strokeStyle='#5a3a24';g.lineWidth=3;g.beginPath();g.moveTo(704,436);g.lineTo(706,380);g.stroke()}}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,H-26,W,26);label(LL('Ystävät: Tepi, Nelli, Jope · matkaa vuorille','Friends: Tepi, Nelli, Jope · traveling to the mountains'),W/2,H-13,12)}
function tkDrawNight(g,T){const t=time,calm=tkCalm(),ag=Math.min(6,T.agit|0),cm=Math.min(1,(T.sp|0)/5);
 g.drawImage(tkBg('night'),0,0);tkTwinkle(g,t);
 if(!calm){const k=(t*.16)%1;if(k<.07){const u=k/.07;g.save();g.globalAlpha=1-u;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(560-u*320,60+u*120);g.lineTo(560-u*320+60,60+u*120-36);g.stroke();g.restore()}}
 tkGlowL(g,210,400,130,'rgba(255,200,120,.35)',.7);tkVan(g,210,458,1.1,0,0,true);
 guy(g,172,378,TK_L.nelli,t*.3,false,0);guy(g,226,378,TK_L.jope,t*.3,false,0);
 const sx=calm?0:Math.sin(t*38)*(ag*.35+(1-cm)*.6),ar=Math.round(255-135*cm),ag2=Math.round(110+120*cm),ab=Math.round(140+70*cm);
 tkGlowL(g,610,430,70+Math.sin(t*1.6)*8,'rgba('+ar+','+ag2+','+ab+',.5)',.8);
 guy(g,610+sx,458,TK_L.tepi,t,false,0);guy(g,545,460,PLOOK,t,false,0);
 if((T.sp|0)>0){g.strokeStyle='rgba(160,240,230,.35)';g.lineWidth=2;g.beginPath();g.arc(610,430,34+Math.sin(t*1.2)*8,0,7);g.stroke()}
 label(LL('Linnunrata kaartuu pään yllä','The Milky Way arches overhead'),400,52,14,'#cfe0ff')}
function tkDrawRescue(g,T,G){const t=G?G.t:0,bt=time,calm=tkCalm();
 g.drawImage(tkBg('night'),0,0);tkTwinkle(g,bt);
 if(t<6.2){tkVan(g,170,458,1.0,0,0,true);
  const u=Math.min(1,t/3),jx=1000-410*(1-Math.pow(1-u,2));
  if(t<7){tkCone(g,jx-60,430,-1,520,70,.16);tkJeep(g,jx,462,1.2,-1,t*20,true);
   if(!calm)for(let i=0;i<9;i++){const k=(t*1.4+i*.5)%2;g.fillStyle='rgba(150,140,130,'+(.28*(1-k/2)).toFixed(2)+')';ell(g,jx+70+i*20+k*20,456-k*14,14+k*14,8+k*9)}}
  const go=Math.max(0,Math.min(1,(t-3.2)/2.4));
  [[TK_L.tepi,300],[TK_L.nelli,330],[TK_L.jope,360],[PLOOK,390]].forEach(([L,x0],i)=>{const x=x0+(jx-70-x0)*go;g.globalAlpha=1-Math.max(0,(go-.85)/.15);guy(g,x,460+(i%2)*4,L,t*2,go>0&&go<1,go>0&&go<1?Math.abs(Math.sin(t*10+i))*5:0);g.globalAlpha=1});
  guy(g,jx-90,466,TK_L.kerem,bt,false,t>3?Math.abs(Math.sin(t*8))*3:0);guy(g,jx-112,468,TK_L.aylin,bt,false,0);
  if(t>2.4&&t<5.6){label(t<4?LL('Missä te olitte?!','Where were you?!'):LL('Hyppää kyytiin!','Hop in!'),jx-100,386,15,'#ffe066');if(t>3.4)label(LL('KENTTÄ!?','SIGNAL!?'),360,396,14,'#fff')}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,H-26,W,26);label(MB?LL('napauta ohittaaksesi','tap to skip'):LL('E / välilyönti ohittaa','E / space to skip'),W/2,H-13,12)}
 else{const sp=(t-6.2);
  g.save();g.globalAlpha=.9;const off=(sp*160)%W;g.fillStyle='#060b1a';for(let k=0;k<2;k++){g.beginPath();g.moveTo(-off+k*W,440);for(let x=0;x<=W;x+=20)g.lineTo(-off+k*W+x,410-Math.sin(x/W*Math.PI*4)*22-Math.sin(x/W*Math.PI*10)*6);g.lineTo(-off+k*W+W,440);g.fill()}g.restore();
  g.fillStyle='#090d16';g.fillRect(0,448,W,H-448);g.fillStyle='rgba(220,200,140,.5)';for(let x=-((sp*420)%90);x<W;x+=90)g.fillRect(x,486,44,4);
  const bx=400,by=462+Math.sin(sp*17)*3,tilt=Math.sin(sp*9)*.025;
  tkCone(g,bx+66,by-38,1,420,66,.15);
  g.save();g.translate(bx,by);g.rotate(tilt);g.translate(-bx,-by);
  [TK_L.tepi,TK_L.nelli,TK_L.jope,TK_L.aylin,PLOOK,TK_L.kerem].forEach((L,i)=>{const px=bx-40+(i%3)*30+(i>2?14:0),py=by-70-(i>2?10:0);g.save();g.translate(px,py);g.scale(.85,.85);guy(g,0,0,L,sp*3,false,Math.abs(Math.sin(sp*7+i*1.3))*10);g.restore()});
  tkJeep(g,bx,by,1.3,1,sp*30,true);g.restore();
  if(!calm)for(let i=0;i<10;i++){const k=(sp*1.8+i*.3)%1.6;g.fillStyle='rgba(150,140,130,'+(.25*(1-k/1.6)).toFixed(2)+')';ell(g,bx-90-k*160,by-4-k*10,10+k*16,6+k*8)}
  const W2=['HAHAHAHA!','HIHIHI','AHAHAHAA','Hehehe…','HAHAHA!!'];
  for(let i=0;i<7;i++){const x=120+((i*127+sp*60)%560),y=300-((sp*38+i*53)%130);g.globalAlpha=Math.max(0,1-((sp*38+i*53)%130)/130);label(W2[i%5],x,y,16+(i%3)*3,i%2?'#ffe066':'#ffb6e0')}g.globalAlpha=1;
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,H-26,W,26);label(LL('Kaikki nauravat hysteerisesti','Everyone is laughing hysterically'),W/2,H-13,13)}}
function tkCrowd(){if(!TK_CROWD){TK_CROWD=[];const rn=seeded(5);for(let i=0;i<22;i++)TK_CROWD.push({x:90+rn()*620,y:452+rn()*46,L:mkLook(),ph:rn()*6})}return TK_CROWD}
function tkDrawArrive(g,T){const t=time,bt=Math.abs(Math.sin(t*4));g.drawImage(tkBg(T.ph==='gig2'?'plat':'night'),0,0);if(T.ph!=='gig2')tkTwinkle(g,t);
 g.fillStyle='rgba(60,70,100,.18)';g.fillRect(0,440,W,H-440);tkTri(g,400,430,260,200,t,.3+.5*bt,true,true,tkCalm());
 for(const c of tkCrowd())guy(g,c.x,c.y,c.L,t*.4+c.ph,false,Math.abs(Math.sin(t*4+c.ph))*4);
 guy(g,200,440,TK_L.kerem,t,false,0);guy(g,620,440,TK_L.aylin,t,false,0);
 for(let i=0;i<10;i++){const x=40+i*80;g.strokeStyle='#14101c';g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x+30,40);g.stroke();tkGlowL(g,x+30,44,26,'rgba(255,190,100,.5)',.7)}
  tkFxArrive(g,t,T.ph==='gig2')}
// kierros 11: koiperhoset lyhtyjen ympärillä, matala vuoristosumu ja leirin kaasukeittimen höyry (reduceFx: vain pehmeä sumu)
function tkFxArrive(g,t,dusk){const calm=tkCalm();
 g.fillStyle=dusk?'rgba(255,170,130,.05)':'rgba(170,185,235,.06)';for(let i=0;i<4;i++){g.beginPath();g.ellipse(((i*240+t*(calm?2:9))%1000)-100,478+(i%2)*22,170,12,0,0,7);g.fill()}
 if(calm)return;
 if(!dusk){const k=(t+2)%8;if(k<1){const x=640-k*380,y=36+k*150;g.strokeStyle='rgba(255,255,255,'+(1-k).toFixed(2)+')';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+48,y-17);g.stroke()}} // kierros 12: tähdenlento
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const lx=70+i*80,a=t*(1.6+(i%3)*.4)+i*2.1,mx=lx+Math.cos(a)*(10+(i%3)*4),my=46+Math.sin(a*1.3)*(9+(i%2)*4);g.fillStyle='rgba(255,246,210,.85)';g.fillRect(mx,my,1.8,1.8)}g.restore();
 for(let k=0;k<5;k++){const a=((t*.45+k/5)%1);g.fillStyle='rgba(235,235,245,'+((1-a)*.22).toFixed(3)+')';g.beginPath();g.arc(330+Math.sin(a*7+k)*5,452-a*50,3+a*8,0,7);g.fill()}}
function tkDrawGoat(g,T,G){const t=time;g.drawImage(tkBg('day'),0,0);
 tkTri(g,TK_SX+60,330,140,110,t,.2,false,false,true);
 g.fillStyle='#6a5a48';g.fillRect(TK_SX-62,320,22,16);g.fillRect(TK_SX+172,322,26,14);g.fillStyle='#8a7258';g.fillRect(TK_SX-62,320,22,4);g.fillRect(TK_SX+172,322,26,4);
 if((T.broke|0)>0){g.strokeStyle='#e2504c';g.lineWidth=2;for(let i=0;i<Math.min(3,T.broke);i++){g.beginPath();g.moveTo(TK_SX-20+i*60,344);g.lineTo(TK_SX-6+i*60,352);g.moveTo(TK_SX-6+i*60,344);g.lineTo(TK_SX-20+i*60,352);g.stroke()}}
 g.fillStyle='#8a5a38';g.beginPath();g.roundRect(70,430,120,44,6);g.fill();g.fillStyle='#6a4426';g.fillRect(70,430,120,8);for(let i=0;i<9;i++)tkFruit(g,86+(i%5)*24,426-Math.floor(i/5)*8,i%4,(i%4===2)?7:6);
 const jump=G&&G.thr>.15?5:0;guy(g,300,462,PLOOK,t,false,jump);
 if(G){const L=[];if(G.buck)L.push({y:G.buck.y,f:()=>{const b=G.buck;tkGoat(g,b.x,b.y,1.7,{d:1,c:'#8a6a4a',k:'#4a3622',big:true,walk:b.state==='run'||b.state==='leave'||b.state==='rage',ph:b.ph*(b.state==='rage'?2:1),eat:b.state==='eat'});
   if(b.state==='daze')label('💫',b.x+30,b.y-110,22);if(b.state==='rage')label('💢',b.x+30,b.y-110,22);if(b.state==='eat'&&!tkCalm())label('♪',b.x+34,b.y-100-Math.sin(t*6)*3,16)}});
  for(const q of G.goats)if(!q.gone&&q.x>-60)L.push({y:q.y,f:()=>{tkGoat(g,q.x,q.y,1.05,{d:1,c:q.c[0],k:q.c[1],walk:q.state==='run'||q.state==='leave',ph:q.ph,eat:q.state==='eat'||q.state==='nib'});if(q.state==='eat')label('♥',q.x+10,q.y-56,14,'#ff7ad1')}});
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  for(const f of G.fly){const u=Math.min(1,f.t/f.d),x=300+(f.x-300)*u,y=420+(f.y-420)*u-Math.sin(u*Math.PI)*110;if(f.t<f.d)tkFruit(g,x,y,f.k,6);else{g.fillStyle='rgba(255,150,40,.5)';ell(g,f.x,f.y,10,4)}}
  for(const q of G.parts){g.globalAlpha=Math.min(1,q.l*2);g.fillStyle=q.c;g.fillRect(q.x-2,q.y-2,4,4)}g.globalAlpha=1;
  if(G.fr>0){const a=G.aim;g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.beginPath();g.arc(a.x,a.y,16+Math.sin(t*6)*2,0,7);g.moveTo(a.x-22,a.y);g.lineTo(a.x-8,a.y);g.moveTo(a.x+8,a.y);g.lineTo(a.x+22,a.y);g.moveTo(a.x,a.y-22);g.lineTo(a.x,a.y-8);g.moveTo(a.x,a.y+8);g.lineTo(a.x,a.y+22);g.stroke()}
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(10,30,200,46);label(LL('🍊 Hedelmiä: ','🍊 Fruit: ')+G.fr,110,44,15);label(LL('Vahinkoja: ','Damage: ')+(T.broke|0)+(G.st?LL(' · nakerrettu ',' · chewed ')+(T.nib|0):''),110,64,12);
  if(G.buck)tkBar(g,300,34,200,12,G.buck.fed/G.buck.need,'#7dff6a',LL('Pukin nälkä ','Billy goat\'s hunger ')+G.buck.fed+'/'+G.buck.need);
  else tkBar(g,300,34,200,12,G.goats.filter(q=>q.gone).length/Math.max(1,G.goats.length),'#7dff6a',LL('Lauma ohi','Herd passed'));
  label(G.msgT>0?G.msg:(MB?LL('Napauta kohdetta heittääksesi hedelmän','Tap the target to throw a fruit'):LL('Napauta tai E / välilyönti, kun tähtäin on kohdalla','Tap or E / space when the crosshair is on target')),400,500,14,G.msgT>0?'#ffe066':'#fff')}}
function tkDrawLedge(g,T,G){const t=time,p=G?G.p:0,b=G?G.b:0,px=110+p*520,sy=330;g.drawImage(tkBg('cliff'),0,0);
 for(let i=0;i<5;i++){const x=Math.min(760,px+90+i*58);tkGoat(g,x,sy,.7,{d:1,c:TK_GC[i%5][0],k:TK_GC[i%5][1],walk:true,ph:t+i})}
 g.save();g.translate(px,sy);g.rotate(b*.22);guy(g,0,0,PLOOK,t,true,0);g.restore();
 if(G&&G.fl>0){g.fillStyle='rgba(255,80,80,'+(G.fl*(tkCalm()?.15:.5)).toFixed(2)+')';g.fillRect(0,0,W,H)}
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(190,440,420,62);g.fillStyle='rgba(125,255,106,.35)';g.fillRect(400-.85*200,452,1.7*200,16);g.strokeStyle='#fff';g.strokeRect(200,452,400,16);g.fillStyle='#ffe066';g.fillRect(400+tkLim(b,-1,1)*200-4,446,8,28);
 tkBar(g,200,480,400,8,p,'#ffb347');label(G&&G.msgT>0?G.msg:(MB?LL('Napauta vasenta tai oikeaa puolta: merkki siirtyy sinne','Tap the left or right side: the marker moves there'):LL('← → / A D: merkki siirtyy sille puolelle','← → / A D: the marker moves to that side')),400,426,13,G&&G.msgT>0?'#ff9a8a':'#fff')}
function tkDrawSham(g,T,G){const t=time,s=G||{t:0,st:0};tkGrad3(g,0,H,'#050316','#2b1458','#0b2a30');
 const rn=seeded(9);g.fillStyle='#fff';for(let i=0;i<140;i++){g.globalAlpha=.2+.6*Math.abs(Math.sin(t*(.4+rn())+i));g.fillRect(rn()*W,rn()*H*.7,1.4,1.4)}g.globalAlpha=1;
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){g.strokeStyle='hsla('+(150+i*50+s.st*18)+',90%,60%,.16)';g.lineWidth=26-i*6;g.beginPath();for(let x=0;x<=W;x+=40){const y=100+i*34+Math.sin(x*.012+t*.6+i)*34;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.translate(W/2,235);for(let k=0;k<4;k++){g.rotate(t*.12*(k%2?-1:1));g.strokeStyle='hsla('+(260+k*30)+',80%,70%,.22)';g.lineWidth=2;g.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3*1,r=90+k*30;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}g.restore();
 g.fillStyle='#07100f';g.fillRect(0,H-70,W,70);
 for(let i=0;i<8;i++){const a=i*.785+t*.08;tkGoat(g,W/2+Math.cos(a)*250,420+Math.sin(a)*40,.85,{d:Math.cos(a)>0?-1:1,c:'#2a2640',k:'#14102a',ph:0})}
 g.save();g.translate(W/2,452);g.scale(1.8,1.8);guy(g,0,0,PLOOK,t,false,Math.abs(Math.sin(t*2.4*3.14159))*2);g.restore();
 const r=s.ring;if(r){const f=r.t/r.dur,rad=40+130*(1-f),wn=tkShWin(r),gl=f>=wn;g.save();g.globalCompositeOperation='lighter';
   g.strokeStyle='rgba(255,230,120,.38)';g.lineWidth=3;g.setLineDash([6,6]);g.beginPath();g.arc(W/2,235,40+130*(1-wn),0,7);g.stroke();g.setLineDash([]);g.lineWidth=gl?9:5;g.strokeStyle=gl?'rgba(255,240,140,.95)':'rgba(140,255,230,.7)';g.beginPath();g.arc(W/2,235,rad,0,7);g.stroke();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.arc(W/2,235,40,0,7);g.stroke();glow(g,W/2,235,gl?90:60,gl?'rgba(255,240,140,.5)':'rgba(120,255,220,.25)');g.restore();
  label(LL('Osumat ','Hits ')+r.hit+'/'+r.need,W/2,60,16,'#d8ffe8');label(MB?LL('napauta, kun valo on pisteessä','tap when the light is at the point'):LL('E / välilyönti, kun valo on pisteessä','E / space when the light is at the point'),W/2,84,13)}
 if(s.fl>0)label(s.ok?'✨':'…',W/2,235,40,s.ok?'#fff6a0':'#aab')}
function tkDrawBeg(g,T,G){const t=time;g.drawImage(tkBg('plat'),0,0);const bx=G?G.x:60;
 for(let i=0;i<5;i++)tkGoat(g,150+i*40,420+(i%2)*14,.9,{d:i%2?1:-1,c:TK_GC[i][0],k:TK_GC[i][1],ph:t,eat:i%2===0});
 guy(g,250,470,PLOOK,t,false,0);
 const hide=G&&G.s>=2&&bx>=598;
 if(!hide){g.save();g.translate(bx,400);guy(g,0,0,TK_L.beg,t*2,G&&(G.s===0||G.s===2),0);g.strokeStyle='#5a3a24';g.lineWidth=3;g.beginPath();g.moveTo(10,2);g.lineTo(12,-48);g.stroke();g.restore()}
 tkRock(g,640,418,1.9);
 if(G&&G.s===3){const u=G.t3;const dx=640+u*170,dy=330-u*85+Math.sin(u*9)*7,sc=Math.max(.35,1.1-u*.2);tkDove(g,dx,dy,sc,u*30);
  if(!tkCalm()){g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<4;i++){const k=(u*1.4+i*.25)%1;g.fillRect(640+(1.4+i*.2)*u*60-k*20,340+k*60,2,5)}}}
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,H-26,W,26);label(LL('Tasanne auringonlaskussa','The plateau at sunset'),W/2,H-13,12)}

// ================= KIERROS 13: Kolmio-kollektiivin vastavierailu, Skenevihko, festariesiintyjät =================
if(typeof UL_SV!=='undefined'&&!UL_SV.tk_felt){UL_SV.tk_felt={e:'🔺',n:LL('Kolmion muotoinen huopa','Triangle-Shaped Blanket'),d:LL('Kolmio-kollektiivin lahja. Kuvio on kolmio, ja toinen kolmio, ja jostain syystä myös kolmas.','A gift from Kolmio-kollektiivi. The pattern is a triangle, and another triangle, and for some reason a third.')};try{UL_SVCC.tk_felt='tk'}catch(e){}}
on('load',()=>{try{const k=tkS();for(const n of['vn','vp'])if(typeof k[n]!=='number'||!isFinite(k[n]))k[n]=0;if(typeof k.vy!=='number'||!isFinite(k.vy))k.vy=-1}catch(e){}});
// Kesällä Kolmio-kollektiivi voi ajaa Kaiku-autolla kylään (kerran kesässä, kun Turkissa on käyty). Ilmoitus tulee ensin lokiin, vierailu kartalle paluulla.
on('week',()=>{try{if(!S||!S.tk||!S.ia)return;const k=S.tk;
 if((k.trips|0)>0&&caSeason()===1&&k.vy!==tkYr()&&!k.vp&&!tkT()&&!(S.ia.trip)&&Math.random()<.3){k.vp=1;
  log('ev',LL('🚐 Joku kylällä väittää nähneensä tiellä kermanvärisen matkailuauton, jonka kyljessä lukee KAIKU.','🚐 Someone in the village claims to have seen a cream-colored camper van on the road, with KAIKU painted on its side.'))}}catch(e){}});
on('frame',()=>{if(!S||!S.tk||!S.tk.vp||dlg||P||screen!=='world'||tkT()||(S.ia&&S.ia.trip)||(typeof meView!=='undefined'&&meView)||(typeof woMg!=='undefined'&&woMg))return;S.tk.vp=0;try{tkVisit()}catch(e){}});
function tkVisit(){const k=tkS();k.vy=tkYr();k.vn=(k.vn|0)+1;tkSfx('door');save();
 const fin=(x,fx)=>{if(fx)fx();save();tkOk(LL('🚐 Kaiku lähtee','🚐 Kaiku Pulls Out'),x,()=>{})};
 tkSay(LL('🚐 Kaiku kylän tiellä','🚐 Kaiku on the Village Road'),LL('Tien päästä kuuluu tuttu, hieman rikkinäinen moottorin yskäisy. Kermanvärinen matkailuauto <b>Kaiku</b> kaartaa pihaan, ja ikkunasta heiluttaa Aylin. Kerem nousee ulos katsomaan suomalaista metsää kuin se olisi museo. "Lupasit, että metsä kuuntelee", hän sanoo. "Tulimme tarkistamaan." Takapenkillä on meloni ja termospullo.','From the end of the road comes a familiar, slightly broken cough of an engine. The cream-colored camper van <b>Kaiku</b> swings into the yard, and Aylin waves from the window. Kerem steps out and looks at the Finnish forest as if it were a museum. "You promised that the forest listens," he says. "We came to check." On the back seat are a melon and a thermos.'),[
  {t:LL('Isännöi: sauna ja makkara','Host them: sauna and sausages'),sub:S.money<40?LL('raha ei riitä (40 €)','not enough money (40 €)'):LL('−40 € · fanit +30 · inspiraatio +10 · maine +0,5','−40 € · fans +30 · inspiration +10 · fame +0.5'),dis:S.money<40,fn:()=>fin(LL('Kerem istuu saunan lauteilla kymmenen sekuntia ja ilmoittaa, että vuori oli helpompi. Aylin kiljuu ilosta, kun löylyä heitetään. Illalla grillillä paistuu makkaraa, ja Kerem kirjoittaa sinun kolmiosi vieraskirjaan kolmion. Aamulla Kaikun takapenkillä on jäänyt huopa: "Pidä. Se on sinun kolmiosi."','Kerem sits on the sauna bench for ten seconds and announces that the mountain was easier. Aylin squeals with joy when steam is thrown. In the evening sausages grill, and Kerem draws a triangle in your guest book. In the morning a blanket has been left on the back seat of Kaiku: "Keep it. It is your triangle."')+'<br><small>'+LL('Fanit +30, inspiraatio +10, maine +0,5.','Fans +30, inspiration +10, fame +0.5.')+'</small>',()=>{S.money-=40;try{caFans(30);caRep(.5)}catch(e){}S.insp=cl(S.insp+10);try{ulSv('tk_felt')}catch(e){}tkSfx('fire');log('good',LL('Kolmio-kollektiivi vieraili kylässä: sauna, makkaraa ja kolmiohuopa. Fanit +30.','Kolmio-kollektiivi visited the village: sauna, sausages and a triangle blanket. Fans +30.'));try{ulDiary('tk',LL('Kolmio-kollektiivi vieraili Suomessa: sauna ja makkaraa.','Kolmio-kollektiivi visited Finland: sauna and sausages.'))}catch(e){}})},
  {t:LL('Vie heidät metsään kuuntelemaan','Take them into the forest to listen'),sub:LL('−5 energiaa · inspiraatio +14 · uupumus −6','−5 energy · inspiration +14 · burnout −6'),fn:()=>fin(LL('Kävelette hiljaa mäntyjen alle. Kerem pysähtyy, sulkee silmänsä ja sanoo, että metsä soi d-molli-sävyssä. Aylin nauhoittaa kaiken puhelimella ja kuuntelee sitä tauotta kotimatkalla. Sieneen piiloutunut hämähäkki ei kommentoi.','You walk quietly in under the pines. Kerem stops, closes his eyes and says the forest rings in D minor. Aylin records everything on her phone and will listen to it nonstop on the way home. A spider hiding in a mushroom does not comment.')+'<br><small>'+LL('Inspiraatio +14, uupumus −6.','Inspiration +14, burnout −6.')+'</small>',()=>{S.energy=cl(S.energy-5);S.insp=cl(S.insp+14);try{caStress(-6)}catch(e){}tkSfx('bell',.7);try{ulDiary('tk',LL('Kolmio-kollektiivi kuunteli Suomen metsää kanssasi.','Kolmio-kollektiivi listened to the Finnish forest with you.'))}catch(e){}})},
  {t:LL('Kiitä, mutta jätä heidät lepäämään','Thank them, but let them rest'),sub:LL('inspiraatio +3','inspiration +3'),fn:()=>fin(LL('Jätät heidät pihalle, melonin ja termospullon kanssa. Kun palaat illalla, auto on poissa ja kuistilla on lappu: "Kiitos kolmiosta. Ensi syksynä sama paikka." Lapun kulmassa on pieni piirretty vuohi.','You leave them in the yard with the melon and the thermos. When you return in the evening the van is gone and there is a note on the porch: "Thanks for the triangle. Same place next autumn." In the corner of the note is a tiny drawn goat.'),()=>{S.insp=cl(S.insp+3)})}])}

function tkJournal(){const out=[];
 try{if(!S||!S.ia||!S.ia.muuk)return out;
  const k=S.tk||{},T=tkT(),rep=S.rep||0,s=caSeason(),yr=tkYr(),pos=((S.week-1)%48)+1,trips=k.trips|0,visited=k.yr===yr&&trips>0;
  if(T)out.push({id:'tk_trip',g:'matkat',e:'🔺',t:LL('Reissu Turkin vuorille kesken','Trip to the Turkish mountains underway'),d:LL('Kolmiolava odottaa vuoristokylän yläpuolella. Kaiku on pysäköity, ja Tepi, Nelli ja Jope nauravat jo.','The triangle stage waits above the mountain village. Kaiku is parked, and Tepi, Nelli and Jope are already laughing.'),s:'open',p:8,n:[Math.max(0,TK_PH.indexOf(T.ph)),TK_PH.length-1]});
  else if(!k.inv){
   if(rep>=15)out.push({id:'tk_r0',g:'matkat',e:'🏔️',t:LL('Vuoristossa jossain soi syksyisin','Somewhere in the Mountains Music Plays in Autumn'),d:rep>=35?LL('Kolmio-kollektiivin tähtibileet järjestetään syksyisin kolmion muotoisella lavalla. Kutsut menevät vain artisteille, joiden maine on kiirinyt kauas (maine 55+).','Kolmio-kollektiivi\'s star parties take place every autumn on a triangle-shaped stage. Invitations go only to artists whose fame has travelled far (fame 55+).'):LL('Kuulostaa siltä, että jossain kaukana vuorilla soi syksyisin jotain. Maine kiirii, kun kuuntelee tarkasti.','It sounds as if something plays somewhere far in the mountains in autumn. Fame travels when you listen closely.'),s:'rumor',p:4,n:[Math.round(rep),55]})}
  else if(!T){const base=Math.floor((S.week-1)/48)*48+25,wk=Math.max(ulSeasonWk(2),visited?base+48:0),now=s===2&&pos<=34&&!visited;
   out.push({id:'tk_inv',g:'matkat',e:'🔺',t:LL('Kolmio-kollektiivin tähtibileet','Kolmio-kollektiivi\'s Star Parties'),d:LL('Turkin vuoristossa soitetaan syksyisin kaksi yötä kolmiolavalla. Lennot '+TK_FLY+' €, matka kestää kaksi viikkoa.','Two nights are played on the triangle stage in the Turkish mountains every autumn. Flights '+TK_FLY+' €, the trip takes two weeks.')+(visited?LL(' Tämän syksyn matka on jo tehty.',' This autumn\'s trip is already done.'):''),s:now?'open':'cal',wk,p:now?7:4,loc:'matka'})}
  if(trips>0&&s===1&&k.vy!==yr)out.push({id:'tk_vis_r',g:'hahmot',e:'🚐',t:LL('Tuttu moottorin yskäisy','A Familiar Engine Cough'),d:LL('Kesäisin tiellä saattaa kuulua kermanvärisen matkailuauton ääni. Kolmio-kollektiivi pitää lupauksensa, joskus.','In summer the sound of a cream-colored camper van may be heard on the road. Kolmio-kollektiivi keeps its promises, sometimes.'),s:'rumor',p:3});
  if(trips>0&&S.ia.goat&&!k.ehon)out.push({id:'tk_ehon_r',g:'matkat',e:'🐐',t:LL('Vuohet menivät ylös','The Goats Went Up'),d:LL('Vuori neuvoi seuraamaan vuohia. Kun seuraavan kerran olet Turkissa, katso, mihin lauma menee.','The mountain advised following the goats. The next time you are in Turkey, watch where the herd goes.'),s:'rumor',p:4});
  if(k.ehon)out.push({id:'tk_ehon_d',g:'matkat',e:'🕊️',t:'EHON',d:LL('Muinaisen kerjäläisen kaikupaketti on studion bassossa.','The ancient beggar\'s echo pack lives in the studio bass.'),s:'done',p:1});
  if(trips>0)out.push({id:'tk_n',g:'ura',e:'🔺',t:LL('Turkin vuorikeikat','Turkish Mountain Gigs'),d:LL('Reissuja tehty: '+trips+(k.vn?'. Kolmio-kollektiivi on vieraillut kylässä '+k.vn+' kertaa.':'.'),'Trips made: '+trips+(k.vn?'. Kolmio-kollektiivi has visited the village '+k.vn+' time(s).':'.')),s:'done',p:1})
 }catch(e){}
 return out}
if(typeof jReg==='function')jReg(tkJournal);

window.FEST_ART=(window.FEST_ART||[]).concat([{id:'tk_kolmio',n:'Kolmio-kollektiivi',e:'🔺',look:TK_L.kerem,ok:()=>!!(S&&S.tk&&(S.tk.trips|0)>0),fee:400,draw:8,tag:LL('Turkin vuorten kolmiolava ja tähtitaivas mukana. Kaiku-matkailuauto ajaa lavan taakse ja jää sinne.','The triangle stage and starry sky of the Turkish mountains come along. The camper van Kaiku drives behind the stage and stays there.')}]);
// Mobiili (pystytaso): minipelien ja erikoisnäkymien canvas-tekstit isommiksi (label()-kääre hahmot.js:ssä); päällä vain näiden näkymien draw():n ajan
['trip','fish','yoga','shaman','intia','inside','lento','jrscene','turkki','matka'].forEach(k=>{const sc=SCREENS[k];if(!sc||typeof sc.draw!=='function'||sc.mbw)return;sc.mbw=1;const d=sc.draw;
 sc.draw=function(){MBL_ON=true;try{return d.apply(this,arguments)}finally{MBL_ON=false}}});
