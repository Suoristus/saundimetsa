// Käveltävät sisätilat, joilla on 3D-näkymä. Toiminnot ovat täällä, kuva tiedostoissa proto3d/rooms*.js.
// Ensitapaaminen ja viikoittainen käynti kulkevat aina vanhan valikon kautta.
function st2Joro(fn){const j=jrS();if(!j.met||j.last!==S.week||j.vst>=3&&!j.vstSeen)return CA_MENU.joro();fn()}
// K64 – kommuunin olohuone yhdistää muut huoneet.
const ST2_COMMUNE='kommuuni_olohuone';
const ST2_COMMUNE_ROOMS=[
 ['kommuuni_keittio',LL('Keittiö','Kitchen')],
 ['kommuuni_huone',LL('Oma huone','Your room')],
 ['kommuuni_studio',LL('Kellaristudio','Basement studio')],
 ['kommuuni_parveke',LL('Parveke','Balcony')],
 ['kommuuni_katto',LL('Kattoterassi','Roof terrace')]
];
function st2CommuneEnter(id=ST2_COMMUNE){
 if(!S||!caStadiKey()||S.sick>0||S.tour)return false;
 return siHkIn(id)
}
function st2CommuneDoors(){
 openDlg({title:LL('Rappukäytävä','Stairwell'),opts:[
  ...ST2_COMMUNE_ROOMS.map(([id,t])=>({t,fn:()=>st2CommuneEnter(id)})),CLOSE
 ]})
}
function st2CommuneStudio(){
 const go=()=>{setScreen('studio')};
 if(S.energy<30)return kpFlavor(LL('Kellaristudio','Basement studio'),LL('Biisin tekemiseen tarvitset 30 energiaa.','You need 30 energy to make a track.'));
 if(!caWkGuard(go))go()
}
function st2CommuneRest(){
 const rest=caWk('rest',()=>{S.energy=cl(S.energy+30+10*S.homeLv);caStress(-18);S.insp=cl(S.insp+5)});
 openDlg({title:LL('Oma huone','Your room'),opts:[{t:LL('Lepää viikko','Rest for a week'),fn:rest},CLOSE]})
}
function st2CommuneMoment(id,title,lines){
 const random=seeded(S.week*71+id.length*11);
 const line=lines[Math.floor(random()*lines.length)];
 kpWeekly(id,title,line,LL('Jää hetkeksi seuraan','Stay a while'),'insp',4)
}
function st2CommuneVisit(){
 caStadi(KP?'kaupunki':'home',true)
}

// ---------- K76: kylän muut sisätilat (vain 3D) ----------
// Mökki, Jörön tila, kaupat, varasto ja sauna ovat käveltäviä huoneita, kun 3D-näkymä on mallintanut ne (proto3d/rooms-kyla.js).
// 3D asettaa SI_KY.on-funktion (proto3d/shop.js). Latauksen aikana (SM3D_LATAA) huone odottaa esiripun takana. Ilman sitä ovi avaa paikan valikon.
// Kohteet avaavat samat valikot kuin ennenkin: hinnat, vaikutukset ja tarinat eivät muutu. Uusia tallennuskenttiä ei ole.
const SI_KY={on:null,vis:false,R:{}};
const siKyOn=id=>{try{return !!SI_KY.R[id]&&(SI_KY.on?!!SI_KY.on(id):!!window.SM3D_LATAA)}catch(e){return false}};
// Astu sisään kesken keskustelun (Jörön ensitapaaminen). Ilman 3D:tä ei tapahdu mitään.
function siKyIn(id){if(siKyOn(id)&&!sisaIn(id)){const d=dlg;SI_IN[id]=SI_KY.R[id];sisaEnter(id);dlg=d}}
// Avaa paikan valikko niin, että valittu toiminto (o.k) on ylimpänä
function siKyOpt(id,k){CA_MENU[id]();const o=dlg&&dlg.opts,i=o?o.findIndex(q=>q.k===k):-1;if(i>0){o.unshift(o.splice(i,1)[0]);renderDlg()}}
const siKyTxt=(title,a)=>openDlg({title,text:rnd(a),opts:[CLOSE]});
const siKyUlos=()=>({x:400,y:484,n:LL('Ulos','Exit'),e:'🚪',fn:sisaExit});
const siKyRoom=(id,D)=>{SI_KY.R[id]=Object.assign({b:[80,720,206,486],start:[400,455],npcs:()=>[]},D,{spots:()=>[...D.spots(),siKyUlos()]})};

siKyRoom('mohi',{n:LL('🪶 Mohikaanin mökki','🪶 Mohikaani\'s Cabin'),b:[166,634,214,486],
 hi:[LL('Mohikaanin mökki. Tuoksuu nokipannukahvilta.','Mohikaani\'s cabin. It smells of sooty-pot coffee.'),LL('Takka rätisee kahdella ja kolmella.','The fireplace crackles in twos and threes.'),LL('Astuit Mohikaanin mökkiin. Hirsiseinillä on kahden vuosikymmenen festarijulisteet, ja takan edessä porisee nokipannu.','You stepped into Mohikaani\'s cabin. Two decades of festival posters cover the log walls, and a sooty pot bubbles by the fireplace.')],
 blocks:[[252,196,136,44],[292,334,76,40],[238,326,34,36],[168,250,34,104],[470,196,140,34],[520,292,64,44],[588,372,46,100]],
 npcs:()=>[{ban:!!hmMM().ban}],
 spots:()=>{const a=[{x:250,y:398,n:'Mullet Mohikaani',e:'🪶',fn:()=>CA_MENU.mohi()},{x:338,y:404,n:LL('Nokipannukahvit','Sooty-pot coffee'),e:'☕',fn:()=>siKyOpt('mohi','kahvi')},
  {x:322,y:264,n:LL('Tarinoita takan ääressä','Stories by the fire'),e:'📖',fn:()=>siKyOpt('mohi','tarina')},{x:228,y:300,n:LL('Tuliaishylly','Gift shelf'),e:'🎁',fn:()=>siKyOpt('mohi','tuliaiset')},
  {x:552,y:362,n:LL('Matkarumpu','Journey drum'),e:'🌀',fn:()=>siKyOpt('mohi','matka')}];
  if(hmMM().ban)a.push({x:540,y:252,n:LL('Kasettisoitin: omistettu biisi','Cassette player: dedicated track'),e:'💝',fn:()=>siKyOpt('mohi','biisi')});return a}});

siKyRoom('joro',{n:LL('🍷 Jörön tila','🍷 Jörö\'s Homestead')/*nimi*/,
 hi:[LL('Jörön tupa. Tuoksuu pullalta.','Jörö\'s living room. It smells of buns.'),LL('Uunissa on taas pullaa.','There are buns in the oven again.'),LL('Astuit Jörön tupaan. Sarvikypärä on seinällä, viini tynnyreissä ja lapset pöydän alla.','You stepped into Jörö\'s living room. The horned helmet is on the wall, the wine is in the barrels and the children are under the table.')],
 blocks:[[104,196,176,56],[286,336,132,46],[536,196,176,62],[646,338,56,44],[84,330,60,74]],
 spots:()=>[{x:498,y:356,n:'Jörö'/*nimi*/,e:'🧔',fn:()=>CA_MENU.joro()},{x:192,y:292,n:LL('VST-labra','VST lab'),e:'🎛️',fn:()=>st2Joro(jrVstMenu)},{x:400,y:246,n:LL('Muistojen seinä','Wall of memories'),e:'🖼️',fn:()=>st2Joro(jrWall)},
  {x:624,y:298,n:LL('Viinitynnyrit','Wine barrels'),e:'🍷',fn:()=>st2Joro(()=>jrWineMenu(0))},{x:330,y:416,n:LL('Perheen pöytä','Family table'),e:'🥐',fn:()=>st2Joro(jrFamily)},{x:622,y:400,n:'Epätikis'/*nimi*/,e:'📼',fn:()=>st2Joro(jrEpMenu)}]});

siKyRoom('shop',{n:LL('🎛️ Laitekauppa','🎛️ Gear shop'),
 hi:[LL('Laitekauppa. Kaikki vilkkuu.','The gear shop. Everything blinks.'),LL('Urho pyyhkii pölyjä modulaarista.','Urho is dusting a modular.'),LL('Astuit laitekauppaan. Urho nostaa katseensa juotoskolvista ja sanoo: "Koskea saa. Kaikki toimii, jos uskoo."','You stepped into the gear shop. Urho looks up from the soldering iron and says: "You may touch. Everything works if you believe."')],
 blocks:[[312,268,176,40],[96,196,166,58],[538,196,166,58],[86,352,108,76],[612,350,104,64],[256,384,92,24]],
 spots:()=>[{x:400,y:344,n:LL('Urho (kassa)','Urho (counter)'),e:'🧾',fn:()=>CA_MENU.shop()},{x:180,y:292,n:LL('Studiolaitteet','Studio gear'),e:'🎹',fn:()=>caShop('gear')},{x:620,y:292,n:LL('DJ-kama','DJ gear'),e:'🎧',fn:()=>caShop('dj')},
  {x:226,y:372,n:LL('Bilevarusteet','Party equipment'),e:'🪩',fn:()=>caShop('party')},{x:580,y:408,n:LL('Studiotarvikkeet','Studio supplies'),e:'🪑',fn:()=>caShop('studio')},{x:302,y:436,n:LL('Merkkarit','Merch'),e:'👕',fn:()=>caShop('merch')}]});

siKyRoom('label',{n:LL('💿 Levy-yhtiö','💿 Record Label'),
 hi:[LL('Levy-yhtiö. Seinillä kultalevyjä, joista yksi on suklaata.','The record label. Gold records on the walls, one of them made of chocolate.'),LL('Painokone jyskyttää neljä neljään.','The press is thumping four on the floor.'),LL('Astuit levy-yhtiöön. Painokone jyskyttää, demolaatikko pursuaa ja puhelin soi väärässä sävellajissa.','You stepped into the record label. The press thumps, the demo box overflows and the phone rings in the wrong key.')],
 blocks:[[322,266,156,42],[112,196,96,44],[240,196,66,40],[92,346,140,80],[634,322,54,46],[500,398,70,34]],
 spots:()=>[{x:400,y:344,n:LL('Vastaanotto','Reception'),e:'💿',fn:()=>CA_MENU.label()},{x:160,y:280,n:LL('Demolaatikko','Demo box'),e:'📮',fn:()=>siKyOpt('label','demo')},{x:274,y:276,n:LL('Kassakaappi: investoinnit','Safe: investments'),e:'💰',fn:()=>caInvest(()=>placeMenu('label'))},
  {x:266,y:396,n:LL('Levypaino','Record press'),e:'🏭',fn:()=>siKyOpt('label','ep')},{x:590,y:250,n:LL('Legendojen seinä','Wall of legends'),e:'🏆',fn:()=>caLabLore(()=>placeMenu('label'))},
  {x:604,y:352,n:LL('Ulkomaiset lafkat','Foreign labels'),e:'🌍',fn:()=>ulMenu(()=>placeMenu('label'))},{x:536,y:462,n:LL('Kokoelmat','Compilations'),e:'📀',fn:()=>siKyOpt('label','komp')}]});

siKyRoom('job',{n:LL('🏭 Varasto','🏭 Warehouse'),b:[50,750,206,486],
 hi:[LL('Varasto. Trukki piippaa tasaisesti 140:tä.','The warehouse. The forklift beeps a steady 140.'),LL('Hyllyt ovat siinä, mihin ne jäivät.','The shelves are where you left them.'),LL('Astuit varastoon. Loisteputki surisee D:ssä, ja trukin peruutusääni osuu melkein tahtiin.','You stepped into the warehouse. A fluorescent tube hums in D, and the forklift\'s reversing beep is almost on the beat.')],
 blocks:[[56,196,420,52],[136,340,132,62],[570,236,136,46],[704,352,46,56],[330,356,70,42]],
 spots:()=>[{x:638,y:320,n:LL('Vuorolista','Shift list'),e:'📋',fn:()=>CA_MENU.job()},{x:236,y:286,n:LL('Lavahylly: viikko töitä','Pallet rack: work a week'),e:'📦',fn:()=>siKyOpt('job','vko')},{x:522,y:256,n:LL('Kellokortti: ylitöitä','Time clock: overtime'),e:'⏰',fn:()=>siKyOpt('job','yli')},
  {x:664,y:404,n:LL('Kahviautomaatti','Coffee machine'),e:'☕',fn:()=>siKyTxt(LL('☕ Kahviautomaatti','☕ Coffee machine'),[LL('Automaatti antaa kaakaota, vaikka painoit kahvia. Se on tehnyt niin vuodesta 1998, ja kaikki ovat tottuneet.','The machine gives you cocoa although you pressed coffee. It has done so since 1998 and everyone is used to it.'),LL('Automaatti surisee, naksahtaa kahdesti ja surisee taas. Siitä saisi hyvän introloopin.','The machine hums, clicks twice and hums again. It would make a good intro loop.'),LL('Kupin pohjalla lukee: "Tauko on myös rytmiä."','The bottom of the cup says: "A break is rhythm too."')])}]});

siKyRoom('sauna',{n:LL('🛖 Sauna','🛖 Sauna'),b:[130,670,206,486],
 hi:[LL('Rantasauna. Kiuas on jo kuuma.','The lakeside sauna. The stove is already hot.'),LL('Kiuas tervehtii sihahtamalla.','The stove greets you with a hiss.'),LL('Astuit rantasaunaan. Koivu tuoksuu, kiuas humisee ja lauteilla on aina tilaa yhdelle.','You stepped into the lakeside sauna. It smells of birch, the stove hums and there is always room for one more on the benches.')],
 blocks:[[134,196,232,92],[374,206,58,54],[444,196,12,122],[134,366,62,64],[520,306,124,44]],
 spots:()=>{const se=caSeason(),a=[{x:262,y:324,n:LL('Lauteet: sauno ja lepää','Benches: sauna and rest'),e:'🧖',fn:()=>siKyOpt('sauna','sauno')},{x:582,y:388,n:LL('Saunailta porukalla','Sauna night with the gang'),e:'🌭',fn:()=>siKyOpt('sauna','ilta')},{x:234,y:404,n:LL('Vihdanteko','Whisk-making'),e:'🌿',fn:()=>siKyOpt('sauna','vihta')}];
  if(se===3)a.push({x:612,y:250,n:LL('Avantoon!','Into the ice hole!'),e:'🧊',fn:()=>siKyOpt('sauna','avanto')});if(se===1)a.push({x:612,y:250,n:LL('Laituri ja yöuinti','Pier and night swim'),e:'🌙',fn:()=>siKyOpt('sauna','uinti')});return a}});

siKyRoom('matka',{n:LL('✈ Matkatoimisto','✈ Travel agency'),
 hi:[LL('Matkatoimisto. Kaikki kellot ovat eri ajassa.','The travel agency. Every clock shows a different time.'),LL('Pienoiskone kiertää katossa.','The model plane is circling the ceiling.'),LL('Astuit matkatoimistoon. Seinällä on neljä kelloa: Tokio, Goa, Tel Aviv ja Kallio. Yksi niistä näyttää aina nukkumaanmenoaikaa.','You stepped into the travel agency. There are four clocks on the wall: Tokyo, Goa, Tel Aviv and Kallio. One of them always says bedtime.')],
 blocks:[[230,264,170,44],[474,254,52,42],[620,206,76,44],[556,404,130,34],[90,300,44,120]],
 spots:()=>[{x:315,y:344,n:LL('Matkat ja keikat','Travel and gigs'),e:'🧳',fn:()=>CA_MENU.matka()},{x:500,y:332,n:LL('Ulkomaiset lafkat','Foreign labels'),e:'🌍',fn:()=>ulMenu(()=>placeMenu('matka'))},...(kpAuki()?[{x:656,y:290,n:'Stadi · Kallio'/*nimi*/,e:'🚉',fn:()=>caStadi('matka')}]:[])]});

// Ovi: huone on SI_IN-luettelossa vain silloin, kun 3D pystyy näyttämään sen. Sairaana ja kiertueella vanha tarkistus hoitaa.
{const _ep=enterPlace;window.enterPlace=function(id){
 if(SI_KY.R[id]){if(siKyOn(id)&&!(id==='joro'&&!jrS().met))SI_IN[id]=SI_KY.R[id];else delete SI_IN[id]}
 return _ep.apply(this,arguments)}}
// Huoneen kuva tulee tiedostosta proto3d/shop.js (SI_KY.vis = 3D-huone on esillä). Jos huonetta ei saada auki, palataan ulos ja avataan paikan valikko.
function siKuva(){if(SI_KY.vis)return;b3Ei();const id=SI&&SI.id;if(!id)return;const hk=SI_HK.R[id],ky=SI_KY.R[id];
 if(hk?siHkOn(id):ky?siKyOn(id):!SI_KY.on||SI_KY.on(id))return;
 if(!hk){sisaExit();return placeMenu(id)}
 SI=null;siHkKartta();if(id==='valtaus')kpToimisto(true);else(KP_ACT[id]||KP_ACT.kommuuni)()}

// ---------- K81: Helsingin sisätilat (vain 3D) ----------
// Vallattu toimisto, kommuuni, pubit, levykauppa, halli ja Otakko toisen. Näkymä: proto3d/rooms-hki.js. Ilman 3D:tä jää valikko.
// Kohteet avaavat samat toiminnot kuin ennenkin. Uusia tallennuskenttiä ei ole.
const SI_HK={R:{}};
const siHkOn=id=>{try{return !!SI_HK.R[id]&&(SI_KY.on?!!SI_KY.on(id):!!window.SM3D_LATAA)}catch(e){return false}};
function siHkIn(id){if(!siHkOn(id))return false;dlg=null;renderDlg();SI_IN[id]=SI_HK.R[id];sisaEnter(id,{force:true});return true}
const siHkKartta=()=>setScreen(KP?'kaupunki':'world');
const siHkRoom=(id,D)=>{SI_HK.R[id]=Object.assign({b:[80,720,206,486],start:[400,455],npcs:()=>[],ulos:siHkKartta},D,{spots:()=>[...D.spots(),{x:400,y:484,n:D.ovi||LL('Ulos','Exit'),e:'🚪',fn:sisaExit}]})};
const siHkTxt=(e,n,a)=>({e,n,fn:()=>kpFlavor(e+' '+n,rnd(a))});

siHkRoom('valtaus',{n:LL('🏢 Vallattu toimisto','🏢 Occupied office'),b:[36,764,206,486],ulos:()=>kpVtExit(),
 hi:[LL('Vallattu toimisto. Basso kuuluu jo rappuun.','The occupied office. You can hear the bass from the stairwell.'),LL('Tulostin tervehtii piippauksella.','The printer greets you with a beep.'),LL('Astuit vallattuun toimistoon. Avokonttorissa on tanssilattia, neuvotteluhuoneessa kompostikurssi ja seinässä reikä.','You stepped into the occupied office. The open-plan floor is a dance floor, there is a compost course in the meeting room and a hole in the wall.')],
 blocks:[[56,196,186,52],[36,306,64,62],[56,408,132,46],[262,196,16,112],[262,388,16,50],[322,226,120,42],[496,196,12,104],[556,196,176,54],[532,432,104,50],[676,330,84,70],[462,332,40,50]],
 spots:()=>{const P={vessa:[132,336,'🚽'],olohuone:[222,430,'🛋️'],tanssi:[400,388,'🪩'],reika:[304,344,'🧱'],keittio:[178,284,'🍲'],neuvottelu:[384,304,'📋'],studio:[640,288,'🎛️'],makuu:[584,398,'🛏️'],makuu2:[716,436,'💤']};
  return KP_VT_HS.filter(h=>P[h.id]).map(h=>({x:P[h.id][0],y:P[h.id][1],e:P[h.id][2],n:h.n,fn:KP_VT_ACT[h.id]}))}});

const siHkKom=(id,D)=>siHkRoom(id,Object.assign({ovi:LL('Olohuoneeseen','To the living room'),ulos:()=>{if(!st2CommuneEnter())siHkKartta()}},D));
siHkKom(ST2_COMMUNE,{n:LL('🏠 Kommuunin olohuone','🏠 Commune living room'),b:[136,664,206,486],ovi:LL('Ulos','Exit'),ulos:siHkKartta,
 hi:[LL('Kommuuni. Joku keittää teetä koko talolle.','The commune. Someone is making tea for the whole building.'),LL('Sohvalla on aina tilaa yhdelle.','There is always room for one more on the sofa.'),LL('Astuit Kallion kommuuniin. Eteisessä on yksitoista paria kenkiä, ja yksi niistä on sukset.','You stepped into the Kallio commune. There are eleven pairs of shoes in the hall, and one of them is a pair of skis.')],
 blocks:[[146,250,50,150],[238,306,74,48],[424,196,190,46],[592,330,60,70]],
 spots:()=>[{x:246,y:396,n:LL('Kommuunin asiat','Commune activities'),e:'🛋️',fn:st2CommuneVisit},{x:520,y:288,n:LL('Levyhylly','Record shelf'),e:'💿',fn:disco},{x:336,y:240,n:LL('Muut huoneet','Other rooms'),e:'🚪',fn:st2CommuneDoors}]});
siHkKom('kommuuni_keittio',{n:LL('🍲 Yhteiskeittiö','🍲 Shared kitchen'),b:[176,624,206,486],
 hi:[LL('Yhteiskeittiö. Tiskivuorolista on taideteos.','The shared kitchen. The washing-up rota is a work of art.'),LL('Kattila porisee edelleen.','The pot is still bubbling.'),LL('Astuit yhteiskeittiöön. Mausteita on neljäkymmentäkaksi purkkia, ja kaikissa lukee "kaneli?".','You stepped into the shared kitchen. There are forty-two jars of spices, and every one of them says "cinnamon?".')],
 blocks:[[186,196,310,50],[556,196,58,54],[322,324,152,52]],
 spots:()=>[{x:398,y:414,n:LL('Keittiön pöytä','Kitchen table'),e:'🍵',fn:()=>st2CommuneMoment('kom_keittio',LL('Yhteiskeittiö','Shared kitchen'),[
  LL('Kuuntelette vedenkeittimen viimeistä suhahdusta. Siitä saisi hyvän hi-hatin.','You listen to the kettle hiss. It would make a good hi-hat.'),
  LL('Pöydällä kiertää vanha kasetti, johon joku on piirtänyt bassolinjan.','An old cassette makes the rounds. Someone has drawn a bassline on it.')
 ])},{x:578,y:288,...siHkTxt('🧊',LL('Jääkaappi','Fridge'),[LL('Hyllyillä on nimilaput. Alimmalla hyllyllä lukee "Yhteinen" ja ylimmällä "Vielä yhteisempi".','The shelves have name tags. The bottom one says "Shared" and the top one "Even more shared".'),LL('Ovessa on magneetti, joka on muotoiltu bassoavaimeksi. Se pitää paikallaan kauppalistaa: ruisleipää, kahvia, patch-johto.','A magnet shaped like a bass clef holds up the shopping list: rye bread, coffee, a patch cable.')])}]});
siHkKom('kommuuni_huone',{n:LL('🛏️ Oma huone','🛏️ Your room'),b:[176,624,206,486],
 hi:[LL('Oma huone. Pieni, mutta akustiikka on hyvä.','Your room. Small, but the acoustics are good.'),LL('Peitto odottaa mytyssä.','The duvet is waiting in a heap.'),LL('Astuit omaan huoneeseesi. Seinän takana joku harjoittelee samaa neljää tahtia kuin viime viikolla.','You stepped into your own room. Behind the wall someone is practising the same four bars as last week.')],
 blocks:[[186,232,98,156],[424,196,176,50],[588,330,30,90]],
 spots:()=>[{x:330,y:330,n:LL('Lepo','Rest'),e:'😴',fn:st2CommuneRest},{x:512,y:290,...siHkTxt('🌃',LL('Työpöytä','Desk'),[LL('Pöydällä on vihko täynnä biisien nimiä ilman biisejä. Paras niistä on "Kuusen hiljainen lisenssi".','On the desk there is a notebook full of track names without tracks. The best one is "The Spruce\'s Quiet Licence".'),LL('Ikkunasta näkyy raitiovaunun virroitin, joka lyö kipinää kerran kahdeksassa tahdissa.','From the window you can see a tram pantograph that throws a spark once every eight bars.')])}]});
siHkKom('kommuuni_studio',{n:LL('🎛️ Kellaristudio','🎛️ Basement studio')/*nimi*/,b:[156,644,206,486],
 hi:[LL('Kellaristudio. Munakennoja on katossa asti.','The basement studio. Egg cartons all the way to the ceiling.'),LL('Vahvistin humisee tervetulleeksi.','The amplifier hums a welcome.'),LL('Astuit kellaristudioon. Lämmitysputki kolisee aina, kun joku yläkerrassa käy suihkussa, ja kaikki ovat tottuneet jättämään sen miksaukseen.','You stepped into the basement studio. The heating pipe clanks whenever someone upstairs takes a shower, and everyone has got used to leaving it in the mix.')],
 blocks:[[296,204,210,58],[166,318,50,120],[556,204,72,60]],
 spots:()=>[{x:400,y:308,n:LL('Avaa kellaristudio','Open the basement studio'),e:'🎹',fn:st2CommuneStudio},{x:590,y:312,...siHkTxt('🥁',LL('Rumpukone hyllyllä','Drum machine on the shelf'),[LL('Rumpukoneesta puuttuu yksi nappi. Tilalla on korkki, ja korkki svengaa paremmin.','One button is missing from the drum machine. There is a bottle cap in its place, and the cap swings better.'),LL('Laitteen pohjassa on tarra: "Lainassa naapurilta vuodesta 2003."','A sticker on the bottom says: "On loan from the neighbour since 2003."')])}]});
siHkKom('kommuuni_parveke',{n:LL('🌿 Parveke','🌿 Balcony')/*nimi*/,b:[236,564,246,486],
 hi:[LL('Parveke. Minttu tuoksuu ja ratikka kolisee.','The balcony. Mint in the air and a tram rattling by.'),LL('Naapuri vilkuttaa vastapäätä.','The neighbour waves from across the yard.'),LL('Astuit parvekkeelle. Kallion katot jatkuvat merelle asti, ja jossain niiden alla joku virittää syntikkaa.','You stepped onto the balcony. The rooftops of Kallio reach all the way to the sea, and somewhere below them someone is tuning a synth.')],
 blocks:[[486,330,60,44]],
 spots:()=>[{x:352,y:284,n:LL('Katso Kalliota','Look out over Kallio'),e:'🌇',fn:()=>kpFlavor(LL('Parveke','Balcony'),
  LL('Ratikan kello kuuluu sisäpihan yli. Parvekkeen laatikoissa tuoksuu minttu.','A tram bell rings beyond the courtyard. Mint grows in the balcony planters.'))}]});
siHkKom('kommuuni_katto',{n:LL('🌙 Kattoterassi','🌙 Roof terrace'),b:[130,670,226,486],
 hi:[LL('Kattoterassi. Täällä bassot kuuluvat ylhäältä alas.','The roof terrace. Up here you hear the bass from above.'),LL('Valosarja syttyy yksi lamppu kerrallaan.','The string lights come on one by one.'),LL('Astuit kattoterassille. Joku on kantanut tänne sohvan, palmun ja kaiuttimen, eikä kukaan muista missä järjestyksessä.','You stepped onto the roof terrace. Someone has carried up a sofa, a palm tree and a speaker, and no one remembers in which order.')],
 blocks:[[330,306,96,48],[150,300,50,120],[584,250,70,60]],
 spots:()=>[{x:380,y:396,n:LL('Istu hetkeksi','Sit for a while'),e:'🪑',fn:()=>st2CommuneMoment('kom_katto',LL('Kattoterassi','Roof terrace'),[
  LL('Kattojen välistä kuuluu kahdeksan tahdin bassolenkki. Joku muu hioo samaa kohtaa kuin sinä.','An eight-bar bass loop drifts over the rooftops. Someone else is polishing the same part you are.'),
  LL('Sammuvat ikkunat muodostavat rytmin. Naputat sen muistiin.','Windows going dark form a rhythm. You tap it down before you forget.')
 ])},{x:520,y:262,...siHkTxt('🔭',LL('Näköala','The view'),[LL('Pohjoisessa näkyy kirkontorni, etelässä nosturit. Välissä on noin neljätuhatta ikkunaa ja ainakin yksi hyvä bassolinja.','There is a church tower to the north and cranes to the south. Between them are some four thousand windows and at least one good bassline.'),LL('Lokki istuu savupiipulla ja katsoo sinua kuin levy-yhtiön edustaja.','A gull sits on a chimney and looks at you like a label representative.')])}]});

siHkRoom('otakko',{n:'🍻 Otakko toisen'/*nimi*/,
 hi:[LL('Otakko toisen. Jukeboksi soittaa vain suomisaundia.','Otakko toisen. The jukebox only plays suomisaundi.'),LL('Kaapelit on nipuitettu entistäkin kauniimmin.','The cables are bundled even more beautifully than before.'),LL('Astuit Otakko toiseen. Pöydät on tehty palvelinkaapeista, ja jokainen vilkkuva valo tarkoittaa jotain vain Archielle.','You stepped into Otakko toisen. The tables are made of server racks, and every blinking light means something only to Archie.')],
 blocks:[[108,196,232,94],[560,200,136,52],[84,356,52,50],[300,384,76,46],[556,372,78,48],[436,262,26,22]],
 spots:()=>[{x:225,y:334,n:LL('Baari ja keikat','Bar and gigs'),e:'🍻',fn:()=>kpOtakko()},{x:450,y:326,n:'Archie'/*nimi*/,e:'🧢',fn:()=>KP_CH.archie()},{x:520,y:420,n:'Siret'/*nimi*/,e:'🌾',fn:()=>KP_CH.sirke()},
  {x:178,y:404,...siHkTxt('📀',LL('Jukeboksi','Jukebox'),[LL('Archie on hakkeroinut jukeboksin. Kaikki napit soittavat suomisaundia, myös se, jossa lukee "Jazz".','Archie has hacked the jukebox. Every button plays suomisaundi, even the one that says "Jazz".'),LL('Näytöllä lukee: "Seuraava kappale: 147 BPM. Sitä seuraava: myös."','The display says: "Next track: 147 BPM. The one after that: also."')])},{x:626,y:296,n:LL('DJ-pöytä','DJ booth'),e:'🎧',fn:()=>kpOtakko()}]});

// Kadun ovet, joiden takana oli ennen vain valikko
const SI_HK_ACT={iltakoulu:KP_ACT.iltakoulu,batman:KP_ACT.batman,levyt:KP_ACT.levyt,halli:KP_ACT.halli};
siHkRoom('iltakoulu',{n:LL('🍺 Pubi Iltakoulu','🍺 Iltakoulu pub')/*nimi*/,
 hi:[LL('Iltakoulu. Lattia narisee D-mollissa.','Iltakoulu. The floor creaks in D minor.'),LL('Vakiopöytä on taas täynnä.','The regulars\' table is full again.'),LL('Astuit Iltakouluun. Seinällä on liitutaulu, karttakeppi ja lukujärjestys, jossa jokaisen päivän viimeinen tunti on musiikkia.','You stepped into Iltakoulu. On the wall there are a blackboard, a pointer and a timetable where the last lesson of every day is music.')],
 blocks:[[486,196,220,94],[108,200,126,50],[140,352,76,48],[322,320,76,48],[560,396,76,46]],
 spots:()=>[{x:596,y:334,n:LL('Tiski','The bar'),e:'🍺',fn:()=>SI_HK_ACT.iltakoulu()},{x:172,y:296,n:LL('DJ-pöytä','DJ table'),e:'🎧',fn:()=>SI_HK_ACT.iltakoulu()},{x:360,y:410,n:LL('Vakiopöytä','Regulars\' table'),e:'💬',fn:()=>{SI_HK_ACT.iltakoulu();const o=dlg&&dlg.opts[1];if(o&&o.fn)o.fn()}},
  {x:352,y:240,...siHkTxt('🖍️',LL('Liitutaulu','Blackboard'),[LL('Taululle on kirjoitettu: "Kotitehtävä: kuuntele yksi biisi loppuun asti."','Written on the board: "Homework: listen to one track all the way to the end."'),LL('Joku on piirtänyt taululle aaltomuodon ja opettajan merkinnän: "Hyvä, mutta enemmän metsää."','Someone has drawn a waveform on the board, with a teacher\'s note: "Good, but more forest."')])}]});
siHkRoom('batman',{n:LL('🦇 Pubi Batman','🦇 Batman pub')/*nimi*/,
 hi:[LL('Pubi Batman. Neon surisee, lepakot nukkuvat.','The Batman pub. The neon buzzes and the bats are asleep.'),LL('Visaisäntä testaa mikrofonia: "Yksi, kaksi, puuro."','The quiz host is testing the microphone: "One, two, porridge."'),LL('Astuit Pubi Batmaniin. Katossa roikkuu pahvilepakoita, ja jokaisella niistä on nimilappu ja oma vakiopaikka.','You stepped into the Batman pub. Cardboard bats hang from the ceiling, and each of them has a name tag and a regular spot.')],
 blocks:[[108,196,262,94],[520,316,96,56],[330,382,76,46],[650,208,60,50],[118,376,76,46]],
 spots:()=>[{x:240,y:334,n:LL('Tiski','The bar'),e:'🍺',fn:()=>SI_HK_ACT.batman()},{x:566,y:416,n:LL('Pubivisa','Pub quiz'),e:'❓',fn:()=>SI_HK_ACT.batman()},
  {x:460,y:246,...siHkTxt('🎯',LL('Tikkataulu','Dartboard'),[LL('Heität kolme tikkaa. Yksi osuu tauluun, yksi seinään ja yksi vuoden 1997 keikkajulisteeseen. Juliste antaa eniten pisteitä.','You throw three darts. One hits the board, one the wall and one a gig poster from 1997. The poster scores the most.'),LL('Taulun vieressä on lista ennätyksistä. Ensimmäisellä sijalla on pubin koira.','Next to the board is a list of records. First place is held by the pub dog.')])},
  {x:678,y:296,...siHkTxt('🦇',LL('Lepakkokaappi','Bat cabinet'),[LL('Lasikaapissa on yli kaksisataa pientä lepakkoa: puisia, lasisia, virkattuja ja yksi suklainen, jota kukaan ei ole uskaltanut syödä.','The glass cabinet holds over two hundred little bats: wooden, glass, crocheted and one made of chocolate that nobody has dared to eat.')])}]});
siHkRoom('levyt',{n:LL('💿 Levykauppa','💿 Record shop'),
 hi:[LL('Levykauppa. Muovitaskut kahisevat.','The record shop. Plastic sleeves rustle.'),LL('Uusi laatikko on juuri avattu.','A new box has just been opened.'),LL('Astuit levykauppaan. Hyllyt on järjestetty tunnelman mukaan: "Aamu", "Metsä", "Metsä, mutta yöllä" ja "Muut".','You stepped into the record shop. The shelves are sorted by mood: "Morning", "Forest", "Forest, but at night" and "Other".')],
 blocks:[[96,196,390,40],[556,214,140,50],[150,304,200,42],[150,400,200,42],[452,340,60,46]],
 spots:()=>[{x:392,y:372,n:LL('Kaiva levylaareja','Dig through the crates'),e:'📦',fn:()=>SI_HK_ACT.levyt()},{x:626,y:306,...siHkTxt('🧾',LL('Myyjä','Shopkeeper'),[LL('"Me ei suositella mitään", myyjä sanoo ja ojentaa levyn. "Tää nyt vaan sattui olemaan mun kädessä."','"We don\'t recommend anything," the shopkeeper says and hands you a record. "This just happened to be in my hand."'),LL('Myyjä laittaa levyn soimaan ja katsoo kattoon neljä minuuttia. "Niin", hän sanoo lopulta. Olet samaa mieltä.','The shopkeeper puts a record on and stares at the ceiling for four minutes. "Yeah," they finally say. You agree.')])},
  {x:552,y:410,...siHkTxt('🎧',LL('Kuuntelupiste','Listening station'),[LL('Kuulokkeista kuuluu ensin rätinää, sitten lokki, sitten basso. Lokki oli kuulemma alkuperäisessä äänityksessä.','First the headphones crackle, then there is a gull, then the bass. They say the gull was on the original recording.'),LL('Neula on kulunut, ja kaikki kuulostaa siltä kuin se soisi sammalen läpi. Parempi näin.','The needle is worn and everything sounds as if it were playing through moss. Better this way.')])},
  {x:236,y:266,...siHkTxt('🌲',LL('Suomisaundihylly','Suomisaundi shelf'),[LL('Hylly on heti krautin jälkeen, kuten luvattiin. Välilehdessä lukee: "Ei voi selittää, voi vain kuunnella."','The shelf is right after the krautrock, as promised. The divider says: "Cannot be explained, only listened to."')])}]});
siHkRoom('halli',{n:LL('🧺 Hakaniemen halli','🧺 Hakaniemi Market Hall'),b:[36,764,206,486],
 hi:[LL('Hakaniemen halli. Lohikeitto höyryää.','Hakaniemi Market Hall. The salmon soup is steaming.'),LL('Myyjä muistaa sinut ja leikkaa isomman siivun.','The vendor remembers you and cuts a thicker slice.'),LL('Astuit Hakaniemen halliin. Kojujen kyltit on maalattu käsin sata vuotta sitten, ja kahvijono on suunnilleen yhtä vanha.','You stepped into Hakaniemi Market Hall. The stall signs were hand-painted a hundred years ago, and the coffee queue is about as old.')],
 blocks:[[70,196,176,66],[304,196,186,66],[546,196,176,66],[52,360,120,60],[330,366,146,48],[632,360,112,60]],
 spots:()=>[{x:396,y:310,n:LL('Lohikeittoa','Salmon soup'),e:'🍲',fn:()=>SI_HK_ACT.halli()},{x:158,y:308,...siHkTxt('🐟',LL('Kalatiski','Fish counter'),[LL('Silakat on ladottu riviin kuin kuudestoistaosanuotit. Myyjä siirtää yhtä vähän vasemmalle. "Nyt svengaa."','The herrings are laid out like sixteenth notes. The vendor nudges one slightly to the left. "Now it swings."')])},
  {x:634,y:308,...siHkTxt('🍞',LL('Leipäkoju','Bread stall'),[LL('Ruisleivän kuoresta kuuluu naputtaessa matala bassorumpu. Myyjä nyökkää: "Kolmen päivän juuri."','When you tap the rye loaf, its crust sounds like a deep kick drum. The vendor nods: "Three-day starter."')])},
  {x:218,y:408,...siHkTxt('☕',LL('Kahvikoju','Coffee stall'),[LL('Kahvi kaadetaan kuppiin niin korkealta, että siitä ehtii syntyä melodia. Vanha rouva jonossa hyräilee stemman.','The coffee is poured from so high up that it has time to become a melody. An old lady in the queue hums the harmony.')])},
  {x:588,y:404,...siHkTxt('🧀',LL('Juustokoju','Cheese stall'),[LL('Juuston reiät ovat kuulemma viritetty. Myyjä puhaltaa yhteen, ja koko halli kääntyy katsomaan.','The holes in the cheese are tuned, apparently. The vendor blows into one and the whole hall turns to look.')])}]});
for(const id in SI_HK_ACT)KP_ACT[id]=function(){if(!siHkIn(id))return SI_HK_ACT[id].apply(this,arguments)};

{ const _u=sisaExit;window.sisaExit=function(){const h=SI&&SI_HK.R[SI.id];if(!h)return _u.apply(this,arguments);SI=null;save();h.ulos()}}
