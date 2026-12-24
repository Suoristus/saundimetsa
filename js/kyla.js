// ================= K85: Käkiahon kylä syvenee =================
// Kyläläisten päivän kulku ja puhekuplat, kaveruus, kyykkä, lavatanssit, kasvimaa, ilmoitustaulu ja uudet pihat.
// Kaveruus toimii kaikkialla. Uudet paikat ja kulku asennetaan vain 3D-kartalle: proto3d/plots.js kutsuu kyAsenna().
// Tallennus: S.ky={k:{id:pisteet},g:{id:1},kk:{n,v,b,m},la:{n,b},pm:{y,k,w,c,lw,h},sato}. Kaikki kentät ovat valinnaisia.
const KY={on:0,pf:0,bt:4,ch:null,cht:20,tn:null}; // on = 3D-kartta, pf = reitinhaku tällä ruudulla, bt = kuplien väli, ch = käynnissä oleva jutustelu, tn = keskustelukumppani
function kyS(){const o=S.ky&&typeof S.ky==='object'&&!Array.isArray(S.ky)?S.ky:(S.ky={});for(const k of ['k','g','kk','la'])if(!o[k]||typeof o[k]!=='object')o[k]={};return o}

// ---------- Kaveruus ----------
const KY_F=['mummo','pertti','reiska','tapsa','jonne','make','kelo','henna','sirkka','kauko','eemeli'],KY_LV=[3,8,15];
const KY_LN=[LL('naapuri','neighbour'),LL('tuttu','acquaintance'),LL('kaveri','friend'),LL('hyvä ystävä','good friend')];
const kyNpc=id=>WO_NPC.find(n=>n.id===id);
// Vanhat tallennukset: loppuun viedyt tarinan vaiheet näkyvät alkupisteinä
function kyP(id){if(!S)return 0;const o=kyS(),v=o.k[id];if(v!=null)return +v||0;const q=S.wo&&S.wo.qc&&S.wo.qc[id];return q&&q.s?Math.min(8,q.s*2):0}
const kyLv=id=>{const p=kyP(id);let l=0;for(const n of KY_LV)if(p>=n)l++;return l};
function kyAdd(id,n){if(!S||!KY_F.includes(id))return;const o=kyS(),a=kyLv(id);o.k[id]=Math.min(30,kyP(id)+n);const b=kyLv(id);if(b<=a)return;const N=kyNpc(id);
 woSfx('ach',.6);woToast('💛 '+N.n+': '+KY_LN[b]);log('good',LL(N.n+' on nyt sinulle '+KY_LN[b]+'.',N.n+' is now your '+KY_LN[b]+'.'))}
const kyHearts=id=>{const l=kyLv(id);return l?' <span title="'+KY_LN[l]+'">'+'💛'.repeat(l)+'</span>':''};
const kyGain=(e,i,f,m,s)=>{if(e)S.energy=cl(S.energy+e);if(i)S.insp=cl(S.insp+i);if(f)S.fans+=f;if(m)S.money+=m;if(s)try{caStress(-s)}catch(x){}};
// Kaverin kertalahja [nappi, vaikutus, teksti, toiminto] ja hyvän ystävän viikkoapu [nappi, vaikutus, teksti, toiminto]
const KY_G={
 mummo:[[LL('Ota villasukat','Take the wool socks'),LL('+8 energiaa · +4 inspiraatiota','+8 energy · +4 inspiration'),LL('Kerttu työntää syliisi villasukat. Raidat kulkevat neljässä neljäsosassa, ja kantapäässä on synkooppi. ”Purin sen kolmesti. Sitten tajusin, että se kuuluu siihen.”','Kerttu pushes a pair of wool socks into your lap. The stripes run in four-four, and there is a syncopation in the heel. “I unpicked it three times. Then I realised it belongs there.”'),()=>kyGain(8,4)],
  [LL('Ota ruisleipä mukaan','Take some rye bread'),LL('+6 energiaa','+6 energy'),LL('Leipä on vielä lämmin ja painaa saman verran kuin alabasso.','The bread is still warm and weighs about as much as a sub bass.'),()=>kyGain(6)]],
 pertti:[[LL('Ota vanha postitorvi','Take the old post horn'),LL('+8 inspiraatiota','+8 inspiration'),LL('Pertti ojentaa kolhuisen torven. ”Isoisän. Soi C:ssä, jos sinnittelee. Minulla ei ole enää ketään, jolle toitottaa.”','Pertti hands you a dented horn. “My grandfather\'s. It plays a C if you insist. I have nobody left to toot at.”'),()=>kyGain(0,8)],
  [LL('Anna flaiereita Pertin reitille','Give Pertti flyers for the round'),LL('+3 fania','+3 fans'),LL('”Laitan ne mainosten väliin. Ei. Laitan mainokset niiden väliin.”','“I\'ll put them between the adverts. No. I\'ll put the adverts between them.”'),()=>kyGain(0,0,3)]],
 reiska:[[LL('Ota kahvipurkki','Take the coffee tin'),LL('+12 € · +3 inspiraatiota','+12 € · +3 inspiration'),LL('Purkissa on sekalaisia ruuveja, kympin seteli ja ehjä radioputki vuodelta 1961. ”En minä niitä tarvitse. Radio särkyi, kun joku soitti liian kovaa.” Reiska katsoo sinua pitkään.','The tin holds assorted screws, a ten-euro note and an intact radio valve from 1961. “I don\'t need them. The radio broke when somebody played too loud.” Reiska looks at you for a long time.'),()=>kyGain(0,3,0,12)],
  [LL('Pinoa klapeja Reiskan kanssa','Stack firewood with Reiska'),LL('−3 energiaa · +6 €','−3 energy · +6 €'),LL('Pinoatte hiljaisuuden vallitessa. Lopuksi Reiska sanoo: ”No.” Se on kehu.','You stack in silence. At the end Reiska says: “Well.” It is a compliment.'),()=>kyGain(-3,0,0,6)]],
 tapsa:[[LL('Ota lasinalunen','Take the coaster'),LL('+6 fania','+6 fans'),LL('Alusessa lukee nimesi. ”Se on kantapöydän. Kun se on pöydällä, paikka on varattu, vaikka et ikinä tulisi.”','The coaster has your name on it. “It\'s from the regulars\' table. When it\'s on the table the seat is taken, even if you never show up.”'),()=>kyGain(0,0,6)],
  [LL('Kysy baarin kuulumiset','Ask for the bar news'),LL('+3 fania','+3 fans'),LL('Tapsa on kehunut sinua taas koko illan. Kaksi ihmistä kuunteli, kolmas luuli sinua jääkiekkoilijaksi.','Tapsa has been praising you all evening again. Two people listened, a third thought you were a hockey player.'),()=>kyGain(0,0,3)]],
 jonne:[[LL('Ota nimetön masternauha','Take the unlabelled master tape'),LL('+10 inspiraatiota','+10 inspiration'),LL('Nauhalla on kolme minuuttia hiljaisuutta ja yksi aivastus. ”Pomon mielestä se on lafkan paras julkaisu. Minä olen samaa mieltä.”','The tape has three minutes of silence and one sneeze. “The boss thinks it\'s the best thing the label has. I agree.”'),()=>kyGain(0,10)],
  [LL('Kuuntele päivän demo','Listen to the demo of the day'),LL('+3 inspiraatiota','+3 inspiration'),LL('Demo on yhtä bassorumpua ja yhtä epäilystä. Kuuntelette sen kahdesti.','The demo is one kick drum and one doubt. You listen to it twice.'),()=>kyGain(0,3)]],
 make:[[LL('Ota kuulosuojaimet','Take the ear defenders'),LL('+8 inspiraatiota','+8 inspiration'),LL('Make on ruuvannut varaston kuulosuojainten sisään kaiuttimet. Vasen soi vähän trukilta. ”Se on ominaisuus.”','Make has screwed speakers into the warehouse ear defenders. The left one sounds a bit like a forklift. “It\'s a feature.”'),()=>kyGain(0,8)],
  [LL('Kysy ylijäämälavoja','Ask for spare pallets'),LL('+6 €','+6 €'),LL('Lavat menevät polttopuiksi puoleen hintaan. Make ei halua osuutta. Make haluaa, että mainitset trukin kiitoksissa.','The pallets sell as firewood at half price. Make wants no cut. Make wants the forklift in your thank-you list.'),()=>kyGain(0,0,0,6)]],
 kelo:[[LL('Ota slipmatti','Take the slipmat'),LL('+6 inspiraatiota · +3 fania','+6 inspiration · +3 fans'),LL('”Tällä on soitettu auringonnousu neljätoista kertaa. Kerran se nousi väärään aikaan, mutta se ei ollut maton vika.”','“This has played the sunrise fourteen times. Once it rose at the wrong moment, but that wasn\'t the mat\'s fault.”'),()=>kyGain(0,6,3)],
  [LL('Pyydä miksausvinkki','Ask for a mixing tip'),LL('+4 inspiraatiota','+4 inspiration'),LL('”Jos basso ei mahdu, ota pois jotain mitä rakastat. Jos se ei auta, rakastit väärää asiaa.”','“If the bass doesn\'t fit, take out something you love. If that doesn\'t help, you loved the wrong thing.”'),()=>kyGain(0,4)]],
 henna:[[LL('Ota lämmin kivi','Take the warm stone'),LL('−10 stressiä · +3 inspiraatiota','−10 stress · +3 inspiration'),LL('Kivi on lämmin, vaikka on pidellyt sitä vain Henna. Tai juuri siksi. ”Se valitsi sinut jo toukokuussa. Minä unohdin kertoa.”','The stone is warm although only Henna has held it. Or precisely because of that. “It chose you back in May. I forgot to tell you.”'),()=>kyGain(0,3,0,0,10)],
  [LL('Hengitä metsän kanssa','Breathe with the forest'),LL('−6 stressiä','−6 stress'),LL('Sisään kolme kuusta, ulos neljä. Lintu laskee mukana, mutta väärin.','In for three spruces, out for four. A bird counts along, but wrong.'),()=>kyGain(0,0,0,0,6)]],
 sirkka:[[LL('Ota sienikartta','Take the mushroom map'),LL('+6 energiaa · +4 inspiraatiota','+6 energy · +4 inspiration'),LL('Kartassa on yksi rasti ja sen vieressä sana EI. ”Kaikki muut paikat ovat hyviä. Tuo yksi muistaa minut.”','The map has one cross and next to it the word NO. “Every other place is good. That one remembers me.”'),()=>kyGain(6,4)],
  [LL('Maista sienipiirakkaa','Taste the mushroom pie'),LL('+4 energiaa · +1 inspiraatio','+4 energy · +1 inspiration'),LL('Piirakka on hyvää. Sirkka katsoo kelloa ja sitten sinua. ”Hyvä. Se olikin suppilovahvero.”','The pie is good. Sirkka looks at the clock, then at you. “Good. So it was a funnel chanterelle.”'),()=>kyGain(4,1)]],
 kauko:[[LL('Ota kaksi savukalaa','Take two smoked fish'),LL('+2 kalaa reppuun','+2 fish in your backpack'),LL('”Nämä tarttuivat, kun radiossa soi sinun biisisi. En väitä mitään. Kerron vain järjestyksen.”','“These bit while your track was on the radio. I\'m not claiming anything. I\'m just telling you the order.”'),()=>{siwaBag().kala+=2}],
  [LL('Ota päivän kala','Take the catch of the day'),LL('+1 kala reppuun','+1 fish in your backpack'),LL('Kauko nostaa kalan verkosta ja kysyy siltä lupaa. Kala ei vastusta.','Kauko lifts a fish from the net and asks its permission. The fish does not object.'),()=>{siwaBag().kala+=1}]],
 eemeli:[[LL('Ota piirustus','Take the drawing'),LL('+10 inspiraatiota','+10 inspiration'),LL('Piirustuksessa olet lavalla sinä, traktori ja orava. Orava soittaa bassoa. Traktori on fani. Sinulla on seitsemän sormea, ja kaikkia tarvitaan.','In the drawing the stage has you, a tractor and a squirrel. The squirrel plays bass. The tractor is a fan. You have seven fingers and need them all.'),()=>kyGain(0,10)],
  [LL('Kuuntele Eemelin uusi ääni','Listen to Eemeli\'s new sound'),LL('+3 inspiraatiota · +1 fani','+3 inspiration · +1 fan'),LL('”Tää on mun pyörän ketju ja tää on äiti, kun se huomas ketjun.” Molemmat ovat käyttökelpoisia.','“This is my bike chain and this is Mom when she saw the chain.” Both are usable.'),()=>kyGain(0,3,1)]]};
// Viikon ensimmäinen juttelu lähentää. Lahja ja viikkoapu tulevat keskustelun valintoihin.
function kyTalk(n){const o=kyS(),w=woWk(),l0=kyLv(n.id);if(!w['ky_'+n.id]){w['ky_'+n.id]=1;kyAdd(n.id,1)}
 const l=kyLv(n.id),G=KY_G[n.id],a=[],say=(q,first)=>()=>{if(first?kyS().g[n.id]:woWk()['kf_'+n.id])return;if(first)kyS().g[n.id]=1;else woWk()['kf_'+n.id]=1;q[3]();woSfx(first?'ach':'ok',.6);log('good',n.n+': '+q[0]+'. '+q[1]+'.');renderHud();
  openDlg({title:n.e+' '+n.n+kyHearts(n.id),text:q[2]+'<br><br><small>'+q[1]+'</small>',opts:[CLOSE]});save()};
 if(l>=2&&!o.g[n.id])a.push({t:'🎁 '+G[0][0],sub:LL('Lahja kaverille · ','A gift for a friend · ')+G[0][1],fn:say(G[0],1)});
 else if(l>=3&&!w['kf_'+n.id])a.push({t:'💛 '+G[1][0],sub:G[1][1]+LL(' (kerran viikossa)',' (once a week)'),dis:/^−3/.test(G[1][1])&&S.energy<3,fn:say(G[1],0)});
 if((o.sato|0)>0&&!w['ks_'+n.id])a.push({t:LL('🧺 Anna korillinen satoa','🧺 Give a basket of harvest'),sub:LL('Koreja jäljellä ','Baskets left ')+o.sato,fn:()=>{const q=kyS();if(!(q.sato>0)||woWk()['ks_'+n.id])return;q.sato--;woWk()['ks_'+n.id]=1;kyAdd(n.id,3);woSfx('pop');
  openDlg({title:n.e+' '+n.n+kyHearts(n.id),text:LL('Korista nousee mullan tuoksu. ”Ihan itse kasvatettuja?” '+n.n+' punnitsee koria kädessään kuin kultalevyä.','The basket smells of soil. “Grew them yourself?” '+n.n+' weighs the basket like a gold record.'),opts:[CLOSE]});save()}});
 if(l>l0||l||a.length){dlg.title=n.e+' '+n.n+kyHearts(n.id);if(a.length)dlg.opts.splice(Math.max(0,dlg.opts.length-1),0,...a);renderDlg()}}
{const _t=woTalk;window.woTalk=function(n){KY.tn=n;const r=_t.apply(this,arguments);try{if(S&&n&&dlg&&KY_F.includes(n.id))kyTalk(n)}catch(e){console.error('kyTalk',e)}return r};
 const _d=woK68Done;window.woK68Done=function(id){const s=((S&&S.wo&&S.wo.qc&&S.wo.qc[id])||{}).s|0,p=kyP(id),r=_d.apply(this,arguments);if(S&&((S.wo.qc[id]||{}).s|0)>s){kyS().k[id]=p;kyAdd(id,2)}return r}}

// ---------- Päivän kulku (3D) ----------
// [alkaa (woDay 0–1), x, y metreinä, liikkumissäde px, mitä tekee, liike paikallaan (proto3d/moves.js), 'off' = kotona]
const KY_RT={
 mummo:[[.2,25.5,42.6,34,LL('hoitaa pihaansa','tending the garden'),'pick'],[.34,33.6,22.9,26,LL('hakee postia ja juoruja','fetching mail and gossip'),'letter'],[.44,44.6,26.4,16,LL('istuu torin reunalla ja tarkkailee','sitting by the square, observing'),'knit'],[.58,16.6,40.2,14,LL('vie kukkia kirkkomaalle','taking flowers to the churchyard'),0],[.68,25.5,42.4,30,LL('keittää pihakahvit','making coffee in the yard'),0],[.8,25.5,41.0,0,LL('nukkuu','asleep'),0,'off']],
 pertti:[[.28,67,18.6,14,LL('vie postia levy-yhtiölle','delivering mail to the label'),'letter'],[.34,80,20.6,14,LL('vie postia varastolle','delivering mail to the warehouse'),'letter'],[.4,75,31.6,14,LL('vie postia matkatoimistoon','delivering mail to the travel agency'),'letter'],[.46,53,19.6,14,LL('vie postia baariin','delivering mail to the bar'),'letter'],[.52,37,19.6,14,LL('vie postia laitekauppaan','delivering mail to the gear shop'),'letter'],[.57,22.6,19.6,14,LL('vie postia sinulle','delivering mail to you'),'letter'],[.62,25.6,41.8,14,LL('vie postia Kertulle','delivering mail to Kerttu'),'letter'],[.66,8,20,14,LL('vie postia Reiskalle','delivering mail to Reiska'),'letter'],[.7,73.6,13,0,LL('lajittelee huomisen postia','sorting tomorrow\'s mail'),0,'off']],
 reiska:[[.24,9.2,19.8,24,LL('tutkii omenapuutaan','inspecting the apple tree'),0],[.4,16.4,19.6,18,LL('kuuntelee aitasi takana, kuuluuko jumputusta','listening for thumping behind your fence'),0],[.54,62.4,45.2,16,LL('harjoittelee kyykkää','practising kyykkä'),0],[.76,8.8,19.9,20,LL('nojaa aitaan ja miettii hirveä','leaning on the fence, thinking about the moose'),0],[.92,7.5,19.2,0,LL('nukkuu','asleep'),0,'off']],
 tapsa:[[.3,41.4,35.4,12,LL('istuu ostarin edessä','hanging out by the mall'),'juoma'],[.48,53,19.6,34,LL('valvoo baarin terassia','guarding the bar terrace'),'juoma']],
 jonne:[[.26,67,19.4,34,LL('kantaa demoja','carrying demos'),null],[.46,39.6,35.6,16,LL('hakee pomolle kahvia','getting coffee for the boss'),0],[.58,67,19.4,30,LL('keittää lisää kahvia','making more coffee'),'puhelin'],[.8,55.2,19.8,16,LL('kuuntelee demoja baarin terassilla','listening to demos on the bar terrace'),'tahti'],[.96,67,19.2,12,LL('nukkuu demopinon päällä','sleeping on the demo pile'),'puhelin']],
 make:[[.22,80,21,40,LL('on töissä varastolla','working at the warehouse'),null],[.47,73.6,31.4,14,LL('syö eväitä pysäkillä','eating lunch at the bus stop'),'juoma'],[.56,80,21,36,LL('on töissä varastolla','working at the warehouse'),null],[.7,61.6,45.3,16,LL('heittää kyykkää töiden jälkeen','throwing kyykkä after work'),0],[.92,76,32,0,LL('nukkuu','asleep'),0,'off']],
 kelo:[[.3,54.4,44.2,30,LL('kelaa kaapeleita Bileaukiolla','coiling cables at the party clearing'),null],[.48,39,19.4,16,LL('hypistelee nuppeja laitekaupalla','fondling knobs at the gear shop'),0],[.62,54.4,44.2,60,LL('virittelee Bileaukiota','tuning up the party clearing'),'tahti']],
 henna:[[.22,33,43.6,14,LL('tervehtii aurinkoa','greeting the sun'),'puu'],[.38,77,46.6,60,LL('kuuntelee metsää','listening to the forest'),0],[.62,56,31.5,70,LL('kerää kukkia niityltä','picking flowers in the meadow'),'pick'],[.84,77,46.6,40,LL('odottaa kuuta','waiting for the moon'),'lotus']],
 sirkka:[[.2,87.8,52,60,LL('sienestää','picking mushrooms'),'pick'],[.46,45.2,33.6,16,LL('myy sieniä torin laidalla','selling mushrooms by the square'),0],[.66,87.8,52,70,LL('tarkistaa sienipaikkoja','checking the mushroom spots'),'pick']],
 kauko:[[.2,40.2,51.4,20,LL('kalastaa laiturilla','fishing on the pier'),'fish'],[.42,31.7,49.2,14,LL('paikkaa verkkoja vajalla','mending nets at the shed'),'knit'],[.6,40.2,51.4,20,LL('kalastaa laiturilla','fishing on the pier'),'fish'],[.84,41,48.4,12,LL('odottaa saunavuoroa','waiting for a turn in the sauna'),0]],
 eemeli:[[.25,45,25.4,60,LL('jahtaa oravaa','chasing the squirrel'),null],[.46,39.6,50.6,14,LL('heittelee leipiä','skipping stones'),0],[.58,57.6,43.6,24,LL('esiintyy Hirvilavan tyhjälle yleisölle','performing to an empty crowd at Hirvilava'),'dance'],[.72,45.6,12.6,0,LL('nukkuu','asleep'),0,'off']]};
// Tanssi-iltana Bileaukiolle, Hirvilavan eteen levitetylle lattialle (keskipiste KY_LX, KY_LY)
const KY_LX=58,KY_LY=43.9;
const KY_LT={mummo:[56.5,43.5],tapsa:[55.4,42.7],henna:[59.7,43.8],sirkka:[60.5,42.8],kauko:[55.7,45.2],kelo:[60.2,45.1]};
const kyLavaVk=()=>!!S&&woSeason()!==3&&woSi()%4===2,kyLavaIlta=()=>woDay>=.58&&woDay<.94;
function kyLavaSeur(){for(let k=0;k<49;k++){const i=(woSi()+k)%48;if(i<36&&i%4===2)return k}return 0}
const KY_LS={};for(const id in KY_LT)KY_LS[id]=[.58,KY_LT[id][0],KY_LT[id][1],0,LL('tanssii Hirvilavan edessä','dancing in front of Hirvilava'),'dance'];
function kySlot(n){if(KY_LS[n.id]&&kyLavaVk()&&kyLavaIlta())return KY_LS[n.id];const R=KY_RT[n.id];let s=R[R.length-1];for(const q of R)if(woDay>=q[0])s=q;return s}
const kyAt=(n,s)=>{n.x=n.ax=s[1]*20;n.y=n.ay=s[2]*20;n.r=Math.max(20,s[3]);n.mv=false;n.kyp=null;n.kym=0;n.ge=null;n.on=s[6]!=='off'};
function kyUpd(n,dt){const s=kySlot(n),d=Math.hypot(n.x-wp.x,n.y-wp.y);
 if(!n.kys||S!==n.kyo){n.kyo=S;n.kys=s;kyAt(n,s);n.w=1;return} // uusi peli tai lataus: suoraan paikalleen
 if(s!==n.kys){const was=n.kys;n.kys=s;n.kyp=null;n.kym=1;n.ge=null;
  if(was[6]==='off'){if(s[6]==='off')return;n.on=true;n.x=was[1]*20;n.y=was[2]*20}
  if(d>900&&Math.hypot(s[1]*20-wp.x,s[2]*20-wp.y)>900){kyAt(n,s);return}} // kaukana pelaajasta ei tarvitse kävellä
 if(n.on===false)return;
 if(n.kym){
  if(!n.kyp){if(KY.pf)return;KY.pf=1;const p=woPath(n.x,n.y,s[1]*20,s[2]*20);if(!p.length){kyAt(n,s);return}
   const a=[];let x=n.x,y=n.y;for(let i=0;i<p.length;){let j=i;while(j<p.length-1&&j<i+6&&woLos(x,y,p[j+1][0],p[j+1][1]))j++;a.push(p[j]);[x,y]=p[j];i=j+1}n.kyp=a;n.kyi=0} // oiotaan ruudukon portaat
  if(d<44&&woAuto&&woAuto.n===n||d<30){n.mv=false;return} // pysähtyy juttelemaan
  let go=n.sp*1.15*dt;while(go>0){const q=n.kyp[n.kyi];if(!q){kyAt(n,s);n.w=R(1,3);return}const dx=q[0]-n.x,dy=q[1]-n.y,l=Math.hypot(dx,dy);
   if(l<=go){n.x=q[0];n.y=q[1];go-=l;n.kyi++}else{n.x+=dx/l*go;n.y+=dy/l*go;n.tx=q[0];n.ty=q[1];if(dx)n.d=dx<0?-1:1;go=0}}
  n.mv=true;return}
 if(d<44){n.mv=false;n.w=Math.max(n.w,.6);n.ge=null;return}
 if(!s[3]||s[5]&&!n.mv&&s[3]<=20){n.mv=false;n.ge=kyGe(s);return}
 woWander(n,dt,n.sp,5);n.ge=n.mv?null:kyGe(s)}
const kyGe=s=>s[5]===0?'lepo':s[5]||null; // null = hahmon oma työliike (residents.js)
const kyMissa=n=>n.on===false?LL('kotona, nukkuu','at home, asleep'):n.kym?LL('matkalla: ','on the way: ')+n.kys[4]:n.kys?n.kys[4]:'';
function kyLista(){openDlg({title:LL('👥 Missä kyläläiset ovat?','👥 Where are the villagers?'),text:LL('Kylällä kaikki tietävät, missä muut ovat. Valitse, kenen luo kävelet.','In a village everybody knows where the others are. Pick who to walk to.'),
 opts:[...KY_F.map(kyNpc).filter(Boolean).sort((a,b)=>(a.on===false?1:0)-(b.on===false?1:0)).map(n=>({t:n.e+' '+n.n+(kyLv(n.id)?' '+'💛'.repeat(kyLv(n.id)):''),sub:kyMissa(n),dis:n.on===false,fn:()=>{wp.tries=0;woAuto=null;if(woGo(n.x,n.y,null))woAuto={n,rt:1,gx:n.x,gy:n.y}}})),CLOSE]})}
{const _m=woMap;window.woMap=function(){const r=_m.apply(this,arguments);if(KY.on&&S&&dlg&&Array.isArray(dlg.opts)){dlg.opts.unshift({t:LL('👥 Missä kyläläiset ovat?','👥 Where are the villagers?'),sub:LL('Kuka on missäkin juuri nyt','Who is where right now'),fn:kyLista});renderDlg()}return r}}

// ---------- Puhekuplat ohi kulkiessa ----------
const KY_B={
 mummo:[LL('Pipo päähän!','Put a hat on!'),LL('Oletko syönyt?','Have you eaten?'),LL('Ukko olisi tykännyt sinusta.','My husband would have liked you.'),LL('Kuuletko käen?','Do you hear the cuckoo?')],
 pertti:[LL('Posti ei odota!','The mail won\'t wait!'),LL('Ei laskuja tänään. Vielä.','No bills today. Yet.'),LL('Polkua pitkin, polkua pitkin…','Along the path, along the path…')],
 reiska:[LL('Hirvi kävi taas.','The moose was here again.'),LL('En kuunnellut. Sattui kuulumaan.','I wasn\'t listening. I happened to hear.'),LL('Ennen oli kivetkin raskaampia.','Even stones were heavier in my day.')],
 tapsa:[LL('Minä tunnen ton tyypin!','I know that one!'),LL('Olin siellä. Missä? Siellä.','I was there. Where? There.'),LL('Hiljaisuus on hyvä kappale.','Silence is a good track.')],
 jonne:[LL('Kaurakaakao, kolme espressoa…','Oat cocoa, three espressos…'),LL('Tää demo on 40 minuuttia.','This demo is 40 minutes long.'),LL('Pomo sanoi ”ehkä”!','The boss said “maybe”!')],
 make:[LL('Piip. Piip. Piip.','Beep. Beep. Beep.'),LL('A-duurissa koko päivä.','All day in A major.'),LL('Enää neljä lavaa.','Four pallets to go.')],
 kelo:[LL('Yks, kaks. Yks, yks.','One, two. One, one.'),LL('Kaapeli ei valehtele.','A cable never lies.'),LL('Basso tulee tuulesta.','The bass comes from the wind.')],
 henna:[LL('Sammal terveisiä.','The moss says hi.'),LL('Aurasi on 140.','Your aura is at 140.'),LL('Shhh. Koivu puhuu.','Shhh. The birch is talking.')],
 sirkka:[LL('En ollut täällä.','I was never here.'),LL('Ei siellä mitään ole. Älä katso.','Nothing over there. Don\'t look.'),LL('Kori on aina puolillaan.','The basket is always half full.')],
 kauko:[LL('Nyt kävi. Ei käynyt.','That was a bite. It wasn\'t.'),LL('Järvi on tänään b-mollissa.','The lake is in B flat minor today.'),LL('Hiljaa. Ne kuulevat.','Quiet. They can hear.')],
 eemeli:[LL('Kato! Orava!','Look! A squirrel!'),LL('Mä oon DJ Traktori!','I\'m DJ Tractor!'),LL('Tykitä jotain!','Drop something!')],
 riekko:[LL('Tauko on myös työtä.','A break is also work.'),LL('Kaljakaappi soi E:tä.','The beer fridge is in E.')],fiia:[LL('Fanikerho kokoontuu nyt!','Fan club meeting, right now!')],kaisu:[LL('Kommentti lehteen?','A comment for the paper?')]};
const kyBS=[LL('Lätäköt soi.','The puddles are singing.'),LL('Yötön yö, taas.','Another nightless night.'),LL('Ruskaa ilmassa.','Autumn colours in the air.'),LL('Kylmä kuin alabasso.','Cold as a sub bass.')];
function kyLine(n){if(n.id===HK_PV.id)return hkPvLine();const r=Math.random(),d=woDay,hk=S.hk||{};
 if((hk.phw|0)===S.week&&!hk.pd&&r>.8)return n.id==='mummo'?LL('Kirkkoon saa mennä selkä suorana.','You may walk into church with your back straight.'):rnd([LL('Näin sen kuvan.','I saw that photo.'),LL('Hyvä kuva kirkolta!','Nice church photo!'),LL('Tykkäsin siitä kuvasta.','I liked that photo.')]); // Pahlavin kuva kiertää kylälläif(r<.22)return d<.2||d>=.9?LL('Vielä hereillä?','Still awake?'):d<.38?LL('Huomenta!','Morning!'):d<.7?LL('Päivää!','Hello there!'):LL('Iltaa!','Evening!');
 if(r<.3)return kyBS[woSeason()];if(r<.38&&kyLv(n.id)>=2)return LL('Kas, kaveri!','Hey, friend!');
 if(r<.46&&n.id!=='eemeli'&&woFans()>=100)return LL('Soittivat sua radiossa!','You were on the radio!');if(r<.54&&KY.on&&kyLavaVk())return LL('Nähdään lavalla!','See you at the dance!');
 const a=KY_B[n.id];return a?rnd(a):null}
// Kaksi kyläläistä lähekkäin: lyhyt sananvaihto
/** @type {any[][]} */
const KY_CH=[['reiska','make',[LL('Heitä sinä ensin.','You throw first.'),LL('Sinä heitit ensin viimeksi.','You threw first last time.'),LL('Siksi.','That\'s why.')]],['tapsa','jonne',[LL('Onko siellä levyjä?','Got any records in there?'),LL('Kahvia.','Coffee.'),LL('Sekin pyörii.','That spins too.')]],
 ['mummo','eemeli',[LL('Pipo!','Hat!'),LL('On kesä!','It\'s summer!'),LL('Pipo.','Hat.')],()=>woSeason()===1],['mummo','eemeli',[LL('Tule syömään pulla.','Come and have a bun.'),LL('Onko siinä rusinoita?','Has it got raisins?'),LL('On. Ne on hyviä.','Yes. They are good for you.')]],
 ['mummo','sirkka',[LL('Mistä löysit?','Where did you find them?'),LL('Metsästä.','In the forest.'),LL('Niin aina.','Always the same.')]],['mummo','pahlav_k',[LL('Laske se puhelin.','Put that phone down.'),LL('Mä dokumentoin.','I\'m documenting.'),LL('Dokumentoi tästä pulla.','Document this bun, then.')]],['tapsa','pertti',[LL('Onko minulle mitään?','Anything for me?'),LL('Lasku.','A bill.'),LL('Ei ole minulle.','Not for me, then.')]],
 ['kelo','reiska',[LL('Kuuluuko teille asti?','Can you hear it at your place?'),LL('Ei. Kovemmalle.','No. Louder.')]],['kauko','henna',[LL('Syökö?','Biting?'),LL('Ei. Se kuuntelee.','No. It\'s listening.')]],['kauko','eemeli',[LL('Montako pomppua?','How many skips?'),LL('Sata!','A hundred!'),LL('Kaksi oli.','It was two.')]],
 ['tapsa','sirkka',[LL('Tanssitaanko?','Shall we dance?'),LL('Varpaani muistavat sinut.','My toes remember you.')]],['mummo','kauko',[LL('Ukkokin veti näin.','My husband led like this.'),LL('Anteeksi. Kompastuin.','Sorry. I tripped.')]],['jonne','make',[LL('Mitä levyjä teillä on?','What records do you have?'),LL('Kuormalavoja.','Pallets.')]]];
const kySays=(n,t,u)=>{n.say=t;n.sayT=time+(u||3.2)};
const kySay=n=>n.say&&n.sayT>time&&n.on!==false?n.say:null; // 3D-silta lukee tästä
function kyKuplat(dt){KY.bt-=dt;KY.cht-=dt;const c=KY.ch;
 if(c){if((c.t-=dt)<=0){const q=c.e[2][c.i];if(q==null||c.a.on===false||c.b.on===false){KY.ch=null;return}kySays(c.i%2?c.b:c.a,q,2.7);c.i++;c.t=2.5}return}
 if(KY.cht<=0){KY.cht=6;for(const e of KY_CH){if(e[3]&&!e[3]())continue;const a=kyNpc(e[0]),b=kyNpc(e[1]);if(!a||!b||a.on===false||b.on===false||a.kym||b.kym||Math.hypot(a.x-b.x,a.y-b.y)>95||Math.hypot(a.x-wp.x,a.y-wp.y)>260||Math.random()<.4)continue;
   KY.ch={e,a,b,i:0,t:0};KY.cht=R(24,45);KY.bt=9;return}}
 if(KY.bt>0)return;let q=null,bd=125;for(const n of WO_NPC){if(n.on===false||(n.kyb||0)>time||!KY_B[n.id]&&n.id!==HK_PV.id)continue;const d=Math.hypot(n.x-wp.x,n.y-wp.y);if(d<bd){bd=d;q=n}}
 if(!q){KY.bt=.4;return}const t=kyLine(q);if(t)kySays(q,t);q.kyb=time+R(32,64);KY.bt=R(3.4,6)}
// Pelimanni-Paavo soittaa Hirvilavalla jokaisena tanssi-iltana. Jos hän on viikon vieras, vieras siirtyy illaksi lavalle.
let KY_PAA=null;const KY_PAX=57.4*20,KY_PAY=40.02*20,KY_PAR=.54;
function kyPaavo(){if(!S||!KY.on||!kyLavaVk()||!kyLavaIlta())return null;const v=woVisList().find(n=>n.id==='h_pelimanni');if(v)return v;
 if(!KY_PAA){KY_PAA=woMkVis(WO_HAP.find(d=>d.id==='pelimanni'));KY_PAA.talk=()=>kyLavaDlg();KY_PAA.x=KY_PAX;KY_PAA.y=KY_PAY;KY_PAA.raise=KY_PAR}return KY_PAA}
function kyPaavoUpd(){const v=woVisList().find(n=>n.id==='h_pelimanni');if(!v)return;if(v.hx==null){v.hx=v.x;v.hy=v.y}const on=!!kyPaavo();v.x=on?KY_PAX:v.hx;v.y=on?KY_PAY:v.hy;v.raise=on?KY_PAR:0}
on('frame',dt=>{KY.pf=0;if(KY.on&&S&&S.week)kyPaavoUpd();if(KY.on&&S&&!dlg&&!woMg&&String(screen)==='world')kyKuplat(dt||0)});
on('load',s=>{KY.ch=null;KY.bt=4;KY.cht=15;for(const n of WO_NPC){n.say=n.ge=null;n.kyb=0;n.kys=null}if(s)kyS()});

// ---------- Kyykkä: Käkiahon säännöillä ----------
// Kaksi heittäjää, viisi heittoa kumpikin, yhteinen neliö. Jokainen ulos lentänyt kyykkä on piste. Kun neliössä on enää yksi, ladotaan uudet.
const KY_K={x:60.6,l:66.2,z:47.8,r:1.6,b:69.4,n:5}; // heittopaikka, eturaja, keskilinja, puolileveys, takaraja (m), heittoja
const KY_KT={mummo:.9,pertti:.72,reiska:.7,sirkka:.62,kauko:.58,make:.55,kelo:.42,tapsa:.4,eemeli:.36,jonne:.3,henna:.28}; // taito 0–1
const kyRivi=()=>{const a=[];for(let i=0;i<5;i++)for(const h of [0,1])a.push({x:KY_K.l+.08+h*.012,z:KY_K.z+(i-2)*.4,y:h*.2,h,vx:0,vz:0,vy:0,a:0,w:0,s:0,dn:0,out:0});return a};
const kyUlk=p=>p.x<KY_K.l-.03||p.x>KY_K.b||Math.abs(p.z-KY_K.z)>KY_K.r;
function kyHeitto(K,ang,pw){const d=2.4+6.2*pw,T=.55,v=d/T;K.b={x:KY_K.x+.35,z:KY_K.z,y:.95,vx:v*Math.cos(ang),vz:v*Math.sin(ang),vy:1.06,a:Math.PI/2+ang,w:Math.PI/T,on:1};K.st=0;K.n0=K.p.filter(p=>p.out).length}
// Karttu on tanko ja kyykät ovat palloja maan tasossa. Askel 1/120 s, joten tulos ei riipu ruudunpäivityksestä.
function kySim(K,dt){const B=K.b,P=K.p,h=1/120;K.acc=(K.acc||0)+dt;let hit=0;
 for(;K.acc>=h;K.acc-=h){K.st+=h;
  if(B.on){const air=B.y>.06||B.vy>0;if(air){B.vy-=9.8*h;B.y+=B.vy*h;if(B.y<=.055){B.y=.055;B.vy=B.vy<-1?-B.vy*.16:0;K.snd=1}}
   const v=Math.hypot(B.vx,B.vz);if(!air){const f=Math.min(v,12*h);if(v>0){B.vx-=B.vx/v*f;B.vz-=B.vz/v*f}B.w*=1-2*h}
   B.x+=B.vx*h;B.z+=B.vz*h;B.a+=B.w*h;if(v<.06&&!air)B.on=0;
   if(B.y<.5){const c=Math.cos(B.a),s=Math.sin(B.a);for(const p of P){if(Math.abs(p.y+.1-B.y)>.155)continue;const k=Math.max(-.42,Math.min(.42,(p.x-B.x)*c+(p.z-B.z)*s)),ox=c*k,oz=s*k,dx=p.x-B.x-ox,dz=p.z-B.z-oz,l=Math.hypot(dx,dz);if(l>=.145||l<1e-6)continue;
     const nx=dx/l,nz=dz/l,vn=(B.vx-B.w*oz-p.vx)*nx+(B.vz+B.w*ox-p.vz)*nz;p.x+=nx*(.145-l);p.z+=nz*(.145-l);if(vn<=0)continue;
     p.vx+=nx*vn*1.02;p.vz+=nz*vn*1.02;B.vx-=nx*vn*.1;B.vz-=nz*vn*.1;if(vn>1.2){p.vy=Math.max(p.vy,Math.min(3.2,.35*vn*(p.h?1.1:.7)));p.s=(p.s||0)+vn*2.2;hit=Math.max(hit,vn)}p.dn=1}}}
  for(let i=0;i<P.length;i++){const p=P[i],q=P[i^1];if(p.h&&!p.dn&&q.dn){p.dn=1;p.vx=q.vx*.62;p.vz=q.vz*.62+(p.z-B.z)*2;p.vy=1.1;p.s=q.s*.7} // alempi lähti, ylempi putoaa
   const v=Math.hypot(p.vx,p.vz);if(!p.dn)continue;if(p.y>0||p.vy>0){p.vy-=9.8*h;p.y+=p.vy*h;if(p.y<=0){p.y=0;p.vy=p.vy<-1.4?-p.vy*.32:0}}
   else if(v>0){const f=Math.min(v,5.5*h);p.vx-=p.vx/v*f;p.vz-=p.vz/v*f}
   p.x+=p.vx*h;p.z+=p.vz*h;p.a+=p.s*h;p.s*=1-2.4*h;
   for(let j=0;j<P.length;j++){if(j===i||j===(i^1)&&!P[j].dn)continue;const o=P[j],dx=o.x-p.x,dz=o.z-p.z,l=Math.hypot(dx,dz);if(l>=.17||l<1e-6||Math.abs(o.y-p.y)>.19)continue;const nx=dx/l,nz=dz/l,vn=(p.vx-o.vx)*nx+(p.vz-o.vz)*nz;if(vn<=0)continue;
    const g=vn*.8;p.vx-=nx*g;p.vz-=nz*g;o.vx+=nx*g;o.vz+=nz*g;o.dn=1;if(vn>1){o.vy=Math.max(o.vy,.18*vn);o.s+=vn;hit=Math.max(hit,vn*.5)}}}
 }
 for(const p of P)p.out=kyUlk(p)?1:0;
 if(hit>.8)K.hit=Math.max(K.hit||0,hit);
 return !(B.on&&K.st<4.5)&&(K.st>4.5||!P.some(p=>Math.hypot(p.vx,p.vz)>.05||p.y>0&&p.dn))}
// Vastustaja tähtää siihen kohtaan, jossa pystyssä on eniten kyykkiä
function kyTahti(K,skill){let bz=0,b=-1;for(let i=-10;i<=10;i++){const z=KY_K.z+i*.12;let n=0;for(const p of K.p)if(!p.out)n+=Math.max(0,1-Math.abs(p.z-z)/.55);if(n>b+1e-6){b=n;bz=z}}
 const g=()=>(Math.random()+Math.random()+Math.random()-1.5)/.75,e=1-skill;return[Math.atan2(bz-KY_K.z,KY_K.l-KY_K.x-.35)+g()*e*.13,Math.max(.05,Math.min(1,.47+g()*e*.26))]}
const kyTop=(W,H)=>H*(woMb()?H>W?.3:.27:.125); // tilannerivi tilapalkin alapuolelle
const kyKe={ // woMg-käsittelijä (js/world.js: m.o)
 end(m){m.n.ge=null;m.n.kys=null},
 upd(m,dt){const K=m.K,n=m.n,me=m.turn===0;m.pt+=dt;
  // Heittäjä viivalle, toinen odottaa vieressä
  const T=[KY_K.x*20,KY_K.z*20],O=[(KY_K.x-1.1)*20,(KY_K.z-1.7)*20],a=me?T:O,b=me?O:T,k=1-Math.exp(-6*dt);wp.x+=(a[0]-wp.x)*k;wp.y+=(a[1]-wp.y)*k;n.x+=(b[0]-n.x)*k;n.y+=(b[1]-n.y)*k;n.mv=false;
  const ge=m.ph==='fly'?'heitto':m.ph==='cnt'&&m.got>1?'cheer':m.ph==='aim'||m.ph==='pow'||m.ph==='opp'?'tahtaa':null;m.pg=m.ph==='end'?m.win>0?'cheer':null:me?ge:null;n.ge=(m.ph==='end'?m.win<0?'cheer':null:me?null:ge)||'lepo';
  if(m.ph==='aim')m.a=.21*Math.sin(m.pt*(2.3+.12*m.i));else if(m.ph==='pow'){const q=m.pt*(1.15+.05*m.i)%2;m.p=q<1?q:2-q}
  else if(m.ph==='opp'){if(m.pt>1.5){const t=kyTahti(K,KY_KT[n.id]||.5);m.a=t[0];m.p=t[1];kyKe.fire(m)}else m.a=.12*Math.sin(m.pt*3)}
  else if(m.ph==='fly'){K.snd=K.hit=0;const done=kySim(K,dt);if(K.hit)woSfx2('wood','pop',Math.min(1,.35+K.hit*.08));else if(K.snd)woSfx('step',.9);
   if(done){m.got=K.p.filter(p=>p.out).length-K.n0;m.sc[m.turn]+=m.got;m.ph='cnt';m.pt=0;const pap=K.p.some(p=>p.dn&&!p.out&&(p.x<KY_K.l+.05||p.x>KY_K.b-.12||Math.abs(p.z-KY_K.z)>KY_K.r-.12));
    m.msg=m.got>=5?LL('Mahtava! '+m.got+' kyykkää lensi!','Amazing! '+m.got+' kyykkäs flew!'):m.got>1?LL('Hyvä! '+m.got+' kyykkää ulos','Nice! '+m.got+' kyykkäs out'):m.got===1?LL('Yksi ulos','One out'):pap?LL('Pappi jäi rajalle!','A “priest” stuck on the line!'):LL('Ohi meni. Kyykät hymyilevät.','A miss. The kyykkäs are smiling.');if(m.got>1)woSfx(m.got>=5?'ach':'ok',.7)}}
  else if(m.ph==='cnt'&&m.pt>1.5){if(m.turn===1)m.i++;if(m.i>=KY_K.n){m.win=Math.sign(m.sc[0]-m.sc[1]);m.ph='end';m.pt=0;m.done=1;woSfx(m.win>0?'fame':m.win<0?'bad':'ok',.8);return}
   if(K.p.filter(p=>!p.out).length<=1)K.p=kyRivi();K.b=null;m.turn=1-m.turn;m.ph=m.turn?'opp':'aim';m.pt=0;m.msg=''}
  else if(m.ph==='end'&&m.pt>5)woMgEnd(false)},
 fire(m){kyHeitto(m.K,m.a,m.p);m.ph='fly';m.pt=0;woSfx('whoosh',.8)},
 hit(m){if(m.pt<.2)return;if(m.ph==='aim'){m.ph='pow';m.pt=0;woSfx('click',.5)}else if(m.ph==='pow')kyKe.fire(m);else if(m.ph==='end'&&m.pt>.8)woMgEnd(false)},
 draw(g,m,W,H){const mb=woMb(),n=m.n,c=W/2;
  woText(g,LL('Sinä ','You ')+m.sc[0]+'  –  '+m.sc[1]+' '+n.n,c,kyTop(W,H),woFs(18),'#fff4d0','center',1);
  for(let t=0;t<2;t++)for(let i=0;i<KY_K.n;i++){const x=c+(t?1:-1)*(18+i*15),on=i<m.i||i===m.i&&(t===0?m.turn===1||m.ph==='cnt'&&m.turn===0:m.ph==='cnt'&&m.turn===1);g.fillStyle=on?'rgba(255,255,255,.28)':t?'#ffb86a':'#7dff8a';g.beginPath();g.arc(x,kyTop(W,H)+24,4.5,0,7);g.fill()}
  if(m.ph==='pow'||m.ph==='aim'){const bw=Math.min(W*.6,360),x=c-bw/2,y=H*.8,h=mb?22:15,q=m.ph==='pow'?m.p:0;g.fillStyle='rgba(10,16,34,.72)';g.beginPath();g.roundRect(x-6,y-6,bw+12,h+12,10);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,bw,h);g.fillStyle='rgba(125,255,138,.55)';g.fillRect(x+bw*.38,y,bw*.17,h);
   if(q){g.fillStyle='#ffd84a';g.fillRect(x,y,bw*q,h*.4);g.fillStyle='#fff';g.fillRect(x+bw*q-2,y-4,4,h+8)}
   woText(g,m.ph==='aim'?(mb?LL('Napauta, kun nuoli osoittaa kyykkiin','Tap when the arrow points at the kyykkäs'):LL('Paina E, kun nuoli osoittaa kyykkiin · Esc lopettaa','Press E when the arrow points at the kyykkäs · Esc quits')):LL('Nyt voima: vihreä osuu eturiviin','Now the power: green lands on the front row'),c,mb?H*.8-22:H*.9,woFs(13),'#fff','center',1)}
  else if(m.ph==='opp')woText(g,n.n+LL(' heittää…',' is throwing…'),c,H*.88,woFs(14),'#ffcf9a','center',1);
  else if(m.ph==='cnt')woText(g,m.msg,c,H*.84,woFs(17),m.got>1?'#a8ff9a':m.got?'#fff4d0':'#ffb0a0','center',1);
  else if(m.ph==='end'){woText(g,m.win>0?LL('Voitit!','You won!'):m.win<0?LL(n.n+' voitti','Victory for '+n.n):LL('Tasapeli. Kylä on tyytyväinen.','A draw. The village is pleased.'),c,Math.max(H*.3,kyTop(W,H)+62),woFs(24),m.win>0?'#ffe14a':'#fff4d0','center',1)}}};
function kyKyPeli(n){n.kym=0;n.kyp=null;n.mv=false;n.say=null;S.energy=cl(S.energy-4);renderHud();woDay=Math.min(woDay,.93);
 if(Math.hypot(n.x-KY_K.x*20,n.y-KY_K.z*20)>260){n.x=(KY_K.x-2.4)*20;n.y=(KY_K.z-1.2)*20}
 woMgStart({k:'kyykka',o:kyKe,n,K:{p:kyRivi(),b:null},sc:[0,0],i:0,turn:0,ph:'aim',pt:0,a:0,p:0,got:0,msg:'',pd:[1,0],nd:[1,0],cam:{x:64.6*20,y:47.4*20,z:1.6},fin:kyKyLoppu})}
function kyKyLoppu(m){const o=kyS().kk,w=woWk(),id=m.n.id,first=!w.kyk;o.n=(o.n|0)+1;o.b=Math.max(o.b|0,m.sc[0]);if(m.win>0){o.v=(o.v|0)+1;if(id==='mummo')o.m=1}if(!w['kp_'+id]){w['kp_'+id]=1;kyAdd(id,1)}
 const i=m.win>0?6:3,f=m.win>0?3:0;if(first){w.kyk=1;kyGain(0,i,f)}kyAt(m.n,kySlot(m.n));m.n.on=true;
 const V={mummo:[LL('Kerttu katsoo pitkään tyhjää neliötä. ”Ukko olisi hävinnyt tuon.” Se on suurin kehu, jonka kylällä saa.','Kerttu looks at the empty square for a long time. “My husband would have lost that one.” It is the greatest compliment this village has.'),LL('”Kyläkisat 1961, 1962, 1964”, Kerttu luettelee ja pyyhkii kartun esiliinaansa. ”Vuonna 1963 oli flunssa.”','“Village champion 1961, 1962, 1964,” Kerttu lists, wiping the bat on an apron. “In 1963 I had the flu.”')]};
 const t=m.win>0?(V[id]?V[id][0]:LL(m.n.n+' puristaa kättäsi ja etsii kartustaan vikaa. Vikaa ei löydy.',m.n.n+' shakes your hand and searches the bat for a fault. No fault is found.')):m.win<0?(V[id]?V[id][1]:LL(m.n.n+' voitti ja yrittää näyttää siltä, ettei se merkitse mitään.',m.n.n+' won and is trying to look as if it means nothing.')):LL('Tasapeli. Kumpikin väittää voittaneensa, ja kumpikin on oikeassa.','A draw. You both claim to have won, and you are both right.');
 log(m.win>0?'good':'',LL('🪵 Kyykkä: ','🪵 Kyykkä: ')+m.sc[0]+'–'+m.sc[1]+' · '+m.n.n+(first?'. +'+i+LL(' inspiraatiota',' inspiration')+(f?', +'+f+LL(' fania',' fans'):'')+'.':'.'));renderHud();
 openDlg({title:'🪵 '+(m.win>0?LL('Voitto kyykässä','A kyykkä win'):m.win<0?LL('Tappio kyykässä','A kyykkä loss'):LL('Tasapeli kyykässä','A kyykkä draw'))+' '+m.sc[0]+'–'+m.sc[1],text:t+'<br><br><small>'+(first?'+'+i+LL(' inspiraatiota',' inspiration')+(f?' · +'+f+LL(' fania',' fans'):''):LL('Viikon palkinto on jo saatu. Tämä oli huvin vuoksi.','This week\'s reward was already claimed. This one was for fun.'))+'</small>',
  opts:[{t:LL('Uusi peli','Play again'),sub:LL('−4 energiaa','−4 energy'),dis:S.energy<4,fn:()=>kyKyPeli(m.n)},CLOSE]});save()}
function kyKyDlg(){const o=kyS().kk,near=KY_F.map(kyNpc).filter(n=>n&&n.on!==false).sort((a,b)=>Math.hypot(a.x-wp.x,a.y-wp.y)-Math.hypot(b.x-wp.x,b.y-wp.y)).slice(0,6),st=n=>{const k=KY_KT[n.id];return k>.8?LL('kylän mestari','village champion'):k>.6?LL('kova heittäjä','a strong thrower'):k>.45?LL('tasainen','steady'):LL('heittää tunteella','throws with feeling')};
 openDlg({title:LL('🪵 Kyykkäkenttä','🪵 Kyykkä field'),text:LL('Hiekassa on neliö ja sen etureunassa kymmenen puista kyykkää. Karttu on raskaampi kuin näyttää. Käkiahon säännöt: viisi heittoa kumpikin, jokainen neliöstä lentänyt kyykkä on piste, eikä ketään lohduteta.','There is a square in the sand with ten wooden kyykkäs along its front edge. The bat is heavier than it looks. Käkiaho rules: five throws each, every kyykkä knocked out of the square is a point, and nobody is consoled.')
  +(o.n?'<br><small>'+LL('Pelejä ','Games ')+o.n+LL(' · voittoja ',' · wins ')+(o.v|0)+LL(' · paras tulos ',' · best score ')+(o.b|0)+'</small>':''),
  opts:[...(S.energy<4?[{t:LL('Haasta joku','Challenge somebody'),sub:LL('Tarvitset 4 energiaa','You need 4 energy'),dis:true}]:near.map(n=>({t:n.e+' '+n.n,sub:st(n)+LL(' · −4 energiaa',' · −4 energy'),fn:()=>kyKyPeli(n)}))),{t:LL('Ei nyt','Not now')}]})}

// ---------- Lavatanssit: humppaa 140 iskua minuutissa ----------
const KY_LB=60/140,KY_LN2=16,KY_LT0=2.1;
function kyHumppa(m){const c=sfxCtx();if(!c||c.state==='suspended'||!SETTINGS||SETTINGS.sfx===false||SETTINGS.mute||!(SETTINGS.vol>0))return;
 if(!m.out){m.out=c.createGain();m.out.gain.value=SETTINGS.vol*.5;m.out.connect(c.destination);m.b0=c.currentTime-m.t;m.bi=0}
 const note=(t,f,d,ty,v)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(m.out);o.start(t);o.stop(t+d+.02)};
 const hz=n=>440*Math.pow(2,(n-69)/12),CH=[[45,57,60,64],[45,57,60,64],[50,57,62,65],[45,57,60,64],[52,56,59,62],[52,56,59,62],[45,57,60,64],[52,56,59,64]],ME=[76,0,74,72,71,72,74,0,77,76,74,72,71,0,69,0,68,0,71,74,76,74,71,68,69,0,72,71,69,0,69,0];
 const s0=KY_LT0-4*KY_LB;while(s0+m.bi*KY_LB<m.t+.35&&m.bi<4+KY_LN2*2){const t=m.b0+s0+m.bi*KY_LB,b=m.bi-4;m.bi++;if(t<c.currentTime)continue;if(b<0){note(t,hz(81),.05,'triangle',.12);continue}
  const C=CH[(b>>2)%CH.length];if(b%2===0)note(t,hz(b%4?C[0]+7:C[0])/1,.26,'triangle',.34);else for(const n of C.slice(1))note(t,hz(n+12),.13,'square',.035);
  const q=ME[b%ME.length];if(q)note(t,hz(q),.34,'sawtooth',.06)}}
const kyLa={
 end(m){if(m.out)try{m.out.disconnect()}catch(e){}m.n.ge=null;m.n.kys=null},
 upd(m,dt){const n=m.n,a=m.t*1.35,R0=8.5,cx0=KY_LX*20,cy0=KY_LY*20;try{kyHumppa(m)}catch(e){}
  wp.x=cx0+Math.cos(a)*R0;wp.y=cy0+Math.sin(a)*R0;n.x=cx0-Math.cos(a)*R0;n.y=cy0-Math.sin(a)*R0;m.pd=[-Math.cos(a),-Math.sin(a)];m.nd=[Math.cos(a),Math.sin(a)];n.mv=false;
  const g=m.t>KY_LT0-1&&!m.done?'pari':m.done&&m.q>=.6?'cheer':null;m.pg=g;n.ge=g==='pari'?'pari2':g||'lepo';m.beat=(m.t-KY_LT0)/KY_LB;m.f=Math.max(0,(m.f||0)-dt*2.4);
  while(m.i<KY_LN2&&m.t>KY_LT0+m.i*KY_LB*2+.26){m.r[m.i]=0;m.i++;m.jt=m.t;m.j=0}
  if(!m.done&&m.i>=KY_LN2&&m.t>KY_LT0+KY_LN2*KY_LB*2+.3){m.done=1;m.dt=m.t;m.q=m.r.reduce((x,y)=>x+y,0)/(KY_LN2*2);woSfx(m.q>=.6?'fame':'ok',.7)}
  if(m.done&&m.t-m.dt>4.5)woMgEnd(false)},
 hit(m){if(m.done){if(m.t-m.dt>.8)woMgEnd(false);return}if(m.i>=KY_LN2)return;const d=Math.abs(m.t-KY_LT0-m.i*KY_LB*2);if(d>.36)return;m.j=d<.1?2:d<.2?1:0;m.r[m.i]=m.j;m.i++;m.jt=m.t;m.f=1;if(!m.j)woSfx('bad',.4)},
 draw(g,m,W,H){const c=W/2,y=H*.82,mb=woMb(),s=mb?17:13;woText(g,LL('💃 Lavatanssit · humppa','💃 Village dance · humppa'),c,kyTop(W,H),woFs(17),'#ffe9a0','center',1);
  if(m.done){woText(g,m.q>=.85?LL('Lava hiljeni. Sitten taputettiin.','The floor went quiet. Then came the applause.'):m.q>=.6?LL('Hienosti vietiin!','Nicely led!'):m.q>=.35?LL('Varpaat selvisivät','The toes survived'):LL('Humppa voitti tällä kertaa','The humppa won this time'),c,Math.max(H*.28,kyTop(W,H)+48),woFs(22),m.q>=.6?'#a8ff9a':'#fff4d0','center',1);return}
  const bw=Math.min(W*.8,470);g.fillStyle='rgba(20,12,34,.7)';g.beginPath();g.roundRect(c-bw/2,y-s*1.7,bw,s*3.4,s*1.7);g.fill();
  for(let i=m.i;i<KY_LN2;i++){const q=KY_LT0+i*KY_LB*2-m.t,x=c+q*bw*.27;if(x>c+bw/2-s)break;g.globalAlpha=Math.min(1,(c+bw/2-x)/60);g.fillStyle=i%2?'#ff8ac8':'#7ad8ff';g.beginPath();g.ellipse(x-s*.1,y-s*.25,s*.42,s*.6,.18*(i%2?1:-1),0,7);g.fill();g.beginPath();g.ellipse(x,y+s*.62,s*.3,s*.3,0,0,7);g.fill()}
  g.globalAlpha=1;g.lineWidth=3;g.strokeStyle='#ffe14a';g.beginPath();g.arc(c,y,s*(1.25+.3*m.f),0,7);g.stroke();
  if(m.jt!=null&&m.t-m.jt<.6&&m.i){const u=m.t-m.jt;g.globalAlpha=1-u/.6;woText(g,m.j===2?LL('Tahdissa!','On the beat!'):m.j===1?LL('Melkein','Almost'):LL('Varpaille!','On the toes!'),c,y-s*2.7-u*22,woFs(15),m.j===2?'#a8ff9a':m.j?'#fff4d0':'#ffa0a0','center');g.globalAlpha=1}
  if(m.t<KY_LT0+1.5)woText(g,mb?LL('Napauta, kun askel on renkaassa','Tap when the step is in the ring'):LL('Paina E, kun askel on renkaassa · Esc lopettaa','Press E when the step is in the ring · Esc quits'),c,mb?y-46:H*.93,woFs(13),'#fff','center',1)}};
function kyLaTanssi(n){n.kym=0;n.kyp=null;n.say=null;n.on=true;S.energy=cl(S.energy-5);renderHud();woMgStart({k:'lava',o:kyLa,n,i:0,r:[],pd:[1,0],nd:[-1,0],cam:{x:KY_LX*20,y:(KY_LY-.7)*20,z:1.5},fin:kyLaLoppu})}
function kyLaLoppu(m){const o=kyS().la,w=woWk(),id=m.n.id,q=Math.round(m.q*100),first=!w.kyl;o.n=(o.n|0)+1;o.b=Math.max(o.b|0,q);if(!w['kl_'+id]){w['kl_'+id]=1;kyAdd(id,q>=60?2:1)}const i=q>=85?9:q>=60?7:q>=35?5:3;
 if(first){w.kyl=1;kyGain(0,i,q>=60?2:0,0,4)}wp.x=KY_LX*20;wp.y=(KY_LY+1.4)*20;
 log('good',LL('💃 Lavatanssit: ','💃 Village dance: ')+m.n.n+' · '+q+' %'+(first?'. +'+i+LL(' inspiraatiota',' inspiration'):'')+'.');renderHud();
 const t=id==='mummo'?(q>=60?LL('Kerttu nauraa ääneen. ”Kolmekymmentä vuotta siitä, kun joku vei minut kunnolla. Ukkokin astui aina varpaille, mutta tahdissa.”','Kerttu laughs out loud. “Thirty years since anybody led me properly. My husband always stepped on my toes too, but in time.”'):LL('Kerttu ottaa viennin itselleen puolessa välissä. ”Rentoudu, kulta. Tämä on humppaa eikä lentokone.”','Kerttu takes over the lead halfway through. “Relax, dear. This is humppa, not an aeroplane.”')):q>=60?LL(m.n.n+' kumartaa. Pelimanni-Paavo vetää haitarin kiinni ja nostaa sinulle hattua.',m.n.n+' takes a bow. Fiddler Paavo closes the accordion and tips a hat to you.'):LL(m.n.n+' ontuu vähän mutta hymyilee. ”Uudestaan, kun jalka taas tuntuu.”',m.n.n+' limps a little but smiles. “Again, once I can feel my foot.”');
 openDlg({title:'💃 '+q+' % · '+m.n.n,text:t+'<br><br><small>'+(first?'+'+i+LL(' inspiraatiota · −4 stressiä',' inspiration · −4 stress')+(q>=60?LL(' · +2 fania',' · +2 fans'):''):LL('Viikon palkinto on jo saatu. Tämä oli tanssin vuoksi.','This week\'s reward was already claimed. This was for the dance.'))+'</small>',opts:[{t:LL('Takaisin tansseihin','Back to the dance'),fn:kyLavaDlg},CLOSE]});save()}
function kyLavaDlg(){const w=woWk(),k=kyLavaSeur(),T=LL('💃 Käkiahon lavatanssit','💃 Käkiaho village dance');
 if(!kyLavaVk())return openDlg({title:T,text:woSeason()===3?LL('Hirvilavan edusta on lumen alla. Lumessa on yhdet askelmerkit, jotka alkavat keskeltä ja päättyvät keskelle.','The ground in front of Hirvilava is under snow. There is one set of footprints that starts in the middle and ends in the middle.'):LL('Hirvilavan edessä on tallattua nurmea ja yksi unohtunut lyhty. Vanha tanssilava lahosi Koivikkoon, joten kylä levittää lattian tähän aina tanssiviikolla. Muun ajan lankut nukkuvat Reiskan ladossa.','In front of Hirvilava there is trampled grass and one forgotten lantern. The old pavilion rotted away in Koivikko, so the village lays its floor here for every dance week. The rest of the time the planks sleep in Reiska\'s barn.')+'<br><br><b>'+LL('Seuraavat lavatanssit: ','Next dance: ')+(k===1?LL('ensi viikolla','next week'):k+LL(' viikon päästä',' weeks from now'))+'</b>',
  opts:[...(w.kyh||woSeason()===3?[]:[{t:LL('Harjoittele askelia yksin','Practise the steps alone'),sub:LL('+2 inspiraatiota (kerran viikossa)','+2 inspiration (once a week)'),fn:()=>{if(woWk().kyh)return;woWk().kyh=1;kyGain(0,2);log('good',LL('Harjoittelit humppaa Hirvilavan edessä. Orava vei. +2 inspiraatiota.','You practised humppa on the empty floor. The squirrel led. +2 inspiration.'));woToast(LL('Hyvin meni. Orava vei.','Went well. The squirrel led.'));renderHud();save()}}]),CLOSE]});
 if(!kyLavaIlta())return openDlg({title:T,text:LL('Tänään on lavatanssit! Lattia on levitetty Hirvilavan eteen ja lyhdyt on ripustettu. Pelimanni-Paavo virittää haitaria, jota ei voi virittää. Tanssit alkavat illalla.','There is a dance today! The floor is laid in front of Hirvilava, the lanterns are up, and Fiddler Paavo is tuning an accordion, which cannot be tuned. The dance starts in the evening.'),
  opts:[{t:LL('Odota iltaan','Wait until evening'),fn:()=>{woDay=.62;woToast(LL('Lamput syttyvät. Paavo laskee neljään.','The lamps come on. Paavo counts to four.'));setTimeout(()=>{if(S&&!dlg&&String(screen)==='world'&&KY.on)kyLavaDlg()},900)}},CLOSE]});
 const P=['mummo','sirkka','henna','tapsa'].map(kyNpc).filter(Boolean),best=Math.round(woHapBest()),bf=best>=70?8:best>=45?5:2;
 openDlg({title:T,text:LL('Lamput keinuvat, haitari hengittää ja lankut antavat periksi juuri oikeassa kohdassa. Humppaa mennään sataaneljääkymmentä. Kukaan muu kuin sinä ei pidä sitä sattumana.','The lamps sway, the accordion breathes and the planks give in just the right place. The humppa runs at a hundred and forty. Nobody but you thinks that is a coincidence.'),
  opts:[...P.map(n=>({t:n.e+LL(' Tanssi: ',' Dance: ')+n.n,sub:(w.kyl?LL('Huvin vuoksi','Just for fun'):LL('Inspiraatiota askelten mukaan','Inspiration by your steps'))+LL(' · −5 energiaa',' · −5 energy'),dis:S.energy<5,fn:()=>kyLaTanssi(n)})),
   ...(w.kyv?[]:[{t:LL('🎚️ Soita oma biisi väliajalla','🎚️ Play your track in the interval'),sub:(S.tracks||[]).length?'+'+bf+LL(' fania · +2 inspiraatiota (kerran viikossa)',' fans · +2 inspiration (once a week)'):LL('Tarvitset ensin valmiin biisin','You need a finished track first'),dis:!(S.tracks||[]).length,fn:()=>{if(woWk().kyv)return;woWk().kyv=1;kyGain(0,2,bf);log('good',LL('Soitit oman biisisi lavatansseissa. +','You played your own track at the dance. +')+bf+LL(' fania, +2 inspiraatiota.',' fans, +2 inspiration.'));renderHud();
     openDlg({title:T,text:best>=70?LL('Ensin kukaan ei liiku. Sitten Kerttu laskee kahvikupin ja sanoo: ”Tämähän on humppaa.” Lava täyttyy kerralla.','First nobody moves. Then Kerttu puts down a coffee cup and says: “But this is humppa.” The floor fills all at once.'):best>=45?LL('Tapsa tanssii kaksi kertaa liian hitaasti ja on silti tahdissa. Joku kysyy, saako tätä kasetilla.','Tapsa dances twice too slowly and is still in time. Someone asks if this comes on cassette.'):LL('Kylä kuuntelee kohteliaasti. Pelimanni-Paavo nyökkää basson kohdalla, ja se riittää.','The village listens politely. Fiddler Paavo nods at the bass, and that is enough.'),opts:[{t:LL('Takaisin tansseihin','Back to the dance'),fn:kyLavaDlg},CLOSE]});save()}}]),
   ...(w.kyq?[]:[{t:LL('🪗 Kuuntele Pelimanni-Paavoa','🪗 Listen to Fiddler Paavo'),sub:LL('+3 inspiraatiota (kerran viikossa)','+3 inspiration (once a week)'),fn:()=>{if(woWk().kyq)return;woWk().kyq=1;kyGain(0,3);log('good',LL('Istuit lavan reunalla ja kuuntelit Paavoa. +3 inspiraatiota.','You sat on the edge of the floor and listened to Paavo. +3 inspiration.'));renderHud();openDlg({title:T,text:LL('Paavo soittaa hitaan. Bassoääni jää roikkumaan lamppujen väliin, ja sinä painat sen mieleesi. Se on melkein fis.','Paavo plays a slow one. A bass note hangs between the lamps and you memorise it. It is almost an F sharp.'),opts:[{t:LL('Takaisin tansseihin','Back to the dance'),fn:kyLavaDlg},CLOSE]});save()}}]),CLOSE]})}

// ---------- Kasvimaa ----------
const KY_PK={peruna:['🥔',LL('Peruna','Potato'),LL('Varma ja vaatimaton','Reliable and humble'),1,2],porkkana:['🥕',LL('Porkkana','Carrot'),LL('Kasvaa siihen suuntaan, missä on bassoa','Grows towards the bass'),0,3],kurpitsa:['🎃',LL('Kurpitsa','Pumpkin'),LL('Vaatii hoitoa, mutta palkitsee','Needs care, but pays off'),-1,5]}; // [.., pohjasato, enimmäislisä hoidosta]
function kyPm(){const o=kyS(),p=o.pm;return p&&typeof p==='object'&&p.y===woYear()&&KY_PK[p.k]?p:null}
// 0 tyhjä, 1 taimet, 2 kasvaa, 3 kypsä, 4 lumi
function kyPmV(){if(!S)return 0;const s=woSeason(),p=kyPm();if(s===3)return 4;if(!p||p.h)return 0;return s===2?3:(S.week-p.w)<4?1:2}
const kyPmL=()=>{const p=kyPm();return p?p.k:''};
// Kasvimaalla ei ole tänään tekemistä: lumi, sato korjattu, istutusaika ohi tai viikon hoito tehty
function kyPmOk(){const v=kyPmV(),p=kyPm();return v===4||(v===0?woSi()>=18||!!(p&&p.h):v<3&&p.lw===S.week)}
function kyPmDlg(){const o=kyS(),p=kyPm(),v=kyPmV(),s=woSeason(),T=LL('🌱 Oma kasvimaa','🌱 Your garden plot'),eat={t:LL('🧺 Syö korillinen satoa','🧺 Eat a basket of harvest'),sub:LL('+10 energiaa · koreja ','+10 energy · baskets ')+(o.sato|0),fn:()=>{const q=kyS();if(!(q.sato>0))return;q.sato--;kyGain(10);log('good',LL('Söit oman maan satoa. +10 energiaa.','You ate from your own plot. +10 energy.'));woSfx('ok');renderHud();save()}},E=(o.sato|0)>0&&S.energy<100?[eat]:[];
 if(v===4)return openDlg({title:T,text:LL('Kasvimaa nukkuu lumen alla. Joku on jättänyt linnuille lyhteen.','The plot sleeps under the snow. Somebody has left a sheaf for the birds.')+(E.length?LL('<br>Kellarissa on satoa: ','<br>Harvest in the cellar: ')+o.sato+LL(' koria.',' baskets.'):''),opts:[...E,CLOSE]});
 if(v===0){if(woSi()<18)return openDlg({title:T,text:LL('Kivien reunustama maatilkku kotia vastapäätä. Multa on mustaa, ja lapio nojaa aitaan odottavan näköisenä. Mitä istutat?','A little plot edged with stones, across the road from home. The soil is black and the spade leans on the fence expectantly. What will you plant?')+(p&&p.h?LL('<br>Tämän vuoden sato on jo korjattu.','<br>This year\'s harvest is already in.'):''),
   opts:[...(p&&p.h?[]:Object.keys(KY_PK).map(k=>({t:KY_PK[k][0]+' '+KY_PK[k][1],sub:KY_PK[k][2]+LL(' · −4 energiaa',' · −4 energy'),dis:S.energy<4,fn:()=>{if(S.energy<4||kyPm())return;S.energy=cl(S.energy-4);kyS().pm={y:woYear(),k,w:S.week,c:0,lw:S.week,h:0};woSfx('pop');log('good',LL('Istutit kasvimaan. Sato korjataan syksyllä.','You planted the plot. The harvest comes in autumn.'));woToast(KY_PK[k][0]+LL(' Istutettu! Käy kastelemassa.',' Planted! Come back to water it.'));renderHud();save()}}))),...E,CLOSE]});
  return openDlg({title:T,text:p&&p.h?LL('Sato on korjattu ja maa käännetty. Lierot pitävät jatkot.','The harvest is in and the soil is turned. The earthworms are having the afterparty.'):LL('Tänä vuonna kasvimaa jäi rikkaruohoille. Niilläkin on oma rytminsä. Keväällä voi istuttaa taas.','This year the plot was left to the weeds. They have a rhythm of their own. You can plant again in spring.'),opts:[...E,CLOSE]})}
 const K=KY_PK[p.k];if(v===3){const n=Math.max(1,K[3]+1+Math.min(K[4],Math.floor((p.c|0)/2)));return openDlg({title:T,text:LL('Sato on kypsä! ','The harvest is ripe! ')+K[0]+' '+K[1]+'. '+LL('Hoidit maata '+(p.c|0)+' kertaa.','You tended the plot '+(p.c|0)+' times.'),opts:[{t:LL('Korjaa sato','Bring in the harvest'),sub:n+LL(' koria · +5 inspiraatiota',' baskets · +5 inspiration'),fn:()=>{const q=kyPm();if(!q||q.h)return;q.h=1;const z=kyS();z.sato=(z.sato|0)+n;z.st=(z.st|0)+n;kyGain(0,5);woSfx('ach',.7);log('good',LL('Korjasit kasvimaan sadon: ','You brought in the harvest: ')+n+LL(' koria. +5 inspiraatiota.',' baskets. +5 inspiration.'));renderHud();
   openDlg({title:K[0]+' '+n+LL(' koria satoa',' baskets of harvest'),text:LL('Kynnet mustina ja selkä suorana. Korin voi syödä itse, tai sen voi viedä kyläläiselle. Kylällä muistetaan, kuka toi perunoita.','Black fingernails, straight back. You can eat a basket yourself or take one to a villager. The village remembers who brought potatoes.'),opts:[CLOSE]});save()}},CLOSE]})}
 const did=p.lw===S.week;openDlg({title:T,text:(v===1?LL('Mullasta nousee pieniä vihreitä päitä. Ne nyökkäävät, kun kävelet ohi.','Little green heads are rising from the soil. They nod as you walk by.'):LL('Varret ovat jo polveen asti. Lehtien alla joku harjoittelee sirkutusta.','The stalks are knee-high already. Under the leaves something is practising its chirp.'))+'<br><small>'+K[0]+' '+K[1]+LL(' · hoidettu ',' · tended ')+(p.c|0)+LL(' kertaa · sato syksyllä',' times · harvest in autumn')+'</small>',
  opts:[{t:LL('💧 Kastele ja kitke','💧 Water and weed'),sub:did?LL('Tälle viikolle riittää','Enough for this week'):LL('−2 energiaa · parantaa satoa','−2 energy · improves the harvest'),dis:did||S.energy<2,fn:()=>{const q=kyPm();if(!q||q.lw===S.week||S.energy<2)return;q.lw=S.week;q.c=(q.c|0)+1;S.energy=cl(S.energy-2);woSfx('splash',.4);log('',LL('Kastelit ja kitkit kasvimaan.','You watered and weeded the plot.'));woToast(LL('💧 Kasvimaa kiittää.','💧 The plot says thanks.'));renderHud();save()}},...E,CLOSE]})}

// ---------- Ilmoitustaulu ja pihat ----------
function kyTaulu(){const h=woHp(),d=WO_HAP.find(q=>q.id===h.id),k=kyLavaSeur(),o=kyS(),L=[];woWk().kytl=1;
 if(d)L.push(d.e+' '+(h.done?'<s>'+d.n+'</s>':'<b>'+d.n+'</b>')+LL(' on tällä viikolla kylällä',' is in the village this week'));
 L.push('💃 '+LL('Lavatanssit Bileaukiolla: ','Dance at the Party Clearing: ')+'<b>'+(k===0?LL('tänään!','today!'):k===1?LL('ensi viikolla','next week'):k+LL(' viikon päästä',' weeks from now'))+'</b>');
 L.push('🪵 '+LL('Kyykkä: ','Kyykkä: ')+((o.kk.v|0)?LL('voittojasi ','your wins ')+o.kk.v+LL(', paras tulos ',', best score ')+(o.kk.b|0):LL('uusia heittäjiä kaivataan','new throwers wanted'))+(o.kk.m?' · 🏆 '+LL('Kerttu voitettu','Kerttu beaten'):''));
 const v=kyPmV();if(v===0&&woSi()<18&&!(kyPm()||{}).h)L.push('🌱 '+LL('Kasvimaa odottaa istuttajaa','The garden plot is waiting to be planted'));if(v===3)L.push('🧺 '+LL('Kasvimaan sato on kypsä','The garden plot is ripe'));
 const m=woK69MoonWk()-S.week;L.push('🌕 '+LL('Täysikuu: ','Full moon: ')+(m<=0?LL('tällä viikolla','this week'):m===1?LL('ensi viikolla','next week'):m+LL(' viikon päästä',' weeks from now')));
 openDlg({title:LL('📌 Kylän ilmoitustaulu','📌 Village notice board'),text:L.map(q=>'<div style="margin:3px 0">'+q+'</div>').join('')+'<br><i>'+rnd([LL('”Kadonnut: vasen saapas. Oikea etsii.”','“Lost: left boot. The right one is searching.”'),LL('”Myydään haitari. Syy: naapurit.”','“Accordion for sale. Reason: neighbours.”'),LL('”Kuka lainasi tikkaat? Olen yhä katolla. – Reiska”','“Who borrowed the ladder? I am still on the roof. – Reiska”'),LL('”Kirkon ovella kuvataan. Hymyilkää. – P. F.”','“Photography in progress at the church door. Smile. – P. F.”'),LL('”Kissa ei ole kadonnut. Kissa haluaa, että tiedätte sen.”','“The cat is not missing. The cat wants you to know that.”')])+'</i>',
  opts:[{t:LL('👥 Missä kyläläiset ovat?','👥 Where are the villagers?'),sub:LL('Kuka on missäkin juuri nyt','Who is where right now'),fn:kyLista},CLOSE]})}
function kyTupa(){const n=kyNpc('mummo'),w=woWk(),koti=n.on===false||Math.hypot(n.x-510,n.y-840)<140,T=LL('🏡 Kertun tupa','🏡 Kerttu\'s cottage');
 if(siKyOn('kerttula')&&koti&&n.on!==false)return siKyIn2('kerttula');
 openDlg({title:T,text:n.on===false?LL('Ikkunassa palaa yölamppu, ja kaihtimen takaa kuuluu radion kohina. Kerttu nukkuu. Seinäkello lyö kaksi kertaa liikaa.','A night lamp glows in the window and radio static drifts from behind the blind. Kerttu is asleep. The wall clock strikes two times too many.'):koti?LL('Ovi on raollaan, ja sieltä tulee kahvin ja pullan tuoksu.','The door is ajar, and out comes the smell of coffee and buns.'):LL('Ovella on lappu: ”Olen kylällä. Avain on siellä, missä se aina on.” Kukaan ei tiedä, missä se aina on.','There is a note on the door: “Out in the village. The key is where it always is.” Nobody knows where it always is.'),
  opts:[...(w.kyr||woSeason()===3?[]:[{t:LL('Maista pihan marjapensaasta','Taste the berry bush'),sub:LL('+3 energiaa (kerran viikossa)','+3 energy (once a week)'),fn:()=>{if(woWk().kyr)return;woWk().kyr=1;kyGain(3);log('good',LL('Maistoit Kertun marjapensaasta. +3 energiaa.','You tasted Kerttu\'s berry bush. +3 energy.'));woToast(LL('Karviainen. Naama meni solmuun.','Gooseberry. Your face tied itself in a knot.'));renderHud();save()}}]),CLOSE]})}
const siKyIn2=id=>{SI_IN[id]=SI_KY.R[id];sisaEnter(id)}; // ovi, joka ei ole kartan paikka (PLACES)
function kyReiska(){const w=woWk(),s=woSeason(),T=LL('🏚️ Reiskan piha','🏚️ Reiska\'s yard'),W=[LL('Reiskan vaimo avaa ikkunan. ”Soita se yksi taas, se jossa on lintu. Reiska väittää, ettei tiedä mistä puhun. Reiska hyräilee sitä suihkussa.”','Reiska\'s wife opens the window. “Play that one again, the one with the bird. Reiska claims not to know what I mean. Reiska hums it in the shower.”'),LL('Reiskan vaimo ojentaa ikkunasta kahvikupin, odottaa että juot, ja ottaa kupin takaisin. Mitään ei sanota. Se oli hyvä keskustelu.','Reiska\'s wife hands a cup of coffee through the window, waits while you drink and takes the cup back. Nothing is said. It was a good conversation.'),LL('Sisältä kuuluu basso. Se loppuu heti, kun koputat. ”Pesukone”, sanoo Reiskan vaimo oven raosta.','You hear bass from inside. It stops the moment you knock. “Washing machine,” says Reiska\'s wife through the crack of the door.')];
 openDlg({title:T,text:s===2?LL('Omenapuun alaoksat on syöty tasan hirven korkeudelta. Yläoksissa on vielä omenoita, ja Reiskan aita on muuten hieno.','The lower branches of the apple tree are eaten off at exactly moose height. There are still apples higher up, and Reiska\'s fence is otherwise very fine.'):s===3?LL('Omenapuuhun on ripustettu talipalloja. Yhdessä on hirven hampaan jäljet.','There are fat balls hanging in the apple tree. One has moose tooth marks.'):LL('Omenapuu kasvattaa uusia oksia. Aita sen ympärillä kasvaa nopeammin.','The apple tree is growing new branches. The fence around it is growing faster.'),
  opts:[...(s===2&&!w.kyo?[{t:LL('🍎 Poimi omena','🍎 Pick an apple'),sub:LL('+4 energiaa (kerran viikossa)','+4 energy (once a week)'),fn:()=>{if(woWk().kyo)return;woWk().kyo=1;kyGain(4);log('good',LL('Poimit Reiskan puusta omenan. Verho liikahti. +4 energiaa.','You picked an apple from Reiska\'s tree. A curtain moved. +4 energy.'));woToast(LL('🍎 Hapan ja hyvä.','🍎 Sour and good.'));renderHud();save()}}]:[]),{t:LL('Koputa','Knock'),fn:()=>{woWk().kyrk=1;openDlg({title:T,text:W[(S.week+(woDay*6|0))%3],opts:[CLOSE]})}},CLOSE]})}
function kyVaja(){const b=siwaBag(),w=woWk(),T=LL('🐟 Kaukon kalavaja','🐟 Kauko\'s fishing shed'),fin=(t)=>{renderHud();openDlg({title:T,text:t,opts:[CLOSE]});save()};
 openDlg({title:T,text:LL('Seinällä kuivuu verkkoja, ja savustuspönttö tuoksuu lepältä. Vajan kulmassa on radio, joka on ollut samalla taajuudella vuodesta 1988.','Nets are drying on the wall and the smoker smells of alder. In the corner is a radio that has been on the same frequency since 1988.'),
  opts:[{t:LL('Savusta kala','Smoke a fish'),sub:b.kala<1?LL('Ei kalaa repussa','No fish in your backpack'):LL('1 kala · +20 energiaa','1 fish · +20 energy'),dis:b.kala<1||S.energy>=100,fn:()=>{const q=siwaBag();if(q.kala<1)return;q.kala--;kyGain(20);woSfx('fire');log('good',LL('Savustit kalan Kaukon vajalla. +20 energiaa.','You smoked a fish at Kauko\'s shed. +20 energy.'));fin(LL('Kala on kullanruskea ja maistuu siltä, että kello pysähtyi. +20 energiaa.','The fish is golden brown and tastes like a stopped clock. +20 energy.'))}},
   {t:LL('Paikkaa verkkoa','Mend a net'),sub:w.kyn?LL('Verkko on tälle viikolle ehjä','The net is whole for this week'):LL('−3 energiaa · +5 €','−3 energy · +5 €'),dis:!!w.kyn||S.energy<3,fn:()=>{if(woWk().kyn||S.energy<3)return;woWk().kyn=1;kyGain(-3,0,0,5);kyAdd('kauko',1);woSfx('coin');log('good',LL('Paikkasit Kaukon verkkoa. −3 energiaa, +5 €.','You mended Kauko\'s net. −3 energy, +5 €.'));fin(LL('Solmut menevät kuin kuudestoistaosat. Kauko laskee ne ja nyökkää. ”Yksi puuttuu. Hyvä. Siitä pääsee se, joka ei ollut syötävä.” +5 €.','The knots go like sixteenth notes. Kauko counts them and nods. “One is missing. Good. That lets out the one not meant for eating.” +5 €.'))}},CLOSE]})}

// ---------- Asennus 3D-kartalle ----------
// Tontit [vasen, ylä, oikea, ala (ruutuja), esineen tunnus, x, y (m)], polut [leveys, x, y, …], esineet [tunnus, x, y (m), ehto]
/** @type {any[][]} */
const KY_TO=[[23,36,28,40,'kerttula',25.5,40.2],[5,14,10,18,'reiskala',7.5,18.2],[30,45,34,48,'kalavaja',32,48]];
const KY_TI=[[14,420,822,510,822],[12,150,366,150,424],[10,790,960,640,975]];
/** @type {any[][]} */
const KY_ES=[['omenapuu',10.9,19.3],['kyykkakentta',65,47.8],['tanssilattia',KY_LX,KY_LY,()=>kyLavaVk()],['ilmoitustaulu',48.6,22.6],
 ['kasvimaa_0',16.7,25,()=>kyPmV()===0],['kasvimaa_1',16.7,25,()=>kyPmV()===1],...Object.keys(KY_PK).flatMap(k=>[['kasvimaa_2'+k,16.7,25,()=>kyPmV()===2&&kyPmL()===k],['kasvimaa_3'+k,16.7,25,()=>kyPmV()===3&&kyPmL()===k]]),['kasvimaa_4',16.7,25,()=>kyPmV()===4],
 ...[[52.6,49.4],[57.2,49.7],[62.6,51.2],[73.6,54.2],[73.8,58.6]].map(p=>['heinaseivas',p[0],p[1],()=>woSeason()===1||woSeason()===2]),['heinakuorma',55.6,38.4,()=>woSeason()!==3],...[[50.2,30.6],[53.4,33.4]].map(p=>['kukkaketo',p[0],p[1],()=>woSeason()<2]),
 ...[[48.4,50.9],[50.9,50.9],[53.4,50.9],[59.9,50.9],[62.4,50.9],[64.9,50.9],[67.4,50.9]].map(p=>['riukuaita',p[0],p[1]]),['pyykkinaru',28.9,42.6,()=>woSeason()!==3],['mehilaiset',29.4,37.4,()=>woSeason()!==3]];
const KY_BL=[[14,24,2],[15,24,2],[16,24,2],[17,24,2],[18,24,2],[14,25,2],[15,25,2],[16,25,2],[17,25,2],[18,25,2],[48,22,2],[10,19,2],[55,38,2]]; // kiinteiden esineiden esteruudut
const KY_PO=[
 {id:'k85_tupa',t:'act',x:510,y:822,r:34,n:LL('Kertun tupa','Kerttu\'s cottage'),go:kyTupa},{id:'k85_reiska',t:'act',x:150,y:386,r:34,n:LL('Reiskan piha','Reiska\'s yard'),go:kyReiska,done:w=>w.kyrk&&(w.kyo||woSeason()!==2)},{id:'k85_vaja',t:'act',x:640,y:980,r:34,n:LL('Kaukon kalavaja','Kauko\'s fishing shed'),go:kyVaja,done:w=>w.kyn&&siwaBag().kala<1},
 {id:'k85_lava',t:'act',on:()=>kyLavaVk(),x:KY_LX*20,y:926,r:40,n:LL('Lavatanssit','Village dance'),go:kyLavaDlg},{id:'k85_kyykka',t:'act',x:1196,y:956,r:36,n:LL('Kyykkäkenttä','Kyykkä field'),go:kyKyDlg},{id:'k85_pelto',t:'act',x:334,y:538,r:34,n:LL('Oma kasvimaa','Your garden plot'),go:kyPmDlg,done:kyPmOk},{id:'k85_taulu',t:'act',x:972,y:470,r:32,n:LL('Ilmoitustaulu','Notice board'),go:kyTaulu,done:w=>w.kytl}];
function kyAsenna(){if(KY.on)return;KY.on=1;const G=WO_G,ix=(x,y)=>Math.floor(y)*WO_GW+Math.floor(x),tree=o=>(o.dr==='woDrTree'||o.dr==='woDrFt')&&!o.k69&&!o.k69o;
 // Puut pois tonteilta, poluilta ja talojen etupuolen näkymästä (katseen suunta +x, +y)
 const pois=o=>{const x=o.x/20,y=o.y/20;return KY_TO.some(([a,b,c,d,,u,v])=>x>a-1&&x<c+1&&y>b-1&&y<d+1||x-u+y-v>-.5&&x-u+y-v<8&&Math.abs(x-u-y+v)<4.2)||x>59.5&&x<71&&y>45&&y<50.5||x>13&&x<20&&y>23&&y<28||KY_TI.some(p=>woLineD(o.x,o.y,p,1)<20)};
 const gone=new Set();for(let i=WO_STAT.length-1;i>=0;i--){const o=WO_STAT[i];if(!tree(o)||!pois(o))continue;gone.add(o);WO_STAT.splice(i,1);if(G[ix(o.x/20,o.y/20)]===2)G[ix(o.x/20,o.y/20)]=0}
 for(const l of [WO_SQT,WO_SQT2])for(let i=l.length-1;i>=0;i--)if(gone.has(l[i]))l.splice(i,1);
 for(const p of KY_TI){WO_PATHS.push(p);for(let i=0;i<G.length;i++)if(G[i]===0&&woLineD(i%WO_GW*20+10,Math.floor(i/WO_GW)*20+10,p,1)<=Math.max(11,p[0]/2+3))G[i]=1}
 for(const [a,b,c,d] of [[55,42,61,46],[60,46,70,50]])for(let y=b;y<d;y++)for(let x=a;x<c;x++)if(G[ix(x,y)]===0)G[ix(x,y)]=1; // Hirvilavan edusta ja kyykkähiekka ovat tallattuja, eikä niissä kasva heinää
 for(const [a,b,c,d,id,x,y] of KY_TO){for(let j=b;j<d;j++)for(let i=a;i<c;i++)if(G[ix(i,j)]<2)G[ix(i,j)]=2;WO_STAT.push(/** @type {any} */({im:id,x:x*20,y:y*20,dr:'woDrKy'}))}
 for(const [x,y,t] of KY_BL)if(G[ix(x,y)]<2)G[ix(x,y)]=t;
 for(const [id,x,y,f] of KY_ES)WO_STAT.push(/** @type {any} */(Object.assign({im:id,x:x*20,y:y*20,dr:'woDrKy'},f?{on:f}:{})));
 WO_POI.push(.../** @type {any} */(KY_PO));
 const pa=WO_HAP.find(h=>h.id==='pelimanni');if(pa){pa.x=1256;pa.y=850}woVisC=null; // Paavo Hirvilavan vieressä
 for(const p of WO_PKP)if(!woFree(p.x,p.y,6)){const q={x:p.x,y:p.y};woUnstick(q);p.x=q.x;p.y=q.y}
 HK_PV_WP.splice(0,HK_PV_WP.length,[408,745],[396,800],[340,830],[285,808]);HK_PV.on=false; // Pahlavin partio uuden kirkon edustalla (kirkon kulma peittää oven, kun hän on itäseinällä)
 for(const id in KY_RT){const n=kyNpc(id);if(n){n.kys=null;n.upd=dt=>kyUpd(n,dt)}}}

// ---------- Skenevihko ja saavutukset ----------
if(typeof jReg==='function')jReg(()=>{const a=[];if(!S)return a;const o=kyS(),k=KY_F.filter(id=>kyLv(id)>=2).length;
 if(KY_F.some(id=>kyP(id)>0)&&k<KY_F.length)a.push({id:'k85_kaverit',g:'maailma',e:'💛',t:LL('Kylän kaverit','Village friends'),d:LL('Juttele kyläläisille joka viikko, auta heidän tarinoissaan ja vie satoa. Kaveri antaa lahjan, hyvä ystävä auttaa joka viikko.','Talk to the villagers every week, help with their stories and bring them harvest. A friend gives a gift, a good friend helps every week.'),s:'open',p:1,n:[k,KY_F.length]});
 if(KY.on&&kyLavaVk()&&!woWk().kyl)a.push({id:'k85_tanssit',g:'maailma',e:'💃',t:LL('Lavatanssit tänään','Village dance today'),d:LL('Tanssilattia on levitetty Bileaukiolle Hirvilavan eteen. Humppa alkaa illalla.','The dance floor is laid at the Party Clearing in front of Hirvilava. The humppa starts in the evening.'),s:'open',p:2});
 if(KY.on&&kyPmV()===3)a.push({id:'k85_sato',g:'maailma',e:'🧺',t:LL('Sato on kypsä','The harvest is ripe'),d:LL('Kasvimaa on kotisi eteläpuolella tien toisella puolella.','The garden plot is south of your home, across the road.'),s:'open',p:2});
 return a});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k85_ystava',e:'💛',n:LL('Hyvä ystävä','Good Friend'),d:LL('Ystävysty yhden kyläläisen kanssa kunnolla.','Become good friends with one villager.'),t:'s',c:()=>!!S.ky&&KY_F.some(id=>kyLv(id)>=3)},
 {id:'k85_koko',e:'🏘️',n:LL('Kylän oma','One of the Village'),d:LL('Ole kaveri kaikkien yhdentoista kyläläisen kanssa.','Be friends with all eleven villagers.'),t:'s',c:()=>!!S.ky&&KY_F.every(id=>kyLv(id)>=2)},
 {id:'k85_kyykka',e:'🪵',n:LL('Karttu kädessä','Bat in Hand'),d:LL('Voita kolme kyykkäpeliä.','Win three games of kyykkä.'),t:'s',c:()=>((S.ky?.kk?.v)|0)>=3},
 {id:'k85_mestari',e:'🏆',n:LL('Kertun voittaja','Kerttu\'s Conqueror'),d:LL('Voita Kerttu-mummo kyykässä.','Beat Granny Kerttu at kyykkä.'),t:'s',c:()=>!!S.ky?.kk?.m},
 {id:'k85_humppa',e:'💃',n:LL('Lavan kuningas','Humppa Royalty'),d:LL('Tanssi lavatansseissa 85 prosentin tarkkuudella.','Dance at the village dance with 85 percent accuracy.'),t:'s',c:()=>((S.ky?.la?.b)|0)>=85},
 {id:'k85_sato',e:'🥔',n:LL('Multasormi','Green Fingers'),d:LL('Korjaa kasvimaalta yhteensä viisi korillista.','Harvest five baskets from the garden plot in total.'),t:'s',c:()=>((S.ky?.st)|0)>=5}]);
