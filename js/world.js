// ================= world.js: ylhäältä kuvattu maailmankartta (kylä, järvi, pelto, metsä) =================
// Julkinen: PLACES, wp, nearPlace(), updWorld(dt), drawWorld(), enterPlace(id), SCREENS.world. Omat globaalit: WO_* / wo*.
// Tallennettava tila: S.wo={rec:[äänitys-id:t],seen:{…},pk:{w,n,got},wk:{w,…},ss:vuodenaika}. Tapahtuma: emit('worec',id,lista).
// K14: kartta laajeni 2000×1400 → 2600×1800 (vanha alue = WO_OW×WO_OH pysyy täsmälleen ennallaan; itäkaista ja eteläkaista ovat syvää metsää, ks. "K14: syvä metsä")
const WO_OW=2000,WO_OH=1400,WO_W=2600,WO_H=1800,WO_GW=130,WO_GH=90,WO_DOOR=30,WO_RECN=16;
const WO_MK=150/WO_W,WO_MHH=Math.ceil(WO_H*WO_MK); // minikartan mittakaava ja korkeus (leveys 150)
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

// ---------- Uudet rakennukset (110x100, kanta (55,92)) ----------
BSPR.label=BSPR.label||mkBld(50,g=>{bWall(g,17,30,76,62,'#1f6f78','rgba(0,0,0,.08)');g.fillStyle='#0f3d44';g.fillRect(13,24,84,8);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(13,24,84,2);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(13,31,84,2);
 g.fillStyle='#15101f';g.beginPath();g.arc(55,19,15,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;[8,11.5].forEach(r=>{g.beginPath();g.arc(55,19,r,0,7);g.stroke()});
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(55,19,13,Math.PI*1.1,Math.PI*1.5);g.lineTo(55,19);g.fill();
 g.fillStyle='#ffb347';g.beginPath();g.arc(55,19,5,0,7);g.fill();g.fillStyle='#15101f';g.beginPath();g.arc(55,19,1.5,0,7);g.fill();
 win(g,24,38);win(g,49,38);win(g,74,38);win(g,24,62);win(g,74,62);
 bDoor(g,47,66,16,26,'#0f3d44');g.fillStyle='#ff5fa8';g.fillRect(39,53,32,10);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(39,60,32,3);txt(g,LL('LEVYT','RECORDS'),55,58.5,'700 8px system-ui','#fff');
 // punainen matto, kultalevyt, postilaatikko, kattovalot
 g.fillStyle='#a8232f';g.fillRect(44,90,22,4);g.fillStyle='#d6362f';g.fillRect(45,90,20,2);
 [[22,52],[34,52],[76,52],[88,52]].forEach(([x,y],i)=>{g.fillStyle='#5a4a1a';g.beginPath();g.arc(x,y+2,4.6,0,7);g.fill();g.fillStyle=i%2?'#ffd84a':'#e8c23a';g.beginPath();g.arc(x,y+2,3.8,0,7);g.fill();g.fillStyle='#15101f';g.fillRect(x-.8,y+1.2,1.6,1.6)});
 g.fillStyle='#6b6b78';g.fillRect(98,76,2,16);g.fillStyle='#d6362f';g.fillRect(94,70,10,7);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(94,75,10,2);g.fillStyle='#fff';g.fillRect(96,72,6,1.5);
 g.fillStyle='rgba(255,255,255,.35)';g.fillRect(13,32,84,1);for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffd84a':'#fff';g.fillRect(17+i*10.5,33,2.5,2.5)}});
BSPR.bar=BSPR.bar||mkBld(48,g=>{bWall(g,17,48,76,44,'#8a3b2e');g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let y=54;y<86;y+=6){g.beginPath();g.moveTo(17,y);g.lineTo(93,y);g.stroke()}
 g.fillStyle='#5a4136';g.fillRect(74,16,8,16);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(74,16,3,16);g.fillStyle='#3a2a22';poly(g,[11,50,24,30,86,30,99,50]);g.fillStyle='#4a362c';poly(g,[11,50,24,30,55,30,55,50]);
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(14,48,82,3);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=1;for(let y=35;y<49;y+=5){g.beginPath();g.moveTo(20,y);g.lineTo(90,y);g.stroke()}
 bDoor(g,47,66,15,26,'#3b2416');
 [23,69].forEach(x=>{g.fillStyle='#3b2416';g.fillRect(x-1.5,58.5,21,17);g.fillStyle='#ffcf6a';g.fillRect(x,60,18,14);g.strokeStyle='#3b2416';g.lineWidth=1.5;g.strokeRect(x,60,18,14);g.fillStyle='rgba(150,90,20,.22)';g.fillRect(x,68,18,6)});
 g.fillStyle='#15101f';g.fillRect(30,35,50,13);g.strokeStyle='#7dff6a';g.lineWidth=.8;g.strokeRect(31,36,48,11);txt(g,LL('BAARI','BAR'),55,42,'700 9px system-ui','#7dff6a');
 g.fillStyle='#ffd84a';g.fillRect(74,63,7,8);g.fillStyle='#fff';g.fillRect(74,61,7,3);
 // kuisti: katos, valoköynnös, tynnyri, roskis, pyörä
 g.fillStyle='#5a4136';g.fillRect(21,56,70,2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(17,51);g.quadraticCurveTo(36,57,55,51);g.quadraticCurveTo(74,57,93,51);g.stroke();
 ['#ff5fa8','#ffd84a','#7dff6a','#4fc3ff','#ffd84a','#ff5fa8','#7dff6a'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(20+i*11.2,i%2?54:53,1.7,0,7);g.fill()});
 g.fillStyle='#7a4a22';g.fillRect(6,78,12,14);g.fillStyle='#4a2e18';g.fillRect(6,81,12,1.5);g.fillRect(6,87,12,1.5);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(7,78,2,14);g.fillStyle='#c9a36a';ell(g,12,78,6,2);
 g.fillStyle='#6d727b';g.fillRect(96,80,9,12);g.fillStyle='#8a8f98';g.fillRect(95,78,11,3);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(101,80,4,12);
 g.strokeStyle='#15101f';g.lineWidth=1.2;g.beginPath();g.arc(30,88,3.5,0,7);g.arc(40,88,3.5,0,7);g.moveTo(30,88);g.lineTo(34,82);g.lineTo(40,88);g.moveTo(34,82);g.lineTo(38,82);g.stroke()});

// ---------- Lampi (vesi, ruokoa, laituri, nuotiokehä) ja matkatoimisto (pysäkki + MATKAT-kyltti) ----------
BSPR.lampi=BSPR.lampi||spr(110,100,g=>{
 g.fillStyle='rgba(30,70,40,.35)';ell(g,55,68,50,26); // ranta
 g.fillStyle='#2b5f7a';ell(g,55,67,43,22);g.fillStyle='#3b84a8';ell(g,53,65,38,18);g.fillStyle='rgba(255,255,255,.18)';ell(g,42,59,16,4);
 g.fillStyle='#4f9a52';[[22,60],[28,72],[84,64]].forEach(a=>{ell(g,a[0],a[1],5,2.2)}); // lummeet
 g.fillStyle='#f4efe0';g.beginPath();g.arc(28,71,1.3,0,7);g.fill();
 g.strokeStyle='#8a8a3a';g.lineWidth=1.4; // ruoko
 for(let i=0;i<9;i++){const x=12+i*2.6,h=14+(i%3)*5;g.beginPath();g.moveTo(x,64);g.lineTo(x+(i%2?1.5:-1.5),64-h);g.stroke();g.fillStyle='#6b4a22';g.fillRect(x+(i%2?.5:-2.5),64-h-3,2,5)}
 g.fillStyle='#8d6239';poly(g,[58,84,70,84,76,64,66,64]);g.fillStyle='#6f4c2b'; // laituri
 for(let y=66;y<84;y+=4)g.fillRect(60+(84-y)*-.3+3,y,12,1.4);g.fillRect(56,84,3,8);g.fillRect(70,84,3,8);
 g.fillStyle='#777'; // nuotiokehä
 for(let i=0;i<8;i++)ell(g,24+Math.cos(i*.785)*9,86+Math.sin(i*.785)*3.6,3,2);
 g.fillStyle='#4a2e18';g.fillRect(17,84,14,2.4);g.fillStyle='#ff9a2e';poly(g,[19,85,24,70,29,85]);g.fillStyle='#ffe07a';poly(g,[22,85,24,76,26.5,85]);
 g.strokeStyle='#5a3d22';g.lineWidth=1.3;g.beginPath();g.moveTo(63,70);g.lineTo(88,50);g.stroke();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.6;g.beginPath();g.moveTo(88,50);g.lineTo(90,62);g.stroke();g.fillStyle='#d6362f';g.beginPath();g.arc(90,63,1.6,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.8;g.beginPath();g.ellipse(90,64,5,1.8,0,0,7);g.stroke();
 g.fillStyle='rgba(20,50,80,.35)';ell(g,48,72,12,3);g.fillStyle='#8d6239';g.fillRect(36,88,10,4);g.fillStyle='#5a3d22';g.fillRect(36,91,10,1.5);
 g.fillStyle='rgba(255,255,255,.22)';ell(g,66,58,9,2.4);ell(g,38,66,7,1.8)});
BSPR.matka=BSPR.matka||mkBld(48,g=>{
 bWall(g,40,46,54,46,'#e9d9b4','rgba(0,0,0,.06)');g.fillStyle='#2a6f8a';poly(g,[34,48,67,30,100,48]);g.fillStyle='rgba(255,255,255,.14)';poly(g,[34,48,67,30,67,48]);
 g.fillStyle='#143d4a';g.fillRect(48,50,38,11);g.strokeStyle='#ffd84a';g.lineWidth=.8;g.strokeRect(49,51,36,9);txt(g,LL('MATKAT','TRAVEL'),67,56.5,'700 8px system-ui','#ffd84a');
 win(g,46,66);bDoor(g,72,66,14,26,'#2a6f8a');g.fillStyle='#ffd84a';g.fillRect(48,82,3,4);
 g.fillStyle='rgba(159,211,238,.5)';g.fillRect(8,58,28,26);g.strokeStyle='#4a5560';g.lineWidth=2;g.strokeRect(8,58,28,26); // pysäkkikatos
 g.fillStyle='#4a5560';g.fillRect(6,54,32,4);g.fillStyle='#8d6239';g.fillRect(11,76,22,3);g.fillRect(12,79,2,7);g.fillRect(30,79,2,7);
 g.fillStyle='#fff';g.fillRect(2,40,12,12);g.fillStyle='#1b5fb5';g.beginPath();g.arc(8,46,4.6,0,7);g.fill();g.fillStyle='#fff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('A',8,48.6);g.textAlign='left';g.fillStyle='#6b6b78';g.fillRect(7.3,52,1.6,40);
 // kori matkalaukku, ruukkukasvi, aikataulutaulu, katoksen kattovalo
 g.fillStyle='#8a2f2d';g.fillRect(90,82,9,9);g.fillStyle='#5a1e1e';g.fillRect(90,85,9,1.2);g.fillStyle='#d8c27a';g.fillRect(93,80,3,2);
 g.fillStyle='#7a4a22';g.fillRect(36,84,7,8);g.fillStyle='#3f9a48';ell(g,39.5,82,6,4.5);g.fillStyle='#5ccf6a';ell(g,38,80.5,3,2.2);
 g.fillStyle='#143d4a';g.fillRect(22,62,9,12);g.fillStyle='#e9d9b4';for(let y=64;y<73;y+=3)g.fillRect(23.5,y,6,1);
 g.fillStyle='#ffe9a0';g.fillRect(19,58,5,2)});

// ---------- K14: Jörön tila: viikinkihenkinen hirsipitkätalo nurmikatolla, studioaitta (näyttöjen sininen hehku), viinitynnyrit ----------
// Savupiippu on kohdassa (41,10): savu piirretään drawWorldissa. Ikkunat ja lyhdyt ovat lämpimiä (yöhehku woLitOf), aitan ikkuna sininen (hehku piirretään erikseen).
BSPR.joro=BSPR.joro||mkBld(52,g=>{
 g.fillStyle='#868b95';g.fillRect(36,12,10,26);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(42,12,4,26);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(36,12,2,26);
 g.fillStyle='rgba(0,0,0,.25)';for(let y=17;y<36;y+=5)g.fillRect(36,y,10,1);g.fillStyle='#5f636c';g.fillRect(34,10,14,3.5);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(38,10,6,1.5);
 bWall(g,9,54,66,38,'#8a5a32','rgba(40,22,8,.38)');
 for(let y=58;y<90;y+=6)[9,75].forEach(x=>{g.fillStyle='#b88650';g.beginPath();g.ellipse(x,y,3.4,2.6,0,0,7);g.fill();g.strokeStyle='#4a2c14';g.lineWidth=.8;g.stroke();g.fillStyle='#4a2c14';g.fillRect(x-.5,y-.5,1,1)});
 // nurmikatto: turve, saumapalkki, tupsuja ja kukkia
 g.fillStyle='#3f7a3a';poly(g,[3,57,17,33,67,33,81,57]);g.fillStyle='#5a9a48';poly(g,[17,33,67,33,70,40,14,40]);g.fillStyle='#2e5e2c';poly(g,[3,57,81,57,79,52,5,52]);
 g.fillStyle='#5a3d22';g.fillRect(3,56,78,3);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(3,58,78,1.2);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(3,56,78,1);
 g.strokeStyle='#2a5a2a';g.lineWidth=1;g.beginPath();[[12,50],[22,44],[34,38],[44,48],[52,42],[64,46],[72,52],[28,52],[58,36],[40,54],[20,54],[66,40]].forEach(([x,y])=>{g.moveTo(x,y);g.lineTo(x-1,y-4);g.moveTo(x,y);g.lineTo(x+1.5,y-3.5)});g.stroke();
 [[30,45,'#ffd84a'],[50,50,'#fff'],[62,44,'#ff7ad1'],[16,52,'#ffd84a'],[44,38,'#fff'],[70,50,'#c66bff']].forEach(([x,y,c])=>{g.fillStyle=c;g.fillRect(x,y,2,2)});
 // harjapalkki ja lohikäärmeenpäät (ristikkäiset kaarteet)
 g.strokeStyle='#4a2c14';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(16,34);g.lineTo(67,34);g.stroke();
 g.lineWidth=1.8;g.beginPath();g.moveTo(15,35);g.quadraticCurveTo(10,27,15,22);g.moveTo(15,35);g.quadraticCurveTo(19,28,22,25);g.moveTo(68,35);g.quadraticCurveTo(73,27,68,22);g.moveTo(68,35);g.quadraticCurveTo(64,28,61,25);g.stroke();g.lineCap='butt';
 // ikkunat luukkuineen, ovi, kuisti ja lyhdyt
 [15,57].forEach(x=>{win(g,x,66);g.fillStyle='#8a2f2d';g.fillRect(x-5,66,3,12);g.fillRect(x+14,66,3,12);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x-5,66,1,12);g.fillRect(x+14,66,1,12)});
 bDoor(g,35,68,14,23,'#5a3a1e');g.fillStyle='#2a2a30';g.fillRect(35,72,14,1.6);g.fillRect(35,82,14,1.6);
 g.fillStyle='#8a8f98';g.fillRect(32,90,20,3);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(32,92,20,1);
 g.fillStyle='#5a3d22';poly(g,[27,66,57,66,54,61,30,61]);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(27,66,30,1.6);g.strokeStyle='#e8c070';g.lineWidth=.9;g.beginPath();for(let i=0;i<6;i++){const x=32+i*4.2;g.moveTo(x,62.5);g.lineTo(x+1.2,64.8);g.moveTo(x+1.2,62.5);g.lineTo(x,64.8)}g.stroke();
 [31,53].forEach(x=>{g.strokeStyle='#2a2a30';g.lineWidth=.8;g.beginPath();g.moveTo(x,67);g.lineTo(x,69);g.stroke();g.fillStyle='#2a2a30';g.fillRect(x-2.5,69,5,7);g.fillStyle='#ffd070';g.fillRect(x-1.7,70.2,3.4,4.6);g.fillStyle='#fff4c0';g.fillRect(x-.8,71,1.6,2.2)});
 // studioaitta: ikkunassa sininen näyttöhehku, antenni, johto taloon ja Epätikis-kultalevy seinällä
 g.fillStyle='#34303c';poly(g,[77,66,84,55,106,55,108,66]);g.fillStyle='#4a4455';poly(g,[84,55,106,55,107,58,83,58]);
 bWall(g,80,64,24,28,'#6a4a2c','rgba(0,0,0,.25)');
 g.fillStyle='#2a2a30';g.fillRect(85,68,14,12);g.fillStyle='#2a6fd8';g.fillRect(86,69,12,10);g.fillStyle='#5aa6ff';g.fillRect(86,69,12,4);g.strokeStyle='#d8ecff';g.lineWidth=.9;g.beginPath();g.moveTo(87,75);g.lineTo(89,72);g.lineTo(91,77);g.lineTo(93,71);g.lineTo(95,76);g.lineTo(97,73);g.stroke();
 g.fillStyle='rgba(255,255,255,.3)';g.fillRect(86,69,3,1);g.fillStyle='#3a2a1a';g.fillRect(85,80,14,1.6);
 g.strokeStyle='#2a2530';g.lineWidth=1;g.beginPath();g.moveTo(101,55);g.lineTo(101,43);g.moveTo(98,39);g.lineTo(101,43);g.lineTo(104,39);g.moveTo(101,47);g.quadraticCurveTo(86,52,67,35);g.stroke();
 g.fillStyle='#3a2a1a';g.fillRect(81,82,9,9);g.fillStyle='#8a6a2a';g.fillRect(81,82,9,1);g.fillStyle='#ffd84a';g.beginPath();g.arc(85.5,86.5,3.4,0,7);g.fill();g.fillStyle='#b8860b';g.beginPath();g.arc(85.5,86.5,1.2,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(83.2,84.2,1.6,1);
 // viinitynnyrit
 [[1,77,10,14],[11,83,9,9]].forEach(([x,y,w,h])=>{g.fillStyle='#8a5a2a';g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+w*.65,y,w*.35,h);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x,y,2,h);g.fillStyle='#3a2a1a';g.fillRect(x,y+h*.25,w,1.4);g.fillRect(x,y+h*.7,w,1.4);g.fillStyle='#c9a36a';g.beginPath();g.ellipse(x+w/2,y,w/2,1.9,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+w/2-.6,y+h*.45,1.2,2.4)});
});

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
const woInLake=(x,y)=>!woOnIsle(x,y)&&WO_LAKE.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1);
const woInBog=(x,y)=>WO_BOG.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1);
const woInRock=(x,y)=>WO_ROCKS.some(e=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<1);
// K14: syvän metsän puutiheys (vanha alue käyttää woDens-funktiota sellaisenaan): reunoilla tiheä kehys, sisällä harvempaa kuin vanhassa reunassa
function woDens2(x,y){return x<50||y<50||x>WO_W-50||y>WO_H-50?.62:x<110||y<110||x>WO_W-110||y>WO_H-110?.4:.27}
function woDens(x,y){return x<50||y<50||x>WO_OW-50||y>WO_OH-50?.62:y<170?.3:x>1430&&(y>540||y<240)?.27:x>1780?.27:x<205?.2:y>1325?.3:x<1000&&y>1255?.2:y>200&&y<560&&x>280&&x<1720?.018:.04}

// ---------- Vuodenaika, vuorokausi, sää ----------
const WO_SEAS=[LL('Kevät','Spring'),LL('Kesä','Summer'),LL('Syksy','Autumn'),LL('Talvi','Winter')],WO_NMAX=[.44,.2,.46,.46],WO_WXN={clear:LL('pouta','clear'),rain:LL('sadetta','rain'),fog:LL('sumua','fog'),snow:LL('lumisadetta','snowfall')};
let woDay=.34,woBuilt=-1,woToastT=0,woToastS='',woHints=true,woTrip=0,woLit=false,woNearC=null,woPkC=null,woBite=0,woBiteW=-1;
let WO_GND=null,WO_MINI=null,WO_TSPR=[];
// kosketus: woAuto = napautettu kohde ({n:hahmo}|{q:poi}), johon kävellään ja jonka kanssa toimitaan perillä; woVisC = viikon vieraiden välimuisti
// näkymän koko maailmayksiköissä (VW×VH) ja piirtoskaala (VZ = canvas-pikseliä / yksikkö). Työpöydällä aina W×H ja 1; mobile.js asettaa mobiilissa näytön kuvasuhteen mukaan. woTopL/woTopR: HUD-peitto (yksikköjä) vasemmassa/oikeassa yläkulmassa.
let VW=W,VH=H,VZ=1,woTopL=0,woTopR=0;
let woAuto=null,woVisC=null,woFilt=false;const WO_NONE=[],woMb=()=>typeof MB!=='undefined'&&!!MB,woFs=n=>woMb()?Math.max(16,n):n;
function woWoy(){return((((S&&S.week)||1)-1+19)%52+52)%52+1} // pelin viikko 1 = kalenteriviikko 20 (loppukevät)
function woSeason(){if(typeof caSeason==='function')return caSeason(); // yksi kalenteri koko pelille (career.js: 48 vk vuosi)
 const w=woWoy();return w>=22&&w<=35?1:w>=36&&w<=47?2:w>=12&&w<=21?0:3} // 0 kevät,1 kesä,2 syksy,3 talvi
function woHash(a,b){let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function woWeather(){const s=woSeason(),r=woHash((S&&S.week)||1,7);
 return s===3?(r<.4?'snow':r<.5?'fog':'clear'):s===1?(r<.2?'rain':r<.3?'fog':'clear'):s===2?(r<.4?'rain':r<.62?'fog':'clear'):(r<.3?'rain':r<.45?'fog':'clear')}
function woNight(){const c=Math.cos(woDay*6.2832),s=woSeason(),k=s===1?(c-.8)/.2:s===3?(c+.42)/.5:(c+.05)/.5;return Math.max(0,Math.min(1,k))} // 0 päivä … 1 pimein
function woAurora(){return woSeason()===3&&woWeather()==='clear'&&woNight()>.5}
function woClock(s){const d=woDay;return d<.2||d>=.88?(s===1?LL('yötön yö','midnight sun'):LL('yö','night')):d<.3?LL('aamu','dawn'):d<.45?LL('aamupäivä','morning'):d<.62?LL('päivä','day'):d<.78?LL('ilta','evening'):LL('iltahämärä','dusk')}

// ---------- Tallennettava tila ----------
function woS(){const o=S.wo&&typeof S.wo==='object'?S.wo:(S.wo={});if(!Array.isArray(o.rec))o.rec=[];if(!o.seen||typeof o.seen!=='object')o.seen={};return o}
function woPk(){const o=woS();if(!o.pk||o.pk.w!==S.week||!o.pk.got)o.pk={w:S.week,n:0,got:{}};return o.pk}
function woWk(){const o=woS();if(!o.wk||o.wk.w!==S.week)o.wk={w:S.week};return o.wk}
function woToast(t){woToastS=t;woToastT=2.8}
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
function woYear(){return Math.floor((Math.max(1,(S&&S.week)||1)-1)/48)+1}
function woNextGig(){try{if(!S||!Array.isArray(S.offers))return null;let b=null;for(const o of S.offers)if(o&&o.acc&&o.w>=S.week&&(!b||o.w<b.w))b=o;return b}catch(e){return null}}
// sadonkorjuujuhla: syksyn 4. viikko joka vuosi
function woFest(){const w=(S&&S.week)||1;return woSeason()===2&&(w-1)%12===3}
// logo canvasille: esirenderöity pcLogoImg (mono = yksivärinen); palauttaa false jos ei saatavilla
function woLogo(g,x,y,w,h,mono){try{if(typeof pcLogoImg==='function'){const im=pcLogoImg(w,h,mono?{mono}:undefined);if(im){g.drawImage(im,x,y,w,h);return true}}}catch(e){}return false}
// pelaajasidonnaisten kuvien välimuisti: tyhjenee kun hahmo/logo muuttuu (emit('pc'))
let WO_PCC={};
function woPcKey(){let v=0;try{if(typeof pcLogoVer==='function')v=pcLogoVer()}catch(e){}return woArt()+'|'+v}
function woPcSpr(id,w,h,fn){const k=woPcKey();if(WO_PCC.k!==k)WO_PCC={k};return WO_PCC[id]||(WO_PCC[id]=spr(w,h,fn))}
// nimikyltti: tumma levy, artistinimi sovitettuna leveyteen
function woPlate(w,h,col){return woPcSpr('pl'+w+col,w,h,g=>{const t=woArt();g.fillStyle='#15101f';g.beginPath();g.roundRect(0,0,w,h,2);g.fill();g.strokeStyle=col;g.lineWidth=.8;g.strokeRect(1,1,w-2,h-2);
 if(t){let f=Math.round(h*.62);g.font='700 '+f+'px system-ui,sans-serif';const tw=+g.measureText(t).width||w;if(tw>w-6){f=Math.max(4,Math.floor(f*(w-6)/tw));g.font='700 '+f+'px system-ui,sans-serif'}g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,w/2,h/2+.5)}})}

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
function woKokko(){const w=(S&&S.week)||1,k=(w-1)%12;return woSeason()===1&&k>=5&&k<=6} // juhannusviikot: kesän 6. ja 7. viikko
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
 {id:'joulu',t:'wk',on:()=>woSeason()===3,x:868,y:496,r:40,n:LL('Kylän joulukuusi','Village Christmas Tree'),ti:LL('🎄 Joulukuusi','🎄 Christmas Tree'),tx:LL('Kylän aukiolla on koristeltu kuusi. Valot vilkkuvat satunnaisessa 7/8-tahdissa, mikä ei ole tarkoituksellista, mutta kuulostaa hyvältä.','A decorated spruce stands on the village square. The lights blink in a random 7/8 time, which is not intentional but sounds good.'),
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

// ---------- Kiinteät esineet (piirto y-lajiteltuna; b = estettyjen ruutujen määrä, l = valo yöllä) ----------
function woPLamp(g,e){const x=e.x,y=e.y;shadow(g,x,y,6);g.fillStyle='#34343e';g.fillRect(x-1.5,y-44,3,44);g.fillRect(x-5,y-46,10,3);g.fillStyle=woLit?'#fff1b8':'#aab0ba';g.beginPath();g.arc(x,y-41,4,0,7);g.fill()}
function woPWell(g,e){const x=e.x,y=e.y;shadow(g,x,y,16);g.fillStyle='#8a8f98';g.fillRect(x-12,y-14,24,14);g.fillStyle='#6d727b';for(let i=0;i<3;i++)g.fillRect(x-10+i*8,y-9,4,3);g.fillStyle='#1c2a3a';ell(g,x,y-14,10,3.5);
 g.fillStyle='#6b4a22';g.fillRect(x-12,y-36,3,24);g.fillRect(x+9,y-36,3,24);g.fillStyle='#a83c3a';poly(g,[x-17,y-34,x,y-46,x+17,y-34])}
function woPFlag(g,e,t){const x=e.x,y=e.y;shadow(g,x,y,6);g.fillStyle='#e8e8ee';g.fillRect(x-1.5,y-78,3,78);g.fillStyle='#ffd84a';g.beginPath();g.arc(x,y-79,3,0,7);g.fill();
 for(let i=0;i<6;i++){const w=Math.sin(t*4-i*.8)*2.2*(i/5),fx=x+2+i*5.5,c=i===1||i===2;g.fillStyle=c?'#2d5fbf':'#f4f4f4';g.fillRect(fx,y-76+w,6,22);if(!c){g.fillStyle='#2d5fbf';g.fillRect(fx,y-68+w,6,6)}}}
function woPTractor(g,e,t,s){const x=e.x,y=e.y,j=Math.sin(t*23)*.7;shadow(g,x,y,30);
 if(s===3){g.fillStyle='#5f7f9a';poly(g,[x-30,y,x-24,y-30,x+4,y-40,x+26,y-22,x+30,y]);g.fillStyle='#f4f9ff';poly(g,[x-24,y-30,x+4,y-40,x+26,y-22,x+10,y-30,x-10,y-28]);return}
 g.fillStyle='#c0392b';g.fillRect(x-4,y-26+j,30,14);g.fillRect(x-22,y-40+j,20,28);g.fillStyle='#9fe8ff';g.fillRect(x-19,y-37+j,14,11);g.fillStyle='#333';g.fillRect(x+18,y-38+j,3,13);
 g.fillStyle='#1c1c22';g.beginPath();g.arc(x-14,y-9,11,0,7);g.fill();g.beginPath();g.arc(x+17,y-6,7,0,7);g.fill();g.fillStyle='#d8b23a';g.beginPath();g.arc(x-14,y-9,4.5,0,7);g.fill();g.beginPath();g.arc(x+17,y-6,3,0,7);g.fill();
 for(let k=0;k<3;k++){const a=(t*.9+k/3)%1;g.fillStyle='rgba(60,60,60,'+(.4*(1-a)).toFixed(2)+')';g.beginPath();g.arc(x+19+a*8,y-42-a*26,2+a*5,0,7);g.fill()}}
function woPScare(g,e,t){const x=e.x,y=e.y,w=Math.sin(t*1.5)*2;shadow(g,x,y,9);g.fillStyle='#6b4a22';g.fillRect(x-1.5,y-40,3,40);g.fillRect(x-16,y-32+w*.3,32,3);
 g.fillStyle='#b5552a';g.fillRect(x-8,y-33,16,16);g.fillStyle='#e8d9a0';g.beginPath();g.arc(x,y-40,6,0,7);g.fill();g.fillStyle='#3b2416';poly(g,[x-10,y-44,x,y-56,x+10,y-44]);g.fillStyle='#15101f';g.fillRect(x-3,y-41,2,2);g.fillRect(x+1,y-41,2,2)}
function woPLaavu(g,e){const x=e.x,y=e.y;shadow(g,x,y,30);g.fillStyle='#5a3d22';g.fillRect(x-28,y-30,4,30);g.fillRect(x+24,y-30,4,30);g.fillStyle='#7a5230';poly(g,[x-32,y-28,x+32,y-28,x+26,y-6,x-26,y-6]);
 g.fillStyle='#8d6239';poly(g,[x-32,y-28,x+32,y-28,x+28,y-35,x-28,y-35]);g.fillStyle='#3a2a1a';g.fillRect(x-22,y-8,44,5)}
function woPFire(g,e,t){const x=e.x,y=e.y,f=Math.sin(t*11)*2;g.fillStyle='#777';for(let i=0;i<6;i++)ell(g,x+Math.cos(i*1.05)*10,y-3+Math.sin(i*1.05)*4,3,2);g.fillStyle='#4a2e18';g.fillRect(x-8,y-5,16,3);
 g.fillStyle='#ff9a2e';poly(g,[x-6,y-4,x+f*.5,y-20-f,x+6,y-4]);g.fillStyle='#ffe07a';poly(g,[x-3,y-4,x-f*.4,y-12+f,x+3,y-4])}
function woPTower(g,e){const x=e.x,y=e.y;shadow(g,x,y,18);g.strokeStyle='#6b4a22';g.lineWidth=3;[[-14,0,-10,-56],[14,0,10,-56],[-14,0,10,-30],[14,0,-10,-30]].forEach(a=>{g.beginPath();g.moveTo(x+a[0],y+a[1]);g.lineTo(x+a[2],y+a[3]);g.stroke()});
 g.fillStyle='#8d6239';g.fillRect(x-16,y-60,32,5);g.fillRect(x-16,y-72,3,12);g.fillRect(x+13,y-72,3,12);g.fillStyle='#5a3d22';poly(g,[x-20,y-72,x,y-86,x+20,y-72])}
function woPStump(g,e,t){const x=e.x,y=e.y,a=(t*.5)%1;shadow(g,x,y,13);g.fillStyle='#6b4a22';g.fillRect(x-10,y-16,20,16);g.fillStyle='#c9a36a';ell(g,x,y-16,10,4);
 g.fillStyle='#15101f';g.fillRect(x-5,y-11,2,2);g.fillRect(x+3,y-11,2,2);ell(g,x,y-5,2.5,1.5+Math.abs(Math.sin(t*3))*1.5);
 txt(g,'♪',x+12+Math.sin(t*2)*4,y-22-a*22,'700 12px system-ui','rgba(255,216,74,'+(1-a).toFixed(2)+')')}
function woPCar(g,e){const x=e.x,y=e.y;shadow(g,x,y,30);g.fillStyle='#8a4a2a';g.beginPath();g.roundRect(x-30,y-18,60,15,4);g.fill();g.fillStyle='#6f3a20';g.beginPath();g.roundRect(x-20,y-30,38,14,4);g.fill();
 g.fillStyle='#31424a';g.fillRect(x-16,y-27,13,9);g.fillRect(x,y-27,14,9);g.fillStyle='#1c1c22';g.beginPath();g.arc(x-18,y-4,6,0,7);g.fill();g.beginPath();g.arc(x+18,y-4,6,0,7);g.fill();
 g.fillStyle='#3f8a45';ell(g,x-8,y-30,10,3);ell(g,x+22,y-17,7,2.5);
 if(woTier()>=3)woLogo(g,x-12,y-17,24,11,'#ff5fa8')} // fanien spraymaalaama logo romun kyljessä
function woPTrafo(g,e){const x=e.x,y=e.y;shadow(g,x,y,13);g.fillStyle='#5a3d22';g.fillRect(x-2,y-58,4,58);g.fillRect(x-14,y-56,28,3);g.fillStyle='#7d8590';g.fillRect(x-9,y-44,18,22);
 g.fillStyle='#ffd84a';poly(g,[x,y-42,x-7,y-29,x+7,y-29]);txt(g,'!',x,y-33.5,'700 9px system-ui','#15101f');
 if(woTier()>=2){g.save();g.translate(x-1,y-24);g.rotate(.08);woLogo(g,-6,-4,12,7,'#ffffff');g.restore()}} // tarra muuntajan kyljessä
function woPAnt(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,16);g.fillStyle=s===3?'#eef4fa':'#7a5a36';poly(g,[x-16,y,x-5,y-17,x+4,y-19,x+16,y]);if(s===3)return;
 g.fillStyle='#2a1a10';for(let i=0;i<7;i++){const a=(t*.25+i/7)%1;g.fillRect(x-14+a*28,y-2-Math.sin(a*3.14)*14+(i%3),1.5,1.5)}}
function woPBig(g,e,t,s){g.drawImage(WO_TSPR[2],e.x-36,e.y-87,72,96);if(s<2){const x=e.x+13,y=e.y-52+Math.sin(t*2)*.8;g.fillStyle='#6f7680';ell(g,x,y,5,3);g.beginPath();g.arc(x+4,y-2,2.5,0,7);g.fill();g.fillStyle='#ffb347';g.fillRect(x+6,y-2.5,3,1.5)}}
function woPSign(g,e){const x=e.x,y=e.y;g.fillStyle='rgba(0,0,0,.3)';ell(g,x,y,7,2.5);g.fillStyle='#6b4a22';g.fillRect(x-1.5,y-24,3,24);g.fillStyle='#c9a36a';g.fillRect(x-11,y-30,22,12);
 g.strokeStyle='#6b4a22';g.lineWidth=1;g.strokeRect(x-11,y-30,22,12);g.fillStyle='#6b4a22';g.fillRect(x-7,y-27,14,1.5);g.fillRect(x-7,y-23,10,1.5);
 if(e.sid==='s_tori'&&woNextGig()){ // sovitun keikan juliste ilmoitustaululla
  g.fillStyle='#f4f0e0';g.fillRect(x+3,y-33,10,13);g.fillStyle='#ff5fa8';g.fillRect(x+3,y-33,10,3);g.fillStyle='#d6362f';g.fillRect(x+7.5,y-34,1.6,1.6);
  if(!woLogo(g,x+4,y-29,8,5,'#15101f')){g.fillStyle='#15101f';g.fillRect(x+4.5,y-28,7,1);g.fillRect(x+4.5,y-25.5,5,1)}}}
function woPBox(g,e){const x=e.x,y=e.y;g.fillStyle='rgba(0,0,0,.3)';ell(g,x,y,6,2.2);g.fillStyle='#6b4a22';g.fillRect(x-1.5,y-18,3,18);g.fillStyle='#e8c23a';g.fillRect(x-7,y-26,14,9);g.fillStyle='#15101f';g.fillRect(x-4,y-23,8,1.5)}
function woPSnowman(g,e,t,s){if(s!==3)return;const x=e.x,y=e.y;shadow(g,x,y,11);g.fillStyle='#f6faff';g.beginPath();g.arc(x,y-9,10,0,7);g.fill();g.beginPath();g.arc(x,y-23,7,0,7);g.fill();g.beginPath();g.arc(x,y-33,5,0,7);g.fill();
 g.fillStyle='#15101f';g.fillRect(x-2.5,y-35,1.5,1.5);g.fillRect(x+1,y-35,1.5,1.5);g.fillRect(x-9,y-39.5,18,2.5);g.fillRect(x-5,y-45,10,6);g.fillStyle='#ff8a2a';poly(g,[x,y-33,x+7,y-32,x,y-31])}
function woPShroom(g,e,t){const x=e.x,y=e.y,k=.5+.5*Math.sin(t*2.2);g.fillStyle='rgba(125,255,106,'+(.12+.14*k).toFixed(2)+')';ell(g,x,y-8,22+k*5,14+k*3);mush(g,x,y,.5);
 g.fillStyle='rgba(198,107,255,'+(.3+.4*k).toFixed(2)+')';[[-4,-13],[3,-16],[0,-11]].forEach(a=>{g.beginPath();g.arc(x+a[0],y+a[1],1.6,0,7);g.fill()})}
function woPCache(g,e){const x=e.x,y=e.y;shadow(g,x,y,10);g.fillStyle='#6b4a22';g.fillRect(x-8,y-12,16,12);g.fillStyle='#c9a36a';ell(g,x,y-12,8,3);g.fillStyle='#1c1410';ell(g,x+1,y-4,4,3);g.fillStyle='#4fc3ff';g.fillRect(x-1,y-5,4,2.5)}
function woPBoat(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,20);g.fillStyle=s===3?'#eef4fa':'#8d6239';poly(g,[x-22,y-8,x+22,y-8,x+15,y,x-15,y]);g.fillStyle='#5a3d22';g.fillRect(x-22,y-10,44,3);if(s!==3){g.fillRect(x-6,y-8,2,6);g.fillRect(x+5,y-8,2,6)}}
// ---------- K11: pihojen pikkutavara (aidat, kukkapenkit, pyykkinaru, polttopuut, lyhdyt), joulukuusi, kokko, lehmät, kelo ja uudet salapaikat ----------
function woPDeco(g,e,t,s){const x=e.x,y=e.y,k=e.k2,w=s===3;
 if(k==='bed'){g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+1,15,4);g.fillStyle='#6b4a22';g.fillRect(x-14,y-5,28,6);g.fillStyle='#4a3119';g.fillRect(x-14,y-1,28,2);
  if(w){g.fillStyle='#f4f9ff';g.fillRect(x-13,y-8,26,4);ell(g,x,y-8,13,3)}
  else{g.fillStyle=s===2?'#6a5a2a':'#2f7a3a';ell(g,x,y-6,13,4);const c=s===2?['#c4561f','#e8c23a','#9a3a1a']:s===0?['#ff9ad1','#ffd84a','#fff']:['#ff5fa8','#ffd84a','#fff','#c66bff'];for(let i=0;i<7;i++){g.fillStyle=c[i%c.length];g.fillRect(x-11+i*3.6,y-9-(i%3),2.2,2.2)}}}
 else if(k==='fence'){const n=e.n||5;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-2,y,n*12+4,2.5);
  for(let i=0;i<=n;i++){g.fillStyle='#e8dcc0';g.fillRect(x+i*12-1.5,y-15,3,16);g.fillStyle='#fff';g.fillRect(x+i*12-1.5,y-15,3,1.5)}
  g.fillStyle='#d8caa5';g.fillRect(x,y-12,n*12,2);g.fillRect(x,y-6,n*12,2);if(w){g.fillStyle='#f6faff';g.fillRect(x-1,y-16.5,n*12+2,2.5);for(let i=0;i<=n;i++)g.fillRect(x+i*12-2.5,y-17.5,5,2)}}
 else if(k==='wood'){shadow(g,x,y,15);g.fillStyle='#4a3119';g.fillRect(x-14,y-3,28,3);
  for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const lx=x-12+r*3+i*6,ly=y-6-r*5;g.fillStyle='#8d6239';g.beginPath();g.arc(lx,ly,3.2,0,7);g.fill();g.fillStyle='#c9a36a';g.beginPath();g.arc(lx,ly,2,0,7);g.fill();g.fillStyle='#6b4a22';g.fillRect(lx-.5,ly-.5,1,1)}
  if(w){g.fillStyle='#f6faff';ell(g,x,y-19,13,3)}}
 else if(k==='line'){const L=44,sw=w?0:Math.sin(t*1.6+x)*1.6;g.fillStyle='rgba(0,0,0,.2)';ell(g,x+L/2,y+1,L/2,3);g.fillStyle='#5a3d22';g.fillRect(x-1.5,y-34,3,34);g.fillRect(x+L-1.5,y-34,3,34);
  g.strokeStyle='#d8d8de';g.lineWidth=1;g.beginPath();g.moveTo(x,y-32);g.quadraticCurveTo(x+L/2,y-28,x+L,y-32);g.stroke();
  const cl=['#ff5fa8','#4fc3ff','#f4f4f4','#ffd84a'];for(let i=0;i<4;i++){const px=x+6+i*9.5,h=i%2?12:9;g.fillStyle=cl[i];poly(g,[px,y-30,px+7,y-30,px+7+sw,y-30+h,px+sw,y-30+h]);if(w){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(px,y-30,7,2)}}}
 else if(k==='lant'){g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y,4,1.6);g.fillStyle='#4a3119';g.fillRect(x-1,y-22,2,22);g.fillRect(x-4,y-24,8,2);g.fillStyle=woLit?'#ffd36a':'#c9a36a';g.fillRect(x-3,y-21,6,7);g.fillStyle='#4a3119';g.fillRect(x-3.5,y-22,7,1.5);g.fillRect(x-3.5,y-14,7,1.2);if(w){g.fillStyle='#f6faff';g.fillRect(x-4.5,y-25.5,9,2)}}}
function woPXmas(g,e,t,s){if(s!==3)return;const x=e.x,y=e.y;shadow(g,x,y,14);g.fillStyle='#4a3119';g.fillRect(x-2,y-6,4,6);
 g.fillStyle='#14502d';poly(g,[x-16,y-6,x,y-34,x+16,y-6]);g.fillStyle='#1b6337';poly(g,[x-13,y-22,x,y-46,x+13,y-22]);g.fillStyle='#237a44';poly(g,[x-9,y-38,x,y-58,x+9,y-38]);
 g.fillStyle='#fff';poly(g,[x-14,y-6,x-6,y-18,x,y-6]);poly(g,[x-8,y-24,x-3,y-34,x+2,y-24]);g.fillStyle='#fff7c0';poly(g,[x,y-66,x+3,y-60,x-3,y-60]);
 const c=['#ff5f5f','#ffd84a','#4fc3ff','#7dff6a'],ph=(t*2)|0;for(let i=0;i<10;i++){const a=i/10,yy=y-10-a*46,xx=x+Math.sin(i*2.2)*(14-a*13);g.fillStyle=((i+ph)%3)!==0?c[i&3]:'#6a6a6a';g.fillRect(xx-1.2,yy,2.4,2.4)}}
function woPKokko(g,e,t){if(!woKokko())return;const x=e.x,y=e.y;shadow(g,x,y,28);g.fillStyle='#777';for(let i=0;i<9;i++)ell(g,x+Math.cos(i*.7)*20,y-2+Math.sin(i*.7)*7,4,2.6);
 g.fillStyle='#5a3d22';poly(g,[x-18,y-1,x-12,y-14,x-4,y-26,x+4,y-26,x+12,y-14,x+18,y-1]);g.fillStyle='#4a2e18';for(let i=0;i<4;i++)g.fillRect(x-14+i*8,y-12-(i%2)*4,2,12);
 for(let k=0;k<6;k++){const f=Math.sin(t*9+k*1.9)*3,bx=x-14+k*5.6,hh=26+(k%3)*8+f*2;g.fillStyle=k%2?'#ff7a1e':'#ff9a2e';poly(g,[bx-4,y-14,bx+f*.4,y-14-hh,bx+4,y-14]);g.fillStyle='#ffe07a';poly(g,[bx-2,y-14,bx-f*.3,y-14-hh*.55,bx+2,y-14])}
 for(let i=0;i<5;i++){const a=(t*.7+i/5)%1;g.fillStyle='rgba(255,200,90,'+(1-a).toFixed(2)+')';g.fillRect(x-8+Math.sin(a*6+i*2)*12,y-34-a*40,1.6,1.6)}}
function woPCow(g,e,t,s){if(s!==1&&s!==2)return;const x=e.x,y=e.y,d=e.d||1,h=Math.max(0,Math.sin(t*.8+x*.1))*5,hx=x+d*16;shadow(g,x,y,19);g.fillStyle='#f4f4f4';g.fillRect(x-14,y-23,28,14);g.fillStyle='#15101f';ell(g,x-4,y-18,5,3.5);ell(g,x+7,y-14,4,3);
 g.fillStyle='#f4f4f4';[-13,-6,5,11].forEach(o=>g.fillRect(x+o,y-10,3,10));g.fillStyle='#e9c8c8';g.fillRect(x-4,y-11,7,3);
 g.fillStyle='#f4f4f4';g.fillRect(hx-4,y-24+h,8,10);g.fillStyle='#e8a0a0';g.fillRect(hx-4+(d>0?3:0),y-17+h,5,3);g.fillStyle='#c9b28a';g.fillRect(hx-4,y-26+h,2,3);g.fillRect(hx+2,y-26+h,2,3);g.fillStyle='#15101f';g.fillRect(hx-1+d*2,y-21+h,1.5,1.5);
 g.strokeStyle='#f4f4f4';g.lineWidth=1.5;g.beginPath();g.moveTo(x-d*14,y-21);g.lineTo(x-d*18,y-12+Math.sin(t*2+x)*2);g.stroke();
 g.fillStyle='#ffd84a';const bw=Math.sin(t*3+x)*1;g.beginPath();g.arc(x+d*10+bw,y-14+h*.5,2,0,7);g.fill()}
function woPKelo(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,12);g.fillStyle='#6b5a46';g.fillRect(x-6,y-70,12,70);g.fillStyle='#4d3f31';g.fillRect(x+1,y-70,5,70);g.fillStyle='#8a7a64';poly(g,[x-6,y-70,x-2,y-78,x+6,y-70]);
 g.fillStyle='#2a2018';g.fillRect(x-4,y-42,5,7);g.fillRect(x-5,y-22,3,4);g.strokeStyle='#4d3f31';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y-56);g.lineTo(x-14,y-62);g.moveTo(x+6,y-48);g.lineTo(x+13,y-53);g.stroke();
 if(s===3){g.fillStyle='#f6faff';ell(g,x,y-70,7,2);return}
 if(woNight()<.5){const pk=(t*.5)%3<1.4&&Math.sin(t*30)>0,by=y-50-Math.sin(t*.35)*4;g.fillStyle='#15101f';ell(g,x+7,by,3,5);g.fillStyle='#f4f4f4';ell(g,x+8.5,by+1,1.4,3.5);g.fillStyle='#d6362f';g.fillRect(x+6,by-7,4,2);
  g.fillStyle='#15101f';g.beginPath();g.arc(x+9+(pk?2:0),by-5,2.6,0,7);g.fill();g.fillStyle='#ffd84a';g.fillRect(x+11+(pk?2:0),by-5.5,3,1);if(pk){g.fillStyle='#c9a36a';g.fillRect(x+15,by-4+((t*40)%7),1.5,1.5)}}}
function woPStrike(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,13);g.fillStyle='#2a2320';g.fillRect(x-7,y-54,14,54);g.fillStyle='#15101f';poly(g,[x-7,y-54,x-1,y-30,x+1,y-54]);g.fillStyle='#4a3a2a';poly(g,[x+1,y-54,x+8,y-62,x+7,y-48]);
 g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x-6,y-52,2,52);g.fillStyle='#2a2320';g.fillRect(x-14,y-36,8,3);g.fillRect(x+6,y-42,9,3);g.fillStyle='#ffb347';g.fillRect(x-1,y-4,3,2);
 if(s===3){g.fillStyle='#f6faff';ell(g,x,y-54,7,2)}else{for(let k=0;k<2;k++){const a=(t*.3+k/2)%1;g.fillStyle='rgba(160,160,170,'+(.4*(1-a)).toFixed(2)+')';g.beginPath();g.arc(x+1+Math.sin(a*4)*3,y-56-a*26,2+a*4,0,7);g.fill()}}}
function woPSpot(g,e,t,s){const x=e.x,y=e.y,k=e.k2,w=s===3;
 if(k==='mound'){g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+1,15,4);g.fillStyle=w?'#f4f9ff':'#6b4a2e';ell(g,x,y-3,13,6);g.fillStyle=w?'#fff':'#8a6440';ell(g,x-2,y-5,8,3);g.fillStyle='#5a3d22';g.fillRect(x+7,y-20,2,20);g.fillStyle='#d6362f';poly(g,[x+9,y-20,x+17,y-17,x+9,y-14])}
 else if(k==='hatch'){g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+2,19,5);g.fillStyle='#4a3119';poly(g,[x-18,y,x-12,y-14,x+12,y-14,x+18,y]);g.fillStyle='#6b4a22';poly(g,[x-16,y-1,x-11,y-12,x,y-12,x,y-1]);g.fillStyle='#7a5230';poly(g,[x,y-1,x,y-12,x+11,y-12,x+16,y-1]);g.fillStyle='#2a1a10';g.fillRect(x-.8,y-12,1.6,11);g.fillStyle='#8a8f98';g.fillRect(x-4,y-8,2,2);g.fillRect(x+2,y-8,2,2);if(w){g.fillStyle='#f6faff';poly(g,[x-12,y-14,x+12,y-14,x+14,y-11,x-14,y-11])}}
 else if(k==='duck'){const bb=Math.sin(t*1.7+x)*1.2;g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();g.ellipse(x,y+1,10,3,0,0,7);g.stroke();g.strokeStyle=s===2?'#8a8a3a':'#4a8a3a';g.lineWidth=1.3;g.beginPath();for(let i=0;i<6;i++){g.moveTo(x-14+i*5,y+1);g.lineTo(x-14+i*5+(i%2?2:-2),y-16-(i%3)*4)}g.stroke();
  g.fillStyle='#ffd84a';ell(g,x,y-4+bb,7,5);g.beginPath();g.arc(x+4,y-10+bb,4,0,7);g.fill();g.fillStyle='#ff8a2a';g.fillRect(x+7,y-10+bb,4,2);g.fillStyle='#15101f';g.fillRect(x+4.5,y-11.5+bb,1.4,1.4);g.fillStyle='rgba(255,255,255,.55)';ell(g,x-1,y-6+bb,3,1.5)}}
// ---------- K12: fanien jäljet kylässä (tarrat, kyltit, patsas, juhlakojut, postilaatikko, ilmoitustaulun juliste) ----------
const WO_STKC=['#ffd84a','#ff5fa8','#7dff6a','#4fc3ff'];
const WO_TN=[LL('tuntematon sivukylä','unknown backwater'),LL('tunnettu kuuntelukylä','known listening village'),LL('skenekylä','scene village'),LL('musiikkikylä','music village'),LL('suomisaundin pääkaupunki','capital of suomisaundi'),LL('pyhiinvaelluskohde','pilgrimage site')];
const woLogoHTML=()=>{try{return typeof pcLogoHTML==='function'?(pcLogoHTML(44)||''):''}catch(e){return ''}};
// ilmoitustaulu: sovitun keikan juliste ja kylän vuosikirja ennen satunnaista lappua
function woBoard(base){let p='';const g=woNextGig(),t=woTier();
 if(g){const a=woPcHas()?'<b>'+woArtE()+'</b>':LL('sinä','you');p+=LL('<b>JULISTE:</b> Lavalla viikolla '+g.w+': '+a+' – '+esc(g.n)+'. Vapaa pääsy, makkaraa ei luvata.<br>','<b>POSTER:</b> On stage in week '+g.w+': '+a+' – '+esc(g.n)+'. Free entry, sausages not promised.<br>')}
 if(woFest())p+=LL('<b>Sadonkorjuujuhla tällä viikolla</b> aukion laidalla. Tuo oma haarukka.<br>','<b>Harvest Festival this week</b> at the edge of the square. Bring your own fork.<br>');
 if(t>=1)p+=LL('<small>Kyläyhdistyksen vuosikirja: vuosi '+woYear()+', viikko '+((S.week-1)%48+1)+'. Kylän maine: '+WO_TN[t]+'.</small><br>','<small>Village association yearbook: year '+woYear()+', week '+((S.week-1)%48+1)+'. Village status: '+WO_TN[t]+'.</small><br>');
 return p+base}
function woPMail(g,e,t,s){const x=e.x,y=e.y,k=S&&S.wo&&S.wo.wk,up=woTier()>=1&&!(k&&k.w===S.week&&k.posti);
 g.fillStyle='rgba(0,0,0,.3)';ell(g,x,y,7,2.4);g.fillStyle='#6b4a22';g.fillRect(x-1.5,y-18,3,18);
 if(woTier()>=2){g.fillStyle='#f4f0e0';g.fillRect(x-5,y-29.5,10,3);g.fillStyle='#ff5fa8';g.fillRect(x-5,y-29.5,4,3)}
 g.fillStyle='#e8c23a';g.fillRect(x-7,y-27,14,10);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-7,y-20,14,3);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x-7,y-27,14,1.5);g.fillStyle='#15101f';g.fillRect(x-4,y-24,8,1.5);
 if(up){g.fillStyle='#d6362f';g.fillRect(x+7,y-35,1.5,9);g.fillRect(x+8.5,y-35,5,3.5)}else{g.fillStyle='#d6362f';g.fillRect(x+7,y-24,5,1.5)}
 if(woPcHas())g.drawImage(woPlate(24,7,'#ffd84a'),x-12,y-16.5);
 if(up&&woHints)bubble(g,x+10,y-42,'✉','#ffd84a')}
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
// tarrat lyhtypylväissä, tervetulokyltti, kultainen patsas, juhlakojut
function woPFan(g,e,t,s){const k=e.k2,x=e.x,y=e.y;
 if(k==='stk'){if(woTier()<e.need)return;g.fillStyle=WO_STKC[e.i%4];g.fillRect(x-5,y-34,10,7);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.6;g.strokeRect(x-5,y-34,10,7);
  if(!woLogo(g,x-4,y-33.5,8,6,'#15101f')){g.fillStyle='#15101f';g.fillRect(x-3,y-32,6,1.5);g.fillRect(x-3,y-30,4,1.5)}}
 else if(k==='wel'){if(woTier()<3)return;const im=woPcSpr('wel',92,50,q=>{q.fillStyle='#4a3119';q.fillRect(14,20,4,30);q.fillRect(74,20,4,30);
   q.fillStyle='#c9a36a';q.fillRect(4,4,84,15);q.strokeStyle='#4a3119';q.lineWidth=1.2;q.strokeRect(4,4,84,15);txt(q,'SAUNDIMETSÄ'/*nimi*/,46,13,'700 10px system-ui','#3a2410');
   q.fillStyle='#2a1e12';q.fillRect(10,22,72,21);q.strokeStyle='#ffd84a';q.lineWidth=.8;q.strokeRect(11,23,70,19);
   if(!woLogo(q,16,25,60,15,'#ffd84a'))if(woArt())q.drawImage(woPlate(64,15,'#ffd84a'),14,25)});
  shadow(g,x,y,22);g.drawImage(im,x-46,y-50);if(woHints)txt(g,LL('kylän oma','home-grown'),x,y+6,'600 7px system-ui','rgba(255,255,255,.55)')}
 else if(k==='stat'){if(woTier()<4)return;const im=woPcSpr('stat',48,82,q=>{q.fillStyle='#8a8f98';q.fillRect(6,70,36,10);q.fillStyle='#a8adb6';q.fillRect(9,64,30,7);q.fillStyle='rgba(255,255,255,.25)';q.fillRect(6,70,36,2);
   q.fillStyle='#d8b24a';q.fillRect(16,73,16,4);q.fillStyle='#15101f';q.fillRect(18,74.5,12,1);
   const gl=Object.assign({},typeof PLOOK!=='undefined'?PLOOK:{},{player:false,skin:'#e8c25a',hair:'#c9962a',shirt:'#d8a830',pants:'#b8862a',hc:'#d8a830',hs:0});guy(q,24,64,gl,0,false)});
  shadow(g,x,y,22);g.drawImage(im,x-24,y-80);
  if(woFx()){const a=(t*.8)%1;g.fillStyle='rgba(255,246,190,'+(Math.sin(a*3.14)*.9).toFixed(2)+')';const sx=x-10+((t*7)%20),sy=y-70+Math.sin(t*2)*6;g.fillRect(sx,sy,2,2);g.fillRect(sx-1,sy+.5,4,1);g.fillRect(sx+.5,sy-1,1,4)}}
 else if(k==='stall'){woPStall(g,e,t,s)}}
function woPStall(g,e,t,s){if(!woFest())return;const x=e.x,y=e.y,c=['#d6362f','#ffd84a','#4fc3ff'][e.i%3];shadow(g,x,y,24);
 g.fillStyle='#6b4a22';g.fillRect(x-22,y-26,3,26);g.fillRect(x+19,y-26,3,26);g.fillStyle='#8d6239';g.fillRect(x-22,y-12,44,10);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-22,y-5,44,3);
 const pc=[['#e8883a','#c44a2a','#e8c23a'],['#9be07a','#e8883a','#c44a2a'],['#e8c23a','#9be07a','#e8883a']][e.i%3];
 for(let i=0;i<6;i++){g.fillStyle=pc[i%3];g.beginPath();g.arc(x-17+i*7,y-14,3.2,0,7);g.fill()}
 for(let i=0;i<6;i++){g.fillStyle=i%2?'#fff':c;poly(g,[x-24+i*8,y-40,x-16+i*8,y-40,x-15+i*8,y-28,x-23+i*8,y-28])}}
const WO_FANX=[[560,408,1],[790,408,1],[990,408,2],[1200,408,2],[310,452,3],[1480,408,3],[924,620,4],[1100,848,4],[1610,452,5],[856,958,5]].map((a,i)=>({x:a[0],y:a[1]+1,dr:woPFan,k2:'stk',need:a[2],i}))
 .concat([{x:350,y:462,dr:woPFan,k2:'wel',l:3,on:()=>woTier()>=3},{x:800,y:468,dr:woPFan,k2:'stat',l:3,on:()=>woTier()>=4},
  {x:614,y:406,dr:woPFan,k2:'stall',i:0},{x:668,y:408,dr:woPFan,k2:'stall',i:1},{x:1140,y:406,dr:woPFan,k2:'stall',i:2}]);
// fanipyhiinvaeltajat patsaan luona (maine 5000+, päivisin)
function woDrFanG(g,b,t,s){const L=woMerchL(b,s);guy(g,b.x,b.y,L,t+b.ph,false);woMerchLogo(g,b.x,b.y);const a=(t*.25+b.i*.31)%1;if(a<.25)bubble(g,b.x+(b.i%2?-12:12),b.y-44,['♪','📷','♥'][b.i%3],'#ff8ad1')}
const WO_FANG=[[770,500],[826,504],[800,516]].map((a,i)=>{const L=woLook(seeded(700+i*11),{acc:i===1?'phones':null});return{x:a[0],y:a[1],i,ph:i*1.9,L,LW:Object.assign({},L,{hat:'beanie'}),dr:woDrFanG}});
// fanipaidat: kyläläiset pukeutuvat pelaajan merch-paitaan kun fanimäärä ylittää rajan (tumma paita + logo)
const WO_MW={fiia:0,eemeli:60,make:150,tapsa:200,jonne:250,reiska:320,kelo:400,kauko:500,henna:650,sirkka:800,mummo:1000,pertti:1500};
function woMerchL(o,s){const k=s===3?'LMW':'LM';return o[k]||(o[k]=Object.assign({},s===3?o.LW:o.L,{shirt:'#15101f'}))}
function woMerchLogo(g,x,y){if(!woLogo(g,x-5,y-20,10,6,'#7dff6a')){g.fillStyle='#7dff6a';g.fillRect(x-3,y-18,6,1.5)}}

const WO_PROPS2=[
 {x:1150,y:560,dr:woPKelo,b:1},{x:1800,y:640,dr:woPStrike,b:1},
 {x:1384,y:1050,dr:woPCow,d:1},{x:1436,y:1066,dr:woPCow,d:-1},
 {x:1010,y:1290,dr:woPSpot,k2:'mound'},{x:1060,y:950,dr:woPSpot,k2:'hatch'},{x:692,y:1190,dr:woPSpot,k2:'duck'},
 {x:780,y:1156,dr:woPKokko,l:2,on:woKokko},{x:868,y:476,dr:woPXmas,l:3,on:()=>woSeason()===3},
 // pihat: kukkapenkit, aidat, pyykkinaru, polttopuut, lyhdyt
 {x:372,y:358,dr:woPDeco,k2:'bed'},{x:468,y:358,dr:woPDeco,k2:'bed'},{x:336,y:376,dr:woPDeco,k2:'fence',n:5},{x:444,y:376,dr:woPDeco,k2:'fence',n:3},{x:330,y:338,dr:woPDeco,k2:'line'},
 {x:676,y:358,dr:woPDeco,k2:'bed'},{x:764,y:358,dr:woPDeco,k2:'bed'},{x:694,y:354,dr:woPDeco,k2:'lant',l:3},{x:748,y:354,dr:woPDeco,k2:'lant',l:3},
 {x:1030,y:354,dr:woPDeco,k2:'lant',l:3},{x:1092,y:354,dr:woPDeco,k2:'lant',l:3},{x:1128,y:350,dr:woPDeco,k2:'wood'},
 {x:1296,y:338,dr:woPDeco,k2:'bed'},{x:1384,y:338,dr:woPDeco,k2:'bed'},{x:1316,y:334,dr:woPDeco,k2:'lant',l:3},{x:1364,y:334,dr:woPDeco,k2:'lant',l:3},
 {x:1700,y:376,dr:woPDeco,k2:'wood'},{x:1560,y:380,dr:woPDeco,k2:'fence',n:4},
 {x:768,y:938,dr:woPDeco,k2:'wood'},{x:796,y:942,dr:woPDeco,k2:'lant',l:3},{x:846,y:942,dr:woPDeco,k2:'lant',l:3},
 {x:1112,y:836,dr:woPDeco,k2:'lant',l:3},{x:1208,y:836,dr:woPDeco,k2:'lant',l:3},
 {x:556,y:566,dr:woPDeco,k2:'lant',l:3},{x:604,y:566,dr:woPDeco,k2:'lant',l:3},{x:628,y:556,dr:woPBox}];
const WO_PROPS=[
 ...WO_PROPS2,
 {x:910,y:452,dr:woPWell,b:1},{x:942,y:396,dr:woPFlag},{x:952,y:472,dr:woPSnowman},
 {x:1230,y:1132,dr:woPTractor,b:2},{x:1330,y:1232,dr:woPScare,b:1},
 {x:840,y:1232,dr:woPLaavu,b:2},{x:890,y:1250,dr:woPFire,b:1,l:2},
 {x:130,y:908,dr:woPTower,b:1},{x:150,y:652,dr:woPStump,b:1},{x:1890,y:192,dr:woPCar,b:2},{x:1790,y:412,dr:woPTrafo,b:1},
 {x:1570,y:1072,dr:woPAnt,b:1},{x:1510,y:736,dr:woPBig,b:1},{x:1936,y:756,dr:woPShroom},{x:412,y:1094,dr:woPCache,b:1},
 {x:484,y:372,dr:woPMail},{x:778,y:1084,dr:woPBoat},
 ...WO_POI.filter(o=>o.t==='sign'&&!WO_POI4.includes(o)).map(o=>({x:o.x,y:o.y-10,dr:woPSign,sid:o.id})),
 ...WO_FANX,
 ...[[310,452],[560,408],[790,408],[990,408],[1200,408],[1480,408],[924,620],[1100,848],[856,958],[1610,452]].map(a=>({x:a[0],y:a[1],dr:woPLamp,l:1}))];

// ---------- K14: Jörön tilan ja syvän metsän esineet ----------
const woJoroKids=()=>{const d=woDay;return d>=.3&&d<.78&&woWeather()!=='rain'}; // lapset leikkivät pihalla päivisin, eivät sateella
const WO_JK=[{hair:'#d9b24a',shirt:'#e2504c'},{hair:'#c47a2c',shirt:'#4fc3ff'},{hair:'#5a3a1c',shirt:'#7dff6a',hat:'beanie',hc:'#ff7ad1'}].map((o,i)=>woLook(seeded(1410+i*7),o));
const WO_JSC={};
function woJSign(tx,dir){const k=tx+'|'+dir;return WO_JSC[k]||(WO_JSC[k]=spr(64,36,g=>{
 g.fillStyle='#6b4a22';g.fillRect(30,16,3.4,20);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(30,16,1.2,20);
 const P=dir<0?[61,6,18,6,6,14,18,22,61,22]:[3,6,46,6,58,14,46,22,3,22];
 g.fillStyle='#c9a36a';poly(g,P);g.strokeStyle='#5a3d22';g.lineWidth=1;g.beginPath();g.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.closePath();g.stroke();
 g.fillStyle='rgba(255,255,255,.18)';g.fillRect(dir<0?19:4,7,40,2);txt(g,tx,dir<0?38:24,14.5,'700 6.5px system-ui,sans-serif','#3a2210')}))}
function woPJSign(g,e,t,s){g.fillStyle='rgba(0,0,0,.3)';ell(g,e.x,e.y,8,2.5);g.drawImage(woJSign(e.tx,e.dir),Math.round(e.x-32),Math.round(e.y-36));if(s===3){g.fillStyle='#f4f9ff';g.fillRect(e.x-27,e.y-31,48,2.5)}}
function woPJRune(g,e,t,s){const x=e.x,y=e.y,k=.5+.5*Math.sin(t*1.7);shadow(g,x,y,14);
 g.fillStyle='#6f757f';poly(g,[x-9,y,x-11,y-20,x-7,y-36,x+1,y-42,x+9,y-34,x+11,y-14,x+9,y]);
 g.fillStyle='rgba(255,255,255,.14)';poly(g,[x-9,y,x-11,y-20,x-7,y-36,x-3,y-38,x-4,y]);g.fillStyle='rgba(0,0,0,.24)';poly(g,[x+3,y,x+4,y-38,x+9,y-34,x+11,y-14,x+9,y]);
 g.fillStyle=s===3?'#f4f9ff':'#4f8a46';ell(g,x-2,y-1,11,3);ell(g,x-6,y-30,4,2.4);
 g.strokeStyle='rgba(159,232,255,'+(.4+.5*k).toFixed(2)+')';g.lineWidth=1.3;g.beginPath();
 g.moveTo(x-3,y-30);g.lineTo(x-3,y-18);g.moveTo(x-3,y-27);g.lineTo(x+2,y-30);g.moveTo(x-3,y-23);g.lineTo(x+3,y-27);g.moveTo(x+4,y-14);g.lineTo(x-2,y-9);g.lineTo(x+4,y-4);g.moveTo(x+1,y-12);g.lineTo(x+1,y-4);g.stroke();
 if(s===3){g.fillStyle='#f4f9ff';ell(g,x+1,y-41,7,2.4)}}
function woPJBarrels(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,20);
 const b=(bx,by,w,h)=>{g.fillStyle='#8a5a2a';g.fillRect(bx-w/2,by-h,w,h);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(bx+w*.15,by-h,w*.35,h);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(bx-w/2,by-h,2,h);g.fillStyle='#3a2a1a';g.fillRect(bx-w/2,by-h*.8,w,1.5);g.fillRect(bx-w/2,by-h*.25,w,1.5);g.fillStyle=s===3?'#f4f9ff':'#c9a36a';ell(g,bx,by-h,w/2,w*.2)};
 b(x-11,y,13,16);b(x+6,y-1,13,16);b(x-2,y-14,13,16);
 g.fillStyle='#e8f4ff';g.fillRect(x-4,y-34,3,4);g.fillStyle='#a8173d';g.fillRect(x-4,y-32,3,2)}
function woPJSwing(g,e,t,s){const x=e.x,y=e.y,a=Math.sin(t*1.6)*.38,top=y-42;shadow(g,x,y,30);
 g.strokeStyle='#6b4a22';g.lineWidth=3;g.beginPath();g.moveTo(x-26,y);g.lineTo(x-20,top);g.lineTo(x-14,y);g.moveTo(x+14,y);g.lineTo(x+20,top);g.lineTo(x+26,y);g.stroke();
 g.lineWidth=4;g.beginPath();g.moveTo(x-23,top);g.lineTo(x+23,top);g.stroke();
 const sx=x+Math.sin(a)*30,sy=top+Math.cos(a)*30;g.strokeStyle='#d8c49a';g.lineWidth=1;g.beginPath();g.moveTo(x-8,top);g.lineTo(sx-8,sy);g.moveTo(x+8,top);g.lineTo(sx+8,sy);g.stroke();
 g.fillStyle='#8d6239';g.fillRect(sx-11,sy,22,3);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(sx-11,sy+2,22,1);
 if(woJoroKids()){g.save();g.translate(sx,sy+1);g.scale(.62,.62);guy(g,0,10,s===3?Object.assign({},WO_JK[0],{hat:'beanie'}):WO_JK[0],t,false);g.restore()}
 if(s===3){g.fillStyle='#f4f9ff';g.fillRect(x-24,top-3,48,2)}}
function woPJTree(g,e,t,s){const x=e.x,y=e.y;g.drawImage(WO_TSPR[2],x-36,y-87,72,96);
 g.fillStyle='#4a3119';g.fillRect(x-22,y-47,44,4);g.fillStyle='#8d6239';g.fillRect(x-22,y-49,44,3);if(s===3){g.fillStyle='#f4f9ff';g.fillRect(x-22,y-50,44,2)}
 g.fillStyle='#a87a4a';g.fillRect(x-14,y-69,26,20);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+6,y-69,6,20);g.fillStyle='#8a2f2d';poly(g,[x-18,y-69,x-1,y-82,x+16,y-69]);g.fillStyle='rgba(255,255,255,.12)';poly(g,[x-18,y-69,x-1,y-82,x-1,y-69]);
 g.fillStyle=woLit?'#ffe9a0':'#d8c89a';g.fillRect(x-8,y-64,8,8);g.fillStyle='#4a2c14';g.fillRect(x-8,y-60.5,8,1);g.fillRect(x-4.5,y-64,1,8);g.fillStyle='#5a3a1e';g.fillRect(x+3,y-62,6,13);
 const w=Math.sin(t*3)*2;g.fillStyle='#4a3119';g.fillRect(x-1.5,y-94,1.6,13);g.fillStyle='#d6362f';poly(g,[x+.1,y-94,x+11,y-91+w,x+.1,y-88]);
 g.strokeStyle='#d8c49a';g.lineWidth=1;g.beginPath();g.moveTo(x+14,y-46);g.lineTo(x+18,y-2);g.moveTo(x+19,y-46);g.lineTo(x+23,y-2);for(let i=1;i<7;i++){const yy=y-46+i*6.3,o=i*.62;g.moveTo(x+14+o,yy);g.lineTo(x+19+o,yy)}g.stroke()}
function woPJGarden(g,e,t,s){const x=e.x,y=e.y,W2=44;g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-W2-2,y+2,W2*2+4,60);g.fillStyle=s===3?'#e6eef6':'#4a3320';g.fillRect(x-W2,y,W2*2,58);
 for(let r=0;r<4;r++){const yy=y+10+r*13;g.fillStyle=s===3?'#f4f9ff':'#5d4129';g.fillRect(x-W2+2,yy,W2*2-4,5);g.fillStyle=s===3?'rgba(120,150,200,.25)':'rgba(0,0,0,.2)';g.fillRect(x-W2+2,yy+4,W2*2-4,1.5);if(s===3)continue;
  for(let i=0;i<7;i++){const px=x-W2+9+i*12.5;
   if(s===0){g.fillStyle='#8ccf5a';g.fillRect(px,yy-2,2,3);g.fillRect(px-1.5,yy-1,2,2);g.fillRect(px+1.5,yy-1,2,2)}
   else if(s===1){if(r%2){g.fillStyle='#2f8a3a';ell(g,px,yy-1.5,4.5,3);g.fillStyle='#6fd06a';ell(g,px-1,yy-3,2.4,1.6)}else{g.fillStyle='#2a6a2a';g.fillRect(px,yy-12,1.4,13);g.fillStyle='#4aa04a';ell(g,px+.5,yy-8,2.6,5);if(i%3===0){g.fillStyle='#e2504c';g.fillRect(px-1,yy-11,2,2)}}}
   else if(r%2){g.fillStyle='#d9822b';ell(g,px,yy-2,4,3.2);g.fillStyle='#3f7a2a';g.fillRect(px-.5,yy-5,1.4,2)}else{g.fillStyle='#8a7a3a';g.fillRect(px,yy-7,1.4,8);g.fillStyle='#a8923a';g.fillRect(px-1,yy-7,3,2)}}}
 g.fillStyle='#6b4a22';for(let i=0;i<=11;i++)g.fillRect(x-W2+i*8,y+57,2,6);g.fillRect(x-W2,y+58,W2*2,1.4);if(s===3){g.fillStyle='#f4f9ff';g.fillRect(x-W2,y+56,W2*2,2)}}
function woPJVines(g,e,t,s){const x=e.x,y=e.y,n=e.n||4;g.fillStyle='#6b4a22';for(let i=0;i<=n;i++)g.fillRect(x-n*13+i*26-1,y-16,2.4,17);g.strokeStyle='rgba(30,20,10,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(x-n*13,y-13);g.lineTo(x+n*13,y-13);g.moveTo(x-n*13,y-7);g.lineTo(x+n*13,y-7);g.stroke();
 for(let i=0;i<n;i++){const bx=x-n*13+13+i*26;shadow(g,bx,y,9);
  if(s===3){g.strokeStyle='#5a4632';g.lineWidth=1.2;g.beginPath();g.moveTo(bx,y);g.lineTo(bx-5,y-12);g.moveTo(bx,y);g.lineTo(bx+5,y-13);g.moveTo(bx,y);g.lineTo(bx,y-15);g.stroke();g.fillStyle='#f4f9ff';ell(g,bx,y-14,6,1.8);continue}
  const c=s===0?['#6fb04a','#8cd060']:s===1?['#2a7a34','#3f9a48']:['#c44a2a','#e08a2a'];g.fillStyle=c[0];ell(g,bx,y-8,11,7);g.fillStyle=c[1];ell(g,bx-3,y-11,6,3.5);
  if(s>=1){const bc=s===1?['#6b2a8a','#c4172e']:['#6b2a8a','#a8173d'];for(let k=0;k<6;k++){g.fillStyle=bc[k&1];g.beginPath();g.arc(bx+Math.sin(k*2.1+i)*7,y-6+Math.cos(k*1.7+i)*3.5,1.5,0,7);g.fill()}}}}
function woPJSwords(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,14);g.fillStyle='#6b4a22';g.fillRect(x-9,y-11,18,11);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+3,y-11,6,11);g.fillStyle=s===3?'#f4f9ff':'#c9a36a';ell(g,x,y-11,9,3);
 g.strokeStyle='#d8c49a';g.lineWidth=2.4;g.beginPath();g.moveTo(x-3,y-11);g.lineTo(x-10,y-34);g.moveTo(x+3,y-11);g.lineTo(x+10,y-32);g.stroke();g.strokeStyle='#6b4a22';g.lineWidth=2;g.beginPath();g.moveTo(x-8,y-18);g.lineTo(x-1,y-20);g.moveTo(x+4,y-17);g.lineTo(x+11,y-21);g.stroke();
 g.fillStyle='#c44a2a';g.beginPath();g.arc(x+15,y-8,7,0,7);g.fill();g.fillStyle='#ffd84a';g.fillRect(x+14,y-15,2,14);g.fillRect(x+8,y-9,14,2);g.fillStyle='#6b4a22';g.beginPath();g.arc(x+15,y-8,2,0,7);g.fill()}
const WO_EPAC=[];
function woEpaSpr(){return WO_EPAC[0]||(WO_EPAC[0]=spr(52,50,g=>{
 g.fillStyle='#4a3119';g.fillRect(8,14,3,36);g.fillRect(41,14,3,36);
 g.fillStyle='#15101f';g.beginPath();g.roundRect(2,2,48,24,3);g.fill();g.strokeStyle='#ffd84a';g.lineWidth=1.2;g.stroke();g.fillStyle='rgba(255,255,255,.08)';g.fillRect(4,4,44,3);
 txt(g,'EPÄTIKIS'/*nimi*/,26,13,'700 7.5px system-ui,sans-serif','#ffd84a');txt(g,'LEVYT · RECORDS',26,21,'600 4px system-ui,sans-serif','#c9a36a');
 g.strokeStyle='#8a7a5a';g.lineWidth=.8;g.beginPath();g.moveTo(14,26);g.lineTo(21,31);g.moveTo(38,26);g.lineTo(31,31);g.stroke();
 g.fillStyle='#b8860b';g.beginPath();g.arc(26,39,8.6,0,7);g.fill();g.fillStyle='#ffd84a';g.beginPath();g.arc(26,39,8,0,7);g.fill();g.strokeStyle='rgba(184,134,11,.8)';g.lineWidth=.6;[3.6,5.6,7].forEach(r=>{g.beginPath();g.arc(26,39,r,0,7);g.stroke()});
 g.fillStyle='#3a2a1a';g.beginPath();g.arc(26,39,1.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.fillRect(21,34,3,1.2)}))}
function woPJEpa(g,e,t,s){shadow(g,e.x,e.y,18);g.drawImage(woEpaSpr(),Math.round(e.x-26),Math.round(e.y-50));if(s===3){g.fillStyle='#f4f9ff';g.fillRect(e.x-24,e.y-49,48,2)}}
function woPEpaSt(g,e,t,s){const x=e.sx,y=e.sy;g.save();g.translate(x,y);g.rotate(-.07);g.globalAlpha=.8;
 g.fillStyle='#d9d2bd';g.fillRect(-6,-8,12,16);g.fillStyle='#c98a96';g.fillRect(-6,-8,12,4);g.fillStyle='#4a4a52';g.beginPath();g.arc(0,1,4,0,7);g.fill();g.fillStyle='#b8b0a0';g.beginPath();g.arc(0,1,1.2,0,7);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-4,-1,1.5,1);
 g.fillStyle='#a89f8f';g.fillRect(-5,5,10,1);g.fillRect(-4,6.8,6,1);g.fillStyle='rgba(159,211,238,.85)';poly(g,[2,8,6,8,6,3]);g.restore()}
function woPJBoulder(g,e,t,s){const x=e.x,y=e.y,k=.5+.5*Math.sin(t*1.3);shadow(g,x,y,22);
 g.fillStyle='#707680';poly(g,[x-20,y,x-23,y-14,x-12,y-26,x+4,y-30,x+18,y-22,x+23,y-8,x+20,y]);g.fillStyle='rgba(255,255,255,.14)';poly(g,[x-20,y,x-23,y-14,x-12,y-26,x-8,y-26,x-10,y]);g.fillStyle='rgba(0,0,0,.22)';poly(g,[x+8,y,x+4,y-30,x+18,y-22,x+23,y-8,x+20,y]);
 g.fillStyle=s===3?'#f4f9ff':'#4f8a46';ell(g,x-8,y-25,12,4);ell(g,x+6,y-28,9,3.2);ell(g,x-14,y-6,8,3);ell(g,x+10,y-2,9,2.6);
 g.strokeStyle='rgba(159,232,255,'+(.25+.35*k).toFixed(2)+')';g.lineWidth=1.2;g.beginPath();g.arc(x-1,y-14,5,0,7);g.moveTo(x-9,y-14);g.lineTo(x-14,y-18);g.moveTo(x-9,y-14);g.lineTo(x-14,y-10);g.moveTo(x+7,y-14);g.lineTo(x+13,y-14);g.stroke()}
function woPJHollow(g,e,t,s){const x=e.x,y=e.y;g.drawImage(WO_TSPR[2],x-36,y-87,72,96);g.fillStyle='#120c08';ell(g,x,y-27,5,7.5);g.fillStyle='#1d140d';ell(g,x,y-24,4,4);
 const d=woDay;if(woLit||d>.74||d<.2){const bl=Math.sin(t*.9)>.92?0:1;if(bl){g.fillStyle='#ffe07a';g.beginPath();g.arc(x-2,y-28,1.3,0,7);g.arc(x+2,y-28,1.3,0,7);g.fill();g.fillStyle='#15101f';g.fillRect(x-2.4,y-28.4,.9,.9);g.fillRect(x+1.6,y-28.4,.9,.9)}}
 g.fillStyle='rgba(235,225,200,.8)';g.fillRect(x+8,y-2,2,1);g.fillRect(x+12,y-3,1.4,1)}
function woPJLakka(g,e,t,s){const x=e.x,y=e.y;g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+1,16,5);g.fillStyle=s===3?'#e6eef6':'#4a6a2a';ell(g,x,y-2,15,6);g.fillStyle=s===3?'#fff':'#6b8a3a';ell(g,x-4,y-4,7,3);
 if(s!==3){for(let i=0;i<7;i++){const bx=x-11+i*3.6,by=y-4+Math.sin(i*2.3)*2.5;g.fillStyle=s===0?'#7aa84a':s===1?'#e8a43a':'#c4561f';g.beginPath();g.arc(bx,by,1.7,0,7);g.fill()}
  g.strokeStyle='#e8e4da';g.lineWidth=.8;g.beginPath();[[-13,-3],[12,-2],[5,-6]].forEach(a=>{g.moveTo(x+a[0],y+a[1]);g.lineTo(x+a[0]+1,y+a[1]-8)});g.stroke();g.fillStyle='#fff';[[-12,-11],[13,-10],[6,-14]].forEach(a=>{g.beginPath();g.arc(x+a[0],y+a[1],1.8,0,7);g.fill()})}}
function woPJBench(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,22);g.fillStyle='#4a3119';g.fillRect(x-17,y-9,5,9);g.fillRect(x+12,y-9,5,9);g.fillStyle='#8d6239';g.fillRect(x-22,y-14,44,5);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-22,y-14,44,1.6);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-22,y-10,44,1.4);
 if(s===3){g.fillStyle='#f4f9ff';g.fillRect(x-22,y-16,44,2.4)}else{g.fillStyle='#4f8a46';ell(g,x+16,y-14,5,1.6)}}
const WO_PROPS4=[
 {x:1806,y:1044,dr:woPJSign,tx:'JÖRÖ 2 km'/*nimi*/,dir:1},{x:2036,y:1362,dr:woPJSign,tx:'PITKOSPUUT',dir:1},{x:2390,y:1510,dr:woPJSign,tx:'JÖRÖ 1 km'/*nimi*/,dir:1},{x:2330,y:1704,dr:woPJSign,tx:'JÖRÖN TILA'/*nimi*/,dir:1},{x:1336,y:1644,dr:woPJSign,tx:'HILJAA',dir:-1},
 {x:2346,y:1612,dr:woPJBarrels,b:1},{x:2486,y:1604,dr:woPJRune,b:1},{x:2512,y:1664,dr:woPJSwing,b:2},{x:2566,y:1642,dr:woPJTree,b:1,l:3},{x:2492,y:1704,dr:woPJSwords,b:1},{x:2425,y:1702,dr:woPJGarden},
 {x:2330,y:1736,dr:woPJVines,n:4,bw:52},{x:2330,y:1776,dr:woPJVines,n:4,bw:52},{x:2532,y:1726,dr:woPFire,b:1,l:2},
 {x:2372,y:1672,dr:woPDeco,k2:'lant',l:3},{x:2436,y:1666,dr:woPDeco,k2:'lant',l:3},{x:2454,y:1660,dr:woPDeco,k2:'wood'},{x:2470,y:1686,dr:woPJEpa,b:1},
 {x:2196,y:1002,dr:woPJBoulder,b:1},{x:2352,y:300,dr:woPJHollow,b:1},{x:2034,y:1442,dr:woPJLakka},{x:1466,y:566,dr:woPEpaSt,sx:1458,sy:540},{x:1304,y:1624,dr:woPJBench},
 {x:2110,y:1240,dr:woPShroom},{x:2450,y:1200,dr:woPShroom},{x:1180,y:1580,dr:woPShroom}];

// ---------- Ruudukko (20 px): 0 nurmi,1 polku,2 este,3 järvi,4 pelto,5 puro,6 lankku ----------
const WO_G=new Uint8Array(WO_GW*WO_GH),WO_STAT=[],WO_PKP=[],WO_SQT=[],WO_SHIM=[];
// puun latva huojuu hiljaa: kuva piirretään kahdessa osassa (latva siirtyy alle 1,5 px), ei huojuntaa jos tehot karsittu tai sataa kovaa
function woDrTree(g,e,t){const h=Math.abs(e.x-wp.x)<20&&wp.y<e.y&&wp.y>e.y-52;if(h)g.globalAlpha=.5;const im=WO_TSPR[e.k];
 if(WO_SWAY&&t!=null){const d=Math.sin(t*1.1+e.x*.037+e.y*.021)*(e.k===3?1.3:e.k===2?1.1:.8)*WO_SWAY;g.drawImage(im,0,0,48,34,e.x-24+d,e.y-58,48,34);g.drawImage(im,0,34,48,30,e.x-24,e.y-24,48,30)}
 else g.drawImage(im,e.x-24,e.y-58);if(h)g.globalAlpha=1}
let WO_SWAY=1;
const WO_SNOW={home:[55,14,82,37,68,33,55,38,42,33,28,37],shop:[11,27,99,27,99,33,11,33],job:[30,34,55,27,80,34,68,36,55,33,42,36],sauna:[55,28,80,47,66,43,55,48,44,43,30,47],label:[13,20,97,20,97,26,13,26],bar:[24,26,86,26,89,32,21,32],joro:[18,34,66,34,78,52,6,52]};
const WO_LIT={home:[-22,-2,22,-2],shop:[-13,-4,23,-1],job:[-33,-15],sauna:[19,2],label:[-25,-26,0,-26,25,-26,-25,-2,25,-2],bar:[-23,-3,23,-3],party:[0,8],forest:[-15,6],lampi:[-31,18],matka:[-5,-26,-18,-2,10,-2],joro:[-33,0,9,0,-23,4,-1,4]};
function woDrPlace(g,e,t,s){const p=e.p,ox=p.x-55,oy=p.y-70;
 if(woNearC&&woNearC.p===p){g.fillStyle='rgba(125,255,106,.3)';ell(g,p.x,e.y,54,15)}
 g.drawImage(BSPR[p.id]||BSPR.home,ox,oy);
 const sn=s===3&&WO_SNOW[p.id];if(sn){g.fillStyle='#f4f9ff';g.beginPath();g.moveTo(ox+sn[0],oy+sn[1]);for(let i=2;i<sn.length;i+=2)g.lineTo(ox+sn[i],oy+sn[i+1]);g.closePath();g.fill()}
 if(s===3)woWinterDeco(g,p,ox,oy,t);
 if(p.id==='joro'){ // studioaitan ikkuna: näyttöjen sininen hehku ja VU-palkit
  const k=.5+.5*Math.sin(t*3.1);g.fillStyle='rgba(120,190,255,'+(.22+.25*k).toFixed(2)+')';g.fillRect(ox+86,oy+69,12,10);
  g.fillStyle='rgba(220,240,255,.85)';for(let i=0;i<4;i++){const h=1+Math.abs(Math.sin(t*5+i*1.7))*6;g.fillRect(ox+88+i*2.7,oy+78-h,1.6,h)}}
 woPlFan(g,p,ox,oy)}
// pelaajan jäljet rakennuksissa: ovikyltti kotona, graffiti varastolla, keikkajuliste pysäkillä
function woPlFan(g,p,ox,oy){const T=woTier();
 if(p.id==='home'&&woPcHas())g.drawImage(woPlate(34,9,'#ffd84a'),ox+38,oy+54);
 else if(p.id==='job'&&T>=2){g.save();g.translate(ox+30,oy+80);g.rotate(-.05);woLogo(g,-15,-7,30,14,'#ff5fa8');g.restore()}
 else if(p.id==='matka'&&woNextGig()){g.fillStyle='#f4f0e0';g.fillRect(ox+13,oy+62,11,14);g.fillStyle='#ff5fa8';g.fillRect(ox+13,oy+62,11,3);if(!woLogo(g,ox+14,oy+67,9,6,'#15101f')){g.fillStyle='#15101f';g.fillRect(ox+14.5,oy+68,8,1)}}
 else if(p.id==='bar'&&T>=3){g.save();g.translate(ox+86,oy+51);g.rotate(.1);g.fillStyle='#f4f0e0';g.fillRect(-6,-8,12,15);g.fillStyle='#7dff6a';g.fillRect(-6,-8,12,3);woLogo(g,-5,-4,10,6,'#15101f');g.restore()}}
(function(){const r=seeded(7),blk=(x,y)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*WO_GW+((x/20)|0)]=2};
 for(let gy=0;gy<WO_OH/20;gy++)for(let gx=0;gx<WO_OW/20;gx++){const x=gx*20+10,y=gy*20+10;let t=0;
  if(x>=WO_FIELD[0]&&x<WO_FIELD[2]&&y>=WO_FIELD[1]&&y<WO_FIELD[3])t=4;
  if(woInLake(x,y))t=3;else if(woLineD(x,y,WO_BROOK,0)<15)t=5;
  else if(Math.hypot(x-900,y-430)<52||WO_PATHS0.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))t=1;
  if(WO_PLANK0.some(p=>woLineD(x,y,p,1)<=p[0]/2+3))t=6;
  WO_G[gy*WO_GW+gx]=t}
 PLACES.forEach(p=>{for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20)blk(x+10,y+10);WO_STAT.push({x:p.x,y:p.y+22,p,dr:woDrPlace})});
 WO_PROPS.forEach(o=>{if(o.b===1)blk(o.x,o.y-1);if(o.b===2){blk(o.x-10,o.y-1);blk(o.x+10,o.y-1)}WO_STAT.push(o)});
 // K11: uusien esineiden raivaus tehdään puiden arvonnan jälkeen (ettei vanha puuasettelu ja siihen sidotut reittipisteet muutu)
 const clr=PLACES.map(p=>[p.x,p.y+8,92]).concat(WO_PROPS.slice(WO_PROPS2.length).map(o=>[o.x,o.y,44]),WO_POI.slice(0,WO_POI.length-WO_POI2.length-WO_POI3.length-WO_POI4.length).map(o=>[o.x,o.y,40]),[[450,400,60]]),clr2=WO_PROPS2.map(o=>[o.x,o.y,44]).concat(WO_POI2.map(o=>[o.x,o.y,40]),WO_POI3.map(o=>[o.x,o.y,o.id==='myrsky'?24:40]),WO_POI4.map(o=>[o.x,o.y,40]),WO_PROPS4.map(o=>[o.x,o.y,44]));
 for(let gy=0;gy<WO_OH/20;gy++)for(let gx=0;gx<WO_OW/20;gx++){const x=gx*20+10,y=gy*20+10,i=gy*WO_GW+gx,d=woDens(x,y);
  if(WO_G[i]||woOnIsle(x,y)||r()>=d)continue;
  if(Math.hypot(x-900,y-430)<80||WO_PATHS0.some(p=>woLineD(x,y,p,1)<p[0]/2+20)||clr.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]))continue;
  const lake=WO_LAKE.some(e=>((x-e[0])/(e[2]+90))**2+((y-e[1])/(e[3]+90))**2<1),q=r(),k=d<.1||lake?(q<.4?3:q<.65?2:q<.85?0:1):(q<.5?0:q<.86?1:q<.94?3:2);
  WO_G[i]=2;const tr={x:x+(r()-.5)*8,y:y+2+(r()-.5)*8,k,dr:woDrTree};WO_STAT.push(tr);if(d<.05&&x>280&&x<1720&&y>200&&y<1000)WO_SQT.push(tr)}
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!==woDrTree||!clr2.some(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<c[2]))continue;WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);const i=((o.y/20)|0)*WO_GW+((o.x/20)|0);if(WO_G[i]===2&&!WO_PROPS.some(p=>p.b&&((p.y-1)/20|0)===((o.y/20)|0)&&Math.abs(p.x-o.x)<21))WO_G[i]=0}
 const it={x:452,y:1092,k:0,dr:woDrTree};blk(it.x,it.y);WO_STAT.push(it); // saaren mänty
 for(let n=0;n<4000&&WO_PKP.length<46;n++){const x=40+r()*(WO_OW-80),y=40+r()*(WO_OH-80),d=woDens(x,y),gx=(x/20)|0,gy=(y/20)|0;
  if(WO_G[gy*WO_GW+gx]||d>.5||(d<.1&&r()>.12)||WO_PKP.some(p=>Math.hypot(p.x-x,p.y-y)<70))continue;WO_PKP.push({i:WO_PKP.length,x:gx*20+10,y:gy*20+10})}
 for(let n=0;n<600&&WO_SHIM.length<60;n++){const x=150+r()*600,y=930+r()*340;if(woInLake(x,y)&&woInLake(x+16,y)&&woInLake(x-6,y))WO_SHIM.push([x,y,6+r()*10,r()*6.28])}
})();

// ---------- K14: metsätiilet (assets/tiles/forest_tiles.png, 16 px ruudukko; taustat avainnetaan pois, ei kuvaa → koodipiirretty vara) ----------
const WO_FT={grassA:[0,0,16,16],grassB:[16,16,16,16],big:[64,0,32,32],tall:[128,0,32,64],pine:[192,0,32,64],branch:[0,32,16,16],log:[32,32,16,16],stump:[16,48,16,16],rockA:[0,64,16,16],pebbles:[32,64,16,16],rockB:[16,80,16,16],rockC:[48,80,16,16],bushA:[0,96,16,16],fern:[32,96,16,16],sprouts:[64,96,16,16],bushB:[16,112,16,16],sprout:[48,112,16,16],sprouts2:[80,112,16,16]};
const WO_FTK={big:1,tall:1,pine:2,bushA:1,bushB:1,fern:1,sprouts:1,sprout:1,sprouts2:1,grassA:1,grassB:1}; // sävytysryhmät: 1 lehtinen, 2 havu
let WO_FTB=0,WO_FTS={}; // avainnettu perusarkki (0 = ei vielä, null = epäonnistui) ja vuodenaikakohtaiset arkit
function woFtBase(){if(WO_FTB!==0)return WO_FTB;let im=null;try{im=asImg('forest')}catch(e){}if(!im)return null;
 try{const c=spr(240,160,g=>{g.imageSmoothingEnabled=false;g.drawImage(im,0,0)}),g=c.getContext('2d'),id=g.getImageData(0,0,240,160),d=id&&id.data;
  if(d&&d.length>=240*160*4){for(let i=0;i<d.length;i+=4){const a=d[i],b=d[i+1],e=d[i+2];if((a>=250&&b>=250&&e>=250)||(Math.abs(a-33)<=4&&Math.abs(b-45)<=4&&Math.abs(e-77)<=4))d[i+3]=0}g.putImageData(id,0,0)}
  return WO_FTB=c}catch(e){return WO_FTB=null}}
function woFtSheet(s){const b=woFtBase();if(!b)return null;if(WO_FTS[s])return WO_FTS[s];
 const T=[['rgba(170,235,90,.10)','rgba(170,235,90,.06)'],null,['rgba(222,110,24,.42)','rgba(150,100,40,.2)'],['rgba(236,244,255,.62)','rgba(236,244,255,.55)']][s];
 return WO_FTS[s]=spr(240,160,g=>{g.drawImage(b,0,0);if(!T)return;g.globalCompositeOperation='source-atop';
  for(const k in WO_FT){const q=WO_FT[k],c=s===3?T[0]:WO_FTK[k]===1?T[0]:WO_FTK[k]===2?T[1]:null;if(c){g.fillStyle=c;g.fillRect(q[0],q[1],q[2],q[3])}}g.globalCompositeOperation='source-over'})}
on('assets',k=>{if(k==='img'){WO_FTB=0;WO_FTS={};woBuilt=-1}}); // kuvat latautuivat: piirretään maasto ja puut uudelleen
function woFtFlat(g,k,s,x,y){const sh=woFtSheet(s),q=WO_FT[k];
 if(sh){g.imageSmoothingEnabled=false;g.drawImage(sh,q[0],q[1],q[2],q[3],Math.round(x-q[2]/2),Math.round(y-q[3]+3),q[2],q[3]);g.imageSmoothingEnabled=true;return}
 const w=s===3;g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+1,6,2);
 if(k==='rockA'||k==='rockB'||k==='rockC'||k==='pebbles'){g.fillStyle=w?'#d5dde6':'#868b94';ell(g,x,y-3,k==='pebbles'?3:6,k==='pebbles'?2:4);g.fillStyle='rgba(255,255,255,.28)';ell(g,x-1.5,y-4,2.5,1.4)}
 else if(k==='log'||k==='branch'){g.fillStyle='#5a3d22';g.fillRect(x-7,y-4,14,4);g.fillStyle='#8d6239';g.fillRect(x-7,y-4,14,1.5);if(w){g.fillStyle='#f4f9ff';g.fillRect(x-7,y-5,14,1.5)}}
 else if(k==='stump'){g.fillStyle='#5a3d22';g.fillRect(x-4,y-6,8,6);g.fillStyle='#c9a36a';ell(g,x,y-6,4,1.6)}
 else if(k==='bushA'||k==='bushB'){g.fillStyle=w?'#e6eef6':s===2?'#a8602a':'#2f7a3a';ell(g,x,y-4,7,5);g.fillStyle=w?'#fff':'#5aa84a';ell(g,x-2,y-6,3.5,2.2)}
 else{g.strokeStyle=w?'#dfe8f0':s===2?'#8a6a2a':'#2f8a3a';g.lineWidth=1.2;g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(x,y);g.lineTo(x+i*3,y-7+Math.abs(i))}g.stroke()}}
// puiden korvaus: tiilipuu (pine/tall/big) tai vara-puu (e.k) jos kuva puuttuu
function woDrFt(g,e,t,s){const sh=woFtSheet(s);if(!sh){woDrTree(g,e,t);return}
 const q=WO_FT[e.ft],sc=e.ft==='big'?2:1,h=Math.abs(e.x-wp.x)<q[2]*sc*.5&&wp.y<e.y&&wp.y>e.y-q[3]*sc+6;if(h)g.globalAlpha=.5;
 g.imageSmoothingEnabled=false;g.drawImage(sh,q[0],q[1],q[2],q[3],Math.round(e.x-q[2]*sc/2),Math.round(e.y-q[3]*sc+4*sc),q[2]*sc,q[3]*sc);g.imageSmoothingEnabled=true;if(h)g.globalAlpha=1}

// ---------- K14: syvä metsä: vanhan alueen jatke (polut, puro, suo, kalliot, puut) ----------
const WO_SQT2=[];
(function(){const r=seeded(2600),GW=WO_GW,blk=(x,y)=>{if(x>=0&&y>=0&&x<WO_W&&y<WO_H)WO_G[((y/20)|0)*GW+((x/20)|0)]=2},PN=WO_PATHS.slice(WO_NPO),PL=WO_PLANK.slice(WO_NPL),
 nearNew=(x,y,m)=>PN.some(p=>woLineD(x,y,p,1)<p[0]/2+m)||PL.some(p=>woLineD(x,y,p,1)<p[0]/2+m+6)||woLineD(x,y,WO_BROOK2,0)<m+10||WO_BOG.some(e=>((x-e[0])/(e[2]+m))**2+((y-e[1])/(e[3]+m))**2<1);
 // 1) vanhan alueen puut uusien polkujen, puron ja suon tieltä; vanhan reunan tiheä seinä avataan
 for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr!==woDrTree||o.x>=WO_OW||o.y>=WO_OH)continue;
  if(!(nearNew(o.x,o.y,20)||((o.x>1950||o.y>1350)&&r()<.7)))continue;
  WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);const i=((o.y/20)|0)*GW+((o.x/20)|0);if(WO_G[i]===2&&!WO_PROPS.some(p=>p.b&&((p.y-1)/20|0)===((o.y/20)|0)&&Math.abs(p.x-o.x)<21))WO_G[i]=0}
 // 2) maasto: suo, puro, kalliot, polut, pitkospuut
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*20+10,y=gy*20+10,i=gy*GW+gx;let t=WO_G[i];
  if(t===0){if(woInBog(x,y))t=3;else if(woLineD(x,y,WO_BROOK2,0)<15)t=5;else if(woInRock(x,y))t=2;else if(PN.some(p=>woLineD(x,y,p,1)<=Math.max(11,p[0]/2+3)))t=1}
  if((t===0||t===1||t===3||t===5)&&PL.some(p=>woLineD(x,y,p,1)<=p[0]/2+3))t=6;
  WO_G[i]=t}
 // 3) uuden alueen puut
 const clrN=PLACES.map(p=>[p.x,p.y+8,92]).concat(WO_PROPS4.map(o=>[o.x,o.y,38]),WO_POI4.map(o=>[o.x,o.y,40]),[[2430,1672,150],[1330,1610,70],[2350,310,60],[1450,566,40]]);
 for(let gy=0;gy<WO_GH;gy++)for(let gx=0;gx<GW;gx++){if(gx<WO_OW/20&&gy<WO_OH/20)continue;const x=gx*20+10,y=gy*20+10,i=gy*GW+gx,d=woDens2(x,y);
  if(WO_G[i]||r()>=d||nearNew(x,y,20)||clrN.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]))continue;
  const q=r(),pk=r();let k,ft=null;if(pk<.38){ft=q<.45?'pine':q<.85?'tall':'big';k=ft==='pine'?(q<.2?0:1):2}else k=q<.5?1:q<.78?0:q<.9?3:2;
  WO_G[i]=2;const tr={x:x+(r()-.5)*8,y:y+2+(r()-.5)*8,k,dr:ft?woDrFt:woDrTree};if(ft)tr.ft=ft;WO_STAT.push(tr);if(d<.3&&WO_SQT2.length<60&&r()<.1)WO_SQT2.push(tr)}
 // 4) kerättävät uudelle alueelle
 for(let n=0;n<4000&&WO_PKP.length<62;n++){const x=40+r()*(WO_W-80),y=40+r()*(WO_H-80);if(x<WO_OW&&y<WO_OH)continue;const gx=(x/20)|0,gy=(y/20)|0;
  if(WO_G[gy*GW+gx]||x<120||y<120||x>WO_W-120||y>WO_H-120||WO_PKP.some(p=>Math.hypot(p.x-x,p.y-y)<70))continue;WO_PKP.push({i:WO_PKP.length,x:gx*20+10,y:gy*20+10})}
 // 5) esineet
 for(const o of WO_PROPS4){if(o.b===1)blk(o.x,o.y-1);if(o.b===2){blk(o.x-10,o.y-1);blk(o.x+10,o.y-1)}if(o.bw)for(let dx=-o.bw;dx<=o.bw;dx+=20)blk(o.x+dx,o.y-1);WO_PROPS.push(o);WO_STAT.push(o)}
})();

// ---------- Myöhemmin lisätyt paikat (esim. sisa.js:n PLACES.push) ----------
// woSyncPlaces: jokaiselle uudelle paikalle estoruudut, y-lajiteltu piirto-olio, puiden raivaus ympäriltä ja maaston uudelleenrakennus (varjot).
let woPlN=PLACES.length;
function woSyncPlaces(){if(PLACES.length===woPlN)return;
 for(let i=woPlN;i<PLACES.length;i++){const p=PLACES[i];if(!p||!(p.x>=0)||!(p.y>=0))continue;
  for(let k=WO_STAT.length-1;k>=0;k--){const o=WO_STAT[k];if(o.dr===woDrTree&&Math.abs(o.x-p.x)<64&&o.y>p.y-34&&o.y<p.y+70){WO_STAT.splice(k,1);const q=WO_SQT.indexOf(o);if(q>=0)WO_SQT.splice(q,1);
    if(o.x>=0&&o.y>=0&&o.x<WO_W&&o.y<WO_H&&WO_G[((o.y/20)|0)*WO_GW+((o.x/20)|0)]===2)WO_G[((o.y/20)|0)*WO_GW+((o.x/20)|0)]=0}}
  for(let y=p.y-20;y<p.y+20;y+=20)for(let x=p.x-40;x<p.x+40;x+=20){const X=x+10,Y=y+10;if(X>=0&&Y>=0&&X<WO_W&&Y<WO_H)WO_G[((Y/20)|0)*WO_GW+((X/20)|0)]=2}
  WO_STAT.push({x:p.x,y:p.y+22,p,dr:woDrPlace})}
 woPlN=PLACES.length;woBuilt=-1;woStatN=-1;woLitC_reset()}
function woLitC_reset(){for(const k in WO_LITC)delete WO_LITC[k]}

// ---------- Törmäys ja reititys ----------
function woT(x,y){return x<0||y<0||x>=WO_W||y>=WO_H?2:WO_G[((y/20)|0)*WO_GW+((x/20)|0)]}
function woOkT(t,ice){return t!==2&&t!==5&&(t!==3||ice)}
function woFree(x,y,r){r=r||6;const ice=woSeason()===3;
 return x>=r+2&&y>=r+2&&x<=WO_W-r-2&&y<=WO_H-r-2&&woOkT(woT(x-r,y-r),ice)&&woOkT(woT(x+r,y-r),ice)&&woOkT(woT(x-r,y+r),ice)&&woOkT(woT(x+r,y+r),ice)}
function woMove(o,dx,dy,r){if(dx&&woFree(o.x+dx,o.y,r))o.x+=dx;if(dy&&woFree(o.x,o.y+dy,r))o.y+=dy}
function woUnstick(o){if(woFree(o.x,o.y,6))return;const gx=Math.max(0,Math.min(WO_GW-1,(o.x/20)|0)),gy=Math.max(0,Math.min(WO_GH-1,(o.y/20)|0));
 for(let r=0;r<60;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
  const x=(gx+dx)*20+10,y=(gy+dy)*20+10;if(woFree(x,y,6)){o.x=x;o.y=y;return}}}
function woSpeed(x,y){const t=woT(x,y),w=woSeason()===3;return t===1||t===6?235:t===4?150:t===3?195:w?158:175}
const WO_PD=new Int32Array(WO_GW*WO_GH),WO_PP=new Int32Array(WO_GW*WO_GH),WO_COST=[150,100,0,130,170,0,100],WO_NX=[1,-1,0,0,1,1,-1,-1],WO_NY=[0,0,1,-1,1,-1,1,-1];
// woPath: Dijkstra ruudukossa (polut halvempia). Palauttaa reittipisteet; jos kohteeseen ei pääse, reitti vie lähimpään saavutettavaan ruutuun.
function woPath(sx,sy,tx,ty){const GW=WO_GW,G=WO_G,D=WO_PD,PV=WO_PP,hp=[],ice=woSeason()===3,ci=(x,y)=>Math.max(0,Math.min(WO_GH-1,(y/20)|0))*GW+Math.max(0,Math.min(GW-1,(x/20)|0)),s=ci(sx,sy),t=ci(tx,ty);
 const push=v=>{let k=hp.length;hp.push(v);while(k>0){const p=(k-1)>>1;if(hp[p]<=v)break;hp[k]=hp[p];k=p}hp[k]=v};
 const pop=()=>{const top=hp[0],v=hp.pop(),n=hp.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hp[c+1]<hp[c])c++;if(hp[c]>=v)break;hp[k]=hp[c];k=c}hp[k]=v}return top};
 D.fill(2e9);D[s]=0;PV[s]=-1;push(s);let best=s,bd=1e18;
 while(hp.length){const v=pop(),d=Math.floor(v/16384),i=v-d*16384;if(d>D[i])continue;
  const gx=i%GW,gy=(i/GW)|0,e=(gx*20+10-tx)**2+(gy*20+10-ty)**2;if(e<bd){bd=e;best=i}
  if(i===t){best=t;break}
  for(let k=0;k<8;k++){const dx=WO_NX[k],dy=WO_NY[k],nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=GW||ny>=WO_GH)continue;
   const j=ny*GW+nx;if(!woOkT(G[j],ice))continue;if(dx&&dy&&(!woOkT(G[i+dx],ice)||!woOkT(G[i+dy*GW],ice)))continue;
   const nd=d+((dx&&dy?WO_COST[G[j]]*1.414:WO_COST[G[j]])|0);if(nd<D[j]){D[j]=nd;PV[j]=i;push(nd*16384+j)}}}
 const a=[];for(let i=best;i!==s&&i>=0;i=PV[i])a.push([(i%GW)*20+10,((i/GW)|0)*20+10]);a.reverse();
 if(best===t&&woFree(tx,ty,6)){if(a.length)a[a.length-1]=[tx,ty];else a.push([tx,ty])}
 return a}
function woLos(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/7);for(let i=1;i<=n;i++)if(!woFree(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,7))return false;return true}
function woGo(x,y,auto){wp.auto=auto||null;wp.stuck=0;const p=woPath(wp.x,wp.y,x,y);
 if(!p.length){wp.tx=null;wp.path=null;return false}
 wp.path=p;wp.pi=0;wp.tx=p[0][0];wp.ty=p[0][1];return true}
function woCell(x,y){return woT(x,y)} // ruudun tyyppi (testejä ja muita moduuleja varten)

// ---------- Kyläläiset ja skeneväki ----------
function woLook(r,o){const p=a=>a[(r()*a.length)|0];return Object.assign({skin:p(SKIN),hair:p(HAIR),shirt:p(SHIRT),pants:p(PANTS),hat:null,hc:p(SHIRT),hs:p(GY_HS),dt:(r()*4)|0,acc:r()<.3?p(GY_ACC):null},o||{})}
const WO_NPC=(function(){const r=seeded(31),N=(id,e,n,x,y,rad,look,l)=>{const L=woLook(r,look);return{id,e,n,x,y,ax:x,ay:y,r:rad,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l,tx:x,ty:y,mv:false,w:1+r()*4,sp:42+r()*22,ph:r()*9,dr:woDrNpc}};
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
function woDrNpc(g,n,t,s){const mw=WO_MW[n.id],m=mw!=null&&woFans()>=mw;
 guy(g,n.x,n.y,m?woMerchL(n,s):s===3?n.LW:n.L,t+n.ph,n.mv);if(m)woMerchLogo(g,n.x,n.y);
 if(woHints&&S&&!(S.wo&&S.wo.seen&&S.wo.seen['n_'+n.id]))bubble(g,n.x+12,n.y-44,'!','#ffd84a')}
function woWander(n,dt,sp,r){n.w-=dt;
 if(n.mv){const dx=n.tx-n.x,dy=n.ty-n.y,l=Math.hypot(dx,dy);if(l<6||n.w<0){n.mv=false;n.w=R(1,5)}
  else{const ox=n.x,oy=n.y;woMove(n,dx/l*sp*dt,dy/l*sp*dt,r);if(dx)n.d=dx<0?-1:1;if(Math.abs(n.x-ox)+Math.abs(n.y-oy)<sp*dt*.4){n.mv=false;n.w=R(.5,2)}}}
 else if(n.w<0){const a=R(0,6.28),rr=R(20,n.r),x=n.ax+Math.cos(a)*rr,y=n.ay+Math.sin(a)*rr;if(woFree(x,y,r)){n.tx=x;n.ty=y;n.mv=true;n.w=R(4,9)}else n.w=.3}}
function woTalk(n){const o=woS(),k='n_'+n.id,i=o.seen[k]|0;o.seen[k]=i+1;const opts=[{t:rnd([LL('Jaa.','Huh.'),LL('Niinpä.','Indeed.'),LL('Kiitti vinkistä.','Thanks for the tip.'),LL('Selvä homma.','Sounds good.'),LL('Pitää miettiä.','Gotta think about that.')])}];
 if(n.id==='mummo'&&!woWk().pulla)opts.unshift({t:LL('Ota pulla','Take a bun'),sub:LL('+4 energiaa (kerran viikossa)','+4 energy (once a week)'),fn:()=>{woWk().pulla=1;S.energy=cl(S.energy+4);log('good',LL('Mummo työnsi taskuusi pullan. +4 energiaa.','Granny slipped a bun into your pocket. +4 energy.'));woToast(LL('Pulla oli vielä lämmin.','The bun was still warm.'));save()}});
 try{const x=woNpcOpts(n);if(x&&x.length)opts.splice(opts.length-1,0,...x)}catch(e){} // K13: kyläläisten pikku pyynnöt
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
   {t:LL('Anna kissa takaisin','Give the cat back'),sub:LL('+15 € · +3 inspiraatiota','+15 € · +3 inspiration'),fn:()=>{if(h.done)return;S.money+=15;S.insp=cl(S.insp+3);woHapEnd(h,LL('Toit Mirrin kotiin. Helmi työnsi taskuusi löytöpalkkion: +15 €, +3 inspiraatiota.','You brought Mirri home. Helmi slipped a finder\'s fee into your pocket: +15 €, +3 inspiration.'),LL('Mirri on kotona!','Mirri is home!'))}}]})}},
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
function woDrVis(g,v,t,s){guy(g,v.x,v.y,s===3?v.LW:v.L,t+v.ph,false);const h=S.wo&&S.wo.hp;if(woHints&&h&&!h.done)bubble(g,v.x+12,v.y-44,'!','#ff8ad1')}
function woDrPoster(g,v){const x=v.x,y=v.y,h=S.wo&&S.wo.hp;g.fillStyle='rgba(0,0,0,.3)';ell(g,x,y,8,3);g.fillStyle='#6b4a22';g.fillRect(x-1.5,y-34,3,34);
 g.fillStyle='#f4e8c8';g.fillRect(x-14,y-52,28,22);g.fillStyle='#ff5fa8';g.fillRect(x-14,y-52,28,5);g.fillStyle='#15101f';g.fillRect(x-10,y-42,20,2);g.fillRect(x-10,y-37,14,2);
 if(woHints&&h&&!h.done)bubble(g,x+16,y-56,'!','#ff8ad1')}
function woDrCat(g,c,t){const x=c.x,y=c.y,w=Math.sin(t*3)*2;g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y,9,3);g.fillStyle='#e8a050';ell(g,x,y-6,8,5);g.beginPath();g.arc(x+7,y-10,4.5,0,7);g.fill();
 poly(g,[x+4,y-13,x+5,y-18,x+8,y-14]);poly(g,[x+8,y-14,x+10,y-18,x+11,y-12]);g.strokeStyle='#e8a050';g.lineWidth=2;g.beginPath();g.moveTo(x-7,y-7);g.quadraticCurveTo(x-14,y-14+w,x-11,y-18+w);g.stroke();
 g.fillStyle='#15101f';g.fillRect(x+7,y-11,1.5,1.5);g.fillRect(x+10,y-11,1.5,1.5);if(woHints)bubble(g,x+2,y-26,'!','#ffd84a')}
function woMkVis(d){const r=seeded(d.x*7+d.y),L=woLook(r,d.look),v={id:'h_'+d.id,e:d.e,n:d.n,x:d.x,y:d.y,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),mv:false,ph:r()*9,vis:1,lbl:d.lbl,
  dr:d.obj?woDrPoster:woDrVis,talk:()=>d.go(woHp(),v)};woUnstick(v);return v}
function woMkCat(){const v={id:'h_mirri',e:'🐈',n:LL('Mirri-kissa','Mirri the cat'),x:1195,y:985,mv:false,vis:1,lbl:LL('Nosta kissa syliin','Pick up the cat'),dr:woDrCat,
  talk:()=>{const h=woHp();if(h.st!==1)return;openDlg({title:LL('🐈 Mirri-kissa','🐈 Mirri the cat'),text:LL('Mirri istuu bileaukion kaiuttimen vieressä ja tuijottaa sinua. Ilmeestä päätellen se on kuullut jo kaiken, eikä ollut vaikuttunut.','Mirri sits next to the party clearing speaker and stares at you. Judging by the look, she has heard it all and was not impressed.'),opts:[
   {t:LL('Nosta syliin','Pick her up'),sub:LL('Vie Mirri takaisin Helmille','Take Mirri back to Helmi'),fn:()=>{if(h.st!==1)return;h.st=2;woVisC=null;woToast(LL('Mirri on sylissä! Vie se Helmille.','You are holding Mirri! Take her to Helmi.'));log('',LL('Löysit Mirrin. Vie kissa takaisin Helmille.','You found Mirri. Take the cat back to Helmi.'));save()}},{t:LL('Anna olla','Leave her')}]})}};woUnstick(v);return v}
function woVisList(){if(!S||!S.week)return WO_NONE;const h=woHp(),k=h.w+h.id+(h.st|0);if(woVisC&&woVisC.k===k)return woVisC.a;
 const d=WO_HAP.find(q=>q.id===h.id),a=[];if(d){a.push(woMkVis(d));if(d.cat&&h.st===1)a.push(woMkCat())}
 woVisC={k,a};return a}
const WO_NB={d:0,b:null};function woNb(n){const d=Math.hypot(n.x-wp.x,n.y-wp.y);if(d<WO_NB.d){WO_NB.d=d;WO_NB.b=n}}

// ---------- Eläimet ----------
function woDrMoose(g,m,t){const x=m.x,y=m.y,d=m.d,b=m.mv?Math.sin(t*(m.flee>0?16:7))*3:0;shadow(g,x,y,22);
 g.fillStyle='#4a3324';[[-15,b],[-8,-b],[7,-b],[14,b]].forEach(a=>g.fillRect(x+a[0],y-22,4,22-Math.max(0,a[1])));
 g.fillStyle='#5d4230';ell(g,x,y-30,22,12);ell(g,x+d*22,y-41,9,7);g.fillRect(x+d*27-4,y-40,8,9);g.fillStyle='#6f5240';ell(g,x-d*4,y-36,12,5);
 g.fillStyle='#c9b28a';poly(g,[x+d*17,y-46,x+d*8,y-60,x+d*14,y-57,x+d*17,y-64,x+d*20,y-56,x+d*26,y-60,x+d*23,y-46]);g.fillStyle='#15101f';g.fillRect(x+d*25-1,y-43,2,2)}
const WO_MOOSE={x:1560,y:1150,ax:1560,ay:1150,r:200,tx:0,ty:0,mv:false,w:2,d:1,flee:0,fx:1,fy:0,said:0,dr:woDrMoose};
function woUpdMoose(m,dt){const dx=m.x-wp.x,dy=m.y-wp.y,d=Math.hypot(dx,dy);
 if(d<105&&m.flee<=0){m.flee=2.2;const a=Math.atan2(dy,dx)+R(-.5,.5);m.fx=Math.cos(a);m.fy=Math.sin(a);if(!m.said){m.said=1;woToast(LL('Hirvi säikähti ja loikki tiehensä. Pysy vähän kauempana.','The moose got spooked and bounded away. Keep a bit more distance.'))}}
 if(m.flee>0){m.flee-=dt;m.mv=true;m.d=m.fx<0?-1:1;const ox=m.x,oy=m.y;woMove(m,m.fx*210*dt,m.fy*210*dt,7);
  if(Math.abs(m.x-ox)+Math.abs(m.y-oy)<1){const a=R(0,6.28);m.fx=Math.cos(a);m.fy=Math.sin(a)}if(m.flee<=0){m.mv=false;m.w=1}return}
 woWander(m,dt,34,7)}
function woDrSq(g,q,t,s){const x=q.x,y=q.y,d=q.d,h=q.st===1?Math.abs(Math.sin(t*20))*4:0;g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y,5,2);g.fillStyle=s===3?'#8a8f98':'#b5652a';
 ell(g,x,y-5-h,5,4);ell(g,x-d*6,y-10-h,3,6);g.beginPath();g.arc(x+d*4,y-9-h,3,0,7);g.fill();g.fillStyle='#15101f';g.fillRect(x+d*5,y-10-h,1.5,1.5)}
const WO_SQ=[];for(let i=0;i<6&&WO_SQT.length;i++){const c=WO_SQT[(i*7+3)%WO_SQT.length];WO_SQ.push({x:c.x+9,y:c.y+3,tx:0,ty:0,st:0,w:0,d:1,dr:woDrSq})}
for(let i=0;i<4&&WO_SQT2.length;i++){const c=WO_SQT2[(i*5+1)%WO_SQT2.length];WO_SQ.push({x:c.x+9,y:c.y+3,tx:0,ty:0,st:0,w:0,d:1,dr:woDrSq,lst:WO_SQT2})} // K14: syvän metsän oravat
function woUpdSq(q,dt){
 if(q.st===0){if(Math.hypot(q.x-wp.x,q.y-wp.y)<72){let c=null;for(let k=0;k<8;k++){c=rnd(q.lst||WO_SQT);const d=Math.hypot(c.x-q.x,c.y-q.y);if(d>60&&d<420)break}q.tx=c.x+9;q.ty=c.y+3;q.st=1}}
 else if(q.st===1){const dx=q.tx-q.x,dy=q.ty-q.y,l=Math.hypot(dx,dy);if(l<8){q.st=2;q.w=R(2,4)}else{q.x+=dx/l*270*dt;q.y+=dy/l*270*dt;q.d=dx<0?-1:1}}
 else if((q.w-=dt)<0)q.st=0}
function woDrBirds(g,b,t,s){if(b.st===0){for(let i=0;i<b.n;i++){const x=b.x+(i*37%50)-25,y=b.y+(i*53%30)-15,pk=Math.sin(t*5+i*2)>.4?2:0;g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y,4,1.5);
  g.fillStyle=s===3?'#e8c23a':'#2a2530';ell(g,x,y-3,4,3);g.fillStyle='#2a2530';g.beginPath();g.arc(x+3,y-5+pk,2.2,0,7);g.fill();g.fillStyle='#ffb347';g.fillRect(x+5,y-5+pk,2,1)}}}
const WO_BIRDS=[[640,472],[1250,500],[1040,930],[960,1180],[1500,480],[330,880]].map((a,i)=>({x:a[0],y:a[1],n:3+i%3,st:0,t:0,vx:0,dr:woDrBirds}));
[[2120,1150],[2450,1500],[1100,1560],[2300,520],[700,1650]].forEach((a,i)=>WO_BIRDS.push({x:a[0],y:a[1],n:3+i%3,st:0,t:0,vx:0,dr:woDrBirds})); // K14: syvän metsän linnut
function woUpdBirds(b,dt){const d=Math.hypot(b.x-wp.x,b.y-wp.y);if(b.st===0){if(d<86){b.st=1;b.t=0;b.vx=(b.x<wp.x?-1:1)*R(70,120)}}else{b.t+=dt;if(b.t>9&&d>260)b.st=0}}
const WO_MOSQ={x:790,y:1040};
// Pyöräilijä: kulkee päätietä pitkin päivällä ei-talvella (ohikulkija, ei keskustelua). Soittaa kelloa kun menee ohi.
const WO_BL=woLook(seeded(77),{hat:'cap',hc:'#ff7ad1',shirt:'#4fc3ff'});
const WO_BIKE={x:0,y:436,d:1,on:0,w:14,bell:0,dr:woDrBike};
function woDrBike(g,b,t){const x=b.x,y=b.y,d=b.d,sp=t*16;shadow(g,x,y,14);g.lineWidth=1.6;g.strokeStyle='#15101f';
 for(const o of [-9,9]){g.beginPath();g.arc(x+o,y-5,5,0,7);g.stroke();g.beginPath();g.moveTo(x+o+Math.cos(sp)*5,y-5+Math.sin(sp)*5);g.lineTo(x+o-Math.cos(sp)*5,y-5-Math.sin(sp)*5);g.stroke()}
 g.strokeStyle='#d6362f';g.beginPath();g.moveTo(x-9,y-5);g.lineTo(x-1,y-14);g.lineTo(x+6*d,y-5);g.moveTo(x-1,y-14);g.lineTo(x+9*d,y-15);g.stroke();
 guy(g,x-2*d,y-5,WO_BL,0,false)}
function woUpdBike(b,dt){if(!b.on){if((b.w-=dt)>0)return;if(woSeason()!==3&&woNight()<.5&&woWeather()!=='rain'){b.on=1;b.d=Math.random()<.5?1:-1;b.x=b.d>0?40:1660;b.y=b.d>0?438:420;b.bell=0}else b.w=5;return}
 b.x+=b.d*125*dt;if(!b.bell&&Math.abs(b.x-wp.x)<80&&Math.abs(b.y-wp.y)<70){b.bell=1;woToast(LL('Kling kling! Pyöräilijä ohittaa.','Ring ring! A cyclist passes by.'));woSfx('bell',.45)}
 if(b.x<20||b.x>1680){b.on=0;b.w=R(25,55)}}
// Jäljet: lumessa sinertävät, sateessa märät, kuivalla polulla pölyhaituva
const WO_FP=[];let woFpD=0,woFpS=1,woFade=0;
function woFoot(ox,oy){const d=Math.hypot(wp.x-ox,wp.y-oy);if(d<.2||d>30){return}woFpD+=d;if(woFpD<13)return;woFpD=0;woFpS=-woFpS;
 const tt=woT(wp.x,wp.y),s=woSeason();if(tt===3||tt===5||tt===6)return;const wx=woWeather(),k=s===3?1:wx==='rain'?2:tt===1&&s!==0?3:0;if(!k)return;
 WO_FP.push({x:wp.x-(wp.x-ox)/d*3+(oy-wp.y)/d*3.5*woFpS,y:wp.y+4+(wp.x-ox)/d*3.5*woFpS,t:time,k});if(WO_FP.length>26)WO_FP.shift();
 if(k!==3&&(++woStepN%6===0))woSfx('step',k===2?.5:.38)} // askeleet lumessa ja sateessa harvakseltaan (joka kuudes jälki)
let woStepN=0;
function woPrints(g,t,c){for(let i=0;i<WO_FP.length;i++){const f=WO_FP[i],a=t-f.t,l=f.k===1?9:f.k===2?4:1.2;if(a>l||a<0||f.x<c.x-10||f.x>c.x+VW+10||f.y<c.y-10||f.y>c.y+VH+10)continue;const q=1-a/l;
  if(f.k===3){g.fillStyle='rgba(225,205,160,'+(q*.4).toFixed(2)+')';g.beginPath();g.arc(f.x,f.y-2-a*3,2+a*5,0,7);g.fill()}
  else{g.fillStyle=f.k===1?'rgba(70,95,140,'+(q*.5).toFixed(2)+')':'rgba(20,30,50,'+(q*.4).toFixed(2)+')';ell(g,f.x,f.y,2.6,1.6)}}}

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
function nearPlace(){return PLACES.find(p=>Math.hypot(p.x-wp.x,p.y+WO_DOOR-wp.y)<48)}
// oven kohta: jos paikan y ei ole 20:n monikerta, estoruudut ulottuvat oven eteen – siirretään ovipistettä alaspäin kunnes pelaaja mahtuu
function woDoor(p){let y=p.y+WO_DOOR;for(let k=0;k<16&&!woFree(p.x,y,6);k++)y+=2;return y}
function woSfx2(n,fb,v){try{if(!sfx(n,v)&&fb)sfx(fb,v)}catch(e){}} // näyte jos ladattu, muuten vanha syntetisoitu ääni
function enterPlace(id){if(S)woS().seen['p_'+id]=1;wp.path=null;woSfx2('doorOpen','door',.8);
 // Jörön valikko tulee hahmot.js:stä (CA_MENU.joro); jos se puuttuu, näytetään lyhyt teksti eikä kaadu
 if(id==='joro'&&!(typeof CA_MENU!=='undefined'&&CA_MENU&&CA_MENU.joro)){return openDlg({title:'🍷 '+LL('Jörön tila','Jörö\'s Homestead'),text:LL('Hirsitalon savupiipusta nousee savua. Pihalla koira nostaa päätään, ja aitasta kuuluu hyvin tarkkaa jumputusta. Kukaan ei ole juuri nyt kotona – mutta pöydällä on pullo ja lappu: ”Palaa pian.”','Smoke rises from the chimney of the log house. In the yard a dog lifts its head, and a very precise thump comes from the shed. Nobody is home right now – but there is a bottle on the table and a note: “Back soon.”'),opts:[CLOSE]})}
 placeMenu(id)}
function woRec(id){const o=woS(),r=WO_REC[id];
 if(o.rec.includes(id))return openDlg({title:'🎙️ '+r.n,text:LL('Tämä on jo nauhalla. ','This is already on tape. ')+rnd([LL('Toinen otto ei olisi yhtään parempi.','A second take would not be any better.'),LL('Kuuntelet hetken ihan vain huviksesi.','You listen for a moment just for fun.'),LL('Hyvä sämple ei kulu kuuntelemalla.','A good sample does not wear out from listening.')]),opts:[CLOSE]});
 openDlg({title:LL('🎙️ Kenttä-äänitys: ','🎙️ Field Recording: ')+r.n,text:r.d,opts:[{t:LL('Äänitä','Record'),sub:LL('+5 inspiraatiota · uusi sämple kokoelmaan (kerran)','+5 inspiration · a new sample for the collection (once)'),fn:()=>{if(o.rec.includes(id))return;o.rec.push(id);S.insp=cl(S.insp+5);
  log('good',LL('Äänitit: '+r.n+'. +5 inspiraatiota. ('+o.rec.length+'/'+WO_RECN+' kenttä-äänitystä)','You recorded: '+r.n+'. +5 inspiration. ('+o.rec.length+'/'+WO_RECN+' field recordings)'));
  if(o.rec.length%4===0){const f=o.rec.length>=WO_RECN?25:10;S.fans+=f;log('ev good',(o.rec.length>=WO_RECN?LL('Kaikki kenttä-äänitykset koossa! Julkaisit legendaarisen sämplepaketin.','All field recordings collected! You released a legendary sample pack.'):LL('Julkaisit pienen sämplepaketin kenttä-äänityksistäsi.','You released a small sample pack of your field recordings.'))+LL(' +'+f+' fania.',' +'+f+' fans.'))}
  woBlip();woSfx('pop',.8);if(o.rec.length>=WO_RECN)woSfx('ach');woToast(LL('🎙️ '+r.n+' on nauhalla!','🎙️ '+r.n+' is on tape!'));emit('worec',id,o.rec);save()}},{t:LL('Ei nyt','Not now')}]})}
function woPoi(q){const o=woS();
 if(q.t==='post')return woPost();
 if(q.t==='act'){woSfx('click',.4);return q.go()}
 if(q.t==='rec'){const id=q.rec();if(id)woRec(id);else openDlg({title:LL('🎙️ Ei äänitettävää','🎙️ Nothing to Record'),text:q.no,opts:[CLOSE]})}
 else if(q.t==='sign')openDlg({title:LL('🪧 Kyltti','🪧 Sign'),text:typeof q.txt==='function'?q.txt():q.txt,opts:[CLOSE]});
 else if(q.t==='once'){if(o.seen[q.id])openDlg({title:q.ti,text:q.tx2,opts:[CLOSE]});
  else openDlg({title:q.ti,text:q.tx,opts:[{t:q.bt,sub:q.sub,fn:()=>{if(o.seen[q.id])return;o.seen[q.id]=1;q.fn();woSfx('bell');woSfx('ach',.7);woToast(LL('🗝️ Salapaikka löytyi! ','🗝️ Secret spot found! ')+woNS()+'/'+WO_POI.filter(z=>z.t==='once').length);save()}},{t:LL('Antaa olla','Leave it')}]})}
 else if(q.t==='wk'){const w=woWk();if(w[q.id])openDlg({title:q.ti,text:q.tx2,opts:[CLOSE]});else openDlg({title:q.ti,text:q.tx,opts:[{t:q.bt,sub:q.sub,fn:()=>{const w2=woWk();if(w2[q.id])return;w2[q.id]=1;q.fn();save()}},{t:LL('Antaa olla','Leave it')}]})}
 else if(q.t==='rest'){const w=woWk();openDlg({title:LL('🔥 Laavu & nuotio','🔥 Lean-to & Campfire'),text:w.laavu?LL('Nuotio rätisee yhä, mutta olet jo levännyt täällä tällä viikolla. Makkaratikku nojaa kiveen tyhjänä.','The campfire still crackles, but you have already rested here this week. The sausage stick leans empty against a rock.'):LL('Nuotio rätisee. Joku on jättänyt makkaratikun nojalleen ja termospullon, jossa on vielä lämmintä.','The campfire crackles. Someone has left a sausage stick leaning and a thermos that is still warm.'),
  opts:w.laavu?[CLOSE]:[{t:LL('Istahda hetkeksi','Sit down for a while'),sub:LL('+4 energiaa (kerran viikossa)','+4 energy (once a week)'),fn:()=>{if(woWk().laavu)return;woWk().laavu=1;S.energy=cl(S.energy+4);log('good',LL('Istuit laavulla nuotion ääressä. +4 energiaa.','You sat by the campfire at the lean-to. +4 energy.'));save()}},{t:LL('Jatka matkaa','Move on')}]})}}
function woNear(){const p=nearPlace();if(p)return{t:p.n,p,f:()=>enterPlace(p.id)};
 WO_NB.d=40;WO_NB.b=null;for(const n of WO_NPC)if(n.on!==false)woNb(n);for(const n of woVisList())woNb(n);const b=WO_NB.b;
 if(b)return{t:b.lbl||(LL('Juttele: ','Talk: ')+b.n),f:()=>b.talk?b.talk():woTalk(b)};
 let q=null,bd=1e9;for(const o of WO_POI){if(o.on&&!o.on())continue;const d=Math.hypot(o.x-wp.x,o.y-wp.y);if(d<o.r&&d<bd){bd=d;q=o}}
 if(q)return{t:q.n,f:()=>woPoi(q)};
 const m=WO_MOOSE;if(S&&Math.hypot(m.x-wp.x,m.y-wp.y)<175&&!woS().rec.includes('hirvi'))return{t:LL('Äänitä hirvi','Record the moose'),f:()=>woRec('hirvi')};
 return null}
function woMap(){const o=woS(),s=woSeason(),sec=WO_POI.filter(q=>q.t==='once'),ns=sec.filter(q=>o.seen[q.id]).length;
 openDlg({title:LL('🗺️ Saundimetsän kartta','🗺️ Saundimetsä Map'),text:WO_SEAS[s]+LL(', viikko ',', week ')+woWoy()+' · '+(woAurora()?LL('revontulia','northern lights'):WO_WXN[woWeather()])+'<br>'+LL('Kenttä-äänitykset: <b>'+o.rec.length+'/'+WO_RECN+'</b> · Salapaikat: <b>'+ns+'/'+sec.length+'</b><br>Pikamatka onnistuu paikkoihin, joissa olet jo käynyt.','Field recordings: <b>'+o.rec.length+'/'+WO_RECN+'</b> · Secret spots: <b>'+ns+'/'+sec.length+'</b><br>Fast travel works to places you have already visited.')+'<br>'+LL('Kylän maine: <b>'+WO_TN[woTier()]+'</b> · vuosi '+woYear(),'Village status: <b>'+WO_TN[woTier()]+'</b> · year '+woYear())+(woFest()?'<br>'+LL('🥕 Sadonkorjuujuhla aukion laidalla tällä viikolla!','🥕 Harvest Festival at the edge of the square this week!'):''),
  opts:PLACES.filter(p=>p.id!=='joro'||woJoroFound()).map(p=>({t:p.e+' '+p.n,sub:p.noFast?(p.noFastTxt||LL('Ei pikamatkaa – kävele itse','No fast travel – walk there yourself')):o.seen['p_'+p.id]?LL('Pikamatka','Fast travel'):LL('Et ole vielä käynyt täällä','You have not been here yet'),dis:!!p.noFast||!o.seen['p_'+p.id],fn:()=>{wp.x=p.x;wp.y=p.y+WO_DOOR+4;wp.tx=null;wp.auto=null;wp.path=null;woUnstick(wp)}})).concat(CLOSE)})}

// ---------- Päivitys ----------
function updWorld(dt){woSyncPlaces();
 woDay=(woDay+dt/240)%1;if(woToastT>0)woToastT-=dt;if(woTrip>0)woTrip-=dt;
 woUnstick(wp);woK13Upd(dt);if(woMg){woNearC=null;return}
 if(wp.path){if(wp.tx==null)wp.path=null;else{const p=wp.path;
  while(wp.pi<p.length-1&&Math.hypot(p[wp.pi][0]-wp.x,p[wp.pi][1]-wp.y)<12)wp.pi++;
  if(wp.pi<p.length-1&&woLos(wp.x,wp.y,p[wp.pi+1][0],p[wp.pi+1][1]))wp.pi++;
  wp.tx=p[wp.pi][0];wp.ty=p[wp.pi][1]}}
 const v=steer(wp),sp=woSpeed(wp.x,wp.y),ox=wp.x,oy=wp.y;if(wp.tx==null)wp.path=null;
 woMove(wp,v[0]*sp*dt,v[1]*sp*dt,6);if(v[0]||v[1])woFoot(ox,oy);
 if(wp.tx!=null){if(Math.hypot(wp.x-ox,wp.y-oy)<sp*dt*.3){wp.stuck+=dt;
   if(wp.stuck>.25){wp.stuck=0;if(wp.tries<2){wp.tries++;const p=wp.path,e=p?p[p.length-1]:[wp.tx,wp.ty];woGo(e[0],e[1],wp.auto)}else{wp.tx=null;wp.path=null;wp.auto=null}}}
  else{wp.stuck=0;if(wp.path)wp.tries=0}}else{wp.stuck=0;wp.tries=0}
 if(wp.auto){const p=PLACES.find(p=>p.id===wp.auto);if(!p)wp.auto=null;else if(Math.hypot(p.x-wp.x,woDoor(p)-wp.y)<16){wp.auto=null;wp.tx=null;wp.path=null;enterPlace(p.id);return}}
 // napautettu hahmo tai kohde: perillä juttele / toimi (peruuntuu, jos pelaaja ohjaa itse)
 if(woAuto&&woAuto.n&&woAuto.n.on===false)woAuto=null;
 if(woAuto){const a=woAuto,o=a.n||a.q,d=Math.hypot(o.x-wp.x,o.y-wp.y);
  if(d<(a.n?44:o.r*.8)||(wp.tx==null&&d<(a.n?60:o.r))){woAuto=null;wp.tx=null;wp.path=null;wp.auto=null;if(a.n){if(a.n.talk)a.n.talk();else woTalk(a.n)}else woPoi(a.q);return}
  if(wp.tx==null||wp.auto)woAuto=null;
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
 if(moving(wp)){
  if(woT(px,py)===6&&px>1990&&B.wood<=0){B.wood=.9;woSfx('wood',.35);if(!o.jb){o.jb=1;woToast(LL('Pitkospuut narisevat jalkojesi alla. Suo hengittää.','The boardwalk creaks beneath your feet. The bog breathes.'))}}
  if(px>2150&&px<2400&&py>1000&&B.splash<=0&&woLineD(px,py,WO_BROOK2,0)<45){B.splash=6;woSfx2('splashS','splash',.35)}}
 if(!o.seen.deep&&(px>2010||py>1410)){o.seen.deep=1;woToast(LL('Metsä käy hiljaiseksi. Sammal imee äänet.','The forest goes quiet. The moss soaks up the sound.'))}
 const j=PLACES.find(p=>p.id==='joro');
 if(j&&!o.seen.jfound&&Math.hypot(px-j.x,py-(j.y+30))<260){o.seen.jfound=1;woSfx2('bellS','bell',.7);woSfx('ach',.5);woToast(LL('Savun tuoksua, ja jostain kuuluu jumputusta: Jörön tila!','A smell of woodsmoke and a thump from somewhere: Jörö\'s Homestead!'));
  log('good',LL('Polku vei syvälle metsään ja aukeni pihaksi: hirsitalo, nurmikatto, lapsia, koira ja viinitynnyreitä. Löysit Jörön tilan.','The path led deep into the forest and opened into a yard: a log house, a turf roof, children, a dog and wine barrels. You found Jörö\'s Homestead.'));save()}}
function woWaterJ(g,t,s,c){if(s===3)return;const W=VW,H=VH;if(c.x+W<1950&&c.y+H<1300)return;
 g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.3)';g.beginPath();const B=WO_BROOK2;
 for(let i=0;i<B.length-2;i+=2){if(Math.min(B[i+1],B[i+3])>c.y+H+20||Math.max(B[i+1],B[i+3])<c.y-20||c.x+W<2200||c.x>2340)continue;
  const dx=B[i+2]-B[i],dy=B[i+3]-B[i+1],l=Math.hypot(dx,dy),n=Math.ceil(l/36);for(let k=0;k<n;k++){const a=(t*.35+k/n)%1,x=B[i]+dx*a+Math.sin(k*2.3)*3,y=B[i+1]+dy*a;g.moveTo(x,y);g.lineTo(x+dx/l*9,y+dy/l*9)}}
 for(const e of WO_BOG){if(e[0]+e[2]<c.x||e[0]-e[2]>c.x+W||e[1]+e[3]<c.y||e[1]-e[3]>c.y+H)continue;
  for(let k=0;k<3;k++){const a=(t*.25+k*.33+e[0]*.01)%1,rr=3+a*e[2]*.5,cx0=e[0]-e[2]*.3+k*e[2]*.3,cy0=e[1]+k*5-4;g.moveTo(cx0+rr,cy0);g.ellipse(cx0,cy0,rr,rr*.38,0,0,7)}}
 g.stroke();
 if(s===1){const e=WO_BOG[0];if(e[0]+e[2]>c.x&&e[0]-e[2]<c.x+W&&e[1]+e[3]>c.y&&e[1]-e[3]<c.y+H){[[-30,6],[24,-10]].forEach((a,i)=>{const x=e[0]+a[0],y=e[1]+a[1];g.fillStyle='#4f9a52';ell(g,x,y,6,2.4);if(i){g.fillStyle='#ff9ad1';ell(g,x+1,y-1.4,1.8,1.2)}else{g.fillStyle='#2f7a3a';g.beginPath();g.arc(x+1,y-3,2.2,0,7);g.fill();g.fillStyle='#ffd84a';g.fillRect(x+1.6,y-4,.9,.9)}})}}}
// ruutukoordinaateissa (toimii mielivaltaisella VW/VH): valopilarit päivällä, tulikärpäset ja sumu suon yllä
function woDeepFx(g,t,s,c,nk,wx){if(c.x+VW<1950&&c.y+VH<1300)return;const fx=woFx(),W=VW,H=VH;
 if(fx&&nk<.3&&wx==='clear'&&s!==3){for(let i=0;i<4;i++){const x0=(WO_RX[i+70]*W/800*1.1+i*220)%W,a=.05+.04*Math.sin(t*.4+i*2);g.fillStyle='rgba(255,240,170,'+a.toFixed(3)+')';poly(g,[x0,0,x0+46,0,x0+110,H*.7,x0-90,H*.7])}}
 const b=WO_BOG[0],sx=b[0]-c.x,sy=b[1]-c.y;
 if(s===1&&nk>.2&&fx&&sx>-200&&sx<W+200&&sy>-120&&sy<H+120){g.globalCompositeOperation='lighter';const N=woMb()?5:9;for(let i=0;i<N;i++){const a=Math.sin(t*1.6+i*2.3);if(a<.1)continue;g.globalAlpha=a*Math.min(1,nk*1.6)*.9;g.drawImage(WO_FF,sx+Math.sin(t*.4+i*1.9)*(110+i*6)-12,sy+Math.cos(t*.5+i*1.3)*(55+i*3)-12)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if((wx==='fog'||(nk<.6&&woDay<.4&&s!==1)||s===0)&&sx>-300&&sx<W+300&&sy>-200&&sy<H+200){g.globalAlpha=wx==='fog'?.42:.22;for(let k=0;k<3;k++)g.drawImage(WO_FOG,sx-150+k*120+Math.sin(t*.12+k)*30,sy-70+k*18,260,110);g.globalAlpha=1}}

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
 return{id,e,n:nm,x,y,ax:x,ay:y,r:34,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l:[nm],tx:x,ty:y,mv:false,w:1+r()*4,sp:38+r()*12,ph:r()*9,dr:woDrNpc,on:false,tier,hrs,talk,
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
function woDrKid(g,n,t,s){g.save();g.translate(n.x,n.y);g.scale(.72,.72);guy(g,0,0,s===3?n.LW:n.L,t+n.ph,n.mv);
 if(n.sword){g.strokeStyle='#d8c49a';g.lineWidth=2.4;g.beginPath();g.moveTo(10,-12);g.lineTo(18,-30+Math.sin(t*6+n.ph)*3);g.stroke();g.strokeStyle='#6b4a22';g.lineWidth=2;g.beginPath();g.moveTo(8,-17);g.lineTo(14,-15);g.stroke()}g.restore()}
function woDrWife(g,n,t,s){guy(g,n.x,n.y,s===3?n.LW:n.L,t+n.ph,n.mv);g.fillStyle='#8d6239';g.fillRect(n.x+9,n.y-9,8,6);g.fillStyle='#4f8a46';g.fillRect(n.x+10,n.y-11,6,3);
 if(!n.mv){g.strokeStyle='#6b4a22';g.lineWidth=1.4;g.beginPath();g.moveTo(n.x-10,n.y-12);g.lineTo(n.x-14,n.y-2+Math.sin(t*4)*2);g.stroke()}}
function woDrJoro(g,n,t,s){const d=n.dx||1,dx=n.x-d*24,dy=n.y+5,l=Math.sin(t*10)*1.4,w=Math.sin(t*9)*3;
 shadow(g,dx,dy,9);g.fillStyle='#8a8f98';ell(g,dx,dy-7,8,4.6);g.beginPath();g.arc(dx+d*8,dy-10,3.8,0,7);g.fill();g.fillRect(dx-3,dy-4,2,4+l);g.fillRect(dx+3,dy-4,2,4-l);
 g.fillStyle='#5a5f68';poly(g,[dx+d*7,dy-13,dx+d*9,dy-17,dx+d*10,dy-12]);g.strokeStyle='#8a8f98';g.lineWidth=1.6;g.beginPath();g.moveTo(dx-d*7,dy-8);g.lineTo(dx-d*12,dy-13+w);g.stroke();g.fillStyle='#15101f';g.fillRect(dx+d*10,dy-11,1.3,1.3);
 guy(g,n.x,n.y,s===3?n.LW:n.L,t+n.ph,n.mv);
 g.strokeStyle=n.L.hair;g.lineWidth=2.2;g.beginPath();g.moveTo(n.x-1.5,n.y-24);g.lineTo(n.x-2,n.y-15);g.moveTo(n.x+1.5,n.y-24);g.lineTo(n.x+2,n.y-15);g.stroke();g.fillStyle='#ffd84a';g.fillRect(n.x-3,n.y-15,2,2);g.fillRect(n.x+1,n.y-15,2,2)}
function woJoroTalk(n){const o=woS(),k='n_'+n.id,i=o.seen[k]|0;o.seen[k]=i+1;
 const opts=[{t:LL('Moi moi','Bye for now')}];
 if(n.id==='joro_vaimo'&&!woWk().jmarja)opts.unshift({t:woSeason()===3?LL('Ota talven säilykepurkki','Take a jar of winter preserves'):LL('Maistele kasvimaan antimia','Taste the garden'),sub:LL('+3 energiaa (kerran viikossa)','+3 energy (once a week)'),fn:()=>{const w=woWk();if(w.jmarja)return;w.jmarja=1;S.energy=cl(S.energy+3);log('good',LL('Jörön vaimo työnsi käteesi kourallisen kasvimaan antimia. +3 energiaa.','Jörö\'s wife pressed a handful of garden goodies into your hand. +3 energy.'));woToast(LL('Tuoreen makuista!','Tastes fresh!'));renderHud();save()}});
 openDlg({title:n.e+' '+n.n,text:woSay(n,i),opts})}
(function(){const r=seeded(1499),mk=(id,e,nm,x,y,rad,look,l,dr,ex)=>{const L=woLook(r,look);return Object.assign({id,e,n:nm,x,y,ax:x,ay:y,r:rad,L,LW:Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'}),l,tx:x,ty:y,mv:false,w:1+r()*3,sp:36+r()*10,ph:r()*9,dr,on:false,dx:1},ex)};
 const upd=function(dt){if(!this.want()){if(this.on!==false){this.on=false;this.mv=false}return}
  if(this.on===false){this.on=true;this.x=this.ax;this.y=this.ay;this.mv=false;this.w=2}
  if(Math.hypot(this.x-wp.x,this.y-wp.y)<44){this.mv=false;this.w=Math.max(this.w,.6)}else{woWander(this,dt,this.sp,5);if(this.mv)this.dx=this.tx<this.x?-1:1}};
 WO_NPC.push(
  mk('joro_lapsi1','🧒',LL('Lapsi','Child'),2480,1640,60,WO_JK[1],[LL('Meidän iskä keittää viiniä ja tekee äänipelejä. Mä keitän mutapiirakoita. Ne on vähän samanlaisia.','Our dad brews wine and makes sound toys. I bake mud pies. They are a bit alike.'),LL('Ootko sä se, joka kävelee ympäriinsä mikrofoni ojossa? Voitko äänittää mun kolmen sekunnin huudon? Se on hyvä.','Are you the one who walks around with a microphone held out? Can you record my three-second shout? It is a good one.'),LL('Koira on kuulemma sudenkoira. Se pelkää kuitenkin pientä sammakkoa.','The dog is supposedly a wolfhound. It is still afraid of a small frog.'),LL('Meillä on puumaja ja kolme sääntöä: ei isiä, ei sääntöjä ja ei kolmatta sääntöä.','We have a treehouse and three rules: no dads, no rules and no third rule.')],woDrKid,{want:woJoroKids,upd,sword:1,talk(){woJoroTalk(this)}}),
  mk('joro_lapsi2','🧒',LL('Toinen lapsi','Another child'),2540,1690,50,WO_JK[2],[LL('Puumiekat on tehty oksista. Isän mielestä parhaat on koivusta, koska ne soivat kun niillä lyö.','The wooden swords are made of branches. Dad says the best ones are birch because they ring when you hit with them.'),LL('Mä aion isona olla viikinki tai DJ. Tai viikinki-DJ, jolla on viikinkilaiva ja kaiuttimet.','When I grow up I will be a Viking or a DJ. Or a Viking DJ with a longship and speakers.'),LL('Kaverin isä sanoi, että meidän isä on kuuluisa. Mä sanoin, että hän on vaan isä, jonka aitasta tulee ääniä.','A friend\'s dad said our dad is famous. I said he is just a dad whose shed makes noises.'),LL('Heitätkö mua keinussa? Ei, mä keinun itse. Mä vaan kysyin.','Will you push me on the swing? No, I swing myself. I just asked.')],woDrKid,{want:woJoroKids,upd,sword:1,talk(){woJoroTalk(this)}}),
  mk('joro_vaimo','🌿',LL('Jörön vaimo','Jörö\'s wife'),2425,1740,40,{hair:'#c9a36a',shirt:'#8a4a5a',pants:'#3b3020',hat:'beanie',hc:'#d9c27a',hs:1},[LL('Tervetuloa! Mies on joko aitassa tai metsässä. Molemmissa paikoissa hän kuuntelee jotain, mitä muut eivät kuule.','Welcome! My husband is either in the shed or in the forest. In both places he listens to something nobody else hears.'),LL('Kasvimaa pitää jalat maassa. Mies nimeää viinit jumalien mukaan, ja minä olen oppinut nyökkäämään oikeassa kohdassa.','The garden keeps your feet on the ground. My husband names the wines after gods, and I have learned to nod at the right moment.'),LL('Lapset kasvavat metsässä ja tietävät jo, miltä sammal kuulostaa. En tiedä, onko se hyvä vai huono asia, mutta se on kaunis asia.','The children grow up in the forest and already know what moss sounds like. I do not know if that is good or bad, but it is beautiful.'),LL('Joka syksy kellari täyttyy purkeista ja tynnyreistä. Maista rohkeasti – mutta kysy ensin, onko se versio 0.5.','Every autumn the cellar fills with jars and barrels. Taste boldly – but ask first whether it is version 0.5.')],woDrWife,{want:()=>woDay>=.28&&woDay<.84&&woWeather()!=='rain',upd,talk(){woJoroTalk(this)}}),
  mk('joro_joro','🍷','Jörö'/*nimi*/,2440,1692,50,{skin:'#e8b890',hair:'#c47a2c',shirt:'#3d4f3a',pants:'#2e2a26',acc:'beard',big:1,hs:1},[LL('Moi! Tule sisään, viiniä ja mehua on. Koira ei pure, se vain arvioi.','Hi! Come in, there is wine and juice. The dog does not bite, it just evaluates.'),LL('Aitassa on vähän keskeneräinen juttu. Se kuulostaa vielä tulipalolta, mutta lupaavalta tulipalolta.','There is a half-finished thing in the shed. It still sounds like a fire, but a promising fire.'),LL('Metsässä oppii kuuntelemaan. Se on paras plugari, mitä en ole vielä saanut valmiiksi.','In the forest you learn to listen. It is the best plugin I have not finished yet.'),LL('Vaimo on oikeassa aina. Lapset ovat oikeassa useimmiten. Koira on oikeassa, kun on nälkä.','My wife is always right. The children are right most of the time. The dog is right when it is hungry.')],woDrJoro,{want:()=>woDay>=.32&&woDay<.86&&((((S&&S.week)|0)*5+Math.floor(woDay*8))%3!==0),upd,talk(){enterPlace('joro')}}))})();
function woFreeSpot(r,x0,y0,x1,y1){for(let n=0;n<300;n++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(woT(x,y)===0&&woFree(x,y,9)&&woFree(x+16,y,8)&&woFree(x-16,y,8))return[x,y]}return null}
// yleinen pakoliike (jänis, kettu): säikähtää lähelle tulevaa pelaajaa, muuten kuljeskelee ankkurinsa ympärillä
function woFlee(m,dt,o){const dx=m.x-wp.x,dy=m.y-wp.y,d=Math.hypot(dx,dy);
 if(d<o.R&&m.flee<=0){m.flee=o.ft;m.fa=Math.atan2(dy,dx)+R(-.6,.6)}
 if(m.flee>0){m.flee-=dt;m.mv=true;const a=m.fa+(o.zig?Math.sin(time*13+m.x*.1)*.7:0),vx=Math.cos(a),vy=Math.sin(a);m.d=vx<0?-1:1;const ox=m.x,oy=m.y;woMove(m,vx*o.fs*dt,vy*o.fs*dt,o.rad);
  if(Math.abs(m.x-ox)+Math.abs(m.y-oy)<1)m.fa=R(0,6.28);if(m.flee<=0){m.mv=false;m.w=1}return true}
 woWander(m,dt,o.sp,o.rad);return false}
function woDrHare(g,h,t,s){const x=h.x,y=h.y,d=h.d,fl=h.flee>0,hop=h.mv?Math.abs(Math.sin(t*(fl?15:7)))*(fl?6:2.5):0,c=s===3?'#e9eef2':'#a58a68',tw=!h.mv&&Math.sin(t*2.3+x)>.8?2:0;shadow(g,x,y,8);
 g.fillStyle=c;ell(g,x,y-5-hop,6.5,4.5);g.beginPath();g.arc(x+d*5,y-8-hop,3.2,0,7);g.fill();g.fillRect(x+d*4-.9,y-17-hop,1.8,8);g.fillRect(x+d*6.5-.9+tw*d*.5,y-16.5-hop,1.8,7.5);
 g.fillStyle=s===3?'#fff':'#f4efe0';ell(g,x-d*6,y-6-hop,2,2);g.fillStyle='#15101f';g.fillRect(x+d*6,y-9-hop,1.3,1.3)}
function woDrHedge(g,h,t,s){const x=h.x,y=h.y,d=h.d,b=h.ball>0;shadow(g,x,y,7);g.fillStyle='#5a4632';ell(g,x,y-4,7,b?5.5:4.5);
 g.strokeStyle='#2a1e12';g.lineWidth=1;g.beginPath();for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;g.moveTo(x+Math.cos(a)*5,y-4+Math.sin(a)*4);g.lineTo(x+Math.cos(a)*8.5,y-4+Math.sin(a)*7)}g.stroke();
 if(!b){g.fillStyle='#d8b890';g.beginPath();g.arc(x+d*6.5,y-3,2.4,0,7);g.fill();g.fillStyle='#15101f';g.fillRect(x+d*7.5,y-4.5,1.2,1.2);g.fillRect(x+d*8.8,y-3,1,1);g.fillStyle='#d8b890';g.fillRect(x-2,y-1,2,2);g.fillRect(x+2+(((t*8)|0)%2),y-1,2,2)}}
function woDrFox(g,f,t,s){const x=f.x,y=f.y,d=f.d,r=f.mv?Math.sin(t*(f.flee>0?16:9)):0,c='#d9772a';shadow(g,x,y,12);
 g.fillStyle='#2a1e12';[-8,-4,5,9].forEach((o,i)=>g.fillRect(x+o*d-1+(i%2?r:-r)*1.5,y-7,2,7));
 g.fillStyle=c;ell(g,x,y-10,11,5);g.beginPath();g.arc(x+d*10,y-13,4,0,7);g.fill();poly(g,[x+d*8,y-16,x+d*9,y-21,x+d*11.5,y-16]);poly(g,[x+d*11,y-16,x+d*13,y-20,x+d*13.5,y-15]);poly(g,[x+d*13,y-14,x+d*18,y-12,x+d*13,y-11]);
 ell(g,x-d*14,y-11+Math.sin(t*4)*1.2,7,3.5);g.fillStyle='#f4efe0';ell(g,x-d*19,y-11,3,2.5);ell(g,x+d*5,y-8,5,2.5);g.fillStyle='#fff7c0';g.fillRect(x+d*11.5,y-14,1.4,1.4)}
const WO_HARE=[],WO_HEDGE=[],WO_FOX={id:'fox',x:1500,y:1180,ax:1500,ay:1180,r:380,w:3,mv:false,tx:0,ty:0,d:1,flee:0,fa:0,on:0,dr:woDrFox};
(function(){const r=seeded(808);
 [[560,470,1250,640],[300,700,800,880],[1300,720,1480,860]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HARE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],hx:p[0],hy:p[1],r:90,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,flee:0,fa:0,hide:0,dr:woDrHare})});
 [[420,450,640,520],[1000,900,1130,1010]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HEDGE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],r:70,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,ball:0,hide:1,dr:woDrHedge})});
 const p=woFreeSpot(r,1300,1100,1700,1300);if(p){WO_FOX.x=WO_FOX.ax=p[0];WO_FOX.y=WO_FOX.ay=p[1]}})();
// ohikulkijat: koiranulkoiluttaja, lenkkeilijä, retkeilijä, sienestäjä (kesä/syksy), hiihtäjä (talvi) kulkevat päätietä; yksi kerrallaan
// K14: syvän metsän eläimet (oma satunnaislukuvirta, vanhat eläimet ennallaan)
(function(){const r=seeded(1815);
 [[2060,1000,2300,1200],[900,1480,1500,1700],[2200,400,2500,700]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HARE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],hx:p[0],hy:p[1],r:90,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,flee:0,fa:0,hide:0,dr:woDrHare})});
 [[2380,1150,2520,1300],[1100,1500,1250,1600]].forEach(z=>{const p=woFreeSpot(r,z[0],z[1],z[2],z[3]);if(p)WO_HEDGE.push({x:p[0],y:p[1],ax:p[0],ay:p[1],r:70,w:R(1,3),mv:false,tx:p[0],ty:p[1],d:1,ball:0,hide:1,dr:woDrHedge})})})();
const WO_WALK={on:0,w:12,x:0,y:432,d:1,k:0,sp:50,hi:0,ph:0,L:null,LW:null,dr:woDrWalk};
function woDrWalk(g,b,t,s){const x=b.x,y=b.y,d=b.d,k=b.k;
 if(k===4){g.fillStyle='#8d6239';g.fillRect(x-12,y-1,24,2);g.fillRect(x-11,y-2,3,1)}
 guy(g,x,y-(k===4?2:0),s===3?b.LW:b.L,t*(k===1?1.7:1)+b.ph,k!==4||Math.sin(t*3)>0);
 if(k===0){const dx=x-d*26,dy=y+5,l=Math.sin(t*12)*1.5;shadow(g,dx,dy,8);g.fillStyle='#8a5a2a';ell(g,dx,dy-6,7,4);g.beginPath();g.arc(dx+d*7,dy-9,3.2,0,7);g.fill();g.fillRect(dx-3,dy-4,2,4+l);g.fillRect(dx+3,dy-4,2,4-l);
  g.strokeStyle='#8a5a2a';g.lineWidth=1.5;g.beginPath();g.moveTo(dx-d*6,dy-7);g.lineTo(dx-d*10,dy-12+Math.sin(t*14)*2);g.stroke();g.strokeStyle='#d6362f';g.lineWidth=.8;g.beginPath();g.moveTo(x+d*4,y-16);g.lineTo(dx+d*5,dy-9);g.stroke()}
 else if(k===2){g.fillStyle='#e2504c';g.fillRect(x-d*9-4,y-33,9,16);g.fillStyle='#8a2f2d';g.fillRect(x-d*9-4,y-27,9,2);g.fillStyle='#d8c27a';g.fillRect(x-d*9-3,y-36,7,3)}
 else if(k===3){g.fillStyle='#8d6239';g.fillRect(x+d*9-4,y-16,9,7);g.fillStyle='#c79a3a';g.fillRect(x+d*9-3,y-18,3,3);g.fillRect(x+d*9+1,y-17,3,2)}
 else if(k===4){g.strokeStyle='#6b4a22';g.lineWidth=1;g.beginPath();g.moveTo(x+d*8,y-22);g.lineTo(x+d*14+Math.sin(t*3)*3,y);g.moveTo(x-d*8,y-22);g.lineTo(x-d*2+Math.sin(t*3)*3,y);g.stroke()}}
const WO_WH=[[LL('Koira haukkuu sinulle iloisesti. Omistaja nyökkää: ”Se pitää bassosta.”','A dog barks at you cheerfully. The owner nods: “It likes bass.”'),LL('Lenkkeilijä hönkii ohi: ”Tahti on sataseitsemänkymmentä!”','A jogger puffs past: “The pace is a hundred and seventy!”'),LL('Retkeilijä kysyy: ”Onko tässä lähellä kuuluva basso?” Osoitat metsään.','A hiker asks: “Is there any audible bass nearby?” You point at the forest.'),LL('Sienestäjä kuiskaa: ”En ole nähnyt mitään.” Korissa kolisee suurta.','A mushroom picker whispers: “I have not seen anything.” Something big rattles in the basket.'),LL('Hiihtäjä liukuu ohi huutaen: ”Latu on vapaa, mutta ei sinulle!”','A skier glides past shouting: “The track is free, but not for you!”')]];
function woUpdWalk(b,dt,nk){if(!b.on){if((b.w-=dt)>0)return;const s=woSeason();if(nk<.6&&woWeather()!=='rain'||(s===3&&nk<.6)){const P=s===3?[0,4,2]:s===2?[0,1,2,3,3]:s===1?[0,1,2,3]:[0,1,2];b.k=rnd(P);const r=seeded((Math.random()*1e6|0)+1),L=woLook(r,b.k===2?{acc:'bag'}:null);b.L=L;b.LW=Object.assign({},L,{hat:L.hat==='wiz'?'wiz':'beanie'});
   b.on=1;b.d=Math.random()<.5?1:-1;b.x=b.d>0?40:1660;b.y=b.d>0?440:424;b.hi=0;b.ph=r()*9;b.sp=[50,105,44,36,95][b.k]}else b.w=6;return}
 b.x+=b.d*b.sp*dt;if(!b.hi&&Math.abs(b.x-wp.x)<70&&Math.abs(b.y-wp.y)<70){b.hi=1;woToast(WO_WH[0][b.k])}
 if(b.x<20||b.x>1680){b.on=0;b.w=R(30,70)}}
// Kantabaarin edustan iltaporukka (ei sateella)
const WO_BARX=[[1016,372],[1036,386],[1106,372],[1126,386]].map((a,i)=>{const L=woLook(seeded(500+i*7),null);return{x:a[0],y:a[1],i,ph:i*2.3,L,LW:Object.assign({},L,{hat:'beanie'}),dr:woDrBarx}});
function woBarOn(){const d=woDay;return(d>=.55||d<.12)&&woWeather()!=='rain'}
function woDrBarx(g,b,t,s){const m=b.i<2&&woFans()>=150;guy(g,b.x,b.y,m?woMerchL(b,s):s===3?b.LW:b.L,t+b.ph,false);if(m)woMerchLogo(g,b.x,b.y);const a=(t*.3+b.i*.27)%1;if(a<.28)bubble(g,b.x+(b.i%2?-12:12),b.y-44,['♪','…','!','?'][b.i&3],'#ffd84a')}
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
function woLifeE(E,vis){woK13E(E,vis);if(woTier()>=5&&woDay>.3&&woDay<.8)for(const b of WO_FANG)if(vis(b))E.push(b);
for(const h of WO_HARE)if(!h.hide&&vis(h))E.push(h);for(const h of WO_HEDGE)if(!h.hide&&vis(h))E.push(h);if(WO_FOX.on&&vis(WO_FOX))E.push(WO_FOX);if(WO_WALK.on&&vis(WO_WALK))E.push(WO_WALK);if(woBarOn())for(const b of WO_BARX)if(vis(b))E.push(b)}
function woDecals2(g,t,s,c){if(!S)return;for(const q of woBotList()){if(q.x<c.x-20||q.x>c.x+VW+20||q.y<c.y-20||q.y>c.y+VH+20)continue;g.fillStyle='rgba(0,0,0,.25)';ell(g,q.x,q.y+1,5,2);g.fillStyle=q.i%2?'#2f7a3a':'#6b4a22';g.fillRect(q.x-2,q.y-6,4,6);g.fillRect(q.x-1,q.y-9,2,3);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(q.x-1.5,q.y-5,1,3);if(Math.sin(t*3+q.i)>.8){g.fillStyle='#fff';g.fillRect(q.x+1,q.y-10,2,2)}}}
// perhoset (kesä ja kevät, päivällä, poudalla)
function woFly(g,t,s,c,nk,wx){if(wx!=='clear'||nk>.3||s>1)return;const N=woFx()?(woMb()?4:7):3,sx=VW/800,sy=VH/520,m=(a,b)=>((a%b)+b)%b,C=['#ffd84a','#ff9ad1','#ffffff','#7ab8ff'];
 for(let i=0;i<N;i++){const x=m(WO_RX[i+60]*sx-c.x*.95+Math.sin(t*.6+i*2)*60+t*(5+i),VW),y=m(WO_RY[i+60]*sy-c.y*.95+Math.sin(t*.8+i)*30,VH),f=.2+Math.abs(Math.sin(t*9+i*3));g.fillStyle=C[i&3];ell(g,x-2.5,y,2.6*f+.4,3);ell(g,x+2.5,y,2.6*f+.4,3);g.fillStyle='#15101f';g.fillRect(x-.5,y-2,1,4)}}
// vesi: kuun/auringon kimallus, joutsenen poikaset kesällä, sadepisararenkaat
function woWater2(g,t,s,c){const W=VW,H=VH;if(c.y+H<920||c.x>780||c.x+W<130)return;const nk=woNight(),d=woDay,wx=woWeather();
 if(wx!=='rain'&&(nk>.35||(d>.6&&d<.9))){g.globalCompositeOperation='lighter';const dusk=nk<=.35;g.fillStyle=dusk?'rgba(255,190,110,.6)':'rgba(220,235,255,.6)';const a0=dusk?.5:Math.min(1,nk*1.3);
  for(let i=0;i<16;i++){const yy=1010+i*13,wv=Math.sin(t*1.4+i*1.3)*4,len=5+((i*7)%4)*4;g.globalAlpha=a0*(.35+.4*Math.sin(t*2+i));if(g.globalAlpha>0)g.fillRect(470+wv-len/2+Math.sin(i)*6,yy,len,1.6)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(wx==='rain'&&WO_SHIM.length>10){g.lineWidth=1;for(let k=0;k<10;k++){const w=WO_SHIM[(k*5+1)%WO_SHIM.length],a=(t*1.6+k*.37)%1,r=1+a*7;g.strokeStyle='rgba(255,255,255,'+(.5*(1-a)).toFixed(2)+')';g.beginPath();g.ellipse(w[0]+w[2]*.5,w[1],r,r*.4,0,0,7);g.stroke()}}
 if(s===1){for(let j=0;j<3;j++){const a=t*.07-.05*(j+1),x=430+Math.cos(a)*150,y=1096+Math.sin(a)*84;if(x<c.x-20||x>c.x+W+20||y<c.y-20||y>c.y+H+20)continue;g.fillStyle='#b9b4a6';ell(g,x,y-1,3,2);g.beginPath();g.arc(x+(-Math.sin(a)<0?-2.5:2.5),y-3,1.4,0,7);g.fill()}}}
// ----- talviset koristeet: jääpuikot, joulun valot ja kynttilät ikkunoissa -----
const WO_EAVE={home:[28,82,37],shop:[11,99,33],job:[30,80,36],sauna:[30,80,47],label:[13,97,26],bar:[21,89,32],joro:[6,78,56]},WO_ICEC={};
function woIce(id){let c=WO_ICEC[id];if(c)return c;const e=WO_EAVE[id];return WO_ICEC[id]=spr(110,100,g=>{const r=seeded(id.length*13+5);for(let x=e[0];x<e[1];x+=3+((r()*3)|0)){const h=3+r()*6;g.fillStyle='rgba(226,242,255,.92)';poly(g,[x,e[2],x+2.4,e[2],x+1.2,e[2]+h]);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x+.4,e[2],.8,h*.6)}})}
function woWinterDeco(g,p,ox,oy,t){const E=WO_EAVE[p.id];if(!E)return;g.drawImage(woIce(p.id),ox,oy);
 const n=Math.max(2,((E[1]-E[0])/8)|0),ph=(t*2)|0,CC=['#ff5f5f','#ffd84a','#4fc3ff','#7dff6a'];for(let i=0;i<=n;i++){g.fillStyle=CC[(i+ph)&3];g.fillRect(ox+E[0]+i*(E[1]-E[0])/n-1,oy+E[2]-1+(i%2?1.5:0),2.4,2.4)}
 const L=WO_LIT[p.id];if(L)for(let i=0;i<L.length;i+=2){const x=p.x+L[i],y=p.y+L[i+1]+4;g.fillStyle='#f4efe0';g.fillRect(x-1,y,2,4);g.fillStyle='#ffb347';ell(g,x,y-1.5,1.4,2.2+Math.sin(t*9+i*3)*.4);g.fillStyle='#fff6c0';ell(g,x,y-1,.7,1.2)}}
const WO_CONE=spr(68,50,g=>{const gr=g.createLinearGradient(0,0,0,50);gr.addColorStop(0,'rgba(255,228,150,.6)');gr.addColorStop(1,'rgba(255,228,150,0)');g.fillStyle=gr;poly(g,[30,0,38,0,66,50,2,50])});
// ----- kiinteät vuodenaikakoristeet maastokuvaan: lumikasat, sulamisvesilätäköt, kukkaniityt, lehtikasat -----
function woGndDecor(g,s){const WO_W=WO_OW,WO_H=WO_OH,r=seeded(311+s),ok=(x,y,m)=>woT(x,y)===0&&woT(x+m,y)===0&&woT(x-m,y)===0&&woT(x,y+m*.6)===0&&woT(x,y-m*.6)===0,ok2=(x,y,m)=>{const q=woT(x,y);return q<=1&&woT(x+m,y)===q&&woT(x-m,y)===q};
 if(s===3){for(let i=0;i<110;i++){const x=r()*WO_W,y=r()*WO_H,w=8+r()*14;if(!ok(x,y,w))continue;g.fillStyle='rgba(90,120,170,.22)';ell(g,x+2,y+3,w+3,w*.4);g.fillStyle='#f4f9ff';ell(g,x,y,w,w*.42);g.fillStyle='#fff';ell(g,x-w*.25,y-w*.12,w*.55,w*.2);g.fillStyle='rgba(120,150,200,.25)';ell(g,x+w*.3,y+w*.12,w*.5,w*.15)}
  PLACES.forEach(p=>{for(const dx of [-50,50]){const x=p.x+dx,y=p.y+25,w=13+r()*5;if(woT(x,y)>1)continue;g.fillStyle='rgba(90,120,170,.22)';ell(g,x+2,y+3,w+3,w*.4);g.fillStyle='#f4f9ff';ell(g,x,y,w,w*.45);g.fillStyle='#fff';ell(g,x-w*.25,y-w*.15,w*.55,w*.2)}})}
 else if(s===0){for(let i=0;i<90;i++){const x=r()*WO_W,y=r()*WO_H,w=7+r()*14;if(!ok2(x,y,w))continue;g.fillStyle='rgba(40,30,15,.3)';ell(g,x,y+1,w+2,w*.38);g.fillStyle='rgba(112,152,192,.8)';ell(g,x,y,w,w*.34);g.fillStyle='rgba(215,232,250,.65)';ell(g,x-w*.2,y-w*.1,w*.5,w*.12)}
  for(let i=0;i<40;i++){const x=r()*WO_W,y=r()*WO_H;if(woT(x,y)!==1||woT(x+9,y)!==1)continue;g.fillStyle='rgba(70,48,28,.3)';ell(g,x,y,10+r()*8,3+r()*2)}
  for(let i=0;i<40;i++){const x=r()*WO_W,y=r()*WO_H;if(!(x>1500||x<250)||!ok(x,y,12))continue;g.fillStyle='rgba(235,240,246,.92)';ell(g,x,y,8+r()*8,3+r()*3);ell(g,x+8,y+2,6,3);ell(g,x-7,y+1,5,2.5)}}
 else if(s===1){const C=['#ffd84a','#fff','#ff7ad1','#c66bff','#ff5f5f'];for(let c=0;c<14;c++){const cx=r()*WO_W,cy=r()*WO_H;if(!ok(cx,cy,30)||woDens(cx,cy)>.05)continue;const col=C[c%C.length];
   for(let i=0;i<46;i++){const x=cx+(r()-.5)*96,y=cy+(r()-.5)*54;if(woT(x,y)!==0)continue;g.strokeStyle='#2f7a3a';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*2,y-4-r()*3);g.stroke();g.fillStyle=i%5?col:'#fff';g.beginPath();g.arc(x,y-5.5,1.8,0,7);g.fill();if(i%6===0){g.fillStyle='#ffd84a';g.fillRect(x-.5,y-6,1.2,1.2)}}}}
 else{const LC=['#c4561f','#e08a2a','#e8c23a','#9a3a1a'],pile=(x,y,w)=>{g.fillStyle='rgba(0,0,0,.2)';ell(g,x+2,y+3,w+3,w*.38);for(let i=0;i<18;i++){g.fillStyle=LC[i&3];g.fillRect(x+(r()-.5)*w*1.8,y+(r()-.5)*w*.6-2,3,2.2)}g.fillStyle='rgba(255,230,160,.25)';ell(g,x-w*.2,y-w*.15,w*.5,w*.18)};let n=0;
  for(const o of WO_STAT){if(o.k==null||n>120)continue;if(r()>.14)continue;const x=o.x+(r()-.5)*30,y=o.y+9;if(woT(x,y)!==0)continue;pile(x,y,9+r()*7);n++}
  PLACES.forEach(p=>{for(const dx of [-48,50]){const x=p.x+dx,y=p.y+28;if(woT(x,y)===0)pile(x,y,12)}})}}
// ================= Esirenderöinti (maasto, minikartta, puut) vuodenajan mukaan =================
const WO_PAL=[
 {g0:'#3f8a45',g1:'#2c6a38',sp:'rgba(0,0,0,.09)',sl:'rgba(255,255,255,.06)',fl:['#ffd84a','#ffffff','#ff9ad1','#c6a0ff'],fn:1100,f0:'#6b5236',f1:'#7fae4a',w0:'#2f7fc4',w1:'rgba(255,255,255,.07)',sand:'#c2ad72',p0:'#5d4c2e',p1:'#8f7a52',tr:'rgba(120,100,60,.55)'},
 {g0:'#2f7a3f',g1:'#1d5530',sp:'rgba(0,0,0,.09)',sl:'rgba(255,255,255,.06)',fl:['#ffd84a','#ff7ad1','#ffffff','#c66bff'],fn:800,f0:'#b89a3e',f1:'#dcc162',w0:'#2f7fc4',w1:'rgba(255,255,255,.07)',sand:'#c2ad72',p0:'#5d4c2e',p1:'#8f7a52',tr:'rgba(120,100,60,.55)'},
 {g0:'#727a36',g1:'#4c5529',sp:'rgba(0,0,0,.09)',sl:'rgba(255,255,255,.05)',fl:['#d9822b','#c44a2a','#e8c23a','#8a4a22'],fn:2600,f0:'#7a6640',f1:'#94804f',w0:'#2a6fa8',w1:'rgba(255,255,255,.06)',sand:'#b8a56e',p0:'#54452b',p1:'#84714d',tr:'rgba(100,84,52,.6)'},
 {g0:'#e9f0f6',g1:'#cddae7',sp:'rgba(80,110,150,.08)',sl:'rgba(255,255,255,.5)',fl:['#ffffff','#dbe9f5','#ffffff','#c9dcee'],fn:700,f0:'#dfe8f0',f1:'#c3d0dd',w0:'#b5d3e6',w1:'rgba(255,255,255,.2)',sand:'#dde5ea',p0:'#8d877b',p1:'#b9b3a6',tr:'rgba(140,145,160,.5)'}];
// ----- K14: syvän metsän maasto (itä- ja eteläkaista): pohjaväri + pehmeä siirtymä, sitten sammal, sienirinkejä, metsätiilet, suo, puro ja kalliot -----
function woDeepBase(g,s){const C=WO_PAL[s],gr=g.createLinearGradient(0,0,0,WO_OH);gr.addColorStop(0,C.g0);gr.addColorStop(1,C.g1);g.fillStyle=gr;g.fillRect(WO_OW,0,WO_W-WO_OW,WO_H);g.fillRect(0,WO_OH,WO_OW,WO_H-WO_OH);
 const T=['rgba(8,40,30,.4)','rgba(4,30,20,.44)','rgba(40,30,10,.4)','rgba(120,150,190,.3)'][s],A=T.replace(/[\d.]+\)$/,'0)');
 let l=g.createLinearGradient(WO_OW-120,0,WO_OW+160,0);l.addColorStop(0,A);l.addColorStop(1,T);g.fillStyle=l;g.fillRect(WO_OW-120,0,WO_W-WO_OW+120,WO_H);
 l=g.createLinearGradient(0,WO_OH-120,0,WO_OH+160);l.addColorStop(0,A);l.addColorStop(1,T);g.fillStyle=l;g.fillRect(0,WO_OH-120,WO_OW,WO_H-WO_OH+120)}
function woDeepGround(g,s){const C=WO_PAL[s],q=seeded(2701+s),w=s===3,P=()=>q()<.55?[WO_OW-20+q()*(WO_W-WO_OW+20),q()*WO_H]:[q()*WO_OW,WO_OH-20+q()*(WO_H-WO_OH+20)];
 for(let i=0;i<520;i++){const p=P();g.fillStyle=w?'rgba(255,255,255,.22)':i%3?'rgba(70,130,60,.2)':'rgba(130,200,90,.16)';ell(g,p[0],p[1],18+q()*40,10+q()*24)} // sammalta
 for(let i=0;i<260;i++){const p=P();g.fillStyle=w?'rgba(120,150,200,.12)':'rgba(0,20,10,.14)';ell(g,p[0],p[1],14+q()*30,8+q()*18)} // varjoisia neulaspatjoja
 g.fillStyle=w?'rgba(255,255,255,.14)':'rgba(150,220,90,.12)';ell(g,2430,1672,150,110);g.fillStyle=w?'rgba(220,230,240,.2)':'rgba(200,170,110,.16)';ell(g,2430,1682,100,58); // Jörön pihan aukio
 for(let i=0,n=0;i<600&&n<26;i++){const p=P(),x=p[0],y=p[1];if(woT(x,y)!==0||woT(x+24,y)!==0||woT(x-24,y)!==0)continue;n++; // sienirinkejä
  const m=7+((q()*3)|0),R=14+q()*12;for(let k=0;k<m;k++){const a=k/m*6.283+q()*.3,px=x+Math.cos(a)*R,py=y+Math.sin(a)*R*.6;
   if(w){g.fillStyle='#fff';ell(g,px,py-1,3,1.6)}else{g.fillStyle='rgba(0,0,0,.25)';ell(g,px,py+1,3,1.2);g.fillStyle='#e8dcc0';g.fillRect(px-.8,py-3,1.6,3);g.fillStyle=k%3?'#d6362f':'#c89a3a';g.beginPath();g.arc(px,py-3,2.6,Math.PI,0);g.fill();g.fillStyle='#fff';g.fillRect(px-1,py-4.4,1,1)}}}
 // suo: turvevesi, mättäät, ruoko ja tupasvillat
 WO_BOG.forEach(e=>{g.fillStyle=w?'#cfd8e0':'#5f7a3a';ell(g,e[0],e[1],e[2]+10,e[3]+8);g.fillStyle=w?'#dfe8f0':'#3d4a32';ell(g,e[0],e[1],e[2],e[3]);g.fillStyle=w?'#e9f2f9':'#2e4a4a';ell(g,e[0]+2,e[1]+2,e[2]-8,e[3]-7);g.fillStyle=w?'rgba(255,255,255,.4)':'rgba(190,230,255,.16)';ell(g,e[0]-e[2]*.25,e[1]-e[3]*.3,e[2]*.4,e[3]*.14);
  for(let i=0;i<9;i++){const a=q()*6.283,rr=.2+q()*.6,x=e[0]+Math.cos(a)*e[2]*rr,y=e[1]+Math.sin(a)*e[3]*rr;g.fillStyle=w?'#f4f9ff':'#3f6a2e';ell(g,x,y,5+q()*4,2.5+q()*1.5);g.fillStyle=w?'#fff':'#6aa04a';ell(g,x-1,y-1,3,1.3)}
  if(!w)for(let i=0;i<14;i++){const a=q()*6.283,x=e[0]+Math.cos(a)*(e[2]+3),y=e[1]+Math.sin(a)*(e[3]+3);g.strokeStyle='#7a8a3a';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x-1,y-8);g.stroke();if(i%2){g.fillStyle='#e8e4da';g.beginPath();g.arc(x-1,y-9,1.8,0,7);g.fill()}}});
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=C.sand;g.lineWidth=25;woLine(g,WO_BROOK2,0);g.strokeStyle=C.w0;g.lineWidth=15;woLine(g,WO_BROOK2,0);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=6;woLine(g,WO_BROOK2,0);
 WO_ROCKS.forEach((e,ri)=>{const x=e[0],y=e[1],rx=e[2],ry=e[3];g.fillStyle='rgba(0,0,0,.28)';ell(g,x+4,y+ry*.35,rx+8,ry*.8);
  for(let k=0;k<5;k++){const a=k*1.26+ri,px=x+Math.cos(a)*rx*.5,py=y+Math.sin(a)*ry*.4,sw=rx*(.5+.12*((k*7+ri)%3)),sh=ry*.8;g.fillStyle=w?'#d5dde6':'#6f757f';ell(g,px,py,sw,sh);g.fillStyle=w?'#f4f9ff':'#8a909a';ell(g,px-sw*.12,py-sh*.28,sw*.82,sh*.62);g.fillStyle=w?'#fff':(k%2?'#4f8a46':'#6f9a52');ell(g,px-sw*.2,py-sh*.5,sw*.5,sh*.25)}
  g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.beginPath();g.moveTo(x-rx*.3,y-ry*.2);g.lineTo(x-rx*.1,y+ry*.2);g.moveTo(x+rx*.25,y-ry*.3);g.lineTo(x+rx*.4,y+ry*.1);g.stroke()});
 const KS=['rockA','rockB','rockC','pebbles','log','branch','stump','fern','fern','sprouts','sprouts2','sprout','bushA','bushB']; // metsätiilet maan koristeina
 for(let i=0,n=0;i<4000&&n<620;i++){const p=P(),x=p[0],y=p[1];if(woT(x,y)!==0||woT(x+9,y)!==0||woT(x-9,y)!==0)continue;n++;woFtFlat(g,KS[(q()*KS.length)|0],s,Math.round(x),Math.round(y))}
 if(s===2){const lc=['#c4561f','#e08a2a','#e8c23a','#9a3a1a'];g.globalAlpha=.7;for(let i=0;i<900;i++){const p=P();g.fillStyle=lc[i&3];g.fillRect(p[0],p[1],3,2)}g.globalAlpha=1}
 else if(s===1||s===0){for(let i=0;i<60;i++){const p=P();if(woT(p[0],p[1])!==0)continue;const c=s===1?['#ffd84a','#fff','#ff7ad1','#c66bff'][i%4]:'#fff';for(let k=0;k<5;k++){g.fillStyle=k%2?c:'#fff';g.beginPath();g.arc(p[0]+(q()-.5)*14,p[1]+(q()-.5)*8,1.7,0,7);g.fill()}}}
 else{for(let i=0;i<160;i++){const p=P(),x=p[0],y=p[1],ww=8+q()*12;if(woT(x,y)!==0||woT(x+ww,y)!==0)continue;g.fillStyle='rgba(90,120,170,.22)';ell(g,x+2,y+3,ww+3,ww*.4);g.fillStyle='#f4f9ff';ell(g,x,y,ww,ww*.42);g.fillStyle='#fff';ell(g,x-ww*.25,y-ww*.12,ww*.55,ww*.2)}}}
function woLine(g,a,o){g.beginPath();g.moveTo(a[o],a[o+1]);for(let i=o+2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
function woTuft(g,a){g.beginPath();for(let i=0;i<a.length;i+=2){const x=a[i],y=a[i+1];g.moveTo(x,y);g.lineTo(x-1.6,y-4);g.moveTo(x,y);g.lineTo(x+1.6,y-3.4);g.moveTo(x,y);g.lineTo(x+.2,y-5)}g.stroke()}
function woMkGround(s){const C=WO_PAL[s],F=WO_FIELD,I=WO_ISLE;return spr(WO_W,WO_H,g=>{const r=seeded(11+s);const WO_W=WO_OW,WO_H=WO_OH; // K14: vanha alue piirretään täsmälleen entisellä satunnaisuudella (nimet varjostettu), uusi alue woDeepBase/woDeepGround
 const gr=g.createLinearGradient(0,0,0,WO_H);gr.addColorStop(0,C.g0);gr.addColorStop(1,C.g1);g.fillStyle=gr;g.fillRect(0,0,WO_W,WO_H);woDeepBase(g,s);
 g.fillStyle=C.sp;for(let i=0;i<260;i++)ell(g,r()*WO_W,r()*WO_H,30+r()*80,20+r()*45);
 for(let i=0;i<110;i++){g.fillStyle=i%2?(s===3?'rgba(255,255,255,.16)':'rgba(255,255,170,.05)'):(s===3?'rgba(110,140,185,.1)':'rgba(0,25,10,.07)');ell(g,r()*WO_W,r()*WO_H,60+r()*120,35+r()*70)}
 // pehmeät puunvarjot (valo vasemmalta ylhäältä): kaksi kerrosta
 g.fillStyle=s===3?'rgba(90,120,160,.07)':'rgba(0,30,10,.09)';WO_STAT.forEach(t=>{if(t.k!=null){ell(g,t.x+8,t.y+1,32,14);ell(g,t.x+6,t.y,21,9)}});
 PLACES.forEach(p=>{g.fillStyle=s===3?'rgba(70,90,130,.09)':'rgba(0,20,10,.1)';ell(g,p.x+12,p.y+20,64,17);ell(g,p.x+8,p.y+21,52,12)});
 for(let i=0;i<22000;i++){g.fillStyle=r()<.5?C.sl:C.sp;g.fillRect(r()*WO_W,r()*WO_H,2,3)}
 // ruohotupsut
 const tf=s===3?['rgba(110,140,185,.4)','rgba(255,255,255,.75)']:s===2?['rgba(60,40,10,.3)','rgba(235,195,95,.28)']:['rgba(10,50,20,.32)','rgba(190,240,120,.26)'],tA=[],tB=[];
 for(let i=0;i<3600;i++)(i%2?tA:tB).push(r()*WO_W,r()*WO_H);g.lineWidth=1;g.strokeStyle=tf[0];woTuft(g,tA);g.strokeStyle=tf[1];woTuft(g,tB);
 for(let i=0;i<C.fn;i++){g.fillStyle=C.fl[i%4];g.fillRect(r()*WO_W,r()*WO_H,s===2?3:2,2)}
 if(s!==3)for(let i=0;i<150;i++){const x=r()*WO_W,y=r()*WO_H,c=C.fl[i%4];g.fillStyle=c;for(let k=0;k<5;k++)g.fillRect(x+(r()-.5)*14,y+(r()-.5)*9,2,2)}
 if(s===2){const lc=['#c4561f','#e08a2a','#e8c23a','#9a3a1a'];for(let i=0;i<900;i++){g.fillStyle=lc[i&3];g.globalAlpha=.7;g.fillRect(r()*WO_W,r()*WO_H,3,2)}g.globalAlpha=1}
 // pelto
 g.fillStyle=C.f0;g.fillRect(F[0],F[1],F[2]-F[0],F[3]-F[1]);g.strokeStyle=C.f1;g.lineWidth=s===1?5:3;for(let y=F[1]+6;y<F[3];y+=10){g.beginPath();g.moveTo(F[0]+3,y);g.lineTo(F[2]-3,y);g.stroke()}
 g.fillStyle='rgba(0,0,0,.08)';for(let y=F[1]+10;y<F[3];y+=20)g.fillRect(F[0],y,F[2]-F[0],3);
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;g.strokeRect(F[0],F[1],F[2]-F[0],F[3]-F[1]);g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;g.strokeRect(F[0]+2,F[1]+2,F[2]-F[0]-4,F[3]-F[1]-4);
 if(s===2)for(let i=0;i<7;i++){const x=F[0]+40+r()*(F[2]-F[0]-80),y=F[1]+40+r()*(F[3]-F[1]-80);g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+7,13,4);g.fillStyle='#d9b85a';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.strokeStyle='#a8873a';g.lineWidth=1.5;g.beginPath();g.arc(x,y,5,0,7);g.stroke()}
 // järvi (hiekkaranta, matala vesi, syvä vesi, vaahtoraja), saari ja puro
 g.fillStyle=C.sand;WO_LAKE.forEach(e=>ell(g,e[0],e[1],e[2]+14,e[3]+12));g.fillStyle='rgba(0,0,0,.06)';WO_LAKE.forEach(e=>ell(g,e[0],e[1],e[2]+8,e[3]+6));
 g.fillStyle=C.w0;WO_LAKE.forEach(e=>ell(g,e[0],e[1],e[2],e[3]));
 // vesi: syvyyssävy keskelle, taivaan heijastus ja rantapuiden tummat heijastukset
 WO_LAKE.forEach(e=>{g.save();g.translate(e[0],e[1]);g.scale(1,e[3]/e[2]);const dg=g.createRadialGradient(0,0,0,0,0,e[2]);dg.addColorStop(0,s===3?'rgba(120,160,200,.3)':'rgba(8,30,80,.42)');dg.addColorStop(.7,s===3?'rgba(120,160,200,.1)':'rgba(8,30,80,.12)');dg.addColorStop(1,'rgba(8,30,80,0)');g.fillStyle=dg;g.beginPath();g.arc(0,0,e[2],0,7);g.fill();g.restore();
  g.fillStyle='rgba(255,255,255,'+(s===3?.18:.1)+')';g.beginPath();g.ellipse(e[0]-e[2]*.25,e[1]-e[3]*.35,e[2]*.45,e[3]*.14,-.12,0,7);g.fill()});
 {const q=seeded(61+s);g.fillStyle=s===3?'rgba(150,170,200,.25)':s===2?'rgba(120,70,20,.22)':'rgba(10,50,30,.24)';for(let i=0;i<70;i++){const e=WO_LAKE[i%3],a=Math.PI*(q()*1.0+.05)*(q()<.5?1:-1)+3.14,x=e[0]+Math.cos(a)*(e[2]-12),y=e[1]+Math.sin(a)*(e[3]-9);if(woOnIsle(x,y)||!woInLake(x,y))continue;ell(g,x,y+3,5+q()*9,2+q()*3)}}
 g.strokeStyle=s===3?'rgba(255,255,255,.3)':'rgba(170,230,255,.28)';g.lineWidth=9;WO_LAKE.forEach(e=>{g.beginPath();g.ellipse(e[0],e[1],e[2]-6,e[3]-6,0,0,7);g.stroke()});
 g.fillStyle=C.w1;WO_LAKE.forEach(e=>{ell(g,e[0],e[1],e[2]*.72,e[3]*.72);ell(g,e[0],e[1],e[2]*.4,e[3]*.4)});
 g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;WO_LAKE.forEach(e=>{g.beginPath();g.ellipse(e[0],e[1],e[2]+.5,e[3]+.5,0,0,7);g.stroke()});
 {const q=seeded(97+s);for(let i=0;i<150;i++){const e=WO_LAKE[i%3],a=q()*6.283,k=1.01+q()*.05,x=e[0]+Math.cos(a)*(e[2]+8)*k,y=e[1]+Math.sin(a)*(e[3]+7)*k;if(woOnIsle(x,y)||WO_LAKE.some((z,j)=>j!==i%3&&((x-z[0])/z[2])**2+((y-z[1])/z[3])**2<1.15))continue;
  g.fillStyle=i%3?(s===3?'#cfd8e0':'#a39b88'):'rgba(0,0,0,.2)';ell(g,x,y,1.4+q()*1.8,1+q()*1.2)}}
 if(s===3){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;for(let i=0;i<40;i++){const x=200+r()*460,y=980+r()*220;if(!woInLake(x,y)||!woInLake(x+30,y+14))continue;g.beginPath();g.moveTo(x,y);g.lineTo(x+10+r()*20,y+(r()-.5)*24);g.lineTo(x+20+r()*14,y+(r()-.5)*16);g.stroke()}}
 else{for(let i=0;i<14;i++){const x=200+r()*460,y=980+r()*240;if(!woInLake(x,y)||!woInLake(x+10,y+4)||!woInLake(x-10,y-4))continue;g.fillStyle=s===2?'#6f7a2e':'#3f8a45';ell(g,x,y,6,3);g.fillStyle=s===1?'#ffb8e0':'#2f7a3a';if(i%3===0)ell(g,x+1,y-1,1.8,1.2)}
  g.strokeStyle=s===2?'#8a8a3a':'#3a7a3a';g.lineWidth=1.3;g.beginPath();for(let i=0;i<70;i++){const e=WO_LAKE[i%3],a=r()*6.28,x=e[0]+Math.cos(a)*(e[2]+4),y=e[1]+Math.sin(a)*(e[3]+4);if(woOnIsle(x,y)||!WO_LAKE.every((q,j)=>j===i%3||((x-q[0])/q[2])**2+((y-q[1])/q[3])**2>1.1))continue;g.moveTo(x,y);g.lineTo(x-1,y-7);g.moveTo(x+2,y);g.lineTo(x+3,y-6)}g.stroke()}
 g.fillStyle=C.sand;ell(g,I[0],I[1],I[2]+7,I[3]+6);g.fillStyle=C.g0;ell(g,I[0],I[1],I[2]-3,I[3]-3);
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=C.sand;g.lineWidth=25;woLine(g,WO_BROOK,0);g.strokeStyle=C.w0;g.lineWidth=15;woLine(g,WO_BROOK,0);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=6;woLine(g,WO_BROOK,0);woDeepGround(g,s);
 // polut ja tori: pehmeä reunavarjo, tumma reuna, pinta, reunatupsut ja kivet
 WO_PATHS.forEach(p=>{if(p[0]>=14){g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=p[0]+17;woLine(g,p,1);g.strokeStyle=C.p0;g.lineWidth=p[0]+7;woLine(g,p,1)}});
 g.fillStyle='rgba(0,0,0,.07)';g.beginPath();g.arc(900,430,64,0,7);g.fill();g.fillStyle=C.p0;g.beginPath();g.arc(900,430,57,0,7);g.fill();
 WO_PATHS.forEach(p=>{g.strokeStyle=p[0]>=14?C.p1:C.tr;g.lineWidth=p[0];woLine(g,p,1)});
 g.fillStyle=C.p1;g.beginPath();g.arc(900,430,53,0,7);g.fill();
 // kulunut keskikaista, soraa ja kiviä polun päällä; kivet ja kukkatupot nurmelle
 g.lineCap='round';WO_PATHS.forEach(p=>{if(p[0]>=14){g.strokeStyle=s===3?'rgba(255,255,255,.12)':'rgba(255,240,200,.1)';g.lineWidth=p[0]*.5;woLine(g,p,1)}});
 {const q=seeded(131+s);for(let i=0;i<2600;i++){const x=q()*WO_W,y=q()*WO_H;if(woT(x,y)!==1)continue;g.fillStyle=q()<.5?'rgba(0,0,0,.2)':'rgba(255,255,255,.2)';g.fillRect(x,y,1.5+q()*1.5,1.5)}
  for(let i=0;i<420;i++){const x=q()*WO_W,y=q()*WO_H,t0=woT(x,y),pr=q();if(t0!==0&&!(t0===1&&pr<.1))continue;if(woT(x+10,y)!==t0||woT(x-10,y)!==t0)continue;
   if(i%3){g.fillStyle='rgba(0,0,0,.22)';ell(g,x+2,y+3,6,2.2);g.fillStyle=s===3?'#d5dde6':'#868b94';ell(g,x,y,5+q()*3,3.4+q()*1.5);g.fillStyle='rgba(255,255,255,.28)';ell(g,x-1.5,y-1.3,3,1.4);if(s!==3&&i%2){g.fillStyle='#4f8a46';ell(g,x+3,y+2,3,1.4)}}
   else if(s!==3){const c=C.fl[i%4];g.strokeStyle='#2f7a3a';g.lineWidth=1;g.beginPath();for(let k=0;k<5;k++){const dx=(q()-.5)*14,dy=(q()-.5)*8;g.moveTo(x+dx,y+dy);g.lineTo(x+dx,y+dy-5)}g.stroke();for(let k=0;k<5;k++){g.fillStyle=k%2?c:'#fff';g.beginPath();g.arc(x+(q()-.5)*14,y+(q()-.5)*8-5,1.7,0,7);g.fill()}}}}
 const eA=[],eB=[];
 WO_PATHS.forEach(p=>{if(p[0]<14)return;for(let i=1;i<p.length-2;i+=2){const dx=p[i+2]-p[i],dy=p[i+3]-p[i+1],l=Math.hypot(dx,dy)||1,n=l/5,nx=-dy/l,ny=dx/l;
  for(let k=0;k<n;k++){const t=r(),o=(r()-.5)*p[0]*.8;g.fillStyle=r()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.12)';g.fillRect(p[i]+dx*t+o,p[i+1]+dy*t+o*.7,2,2)}
  for(let k=0;k<l/9;k++){const t=r(),sd=r()<.5?-1:1,of=sd*(p[0]/2+4+r()*5);(k%2?eA:eB).push(p[i]+dx*t+nx*of,p[i+1]+dy*t+ny*of)}
  for(let k=0;k<l/14;k++){const t=r(),sd=r()<.5?-1:1,of=sd*(p[0]/2-2+r()*3);g.fillStyle=r()<.5?'rgba(255,255,255,.3)':'rgba(60,40,20,.35)';g.fillRect(p[i]+dx*t+nx*of,p[i+1]+dy*t+ny*of,2.5,1.8)}}});
 g.lineWidth=1;g.strokeStyle=tf[0];woTuft(g,eA);g.strokeStyle=tf[1];woTuft(g,eB);
 // silta ja laituri
 WO_PLANK.forEach(p=>{const h=p[0];g.fillStyle='rgba(0,0,0,.18)';g.fillRect(p[1]-1,p[2]-h/2+3,p[3]-p[1]+4,h+4);g.fillStyle='#5a3d22';g.fillRect(p[1]-2,p[2]-h/2-2,p[3]-p[1]+4,h+4);g.fillStyle=s===3?'#a89a8a':'#8d6239';g.fillRect(p[1],p[2]-h/2,p[3]-p[1],h);
  g.fillStyle='rgba(255,255,255,.1)';g.fillRect(p[1],p[2]-h/2,p[3]-p[1],2);g.strokeStyle='#5a3d22';g.lineWidth=1;for(let x=p[1]+7;x<p[3];x+=7){g.beginPath();g.moveTo(x,p[2]-h/2);g.lineTo(x,p[2]+h/2);g.stroke()}
  g.fillStyle='#4a3119';for(let x=p[1]+3;x<p[3];x+=14){g.fillRect(x,p[2]-h/2-3,3,4);g.fillRect(x,p[2]+h/2-1,3,4)}});
 // kivikehä ja pihojen pikkutavara
 for(let i=0;i<6;i++){const a=i*1.047+.3,x=WO_KK[0]+Math.cos(a)*36,y=WO_KK[1]-6+Math.sin(a)*22;g.fillStyle='rgba(0,0,0,.25)';ell(g,x+2,y+5,11,4);g.fillStyle=s===3?'#dfe6ee':'#8a8f98';ell(g,x,y,9,7);g.fillStyle='rgba(0,0,0,.18)';ell(g,x+2,y+2,6,4);g.fillStyle=s===3?'#f6faff':'#5f8a52';ell(g,x-1,y-3,6,3)}
 g.fillStyle='rgba(0,0,0,.12)';ell(g,WO_KK[0],WO_KK[1]-6,20,11);woGndDecor(g,s)})}
function woMkMini(s){const C=WO_PAL[s],k=WO_MK;return spr(150,WO_MHH,g=>{g.fillStyle=C.g1;g.fillRect(0,0,150,WO_MHH);
 g.fillStyle=s===3?'rgba(120,150,190,.25)':'rgba(0,30,20,.3)';g.fillRect(WO_OW*k,0,150-WO_OW*k,WO_MHH);g.fillRect(0,WO_OH*k,WO_OW*k,WO_MHH-WO_OH*k); // syvä metsä tummempana
 g.fillStyle=C.w0;WO_BOG.forEach(e=>ell(g,e[0]*k,e[1]*k,e[2]*k,e[3]*k));g.fillStyle='rgba(120,125,135,.8)';WO_ROCKS.forEach(e=>ell(g,e[0]*k,e[1]*k,e[2]*k,e[3]*k));g.save();g.scale(k,k);g.lineCap='round';g.strokeStyle=C.w0;g.lineWidth=18;woLine(g,WO_BROOK2,0);g.restore();
 g.fillStyle=s===3?'rgba(90,120,150,.3)':'rgba(0,40,10,.35)';WO_STAT.forEach(t=>{if(t.k!=null)g.fillRect(t.x*k-1,t.y*k-1.5,2,2)});
 g.fillStyle=C.f0;g.fillRect(WO_FIELD[0]*k,WO_FIELD[1]*k,(WO_FIELD[2]-WO_FIELD[0])*k,(WO_FIELD[3]-WO_FIELD[1])*k);
 g.fillStyle=C.w0;WO_LAKE.forEach(e=>ell(g,e[0]*k,e[1]*k,e[2]*k,e[3]*k));g.fillStyle=C.g1;ell(g,WO_ISLE[0]*k,WO_ISLE[1]*k,WO_ISLE[2]*k,WO_ISLE[3]*k);
 g.save();g.scale(k,k);g.lineCap='round';g.strokeStyle=C.w0;g.lineWidth=18;woLine(g,WO_BROOK,0);
 WO_PATHS.forEach(p=>{g.strokeStyle=C.p1;g.lineWidth=p[0]>=14?26:13;woLine(g,p,1)});g.restore()})}
function woMkTrees(s){const sn=s===3;
 const LC=[['#3f9a48','#52b45a','#52b45a','#6cc86a'],['#1f6b33','#2a8140','#2a8140','#37984d'],['#b84f1f','#e08a2a','#d9772a','#e8a83a'],null][s],BC=s===2?['#d9a62a','#e8c23a','#e8c23a','#f0d860']:LC;
 return[mkPine(['#14502d','#1b6337','#237a44'],sn),mkPine(['#0f4030','#15523c','#1c684b'],sn),mkLeaf('#5a3d22',LC,false),mkLeaf('#e8e4da',BC,true)]}
function woSync(){const s=woSeason();if(s!==woBuilt){woBuilt=s;WO_GND=woMkGround(s);WO_MINI=woMkMini(s);WO_TSPR=woMkTrees(s)}}
const WO_GL=spr(96,96,g=>glow(g,48,48,48,'rgba(255,214,140,.85)')),WO_FOG=spr(128,128,g=>glow(g,64,64,64,'rgba(232,238,244,.55)'));
const WO_RX=[],WO_RY=[];(function(){const r=seeded(5);for(let i=0;i<90;i++){WO_RX.push(r()*W);WO_RY.push(r()*H)}})();
// tehot: reduceFx karsii hiukkaset, kiillot ja vinjetin
const woFx=()=>{try{return !SETTINGS.reduceFx}catch(e){return true}};
const WO_VIG=spr(W,H,g=>{const gr=g.createRadialGradient(W/2,H/2,H*.36,W/2,H/2,W*.62);gr.addColorStop(0,'rgba(8,6,20,0)');gr.addColorStop(1,'rgba(8,6,20,.6)');g.fillStyle=gr;g.fillRect(0,0,W,H)});
// värisävy: kultainen tunti (aamu/ilta) lämmin ylhäältä alas -gradientti, välimuistissa
const WO_GRADE=spr(W,H,g=>{const gr=g.createLinearGradient(0,0,W*.3,H);gr.addColorStop(0,'rgba(255,196,110,.55)');gr.addColorStop(.55,'rgba(255,140,70,.3)');gr.addColorStop(1,'rgba(150,70,120,.4)');g.fillStyle=gr;g.fillRect(0,0,W,H)});
function woPuddles(g,t,c){for(const p of WO_PATHS){if(p[0]<14)continue;for(let i=1;i<p.length;i+=2){const h=woHash(p[i],p[i+1]),x=p[i]+(h-.5)*p[0]*.7,y=p[i+1]+(woHash(p[i+1],p[i])-.5)*8;if(x<c.x-30||x>c.x+VW+30||y<c.y-20||y>c.y+VH+20)continue;
  const rx=9+h*9;g.fillStyle='rgba(60,90,130,.45)';ell(g,x,y,rx,rx*.36);g.fillStyle='rgba(200,220,255,.3)';ell(g,x-rx*.25,y-1,rx*.5,rx*.12);
  const a=(t*1.3+h*5)%1;g.strokeStyle='rgba(255,255,255,'+(.5*(1-a)).toFixed(2)+')';g.lineWidth=1;g.beginPath();g.ellipse(x,y,2+a*rx*.8,(2+a*rx*.8)*.36,0,0,7);g.stroke()}}}
const WO_FF=spr(24,24,g=>glow(g,12,12,12,'rgba(210,255,110,.9)'));
// ikkunoiden yöhehku: tunnistetaan rakennus-spriten lämpimät ikkunapikselit kerran ja tehdään niistä kirkas peittokuva (toimii myös muiden moduulien spriteille)
const WO_LITC=Object.create(null);
function woLitOf(id){let c=WO_LITC[id];if(c!==undefined)return c;const b=BSPR[id];if(!b)return null;c=null;
 try{const d=b.getContext('2d').getImageData(0,0,110,100).data,P=[];if(d&&d.length>=44000){for(let i=0;i<44000;i+=4){const r=d[i],gg=d[i+1],bl=d[i+2];if(d[i+3]>200&&r>=228&&gg>=185&&bl<=190&&r-bl>=60)P.push((i>>2)%110,((i>>2)/110)|0)}
  if(P.length>=8){const m=spr(110,100,q=>{q.fillStyle='#ffeab4';for(let i=0;i<P.length;i+=2)q.fillRect(P[i],P[i+1],1,1)});
   c=spr(110,100,q=>{q.globalAlpha=.28;[[-2,0],[2,0],[0,-2],[0,2],[-3,3],[3,3]].forEach(o=>q.drawImage(m,o[0],o[1]));q.globalAlpha=1;q.drawImage(m,0,0)})}}}catch(e){c=null}
 return WO_LITC[id]=c}
// ilmassa leijuvat hiukkaset vuodenajan mukaan (ruutukoordinaatit): siitepöly, tulikärpäset, lehdet, jääkimallus
function woAmb(g,t,s,c,nk,wx){if(wx==='rain'||wx==='snow')return;const fx=woFx(),N=fx?(woMb()?14:26):7,m=(a,b)=>((a%b)+b)%b,sx=VW/800,sy=VH/520,W=VW,H=VH; // W/H varjostettu: partikkelit näkymän koossa (WO_RX/RY on arvottu 800×520:een)
 if(s===1&&nk>.25){g.globalCompositeOperation='lighter';
  for(let i=0;i<N;i++){const a=Math.sin(t*1.8+i*3.1);if(a<.08)continue;g.globalAlpha=a*Math.min(1,nk*1.6)*.9;g.drawImage(WO_FF,m(WO_RX[i+40]*sx-c.x*.9+Math.sin(t*.5+i*1.7)*40,W)-12,m(WO_RY[i+40]*sy-c.y*.9+Math.cos(t*.4+i*2.3)*26,H)-12)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 else if(s<2&&nk<.5){g.fillStyle=s===0?'rgba(255,250,205,.7)':'rgba(255,240,170,.65)';
  for(let i=0;i<N;i++)g.fillRect(m(WO_RX[i+20]*sx-c.x+t*(7+i%4*2)+Math.sin(t*.7+i)*18,W),m(WO_RY[i+20]*sy-c.y-t*3+Math.cos(t*.9+i*1.4)*12,H),2,2)}
 else if(s===2){const lc=['#d9822b','#c44a2a','#e8c23a','#8a4a22'];
  for(let i=0;i<N;i++){g.fillStyle=lc[i&3];g.fillRect(m(WO_RX[i+10]*sx-c.x+Math.sin(t*.9+i*2)*34+t*(14+i%3*5),W),m(WO_RY[i+10]*sy-c.y+t*(22+i%4*6),H),2+Math.abs(Math.cos(t*2.4+i))*2.5,2.2)}}
 else if(s===3&&fx){g.globalCompositeOperation='lighter';g.fillStyle='#dcf0ff';
  for(let i=0;i<N;i++){const a=Math.sin(t*1.5+i*2.7);if(a<.3)continue;g.globalAlpha=a*.7;g.fillRect(m(WO_RX[i+50]*sx-c.x*.8,W),m(WO_RY[i+50]*sy-c.y*.8+t*3,H),2,2)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}}

// ================= Piirto =================
const WO_CAM={x:0,y:0},WO_E=[],WO_LB=[],woByY=(a,b)=>a.y-b.y;let woStatN=-1;
function woCam(){WO_CAM.x=Math.round(Math.max(0,Math.min(WO_W-VW,wp.x-VW/2)));WO_CAM.y=Math.round(Math.max(0,Math.min(WO_H-VH,wp.y-VH/2)));return WO_CAM}
function woMiniY(c){return woMb()?8+woTopR:wp.x-c.x>VW-200&&wp.y-c.y>VH-160?26:VH-113} // mobiilissa oikeaan yläkulmaan (E-nappi on oikealla alhaalla)
// teksti ääriviivalla: esirenderöity välimuistiin (strokeText joka frame on hidasta puhelimella)
const WO_TC=Object.create(null);let woTCn=0;
function woText(g,t,x,y,size,col,al,pill){size=Math.round((size||12)*fsK()*2)/2;col=col||'#fff';const k=size+col+t+(pill?'#':'');let e=WO_TC[k];
 if(!e){if(woTCn>160){for(const q in WO_TC)delete WO_TC[q];woTCn=0}
  const f='600 '+size+'px system-ui,sans-serif';cx.font=f;const w=(Math.ceil(cx.measureText(t).width)||60)+10,h=size+12;
  e=WO_TC[k]={c:spr(w,h,q=>{if(pill){q.fillStyle='rgba(18,10,34,.58)';q.beginPath();q.roundRect(2,3,w-4,h-6,(h-6)/2);q.fill()}q.font=f;q.textAlign='center';q.textBaseline='middle';q.lineWidth=3;q.strokeStyle='rgba(0,0,0,.75)';q.strokeText(t,w/2,h/2);q.fillStyle=col;q.fillText(t,w/2,h/2)}),w,h};woTCn++}
 g.drawImage(e.c,Math.round(x+(al==='center'?-e.w/2:al==='right'?-e.w:-5)),Math.round(y-e.h/2))}
const WO_GC=Object.create(null);function woGl(g,x,y,r,col){const k=r+col,e=WO_GC[k]||(WO_GC[k]=spr(r*2,r*2,q=>glow(q,r,r,r,col)));g.drawImage(e,x-r,y-r)}
function woSmoke(g,x,y,t){for(let k=0;k<4;k++){const a=(t*.35+k/4)%1;g.fillStyle='rgba(230,230,240,'+(.45*(1-a)).toFixed(2)+')';g.beginPath();g.arc(x+Math.sin(a*5+k)*5,y-a*42,4+a*7,0,7);g.fill()}}
wp.dr=(g,e,t)=>guy(g,wp.x,wp.y,PLOOK,t,moving(wp));
function woWater(g,t,s,c){if(s===3)return;const W=VW,H=VH;g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.3)';g.beginPath();
 for(const w of WO_SHIM){if(w[0]<c.x-30||w[0]>c.x+W+30||w[1]<c.y-10||w[1]>c.y+H+10)continue;const x=w[0]+Math.sin(t*.9+w[3])*6;g.moveTo(x,w[1]);g.lineTo(x+w[2],w[1])}
 const B=WO_BROOK;for(let i=0;i<B.length-2;i+=2){if(Math.min(B[i+1],B[i+3])>c.y+H+20||Math.max(B[i+1],B[i+3])<c.y-20||c.x>320)continue;
  const dx=B[i+2]-B[i],dy=B[i+3]-B[i+1],l=Math.hypot(dx,dy),n=Math.ceil(l/36);for(let k=0;k<n;k++){const a=(t*.35+k/n)%1,x=B[i]+dx*a+Math.sin(k*2.3)*3,y=B[i+1]+dy*a;g.moveTo(x,y);g.lineTo(x+dx/l*9,y+dy/l*9)}}
 g.stroke();
 if(woFx()){g.fillStyle='#fff';for(let i=0;i<WO_SHIM.length;i+=3){const w=WO_SHIM[i];if(w[0]<c.x-10||w[0]>c.x+W+10||w[1]<c.y-10||w[1]>c.y+H+10)continue;const a=Math.sin(t*2.1+w[3]*3);if(a>.55){g.globalAlpha=(a-.55)*2;g.fillRect(w[0]+Math.sin(t*.9+w[3])*6+w[2]*.5,w[1]-1,2,2)}}g.globalAlpha=1}
 if(woFx()&&WO_SHIM.length>8){g.lineWidth=1.2;for(let k=0;k<7;k++){const w=WO_SHIM[(k*9+2)%WO_SHIM.length];if(w[0]<c.x-20||w[0]>c.x+W+20||w[1]<c.y-10||w[1]>c.y+H+10)continue;
  const a=(t*.22+k*.29)%1,r=2+a*15;g.strokeStyle='rgba(255,255,255,'+(.42*(1-a)).toFixed(2)+')';g.beginPath();g.ellipse(w[0]+w[2]*.5,w[1],r,r*.38,0,0,7);g.stroke()}}
 for(let k=0;k<3;k++){const a=t*.07+k*2.1,x=430+Math.cos(a)*(150+k*14),y=1096+Math.sin(a)*(84+k*6),d=-Math.sin(a)<0?-1:1;if(x<c.x-20||x>c.x+W+20||y<c.y-20||y>c.y+H+20)continue;
  g.strokeStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(x,y+2,9,3,0,0,7);g.stroke();g.fillStyle=k?'#8a6a42':'#f4f4f4';ell(g,x,y-2,6,4);g.fillStyle=k?'#1f6b4a':'#f4f4f4';g.beginPath();g.arc(x+d*5,y-6,3,0,7);g.fill();g.fillStyle='#ffb347';g.fillRect(x+d*7-(d<0?3:0),y-6,3,1.5)}woWater2(g,t,s,c);woWaterJ(g,t,s,c)}
function woDecals(g,t,s,c){const W=VW,H=VH,o=S&&S.wo,rec=(o&&o.rec)||[],k=.5+.5*Math.sin(t*3);
 for(const q of WO_POI){if(q.x<c.x-40||q.x>c.x+W+40||q.y<c.y-40||q.y>c.y+H+40||(q.on&&!q.on()))continue;
  if(q.t==='rec'){const id=q.rec();if(!id||rec.includes(id))continue;g.strokeStyle='rgba(255,216,74,'+(.35+.4*k).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(q.x,q.y,13+k*5,5+k*2,0,0,7);g.stroke();txt(g,'♪',q.x,q.y-8-k*3,'700 13px system-ui','#ffd84a')}
  else if(q.t==='once'&&!(o&&o.seen&&o.seen[q.id])){g.strokeStyle='rgba(198,107,255,'+(.3+.4*k).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(q.x,q.y,13+k*5,5+k*2,0,0,7);g.stroke()}}
 if(S)for(const q of woPkList()){if(q.x<c.x-20||q.x>c.x+W+20||q.y<c.y-20||q.y>c.y+H+20)continue;const K=WO_PKK[q.k],x=q.x,y=q.y;g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+2,8,3);
  if(q.k===2){g.fillStyle='#e8d9b0';g.fillRect(x-1.5,y-6,3,7);g.fillStyle=K.c;ell(g,x,y-7,6,3);g.fillRect(x+4,y-3,2,4);ell(g,x+5,y-4,3.5,2)}
  else if(q.k===4){g.fillStyle=K.c;ell(g,x,y-3,4,6);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-2,y-7,2,2);g.fillRect(x+1,y-3,2,2)}
  else{g.fillStyle=s===2?'#5f7a3a':'#3f9a48';ell(g,x,y-3,8,5);g.fillStyle=K.c;[[-4,-4],[1,-6],[4,-2],[-1,-1]].forEach(a=>{g.beginPath();g.arc(x+a[0],y+a[1],1.8,0,7);g.fill()})}}}
function woSky(g,t,s,c,wx){ // sää ruutukoordinaateissa
 const W=VW,H=VH,sx=VW/800,sy=VH/520,rf=!woFx(),n=rf?30:90,t0=t;t=rf?t*.35:t; // K20: reduceFx = harvempi ja hitaampi sade, hitaampi lumi ja sumu
 if(wx==='rain'){g.fillStyle='rgba(30,50,80,.14)';g.fillRect(0,0,W,H);g.strokeStyle='rgba(190,215,255,.45)';g.lineWidth=1;g.beginPath();
  const wd=Math.sin(t*.25)*3+3;for(let i=0;i<n;i++){const x=((WO_RX[i]*sx-c.x-t*(70+wd*8))%W+W)%W,y=((WO_RY[i]*sy-c.y+t*(560+i%7*30))%H+H)%H;g.moveTo(x,y);g.lineTo(x-3-wd*.5,y+13)}g.stroke()}
 else if(wx==='snow'){g.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<n;i++){const x=((WO_RX[i]*sx-c.x+Math.sin(t*.8+i)*16)%W+W)%W,y=((WO_RY[i]*sy-c.y+t*(34+i%5*9))%H+H)%H,z=2+(i%3===0);g.fillRect(x,y,z,z)}}
 else if(wx==='fog'){g.fillStyle='rgba(214,222,230,.2)';g.fillRect(0,0,W,H);g.globalAlpha=.6;for(let i=0;i<6;i++){const x=((WO_RX[i]*sx*2.2-c.x*.6+t*(8+i*2))%(W+400)+W+400)%(W+400)-400,y=((WO_RY[i]*sy*1.6-c.y*.6)%(H+200)+H+200)%(H+200)-200;g.drawImage(WO_FOG,x,y,420,230)}g.globalAlpha=1}
 t=t0;if(woAurora()){g.globalCompositeOperation='lighter';g.lineCap='round';
  for(let k=0;k<3;k++){g.strokeStyle=k===1?'rgba(170,90,255,.08)':'rgba(70,255,150,.1)';g.lineWidth=36-k*7;g.beginPath();for(let x=-40;x<=W+40;x+=40){const y=70+k*48+Math.sin(x*.008+t*.35+k*2)*34+Math.sin(x*.021-t*.2)*12;if(x<0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(40,120,80,.05)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}}
// K12: sateenkaari sateen jälkeisenä kirkkaana päivänä, tähdenlento kirkkaana yönä (ruutukoordinaatit, halpoja)
function woSky2(g,t,s,wx,nk){const W=VW,H=VH;
 if(S&&s!==3&&wx==='clear'&&nk<.2&&woDay>.28&&woDay<.7&&woHash((S.week|0)-1,7)<[.3,.2,.4][s]){const C=['#ff4a4a','#ff9a3a','#ffe24a','#5fdc6a','#4fc3ff','#5a6aff','#a84aff'],cx0=W*.62,cy0=H*1.02,R0=Math.min(W,H)*.8;
  g.globalAlpha=.14;g.lineWidth=5;for(let i=0;i<7;i++){g.strokeStyle=C[i];g.beginPath();g.arc(cx0,cy0,R0-i*5,Math.PI*1.12,Math.PI*1.88);g.stroke()}g.globalAlpha=1}
 if(wx==='clear'&&nk>.55&&woFx()){const q=t%23;if(q<.7){const a=q/.7,k=Math.floor(t/23),x=W*(.2+woHash(k,5)*.6)+a*150,y=H*(.05+woHash(k,9)*.25)+a*75;
  g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,255,230,'+((1-a)*.85).toFixed(2)+')';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-36,y-18);g.stroke();g.globalCompositeOperation='source-over'}}}
// juhlalipunnarut lyhtypylväiden välillä sadonkorjuujuhlan viikolla ja kun kylä on pyhiinvaelluskohde
function woBunting(g,t,c){if(!(woFest()||woTier()>=5))return;const X=[560,790,990,1200,1480],C=['#ff5fa8','#ffd84a','#4fc3ff','#7dff6a','#f4f4f4'],y0=408-44;
 for(let k=0;k<X.length-1;k++){const a=X[k],b=X[k+1];if(b<c.x-20||a>c.x+VW+20||y0<c.y-60||y0>c.y+VH+60)continue;
  g.strokeStyle='rgba(30,20,10,.7)';g.lineWidth=1;g.beginPath();g.moveTo(a,y0);g.quadraticCurveTo((a+b)/2,y0+18,b,y0);g.stroke();
  const n=Math.round((b-a)/16);for(let i=1;i<n;i++){const u=i/n,x=a+(b-a)*u,y=y0+36*u*(1-u),w=Math.sin(t*2+i)*.9;g.fillStyle=C[(i+k)%5];poly(g,[x-3.2,y,x+3.2,y,x+w,y+7.5])}}}
function woHud(g,c,s,wx){const o=S&&S.wo,seen=(o&&o.seen)||{},W=VW,H=VH;
 const mb=woMb(),fs=woFs(12),ly=(mb?20:14)+woTopL,lh=mb?22:18;let ny=ly;
 woText(g,WO_SEAS[s]+LL(' · vko ',' · wk ')+S.week+' · '+woClock(s)+' · '+(woAurora()?LL('revontulia','northern lights'):WO_WXN[wx]),10,ny,fs);ny+=lh;
 if(o&&o.rec&&o.rec.length){woText(g,LL('♪ äänitykset ','♪ recordings ')+o.rec.length+'/'+WO_RECN,10,ny,fs,'#ffd84a');ny+=lh}
 const hp=woHints&&o&&o.hp&&o.hp.w===S.week&&!o.hp.done?WO_HAP.find(q=>q.id===o.hp.id):null;if(hp){woText(g,LL('! Kylällä: ','! In the village: ')+hp.n,10,ny,fs,'#ff8ad1');ny+=lh}
 ny=woK13HudLines(g,ny,fs,lh);
 if(woToastT>0){g.globalAlpha=Math.min(1,woToastT*2);woText(g,woToastS,W/2,H-26,woFs(15),'#7dff6a','center');g.globalAlpha=1}
 woK13Pin(g,c,W,H,seen);
 if(!woHints)return;
 const my=woMiniY(c),mx=W-158,k=WO_MK,jf=woJoroFound();
 for(const p of PLACES){const sx=p.x-c.x,sy=p.y-c.y;if(sx>-20&&sx<W+20&&sy>-40&&sy<H+50)continue;if(p.id==='joro'&&!jf)continue;
  const dx=sx-W/2,dy=sy-H/2,f=Math.min((W/2-26)/Math.abs(dx||1),(H/2-30)/Math.abs(dy||1)),a=Math.atan2(dy,dx);let ax=W/2+dx*f,ay=H/2+dy*f;
  if(ax>mx-24&&ay>my-18&&ay<my+120)ax=mx-24;
  g.save();g.translate(ax,ay);g.rotate(a);g.globalAlpha=.85;g.fillStyle=seen['p_'+p.id]?'#7dff6a':'#ffb347';poly(g,[11,0,-6,-7,-6,7]);g.restore();
  woText(g,p.s,Math.max(44,Math.min(W-44,ax-Math.cos(a)*24)),Math.max(48,Math.min(H-14,ay-Math.sin(a)*(mb?22:17))),woFs(11),'#fff','center')}
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(mx-3,my-3,156,WO_MHH+6);g.globalAlpha=.94;g.drawImage(WO_MINI,mx,my);g.globalAlpha=1;
 g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.strokeRect(mx+c.x*k,my+c.y*k,W*k,H*k);
 for(const p of PLACES){if(p.id==='joro'&&!jf)continue;g.fillStyle='#15101f';g.fillRect(mx+p.x*k-3.5,my+p.y*k-3.5,7,7);g.fillStyle=seen['p_'+p.id]?'#7dff6a':'#ffb347';g.fillRect(mx+p.x*k-2.5,my+p.y*k-2.5,5,5)}
 g.fillStyle='#c66bff';for(const q of WO_POI)if(q.t==='once'&&seen[q.id])g.fillRect(mx+q.x*k-1.5,my+q.y*k-1.5,3,3);
 {const rc=(o&&o.rec)||[];g.fillStyle='#ffd84a'; // keltaiset pisteet: tämän hetken äänittämättömät kenttä-äänitykset (vuodenaika ratkaisee)
  for(const q of WO_POI)if(q.t==='rec'&&(!q.on||q.on())){let id=null;try{id=q.rec()}catch(e){}if(id&&!rc.includes(id))g.fillRect(mx+q.x*k-1,my+q.y*k-1,2,2)}
  g.fillStyle='#ff8ad1';for(const q of WO_NPC)if(q.on!==false&&(q.id==='fiia'||q.id==='kaisu'))g.fillRect(mx+q.x*k-1.5,my+q.y*k-1.5,3,3)}
 g.fillStyle='#15101f';g.beginPath();g.arc(mx+wp.x*k,my+wp.y*k,4,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(mx+wp.x*k,my+wp.y*k,2.4+Math.sin(time*5)*.6,0,7);g.fill();
 if(o&&o.hp&&o.hp.w===S.week&&!o.hp.done){const v=woVisList()[0];if(v){g.fillStyle='#ff8ad1';g.fillRect(mx+v.x*k-2,my+v.y*k-2,4,4)}}
 woK13Mini(g,mx,my,k);
 if(!mb)woText(g,LL('M kartta · N piilota','M map · N hide'),mx+75,my+(my<100?117:-11),10,'rgba(255,255,255,.8)','center')}
function drawWorld(){
 const W=VW,H=VH,g=cx,t=time,s=woSeason();woSyncPlaces();woSync();const c=woCam(),nk=woNight(),nt=nk*WO_NMAX[s],wx=woWeather();woLit=nt>.1;WO_SWAY=woFx()?(woStormW()?1.9:wx==='rain'?.5:1):0;woStormSync();
 g.setTransform(VZ,0,0,VZ,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 if(woTrip>0){g.filter='hue-rotate('+(Math.round(t*90)%360)+'deg) saturate(1.6)';woFilt=true}else if(woFilt){g.filter='none';woFilt=false}
 g.drawImage(WO_GND,c.x,c.y,W,H,0,0,W,H);
 g.translate(-c.x,-c.y);
 woWater(g,t,s,c);woK13Water(g,t,s,c);if(wx==='rain'&&s!==3&&woFx())woPuddles(g,t,c);woDecals(g,t,s,c);woDecals2(g,t,s,c);woK13Ground(g,t,s,c);woPrints(g,t,c);
 // y-lajittelu: puut, talot, esineet, väki, eläimet, pelaaja
 const E=WO_E,x0=c.x-60,x1=c.x+W+60,y0=c.y-20,y1=c.y+H+100,vis=o=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;E.length=0;
 // kiinteät esineet on lajiteltu y:n mukaan kerran: haetaan näkyvä väli binäärihaulla (satoja puita, joista vain murto-osa näkyvissä)
 if(woStatN!==WO_STAT.length){WO_STAT.sort(woByY);woStatN=WO_STAT.length}
 {let lo=0,hi=WO_STAT.length;while(lo<hi){const m=(lo+hi)>>1;if(WO_STAT[m].y<y0)lo=m+1;else hi=m}
  for(let i=lo;i<WO_STAT.length;i++){const o=WO_STAT[i];if(o.y>y1)break;if(o.x>x0&&o.x<x1)E.push(o)}}
 for(const n of WO_NPC)if(n.on!==false&&vis(n))E.push(n);
 const VL=woVisList();for(const n of VL)if(vis(n))E.push(n);
 if(vis(WO_MOOSE))E.push(WO_MOOSE);if(WO_BIKE.on&&vis(WO_BIKE))E.push(WO_BIKE);
 for(const q of WO_SQ)if(q.st!==2&&vis(q))E.push(q);
 for(const b of WO_BIRDS)if(b.st===0&&vis(b))E.push(b);
 woLifeE(E,vis);
 E.push(wp);E.sort(woByY);for(const e of E)e.dr(g,e,t,s);
 // ilmassa: savut, lentoon lähteneet linnut, hyttyset
 for(const p of PLACES){if(!vis(p))continue;if(p.id==='sauna')woSmoke(g,p.x+19,p.y-42,t);else if(p.id==='home'&&s>=2)woSmoke(g,p.x+21,p.y-48,t+1.3);else if(p.id==='bar'&&s===3)woSmoke(g,p.x+23,p.y-54,t+2.1);else if(p.id==='joro')woSmoke(g,p.x-14,p.y-58,t+.7)}
 g.strokeStyle='#2a2530';g.lineWidth=1.5;for(const b of WO_BIRDS){if(b.st!==1||b.t>3.2||!vis(b))continue;g.globalAlpha=Math.max(0,1-b.t/3.2);g.beginPath();
  for(let i=0;i<b.n;i++){const x=b.x+(i*37%50)-25+b.vx*b.t*(1+i*.12),y=b.y+(i*53%30)-15-b.t*(70+i*9),f=Math.sin(t*18+i)*4;g.moveTo(x-6,y-f);g.lineTo(x,y);g.lineTo(x+6,y-f)}g.stroke()}
 g.globalAlpha=1;woBunting(g,t,c);
 if(s===1||(s===0&&woWoy()>=18)){const m=WO_MOSQ;if(vis(m)){g.fillStyle='rgba(20,15,10,.75)';for(let i=0;i<16;i++)g.fillRect(m.x+Math.sin(t*7+i*2.4)*13+Math.sin(t*3.1+i)*7,m.y+Math.cos(t*6.3+i*1.7)*10+Math.cos(t*2.3+i)*6,1.6,1.6)}}
 // yö ja valot
 if(nt>.02){g.fillStyle='rgba(12,14,56,'+nt.toFixed(3)+')';g.fillRect(c.x,c.y,W,H);
  // kuutamo poluilla: polut erottuvat yöllä maastosta (K12-tasapaino: talviyö oli liian tumma)
  {g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';const pa=Math.min(1,nt*2.2);
   for(const p of WO_PATHS){g.strokeStyle='rgba(120,140,200,'+((p[0]<14?.1:.16)*pa).toFixed(3)+')';g.lineWidth=p[0]*(p[0]<14?1:.8);woLine(g,p,1)}
   g.lineCap='butt';g.lineJoin='miter';g.globalCompositeOperation='source-over'}
  if(nk<1){g.fillStyle='rgba(255,120,50,'+(.12*(1-Math.abs(2*nk-1))).toFixed(3)+')';g.fillRect(c.x,c.y,W,H)}
  g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,nt*2.4);
  for(const p of PLACES){if(!vis(p))continue;const L=WO_LIT[p.id]||WO_LIT.home;for(let i=0;i<L.length;i+=2)g.drawImage(WO_GL,p.x+L[i]-32,p.y+L[i+1]-32,64,64);
   if(p.id==='party')woGl(g,p.x,p.y-10,90,'rgba(255,95,168,.3)');if(p.id==='bar')woGl(g,p.x,p.y-28,50,'rgba(125,255,106,.3)');if(p.id==='forest')woGl(g,p.x-10,p.y,70,'rgba(198,107,255,.22)');if(p.id==='joro')woGl(g,p.x+38,p.y+4,38+Math.round(Math.sin(t*3.1)*3),'rgba(90,150,255,.5)')}
  for(const o of WO_PROPS)if(o.l===1&&vis(o)){g.drawImage(WO_GL,o.x-48,o.y-14,96,30);g.drawImage(WO_CONE,o.x-34,o.y-44,68,50)} // valolammikko ja valokeila maassa
  for(const o of WO_PROPS)if(o.l&&vis(o)&&(!o.on||o.on())){if(o.l===2){const f=1+Math.sin(t*9)*.06;g.drawImage(WO_GL,o.x-100*f,o.y-110*f,200*f,200*f)}else if(o.l===3)g.drawImage(WO_GL,o.x-22,o.y-44,44,44);else g.drawImage(WO_GL,o.x-62,o.y-100,124,124)}
  if(s===3)for(const p of PLACES){const E=WO_EAVE[p.id],L=WO_LIT[p.id];if(E&&L&&vis(p))for(let i=0;i<L.length;i+=2)g.drawImage(WO_GL,p.x+L[i]-13,p.y+L[i+1]-8,26,26)}
  g.globalAlpha=Math.min(1,nt*2.4);for(const p of PLACES){if(!vis(p))continue;const lc=woLitOf(p.id);if(lc)g.drawImage(lc,p.x-55,p.y-70)}
  g.globalAlpha=Math.min(1,nt*1.7);g.drawImage(WO_GL,wp.x-80,wp.y-96,160,160); // pelaajan lyhty: iso pehmeä valo + tiivis ydin, jotta hahmo erottuu aina
  g.globalAlpha=Math.min(1,nt*1.2);g.drawImage(WO_GL,wp.x-30,wp.y-54,60,60);
  g.globalCompositeOperation='source-over';g.globalAlpha=1}
 // tekstit maailmassa
 const mb=woMb();
 WO_LB.length=0;const lfs=mb?16:13,lh=lfs+6;
 for(const p of PLACES)if(vis(p)){const hw=p.n.length*lfs*.3+8;let ly=p.y-80;for(let tries=0;tries<3;tries++){const b=WO_LB.find(q=>Math.abs(q[0]-p.x)<q[2]+hw&&Math.abs(q[1]-ly)<lh);if(!b)break;ly=b[1]-lh}
  WO_LB.push([p.x,ly,hw]);woText(g,p.n,p.x,ly,lfs,'#fff','center',1)}
 for(const n of WO_NPC)if(n.on!==false&&Math.hypot(n.x-wp.x,n.y-wp.y)<70)woText(g,n.n,n.x,n.y-52,woFs(11),'#ffe9a0','center');
 for(const n of VL)if(n.dr!==woDrPoster&&Math.hypot(n.x-wp.x,n.y-wp.y)<70)woText(g,n.n,n.x,n.y-52,woFs(11),'#ff8ad1','center');
 woK13Text(g,t,c);
 if(wp.tx!=null&&wp.path){const e=wp.path[wp.path.length-1];g.strokeStyle='rgba(125,255,106,.7)';g.lineWidth=2;g.beginPath();g.ellipse(e[0],e[1],8+Math.sin(t*8)*2,3.5,0,0,7);g.stroke()}
 if(woNearC&&!dlg)woText(g,(mb?LL('👆 napauta · ','👆 tap · '):'[E] ')+woNearC.t,wp.x,wp.y+(mb?20:16),mb?18:14,'#7dff6a','center');
 g.setTransform(VZ,0,0,VZ,0,0);
 if(woFx()&&wx!=='fog'){const d=woDay,ga=(Math.max(0,1-Math.abs(d-.73)/.13)*.2+Math.max(0,1-Math.abs(d-.27)/.07)*.14)*Math.max(0,1-nt*2.2);if(ga>.01){g.globalAlpha=ga;g.drawImage(WO_GRADE,0,0,W,H);g.globalAlpha=1}}
 woAmb(g,t,s,c,nk,wx);woFly(g,t,s,c,nk,wx);woDeepFx(g,t,s,c,nk,wx);woSky(g,t,s,c,wx);woSky2(g,t,s,wx,nk);woK13Fx(g,t,s,c,nk,wx);
 // ukkosen välähdys kesä- ja syyssateessa (joka toinen 17 s jakso; myrskyviikolla 7 s välein)
 if(wx==='rain'&&s!==3&&s!==0&&woFx()){const per=woStormW()?7:17,q=t%per;if(q<.6&&(per===7||woHash(Math.floor(t/17),3)<.5)){if(woLtn!==Math.floor(t/per)){woLtn=Math.floor(t/per);woSfx('zap',.22)}g.fillStyle='rgba(225,232,255,'+((1-q/.6)*(.18+.12*Math.sin(q*55))).toFixed(3)+')';g.fillRect(0,0,W,H)}}
 if(woFx()){g.globalAlpha=.5+nt*.3;g.drawImage(WO_VIG,0,0,W,H);g.globalAlpha=1}
 if(woFade>time){g.fillStyle='rgba(8,6,20,'+Math.min(1,(woFade-time)/.45).toFixed(2)+')';g.fillRect(0,0,W,H)}
 if(woFilt){g.filter='none';woFilt=false}woHud(g,c,s,wx);if(woMg)woMgDraw(g);g.setTransform(1,0,0,1,0,0)}
let woLtn=-1;

// ================= Näkymä ja kuuntelijat =================
SCREENS.world={upd:dt=>updWorld(dt),draw:()=>drawWorld(),
 help:LL('Liiku: WASD / nuolet tai napauta karttaa · E / välilyönti: toiminto ja juttelu · M: kartta ja pikamatka · N: opasteet päälle/pois','Move: WASD / arrows or tap the map · E / space: action and talk · M: map and fast travel · N: hints on/off'),
 interact(){if(woMg){woMgHit();return}const n=woNear();if(n){wp.tx=null;wp.path=null;wp.auto=null;n.f()}},
 key(k){if(woMg){if(k==='Escape'){woMgEnd(true);return true}return false}if(k==='m'){woMap();return true}if(k==='n'){woHints=!woHints;return true}return false},
 pointer(x,y){if(woMg){woMgHit();return}x/=VZ;y/=VZ;const c=woCam(),my=woMiniY(c),mx=VW-158,mb=woMb(),px=x,py=y;wp.tries=0;woAuto=null;let mini=false;
  if(woHints&&x>=mx&&x<=mx+150&&y>=my&&y<=my+WO_MHH){x=(x-mx)/WO_MK;y=(y-my)/WO_MK;mini=true}else{x+=c.x;y+=c.y}
  if(!mini&&S){
   // napautus "napauta"-kehotteeseen toimii kuin E
   if(mb&&woNearC&&!dlg&&Math.abs(x-wp.x)<120&&Math.abs(y-(wp.y+20))<16){SCREENS.world.interact();return}
   // hahmo (kyläläinen / viikon vieras)
   const k=mb?1.5:1;let b=null,bd=1e9;
   for(const L of [WO_NPC,woVisList()])for(const n of L){if(n.on===false)continue;const hw=(n.dr===woDrPoster?18:22)*k;if(Math.abs(x-n.x)<hw&&y>n.y-58*k&&y<n.y+12*k){const d=Math.hypot(x-n.x,y-n.y+22);if(d<bd){bd=d;b=n}}}
   if(b){if(woGo(b.x,b.y,null))woAuto={n:b,rt:1,gx:b.x,gy:b.y};return}}
  // paikka: rakennus, sen nimikyltti tai lähin ympäristö
  const jf0=woJoroFound(),pl=PLACES.find(p=>(p.id!=='joro'||jf0)&&(Math.hypot(p.x-x,p.y-y)<50||(!mini&&((Math.abs(x-p.x)<58&&y>p.y-72&&y<p.y+24)||(Math.abs(x-p.x)<p.n.length*(mb?5:4)+8&&Math.abs(y-(p.y-80))<(mb?16:12))))));
  if(pl){woGo(pl.x,woDoor(pl),pl.id);return}
  if(!mini&&S){const q=WO_POI.find(q=>(!q.on||q.on())&&Math.hypot(q.x-x,q.y-y)<(mb?44:30));if(q&&woGo(q.x,q.y,null)){woAuto={q};return}}
  woGo(x,y,null)}};
on('load',s=>{if(!s)return;const o=woS();o.seen.p_home=1;if(o.ss==null)o.ss=woSeason();woAuto=null;woVisC=null;
 wp.x=450;wp.y=400;wp.tx=null;wp.ty=null;wp.auto=null;wp.path=null;woDay=.34;woPkC=null;woNearC=null;woTrip=0});
on('week',()=>{if(!S)return;const o=woS(),s=woSeason();woDay=.34;woPkC=null;woAuto=null;woVisC=null;
 {const p=woS().hp;if(p&&typeof p==='object'&&p.id==='kissa'&&p.st>=1&&!p.done&&p.w!==S.week)log('',LL('Helmi löysi Mirrin itse: kissa oli nukkunut naapurin liiterissä. Omistaja kiittää silti, että lupasit etsiä.','Helmi found Mirri herself: the cat had been napping in the neighbour\'s shed. Helmi thanks you anyway for promising to look.'))}
 {const h=woHp(),d=WO_HAP.find(q=>q.id===h.id);if(d)log('',d.obj?LL('Kylälle ilmestyi: '+d.n+'.','Something appeared in the village: '+d.n+'.'):LL('Kylällä on tänä viikkona: '+d.n+' '+d.e+'.','In the village this week: '+d.n+' '+d.e+'.'))}
 if(o.ss!==s){o.ss=s;log('',[LL('Kevät saapui Saundimetsään. Puro solisee taas ja käki virittelee.','Spring has arrived in Saundimetsä. The brook babbles again and the cuckoo tunes up.'),LL('Kesä saapui Saundimetsään. Yö ei pimene, mustikat kypsyvät ja hyttyset heräävät.','Summer has arrived in Saundimetsä. The night does not get dark, the blueberries ripen and the mosquitoes wake up.'),LL('Syksy saapui Saundimetsään. Ruska hehkuu ja metsä on täynnä sieniä.','Autumn has arrived in Saundimetsä. The fall colors glow and the forest is full of mushrooms.'),LL('Talvi saapui Saundimetsään. Järvi jäätyi – jäätä pitkin pääsee nyt saareen asti.','Winter has arrived in Saundimetsä. The lake froze – you can now walk on the ice all the way to the island.')][s])}});
on('screen',n=>{if(n==='world'){woFade=time+.45;WO_FP.length=0;woFpD=0;woAuto=null;wp.tx=null;wp.path=null;wp.auto=null;woUnstick(wp);woNearC=null;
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
const woSi=()=>(((S&&S.week)||1)-1)%48; // viikko vuodessa 0..47 (kevät 0–11, kesä 12–23, syksy 24–35, talvi 36–47)
function woNearP(x,y){let b=null,bd=1e9;for(const p of PLACES){if(p.id==='joro'&&!woJoroFound())continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p.id}}return b}
const woTn=s=>Array.from(String(s==null?'':s)).slice(0,28).join('');
const woLastTrack=()=>{try{const t=S&&S.tracks&&S.tracks[S.tracks.length-1];return t&&t.name?woTn(t.name):''}catch(e){return''}};

// ---------- Pienpelit: avantosukellus ja revontulikuvaus (E / napautus = toiminto, Esc = peruuta) ----------
let woMg=null;
function woMgStart(m){m.t=0;m.rt=0;wp.tx=null;wp.path=null;wp.auto=null;woAuto=null;woMg=m}
function woMgEnd(esc){const m=woMg;woMg=null;if(!m)return;if(esc&&!m.done){woToast(LL('Keskeytyi.','Cancelled.'));return}if(m.fin)m.fin(m)}
function woAuI(t){const a=.5+.5*Math.sin(t*1.45),b=.5+.5*Math.sin(t*.53+1);return Math.min(1,.18+.82*Math.pow(a,2.2)*(.65+.35*b))} // revontulten kirkkaus 0..1
function woMgUpd(dt){const m=woMg;if(!m)return;m.t+=dt;
 if(m.k==='dive'){
  if(m.res==null){m.v=Math.min(1,Math.pow(Math.max(0,m.t-.9)/6.2,1.3));if(m.v>=1)woDiveRes(m,'late');else if(m.v>.35){m.hb=(m.hb||0)-dt;if(m.hb<=0){m.hb=1.15-.75*m.v;woSfx('heart',.3+.4*m.v)}}}
  else{m.rt+=dt;if(m.rt>2.4)woMgEnd(false)}}
 else if(m.k==='cam'){m.fl=Math.max(0,(m.fl||0)-dt*2.2);if(m.done){m.rt+=dt;if(m.rt>2.6)woMgEnd(false)}}}
function woMgHit(){const m=woMg;if(!m)return;
 if(m.k==='dive'){if(m.res!=null){if(m.rt>.6)woMgEnd(false);return}if(m.t<.9)return;const d=Math.abs(m.v-.72);woDiveRes(m,d<.1?'perfect':d<.2?'good':m.v<.5?'early':'late')}
 else if(m.k==='cam'){if(m.done){if(m.rt>.7)woMgEnd(false);return}if(m.t<.5)return;const q=Math.round(100*woAuI(m.t+m.ph));m.sh.push(q);m.fl=1;woSfx('cam');
  if(m.sh.length>=3){m.done=1;m.rt=0;m.best=Math.max(...m.sh);woSfx(m.best>=75?'ach':'ok',.7)}}}
function woDiveRes(m,r){m.res=r;m.rt=0;m.done=1;m.fin=woDiveFin;woSfx(r==='perfect'?'ok':r==='good'?'pop':'bad',.8)}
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
function woIcePr(){if(woSeason()!==0)return 1;const i=woSi(),out=woIceOut();return i>=out?1:i/out}
function woVeto(){const o=woS(),y=woYear(),iv=o.iv&&o.iv.y===y?o.iv:null,i=woSi(),out=woIceOut(),base=(y-1)*48+1;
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
const WO_CRK=(function(){const r=seeded(1313),a=[];for(let i=0;i<22;i++){const e=WO_LAKE[(r()*3)|0],an=r()*6.28,rr=r()*.8,x=e[0]+Math.cos(an)*e[2]*rr,y=e[1]+Math.sin(an)*e[3]*rr,l=14+r()*30,b=r()*6.28;a.push([x,y,x+Math.cos(b)*l,y+Math.sin(b)*l*.5])}return a})();
const WO_GAP=(function(){const r=seeded(1314),a=[];for(let i=0;i<12;i++){const e=WO_LAKE[i%3],an=r()*6.28,rr=r()*.7;a.push([e[0]+Math.cos(an)*e[2]*rr,e[1]+Math.sin(an)*e[3]*rr,10+r()*22,5+r()*10,r()*6.28])}return a})();
// kevätjää: järvi on jäässä kunnes jäät lähtevät (viikko 3–7); railot ja sulat kasvavat viikko viikolta
function woK13Water(g,t,s,c){if(s!==0)return;const pr=woIcePr();if(pr>=1)return;const W=VW,H=VH;if(c.y+H<930||c.x>760||c.x+W<150)return;
 const cov=1-pr*.45,I=WO_ISLE;
 for(const e of WO_LAKE){if(e[0]+e[2]<c.x||e[0]-e[2]>c.x+W||e[1]+e[3]<c.y||e[1]-e[3]>c.y+H)continue;
  g.fillStyle='rgba(222,238,250,'+(.86*cov).toFixed(2)+')';g.beginPath();g.ellipse(e[0],e[1],e[2]*.95,e[3]*.93,0,0,7);
  if(e===WO_LAKE[0]){g.moveTo(I[0]+I[2]+5,I[1]);g.ellipse(I[0],I[1],I[2]+5,I[3]+5,0,0,7)}g.fill('evenodd');
  g.fillStyle='rgba(255,255,255,'+(.3*cov).toFixed(2)+')';g.beginPath();g.ellipse(e[0]-e[2]*.25,e[1]-e[3]*.3,e[2]*.35,e[3]*.1,0,0,7);g.fill()}
 const ng=Math.floor(pr*12);g.fillStyle='rgba(44,108,150,.8)';for(let i=0;i<ng;i++){const q=WO_GAP[i];g.beginPath();g.ellipse(q[0]+Math.sin(t*.25+q[4])*5,q[1]+Math.cos(t*.2+q[4])*2,q[2]*(.5+pr*.5),q[3]*(.5+pr*.5),q[4]*.2,0,7);g.fill()}
 g.strokeStyle='rgba(110,140,170,.65)';g.lineWidth=1.1;g.beginPath();const nc=Math.floor(4+pr*18);for(let i=0;i<nc&&i<WO_CRK.length;i++){const q=WO_CRK[i];g.moveTo(q[0],q[1]);g.lineTo((q[0]+q[2])/2+3,(q[1]+q[3])/2-2);g.lineTo(q[2],q[3])}g.stroke()}
const woActDone=q=>{const w=S&&S.wo&&S.wo.wk&&S.wo.wk.w===S.week?S.wo.wk:{};return q.id==='avanto'?!!w.av:q.id==='kuva'?!!w.au:q.id==='lumi'?!!w.lumi:q.id==='veto'?!!(S.wo.iv&&S.wo.iv.y===woYear()):false};
function woAvantoDraw(g,t){const x=722,y=1008,dv=woMg&&woMg.k==='dive';
 g.fillStyle='rgba(120,160,200,.3)';ell(g,x,y+3,25,12);g.fillStyle='#cfe7f7';ell(g,x,y,19,10);g.fillStyle='#0a2740';ell(g,x,y,14,7);g.fillStyle='#14507a';ell(g,x+1,y+1,10,4.5);
 const r=(t*.5)%1;g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,4+r*9,2+r*4,0,0,7);g.stroke();
 g.strokeStyle='#b9c2cc';g.lineWidth=1.6;g.beginPath();g.moveTo(x+10,y-4);g.lineTo(x+10,y+9);g.moveTo(x+16,y-4);g.lineTo(x+16,y+9);for(let i=0;i<3;i++){g.moveTo(x+10,y-2+i*4);g.lineTo(x+16,y-2+i*4)}g.stroke();
 g.fillStyle='#6b4a22';g.fillRect(x-30,y-26,2,24);g.fillStyle='#c9a36a';g.fillRect(x-40,y-30,22,10);g.strokeStyle='#6b4a22';g.lineWidth=1;g.strokeRect(x-40,y-30,22,10);txt(g,LL('AVANTO','HOLE'),x-29,y-24.5,'700 6px system-ui','#3a2410');
 g.fillStyle='#5a3d22';g.fillRect(x+22,y-14,2,16);g.fillStyle='#e2504c';g.fillRect(x+16,y-14,12,7);g.fillStyle='#fff';g.fillRect(x+16,y-12,12,1.5); // pyyhe
 const N=woFx()?5:3;for(let i=0;i<N;i++){const a=(t*.35+i/N)%1;g.fillStyle='rgba(235,245,255,'+(.42*(1-a)).toFixed(2)+')';g.beginPath();g.arc(x+Math.sin(a*5+i*2)*6,y-4-a*34,3+a*7,0,7);g.fill()}
 if(dv&&woMg.t>.4){const b=Math.sin(t*5)*1.2;g.fillStyle=(typeof PLOOK!=='undefined'&&PLOOK.skin)||'#f2c9a0';g.beginPath();g.arc(x,y-2+b,5,0,7);g.fill();g.fillStyle=(typeof PLOOK!=='undefined'&&PLOOK.hair)||'#c66bff';g.beginPath();g.arc(x,y-4+b,5,Math.PI,0);g.fill();
  for(let i=0;i<4;i++){const a=(woMg.t*.9+i*.25)%1;g.strokeStyle='rgba(255,255,255,'+(.6*(1-a)).toFixed(2)+')';g.beginPath();g.ellipse(x,y,6+a*13,3+a*6,0,0,7);g.stroke()}}}
function woTripod(g,t){const x=742,y=1100,ch=woMg&&woMg.k==='cam';g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+1,11,3.5);g.strokeStyle='#3a3a44';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y-22);g.lineTo(x-9,y);g.moveTo(x,y-22);g.lineTo(x+9,y);g.moveTo(x,y-22);g.lineTo(x+1,y+2);g.stroke();
 g.fillStyle='#22222b';g.fillRect(x-6,y-32,13,10);g.fillStyle='#15101f';g.fillRect(x+5,y-30,5,6);g.fillStyle='#4fc3ff';g.fillRect(x+7,y-28,2,2);g.fillStyle=(ch||Math.sin(t*3)>.6)?'#ff3b3b':'#5a1a1a';g.fillRect(x-4,y-30,2,2);
 if(woAurora()){g.fillStyle='rgba(120,255,190,.1)';g.beginPath();g.ellipse(x,y-10,22,12,0,0,7);g.fill()}}
function woVetoSign(g,t){const x=716,y=1038;g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+1,12,3);g.fillStyle='#5a3d22';g.fillRect(x-10,y-22,2,22);g.fillRect(x+8,y-22,2,22);g.fillStyle='#1c2a24';g.fillRect(x-14,y-30,28,17);g.strokeStyle='#8d6239';g.lineWidth=1.5;g.strokeRect(x-14,y-30,28,17);
 txt(g,LL('JÄÄT?','ICE?'),x,y-24,'700 7px system-ui','#f4f0e0');txt(g,'5 €',x,y-17,'700 6px system-ui','#ffd84a');
 g.fillStyle='#8a8f98';g.fillRect(x+14,y-9,5,7);g.fillStyle='#ffd84a';g.fillRect(x+15,y-11,3,2)} // säilykepurkki panoksille
function woSnowAngel(g,x,y,i){g.save();g.translate(x,y);g.rotate((i%3-1)*.08);g.fillStyle='rgba(150,180,218,.5)';g.beginPath();g.moveTo(0,-7);g.lineTo(-12,10);g.lineTo(12,10);g.fill();
 g.beginPath();g.ellipse(-12,-2,13,4.5,.6,0,7);g.fill();g.beginPath();g.ellipse(12,-2,13,4.5,-.6,0,7);g.fill();g.beginPath();g.arc(0,-11,4.4,0,7);g.fill();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.beginPath();g.ellipse(0,-11,4.4,4.4,0,3.4,5.6);g.moveTo(-12,10);g.lineTo(0,-7);g.lineTo(12,10);g.stroke();g.restore()}
function woStormTree(g,t){const sp=WO_STB?WO_STB.sp:woStormSpot(),x=sp[0],y=sp[1];shadow(g,x,y+6,24);
 g.fillStyle='#4d3a24';g.fillRect(x-7,y-38,14,76);g.fillStyle='#e9e2d0';g.fillRect(x-7,y-38,5,76);g.fillStyle='#2a2018';for(let i=0;i<7;i++)g.fillRect(x-6+(i%2)*6,y-34+i*11,3,2);
 g.fillStyle='#d9b77a';ell(g,x,y-38,7,3.2);g.strokeStyle='#9a7a46';g.lineWidth=.8;g.beginPath();g.ellipse(x,y-38,4,1.8,0,0,7);g.stroke();
 g.strokeStyle='#5a4228';g.lineWidth=2.4;g.beginPath();g.moveTo(x+6,y+4);g.lineTo(x+24,y-2);g.moveTo(x-6,y+14);g.lineTo(x-24,y+22);g.moveTo(x+5,y+28);g.lineTo(x+20,y+36);g.moveTo(x-5,y-10);g.lineTo(x-20,y-18);g.stroke();
 const C=['#c4561f','#e8a43a','#9a3a1a','#d6762a'];for(let i=0;i<6;i++){const o=[[26,-3],[-27,22],[22,37],[-23,-19],[16,6],[-14,30]][i],f=Math.sin(t*(2.2+i*.3)+i)*1.6;g.fillStyle=C[i%4];ell(g,x+o[0]+f,y+o[1],8,5.5);g.fillStyle='rgba(255,230,160,.35)';ell(g,x+o[0]+f-2,y+o[1]-2,3.5,2)}}
function woLogPile(g,x,y){g.fillStyle='rgba(0,0,0,.25)';ell(g,x,y+2,20,5);g.fillStyle='rgba(224,196,140,.5)';ell(g,x+2,y+3,26,7);
 for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const lx=x-10+r*4+i*8,ly=y-2-r*5;g.fillStyle='#8d6239';g.beginPath();g.arc(lx,ly,3.8,0,7);g.fill();g.fillStyle='#d9b77a';g.beginPath();g.arc(lx,ly,2.4,0,7);g.fill()}}
function woBridgeArt(g){g.save();g.translate(240,431);g.rotate(-.04);g.globalAlpha=.88;if(!woLogo(g,-28,-9,56,18,'#ff5fa8')&&woArt())g.drawImage(woPlate(54,14,'#ff5fa8'),-27,-7);g.restore()} // fanien spraymaalaama logo sillan lankuilla
function woK13Ground(g,t,s,c){if(!S)return;const W=VW,H=VH,vis=(x,y,m)=>x>c.x-m&&x<c.x+W+m&&y>c.y-m&&y<c.y+H+m;
 try{if(woTier()>=2&&woPcHas()&&vis(240,430,70))woBridgeArt(g)}catch(e){}
 if(s===3){if(vis(722,1008,70))woAvantoDraw(g,t);if(vis(742,1100,40))woTripod(g,t);
  const sn=S.wo&&S.wo.sn&&S.wo.sn.y===woYear()?S.wo.sn.f:null;if(sn&&sn.length){const sl=woSnSlots();for(const f of sn)if(f.k==='a'&&sl[f.i]&&vis(sl[f.i][0],sl[f.i][1],30))woSnowAngel(g,sl[f.i][0],sl[f.i][1],f.i)}}
 if(s===0&&vis(716,1038,40))woVetoSign(g,t);
 if(woStormW()){const sp=woStormSpot();if(vis(sp[0],sp[1],60)){const st=S.wo&&S.wo.st;if(st&&st.w===S.week&&st.done)woLogPile(g,sp[0],sp[1]);else woStormTree(g,t)}}
 // aktiviteettien pehmeät kehät: vapaana oleva (tällä viikolla vielä tekemätön) paikka hohtaa
 const k=.5+.5*Math.sin(t*3);for(const q of WO_POI3){if(q.id==='myrsky'||!vis(q.x,q.y,40)||(q.on&&!q.on())||woActDone(q))continue;g.strokeStyle='rgba(125,235,255,'+(.25+.35*k).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(q.x,q.y,12+k*5,4.5+k*2,0,0,7);g.stroke()}}
// y-lajiteltavat: lumiukot, ovifanit
function woDrSnowK(g,e,t,s){const x=e.x,y=e.y;shadow(g,x,y,11);g.fillStyle='#f6faff';g.beginPath();g.arc(x,y-9,10,0,7);g.fill();g.beginPath();g.arc(x,y-23,7.2,0,7);g.fill();g.beginPath();g.arc(x,y-33,5.4,0,7);g.fill();
 g.fillStyle='rgba(150,180,215,.35)';g.beginPath();g.arc(x+4,y-8,6,-.8,1.2);g.fill();
 g.strokeStyle='#4a3119';g.lineWidth=1.4;g.beginPath();g.moveTo(x-7,y-24);g.lineTo(x-16,y-30);g.moveTo(x+7,y-24);g.lineTo(x+15,y-29);g.stroke();
 g.fillStyle=(typeof PLOOK!=='undefined'&&PLOOK.shirt)||'#d6362f';g.fillRect(x-6,y-28.5,12,3);g.fillRect(x+3,y-27,3,7);
 g.strokeStyle='#15101f';g.lineWidth=1.6;g.beginPath();g.arc(x,y-33,5.8,Math.PI,0);g.stroke();g.fillStyle='#4fc3ff';g.fillRect(x-7.5,y-34,3,5);g.fillRect(x+4.5,y-34,3,5);
 g.fillStyle='#15101f';g.fillRect(x-2.5,y-35,1.5,1.5);g.fillRect(x+1,y-35,1.5,1.5);g.fillStyle='#ff8a2a';poly(g,[x,y-33,x+6.5,y-32,x,y-31]);g.fillStyle='#15101f';for(let i=0;i<3;i++)g.fillRect(x-.8,y-12+i*5,1.6,1.6);
 if(woTier()>=2){g.fillStyle='#6b4a22';g.fillRect(x+14,y-12,1.5,13);woLogo(g,x+8,y-20,14,8,'#ff5fa8')}}
function woDrFanD(g,b,t,s){guy(g,b.x,b.y,s===3?b.LW:b.L,t+b.ph,false);const a=(t*.22+b.i*.31)%1;if(a<.3)bubble(g,b.x+(b.i%2?-12:12),b.y-44,['♪','📷','♥','🎧'][b.i%4],'#ff8ad1')}
let WO_SNE=[],WO_SNK='',WO_DF=null;
function woDoorFans(){if(WO_DF)return WO_DF;const P=[[392,380],[372,398],[452,408],[410,420],[474,394],[350,420]],a=[];P.forEach((p,i)=>{if(!woFree(p[0],p[1],8))return;const L=woLook(seeded(1500+i*13),i%3===0?{acc:'phones'}:null);a.push({x:p[0],y:p[1],i,ph:i*1.7,L,LW:Object.assign({},L,{hat:'beanie'}),dr:woDrFanD})});return WO_DF=a}
function woK13E(E,vis){if(!S)return;
 if(woSeason()===3){const sn=S.wo&&S.wo.sn&&S.wo.sn.y===woYear()?S.wo.sn.f:null;if(sn&&sn.length){const k=sn.map(f=>f.k+f.i).join();if(k!==WO_SNK){WO_SNK=k;const sl=woSnSlots();WO_SNE=sn.filter(f=>f.k==='m'&&sl[f.i]).map(f=>({x:sl[f.i][0],y:sl[f.i][1],dr:woDrSnowK}))}for(const e of WO_SNE)if(vis(e))E.push(e)}}
 if(woDoorOn()&&woDay>=.3&&woDay<.85){const n=woDoorFanN(),a=woDoorFans();for(let i=0;i<n&&i<a.length;i++)if(vis(a[i]))E.push(a[i])}}
const woDoorOn=()=>{try{const rl=S&&S.wo&&S.wo.rl;return !!(rl&&rl.q>=55&&S.week-rl.w>=1&&S.week-rl.w<=2)}catch(e){return false}};
const woDoorFanN=()=>{const rl=S&&S.wo&&S.wo.rl;return rl?Math.max(2,Math.min(6,2+Math.floor((rl.q-55)/10)+(woTier()>=3?1:0))):0};

// ---------- Teksti, opasnuoli, HUD, tehosteet ----------
let WO_PIN={at:-9,p:null};
function woPinGet(){const t=typeof performance!=='undefined'&&performance.now?performance.now()/1000:Date.now()/1000;
 if(t-WO_PIN.at>.8||t<WO_PIN.at){WO_PIN.at=t;let p=null;try{if(typeof jPinned==='function'){const m=jPinned();if(m&&m.loc){const pl=PLACES.find(z=>z.id===m.loc);if(pl)p={pl,t:String(m.t||''),e:String(m.e||'📌')}}}}catch(e){p=null}WO_PIN.p=p}
 return WO_PIN.p}
const WO_HUM=[];
function woK13Text(g,t,c){if(!S)return;
 const pn=woPinGet();if(pn){const p=pn.pl;if(p.x>c.x-60&&p.x<c.x+VW+60&&p.y>c.y-40&&p.y<c.y+VH+140){const k=.5+.5*Math.sin(t*4);g.strokeStyle='rgba(255,216,74,'+(.35+.45*k).toFixed(2)+')';g.lineWidth=2.5;g.beginPath();g.ellipse(p.x,woDoor(p),26+k*8,9+k*3,0,0,7);g.stroke();woText(g,'▼',p.x,p.y-98+Math.sin(t*5)*4,woFs(20),'#ffd84a','center')}}
 if(!dlg&&S.tracks&&S.tracks.length&&woFans()>=30)for(let i=0;i<WO_NPC.length;i++){const n=WO_NPC[i];if(n.on===false||Math.hypot(n.x-wp.x,n.y-wp.y)>150)continue;const ph=(t*.06+i*.173)%1;if(ph>.2)continue;
  const tr=S.tracks[(woHash(i,S.tracks.length)*S.tracks.length)|0],nm=tr&&tr.name?woTn(tr.name):'';if(!nm)continue;
  const cyc=Math.floor(t*.06+i*.173);if(WO_HUM[i]!==cyc){WO_HUM[i]=cyc;try{const o=woS();o.hum=(o.hum|0)+1}catch(e){}}
  woText(g,'♪ '+nm,n.x,n.y-66-ph*14,woFs(11),'#ff8ad1','center',1)}}
function woK13Pin(g,c,W,H){const pn=woPinGet();if(!pn)return;const p=pn.pl,sx=p.x-c.x,sy=p.y-c.y;if(sx>-20&&sx<W+20&&sy>-30&&sy<H+40)return;
 const mb=woMb(),dx=sx-W/2,dy=sy-H/2,k=.5+.5*Math.sin(time*4),top=34+Math.max(woTopL,woTopR)*.0+(mb?(sx<W/2?woTopL:woTopR):0),f=Math.min((W/2-30)/Math.abs(dx||1),(H/2-top)/Math.abs(dy||1)),a=Math.atan2(dy,dx);
 let ax=W/2+dx*f,ay=H/2+dy*f;ay=Math.max(top,Math.min(H-30,ay));ax=Math.max(30,Math.min(W-30,ax));
 if(woHints){const mx=W-158,my=woMiniY(c);if(ax>mx-30&&ay>my-18&&ay<my+120)ax=mx-30}
 g.save();g.translate(ax,ay);g.rotate(a);g.globalAlpha=.9;g.fillStyle='#15101f';poly(g,[17,0,-9,-11,-9,11]);g.fillStyle='#ffd84a';poly(g,[13,0,-6,-8,-6,8]);g.restore();
 g.strokeStyle='rgba(255,216,74,'+(.3+.5*k).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.arc(ax,ay,17+k*6,0,7);g.stroke();
 const ty=Math.max(top+16,Math.min(H-14,ay-Math.sin(a)*(mb?30:26)));woText(g,pn.e+' '+Array.from(pn.t).slice(0,22).join('')+' · '+Math.round(Math.hypot(p.x-wp.x,p.y-wp.y)/10)+' m',Math.max(90,Math.min(W-90,ax-Math.cos(a)*30)),ty,woFs(11),'#ffd84a','center',1)}
function woK13Mini(g,mx,my,k){const pn=woPinGet();if(!pn)return;const p=pn.pl,q=.5+.5*Math.sin(time*5);g.strokeStyle='rgba(255,216,74,'+(.5+.4*q).toFixed(2)+')';g.lineWidth=1.5;g.beginPath();g.arc(mx+p.x*k,my+p.y*k,4+q*3,0,7);g.stroke();g.fillStyle='#ffd84a';g.fillRect(mx+p.x*k-2,my+p.y*k-2,4,4)}
function woK13HudLines(g,ny,fs,lh){if(!S)return ny;const o=S.wo;
 if(o&&o.pk&&o.pk.w===S.week&&o.pk.n>0){woText(g,'🧺 '+o.pk.n+'/5',10,ny,fs,'#c8f56a');ny+=lh}
 if(woStormOn()){woText(g,LL('⛈ Myrsky kaatoi puun polulle','⛈ A storm felled a tree onto the path'),10,ny,fs,'#ffb347');ny+=lh}
 else if(woDoorOn()&&woDay>=.3&&woDay<.85){woText(g,LL('🎤 Faneja kotiovella','🎤 Fans at your door'),10,ny,fs,'#ff8ad1');ny+=lh}
 if(woSeason()===0&&o&&o.iv&&o.iv.y===woYear()&&!o.iv.res){woText(g,LL('🧊 Veto: viikko '+((woYear()-1)*48+1+o.iv.g),'🧊 Bet: week '+((woYear()-1)*48+1+o.iv.g)),10,ny,fs,'#9fe8ff');ny+=lh}
 return ny}
function woK13Fx(g,t,s,c,nk,wx){if(!woFx())return;
 if(s===3&&nk<.99&&!woMg){const sx=wp.x-c.x,sy=wp.y-c.y-34;for(let k=0;k<3;k++){const a=(t*.7+k/3)%1;g.fillStyle='rgba(240,248,255,'+((1-a)*.32).toFixed(2)+')';g.beginPath();g.arc(sx+5+a*11,sy-a*8,1.4+a*3.4,0,7);g.fill()}}
 if(woStormW()&&wx==='rain'){const N=woMb()?7:13,C=['#c4561f','#e8a43a','#9a3a1a','#d6762a'];for(let k=0;k<N;k++){const x=((t*(150+k*11)+k*97)%(VW+80))-40,y=(k*53+Math.sin(t*2+k)*22+t*34)%VH,r=t*6+k;g.save();g.translate(x,y);g.rotate(r);g.fillStyle=C[k&3];g.fillRect(-3,-1.5,6,3);g.restore()}
  g.fillStyle='rgba(30,40,70,.1)';g.fillRect(0,0,VW,VH)}}
// pienpelin ylikerros (ruutukoordinaatit)
function woMgDraw(g){const m=woMg,W=VW,H=VH,mb=woMb(),e=Math.min(1,m.t*1.6);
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
    log('good',LL('Kerttu-mummo teki keräämistäsi marjoista ja sienistä piirakan ja antoi palan sinulle. Hän myös tunki setelin taskuun. +5 €, +4 energiaa.','Granny Kerttu made a pie from what you picked and gave you a slice. She also stuffed a bill in your pocket. +5 €, +4 energy.'));renderHud();save()}});
   else a.push({t:LL('Kertun pyyntö: '+got+'/3 kerätty','Granny Kerttu\'s request: '+got+'/3 picked'),sub:LL('Kerää marjoja tai sieniä metsästä','Pick berries or mushrooms in the forest'),dis:true})}
  else if(!q.mw||S.week>=q.mw+6)a.push({t:LL('Lupaa tuoda Kertulle marjoja tai sieniä','Promise to bring Granny Kerttu berries or mushrooms'),sub:LL('Kerää 3 metsästä · palkinto kun palaat','Pick 3 in the forest · reward when you return'),fn:()=>{q.mst=1;q.mc=bn;log('',LL('Lupasit Kerttu-mummolle tuoda kolme marjaa tai sientä. Hän lupasi piirakan.','You promised Granny Kerttu three berries or mushrooms. She promised pie.'));woToast(LL('Kertun pyyntö: kerää 3','Granny Kerttu\'s request: pick 3'));save()}})}
 if(n.id==='pertti'&&q.lt!==1&&(!q.lw||S.week>=q.lw+5))a.push({t:LL('Ota kirje Kalastaja-Kaukolle','Take a letter to Fisherman Kauko'),sub:LL('Kauko on laiturilla · pieni kiitos','Kauko is on the pier · a small thank-you'),fn:()=>{if(q.lt===1)return;q.lt=1;woSfx('paper');log('',LL('Pertti ojensi sinulle kirjeen, jossa lukee ”KAUKO – KIIREELLINEN (EI)”. Vie se laiturille.','Pertti handed you a letter that says “KAUKO – URGENT (NOT)”. Take it to the pier.'));woToast(LL('Vie kirje Kaukolle','Take the letter to Kauko'));save()}});
 if(n.id==='kauko'&&q.lt===1)a.push({t:LL('Anna Pertin kirje','Hand over Pertti\'s letter'),sub:LL('+4 € · +2 inspiraatiota','+4 € · +2 inspiration'),fn:()=>{if(q.lt!==1)return;q.lt=0;q.lw=S.week;q.n=(q.n|0)+1;S.money+=4;S.insp=cl(S.insp+2);woSfx('paper');
  log('good',LL('Kauko luki kirjeen kahdesti ja nauroi. Se oli kalastusluvan muistutus vuodelta 2009. Hän antoi sinulle kolikon ja kalastusvinkin. +4 €, +2 inspiraatiota.','Kauko read the letter twice and laughed. It was a fishing license reminder from 2009. He gave you a coin and a fishing tip. +4 €, +2 inspiration.'));renderHud();save()}});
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
 sammal:LL('Syvällä kaakkoismetsässä on kuulemma kivi, joka sykkii hyvin hitaasti. Sammal on sen mielestä tarpeeksi lämmin peitto.','Deep in the southeastern forest there is supposedly a boulder that pulses very slowly. It thinks moss is a warm enough blanket.'),
 lakka:LL('Suon reunalla kasvaa kuulemma lakkoja. Suo ei kerro kenellekään, missä.','Cloudberries supposedly grow at the edge of the bog. The bog tells nobody where.'),
 kolopuu:LL('Koillismetsässä asuu huuhkaja, joka huhuilee kolmen nuotin soinnun. Puun kolo on kuulemma ihan pimeä.','An eagle owl lives in the northeastern forest and hoots a three-note chord. The hollow in its tree is supposedly pitch dark.'),
 tarra:LL('Pysäkin lasissa on kuulemma vanha tarra, jossa lukee jotain levystä. Aurinko on syönyt siitä melkein kaiken.','There is supposedly an old sticker on the bus stop glass that says something about a record. The sun has eaten almost all of it.'),
 joro_kulta:LL('Jörön aitan seinällä roikkuu kuulemma kultalevy. Hän ei puhu siitä, mutta kiillottaa sitä.','A gold record supposedly hangs on the wall of Jörö\'s shed. He does not talk about it, but he polishes it.')};
const woNextOcc=i=>{const w=(S&&S.week)||1,b=Math.floor((w-1)/48)*48+1+i;return b>=w?b:b+48};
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
 if(s===0){const iv=o.iv&&o.iv.y===woYear()?o.iv:null;a.push({id:'wo_veto',g:'maailma',e:'🧊',t:LL('Jäidenlähtöveto','Ice-out pool'),d:iv?LL('Panostit viikkoon '+((woYear()-1)*48+1+iv.g)+'. Kuuntele järveä.','You bet on week '+((woYear()-1)*48+1+iv.g)+'. Listen to the lake.'):woSi()<=2?LL('Laiturilla on liitutaulu: arvaa viikko, jolloin jäät lähtevät. Panos 5 €.','There is a chalkboard on the pier: guess the week the ice goes out. Stake 5 €.'):LL('Veto on suljettu tältä vuodelta.','The pool is closed for this year.'),s:iv&&iv.res?'done':(iv||woSi()<=2?'open':'rumor'),p:4,loc:'sauna'})}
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
function woK13Upd(dt){woStormSync();if(woMg)woMgUpd(dt)}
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
