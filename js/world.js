// ================= world.js: kylän kartta ja säännöt (kylä, järvi, pelto, metsä). Näkymä: proto3d/ =================
// Julkinen: PLACES, wp, nearPlace(), updWorld(dt), enterPlace(id), SCREENS.world. Omat globaalit: WO_* / wo*.
// Tallennettava tila: S.wo={rec:[äänitys-id:t],seen:{…},pk:{w,n,got},wk:{w,…},ss:vuodenaika}. Tapahtuma: emit('worec',id,lista).
// K14: kartta laajeni 2000×1400 → 2600×1800 (vanha alue = WO_OW×WO_OH pysyy täsmälleen ennallaan; itäkaista ja eteläkaista ovat syvää metsää, ks. "K14: syvä metsä")
const WO_OW=2000,WO_OH=1400,WO_W1=2600,WO_H1=1800,WO_W=3400,WO_H=2400,WO_GW=170,WO_GH=120, // K51: kylä kasvoi (W1/H1 = K14-alueen rajat; vanhat generoinnit käyttävät niitä, ettei asettelu muutu)
WO_DOOR=30,WO_RECN=kpAuki()?20:18; // kaksi äänitystä on kaupungeissa
const PLACES=[
 {id:'home',x:420,y:320,e:'🏠',n:LL('Koti & studio','Home & Studio'),s:LL('Koti','Home')},
 {id:'shop',x:720,y:320,e:'🎛️',n:LL('Laitekauppa','Gear Shop'),s:LL('Kauppa','Shop')},
 {id:'bar',x:1060,y:320,e:'🍺',n:'Kantabaari',s:LL('Baari','Bar')},
 {id:'label',x:1340,y:300,e:'💿',n:LL('Levy-yhtiö','Record Label'),s:LL('Levy-yhtiö','Label')},
 {id:'job',x:1640,y:340,e:'🏭',n:LL('Varasto (päivätyö)','Warehouse (day job)'),s:LL('Varasto','Warehouse')},
 {id:'sauna',x:820,y:900,e:'🛖',n:'Sauna',s:'Sauna'},
 {id:'party',x:1160,y:800,e:'🎪',n:LL('Bileaukio','Party Clearing'),s:LL('Bileet','Party')},
 {id:'forest',x:1700,y:900,e:'🍄',n:LL('Metsäpolku','Forest Trail'),s:LL('Metsä','Forest')},
 {id:'mohi',x:1860,y:1210,e:'🪶',n:LL('Mohikaanin mökki','Mohikaani\'s Cabin'),s:LL('Mökki','Cabin')},
 {id:'siwa',x:580,y:530,e:'🛒',n:'Siwa2000',s:'Siwa'},
 {id:'lampi',x:1260,y:640,e:'🎣',n:LL('Metsälampi','Forest Pond'),s:LL('Lampi','Pond')},
 {id:'matka',x:1500,y:540,e:'🚌',n:LL('Matkat & pysäkki','Travel & Bus Stop'),s:LL('Matkat','Travel')},
 {id:'joro',x:2400,y:1620,e:'🍷',n:LL('Jörön tila','Jörö\'s Homestead'),s:'Jörö'/*nimi*/}]; // K14: syvällä kaakkoismetsässä, polku alkaa Metsäpolulta
const wp={x:450,y:400,tx:null,ty:null,auto:null,path:null,pi:0,stuck:0,tries:0};

// ---------- Kartan geometria ----------
const WO_LAKE=[[430,1090,250,150],[600,1030,140,95],[300,1160,150,100]],WO_ISLE=[430,1100,46,34],WO_FIELD=[1000,1020,1420,1300];
const WO_BROOK=[270,0,235,180,240,430,215,640,250,840,300,1000];
const WO_PATHS=[ // [leveys, x,y, x,y …]; leveys<14 = kapea metsäpolku
 [26,60,430,420,430,900,430,1340,430,1640,430],
 [18,420,352,420,430],[18,720,352,720,430],[18,1060,352,1060,430],[18,1340,332,1340,430],[18,1640,372,1640,430],[18,580,430,580,562],
 [22,900,430,900,700,1000,870,1160,870,1400,900,1700,940],
 [18,1160,832,1160,870],[18,900,700,880,860,880,945,820,945],[16,820,945,780,1050],
 [12,880,945,900,1100,880,1210],[16,1160,870,1160,1020],
 [10,60,430,90,640,110,880],[10,1700,940,1780,1060,1760,1240,1860,1240],[10,1640,430,1790,440,1860,260,1870,215],
 [10,1400,900,1500,765],[10,1700,940,1900,800,1920,765],
 [16,1260,430,1260,672],[18,1500,430,1500,572], // lampi ja matkatoimisto
 [10,1760,1240,1700,1250,1660,1254]]; // polku kivikehälle (mökki seisoi ennen kehän päällä)
const WO_NPO=WO_PATHS.length; // vanhat polut (K14-laajennuksen polut lisätään perään; vanha puu- ja eläinasettelu käyttää vain vanhoja)
// K14: syvän metsän polut. Jörön polku alkaa Metsäpolun solmusta (1780,1060), kiemurtelee itään ja kaakkoon, ylittää suon pitkospuilla ja puron, ja päättyy Jörön pihalle.
WO_PATHS.push(
 [10,1780,1060,1870,1100,1950,1090,2030,1120,2090,1190,2070,1290,2060,1380], // Jörön polku, osa 1
 [10,2346,1380,2372,1450,2336,1540,2326,1640,2352,1666,2400,1668], // osa 2: pitkospuiden jälkeen pihalle
 [8,2030,1120,2060,1070,2140,1040,2190,1000], // sivupolku sammalkivelle
 [8,2064,1384,2030,1428], // sivupolku lakkasuolle
 [8,1870,215,1900,150,1990,120,2070,190,2150,300,2260,350,2340,300], // koillinen: kolopuulle
 [8,900,1100,960,1160,990,1260,1030,1350,1110,1440,1200,1520,1320,1600]); // etelä: Hiljaiselle aukiolle
// K45: tiet kirkolle ja joogapaikalle (vain lisäyksiä: vanha metsäasettelu ei muutu).
WO_PATHS.push(
 [16,420,430,420,812], // kirkkotie: risteys kodin tien kohdalta etelään
 [14,420,648,292,648,284,598], // kirkon ovelle
 [14,420,800,394,800], // joogapaikan ovelle (ovi itäseinällä)
 [16,890,797,856,797]); // laitekaupan ovelle saunatieltä (kauppa siirretään alempana)
const WO_PATHS0=WO_PATHS.slice(0,WO_NPO);
const WO_KK=[1660,1254]; // kivikehän keskipiste
const WO_PLANK=[[26,200,430,280,430],[20,640,1050,780,1050]]; // silta ja laituri: [leveys,x0,y,x1,y]
const WO_NPL=WO_PLANK.length;
WO_PLANK.push([14,2056,1380,2346,1380]); // Jörön pitkospuut suon ja puron yli
const WO_PLANK0=WO_PLANK.slice(0,WO_NPL);
const WO_BROOK2=[2330,1060,2290,1180,2300,1290,2290,1400,2260,1520,2250,1640,2270,1800]; // syvän metsän puro
const WO_BOG=[[2160,1385,78,46],[2085,1495,46,28],[2230,1290,42,26]]; // pieni suo (altaat)
const WO_ROCKS=[[2200,520,64,36],[2440,620,58,34],[2160,880,46,28],[2480,860,52,32],[2420,180,60,34],[2520,400,50,30],[2490,1300,44,26],[2180,1690,44,26],[600,1620,80,44],[1450,1480,70,40],[1650,1700,60,34],[900,1700,70,36],[300,1550,60,34],[1750,1560,56,32],[1000,1640,60,34]]; // kalliot ja jättikivet (este)
const woSegD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
const woLineD=(px,py,a,o)=>{let m=1e9;for(let i=o;i<a.length-2;i+=2)m=Math.min(m,woSegD(px,py,a[i],a[i+1],a[i+2],a[i+3]));return m};
const woOnIsle=(x,y)=>((x-WO_ISLE[0])/WO_ISLE[2])**2+((y-WO_ISLE[1])/WO_ISLE[3])**2<1;
const woInLake0=(x,y)=>!woOnIsle(x,y)&&WO_LAKE.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1); // vanha muoto: vain metsän arvontaan (puuasettelu ei muutu)
// K57: järven muoto maailman tasossa: vasen yläkulma [X0,Y0], mittakaava S. Vesi ja ranta-alue 4 yksikön ruuduissa, RLE riveittäin (alkaa nollilla).
const WO_LKI=[133,793,0.61],WO_LKC=4,WO_LKN=157,WO_PIER2=[22,598,1109,746,1109]; // laituri kuvassa
function woRle(s){const N=WO_LKN,a=new Uint8Array(N*N);s.split(',').forEach((row,r)=>{let c=0,v=0;for(const k of row.split('.')){for(let i=0;i<+k&&c<N;i++)a[r*N+c++]=v;v^=1}});return a}
const WO_LKW=woRle('157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,87.1.69,87.5.1.2.62,85.13.59,84.16.57,83.20.54,43.1.3.2.27.1.1.1.4.21.53,34.8.1.9.22.2.1.28.5.1.3.1.42,33.21.6.3.9.2.1.30.5.1.2.4.3.1.36,33.33.1.1.3.48.38,32.93.32,30.94.3.3.27,23.2.1.1.1.1.1.96.1.3.27,21.110.26,20.112.25,12.1.2.119.23,14.124.19,13.126.18,13.126.18,12.127.18,12.1.1.125.18,11.1.1.127.17,10.131.16,10.1.1.130.2.1.12,12.130.2.2.11,11.135.11,11.135.11,11.135.11,11.136.10,7.40.1.99.10,8.35.9.94.11,9.32.12.93.11,9.31.15.91.11,9.29.17.91.11,9.29.18.59.2.29.11,8.30.19.58.42,8.30.19.58.42,7.31.19.58.42,6.31.20.58.42,6.31.20.58.42,6.31.20.58.42,6.32.18.61.2.10.2.8.2.7.9,7.32.16.62.2.10.1.9.2.6.10,8.32.15.91.11,9.32.13.92.11,9.34.10.93.11,9.37.3.97.11,9.1.1.134.1.1.10,9.1.1.1.2.132.11,9.1.1.1.2.131.12,9.1.1.1.1.132.12,10.2.1.1.1.130.12,14.1.1.127.14,14.1.1.126.15,15.127.15,15.125.1.1.15,13.1.1.125.1.1.15,13.126.18,15.122.20,16.120.21,16.118.23,16.95.2.1.2.18.23,18.93.2.1.2.1.1.1.1.13.24,19.43.1.1.1.46.2.1.1.2.2.5.4.3.26,21.39.1.1.1.1.1.44.1.3.2.1.4.1.36,27.25.6.1.5.1.1.41.1.2.1.2.1.1.42,28.20.18.42.49,30.14.21.34.3.6.7.1.41,34.9.24.29.9.1.1.1.7.1.41,38.3.28.24.64,73.16.68,75.12.70,77.8.72,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157');
const WO_LKS=woRle('157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,89.4.1.3.60,83.19.55,81.22.54,30.3.45.34.45,27.8.1.1.1.1.39.36.43,24.17.2.1.29.1.1.1.1.39.41,23.23.22.1.1.47.40,21.27.17.56.36,20.29.13.72.23,19.37.1.80.20,15.124.18,14.126.17,13.127.17,11.131.15,9.133.15,9.133.15,9.134.14,8.136.13,8.138.11,8.140.9,6.143.8,6.144.7,6.144.7,7.143.7,7.144.6,6.145.6,5.146.6,4.148.5,4.148.5,3.149.5,3.148.6,3.149.5,2.150.5,2.150.5,2.152.3,1.154.2,1.155.1,2.153.2,2.153.2,3.152.2,3.152.2,3.151.3,2.152.3,2.153.2,2.153.2,1.154.2,2.153.2,1.154.2,1.154.2,1.153.3,1.153.3,1.152.4,2.151.4,2.151.4,2.151.4,3.150.4,2.152.3,2.152.3,4.150.3,4.149.4,4.149.4,4.149.4,5.147.5,5.146.6,5.145.7,5.145.7,7.143.7,7.142.8,7.141.9,9.138.10,10.136.11,10.136.11,11.134.12,11.132.14,12.128.17,14.126.17,15.124.18,16.108.1.11.21,18.103.8.1.1.2.24,20.33.1.1.1.63.38,22.1.1.2.1.19.1.2.2.1.7.41.3.14.40,28.17.17.36.8.9.42,30.13.22.32.14.1.45,34.1.2.4.26.28.62,70.2.1.16.68,75.1.1.7.1.1.71,80.1.76,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157,157');
const woLkAt=(m,x,y)=>{const c=Math.floor((x-WO_LKI[0])/WO_LKC),r=Math.floor((y-WO_LKI[1])/WO_LKC);return c>=0&&r>=0&&c<WO_LKN&&r<WO_LKN?m[r*WO_LKN+c]:0};
const woInLake=(x,y)=>woLkAt(WO_LKW,x,y)===1;
const woLkShore=(x,y)=>woLkAt(WO_LKS,x,y)===1||woInLake(x,y);
const woInBog=(x,y)=>WO_BOG.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1);
const woInRock=(x,y)=>WO_ROCKS.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1);
// K14: syvän metsän puutiheys (vanha alue käyttää woDens-funktiota sellaisenaan): reunoilla tiheä kehys, sisällä harvempaa kuin vanhassa reunassa
function woDens2(x,y){const W=WO_W1,H=WO_H1;return x<50||y<50||x>W-50||y>H-50?.62:x<110||y<110||x>W-110||y>H-110?.4:.27}
function woDens(x,y){return x<50||y<50||x>WO_OW-50||y>WO_OH-50?.62:y<170?.3:x>1430&&(y>540||y<240)?.27:x>1780?.27:x<205?.2:y>1325?.3:x<1000&&y>1255?.2:y>200&&y<560&&x>280&&x<1720?.018:.04}

// ---------- Vuodenaika, vuorokausi, sää ----------
const WO_SEAS=[LL('Kevät','Spring'),LL('Kesä','Summer'),LL('Syksy','Autumn'),LL('Talvi','Winter')],WO_WXN={clear:LL('pouta','clear'),rain:LL('sadetta','rain'),fog:LL('sumua','fog'),snow:LL('lumisadetta','snowfall')};
// Viikko alkaa kylässä aamusta, mutta oikean vuodenvaihteen aikaan iltapäivästä, jotta raketit ehtii nähdä (K127)
const woAamu=()=>uvAika()?.58:.34;
let woDay=woAamu(),woToastT=0,woToastS='',woTrip=0,woNearC=null,woPkC=null,woBite=0,woBiteW=-1;
// kosketus: woAuto = napautettu kohde ({n:hahmo}|{q:poi}), johon kävellään ja jonka kanssa toimitaan perillä; woVisC = viikon vieraiden välimuisti
// näkymän koko maailmayksiköissä (VW×VH) ja piirtoskaala (VZ = canvas-pikseliä / yksikkö). Työpöydällä aina W×H ja 1; mobile.js asettaa mobiilissa näytön kuvasuhteen mukaan. woTopL/woTopR: HUD-peitto (yksikköjä) vasemmassa/oikeassa yläkulmassa.
let VW=W,VH=H,VZ=1,woTopL=0,woTopR=0,woBottom=0;
let woAuto=null,woVisC=null;const WO_NONE=[],woMb=()=>typeof MB!=='undefined'&&!!MB,woFs=n=>woMb()?Math.max(16,n):n;
function woWoy(){const w=Math.floor(wkPos()*52/48+9.75);return w>52?w-52:w} // oikea kalenteriviikko: kevät alkaa viikolta 9, joulu on viikko 52 (K91)
function woSeason(){if(typeof caSeason==='function')return caSeason(); // yksi kalenteri koko pelille (career.js: 48 vk vuosi)
 const w=woWoy();return w>=22&&w<=35?1:w>=36&&w<=47?2:w>=12&&w<=21?0:3} // 0 kevät,1 kesä,2 syksy,3 talvi
function woHash(a,b){let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function woWeather(){const s=woSeason(),r=woHash((S&&S.week)||1,7);
 return s===3?(r<.4?'snow':r<.5?'fog':'clear'):s===1?(r<.2?'rain':r<.3?'fog':'clear'):s===2?(r<.4?'rain':r<.62?'fog':'clear'):(r<.3?'rain':r<.45?'fog':'clear')}
function woNight(){const c=Math.cos(woDay*6.2832),s=woSeason(),k=s===1?(c-.8)/.2:s===3?(c+.42)/.5:(c+.05)/.5;return Math.max(0,Math.min(1,k))} // 0 päivä … 1 pimein
function woAurora(){return woSeason()===3&&woWeather()==='clear'&&woNight()>.5}

// ---------- Tallennettava tila ----------
function woS(){const o=S.wo&&typeof S.wo==='object'?S.wo:(S.wo={});if(!Array.isArray(o.rec))o.rec=[];if(!o.seen||typeof o.seen!=='object')o.seen={};return o}
function woPk(){const o=woS();if(!o.pk||o.pk.w!==S.week||!o.pk.got)o.pk={w:S.week,n:0,got:{}};return o.pk}
function woWk(){const o=woS();if(!o.wk||o.wk.w!==S.week)o.wk={w:S.week};return o.wk}
function woToast(t){woToastS=t;woToastT=2.8;if(typeof b3Toast==='function')b3Toast(t)} // K72: 3D-tilassa myös HTML-ilmoitus
function woBlip(){try{const a=actx(),t=a.currentTime;[0,.09,.18].forEach((d,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=660*Math.pow(1.26,i);
 g.gain.setValueAtTime(.12,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.15);o.connect(g).connect(master);o.start(t+d);o.stop(t+d+.17)})}catch(e){}}

// ---------- K12: pelaajan hahmo (suojatut kutsut), kylän kehitys pelaajan maineen myötä ----------
// Pelaajan hahmo: pcHas/pcArtist/pcCall/pcLogoImg tulevat gfx.js:stä; kaikki kutsut suojattu (kehitys on rinnakkaista, S voi olla null).
const woPcHas=()=>{try{return typeof pcHas==='function'&&!!pcHas()}catch(e){return false}};
const woArt=()=>{try{return typeof pcArtist==='function'?String(pcArtist()||''):''}catch(e){return ''}};
const woCall=()=>{try{return typeof pcCall==='function'?String(pcCall()||''):''}catch(e){return ''}};
const woArtE=()=>esc(woArt()),woCallE=()=>esc(woCall()); // HTML-dialogeihin (käyttäjän kirjoittama nimi)
const woFans=()=>Math.max(0,(S&&+S.fans)||0);
// kylän aste maineen (fanien) mukaan: 0 tuntematon … 5 pyhiinvaelluskohde. Pelkkä näkymä, ei vaikuta tasapainoon.
const WO_TIERS=[0,60,250,800,2000,5000];
function woTier(){const f=woFans();let t=0;for(let i=1;i<WO_TIERS.length;i++)if(f>=WO_TIERS[i])t=i;return t}
function woYear(){return wkYr()+1}
function woNextGig(){try{if(!S||!Array.isArray(S.offers))return null;let b=null;for(const o of S.offers)if(o&&o.acc&&o.w>=S.week&&(!b||o.w<b.w))b=o;return b}catch(e){return null}}
// sadonkorjuujuhla: syksyn 4. viikko joka vuosi
function woFest(){return woSeason()===2&&wkN()%12===3}
// pelaajasidonnaisten kuvien välimuisti: tyhjenee kun hahmo/logo muuttuu (emit('pc'))
let WO_PCC={};

// ---------- Kenttä-äänitykset, salapaikat, kyltit ----------
const WO_REC={
 puro:{n:LL('Puron solina','Babbling Brook'),d:LL('Puro solisee sillan alla sopivasti epätahtiin – täydellistä taustakohinaa suvantokohtaan.','The brook babbles under the bridge pleasantly off the beat – perfect background noise for a breakdown.')},
 kaki:{n:LL('Käen kukunta','Cuckoo Call'),d:LL('Käki kukkuu oksalla tasaista kahden nuotin riffiä. Se on käytännössä valmis liidi.','A cuckoo calls on a branch, a steady two-note riff. It is practically a finished lead.')},
 traktori:{n:LL('Traktorin tyhjäkäynti','Tractor Idle'),d:LL('Vanha traktori hakkaa tyhjäkäyntiä noin sataaneljääkymmentä iskua minuutissa. Isäntä ei tiedä olevansa rumpali.','An old tractor chugs at idle at about a hundred and forty beats per minute. The farmer does not know he is a drummer.')},
 laine:{n:LL('Laineen liplatus','Lapping Waves'),d:LL('Aallot liplattavat laiturin tolppiin. Pehmeää, märkää ja valmiiksi stereona.','Waves lap against the pier posts. Soft, wet and already in stereo.')},
 jaa:{n:LL('Jään laulu','Song of the Ice'),d:LL('Järven jää ulisee ja paukkuu pakkasessa kuin jättimäinen syntetisaattori. Tätä ei saa mistään sämplepaketista.','The lake ice howls and cracks in the frost like a giant synthesizer. You cannot get this from any sample pack.')},
 muuntaja:{n:LL('Muuntajan humina','Transformer Hum'),d:LL('Viisikymmentä hertsiä, puhdas ja loputon. Bassolinjan pohjavire, kiitos sähköyhtiön.','Fifty hertz, pure and endless. The foundation of a bassline, thanks to the power company.')},
 keko:{n:LL('Muurahaiskeon rapina','Anthill Rustle'),d:LL('Kun mikrofonin vie ihan lähelle, keko rapisee kuin tuhat pientä hi-hattia.','When you bring the microphone really close, the anthill rustles like a thousand tiny hi-hats.')},
 kiuas:{n:LL('Kiukaan sihinä','Sauna Stove Hiss'),d:LL('Saunan seinän läpi kuuluu, kun joku heittää löylyä. Tssssss. Valmis kohinanosto.','Through the sauna wall you can hear someone throwing steam. Tssssss. A ready-made noise riser.')},
 hirvi:{n:LL('Hirven mylvintä','Moose Bellow'),d:LL('Hirvi päästää matalan mylvähdyksen. Subbassoa suoraan luonnosta – äänitä ennen kuin se huomaa sinut.','The moose lets out a low bellow. Sub bass straight from nature – record it before it notices you.')},
 kanto:{n:LL('Laulavan kannon hyräily','Humming of the Singing Stump'),d:LL('Kanto hyräilee hiljaa itsekseen. Et kerro tästä kenellekään, mutta äänität sen silti.','The stump hums quietly to itself. You will not tell anyone about this, but you record it anyway.')},
 linnut:{n:LL('Kurkien huuto','Cranes Calling'),d:LL('Tornista kuuluu kurkiaura järven yllä. Törähdykset kaikuvat vastarannalta luonnon omalla kaiulla.','From the tower you can hear a flock of cranes over the lake. The trumpeting echoes back from the far shore with nature\'s own reverb.')},
 revontulet:{n:LL('Revontulten rätinä','Crackle of the Northern Lights'),d:LL('Väitetään, ettei revontulista kuulu ääntä. Mikrofonisi on eri mieltä: taivas rätisee kuin vanha vinyyli.','They say the northern lights make no sound. Your microphone disagrees: the sky crackles like old vinyl.')},
 tikka:{n:LL('Tikan rummutus','Woodpecker Drumming'),d:LL('Tikka takoo keloa vauhdilla, jota ei saa mistään rumpukoneesta: ihmisen oloinen, mutta liian tarkka. Hihat-kuvio valmiina.','The woodpecker hammers the dead pine at a speed no drum machine offers: human-sounding, but far too precise. A hi-hat pattern, ready made.')},
 sammakko:{n:LL('Sammakkokuoro','Frog Choir'),d:LL('Ruohikossa konsertoi kymmenen sammakkoa, jokainen eri tahdissa. Polyrytmiikkaa, jota yksikään kapellimestari ei ole pyytänyt.','Ten frogs hold a concert in the grass, each in a different time. Polyrhythm that no conductor ever asked for.')},
 lehma:{n:LL('Lehmänkellot','Cowbells'),d:LL('Laiduntavat lehmät kilkuttavat kelloja pelkällä syömisen rytmillä. Täydellinen cowbell – ja bändissä sanotaan, ettei sitä koskaan ole liikaa.','Grazing cows jingle their bells purely to the rhythm of eating. The perfect cowbell – and in a band they say you can never have too much of it.')},
 sade:{n:LL('Sade peltikatolla','Rain on a Tin Roof'),d:LL('Sadepisarat rummuttavat laavun peltikattoa satunnaisesti mutta äärimmäisen musikaalisesti. Ghost note -kuviot ilmaiseksi.','Raindrops drum on the tin roof of the lean-to randomly but extremely musically. Ghost-note patterns for free.')}};
// K11: uudet äänityspaikat, salapaikat ja viikoittaiset kohteet (on = näkyy vain ehdolla; t:'wk' = kerran viikossa)
function woKokko(){const k=wkN()%12;return woSeason()===1&&k>=5&&k<=6} // juhannusviikot: kesän 6. ja 7. viikko
// K91: joulukuusi vaihtaa tarinaansa: jouluviikolla paketti, uutenavuotena tinat, muuten laulu
const WO_TINA=[LL('Tina jähmettyi kaiuttimen muotoiseksi. Selvä enne: tänä vuonna soi kovempaa.','The tin set in the shape of a speaker. A clear omen: this year will be louder.'),
 LL('Tinasta tuli hirvi. Reiskan mielestä se on vene. Kumpikin tietää matkaa.','The tin became a moose. Reiska says it is a boat. Either one means a journey.'),
 LL('Tinassa on kolme pientä kuulaa ja yksi iso. Tuija tulkitsee: ”Kolme pikku keikkaa ja yksi, jota et unohda.”','There are three small beads in the tin and one big one. Tuija reads it: “Three small gigs and one you will never forget.”'),
 LL('Tina näyttää aivan tinalta. Sirkka sanoo, että se on harvinaisin enne: kaikki on vielä auki.','The tin looks exactly like tin. Sirkka says that is the rarest omen: everything is still open.')];
const woKuusi=()=>{const p=wkPos();return p===WK_JOULU?{ti:LL('🎁 Paketti kuusen alla','🎁 A Present Under the Tree'),tx:LL('Kuusen alla on ruskea paketti, ja kortissa lukee: <i>”Naapurille. Kuulemme sinut joka tapauksessa, joten soita hyvin. '+(uvAika()?'Hyvää uutta vuotta!':'Hyvää joulua!')+' – Kylä”</i>','Under the tree is a brown parcel with a card: <i>“To the one next door. We hear you anyway, so play well. '+(uvAika()?'Happy New Year!':'Merry Christmas!')+' – The village”</i>'),
  bt:LL('Avaa paketti','Open the present'),sub:LL('Se on pehmeä ja vähän kiliseekin','It is soft, and it jingles a little'),fn:()=>{S.money+=40;S.energy=cl(S.energy+5);S.insp=cl(S.insp+5);log('good',LL('🎁 Paketissa oli villasukat, pussillinen torttuja ja kolehdilla kerätyt 40 €. +5 energiaa, +5 inspiraatiota.','🎁 The parcel held woollen socks, a bag of Christmas pastries and 40 € from a whip-round. +5 energy, +5 inspiration.'))},
  tx2:LL('Paketti on avattu ja sukat jalassa. Kuusen valot vilkkuvat 7/8-tahdissa.','The present is open and the socks are on. The tree lights blink in 7/8 time.')}
 :p===WK_UUSI?{ti:LL('✨ Uudenvuoden tinat','✨ New Year\'s Tin'),tx:LL('Kylän väki on kerääntynyt kuuselle kattilan ja vesisaavin ympärille. Jokainen valaa oman tinansa ja lukee siitä tulevan vuoden.','The villagers have gathered by the tree around a pot and a tub of water. Everyone casts a piece of tin and reads the coming year from it.'),
  bt:LL('Vala tina','Cast your tin'),sub:LL('+6 inspiraatiota','+6 inspiration'),fn:()=>{S.insp=cl(S.insp+6);log('good','✨ '+rnd(WO_TINA)+LL(' +6 inspiraatiota.',' +6 inspiration.'))},
  tx2:LL('Tinasi on kuusen oksalla nauhassa. Se tietää jo jotain, mitä sinä et.','Your tin hangs from a ribbon on the tree. It already knows something you do not.')}:null};
const WO_POI2=[
 {id:'tikka',t:'rec',x:1150,y:576,r:34,n:LL('Kuuntele kelopuuta','Listen to the dead pine'),rec:()=>woSeason()===3?null:'tikka',no:LL('Kelo seisoo lumessa hiljaa. Tikka on muuttanut lämpimämpään koloon. Palaa, kun sulaa.','The dead pine stands silent in the snow. The woodpecker has moved to a warmer hollow. Come back when it thaws.')},
 {id:'sammakko',t:'rec',x:1346,y:706,r:34,n:LL('Kuuntele ruohikon kuoroa','Listen to the grass choir'),rec:()=>woSeason()<2?'sammakko':null,no:LL('Sammakot nukkuvat mudassa. Kevät- ja kesäillat ovat niiden konserttikautta.','The frogs are asleep in the mud. Spring and summer evenings are their concert season.')},
 {id:'lehma',t:'rec',x:1400,y:1012,r:36,n:LL('Äänitä lehmänkellot','Record the cowbells'),rec:()=>{const s=woSeason();return s===1||s===2?'lehma':null},no:LL('Lehmät ovat navetassa. Laidunkausi on kesällä ja syksyllä – pelto on nyt hiljainen.','The cows are in the barn. Grazing season is summer and autumn – the field is quiet now.')},
 {id:'sade',t:'rec',x:802,y:1270,r:30,n:LL('Kuuntele laavun kattoa','Listen to the lean-to roof'),rec:()=>woWeather()==='rain'?'sade':null,no:LL('Laavun peltikatto on kuiva ja hiljainen. Sateella siitä tulee rumpukone – tule takaisin vesisateella.','The lean-to tin roof is dry and quiet. In the rain it turns into a drum machine – come back when it rains.')},
 {id:'kapseli',t:'once',x:1010,y:1296,r:34,n:LL('Tutki multakumpua','Examine the mound of earth'),ti:LL('📮 Aikakapseli','📮 Time Capsule'),tx:LL('Maassa on kumpu ja siinä tikku: ”KYLÄYHDISTYS 1994 – AVATTAVA, KUN KYLÄ ON VALMIS”. Kylä ei ole valmis. Kaivat silti.','There is a mound in the ground with a stick in it: “VILLAGE ASSOCIATION 1994 – OPEN WHEN THE VILLAGE IS FINISHED”. The village is not finished. You dig anyway.'),
  tx2:LL('Kumpu on kaivettu auki. Pohjalla on vain yksi hapertunut kasetti, jossa lukee ”HUMPPAA”.','The mound has been dug open. At the bottom is just one crumbling cassette that says “HUMPPA”.'),bt:LL('Kaiva esiin','Dig it up'),sub:LL('+12 € · +2 fania (kerran)','+12 € · +2 fans (once)'),fn:()=>{S.money+=12;S.fans+=2;log('good',LL('Aikakapselissa oli vuoden 1994 kyläkassa ja kasetti. +12 €, +2 fania.','The time capsule held the 1994 village fund and a cassette. +12 €, +2 fans.'))}},
 {id:'kellari',t:'once',x:1060,y:962,r:34,n:LL('Tutki kellarinluukkua','Examine the cellar hatch'),ti:LL('🥫 Juurikellari','🥫 Root Cellar'),tx:LL('Maassa on vino luukku. Alhaalla on hylly hilloja, jakkara ja kaiku, joka vastaa vasta kolmen sekunnin päästä. Yksi purkki on merkitty ”SYÖTÄVÄ”.','There is a slanted hatch in the ground. Below are a shelf of jams, a stool and an echo that only answers after three seconds. One jar is labelled “EDIBLE”.'),
  tx2:LL('Kellarissa on yhä jakkara ja kaiku. Hillot ovat loppu – ”SYÖTÄVÄ” oli ehkä liian rohkea väite.','The cellar still has the stool and the echo. The jams are gone – “EDIBLE” may have been too bold a claim.'),bt:LL('Maista syötävää purkkia','Taste the edible jar'),sub:LL('+4 energiaa · +3 inspiraatiota (kerran)','+4 energy · +3 inspiration (once)'),fn:()=>{S.energy=cl(S.energy+4);S.insp=cl(S.insp+3);log('good',LL('Kellarin hillo oli yllättävän hyvää ja kaiku nauroi perässä. +4 energiaa, +3 inspiraatiota.','The cellar jam was surprisingly good and the echo laughed along. +4 energy, +3 inspiration.'))}},
 {id:'ankka',t:'once',x:692,y:1198,r:32,n:LL('Tutki ruovikkoa','Examine the reeds'),ti:LL('🦆 Kumiankka','🦆 Rubber Duck'),tx:LL('Ruovikossa keinuu kumiankka. Kyljessä tussilla: ”OMISTAJA JOUNI – ÄLÄ HUKKAA”. Ankka on selvästi kuunnellut koko kesän kaiken.','A rubber duck bobs in the reeds. On its side in marker: “OWNER JOUNI – DO NOT LOSE”. The duck has clearly listened to everything all summer.'),
  tx2:LL('Ankka keikkuu ruovikossa. Sen vinkaisu on jo sämplätty, eikä toista kertaa enää tarvita.','The duck bobs in the reeds. Its squeak is already sampled and a second time is not needed.'),bt:LL('Purista ankkaa','Squeeze the duck'),sub:LL('+5 inspiraatiota (kerran)','+5 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+5);log('good',LL('Ankan vinkaisusta tuli täydellinen yhden nuotin squeak-sämple. +5 inspiraatiota.','The duck squeak became a perfect one-note squeak sample. +5 inspiration.'))}},
 {id:'ukkospuu',t:'once',x:1800,y:662,r:34,n:LL('Tutki halkennutta mäntyä','Examine the split pine'),ti:LL('⚡ Ukkospuu','⚡ Lightning Pine'),tx:LL('Salama on halkaissut männyn kahtia ja sulattanut sen juureen kitaran plektran. Se on yhä lämmin. Tätä ei saa mistään soitinkaupasta.','Lightning has split the pine in two and melted a guitar pick at its roots. It is still warm. You cannot buy this from any music store.'),
  tx2:LL('Halkeama savuaa vielä hiljaa. Plektra on taskussasi ja haisee ukkoselta.','The split still smokes softly. The pick is in your pocket and smells of thunderstorm.'),bt:LL('Ota sulanut plektra','Take the melted pick'),sub:LL('+3 fania · +3 inspiraatiota (kerran)','+3 fans · +3 inspiration (once)'),fn:()=>{S.fans+=3;S.insp=cl(S.insp+3);log('good',LL('Veit ukkospuun plektran mukanasi. Tarina leviää nopeammin kuin salama. +3 fania, +3 inspiraatiota.','You took the lightning pine pick with you. The story spreads faster than lightning. +3 fans, +3 inspiration.'))}},
 {id:'kokko',t:'wk',on:woKokko,x:780,y:1178,r:46,n:LL('Juhannuskokko','Midsummer Bonfire'),ti:LL('🔥 Juhannuskokko','🔥 Midsummer Bonfire'),tx:LL('Rannan kokko roihuaa, makkara kiertää ja joku soittaa haitaria hieman vinossa. Aurinko ei laske ollenkaan, joten kenelläkään ei ole kiire.','The shore bonfire roars, a sausage makes the rounds and someone plays the accordion slightly off. The sun does not set at all, so nobody is in a hurry.'),
  tx2:LL('Kokko roihuaa yhä, mutta olet jo tanssinut tällä viikolla tarpeeksi. Katsot liekkejä ja syöt makkaraa.','The bonfire still roars, but you have danced enough this week. You watch the flames and eat sausage.'),bt:LL('Tanssi kokon ympäri','Dance around the bonfire'),sub:LL('+4 energiaa · +2 fania (kerran viikossa)','+4 energy · +2 fans (once a week)'),fn:()=>{S.energy=cl(S.energy+4);S.fans+=2;log('good',LL('Tanssit juhannuskokon ympäri. Joku kuvasi, ja kuvaa jaetaan. +4 energiaa, +2 fania.','You danced around the midsummer bonfire. Someone filmed it, and the video is shared. +4 energy, +2 fans.'))}},
 {id:'joulu',t:'wk',on:()=>woSeason()===3,x:868,y:496,r:40,n:LL('Kylän joulukuusi','Village Christmas Tree'),alt:woKuusi,ti:LL('🎄 Joulukuusi','🎄 Christmas Tree'),tx:LL('Kylän aukiolla on koristeltu kuusi. Valot vilkkuvat satunnaisessa 7/8-tahdissa, mikä ei ole tarkoituksellista, mutta kuulostaa hyvältä.','A decorated spruce stands on the village square. The lights blink in a random 7/8 time, which is not intentional but sounds good.'),
  tx2:LL('Kuusen valot vilkkuvat yhä. Lauloit jo tällä viikolla; naapurit ovat kiitollisia hiljaisuudesta.','The tree lights are still blinking. You already sang this week; the neighbors are grateful for the silence.'),bt:LL('Laula joululaulu','Sing a Christmas carol'),sub:LL('+3 energiaa · +2 inspiraatiota (kerran viikossa)','+3 energy · +2 inspiration (once a week)'),fn:()=>{S.energy=cl(S.energy+3);S.insp=cl(S.insp+2);log('good',LL('Lauloit kuusen alla. Joku sulkee ikkunan, mutta hymyillen. +3 energiaa, +2 inspiraatiota.','You sang under the tree. Someone closed a window, but smiling. +3 energy, +2 inspiration.'))}},
 // K12: kotitalon postilaatikko (fanikirjeet) ja syksyn sadonkorjuujuhla
 {id:'posti',t:'post',x:484,y:378,r:38,n:LL('Tarkista postilaatikko','Check the mailbox')},
 {id:'sato',t:'wk',on:woFest,x:648,y:424,r:46,n:LL('Sadonkorjuujuhla','Harvest Festival'),ti:LL('🥕 Sadonkorjuujuhla','🥕 Harvest Festival'),tx:LL('Kylän väki on kantanut aukion laitaan pöydät, joilla on perunaa, porkkanaa, ylisuuria kurpitsoja ja yksi vähän liian iso kesäkurpitsa. Joku on laittanut soimaan haitarimiksauksen. Se kuulostaa 128 BPM:ltä.','The villagers have carried tables to the edge of the square, loaded with potatoes, carrots, oversized pumpkins and one slightly too-large zucchini. Someone has put on an accordion mix. It sounds like 128 BPM.'),
  tx2:LL('Pöydillä on enää kurpitsan siemeniä ja iloisia ihmisiä. Olet jo maistanut tämän viikon sadon.','The tables hold only pumpkin seeds and happy people now. You have already tasted this week\'s harvest.'),bt:LL('Maistele sadon antimia','Taste the harvest'),sub:LL('+3 energiaa · +2 inspiraatiota (kerran viikossa)','+3 energy · +2 inspiration (once a week)'),fn:()=>{S.energy=cl(S.energy+3);S.insp=cl(S.insp+2);log('good',LL('Maistelit sadonkorjuujuhlan antimia. Kurpitsakeitto oli yllättävän basso-painotteista. +3 energiaa, +2 inspiraatiota.','You tasted the harvest festival treats. The pumpkin soup was surprisingly bass-heavy. +3 energy, +2 inspiration.'))}}];
// K13: vuodenaikojen pikku aktiviteetit (t:'act': go() avaa oman toiminnon; palkinnot kerran viikossa). Toteutus K13-lohkossa tiedoston lopussa.
const WO_STS=[[1210,432],[1000,432],[1440,432]]; // myrskyn kaatamien puiden paikat päätiellä (ympäri pääsee aina)
const WO_POI3=[
 {id:'avanto',t:'act',x:752,y:1008,r:40,n:LL('Avanto','Ice Hole'),on:()=>woSeason()===3,go:()=>woAvanto()},
 {id:'kuva',t:'act',x:742,y:1100,r:40,n:LL('Kuvaa revontulia','Photograph the aurora'),on:()=>woAurora(),go:()=>woKuvaa()},
 {id:'veto',t:'act',x:716,y:1050,r:30,n:LL('Jäidenlähtöveto','Ice-Out Pool'),on:()=>woSeason()===0,go:()=>woVeto()},
 {id:'lumi',t:'act',x:1010,y:556,r:46,n:LL('Lumileikit','Snow Play'),on:()=>woSeason()===3,go:()=>woLumi()},
 {id:'myrsky',t:'act',x:WO_STS[0][0],y:WO_STS[0][1],r:62,n:LL('Myrskyn kaatama puu','Storm-felled tree'),on:()=>woStormOn(),go:()=>woSaha()}];
// K14: syvän metsän kohteet: viitat, kolme salapaikkaa, Epätikis-tarra pysäkillä ja kultalevy Jörön aitassa (jokainen palkinto kerran, pieni)
const woJoroFound=()=>{try{const s=S&&S.wo&&S.wo.seen;return !!(s&&(s.p_joro||s.jfound))}catch(e){return false}};
const WO_POI4=[
 {id:'j_viitta1',t:'sign',x:1806,y:1034,r:30,n:LL('Lue viitta','Read the signpost'),txt:LL('”Jörö 2 km →” &nbsp;·&nbsp; Alla pienemmällä: ”Kotiviiniä, hirsisauna ja koira. Ei mainoksia, ei puhelinta.”','“Jörö 2 km →” &nbsp;·&nbsp; Below, smaller: “Home-made wine, a log sauna and a dog. No ads, no phone.”')},
 {id:'j_viitta2',t:'sign',x:2036,y:1352,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Pitkospuut. Liukkaat sateella. Suo ei ole tanssilattia, vaikka se keinuu kuin sellainen.”','“Boardwalk. Slippery in the rain. A bog is not a dance floor, even if it sways like one.”')},
 {id:'j_viitta3',t:'sign',x:2390,y:1500,r:30,n:LL('Lue viitta','Read the signpost'),txt:LL('”Jörö 1 km →” &nbsp;·&nbsp; Joku on lisännyt tussilla: ”(suunnilleen)”. Toinen on lisännyt: ”(vähän vähemmän)”.','“Jörö 1 km →” &nbsp;·&nbsp; Someone has added in marker: “(approximately)”. Someone else has added: “(a bit less)”.')},
 {id:'j_tila',t:'sign',x:2330,y:1694,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”JÖRÖN TILA. Vieraat tervetulleita, ennakkovaroitus ei tarvita. Koira haukkuu vain tervehtiäkseen. Lapset kysyvät, mikä on sinun lempibasso.”','“JÖRÖ\'S HOMESTEAD. Guests welcome, no warning needed. The dog barks only to say hello. The children will ask what your favorite bass is.”')},
 {id:'j_hiljaa',t:'sign',x:1336,y:1634,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Hiljainen aukio. Täällä ei ole mitään. Se on mukavaa.” Penkin alle on piilotettu yksi tyhjä termospullo – kuin aikakapseli, mutta pienempi.','“Quiet Clearing. There is nothing here. It is nice.” One empty thermos is hidden under the bench – like a time capsule, but smaller.')},
 {id:'sammal',t:'once',x:2174,y:1010,r:36,n:LL('Tutki sammalkiveä','Examine the mossy boulder'),ti:LL('🪨 Sammalkivi','🪨 Mossy Boulder'),tx:LL('Kivi on niin sammaleinen, että se näyttää hengittävän. Kylkeen on raaputettu ympyrä ja kolme viivaa – ja jos painat korvan sammalta vasten, kuulet sieltä hyvin hitaan, matalan sykkeen. Noin 37 BPM.','The boulder is so mossy it seems to breathe. A circle and three lines are scratched into its side – and if you press an ear to the moss you can hear a very slow, deep pulse. About 37 BPM.'),
  tx2:LL('Kivi lepää sammalen alla. Syke jatkuu, mutta nyt se tuntuu tutulta. Ehkä se oli sinun omasi.','The boulder rests under its moss. The pulse goes on, but now it feels familiar. Maybe it was your own.'),bt:LL('Paina korva sammalta vasten','Press an ear to the moss'),sub:LL('+4 inspiraatiota (kerran)','+4 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+4);log('good',LL('Sammalkivi sykki korvaasi vasten tahdilla, jota et ole vielä käyttänyt. +4 inspiraatiota.','The mossy boulder pulsed against your ear at a tempo you have not used yet. +4 inspiration.'))}},
 {id:'lakka',t:'once',x:2036,y:1432,r:34,n:LL('Tutki lakkasuota','Examine the cloudberry bog'),ti:LL('🟠 Lakkasuo','🟠 Cloudberry Bog'),tx:LL('Suon reunalla kasvaa lakkoja. Ne ovat sitä väriä, jota ei saa mistään värivalitsimesta, ja ne maistuvat kesältä, vaikka olisi marraskuu.','Cloudberries grow on the edge of the bog. They are a color you cannot get from any color picker, and they taste of summer even in November.'),
  tx2:LL('Lakkapaikka on tyhjä, mutta muistat sen maun. Suo ei kerro kenellekään, missä paikka on – et sinäkään.','The cloudberry spot is empty, but you remember the taste. The bog tells nobody where the spot is – and neither will you.'),bt:LL('Maista yksi lakka','Taste one cloudberry'),sub:LL('+3 energiaa (kerran)','+3 energy (once)'),fn:()=>{S.energy=cl(S.energy+3);log('good',LL('Maistoit suon lakkaa. Se oli aurinkoa palloina. +3 energiaa.','You tasted a bog cloudberry. It was sunshine in little balls. +3 energy.'))}},
 {id:'kolopuu',t:'once',x:2336,y:320,r:36,n:LL('Tutki kolopuuta','Examine the hollow tree'),ti:LL('🦉 Kolopuu','🦉 Hollow Tree'),tx:LL('Vanhan puun kolossa asuu huuhkaja. Päivällä se nukkuu, yöllä se huhuilee kolme matalaa nuottia, jotka muodostavat täydellisen mollisoinnun. Sen alle on pudonnut sulka ja pieni luu.','An eagle owl lives in the hollow of the old tree. By day it sleeps, by night it hoots three low notes that make a perfect minor chord. A feather and a small bone have fallen at its foot.'),
  tx2:LL('Kolossa on kaksi kiiltävää silmää tai kaksi kuunvalon pilkahdusta. Sulka on taskussasi.','In the hollow there are two shining eyes or two glints of moonlight. The feather is in your pocket.'),bt:LL('Ota sulka ja kuuntele','Take the feather and listen'),sub:LL('+4 inspiraatiota (kerran)','+4 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+4);log('good',LL('Kolopuun huuhkaja huhuili kolmen nuotin soinnun. Kirjoitit sen muistiin. +4 inspiraatiota.','The owl in the hollow tree hooted a three-note chord. You wrote it down. +4 inspiration.'))}},
 {id:'tarra',t:'once',x:1444,y:566,r:30,n:LL('Tutki pysäkin tarraa','Examine the sticker on the stop'),ti:LL('💿 Haalistunut tarra','💿 Faded Sticker'),tx:LL('Pysäkin lasiin on liimattu vanha tarra, jonka aurinko on syönyt melkein valkoiseksi. Siinä on levy ja sana EPÄTIKIS. Alla pienellä: ”kuuntele hitaasti”. Joku on raaputtanut viereen: ”PALAA”.','An old sticker is glued to the glass of the bus stop, almost bleached white by the sun. It shows a record and the word EPÄTIKIS. Below in small letters: “listen slowly”. Someone has scratched beside it: “COME BACK”.'),
  tx2:LL('Tarra on yhä lasissa, vähän puhtaampana. Siihen on selvästi liimattu enemmän rakkautta kuin liimaa.','The sticker is still on the glass, a little cleaner. Clearly more love than glue went into it.'),bt:LL('Raaputa varovasti puhtaaksi','Scrape it gently clean'),sub:LL('+3 inspiraatiota (kerran)','+3 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+3);log('good',LL('Puhdistit pysäkin vanhan Epätikis-tarran. Joku on selvästi odottanut tässä bussia ja kuunnellut hitaasti. +3 inspiraatiota.','You cleaned the old Epätikis sticker at the bus stop. Someone clearly waited for a bus here and listened slowly. +3 inspiration.'))}},
 {id:'joro_kulta',t:'once',x:2470,y:1676,r:34,n:LL('Tutki kultalevyä','Examine the gold record'),ti:LL('🏅 Kultalevy aitan seinällä','🏅 Gold Record on the Shed Wall'),tx:LL('Aitan seinällä roikkuu kultalevy, ja sen vieressä lukee EPÄTIKIS: ”Kiitos, kun jaksoitte kuunnella.” Levy on kiillotettu, aitta ei. Ikkunasta hehkuu sininen valo ja sisältä kuuluu kaukaista, hyvin tarkkaa jumputusta.','A gold record hangs on the shed wall, and next to it it reads EPÄTIKIS: “Thanks for listening this long.” The record is polished, the shed is not. A blue light glows from the window and a distant, very precise thump comes from inside.'),
  tx2:LL('Kultalevy välkkyy auringossa. Aitan ikkunassa kulkee jokin aaltomuoto edestakaisin. Jörö on varmaan taas kokeilemassa jotain.','The gold record glints in the sun. Some waveform travels back and forth in the shed window. Jörö must be experimenting with something again.'),bt:LL('Pysähdy hetkeksi kuuntelemaan','Stop for a moment and listen'),sub:LL('+4 inspiraatiota (kerran)','+4 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+4);log('good',LL('Seisoit Epätikiksen kultalevyn edessä ja kuuntelit aitasta kantautuvaa jumputusta. +4 inspiraatiota.','You stood in front of the Epätikis gold record and listened to the thump coming from the shed. +4 inspiration.'))}}];
const WO_POI=[ // t: rec | sign | once | rest | wk | act
 {id:'puro',t:'rec',x:240,y:432,r:34,n:LL('Äänitä puro','Record the brook'),rec:()=>woSeason()===3?null:'puro',no:LL('Puro on jäässä ja aivan hiljaa. Hiljaisuutta on vaikea sämplätä – tule takaisin sulan aikaan.','The brook is frozen and completely silent. Silence is hard to sample – come back when it thaws.')},
 {id:'kaki',t:'rec',x:1505,y:762,r:36,n:LL('Kuuntele puuta','Listen to the tree'),rec:()=>woSeason()<2?'kaki':null,no:LL('Käki on muuttanut etelään. Oksalla on vain hiljaisuus. Keväällä ja kesällä täällä kukutaan.','The cuckoo has migrated south. There is only silence on the branch. In spring and summer it calls here.')},
 {id:'traktori',t:'rec',x:1230,y:1152,r:38,n:LL('Äänitä traktori','Record the tractor'),rec:()=>woSeason()===3?null:'traktori',no:LL('Traktori on talviteloilla pressun alla. Pressu ei ääntele.','The tractor is in winter storage under a tarp. The tarp makes no sound.')},
 {id:'laituri',t:'rec',x:655,y:1050,r:34,n:LL('Äänitä järveä','Record the lake'),rec:()=>woSeason()===3?'jaa':'laine'},
 {id:'muuntaja',t:'rec',x:1790,y:436,r:34,n:LL('Äänitä muuntaja','Record the transformer'),rec:()=>'muuntaja'},
 {id:'keko',t:'rec',x:1570,y:1092,r:36,n:LL('Äänitä muurahaiskeko','Record the anthill'),rec:()=>woSeason()===3?null:'keko',no:LL('Keko nukkuu lumen alla. Muurahaiset pitävät taukoa – ne ovat ansainneet sen.','The anthill sleeps under the snow. The ants are on a break – they have earned it.')},
 {id:'kiuas',t:'rec',x:874,y:905,r:26,n:LL('Kuuntele saunan seinää','Listen to the sauna wall'),rec:()=>'kiuas'},
 {id:'kanto',t:'rec',x:150,y:670,r:36,n:LL('Kuuntele kantoa','Listen to the stump'),rec:()=>'kanto'},
 {id:'torni',t:'rec',x:130,y:930,r:36,n:LL('Kiipeä lintutorniin','Climb the bird tower'),rec:()=>woSeason()!==3?'linnut':woAurora()?'revontulet':null,no:LL('Torni on hiljainen ja järvi jäässä. Tule takaisin kirkkaana talviyönä – tai keväällä, kun linnut palaavat.','The tower is silent and the lake is frozen. Come back on a clear winter night – or in spring, when the birds return.')},
 {id:'s_tori',t:'sign',x:866,y:414,r:30,n:LL('Lue ilmoitustaulu','Read the notice board'),txt:()=>woBoard(rnd([LL('”Myydään: rumpukone, vähän käytetty, naapurit pyytäneet.”','“For sale: drum machine, lightly used, neighbors have asked.”'),LL('”Kadonnut: hirvi. Tuntomerkit: iso. Löytäjää pyydetään pysymään rauhallisena.”','“Missing: moose. Distinguishing features: big. Finders are asked to remain calm.”'),LL('”Kyläyhdistys muistuttaa: bassoa saa soittaa, kunhan se on hyvää.”','“The village association reminds you: bass may be played, as long as it is good.”'),LL('”Etsitään: joku, joka osaa selittää, mitä suomisaundi on. Mummokerho.”','“Wanted: someone who can explain what suomisaundi is. The Granny Club.”'),LL('”Vuokrat erääntyvät joka neljäs viikko. Terveisin Vuokranantaja.”','“Rent is due every fourth week. Best regards, the Landlord.”')]))},
 {id:'s_risteys',t:'sign',x:934,y:716,r:30,n:LL('Lue viitta','Read the signpost'),txt:LL('↑ Kylä &nbsp;·&nbsp; ← Sauna, laituri ja laavu &nbsp;·&nbsp; → Bileaukio, pelto ja Metsäpolku','↑ Village &nbsp;·&nbsp; ← Sauna, pier and lean-to &nbsp;·&nbsp; → Party Clearing, field and Forest Trail')},
 {id:'s_silta',t:'sign',x:310,y:412,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Silta. Länsipuolella ei ole mitään kuunneltavaa. Älkää menkö kuuntelemaan. – Kyläyhdistys”','“Bridge. There is nothing to listen to on the west side. Please do not go listening. – Village Association”')},
 {id:'s_pelto',t:'sign',x:1128,y:1004,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Yksityinen pelto. Traktoria saa kuunnella, ei lainata.”','“Private field. The tractor may be listened to, not borrowed.”')},
 {id:'s_ranta',t:'sign',x:806,y:1078,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Uimaranta. Hyttyset omalla vastuulla. Talvella jäälle omalla vastuulla – saareen samoin.”','“Swimming beach. Mosquitoes at your own risk. In winter, going on the ice is at your own risk – and so is the island.”')},
 {id:'s_metsa',t:'sign',x:1752,y:968,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Metsäpolku. Jos kuulet bassoa, olet oikeassa metsässä. Jos kuulet hirven, olet sen metsässä.”','“Forest Trail. If you hear bass, you are in the right forest. If you hear a moose, you are in its forest.”')},
 {id:'s_ita',t:'sign',x:1704,y:458,r:30,n:LL('Lue kyltti','Read the sign'),txt:LL('”Muuntaja → Hengenvaara! (Mutta komea humina.)”','“Transformer → Danger of death! (But a magnificent hum.)”')},
 {id:'kivikeha',t:'once',x:WO_KK[0],y:WO_KK[1],r:40,n:LL('Tutki kivikehää','Examine the stone circle'),ti:LL('🗿 Kivikehä','🗿 Stone Circle'),tx:LL('Kuusi sammaleista kiveä seisoo kehässä. Keskellä maa on tallautunut – täällä on tanssittu ennen sinuakin, ehkä jo rautakaudella. Tempo oli luultavasti sama.','Six mossy stones stand in a ring. The ground in the middle is trampled flat – people have danced here before you, maybe as far back as the Iron Age. The tempo was probably the same.'),
  tx2:LL('Kivikehä humisee hiljaa. Sait jo sen, mitä se antaa – mutta saa täällä silti seistä.','The stone circle hums quietly. You already got what it gives – but you may still stand here.'),bt:LL('Seiso keskellä ja kuuntele','Stand in the middle and listen'),sub:LL('+8 inspiraatiota (kerran)','+8 inspiration (once)'),fn:()=>{S.insp=cl(S.insp+8);log('good',LL('Kivikehä humisi jalkojesi alla. +8 inspiraatiota.','The stone circle hummed beneath your feet. +8 inspiration.'))}},
 {id:'auto',t:'once',x:1880,y:216,r:36,n:LL('Tutki autonromua','Examine the car wreck'),ti:LL('🚗 Autonromu','🚗 Car Wreck'),tx:LL('Sammaleen peittämä farmari. Hansikaslokerossa on C-kasetti, jonka kyljessä lukee tussilla ”METSÄMIKSAUS, ÄLÄ ÄÄNITÄ PÄÄLLE”.','A moss-covered station wagon. In the glove compartment is a cassette tape with a marker note on its side: “FOREST MIX, DO NOT RECORD OVER”.'),
  tx2:LL('Hansikaslokero on tyhjä. Takapenkillä asuu nykyään jokin karvainen, joka ei halua vieraita.','The glove compartment is empty. Something furry now lives in the back seat and does not want visitors.'),bt:LL('Ota kasetti ja digitoi se nettiin','Take the tape and digitize it online'),sub:LL('+5 fania (kerran)','+5 fans (once)'),fn:()=>{S.fans+=5;log('good',LL('Digitoit metsästä löytyneen kasetin. Viisi arkistonörttiä alkoi seurata sinua. +5 fania.','You digitized the cassette found in the forest. Five archive nerds started following you. +5 fans.'))}},
 {id:'katko',t:'once',x:418,y:1108,r:30,n:LL('Tutki kannonkoloa','Examine the stump hollow'),ti:LL('📦 Saaren kätkö','📦 Island Cache'),tx:LL('Kannon kolossa on pakasterasia. Sisällä lokikirja, kynänpätkä ja kahdenkympin seteli, johon on kirjoitettu: ”Löytäjälle. Osta jotain, missä on nuppeja.”','In the hollow of the stump is a freezer container. Inside: a logbook, a pencil stub and a twenty-euro note with a message written on it: “For the finder. Buy something with knobs.”'),
  tx2:LL('Lokikirjassa on nimesi. Rasiassa on enää kynänpätkä ja jonkun jättämä muovidinosaurus.','Your name is in the logbook. All that is left in the container is a pencil stub and a plastic dinosaur someone left behind.'),bt:LL('Kuittaa lokikirja ja ota seteli','Sign the logbook and take the note'),sub:LL('+20 € (kerran)','+20 € (once)'),fn:()=>{S.money+=20;log('good',LL('Löysit saaren kätkön. +20 € nuppirahastoon.','You found the island cache. +20 € for the knob fund.'))}},
 {id:'kumma',t:'once',x:1924,y:768,r:34,n:LL('Tutki kummallista sientä','Examine the strange mushroom'),ti:LL('🍄 Kummallinen sieni','🍄 Strange Mushroom'),tx:LL('Sieni hohtaa heikosti ja hyräilee tasaista jumputusta. Tätä ei ole yhdessäkään sienikirjassa.','The mushroom glows faintly and hums a steady thump. This is not in any mushroom guide.'),
  tx2:LL('Sieni hohtaa yhä. Kerta riitti – värit palasivat paikoilleen vasta äsken.','The mushroom still glows. Once was enough – the colors only just got back in place.'),bt:LL('Haista varovasti','Sniff carefully'),sub:LL('+6 inspiraatiota (kerran) · värit saattavat karata hetkeksi','+6 inspiration (once) · the colors may run off for a while'),fn:()=>{S.insp=cl(S.insp+6);woTrip=14;log('good',LL('Haistoit kummallista sientä. Maailma kävi hetken väärillä väreillä. +6 inspiraatiota.','You sniffed the strange mushroom. The world ran on the wrong colors for a moment. +6 inspiration.'))}},
 {id:'laavu',t:'rest',x:868,y:1264,r:40,n:LL('Istahda nuotiolle','Sit by the campfire')},
 ...WO_POI2,...WO_POI3,...WO_POI4];

// ---------- Kiinteät esineet (b = estettyjen ruutujen määrä, l = valo yöllä; 3D-malli: b3Kind, js/bridge3d.js) ----------
// ---------- K11: pihojen pikkutavara (aidat, kukkapenkit, pyykkinaru, polttopuut, lyhdyt), joulukuusi, kokko, lehmät, kelo ja uudet salapaikat ----------
// ---------- K12: fanien jäljet kylässä (tarrat, kyltit, patsas, juhlakojut, postilaatikko, ilmoitustaulun juliste) ----------
const WO_TN=[LL('tuntematon sivukylä','unknown backwater'),LL('tunnettu kuuntelukylä','known listening village'),LL('skenekylä','scene village'),LL('musiikkikylä','music village'),LL('suomisaundin pääkaupunki','capital of suomisaundi'),LL('pyhiinvaelluskohde','pilgrimage site')];
const woLogoHTML=()=>{try{return typeof pcLogoHTML==='function'?(pcLogoHTML(44)||''):''}catch(e){return ''}};
// ilmoitustaulu: sovitun keikan juliste ja kylän vuosikirja ennen satunnaista lappua
function woBoard(base){let p='';const g=woNextGig(),t=woTier();
 if(g){const a=woPcHas()?'<b>'+woArtE()+'</b>':LL('sinä','you');p+=LL('<b>JULISTE:</b> Lavalla viikolla '+g.w+': '+a+' – '+esc(g.n)+'. Vapaa pääsy, makkaraa ei luvata.<br>','<b>POSTER:</b> On stage in week '+g.w+': '+a+' – '+esc(g.n)+'. Free entry, sausages not promised.<br>')}
 if(woFest())p+=LL('<b>Sadonkorjuujuhla tällä viikolla</b> aukion laidalla. Tuo oma haarukka.<br>','<b>Harvest Festival this week</b> at the edge of the square. Bring your own fork.<br>');
 if(t>=1)p+=LL('<small>Kyläyhdistyksen vuosikirja: vuosi '+woYear()+', viikko '+woWoy()+'. Kylän maine: '+WO_TN[t]+'.</small><br>','<small>Village association yearbook: year '+woYear()+', week '+woWoy()+'. Village status: '+WO_TN[t]+'.</small><br>');
 return p+base}
// postilaatikko: fanikirjeet (kerran viikossa pieni palkinto kun kylä tuntee sinut)
function woPost(){const w=woWk(),t=woTier(),g=woNextGig(),h=woLogoHTML(),head=(h?h+'<br>':'')+(woPcHas()?'<b>'+woArtE()+'</b><br>':'');
 if(t<1)return openDlg({title:LL('📮 Postilaatikko','📮 Mailbox'),text:head+LL('Laatikossa on pizzalehti, sähkölasku ja kuitti, jossa lukee ”KIITOS ÄÄNESTÄ”. Kukaan ei vielä kirjoita sinulle. Jokaisen artistin ensimmäinen fanikirje on vielä matkalla.','The box holds a pizza flyer, an electric bill and a receipt that says “THANKS FOR VOTING”. Nobody writes to you yet. Every artist\'s first fan letter is still on its way.'),opts:[CLOSE]});
 const L=[LL('Fanikirje: ”Kuuntelin biisiäsi bussissa. Kuski pysäytti bussin kuuntelemaan loppuun.”','Fan letter: “I listened to your track on the bus. The driver stopped the bus to hear the end.”'),
  LL('Fanikirje värikynillä: kitara, jossa on kolme kaulaa, ja nimesi isoilla kirjaimilla. Alla lukee ”SOITA LISÄÄ”.','A fan letter in crayon: a guitar with three necks and your name in capital letters. Below it says “PLAY MORE”.'),
  LL('Kirje mummolta, joka ei ole mummosi: ”Pojanpoikani soittaa sinua koko päivän. Voisitko soittaa hiljempaa? Ei, älä. Soita.”','A letter from a granny who is not your granny: “My grandson plays you all day. Could you play quieter? No, don\'t. Keep playing.”'),
  LL('Kirjeessä on kuivattu kantarelli ja lappu: ”Tämä on onnea varten. Älä syö.”','The envelope holds a dried chanterelle and a note: “This is for luck. Do not eat.”'),
  LL('Yksi kirje on osoitettu pelkällä sanalla ”Basso-tyyppi”. Se on silti tullut perille. Posti on parempi kuin sen maine.','One letter is addressed simply “Bass Person”. It still arrived. The mail is better than its reputation.'),
  LL('Paikallinen sienikerho pyytää sinua kunniajäseneksi. Jäsenmaksu on yksi sieni.','The local mushroom club invites you to be an honorary member. The membership fee is one mushroom.')];
 let tx=head+L[(woHash(S.week,61)*L.length)|0];
 if(t>=3)tx+=LL('<br><br>Mukana on lehtileike: ”Kyläläiset: uusi ääni metsästä”. Joku on alleviivannut sanan ”uusi” kolme kertaa.','<br><br>A newspaper clipping is enclosed: “Villagers: a new sound from the forest”. Someone has underlined the word “new” three times.');
 if(g)tx+=LL('<br><br>Kirjekasan alla on keikkajärjestäjän vahvistus: viikolla '+g.w+', '+esc(g.n)+'.','<br><br>Under the pile is a confirmation from the promoter: week '+g.w+', '+esc(g.n)+'.');
 if(w.posti)return openDlg({title:LL('📮 Postilaatikko','📮 Mailbox'),text:tx+LL('<br><br><small>Olet jo lukenut tämän viikon postit.</small>','<br><br><small>You have already read this week\'s mail.</small>'),opts:[CLOSE]});
 const rw=t>=4?LL('+2 inspiraatiota · +8 € (kerran viikossa)','+2 inspiration · +8 € (once a week)'):LL('+2 inspiraatiota (kerran viikossa)','+2 inspiration (once a week)');
 openDlg({title:LL('📮 Fanipostia!','📮 Fan mail!'),text:tx,opts:[{t:LL('Lue kirjeet','Read the letters'),sub:rw,fn:()=>{const w2=woWk();if(w2.posti)return;w2.posti=1;S.insp=cl(S.insp+2);if(t>=4)S.money+=8;
  log('good',LL('Luit fanipostit. Joku oli liimannut kirjeeseen tarran. +2 inspiraatiota'+(t>=4?', +8 € (joku lähetti tipin)':'')+'.','You read the fan mail. Someone had stuck a sticker to the letter. +2 inspiration'+(t>=4?', +8 € (someone sent a tip)':'')+'.'));woToast(LL('📮 Fanikirjeitä luettu!','📮 Fan letters read!'));renderHud();save()}},{t:LL('Myöhemmin','Later')}]})}
const WO_FANX=[[560,408,1],[790,408,1],[990,408,2],[1200,408,2],[310,452,3],[1480,408,3],[924,620,4],[1100,848,4],[1610,452,5],[856,958,5]].map((a,i)=>({x:a[0],y:a[1]+1,dr:'woPFan',k2:'stk',need:a[2],i}))
 .concat([{x:350,y:462,dr:'woPFan',k2:'wel',l:3,on:()=>woTier()>=3},{x:800,y:468,dr:'woPFan',k2:'stat',l:3,on:()=>woTier()>=4},
  {x:614,y:406,dr:'woPFan',k2:'stall',i:0},{x:668,y:408,dr:'woPFan',k2:'stall',i:1},{x:1140,y:406,dr:'woPFan',k2:'stall',i:2}]);
const WO_FANG=[[770,500],[826,504],[800,516]].map((a,i)=>{const L=woLook(seeded(700+i*11),{acc:i===1?'phones':null});return{x:a[0],y:a[1],i,ph:i*1.9,L,LW:Object.assign({},L,{hat:'beanie'}),dr:'woDrFanG'}});

const WO_PROPS2=[
 {x:1150,y:560,dr:'woPKelo',b:1},{x:1800,y:640,dr:'woPStrike',b:1},
 {x:1384,y:1050,dr:'woPCow',d:1},{x:1436,y:1066,dr:'woPCow',d:-1},
 {x:1010,y:1290,dr:'woPSpot',k2:'mound'},{x:1060,y:950,dr:'woPSpot',k2:'hatch'},{x:692,y:1190,dr:'woPSpot',k2:'duck'},
 {x:780,y:1156,dr:'woPKokko',l:2,on:woKokko},{x:868,y:476,dr:'woPXmas',l:3,on:()=>woSeason()===3},
 // pihat: kukkapenkit, aidat, pyykkinaru, polttopuut, lyhdyt
 {x:372,y:358,dr:'woPDeco',k2:'bed'},{x:468,y:358,dr:'woPDeco',k2:'bed'},{x:336,y:376,dr:'woPDeco',k2:'fence',n:5},{x:444,y:376,dr:'woPDeco',k2:'fence',n:3},{x:330,y:338,dr:'woPDeco',k2:'line'},
 {x:676,y:358,dr:'woPDeco',k2:'bed'},{x:764,y:358,dr:'woPDeco',k2:'bed'},{x:694,y:354,dr:'woPDeco',k2:'lant',l:3},{x:748,y:354,dr:'woPDeco',k2:'lant',l:3},
 {x:1030,y:354,dr:'woPDeco',k2:'lant',l:3},{x:1092,y:354,dr:'woPDeco',k2:'lant',l:3},{x:1128,y:350,dr:'woPDeco',k2:'wood'},
 {x:1296,y:338,dr:'woPDeco',k2:'bed'},{x:1384,y:338,dr:'woPDeco',k2:'bed'},{x:1316,y:334,dr:'woPDeco',k2:'lant',l:3},{x:1364,y:334,dr:'woPDeco',k2:'lant',l:3},
 {x:1700,y:376,dr:'woPDeco',k2:'wood'},{x:1560,y:380,dr:'woPDeco',k2:'fence',n:4},
 {x:768,y:938,dr:'woPDeco',k2:'wood'},{x:796,y:942,dr:'woPDeco',k2:'lant',l:3},{x:846,y:942,dr:'woPDeco',k2:'lant',l:3},
 {x:1112,y:836,dr:'woPDeco',k2:'lant',l:3},{x:1208,y:836,dr:'woPDeco',k2:'lant',l:3},
 {x:556,y:566,dr:'woPDeco',k2:'lant',l:3},{x:604,y:566,dr:'woPDeco',k2:'lant',l:3},{x:628,y:556,dr:'woPBox'}];
const WO_PROPS=[
 ...WO_PROPS2,
 {x:870,y:452,dr:'woPWell',b:1},{x:942,y:396,dr:'woPFlag'},{x:952,y:472,dr:'woPSnowman'},
 {x:1230,y:1132,dr:'woPTractor',b:2},{x:1330,y:1232,dr:'woPScare',b:1},
 {x:840,y:1232,dr:'woPLaavu',b:2},{x:890,y:1250,dr:'woPFire',b:1,l:2},
 {x:130,y:908,dr:'woPTower',b:1},{x:150,y:652,dr:'woPStump',b:1},{x:1890,y:192,dr:'woPCar',b:2},{x:1790,y:412,dr:'woPTrafo',b:1},
 {x:1570,y:1072,dr:'woPAnt',b:1},{x:1510,y:736,dr:'woPBig',b:1},{x:1936,y:756,dr:'woPShroom'},{x:412,y:1094,dr:'woPCache',b:1},
 {x:484,y:372,dr:'woPMail'},{x:778,y:1084,dr:'woPBoat'},
 ...WO_POI.filter(o=>o.t==='sign'&&!WO_POI4.includes(o)).map(o=>({x:o.x,y:o.y-10,dr:'woPSign',sid:o.id})),
 ...WO_FANX,
 ...[[310,452],[560,408],[790,408],[990,408],[1200,408],[1480,408],[924,620],[1100,848],[856,958],[1610,452]].map(a=>({x:a[0],y:a[1],dr:'woPLamp',l:1}))];

// ---------- K14: Jörön tilan ja syvän metsän esineet ----------
const woJoroKids=()=>{const d=woDay;return d>=.3&&d<.78&&woWeather()!=='rain'}; // lapset leikkivät pihalla päivisin, eivät sateella
const WO_JK=[{hair:'#d9b24a',shirt:'#e2504c'},{hair:'#c47a2c',shirt:'#4fc3ff'},{hair:'#5a3a1c',shirt:'#7dff6a',hat:'beanie',hc:'#ff7ad1'}].map((o,i)=>woLook(seeded(1410+i*7),o));
const WO_PROPS4=[
 {x:1806,y:1044,dr:'woPJSign',tx:'JÖRÖ 2 km'/*nimi*/,dir:1},{x:2036,y:1362,dr:'woPJSign',tx:'PITKOSPUUT',dir:1},{x:2390,y:1510,dr:'woPJSign',tx:'JÖRÖ 1 km'/*nimi*/,dir:1},{x:2330,y:1704,dr:'woPJSign',tx:'JÖRÖN TILA'/*nimi*/,dir:1},{x:1336,y:1644,dr:'woPJSign',tx:'HILJAA',dir:-1},
 {x:2346,y:1612,dr:'woPJBarrels',b:1},{x:2486,y:1604,dr:'woPJRune',b:1},{x:2512,y:1664,dr:'woPJSwing',b:2},{x:2566,y:1642,dr:'woPJTree',b:1,l:3},{x:2492,y:1704,dr:'woPJSwords',b:1},{x:2425,y:1702,dr:'woPJGarden'},
 {x:2330,y:1736,dr:'woPJVines',n:4,bw:52},{x:2330,y:1776,dr:'woPJVines',n:4,bw:52},{x:2532,y:1726,dr:'woPFire',b:1,l:2},
 {x:2372,y:1672,dr:'woPDeco',k2:'lant',l:3},{x:2436,y:1666,dr:'woPDeco',k2:'lant',l:3},{x:2454,y:1660,dr:'woPDeco',k2:'wood'},{x:2470,y:1686,dr:'woPJEpa',b:1},
 {x:2196,y:1002,dr:'woPJBoulder',b:1},{x:2352,y:300,dr:'woPJHollow',b:1},{x:2034,y:1442,dr:'woPJLakka'},{x:1466,y:566,dr:'woPEpaSt',sx:1458,sy:540},{x:1304,y:1624,dr:'woPJBench'},
 {x:2110,y:1240,dr:'woPShroom'},{x:2450,y:1200,dr:'woPShroom'},{x:1180,y:1580,dr:'woPShroom'}];

// ---------- Ruudukko (20 px): 0 nurmi,1 polku,2 este,3 järvi,4 pelto,5 puro,6 lankku ----------
const WO_G=new Uint8Array(WO_GW*WO_GH),WO_STAT=[],WO_PKP=[],WO_SQT=[];
(function(){const r=seeded(7),blk=(x,y)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=2};
 for(let gy=0;gy<WO_OH/20;gy++)for(let gx=0;gx<WO_OW/20;gx++){const x=gx*20+10,y=gy*20+10;let t=0;
  if(x>=WO_FIELD[0]&&x<WO_FIELD[2]&&y>=WO_FIELD[1]&&y<WO_FIELD[3])t=4;
  if(woInLake0(x,y))t=3;else if(woLineD(x,y,WO_BROOK,0)<15)t=5;
  else if(Math.hypot(x-900,y-430)<52||WO_PATHS0.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))t=1;
  if(WO_PLANK0.some(p=>woLineD(x,y,p,1)<=p[0]/2+3))t=6;
  WO_G[gy*WO_GW+gx]=t}
 PLACES.forEach(p=>{for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20)blk(x+10,y+10);WO_STAT.push({x:p.x,y:p.y+22,p,dr:'woDrPlace'})});
 WO_PROPS.forEach(o=>{if(o.b===1)blk(o.x,o.y-1);if(o.b===2){blk(o.x-10,o.y-1);blk(o.x+10,o.y-1)}WO_STAT.push(o)});
 // K11: uusien esineiden raivaus tehdään puiden arvonnan jälkeen (ettei vanha puuasettelu ja siihen sidotut reittipisteet muutu)
 const clr=PLACES.map(p=>[p.x,p.y+8,92]).concat(WO_PROPS.slice(WO_PROPS2.length).map(o=>[o.x,o.y,44]),WO_POI.slice(0,WO_POI.length-WO_POI2.length-WO_POI3.length-WO_POI4.length).map(o=>[o.x,o.y,40]),[[450,400,60]]),clr2=WO_PROPS2.map(o=>[o.x,o.y,44]).concat(WO_POI2.map(o=>[o.x,o.y,40]),WO_POI3.map(o=>[o.x,o.y,o.id==='myrsky'?24:40]),WO_POI4.map(o=>[o.x,o.y,40]),WO_PROPS4.map(o=>[o.x,o.y,44]));
 for(let gy=0;gy<WO_OH/20;gy++)for(let gx=0;gx<WO_OW/20;gx++){const x=gx*20+10,y=gy*20+10,i=gy*WO_GW+gx,d=woDens(x,y);
  if(WO_G[i]||woOnIsle(x,y)||r()>=d)continue;
  if(Math.hypot(x-900,y-430)<80||WO_PATHS0.some(p=>woLineD(x,y,p,1)<p[0]/2+20)||clr.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]))continue;
  const lake=WO_LAKE.some(e=>((x-e[0])/(e[2]+90))**2+((y-e[1])/(e[3]+90))**2<1),q=r(),k=d<.1||lake?(q<.4?3:q<.65?2:q<.85?0:1):(q<.5?0:q<.86?1:q<.94?3:2);
  WO_G[i]=2;const tr={x:x+(r()-.5)*8,y:y+2+(r()-.5)*8,k,dr:'woDrTree'};WO_STAT.push(tr);if(d<.05&&x>280&&x<1720&&y>200&&y<1000)WO_SQT.push(tr)}
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'||!clr2.some(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<c[2]))continue;WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);const i=((o.y/20)|0)*WO_GW+((o.x/20)|0);if(WO_G[i]===2&&!WO_PROPS.some(p=>p.b&&((p.y-1)/20|0)===((o.y/20)|0)&&Math.abs(p.x-o.x)<21))WO_G[i]=0}
 const it={x:452,y:1092,k:0,dr:'woDrTree'};blk(it.x,it.y);WO_STAT.push(it); // saaren mänty
 for(let n=0;n<4000&&WO_PKP.length<46;n++){const x=40+r()*(WO_OW-80),y=40+r()*(WO_OH-80),d=woDens(x,y),gx=(x/20)|0,gy=(y/20)|0;
  if(WO_G[gy*WO_GW+gx]||d>.5||(d<.1&&r()>.12)||WO_PKP.some(p=>Math.hypot(p.x-x,p.y-y)<70))continue;WO_PKP.push({i:WO_PKP.length,x:gx*20+10,y:gy*20+10})}
})();

// ---------- K14: syvä metsä: vanhan alueen jatke (polut, puro, suo, kalliot, puut) ----------
const WO_SQT2=[];
(function(){const r=seeded(2600),GW=WO_GW,blk=(x,y)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*GW+((x/20)|0)]=2},PN=WO_PATHS.slice(WO_NPO),PL=WO_PLANK.slice(WO_NPL),
 nearNew=(x,y,m)=>PN.some(p=>woLineD(x,y,p,1)<p[0]/2+m)||PL.some(p=>woLineD(x,y,p,1)<p[0]/2+m+6)||woLineD(x,y,WO_BROOK2,0)<m+10||WO_BOG.some(e=>((x-e[0])/(e[2]+m))**2+((y-e[1])/(e[3]+m))**2<1);
 // 1) vanhan alueen puut uusien polkujen, puron ja suon tieltä; vanhan reunan tiheä seinä avataan
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'||o.x>=WO_OW||o.y>=WO_OH)continue;
  if(!(nearNew(o.x,o.y,20)||((o.x>1950||o.y>1350)&&r()<.7)))continue;
  WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);const i=((o.y/20)|0)*GW+((o.x/20)|0);if(WO_G[i]===2&&!WO_PROPS.some(p=>p.b&&((p.y-1)/20|0)===((o.y/20)|0)&&Math.abs(p.x-o.x)<21))WO_G[i]=0}
 // 2) maasto: suo, puro, kalliot, polut, pitkospuut
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*20+10,y=gy*20+10,i=gy*GW+gx;let t=WO_G[i];
  if(t===0){if(woInBog(x,y))t=3;else if(woLineD(x,y,WO_BROOK2,0)<15)t=5;else if(woInRock(x,y))t=2;else if(PN.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))t=1}
  if((t===0||t===1||t===3||t===5)&&PL.some(p=>woLineD(x,y,p,1)<=p[0]/2+3))t=6;
  WO_G[i]=t}
 // 3) uuden alueen puut
 const clrN=PLACES.map(p=>[p.x,p.y+8,92]).concat(WO_PROPS4.map(o=>[o.x,o.y,38]),WO_POI4.map(o=>[o.x,o.y,40]),[[2430,1672,150],[1330,1610,70],[2350,310,60],[1450,566,40]]);
 for(let gy=0;gy<WO_H1/20;gy++)for(let gx=0;gx<WO_W1/20;gx++){if(gx<WO_OW/20&&gy<WO_OH/20)continue;const x=gx*20+10,y=gy*20+10,i=gy*GW+gx,d=woDens2(x,y);
  if(WO_G[i]||r()>=d||nearNew(x,y,20)||clrN.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]))continue;
  const q=r(),pk=r();let k,ft=null;if(pk<.38){ft=q<.45?'pine':q<.85?'tall':'big';k=ft==='pine'?(q<.2?0:1):2}else k=q<.5?1:q<.78?0:q<.9?3:2;
  WO_G[i]=2;const tr={x:x+(r()-.5)*8,y:y+2+(r()-.5)*8,k,dr:ft?'woDrFt':'woDrTree'};if(ft)tr.ft=ft;WO_STAT.push(tr);if(d<.3&&WO_SQT2.length<60&&r()<.1)WO_SQT2.push(tr)}
 // 4) kerättävät uudelle alueelle
 for(let n=0;n<4000&&WO_PKP.length<62;n++){const x=40+r()*(WO_W1-80),y=40+r()*(WO_H1-80);if(x<WO_OW&&y<WO_OH)continue;const gx=(x/20)|0,gy=(y/20)|0;
  if(WO_G[gy*GW+gx]||x<120||y<120||x>WO_W1-120||y>WO_H1-120||WO_PKP.some(p=>Math.hypot(p.x-x,p.y-y)<70))continue;WO_PKP.push({i:WO_PKP.length,x:gx*20+10,y:gy*20+10})}
 // 5) esineet
 for(const o of WO_PROPS4){if(o.b===1)blk(o.x,o.y-1);if(o.b===2){blk(o.x-10,o.y-1);blk(o.x+10,o.y-1)}if(o.bw)for(let dx=-o.bw;dx<=o.bw;dx+=20)blk(o.x+dx,o.y-1);WO_PROPS.push(o);WO_STAT.push(o)}
})();

// K45: laitekauppa siirretään saunatien varteen. Siirto tehdään vasta metsän luonnin jälkeen,
// jotta vanha puuasettelu ei muutu. Vanha tienpätkä siirretään päätien päälle (näkymätön).
(function(){const p=PLACES.find(q=>q.id==='shop');if(!p||p.x!==720)return;const NX=830,NY=780,dx=NX-p.x,dy=NY-p.y,
 set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=v};
 for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20)set(x+10,y+10,0);
 const st=WO_PATHS[2];if(st&&st[1]===720){for(let y=352;y<420;y+=20){set(705,y,0);set(725,y,0)}st.splice(0,st.length,18,700,430,740,430)}
 const e=WO_STAT.find(o=>o.p===p);p.x=NX;p.y=NY;if(e){e.x+=dx;e.y+=dy}
 WO_PROPS.forEach(o=>{if(o.x>=670&&o.x<=770&&o.y>=350&&o.y<=362&&(o.k2==='bed'||o.k2==='lant')){o.x+=dx;o.y+=dy}});
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'||Math.abs(o.x-NX)>90||o.y<NY-50||o.y>NY+80)continue;
  WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);if(WO_G[((o.y/20)|0)*WO_GW+((o.x/20)|0)]===2)set(o.x,o.y,0)}
 for(let y=NY-20;y<NY+20;y+=20)for(let x=NX-40;x<NX+40;x+=20)set(x+10,y+10,2)})();

// K46: kylän uudet kuvaproput: keikkapaku, kiertuebussi, lato, sadonkorjuupöytä ja kaapelikela. Puut raivataan alta.
const WO_PIMG=[{x:480,y:250,pi:59,sc:.5,w:1},{x:1640,y:520,pi:60,sc:.56,w:2},{x:648,y:424,pi:65,sc:.42,w:1,on:woFest},{x:1250,y:770,pi:66,sc:.36,w:1},
 {x:722,y:1008,pi:69,w:0,on:()=>woSeason()===3,av:1}]; // avanto talvella (K56: isot kuvat lato ja laituri pois käyttäjän pyynnöstä, vanha lankkulaituri jää); piirtojärjestys takareunasta, ettei kävelijä jää kuvan alle
(function(){const set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=v};
 for(const o of WO_PIMG){o.dr=o.av?'woPAvanto':'woPImg';
  for(let k=WO_STAT.length-1;k>=0;k--){const q=WO_STAT[k];if(q.dr!=='woDrTree'||Math.abs(q.x-o.x)>40+o.w*20||Math.abs(q.y-o.y)>50)continue;
   WO_STAT.splice(k,1);const i=WO_SQT.indexOf(q);if(i>=0)WO_SQT.splice(i,1);if(WO_G[((q.y/20)|0)*WO_GW+((q.x/20)|0)]===2)set(q.x,q.y,0)}
  if(!o.on)for(let dx=-o.w*20+10;dx<o.w*20;dx+=20)for(let dy=o.h?-30:-10;dy<=0;dy+=20)set(o.x+dx,o.y+dy,2);
  WO_STAT.push(/** @type {any} */(o))}})();
// K57: järven uusi muoto. Metsä on arvottu vanhalla muodolla (woInLake0); nyt vesi = 3, vanha vesi ja laituri maaksi, puut pois rannalta ja vedestä.
(function(){const [X0,Y0]=WO_LKI,E=WO_LKN*WO_LKC,blk=(x,y)=>{WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=2};
 const mv=(a,x,y,nx,ny)=>{const o=a.find(q=>q.x===x&&q.y===y);if(o){o.x=nx;o.y=ny}return o};
 const kp=mv(WO_PROPS,412,1094,318,1118);mv(WO_POI,418,1108,324,1130);mv(WO_POI,655,1050,660,1109);mv(WO_POI,716,1050,712,1104);mv(WO_POI,752,1008,608,1104);
 const av=WO_PIMG.find(o=>o.pi===69);if(av){av.x=588;av.y=1064}
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'||!woLkShore(o.x,o.y))continue;WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1)}
 for(let gy=Math.floor(Y0/20);gy*20<Y0+E;gy++)for(let gx=Math.max(0,Math.floor(X0/20));gx*20<X0+E;gx++){const x=gx*20+10,y=gy*20+10,i=gy*WO_GW+gx,t=WO_G[i];
  if(woInLake(x,y))WO_G[i]=3;else if(t===3||t===6||(t===2&&woLkShore(x,y)))WO_G[i]=0}
 if(kp)blk(kp.x,kp.y-1);const it=WO_STAT.find(o=>o.dr==='woDrTree'&&o.x===452&&o.y===1092)||{k:0,dr:'woDrTree'};it.x=326;it.y=1092;if(!WO_STAT.includes(it))WO_STAT.push(it);blk(it.x,it.y); // saaren mänty uudelle saarelle
})();
// ---------- Myöhemmin lisätyt paikat (esim. sisa.js:n PLACES.push) ----------
// woSyncPlaces: jokaiselle uudelle paikalle estoruudut, y-lajiteltu piirto-olio, puiden raivaus ympäriltä ja maaston uudelleenrakennus (varjot).
let woPlN=PLACES.length;
function woSyncPlaces(){if(PLACES.length===woPlN)return;
 for(let i=woPlN;i<PLACES.length;i++){const p=PLACES[i];if(!p||!(p.x>=0)||!(p.y>=0))continue;
  for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr==='woDrTree'&&Math.abs(o.x-p.x)<64&&o.y>p.y-34&&o.y<p.y+70){WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);
    if(o.x>=0&&o.y>=0&&o.x<WO_W&&o.y<WO_H&&WO_G[((o.y/20)|0)*WO_GW+((o.x/20)|0)]===2)WO_G[((o.y/20)|0)*WO_GW+((o.x/20)|0)]=0}}
  for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20){const X=x+10,Y=y+10;if(X>=0&&Y>=0&&X<WO_W&&Y<WO_H)WO_G[((Y/20)|0)*WO_GW+((X/20)|0)]=2}
  WO_STAT.push({x:p.x,y:p.y+22,p,dr:'woDrPlace'})}
 woPlN=PLACES.length}

// ---------- Törmäys ja reititys ----------
function woT(x,y){return x<0||y<0||x>=WO_W||y>=WO_H?2:WO_G[((y/20)|0)*WO_GW+((x/20)|0)]}
function woOkT(t,ice){return t!==2&&t!==5&&(t!==3||ice)}
function woFree(x,y,r){r=r||6;const ice=woSeason()===3;
 return x>=r+2&&y>=r+2&&x<=WO_W-r-2&&y<=WO_H-r-2&&woOkT(woT(x-r,y-r),ice)&&woOkT(woT(x+r,y-r),ice)&&woOkT(woT(x-r,y+r),ice)&&woOkT(woT(x+r,y+r),ice)}
function woMove(o,dx,dy,r){const x0=o.x,y0=o.y;if(dx&&woFree(o.x+dx,o.y,r))o.x+=dx;if(dy&&woFree(o.x,o.y+dy,r))o.y+=dy;
 if(o.x!==x0||o.y!==y0||!(dx||dy))return; // K66: kulman pyöristys – jos este on suoraan edessä, liu'u sivulle kohti aukkoa (ei jumitunnetta puiden välissä)
 const m=Math.hypot(dx,dy);for(const k of [4,8,12])for(const s of [1,-1]){const nx=-dy/m*s*k,ny=dx/m*s*k;if(woFree(o.x+nx,o.y+ny,r)&&woFree(o.x+nx+dx,o.y+ny+dy,r)){const f=Math.min(1,m/k);if(woFree(o.x+nx*f,o.y+ny*f,r)){o.x+=nx*f;o.y+=ny*f}return}}}
function woUnstick(o){if(woFree(o.x,o.y,6))return;const gx=Math.max(0,Math.min(WO_GW-1,(o.x/20)|0)),gy=Math.max(0,Math.min(WO_GH-1,(o.y/20)|0));
 for(let r=0;r<60;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
  const x=(gx+dx)*20+10,y=(gy+dy)*20+10;if(woFree(x,y,6)){o.x=x;o.y=y;return}}}
function woSpeed(x,y){
 const t=woT(x,y);
 if(t===1||t===6)return 235;
 if(t===3)return 195;
 const speed=t===4?150:woSeason()===3?158:175;
 return (t===0||t===4)&&S?.siwa?.boots===1?Math.round(speed*1.2):speed
}
const WO_PD=new Int32Array(WO_GW*WO_GH),WO_PP=new Int32Array(WO_GW*WO_GH),WO_COST=[150,100,0,130,170,0,100],WO_NX=[1,-1,0,0,1,1,-1,-1],WO_NY=[0,0,1,-1,1,-1,1,-1];
// woPath: Dijkstra ruudukossa (polut halvempia). Palauttaa reittipisteet; jos kohteeseen ei pääse, reitti vie lähimpään saavutettavaan ruutuun.
// kaikki=true: lasketaan koko kartta loppuun, jolloin WO_PP kertoo joka ruudusta askeleen kohti lähtöpistettä (opasnuoli, js/opas.js).
function woPath(sx,sy,tx,ty,kaikki){const GW=WO_GW,G=WO_G,D=WO_PD,PV=WO_PP,hp=[],ice=woSeason()===3,ci=(x,y)=>Math.max(0,Math.min(WO_GH-1,(y/20)|0))*GW+Math.max(0,Math.min(GW-1,(x/20)|0)),s=ci(sx,sy),t=ci(tx,ty);
 const push=v=>{let k=hp.length;hp.push(v);while(k>0){const p=(k-1)>>1;if(hp[p]<=v)break;hp[k]=hp[p];k=p}hp[k]=v};
 const pop=()=>{const top=hp[0],v=hp.pop(),n=hp.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hp[c+1]<hp[c])c++;if(hp[c]>=v)break;hp[k]=hp[c];k=c}hp[k]=v}return top};
 D.fill(2e9);D[s]=0;PV[s]=-1;push(s);let best=s,bd=1e18;
 while(hp.length){const v=pop(),d=Math.floor(v/32768),i=v-d*32768;if(d>D[i])continue;
  const gx=i%GW,gy=(i/GW)|0,e=(gx*20+10-tx)**2+(gy*20+10-ty)**2;if(e<bd){bd=e;best=i}
  if(i===t&&!kaikki){best=t;break}
  for(let k=0;k<8;k++){const dx=WO_NX[k],dy=WO_NY[k],nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=GW||ny>=WO_GH)continue;
   const j=ny*GW+nx;if(!woOkT(G[j],ice))continue;if(dx&&dy&&(!woOkT(G[i+dx],ice)||!woOkT(G[i+dy*GW],ice)))continue;
   const nd=d+((dx&&dy?WO_COST[G[j]]*1.414:WO_COST[G[j]])|0);if(nd<D[j]){D[j]=nd;PV[j]=i;push(nd*32768+j)}}}
 const a=[];for(let i=best;i!==s&&i>=0;i=PV[i])a.push([(i%GW)*20+10,((i/GW)|0)*20+10]);a.reverse();
 if(best===t&&woFree(tx,ty,6)){if(a.length)a[a.length-1]=[tx,ty];else a.push([tx,ty])}
 return a}
function woLos(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/7);for(let i=1;i<=n;i++)if(!woFree(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,7))return false;return true}
function woGo(x,y,auto){wp.auto=auto||null;wp.stuck=0;const p=woPath(wp.x,wp.y,x,y);
 if(!p.length){wp.tx=null;wp.path=null;return false}
 wp.path=p;wp.pi=0;wp.tx=p[0][0];wp.ty=p[0][1];return true}

// ---------- Kyläläiset ja skeneväki ----------
function woLook(r,o){const p=a=>a[(r()*a.length)|0];return Object.assign({skin:p(SKIN),hair:p(HAIR),shirt:p(SHIRT),pants:p(PANTS),hat:null,hc:p(SHIRT),hs:p(GY_HS),dt:(r()*4)|0,acc:r()<.3?p(GY_ACC):null},o||{})}
const WO_NPC=(function(){const r=seeded(31),N=(id,e,n,x,y,rad,look,l)=>{const L=woLook(r,look);return{id,e,n,x,y,ax:x,ay:y,r:rad,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l,tx:x,ty:y,mv:false,w:1+r()*4,sp:42+r()*22,ph:r()*9,dr:'woDrNpc'}};
 return[
 N('mummo','👵',LL('Kerttu-mummo','Granny Kerttu'),510,470,110,{hair:'#eeeeee',shirt:'#c66bff',pants:'#4a2a5a',hs:5,acc:'glasses'},[
  LL('Voi kulta pieni, sinähän olet ihan kalpea. Syötkö sinä siellä studiossa mitään muuta kuin sähköä?','Oh sweetheart, you are quite pale. Do you eat anything in that studio besides electricity?'),
  LL('Minun nuoruudessani tanssittiin lavalla humppaa. Se oli sataneljäkymmentä iskua minuutissa sekin, älä luule.','In my youth we danced humppa on the dance stage. That was a hundred and forty beats per minute too, don\'t you think otherwise.'),
  LL('Sauna hoitaa kaiken. Väsyttääkö? Sauna. Ahdistaako? Sauna. Eikö biisi valmistu? Sauna ja sitten metsään.','Sauna fixes everything. Tired? Sauna. Anxious? Sauna. Track not coming together? Sauna, and then into the forest.'),
  LL('Vuokranantaja käy joka neljäs viikko. Pidä tilillä rahaa, ettei inspiraatio karkaa murehtiessa.','The landlord comes every fourth week. Keep some money in the account so inspiration does not run away while you worry.')]),
 N('pertti','📮',LL('Postin Pertti','Postman Pertti'),800,432,300,{shirt:'#e8e04a',hat:'cap',hc:'#2d6cdf'},[
  LL('Kannan postia koko kylään. Levy-yhtiölle menee demoja säkkikaupalla – vain hyvät biisit pääsevät pinon päälle.','I carry the mail for the whole village. Demos go to the record label by the sackful – only the good tracks make it to the top of the pile.'),
  LL('Polkua pitkin pääsee nopeammin kuin nurmikon poikki. Tämä on ammattilaisen vinkki, älä levitä.','You get there faster along the path than across the lawn. That is a professional tip, do not spread it around.'),
  LL('M-näppäimellä saa kuulemma kartan esiin ja pääsee oikaisemaan tuttuihin paikkoihin. Minä käytän vaistoa ja pohkeita.','Apparently the M key brings up the map and lets you take shortcuts to familiar places. I use instinct and calf muscles.'),
  LL('Talvella järven yli pääsee jäätä pitkin. Saaressa on kuulemma jotain. En ole käynyt, sinne ei tule postia.','In winter you can cross the lake on the ice. There is supposedly something on the island. I have not been, no mail goes there.')]),
 N('reiska','🧓',LL('Naapurin Reiska','Neighbor Reiska'),330,392,80,{hair:'#eeeeee',shirt:'#2d6cdf',hat:'cap',hc:'#e2504c',hs:0,acc:'beard'},[
  LL('Se sinun jumputuksesi kuuluu meille asti. Vaimo tykkää. Minä en myönnä mitään.','That thumping of yours carries all the way to our place. The wife likes it. I admit nothing.'),
  LL('Hirvi söi taas omenapuusta oksat. Jos näet sen metsässä, sano terveisiä ja äänitä todisteeksi.','The moose ate the branches off the apple tree again. If you see it in the forest, say hello and record it as evidence.'),
  LL('Kaupan poika sanoi, että paremmilla vehkeillä saa parempaa ääntä. Minun mielestäni kovempaa. Sama asia?','The boy at the shop said better gear gives better sound. To me, louder. Same thing?'),
  LL('Älä mene sillan yli länteen. Siellä kanto laulaa. Minä en ole hullu, minä olen kuullut.','Do not go west over the bridge. The stump sings there. I am not crazy, I have heard it.')]),
 N('tapsa','🍺',LL('Vakkari-Tapsa','Regular Tapsa'),1060,392,70,{shirt:'#3b3020',hair:'#7a4a1c'},[
  LL('Kantabaarissa kuulee kaiken. Esimerkiksi sen, että parhaat biisisi ratkaisevat, miten keikalla käy.','You hear everything in Kantabaari. For example, that your best tracks decide how a gig goes.'),
  LL('Huhu kertoo, että metsän perällä kaakossa on kivikehä, jossa tanssittiin jo ennen sähköä.','Rumor has it there is a stone circle deep in the forest to the southeast where people danced before electricity.'),
  LL('Minä olin ensimmäisissä metsäbileissä. Tai viimeisissä. Jossain bileissä olin, se on varma.','I was at the first forest party. Or the last. I was at some party, that much is certain.'),
  LL('Jos keikalla ei ehdi lavalle ajoissa, yleisö muistaa sen. Minä en muista, mutta yleisö muistaa.','If you do not make it on stage in time at a gig, the crowd remembers. I do not remember, but the crowd does.')]),
 N('jonne','💿',LL('Harjoittelija Jonne','Intern Jonne'),1340,384,80,{hair:'#4fc3ff',shirt:'#f4f4f4'},[
  LL('Olen levy-yhtiön harjoittelija. Keitän kahvia ja kuuntelen demoja. Kahvi on parempaa kuin useimmat demot.','I am the record label intern. I make coffee and listen to demos. The coffee is better than most demos.'),
  LL('Pomo sanoo, että laatu ratkaisee. Sitten se signaa serkkunsa. Mutta sinun kohdallasi laatu ratkaisee.','The boss says quality is what counts. Then he signs his cousin. But in your case, quality counts.'),
  LL('Kenttä-äänitykset ovat nyt kova juttu. Puro, traktori, mikä vaan. Kävele ympäriinsä mikrofoni ojossa.','Field recordings are a big thing now. A brook, a tractor, anything. Just walk around with a microphone held out.'),
  LL('Fanit eivät tule itsestään. Keikkoja, julkaisuja ja vähän tuuria.','Fans do not come by themselves. Gigs, releases and a bit of luck.')]),
 N('make','🏭',LL('Työkaveri Make','Coworker Make'),1600,420,90,{shirt:'#ffb347',hat:'cap',hc:'#ffb347'},[
  LL('Varastolla saa rahaa, mutta sielu kuivuu. Käy välillä metsässä kastelemassa sitä.','The warehouse pays money, but the soul dries out. Go water it in the forest now and then.'),
  LL('Trukin peruutusääni on puhdas A. Tarkistin virittimellä tauolla.','The forklift reversing beep is a pure A. I checked it with a tuner on my break.'),
  LL('Varaston takana koillisessa on vanha autonromu. Hansikaslokeroon en uskaltanut katsoa.','Behind the warehouse to the northeast there is an old car wreck. I did not dare look in the glove compartment.'),
  LL('Muuntaja tuolla idässä humisee niin nätisti, että sitä voisi kuunnella tuntikausia. Turvallisen välimatkan päästä.','The transformer over there in the east hums so nicely you could listen to it for hours. From a safe distance.')]),
 N('kelo','🎧','DJ Kelo',1090,884,110,{shirt:'#15131c',hair:'#7dff6a',hat:'cap',hc:'#15131c'},[
  LL('Ennen settiä kannattaa jutella porukalle ja tanssia vähän. Hyvä fiilis kantaa lavalle asti.','Before a set it pays to chat with the crowd and dance a bit. A good vibe carries you all the way to the stage.'),
  LL('Älä sekoile liikaa ennen omaa vuoroasi. Sekavana levyt menevät väärin päin ja biitit ojaan.','Do not go wild before your own turn. When you are messy the records go in backwards and the beats go in the ditch.'),
  LL('Omien bileiden järjestäminen maksaa, mutta lipputulot ovat omat. Tarvitset vain pari kunnon biisiä.','Organizing your own party costs money, but the ticket income is yours. You only need a couple of proper tracks.'),
  LL('Vieraana bileissä saa inspiraatiota ja tuttuja. Skene on pieni, kohta kaikki tuntevat sinutkin.','Guesting at parties gets you inspiration and acquaintances. The scene is small, soon everybody knows you too.')]),
 N('henna','🌼',LL('Hippi-Henna','Hippie Henna'),1540,930,110,{hair:'#ff7ad1',shirt:'#7dff6a',hat:'wiz'},[
  LL('Metsä puhuu, jos kuuntelee. Lähinnä se sanoo ”tsirp” ja ”humps”, mutta silti.','The forest talks if you listen. Mostly it says “tsirp” and “oompah”, but still.'),
  LL('Kesällä yö ei pimene ollenkaan ja talvella päivä ei valkene. Kumpikin on hyvä syy tanssia.','In summer the night never gets dark and in winter the day never dawns. Both are a good reason to dance.'),
  LL('Syksyllä metsästä löytyy suppilovahveroita, kesällä mustikoita. Pieni välipala pitää mielen virkeänä.','In autumn the forest has funnel chanterelles, in summer blueberries. A little snack keeps the mind fresh.'),
  LL('Kirkkaana talviyönä lintutornilta voi kuulla revontulet. Tai sitten se olin minä.','On a clear winter night you can hear the northern lights from the bird tower. Or maybe that was me.')]),
 N('sirkka','🍄',LL('Sienestäjä-Sirkka','Mushroomer Sirkka'),1760,1040,120,{hair:'#d9b24a',shirt:'#e2504c',pants:'#3b3020'},[
  LL('Sienipaikkoja ei kerrota. Mutta sanotaan, että metsä antaa joka viikko vähän – eikä ahneelle yhtään enempää.','Mushroom spots are not shared. But they say the forest gives a little every week – and not a bit more to the greedy.'),
  LL('Idän perällä kasvaa yksi kummallinen sieni, joka hyräilee. Sitä en ole kirjannut sienikirjaan. En kehtaa.','Far in the east grows one strange mushroom that hums. I have not entered it in my mushroom book. I am too embarrassed.'),
  LL('Hirveä ei kannata lähestyä suoraan. Pysähdy vähän kauemmas ja kuuntele, niin se ei säikähdä.','Do not approach a moose head on. Stop a little further away and listen, then it will not get spooked.'),
  LL('Muurahaiskeko rapisee kuin hi-hat. Mieheni ei ymmärtänyt vertausta. Sinä varmaan ymmärrät.','An anthill rustles like a hi-hat. My husband did not get the comparison. You probably do.')]),
 N('kauko','🎣',LL('Kalastaja-Kauko','Fisherman Kauko'),810,1030,60,{hair:'#2b1d0e',shirt:'#1f3b5a',hat:'beanie',hc:'#e2504c'},[
  LL('Kala ei syö, mutta laiturilla on hyvä olla. Aallot liplattavat. Sinähän voisit äänittää ne.','The fish are not biting, but it is good to be on the pier. The waves lap. You could record them, you know.'),
  LL('Hyttyset kuuluvat kesään. Ne löytävät sinut kyllä, ei tarvitse etsiä.','Mosquitoes come with summer. They will find you, no need to look for them.'),
  LL('Talvella jää laulaa. Semmoista ulinaa ja pauketta, että luulisi jonkun soittavan syntikkaa järven alla.','In winter the ice sings. Such howling and cracking you would think someone is playing a synth under the lake.'),
  LL('Laavulla tuolla etelämpänä saa istahtaa nuotion ääreen. Kerran viikossa riittää, ettei totu liian hyvään.','At the lean-to further south you can sit by the campfire. Once a week is enough, so you do not get used to the good life.')]),
 N('eemeli','🧒','Eemeli',900,510,130,{hair:'#d9b24a',shirt:'#4fc3ff'},[
  LL('Ootko sä se, joka tekee sitä örkkimusaa? Äiti sanoo, että se on ihan oikeaa musiikkia. Iskä ei sano mitään.','Are you the one who makes that orc music? Mom says it is real music. Dad does not say anything.'),
  LL('Mä näin oravan! Se meni tonne puuhun! Jos juokset sitä päin, se menee toiseen puuhun!','I saw a squirrel! It went up that tree! If you run at it, it goes to another tree!'),
  LL('Tiesitkö, että N-näppäimestä saa kartan ja nuolet piiloon? Mä tiedän kaikki näppäimet.','Did you know the N key hides the map and arrows? I know all the keys.'),
  LL('Isona musta tulee joko DJ tai traktori.','When I grow up I will be either a DJ or a tractor.')]),
 // Riekko seisoo Siwan kulmalla; puhe avaa siwa.js:n Riekko-valikon
 Object.assign(N('riekko','🧔','Jacob "RRRiekko" Riekko',652,586,36,{hair:'#3a2210',hs:1,shirt:'#4a6b2a',pants:'#3a3a48',acc:'beard'},[
  LL('Moi. Anarkismi on sitä, että jokainen kantaa oman kahvikuppinsa. Kupit ovat anarkistisia.','Hi. Anarchism means everybody carries their own coffee cup. The cups are anarchistic.'),
  LL('Kassalla tulee ajatuksia. Tänään oli yksi, mutta se oli rytmi eikä sana.','You get thoughts at the register. Today there was one, but it was a rhythm and not a word.')]),{talk(){if(typeof swRiekko==='function')swRiekko();else woTalk(this)}})]})();
function woWander(n,dt,sp,r){n.w-=dt;
 if(n.mv){const dx=n.tx-n.x,dy=n.ty-n.y,l=Math.hypot(dx,dy);if(l<6||n.w<0){n.mv=false;n.w=R(1,5)}
  else{const ox=n.x,oy=n.y;woMove(n,dx/l*sp*dt,dy/l*sp*dt,r);if(dx)n.d=dx<0?-1:1;if(Math.abs(n.x-ox)+Math.abs(n.y-oy)<sp*dt*.4){n.mv=false;n.w=R(.5,2)}}}
 else if(n.w<0){const a=R(0,6.28),rr=R(20,n.r),x=n.ax+Math.cos(a)*rr,y=n.ay+Math.sin(a)*rr;if(woFree(x,y,r)){n.tx=x;n.ty=y;n.mv=true;n.w=R(4,9)}else n.w=.3}}
function woTalk(n){const o=woS(),k='n_'+n.id,i=o.seen[k]|0;o.seen[k]=i+1;const opts=[{t:rnd([LL('Jaa.','Huh.'),LL('Niinpä.','Indeed.'),LL('Kiitti vinkistä.','Thanks for the tip.'),LL('Selvä homma.','Sounds good.'),LL('Pitää miettiä.','Gotta think about that.')])}];
 if(n.id==='mummo'&&!woWk().pulla)opts.unshift({t:LL('Ota pulla','Take a bun'),sub:LL('+4 energiaa (kerran viikossa)','+4 energy (once a week)'),fn:()=>{woWk().pulla=1;S.energy=cl(S.energy+4);log('good',LL('Mummo työnsi taskuusi pullan. +4 energiaa.','Granny slipped a bun into your pocket. +4 energy.'));woToast(LL('Pulla oli vielä lämmin.','The bun was still warm.'));save()}});
 try{const x=woNpcOpts(n).concat(woK68Opts(n));if(x&&x.length)opts.splice(opts.length-1,0,...x)}catch(e){} // K13: kyläläisten pikku pyynnöt
 openDlg({title:n.e+' '+n.n,text:woSay(n,i),opts})}
// K11: vuodenaika- ja edistymisriippuvaiset lisärepliikit: joka toinen puhe on lisärepliikki (jos niitä on tälle hahmolle juuri nyt)
const woNT=()=>(S&&S.tracks&&S.tracks.length)|0,woNR=()=>(S&&S.wo&&S.wo.rec&&S.wo.rec.length)|0,woNS=()=>{const o=S&&S.wo&&S.wo.seen;if(!o)return 0;let n=0;for(const q of WO_POI)if(q.t==='once'&&o[q.id])n++;return n};
const WO_XT={ // [kevät, kesä, syksy, talvi]
 mummo:[LL('Kevät! Nyt haravoidaan ja kuunnellaan käkeä. Jos se kukkuu kymmenen kertaa, myyt kymmenen levyä. Näin sanotaan.','Spring! Now we rake and listen for the cuckoo. If it calls ten times, you sell ten records. So they say.'),LL('Juhannuskokolla on aina makkaraa ja joku laulaa väärin. Se on perinne, ja perinne on pyhä.','The midsummer bonfire always has sausage and someone singing off key. It is tradition, and tradition is sacred.'),LL('Keitin viisi purkkia puolukkahilloa. Kuusi on jo syöty. En kerro kuka.','I made five jars of lingonberry jam. Six have already been eaten. I will not say by whom.'),LL('Pakkanen paukkuu. Villasukat jalkaan, äläkä seiso jäällä yksin – jää kuuntelee.','The frost is cracking. Wool socks on, and do not stand alone on the ice – the ice listens.')],
 pertti:[LL('Sulamisvedet nostavat postilaatikot rennoiksi. Yksi on jo kallellaan. Kuljen silti.','The meltwater makes the mailboxes sag. One is already leaning. I carry on anyway.'),LL('Kesäkuumalla posti kulkee hitaammin. Minä en. Minulla on pyörä ja periaatteet.','In summer heat the mail moves slower. I do not. I have a bike and principles.'),LL('Lehtikasat ovat postimiehen vihollinen. Ne eivät ole vihamielisiä, vain ylimielisiä.','Leaf piles are the postman\'s enemy. They are not hostile, just arrogant.'),LL('Talvella kantaa kirjeitä kuin sulaa jäätelöä: ei saa pysähtyä, ei saa pudottaa.','In winter carrying letters is like carrying melting ice cream: no stopping, no dropping.')],
 reiska:[LL('Kevät on aina yllätys. Joka vuosi lumi sulaa ja joka vuosi olen siitä yllättynyt.','Spring is always a surprise. Every year the snow melts and every year I am surprised.'),LL('Kesällä kuuluu sama jumputus kuin talvella, mutta nyt ikkuna on auki, eikä kukaan valita.','In summer the thumping is the same as in winter, but now the window is open and no one complains.'),LL('Syyskuussa omenat putoavat ja hirvi ilmestyy. Ne kuuluvat yhteen, kuten bassorumpu ja potkulauta.','In September the apples fall and the moose shows up. They go together, like a kick drum and a kick scooter.'),LL('Pakkasella kuulee kaiken kauempaa. Eilen kuulin bassosi. Tänään kuulin jonkun kuuntelevan sitä.','In the frost you hear everything from farther away. Yesterday I heard your bass. Today I heard someone listening to it.')],
 tapsa:[LL('Keväällä baarin ikkunat avataan ja kaikki kuulevat, mitä muut juovat. Se on kyläyhteisöä.','In spring the bar windows are opened and everyone hears what the others are drinking. That is community.'),LL('Terassilla on iltaisin porukkaa. Jos näet jonkun kuuntelevan sinua, älä katso suoraan.','There is a crowd on the terrace in the evenings. If you see someone listening to you, do not look directly.'),LL('Syksyn ensimmäiset illat ovat parhaita. Pimeää on sopivasti ja valot ovat juuri oikeassa paikassa.','The first evenings of autumn are the best. It is dark enough and the lights are in just the right place.'),LL('Talvella baarin takkahuoneessa on kahdeksan ihmistä ja yksi koira. Koira on paras kuuntelija.','In winter the bar fireplace room has eight people and one dog. The dog is the best listener.')],
 jonne:[LL('Keväällä demoja tulee eniten. Kaikki ovat saaneet talvella ideoita ja unohtaneet ne kesällä.','Spring brings the most demos. Everyone got ideas in winter and will forget them by summer.'),LL('Kesäisin levy-yhtiön ikkuna on auki ja kuuluu, mitä toimistossa kuunnellaan. Yleensä kahvinkeitintä.','In summer the label window is open and you can hear what the office listens to. Usually the coffee maker.'),LL('Syksyllä kaikki tahtovat julkaista jotain ennen joulua. Joulu on levyteollisuuden ainoa oikea kaamos.','In autumn everyone wants to release something before Christmas. Christmas is the record industry\'s only true polar night.'),LL('Joululahjaksi sain nyt kuulokkeet. Kukaan ei kysynyt, mitä musiikkia niillä saa kuunnella. Minä kuuntelin demoja.','I got headphones for Christmas. Nobody asked what music you can play on them. I listened to demos.')],
 make:[LL('Keväällä varasto haisee märältä pahvilta. Se on työn tuoksu. Tai pahvin.','In spring the warehouse smells of wet cardboard. That is the smell of work. Or of cardboard.'),LL('Kesällä hyllyt ovat tyhjiä, mutta aikataulut täynnä. Kuka ne tekee, en tiedä.','In summer the shelves are empty but the schedules full. Who makes them, I do not know.'),LL('Syksyllä tilauksia tulee joka tuutista. Trukki ei tahdo kestää ja minä vielä vähemmän.','In autumn orders come from everywhere. The forklift can barely take it, and I even less.'),LL('Talvella trukin ääni kantaa pakkasessa aivan eri tavalla. Voisin äänittää sen, jos osaisin.','In winter the forklift sound carries differently in the frost. I would record it if I knew how.')],
 kelo:[LL('Kevät on keikkakauden alku. Kaikki rummut ovat vielä kylmiä ja kaikki muusikot toiveikkaita.','Spring is the beginning of gig season. All the drums are still cold and all the musicians hopeful.'),LL('Kesällä bileet venyvät, koska yö ei lopu. Aamu alkaa ilman, että kukaan huomaa. Se on hyvä aamu.','In summer parties stretch on because the night never ends. Morning starts without anyone noticing. That is a good morning.'),LL('Syksyllä kuuluu, kun levyt kulkevat uuteen kauteen. Se on vähän kuin koulun alku, mutta bassolla.','In autumn you can hear the records moving into a new season. It is a bit like the start of school, but with bass.'),LL('Pakkasella bassot kuulostavat pehmeämmiltä, kun lumi imee. Pimeässä bileet ovat lähempänä kuin luulet.','In the frost the bass sounds softer because snow absorbs it. In the dark the parties are closer than you think.')],
 henna:[LL('Kevät avaa metsän. Kuulen, kun sammaleet vetävät henkeä. Ne ovat iloisia, mutta eivät kerro miksi.','Spring opens the forest. I hear the moss taking a breath. They are happy but do not say why.'),LL('Juhannusyönä kerätään seitsemää kukkaa tyynyn alle. Minä keräsin kahdeksan. Näin yhden unen kahdesti.','On midsummer night you gather seven flowers under the pillow. I gathered eight. I had one dream twice.'),LL('Ruska on metsän tapa sanoa: kiitos, nähdään taas. Värit ovat hyvästejä, jotka näyttävät juhlilta.','The autumn colors are the forest\'s way of saying: thanks, see you again. Colors that are goodbyes but look like a party.'),LL('Talvella metsä on yhtä ison unen sisällä. Kuiskaa hiljaa, ettet herätä sitä.','In winter the forest is inside one big dream. Whisper quietly so you do not wake it.')],
 sirkka:[LL('Keväällä sienet nukkuvat vielä. Mutta korvasienet ovat jo hereillä. Niitä ei saa syödä raakana. Mitään ei saa.','In spring the mushrooms are still asleep. But the false morels are awake. Do not eat them raw. Do not eat anything raw.'),LL('Kesällä on kantarelleja, jos tietää minne katsoa. Minä tiedän, mutta en kerro. Katso alas.','In summer there are chanterelles if you know where to look. I know, but I will not tell. Look down.'),LL('Syksy on sienestäjän juhlaa. Metsä on kuin kauppa, jossa kaikki on ilmaista, mutta kassa on piilossa.','Autumn is the mushroomer\'s feast. The forest is like a store where everything is free, but the cashier is hidden.'),LL('Talvella etsin sieniä muistista. Se on huonoin sienipaikka. Mutta aina lämmin.','In winter I look for mushrooms from memory. It is the worst mushroom spot. But always warm.')],
 kauko:[LL('Keväällä jäät lähtevät ja kalat heräävät. Minä herään kolme viikkoa myöhemmin kuin ne.','In spring the ice leaves and the fish wake up. I wake up three weeks later than they do.'),LL('Kesäyöllä kalat nousevat pintaan ja hyttyset jäävät väijyyn. Valitse puolesi.','On summer nights the fish rise and the mosquitoes lie in ambush. Pick your side.'),LL('Syksyllä vesi on kirkasta ja ajatukset samoin. Silloin laituri on paras konserttisali.','In autumn the water is clear and so are the thoughts. Then the pier is the best concert hall.'),LL('Talvella avannon vieressä kuulee, kuinka järvi hengittää. Se tekee sen kahdessa jaksossa: sisään ja ulos, kuten rumpusoolo.','By the ice hole in winter you hear the lake breathe. It does so in two phases: in and out, like a drum solo.')],
 eemeli:[LL('Kevät! Tänään näin kolme lätäkköä ja hyppäsin niihin kaikkiin. Äiti ei ole vielä nähnyt saappaita.','Spring! Today I saw three puddles and jumped in all of them. Mom has not seen the boots yet.'),LL('Kesällä saa olla ulkona vaikka koko yön! Äiti sanoi ei, mutta minä kuulin ”kenties”.','In summer you can stay outside all night! Mom said no, but I heard “maybe”.'),LL('Syksyllä lehtiä on niin paljon, että niissä voi uida. Mä uin eilen. Ja tänään. Ja huomenna.','In autumn there are so many leaves you can swim in them. I swam yesterday. And today. And tomorrow.'),LL('Talvella mä tein lumiukon, jolla on kuulokkeet. Se kuuntelee sun musiikkia. Se tykkää.','In winter I made a snowman with headphones. It listens to your music. It likes it.')]};
const WO_XP={ // [ehto, repliikki]
 mummo:[[()=>S.fans>=150,LL('Naapurin Aino sanoi kuulleensa sinut radiosta. Minä sanoin, että tiesin sen jo. En tiennyt.','Neighbor Aino said she heard you on the radio. I told her I already knew. I did not.')],[()=>woNS()>=3,LL('Sinä olet kuulemma löytänyt kylän salapaikkoja. Minä tiedän ne kaikki. Älä kysy, mistä.','I hear you have been finding the village secret spots. I know them all. Do not ask how.')]],
 pertti:[[()=>S.fans>=100,LL('Postilaatikkoon tuli fanikirje sinulle. Se oli piirros kitarasta, jossa on kolme kaulaa. Toimitan sen ilman leimaa.','A fan letter came for you. It was a drawing of a guitar with three necks. I deliver it without a stamp.')]],
 reiska:[[()=>woNT()>=3,LL('Sinulla on jo kolme biisiä, kuulin. Vaimo huuhtelee astioita sinun tahdissasi. Minä en kommentoi.','You have three tracks already, I hear. The wife rinses dishes to your tempo. I do not comment.')]],
 tapsa:[[()=>S.fans>=150,LL('Baarissa kysyttiin sinusta eilen. Joku sanoi tuntevansa sinut. Hän ei tuntenut, mutta tykkäsi kuulostaa siltä.','Someone asked about you at the bar yesterday. Someone claimed to know you. They did not, but they liked sounding like they did.')]],
 jonne:[[()=>woNT()>=2,LL('Pomo kysyi, kuka tuolla metsässä äänittelee. Sanoin, että yksi tulevaisuuden suuruus. Hän kirjasi sen muistiin.','The boss asked who is recording out in the forest. I said a future great. He wrote it down.')],[()=>woNR()>=8,LL('Kuulin, että olet jo äänittänyt puolet kylästä. Voisitko äänittää myös toimiston ilmastoinnin? Se laulaa.','I hear you have already recorded half the village. Could you also record the office ventilation? It sings.')]],
 kelo:[[()=>S.fans>=200,LL('Sinusta on alettu puhua keikkapaikoilla. Ei vielä pelkällä nimellä, mutta jo ”se, joka tekee sitä juttua”.','People are starting to talk about you at venues. Not by name yet, but already as “the one who does that thing”.')]],
 henna:[[()=>woNR()>=6,LL('Metsä kertoi, että kuuntelet sitä oikein. Se ei yleensä kehu. Se sanoi vain: ”hmm”.','The forest told me you listen to it properly. It does not usually compliment. It just said: “hmm”.')]],
 sirkka:[[()=>woNS()>=2,LL('Näytät kulkevan kuin tietäisit metsän salaisuudet. Älä kerro niitä. Tai kerro, mutta vain minulle.','You walk like someone who knows the forest secrets. Do not tell them. Or tell them, but only to me.')]],
 kauko:[[()=>woNR()>=4,LL('Pojat sanovat, että laiturilla on joku, joka kuuntelee aaltoja. Minä sanoin, että se on minun kaverini.','The boys say there is someone on the pier listening to the waves. I told them that is my friend.')]],
 eemeli:[[()=>S.fans>=100,LL('Koulussa sanottiin, että sä oot kuuluisa. Mä sanoin, että mä tiedän, ja että mä oon lähes sun manageri.','At school they said you are famous. I said I know, and that I am almost your manager.')]]};
// K12: kyläläiset puhuttelevat pelaajaa nimellä (pcCall) ja kommentoivat tämän uraa; nimi vain perusmuodossa, tekstit lasketaan puhehetkellä
{const A=(id,c,f)=>{(WO_XP[id]=WO_XP[id]||[]).push([()=>woPcHas()&&c(),f])},c=woCallE,a=woArtE;
 A('mummo',()=>true,()=>LL('No '+c()+', tule istumaan. Minä tunnen sinut jo lapsesta asti. Tai en, mutta sanon niin Ainolle.','Well '+c()+', come sit. I have known you since you were little. Or not, but I tell Aino that.'));
 A('mummo',()=>S.fans>=250,()=>LL('Aino näytti lehdestä, että '+c()+' on tehnyt jotain suurta. Minä sanoin, että tiesin sen. Aino sanoi, että en tiennyt. Tiesinpäs.','Aino showed me in the paper that '+c()+' has done something big. I said I knew. Aino said I did not. I did too.'));
 A('pertti',()=>S.fans>=60,()=>LL('Kirjeitä tulee jo osoitteella ”'+a()+', Saundimetsä”. Ei katua, ei numeroa. Perille menee silti. Kylä tietää.','Letters already arrive addressed to “'+a()+', Saundimetsä”. No street, no number. They still get there. The village knows.'));
 A('reiska',()=>true,()=>LL('Kuule '+c()+', jos nyt joskus soitat sen yhden biisin, jossa on se pitkä nousu, niin soita se vaimolle. Hän kutsui sitä ”hengitykseksi”.','Listen '+c()+', if you ever play that one track with the long build, play it for the wife. She called it “breathing”.'));
 A('tapsa',()=>S.fans>=150,()=>LL('Baarin seinälle tuli juliste: ”'+a()+'”. Joku väitti, että se on bändi. Toinen väitti, että se on lääke. Molemmat ostivat kaljan.','A poster went up on the bar wall: “'+a()+'”. Someone claimed it is a band. Someone else claimed it is a medicine. Both bought a beer.'));
 A('jonne',()=>S.fans>=250,()=>LL('Pomo kysyi, onko ”'+a()+'” jo sopimuksessa. Sanoin, että kysy häneltä itseltään. Pomo kalpeni, koska ei uskalla.','The boss asked whether “'+a()+'” is already under contract. I said ask them yourself. The boss turned pale because he does not dare.'));
 A('make',()=>S.fans>=60,()=>LL('Varastolla joku soittaa taukohuoneessa ”'+a()+'”-nimistä artistia. Kysyin, kuka se on. Sanoivat, että naapurin '+c()+'. Sanoin, että tiedän.','Somebody in the warehouse break room plays an artist called “'+a()+'”. I asked who it is. They said the neighbor, '+c()+'. I said I know.'));
 A('kelo',()=>S.fans>=400,()=>LL('Mä kerron jo kaikille, että tunnen artistin ”'+a()+'”. Se on pieni valhe, mutta kasvava. Pian se on totta.','I already tell everybody I know the artist “'+a()+'”. It is a small lie, but a growing one. Soon it will be true.'));
 A('henna',()=>true,()=>LL('Metsä kysyi nimeäsi. Sanoin: '+c()+'. Se sanoi ”hmm”. Se on sen versio nimikirjoituksesta.','The forest asked your name. I said: '+c()+'. It said “hmm”. That is its version of an autograph.'));
 A('sirkka',()=>S.fans>=250,()=>LL('Sanoin sienikerholle, että '+c()+' voisi joskus luennoida metsän äänistä. He nyökkäsivät kuin olisin sanonut jotain viisasta.','I told the mushroom club that '+c()+' could give a lecture on forest sounds some day. They nodded as if I had said something wise.'));
 A('kauko',()=>S.fans>=60,()=>LL('Laiturille tulee nykyään nuoria kysymään, onko '+c()+' täällä. Sanon, että kalastaa. Ei sitä kukaan kiistä.','Young people come to the pier now to ask whether '+c()+' is around. I say fishing. Nobody argues with that.'));
 A('eemeli',()=>S.fans>=60,()=>LL('Mä näytin kaverille sun kuvaa ja se sanoi, että toi on ”'+a()+'”. Mä sanoin, että tiiän! Mä oon jo melkein roudari.','I showed a friend your picture and they said that is “'+a()+'”. I said I know! I am almost a roadie already.'))}
function woSay(n,i){const L=n.l,ex=[],xt=WO_XT[n.id],s=woSeason();if(xt&&xt[s])ex.push(xt[s]);const xp=WO_XP[n.id];if(xp)for(const p of xp){let ok=false;try{ok=p[0]()}catch(e){}if(ok){try{ex.push(typeof p[1]==='function'?p[1]():p[1])}catch(e){}}}
 if(ex.length&&i%2===1)return ex[(i>>1)%ex.length];return L[(ex.length?i>>1:i)%L.length]}

// ---------- Viikon kylätapahtumat (yksi viikossa, S.wo.hp={w,id,st,done}) ----------
function woHapEnd(h,msg,tt){h.done=1;try{const o=woS();(o.hpd&&typeof o.hpd==='object'?o.hpd:(o.hpd={}))[h.id]=1}catch(e){}if(msg)log('good',msg);if(tt)woToast(tt);renderHud();save()}
function woHapBest(){let m=0;for(const t of (S.tracks||[]))m=Math.max(m,+t.q||0);return m}
function woHapSay(v,text){openDlg({title:v.e+' '+v.n,text,opts:[CLOSE]})}
// K11: uudet viikon tapahtumat (vuodenaikasidonnaisia)
const WO_HAP2=[
 {id:'pelimanni',ok:s=>s===1||s===2,e:'🪗',n:LL('Pelimanni-Paavo','Fiddler Paavo'),x:1180,y:492,look:{hair:'#d9b24a',shirt:'#c44a2a',hat:'cap',hc:'#2a2530'},go(h,v){
  if(h.done)return woHapSay(v,LL('Paavo pyyhkii otsaansa haitarin hihnaan. ”Kolme tanssijaa kaatui ilosta. Yksi vain kaatui.”','Paavo wipes his forehead on the accordion strap. “Three dancers fell over from joy. One just fell over.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Paavo vetää haitaria nurmikolla kolmea tanssijaa varten. Biitti on epäilyttävästi sama kuin suomisaundissa, vain hitaampi ja aidompi. ”Tule mukaan, nuori mies tai nainen tai mikä lienet!”','Paavo squeezes his accordion on the lawn for three dancers. The beat is suspiciously the same as in suomisaundi, just slower and more genuine. “Join in, young man or woman or whatever you are!”'),opts:[
   {t:LL('Tanssi polkkaa','Dance the polka'),sub:LL('−6 energiaa · +5 fania','−6 energy · +5 fans'),dis:S.energy<6,fn:()=>{if(h.done||S.energy<6)return;S.energy=cl(S.energy-6);S.fans+=5;woHapEnd(h,LL('Tanssit polkkaa nurmikolla. Naapurit kuvasivat ja video lähti kiertoon. −6 energiaa, +5 fania.','You danced a polka on the lawn. The neighbors filmed it and the video went around. −6 energy, +5 fans.'),LL('Polkka vei mennessään!','The polka swept you away!'))}},
   {t:LL('Pyydä uusi sävel','Ask for a new tune'),sub:LL('+4 inspiraatiota','+4 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+4);woHapEnd(h,LL('Paavo soitti sinulle sävelen, jonka nimi on ”Tämä ei ole se kappale”. +4 inspiraatiota.','Paavo played you a tune called “This is not that song”. +4 inspiration.'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'lumityo',ok:s=>s===3,e:'⛄',n:LL('Lumityömies-Lasse','Snow Worker Lasse'),x:770,y:488,look:{hat:'beanie',hc:'#e2504c',shirt:'#ffb347',hair:'#7a4a1c'},go(h,v){
  if(h.done)return woHapSay(v,LL('Lasse nojaa lapioon. ”Lunta tulee taas yöllä. Se on lumen luonne. Kiitos avusta.”','Lasse leans on his shovel. “More snow tonight. That is the nature of snow. Thanks for the help.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Lasse lapioi polkua kylän aukiolle. Lumi on pehmeää ja syvää, ja lapio on yksi kappale liian pieni. ”Autatko hetken? Maksan kaakaolla ja pienellä käteisellä.”','Lasse is shoveling the path to the village square. The snow is soft and deep, and the shovel is one size too small. “Will you help for a bit? I pay with cocoa and a little cash.”'),opts:[
   {t:LL('Auta lapioimaan','Help shovel'),sub:LL('−6 energiaa · +12 €','−6 energy · +12 €'),dis:S.energy<6,fn:()=>{if(h.done||S.energy<6)return;S.energy=cl(S.energy-6);S.money+=12;woHapEnd(h,LL('Lapioit polun auki. Lasse maksoi 12 € ja antoi kaakaota. −6 energiaa, +12 €.','You shoveled the path open. Lasse paid 12 € and gave you cocoa. −6 energy, +12 €.'),LL('Polku auki!','Path cleared!'))}},
   {t:LL('Rakenna lumiukko yhdessä','Build a snowman together'),sub:LL('+3 inspiraatiota · +2 fania','+3 inspiration · +2 fans'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+3);S.fans+=2;woHapEnd(h,LL('Rakensitte lumiukon, jolla on bassolaatikon näköinen nenä. +3 inspiraatiota, +2 fania.','You built a snowman with a nose that looks like a bass cabinet. +3 inspiration, +2 fans.'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'talkoot',ok:s=>s===0,e:'🧹',n:LL('Talkoo-Tuula','Volunteer Tuula'),x:840,y:496,look:{hair:'#c9a36a',shirt:'#3f9a48',hat:'cap',hc:'#ffd84a'},go(h,v){
  if(h.done)return woHapSay(v,LL('Tuula kuittaa listaasi. ”Kylä on taas hieman siistimpi. Se kestää kolme päivää.”','Tuula ticks off her list. “The village is a little tidier again. That lasts three days.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Kyläyhdistyksen kevättalkoot! Tuulalla on lista, haravia ja kahvia termoksessa. ”Roskat pois, sulamisvedet ojiin ja kaikki mukaan. Poikkeuksia ei ole, mutta kahvia on.”','The village association spring cleanup! Tuula has a list, rakes and coffee in a thermos. “Trash out, meltwater into the ditches and everyone joins in. No exceptions, but there is coffee.”'),opts:[
   {t:LL('Osallistu talkoisiin','Join the cleanup'),sub:LL('−6 energiaa · +4 fania · +3 inspiraatiota','−6 energy · +4 fans · +3 inspiration'),dis:S.energy<6,fn:()=>{if(h.done||S.energy<6)return;S.energy=cl(S.energy-6);S.fans+=4;S.insp=cl(S.insp+3);woHapEnd(h,LL('Osallistuit talkoisiin. Kylä hymyili ja joku jakoi bändisi tarroja. −6 energiaa, +4 fania, +3 inspiraatiota.','You joined the cleanup. The village smiled and someone handed out your band stickers. −6 energy, +4 fans, +3 inspiration.'),LL('Talkoohenki!','Volunteer spirit!'))}},
   {t:LL('Osta talkookahvit kaikille','Buy coffee for everyone'),sub:LL('−4 € · +5 energiaa','−4 € · +5 energy'),dis:S.money<4,fn:()=>{if(h.done||S.money<4)return;S.money-=4;S.energy=cl(S.energy+5);woHapEnd(h,LL('Tarjosit talkookahvit. Joku työnsi sinulle munkin. −4 €, +5 energiaa.','You bought coffee for the cleanup crew. Someone pushed a doughnut into your hand. −4 €, +5 energy.'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'lehtikasa',ok:s=>s===2,e:'🍂',n:LL('Haravoija-Heikki','Raker Heikki'),x:700,y:496,look:{hair:'#eeeeee',shirt:'#c4561f',hat:'cap',hc:'#8a4a22'},go(h,v){
  if(h.done)return woHapSay(v,LL('Heikki istuu lehtikasan viereen. ”Tuuli tuo ne takaisin. Minä haravoin ne takaisin. Näin kylä pysyy elossa.”','Heikki sits down next to the leaf pile. “The wind brings them back. I rake them back. That is how the village stays alive.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Heikki on haravoinut ison lehtikasan, jonka ruskan värit hehkuvat ilta-auringossa. ”Voit auttaa haravoinnissa tai hypätä kasaan, mutta sitä en ole sanonut.”','Heikki has raked a big leaf pile whose autumn colors glow in the evening sun. “You can help with the raking or jump in the pile, but I did not say that.”'),opts:[
   {t:LL('Haravoi Heikin kanssa','Rake with Heikki'),sub:LL('−5 energiaa · +8 €','−5 energy · +8 €'),dis:S.energy<5,fn:()=>{if(h.done||S.energy<5)return;S.energy=cl(S.energy-5);S.money+=8;woHapEnd(h,LL('Haravoit koko pihan. Heikki maksoi 8 € ja piti puheen lehtien puolesta. −5 energiaa, +8 €.','You raked the whole yard. Heikki paid 8 € and gave a speech in defense of leaves. −5 energy, +8 €.'),LL('Piha siisti!','Yard is tidy!'))}},
   {t:LL('Hyppää lehtikasaan','Jump into the leaf pile'),sub:LL('+4 energiaa · +2 inspiraatiota','+4 energy · +2 inspiration'),fn:()=>{if(h.done)return;S.energy=cl(S.energy+4);S.insp=cl(S.insp+2);woHapEnd(h,LL('Hyppäsit lehtikasaan. Heikki huokaisi, mutta nauroi. +4 energiaa, +2 inspiraatiota.','You jumped into the leaf pile. Heikki sighed, but laughed. +4 energy, +2 inspiration.'),LL('Lehtiä kaikkialla!','Leaves everywhere!'))}},{t:LL('Jatka matkaa','Move on')}]})}}];
const WO_HAP=[
 {id:'kirppis',ok:s=>s!==3,e:'🧺',n:LL('Kirppis-Kyösti','Flea Market Kyösti'),x:650,y:445,look:{hat:'cap',hc:'#e2504c'},go(h,v){
  if(h.done)return woHapSay(v,LL('”Kiitos kaupoista! Pedaali on nyt sinun murheesi. Minun murheeni on seuraava pöytä.”','“Thanks for the deals! The pedal is your problem now. My problem is the next table.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Kyösti availee pöytää nurmikolla: käytettyjä kaapeleita, rikkinäinen jalusta ja pedaali, jonka kyljessä lukee tussilla ”EI TOIMI, MUTTA SÄRKY ON HIENO”.','Kyösti is setting up a table on the lawn: used cables, a broken stand and a pedal with a marker note on its side: “DOES NOT WORK, BUT THE DISTORTION IS GREAT”.'),opts:[
   {t:LL('Osta pedaali','Buy the pedal'),sub:LL('−18 € · +10 inspiraatiota','−18 € · +10 inspiration'),dis:S.money<18,fn:()=>{if(h.done||S.money<18)return;S.money-=18;S.insp=cl(S.insp+10);woHapEnd(h,LL('Ostit kirppikseltä pedaalin, jonka särky on hienoa. −18 €, +10 inspiraatiota.','You bought a pedal from the flea market whose distortion is great. −18 €, +10 inspiration.'),LL('Kirppislöytö!','Flea market find!'))}},
   {t:LL('Osta kaapelikasa','Buy a pile of cables'),sub:LL('−6 € · +5 inspiraatiota','−6 € · +5 inspiration'),dis:S.money<6,fn:()=>{if(h.done||S.money<6)return;S.money-=6;S.insp=cl(S.insp+5);woHapEnd(h,LL('Kaapelikasasta löytyi jokaiseen tarpeeseen jotain. −6 €, +5 inspiraatiota.','The pile of cables had something for every need. −6 €, +5 inspiration.'),LL('Kaapeleita!','Cables!'))}},{t:LL('Kierrä pöytä','Walk past the table')}]})}},
 {id:'duel',ok:()=>true,e:'🎸',n:LL('Katusoittajat','Buskers'),x:905,y:505,look:{hair:'#ff7ad1',shirt:'#c66bff'},go(h,v){
  if(h.done)return woHapSay(v,LL('Katusoittajat pakkaavat ämpäriään. ”Hyvä ottelu. Kanat vaativat uusinnan ensi viikolle.”','The buskers are packing up their bucket. “Good match. The chickens demand a rematch next week.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Kaksi katusoittajaa on haastanut toisensa: toinen paukuttaa ämpäriä, toinen soittaa pelkällä kitaran kaulalla. Yleisö (kolme kanaa ja Eemeli) odottaa kolmatta haastajaa.','Two buskers have challenged each other: one pounds a bucket, the other plays only a guitar neck. The audience (three chickens and Eemeli) awaits a third challenger.'),opts:[
   {t:LL('Liity kaksintaisteluun','Join the duel'),sub:LL('−8 energiaa · tulos riippuu parhaasta biisistäsi','−8 energy · the result depends on your best track'),dis:S.energy<8,fn:()=>{if(h.done||S.energy<8)return;S.energy=cl(S.energy-8);const w=woHapBest()>=50;
    if(w){S.fans+=8;S.insp=cl(S.insp+4)}else{S.fans+=2;S.insp=cl(S.insp+3)}
    woHapEnd(h,w?LL('Voitit katusoittajien kaksintaistelun! Kanat hurrasivat. +8 fania, +4 inspiraatiota.','You won the buskers\' duel! The chickens cheered. +8 fans, +4 inspiration.'):LL('Hävisit kaksintaistelun, mutta yleisö sääli. +2 fania, +3 inspiraatiota.','You lost the duel, but the audience took pity. +2 fans, +3 inspiration.'),w?LL('Voitto!','Victory!'):LL('Hävisit, mutta kunnialla','Lost, but with honor'))}},
   {t:LL('Katsele vierestä','Watch from the side'),sub:LL('+2 inspiraatiota','+2 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+2);woHapEnd(h,LL('Katsoit katusoittajien kaksintaistelua penkiltä. +2 inspiraatiota.','You watched the buskers\' duel from a bench. +2 inspiration.'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'kissa',ok:()=>true,cat:1,e:'🧶',n:LL('Huolestunut Helmi','Worried Helmi'),x:600,y:470,look:{hair:'#d9b24a',shirt:'#ff7ad1'},go(h,v){
  if(h.done)return woHapSay(v,LL('Mirri nukkuu bassolaatikon päällä ja hyrisee neljäsosanuotteja. Helmi vilkuttaa sinulle ikkunasta.','Mirri sleeps on top of the bass cabinet, purring quarter notes. Helmi waves to you from the window.'));
  if(!h.st)return openDlg({title:v.e+' '+v.n,text:LL('Kissani Mirri on kadonnut! Se tykkää matalista taajuuksista, joten se on varmaan jossain bileaukion tienoilla. Etsisitkö?','My cat Mirri has gone missing! She likes low frequencies, so she is probably somewhere around the party clearing. Would you look for her?'),opts:[
   {t:LL('Lupaan etsiä','I promise to look'),sub:LL('Kissa on bileaukion eteläpuolella','The cat is south of the party clearing'),fn:()=>{if(h.st)return;h.st=1;woVisC=null;woToast(LL('Etsi Mirri-kissa bileaukion tienoilta.','Find Mirri the cat around the party clearing.'));log('',LL('Helmi pyysi etsimään kadonnutta Mirri-kissaa bileaukion tienoilta.','Helmi asked you to look for the missing cat Mirri around the party clearing.'));save()}},{t:LL('Ei nyt','Not now')}]});
  if(h.st===1)return woHapSay(v,LL('Eikö Mirriä ole vielä näkynyt? Se pyörii kuulemma bileaukion eteläpuolella ja tuijottaa bassokaiuttimia.','Has Mirri not been seen yet? She is supposedly hanging around south of the party clearing, staring at the bass speakers.'));
  openDlg({title:v.e+' '+v.n,text:LL('Mirri! Missä sinä olet ollut! Helmi painaa poskensa kissaa vasten. Kissa näyttää tyytyväiseltä ja vähän kuuroltakin.','Mirri! Where have you been! Helmi presses her cheek against the cat. The cat looks content and a little deaf.'),opts:[
   {t:LL('Anna kissa takaisin','Give the cat back'),sub:LL('+15 € · +3 inspiraatiota','+15 € · +3 inspiration'),fn:()=>{if(h.done)return;S.money+=15;S.insp=cl(S.insp+3);woHapEnd(h,LL('Toit Mirrin kotiin. Helmi työnsi taskuusi löytöpalkkion: +15 €, +3 inspiraatiota.','You brought Mirri home. Helmi slipped a finder\'s fee into your pocket: +15 €, +3 inspiration.')+hkLup(true),LL('Mirri on kotona!','Mirri is home!'))}}]})}},
 {id:'sauna',ok:()=>true,e:'🧖',n:LL('Löylyjussi','Steam Jussi'),x:850,y:965,look:{hair:'#eeeeee',shirt:'#f4f4f4'},go(h,v){
  if(h.done)return woHapSay(v,LL('Jussi heittää vielä yhden kauhallisen. ”Kaikki on jo kerrottu. Loput on huhua, ja huhu on jo kierrätetty.”','Jussi throws one more ladle of water. “Everything has been told already. The rest is rumor, and the rumor has already been recycled.”'));
  const G=typeof GIGS!=='undefined'&&GIGS.length?GIGS[(woHash(S.week,5)*GIGS.length)|0]:null;
  openDlg({title:v.e+' '+v.n,text:LL('Saunassa liikkuu iltaisin huhuja. Jussi supattaa: ”'+(G?'Kuulin, että '+esc(G.n)+' etsii uusia esiintyjiä. Ehtona on noin '+G.fans+' fania ja hyvä biisi.':'Kuulin, että baarin takahuoneessa treenaa uusi bändi. Heiltä puuttuu vain kaikki.')+'”','Rumors go around the sauna in the evenings. Jussi whispers: “'+(G?'I heard '+esc(G.n)+' is looking for new performers. The requirement is about '+G.fans+' fans and a good track.':'I heard a new band is rehearsing in the back room of the bar. They only lack everything.')+'”'),opts:[
   {t:LL('Heitä löylyä ja kuuntele','Throw steam and listen'),sub:LL('+4 inspiraatiota · +3 energiaa','+4 inspiration · +3 energy'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+4);S.energy=cl(S.energy+3);woHapEnd(h,LL('Saunalla kuului huhu'+(G?' keikasta '+G.n:'')+'. +4 inspiraatiota, +3 energiaa.','At the sauna you heard a rumor'+(G?' about the gig '+G.n:'')+'. +4 inspiration, +3 energy.'),LL('Hyvä huhu!','Good rumor!'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'jaa',ok:s=>s===3,e:'🎣',n:LL('Pilkki-Pentti','Ice Fishing Pentti'),x:540,y:1110,look:{hat:'beanie',hc:'#4fc3ff',shirt:'#e2504c'},go(h,v){
  if(h.done)return woHapSay(v,LL('Pentti tuijottaa avantoa. ”Ei se kala, se on se hiljaisuus. Mutta nyt se ulisi taas.”','Pentti stares at the ice hole. “It is not the fish, it is the silence. But now it is howling again.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Pentti istuu avannon vieressä ja pitää lasipurkkia. ”Äänitin jään alta ulinaa. Kuulostaa laivalta, joka ei ole koskaan ollut olemassa.”','Pentti sits by the ice hole holding a glass jar. “I recorded howling from under the ice. It sounds like a ship that has never existed.”'),opts:[
   {t:LL('Ota ulina-sämple','Take the howl sample'),sub:LL('+8 inspiraatiota','+8 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+8);woHapEnd(h,LL('Sait Pentiltä jään alta äänitetyn ulinasämplen. +8 inspiraatiota.','You got a howl sample recorded under the ice from Pentti. +8 inspiration.'),LL('Sämple talteen!','Sample saved!'))}},
   {t:LL('Istu pilkille hetkeksi','Sit and ice fish for a bit'),sub:LL('+4 energiaa','+4 energy'),fn:()=>{if(h.done)return;S.energy=cl(S.energy+4);woHapEnd(h,LL('Istuit pilkillä. Kala ei syönyt, mutta mieli lepäsi. +4 energiaa.','You sat ice fishing. The fish did not bite, but your mind rested. +4 energy.'))}},{t:LL('Jatka matkaa','Move on')}]})}},
 {id:'juliste',ok:s=>s<=1,obj:1,lbl:LL('Lue juliste','Read the poster'),e:'📜',n:LL('Festarijuliste','Festival Poster'),x:1130,y:448,go(h,v){
  if(h.done)return woHapSay(v,LL('Julisteessa on nyt sinun nimesi tussilla. Joku on piirtänyt viereen basson ja hymiön.','Your name is now written on the poster in marker. Someone has drawn a bass and a smiley next to it.'));
  openDlg({title:v.e+' '+v.n,text:LL('”SUURI KESÄFESTARI – avoin lava, kolme tuntia bassoa, makkaraa.” Alareunassa on repeytyvä lappu: ”Ilmoittautumiset tähän.”','“GREAT SUMMER FESTIVAL – open stage, three hours of bass, sausages.” At the bottom is a tear-off slip: “Sign-ups here.”'),opts:[
   {t:LL('Ilmoittaudu avoimeen lavaan','Sign up for the open stage'),sub:LL('−10 energiaa · +7 fania','−10 energy · +7 fans'),dis:S.energy<10,fn:()=>{if(h.done||S.energy<10)return;S.energy=cl(S.energy-10);S.fans+=7;woHapEnd(h,LL('Esiinnyit festarin avoimessa lavassa. Makkaranpaistajat tanssivat. −10 energiaa, +7 fania.','You performed on the festival open stage. The sausage grillers danced. −10 energy, +7 fans.'),LL('Lavalle!','To the stage!'))}},
   {t:LL('Liimaa oma lappu viereen','Stick your own note next to it'),sub:LL('−5 € · +3 fania','−5 € · +3 fans'),dis:S.money<5,fn:()=>{if(h.done||S.money<5)return;S.money-=5;S.fans+=3;woHapEnd(h,LL('Liimasit oman lappusi festarijulisteen viereen. −5 €, +3 fania.','You stuck your own note next to the festival poster. −5 €, +3 fans.'),LL('Lappu liimattu','Note stuck up'))}},{t:LL('Anna olla','Leave it')}]})}},
 {id:'fani',ok:()=>true,e:'🎧',n:LL('Fani-Fanni','Fan Fanni'),x:980,y:455,look:{hair:'#4fc3ff',shirt:'#7dff6a'},go(h,v){
  if(h.done)return woHapSay(v,LL('Fanni heiluttaa kuulokkeita. ”Kuuntelen sitä uudestaan. Ja uudestaan. Naapuri on jo oppinut sanat.”','Fanni waves her headphones. “I am listening to it again. And again. The neighbor has already learned the words.”'));
  let b=null;for(const t of (S.tracks||[]))if(!b||(+t.q||0)>(+b.q||0))b=t;
  if(b)return openDlg({title:v.e+' '+v.n,text:LL('Olen kuunnellut biisiäsi ”'+esc(b.name||'nimetön')+'” koko viikon! Voisitko nimikirjoittaa tähän kuulokkeeseen? Se on ainoa, joka toimii.','I have been listening to your track “'+esc(b.name||'unnamed')+'” all week! Could you sign this headphone? It is the only one that works.'),opts:[
   {t:LL('Kiitä ja nimikirjoita','Thank her and sign'),sub:LL('+4 fania · +3 inspiraatiota','+4 fans · +3 inspiration'),fn:()=>{if(h.done)return;S.fans+=4;S.insp=cl(S.insp+3);woHapEnd(h,LL('Nimikirjoitit fanin kuulokkeen. +4 fania, +3 inspiraatiota.','You signed the fan\'s headphone. +4 fans, +3 inspiration.'),LL('Fani ilahtui!','The fan is delighted!'))}}]});
  openDlg({title:v.e+' '+v.n,text:LL('Kuulin, että teet musiikkia. Julkaise jotain, niin tulen kuuntelemaan – lupaan olla ensimmäinen!','I heard you make music. Release something and I will come listen – I promise to be the first!'),opts:[
   {t:LL('Lupaan julkaista','I promise to release'),sub:LL('+2 inspiraatiota','+2 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+2);woHapEnd(h,LL('Lupasit fanille julkaista jotain. Paine on nyt päällä. +2 inspiraatiota.','You promised the fan to release something. The pressure is on now. +2 inspiration.'))}}]})}},
 ...WO_HAP2];
function woHp(){const o=woS();if(o.hp&&typeof o.hp==='object'&&o.hp.w===S.week&&typeof o.hp.id==='string')return o.hp;
 const s=woSeason(),el=WO_HAP.filter(d=>d.ok(s)&&d.id!==o.hpl),d=el[(woHash(S.week,31)*el.length)|0]||WO_HAP[1];
 o.hpl=d.id;woVisC=null;return o.hp={w:S.week,id:d.id,st:0,done:0}}
function woMkVis(d){const r=seeded(d.x*7+d.y),L=woLook(r,d.look),v={id:'h_'+d.id,e:d.e,n:d.n,x:d.x,y:d.y,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),mv:false,ph:r()*9,vis:1,lbl:d.lbl,
  dr:d.obj?'woDrPoster':'woDrVis',talk:()=>d.go(woHp(),v)};woUnstick(v);return v}
function woMkCat(){const v={id:'h_mirri',e:'🐈',n:LL('Mirri-kissa','Mirri the cat'),x:1195,y:985,mv:false,vis:1,lbl:LL('Nosta kissa syliin','Pick up the cat'),dr:'woDrCat',
  talk:()=>{const h=woHp();if(h.st!==1)return;openDlg({title:LL('🐈 Mirri-kissa','🐈 Mirri the cat'),text:LL('Mirri istuu bileaukion kaiuttimen vieressä ja tuijottaa sinua. Ilmeestä päätellen se on kuullut jo kaiken, eikä ollut vaikuttunut.','Mirri sits next to the party clearing speaker and stares at you. Judging by the look, she has heard it all and was not impressed.'),opts:[
   {t:LL('Nosta syliin','Pick her up'),sub:LL('Vie Mirri takaisin Helmille','Take Mirri back to Helmi'),fn:()=>{if(h.st!==1)return;h.st=2;woVisC=null;woToast(LL('Mirri on sylissä! Vie se Helmille.','You are holding Mirri! Take her to Helmi.'));log('',LL('Löysit Mirrin. Vie kissa takaisin Helmille.','You found Mirri. Take the cat back to Helmi.'));save()}},{t:LL('Anna olla','Leave her')}]})}};woUnstick(v);return v}
function woVisList(){if(!S||!S.week)return WO_NONE;const h=woHp(),k=h.w+h.id+(h.st|0);if(woVisC&&woVisC.k===k)return woVisC.a;
 const d=WO_HAP.find(q=>q.id===h.id),a=[];if(d){a.push(woMkVis(d));if(d.cat&&h.st===1)a.push(woMkCat())}
 woVisC={k,a};return a}
const WO_NB={d:0,b:null};function woNb(n){const d=Math.hypot(n.x-wp.x,n.y-wp.y);if(d<WO_NB.d){WO_NB.d=d;WO_NB.b=n}}

// ---------- Eläimet ----------
const WO_MOOSE={x:1560,y:1150,ax:1560,ay:1150,r:200,tx:0,ty:0,mv:false,w:2,d:1,flee:0,fx:1,fy:0,said:0,dr:'woDrMoose'};
function woUpdMoose(m,dt){const dx=m.x-wp.x,dy=m.y-wp.y,d=Math.hypot(dx,dy);
 if(d<105&&m.flee<=0){m.flee=2.2;const a=Math.atan2(dy,dx)+R(-.5,.5);m.fx=Math.cos(a);m.fy=Math.sin(a);if(!m.said){m.said=1;woToast(LL('Hirvi säikähti ja loikki tiehensä. Pysy vähän kauempana.','The moose got spooked and bounded away. Keep a bit more distance.'))}}
 if(m.flee>0){m.flee-=dt;m.mv=true;m.d=m.fx<0?-1:1;const ox=m.x,oy=m.y;woMove(m,m.fx*210*dt,m.fy*210*dt,7);
  if(Math.abs(m.x-ox)+Math.abs(m.y-oy)<1){const a=R(0,6.28);m.fx=Math.cos(a);m.fy=Math.sin(a)}if(m.flee<=0){m.mv=false;m.w=1}return}
 woWander(m,dt,34,7)}
const WO_SQ=[];for(let i=0;i<6&&WO_SQT.length;i++){const c=WO_SQT[(i*7+3)%WO_SQT.length];WO_SQ.push({x:c.x+9,y:c.y+3,tx:0,ty:0,st:0,w:0,d:1,dr:'woDrSq'})}
for(let i=0;i<4&&WO_SQT2.length;i++){const c=WO_SQT2[(i*5+1)%WO_SQT2.length];WO_SQ.push({x:c.x+9,y:c.y+3,tx:0,ty:0,st:0,w:0,d:1,dr:'woDrSq',lst:WO_SQT2})} // K14: syvän metsän oravat
function woUpdSq(q,dt){
 if(q.st===0){if(Math.hypot(q.x-wp.x,q.y-wp.y)<72){let c=null;for(let k=0;k<8;k++){c=rnd(q.lst||WO_SQT);const d=Math.hypot(c.x-q.x,c.y-q.y);if(d>60&&d<420)break}q.tx=c.x+9;q.ty=c.y+3;q.st=1}}
 else if(q.st===1){const dx=q.tx-q.x,dy=q.ty-q.y,l=Math.hypot(dx,dy);if(l<8){q.st=2;q.w=R(2,4)}else{q.x+=dx/l*270*dt;q.y+=dy/l*270*dt;q.d=dx<0?-1:1}}
 else if((q.w-=dt)<0)q.st=0}
const WO_BIRDS=[[640,472],[1250,500],[1040,930],[960,1180],[1500,480],[330,880]].map((a,i)=>({x:a[0],y:a[1],n:3+i%3,st:0,t:0,vx:0,dr:'woDrBirds'}));
[[2120,1150],[2450,1500],[1100,1560],[2300,520],[700,1650]].forEach((a,i)=>WO_BIRDS.push({x:a[0],y:a[1],n:3+i%3,st:0,t:0,vx:0,dr:'woDrBirds'})); // K14: syvän metsän linnut
function woUpdBirds(b,dt){const d=Math.hypot(b.x-wp.x,b.y-wp.y);if(b.st===0){if(d<86){b.st=1;b.t=0;b.vx=(b.x<wp.x?-1:1)*R(70,120)}}else{b.t+=dt;if(b.t>9&&d>260)b.st=0}}
const WO_MOSQ={x:790,y:1040};
const WO_BIKE={x:0,y:436,d:1,on:0,w:14,bell:0,dr:'woDrBike'};
function woUpdBike(b,dt){if(!b.on){if((b.w-=dt)>0)return;if(woSeason()!==3&&woNight()<.5&&woWeather()!=='rain'){b.on=1;b.d=Math.random()<.5?1:-1;b.x=b.d>0?40:1660;b.y=b.d>0?438:420;b.bell=0}else b.w=5;return}
 b.x+=b.d*125*dt;if(!b.bell&&Math.abs(b.x-wp.x)<80&&Math.abs(b.y-wp.y)<70){b.bell=1;woToast(LL('Kling kling! Pyöräilijä ohittaa.','Ring ring! A cyclist passes by.'));woSfx('bell',.45)}
 if(b.x<20||b.x>1680){b.on=0;b.w=R(25,55)}}
// Jäljet: lumessa sinertävät, sateessa märät, kuivalla polulla pölyhaituva
const WO_FP=[];let woFpD=0,woFpS=1;
function woFoot(ox,oy){const d=Math.hypot(wp.x-ox,wp.y-oy);if(d<.2||d>30){return}woFpD+=d;if(woFpD<13)return;woFpD=0;woFpS=-woFpS;
 const tt=woT(wp.x,wp.y),s=woSeason();if(tt===3||tt===5||tt===6)return;const wx=woWeather(),k=s===3?1:wx==='rain'?2:tt===1&&s!==0?3:0;if(!k)return;
 const dx=(wp.x-ox)/d,dy=(wp.y-oy)/d,x=wp.x-dx*3-dy*3.5*woFpS,y=wp.y-dy*3+dx*3.5*woFpS;
 if(woT(x,y)>1||woInLake(x,y))return;
 WO_FP.push({x,y,angle:Math.atan2(dy,dx),t:time,k});if(WO_FP.length>26)WO_FP.shift();
 if(k!==3&&(++woStepN%6===0))woSfx('step',k===2?.5:.38)} // askeleet lumessa ja sateessa harvakseltaan (joka kuudes jälki)
let woStepN=0;

// ---------- Kerättävät (sienet, marjat…) ----------
const WO_PKK=[{n:LL('ketunleipää','wood sorrel'),e:1,v:2,c:'#9be07a'},{n:LL('mustikoita','blueberries'),e:1,v:2,c:'#3a4fd0'},{n:LL('suppilovahveroita','funnel chanterelles'),e:0,v:2,c:'#c79a3a'},{n:LL('puolukoita','lingonberries'),e:1,v:2,c:'#d6362f'},{n:LL('jäisen kävyn','a frosty pinecone'),e:0,v:1,c:'#7a5230'}];
function woPkList(){const wk=S.week;if(woPkC&&woPkC.w===wk)return woPkC.a;const s=woSeason(),k=woPk(),a=[];
 for(const p of WO_PKP){if(k.got[p.i]||woHash(wk,p.i+100)>=(s===3?.22:.45))continue;
  /* myöhemmin lisätyt rakennukset (kirkko, jooga…) voivat peittää kerättävän: ohitetaan ne */
  if(PLACES.some(q=>Math.abs(q.x-p.x)<56&&p.y>q.y-34&&p.y<q.y+34)||!woReachable(p.x,p.y))continue;a.push({i:p.i,x:p.x,y:p.y,k:s===0?0:s===1?1:s===2?2+p.i%2:4})}
 woPkC={w:wk,a};return a}
// K13: kerättävä, jota ei voi saavuttaa (puiden ympäröimä tasku) tai joka on jäänyt esteen alle, ohitetaan: kerran lasketaan kotipihasta saavutettavat ruudut
let WO_RC=null,WO_RCn=-1;
function woReach(){if(WO_RC&&WO_RCn===PLACES.length)return WO_RC;const G=WO_G,GW=WO_GW,seen=new Uint8Array(WO_GW*WO_GH),q=[((400/20)|0)*GW+((450/20)|0)];seen[q[0]]=1;
 for(let h=0;h<q.length;h++){const i=q[h],gx=i%GW,gy=(i/GW)|0;for(let k=0;k<4;k++){const nx=gx+WO_NX[k],ny=gy+WO_NY[k];if(nx<0||ny<0||nx>=GW||ny>=WO_GH)continue;const j=ny*GW+nx;if(seen[j]||!woOkT(G[j],false))continue;seen[j]=1;q.push(j)}}
 WO_RCn=PLACES.length;return WO_RC=seen}
const woReachable=(x,y)=>{const r=woReach();return r[Math.max(0,Math.min(WO_GH-1,(y/20)|0))*WO_GW+Math.max(0,Math.min(WO_GW-1,(x/20)|0))]===1&&woFree(x,y,6)};
function woPick(q){const k=woPk(),K=WO_PKK[q.k];if(k.n>=5){if(woToastT<=0)woToast(LL('Kori on jo täynnä tältä viikolta – jätetään loput oraville.','The basket is already full for this week – leave the rest for the squirrels.'));return}
 k.got[q.i]=1;k.n++;woPkC=null;if(K.e)S.energy=cl(S.energy+K.v);else S.insp=cl(S.insp+K.v);
 const b='+'+K.v+(K.e?LL(' energiaa',' energy'):LL(' inspiraatiota',' inspiration'));log('good',LL('Löysit '+K.n+'. '+b+'. ('+k.n+'/5 tällä viikolla)','You found '+K.n+'. '+b+'. ('+k.n+'/5 this week)'));woToast(LL('Löysit '+K.n+'! '+b,'You found '+K.n+'! '+b));woSfx('pop',.7);woBasket(k);renderHud()}

// ---------- Toiminnot (E) ----------
function nearPlace(){return PLACES.find(p=>!(SP_UL.on&&p.id==='spuge')&&Math.hypot(p.x-wp.x,p.y+WO_DOOR-wp.y)<48)}
// oven kohta: jos paikan y ei ole 20:n monikerta, estoruudut ulottuvat oven eteen – siirretään ovipistettä alaspäin kunnes pelaaja mahtuu
function woDoor(p){let y=p.y+WO_DOOR;for(let k=0;k<16&&!woFree(p.x,y,6);k++)y+=2;return y}
function woSfx2(n,fb,v){try{if(!sfx(n,v)&&fb)sfx(fb,v)}catch(e){}} // näyte jos ladattu, muuten vanha syntetisoitu ääni
function enterPlace(id){if(S)woS().seen['p_'+id]=1;emit('teko','paikka-'+id);wp.path=null;woSfx2('doorOpen','door',.8);
 // Jörön valikko tulee hahmot.js:stä (CA_MENU.joro); jos se puuttuu, näytetään lyhyt teksti eikä kaadu
 if(id==='joro'&&!(typeof CA_MENU!=='undefined'&&CA_MENU&&CA_MENU.joro)){return openDlg({title:'🍷 '+LL('Jörön tila','Jörö\'s Homestead'),text:LL('Hirsitalon savupiipusta nousee savua. Pihalla koira nostaa päätään, ja aitasta kuuluu hyvin tarkkaa jumputusta. Kukaan ei ole juuri nyt kotona – mutta pöydällä on pullo ja lappu: ”Palaa pian.”','Smoke rises from the chimney of the log house. In the yard a dog lifts its head, and a very precise thump comes from the shed. Nobody is home right now – but there is a bottle on the table and a note: “Back soon.”'),opts:[CLOSE]})}
 if(S&&!(S.sick>0)&&!S.tour&&['mohi','joro','matka'].includes(id)){
  if(!S.pend)caInit(S);wp.tx=null;wp.auto=null;}
 placeMenu(id)}
function woRec(id){const o=woS(),r=WO_REC[id];
 if(o.rec.includes(id))return openDlg({title:'🎙️ '+r.n,text:LL('Tämä on jo nauhalla. ','This is already on tape. ')+rnd([LL('Toinen otto ei olisi yhtään parempi.','A second take would not be any better.'),LL('Kuuntelet hetken ihan vain huviksesi.','You listen for a moment just for fun.'),LL('Hyvä sämple ei kulu kuuntelemalla.','A good sample does not wear out from listening.')]),opts:[CLOSE]});
 openDlg({title:LL('🎙️ Kenttä-äänitys: ','🎙️ Field Recording: ')+r.n,text:r.d,opts:[{t:LL('Äänitä','Record'),sub:LL('+5 inspiraatiota · uusi sämple kokoelmaan (kerran)','+5 inspiration · a new sample for the collection (once)'),fn:()=>{if(o.rec.includes(id))return;o.rec.push(id);S.insp=cl(S.insp+5);
  log('good',LL('Äänitit: '+r.n+'. +5 inspiraatiota. ('+o.rec.length+'/'+WO_RECN+' kenttä-äänitystä)','You recorded: '+r.n+'. +5 inspiration. ('+o.rec.length+'/'+WO_RECN+' field recordings)'));
  if(o.rec.length%4===0){const f=o.rec.length>=WO_RECN?25:10;S.fans+=f;log('ev good',(o.rec.length>=WO_RECN?LL('Kaikki kenttä-äänitykset koossa! Julkaisit legendaarisen sämplepaketin.','All field recordings collected! You released a legendary sample pack.'):LL('Julkaisit pienen sämplepaketin kenttä-äänityksistäsi.','You released a small sample pack of your field recordings.'))+LL(' +'+f+' fania.',' +'+f+' fans.'))}
  woBlip();woSfx('pop',.8);if(o.rec.length>=WO_RECN)woSfx('ach');woToast(LL('🎙️ '+r.n+' on nauhalla!','🎙️ '+r.n+' is on tape!'));emit('worec',id,o.rec);save()}},{t:LL('Ei nyt','Not now')}]})}
// K87: kohde on kerätty, nauhoitettu, luettu tai tehty tältä erää, joten kuvake piiloon (bridge3d: done). Paikassa voi silti käydä.
// q.done(viikko, S.wo) = kohteen oma ehto. Äänityspaikka on piilossa myös silloin, kun ääntä ei nyt kuulu (vuodenaika, sää).
function woPoiDone(q){if(!S)return false;const o=woS(),w=woWk();if(q.done)return !!q.done(w,o);
 if(q.t==='rec'){const id=q.rec();return !id||o.rec.includes(id)}
 return !!(q.t==='once'?o.seen[q.id]:q.t==='wk'?w[q.id]:q.t==='sign'?o.seen['s_'+q.id]:q.t==='post'?w.posti||woTier()<1:q.t==='rest'?w.laavu:woActDone(q))}
function woPoi(q){const o=woS();
 if(q.t==='post')return woPost();
 if(q.t==='act'){woSfx('click',.4);return q.go()}
 if(q.t==='rec'){const id=q.rec();if(id)woRec(id);else openDlg({title:LL('🎙️ Ei äänitettävää','🎙️ Nothing to Record'),text:q.no,opts:[CLOSE]})}
 else if(q.t==='sign'){o.seen['s_'+q.id]=1;openDlg({title:LL('🪧 Kyltti','🪧 Sign'),text:typeof q.txt==='function'?q.txt():q.txt,opts:[CLOSE]})}
 else if(q.t==='once'){if(o.seen[q.id])openDlg({title:q.ti,text:q.tx2,opts:[CLOSE]});
  else openDlg({title:q.ti,text:q.tx,opts:[{t:q.bt,sub:q.sub,fn:()=>{if(o.seen[q.id])return;o.seen[q.id]=1;q.fn();woSfx('bell');woSfx('ach',.7);woToast(LL('🗝️ Salapaikka löytyi! ','🗝️ Secret spot found! ')+woNS()+'/'+WO_POI.filter(z=>z.t==='once').length);save()}},{t:LL('Antaa olla','Leave it')}]})}
 else if(q.t==='wk'){const w=woWk();q=q.alt&&{...q,...q.alt()}||q;if(w[q.id])openDlg({title:q.ti,text:q.tx2,opts:[CLOSE]});else openDlg({title:q.ti,text:q.tx,opts:[{t:q.bt,sub:q.sub,fn:()=>{const w2=woWk();if(w2[q.id])return;w2[q.id]=1;q.fn();save()}},{t:LL('Antaa olla','Leave it')}]})}
 else if(q.t==='rest'){const w=woWk();openDlg({title:LL('🔥 Laavu & nuotio','🔥 Lean-to & Campfire'),text:w.laavu?LL('Nuotio rätisee yhä, mutta olet jo levännyt täällä tällä viikolla. Makkaratikku nojaa kiveen tyhjänä.','The campfire still crackles, but you have already rested here this week. The sausage stick leans empty against a rock.'):LL('Nuotio rätisee. Joku on jättänyt makkaratikun nojalleen ja termospullon, jossa on vielä lämmintä.','The campfire crackles. Someone has left a sausage stick leaning and a thermos that is still warm.'),
  opts:w.laavu?[CLOSE]:[{t:LL('Istahda hetkeksi','Sit down for a while'),sub:LL('+4 energiaa (kerran viikossa)','+4 energy (once a week)'),fn:()=>{if(woWk().laavu)return;woWk().laavu=1;S.energy=cl(S.energy+4);log('good',LL('Istuit laavulla nuotion ääressä. +4 energiaa.','You sat by the campfire at the lean-to. +4 energy.'));save()}},{t:LL('Jatka matkaa','Move on')}]})}}
function woNear(){const p=nearPlace();if(p)return{t:p.n,p,f:()=>enterPlace(p.id),k:'place',id:p.id}; // K72: k/id = kohteen tyyppi ja tunniste (3D-silta, ei käännetystä tekstistä)
 WO_NB.d=40;WO_NB.b=null;for(const n of WO_NPC)if(n.on!==false)woNb(n);for(const n of woVisList())woNb(n);const b=WO_NB.b;
 if(b)return{t:b.lbl||(LL('Juttele: ','Talk: ')+b.n),f:()=>b.talk?b.talk():woTalk(b),k:'npc',id:b.id};
 let q=null,bd=1e9;for(const o of WO_POI){if(o.on&&!o.on())continue;const d=Math.hypot(o.x-wp.x,o.y-wp.y);if(d<o.r&&d<bd){bd=d;q=o}}
 if(q)return{t:q.n,f:()=>woPoi(q),k:'poi',id:q.id};
 const m=WO_MOOSE;if(S&&Math.hypot(m.x-wp.x,m.y-wp.y)<175&&!woS().rec.includes('hirvi'))return{t:LL('Äänitä hirvi','Record the moose'),f:()=>woRec('hirvi'),k:'animal',id:'moose'};
 return null}
function woMap(){const o=woS(),s=woSeason(),sec=WO_POI.filter(q=>q.t==='once'),ns=sec.filter(q=>o.seen[q.id]).length;
 openDlg({title:LL('🗺️ Saundimetsän kartta','🗺️ Saundimetsä Map'),text:WO_SEAS[s]+LL(', viikko ',', week ')+woWoy()+' · '+(woAurora()?LL('revontulia','northern lights'):WO_WXN[woWeather()])+'<br>'+LL('Kenttä-äänitykset: <b>'+o.rec.length+'/'+WO_RECN+'</b> · Salapaikat: <b>'+ns+'/'+sec.length+'</b><br>'+(woPhOk()?'Pikamatka onnistuu paikkoihin, joissa olet jo käynyt.':'📱 Puhelimesi on rikki, joten pikamatka ei toimi. Käytetty puhelin Laitekaupasta ja nettikortti Siwasta – siihen asti kävellään.'),'Field recordings: <b>'+o.rec.length+'/'+WO_RECN+'</b> · Secret spots: <b>'+ns+'/'+sec.length+'</b><br>'+(woPhOk()?'Fast travel works to places you have already visited.':'📱 Your phone is broken, so fast travel does not work. A used phone from the Gear Shop and a data card from Siwa – until then, you walk.'))+'<br>'+LL('Kylän maine: <b>'+WO_TN[woTier()]+'</b> · vuosi '+woYear(),'Village status: <b>'+WO_TN[woTier()]+'</b> · year '+woYear())+(woFest()?'<br>'+LL('🥕 Sadonkorjuujuhla aukion laidalla tällä viikolla!','🥕 Harvest Festival at the edge of the square this week!'):''),
  opts:PLACES.filter(p=>p.id!=='joro'||woJoroFound()).map(p=>({t:p.e+' '+p.n,sub:p.noFast?(p.noFastTxt||LL('Ei pikamatkaa – kävele itse','No fast travel – walk there yourself')):!o.seen['p_'+p.id]?LL('Et ole vielä käynyt täällä','You have not been here yet'):woPhOk()?LL('Pikamatka','Fast travel'):woPhWhy(),dis:!!p.noFast||!o.seen['p_'+p.id]||!woPhOk(),fn:()=>{wp.x=p.x;wp.y=p.y+WO_DOOR+4;wp.tx=null;wp.auto=null;wp.path=null;woUnstick(wp)}})).concat(CLOSE)})}

// ---------- Päivitys ----------
function updWorld(dt){woSyncPlaces();
 woDay=(woDay+dt/240)%1;if(woToastT>0)woToastT-=dt;if(woTrip>0)woTrip-=dt;
 woUnstick(wp);woK13Upd(dt);if(woMg){woNearC=null;wp.vx=wp.vy=0;return}
 if(wp.path){if(wp.tx==null)wp.path=null;else{const p=wp.path;
  while(wp.pi<p.length-1&&Math.hypot(p[wp.pi][0]-wp.x,p[wp.pi][1]-wp.y)<12)wp.pi++;
  if(wp.pi<p.length-1&&woLos(wp.x,wp.y,p[wp.pi+1][0],p[wp.pi+1][1]))wp.pi++;
  wp.tx=p[wp.pi][0];wp.ty=p[wp.pi][1]}}
 const v=woIsoSteer(wp),sp=woSpeed(wp.x,wp.y),ox=wp.x,oy=wp.y;if(wp.tx==null)wp.path=null;
 woMove(wp,v[0]*sp*dt,v[1]*sp*dt,6);
 const dist=Math.hypot(wp.x-ox,wp.y-oy);wp.vx=dt>0?(wp.x-ox)/dt:0;wp.vy=dt>0?(wp.y-oy)/dt:0; // K72: nopeus 3D-sillalle
 woWalking=dist>.001;
 if(woWalking)woFoot(ox,oy);
 if(wp.tx!=null){if(Math.hypot(wp.x-ox,wp.y-oy)<sp*dt*.3){wp.stuck+=dt;
   if(wp.stuck>.25){wp.stuck=0;if(wp.tries<2){wp.tries++;const p=wp.path,e=p?p[p.length-1]:[wp.tx,wp.ty];woGo(e[0],e[1],wp.auto)}else{wp.tx=null;wp.path=null;wp.auto=null}}}
  else{wp.stuck=0;if(wp.path)wp.tries=0}}else{wp.stuck=0;wp.tries=0}
 if(wp.auto){const p=PLACES.find(p=>p.id===wp.auto);if(!p)wp.auto=null;else if(Math.hypot(p.x-wp.x,woDoor(p)-wp.y)<16){wp.auto=null;wp.tx=null;wp.path=null;enterPlace(p.id);return}}
 // napautettu hahmo tai kohde: perillä juttele / toimi (peruuntuu, jos pelaaja ohjaa itse)
 if(woAuto&&woAuto.n&&woAuto.n.on===false)woAuto=null;
 if(woAuto){const a=woAuto,o=a.n||a.q,d=Math.hypot(o.x-wp.x,o.y-wp.y);
  if(d<(a.n?44:o.r*.8)||(wp.tx==null&&d<(a.n?60:o.r))){woAuto=null;wp.tx=null;wp.path=null;wp.auto=null;if(a.n){if(a.n.talk)a.n.talk();else woTalk(a.n)}else woPoi(a.q);return}
  // K72: liikkuva kyläläinen ehti pois juuri saapumishetkellä → uusi reitti sen luo (enintään 2 kertaa), muuten peruutus
  if(wp.tx==null||wp.auto){if(a.n&&!wp.auto&&(a.re|0)<2&&woGo(o.x,o.y,null)){a.re=(a.re|0)+1;a.gx=o.x;a.gy=o.y;a.rt=1}else woAuto=null}
  else if(a.n&&((a.rt-=dt)<0)){a.rt=1;if(Math.hypot(o.x-a.gx,o.y-a.gy)>40){a.gx=o.x;a.gy=o.y;woGo(o.x,o.y,null)}}}
 // elämä
 for(const n of WO_NPC){if(n.upd)n.upd(dt);else if(Math.hypot(n.x-wp.x,n.y-wp.y)<44){n.mv=false;n.w=Math.max(n.w,.6)}else woWander(n,dt,n.sp,5)}
 woLife(dt);woUpdMoose(WO_MOOSE,dt);woUpdBike(WO_BIKE,dt);for(const q of WO_SQ)woUpdSq(q,dt);for(const b of WO_BIRDS)woUpdBirds(b,dt);
 const s=woSeason(),m=WO_MOSQ;if(s===1||(s===0&&woWoy()>=18)){const d=Math.hypot(m.x-wp.x,m.y+30-wp.y),ch=d<170&&Math.hypot(wp.x-790,wp.y-1040)<420,gx=ch?wp.x:790,gy=ch?wp.y-30:1040,l=Math.hypot(gx-m.x,gy-m.y);
  if(l>2){m.x+=(gx-m.x)/l*Math.min(l,125*dt);m.y+=(gy-m.y)/l*Math.min(l,125*dt)}
  if(d<24){woBite+=dt;if(woBite>3.5&&S&&woBiteW!==S.week){woBiteW=S.week;woToast(LL('Hyttyset rakastavat sinua. Tunne ei ole molemminpuolinen.','The mosquitoes love you. The feeling is not mutual.'))}}else woBite=0}
 if(S){const o=woS();for(const p of PLACES)if(!o.seen['p_'+p.id]&&Math.hypot(p.x-wp.x,p.y+WO_DOOR-wp.y)<60)o.seen['p_'+p.id]=1;
  for(const q of woPkList())if(Math.abs(q.x-wp.x)<15&&Math.abs(q.y-wp.y)<15){woPick(q);break}}
 woJoroUpd(dt);woNearC=woNear()}
// ---------- K14: syvän metsän äänet, ensilöytö ja ilmapiiri ----------
const WO_JB={wood:0,splash:0};
function woJoroUpd(dt){if(!S)return;const o=woS(),B=WO_JB,px=wp.x,py=wp.y;B.wood-=dt;B.splash-=dt;
 if(moving(wp)||woMv3){ // K72: myös 3D-ohjaus narisuttaa pitkospuita
  if(woT(px,py)===6&&px>1990&&B.wood<=0){B.wood=.9;woSfx('wood',.35);if(!o.jb){o.jb=1;woToast(LL('Pitkospuut narisevat jalkojesi alla. Suo hengittää.','The boardwalk creaks beneath your feet. The bog breathes.'))}}
  if(px>2150&&px<2400&&py>1000&&B.splash<=0&&woLineD(px,py,WO_BROOK2,0)<45){B.splash=6;woSfx2('splashS','splash',.35)}}
 if(!o.seen.deep&&(px>2010||py>1410)){o.seen.deep=1;woToast(LL('Metsä käy hiljaiseksi. Sammal imee äänet.','The forest goes quiet. The moss soaks up the sound.'))}
 const j=PLACES.find(p=>p.id==='joro');
 if(j&&!o.seen.jfound&&Math.hypot(px-j.x,py-(j.y+30))<260){o.seen.jfound=1;woSfx2('bellS','bell',.7);woSfx('ach',.5);woToast(LL('Savun tuoksua, ja jostain kuuluu jumputusta: Jörön tila!','A smell of woodsmoke and a thump from somewhere: Jörö\'s Homestead!'));
  log('good',LL('Polku vei syvälle metsään ja aukeni pihaksi: hirsitalo, nurmikatto, lapsia, koira ja viinitynnyreitä. Löysit Jörön tilan.','The path led deep into the forest and opened into a yard: a log house, a turf roof, children, a dog and wine barrels. You found Jörö\'s Homestead.'));save()}}

// ================= K11: elävä kylä (päivärytmi, eläimet, ohikulkijat, baarin iltaporukka, pantit) =================
// Päivärytmi: Mummo, Eemeli ja Pertti ovat sisällä yöllä (n.on=false, kuten Pahlav Fartilla) ja palaavat paikoilleen aamulla
const WO_SCHED={mummo:[.8,.2],eemeli:[.72,.25],pertti:[.7,.28]};
function woSched(n,dt){const d=woDay,a=n.away;
 if(d>=a[0]||d<a[1]){if(n.on!==false){n.on=false;n.mv=false}return}
 if(n.on===false){n.on=true;n.x=n.ax;n.y=n.ay;n.mv=false;n.w=2}
 if(Math.hypot(n.x-wp.x,n.y-wp.y)<44){n.mv=false;n.w=Math.max(n.w,.6)}else woWander(n,dt,n.sp,5)}
for(const n of WO_NPC){const a=WO_SCHED[n.id];if(a){n.away=a;n.upd=dt=>woSched(n,dt)}}
// K12: kylä huomaa pelaajan. Fiia (fanikerho, maine 60+) ja Kaisu (paikallislehti, maine 800+) ilmestyvät päiväsaikaan; muuten piilossa (on=false)
function woMkFan(id,e,nm,x,y,tier,hrs,look,talk){const r=seeded(900+x),L=woLook(r,look);
 return{id,e,n:nm,x,y,ax:x,ay:y,r:34,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l:[nm],tx:x,ty:y,mv:false,w:1+r()*4,sp:38+r()*12,ph:r()*9,dr:'woDrNpc',on:false,tier,hrs,talk,
  upd(dt){const on=woTier()>=this.tier&&woDay>=this.hrs[0]&&woDay<this.hrs[1];if(!on){if(this.on!==false){this.on=false;this.mv=false}return}
   if(this.on===false){this.on=true;this.x=this.ax;this.y=this.ay;this.mv=false;this.w=2}
   if(Math.hypot(this.x-wp.x,this.y-wp.y)<44){this.mv=false;this.w=Math.max(this.w,.6)}else woWander(this,dt,this.sp,5)}}}
function woFiia(){const n=WO_NPC.find(q=>q.id==='fiia'),o=woS(),k='n_fiia',i=o.seen[k]|0;o.seen[k]=i+1;const w=woWk(),g=woNextGig(),c=woCallE();
 const L=[LL('Olen fanikerhon puheenjohtaja, sihteeri ja rahastonhoitaja. Jäseniä on minä ja kaksi serkkua, mutta serkut ovat sitoutuneita.','I am the fan club president, secretary and treasurer. Members: me and two cousins, but the cousins are committed.'),
  LL('Fanikerhon sääntö: uusi biisi kuunnellaan kolme kertaa ennen kuin kukaan sanoo mitään. Yleensä kukaan ei sano mitään.','Fan club rule: a new track is listened to three times before anybody says anything. Usually nobody says anything.'),
  LL('Tein sinulle tarroja kotona. Tulostin ne väärälle paperille, mutta ne pysyvät lyhtypylväissä, joten väärä paperi on oikea paperi.','I made you stickers at home. I printed them on the wrong paper, but they stay on lamp posts, so the wrong paper is the right paper.')];
 if(woPcHas())L.push(LL(c+', mikä on sinun lempisoundisi? Minun on se hetki, kun basso tulee sisään ja kaikki muuttuu vähän vakavammaksi.',c+', what is your favorite sound? Mine is the moment the bass comes in and everything gets a little more serious.'));
 let tx=L[i%L.length];
 if(g)tx+=LL('<br><br>Kuulin, että soitat viikolla '+g.w+': '+esc(g.n)+'. Tulen paikalle ja tuon serkut. Ehkä yhden tuntemattomankin.','<br><br>I heard you play in week '+g.w+': '+esc(g.n)+'. I will be there and bring the cousins. Maybe even a stranger.');
 openDlg({title:'💚 '+n.n,text:tx,opts:w.fiia?[CLOSE]:[{t:LL('Ota fanipiirros','Take the fan drawing'),sub:LL('+2 inspiraatiota (kerran viikossa)','+2 inspiration (once a week)'),fn:()=>{const w2=woWk();if(w2.fiia)return;w2.fiia=1;S.insp=cl(S.insp+2);log('good',LL('Fiia antoi piirroksen, jossa olet isompi kuin talo ja kädet ovat kolme. +2 inspiraatiota.','Fiia gave you a drawing in which you are bigger than a house and have three hands. +2 inspiration.'));woToast(LL('Fanipiirros talteen!','Fan drawing saved!'));renderHud();save()}},{t:LL('Kiitos, Fiia','Thanks, Fiia')}]})}
function woKaisu(){const n=WO_NPC.find(q=>q.id==='kaisu'),o=woS(),k='n_kaisu';o.seen[k]=(o.seen[k]|0)+1;const w=woWk(),c=woCallE(),has=woPcHas();
 if(w.kaisu)return openDlg({title:'📰 '+n.n,text:LL('Kaisu kirjoittaa muistiinpanoja polvellaan. ”Otsikko on nyt ’Metsän oma ääni’. Sisältö tulee huomenna. Tai ensi viikolla.”','Kaisu writes notes on her knee. “The headline is now ‘The Forest\'s Own Voice’. The content comes tomorrow. Or next week.”'),opts:[CLOSE]});
 openDlg({title:'📰 '+n.n,text:LL('Kaisu on Saundimetsän lehden ainoa toimittaja, kuvaaja ja ilmoitusmyyjä. ”'+(has?c+', ':'')+'voisinko haastatella sinua? Otsikko on jo valmis: ’Metsän oma ääni’. Sisältö puuttuu.”','Kaisu is the only reporter, photographer and ad salesperson of the Saundimetsä paper. “'+(has?c+', ':'')+'could I interview you? The headline is ready already: ‘The Forest\'s Own Voice’. The content is missing.”'),
  opts:[{t:LL('Anna haastattelu','Give the interview'),sub:LL('−3 energiaa · +4 fania (kerran viikossa)','−3 energy · +4 fans (once a week)'),dis:S.energy<3,fn:()=>{const w2=woWk();if(w2.kaisu||S.energy<3)return;w2.kaisu=1;S.energy=cl(S.energy-3);S.fans+=4;log('good',LL('Kaisun haastattelu ilmestyi lehden sivulla 7, kahden kurpitsakuvan välissä. −3 energiaa, +4 fania.','Kaisu\'s interview ran on page 7, between two pumpkin photos. −3 energy, +4 fans.'));woToast(LL('Lehtijuttu tulossa!','Newspaper story coming!'));renderHud();save()}},{t:LL('Kieltäydy kohteliaasti','Politely decline')}]})}
WO_NPC.push(woMkFan('fiia','💚',LL('Fani-Fiia','Fan Fiia'),560,452,1,[.3,.78],{hair:'#ff7ad1',hat:'beanie',hc:'#4fc3ff',shirt:'#15101f'},()=>woFiia()),
 woMkFan('kaisu','📰',LL('Toimittaja-Kaisu','Reporter Kaisu'),1090,458,3,[.34,.7],{hair:'#c9a36a',shirt:'#4fc3ff',acc:'glasses'},()=>woKaisu()));

// ---------- K14: Jörön pihaväki (nimettömät lapset, vaimo ja Jörö itse koiransa kanssa) ----------
function woJoroTalk(n){const o=woS(),k='n_'+n.id,i=o.seen[k]|0;o.seen[k]=i+1;
 const opts=[{t:LL('Moi moi','Bye for now')}];
 if(n.id==='joro_vaimo'&&!woWk().jmarja)opts.unshift({t:woSeason()===3?LL('Ota talven säilykepurkki','Take a jar of winter preserves'):LL('Maistele kasvimaan antimia','Taste the garden'),sub:LL('+3 energiaa (kerran viikossa)','+3 energy (once a week)'),fn:()=>{const w=woWk();if(w.jmarja)return;w.jmarja=1;S.energy=cl(S.energy+3);log('good',LL('Jörön vaimo työnsi käteesi kourallisen kasvimaan antimia. +3 energiaa.','Jörö\'s wife pressed a handful of garden goodies into your hand. +3 energy.'));woToast(LL('Tuoreen makuista!','Tastes fresh!'));renderHud();save()}});
 openDlg({title:n.e+' '+n.n,text:woSay(n,i),opts})}
(function(){const r=seeded(1499),mk=(id,e,nm,x,y,rad,look,l,dr,ex)=>{const L=woLook(r,look);return Object.assign({id,e,n:nm,x,y,ax:x,ay:y,r:rad,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l,tx:x,ty:y,mv:false,w:1+r()*3,sp:36+r()*10,ph:r()*9,dr,on:false,dx:1},ex)};
 const upd=function(dt){if(!this.want()){if(this.on!==false){this.on=false;this.mv=false}return}
  if(this.on===false){this.on=true;this.x=this.ax;this.y=this.ay;this.mv=false;this.w=2}
  if(Math.hypot(this.x-wp.x,this.y-wp.y)<44){this.mv=false;this.w=Math.max(this.w,.6)}else{woWander(this,dt,this.sp,5);if(this.mv)this.dx=this.tx<this.x?-1:1}};
 WO_NPC.push(
  mk('joro_lapsi1','🧒',LL('Lapsi','Child'),2480,1640,60,WO_JK[1],[LL('Meidän iskä keittää viiniä ja tekee äänipelejä. Mä keitän mutapiirakoita. Ne on vähän samanlaisia.','Our dad brews wine and makes sound toys. I bake mud pies. They are a bit alike.'),LL('Ootko sä se, joka kävelee ympäriinsä mikrofoni ojossa? Voitko äänittää mun kolmen sekunnin huudon? Se on hyvä.','Are you the one who walks around with a microphone held out? Can you record my three-second shout? It is a good one.'),LL('Koira on kuulemma sudenkoira. Se pelkää kuitenkin pientä sammakkoa.','The dog is supposedly a wolfhound. It is still afraid of a small frog.'),LL('Meillä on puumaja ja kolme sääntöä: ei isiä, ei sääntöjä ja ei kolmatta sääntöä.','We have a treehouse and three rules: no dads, no rules and no third rule.')],'woDrKid',{want:woJoroKids,upd,sword:1,talk(){woJoroTalk(this)}}),
  mk('joro_lapsi2','🧒',LL('Toinen lapsi','Another child'),2540,1690,50,WO_JK[2],[LL('Puumiekat on tehty oksista. Isän mielestä parhaat on koivusta, koska ne soivat kun niillä lyö.','The wooden swords are made of branches. Dad says the best ones are birch because they ring when you hit with them.'),LL('Mä aion isona olla viikinki tai DJ. Tai viikinki-DJ, jolla on viikinkilaiva ja kaiuttimet.','When I grow up I will be a Viking or a DJ. Or a Viking DJ with a longship and speakers.'),LL('Kaverin isä sanoi, että meidän isä on kuuluisa. Mä sanoin, että hän on vaan isä, jonka aitasta tulee ääniä.','A friend\'s dad said our dad is famous. I said he is just a dad whose shed makes noises.'),LL('Heitätkö mua keinussa? Ei, mä keinun itse. Mä vaan kysyin.','Will you push me on the swing? No, I swing myself. I just asked.')],'woDrKid',{want:woJoroKids,upd,sword:1,talk(){woJoroTalk(this)}}),
  mk('joro_vaimo','🌿',LL('Jörön vaimo','Jörö\'s wife'),2425,1740,40,{hair:'#c9a36a',shirt:'#8a4a5a',pants:'#3b3020',hat:'beanie',hc:'#d9c27a',hs:1},[LL('Tervetuloa! Mies on joko aitassa tai metsässä. Molemmissa paikoissa hän kuuntelee jotain, mitä muut eivät kuule.','Welcome! My husband is either in the shed or in the forest. In both places he listens to something nobody else hears.'),LL('Kasvimaa pitää jalat maassa. Mies nimeää viinit jumalien mukaan, ja minä olen oppinut nyökkäämään oikeassa kohdassa.','The garden keeps your feet on the ground. My husband names the wines after gods, and I have learned to nod at the right moment.'),LL('Lapset kasvavat metsässä ja tietävät jo, miltä sammal kuulostaa. En tiedä, onko se hyvä vai huono asia, mutta se on kaunis asia.','The children grow up in the forest and already know what moss sounds like. I do not know if that is good or bad, but it is beautiful.'),LL('Joka syksy kellari täyttyy purkeista ja tynnyreistä. Maista rohkeasti – mutta kysy ensin, onko se versio 0.5.','Every autumn the cellar fills with jars and barrels. Taste boldly – but ask first whether it is version 0.5.')],'woDrWife',{want:()=>woDay>=.28&&woDay<.84&&woWeather()!=='rain',upd,talk(){woJoroTalk(this)}}),
  mk('joro_joro','🍷','Jörö'/*nimi*/,2440,1692,50,{skin:'#e8b890',hair:'#c47a2c',shirt:'#3d4f3a',pants:'#2e2a26',acc:'beard',big:1,hs:1},[LL('Moi! Tule sisään, viiniä ja mehua on. Koira ei pure, se vain arvioi.','Hi! Come in, there is wine and juice. The dog does not bite, it just evaluates.'),LL('Aitassa on vähän keskeneräinen juttu. Se kuulostaa vielä tulipalolta, mutta lupaavalta tulipalolta.','There is a half-finished thing in the shed. It still sounds like a fire, but a promising fire.'),LL('Metsässä oppii kuuntelemaan. Se on paras plugari, mitä en ole vielä saanut valmiiksi.','In the forest you learn to listen. It is the best plugin I have not finished yet.'),LL('Vaimo on oikeassa aina. Lapset ovat oikeassa useimmiten. Koira on oikeassa, kun on nälkä.','My wife is always right. The children are right most of the time. The dog is right when it is hungry.')],'woDrJoro',{want:()=>woDay>=.32&&woDay<.86&&((((S&&S.week)|0)*5+Math.floor(woDay*8))%3!==0),upd,talk(){enterPlace('joro')}}))})();
function woFreeSpot(r,x0,y0,x1,y1){for(let n=0;n<300;n++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(woT(x,y)===0&&woFree(x,y,9)&&woFree(x+16,y,8)&&woFree(x-16,y,8))return[x,y]}return null}
// yleinen pakoliike (jänis, kettu): säikähtää lähelle tulevaa pelaajaa, muuten kuljeskelee ankkurinsa ympärillä
function woFlee(m,dt,o){const dx=m.x-wp.x,dy=m.y-wp.y,d=Math.hypot(dx,dy);
 if(d<o.R&&m.flee<=0){m.flee=o.ft;m.fa=Math.atan2(dy,dx)+R(-.6,.6)}
 if(m.flee>0){m.flee-=dt;m.mv=true;const a=m.fa+(o.zig?Math.sin(time*13+m.x*.1)*.7:0),vx=Math.cos(a),vy=Math.sin(a);m.d=vx<0?-1:1;const ox=m.x,oy=m.y;woMove(m,vx*o.fs*dt,vy*o.fs*dt,o.rad);
  if(Math.abs(m.x-ox)+Math.abs(m.y-oy)<1)m.fa=R(0,6.28);if(m.flee<=0){m.mv=false;m.w=1}return true}
 woWander(m,dt,o.sp,o.rad);return false}
const WO_HARE=[],WO_HEDGE=[],WO_FOX={id:'fox',x:1500,y:1180,ax:1500,ay:1180,r:380,w:3,mv:false,tx:0,ty:0,d:1,flee:0,fa:0,on:0,dr:'woDrFox'};
(function(){const r=seeded(808);
 [[560,470,1250,640],[300,700,800,880],[1300,720,1480,860]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HARE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],hx:p[0],hy:p[1],r:90,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,flee:0,fa:0,hide:0,dr:'woDrHare'})});
 [[420,450,640,520],[1000,900,1130,1010]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HEDGE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],r:70,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,ball:0,hide:1,dr:'woDrHedge'})});
 const p=woFreeSpot(r,1300,1100,1700,1300);if(p){WO_FOX.x=WO_FOX.ax=p[0];WO_FOX.y=WO_FOX.ay=p[1]}})();
// ohikulkijat: koiranulkoiluttaja, lenkkeilijä, retkeilijä, sienestäjä (kesä/syksy), hiihtäjä (talvi) kulkevat päätietä; yksi kerrallaan
// K14: syvän metsän eläimet (oma satunnaislukuvirta, vanhat eläimet ennallaan)
(function(){const r=seeded(1815);
 [[2060,1000,2300,1200],[900,1480,1500,1700],[2200,400,2500,700]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HARE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],hx:p[0],hy:p[1],r:90,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,flee:0,fa:0,hide:0,dr:'woDrHare'})});
 [[2380,1150,2520,1300],[1100,1500,1250,1600]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HEDGE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],r:70,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,ball:0,hide:1,dr:'woDrHedge'})})})();
const WO_WALK={on:0,w:12,x:0,y:432,d:1,k:0,sp:50,hi:0,ph:0,L:null,LW:null,dr:'woDrWalk'};
const WO_WH=[[LL('Koira haukkuu sinulle iloisesti. Omistaja nyökkää: ”Se pitää bassosta.”','A dog barks at you cheerfully. The owner nods: “It likes bass.”'),LL('Lenkkeilijä hönkii ohi: ”Tahti on sataseitsemänkymmentä!”','A jogger puffs past: “The pace is a hundred and seventy!”'),LL('Retkeilijä kysyy: ”Onko tässä lähellä kuuluva basso?” Osoitat metsään.','A hiker asks: “Is there any audible bass nearby?” You point at the forest.'),LL('Sienestäjä kuiskaa: ”En ole nähnyt mitään.” Korissa kolisee suurta.','A mushroom picker whispers: “I have not seen anything.” Something big rattles in the basket.'),LL('Hiihtäjä liukuu ohi huutaen: ”Latu on vapaa, mutta ei sinulle!”','A skier glides past shouting: “The track is free, but not for you!”')]];
function woUpdWalk(b,dt,nk){if(!b.on){if((b.w-=dt)>0)return;const s=woSeason();if(nk<.6&&woWeather()!=='rain'||(s===3&&nk<.6)){const P=s===3?[0,4,2]:s===2?[0,1,2,3,3]:s===1?[0,1,2,3]:[0,1,2];b.k=rnd(P);const r=seeded((Math.random()*1e6|0)+1),L=woLook(r,b.k===2?{acc:'bag'}:null);b.L=L;b.LW=Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'});
   b.on=1;b.d=Math.random()<.5?1:-1;b.x=b.d>0?40:1660;b.y=b.d>0?440:424;b.hi=0;b.ph=r()*9;b.sp=[50,105,44,36,95][b.k]}else b.w=6;return}
 b.x+=b.d*b.sp*dt;if(!b.hi&&Math.abs(b.x-wp.x)<70&&Math.abs(b.y-wp.y)<70){b.hi=1;woToast(WO_WH[0][b.k])}
 if(b.x<20||b.x>1680){b.on=0;b.w=R(30,70)}}
// Kantabaarin edustan iltaporukka (ei sateella)
const WO_BARX=[[1016,372],[1036,386],[1106,372],[1126,386]].map((a,i)=>{const L=woLook(seeded(500+i*7),null);return{x:a[0],y:a[1],i,ph:i*2.3,L,LW:Object.assign({},L,{hat:'beanie'}),dr:'woDrBarx'}});
function woBarOn(){const d=woDay;return(d>=.55||d<.12)&&woWeather()!=='rain'}
// pantit: pieniä löytöjä polun varrella (+1 € / pullo, enintään 3 viikossa)
const WO_BOT=[];(function(){const r=seeded(401);for(let n=0;n<1500&&WO_BOT.length<30;n++){const p=WO_PATHS0[(r()*WO_PATHS0.length)|0];if(p[0]<14)continue;const k=(r()*((p.length-3)/2))|0,i=1+2*k,t=r(),dx=p[i+2]-p[i],dy=p[i+3]-p[i+1],l=Math.hypot(dx,dy)||1,sd=r()<.5?-1:1,of=sd*(p[0]/2+9+r()*8),x=p[i]+dx*t-dy/l*of,y=p[i+1]+dy*t+dx/l*of;
 if(woT(x,y)!==0||!woFree(x,y,6)||WO_BOT.some(q=>Math.hypot(q.x-x,q.y-y)<60))continue;WO_BOT.push({i:WO_BOT.length,x:Math.round(x),y:Math.round(y)})}})();
let woBotC=null;
function woBotList(){if(!S||!S.week)return WO_NONE;const w=woWk();if(!w.bg||typeof w.bg!=='object')w.bg={};if((w.bn|0)>=3)return WO_NONE;const k=S.week+':'+(w.bn|0);if(woBotC&&woBotC.k===k)return woBotC.a;
 const a=WO_BOT.filter(q=>!w.bg[q.i]&&woHash(S.week,q.i+300)<.3);woBotC={k,a};return a}
function woLife(dt){if(!S)return;const nk=woNight(),s=woSeason(),wx=woWeather();
 for(const a of WO_HARE)woUnstick(a);for(const a of WO_HEDGE)woUnstick(a);woUnstick(WO_FOX);woUnstick(WO_MOOSE); // jäällä liikkuneet eläimet pelastetaan, kun jää sulaa (kyläläiset viikonvaihteessa, ks. K13-tapahtumat)
 for(const h of WO_HARE){h.hide=nk>.7||wx==='rain'?1:0;if(h.hide)continue;const was=h.flee>0;woFlee(h,dt,{R:92,ft:1.5,fs:240,sp:26,rad:7,zig:1});
  if(was&&h.flee<=0){h.ax=h.x;h.ay=h.y;if(Math.hypot(h.x-h.hx,h.y-h.hy)>320){h.ax=h.hx+(h.x-h.hx)*.4;h.ay=h.hy+(h.y-h.hy)*.4;if(!woFree(h.ax,h.ay,7)){h.ax=h.hx;h.ay=h.hy}}}}
 for(const h of WO_HEDGE){h.hide=s===3||nk<.2?1:0;if(h.hide)continue;if(h.ball>0){h.ball-=dt;continue}if(Math.hypot(h.x-wp.x,h.y-wp.y)<60){h.ball=3;h.mv=false;continue}woWander(h,dt,15,6)}
 const f=WO_FOX;if(nk<.5){f.on=0}else{if(!f.on){const p=woFreeSpot(Math.random,f.ax-300,f.ay-200,f.ax+300,f.ay+200);if(p){f.x=p[0];f.y=p[1]}f.on=1;f.flee=0;f.mv=false;f.w=1}woFlee(f,dt,{R:130,ft:2.4,fs:190,sp:52,rad:7})}
 woUpdWalk(WO_WALK,dt,nk);
 const w=woBotList();for(const q of w)if(Math.abs(q.x-wp.x)<14&&Math.abs(q.y-wp.y)<14){const k=woWk();k.bg[q.i]=1;k.bn=(k.bn|0)+1;woBotC=null;S.money+=1;log('good',LL('Löysit pantillisen pullon polun varresta. +1 € ('+k.bn+'/3 tällä viikolla)','You found a deposit bottle by the path. +1 € ('+k.bn+'/3 this week)'));woToast(LL('Pantti! +1 €','Deposit! +1 €'));woSfx('coin',.8);renderHud();break}}
const WO_RX=[],WO_RY=[];(function(){const r=seeded(5);for(let i=0;i<90;i++){WO_RX.push(r()*W);WO_RY.push(r()*H)}})(); // tähdet revontulikuvauksessa (woMgDraw)
// tehot: reduceFx karsii hiukkaset ja välkkeen
const woFx=()=>{try{return !SETTINGS.reduceFx}catch(e){return true}};

// ================= Suunnat ja kyltit =================
const woIsoX=(x,y)=>x-y,woIsoY=(x,y)=>(x+y)*.5;
function woIsoAt(x,y,c){const a=(x+c.u)*.5,b=y+c.v;return{x:b+a,y:b-a}}
function woIsoTurn(dx,dy,prev){
 const u=dx-dy,v=dx+dy;
 return (Math.abs(v)<.001?prev&2:v<0?2:0)+(Math.abs(u)<.001?prev&1:u>0?1:0)}
// K54: pelaajalle 8 suuntaa ruudun kulman mukaan (vinot = ruudukon suunnat 26,6°). Pieni viive (6°) estää vilkkumisen rajalla.
const WO_D8=[[0,153.43],[1,26.57],[2,-153.43],[3,-26.57],[4,90],[5,0],[6,-90],[7,180]];
function woIsoTurn8(dx,dy,prev){
 const sx=dx-dy,sy=(dx+dy)/2;if(!(Math.abs(sx)+Math.abs(sy)>1e-6))return prev;
 const t=Math.atan2(sy,sx)*180/Math.PI,dd=a=>Math.abs(((t-a)%360+540)%360-180);
 let best=1,bd=1e9,pd=1e9;for(const [k,a] of WO_D8){const d=dd(a);if(d<bd){bd=d;best=k}if(k===prev)pd=d}
 return pd<bd+6?prev:best}
let woWalking=false,woMv3=null; // K72: woMv3 = 3D-sillan suuntavektori kartan suunnissa (bridge3d.js), null = ei ohjausta
function woIsoSteer(o){
 if(o===wp&&woMv3&&typeof meView!=='undefined'&&meView)woMv3=null; // K72: HTML-valikko auki → 3D-ohjaus nollataan heti (ennen sillan frame-tarkistusta)
 if(o===wp&&woMv3){o.tx=null;o.auto=null;o.path=null;woAuto=null;return woMv3} // 3D-ohjain on jo kääntänyt suunnan: ei ruutukäännöstä, näppäimet ohitetaan
 const v=steer(o);
 if(o===wp&&o.tx==null&&(v[0]||v[1]))woAuto=null; // K72: pelaajan oma ohjaus (näppäimet, kosketusohjain) keskeyttää napautetun lähestymisen
 // Napautettu reitti on jo kartalla. Kahdella suunnalla kuljetaan tien suuntaan.
 // Yksi suunta liikkuu edelleen suoraan ruudun vaaka- tai pystyakselilla.
 if(o.tx!=null||!(v[0]||v[1]))return v;
 const x=v[1]+v[0],y=v[1]-v[0],k=Math.hypot(x,y);
 return [x/k,y/k]}
// teksti ääriviivalla: esirenderöity välimuistiin (strokeText joka frame on hidasta puhelimella)
const WO_TC=Object.create(null);let woTCn=0;
function woTextImage(t,size,col,pill){size=Math.round((size||12)*fsK()*2)/2;col=col||'#fff';const k=size+col+t+(pill?'#':'');let e=WO_TC[k];
 if(!e){if(woTCn>160){for(const q in WO_TC)delete WO_TC[q];woTCn=0}
  const f='600 '+size+'px system-ui,sans-serif';cx.font=f;const w=(Math.ceil(cx.measureText(t).width)||60)+10,h=size+12;
  e=WO_TC[k]={c:spr(w,h,q=>{if(pill){q.fillStyle='#140d28dd';q.fillRect(0,2,w,h-4);q.strokeStyle='#ae88c0';q.lineWidth=1;q.strokeRect(.5,2.5,w-1,h-5)}q.font=f;q.textAlign='center';q.textBaseline='middle';q.lineWidth=3;q.strokeStyle='rgba(0,0,0,.75)';q.strokeText(t,w/2,h/2);q.fillStyle=col;q.fillText(t,w/2,h/2)}),w,h};woTCn++}
 return e}
function woText(g,t,x,y,size,col,al,pill){const e=woTextImage(t,size,col,pill);
 g.drawImage(e.c,Math.round(x+(al==='center'?-e.w/2:al==='right'?-e.w:-5)),Math.round(y-e.h/2))}
let woLtn=-1,woUk=null; // woUk: ukkosen kohina (tehdään kerran)
// K72: salaman vaihe (0–0.6 s) tai -1. Ääni soitetaan frame-tapahtumassa, jotta se kuuluu myös 3D-piirrossa ja dialogin aikana kuten ennen.
// K113: isku tulee, vaikka tehosteet olisi vähennetty (woLtnT) – silloin ukkonen kuuluu, mutta välähdystä ei näy (woLtnQ)
const woLtnQ=t=>woFx()?woLtnT(t):-1;
function woLtnT(t){if(!S||woWeather()!=='rain')return -1;const s=woSeason();if(s===3||s===0)return -1;
 const per=woStormW()?7:17,q=t%per;return q<.6&&(per===7||woHash(Math.floor(t/17),3)<.5)?q:-1}
function woLtnUpd(){if(woLtnT(time)<0)return;const k=Math.floor(time/(woStormW()?7:17));if(woLtn!==k){woLtn=k;woThunder(woStormW()?.35+.65*woHash(k,21):.15+.45*woHash(k,21))}}
// Ukkonen: near 0–1 = kuinka lähellä isku oli. Lähellä paukahtaa heti, kaukana jyrähtää hetken päästä pehmeästi. Palauttaa true, jos ääni lähti.
function woThunder(near){try{
 if(!SFX_OK||!SETTINGS||SETTINGS.sfx===false||SETTINGS.mute||!(SETTINGS.vol>0))return false;const c=sfxCtx();if(!c||c.state==='suspended')return false;
 const q=Math.max(0,Math.min(1,+near||0)),t=c.currentTime+.25+2.1*(1-q),len=5.2+1.6*(1-q);
 if(!woUk||woUk.c!==c){const n=Math.max(1,Math.floor(c.sampleRate*6)),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.05*(Math.random()*2-1))/1.018;d[i]=l*2.6}woUk={c,b}}
 const out=c.createGain(),f=c.createBiquadFilter(),g=c.createGain(),s=c.createBufferSource();out.gain.value=(.46+.20*q)*SETTINGS.vol;out.connect(c.destination);
 s.buffer=woUk.b;f.type='lowpass';f.frequency.setValueAtTime(800+900*q,t);f.frequency.exponentialRampToValueAtTime(170,t+len);
 // jyrinä vyöryy muutamassa aallossa
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55+.45*q,t+.05+.25*(1-q));let a=.32;for(let i=0;i<5;i++){const p=1-i/5;g.gain.exponentialRampToValueAtTime(.14*p+.05,t+a);a+=R(.12,.3);g.gain.exponentialRampToValueAtTime(R(.45,.95)*p+.05,t+a);a+=R(.2,.42)}
 g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(len,a+.5));s.connect(f);f.connect(g);g.connect(out);s.start(t,R(0,.4));s.stop(t+Math.max(len,a+.5)+.05);
 if(q>.6){const k=c.createBufferSource(),h=c.createBiquadFilter(),e=c.createGain();k.buffer=woUk.b;h.type='highpass';h.frequency.value=900;e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(3.2*(q-.4),t+.012);e.gain.exponentialRampToValueAtTime(.05,t+.16);e.gain.exponentialRampToValueAtTime(.5*(q-.4),t+.2);e.gain.exponentialRampToValueAtTime(.0001,t+.55);k.connect(h);h.connect(e);e.connect(out);k.start(t,1);k.stop(t+.6)}
 return true}catch(e){return false}}
on('frame',dt=>{if(SCREENS[screen]===SCREENS.world){woLtnUpd();woRkUpd(dt)}});

// ---------- K127: uudenvuoden raketit ----------
// Yöllä uudenvuoden viikolla (WK_UUSI) ja oikean vuodenvaihteen aikaan joka viikko (uvAika). Peli ampuu ja soittaa äänet, 3D piirtää (proto3d/ilotulitus.js).
// woRk: ilmassa olevat {id, x, y (px), h (m), t0, kind, hue}. Lähtöpaikka arvotaan pelaajan lähelle niin, että räjähdys osuu kuvaan.
const WO_RK_T=4.6,WO_RK_K=['pallo','pallo','rengas','paju','pallo','rengas','paju','hymy'];
let woRk=[],woRkT=1.5,woRkN=0,woRkTer=false,woRkB=null;
const woRkOn=()=>!!S&&(uvAika()||wkPos()===WK_UUSI)&&woNight()>.45&&woWeather()!=='rain'&&woWeather()!=='fog';
function woRkUpd(dt){woRk=woRk.filter(r=>time-r.t0<WO_RK_T&&time>=r.t0);if(!woRkOn())return;woRkT-=dt;if(woRkT>0||woRk.length>4)return;
 const yo=woDay>.97||woDay<.03;woRkT=!woFx()?R(4,7):yo?R(.5,1.1):Math.random()<.22?.4:R(1.4,3.6);woRkAmmu()}
// Montako metriä kuvaa on pelaajan yläpuolella (yla) ja sivulla (sivu). Sama lasku kuin proto3d/iso.js:n resize.
function woRkKuva(){const w=window.innerWidth||800,h=window.innerHeight||520,m=document.body.classList.contains('mob'),sc=m?(w>=h?h/416:w/500):w>=1000?1.1:Math.min(w/800,h/520),H=h/(28.28*sc*((SETTINGS&&SETTINGS.zoom)||1));
 return{yla:Math.max(6,Math.min(18,.54*H)),sivu:Math.max(3,Math.min(16,H*w/h/2-3.5))}}
function woRkAmmu(){const {yla,sivu}=woRkKuva(),h=Math.max(5,Math.min(9.5,yla*.65))+R(-.7,.9);
 for(let i=0;i<8;i++){const o=R(-sivu,sivu),u=R(yla*.12,Math.max(yla*.3,yla-4.8)),y=(u-.866*h)*2,x0=wp.x+(o-y)*14.14,y0=wp.y+(-o-y)*14.14;if(!woFree(x0,y0,8))continue; // o oikealle, y ylös kuvassa (m)
  const r={id:'r'+(++woRkN),x:x0,y:y0,h,t0:time,kind:WO_RK_K[Math.random()*WO_RK_K.length|0],hue:Math.random()*6|0};if(woRkN===3)r.kind='hymy';woRk.push(r);woRkAani(r);
  if(!woRkTer){woRkTer=true;setTimeout(()=>{if(String(screen)==='world'&&!dlg)woToast(LL('🎆 Hyvää uutta vuotta!','🎆 Happy New Year!'))},1200)}return r}
 return null}
const woRkNyt=()=>woRk.map(r=>({id:r.id,x:b3N(r.x),y:b3N(r.y),h:Math.round(r.h*100)/100,q:Math.round((time-r.t0)*1e3)/1e3,kind:r.kind,hue:r.hue}));
// Suhahdus, pehmeä pamaus ja lopuksi ritinä. Kaukana hiljempaa. Palauttaa true, jos ääni lähti.
function woRkAani(r){try{
 if(!SFX_OK||!SETTINGS||SETTINGS.sfx===false||SETTINGS.mute||!(SETTINGS.vol>0))return false;const c=sfxCtx();if(!c||c.state==='suspended')return false;
 if(!woRkB||woRkB.c!==c){const n=c.sampleRate|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;woRkB={c,b}}
 const t=c.currentTime+.02,p=t+1.05,near=1/(1+Math.hypot(r.x-wp.x,r.y-wp.y)/160),out=c.createGain();out.gain.value=(.10+.20*near)*SETTINGS.vol;out.connect(c.destination);
 const kohina=(ty,f0,f1,a,len,v,at=.01,Q=1)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=woRkB.b;s.loop=true;f.type=ty;f.Q.value=Q;f.frequency.setValueAtTime(f0,a);f.frequency.exponentialRampToValueAtTime(f1,a+len);
  g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+at);g.gain.exponentialRampToValueAtTime(.0001,a+len);s.connect(f);f.connect(g);g.connect(out);s.start(a,Math.random()*.5);s.stop(a+len+.02)};
 kohina('bandpass',700,2300,t,1,.16,.25,5);kohina('lowpass',1100,130,p,.85,.9);
 const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,p);o.frequency.exponentialRampToValueAtTime(42,p+.3);g.gain.setValueAtTime(.0001,p);g.gain.exponentialRampToValueAtTime(.8,p+.012);g.gain.exponentialRampToValueAtTime(.0001,p+.42);o.connect(g);g.connect(out);o.start(p);o.stop(p+.45);
 const n=r.kind==='paju'?16:r.kind==='hymy'?0:8;for(let i=0;i<n;i++)kohina('highpass',2600,3400,p+.5+Math.random()*1.3,.035+Math.random()*.03,.10+Math.random()*.16,.004);
 return true}catch(e){return false}}

// ================= Näkymä ja kuuntelijat =================
SCREENS.world={upd:dt=>updWorld(dt),draw:()=>b3Ei(),
 help:LL('Liiku: WASD / nuolet tai napauta karttaa · E / välilyönti: toiminto ja juttelu · M: kartta ja pikamatka · N: opasnuoli','Move: WASD / arrows or tap the map · E / space: action and talk · M: map and fast travel · N: guide arrow'),
 interact(){if(woMg){woMgHit();return}const n=woNear();if(n){wp.tx=null;wp.path=null;wp.auto=null;n.f()}},
 key(k){if(woMg){if(k==='Escape'){woMgEnd(true);return true}return false}if(k==='m'){woMap();return true}if(k==='n'){opOpen();return true}return false},
 pointer(){if(woMg)woMgHit()}}; // napautukset kylässä: proto3d/trial.js
on('load',s=>{if(!s)return;const o=woS();o.seen.p_home=1;if(o.ss==null)o.ss=woSeason();woAuto=null;woVisC=null;
 woWalking=false;wp.x=450;wp.y=400;wp.tx=null;wp.ty=null;wp.auto=null;wp.path=null;woDay=woAamu();woPkC=null;woNearC=null;woTrip=0});
on('week',()=>{if(!S)return;const o=woS(),s=woSeason();woDay=woAamu();woPkC=null;woAuto=null;woVisC=null;
 {const p=woS().hp;if(p&&typeof p==='object'&&p.id==='kissa'&&p.st>=1&&!p.done&&p.w!==S.week)log('',LL('Helmi löysi Mirrin itse: kissa oli nukkunut naapurin liiterissä. Omistaja kiittää silti, että lupasit etsiä.','Helmi found Mirri herself: the cat had been napping in the neighbour\'s shed. Helmi thanks you anyway for promising to look.')+hkLup(false))}
 woLupaus();
 {const h=woHp(),d=WO_HAP.find(q=>q.id===h.id);if(d)log('',d.obj?LL('Kylälle ilmestyi: '+d.n+'.','Something appeared in the village: '+d.n+'.'):LL('Kylällä on tänä viikkona: '+d.n+' '+d.e+'.','In the village this week: '+d.n+' '+d.e+'.'))}
 if(o.ss!==s){o.ss=s;log('',[LL('Kevät saapui Saundimetsään. Puro solisee taas ja käki virittelee.','Spring has arrived in Saundimetsä. The brook babbles again and the cuckoo tunes up.'),LL('Kesä saapui Saundimetsään. Yö ei pimene, mustikat kypsyvät ja hyttyset heräävät.','Summer has arrived in Saundimetsä. The night does not get dark, the blueberries ripen and the mosquitoes wake up.'),LL('Syksy saapui Saundimetsään. Ruska hehkuu ja metsä on täynnä sieniä.','Autumn has arrived in Saundimetsä. The fall colors glow and the forest is full of mushrooms.'),LL('Talvi saapui Saundimetsään. Järvi jäätyi – jäätä pitkin pääsee nyt saareen asti.','Winter has arrived in Saundimetsä. The lake froze – you can now walk on the ice all the way to the island.')][s])}});
on('screen',n=>{if(n==='world'){WO_FP.length=0;woFpD=0;woAuto=null;wp.tx=null;wp.path=null;wp.auto=null;woUnstick(wp);woNearC=null;
 // K12: kylä tervehtii nimellä kerran viikossa kun se jo tuntee sinut
 try{if(S&&S.wo&&woPcHas()&&woTier()>=1&&S.wo.gw!==S.week){S.wo.gw=S.week;const c=woCall();woToast(rnd([LL('Kylä tervehtii: ”Moi, '+c+'!”','The village greets you: “Hi, '+c+'!”'),LL('Joku huutaa kaukaa: ”'+c+'!” Heilutat takaisin.','Someone shouts from afar: “'+c+'!” You wave back.'),LL('Lapset kuiskivat: ”Toi on '+c+'.”','Kids whisper: “That is '+c+'.”')]))}}catch(e){}}});
// K12: pelaajan hahmo muuttui: tyhjennä nimikyltit, logot ja patsas
on('pc',()=>{WO_PCC={}});
// K12: kylän kehitys: ylös siirtyvä aste kirjataan kerran (S.wo.vt), uusi vuosi (48 vk) ja sadonkorjuujuhla ilmoitetaan
const WO_TLOG=['',LL('Kylän lyhtypylväisiin ilmestyi tarroja, joissa on logosi. Fani-Fiia seisoo postilaatikkosi vieressä ja yrittää näyttää satunnaiselta.','Stickers with your logo have appeared on the village lamp posts. Fan Fiia stands by your mailbox trying to look casual.'),
 LL('Varaston seinällä on logosi spraymaalilla ja muuntajassa tarra. Kyläläiset ovat alkaneet pukeutua fanipaitoihin.','Your logo is spray-painted on the warehouse wall and there is a sticker on the transformer. Villagers have started wearing fan shirts.'),
 LL('Kylän tulotielle nousi kyltti, jossa on nimesi. Toimittaja-Kaisu hengailee torilla haastattelupäiväkirjan kanssa.','A sign with your name has gone up at the village entrance. Reporter Kaisu hangs around the square with an interview notebook.'),
 LL('Torin laitaan pystytettiin sinun kultainen patsaasi. Ruumiinosat ovat suhteissa suunnilleen oikein.','Your golden statue has been erected at the edge of the square. The body parts are roughly in the right proportions.'),
 LL('Kylästä on tullut fanien pyhiinvaelluskohde. Tori on täynnä lippuja, kameroita ja yhtä hämmentynyttä mummoa.','The village has become a pilgrimage site for fans. The square is full of flags, cameras and one confused granny.')];
on('week',()=>{if(!S)return;const o=woS(),t=woTier();
 if((o.vt|0)<t){o.vt=t;if(woPcHas()||t>0){log('ev good',WO_TLOG[t]);woToast(LL('Kylä on muuttunut!','The village has changed!'))}}
 const y=woYear();if(o.yr==null)o.yr=y;else if(y>o.yr){o.yr=y;log('ev good',LL('Kylän vuosi '+y+' alkoi. Lumi sulaa, kalenteri kääntyy ja Reiska on taas yllättynyt.','Village year '+y+' has begun. The snow melts, the calendar turns and Reiska is surprised again.'))}
 if(woFest())log('',LL('Aukion laidalla pystytetään sadonkorjuujuhlan pöytiä. Joku tuo haitaria.','Harvest festival tables are going up at the edge of the square. Someone brings an accordion.'))});

// ================= K13: Skene elää =================
// Vuodenaikojen pikku aktiviteetit (avanto, revontulikuvaus, jäidenlähtöveto, lumileikit, syysmyrsky), kylän reaktiot uraan (hyräily, siltagraffiti, ovifanit),
// kyläläisten pikku pyynnöt, Skenevihko (jReg), opasnuoli (jPinned), festariesiintyjät. Ulkoiset kutsut suojattu (rinnakkainen kehitys; S voi olla null).
// Tilakentät (S.wo.*): av/avp avantoja, au {n,b} revontulikuvat, iv {y,g,res} jäidenlähtöveto, sn {y,f:[{k,i}]} lumihahmot, snt kaikki lumihahmot, st {w,done} myrskypuu, sw sahatut puut,
//  bk {n,f} keruukori, rq {…} pyynnöt, rl {w,q,n} viimeisin julkaisu (ovifanit), dfn ovifanikäynnit, hum hyräilyt, hpd {id:1} viikon vieraat, fe {n,f} oma festari.
function woSfx(n,v){try{if(typeof sfx==='function')sfx(n,v)}catch(e){}}
const woSi=()=>wkPos(); // viikko vuodessa 0..47 (kevät 0–11, kesä 12–23, syksy 24–35, talvi 36–47)
function woNearP(x,y){let b=null,bd=1e9;for(const p of PLACES){if(p.id==='joro'&&!woJoroFound())continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p.id}}return b}
const woTn=s=>Array.from(String(s==null?'':s)).slice(0,28).join('');
const woLastTrack=()=>{try{const t=S&&S.tracks&&S.tracks[S.tracks.length-1];return t&&t.name?woTn(t.name):''}catch(e){return''}};

// ---------- Pienpelit: avantosukellus ja revontulikuvaus (E / napautus = toiminto, Esc = peruuta) ----------
let woMg=null;
function woMgStart(m){m.t=0;m.rt=0;wp.tx=null;wp.path=null;wp.auto=null;woAuto=null;woMg=m}
function woMgEnd(esc){const m=woMg;woMg=null;if(!m)return;if(m.o&&m.o.end)m.o.end(m); // K85: m.o = oman moduulin minipeli {upd,hit,draw,end}
 if(esc&&!m.done){woToast(LL('Keskeytyi.','Cancelled.'));return}if(m.fin)m.fin(m)}
function woAuI(t){const a=.5+.5*Math.sin(t*1.45),b=.5+.5*Math.sin(t*.53+1);return Math.min(1,.18+.82*Math.pow(a,2.2)*(.65+.35*b))} // revontulten kirkkaus 0..1
function woMgUpd(dt){const m=woMg;if(!m)return;m.t+=dt;if(m.o){m.o.upd(m,dt);return}
 if(m.k==='dive'){
  if(m.res==null){m.v=Math.min(1,Math.pow(Math.max(0,m.t-.9)/6.2,1.3));if(m.v>=1)woDiveRes(m,'late');else if(m.v>.35){m.hb=(m.hb||0)-dt;if(m.hb<=0){m.hb=1.15-.75*m.v;woSfx('heart',.3+.4*m.v)}}}
  else{m.rt+=dt;if(m.rt>2.4)woMgEnd(false)}}
 else if(m.k==='cam'){m.fl=Math.max(0,(m.fl||0)-dt*2.2);if(m.done){m.rt+=dt;if(m.rt>2.6)woMgEnd(false)}}}
function woMgHit(){const m=woMg;if(!m)return;if(m.o){m.o.hit(m);return}
 if(m.k==='dive'){if(m.res!=null){if(m.rt>.6)woMgEnd(false);return}if(m.t<.9)return;const d=Math.abs(m.v-.72);woDiveRes(m,d<.1?'perfect':d<.2?'good':m.v<.5?'early':'late')}
 else if(m.k==='cam'){if(m.done){if(m.rt>.7)woMgEnd(false);return}if(m.t<.5)return;const q=Math.round(100*woAuI(m.t+m.ph));m.sh.push(q);m.fl=1;woSfx('cam');
  if(m.sh.length>=3){m.done=1;m.rt=0;m.best=Math.max(...m.sh);woSfx(m.best>=75?'ach':'ok',.7)}}}
function woDiveRes(m,r){emit('osa','avanto',r==='perfect'||r==='good'?'lapi':'moka');m.res=r;m.rt=0;m.done=1;m.fin=woDiveFin;woSfx(r==='perfect'?'ok':r==='good'?'pop':'bad',.8)}
function woAvanto(){const o=woS(),w=woWk(),n=o.av|0;
 openDlg({title:LL('🧊 Avanto','🧊 Ice Hole'),text:LL('Saunapolun päähän, järven jäähän, on sahattu suorakulmainen avanto. Vedestä nousee höyryä, tikkaat roikkuvat reunalla ja puuhun on naulattu pyyhekoukku. Sauna on aivan lähellä, joten tämä on periaatteessa täysin turvallista.','A rectangular ice hole has been sawn into the lake ice at the end of the sauna path. Steam rises from the water, a ladder hangs on the edge and a towel hook is nailed to a tree. The sauna is right next to it, so this is in principle completely safe.')+(n?LL('<br><br>Olet sukeltanut '+n+' kertaa.','<br><br>You have dived '+n+' times.'):''),opts:[
  {t:LL('Sukella avantoon','Dive into the ice hole'),sub:w.av?LL('Viikon palkinto on jo saatu – sukellat huviksesi','This week\'s reward is claimed – you dive for fun'):LL('Nouse oikealla hetkellä (vihreä alue) · kerran viikossa energiaa ja inspiraatiota','Surface at the right moment (green zone) · once a week energy and inspiration'),fn:()=>{woSfx('splash');woMgStart({k:'dive',v:0,res:null,hb:0})}},
  {t:LL('Ei ikinä','Never')}]})}
function woDiveFin(m){const o=woS(),w=woWk(),first=!w.av;o.av=(o.av|0)+1;if(m.res==='perfect')o.avp=(o.avp|0)+1;
 const T={perfect:[6,3,LL('Täydellinen! Pää kirkas, jalat hehkuvat ja avanto kuiskaa: ”hyvä”.','Perfect! Clear head, glowing legs and the ice hole whispers: “good”.')],good:[4,1,LL('Hyvä sukellus. Iho kihelmöi ja ajatukset ovat kuin pesty.','A good dive. Your skin tingles and your thoughts feel washed.')],
  early:[1,0,LL('Nousit vähän liian aikaisin. Kylmä ei ehtinyt vaikuttaa, mutta tuntui silti kivalta.','You came out a little too early. The cold had no time to work, but it still felt nice.')],late:[-2,2,LL('Liian pitkään! Hampaat kalisivat, mutta päähän tuli outo, hyvin kirkas ajatus.','Too long! Your teeth chattered, but a strange, very clear thought came to your head.')]}[m.res]||[0,0,''];
 if(!first){log('',LL('Sukelsit avantoon uudestaan huvikseen. Viikon palkinto oli jo saatu.','You dived into the ice hole again for fun. This week\'s reward was already claimed.'));woToast(LL('Avanto jo nautittu tällä viikolla – vain huviksi.','Ice hole already enjoyed this week – just for fun.'));save();return}
 w.av=1;S.energy=cl(S.energy+T[0]);S.insp=cl(S.insp+T[1]);
 log('good',T[2]+' ('+(T[0]>=0?'+':'')+T[0]+LL(' energiaa, +',' energy, +')+T[1]+LL(' inspiraatiota)',' inspiration)'));woToast(LL('🧊 Avantosukellus: '+(T[0]>=0?'+':'')+T[0]+' energiaa','🧊 Ice dive: '+(T[0]>=0?'+':'')+T[0]+' energy'));renderHud();save()}
function woKuvaa(){const o=woS(),w=woWk(),au=o.au||{};
 openDlg({title:LL('📷 Revontulikuvaus','📷 Aurora Photography'),text:LL('Jalusta seisoo valmiina rannalla. Taivaalla vihreät ja violetit aallot kulkevat verhona yli järven. Revontulten kirkkaus sykkii – paina laukaisinta, kun verho on kirkkaimmillaan. Sinulla on kolme kuvaa.','The tripod stands ready on the shore. Green and violet waves roll across the lake as a curtain. The brightness of the aurora pulses – press the shutter when the curtain is at its brightest. You have three shots.')+(au.n?LL('<br><br>Albumissa on '+au.n+' kuvaa, paras '+au.b+'/100.','<br><br>The album holds '+au.n+' photos, best '+au.b+'/100.'):''),opts:[
  {t:LL('Ala kuvata','Start shooting'),sub:w.au?LL('Viikon palkinto on jo saatu – kuvaat huviksesi','This week\'s reward is claimed – you shoot for fun'):LL('Kerran viikossa: inspiraatiota (ja ehkä fanien ihastusta)','Once a week: inspiration (and maybe fan admiration)'),fn:()=>woMgStart({k:'cam',sh:[],fl:0,ph:Math.random()*6,done:0,fin:woCamFin})},
  {t:LL('Ei nyt','Not now')}]})}
function woCamFin(m){const o=woS(),w=woWk(),b=m.best|0,au=o.au&&typeof o.au==='object'?o.au:(o.au={n:0,b:0});au.n=(au.n|0)+m.sh.length;au.b=Math.max(au.b|0,b);
 if(w.au){log('',LL('Kuvasit revontulia huvikseen. Viikon palkinto oli jo saatu.','You photographed the aurora for fun. This week\'s reward was already claimed.'));save();return}
 w.au=1;const i=b>=80?5:b>=55?3:1,f=b>=80?2:0;S.insp=cl(S.insp+i);S.fans+=f;
 log('good',(b>=80?LL('Paras kuvasi on kuin postikortti taivaasta: kirkas verho ja täydellinen valotus. ','Your best shot is like a postcard from the sky: a bright curtain and perfect exposure. '):b>=55?LL('Kuvista löytyi yksi ihan hyvä. Revontuli on kuvassa, vaikka sormi on hieman mukana. ','There is one decent shot among them. The aurora is in the picture, though your finger is a bit in it too. '):LL('Kuvat ovat vihertäviä sumuja, mutta tunnelma jäi talteen. ','The pictures are greenish blurs, but the mood is saved. '))+'+'+i+LL(' inspiraatiota'+(f?', +'+f+' fania':'')+'.',' inspiration'+(f?', +'+f+' fans':'')+'.'));
 woToast(LL('📷 Paras kuva '+b+'/100','📷 Best shot '+b+'/100'));renderHud();save()}

// ---------- Kevään jäidenlähtöveto ----------
const woIceOut=y=>3+Math.floor(woHash(y==null?woYear():y,13)*5); // jäät lähtevät kevään viikolla 3..7 (indeksi vuoden alusta)
function woVeto(){const o=woS(),y=woYear(),iv=o.iv&&o.iv.y===y?o.iv:null,i=woSi(),out=woIceOut(),base=wkAt(y-1,0);
 const head=LL('Laiturin tolppaan on naulattu liitutaulu: ”JÄIDENLÄHTÖVETO – arvaa viikko, jolloin järvi on sula. Panos 5 €. Oikea viikko +35 €, viikon heitto +8 €. Kyläyhdistys ei vastaa vedosta eikä jäistä.”','A chalkboard is nailed to a pier post: “ICE-OUT POOL – guess the week the lake is clear of ice. Stake 5 €. Right week +35 €, one week off +8 €. The village association is not responsible for the bet or the ice.”');
 if(iv&&iv.g!=null){const t=iv.res?(iv.res==='exact'?LL('Osuit täysin oikeaan! Kyläyhdistys on yhä hämmentynyt.','You hit it exactly! The village association is still confused.'):iv.res==='near'?LL('Arvasit yhden viikon heitolla. Lohdutuspalkinto maksettu.','You were one week off. Consolation prize paid.'):LL('Arvasit väärin. Panos meni jäiden mukana.','You guessed wrong. The stake went out with the ice.')):(i>=out?LL('Jäät lähtivät – tulos ratkaistaan viikon vaihtuessa.','The ice is gone – the result is settled when the week turns.'):LL('Jäät ovat vielä järvellä. Odotat jännittyneenä.','The ice is still on the lake. You wait in suspense.'));
  return openDlg({title:LL('🧊 Jäidenlähtöveto','🧊 Ice-Out Pool'),text:head+'<br><br>'+LL('Arvauksesi: viikko '+(base+iv.g)+'. ','Your guess: week '+(base+iv.g)+'. ')+t,opts:[CLOSE]})}
 if(i>2)return openDlg({title:LL('🧊 Jäidenlähtöveto','🧊 Ice-Out Pool'),text:head+'<br><br>'+LL('Veto on suljettu tältä vuodelta – jäähän ilmestyi jo halkeamia, eikä enää arvata. Ensi keväänä uudestaan.','The pool is closed for this year – cracks have already appeared in the ice and no more guessing. Again next spring.'),opts:[CLOSE]});
 openDlg({title:LL('🧊 Jäidenlähtöveto','🧊 Ice-Out Pool'),text:head+'<br><br>'+LL('Mille viikolle uskallat laittaa?','Which week do you dare to bet on?'),opts:[3,4,5,6,7].map(g=>({t:LL('Viikko '+(base+g),'Week '+(base+g)),sub:LL('−5 € · tulos selviää kun jäät lähtevät','−5 € · result when the ice goes out'),dis:S.money<5,fn:()=>{const o2=woS();if(S.money<5||(o2.iv&&o2.iv.y===y))return;S.money-=5;o2.iv={y,g,w:S.week};woSfx('coin',.8);log('',LL('Panostit 5 € jäidenlähtöön viikolla '+(base+g)+'. Nyt kuunnellaan järveä.','You staked 5 € on the ice going out in week '+(base+g)+'. Now we listen to the lake.'));woToast(LL('🧊 Veto lyöty: viikko '+(base+g),'🧊 Bet placed: week '+(base+g)));renderHud();save()}})).concat(CLOSE)})}
function woIceResolve(){if(!S)return;const o=woS(),iv=o.iv;if(!iv||iv.g==null||iv.res)return;const y=woYear(),act=woIceOut(iv.y);if(!(y>iv.y||(y===iv.y&&woSi()>=act)))return;
 const d=Math.abs(iv.g-act);iv.res=d===0?'exact':d===1?'near':'miss';
 if(iv.res==='exact'){S.money+=35;S.insp=cl(S.insp+3);log('ev good',LL('Jäät lähtivät juuri arvaamallasi viikolla! Veto voitettu: +35 €, +3 inspiraatiota.','The ice went out exactly in the week you guessed! Bet won: +35 €, +3 inspiration.'));woSfx('fame')}
 else if(iv.res==='near'){S.money+=8;log('good',LL('Jäät lähtivät viikon heitolla arvauksestasi. Lohdutuspalkinto +8 €.','The ice went out one week from your guess. Consolation prize +8 €.'));woSfx('coin')}
 else log('',LL('Jäät lähtivät eri viikolla kuin arvasit. Panos meni. Järvi ei ottanut kantaa.','The ice went out in a different week than you guessed. The stake is gone. The lake took no position.'))}

// ---------- Talven lumileikit ----------
const WO_SNP=[[1000,584],[1046,578],[1090,592],[944,598],[982,620],[1036,624],[1084,626]];
let WO_SNC=null;
function woSnSlots(){return WO_SNC||(WO_SNC=WO_SNP.filter(p=>woFree(p[0],p[1],9)&&woT(p[0],p[1])===0))}
function woSnS(){const o=woS();if(!o.sn||typeof o.sn!=='object'||o.sn.y!==woYear())o.sn={y:woYear(),f:[]};if(!Array.isArray(o.sn.f))o.sn.f=[];return o.sn}
function woLumi(){const sn=woSnS(),w=woWk(),cap=Math.min(6,woSnSlots().length),n=sn.f.length;
 openDlg({title:LL('⛄ Lumileikit','⛄ Snow Play'),text:LL('Aukion laidalla on puhdasta, pehmeää hankea – juuri sopivan märkää lunta. Eemeli on jo tehnyt sinne yhden pikku jäljen ja tuijottaa sinua odottavasti.','There is clean, soft snow at the edge of the square – just the right wet kind. Eemeli has already made one little mark there and stares at you expectantly.')+(n?LL('<br><br>Tänä talvena olet tehnyt '+n+'/'+cap+' hahmoa. Ne pysyvät paikoillaan kevääseen asti.','<br><br>This winter you have made '+n+'/'+cap+' figures. They stay in place until spring.'):''),
  opts:n>=cap?[CLOSE]:[{t:LL('Rakenna lumiukko','Build a snowman'),sub:w.lumi?LL('Tällä viikolla jo leikitty','Already played this week'):LL('−3 energiaa · +3 inspiraatiota · +1 fani (yksi hahmo viikossa)','−3 energy · +3 inspiration · +1 fan (one figure a week)'),dis:!!w.lumi||S.energy<3,fn:()=>woSnAdd('m')},
   {t:LL('Tee lumienkeli','Make a snow angel'),sub:w.lumi?LL('Tällä viikolla jo leikitty','Already played this week'):LL('+1 energiaa · +2 inspiraatiota (yksi hahmo viikossa)','+1 energy · +2 inspiration (one figure a week)'),dis:!!w.lumi,fn:()=>woSnAdd('a')},{t:LL('Ei nyt','Not now')}]})}
function woSnAdd(k){const sn=woSnS(),w=woWk(),cap=Math.min(6,woSnSlots().length);if(w.lumi||sn.f.length>=cap||(k==='m'&&S.energy<3))return;w.lumi=1;
 const used=sn.f.map(f=>f.i);let i=0;while(used.includes(i))i++;sn.f.push({k,i});const o=woS();o.snt=(o.snt|0)+1;
 if(k==='m'){S.energy=cl(S.energy-3);S.insp=cl(S.insp+3);S.fans+=1;woSfx('pop');log('good',LL('Rakensit lumiukon, jolla on sinun huivisi ja kuulokkeet. Eemeli tarkisti suhteet ja hyväksyi. −3 energiaa, +3 inspiraatiota, +1 fani.','You built a snowman with your scarf and headphones. Eemeli checked the proportions and approved. −3 energy, +3 inspiration, +1 fan.'))}
 else{S.energy=cl(S.energy+1);S.insp=cl(S.insp+2);woSfx('paper');log('good',LL('Makasit hankeen ja heilutit käsiä. Syntyi lumienkeli, jonka siivet ovat vähän epäsymmetriset. +1 energiaa, +2 inspiraatiota.','You lay down in the snow and waved your arms. A snow angel was born, with slightly asymmetric wings. +1 energy, +2 inspiration.'))}
 woToast(k==='m'?LL('⛄ Lumiukko valmis!','⛄ Snowman done!'):LL('👼 Lumienkeli valmis!','👼 Snow angel done!'));renderHud();save()}

// ---------- Syysmyrsky kaataa puun polulle ----------
const woStormW=()=>{try{return !!S&&woSeason()===2&&woWeather()==='rain'&&woHash(S.week,77)<.5}catch(e){return false}};
const woStormOn=()=>{if(!woStormW())return false;const st=S.wo&&S.wo.st;return !(st&&st.w===S.week&&st.done)};
const woStormSpot=()=>WO_STS[(woHash((S&&S.week)||1,78)*WO_STS.length)|0];
let WO_STB=null;
function woStormSync(){if(!S)return;const on=woStormOn(),k=on?S.week:-1;if(WO_STB&&WO_STB.k===k)return;
 if(WO_STB){for(const c of WO_STB.c)WO_G[c[0]]=c[1];WO_STB=null}
 if(on){const sp=woStormSpot(),gx=(sp[0]/20)|0,c=[];for(let gy=((sp[1]-26)/20)|0;gy<=((sp[1]+26)/20)|0;gy++){const i=gy*WO_GW+gx;if(WO_G[i]!==2){c.push([i,WO_G[i]]);WO_G[i]=2}}
  WO_STB={k,c,sp};WO_POI3[4].x=sp[0];WO_POI3[4].y=sp[1];woUnstick(wp)}}
function woSaha(){const w=woWk();
 openDlg({title:LL('🌳 Myrskyn kaatama koivu','🌳 Storm-Felled Birch'),text:LL('Yöllä myrsky kaatoi vanhan koivun polun poikki. Naapurit katsovat ikkunoista ja odottavat, kuka tarttuu moottorisahaan. Kukaan ei omista moottorisahaa. Mutta sinulla on kädet.','In the night the storm felled an old birch across the path. The neighbors watch from their windows and wait to see who grabs a chainsaw. Nobody owns a chainsaw. But you have hands.'),opts:[
  {t:LL('Pilko puu halkoiksi','Chop the tree into firewood'),sub:LL('−6 energiaa · +10 € · polku vapautuu','−6 energy · +10 € · path cleared'),dis:S.energy<6,fn:()=>woSawDone()},
  {t:LL('Soita oksia ksylofonina','Play the branches like a xylophone'),sub:w.stx?LL('Soitit jo tällä viikolla','You already played this week'):LL('+3 inspiraatiota (kerran viikossa)','+3 inspiration (once a week)'),dis:!!w.stx,fn:()=>{const w2=woWk();if(w2.stx)return;w2.stx=1;S.insp=cl(S.insp+3);woSfx('bell',.6);log('good',LL('Oksat soivat kuin märkä ksylofoni, ja yksi sävel jäi päähän. +3 inspiraatiota.','The branches rang like a wet xylophone, and one note stuck in your head. +3 inspiration.'));renderHud();save()}},
  {t:LL('Jätä se rauhaan','Leave it alone')}]})}
function woSawDone(){if(!woStormOn()||S.energy<6)return;const o=woS();o.st={w:S.week,done:1};o.sw=(o.sw|0)+1;S.energy=cl(S.energy-6);S.money+=10;woSfx('zap',.5);woSfx('coin',.7);woStormSync();
 log('good',LL('Pilkoit koivun halkoiksi ja kyläläiset hakivat pinon kottikärryillä. Jonkun ovelle ilmestyi kiitoskortti. −6 energiaa, +10 €.','You chopped the birch into firewood and the villagers fetched the pile with wheelbarrows. A thank-you card appeared at someone\'s door. −6 energy, +10 €.'));woToast(LL('🪓 Polku auki! +10 €','🪓 Path cleared! +10 €'));renderHud();save()}

// ---------- Marjakori ----------
function woBasket(k){const o=woS(),b=o.bk&&typeof o.bk==='object'?o.bk:(o.bk={});b.n=(b.n|0)+1;
 if(k.n>=5){b.f=(b.f|0)+1;S.insp=cl(S.insp+3);log('good',LL('Kori täynnä! Tällä viikolla metsä antoi kaiken minkä aikoi. +3 inspiraatiota.','Basket full! The forest gave everything it meant to give this week. +3 inspiration.'));woToast(LL('🧺 Kori täynnä! +3 inspiraatiota','🧺 Basket full! +3 inspiration'));woSfx('ach',.8)}}

// ---------- Piirto: kevätjää, avanto, jalusta, lumihahmot, myrskypuu, siltagraffiti ----------
const woActDone=q=>{const w=S&&S.wo&&S.wo.wk&&S.wo.wk.w===S.week?S.wo.wk:{};return q.id==='avanto'?!!w.av:q.id==='kuva'?!!w.au:q.id==='lumi'?!!w.lumi:q.id==='veto'?!!(S.wo.iv&&S.wo.iv.y===woYear()):false};
let WO_SNK='',WO_DF=null;
const woDoorOn=()=>{try{const rl=S&&S.wo&&S.wo.rl;return !!(rl&&rl.q>=55&&S.week-rl.w>=1&&S.week-rl.w<=2)}catch(e){return false}};

// ---------- Teksti, opasnuoli, HUD, tehosteet ----------
let WO_PIN={at:-9,p:null};
function woPinGet(){const t=typeof performance!=='undefined'&&performance.now?performance.now()/1000:Date.now()/1000;
 if(t-WO_PIN.at>.8||t<WO_PIN.at){WO_PIN.at=t;let p=null;try{if(typeof jPinned==='function'){const m=jPinned();if(m&&m.loc){const pl=PLACES.find(z=>z.id===m.loc);if(pl)p={pl,t:String(m.t||''),e:String(m.e||'📌')}}}}catch(e){p=null}WO_PIN.p=p}
 return WO_PIN.p}
const WO_HUM=[];
// K72: hyräily lasketaan päivityksessä (woK13Upd), jotta saavutus k13b_hum toimii myös 3D-piirrossa. Kupla piirretään yllä.
function woHumOk(){return !dlg&&!!S&&!!S.tracks&&S.tracks.length>0&&woFans()>=30}
function woHumNm(i,n,t){if(n.on===false||Math.hypot(n.x-wp.x,n.y-wp.y)>150||(t*.06+i*.173)%1>.2)return '';
 const tr=S.tracks[(woHash(i,S.tracks.length)*S.tracks.length)|0];return tr&&tr.name?woTn(tr.name):''}
function woHumUpd(){if(!woHumOk())return;for(let i=0;i<WO_NPC.length;i++){if(!woHumNm(i,WO_NPC[i],time))continue;
 const cyc=Math.floor(time*.06+i*.173);if(WO_HUM[i]!==cyc){WO_HUM[i]=cyc;try{const o=woS();o.hum=(o.hum|0)+1}catch(e){}}}}
// pienpelin ylikerros (ruutukoordinaatit)
function woMgDraw(g){const m=woMg,W=VW,H=VH,mb=woMb(),e=Math.min(1,m.t*1.6);if(m.o){m.o.draw(g,m,W,H);return}
 if(m.k==='dive'){const v=m.v||0;g.fillStyle='rgba(8,34,62,'+(.5*e).toFixed(2)+')';g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(200,235,255,'+(.55*e).toFixed(2)+')';g.lineWidth=3;g.beginPath();g.ellipse(W/2,H*.42,W*.17+Math.sin(m.t*3)*3,H*.11,0,0,7);g.stroke();
  for(let i=0;i<9;i++){const a=(m.t*.5+i*.13)%1;g.fillStyle='rgba(220,245,255,'+(.5*(1-a)).toFixed(2)+')';g.beginPath();g.arc(W/2+Math.sin(i*2.1+m.t)*W*.1,H*.52-a*H*.3,2+i%3,0,7);g.fill()}
  const bw=Math.min(W*.7,420),bx=(W-bw)/2,by=H*.74,bh=mb?24:16;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(bx-4,by-4,bw+8,bh+8);
  g.fillStyle='rgba(125,255,106,.3)';g.fillRect(bx+bw*.63,by,bw*.18,bh);g.fillStyle=v<.5?'#4fc3ff':v<.72?'#7dff6a':v<.9?'#ffd84a':'#ff5f5f';g.fillRect(bx,by,bw*v,bh);
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.strokeRect(bx+bw*.63,by,bw*.18,bh);g.fillStyle='#fff';g.fillRect(bx+bw*v-1.5,by-5,3,bh+10);
  woText(g,LL('🧊 Avantosukellus','🧊 Ice dive'),W/2,H*.16,woFs(18),'#cfeeff','center',1);
  woText(g,'❤',W/2,by+bh+20+(Math.sin(m.t*(4+v*8))>0?1:0)*2,woFs(18),v>.8?'#ff5f5f':'#ff8ad1','center');
  if(m.res==null)woText(g,m.t<.9?LL('Sukellus…','Diving…'):(mb?LL('Napauta, kun kylmyys on sopiva (vihreä)','Tap when the cold is just right (green)'):LL('Paina E, kun kylmyys on sopiva (vihreä) · Esc peruuta','Press E when the cold is just right (green) · Esc cancels')),W/2,H*.9,woFs(13),'#fff','center',1);
  else woText(g,{perfect:LL('Täydellinen nousu!','Perfect exit!'),good:LL('Hyvä nousu','A good exit'),early:LL('Liian aikaisin','Too early'),late:LL('Liian kauan – brr!','Too long – brr!')}[m.res],W/2,H*.3,woFs(22),m.res==='perfect'?'#7dff6a':m.res==='late'?'#ff8a8a':'#ffe9a0','center',1)}
 else if(m.k==='cam'){const I=woAuI(m.t+m.ph);g.fillStyle='rgba(4,8,24,'+(.86*e).toFixed(2)+')';g.fillRect(0,0,W,H);
  for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+(.3+.4*Math.abs(Math.sin(m.t*2+i))).toFixed(2)+')';g.fillRect(WO_RX[i]/800*W,WO_RY[i]/520*H*.6,1.5,1.5)}
  g.globalCompositeOperation='lighter';const cols=[[70,255,170],[120,160,255],[200,110,255]];
  for(let l=0;l<3;l++){const C=cols[l];g.fillStyle='rgb('+C[0]+','+C[1]+','+C[2]+')';for(let x=0;x<W;x+=7){const y0=H*.14+Math.sin(x*.012+m.t*.4+l*1.7)*H*.06+l*H*.04,h=H*.4*(.35+.65*I)*(.55+.45*Math.sin(x*.02+m.t*.7+l*2)),al=Math.max(0,.05+.1*I*(.7+.3*Math.sin(x*.05+l)));g.globalAlpha=al*(.7-l*.12);g.fillRect(x,y0,6,h)}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.fillStyle='#050912';g.fillRect(0,H*.78,W,H*.22);g.fillStyle='#0b1220';ell(g,W*.3,H*.78,W*.34,H*.05);ell(g,W*.78,H*.79,W*.3,H*.04);
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;const q=Math.min(W,H)*.06,bx0=W*.08,bx1=W*.92,by0=H*.08,by1=H*.74;[[bx0,by0,1,1],[bx1,by0,-1,1],[bx0,by1,1,-1],[bx1,by1,-1,-1]].forEach(a=>{g.beginPath();g.moveTo(a[0],a[1]+a[3]*q);g.lineTo(a[0],a[1]);g.lineTo(a[0]+a[2]*q,a[1]);g.stroke()});
  const mh=H*.5,mx=W*.95-8,my=H*.2;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(mx-5,my-3,10,mh+6);g.fillStyle=I>.75?'#7dff6a':I>.45?'#ffd84a':'#4fc3ff';g.fillRect(mx-3,my+mh*(1-I),6,mh*I);
  for(let i=0;i<3;i++){const x=W/2-60+i*60,hv=m.sh[i];g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-24,H*.8,48,H*.12);if(hv!=null)woText(g,String(hv),x,H*.86,woFs(18),hv>=80?'#7dff6a':hv>=55?'#ffd84a':'#fff','center');else woText(g,'📷',x,H*.86,woFs(16),'rgba(255,255,255,.5)','center')}
  woText(g,LL('📷 Revontulikuvaus','📷 Aurora photography'),W/2,H*.05,woFs(16),'#cfeeff','center',1);
  woText(g,m.done?LL('Paras kuva '+m.best+'/100','Best shot '+m.best+'/100'):(mb?LL('Napauta ruutua: ota kuva','Tap the screen: take a photo'):LL('Paina E, kun verho on kirkkaimmillaan · Esc peruuta','Press E when the curtain is brightest · Esc cancels')),W/2,H*.96,woFs(13),'#fff','center',1);
  if(m.fl>0){g.fillStyle='rgba(255,255,255,'+Math.min(woFx()?1:.3,m.fl).toFixed(2)+')';g.fillRect(0,0,W,H)}}}

// ---------- Kylä reagoi uraan: ovifanit (isojen julkaisujen jälkeen), pienet pyynnöt, hyräily repliikeissä ----------
const dfanNpc=woMkFan('dfan','🎤',LL('Ovella odottava fani','Fan at the door'),430,396,0,[.3,.85],{hair:'#7dff6a',shirt:'#15101f',hat:'beanie',hc:'#ff5fa8'},()=>woDoorFan());
dfanNpc.upd=function(dt){const on=woDoorOn()&&woDay>=.3&&woDay<.85;if(!on){if(this.on!==false){this.on=false;this.mv=false}return}
 if(this.on===false){this.on=true;this.x=this.ax;this.y=this.ay;this.mv=false;this.w=2}
 if(Math.hypot(this.x-wp.x,this.y-wp.y)<44){this.mv=false;this.w=Math.max(this.w,.6)}else woWander(this,dt,this.sp,5)};
WO_NPC.push(dfanNpc);
function woDoorFan(){const o=woS(),rl=o.rl||{},w=woWk(),nm=esc(woTn(rl.n)||'?');o.dfn=(o.dfn|0)+1;woSfx('heart',.5);
 openDlg({title:'🎤 '+LL('Ovella odottava fani','Fan at the door'),text:LL('Pieni joukko on kokoontunut kotiovellesi. Yksi pitelee kylttiä, johon on kirjoitettu ”'+nm+'”. Joku ojentaa kasetin. Toinen kysyy, onko seuraava biisi jo valmis. Kolmas on vain eksyksissä, mutta jäi kuuntelemaan.','A small crowd has gathered at your front door. One holds a sign that says “'+nm+'”. Someone hands you a cassette. Another asks whether the next track is ready. A third is just lost, but stayed to listen.'),
  opts:w.dfan?[CLOSE]:[{t:LL('Nimikirjoita ja jutustele','Sign autographs and chat'),sub:LL('−2 energiaa · +3 fania · +2 inspiraatiota (kerran viikossa)','−2 energy · +3 fans · +2 inspiration (once a week)'),dis:S.energy<2,fn:()=>{const w2=woWk();if(w2.dfan||S.energy<2)return;w2.dfan=1;S.energy=cl(S.energy-2);S.fans+=3;S.insp=cl(S.insp+2);
   log('good',LL('Nimikirjoitit kasetteja ja kuuntelit faneja ovella. Yksi lupasi tehdä sinusta tarran. −2 energiaa, +3 fania, +2 inspiraatiota.','You signed cassettes and listened to fans at the door. One promised to make you a sticker. −2 energy, +3 fans, +2 inspiration.'));woSfx('fame',.7);woToast(LL('🎤 Fanit ilahtuivat!','🎤 Fans delighted!'));renderHud();save()}},{t:LL('Vilkuta ikkunasta','Wave from the window')}]})}
// kyläläisten pikku pyynnöt (S.wo.rq): Reiskan hirvitodiste, mummon marjapiirakka, Pertin kirje Kaukolle. rq.n = tehdyt pyynnöt
function woRq(){const o=woS();return o.rq&&typeof o.rq==='object'?o.rq:(o.rq={})}
function woNpcOpts(n){if(!S)return[];const o=woS(),q=woRq(),a=[],rec=o.rec;
 if(n.id==='reiska'&&!q.hirvi&&rec.includes('hirvi'))a.push({t:LL('Soita hirven mylvintä todisteeksi','Play the moose bellow as evidence'),sub:LL('+6 € · +3 inspiraatiota (kerran)','+6 € · +3 inspiration (once)'),fn:()=>{if(q.hirvi)return;q.hirvi=1;q.n=(q.n|0)+1;S.money+=6;S.insp=cl(S.insp+3);woSfx('coin');
  log('good',LL('Soitit Reiskalle hirven mylvintää. Hän nyökkäsi vakavasti: ”Kuten arvelin.” Sait kahvirahaa. +6 €, +3 inspiraatiota.','You played Reiska the moose bellow. He nodded gravely: “Just as I suspected.” You got coffee money. +6 €, +3 inspiration.'));woToast(LL('Todiste toimitettu!','Evidence delivered!'));renderHud();save()}});
 if(n.id==='mummo'){const bn=(o.bk&&o.bk.n)|0;
  if(q.mst===1){const got=bn-(q.mc|0);
   if(got>=3)a.push({t:LL('Anna Kertulle keräämäsi','Give Granny Kerttu what you picked'),sub:LL('+5 € · +4 energiaa','+5 € · +4 energy'),fn:()=>{if(q.mst!==1)return;q.mst=0;q.mw=S.week;q.n=(q.n|0)+1;S.money+=5;S.energy=cl(S.energy+4);woSfx('coin');
    log('good',LL('Kerttu-mummo teki keräämistäsi marjoista ja sienistä piirakan ja antoi palan sinulle. Hän myös tunki setelin taskuun. +5 €, +4 energiaa.','Granny Kerttu made a pie from what you picked and gave you a slice. She also stuffed a bill in your pocket. +5 €, +4 energy.')+hkLup(true));renderHud();save()}});
   else a.push({t:LL('Kertun pyyntö: '+got+'/3 kerätty','Granny Kerttu\'s request: '+got+'/3 picked'),sub:LL('Kerää marjoja tai sieniä metsästä','Pick berries or mushrooms in the forest'),dis:true})}
  else if(!q.mw||S.week>=q.mw+6)a.push({t:LL('Lupaa tuoda Kertulle marjoja tai sieniä','Promise to bring Granny Kerttu berries or mushrooms'),sub:LL('Kerää 3 metsästä · palkinto kun palaat','Pick 3 in the forest · reward when you return'),fn:()=>{q.mst=1;q.mc=bn;q.ml=S.week;q.mh=0;log('',LL('Lupasit Kerttu-mummolle tuoda kolme marjaa tai sientä. Hän lupasi piirakan.','You promised Granny Kerttu three berries or mushrooms. She promised pie.'));woToast(LL('Kertun pyyntö: kerää 3','Granny Kerttu\'s request: pick 3'));save()}})}
 if(n.id==='pertti'&&q.lt!==1&&(!q.lw||S.week>=q.lw+5))a.push({t:LL('Ota kirje Kalastaja-Kaukolle','Take a letter to Fisherman Kauko'),sub:LL('Kauko on laiturilla · pieni kiitos','Kauko is on the pier · a small thank-you'),fn:()=>{if(q.lt===1)return;q.lt=1;q.ll=S.week;q.lh=0;woSfx('paper');log('',LL('Pertti ojensi sinulle kirjeen, jossa lukee ”KAUKO – KIIREELLINEN (EI)”. Vie se laiturille.','Pertti handed you a letter that says “KAUKO – URGENT (NOT)”. Take it to the pier.'));woToast(LL('Vie kirje Kaukolle','Take the letter to Kauko'));save()}});
 if(n.id==='kauko'&&q.lt===1)a.push({t:LL('Anna Pertin kirje','Hand over Pertti\'s letter'),sub:LL('+4 € · +2 inspiraatiota','+4 € · +2 inspiration'),fn:()=>{if(q.lt!==1)return;q.lt=0;q.lw=S.week;q.n=(q.n|0)+1;S.money+=4;S.insp=cl(S.insp+2);woSfx('paper');
  log('good',LL('Kauko luki kirjeen kahdesti ja nauroi. Se oli kalastusluvan muistutus vuodelta 2009. Hän antoi sinulle kolikon ja kalastusvinkin. +4 €, +2 inspiraatiota.','Kauko read the letter twice and laughed. It was a fishing license reminder from 2009. He gave you a coin and a fishing tip. +4 €, +2 inspiration.')+hkLup(true));renderHud();save()}});
 return a}
// hyräilyrepliikit: kyläläiset tuntevat viimeisimmän julkaisusi nimeltä
{const H=(id,f,c)=>{(WO_XP[id]=WO_XP[id]||[]).push([()=>{try{return S.tracks.length>0&&woFans()>=20&&(!c||c())}catch(e){return false}},f])},tn=()=>esc(woLastTrack()||'?');
 H('mummo',()=>LL('Hyräilin eilen biisiäsi ”'+tn()+'”. Aino kysyi, mikä tuo on. Sanoin, että kansanlaulu. Vähän se onkin.','Yesterday I hummed your track “'+tn()+'”. Aino asked what it was. I said a folk song. It sort of is.'));
 H('reiska',()=>LL('Vaimo hyräilee tiskatessa ”'+tn()+'”-biisiäsi. Minä en hyräile. Minä vihellän, ja se on eri asia.','The wife hums your track “'+tn()+'” while doing the dishes. I do not hum. I whistle, which is different.'));
 H('make',()=>LL('Trukin peruutusäänen päälle sopii ”'+tn()+'”. Kokeilin. Esimies ei huomannut mitään.','“'+tn()+'” fits right on top of the forklift reversing beep. I tried it. The foreman noticed nothing.'));
 H('eemeli',()=>LL('Mä osaan ”'+tn()+'”:n! Mä lauloin sitä koulun pihalla ja opettaja sanoi, että hyvin menee. Hän ei sanonut mitään muuta.','I know “'+tn()+'”! I sang it in the schoolyard and the teacher said that goes well. She did not say anything else.'));
 H('kauko',()=>LL('Laiturilla soi nykyään ”'+tn()+'”. Kalat eivät pidä, mutta kalastajat pitävät. Se on tärkeämpi puoli.','“'+tn()+'” plays on the pier these days. The fish do not like it, but the fishermen do. That is the more important side.'));
 H('tapsa',()=>LL('Baarin jukeboksissa ei vielä ole ”'+tn()+'”:ää, mutta joku on jo kysynyt, mistä sen saa. Kerroin, että tunnen artistin.','The bar jukebox does not have “'+tn()+'” yet, but somebody already asked where to get it. I said I know the artist.'));
 H('henna',()=>LL('Metsä hyräilee ”'+tn()+'”:ää tuulessa. Tai sitten se olin minä. Joka tapauksessa se kuulostaa hyvältä.','The forest hums “'+tn()+'” in the wind. Or maybe that was me. Either way it sounds good.'),()=>woNR()>=3);
 H('eemeli',()=>LL('Mä näin sun lumiukon! Sillä on kuulokkeet! Se on mun lumiukon kaveri ja ne kuuntelevat yhdessä.','I saw your snowman! It has headphones! It is my snowman\'s friend and they listen together.'),()=>woSeason()===3&&S.wo&&S.wo.sn&&S.wo.sn.y===woYear()&&S.wo.sn.f.some(f=>f.k==='m'));
 H('henna',()=>LL('Näin revontulikuvasi. Se on kuin taivas olisi hengittänyt ulos ja jäänyt siihen.','I saw your aurora photo. It is like the sky breathed out and stayed there.'),()=>S.wo&&S.wo.au&&S.wo.au.b>=80);
 H('reiska',()=>LL('Myrsky kaatoi koivun polulle. Minä olisin sahannut sen, jos minulla olisi sahaa. Ja nuoruutta.','The storm felled a birch onto the path. I would have sawed it, if I had a saw. And youth.'),()=>woStormOn());
 H('kauko',()=>LL('Jäidenlähtö on kyläyhdistyksen vanhin veto. Kukaan ei muista, kuka voitti vuonna 1987. Eikä sitä, mitä siitä sai.','The ice-out pool is the village association\'s oldest bet. Nobody remembers who won in 1987. Or what the prize was.'),()=>woSeason()===0);
 H('mummo',()=>LL('Kävin sinun festarillasi ”'+esc(woTn(S.wo.fe.n))+'”. Sain makkaran ja kuulovamman. Molemmat olivat hyviä.','I went to your festival “'+esc(woTn(S.wo.fe.n))+'”. I got a sausage and hearing damage. Both were good.'),()=>S.wo&&S.wo.fe&&S.wo.fe.n)}

// ---------- Skenevihko ----------
const WO_SEC={kivikeha:LL('Huhu kertoo kivistä, jotka seisovat kehässä metsän perällä. Siellä on kuulemma tanssittu jo ennen sähköä.','Rumor has it that stones stand in a ring deep in the forest. They supposedly danced there before electricity.'),
 auto:LL('Varaston väki puhuu vanhasta farmarista, jonka hansikaslokeroa kukaan ei ole uskaltanut avata.','The warehouse crowd talks about an old station wagon whose glove compartment nobody has dared to open.'),
 katko:LL('Saaren männyn juurella on kuulemma jotain. Talvella sinne pääsee kuivin jaloin.','There is supposedly something at the foot of the pine on the island. In winter you can get there with dry feet.'),
 kumma:LL('Sienestäjät puhuvat sienestä, joka hyräilee. Kukaan ei halua olla se, joka kertoo, missä.','Mushroomers talk about a mushroom that hums. Nobody wants to be the one who tells where.'),
 kapseli:LL('Kyläyhdistys hautasi jotain vuonna 1994. Tikku on kuulemma yhä pystyssä pellon tienoilla.','The village association buried something in 1994. The stick is supposedly still standing somewhere near the field.'),
 kellari:LL('Pellon reunassa on luukku, josta kuuluu kaiku kolmen sekunnin viiveellä.','At the edge of the field there is a hatch from which an echo returns with a three-second delay.'),
 ankka:LL('Jouni hukkasi kumiankkansa kesällä. Ankka on kuulemma ruovikossa ja tietää kaiken.','Jouni lost his rubber duck in summer. The duck is supposedly in the reeds and knows everything.'),
 ukkospuu:LL('Salama iski metsän itäpuolella männyn kahtia. Jotain jäi sulana juurelle.','Lightning split a pine in two on the east side of the forest. Something was left melted at its root.'),
 sammal:LL('Syvällä metsässä Jörön viitan lähellä on kuulemma kivi, joka sykkii hyvin hitaasti. Sammal on sen mielestä tarpeeksi lämmin peitto.','Deep in the forest near Jörö\'s signpost there is supposedly a boulder that pulses very slowly. It thinks moss is a warm enough blanket.'),
 lakka:LL('Suon reunalla kasvaa kuulemma lakkoja. Suo ei kerro kenellekään, missä.','Cloudberries supposedly grow at the edge of the bog. The bog tells nobody where.'),
 kolopuu:LL('Koillismetsässä asuu huuhkaja, joka huhuilee kolmen nuotin soinnun. Puun kolo on kuulemma ihan pimeä.','An eagle owl lives in the northeastern forest and hoots a three-note chord. The hollow in its tree is supposedly pitch dark.'),
 tarra:LL('Pysäkin lasissa on kuulemma vanha tarra, jossa lukee jotain levystä. Aurinko on syönyt siitä melkein kaiken.','There is supposedly an old sticker on the bus stop glass that says something about a record. The sun has eaten almost all of it.'),
 joro_kulta:LL('Jörön aitan seinällä roikkuu kuulemma kultalevy. Hän ei puhu siitä, mutta kiillottaa sitä.','A gold record supposedly hangs on the wall of Jörö\'s shed. He does not talk about it, but he polishes it.')};
const woNextOcc=i=>{const w=(S&&S.week)||1,b=wkAt(wkYr(),i);return b>=w?b:b+48};
function woJournal(){const a=[];if(!S)return a;let o;try{o=woS()}catch(e){return a}
 const s=woSeason(),rec=o.rec||[],seen=o.seen||{},w=o.wk&&o.wk.w===S.week?o.wk:{},q=o.rq||{},tier=woTier(),bk=o.bk||{},wp0=wp;
 // kenttä-äänitykset: yhteenveto + kolme lähintä juuri nyt äänitettävää; muut vuodenajat huhuna
 a.push({id:'wo_rec',g:'maailma',e:'🎙️',t:LL('Kenttä-äänitykset','Field recordings'),d:LL('Kylän ja metsän äänet kelpaavat sämpleiksi. Jokainen uusi nauha antaa inspiraatiota, ja joka neljäs kokoaa sämplepaketin.','The sounds of the village and the forest make fine samples. Every new tape gives inspiration, and every fourth makes a sample pack.'),s:rec.length>=WO_RECN?'done':'open',p:4,n:[rec.length,WO_RECN]});
 const av=[],ids={};let wait=0;
 for(const z of WO_POI)if(z.t==='rec'){let id=null;try{id=(!z.on||z.on())?z.rec():null}catch(e){}
  if(id&&!rec.includes(id)&&!ids[id]){ids[id]=1;av.push({id,z})}else if(!id&&!rec.includes('x')&&z.rec&&!rec.includes(z.id))wait++}
 av.sort((x,y)=>Math.hypot(x.z.x-wp0.x,x.z.y-wp0.y)-Math.hypot(y.z.x-wp0.x,y.z.y-wp0.y));
 for(const e of av.slice(0,3))a.push({id:'wo_r_'+e.id,g:'maailma',e:'♪',t:LL('Äänitä: ','Record: ')+(WO_REC[e.id]?WO_REC[e.id].n:e.id),d:LL('Tämä ääni kuuluu juuri nyt. Käy kuuntelemassa ennen kuin vuodenaika vaihtuu.','This sound can be heard right now. Go listen before the season changes.'),s:'open',p:3,loc:woNearP(e.z.x,e.z.y)});
 if(wait>0&&rec.length>=1)a.push({id:'wo_r_wait',g:'maailma',e:'🍂',t:LL('Jotkin äänet odottavat toista vuodenaikaa','Some sounds are waiting for another season'),d:LL('Käki kukkuu vain keväällä, jää laulaa vain pakkasella ja sade soi vain märällä säällä. Metsällä on oma kalenterinsa.','The cuckoo calls only in spring, the ice sings only in frost and the rain only plays in wet weather. The forest keeps its own calendar.'),s:'rumor',p:2});
 if(!rec.includes('hirvi')&&(seen.n_reiska||seen.n_sirkka))a.push({id:'wo_hirvi',g:'maailma',e:'🫎',t:LL('Hirvi on liikkeellä','The moose is about'),d:LL('Reiska ja Sirkka puhuvat hirvestä, jota ei saa säikäyttää. Pysähdy kauemmas ja kuuntele.','Reiska and Sirkka talk about a moose that must not be startled. Stop a little farther away and listen.'),s:'open',p:3,loc:'forest'});
 // salapaikat: yhteenveto + enintään kolme huhua viikon mukaan
 const once=WO_POI.filter(z=>z.t==='once'),found=once.filter(z=>seen[z.id]),miss=once.filter(z=>!seen[z.id]&&(z.id!=='joro_kulta'||woJoroFound())).sort((x,y)=>woHash(S.week,x.x)-woHash(S.week,y.x));
 a.push({id:'wo_secrets',g:'maailma',e:'🗝️',t:LL('Salapaikat','Secret spots'),d:LL('Kylän ympäristössä on piilopaikkoja, joissa on pieniä löytöjä. Kukin antaa palkinnon vain kerran.','The surroundings hide small secret spots with small finds. Each gives its reward only once.'),s:found.length>=once.length?'done':'open',p:3,n:[found.length,once.length]});
 for(const z of miss.slice(0,3))if(WO_SEC[z.id])a.push({id:'wo_sec_'+z.id,g:'maailma',e:'❓',t:LL('Huhu piilopaikasta','Rumor of a hidden spot'),d:WO_SEC[z.id],s:'rumor',p:2,loc:woNearP(z.x,z.y)});
 // K14: Jörön polku: huhu kunnes paikka on löydetty
 if(woJoroFound())a.push({id:'wo_joro',g:'maailma',e:'🍷',t:LL('Jörön tila löytyi','Jörö\'s Homestead found'),d:LL('Polku Metsäpolulta itään vie suon pitkospuiden ja puron yli hirsitalolle. Pihalla on lapsia, koira ja viinitynnyreitä.','The trail east from the Forest Trail crosses the bog boardwalk and a brook to a log house. The yard has children, a dog and wine barrels.'),s:'done',p:3,loc:'joro'});
 else a.push({id:'wo_joro_r',g:'maailma',e:'🍷',t:LL('Huhu: viikinki syvällä metsässä','Rumor: a Viking deep in the forest'),d:LL('Syvällä metsässä asuu kuulemma viikinki, joka keittää maan parasta kotiviiniä. Polku alkaa Metsäpolulta, itään.','A Viking supposedly lives deep in the forest and brews the best home-made wine in the land. The trail starts at the Forest Trail, heading east.'),s:'rumor',p:3,loc:'forest'}); // K15: huhu osoittaa polun alkuun, ei piilossa olevaan tilaan (nuoli, minikartta, vihkon 📍)
 // viikon vieras, marjakori, pantit
 if(o.hp&&o.hp.w===S.week&&!o.hp.done){const h=WO_HAP.find(z=>z.id===o.hp.id);if(h)a.push({id:'wo_hap',g:'maailma',e:h.e,t:LL('Kylällä tänään: ','In the village today: ')+h.n,d:LL('Viikon vieras odottaa aukiolla. Joka viikko saapuu joku uusi – ja joka viikko vain yksi.','This week\'s visitor is waiting on the square. A new one arrives every week – and only one a week.'),s:'open',p:4,loc:woNearP(h.x,h.y)})}
 const pk=o.pk&&o.pk.w===S.week?o.pk:{n:0};if(s!==3||pk.n>0)a.push({id:'wo_basket',g:'maailma',e:'🧺',t:LL('Metsän kori','The forest basket'),d:LL('Metsä antaa joka viikko enintään viisi kerättävää: marjoja, sieniä, joskus pelkän kävyn. Täysi kori tuo pienen bonuksen.','The forest gives at most five things to pick each week: berries, mushrooms, sometimes just a pinecone. A full basket brings a small bonus.'),s:pk.n>=5?'done':'open',p:2,n:[pk.n|0,5],loc:'forest'});
 a.push({id:'wo_pantti',g:'maailma',e:'🍾',t:LL('Pantit polun varrella','Deposit bottles by the path'),d:LL('Joku jättää pulloja polkujen varsille. Euron kappale, enintään kolme viikossa.','Somebody leaves bottles along the paths. A euro each, three a week at most.'),s:(w.bn|0)>=3?'done':'open',p:1,n:[w.bn|0,3]});
 // kyläläisten pikku pyynnöt
 if(seen.n_reiska&&!q.hirvi)a.push({id:'wo_q_reiska',g:'hahmot',e:'🧓',t:LL('Reiskan hirvitodiste','Reiska\'s moose evidence'),d:LL('Hirvi on syönyt Reiskan omenapuun oksat. Hän tarvitsee todisteen: äänitä hirvi ja soita nauha hänelle.','A moose ate the branches off Reiska\'s apple tree. He needs evidence: record the moose and play him the tape.'),s:'open',p:4,loc:'forest'});
 if(seen.n_mummo){const bn=(bk.n|0);if(q.mst===1)a.push({id:'wo_q_mummo',g:'hahmot',e:'👵',t:LL('Mummon marjapiirakka','Granny\'s berry pie'),d:LL('Mummo odottaa kolmea metsän antia piirakkaa varten. Kerää marjoja tai sieniä ja palaa hänen luokseen.','Granny waits for three forest finds for her pie. Pick berries or mushrooms and return to her.'),s:'open',p:4,n:[Math.max(0,Math.min(3,bn-(q.mc|0))),3],loc:'siwa'});
  else if(!q.mw||S.week>=q.mw+6)a.push({id:'wo_q_mummo',g:'hahmot',e:'👵',t:LL('Mummolla on pyyntö','Granny has a request'),d:LL('Mummo vilkuttaa kuin haluaisi jotain. Juttele hänelle.','Granny waves like she wants something. Talk to her.'),s:'rumor',p:2})}
 if(q.lt===1)a.push({id:'wo_q_pertti',g:'hahmot',e:'📮',t:LL('Pertin kirje Kaukolle','Pertti\'s letter for Kauko'),d:LL('Kalastaja-Kauko on laiturilla. Kirje ei ole kiireellinen, mutta postin kunnia on.','Fisherman Kauko is on the pier. The letter is not urgent, but the honor of the mail is.'),s:'open',p:4,loc:'sauna'});
 // vuodenaikojen aktiviteetit
 if(s===3){a.push({id:'wo_avanto',g:'henki',e:'🧊',t:LL('Avantosukellus','Ice-hole dive'),d:LL('Avanto odottaa saunapolun päässä. Nouse oikealla hetkellä: kerran viikossa energiaa ja inspiraatiota.','The ice hole waits at the end of the sauna path. Surface at the right moment: once a week energy and inspiration.'),s:w.av?'done':'open',p:4,loc:'sauna'});
  a.push({id:'wo_lumi',g:'maailma',e:'⛄',t:LL('Lumiukot ja -enkelit','Snowmen and angels'),d:LL('Aukion hanki on hyvää lumiukko- ja enkelilunta. Hahmot pysyvät kentällä kevääseen asti.','The snow on the square is good for snowmen and angels. The figures stay on the map until spring.'),s:w.lumi?'done':'open',p:3,n:[(o.sn&&o.sn.y===woYear()?o.sn.f.length:0),6],loc:woNearP(1010,556)});
  if(woAurora())a.push({id:'wo_aurora',g:'henki',e:'🌌',t:LL('Revontulet taivaalla!','Northern lights!'),d:LL('Taivas palaa vihreänä. Jalusta seisoo rannalla – ota kuva ennen kuin verho himmenee.','The sky is burning green. The tripod stands on the shore – take a picture before the curtain fades.'),s:'open',p:6,loc:'sauna'});
  else a.push({id:'wo_aurora_r',g:'henki',e:'🌌',t:LL('Kirkkaan talviyön taivas','The sky of a clear winter night'),d:LL('Henna väittää, että kirkkaina talviöinä taivas laulaa. Rannalla seisoo jalusta, joka odottaa.','Henna claims the sky sings on clear winter nights. A tripod stands on the shore, waiting.'),s:'rumor',p:2})}
 if(s===0){const iv=o.iv&&o.iv.y===woYear()?o.iv:null;a.push({id:'wo_veto',g:'maailma',e:'🧊',t:LL('Jäidenlähtöveto','Ice-out pool'),d:iv?LL('Panostit viikkoon '+wkAt(woYear()-1,iv.g)+'. Kuuntele järveä.','You bet on week '+wkAt(woYear()-1,iv.g)+'. Listen to the lake.'):woSi()<=2?LL('Laiturilla on liitutaulu: arvaa viikko, jolloin jäät lähtevät. Panos 5 €.','There is a chalkboard on the pier: guess the week the ice goes out. Stake 5 €.'):LL('Veto on suljettu tältä vuodelta.','The pool is closed for this year.'),s:iv&&iv.res?'done':(iv||woSi()<=2?'open':'rumor'),p:4,loc:'sauna'})}
 if(woStormOn())a.push({id:'wo_storm',g:'maailma',e:'🌳',t:LL('Myrskypuu tukkii polun','A storm tree blocks the path'),d:LL('Koivu makaa polun poikki. Ympäri pääsee, mutta pilkottu puu tuo halkorahaa ja naapurien kiitoksen.','A birch lies across the path. You can walk around, but chopped up it brings firewood money and the neighbors\' thanks.'),s:'open',p:6,loc:woNearP(woStormSpot()[0],woStormSpot()[1])});
 if(woDoorOn())a.push({id:'wo_dfan',g:'ura',e:'🎤',t:LL('Faneja kotiovella','Fans at your door'),d:LL('Viime julkaisusi kokosi pienen joukon kotiovellesi. Käy tervehtimässä päivällä.','Your last release gathered a small crowd at your door. Go say hello in the daytime.'),s:w.dfan?'done':'open',p:5,loc:'home'});
 // kylän maine: vihje seuraavasta asteesta
 a.push({id:'wo_fame',g:'ura',e:'🏡',t:LL('Kylän maine: ','Village status: ')+WO_TN[tier],d:tier>=5?LL('Saundimetsä on pyhiinvaelluskohde. Tori on täynnä lippuja ja yksi hämmentynyt mummo.','Saundimetsä is a pilgrimage site. The square is full of flags and one confused granny.'):[LL('Kukaan ei vielä tunne nimeäsi, mutta kylän lyhtypylväät odottavat tarroja.','Nobody knows your name yet, but the village lamp posts are waiting for stickers.'),LL('Kylä on huomannut sinut. Joku piirtää jo kuvia, ja postilaatikko ei ole enää tyhjä.','The village has noticed you. Someone is already drawing pictures, and the mailbox is no longer empty.'),LL('Varaston seinällä on jotain, ja sillalla ehkä pian myös.','There is something on the warehouse wall, and soon maybe on the bridge too.'),LL('Paikallinen lehti on tulossa kylälle. Aukiolla on tilaa jollekin isolle.','The local paper is coming to the village. There is room on the square for something big.'),LL('Pyhiinvaellus on jo lähellä. Lyhdyt odottavat lippuja.','A pilgrimage is near. The lanterns await flags.')][tier],s:tier>=5?'done':'rumor',p:2,n:[tier,5]});
 // tehdyt: muistijäljet
 if(o.av>0)a.push({id:'wo_d_av',g:'henki',e:'🧊',t:LL('Avantosukelluksia: '+o.av,'Ice dives: '+o.av),d:LL('Pää pysyy kirkkaana pitkälle kevääseen.','Your head stays clear well into spring.'),s:'done',p:1});
 if(o.au&&o.au.n>0)a.push({id:'wo_d_au',g:'henki',e:'📷',t:LL('Revontulialbumi: '+o.au.n+' kuvaa','Aurora album: '+o.au.n+' photos'),d:LL('Paras kuvasi: '+o.au.b+'/100.','Your best photo: '+o.au.b+'/100.'),s:'done',p:1});
 if(o.iv&&o.iv.res)a.push({id:'wo_d_iv',g:'maailma',e:'🧊',t:LL('Jäidenlähtöveto: '+({exact:'osuit!',near:'melkein',miss:'meni ohi'}[o.iv.res]||''),'Ice-out pool: '+({exact:'a hit!',near:'close',miss:'a miss'}[o.iv.res]||'')),d:LL('Lapussa lukee viikko, jolloin arvasit.','The slip says the week you guessed.'),s:'done',p:1});
 if(o.sw>0)a.push({id:'wo_d_sw',g:'maailma',e:'🪓',t:LL('Pilkottuja myrskypuita: '+o.sw,'Storm trees chopped: '+o.sw),d:LL('Naapurien halkopinot ovat täynnä.','The neighbors\' woodpiles are full.'),s:'done',p:1});
 if(bk.f>0)a.push({id:'wo_d_bk',g:'maailma',e:'🧺',t:LL('Täysiä koreja: '+bk.f,'Full baskets: '+bk.f),d:LL('Metsä tietää sinut jo nimeltä.','The forest knows you by name.'),s:'done',p:1});
 // kalenteri: seuraavat vuodenaikatapahtumat (absoluuttinen viikko)
 const cal=(id,e,t,d,i)=>a.push({id,g:'maailma',e,t,d,s:'cal',p:2,wk:woNextOcc(i)});
 cal('wo_c_ice','🧊',LL('Jäidenlähtöveto avautuu','Ice-out pool opens'),LL('Kevään alussa laiturilla otetaan vastaan panoksia, ennen kuin jäät lähtevät.','At the start of spring the pier takes bets before the ice goes out.'),0);
 cal('wo_c_kokko','🔥',LL('Juhannuskokko','Midsummer bonfire'),LL('Rannassa roihuaa kokko kahden viikon ajan. Aurinko ei laske.','A bonfire roars on the shore for two weeks. The sun does not set.'),17);
 cal('wo_c_storm','⛈',LL('Syysmyrskyjen aika','Season of autumn storms'),LL('Syksyn sadeviikoilla tuuli voi kaataa puun polulle. Ota halkorahat.','On rainy autumn weeks the wind may fell a tree onto the path. Take the firewood money.'),24);
 cal('wo_c_sato','🥕',LL('Sadonkorjuujuhla','Harvest Festival'),LL('Aukiolle kannetaan pöydät ja haitari. Kerran viikossa saa maistaa.','Tables and an accordion are carried onto the square. You may taste once a week.'),27);
 cal('wo_c_talvi','❄️',LL('Talvi: joulukuusi, avanto ja lumileikit','Winter: tree, ice hole and snow play'),LL('Järvi jäätyy, aukiolle nousee kuusi ja avanto sahataan jäähän.','The lake freezes, a tree rises on the square and an ice hole is sawn into the ice.'),36);
 return a}
if(typeof jReg==='function')jReg(woJournal);

// ---------- Tapahtumat ----------
function woK13Upd(dt){woStormSync();woHumUpd();if(woMg)woMgUpd(dt)}
on('screen',n=>{if(n!=='world')woMg=null});
on('load',s=>{woMg=null;WO_PIN.at=-9;WO_DF=null;WO_SNK='';if(!s)return;woStormSync()});
on('release',tr=>{try{if(!S)return;const o=woS(),q=+(tr&&tr.q)||0;o.rl={w:S.week,q,n:woTn(tr&&tr.name)};if(q>=55)log('',LL('Kylällä kuultiin uusi biisisi ”'+woTn(tr&&tr.name)+'”. Kotiovellesi alkaa kerääntyä odottajia.','The village heard your new track “'+woTn(tr&&tr.name)+'”. People start gathering at your door.'))}catch(e){}});
on('fest',d=>{try{if(!S||!d)return;const o=woS();o.fe={n:woTn(d.name),f:Math.max(0,+d.fans||0)};log('',LL('Kylä puhuu festarista ”'+woTn(d.name)+'” vielä viikon. Mummo väittää olleensa eturivissä.','The village talks about the festival “'+woTn(d.name)+'” for another week. Granny claims she was in the front row.'))}catch(e){}});
on('week',()=>{if(!S)return;const o=woS(),s=woSeason(),i=woSi();woIceResolve();
 for(const n of WO_NPC)if(n.r&&n.ax!=null&&n.x>=0&&!woFree(n.x,n.y,5))woUnstick(n); // talvella jäälle eksynyt kyläläinen (esim. Kauko) pelastetaan kun jää sulaa
 if(s===0&&i===woIceOut())log('ev good',LL('Jäät lähtivät järveltä yöllä! Laituri kiljui, sorsat muuttivat sisään ja kaikki kyläläiset katsoivat vettä.','The ice went out from the lake in the night! The pier creaked, ducks moved in and every villager watched the water.'));
 if(woStormW()&&!(o.st&&o.st.w===S.week))log('ev',LL('Yöllä pyyhki myrsky Saundimetsän yli. Vanha koivu kaatui polun poikki.','A storm swept over Saundimetsä in the night. An old birch fell across the path.'));
 if(s===0&&i===0&&o.sn&&o.sn.f&&o.sn.f.length)log('',LL('Kevät sulatti lumiukot ja enkelit. Eemeli piti pienen muistotilaisuuden.','Spring melted the snowmen and angels. Eemeli held a small memorial.'));
 if(s===3&&i===36)log('',LL('Talvi alkoi: aukiolle ilmestyi joulukuusi, ja saunapolun päähän sahattiin avanto.','Winter began: a Christmas tree appeared on the square and an ice hole was sawn at the end of the sauna path.'));
 woStormSync();WO_PIN.at=-9});

// ---------- Festariesiintyjät (party.js kokoaa line-upin FEST_ART-listasta) ----------
window.FEST_ART=(window.FEST_ART||[]).concat([
 {id:'wo_fiia',n:LL('Fani-Fiia','Fan Fiia'),e:'💚',look:(WO_NPC.find(q=>q.id==='fiia')||{}).L,ok:()=>{try{return(S.wo.seen.n_fiia|0)>=2&&!(S.cr&&S.cr.mt&&(S.cr.mt.fin||(S.cr.mt.c|0)>0))}catch(e){return false}},fee:45,draw:3,tag:LL('Fanikerhon puheenjohtaja debytoi DJ:nä: pelkkiä tuttuja biisejä, serkut eturivissä ja tarroja jokaisessa pöydässä.','The fan club president makes her DJ debut: only familiar tracks, cousins in the front row and stickers on every table.')},
 {id:'wo_paavo',n:LL('Pelimanni-Paavo','Fiddler Paavo'),e:'🪗',look:woLook(seeded(7007),{hair:'#d9b24a',shirt:'#c44a2a',hat:'cap',hc:'#2a2530'}),ok:()=>{try{return !!S.wo.hpd.pelimanni}catch(e){return false}},fee:90,draw:4,tag:LL('Haitari, polkka ja epäilyttävän tuttu biitti. Kolme tanssijaa kaatuu ilosta, yksi vain kaatuu.','Accordion, polka and a suspiciously familiar beat. Three dancers fall over from joy, one just falls over.')}]);

// ---------- Saavutukset (k13b_) ----------
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k13b_avanto',e:'🧊',n:LL('Kylmä pää','Cold Head'),d:LL('Sukella avantoon Saundimetsän talvella.','Dive into the ice hole in a Saundimetsä winter.'),t:'s',c:()=>{try{return(S.wo.av|0)>=1}catch(e){return false}}},
 {id:'k13b_avanto3',e:'🥶',n:LL('Jääkuningas','Ice King'),d:LL('Nouse avannosta täydellisellä hetkellä kolme kertaa.','Surface from the ice hole at the perfect moment three times.'),t:'s',c:()=>{try{return(S.wo.avp|0)>=3}catch(e){return false}}},
 {id:'k13b_aurora',e:'🌌',n:LL('Taivaan postikortti','Postcard from the Sky'),d:LL('Ota revontulikuva, jonka arvosana on vähintään 80/100.','Take an aurora photo rated at least 80/100.'),t:'s',c:()=>{try{return(S.wo.au.b|0)>=80}catch(e){return false}}},
 {id:'k13b_ice',e:'🧊',n:LL('Jäidenlukija','Ice Reader'),d:LL('Arvaa jäidenlähtöviikko täsmälleen oikein.','Guess the ice-out week exactly right.'),t:'s',c:()=>{try{return S.wo.iv.res==='exact'}catch(e){return false}}},
 {id:'k13b_storm',e:'🪓',n:LL('Puunkaataja','Tree Feller'),d:LL('Pilko myrskyn kaatama puu halkoiksi.','Chop up a storm-felled tree.'),t:'s',c:()=>{try{return(S.wo.sw|0)>=1}catch(e){return false}}},
 {id:'k13b_snow',e:'⛄',n:LL('Lumityömaa','Snow Works'),d:LL('Tee kolme lumiukkoa tai -enkeliä.','Make three snowmen or snow angels.'),t:'s',c:()=>{try{return(S.wo.snt|0)>=3}catch(e){return false}}},
 {id:'k13b_basket',e:'🧺',n:LL('Täysi kori','Full Basket'),d:LL('Täytä metsäkori viidellä keräyksellä kolmena viikkona.','Fill the forest basket with five finds in three different weeks.'),t:'s',c:()=>{try{return(S.wo.bk.f|0)>=3}catch(e){return false}}},
 {id:'k13b_hum',e:'🎶',n:LL('Kylä hyräilee','The Village Hums'),d:LL('Kuule kyläläisen hyräilevän oman biisisi nimeä.','Hear a villager humming the name of your own track.'),t:'s',c:()=>{try{return(S.wo.hum|0)>=1}catch(e){return false}}},
 {id:'k13b_door',e:'🎤',n:LL('Ovella odotettiin','Waiting at the Door'),d:LL('Tapaa fanit, jotka odottavat kotiovellasi julkaisun jälkeen.','Meet the fans waiting at your door after a release.'),t:'s',c:()=>{try{return(S.wo.dfn|0)>=1}catch(e){return false}}},
 {id:'k13b_requests',e:'🤝',n:LL('Kylän apumies','The Village Helper'),d:LL('Hoida kolme kyläläisen pikku pyyntöä.','Complete three small villager requests.'),t:'s',c:()=>{try{return(S.wo.rq.n|0)>=3}catch(e){return false}}},
 {id:'k13b_secrets',e:'🗝️',n:LL('Metsän kaikki salat','All the Forest\'s Secrets'),d:LL('Löydä kaikki Saundimetsän salapaikat.','Find every secret spot in Saundimetsä.'),t:'s',c:()=>{try{const o=WO_POI.filter(z=>z.t==='once');return o.length>0&&o.every(z=>S.wo.seen[z.id])}catch(e){return false}}},
 {id:'k14b_joro',e:'🍷',n:LL('Polku viikingin pihaan','The Trail to the Viking\'s Yard'),d:LL('Löydä Jörön tila syvältä metsästä.','Find Jörö\'s Homestead deep in the forest.'),t:'s',c:()=>{try{return woJoroFound()}catch(e){return false}}},
 {id:'k14b_pitkospuu',e:'🪵',n:LL('Suon yli','Across the Bog'),d:LL('Kävele pitkospuita pitkin suon ja puron yli.','Walk the boardwalk across the bog and the brook.'),t:'s',c:()=>{try{return(S.wo.jb|0)>=1}catch(e){return false}}},
 {id:'k14b_syva',e:'🌲',n:LL('Syvän metsän salat','Secrets of the Deep Forest'),d:LL('Löydä sammalkivi, lakkasuo ja kolopuu.','Find the mossy boulder, the cloudberry bog and the hollow tree.'),t:'s',c:()=>{try{return['sammal','lakka','kolopuu'].every(k=>S.wo.seen[k])}catch(e){return false}}},
 {id:'k14b_epatikis',e:'💿',n:LL('Epätikiksen jäljillä','On the Trail of Epätikis'),d:LL('Löydä Epätikis-tarra pysäkiltä ja kultalevy Jörön aitasta.','Find the Epätikis sticker at the bus stop and the gold record in Jörö\'s shed.'),t:'s',c:()=>{try{return !!(S.wo.seen.tarra&&S.wo.seen.joro_kulta)}catch(e){return false}}},
 {id:'k14b_piha',e:'🧒',n:LL('Pihaväen kanssa','With the Yard Folk'),d:LL('Juttele Jörön lapsille ja vaimolle pihalla.','Chat with Jörö\'s children and wife in the yard.'),t:'s',c:()=>{try{const s=S.wo.seen;return !!(s.n_joro_lapsi1&&s.n_joro_lapsi2&&s.n_joro_vaimo)}catch(e){return false}}},
 {id:'k13b_bridge',e:'🎨',n:LL('Siltagraffiti','Bridge Graffiti'),d:LL('Kasvata kylän maine niin, että sillalle ilmestyy logosi.','Grow the village status until your logo appears on the bridge.'),t:'s',h:1,c:()=>{try{return woPcHas()&&woTier()>=2}catch(e){return false}}}]);

// ================= Kierros 48: puhelin ja pikamatka =================
// Uusi peli alkaa rikkinäisellä puhelimella: pikamatka (kartta M) toimii vasta, kun on käytetty puhelin (Laitekauppa) ja nettikortti (Siwa).
// Tila S.ph={own:0|1,net:0|1}. Vanhat tallennukset (ei S.ph:ta, ura jo alkanut) saavat molemmat heti, ettei pikamatka katoa kesken pelin.
const WO_PH_P=120,WO_NET_P=15;
function woPh(){if(!S)return{own:1,net:1};if(!S.ph||typeof S.ph!=='object')S.ph={own:1,net:1};return S.ph}
function woPhOk(){const p=woPh();return!!(p.own&&p.net)}
function woPhWhy(){const p=woPh();return!p.own?LL('Puhelin rikki – käytetty puhelin Laitekaupasta','Phone broken – a used phone from the Gear Shop'):LL('Ei nettiä – nettikortti Siwasta','No data – a data card from Siwa')}
on('load',S=>{if(!S||(S.ph&&typeof S.ph==='object'))return;
 if((S.week|0)<=1&&!(S.tracks&&S.tracks.length)){S.ph={own:0,net:0};
  log('',LL('📱 Puhelimesi näyttö on säpäleinä, eikä se enää käynnisty. Laitekaupan Urholla on käytettyjä, ja Siwasta saa nettikortin. Siihen asti kävellään.','📱 Your phone screen is shattered and it no longer turns on. Urho at the Gear Shop has used ones, and Siwa sells data cards. Until then, you walk.'))}
 else S.ph={own:1,net:1}});
function woPhDone(){if(woPhOk())log('good',LL('📱 Puhelin toimii ja netti pelaa! Kartan pikamatka (M) on nyt käytössä.','📱 The phone works and the data flows! Fast travel on the map (M) is now available.'))}
// Laitekaupan rivi (career.js CA_MENU.shop) ja Siwan rivi (siwa.js swFood); näkyvät vain kunnes ostettu
function woPhShopOpt(back){if(woPh().own)return[];return[{t:LL('📱 Käytetty puhelin','📱 Used phone'),sub:WO_PH_P+LL(' € · Urho: "Näyttö ehjä, akku luonteikas." Kartta ja pikamatka (netti: Siwan nettikortti)',' € · Urho: "Screen intact, battery has character." Map and fast travel (data: Siwa\'s data card)'),...dlgCost(WO_PH_P),
 fn:()=>{if(S.money<WO_PH_P||woPh().own)return;S.money-=WO_PH_P;woPh().own=1;log('good',LL('Ostit käytetyn puhelimen. Urho pyyhkii näytön hihaansa: "Edellinen omistaja soitti sillä vain äidilleen."','You bought a used phone. Urho wipes the screen on his sleeve: "The previous owner only used it to call his mum."')+(woPh().net?'':LL(' Nettiä ei vielä ole – Siwasta saa nettikortin.',' No data yet – Siwa sells data cards.')));woPhDone();save();if(back)back()}}]}
function woPhNetOpt(back){if(woPh().net)return[];const own=!!woPh().own;return[{t:LL('📶 Prepaid-nettikortti','📶 Prepaid data card'),sub:own?WO_NET_P+LL(' € · puhelimeen netti, pikamatka käyttöön',' € · data for your phone, fast travel unlocked'):LL('Tarvitset ensin puhelimen (Laitekauppa)','You need a phone first (Gear Shop)'),...dlgCost(WO_NET_P,own?'':LL('Ei puhelinta','No phone')),
 fn:()=>{if(S.money<WO_NET_P||!woPh().own||woPh().net)return;S.money-=WO_NET_P;woPh().net=1;log('good',LL('Riekko raaputtaa nettikortin koodin kolikolla: "Netti loppuu joskus, mutta ei vielä."','Riekko scratches the data card code with a coin: "The data runs out someday, but not yet."'));woPhDone();save();if(back)back()}}]}

// ================= Kierros 49: mihin seuraavaksi? =================
// 🎯-tavoitteen paikka tulee tavoitteen omista tiedoista (meGoalO, js/meta.js). Kohteen, vaihtoehdot ja opasnuolen hoitaa js/opas.js.
// Tavoiterivin "➜ Kävele" -nappi (meta.js) kävelyttää nuolen kohteeseen: woGoalGo(). Paikan emoji tekstissä on vara tavoitteille, jotka eivät kerro paikkaansa.
const WO_GEMO=[['🏠','home'],['🛖','sauna'],['🎪','party'],['🏭','job'],['🍄','forest'],['🍺','bar'],['💿','label'],['🎛','shop'],['🛒','siwa'],['🚌','matka'],['🪶','mohi'],['🎣','lampi']];
function woGoalTxt(){let h='';try{h=meGoal()||''}catch(e){}return String(h).replace(/<[^>]*>/g,'')}
function woGoalEmo(tx){let id='',bi=1e9;for(const [e,k] of WO_GEMO){const i=String(tx).indexOf(e);if(i>=0&&i<bi){bi=i;id=k}}return id}
function woGoalPl(){const t=opTarget();return t&&PLACES.find(p=>p.id===t.id)||null}
function woGoPlace(id){const p=PLACES.find(q=>q.id===id);if(!p||!S)return false;if(String(screen)!=='world'){try{setScreen('world')}catch(e){return false}}
 if(woMg)return false;wp.tries=0;woAuto=null;return woGo(p.x,woDoor(p),p.id)}
function woGoalGo(){return opGo()}

// ---------- K51: kylä kasvoi 3400×2400:aan. Vanha alue (≤2600×1800) on ennallaan; uudet polut, asema, rata, pellot, näköalakallio, mökki ja metsä. ----------
const WO_K51={rail:2300,st:{x:1220,y:2160,sc:1.3},fields:[[1520,1880,1900,2120],[640,1900,1020,2150]],look:{x:3070,y:790},cot:{x:3160,y:1860,sc:1.2}};
WO_PATHS.push([18,1400,900,1470,1250,1450,1650,1330,1950,1310,2100,1310,2250], // Asematie: päätieltä etelään kylän asemalle
 [10,2340,300,2600,380,2850,520,3050,760], // koillisen polun jatke näköalakalliolle
 [10,2400,1668,2700,1720,2950,1800,3110,1930], // Jörön pihalta itään kesämökille
 [12,1460,1980,1520,2000],[12,1290,2010,1180,2020,1020,2030]); // pelloille
const WO_K51P=WO_PATHS.slice(-5);
WO_POI.push({id:'k51_asema',t:'act',x:1196,y:2262,r:40,n:LL('Käkiahon asema','Käkiaho station'),go:()=>woK51Station()},
 {id:'k51_kallio',t:'wk',x:WO_K51.look.x,y:WO_K51.look.y+30,r:42,n:LL('Näköalakallio','Lookout rock'),ti:LL('⛰️ Näköalakallio','⛰️ Lookout Rock'),
  tx:LL('Kallion laelta näkee koko kylän: savupiiput, järven, bilealueen valot ja kaukana junaradan. Tuuli tuo mukanaan kuusen ja kaukaisen bassorummun.','From the top of the rock you see the whole village: chimneys, the lake, the party lights and the railway far away. The wind carries spruce and a distant kick drum.'),
  tx2:LL('Kävit jo kalliolla tällä viikolla. Maisema pysyy, tule ensi viikolla uudestaan.','You already climbed the rock this week. The view will wait for next week.'),bt:LL('Istu ja katsele','Sit and look'),sub:LL('+6 inspiraatiota (kerran viikossa)','+6 inspiration (once a week)'),
  fn:()=>{S.insp=cl(S.insp+6);log('good',LL('Näköalakalliolla kylä näytti pieneltä ja biisi isolta. +6 inspiraatiota.','On the lookout rock the village looked small and the track looked big. +6 inspiration.'))}},
 {id:'k51_mokki',t:'wk',x:WO_K51.cot.x-60,y:WO_K51.cot.y+40,r:44,n:LL('Kesämökki','Summer cottage'),ti:LL('🏡 Kesämökki','🏡 Summer Cottage'),
  tx:LL('Metsän reunassa on vanha mökki, jonka kuistilla on keinutuoli ja kahvipannu. Ovessa lukee: "Lepää, mutta tiskaa jälkesi."','At the forest edge stands an old cottage with a rocking chair and a coffee pot on the porch. The door says: "Rest, but wash your dishes."'),
  tx2:LL('Lepäsit jo kuistilla tällä viikolla. Keinutuoli narisee tyytyväisenä.','You already rested on the porch this week. The rocking chair creaks contentedly.'),bt:LL('Lepää kuistilla','Rest on the porch'),sub:LL('+10 energiaa (kerran viikossa)','+10 energy (once a week)'),
  fn:()=>{S.energy=cl(S.energy+10);log('good',LL('Keinutuoli, kahvi ja hiljaisuus. +10 energiaa.','Rocking chair, coffee and silence. +10 energy.'))}});
// K92: kun kaupungit ovat kiinni, rata etelään on poikki ja asemalta lähtee vain festaribussi
function woK92Station(){openDlg({title:'🚉 '+LL('Käkiahon asema','Käkiaho Station'),text:LL('Kyltissä lukee KÄKIAHO, ja joku on piirtänyt O-kirjaimen sisään käen. Penkillä istuu mummo, joka tietää jokaisen junan myöhästymisen minuutilleen.<br><br>"Rata on poikki", mummo sanoo. "Kiskobussi käy seuraavalla pysäkillä ja tulee sieltä vähän nolona takaisin. Stadin juna on nyt kolme kuukautta ja neljä minuuttia myöhässä."','The sign says KÄKIAHO, and someone has drawn a cuckoo inside the O. On the bench sits a granny who knows every train\'s delay to the minute.<br><br>"The line is cut off," she says. "The railbus goes to the next stop and comes back looking a bit embarrassed. The train to Stadi is now three months and four minutes late."')+kpAstraLista(),opts:[kpAstraBusOpt(),...(kpAstraAuki('py')?[]:[{t:'🌲 '+LL('Miten Astran lavoille pääsee?','How do you get on stage at Astra?'),fn:()=>kpAstraPuute()}]),CLOSE]})}
function woK51Station(){if(!kpAuki())return woK92Station();const open=typeof kpOpen==='function'&&kpOpen();
 openDlg({title:'🚉 '+LL('Käkiahon asema','Käkiaho Station'),text:LL('Pieni puinen asema radan varressa. Kyltissä lukee KÄKIAHO, ja joku on piirtänyt O-kirjaimen sisään käen. Penkillä istuu mummo, joka tietää jokaisen junan myöhästymisen minuutilleen.','A small wooden station by the tracks. The sign says KÄKIAHO, and someone has drawn a cuckoo inside the O. On the bench sits a granny who knows every train\'s delay to the minute.')+
  (open?'':'<br><br>'+LL('<i>"Stadiin? Mitäs sinä siellä tekisit, kun ei ole tuttuja." Mene ensin matkatoimiston kautta tutustumaan Kallion kommuuniin.</i>','<i>"To Stadi? What would you do there with no friends?" First visit the Kallio commune through the travel agency.</i>')),
  opts:[{t:'🚆 '+LL('Juna Stadiin','Train to Stadi'),sub:open?LL('20 € · Rautatieasema','€20 · Central Station'):LL('Ei vielä tuttuja Stadissa','No friends in Stadi yet'),...dlgCost(20,open?'':LL('Ei vielä tuttuja Stadissa','No friends in Stadi yet')),
   fn:()=>{if(!open||S.money<20)return;S.money-=20;log('',LL('🚆 Juna lähtee Käkiahon asemalta. Mummo vilkuttaa.','🚆 The train leaves Käkiaho station. Granny waves.'));kpGo('stadi','rautatieasema')}},CLOSE]})}
(function(){const set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=v},T=(x,y)=>WO_G[((y/20)|0)*WO_GW+((x/20)|0)],r=seeded(5101),K=WO_K51;
 const rmTree=o=>{const k=WO_STAT.indexOf(o);if(k>=0)WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);const q2=WO_SQT2.indexOf(o);if(q2>=0)WO_SQT2.splice(q2,1);if(T(o.x,o.y)===2)set(o.x,o.y,0)};
 const nearP=(x,y,m)=>WO_K51P.some(p=>woLineD(x,y,p,1)<p[0]/2+m);
 // 1) vanhat puut uusien polkujen tieltä; vanhan reunan tiheää seinää harvennetaan, ettei uusi alue jää muurin taakse
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'&&o.dr!=='woDrFt')continue;const edge=o.x>WO_W1-130||o.y>WO_H1-130;if(nearP(o.x,o.y,22)||(edge&&r()<.55))rmTree(o)}
 // 2) maasto: polut, pellot (4), rata (este)
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<WO_GW;gx++){const x=gx*20+10,y=gy*20+10,i=gy*WO_GW+gx,t=WO_G[i];
  if(Math.abs(y-K.rail)<22){WO_G[i]=2;continue}
  if(x>=WO_W1||y>=WO_H1){if(K.fields.some(f=>x>f[0]&&x<f[2]&&y>f[1]&&y<f[3]))WO_G[i]=4}
  if((t===0||t===3||t===5)&&WO_K51P.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))WO_G[i]=t===5?6:1} // puron yli lankkusilta
 // 3) asema ja mökki: esteet ja piirto-oliot
 for(const e of[Object.assign({im:'masala_juna_asema',a:66},K.st),Object.assign({im:'pispala_puutalo_1',a:48},K.cot)]){for(let y=e.y-e.a;y<=e.y+e.a;y+=10)for(let x=e.x-e.a;x<=e.x+e.a;x+=10)set(x,y,2);
  WO_STAT.push(/** @type {any} */({x:e.x,y:e.y+e.a,im:e.im,sc:e.sc}))}
 // 4) uuden alueen puut (siemen 5101): reunoilla tiheämpi seinä
 const clr=[[K.st.x,K.st.y,200],[K.cot.x,K.cot.y,140],[K.look.x,K.look.y,110],[1196,2262,60]];
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<WO_GW;gx++){const x=gx*20+10,y=gy*20+10;if(x<WO_W1&&y<WO_H1)continue;const i=gy*WO_GW+gx;
  const d=x<50||y<50||x>WO_W-50||y>WO_H-50?.62:x<110||x>WO_W-110||y>WO_H-110?.4:y>K.rail-60&&y<K.rail+60?0:.27;
  if(WO_G[i]||r()>=d||nearP(x,y,20)||clr.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2])||K.fields.some(f=>x>f[0]-24&&x<f[2]+24&&y>f[1]-24&&y<f[3]+24))continue;
  const q=r(),pk=r();let k,ft=null;if(pk<.42){ft=q<.45?'pine':q<.85?'tall':'big';k=ft==='pine'?(q<.2?0:1):2}else k=q<.5?1:q<.78?0:q<.9?3:2;
  WO_G[i]=2;const tr={x:x+(r()-.5)*8,y:y+2+(r()-.5)*8,k,dr:ft?'woDrFt':'woDrTree'};if(ft)tr.ft=ft;WO_STAT.push(/** @type {any} */(tr))}
 // 5) kerättäviä uudelle alueelle (lisätään loppuun: vanhat indeksit ennallaan)
 for(let n=0;n<3000&&WO_PKP.length<78;n++){const x=40+r()*(WO_W-80),y=40+r()*(WO_H-80);if(x<WO_W1&&y<WO_H1)continue;const gx=(x/20)|0,gy=(y/20)|0;
  if(WO_G[gy*WO_GW+gx]||x>WO_W-120||y>WO_H-160||WO_PKP.some(p=>Math.hypot(p.x-x,p.y-y)<70))continue;WO_PKP.push({i:WO_PKP.length,x:gx*20+10,y:gy*20+10})}})();

// K52: Siwa lähemmäs päätietä (oikealla), ja sen tie haarautuu päätieltä Siwan oikealta puolelta oven eteen (ennen tie tuli takaa rakennuksen läpi).
(function(){const p=PLACES.find(q=>q.id==='siwa');if(!p||p.x!==580||p.y!==530)return;const NY=492,dy=NY-p.y,
 set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=v};
 for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20)set(x+10,y+10,0);
 const st=WO_PATHS.find(q=>q.length===5&&q[1]===580&&q[2]===430&&q[4]===562);
 if(st){for(let y=440;y<=570;y+=20)if(woT(580,y)===1)set(580,y,0);st.splice(0,st.length,18,640,430,640,524,606,524)} // vanha pätkä korvataan uudella (sama olio: vanhat puut ennallaan)
 const e=WO_STAT.find(o=>o.p===p);p.y=NY;if(e)e.y+=dy;
 WO_PROPS.forEach(o=>{if(Math.abs(o.x-580)<60&&o.y>=550&&o.y<=570){o.y+=dy;if(o.x>620)o.x=532}}); // lyhdyt oven pieleen, laatikko vasemmalle
 for(let y=NY-20;y<NY+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20)set(x+10,y+10,2);
 const s=st;if(s)for(let i=1;i+3<s.length;i+=2){const L=Math.hypot(s[i+2]-s[i],s[i+3]-s[i+1]);for(let d=0;d<=L;d+=10){const x=s[i]+(s[i+2]-s[i])*d/L,y=s[i+1]+(s[i+3]-s[i+1])*d/L;if(woT(x,y)!==2)set(x,y,1)}}})();
// ---------- K67: metsäalueet (Kelokangas, Kalliometsä, Kuusikorpi, Koivikko, Rimpisuo) ja Kummakivi ----------
// Kummakivi on oikea siirtolohkare (Ruokolahti): 7 m, kalliokupolin päällä pienen kosketuspinnan varassa, ei liiku käsin. Pelissä se on Käkiahon Kalliometsässä.
const WO_K67Z=[
 {id:'kelo',r:[2000,0,3400,330],n:'Kelokangas'/*nimi*/,e:'🪵',d:LL('Hopeiset kelot seisovat kankaalla kuin vanhat kaiutintornit.','Silver dead pines stand on the heath like old speaker towers.')},
 {id:'kallio',r:[2380,330,3400,1000],n:'Kalliometsä'/*nimi*/,e:'🪨',d:LL('Sammaleisia kallioita ja jääkauden jättämiä lohkareita.','Mossy bedrock and boulders left by the ice age.')},
 {id:'korpi',r:[2620,1000,3400,1700],n:'Kuusikorpi'/*nimi*/,e:'🌲',d:LL('Tiheä, kostea ja hiljainen. Kuuset kuuntelevat.','Dense, damp and quiet. The spruces are listening.')},
 {id:'koivu',r:[0,1180,560,1800],n:'Koivikko'/*nimi*/,e:'🌳',d:LL('Valkoiset rungot rytmittävät metsää kuin tahtiviivat.','White trunks give the forest a rhythm like bar lines.')},
 {id:'suo',r:[0,1800,640,2400],n:'Rimpisuo'/*nimi*/,e:'🌾',d:LL('Pitkospuut, suonsilmäkkeet ja mutaa, joka muistaa kaiken.','Duckboards, bog pools and mud that remembers everything.')}];
const WO_K67S={x:2770,y:650,a:40,d:20}; // Kummakivi: keskipiste, esteen säde, piirtojärjestyksen siirto
const WO_K67T=[[8,2590,372,2640,290,2700,200],[8,2862,540,2838,604],[8,110,880,100,1100,200,1300,280,1440],[8,1020,2034,1045,2100,1030,2190,700,2205,450,2140,320,2090],[8,2700,1720,2850,1550,2950,1400,3000,1360]]; // polut alueille (lisätään WO_PATHSin loppuun)
function woK67Zone(x,y){for(const z of WO_K67Z)if(x>=z.r[0]&&x<z.r[2]&&y>=z.r[1]&&y<z.r[3])return z;return null}
function woK67Moon(){return wkN()%4===0} // täysikuu joka neljäs viikko (uusi peli: ensimmäinen uutenavuotena)
function woK67Kk(){const o=woS();if(!o.kk||typeof o.kk!=='object')o.kk={n:0,w:0,wn:0};return o.kk}
WO_REC.kummakivi={n:LL('Kummakiven humina','Hum of Kummakivi'),d:LL('Kun painat mikrofonin kiveä vasten, kuuluu matala humina, kuin jättiläinen hyräilisi unissaan. Tai sitten se on tuuli kiven alla. Kumpikin kelpaa subbassoksi.','When you press the microphone against the stone you hear a low hum, as if a giant were humming in its sleep. Or it is the wind under the stone. Either way it makes fine sub bass.')};
const WO_K67P=[LL('Puskit koko painollasi. Kivi ei hievahtanut. Jossain kaukana joku naurahti – tai se oli korppi.','You pushed with all your weight. The stone did not budge. Somewhere far away someone chuckled – or it was a raven.'),
 LL('Laitoit olkapään kiveä vasten ja työnsit. Hetken tuntui, että kivi työnsi takaisin.','You put your shoulder against the stone and pushed. For a moment it felt like the stone pushed back.'),
 LL('Kokeilit potkaista. Kummakivi 1, varvas 0.','You tried a kick. Kummakivi 1, toe 0.'),
 LL('Työnsit tahdissa, sataneljäkymmentäviisi iskua minuutissa. Kivi ei liikkunut, mutta groove oli hyvä.','You pushed in time, a hundred and forty-five beats per minute. The stone did not move, but the groove was good.'),
 LL('Hetken tuntui, että kivi keinahti. Se olit sinä, joka keinahti.','For a moment the stone seemed to rock. It was you who rocked.'),
 LL('Luit kyltin uudestaan: ÄLÄ TYÖNNÄ. Joku on lisännyt alle lyijykynällä: ”ei se kuitenkaan liiku”.','You read the sign again: DO NOT PUSH. Someone has added underneath in pencil: “it won\'t move anyway”.'),
 LL('Ohikulkeva marjastaja pysähtyi katsomaan. ”Mun ukki yritti traktorilla vuonna kuuskytkaks. Traktori liikkui.”','A passing berry picker stopped to watch. “My grandpa tried with a tractor in sixty-two. The tractor moved.”'),
 LL('Työnsit selkä edellä, jalat kalliota vasten. Kivi pysyi. Kallio pysyi. Sinä liu\'uit sammaleelle.','You braced your back against it and pushed, feet against the bedrock. The stone stayed. The bedrock stayed. You slid onto the moss.'),
 LL('Kivi on seissyt tässä jääkaudesta asti. Se ei aio lähteä sinun takiasi, mutta se arvostaa yritystä.','The stone has stood here since the ice age. It is not leaving for you, but it appreciates the effort.'),
 LL('Kymmenes yritys. Kivi ei liiku, mutta sinä et luovuta. Siinä on koko suomisaundin henki.','The tenth attempt. The stone does not move, but you do not give up. That is the whole spirit of suomisaundi.'),
 LL('Painoit korvan kiveä vasten ennen työntöä. Sisältä kuului matala humina, kuin kivi olisi hyräillyt.','You pressed your ear to the stone before pushing. A low hum came from inside, as if the stone were humming.'),
 LL('Kuvittelit, että kivi on levy-yhtiön sopimus, ja työnsit. Ei liikkunut sekään.','You imagined the stone was a record contract and pushed. That did not move either.')];
function woK67KkDlg(){const k=woK67Kk(),w=woWk(),o=woS(),moon=woK67Moon()&&woNight()>.35;o.seen.k67_kk=1;
 openDlg({title:'🪨 Kummakivi'/*nimi*/,text:LL('Seitsemän metriä korkea siirtolohkare istuu kalliokupolin päällä niin pienen kosketuspinnan varassa, että sen alle mahtuisi käsi. Jääkausi jätti sen tähän – tai sitten jättiläiset kantoivat sen ja unohtivat, niin kuin kylän vanhat sanovat. Vieressä on käsin maalattu kyltti: <b>ÄLÄ TYÖNNÄ.</b>','A seven-metre glacial boulder balances on a dome of bedrock on such a small contact point that you could fit a hand under it. The ice age left it here – or giants carried it and forgot it, as the village elders say. Next to it stands a hand-painted sign: <b>DO NOT PUSH.</b>')+
  (k.n?LL('<br><br>Olet työntänyt kiveä '+(k.n===1?'kerran':k.n+' kertaa')+((k.wn|0)>1?' '+(k.wn|0)+' eri viikkona':'')+'. Se ei ole liikkunut.','<br><br>You have pushed the stone '+(k.n===1?'once':k.n+' times')+((k.wn|0)>1?' across '+(k.wn|0)+' different weeks':'')+'. It has not moved.'):'')+
  (moon?LL('<br><br><i>Täysikuu. Kiven ympärillä leijuu pieniä vihreitä valoja.</i>','<br><br><i>Full moon. Small green lights float around the stone.</i>'):''),
  opts:[{t:LL('Työnnä kiveä','Push the stone'),sub:k.w===S.week?LL('Tällä viikolla jo yritetty – mutta yritä vain','Already tried this week – but go ahead'):LL('Ei se liiku. Mutta entä jos? (+2 inspiraatiota kerran viikossa)','It will not move. But what if? (+2 inspiration once a week)'),fn:woK67Push},
   {t:LL('Istu kiven varjossa','Sit in the stone\'s shade'),sub:w.k67_ist?LL('Istuit jo tällä viikolla','You already sat here this week'):LL('+8 energiaa, −4 uupumusta (kerran viikossa)','+8 energy, −4 exhaustion (once a week)'),dis:!!w.k67_ist,
    fn:()=>{const w2=woWk();if(w2.k67_ist)return;w2.k67_ist=1;S.energy=cl(S.energy+8);S.stress=Math.max(0,(S.stress||0)-4);log('good',LL('Istuit Kummakiven varjossa. Kivi on ollut tässä kymmenentuhatta vuotta, eikä sillä ole kiire minnekään. Ei sinullakaan. +8 energiaa.','You sat in the shade of Kummakivi. The stone has been here for ten thousand years and is in no hurry. Neither are you. +8 energy.'));save()}},CLOSE]})}
function woK67Push(){const k=woK67Kk();k.n=(k.n|0)+1;let first=false;if(k.w!==S.week){k.w=S.week;k.wn=(k.wn|0)+1;first=true;S.insp=cl(S.insp+2)}
 woSfx('click',.6);if(first&&k.wn===10)woToast(LL('🪨 Kymmenen viikkoa, nolla senttiä!','🪨 Ten weeks, zero centimetres!'));
 openDlg({title:'🪨 Kummakivi'/*nimi*/,text:(k.n<=WO_K67P.length?WO_K67P[k.n-1]:rnd(WO_K67P))+(first?LL('<br><br><small>+2 inspiraatiota sinnikkyydestä.</small>','<br><br><small>+2 inspiration for persistence.</small>'):''),
  opts:[{t:LL('Työnnä uudestaan','Push again'),fn:woK67Push},{t:LL('Takaisin','Back'),fn:woK67KkDlg},CLOSE]});save()}
const WO_K67SEAS=()=>woSeason();
WO_POI.push({id:'k67_kk',t:'act',x:2838,y:618,r:44,n:'Kummakivi'/*nimi*/,go:()=>woK67KkDlg(),.../** @type {any} */({done:w=>w.k67_ist&&woK67Kk().w===S.week})},
 {id:'kummakivi',t:'rec',x:2712,y:712,r:34,n:LL('Kuuntele kiveä','Listen to the stone'),rec:()=>'kummakivi',no:''},
 {id:'k67_valot',t:'once',on:()=>woK67Moon()&&woNight()>.35,x:2770,y:730,r:40,n:LL('Seuraa valoja','Follow the lights'),ti:LL('✨ Menninkäisten valot','✨ Menninkäinen Lights'),
  tx:LL('Täysikuun valossa kiven ympärillä leijuu pieniä vihreitä valoja. Kun seuraat niitä, ne kiertävät kiven kolmesti ja pysähtyvät sen alle, kapeaan rakoon. Raosta kuuluu kuiskaus: ”Jättiläinen oli matkalla bileisiin ja kantoi tätä kaiuttimenaan. Sitten tuli aamu, eivätkä jättiläiset kestä aamua.”','In the light of the full moon small green lights float around the stone. When you follow them, they circle the stone three times and stop under it, in a narrow gap. A whisper comes from the gap: “A giant was on its way to a party and carried this as its speaker. Then morning came, and giants can\'t stand mornings.”'),
  tx2:LL('Kiven alla on vain sammalta. Valot palaavat joka täysikuu, mutta tarinansa ne kertovat vain kerran.','There is only moss under the stone. The lights return every full moon, but they tell their story only once.'),
  bt:LL('Kuuntele kuiskausta','Listen to the whisper'),sub:LL('+10 inspiraatiota (kerran)','+10 inspiration (once)'),
  fn:()=>{S.insp=cl(S.insp+10);log('good',LL('Valot sammuivat yksi kerrallaan, kuin joku olisi vetänyt faderin alas. +10 inspiraatiota.','The lights went out one by one, as if someone pulled a fader down. +10 inspiration.'))}},
 {id:'k67_kelo',t:'wk',x:2700,y:200,r:42,n:LL('Kuuntele keloja','Listen to the dead pines'),ti:'🪵 Kelokangas'/*nimi*/,
  tx:LL('Hopeanharmaat kelot seisovat kankaalla kuin vanhat kaiutintornit. Tuuli taivuttaa niitä, ja jokainen narisee eri sävelessä. Kuulostaa modulaarisyntikalta, jonka joku jätti päälle sadaksi vuodeksi.','Silver-grey dead pines stand on the heath like old speaker towers. The wind bends them and each creaks in a different pitch. It sounds like a modular synth someone left running for a hundred years.'),
  tx2:LL('Kuuntelit jo kelojen narinaa tällä viikolla. Ne jatkavat ilman sinua.','You already listened to the creaking pines this week. They carry on without you.'),bt:LL('Kuuntele','Listen'),sub:LL('+5 inspiraatiota (kerran viikossa)','+5 inspiration (once a week)'),
  fn:()=>{S.insp=cl(S.insp+5);log('good',LL('Kelokankaan narina jäi päähän soimaan. +5 inspiraatiota.','The creaking of Kelokangas stuck in your head. +5 inspiration.'))}},
 {id:'k67_korpi',t:'wk',x:3000,y:1360,r:44,n:LL('Ole hetki hiljaa','Be quiet for a moment'),ti:'🌲 Kuusikorpi'/*nimi*/,
  tx:LL('Korvessa on niin hiljaista, että kuulet oman sydämesi. Kuusikymmentäkaksi iskua minuutissa – hyvä downtempo-tempo. Sammal upottaa askeleet, ja jossain tippuu vesi.','The spruce swamp is so quiet you can hear your own heart. Sixty-two beats per minute – a good downtempo pace. The moss swallows your steps, and somewhere water drips.'),
  tx2:LL('Olit jo hiljaa korvessa tällä viikolla. Kuuset muistavat sinut.','You were already quiet in the spruce swamp this week. The spruces remember you.'),bt:LL('Ole hiljaa','Be quiet'),sub:LL('−6 uupumusta, +3 inspiraatiota (kerran viikossa)','−6 exhaustion, +3 inspiration (once a week)'),
  fn:()=>{S.stress=Math.max(0,(S.stress||0)-6);S.insp=cl(S.insp+3);log('good',LL('Korven hiljaisuus imi päästä kaiken melun. −6 uupumusta, +3 inspiraatiota.','The silence of the spruce swamp soaked up all the noise in your head. −6 exhaustion, +3 inspiration.'))}},
 {id:'k67_koivu',t:'wk',x:280,y:1450,r:44,n:'Koivikko'/*nimi*/,ti:'🌳 Koivikko'/*nimi*/,
  get tx(){return WO_K67SEAS()===0?LL('Koivuista valuu mahlaa. Joku on kiinnittänyt puuhun letkun ja pullon sekä lapun: ”Ota, mutta jätä puulle.”','Sap is running from the birches. Someone has fixed a tube and a bottle to a tree with a note: “Take some, but leave some for the tree.”'):LL('Koivujen lehdet kahisevat kuin vinyylin rätinä. Valkoiset rungot rytmittävät metsää kuin tahtiviivat nuottipaperilla.','The birch leaves rustle like vinyl crackle. The white trunks give the forest a rhythm like bar lines on sheet music.')},
  tx2:LL('Kävit jo koivikossa tällä viikolla.','You already visited Koivikko this week.'),
  get bt(){return WO_K67SEAS()===0?LL('Juo mahlaa','Drink sap'):LL('Kuuntele kahinaa','Listen to the rustle')},get sub(){return WO_K67SEAS()===0?LL('+8 energiaa (kerran viikossa)','+8 energy (once a week)'):LL('+4 inspiraatiota (kerran viikossa)','+4 inspiration (once a week)')},
  fn:()=>{if(WO_K67SEAS()===0){S.energy=cl(S.energy+8);log('good',LL('Mahla maistui keväältä ja vähän puulta. +8 energiaa.','The sap tasted of spring with a faint hint of wood. +8 energy.'))}else{S.insp=cl(S.insp+4);log('good',LL('Koivikon kahina antoi hihatille uuden idean. +4 inspiraatiota.','The rustle of Koivikko gave you a new hi-hat idea. +4 inspiration.'))}}},
 {id:'k67_syntikka',t:'once',x:320,y:2090,r:42,n:LL('Suonsilmäke','Bog pool'),ti:LL('🎹 Uponnut syntikka','🎹 The Sunken Synth'),
  tx:LL('Rimpisuon silmäkkeestä pistää esiin musta muovinen kulma. Vedät sen ylös: vanha analogisyntikka, täynnä mutaa, ja yksi kosketin on jumissa. Kotona se yllättäen toimii – ja soi kuin suo.','A black plastic corner sticks out of a pool in Rimpisuo. You pull it up: an old analogue synth, full of mud, with one key stuck. At home it surprisingly works – and sounds like a bog.'),
  tx2:LL('Silmäke on tyyni. Syntikka on nyt sinun, ja jumissa oleva kosketin on sen paras ominaisuus.','The pool is calm. The synth is yours now, and the stuck key is its best feature.'),
  bt:LL('Vedä se ylös','Pull it up'),sub:LL('+12 inspiraatiota (kerran)','+12 inspiration (once)'),
  fn:()=>{S.insp=cl(S.insp+12);log('good',LL('Löysit suosta syntikan. Jumissa oleva kosketin soittaa nyt jokaisessa biisissäsi vähän. +12 inspiraatiota.','You found a synth in the bog. The stuck key now sneaks into every track you make. +12 inspiration.'))}});
// maasto: polut, puiden harvennus, Kummakivi esteeksi, kelot ja koivut alueille
(function(){const GW=WO_GW,K=WO_K67S,set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*GW+((x/20)|0)]=v},T=(x,y)=>WO_G[((y/20)|0)*GW+((x/20)|0)];
 const rmTree=o=>{const k=WO_STAT.indexOf(o);if(k>=0)WO_STAT.splice(k,1);for(const L of[WO_SQT,WO_SQT2]){const q=L.indexOf(o);if(q>=0)L.splice(q,1)}if(T(o.x,o.y)===2)set(o.x,o.y,0)};
 const near=(x,y,m)=>WO_K67T.some(p=>woLineD(x,y,p,1)<p[0]/2+m),clr=[[K.x,K.y,112],[2700,200,50],[3000,1360,58],[280,1450,50],[320,2090,58]];
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!=='woDrTree'&&o.dr!=='woDrFt')continue;
  if(near(o.x,o.y,14)||clr.some(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<c[2])){rmTree(o);continue}
  const z=woK67Zone(o.x,o.y),h=woHash(o.x+7,o.y+3);if(z&&z.id==='suo'&&h<.6&&o.x>60&&o.y<WO_H-60){rmTree(o);continue} // suo on avoimempi
  if(z&&z.id==='kelo'&&h<.45)o.kelo=1;else if(z&&z.id==='koivu'&&h<.7)o.koivu=1}
 WO_PATHS.push(...WO_K67T);
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*20+10,y=gy*20+10,i=gy*GW+gx,t=WO_G[i];
  if((t===0||t===3||t===5)&&WO_K67T.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))WO_G[i]=t===5?6:1}
 for(let y=K.y-K.a;y<=K.y+K.a;y+=10)for(let x=K.x-K.a;x<=K.x+K.a;x+=10)if(Math.hypot(x-K.x,y-K.y)<=K.a)set(x,y,2);
 WO_STAT.push(/** @type {any} */({x:K.x+K.d,y:K.y+K.d,dr:'woK67Stone'}))})();
// alueelle astuminen: nimi ilmoituksena, ensimmäinen käynti +2 inspiraatiota
let woK67Last=null;
on('frame',()=>{if(SCREENS[screen]!==SCREENS.world||!S||woMg)return;const z=woK67Zone(wp.x,wp.y),id=z?z.id:null;if(id===woK67Last)return;woK67Last=id;if(!z)return;
 const o=woS();woToast(z.e+' '+z.n);if(!o.seen['z_'+z.id]){o.seen['z_'+z.id]=1;S.insp=cl(S.insp+2);log('',LL('Uusi metsäalue: '+z.n+'. ','New forest area: '+z.n+'. ')+z.d+LL(' +2 inspiraatiota.',' +2 inspiration.'));save()}});
if(typeof jReg==='function')jReg(()=>{const a=[];if(!S||!S.wo)return a;const o=woS(),k=o.kk||{},nz=WO_K67Z.filter(z=>o.seen['z_'+z.id]).length;
 if(!o.seen.k67_kk)a.push({id:'k67_kk',g:'maailma',e:'🪨',t:LL('Kivi, joka ei liiku','The stone that will not move'),d:LL('Kylällä puhutaan Kalliometsän jättiläiskivestä, jonka viereen joku on pystyttänyt kyltin ÄLÄ TYÖNNÄ. Polku lähtee näköalakallion tieltä.','The village talks about a giant stone in Kalliometsä with a sign next to it: DO NOT PUSH. A trail leaves from the lookout rock road.'),s:'rumor',p:2});
 else if((k.wn|0)<10)a.push({id:'k67_kk',g:'maailma',e:'🪨',t:'Kummakivi'/*nimi*/,d:LL('Työnnä kiveä kymmenenä eri viikkona. Ei se liiku, mutta joku pitää kirjaa.','Push the stone in ten different weeks. It will not move, but someone is keeping count.'),s:'open',p:2,loc:'k67_kk',n:[k.wn|0,10]});
 if(nz<WO_K67Z.length)a.push({id:'k67_z',g:'maailma',e:'🧭',t:LL('Metsäalueet','Forest areas'),d:LL('Saundimetsässä on viisi omanlaistaan metsää: '+WO_K67Z.map(z=>o.seen['z_'+z.id]?z.n:'???').join(', ')+'.','Saundimetsä has five distinct forests: '+WO_K67Z.map(z=>o.seen['z_'+z.id]?z.n:'???').join(', ')+'.'),s:'open',p:1,n:[nz,WO_K67Z.length]});
 return a});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k67_kivi',e:'🪨',n:LL('Ei hievahda','Not Budging'),d:LL('Työnnä Kummakiveä kymmenenä eri viikkona.','Push Kummakivi in ten different weeks.'),t:'s',c:()=>{try{return(S.wo.kk.wn|0)>=10}catch(e){return false}}},
 {id:'k67_alueet',e:'🧭',n:LL('Metsänkävijä','Forest Walker'),d:LL('Käy kaikilla viidellä metsäalueella.','Visit all five forest areas.'),t:'s',c:()=>{try{return WO_K67Z.every(z=>S.wo.seen['z_'+z.id])}catch(e){return false}}}]);

// ---------- K68: kyläläisten tehtäväketjut (3 vaihetta × 9 hahmoa), uudet viikkotapahtumat ja ura muistissa ----------
// S.wo.qc[npc] = {s: valmiit vaiheet 0–3, on: 1 jos vaihe otettu vastaan, b: lähtöarvo, w: vastaanottoviikko, cw: viimeisin valmistumisviikko}
const woK68Rc=()=>woNR(),woK68Tr=()=>woNT(),woK68Bk=()=>(S.wo&&S.wo.bk&&S.wo.bk.n)|0,woK68Zc=id=>(S.wo&&S.wo.zc&&S.wo.zc[id])|0;
// vaihe: {n otsikko, o tarjous, g tavoite, b lähtöarvo(), ok(b), p(b) edistymä, d valmis-teksti, r palkinto lyhyesti, fn palkinto} tai {now:1, opts()} = tehdään heti tarjouksesta
const WO_K68Q={
 mummo:[
  {n:LL('Metsän äänet Kertulle','Forest sounds for Kerttu'),o:LL('”Ukko-vainaa kuunteli aina metsää kuistilla. Äänitä sinä minulle kaksi uutta metsän ääntä, niin kuuntelen niitä hänen tuolissaan.”','“My late husband always listened to the forest on the porch. Record two new forest sounds for me, and I\'ll listen to them in his chair.”'),
   g:LL('Äänitä 2 uutta kenttä-äänitystä','Record 2 new field recordings'),b:woK68Rc,ok:b=>woK68Rc()>=b+2,p:b=>Math.min(2,woK68Rc()-b)+'/2',
   d:LL('Kerttu kuunteli nauhat silmät kiinni. ”Ihan kuin hän olisi taas tässä.” Hän työnsi käteesi setelin ja kaksi pullaa.','Kerttu listened to the tapes with her eyes closed. “It\'s as if he were here again.” She pressed a banknote and two buns into your hand.'),r:LL('+8 € · +6 energiaa','+8 € · +6 energy'),fn:()=>{S.money+=8;S.energy=cl(S.energy+6)}},
  {n:LL('Humppaa ja jumputusta','Humppa and thumping'),o:LL('”Minun nuoruudessani tanssittiin humppaa. Tee uusi biisi, niin soitan sen eläkeläisten kerhossa. Kyllä ne kestää.”','“In my youth we danced humppa. Make a new track and I\'ll play it at the pensioners\' club. They can take it.”'),
   pk:1,g:LL('Tee uusi biisi','Make a new track'),b:woK68Tr,ok:b=>woK68Tr()>b,p:b=>Math.min(1,woK68Tr()-b)+'/1',
   d:LL('Eläkeläisten kerho tanssi biisiisi letkajenkkaa. Kaksi lonkkaa kesti, yksi ei, mutta sekin oli kuulemma sen arvoista.','The pensioners\' club danced a conga line to your track. Two hips held up, one gave out, but even that was worth it, they say.'),r:LL('+8 fania','+8 fans'),fn:()=>{S.fans+=8}},
  {n:LL('Vanha tanssilava','The old dance pavilion'),o:LL('”Koivikossa oli ennen tanssilava. Siellä minä tapasin ukon. Käy katsomassa, onko siitä mitään jäljellä.”','“There used to be a dance pavilion in Koivikko. That\'s where I met my husband. Go and see if anything is left of it.”'),
   pk:1,g:LL('Käy Koivikossa','Visit Koivikko'),b:()=>woK68Zc('koivu'),ok:b=>woK68Zc('koivu')>b,p:()=>'',
   d:LL('Koivujen keskeltä löytyi lahonnut lavan reuna ja siihen kaiverrettu sydän: K + U. Kerttu itki vähän ja nauroi paljon. ”Kerro se biisissä.”','Among the birches you found the rotten edge of a pavilion and a heart carved into it: K + U. Kerttu cried a little and laughed a lot. “Put it in a song.”'),r:LL('+12 inspiraatiota','+12 inspiration'),fn:()=>{S.insp=cl(S.insp+12)}}],
 pertti:[
  {n:LL('Paketti Kelokankaalle','A parcel for Kelokangas'),o:LL('”Tässä on paketti, jonka osoite on Kelokangas 1. Kelokankaalla ei asu ketään. Vie se silti, posti on posti.”','“Here\'s a parcel addressed to Kelokangas 1. Nobody lives on Kelokangas. Deliver it anyway, mail is mail.”'),
   pk:1,g:LL('Käy Kelokankaalla','Visit Kelokangas'),b:()=>woK68Zc('kelo'),ok:b=>woK68Zc('kelo')>b,p:()=>'',
   d:LL('Jätit paketin vanhimman kelon juurelle. Kun palasit, Pertti näytti kuittia: joku oli kuitannut sen tikanjäljillä.','You left the parcel at the foot of the oldest dead pine. When you came back, Pertti showed you the receipt: someone had signed it with woodpecker marks.'),r:LL('+6 € · +3 inspiraatiota','+6 € · +3 inspiration'),fn:()=>{S.money+=6;S.insp=cl(S.insp+3)}},
  {n:LL('Faniposti','Fan mail'),o:LL('”Sinulle alkaa tulla postia. Vielä se mahtuu taskuun. Kun sinulla on sata fania, tuon säkin.”','“You\'re starting to get mail. It still fits in a pocket. When you have a hundred fans, I\'ll bring a sack.”'),
   g:LL('Hanki 100 fania','Reach 100 fans'),b:()=>0,ok:()=>woFans()>=100,p:()=>Math.min(100,Math.round(woFans()))+'/100',
   d:LL('Pertti kantoi säkin ovellesi. Yksi kirje oli lapselta: ”Mä teen kans biisejä. Mun kissa on basso.”','Pertti carried the sack to your door. One letter was from a kid: “I make tracks too. My cat is the bass.”'),r:LL('+8 inspiraatiota','+8 inspiration'),fn:()=>{S.insp=cl(S.insp+8)}},
  {now:1,n:LL('Pertin salaisuus','Pertti\'s secret'),o:LL('Pertti kaivaa laukustaan kasetin. ”Älä kerro kenellekään. Minä teen musiikkia. Postireitin rytmissä. Kuuntelisitko?” Kasetilla on kaksikymmentä minuuttia postilaatikon kolahduksia ja bassoa, joka on aivan liian kova.','Pertti digs a cassette out of his bag. “Don\'t tell anyone. I make music. To the rhythm of my mail route. Would you listen?” The tape has twenty minutes of mailbox clanks and bass that is far too loud.'),
   opts:()=>[{t:LL('Kehu demoa','Praise the demo'),sub:LL('+5 fania (Pertti kertoo kaikille)','+5 fans (Pertti tells everyone)'),fn:()=>woK68Done('pertti',LL('Pertti punastui ja kertoi koko reitillään, että sinä pidit hänen biisistään. Puolet kylästä tietää nyt teidät molemmat.','Pertti blushed and told everyone on his route that you liked his track. Half the village now knows you both.'),()=>{S.fans+=5},LL('+5 fania','+5 fans'))},
    {t:LL('Anna rehellistä palautetta','Give honest feedback'),sub:LL('+7 inspiraatiota','+7 inspiration'),fn:()=>woK68Done('pertti',LL('Sanoit, että basso on liian kova. Pertti nyökkäsi: ”Niin on postinkin paino.” Hän lupasi kokeilla hiljempaa. Opit itsekin jotain.','You said the bass is too loud. Pertti nodded: “So is a full mailbag.” He promised to try it quieter. You learned something yourself too.'),()=>{S.insp=cl(S.insp+7)},LL('+7 inspiraatiota','+7 inspiration'))}]}],
 reiska:[
  {now:1,n:LL('Hirviaita','The moose fence'),o:LL('”Hirvi söi taas omenapuun. Minä rakennan aidan. Sinä pidät tolppaa. Kumpikaan ei puhu tunteista.”','“The moose ate the apple tree again. I\'m building a fence. You hold the post. Neither of us talks about feelings.”'),
   opts:()=>[{t:LL('Pidä tolppaa','Hold the post'),sub:LL('−10 energiaa · +10 €','−10 energy · +10 €'),dis:S.energy<10,fn:()=>{if(S.energy<10)return;woK68Done('reiska',LL('Aita valmistui. Reiska katsoi sitä pitkään ja sanoi: ”Hirvi hyppää tuon yli.” Sitten hän antoi sinulle kympin.','The fence was finished. Reiska looked at it for a long time and said: “The moose will jump over that.” Then he gave you a tenner.'),()=>{S.energy=cl(S.energy-10);S.money+=10},LL('−10 energiaa · +10 €','−10 energy · +10 €'))}}]},
  {n:LL('Vaimon syntymäpäivä','The wife\'s birthday'),o:LL('”Vaimolla on synttärit. Se tykkää siitä sinun jumputuksestasi. Tee uusi biisi. Älä kerro, että minä pyysin.”','“It\'s the wife\'s birthday. She likes that thumping of yours. Make a new track. Don\'t tell her I asked.”'),
   pk:1,g:LL('Tee uusi biisi','Make a new track'),b:woK68Tr,ok:b=>woK68Tr()>b,p:b=>Math.min(1,woK68Tr()-b)+'/1',
   d:LL('Reiskan vaimo tanssi keittiössä, ja Reiska seisoi ovensuussa ”vain katsomassa”. Hänen jalkansa naputti. Kukaan ei sanonut mitään.','Reiska\'s wife danced in the kitchen, and Reiska stood in the doorway “just watching”. His foot was tapping. Nobody said anything.'),r:LL('+6 fania · +4 inspiraatiota','+6 fans · +4 inspiration'),fn:()=>{S.fans+=6;S.insp=cl(S.insp+4)}},
  {n:LL('Reiskan tunnustus','Reiska\'s confession'),o:LL('”Oletko käynyt Kalliometsässä sen ison kiven luona? Mene ja työnnä sitä. Sitten tule takaisin, niin kerron jotain.”','“Have you been to the big stone in Kalliometsä? Go and push it. Then come back and I\'ll tell you something.”'),
   pk:1,g:LL('Työnnä Kummakiveä','Push Kummakivi'),b:()=>(S.wo.kk&&S.wo.kk.n)|0,ok:b=>((S.wo.kk&&S.wo.kk.n)|0)>b,p:()=>'',
   d:LL('”Minä yritin sitä nuorena traktorilla. Isä oli vieressä. Traktori liikkui, kivi ei. Isä nauroi niin, että putosi ojaan. Se oli paras päivä.” Reiska niisti. ”Se on allergiaa.”','“I tried it with a tractor when I was young. Dad was there. The tractor moved, the stone didn\'t. Dad laughed so hard he fell in the ditch. It was the best day.” Reiska blew his nose. “Just allergies.”'),r:LL('+10 inspiraatiota','+10 inspiration'),fn:()=>{S.insp=cl(S.insp+10)}}],
 tapsa:[
  {n:LL('Jukeboksi','The jukebox'),o:LL('”Baarin jukeboksissa on kolme levyä ja yksi niistä on hiljaisuutta. Tee yhteensä kolme biisiä, niin pistetään sinutkin sinne.”','“The bar jukebox has three records and one of them is silence. Make three tracks in total and we\'ll put you in there too.”'),
   g:LL('Tee yhteensä 3 biisiä','Make 3 tracks in total'),b:()=>0,ok:()=>woK68Tr()>=3,p:()=>Math.min(3,woK68Tr())+'/3',
   d:LL('Biisisi on nyt jukeboksissa hiljaisuuden vieressä. Tapsa soittaa niitä vuorotellen. ”Kontrasti”, hän sanoo.','Your track is now in the jukebox next to the silence. Tapsa alternates between them. “Contrast,” he says.'),r:LL('+8 fania','+8 fans'),fn:()=>{S.fans+=8}},
  {now:1,n:LL('Visailuilta','Quiz night'),o:LL('”Kantabaarin visailuilta! Kolme kysymystä kylästä. Jokaisesta oikeasta vastauksesta saa aplodit. Kaikista kolmesta saa kympin.”','“Kantabaari quiz night! Three questions about the village. Every correct answer earns applause. All three earn a tenner.”'),
   opts:()=>[{t:LL('Osallistu visaan','Join the quiz'),sub:LL('3 kysymystä','3 questions'),fn:()=>woK68Quiz(0,0)}]},
  {n:LL('Ensimmäiset metsäbileet','The first forest party'),o:LL('”Minä olin ensimmäisissä metsäbileissä. Tai viimeisissä. Kivikehässä ne kuulemma pidettiin. Käy katsomassa, niin ehkä muistan.”','“I was at the first forest party. Or the last. They were supposedly held at the stone circle. Go and look, and maybe I\'ll remember.”'),
   g:LL('Löydä kivikehä','Find the stone circle'),b:()=>0,ok:()=>!!(S.wo.seen&&S.wo.seen.kivikeha),p:()=>'',
   d:LL('Kerroit kivikehästä. Tapsan silmät kirkastuivat. ”Siellä se oli! Minä soitin kattilaa ja joku muu kattilan kantta. Me oltiin bändi kolme tuntia.” Hän tarjosi kaljan ja kertoi saman tarinan vielä kahdesti.','You told him about the stone circle. Tapsa\'s eyes lit up. “That was it! I played a pot and someone else the lid. We were a band for three hours.” He bought you a beer and told the same story twice more.'),r:LL('+10 € · +6 inspiraatiota','+10 € · +6 inspiration'),fn:()=>{S.money+=10;S.insp=cl(S.insp+6)}}],
 jonne:[
  {now:1,n:LL('Kahvitilaus','The coffee order'),o:LL('”Pomo haluaa kaurakaakaon, jossa on kolme espressoa. Minulla ei ole rahaa. Lainaisitko kuusi euroa? Maksan takaisin näkyvyydellä.”','“The boss wants an oat cocoa with three espressos. I have no money. Could you lend me six euros? I\'ll pay you back in visibility.”'),
   opts:()=>[{t:LL('Anna kuusi euroa','Give six euros'),sub:LL('−6 € · +2 mainetta','−6 € · +2 reputation'),dis:S.money<6,fn:()=>{if(S.money<6)return;woK68Done('jonne',LL('Pomo sai kaakaonsa. Jonne kuiskasi hänelle nimesi. Pomo nyökkäsi kerran, ja se on lafkassa paljon.','The boss got the cocoa. Jonne whispered your name to him. The boss nodded once, and at the label, that\'s a lot.'),()=>{S.money-=6;try{caRep(2)}catch(e){}},LL('−6 € · +2 mainetta','−6 € · +2 reputation'))}}]},
  {n:LL('Demopino','The demo pile'),o:LL('”Demopino on minun pöydälläni. Lähetä demo jollekin lafkalle, niin nostan sinun omasi päällimmäiseksi, jos se tulee meille.”','“The demo pile is on my desk. Send a demo to some label, and I\'ll put yours on top if it comes to us.”'),
   g:LL('Lähetä demo lafkalle','Send a demo to a label'),b:()=>0,ok:()=>(S.tracks||[]).some(t=>t&&t.dm),p:()=>'',
   d:LL('Jonne nosti demosi pinon päälle ja kirjoitti siihen tussilla: ”KUUNTELE TÄMÄ”. Sitten hän kirjoitti saman kahvinkeittimeen varmuuden vuoksi.','Jonne put your demo on top of the pile and wrote on it in marker: “LISTEN TO THIS”. Then he wrote the same on the coffee machine just to be sure.'),r:LL('+3 mainetta · +4 inspiraatiota','+3 reputation · +4 inspiration'),fn:()=>{try{caRep(3)}catch(e){}S.insp=cl(S.insp+4)}},
  {n:LL('Jonnen oma lafka','Jonne\'s own label'),o:LL('”Minä perustan joskus oman lafkan. Kahvikuppi Records. Kun sinulla on 300 fania, sinusta tulee sen ensimmäinen kunniajäsen.”','“Someday I\'ll start my own label. Kahvikuppi Records. When you have 300 fans, you\'ll be its first honorary member.”'),
   g:LL('Hanki 300 fania','Reach 300 fans'),b:()=>0,ok:()=>woFans()>=300,p:()=>Math.min(300,Math.round(woFans()))+'/300',
   d:LL('Jonne ojensi sinulle kahvikupin, jonka kylkeen on maalattu ”Kunniajäsen nro 1”. Lafkalla ei ole vielä yhtään levyä, mutta logo on valmis.','Jonne handed you a coffee cup with “Honorary member no. 1” painted on it. The label has no records yet, but the logo is ready.'),r:LL('+12 fania · +6 inspiraatiota','+12 fans · +6 inspiration'),fn:()=>{S.fans+=12;S.insp=cl(S.insp+6)}}],
 make:[
  {n:LL('Trukkibiitti','The forklift beat'),o:LL('”Varastolla kaikki piippaa ja hurisee. Tuo minulle joku kylän koneääni nauhalla, muuntaja tai traktori. Teen siitä soittoäänen.”','“At the warehouse everything beeps and hums. Bring me a machine sound from the village on tape, the transformer or the tractor. I\'ll make it my ringtone.”'),
   g:LL('Äänitä muuntaja tai traktori','Record the transformer or the tractor'),b:()=>0,ok:()=>(S.wo.rec||[]).some(r=>r==='muuntaja'||r==='traktori'),p:()=>'',
   d:LL('Maken puhelin soi nyt traktorin tyhjäkäyntiä. Esimies luuli, että pihalle ajoi joku, ja kävi kolme kertaa katsomassa.','Make\'s ringtone is now a tractor idling. The foreman thought someone drove into the yard and went to look three times.'),r:LL('+7 €','+7 €'),fn:()=>{S.money+=7}},
  {n:LL('Taukohuoneen soittolista','The break room playlist'),o:LL('”Taukohuoneessa soi aina sama radiokanava. Tee uusi biisi, niin vaihdan sen soittolistalle.”','“The break room always plays the same radio station. Make a new track and I\'ll put it on the playlist.”'),
   pk:1,g:LL('Tee uusi biisi','Make a new track'),b:woK68Tr,ok:b=>woK68Tr()>b,p:b=>Math.min(1,woK68Tr()-b)+'/1',
   d:LL('Koko varasto söi eväänsä biisisi tahdissa. Kahvinkeitin pulputti kohdalleen kertosäkeessä. Make vannoo, että se oli sattumaa.','The whole warehouse ate their lunch in time to your track. The coffee machine bubbled right on the chorus. Make swears it was a coincidence.'),r:LL('+6 fania','+6 fans'),fn:()=>{S.fans+=6}},
  {n:LL('Maken uusi ura','Make\'s new career'),o:LL('”Minä kannan laatikoita kahdeksan tuntia päivässä. Sinä tarvitset kohta roudarin. Kun sinulla on 200 fania, minä otan lomaa ja tulen mukaan.”','“I carry boxes eight hours a day. You\'ll need a roadie soon. When you have 200 fans, I\'ll take a holiday and come along.”'),
   g:LL('Hanki 200 fania','Reach 200 fans'),b:()=>0,ok:()=>woFans()>=200,p:()=>Math.min(200,Math.round(woFans()))+'/200',
   d:LL('Make kantoi kaiuttimesi autoon yhdellä kädellä ja kahvikupin toisella. ”Tämä on ihan samaa kuin varastolla, mutta täällä joku taputtaa.”','Make carried your speakers to the car with one hand and a coffee cup in the other. “This is just like the warehouse, but here someone claps.”'),r:LL('+10 energiaa · +2 mainetta','+10 energy · +2 reputation'),fn:()=>{S.energy=cl(S.energy+10);try{caRep(2)}catch(e){}}}],
 henna:[
  {n:LL('Kuuntele metsää','Listen to the forest'),o:LL('”Metsä puhuu, mutta harva kuuntelee. Äänitä kolme sen ääntä, niin opit sen kielen alkeet.”','“The forest talks, but few listen. Record three of its sounds and you\'ll learn the basics of its language.”'),
   g:LL('Äänitä 3 uutta kenttä-äänitystä','Record 3 new field recordings'),b:woK68Rc,ok:b=>woK68Rc()>=b+3,p:b=>Math.min(3,woK68Rc()-b)+'/3',
   d:LL('Henna kuunteli nauhasi ja nyökkäsi. ”Nyt osaat sanoa metsälle hei. Se on enemmän kuin useimmat.”','Henna listened to your tapes and nodded. “Now you can say hello to the forest. That\'s more than most.”'),r:LL('+8 inspiraatiota','+8 inspiration'),fn:()=>{S.insp=cl(S.insp+8)}},
  {n:LL('Menninkäiset','The menninkäiset'),o:LL('”Täysikuun yönä Kummakiven ympärillä leijuu valoja. Ne ovat menninkäisiä. Ne kertovat tarinansa vain kerran. Kuuntele ne.”','“On full moon nights lights float around Kummakivi. They\'re menninkäiset – forest sprites. They tell their story only once. Listen to them.”'),
   g:LL('Kuuntele menninkäisten valoja täysikuun yönä','Listen to the lights on a full moon night'),b:()=>0,ok:()=>!!(S.wo.seen&&S.wo.seen.k67_valot),p:()=>woK67Moon()?LL('täysikuu tällä viikolla','full moon this week'):'',
   d:LL('Kerroit jättiläisestä, joka oli matkalla bileisiin. Henna hymyili. ”Niin minäkin kuulin. Mutta minulle ne sanoivat, että jättiläinen tulee vielä hakemaan kaiuttimensa.”','You told her about the giant on its way to a party. Henna smiled. “That\'s what I heard too. But they told me the giant will come back for its speaker one day.”'),r:LL('+10 inspiraatiota','+10 inspiration'),fn:()=>{S.insp=cl(S.insp+10)}},
  {n:LL('Kiven laulu','The song of the stone'),o:LL('”Kummakivi laulaa, jos sitä tervehtii tarpeeksi monena viikkona. Käy työntämässä sitä kolmena eri viikkona. Ei se liiku, mutta se kuulee.”','“Kummakivi sings if you greet it in enough different weeks. Go and push it in three different weeks. It won\'t move, but it hears.”'),
   g:LL('Työnnä Kummakiveä 3 eri viikkona','Push Kummakivi in 3 different weeks'),b:()=>0,ok:()=>((S.wo.kk&&S.wo.kk.wn)|0)>=3,p:()=>Math.min(3,(S.wo.kk&&S.wo.kk.wn)|0)+'/3',
   d:LL('Henna painoi korvansa kiveen ja sinä omasi. Hetken kuulit sen: matalan, kymmenentuhatta vuotta pitkän nuotin. ”Nyt se tuntee sinut”, Henna sanoi.','Henna pressed her ear to the stone and you did the same. For a moment you heard it: a low note ten thousand years long. “Now it knows you,” Henna said.'),r:LL('+14 inspiraatiota','+14 inspiration'),fn:()=>{S.insp=cl(S.insp+14)}}],
 sirkka:[
  {n:LL('Sienikerhon kori','The mushroom club basket'),o:LL('”Sienikerhon näyttely on tulossa, ja korini on tyhjä. Kerää metsästä viisi löytöä, niin pääset näyttelyluetteloon.”','“The mushroom club show is coming up and my basket is empty. Pick five finds in the forest and you\'ll get into the show catalogue.”'),
   g:LL('Kerää 5 metsälöytöä','Pick 5 forest finds'),b:woK68Bk,ok:b=>woK68Bk()>=b+5,p:b=>Math.min(5,woK68Bk()-b)+'/5',
   d:LL('Löytösi pääsivät näyttelyyn nimellä ”Artistin kori”. Yksi tatti voitti kunniamaininnan. Sirkka on ylpeämpi kuin tatti.','Your finds made it into the show as “The Artist\'s Basket”. One bolete won an honourable mention. Sirkka is prouder than the bolete.'),r:LL('+7 € · +3 inspiraatiota','+7 € · +3 inspiration'),fn:()=>{S.money+=7;S.insp=cl(S.insp+3)}},
  {n:LL('Rimpisuon salaisuus','The secret of Rimpisuo'),o:LL('”Rimpisuolla kasvaa jotain, mitä kerho ei ole koskaan nähnyt. Mene pitkospuita pitkin ja katso. Älä astu ohi.”','“Something grows in Rimpisuo that the club has never seen. Walk the duckboards and look. Don\'t step off.”'),
   pk:1,g:LL('Käy Rimpisuolla','Visit Rimpisuo'),b:()=>woK68Zc('suo'),ok:b=>woK68Zc('suo')>b,p:()=>'',
   d:LL('Kerroit violetista sienestä, joka hohti pitkospuiden vieressä. Sirkka kirjoitti vihkoon ”uusi laji?” ja alleviivasi kolmesti. Sienelle tulee sinun nimesi.','You told her about a violet mushroom glowing by the duckboards. Sirkka wrote “new species?” in her notebook and underlined it three times. The mushroom will get your name.'),r:LL('+8 energiaa · +4 inspiraatiota','+8 energy · +4 inspiration'),fn:()=>{S.energy=cl(S.energy+8);S.insp=cl(S.insp+4)}},
  {n:LL('Luento metsän äänistä','A lecture on forest sounds'),o:LL('”Kerho haluaa, että pidät luennon metsän äänistä. Kun sinulla on 250 fania, he uskovat, että olet asiantuntija.”','“The club wants you to give a lecture on forest sounds. When you have 250 fans, they\'ll believe you\'re an expert.”'),
   g:LL('Hanki 250 fania','Reach 250 fans'),b:()=>0,ok:()=>woFans()>=250,p:()=>Math.min(250,Math.round(woFans()))+'/250',
   d:LL('Luennolla oli kaksitoista kerholaista ja kaksi eksynyttä marjastajaa. Soitit tikan rummutusta ja kerroit, miten siitä tulee hihat. Joku itki. Se oli marjastaja.','Twelve club members and two lost berry pickers came to the lecture. You played the woodpecker drumming and explained how it becomes a hi-hat. Someone cried. It was a berry picker.'),r:LL('+10 fania · +6 inspiraatiota','+10 fans · +6 inspiration'),fn:()=>{S.fans+=10;S.insp=cl(S.insp+6)}}],
 kauko:[
  {n:LL('Korven puro','The spruce swamp brook'),o:LL('”Puro alkaa jostain Kuusikorvesta, mutta kukaan ei tiedä mistä. Käy katsomassa. Kalat haluavat tietää.”','“The brook starts somewhere in Kuusikorpi, but nobody knows where. Go and look. The fish want to know.”'),
   pk:1,g:LL('Käy Kuusikorvessa','Visit Kuusikorpi'),b:()=>woK68Zc('korpi'),ok:b=>woK68Zc('korpi')>b,p:()=>'',
   d:LL('Kerroit lähteestä sammalen alla. Kauko nyökkäsi hitaasti. ”Arvasin. Siksi kalat ovat täällä niin rauhallisia. Ne tulevat korvesta.”','You told him about a spring under the moss. Kauko nodded slowly. “I guessed so. That\'s why the fish here are so calm. They come from the spruce swamp.”'),r:LL('+5 € · +4 inspiraatiota','+5 € · +4 inspiration'),fn:()=>{S.money+=5;S.insp=cl(S.insp+4)}},
  {n:LL('Vuodenajan vaihde','The turn of the season'),o:LL('”Kalastaja oppii odottamaan. Tule takaisin, kun vuodenaika on vaihtunut, niin kerron, mitä opin tällä kertaa.”','“A fisherman learns to wait. Come back when the season has changed and I\'ll tell you what I learned this time.”'),
   g:LL('Odota vuodenajan vaihtumista','Wait for the season to change'),b:()=>woSeason(),ok:b=>woSeason()!==b,p:()=>'',
   d:LL('”Opin, että kärsivällisyys on kuin pitkä intro. Jos sen kestää, drop on parempi.” Kauko antoi sinulle kuivatun ahvenen. Se on hänen kielellään kunniamerkki.','“I learned that patience is like a long intro. If you can take it, the drop is better.” Kauko gave you a dried perch. In his language that is a medal of honour.'),r:LL('+8 inspiraatiota','+8 inspiration'),fn:()=>{S.insp=cl(S.insp+8)}},
  {n:LL('Laiturikeikka','The pier gig'),o:LL('”Laiturilla mahtuu soittamaan. Kun sinulla on kolme biisiä ja 80 fania, järjestetään keikka. Kalat saavat kuunnella ilmaiseksi.”','“There\'s room to play on the pier. When you have three tracks and 80 fans, we\'ll put on a gig. The fish can listen for free.”'),
   g:LL('3 biisiä ja 80 fania','3 tracks and 80 fans'),b:()=>0,ok:()=>woK68Tr()>=3&&woFans()>=80,p:()=>Math.min(3,woK68Tr())+'/3 · '+Math.min(80,Math.round(woFans()))+'/80',
   d:LL('Laiturikeikalla oli neljäkymmentä ihmistä, kaksi koiraa ja yksi joutsen, joka tanssi. Kauko myi makkaraa ja antoi tuoton sinulle.','The pier gig drew forty people, two dogs and a swan that danced. Kauko sold sausages and gave you the proceeds.'),r:LL('+10 fania · +15 €','+10 fans · +15 €'),fn:()=>{S.fans+=10;S.money+=15}}]};

function woK68St(id){const o=woS(),Q=o.qc&&typeof o.qc==='object'?o.qc:(o.qc={});const q=Q[id]&&typeof Q[id]==='object'?Q[id]:(Q[id]={s:0,on:0,b:0,w:0,cw:0});q.s=Math.max(0,Math.min(3,q.s|0));return q}
// vaihe valmis: palkinto, kirjaus ja dialogi (r = palkinto lyhyesti heti-vaiheille)
function woK68Done(id,text,fn,r){const q=woK68St(id),st=WO_K68Q[id]&&WO_K68Q[id][q.s];if(!st)return;try{fn&&fn()}catch(e){}q.s++;q.on=0;q.cw=S.week;emit('osa','kyla-'+id+'-'+q.s,'lapi');
 const N=WO_NPC.find(n=>n.id===id),fin=q.s>=3,kev=st.now?0:Math.round(hkAdd(-HK_LUP)),rr=(r||st.r)+(kev?LL(' · synti ',' · sin ')+hkMer(kev):'');woSfx('bell',.7);if(fin)woSfx('ach',.6);
 log('good',(N?N.n+': ':'')+st.n+LL(' – valmis.',' – done.')+(fin?LL(' Tarina on kerrottu loppuun.',' The whole story is told.'):''));woToast((fin?'⭐ ':'✔ ')+st.n);
 openDlg({title:(N?N.e+' '+N.n:'')+' · '+st.n,text:text+(rr?'<br><br><small>'+rr+'</small>':'')+(fin?LL('<br><br><i>Tämän kyläläisen tarina on kerrottu loppuun.</i>','<br><br><i>This villager\'s story is complete.</i>'):''),opts:[CLOSE]});save()}
// K131: unohdettu lupaus painaa omaatuntoa kerran, kun siitä on WO_LUPA viikkoa. Pitkät tavoitteet (fanit, vuodenaika) eivät: vain pk = pian tehtävissä.
const WO_LUPA=6;
function woLupaus(){const q=woRq(); // enintään yksi muistutus viikossa
 const myoh=(x,k)=>{if(!x[k])x[k]=S.week;return S.week-x[k]>=WO_LUPA},ilm=t=>log('bad',t+hkLup(false));
 if(q.mst===1&&!q.mh&&myoh(q,'ml')){q.mh=1;return ilm(LL('Lupasit Kerttu-mummolle marjoja tai sieniä. Hän odottaa yhä ikkunassa, ja se kaivelee sinua.','You promised Granny Kerttu berries or mushrooms. She is still waiting at the window, and it nags at you.'))}
 if(q.lt===1&&!q.lh&&myoh(q,'ll')){q.lh=1;return ilm(LL('Pertin kirje Kaukolle on yhä taskussasi, ja se kaivelee sinua.','Pertti\'s letter to Kauko is still in your pocket, and it nags at you.'))}
 for(const n of WO_NPC){if(!WO_K68Q[n.id])continue;const k=woK68St(n.id),st=WO_K68Q[n.id][k.s];
  if(!k.on||!st||!st.pk)continue;if(k.h==null){k.h=0;k.w=S.week} // vanha tallennus: aika alkaa nyt
  if(!k.h&&myoh(k,'w')){k.h=1;return ilm(LL(n.n+' odottaa yhä, että hoidat lupauksesi: '+st.n+'. Se kaivelee sinua.',n.n+' is still waiting for you to keep your promise: '+st.n+'. It nags at you.'))}}}
// kyläläisen keskusteluun lisättävät valinnat (woTalk)
function woK68Opts(n){if(!S||!WO_K68Q[n.id])return[];const q=woK68St(n.id),st=WO_K68Q[n.id][q.s];if(!st)return[];
 if(!q.on){if(q.cw===S.week&&q.s>0)return[{t:'📜 '+st.n,sub:LL('Palaa ensi viikolla, niin '+n.n+' kertoo lisää','Come back next week and '+n.n+' will tell you more'),dis:true}];
  return[{t:'📜 '+st.n,sub:(st.now?LL('Uusi pyyntö','A new request'):st.g)+' · '+LL('vaihe ','step ')+(q.s+1)+'/3',fn:()=>woK68Offer(n)}]}
 let ok=false;try{ok=st.ok(q.b)}catch(e){}
 if(ok)return[{t:'✔ '+st.n,sub:LL('Kerro, että tehtävä on tehty · ','Tell them it is done · ')+st.r,fn:()=>woK68Done(n.id,st.d,st.fn)}];
 let p='';try{p=st.p(q.b)}catch(e){}
 return[{t:'📜 '+st.n+(p?' ('+p+')':''),sub:st.g,dis:true}]}
function woK68Offer(n){const q=woK68St(n.id),st=WO_K68Q[n.id][q.s];if(!st)return;
 if(st.now)return openDlg({title:n.e+' '+n.n+' · '+st.n,text:st.o,opts:st.opts().concat({t:LL('Ei nyt','Not now')})});
 openDlg({title:n.e+' '+n.n+' · '+st.n,text:st.o+'<br><br><b>'+LL('Tavoite: ','Goal: ')+'</b>'+st.g,opts:[{t:LL('Lupaan hoitaa','I promise to do it'),sub:st.r,fn:()=>{const q2=woK68St(n.id);if(q2.on)return;q2.on=1;q2.h=0;emit('osa','kyla-'+n.id+'-'+(q2.s+1),'alku');q2.w=S.week;try{q2.b=st.b?st.b():0}catch(e){q2.b=0}woToast('📜 '+st.n);save()}},{t:LL('Ei nyt','Not now')}]})}
// Tapsan visailu: kolme kysymystä, oikean vastauksen tunnus on 'ok'
const WO_K68QZ=[[LL('Kuinka korkea on Kalliometsän Kummakivi?','How tall is Kummakivi in Kalliometsä?'),[['3',LL('Kolme metriä','Three metres')],['ok',LL('Seitsemän metriä','Seven metres')],['20',LL('Kaksikymmentä metriä','Twenty metres')]]],
 [LL('Mitä kivikehässä tehtiin jo ennen sähköä?','What did people do at the stone circle long before electricity?'),[['k',LL('Kalastettiin','Fishing')],['a',LL('Äänestettiin','Voting')],['ok',LL('Tanssittiin','Dancing')]]],
 [LL('Kuka kantaa postia koko kylään?','Who carries the mail for the whole village?'),[['ok',LL('Postin Pertti','Postman Pertti')],['ky',LL('Kirppis-Kyösti','Flea Market Kyösti')],['ju',LL('Löylyjussi','Steam Jussi')]]]];
function woK68Quiz(i,pts){const N=WO_K68QZ.length;if(i>=N){const all=pts===N;
  return woK68Done('tapsa',LL('Sait '+pts+'/'+N+' oikein. ','You got '+pts+'/'+N+' right. ')+(all?LL('Koko baari taputti, ja Tapsa ojensi kympin kuin mitalin.','The whole bar applauded, and Tapsa handed you a tenner like a medal.'):LL('Baari taputti silti. Tapsa sanoi, että tärkeintä on osallistua, ja hän tietää, koska ei ole koskaan voittanut.','The bar applauded anyway. Tapsa said taking part is what matters, and he should know – he has never won.')),()=>{S.fans+=pts*3;if(all)S.money+=10},LL('+'+(pts*3)+' fania'+(all?' · +10 €':''),'+'+(pts*3)+' fans'+(all?' · +10 €':'')))}
 const Qz=WO_K68QZ[i];openDlg({title:'🍺 '+LL('Visailu ','Quiz ')+(i+1)+'/'+N,text:Qz[0],opts:Qz[1].map(a=>({t:a[1],fn:()=>woK68Quiz(i+1,pts+(a[0]==='ok'?1:0))}))})}
// alueiden käyntilaskuri (S.wo.zc), jota ketjut käyttävät
let woK68Lz=null;
on('frame',()=>{if(SCREENS[screen]!==SCREENS.world||!S||woMg)return;const z=woK67Zone(wp.x,wp.y),id=z?z.id:null;if(id===woK68Lz)return;woK68Lz=id;if(!z)return;
 const o=woS(),zc=o.zc&&typeof o.zc==='object'?o.zc:(o.zc={});zc[z.id]=(zc[z.id]|0)+1});
// uudet viikkotapahtumat (lisätään WO_HAP:n loppuun)
WO_HAP.push(
 {id:'k68_kokous',ok:()=>true,e:'🗳️',n:LL('Puheenjohtaja-Pirkko','Chairwoman Pirkko'),x:1000,y:470,look:{hair:'#b0b0b0',shirt:'#2d6cdf'},go(h,v){
  if(h.done)return woHapSay(v,LL('Pirkko kerää kahvikuppeja. ”Pöytäkirjaan merkittiin, että kylä elää. Se on hyvä pöytäkirja.”','Pirkko is collecting coffee cups. “The minutes say the village is alive. Those are good minutes.”'));
  const best=woHapBest();openDlg({title:v.e+' '+v.n,text:LL('Kyläyhdistyksen ylimääräinen kokous! Esityslistalla yksi kohta: ”Jumputus öisin”. Reiska istuu eturivissä kädet puuskassa, ja hänen vaimonsa hymyilee vieressä. Puheenvuoro on sinun.','An extraordinary meeting of the village association! One item on the agenda: “Thumping at night”. Reiska sits in the front row with his arms crossed, and his wife smiles beside him. The floor is yours.'),opts:[
   {t:LL('Soita paras biisisi puolustukseksi','Play your best track in your defence'),sub:best>=50?LL('+8 fania · +3 inspiraatiota','+8 fans · +3 inspiration'):LL('Paras biisisi on vielä keskeneräinen (+2 inspiraatiota)','Your best track is still unfinished (+2 inspiration)'),fn:()=>{if(h.done)return;if(best>=50){S.fans+=8;S.insp=cl(S.insp+3);woHapEnd(h,LL('Soitit biisisi kokouksessa. Puolivälissä Pirkko naputti nuijaa tahdissa. Kokous päätti äänin 14–1, että jumputus on kulttuuria. +8 fania, +3 inspiraatiota.','You played your track at the meeting. Halfway through, Pirkko tapped the gavel in time. The meeting voted 14–1 that thumping is culture. +8 fans, +3 inspiration.'))}
     else{S.insp=cl(S.insp+2);woHapEnd(h,LL('Biisi ei vielä vakuuttanut, mutta kokous antoi sinulle ”harjoitusaikaa kello 22 asti”. +2 inspiraatiota.','The track did not convince them yet, but the meeting gave you “practice time until 10 pm”. +2 inspiration.'))}}},
   {t:LL('Lupaa hiljaisemmat yöt','Promise quieter nights'),sub:LL('+5 energiaa (nukut itsekin paremmin)','+5 energy (you sleep better too)'),fn:()=>{if(h.done)return;S.energy=cl(S.energy+5);woHapEnd(h,LL('Lupasit hiljaisemmat yöt. Reiska avasi kätensä. Nukuit itsekin paremmin. +5 energiaa.','You promised quieter nights. Reiska uncrossed his arms. You slept better yourself too. +5 energy.'))}},
   {t:LL('Ehdota yhteisiä kyläbileitä','Propose a village party'),sub:LL('−20 € · +12 fania · +5 inspiraatiota','−20 € · +12 fans · +5 inspiration'),dis:S.money<20,fn:()=>{if(h.done||S.money<20)return;S.money-=20;S.fans+=12;S.insp=cl(S.insp+5);woHapEnd(h,LL('Kylätalolla tanssittiin lauantaina. Reiska tanssi. Hän kiistää sen. +12 fania, +5 inspiraatiota.','There was dancing at the village hall on Saturday. Reiska danced. He denies it. +12 fans, +5 inspiration.'))}},CLOSE]})}},
 {id:'k68_sahko',ok:s=>s>=2,e:'🕯️',n:LL('Sähkömies-Sakari','Electrician Sakari'),x:1830,y:446,look:{hat:'cap',hc:'#ffd84a',shirt:'#e2504c',hair:'#3a2a1a'},go(h,v){
  if(h.done)return woHapSay(v,LL('Sakari sulkee muuntajan oven. ”Valot palasivat. Kylä on vähän pettynyt, kynttilät olivat kivoja.”','Sakari closes the transformer door. “The lights are back. The village is a little disappointed, the candles were nice.”'));
  openDlg({title:v.e+' '+v.n,text:LL('Myrsky katkaisi sähköt koko kylästä. Muuntaja on hiljaa ensimmäistä kertaa vuosiin, ja kylä istuu kynttilänvalossa. Sakari kaivaa työkalujaan: ”Tässä menee hetki. Joku voisi soittaa jotain, ettei ihmisillä ole tylsää.”','A storm cut the power to the whole village. The transformer is silent for the first time in years, and the village sits by candlelight. Sakari digs out his tools: “This will take a while. Someone could play something so people don\'t get bored.”'),opts:[
   {t:LL('Soita akustisesti kynttilänvalossa','Play acoustically by candlelight'),sub:LL('+8 inspiraatiota · +4 fania','+8 inspiration · +4 fans'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+8);S.fans+=4;woHapEnd(h,LL('Soitit läppärin akulla ja kattilankannella kylän pihalla. Ilman sähköä kaikki kuuntelivat tarkemmin. +8 inspiraatiota, +4 fania.','You played on laptop battery power and a pot lid in the village yard. Without power, everyone listened more closely. +8 inspiration, +4 fans.'))}},
   {t:LL('Auta Sakaria','Help Sakari'),sub:LL('−6 energiaa · +14 €','−6 energy · +14 €'),dis:S.energy<6,fn:()=>{if(h.done||S.energy<6)return;S.energy=cl(S.energy-6);S.money+=14;woHapEnd(h,LL('Pidit taskulamppua ja ojensit avaimia. Valot syttyivät, ja kylä hurrasi kuin dropille. +14 €.','You held the torch and passed the wrenches. The lights came on, and the village cheered like it was a drop. +14 €.'))}},CLOSE]})}});
function woK68Q3(){const Q=S&&S.wo&&S.wo.qc;if(!Q)return 0;let n=0;for(const id in WO_K68Q)if(Q[id]&&(Q[id].s|0)>=3)n++;return n}
// kyläläiset muistavat urasi käänteet
{const M=(id,c,f)=>{(WO_XP[id]=WO_XP[id]||[]).push([()=>{try{return!!c()}catch(e){return false}},f])},lab=()=>{try{const L=caLab(S.deal.id);return L?L.n:'?'}catch(e){return'?'}};
 M('mummo',()=>S.deal,()=>LL('Kuulin, että sinulla on nyt levy-yhtiö, '+lab()+'. Muista silti syödä. Levy-yhtiöt eivät ruoki ketään.','I heard you have a record label now, '+lab()+'. Remember to eat anyway. Record labels do not feed anyone.'));
 M('jonne',()=>S.deal,()=>LL('Pomo on kateellinen, että teit sopimuksen lafkan '+lab()+' kanssa. Minä en ole kateellinen. Minä olen vain hyvin kiinnostunut.','The boss is jealous that you signed with '+lab()+'. I am not jealous. I am just very interested.'));
 M('tapsa',()=>(S.rels||[]).length>0,()=>LL('Sun levy on baarin takahuoneessa lasivitriinissä. Siellä se on turvassa ihmisiltä, jotka eivät ymmärrä.','Your record is in a glass case in the bar\'s back room. There it is safe from people who do not understand.'));
 M('pertti',()=>S.tour||((S.rels||[]).length>1),()=>LL('Sinulle tulee nykyään postia kaukaakin. Kyllä, minä luen postikortit. Kaikki postinkantajat lukevat.','You get mail from far away these days. Yes, I read the postcards. All postmen do.'));
 M('kauko',()=>woFans()>=1000,()=>LL('Kalatkin tuntevat sinut. Eilen ahven katsoi minua kuin kysyisi, milloin seuraava levy tulee.','Even the fish know you. Yesterday a perch looked at me as if asking when the next record comes out.'));
 M('henna',()=>woK68Q3()>=5,()=>LL('Puolet kylästä on kertonut sinulle tarinansa. Se on harvinaista. Ihmiset eivät yleensä kerro tarinoitaan kenellekään, joka ei kuuntele.','Half the village has told you their story. That is rare. People do not usually tell their stories to someone who does not listen.'))}
// Skenevihko: käynnissä olevat ketjut
if(typeof jReg==='function')jReg(()=>{const a=[];if(!S||!S.wo||!S.wo.qc)return a;
 for(const id in WO_K68Q){const q=S.wo.qc[id];if(!q||!q.on)continue;const st=WO_K68Q[id][q.s|0],N=WO_NPC.find(n=>n.id===id);if(!st||!N)continue;let ok=false;try{ok=st.ok(q.b)}catch(e){}
  a.push({id:'k68_'+id,g:'maailma',e:'📜',t:N.n+': '+st.n,d:(ok?LL('Valmis! Kerro siitä: ','Done! Go tell ')+N.n+'.':st.g+'.'),s:'open',p:ok?3:2,loc:ok?id:''})}
 const n=woK68Q3();if(n>0&&n<9)a.push({id:'k68_kyla',g:'maailma',e:'🏡',t:LL('Kylän tarinat','Village stories'),d:LL('Kyläläisten tarinoita kerrottu loppuun.','Villager stories completed.'),s:'open',p:1,n:[n,9]});return a});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k68_eka',e:'📜',n:LL('Kylän luottohenkilö','Village Confidant'),d:LL('Vie yhden kyläläisen tarina loppuun.','Complete one villager\'s story.'),t:'s',c:()=>{try{return woK68Q3()>=1}catch(e){return false}}},
 {id:'k68_kaikki',e:'🏡',n:LL('Koko kylän kaveri','Friend of the Whole Village'),d:LL('Vie kaikkien yhdeksän kyläläisen tarinat loppuun.','Complete the stories of all nine villagers.'),t:'s',c:()=>{try{return woK68Q3()>=9}catch(e){return false}}}]);

// ---------- K69: luonto ja vuodenajat, eläimet, kasvava kylä ja lisää yövaloja ----------
const WO_K69P={kela:[1240,843],sato:[980,500],teltta:[1095,906],korppi:[2560,560],uv:[2800,1180],karhu:[3120,1450],nauha:[[850,505],[955,505]]};
function woK69Day(){return woNight()<.3}
function woK69Bear(){return !!S&&woSeason()!==3&&woK69Day()&&woHash(S.week|0,77)<.45} // karhu nukkuu talviunta; näkyy joinain viikkoina
function woK69MoonWk(){const w=(S&&S.week)|0;for(let k=0;k<8;k++){const ww=w+k;if(wkN(ww)%4===0)return ww}return w}
WO_REC.pollo={n:LL('Huuhkajan huhuilu','Eagle-Owl Hooting'),d:LL('Kelokankaan vanhimmalla kelolla istuu huuhkaja, joka huhuilee kahden nuotin kuviota. Se on käytännössä valmis bassolinja, joka on harjoitellut tuhat yötä.','An eagle-owl sits on the oldest dead pine of Kelokangas, hooting a two-note pattern. It is practically a finished bassline that has rehearsed for a thousand nights.')};
// kuvaobjektit piirtojärjestykseen (WO_STAT): sort = piirtojärjestyksen siirto (negatiivinen = maan tasossa pelaajan alla)
function woK69Obj(o){WO_STAT.push(/** @type {any} */(o));return o}
// kettu kulkee Koivikossa päivisin edestakaisin
const WO_K69F={x:180,y:1500,d:1,k69f:1};let woK69T=0;
(function(){const P=WO_K69P,set=(x,y,v)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=v};
 // korppikivi Kalliometsässä (este)
 for(let y=P.korppi[1]-20;y<=P.korppi[1]+10;y+=10)for(let x=P.korppi[0]-20;x<=P.korppi[0]+20;x+=10)set(x,y,2);
 woK69Obj({x:P.korppi[0],y:P.korppi[1]+18,sort:18,im:'korppikivi',sc:.78,dr:'woK69DrImg',fb:(g,x,y)=>{g.fillStyle='#7a7c84';ell(g,x,y-14,26,18);g.fillStyle='#15101f';ell(g,x+4,y-34,5,4)}});
 woK69Obj({x:P.uv[0],y:P.uv[1]-40,sort:-40,flat:1,im:'uv_sienikeha',sc:.6,dr:'woK69DrImg',on:s=>s!==3});
 woK69Obj({x:P.kela[0],y:P.kela[1],px:66,sc:.36,dr:'woK69DrImg',on:()=>woTier()>=1});
 woK69Obj({x:P.sato[0],y:P.sato[1],px:65,sc:.38,dr:'woK69DrImg',on:s=>s===2});
 woK69Obj({x:P.teltta[0],y:P.teltta[1],dr:'woK69Tent'});
 woK69Obj({x:P.nauha[1][0],y:P.nauha[1][1],dr:'woK69Lights2'});
 woK69Obj({x:P.karhu[0],y:P.karhu[1],im:'karhu',sc:.6,dr:'woK69DrImg',on:()=>woK69Bear(),fb:(g,x,y)=>{g.fillStyle='#5a3a22';ell(g,x,y-12,18,12);ell(g,x+14,y-20,8,7)}});
 WO_K69F.dr='woK69Fox';WO_STAT.push(/** @type {any} */(WO_K69F));
 // maamerkkipuut: Koivikon vanha koivu (kevät/kesä vihreä, syksy ruska) ja Kuusikorven luminen kuusi talvella; pöllön kelo
 const nt=(f,x,y)=>{let b=null,bd=1e9;for(const e of WO_STAT)if((e.dr==='woDrTree'||e.dr==='woDrFt')&&f(e)){const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b};
 const kv=nt(e=>!!e.koivu,207,1389),ku=nt(e=>woK67Zone(e.x,e.y)?.id==='korpi'&&!e.kelo,2908,1236),kl=nt(e=>!!e.kelo,2830,135);
 if(kv)kv.k69='koivu';if(ku)ku.k69='kuusi';if(kl)kl.k69o=1;
 WO_K69P.pollo=kl?[Math.round(kl.x),Math.round(kl.y)]:[2830,135]})();
function woK69FoxUpd(){const t=woK69T*.07,a=Math.sin(t);WO_K69F.d=Math.cos(t)>=0?1:-1;WO_K69F.x=260+a*170;WO_K69F.y=1480+Math.sin(t*2.3)*60}
on('frame',dt=>{woK69T+=dt||0;if(SCREENS[screen]===SCREENS.world)woK69FoxUpd()});
// kohteet
WO_POI.push({id:'pollo',t:'rec',x:2866,y:190,r:44,n:LL('Kuuntele kelon latvaa','Listen to the top of the dead pine'),rec:()=>woNight()>.35?'pollo':null,no:LL('Kelon latvassa ei näy ketään. Joku huhuilee täällä kuulemma öisin – tule takaisin pimeällä.','Nobody is at the top of the dead pine. Someone supposedly hoots here at night – come back after dark.')},
 {id:'k69_korppi',t:'wk',x:2600,y:610,r:44,n:LL('Korppikivi','Raven Rock'),ti:LL('🐦‍⬛ Korppikivi','🐦‍⬛ Raven Rock'),
  get tx(){return LL('Sammaleisen lohkareen päällä istuu korppi ja katsoo sinua kuin olisit vähän myöhässä. ”Krraa”, se sanoo. Kylän vanhat väittävät, että korppi tietää kuun vaiheet.','A raven sits on a mossy boulder and looks at you as if you were slightly late. “Kraa,” it says. The village elders claim the raven knows the phases of the moon.')},
  tx2:LL('Korppi kääntää selkänsä. Se on puhunut tältä viikolta.','The raven turns its back. It has spoken for this week.'),bt:LL('Kysy korpilta','Ask the raven'),sub:LL('+2 inspiraatiota ja vihje (kerran viikossa)','+2 inspiration and a hint (once a week)'),
  fn:()=>{S.insp=cl(S.insp+2);const w=woK69MoonWk();log('good',LL('Korppi raakkui kolme kertaa ja nokkaisi kiveä. Seuraava täysikuu on '+(w===S.week?'tällä viikolla':'viikolla '+w)+'. +2 inspiraatiota.','The raven croaked three times and pecked the rock. The next full moon is '+(w===S.week?'this week':'in week '+w)+'. +2 inspiration.'))}},
 {id:'k69_uv',t:'wk',on:()=>woSeason()!==3&&woNight()>.35,x:WO_K69P.uv[0]+40,y:WO_K69P.uv[1]+30,r:46,n:LL('UV-sienikehä','UV mushroom ring'),ti:LL('🍄 UV-sienikehä','🍄 UV Mushroom Ring'),
  tx:LL('Kuusikorven pimeydessä sienet hohtavat violettina kehänä. Kun astut kehän sisään, jokainen askel sytyttää uuden sienen. Ei mitään outoa, ihan tavallinen torstai metsässä.','In the darkness of Kuusikorpi, mushrooms glow violet in a ring. When you step inside, every step lights up a new mushroom. Nothing strange, just an ordinary Thursday in the forest.'),
  tx2:LL('Sienet ovat jo himmentyneet. Ne tanssivat vain kerran viikossa.','The mushrooms have already dimmed. They only dance once a week.'),bt:LL('Tanssi kehässä','Dance in the ring'),sub:LL('−4 energiaa · +7 inspiraatiota (kerran viikossa)','−4 energy · +7 inspiration (once a week)'),
  fn:()=>{S.energy=cl(S.energy-4);S.insp=cl(S.insp+7);log('good',LL('Tanssit sienikehässä, kunnes viimeinenkin sieni hohti. Kehästä tuli hetkeksi tanssilattia. −4 energiaa, +7 inspiraatiota.','You danced in the mushroom ring until the last mushroom glowed. For a moment the ring became a dance floor. −4 energy, +7 inspiration.'))}},
 {id:'k69_karhu',t:'act',on:()=>woK69Bear(),x:WO_K69P.karhu[0]-60,y:WO_K69P.karhu[1]+20,r:60,n:LL('Karhu!','A bear!'),go:()=>woK69BearDlg()},
 {id:'k69_sato',t:'wk',on:()=>woSeason()===2,x:WO_K69P.sato[0]-10,y:WO_K69P.sato[1]+34,r:40,n:LL('Sadonkorjuujuhla','Harvest festival'),ti:LL('🎃 Sadonkorjuujuhla','🎃 Harvest Festival'),
  tx:LL('Torin laidalla on sadonkorjuupöytä: kurpitsoja, puolukkasurvosta ja Kertun omenapiirakkaa. Pöydän päässä istuu mummo, joka myy piirakkaa ”niin halvalla, että se on melkein lahja”.','At the edge of the square there is a harvest table: pumpkins, mashed lingonberries and Kerttu\'s apple pie. At the end of the table sits a granny selling pie “so cheap it\'s almost a gift”.'),
  tx2:LL('Söit jo piirakkaa tällä viikolla. Kerttu iskee silmää.','You already had pie this week. Kerttu winks.'),bt:LL('Osta piirakkaa','Buy pie'),sub:LL('−3 € · +8 energiaa (kerran viikossa)','−3 € · +8 energy (once a week)'),
  fn:()=>{S.money-=3;S.energy=cl(S.energy+8);log('good',LL('Omenapiirakka oli vielä lämmin. −3 €, +8 energiaa.','The apple pie was still warm. −3 €, +8 energy.'))}});
function woK69BearDlg(){const w=woWk();
 openDlg({title:'🐻 '+LL('Karhu','Bear'),text:LL('Kuusikorven laidalla karhu syö mustikoita selkä sinuun päin. Se ei ole huomannut sinua – tai on, mutta mustikat ovat tärkeämpiä. Oikea karhu kannattaa aina kiertää kaukaa ja rauhallisesti.','At the edge of Kuusikorpi a bear is eating blueberries with its back to you. It has not noticed you – or it has, but the blueberries matter more. Always give a real bear a wide berth and move away calmly.'),
  opts:[{t:LL('Peräänny rauhallisesti ja puhu hiljaa','Back away calmly and speak softly'),sub:w.k69_k?LL('Tehty tällä viikolla','Done this week'):LL('+6 inspiraatiota (kerran viikossa)','+6 inspiration (once a week)'),dis:!!w.k69_k,
   fn:()=>{const w2=woWk();if(w2.k69_k)return;w2.k69_k=1;S.insp=cl(S.insp+6);const o=woS();o.kh=(o.kh|0)+1;log('good',LL('Peräännyit hitaasti ja sanoit karhulle ”hyvää ruokahalua”. Karhu ei vastannut. Sydän hakkasi kolmeasataa. Siitä tulee biisi. +6 inspiraatiota.','You backed away slowly and wished the bear “enjoy your meal”. The bear did not reply. Your heart was pounding at three hundred BPM. That will become a track. +6 inspiration.'));save()}},CLOSE]})}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k69_karhu',e:'🐻',n:LL('Mustikkarauha','Blueberry Truce'),d:LL('Kohtaa Kuusikorven karhu ja peräänny rauhallisesti.','Meet the bear of Kuusikorpi and back away calmly.'),t:'s',c:()=>{try{return(S.wo.kh|0)>=1}catch(e){return false}}}]);

// ---------- K71: uudet kylätapahtumat (metsäalueet ja temppeli) – pelkkää logiikkaa, toimii myös 3D-kylässä ----------
WO_HAP.push(
 {id:'k71_eksy',ok:s=>s!==3,e:'🥾',n:LL('Patikka-Paula','Hiker Paula'),x:650,y:445,look:{hat:'cap',hc:'#7dff6a',shirt:'#e28a2a',hair:'#c8823a'},go(h,v){
  if(h.done)return woHapSay(v,LL('Paula taittelee karttaansa väärin päin. ”Seuraavalla kerralla menen suoraan sinne, minne en ole menossa. Silloin löydän perille.”','Paula folds her map the wrong way. “Next time I\'ll go straight to where I\'m not going. Then I\'ll get there.”'));
  const know=!!(S.wo&&S.wo.seen&&S.wo.seen.z_kallio);
  openDlg({title:v.e+' '+v.n,text:LL('Retkeilijä seisoo kylätiellä kartta ylösalaisin. ”Anteeksi, onko tämä Kalliometsä? Etsin jotain kiveä, jonka vieressä lukee ÄLÄ TYÖNNÄ. Olen kävellyt kolme tuntia ympyrää ja nähnyt saman lehmän neljästi.”','A hiker stands on the village road with her map upside down. “Excuse me, is this Kalliometsä? I\'m looking for a stone with a sign that says DO NOT PUSH. I\'ve walked in circles for three hours and seen the same cow four times.”'),opts:[
   {t:LL('Opasta hänet Kummakivelle','Guide her to Kummakivi'),sub:know?LL('−5 energiaa · +6 fania · +3 inspiraatiota','−5 energy · +6 fans · +3 inspiration'):LL('Et ole vielä käynyt Kalliometsässä','You have not been to Kalliometsä yet'),dis:!know||S.energy<5,fn:()=>{if(h.done||!know||S.energy<5)return;S.energy=cl(S.energy-5);S.fans+=6;S.insp=cl(S.insp+3);woHapEnd(h,LL('Kävelitte Kummakivelle. Paula työnsi kiveä, kiveltä ei kuulunut mitään, ja Paula itki onnesta. Hän lupasi kertoa sinusta koko retkeilyklubille. +6 fania, +3 inspiraatiota.','You walked to Kummakivi. Paula pushed the stone, nothing happened, and Paula wept with joy. She promised to tell the whole hiking club about you. +6 fans, +3 inspiration.'))}},
   {t:LL('Piirrä hänelle kartta','Draw her a map'),sub:LL('+2 inspiraatiota','+2 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+2);woHapEnd(h,LL('Piirsit kartan kauppakuitin taakse. Lehmä tuli katsomaan. +2 inspiraatiota.','You drew a map on the back of a receipt. The cow came to watch. +2 inspiration.'))}},CLOSE]})}},
 {id:'k71_seppo',ok:()=>{try{return !!(S.kp&&S.kp.tp&&S.kp.tp.h)}catch(e){return false}},e:'🔥',n:'Saaga-Seppo'/*nimi*/,x:1180,y:492,look:{hair:'#d8d8d8',shirt:'#6a4a8a'},go(h,v){
  if(h.done)return woHapSay(v,LL('Seppo pakkaa reppuaan. ”Bussi lähtee. Saagat eivät, ne jäävät tänne.”','Seppo packs his rucksack. “The bus leaves. The sagas don\'t – they stay here.”'));
  const best=woHapBest();
  openDlg({title:v.e+' Saaga-Seppo'/*nimi*/,text:LL('Saaga-Seppo on tullut bussilla Sipoosta kylään. Hän istuu torin penkillä nokipannu sylissään. ”Halusin nähdä, millaisessa metsässä sinun bassosi kasvavat. Täälläkin on kiviä, jotka muistavat.”','Saaga-Seppo has come to the village by bus from Sipoo. He sits on a bench in the square with a sooty coffee kettle in his lap. “I wanted to see what kind of forest your basslines grow in. There are stones here that remember too.”'),opts:[
   {t:LL('Kuuntele saagan uusi luku','Listen to a new chapter of the saga'),sub:LL('+5 inspiraatiota','+5 inspiration'),fn:()=>{if(h.done)return;S.insp=cl(S.insp+5);woHapEnd(h,LL('Seppo kertoi, että Lemminkäinen kävi kerran Käkiahossa ja jätti tänne yhden rummun. ”Kummakivi? Ei, se on kansi.” +5 inspiraatiota.','Seppo told you that Lemminkäinen once visited Käkiaho and left a drum here. “Kummakivi? No, that\'s the lid.” +5 inspiration.'))}},
   {t:LL('Soita hänelle paras biisisi','Play him your best track'),sub:best>=50?LL('+10 fania · +2 inspiraatiota','+10 fans · +2 inspiration'):LL('Paras biisisi on vielä keskeneräinen','Your best track is still unfinished'),dis:best<50,fn:()=>{if(h.done||best<50)return;S.fans+=10;S.insp=cl(S.insp+2);woHapEnd(h,LL('Seppo kuunteli silmät kiinni. ”Tuossa on sama kaiku kuin kammiossa.” Hän kertoo siitä kaikille bussissa. +10 fania, +2 inspiraatiota.','Seppo listened with his eyes closed. “That has the same echo as the chamber.” He tells everyone on the bus about it. +10 fans, +2 inspiration.'))}},CLOSE]})}});
