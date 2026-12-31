// ================= siwa.js: Siwa2000-kauppa, kalja studiossa, Kari Pihvi -kahvi (fiktiivinen parodia) =================
// Tila S.siwa={beer,kp,empties,crash:{from,until,lvl}|null,kpW,pr(pantin senttijäännös),rk(Riekon ystävyys 0–100),rkc(cooldownit),ow(viikon tarjousten käyttö),st:{beers,kp,cans,passouts,drunkRel,pantti,miss,deals,fish,collabs,grill,tips,catering}}.
// S.bag={kala,tupakka,pihka,chillum,piirakka}. Kassalla Riekko, viikkotarjoukset (swOffers), lampi (CA_MENU.lampi, SCREENS.fish). Tapahtumat: kuuntelee 'collab', lähettää 'fish'.
// Kaljasessio (SW) on vain muistissa: ei tallennu. Ajastimet kulkevat vain kun screen==='studio' ja dialogi ei ole auki.
const SW_P={boots:45,beer:2,six:10,kp:4,sausage:3,deposit:15,maxBeer:30,water:1,maxWater:10,waterCut:20}; // hinnat €, pantti senttiä / pullo
const SW_CAN=[45,60],SW_GRACE=12,SW_LH=35,SW_KPT=60,SW_KPF=1.6,SW_TIER=[20,45,70],SW_MISS0=30,SW_MISSMAX=.45;
const SW_TU=[{synth:1,mon:0,fx:0,tr:1},{synth:2,mon:1,fx:1,tr:2},null]; // väliaikaiset avautumiset tasoittain (null = kaikki)
const SW_TUN=[LL('Syntikka 1 -ominaisuudet (happolinja) ja lisätahdit','Synth 1 features (acid line) and extra steps'),LL('Syntikka 2, efektit ja monitorit: padit, tehosteet, aksentti','Synth 2, effects and monitors: pads, FX, accent'),LL('kaikki: parhaat soundit, kaikki asteikot ja osat','everything: the best sounds, all scales and parts')];
const SW_RUM=[LL('Riekko mutisee tiskin takaa: "Se kaveri sieltä metsästä osti viime viikolla kolme pakettia Kari Pihviä. Kolme. En kommentoi, olen anarkisti."','Riekko mutters from behind the counter: "That guy from the woods bought three packs of Kari Pihvi last week. Three. I won\'t comment, I\'m an anarchist."'),
 LL('"Naapurin Pertti väittää keksineensä rytmin, jolla tanssijat eivät väsy. Se oli pyykkikone. Kuuntelin. Se oli hyvä."','"Pertti from next door claims he invented a rhythm that never tires the dancers. It was a washing machine. I listened. It was good."'),
 LL('"Uudella klubilla soitetaan kuulemma vain basso-osuutta. Minusta se on bändi. Olen bändejä vastaan, mutta kuuntelisin."','"Apparently the new club only plays the bass part. Sounds like a band to me. I\'m against bands, but I\'d listen."'),
 LL('"Pantti nousi. Tai ei noussut. Valtio vahtii pulloja, mutta kolikot ovat vapaita."','"The deposit went up. Or didn\'t. The state watches the bottles, but the coins are free."'),
 LL('"Eilen joku osti makkaran, kaljan ja kuulokkeet. En syö makkaraa, mutta kunnioitan kokonaisuutta."','"Yesterday someone bought a sausage, a beer and headphones. I don\'t eat sausage, but I respect the full package."'),
 LL('"Tänne tuli viime viikolla DJ ja pyysi lämmintä. Myin vesipullon. Hän kiitti. Näin syntyy ystävyys."','"A DJ came in last week and asked for something warm. I sold him a bottle of water. He thanked me. That\'s how friendship is born."'),
 LL('"Kari Pihvi on loppumassa varastosta. Se on aina loppumassa. Se on sellainen tuote, ja minä olen sellainen myyjä."','"Kari Pihvi is running out of stock. It\'s always running out. That\'s the kind of product it is, and I\'m the kind of seller I am."'),
 LL('"Jonkun biisi soi radiossa ja siinä oli sama basso kuin sun biisissä. Tai en mä tiedä. Mulla on vain kuulokkeet päällä."','"Someone\'s track was on the radio and it had the same bass as yours. Or maybe not, who knows. I just have my headphones on."')];
// Riekon lorehuhut: m = vaadittu ystävyys (0–100)
const RK_LORE=[
 {m:0,t:LL('"Faija kävi täällä kerran. Ei sanonut mitään, katsoi vain kaiutinta kassan yllä, ja musiikki parani. Minulta kysytään joka viikko, miten Stygeliittoon pääsee. Ei sinne pääse. Sieltä tullaan hakemaan."','"Faija came in here once. Didn\'t say a word, just looked at the speaker above the till, and the music got better. Every week somebody asks me how to get into Stygeliitto. You don\'t get in. They come and get you."')},
 {m:0,t:LL('"Suorat Budit toi minulle kasetin. Kysyin, saako tätä tiedostona. Hän katsoi minua niin pitkään, että maito vanheni. Niitty Nauhat: kaksi dekkiä ja pakettiauto. Kasettia ei voi päivittää, poistaa eikä seurata. Se on vallankumous, jota kukaan ei ole huomannut."','"Suorat Budit brought me a cassette. I asked if I could get it as a file. He looked at me for so long that the milk expired. Niitty Nauhat: two decks and a van. You can\'t update a cassette, delete it or track it. It\'s a revolution nobody has noticed."')},
 {m:0,t:LL('"Joku kysyi tässä jonossa, kumpi on parempi, Pena ”Killer” vai Tomi Maybach. Pyysin häntä poistumaan. California Homosapienssista ei äänestetä." Riekko piippaa tyhjää ilmaa ja miettii. "Mutta jos äänestettäisiin, niin Maybach."','"Somebody in this queue asked which is better, Pena ”Killer” or Tomi Maybach. I asked them to leave. You don\'t vote on California Homosapienss." Riekko beeps the empty air and thinks. "But if you did, then Maybach."')},
 {m:10,t:LL('"Soitin täällä kerran sitä California Homosapienssin levyä, jolla heitä on vielä kolme. Rummut alkoivat, ja mummo jonossa laski korinsa lattialle ja jäi seisomaan. Koko biisin ajaksi. Kukaan ei ohittanut." Riekko suoristaa purukumihyllyä pitkään. "Häntä ei nimetä. Ei se ole sääntö. Siihen ei vain pysty."','"I once played that California Homosapienss record in here, the one where there are still three of them. The drums started, and a granny in the queue put her basket on the floor and just stood there. For the whole track. Nobody went past her." Riekko straightens the chewing gum shelf for a long time. "He is not named. It isn\'t a rule. You just can\'t do it."')},
 {m:0,t:LL('"Japanissa bileisiin mahtuu kolmekymmentä ihmistä. Kaikki tulevat ajoissa, kukaan ei huuda, ja kun basso alkaa, kolmekymmentä ihmistä menettää järkensä hyvin kohteliaasti. Näin siitä videon. En ole vielä toipunut."','"In Japan a party fits thirty people. Everyone arrives on time, nobody shouts, and when the bass comes in, thirty people lose their minds very politely. I saw a video of it. I haven\'t recovered yet."')},
 {m:0,t:LL('"Sinä et kysy japanilaisesta tupakasta, mutta näen, että mietit sitä. Laadukasta, vähänikotiinista. Tiskin alla on joskus yksi rasia. Hinta on väärin, mutta niin on omistaminenkin."','"You\'re not asking about Japanese tobacco, but I can see you\'re thinking about it. Quality stuff, low nicotine. Sometimes there\'s one tin under the counter. The price is wrong, but then so is property."')},
 {m:20,ia:1,t:LL('"Kun lumi sulaa, Mohikaani katoaa. Intian vuorilla kuulemma, sellaisten mäntyjen luona, jotka ovat vanhempia kuin skene. Lupasin käydä sillä välin katsomassa hänen kantoaan. Sillä on ikävä."','"When the snow melts, Mohikaani disappears. To the mountains of India, he says, to pines that are older than the scene. I promised to look in on his stump while he\'s gone. It misses him."')},
 {m:25,ia:1,t:LL('"Mohikaani laski tuohon tiskille palan pihkaa. Itse kerättyä, Intian vuorilta. Kysyin hintaa. Hän sanoi, ettei sitä osteta, se jutellaan irti puusta. Yritin samaa vuokranantajani kanssa."','"Mohikaani put a piece of resin on this counter. Collected by hand, from the mountains of India. I asked the price. He said you don\'t buy it, you talk it out of the tree. I tried the same with my landlord."')},
 {m:22,ia:1,t:LL('"Istuin nuorena Goalla rannalla kolme päivää, koska basso tuli aaltojen mukana enkä keksinyt, missä kohdassa olisi ollut kohteliasta lähteä. Kotoa lähetin postikortin: onko ranta yhä paikallaan? En ole saanut vastausta. Sekin voi olla vastaus."','"When I was young I sat on a beach in Goa for three days, because the bass came in with the waves and I couldn\'t work out when it would be polite to leave. From home I sent a card: is the beach still in place? I never got an answer. That may be an answer too."')},
 {m:35,ia:1,t:LL('"Se rumpukone. Se hänen. Joka vuosi joku väittää omistavansa sen, ja joka vuosi se on jonkun eno. Ei se ole kenenkään hyllyssä. Se on Goalla, vanhan lavan raunioiden alla, rannalla, josta ei puhuta. En tiedä enempää. Jos tietäisin, en seisoisi tässä."','"That drum machine. His. Every year somebody claims to own it, and every year it\'s somebody\'s uncle. It isn\'t on anybody\'s shelf. It\'s in Goa, under the ruins of an old stage, on a beach nobody talks about. I know no more. If I did, I wouldn\'t be standing here."')},
 {m:30,t:LL('"Minä kuuntelen jokaista biisiä kolme kertaa: ensin korvilla, sitten vatsalla, sitten periaatteella."','"I listen to every track three times: first with my ears, then with my belly, then on principle."')},
 {m:15,t:LL('"Jos biisi ei ole vähän outo, se on väärä biisi. Jos se on liian outo, se on oikea biisi ja sinä olet väärä kuuntelija."','"If a track isn\'t a little weird, it\'s the wrong track. If it\'s too weird, it\'s the right track and you\'re the wrong listener."')},
 {m:40,t:LL('"Faija kuuntelee jokaisesta Stygeliiton demosta ensimmäisen sekunnin. Siitä hän kuulee, onko tekijä rehellinen. Lopun hän kuuntelee kohteliaisuudesta."','"Faija listens to the first second of every demo sent to Stygeliitto. That tells him whether the maker is honest. The rest he listens to out of politeness."')},
 {m:10,t:LL('"Epätikis. Levyt soivat makuuhuoneissa, autoissa ja pesutuvissa, ja kasetteja kopioitiin niin monta polvea, että lopulta kuuli jo naapurinkin." Riekko vilkaisee jonoa ja madaltaa ääntään. "Mies sen takana ostaa täältä kardemummaa. Ison pussin. Hän ei sano, kuka on. Minäkään en sano."','"Epätikis. The records played in bedrooms, cars and laundry rooms, and the tapes were copied for so many generations that in the end you could hear the neighbour too." Riekko glances at the queue and lowers his voice. "The man behind it buys cardamom here. A big bag. He doesn\'t say who he is. Neither do I."')}];
// ---------- Viikkotarjoukset ----------
const SW_OFF={
 six7:{e:'🍺',n:LL('Sixpack 7 €','Six-pack 7 €')},kp2:{e:'☕',n:LL('Kari Pihvi: ota kaksi, maksa yksi (2 kertaa / vk)','Kari Pihvi: take two, pay for one (2 times / wk)')},
 kalja:{e:'🍻',n:LL('Kaljakampanja: +1 tölkki jokaiseen sixpackiin','Beer campaign: +1 can in every six-pack')},mak:{e:'🌭',n:LL('Makkarapäivä: makkara 2 € (3 kertaa / vk)','Sausage day: sausage 2 € (3 times / wk)')},
 piir:{e:'🥧',n:LL('Riekon kasvispiirakka 3 €','Riekko\'s veggie pie 3 €')},tiski:{e:'🤫',n:LL('Tiskin alta: japanilaista tupakkaa','Under the counter: Japanese tobacco')}};
const RK_FR=[0,15,35,60,85],RK_FRN=[LL('Asiakas','Customer'),LL('Tuttu kassalta','Familiar face at the till'),LL('Kaveri','Buddy'),LL('Kollega','Colleague'),LL('Anarkistiveli','Anarchist brother')];
// K13: äänitehoste turvallisesti (sfx tulee core.js:stä; puuttuessa tai virheessä hiljaa). Käytössä myös sisa.js ja henki.js.
// K14: vanhat nimet ohjataan ladattuihin näytteisiin (jos näyte puuttuu, soi entinen syntetisoitu ääni). fx14(uusi,vara,vol): oma näytenimi, muuten vara-ääni.
const FX14={door:'doorOpen',bell:'bellS',splash:'splashS',cam:'shutter',paper:'paperS'};
const fx13=(n,v)=>{try{if(typeof sfx!=='function')return;const m=FX14[n];if(m&&sfx(m,v))return;sfx(n,v)}catch(e){}};
const fx14=(n,fb,v)=>{try{if(typeof sfx!=='function')return;if(!sfx(n,v)&&fb)sfx(fb,v)}catch(e){}};
// ikoni (CC-BY inline-SVG) emoji-varalla; Jörö-apurit (hahmot.js voi puuttua → suojattu)
const ic14=(n,e,px)=>{try{return(typeof asIcon==='function'&&asIcon(n,px||18))||e}catch(x){return e}};
const jr14Met=()=>{try{return typeof jrMet==='function'&&!!jrMet()}catch(e){return false}};
const jr14Loc=()=>{try{return PLACES.some(p=>p.id==='joro')?'joro':undefined}catch(e){return undefined}};
let SW=null; // (kalastus: swFS lampi-osiossa) {hum,can,streak,grace,lh,kpT,tm,miss,note,noteT,ui,drunk}
let swSkip=false;

function siwaS(){if(!S)return{beer:0,kp:0,empties:0,crash:null,kpW:0,pr:0,rk:0,rkc:{},ow:{w:0,u:{}},st:{}};
 let w=S.siwa;if(!w||typeof w!=='object')w=S.siwa={};
 w.boots=w.boots===1?1:0;
 if(typeof S.money!=='number'||isNaN(S.money))S.money=0; // rikkinäinen raha ei saa avata ostoksia ilmaiseksi
 const n=k=>{w[k]=Math.max(0,Math.floor(+w[k]||0))};['beer','kp','empties','kpW','pr','water'].forEach(n);w.beer=Math.min(w.beer,SW_P.maxBeer);w.kp=Math.min(w.kp,20);w.water=Math.min(w.water,10);
 w.rk=Math.max(0,Math.min(100,Math.floor(+w.rk||0)));if(!w.rkc||typeof w.rkc!=='object')w.rkc={};
 if(!w.arc||typeof w.arc!=='object')w.arc={};for(const k of['s','w','pw','f','n'])w.arc[k]=Math.max(0,Math.min(99999,Math.floor(+w.arc[k]||0))); // K12: Riekon levyprojekti (s = luku 0–4, pw = lupauksen viikko, f = epäonnistumiset)
 if(!w.ow||typeof w.ow!=='object'||!w.ow.u||typeof w.ow.u!=='object')w.ow={w:0,u:{}};
 const c=w.crash;if(!c||typeof c!=='object'||!(c.lvl>=1)||!(c.until>=0))w.crash=null;else if(c.from==null)c.from=c.until-c.lvl;
 if(!w.st||typeof w.st!=='object')w.st={};['beers','kp','cans','passouts','drunkRel','pantti','miss','deals','fish','collabs','grill','tips','catering','water','jrg','cof'].forEach(k=>{w.st[k]=Math.max(0,Math.floor(+w.st[k]||0))});
 return w}
// S.bag: tavarat määrinä (kala, tupakka, pihka, chillum, piirakka) – jaettu muiden moduulien kanssa
function siwaBag(){if(!S)return{kala:0,tupakka:0,pihka:0,chillum:0,piirakka:0};if(typeof S.money!=='number'||isNaN(S.money))S.money=0;const b=(S.bag&&typeof S.bag==='object')?S.bag:(S.bag={});
 ['kala','tupakka','pihka','chillum','piirakka'].forEach(k=>{b[k]=Math.max(0,Math.floor(+b[k]||0))});
 b.jrlahja=Math.max(0,Math.min(3,Math.floor(+b.jrlahja||0)));if(['mehu','siemen','herkku'].indexOf(b.jrkind)<0)b.jrkind=''; // K14: lahjat Jörön perheelle (hahmot.js lukee S.bag.jrlahja, vähentää kun antaa; jrkind = viimeksi ostettu laji)
 return b}
on('load',()=>{SW=null;swFS=null;siwaS();siwaBag()});

// ---------- Julkinen rajapinta ----------
function siwaHum(){return SW?Math.max(0,Math.min(100,Math.round(SW.hum))):0}
function swCrashOn(){const c=S&&S.siwa&&S.siwa.crash;return!!c&&S.week>c.from&&S.week<=c.until}
function siwaCrash(){if(!S||!swCrashOn())return{e:0,i:0,f:0};return S.siwa.crash.lvl>=2?{e:45,i:40,f:25}:{e:25,i:25,f:12}}
function siwaUseKP(where){if(!S)return false;const w=siwaS();if(!(w.kp>=1))return false;w.kp--;w.st.kp++;
 const k=S.week;
 if(w.kpW!==k){const prev=w.kpW>0&&w.kpW===k-1,c=w.crash,lvl=prev?2:1;w.crash={from:prev&&c&&c.from!=null?c.from:k,until:k+lvl,lvl};w.kpW=k;
  if(lvl===2)log('bad',LL('☕☕ Kahvikierre: Kari Pihvi kahtena viikkona peräkkäin. Krapula kestää kaksi viikkoa.','☕☕ Coffee spiral: Kari Pihvi two weeks in a row. The hangover lasts two weeks.'))}
 if(where==='studio'&&SW){SW.hum=Math.max(0,SW.hum-30);SW.kpT=SW_KPT;SW.note=LL('☕ Kari Pihvi: humala −30, aika kulkee ×1,6','☕ Kari Pihvi: drunk −30, time runs ×1.6');SW.noteT=5}
 else if(where!=='party'){S.energy=cl(S.energy+25);S.insp=cl(S.insp+10)}
 return true}

// ---------- Kauppa ----------
function swHash(a,b){let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
// viikon 1–2 tarjousta: deterministinen viikon mukaan (harvinainen "tiskin alta" -tupakka korvaa joskus toisen)
function swOffers(wk){wk=wk||(S&&S.week)||1;const pool=['six7','kp2','kalja','mak','piir'],out=[],n=swHash(wk,1)<.5?2:1;
 for(let k=0;k<n;k++){const i=Math.floor(swHash(wk,10+k)*pool.length);out.push(pool.splice(i,1)[0])}
 if(swHash(wk,77)<.12)out[out.length-1]='tiski';return out}
const swHas=k=>swOffers().indexOf(k)>=0;
function swOu(k){const w=siwaS();if(!w.ow||w.ow.w!==S.week)w.ow={w:S.week,u:{}};return w.ow.u[k]|0}
function swOuse(k){swOu(k);const w=siwaS();w.ow.u[k]=(w.ow.u[k]|0)+1;w.st.deals++}
const swSix=()=>({p:swHas('six7')?7:SW_P.six,q:swHas('kalja')?7:6});
const swKpQ=()=>swHas('kp2')&&swOu('kp2')<2?2:1;
const swMakP=()=>swHas('mak')&&swOu('mak')<3?2:SW_P.sausage;
const swPiirP=()=>swHas('piir')&&swOu('piir')<3?3:5;
const swOffTxt=()=>LL('<div class="sw-off">🏷️ <b>Viikon tarjoukset:</b> ','<div class="sw-off">🏷️ <b>This week\'s deals:</b> ')+swOffers().map(k=>SW_OFF[k].e+' '+SW_OFF[k].n).join(' · ')+'</div>';
// ---------- Riekon ystävyys ----------
function rkLv(){const f=siwaS().rk;let l=0;RK_FR.forEach((v,i)=>{if(f>=v)l=i});return l}
// src = lähde, josta kertyy enintään kerran viikossa
function rkAdd(n,src){const w=siwaS();if(src){if(w.rkc[src+'F']===S.week)return;w.rkc[src+'F']=S.week}
 const a=rkLv();w.rk=Math.max(0,Math.min(100,w.rk+n));const b=rkLv();if(b>a)log('good',LL('🧔 Ystävyys Riekon kanssa syveni: ','🧔 Friendship with Riekko deepened: ')+RK_FRN[b]+'.')}
const rkCd=(k,n)=>{const c=siwaS().rkc[k];return c!=null&&S.week-c<n?n-(S.week-c):0};
function swShop(msg){const w=siwaS(),n=w.empties,eur=Math.floor((n*SW_P.deposit+w.pr)/100),s6=swSix(),kq=swKpQ();let nt='';try{nt=caNote()}catch(e){}
 // sisätilassa ostoksen jälkeen lyhyt kuittaus (takaisin kassalle -nappi avaa täyden valikon)
 if(msg&&screen==='inside')return openDlg({title:ic14('shopping-cart','🛒')+' Siwa2000',text:'<b>'+msg+LL('</b><br><small>Repussa: 🍺 ','</b><br><small>In your backpack: 🍺 ')+w.beer+' · ☕ '+w.kp+' · 🍾 '+n+LL(' tyhjää · Raha ',' empties · Money ')+S.money+' €</small>',opts:[{t:LL('Jatka','Continue')},{t:LL('Takaisin kassalle','Back to the till'),fn:()=>swShop()}]});
 openDlg({title:ic14('shopping-cart','🛒')+' Siwa2000',text:nt+(msg?'<b>'+msg+'</b><br>':'')+swOffTxt()+esc(rkRumPc(w)||SW_RUM[(S.week+(w.rk>>2))%SW_RUM.length])+LL('<br><small>Repussa: 🍺 ','<br><small>In your backpack: 🍺 ')+w.beer+' · ☕ '+w.kp+' · 🍾 '+n+LL(' tyhjää · Raha ',' empties · Money ')+S.money+' €</small>',opts:[
  {t:LL('🍺 Kalja','🍺 Beer'),sub:SW_P.beer+LL(' € · tölkki studioon',' € · can for the studio'),...dlgCost(SW_P.beer,w.beer>=SW_P.maxBeer?LL('Ei mahdu reppuun','Not enough room'):''),fn:()=>swBuy('beer',1,SW_P.beer)},
  {t:LL('🍺 Kuuden kalja','🍺 Six-pack'),sub:s6.p+' € · '+s6.q+LL(' tölkkiä',' cans')+(s6.p<SW_P.six?LL(' · TARJOUS',' · DEAL'):'')+(s6.q>6?LL(' · +1 kaupan päälle',' · +1 on the house'):''),...dlgCost(s6.p,w.beer+s6.q>SW_P.maxBeer?LL('Ei mahdu reppuun','Not enough room'):''),fn:swSixBuy},
  {t:'☕ Kari Pihvi',sub:SW_P.kp+' € · '+(kq>1?LL('2 kpl, TARJOUS · ','2 pcs, DEAL · '):'')+LL('energiaa, mutta krapula seuraavalla viikolla','energy now, hangover next week'),...dlgCost(SW_P.kp,w.kp+kq>20?LL('Ei mahdu reppuun','Not enough room'):''),fn:swKpBuy},
  {t:LL('🌭 Ruoka ja tiskin alta','🌭 Food and under the counter'),sub:LL('Vaelluskengät, eväät, vesi, nettikortti ja harvinaisuudet','Hiking boots, snacks, water, data card and rarities'),fn:()=>swFood()},
  {t:LL('🍾 Palauta pullot','🍾 Return bottles'),sub:n?n+LL(' kpl · ',' pcs · ')+eur+LL(' € (0,15 €/kpl)',' € (0.15 €/pc)'):LL('Ei tyhjiä','No empties'),dis:!n,fn:swReturn},
  {t:LL('🧔 Juttele Riekon kanssa','🧔 Chat with Riekko'),sub:RK_FRN[rkLv()]+LL(' · kahvit, huhut, kollabot',' · coffee, rumours, collabs'),fn:()=>swRiekko()},
  CLOSE]})}
function swBuy(k,n,p){const w=siwaS();if(S.money<p||(k==='beer'&&w.beer+n>SW_P.maxBeer))return;S.money-=p;fx13('coin');w[k]+=n;if(k==='beer')w.st.beers+=n;rkAdd(1,'osto');save();
 swShop(LL('Riekko lykkää kaljan tiskin yli: "Papereita ei kysytty, ikä näkyy kyllä."','Riekko slides the beer across the counter: "Didn\'t ask for ID. Your age shows anyway."'))}
function swSixBuy(){const w=siwaS(),s=swSix();if(S.money<s.p||w.beer+s.q>SW_P.maxBeer)return;S.money-=s.p;fx13('coin');w.beer+=s.q;w.st.beers+=s.q;
 const a=swHas('six7'),b=swHas('kalja');if(a)swOuse('six7');if(b)swOuse('kalja');rkAdd(1,'osto');save();
 swShop(LL('Riekko lykkää ','Riekko slides ')+(s.q>6?LL('sixpackin ja yhden irtotölkin','a six-pack and a loose can'):LL('kuuden kaljan paketin','a pack of six beers'))+LL(' tiskin yli: "Vapaa tahto, vapaa kalja."',' across the counter: "Free will, free beer."'))}
function swKpBuy(){const w=siwaS(),q=swKpQ();if(S.money<SW_P.kp||w.kp+q>20)return;S.money-=SW_P.kp;fx13('coin');w.kp+=q;if(q>1)swOuse('kp2');rkAdd(1,'osto');save();
 swShop(LL('Kari Pihvi pussissa','Kari Pihvi in a bag')+(q>1?LL(' (kaksi, kiitos tarjouksen)',' (two, thanks to the deal)'):'')+LL('. Riekko nyökkää kuin ymmärtäisi kofeiinin filosofian.','. Riekko nods as if he understood the philosophy of caffeine.'))}
function swReturn(){const w=siwaS(),n=w.empties;if(!n)return swShop();const c=n*SW_P.deposit+w.pr,eur=Math.floor(c/100);w.pr=c%100;w.empties=0;w.st.pantti+=n;S.money+=eur;if(eur>0)fx13('coin');save();
 swShop(LL('Pullonpalautus ratisee: ','The bottle return rattles: ')+n+LL(' pulloa, +',' bottles, +')+eur+' €.')}
function swSausage(){const p=swMakP();if(S.money<p)return;if(swHas('mak')&&p<SW_P.sausage)swOuse('mak');S.money-=p;fx13('coin');S.energy=cl(S.energy+12);rkAdd(1,'osto');save();swFood(LL('Makkara kuumana ja sinappi tuplana. Riekko katsoo sivuun kunnioittavasti: ei hänen asiansa. +12 energiaa.','Sausage hot and mustard doubled. Riekko looks away respectfully: none of his business. +12 energy.'))}
function swPiirBuy(){const w=siwaS(),b=siwaBag(),p=swPiirP();if(S.money<p)return;if(swHas('piir')&&p<5)swOuse('piir');S.money-=p;fx13('coin');b.piirakka++;rkAdd(1,'osto');save();
 swFood(LL('Riekko pakkaa piirakan leivinpaperiin: "Porkkanaa, juurta ja anarkiaa. Älä kysy, mikä on salainen aines."','Riekko wraps the pie in baking paper: "Carrots, roots and anarchy. Don\'t ask what the secret ingredient is."'))}
function swPiirEat(){const b=siwaBag();if(b.piirakka<1)return;b.piirakka--;S.energy=cl(S.energy+16);save();swFood(LL('Piirakka on lämmin ja ruokaisa. +16 energiaa.','The pie is warm and filling. +16 energy.'))}
function swTobBuy(){const b=siwaBag();if(S.money<40||swOu('tiski')>=1)return;S.money-=40;b.tupakka++;swOuse('tiski');rkAdd(1,'osto');save();
 swFood(LL('Riekko kaivaa tiskin alta kiiltävän rasian ja kuiskaa: "Japanista. Vähän nikotiinia, paljon sielua. Älä kerro valtiolle." Hinta on huikea.','Riekko digs a shiny tin out from under the counter and whispers: "From Japan. A little nicotine, a lot of soul. Don\'t tell the state." The price is steep.'))}
// vesipullo: kaljasessiossa humala −20 (selvittää siis kaljasta eikä maksa kuin euron)
function swWaterBuy(){const w=siwaS();if(S.money<SW_P.water||w.water>=SW_P.maxWater)return;S.money-=SW_P.water;w.water++;rkAdd(1,'osto');save();
 swFood(LL('Riekko ojentaa kylmän vesipullon: "Neste on neutraalein sakramentti. Juo ennen kuin basso juo sinut." Kaljasessiossa pullo laskee humalaa ','Riekko hands you a cold bottle of water: "Liquid is the most neutral sacrament. Drink before the bass drinks you." In a beer session the bottle lowers your drunk level by ')+SW_P.waterCut+LL(' pykälää.',' notches.'))}
function swWater(){if(!S||screen!=='studio'||!SW)return false;const w=siwaS();if(w.water<1)return false;
 w.water--;w.st.water++;SW.hum=Math.max(0,SW.hum-SW_P.waterCut);if(SW.lh>0)SW.lh+=8;SW.note=LL('💧 Vesi: humala −','💧 Water: drunk −')+SW_P.waterCut+(SW.lh>0?LL(', laskuhumalaan lisäaikaa',', extra time before the comedown'):'');SW.noteT=4;renderStudio();save();return true}
function swBuyBoots(){
 const w=siwaS();
 if(w.boots||S.money<SW_P.boots)return;
 S.money-=SW_P.boots;w.boots=1;fx13('coin');save();
 swFood(LL('Vaelluskengät jalassa! ”Kengissä on vuoden takuu. Sukissa ei”, Riekko sanoo.','Hiking boots on! “One-year warranty on the boots. None on the socks,” says Riekko.'))
}
function swFood(msg){const b=siwaBag(),w=siwaS(),mp=swMakP(),pp=swPiirP(),pOk=swHas('piir')||rkLv()>=2,tOk=swHas('tiski');
 openDlg({title:LL('🌭 Siwa2000: ruoka, juomat ja harvinaisuudet','🌭 Siwa2000: food, drinks and rarities'),text:(msg?'<b>'+msg+'</b><br>':'')+swOffTxt()+LL('<small>Repussa: 🥧 ','<small>In your backpack: 🥧 ')+b.piirakka+LL(' piirakkaa · 💧 ',' pies · 💧 ')+w.water+LL(' vettä · 🚬 ',' water · 🚬 ')+b.tupakka+LL(' japanilaista tupakkaa · Raha ',' Japanese tobacco · Money ')+S.money+' €</small>',opts:[  {t:LL('🌭 Makkara','🌭 Sausage'),sub:mp+LL(' € · +12 energiaa',' € · +12 energy')+(mp<SW_P.sausage?LL(' · TARJOUS',' · DEAL'):''),dis:S.money<mp||S.energy>=100,fn:swSausage},
  {t:LL('🥧 Riekon kasvispiirakka','🥧 Riekko\'s veggie pie'),sub:pOk?pp+LL(' € · mukaan reppuun (Mohikaanikin tykkää)',' € · for the backpack (Mohikaani likes them too)')+(pp<5?LL(' · TARJOUS',' · DEAL'):''):LL('Riekko leipoo vain tarjousviikolla – tai kun olette kavereita','Riekko only bakes on deal weeks – or when you\'re friends'),...(pOk?dlgCost(pp):{dis:true}),fn:swPiirBuy},
  {t:LL('🥾 Vaelluskengät','🥾 Hiking boots'),sub:(w.boots?LL('Jalassa','Equipped'):SW_P.boots+' €')+LL(' · +20 % kävelynopeutta maastossa ja pelloilla ympäri vuoden. Tiet ovat yhä nopeimpia.',' · +20% walking speed off-road and in fields all year. Roads are still faster.'),...dlgCost(SW_P.boots,'',!!w.boots),fn:swBuyBoots},
  ...(typeof woPhNetOpt==='function'?woPhNetOpt(()=>swFood()):[]),
  ...(b.piirakka?[{t:LL('🥧 Syö repun piirakka','🥧 Eat a pie from your backpack'),sub:b.piirakka+LL(' kpl · +16 energiaa',' pcs · +16 energy'),dis:b.piirakka<1||S.energy>=100,why:LL('Energia täynnä','Energy full'),fn:swPiirEat}]:[]),
  {t:LL('🤫 Tiskin alta: japanilainen tupakka','🤫 Under the counter: Japanese tobacco'),sub:tOk?LL('40 € · harvinaista, laadukasta ja vähänikotiinista','40 € · rare, high quality and low in nicotine'):LL('Ei tällä viikolla. Oikeaa tulee oikeasti vain Japanista.','Not this week. The real stuff really only comes from Japan.'),...(tOk?dlgCost(40,swOu('tiski')>=1?LL('Jo ostettu tällä viikolla','Already bought this week'):''):{dis:true}),fn:swTobBuy},
  {t:LL('💧 Vesipullo','💧 Bottle of water'),sub:SW_P.water+LL(' € · studiossa humala −',' € · in the studio drunk −')+SW_P.waterCut+LL(' (enintään ',' (max ')+SW_P.maxWater+LL(' pulloa)',' bottles)'),...dlgCost(SW_P.water,w.water>=SW_P.maxWater?LL('Ei mahdu reppuun','Not enough room'):''),fn:swWaterBuy},
  ...swGiftOpt(),
  {t:LL('Takaisin kauppaan','Back to the shop'),fn:()=>swShop()}]})}
// K14: lahjat Jörön perheelle (näkyvät vasta kun Jörö on tavattu; S.bag.jrlahja 0–3, jrkind = viimeksi ostettu laji). Vaimolle ja lapsille ei nimiä.
const SW_GIFT=[
 {k:'mehu',e:'🧃',p:4,n:LL('Mehua ja karkkia lapsille','Juice and sweets for the kids'),s:LL('Riekko pakkaa mehupullon ja karkkipussin kassiin: "Lapsille. Sokeri on valtion sallimaa anarkiaa."','Riekko packs a bottle of juice and a bag of sweets into a carrier: "For the kids. Sugar is state-approved anarchy."')},
 {k:'siemen',e:'🌱',p:3,n:LL('Siemenpusseja kasvimaalle','Seed packets for the vegetable patch'),s:LL('Riekko valitsee hyllyltä kolme siemenpussia: "Porkkanaa, härkäpapua ja yhtä kukkaa, jonka nimeä en muista. Jörön vaimo tietää."','Riekko picks three seed packets off the shelf: "Carrots, broad beans and one flower whose name I can\'t remember. Jörö\'s wife will know."')},
 {k:'herkku',e:'🍯',p:7,n:LL('Herkkukassi koko perheelle','A treat basket for the whole family'),s:LL('Riekko kokoaa kassin: hunajaa, kaurakeksejä ja pieni kasvispiirakka. "Perheelle. Ei viikinkiä varten, vaan viikingin takia."','Riekko assembles a bag: honey, oat biscuits and a small veggie pie. "For the family. Not for the Viking, because of the Viking."')}];
function swGiftOpt(){if(!jr14Met())return[];const b=siwaBag();return[{t:LL('🎁 Lahjoja Jörön perheelle','🎁 Gifts for Jörö\'s family'),sub:b.jrlahja>=3?LL('Reppu on täynnä lahjoja (3/3)','Your bag is full of gifts (3/3)'):LL('Mehua, siemeniä tai herkkuja vietäväksi metsään · repussa '+b.jrlahja+'/3','Juice, seeds or treats to take to the forest · in your bag '+b.jrlahja+'/3'),dis:b.jrlahja>=3,fn:()=>swGift()}]}
function swGift(msg){const b=siwaBag();if(!jr14Met())return swFood();
 openDlg({title:LL('🎁 Lahjoja metsään','🎁 Gifts for the forest'),text:(msg?'<b>'+msg+'</b><br>':'')+LL('Riekko kuulee, mihin matkaan lähdet, ja nostaa kulmaansa: "Se viikinki ja hänen perheensä. Hyvä porukka. Vie jotain, ei tyhjin käsin."','Riekko hears where you\'re heading and raises an eyebrow: "That Viking and his family. Good people. Take something, don\'t go empty-handed."')+LL('<br><small>Repussa lahjoja: ','<br><small>Gifts in your bag: ')+b.jrlahja+'/3 · '+LL('Raha ','Money ')+S.money+' €</small>',
  opts:SW_GIFT.map(g=>({t:g.e+' '+g.n,sub:g.p+' €',...dlgCost(g.p,b.jrlahja>=3?LL('Ei mahdu reppuun','Not enough room'):''),fn:()=>swGiftBuy(g.k)})).concat([{t:LL('Takaisin','Back'),fn:()=>swFood()}])})}
function swGiftBuy(k){const g=SW_GIFT.find(x=>x.k===k),b=siwaBag();if(!g||!jr14Met()||b.jrlahja>=3||S.money<g.p)return;
 S.money-=g.p;b.jrlahja++;b.jrkind=g.k;siwaS().st.jrg++;rkAdd(1,'osto');fx13('coin');fx14('paperS','paper',.6);save();emit('siwaGift',{kind:g.k,n:b.jrlahja});
 swGift(g.s+LL(' <small>(lahja reppuun)</small>',' <small>(gift into the bag)</small>'))}
// (hahmot.js jrFamily lukee S.bag.jrlahja/jrkind ja kuluttaa lahjat itse – K15: oma kääre poistettu, ettei valinta tuplaannu)
// valikko = kassa; kartalta kauppaan mennään sisätilaan (sisa.js ohjaa enterPlace('siwa') sisälle, kassa-kohde avaa tämän valikon)
CA_MENU.siwa=function(){swShop()};

// ---------- Jacob "RRRiekko" Riekko: kassalla ja kartalla (world.js: NPC 'riekko' kutsuu swRiekko) ----------
function swSay(t,re){openDlg({title:'🧔 Riekko',text:t,opts:[{t:LL('Jatka','Continue'),fn:re}]})}
function swRumour(){const w=siwaS(),c=w.rkc;if(c.rumW===S.week&&c.rumT)return{t:c.rumT,again:1};
 let t=null,gig=null;
 if(typeof caOffer==='function'&&S.tracks&&S.tracks.length&&Math.random()<.3+.002*w.rk){try{gig=caOffer()}catch(e){}}
 if(gig){t=LL('Riekko nojaa tiskiin ja kuiskaa: "Yksi järjestäjä kyseli viime viikolla, tunnenko jonkun riittävän oudon. Kerroin sinusta: <b>','Riekko leans on the counter and whispers: "A promoter asked last week if I knew anyone weird enough. I told them about you: <b>')+esc(gig.n)+LL('</b>, viikolla ','</b>, in week ')+gig.w+LL('. Tarjous on kalenterissasi – vastaa viimeistään viikolla ','. The offer is in your calendar – reply by week ')+gig.exp+'."';w.st.tips++}
 else{const L=RK_LORE.filter(x=>x.m<=w.rk&&(!x.ia||(typeof iaUnlocked==='function'&&iaUnlocked())));t=L[((S.week||1)-1)%L.length].t}
 c.rumW=S.week;c.rumT=t;return{t,gig:!!gig}}
function swRiekko(back){const w=siwaS(),lv=rkLv(),b=siwaBag(),re=()=>swRiekko(back),bk=back||null,first=!w.rkc.met;w.rkc.met=1;
 try{woS().seen.n_riekko=1}catch(e){}
 const nx=RK_FR[lv+1],cc=rkCd('collab',6),has=typeof stCollabStart==='function',o=[];
 o.push({t:LL('☕ Kahvit Riekon kanssa','☕ Coffee with Riekko'),sub:rkCd('coffee',1)?LL('Tällä viikolla jo juotu','Already had one this week'):LL('2 € · +3 ystävyys · +6 inspiraatiota (kerran viikossa)','2 € · +3 friendship · +6 inspiration (once a week)'),dis:!!rkCd('coffee',1)||S.money<2,fn:()=>{S.money-=2;w.rkc.coffee=S.week;rkAdd(3);S.insp=cl(S.insp+6);save();
  swSay(rnd([LL('Istutte kassatiskin taakse kahville. Riekko selittää, että kahvi on ainoa hallitus, jota hän tunnustaa. Kuppi on halkeillut, mutta kuuma.','You sit down behind the till for coffee. Riekko explains that coffee is the only government he recognises. The cup is cracked, but hot.'),LL('Kahvit kuumina. Riekko kertoo sävelletystä pesukoneen linkouksesta, jonka kaiku kuulemma muistuttaa tulevaisuutta. +6 inspiraatiota.','Hot coffee. Riekko tells you about a composed washing-machine spin cycle whose echo supposedly resembles the future. +6 inspiration.')])+LL('<br><small>Ystävyys +3, +6 inspiraatiota.</small>','<br><small>Friendship +3, +6 inspiration.</small>'),re)}});
 o.push({t:LL('🍺 Kalja Riekon kanssa','🍺 Beer with Riekko'),sub:rkCd('beer',1)?LL('Tällä viikolla jo nautittu','Already had one this week'):w.beer<1?LL('Tarvitset repusta kaljan','You need a beer from your backpack'):LL('Repusta 1 kalja · +3 ystävyys','1 beer from your backpack · +3 friendship'),dis:!!rkCd('beer',1)||w.beer<1,fn:()=>{w.beer--;w.empties++;w.rkc.beer=S.week;rkAdd(3);S.insp=cl(S.insp+4);save();
  swSay(LL('Tölkit aukeavat yhtä aikaa, lähes tahdissa. Riekko nostaa omansa: "Vapaasti ja ilman keppiä." Juotte hiljaa. Hyvä hiljaisuus.<br><small>Ystävyys +3, +4 inspiraatiota.</small>','The cans open at the same time, almost in sync. Riekko raises his: "Free and no strings attached." You drink in silence. A good silence.<br><small>Friendship +3, +4 inspiration.</small>'),re)}});
 o.push({t:LL('🎧 Näytä outo biisi','🎧 Play a weird track'),sub:rkCd('show',2)?LL('Hän kuuntelee vielä edellistä – ','He\'s still listening to the last one – ')+rkCd('show',2)+LL(' vk',' wk'):S.tracks.length?LL('Outoimmat biisit tekevät vaikutuksen','The weirdest tracks impress him'):LL('Tee ensin biisi','Make a track first'),dis:!!rkCd('show',2)||!S.tracks.length,fn:()=>{
  const wd=S.tracks.reduce((m,t)=>Math.max(m,+t.w||0),0),pt=wd>=70?6:wd>=40?4:2;w.rkc.show=S.week;rkAdd(pt);save();
  swSay((wd>=70?LL('RRRiekko riisuu kuulokkeet, mikä ei ole tapahtunut sitten vuoden 2009. "Tää kuulostaa siltä kuin pesukone olisi eronnut ja löytänyt rakkauden." Se on paras kehu, minkä olet kuullut.','RRRiekko takes off his headphones, which hasn\'t happened since 2009. "This sounds like a washing machine that broke up and found love." It\'s the best compliment you\'ve ever heard.'):wd>=40?LL('Riekko kuuntelee silmät kiinni ja sanoo: "Sopivasti vinossa. Ei liikaa, ei liian vähän. Rehellistä vinoa."','Riekko listens with his eyes closed and says: "Pleasantly skewed. Not too much, not too little. Honest skew."'):LL('Riekko kuuntelee kohteliaasti. "Tämä on… hyvin tavallinen. Mutta tavallisuuskin voi olla anarkiaa, jos sen tekee väärästä syystä."','Riekko listens politely. "This is… very ordinary. But ordinariness can be anarchy too, if you do it for the wrong reason."'))+LL('<br><small>Ystävyys +','<br><small>Friendship +')+pt+'.</small>',re)}});
 o.push({t:LL('🥗 Tarjoa kasvislounas','🥗 Treat him to a veggie lunch'),sub:rkCd('lunch',1)?LL('Tällä viikolla jo syöty','Already eaten this week'):LL('5 € · +4 ystävyys · Riekko on kasvissyöjä, mutta ei välitä mitä SINÄ syöt','5 € · +4 friendship · Riekko is a vegetarian, but doesn\'t care what YOU eat'),dis:!!rkCd('lunch',1)||S.money<5,fn:()=>{S.money-=5;w.rkc.lunch=S.week;rkAdd(4);S.energy=cl(S.energy+4);save();
  swSay(LL('Kaksi kasvislautasta, kolme kastiketta ja yksi väittely siitä, onko tofu rytmi vai sävel. Naapuripöydässä joku puree pihviä. Riekko katsoo sitä samalla ilmeellä kuin sadetta. "Syököön. Minä en syö eläimiä, mutta en ole kenenkään lautasen poliisi."<br><small>Ystävyys +4, +4 energiaa.</small>','Two veggie plates, three sauces and one debate about whether tofu is a rhythm or a pitch. At the next table somebody bites into a steak. Riekko looks at it the way he looks at rain. "Let them. I don\'t eat animals, but I\'m not the police of anybody\'s plate."<br><small>Friendship +4, +4 energy.</small>'),re)}});
 o.push({t:LL('📢 Kysy huhuja','📢 Ask for rumours'),sub:w.rkc.rumW===S.week?LL('Hän kertoi jo tämän viikon huhun','He already told you this week\'s rumour'):LL('Viikon huhu – joskus oikea keikkavinkki','Rumour of the week – sometimes a real gig tip'),fn:()=>{const r=swRumour();if(!r.again)rkAdd(1,'huhu');save();swSay(r.t+(r.gig?LL('<br><small>Uusi keikkatarjous lisättiin kalenteriin.</small>','<br><small>A new gig offer was added to your calendar.</small>'):'')+(r.again?LL('<br><small>(Sama huhu kuin aiemmin tällä viikolla.)</small>','<br><small>(Same rumour as earlier this week.)</small>'):''),re)}});
 o.push({t:LL('🎛️ Tee kollabo Riekon kanssa','🎛️ Do a collab with Riekko'),sub:lv<3?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+RK_FRN[3]+' ('+RK_FR[3]+')':cc?LL('Riekko toipuu edellisestä – ','Riekko is still recovering from the last one – ')+cc+LL(' vk',' wk'):has?LL('Yhteinen biisi studiossa','A joint track in the studio'):LL('Yhteisstudio on tulossa','The joint studio is coming'),dis:lv<3||!!cc,fn:swCollab});
 o.push({t:'🪈 Chillum',sub:lv<2?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+RK_FRN[2]+' ('+RK_FR[2]+')':b.chillum?LL('Sinulla on jo chillum','You already have a chillum'):lv>=4?LL('Riekko antaa sen lahjaksi','Riekko gives it as a gift'):'25 €',dis:lv<2||b.chillum>0||(lv<4&&S.money<25),fn:swChillum});
 o.push(rkArcOpt(re));
 o.push({t:LL('Takaisin','Back'),fn:bk});
 openDlg({title:'🧔 Jacob ”RRRiekko” Riekko',text:(first?LL('Kassalla ei ole ketään. Sitten tiskin alta nousee parta, sen perässä pitkä tukka ja viimeisenä mies, jolla on kuulokkeet korvilla ja kaapelin pää hampaissa. "Kassakone ei hurissut tarpeeksi", hän sanoo. "Nyt hurisee." Hän piippaa ostoksesi rytmissä, jossa on seitsemän iskua ja yksi mielipide.<br><br>"Jacob Riekko. <b>Jacob ”RRRiekko” Riekko</b>, jos kirjoitat sen seinään. Valtio kirjoittaa sen yhdellä ärrällä, ja siitä me emme ole samaa mieltä."<br><br>Silloin tajuat, kenen levyn takia veit kerran soittimesi huoltoon. Soittimessa ei ollut mitään vikaa.<br><br>','There is nobody at the till. Then a beard rises from under the counter, long hair after it, and finally a man with headphones on and the end of a cable between his teeth. "The cash register did not hum enough," he says. "Now it does." He beeps your groceries through in a rhythm with seven beats and one opinion.<br><br>"Jacob Riekko. <b>Jacob ”RRRiekko” Riekko</b>, if you write it on a wall. The state spells it with one R, and on that we disagree."<br><br>That is when you realise whose record once made you take your player in for repairs. There was nothing wrong with the player.<br><br>'):LL('Riekko nostaa katseensa kuulokkeiden alta. ','Riekko looks up from under his headphones. ')+(first?'':rkGreet()))+
  LL('<small>Ystävyys: ','<small>Friendship: ')+RK_FRN[lv]+' ('+w.rk+(nx?'/'+nx:'')+')</small>',opts:o})}
function swCollab(){if(typeof stCollabStart==='function'){try{stCollabStart('riekko')}catch(e){console.error('collab',e)}return}
 swSay(LL('Riekko kaivaa taskustaan nauhurin ja virnistää: "Kollabostudio on tulossa. Pidä kahvi lämpimänä, minä keksin siihen aikaan jo viisi biisiä."','Riekko pulls a tape recorder out of his pocket and grins: "The collab studio is coming. Keep the coffee warm, by then I\'ll have come up with five tracks."'),()=>swRiekko())}
function swChillum(){const w=siwaS(),b=siwaBag(),lv=rkLv();if(b.chillum>0||lv<2)return;
 if(lv<4){if(S.money<25)return;S.money-=25}b.chillum=1;save();
 swSay(lv>=4?LL('Riekko kaivaa laatikon ja ojentaa kauniin, käsintaotun chillumin: "Anarkistiveljelle. En vahdi, mihin sitä käytät – kunhan ilmanlaatu pysyy puiden tasolla." (Ei käyttöohjeita. Tämä on tarina.)','Riekko digs out a box and hands you a beautiful, handcrafted chillum: "For an anarchist brother. I don\'t police what you use it for – as long as the air quality stays at tree level." (No instructions for use. This is a story.)'):LL('Riekko kaivaa laatikon, lukee kolme vanhaa chillumia kuin kirjaa ja valitsee sinulle sopivan: "Siinä on luonnetta. Kaksikymmentäviisi euroa ja lupaus, ettet käytä sitä tyhmästi." (Ei käyttöohjeita. Tämä on tarina.)','Riekko digs out a box, reads three old chillums like a book and picks one that suits you: "This one has character. Twenty-five euros and a promise not to use it stupidly." (No instructions for use. This is a story.)'),()=>swRiekko())}
// kollabo valmis: studio lähettää emit('collab',{who,track})
on('collab',a=>{if(!S||!a||a.who!=='riekko')return;const w=siwaS();w.rkc.collab=S.week;w.st.collabs++;rkAdd(10);
 const f=typeof caFans==='function'?(+caFans(Math.round(40+Math.sqrt(Math.max(0,S.fans))*5))||0):0,nm=a.track&&a.track.name?'"'+a.track.name+'"':LL('biisi','track');
 const m=LL('RRRiekon kanssa tehty ','The ')+nm+LL(' julkaistiin. Riekko nimesi sen "kollektiiviseksi tekijyydeksi" ja liitti masteriin kolme minuuttia kahvinkeittimen ääntä. Skene kutsuu sitä taiteeksi, kahvinkeitin ei kommentoi. Ystävyys +10',' made with RRRiekko was released. Riekko called it "collective authorship" and added three minutes of coffee machine noise to the master. The scene calls it art, the coffee machine has no comment. Friendship +10')+(f>0?', +'+f+LL(' fania',' fans'):'')+'.';
 log('good',m);if(typeof caQ==='function')caQ(LL('🧔 Kollabo RRR','🧔 Collab RRR'),esc(m));save()});

// ---------- Lampi: kalastus (SCREENS.fish) ja nuotio ----------
let swFS=null; // {c,max,ph:'idle'|'wait'|'bite'|'reel'|'res',t,wait,bw,big,got,boot,msg,win,bob, K77: out:'fish'|'boot'|'miss'|'early'|'snap'|'slack', fi (lajin nro), hk, d, ten, run, rt, res[]}
// K77: nykäisyn jälkeen väsytetään (ph 'reel'): napautus kelaa ja kiristää siimaa. Saalis arvotaan nykäisyssä. Kuva: proto3d/fish.js.
function swFishRes(out,msg){emit('kala',out);const T=swFS;T.ph='res';T.t=0;T.out=out;T.msg=msg;(T.res||(T.res=[])).push(out==='fish'?(T.big?2:1):out==='boot'?-1:0)}
function swFishLand(){const T=swFS,h=T.hk||{};T.hk=null;
 if(h.boot){T.boot++;swFishRes('boot',LL('Saapas. Se on hyvä saapas, mutta ei kala.','A boot. It\'s a good boot, but not a fish.'))}
 else{T.got+=T.big?2:1;swFishRes('fish',(T.big?LL('ISO KALA! (+2) ','BIG FISH! (+2) '):'')+SW_FISH[T.fi]);fx13('splash',T.big?1.2:1)}}
function swReelTap(){const T=swFS;if(T.t<.25)return;const r=T.run>0;T.d-=r?.03:T.hk.boot?.13:.10;T.ten+=(r?.40:.20)*(T.big?1.1:1);T.tap=T.t;
 if(T.ten>=1){T.hk=null;fx13('splash',.8);swFishRes('snap',LL('Siima napsahti! Kala vilkutti pyrstöllään.','The line snapped! The fish waved with its tail.'))}
 else if(T.d<=0)swFishLand()}
function swReelUpd(dt){const T=swFS,b=T.hk.boot;T.ten=Math.max(0,T.ten-dt*.5);
 if(T.run>0){T.run-=dt;T.d+=dt*(T.big?.16:.11);if(T.run<=0)T.msg=LL('Nyt väsyy! Kelaa rauhassa.','It\'s getting tired! Reel gently.')}
 else{T.d+=dt*(b?.01:.03);if(!b&&(T.rt-=dt)<=0){T.run=R(.7,1.2);T.rt=R(1.7,2.8);T.msg=LL('Se ryntää! Odota hetki, anna siiman juosta.','It\'s running! Wait a moment, let the line go.');fx13('splash',.5)}}
 if(T.d>=1.4){T.hk=null;swFishRes('slack',LL('Siima löystyi, ja kala livahti ruovikkoon.','The line went slack and the fish slipped into the reeds.'))}
 else if(T.t>30)swFishLand()}
const SW_FISH=[LL('Ahven! Kyljessä on tahdistettu raita.','Perch! It has a beat-synced stripe on its side.'),LL('Lahna! Se katsoo sinua kuin kysyisi biisin nimeä.','Bream! It looks at you as if asking the name of your track.'),LL('Hauki! Hampaita kuin hi-hattipinossa.','Pike! Teeth like a stack of hi-hats.'),LL('Särki! Pieni mutta ylpeä.','Roach! Small but proud.'),LL('Kiiski! Selkäevässä on piikkejä kuin teknobiitin aksenteissa.','Ruffe! Spikes on its dorsal fin like the accents in a techno beat.')];
function swFishStart(){const b=siwaBag();void b;swFS={c:0,max:5,ph:'idle',t:0,wait:0,bw:1,big:0,got:0,boot:0,msg:LL('Paina E tai napauta: heitä siima','Press E or tap: cast the line'),win:(typeof caSeason==='function'?caSeason():0)===3,bob:0};setScreen('fish')}
function swFishEnd(){const T=swFS;if(!T)return;swFS=null;const b=siwaBag(),w=siwaS();b.kala+=T.got;w.st.fish+=T.got;
 const cast=T.c>0;setScreen('world');
 if(!cast){return}
 S.energy=cl(S.energy-8);S.insp=cl(S.insp+8);try{caStress(-8)}catch(e){}
 log(T.got?'good':'',LL('Kalareissu lammella: ','Fishing trip at the pond: ')+T.got+LL(' kalaa',' fish')+(T.boot?LL(' ja ',' and ')+T.boot+LL(' saapas',' boot'):'')+'.');
 emit('fish',{n:T.got,boot:T.boot});save();nextWeek();
 if(!dlg)openDlg({title:LL('🎣 Kalareissu päättyi','🎣 Fishing trip over'),text:(T.got?LL('Kassissa on <b>','Your bag holds <b>')+T.got+LL('</b> kalaa. Nuotiolla ne voi grillata (energiaa), omilla bileillä tarjota vieraille tai antaa Liekki Latelle. Mohikaanille ei kannata. Ei missään nimessä.','</b> fish. You can grill them at the campfire (energy), serve them to guests at your own party, or give them to Liekki Late. Not to Mohikaani. Absolutely not.'):LL('Kalaa ei tullut, mutta lampi oli kaunis ja hiljainen. Se riittää.','No fish, but the pond was pretty and quiet. That\'s enough.'))+(T.boot?LL('<br>Saapas oli ihan hyvä, mutta vasen. ','<br>The boot was quite good, but a left one. '):'')+LL('<br><small>Viikko kului · −8 energiaa · +8 inspiraatiota · uupumus laskee.</small>','<br><small>A week passed · −8 energy · +8 inspiration · exhaustion drops.</small>'),opts:[CLOSE]})}
function swFishCast(){const T=swFS;if(!T)return;
 if(T.ph==='idle'){T.c++;T.ph='wait';T.t=0;T.wait=R(1.3,4);T.msg=LL('Odotetaan… älä paina vielä','Waiting… don\'t press yet')}
 else if(T.ph==='wait')swFishRes('early',LL('Liian aikaisin! Kala säikähti ja lähti ilmoittamaan muille.','Too early! The fish got spooked and went to tell the others.'))
 else if(T.ph==='reel')swReelTap()
 else if(T.ph==='bite'){T.hk={boot:Math.random()<.12};T.fi=Math.min(SW_FISH.length-1,Math.floor(Math.random()*SW_FISH.length));if(T.hk.boot)T.big=0;
  T.ph='reel';T.t=0;T.d=1;T.ten=.2;T.run=0;T.rt=R(1.3,2.3);T.tap=-1;T.msg=LL('Tärppi! Kelaa napauttamalla, mutta älä katko siimaa.','Hooked! Tap to reel in, but don\'t snap the line.');try{woBlip()}catch(e){}}
 else if(T.ph==='res'&&T.t>(T.out==='fish'?1.1:.5))swFishNext()}
function swFishNext(){const T=swFS;if(!T)return;if(T.c>=T.max)swFishEnd();else{T.ph='idle';T.t=0;T.msg=LL('Paina E tai napauta: heitä siima uudelleen','Press E or tap: cast the line again')}}
SCREENS.fish={help:LL('Kalastus: E / välilyönti / napautus heittää siiman ja nykäisee, kun koho vajoaa · Esc lopettaa','Fishing: E / space / tap casts the line and jerks it when the float sinks · Esc quits'),
 upd(dt){const T=swFS;if(!T){setScreen('world');return}dt=Math.min(dt,.1);T.t+=dt;T.bob+=dt;
  if(T.ph==='wait'&&T.t>=T.wait){T.ph='bite';T.t=0;T.big=Math.random()<.25?1:0;T.bw=T.big?.85:1.3;T.msg=LL('Nyt! Nykäise!','Now! Jerk it!');fx13('splash',.7);try{woBlip()}catch(e){}} // K13: puraisuikkuna hieman leveämmäksi (mobiili)
  else if(T.ph==='bite'&&T.t>=T.bw)swFishRes('miss',LL('Kala vei syötin ja nauroi.','The fish took the bait and laughed.'))
  else if(T.ph==='reel')swReelUpd(dt)
  else if(T.ph==='res'&&T.t>=(T.out==='fish'||T.out==='boot'?3.2:2))swFishNext()},
 draw(){b3Ei()},
 key(k,e){if(k==='Escape'){swFishEnd();return true}return !!(e&&e.repeat&&(k==='e'||k===' '||k==='Enter'))}, // pohjassa pidetty näppäin ei kelaa
 // mobiili: ✕-nappi lopettaa kalareissun (Esc ei ole puhelimessa)
 interact(){swFishCast()},pointer(x,y){if(mbxHit(x,y)){swFishEnd();return}swFishCast()}};
function swLampi(msg){const b=siwaBag(),se=typeof caSeason==='function'?caSeason():0;
 openDlg({title:ic14('fishing','🎣')+' '+LL('Metsälampi','Forest pond'),text:(msg?'<b>'+msg+'</b><br>':'')+(se===3?LL('Lampi on jäässä. Pilkkireiän ympärillä on kolme kaatunutta kalatuolia ja yksi hiljainen kuikka.','The pond is frozen. Around the ice-fishing hole sit three tipped-over fishing stools and one silent loon.'):LL('Lampi on peilityyni. Laiturilla roikkuu vanha siima, ja ruokojen takana tuntuu odottavan jokin iso.','The pond is mirror-still. An old line hangs on the pier, and something big seems to be lurking behind the reeds.'))+LL('<br><small>Repussa: 🐟 ','<br><small>In your backpack: 🐟 ')+b.kala+LL(' kalaa · 🥧 ',' fish · 🥧 ')+b.piirakka+LL(' piirakkaa</small>',' pies</small>'),opts:[
  {t:'🎣 '+(se===3?LL('Pilkkimään','Go ice fishing'):LL('Kalastamaan','Go fishing')),sub:LL('Viikko · −8 energiaa · viisi heittoa: nykäise (E / napautus), kun koho vajoaa','A week · −8 energy · five casts: jerk (E / tap) when the float sinks'),dis:S.energy<8,fn:swFishStart},
  {t:LL('🔥 Grillaa kala nuotiolla','🔥 Grill a fish at the campfire'),sub:b.kala<1?LL('Ei kalaa repussa','No fish in your backpack'):LL('1 kala · +14 energiaa · ei vie aikaa','1 fish · +14 energy · takes no time'),dis:b.kala<1||S.energy>=100,fn:()=>{b.kala--;S.energy=cl(S.energy+14);siwaS().st.grill++;fx13('fire');save();swLampi(LL('Kala sihisee nuotiolla ja tuoksuu kesältä. +14 energiaa.','The fish sizzles at the campfire and smells like summer. +14 energy.'))}},
  {t:LL('🥧 Lämmitä kasvispiirakka nuotiolla','🥧 Warm a veggie pie at the campfire'),sub:b.piirakka<1?LL('Ei piirakkaa repussa (Siwa2000)','No pie in your backpack (Siwa2000)'):LL('1 piirakka · +20 energiaa','1 pie · +20 energy'),dis:b.piirakka<1||S.energy>=100,fn:()=>{b.piirakka--;S.energy=cl(S.energy+20);fx13('fire');save();swLampi(LL('Riekon piirakka kuumana nuotiolla. Anarkia maistuu hyvältä. +20 energiaa.','Riekko\'s pie hot at the campfire. Anarchy tastes good. +20 energy.'))}},
  CLOSE]})}
CA_MENU.lampi=function(){fx14('splashS','splash',.45);swLampi()};
// omat bileet: kala tarjoiluna (3 kalaa → fiilis +8)
{const _sp=startParty;window.startParty=function(mode){const r=_sp.apply(this,arguments);
 try{if(mode==='own'&&P&&P.mode==='own'&&S){const b=siwaBag();if(b.kala>=3){b.kala-=3;P.fiilis=cl((+P.fiilis||0)+8);P.fishFood=1;siwaS().st.catering++;log('good',LL('🐟 Tarjosit lammen kalaa omilla bileillä. Vieraat kehuvat grillimestaria. Fiilis +8.','🐟 You served pond fish at your own party. The guests rave about the grill master. Vibe +8.'))}}}catch(e){console.error('siwa startParty',e)}
 return r}}
// saavutukset
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'sw_rk',e:'🧔',n:LL('Riekon kaveri','Riekko\'s buddy'),d:LL('Ystävysty Jacob ”RRRiekko” Riekon kanssa (taso Kaveri).','Befriend Jacob ”RRRiekko” Riekko (level Buddy).'),t:'s',c:()=>(S.siwa?.rk||0)>=RK_FR[2]},
 {id:'sw_kala',e:'🐟',n:LL('Ensimmäinen kala','First fish'),d:LL('Narraa ensimmäinen kala metsälammesta.','Land your first fish from the forest pond.'),t:'s',c:()=>(S.siwa?.st?.fish||0)>=1},
 {id:'sw_kollabo',e:'🎛️',n:LL('Kollabo RRR','Collab RRR'),d:LL('Julkaise yhteinen biisi Riekon kanssa.','Release a joint track with Riekko.'),t:'s',c:()=>(S.siwa?.st?.collabs||0)>=1},
 {id:'sw_tarjous',e:'🏷️',n:LL('Tarjousmetsästäjä','Deal hunter'),d:LL('Käytä Siwa2000:n viikkotarjouksia viisi kertaa.','Use Siwa2000\'s weekly deals five times.'),t:'s',c:()=>(S.siwa?.st?.deals||0)>=5},
 {id:'k14f_lahja',e:'🎁',n:LL('Metsän lahjakassi','The forest gift bag'),d:LL('Osta Siwasta lahja Jörön perheelle.','Buy a gift for Jörö\'s family from Siwa2000.'),t:'s',c:()=>(S.siwa?.st?.jrg||0)>=1},
 {id:'sw_chill',e:'🔥',n:LL('Mohikaanin kunnioitus','Mohikaani\'s respect'),d:LL('Polta Mullet Mohikaanin kanssa tupakka ja pihka chillumista; savu nousee männynlatvoihin.','Smoke tobacco and resin from a chillum with Mullet Mohikaani; the smoke rises to the pine tops.'),t:'s',c:()=>(S.hm?.mm?.ritual||0)>=1}]);
addCss('.sw-off{background:#10264a;border:1px solid #2b5fb5;border-radius:6px;padding:4px 8px;margin:0 0 6px;font-size:13px;color:#cfe8ff}');

// ============ K12: pelaajan hahmo, Riekon muisti ja levyprojekti "Pesukone eroaa" ============
// Pelaajan hahmon funktiot (K12-A) ovat suojattuja: ilman hahmoa repliikit pysyvät entisellään.
const swPcHas=()=>{try{return typeof pcHas==='function'&&!!pcHas()}catch(e){return false}};
const swPcN=()=>{try{return swPcHas()&&typeof pcCall==='function'?String(pcCall()||''):''}catch(e){return''}};
const swPcA=()=>{try{return swPcHas()&&typeof pcArtist==='function'?String(pcArtist()||''):''}catch(e){return''}};
// Uusia Riekon huhuja ja huomioita (m = vaadittu ystävyys)
RK_LORE.push(
 {m:5,t:LL('"Tämä kauppa on auki aina, paitsi silloin kun en ole paikalla. Silloinkin se on auki, mutta hiljaa."','"This shop is always open, except when I\'m not here. Even then it\'s open, just quietly."')},
 {m:12,t:LL('"Kari Pihvin toimittaja pyysi minulta mainoslausetta. Ehdotin: älä juo tätä kolmea viikkoa putkeen. He eivät käyttäneet sitä."','"The Kari Pihvi supplier asked me for an ad slogan. I suggested: don\'t drink this three weeks in a row. They didn\'t use it."')},
 {m:18,t:LL('"Pantti on ainoa vero, jonka maksan mielelläni. Se palaa takaisin, ja siitä saa kolikon."','"The deposit is the only tax I pay gladly. It comes back, and you get a coin for it."')},
 {m:28,t:LL('"Pesukoneen linkous on 1200 kierrosta minuutissa eli 20 hertsiä. Se on subbasso, jonka kaikki kuulevat mutta kukaan ei tunnista."','"A washing machine spin cycle is 1200 rpm, which is 20 hertz. A sub bass that everybody hears and nobody recognises."')},
 {m:45,t:LL('"Kun kaupassa on hiljaista, kuuntelen, miten jääkaapit sointuvat. Kaljakaappi on E. Pakastin on melkein F. Se on pieni dissonanssi, jonka kanssa olen oppinut elämään."','"When the shop is quiet I listen to how the fridges harmonise. The beer fridge is an E. The freezer is almost an F. It\'s a small dissonance I\'ve learned to live with."')},
 {m:50,t:LL('"Faija sanoi kerran, että hyvä biisi on sellainen, jonka voi unohtaa ja löytää uudelleen. Olen unohtanut kaksikymmentä omaa biisiäni. Löydän niitä edelleen."','"Faija once said a good track is one you can forget and find again. I\'ve forgotten twenty of my own tracks. I\'m still finding them."')});
SW_RUM.push(LL('"Eilen joku kysyi, onko Kari Pihvi kahvi vai lupaus. Sanoin, että molempia, mutta lupaus erääntyy ensin."','"Yesterday somebody asked if Kari Pihvi is coffee or a promise. I said both, but the promise expires first."'),
 LL('"Kaljakaappi hurisee E:tä. Olen kuullut sen niin kauan, että se on alkanut tuntua kotimaalta."','"The beer fridge hums an E. I\'ve heard it so long it\'s started to feel like a homeland."'),
 LL('"Tarjouskartonki oli ennen banaanilaatikko. Nyt se on perintö."','"The deal cardboard used to be a banana box. Now it\'s an heirloom."'));
// Hahmoon liittyvä huhu (viikon mukaan deterministinen, ettei teksti vaihdu kesken kaupankäynnin)
function rkRumPc(w){const N=swPcN(),A=swPcA();if(!N||(S.week+w.rk)%4!==0)return'';const i=(S.week>>2)%3;
 return[LL('Riekko mutisee tiskin takaa: "'+N+' – siitä puhutaan. Kukaan ei tiedä, mitä. Se on hyvä merkki."','Riekko mutters from behind the counter: "'+N+' – people are talking about that one. Nobody knows what. That\'s a good sign."'),
  LL('"Joku kysyi, onko '+A+' yksi ihminen vai kollektiivi. Sanoin kollektiivi. Yksi ihminen, monta mielipidettä."','"Somebody asked whether '+A+' is one person or a collective. I said collective. One person, many opinions."'),
  LL('"Jos '+A+' tulee joskus tähän kauppaan julisteen kanssa, ilmoitustaulu on tuolla. Se on ainoa media, jonka tunnustan."','"If '+A+' ever comes into this shop with a poster, the notice board is over there. It\'s the only media I recognise."')][i]}
// Riekon tervehdys: muistaa tauot, krapulan ja valmiin levyn (viikon mukaan deterministinen)
function rkGreet(){const w=siwaS(),c=w.rkc,N=esc(swPcN()),gap=c.lastV==null?0:S.week-c.lastV,pick=(S.week+w.rk)%3;c.lastV=S.week;let crash=false;try{crash=swCrashOn()}catch(e){}
 if(gap>=8)return LL('"'+(N?N+'. ':'')+gap+' viikkoa. Pesukone ehti linkoutua kolmesti."','"'+(N?N+'. ':'')+gap+' weeks. The washing machine had time to spin three times."');
 if(crash&&pick!==1)return LL('Hän vilkaisee silmiäsi. "Kari Pihvi, vai? Vettä. Ei kahvia. Olen ollut siellä."','He glances at your eyes. "Kari Pihvi, was it? Water. Not coffee. I\'ve been there."');
 if(w.arc.s>=4&&pick===0)return LL('"'+(N?N+', ':'')+'Pesukone eroaa soi taas aamulla. Kaksi asiakasta kysyi, kuka tekee. Sanoin: kollektiivi."','"'+(N?N+', ':'')+'Pesukone eroaa was on again this morning. Two customers asked who made it. I said: a collective."');
 if(N&&pick===0)return'"'+(N)+'." '+LL('Hän nyökkää kuin vahvistaisi tilauksen.','He nods as if confirming an order.');
 return''}
// Levyprojekti: neljä lukua. s0 esittely, s1 lupaus (ei Kari Pihviä), s2 lupauksen tulos, s3 miksaus, s4 valmis.
const rkNeed=()=>siwaS().arc.f>=2?1:2;
function rkArcOpt(re){const w=siwaS(),a=w.arc,lv=rkLv(),wk=S.week,T=(S.tracks||[]).length;let sub='',dis=false;
 if(a.s===0){dis=lv<1;sub=dis?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+RK_FRN[1]+' ('+RK_FR[1]+')':LL('Riekolla on jotain näytettävää','Riekko has something to show you')}
 else if(a.s===1){dis=lv<2||wk<a.w+1;sub=lv<2?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+RK_FRN[2]+' ('+RK_FR[2]+')':wk<a.w+1?LL('Riekko miettii vielä','Riekko is still thinking'):LL('Riekko haluaa puhua','Riekko wants to talk')}
 else if(a.s===2){dis=wk<a.pw+rkNeed();sub=dis?LL('Lupaus voimassa: ei Kari Pihviä, tarkistus viikolla ','Pledge active: no Kari Pihvi, check-in in week ')+(a.pw+rkNeed()):LL('Riekko odottaa tulosta','Riekko is waiting for the result')}
 else if(a.s===3){dis=lv<3||T<2||wk<a.w+1;sub=lv<3?LL('Aukeaa ystävyydellä: ','Unlocks at friendship: ')+RK_FRN[3]+' ('+RK_FR[3]+')':T<2?LL('Tarvitset vähintään 2 biisiä','You need at least 2 tracks'):wk<a.w+1?LL('Riekko viimeistelee B-puolta','Riekko is polishing the B-side'):LL('Riekko tarvitsee korvasi · energia −8','Riekko needs your ears · energy −8')}
 else{dis=!!rkCd('rec',1);sub=dis?LL('Kuuntelit jo tällä viikolla','Listened already this week'):LL('Kuuntele levy · kerran viikossa','Listen to the record · once a week')}
 return{t:LL('📖 Riekon levyprojekti','📖 Riekko\'s record project'),sub,dis,fn:()=>rkArc(re)}}
function rkArcSay(t,sm,re,adv){const w=siwaS(),a=w.arc;if(adv){a.s=adv;a.w=S.week}save();emit('siwaArc',{s:a.s});openDlg({title:'🧔 Riekko',text:t+(sm?'<br><small>'+sm+'</small>':''),opts:[{t:LL('Jatka','Continue'),fn:re}]})}
function rkArc(re){const w=siwaS(),a=w.arc,lv=rkLv(),wk=S.week;
 if(a.s===0&&lv>=1)return openDlg({title:LL('🧔 Pesukone eroaa','🧔 Pesukone eroaa'),text:LL('Riekko soittaa sinulle äänitteen: pesukoneen linkous, jonka päälle hän on laulanut yhden sävelen, hyvin hitaasti. "Tämä on levyni ensimmäinen kappale. Levyn nimi on <i>Pesukone eroaa</i>." Hän katsoo sinua kuin odottaisi tuomiota.','Riekko plays you a recording: a washing machine spin cycle with a single note sung over it, very slowly. "This is the first track of my record. The record is called <i>Pesukone eroaa</i>." He looks at you as if waiting for a verdict.'),opts:[
  {t:LL('🎧 Kuuntele kunnolla, silmät kiinni','🎧 Listen properly, eyes closed'),fn:()=>{rkAdd(2);S.insp=cl(S.insp+5);a.n|=1;rkArcSay(LL('Linkous nousee, ja sävel kelluu sen päällä kuin lapsi vedessä. Kun avaat silmät, Riekko katsoo ikkunaan. "Se kuuluu kenelle tahansa, joka on joskus odottanut pyykkiä. Kiitos."','The spin rises, and the note floats on top like a child in water. When you open your eyes, Riekko is looking out the window. "It belongs to anyone who has ever waited for laundry. Thanks."'),LL('Ystävyys +2, inspiraatio +5.','Friendship +2, inspiration +5.'),re,1)}},
  {t:LL('👏 Kehu vähän liikaa','👏 Praise it a little too much'),fn:()=>{rkAdd(2);S.insp=cl(S.insp+5);rkArcSay(LL('"Mestariteos", sanot. Riekko nostaa kulmaa. "Ei. Mutta kiitos. Ja pyydän sinua olemaan rehellinen, kun se on valmis." Hän naurahtaa, ja kuulokkeet heiluvat.','"A masterpiece," you say. Riekko raises an eyebrow. "No. But thanks. And I\'m asking you to be honest when it\'s finished." He chuckles, and the headphones wobble.'),LL('Ystävyys +2, inspiraatio +5.','Friendship +2, inspiration +5.'),re,1)}},{t:LL('Takaisin','Back'),fn:re}]});
 if(a.s===1&&lv>=2&&wk>=a.w+1){const need=rkNeed();return openDlg({title:LL('🧔 Lupaus','🧔 A pledge'),text:LL('Riekko istuu tiskin taakse ja puhuu hiljaa. "En saa sitä valmiiksi. Joka kerta, kun kappale on melkein valmis, ostan Kari Pihvin ja elän seuraavan viikon krapulassa. Sitten kappale on taas puoliksi." Hän katsoo hyllyllä olevia kahvipusseja. "Lupaa minulle: ei Kari Pihviä '+(need>1?'kahteen viikkoon':'viikkoon')+'. Minäkään en osta. Kumpikin vahtii toista."','Riekko sits down behind the till and speaks quietly. "I can\'t finish it. Every time a track is almost done, I buy a Kari Pihvi and live the next week hungover. Then the track is half-done again." He looks at the coffee bags on the shelf. "Promise me: no Kari Pihvi for '+(need>1?'two weeks':'a week')+'. I won\'t buy any either. We\'ll watch each other."')+(a.f>=2?LL('<br><small>Kevennys: koska aiemmat yritykset eivät onnistuneet, tällä kertaa riittää yksi viikko.</small>','<br><small>Easier terms: since the earlier attempts didn\'t work out, one week is enough this time.</small>'):''),opts:[
  {t:LL('🤝 Lupaan','🤝 I promise'),sub:need>1?LL('Ei Kari Pihviä kahteen viikkoon','No Kari Pihvi for two weeks'):LL('Ei Kari Pihviä viikkoon','No Kari Pihvi for a week'),fn:()=>{a.pw=S.week;rkAdd(2);rkArcSay(LL('Riekko ojentaa kätensä tiskin yli. Kädenpuristus on kuiva ja vakava. "'+(need>1?'Kaksi viikkoa':'Viikko')+'. Kahvia saa juoda, kunhan se ei ole sitä." Hän kääntää kuulokkeet päähän, ja ensimmäistä kertaa siinä on tyyni ilme.','Riekko reaches his hand over the counter. The handshake is dry and serious. "'+(need>1?'Two weeks':'One week')+'. You may drink coffee, as long as it isn\'t that one." He puts on his headphones, and for the first time his face is calm.'),LL('Riekko tarkistaa tilanteen viikolla '+(S.week+need)+'. Älä käytä Kari Pihviä siihen mennessä.','Riekko checks in on week '+(S.week+need)+'. Don\'t use Kari Pihvi until then.'),re,2)}},
  {t:LL('Ei nyt','Not now'),fn:re}]})}
 if(a.s===2&&wk>=a.pw+rkNeed()){const ok=(w.kpW|0)<=a.pw;
  if(ok){rkAdd(6);S.insp=cl(S.insp+8);try{caStress(-4)}catch(e){}S.energy=cl(S.energy+5);return rkArcSay(LL('Riekko odottaa sinua tiskillä silmät kirkkaina. "Ei yhtään Kari Pihviä. Miksasin B-puolen selvin päin, ja se kuulostaa pahalta, eli hyvältä." Hän ojentaa kahvin: tavallisen, ilman pihvietikettiä. Sen maku on yllättävän pitkä.','Riekko waits for you at the till, eyes clear. "Not a single Kari Pihvi. I mixed the B-side sober, and it sounds bad, which means good." He hands you a coffee: a normal one, without the Kari Pihvi label. The taste is surprisingly long.'),LL('Ystävyys +6, inspiraatio +8, uupumus −4, energia +5.','Friendship +6, inspiration +8, burnout −4, energy +5.')+hkLup(true),re,3)}
  a.f++;rkAdd(1);return rkArcSay(LL('Riekko katsoo sinua, sitten omaa kahvitölkkiään. "Molemmat epäonnistuttiin. Minä ostin kolme." Hän nauraa ja pyyhkii silmiään. "Yritetään uudestaan. Ilman kuvitelmia."','Riekko looks at you, then at his own coffee can. "We both failed. I bought three." He laughs and wipes his eyes. "Let\'s try again. No illusions."'),LL('Ystävyys +1. Voit yrittää uudestaan (kevyempi lupaus).','Friendship +1. You can try again (a lighter pledge).')+hkLup(false),re,1)}
 if(a.s===3&&lv>=3&&(S.tracks||[]).length>=2&&wk>=a.w+1)return openDlg({title:LL('🧔 Miksaus','🧔 The mix'),text:LL('Riekko ojentaa sinulle kuulokkeet. "B-puoli on valmis, mutta ei oikeasti valmis. En kuule enää, mikä on liikaa. Sinä kuulet." Hän pyytää sinua auttamaan viimeisessä miksauksessa.','Riekko hands you the headphones. "The B-side is done, but not really done. I can\'t hear what\'s too much any more. You can." He asks you to help with the final mix.'),opts:[
  {t:LL('🎚️ Auta miksauksessa','🎚️ Help with the mix'),sub:LL('Energia −8 · tuotantotaito +4','Energy −8 · production skill +4'),dis:S.energy<8,fn:()=>{S.energy=cl(S.energy-8);try{caXp('prod',4)}catch(e){}rkAdd(5);let f=0;try{f=caFans(4)||0}catch(e){}try{caRep(1)}catch(e){}
   log('good',LL('📖 Riekon levy "Pesukone eroaa" valmistui. Sinun korvasi mukana.','📖 Riekko\'s record "Pesukone eroaa" was finished. Your ears were part of it.'));
   rkArcSay(LL('Poistat kolme ääntä ja nostat yhtä. Riekko painaa play, ja koko Siwa kuuntelee: kassajonon mummo lopettaa laukun penkomisen kesken. "Pesukone eroaa" on valmis. Riekko painaa levyn ensimmäisen kopion käteesi. "Ei ole myynnissä. Tämä on sinun."'+(swPcA()?' Sisäkannen kiitoslistassa lukee: "kiitos: '+esc(swPcA())+'".':''),'You remove three sounds and raise one. Riekko presses play, and the whole shop listens: the granny in the checkout queue stops rummaging in her bag halfway. "Pesukone eroaa" is finished. Riekko presses the first copy of the record into your hand. "Not for sale. This one\'s yours."'+(swPcA()?' The inner sleeve\'s thank-you list reads: "thanks: '+esc(swPcA())+'".':'')),LL('Ystävyys +5, tuotantotaito +4, maine +1'+(f?', +'+f+' fania':'')+'.','Friendship +5, production skill +4, fame +1'+(f?', +'+f+' fans':'')+'.'),re,4)}},
  {t:LL('Ei nyt','Not now'),fn:re}]});
 if(a.s>=4&&!rkCd('rec',1)){w.rkc.rec=S.week;S.insp=cl(S.insp+3);try{caStress(-2)}catch(e){}return rkArcSay(rnd([LL('Riekko laittaa levyn soimaan kaupan kaiuttimiin. Kassajono hidastuu. Joku ostaa kolmannen tölkin vain, jotta saisi jäädä kuuntelemaan loppuun.','Riekko puts the record on the shop speakers. The checkout queue slows. Somebody buys a third can just to stay and hear the end.'),LL('A-puoli, kolmas kappale: linkous nousee, ja sinä huomaat nyökkääväsi sen tahtiin. Riekko ei sano mitään, mutta nostaa äänenvoimakkuutta yhden pykälän.','Side A, track three: the spin rises and you catch yourself nodding along. Riekko says nothing, but turns the volume up one notch.')]),LL('Inspiraatio +3, uupumus −2.','Inspiration +3, burnout −2.'),re)}
 re()}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k12_rkarc',e:'📖',n:LL('Pesukone eroaa','Pesukone eroaa'),d:LL('Auta Riekkoa saamaan levynsä valmiiksi.','Help Riekko finish his record.'),t:'s',c:()=>(S.siwa?.arc?.s|0)>=4},
 {id:'k12_rkpledge',e:'🤝',n:LL('Kahvilupaus','Coffee pledge'),d:LL('Pidä Riekolle annettu lupaus: ei Kari Pihviä.','Keep your pledge to Riekko: no Kari Pihvi.'),t:'s',c:()=>(S.siwa?.arc?.s|0)>=3}]);

// ---------- Kaljasessio ----------
function swTier(h){return h>=SW_TIER[2]?3:h>=SW_TIER[1]?2:h>=SW_TIER[0]?1:0}
function swMiss(h){if(h==null){if(!SW)return 0;h=SW.hum}return h<SW_MISS0?0:Math.min(SW_MISSMAX,(h-SW_MISS0)/65*SW_MISSMAX)}
function swOpen(){if(!S||screen!=='studio')return false;const w=siwaS();if(w.beer<1||(SW&&SW.can>0))return false;
 if(!SW)SW={hum:0,can:0,streak:0,grace:0,lh:0,kpT:0,tm:0,miss:0,note:'',noteT:0,ui:0,drunk:1};
 w.beer--;SW.can=R(SW_CAN[0],SW_CAN[1]);SW.streak++;SW.grace=0;SW.lh=0;SW.note=LL('🍺 Pshh! Tölkki auki.','🍺 Pshh! Can open.');SW.noteT=4;
 renderStudio();return true}
function swKP(){if(!S||screen!=='studio')return false;const ok=siwaUseKP('studio');if(ok){if(SW&&SW.hum<=0&&SW.can<=0&&SW.lh>0)SW.note=LL('☕ Hyvä kahvi, mutta laskuhumala ei lähde.','☕ Good coffee, but the comedown won\'t go away.');renderStudio();save()}return ok}
function swEnd(msg){if(!SW)return;SW=null;if(msg)log('',msg)}
function swPass(why){const sw=SW,w=siwaS();if(!sw)return;
 try{stop()}catch(e){}ST=newStudio();if(S)delete S.stDraft; // K15: nollattu studio ei saa palata vanhana luonnoksena uudelleenlatauksen jälkeen
 swEnd();w.st.passouts++;
 const h=why==='hum'?LL('Neljäs tölkki ja viides syntikkasoundi – maailma kallistui. Heräät studion lattialta kasvot näppäimistössä, ja luonnos on poissa. Ruudulla lukee vain "Tallennetaanko muutokset?", etkä ehtinyt vastata.','Fourth can and fifth synth sound – the world tilted. You wake up on the studio floor with your face in the keyboard, and the sketch is gone. The screen only says "Save changes?", and you didn\'t get to answer.'):
  LL('Laskuhumala iski kuin märkä pyyhe: kun viimeinenkin tölkki oli tyhjä, silmäluomet painuivat kiinni kesken basson. Heräät tuntien päästä lattialta, luonnos on kadonnut ja päässä kaikuu vielä basso.','The comedown hit like a wet towel: when the last can was empty too, your eyelids drooped mid-bassline. You wake up on the floor hours later, the sketch is gone and a bass still echoes in your head.');
 log('bad',LL('Sammuit studioon. Luonnos katosi, viikko kului ja −30 energiaa.','You passed out in the studio. The sketch was lost, a week passed and −30 energy.'));
 nextWeek();S.energy=cl(S.energy-30);save();
 const d={title:LL('💤 Sammuit studioon','💤 Passed out in the studio'),text:h+LL('<br><small>Biisiluonnos katosi · viikko kului · −30 energiaa</small>','<br><small>Track sketch lost · a week passed · −30 energy</small>'),opts:[{t:LL('Auts…','Ouch…')}]};
 try{setScreen('world')}catch(e){}
 if(!dlg)openDlg(d);else renderHud()}
function swTick(dt){if(!SW||!S||dlg||screen!=='studio')return;dt=Math.min(dt,.25);
 const f=SW.kpT>0?SW_KPF:1;if(SW.kpT>0)SW.kpT=Math.max(0,SW.kpT-dt);const e=dt*f;let rer=false;
 if(SW.noteT>0)SW.noteT-=dt;
 if(SW.can>0){SW.can-=e;SW.hum+=(.9+.35*(SW.streak-1))*e;
  if(SW.can<=0){SW.can=0;const w=siwaS();w.empties++;w.st.cans++;SW.grace=SW_GRACE;SW.note=LL('🍺 Tölkki tyhjä. Tyhjä pullo talteen.','🍺 Can empty. Empty saved for the deposit.');SW.noteT=4;rer=true}}
 else{SW.hum=Math.max(0,SW.hum-.25*e);
  if(SW.grace>0){SW.grace-=e;if(SW.grace<=0){SW.grace=0;SW.lh=SW_LH;SW.streak=0;rer=true}}
  else if(SW.lh>0){SW.lh-=e;if(SW.lh<=0)return swPass('lh')}}
 if(SW.hum>=100)return swPass('hum');
 const t=swTier(SW.hum);
 if(t>SW.tm){SW.tm=t;log('good',LL('🔓 Kalja avasi: ','🔓 Beer unlocked: ')+SW_TUN[t-1]+'.');SW.note=LL('🔓 Kalja avasi: ','🔓 Beer unlocked: ')+SW_TUN[t-1];SW.noteT=6;rer=true}
 if(rer){renderStudio();return}
 SW.ui+=dt;if(SW.ui>.2){SW.ui=0;swUi()}}
on('frame',dt=>{try{swTick(dt)}catch(e){console.error('siwa',e)}});
on('screen',s=>{if(s==='studio'&&SW)SW.ui=1});
on('load',()=>{SW=null});
// viikko vaihtuu muualla kuin studiossa → sessio päättyy; Kari Pihvin krapula iskee
on('week',()=>{if(!S)return;if(SW)swEnd(LL('Kaljailta jäi taakse viikon vaihtuessa.','The beer night was left behind as the week changed.'));
 if(swCrashOn()){const c=siwaCrash();S.energy=cl(Math.min(S.energy-Math.ceil(c.e/5),100-c.e));S.insp=cl(Math.min(S.insp,100-c.i));
  log('bad',LL('☕ Kari Pihvin krapula','☕ Kari Pihvi hangover')+(S.siwa.crash.lvl>=2?LL(' (kahvikierre)',' (coffee spiral)'):'')+LL(': energia ja inspiraatio jäävät alle ',': energy and inspiration stay under ')+(100-c.e)+'/'+(100-c.i)+LL(', bileissä fiilis −',', at parties vibe −')+c.f+'.')}});
HUD_STATS.push(()=>{if(!S||!swCrashOn())return null;const c=S.siwa.crash;return[LL('☕ Krapula','☕ Hangover'),'−'+siwaCrash().e+' · '+(c.until-S.week+1)+LL(' vk',' wk')]});

// ---------- Studion UI ----------
function swSt(){const sh=typeof MB!=='undefined'&&MB,w=siwaS();if(!SW)return(LL('Ei tölkkiä auki · 🍺 ','No can open · 🍺 '))+w.beer;
 let a=[LL('Humala ','Drunk ')+Math.round(SW.hum),SW.can>0?'🍺 '+Math.ceil(SW.can)+' s':'🍺 '+w.beer+LL(' jäljellä',' left')];
 if(SW.lh>0)a.push(LL('<span class="sw-warn">⚠ Laskuhumala! ','<span class="sw-warn">⚠ Comedown! ')+Math.ceil(SW.lh)+' s</span>');else if(SW.grace>0)a.push(sh?LL('Uusi?','New?'):LL('Avaa seuraava, tai laskuhumala alkaa','Open the next one, or the comedown starts'));
 if(SW.kpT>0)a.push(LL('⚡×1,6 ','⚡×1.6 ')+Math.ceil(SW.kpT)+' s');
 if(SW.noteT>0&&SW.note)a.push('<i>'+SW.note+'</i>');return a.join(' · ')}
function swBar(){const w=siwaS();if(!SW&&w.beer<1&&w.kp<1)return'';const sh=typeof MB!=='undefined'&&MB;
 return'<div class="sw-bar" id="sw-bar"><b>🍺</b><button onclick="swOpen()"'+(w.beer<1||(SW&&SW.can>0)?' disabled':'')+'>'+(sh?LL('Avaa kalja','Open beer'):LL('Avaa kalja','Open beer'))+' ('+w.beer+')</button>'+
  LL('<span class="sw-m" title="Humala"><i id="sw-hf" style="width:','<span class="sw-m" title="Drunk"><i id="sw-hf" style="width:')+siwaHum()+'%"></i></span><span id="sw-st">'+swSt()+'</span>'+
  (w.kp>0?'<button onclick="swKP()">☕ Kari Pihvi ('+w.kp+')</button>':'')+(SW&&w.water>0?LL('<button onclick="swWater()" title="Humala −','<button onclick="swWater()" title="Drunk −')+SW_P.waterCut+LL('">💧 Vesi (','">💧 Water (')+w.water+')</button>':'')+
  (SW&&SW.tm?LL('<div class="sw-un">🔓 Kalja avasi: ','<div class="sw-un">🔓 Beer unlocked: ')+SW_TUN.slice(0,SW.tm).join(' · ')+'</div>':'')+'</div>'}
function swUi(){try{const a=$('sw-st'),b=$('sw-hf');if(a)a.innerHTML=swSt();if(b&&b.style)b.style.width=siwaHum()+'%'}catch(e){}}
{const f=renderStudio;window.renderStudio=function(){const r=f.apply(this,arguments);try{const h=swBar();if(h){const p=$('panel');const b=stMob()&&p&&p.querySelector&&p.querySelector('.st-t-b');if(b)b.insertAdjacentHTML('afterbegin',h);else if(p&&p.insertAdjacentHTML)p.insertAdjacentHTML('afterbegin',h)}}catch(e){}return r};PANELS.studio=window.renderStudio}
// väliaikaiset avautumiset
{const f=stUnl;window.stUnl=function(q){if(f.apply(this,arguments))return true;if(!q||!SW||SW.tm<1||screen!=='studio')return false;
 const T=SW_TU[SW.tm-1];if(!T)return true;return(q.synth|0)<=T.synth&&(q.mon|0)<=T.mon&&(q.fx|0)<=T.fx&&(q.tr|0)<=T.tr}}
// julkaisu kesken session: biisi säilyttää kaiken, tilasto kirjataan
{const f=release;window.release=function(){if(SW&&S){siwaS().st.drunkRel++}return f.apply(this,arguments)}}
// huteja osumia: ruudukon solut
function swNb(el){const r=el.dataset.r,c=+el.dataset.i;let r2=r,c2=c;
 if(Math.random()<.5||typeof ROWS==='undefined'){c2=c+(Math.random()<.5?-1:1);if(c2<0)c2=c+1;if(c2>15)c2=c-1}
 else{const k=ROWS.findIndex(x=>x.id===r),n=ROWS[k+(Math.random()<.5?-1:1)];if(n&&n.sec===ROWS[k].sec&&stUnl(n.req)&&ST.p[n.id])r2=n.id;else c2=c<15?c+1:c-1}
 let q=null;try{q=document.querySelector('.stg .cell[data-r="'+r2+'"][data-i="'+c2+'"]')}catch(e){}
 if(q&&q.dataset&&typeof q.dataset.r==='string'&&q.classList&&typeof q.classList.toggle==='function')return q;
 return{dataset:{r:r2,i:String(c2),g:el.dataset.g},classList:{toggle(){},add(){},remove(){}}}}
{const f=stCellSet;window.stCellSet=function(el,v){if(SW&&screen==='studio'&&el&&el.dataset&&Math.random()<swMiss()){try{el=swNb(el);SW.miss++;siwaS().st.miss++}catch(e){}}return f.call(this,el,v)}}
// huteja osumia: napit (kaappaus, ei koske kalja-palkin nappeja)
function swClick(e){if(swSkip||!SW||screen!=='studio'||dlg||!e||!e.target||!e.target.closest)return;
 const b=e.target.closest('#panel button');if(!b||b.closest('.sw-bar'))return;if(!(Math.random()<swMiss()))return;
 const all=Array.from(b.parentNode.querySelectorAll('button')).filter(x=>!x.disabled),i=all.indexOf(b);if(all.length<2||i<0)return;
 const nb=all[i+(i>0&&(Math.random()<.5||i===all.length-1)?-1:1)];if(!nb)return;
 e.stopPropagation();e.preventDefault();SW.miss++;SW.note=LL('🍺 Ups, osuit viereiseen nappiin!','🍺 Oops, you hit the neighbouring button!');SW.noteT=3;swSkip=true;try{nb.click()}finally{swSkip=false}}
try{document.addEventListener('click',swClick,true)}catch(e){}

addCss('.sw-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;margin:0 0 6px;background:#10264a;border:1px solid #2b5fb5;border-radius:8px;font-size:13px}'+
 '.sw-bar button{min-height:44px;padding:6px 10px}.sw-bar{min-height:44px}.sw-m{display:inline-block;width:110px;height:10px;background:#0007;border-radius:5px;overflow:hidden}.sw-m i{display:block;height:100%;background:linear-gradient(90deg,#ffd84a,#ff8a5c,#e63946)}'+
 '.sw-warn{color:#ff6a5c;font-weight:700}.sw-un{flex-basis:100%;font-size:12px;color:#9fd3ee}body.mob .sw-bar button{min-height:44px;padding:6px 10px}body.mob .sw-un{display:none}body.mob .sw-bar{padding:4px 6px;gap:5px;font-size:12px}body.mob .sw-m{width:70px}');

// ============================================================================================
// K13: Skenevihko (Riekko, viikon tarjoukset, lampi, Kari Pihvi -krapula)
// ============================================================================================
function swJournal(){if(!S)return[];const o=[],w=siwaS(),a=w.arc,lv=rkLv(),wk=S.week,T=(S.tracks||[]).length,met=!!w.rkc.met,need=rkNeed();
 if(met){
  let e=null;const tt=LL('Riekon levyprojekti: Pesukone eroaa','Riekko\'s record project: Pesukone eroaa');
  if(a.s===0)e=lv<1?{s:'rumor',d:LL('Riekko vilkuilee kuulokkeitaan kuin haluaisi näyttää jotain. Ehkä hän luottaa sinuun, kun olet käynyt Siwassa useammin ja ostanut jotain.','Riekko keeps glancing at his headphones as if he wants to show you something. Maybe he\'ll trust you once you\'ve shopped at Siwa2000 a few more times.'),n:[w.rk,RK_FR[1]]}:{s:'open',d:LL('Riekolla on äänite, jonka haluaa sinun kuulevan. Puhu hänelle kassalla ja valitse "Riekon levyprojekti".','Riekko has a recording he wants you to hear. Talk to him at the till and pick "Riekko\'s record project".')};
  else if(a.s===1)e=lv<2?{s:'rumor',d:LL('Riekko näyttää väsyneeltä levyn kanssa. Syvennä ystävyyttä, niin hän kertoo, mikä on vialla.','Riekko looks worn out by the record. Deepen the friendship and he\'ll tell you what\'s wrong.'),n:[w.rk,RK_FR[2]]}:wk<a.w+1?{s:'cal',wk:a.w+1,d:LL('Riekko miettii vielä. Palaa kassalle ensi viikolla.','Riekko is still thinking. Come back to the till next week.')}:{s:'open',d:LL('Riekko haluaa puhua. Se koskee jotain, mitä hän ei saa lopetettua.','Riekko wants to talk. It\'s about something he can\'t stop doing.')};
  else if(a.s===2)e=wk<a.pw+need?{s:'cal',wk:a.pw+need,d:LL('Lupaus voimassa: ei Kari Pihviä (ei sinulle eikä hänelle). Tarkistus Siwassa viikolla '+(a.pw+need)+'. Vettä saa juoda.','Pledge active: no Kari Pihvi (neither you nor him). Check-in at Siwa2000 in week '+(a.pw+need)+'. Water is allowed.')}:{s:'open',d:LL('Riekko odottaa lupauksen tulosta. Tuliko Kari Pihviä?','Riekko is waiting for the pledge result. Was there any Kari Pihvi?')};
  else if(a.s===3)e=lv<3?{s:'rumor',d:LL('B-puoli on melkein valmis, mutta Riekko ei luota korviinsa. Hän kaipaa ystävää, joka kuulee.','The B-side is nearly done, but Riekko doesn\'t trust his own ears. He needs a friend who can hear.'),n:[w.rk,RK_FR[3]]}:T<2?{s:'open',d:LL('Riekko tarvitsee korviasi, mutta sinulla pitää olla vähintään kaksi omaa biisiä.','Riekko needs your ears, but you must have at least two tracks of your own.'),n:[T,2]}:wk<a.w+1?{s:'cal',wk:a.w+1,d:LL('Riekko viimeistelee B-puolta. Tule ensi viikolla.','Riekko is polishing the B-side. Come next week.')}:{s:'open',d:LL('Riekko pyytää apua viimeiseen miksaukseen (energia −8).','Riekko asks for help with the final mix (energy −8).')};
  if(e)o.push(Object.assign({id:'sw_arc',g:'hahmot',e:'📖',t:tt,p:6,loc:'siwa'},e));
  else{o.push({id:'sw_arc',g:'hahmot',e:'📖',t:tt,s:'done',p:2,d:LL('Valmis: Riekon levy on kuulunut Siwan kaiuttimista. Kuuntele se uudestaan kassalla (kerran viikossa, inspiraatio +3).','Done: Riekko\'s record has played on the Siwa2000 speakers. Listen again at the till (once a week, inspiration +3).'),loc:'siwa'});
   if(rkCd('rec',1))o.push({id:'sw_arc_rec',g:'hahmot',e:'🎧',t:LL('Riekon levy: seuraava kuuntelu','Riekko\'s record: next listen'),s:'cal',wk:(w.rkc.rec|0)+1,p:1,d:LL('Kuuntelit jo tällä viikolla.','You already listened this week.'),loc:'siwa'})}
  if(lv<4)o.push({id:'sw_rk',g:'hahmot',e:'🧔',t:LL('Riekon ystävyys: ','Riekko\'s friendship: ')+RK_FRN[lv],s:'open',p:2,d:LL('Osta kassalta, kuuntele hänen juttujaan ja kiinnitä keikkajulisteesi taululle. Ystävyys avaa jutut, tarinan ja kaljakauppaa halvemmalla.','Shop at the till, listen to his stories and pin your gig poster on the board. Friendship opens up stories, the record project and better deals.'),n:[w.rk,RK_FR[Math.min(4,lv+1)]],loc:'siwa'})}
 else o.push({id:'sw_rk0',g:'hahmot',e:'🧔',t:LL('Siwa2000: tiskin takana seisoo mies kuulokkeet päässä','Siwa2000: a man in headphones stands behind the till'),s:'rumor',p:3,d:LL('Kaikki kassajonossa tuntuvat tuntevan hänet. Puhu hänelle.','Everyone in the checkout queue seems to know him. Talk to him.'),loc:'siwa'});
 // Kari Pihvi -krapula
 try{if(swCrashOn()){const c=w.crash;o.push({id:'sw_crash',g:'studio',e:'☕',t:LL('Kari Pihvi -krapula','Kari Pihvi hangover'),s:'cal',wk:c.until+1,p:5,d:LL('Energia, inspiraatio ja fanit kärsivät viikon verran'+(c.lvl>=2?' (kaksi viikkoa, koska kierre)':'')+'. Vettä, ei kahvia. Paraneminen viikolla '+(c.until+1)+'.','Energy, inspiration and fans suffer for a week'+(c.lvl>=2?' (two weeks, because of the spiral)':'')+'. Water, not coffee. Recovery in week '+(c.until+1)+'.'),loc:'siwa'})}}catch(e){}
 // viikon tarjoukset
 try{const of=swOffers();if(of.length)o.push({id:'sw_deals',g:'maailma',e:'🏷️',t:LL('Siwan viikon tarjoukset','Siwa2000 weekly deals'),s:'open',p:2,d:of.map(k=>SW_OFF[k].e+' '+esc(SW_OFF[k].n)).join(' · ')+LL('<br>Kassajonon juorut paljastavat joskus ensi viikon tarjoukset.','<br>Gossip in the checkout queue sometimes reveals next week\'s deals.'),loc:'siwa'})}catch(e){}
 // lampi
 {const b=siwaBag();o.push({id:'sw_pond',g:'maailma',e:'🎣',t:LL('Metsälampi','Forest pond'),s:'open',p:2,loc:'lampi',d:LL('Viisi heittoa, koho vajoaa → nykäise heti. Vie viikon ja 8 energiaa, antaa +8 inspiraatiota. Repussa '+b.kala+' kalaa; kala antaa energiaa nuotiolla ja +8 fiilistä omilla bileillä (3 kalaa).','Five casts; when the float sinks, jerk right away. Takes a week and 8 energy, gives +8 inspiration. You have '+b.kala+' fish; fish gives energy at the campfire and +8 vibe at your own party (3 fish).')});
  if((w.st.fish|0)>=10)o.push({id:'sw_pond_d',g:'maailma',e:'🐟',t:LL('Lammen kalamestari','Pond fish master'),s:'done',p:1,d:LL('Olet saanut lammelta '+(w.st.fish|0)+' kalaa.','You\'ve caught '+(w.st.fish|0)+' fish at the pond.')})}
 // K14: lahjat Jörön perheelle (vasta kun Jörö on tavattu)
 if(jr14Met()){const b=siwaBag();o.push(b.jrlahja>0?{id:'k14f_gift',g:'hahmot',e:'🎁',t:LL('Lahjat Jörön perheelle','Gifts for Jörö\'s family'),s:'open',p:4,loc:jr14Loc(),n:[b.jrlahja,3],d:LL('Repussa on '+b.jrlahja+' lahjaa. Vie ne Jörön tilalle syvälle metsään: lapset, vaimo ja kasvimaa ilahtuvat.','Your bag holds '+b.jrlahja+' gift(s). Take them to Jörö\'s homestead deep in the forest: the kids, the wife and the vegetable patch will be glad.')}:{id:'k14f_gift',g:'hahmot',e:'🎁',t:LL('Viennisiä Jörön perheelle','Something for Jörö\'s family'),s:'open',p:2,loc:'siwa',d:LL('Siwan ruokavalikosta (Ruokahylly → Lahjoja Jörön perheelle) saa mehua, karkkia, siemeniä ja herkkuja vietäväksi metsään.','Siwa2000\'s food shelf (Food shelf → Gifts for Jörö\'s family) sells juice, sweets, seeds and treats to take to the forest.')})}
 return o}
if(typeof jReg==='function')jReg(swJournal);
