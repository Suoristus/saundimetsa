// ================= kasvot.js: hahmojen kasvokuvat dialogeihin =================
// Julkinen: kvPortrait(avain,tunnelma?) -> dataURL ('' jos ei kuvaa), kvCanvas(avain,tunnelma?) -> canvas|null,
// kvInfer(otsikko) -> avain|null, KV_MAP (avain -> otsikkomallit), KV_FACE (avain -> ulkonäkö).
// Mallit: pienet kirjaimet; '^' alussa = otsikon alku, muuten osuma mistä tahansa. Avain 'npc:Nimi' tekee nimestä riippuvaisen satunnaiskasvon.
// Ulkonäkö: sk iho, hr tukka, hs tukkatyyli (0 lyhyt,1 pitkä,2 rastat,3 mullet,4 irokeesi,5 saparot,6 kalju,7 nuttura,8 taaksepäin,9 polkka),
// sh paita, dt kuvio 0–3, hc kuvion väri, bd {c,l 0–3} parta, mu {c,big} viikset, ht {t,c,c2} päähine, gl lasit, ex lisät, age 0–2, sm hymy, kid lapsi.
const KV_SZ=96,KV_OL='#1a1020',KV_CACHE={},KV_NPCQ=[],KV_NPCMAX=48;
function kvNpcTrack(key){const k=String(key||'');if(!k.startsWith('npc:'))return;
 const i=KV_NPCQ.indexOf(k);if(i>=0){KV_NPCQ.splice(i,1);KV_NPCQ.push(k);return}
 KV_NPCQ.push(k);while(KV_NPCQ.length>KV_NPCMAX){const old=KV_NPCQ.shift();
  delete KV_CACHE[old+'|neutral'];delete KV_CACHE[old+'|happy'];
  delete KV_CACHE['u:'+old+'|neutral'];delete KV_CACHE['u:'+old+'|happy']}}
const KV_FACE={
 player:{sk:'#f2c9a0',hr:'#c66bff',br:'#8a40c0',hs:0,sh:'#7dff6a',dt:1,hc:'#15101f',ex:['phones'],sm:1,bg:['#2a1650','#120d26']},
 riekko:{sk:'#e8b890',hr:'#4a2e18',hs:1,sh:'#4a6b2a',bd:{c:'#4a2e18',l:2},ht:{t:'band',c:'#e2504c',c2:'#ffd84a'},gl:'round',gt:'rgba(255,170,60,.38)',ex:['anarch','beads'],sm:1,bg:['#3a2a10','#1a1208']},
 liekki:{sk:'#e6b48a',hr:'#d9541e',hs:4,sh:'#f08a1c',dt:2,hc:'#ffd84a',lip:'#c4172e',ex:['tatt','hoop'],sm:1,bg:['#5a1a0a','#1c0a10']},
 mohikaani:{sk:'#e0b08a',hr:'#3a2414',hs:3,sh:'#b8432f',dt:3,hc:'#e8d8a8',bd:{c:'#3a2414',l:0},ex:['feather','paint','beads'],bg:['#1e3a1a','#0c1a0c']},
 tuija:{sk:'#e8bfa0',hr:'#6a2a2a',hs:2,sh:'#2a2a3a',dt:1,hc:'#ff5fa8',lip:'#b02a5a',ex:['hoop','towel'],sm:1,bg:['#4a2a1a','#1a0e0a']},
 dimmu:{sk:'#d8b08c',hr:'#8a8a90',hs:6,sh:'#2a2f3a',bd:{c:'#a8a8b0',l:3},ht:{t:'fur',c:'#7a5a40',c2:'#c8b090'},age:2,ex:['furc'],bg:['#1a2a3a','#0a1018']},
 pahlav:{sk:'#e6b48a',hr:'#15101f',hs:0,sh:'#1b1b22',hc:'#8a8a96',ht:{t:'cap',c:'#0e0e12'},gl:'sun',ex:['hood','chain'],big:1,sm:1,bg:['#2a3a6a','#10142a']},
 pena:{sk:'#e0b08a',hr:'#1a1410',hs:4,sh:'#15131c',dt:3,hc:'#c4172e',bd:{c:'#1a1410',l:1},gl:'sun',ex:['scar'],age:1,bg:['#3a1020','#12060c']},
 tomi:{sk:'#d4a07a',hr:'#2b1d0e',hs:8,sh:'#2a2a3a',bd:{c:'#2b1d0e',l:0},gl:'round',gc:'#d8b84a',ex:['phones','chain'],pc:'#d8b84a',sm:1,bg:['#2a2a10','#0e0e06']},
 poliisi:{sk:'#e0a878',hr:'#2b1d0e',hs:0,sh:'#2d4a8a',mu:{c:'#2b1d0e'},ht:{t:'police',c:'#1c2a4a',c2:'#ffd84a'},age:1,bg:['#14204a','#080c1e']},
 taksi:{sk:'#d8a880',hr:'#5a4a3a',hs:0,sh:'#e8e04a',dt:1,hc:'#15101f',ht:{t:'cap',c:'#15101f'},mu:{c:'#5a4a3a'},age:1,sm:1,bg:['#3a3a10','#14140a']},
 faija:{sk:'#d8a880',hr:'#e8e8e8',hs:0,sh:'#3f5a3a',dt:3,hc:'#c8d8b0',bd:{c:'#dcdcdc',l:1},mu:{c:'#e8e8e8',big:1},age:2,bg:['#14301c','#08140c']},
 olio:{sk:'#d4a07a',hr:'#eeeeee',hs:1,sh:'#2d6cdf',dt:2,hc:'#ffb347',bd:{c:'#eeeeee',l:3},ht:{t:'wiz',c:'#5b2d9a',c2:'#ffd84a'},age:1,sm:1,bg:['#2a1650','#0e0a22']},
 kuukkeli:{sk:'#c68650',hr:'#2b1d0e',hs:0,sh:'#15131c',bd:{c:'#2b1d0e',l:0},ht:{t:'cap',c:'#2d6cdf'},ex:['phones'],pc:'#2d6cdf',sm:1,bg:['#0a2a4a','#06101e']},
 eemeli:{sk:'#f2c9a0',hr:'#d9b24a',hs:0,sh:'#4fc3ff',dt:2,hc:'#ffffff',kid:1,sm:1,ex:['freckles'],bg:['#1a3a4a','#0a1a24']},
 dolma:{sk:'#b07848',hr:'#cfcfcf',hs:5,sh:'#b8302f',dt:2,hc:'#ffd84a',ht:{t:'scarf',c:'#2d9a8a',c2:'#ffd84a'},age:2,sm:1,ex:['hoop','beads'],bg:['#2a4a3a','#0e1a14']},
 mahesh:{sk:'#9a6a40',hr:'#dddddd',hs:6,sh:'#f4f4f4',dt:3,hc:'#c8c8c8',mu:{c:'#e0e0e0',big:1},ht:{t:'topi',c:'#f4f4f4'},gl:'round',age:2,sm:1,bg:['#5a3a10','#1c1208']},
 kasimir:{sk:'#e6bc98',hr:'#15101f',hs:8,sh:'#20202c',hc:'#c4172e',gl:'round',gc:'#d8b84a',ex:['tie'],sm:1,bg:['#1a1a2a','#08080e']},
 reijo:{sk:'#e8b898',hr:'#d9b24a',hs:0,sh:'#2d6cdf',dt:1,hc:'#e2504c',ht:{t:'beanie',c:'#c4172e',c2:'#f4f4f4'},mu:{c:'#d9b24a',big:1},rosy:1,age:1,sm:1,bg:['#14304a','#08141e']},
 suorat:{sk:'#d8a880',hr:'#9a9a9a',hs:1,sh:'#6a4a2a',bd:{c:'#9a9a9a',l:1},gl:'round',ex:['cassette','phones'],age:2,bg:['#2a2010','#100c06']},
 ukko:{sk:'#d8a880',hr:'#cfcfcf',hs:1,sh:'#5a3d22',bd:{c:'#cfcfcf',l:3},ht:{t:'wiz',c:'#4a5a2a',c2:'#ffd84a'},age:2,bg:['#1e2a14','#0a1008']},
 ritu:{sk:'#e8c4a0',hr:'#4ac86a',hs:1,sh:'#2a6a4a',ht:{t:'circlet',c:'#ffd84a',c2:'#4fc3ff'},ex:['elf','hoop'],sm:1,bg:['#0e3a2a','#06140e']},
 sanna:{sk:'#f0c8a8',hr:'#ff7ad1',hs:9,sh:'#15101f',dt:1,hc:'#ffffff',gl:'frame',ex:['pin'],bg:['#3a1a3a','#140a14']},
 laina:{sk:'#c68650',hr:'#15101f',hs:8,sh:'#3a2a1a',bd:{c:'#15101f',l:0},gl:'sun',ex:['chain'],bg:['#3a3010','#14100a']},
 kike:{sk:'#e0a878',hr:'#7a4a1c',hs:0,sh:'#e2504c',ht:{t:'cap',c:'#4fc3ff'},ex:['phones','mic'],pc:'#15101f',sm:1,bg:['#1a3a5a','#0a141e']},
 kyosti:{sk:'#e0a878',hr:'#7a4a1c',hs:0,sh:'#5a5a3a',dt:3,hc:'#d8c27a',ht:{t:'cap',c:'#e2504c'},mu:{c:'#7a4a1c'},age:1,bg:['#3a2a1a','#14100a']},
 helmi:{sk:'#f2c9a0',hr:'#d9b24a',hs:7,sh:'#ff7ad1',worry:1,bg:['#3a1a3a','#140a1c']},
 jussi:{sk:'#e8b890',hr:'#eeeeee',hs:6,sh:'#f4f4f4',ht:{t:'sauna',c:'#e8dcc0'},rosy:1,age:2,sm:1,bg:['#4a2a1a','#1c100a']},
 pentti:{sk:'#d8a880',hr:'#9a9a9a',hs:0,sh:'#e2504c',bd:{c:'#9a9a9a',l:0},ht:{t:'beanie',c:'#4fc3ff',c2:'#f4f4f4'},rosy:1,age:2,bg:['#1a3a5a','#0a141e']},
 fanni:{sk:'#f2c9a0',hr:'#4fc3ff',hs:5,sh:'#7dff6a',ex:['phones'],pc:'#ff7ad1',sm:1,bg:['#1a1a4a','#0a0a22']},
 katu:{sk:'#c68650',hr:'#ff7ad1',hs:2,sh:'#c66bff',dt:1,hc:'#ffffff',ex:['hoop'],sm:1,bg:['#2a1a4a','#100a22']},
 sirpa:{sk:'#eec4a0',hr:'#c0392b',hs:7,sh:'#7a3a8a',dt:1,hc:'#ffffff',lip:'#b02a5a',gl:'frame',ex:['hoop'],sm:1,bg:['#4a2a4a','#1a0e1c']},
 linnea:{sk:'#e8bfa0',hr:'#9a9aa0',hs:7,sh:'#6a5a7a',gl:'round',age:1,sm:1,ex:['pin'],bg:['#3a3040','#14101a']},
 toivo:{sk:'#e0b08a',hr:'#3a2a1a',hs:0,sh:'#5a4a6a',bd:{c:'#3a2a1a',l:1},gl:'frame',age:2,bg:['#2a2030','#100c18']},
 aamu:{sk:'#d9a878',hr:'#2b1d0e',hs:7,sh:'#f4efe0',sm:1,rosy:1,ex:['beads'],bg:['#2a4a3a','#0e1a14']},
 mirri:{cat:1,bg:['#2a2a3a','#12121c']},
 // K14: Jörö "Teollisuus Emäs" Räikkönen – ystävällinen suomiviikinki: iso punottu parta, villapipo ja pohjoismaiskuvioinen villapaita
 joro:{sk:'#e8b890',hr:'#b5651d',br:'#7a4010',hs:1,sh:'#4f6a4a',dt:2,hc:'#e8dcc0',bd:{c:'#b5651d',l:3},ht:{t:'beanie',c:'#2f4a3a',c2:'#e8dcc0'},ex:['braid'],rosy:1,age:1,sm:1,big:1,bg:['#4a2a10','#1a0e06']},
 // Jörön vaimo: lämmin, nimetön; nuttura, kotikutoinen punainen villapaita ja takkatulen hohde
 joro_vaimo:{sk:'#f0c8a8',hr:'#c89a50',hs:7,sh:'#b44a5a',dt:2,hc:'#f4efe0',lip:'#c4586a',rosy:1,sm:1,ex:['hoop','beads'],bg:['#5a3018','#1c0e08']},
 // Israelin klubin omistaja: koominen saituri – aurinkolasit, kultaketju, kulta­hammas, laskin
 omistaja:{sk:'#d8a880',hr:'#2a2a2e',hs:8,sh:'#1c1c28',dt:3,hc:'#d8b84a',mu:{c:'#2a2a2e',big:1},gl:'sun',ex:['chain','calc','gtooth'],age:1,sm:1,bg:['#3a2e0a','#120e04']}};
// Kylän vakioväki: 3D-kuvat, varakasvot nimen mukaan
for(const k of ['mummo','pertti','reiska','tapsa','jonne','make','kelo','henna','sirkka','kauko'])KV_FACE[k]=kvGen(k);
KV_FACE.maybach=KV_FACE.tomi; // Tomi Maybach (California Homosapienss) = sama muotokuva kuin 'tomi'
const KV_PLAYER0=KV_FACE.player;
// Otsikkomallit (tarkistetaan järjestyksessä); pelkät emojit ovat liian monitulkintaisia, joten nimet ratkaisevat
const KV_MAP={
 player:[],
 riekko:['riekko','^🛒 siwa2000'],
 liekki:['liekki','^🔥 sammalsakeet','^🔥 isot bileet','^🔥 kuun kantofestivaali','^🔥 big party','^🔥 the big party','^🔥 big gig','^🔥 moon stump festival','^🔥 stump festival','^🔥 festival of the moon'],
 mohikaani:['mohikaan','mullet','^🪶','^🌀 opastusmatka','muistin polku','^🌀 guided trip','^🌀 orientation trip','^🌀 guided tour','memory trail','memory path','memory lane'],
 tuija:['tuija','^🍺 kantabaari'],
 dimmu:['dimmu','porokiri'],
 pahlav:['pahlav'],
 faija:['faija','stygeliitto'],
 olio:['o.l.i.o'],
 kuukkeli:['kuukkeli'],
 eemeli:['eemeli'],
 dolma:['dolma'],
 mahesh:['mahesh','chai-koju'],
 kasimir:['kasimir','kilpaileva manageri','rival manager','competing manager'],
 reijo:['reijo ranse','lapin ranse',"lapland ranse","lapland's ranse"],
 suorat:['suorat budit','niitty nauhat','straight buds','meadow tapes','niitty tapes'],
 ukko:['kanto-ukko','stump guy','stump geezer','stump old-timer','stump dude'],ritu:['rämeen ritu'/*nimi*/,'ramen ritu'],sanna:['zine-sanna','zine sanna'],laina:['laina-late'],kike:['keikka-kike','gig-kike','gig kike'],
 kyosti:['kirppis-kyösti'/*nimi*/,'flea-market kyösti'/*nimi*/,'flea market kyösti'/*nimi*/,'kirppis kyösti'/*nimi*/],helmi:['huolestunut helmi','worried helmi','anxious helmi','concerned helmi'],jussi:['löylyjussi'/*nimi*/,'sauna jussi','löyly-jussi'/*nimi*/],pentti:['pilkki-pentti','ice-fishing pentti','ice fishing pentti'],fanni:['fani-fanni','fan-fanni','fan fanni'],
 katu:['katusoittajat','street musicians','street performers','buskers'],sirpa:['kampaaja sirpa','sirpa','hairdresser sirpa','hairstylist sirpa','barber sirpa'],linnea:['pastori linnea','pastor linnea','reverend linnea','minister linnea'],toivo:['kanttori toivo','cantor toivo','church cantor toivo'],aamu:['opettaja aamu','teacher aamu'],mirri:['mirri'],
 // K14: Jörön vaimo ennen Jöröä (otsikko "Jörön vaimo" sisältää "jörö"); 'maybach' on alias 'tomi':lle (tomi-mallit tunnistavat Maybachin)
 joro_vaimo:['jörön vaimo'/*nimi*/,'jörön emäntä'/*nimi*/,'joron vaimo'/*nimi*/,'jörö\'s wife'/*nimi*/,'wife of jörö'/*nimi*/],joro:['jörö'/*nimi*/,'joro räikkönen'/*nimi*/,'teollisuus emäs'/*nimi*/,'^🍷 jörön tila'/*nimi*/,'^🍷 jörö'/*nimi*/],
 maybach:[],omistaja:['klubin omistaja','klubiomistaja','club owner','club-owner','^omistaja','^owner','^🕶️ omistaja','^🕶️ owner','^🕴️ omistaja','^🕴️ owner'],
 mummo:['kerttu-mummo','granny kerttu'],pertti:['postin pertti','postman pertti'],reiska:['naapurin reiska','neighbor reiska'],tapsa:['vakkari-tapsa','regular tapsa'],jonne:['harjoittelija jonne','intern jonne'],make:['työkaveri make'/*nimi*/,'coworker make'],kelo:['dj kelo'],henna:['hippi-henna','hippie henna'],sirkka:['sienestäjä-sirkka'/*nimi*/,'mushroomer sirkka'],kauko:['kalastaja-kauko','fisherman kauko'],
 pena:['"killer"','”killer”','“killer”'],tomi:['maybach'],poliisi:['^👮','^🚓'],taksi:['^🚕 taksi','^🚕 taxi','taksikuski','taxi driver']};

// ---------- Apurit ----------
function kvPlain(t){return String(t==null?'':t).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim()}
// Otsikosta avain: ensin nimikartta, sitten bilevieraiden nimestä johdettu yleiskasvo (🙋 Nimi ym.)
function kvInfer(title){const o=kvPlain(title),t=o.toLowerCase();if(!t)return null;
 for(const k in KV_MAP)for(const p of KV_MAP[k])if(p[0]==='^'?t.startsWith(p.slice(1)):t.includes(p))return k;
 const m=/^(?:🙋|🧙|🤩|🦺|🕴️?|🚧|😠|🎩|🧘)\s*(\S.{1,38})$/u.exec(o);
 // K15: toiminto- ja paikkaotsikot (🧘 Joogatunti, 🧘 Hengitystila, 🧘 Jooga: taso 2 …) eivät ole henkilöitä
 if(m&&/^(jooga|yoga|hengitys|breath|aloita|start|tunti|class|meditaa|gong|gongi)/i.test(m[1]))return null;
 return m?'npc:'+m[1]:null}
function kvGen(name){let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))%2147483646;const r=seeded(h+1),pk=a=>a[Math.floor(r()*a.length)];
 const hr=pk(['#2b1d0e','#7a4a1c','#d9b24a','#c66bff','#4fc3ff','#ff7ad1','#eeeeee']),sh=pk(['#e2504c','#ffb347','#4fc3ff','#c66bff','#7dff6a','#ff7ad1','#2d6cdf','#e8e04a']);
 return{sk:pk(['#f2c9a0','#e0a878','#c68650','#8d5a34']),hr,hs:pk([0,0,1,1,2,3,4,5,6,7,8,9]),sh,dt:Math.floor(r()*4),hc:pk(['#ffffff','#15101f','#ffd84a']),
  ht:r()<.3?{t:pk(['cap','beanie','cap','beanie','band','fur','topi']),c:pk(['#e2504c','#2d6cdf','#7dff6a','#c66bff','#7a5a40','#f4f4f4']),c2:'#f4f4f4'}:null,gl:r()<.2?pk(['round','sun','frame']):null,
  bd:r()<.2?{c:hr,l:Math.floor(r()*3)}:null,mu:r()<.12?{c:hr,big:r()<.5?1:0}:null,sm:r()<.5?1:0,age:Math.floor(r()*r()*3),big:r()<.14?1:0,
  ex:r()<.2?[pk(['freckles','hoop','beads','pin','tie'])]:[],bg:pk([['#2a1650','#14102a'],['#1a3a4a','#0a1a24'],['#3a1a3a','#140a14'],['#14301c','#08140c'],['#3a2a10','#14100a'],['#1a2a4a','#0a1220']])}}
// K12: pelaajan kasvot rakennetaan PLOOK:sta (hahmonluonti). Välimuisti tyhjenee kun ulkonäkö muuttuu.
let KV_PSIG='';
function kvPlayerLook(){return typeof PLOOK==='object'?pcSeasonLook(PLOOK):null}
function kvPlayerFace(L=kvPlayerLook()){if(!L||!L.cust)return null;const hc=L.hc||'#15101f',H={wiz:{t:'wiz',c:'#7443cc',c2:'#ffd84a'},beanie:{t:'beanie',c:hc,c2:'#f4f4f4'},cap:{t:'cap',c:hc},sauna:{t:'sauna',c:hc},fur:{t:'fur',c:hc,c2:'#c8b090'},band:{t:'band',c:hc,c2:'#ffd84a'},crown:{t:'crown',c:'#ffd84a',c2:'#e2504c'},tophat:{t:'tophat',c:hc},police:{t:'police',c:'#30466b',c2:'#ffd84a'}};
 const ex=[];if(L.acc==='bag')ex.push('bag');if(L.acc==='phones')ex.push('phones');if(L.acc==='chain')ex.push('chain');if(L.acc==='scarf')ex.push('nscarf');if(L.hood)ex.push('hood');
 return{custom:true,sk:L.skin,hr:L.hair,br:'#3a2a3a',hs:L.hs|0,sh:L.shirt,dt:L.hood?0:L.dt|0,hc,ht:H[L.hat]||null,gl:L.acc==='glasses'?'round':L.acc==='shades'?'sun':null,bd:L.acc==='beard'?{c:L.hair,l:1}:null,ex,big:L.big?1:0,sm:1,bg:['#2a1650','#120d26']}}
function kvPlayerSync(){const L=kvPlayerLook(),sig=JSON.stringify(L);if(sig===KV_PSIG)return;KV_PSIG=sig;for(const k in KV_CACHE)if(/^(u:)?player\|/.test(k))delete KV_CACHE[k];
 KV_FACE.player=kvPlayerFace(L)||KV_PLAYER0}
function kvSpec(k){if(k==='player')kvPlayerSync();if(!k)return null;if(KV_FACE[k])return KV_FACE[k];return String(k).startsWith('npc:')?kvGen(String(k).slice(4)):null}
function kvRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function kvFeather(g,x,y,a,len,col){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;ell(g,0,-len/2,3.6,len/2);g.strokeStyle=KV_OL;g.lineWidth=1;g.beginPath();g.ellipse(0,-len/2,3.6,len/2,0,0,7);g.stroke();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len+2);g.stroke();g.restore()}

// ---------- Kissa (Mirri) ----------
function kvCat(g,F,mood){const hap=mood==='happy',fur='#d9833a',dk='#a85a1c',OL=KV_OL;
 const bg=g.createLinearGradient(0,0,0,96);bg.addColorStop(0,F.bg[0]);bg.addColorStop(1,F.bg[1]);g.fillStyle=bg;g.fillRect(0,0,96,96);
 g.lineJoin='round';g.lineCap='round';g.fillStyle='rgba(255,255,255,.06)';ell(g,48,44,40,40);
 g.fillStyle=fur;g.strokeStyle=OL;g.lineWidth=1.8;
 [[22,46,26,14,42,26],[74,46,70,14,54,26]].forEach(a=>{g.fillStyle=fur;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.lineTo(a[4],a[5]);g.closePath();g.fill();g.stroke();
  g.fillStyle='#ff9ab0';g.beginPath();g.moveTo(a[0]+(a[2]<48?4:-4),a[1]-4);g.lineTo(a[2],a[3]+8);g.lineTo(a[4]+(a[2]<48?-1:1),a[5]+3);g.closePath();g.fill()});
 g.fillStyle='#e8a060';g.beginPath();g.moveTo(14,96);g.quadraticCurveTo(16,80,36,76);g.lineTo(60,76);g.quadraticCurveTo(80,80,82,96);g.closePath();g.fill();g.stroke();
 g.fillStyle=fur;g.beginPath();g.ellipse(48,52,29,25,0,0,7);g.fill();g.stroke();
 g.strokeStyle=dk;g.lineWidth=2.4;[[40,30,41,37],[48,28,48,36],[56,30,55,37],[19,50,26,51],[20,57,27,56],[77,50,70,51],[76,57,69,56]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()});
 g.fillStyle='#f4dcc0';ell(g,48,62,13,9);
 [37,59].forEach(x=>{if(hap){g.strokeStyle=OL;g.lineWidth=2.2;g.beginPath();g.arc(x,50,4.5,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  else{g.fillStyle='#d8e84a';ell(g,x,50,5,5.6);g.fillStyle=OL;ell(g,x,50,1.7,4.6);g.fillStyle='rgba(255,255,255,.8)';ell(g,x+1.4,48,1.2,1.2)}});
 g.fillStyle='#ff7a9a';poly(g,[44.5,57,51.5,57,48,61]);g.strokeStyle=OL;g.lineWidth=1.3;g.beginPath();g.moveTo(48,61);g.lineTo(48,64);g.moveTo(48,64);g.quadraticCurveTo(44,68,41,64);g.moveTo(48,64);g.quadraticCurveTo(52,68,55,64);g.stroke();
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;[[34,60,14,56],[34,63,14,64],[62,60,82,56],[62,63,82,64]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()})}

// ---------- Ihmiskasvo ----------
function kvFace(g,F,mood){
 const hs=F.hs|0,kid=!!F.kid,hap=mood==='happy',smile=hap||!!F.sm,worry=!!F.worry,hr=F.hr,sk=F.sk,ex=F.ex||[],ey=kid?51:47,my=kid?62:62,OL=KV_OL,age=F.age|0;
 const fill=c=>{g.fillStyle=c;g.fill()},line=(c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const bgc=F.bg||['#2a1650','#14102a'],bg=g.createLinearGradient(0,0,0,96);bg.addColorStop(0,bgc[0]);bg.addColorStop(1,bgc[1]);g.fillStyle=bg;g.fillRect(0,0,96,96);
 g.fillStyle='rgba(255,255,255,.07)';ell(g,48,42,40,40);g.lineJoin='round';g.lineCap='round';
 // takatukka
 if(hs===1){kvRR(g,21,20,54,70,15);fill(hr);line(OL,1.5)}
 else if(hs===3){kvRR(g,26,36,44,40,10);fill(hr);line(OL,1.5)}
 else if(hs===7){g.beginPath();g.ellipse(48,13,9,8,0,0,7);fill(hr);line(OL,1.4)}
 else if(hs===5){[18,78].forEach(x=>{g.beginPath();g.ellipse(x,54,8,15,0,0,7);fill(hr);line(OL,1.4)});g.fillStyle=F.hc||'#e2504c';ell(g,22,42,3.4,3);ell(g,74,42,3.4,3)}
 // vartalo
 const body=()=>{g.beginPath();g.moveTo(5,97);g.quadraticCurveTo(7,76,34,72);g.lineTo(62,72);g.quadraticCurveTo(89,76,91,97);g.closePath()};
 body();fill(F.sh);g.fillStyle='rgba(0,0,0,.17)';g.beginPath();g.moveTo(62,72);g.quadraticCurveTo(89,76,91,97);g.lineTo(66,97);g.closePath();g.fill();
 const dt=F.dt|0,hc=F.hc||'#fff';
 if(dt===1){g.fillStyle=hc;g.fillRect(10,84,76,5)}
 else if(dt===2){g.fillStyle=hc;[[20,88],[33,92],[63,92],[76,88],[48,94]].forEach(p=>ell(g,p[0],p[1],2.6,2.6))}
 else if(dt===3){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(47.4,84,1.2,13);g.fillStyle=hc;g.fillRect(22,90,8,5)}
 body();line(OL,2);
 if(ex.includes('zip')){g.strokeStyle='#e8e8e8';g.lineWidth=1.6;g.beginPath();g.moveTo(48,84);g.lineTo(48,97);g.stroke();g.fillStyle='#e8e8e8';ell(g,48,86,1.8,2.6)}
 if(hs===1){[[21,44],[65,44]].forEach(p=>{kvRR(g,p[0],p[1],10,44,5);fill(hr);line(OL,1.4)})}
 if(hs===2){g.lineCap='round';[[26,30,18,68],[30,28,25,74],[34,27,31,66],[70,30,78,68],[66,28,71,74],[62,27,65,66]].forEach(d=>{g.strokeStyle=OL;g.lineWidth=7.4;g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(d[2],d[3]);g.stroke();g.strokeStyle=hr;g.lineWidth=5.4;g.stroke()})}
 if(hs===9){[[22,34],[64,34]].forEach(p=>{kvRR(g,p[0],p[1],10,34,5);fill(hr);line(OL,1.4)})}
 if(ex.includes('furc')){g.fillStyle=F.ht?F.ht.c2:'#c8b090';[14,22,30,66,74,82].forEach((x,i)=>ell(g,x,77+(i%2)*3,7,5))}
 if(ex.includes('towel')){g.save();g.translate(21,82);g.rotate(-.35);g.fillStyle='#f4f4f4';g.fillRect(-13,-5,26,10);g.fillStyle='#4fc3ff';g.fillRect(-13,-2,26,2.6);g.strokeStyle=OL;g.lineWidth=1.2;g.strokeRect(-13,-5,26,10);g.restore()}
 if(ex.includes('tie')){g.fillStyle=hc;poly(g,[44.5,77,51.5,77,53,92,48,97,43,92]);g.fillStyle='rgba(0,0,0,.25)';poly(g,[48,77,51.5,77,53,92,48,97])}
 if(ex.includes('cassette')){kvRR(g,29,83,38,14,2);fill('#2a2018');g.fillStyle='#e8d8a8';g.fillRect(33,85,30,6);g.fillStyle='#2a2018';ell(g,40,88,2.4,2.4);ell(g,56,88,2.4,2.4)}
 if(ex.includes('anarch')){g.strokeStyle='#fff';g.lineWidth=1.4;g.beginPath();g.arc(68,88,6.2,0,7);g.stroke();g.fillStyle='#fff';g.font='700 9px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('A',68,88.6)}
 // laskin (omistaja): pieni taskulaskin olkapäällä, vihreä näyttö ja nappirivit
 if(ex.includes('calc')){g.save();g.translate(73,84);g.rotate(-.2);kvRR(g,-10,-12,20,26,2.4);fill('#2a2a34');line(OL,1.2);g.fillStyle='#9affa0';g.fillRect(-8,-10,16,6);g.fillStyle='#4a7a50';g.fillRect(-6,-9,9,1.4);
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){g.fillStyle=c===2&&r===2?'#ffd84a':'#c8c8d4';g.fillRect(-8+c*5.6,-2+r*4.8,4.2,3.4)}g.restore()}
 if(ex.includes('pin')){[['#ffd84a',17,89],['#7dff6a',26,93],['#ff5f7a',75,90]].forEach(p=>{g.fillStyle=p[0];ell(g,p[1],p[2],2.6,2.6);g.strokeStyle=OL;g.lineWidth=.8;g.stroke()})}
 // kaula
 g.fillStyle=sk;g.fillRect(40,56,16,20);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(40,56,16,9);
 g.beginPath();g.moveTo(38,72);g.lineTo(58,72);g.lineTo(48,85);g.closePath();fill(sk);g.beginPath();g.moveTo(38,72);g.lineTo(48,85);g.lineTo(58,72);line(OL,1.5);
 if(ex.includes('tatt')){g.fillStyle='#c4301c';g.beginPath();g.moveTo(53,76);g.quadraticCurveTo(49,68,54,61);g.quadraticCurveTo(54,66,58,64);g.quadraticCurveTo(61,71,56,76);g.closePath();g.fill();g.strokeStyle='#2a1a3a';g.lineWidth=.9;g.stroke()}
 if(ex.includes('beads')){['#ff5f7a','#ffd84a','#4fc3ff','#7dff6a','#c66bff','#ff5f7a','#ffd84a','#4fc3ff','#7dff6a'].forEach((c,i)=>{const t=i/8;g.fillStyle=c;ell(g,37+22*t,73+12*Math.sin(Math.PI*t),2.3,2.3)})}
 // huppu (Pahlav ym.): tumma huppu pään takana, nyörit edessä
 if(ex.includes('hood')){g.beginPath();g.ellipse(48,56,33,30,0,0,7);fill(F.sh);line(OL,1.8);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(48,52,27,27,0,0,7);g.fill();g.strokeStyle='#d8d8de';g.lineWidth=1.3;g.beginPath();g.moveTo(42,76);g.lineTo(41,92);g.moveTo(54,76);g.lineTo(55,90);g.stroke();g.fillStyle='#d8d8de';ell(g,41,93,1.4,1.8);ell(g,55,91.5,1.4,1.8)}
 if(ex.includes('bag')){
  g.beginPath();g.moveTo(24,72);g.lineTo(59,97);line(OL,9);line('#916341',6);line('#c58d54',1.5);
  g.fillStyle='#ffce62';g.fillRect(38,80,5,5)
 }
 if(ex.includes('nscarf')){const scarf=F.custom?'#c74858':hc;kvRR(g,30,68,36,11,5);fill(scarf);line(OL,1.5);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(34,74,28,2);kvRR(g,56,74,9,18,3);fill(scarf);line(OL,1.3);g.fillStyle='#ffcb66';g.fillRect(56,85,9,2)}
 if(ex.includes('chain')){g.strokeStyle='#ffd84a';g.lineWidth=2;g.beginPath();g.moveTo(36,72);g.quadraticCurveTo(48,92,60,72);g.stroke();g.fillStyle='#ffd84a';ell(g,48,85,3.4,3.4)}
 if(F.big){g.beginPath();g.ellipse(48,62,19,14,0,0,7);fill(sk);line(OL,1.6)}
 // korvat ja pää
 [28,68].forEach(x=>{if(ex.includes('elf')){g.fillStyle=sk;poly(g,[x+(x<48?3:-3),43,x+(x<48?-13:13),36,x+(x<48?2:-2),55]);g.strokeStyle=OL;g.lineWidth=1.3;g.stroke()}
  else{g.fillStyle=sk;g.beginPath();g.ellipse(x,48,4.2,6,0,0,7);fill(sk);line(OL,1.4)}});
 const hw=(kid?19:20)+(F.big?3:0);g.beginPath();g.ellipse(48,kid?48:46,hw,kid?20:23,0,0,7);fill(sk);line(OL,1.8);
 g.fillStyle='rgba(0,0,0,.1)';g.beginPath();g.ellipse(48,kid?48:46,hw,kid?20:23,0,-1.2,1.4);g.lineTo(48,46);g.fill();
 if(ex.includes('hoop')){g.strokeStyle='#ffd84a';g.lineWidth=1.6;[27,69].forEach(x=>{g.beginPath();g.arc(x,57,3.2,0,7);g.stroke()})}
 // tukka edessä
 const cap=(top,s)=>{g.beginPath();g.moveTo(27.5,47);g.quadraticCurveTo(25,top,48,top);g.quadraticCurveTo(71,top,68.5,47);g.quadraticCurveTo(66,35+s,57,33+s);g.quadraticCurveTo(48,38+s,39,33+s);g.quadraticCurveTo(30,35+s,27.5,47);g.closePath();fill(hr);line(OL,1.3);
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.3;g.beginPath();g.moveTo(35,top+5);g.quadraticCurveTo(44,top+1,52,top+2);g.stroke()};
 if(hs===4){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(48,42,21,Math.PI*1.05,Math.PI*1.95);g.fill();g.fillStyle=hr;poly(g,[40,29,37,13,44,21,47,3,52,21,59,12,57,29]);g.strokeStyle=OL;g.lineWidth=1.2;g.stroke()}
 else if(hs===6){g.fillStyle='rgba(255,255,255,.22)';ell(g,40,30,5,3)}
 else if(hs===8){cap(19,-3);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.4;[[40,24,36,33],[48,22,48,31],[56,24,60,33]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()})}
 else cap((hs===1||hs===2||hs===3?17:18)+(kid?7:0),hs===9?1:0);
 if(hs===2){[[31,31,26,54],[36,29,34,48],[65,31,70,54],[60,29,62,48]].forEach(d=>{g.strokeStyle=OL;g.lineWidth=6.4;g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(d[2],d[3]);g.stroke();g.strokeStyle=hr;g.lineWidth=4.6;g.stroke()})}
 // posket, silmät, kulmat, nenä
 g.fillStyle=F.rosy?'rgba(235,90,90,.42)':'rgba(235,100,100,.26)';ell(g,34,my-6,4.4,2.8);ell(g,62,my-6,4.4,2.8);
 [39,57].forEach(x=>{if(hap&&!worry){g.strokeStyle=OL;g.lineWidth=2.2;g.beginPath();g.arc(x,ey+1.6,3.2,Math.PI*1.12,Math.PI*1.88);g.stroke()}
  else{g.fillStyle=OL;ell(g,x,ey,2.4,kid?3.5:3);g.fillStyle='#fff';ell(g,x+.8,ey-1.1,.9,.9)}});
 g.strokeStyle=F.br||'rgba(35,22,22,.75)';g.lineWidth=2.4;g.beginPath();
 if(worry){g.moveTo(34,42);g.lineTo(44,38.6);g.moveTo(52,38.6);g.lineTo(62,42)}
 else if(hap){g.moveTo(34,41);g.quadraticCurveTo(39,37.5,44,40);g.moveTo(52,40);g.quadraticCurveTo(57,37.5,62,41)}
 else{g.moveTo(34,41);g.lineTo(44,40.2);g.moveTo(52,40.2);g.lineTo(62,41)}
 g.stroke();
 g.strokeStyle='rgba(60,25,20,.38)';g.lineWidth=1.3;g.beginPath();g.moveTo(48,ey+2);g.lineTo(46.4,my-6.5);g.lineTo(49.6,my-6.2);g.stroke();
 if(age>=1){g.strokeStyle='rgba(60,25,20,.28)';g.lineWidth=1;g.beginPath();[[29,ey,33,ey-2],[29,ey+3,33,ey+3],[67,ey,63,ey-2],[67,ey+3,63,ey+3],[40,my-6,38,my+1],[56,my-6,58,my+1]].forEach(l=>{g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3])});g.stroke()}
 if(age>=2){g.strokeStyle='rgba(60,25,20,.3)';g.lineWidth=1.1;g.beginPath();g.moveTo(38,33);g.quadraticCurveTo(48,31,58,33);g.moveTo(40,36);g.quadraticCurveTo(48,34.5,56,36);g.stroke()}
 if(ex.includes('freckles')){g.fillStyle='rgba(150,80,40,.55)';[[33,52],[36,54.5],[31,55],[63,52],[60,54.5],[65,55],[46,50],[50,50.5]].forEach(p=>ell(g,p[0],p[1],.9,.9))}
 if(ex.includes('paint')){g.strokeStyle='#ff5f7a';g.lineWidth=2.4;g.beginPath();g.moveTo(31,53);g.lineTo(42,51.5);g.moveTo(31,57.5);g.lineTo(41,56);g.moveTo(65,53);g.lineTo(54,51.5);g.moveTo(65,57.5);g.lineTo(55,56);g.stroke()}
 if(ex.includes('scar')){g.strokeStyle='rgba(170,60,60,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(35,36);g.lineTo(41,52);g.stroke()}
 // parta
 const bd=F.bd;if(bd){const l=bd.l|0,B=[71,77,91,95][l],Wd=[0,0,2,6][l];g.beginPath();g.moveTo(28-Wd,48);g.quadraticCurveTo(27-Wd,B-2,48,B);g.quadraticCurveTo(69+Wd,B-2,68+Wd,48);g.quadraticCurveTo(64,57,57,57.5);g.quadraticCurveTo(48,55,39,57.5);g.quadraticCurveTo(32,57,28-Wd,48);g.closePath();
  if(l===0){g.globalAlpha=.36;fill(bd.c);g.globalAlpha=1}
  else{fill(bd.c);line(OL,1.3);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.2;g.beginPath();[[40,66,38,B-7],[48,67,48,B-4],[56,66,58,B-7]].forEach(s=>{g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3])});g.stroke()}}
 // punotut partahapset (Jörö): kaksi lettiä parran alaosassa, kultaiset sidontarenkaat
 if(ex.includes('braid')&&bd){[40,56].forEach((x,k)=>{for(let i=0;i<5;i++){const cx=x+(i%2?1.7:-1.7)*(k?-1:1),cy=76+i*3.9;g.fillStyle=i%2?'#8a4a14':'#a05a1a';g.beginPath();g.ellipse(cx,cy,2.6,2.3,0,0,7);g.fill();g.strokeStyle='rgba(26,16,32,.55)';g.lineWidth=.7;g.stroke()}
  g.fillStyle='#ffd84a';ell(g,x,94,2.2,1.6);g.strokeStyle=OL;g.lineWidth=.7;g.stroke()})}
 const mu=F.mu||(bd&&bd.l>=1?{c:bd.c}:null);
 if(mu){g.fillStyle=mu.c;g.beginPath();g.moveTo(48,57);g.quadraticCurveTo(41,54,35,mu.big?66:60);g.quadraticCurveTo(41,mu.big?62:61,48,59.5);g.quadraticCurveTo(55,mu.big?62:61,61,mu.big?66:60);g.quadraticCurveTo(55,54,48,57);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=1;g.stroke()}
 // suu
 if(F.lip){g.fillStyle=F.lip;g.beginPath();g.ellipse(48,my+.5,5.6,2.6,0,0,7);g.fill()}
 if(smile&&!worry){g.fillStyle='#3a1218';g.beginPath();g.moveTo(41.5,my-1.5);g.quadraticCurveTo(48,my+9,54.5,my-1.5);g.closePath();g.fill();
  g.fillStyle='#fff';g.beginPath();g.moveTo(42.8,my-.9);g.lineTo(53.2,my-.9);g.quadraticCurveTo(48,my+2.8,42.8,my-.9);g.fill();g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(41.5,my-1.5);g.quadraticCurveTo(48,my+9,54.5,my-1.5);g.stroke();
  if(ex.includes('gtooth')){g.fillStyle='#ffd84a';g.fillRect(50.4,my-.8,2.4,2.4);g.strokeStyle=OL;g.lineWidth=.5;g.strokeRect(50.4,my-.8,2.4,2.4)}}
 else{g.strokeStyle=F.lip?'#5a0a1a':'rgba(70,20,20,.85)';g.lineWidth=2;g.beginPath();g.moveTo(42.5,my);g.quadraticCurveTo(48,my+(worry?-1.8:1.6),53.5,my);g.stroke()}
 // lasit
 if(F.gl==='round'){g.fillStyle=F.gt||'rgba(255,255,255,.14)';[39,57].forEach(x=>{g.beginPath();g.arc(x,ey,6.8,0,7);g.fill()});g.strokeStyle=F.gc||OL;g.lineWidth=2;[39,57].forEach(x=>{g.beginPath();g.arc(x,ey,6.8,0,7);g.stroke()});g.beginPath();g.moveTo(45.8,ey);g.lineTo(50.2,ey);g.stroke()}
 else if(F.gl==='frame'){g.strokeStyle=OL;g.lineWidth=2.6;g.fillStyle='rgba(255,255,255,.14)';[31,50].forEach(x=>{kvRR(g,x,ey-5.5,15,11,3);g.fill();g.stroke()});g.beginPath();g.moveTo(46,ey-1);g.lineTo(50,ey-1);g.stroke()}
 else if(F.gl==='sun'){g.fillStyle='#0c0a14';[30,50].forEach(x=>{kvRR(g,x,ey-5,16,11,3.5);g.fill()});g.strokeStyle='#0c0a14';g.lineWidth=2.2;g.beginPath();g.moveTo(46,ey-1);g.lineTo(50,ey-1);g.moveTo(30,ey-2);g.lineTo(26,ey-4);g.moveTo(66,ey-2);g.lineTo(70,ey-4);g.stroke();
  g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.4;g.beginPath();g.moveTo(33,ey-3);g.lineTo(37,ey-3);g.moveTo(53,ey-3);g.lineTo(57,ey-3);g.stroke()}
 // päähine
 const H=F.ht;if(H){const c=H.c,c2=H.c2||'#fff',dome=(y0,y1)=>{g.beginPath();g.moveTo(26,y1);g.quadraticCurveTo(24,y0,48,y0);g.quadraticCurveTo(72,y0,70,y1);g.closePath()};
  if(H.t==='cap'){dome(12,36);fill(c);line(OL,1.4);g.beginPath();g.moveTo(24,35);g.quadraticCurveTo(48,43,72,35);g.quadraticCurveTo(48,31,24,35);fill(c);g.fillStyle='rgba(0,0,0,.22)';g.fill();line(OL,1.4);g.fillStyle='rgba(255,255,255,.22)';ell(g,48,16,3,2)}
  else if(H.t==='beanie'){dome(10,36);fill(c);line(OL,1.4);kvRR(g,25,29,46,9,3);fill(c2);line(OL,1.2);g.fillStyle=c2;ell(g,48,9,4.6,4.6);g.strokeStyle=OL;g.lineWidth=1;g.stroke()}
  else if(H.t==='wiz'){g.beginPath();g.moveTo(22,37);g.lineTo(38,20);g.lineTo(56,2);g.lineTo(64,10);g.lineTo(74,37);g.closePath();fill(c);line(OL,1.4);g.fillStyle='rgba(0,0,0,.2)';poly(g,[56,2,64,10,74,37,60,37]);
   g.fillStyle=c2;poly(g,[31,31,67,31,69,35,29,35]);g.beginPath();g.ellipse(48,37,29,5.5,0,0,7);fill(c);line(OL,1.4);g.fillStyle=c2;ell(g,46,22,2.4,2.4);ell(g,53,14,1.8,1.8)}
  else if(H.t==='fur'){[[19,26],[64,26]].forEach(p=>{kvRR(g,p[0],p[1],13,42,6);fill(c);line(OL,1.4)});dome(8,38);fill(c);line(OL,1.4);kvRR(g,24,27,48,11,5);fill(c2);line(OL,1.3);
   g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();[[32,16,34,22],[44,12,45,19],[56,13,57,20],[64,17,62,23],[23,40,24,48],[73,40,72,48]].forEach(s=>{g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3])});g.stroke();g.fillStyle='#ffd84a';ell(g,48,33,2.6,2.6)}
  else if(H.t==='band'){g.beginPath();g.moveTo(27,36);g.quadraticCurveTo(48,30,69,36);g.lineTo(69,41);g.quadraticCurveTo(48,35,27,41);g.closePath();fill(c);line(OL,1.3);g.fillStyle=c2;ell(g,59,35.5,3.4,3.4);g.fillStyle='#e2504c';ell(g,59,35.5,1.4,1.4)}
  else if(H.t==='scarf'){g.beginPath();g.moveTo(25,48);g.quadraticCurveTo(20,10,48,10);g.quadraticCurveTo(76,10,71,48);g.quadraticCurveTo(66,32,48,31);g.quadraticCurveTo(30,32,25,48);g.closePath();fill(c);line(OL,1.4);g.fillStyle=c2;[[34,22],[48,17],[62,22],[40,27],[56,27]].forEach(p=>ell(g,p[0],p[1],1.8,1.8));poly(g,[66,38,77,56,71,59,63,43])}
  else if(H.t==='topi'){g.beginPath();g.moveTo(30,35);g.quadraticCurveTo(31,15,48,15);g.quadraticCurveTo(65,15,66,35);g.quadraticCurveTo(48,31,30,35);g.closePath();fill(c);line(OL,1.4);kvRR(g,30,30,36,6,2);fill('rgba(0,0,0,.14)');g.fillStyle=c;g.fillStyle='rgba(0,0,0,.12)';g.fillRect(31,31,34,4)}
  else if(H.t==='sauna'){g.beginPath();g.ellipse(48,34,25,5.5,0,0,7);fill('#cdbf9a');line(OL,1.3);kvRR(g,34,7,28,28,9);fill(c);line(OL,1.4);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(34,28,28,4)}
  else if(H.t==='police'){dome(14,36);fill(c);line(OL,1.4);g.beginPath();g.moveTo(24,35);g.quadraticCurveTo(48,45,72,35);g.quadraticCurveTo(48,31,24,35);fill('#0c1426');line(OL,1.3);g.fillStyle=c2;ell(g,48,24,3.4,3.4);g.strokeStyle=OL;g.lineWidth=.9;g.stroke()}
  else if(H.t==='crown'){g.beginPath();g.moveTo(29,34);g.lineTo(28,15);g.lineTo(38,24);g.lineTo(48,10);g.lineTo(58,24);g.lineTo(68,15);g.lineTo(67,34);g.closePath();fill(c);line(OL,1.4);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(29,30,38,4);g.fillStyle=c2;ell(g,48,27,3,3);ell(g,36,30,1.8,1.8);ell(g,60,30,1.8,1.8)}
  else if(H.t==='tophat'){g.beginPath();g.ellipse(48,35,27,5,0,0,7);fill('#15101f');line(OL,1.3);kvRR(g,33,4,30,31,2);fill('#15101f');line(OL,1.3);g.fillStyle=c;g.fillRect(33,26,30,6);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(36,6,4,19)}
  else if(H.t==='circlet'){g.strokeStyle=c;g.lineWidth=2.6;g.beginPath();g.moveTo(28,36);g.quadraticCurveTo(48,29,68,36);g.stroke();g.fillStyle=c2;ell(g,48,32.5,3,3);g.strokeStyle=OL;g.lineWidth=.9;g.stroke()}}
 // lisät päälle
 if(F.custom&&ex.includes('phones')){
  g.beginPath();g.moveTo(23,69);g.quadraticCurveTo(48,86,73,69);line(OL,8);line('#40334d',5);
  for(const x of [30,66]){
   g.fillStyle='#39314c';ell(g,x,77,9,11);line(OL,2);
   g.fillStyle='#77668e';ell(g,x,77,6,7);g.fillStyle='#c4acd8';g.fillRect(x-4,73,4,2)
  }
 }else if(ex.includes('phones')){g.strokeStyle=OL;g.lineWidth=5;g.beginPath();g.arc(48,44,26,Math.PI*1.04,Math.PI*1.96);g.stroke();g.strokeStyle=F.pc||'#15101f';g.lineWidth=3;g.stroke();
  [[18,38],[69,38]].forEach(p=>{kvRR(g,p[0],p[1],9,18,3);fill(F.pc||'#15101f');line(OL,1.3)})}
 if(ex.includes('mic')){g.strokeStyle=OL;g.lineWidth=1.8;g.beginPath();g.moveTo(22,55);g.quadraticCurveTo(24,67,38,67);g.stroke();g.fillStyle='#ddd';ell(g,40,67,2.6,2.6)}
 if(ex.includes('feather')){kvFeather(g,64,26,.55,26,'#ff5f7a');kvFeather(g,61,24,.2,30,'#4fc3ff');kvFeather(g,67,28,.95,24,'#ffb347')}}

on('assets',kind=>{if(kind==='img')for(const k in KV_CACHE)delete KV_CACHE[k]});
// ---------- Julkinen rajapinta ----------
function kvCanvas(key,mood){
 const F=kvSpec(key);if(!F)return null;mood=mood==='happy'?'happy':'neutral';
 const ck=key+'|'+mood;if(KV_CACHE[ck]!==undefined){kvNpcTrack(key);return KV_CACHE[ck]}
 let c=null;
 try{c=document.createElement('canvas');c.width=KV_SZ;c.height=KV_SZ;const g=c.getContext('2d');
  const img=pxImg(34),i=PX_FACES.indexOf(PX_ALIAS[key]||key);
  if(img&&i>=0&&!(key==='player'&&PLOOK.cust)){
   g.imageSmoothingEnabled=false;g.drawImage(img,20+i%4*78,22+Math.floor(i/4)*74,64,64,0,0,KV_SZ,KV_SZ)
  }else if(img){
   const small=spr(48,48,q=>{q.scale(.5,.5);if(F.cat)kvCat(q,F,mood);else kvFace(q,F,mood)});
   g.imageSmoothingEnabled=false;g.drawImage(small,0,0,KV_SZ,KV_SZ)
  }else if(F.cat)kvCat(g,F,mood);else kvFace(g,F,mood)
 }catch(e){c=null}
 kvNpcTrack(key);KV_CACHE[ck]=c;return c}
function kvPortrait(key,mood){
 const c=kvCanvas(key,mood);if(!c)return'';
 const ck='u:'+key+'|'+(mood==='happy'?'happy':'neutral');if(KV_CACHE[ck]!==undefined)return KV_CACHE[ck];
 let u='';try{u=c.toDataURL('image/png');if(typeof u!=='string')u=''}catch(e){u=''}
 KV_CACHE[ck]=u;return u}
// ---------- 3D-muotokuvat (K95) ----------
// Valmiit kuvat: assets/kuvat/hahmot/<avain>.webp (tools/kuvaamo.mjs piirtää ne samoista malleista kuin pelimaailman hahmot).
// Kuva-arkissa on vasemmalla kasvot ja oikealla silmät kiinni sekä kolme suuta. Mitat: proto3d/kuvaamo.js SHEET.
const KV_DIR='assets/kuvat/hahmot/',KV_KUVAT=PX_KUVAT.hahmot;
const KV_ARK={s:192,w:288,e:[58,60,96,42],m:[80,102,58,36]}; // [vasen, ylä, leveys, korkeus] kasvoissa
// Palan paikka arkissa: n 0 = silmät kiinni, 1–3 = suut
function kvPaikka(a,n){const w=a[2],h=a[3],y=n?KV_ARK.e[3]+(n-1)*h:0;return KV_ARK.s/(KV_ARK.w-w)*100+'% '+y/(KV_ARK.s-h)*100+'%'}
function kvPala(p,n){const s=KV_ARK.s,[x,y,w,h]=p,c=v=>v/s*100+'%';return'left:'+c(x)+';top:'+c(y)+';width:'+c(w)+';height:'+c(h)+';background-size:'+KV_ARK.w/w*100+'% '+s/h*100+'%;background-position:'+kvPaikka(p,n)}
// Sama hahmo toisella avaimella
const KV_SAMA={maybach:'tomi','npc:Udde':'udde','npc:Teno':'teno','npc:Kerem':'kerem','npc:Aylin':'aylin','npc:Cemal':'cemal','npc:Defne':'defne','npc:Hatice':'hatice','npc:Porras-Pena':'ta_pena','npc:Löyly-Liisa'/*nimi*/:'ta_liisa','npc:Makkara-Maija':'ta_maija','npc:Kerjäläinen'/*nimi*/:'kerjalainen'};
// Pelaaja ja satunnaiset vieraat kuvataan pelin aikana (proto3d/creator.js sheet). Kuva tulee dialogiin hetken päästä avaamisesta.
const KV_ARKIT=new Map();let kvNyt='';
function kvArkki(key){
 const g=window.CR_3D,id=key==='player'?key+JSON.stringify(window.SM3D?.getPlayerAppearance?.()||0):key;if(!g||!g.sheet)return null;
 const old=KV_ARKIT.get(id);if(old!==undefined)return old;
 KV_ARKIT.set(id,'');while(KV_ARKIT.size>24)KV_ARKIT.delete(KV_ARKIT.keys().next().value);
 setTimeout(()=>{Promise.resolve().then(()=>g.sheet(key)).then(c=>{const u=c?c.toDataURL('image/webp',.9):null;KV_ARKIT.set(id,u);
   for(const e of /** @type {any} */(document.querySelectorAll('#dlg .kv[data-w]')))if(e.dataset.w===kvNyt&&kvNyt===key){if(u){e.style.setProperty('--s','url('+u+')');e.removeAttribute('data-w')}else if(dlg)renderDlg()}
  }).catch(()=>KV_ARKIT.set(id,null))},30);
 return''}
// Puhuuko hahmo: dialogissa on lainausmerkeissä puhetta. Palauttaa suun kierrosten määrän (yksi kierros on 1,1 s).
function kvPuhe(d){if(typeof dlgShown!=='undefined'&&d===dlgShown)return 0;const q=kvPlain(d.text).match(/["”“„»][^"”“„»]{2,}/g);return q?Math.max(1,Math.min(5,Math.round(q[0].length/26))):0}
function kvSheet(key,src,small,n){return'<span class="kv'+(small?' kvs':'')+'" data-k="'+esc(key)+'"'+(src?'':' data-w="'+esc(key)+'"')+' aria-hidden="true"'+(src?' style="--s:url('+src+')"':'')+'><u></u><b></b>'+(n?'<i style="animation-iteration-count:'+n+'"></i>':'')+'</span>'}
function kvPackKey(t){
 const s=kvPlain(t).replace(/^[^\p{L}]+/u,'').toLowerCase();
 const names=/** @type {[RegExp,string][]} */ ([
  [/^simeoni\b/,'simeoni'],[/^marjaana\b/,'marjaana'],[/^archie( jacobson)?$/,'archie'],[/^sirke\b/,'sirke'],
  [/^tino( hartikainen)?$/,'tino'],[/^retu-pekko\b/,'retu'],[/^piristä ja korista$/,'pirista'],
  [/^(fani-fiia|fan fiia|fiia)$/,'fiia'],[/^(toimittaja |reporter )?kaisu$/,'kaisu'],
  [/^(kerjäläinen|beggar)$/,'kerjalainen'],[/^(klubin omistaja|club owner)$/,'omistaja']
 ]);
 const named=names.find(([pat])=>pat.test(s));
 return named?named[1]:null
}
function kvImg(d,small){
 let k=d.por;
 if(k===false)return'';
 if(k===undefined)k=kvPackKey(d.title)||kvInfer(d.title);
 if(!k)return'';
 const id=KV_SAMA[k]||k,still=typeof SETTINGS!=='undefined'&&SETTINGS&&SETTINGS.reduceFx,n=small||still?0:kvPuhe(d);
 if(KV_KUVAT.includes(id))return kvSheet(id,KV_DIR+id+'.webp',small,n);
 if(k==='player'||k.startsWith('npc:')){kvNyt=k;const u=kvArkki(k);if(u!==null)return kvSheet(k,u,small,n)}
 const u=kvPortrait(k,d.mood);
 // Paikallistiedostosta ladattua kuvaa ei aina saa lukea canvasilta takaisin.
 if(!u){
  const img=pxImg(34),i=PX_FACES.indexOf(PX_ALIAS[k]||k);
  if(!img||i<0||(k==='player'&&PLOOK.cust))return'';
  const w=img.naturalWidth,h=img.naturalHeight,x=20+i%4*78,y=22+Math.floor(i/4)*74;
  return '<span class="kv'+(small?' kvs':'')+'" aria-hidden="true" style="background-image:url('+pxUrl(34)+');background-size:'+w/64*100+'% '+h/64*100+'%;background-position:'+x/(w-64)*100+'% '+y/(h-64)*100+'%;image-rendering:pixelated"></span>'
 }
 return '<img class="kv'+(small?' kvs':'')+'" src="'+u+'" width="'+KV_SZ+'" height="'+KV_SZ+'" alt="">'
}

addCss('#dlg .kvb{display:flow-root;margin:0 0 4px}'+
 '#dlg .kv{float:left;width:calc(92px*var(--fk,1));height:calc(92px*var(--fk,1));margin:0 12px 4px 0;border-radius:14px;border:2px solid rgba(125,255,106,.55);background:#120d24;box-shadow:0 0 14px rgba(91,255,176,.2),0 2px 8px #0008}'+
 '#dlg .kvs{float:none;display:inline-block;vertical-align:middle;width:34px;height:34px;margin:-4px 8px -4px 0;border-radius:9px;border-width:1px}'+
 '#dlg .kvb p{margin:0 0 6px}'+
 '#dlg .kv[data-k]{position:relative;display:block;overflow:hidden;background:radial-gradient(circle at 50% 36%,#7a5ab4,#2c2158 74%);box-shadow:inset 0 0 22px #0a062455,0 0 14px rgba(91,255,176,.2),0 2px 8px #0008}'+
 '#dlg .kv.kvs[data-k]{display:inline-block}'+
 '#dlg .kv[data-k]>*{position:absolute;opacity:0;background-image:var(--s);background-repeat:no-repeat}#dlg .kv>u{inset:0;opacity:1!important;background-size:'+KV_ARK.w/KV_ARK.s*100+'% 100%}'+
 '#dlg .kv>b{'+kvPala(KV_ARK.e,0)+';animation:kv-b 4.6s steps(1) 1.4s infinite}#dlg .kv>i{'+kvPala(KV_ARK.m,1)+';animation:kv-m 1.1s steps(1) .25s 1}'+
 '@keyframes kv-b{0%{opacity:1}3%{opacity:0}61%{opacity:1}64%{opacity:0}100%{opacity:0}}'+
 '@keyframes kv-m{'+[[0,1],[11],[19,2],[31,3],[42],[50,1],[61,2],[73],[80,3],[90],[100]].map(([t,n])=>t+'%{'+(n?'opacity:1;background-position:'+kvPaikka(KV_ARK.m,n):'opacity:0')+'}').join('')+'}'+
 '@media (prefers-reduced-motion:reduce){#dlg .kv>*{animation:none}}'+
 '#dlg .kv{animation:kv-in .28s ease-out;image-rendering:auto;outline:1px solid rgba(255,255,255,.06);outline-offset:-3px}'+
 '@keyframes kv-in{from{opacity:0;transform:translateY(5px) scale(.94)}to{opacity:1;transform:none}}'+
 '@media (max-width:700px),(max-height:520px){#dlg .kv:not(.kvs){width:calc(66px*var(--fk,1));height:calc(66px*var(--fk,1));margin-right:10px;border-radius:10px}}');
