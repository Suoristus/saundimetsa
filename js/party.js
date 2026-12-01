// ================= party.js: ylhäältä kuvatut bileet (keikalle ehtiminen, vierailu, omat bileet) =================
const FRIENDS=['Pera','Sirkku','Jönssi'/*nimi*/,'Tiina-Maija','Kössi'/*nimi*/,'Aallotar','Veikko-setä'/*nimi*/,'Ufo-Jari','Mirkku','Hessu','Lumikki','Kaisa-Kuusi','Mölli'/*nimi*/,'Tuure'];
const FLINES=[LL('"No mut moi! Et ikinä arvaa mitä mulle tapahtu suolla..."','"Well hey! You\'ll never guess what happened to me out in the bog..."'),LL('"Hei säähän oot se artisti! Tuu kattoo meidän leiriä!"','"Hey, you\'re that artist! Come check out our camp!"'),LL('"Onks sulla hetki? Mulla on teoria potkurummuista ja maailmankaikkeudesta."','"Got a minute? I have a theory about kick drums and the universe."'),LL('"Muistatko mut? Oltiin samassa saunassa juhannuksena."','"Remember me? We shared a sauna at Midsummer."'),LL('"Mä kadotin kengän. Autatko ettimään? Se on vihreä. Tai sininen."','"I lost a shoe. Can you help me look? It\'s green. Or blue."')];
const ITEMS=[
 {n:LL('oluen','a beer'),e:'🍺',f:10,s:12,h:LL('Vähän fiilistä, vähän sekavuutta','A bit of vibe, a bit of confusion')},
 {n:LL('energiajuoman','an energy drink'),e:'⚡',f:5,s:6,boost:15,h:LL('Vauhtia jalkoihin hetkeksi','Some speed for your legs')},
 {n:LL('kupin epämääräistä sieniteetä','a cup of dubious mushroom tea'),e:'🍄',f:25,s:30,h:LL('Paljon fiilistä – ja paljon sekavuutta','Lots of vibe, and lots of confusion')},
 {n:LL('mysteerikarkin','a mystery candy'),e:'🍬',rand:1,h:LL('Kukaan ei tiedä mitä tapahtuu','Nobody knows what will happen')}];
const PEOPLE=['🧙','🧝','🧑‍🎤','👽','🤠','🧚','🧛','🧞','🥷','🧑‍🚀','🤡','🧟'];
const DANCERS=['💃','🕺','🧍','🙆','🤸'];
// ---------- Hahmojen persoonat, repliikit ja keksityt tuotteet ----------
const PA_PERS={
 'Pera':[LL('"Onks sulla hetki? Mulla on teoria potkurummuista ja maailmankaikkeudesta."','"Got a minute? I have a theory about kick drums and the universe."'),LL('"Jos basso on aalto, niin me ollaan kaikki rantaa. Mieti sitä."','"If bass is a wave, then we\'re all the shore. Think about that."')],
 'Sirkku':[LL('"No mut moi! Et ikinä arvaa mitä mulle tapahtu suolla..."','"Well hey! You\'ll never guess what happened to me out in the bog..."'),LL('"Mä nimesin kaikki tän alueen sammakot. Toi on Reijo."','"I named all the frogs in this area. That one\'s Reijo."')],
 'Jönssi'/*nimi*/:[LL('"Hei säähän oot se artisti! Tuu kattoo meidän leiriä, siellä on trampoliini!"','"Hey, you\'re that artist! Come see our camp, we\'ve got a trampoline!"'),LL('"Mä rakensin kaiuttimen ämpäristä. Se soi vähän ämpäriltä."','"I built a speaker out of a bucket. It sounds a bit like a bucket."')],
 'Tiina-Maija':[LL('"Muistatko mut? Oltiin samassa saunassa juhannuksena."','"Remember me? We shared a sauna at Midsummer."'),LL('"Mä pidän täällä löylykirjanpitoa. Sä oot kolme kauhallista velkaa."','"I keep the sauna books around here. You owe three ladles."')],
 'Kössi'/*nimi*/:[LL('"Kengät on yliarvostettuja. Sukat myös. Maa puhuu jalkapohjille."','"Shoes are overrated. So are socks. The earth speaks to the soles of your feet."'),LL('"Mä tanssin eilen niin kovaa, että löysin itseni toiselta paikkakunnalta."','"I danced so hard yesterday I found myself in a different town."')],
 'Aallotar':[LL('"Sun aurassa on tänään paljon keskibassoa."','"Your aura has a lot of low-mids today."'),LL('"Kuu on tänään kuudestoistaosanuotin muotoinen. Se on merkki."','"The moon is shaped like a sixteenth note tonight. It\'s a sign."')],
 'Veikko-setä'/*nimi*/:[LL('"Minun nuoruudessani tätä kutsuttiin humpaksi. Ihan sama meno."','"In my youth this was called humppa. Same stomp, different decade."'),LL('"Onko tämä se sinun konemusiikki? Jalka vipattaa väkisin."','"Is this that electronic music of yours? My foot is tapping all on its own."')],
 'Ufo-Jari':[LL('"Ne laskeutu tonne kuusikon taa. Ne tykkää sun hi-hateista."','"They landed behind that spruce grove. They like your hi-hats."'),LL('"Älä kato suoraan stroboon. Tai kato. Mä en oo sun pomo."','"Don\'t stare straight into the strobe. Or do. I\'m not your boss."')],
 'Mirkku':[LL('"Tarviitko glitteriä? Kaikki tarvii glitteriä."','"Need some glitter? Everybody needs glitter."'),LL('"Mä tein sulle rannekorun. Siinä lukee BASO. Kirjaimet loppu."','"I made you a bracelet. It says BAS. Ran out of letters."')],
 'Hessu':[LL('"Ootko nähnyt mun telttaa? Se on vihreä. Niinku kaikki muutkin."','"Have you seen my tent? It\'s green. Like all the others."'),LL('"Mä lähdin hakemaan vettä toissapäivänä. Löysin tänne."','"I went to fetch water the day before yesterday. Ended up here."')],
 'Lumikki':[LL('"Hengitä. Kuuntele. Tuolla joku paistaa makkaraa. Ihanaa."','"Breathe. Listen. Somewhere someone is grilling sausages. Lovely."'),LL('"Mä en tanssi. Mä annan lattian liikuttaa mua."','"I don\'t dance. I let the floor move me."')],
 'Kaisa-Kuusi':[LL('"Mä kasvatan kuusentaimia reppuun. Kaikki tarvitsee jonkun, joka uskoo niihin."','"I\'m growing spruce seedlings in my backpack. Everyone needs someone who believes in them."'),LL('"Tää biisi on täsmälleen sen kokoinen, että mahtuu kuusenhavun alle."','"This track is exactly the size that fits under a spruce needle."')],
 'Mölli'/*nimi*/:[LL('"Mun vahvuus on, että mä muistan jokaisen biisin. Heikkous: en muista, missä mun teltta on."','"My strength: I remember every track. My weakness: I can\'t remember where my tent is."'),LL('"Ostin liput kolmeen bileeseen. Tää on ne kaikki. Aika sujuvasti meni."','"I bought tickets to three parties. This is all of them. Went smoothly."')],
 'Tuure':[LL('"Mulla on täällä kaksi kaveria. Toinen on ehkä vaan puu, mutta se kuuntelee paremmin."','"I have two friends here. One might just be a tree, but it listens better."'),LL('"Viime kerralla joku vei mun kengät. Tällä kertaa mä otin ne kaulaan."','"Last time someone took my shoes. This time I\'m wearing them around my neck."')]};
const PA_FANL=[LL('"SÄ OOT SE! Mä kuuntelen sun biisiä aina kun tiskaan!"','"YOU\'RE THE ONE! I listen to your track every time I do the dishes!"'),LL('"Voitko signeerata mun otsalampun?"','"Can you sign my headlamp?"'),LL('"Otetaanko kuva? Äiti ei muuten usko."','"Can we take a photo? Mom won\'t believe me otherwise."'),LL('"Sun basso muutti mun elämän. Tai ainakin mun naapurin."','"Your bass changed my life. Or at least my neighbor\'s."'),LL('"Mä teetätin sun logosta tatuoinnin. Tuun vaan kertomaan, että se on vielä vaiheessa."','"I got your logo tattooed. Just came to say it\'s still a work in progress."'),LL('"Mun koira ulvoo sun biisille. Se on kunnia. Tai terveysongelma."','"My dog howls along to your track. It\'s an honor. Or a health issue."')];
const PA_OFFN=[LL('Hämärä hahmo','Shady figure'),LL('Hymyilevä hippi','Smiling hippie'),LL('Velho viitassa','Wizard in a cloak'),LL('Naapurileirin Make','Make from the next camp'),LL('Suon shamaani','Swamp shaman'),LL('Tarjoilija-Tane','Waiter Tane'),LL('Kuusenkolon kauppias','Spruce Hollow Merchant'),LL('Kantelepukki','Stump Weasel')];
const PA_OFFL=[LL('"Psst... setti lähtee tällä lentoon."','"Psst... this will make your set take off."'),LL('"Luomua. Itse keräsin. Jostain."','"Organic. Picked it myself. From somewhere."'),LL('"Tää on metsän oma resepti, kysy vaikka oravalta."','"It\'s the forest\'s own recipe, ask a squirrel if you don\'t believe me."'),LL('"Maistiainen talon piikkiin, artisti!"','"A taste on the house, artist!"'),LL('"Älä kysy mitä tässä on. Kysy, mitä tää tekee. Ei, älä sitäkään."','"Don\'t ask what\'s in it. Ask what it does. No, don\'t ask that either."'),LL('"Mun mummo teki tän. Mummo on nykyään jossain Kainuussa. Resepti ei."','"My grandma made this. Grandma is somewhere in Kainuu now. The recipe isn\'t."')];
const PA_ANI=['🦊','🐸','🦉','🐻','🦌','🐿️','🦡','🐰','🦔','🐺'];
// f=fiilis, s=sekavuus, fx=efektien kestot sekunteina (kaikki keksittyä sarjakuvaa)
const PA_PROD=[
 {id:'kalja',n:LL('pullon Suokaljaa','a bottle of Swamp Beer'),e:'🍺',f:9,s:10,h:LL('Vähän fiilistä, vähän sekavuutta','A bit of vibe, a bit of confusion')},
 {id:'hirvi',n:LL('tölkin Hirvienergiaa','a can of Moose Energy'),e:'⚡',f:4,s:6,fx:{spd:14},h:LL('Vauhtia jalkoihin – väsähdys perään','Speed for your legs, a crash to follow')},
 {id:'tee',n:LL('kupin Kantoteetä','a cup of Stump Tea'),e:'🍄',f:22,s:24,fx:{col:22,ani:22},h:LL('Paljon fiilistä, värit ja… eläimiä?','Lots of vibe, colors and... animals?')},
 {id:'siirappi',n:LL('lusikallisen Sammalsiirappia','a spoonful of Moss Syrup'),e:'🍯',f:8,s:16,fx:{slow:11},h:LL('Aika hidastuu – myös kello','Time slows down, and so does the clock')},
 {id:'peili',n:LL('peilipastillin','a mirror pastille'),e:'🪞',f:15,s:11,fx:{mir:10},h:LL('Iso fiilis, maailma kääntyy peilikuvaksi','Big vibe, the world flips into a mirror image')},
 {id:'kuohu',n:LL('lasin Kaksoiskuohua','a glass of Double Fizz'),e:'🥂',f:14,s:13,fx:{dbl:16},h:LL('Kaikkea on hetken kaksi','Everything comes in twos for a while')},
 {id:'keitto',n:LL('kupin Aakkoskeittoa','a cup of Alphabet Soup'),e:'🥣',f:12,s:7,fx:{scr:18},insp:4,h:LL('Inspiroi – tekstit menevät sekaisin','Inspiring, but the text gets scrambled')},
 {id:'kiisseli',n:LL('annoksen Kiepsahduskiisseliä','a serving of Tumble Jelly'),e:'🌀',f:18,s:15,fx:{spin:12},h:LL('Hurja fiilis, kartta kiepsahtaa ympäri','Wild vibe, the map flips around')},
 {id:'karkki',n:LL('mysteerikarkin','a mystery candy'),e:'🍬',rand:1,h:LL('Kukaan ei tiedä mitä tapahtuu','Nobody knows what will happen')}];
const PA_TRIP=['spd','slow','mir','spin','dbl','ani','scr','col'];
const PA_FXE={spd:'⚡',slow:'🍯',mir:'🪞',spin:'🌀',dbl:'🥂',ani:'🦊',scr:'🥣',col:'🍄',hvy:'😮‍💨',full:'🥪'};
const PA_INV={vesi:{e:'💧',n:LL('Vesipullo','Water bottle')},tulpat:{e:'🔇',n:LL('Korvatulpat','Earplugs')},lamppu:{e:'🔦',n:LL('Otsalamppu','Headlamp')},evas:{e:'🥪',n:LL('Eväät','Snacks')},kenka:{e:'👟',n:LL('Kenkä','Shoe')},laturi:{e:'🔋',n:LL('Varavirtalähde','Power bank')},hehku:{e:'🟢',n:LL('Hehkutikku','Glow stick')},hattu:{e:'🎩',n:LL('Sienihattu','Mushroom hat')},kp:{e:'☕',n:'Kari Pihvi'},pentu:{e:'🐕',n:LL('Löytökoira Pupu','Found dog Pupu')}};
// reppuesineiden lyhyet kuvaukset (kosketuslaitteella näytetään napautuksella)
const PA_INVH={pentu:LL('Pupu hölkkää perässäsi. Vie se omistajalleen.','Pupu trots along behind you. Take it to its owner.'),vesi:LL('Juo: sekavuus −15. Täytä vesipisteellä.','Drink: confusion −15. Refill at the water point.'),tulpat:LL('Päälle/pois: juttukaverit eivät huomaa sinua kaukaa, ja tanssit hieman rauhallisemmin.','On/off: chatty folks won\'t notice you from afar, and you dance a bit calmer.'),lamppu:LL('Päälle/pois: näet pimeässä korvessa.','On/off: lets you see in the dark wilds.'),evas:LL('Syö: kunto täyteen ja sekavuus −8. Sekavuus nousee hetken hitaammin.','Eat: stamina full and confusion −8. Confusion rises more slowly for a while.'),kenka:LL('Joku kaipaa tätä – vie omistajalle.','Someone is missing this. Take it to its owner.'),laturi:LL('Joku kaipaa tätä – vie omistajalle.','Someone is missing this. Take it to its owner.'),hehku:LL('Joku kaipaa tätä – vie omistajalle.','Someone is missing this. Take it to its owner.'),hattu:LL('Joku kaipaa tätä – vie omistajalle.','Someone is missing this. Take it to its owner.'),kp:LL('Juo: sekavuus laskee nopeasti 40 s, mutta aika kiitää. Krapula seuraa. Toinen kahvi samoissa bileissä tehoaa vain puolella.','Drink: confusion drops fast for 40 s, but time flies. A hangover follows. A second coffee at the same party only works at half strength.')};
const PA_HEAD={f:'🙋',o:'🧙',fan:'🤩',guard:'🦺',promo:'🕴️',artist:'🎧',bounce:'🚧',nb:'😠',dog:'🐕',coll:'🎩',philo:'🧘'};
const PA_Q=[
 {id:'kenka',need:'kenka',spawn:'👟',sub:LL('etsi kadonnut kenkä','find the lost shoe'),ask:()=>LL('"Mä kadotin kengän. Se on vihreä. Tai sininen. Autatko ettimään?"','"I lost a shoe. It\'s green. Or blue. Can you help me look?"'),tt:n=>LL('Etsi kenkä 👟 → ','Find the shoe 👟 → ')+n.name},
 {id:'laturi',need:'laturi',spawn:'🔋',sub:LL('etsi varavirtalähde','find the power bank'),ask:()=>LL('"Puhelin sammui ja kyyti lähtee aamulla. Joku jätti varavirtalähteen jonnekin tänne…"','"My phone died and my ride leaves in the morning. Someone left a power bank somewhere around here…"'),tt:n=>LL('Etsi varavirtalähde 🔋 → ','Find the power bank 🔋 → ')+n.name},
 {id:'hehku',need:'hehku',spawn:'🟢',sub:LL('etsi kadonnut hehkutikku','find the lost glow stick'),ask:()=>LL('"Mun hehkutikku katosi! Se oli vihreä. Tai keltainen. Joka tapauksessa se hehkui. Siis, niinku, hengellisesti."','"My glow stick went missing! It was green. Or yellow. Either way, it glowed. Like, spiritually."'),tt:n=>LL('Etsi hehkutikku 🟢 → ','Find the glow stick 🟢 → ')+n.name},
 {id:'hattu',need:'hattu',spawn:'🎩',sub:LL('etsi sarjan viimeinen sienihattu','find the last mushroom hat of the set'),ask:()=>LL('"Keräilen sienihattuja. Sarjasta puuttuu yksi: kantarellin kokoinen, vähän nuhjuinen. Näitkö sellaista?"','"I collect mushroom hats. One is missing from the set: chanterelle-sized, a bit scruffy. Seen anything like that?"'),tt:n=>LL('Etsi sienihattu 🎩 → ','Find the mushroom hat 🎩 → ')+n.name},
 {id:'filo',need:'tulpat',spawn:'🔇',sub:LL('lainaa korvatulpat putkiteltan filosofille','lend earplugs to the tube-tent philosopher'),ask:()=>LL('"Putkiteltassani on liian kovaa miettiä. Jos basso on aalto ja minä ranta, tarviin tulpat. Lainaatko?"','"It\'s too loud to think in my tube tent. If bass is a wave and I\'m the shore, I need earplugs. Can you lend me some?"'),tt:n=>LL('Tuo korvatulpat 🔇 → ','Bring earplugs 🔇 → ')+n.name},
 {id:'vesi',need:'vesi',sub:LL('tuo vettä pullossa','bring water in a bottle'),ask:()=>LL('"Kieli on kuin sammalta. Toisitko pullossa vettä?"','"My tongue feels like moss. Could you bring me some water in a bottle?"'),tt:n=>LL('Vie vettä 💧 → ','Take water 💧 → ')+n.name},
 {id:'viesti',sub:LL('vie viesti perille','deliver a message'),ask:n=>LL(LL('"Vie sana tyypille nimeltä ','"Pass the word to a fella called ')+n.to.name+LL(': sauna lämpiää neljältä!"',': the sauna heats up at four!"'),'"Pass the word to a fella called '+n.to.name+': the sauna heats up at four!"'),tt:n=>LL('Vie viesti ✉️ → ','Deliver message ✉️ → ')+n.to.name}];
// ---------- Pysyvä tila S.pa ----------
const PA_NUM=['tol','parties','promo','boost','best','legends','wishes','cops','tales','lost','porridge','lanterns']; // legends = tavatut legendat, wishes = täytetyt yleisön toiveet, cops = selvitetyt poliisikäynnit
on('load',s=>{s.pa??={};const a=s.pa;if(typeof a.known!=='object'||!a.known)a.known={};for(const k of PA_NUM)if(!(a[k]>=0))a[k]=0});
on('week',s=>{if(s&&s.pa)s.pa.tol=Math.max(0,(+s.pa.tol||0)-1)});
function paS(){if(!S.pa||typeof S.pa!=='object')S.pa={};const a=S.pa;if(typeof a.known!=='object'||!a.known)a.known={};if(typeof a.lgm!=='object'||!a.lgm)a.lgm={};for(const k of PA_NUM)if(!(a[k]>=0))a[k]=0;return a}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k8a_legend',e:'🌟',n:LL('Legendan siunaus','Blessing of the Legend'),d:LL('Tapaa suomisaundin legenda bileissä.','Meet a suomisaundi legend at a party.'),t:'s',c:()=>(S.pa?.legends||0)>=1},
 {id:'k8a_wish',e:'🙌',n:LL('Yleisön lemmikki','Crowd Favorite'),d:LL('Täytä 8 yleisön toivetta bileissä ja keikoilla.','Fulfill 8 crowd requests at parties and gigs.'),t:'s',c:()=>(S.pa?.wishes||0)>=8},
 {id:'k11a_tale',e:'📖',n:LL('Iltasatu','Bedtime Story'),d:LL('Kuuntele chill-teltan tarinankertojaa kolmissa eri bileissä.','Hear the chill tent storyteller at three different parties.'),t:'s',c:()=>(S.pa?.tales||0)>=3},
 {id:'k11a_lost',e:'🧳',n:LL('Löytötavaratoimisto','Lost and Found'),d:LL('Auta palauttamaan kadonnut kenkä tai koira omistajalleen kolme kertaa.','Help return a lost shoe or dog to its owner three times.'),t:'s',c:()=>(S.pa?.lost||0)>=3},
 {id:'k11a_lan',e:'🏮',n:LL('Lyhdynvartija','Lantern Keeper'),d:LL('Sytytä bilealueen lyhdyt viidessä eri bileissä.','Light the party grounds\' lanterns at five different parties.'),t:'s',c:()=>(S.pa?.lanterns||0)>=5}]);

// ================= Kentät =================
let PW=1600,PH=1100;
const BOOTH={x:1325,y:150},GATE={x:80,y:1020},
 BAR={x:620,y:320,e:'🚰',n:LL('Vesipiste','Water Point')},CHILL={x:300,y:640,e:'⛺',n:LL('Chill-teltta','Chill Tent')},FIRE={x:820,y:830,e:'🔥',n:LL('Nuotio','Campfire')},
 SPOTS=[{x:860,y:790,n:LL('nuotiolla','by the campfire')},{x:340,y:600,n:LL('chill-teltalla','at the chill tent')},{x:240,y:200,n:LL('leirialueella','in the camping area')},{x:1400,y:900,n:LL('parkkipaikalla','in the parking lot')}];
const PROPS=[],LCOL=['#7dff6a','#c66bff','#ffb347','#4fc3ff'];
function paIn(z,x,y,m){m=m||0;return x>z.x-m&&x<z.x+z.w+m&&y>z.y-m&&y<z.y+z.h+m}
// Kenttäolio: kaikki koordinaatit annetaan peilaamattomina, X() peilaa satunnaisesti koko kentän
function paMap(v,w,h,indoor){const flip=Math.random()<.5,M={v,w,h,indoor:!!indoor,flip,walls:[],circ:[],mud:[],props:[],poi:{},spots:[],floors:[],dark:[],stages:[],bars:[],rooms:[],paths:[],trees:[],
  X:x=>flip?w-x:x,
  wall(x,y,ww,hh,c){M.walls.push({x:flip?w-x-ww:x,y,w:ww,h:hh,c})},
  zone(l,x,y,ww,hh,o){const z={x:flip?w-x-ww:x,y,w:ww,h:hh,...o};M[l].push(z);return z},
  at(k,x,y,n,o){return M.poi[k]={k,x:M.X(x),y,n,r:55,...o}},
  spot(x,y,n){M.spots.push({x:M.X(x),y,n})},
  prop(x,y,d,r){x=M.X(x);M.props.push({x,y,d});if(r)M.circ.push({x,y:y-4,r})},
  path(a){M.paths.push(a.map(([x,y])=>[M.X(x),y]))}};return M}
function paSeg(M,hor,a0,a1,c,gaps){let a=a0;for(const[g0,g1]of(gaps||[]).concat([[a1,a1]])){if(g0>a)hor?M.wall(a,c-7,g0-a,14):M.wall(c-7,a,14,g0-a);a=g1}}
function paStage(M,x,y,n,small){const s={x:M.X(x),y,ux:x,n,small:!!small};M.stages.push(s);small?M.wall(x-50,y-46,100,34,'stage'):M.wall(x-175,y-140,350,128,'stage');return s}
// Backstage-aitaus kopin ympärille: portti (bars) aukeaa rannekkeella
function paPen(M,s){const x=s.ux,y=s.y;M.wall(x-90,y-12,8,70,'fence');M.wall(x+82,y-12,8,70,'fence');M.wall(x-90,y+50,110,8,'fence');
 M.zone('bars',x+20,y+50,62,8,{open:false});return{x:M.X(x+51),y:y+76}}
function paBox(c,e,w,h,roof){return(g,x,y)=>{shadow(g,x,y,w*.6);g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h,w,h,4);g.fill();g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-w/2+3,y-h+3,w-6,4);
 if(roof){g.fillStyle=roof;poly(g,[x-w/2-8,y-h,x,y-h-18,x+w/2+8,y-h])}
 if(e){g.font=Math.max(10,Math.min(20,h-6))+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(e,x,y-h/2+1)}}}
function paTrees(M,n,sep){const keep=[M.start,...M.stages,...Object.values(M.poi),...M.spots];
 for(let i=0;i<n*12&&n>0;i++){const x=R(30,M.w-30),y=R(40,M.h-30),s=M.dark.some(z=>paIn(z,x,y))?64:sep||95;
  if(keep.every(o=>Math.hypot(o.x-x,o.y-y)>95)&&!M.floors.some(z=>paIn(z,x,y,40))&&!M.walls.some(z=>paIn(z,x,y,45))&&M.circ.every(t=>Math.hypot(t.x-x,t.y-y)>(t.tree?s:t.r+50))){M.circ.push({x,y,r:18,tree:1});n--}}}
const PA_VEN={
 forest(mode,lvl){const M=paMap('forest',1600,1100),pk=rnd;M.bgc='#0c2416';M.grass='#17432a';M.dk=.42;
  M.start={x:M.X(80),y:975};M.at('gate',80,1020,LL('Portti','Gate'),{r:60});M.prop(80,1028,gateD);
  M.booth=paStage(M,1325,150,LL('Metsälava','Forest Stage'));M.zone('floors',1050,170,550,360);M.zone('dark',960,590,400,380,{n:LL('Pimeä korpi','Dark Wilds')});
  let c=pk([[300,640],[520,900],[700,210]]);M.at('chill',c[0],c[1],LL('Chill-teltta','Chill Tent'),{ly:72});M.prop(c[0],c[1]+24,chillD);M.spot(c[0]+75,c[1]+34,LL('chill-teltalla','at the chill tent'));
  c=pk([[620,320],[900,480],[400,430]]);M.at('water',c[0],c[1],LL('Vesipiste','Water Point'));M.prop(c[0],c[1]+20,waterD,12);M.spot(c[0]-64,c[1]+44,LL('vesipisteellä','at the water point'));
  c=pk([[820,830],[640,700]]);M.at('fire',c[0],c[1],LL('Nuotio','Campfire'),{r:0,ly:36});M.prop(c[0],c[1]+10,fireD,14);M.spot(c[0]+50,c[1]-44,LL('nuotiolla','by the campfire'));
  c=pk([[760,480],[480,260]]);M.at('food',c[0],c[1],LL('Lettukoju','Crepe Stall'),{ly:66});M.prop(c[0],c[1]+18,paBox('#a8763e','🥞',44,30,'#e2504c'),20);M.spot(c[0]+66,c[1]+50,LL('lettukojun takana','behind the crepe stall'));
  M.at('gen',1085,100,LL('Generaattori','Generator'),{ly:40});M.prop(1085,112,paBox('#55555f','⚙️',34,24),16);
  M.at('ticket',250,940,LL('Lipunmyynti','Ticket Sales'),{ly:66});M.prop(250,956,paBox('#4a4f78','🎟️',46,32,'#c66bff'),20);
  M.at('van',1440,962,LL('Paku','Van'),{ly:60});M.prop(1440,950,vanD,28);
  M.spot(240,300,LL('leirialueella','in the camping area'));M.spot(1370,1030,LL('parkkipaikalla','in the parking lot'));M.spot(1160,780,LL('pimeässä korvessa','in the dark wilds'));
  [[200,185,'#e2504c'],[290,195,'#4fc3ff'],[150,250,'#ffb347'],[335,255,'#c66bff'],[1250,1010,'#7dff6a']].forEach(([x,y,col])=>M.prop(x,y,(g,x,y)=>tentD(g,x,y,col),16));
  for(let i=0;i<7;i++)M.mud.push({x:R(200,1400),y:R(220,1000),rx:R(60,120),ry:R(40,70)});M.mud.push({x:M.X(1010),y:300,rx:70,ry:130});
  M.path([[80,1020],[500,950],[700,500],[1060,360]]);paTrees(M,75);return M},
 livingroom(mode,lvl){const M=paMap('livingroom',960,640,1),room=(x,y,w,h,c,n,o)=>M.zone('rooms',x,y,w,h,{c,n,...o});M.bgc='#0d0a14';M.dk=.2;
  room(40,40,520,360,'#6b4f35','Olohuone');room(560,40,360,260,'#8a8f98','Keittiö'/*nimi*/);room(560,300,360,300,'#5a4a6a','Makuuhuone',{muff:1});room(40,400,290,200,'#4a4036','Eteinen');room(330,400,230,200,'#6fa8b8','Kylppäri'/*nimi*/,{muff:1});
  paSeg(M,1,33,927,40);paSeg(M,1,33,927,600);paSeg(M,0,33,607,40);paSeg(M,0,33,607,920);
  paSeg(M,0,40,400,560,[[170,240]]);paSeg(M,0,400,600,560);paSeg(M,1,560,920,300,[[690,760]]);paSeg(M,1,40,560,400,[[150,220]]);paSeg(M,0,400,600,330,[[465,535]]);
  M.start={x:M.X(100),y:552};M.at('gate',100,578,LL('Ulko-ovi','Front Door'),{r:42,ly:30});
  M.booth=paStage(M,300,125,LL('DJ-pöytä','DJ Table'),1);M.zone('floors',130,170,360,200);
  M.at('water',860,98,LL('Keittiön hana','Kitchen Tap'),{ly:44});M.prop(860,84,paBox('#9aa0aa','🚰',40,26));
  M.at('food',640,100,LL('Jääkaappi','Fridge'),{ly:60});M.prop(640,90,paBox('#e8e0c8','🧊',34,40));
  M.at('chill',850,528,LL('Sänky','Bed'),{ly:40});M.prop(850,566,paBox('#7a3fb0','🛏️',84,36));
  M.at('gen',72,440,LL('Sulaketaulu','Fuse Box'),{ly:44});M.prop(62,432,paBox('#55555f','⚡',22,28));
  M.spot(445,520,LL('kylppärin jonossa','in the bathroom queue'));M.spot(720,215,LL('keittiön nurkassa','in the kitchen corner'));M.spot(640,470,LL('takkikasan alla','under the coat pile'));M.spot(100,330,LL('sohvalla','on the sofa'));M.spot(250,520,LL('kenkävuoressa','in the shoe mountain'));
  M.prop(90,365,paBox('#2fb0a0','🛋️',70,26));M.prop(530,84,paBox('#237a44','🪴',22,26),10);M.prop(890,345,paBox('#237a44','🪴',22,26),10);
  for(let i=0;i<3;i++)M.mud.push({x:M.X(R(140,480)),y:R(200,360),rx:R(22,34),ry:R(13,20)});return M},
 club(mode,lvl){const M=paMap('club',1400,900,1),room=(x,y,w,h,c,n,o)=>M.zone('rooms',x,y,w,h,{c,n,...o});M.bgc='#08060f';M.dk=.48;
  room(30,30,1340,840,'#1d1830','');room(30,600,370,270,'#2a2438','Aula',{muff:1});room(30,380,370,220,'#3a5560','Vessat',{muff:1});room(30,30,370,350,'#2e2030','Baari');room(1100,640,270,230,'#3b2a3f','Takahuone',{muff:1});
  paSeg(M,1,23,1377,30);paSeg(M,1,23,1377,870);paSeg(M,0,23,877,30);paSeg(M,0,23,877,1370);
  paSeg(M,0,30,870,400,[[140,260],[690,770]]);paSeg(M,1,30,400,600,[[170,240]]);paSeg(M,1,30,400,380);paSeg(M,1,1100,1370,640);paSeg(M,0,640,870,1100,[[720,790]]);
  M.start={x:M.X(110),y:822};M.at('gate',110,848,LL('Ulko-ovi','Front Door'),{r:42,ly:30});
  M.at('ticket',300,655,LL('Narikka','Cloakroom'),{ly:52});M.prop(300,640,paBox('#4a4f78','🧥',70,26,'#c66bff'));
  M.booth=paStage(M,885,180,LL('Klubin lava','Club Stage'));M.zone('floors',560,210,650,400);
  M.wall(70,70,250,26,'furn');M.at('water',120,128,LL('Vesihana','Water Tap'),{ly:62});M.at('food',260,128,LL('Baaritiski','Bar Counter'),{ly:62});M.prop(120,97,paBox('#9aa0aa','🚰',24,20));M.prop(260,97,paBox('#a8763e','🥨',26,20));
  M.at('chill',1290,805,LL('Takahuoneen sohva','Back Room Sofa'),{ly:44});M.prop(1290,846,paBox('#7a3fb0','🛋️',90,34));
  M.at('gen',1335,470,LL('Sähkökaappi','Electrical Cabinet'),{ly:50});M.prop(1350,462,paBox('#55555f','⚡',22,34));
  M.spot(240,745,LL('narikan jonossa','in the cloakroom queue'));M.spot(110,480,LL('vessan peilillä','at the restroom mirror'));M.spot(330,250,LL('baarin nurkassa','in the corner of the bar'));M.spot(520,820,LL('tupakkakopissa','in the smoking booth'));M.spot(1270,300,LL('kaiutintornin takana','behind the speaker tower'));M.spot(1180,765,LL('takahuoneessa','in the back room'));
  for(let i=0;i<4;i++)M.mud.push({x:M.X(R(480,1300)),y:R(260,820),rx:R(24,40),ry:R(14,22)});return M},
 festival(mode,lvl){const M=paMap('festival',2400,1500);M.bgc='#0c2416';M.grass='#1b4a2c';M.dk=.4;
  M.start={x:M.X(120),y:1385};M.at('gate',120,1430,LL('Pääportti','Main Gate'),{r:60});M.prop(120,1438,gateD);
  const A=paStage(M,1950,170,LL('Päälava','Main Stage')),B=paStage(M,900,170,LL('Korpilava','Wilds Stage')),C=paStage(M,1900,1060,LL('Suolava','Swamp Stage'));
  M.zone('floors',1650,190,650,380);M.zone('floors',680,190,440,300);M.zone('floors',1700,1080,400,280);
  M.booth=mode==='gig'&&lvl>=3?rnd([A,B,C]):A;M.zone('dark',1200,230,380,460,{n:LL('Pimeä kuusikko','Dark Spruce Grove')});
  M.at('ticket',330,1330,LL('Lipunmyynti & passit','Ticket Sales & Passes'),{ly:68});M.prop(330,1346,paBox('#4a4f78','🎟️',50,34,'#c66bff'),22);
  M.at('info',520,1180,LL('Ohjelmataulu','Program Board'),{ly:58});M.prop(520,1192,paBox('#a8763e','📋',36,40),14);
  M.at('food',1200,860,LL('Ruokakoju','Food Stall'),{ly:68});M.prop(1200,878,paBox('#a8763e','🍲',50,32,'#e2504c'),22);M.prop(1080,890,paBox('#a8763e','🥞',46,30,'#ffb347'),20);M.prop(1320,880,paBox('#a8763e','☕',46,30,'#4fc3ff'),20);
  M.at('water',1360,1010,LL('Vesipiste','Water Point'));M.prop(1360,1030,waterD,12);
  M.at('chill',520,930,LL('Riippumattometsä','Hammock Forest'),{ly:72});M.prop(520,954,chillD);
  M.at('fire',1000,1250,LL('Nuotio','Campfire'),{r:0,ly:36});M.prop(1000,1260,fireD,14);
  M.at('gen',2230,110,LL('Generaattori','Generator'),{ly:40});M.prop(2230,122,paBox('#55555f','⚙️',34,24),16);
  M.at('van',2200,1402,LL('Paku','Van'),{ly:60});M.prop(2200,1390,vanD,28);
  for(let i=0;i<15;i++){const col=rnd(SHIRT);M.prop(120+(i%5)*110+R(-18,18),200+Math.floor(i/5)*150+R(-18,18),(g,x,y)=>tentD(g,x,y,col),16)}
  M.spot(285,275,LL('leirialueella','in the camping area'));M.spot(610,650,LL('leirialueen laidalla','at the edge of the camping area'));M.spot(1140,970,LL('ruokakojujen takana','behind the food stalls'));M.spot(1390,470,LL('pimeässä kuusikossa','in the dark spruce grove'));M.spot(2100,1320,LL('parkkipaikalla','in the parking lot'));M.spot(1060,1210,LL('nuotiolla','by the campfire'));M.spot(1500,770,LL('bajamajajonossa','in the porta-potty queue'));M.spot(800,620,LL('Korpilavan miksauskopilla','at the Wilds Stage mixing booth'));
  for(let i=0;i<11;i++)M.mud.push({x:R(250,2200),y:R(520,1380),rx:R(60,130),ry:R(40,75)});
  M.path([[120,1430],[600,1300],[900,1000],[1200,930]]);M.path([[1200,930],[1500,850],[1700,700],[1950,560]]);M.path([[1200,930],[1100,700],[950,600],[900,480]]);M.path([[1200,930],[1500,1100],[1600,1200],[1700,1220]]);
  paTrees(M,115);return M}};
// ---------- Eksoottiset teemat (ulkomaat, Goa, Himalaja): pohjana metsäkenttä, jonka maasto, puusto, koristeet ja väki vaihdetaan ----------
// tr = puiden säilytystodennäköisyys, fl = tanssilavan lankut, str = köynnöstyyppi ('lan' lyhdyt, 'bulb' valot, 'flag' rukouslippuja), nd = väkimäärä, deco = koristeet [laji,lkm]
const PA_FLG=['#2f7fe0','#f4f4f4','#e2504c','#3fb04a','#ffd84a'];
const PA_TH={
 desert:{n:LL('aavikko','desert'),bgc:'#1a1020',grass:'#8a6538',dk:.4,tr:.3,fl:['#7a3a2a','#8d4a34'],dn:LL('Pimeä dyyni','Dark Dune'),nb:LL('Kamelipaimen Eino','Camel Herder Eino'),str:'lan',nd:50,deco:[['camel',3],['rock',5],['tent',3],['cactus',4],['rugs',2]],
  where:LL('Aavikon yö: dyynit hohtavat, tähtitaivas on matalalla ja jossain kauempana kamelit pureskelevat basson tahtia.','Desert night: the dunes glow, the starry sky hangs low, and somewhere farther off the camels chew in time with the bass.')},
 jforest:{n:LL('japanilainen metsä','Japanese forest'),bgc:'#0a1410',grass:'#1d4a3a',dk:.5,tr:.9,fl:['#9a9a5a','#a8a860'],dn:LL('Pimeä bambulehto','Dark Bamboo Grove'),nb:LL('Temppelinvartija Eino','Temple Guard Eino'),str:'lan',nd:26,deco:[['torii',2],['stonelan',6],['bamb',4],['sakura',3],['pond',1]],
  where:LL('Pieni japanilainen metsäpiknik: lyhtyjä, bambulehto ja portti, jonka läpi kuljetaan nöyrästi. Väkeä on vähän, mutta jokainen tanssii kuin viimeistä iltaa.','A small Japanese forest picnic: lanterns, a bamboo grove and a gate you walk through humbly. There are few people, but everyone dances like it\'s their last night.')},
 beach:{n:LL('ranta','beach'),bgc:'#0a1a28',grass:'#a38a5a',dk:.34,tr:.5,fl:['#8a6a4a','#9a7a56'],dn:LL('Pimeä rantakallio','Dark Shore Rock'),nb:LL('Rantavahti Eino','Lifeguard Eino'),str:'bulb',nd:55,deco:[['fluo',6],['board',3],['palm',4],['sandcastle',2]],
  where:LL('Aallot lyövät rantaan, nuotio roihuaa ja UV-kankaat hehkuvat. Hiekka on lämmintä ja basso tuntuu varpaissa.','Waves crash on the shore, the bonfire roars and the UV cloths glow. The sand is warm and you can feel the bass in your toes.')},
 mountain:{n:LL('vuoririnne','mountainside'),bgc:'#0e1420',grass:'#3a4a44',dk:.42,tr:1,fl:['#4a4a52','#585862'],dn:LL('Pimeä kuusikko','Dark Spruce Grove'),nb:LL('Vuorenvartija Eino','Mountain Keeper Eino'),str:'flag',nd:34,deco:[['stupa',2],['rock',6],['flagpole',3],['yak',2],['cairn',4]],
  where:LL('Himalajan mäntyrinne: rukouslippuja, lumihuippuja ja ohutta ilmaa. Jokainen askel tuntuu kolmelta.','A Himalayan pine slope: prayer flags, snowy peaks and thin air. Every step feels like three.')},
 turkki:{n:LL('Turkin vuoristo','Turkish mountains'),bgc:'#050818',grass:'#2a3a36',dk:.5,tr:.55,fl:['#3e3a40','#4a464e'],dn:LL('Pimeä kalliolovi','Dark Rock Hollow'),nb:LL('Vuohipaimen Eino','Goatherd Eino'),str:'lan',nd:30,deco:[['tritent',3],['scope',1],['rock',5],['rugs',2],['goat',2]],
  where:LL('Korkealla Turkin vuoristossa on yö, ja tähtiä on niin paljon, että taivas tuntuu painavalta. Lava on pieni kolmion muotoinen hökötys, jonka ympärillä palaa lyhtyjä. Ilma on ohutta ja viileää, ja kaukaa kuuluu vuohenkellojen kilinää.','It is night high in the Turkish mountains, and there are so many stars the sky feels heavy. The stage is a small triangular contraption ringed with burning lanterns. The air is thin and cool, and the tinkle of goat bells drifts in from far away.')}};
for(const v in PA_TH)PA_VEN[v]=(mode,lvl)=>{const T=PA_TH[v],M=PA_VEN.forest(mode,lvl);M.v=v;M.bgc=T.bgc;M.grass=T.grass;M.dk=T.dk;
 M.circ=M.circ.filter(c=>!c.tree||(c.y>80&&Math.random()<T.tr));M.dark.forEach(z=>z.n=T.dn);M.wall(0,0,M.w,60,'void');return M};{const f0=PA_VEN.turkki; // Turkin kolmiolava on pieni: kaventaa lavan seinän ja nimeää lavan (piirto: tkStageDraw, turkki.js)
 PA_VEN.turkki=(mode,lvl)=>{const M=f0(mode,lvl),w=M.walls.find(q=>q.c==='stage');if(w&&M.booth){w.x=M.booth.x-85;w.w=170}if(M.booth)M.booth.n=LL('Kolmiolava','Triangle Stage');return M}}
// yläreunan taustakaista (meri, taivas, huiput) on seinä
function paTreeSet(v){return PA_SP['t_'+v]||(PA_SP['t_'+v]=[0,1,2].map(i=>spr(48,64,g=>paTreeDraw(g,v,i))))}
const paTreeS=v=>PA_TH[v]?rnd(paTreeSet(v)):rnd(TREES);
function paTreeDraw(g,v,i){shadow(g,24,58,14);
 if(v==='desert'){
  if(i<2){const h=i?34:44,x=24;g.fillStyle='#2c6a3c';g.beginPath();g.roundRect(x-5,58-h,10,h,5);g.fill();g.beginPath();g.roundRect(x-15,58-h*.62,6,h*.36,3);g.fill();g.fillRect(x-15,58-h*.4-2,10,5);g.beginPath();g.roundRect(x+9,58-h*.74,6,h*.4,3);g.fill();g.fillRect(x+4,58-h*.4-2,10,5);
   g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x-3,58-h+3,2,h-8);g.fillStyle='#ff7ad1';g.beginPath();g.arc(x,58-h-1,3,0,7);g.fill()}
  else{g.fillStyle='#7a6048';ell(g,24,52,17,9);g.fillStyle='#96795a';ell(g,21,49,11,6);g.fillStyle='rgba(255,255,255,.14)';ell(g,18,46,5,2.5)}}
 else if(v==='jforest'){
  if(i<2){for(let k=0;k<4;k++){const x=12+k*8+(i?2:0),h=44+(k*13+i*7)%18;g.fillStyle=k%2?'#5aa84a':'#74c05a';g.fillRect(x,58-h,4,h);g.fillStyle='rgba(0,50,10,.5)';for(let y=58-h+8;y<58;y+=9)g.fillRect(x,y,4,1.5);
    g.fillStyle='#8fd16a';poly(g,[x+4,58-h+6,x+14,58-h+2,x+6,58-h+10]);poly(g,[x,58-h+14,x-9,58-h+12,x-1,58-h+18])}}
  else{g.fillStyle='#4a3224';g.fillRect(22,34,5,24);[['#c8402e',24,26,15],['#e0702e',16,32,10],['#e89a3a',33,31,10]].forEach(([c,x,y,r])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()});g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(20,22,6,0,7);g.fill()}}
 else if(v==='beach'){const l=(i-1)*5;g.lineCap='round';g.strokeStyle='#7a5a34';g.lineWidth=5;g.beginPath();g.moveTo(24,58);g.quadraticCurveTo(24+l*1.5,38,24+l,14);g.stroke();
  g.strokeStyle='#2f8a4a';g.lineWidth=3;for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.62;g.beginPath();g.moveTo(24+l,14);g.quadraticCurveTo(24+l+Math.cos(a)*14,14+Math.sin(a)*14-6,24+l+Math.cos(a)*22,14+Math.sin(a)*10+10);g.stroke()}
  g.fillStyle='#6b4a22';g.beginPath();g.arc(22+l,17,2.5,0,7);g.arc(27+l,18,2.5,0,7);g.fill()}
 else{
  if(i<2){[[52,17],[38,14],[24,10]].forEach(([y,w],k)=>{const a=i?3:0;g.fillStyle='#1c3a2a';poly(g,[24-w,y,24,y-22+a,24+w,y]);g.fillStyle='#e8f0ff';poly(g,[24-w*.48,y-11,24,y-22+a,24+w*.48,y-11])});g.fillStyle='#3a2a1a';g.fillRect(22,52,4,8)}
  else{g.fillStyle='#6a6a76';ell(g,24,50,17,10);g.fillStyle='#8a8a98';ell(g,21,46,10,6);g.fillStyle='#f0f4ff';ell(g,22,42,9,3.5)}}}
// Taustakaista (y 0–70) ja maaston pintakuviot: staattinen, esirenderöity kerran
function paThBg(g,M,r,lite){const w=M.w,h=M.h,A=w*h,v=M.v,T=PA_TH[v],gc=T.grass,
  tone={desert:['rgba(210,160,90,.16)','rgba(70,40,20,.14)','rgba(240,200,130,.1)','rgba(120,70,40,.12)'],jforest:['rgba(60,150,100,.1)','rgba(0,0,0,.12)','rgba(160,200,120,.07)','rgba(20,60,50,.1)'],
   beach:['rgba(230,200,140,.15)','rgba(90,70,40,.12)','rgba(255,240,190,.1)','rgba(70,100,120,.1)'],mountain:['rgba(120,140,130,.12)','rgba(0,0,0,.14)','rgba(230,240,255,.07)','rgba(40,60,70,.1)'],turkki:['rgba(130,140,160,.12)','rgba(0,0,0,.16)','rgba(210,225,255,.06)','rgba(30,40,80,.12)']}[v];
 for(let i=0;i<A/15000;i++){g.fillStyle=tone[i&3];ell(g,r()*w,r()*h,50+r()*120,34+r()*60)}
 const ridge=(y0,amp,fr,col,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,76);for(let x=0;x<=w;x+=20)g.lineTo(x,y0+Math.sin(x*fr+ph)*amp+Math.sin(x*fr*2.3+ph*2)*amp*.4);g.lineTo(w,76);g.closePath();g.fill()};
 const stars=n=>{for(let i=0;i<n;i++){g.fillStyle='rgba(255,255,255,'+(.3+r()*.6).toFixed(2)+')';g.fillRect(r()*w,r()*40,1.5,1.5)}};
 if(v==='desert'){
  g.lineWidth=2;for(let i=0;i<A/20000;i++){const x=r()*w,y=100+r()*(h-120),l=60+r()*140;g.strokeStyle=i%2?'rgba(60,30,10,.22)':'rgba(255,220,160,.2)';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-10-r()*10,x+l,y+r()*6);g.stroke()}
  for(let i=0;i<A/140000;i++){const x=r()*w,y=100+r()*(h-120);g.fillStyle='rgba(0,0,0,.25)';ell(g,x+2,y+4,10,4);g.fillStyle='#7a6048';ell(g,x,y,9,6)}
  let gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'#0a0820');gr.addColorStop(.6,'#40204a');gr.addColorStop(1,'#d07a48');g.fillStyle=gr;g.fillRect(0,0,w,76);stars(70);
  g.fillStyle='#f4f0c8';g.beginPath();g.arc(w*.2,22,9,0,7);g.fill();g.fillStyle='#40204a';g.beginPath();g.arc(w*.2+4,20,8,0,7);g.fill();
  ridge(52,10,.006,'#2a1630',0);ridge(60,8,.011,'#5a3430',2);ridge(68,5,.02,gc,1);
  g.fillStyle='#1a0e16';for(let k=0;k<6;k++){const x=w*.55+k*30,y=58-Math.sin(x*.011+2)*0;g.beginPath();g.ellipse(x,y-8,9,4,0,0,7);g.ellipse(x-6,y-13,3,3,0,0,7);g.fill();g.fillRect(x-7,y-8,2,8);g.fillRect(x+5,y-8,2,8)}}
 else if(v==='jforest'){
  for(let i=0;i<A/9000;i++){const x=r()*w,y=100+r()*(h-120);g.fillStyle=i%3?'rgba(120,70,40,.25)':'rgba(255,140,170,.22)';g.fillRect(x,y,3,2)}
  g.fillStyle='rgba(90,100,90,.5)';for(let i=0;i<A/160000;i++){const x=r()*w,y=110+r()*(h-130);g.fillStyle='rgba(0,0,0,.25)';ell(g,x+2,y+3,12,5);g.fillStyle='#6a7a70';ell(g,x,y,11,6);g.fillStyle='rgba(255,255,255,.2)';ell(g,x-3,y-2,5,2.5)}
  let gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'#0a1a20');gr.addColorStop(1,'#2a4a50');g.fillStyle=gr;g.fillRect(0,0,w,76);stars(40);
  ridge(34,12,.007,'#1a3a40',1);ridge(48,8,.012,'#14302c',3);
  for(let x=10;x<w;x+=16+r()*14){const hh=40+r()*30;g.fillStyle=r()<.5?'#1f5a3a':'#2c7a46';g.fillRect(x,70-hh,4,hh);g.fillStyle='rgba(0,0,0,.4)';for(let y=70-hh+9;y<70;y+=10)g.fillRect(x,y,4,1.5);g.fillStyle='#3c9a52';poly(g,[x+4,70-hh+8,x+16,70-hh+4,x+6,70-hh+12])}
  ridge(66,3,.03,gc,0)}
 else if(v==='beach'){
  for(let i=0;i<A/9000;i++){const x=r()*w,y=100+r()*(h-120);g.fillStyle=i%4?'rgba(255,240,200,.28)':'rgba(255,150,170,.5)';g.fillRect(x,y,2,2)}
  g.fillStyle='rgba(60,40,20,.12)';for(let i=0;i<A/60000;i++)ell(g,r()*w,110+r()*(h-130),30+r()*60,10+r()*18);
  let gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'#081830');gr.addColorStop(1,'#1f5a80');g.fillStyle=gr;g.fillRect(0,0,w,76);stars(60);
  g.fillStyle='rgba(244,240,200,.5)';g.fillRect(w*.62-3,24,6,40);g.fillStyle='#f4f0c8';g.beginPath();g.arc(w*.62,16,8,0,7);g.fill();
  g.strokeStyle='rgba(180,220,255,.3)';g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();for(let x=0;x<=w;x+=18)g.lineTo(x,22+k*9+Math.sin(x*.03+k)*2);g.stroke()}
  g.fillStyle='#e8f6ff';g.beginPath();g.moveTo(0,76);for(let x=0;x<=w;x+=16)g.lineTo(x,64+Math.sin(x*.045)*3);g.lineTo(w,76);g.fill();
  g.fillStyle='#7a6642';g.beginPath();g.moveTo(0,90);for(let x=0;x<=w;x+=16)g.lineTo(x,70+Math.sin(x*.045+1)*3);g.lineTo(w,90);g.fill();g.fillStyle=gc;g.beginPath();g.moveTo(0,100);for(let x=0;x<=w;x+=16)g.lineTo(x,78+Math.sin(x*.04+2)*4);g.lineTo(w,100);g.fill()}
 else if(v==='turkki'){ // tähtitaivas, Linnunrata ja tummat huiput
  for(let i=0;i<A/26000;i++){const x=r()*w,y=100+r()*(h-120);g.fillStyle=i%3?'rgba(200,210,225,.16)':'rgba(20,28,36,.22)';ell(g,x,y,20+r()*40,8+r()*14)}
  for(let i=0;i<A/150000;i++){const x=r()*w,y=110+r()*(h-130);g.fillStyle='rgba(0,0,0,.25)';ell(g,x+2,y+3,12,5);g.fillStyle='#5a5a66';ell(g,x,y,11,6);g.fillStyle='rgba(220,230,255,.25)';ell(g,x-2,y-3,6,2.5)}
  let gr=g.createLinearGradient(0,0,0,76);gr.addColorStop(0,'#01030c');gr.addColorStop(1,'#1c2a58');g.fillStyle=gr;g.fillRect(0,0,w,76);
  g.fillStyle='rgba(190,200,255,.08)';for(let i=0;i<16;i++)ell(g,i*w/15,34+Math.sin(i*.9)*10,150,16);
  stars(150);for(let i=0;i<w/5;i++){g.fillStyle='rgba(255,255,255,'+(.15+r()*.4).toFixed(2)+')';g.fillRect(r()*w,18+Math.sin(r()*6)*10+r()*26,1,1)}
  ridge(46,12,.006,'#0a1022',0);ridge(58,9,.011,'#141a30',2);ridge(68,4,.02,gc,1)}
 else{
  for(let i=0;i<A/30000;i++){const x=r()*w,y=100+r()*(h-120);g.fillStyle=i%3?'rgba(240,248,255,.22)':'rgba(30,40,40,.2)';ell(g,x,y,20+r()*40,8+r()*14)}
  for(let i=0;i<A/150000;i++){const x=r()*w,y=110+r()*(h-130);g.fillStyle='rgba(0,0,0,.25)';ell(g,x+2,y+3,12,5);g.fillStyle='#6a6a76';ell(g,x,y,11,6);g.fillStyle='rgba(240,244,255,.4)';ell(g,x-2,y-3,6,2.5)}
  let gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'#0a0e24');gr.addColorStop(1,'#3a4a78');g.fillStyle=gr;g.fillRect(0,0,w,76);stars(60);
  for(let x=-30,k=0;x<w;x+=90+r()*50,k++){const hh=34+r()*26;g.fillStyle='#5a6486';poly(g,[x-60,70,x,70-hh,x+60,70]);g.fillStyle='#e8f0ff';poly(g,[x-18,70-hh+14,x,70-hh,x+18,70-hh+14,x+8,70-hh+10,x,70-hh+17,x-8,70-hh+10])}
  g.fillStyle='#1c3a2a';for(let x=0;x<w;x+=22+r()*12){const hh=16+r()*10;poly(g,[x-8,70,x,70-hh,x+8,70])}
  ridge(68,3,.03,gc,0)}
 // lipunpaikka kaistan jatkoksi: pehmeä siirtymä maahan
 const fg=g.createLinearGradient(0,66,0,96);fg.addColorStop(0,'rgba(0,0,0,.35)');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.fillRect(0,66,w,30)}
// Koristeet (paDeco lisää: k:'th', t = laji)
function paThDraw(g,o,t){const x=o.x,y=o.y,s=o.s||1;
 switch(o.t){
 case'camel':g.save();g.translate(x,y);g.scale(o.ph>3.5?-s:s,s);shadow(g,0,0,26);g.fillStyle='#4a3020';g.strokeStyle='#4a3020';g.beginPath();g.ellipse(0,-30,24,11,0,0,7);g.fill();g.beginPath();g.ellipse(-7,-42,7,8,0,0,7);g.ellipse(7,-42,7,8,0,0,7);g.fill();
  g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-18,-34);g.quadraticCurveTo(-34,-44,-34,-62);g.stroke();g.beginPath();g.ellipse(-37,-64,8,5,-.2,0,7);g.fill();
  g.lineWidth=4;[-14,-8,10,16].forEach((lx,k)=>{g.beginPath();g.moveTo(lx,-26);g.lineTo(lx+Math.sin(t*1.2+o.ph+k)*1.2,0);g.stroke()});g.fillStyle='#b0442e';g.fillRect(-9,-40,18,5);g.restore();break;
 case'tent':shadow(g,x,y,38);g.fillStyle='#3a2420';poly(g,[x-40,y,x-30,y-30,x+30,y-34,x+40,y]);g.fillStyle='#5a3a2a';poly(g,[x-40,y,x-30,y-30,x-8,y-32,x-14,y]);g.fillStyle='#120a08';poly(g,[x-12,y,x-6,y-26,x+8,y-26,x+14,y]);g.fillStyle='#c8553a';g.fillRect(x-31,y-32,62,3);break;
 case'rock':shadow(g,x,y,18*s);g.fillStyle='#6a5a4a';ell(g,x,y-8*s,18*s,11*s);g.fillStyle='#8a7860';ell(g,x-4*s,y-11*s,11*s,6*s);break;
 case'torii':shadow(g,x,y,40*s);g.fillStyle='#b8321e';g.fillRect(x-34*s,y-80*s,9*s,80*s);g.fillRect(x+25*s,y-80*s,9*s,80*s);g.fillStyle='#1a1a1a';poly(g,[x-48*s,y-86*s,x+48*s,y-86*s,x+40*s,y-76*s,x-40*s,y-76*s]);g.fillStyle='#b8321e';g.fillRect(x-40*s,y-66*s,80*s,7*s);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-34*s,y-80*s,3*s,80*s);break;
 case'stonelan':shadow(g,x,y,14);g.fillStyle='#7a7a80';g.fillRect(x-9,y-8,18,8);g.fillRect(x-4,y-26,8,18);g.fillStyle='#ffd88a';g.fillRect(x-8,y-42,16,16);g.fillStyle='#8a8a92';poly(g,[x-14,y-42,x,y-54,x+14,y-42]);g.fillStyle='#6a6a72';g.fillRect(x-10,y-28,20,3);break;
 case'bamb':g.drawImage(paTreeSet('jforest')[0],x-24,y-58);break;
 case'fluo':g.fillStyle='#3a3a44';g.fillRect(x-1.5,y-60,3,60);g.fillStyle=PA_PAL[Math.floor(o.ph)%4];poly(g,[x+1.5,y-60,x+26+Math.sin(t*2+o.ph)*3,y-50,x+1.5,y-38]);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+3,y-52,10,2);break;
 case'board':shadow(g,x,y,10);g.fillStyle=PA_PAL[Math.floor(o.ph)%4];g.beginPath();g.ellipse(x,y-26,9,28,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-1,y-52,2,52);break;
 case'stupa':shadow(g,x,y,34);g.fillStyle='#e8e0d0';g.fillRect(x-26,y-10,52,10);g.beginPath();g.arc(x,y-10,22,Math.PI,0);g.fill();g.fillRect(x-8,y-44,16,12);g.fillStyle='#e0a030';poly(g,[x-7,y-44,x,y-62,x+7,y-44]);g.fillStyle='#b83a2a';g.fillRect(x-22,y-14,44,3);break;
 case'tritent':shadow(g,x,y,32*s);g.fillStyle='#2a2438';poly(g,[x-34*s,y,x,y-52*s,x+34*s,y]);g.fillStyle=PA_PAL[Math.floor(o.ph)%4];poly(g,[x-34*s,y,x,y-52*s,x-8*s,y]);g.fillStyle='#0c0a14';poly(g,[x-9*s,y,x,y-30*s,x+9*s,y]);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-1,y-60*s,2,10*s);break
 case'scope':shadow(g,x,y,16);g.strokeStyle='#3a3a44';g.lineWidth=3;g.beginPath();g.moveTo(x,y-26);g.lineTo(x-14,y);g.moveTo(x,y-26);g.lineTo(x+14,y);g.moveTo(x,y-26);g.lineTo(x,y);g.stroke();g.save();g.translate(x,y-30);g.rotate(-.9);g.fillStyle='#d8d8e4';g.fillRect(-4,-30,9,34);g.fillStyle='#8a8aa0';g.fillRect(-6,-34,13,6);g.restore();break;
 case'flagpole':g.fillStyle='#5a4a3a';g.fillRect(x-2,y-70,4,70);for(let k=0;k<5;k++){g.fillStyle=PA_FLG[k];g.fillRect(x+2,y-66+k*10,10+Math.sin(t*3+k+o.ph)*2,7)}break;
 default:paThDraw2(g,o,t)}}
// Saavutettavuusruudukko: gc = portit kiinni, go = portit auki. M.reach(x,y,r,open), M.free() = satunnainen vapaa kohta
function paGrid(M){const c=16,gw=Math.ceil(M.w/c),gh=Math.ceil(M.h/c),bl=new Uint8Array(gw*gh),R0=12;
 const each=(x0,y0,x1,y1,f)=>{for(let j=Math.max(0,Math.floor(y0/c));j<=Math.min(gh-1,Math.floor(y1/c));j++)for(let i=Math.max(0,Math.floor(x0/c));i<=Math.min(gw-1,Math.floor(x1/c));i++)f(j*gw+i,i*c+8,j*c+8)};
 each(0,0,M.w,M.h,(k,x,y)=>{if(x<17||y<17||x>M.w-17||y>M.h-17)bl[k]=1});
 const rect=(w,v)=>each(w.x-R0,w.y-R0,w.x+w.w+R0,w.y+w.h+R0,(k,x,y)=>{if(x>w.x-R0&&x<w.x+w.w+R0&&y>w.y-R0&&y<w.y+w.h+R0)bl[k]|=v});
 M.walls.forEach(w=>rect(w,1));M.bars.forEach(w=>rect(w,2));
 M.circ.forEach(t=>each(t.x-t.r-R0,t.y-t.r-R0,t.x+t.r+R0,t.y+t.r+R0,(k,x,y)=>{if(Math.hypot(x-t.x,y-t.y)<t.r+R0)bl[k]|=1}));
 const bfs=mask=>{const seen=new Uint8Array(gw*gh),q=[Math.floor(M.start.y/c)*gw+Math.floor(M.start.x/c)];seen[q[0]]=1;
  for(let h=0;h<q.length;h++){const k=q[h],i=k%gw,j=(k-i)/gw;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj,n=b*gw+a;if(a<0||b<0||a>=gw||b>=gh||seen[n]||bl[n]&mask)continue;seen[n]=1;q.push(n)}}return seen};
 const gc=bfs(3),go=bfs(1),cells=[];for(let k=0;k<gc.length;k++)if(gc[k])cells.push(k);
 M.reach=(x,y,r,open)=>{const s=open?go:gc;let ok=false;each(x-r,y-r,x+r,y+r,(k,ax,ay)=>{if(s[k]&&Math.hypot(ax-x,ay-y)<=r)ok=true});return ok};
 M.free=()=>{const k=cells[Math.floor(Math.random()*cells.length)]||0,i=k%gw;return{x:i*c+8,y:((k-i)/gw)*c+8}}}
function paTargets(M){return[{x:M.start.x,y:M.start.y,r:16,n:'aloitus'},...Object.values(M.poi).filter(o=>o.r>0).map(o=>({x:o.x,y:o.y,r:Math.max(30,o.r-10),n:o.n})),
 ...M.spots.map(s=>({x:s.x,y:s.y,r:22,n:s.n})),...M.stages.map(s=>({x:s.x,y:s.y+5,r:30,open:s===M.booth&&!!M.pen,n:s.n}))]}
function paBuild(v,mode,lvl){const M=PA_VEN[v](mode,lvl);M.needPass=mode==='gig'&&v!=='livingroom'&&lvl>=(v==='forest'?2:1);
 if(M.needPass)M.pen=paPen(M,M.booth);if(mode!=='guest')paMix(M);
 for(let i=0;i<5&&!M.ok;i++){paGrid(M);const bad=paTargets(M).filter(t=>!M.reach(t.x,t.y,t.r,t.open));
  if(!bad.length)M.ok=true;else M.circ=M.circ.filter(c=>!c.tree||bad.every(t=>Math.hypot(t.x-c.x,t.y-c.y)>140))}
 M.trees=M.circ.filter(c=>c.tree);return M}
// Törmäykset: seinät (suorakaiteet), portit ja pyöreät esteet
function paPush(o,r,w){const qx=Math.max(w.x,Math.min(w.x+w.w,o.x)),qy=Math.max(w.y,Math.min(w.y+w.h,o.y)),dx=o.x-qx,dy=o.y-qy,d=Math.hypot(dx,dy);
 if(d>=r)return;if(d>0){o.x=qx+dx/d*r;o.y=qy+dy/d*r;return}
 const l=o.x-w.x,rr=w.x+w.w-o.x,t=o.y-w.y,b=w.y+w.h-o.y,m=Math.min(l,rr,t,b);if(m===l)o.x=w.x-r;else if(m===rr)o.x=w.x+w.w+r;else if(m===t)o.y=w.y-r;else o.y=w.y+w.h+r}
function paSolve(o,r,M,who){for(const w of M.walls)paPush(o,r,w);for(const b of M.bars)if(who===2||!b.open)paPush(o,r,b);
 for(const t of M.circ){const dx=o.x-t.x,dy=o.y-t.y,d=Math.hypot(dx,dy)||1,m=t.r+r;if(d<m){o.x=t.x+dx/d*m;o.y=t.y+dy/d*m}}
 o.x=Math.max(15,Math.min(M.w-15,o.x));o.y=Math.max(15,Math.min(M.h-15,o.y))}

// ================= Bileiden aloitus =================
function startParty(mode,gig,lvl){
 for(const k in KEYS)KEYS[k]=0;
 if(typeof DJ!=='undefined'&&DJ){DJ=null;try{cv.style.touchAction=''}catch(e){}} // vanhan DJ-setin jäänteet pois (esim. kesken jäänyt setti)
 lvl=Math.max(0,Math.min(5,Math.round(+lvl||0)));if(mode!=='gig'&&mode!=='own')mode='guest';
 const v=typeof gig?.venue==='string'&&Object.prototype.hasOwnProperty.call(PA_VEN,gig.venue)?gig.venue:'forest',g=mode!=='guest';paS();
 let M;for(let i=0;i<8;i++){M=paBuild(v,mode,lvl);if(M.ok)break}
 PW=M.w;PH=M.h;const po=M.poi;BOOTH.x=M.booth.x;BOOTH.y=M.booth.y;GATE.x=po.gate.x;GATE.y=po.gate.y;
 Object.assign(BAR,{x:po.water.x,y:po.water.y,n:po.water.n});Object.assign(CHILL,{x:po.chill.x,y:po.chill.y,n:po.chill.n});if(po.fire)Object.assign(FIRE,{x:po.fire.x,y:po.fire.y});
 SPOTS.length=0;SPOTS.push(...M.spots);PROPS.length=0;PROPS.push(...M.props);
 const p=P={mode,gig,lvl,venue:v,M,time:0,t:60,x:M.start.x,y:M.start.y,tx:null,ty:null,vx:0,vy:0,fiilis:cl(30+(+S.insp||0)/5+(+S.energy||0)/5),sek:0,boost:0,cool:0,
  chats:0,danced:0,stick:!g,spot:null,npcs:[],trees:M.trees,mud:M.mud,toast:'',toastT:0,
  sta:100,run:false,fx:{},tol:{},took:0,refused:0,trip:0,inv:[],tasks:[],picks:[],evs:[],conf:[],met:[],quests:0,treasures:0,nTre:0,loot:0,insp:0,xfans:0,combo:0,maxCombo:0,
  night:g?.3:R(0,.12),dawn:false,needPass:M.needPass,pass:!M.needPass,phones:true,cable:true,stageKnown:true,genOff:false,genP:0,crate:null,tix:false,sold:0,pen:1,promo:false,
  armed:-1,armT:0,seen:{},hid:false,dark:false,rain:0,smoke:0,plugs:false,lamp:false,spinA:0,mirA:1,nocd:0,wcd:0,nbT:0,scrC:{},scrK:-1,crowd:35,served:0,nThirst:0,scB:0,tipB:0,sc:null,deco:null,ce:.3};
 paPopulate(p);paTasks(p);paEvents(p);paDeco(p);paKpInit(p);paK12Init(p);
 p.bg=mkPartyBg(p);setScreen('party');vol=.1;play(mode==='guest'?demoTrack():(bestTrack()||demoTrack()));
 const keys=LL('<br><small>Shift = juoksu (kuluttaa kuntoa) · Q = ”ei nyt” -ele · 1–6 = repun esineet · tanssijoiden seassa olet piilossa.</small>','<br><small>Shift = run (uses stamina) · Q = “not now” gesture · 1–6 = backpack items · you hide among the dancers.</small>');
 const where={livingroom:LL('Kaverin kämppä on täynnä porukkaa.','A friend\'s flat packed with people.'),club:LL('Klubilla on narikka, baari ja savukone.','The club has a cloakroom, a bar and a smoke machine.'),festival:LL('Festarialue on valtava: kolme lavaa, ruokakojut ja leirintä.','The festival grounds are huge: three stages, food stalls and a camping area.'),forest:LL('Metsäaukio hehkuu valoja.','The forest clearing glows with lights.')}[v]||(PA_TH[v]&&PA_TH[v].where)||'';
 if(g&&gig&&+gig.hype>0){p.hype=Math.min(100,+gig.hype);p.fiilis=cl(p.fiilis+p.hype*.6);p.crowd=cl(p.crowd+p.hype)} // pieni mutta tulinen yleisö (esim. Japanin metsäbileet)
 paIntro({title:mode==='guest'?LL('Bileet!','Party!'):mode==='own'?LL('Omat bileet!','Your own party!'):LL('Keikka: ','Gig: ')+esc(gig?.n||LL('Keikka','Gig'))+(gig?.loc?' – '+esc(gig.loc):''),text:(mode==='guest'
  ?where+LL(' Kiertele, juttele tutuille, etsi aarteita ✨ ja tanssi lattialla: paina E tahdissa, kun rengas osuu hahmoosi. Yö etenee auringonnousuun – ovesta 🚪 pääsee kotiin aiemminkin. Varo liikaa sekavuutta!',' Wander around, chat with familiar faces, find treasures ✨ and dance on the floor: press E on the beat when the ring hits your character. The night rolls on toward sunrise, and the door 🚪 lets you head home earlier. Watch out for too much confusion!')
  :mode==='own'?where+LL(' Olet isäntä: hoida tehtävälistan hommat (oikea yläkulma) ja ehdi koppiin – settisi alkaa <b>',' You\'re the host: handle the chores on the task list (top right) and make it to the booth – your set starts in <b>')+Math.round(p.t)+LL(' s</b> päästä. Bileiden onnistuminen ratkaisee lipputulot.',' s</b>. How the party goes decides your ticket income.')
  :where+LL(' Settisi alkaa <b>',' Your set starts in <b>')+Math.round(p.t)+LL(' sekunnin</b> päästä. Tehtävät näkyvät oikeassa yläkulmassa ja nuoli näyttää seuraavan kohteen. Kopissa 🎧 soitat setin itse näppäimillä D F J K. Hyvä fiilis parantaa settiä, liika sekavuus pilaa sen – selvin päin soitto on tarkinta.',' seconds</b>. Tasks are shown in the top right and an arrow points to the next target. In the booth 🎧 you play the set yourself with the keys D F J K. A good vibe improves the set, too much confusion ruins it – playing sober is the most accurate.'))+keys+(g&&paPcOn()?LL('<br><small>📣 Julisteessa lukee: ”Lavalla tänään: <b>'+esc(paArt())+'</b>”</small>','<br><small>📣 The poster says: “On stage tonight: <b>'+esc(paArt())+'</b>”</small>'):''),opts:[{t:LL('Menoksi!','Let\'s go!')}]})}
function paPopulate(p){const M=p.M,lvl=p.lvl,v=M.v,g=p.mode!=='guest',b=M.booth;
 const far=()=>{let f;for(let i=0;i<30;i++){f=M.free();if(Math.hypot(f.x-M.start.x,f.y-M.start.y)>200)break}return f};
 const nd=({forest:45+lvl*6,festival:85+lvl*6,club:55+lvl*5,livingroom:12+lvl*2}[v]??(PA_TH[v]?PA_TH[v].nd+lvl*4:45))*Math.max(.2,Math.min(2,+p.gig?.crowdMul||1)),area=M.floors.reduce((a,z)=>a+z.w*z.h,0)||1;
 for(const z of M.floors)for(let i=0,n=Math.round(nd*z.w*z.h/area);i<n;i++){const x=R(z.x+10,z.x+z.w-10),y=R(z.y+14,z.y+z.h-8);
  if(Math.abs(x-b.x)<(b.small?64:118)&&y<b.y+(b.small?58:90))continue;p.npcs.push({type:'d',hx:x,hy:y,x,y,ph:R(0,7)})}
 const names=FRIENDS.slice().sort(()=>Math.random()-.5),qs=PA_Q.slice().sort(()=>Math.random()-.5),fr=[];
 const nf=!g?6:v==='livingroom'?3+Math.min(2,lvl):4+lvl,no=!g?4:v==='livingroom'?2+Math.min(2,lvl):3+lvl;
 for(let i=0;i<nf;i++){const f=far(),n={type:'f',name:names[i%names.length],x:f.x,y:f.y,cd:3,ph:R(0,7)};fr.push(n);p.npcs.push(n)}
 fr.forEach((n,i)=>{if(i<Math.min(3,fr.length-1)){n.qd=qs[i];n.to=fr[(i+1)%fr.length]}});
 for(let i=0;i<no;i++){const f=far();p.npcs.push({type:'o',name:rnd(PA_OFFN),item:paProd(),x:f.x,y:f.y,cd:3,ph:R(0,7)})}
 for(let i=0,n=Math.min(4,Math.floor(Math.log10((+S.fans||0)+1)));i<n;i++){const f=far();p.npcs.push({type:'fan',name:LL('Fani','Fan'),x:f.x,y:f.y,cd:5,ph:R(0,7)})}
 if(v!=='livingroom'&&lvl>=2)for(let i=0;i<(lvl>=4?2:1);i++){const f=far();p.npcs.push({type:'guard',name:LL('Järkkäri','Steward'),x:f.x,y:f.y,cd:4,ph:R(0,7),L:{skin:rnd(SKIN),hair:'#2b1d0e',shirt:'#e8e04a',pants:'#2a2a3a',hat:'cap',hc:'#e8e04a'}})}
 const stay=(type,name,o,dx,dy)=>{const n={type,name,stay:true,talk:true,x:o.x+dx,y:o.y+dy,cd:0,ph:R(0,7)};paSolve(n,9,M,2);p.npcs.push(n);return n};
 if(!g||lvl>=1)stay('promo',LL('Promoottori ','Promoter ')+rnd(['Rane','Kaitsu','Irmeli','Bassoparoni']),po(M,'food','water'),-50,40);
 if(v!=='livingroom')stay('artist','DJ '+rnd(['Kelopuu','Usvakorva','Sammalmatti','Naava']),b,b.small?90:-150,40);
 if(M.pen)p.npcs.push({type:'bounce',name:v==='club'?LL('Portsari','Bouncer'):LL('Backstage-järkkäri','Backstage steward'),stay:true,talk:true,x:M.pen.x,y:M.pen.y,cd:0,ph:0,L:{skin:rnd(SKIN),hair:'#2b1d0e',shirt:'#15131c',pants:'#2a2a3a',hat:null}});
 paThirst(p);p.nTre=2+Math.floor(R(0,3));for(let i=0;i<p.nTre;i++){const f=far();p.picks.push({x:f.x,y:f.y,e:'✨',fn:paTreasure})}
 // reppu: vesipullo aina, lisäksi satunnainen varuste tai uralla ostetut (S.items luetaan varovasti)
 paGive('vesi',1,1);const it=S.items,own=S.own||{},has=k=>!!own[k]||(!!it&&(Array.isArray(it)?it.includes(k):!!it[k]));
 if(has('lamppu')||has('otsalamppu')||has('headlamp'))paGive('lamppu',1,1);if(has('tulpat')||has('korvatulpat')||has('earplugs'))paGive('tulpat',1,1);if(has('evas')||has('eväät'/*nimi*/)||has('snack'))paGive('evas',1,1);
 if(Math.random()<.6)paGive(rnd(['lamppu','tulpat','evas']),1,1)}
function po(M,a,b){return M.poi[a]||M.poi[b]||M.poi.gate}
function paProd(){return rnd(PA_PROD)}
function paTasks(p){const M=p.M,m=p.mode,lvl=p.lvl,sp=M.spots.slice().sort(()=>Math.random()-.5),T=(id,t,tg,o)=>{const k={id,t,tg,done:false,...o};p.tasks.push(k);return k};
 if(m==='guest'){T('dance',LL('Tanssi 8 osuman putki lattialla','Dance an 8-hit streak on the floor'),null,{opt:1});T('promo',LL('Tutustu promoottoriin','Get to know the promoter'),()=>p.npcs.find(n=>n.type==='promo'),{opt:1});T('loot',LL('Löydä aarteet ✨ (0/'+p.nTre+')','Find the treasures ✨ (0/'+p.nTre+')'),null,{opt:1});T('dawn',LL('Valvo auringonnousuun','Stay up till sunrise'),null,{opt:1});paLan(p);return}
 if(m==='own'){p.genOff=true;T('gen',LL('Käynnistä: ','Start: ')+M.poi.gen.n,M.poi.gen);T('tix',M.poi.ticket?LL('Avaa lipunmyynti','Open ticket sales'):LL('Ala kerätä pääsymaksuja ovella','Start collecting entry fees at the door'),M.poi.ticket||M.poi.gate)}
 if(p.needPass)T('pass',LL('Hae artistiranneke: ','Get the artist wristband: ')+M.poi.ticket.n,M.poi.ticket);
 if(M.v==='festival'&&m==='gig'&&lvl>=3){p.stageKnown=false;T('info',LL('Selvitä lavasi ohjelmataulusta 📋','Find your stage on the program board 📋'),M.poi.info)}
 const s=p.spot=sp.pop();T('stick',LL('Hae muistitikku 💾 ('+s.n+')','Get the memory stick 💾 ('+s.n+')'),s);p.picks.push({x:s.x,y:s.y,e:'💾',holder:mkLook(),fn(){p.stick=true;paDone('stick',LL('💾 Muistitikku taskussa!','💾 Memory stick in your pocket!'))}});
 if(m==='gig'&&lvl>=2&&sp.length>1){p.phones=false;const d=sp.pop(),r=sp.pop(),k=T('phones',LL('Etsi kuulokkeet 🎧 (ehkä '+d.n+')','Find the headphones 🎧 (maybe '+d.n+')'),d,{alt:r});
  p.picks.push({x:d.x,y:d.y,e:'❓',fn(){if(!k.done){k.tg=r;k.t=LL('Etsi kuulokkeet 🎧 ('+r.n+')','Find the headphones 🎧 ('+r.n+')');toast(LL('Ei täällä! Joku näki ne '+r.n+'.','Not here! Someone saw them '+r.n+'.'))}}});
  p.picks.push({x:r.x,y:r.y,e:'🎧',far:1,fn(){p.phones=true;paDone('phones',LL('🎧 Kuulokkeet löytyivät!','🎧 Found the headphones!'))}})}
 if(m==='gig'&&lvl>=4&&sp.length){p.cable=false;const c=sp.pop();T('cable',LL('Hae kaapeli 🔌 ('+c.n+') tai lainaa toiselta artistilta','Get a cable 🔌 ('+c.n+') or borrow one from another artist'),c);p.picks.push({x:c.x,y:c.y,e:'🔌',id:'cable',fn(){p.cable=true;paDone('cable',LL('🔌 Kaapeli löytyi!','🔌 Found the cable!'))}})}
 if(M.poi.mix)T('sc',LL('Äänitesti 🎚️ ('+M.poi.mix.n+')','Soundcheck 🎚️ ('+M.poi.mix.n+')'),M.poi.mix,{opt:1});const th=p.npcs.find(n=>n.type==='thirst');if(th)T('thirst',LL('Jaa vettä janoisille 💧 (0/'+p.nThirst+')','Hand out water to the thirsty 💧 (0/'+p.nThirst+')'),th,{opt:1});
 // reitti lähimmän mukaan, koppi viimeiseksi; aikaraja reitin pituudesta
 const rest=p.tasks.splice(0),ord=[];let c=M.start,len=0;
 while(rest.length){let bi=0,bd=1e9;rest.forEach((k,i)=>{const d=Math.hypot(k.tg.x-c.x,k.tg.y-c.y);if(d<bd){bd=d;bi=i}});const k=rest.splice(bi,1)[0];len+=bd;c=k.tg;if(k.alt){len+=Math.hypot(k.alt.x-c.x,k.alt.y-c.y);c=k.alt}ord.push(k)}
 len+=Math.hypot(BOOTH.x-c.x,BOOTH.y-c.y);p.tasks=ord;T('booth',LL('Mene DJ-koppiin 🎧 ja aloita setti','Head to the DJ booth 🎧 and start your set'),()=>p.stageKnown?BOOTH:null);
 p.t=Math.round(Math.max(30,len/130*1.45+5*ord.length+18-lvl*2+(m==='own'?10:0)));paLan(p)}
// Minitehtävä: sytytä bilealueen lyhdyt (ulkokentät; ei vaikuta aikarajaan). Sytytetyt lyhdyt jäävät hehkumaan (p.lit).
function paLan(p,force){const M=p.M;if(M.indoor||(!force&&Math.random()<.2)||!M.free)return;p.nLan=3;p.lit=p.lit||[];
 for(let i=0;i<p.nLan;i++){let f=M.free();for(let k=0;k<30&&(Math.hypot(f.x-M.start.x,f.y-M.start.y)<160||p.picks.some(q=>q.lan&&Math.hypot(q.x-f.x,q.y-f.y)<160));k++)f=M.free();
  const sp={x:f.x,y:f.y};p.picks.push({x:sp.x,y:sp.y,e:'🏮',lan:1,fn(){p.lit.push({x:sp.x,y:sp.y,t:p.time,c:p.lit.length%4});const left=p.picks.filter(q=>q.lan).length,k=p.tasks.find(k=>k.id==='lan'&&!k.done);
   if(left>0){if(k)k.t=LL('Sytytä lyhdyt 🏮 ('+(p.nLan-left)+'/'+p.nLan+')','Light the lanterns 🏮 ('+(p.nLan-left)+'/'+p.nLan+')');toast(LL('🏮 Lyhty syttyi! Vielä '+left+'.','🏮 Lantern lit! '+left+' to go.'))}
   else{p.crowd=cl((+p.crowd||0)+5);p.fiilis=cl(p.fiilis+5);paS().lanterns++;paHl(LL('lyhdyt sytytetty','lanterns lit'));paDone('lan',LL('🏮 Kaikki lyhdyt palavat – bilealue hohtaa! Fiilis +5, yleisö +5','🏮 All the lanterns are burning – the grounds glow! Vibe +5, crowd +5'))}}})}
 p.tasks.push({id:'lan',t:LL('Sytytä lyhdyt 🏮 (0/'+p.nLan+')','Light the lanterns 🏮 (0/'+p.nLan+')'),tg:()=>p.picks.find(q=>q.lan)||null,done:false,opt:1})}
function paEvents(p){const M=p.M,l=p.lvl,m=p.mode,E=(at,k)=>p.evs.push({at,k}),T=m==='guest'?120:Math.max(20,p.t); // vierailla yö kestää ~170 s: tapahtumat levitetään koko illalle
 if(!M.indoor&&(m==='guest'?Math.random()<.6:l>=1&&Math.random()<.3+l*.12))E(R(.15,.5)*T,'rain');
 if(m==='gig'&&l>=2&&Math.random()<.25+l*.15)E(R(.3,.6)*T,'gen');
 if(m==='guest'&&Math.random()<.4)E(R(35,90),'gen');
 if(m==='own'||(M.v==='livingroom'&&m==='gig'&&l>=1))E(R(.25,.5)*T,'nb');
 if(m==='own')E(R(.45,.7)*T,'drinks');
 if(M.v==='club'&&Math.random()<.7)E(R(.2,.7)*T,'smoke');
 if(m==='gig'&&l>=3&&Math.random()<.6)E(R(.3,.6)*T,'sched');
 // poliisin meluntarkastus (ei kämpillä: siellä on naapuri), legendan vierailu ja yleisön toiveet
 if(m!=='guest'&&M.v!=='livingroom'&&(m==='own'?Math.random()<.45:l>=3&&Math.random()<.18+l*.04))E(R(.35,.65)*T,'police');
 if(Math.random()<(m==='guest'?.2:.12+l*.03))E(R(.15,.6)*T,'legend');
 if(m!=='guest')for(let i=0,n=Math.random()<.5?1:2;i<n;i++)E((.2+i*.35+R(0,.12))*T,'wish');
 // satunnaiset kohtaamiset: hehkutikku, koira, sienihattu, putkiteltta-filosofi, sammakkokuoro
 if(!M.indoor&&Math.random()<.22)E(R(.2,.5)*T,'storm');if(m==='guest')E(R(105,140),'porridge');
 const pool=['glow','dog','hat','philo','frog','tale','shoe','pup'].sort(()=>Math.random()-.5);for(let i=0,n=m==='guest'?2:Math.random()<.65?1:2;i<n;i++)E(R(.12,.7)*T,pool[i]);
 p.evs.sort((a,b)=>a.at-b.at)}
// Tapahtumahahmo: paikallaan oleva juttelija vapaassa kohdassa
function paSpawn(type,name,o){const p=P,M=p.M;let f=M.free();for(let i=0;i<40&&(Math.hypot(f.x-p.x,f.y-p.y)<220||p.npcs.some(q=>q.stay&&Math.hypot(q.x-f.x,q.y-f.y)<90)||Math.hypot(f.x-BOOTH.x,f.y-BOOTH.y)<90||[M.poi.gen,M.poi.mix].some(o=>o&&Math.hypot(o.x-f.x,o.y-f.y)<(o.r||55)+25));i++)f=M.free();
 const n={type,name,stay:true,talk:true,x:f.x,y:f.y,cd:0,ph:R(0,7),...o};paSolve(n,9,M,2);p.npcs.push(n);return n}
// Illan ajastetut tapahtumat
function paEvent(k){const p=P,M=p.M,m=p.mode,po=M.poi;
 if(k==='rain'){p.rain=R(22,36);toast(LL('🌧️ Sadekuuro! Muta leviää ja muuttuu liukkaaksi.','🌧️ Rain shower! The mud spreads and turns slippery.'))}
 if(k==='smoke'){p.smoke=14;toast(LL('💨 Savukone sekosi – ei näe eteensä mitään!','💨 The smoke machine went haywire – you can\'t see a thing!'))}
 if(k==='sched'){if(Math.random()<.5){p.t-=6;toast(LL('📢 Aikataulu aikaistui: setti alkaa 6 s aiemmin!','📢 The schedule moved up: your set starts 6 s earlier!'))}else{p.t+=8;toast(LL('📢 Edellinen artisti venyttää: +8 s lisäaikaa.','📢 The previous artist is overrunning: +8 s extra time.'))}}
 if(k==='gen'&&!p.genOff){p.genOff=true;p.genP=0;p.fiilis=cl(p.fiilis-6);if(m==='gig')p.t+=6;
  p.tasks.unshift({id:'gen',t:(m==='guest'?LL('Auta järkkäreitä – käynnistä: ','Help the stewards – start: '):LL('Sähköt poikki! Käynnistä: ','Power\'s out! Start: '))+po.gen.n,tg:po.gen,done:false,opt:m==='guest'?1:0});toast(LL('🔌 '+po.gen.n+' sammui! Musiikki hiljeni.','🔌 '+po.gen.n+' went out! The music died.'))}
 if(k==='nb'){const nm=M.v==='livingroom'?LL('Alakerran Raili','Raili from downstairs'):M.v==='club'?LL('Yläkerran asukas','Upstairs resident'):PA_TH[M.v]?PA_TH[M.v].nb:LL('Mökkinaapuri Eino','Cabin Neighbor Eino'),n={type:'nb',name:nm,stay:true,talk:true,x:po.gate.x+(M.flip?-34:34),y:po.gate.y-30,cd:0,ph:0};
  paSolve(n,9,M,2);p.npcs.push(n);p.nbT=38;p.nbN=n;p.tasks.unshift({id:'nb',t:LL('Rauhoittele: '+nm+' (ovella, kiire!)','Calm down '+nm+' (at the door, hurry!)'),tg:n,done:false,opt:1});toast(LL('🚪 '+nm+' koputtaa: "Tää jytke kuuluu saunaan asti!"','🚪 '+nm+' knocks: "That thumping carries all the way to the sauna!"'))}
 if(k==='glow'){const f=M.free(),pk={x:f.x,y:f.y,e:'🟢',fn(){p.fiilis=cl(p.fiilis+7);p.xfans+=1;paDone('glow',LL('🟢 Löysit kadonneen hehkutikun! Heilutit sitä – kaikki hurrasivat. Fiilis +7','🟢 You found the lost glow stick! You waved it around and everybody cheered. Vibe +7'));}};
  p.picks.push(pk);p.tasks.push({id:'glow',t:LL('Joku huutaa: "Kadotin hehkutikun!" Löydä se 🟢','Someone shouts: "I lost my glow stick!" Find it 🟢'),tg:()=>pk,done:false,opt:1});toast(LL('🟢 Kaukaa kuuluu: "Kuka näki mun hehkutikun?!"','🟢 From afar: "Who saw my glow stick?!"'))}
 if(k==='dog'){const had=paHas('evas'),n=paSpawn('dog',LL('Kulkukoira Rölli','Stray Dog Rölli'),{had});
  if(had){paDrop('evas');p.tasks.push({id:'dog',t:LL('Koira vei eväät! Jahtaa 🐕','The dog took your snacks! Chase it 🐕'),tg:n,done:false,opt:1});toast(LL('🐕 Koira nappasi eväät reppusi kyljestä ja pinkaisi karkuun!','🐕 A dog snatched the snacks from your backpack and bolted!'))}
  else toast(LL('🐕 Kulkukoira ilmestyi jostain ja tuijottaa sinua toiveikkaasti.','🐕 A stray dog appeared from nowhere and stares at you hopefully.'))}
 if(k==='hat')paSpawn('coll',LL('Sienihattu-Hannu','Mushroom-Hat Hannu'));
 if(k==='philo')paSpawn('philo',LL('Putkiteltta-Pekka','Tube-Tent Pekka'));
 if(k==='frog'){p.fiilis=cl(p.fiilis+5);if(!M.indoor)toast(LL('🐸 Lammesta nousi sammakkokuoro ja yhtyi bassoon! Fiilis +5','🐸 A frog chorus rose from the pond and joined in on the bass! Vibe +5'));else toast(LL('🐸 Joku toi terraarion ja sammakko kurnuttaa tahdissa. Fiilis +5','🐸 Someone brought a terrarium and the frog croaks in time. Vibe +5'))}
 if(k==='police'&&!p.copN){const nm=LL('Konstaapeli Karhunen','Constable Karhunen'),n={type:'cop',name:nm,stay:true,talk:true,x:po.gate.x+(M.flip?-40:40),y:po.gate.y-34,cd:0,ph:0,L:{skin:rnd(SKIN),hair:'#2b1d0e',shirt:'#2a4a8a',pants:'#1c2236',hat:'cap',hc:'#1c2236'}};
  paSolve(n,9,M,2);p.npcs.push(n);p.copT=40;p.copN=n;p.tasks.unshift({id:'cop',t:LL('Selvitä asia: '+nm+' (ovella, kiire!)','Sort it out with '+nm+' (at the door, hurry!)'),tg:n,done:false,opt:1});toast(LL('🚓 Poliisiauto kaartaa portille: "Meluilmoitus. Jutellaanpa."','🚓 A police car swings up to the gate: "Noise complaint. Let\'s have a chat."'))}
 if(k==='legend'&&!p.legendN){const nm=rnd(['Dimmu Porokiri','Pahlav Fart']),n=paSpawn('legend',nm,typeof SP_ART==='object'&&SP_ART[nm==='Pahlav Fart'?'pahlav':'dimmu']?{L:Object.assign({},SP_ART[nm==='Pahlav Fart'?'pahlav':'dimmu'].L)}:undefined);p.legendN=n;p.tasks.push({id:'legend',t:LL('Legenda '+nm+' on paikalla 🌟 – mene tervehtimään','Legend '+nm+' is here 🌟 – go say hello'),tg:n,done:false,opt:1});toast(LL('🌟 Väkijoukossa kuiskitaan: "'+nm+' on täällä!"','🌟 Whispers in the crowd: "'+nm+' is here!"'))}
 if(k==='wish'&&!p.wish&&m!=='guest'){const w=rnd(PA_WISH.filter(x=>x.k!=='eat'||po.food));p.wish={...w,t:26,T:26,b:paWishB(p,w.k)};
  p.tasks.push({id:'wish',t:LL('Yleisö huutaa '+w.txt,'The crowd shouts '+w.txt),tg:null,done:false,opt:1});toast(LL('📣 Yleisö huutaa: '+w.txt+' – '+w.need+'!','📣 The crowd shouts: '+w.txt+' – '+w.need+'!'))}
 if(k==='drinks'){p.crate=0;p.crSrc=po.van||po.gate;p.crDst=po.food||po.water;p.t+=8;
  p.tasks.unshift({id:'drinks',t:LL('Juomat loppu! Hae laatikko ('+p.crSrc.n+') → '+p.crDst.n,'Out of drinks! Fetch a crate ('+p.crSrc.n+') → '+p.crDst.n),tg:()=>p.crate===1?p.crDst:p.crSrc,done:false});toast(LL('🥤 Juomat loppuivat kesken! Isäntä hoitaa.','🥤 The drinks ran out! The host is on it.'))}
 paEvent2(k)}
// K11: uudet iltatapahtumat – chill-teltan tarinat, kadonnut kenkä, eksynyt koira, sadekuuro teltan alle, aamupuuro
const PA_QX={shoe:{...PA_Q[0],id:'kenka',ask:()=>LL('"Toinen kenkä lähti omille teilleen. Se on vasen. Tai oikea. Autatko ettimään?"','"One of my shoes went off on its own. It\'s the left one. Or the right. Can you help me look?"'),tt:n=>LL('Etsi Kallen kenkä 👟 → ','Find Kalle\'s shoe 👟 → ')+n.name},
 pup:{id:'pentu',need:'pentu',spawn:'🐕',sub:LL('etsi eksynyt koira','find the lost dog'),ask:()=>LL('"Mun koira Pupu karkasi! Se on ruskea, vähän pörröinen ja vastaa nimeen, jos on ruokaa. Näitkö?"','"My dog Pupu ran off! It\'s brown, a bit fluffy and answers to its name if there\'s food. Seen it?"'),tt:n=>LL('Etsi Pupu-koira 🐕 → ','Find Pupu the dog 🐕 → ')+n.name}};
const PA_TALES=[LL('"…ja sitten karhu sanoi: ’Mä en oo karhu, mä oon kaiutin.’ Ja se oli ensimmäinen kerta, kun metsä kuuli bassoa."','"…and then the bear said: ’I\'m not a bear, I\'m a speaker.’ And that was the first time the forest heard bass."'),
 LL('"Oli kerran sauna, joka oli niin kuuma, että kiuas pyysi päästä ulos. Se istui pihalla ja kuunteli kuun rytmiä."','"Once there was a sauna so hot the stove asked to be let outside. It sat in the yard and listened to the rhythm of the moon."'),
 LL('"Mun isoisä kuuli kerran mustikkametsässä äänen. Se oli kuulemma ensimmäinen trance-biisi: 138 BPM ja yksi hyttynen."','"My grandfather once heard a sound in the blueberry woods. Supposedly the first trance track: 138 BPM and one mosquito."'),
 LL('"Muista tämä: jokainen hyvä setti alkaa hiljaa, kuin sieni, joka ei vielä tiedä olevansa sieni."','"Remember this: every good set starts quietly, like a mushroom that doesn\'t yet know it\'s a mushroom."')];
function paSpawnNear(type,name,o,near){const p=P,M=p.M;if(near){for(let i=0;i<40;i++){const x=near.x+R(-110,110),y=near.y+R(35,120);if(x<50||y<70||x>M.w-50||y>M.h-50||!M.reach(x,y,50)||Math.hypot(x-p.x,y-p.y)<70||Math.hypot(x-BOOTH.x,y-BOOTH.y)<90||p.npcs.some(q=>q.stay&&Math.hypot(q.x-x,q.y-y)<80))continue;
  const n={type,name,stay:true,talk:true,x,y,cd:0,ph:R(0,7),...o};paSolve(n,9,M,2);if(!M.reach(n.x,n.y,50))continue;p.npcs.push(n);return n}}
 return paSpawn(type,name,o)}
function paEvent2(k){const p=P,M=p.M,po=M.poi;
 if(k==='tale'&&!p.taleN){const n=p.taleN=paSpawnNear('tale',LL('Tarinankertoja-Taina','Storyteller Taina'),{},po.chill);p.tasks.push({id:'tale',t:LL('Chill-teltalla kerrotaan iltasatuja 📖 – mene kuuntelemaan','Bedtime stories are being told by the chill tent 📖 – go listen'),tg:n,done:false,opt:1});toast(LL('📖 Chill-teltalta kuuluu hiljaista tarinointia ja naurua.','📖 Quiet storytelling and laughter drift over from the chill tent.'))}
 if((k==='shoe'||k==='pup')&&!p.clientN){const nm=k==='shoe'?LL('Yksikenkä-Kalle','One-Shoe Kalle'):LL('Koiraa etsivä Sari','Dog-Hunting Sari'),n=p.clientN=paSpawn('client',nm,{qd:PA_QX[k],L:mkLook()});
  toast(k==='shoe'?LL('🥾 Kaukaa kuuluu: "Kuka näki mun kengän?!" – joku hyppii yhdellä jalalla.','🥾 From afar: "Who saw my shoe?!" – someone is hopping on one foot.'):LL('🐕 Joku huutelee metsässä: "Pupuuu! Pupu-pupu!"','🐕 Someone is calling through the woods: "Pupuuu! Pupu-pupu!"'))}
 if(k==='storm'&&!M.indoor&&!(p.rain>0)&&!p.shel&&po.chill){p.rain=R(26,34);p.shel={left:p.rain,t:0};p.tasks.push({id:'shelter',t:LL('Kaatosade! Juokse chill-teltan suojaan ⛺','Downpour! Run for cover to the chill tent ⛺'),tg:po.chill,done:false,opt:1});toast(LL('⛈️ Taivas aukeaa! Kaikki juoksevat telttojen alle.','⛈️ The sky opens! Everyone runs for the tents.'))}
 if(k==='porridge'&&p.mode==='guest'&&!p.cookN){const n=p.cookN=paSpawnNear('cook',LL('Puuro-Pirkko','Porridge Pirkko'),{},po.food||po.chill);p.tasks.push({id:'porridge',t:LL('Aamupuuroa tarjolla! 🥣','Morning porridge is being served! 🥣'),tg:n,done:false,opt:1});toast(LL('🥣 Kattilasta nousee höyryä – joku keittää aamupuuroa.','🥣 Steam rises from a pot – someone is cooking morning porridge.'))}}
function cam(){return{x:Math.max(0,Math.min(PW-W,P.x-W/2)),y:Math.max(0,Math.min(PH-H,P.y-H/2))}}
function toast(t){if(!P)return;P.toast=t;P.toastT=3.5}
function onFloor(){return!!P&&P.M.floors.some(z=>paIn(z,P.x,P.y))}
// ---------- Tehtävät, reppu ja tekstien sekoitus ----------
function paDone(id,msg){const p=P,k=p.tasks.find(k=>k.id===id&&!k.done);if(msg)toast(msg);if(!k)return false;k.done=true;if(id!=='booth')paConf(p.x,p.y-20,10);feSfx(id==='booth'?'whoosh':'ok',.7);return true}
function paTg(k){if(!k)return null;const t=typeof k.tg==='function'?k.tg():k.tg;return t&&t.x!=null?t:null}
function paNext(){const p=P;return p.tasks.find(k=>!k.done&&!k.opt&&k.id!=='booth')||p.tasks.find(k=>!k.done&&k.id==='booth')||null}
function paHas(id){const i=P.inv.find(i=>i.id===id);return!!i&&(id!=='vesi'||i.q>0)}
function paGive(id,q,quiet){const p=P,d=PA_INV[id];if(!d)return false;let i=p.inv.find(i=>i.id===id);
 if(i)i.q=Math.min(3,i.q+(q||1));else{if(p.inv.length>=6){if(!quiet)toast(LL('Reppu on täynnä!','Backpack is full!'));return false}p.inv.push(i={id,e:d.e,n:d.n,q:q||1})}
 if(id==='lamppu')p.lamp=true;if(!quiet)toast(d.e+LL(' Reppuun: ',' Into the backpack: ')+d.n);return true}
function paDrop(id){const p=P,i=p.inv.findIndex(i=>i.id===id);if(i<0)return;if(id==='vesi'){p.inv[i].q=Math.max(0,p.inv[i].q-1);p.drinks=(p.drinks||0)+1}else{if(id==='tulpat')p.plugs=false;if(id==='lamppu')p.lamp=false;p.inv.splice(i,1)}}
// Kari Pihvi -kahvi: reppuesine (jos S.siwa.kp>0), eilisen krapula bileiden alussa
function paKpN(){return S.siwa&&S.siwa.kp>0?Math.floor(S.siwa.kp):0}
function paKpInit(p){p.kpT=0;p.kpUsed=0;p.kpRel=0;
 const n=paKpN();if(n>0&&p.inv.length<6){const d=PA_INV.kp;p.inv.push({id:'kp',e:d.e,n:d.n,q:n})}
 if(typeof siwaCrash==='function'){let c=null;try{c=siwaCrash()}catch(e){}const f=Math.max(0,+(c&&c.f)||0);
  if(f>0){p.fiilis=cl(p.fiilis-f);p.toast=LL('☕ Eilisen Kari Pihvin jäljiltä pää on raskas. Fiilis −'+Math.round(f),'☕ Yesterday\'s Kari Pihvi left your head heavy. Vibe −'+Math.round(f));p.toastT=6}}}
function paKpUse(i){const p=P,it=p.inv[i];if(!(paKpN()>0)){p.inv.splice(i,1);return toast(LL('☕ Kahvit loppuivat.','☕ Out of coffee.'))}
 let ok=true;if(typeof siwaUseKP==='function'){try{ok=siwaUseKP('party')!==false}catch(e){ok=false}}else S.siwa.kp=Math.max(0,S.siwa.kp-1);
 if(!ok)return toast(LL('☕ Kahvi ei maistu nyt.','☕ The coffee doesn\'t taste good right now.'));
 p.kpF=p.kpUsed===0?1:.5;p.kpUsed++;p.kpT=40;
 const n=paKpN();if(n>0)it.q=n;else{const j=p.inv.indexOf(it);if(j>=0)p.inv.splice(j,1)}
 toast(LL('☕ Kari Pihvi! Pää kirkastuu, mutta aika kiitää.','☕ Kari Pihvi! Your head clears, but time flies.')+(p.kpF<1?LL(' (toinen kahvi tehoaa vain puolella)',' (the second coffee works at half strength)'):''))}
function paKpTick(p,dt){if(!(p.kpT>0)){p.kpT=0;return 1}
 p.kpT=Math.max(0,p.kpT-dt);const F=p.kpF||1;
 const room=Math.max(0,60-(p.kpRel||0)),d=Math.min(p.sek,1.5*F*dt,room);p.sek-=d;p.kpRel=(p.kpRel||0)+d; // yläraja: ~60 sekavuutta/bileet
 return 1+.5*F}
function paUse(i){const p=P,it=p&&p.inv[i];if(!it)return;feSfx('pop',.6);
 if(it.id==='kp')paKpUse(i);
 else if(it.id==='vesi'){if(it.q<=0)return toast(LL('Pullo on tyhjä – täytä vesipisteellä.','The bottle is empty – refill at the water point.'));it.q--;p.drinks=(p.drinks||0)+1;p.sek=Math.max(0,p.sek-15);toast(LL('💧 Kulaus vettä. Sekavuus −15','💧 A gulp of water. Confusion −15'))}
 else if(it.id==='tulpat'){p.plugs=!p.plugs;toast(p.plugs?LL('🔇 Tulpat korviin: juttukaverit eivät huomaa sinua yhtä kaukaa.','🔇 Earplugs in: chatty folks won\'t notice you from as far away.'):LL('🔊 Tulpat pois.','🔊 Earplugs out.'))}
 else if(it.id==='lamppu'){p.lamp=!p.lamp;toast(p.lamp?LL('🔦 Otsalamppu päällä.','🔦 Headlamp on.'):LL('🔦 Otsalamppu pois.','🔦 Headlamp off.'))}
 else if(it.id==='evas'){p.inv.splice(i,1);p.sek=Math.max(0,p.sek-8);p.sta=100;p.fx.full=40;p.fx.hvy=0;toast(LL('🥪 Eväät! Kunto täynnä, sekavuus nousee hetken hitaammin.','🥪 Snacks! Stamina full, confusion rises more slowly for a while.'))}
 else toast(it.e+LL(' Tätä joku taitaa kaivata.',' Someone probably misses this.'))}
function paNo(){const p=P;if(!p||p.nocd>0)return;p.nocd=5;let k=0;
 for(const n of p.npcs)if(!n.stay&&(n.type==='f'||n.type==='o'||n.type==='fan')&&n.cd<=0&&Math.hypot(n.x-p.x,n.y-p.y)<200){n.cd=14;k++}
 if(k){p.fiilis=cl(p.fiilis-2-2*k);toast(LL('✋ "Ei nyt!" – '+k+' tyyppiä jäi mutristelemaan. Fiilis −'+(2+2*k),'✋ "Not now!" – '+k+' folks were left pouting. Vibe −'+(2+2*k)))}else toast(LL('✋ Viittoilet tyhjälle.','✋ You gesture at thin air.'))}
function paScr(s){return String(s).split(/(<[^>]+>|&\w+;)/).map(q=>q[0]==='<'||q[0]==='&'?q:q.replace(/[A-Za-zÅÄÖåäö]{4,}/g,w=>{const a=w.slice(1,-1).split('');
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return w[0]+a.join('')+w.slice(-1)})).join('')}
function paTx(t){const p=P;if(!p||!(p.fx.scr>0))return t;const k=Math.floor(p.time/.8);if(k!==p.scrK){p.scrK=k;p.scrC={}}return p.scrC[t]||(p.scrC[t]=paScr(t))}
function paDlg(d){if(P&&P.fx.scr>0){d.title=paScr(d.title);if(d.text)d.text=paScr(d.text);d.opts.forEach(o=>{o.t=paScr(o.t);if(o.sub)o.sub=paScr(o.sub)})}openDlg(d)}
function paConf(x,y,n){const p=P;for(let i=0;i<n&&p.conf.length<90;i++)p.conf.push({x,y,vx:R(-90,90),vy:R(-170,-40),l:R(.8,1.6),c:rnd(LCOL)})}
function paTreasure(){const p=P,r=Math.random();p.treasures++;feSfx('coin',.7);
 if(r<.4){const m=Math.round(R(5,25));p.loot+=m;toast(LL('✨ Sammalen alta löytyi '+m+' €!','✨ Found '+m+' € under the moss!'))}
 else if(r<.7){const id=rnd(['lamppu','tulpat','evas','vesi']);if(!paGive(id,1,1)){p.loot+=5}toast(LL('✨ Löytö: ','✨ Found: ')+PA_INV[id].e+' '+PA_INV[id].n)}
 else{p.insp+=6;toast(LL('✨ Kuulit oudon äänen kannon sisältä – harvinainen sämple! (+inspiraatiota)','✨ You heard a strange sound from inside a stump – a rare sample! (+inspiration)'))}
 const k=p.tasks.find(k=>k.id==='loot');if(k){k.t=LL('Löydä aarteet ✨ ('+p.treasures+'/'+p.nTre+')','Find the treasures ✨ ('+p.treasures+'/'+p.nTre+')');if(p.treasures>=p.nTre)paDone('loot')}}
// Keksityn tuotteen nauttiminen: toleranssi, yhteisvaikutus, efektit
function paTake(it){const p=P,a=paS();if(it.rand)it=rnd(PA_PROD.filter(x=>!x.rand));
 const tol=p.tol[it.id]||0,act=PA_TRIP.filter(k=>p.fx[k]>0).length,f=Math.round(it.f*Math.pow(.65,tol)*(1-Math.min(.4,(+a.tol||0)*.04))),s=Math.round(it.s*(1+.35*act)*(p.fx.full>0?.7:1));
 p.fiilis=cl(p.fiilis+f);p.sek+=s;p.sekLast=p.sek;p.took++;p.tol[it.id]=tol+1;if(it.insp)p.insp+=it.insp;
 for(const k in it.fx||{})p.fx[k]=Math.max(p.fx[k]||0,it.fx[k]);if(it.fx&&it.fx.spd){p.sta=100;p.boost=it.fx.spd}
 toast(it.e+LL(' Fiilis +'+f+', sekavuus +'+s+(act?' · yhteisvaikutus!':tol?' · tottumus latistaa':''),' Vibe +'+f+', confusion +'+s+(act?' · combo effect!':tol?' · tolerance dulls it':'')));return it}
function paReveal(msg){const p=P;if(p.stageKnown)return;p.stageKnown=true;paDone('info',(msg||'📋 ')+LL('Soitat lavalla: ','You\'re playing on: ')+p.M.booth.n+'!')}

// ================= Toiminnot ja kohtaamiset =================
function partyPrompt(){const p=P,M=p.M,po=M.poi,g=p.mode!=='guest',near=(o,r)=>!!o&&Math.hypot(o.x-p.x,o.y-p.y)<(r||o.r||55);
 if(g&&near(BOOTH,60))return p.stick?{t:LL('Aloita setti!','Start the set!'),k:'set'}:{t:LL('Muistitikku puuttuu!','Memory stick missing!'),k:''};
 if(p.genOff&&near(po.gen))return{t:LL('Vedä käyntiin! ('+Math.round(p.genP)+' %)','Pull-start it! ('+Math.round(p.genP)+' %)'),k:'gen'}; const n=p.npcs.find(n=>n.stay&&n.talk&&near(n,50));if(n)return{t:LL('Juttele: ','Talk to: ')+n.name,k:'talk',n};
 if(g&&po.mix&&(!p.sc||p.sc.st!==2)&&near(po.mix))return{t:LL('Tee äänitesti','Do the soundcheck'),k:'sc'};
 if(p.crate===0&&near(p.crSrc,60))return{t:LL('Nosta juomalaatikko','Lift the drinks crate'),k:'crate'};
 if(p.crate===1&&near(p.crDst,60))return{t:LL('Laske juomat tiskille','Put the drinks on the counter'),k:'crate2'};
 if(!p.pass&&near(po.ticket))return{t:LL('Hae artistiranneke','Get the artist wristband'),k:'pass'};
 if(p.mode==='own'&&!p.tix&&near(po.ticket||po.gate))return{t:po.ticket?LL('Avaa lipunmyynti','Open ticket sales'):LL('Kerää pääsymaksut','Collect entry fees'),k:'tix'};
 if(!p.stageKnown&&near(po.info))return{t:LL('Lue ohjelmataulu','Read the program board'),k:'info'};
 if(near(po.water))return{t:LL('Juo vettä','Drink water'),k:'water'};
 if(near(po.chill))return{t:LL('Lepää hetki','Rest a moment'),k:'chill'};
 if(near(po.food))return{t:LL('Syö jotain (5 €)','Eat something (5 €)'),k:'food'};
 if(!g&&near(po.gate,60))return{t:LL('Lähde kotiin','Head home'),k:'leave'};
 if(onFloor())return{t:LL('Tanssi tahdissa','Dance on the beat'),k:'dance'};
 return null}
function partyInteract(){const p=P;if(!p||dlg||p.over)return;const pr=partyPrompt();if(!pr||!pr.k||p.cool>0)return;p.cool=.6;
 const M=p.M,g=p.mode!=='guest',cost=s=>{if(g)p.t-=s};
 if(pr.k==='water'){if(p.wcd>0)return toast(LL('Vatsa hölskyy jo. Hetki taukoa.','Your belly is already sloshing. Take a short break.'));p.wcd=6;p.drinks=(p.drinks||0)+1;p.sek=Math.max(0,p.sek-20);cost(3);feSfx('glass',.55);const b=p.inv.find(i=>i.id==='vesi');if(b)b.q=2;toast(LL('💧 Vesi kirkastaa. Sekavuus −20','💧 Water clears the head. Confusion −20')+(b?LL(' · pullo täynnä',' · bottle full'):''))}
 if(pr.k==='chill'){p.rests=(p.rests||0)+1;p.sek=Math.max(0,p.sek-10);p.fiilis=cl(p.fiilis+5+(+p.chillB||0));p.fx.hvy=0;p.sta=100;cost(6);if(!g)p.night+=.03;toast(LL('😌 Hetken hengähdys. Sekavuus −10, kunto täynnä.','😌 A moment to breathe. Confusion −10, stamina full.'))}
 if(pr.k==='food'){p.eats=(p.eats||0)+1;const pay=S.money>=5;if(pay)S.money-=5;p.fx.full=45;p.sek=Math.max(0,p.sek-6-(p.host&&p.host.food==='soup'?8:0));p.sta=100;p.fiilis=cl(p.fiilis+4);cost(4);toast(pay?LL('🥞 Lämmintä ruokaa! Sekavuus nousee hetken hitaammin.','🥞 Warm food! Confusion rises more slowly for a while.'):LL('🥞 Rahat loppuivat – kokki tarjosi ruoan säälistä.','🥞 Out of cash – the cook gave you the food out of pity.'))}
 if(pr.k==='dance')paDance();
 if(pr.k==='leave')return endParty('leave');
 if(pr.k==='gen'){p.cool=.22;p.genP+=R(26,36);if(p.genP>=100){p.genOff=false;p.genP=0;p.fiilis=cl(p.fiilis+6);if(!g)p.xfans+=3;paDone('gen',LL('⚙️ '+M.poi.gen.n+' hyrähti käyntiin! Musiikki palasi.','⚙️ '+M.poi.gen.n+' roared back to life! The music is back.'))}}
 if(pr.k==='info')paReveal();
 if(pr.k==='sc')paSoundcheck();
 if(pr.k==='tix')paTixDlg();
 if(pr.k==='crate'){p.crate=1;toast(LL('📦 Laatikko sylissä – painaa!','📦 Crate in your arms – it\'s heavy!'))}
 if(pr.k==='crate2'){p.crate=2;p.fiilis=cl(p.fiilis+6);paDone('drinks',LL('🥤 Juomat tiskissä. Kansa kiittää!','🥤 Drinks on the counter. The people thank you!'))}
 if(pr.k==='pass')paPassDlg();
 if(pr.k==='talk')paTalk(pr.n);
 if(pr.k==='set')paStartSet()}
function paDance(){const p=P,ph=(p.time*2.45)%1,off=Math.min(ph,1-ph);p.cool=.12;
 if(off<.22&&!p.genOff){p.combo++;p.maxCombo=Math.max(p.maxCombo,p.combo);
  if(!paCalm()){(p.rings||(p.rings=[])).push({x:p.x,y:p.y,t:0,g:off<.08});if(p.rings.length>5)p.rings.shift();paConf(p.x,p.y-18,off<.08?5:2)} // osumarengas ja kipinät (reduceFx: pois)
  if(p.mode!=='guest')p.crowd=Math.min(100,p.crowd+.4);const f=(2+Math.min(4,p.combo/3))*(p.plugs?.5:1)*(p.peak?1.2:1);p.fiilis=cl(p.fiilis+f);
  if(p.combo%4===0){p.danced++;paConf(p.x,p.y-24,6);toast(LL('💃 Putki '+p.combo+'! Lattia vie.','💃 Streak '+p.combo+'! The floor carries you.'))}if(p.combo===8)paDone('dance',LL('🪩 8 osuman putki – koko lattia hurraa!','🪩 8-hit streak – the whole floor cheers!'))}
 else{if(p.combo>2)toast(p.genOff?LL('Ei musiikkia, ei tahtia.','No music, no beat.'):LL('Ohi tahdista – putki katkesi.','Off the beat – streak broken.'));p.combo=0}}
function paStartSet(){const p=P,miss=[];if(p.phones===false)miss.push(LL('kuulokkeet','headphones'));if(p.cable===false)miss.push(LL('kaapeli','cable'));if(p.genOff)miss.push(LL('sähköt (soitat varavirralla)','power (you play on backup)'));
 const go=()=>{paReveal('');paDone('booth');paK12Go();if(p.copT>0)paCopFail(); // poliisi jäi odottamaan ovelle: setti alkaa sakon varjossa
if(p.mode!=='guest'){const f=Math.round((p.crowd-35)/12);if(f)p.fiilis=cl(p.fiilis+f)}startSet()};
 if(!miss.length)return go();
 openDlg({title:LL('Kamoja puuttuu','Gear missing'),text:LL('Puuttuu: <b>'+miss.join(', ')+'</b>. Setin voi aloittaa silti, mutta palkkio ja suosio kärsivät.','Missing: <b>'+miss.join(', ')+'</b>. You can still start the set, but pay and popularity will suffer.'),opts:[{t:LL('Aloita silti','Start anyway'),sub:LL('soitto takkuaa','playing will be rough'),fn:go},{t:LL('Haen ne ensin','I\'ll get them first')}]})}
function paPassDlg(){const p=P,l=p.lvl,ok=m=>{p.pass=true;paDone('pass',m)};for(const k in KEYS)KEYS[k]=0;p.tx=null;
 paDlg({title:'🎟️ '+p.M.poi.ticket.n,text:LL('Jono kiemurtelee. Tiskin takana haukotellaan: "Artistirannekkeet? Joo, jossain täällä…"','The line snakes along. Behind the counter someone yawns: "Artist wristbands? Yeah, somewhere around here…"'),opts:[
  {t:LL('Jonota kiltisti','Wait in line politely'),sub:'−'+(4+l)+' s',fn:()=>{p.t-=4+l;ok(LL('🎟️ Ranneke ranteessa!','🎟️ Wristband on!'))}},
  {t:LL('Etuile','Cut the line'),sub:LL('−1 s · fiilis −8, jono mulkoilee','−1 s · vibe −8, the line glares'),fn:()=>{p.t-=1;p.fiilis=cl(p.fiilis-8);ok(LL('🎟️ Ranneke saatu. Joku buuasi.','🎟️ Got the wristband. Someone booed.'))}},
  {t:LL('Vilauta keikkajulistetta','Flash the gig poster'),sub:LL('−2 s · vaatii 300 fania','−2 s · needs 300 fans'),dis:!(S.fans>=300),fn:()=>{p.t-=2;p.fiilis=cl(p.fiilis+3);ok(LL('🎟️ "Ai sä oot SE!" Ranneke ja yläfemma.','🎟️ "Oh, you\'re THE one!" Wristband and a high five.'))}}]})}
function paTalk(n){const p=P,M=p.M,g=p.mode!=='guest',cost=s=>{if(g)p.t-=s},sub=(s,t)=>(g?'−'+s+' s · ':'')+t,ttl=PA_HEAD[n.type]+' '+esc(n.name);
 for(const k in KEYS)KEYS[k]=0;p.tx=null;if(!p.met.includes(n.name))p.met.push(n.name);
 if(n.type==='promo'){const res=ok=>{n.talk=false;if(ok){p.promo=true;p.xfans+=5+Math.round(S.fans*.02);p.fiilis=cl(p.fiilis+8);paDone('promo',LL('🤝 Promoottori otti numerosi: "Soitellaan!"','🤝 The promoter took your number: "We\'ll call you!"'))}else{p.fiilis=cl(p.fiilis-3);toast(LL('Promoottori nyökkäili kohteliaasti ja katsoi kelloa.','The promoter nodded politely and checked their watch.'))}};
  paDlg({title:ttl,text:LL('"Mä järkkään bileitä ympäri maakuntaa. Vakuuta mut kymmenessä sekunnissa."','"I throw parties all over the region. Convince me in ten seconds."'),opts:[
   {t:LL('Soita demoa puhelimesta','Play a demo from your phone'),sub:sub(5,LL('onnistuu, jos biisisi ovat kovia','works if your tracks are strong')),dis:!S.tracks.length,fn:()=>{cost(5);res(topAvg()>35+p.lvl*6||Math.random()<.25)}},
   {t:LL('Kehu hänen bileitään','Praise their parties'),sub:sub(4,LL('onnistuu hyvällä fiiliksellä','works with a good vibe')),fn:()=>{cost(4);res(p.fiilis>55)}},
   {t:LL('Tarjoa lettu (5 €)','Offer a crepe (5 €)'),sub:sub(3,LL('melko varma','fairly safe')),dis:!(S.money>=5),fn:()=>{cost(3);S.money-=5;res(Math.random()<.85)}},
   {t:LL('Ehkä myöhemmin','Maybe later')}]})}
 else if(n.type==='mohi'&&typeof hmHeckTalk==='function')hmHeckTalk(n);
 else if(n.type==='artist'){paDlg({title:ttl,text:rnd([LL('"Moro kollega! Mulla on setti tän jälkeen. Tai ennen. Aikataulu on tulkintakysymys."','"Hey colleague! I\'ve got a set after this one. Or before. The schedule is a matter of interpretation."'),LL('"Mun reverbi on niin pitkä, että se loppuu vasta ensi kesänä."','"My reverb is so long it won\'t end until next summer."')]),opts:[
   g&&{t:LL('Pyydä vinkki settiin','Ask for a tip for your set'),sub:sub(4,LL('kerran · parempi, jos äänitesti on tehty','once · better if the soundcheck is done')),dis:!!p.tipB||!!n.tip2,fn:()=>{cost(4);paHeadTip(n)}},
   {t:LL('Vaihda tuotantovinkkejä','Swap production tips'),sub:sub(5,LL('inspiraatiota','inspiration')),dis:!!n.tip,fn:()=>{cost(5);n.tip=1;p.insp+=6;p.fiilis=cl(p.fiilis+4);toast(LL('🎛️ Opit tempun sivuketjusta. (+inspiraatiota)','🎛️ You learned a sidechain trick. (+inspiration)'))}},
   {t:LL('Lainaa kaapelia','Borrow a cable'),sub:sub(3,LL('ratkaisee kaapelipulman','solves the cable shortage')),dis:p.cable!==false,fn:()=>{cost(3);p.cable=true;p.picks=p.picks.filter(k=>k.id!=='cable');paDone('cable',LL('🔌 "Pidä hyvänäs, mulla on näitä solmussa repullinen."','🔌 "Keep it, I\'ve got a whole backpack of these, all tangled up."'))}},
   {t:LL('Kysy, millä lavalla soitat','Ask which stage you\'re playing'),sub:sub(2,''),dis:p.stageKnown,fn:()=>{cost(2);paReveal(LL('🎧 "Etkö tiedä?" ','🎧 "Don\'t you know?" '))}},
   {t:LL('Moikkaa vaan','Just say hi')}].filter(Boolean)})}
 else if(n.type==='bounce'){if(p.pass){toast(LL('🚧 "Ranneke kunnossa. Hyvää settiä!"','🚧 "Wristband checks out. Have a great set!"'));return}
  paDlg({title:ttl,text:LL('"Ranneke?" Hän ei räpäytä silmiään. Portti pysyy kiinni.','"Wristband?" They don\'t even blink. The gate stays shut.'),opts:[
   {t:LL('Haen rannekkeen','I\'ll get a wristband'),sub:p.M.poi.ticket?p.M.poi.ticket.n:''},
   {t:LL('Bluffaa: "Mä oon illan artisti!"','Bluff: "I\'m tonight\'s artist!"'),sub:sub(3,LL('onnistuu hyvällä fiiliksellä – kerran saa yrittää','works with a good vibe – you only get one try')),dis:!!n.bl,fn:()=>{cost(3);n.bl=1;if(Math.random()<.2+p.fiilis/220){p.pass=true;paDone('pass',LL('🚧 "…no mene sitten. Mutta mä katon sua."','🚧 "…fine, go on then. But I\'m watching you."'))}else{cost(3);p.fiilis=cl(p.fiilis-5);toast(LL('🚧 "Joo joo. Ja mä oon suon kuningas." −3 s lisää.','🚧 "Yeah right. And I\'m the king of the bog." −3 s more.'))}}}]})}
 else if(n.type==='dog'){const done=()=>{n.talk=false;n.stay=false;n.cd=1e9;paDone('dog')};
  paDlg({title:ttl,text:n.had?LL('Koira istuu eväitesi päällä ja näyttää syyttömältä. Leuassa on sinappia.','The dog is sitting on your snacks looking innocent. There is mustard on its chin.'):LL('Koira pyörittää häntäänsä. Jokin kertoo, että se kuuntelee suomisaundia mieluummin kuin ihmisiä.','The dog wags its tail. Something tells you it prefers suomisaundi to people.'),opts:[
   {t:LL('Rapsuta korvan takaa','Scratch behind the ear'),sub:sub(2,LL('fiilis +6','vibe +6')+(n.had?LL(', eväät jäävät koiralle',', the dog keeps your snacks'):'')),fn:()=>{cost(2);p.fiilis=cl(p.fiilis+6);done();toast(LL('🐕 Koira tanssi kanssasi ympyrää. Fiilis +6','🐕 The dog danced circles around you. Vibe +6'))}},
   n.had&&{t:LL('Tarjoa lettua (5 €) eväiden vaihdoksi','Offer a crepe (5 €) in exchange for the snacks'),sub:sub(3,LL('saat eväät takaisin','you get your snacks back')),dis:!(S.money>=5),fn:()=>{cost(3);S.money-=5;paGive('evas',1,1);p.fiilis=cl(p.fiilis+3);done();toast(LL('🥪 Kauppa syntyi: lettu koiralle, eväät sinulle.','🥪 Deal made: crepe for the dog, snacks for you.'))}},
   {t:LL('Jatka matkaa','Move along'),sub:sub(1,'')}].filter(Boolean)})}
 else if(n.type==='coll'){n.talk=false;
  paDlg({title:ttl,text:LL('"Tää on kantarellimalli. Tää on kärpässieni, ei saa syödä. Tää on vain hattu, jota en ole vielä nimennyt." Hänen päässään on kolme sientä.','"This is the chanterelle model. This is a fly agaric, not for eating. This is just a hat I haven\'t named yet." There are three mushrooms on their head.'),opts:[
   {t:LL('Kehu kokoelmaa','Praise the collection'),sub:sub(4,LL('fiilis +6','vibe +6')),fn:()=>{cost(4);p.fiilis=cl(p.fiilis+6);p.xfans+=1;toast(LL('🎩 Hannu liikuttui ja lupasi tulla keikalle. Fiilis +6, +1 fani','🎩 Hannu was moved and promised to come to your gig. Vibe +6, +1 fan'))}},
   {t:LL('Osta sienihattu (8 €)','Buy a mushroom hat (8 €)'),sub:sub(2,LL('fiilis +10, hattu päähän','vibe +10, hat on your head')),dis:!(S.money>=8),fn:()=>{cost(2);S.money-=8;p.fiilis=cl(p.fiilis+10);toast(LL('🍄 Sienihattu päässä olet itse metsä. Fiilis +10','🍄 With a mushroom hat on, you are the forest itself. Vibe +10'))}},
   {t:LL('Vaihda eväät rahaksi','Trade your snacks for cash'),sub:sub(3,'+15 €'),dis:!paHas('evas'),fn:()=>{cost(3);paDrop('evas');p.loot+=15;toast(LL('🥪 Hannu maksoi eväistä 15 € ja nyökkäsi syvästi.','🥪 Hannu paid 15 € for the snacks and nodded deeply.'))}},
   {t:LL('Moikkaa vaan','Just say hi')}]})}
 else if(n.type==='philo'){n.talk=false;
  paDlg({title:ttl,text:LL('Putkiteltan suulta kuuluu: "Jos kick on ympyrä, onko hi-hat vain ympyrän ajatus itsestään?" Hän katsoo sinua kuin vastausta odottaen.','From the mouth of the tube tent comes: "If the kick is a circle, is the hi-hat just the circle\'s thought of itself?" They look at you as if awaiting an answer.'),opts:[
   {t:LL('Pohdi yhdessä','Ponder together'),sub:sub(9,LL('fiilis +14, sekavuus +6','vibe +14, confusion +6')),fn:()=>{cost(9);p.fiilis=cl(p.fiilis+14);p.sek+=6;p.insp+=3;toast(LL('🧘 Kaikki on rytmiä, ja rytmi on kaikki. Fiilis +14, sekavuus +6','🧘 Everything is rhythm, and rhythm is everything. Vibe +14, confusion +6'))}},
   {t:LL('Vastaa: "Kyllä."','Answer: "Yes."'),sub:sub(2,LL('fiilis +5','vibe +5')),fn:()=>{cost(2);p.fiilis=cl(p.fiilis+5);toast(LL('🧘 "Ahaa. Niin minäkin ajattelin." Fiilis +5','🧘 "Aha. That\'s what I thought too." Vibe +5'))}},
   {t:LL('Pyydä korvatulpat lainaan','Ask to borrow earplugs'),sub:sub(2,LL('saat tulpat','you get earplugs')),dis:paHas('tulpat'),fn:()=>{cost(2);paGive('tulpat',1)}},
   {t:LL('Jatka matkaa','Move along')}]})}
 else if(n.type==='thirst')paThirstTalk(n);
 else if(n.type==='cop'){const ok=m=>{p.copT=0;n.talk=false;paS().cops++;paHl(LL('poliisi selvitetty','police matter settled'));paDone('cop',m)};
  paDlg({title:ttl,text:LL('"Iltaa. Naapurit ovat ilmoittaneet jytkeestä. Mitäs täällä oikein tapahtuu?" Hän vilkaisee valoja ja metsää. "Aika iso sammakkokuoro teillä."','"Evening. The neighbors have reported thumping. What exactly is going on here?" They glance at the lights and the forest. "Quite the frog chorus you\'ve got."'),opts:[
   {t:LL('Lupaa pienentää bassoa','Promise to turn the bass down'),sub:sub(3,LL('varma · yleisö −6, fiilis −4','safe · crowd −6, vibe −4')),fn:()=>{cost(3);p.crowd=cl(p.crowd-6);p.fiilis=cl(p.fiilis-4);ok(LL('🚓 "Kiitos yhteistyöstä. Hyvää yötä." Auto lähti.','🚓 "Thanks for your cooperation. Good night." The car drove off.'))}},
   {t:LL('Vetoa melulupaan','Cite your noise permit'),sub:sub(3,LL('toimii, jos fiilis on 50+ ja sekavuus alle 30','works if vibe is 50+ and confusion under 30')),fn:()=>{cost(3);if(p.fiilis>=50&&p.sek<30){p.fiilis=cl(p.fiilis+4);p.xfans+=2;ok(LL('🚓 "Lupa on kunnossa. Mun serkku tykkää muuten tästä musiikista." Fiilis +4','🚓 "Permit\'s in order. My cousin likes this music, by the way." Vibe +4'))}else{const f=Math.min(Math.max(0,+S.money||0),20);S.money-=f;p.crowd=cl(p.crowd-4);ok(LL('🚓 "Lupaa ei löydy." Huomautus','🚓 "No permit on file." A warning')+(f?LL(' ja '+f+' € sakkoa',' and a '+f+' € fine'):'')+LL('. Yleisö −4','. Crowd −4'))}}},
   {t:LL('Tarjoa vettä','Offer water'),sub:sub(2,LL('vie pullon · fiilis +3','takes your bottle · vibe +3')),dis:!paHas('vesi'),fn:()=>{cost(2);paDrop('vesi');p.fiilis=cl(p.fiilis+3);ok(LL('🚓 "Kiitos, tulipa tarpeeseen." Hän jätti sakkovihkon autoon.','🚓 "Thanks, that hit the spot." They left the ticket book in the car.'))}},
   {t:LL('Pyydä hetki miettimisaikaa','Ask for a moment to think')}]})}
 else if(n.type==='legend'){const pf=n.name==='Pahlav Fart',lw=pf?'pahlav':'dimmu',fam=!!((S.sisa&&S.sisa.sp&&S.sisa.sp.met&&S.sisa.sp.met[lw])||(paS().lgm[lw]|0)>0),done=m=>{n.talk=false;const a=paS();a.legends++;a.lgm[lw]=(a.lgm[lw]|0)+1;paHl(LL('tapasit legendan','met a legend'));paDone('legend',m)}; // lgm[lw] = bilekohtaamiset legendakohtaisesti (sisa.js voi lukea)
  paDlg({title:ttl,text:(fam?LL('<b>"Taas sinä!"</b> ','<b>"You again!"</b> '):'')+(pf?LL('"Mä olen soittanut New Yorkissa useammin kuin kerran, mutta tää metsä on silti paras klubi, missä oon ollut."','"I\'ve played New York more than once, but this forest is still the best club I\'ve ever been to."'):LL('"Mä aloitin tällä samalla bassolla, kun muut keräsivät vielä sieniä. Näytä, mitä sulla on."','"I started on this very bass while the others were still picking mushrooms. Show me what you\'ve got."'))+(fam?LL('<br><small>Vanha tuttu Torilta nyökkää sinulle kuin kollegalle.</small>','<br><small>An old acquaintance nods at you like a colleague.</small>'):LL('<br><small>Suomisaundin legenda kohtaa nuoremman kollegan kunnioittavasti.</small>','<br><small>A suomisaundi legend meets a younger colleague with respect.</small>')),opts:[
   {t:LL('Kuuntele neuvoja','Listen to advice'),sub:sub(6,LL('fiilis +8 ja inspiraatiota','vibe +8 and inspiration')),fn:()=>{cost(6);p.insp+=10;p.fiilis=cl(p.fiilis+8);done(LL('🌟 "Älä soita kaikkia nuotteja. Jätä tilaa nuottien väliin." Fiilis +8','🌟 "Don\'t play all the notes. Leave room between the notes." Vibe +8'))}},
   {t:LL('Pyydä yhteiskuvaa','Ask for a group photo'),sub:sub(4,LL('kuva leviää – faneja','the photo spreads – fans')),fn:()=>{cost(4);p.xfans+=6+Math.round((+S.fans||0)*.015);p.fiilis=cl(p.fiilis+5);done(LL('📸 Kuva legendan kanssa lähti kiertämään. Fiilis +5','📸 The photo with the legend is making the rounds. Vibe +5'))}},
   g&&{t:LL('Pyydä lämmittelemään lattiaa','Ask them to warm up the floor'),sub:sub(8,LL('yleisön vire +14','crowd energy +14')),fn:()=>{cost(8);p.crowd=cl(p.crowd+14);p.fiilis=cl(p.fiilis+3);done(LL('🌟 Legenda nosti kätensä – lattia villiintyi. Yleisö +14','🌟 The legend raised a hand and the floor went wild. Crowd +14'))}},
   {t:LL('Kumarra ja jatka matkaa','Bow and move along'),sub:sub(1,'')}].filter(Boolean)})}
 else if(n.type==='client'){const d=n.qd;
  if(n.q&&!n.q.done){toast(LL('"Löysitkö jo? Mäkin etsin vielä täällä…"','"Found it yet? I\'m still looking around here too…"'));return}
  paDlg({title:ttl,text:d.ask(n),opts:[{t:LL('Lupaa auttaa','Promise to help'),sub:sub(3,d.sub+LL(' → palkkio',' → reward')),fn:()=>{cost(3);n.talk=false;paQStart(n)}},{t:LL('Sori, kiire!','Sorry, in a hurry!'),sub:sub(1,LL('vähän töykeää','a bit rude')),fn:()=>{cost(1);p.fiilis=cl(p.fiilis-3)}}]})}
 else if(n.type==='tale'){const done=m=>{n.talk=false;paS().tales++;paHl(LL('iltasatu chill-teltassa','a bedtime story in the chill tent'));paDone('tale',m)};
  paDlg({title:ttl,text:rnd(PA_TALES)+LL('<br><small>Kynttilä lepattaa, ja joku kuorsaa tyytyväisenä säkkituolissa.</small>','<br><small>A candle flickers and someone snores contentedly in a beanbag.</small>'),opts:[
   {t:LL('Kuuntele loppuun asti','Listen to the end'),sub:sub(10,LL('fiilis +10, sekavuus −8, inspiraatiota','vibe +10, confusion −8, inspiration')),fn:()=>{cost(10);p.fiilis=cl(p.fiilis+10);p.sek=Math.max(0,p.sek-8);p.insp+=4;done(LL('📖 Tarina päättyi hiljaisuuteen ja yhteen hyvin pitkään "hmm". Fiilis +10, sekavuus −8','📖 The tale ended in silence and one very long "hmm". Vibe +10, confusion −8'))}},
   {t:LL('Kuuntele hetki','Listen for a while'),sub:sub(4,LL('fiilis +4, sekavuus −3','vibe +4, confusion −3')),fn:()=>{cost(4);p.fiilis=cl(p.fiilis+4);p.sek=Math.max(0,p.sek-3);done(LL('📖 Ehdit kuulla puoli tarinaa ja yhden sammakon. Fiilis +4','📖 You caught half the story and one frog. Vibe +4'))}},
   {t:LL('Kerro oma tarina','Tell your own story'),sub:sub(7,LL('vaatii biisin · fiilis +8, fani, inspiraatiota','needs a track · vibe +8, a fan, inspiration')),dis:!(S.tracks&&S.tracks.length),fn:()=>{cost(7);p.fiilis=cl(p.fiilis+8);p.xfans+=2;p.insp+=3;done(LL('📖 Kerroit, miten biisisi syntyi. Taina nyökytteli: "Se oli melkein totta." Fiilis +8','📖 You told how your track was born. Taina nodded: "That was almost true." Vibe +8'))}},
   {t:LL('Jatka matkaa','Move along')}]})}
 else if(n.type==='cook'){const done=m=>{n.talk=false;paS().porridge++;paHl(LL('aamupuuro','morning porridge'));paDone('porridge',m)};
  paDlg({title:ttl,text:LL('"Kaurapuuroa, voisilmällä. Ei kysymyksiä, ei kanelia ennen kuin aurinko on ylhäällä." Kattilasta nousee höyryä ja taivas vaalenee.','"Oat porridge with a pat of butter. No questions, no cinnamon until the sun is up." Steam rises from the pot and the sky is paling.'),opts:[
   {t:LL('Ota kulho puuroa','Take a bowl of porridge'),sub:LL('ilmainen · sekavuus −12, kunto täyteen, fiilis +6','free · confusion −12, stamina full, vibe +6'),fn:()=>{p.sek=Math.max(0,p.sek-12);p.sta=100;p.fiilis=cl(p.fiilis+6);p.fx.full=Math.max(p.fx.full||0,45);done(LL('🥣 Lämmin puuro asettuu mahaan kuin villasukka. Sekavuus −12, fiilis +6','🥣 The warm porridge settles in your belly like a wool sock. Confusion −12, vibe +6'))}},
   {t:LL('Kehu puuroa ja pyydä lisää','Praise the porridge and ask for seconds'),sub:LL('fiilis +4, fani','vibe +4, a fan'),fn:()=>{p.fiilis=cl(p.fiilis+4);p.xfans+=1;p.sek=Math.max(0,p.sek-6);done(LL('🥣 Pirkko lisäsi voinokareen ja kaiken maailman kunnioituksen. Fiilis +4','🥣 Pirkko added a pat of butter and all the respect in the world. Vibe +4'))}},
   {t:LL('Ei kiitos','No thanks')}]})}
 else if(n.type==='nb'){const ok=m=>{p.nbT=0;p.nbOk=true;n.talk=false;paDone('nb',m)};
  paDlg({title:ttl,text:LL('"Kello on vaikka mitä ja astiakaappi helisee! Jotain rajaa!"','"It\'s the middle of the night and the china cabinet is rattling! There are limits!"'),opts:[
   {t:LL('Lupaa laittaa bassot pienemmälle','Promise to turn the bass down'),sub:LL('varma · fiilis −8','safe · vibe −8'),fn:()=>{p.fiilis=cl(p.fiilis-8);ok(LL('😌 Naapuri leppyi. Bassoa vähän pienemmälle.','😌 The neighbor calmed down. Bass turned down a notch.'))}},
   {t:LL('Kutsu mukaan bileisiin','Invite them to the party'),sub:LL('toimii, jos fiilis on korkealla','works if the vibe is high'),fn:()=>{if(p.fiilis>50){p.xfans+=2;ok(LL('🕺 Naapuri jäi tanssimaan! Uusi fani.','🕺 The neighbor stayed to dance! A new fan.'))}else{p.nbT=Math.min(p.nbT,8);toast(LL('😠 "Minäkö? Tuonne? Soitan kohta virkavallalle!"','😠 "Me? In there? I\'m calling the authorities!"'))}}},
   {t:LL('Tarjoa eväät','Offer your snacks'),sub:LL('vie eväät repusta','takes the snacks from your backpack'),dis:!paHas('evas'),fn:()=>{paDrop('evas');p.fiilis=cl(p.fiilis+3);ok(LL('🥪 Voileipä sulatti sydämen.','🥪 The sandwich melted their heart.'))}}]})}}
// Poliisi odotti liian kauan: äänet pienemmälle, palkkio kärsii
function paCopFail(){const p=P;p.copT=0;p.pen*=.88;p.crowd=cl(p.crowd-8);p.fiilis=cl(p.fiilis-8);if(p.copN)p.copN.talk=false;const k=p.tasks.find(k=>k.id==='cop'&&!k.done);if(k)k.done=true;
 toast(LL('🚓 Poliisi ehti odottaa liian kauan ja määräsi äänet pienemmälle. Yleisö −8, palkkio kärsii.','🚓 The police waited too long and ordered the sound turned down. Crowd −8, pay suffers.'))}
// Yleisön toive: täyttyy, kun pelaaja tekee pyydetyn asian ajoissa
function paWishTick(p,dt){const w=p.wish;if(!w)return;w.t-=dt;
 const ok=paWishB(p,w.k)>w.b;
 if(ok){p.wish=null;p.wishOk=(p.wishOk||0)+1;paS().wishes++;p.crowd=cl(p.crowd+8);p.fiilis=cl(p.fiilis+5);paHl(LL('yleisön toive täytetty','crowd request fulfilled'));paDone('wish',LL('🙌 Yleisö hurraa: toive täyttyi! Yleisö +8, fiilis +5','🙌 The crowd cheers: wish granted! Crowd +8, vibe +5'))}
 else if(w.t<=0){p.wish=null;p.wishFail=(p.wishFail||0)+1;p.crowd=cl(p.crowd-4);paDone('wish',LL('😕 Toive jäi täyttämättä. Yleisö −4','😕 Wish left unfulfilled. Crowd −4'))}
 else{const k=p.tasks.find(k=>k.id==='wish'&&!k.done);if(k)k.t=LL('Yleisö huutaa '+w.txt+' → '+w.need+' ('+Math.ceil(w.t)+' s)','The crowd shouts '+w.txt+' → '+w.need+' ('+Math.ceil(w.t)+' s)')}}
// K11: kaatosade (p.shel: pidä kolme sekuntia chill-teltan lähellä ennen kuin sade loppuu) ja aamun ensimmäiset linnut
function paK11Tick(p,dt){const s=p.shel;
 if(s){const c=p.M.poi.chill;s.left-=dt;
  if(c&&Math.hypot(c.x-p.x,c.y-p.y)<(c.r||55)+45){s.t+=dt;if(s.t>=3){p.shel=null;p.fiilis=cl(p.fiilis+6);p.sek=Math.max(0,p.sek-8);p.xfans+=1;paHl(LL('sadekuuro teltassa','a rain shower in the tent'));paDone('shelter',LL('⛺ Sade rummuttaa teltan kangasta ja kaikki hyräilevät mukana. Fiilis +6, sekavuus −8','⛺ Rain drums on the tent canvas and everybody hums along. Vibe +6, confusion −8'))}}
  else if(s.t>0)s.t=Math.max(0,s.t-dt*.5);
  if(p.shel&&s.left<=0){p.shel=null;paDone('shelter',LL('🌤️ Sade loppui ennen kuin ehdit suojaan. Kastuit, mutta elät.','🌤️ The rain ended before you got under cover. You got wet, but you live.'))}}
 if(p.mode==='guest'&&!p.birds&&p.night>=.85){p.birds=1;toast(LL('🐦 Ensimmäiset linnut aloittavat aamukuoron. Taivas vaalenee.','🐦 The first birds start the morning chorus. The sky is paling.'))}}
function paNbFail(){const p=P;p.nbOk=false;p.pen*=.85;p.fiilis=cl(p.fiilis-10);if(p.nbN)p.nbN.talk=false;const k=p.tasks.find(k=>k.id==='nb'&&!k.done);if(k)k.done=true;toast(LL('🚨 Naapuri kutsui virkavallan paikalle. Äänet pienemmälle – palkkio kärsii.','🚨 The neighbor called the authorities. Sound turned down – pay suffers.'))}
function paQStart(n){const p=P,M=p.M,d=n.qd;n.q={d,done:false};
 if(d.id==='viesti'){n.to.msg=n;n.to.cd=Math.min(n.to.cd,2);p.tasks.push({id:'q_'+n.name,t:d.tt(n),tg:()=>n.to,done:false,opt:1})}
 else{n.stay=true;n.cd=1;let pk=null;if(d.spawn){let f=M.free();for(let i=0;i<20&&Math.hypot(f.x-n.x,f.y-n.y)<250;i++)f=M.free();pk={x:f.x,y:f.y,e:d.spawn,fn(){paGive(d.need,1)}};p.picks.push(pk)}
  p.tasks.push({id:'q_'+n.name,t:d.tt(n),tg:()=>paHas(d.need)?n:pk&&p.picks.includes(pk)?pk:d.id==='vesi'?M.poi.water:n,done:false,opt:1})}
 toast(LL('📝 Lupasit auttaa: '+n.name,'📝 You promised to help: '+n.name))}
function paQDone(n){const p=P,g=p.mode==='gig',q=n.q;q.done=true;if(q.d.need)paDrop(q.d.need);n.stay=false;n.cd=1e9;p.quests++;paDone('q_'+n.name);if(n.type==='client'){paS().lost++;paHl(q.d.id==='pentu'?LL('koira löysi kotiin','a dog found its way home'):LL('kenkä löysi jalkansa','a shoe found its foot'));if(q.d.id==='pentu'){p.insp+=3;p.xfans+=1}}
 const f=3+Math.round(S.fans*.01);p.xfans+=f;p.fiilis=cl(p.fiilis+12);let r=LL('Fiilis +12, +'+f+' fania.','Vibe +12, +'+f+' fans.');
 const opt=[];if(g&&!p.pass)opt.push('pass');if(p.mode!=='guest'&&(p.tbn||0)<2)opt.push('time');const it=['lamppu','tulpat','evas'].filter(i=>!paHas(i));if(it.length)opt.push('item');
 const o=opt.length?rnd(opt):'';
 if(o==='pass'){p.pass=true;paDone('pass');r+=LL(' Hän soitti portille: <b>pääset backstagelle ilman ranneketta</b>.',' They called the gate: <b>you can go backstage without a wristband</b>.')}
 if(o==='time'){p.t+=10;p.tbn=(p.tbn||0)+1;r+=LL(' "Järkkäri on mun serkku" – <b>+10 s lisäaikaa</b>.',' "The steward is my cousin" – <b>+10 s extra time</b>.')}
 if(o==='item'){const id=rnd(it);paGive(id,1,1);r+=LL(' Sait: ',' You got: ')+PA_INV[id].e+' '+PA_INV[id].n+'.'}
 paDlg({title:'🙋 '+esc(n.name),text:LL('"Sä oot kultaa! Tätä ei unohdeta." ','"You\'re a gem! We won\'t forget this." ')+r,opts:[{t:LL('Ei kestä!','You\'re welcome!')}]})}
function meet(n){const p=P,g=p.mode!=='guest',a=paS();for(const k in KEYS)KEYS[k]=0;p.tx=null;p.vx=p.vy=0;
 const cost=s=>{if(g)p.t-=s},sub=(s,t)=>(g?'−'+s+' s'+(t?' · ':''):'')+t,ttl=(PA_HEAD[n.type]||'')+' '+esc(n.name);
 if(!p.met.includes(n.name)&&n.type!=='fan')p.met.push(n.name);
 if(n.msg){const from=n.msg;n.msg=null;n.cd=1e9;if(from.q)from.q.done=true;p.quests++;paDone('q_'+from.name);const f=3+Math.round(S.fans*.01);p.xfans+=f;p.fiilis=cl(p.fiilis+10);
  paDlg({title:ttl,text:LL('"Sauna neljältä? No NYT tuli illan paras uutinen!" Fiilis +10, +'+f+' fania.','"Sauna at four? Now THAT is the best news of the night!" Vibe +10, +'+f+' fans.'),opts:[{t:LL('Löylyä!','See you in the sauna!')}]});return}
 if(n.type==='f'){const kn=+a.known[n.name]||0,q=n.qd&&!n.q,bon=kn>1?3:0;n.cd=1e9;
  paDlg({title:ttl,text:(kn>1?LL('<i>Vanha tuttu aiemmista bileistä.</i> ','<i>An old acquaintance from earlier parties.</i> '):'')+rnd(PA_PERS[n.name]||FLINES)+(q?'<br><br>'+n.qd.ask(n):''),opts:[
   {t:LL('Jää juttelemaan','Stay and chat'),sub:sub(8,LL('fiilistä ja ehkä uusi fani','vibe and maybe a new fan')),fn:()=>{cost(8);p.fiilis=cl(p.fiilis+10+bon);p.chats++;a.known[n.name]=kn+1;toast(LL('Hyvät jutut! Fiilis +'+(10+bon),'Good stuff! Vibe +'+(10+bon)))}},
   q&&{t:LL('Lupaa auttaa','Promise to help'),sub:sub(3,n.qd.sub+LL(' → palkkio',' → reward')),fn:()=>{cost(3);a.known[n.name]=kn+1;paQStart(n)}},
   {t:LL('Halaa ja jatka matkaa','Hug and move along'),sub:sub(3,''),fn:()=>{cost(3);p.fiilis=cl(p.fiilis+3)}},
   {t:LL('Sori, kiire!','Sorry, in a hurry!'),sub:sub(1,LL('vähän töykeää','a bit rude')),fn:()=>{cost(1);p.fiilis=cl(p.fiilis-4)}}].filter(Boolean)})}
 else if(n.type==='fan'){n.cd=1e9;paDlg({title:ttl,text:rnd(PA_FANL),opts:[
   {t:LL('Kirjoita nimmari','Sign an autograph'),sub:sub(3,LL('uusi vannoutunut fani','a new devoted fan')),fn:()=>{cost(3);p.xfans+=2+Math.round(S.fans*.004);p.fiilis=cl(p.fiilis+4);toast(LL('✍️ Nimmari annettu!','✍️ Autograph given!'))}},
   {t:LL('Yhteiskuva','Group photo'),sub:sub(5,LL('kuva leviää – enemmän faneja','the photo spreads – more fans')),fn:()=>{cost(5);p.xfans+=4+Math.round(S.fans*.01);p.fiilis=cl(p.fiilis+6);toast(LL('📸 Räps! Kuva lähti kiertämään.','📸 Click! The photo is making the rounds.'))}},
   {t:LL('Ei nyt, sori','Not now, sorry'),sub:LL('fiilis −2','vibe −2'),fn:()=>{p.fiilis=cl(p.fiilis-2)}}]})}
 else if(n.type==='guard'){n.cd=18;paDlg({title:ttl,text:LL('"Iltaa. Mites täällä jaksellaan? Näytät vähän… monivärisemmältä kuin muut."','"Evening. How\'s everyone holding up here? You look a bit… more colorful than the others."'),opts:[
   {t:LL('Kävele viivaa pitkin','Walk a straight line'),sub:sub(6,LL('jos sekavuus on yli 70, joudut lepäämään','if confusion is over 70, you have to rest')),fn:()=>{cost(6);if(p.sek>70){const c=p.M.poi.chill;p.x=c.x;p.y=c.y+30;paSolve(p,10,p.M,1);p.sek=Math.max(0,p.sek-15);cost(8);toast(LL('🦺 Järkkäri talutti sinut lepäämään. Sekavuus −15.','🦺 The steward led you off to rest. Confusion −15.'))}else toast(LL('🦺 "Suora kuin mänty. Jatka."','🦺 "Straight as a pine. Carry on."'))}},
   {t:LL('Juo vettä hänen nähtensä','Drink water in front of them'),sub:sub(2,LL('vie kulauksen pullosta','takes a gulp from your bottle')),dis:!paHas('vesi'),fn:()=>{cost(2);paDrop('vesi');p.sek=Math.max(0,p.sek-15);toast(LL('🦺 "Hyvä. Nesteytys on puoli ruokaa."','🦺 "Good. Hydration is half a meal."'))}},
   {t:LL('Juokse!','Run!'),sub:LL('vaatii kuntoa 30','needs 30 stamina'),dis:p.sta<30,fn:()=>{p.sta-=30;n.cd=10;p.fx.spd=Math.max(p.fx.spd||0,2);toast(LL('💨 Livahdit väkijoukkoon!','💨 You slipped into the crowd!'))}}]})}
 else{n.cd=25;const it=n.item||paProd();n.item=paProd();const t=p.tol[it.id]||0;
  paDlg({title:ttl,text:rnd(PA_OFFL)+LL(' Hän tarjoaa sinulle '+it.n+' '+it.e+'.',' They offer you '+it.n+' '+it.e+'.'),opts:[
   {t:LL('Ota','Take it'),sub:it.h+(t?LL(' · tottumus: teho laskee',' · tolerance: weaker effect'):'')+(g?' · −2 s':''),fn:()=>{cost(2);paTake(it)}},
   {t:LL('Ei kiitos','No thanks'),sub:sub(1,LL('pää pysyy kirkkaana','keeps your head clear')),fn:()=>{cost(1);p.refused++;if(p.refused===3){p.fiilis=cl(p.fiilis+6);p.xfans+=1;toast(LL('🧘 "Kunnioitan!" Selväpäisyytesi tekee vaikutuksen. Fiilis +6','🧘 "Respect!" Your clear head is impressive. Vibe +6'))}}}]})}}

// ================= Päivitys =================
function updParty(dt){
 const p=P,M=p.M,g=p.mode!=='guest',fx=p.fx,ts=fx.slow>0?.55:1,dn=dt*ts;p.time+=dt;p.toastT-=dt;if(p.armT>0)p.armT-=dt;
 const km=paKpTick(p,dt);
 if(g){p.t-=dn*km;if(p.t<-30)return endParty('late')}
 else{p.night+=dt*km/170;if(!p.dawn&&p.night>=1){p.dawn=true;p.fiilis=cl(p.fiilis+10);paDone('dawn',LL('🌅 Aurinko nousee. Fiilis +10 – valvoit aamuun!','🌅 The sun rises. Vibe +10 – you stayed up till morning!'))}if(p.night>1.2)return endParty('leave')}
 while(p.evs.length&&p.time>=p.evs[0].at)paEvent(p.evs.shift().k);
 // efektit, lasku ja mittarit
 let act=0;for(const k in fx)if(fx[k]>0){fx[k]-=dt;if(fx[k]<=0){fx[k]=0;if(k==='spd'){fx.hvy=Math.max(fx.hvy||0,8);toast(LL('😮‍💨 Vauhti loppui – jalat painavat hetken.','😮‍💨 The speed is gone – your legs feel heavy for a bit.'))}}else if(PA_TRIP.includes(k))act++}
 if(act)p.trip=1;else if(p.trip){p.trip=0;fx.hvy=Math.max(fx.hvy||0,5+p.took*2);p.fiilis=cl(p.fiilis-3-p.took);toast(LL('📉 Lasku iskee: fiilis −'+(3+p.took)+', askel painaa.','📉 The comedown hits: vibe −'+(3+p.took)+', your steps feel heavy.'))}
 p.sek=Math.max(0,p.sek-dt*.8*(fx.full>0?1.5:1));p.boost=Math.max(0,p.boost-dt);p.cool=Math.max(0,p.cool-dt);p.wcd=Math.max(0,p.wcd-dt);p.nocd=Math.max(0,p.nocd-dt);p.smoke=Math.max(0,p.smoke-dt);
 p.sekLast=p.sek;
 if(p.sek>=100)return endParty('passout');
 if(p.rain>0){p.rain-=dt;if(p.rain<=0)toast(LL('🌤️ Sade taukosi.','🌤️ The rain stopped.'))}
 if(p.nbT>0){p.nbT-=dn;if(p.nbT<=0)paNbFail()}
 if(p.copT>0){p.copT-=dn;if(p.copT<=0)paCopFail()}
 paWishTick(p,dn);paK11Tick(p,dt);paK12Tick(p,dt);
 if(p.tix)p.sold+=dt*(.5+p.fiilis/100)*(p.tixM||1);
 if(p.genOff)p.genP=Math.max(0,p.genP-dt*14);
 const sa=(fx.spin>0?Math.PI:0)-p.spinA,ma=(fx.mir>0?-1:1)-p.mirA;p.spinA+=Math.sign(sa)*Math.min(Math.abs(sa),dt*2.5);p.mirA+=Math.sign(ma)*Math.min(Math.abs(ma),dt*3);
 for(const b of M.bars)b.open=p.pass;
 // liike: sekavuus vääntää, pimeässä eksyy, juoksu kuluttaa kuntoa, märkä muta liukuu
 let[vx,vy]=steer(p);const mv=!!(vx||vy);p.dark=M.dark.some(z=>paIn(z,p.x,p.y));
 let rot=p.sek>60?Math.sin(p.time*1.3)*(p.sek-60)/40*.9:0;if(p.dark&&!p.lamp)rot+=Math.sin(p.time*.6+p.lvl)*.9;
 if(rot){const c=Math.cos(rot),s=Math.sin(rot);[vx,vy]=[vx*c-vy*s,vx*s+vy*c]}
 if(p.sek>80&&Math.floor(p.time/3)%2){vx=-vx;vy=-vy}
 const run=!!(KEYS.Shift||p.run)&&mv&&p.sta>0;
 if(run)p.sta=Math.max(0,p.sta-dt*26);else p.sta=Math.min(100,p.sta+dt*(mv?7:16));if(p.sta<=0)p.run=false;
 let sp=130*(p.boost>0||fx.spd>0?1.45:1)*(run?1.55:1)*(fx.hvy>0?.8:1)*(p.crate===1?.8:1);
 const wet=p.rain>0,ms=wet?1.3:1,inMud=p.mud.some(m=>Math.hypot((p.x-m.x)/(m.rx*ms),(p.y-m.y)/(m.ry*ms))<1);
 if(inMud)sp*=.5;
 let nd=0,slow=false;for(const n of p.npcs)if(n.type==='d'&&!((n.w||0)>(p.wave||0))){const dx=Math.abs(n.x-p.x),dy=Math.abs(n.y-p.y);if(dx<46&&dy<46){nd++;if(dx<22&&dy<22)slow=true}}
 p.hid=nd>=3;if(slow)sp*=.6;
 const kk=inMud&&wet&&!M.indoor?Math.min(1,dt*2.5):1;p.vx+=(vx*sp-p.vx)*kk;p.vy+=(vy*sp-p.vy)*kk;
 p.x+=p.vx*dt;p.y+=p.vy*dt;paSolve(p,10,M,1);
 // poimittavat ja väärät lavat
 for(let i=0;i<p.picks.length;i++){const k=p.picks[i];if(Math.hypot(k.x-p.x,k.y-p.y)<30){p.picks.splice(i,1);k.fn();break}}
 if(!p.stageKnown)for(const s of M.stages)if(s!==M.booth&&Math.hypot(s.x-p.x,s.y+20-p.y)<70)paReveal(LL('😅 Väärä lava! ','😅 Wrong stage! '));
 // hahmot
 const lost=p.hid||p.dark,ce=p.ce=paCE(p);
 for(const n of p.npcs){
  if(n.type==='d'){n.x=n.hx+Math.sin(p.time*(2.5+ce*2.5)+n.ph)*(1.5+ce*5);n.y=n.hy;continue}
  n.cd=Math.max(0,n.cd-dn);const dx=p.x-n.x,dy=p.y-n.y,d=Math.hypot(dx,dy)||1;
  if(n.msg&&d<30){meet(n);return}
  if(n.stay){if(n.q&&!n.q.done&&d<32&&n.cd<=0&&paHas(n.q.d.need)){paQDone(n);return}continue}
  const gd=n.type==='guard',rad=gd?(p.sek>45?150:0):p.plugs?120:230,spd=gd?127:n.type==='fan'?124:118;
  if(n.cd<=0&&d<rad&&!lost){if(d<26){meet(n);return}n.x+=dx/d*spd*dn;n.y+=dy/d*spd*dn}
  else{if(n.wx==null||Math.hypot(n.wx-n.x,n.wy-n.y)<12||(n.wt-=dn)<=0){const f=M.free();n.wx=f.x;n.wy=f.y;n.wt=R(4,9)}
   const a=Math.hypot(n.wx-n.x,n.wy-n.y)||1,w=gd?62:45;n.x+=(n.wx-n.x)/a*w*dn;n.y+=(n.wy-n.y)/a*w*dn}
  paSolve(n,9,M,2)}
 if(p.rings){for(const r of p.rings)r.t+=dt;p.rings=p.rings.filter(r=>r.t<.6)}
 for(let i=p.conf.length-1;i>=0;i--){const c=p.conf[i];c.l-=dt;c.vy+=300*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.l<=0)p.conf.splice(i,1)}
 // ääni: lähin lava, sisätilojen vaimennus, tulpat, sähkökatko
 let ds=1e9;for(const s of M.stages)ds=Math.min(ds,Math.hypot(s.x-p.x,s.y-p.y));
 const muf=M.rooms.some(z=>z.muff&&paIn(z,p.x,p.y));
 vol=p.genOff?0:Math.max(.08,Math.min(1,1-ds/(Math.hypot(M.w,M.h)*.78)))*(muf?.45:1)*(p.plugs?.6:1);if(master)master.gain.value=.6*vol*SETTINGS.vol}

// ================= Lopputulos =================
function paHost(p){let h=0;const d=id=>p.tasks.some(k=>k.id===id&&k.done);if(!p.genOff)h+=25;if(d('tix'))h+=15+Math.min(10,(p.sold||0)/3);
 h+=p.crate==null||p.crate===2?25:0;h+=p.nbOk===false?0:p.nbOk?25:15;h+=Math.min(10,(p.chats||0)*3+(p.quests||0)*4);h+=+p.hostS||0;return cl(h)}
// K15: turvaverkko – jos lopetuksen laskennassa sattuu virhe (p.over on jo asetettu), pelaaja ei jää jumiin bileiden näkymään
function endParty(kind){try{return endPartyMain(kind)}catch(e){console.error('endParty',e);const p=P,stuck=!!(p&&p.over);if(stuck){try{stop();vol=1;DJ=null}catch(x){}P=null;try{for(const k of['money','fans','insp'])if(!isFinite(+S[k]))S[k]=0;S.energy=cl(isFinite(+S.energy)?S.energy:50);nextWeek()}catch(x){}}
 if(stuck||screen==='party'||screen==='dj')try{setScreen('world');save()}catch(x){}}}
function endPartyMain(kind){
 if(P&&P.mode==='fest'){feSetDone(kind);return} // K13: festarin päätössetti jatkuu aamunkoitolla
 const p=P;if(!p||p.over)return;p.over=1; // kaksoiskutsu (esim. poliisi + setin loppu) ei etenny viikkoa kahdesti
 for(const k of['money','fans','insp'])if(!isFinite(+S[k]))S[k]=0;if(!isFinite(+S.energy))S.energy=50;
 const a=paS(),g=(p.gig&&typeof p.gig==='object')?p.gig:{},gn=g.n||LL('Bileet','Party'),took=p.took||0,sek=+p.sek||0,hang=Math.round(sek/3+took*2+Math.min(6,+a.tol||0)),sober=took===0,own=p.mode==='own';
 stop();vol=1;DJ=null;try{cv.style.touchAction=''}catch(e){}let title,txt='',pay=0,gain=0,insp=0,success=null;
 const xf=Math.min(Math.round((p.chats||0)*(3+S.fans*.01)+(p.xfans||0))||0,25+Math.round((+S.fans||0)*.05)); // verkostoitumisen fanikasvulla katto (tasapaino)
 if(p.mode==='guest'){
  if(kind==='passout'){title=p.M&&p.M.indoor?LL('Sammuit sohvan taakse','You passed out behind the sofa'):LL('Sammuit sammaleelle','You passed out on the moss');txt=p.M&&p.M.indoor?LL('Heräsit aamulla takkikasan alta. ','You woke up in the morning under a pile of coats. '):LL('Heräsit aamulla muurahaispesän vierestä. ','You woke up in the morning next to an anthill. ');S.energy=cl(S.energy-25)}
  else{insp=Math.round(15+(p.danced||0)*8+p.fiilis/5+(p.insp||0)+(p.dawn?10:0)+Math.min(15,p.maxCombo||0));title=p.dawn?LL('Aamuun asti','Till Morning'):LL('Kotiin bileistä','Home from the Party');S.insp=cl(S.insp+insp);txt=LL('+'+insp+' inspiraatiota. ','+'+insp+' inspiration. ')}
  gain=xf;if(gain){S.fans+=gain;txt+=LL('+'+gain+' fania verkostoitumalla. ','+'+gain+' fans from networking. ')}
  S.energy=cl(S.energy-15-hang);
 }else{
  if(own)success=paHost(p);
  if(kind==='set'){
   const sekE=Math.max(sek,(+p.sekLast||0)*.95),sekPen=sekE<=50?1:Math.max(.1,1-(sekE-50)/50*.9),latePen=p.t>=0?1:Math.max(0,1+p.t*.03);
   const gear=(p.phones===false?.82:1)*(p.cable===false?.82:1)*(p.genOff?.7:1)*(+p.pen||1),hostM=own?.55+success/100*.75:1,pre=paPreMul(p),boost=!own&&a.boost>0?1.15:1;
   const m=(.4+topAvg()/100*1.2)*(.7+p.fiilis/100*.6)*sekPen*latePen*(p.perf||1)*gear*hostM*(sober?1.08:1)*pre;
   const qm=.4+topAvg()/100*1.2,pm=m*(qm>1?(1+(qm-1)*.4)/qm:1); // K17: biisien laadun ylimenevä osa nostaa palkkiota vain 40 % teholla (raha karkasi myöhäisillä keikoilla); esityksen vaikutus säilyy ennallaan
   pay=Math.round((+g.pay||0)*pm*boost+(own?(p.sold||0)*(p.tixV||2):0));gain=Math.round((+g.gain||0)*m*(p.hostG||1))+xf;insp=10+(p.insp||0)+(sober?5:0);
   if(!isFinite(pay))pay=0;if(!isFinite(gain))gain=0;if(!isFinite(insp))insp=0;
   S.money+=pay;S.fans+=gain;S.insp=cl(S.insp+insp);if(boost>1)a.boost=0;
   title=sekPen<.6?LL('Setti meni sekoiluksi','The set went off the rails'):latePen<1?LL('Myöhässä, mutta lavalla','Late, but on stage'):(p.acc||0)<.35?LL('Miksaus takkusi','The mixing was rough'):own&&success<45?LL('Bileet vähän levisivät','The party got a bit out of hand'):m>1.1?LL('Lattia räjähti!','The floor exploded!'):m>.75?LL('Hyvä keikka','Good gig'):LL('Vaisu keikka','Lackluster gig');
   txt=(sekPen<.6?LL('Soitit saman biisin kolmesti ja juonsit väärän festarin nimen. ','You played the same track three times and announced the wrong festival\'s name. '):'')+(latePen<1?LL('Yleisö ehti jo valua muualle. ','The crowd had already drifted elsewhere. '):'')
    +(p.phones===false?LL('Miksasit ilman kuulokkeita korvakuulolta. ','You mixed by ear without headphones. '):'')+(p.cable===false?LL('Kaapeli puuttui – ääni kuului vain puoliksi. ','The cable was missing – the sound only came through half. '):'')+(p.genOff?LL('Soitit varavirralla puoliteholla. ','You played on backup power at half strength. '):'')
    +LL('Osumatarkkuus '+Math.round((p.acc||0)*100)+' %. ','Hit accuracy '+Math.round((p.acc||0)*100)+' %. ')+(sober?LL('Selvin päin soitto oli tarkkaa (+8 %). ','Playing sober was precise (+8 %). '):'')+(Math.abs(pre-1)>=.02?LL('Lämmittely ('+(p.scB>0?'äänitesti ok, ':p.sc&&p.sc.st===2?'äänitesti sutuun, ':'')+'yleisö '+Math.round(p.crowd)+' %): '+(pre>1?'+':'')+Math.round((pre-1)*100)+' % palkkioon. ','Warm-up ('+(p.scB>0?'soundcheck ok, ':p.sc&&p.sc.st===2?'soundcheck botched, ':'')+'crowd '+Math.round(p.crowd)+' %): '+(pre>1?'+':'')+Math.round((pre-1)*100)+' % on the pay. '):'')+(own?LL('Bileiden onnistuminen ','Party success ')+success+' %. ':'')+(boost>1?LL('Promoottorin suositus toi 15 % lisää palkkioon. ','The promoter\'s recommendation added 15 % to your pay. '):'')+LL('+'+pay+' €, +'+gain+' fania. ','+'+pay+' €, +'+gain+' fans. ');
   if(g.win&&m>1&&!S.won){S.won=true;txt+=LL('<br><b>★ Olet suomisaundin legenda! Metsä tanssi aamuun asti. ★</b>','<br><b>★ You are a suomisaundi legend! The forest danced till morning. ★</b>')}
   else if(g.win&&!S.won)txt+=LL('<br><b>Päälava ei vielä syttynyt.</b> Yleisö jäi odottamaan enemmän. Paremmat biisit, tarkempi miksaus ja hyvä fiilis ratkaisevat – yritä uudelleen.','<br><b>The main stage did not ignite yet.</b> The crowd was left wanting more. Better tracks, tighter mixing and a good vibe decide it – try again.');
  }else{const lost=Math.round(S.fans*.04);S.fans+=xf-lost;gain=xf-lost;
   title=kind==='late'?LL('Myöhästyit pahasti','You were seriously late'):kind==='police'?LL('Virkavalta keskeytti bileet','The authorities shut down the party'):kind==='leave'?LL('Lähdit kesken','You left early'):LL('Sammuit ennen settiä','You passed out before your set');
   txt=(kind==='late'?LL('Slottisi annettiin toiselle artistille. ','Your slot was given to another artist. '):kind==='police'?LL('Poliisi saapui Mullet Mohikaanin tekemän ilmoituksen perusteella ja sammutti äänentoiston. ','The police arrived on a report from Mullet Mohikaani and shut off the sound system. '):kind==='leave'?LL('Koppi jäi tyhjäksi. ','The booth was left empty. '):LL('Järjestäjä löysi sinut kaiuttimen takaa nukkumasta. ','The organizer found you asleep behind a speaker. '))+(lost?LL('−'+lost+' fania. ','−'+lost+' fans. '):'')+(xf?LL('Juttelu toi silti +'+xf+' fania. ','Chatting still brought +'+xf+' fans. '):'')}
  S.energy=cl(S.energy-30-hang)}
 if(own&&p.host)txt+=paHostSum(p);
 if(p.loot){S.money+=p.loot;txt+=LL('Löytörahaa +'+p.loot+' €. ','Found money +'+p.loot+' €. ')}
 if(p.quests)txt+=LL('Autoit '+p.quests+' tuttua. ','You helped '+p.quests+' acquaintances. ');
 if(p.wishOk||p.wishFail)txt+=LL('Yleisön toiveista täytit '+(p.wishOk||0)+'/'+((p.wishOk||0)+(p.wishFail||0))+'. ','You fulfilled '+(p.wishOk||0)+'/'+((p.wishOk||0)+(p.wishFail||0))+' of the crowd\'s wishes. ');
 if(p.hl&&p.hl.length)txt+=LL('Illan kohokohdat: '+p.hl.join(', ')+'. ','Highlights of the night: '+p.hl.join(', ')+'. ');
 if(p.promo){a.promo++;a.boost=1;txt+=LL('Promoottori muistaa sinut: seuraava keikka +15 %. ','The promoter remembers you: next gig +15 %. ')}
 if(hang>5)txt+=LL('Krapula vei '+hang+' energiaa.','The hangover cost you '+hang+' energy.');
 a.tol=Math.min(10,(+a.tol||0)+took*.5);a.parties++;if(own){try{feS().own++}catch(e){}}if(kind==='set')a.best=Math.max(a.best,pay);
 log(kind==='set'||(kind==='leave'&&p.mode==='guest')?'good':'bad',(p.mode==='guest'?LL('Bileet: ','Party: '):gn+': ')+title+'. '+txt.replace(/<[^>]+>/g,''));
 let bk='world';try{if(typeof ulPostScreen==='function')bk=ulPostScreen(p)||'world'}catch(e){bk='world'} // K21: ulkomaan- ja reissukeikan jälkeen yhteenveto näkyy matkan taustakuvan päällä, ei kotikartalla
 emit('partyEnd',{mode:p.mode,kind,gig:p.gig,lvl:p.lvl,acc:p.acc,chats:p.chats,danced:p.danced,sek:p.sek,fiilis:p.fiilis,title,pay,gain,insp,venue:p.venue,sober,took,met:(p.met||[]).slice(),
  promo:!!p.promo,quests:p.quests||0,treasures:p.treasures||0,combo:p.maxCombo||0,success,dawn:!!p.dawn,hang,loot:p.loot||0,late:p.mode!=='guest'&&p.t<0,pre:paPreMul(p),crowd:Math.round(+p.crowd||0),wishes:p.wishOk||0,legend:!!p.hl&&p.hl.includes(LL('tapasit legendan','met a legend')),cops:p.hl&&p.hl.includes(LL('poliisi selvitetty','police matter settled'))?1:0});
 feSfx(kind==='set'&&(p.perf||1)>=1?'fame':kind==='police'?'zap':kind==='set'?'ok':'bad',.8);P=null;nextWeek();const dd={title,text:paEndLogo(p,kind)+txt,opts:[{t:LL('Jatka','Continue')}]};if(bk==='world'){setScreen('world');openDlg(dd)}else{openDlg(dd);setScreen(bk)}}
// Testien apuri: lista kohteista, joihin ei pääse (tyhjä = kunnossa)
function paCheck(p){p=p||P;const M=p.M,bad=[];
 for(const t of paTargets(M))if(!M.reach(t.x,t.y,t.r,t.open))bad.push(t.n);
 for(const k of p.picks)if(!M.reach(k.x,k.y,24))bad.push('poiminta '+k.e);
 for(const k of p.tasks){const t=typeof k.tg==='function'?k.tg():k.tg;if(t&&t.x!=null&&t!==BOOTH&&!M.reach(t.x,t.y,Math.max(30,(t.r||40)-10)))bad.push('tehtävä '/*nimi*/+k.id)}
 for(const n of p.npcs)if(n.stay&&n.type!=='d'&&!M.reach(n.x,n.y,50))bad.push('hahmo '+n.name);
 return bad}

// ================= Bileiden piirto =================
// ---------- Staattinen tausta: esirenderöity kerran per bileet (nurmi, polut, lattiat, huoneet) ----------
const PA_PAL=['#7dff6a','#c66bff','#ffb347','#4fc3ff'],PA_MC=['255,79,163','79,195,255','198,107,255'],PA_LANC=['#ff7a3d','#ffd84a','#ff5fa8','#7dd8ff'],PA_SP={};
function paSp(k,w,h,fn){return PA_SP[k]||(PA_SP[k]=spr(w,h,fn))}
function paCalm(){return typeof SETTINGS!=='undefined'&&!!SETTINGS&&!!SETTINGS.reduceFx}
function paLite(){return(typeof MB!=='undefined'&&!!MB)||paCalm()}
function paBlades(g,r,w,h,n,col,len){g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();for(let i=0;i<n;i++){const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y-len*(.4+r()*.6))}g.stroke()}
function paOutBg(g,M,r,lite){const w=M.w,h=M.h,A=w*h,tones=['rgba(60,140,70,.10)','rgba(0,0,0,.10)','rgba(120,170,60,.07)','rgba(20,60,90,.08)'];
 if(PA_TH[M.v])paThBg(g,M,r,lite);else{
 for(let i=0;i<A/15000;i++){g.fillStyle=tones[i&3];ell(g,r()*w,r()*h,50+r()*120,34+r()*60)}
 const nb=A/(lite?520:260);paBlades(g,r,w,h,nb,'rgba(130,210,110,.22)',8);paBlades(g,r,w,h,nb,'rgba(14,50,28,.4)',7);paBlades(g,r,w,h,nb*.6,'rgba(190,230,120,.14)',10);
 // kukkia ja apilaa
 const fc=['#fff6c8','#ff9ad1','#ffe36b','#b69bff'];for(let i=0;i<A/7000;i++){const x=r()*w,y=r()*h;g.fillStyle=fc[i&3];g.fillRect(x,y,2,2);if(i%5===0){g.fillRect(x+3,y+1,2,2);g.fillRect(x-2,y+2,2,2)}}
 // saniaiset
 g.lineWidth=1.6;for(let i=0;i<A/70000;i++){const x=r()*w,y=r()*h;g.strokeStyle='rgba(70,170,90,.6)';g.beginPath();for(let k=0;k<7;k++){const a=-2.7+k*.4;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*15,y+Math.sin(a)*13)}g.stroke()}
 // lehtiä ja neulasia
 g.lineWidth=1;g.strokeStyle='rgba(160,105,50,.4)';g.beginPath();for(let i=0;i<A/3000;i++){const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+3+r()*4,y+(r()-.5)*3)}g.stroke();
 for(let i=0;i<A/110000;i++){const x=r()*w,y=r()*h;g.fillStyle='rgba(0,0,0,.28)';ell(g,x+2,y+5,11,5);g.fillStyle='#6f7380';ell(g,x,y,10,7);g.fillStyle='rgba(255,255,255,.2)';ell(g,x-3,y-2,5,3)}}
 M.dark.forEach(z=>{g.fillStyle='rgba(0,10,8,.4)';g.beginPath();g.roundRect(z.x,z.y,z.w,z.h,60);g.fill();for(let i=0;i<26;i++){g.fillStyle='rgba(0,0,0,.16)';ell(g,z.x+r()*z.w,z.y+r()*z.h,30+r()*50,20+r()*30)}
  for(let i=0;i<z.w*z.h/2600;i++){g.fillStyle=r()<.5?'rgba(40,120,90,.35)':'rgba(120,70,200,.22)';g.fillRect(z.x+r()*z.w,z.y+r()*z.h,2,2)}});
 // polut: pohjavarjo, tallattu multa, vaalea keskiura ja kiviä
 g.lineCap='round';M.paths.forEach(a=>{const L=(c,wd,al)=>{g.strokeStyle=c;g.lineWidth=wd;g.globalAlpha=al;g.beginPath();g.moveTo(a[0][0],a[0][1]);g.bezierCurveTo(a[1][0],a[1][1],a[2][0],a[2][1],a[3][0],a[3][1]);g.stroke()};
  L('#1d140a',64,.3);L('#7d6640',50,.5);L('#a68c5a',24,.28);g.globalAlpha=1;
  for(let k=0;k<46;k++){const u=k/45,iu=1-u,x=iu*iu*iu*a[0][0]+3*iu*iu*u*a[1][0]+3*iu*u*u*a[2][0]+u*u*u*a[3][0],y=iu*iu*iu*a[0][1]+3*iu*iu*u*a[1][1]+3*iu*u*u*a[2][1]+u*u*u*a[3][1];
   g.fillStyle=r()<.5?'#8a7a5c':'#5d4d34';ell(g,x+(r()-.5)*46,y+(r()-.5)*46,2+r()*2.5,1.5+r()*1.5)}});
 // paikkojen tallatut maat
 for(const k in M.poi){const o=M.poi[k];if(!['fire','food','water','chill','ticket','info','gen','gate','mix','van'].includes(k))continue;
  g.fillStyle='rgba(70,48,26,.45)';ell(g,o.x,o.y+10,76,36);g.fillStyle='rgba(125,95,58,.35)';ell(g,o.x,o.y+8,58,26);
  if(k==='fire'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;g.fillStyle='#4a4a54';ell(g,o.x+Math.cos(a)*34,o.y+6+Math.sin(a)*14,6,4);g.fillStyle='rgba(255,255,255,.18)';ell(g,o.x+Math.cos(a)*34-1,o.y+4+Math.sin(a)*14,3,2)}g.fillStyle='rgba(20,12,6,.5)';ell(g,o.x,o.y+8,26,10)}
  if(k==='chill'){g.fillStyle='rgba(190,70,140,.38)';ell(g,o.x,o.y+16,90,34);g.fillStyle='rgba(255,200,120,.2)';for(let i=-3;i<=3;i++)g.fillRect(o.x+i*22-3,o.y-8,6,48)}
  if(k==='food'||k==='ticket'||k==='mix'||k==='info'){g.fillStyle='#5a4126';g.fillRect(o.x-50,o.y+2,100,30);g.fillStyle='rgba(0,0,0,.3)';for(let i=0;i<6;i++)g.fillRect(o.x-50+i*17,o.y+2,2,30);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(o.x-50,o.y+2,100,3)}}
 if(M.poi.van){g.fillStyle='rgba(150,150,150,.22)';g.beginPath();g.roundRect(M.poi.van.x-110,M.poi.van.y-90,220,140,24);g.fill();g.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<3;i++)g.fillRect(M.poi.van.x-96+i*70,M.poi.van.y-74,3,100)}}
const PA_RN={Olohuone:['Olohuone','Living room'],Baari:['Baari','Bar'],Eteinen:['Eteinen','Hallway'],Keittiö:['Keittiö'/*nimi*/,'Kitchen'],Kylppäri:['Kylppäri'/*nimi*/,'Bathroom'],Vessat:['Vessat','Restrooms'],Makuuhuone:['Makuuhuone','Bedroom'],Aula:['Aula','Lobby'],Takahuone:['Takahuone','Back room']};
function paRN(n){const o=PA_RN[n];return o?LL(o[0],o[1]):n}
function paRoomTex(g,z,v,r){const n=z.n||'',x0=z.x,y0=z.y,w=z.w,h=z.h;g.fillStyle=z.c;g.fillRect(x0,y0,w,h);g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
 if(n==='Olohuone'||n==='Baari'||n==='Eteinen'){const ph=n==='Baari'?16:14,sl=n==='Baari'?90:62;let row=0;for(let y=y0;y<y0+h;y+=ph,row++){g.fillStyle=row%2?'rgba(0,0,0,.10)':'rgba(255,255,255,.045)';g.fillRect(x0,y,w,ph-1);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0,y+ph-1,w,1);
   for(let x=x0+(row*29)%sl;x<x0+w;x+=sl+(row%3)*8)g.fillRect(x,y,1,ph-1)}
  g.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<w*h/2200;i++)g.fillRect(x0+r()*w,y0+r()*h,8+r()*10,1);
  if(n==='Eteinen'){g.fillStyle='rgba(20,14,10,.55)';g.fillRect(x0+60,y0+h-54,90,34);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0+64,y0+h-50,82,2)}}
 else if(n==='Keittiö'/*nimi*/||n==='Kylppäri'/*nimi*/||n==='Vessat'){const s=n==='Keittiö'/*nimi*/?28:22;for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){g.fillStyle=(i+j)%2?'rgba(255,255,255,.12)':'rgba(0,0,0,.07)';g.fillRect(x0+i*s,y0+j*s,s,s)}
  g.fillStyle='rgba(0,0,0,.22)';for(let j=0;j*s<h;j++)g.fillRect(x0,y0+j*s,w,1);for(let i=0;i*s<w;i++)g.fillRect(x0+i*s,y0,1,h)}
 else if(n==='Makuuhuone'||n==='Aula'||n==='Takahuone'){g.strokeStyle='rgba(255,255,255,.075)';g.lineWidth=1;g.beginPath();for(let y=y0;y<y0+h;y+=26)for(let x=x0+((y-y0)/26%2)*13;x<x0+w;x+=26){g.moveTo(x,y-13);g.lineTo(x+13,y);g.lineTo(x,y+13);g.lineTo(x-13,y);g.lineTo(x,y-13)}g.stroke();
  g.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<w*h/500;i++)g.fillRect(x0+r()*w,y0+r()*h,2,2)}
 else{g.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<w*h/380;i++)g.fillRect(x0+r()*w,y0+r()*h,2,2);g.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<w*h/900;i++)g.fillRect(x0+r()*w,y0+r()*h,3,2);
  g.fillStyle='rgba(255,255,255,.03)';for(let x=x0;x<x0+w;x+=100)g.fillRect(x,y0,1,h);for(let y=y0;y<y0+h;y+=100)g.fillRect(x0,y,w,1)}
 g.restore();if(n)txt(g,paRN(n).toUpperCase(),x0+w/2,y0+h-18,'700 11px system-ui','rgba(255,255,255,.28)')}
// Tanssilattia: klubilla LED-ruudukko, kämpällä matto, ulkona lankkulava mandalalla
function paFloorTex(g,z,v,r){const cx0=z.x+z.w/2,cy0=z.y+z.h/2;
 if(v==='club'){for(let i=0;i*40<z.w;i++)for(let j=0;j*40<z.h;j++){const x=z.x+i*40,y=z.y+j*40,ww=Math.min(40,z.w-i*40),hh=Math.min(40,z.h-j*40);g.fillStyle=(i+j)%2?'#1f1936':'#2a2150';g.fillRect(x,y,ww,hh);
   g.fillStyle='rgba(180,140,255,.12)';g.fillRect(x+2,y+2,ww-4,2);g.fillRect(x+2,y+2,2,hh-4);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x,y+hh-2,ww,2);g.fillRect(x+ww-2,y,2,hh);
   if(r()<.09){g.fillStyle=PA_PAL[Math.floor(r()*4)];g.globalAlpha=.2;g.fillRect(x+4,y+4,ww-8,hh-8);g.globalAlpha=1}}
  g.strokeStyle='rgba(79,195,255,.3)';g.lineWidth=9;g.strokeRect(z.x-3,z.y-3,z.w+6,z.h+6);g.strokeStyle='rgba(198,107,255,.9)';g.lineWidth=3;g.strokeRect(z.x,z.y,z.w,z.h)}
 else if(v==='livingroom'){g.fillStyle='#7a3f55';g.fillRect(z.x,z.y,z.w,z.h);g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<z.w*z.h/60;i++)g.fillRect(z.x+r()*z.w,z.y+r()*z.h,2,2);
  g.strokeStyle='#e8c27a';g.lineWidth=3;g.strokeRect(z.x+10,z.y+10,z.w-20,z.h-20);g.lineWidth=1.5;g.strokeRect(z.x+18,z.y+18,z.w-36,z.h-36);
  g.fillStyle='#a85a74';poly(g,[cx0,z.y+28,z.x+z.w-44,cy0,cx0,z.y+z.h-28,z.x+44,cy0]);g.fillStyle='#e8c27a';poly(g,[cx0,cy0-30,cx0+44,cy0,cx0,cy0+30,cx0-44,cy0]);g.fillStyle='#7a3f55';ell(g,cx0,cy0,16,12);
  g.strokeStyle='#d9b36a';g.lineWidth=1;g.beginPath();for(let y=z.y+4;y<z.y+z.h;y+=8){g.moveTo(z.x,y);g.lineTo(z.x-6,y+2);g.moveTo(z.x+z.w,y);g.lineTo(z.x+z.w+6,y+2)}g.stroke()}
 else{g.fillStyle='rgba(0,0,0,.35)';g.fillRect(z.x-4,z.y+6,z.w+10,z.h+8);let row=0;for(let y=z.y;y<z.y+z.h;y+=15,row++){const hh=Math.min(15,z.y+z.h-y);g.fillStyle=PA_TH[v]?PA_TH[v].fl[row%2]:row%2?'#5f4227':'#6d4c2d';g.fillRect(z.x,y,z.w,hh-1);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(z.x,y+hh-1,z.w,1);
   g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<z.w/40;i++)g.fillRect(z.x+r()*z.w,y+2+r()*8,10+r()*26,1);g.fillStyle='rgba(0,0,0,.35)';for(let x=z.x+(row*37)%90;x<z.x+z.w;x+=90){g.fillRect(x,y,1,hh-1);g.fillRect(x+3,y+4,2,2)}}
  const R0=Math.min(z.w,z.h)*.36;g.save();g.translate(cx0,cy0);g.globalAlpha=.32;
  for(let k=0;k<8;k++){g.save();g.rotate(k*Math.PI/4);g.fillStyle=PA_PAL[k%4];ell(g,0,-R0*.6,R0*.13,R0*.38);g.restore()}
  g.globalAlpha=.45;g.lineWidth=3;[R0,R0*.72,R0*.3].forEach((rr,i)=>{g.strokeStyle=PA_PAL[(i+1)%4];g.beginPath();g.arc(0,0,rr,0,7);g.stroke()});g.restore();g.globalAlpha=1;
  g.strokeStyle='#3a2814';g.lineWidth=8;g.strokeRect(z.x,z.y,z.w,z.h);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1.5;g.strokeRect(z.x+4,z.y+4,z.w-8,z.h-8);
  for(let x=z.x;x<=z.x+z.w+1;x+=Math.max(60,z.w/8)){g.fillStyle='#2a1d10';g.fillRect(x-4,z.y-6,8,8);g.fillRect(x-4,z.y+z.h-2,8,8)}}}
function paNeon(g,M){if(M.v!=='club')return;for(let x=44,i=0;x<M.w-60;x+=70,i++){g.globalAlpha=.16;g.fillStyle=PA_PAL[i%4];g.fillRect(x,40,60,9);g.fillRect(x,M.h-52,60,9);g.globalAlpha=.9;g.fillRect(x+2,43,56,3);g.fillRect(x+2,M.h-49,56,3)}g.globalAlpha=1}
function mkPartyBg(p){const M=p.M,in_=M.indoor,v=M.v;return spr(M.w,M.h,g=>{const r=seeded(1+Math.floor(Math.random()*9999)),lite=paLite();
 g.fillStyle=in_?M.bgc:M.grass;g.fillRect(0,0,M.w,M.h);
 if(in_){M.rooms.forEach(z=>paRoomTex(g,z,v,r));paNeon(g,M)}else paOutBg(g,M,r,lite);
 M.mud.forEach(m=>{g.fillStyle=in_?'rgba(120,40,110,.5)':'#3a2a18';ell(g,m.x,m.y,m.rx+(in_?3:7),m.ry+(in_?2:5));g.fillStyle=in_?'rgba(200,90,170,.45)':'#4f3a24';ell(g,m.x,m.y,m.rx,m.ry);
  for(let k=0;k<7;k++){g.fillStyle=k%2?'rgba(0,0,0,.2)':in_?'rgba(255,255,255,.2)':'rgba(140,110,70,.25)';ell(g,m.x+(r()-.5)*m.rx,m.y+(r()-.5)*m.ry,(in_?3:8)+r()*(in_?6:14),(in_?2:4)+r()*(in_?3:6))}
  g.fillStyle=in_?'rgba(255,200,240,.22)':'rgba(140,170,210,.2)';ell(g,m.x-m.rx*.25,m.y-m.ry*.3,m.rx*.4,m.ry*.22)});
 M.floors.forEach(z=>paFloorTex(g,z,v,r));
 M.walls.forEach(w=>{if(w.c==='stage'||w.c==='void')return;
  if(w.c==='fence'){g.fillStyle='#8a8f98';g.fillRect(w.x,w.y,w.w,w.h);g.fillStyle='#55555f';for(let i=0;i<Math.max(w.w,w.h);i+=14)w.w>w.h?g.fillRect(w.x+i,w.y-6,3,w.h+6):g.fillRect(w.x-1,w.y+i,w.w+2,3);return}
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(w.x+2,w.y+w.h,w.w,6);g.fillRect(w.x+w.w,w.y+3,5,w.h);
  g.fillStyle=w.c==='furn'?'#6b4a22':'#2c2740';g.fillRect(w.x,w.y,w.w,w.h);g.fillStyle=w.c==='furn'?'#a8763e':'#4a4466';g.fillRect(w.x,w.y,w.w,Math.min(5,w.h))});
 if(in_){const d=M.poi.gate;g.fillStyle='#6b3f22';g.fillRect(d.x-20,d.y+10,40,14);g.fillStyle='#ffd84a';g.fillRect(d.x+10,d.y+15,4,4)}})}
function tentD(g,x,y,c){shadow(g,x,y,28);g.fillStyle=c;poly(g,[x-28,y,x,y-36,x+28,y]);g.fillStyle='rgba(0,0,0,.4)';poly(g,[x-7,y,x,y-22,x+7,y]);g.fillStyle='rgba(255,255,255,.18)';poly(g,[x-28,y,x,y-36,x-14,y])}
function chillD(g,x,y){shadow(g,x,y,58);g.fillStyle='#ff7ad1';ell(g,x-18,y-6,11,5);g.fillStyle='#4fc3ff';ell(g,x+15,y-4,11,5);g.fillStyle='#ffb347';ell(g,x,y-12,9,4);
 g.fillStyle='#6b4a22';g.fillRect(x-50,y-50,4,50);g.fillRect(x+46,y-50,4,50);
 for(let i=0;i<6;i++){g.fillStyle=i%2?'#7a3fb0':'#2fb0a0';poly(g,[x,y-80,x-54+i*18,y-44,x-54+(i+1)*18+.5,y-44])}
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-54,y-46,108,4)}
function waterD(g,x,y,t){shadow(g,x,y,22);g.fillStyle='#6b4a22';g.fillRect(x-16,y-20,4,20);g.fillRect(x+12,y-20,4,20);
 g.fillStyle='#3f9be0';g.beginPath();g.roundRect(x-20,y-52,40,34,6);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x-15,y-48,6,24);
 g.fillStyle='#ccc';g.fillRect(x-2,y-18,4,6);g.fillStyle='#9fe8ff';g.beginPath();g.arc(x,y-10+(t*14%9),2,0,7);g.fill()}
function fireD(g,x,y,t){g.fillStyle='#5a3d22';g.fillRect(x-56,y+2,30,7);g.fillRect(x+26,y+2,30,7);g.fillRect(x-14,y+16,30,7);g.fillStyle='#3b2a1a';g.fillRect(x-15,y-5,30,6);
 [['#e2504c',13,0],['#ffb347',10,1.3],['#ffd84a',6,2.6]].forEach(([c,r,ph])=>{g.fillStyle=c;ell(g,x+Math.sin(t*9+ph)*2,y-6-r*.9-Math.abs(Math.sin(t*7+ph))*4,r*.8,r*1.3)});
 for(let k=0;k<4;k++){const u=(t*.7+k*.27)%1;g.fillStyle='rgba(255,200,90,'+(1-u).toFixed(2)+')';g.fillRect(x+Math.sin(k*7+t*2)*12,y-18-u*46,2,2)}}
function gateD(g,x,y,t){g.fillStyle='#6b4a22';g.fillRect(x-40,y-62,7,62);g.fillRect(x+33,y-62,7,62);g.fillStyle='#a8763e';g.fillRect(x-46,y-78,92,19);
 txt(g,LL('BILEET','PARTY'),x,y-68,'700 12px system-ui','#fff');for(let i=0;i<7;i++){g.fillStyle=['#7dff6a','#c66bff','#ffb347','#4fc3ff'][(i+Math.floor(t*3))%4];g.beginPath();g.arc(x-39+i*13,y-55,2.6,0,7);g.fill()}
 if(P&&P.mode!=='guest')g.drawImage(paPosterSp(),x+44,y-62,23,31)}
function vanD(g,x,y){shadow(g,x,y,42);g.fillStyle='#e8e0c8';g.beginPath();g.roundRect(x-38,y-42,76,36,8);g.fill();g.fillStyle='#ffb347';g.fillRect(x-38,y-25,76,7);
 g.fillStyle='#9fe8ff';g.fillRect(x-30,y-38,18,10);g.fillRect(x-8,y-38,18,10);g.fillRect(x+14,y-38,16,10);g.fillStyle='#222';g.beginPath();g.arc(x-22,y-5,7,0,7);g.arc(x+22,y-5,7,0,7);g.fill()}
// Lava piirretään kohtaan s (oletus BOOTH); pieni versio on olohuoneen DJ-pöytä. Valorigi, LED-näyttö ja kaiuttimet reagoivat yleisön vireeseen (paCE)
function drawStage(g,t,beat,resident,s){s=s||BOOTH;const p=P,ce=p?paCE(p):.5,on=!(p&&p.genOff),calm=paCalm(),lite=paLite(),ph=Math.floor(t*8);
 if(s.small){const x=s.x,y=s.y;if(resident)guy(g,x,y-48,DJLOOK,t,false,beat*3);g.fillStyle='#4a3626';g.fillRect(x-50,y-46,100,34);g.fillStyle='#6b4f35';g.fillRect(x-50,y-46,100,6);
  [x-44,x+26].forEach(a=>{g.fillStyle='#15131c';g.fillRect(a,y-66,18,24);g.fillStyle='#4a4660';g.beginPath();g.arc(a+9,y-54,5+beat*1.5,0,7);g.fill()});
  g.fillStyle='#15131c';g.fillRect(x-16,y-54,32,12);g.fillStyle=on?'#9fe8ff':'#2a3a44';g.fillRect(x-13,y-52,26,7);
  if(on)for(let i=0;i<10;i++){g.fillStyle=PA_PAL[(i+ph)%4];g.fillRect(x-47+i*10,y-14,7,3)}return}
 if(p&&p.M&&p.M.v==='turkki'&&s===p.M.booth&&typeof tkStageDraw==='function'){tkStageDraw(g,t,beat,resident,s,ce,on,calm,lite,ph);return} // Turkin kolmiolava (turkki.js)
 g.save();g.translate(s.x-1325,s.y-150);
 // takaseinä, verhot ja LED-näyttö (taajuuspalkit)
 g.fillStyle='#2a1840';g.fillRect(1150,18,350,44);for(let i=0;i<7;i++){g.fillStyle='#3b2260';g.fillRect(1150+i*50,18,25,44)}
 g.fillStyle='#07050f';g.fillRect(1176,22,298,38);
 if(on){const nb=lite?12:20,bw=298/nb;for(let i=0;i<nb;i++){const a=calm?.5:.3+.7*Math.abs(Math.sin(t*(1.7+i*.31)+i*1.9)),hh=Math.min(1,a*(.3+.7*(ce*.75+beat*.4))),H=36*hh;g.fillStyle=hh>.85?'#ff5f7a':PA_PAL[(i*3>>2)%4];g.fillRect(1177+i*bw,59-H,bw-2,H)}
  g.strokeStyle=PA_PAL[Math.floor(t*.4)%4];g.lineWidth=2;g.strokeRect(1176,22,298,38)}
 g.fillStyle='#4a3626';g.fillRect(1150,60,350,72);g.strokeStyle='#33241a';g.lineWidth=1;for(let x=1150;x<=1500;x+=25){g.beginPath();g.moveTo(x,60);g.lineTo(x,132);g.stroke()}
 g.fillStyle='rgba(255,255,255,.06)';g.fillRect(1150,60,350,3);g.fillStyle='#2a1d14';g.fillRect(1150,130,350,9);
 if(on)for(let i=0;i<35;i++){g.fillStyle=(i+ph)%4===0?PA_PAL[(i>>2)%4]:'rgba(60,50,80,.9)';g.fillRect(1150+i*10,131,8,4)}
 // valorigi: ristikko ja valopäät
 g.strokeStyle='#9aa0aa';g.lineWidth=2;g.strokeRect(1150,10,350,9);for(let x=1150;x<1500;x+=14){g.beginPath();g.moveTo(x,10);g.lineTo(x+7,19);g.lineTo(x+14,10);g.stroke()}
 for(let i=0;i<6;i++){const x=1180+i*58;g.fillStyle='#15131c';g.fillRect(x-6,17,12,9);g.fillStyle=on?LCOL[i%4]:'#3a3648';g.beginPath();g.arc(x,27,4.5,0,7);g.fill()}
 // kaiutintornit
 [1164,1446].forEach(x=>{g.fillStyle='#15131c';g.fillRect(x,46,40,82);g.strokeStyle='#3a3648';g.strokeRect(x,46,40,82);
  [68,106].forEach(y=>{g.fillStyle='#2b2838';g.beginPath();g.arc(x+20,y,14+beat*2,0,7);g.fill();g.fillStyle='#4a4660';g.beginPath();g.arc(x+20,y,6+beat*2,0,7);g.fill()});g.fillStyle='#2b2838';g.fillRect(x+4,50,32,5)});
 // bassokaapit lavan reunoilla: kartio sykkii iskuun, merkkivalo kertoo virran
 [1112,1504].forEach((x,i)=>{g.fillStyle='#120f1a';g.fillRect(x,92,36,40);g.strokeStyle='#3a3648';g.lineWidth=1;g.strokeRect(x+.5,92.5,35,39);g.fillStyle='#2b2838';g.beginPath();g.arc(x+18,114,13+(on&&!calm?beat*2.5:0),0,7);g.fill();g.fillStyle='#4a4660';g.beginPath();g.arc(x+18,114,5+(on?beat*1.5:0),0,7);g.fill();g.fillStyle=on?PA_PAL[(i*2)%4]:'#3a3648';g.fillRect(x+4,96,6,3)});
 // lavamonitorit ja kaapelit
 [1235,1325,1415].forEach(x=>{g.fillStyle='#1d1a27';poly(g,[x-16,127,x+16,127,x+11,118,x-11,118]);g.fillStyle='#4a4660';g.fillRect(x-8,121,16,3)});
 g.strokeStyle='rgba(10,8,16,.7)';g.lineWidth=2;g.beginPath();g.moveTo(1262,110);g.quadraticCurveTo(1230,128,1235,122);g.moveTo(1388,110);g.quadraticCurveTo(1420,128,1415,122);g.stroke();
 if(resident)guy(g,1325,108,DJLOOK,t,false,beat*(2+ce*3));
 g.fillStyle='#15131c';g.fillRect(1275,98,100,22);g.fillStyle='#2b2838';g.fillRect(1275,118,100,10);
 [1297,1353].forEach((x,i)=>{g.fillStyle='#3a3648';g.beginPath();g.arc(x,109,9,0,7);g.fill();g.strokeStyle='#7dff6a';g.lineWidth=2;g.beginPath();g.moveTo(x,109);g.lineTo(x+Math.cos(t*4+i)*8,109+Math.sin(t*4+i)*8);g.stroke()});
 g.fillStyle=on?'#c66bff':'#3a3648';g.fillRect(1318,103,14,12);
 if(on){const lv=Math.round((ce*.65+beat*.35)*16);for(let i=0;i<16;i++){g.fillStyle=i<lv?(i>12?'#ff5f7a':PA_PAL[i>8?2:0]):'#2a2838';g.fillRect(1282+i*5.4,121,4,3)} // VU-ledit pöydän reunassa
  [1297,1353].forEach((x,i)=>{g.strokeStyle=PA_PAL[(i*2+Math.floor(t*(calm?0:1)))%4];g.globalAlpha=.5+.4*beat;g.lineWidth=1.5;g.beginPath();g.arc(x,109,11,0,7);g.stroke();g.globalAlpha=1})}
 if(!resident&&p&&p.mode!=='guest')paStageBan(g,t,beat,on); // oma banderolli logolla (omat bileet ja keikat)
 g.restore()}
// ================= Lämmittely: äänitesti, janoiset, yleisön vire, koristeet =================
// Yleisön vire 0–1: fiilis + lämmittelyn kerryttämä yleisömittari; sähkökatko hiljentää
function paCE(p){const c=p.mode==='guest'||p.crowd==null?p.fiilis/100:(p.fiilis*.6+p.crowd*.4)/100;return Math.max(0,Math.min(1,c*(1+(+p.hype||0)/120)))*(p.genOff?.3:1)}
// Lämmittelyn vaikutus palkkioon (0.88–1.25): yleisö, äänitesti ja vinkki. Oletusarvolla 1.
function paPreMul(p){if(!p||p.mode==='guest'||p.crowd==null)return 1;return Math.max(.88,Math.min(1.25,1+Math.max(-.08,Math.min(.12,(p.crowd-35)/100*.22))+(+p.scB||0)+(+p.tipB||0)))}
// Miksauspöytä lavan edessä (ei vierailla): äänitestin paikka
function paMix(M){const b=M.booth,z=M.floors.find(z=>b.x>=z.x&&b.x<=z.x+z.w&&z.y>b.y-30&&z.y<b.y+90);let x=b.x,y;
 if(b.small){x=b.x+(M.flip?-95:95);y=b.y+48}else y=z?z.y+z.h+30:b.y+175;
 x=Math.max(60,Math.min(M.w-60,x));y=Math.min(M.h-60,y);
 M.poi.mix={k:'mix',x,y,n:LL('Miksauspöytä','Mixing Desk'),r:55,ly:50};M.props.push({x,y:y+14,d:paBox('#3a3648','🎚️',46,28,'#c66bff')});M.circ.push({x,y:y+6,r:18});
 M.circ=M.circ.filter(c=>!c.tree||Math.hypot(c.x-x,c.y-y)>90)}
const PA_SC=[{id:'bass',s:LL('Bassot puuroutuvat ja kaiuttimien välistä kuuluu mutinaa.','The bass turns to mush and a mumble leaks out from between the speakers.'),fix:LL('Madalla bassoa (matalaleikkuri)','Cut the bass (low cut)'),n:LL('bassopuuro','bass mush')},
 {id:'hat',s:LL('Hi-hatit viiltävät korvaan kuin kiukkuinen lokki.','The hi-hats stab into your ears like an angry seagull.'),fix:LL('Pehmennä korkeita (hattu-EQ)','Soften the highs (hat EQ)'),n:LL('viiltävät hatit','stabbing hats')},
 {id:'fb',s:LL('Monitori vinkuu: kaiutin kuuntelee itseään.','The monitor is squealing: the speaker is listening to itself.'),fix:LL('Käännä monitoria kauemmas','Turn the monitor further away'),n:LL('kierto','feedback')}];
const PA_TIPS=[LL('Aloita rauhallisesti ja anna kickin hengittää.','Start calmly and let the kick breathe.'),LL('Katso välillä yleisöä, älä vain nappeja.','Look at the crowd now and then, not just the buttons.'),LL('Jos jokin menee pieleen, hymyile ja paina seuraavaa biisiä.','If something goes wrong, smile and hit the next track.'),LL('Metsä rakastaa nousua. Älä pudota liian aikaisin.','The forest loves a build-up. Don\'t drop too early.')];
PA_HEAD.thirst='🥵';PA_HEAD.cop='👮';PA_HEAD.legend='🌟';PA_HEAD.client='🙋';PA_HEAD.tale='📖';PA_HEAD.cook='🥣';
// Yleisön toiveet: huuto, johon pelaaja ehtii vastata ennen kuin aika loppuu
const PA_WISH=[{k:'dance',txt:LL('”TANSSI MEIDÄN KANSSA!”','“DANCE WITH US!”'),need:LL('tanssi 4 osuman putki lattialla','dance a 4-hit streak on the floor')},{k:'water',txt:LL('”VETTÄ, VETTÄ!”','“WATER, WATER!”'),need:LL('juo vettä','drink water')},{k:'chat',txt:LL('”JUTTELE MEILLE!”','“TALK TO US!”'),need:LL('juttele jollekulle','chat with someone')},
 {k:'rest',txt:LL('”HENGÄHDÄ HETKI!”','“TAKE A BREATHER!”'),need:LL('lepää chill-teltassa','rest in the chill tent')},{k:'eat',txt:LL('”MAKKARAA, MAKKARAA!”','“SAUSAGES, SAUSAGES!”'),need:LL('syö jotain ruokapisteellä','eat something at the food stand')}];
function paWishB(p,k){return k==='water'?p.drinks||0:k==='chat'?p.met.length:k==='rest'?p.rests||0:k==='eat'?p.eats||0:p.danced}
function paHl(s){const p=P;if(!p)return;const h=p.hl||(p.hl=[]);if(!h.includes(s))h.push(s)}
function paSoundcheck(){const p=P;if(!p||!p.M.poi.mix)return;for(const k in KEYS)KEYS[k]=0;p.tx=null;
 const sc=p.sc||(p.sc={issue:rnd(PA_SC),tries:0,heard:false,st:0});if(sc.st===2)return toast(LL('🎚️ Äänitesti on jo tehty.','🎚️ The soundcheck is already done.'));
 const fix=i=>{if(i.id===sc.issue.id){sc.st=2;p.scB=.05;p.crowd=cl(p.crowd+10);p.fiilis=cl(p.fiilis+4);paDone('sc',LL('🎚️ Ääni kohdallaan! Kaiuttimet kehräävät. Yleisö +10, setti +5 %.','🎚️ The sound is spot on! The speakers purr. Crowd +10, set +5 %.'))}
  else{sc.tries++;if(sc.tries>=2){sc.st=2;p.scB=-.04;p.crowd=cl(p.crowd-4);p.t-=2;paDone('sc',LL('🎚️ Ääni jäi vähän sutuun. Luotat korviin. Setti −4 %, −2 s.','🎚️ The sound stayed a bit sloppy. You trust your ears. Set −4 %, −2 s.'))}else{p.t-=3;toast(LL('🎚️ Meni vain pahemmaksi! Yritä uudelleen (−3 s).','🎚️ It only got worse! Try again (−3 s).'));paSoundcheck()}}};
 const o=PA_SC.map(i=>({t:i.fix,sub:LL('yritys '+(sc.tries+1)+'/2','attempt '+(sc.tries+1)+'/2'),fn:()=>fix(i)}));
 o.push({t:LL('Kuuntele tarkemmin','Listen more closely'),sub:LL('−3 s · paljastaa vian','−3 s · reveals the fault'),dis:sc.heard,fn:()=>{p.t-=3;sc.heard=true;paSoundcheck()}});o.push({t:LL('Ohita äänitesti','Skip the soundcheck'),sub:LL('ei bonusta eikä sakkoa','no bonus, no penalty')});
 paDlg({title:LL('🎚️ Äänitesti','🎚️ Soundcheck'),text:LL('Pyöräytät testikickin tyhjälle lattialle. ','You spin a test kick across the empty floor. ')+sc.issue.s+(sc.heard?LL(' <b>Vika: ',' <b>Fault: ')+sc.issue.n+'.</b>':'')+LL('<br><small>Onnistunut äänitesti nostaa yleisön vireen ja setin palkkiota.</small>','<br><small>A successful soundcheck lifts the crowd energy and your set pay.</small>'),opts:o})}
// Janoiset tanssijat lattian laidalla: vedenjako lämmittää yleisöä
function paThirst(p){const M=p.M,fl=M.floors;if(p.mode==='guest'||!fl.length)return;const nm=[LL('Hikinen Heikki','Sweaty Heikki'),LL('Läähättävä Liisa','Panting Liisa'),LL('Kuivakurkku-Kalle','Dry-Throat Kalle'),LL('Janoinen Jonna','Thirsty Jonna')].sort(()=>Math.random()-.5),n=p.lvl>=3?4:3;
 for(let i=0;i<n;i++){let x=0,y=0,ok=false;for(let k=0;k<40&&!ok;k++){const z=rnd(fl);x=R(z.x-60,z.x+z.w+60);y=R(z.y+10,z.y+z.h+70);ok=x>30&&y>30&&x<M.w-30&&y<M.h-30&&M.reach(x,y,10)&&Math.hypot(x-M.start.x,y-M.start.y)>200&&!Object.values(M.poi).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||50)+50)&&!p.npcs.some(q=>q.stay&&Math.hypot(q.x-x,q.y-y)<90)}
  if(!ok){const f=M.free();x=f.x;y=f.y}
  const q={type:'thirst',name:nm[i],stay:true,talk:true,x,y,cd:0,ph:R(0,7)};paSolve(q,9,M,2);p.npcs.push(q)}
 p.nThirst=n;p.served=0}
function paThirstTalk(n){const p=P,g=p.mode!=='guest',cost=s=>{if(g)p.t-=s},sub=(s,t)=>(g?'−'+s+' s · ':'')+t,ttl=PA_HEAD.thirst+' '+esc(n.name);
 const done=()=>{n.talk=false;p.served=(p.served||0)+1;const k=p.tasks.find(k=>k.id==='thirst');
  if(k){const nx=p.npcs.find(q=>q.type==='thirst'&&q.talk);if(nx)k.tg=nx;k.t=LL('Jaa vettä janoisille 💧 ('+p.served+'/'+p.nThirst+')','Hand out water to the thirsty 💧 ('+p.served+'/'+p.nThirst+')');if(p.served>=p.nThirst){p.crowd=cl(p.crowd+6);paDone('thirst',LL('💧 Koko lattia nesteytetty! Yleisö +6.','💧 The whole floor is hydrated! Crowd +6.'))}}};
 paDlg({title:ttl,text:LL('"Hhh… onks sulla yhtään vettä? Kurkku on kuiva kuin kuivattu sieni." Pullossasi on vettä: ','"Hhh… got any water? My throat is dry as a dried mushroom." Your bottle has water: ')+(paHas('vesi')?LL('kyllä','yes'):LL('ei, täytä vesipisteellä','no, refill at the water point'))+'.',opts:[
  {t:LL('Anna kulaus omasta pullosta','Give a gulp from your own bottle'),sub:sub(2,LL('vesi −1 · yleisö +9, fiilis +4','water −1 · crowd +9, vibe +4')),dis:!paHas('vesi'),fn:()=>{cost(2);paDrop('vesi');p.crowd=cl(p.crowd+9);p.fiilis=cl(p.fiilis+4);p.xfans+=1;toast(LL('💧 "Sä oot pelastaja!" Yleisö +9','💧 "You\'re a lifesaver!" Crowd +9'));done()}},
  {t:LL('Neuvo vesipisteelle','Point them to the water point'),sub:sub(1,LL('yleisö +3','crowd +3')),fn:()=>{cost(1);p.crowd=cl(p.crowd+3);toast(LL('👉 "Kiitti, tuolla!" Yleisö +3','👉 "Thanks, over there!" Crowd +3'));done()}},
  {t:LL('Ei nyt','Not now')}]})}
function paHeadTip(n){const p=P,good=!!(p.sc&&p.sc.st===2&&p.scB>0);p.tipB=good?.07:.035;p.crowd=cl(p.crowd+(good?8:3));p.fiilis=cl(p.fiilis+3);n.tip2=1;
 toast('🎛️ "'+rnd(PA_TIPS)+'" '+(good?LL('Äänitestisi vakuutti: setti +7 %.','Your soundcheck impressed: set +7 %.'):LL('Setti +3,5 %.','Set +3.5 %.')))}

// ---------- Koristeet: lyhtyköynnökset, UV-kankaat, sienipatsaat, kärkkäät valopylväät ----------
function paDeco(p){const M=p.M,v=M.v,d=p.deco={str:[],obj:[],ff:[],ball:null},fl=M.floors,calm=paCalm(),lite=paLite();
 const near=(x,y,m)=>Object.values(M.poi).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||50)+m)||M.stages.some(s=>Math.hypot(s.x-x,s.y-y)<190)||M.spots.some(s=>Math.hypot(s.x-x,s.y-y)<m)||Math.hypot(M.start.x-x,M.start.y-y)<m;
 const ok=(x,y)=>x>40&&y>50&&x<M.w-40&&y<M.h-30&&!near(x,y,60)&&!M.walls.some(w=>paIn(w,x,y,24))&&!fl.some(z=>paIn(z,x,y,12))&&!!M.reach&&M.reach(x,y,14);
 // sienipatsaat lattioiden reunoilla
 const nm=v==='festival'?8:v==='forest'?5:PA_TH[v]?3:0,TH=PA_TH[v],sk=(TH&&TH.str)||'lan';
 for(let i=0,tr=0;i<nm&&tr<220&&fl.length;tr++){const z=rnd(fl),e=Math.floor(Math.random()*3);let x,y;
  if(e===0){x=R(z.x,z.x+z.w);y=z.y+z.h+R(34,86)}else if(e===1){x=z.x-R(34,86);y=R(z.y+z.h*.2,z.y+z.h)}else{x=z.x+z.w+R(34,86);y=R(z.y+z.h*.2,z.y+z.h)}
  if(!ok(x,y)||d.obj.some(o=>Math.hypot(o.x-x,o.y-y)<100))continue;d.obj.push({k:'mush',x,y,v:i%3,s:R(.85,1.35),ph:R(0,7)});i++}
 // teemakoristeet (kamelit, torit, rukouslipputangot…)
 if(TH)for(const[kind,n]of TH.deco)for(let i=0,tr=0;i<n&&tr<80;tr++){const x=R(60,M.w-60),y=R(110,M.h-50);if(!ok(x,y)||d.obj.some(o=>Math.hypot(o.x-x,o.y-y)<120))continue;d.obj.push({k:'th',t:kind,x,y,ph:R(0,7),s:R(.9,1.15)});i++}
 // UV-kankaat lavan sivuille ja lattioiden kulmiin
 const bs=[];fl.forEach((z,i)=>{if(i<3)bs.push([z.x+10,z.y+z.h+8],[z.x+z.w-10,z.y+z.h+8])});M.stages.forEach(s=>{if(s.small)bs.push([s.x-110,s.y+32],[s.x+110,s.y+32]);else bs.push([s.x-228,s.y+14],[s.x+228,s.y+14])});
 bs.forEach(([x,y],i)=>{if(x>24&&x<M.w-24&&y>60&&y<M.h-10)d.obj.push({k:'ban',x,y,c:i%4,s:v==='livingroom'?.7:1,ph:R(0,7),f:i%3===1})});
 // unisiepparit puiden kylkiin (ulkokentät)
 if(!M.indoor&&fl.length)M.trees.filter(t=>t.y>140&&fl.some(z=>Math.hypot(t.x-(z.x+z.w/2),t.y-(z.y+z.h/2))<560)).sort(()=>Math.random()-.5).slice(0,lite?2:4).forEach(t=>d.obj.push({k:'dc',x:t.x+8,y:t.y+9,ph:R(0,7)}));
 // valopylväät poluille
 if(!M.indoor)M.paths.forEach((a,pi)=>{for(let k=1;k<=3;k++){const u=k/4,iu=1-u,x=iu*iu*iu*a[0][0]+3*iu*iu*u*a[1][0]+3*iu*u*u*a[2][0]+u*u*u*a[3][0]+(k%2?38:-38),y=iu*iu*iu*a[0][1]+3*iu*iu*u*a[1][1]+3*iu*u*u*a[2][1]+u*u*u*a[3][1]+8;
  if(ok(x,y))d.obj.push({k:'post',x,y,c:(k+pi)%4,ph:R(0,7)})}});
 // köynnökset: x0,y0 → x1,y1 painuma sag; kind 'lan' = paperilyhdyt, muuten pikkuvalot
 const str=(x0,y0,x1,y1,sag,kind)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/(kind==='lan'?54:kind==='flag'?22:30))),xc=(x0+x1)/2,yc=(y0+y1)/2+sag*2,s={x0,y0,x1,y1,xc,yc,b:[]};
  for(let i=1;i<n;i++){const u=i/n,iu=1-u;s.b.push({x:iu*iu*x0+2*iu*u*xc+u*u*x1,y:iu*iu*y0+2*iu*u*yc+u*u*y1,c:(i+d.str.length)%4,ph:R(0,7),lan:kind==='lan'&&i%2===1,fl:kind==='flag'})}d.str.push(s)};
 if(!M.indoor){fl.slice(0,3).forEach(z=>{const y=z.y+z.h+30,xa=z.x-26,xb=z.x+z.w+26;d.obj.push({k:'post',x:xa,y,c:0,ph:1},{k:'post',x:xb,y,c:2,ph:2});str(xa,y-66,xb,y-66,26,sk)});
  const ts=M.trees.filter(t=>fl.some(z=>Math.hypot(t.x-(z.x+z.w/2),t.y-(z.y+z.h/2))<420)).sort(()=>Math.random()-.5),used=new Set();let nn=v==='festival'?7:4;
  for(let i=0;i<ts.length&&nn>0;i++){if(used.has(ts[i]))continue;const a=ts[i],b=ts.find(q=>q!==a&&!used.has(q)&&Math.hypot(q.x-a.x,q.y-a.y)>120&&Math.hypot(q.x-a.x,q.y-a.y)<240);if(!b)continue;used.add(a);used.add(b);str(a.x,a.y-46,b.x,b.y-46,22,sk);nn--}
  if(!calm)for(let i=0;i<(lite?10:26);i++)d.ff.push({x:R(40,M.w-40),y:R(60,M.h-40),ph:R(0,7)})}
 else if(v==='livingroom'){str(M.X(60),58,M.X(540),58,12,'bulb');str(M.X(580),58,M.X(900),58,10,'bulb');if(fl[0])d.ball={x:fl[0].x+fl[0].w/2,y:fl[0].y+60}}
 else{str(M.X(520),632,M.X(1090),632,20,'bulb');str(M.X(430),52,M.X(700),52,10,'bulb');str(M.X(1080),52,M.X(1350),52,10,'bulb');if(fl[0])d.ball={x:fl[0].x+fl[0].w/2,y:fl[0].y+fl[0].h*.4}}}
function paBeamS(c){return paSp('bm'+c,48,320,g=>{const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,'rgba('+c+',.9)');gr.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr;g.beginPath();g.moveTo(21,0);g.lineTo(27,0);g.lineTo(46,320);g.lineTo(2,320);g.closePath();g.fill()})}
function paHazeS(){return paSp('hz',128,128,g=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(215,205,255,.55)');gr.addColorStop(1,'rgba(215,205,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)})}
function paMushS(v){return paSp('mu'+v,90,100,g=>{const cap=['#ff4fa3','#3fb4f0','#a855e6'][v],dk=['#a02566','#1f6ea0','#6a2b9c'][v];
 g.fillStyle='#f1e4c8';g.beginPath();g.moveTo(36,96);g.quadraticCurveTo(40,64,38,46);g.lineTo(52,46);g.quadraticCurveTo(50,64,54,96);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.12)';g.fillRect(46,50,6,46);
 g.fillStyle=dk;g.beginPath();g.ellipse(45,47,40,10,0,0,Math.PI*2);g.fill();g.fillStyle=cap;g.beginPath();g.ellipse(45,46,40,36,0,Math.PI,0);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(32,28,14,7,-.5,0,Math.PI*2);g.fill();g.fillStyle='#fff8d6';[[28,36,5],[52,26,6],[62,38,4],[40,18,3.5],[18,42,3]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});
 g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.5;g.beginPath();g.ellipse(45,46,40,36,0,Math.PI,0);g.stroke();
 g.fillStyle=cap;g.beginPath();g.ellipse(20,93,9,6,0,Math.PI,0);g.fill();g.fillStyle='#f1e4c8';g.fillRect(18,93,4,4);g.fillStyle=cap;g.beginPath();g.ellipse(72,94,6,4,0,Math.PI,0);g.fill();g.fillStyle='#f1e4c8';g.fillRect(70,94,3,3)})}
function paLanS(c){return paSp('ln'+c,20,30,g=>{g.fillStyle='#2a1d10';g.fillRect(9,0,2,4);g.fillRect(6,3,8,3);g.fillStyle=PA_LANC[c];g.beginPath();g.ellipse(10,15,8,10,0,0,7);g.fill();g.fillStyle='rgba(255,255,220,.5)';g.beginPath();g.ellipse(10,15,4.5,7,0,0,7);g.fill();
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(2,15);g.lineTo(18,15);g.moveTo(10,5);g.lineTo(10,25);g.stroke();g.fillStyle='#2a1d10';g.fillRect(7,24,6,3);g.fillRect(9,27,2,3)})}
function paBanS(c){return paSp('bn'+c,60,104,g=>{const col=PA_PAL[c],co2=PA_PAL[(c+2)%4];g.fillStyle='#3b2a1a';g.fillRect(2,0,56,4);g.fillRect(0,0,4,8);g.fillRect(56,0,4,8);
 g.fillStyle='#14102a';g.beginPath();g.moveTo(5,4);g.lineTo(55,4);g.lineTo(55,92);g.lineTo(47,100);g.lineTo(38,92);g.lineTo(30,100);g.lineTo(22,92);g.lineTo(13,100);g.lineTo(5,92);g.closePath();g.fill();
 g.strokeStyle=col;g.lineWidth=1.6;g.globalAlpha=.9;[16,11,5].forEach(r=>{g.beginPath();g.arc(30,34,r,0,7);g.stroke()});
 for(let k=0;k<12;k++){const a=k*Math.PI/6;g.beginPath();g.moveTo(30+Math.cos(a)*18,34+Math.sin(a)*18);g.lineTo(30+Math.cos(a)*25,34+Math.sin(a)*25);g.stroke()}
 g.strokeStyle=co2;g.beginPath();g.moveTo(10,70);g.quadraticCurveTo(30,52,50,70);g.moveTo(10,78);g.quadraticCurveTo(30,60,50,78);g.moveTo(30,56);g.lineTo(30,88);g.stroke();g.fillStyle=col;g.beginPath();g.arc(30,34,3,0,7);g.fill();g.globalAlpha=1})}
// Fraktaalibanderolli: sisäkkäiset kolmiot (Sierpinski-tyyliin) ja spiraali UV-kankaalla
function paBanF(c){return paSp('bf'+c,60,104,g=>{const col=PA_PAL[c],co2=PA_PAL[(c+1)%4];g.fillStyle='#3b2a1a';g.fillRect(2,0,56,4);g.fillRect(0,0,4,8);g.fillRect(56,0,4,8);
 g.fillStyle='#120e26';g.beginPath();g.moveTo(5,4);g.lineTo(55,4);g.lineTo(55,94);g.lineTo(30,102);g.lineTo(5,94);g.closePath();g.fill();
 const tri=(x,y,s,d)=>{if(d<=0||s<4)return;g.beginPath();g.moveTo(x,y-s*.87);g.lineTo(x-s/2,y);g.lineTo(x+s/2,y);g.closePath();g.stroke();const h=s/2;tri(x,y-s*.87*.5-0,h,d-1);tri(x-s/4,y,h,d-1);tri(x+s/4,y,h,d-1)};
 g.strokeStyle=col;g.lineWidth=1.1;g.globalAlpha=.9;tri(30,50,40,4);
 g.strokeStyle=co2;g.beginPath();for(let a=0;a<14;a+=.2){const r=1.2+a*1.15;g.lineTo(30+Math.cos(a)*r,76+Math.sin(a)*r*.7)}g.stroke();
 g.fillStyle=col;g.beginPath();g.arc(30,18,2.4,0,7);g.fill();g.globalAlpha=1})}
// Unisieppari: renkaassa verkko, höyhenet ja helmet
function paDcS(){return paSp('dc',44,70,g=>{g.strokeStyle='#d9c08a';g.lineWidth=2;g.beginPath();g.arc(22,18,13,0,7);g.stroke();g.lineWidth=.9;g.strokeStyle='rgba(240,230,200,.85)';
 g.beginPath();for(let k=0;k<8;k++){const a=k*.785;g.moveTo(22,18);g.lineTo(22+Math.cos(a)*13,18+Math.sin(a)*13)}g.arc(22,18,8,0,7);g.moveTo(30,18);g.arc(22,18,4,0,7);g.stroke();
 g.strokeStyle='#8a6a40';g.lineWidth=1;g.beginPath();[[14,29,38],[22,31,52],[30,29,40]].forEach(([x,y,e])=>{g.moveTo(x,y);g.lineTo(x,e)});g.stroke();
 [['#ff7ad1',14,38],['#7dff6a',22,52],['#4fc3ff',30,40]].forEach(([c,x,y])=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y+7,3,8,0,0,7);g.fill();g.fillStyle='#f4ead0';g.beginPath();g.arc(x,y-4,1.6,0,7);g.fill()});
 g.fillStyle='#c66bff';g.beginPath();g.arc(22,5,1.8,0,7);g.fill()})}
function paDawnS(){return paSp('dawn',64,128,g=>{const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,196,110,.0)');gr.addColorStop(.45,'rgba(255,140,90,.55)');gr.addColorStop(1,'rgba(150,90,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,128)})}
// Koristeolio y-lajitteluun
function paDecoObj(g,o,t){
 if(o.k==='mush'){const w=90*o.s,h=100*o.s;shadow(g,o.x,o.y,30*o.s);g.drawImage(paMushS(o.v),o.x-w/2,o.y-h*.96,w,h)}
 else if(o.k==='th')paThDraw(g,o,t);
 else if(o.k==='ban'){const w=60*o.s,h=104*o.s;g.save();g.translate(o.x,o.y);g.rotate(Math.sin(t*1.3+o.ph)*.022);g.globalAlpha=.94;g.drawImage(o.f?paBanF(o.c):paBanS(o.c),-w/2,-h,w,h);g.restore()}
 else if(o.k==='dc'){g.save();g.translate(o.x,o.y-40);g.rotate(Math.sin(t*1.1+o.ph)*.09);g.drawImage(paDcS(),-22,-8,44,70);g.restore()}
 else{g.fillStyle='rgba(0,0,0,.25)';ell(g,o.x,o.y,6,2);g.fillStyle='#3b2a1a';g.fillRect(o.x-2,o.y-66,4,66);g.drawImage(paLanS(o.c),o.x-10,o.y-86,20,30)}}
// Tanssija reagoi vireeseen: matala = puhelinta räpläten, korkea = kädet ylhäällä ja hyppyjä tahtiin
function paDancer(g,n,L,t,ce,on){const bp=Math.abs(Math.sin(t*Math.PI*2.45+n.ph*.35)),j=on?(1+ce*7)*(.3+.7*bp)*(ce<.2?.5:1):0;
 if(ce<.25&&n.ph>4.4&&n.ph<5.2){shadow(g,n.x,n.hy,13);paEmo(g,'🧘',n.x,n.hy-11,24);return} // matalalla vireellä osa väestä istuskelee nurmella
 guy(g,n.x,n.hy,L,t*(.6+ce),false,j);if(!on)return;
 if(ce>.5){const a=Math.sin(t*5+n.ph)*4*ce,st=Math.floor(n.ph)%7,hy=n.hy-26-j,gl=PA_PAL[Math.floor(n.ph*3)%4],tip=[];g.strokeStyle=L.skin;g.lineWidth=2;g.beginPath(); // neljä tanssityyliä: aalto, vuorokädet, nyrkki ilmaan, sivuheilunta
  if(st===0){g.moveTo(n.x-5,hy);g.lineTo(n.x-9+a,n.hy-40-j-bp*3);g.moveTo(n.x+5,hy);g.lineTo(n.x+9-a,n.hy-40-j-bp*3)}
  else if(st===1){const u=Math.sin(t*Math.PI*2.45+n.ph)>0,l=u?17:8,r=u?8:17;g.moveTo(n.x-5,hy);g.lineTo(n.x-8,hy-l);g.moveTo(n.x+5,hy);g.lineTo(n.x+8,hy-r);tip.push([n.x-8,hy-l],[n.x+8,hy-r])}
  else if(st===2){const fy=hy-15-bp*5;g.moveTo(n.x+5,hy);g.lineTo(n.x+10,fy);g.moveTo(n.x-5,hy);g.lineTo(n.x-7,hy-4);tip.push([n.x+10,fy])}
  else if(st===3){g.moveTo(n.x-5,hy);g.lineTo(n.x-13,hy-8+a);g.moveTo(n.x+5,hy);g.lineTo(n.x+13,hy-8-a)}
  else if(st===4){const hh=n.hy-47-j-bp*4;g.moveTo(n.x-5,hy);g.lineTo(n.x-11,hh);g.moveTo(n.x+5,hy);g.lineTo(n.x+11,hh);tip.push([n.x-11,hh],[n.x+11,hh])} // V-kädet korkealla
  else if(st===5){g.moveTo(n.x+5,hy);g.lineTo(n.x+10,hy-9);g.moveTo(n.x-5,hy);g.lineTo(n.x-8,hy-3)} // hehkutikku piirtää ympyrää
  else{g.moveTo(n.x+5,hy);g.lineTo(n.x+11,hy-8)} // unisieppari
  g.stroke();if(ce>.62&&tip.length&&!paCalm()){g.fillStyle=gl;for(const q of tip)g.fillRect(q[0]-1.5,q[1]-3,3,5)}
  if(st===5&&!paCalm()){const cx=n.x+10,cy=hy-13,aa=t*7+n.ph;g.fillStyle=gl;for(let k=0;k<5;k++){g.globalAlpha=.9-k*.17;g.fillRect(cx+Math.cos(aa-k*.45)*8-1.5,cy+Math.sin(aa-k*.45)*8-1.5,3,3)}g.globalAlpha=1}
  else if(st===6){const cx=n.x+12,cy=hy-17,sp=t*(.6+ce*1.4)+n.ph;g.strokeStyle='#e8d9b0';g.lineWidth=1.3;g.beginPath();g.arc(cx,cy,5.5,0,7);for(let k=0;k<3;k++){g.moveTo(cx,cy);g.lineTo(cx+Math.cos(sp+k*2.09)*5.5,cy+Math.sin(sp+k*2.09)*5.5)}g.stroke();
   g.strokeStyle=gl;g.lineWidth=1.2;g.beginPath();for(let k=-1;k<=1;k++){g.moveTo(cx+k*3,cy+5.5);g.lineTo(cx+k*3+Math.sin(t*3+k+n.ph)*1.5,cy+11)}g.stroke()}}
 if(ce<.28&&n.ph>5.2)paEmo(g,'📱',n.x+8,n.hy-50,11);else if(ce>.72&&n.ph<1.1)paEmo(g,n.ph<.55?'♪':'✨',n.x+6,n.hy-52-(t*20+n.ph*9)%10,11)}
// Ylätaso: köynnösvaijerit, roikkuvat lyhdyt ja diskopallo
function paTop(g,p,vis,t){const d=p.deco;if(!d)return;g.lineWidth=1.2;g.strokeStyle='rgba(20,14,10,.75)';
 for(const s of d.str){if(!(vis(s.x0,s.y0)||vis(s.x1,s.y1)||vis(s.xc,s.yc)))continue;g.beginPath();g.moveTo(s.x0,s.y0);g.quadraticCurveTo(s.xc,s.yc,s.x1,s.y1);g.stroke();
  for(const b of s.b){if(!vis(b.x,b.y))continue;if(b.lan)g.drawImage(paLanS(b.c),b.x-10,b.y-2+Math.sin(t*1.6+b.ph)*1.5,20,30);else if(b.fl){g.fillStyle=PA_FLG[Math.floor(b.ph)%5];g.fillRect(b.x-3,b.y+1+Math.sin(t*3+b.ph)*1.2,7,9)}}}
 const b=d.ball;if(b&&vis(b.x,b.y)){const a=t*.8;g.strokeStyle='rgba(200,200,220,.6)';g.beginPath();g.moveTo(b.x,b.y-60);g.lineTo(b.x,b.y-13);g.stroke();g.fillStyle='#c9cfe0';g.beginPath();g.arc(b.x,b.y,14,0,7);g.fill();
  g.strokeStyle='rgba(90,100,130,.55)';g.lineWidth=1;g.beginPath();for(let k=-2;k<=2;k++){g.moveTo(b.x-14,b.y+k*5);g.lineTo(b.x+14,b.y+k*5)}for(let k=0;k<5;k++){const x=b.x+Math.sin(a+k*.63)*12;g.moveTo(x,b.y-13);g.lineTo(x,b.y+13)}g.stroke();
  g.fillStyle='#fff';for(let k=0;k<4;k++){const sa=a*1.7+k*1.6;g.fillRect(b.x+Math.cos(sa)*9-1,b.y+Math.sin(sa*1.3)*9-1,2,2)}}}
// Sumu: lavan edessä leijuva kevyt usva ja savusuihkut (sprite, ei gradientteja per frame)
function paHaze(g,p,vis,t,ce,beat,on){const M=p.M,calm=paCalm(),lite=paLite(),n=calm?3:lite?4:8,base=M.v==='club'?.11:M.v==='livingroom'?.04:.07,sp=paHazeS();
 M.stages.forEach((s,si)=>{if(!(vis(s.x,s.y+150)||vis(s.x,s.y+60)))return;const k=s.small?.5:1;
  for(let i=0;i<n;i++){const ph=i*2.4+si,x=s.x+Math.sin((calm?0:t*(.05+i*.012))+ph)*230*k,y=s.y+(60+(i*83)%260)*k+(calm?0:Math.cos(t*.04*(i+1)+ph)*30),r=(130+(i*37)%70)*k;
   g.globalAlpha=Math.min(.24,(base+.05*ce)*(on?1:.4));g.drawImage(sp,x-r,y-r,r*2,r*2)}
  if(on&&!calm&&!s.small)for(let j=0;j<2;j++){const u=(t*.28+j*.5+si*.2)%1,r=40+u*110;g.globalAlpha=(1-u)*(.14+.12*ce);g.drawImage(sp,s.x+(j?110:-110)-r,s.y-4+u*40-r*.6,r*2,r*1.2)}});
 g.globalAlpha=1}
// Liikkuvat valokeilat ja lattiapisteet lavalta
function paBeams(g,s,si,t,ce,beat){const lite=paLite(),calm=paCalm(),n=lite?4:6,L=300+ce*110,wd=48*(1+ce*.3);
 for(let i=0;i<n;i++){const sx=s.x-145+i*(290/(n-1)),ang=(calm?Math.sin(i*1.7)*.35:Math.sin(t*(.55+i*.13)+i*1.3+si)*.85)+(i%2?-1:1)*beat*.06,col=PA_LC[i%4];
  g.save();g.translate(sx,s.y-128);g.rotate(ang);g.globalAlpha=Math.min(.6,.12+.2*ce+.14*beat);g.drawImage(paBeamS(col),-wd/2,0,wd,L);g.restore();
  paGlow(g,sx-Math.sin(ang)*L*.88,s.y-128+Math.cos(ang)*L*.88,46+ce*26,col,.2+.2*beat)}
 // laserit: viuhka lavalta, väri teeman mukaan; kovalla vireellä lisää säteitä ja tahtiin sykkivä kirkkaus
 const lz={club:'#7dff6a',festival:'#7dff6a',beach:'#ff4fa3',desert:'#ffb347',mountain:'#4fc3ff',turkki:'#c66bff',forest:'#7dff6a'}[P.M.v];
 if(!calm&&lz&&(!lite||ce>.5)&&(P.M.v!=='forest'||ce>.55)){const nl=lite?3:ce>.7?8:5;g.strokeStyle=lz;g.lineWidth=1.2;
  for(let i=0;i<nl;i++){const a=Math.PI/2+Math.sin(t*.8+i*1.2+si)*.9+(i%2?beat*.05:-beat*.05);g.globalAlpha=Math.min(.75,.28+.3*ce+.2*beat);g.beginPath();g.moveTo(s.x+(i-(nl-1)/2)*(nl>6?22:30),s.y-120);g.lineTo(s.x+(i-(nl-1)/2)*(nl>6?22:30)+Math.cos(a)*430,s.y-120+Math.sin(a)*430);g.stroke()}}}
// Kevyt (lighter) tehosteet: lattiavalot, diskopisteet, koristeiden hehku, tulikärpäset
function paFx(g,p,vis,t,ce,beat,on){const M=p.M,lite=paLite(),calm=paCalm(),v=M.v,d=p.deco;
 if(on)M.floors.forEach(z=>{if(!(vis(z.x,z.y)||vis(z.x+z.w,z.y+z.h)||vis(z.x+z.w/2,z.y+z.h/2)))return;
  if(v==='club'){const st=lite?80:40,e=.1+.32*ce+.2*beat;for(let i=0;i*st<z.w;i++)for(let j=0;j*st<z.h;j++){const q=calm?((i+j)%3===0?.1:0):Math.pow(Math.max(0,Math.sin(t*2.4+i*.7*(st/40)+j*1.1+((i*j)%3))),5)*e;if(q<.03)continue;g.globalAlpha=Math.min(.6,q);g.fillStyle=PA_PAL[(i+j+Math.floor(t))&3];g.fillRect(z.x+i*st+3,z.y+j*st+3,Math.min(st,z.w-i*st)-6,Math.min(st,z.h-j*st)-6)}}
  else{const cx0=z.x+z.w/2,cy0=z.y+z.h/2,R0=Math.min(z.w,z.h)*.36;paGlow(g,cx0,cy0,R0*1.25,PA_LC[Math.floor(t*.3)%4],.1+.16*ce);g.globalAlpha=(.1+.22*ce)*(.4+.6*beat);g.strokeStyle=PA_PAL[Math.floor(t*.5)%4];g.lineWidth=3;g.beginPath();g.arc(cx0,cy0,R0*(1+beat*.04),0,7);g.stroke()}});
 if(d&&d.ball&&on&&!calm&&vis(d.ball.x,d.ball.y)){const b=d.ball,a=t*.5;for(let k=0;k<(lite?6:12);k++){const aa=a+k*.52,rd=60+(k%3)*55;paGlow(g,b.x+Math.cos(aa)*rd*1.8,b.y+90+Math.sin(aa)*rd*.8,16,k%2?'255,255,255':PA_LC[k%4],.3)}}
 if(d){for(const o of d.obj){if(!vis(o.x,o.y))continue;
   if(o.k==='mush')paGlow(g,o.x,o.y-34*o.s,72*o.s,PA_MC[o.v],Math.max(.05,.26+.16*Math.sin(t*2+o.ph)+.14*ce));
   else if(o.k==='ban')paGlow(g,o.x,o.y-48*o.s,58*o.s,PA_LC[o.c],.13+.1*ce+(o.f&&!calm?.05*Math.sin(t*2+o.ph):0));
   else if(o.k==='dc')paGlow(g,o.x,o.y-26,30,'255,190,235',.12+.1*ce+(calm?0:.05*Math.sin(t*1.5+o.ph)));
   else if(o.k==='th'){const e=o.t==='stonelan'?['255,190,90',28,46]:o.t==='fluo'?[PA_LC[Math.floor(o.ph)%4],40,64]:o.t==='stupa'?['255,220,140',50,50]:o.t==='tritent'?['255,190,90',18,44]:null;if(e)paGlow(g,o.x,o.y-e[1],e[2],e[0],.22+.1*Math.sin(t*2+o.ph)+.12*ce)}
   else paGlow(g,o.x,o.y-72,54,'255,190,90',.38+.08*Math.sin(t*3+o.ph))}
  for(const s of d.str){if(!(vis(s.x0,s.y0)||vis(s.x1,s.y1)||vis(s.xc,s.yc)))continue;
   for(const b of s.b){if(!vis(b.x,b.y))continue;if(b.lan)paGlow(g,b.x,b.y+13,46,PA_LC[b.c],.3+.1*Math.sin(t*2+b.ph));
    else if(!b.fl){g.globalAlpha=calm?.8:.55+.4*Math.sin(t*3+b.ph);g.fillStyle=PA_PAL[b.c];g.fillRect(b.x-1.5,b.y+3,3,3);if(!lite)paGlow(g,b.x,b.y+4,14,PA_LC[b.c],.3)}}}
  if(!calm)for(const f of d.ff){const x=f.x+Math.sin(t*.6+f.ph)*30,y=f.y+Math.cos(t*.45+f.ph*1.3)*20;if(vis(x,y))paGlow(g,x,y,10,'200,255,120',.15+.5*Math.max(0,Math.sin(t*2+f.ph*3)))}}
 g.globalAlpha=1}
// Esirenderöidyt hehkut ja pimeysvinjetti (ei gradientteja joka framella)
const PA_GL={};let PA_VIGS=null;
function paGl(c){return PA_GL[c]||(PA_GL[c]=spr(64,64,g=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba('+c+',1)');gr.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}))}
function paGlow(g,x,y,r,c,a){g.globalAlpha=a;g.drawImage(paGl(c),x-r,y-r,r*2,r*2)}
function paVig(){return PA_VIGS||(PA_VIGS=spr(400,260,g=>{const gr=g.createRadialGradient(200,130,20,200,130,74);gr.addColorStop(0,'rgba(0,0,6,0)');gr.addColorStop(1,'rgba(0,0,6,.94)');g.fillStyle=gr;g.fillRect(0,0,400,260)}))}
const PA_LC=['125,255,106','198,107,255','255,179,71','79,195,255'];
function paT(g,t,x,y,s,col,al){g.font='600 '+(s||12)*fsK()+'px system-ui,sans-serif';g.textAlign=al||'left';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)}
function paEmo(g,e,x,y,s){s=s||18;if(!paEmoOk(e)){paEmoFb(g,e,x,y,s);return}g.font=s+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(e,x,y)}
// Teemakohtaiset ilmahiukkaset (ruututasossa, ei tilaa): aavikon hiekkatuuli, vuoren lumi, japanilaisen metsän terälehdet, rannan UV-kuplat
function paAmb(g,p,t){const v=p.M.v;if(paCalm()||!({desert:1,jforest:1,mountain:1,beach:1,turkki:1})[v])return;const n=paLite()?12:26;g.save();
 for(let i=0;i<n;i++){const u=i*.6180339%1,w=i*.3819661%1;
  if(v==='desert'){g.globalAlpha=.16+.14*w;g.fillStyle='#e8c88a';g.fillRect(((u*W+t*(70+w*60))%(W+40))-20,w*H+Math.sin(t*.7+i)*14,6+w*8,1.5)}
  else if(v==='turkki'){if(i===0){const k=(t*.12)%1;if(k<.06){const u=k/.06;g.globalAlpha=1-u;g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(120+u*330,30+u*90);g.lineTo(120+u*330-46,30+u*90-28);g.stroke()}}else{g.globalAlpha=.35+.3*Math.sin(t*2+i);g.fillStyle='#dfe8ff';g.fillRect((u*W+Math.sin(t*.4+i)*22)%W,(w*H+t*5)%H,1.6,1.6)}}
  else if(v==='mountain'){g.globalAlpha=.55;g.fillStyle='#f4f8ff';const s=2+u*1.5;g.fillRect(((u*W+Math.sin(t*.6+i)*18+t*8)%(W+20))-10,(w*H+t*(28+u*30))%(H+10)-5,s,s)}
  else if(v==='jforest'){g.globalAlpha=.7;g.fillStyle=i%3?'#ffb6cf':'#ff8fb0';g.translate(((u*W+Math.sin(t*.8+i*2)*30+t*12)%(W+30))-15,(w*H+t*(22+u*16))%(H+20)-10);g.rotate(t*1.5+i);g.fillRect(-2.5,-1.5,5,3);g.setTransform(1,0,0,1,0,0)}
  else{g.globalAlpha=.4;g.strokeStyle=i%2?'#4fe8ff':'#ff7ad1';g.lineWidth=1;g.beginPath();g.arc((u*W+Math.sin(t*.9+i)*16)%W,H-((w*H+t*(24+u*20))%H),2+u*3,0,7);g.stroke()}}
 g.restore();g.globalAlpha=1}
function paScreen(wx,wy){const p=P,c=cam(),a=p.spinA,dx=(wx-c.x-W/2)*p.mirA,dy=wy-c.y-H/2,cs=Math.cos(a),sn=Math.sin(a);return[W/2+dx*cs-dy*sn,H/2+dx*sn+dy*cs]}
function drawParty(){
 const p=P,M=p.M,c=cam(),t=p.time,g=cx,fx=p.fx,po=M.poi,on=!p.genOff,beat=on?Math.abs(Math.sin(t*Math.PI*2.45)):0,guest=p.mode==='guest';
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const hs=Math.max(p.sek,fx.col>0?70:0);
 g.filter=hs>40?'hue-rotate('+(Math.round(t*40*(hs/50))%360)+'deg) saturate('+(1+hs/60).toFixed(2)+')':'none';
 g.fillStyle=M.bgc;g.fillRect(0,0,W,H);
 const wob=p.sek>40?(p.sek-40)/60:0,tf=wob>0||p.spinA>.01||p.mirA<.99,mir=Math.abs(p.mirA)<.05?.05:p.mirA;
 g.translate(W/2,H/2);if(tf){g.rotate(Math.sin(t*1.1)*wob*.12+p.spinA);g.scale((1+Math.sin(t*1.7)*wob*.06)*mir,1+Math.cos(t*1.3)*wob*.06)}g.translate(-W/2-c.x,-H/2-c.y);
 if(tf)g.drawImage(p.bg,0,0);else g.drawImage(p.bg,c.x,c.y,W,H,c.x,c.y,W,H);
 const ce=paCE(p),mg=tf?280:80,vis=(x,y)=>x>c.x-mg&&x<c.x+W+mg&&y>c.y-mg+30&&y<c.y+H+mg+20,E=[];
 M.stages.forEach(s=>{if(vis(s.x,s.y-60)||vis(s.x-170,s.y)||vis(s.x+170,s.y))drawStage(g,t,beat,guest||s!==M.booth,s)});
 M.bars.forEach(b=>{if(!b.open){g.fillStyle='#c43050';g.fillRect(b.x,b.y+2,b.w,4);g.fillStyle='#ffd84a';g.fillRect(b.x,b.y-8,4,16);g.fillRect(b.x+b.w-4,b.y-8,4,16)}});
 // y-lajiteltavat: rekvisiitta, puut, hahmot, poimittavat, pelaaja
 M.props.forEach(o=>{if(vis(o.x,o.y))E.push({y:o.y,f:()=>o.d(g,o.x,o.y,t)})});
 (p.deco?p.deco.obj:[]).forEach(o=>{if(vis(o.x,o.y))E.push({y:o.y,f:()=>paDecoObj(g,o,t)})});
 (p.lit||[]).forEach(o=>{if(vis(o.x,o.y))E.push({y:o.y,f:()=>paDecoObj(g,{k:'post',x:o.x,y:o.y,c:o.c,ph:0},t)})});
 p.trees.forEach(tr=>{if(vis(tr.x,tr.y))E.push({y:tr.y+8,f:()=>g.drawImage(tr.s||(tr.s=paTreeS(M.v)),tr.x-24,tr.y-50)})});
 const ani=(n,x,y)=>{if(fx.ani>0)paEmo(g,n.an||(n.an=rnd(PA_ANI)),x,y-28,22)};
 p.npcs.forEach(n=>{if(!vis(n.x,n.y)||(n.type==='d'&&(n.w||0)>(p.wave||0)))return;if(n.type==='dog'){E.push({y:n.y,f:()=>{shadow(g,n.x,n.y,12);paEmo(g,'🐕',n.x,n.y-10-Math.abs(Math.sin(t*5+n.ph))*3,26);if(n.talk)bubble(g,n.x+12,n.y-40,'!','#7dff6a')}});return}
  const L=n.L||(n.L=mkLook());
  if(n.type==='d')E.push({y:n.hy,f:()=>{paDancer(g,n,L,t,ce,on);ani(n,n.x,n.hy)}});
  else E.push({y:n.y,f:()=>{const d=Math.hypot(n.x-p.x,n.y-p.y);guy(g,n.x,n.y,L,t+n.ph,!n.stay);ani(n,n.x,n.y);
   if(n.stay){if(n.talk)bubble(g,n.x+12,n.y-44,n.type==='promo'?'€':n.type==='artist'?'♪':n.type==='thirst'?'💧':n.type==='bounce'?(p.pass?'✓':'X'):n.type==='legend'?'★':'!',n.type==='bounce'&&!p.pass||n.type==='nb'||n.type==='cop'?'#ff5f7a':n.type==='legend'?'#ffd84a':'#7dff6a');else if(n.q&&!n.q.done)bubble(g,n.x+12,n.y-44,'…','#4fc3ff')}
   else if(n.msg)bubble(g,n.x+12,n.y-44,'✉','#4fc3ff');
   else if(n.cd<=0&&d<230&&(n.type!=='guard'||p.sek>45))bubble(g,n.x+12,n.y-44,n.type==='f'?'!':n.type==='fan'?'♥':n.type==='guard'?'!':'?',n.type==='f'?'#ffd84a':n.type==='fan'?'#ff7ad1':n.type==='guard'?'#ff5f7a':'#c66bff')}})});
 p.picks.forEach(k=>{if(!vis(k.x,k.y)||(k.far&&Math.hypot(k.x-p.x,k.y-p.y)>140))return;E.push({y:k.y,f:()=>{g.fillStyle='rgba(255,255,255,'+(.12+.2*Math.abs(Math.sin(t*3))).toFixed(2)+')';ell(g,k.x,k.y,24,9);
  if(k.holder){guy(g,k.x,k.y,k.holder,t,false);paEmo(g,k.e,k.x+16,k.y-44,15)}else paEmo(g,k.e,k.x,k.y-12-Math.sin(t*3+k.x)*3,18)}})});
 E.push({y:p.y,f:()=>{guy(g,p.x,p.y,PLOOK,t,moving(p),p.combo>0?beat*4:0);if(p.crate===1){g.fillStyle='#a8763e';g.fillRect(p.x-9,p.y-52,18,12);g.strokeStyle='#6b4a22';g.lineWidth=1.5;g.strokeRect(p.x-9,p.y-52,18,12)}
  if(p.sek>60)for(let k=0;k<3;k++){const a=t*4+k*2.1;g.fillStyle='#ffd84a';g.fillRect(p.x+Math.cos(a)*11-1.5,p.y-42+Math.sin(a)*3-1.5,3,3)}
  if(fx.spd>0||p.boost>0){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;for(let k=0;k<3;k++){g.beginPath();g.moveTo(p.x-p.vx*.08-6+k*6,p.y-8-k*7);g.lineTo(p.x-p.vx*.2-6+k*6,p.y-8-k*7-p.vy*.12);g.stroke()}}}});
 paK12Draw(g,p,vis,E,t,ce,on);
 E.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
 p.conf.forEach(k=>{g.globalAlpha=Math.min(1,k.l*2.5);g.fillStyle=k.c;g.fillRect(k.x,k.y,4,4)});g.globalAlpha=1;
 if(p.rings)for(const r of p.rings){const u=r.t/.6;g.globalAlpha=(1-u)*.8;g.strokeStyle=r.g?'#ffd84a':'#7dff6a';g.lineWidth=r.g?3:2;g.beginPath();g.ellipse(r.x,r.y,10+u*(r.g?58:38),(10+u*(r.g?58:38))*.42,0,0,7);g.stroke()}g.globalAlpha=1;
 paTop(g,p,vis,t);paHaze(g,p,vis,t,ce,beat,on);
 // tanssirengas: osu, kun rengas kutistuu hahmoon
 if(onFloor()&&on&&!dlg){const ph=(t*2.45)%1;g.strokeStyle='rgba(125,255,106,'+(.25+.6*ph).toFixed(2)+')';g.lineWidth=2.5;g.beginPath();g.ellipse(p.x,p.y,14+(1-ph)*34,(14+(1-ph)*34)*.42,0,0,7);g.stroke()}
 // yö, aamunkoitto ja valot
 const dawn=guest?Math.max(0,Math.min(1,(p.night-.7)/.35)):0,dk=Math.max(.05,M.dk*(1-dawn*.85)+(on?0:.22));
 g.fillStyle='rgba(6,3,25,'+dk.toFixed(2)+')';g.fillRect(c.x-320,c.y-320,W+640,H+640);
 if(dawn>0){g.fillStyle='rgba(255,150,80,'+(dawn*.14).toFixed(2)+')';g.fillRect(c.x-320,c.y-320,W+640,H+640)}
 g.globalCompositeOperation='lighter';
 if(po.fire&&vis(po.fire.x,po.fire.y))paGlow(g,po.fire.x,po.fire.y-6,(170+beat*8)*(p.rain>0?.7:1),'255,150,50',.38);
 if(vis(po.gate.x,po.gate.y))paGlow(g,po.gate.x,po.gate.y-50,110,'255,220,150',.2);
 if(vis(po.water.x,po.water.y))paGlow(g,po.water.x,po.water.y-20,80,'90,180,255',.18);
 if(vis(po.chill.x,po.chill.y))paGlow(g,po.chill.x,po.chill.y-20,120,'255,120,210',.16);
 paGlow(g,p.x,p.y-14,p.lamp?190:120,'255,255,255',p.lamp?.2:.1);
 if(on)M.stages.forEach((s,si)=>{if(!(vis(s.x,s.y+150)||vis(s.x-250,s.y+250)||vis(s.x+250,s.y+250)||vis(s.x,s.y-60)))return;const k=s.small?.45:1;
  paGlow(g,s.x,s.y-60,330*k,'160,80,255',.28);
  PA_LC.forEach((col,i)=>paGlow(g,s.x+Math.sin(t*.9+i*1.6+si)*220*k,s.y+195*k+Math.cos(t*.7+i*2+si)*125*k,95*k+10,col,(.5+.5*beat)*.33));
  for(let i=0;i<5;i++)paGlow(g,s.x+Math.sin(t*.21+i*2.1+si)*210*k,s.y+90*k+Math.cos(t*.16+i)*60*k,120*k,'210,210,230',.07+(M.v==='club'?.05:0));
  if(!s.small)paBeams(g,s,si,t,ce,beat)});
 paFx(g,p,vis,t,ce,beat,on);
 for(const o of p.lit||[])if(vis(o.x,o.y))paGlow(g,o.x,o.y-72,70,PA_LC[o.c],.3+.1*Math.sin(t*3+o.c)); // sytytetyt lyhdyt
 // CO2-tykit: lavan reunoilta valkoinen suihku joka kahdeksannella iskulla (ei reduceFx:llä)
 if(on&&!paCalm()&&ce>.55)M.stages.forEach(s=>{if(s.small||!vis(s.x,s.y+60))return;const u=(t*2.45/8)%1;if(u<.3){const k=u/.3;for(const sx of[-190,190])for(let j=0;j<4;j++)paGlow(g,s.x+sx+Math.sin(j*2+t*3)*8,s.y-10-k*(40+j*34),22+j*9+k*16,'235,240,255',(1-k)*.38)}});
 // stroboskooppi: kovalla vireellä joka toisella iskulla valkoinen välähdys lavan edessä (~1,2 Hz, ei reduceFx:llä)
 if(on&&!paCalm()&&ce>.78&&beat>.93&&Math.floor(t*2.45)%2===0)M.stages.forEach(s=>{if(vis(s.x,s.y+120))paGlow(g,s.x,s.y+110*(s.small?.45:1),s.small?150:340,'255,255,255',.34)});
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 for(const k in po){const o=po[k];if(o.n&&vis(o.x,o.y))label(paTx(o.n),o.x,o.y-(o.ly||48))}
 M.stages.forEach(s=>{if(!s.small&&vis(s.x,s.y-100))label(paTx(s.n),s.x,s.y-152,13,s===M.booth&&p.stageKnown&&!guest?'#ffd84a':'#fff')});
 M.dark.forEach(z=>{if(vis(z.x+z.w/2,z.y+z.h/2))label(paTx(z.n),z.x+z.w/2,z.y+18,12,'#9a8fc4')});
 p.npcs.forEach(n=>{if(n.stay&&n.talk&&Math.hypot(n.x-p.x,n.y-p.y)<140)label(paTx(n.name),n.x,n.y-58,11,'#ffd84a')});
 // nuolet: oranssi = seuraava pakollinen, sininen = sivutehtävä; pimeässä ja savussa suunta katoaa
 const blind=(p.dark&&!p.lamp)||p.smoke>0,arrow=(tg,col,hol)=>{const a=Math.atan2(tg.y-p.y,tg.x-p.x);g.save();g.translate(p.x+Math.cos(a)*46,p.y-14+Math.sin(a)*46);g.rotate(a);g.fillStyle=col;poly(g,[12,0,-6,-8,-6,8]);if(hol){g.fillStyle='#15101f';poly(g,[6.5,0,-2.5,-4,-2.5,4])}g.restore()}; // K20: sivutehtävän nuoli on onttona (muoto, ei vain väri)
 const nx=paNext(),tg=paTg(nx),side=paTg(p.tasks.find(k=>!k.done&&k.opt&&paTg(k)));
 if(blind){if(tg||side)label('?',p.x,p.y-64,18,'#ffb347')}else{if(tg)arrow(tg,'#ffb347');if(side&&side!==tg)arrow(side,'#4fc3ff',true)}
 // ruututason efektit
 g.setTransform(1,0,0,1,0,0);g.filter='none';
 const[sx,sy]=paScreen(p.x,p.y);
 if(fx.dbl>0){g.globalAlpha=.42;g.drawImage(cv,10+Math.sin(t*2)*14,Math.cos(t*1.6)*7);g.globalAlpha=1}
 if(fx.slow>0){g.fillStyle='rgba(80,140,255,.13)';g.fillRect(0,0,W,H)}
 paAmb(g,p,t);
 if(dawn>0){g.globalAlpha=Math.min(.6,dawn*.7);g.drawImage(paDawnS(),0,0,W,200); // aamunkoitto: taivaanranta, nouseva aurinko ja linnut
  g.save();g.beginPath();g.rect(0,0,W,112);g.clip();g.globalAlpha=Math.min(.9,dawn*1.2);g.fillStyle='#ffe6a0';g.beginPath();g.arc(240,134-dawn*74,20+dawn*5,0,7);g.fill();g.restore();
  if(dawn>.3&&!paCalm()){g.globalAlpha=Math.min(.8,dawn);g.strokeStyle='rgba(20,12,30,.8)';g.lineWidth=1.3;g.beginPath();for(let i=0;i<5;i++){const x=((t*(46+i*7)+i*190)%(W+80))-40,y=122+i*13+Math.sin(t*2+i)*6,w=5+Math.sin(t*9+i*2)*3;g.moveTo(x-7,y-w*.4);g.lineTo(x,y);g.lineTo(x+7,y-w*.4)}g.stroke()}
  g.globalAlpha=1}
 if(p.rain>0&&!M.indoor){g.strokeStyle='rgba(170,200,255,.45)';g.lineWidth=1;g.beginPath();for(let i=0;i<70;i++){const x=(i*127+t*260)%(W+60)-30,y=(i*71+t*900)%(H+40)-20;g.moveTo(x,y);g.lineTo(x-5,y+16)}g.stroke()}
 if(p.smoke>0){g.fillStyle='rgba(205,205,225,'+(.5*Math.min(1,p.smoke/2)).toFixed(2)+')';g.fillRect(0,0,W,H)}
 const va=p.dark?(p.lamp?.5:1):!on?.5:p.smoke>0?.4:0;
 if(va){const k=p.dark&&!p.lamp?1:1.7,w=1600*k,h=1040*k;g.globalAlpha=va;g.drawImage(paVig(),sx-w/2,sy-14-h/2,w,h);g.globalAlpha=1}
 // HUD: mittarit, efektit, kello, tehtävät, reppu
 // mittarit: puhelimella (kanvas skaalautuu ~380 px:iin) isompi koko ja tummempi tausta, jotta luku näkyy
 const hk=typeof MB!=='undefined'&&MB?1.45:1,bw=170*hk,bh=18*hk,bs=22*hk;
 const bar=(i,l,v,col)=>{const y=10+i*bs;g.fillStyle=hk>1?'rgba(0,0,0,.75)':'rgba(0,0,0,.6)';g.fillRect(10,y,bw,bh);g.fillStyle=col;g.fillRect(12,y+2,(bw-4)*Math.max(0,Math.min(100,v))/100,bh-4);g.font='700 '+Math.round(12*hk)+'px system-ui';g.textAlign='left';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';const s=paTx(l)+' '+Math.round(v);if(hk>1)g.strokeText(s,16,y+bh/2+1);g.fillStyle='#fff';g.fillText(s,16,y+bh/2+1)};
 bar(0,LL('Fiilis','Vibe'),p.fiilis,'#3d9a2f');bar(1,LL('Sekavuus','Confusion'),p.sek,p.sek>60?'#c43050':'#7a3fb0');bar(2,LL('Kunto','Stamina'),p.sta,p.sta<30?'#c47a30':'#2f7fb0');if(!guest)bar(3,LL('Yleisö','Crowd'),p.crowd,'#d0731f');
 const fy=10+(guest?3:4)*bs+10*hk;let fxX=14;for(const k in fx)if(fx[k]>0&&PA_FXE[k]){paEmo(g,PA_FXE[k],fxX+8*hk,fy,15*hk);paT(g,Math.ceil(fx[k]),fxX+18*hk,fy+1,10*hk,'#ffd84a');fxX+=40*hk}
 const sx0=Math.round(18+bw);if(hk>1){g.fillStyle='rgba(0,0,0,.45)';if(p.hid||p.dark)g.fillRect(sx0-4,6,Math.min(300,W/2-sx0-60),22)}
 if(p.hid)paT(g,paTx(LL('piilossa väkijoukossa','hidden in the crowd')),sx0,19,11*Math.min(hk,1.2),'#7dff6a');else if(p.dark)paT(g,paTx(p.lamp?LL('pimeässä – lamppu näyttää tien','in the dark – the lamp shows the way'):LL('pimeässä – kukaan ei löydä sinua','in the dark – nobody can find you')),sx0,19,11*Math.min(hk,1.2),'#9a8fc4');
 if(p.plugs)paT(g,'🔇',sx0,19+22*Math.min(hk,1.2),12*hk);
 if(guest){const hh=23+Math.min(1.2,p.night)*6.2,H2=Math.floor(hh)%24,mm=Math.floor(hh%1*60);label(paTx(LL('Vieraana bileissä','Party guest'))+' · '+String(H2).padStart(2,'0')+':'+String(mm).padStart(2,'0'),W/2,18,14,dawn>.5?'#ffd84a':'#fff')}
 else{const s=Math.ceil(Math.abs(p.t)),tt=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');label(p.t>=0?paTx(LL('Setti alkaa','Set starts'))+': '+tt:paTx(LL('MYÖHÄSSÄ','LATE'))+' '+tt,W/2,18,hk>1?22:18,p.t<10?'#ff5f7a':fx.slow>0?'#7fb8ff':'#fff');
  if(p.nbT>0)label('😠 '+Math.ceil(p.nbT)+' s',W/2,40,12,'#ff5f7a');if(p.copT>0)label('🚓 '+Math.ceil(p.copT)+' s',p.nbT>0?W/2+80:W/2,40,12,'#ff5f7a')}
 if(!guest&&p.gig&&p.gig.loc)paT(g,'📍 '+paTx(String(p.gig.loc)),W/2,76,12,'#9fe8ff','center');
 paArcHud(g,p);
 if(p.kpT>0)label('☕ '+paTx(LL('aika kiitää','time flies'))+' '+Math.ceil(p.kpT)+' s',W/2,guest?36:58,12,'#ffb347');
 const tkf=hk>1?1.3:1,tl0=p.tasks.filter(k=>!k.done),tl=hk>1?tl0.sort((a,b)=>(b===nx)-(a===nx)).slice(0,5):tl0.slice(0,9); // puhelimella vain tärkein viisi, isommalla fontilla
 if(hk>1&&tl.length){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(W-330,4,326,tl.length*16*tkf+8)}
 let ty=14*tkf;for(const k of tl){paT(g,paTx(k.t)+(k.opt?' ◇':' ▢'),W-10,ty,11.5*tkf,k===nx?'#ffb347':k.opt?'#9fd8ff':'#ddd','right');ty+=16*tkf}
 const bg=paBag(),mb=bg.mb;
 p.inv.forEach((it,i)=>{const r=bg.slot(i),x=r.x,y=r.y;g.fillStyle=mb&&p.armed===i&&p.armT>0?'rgba(70,110,40,.85)':'rgba(0,0,0,.6)';g.fillRect(x,y,r.w,r.h);if((it.id==='tulpat'&&p.plugs)||(it.id==='lamppu'&&p.lamp)){g.strokeStyle='#7dff6a';g.lineWidth=2;g.strokeRect(x+1,y+1,r.w-2,r.h-2)}
  if(mb){const big=r.w>80;paEmo(g,it.e,x+r.w/2,y+r.h/2+2,r.w*.55);paT(g,i+1,x+4,y+(big?14:9),big?20:12,'#ffd84a');if(it.id==='vesi'||it.id==='kp')paT(g,'×'+it.q,x+r.w-4,y+r.h-(big?14:9),big?20:12,'#fff','right')}
  else{paEmo(g,it.e,x+17,y+19,18);paT(g,i+1,x+3,y+7,10,'#ffd84a');if(it.id==='vesi'||it.id==='kp')paT(g,'×'+it.q,x+31,y+28,10,'#fff','right')}});
 if(mb)for(let i=p.inv.length;i<6;i++){const r=bg.slot(i);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;g.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1)}
 {const b=bg.run;g.fillStyle=p.run||KEYS.Shift?'rgba(60,140,60,.8)':'rgba(0,0,0,.6)';g.fillRect(b.x,b.y,b.w,b.h);
  if(mb&&b.h>80){paT(g,'⇧',b.x+b.w/2,b.y+b.h/2-14,34,'#fff','center');paT(g,paTx(LL('juoksu','run')),b.x+b.w/2,b.y+b.h/2+24,19,'#fff','center')}else if(mb)paT(g,'⇧ '+paTx(LL('juoksu','run')),b.x+b.w/2,b.y+b.h/2,15,'#fff','center');else{paT(g,'⇧',b.x+25,H-33,13,'#fff','center');paT(g,paTx(LL('juoksu','run')),b.x+25,H-18,10,'#ddd','center')}
  const c=bg.no;g.fillStyle=p.nocd>0?'rgba(60,20,20,.6)':'rgba(0,0,0,.6)';g.fillRect(c.x,c.y,c.w,c.h);
  if(mb&&c.h>80){paT(g,'✋',c.x+c.w/2,c.y+c.h/2-14,34,'#fff','center');paT(g,paTx(LL('ei nyt','not now')),c.x+c.w/2,c.y+c.h/2+24,19,'#fff','center')}else if(mb)paT(g,'✋ '+paTx(LL('ei nyt','not now')),c.x+c.w/2,c.y+c.h/2,15,'#fff','center');else{paT(g,'Q ✋',c.x+25,H-33,12,'#fff','center');paT(g,paTx(LL('ei nyt','not now')),c.x+25,H-18,10,'#ddd','center')}}
 // kosketus: napautetun esineen nimi ja vaikutus
 if(mb&&p.armT>0&&p.inv[p.armed]){const it=p.inv[p.armed],r=bg.slot(p.armed);label(paTx(it.n+': '+(PA_INVH[it.id]||'')),W/2,r.y-58,12,'#ffd84a');label(paTx(LL('napauta uudelleen: käytä','tap again: use')),W/2,r.y-42,11,'#fff')}
 const pr=!dlg&&partyPrompt();if(pr)label((pr.k?(mb?'👆 ':'[E] '):'')+paTx(pr.t),Math.max(90,Math.min(W-90,sx)),Math.min(mb?bg.top-84:H-60,sy+18),mb?17:14,pr.k?'#7dff6a':'#ff5f7a');
 if(p.toastT>0)label(paTx(p.toast),W/2,(mb?bg.top-20:H-66),mb?16:14,'#7dff6a')}
// Reppu ja napit: pöydällä alhaalla vasemmalla pienenä, mobiilissa isompana alareunan keskellä (ei joystickin / E-napin päällä)
function paBag(){const mb=typeof MB!=='undefined'&&!!MB;
 if(!mb){const bx=10+6*38+6;return{mb:0,top:H-44,slot:i=>({x:10+i*38,y:H-44,w:34,h:34}),run:{x:bx,y:H-44,w:50,h:34},no:{x:bx+54,y:H-44,w:50,h:34}}}
 if(typeof MB_LAND!=='undefined'&&!MB_LAND){ // pystytasossa (≈360 px leveä ruutu): yksi rivi, 6 reppupaikkaa + juoksu + ”ei nyt”, jokainen ≥ 44 px ruudulla
  const sz=98,gap=2,x0=Math.max(0,Math.round((W-(8*sz+7*gap))/2)),y=H-sz-4,sl=i=>({x:x0+i*(sz+gap),y,w:sz,h:sz});
  return{mb:1,top:y,slot:sl,run:sl(6),no:sl(7)}}
 // vaakataso (ruutu ≈ 0,72 × kanvas): yksi rivi, ruudut 62 → ≈ 45 px ruudulla (aiemmin 56 / 40 → 40 / 29 px)
 const sz=62,gap=2,bw=100,x0=Math.max(0,Math.round((W-(6*sz+5*gap+2*(bw+gap)))/2)),y=H-sz-4,sl=i=>({x:x0+i*(sz+gap),y,w:sz,h:sz}),rx=x0+6*(sz+gap);
 return{mb:1,top:y,slot:sl,run:{x:rx,y,w:bw,h:sz},no:{x:rx+bw+gap,y,w:bw,h:sz}}}
function paBagHit(bg,x,y){const h=r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
 for(let i=0;i<6;i++)if(h(bg.slot(i)))return{k:'slot',i};if(h(bg.run))return{k:'run'};if(h(bg.no))return{k:'no'};return null}
// Napautus reppuun: mobiilissa ensimmäinen napautus näyttää kuvauksen, toinen käyttää (opittu esine käytetään heti)
function paBagTap(h){const p=P;
 if(h.k==='run')p.run=!p.run;else if(h.k==='no')paNo();
 else{const it=p.inv[h.i];if(!it)return;const bg=paBag();
  if(bg.mb&&!(p.seen||(p.seen={}))[it.id]&&!(p.armed===h.i&&p.armT>0)){p.armed=h.i;p.armT=3.5;return}
  p.seen[it.id]=1;p.armed=-1;p.armT=0;paUse(h.i)}}
SCREENS.party={help:LL('Bileet: liiku WASD/nuolet tai napauta · E/välilyönti = toiminto ja tanssi tahdissa · Shift (tai R) = juoksu · Q = ”ei nyt” · 1–6 = repun esineet','Party: move with WASD/arrows or tap · E/Space = action and dancing on the beat · Shift (or R) = run · Q = “not now” · 1–6 = backpack items'),
 upd(dt){if(P)updParty(dt)},draw(){if(P)drawParty()},interact(){partyInteract()},
 key(k,e){const p=P;if(!p)return false;if(k>='1'&&k<='6'){if(!e||!e.repeat)paUse(+k-1);return true}if(k==='q'){if(!e||!e.repeat)paNo();return true}if(k==='r'){if(!e||!e.repeat)p.run=!p.run;return true}return false},
 pointer(x,y){const p=P;if(!p)return;
  const bg=paBag();
  if(bg.mb){const h=paBagHit(bg,x,y);if(h){paBagTap(h);return}}
  else if(y>H-46&&x<10+6*38+6+104){const i=Math.floor((x-10)/38);if(x<10+6*38){paUse(i);return}const bx=10+6*38+6;if(x>=bx&&x<bx+50)p.run=!p.run;else if(x>=bx+54)paNo();return}
  const c=cam(),a=-p.spinA,dx=x-W/2,dy=y-H/2,mir=Math.abs(p.mirA)<.05?.05:p.mirA;p.tx=c.x+W/2+(dx*Math.cos(a)-dy*Math.sin(a))/mir;p.ty=c.y+H/2+dx*Math.sin(a)+dy*Math.cos(a);p.auto=true}};

// ================= KIERROS 12 (K12-C): pelaajan hahmo, illan kaari, omien bileiden suunnittelu, teemakoristeet, emoji-varalla =================
// Pelaajan hahmon rajapinta (pcArtist, pcLogoImg …) on aina suojattu: moduuli toimii myös ilman gfx.js:n pc-funktioita.
function paPcOn(){return typeof pcArtist==='function'}
function paArt(){try{return paPcOn()?String(pcArtist()||'')||LL('sinä','you'):LL('sinä','you')}catch(e){return LL('sinä','you')}}
function paLogo(w,h,o){try{if(typeof pcLogoImg==='function')return pcLogoImg(w,h,o)||null}catch(e){}return null}
function paLogoVer(){try{return typeof pcLogoVer==='function'?(+pcLogoVer()||0):0}catch(e){return 0}}
function paLogoHtml(px){try{if(typeof pcLogoHTML==='function'){const s=pcLogoHTML(px);return typeof s==='string'?s:''}}catch(e){}return ''}
function paShort(s,n){s=String(s);return s.length>n?s.slice(0,n-1)+'…':s}
// Lavan banderollit (omat bileet ja keikat): kangas logolla, esirenderöity ja päivittyy kun logo tai nimi muuttuu
function paBanSp(){const k=paLogoVer()+'|'+paArt();if(PA_SP.pcbK!==k){PA_SP.pcbK=k;PA_SP.pcb=spr(100,58,g=>{
 g.fillStyle='#3b2a1a';g.fillRect(4,0,3,8);g.fillRect(93,0,3,8);g.fillStyle='#d9c08a';g.fillRect(2,6,96,3);
 g.fillStyle='#2c1750';poly(g,[4,9,96,9,96,50,50,57,4,50]);g.fillStyle='rgba(198,107,255,.25)';poly(g,[4,9,50,9,50,57,4,50]);
 g.strokeStyle='#ffd84a';g.lineWidth=1.5;g.beginPath();g.moveTo(7,12);g.lineTo(93,12);g.lineTo(93,48);g.lineTo(50,54);g.lineTo(7,48);g.closePath();g.stroke();
 const im=paLogo(80,32);if(im)g.drawImage(im,10,15,80,32);else txt(g,paShort(paArt(),12),50,31,'700 12px system-ui','#fff')})}return PA_SP.pcb}
function paStageBan(g,t,beat,on){const b=paBanSp(),sw=Math.sin(t*1.2)*.02,calm=paCalm();
 [[1182,0],[1468,1]].forEach(([x,i])=>{g.save();g.translate(x,138);g.rotate(sw*(i?-1:1));g.globalAlpha=on?1:.7;g.drawImage(b,-50,0);
  if(on&&!calm){g.globalCompositeOperation='lighter';g.globalAlpha=.1+.1*beat;g.fillStyle=PA_PAL[(i*2)%4];g.fillRect(-42,12,84,34)}g.restore()})}
// Lipunmyynnin juliste portilla
function paPosterSp(){const k=paLogoVer()+'|'+paArt();if(PA_SP.pcpK!==k){PA_SP.pcpK=k;PA_SP.pcp=spr(46,62,g=>{g.fillStyle='#f4ecd0';g.fillRect(1,1,44,60);g.strokeStyle='#8a6a3a';g.lineWidth=1.5;g.strokeRect(1,1,44,60);
 g.fillStyle='#c43050';g.fillRect(4,4,38,11);txt(g,LL('KEIKKA','LIVE'),23,10,'800 9px system-ui','#fff');
 const im=paLogo(36,24,{mono:'#2a1840'});if(im)g.drawImage(im,5,19,36,24);else{g.fillStyle='#2a1840';g.fillRect(8,24,30,14)}
 txt(g,paShort(paArt(),9),23,52,'700 7px system-ui','#2a1840')})}return PA_SP.pcp}
// Fanien kyltit: pahvikyltti artistin nimellä
function paSignSp(s,c){return paSp('sg'+c+'|'+s,64,26,g=>{g.fillStyle='#8a6a3a';g.fillRect(31,16,2,10);g.fillStyle=['#f4ecd0','#ffe6f2','#e6fbff','#f2ffe0'][c%4];g.fillRect(2,1,60,16);g.strokeStyle='#6a4a2a';g.lineWidth=1;g.strokeRect(2.5,1.5,59,15);
 g.font='700 8px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';let t=paShort(s,13);while(t.length>3&&g.measureText(t).width>54)t=t.slice(0,-2)+'…';g.fillStyle=['#c43050','#a02566','#1c5a8a','#2a6a2a'][c%4];g.fillText(t,32,9.5)})}
const PA_ARC_G=[[0,LL('Alkuilta','Early evening'),'🌆'],[.3,LL('Lämpiää','Warming up'),'🔥'],[.6,LL('Huippuyö','Peak of the night'),'🪩'],[.85,LL('Aamunkoitto','Dawn'),'🌅']];
const PA_ARC_H=[[0,LL('Saapuminen','Arrivals'),'🚪'],[.34,LL('Lämmittely','Warm-up'),'🔥'],[.72,LL('Ennen settiä','Before the set'),'🎧']];
// Alustus: saapumisaallot (väki valuu lattialle illan mittaan), fanien kyltit ja paidat, illan kaaren tila
function paK12Init(p){p.T0=Math.max(1,p.t);p.arc=-1;p.wave=p.mode==='guest'?2:0;
 const ds=p.npcs.filter(n=>n.type==='d'),fans=+S.fans||0,b=p.M.booth;
 if(p.mode!=='guest')ds.forEach(n=>{const r=Math.random();n.w=r<.42?0:r<.72?1:2});
 if(paPcOn()){const front=ds.filter(n=>Math.hypot(n.hx-b.x,n.hy-b.y)<430).sort((a,c)=>Math.hypot(a.hx-b.x,a.hy-b.y)-Math.hypot(c.hx-b.x,c.hy-b.y));
  if(p.mode!=='guest'){const nt=fans>=700?Math.min(14,Math.floor(fans/350)):0,ns=fans>=120?Math.min(5,Math.floor(Math.log10(fans+1)*1.3)):0;
   front.forEach((n,i)=>{if(i<ns*2&&i%2===0){n.sg=1;n.sgT=i%4;n.w=0}else if(i<ns*2+nt*1.6&&i%2===1)n.tee=1})}
  p.npcs.forEach((n,i)=>{if(n.type==='fan'){n.sgT=i%4;n.sg=1}})}}
function paK12Go(){const p=P;if(!p)return;p.wave=2;if(p.mode!=='guest'&&paPcOn())toast(LL('📣 Kuuluttaja: ”Seuraavana lavalla: ','📣 Announcer: “Up next on stage: ')+paArt()+LL('!”','!”'))}
// Illan kaari: vaihe vaihtuu ajan mukaan, väki saapuu aalloittain, huippuyö antaa tanssille lisäpotkua
function paArcIdx(p){const tb=p.mode==='guest'?PA_ARC_G:PA_ARC_H,f=p.mode==='guest'?p.night:1-Math.max(0,p.t)/(p.T0||1);let i=0;tb.forEach((q,k)=>{if(f>=q[0])i=k});return i}
function paK12Tick(p,dt){if(!p.M)return;const i=paArcIdx(p);if(i===p.arc)return;const first=p.arc<0;p.arc=i;if(first)return;const g=p.mode==='guest';
 if(g){if(i===1)toast(LL('🔥 Ilta lämpiää: tutut kasvot ilmestyvät lattialle.','🔥 The night warms up: familiar faces appear on the floor.'));
  else if(i===2){p.peak=true;p.fiilis=cl(p.fiilis+5);toast(LL('🪩 Huippuyö! Lattia täyttyy – tanssi antaa nyt +20 % enemmän fiilistä.','🪩 Peak of the night! The floor fills – dancing now gives +20 % more vibe.'));paHl(LL('huippuyö','peak of the night'));
   if(!p.peakPk&&p.M.free){p.peakPk=1;const f=p.M.free();p.picks.push({x:f.x,y:f.y,e:'🪩',fn(){p.insp+=4;p.fiilis=cl(p.fiilis+4);toast(LL('🪩 Löysit kadonneen peilipallon palasen! Inspiraatio +4','🪩 You found a lost piece of a mirror ball! Inspiration +4'))}})}}}
 else{p.wave=Math.max(p.wave||0,i);const tp=p.tixP==='low'?3:p.tixP==='high'?-1:p.tix?1:0,gain=4+tp;p.crowd=cl(p.crowd+gain);
  if(i===1)toast(LL('🚪 Väkeä alkaa virrata sisään. Yleisö +'+gain+'.','🚪 People start streaming in. Crowd +'+gain+'.'));
  else if(i===2){const fan=paPcOn()&&p.crowd>=55&&(+S.fans||0)>=100;toast(fan?LL('🗣️ Yleisö huutaa nimeäsi: ”'+paArt()+'! '+paArt()+'!” Yleisö +'+gain+'.','🗣️ The crowd chants your name: “'+paArt()+'! '+paArt()+'!” Crowd +'+gain+'.'):LL('🎧 Lattia täyttyy – kohta sinun vuorosi! Yleisö +'+gain+'.','🎧 The floor fills – your turn soon! Crowd +'+gain+'.'));if(fan)p.fiilis=cl(p.fiilis+2)}}}
function paArcHud(g,p){const tb=p.mode==='guest'?PA_ARC_G:PA_ARC_H;if(!(p.arc>=0)||!tb[p.arc])return;const q=tb[p.arc],y=p.mode==='guest'?(p.kpT>0?54:36):94;
 paT(g,paTx(q[2]+' '+q[1])+'  '+tb.map((x,i)=>i<=p.arc?'●':'○').join(' '),W/2,y,11,'#cfc8ee','center')}
// Kyltit, paidat ja kuuluttajan tekstit y-lajiteltuina (yleisön fanit pitävät kylttiä, isoilla fanimäärillä logopaitoja)
function paK12Draw(g,p,vis,E,t,ce,on){if(!paPcOn())return;const art=paArt(),logo=p.npcs.some(n=>n.tee)?paLogo(14,9):null;
 for(const n of p.npcs){if(!n.sg&&!n.tee)continue;const dn=n.type==='d';if(dn&&(n.w||0)>(p.wave||0))continue;const x=n.x,y=dn?n.hy:n.y;if(!vis(x,y))continue;
  if(n.sg)E.push({y:y+1,f:()=>{const j=dn&&on?(1+ce*7)*(.3+.7*Math.abs(Math.sin(t*Math.PI*2.45+n.ph*.35))):0,sy=y-(dn?56:62)-j*.5;g.save();g.translate(x,sy+14);g.rotate(Math.sin(t*2.4+n.ph)*.08*(.4+ce));g.drawImage(paSignSp((n.sgT&1)?'♥ '+art:art,n.sgT||0),-32,-14);g.restore()}});
  if(n.tee&&logo)E.push({y:y+.5,f:()=>{const j=on?(1+ce*7)*(.3+.7*Math.abs(Math.sin(t*Math.PI*2.45+n.ph*.35))):0;g.drawImage(logo,x-5,y-21-j,10,6.4)}})}}
// Emoji-varalla: jos järjestelmän fontti ei piirrä emojia (laatikko tai tyhjä), piirretään yksinkertainen symboli
const PA_EMO_OK={},PA_EMO_FB={'✨':'✦','🏮':'☗','💾':'▣','🎧':'∩','🐕':'♞','🔌':'~','❓':'?','💧':'●','🥞':'≡','🎟️':'#','⚙️':'✱','🟢':'●','🧘':'♀','📱':'▯','🪩':'◍','🧊':'□','🚰':'≈','🛏️':'▭','⚡':'ϟ','🪴':'♣','🛋️':'▬','🌭':'⌐','🍲':'◡','♪':'♪'};
function paEmoOk(e){let r=PA_EMO_OK[e];if(r!==undefined)return r;r=true;
 try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d'),px=s=>{g.clearRect(0,0,24,24);g.font='18px system-ui,sans-serif';g.textBaseline='middle';g.fillStyle='#000';g.fillText(s,2,12);const d=g.getImageData(0,0,24,24).data;if(!d||typeof d.length!=='number'||!d.length)return null;let h=0,n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40){n++;h=(h*31+i)|0}return n?h+':'+n:'0'};
  const a=px(e);if(a!==null){const t=px('\u{10FFFF}');r=a!=='0'&&a!==t}}catch(err){r=true}
 return PA_EMO_OK[e]=r}
function paEmoFb(g,e,x,y,s){let h=0;for(let i=0;i<e.length;i++)h=(h*31+e.charCodeAt(i))|0;const cols=['#e2504c','#ffb347','#4fc3ff','#c66bff','#7dff6a','#ff7ad1'];g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x,y,s*.46,0,7);g.fill();g.fillStyle=cols[Math.abs(h)%6];g.beginPath();g.arc(x,y,s*.38,0,7);g.fill();
 g.font='700 '+Math.round(s*.55)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#15101f';g.fillText(PA_EMO_FB[e]||'●',x,y+1)}
// ---------- Omien bileiden suunnittelu: teema (koristelu), line-up ja ruokapiste ----------
const PA_HT=[{id:'classic',e:'🌲',n:LL('Metsäklassikko','Forest classic'),c:0,s:LL('Lyhtyköynnökset ja sienipatsaat – ei yllätyksiä.','String lights and mushroom statues – no surprises.')},
 {id:'uv',e:'🟣',n:LL('UV-rave','UV rave'),c:30,s:LL('UV-kankaita ja fraktaalibanderolleja joka kulmaan. Yleisö +6.','UV cloths and fractal banners in every corner. Crowd +6.')},
 {id:'lantern',e:'🏮',n:LL('Lyhtyilta','Lantern night'),c:20,s:LL('Paperilyhtyjä ja valopylväitä. Fiilis +6, lyhtytehtävä varma.','Paper lanterns and light posts. Vibe +6, lantern quest guaranteed.')},
 {id:'fire',e:'🔥',n:LL('Nuotiohetki','Campfire hour'),c:25,s:LL('Hiillos ja istuinhirret. Chill-tauot palauttavat +5 fiilistä enemmän.','Embers and log seats. Chill breaks restore +5 more vibe.')}],
 PA_HL=[{id:'solo',e:'🎧',n:LL('Vain sinä','Just you'),c:0,s:LL('Soitat itse. Ei lisäkuluja.','You play alone. No extra costs.')},
 {id:'friend',e:'🧑‍🎤',n:LL('Kaveri lämmittelee','A friend warms up'),c:0,s:LL('Ilmainen lämmittelijä. Yleisö +4.','A free opener. Crowd +4.')},
 {id:'local',e:'💿',n:LL('Paikallinen DJ','Local DJ'),c:40,s:LL('Yleisö +10, fanikasvu +10 %.','Crowd +10, fan growth +10 %.')},
 {id:'band',e:'🎸',n:LL('Livebändi','Live band'),c:90,s:LL('Yleisö +14, fiilis +8, fanikasvu +22 %, isäntämittari +8.','Crowd +14, vibe +8, fan growth +22 %, host meter +8.')}],
 PA_HF=[{id:'none',e:'🚫',n:LL('Ei ruokaa','No food'),c:0,s:LL('Vieraat tuovat omat eväät.','Guests bring their own snacks.')},
 {id:'sausage',e:'🌭',n:LL('Makkarakoju','Sausage stand'),c:25,s:LL('Yleisö +3, isäntämittari +6.','Crowd +3, host meter +6.')},
 {id:'soup',e:'🍲',n:LL('Metsäkeitto','Forest soup'),c:15,s:LL('Fiilis +4, isäntämittari +4, keitto selkeyttää (sekavuus −8 syödessä).','Vibe +4, host meter +4, the soup clears the head (confusion −8 when eating).')}];
function paIntro(d){const p=P;if(!p||p.mode!=='own'){openDlg(d);return}
 const H=p.host={theme:'classic',lineup:'solo',food:'none',cost:0},cash=()=>LL('Rahaa: ','Cash: ')+Math.round(S.money)+' €',spend=c=>{if(c>0){S.money=Math.max(0,S.money-c);H.cost+=c}},
  opts=(arr,key,next)=>arr.map(o=>({t:o.e+' '+o.n+(o.c?' · '+o.c+' €':''),sub:o.s,dis:o.c>S.money,fn:()=>{spend(o.c);H[key]=o.id;next()}}));
 const st3=()=>openDlg({title:d.title,text:d.text+'<br><br><b>'+LL('🍢 Ruokapiste: ','🍢 Food stand: ')+'</b>'+cash(),opts:opts(PA_HF,'food',()=>paHostApply(p))}),
  st2=()=>openDlg({title:LL('🎤 Line-up','🎤 Line-up'),text:LL('Kuka lämmittää yleisön ennen settiäsi? ','Who warms up the crowd before your set? ')+cash(),opts:opts(PA_HL,'lineup',st3)});
 openDlg({title:LL('🎪 Omat bileet: teema','🎪 Your own party: theme'),text:LL('Valitse bileiden ilme – se näkyy koristeissa ja tunnelmassa. ','Pick the look of the party – it shows in the decorations and the mood. ')+cash(),opts:opts(PA_HT,'theme',st2)})}
function paHostApply(p){const H=p.host,M=p.M;if(!H)return;
 if(H.theme==='uv')p.crowd=cl(p.crowd+6);else if(H.theme==='lantern'){p.fiilis=cl(p.fiilis+6);if(!p.nLan&&!M.indoor)paLan(p,true)}else if(H.theme==='fire')p.chillB=5;
 if(H.lineup==='friend')p.crowd=cl(p.crowd+4);else if(H.lineup==='local'){p.crowd=cl(p.crowd+10);p.hostG=1.1}else if(H.lineup==='band'){p.crowd=cl(p.crowd+14);p.fiilis=cl(p.fiilis+8);p.hostG=1.22;p.hostS=(p.hostS||0)+8}
 if(H.food==='sausage'){p.crowd=cl(p.crowd+3);p.hostS=(p.hostS||0)+6}else if(H.food==='soup'){p.fiilis=cl(p.fiilis+4);p.hostS=(p.hostS||0)+4}
 paThemeDeco(p);paFoodStand(p)}
function paHostSum(p){const H=p.host;if(!H)return '';const f=(a,k)=>(a.find(o=>o.id===H[k])||a[0]).n;return LL('Ohjelma: '+f(PA_HT,'theme')+', '+f(PA_HL,'lineup')+', '+f(PA_HF,'food')+(H.cost?' (kulut '+H.cost+' €)':'')+'. ','Programme: '+f(PA_HT,'theme')+', '+f(PA_HL,'lineup')+', '+f(PA_HF,'food')+(H.cost?' (costs '+H.cost+' €)':'')+'. ')}
function paThemeDeco(p){const H=p.host,d=p.deco,M=p.M;if(!H||!d||!M.reach)return;const th=H.theme,fl=M.floors;
 const spot=(z,below)=>{for(let i=0;i<30;i++){const x=R(z.x-40,z.x+z.w+40),y=below?z.y+z.h+R(24,70):R(z.y+30,z.y+z.h-10);if(x>40&&y>60&&x<M.w-40&&y<M.h-30&&M.reach(x,y,14))return{x,y}}return null};
 if(th==='uv'){for(let i=0;i<(fl.length?8:0);i++){const q=spot(fl[i%fl.length],true);if(q)d.obj.push({k:'ban',x:q.x,y:q.y,c:i%4,s:M.v==='livingroom'?.7:1,ph:R(0,7),f:i%2===0})}}
 else if(th==='lantern'&&!M.indoor){for(let i=0;i<(fl.length?8:0);i++){const q=spot(fl[i%fl.length],i%2===0);if(q)d.obj.push({k:'post',x:q.x,y:q.y,c:i%4,ph:R(0,7)})}
  fl.slice(0,2).forEach(z=>{const x0=z.x-10,x1=z.x+z.w+10,y=z.y+z.h*.45-60,n=Math.max(2,Math.round((x1-x0)/54)),xc=(x0+x1)/2,yc=y+60,s={x0,y0:y,x1,y1:y,xc,yc,b:[]};
   for(let i=1;i<n;i++){const u=i/n,iu=1-u;s.b.push({x:iu*iu*x0+2*iu*u*xc+u*u*x1,y:iu*iu*y+2*iu*u*yc+u*u*y,c:(i+d.str.length)%4,ph:R(0,7),lan:i%2===1,fl:false})}d.str.push(s)})}
 else if(th==='lantern'){for(let i=0;i<4;i++){const z=fl[i%Math.max(1,fl.length)];const q=z&&spot(z,true);if(q)d.obj.push({k:'ban',x:q.x,y:q.y,c:2,s:.7,ph:R(0,7),f:false})}}
 else if(th==='fire'){const c=M.poi.fire||M.poi.chill;if(c)for(let i=0;i<4;i++){const a=i*1.57+R(-.3,.3),x=c.x+Math.cos(a)*92,y=c.y+Math.sin(a)*52+10;if(M.reach(x,y,14))d.obj.push({k:'th',t:'logs',x,y,ph:R(0,7),s:1})}}}
function paFoodStand(p){const H=p.host,M=p.M,po=M.poi;if(!H||H.food==='none')return;const sg=H.food==='sausage',nm=sg?LL('Makkarakoju','Sausage Stand'):LL('Keittopata','Soup Pot');
 if(po.food){if(!M.indoor)po.food.n=nm;return}
 let f=null;for(let i=0;i<60&&M.free;i++){const q=M.free();if(Object.values(po).every(o=>Math.hypot(o.x-q.x,o.y-q.y)>(o.r||55)+60)&&Math.hypot(q.x-M.start.x,q.y-M.start.y)>150&&M.stages.every(s=>Math.hypot(s.x-q.x,s.y-q.y)>230)&&!p.picks.some(k=>Math.hypot(k.x-q.x,k.y-q.y)<60)){f=q;break}}
 if(f){po.food={k:'food',x:f.x,y:f.y,n:nm,r:55,ly:66};M.props.push({x:f.x,y:f.y+18,d:paBox(sg?'#c8732e':'#6a4a8a',sg?'🌭':'🍲',44,30,'#e2504c')})}}
// Lipunmyynti: julisteessa artisti ja logo, hinta ratkaisee myyntitahdin ja yleisön
function paTixDlg(){const p=P;for(const k in KEYS)KEYS[k]=0;p.tx=null;const lg=paLogoHtml(46),art=esc(paArt()),open=(id,m,v,c,msg)=>{p.tix=true;p.tixP=id;p.tixM=m;p.tixV=v;p.crowd=cl(p.crowd+c);paDone('tix',msg)};
 paDlg({title:'🎟️ '+LL('Lipunmyynti','Ticket sales'),text:(lg?'<div style="float:right;margin:0 0 6px 10px">'+lg+'</div>':'')+LL('Kassan seinällä on juliste: <b>”Lavalla tänään: '+art+'”</b>. Paljonko pääsylippu maksaa?','The poster on the till wall reads: <b>“On stage tonight: '+art+'”</b>. How much is a ticket?'),opts:[
  {t:LL('Normaali: 10 €','Standard: 10 €'),sub:LL('tasainen myynti','steady sales'),fn:()=>open('mid',1,2,0,LL('🎟️ Lipunmyynti auki – kassa kilisee!','🎟️ Ticket sales are open – the till is jingling!'))},
  {t:LL('Halpa: 5 €','Cheap: 5 €'),sub:LL('myy nopeasti, yleisö +3','sells fast, crowd +3'),fn:()=>open('low',1.5,1.4,3,LL('🎟️ Halvat liput! Jono kiemurtelee kadulle. Yleisö +3','🎟️ Cheap tickets! The line snakes into the street. Crowd +3'))},
  {t:LL('Kallis: 20 €','Pricey: 20 €'),sub:LL('myy hitaasti, yleisö −3, mutta tuottaa enemmän lipulta','sells slowly, crowd −3, but earns more per ticket'),fn:()=>open('high',.6,3.6,-3,LL('🎟️ Kallis lippu – vain faniuskolliset jonottavat. Yleisö −3','🎟️ Pricey ticket – only the devoted queue. Crowd −3'))}]})}
function paEndLogo(p,kind){if(!p||p.mode==='guest'||kind!=='set')return '';const lg=paLogoHtml(44);return lg?'<div style="float:right;margin:0 0 6px 10px;text-align:center">'+lg+'<br><small>'+esc(paShort(paArt(),18))+'</small></div>':''}
// Teemakohtaiset lisäkoristeet (PA_TH): kaktus, matto, kirsikkapuu, lampi, palmu, hiekkalinna, jakki, kiviröykkiö, vuohi, istuinhirret
function paThDraw2(g,o,t){const x=o.x,y=o.y,s=o.s||1;
 switch(o.t){
 case'cactus':shadow(g,x,y,14*s);g.fillStyle='#2f6b3a';g.beginPath();g.roundRect(x-5*s,y-44*s,10*s,44*s,5*s);g.fill();g.beginPath();g.roundRect(x-16*s,y-27*s,12*s,5*s,2);g.roundRect(x-16*s,y-38*s,5*s,16*s,2.5);g.roundRect(x+4*s,y-23*s,12*s,5*s,2);g.roundRect(x+11*s,y-34*s,5*s,16*s,2.5);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-2*s,y-42*s,2*s,38*s);if(o.ph>3.5){g.fillStyle='#ff7ad1';g.fillRect(x-2*s,y-48*s,4*s,4*s)}break;
 case'rugs':g.fillStyle='#8a2f3a';g.beginPath();g.ellipse(x,y-4,40*s,14*s,0,0,7);g.fill();g.strokeStyle='#e8c070';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y-4,32*s,10*s,0,0,7);g.stroke();g.strokeStyle='rgba(232,192,112,.5)';g.beginPath();g.ellipse(x,y-4,20*s,6*s,0,0,7);g.stroke();for(let k=0;k<3;k++){g.fillStyle=PA_PAL[(k+Math.floor(o.ph))%4];ell(g,x-22*s+k*22*s,y-9*s,7*s,4*s)}break;
 case'sakura':shadow(g,x,y,28*s);g.fillStyle='#4a3020';g.fillRect(x-4*s,y-40*s,8*s,40*s);g.fillStyle='#e8a0c0';for(const[dx,dy,r]of[[0,-52,24],[-18,-42,16],[18,-42,16],[0,-66,14]]){ell(g,x+dx*s,y+dy*s,r*s,r*.78*s)}g.fillStyle='#fff0f6';for(let k=0;k<3;k++)g.fillRect(x+Math.sin(o.ph+k*2)*16*s,y-56*s+k*6*s,3,3);if(!paCalm()){g.fillStyle='#f6bcd4';for(let k=0;k<3;k++){const u=(t*.3+k*.33+o.ph)%1;g.fillRect(x-20*s+k*20*s+Math.sin(u*9)*6,y-30*s+u*30*s,2.5,2.5)}}break;
 case'pond':g.fillStyle='#14363f';g.beginPath();g.ellipse(x,y-6,46*s,18*s,0,0,7);g.fill();g.fillStyle='#1d5a68';g.beginPath();g.ellipse(x,y-7,42*s,15*s,0,0,7);g.fill();g.fillStyle='#3f9a5a';ell(g,x-16*s,y-8*s,6*s,3*s);ell(g,x+12*s,y-4*s,5*s,2.5*s);g.fillStyle='#ff9a4a';{const a=t*.8+o.ph;ell(g,x+Math.cos(a)*24*s,y-7*s+Math.sin(a)*8*s,4*s,1.8*s)}g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;g.beginPath();g.ellipse(x,y-7,42*s,15*s,0,0,7);g.stroke();break;
 case'palm':shadow(g,x,y,16*s);g.strokeStyle='#7a5a32';g.lineWidth=5*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10*s,y-34*s,x+4*s,y-62*s);g.stroke();g.strokeStyle='#2f8a4a';g.lineWidth=3*s;for(let k=0;k<5;k++){const a=-1.2+k*.6+Math.sin(t*1.4+o.ph+k)*.05;g.beginPath();g.moveTo(x+4*s,y-62*s);g.quadraticCurveTo(x+4*s+Math.cos(a)*18*s,y-62*s+Math.sin(a)*18*s-10*s,x+4*s+Math.cos(a)*34*s,y-62*s+Math.sin(a)*30*s);g.stroke()}g.fillStyle='#5a3a1a';g.beginPath();g.arc(x+2*s,y-60*s,3*s,0,7);g.arc(x+7*s,y-59*s,3*s,0,7);g.fill();break;
 case'sandcastle':shadow(g,x,y,22*s);g.fillStyle='#d8bc80';g.fillRect(x-18*s,y-16*s,36*s,16*s);g.fillRect(x-18*s,y-26*s,9*s,10*s);g.fillRect(x+9*s,y-26*s,9*s,10*s);g.fillRect(x-6*s,y-30*s,12*s,14*s);g.fillStyle='#b89c60';g.fillRect(x-4*s,y-10*s,8*s,10*s);g.fillStyle='#e2504c';g.fillRect(x-1,y-44*s,2,14*s);poly(g,[x+1,y-44*s,x+9*s+Math.sin(t*3+o.ph)*2,y-40*s,x+1,y-36*s]);break;
 case'yak':g.save();g.translate(x,y);g.scale(o.ph>3.5?-s:s,s);shadow(g,0,0,26);g.fillStyle='#2a1a12';g.beginPath();g.ellipse(0,-22,25,14,0,0,7);g.fill();g.fillRect(-25,-14,50,10);g.beginPath();g.ellipse(-26,-26,9,8,0,0,7);g.fill();g.strokeStyle='#e8e0c8';g.lineWidth=2.5;g.beginPath();g.moveTo(-31,-32);g.quadraticCurveTo(-38,-42,-32,-44);g.moveTo(-22,-32);g.quadraticCurveTo(-18,-42,-24,-44);g.stroke();g.fillStyle='#1a100a';[-18,-8,8,18].forEach((lx,k)=>g.fillRect(lx-2,-6,4,6+Math.sin(t*1.5+o.ph+k)*.8));g.fillStyle='#b83a2a';g.fillRect(-8,-34,16,4);g.restore();break;
 case'cairn':shadow(g,x,y,14*s);[['#6e6e76',14,7,0],['#85858e',10,6,9],['#5e5e66',7,5,17],['#8e8e98',4,3.5,24]].forEach(([c,rx,ry,h])=>{g.fillStyle=c;ell(g,x,y-ry*s-h*s,rx*s,ry*s)});break;
 case'goat':g.save();g.translate(x,y);g.scale(o.ph>3.5?-s:s,s);shadow(g,0,0,16);g.fillStyle='#e8e0d0';g.beginPath();g.ellipse(0,-16,14,8,0,0,7);g.fill();g.beginPath();g.ellipse(-14,-24,6,5,0,0,7);g.fill();g.strokeStyle='#8a7a60';g.lineWidth=1.8;g.beginPath();g.moveTo(-16,-28);g.quadraticCurveTo(-20,-36,-14,-36);g.stroke();g.fillStyle='#5a4a30';[-8,-3,5,10].forEach((lx,k)=>g.fillRect(lx-1,-10,2,10-Math.abs(Math.sin(t*2+o.ph+k))*1));g.fillStyle='#e2b84a';g.fillRect(-12,-20,3,3);g.restore();break;
 case'logs':shadow(g,x,y,16*s);g.fillStyle='#5a3a1e';g.beginPath();g.roundRect(x-15*s,y-12*s,30*s,11*s,4);g.fill();g.fillStyle='#7a5430';g.fillRect(x-15*s,y-12*s,30*s,3);g.fillStyle='#3a2410';g.beginPath();g.arc(x-15*s,y-6*s,4.5*s,0,7);g.fill();if(!paCalm()){g.fillStyle='rgba(255,150,60,'+(.5+.3*Math.sin(t*4+o.ph)).toFixed(2)+')';g.fillRect(x-1,y-16*s,2,3)}break}}

// ================= KIERROS 13 (K13-C): OMA FESTIVAALI – loppupelin kruunu =================
// S.fest={v:1,y:vuosi jolloin festari pidetty tai peruttu,plan:{y,name,stages,lineup:[id],food,price,wx,cost,snap},hist:[{y,score,fans,money,net,ln,name,week,att}],own,cnt,best,rum,nag}
// Esiintyjät: window.FEST_ART=(window.FEST_ART||[]).concat([{id,n,e,look,ok,fee,draw,tag}]) – luetaan ajonaikana. Festarin jälkeen emit('fest',{y,score,fans,money,ln,name}).
const FE_WEEK=21,FE_OPEN=15,FE_LAST=22,FE_BASE=1100,FE_NET=.22,FE_RD=17;
const FE_STG=[{id:'main',e:'🎪',n:LL('Päälava','Main Stage'),sn:LL('Pääl.','Main'),cost:0,cap:300,w:1},{id:'chill',e:'⛺',n:LL('Chill-teltta','Chill Tent'),sn:LL('Chill','Chill'),cost:350,cap:220,w:.5},{id:'forest',e:'🌲',n:LL('Metsälava','Forest Stage'),sn:LL('Metsä','Forest'),cost:480,cap:260,w:.65}];
const FE_FOOD=[{id:'none',e:'💧',n:LL('Vain vesipiste','Water point only'),c:0,inc:.4,mood:0,s:LL('Ei ruokaa. Vieraat murisevat, mutta vesi on ilmaista.','No food. Guests grumble, but the water is free.')},
 {id:'basic',e:'🌭',n:LL('Makkara ja mehu','Sausage and juice'),c:250,inc:1.6,mood:3,s:LL('Makkaraa, mehua ja kahvia. Tunnelma +3.','Sausages, juice and coffee. Mood +3.')},
 {id:'feast',e:'🍲',n:LL('Keittoa, lettuja ja mehubaari','Soup, crepes and a juice bar'),c:650,inc:3.4,mood:7,s:LL('Metsäkeitto, lettukoju ja mehubaari. Tunnelma +7, parempi myynti.','Forest soup, a crepe stall and a juice bar. Mood +7, better sales.')}];
const FE_PRICE=[{p:15,m:1.25},{p:25,m:1},{p:35,m:.7},{p:50,m:.42}];
const FE_WX=[{id:'none',e:'☁️',n:LL('Taivaan varaan','Trust the sky'),c:0,s:LL('Ei suojia. Sade pilaa tunnelman helposti.','No shelter. Rain easily ruins the mood.')},
 {id:'tents',e:'⛱️',n:LL('Katokset ja pressut','Awnings and tarps'),c:300,s:LL('Sateen haitta puolittuu.','Rain does half the damage.')},
 {id:'ins',e:'🛡️',n:LL('Tapahtumavakuutus','Event insurance'),c:450,s:LL('Vakuutus korvaa 60 % ilta-ajan yllätyskuluista.','Insurance covers 60 % of unexpected night costs.')}];
const FE_LK={};
function FE_GEN(){const L=(skin,hair,hs,shirt,hat,hc,acc)=>({skin,hair,hs,shirt,pants:'#2a2a3a',hat,hc,acc,dt:1});
 return[{id:'g_sammal',n:'DJ Sammalmatti',e:'💿',look:L('#e8b890','#5a8a3a',2,'#2f8a4a','beanie','#7a5a2a','phones'),fee:110,draw:3,tag:LL('paikallinen sammaldiskari','local moss disco')},
  {id:'g_kuusi',n:'Kuusi-Kati',e:'🎧',look:L('#f2c9a0','#c66bff',4,'#6a3fb0',null,'#fff','glasses'),fee:140,draw:3,tag:LL('hypnoottista kuusi-trancea','hypnotic spruce trance')},
  {id:'g_usva',n:'Usvakorva',e:'🌫️',look:L('#e0b08a','#3a2a1a',1,'#4a5a6a','cap','#2d6cdf','beard'),fee:160,draw:4,tag:LL('sumuinen ambient-setti','a misty ambient set')},
  {id:'g_heikki',n:'Hiljainen Heikki',e:'🔇',look:L('#d8b08c','#9a9aa0',7,'#3a3a44',null,'#fff','shades'),fee:90,draw:2,tag:LL('soittaa hiljaa mutta tarkoituksella','plays quietly but on purpose')},
  {id:'g_kaamos',n:'Kaamos-Kaarina',e:'🌌',look:L('#f0c8a8','#1a1a3a',0,'#2a2f6a','wiz','#46207a','scarf'),fee:210,draw:5,tag:LL('pimeä, painava ja upea','dark, heavy and gorgeous')},
  {id:'g_lumi',n:'Lumikuu',e:'🌙',look:L('#f4d0b0','#e8e8f0',3,'#8ab8d8',null,'#fff','phones'),fee:180,draw:4,tag:LL('kimmeltävää syntikkapoppia','shimmering synth pop')},
  {id:'g_ahma',n:'Ahma & Ahma',e:'🐺',look:L('#e6b48a','#4a2e18',5,'#7a4a2a','fur','#7a5a40','chain'),fee:240,draw:5,tag:LL('kaksi miestä, yksi basso, nolla armoa','two men, one bass, zero mercy')},
  {id:'g_viiri',n:'Viirivartija',e:'🎶',look:L('#e0a878','#7a4a1c',0,'#c8402e','band','#e2504c','bag'),fee:130,draw:3,tag:LL('kylän oma liveyhtye','the village\'s own live band')}].map(a=>Object.assign(a,{ok:()=>true}))}
const feYr=w=>Math.floor((((+w)||(S&&S.week)||1)-1)/48),feWy=w=>((((+w)||(S&&S.week)||1)-1)%48)+1;
const feClean=s=>{try{return typeof pcClean==='function'?pcClean(s,28):String(s==null?'':s).replace(/[<>]/g,'').trim().slice(0,28)}catch(e){return''}};
function feSfx(n,v){try{if(typeof sfx==='function')sfx(n,v==null?1:v)}catch(e){}}
function feS(){if(!S||typeof S!=='object')return null;let f=S.fest;if(!f||typeof f!=='object'||Array.isArray(f))f=S.fest={};
 f.v=1;if(!isFinite(+f.y))f.y=-1;if(!Array.isArray(f.hist))f.hist=[];f.hist=f.hist.filter(h=>h&&typeof h==='object').slice(-30);
 for(const k of['own','cnt','best'])if(!(+f[k]>=0))f[k]=0;if(!f.rum||typeof f.rum!=='object')f.rum={};if(!f.nag||typeof f.nag!=='object')f.nag={};
 if(!f.plan||typeof f.plan!=='object'||!Array.isArray(f.plan.lineup))f.plan=null;return f}
function feOwn(){const f=feS();return!!f&&(f.own>0||!!(S.gcd&&+S.gcd.own>0))}
function feUnl(){return!!S&&feOwn()&&(!!S.won||(+S.rep||0)>=75)}
// 'locked' | 'idle' (ei vielä / liian myöhään) | 'plan' (suunnittelu auki) | 'planned' | 'night' (portit aukeavat) | 'missed' | 'done'
function feStatus(){const f=feS();if(!f||!feUnl())return'locked';const yr=feYr(),wy=feWy(),pl=f.plan&&f.plan.y===yr?f.plan:null;
 if(f.y===yr)return'done';if(pl)return wy>FE_LAST?'missed':wy>=FE_WEEK?'night':'planned';return wy>=FE_OPEN&&wy<FE_WEEK?'plan':'idle'}
function feDefName(){let a='';try{a=typeof pcArtist==='function'?String(pcArtist()||''):''}catch(e){}return feClean((a||LL('Saundimetsä','Saundimetsä'))+' Open Air')}
function feCast(){const out=[],seen={};
 const add=(a,gen)=>{try{if(!a||typeof a.id!=='string'||seen[a.id])return;if(typeof a.ok==='function'&&!a.ok())return;
  const draw=Math.max(1,Math.min(10,+a.draw||3)),fee=Math.max(0,Math.min(5000,Math.round(+a.fee||0)));let L=a.look;
  if(typeof L==='string')L=glook(L);else if(L&&typeof L==='object')L=Object.assign({},L);else L=FE_LK[a.id]||(FE_LK[a.id]=mkLook());
  seen[a.id]=1;out.push({id:a.id,n:String(a.n||a.id).slice(0,30),e:String(a.e||'🎧'),L,fee,draw,tag:String(a.tag||''),gen:!!gen})}catch(e){}};
 try{(Array.isArray(window.FEST_ART)?window.FEST_ART:[]).forEach(a=>add(a,false))}catch(e){}
 FE_GEN().forEach(a=>add(a,true));return out}
const feStgN=n=>FE_STG.slice(0,Math.max(1,Math.min(3,n|0||1))),feMaxActs=n=>2+2*Math.max(1,Math.min(3,n|0||1)),feCap=n=>feStgN(n).reduce((a,s)=>a+s.cap,0);
function feCost(pl,cast){const fee=pl.lineup.reduce((a,id)=>{const x=cast.find(c=>c.id===id)||(pl.snap&&pl.snap[id]);return a+(x?(+x.fee||0):0)},0),stg=feStgN(pl.stages).reduce((a,s)=>a+s.cost,0),
 fd=(FE_FOOD.find(x=>x.id===pl.food)||FE_FOOD[0]).c,wx=(FE_WX.find(x=>x.id===pl.wx)||FE_WX[0]).c;return{base:FE_BASE,stg,fee,fd,wx,total:FE_BASE+stg+fee+fd+wx}}
function feDemand(pl,cast){let dr=0;for(const id of pl.lineup){const a=cast.find(x=>x.id===id)||(pl.snap&&pl.snap[id]);if(a)dr+=+a.draw||3}
 const pm=(FE_PRICE.find(x=>x.p===pl.price)||FE_PRICE[1]).m;return(Math.sqrt(Math.max(0,+S.fans||0))*3.4+(+S.rep||0)*1.2+dr*7+10)*pm}
function feForecast(pl,cast){const d=feDemand(pl,cast),cap=feCap(pl.stages),lo=Math.min(cap,Math.round(d*.88)),hi=Math.min(cap,Math.round(d*1.14));return{d,cap,lo,hi,gLo:Math.round(lo*pl.price*FE_NET),gHi:Math.round(hi*pl.price*FE_NET)}}
let FE=null,FE_DR=null; // FE = käynnissä oleva festari-ilta, FE_DR = suunnitteluluonnos
// K15: kesken festarin ladattu tallennus (sivu päivitetty / peli suljettu): lipputulo on jo maksettu, joten festari päättyy keskeytettynä – ei toista lipputuloa samasta suunnitelmasta
on('load',()=>{FE=null;FE_DR=null;try{const f=feS(),pl=f&&f.plan;if(pl&&pl.on){f.plan=null;f.y=isFinite(+pl.y)?+pl.y:feYr();
 f.hist.push({y:f.y,score:0,fans:0,money:0,net:Math.round((+pl.gateP||0)-(+pl.cost||0)),ln:Array.isArray(pl.lineup)?pl.lineup.slice():[],name:pl.name,week:S.week,att:0,cancelled:1})}}catch(e){}});

// ---------- Skenevihko: huhu, suunnittelutehtävät, festariviikko kalenteriin, edelliset festarit ----------
function feJournal(){const f=feS();if(!f)return[];const out=[],yr=feYr(),wy=feWy(),st=feStatus(),pl=f.plan&&f.plan.y===yr?f.plan:null,own=feOwn(),rep=+S.rep||0;
 if(!feUnl()){
  if(own&&rep>=55)out.push({id:'fe_rumor',g:'bileet',e:'🎪',t:LL('Huhu: metsään kaavaillaan oikeaa festaria','Rumour: a real festival is being planned in the forest'),d:LL('Kuiskitaan, että kesällä joku saa luvan järjestää koko metsän festivaalin – mutta vain nimi, joka tunnetaan tarpeeksi. Pidä silmällä mainettasi. (Tämä on oma festari, jonka ohjelman kokoat itse – eri asia kuin Saundimetsän kyläjuhla, jonka kyläyhdistys järjestää.)','Word is that this summer somebody will get permission to run a proper forest festival – but only a name that is known well enough. Keep an eye on your fame. (This is a festival of your own, with a lineup you book yourself – not the village summer fête that the village association runs.)'),s:'rumor',p:4,loc:'party'});
  else if(!own&&(S.won||rep>=75))out.push({id:'fe_hint',g:'bileet',e:'🪧',t:LL('Skene sanoo: ”ensin omat bileet”','The scene says: “own party first”'),d:LL('Metsässä sanotaan, että festivaalin järjestäjä on aina ensin ollut oman bileaukion isäntä. Pidä omat bileet.','They say in the forest that a festival organiser has always hosted their own party in the clearing first. Throw your own party.'),s:'rumor',p:4,loc:'party'});
  return out}
 const nm=pl?pl.name:feDefName(),nx=(st==='done'||st==='missed'||wy>FE_LAST)?yr+1:yr,wk=nx*48+FE_WEEK;
 out.push({id:'fe_cal',g:'bileet',e:'🎪',t:LL('Festarit: ','Festival: ')+esc(nm),d:pl?LL('Oma festivaalisi viikolla '+FE_WEEK+' (kesä). Portit aukeavat bileaukiolta.','Your own festival in week '+FE_WEEK+' (summer). The gates open at the Party Clearing.'):LL('Festarikausi kesällä, viikolla '+FE_WEEK+'. Suunnittelu avautuu viikolla '+FE_OPEN+'.','Festival season is in the summer, week '+FE_WEEK+'. Planning opens in week '+FE_OPEN+'.'),s:'cal',p:5,loc:'party',wk});
 if(st==='plan'){const ts=[LL('Valitse festarin nimi ja lavat','Choose the festival name and stages'),LL('Kokoa line-up esiintyjistä','Put the line-up together'),LL('Päätä lipun hinta, ruoka ja sääsuoja','Decide ticket price, food and weather cover')];
  ts.forEach((t,i)=>out.push({id:'fe_t'+i,g:'bileet',e:['📝','🎤','🎟️'][i],t,d:LL('Festarin suunnittelu tehdään Bileaukion valikon kautta. Budjetti ratkaisee: lava, esiintyjät ja ruoka maksavat etukäteen.','Festival planning is done through the Party Clearing menu. The budget decides: stage, acts and food are paid up front.'),s:'open',p:6,loc:'party',n:[0,1]}))}
 if(pl&&(st==='planned'||st==='night'))out.push({id:'fe_night',g:'bileet',e:'🎆',t:st==='night'?LL('Festarin portit aukeavat nyt!','The festival gates open now!'):LL('Valmistaudu festareihin','Get ready for the festival'),d:LL('Viikolla '+FE_WEEK+' bileaukiolta pääsee festivaalille. Esiintyjiä: '+pl.lineup.length+', lavoja: '+pl.stages+', lipun hinta '+pl.price+' €.','In week '+FE_WEEK+' you can enter the festival from the Party Clearing. Acts: '+pl.lineup.length+', stages: '+pl.stages+', ticket price '+pl.price+' €.'),s:'open',p:st==='night'?9:6,loc:'party',wk:yr*48+FE_WEEK});
 f.hist.slice(-6).forEach(h=>out.push({id:'fe_h'+h.y+'_'+(h.week||0),g:'bileet',e:'🏆',t:esc(String(h.name||'Festari')),d:LL('Pisteet '+(h.score|0)+'/100, yleisöä '+(h.att|0)+', tulos '+((h.net|0)>=0?'+':'')+(h.net|0)+' €.','Score '+(h.score|0)+'/100, audience '+(h.att|0)+', result '+((h.net|0)>=0?'+':'')+(h.net|0)+' €.'),s:'done',p:2,loc:'party'}));
 return out}
if(typeof jReg==='function')jReg(feJournal);

// ---------- Valikko Bileaukion valikkoon ----------
function feOptLabel(){const st=feStatus();return{plan:LL('Suunnittele oma festivaali','Plan your own festival'),planned:LL('Festarin suunnitelma','Festival plan'),night:LL('Avaa festivaalin portit!','Open the festival gates!'),done:LL('Festarit: tämän vuoden tulos','Festival: this year\'s result'),missed:LL('Festarit jäivät pitämättä','The festival was missed'),idle:LL('Festarit (kesällä)','Festival (in summer)')}[st]||''}
function feSub(){const st=feStatus(),f=feS(),pl=f&&f.plan;return{plan:LL('Suunnittelu auki – festari viikolla '+FE_WEEK,'Planning is open – festival in week '+FE_WEEK),planned:pl?esc(pl.name)+LL(' · viikolla '+FE_WEEK,' · in week '+FE_WEEK):'',night:pl?esc(pl.name)+LL(' · nyt!',' · now!'):'',done:LL('Seuraava festari ensi kesänä','The next festival is next summer'),missed:LL('Seuraava yritys ensi kesänä','Try again next summer'),idle:LL('Suunnittelu avautuu viikolla '+FE_OPEN+' (kevään lopussa)','Planning opens in week '+FE_OPEN+' (end of spring)')}[st]||''}
{const m=typeof CA_MENU!=='undefined'?CA_MENU:null;if(m&&typeof m.party==='function'){const f0=m.party;
 m.party=function(){f0.apply(this,arguments);try{if(feStatus()!=='locked'&&dlg&&Array.isArray(dlg.opts)){const i=dlg.opts.indexOf(CLOSE);dlg.opts.splice(i<0?dlg.opts.length:i,0,{t:'🎪 '+feOptLabel(),sub:feSub(),fn:()=>feMenu()});renderDlg()}}catch(e){console.error('feMenu opt',e)}}}}
function feBack(){placeMenu('party')}
function feMenu(){const st=feStatus(),f=feS();if(!f)return;const back={t:LL('Takaisin','Back'),fn:feBack},hist=f.hist.length?{t:LL('📜 Aiemmat festarit','📜 Past festivals'),sub:f.hist.length+LL(' kpl · paras '+f.best+'/100',' · best '+f.best+'/100'),fn:feHist}:null,lg=paLogoHtml(44);
 const head=(lg?'<div style="float:right;margin:0 0 6px 10px">'+lg+'</div>':'');
 if(st==='plan')return openDlg({title:LL('🎪 Oma festivaali','🎪 Your own festival'),text:head+LL('Nimesi kantaa jo niin pitkälle, että voit järjestää koko festivaalin: lavat, line-upin, ruoan ja liput. Suunnittele nyt – kulut maksetaan etukäteen, tuotto tulee lipunmyynnistä ja illasta. Se voi mennä myös tappiolle. Festari pidetään viikolla '+FE_WEEK+'.','Your name carries far enough that you can run a whole festival: stages, line-up, food and tickets. Plan it now – costs are paid up front, income comes from ticket sales and the night. It can also end in a loss. The festival is held in week '+FE_WEEK+'.'),opts:[{t:LL('📝 Aloita suunnittelu','📝 Start planning'),sub:LL('Maksat vasta lopussa vahvistaessasi','You only pay when you confirm at the end'),fn:feDesign},hist,back].filter(Boolean)});
 if(st==='planned'||st==='night'){const pl=f.plan,cast=feCast();return openDlg({title:'🎪 '+esc(pl.name),text:head+feSummaryTxt(pl,cast,false)+(st==='night'?LL('<br><br><b>Portit ovat auki tällä viikolla!</b>','<br><br><b>The gates are open this week!</b>'):LL('<br><br>Festari alkaa viikolla '+FE_WEEK+'. Suunnitelmaa ei voi enää muuttaa, mutta sen voi perua.','<br><br>The festival starts in week '+FE_WEEK+'. The plan can no longer be changed, but it can be cancelled.')),
   opts:[st==='night'?{t:LL('🎆 Avaa portit – festari-ilta alkaa!','🎆 Open the gates – the festival night begins!'),sub:S.energy<35?LL('Tarvitset vähintään 35 energiaa','You need at least 35 energy'):LL('Kestää n. 3–4 minuuttia · −35 energiaa','Takes about 3–4 minutes · −35 energy'),dis:S.energy<35,fn:feBegin}:null,
    {t:LL('Peru festivaali','Cancel the festival'),sub:LL('Puolet kuluista palautuu ('+Math.round(pl.cost*.5)+' €), maine −1','Half the costs come back ('+Math.round(pl.cost*.5)+' €), fame −1'),fn:()=>openDlg({title:LL('Perutaanko?','Cancel it?'),text:LL('Esiintyjät ja lavat on jo tilattu. Peruutuksesta palautuu puolet.','The acts and stages are already booked. Half is refunded on cancellation.'),opts:[{t:LL('Peru festari','Cancel the festival'),fn:feCancel},{t:LL('En peru','Keep it'),fn:feMenu}]})},back].filter(Boolean)})}
 if(st==='done'){const h=f.hist[f.hist.length-1];return openDlg({title:LL('🎪 Festarit','🎪 Festival'),text:head+(h?LL('Tämän vuoden festari ('+esc(h.name)+') on pidetty: pisteet '+h.score+'/100, tulos '+(h.net>=0?'+':'')+h.net+' €. Ensi kesänä uudestaan.','This year\'s festival ('+esc(h.name)+') has been held: score '+h.score+'/100, result '+(h.net>=0?'+':'')+h.net+' €. Again next summer.'):LL('Tämän vuoden festari on pidetty.','This year\'s festival has been held.')),opts:[hist,back].filter(Boolean)})}
 openDlg({title:LL('🎪 Festarit','🎪 Festival'),text:head+(st==='missed'?LL('Et ehtinyt pitää festaria tänä kesänä. Ensi kesänä uusi yritys.','You did not get to hold the festival this summer. Try again next summer.'):LL('Festarikausi on kesällä. Suunnittelu avautuu viikolla '+FE_OPEN+' (nyt on viikko '+feWy()+'), ja portit aukeavat viikolla '+FE_WEEK+'. Suunnittele ennen sitä.','Festival season is in the summer. Planning opens in week '+FE_OPEN+' (it is week '+feWy()+' now), and the gates open in week '+FE_WEEK+'. Plan before then.')),opts:[hist,back].filter(Boolean)})}
function feHist(){const f=feS();openDlg({title:LL('📜 Aiemmat festarit','📜 Past festivals'),text:f.hist.length?f.hist.slice().reverse().map(h=>'<b>'+esc(String(h.name||'Festari'))+'</b> · '+LL('vuosi ','year ')+((h.y|0)+1)+': '+(h.score|0)+'/100 · '+(h.att|0)+LL(' vierasta',' guests')+' · '+((h.net|0)>=0?'+':'')+(h.net|0)+' €').join('<br>'):LL('Ei vielä festareita.','No festivals yet.'),opts:[{t:LL('Takaisin','Back'),fn:feMenu}]})}
function feCancel(){const f=feS(),pl=f&&f.plan;if(!pl)return feMenu();const back=Math.round(pl.cost*.5);S.money+=back;f.y=feYr();f.plan=null;if(typeof caRep==='function')caRep(-1);log('bad',LL('Peruit festivaalin '+pl.name+'. Palautus '+back+' €, maine −1.','You cancelled the festival '+pl.name+'. Refund '+back+' €, fame −1.'));save();renderHud();feBack()}
// ---------- Suunnittelu: nimi → lavat → line-up → ruoka → hinta → sää → vahvistus ----------
function feActsOf(pl,cast){return pl.lineup.map(id=>cast.find(c=>c.id===id)||(pl.snap&&pl.snap[id]&&Object.assign({id},pl.snap[id]))).filter(Boolean)}
function feSummaryTxt(pl,cast){const c=feCost(pl,cast),fc=feForecast(pl,cast),acts=feActsOf(pl,cast),fd=FE_FOOD.find(x=>x.id===pl.food)||FE_FOOD[0],wx=FE_WX.find(x=>x.id===pl.wx)||FE_WX[0];
 return'<b>'+esc(pl.name)+'</b><br>'+feStgN(pl.stages).map(s=>s.e+' '+s.n).join(' · ')+'<br>🎤 '+(acts.map(a=>esc(a.n)).join(', ')||'–')+'<br>'+fd.e+' '+fd.n+' · 🎟️ '+pl.price+' € · '+wx.e+' '+wx.n
 +'<br><small>'+LL('Kulut: perusmaksut ','Costs: base fees ')+c.base+' + '+LL('lavat ','stages ')+c.stg+' + '+LL('esiintyjät ','acts ')+c.fee+' + '+LL('ruoka ','food ')+c.fd+' + '+LL('sää ','weather ')+c.wx+' = <b>'+c.total+' €</b>'
 +'<br>'+LL('Ennuste: '+fc.lo+'–'+fc.hi+' lippua (mahtuu '+fc.cap+') → lipputulo n. '+fc.gLo+'–'+fc.gHi+' € (järjestäjälle jää '+Math.round(FE_NET*100)+' %).','Forecast: '+fc.lo+'–'+fc.hi+' tickets (capacity '+fc.cap+') → gate income about '+fc.gLo+'–'+fc.gHi+' € (the organiser keeps '+Math.round(FE_NET*100)+' %).')
 +'<br>'+LL('Sää-riski: sateen todennäköisyys n. 35 %. Illan yllätykset maksavat – ja voivat viedä tappiolle.','Weather risk: about a 35 % chance of rain. Surprises on the night cost money – and can end in a loss.')+'</small>'}
const feCash=()=>LL('Rahaa: ','Cash: ')+Math.round(S.money)+' €';
// Puhelin: nimikenttä ≥ 44 px ja 16 px (ei iOS-zoomia), vaakatilassa dialogi ylös (HUD:n alle) ettei virtuaalinäppäimistö peitä kenttää
try{addCss('body.mob #dlg #feNm{box-sizing:border-box;min-height:44px;font-size:16px}@media (max-height:430px){body.mob #dlg:has(#feNm){top:calc(env(safe-area-inset-top) + 56px);transform:translateX(-50%);animation:none}}')}catch(e){}
function feDesign(){FE_DR={name:feDefName(),stages:1,lineup:[],food:'basic',price:25,wx:'none'};feStepName()}
function feStepName(){const D=FE_DR;if(!D)return feMenu();let a='';try{a=feClean(pcArtist())}catch(e){}a=a||'Saundimetsä'/*nimi*/;
 const names=[a+' Open Air',a+' Festival',LL('Saundimetsä-festari: ','Saundimetsä Festival: ')+a,a+LL(' – Metsän Yö',' – Forest Night')].map(feClean).filter((n,i,r)=>n&&r.indexOf(n)===i);
 openDlg({title:LL('📝 Festivaalin nimi','📝 Festival name'),text:LL('Mikä festivaalin nimi on? Se painetaan kankaisiin ja lippuihin logosi kanssa. ','What is the festival called? It is printed on the banners and tickets next to your logo. ')+feCash(),
  opts:[...names.map(n=>({t:esc(n),fn:()=>{D.name=n;feStepStages()}})),{t:LL('✏️ Oma nimi…','✏️ Own name…'),fn:()=>{ // nimi dialogin omaan tekstikenttään (prompt() ei toimi kaikissa upotuksissa)
   const rd=()=>{let v='';try{const el=document.getElementById('feNm');v=el?el.value:''}catch(e){}return feClean(v)};
   openDlg({title:LL('✏️ Festivaalin nimi','✏️ Festival name'),text:LL('Kirjoita nimi (2–28 merkkiä):','Type a name (2–28 characters):')+'<br><input type="text" id="feNm" maxlength="28" value="'+esc(D.name||'')+'" style="width:100%;margin-top:8px">',
    opts:[{t:LL('Tallenna nimi','Save name'),fn:()=>{const v=rd();if(v&&v.length>=2)D.name=v;feStepStages()}},{t:LL('Takaisin','Back'),fn:feStepStages}]});
   try{setTimeout(()=>{const el=document.getElementById('feNm');if(el){el.focus();el.select();el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pick(0)}})}},30)}catch(e){}}},{t:LL('Takaisin','Back'),fn:feMenu}]})}
function feStepStages(){const D=FE_DR;if(!D)return feMenu();
 openDlg({title:LL('🏕️ Lavat','🏕️ Stages'),text:LL('Montako lavaa? Useampi lava = enemmän tilaa ja esiintyjiä, mutta isommat kulut ja enemmän pyöriteltävää. ','How many stages? More stages = more room and acts, but bigger costs and more to juggle. ')+feCash(),
  opts:[1,2,3].map(n=>{const ss=feStgN(n),c=ss.reduce((a,s)=>a+s.cost,0);return{t:ss.map(s=>s.e).join('')+' '+n+(EN?(n>1?' stages':' stage'):(n>1?' lavaa':' lava')),sub:ss.map(s=>s.n).join(' + ')+' · '+LL('mahtuu ','capacity ')+feCap(n)+LL(' · esiintyjiä enintään ',' · up to ')+feMaxActs(n)+LL(' · lavakulut ',' acts · stage costs ')+c+' €',fn:()=>{D.stages=n;D.lineup=D.lineup.slice(0,feMaxActs(n));feStepLineup()}}}).concat({t:LL('◀ Takaisin','◀ Back'),fn:feStepName})})}
function feAutoLine(D,cast){const mx=feMaxActs(D.stages),list=cast.slice().sort((a,b)=>(b.draw+1)/(b.fee+60)-(a.draw+1)/(a.fee+60)),res=[],budget=Math.max(300,(+S.money||0)*.55);let sum=0;
 for(const a of list){if(res.length>=mx)break;if(sum+a.fee>budget)continue;res.push(a.id);sum+=a.fee}
 // vähintään yksi esiintyjä per lava: halvimmat täyttävät loput
 for(const a of cast.slice().sort((a,b)=>a.fee-b.fee)){if(res.length>=D.stages)break;if(!res.includes(a.id))res.push(a.id)}return res}
function feStepLineup(){const D=FE_DR;if(!D)return feMenu();const cast=feCast(),mx=feMaxActs(D.stages);D.lineup=D.lineup.filter(id=>cast.some(c=>c.id===id)).slice(0,mx);
 const list=cast.slice().sort((a,b)=>(a.gen-b.gen)||(b.draw-a.draw)),fee=D.lineup.reduce((a,id)=>a+(cast.find(c=>c.id===id)?.fee||0),0);
 openDlg({title:LL('🎤 Line-up','🎤 Line-up'),text:LL('Valitse esiintyjät ('+D.lineup.length+'/'+mx+', vähintään '+D.stages+'). Tutut hahmot tulevat, kun olet tutustunut heihin pelin aikana; loput ovat paikallisia nimiä. Esiintyjien palkat '+fee+' €. Itse soitat päälavan päätössetin. ','Pick the acts ('+D.lineup.length+'/'+mx+', at least '+D.stages+'). Familiar characters appear once you have got to know them during the game; the rest are local names. Act fees '+fee+' €. You play the main stage closing set yourself. ')+feCash(),
  opts:[{t:LL('✔ Valmis','✔ Done')+' · '+D.lineup.length+'/'+mx,dis:D.lineup.length<D.stages,fn:feStepFood},{t:LL('✨ Automaattinen line-up','✨ Automatic line-up'),sub:LL('Paras vetovoima suhteessa hintaan','Best draw for the price'),fn:()=>{D.lineup=feAutoLine(D,cast);feStepLineup()}},
   ...list.map(a=>{const on=D.lineup.includes(a.id);return{t:(on?'✔ ':'＋ ')+a.e+' '+esc(a.n)+' · '+a.fee+' €',sub:LL('vetovoima ','draw ')+'★'.repeat(Math.max(1,Math.ceil(a.draw/2)))+(a.tag?' · '+esc(a.tag):'')+(a.gen?'':LL(' · tuttu',' · familiar')),dis:!on&&D.lineup.length>=mx,fn:()=>{if(on)D.lineup.splice(D.lineup.indexOf(a.id),1);else D.lineup.push(a.id);feStepLineup()}}}),
   {t:LL('◀ Takaisin','◀ Back'),fn:feStepStages}]})}
function feStepFood(){const D=FE_DR;if(!D)return feMenu();
 openDlg({title:LL('🍲 Ruoka ja mehu','🍲 Food and juice'),text:LL('Mitä festivaalilla syödään? Ruoka nostaa tunnelmaa ja tuo tuloja, mutta maksaa etukäteen. ','What does the festival eat? Food lifts the mood and brings income, but is paid up front. ')+feCash(),
  opts:FE_FOOD.map(x=>({t:x.e+' '+x.n+(x.c?' · '+x.c+' €':''),sub:x.s,fn:()=>{D.food=x.id;feStepPrice()}})).concat({t:LL('◀ Takaisin','◀ Back'),fn:feStepLineup})})}
function feStepPrice(){const D=FE_DR;if(!D)return feMenu();const cast=feCast();
 openDlg({title:LL('🎟️ Lipun hinta','🎟️ Ticket price'),text:LL('Halpa lippu täyttää alueen, kallis lippu tuottaa enemmän per vieras – mutta hätyyttää väkeä pois. Alueelle mahtuu '+feCap(D.stages)+'.','A cheap ticket fills the grounds, a pricey one earns more per guest – but scares people off. The grounds hold '+feCap(D.stages)+'.'),
  opts:FE_PRICE.map(x=>{const f=feForecast(Object.assign({},D,{price:x.p}),cast);return{t:x.p+' €',sub:LL('ennuste ','forecast ')+f.lo+'–'+f.hi+LL(' lippua → ',' tickets → ')+f.gLo+'–'+f.gHi+' €',fn:()=>{D.price=x.p;feStepWx()}}}).concat({t:LL('◀ Takaisin','◀ Back'),fn:feStepFood})})}
function feStepWx(){const D=FE_DR;if(!D)return feMenu();
 openDlg({title:LL('☂️ Sää-riski','☂️ Weather risk'),text:LL('Kesäsade, sähkökatko tai hukassa oleva esiintyjä osuu festareilla melkein aina kohdalle. Miten varaudut? ','Summer rain, a power cut or a lost act hits almost every festival. How do you prepare? ')+feCash(),
  opts:FE_WX.map(x=>({t:x.e+' '+x.n+(x.c?' · '+x.c+' €':''),sub:x.s,fn:()=>{D.wx=x.id;feStepSum()}})).concat({t:LL('◀ Takaisin','◀ Back'),fn:feStepPrice})})}
function feStepSum(){const D=FE_DR;if(!D)return feMenu();const cast=feCast(),c=feCost(D,cast),lg=paLogoHtml(44);
 openDlg({title:LL('📋 Festarin suunnitelma','📋 Festival plan'),text:(lg?'<div style="float:right;margin:0 0 6px 10px">'+lg+'</div>':'')+feSummaryTxt(D,cast)+'<br>'+feCash()+(c.total>S.money?LL(' – <b>ei riitä!</b>',' – <b>not enough!</b>'):''),
  opts:[{t:LL('✅ Vahvista ja maksa ','✅ Confirm and pay ')+c.total+' €',sub:LL('Maksu menee heti. Festari pidetään viikolla '+FE_WEEK+'.','Paid right away. The festival is held in week '+FE_WEEK+'.'),dis:c.total>S.money||D.lineup.length<D.stages,fn:feConfirm},{t:LL('✏️ Muokkaa line-upia','✏️ Edit the line-up'),fn:feStepLineup},{t:LL('Hylkää suunnitelma','Discard the plan'),fn:()=>{FE_DR=null;feBack()}}]})}
function feConfirm(){const D=FE_DR,f=feS();if(!D||!f||feStatus()!=='plan')return feMenu();const cast=feCast(),c=feCost(D,cast);if(S.money<c.total||D.lineup.length<D.stages)return feStepSum();
 const snap={};D.lineup.forEach(id=>{const a=cast.find(x=>x.id===id);if(a)snap[id]={n:a.n,e:a.e,fee:a.fee,draw:a.draw}});
 S.money-=c.total;f.plan={y:feYr(),name:D.name,stages:D.stages,lineup:D.lineup.slice(),food:D.food,price:D.price,wx:D.wx,cost:c.total,snap,wk:S.week};FE_DR=null;
 log('good',LL('Festivaali ”'+D.name+'” suunniteltu ja maksettu ('+c.total+' €). Portit aukeavat viikolla '+FE_WEEK+'.','The festival “'+D.name+'” is planned and paid for ('+c.total+' €). The gates open in week '+FE_WEEK+'.'));feSfx('coin');save();renderHud();feMenu()}

// ---------- Viikkokoukut: huhu, muistutus, myöhästyminen; viikko-ilmoitus festarilla ----------
on('week',()=>{try{const f=feS();if(!f)return;const yr=feYr(),wy=feWy();
 if(f.plan&&f.plan.y<yr)f.plan=null;
 if(f.plan&&f.plan.y===yr&&wy>FE_LAST){const pl=f.plan;f.plan=null;f.y=yr;f.hist.push({y:yr,score:0,fans:0,money:-pl.cost,net:-pl.cost,ln:pl.lineup.slice(),name:pl.name,week:S.week,att:0,cancelled:1});if(typeof caRep==='function')caRep(-3);
  log('bad',LL('Festivaali ”'+pl.name+'” jäi pitämättä – et avannut portteja ajoissa. Kulut ('+pl.cost+' €) menetettiin, maine −3.','The festival “'+pl.name+'” was never held – you did not open the gates in time. The costs ('+pl.cost+' €) are lost, fame −3.'));return}
 if(!feUnl()){const k='h'+yr;if(feOwn()&&(+S.rep||0)>=55&&!f.rum[k]&&wy>=6){f.rum[k]=1;log('',LL('🎪 Huhu: metsään kaavaillaan omaa festaria, jonka ohjelman kokoat itse – tarvitaan vain tarpeeksi kuuluisa nimi.','🎪 Rumour: a festival of your own is being planned in the forest, with a lineup you book yourself – it just needs a famous enough name.'))}return}
 if(f.y===yr)return;
 if(wy===FE_OPEN&&!f.plan)log('good',LL('🎪 Festarisuunnittelu on auki! Bileaukion valikosta voit suunnitella oman festivaalin – portit aukeavat viikolla '+FE_WEEK+'.','🎪 Festival planning is open! From the Party Clearing menu you can plan your own festival – the gates open in week '+FE_WEEK+'.'));
 else if(wy===FE_WEEK-2&&!f.plan)log('bad',LL('🎪 Festarisuunnittelu sulkeutuu pian – kaksi viikkoa aikaa.','🎪 Festival planning closes soon – two weeks left.'));
 else if(wy===FE_WEEK&&f.plan)log('good',LL('🎆 Festivaaliviikko! Avaa portit Bileaukiolta ennen kuin viikko '+FE_LAST+' päättyy.','🎆 Festival week! Open the gates at the Party Clearing before week '+FE_LAST+' ends.'))}catch(e){console.error('fe week',e)}});
// festariviikon muistutusdialogi kartalle palatessa (kerran viikossa)
on('screen',s=>{try{if(s!=='world'||dlg||!S)return;const f=feS();if(!f||feStatus()!=='night'||f.nag[S.week])return;f.nag[S.week]=1;
 openDlg({title:LL('🎆 Festivaaliviikko!','🎆 Festival week!'),text:LL('”'+esc(f.plan.name)+'” on pystytetty bileaukiolle. Lavat odottavat, esiintyjät kahvittelevat. Portit voi avata Bileaukion valikosta.','“'+esc(f.plan.name)+'” has been set up at the Party Clearing. The stages are waiting, the acts are having coffee. You can open the gates from the Party Clearing menu.'),opts:[{t:LL('Ok','OK')}]})}catch(e){}});
// ---------- Festari-ilta: simulaatio ----------
function feMkCrowd(ns){const lite=paLite(),N=lite?40:62,out=[];for(let s=0;s<ns;s++){const a=[];for(let i=0;i<N;i++)a.push({x:R(40,760),y:R(326,420),ph:R(0,7),skin:rnd(SKIN),hair:rnd(HAIR),shirt:rnd(SHIRT),pants:rnd(PANTS),tee:Math.random()<.2,gl:Math.random()<.3});a.sort((p,q)=>p.y-q.y);out.push(a)}return out}
function feBegin(){const f=feS(),pl=f&&f.plan;if(!pl||feStatus()!=='night'||S.energy<35)return;const cast=feCast(),ns=Math.max(1,Math.min(3,pl.stages|0||1));
 let acts=feActsOf(pl,cast).map(a=>({id:a.id,n:a.n,e:a.e,L:a.L||FE_LK[a.id]||(FE_LK[a.id]=mkLook()),draw:+a.draw||3,fee:+a.fee||0,q:0,st:0}));
 if(!acts.length)acts=[{id:'g_x',n:'DJ Sammalmatti',e:'💿',L:mkLook(),draw:3,fee:0,q:0,st:0}];
 acts.forEach(a=>{a.q=Math.max(22,Math.min(98,Math.round(30+a.draw*6.5+R(-8,12))))});acts.sort((a,b)=>a.draw-b.draw);
 const rounds=[];for(let i=0;i<acts.length;i+=ns){const g=acts.slice(i,i+ns).sort((a,b)=>b.draw-a.draw);g.forEach((a,k)=>a.st=k);rounds.push(g)}
 const dem=feDemand(pl,cast)*R(.88,1.14),sold=Math.max(20,Math.min(feCap(ns),Math.round(isFinite(dem)?dem:100))),gate=Math.round(sold*pl.price*FE_NET),rain=Math.random()<.35,Rn=rounds.length;
 const evs=[];if(rain)evs.push({k:'rain'});['power','missing','guest'].sort(()=>Math.random()-.5).slice(0,Math.random()<.5?1:2).forEach(k=>evs.push({k}));
 const used=new Set();evs.forEach(e=>{e.r=Math.floor(R(0,Rn));while(used.has(e.r)&&used.size<Rn)e.r=(e.r+1)%Rn;used.add(e.r);e.at=R(.15,.7)*FE_RD;e.done=0});
 S.money+=gate;S.energy=cl(S.energy-35);pl.on=1;pl.gateP=gate;
 FE={pl,name:pl.name,ns,acts,rounds,R:Rn,round:0,rt:0,ph:'night',cur:0,m:Array(ns).fill(30),boost:Array(ns).fill(0),cr:Array(ns).fill(0),sold,att:sold,gate,rain,rainT:0,rainPen:1,out:0,sur:0,gu:null,mood:30,moodSum:0,moodT:0,evs,evq:[],evMoney:0,t:0,ff:0,cheerCD:0,cheers:0,toast:'',toastT:0,fx:[],perf:null,dj:null,dawn:0,fd:FE_FOOD.find(x=>x.id===pl.food)||FE_FOOD[0],cw:feMkCrowd(ns),guestIds:[]};
 feSfx('gong',.8);setTimeout(()=>feSfx('bellS',.6),700);setScreen('fest');feRound(0);save();renderHud()}
function feRound(r){const F=FE;if(!F)return;F.round=r;F.rt=0;const acts=F.rounds[r]||[];feSfx('whoosh',.6);
 F.toast=LL('▶ Kierros '+(r+1)+'/'+F.R+': ','▶ Round '+(r+1)+'/'+F.R+': ')+acts.map(a=>a.e+' '+a.n).join(' · ');F.toastT=4.5}
function feBump(s,v){const F=FE;if(!F)return;if(s<0)F.m=F.m.map(m=>Math.max(0,Math.min(100,m+v)));else if(F.m[s]!=null)F.m[s]=Math.max(0,Math.min(100,F.m[s]+v))}
function feMon(d){const F=FE;if(!F)return 0;if(d<0){if(F.pl.wx==='ins')d=Math.round(d*.4);d=-Math.min(-d,Math.max(0,Math.round(S.money)))}S.money+=d;F.evMoney+=d;return d}
function feEvQ(q,msg,bad){const F=FE;if(!F)return;F.evq.push(q);if(msg){F.toast=msg;F.toastT=5}feSfx(bad?'bad':'ok',.7);renderHud()}
function feBurst(x,y,c,n){const F=FE;if(!F)return;if(paCalm())n=Math.ceil(n/3);for(let i=0;i<n&&F.fx.length<150;i++)F.fx.push({x,y,vx:R(-110,110),vy:R(-190,-40),g:260,t:R(.6,1.3),c,s:R(2,4)})}
function feCheer(){const F=FE;if(!F||F.ph!=='night'||F.cheerCD>0||dlg)return;F.cheerCD=4;F.cheers++;F.boost[F.cur]=Math.min(14,F.boost[F.cur]+9);feBump(F.cur,3);feBurst(R(250,550),330,rnd(['#7dff6a','#c66bff','#ffb347','#4fc3ff']),16);feSfx('pop',.7);
 F.toast=rnd([LL('📣 ”Kädet ilmaan!”','📣 “Hands in the air!”'),LL('📣 ”Metsä, tuntuuko tämä?!”','📣 “Forest, can you feel this?!”'),LL('📣 ”Ääntä!”','📣 “Make some noise!”')]);F.toastT=1.6}
function feUpd(dt){const F=FE;if(!F){if(screen==='fest')setScreen('world');return}F.t+=dt;F.toastT=Math.max(0,F.toastT-dt);F.cheerCD=Math.max(0,F.cheerCD-dt);
 for(let i=F.fx.length-1;i>=0;i--){const q=F.fx[i];q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;if(q.t<=0)F.fx.splice(i,1)}
 if(F.ph==='dawn'){const p0=F.dawn;F.dawn+=dt;if(p0<.1&&F.dawn>=.1){feSfx('fame',.9);feBurst(400,260,'#ffd84a',40)}if(F.dawn>=9){F.ph='end';feFinish()}return}
 if(F.ph!=='night')return;
 const d=dt*(F.ff?3:1);F.rt+=d;F.rainT=Math.max(0,F.rainT-d);F.out=Math.max(0,F.out-d);F.sur=Math.max(0,F.sur-d);if(F.gu){F.gu.t-=d;if(F.gu.t<=0)F.gu=null}
 const acts=F.rounds[F.round]||[];
 for(let s=0;s<F.ns;s++){const here=acts.filter(a=>a.st===s&&!a.gone);let tgt=here.length?Math.max(...here.map(a=>a.q-(a.late?10:0))):26;
  if(s===0&&F.gu)tgt=Math.max(tgt,F.gu.a.q);tgt+=F.fd.mood+F.boost[s]-(F.rainT>0?14*F.rainPen:0);if(F.out>0)tgt=Math.min(tgt,12);
  tgt=Math.max(0,Math.min(100,tgt));F.m[s]+=(tgt-F.m[s])*Math.min(1,d*.32);F.boost[s]=Math.max(0,F.boost[s]-d*2.2)}
 let ws=0;const w=F.m.map((m,s)=>{const x=FE_STG[s].w*(.35+m/100);ws+=x;return x});F.cr=w.map(x=>Math.round(F.att*x/Math.max(.01,ws)));
 const ct=Math.max(1,F.cr.reduce((a,b)=>a+b,0));F.mood=F.m.reduce((a,m,s)=>a+m*F.cr[s],0)/ct;if(!isFinite(F.mood))F.mood=30;F.moodSum+=F.mood*d;F.moodT+=d;
 if(!paCalm()&&Math.random()<dt*(2+F.mood/20)&&F.fx.length<120)F.fx.push({x:R(60,740),y:R(320,440),vx:R(-10,10),vy:R(-90,-40),g:30,t:R(.8,1.6),c:rnd(['#7dff6a','#c66bff','#ffb347','#4fc3ff']),s:2});
 if(!dlg){const ev=F.evs.find(e=>!e.done&&e.r===F.round&&F.rt>=e.at);if(ev){ev.done=1;feEvent(ev.k);return}}
 if(F.rt>=FE_RD){if(F.round+1>=F.R)feDjIntro();else feRound(F.round+1)}}
function feEvDlg(title,text,opts){openDlg({title,text,opts,por:false})}
function feEvent(k){const F=FE;if(!F)return;const tn=F.pl.wx==='tents',ins=F.pl.wx==='ins',acts=(F.rounds[F.round]||[]).filter(a=>!a.gone);
 if(k==='rain'){feSfx('splash',.8);const rc=tn?60:180;
  return feEvDlg(LL('🌧️ Sade!','🌧️ Rain!'),LL('Taivas pimenee ja ensimmäiset pisarat osuvat lavan katolle. Yleisö vilkuilee pilviä, ja joku jo kaivaa jätesäkkiä päähänsä. '+(tn?'Katokset on pystytetty, mutta ne eivät riitä kaikille.':ins?'Vakuutus kattaa osan yllätyskuluista.':'Mitä teet?'),'The sky darkens and the first drops hit the stage roof. The crowd glances at the clouds and someone is already pulling a bin bag over their head. '+(tn?'The awnings are up, but they won\'t cover everyone.':ins?'The insurance covers part of the surprise costs.':'What do you do?')),[
   {t:LL('☂️ Jaa sadeviitat ja avaa katokset (−'+rc+' €)','☂️ Hand out ponchos and open the awnings (−'+rc+' €)'),fn:()=>{feMon(-rc);F.rainT=FE_RD*1.4;F.rainPen=tn?.1:.25;feEvQ(90,LL('☂️ Sadeviitat jakoon – tunnelma kestää','☂️ Ponchos handed out – the mood holds'))}},
   {t:LL('🎶 Anna sataa – tanssitaan märkinä','🎶 Let it rain – dance soaked'),sub:LL('ilmainen, mutta riskialtis','free, but risky'),fn:()=>{F.rainT=FE_RD*1.4;F.rainPen=tn?.5:1;if(Math.random()<.4){feBump(-1,8);feEvQ(80,LL('🌧️ Sateessa tanssiminen on festarin paras osa! Tunnelma nousee','🌧️ Dancing in the rain is the best part of a festival! The mood rises'))}else feEvQ(tn?55:35,LL('🌧️ Märkä väki alkaa hytistä','🌧️ The soaked crowd starts to shiver'),true)}},
   {t:LL('⏱️ Lyhennä settejä ja siirrä väki katoksiin','⏱️ Shorten the sets and move people under cover'),sub:LL('ilmainen, kohtuullinen','free, middling'),fn:()=>{F.rainT=FE_RD*1.2;F.rainPen=tn?.3:.6;feEvQ(65,LL('⏱️ Ohjelmaa tiivistettiin – ei hätää','⏱️ The programme was condensed – no panic'))}}])}
 if(k==='power'){feSfx('glitch',.8);
  return feEvDlg(LL('⚡ Sähkökatko!','⚡ Power cut!'),LL('Kaikki sammuu kesken kappaleen. Pimeässä kuuluu vain yhteinen ”ooooh” ja jonkun puhelimen taskulamppu. Veikko-setä väittää, ettei koskenut mihinkään.','Everything dies mid-track. In the dark there is only a collective “ooooh” and someone\'s phone torch. Uncle Veikko claims he didn\'t touch anything.'),[
   {t:LL('🔌 Käynnistä varageneraattori (−150 €)','🔌 Start the backup generator (−150 €)'),fn:()=>{feMon(-150);F.out=4;feEvQ(90,LL('🔌 Generaattori jyrisee – valot takaisin','🔌 The generator roars – lights are back'))}},
   {t:LL('🔥 Akustinen hetki nuotiolla','🔥 Acoustic moment by the campfire'),sub:LL('ilmainen, voi onnistua upeasti','free, may turn out wonderful'),fn:()=>{F.out=16;feSfx('fire',.7);if(Math.random()<.55){feBump(-1,8);feEvQ(88,LL('🔥 Koko väki lauloi mukana pimeässä. Legendaarista','🔥 The whole crowd sang along in the dark. Legendary'))}else feEvQ(55,LL('🔥 Nuotiolaulu hajosi toiseen säkeeseen','🔥 The campfire song fell apart in the second verse'),true)}},
   {t:LL('⏳ Odota sähkömiestä','⏳ Wait for the electrician'),sub:LL('ilmainen, hidas','free, slow'),fn:()=>{F.out=22;feBump(-1,-8);feEvQ(35,LL('⏳ Sähkömies löytyi lopulta ojasta, mutta valot palasivat','⏳ The electrician was eventually found in a ditch, but the lights came back'),true)}}])}
 if(k==='missing'){const a=acts.length?rnd(acts):null;if(!a)return;
  return feEvDlg(LL('🕵️ Esiintyjä hukassa!','🕵️ Act missing!'),LL(a.e+' <b>'+esc(a.n)+'</b> ei ole saapunut lavalle! Manageri soittaa: ”ihan kohta tulee” – ja linja pätkii. Yleisö on jo kerääntynyt.',a.e+' <b>'+esc(a.n)+'</b> has not turned up on stage! The manager calls: “he\'ll be right there” – and the line cuts out. The crowd has already gathered.'),[
   {t:LL('🔍 Lähetä etsijät (−60 €)','🔍 Send out a search party (−60 €)'),sub:LL('n. 65 % löytyy','about 65 % found'),fn:()=>{feMon(-60);if(Math.random()<.65){a.late=1;feEvQ(80,LL('🔍 ','🔍 ')+a.n+LL(' löytyi saunan takaa ja nousi lavalle vähän myöhässä',' was found behind the sauna and took the stage a little late'))}else{a.gone=1;feBump(a.st,-6);feEvQ(40,LL('🔍 ','🔍 ')+a.n+LL(' ei löytynyt. Lava jäi tyhjäksi','  was not found. The stage stayed empty'),true)}}},
   {t:LL('💿 Kutsu paikallinen DJ tilalle (−90 €)','💿 Call a local DJ as a replacement (−90 €)'),fn:()=>{feMon(-90);const g=rnd(FE_GEN());Object.assign(a,{n:g.n,e:g.e,L:Object.assign({},g.look),q:Math.max(48,Math.min(a.q,60))});feEvQ(75,LL('💿 ','💿 ')+g.n+LL(' hyppäsi tilalle yhden kahvin voimalla',' jumped in on the strength of a single coffee'))}},
   {t:LL('🎤 Julista tauko ja jatka jutustelulla','🎤 Announce a break and keep chatting'),sub:LL('puolet palkkiosta palaa','half the fee comes back'),fn:()=>{a.gone=1;const r=Math.round(a.fee*.5);S.money+=r;F.evMoney+=r;feBump(a.st,-5);feEvQ(55,LL('🎤 Juontaja improvisoi vartin. Väki otti sen hyvin','🎤 The host improvised for fifteen minutes. The crowd took it well'))}}])}
 if(k==='guest'){const cast=feCast().filter(c=>!F.pl.lineup.includes(c.id)).sort((a,b)=>b.draw-a.draw),g=cast.length?rnd(cast.slice(0,3)):null;if(!g)return;const cost=Math.round(g.fee*.4);
  return feEvDlg(LL('🌟 Yllätysvieras!','🌟 Surprise guest!'),LL(g.e+' <b>'+esc(g.n)+'</b> ilmestyy portille levykassi kainalossa ja kysyy, mahtuisiko lavalle. '+(g.tag?'<br><i>'+esc(g.tag)+'</i>':''),g.e+' <b>'+esc(g.n)+'</b> appears at the gate with a record bag and asks if there is room on stage. '+(g.tag?'<br><i>'+esc(g.tag)+'</i>':'')),[
   {t:LL('🎉 Anna lavalle (−'+cost+' €)','🎉 Give them the stage (−'+cost+' €)'),dis:S.money<cost,fn:()=>{feMon(-cost);F.gu={a:{n:g.n,e:g.e,L:g.L,q:Math.min(98,70+g.draw*3)},t:FE_RD*.55};F.sur=FE_RD*.5;feBump(0,10);feBurst(400,300,'#ffd84a',36);feSfx('fame',.8);feEvQ(95,LL('🌟 ','🌟 ')+g.n+LL(' vei lavan ihan sekaisin!',' brought the house down!'))}},
   {t:LL('📣 Kuuluttajan tervehdys vain','📣 Just an announcer shout-out'),sub:LL('ilmainen','free'),fn:()=>{feBump(0,4);feEvQ(70,LL('📣 Yleisö hurrasi nimeä, vaikka kukaan ei soittanut','📣 The crowd cheered the name even though nobody played'))}},
   {t:LL('🚪 Kohtelias ei','🚪 A polite no'),fn:()=>{feBump(-1,-1);feEvQ(50,LL('🚪 Vieras kohautti olkiaan ja lähti ostamaan lettua','🚪 The guest shrugged and went off to buy a crepe'))}}])}}
function feDjIntro(){const F=FE;if(!F||F.ph!=='night')return;F.ph='djwait';F.ff=0;feSfx('bell');const lg=paLogoHtml(46);
 openDlg({title:LL('🎧 Pääesiintyjä: ','🎧 Headliner: ')+esc(paArt()),por:false,text:(lg?'<div style="float:right;margin:0 0 6px 10px">'+lg+'</div>':'')+LL('Kello on kohta kaksi yöllä. Päälavan valot himmenevät ja kuuluttaja huutaa nimesi. Soitat festivaalin päätössetin – alueen tunnelma ('+Math.round(F.mood)+' %) ratkaisee, kuinka kuuma lattia on jo ennen ensimmäistä iskua. Omat julkaisemasi hitit tunnistetaan.','It is nearly two in the morning. The main stage lights dim and the announcer shouts your name. You play the closing set of the festival – the mood of the grounds ('+Math.round(F.mood)+' %) decides how hot the floor is before the first beat. Your own released hits will be recognised.'),opts:[{t:LL('🎧 Nousen lavalle!','🎧 Taking the stage!'),fn:feHeadliner}]})}
function feHeadliner(){const F=FE;if(!F)return;F.ph='dj';
 P={mode:'fest',gig:{n:F.name,venue:'festival',loc:'Saundimetsä'/*nimi*/,hype:Math.round(F.mood*.25),pay:0,gain:0},lvl:3,fiilis:cl(20+F.mood*.75),sek:0,time:0,t:0,over:0,acc:0,perf:1,danced:0,chats:0,took:0,fx:{},tasks:[]};
 startSet()}
function feSetDone(kind){const p=P,F=FE;if(!p||p.over)return;p.over=1;stop();vol=1;DJ=null;try{cv.style.touchAction=''}catch(e){}
 P=null;if(!F){setScreen('world');return}F.perf=isFinite(+p.perf)?+p.perf:.8;F.dj=p.dj||null;F.ph='dawn';F.dawn=0;F.toast='';setScreen('fest')}
function feFinish(){const F=FE,f=feS();if(!F||!f)return;const pl=F.pl,yr=feYr();
 const moodAvg=F.moodT>0?F.moodSum/F.moodT:40,perf=isFinite(+F.perf)?+F.perf:.8,djS=Math.max(0,Math.min(100,(perf-.5)/.9*100)),evAvg=F.evq.length?F.evq.reduce((a,b)=>a+b,0)/F.evq.length:70;
 let score=Math.round(.5*moodAvg+.3*djS+.2*evAvg+(F.mood>=60?3:0));score=Math.max(0,Math.min(100,isFinite(score)?score:0));
 const food=Math.round(F.att*F.fd.inc*(.4+moodAvg/100*.8)),merch=Math.round(F.att*(score/100)*.9),inc=food+merch;S.money+=inc;
 const net=Math.round(F.gate+inc+F.evMoney-pl.cost),fg=Math.round(F.att*(.12+score/200)),fans=typeof caFans==='function'?caFans(fg):(S.fans+=fg,fg);
 if(typeof caRep==='function')caRep(.4+score/45);S.insp=cl(S.insp+12+score/8);
 f.hist.push({y:yr,score,fans,money:net,net,ln:pl.lineup.slice(),name:pl.name,week:S.week,att:F.att});f.cnt++;f.best=Math.max(f.best,score);f.y=yr;f.plan=null;
 const ttl=score>=85?LL('Legendaarinen festivaali!','A legendary festival!'):score>=70?LL('Upea festivaali!','A great festival!'):score>=50?LL('Kelpo festivaali','A decent festival'):score>=30?LL('Vähän sekava festivaali','A bit of a chaotic festival'):LL('Festarin ruumiinavaus','A festival post-mortem');
 try{emit('fest',{y:yr,score,fans,money:net,ln:pl.lineup.slice(),name:pl.name})}catch(e){}
 log(net>=0?'good':'bad',LL('🎪 '+pl.name+': '+ttl+' Pisteet '+score+'/100, '+F.att+' vierasta, tulos '+(net>=0?'+':'')+net+' €, +'+fans+' fania.','🎪 '+pl.name+': '+ttl+' Score '+score+'/100, '+F.att+' guests, result '+(net>=0?'+':'')+net+' €, +'+fans+' fans.'));
 const row=(a,b)=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>',lg=paLogoHtml(46),eu=n=>Math.round(n).toLocaleString(LL('fi','en'))+' €';
 const txt=(lg?'<div style="float:right;margin:0 0 6px 10px;text-align:center">'+lg+'</div>':'')+'<span class="djgrade">'+score+'</span>'+LL('Aamunkoitto nousi metsän yllä. Joku nukkui telttakatoksella, joku itki onnesta, ja Veikko-setä löysi kadonneen lippalakkinsa.','Dawn rose over the forest. Someone slept on the awning, someone cried with joy, and Uncle Veikko found his lost cap.')
  +'<table class="djres">'+row(LL('Vieraita','Guests'),F.att+' / '+feCap(pl.stages))+row(LL('Tunnelma keskimäärin','Average mood'),Math.round(moodAvg)+' %')+row(LL('Pääesiintyjäsetti','Headliner set'),(F.dj?F.dj.grade:'–')+(F.dj&&F.dj.hits?LL(' · hittejä tunnistettiin ',' · hits recognised ')+F.dj.hits:''))+row(LL('Illan yllätykset','Surprises of the night'),F.evq.length+(F.evMoney?' ('+(F.evMoney>0?'+':'')+Math.round(F.evMoney)+' €)':''))
  +row(LL('Lipputulo','Gate income'),'+'+eu(F.gate))+row(LL('Ruoka ja tuotteet','Food and merch'),'+'+eu(inc))+row(LL('Ennakkokulut','Up-front costs'),'−'+eu(pl.cost))+row(LL('Tulos','Result'),(net>=0?'+':'−')+eu(Math.abs(net)))+row(LL('Uusia faneja','New fans'),'+'+fans)+'</table>'
  +(net<0?LL('<small>Tappiolle jäi: kulut söivät lipputulon. Pienempi kokoonpano, järkevämpi hinta tai sääsuoja voisi auttaa ensi kesänä.</small>','<small>A loss: the costs ate the gate. A smaller set-up, a saner price or weather cover could help next summer.</small>'):'');
 feSfx(net>=0?'ach':'bad',.8);FE=null;nextWeek();setScreen('world');save();openDlg({title:'🎪 '+esc(pl.name)+' – '+ttl,por:false,text:txt,opts:[{t:LL('Jatka','Continue')}]})}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k13c_fest',e:'🎪',n:LL('Oma festivaali','Your Own Festival'),d:LL('Järjestä oma festivaali loppuun asti.','Run your own festival all the way to dawn.'),t:'s',c:()=>(S.fest?.cnt||0)>=1},
 {id:'k13c_fest70',e:'🌅',n:LL('Aamunkoiton legenda','Legend of the Dawn'),d:LL('Saa festivaalistasi vähintään 70 pistettä.','Score at least 70 with your festival.'),t:'s',c:()=>(S.fest?.best||0)>=70},
 {id:'k13c_fest3',e:'🏕️',n:LL('Festarivakiintuma','Festival Regular'),d:LL('Järjestä kolme festivaalia.','Hold three festivals.'),t:'s',c:()=>(S.fest?.cnt||0)>=3},
 {id:'k13c_festloss',e:'🧾',n:LL('Taiteilijan tulot','Artist\'s Income'),d:LL('Päädy festivaalin jälkeen tappiolle. Se kuuluu asiaan.','End a festival in the red. It comes with the territory.'),t:'s',h:1,c:()=>(S.fest?.hist||[]).some(h=>h&&h.net<0&&h.att>0)}]);
// ---------- Festari-ilta: piirto ja syöte ----------
const FE_SP={},FE_SKN=[[0,'#f0884e','#6a3a7a'],[.2,'#3a2a6a','#2a1c54'],[.45,'#0b0a26','#1a2050'],[1,'#080720','#121a40']],FE_SKD=[[0,'#080720','#121a40'],[.45,'#3a2a6a','#d06a7a'],[1,'#5a9ad8','#ffd8a0']],FE_SBY=296;
const feMix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>('0'+Math.round(v+(B[i]-v)*t).toString(16)).slice(-2)).join('')};
function feKey(tb,u,i){for(let k=1;k<tb.length;k++)if(u<=tb[k][0]){const a=tb[k-1],b=tb[k];return feMix(a[i],b[i],(u-a[0])/Math.max(.001,b[0]-a[0]))}return tb[tb.length-1][i]}
function feSkySp(u,dawn){const q=Math.round(Math.max(0,Math.min(1,u))*14),k=(dawn?'d':'n')+q;return FE_SP[k]||(FE_SP[k]=spr(W,310,g=>{const tb=dawn?FE_SKD:FE_SKN,uu=q/14,gr=g.createLinearGradient(0,0,0,310);gr.addColorStop(0,feKey(tb,uu,1));gr.addColorStop(1,feKey(tb,uu,2));g.fillStyle=gr;g.fillRect(0,0,W,310);
 const r=seeded(77),a=dawn?Math.max(0,1-uu*1.6):Math.max(0,Math.min(1,(uu-.1)*3));for(let i=0;i<90;i++){g.fillStyle='rgba(255,255,255,'+((.3+r()*.6)*a).toFixed(2)+')';g.fillRect(r()*W,r()*200,1.5,1.5)}}))}
function feTrees(){return FE_SP.trees||(FE_SP.trees=spr(W,140,g=>{const r=seeded(31);[['#0b1a14',.8],['#08140f',1]].forEach(([c,sc],L)=>{g.fillStyle=c;for(let x=-10;x<W+20;x+=16+r()*14){const h=(46+r()*50)*sc*(L?1.15:1),w=10+r()*8;poly(g,[x-w,140-L*0,x,140-h,x+w,140]);poly(g,[x-w*.7,140-h*.5,x,140-h*1.05,x+w*.7,140-h*.5])}})}))}
function feGround(){return FE_SP.gnd||(FE_SP.gnd=spr(W,232,g=>{const gr=g.createLinearGradient(0,0,0,232);gr.addColorStop(0,'#17402a');gr.addColorStop(1,'#08170f');g.fillStyle=gr;g.fillRect(0,0,W,232);const r=seeded(5);
 g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<30;i++)ell(g,r()*W,r()*232,40+r()*80,10+r()*20);g.strokeStyle='rgba(130,210,110,.22)';g.lineWidth=1;g.beginPath();for(let i=0;i<340;i++){const x=r()*W,y=r()*232;g.moveTo(x,y);g.lineTo(x+(r()-.5)*4,y-3-r()*4)}g.stroke();
 g.fillStyle='rgba(60,40,20,.35)';g.beginPath();g.moveTo(330,0);g.lineTo(470,0);g.lineTo(560,232);g.lineTo(240,232);g.fill()}))}
function feBeamSp(c){return FE_SP['b'+c]||(FE_SP['b'+c]=spr(48,330,g=>{const gr=g.createLinearGradient(0,0,0,330);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=PA_PAL[c];g.beginPath();g.moveTo(21,0);g.lineTo(27,0);g.lineTo(48,330);g.lineTo(0,330);g.closePath();g.fill();g.globalCompositeOperation='destination-in';g.fillStyle=gr;g.fillRect(0,0,48,330)}))}
function feStageSp(k){return FE_SP['st'+k]||(FE_SP['st'+k]=spr(W,310,g=>{
 if(k===0){g.fillStyle='#1b1626';g.fillRect(110,268,580,32);g.fillStyle='#2c2440';g.fillRect(110,268,580,5);g.fillStyle='#111018';g.fillRect(120,112,10,160);g.fillRect(670,112,10,160);g.fillRect(120,104,560,12);
  g.strokeStyle='#4a4660';g.lineWidth=2;for(let x=120;x<680;x+=28){g.beginPath();g.moveTo(x,104);g.lineTo(x+14,116);g.lineTo(x+28,104);g.stroke()}
  g.fillStyle='#0c0a14';g.fillRect(262,118,276,104);g.strokeStyle='#5a5470';g.lineWidth=3;g.strokeRect(262,118,276,104);
  for(const x of[132,628]){g.fillStyle='#16131f';g.fillRect(x,176,40,96);g.fillStyle='#08060c';for(let i=0;i<4;i++){g.beginPath();g.arc(x+20,194+i*22,8,0,7);g.fill()}}}
 else if(k===1){g.fillStyle='#4a2f6a';poly(g,[130,300,400,92,670,300]);g.fillStyle='#6a4a8a';poly(g,[130,300,400,92,330,300]);g.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<7;i++)poly(g,[400,92,130+i*90,300,170+i*90,300]);g.fillStyle='#120a1c';poly(g,[300,300,400,170,500,300]);g.fillStyle='#2a1a3a';g.fillRect(110,296,580,6);
  for(const[x,y,c]of[[200,262,'#ff7a3d'],[330,240,'#ffd84a'],[470,240,'#ff5fa8'],[600,262,'#7dd8ff']]){g.fillStyle='#ccc';g.fillRect(x,y-30,1,30);g.fillStyle=c;g.fillRect(x-6,y-16,12,16)}}
 else{g.fillStyle='#22160e';g.fillRect(100,60,34,240);g.fillRect(666,60,34,240);g.fillStyle='#15341f';g.beginPath();g.ellipse(140,86,120,60,0,0,7);g.ellipse(660,86,120,60,0,0,7);g.ellipse(400,70,200,30,0,0,7);g.fill();
  g.fillStyle='#3a2616';g.fillRect(130,268,540,32);g.fillStyle='#5a3c22';g.fillRect(130,268,540,5);g.fillStyle='#2a1a10';g.fillRect(280,110,240,100);g.strokeStyle='#5a3c22';g.lineWidth=4;g.strokeRect(280,110,240,100)}}))}
const feMb=()=>{try{return typeof MB!=='undefined'&&!!MB}catch(e){return false}};
function feProg(){const F=FE;if(!F)return 0;const n=F.R+1;return Math.max(0,Math.min(1,(F.ph==='night'?F.round+F.rt/FE_RD:F.R)/n))}
function feClock(){const F=FE;if(!F)return'';let h=18+feProg()*9;if(F.ph==='dawn')h=Math.min(5.5,3+F.dawn/9*2.5);h%=24;const hh=Math.floor(h),mm=Math.floor((h-hh)*60/10)*10;return(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm}
function feBtns(F,mb){const bh=mb?96:52,y=H-bh+4,h=bh-8,out=[];for(let i=0;i<F.ns;i++)out.push({x:8+i*156,y,w:150,h,k:'tab',i});out.push({x:W-306,y,w:200,h,k:'cheer'},{x:W-98,y,w:90,h,k:'ff'});return out}
function feDancer(g,x,y,c,s,j,arms,t){g.fillStyle='rgba(0,0,0,.28)';ell(g,x,y,5*s,1.8*s);const by=y-j*s;g.fillStyle=c.pants;g.fillRect(x-2.6*s,by-7*s,2.2*s,7*s);g.fillRect(x+.4*s,by-7*s,2.2*s,7*s);
 g.fillStyle=c.shirt;g.beginPath();g.roundRect(x-4*s,by-15*s,8*s,9*s,2.5*s);g.fill();g.fillStyle=c.skin;g.beginPath();g.arc(x,by-18.5*s,3.4*s,0,7);g.fill();g.fillStyle=c.hair;g.beginPath();g.arc(x,by-19.4*s,3.5*s,Math.PI,0);g.fill();
 if(arms){g.strokeStyle=c.skin;g.lineWidth=1.6*s;g.beginPath();g.moveTo(x-4*s,by-14*s);g.lineTo(x-6*s+Math.sin(t*5+c.ph)*2,by-23*s);g.moveTo(x+4*s,by-14*s);g.lineTo(x+6*s-Math.sin(t*5+c.ph)*2,by-23*s);g.stroke()}}
function feDraw(){const F=FE;if(!F)return;const g=cx,t=F.t,mb=feMb(),bh=mb?96:52,y0=H-bh,s=Math.min(F.cur,F.ns-1),dawn=F.ph==='dawn',du=dawn?Math.min(1,F.dawn/9):0,u=feProg(),rfx=paCalm(),beat=t*2.4,pulse=1-(beat%1),hy=F.m[s]/100,lit=F.out>0?0:1;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
 g.drawImage(feSkySp(dawn?du:u,dawn),0,0);
 if(dawn){const sy=300-du*du*150;g.fillStyle='rgba(255,226,150,'+(.45+du*.5).toFixed(2)+')';g.beginPath();g.arc(400,sy,26+du*10,0,7);g.fill();g.globalAlpha=.2;g.beginPath();g.arc(400,sy,62,0,7);g.fill();g.globalAlpha=1}
 g.drawImage(feTrees(),0,170);g.drawImage(feGround(),0,300);
 // lava
 const k=s,acts=(F.rounds[F.round]||[]).filter(a=>a.st===s&&!a.gone),dim=dawn?Math.max(.15,1-du):1;g.drawImage(feStageSp(k),0,0);
 const rig=k===0?[[160,110],[260,110],[400,110],[540,110],[640,110]]:k===1?[[300,170],[400,120],[500,170]]:[[310,108],[400,100],[490,108]];
 g.globalCompositeOperation='lighter';
 for(let i=0,n=rfx?Math.ceil(rig.length/2):rig.length;i<n;i++){const[x0,y1]=rig[i],a=Math.sin(t*.9+i*1.7)*.55+(i-2)*.12,c=(i+Math.floor(beat/4))&3;g.save();g.translate(x0,y1);g.rotate(a);g.globalAlpha=Math.min(1,(.1+.4*pulse*pulse)*(.3+.7*hy)*lit*dim);g.drawImage(feBeamSp(c),-24,0);g.restore()}
 if(k===0){g.globalAlpha=(.1+.22*pulse)*lit*dim;g.fillStyle=PA_PAL[Math.floor(beat/4)&3];g.fillRect(264,120,272,100)}
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 if(k===0){if(lit){const lg=paLogo(210,58);if(lg)g.drawImage(lg,295,124);else paT(g,paArt(),400,150,18,'#fff','center');paT(g,paShort(F.name,26),400,206,13,'#ffd84a','center')}
  const b=paBanSp();[[148,0],[652,1]].forEach(([x,i])=>{g.save();g.translate(x,112);g.rotate(Math.sin(t*1.2+i)*.02);g.globalAlpha=.55+.45*lit;g.drawImage(b,-50,0,100,58);g.restore()})}
 else if(k===1){for(let i=0;i<6;i++){const x=190+i*84,y=210+Math.sin(i*1.9)*14;g.globalCompositeOperation='lighter';g.globalAlpha=(.35+.25*Math.sin(t*2+i))*lit;g.fillStyle=['#ffb347','#ff7ad1','#7dd8ff'][i%3];g.beginPath();g.arc(x,y,6,0,7);g.fill();g.globalCompositeOperation='source-over';g.globalAlpha=1}}
 else{for(let i=0;i<24;i++){const x=150+i*21,y=96+Math.sin(i*.6)*10+Math.abs(Math.sin(i*1.3))*20;g.globalCompositeOperation='lighter';g.globalAlpha=(.4+.5*Math.sin(t*3+i*2))*(dawn?dim:1);g.fillStyle=i%3?'#ffe9a8':'#ffb0e0';g.fillRect(x,y,3,3);g.globalCompositeOperation='source-over'}g.globalAlpha=1}
 // esiintyjät
 const act=(a,x)=>{const j=lit?Math.abs(Math.sin(beat*Math.PI))*6*(.4+hy):0;g.fillStyle='#0a0810';g.fillRect(x-44,FE_SBY-20,88,15);g.fillStyle=PA_PAL[Math.floor(beat/2)&3];g.globalAlpha=.4*lit;g.fillRect(x-40,FE_SBY-18,80,3);g.globalAlpha=1;
  g.save();g.translate(x,FE_SBY);g.scale(1.7,1.7);guy(g,0,0,a.L,t,false,j/1.7);g.restore();paEmo(g,a.e,x,FE_SBY-102-j,18);paT(g,paShort(a.n,22),x,FE_SBY+8,11,'#fff','center')};
 if(dawn){g.save();g.translate(400,FE_SBY);g.scale(1.9,1.9);guy(g,0,0,typeof PLOOK!=='undefined'?PLOOK:glook('liekki'),t,false,Math.abs(Math.sin(t*3))*3);g.restore();paEmo(g,'🎧',400,FE_SBY-112,18)}
 else if(acts.length){acts.forEach((a,i)=>act(a,acts.length>1?330+i*140:(F.gu&&s===0?310:400)));if(F.gu&&s===0)act(F.gu.a,500)}
 else if(F.gu&&s===0)act(F.gu.a,400);
 else paT(g,LL('☕ Tauko – kuulutetaan seuraavaa','☕ Break – next act soon'),400,FE_SBY-60,13,'#cfc8ee','center');
 // yleisö
 {const arr=F.cw[s]||[],nv=Math.round(arr.length*Math.min(1,.15+(F.cr[s]||0)/FE_STG[s].cap*.95)),lg=(hy>.25&&arr.some(c=>c.tee))?paLogo(14,9):null,span=Math.max(40,y0-14-326);
  for(let i=0;i<nv;i++){const c=arr[i],y=326+(c.y-326)/94*span,sc=.8+(y-326)/Math.max(1,span)*.7,j=Math.abs(Math.sin((beat+c.ph)*Math.PI))*(1+hy*8)*(hy>.12?1:.3);feDancer(g,c.x,y,c,sc,j,hy>.5&&i%2===0,t);
   if(lg&&c.tee)g.drawImage(lg,c.x-5*sc,y-j*sc-14*sc,10*sc,6.4*sc)}
  if(!rfx&&hy>.4){g.globalCompositeOperation='lighter';g.lineWidth=2;g.globalAlpha=.8;for(let i=0;i<nv;i++){const c=arr[i];if(!c.gl)continue;const y=326+(c.y-326)/94*span,sc=.8+(y-326)/Math.max(1,span)*.7;g.strokeStyle=PA_PAL[i&3];g.beginPath();g.moveTo(c.x+6*sc,y-18*sc);g.lineTo(c.x+6*sc+Math.sin(beat*3+c.ph)*6,y-32*sc);g.stroke()}g.globalCompositeOperation='source-over';g.globalAlpha=1}}
 // sade, sähkökatko, aamu
 if(F.rainT>0){g.strokeStyle='rgba(180,205,255,.45)';g.lineWidth=1;g.beginPath();for(let i=0;i<(rfx?30:70);i++){const x=(i*97+t*260)%860-30,y=((i*53+t*620)%(H+40))-20;g.moveTo(x,y);g.lineTo(x-5,y+14)}g.stroke();g.fillStyle='rgba(10,16,40,.22)';g.fillRect(0,0,W,H)}
 if(F.out>0){g.fillStyle='rgba(0,0,6,.55)';g.fillRect(0,0,W,y0);paT(g,LL('⚡ SÄHKÖKATKO','⚡ POWER CUT'),400,150,22,'#ffd84a','center');
  g.globalCompositeOperation='lighter';for(let i=0;i<14;i++){g.fillStyle='rgba(190,230,255,'+(.4+.3*Math.sin(t*2+i)).toFixed(2)+')';g.fillRect(70+i*50+Math.sin(i*3)*18,340+(i%4)*24,3,4)}g.globalCompositeOperation='source-over'}
 if(dawn){g.fillStyle='rgba(255,170,120,'+(.1*du).toFixed(2)+')';g.fillRect(0,0,W,y0);g.globalAlpha=Math.min(1,du*3)*(1-Math.max(0,du-.85)*6);paT(g,LL('☀️ Aamunkoitto','☀️ Sunrise'),400,70,26,'#ffe9a8','center');paT(g,LL('Metsä muistaa tämän yön','The forest will remember this night'),400,100,13,'#fff','center');g.globalAlpha=1;
  if(!rfx)for(let i=0;i<6;i++){const x=(t*40+i*140)%860-30,y=60+Math.sin(t+i)*20+i*8;g.strokeStyle='rgba(20,20,30,.6)';g.lineWidth=1.5;g.beginPath();g.moveTo(x-5,y);g.lineTo(x,y+3+Math.sin(t*8+i)*2);g.lineTo(x+5,y);g.stroke()}}
 // hiukkaset
 g.globalCompositeOperation='lighter';for(const q of F.fx){g.globalAlpha=Math.min(1,q.t*2);g.fillStyle=q.c;g.fillRect(q.x,q.y,q.s,q.s)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
 // HUD
 paT(g,paShort(F.name,26),14,16,15,'#ffd84a');paT(g,feClock()+' · '+(F.rainT>0?'🌧️':'🌙')+' · '+LL('vieraita ','guests ')+F.att,14,36,12,'#cfc8ee');
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(590,10,190,12);const mc=F.mood>=66?'#7dff6a':F.mood>=40?'#ffb347':'#ff5f7a';g.fillStyle=mc;g.fillRect(592,12,186*Math.max(0,Math.min(1,F.mood/100)),8);paT(g,LL('TUNNELMA ','MOOD ')+Math.round(F.mood)+' %',685,34,11,mc,'center');
 if(F.ph==='night'){const nm=acts.map(a=>a.n).join(' & ')||(F.gu&&s===0?F.gu.a.n:LL('tauko','break')),nx=(F.rounds[F.round+1]||[]).filter(a=>a.st===s).map(a=>a.n).join(' & ');
  paT(g,'▶ '+paShort(nm,34)+' · '+FE_STG[s].n,400,58,12,'#fff','center');if(nx)paT(g,LL('seuraavaksi: ','next: ')+paShort(nx,34),400,74,10,'#9a8fc4','center')}
 if(F.toastT>0){g.globalAlpha=Math.min(1,F.toastT*2);paT(g,F.toast,400,y0-18,mb?15:13,'#fff','center');g.globalAlpha=1}
 // ohjauspalkki
 g.fillStyle='rgba(8,6,16,.9)';g.fillRect(0,y0,W,bh);const face=m=>m>70?'😍':m>45?'🙂':m>28?'😐':'🥶';
 for(const b of feBtns(F,mb)){const on=b.k==='tab'?b.i===s:b.k==='ff'?!!F.ff:false;g.fillStyle=on?'#3a2a6a':b.k==='cheer'&&F.cheerCD>0?'#2a2236':'#1a1430';g.beginPath();g.roundRect(b.x,b.y,b.w,b.h,10);g.fill();g.strokeStyle=on?'#ffd84a':b.k==='cheer'?'#7dff6a':'#5a5078';g.lineWidth=2;g.stroke();
  const cx0=b.x+b.w/2,cy=b.y+b.h/2,fs=mb?15:12;
  if(b.k==='tab'){const st=FE_STG[b.i],aa=(F.rounds[F.round]||[]).filter(a=>a.st===b.i&&!a.gone);paT(g,st.e+' '+st.sn+' '+face(F.m[b.i]),cx0,cy-(mb?14:8),fs,'#fff','center');paT(g,(F.cr[b.i]||0)+' · '+Math.round(F.m[b.i])+' %'+(mb?'':' · '+paShort(aa[0]?aa[0].n:'–',12)),cx0,cy+(mb?14:9),mb?13:10,'#cfc8ee','center')}
  else if(b.k==='cheer'){if(F.cheerCD>0){g.fillStyle='rgba(125,255,106,.2)';g.beginPath();g.roundRect(b.x,b.y,b.w*(1-F.cheerCD/4),b.h,10);g.fill()}paT(g,LL('📣 Hurraa','📣 Cheer')+(mb?'':' (E)'),cx0,cy,mb?18:14,'#7dff6a','center')}
  else paT(g,'⏩ ×3',cx0,cy,mb?16:13,F.ff?'#ffd84a':'#cfc8ee','center')}}
function fePtr(x,y){const F=FE;if(!F||dlg)return;const mb=feMb(),bh=mb?96:52;
 for(const b of feBtns(F,mb))if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h){if(b.k==='tab'){F.cur=b.i;feSfx('click',.5)}else if(b.k==='cheer')feCheer();else if(b.k==='ff'){F.ff=F.ff?0:1;feSfx('click',.5)}return}
 if(y<H-bh&&F.ph==='night')feCheer()}
SCREENS.fest={help:LL('Festivaali: 1–3 / ←→ tai napauta välilehteä = vaihda lavaa · E / välilyönti tai napauta lavaa = hurraa (lisää tunnelmaa) · F = pikakelaus · Seuraa tunnelmaa: auta lavaa, jonka väki on viileää','Festival: 1–3 / ←→ or tap a tab = switch stage · E / Space or tap the stage = cheer (adds mood) · F = fast-forward · Watch the mood: help the stage whose crowd is cooling'),
 upd(dt){feUpd(dt)},draw(){feDraw()},interact(){feCheer()},
 key(k,e){const F=FE;if(!F)return false;if(k>='1'&&k<='3'){if(+k<=F.ns){F.cur=+k-1;feSfx('click',.5)}return true}
  if(k==='ArrowLeft'||k==='ArrowRight'){F.cur=(F.cur+(k==='ArrowRight'?1:F.ns-1))%F.ns;feSfx('click',.5);return true}
  if(k==='f'||k==='F'){if(!e||!e.repeat)F.ff=F.ff?0:1;return true}return false},
 pointer(x,y){fePtr(x,y)}};
//FE-END-4

// ================= KIERROS 14 (K14-C): EPÄTIKIS-ILTA – legendaarisen levy-yhtiön klassikkoilta Bileaukiolla =================
// S.pa.ep={y:vuosi jolloin ilta soitettu (-1),n:iltoja,fav:suosikin osumat,all:kaikki vanhan liiton jutut yhdessä illassa,joro:Jörön tapaamiset,set:soitetut setit}
// Ilta tulee kerran vuodessa (viikot EP_W0–EP_W1) kun maine tai keikat riittävät. Kevyt dialogi-ilta: klassikkosetti, vanhan liiton tarinat, Jörö vieraana (jrMet()). Palkinnot pieniä.
const EP_W0=34,EP_W1=37;
const EP_CL=[{id:'sammal',n:'Sammal-Samba',e:'🌿'},{id:'revon',n:'Revontuli-Rave',e:'🌌'},{id:'kanto',n:'Kantokaiku',e:'🪵'},{id:'hamara',n:'Hämärän Basso'/*nimi*/,e:'🌘'}];
let EPS=null; // illan tila: {y,set,chat:{},fav,hint,joro}
function epSfx(n,v){try{if(typeof sfx==='function')sfx(n,v==null?1:v)}catch(e){}}
function epIco(n,px,fb){try{return(typeof asIcon==='function'&&asIcon(n,px))||fb}catch(e){return fb}}
function epS(){const a=paS();if(!a.ep||typeof a.ep!=='object'||Array.isArray(a.ep))a.ep={};const e=a.ep;if(!isFinite(+e.y))e.y=-1;for(const k of['n','fav','all','joro','set'])if(!(+e[k]>=0))e[k]=0;return e}
function epUnl(){return!!S&&(+S.week||1)>=10&&((+S.rep||0)>=15||(+(S.cnt&&S.cnt.gigs)||0)>=3)}
// 'locked' | 'idle' (ei vielä / ohi tältä vuodelta) | 'open' | 'done'
function epStatus(){if(!epUnl())return'locked';const e=epS(),yr=feYr(),wy=feWy();if(e.y===yr)return'done';return wy>=EP_W0&&wy<=EP_W1?'open':'idle'}
function epJoro(){try{return typeof jrMet==='function'&&!!jrMet()}catch(e){return false}}
// K15: illan tila tallennetaan (e.ses) – lataus ei nollaa tarinoita, Jörö-tervehdystä eikä suosikkiklassikkoa (ei toistuvia palkintoja / suosikin arpomista uudelleen)
function epSes(){const yr=feYr(),e=epS();if(!EPS||EPS.y!==yr){const o=e.ses&&typeof e.ses==='object'&&e.ses.y===yr?e.ses:null;
  EPS=o?{y:yr,set:+o.set>0?1:0,chat:o.chat&&typeof o.chat==='object'?o.chat:{},fav:(o.fav|0)>=0&&(o.fav|0)<EP_CL.length?o.fav|0:0,hint:o.hint?1:0,joro:o.joro?1:0,allDone:o.allDone?1:0}:{y:yr,set:0,chat:{},fav:Math.floor(Math.random()*EP_CL.length),hint:0,joro:0}}
 e.ses=EPS;return EPS}
on('load',()=>{EPS=null});
function epJournal(){if(!S)return[];const st=epStatus();if(st==='locked')return[];const yr=feYr(),wy=feWy(),nx=(st==='done'||wy>EP_W1)?yr+1:yr,wk=nx*48+EP_W0,out=[];
 out.push({id:'ep_cal',g:'bileet',e:'💿',t:LL('Epätikis-ilta','Epätikis Night'),d:LL('Legendaarisen Epätikis-levy-yhtiön klassikkoilta Bileaukiolla viikoilla '+EP_W0+'–'+EP_W1+' (syksy). Vanhat klassikot, vanhan liiton bilettäjät – ja ehkä joku metsän viikinki.','The classic night of the legendary Epätikis record label at the Party Clearing in weeks '+EP_W0+'–'+EP_W1+' (autumn). Old classics, old-guard party people – and maybe a Viking from the forest.'),s:'cal',p:4,loc:'party',wk});
 if(st==='open')out.push({id:'ep_open',g:'bileet',e:'🪩',t:LL('Epätikis-ilta on nyt!','Epätikis Night is on now!'),d:LL('Bileaukion valikosta löytyy Epätikis-ilta. Kerran vuodessa – soita klassikkosetti.','Epätikis Night is in the Party Clearing menu. Once a year – play the classic set.'),s:'open',p:7,loc:'party',wk:yr*48+EP_W0});
 return out}
if(typeof jReg==='function')jReg(epJournal);
on('week',()=>{try{if(epStatus()==='open'&&feWy()===EP_W0)log('good',LL('💿 Epätikis-ilta järjestetään taas Bileaukiolla! Vanha liitto kokoontuu – klassikkosetti odottaa.','💿 Epätikis Night is on again at the Party Clearing! The old guard gathers – the classic set awaits.'))}catch(e){console.error('ep week',e)}});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k14c_ep',e:'💿',n:LL('Epätikis-klassikko','Epätikis Classic'),d:LL('Soita Epätikis-ilta Bileaukiolla.','Play the Epätikis Night at the Party Clearing.'),t:'s',c:()=>(S.pa?.ep?.n||0)>=1},
 {id:'k14c_epfav',e:'🎯',n:LL('Vanhan liiton suosikki','The Old Guard\'s Favourite'),d:LL('Arvaa, mikä klassikko vanhaa liittoa eniten innostaa.','Guess which classic gets the old guard the most excited.'),t:'s',c:()=>(S.pa?.ep?.fav||0)>=1},
 {id:'k14c_epold',e:'🍻',n:LL('Muistelupuheet','Reminiscing'),d:LL('Kuuntele kaikki kolme vanhan liiton tarinaa samana iltana.','Hear all three old-guard stories on the same night.'),t:'s',c:()=>(S.pa?.ep?.all||0)>=1},
 {id:'k14c_epjoro',e:'🌲',n:LL('Viikinki levykassin kanssa','A Viking with a Record Bag'),d:LL('Tapaa Jörö Epätikis-illassa.','Meet Jörö at Epätikis Night.'),t:'s',h:1,c:()=>(S.pa?.ep?.joro||0)>=1}]);
// ---------- Valikko ----------
function epOptLabel(){return{open:LL('Epätikis-ilta','Epätikis Night'),idle:LL('Epätikis-ilta (syksyllä)','Epätikis Night (in autumn)'),done:LL('Epätikis-ilta: tämän vuoden ilta soitettu','Epätikis Night: this year\'s night played')}[epStatus()]||''}
function epSub(){return{open:LL('Vanhat klassikot ja vanha liitto – nyt!','Old classics and the old guard – now!'),idle:LL('Viikoilla '+EP_W0+'–'+EP_W1,'In weeks '+EP_W0+'–'+EP_W1),done:LL('Seuraava ensi syksynä','Next one next autumn')}[epStatus()]||''}
{const m=typeof CA_MENU!=='undefined'?CA_MENU:null;if(m&&typeof m.party==='function'){const f0=m.party;
 m.party=function(){f0.apply(this,arguments);try{if(epStatus()!=='locked'&&dlg&&Array.isArray(dlg.opts)){const i=dlg.opts.indexOf(CLOSE);dlg.opts.splice(i<0?dlg.opts.length:i,0,{t:epIco('compact-disc',16,'💿')+' '+epOptLabel(),sub:epSub(),fn:()=>epMenu()});renderDlg()}}catch(e){console.error('epMenu opt',e)}}}}
function epBack(){placeMenu('party')}
const EP_OLD=[{id:'a',e:'🧔',n:LL('Vanha basisti','The old bassist'),t:LL('”Tämän yhtiön ensimmäinen levy painettiin kellarissa. Kansipaperi oli kauppakassia. Silti se myi loppuun.”','“This label’s first record was pressed in a cellar. The sleeve was cut from a shopping bag. It still sold out.”')},
 {id:'b',e:'👵',n:LL('Mummo kantapaikalta','Granny from the regular spot'),t:LL('”Kävin jokaisessa Epätikis-illassa. Yksi poika sammutti kerran koko valotaulun ja sanoi sen olevan taidetta. Se oli sulake.”','“I went to every Epätikis night. One boy once switched off the whole light board and called it art. It was a fuse.”')},
 {id:'c',e:'🎧',n:LL('Levynkerääjä','The record collector'),t:LL('”Kuule tarkkaan: vanhat tykkäävät eniten biisistä <b>@FAV</b>. Soita se, niin saat heiltä halauksen.”','“Listen closely: the old guard likes <b>@FAV</b> the most. Play that and you get a hug from them.”')}];
function epMenu(){const st=epStatus();if(st==='locked')return;const back={t:LL('Takaisin','Back'),fn:epBack};
 if(st!=='open'&&!(st==='done'&&EPS&&EPS.y===feYr()))return openDlg({title:LL('💿 Epätikis-ilta','💿 Epätikis Night'),text:st==='done'?LL('Tämän vuoden Epätikis-ilta on soitettu. Seinälle jäi uusi juliste. Ensi syksynä uudestaan.','This year\'s Epätikis Night has been played. A new poster is left on the wall. Again next autumn.'):LL('Epätikis-ilta järjestetään syksyllä, viikoilla '+EP_W0+'–'+EP_W1+' (nyt viikko '+feWy()+'). Vanha levy-yhtiö kokoaa väkensä – tule silloin.','Epätikis Night is held in autumn, in weeks '+EP_W0+'–'+EP_W1+' (it is week '+feWy()+' now). The old label gathers its people – come then.'),opts:[back]});
 const s=epSes(),jo=epJoro(),played=s.set>0;
 const tx=LL('Bileaukion reunalla on pystytetty kellastuneita Epätikis-julisteita, vanha mikseri ja pöytä täynnä levyjä. Jörön vanhan levy-yhtiön legendaariset klassikot soivat, ja vanhan liiton bilettäjät kokoontuvat nuotion ympärille.'+(jo?' Joku sanoo, että kasvavan metsän puolelta on tulossa vieras…':'')+(played?'<br><b>Klassikkosetti on soitettu.</b> Voit vielä jutella väen kanssa.':''),'Yellowed Epätikis posters have been put up at the edge of the Party Clearing, along with an old mixer and a table full of records. The legendary classics of Jörö’s old label are playing, and the old-guard party people gather around the fire.'+(jo?' Somebody says a guest is coming from the deep forest…':'')+(played?'<br><b>The classic set has been played.</b> You can still chat with the crowd.':''));
 openDlg({title:LL('💿 Epätikis-ilta','💿 Epätikis Night'),text:tx,opts:[
  {t:epIco('compact-disc',16,'💿')+' '+LL('Soita Epätikis-klassikkosetti','Play the Epätikis classic set'),sub:played?LL('Jo soitettu tänä iltana','Already played tonight'):S.energy<15?LL('Tarvitset vähintään 15 energiaa','You need at least 15 energy'):LL('−15 energiaa · valitse klassikko','−15 energy · pick a classic'),dis:played||S.energy<15,fn:epPick},
  {t:'🗣️ '+LL('Vanha liitto: jutustele','The old guard: chat'),sub:Object.keys(s.chat).length+'/3 '+LL('tarinaa kuultu','stories heard'),dis:Object.keys(s.chat).length>=3,fn:epChat},
  ...(jo?[{t:epIco('viking-helmet',16,'🧔')+' '+LL('Jörö on paikalla','Jörö is here'),sub:s.joro?LL('Olet jo tervehtinyt','You have already said hi'):LL('Vanhan levy-yhtiön mies','The old label man'),dis:!!s.joro,fn:epJoroTalk}]:[]),
  back]})}
function epChat(){const s=epSes(),left=EP_OLD.filter(o=>!s.chat[o.id]).sort((a,b)=>(b.id==='c')-(a.id==='c'));if(!left.length)return epMenu();const o=left[0];s.chat[o.id]=1;epSfx('glass',.5);
 if(o.id==='c')s.hint=1;S.insp=cl((+S.insp||0)+2);
 const all=Object.keys(s.chat).length>=3,e=epS();if(all&&!s.allDone){s.allDone=1;e.all++;log('good',LL('💿 Kuulit koko vanhan liiton tarinat Epätikis-illassa.','💿 You heard the whole old guard’s stories at Epätikis Night.'))}
 const fav=esc(EP_CL[s.fav].n);
 openDlg({title:o.e+' '+o.n,por:false,text:o.t.replace('@FAV',fav)+'<br><small>'+LL('+2 inspiraatiota','+2 inspiration')+'</small>',opts:[{t:LL('Kiitos tarinasta','Thanks for the story'),fn:epMenu}]});save();renderHud()}
function epJoroTalk(){const s=epSes(),e=epS();if(!epJoro()||s.joro)return epMenu();s.joro=1;e.joro++;S.insp=cl((+S.insp||0)+3);epSfx('cork',.7);
 log('good',LL('🌲 Jörö tuli Epätikis-iltaan levykassin kanssa. Hän tuli kuuntelemaan, ei sanomaan mitään.','🌲 Jörö came to Epätikis Night with a record bag. He came to listen, not to say anything.'));
 openDlg({title:LL('🌲 Jörö','🌲 Jörö'),por:'joro',text:LL('Jörö nojaa seinään levykassi olalla ja hymyilee parran takaa. ”Tämän yhtiön alkuaikoina ei ollut rahaa, vain hyviä ihmisiä. Ja vähän liikaa kaikuefektiä.” Hän vilkuttaa pöydän suuntaan: ”Soita vanhat kunnolla. Kuuntelen mielelläni.”','Jörö leans against the wall with a record bag over his shoulder and smiles behind his beard. “In this label’s early days there was no money, only good people. And a bit too much reverb.” He waves toward the table: “Play the old ones properly. I’ll gladly listen.”')+'<br><small>'+LL('+3 inspiraatiota','+3 inspiration')+'</small>',opts:[{t:LL('Kiitos, Jörö','Thanks, Jörö'),fn:epMenu}]});save();renderHud()}
function epPick(){const s=epSes();if(s.set||S.energy<15)return epMenu();
 openDlg({title:LL('💿 Valitse klassikko','💿 Pick a classic'),text:LL('Mikä Epätikis-klassikko avaa illan?'+(s.hint?' (Levynkerääjä vihjasi, mikä vanhoja eniten liikuttaa.)':' Jutustele vanhalle liitolle, jos haluat vihjeen.'),'Which Epätikis classic opens the night?'+(s.hint?' (The record collector hinted at which one moves the old guard most.)':' Chat with the old guard if you want a hint.')),
  opts:[...EP_CL.map((c,i)=>({t:c.e+' '+c.n,sub:s.hint&&i===s.fav?LL('vanhan liiton suosikki','the old guard’s favourite'):'',fn:()=>epPlay(i)})),{t:LL('◀ Takaisin','◀ Back'),fn:epMenu}]})}
function epPlay(i){const s=epSes(),e=epS();if(s.set||S.energy<15||!EP_CL[i])return epMenu();s.set=1;const hit=i===s.fav,jo=!!s.joro,c=EP_CL[i];
 S.energy=cl(S.energy-15);epSfx('scratch',.7);epSfx('gong',.5);
 const insp=(hit?12:6)+(jo?3:0),mon=hit?60:35,fg=hit?10:5,rp=hit?.5:.25;
 S.insp=cl((+S.insp||0)+insp);S.money+=mon;const fans=typeof caFans==='function'?caFans(fg):(S.fans+=fg,fg);if(typeof caRep==='function')caRep(rp);
 e.y=feYr();e.n++;e.set++;if(hit)e.fav++;
 try{emit('epatikis',{y:e.y,fav:hit,joro:jo,track:c.id})}catch(x){}
 log('good',LL('💿 Epätikis-ilta: soitit klassikon '+c.n+(hit?' – vanha liitto liikuttui!':'.')+' +'+insp+' inspiraatiota, +'+mon+' €, +'+fans+' fania.','💿 Epätikis Night: you played the classic '+c.n+(hit?' – the old guard was moved!':'.')+' +'+insp+' inspiration, +'+mon+' €, +'+fans+' fans.'));
 openDlg({title:c.e+' '+c.n,por:false,text:(hit?LL('Vanha liitto huutaa mukana jokaisen sanan. Basisti pyyhkii silmäkulmaa ja mummo lyö kepillä tahtia. Täysosuma!','The old guard shouts along to every word. The bassist wipes the corner of his eye and granny beats time with her cane. A direct hit!'):LL('Yleisö heilahtaa mukaan, ja vanhat nyökyttelevät hyväksyvästi. Ihan hyvä valinta – joku kyllä olisi toivonut toista.','The crowd sways along and the old hands nod approvingly. A good choice – though someone did wish for a different one.'))+(jo?LL('<br>Nurkassa Jörö nostaa peukkua.','<br>In the corner Jörö gives a thumbs up.'):'')+'<br><small>+'+insp+LL(' inspiraatiota · +',' inspiration · +')+mon+' € · +'+fans+LL(' fania',' fans')+'</small>',opts:[{t:LL('Jatka iltaa','Continue the night'),fn:epMenu}]});save();renderHud()}
//EP-END
