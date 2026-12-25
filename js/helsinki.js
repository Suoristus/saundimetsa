// ================= helsinki.js: yhtenäinen Helsinki (K83) =================
// Koko kaupunki on yksi alue KP_R.stadi: Espoo lännessä, keskusta ja meri etelässä, Pasila ja Kallio pohjoisessa, Kalasatama, Itäkeskus, Kontula ja Vuosaari idässä.
// Mitat ovat tässä tiedostossa METREINÄ (x itään, y etelään) ja muunnetaan pelin pikseleiksi (20 px = 1 m) funktiolla hsMk. Tämä ladataan ennen kaupunki.js:ää.
// Tavallisten alueiden kentät: ks. kaupunki.js. Lisäkentät vain täällä:
//  fix: talojen mitat eivät riipu kuvista · soft: luonnonrannat (monikulmio) · coast: rantaviivat, joista maa laskee mereen
//  hills: kävelyn sallivat mäet {x,y,rx,ry,h} ja tasanteet {x0,y0,x1,y1,w,h} · mass: kalliot ja vallit, joiden läpi pääsee vain tunnelista (tn)
//  via: metron silta {p:[x,y,…],h,ramp} · decks: portaat, laiturit ja tasanteet {x0,y0,x1,y1,h0,h1,ax} · steps: portaat rinteessä [x0,y0,x1,y1,leveys]
//  zones: talotyypit alueittain · areas: kaupunginosien nimet · gates: Citykäytävän käytävät [x0,y0,x1,y1]
const HS_U=20,hsPx=a=>a.map(v=>typeof v==='number'?Math.round(v*HS_U*100)/100:v);
// Talotyypit: puolileveys ja puolisyvyys metreinä, 2D-varakuva ja 1 = matala (parkkipaikka tai leikkipiha)
const HS_T={
 kallio_kerrostalo_1:[2.9,2.9],kallio_kerrostalo_2:[2.9,2.9],kaupunkitalo_jugend:[3,3],kaupunkitalo_punatiili:[3,3],kaupunkitalo_funkis:[2.9,2.9],stadi_funkis_talo:[2.9,2.9],stadi_tiilitalo:[2.8,2.8],stadi_rapattu_talo:[2.8,2.8],
 stadi_kulmatalo_baari:[2.6,2.6],keskusta_arvorakennus:[3.1,3.1],rotuaari_talo:[2.8,2.8],tampere_keskustatalo:[2.8,2.8],pasila_kerrostalo_1:[2.9,2.9],pasila_kerrostalo_2:[2.9,2.9],itis_elementtitalo:[2.9,2.9],masala_liikekeskus:[2.9,2.9],
 pasila_lasitoimisto:[3,3],tampere_tehdas:[3,3],
 hs_lamelli:[8.2,3,'pasila_kerrostalo_2'],hs_lamelli_p:[3,8.2,'pasila_kerrostalo_2'],hs_piste:[3.4,3.4,'pasila_kerrostalo_1'],hs_umpi:[7.4,6,'kaupunkitalo_punatiili'],hs_puutalo:[2.7,2.2,'porvoo_puutalo'],hs_huvila:[3.1,2.7,'porvoo_puutalo'],
 hs_rivitalo:[7.8,2.3,'stadi_rapattu_talo'],hs_toimisto:[5,3.4,'pasila_lasitoimisto'],hs_torni:[3.3,3.3,'pasila_lasitoimisto'],hs_parkki:[5.4,3.8,'masala_liikekeskus'],hs_varasto:[5.2,3.2,'tampere_tehdas'],hs_koulu:[7.6,3.3,'kaupunkitalo_punatiili'],
 hs_autot:[3.6,2.7,'',1],hs_piha:[3.4,2.9,'',1],
 hs_kontit:[2.9,1.7,'stadi_kioski'],hs_kulma:[4.6,4.6,'kaupunkitalo_jugend'],hs_liuska:[6.4,2.8,'kallio_kerrostalo_2'],
 hs_kentta:[4.4,2.9,'',1],hs_viljely:[3.2,2.4,'',1]};
// Rakennus: [id,2D-kuva,x,y,puolileveys,puolisyvyys,nimi,toiminto,oven x keskeltä,oven y keskeltä,3D-kerroin]
const hsB=(id,im,x,y,hw,hd,n,act,dx=0,dy=hd+.75,k=1)=>({id,im,x,y,hw,hd,n,act,door:[dx,dy],k});
const hsSt=(id,t,x,y,hw,hd,n,im,dx=0,dy=hd+.75)=>({id,t,x,y,hw,hd,n,im,door:[dx,dy]});
function hsMk(m){const P=l=>l.map(hsPx),R=(o,ks)=>{const q=Object.assign({},o);for(const k of ks)if(q[k]!=null)q[k]=Array.isArray(q[k])?hsPx(q[k]):q[k]*HS_U;return q},big=['x','y','hw','hd','door','x0','y0','x1','y1'];
 const r=/** @type {any} */(Object.assign({},m,{w:m.w*HS_U,h:m.h*HS_U,soft:P(m.soft),coast:P(m.coast),parks:P(m.parks),plaza:P(m.plaza),rails:P(m.rails),bridges:P(m.bridges),paths:P(m.paths),
  roads:m.roads.map(q=>[q[0],...hsPx(q.slice(1))]),b:m.b.map(b=>R(b,big)),st:m.st.map(b=>R(b,big)),pr:m.pr.map(b=>R(b,big)),zones:m.zones.map(b=>R(b,big)),areas:m.areas.map(b=>R(b,big)),veh:m.veh.map(v=>Object.assign({},v,{r:hsPx(v.r)}))}));
 r.front=P(m.front||[]);r.baana=P(m.baana||[]);r.paths.push(...r.baana);r.puro=P(m.puro||[]);r.soft.push(...r.puro);r.sand=P(m.sand);r.gates=P(m.gates);r.woods=P(m.woods);r.block=P(m.block);r.steps=P(m.steps);r.water=[...P(m.quay),...r.soft];r.oma=[];for(const o of [...r.b,...r.st])o.tw=2*(o.hw+o.hd);return r}

const HS_MAP={n:'Stadi',w:490,h:260,start:'rautatieasema',seed:83,fix:1,
 // Laiturit: Eteläsatama, Pohjoissatama, Kaisaniemenlahti ja Kalasataman itäranta. Muut rannat ovat luonnonrantoja.
 quay:[[208,219,288,219,288,260,208,260],[288,186,306,186,306,260,288,260],[264,138,306,138,306,186,264,186],[184,126,306,126,306,138,184,138],[334,0,346,0,346,126,334,126]],
 soft:[[0,232,20,228,44,231,60,224,74,210,82,188,79,168,84,150,83,128,86,108,82,84,86,64,97,55,108,61,112,82,110,104,111,122,116,142,114,160,110,172,111,190,117,206,130,222,144,234,164,241,186,243,200,240,208,240,208,260,0,260],
  [346,0,358,0,355,20,360,44,357,70,361,92,358,112,364,140,360,168,366,190,382,212,406,224,438,219,460,226,490,222,490,260,346,260],
  [306,126,311,126,311,134,309,142,313,152,320,157,329,156,335,148,336,136,334,126,346,126,346,260,306,260],
  [141,103,150,100,157,105,159,115,156,126,148,131,141,127,138,117],[193,87,199,84.5,203,88.5,200.5,94,194.5,93.5]],
 coast:[[0,232,20,228,44,231,60,224,74,210,82,188,79,168,84,150,83,128,86,108,82,84,86,64,97,55,108,61,112,82,110,104,111,122,116,142,114,160,110,172,111,190,117,206,130,222,144,234,164,241,186,243,200,240,208,240],
  [358,0,355,20,360,44,357,70,361,92,358,112,364,140,360,168,366,190,382,212,406,224,438,219,460,226,490,222],[306,126,311,126,311,134,309,142,313,152,320,157,329,156,335,148,336,136,334,126],
  [141,103,150,100,157,105,159,115,156,126,148,131,141,127,138,117,141,103],[193,87,199,84.5,203,88.5,200.5,94,194.5,93.5,193,87]],
 sand:[[108,166,122,202],[384,204,476,230],[306,140,338,160],[14,222,58,234]],
 // Kallio on tasanteella, Alppipuisto laaksossa sen länsipuolella (harjut lännessä, pohjoisessa ja etelässä)
 hills:[{x0:217,y0:49,x1:277,y1:86,w:13,h:4.2},{x:185,y:86,rx:7.8,ry:27,h:7,roc:8},{x:199,y:67.8,rx:20,ry:7.4,h:6.4,roc:9},{x:198,y:109.4,rx:20,ry:9.2,h:6.6,roc:11},{x:269.5,y:198.5,rx:11,ry:10,h:3.4,top:.5},{x:190,y:227,rx:16,ry:10.5,h:3.8,top:.35,roc:7},
  {x:20,y:24,rx:18,ry:16,h:3.6,roc:8},{x:52,y:18,rx:15,ry:13,h:2.8,roc:5},{x:392,y:74,rx:11,ry:13,h:3},{x:452,y:72,rx:6,ry:11,h:2.2},{x:372,y:130,rx:7,ry:12,h:2},{x:118,y:22,rx:7,ry:15,h:2.4}],
 mass:[{id:'tunneli_toolo',k:'kallio',x0:113.5,y0:104,x1:127.6,y1:121,h:4.8,w:4.4,tn:[{ax:'x',at:112,hw:1.9}]},{id:'tunneli_ita',k:'kallio',x0:404,y0:63,x1:442,y1:87,h:5.6,w:6.5,tn:[{ax:'y',at:422,hw:3}]},
  {id:'valli_ita',k:'valli',x0:384,y0:164,x1:490,y1:177,h:3.4,w:4.6,road:'x',tn:[{ax:'y',at:400,hw:2.7},{ax:'y',at:444,hw:1.9}]},{id:'valli_espoo',k:'valli',x0:61.5,y0:64,x1:74,y1:146,h:3.4,w:4.4,road:'y',tn:[{ax:'x',at:110,hw:2.6}]}],
 via:[{id:'metrosilta',p:[277,90,444,90,460,74,460,0],h:4.3,h0:3.3,ramp:22,hw:1.45}],
 decks:[{x0:231,y0:164.4,x1:251,y1:171.2,h0:3,h1:0,ax:'y'},{x0:231,y0:161.6,x1:251,y1:164.4,h0:3,h1:3,ax:'y'},{x0:320.6,y0:153.6,x1:323.4,y1:166,h0:.28,h1:.28,ax:'y',pier:1},{x0:100,y0:180.8,x1:113,y1:183.2,h0:.28,h1:.28,ax:'x',pier:1},{x0:46.8,y0:226,x1:49.2,y1:240,h0:.28,h1:.28,ax:'y',pier:1},{x0:428.8,y0:216,x1:431.2,y1:231,h0:.28,h1:.28,ax:'y',pier:1}],
 // Portaiden ja sillan luiskan reunat, joista ei pääse sivusta
 block:[[230,161,231,170.4],[251,161,252,170.4],[276.2,85.9,286,94.1]],
 steps:[[227,90.6,227,99.6,2.6],[211,79.5,216.5,79.5,2.6],[269.5,204.2,269.5,208.8,2.4]],
 gates:[[151.6,182.9,178.4,186.1],[163.4,178.6,166.6,190.6]],
 parks:[[164,207,212,207,212,212.4,164,212.4],[182,140,214,140,212,157,184,157],[134,95,162,95,162,136,136,136,134,120],[179,62,214,62,212,70,206,84,207,100,214,112,206,119,182,119,179,100],[243.4,73.2,249.6,73.2,249.6,85.4,243.4,85.4],
  [146.5,226,164,234.5,196,236.5,206,236,206,239,186,241.5,164,239,146.5,232],[172,217,206,217,206,232,196,233,176,231,166,227],[2,2,76,2,72,34,56,44,38,50,2,52],[384,60,403,60,403,88,384,88],[443,58,457,58,457,86,443,86],[312,128,333,128,334,147,328,154,320,155,314,150,311,142],
  [112.6,2,127,2,127,33,112,33],[362,104,369,104,369,150,363,150,365,140],[259.4,189,281,189,284,208,259.4,208],[384,180,397,180,397,193,384,193],[2,186,10,186,10,224,2,226]],
 // Puiston puut: harvuus (m² / puu) ja lajit
 parkt:{0:[34,['kallio_puistopuu_2']],3:[30,['kallio_puistopuu_1','stadi_manty','kallio_puistopuu_2']],5:[60,['kallio_puistopuu_1']],7:[15,['stadi_kuusi','stadi_manty','stadi_kuusi','kallio_puistopuu_1']],8:[13,['stadi_kuusi','stadi_manty']],9:[13,['stadi_manty','stadi_kuusi']],10:[46,['stadi_manty','kallio_puistopuu_1']],11:[17,['stadi_kuusi','stadi_manty']],12:[22,['stadi_manty','kallio_puistopuu_1']],13:[44,['kallio_puistopuu_2']],15:[22,['stadi_manty']]},
 plaza:[[185.5,160,201.5,160,201.5,173.4,185.5,173.4],[157,171,183,171,183,173.6,157,173.6],[226.6,171,254.4,171,254.4,190.4,226.6,190.4],[214.4,202,251.6,202,251.6,218.8,214.4,218.8],[238.6,112.6,257.6,112.6,257.6,119,238.6,119],[254.4,79.2,264,79.2,264,85.6,254.4,85.6],[285.4,103.2,315.4,103.2,315.4,117.4,285.4,117.4],
  [148,149.6,162.6,149.6,162.6,157.4,148,157.4],[411,131.6,437,131.6,437,139.6,411,139.6],[428,43,450,43,450,47.6,428,47.6],[18,104.8,39.4,104.8,39.4,107.6,18,107.6],[147,29.6,162.4,29.6,162.4,33.4,147,33.4]],
 rails:[[164,0,176,0,176,158,164,158]],
 bridges:[[163.2,33.6,176.8,33.6,176.8,38.4,163.2,38.4],[163.2,55.2,176.8,55.2,176.8,60.8,163.2,60.8],[163.2,98.6,176.8,98.6,176.8,101.4,163.2,101.4],[232.6,125.2,239.4,125.2,239.4,138.8,232.6,138.8],[79.6,146.8,118.4,146.8,118.4,153.2,79.6,153.2],[333.2,96.8,362.4,96.8,362.4,103.2,333.2,103.2]],
 roads:[
  // länsi
  [56,4,150,138.6,150],[52,42,14,42,212],[44,42,60,64,46,90,38,112,36],[44,8,110,78,110],[44,10,180,72,180],[44,10,130,42,130],[40,12,78,42,78],
  // keskusta
  [60,131,36,131,140,146,160,146,224,164,232.6,200,234],[56,146,176,222,176],[52,122,193,260,193],[52,146,205,213,205],[52,146,214.4,213.6,214.4],[52,236,89,236,139,222,147,222,202],[44,204,158,204,193],[44,257.6,142,257.6,210],[40,122,176,146,176],[44,124,162,124,214.4,146,214.4],[40,186,214.4,186,219],[40,257.6,210,284,210],
  // Pasila, Vallila ja Kallio
  [56,112,36,273,36],[44,142,12,142,58],[44,192,12,192,58],[56,131,58,323,58],[44,196,18,273,18],[44,232,6,232,36],[44,218,70,273,70],[44,218,88,271.6,88],[44,218,58,218,88],[44,252,70,252,88],
  // Hakaniemi, Sörnäinen, Kalasatama
  [60,190,122,260,122,270.6,106,273,94,273,6],[52,260,122,331,122],[60,272.4,100,486,100],[44,318,20,318,122],[44,300,58,300,86],[44,273,78,331,78],[44,273,36,331,36],
  // itä
  [44,372,58,372,148],[44,400,100,400,210],[56,422,14,422,100],[44,400,142,484,142],[44,448,100,448,142],[52,378,50,486,50],[44,400,24,486,24],[44,386,196,486,196],[44,472,142,472,160],[44,468,24,468,50]],
 paths:[[112.4,176,112.2,190,118,204,131,219,144,230.4,164,238.8,186,241,205,238],[113.4,154,112,164,112.4,176],[112.8,84,111.6,112,117.6,140,118.6,147],[111.8,112,134,112],[134,100,164,100],[176,100,184,104,196,99,206,100,216,88],[137,99,135.4,117,138.4,129,148,133.4,158,128,161,115,158.6,103,150,97.6,137,99],
  [198,60,197,72,196,80,190.4,90,196,97,198,110,196,121],[205.6,80,216,79.5],[227,90,227,101,230,110],[176,142,196,150,214,150],[196,140,197,157],[164,209.6,212,209.6],[176,218,186,224,199,228,205,233],[322,122,322,146],[322,152,322,154],[313,128,316,140,321,150],[422,58,422,60],[444,142,444,200],[386,206,404,217,430,214,456,220,484,217],[430,196,430,216],
  [42,16,24,26,12,40],[42,28,58,20],[48,212,48,226],[14,222,34,225,56,218,70,206],[76,64,79,86,78,110,80,130,80,146],[269.5,204,269.5,209],[366,104,366,146],[384,74,398,68],[245,74,248,84],[443,62,450,74,448,86],[119,4,121,32]],
 b:[hsB('rautatieasema','rautatieasema',170,164.6,13.2,5.6,LL('Rautatieasema','Central Railway Station'),'asema',0,6.6),
  hsB('citykaytava','keskusta_arvorakennus',165,184.6,13.4,6,LL('Citykäytävä','City arcade'),'paikka',1.2,.7),
  hsB('tuomiokirkko','tuomiokirkko',241,152.8,8.8,8.8,LL('Tuomiokirkko','Helsinki Cathedral'),'kirkko',0,10.4),
  hsB('havis','havis_amanda',217.6,208,1.3,1.3,'Havis Amanda','havis',0,2.1),
  hsB('linna','presidentinlinna',238,198.8,3.6,3,LL('Presidentinlinna','Presidential Palace'),'linna',0,3.9),
  hsB('halli','hakaniemen_halli',247.6,106.6,4.9,4.7,LL('Hakaniemen halli','Hakaniemi Market Hall'),'halli',-.3,5.5,1.1),
  hsB('kallionkirkko','kallion_kirkko',236,78.6,4.9,6.2,LL('Kallion kirkko','Kallio Church'),'kallionkirkko',0,7.1),
  hsB('kommuuni','kommuuni',226,64.3,2.8,2.8,LL('Kommuuni','The commune'),'kommuuni',-.24,3.55),
  hsB('levykauppa','levykauppa',235,64.3,2.75,2.75,LL('Levykauppa','Record shop'),'levyt',-1.13,3.5),
  hsB('soitinkauppa','kaupunkitalo_funkis',243.6,64.3,2.6,2.6,LL('Musakauppa Vonkuva Transistori','Vonkuva Transistori music shop')/*nimi*/,'soitin',-1.45,3.35),
  hsB('iltakoulu','iltakoulu_pub',251.8,64.4,2.35,2.35,LL('Pubi Iltakoulu','Iltakoulu pub')/*nimi*/,'iltakoulu',-1.44,3.1),
  hsB('kurvi','kurvi_kaareva_talo',261,63.6,3.45,3.45,'Kurvi','kurvi',2.6,4.05),
  hsB('batman','batman_pub',225,81.8,2.25,2.25,LL('Pubi Batman','Batman pub')/*nimi*/,'batman',-1.5,3),
  hsB('karitori','karitori_siwa2000',259,75.4,2.3,2.3,'Siwa2000','siwa',-1.46,3.1),
  hsB('karitori_p','karitori_patsas',259.4,82.6,.7,.7),
  hsB('kaasu1','suvilahti_kaasukello',291,109.6,3.75,3.75,LL('Kaasukello','Gasometer'),undefined,.6,4.6,1.25),
  hsB('kaasu2','suvilahti_kaasukello',300.4,107.8,3.3,3.3,undefined,undefined,0,4.1,1.25),
  hsB('skeitti','suvilahti_skeittiparkki',310,110.4,4.3,4.3,LL('Suvilahden skeittiparkki','Suvilahti skatepark'),'skeitti',0,5.2,1.15),
  hsB('sompasauna','sompasauna',322,149,5.2,3.6,'Sompasauna','sompa',-3.6,4.4),
  hsB('pasila_kk','pasila_kauppakeskus',154.6,22,6.9,6.9,LL('Pasilan kauppakeskus','Pasila shopping centre'),'kauppakeskus',.2,7.9,1.6),
  hsB('pasila_vt','pasila_vallattu_toimisto',131.4,28.4,3.6,3.6,LL('Vallattu toimisto','Occupied office'),'toimisto',-.68,4.3,1.1),
  hsB('linkkitorni','pasila_lasitoimisto',154,7.6,2.4,2.4,LL('Linkkitorni','Link tower'),'paikka',0,3.2),
  hsB('alppi_lava','alppipuisto_lava',197,77.4,2,1.9,LL('Alppipuiston lava','Alppipuisto stage'),'alppi',-.3,2.7,1.2),
  hsB('stadion','pasila_lasitoimisto',147,79,11.6,8,LL('Stadion','Olympic Stadium')/*nimi*/,'paikka',0,8.8),
  hsB('kirjasto','pasila_lasitoimisto',151.6,143.4,9.6,4.2,LL('Keskustakirjasto','Central library'),'paikka',0,5),
  hsB('kappeli','stadi_kioski',137.6,184.6,2.2,2.6,LL('Hiljaisuuden kappeli','Chapel of silence'),'paikka',0,3.4),
  hsB('uspenski','kallion_kirkko',269.5,198.2,4.2,4.6,LL('Punatiilinen katedraali','Red-brick cathedral'),'paikka',0,5.4),
  hsB('maailmanpyora','stadi_kioski',272,214.6,5,1.6,LL('Maailmanpyörä','Ferris wheel'),'paikka',-2.6,2.4),
  hsB('tahtitorni','keskusta_arvorakennus',190,225.6,4.6,2.1,LL('Tähtitorni','Observatory'),'paikka',0,2.9),
  hsB('voimala','tampere_tehdas',292,69,5.6,5,LL('Voimalan piiput','Power plant chimneys'),'paikka',0,5.8),
  hsB('senaatti_p','karitori_patsas',241,181.4,1.4,1.4),
  hsB('arvo1','keskusta_arvorakennus',214.6,183.6,3.4,3.4),hsB('arvo2','keskusta_arvorakennus',249,198.2,3.4,3.4),
  hsB('itis_kk','itis_kauppakeskus',424,122.6,12.6,7.6,LL('Kauppakeskus Itis','Itis shopping centre')/*nimi*/,'kauppakeskus',0,8.5),
  hsB('itis_torni','itis_torni_rakennus',442.4,107.6,2.4,2.4,undefined,undefined,0,3.2,1.15),
  hsB('ostari','kontula_ostari',438.4,37.4,6.6,5.2,LL('Kontulan ostari','Kontula shopping centre'),'ostari',0,6),
  hsB('espoo_kk','espoo_keskus',28.6,97.6,8.4,6.4,LL('Ostoskeskus','Shopping centre'),'kauppakeskus',0,7.2),
  hsB('laavu','porvoo_puutalo',22,20,1.7,1.2,LL('Nuuksion laavu','Nuuksio lean-to'),'paikka',0,2.6),
  hsB('rantakahvila','stadi_kulmatalo_baari',176,236.9,2.5,1.6,LL('Rantakahvila','Seaside café'),'paikka',-.8,2.4),
  hsB('uimakoppi','stadi_kioski',118.6,186,1.5,2.6,LL('Hietaranta','Hietaranta beach')/*nimi*/,'paikka',0,3.4)],
 pr:[{im:'nakkikoju',x:196,y:169.6,sc:.8,act:'nakki',n:LL('Nakkikoju','Sausage stand')},{im:'stadi_kioski',x:186.8,y:171.4,sc:.8},
  {im:'kauppatori_koju',x:226,y:211,sc:.85,act:'tori',n:'Kauppatori'},{im:'kauppatori_koju',x:232.4,y:211,sc:.85},{im:'kauppatori_koju',x:238.8,y:211,sc:.85},{im:'kauppatori_koju',x:229.2,y:215.6,sc:.85},{im:'kauppatori_koju',x:235.6,y:215.6,sc:.85},{im:'kauppatori_koju',x:242,y:215.2,sc:.85},{im:'kauppatori_koju',x:249.6,y:114.8,sc:.85},{im:'kauppatori_koju',x:254.6,y:115.4,sc:.85},
  {im:'esplanadi_puistopala',x:178,y:208.2,sc:.9},{im:'esplanadi_puistopala',x:198,y:211.2,sc:.9},{im:'hs_lava',x:188,y:208.8,sc:1,hw:2.3,hd:1.2,blk:1},
  {im:'ratikkapysakki',x:246.6,y:67.6,sc:.8,act:'ratikka',tram:'iltakoulu',n:LL('Ratikka: Iltakoulu','Tram: Iltakoulu')/*nimi*/},{im:'ratikkapysakki',x:170,y:202.4,sc:.8,act:'ratikka',tram:'espa',n:LL('Ratikka: Esplanadi','Tram: Esplanadi')/*nimi*/},{im:'ratikkapysakki',x:229.6,y:119.2,sc:.8,act:'ratikka',tram:'hakaniemi',n:LL('Ratikka: Hakaniemen tori','Tram: Hakaniemi square')/*nimi*/},
  {im:'ratikkapysakki',x:244.6,y:90.8,sc:.8,act:'ratikka',tram:'kallio',n:LL('Ratikka: Kallion kirkko','Tram: Kallio Church')/*nimi*/},{im:'ratikkapysakki',x:218.4,y:200.6,sc:.8,act:'ratikka',tram:'tori',n:LL('Ratikka: Kauppatori','Tram: Kauppatori')/*nimi*/},{im:'ratikkapysakki',x:134.6,y:68,sc:.8,act:'ratikka',tram:'stadion',n:LL('Ratikka: Stadion','Tram: Olympic Stadium')/*nimi*/},{im:'ratikkapysakki',x:321.4,y:84,sc:.8,act:'ratikka',tram:'kalasatama',n:LL('Ratikka: Kalasatama','Tram: Kalasatama')/*nimi*/},
  {im:'kallio_penkki_istutus',x:246.4,y:79.6,sc:.9},{im:'stadi_pubiterassi',x:229.6,y:84.4,sc:.85},{im:'telttasauna_vihrea',x:315.6,y:146,sc:.8},{im:'liikennevalot',x:233.4,y:119,sc:.8},{im:'liikennevalot',x:149.4,y:173.4,sc:.8},{im:'liikennevalot',x:269.8,y:54.6,sc:.8},{im:'stadi_roskis_tolppa',x:262.4,y:80,sc:.9},
  // Citykäytävä: passikuva-automaatti ja kahvio
  {im:'hs_passikuva',x:158,y:183.2,sc:1,act:'passikuva',n:LL('Passikuva-automaatti','Photo booth')},{im:'hs_kahvio',x:172.4,y:183.4,sc:1,act:'kaytavakahvio',n:LL('Käytävän kahvio','Arcade café')},
  {im:'hs_leikki',x:391,y:187,sc:1},{im:'hs_leikki',x:246.6,y:83,sc:.8},{im:'hs_leikki',x:478,y:36,sc:1},{im:'hs_leikki',x:22,y:170,sc:1},{im:'hs_nuotio',x:22,y:23.4,sc:1},{im:'hs_nuotio',x:329.4,y:151.2,sc:1},
  {im:'hs_valvomo',x:114.4,y:194,sc:1},{im:'hs_valvomo',x:438,y:217,sc:1},{im:'hs_lentopallo',x:114.6,y:174,sc:1},{im:'hs_lentopallo',x:416,y:220,sc:1},{im:'stadi_kioski',x:424,y:210,sc:.8},{im:'nakkikoju',x:404,y:138.4,sc:.8},{im:'stadi_kioski',x:432,y:45,sc:.8},{im:'stadi_pubiterassi',x:445.6,y:45.4,sc:.85},{im:'stadi_kioski',x:51,y:112.8,sc:.8},{im:'hs_mattolaituri',x:356.6,y:124,sc:1}],
 st:[hsSt('rautatientori','metro',191.6,164,2.1,2.1,LL('Rautatientori','Rautatientori')/*nimi*/,'metroasema_m',-.42),hsSt('kaisaniemi','metro',210.4,166,2.1,2.1,'Kaisaniemi','metroasema_m',-.42),hsSt('hakaniemi','metro',242.6,115.4,2.1,2.1,'Hakaniemi','metroasema_m',-.42),
  hsSt('sornainen','metro',267.6,76,2.35,2.35,LL('Sörnäinen','Sörnäinen')/*nimi*/,'kallio_metroasema',0),hsSt('kalasatama','metro',325.4,94,2.1,2.1,'Kalasatama','metroasema_m',-.42),hsSt('pasila','juna',184,27,4.5,4.5,LL('Pasilan asema','Pasila station'),'pasila_juna_asema',.05),
  hsSt('itakeskus','metro',411,94.2,2.4,2.4,LL('Itäkeskus','Itäkeskus')/*nimi*/,'itis_metroasema',-.3),hsSt('kontula','metro',454.4,42.4,2.1,2.1,'Kontula','metroasema_m',-.42),hsSt('espoo','metro',47.6,103.6,2.1,2.1,'Espoo','espoo_metroasema',-.42)],
 // Talotyypit alueittain: l lajit, g talojen väli [min,max], s etäisyys jalkakäytävästä [min,max], d osuus paikoista, y pihojen talot
 zones:[{x0:0,y0:0,x1:62,y1:92,l:['hs_huvila','hs_puutalo','hs_rivitalo','hs_huvila'],g:[7,12],s:[2,4],d:.8,fence:1},{x0:0,y0:92,x1:62,y1:158,l:['hs_toimisto','pasila_lasitoimisto','hs_piste','hs_lamelli','hs_parkki','masala_liikekeskus'],g:[5,9],s:[1.4,3],d:.85},{x0:0,y0:158,x1:84,y1:232,l:['hs_rivitalo','hs_huvila','hs_puutalo','hs_rivitalo','hs_koulu'],g:[7,11],s:[2,4],d:.8,fence:1},
  {x0:108,y0:0,x1:164,y1:52,l:['pasila_kerrostalo_1','hs_toimisto','hs_lamelli_p','pasila_lasitoimisto','hs_parkki','pasila_kerrostalo_2'],g:[4.5,7],s:[1.2,2.6],d:.9},{x0:108,y0:52,x1:134,y1:160,l:['stadi_funkis_talo','kaupunkitalo_funkis','hs_kulma','hs_umpi','kaupunkitalo_jugend'],g:[4,6],s:[.8,1.8],d:.95},
  {x0:176,y0:0,x1:196,y1:56,l:['pasila_kerrostalo_2','hs_toimisto','pasila_lasitoimisto'],g:[4.5,7],s:[1.2,2.4],d:.9},{x0:196,y0:0,x1:270,y1:33,l:['hs_puutalo','hs_puutalo','hs_huvila','hs_puutalo','stadi_tiilitalo'],g:[4.5,8],s:[1.2,2.6],d:.95,fence:1},
  {x0:196,y0:37,x1:271,y1:102,l:['kallio_kerrostalo_1','kallio_kerrostalo_2','kaupunkitalo_jugend','hs_kulma','kaupunkitalo_punatiili','hs_liuska','stadi_rapattu_talo'],g:[3.4,5.4],s:[.6,1.4],d:1},{x0:206,y0:102,x1:262,y1:126,l:['kaupunkitalo_jugend','hs_kulma','kaupunkitalo_punatiili','hs_liuska'],g:[3.6,5.6],s:[.6,1.4],d:1},
  {x0:271,y0:0,x1:334,y1:50,l:['tampere_tehdas','hs_varasto','stadi_tiilitalo','hs_liuska','kallio_kerrostalo_1'],g:[5,8],s:[1,2.6],d:.9},{x0:317,y0:60,x1:334,y1:98,l:['hs_torni'],g:[6,9],s:[1.2,1.8],d:1},{x0:271,y0:50,x1:334,y1:98,l:['hs_torni','hs_toimisto','hs_lamelli','hs_parkki','pasila_kerrostalo_2'],g:[5.5,9],s:[1.2,2.4],d:.85},{x0:262,y0:102,x1:334,y1:126,l:['hs_lamelli','hs_piste','hs_kontit','hs_varasto'],g:[4.5,7],s:[1,2],d:.9},
  {x0:110,y0:160,x1:146,y1:222,l:['stadi_funkis_talo','kaupunkitalo_punatiili','hs_umpi','rotuaari_talo','kaupunkitalo_jugend','tampere_keskustatalo'],g:[3.8,6],s:[.8,1.6],d:.95},{x0:146,y0:158,x1:262,y1:203,l:['keskusta_arvorakennus','kaupunkitalo_jugend','hs_kulma','rotuaari_talo','kaupunkitalo_punatiili','hs_umpi','stadi_rapattu_talo'],g:[3.6,5.6],s:[.6,1.4],d:1},
  {x0:146,y0:212,x1:210,y1:236,l:['kaupunkitalo_jugend','hs_kulma','stadi_rapattu_talo','stadi_kulmatalo_baari'],g:[4,6.5],s:[.8,1.6],d:.95},{x0:210,y0:138,x1:264,y1:200,l:['keskusta_arvorakennus','hs_kulma','kaupunkitalo_jugend','stadi_rapattu_talo'],g:[4,6],s:[.6,1.4],d:1},{x0:255,y0:186,x1:288,y1:218,l:['kaupunkitalo_jugend','stadi_tiilitalo','keskusta_arvorakennus'],g:[4.5,7],s:[.8,1.6],d:.8},
  {x0:360,y0:52,x1:384,y1:150,l:['hs_huvila','hs_huvila','hs_puutalo'],g:[7,11],s:[2,4],d:.95,fence:1},{x0:384,y0:88,x1:490,y1:163,l:['itis_elementtitalo','hs_lamelli','hs_piste','pasila_lasitoimisto','hs_parkki','masala_liikekeskus','hs_toimisto'],g:[5.5,9],s:[1.4,3],d:.9},
  {x0:376,y0:0,x1:490,y1:60,l:['hs_lamelli','hs_lamelli_p','hs_piste','itis_elementtitalo','hs_koulu','masala_liikekeskus'],g:[7,11],s:[2,4.4],d:.9},{x0:384,y0:178,x1:490,y1:212,l:['hs_lamelli','hs_rivitalo','hs_piste','hs_lamelli','hs_koulu'],g:[7,11],s:[1.6,3.4],d:.85}],
 woods:[[76,0,108,54,15],[74,58,112,150,34],[262,0,334,14,24],[360,148,384,212,15],[346,0,376,54,20],[318,52,342,100,40],[384,60,404,90,16],[442,60,490,90,18]],
 areas:[['Nuuksio',0,0,76,54],['Espoo',0,54,84,158],['Matinkylä'/*nimi*/,0,158,84,260],['Pasila',108,0,196,53],['Vallila',196,0,268,40],['Sörnäinen'/*nimi*/,268,0,334,60],['Alppila',164,53,214,121],['Töölö'/*nimi*/,108,53,164,150],['Kallio',214,40,268,100],['Hakaniemi',206,100,264,138],['Suvilahti',264,100,316,126],['Kalasatama',268,60,340,100],['Kalasatama',316,100,340,126],['Sompasaari',306,126,340,170],
  ['Kaisaniemi',182,126,216,158],['Kruununhaka',216,138,266,172],['Kamppi',108,150,147,215],['Katajanokka',254,186,290,222],['Kaivopuisto',140,212,210,250],['Keskusta',147,150,254,222],['Kulosaari',354,0,384,160],['Kontula',384,0,490,88],['Itäkeskus'/*nimi*/,384,88,490,166],['Vuosaari',370,166,490,240]].map(([n,x0,y0,x1,y1])=>({n/*nimi*/,x0,y0,x1,y1})),
 veh:[{im:'stadi_ratikka',w:60,r:[131,38,131,140,146,160,146,193,257,193],sp:62,n:3},{im:'stadi_ratikka',w:52,r:[236,91,236,139,222,147,222,201],sp:58,n:2},{im:'stadi_ratikka',w:52,r:[219,58,273,58,273,94,270.6,106,260,122,192,122],sp:58,n:2},
  {im:'stadi_bussi',w:56,r:[6,150,138,150],sp:85,n:2},{im:'stadi_bussi',w:52,r:[42,16,42,210],sp:75,n:1},{im:'stadi_bussi',w:60,r:[274,100,484,100],sp:90,n:3},{im:'stadi_bussi',w:52,r:[380,50,484,50],sp:75,n:1},{im:'stadi_bussi',w:56,r:[422,16,422,98],sp:75,n:1},{im:'stadi_bussi',w:44,r:[400,102,400,208],sp:75,n:1},{im:'stadi_bussi',w:56,r:[114,36,271,36],sp:80,n:1},
  {im:'stadi_lahijuna',w:0,r:[170,4,170,154],sp:130,n:1},{im:'stadi_metrojuna',w:0,r:[279,90,444,90,460,74,460,2],sp:150,n:2,via:0},
  {im:'',car:'car',c:'#c8323a',w:60,r:[386,170.5,488,170.5],sp:150,n:3,mass:1},{im:'',car:'van',c:'#e6e2d8',w:60,r:[386,170.5,488,170.5],sp:120,n:2,mass:1},{im:'',car:'car',c:'#2f5fb4',w:60,r:[67.75,68,67.75,142],sp:150,n:3,mass:1},{im:'stadi_bussi',w:60,r:[67.75,68,67.75,142],sp:110,n:1,mass:1}]};

// ---------- maaston korkeus metreinä (vain 3D-näkymä ja talojen paikat; liike on tasossa) ----------
const hsSm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const hsCoastD=(r,X,Z)=>hsNearD(r,'coast',X*HS_U,Z*HS_U)/HS_U; // enintään 8 m
const hsWet=(r,X,Z)=>(r.soft||[]).some(p=>kpIn(p,X*HS_U,Z*HS_U));
function hsHill(r,X,Z){let s=0;for(const o of r.hills||[]){let t;if(o.w){const a=Math.max(o.x0-X,0,X-o.x1),b=Math.max(o.y0-Z,0,Z-o.y1);if(a>=o.w||b>=o.w)continue;t=1-Math.hypot(a,b)/o.w}
  else{const a=(X-o.x)/o.rx,b=(Z-o.y)/o.ry;if(a>=1||a<=-1||b>=1||b<=-1)continue;t=(1-Math.hypot(a,b))/(1-(o.top||0))}
  if(t>0)s+=(o.h*hsSm(t))**3}
 return s?Math.cbrt(s):0}
function hsHt(r,X,Z){if(!hsWet(r,X,Z))return hsHill(r,X,Z);const d=hsCoastD(r,X,Z);return r.puro.some(p=>kpIn(p,X*HS_U,Z*HS_U))?-1.4*hsSm(d/2.2):-1.7*hsSm(d/7)}
// ---------- korttelit: talot katujen varsille, väliin jää aina piha tai kuja ----------
const HS_MAX={hs_koulu:1,hs_parkki:1,hs_torni:4,hs_umpi:2,hs_autot:5,hs_piha:4,hs_kentta:2,hs_viljely:3,hs_kontit:2,masala_liikekeskus:2};
// Katujen ja polkujen palat 8 metrin ruuduissa: hsRoadD(r,x,y) = etäisyys lähimmän kadun reunaan (enintään 160 px), hsPathD samoin polun keskelle
function hsNear(r){if(r.near)return r.near;const w=Math.ceil(r.w/160),h=Math.ceil(r.h/160),mk=()=>Array.from({length:w*h},()=>/** @type {any[]} */([])),o={w,h,road:mk(),path:mk(),coast:mk()};
 const put=(l,a,b,c,d,k)=>{const m=160+k;for(let j=Math.max(0,Math.floor((Math.min(b,d)-m)/160));j<=Math.min(h-1,Math.floor((Math.max(b,d)+m)/160));j++)for(let i=Math.max(0,Math.floor((Math.min(a,c)-m)/160));i<=Math.min(w-1,Math.floor((Math.max(a,c)+m)/160));i++)l[j*w+i].push([a,b,c,d,k])};
 for(const q of r.roads)for(let i=1;i+3<q.length;i+=2)put(o.road,q[i],q[i+1],q[i+2],q[i+3],q[0]/2);for(const q of r.paths)for(let i=0;i+3<q.length;i+=2)put(o.path,q[i],q[i+1],q[i+2],q[i+3],0);for(const q of r.coast)for(let i=0;i+3<q.length;i+=2)put(o.coast,q[i],q[i+1],q[i+2],q[i+3],0);return r.near=o}
// Pinnat metrin ruutuina: 1 vesi, 2 puisto, 4 aukio, 8 rata, 16 silta
function hsMask(r){if(r.mask)return r.mask;const w=Math.ceil(r.w/20),h=Math.ceil(r.h/20),M=new Uint8Array(w*h);
 [r.water,r.parks,r.plaza,r.rails,r.bridges].forEach((l,k)=>{for(const p of l)for(let j=0;j<h;j++){const y=j*20+10,X=[];for(let i=0,n=p.length-2;i<p.length;n=i,i+=2){const a=p[i+1],b=p[n+1];if((a>y)!==(b>y))X.push(p[i]+(p[n]-p[i])*(y-a)/(b-a))}X.sort((a,b)=>a-b);
  for(let q=0;q+1<X.length;q+=2)for(let i=Math.max(0,Math.ceil((X[q]-10)/20));i<w&&i*20+10<X[q+1];i++)M[j*w+i]|=1<<k}});return r.mask=M}
const hsAt=(r,x,y)=>x<0||y<0||x>=r.w||y>=r.h?0:hsMask(r)[Math.floor(y/20)*Math.ceil(r.w/20)+Math.floor(x/20)];
const hsNearD=(r,k,x,y)=>{const o=hsNear(r),i=Math.floor(x/160),j=Math.floor(y/160);let m=160;if(i<0||j<0||i>=o.w||j>=o.h)return m;for(const q of o[k][j*o.w+i])m=Math.min(m,kpSegD(x,y,q[0],q[1],q[2],q[3])-q[4]);return m};
const hsRoadD=(r,x,y)=>hsNearD(r,'road',x,y),hsPathD=(r,x,y)=>hsNearD(r,'path',x,y);
const kpHx=b=>b.hw||kpF(b),kpHy=b=>b.hd||kpF(b),kpOn=(b,x,y,m)=>Math.abs(x-b.x)<kpHx(b)+m&&Math.abs(y-b.y)<kpHy(b)+m;
function hsRectOk(r,B,doors,x,y,hw,hd,g,road=26){
 if(x<hw+30||y<hd+30||x>r.w-hw-30||y>r.h-hd-30)return false;
 for(const o of B){const q=o.auto?g:Math.max(g,46);if(Math.abs(o.x-x)<kpHx(o)+hw+q&&Math.abs(o.y-y)<kpHy(o)+hd+q)return false}
 for(const d of doors)if(Math.abs(d[0]-x)<hw+44&&Math.abs(d[1]-y)<hd+40)return false;
 for(const m of [...r.mass,...r.decks.map(q=>({x0:q.x0*20,y0:q.y0*20,x1:q.x1*20,y1:q.y1*20})),...r.gates.map(q=>({x0:q[0],y0:q[1],x1:q[2],y1:q[3]}))]){const k=m.tn?20:1;if(x+hw+36>m.x0*k&&x-hw-36<m.x1*k&&y+hd+36>m.y0*k&&y-hd-36<m.y1*k)return false}
 const nx=Math.max(1,Math.ceil(hw/30)),ny=Math.max(1,Math.ceil(hd/30));let lo=99,hi=-99;
 for(let i=-nx;i<=nx;i++)for(let j=-ny;j<=ny;j++){const u=x+i/nx*hw,v=y+j/ny*hd,e=Math.abs(i)===nx||Math.abs(j)===ny;if(e&&hsRoadD(r,u,v)<road)return false;const a=x+i/nx*(hw+22),b=y+j/ny*(hd+22);if(hsAt(r,a,b)&15)return false;
  for(const q of r.via)for(let k=0;k+3<q.p.length;k+=2)if(kpSegD(u/20,v/20,q.p[k],q.p[k+1],q.p[k+2],q.p[k+3])<q.hw+1.6)return false;
  if(r.steps.some(q=>kpSegD(u,v,q[0],q[1],q[2],q[3])<q[4]/2+16)||hsPathD(r,u,v)<30)return false;
  const h=hsHill(r,u/20,v/20);lo=Math.min(lo,h);hi=Math.max(hi,h);if(hi-lo>(r.jyrk||1.2))return false}
 return true}
function hsPlots(r,rr,B){
 const doors=B.filter(b=>b.act||b.st).map(kpDoor),n=new Map(),pick=l=>l[Math.floor(rr()*l.length)];
 const zone=(x,y)=>r.zones.find(z=>x>=z.x0&&x<z.x1&&y>=z.y0&&y<z.y1);
 const add=(z,t,x,y,hw,hd)=>{const q=HS_T[t],key=t+r.zones.indexOf(z);n.set(key,(n.get(key)||0)+1);B.push({im:t,alt:q[2],x,y,hw,hd,k:rr()<.5?'#b89a72':'#8a6a5a',h:q[3]?6:110,auto:1,tw:2*(hw+hd),door:[-.2*hw,hd+14],flat:q[3]?1:0,zn:r.zones.indexOf(z)})};
 const full=(z,t)=>HS_MAX[t]&&(n.get(t+r.zones.indexOf(z))||0)>=HS_MAX[t];
 for(let turn=0;turn<2;turn++)for(const q of [...r.roads,...r.front])for(let i=1;i+3<q.length;i+=2){const ax=q[i],ay=q[i+1],bx=q[i+2],by=q[i+3],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
  for(const sd of [-1,1]){const nx=-uy*sd,ny=ux*sd;let s=(turn?10:24)+rr()*30;
   while(s<L-20){const z=zone(ax+ux*s+nx*110,ay+uy*s+ny*110);if(!z||(!turn&&rr()>z.d)){s+=40+rr()*60;continue}
    let done=0;for(let k=0;k<6&&!done;k++){const t=pick(z.l),T=HS_T[t]||[2.9,2.9];if(full(z,t))continue;const m=T[2]===undefined?1+rr()*.16:1,hw=T[0]*20*m,hd=T[1]*20*m,along=Math.abs(ux)*hw+Math.abs(uy)*hd,deep=Math.abs(nx)*hw+Math.abs(ny)*hd;
     const off=q[0]/2+24+(z.s[0]+rr()*(z.s[1]-z.s[0]))*20+deep,x=ax+ux*(s+along)+nx*off,y=ay+uy*(s+along)+ny*off,g=(z.g[0]+rr()*(z.g[1]-z.g[0]))*20;
     if(s+along*2>L+30||zone(x,y)!==z||!hsRectOk(r,B,doors,x,y,hw,hd,g*.8))continue;add(z,t,x,y,hw,hd);s+=along*2+g;done=1}
    if(!done)s+=18+rr()*18}}}
 // korttelien sisäosat: harvemmin, leikkipihat ja parkkipaikat ensin
 for(const z of r.zones)for(let y=z.y0+80;y<z.y1-60;y+=130)for(let x=z.x0+80;x<z.x1-60;x+=140){const X=x+(rr()-.5)*120,Y=y+(rr()-.5)*110,big=z.g[0]>=5,u=rr(),t=u<.14?'hs_piha':u<(big?.3:.18)?'hs_autot':pick(z.l),T=HS_T[t]||[2.9,2.9];
  if(!T||full(z,t)||zone(X,Y)!==z||!hsRectOk(r,B,doors,X,Y,T[0]*20,T[1]*20,(T[3]?1.6:z.g[0])*20,T[3]?40:60))continue;add(z,t,X,Y,T[0]*20,T[1]*20)}
 // tyhjiksi jääneet tontit: pelikentät, viljelylaatikot, pihat ja parkkipaikat
 const flats=['hs_viljely','hs_kentta','hs_piha','hs_autot'];let nr=0;
 for(const z of r.zones)for(let y=z.y0+70;y<z.y1-50;y+=74)for(let x=z.x0+70;x<z.x1-50;x+=78){const t=flats[nr%4],T=HS_T[t];if(full(z,t)){nr++;continue}if(hsRectOk(r,B,doors,x,y,T[0]*20,T[1]*20,30,40)){add(z,t,x,y,T[0]*20,T[1]*20);nr++}}}
// Onko kohdassa tilaa lampulle tai kalusteelle: ei talossa, kadulla, kallion, portaiden, sillan pilarin tai käytävän kohdalla
function hsBusy(r,x,y,m){return r.mass.some(q=>x>q.x0*20-m&&x<q.x1*20+m&&y>q.y0*20-m&&y<q.y1*20+m)||r.decks.some(q=>x>q.x0*20-m&&x<q.x1*20+m&&y>q.y0*20-m&&y<q.y1*20+m)||r.gates.some(q=>x>q[0]-m&&x<q[2]+m&&y>q[1]-m&&y<q[3]+m)||r.steps.some(q=>kpSegD(x,y,q[0],q[1],q[2],q[3])<q[4]/2+m)||hsPillars(r).some(q=>Math.abs(q[0]*20-x)<m+10&&Math.abs(q[1]*20-y)<m+10)}
const hsSpot=(r,B,x,y,m)=>hsRoadD(r,x,y)>4&&!B.some(o=>kpOn(o,x,y,m))&&!(hsAt(r,x,y)&25)&&!hsBusy(r,x,y,m+4);
// Pihapuut, pensasaidat ja puistojen puut
function hsGreen(r,rr,B,P){
 const doors=B.map(kpDoor),free=(x,y,m)=>x>20&&y>20&&x<r.w-20&&y<r.h-20&&hsRoadD(r,x,y)>30&&hsPathD(r,x,y)>=30&&!B.some(o=>kpOn(o,x,y,o.flat?8:m))&&!doors.some(d=>Math.hypot(d[0]-x,d[1]-y)<(r.ovi||56))&&!P.some(o=>Math.hypot(o.x-x,o.y-y)<(o.tree?38:52))&&!((hsAt(r,x,y)|hsAt(r,x+20,y+20)|hsAt(r,x-20,y-20))&29)
  &&!hsBusy(r,x,y,30);
 // kalliopaljastumat rinteisiin
 for(const o of r.hills)for(let i=0,k=0;k<(o.roc||0)&&i<90;i++){const a=rr()*6.283,t=.3+rr()*.42,x=(o.x+Math.cos(a)*o.rx*t)*20,y=(o.y+Math.sin(a)*o.ry*t)*20;if(hsPathD(r,x,y)<56||hsHill(r,x/20,y/20)<1||!free(x,y,40))continue;P.push({im:'hs_kallio',x,y,sc:1,hw:26,hd:20});k++}
 const tree=(im,x,y,s)=>P.push({im,alt:'kallio_puistopuu_1',x,y,sc:s,tree:1,blk:8});
 r.parks.forEach((p,k)=>{const o=r.parkt[k]||[40,['kallio_puistopuu_1','kallio_puistopuu_2']];let x0=1e9,y0=1e9,x1=0,y1=0;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  const n=Math.round((x1-x0)*(y1-y0)/400/o[0]);for(let i=0;i<n;i++){const x=x0+rr()*(x1-x0),y=y0+rr()*(y1-y0);if(kpIn(p,x,y)&&free(x,y,44))tree(o[1][Math.floor(rr()*o[1].length)],x,y,.85+rr()*.35)}});
 for(const z of r.zones){const big=z.g[0]>=5,n=Math.round((z.x1-z.x0)*(z.y1-z.y0)/400/(big?46:62));for(let i=0;i<n;i++){const x=z.x0+rr()*(z.x1-z.x0),y=z.y0+rr()*(z.y1-z.y0);if(!(hsAt(r,x,y)&2)&&free(x,y,30))tree(big&&rr()<.4?(rr()<.5?'stadi_manty':'stadi_kuusi'):rr()<.5?'kallio_puistopuu_1':'kallio_puistopuu_2',x,y,.75+rr()*.35)}}
 // metsiköt niityille kaupunginosien väliin
 for(const [a,b,c,d,m] of r.woods)for(let i=0;i<(c-a)*(d-b)/m/20;i++){const x=a+rr()*(c-a),y=b+rr()*(d-b);if(!(hsAt(r,x,y)&2)&&free(x,y,36))tree(['stadi_kuusi','stadi_manty','kallio_puistopuu_1','kallio_puistopuu_2'][Math.floor(rr()*4)],x,y,.85+rr()*.35)}
 for(const b of B)if(b.auto&&!b.flat&&r.zones[b.zn].fence)P.push({im:'hs_aita',x:b.x,y:b.y,hw:b.hw+38,hd:b.hd+38,sc:1,fence:1})}
// Pihan aidan osat [x0,y0,x1,y1]: etelä on auki, ja polkujen, katujen ja muiden talojen kohdalla on aukko. Sama estoruudukossa ja 3D:ssä.
function hsFence(r,p){if(p.seg)return p.seg;const o=[],x0=p.x-p.hw,x1=p.x+p.hw,y0=p.y-p.hd,y1=p.y+p.hd;
 for(const [a,b,c,d] of [[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1],[x0,y1,x0+p.hw*.5,y1],[x1-p.hw*.5,y1,x1,y1]]){const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/30));let from=-1;
  for(let i=0;i<=n;i++){const x=a+(c-a)*(i+.5)/n,y=b+(d-b)*(i+.5)/n,ok=i<n&&hsRoadD(r,x,y)>30&&hsPathD(r,x,y)>34&&!(hsAt(r,x,y)&29)&&!r.B.some(q=>kpOn(q,x,y,16))&&!hsBusy(r,x,y,10)&&!r.P.some(q=>!q.fence&&Math.hypot(q.x-x,q.y-y)<26);
   if(ok&&from<0)from=i;if(!ok&&from>=0){o.push([a+(c-a)*from/n,b+(d-b)*from/n,a+(c-a)*i/n,b+(d-b)*i/n]);from=-1}}}
 return p.seg=o}
// Estoruudukon lisät: kalliot ja vallit, Citykäytävä, laiturit, rannan kahlaamo ja sillan pilarit. set(x,y,0|1)
function hsPillars(r){if(r.pil)return r.pil;const o=[];for(const q of r.via){let d=0,next=q.ramp+5;for(let i=0;i+3<q.p.length;i+=2){const a=q.p[i],b=q.p[i+1],dx=q.p[i+2]-a,dy=q.p[i+3]-b,L=Math.hypot(dx,dy);while(next<d+L){let k=next-d;for(const e of [0,1.2,-1.2,2.4,-2.4,3.6,-3.6]){const x=a+dx/L*(k+e),y=b+dy/L*(k+e);if(k+e>0&&k+e<L&&hsRoadD(r,x*20,y*20)>16&&![...r.b,...r.st].some(h=>kpOn(h,x*20,y*20,20))){o.push([x,y,dx/L,dy/L]);break}}next+=9}d+=L}}return r.pil=o}
function hsGrid(r,G,gw,gh,set){
 const each=(x0,y0,x1,y1,f)=>{for(let j=Math.max(0,Math.floor(y0/20));j<=Math.min(gh-1,Math.floor((y1-.01)/20));j++)for(let i=Math.max(0,Math.floor(x0/20));i<=Math.min(gw-1,Math.floor((x1-.01)/20));i++)f(i*20+10,j*20+10,j*gw+i)};
 const M=hsMask(r);for(let c=0;c<G.length;c++)G[c]=M[c]&9&&!(M[c]&16)?1:0;
 for(const q of r.coast)for(let i=0;i+3<q.length;i+=2)each(Math.min(q[i],q[i+2])-24,Math.min(q[i+1],q[i+3])-24,Math.max(q[i],q[i+2])+24,Math.max(q[i+1],q[i+3])+24,(x,y,c)=>{if(G[c]&&kpSegD(x,y,q[i],q[i+1],q[i+2],q[i+3])<24)G[c]=0});
 for(const b of [...r.B,...r.P])if(b.hw&&!b.fence&&!/hs_piha|hs_kentta/.test(b.im))each(b.x-b.hw-6,b.y-b.hd-6,b.x+b.hw+6,b.y+b.hd+6,(x,y,c)=>{if(kpOn(b,x,y,6))G[c]=1});
 for(const p of r.P)if(p.fence)for(const q of hsFence(r,p)){const L=Math.hypot(q[2]-q[0],q[3]-q[1]),n=Math.ceil(L/8);for(let i=0;i<=n;i++)set(q[0]+(q[2]-q[0])*i/n,q[1]+(q[3]-q[1])*i/n,1)}
 for(const m of r.mass)each(m.x0*20,m.y0*20,m.x1*20,m.y1*20,(x,y,c)=>{const X=x/20,Y=y/20;G[c]=m.tn.some(t=>Math.abs((t.ax==='x'?Y:X)-t.at)<t.hw-.25)?0:1});
 for(const q of r.gates)each(q[0]+6,q[1]+6,q[2]-6,q[3]-6,(x,y,c)=>{G[c]=0});
 for(const q of r.block)each(q[0],q[1],q[2],q[3],(x,y,c)=>{G[c]=1});
 for(const d of r.decks)if(d.pier)each(d.x0*20+8,d.y0*20,d.x1*20-8,d.y1*20-8,(x,y,c)=>{G[c]=0});
 for(const [x,y] of hsPillars(r))set(x*20,y*20,1)}
// ---------- kaupunginosat ----------
let hsAr='';
const hsArea=(r,x,y)=>r&&r.areas?r.areas.find(a=>x>=a.x0&&x<a.x1&&y>=a.y0&&y<a.y1)||null:null;
// ---------- uusien paikkojen toiminnot (lisätään KP_ACT:iin, kun kaupunki.js on latautunut) ----------
const HS_PLACE={
 citykaytava:()=>['🏬 '+LL('Citykäytävä','City arcade'),LL('Pitkä käytävä halki korttelin: suutari, kello- ja avainliike, kampaamo, levylaari ja kahvio. Kaiuttimista soi hissimusiikkia, jonka bassolinja on epäilyttävän hyvä.','A long passage through the block: a cobbler, a clock and key shop, a hairdresser, a crate of records and a café. The speakers play lift music with a suspiciously good bassline.')],
 linkkitorni:()=>['📡 '+LL('Linkkitorni','Link tower'),LL('Pasilan korkein torni kohisee tuulessa. Jos kännykän nostaa ylös, kuulee viisi radiokanavaa ja yhden oravan.','The tallest tower in Pasila hums in the wind. Hold your phone up and you hear five radio stations and one squirrel.')],
 stadion:()=>['🏟️ '+LL('Stadion','Olympic Stadium'),LL('Valkoinen torni kohoaa puiden yli. Portti on kiinni, mutta aidan takaa kuuluu, miten joku testaa kaikua: "Yksi, kaksi, saundi."','The white tower rises above the trees. The gate is closed, but behind the fence someone is testing the echo: "One, two, saundi."')],
 kappeli:()=>['🕊️ '+LL('Hiljaisuuden kappeli','Chapel of silence'),LL('Puinen kulho kaupungin keskellä. Sisällä on niin hiljaista, että kuulet omat korvasi. Ne soivat C-mollissa.','A wooden bowl in the middle of the city. It is so quiet inside that you hear your own ears. They ring in C minor.')],
 uspenski:()=>['⛪ '+LL('Punatiilinen katedraali','Red-brick cathedral'),LL('Kultaiset kupolit loistavat kallion laella. Täältä näkee koko sataman, ja lokit näkevät sinut.','Golden domes shine on top of the rock. You can see the whole harbour from here, and the gulls can see you.')],
 maailmanpyora:()=>['🎡 '+LL('Maailmanpyörä','Ferris wheel'),LL('Yhdessä vaunussa on sauna. Kukaan ei ihmettele sitä. Pyörä kääntyy hitaasti kuin levylautanen 33 kierroksen nopeudella.','One of the cabins is a sauna. Nobody finds this odd. The wheel turns slowly, like a turntable at 33.')],
 tahtitorni:()=>['🔭 '+LL('Tähtitorni','Observatory'),LL('Kolme tornia katsoo taivaalle. Vartija sanoo, että kirkkaana yönä kaukoputkella näkee Käkiahon nuotion. Vartija ei hymyile.','Three towers look at the sky. The guard says that on a clear night the telescope shows the campfire at Käkiaho. The guard is not smiling.')],
 voimala:()=>['🏭 '+LL('Voimalan piiput','Power plant chimneys'),LL('Piiput puhisevat tasaista huminaa. Joku on laskenut, että se on täsmälleen 145 iskua minuutissa.','The chimneys breathe a steady hum. Someone has worked out that it is exactly 145 beats per minute.')],
 laavu:()=>['🏕️ '+LL('Nuuksion laavu','Nuuksio lean-to'),LL('Nuotio rätisee, ja joku paistaa makkaraa kaupungin laidalla. Täällä tuoksuu melkein kuin Käkiahossa.','The fire crackles and someone is grilling sausages at the edge of the city. It smells almost like Käkiaho here.')],
 uimakoppi:()=>['🏖️ '+LL('Hietaranta','Hietaranta beach')/*nimi*/,LL('Pukukoppien ovissa on numeroita, joissa ei ole mitään järkeä. Kyltin mukaan vesi on 17-asteista. Kyltti valehtelee.','The numbers on the changing room doors make no sense. The sign says the water is 17 degrees. The sign is lying.')]};
function hsActs(){Object.assign(KP_ACT,{
 paikka:b=>{if(b.id==='kirjasto')return kpWeekly('kirjasto','📚 '+LL('Keskustakirjasto','Central library'),LL('Aaltoileva puutalo täynnä kirjoja, 3D-tulostimia ja kaksi studiota. Joku tulostaa parhaillaan sientä.','A wavy wooden building full of books, 3D printers and two studios. Someone is printing a mushroom right now.'),LL('Lue hetki','Read for a while'),'insp',4);
  if(b.id==='rantakahvila')return kpWeekly('kahvio','☕ '+LL('Rantakahvila','Seaside café'),LL('Ikkunasta näkyy koko lahti. Pullat ovat pannun kokoisia, ja lokki odottaa ulkona vuoroaan.','The window shows the whole bay. The buns are the size of a pan, and a gull waits outside for its turn.'),LL('Kahvi ja korvapuusti (5 €)','Coffee and a cinnamon bun (€5)'),'energy',5,5);
  const p=HS_PLACE[b.id];if(p){const q=p();if(q[2])kpWeekly('kahvio',q[0],q[1],LL('Kahvi ja korvapuusti (5 €)','Coffee and a cinnamon bun (€5)'),'energy',5,5);else kpFlavor(q[0],q[1])}},
 passikuva:()=>kpFlavor('📸 '+LL('Passikuva-automaatti','Photo booth'),LL('Neljä kuvaa: yhdessä silmät kiinni, toisessa vain hattu, kolmannessa joku toinen, neljännessä täydellinen levynkansi.','Four pictures: one with your eyes shut, one with only your hat, one of somebody else, and the fourth is a perfect record cover.')),
 kaytavakahvio:()=>kpWeekly('kahvio','☕ '+LL('Käytävän kahvio','Arcade café'),LL('Kahvio on ollut käytävän mutkassa vuodesta 1974. Hinnat ovat nousseet, tuolit eivät.','The café has stood in the arcade since 1974. The prices have gone up, the chairs have not.'),LL('Kahvi ja korvapuusti (5 €)','Coffee and a cinnamon bun (€5)'),'energy',5,5)})}
function hsTick(r){const a=hsArea(r,kpPl.x,kpPl.y),n=a?a.n:'';if(n&&n!==hsAr){if(hsAr&&kpToastT<=.4)kpToast('📍 '+n);hsAr=n}}
