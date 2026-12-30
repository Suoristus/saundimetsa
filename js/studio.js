// ================= studio.js: biisistudio (sekvensseri, sovitus, soundit, pisteytys) + äänimoottori =================
const LEAD_S=[0,1,4,5,7,8,10,12],BASS_S=[0,1,5,7];
// ---------- Avautumisehdot: {synth,mon,fx} = kalustotaso, tr = julkaistujen biisien määrä ----------
// Erikoisavaukset (q.sp): 'dm' vanha rumpukone, 'muuk' Muuk 313, 'col:<kaveri>' yhteistyöistunto. Numerot 9/99 estävät muiden moduulien (kalja) ohituksen.
// 'ehon' = EHON-kaikupaketti (basson oma kaiku). Nimet eivät paljasta lukittuja paikkoja.
const stMk=t=>t+(kpAuki()?LL(' (Stadin musakauppa)',' (the music shop in Stadi)'):LL(' (tulossa myöhemmin)',' (coming later)')); // K82-laitteet: kauppa on Stadissa
const ST_SPN={dm:LL('Vanha rumpukone','Old drum machine'),muuk:LL('Muuk 313 (shamaanimatka O.L.I.O.:n kanssa)','Muuk 313 (shaman trip with O.L.I.O.)') /* näkyy vain kun stIaOn(), ks. stReq */,ehon:LL('EHON-kaikupaketti','EHON echo pack'),rec:LL('Kenttä-äänitys (äänitä jotain kartalla)','A field recording (record something on the map)'),kangas:LL('Kangastus (aavikon kerjäläinen)','The Mirage (the desert beggar)'),
 // K82: Stadin musakaupan laitteet (js/laitteet.js), ostot kentässä S.stg
 seq:stMk(LL('Jonottaja 16','Queuemaster 16')),seq2:stMk(LL('Jonottajan jatkokortti','Queuemaster expansion card')),mem:stMk(LL('Muistipala','Memory Morsel')),
 hyd:stMk(LL('Nelipää-suodin','Four-Headed Filter')),pump:stMk(LL('Pumppu','The Pump')),arp:stMk(LL('Arppikone','Arp Machine'))};
const ST_STG=['seq','seq2','mem','hyd','pump','arp'];
const stIaOn=()=>{try{return typeof iaUnlocked==='function'&&!!iaUnlocked()}catch(e){return false}}; // Intia-viittaukset näytetään vasta kun Intia on avattu
const stSpq=k=>({sp:k,synth:9,mon:9,fx:9,tr:99});
let stCollab=null,stSubMode=false,stSubRow='snare';
function stSpOk(k){const s=typeof S==='object'&&S?S:{};
 if(k==='dm')return!!(s.ia&&s.ia.dm);if(k==='muuk')return!!(s.ia&&s.ia.muuk);if(k==='ehon')return!!(s.tk&&s.tk.ehon);if(k==='kangas')return!!(s.ul&&s.ul.bg&&s.ul.bg.st===1);
 if(ST_STG.indexOf(k)>=0)return!!(s.stg&&s.stg[k]);
 if(k==='rec')return stRecList().length>0;
 if(/^col:/.test(k))return!!(stCollab&&stCollab.who===k.slice(4));return false}
// kenttä-äänitykset (world.js: S.wo.rec = [id,…]) suojatusti
function stRecList(){try{const a=typeof S==='object'&&S&&S.wo&&S.wo.rec;return Array.isArray(a)?a.filter(x=>typeof x==='string'&&ST_SMP&&ST_SMP[x]):[]}catch(e){return[]}}
function stU(q){return q&&q.as&&S&&S.stAs?true:q&&q.sp?stSpOk(q.sp):stUnl(q)} // sisäiset kutsut: erikoisavaukset (sp) eivät mene kaljan tilapäisavausten läpi
function stUnl(q){if(!q)return true;if(q.sp)return stSpOk(q.sp);const s=typeof S==='object'&&S?S:{},g=s.gear||{},n=(s.tracks||[]).length;
 return(!q.synth||(g.synth|0)>=q.synth)&&(!q.mon||(g.mon|0)>=q.mon)&&(!q.fx||(g.fx|0)>=q.fx)&&(!q.tr||n>=q.tr)}
// O.L.I.O.- ja Muuk 313 -viittaukset piiloon ennen Intian avautumista (soundi tunnistetaan vaatimuksesta)
const stIaHid=q=>!!(q&&((q.sp==='muuk'||q.sp==='col:olio')&&!stIaOn()||q.sp==='kangas'&&!stSpOk('kangas'))); // Kangastus piilossa kunnes kerjäläinen on kohdattu
function stReq(q){if(!q)return'';if(stIaHid(q))return LL('erikoislaite','special gear');if(q.sp)return/^col:/.test(q.sp)?LL('Kollabo: ','Collab: ')+((typeof ST_COLLAB==='object'&&ST_COLLAB[q.sp.slice(4)]||{}).n||LL('vieras','guest')):ST_SPN[q.sp]||LL('erikoisavaus','special unlock');const lv=n=>typeof GEARLV!=='undefined'&&GEARLV[n]?LL('”','”')+GEARLV[n]+LL('”','”'):LL('taso ','level ')+n,a=[];
 if(q.synth)a.push(LL('Syntikka ','Synth ')+lv(q.synth));if(q.mon)a.push(LL('Monitorit ','Monitors ')+lv(q.mon));if(q.fx)a.push(LL('Efektilaatikko ','Effects box ')+lv(q.fx));
 if(q.tr)a.push(q.tr===1?LL('1 julkaistu biisi','1 released track'):q.tr+LL(' julkaistua biisiä',' released tracks'));return a.join(' + ')}
// ---------- Raitaryhmät ja rivit ----------
const ST_GRP=[
 {id:'lead',n:LL('Liidi','Lead')},{id:'acid',n:LL('Happolinja','Acid line'),req:{synth:1}},{id:'pad',n:LL('Padi & drone','Pad & drone'),req:{synth:2}},{id:'bass',n:LL('Basso','Bass')},
 {id:'fx',n:LL('Tehosteet','FX'),req:{fx:1}},{id:'perc',n:LL('Perkussiot','Percussion'),req:{tr:1}},{id:'drums',n:LL('Rummut','Drums')},{id:'mix',n:LL('Aksentti','Accent'),req:{mon:1}}];
const ST_BD=[0,1,3,4,-1,-2],ST_AD=[0,1,2,4,7],ST_PD=[[-7,-3],[0,2,4],[1,3,5]],ST_PFX={lead:'l',bass:'b',acid:'a'};
const ROWS=[];
for(let i=7;i>=0;i--)ROWS.push({id:'l'+i,name:LL('Liidi ','Lead ')+(i+1),type:'lead',sec:'lead',semi:LEAD_S[i],n:i});
ROWS.push({id:'lsu',name:LL('Pitkä ⏤','Long ⏤'),type:'slide',sec:'lead',cls:'lng'}); // pitkä nuotti: merkitty liidinuotti kestää n. 2,5-kertaisesti
ROWS.push({id:'asl',name:LL('Liuku ⤴','Slide ⤴'),type:'slide',sec:'acid'});
for(let i=4;i>=0;i--)ROWS.push({id:'a'+i,name:LL('Happo ','Acid ')+(i+1),type:'acid',sec:'acid',semi:[0,1,4,7,12][i],n:i});
ROWS.push({id:'pd2',name:LL('Jännite','Tension'),type:'pad',sec:'pad',n:2,req:{synth:3}},{id:'pd1',name:LL('Sointu','Chord'),type:'pad',sec:'pad',n:1},{id:'pd0',name:LL('Drone','Drone'),type:'pad',sec:'pad',n:0});
ROWS.push({id:'bsl',name:LL('Liuku ⤵','Slide ⤵'),type:'slide',sec:'bass'});
for(let i=3;i>=0;i--)ROWS.push({id:'b'+i,name:LL('Basso ','Bass ')+(i+1),type:'bass',sec:'bass',semi:BASS_S[i],n:i});
ROWS.push({id:'bl1',name:LL('Basso ↓1','Bass ↓1'),type:'bass',sec:'bass',n:4},{id:'bl2',name:LL('Basso ↓2','Bass ↓2'),type:'bass',sec:'bass',n:5});
const ST_BR=['b0','b1','b2','b3','bl1','bl2'];
ROWS.push({id:'rise',name:LL('Nousu','Riser'),type:'fx',sec:'fx',vo:'rise'},{id:'vox',name:LL('Höpinä','Babble'),type:'fx',sec:'fx',vo:'vox',req:{fx:3}},{id:'laugh',name:LL('Nauru','Laughter'),type:'fx',sec:'fx',vo:'laugh',req:{fx:2}},
 {id:'mosq',name:LL('Hyttynen','Mosquito'),type:'fx',sec:'fx',vo:'mosq',req:{fx:2}},{id:'bird',name:LL('Lintu','Bird'),type:'fx',sec:'fx',vo:'bird'},{id:'zap',name:LL('Zäp','Zap'),type:'fx',sec:'fx',vo:'zap'},
 {id:'glit',name:LL('Pätkä (härö)','Stutter (weird)'),type:'fx',sec:'fx',vo:'glit',req:stSpq('col:riekko')},
 {id:'cuk',name:LL('Käki','Cuckoo'),type:'fx',sec:'fx',vo:'cuk',req:{fx:1,tr:1}},
 {id:'smp',name:LL('Sämple (äänitys)','Sample (recording)'),type:'fx',sec:'fx',vo:'smp',req:stSpq('rec')}, // kierros 13: oma kenttä-äänitys (ST.smp)
 {id:'cow',name:LL('Lehmänkello','Cowbell'),type:'perc',sec:'perc',vo:'cow',req:{tr:2}},{id:'shk',name:LL('Ravistin','Shaker'),type:'perc',sec:'perc',vo:'shk'},
 {id:'wood',name:LL('Puuklonks','Wood block'),type:'perc',sec:'perc',vo:'wood',req:{tr:3}},
 {id:'tomh',name:LL('Tomi ylä','Tom high'),type:'perc',sec:'perc',vo:'tom',n:1},{id:'toml',name:LL('Tomi ala','Tom low'),type:'perc',sec:'perc',vo:'tom',n:0});
ROWS.push({id:'ohat',name:LL('Välihaitsu','Open hat'),type:'ohat',sec:'drums'},{id:'hat',name:LL('Haitsu','Hi-hat'),type:'hat',sec:'drums'},
 {id:'clap',name:LL('Kläppi','Clap'),type:'clap',sec:'drums'},{id:'snare',name:'Snare',type:'snare',sec:'drums'},{id:'kick',name:LL('Potku','Kick'),type:'kick',sec:'drums'});
ROWS.push({id:'acc',name:LL('Aksentti','Accent'),type:'acc',sec:'mix'});
const ST_ROW={},ST_MG={},ST_BASE=[],ST_SNDR=[],ST_FXR=['rise','vox','laugh','mosq','bird','zap','glit','cuk','smp'],ST_DRR=['kick','snare','clap','hat','ohat'];
ROWS.forEach(r=>{ST_ROW[r.id]=r;ST_MG[r.id]=r.id==='kick'?'kick':r.sec;if(r.type!=='slide'&&r.id!=='acc')ST_SNDR.push(r.id);if(/^(lead|bass|drums)$/.test(r.sec))ST_BASE.push(r.id)});
// ---------- Asteikot, sävellajit, osat, tunnelmat ----------
const ST_SC={
 frd:{n:LL('Fryyginen dominantti','Phrygian dominant'),s:[0,1,4,5,7,8,10]},pen:{n:LL('Mollipentatoninen','Minor pentatonic'),s:[0,3,5,7,10]},
 hm:{n:LL('Harmoninen molli','Harmonic minor'),s:[0,2,3,5,7,8,11],req:{tr:1}},fry:{n:LL('Fryyginen','Phrygian'),s:[0,1,3,5,7,8,10],req:{tr:2}},
 mol:{n:LL('Luonnollinen molli','Natural minor'),s:[0,2,3,5,7,8,10],req:{tr:3}},dor:{n:LL('Doorinen','Dorian'),s:[0,2,3,5,7,9,10],req:{tr:4}},
 hum:{n:LL('Humppaduuri','Humppa major'),s:[0,2,4,5,7,9,11],req:{tr:5}},arab:{n:LL('Arabialainen (kaksoisharmoninen)','Arabic (double harmonic)'),s:[0,1,4,5,7,8,11],req:{tr:7,as:1}}, // K108: arabialainen ja unkarilainen avautuvat muiden tapaan julkaisuista
 hung:{n:LL('Unkarilainen molliasteikko','Hungarian minor scale'),s:[0,2,3,6,7,8,11],req:{tr:8,as:1}},koko:{n:LL('Kokosävel (leijuva)','Whole tone (floating)'),s:[0,2,4,6,8,10],req:{tr:6}},
 blues:{n:LL('Blues','Blues'),s:[0,3,5,6,7,10],req:{tr:3}}};
// K108: yksi rivi siitä, miltä asteikko tuntuu (näkyy valinnan alla)
const ST_SCD={frd:LL('Itämainen ja tumma, psytrancen perusväri.','Eastern and dark, the basic colour of psytrance.'),pen:LL('Viisi ääntä, jotka sopivat aina yhteen. Helpoin alku.','Five notes that always fit together. The easiest start.'),
 hm:LL('Haikea molli, jonka viimeinen ääni kiskoo kotiin.','A wistful minor whose last note pulls you home.'),fry:LL('Synkkä ja painava: toinen ääni hiertää pohjanuottia vasten.','Dark and heavy: the second note grinds against the root.'),
 mol:LL('Tuttu, kaihoisa molli.','The familiar, longing minor.'),dor:LL('Molli, johon paistaa vähän valoa.','A minor with a little light shining in.'),hum:LL('Iloinen duuri kuin lavatansseissa.','A cheerful major, like a summer dance pavilion.'),
 arab:LL('Kaksi isoa hyppyä ja paljon jännitettä.','Two big leaps and plenty of tension.'),hung:LL('Dramaattinen molli, jossa yksi ääni on aina vähän vinossa.','A dramatic minor with one note always slightly askew.'),
 koko:LL('Kuusi ääntä yhtä kaukana toisistaan: leijuu, eikä koti tunnu missään.','Six evenly spaced notes: it floats, and nowhere feels like home.'),
 blues:LL('Viisi varmaa ääntä ja yksi sininen nuotti, joka tuo mukaan svengin ja murheen.','Five safe notes and one blue note that brings in the swing and the sorrow.')};
const ST_KEYS=['E','F','F#','G','G#','A','A#',LL('H','B'),'C','C#','D','D#']; // suomalainen H = englantilainen B
const ST_SECT={
 drop:{n:LL('Droppi','Drop'),d:LL('kaikki soi','everything plays'),off:{}},
 intro:{n:LL('Intro','Intro'),d:LL('ei bassoa, liidiä eikä happoa','no bass, lead or acid'),off:{bass:1,lead:1,acid:1}},
 break:{n:LL('Väliosa','Breakdown'),d:LL('ei potkua, bassoa, rumpuja eikä perkussioita','no kick, bass, drums or percussion'),off:{kick:1,bass:1,drums:1,perc:1}},
 build:{n:LL('Nousu','Riser'),d:LL('ei potkua eikä bassoa','no kick or bass'),off:{kick:1,bass:1},req:{tr:1}},
 mini:{n:LL('Riisuttu','Stripped'),d:LL('vain rummut, basso ja tehosteet','only drums, bass and FX'),off:{lead:1,acid:1,pad:1},req:{tr:2}},
 outro:{n:LL('Outro','Outro'),d:LL('ei liidiä, happoa eikä perkussioita','no lead, acid or percussion'),off:{lead:1,acid:1,perc:1},req:{tr:2}}};
// K106: pelaaja valitsee itse, mitkä kanavat osassa soivat. a.x = suljetut kanavat (esim. ['kick','bass']); ilman sitä pätee valmis osatyyppi a.t (vanhat biisit ja ehdotukset).
// a.t päätellään suljetuista kanavista pisteytystä varten; pelaaja ei näe osatyyppien nimiä.
const ST_KAN=['kick','drums','bass','lead','acid','pad','fx','perc'],ST_KANN={kick:LL('Potku','Kick'),drums:LL('Rummut','Drums'),bass:LL('Basso','Bass'),lead:LL('Liidi','Lead'),acid:LL('Happo','Acid'),pad:LL('Padi','Pad'),fx:LL('Tehosteet','FX'),perc:LL('Perkussiot','Percussion')},stOffC={};
function stOff(a){const x=a&&a.x;if(!Array.isArray(x))return(ST_SECT[a&&a.t]||ST_SECT.drop).off;const k=x.join();return stOffC[k]||(stOffC[k]=Object.fromEntries(x.map(c=>[c,1])))}
function stTyyppi(o){const k=ST_KAN.filter(c=>o[c]).join();for(const t in ST_SECT)if(ST_KAN.filter(c=>ST_SECT[t].off[c]).join()===k)return t;return o.kick?(o.drums?'break':'build'):o.bass?'intro':o.lead?'mini':'drop'}
const ST_SECK={drop:LL('Kaikki soi','Everything plays'),intro:LL('Ilman bassoa','Without bass'),break:LL('Ilman potkua ja rumpuja','Without kick and drums'),build:LL('Ilman potkua','Without kick'),mini:LL('Ilman liidiä','Without lead'),outro:LL('Ilman liidiä ja perkussioita','Without lead and percussion')};
const stSoiP=(p,c,b)=>ROWS.some(r=>{const a=ST_MG[r.id]===c&&r.type!=='slide'&&r.id!=='acc'&&p[r.id];if(!a)return false;for(let i=b*16;i<b*16+16;i++)if(a[i]||p.sh&&p.sh[r.id]&&p.sh[r.id][i]&7)return true;return false});
// stTyypit: osien luonne pisteytykseen ja vinkkeihin sen mukaan, mikä oikeasti soi (myös tahti, josta kanavan nuotit puuttuvat, mutta kanava soi muualla biisissä)
function stTyypit(p,A){const m={},on=(c,b)=>{const k=c+b;return m[k]===undefined?(m[k]=stSoiP(p,c,b)):m[k]},L=A.map(a=>{const o=stOff(a);return ST_KAN.filter(c=>!o[c]&&on(c,a.b))}),K=ST_KAN.filter(c=>L.some(x=>x.indexOf(c)>=0));
 return A.map((a,i)=>{if(a.t!=='drop')return a.t;const o={};K.forEach(c=>{if(L[i].indexOf(c)<0)o[c]=1});if(o.lead&&L[i].indexOf('acid')>=0)delete o.lead;return stTyyppi(o)})}
const stOsaKop=a=>Object.assign({b:a.b,t:a.t},Array.isArray(a.x)?{x:a.x.slice()}:{}),stOsaAvain=a=>a.b+a.t+(a.x?a.x.join():'');
const ST_PATREQ=[null,null,{tr:1},{tr:2},stSpq('mem'),stSpq('mem'),stSpq('mem'),stSpq('mem')],ST_AB='ABCDEFGH';
// K82: tahtien määrä 4 (A–D) tai 8 (A–H, Muistipala). Kahdeksan tahdin biisi pysyy sellaisena, vaikka laitetta ei olisi (kaverin koodi).
const stNB=st=>{const k=st&&st.p&&st.p.kick;return(Array.isArray(k)&&k.length>64)||stSpOk('mem')?8:4},stBL=()=>stNB(ST)>4?[0,1,2,3,4,5,6,7]:[0,1,2,3];
const ST_DED={mohi:LL('Mullet Mohikaanille','Mullet Mohikaani'),liekki:LL('Liekki Latelle','Liekki Late')};
// ---------- Yhteistyö: ST_COLLAB[kaveri] = {n nimi, qb laatubonus julkaistessa, qp kommentit tapahtumittain}; avaukset req:{sp:'col:<kaveri>'} ----------
const ST_COLLAB={riekko:{n:'RRRiekko',full:'Jacob "RRRiekko" Riekko',qb:6,
 qp:{hi:[LL('Moro! Älä sit ala tekemään mitään järkevää, se on systeemin juoni.','Hey! Do not start doing anything sensible now, that is the system\'s plot.'),LL('Studio on anarkia, jossa on pistorasia. Aloitetaan.','A studio is anarchy with a power socket. Let\'s begin.'),LL('Mä toin härön mukanani. Sitä ei saa kaupasta.','I brought the weirdness with me. You cannot buy it in a shop.')],
  snd:[LL('Sirkkelikuoro! Tuo kuulostaa metsältä, joka on päättänyt ottaa kantaa.','Circular saw choir! That sounds like a forest that has decided to take a stand.'),LL('Joo, ihan vinksallaan. Älä korjaa sitä.','Yeah, totally wonky. Do not fix it.')],norm:[LL('Aika siistiä. Siistiä? Mä oksennan vähän.','Pretty tidy. Tidy? I am gonna puke a little.'),LL('Perussoundi, hmm. Ihan hyvä pohja, jonka voi rikkoa.','Basic sound, hmm. A decent base to break.')],
  glit:[LL('Pätkä! Juuri noin, rytmi kompastuu omaan jalkaansa.','Stutter! Just like that, the rhythm trips over its own foot.'),LL('Tuo pätkii kivasti. Anna sen pätkiä lisää.','That stutters nicely. Let it stutter some more.')],odd:[LL('Härörytmi päälle. Nyt jalka ei tiedä, minne se on menossa – täydellistä.','Weird rhythm on. Now the foot does not know where it is going – perfect.'),LL('Kolme, kolme, kolme, kaksi, kaksi. Ei kukaan laske, kaikki tuntee.','Three, three, three, two, two. Nobody counts, everybody feels.')],
  tempo:[LL('Tempo karkaa omille teilleen, mä tykkään.','The tempo is running off on its own, I like it.'),LL('Hitaampaa tai nopeampaa, kunhan ei sitä keskimmäistä.','Slower or faster, just not that one in the middle.')],good:[LL('Hei, tästä tulee oikeasti hyvä. Epäilyttävää.','Hey, this is actually getting good. Suspicious.'),LL('Tää toimii. Mä en ymmärrä miksi, ja se on parasta.','This works. I do not understand why, and that is the best part.')],bad:[LL('Tää on vielä vähän puuroa. Hyvä puuro, mutta puuroa.','This is still a bit of a mush. Good mush, but mush.'),LL('Lisää reikiä. Kuuntele, mitä jätät pois.','More holes. Listen to what you leave out.')]}}};
function stQuip(k){if(!stCollab)return;const C=ST_COLLAB[stCollab.who],a=C&&C.qp&&C.qp[k];if(!a||!a.length)return;
 let q=rnd(a);if(a.length>1&&q===stCollab.q)q=a[(a.indexOf(q)+1)%a.length];stCollab.q=q;
 try{const e=$('stcq');if(e)e.textContent=q}catch(e){}}
// suodinpyyhkäisyt (tahtikohtainen cutoff-kulku liidille ja hapolle): kerroin askeleelle 0–15
const ST_SWP={off:{n:LL('Ei pyyhkäisyä','No sweep')},up:{n:LL('Nousu ↗','Rise ↗')},dn:{n:LL('Lasku ↘','Fall ↘')},arc:{n:LL('Kaari ⌒','Arc ⌒')},wob:{n:LL('Aaltoilu ∿','Wave ∿')}};
function stSwpV(sh,s){s=((s|0)%16+16)%16;
 return sh==='up'?.4+1.3*s/15:sh==='dn'?1.7-1.3*s/15:sh==='arc'?.4+1.3*Math.sin(Math.PI*s/15):sh==='wob'?1+.6*Math.sin(s*Math.PI/4):1}
// K82: c.sv = {lead,acid,bass,pad: [muoto tahdeittain]} = jokaisella äänellä oma pyyhkäisy (Nelipää-suodin). Ilman sitä liidi ja happo seuraavat yhteistä swp:tä.
const ST_SVG=['lead','acid','bass','pad'];
function stSvNorm(v,n){if(!v||typeof v!=='object'||Array.isArray(v))return null;const o={};ST_SVG.forEach(g=>{const a=Array.isArray(v[g])?v[g]:[];o[g]=Array.from({length:n},(_,i)=>typeof a[i]==='string'&&ST_SWP[a[i]]?a[i]:'off')});return o}
function stSwpOf(c,i,g){if(g){const v=c&&c.sv&&typeof c.sv==='object'?c.sv:null;if(v){const s=Array.isArray(v[g])?v[g][Math.floor(i/16)]:'off';return ST_SWP[s]?s:'off'}if(g==='bass'||g==='pad')return'off'}
 const a=c&&c.swp;if(!Array.isArray(a))return'off';const s=a[Math.floor(i/16)];return ST_SWP[s]?s:'off'}
// ---------- Suodinautomaatio (Muuk 313) ja EHON-bassokaiku ----------
// p.fc.b[tahti] / p.fc.d[tahti]: 16 arvoa 0–1 (basson / rumpujen lowpass-väylä) tai null = ei automaatiota. Julkaistussa biisissä indeksi on sovituspaikka.
// p.bd = {on 0/1, iv askelta (1,2,3,4,6 = 1/16…3/8), fb palaute 0–0.7, mix 0–1}: basson kaiku, joka kuulee vain ylipäästetyn (~200 Hz) basson.
const ST_FCW={b:LL('Basso','Bass'),d:LL('Rummut','Drums')},ST_BDIV=[{s:1,n:'1/16'},{s:2,n:'1/8'},{s:3,n:LL('3/16 (pisteellinen 1/8)','3/16 (dotted 1/8)')},{s:4,n:'1/4'},{s:6,n:'3/8'}];
const ST_FCSH={up:{n:LL('Nouseva','Rising'),f:x=>.06+.88*x},dn:{n:LL('Laskeva','Falling'),f:x=>.94-.88*x},wave:{n:LL('Aalto','Wave'),f:x=>.5+.42*Math.sin(x*2*Math.PI)}};
const stC01=v=>v>0?(v<1?v:1):0;
const stFcOk=a=>Array.isArray(a)&&a.length===16&&a.every(v=>typeof v==='number'&&v>=0&&v<=1);
function stFcArr(a){if(!a||typeof a!=='object'||!(a.length>=16))return null;const o=[];for(let i=0;i<16;i++){const v=a[i]==null?NaN:+a[i];o.push(isFinite(v)?Math.round(stC01(v)*1000)/1000:.5)}return o}
function stFcNorm(f,n){f=f&&typeof f==='object'&&!Array.isArray(f)?f:{};
 ['b','d'].forEach(w=>{const a=Array.isArray(f[w])?f[w]:(f[w]=[]);for(let i=0;i<n;i++){const x=a[i];a[i]=stFcOk(x)?x:stFcArr(x)}a.length=n});return f}
function stBdNorm(b){b=b&&typeof b==='object'?b:{};const num=(v,d,lo,hi)=>{v=v==null||v===''?NaN:+v;return isFinite(v)?Math.round(Math.max(lo,Math.min(hi,v))*100)/100:d},
  iv=b.iv==null||!isFinite(+b.iv)?3:ST_BDIV.reduce((m,x)=>Math.abs(x.s-b.iv)<Math.abs(m-b.iv)?x.s:m,3);
 return{on:b.on?1:0,iv,fb:num(b.fb,.35,0,.7),mix:num(b.mix,.3,0,1)}}
const stFcGet=(w,bar,p)=>{p=p||ST.p;const f=p&&p.fc,a=f&&f[w]&&f[w][bar];return stFcOk(a)?a:null};
// edellinen tahti: sovituksessa edellinen osa (ensimmäinen esiintymä, joka ei ole alussa), muuten tahti vasemmalla
function stFcPrevBar(bar){const A=ST.arr||[],k=A.findIndex((a,i)=>i>0&&a.b===bar);return k>0?A[k-1].b:bar>0?bar-1:-1}
function stFcPrevArr(w,bar){const pb=stFcPrevBar(bar);let a=pb>=0?stFcGet(w,pb):null;if(!a&&bar>0&&pb!==bar-1)a=stFcGet(w,bar-1);return a}
const stFcLast=(w,bar)=>{const a=stFcPrevArr(w,bar);return a?a[15]:null};
// Jatka edellisestä: puhdas funktio. prev = edellisen tahdin käyrä, cur = nykyinen käyrä tai null. Nykyinen siirretään alkamaan edellisen lopusta; tyhjä jatkuu edellisen kulmalla.
function stFcContinue(prev,cur){const p=stFcOk(prev)?prev:null,v0=p?p[15]:.5,o=[];
 if(stFcOk(cur)){const sh=v0-cur[0];for(let i=0;i<16;i++)o.push(Math.round(stC01(cur[i]+sh)*1000)/1000);return o}
 let sl=p?(p[15]-p[11])/4:0;if(Math.abs(sl)<.01)sl=v0<.5?.035:-.035;
 for(let i=0;i<16;i++)o.push(Math.round(stC01(v0+sl*(i+1))*1000)/1000);return o}
// Soitto: väylän lowpass-taajuus käyrän arvosta
const stFcF={b:v=>140*Math.pow(2,v*6.8),d:v=>200*Math.pow(2,v*6.3)};
function stFcVal(p,w,i){const f=p&&p.fc,a=f&&f[w]&&f[w][Math.floor(i/16)];if(!Array.isArray(a))return null;const v=a[((i%16)+16)%16]==null?NaN:+a[((i%16)+16)%16];return isFinite(v)?stC01(v):null}
function stBdRead(c){const b=c&&c.p&&c.p.bd;if(!b||typeof b!=='object'||!b.on)return null;if(c===ST&&!stSpOk('ehon'))return null;return stBdNorm(b)}
// ---------- Emäs Akasha (K14): Jörön mallintama laajennettu kaiku ----------
// p.ak = {on 0/1, iv askelta (1, 1.33, 2, 2.67, 3, 4, 6, 8 = 1/16, 1/8T, 1/8, 1/4T, 3/16, 1/4, 3/8, 1/2), fb palaute 0–0.85, hp ylipäästö 20–1000 Hz, lp alipäästö 1–16 kHz, w leveys 0–1, mod 0–1, mix 0–1,
//   snd:{rivi:0–1} rivikohtaiset lähetykset (vain nollasta poikkeavat), sec:{osa:{on 0/1, mix 0–1.5, fb 0–1.2}} sektiokohtaiset kertoimet}.
// Julkaistussa biisissä sec korvautuu listalla sl (sovituspaikka → {on,mix,fb}). Palaute on aina rajattu ≤ 0,85 ja suodattimet ovat silmukassa.
const ST_AKIV=[{s:1,n:'1/16'},{s:1.33,n:'1/8T',m:4/3},{s:2,n:'1/8'},{s:2.67,n:'1/4T',m:8/3},{s:3,n:'3/16'},{s:4,n:'1/4'},{s:6,n:'3/8'},{s:8,n:'1/2'}],ST_AKMAXFB=.85;
function stAkOk(){try{return!!(typeof jrVstReady==='function'?jrVstReady():!!(S&&S.jr&&S.jr.vst>=3))}catch(e){return false}}
const stAkNum=(v,d,lo,hi,r)=>{v=v==null||v===''?NaN:+v;return isFinite(v)?Math.round(Math.max(lo,Math.min(hi,v))*r)/r:d};
function stAkSecN(x){x=x&&typeof x==='object'?x:{};return{on:x.on===0||x.on===false||x.on==='0'?0:1,mix:stAkNum(x.mix,1,0,1.5,100),fb:stAkNum(x.fb,1,0,1.2,100)}}
function stAkNorm(b){b=b&&typeof b==='object'&&!Array.isArray(b)?b:{};
 const iv=b.iv==null||!isFinite(+b.iv)?3:ST_AKIV.reduce((m,x)=>Math.abs(x.s-b.iv)<Math.abs(m-b.iv)?x.s:m,3),
  o={on:+b.on>0?1:0,iv,fb:stAkNum(b.fb,.4,0,ST_AKMAXFB,100),hp:stAkNum(b.hp,180,20,1000,1),lp:stAkNum(b.lp,6000,1000,16000,1),w:stAkNum(b.w,.7,0,1,100),mod:stAkNum(b.mod,.25,0,1,100),mix:stAkNum(b.mix,.3,0,1,100),snd:{},sec:{}};
 const sn=b.snd&&typeof b.snd==='object'&&!Array.isArray(b.snd)?b.snd:{},sc=b.sec&&typeof b.sec==='object'&&!Array.isArray(b.sec)?b.sec:{};
 ST_SNDR.forEach(id=>{const v=sn[id]==null||sn[id]===''?NaN:+sn[id];if(isFinite(v)){const r=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(r>0)o.snd[id]=r}});
 Object.keys(ST_SECT).forEach(t=>{o.sec[t]=stAkSecN(sc[t])});
 if(Array.isArray(b.sl))o.sl=b.sl.slice(0,64).map(stAkSecN);
 return o}
function stAkRead(c){const b=c&&c.p&&c.p.ak;if(!b||typeof b!=='object'||!+b.on)return null;if(c===ST&&!stAkOk())return null;return stAkNorm(b)}
// sektion asetus tälle askeleelle: editorissa koko biisin soitossa sovituspaikan osatyyppi, julkaistussa biisissä paikka-lista sl
function stAkSecAt(a,c,i,m){let s=null;try{if(c===ST){if(m&&m.slot!=null&&ST.arr[m.slot])s=a.sec[ST.arr[m.slot].t]}else if(a.sl)s=a.sl[Math.floor(i/16)]}catch(e){}return s||{on:1,mix:1,fb:1}}
// julkaisua varten: sec → sl (yksi merkintä per sovituspaikka)
function stAkFlat(a,arr,len){const o=Object.assign({},a),n=arr.length;delete o.sec;delete o.sl;o.sl=[];for(let k=0;k<len/16;k++){const s=a.sec[arr[k%n].t]||{on:1,mix:1,fb:1};o.sl.push({on:s.on,mix:s.mix,fb:s.fb})}return o}
const ST_AKG=['lead','acid','pad','bass','fx','perc','drums','kick'],ST_AKGN={lead:LL('Liidit','Leads'),acid:LL('Happo','Acid'),pad:LL('Padit','Pads'),bass:LL('Basso','Bass'),fx:LL('Tehosteet','FX'),perc:LL('Perkussiot','Percussion'),drums:LL('Rummut (ilman potkua)','Drums (no kick)'),kick:LL('Potku','Kick')};
const stAkRowsOf=g=>ST_SNDR.filter(id=>ST_MG[id]===g);
const ST_AKPRE={
 goa:{n:LL('Aamukaste','Morning dew'),d:LL('Leijuva, kirkas ja leveä: pisteellinen kahdeksasosa kiertää liidejä ja happoa, kevyet osat aukeavat.','Floating, bright and wide: a dotted eighth circles the leads and acid, the light sections bloom open.'),
  v:{iv:3,fb:.5,hp:220,lp:6500,w:.85,mod:.35,mix:.35},g:{lead:.6,acid:.5,pad:.2,fx:.5},sec:{intro:{mix:1.2},break:{mix:1.4,fb:1.15},build:{fb:1.15},drop:{mix:.85},outro:{mix:1.3}}},
 kanta:{n:LL('Kantabaarin kellari','Pub cellar'),d:LL('Tumma ja kostea: neljäsosaviive, vaimea yläpää ja kapea kuva. Lyömäsoittimet kaikuvat kellarin seinistä.','Dark and damp: a quarter-note delay, a muffled top end and a narrow image. The percussion rings off the cellar walls.'),
  v:{iv:4,fb:.55,hp:160,lp:2600,w:.4,mod:.15,mix:.4},g:{lead:.35,perc:.5,fx:.4},r:{snare:.3,clap:.3},sec:{break:{mix:1.4},intro:{mix:1.1},drop:{mix:.8}}},
 ukko:{n:LL('Ukko-myrsky','Ukko storm'),d:LL('Triolikaiku, paljon palautetta ja täysi leveys: ukkonen jyrisee. Osat, joissa potku on kiinni, revitään auki.','Triplet echoes, lots of feedback and full width: thunder rolls. Sections without the kick are torn open.'),
  v:{iv:1.33,fb:.72,hp:300,lp:4200,w:1,mod:.6,mix:.45},g:{lead:.7,acid:.6,fx:.8,perc:.4},r:{snare:.35,clap:.35},sec:{break:{mix:1.5,fb:1.1},build:{mix:1.25,fb:1.1},intro:{on:0},drop:{mix:.8}}}};
function stAkDefSnd(){const o={};ST_AKG.forEach(g=>{const v={lead:.5,acid:.4,fx:.4,perc:.25}[g];if(v)stAkRowsOf(g).forEach(id=>{if(stU(ST_ROW[id].req))o[id]=v})});return o}
// pistebonus (maltillinen): kohtuullinen käyttö +1…+1,6, ylilyönti (liikaa märkää/palautetta, basso- tai potkulähetys) −0,5…−1,5
function stAkScore(st,A,used){try{const a=stAkRead(st);if(!a)return{b:0,t:null};const p=stView(st).p;let live=0,low=0;
  for(const id in a.snd){const arr=p[id];if(!arr)continue;let any=false;used.forEach(bb=>{for(let i=0;i<16&&!any;i++)if(arr[bb*16+i])any=true});if(any){live++;if((id==='kick'||ST_MG[id]==='bass')&&a.snd[id]>.25)low++}}
  if(!live)return{b:0,t:LL('Emäs Akasha on päällä, mutta yksikään soiva rivi ei lähetä sille. Nosta jonkin rivin lähetystä.','Emäs Akasha is on, but no sounding row sends to it. Raise the send of a row.')};
  let b=0,t=null;
  if(a.mix>.65||a.fb>.75){b=-1;t=LL('Emäs Akasha: märkää tai palautetta on liikaa – kaiku peittää alleen kaiken.','Emäs Akasha: too much wet or feedback – the echo buries everything.')}
  else if(low){b=-.5;t=LL('Emäs Akasha: basso tai potku lähettää kaiulle – alapää mössöytyy. Pidä ne lähes kuivina.','Emäs Akasha: bass or kick sends to the echo – the low end turns to mush. Keep them almost dry.')}
  else{if(a.mix>=.08&&a.mix<=.55&&a.fb<=.7)b+=1;
   const ty=[...new Set(A.map(x=>x.t))];if(ty.length>=3&&ty.some(k=>{const s=a.sec[k];return s&&(!s.on||s.mix!==1||s.fb!==1)}))b+=.6}
  if(live>7&&a.mix>.45)b-=.5;
  return{b:Math.max(-1.5,Math.min(1.6,b)),t}}catch(e){return{b:0,t:null}}}
const ST_MOOD=['Aamusumu','Yömetsä'/*nimi*/,'Saunailta','Suonsilmä'/*nimi*/,'Avaruusmökki'/*nimi*/,'Juhannusyö'/*nimi*/,'Navettarave']; // tallennettu avain pysyy suomeksi (career.js vertaa)
const ST_MOODEN={'Aamusumu':'Morning mist','Yömetsä'/*nimi*/:'Night forest','Saunailta':'Sauna night','Suonsilmä'/*nimi*/:'Bog eye','Avaruusmökki'/*nimi*/:'Space cabin','Juhannusyö'/*nimi*/:'Midsummer night','Navettarave':'Barn rave'};
const stMoodT=m=>LL(m,ST_MOODEN[m]||m);
function stMaxSlots(){return stSpOk('seq')?stSpOk('seq2')?24:16:4+(stU({tr:1})?2:0)+(stU({tr:3})?2:0)}
function stDeg(sc,d){const s=(ST_SC[sc]||ST_SC.frd).s,n=s.length;return s[((d%n)+n)%n]+12*Math.floor(d/n)}
// ---------- Soundipresetit: wv aaltomuoto, cut suodin, res resonanssi, dec häntä, dly kaiku (0–1) ----------
const ST_SND={
 lead:[
  {n:LL('Perusvinku','Basic wonk'),wv:'sawtooth',cut:.45,res:.35,dec:.5,dly:.25},
  {n:LL('Mökkipilli','Cabin whistle'),wv:'square',cut:.6,res:.2,dec:.35,dly:.2},
  {n:LL('Kiuaskivi','Sauna stone'),wv:'triangle',cut:.55,res:.1,dec:.7,dly:.5,req:{tr:1}},
  {n:LL('Hattivattilaser','Hattifattener laser'),wv:'sawtooth',cut:.8,res:.75,dec:.3,dly:.45,req:{synth:1}},
  {n:LL('Hirvikärpänen','Moose fly'),wv:'square',cut:.7,res:.85,dec:.2,dly:.15,req:{synth:2}},
  {n:LL('Avaruusmummo','Space granny'),wv:'sawtooth',cut:.35,res:.6,dec:.9,dly:.6,req:{synth:2}},
  {n:LL('Kvanttikantele','Quantum kantele'),wv:'triangle',cut:.9,res:.5,dec:.45,dly:.7,req:{synth:3}},
  {n:LL('Sähkösavu','Electric smoke'),wv:'square',cut:.3,res:.9,dec:.75,dly:.35,req:{synth:3}},
  {n:LL('Muuk 313 – Kuiske','Muuk 313 – Whisper'),wv:'sawtooth',cut:.5,res:.7,dec:.6,dly:.4,x:'muuk',req:stSpq('muuk')},
  {n:LL('Sirkkelikuoro (härö)','Circular saw choir (weird)'),wv:'sawtooth',cut:.6,res:.5,dec:.4,dly:.2,x:'sirk',req:stSpq('col:riekko')},
  {n:LL('Kuolinkorahdus (härö)','Death rattle (weird)'),wv:'square',cut:.55,res:.8,dec:.5,dly:.3,x:'kuol',req:stSpq('col:riekko')},
  // kierros 11: uudet soundit lisätään aina loppuun (tallennetut biisit viittaavat indeksiin)
  {n:LL('Munniharppu','Jaw harp'),wv:'sawtooth',cut:.5,res:.6,dec:.4,dly:.2,x:'jaw',req:{tr:2}},
  {n:LL('Kanteleen helmi','Kantele pearl'),wv:'triangle',cut:.7,res:.2,dec:.55,dly:.55,x:'kant',req:{tr:2}},
  {n:LL('Väännetty vesuri','Twisted brush-cutter'),wv:'sawtooth',cut:.65,res:.7,dec:.45,dly:.3,x:'twist',req:{synth:2}},
  {n:LL('Pakkaskello','Frost bell'),wv:'triangle',cut:.85,res:.15,dec:.35,dly:.65,req:{tr:3}},
  {n:LL('Laiturin kitara','Jetty guitar'),wv:'square',cut:.5,res:.4,dec:.3,dly:.35,x:'kant',req:{synth:1,tr:3}},
  // kierros 13: kollabokavereiden allekirjoitussoundit (avautuvat vain yhteistyön ajaksi)
  {n:LL('Mohikaanin stabi (kollabo)','Mohikaani stab (collab)'),wv:'sawtooth',cut:.7,res:.4,dec:.35,dly:.3,x:'mohi',req:stSpq('col:mohi')},
  {n:LL('Liekin hehku (kollabo)','Ember glow (collab)'),wv:'triangle',cut:.5,res:.2,dec:.7,dly:.5,x:'liek',req:stSpq('col:liekki')},
  {n:LL('Porotorvi (kollabo)','Reindeer horn (collab)'),wv:'sawtooth',cut:.45,res:.55,dec:.6,dly:.25,x:'poro',req:stSpq('col:dimmu')},
  {n:LL('Betonikilke (kollabo)','Concrete clang (collab)'),wv:'square',cut:.6,res:.5,dec:.4,dly:.3,x:'betk',req:stSpq('col:pahlav')},
  {n:LL('O.L.I.O.:n kuiske (kollabo)','O.L.I.O. whisper (collab)'),wv:'sine',cut:.55,res:.3,dec:.8,dly:.6,x:'olio',req:stSpq('col:olio')},
  // kierros 21: aavikon kerjäläisen lahja (S.ul.bg.st===1); piilossa kunnes avattu
  {n:LL('Kangastus – Hohde','Mirage – Shimmer'),wv:'sawtooth',cut:.6,res:.35,dec:.7,dly:.55,x:'kangas',req:stSpq('kangas')},
  // kierros 87: Archien soundi (yhteisbiisit bändin perustamisen jälkeen)
  {n:LL('Modeemilaulu (kollabo)','Modem song (collab)'),wv:'sine',cut:.6,res:.35,dec:.45,dly:.35,x:'modem',req:stSpq('col:archie')}],
 bass:[
  {n:LL('Perusjytke','Basic thump'),wv:'sawtooth',cut:.45,res:.3,dec:.5,dly:0},
  {n:LL('Kumisaapas','Rubber boot'),wv:'square',cut:.35,res:.2,dec:.6,dly:0},
  {n:LL('Traktori','Tractor'),wv:'sawtooth',cut:.7,res:.55,dec:.4,dly:0,req:{synth:1}},
  {n:LL('Suonsilmä'/*nimi*/,'Bog eye'),wv:'triangle',cut:.3,res:.1,dec:.85,dly:0,req:{synth:2}},
  {n:LL('Moottorisaha','Chainsaw'),wv:'sawtooth',cut:.9,res:.7,dec:.3,dly:0,req:{synth:3}},
  {n:LL('Muuk 313 – Kurkku','Muuk 313 – Throat'),wv:'sawtooth',cut:.4,res:.6,dec:.7,dly:0,x:'muukb',req:stSpq('muuk')},
  {n:LL('Didgeridoo-drone','Didgeridoo drone'),wv:'sawtooth',cut:.4,res:.5,dec:.9,dly:0,x:'didg',req:{synth:2}},
  {n:LL('Kuminauha','Rubber band'),wv:'square',cut:.5,res:.45,dec:.25,dly:0,req:{tr:2}},
  {n:LL('Suopursu','Marsh tea'),wv:'triangle',cut:.55,res:.35,dec:.6,dly:0,req:{tr:4}},
  {n:LL('Dyynipulssi','Dune Pulse'),wv:'sawtooth',cut:.5,res:.5,dec:.3,dly:0,x:'dyyn',req:stSpq('kangas')}],
 acid:[
  {n:LL('Hapankorppu','Sour rusk'),wv:'sawtooth',cut:.4,res:.8,dec:.4,dly:.3},
  {n:LL('Piimä','Buttermilk'),wv:'square',cut:.5,res:.7,dec:.5,dly:.2},
  {n:LL('Salmiakki','Salmiakki'),wv:'sawtooth',cut:.25,res:.92,dec:.6,dly:.4,req:{synth:2}},
  {n:LL('Mämmi','Mämmi'),wv:'square',cut:.3,res:.5,dec:.85,dly:.1,req:{synth:3}},
  {n:LL('Hapankaali','Sauerkraut'),wv:'sawtooth',cut:.6,res:.95,dec:.3,dly:.25,req:{tr:2}},
  {n:LL('Rieska','Rieska flatbread'),wv:'square',cut:.45,res:.6,dec:.3,dly:.15,req:{tr:3}},
  {n:LL('Karjalanpaisti','Karelian stew'),wv:'sawtooth',cut:.35,res:.85,dec:.75,dly:.45,req:{synth:3,tr:4}}]};
const ST_SNDN={lead:LL('Liidi','Lead'),bass:LL('Basso','Bass'),acid:LL('Happo','Acid')},ST_WV=[['sawtooth',LL('Saha','Saw')],['square',LL('Kantti','Square')],['triangle',LL('Kolmio','Triangle')]];
function stSndCopy(k,i){const s=ST_SND[k][i],o={wv:s.wv,cut:s.cut,res:s.res,dec:s.dec,dly:s.dly,pre:i};if(s.x)o.x=s.x;return o}
// ---------- Nuottipaketit (d: rivi→'x..', s: numerot = rivin indeksi, sl: liu'ut; req = avautumisehto) ----------
const K4='x...x...x...x...',ST_OH='..x...x...x...x.',ST_HT='.x.x.x.x.x.x.x.x',ST_BB='....x.......x...';
const PRE={
 drums:[
  {n:LL('Neljä lattiaan','Four on the floor'),d:{kick:K4}},
  {n:LL('Perus-psy','Basic psy'),d:{kick:K4,ohat:ST_OH,hat:ST_HT,clap:ST_BB}},
  {n:LL('Metsälaukka','Forest gallop'),d:{kick:K4,ohat:ST_OH,hat:'xx.xxx.xxx.xxx.x',snare:'....x.......x..x'}},
  {n:LL('Humppakomppi','Humppa beat'),d:{kick:K4,snare:ST_OH,hat:'x.x.x.x.x.x.x.x.'}},
  {n:LL('Täyttötahti','Fill bar'),d:{kick:'x...x...x...x.x.',ohat:'..x...x...x.....',hat:'.x.x.x.x.x.x....',snare:'....x.......xxxx'}},
  {n:LL('Kolmoishaitsu','Triple hat'),d:{kick:K4,ohat:ST_OH,hat:'.xx..xx..xx..xx.',clap:ST_BB}},
  {n:LL('Rullasnare','Roll snare'),d:{kick:K4,ohat:ST_OH,hat:ST_HT,clap:ST_BB,snare:'..............xx'},req:{tr:1}},
  {n:LL('Katkokävely','Choppy walk'),d:{kick:'x...x.....x.x...',ohat:'..x...x.x.....x.',hat:ST_HT,snare:ST_BB},req:{tr:2}},
  {n:LL('Jenkkapotku','Jenkka kick'),d:{kick:'x..xx...x..xx...',ohat:ST_OH,hat:'.x...x.x.x...x.x',clap:ST_BB},req:{tr:3}},
  {n:LL('Tyhjä tila','Empty space'),d:{kick:'x.......x.......',hat:'..x..x....x..x..',clap:'............x...'},req:{tr:4}},
  {n:LL('🎲 Satunnainen komppi','🎲 Random beat'),rand:true},
  {n:LL('Traktorin tuike','Tractor glimmer'),d:{kick:'x..x..x...x..x..',ohat:ST_OH,hat:'xxxxxxxxxxxxxxxx',clap:ST_BB}},
  {n:LL('Sammalpolkka','Moss polka'),d:{kick:'x.....x.x.....x.',hat:'.x.x.x.x.x.x.x.x',snare:'....x.......x...',ohat:'.......x.......x'},req:{tr:2}},
  // kierros 11
  {n:LL('Hidas jytke','Slow thud'),d:{kick:'x.......x...x...',hat:'..x...x...x...x.',clap:ST_BB}},
  {n:LL('Lähiöpolkka','Suburb polka'),d:{kick:'x..x..x.x..x..x.',ohat:ST_OH,snare:ST_BB,hat:'x.x.x.x.x.x.x.xx'},req:{tr:3}},
  {n:LL('Rave-kuhina','Rave buzz'),d:{kick:K4,ohat:ST_OH,hat:'xxxxxxxxxxxxxxxx',clap:ST_BB,snare:'...............x'},req:{tr:5}},
  {n:LL('Saunanlauteet','Sauna benches'),d:{kick:'x.......x.......',hat:'x...x...x...x...',ohat:'..x...x...x...x.',clap:'............x...'},req:{tr:2}}],
 bass:[
  {n:LL('Rullaava','Rolling'),s:'.000.000.000.000'},
  {n:LL('Laukka','Gallop'),s:'..00..00..00..00'},
  {n:LL('Kiipeävä','Climbing'),s:'.000.000.111.223'},
  {n:LL('Hyppivä','Hopping'),s:'.030.030.010.030'},
  {n:LL('Oktaavipomppu','Octave bounce'),s:'.003.003.003.002'},
  {n:LL('Katko','Break'),s:'.0.0.000.0.0.000',req:{tr:1}},
  {n:LL('Kävelevä','Walking'),s:'.001.003.001.002',req:{tr:2}},
  {n:LL('Synkkä mutina','Dark mumble'),s:'.011.011.000.000',req:{tr:3}},
  {n:LL('🎲 Satunnainen basso','🎲 Random bass'),rand:true},
  {n:LL('Sammakkohyppy','Frog leap'),s:'.0.1.0.2.0.1.0.3'},
  {n:LL('Pumppaava','Pumping'),s:'..0...0...0...0.'},
  {n:LL('Didge-aalto','Didge wave'),s:'.0000000.0000011',req:{tr:2}},
  {n:LL('Suopolku','Bog path'),s:'.00.0.2..00.0.1.',req:{tr:3}},
  {n:LL('Kuminauhaleikki','Rubber band play'),s:'.0.0.1.0.0.2.0.3',req:{tr:2}}],
 lead:[
  {n:LL('Avaruuskiipeily','Space climb'),s:'0.2.3.4...5.7...'},
  {n:LL('Humppariffi','Humppa riff'),s:'4.4.3.2.4...1.0.'},
  {n:LL('Kysymys–vastaus','Question–answer'),s:'0.34....7.43....'},
  {n:LL('Arpeggio','Arpeggio'),s:'0.3.5.7.5.3.0...'},
  {n:LL('🎲 Satunnainen riffi','🎲 Random riff'),rand:true},
  {n:LL('Tonttutanssi','Gnome dance'),s:'0.1.0.4.3.1.0...'},
  {n:LL('Portaat kellariin','Stairs to the cellar'),s:'7.6.5.4.3.2.1.0.',req:{tr:1}},
  {n:LL('Hyttysparvi','Mosquito swarm'),s:'5545.5.4..5545..',req:{tr:2}},
  {n:LL('Mummon valssi','Granny\'s waltz'),s:'0..2..4..5..4.2.',req:{tr:3}},
  {n:LL('Kaikuluotain','Echo sounder'),s:'7.......7..0.1..',req:{tr:4}},
  {n:LL('Sireenikutsu','Siren call'),s:'7...6...5.4.3.5.',req:{tr:5}},
  {n:LL('Revontuliportaat','Aurora stairs'),s:'0...2...4...7...'},
  {n:LL('Tuohitorvi','Birch-bark horn'),s:'3.3.5.3.7...5...',req:{tr:1}},
  {n:LL('Kanteleen kulku','Kantele run'),s:'0.2.4.5.7.5.4.2.'},
  {n:LL('Munniharppuvinku','Jaw harp twang'),s:'3.3..3.3..5.5...',req:{tr:2}},
  {n:LL('Väännetty polku','Twisted path'),s:'4.5.7.5.4.1.0...',req:{tr:3}},
  {n:LL('Kuikan huuto','Loon call'),s:'7...5...3...1...',req:{tr:2}},
  {n:LL('Hämärän pomppu','Dusk bounce'),s:'0.0.2.0.4.4.2.0.',req:{tr:4}}],
 acid:[
  {n:LL('Hapanliuku','Sour slide'),s:'0.0.1.0.2.0.1.3.',sl:'......x.......x.'},
  {n:LL('Kuplinta','Bubbling'),s:'00.0.20.00.0.30.',sl:'.....x.......x..'},
  {n:LL('Kiemura','Twist'),s:'0.12.01.0.12.34.',sl:'...x..x....x..x.',req:{tr:2}},
  {n:LL('Jyystö','Grind'),s:'000.000.011.004.',sl:'..........x...x.',req:{tr:3}},
  {n:LL('🎲 Satunnainen happo','🎲 Random acid'),rand:true},
  {n:LL('Sammakkoliuku','Frog slide'),s:'0.0.0.2.0.0.4.3.',sl:'..x.....x.....x.'},
  {n:LL('Pihkapoltto','Resin burn'),s:'0.00.00.0.11.22.',sl:'....x.x.....x...',req:{tr:1}},
  {n:LL('Hapankaalikuplat','Sauerkraut bubbles'),s:'0.0.0.3.0.0.2.1.',sl:'....x.......x...'},
  {n:LL('Rieskarulla','Rieska roll'),s:'00.0.00.1.1.2.3.',sl:'..x.....x.....x.',req:{tr:2}},
  {n:LL('Pimeä pihamaa','Dark yard'),s:'0...0.1.0...4.3.',sl:'......x.......x.',req:{tr:3}}],
 pad:[
  {n:LL('Suodrone','Bog drone'),d:{pd0:'x...............'}},
  {n:LL('Usvapatja','Mist pad'),d:{pd0:'x.......x.......',pd1:'....x...........'}},
  {n:LL('Vuorosoinnut','Alternating chords'),d:{pd1:'x...............',pd2:'........x.......'}},
  {n:LL('🎲 Satunnainen usva','🎲 Random mist'),rand:true},
  {n:LL('Sumuaamu','Foggy morning'),d:{pd0:'x.......x.......',pd2:'....x.......x...'}},
  {n:LL('Kuutamosointu','Moonlight chord'),d:{pd1:'x.......x.......',pd0:'....x...........'}},
  {n:LL('Laiturin hiljaisuus','Silence at the jetty'),d:{pd0:'x...............',pd1:'........x.......'},req:{tr:2}},
  {n:LL('Jännite nousee','Tension rising'),d:{pd1:'x...............',pd2:'....x...x...x...'},req:{tr:3}}],
 perc:[
  {n:LL('Tomitus','Tom work'),d:{tomh:'......x.......x.',toml:'.......x.......x'}},
  {n:LL('Ravistin','Shaker'),d:{shk:'x.xxx.xxx.xxx.xx'}},
  {n:LL('Heimorumpu','Tribal drum'),d:{tomh:'...x..x....x..x.',toml:'.x....x..x.....x',shk:ST_OH}},
  {n:LL('Lehmä laitumella','Cow in the pasture'),d:{cow:'..x..x....x..x..'}},
  {n:LL('Navettadisko','Barn disco'),d:{cow:'x..x..x.x..x..x.',shk:ST_HT}},
  {n:LL('🎲 Satunnainen kolina','🎲 Random clatter'),rand:true},
  {n:LL('Sadepisarat','Raindrops'),d:{shk:'.x.x.x.x.x.x.x.x',tomh:'...x.......x....'}},
  {n:LL('Puuklonksit','Wood clonks'),d:{wood:'..x..x..x.x..x..',shk:'x.x.x.x.x.x.x.x.'},req:{tr:3}},
  {n:LL('Lehmäkuoro','Cowbell choir'),d:{cow:'x.x.xx..x.x.xx..',toml:'....x.......x...'}},
  {n:LL('Pihapiirin rytmi','Yard rhythm'),d:{wood:'x..x..x.x..x..x.',cow:'..x.......x.....',shk:ST_HT},req:{tr:3}}],
 fx:[
  {n:LL('Zäppäily','Zapping'),d:{zap:'......x.........'}},
  {n:LL('Lintubongari','Birdwatcher'),d:{bird:'...x......x.....'}},
  {n:LL('Nousukiito','Rising rush'),d:{rise:'x...............'}},
  {n:LL('Hyttysyö','Mosquito night'),d:{mosq:'x...............',bird:'............x...'}},
  {n:LL('Mökkinaapuri','Cabin neighbour'),d:{laugh:'........x.......',vox:'x...............'}},
  {n:LL('🎲 Satunnainen sekoilu','🎲 Random shenanigans'),rand:true},
  {n:LL('Ukkoskuuro','Thunder shower'),d:{rise:'x...............',zap:'..............x.',mosq:'........x.......'}},
  {n:LL('Käki kukkuu','Cuckoo calls'),d:{cuk:'x.......x.......'},req:{tr:1}},
  {n:LL('Aamukuoro','Dawn chorus'),d:{cuk:'x...............',bird:'....x.....x.....'},req:{tr:1}},
  {n:LL('Kesäyön kiusa','Summer night pest'),d:{mosq:'x...............',cuk:'........x.......',laugh:'..............x.'},req:{tr:2}}]};
const ST_PREN={drums:LL('Rummut','Drums'),bass:LL('Basso','Bass'),lead:LL('Liidi','Lead'),acid:LL('Happo','Acid'),pad:LL('Padi','Pad'),perc:LL('Perkussiot','Percussion'),fx:LL('Tehosteet','FX')};
const NA=['Sienimetsän'/*nimi*/,'Saunatontun'/*nimi*/,'Kumisaappaan'/*nimi*/,'Mökkihöperön'/*nimi*/,'Lakkasuon'/*nimi*/,'Hirvikärpäsen'/*nimi*/,'Avaruusmummon'/*nimi*/,'Juhannuskokon'/*nimi*/,'Pakkasyön'/*nimi*/,'Räkättirastaan'/*nimi*/,'Karjalanpiirakan'/*nimi*/,'Tuohivirsun'/*nimi*/,'Hattivatin'/*nimi*/,'Sähkösavun'/*nimi*/,'Suopursun'/*nimi*/,'Kiukaan'/*nimi*/,'Naavaparran'/*nimi*/,'Mustikkamaidon'/*nimi*/,'Lossivahdin'/*nimi*/,'Pihkatapin'/*nimi*/,'Kaljakorin'/*nimi*/,'Pihasaunan'/*nimi*/,'Käen'/*nimi*/,'Kuikan'/*nimi*/,'Rantakoiran'/*nimi*/,'Mutapotkun'/*nimi*/,'Lähiökuusen'/*nimi*/,'Didgemummon'/*nimi*/,'Kuunsillan'/*nimi*/,'Sorsapuiston'/*nimi*/,'Pakastearkun'/*nimi*/,'Laavun'/*nimi*/,'Grillikioskin'/*nimi*/,'Lumikinoksen'/*nimi*/];
const NB=['Salainen Sauna'/*nimi*/,'Kosminen Polkka'/*nimi*/,'Vinksahtanut Valssi'/*nimi*/,'Viimeinen Lautta'/*nimi*/,'Tanssiva Kanto'/*nimi*/,'Hapanjuuri'/*nimi*/,'Aamuhumppa'/*nimi*/,'Taikaämpäri'/*nimi*/,'Revontulidisko'/*nimi*/,'Sammalpeti'/*nimi*/,'Kvanttikiuas'/*nimi*/,'Pörinä'/*nimi*/,'Yöjuna Kuuhun'/*nimi*/,'Naapurin Traktori'/*nimi*/,'Löylykierre'/*nimi*/,'Kelopuun Kuiskaus'/*nimi*/,'Ufo Laiturilla'/*nimi*/,'Sähkökatko'/*nimi*/,'Pilkkikisa Avaruudessa'/*nimi*/,'Kuudes Aisti'/*nimi*/,'Munniharppu Mars'/*nimi*/,'Kellonsoitto Kellarissa'/*nimi*/,'Väännetty Vesuri'/*nimi*/,'Käki Kuolee Kahdelta'/*nimi*/,'Lehmänkellokuoro'/*nimi*/,'Puolikas Pulla'/*nimi*/,'Kuikan Kosminen Kutsu'/*nimi*/,'Laiturin Loppu'/*nimi*/,'Kanteleen Kauhu'/*nimi*/,'Pihlajanmarja Pumppu'/*nimi*/,'Vuorokauden Vaihde'/*nimi*/,'Hapankaali-Hurmos'/*nimi*/,'Sammakon Serenadi'/*nimi*/,'Yhdeksän Kärpästä'/*nimi*/];
function emptyPat(n){const p={};ROWS.forEach(r=>p[r.id]=Array(n||32).fill(0));return p}
function newStudio(){const snd={};for(const k in ST_SND)snd[k]=stSndCopy(k,0);
 return{p:emptyPat(64),bpm:148,w:55,bar:0,name:rnd(NA)+' '+rnd(NB),key:0,sc:'frd',sw:0,arr:[{b:0,t:'drop'}],arrO:0,jat:0,arrV:null,slot:0,apu:null,snd,mute:{},solo:{},col:{},loop:'bar',tab:'lead',mood:'',undo:[],redo:[],swp:['off','off','off','off'],mst:'bal',smp:'',story:''}}
let ST=newStudio();
// stNorm: täydentää puuttuvat kentät (myös vanhan muotoinen ST: {p,bpm,w,bar,name})
function stNorm(st){
 st.p=st.p||{};const NB=stNB(st),NL=NB*16;ROWS.forEach(r=>{let a=st.p[r.id];if(!Array.isArray(a))a=st.p[r.id]=[];while(a.length<NL)a.push(0)});
 if(!st.p.sh||typeof st.p.sh!=='object'||Array.isArray(st.p.sh))st.p.sh={};
 ST_DRR.forEach(r=>{let a=st.p.sh[r];if(!Array.isArray(a))a=st.p.sh[r]=[];while(a.length<NL)a.push(0)});
 // vanhat rullat (p.rt) siirretään hienojaoksi, kerran
 if(st.p.rt){ST_DRR.forEach(r=>{const o=st.p.rt[r],a=st.p.sh[r];if(Array.isArray(o))for(let i=0;i<64;i++)if(o[i]>0&&o[i]<=3&&st.p[r][i])a[i]=(a[i]|0)|ST_RTM[o[i]|0]});delete st.p.rt}
 st.p.fc=stFcNorm(st.p.fc,NB);st.p.bd=stBdNorm(st.p.bd);st.p.ak=stAkNorm(st.p.ak);
 st.odd=st.odd?1:0;
 st.bpm=Math.max(100,Math.min(200,+st.bpm||148));st.w=st.w==null||!isFinite(+st.w)?55:Math.max(0,Math.min(100,+st.w));st.bar=st.bar>0&&st.bar<NB?st.bar|0:0;st.key=((st.key|0)%12+12)%12;st.sc=ST_SC[st.sc]?st.sc:'frd';st.sw=Math.max(0,Math.min(60,st.sw|0));
 if(!Array.isArray(st.arr)||!st.arr.length){st.arr=[{b:0,t:'drop'}];if(!barEmpty(st.p,16))st.arr.push({b:1,t:'drop'})}
 st.arr.forEach(a=>{a.b=a.b>0&&a.b<NB?a.b|0:0;if(!ST_SECT[a.t])a.t='drop';if(a.x!=null){if(Array.isArray(a.x))a.x=ST_KAN.filter(c=>a.x.indexOf(c)>=0);else delete a.x}});
 st.snd=st.snd||{};for(const k in ST_SND)st.snd[k]=Object.assign(stSndCopy(k,0),st.snd[k]);
 st.mute=st.mute||{};st.solo=st.solo||{};st.col=st.col||{};st.loop=st.loop==='song'?'song':'bar';st.tab=ST_SND[st.tab]?st.tab:'lead';st.mood=st.mood||'';st.ded=ST_DED[st.ded]?st.ded:'';st.undo=Array.isArray(st.undo)?st.undo:[];st.redo=Array.isArray(st.redo)?st.redo:[];
 st.mst=ST_MST[st.mst]?st.mst:'bal';st.smp=typeof st.smp==='string'&&ST_SMP[st.smp]?st.smp:'';st.story=typeof st.story==='string'?st.story.slice(0,140):'';
 st.swp=Array.from({length:NB},(_,i)=>Array.isArray(st.swp)&&ST_SWP[st.swp[i]]?st.swp[i]:'off');st.sv=stSvNorm(st.sv,NB);st.pmp=Math.max(0,Math.min(3,st.pmp|0));
 if(st.name==null)st.name=rnd(NA)+' '+rnd(NB);return st}
// stInfo: biisin (myös vanhan) sävelkorkeudet ja soundit oletuksineen
function stInfo(c){const sc=ST_SC[c.sc]?c.sc:'frd',k=((c.key|0)%12+12)%12,sh=k>6?k-12:k,dg=n=>stDeg(sc,n)+sh,snd={};
 for(const g in ST_SND)snd[g]=c.snd&&c.snd[g]?Object.assign({},ST_SND[g][0],c.snd[g]):ST_SND[g][0];
 return{sc,k:sh,smp:typeof c.smp==='string'&&ST_SMP[c.smp]?c.smp:'',ls:[0,1,2,3,4,5,6,7].map(dg),bs:ST_BD.map(dg),as:ST_AD.map(dg),pd:ST_PD.map(a=>a.map(dg)),snd,sw:Math.max(0,Math.min(60,c.sw|0))/100*.66}}
function stNote(semi){return ST_KEYS[((semi%12)+12)%12]}

// ================= Paketit, generaattorit, tahtityökalut =================
function stRandBar(sec){const o={},set=(r,i)=>{(o[r]=o[r]||Array(16).fill(0))[i]=1};
 if(sec==='drums'){for(let i=0;i<16;i+=4)set('kick',i);if(Math.random()<.35)set('kick',rnd([10,14,15]));
  for(let i=2;i<16;i+=4)if(Math.random()<.9)set('ohat',i);
  const hp=rnd(['.x.x','xx.x','.xx.','x.xx','.x..']);for(let i=0;i<16;i++)if(hp[i%4]==='x'&&Math.random()<.92)set('hat',i);
  const bk=rnd(['clap','snare']);set(bk,4);set(bk,12);if(Math.random()<.5){const n=Math.floor(R(1,4));for(let i=16-n;i<16;i++)set('snare',i)}}
 else if(sec==='bass'){const beat=()=>[1,2,3].map(()=>Math.random()<.9?(Math.random()<.65?0:Math.floor(R(1,4))):-1),a=beat(),b=beat();
  for(let q=0;q<4;q++)(q===3||(q===1&&Math.random()<.4)?b:a).forEach((n,j)=>{if(n>=0)set('b'+n,q*4+j+1)})}
 else if(sec==='lead'||sec==='acid'){const ld=sec==='lead',top=ld?7:4,pre=ld?'l':'a';let n=Math.floor(R(0,top));
  for(let i=0;i<16;i++)if(Math.random()<(ld?.45:.55)){n=Math.max(0,Math.min(top,n+Math.floor(R(-2,3))));set(pre+n,i);if(!ld&&i&&Math.random()<.25)set('asl',i)}
  if(!Object.keys(o).length)set(pre+n,0)} // K72/T65: harvinainen tyhjä arvonta (liidi 0,55^16) → yksi nuotti, ettei riffi jää tyhjäksi
 else if(sec==='perc'){const a=rnd(['tomh','toml','shk','cow']),b=rnd(['tomh','toml','shk']);
  for(let i=0;i<16;i++){if(i%4&&Math.random()<.22)set(a,i);if(i%2&&Math.random()<.18)set(b,i)}set(a,rnd([6,10,14,15]))}
 else if(sec==='fx'){for(let k=0;k<1+(Math.random()<.5?1:0);k++)set(rnd(['zap','bird','mosq','laugh','vox']),Math.floor(R(0,16)));if(Math.random()<.2)set('rise',0)}
 else if(sec==='pad'){set(rnd(['pd0','pd1']),0);if(Math.random()<.5)set(rnd(['pd1','pd2']),8)}
 return o}
function presetBar(sec,idx){ // palauttaa rowId -> 16 askelta
 const o={},pr=PRE[sec][idx];ROWS.filter(r=>r.sec===sec).forEach(r=>o[r.id]=Array(16).fill(0));
 if(pr.rand)return Object.assign(o,stRandBar(sec));
 for(const k in pr.d||{})[...pr.d[k]].forEach((c,i)=>{if(c==='x'&&o[k])o[k][i]=1});
 if(pr.s)[...pr.s].forEach((c,i)=>{const r=ST_PFX[sec]+c;if(c!=='.'&&o[r])o[r][i]=1});
 if(pr.sl)[...pr.sl].forEach((c,i)=>{if(c==='x'&&o.asl)o.asl[i]=1});
 return o}
function stSecOk(sec){const G=ST_GRP.find(g=>g.id===sec);return!!G&&stU(G.req)}
// HIENOJAKO (rumpukone, S.ia.dm): p.sh[rivi][askel] = 3-bittinen maski 0–7: askeleen sisään mahtuu kolme lisäpaikkaa,
// bitti0 = +1/4 askelta, bitti1 = +2/4 (puoliväli), bitti2 = +3/4. Askeleen oma isku (askelta alussa) on edelleen p[rivi][askel].
// Lisäiskut ovat itsenäisiä (askel ei tarvitse omaa iskua). Vain potku, snare, kläppi, haitsu ja välihaitsu (ST_DRR).
// Vanha muoto p.rt[rivi][askel] 0–3 (rullat: 1 = 2 iskua, 2 = 3, 3 = 4 tasavälein) muunnetaan: stNorm siirtää sen p.sh:hon,
// ja soitossa/pisteytyksessä stSub lukee vanhan p.rt:n suoraan, jos p.sh puuttuu (vanhat julkaistut biisit).
const ST_RTM=[0,2,5,7]; // rulla 0..3 → maski: 2 iskua = puoliväli, 3 iskua = ¼ + ¾ (lähin), 4 iskua = kaikki
const ST_SUBV=[1,.7,.82,.7]; // lisäiskujen voimakkuus paikoittain (0 = askeleen oma isku)
const stShA=(p,r)=>{const a=p&&p.sh&&p.sh[r];return Array.isArray(a)?a:null};
function stSub(p,r,i){if(!p)return 0;const h=p.sh&&p.sh[r];if(Array.isArray(h))return h[i]&7;if(p.sh)return 0;
 const a=p.rt&&p.rt[r];return Array.isArray(a)&&a[i]>0&&a[i]<=3&&p[r]&&p[r][i]?ST_RTM[a[i]|0]:0}
const stBits=m=>(m&1)+((m>>1)&1)+((m>>2)&1);
function stRtClr(k,off,n){const a=stShA(ST.p,k);if(a)for(let i=0;i<(n||16);i++)a[off+i]=0}
function stPut(o){const off=ST.bar*16;for(const k in o)if(ST.p[k]&&stU(ST_ROW[k].req)){for(let i=0;i<16;i++)ST.p[k][off+i]=o[k][i];stRtClr(k,off)}}
function applyPre(sec,idx){if(idx===''||idx==null)return;const pr=PRE[sec]&&PRE[sec][+idx];if(!pr||!stSecOk(sec)||!stU(pr.req))return;
 stNorm(ST);stSnap();const u=stUusiT();stPut(presetBar(sec,+idx));if(u)stJatka(sec,1);renderStudio()}
function barEmpty(p,off){for(const k in p){const a=p[k];if(Array.isArray(a))for(let i=off;i<off+16&&i<a.length;i++)if(a[i])return false}
 for(const r of ST_DRR)for(let i=off;i<off+16;i++)if(stSub(p,r,i))return false;return true}
function patLen(p){p=p||{};const n=Math.floor(((p.kick&&p.kick.length)||32)/16);for(let b=n-1;b>0;b--)if(!barEmpty(p,b*16))return(b+1)*16;return 16}
// ---------- Kumoa ----------
let stSnapTag='',stSnapT=0;
const stSnapJ=()=>JSON.stringify({p:ST.p,arr:ST.arr,arrO:ST.arrO|0,arrV:ST.arrV||null,apu:ST.apu||null,snd:ST.snd,swp:ST.swp,sv:ST.sv||null,pmp:ST.pmp|0,key:ST.key,sc:ST.sc,sw:ST.sw,bpm:ST.bpm,w:ST.w,odd:ST.odd|0,smp:ST.smp||'',mst:ST.mst||'bal'});
function stSnap(tag){const now=Date.now();if(tag&&tag===stSnapTag&&now-stSnapT<1500){stSnapT=now;return}stSnapTag=tag||'';stSnapT=now;
 ST.undo=ST.undo||[];ST.undo.push(stSnapJ());if(ST.undo.length>40)ST.undo.shift();ST.redo=[]}
function stUndo(){const u=ST.undo&&ST.undo.pop();if(!u)return false;stSfx('scratch',.5);(ST.redo=ST.redo||[]).push(stSnapJ());if(ST.redo.length>40)ST.redo.shift();Object.assign(ST,JSON.parse(u));stSnapTag='';renderStudio();return true}
// tee uudelleen (Ctrl+Y / Ctrl+Shift+Z / Y): palauttaa viimeksi kumotun muutoksen; uusi muokkaus tyhjentää uudelleenpinon
function stRedo(){const u=ST.redo&&ST.redo.pop();if(!u)return false;ST.undo=ST.undo||[];ST.undo.push(stSnapJ());if(ST.undo.length>40)ST.undo.shift();Object.assign(ST,JSON.parse(u));stSnapTag='';renderStudio();return true}
// ---------- Tahtityökalut ----------
function setBar(b){b=+b;if(!(b>=0&&b<stNB(ST))||!stU(ST_PATREQ[b]))return;ST.bar=b;stSfx('uiSelect',.4);renderStudio()}
function stKopT(k,to){ROWS.forEach(r=>{for(let i=0;i<16;i++)ST.p[r.id][to*16+i]=ST.p[r.id][k*16+i]});ST_DRR.forEach(r=>{const a=stShA(ST.p,r);if(a)for(let i=0;i<16;i++)a[to*16+i]=a[k*16+i]});
 ['b','d'].forEach(w=>{const c=ST.p.fc[w][k];ST.p.fc[w][to]=c?c.slice():null})}
// K106: kun toiminto korvaa jo tehtyä, ilmoitus kertoo siitä ja kumoamisesta
function stKerro(fi,en){if(stOnStudio()&&typeof meToast==='function')meToast('<span>'+LL(fi,en)+LL(' ↶ Kumoa palauttaa.',' ↶ Undo restores it.')+'</span>')}
function stCopy(to){to=+to;if(!(to>=0&&to<stNB(ST))||to===ST.bar||!stU(ST_PATREQ[to]))return;stSnap();
 stNorm(ST);const k=ST.bar,oli=!barEmpty(ST.p,to*16);stKopT(k,to);ST.bar=to;renderStudio();if(oli)stKerro('Tahdin '+ST_AB[to]+' nuotit korvattiin tahdilla '+ST_AB[k]+'.','The notes of bar '+ST_AB[to]+' were replaced with bar '+ST_AB[k]+'.')}
function copyAB(){ST.bar=0;stCopy(1)}
function clrBar(){const oli=!barEmpty(ST.p,ST.bar*16);stSnap();stNorm(ST);ROWS.forEach(r=>{for(let i=0;i<16;i++)ST.p[r.id][ST.bar*16+i]=0});ST_DRR.forEach(r=>stRtClr(r,ST.bar*16));ST.jat|=1<<ST.bar;renderStudio();if(oli)stKerro('Tahti '+ST_AB[ST.bar]+' tyhjennettiin.','Bar '+ST_AB[ST.bar]+' was cleared.')}
function stShift(d){stSnap('shift');stNorm(ST);const o=ST.bar*16;ROWS.forEach(r=>{const a=ST.p[r.id],s=a.slice(o,o+16);for(let i=0;i<16;i++)a[o+((i+d+16)%16)]=s[i]});
 ST_DRR.forEach(r=>{const a=stShA(ST.p,r);if(a){const s=a.slice(o,o+16);for(let i=0;i<16;i++)a[o+((i+d+16)%16)]=s[i]}});renderStudio()}
function stMutBar(p,off){let n=0;
 ST_GRP.forEach(G=>{if(G.id==='mix'||!stU(G.req))return;const sec=G.id,rows=ROWS.filter(r=>r.sec===sec&&stU(r.req)&&r.type!=='slide'&&r.id!=='kick').map(r=>r.id);
  const mono=sec==='bass'||sec==='acid'||sec==='lead',busy=i=>rows.some(r=>p[r][off+i]),bad=i=>sec==='bass'&&i%4===0;
  const notes=[];rows.forEach((r,ri)=>{for(let i=0;i<16;i++)if(p[r][off+i])notes.push([ri,i])});if(!notes.length)return;
  for(let j=0,k=1+(Math.random()<.6?1:0);j<k;j++){const[ri,i]=rnd(notes),x=Math.random();if(!p[rows[ri]][off+i])continue;
   if(mono&&x<.55){const nr=Math.max(0,Math.min(rows.length-1,ri+rnd([-2,-1,1,2])));if(nr!==ri&&!p[rows[nr]][off+i]){p[rows[ri]][off+i]=0;p[rows[nr]][off+i]=1;n++}}
   else if(x<.8){const ni=(i+rnd([-1,1])+16)%16;if(!bad(ni)&&!(mono?busy(ni):p[rows[ri]][off+ni])){p[rows[ri]][off+i]=0;p[rows[ri]][off+ni]=1;n++}}
   else if(notes.length>3&&Math.random()<.5){p[rows[ri]][off+i]=0;n++}
   else{const ni=Math.floor(R(0,16));if(!bad(ni)&&!(mono?busy(ni):p[rows[ri]][off+ni])){p[rows[ri]][off+ni]=1;n++}}}});
 return n}
function stMut(){stSnap();let n=0;for(let k=0;k<6&&!n;k++)n=stMutBar(ST.p,ST.bar*16);renderStudio();return n}
function stRandAll(){const oli=!barEmpty(ST.p,ST.bar*16);stSnap();for(const sec in PRE)if(stSecOk(sec)&&(sec==='drums'||sec==='bass'||sec==='lead'||Math.random()<.6)){
  const o={};ROWS.filter(r=>r.sec===sec).forEach(r=>o[r.id]=Array(16).fill(0));stPut(Object.assign(o,stRandBar(sec)))}renderStudio();if(oli)stKerro('Tahti '+ST_AB[ST.bar]+' arvottiin uusiksi.','Bar '+ST_AB[ST.bar]+' was randomised.')}
// ---------- Sovitus ----------
// K104: uusi tahti tulee biisin loppuun itsestään, kunnes pelaaja järjestää osat itse (st.arrO=1). Ennen julkaistussa biisissä toistui vain A, vaikka B oli tehty.
function stArrTayd(st){if(st.arrO)return 0;if(st.arr.some((a,i)=>a.t!=='drop'||a.x&&a.x.length||i&&a.b<=st.arr[i-1].b)){st.arrO=1;return 0} // osat on järjestetty käsin
 const on=stBL().filter(b=>stU(ST_PATREQ[b])&&!barEmpty(st.p,b*16)).slice(0,stMaxSlots()),n=on.length?on:[0],o=st.arr.map(a=>a.b);
 if(n.join()===o.join())return 0;st.arr=n.map(b=>({b,t:'drop'}));return n.filter(b=>!o.includes(b)).length||-1}
// K105: uusi tahti jatkaa edellistä. Kun tyhjään tahtiin tulee ensimmäinen nuotti, muut soittimet kopioidaan edelliseltä tahdilta; ennen rummut ja basso vaikenivat B:n ajaksi.
// Suodinkäyriä ei kopioida: niille on oma "jatka edellisestä" (stFcCont). ST.jat: bitti jokaiselle tahdille, jossa on jo ollut nuotteja tai jonka pelaaja on tyhjentänyt (niitä ei täydennetä itsestään)
let stJatT='';
const stUusiT=()=>!(ST.jat>>ST.bar&1)&&barEmpty(ST.p,ST.bar*16);
const stSoiS=(sec,b)=>ROWS.some(r=>r.sec===sec&&ST.p[r.id]&&(ST.p[r.id].slice(b*16,b*16+16).some(x=>x)||ST_DRR.indexOf(r.id)>=0&&[...Array(16)].some((_,i)=>stSub(ST.p,r.id,b*16+i))));
function stEdel(b){while(--b>=0)if(!barEmpty(ST.p,b*16))return b;return -1}
function stPuutt(ohi){const b=ST.bar,k=stEdel(b);return k<0?[]:ST_GRP.filter(G=>G.id!==ohi&&stU(G.req)&&stSoiS(G.id,k)&&!stSoiS(G.id,b)).map(G=>G.id)}
function stJatka(ohi,itse){const b=ST.bar,k=stEdel(b),L=stPuutt(ohi);if(itse)ST.jat|=1<<b;if(!L.length)return 0;if(!itse)stSnap();
 ROWS.forEach(r=>{if(L.indexOf(r.sec)<0)return;for(let i=0;i<16;i++)ST.p[r.id][b*16+i]=ST.p[r.id][k*16+i];const a=ST_DRR.indexOf(r.id)>=0&&stShA(ST.p,r.id);if(a)for(let i=0;i<16;i++)a[b*16+i]=a[k*16+i]});
 if(itse)stJatT=LL('Muut soittimet jatkuvat tahdista '+ST_AB[k]+'.','The other instruments carry on from bar '+ST_AB[k]+'.');else renderStudio();return L.length}
const stJatN=(st,c)=>stPuutt().length?'<button class="'+(c||'')+'" onclick="stJatka()" title="'+LL('Kopioi puuttuvat soittimet edelliseltä tahdilta','Copy the missing instruments from the previous bar')+'">'+LL('Täydennä '+ST_AB[stEdel(st.bar)]+':sta','Fill in from '+ST_AB[stEdel(st.bar)])+'</button>':'';
let stTyhja=-1,stUudel=0; // viimeksi tyhjänä nähty tahti; 1 = osalista piirretään uudelleen, kun sormi nousee
function stArrKat(){const n=stArrTayd(ST),b=ST.bar,on=!barEmpty(ST.p,b*16),uusi=on&&stTyhja===b,j=stJatT;stTyhja=on?-1:b;stJatT='';stBL().forEach(x=>{if(!barEmpty(ST.p,x*16))ST.jat|=1<<x});
 const t=!uusi?'':n>0&&ST.arr.length>1?LL('Tahti '+ST_AB[b]+' tuli biisin loppuun.','Bar '+ST_AB[b]+' was added to the end of the track.'):ST.arrO&&!ST.arr.some(a=>a.b===b)?LL('Tahti '+ST_AB[b]+' ei soi vielä biisissä. Lisää se ＋-napista.','Bar '+ST_AB[b]+' is not in the track yet. Add it with the ＋ button.'):'';
 if((t||j)&&typeof meToast==='function')meToast('<span>'+[t,j].filter(Boolean).join(' ')+'</span>');return n}
function stSlot(i,k,v){const a=ST.arr[i];if(!a)return;if(k==='b'){v=+v;if(!(v>=0&&v<stNB(ST))||!stU(ST_PATREQ[v]))return}else if(!ST_SECT[v]||!stU(ST_SECT[v].req))return;stSnap();ST.arrO=1;a[k]=v;if(k==='t')delete a.x;renderStudio()}
function stSlotAdd(){if(ST.arr.length>=stMaxSlots())return;stSnap();ST.arrO=1;ST.arr.push(stOsaKop(ST.arr[ST.arr.length-1]));renderStudio()}
function stSlotDel(i){if(ST.arr.length<2||!ST.arr[i])return;stSnap();ST.arrO=1;ST.arr.splice(i,1);renderStudio()}
function stSlotMove(i,d){const j=i+d;if(!ST.arr[i]||!ST.arr[j])return;stSnap();ST.arrO=1;const t=ST.arr[i];ST.arr[i]=ST.arr[j];ST.arr[j]=t;renderStudio()}
// Ehdota rakenne: kokeilee useita pohjia, valitsee kullekin osalle tahdin, jossa osa oikeasti soi
// (dropit täyteläisimmistä tahdeista, intro/väliosa/nousu kevyemmistä), ja pitää sen, jonka tuottajakorva arvioi parhaaksi.
const ST_ARRT={4:[['intro','drop','break','drop'],['build','drop','break','drop'],['intro','drop','mini','drop'],['intro','drop','drop','outro']],
 6:[['intro','drop','drop','break','build','drop'],['intro','build','drop','break','drop','drop'],['intro','drop','mini','break','build','drop'],['build','drop','drop','break','drop','outro']],
 8:[['intro','drop','drop','break','build','drop','drop','outro'],['intro','build','drop','drop','break','build','drop','outro'],['intro','drop','mini','drop','break','build','drop','outro'],['intro','drop','drop','break','drop','mini','drop','outro']],
 // K82: pitkät rakenteet (Jonottaja 16 ja jatkokortti): kaksi tai kolme aaltoa
 16:[['intro','build','drop','drop','mini','drop','break','build','drop','drop','mini','drop','break','build','drop','outro'],['intro','mini','drop','drop','break','build','drop','drop','mini','drop','break','break','build','drop','drop','outro'],['build','drop','drop','mini','drop','break','build','drop','drop','break','mini','build','drop','drop','drop','outro']],
 24:[['intro','mini','build','drop','drop','mini','drop','drop','break','build','drop','drop','mini','drop','break','mini','build','drop','drop','mini','drop','drop','mini','outro'],['intro','build','drop','drop','mini','drop','break','build','drop','drop','mini','drop','drop','break','break','mini','build','drop','drop','mini','drop','drop','drop','outro']]};
const stArrN=n=>n>=24?24:n>=16?16:n>=8?8:n>=6?6:4;
function stArrPlan(tpl,pats,en){const ok=t=>stU(ST_SECT[t].req),hi=pats.slice().sort((x,y)=>en[y]-en[x]),out=[];let di=0;
 const live=(b,t)=>stBarM(ST.p,b*16,ST_SECT[t].off).vo;
 tpl.forEach(t=>{if(!ok(t))t='drop';
  if(t==='drop'){out.push({b:hi[di++%Math.min(2,hi.length)],t});return}
  // kevyin tahti, jossa tämä osatyyppi jättää soimaan vähintään vähän; muuten kevennetty tai droppi
  const c=pats.filter(b=>live(b,t)>=3).sort((x,y)=>en[x]-en[y]);
  if(c.length){out.push({b:c[0],t});return}
  const m=ok('mini')?pats.filter(b=>live(b,'mini')>=3):[];out.push(m.length?{b:m[0],t:'mini'}:{b:hi[0],t:'drop'})});
 for(let i=2;i<out.length;i++)if(out[i].b===out[i-1].b&&out[i].t===out[i-1].t&&out[i].b===out[i-2].b&&out[i].t===out[i-2].t&&hi.length>1)out[i].b=hi.find(b=>b!==out[i].b);
 return out}
// K106: stArrKand palauttaa ehdotukset parhaasta alkaen [{arr,s,q}] koskematta biisiin; stArrAuto ottaa parhaan heti (tyylipohjat, simulaattori). Pelaajan nappi on stEhdota.
function stArrKand(len){stNorm(ST);const n=stArrN(len>0?Math.min(stMaxSlots(),len):Math.min(stMaxSlots(),8)),pats=stBL().filter(b=>stU(ST_PATREQ[b])&&!barEmpty(ST.p,b*16)),old=ST.arr,ov=ST.apu,en={},L=[];if(!pats.length)return L;
 pats.forEach(b=>en[b]=stBarM(ST.p,b*16,null).vo);
 try{ST_ARRT[n].forEach(tpl=>{const arr=stArrPlan(tpl,pats,en),j=JSON.stringify(arr);if(L.some(x=>x.j===j))return;ST.arr=arr;ST.apu=Object.assign({},ov,{r:j});let r={raw:0,q:0};try{r=scoreTrack(ST)}catch(e){}L.push({arr,j,s:r.raw,q:r.q})})}finally{ST.arr=old;ST.apu=ov}
 return L.sort((a,b)=>b.s-a.s)}
function stArrAuto(len){stNorm(ST);const mx=stMaxSlots(),n=stArrN(len>0?Math.min(mx,len):Math.min(mx,8)),pats=stBL().filter(b=>stU(ST_PATREQ[b])&&!barEmpty(ST.p,b*16));
 if(!pats.length){stSnap();ST.arrO=1;ST.arr=ST_ARRT[n][0].map(t=>({b:ST.bar,t:stU(ST_SECT[t].req)?t:'drop'}));renderStudio();return} // tyhjä biisi: pelkkä runko
 const L=stArrKand(len);stSnap();ST.arrO=1;if(L.length)ST.arr=L[0].arr;renderStudio()}
// ---------- K106: biisinauha ----------
// Biisi näkyy aina ruudukon yläpuolella osina (.st-slot). Napautus avaa osan nuotit, valitun osan napautus (Kanavat) rakenteen: rivit = kanavat, sarakkeet = osat, ruutu = soi / ei soi. ▾ = osan tahti (stVp).
// ST.slot = valittu osa; ST.arrV = rakenne ennen ehdotusta (palautettavissa); stNAuki = avoin laatikko '' | 'osa' | 'uusi' | 'ehd'; stKoe = kuunneltava ehdotus; stKys = kysymys {t,x,o:[[teksti,fn]]}
let stNAuki='',stNFor=null,stEhd=null,stKoe=null,stMTk=0,stKys=null;
const stOsaI=st=>{const i=st.slot|0;return st.arr[i]&&st.arr[i].b===st.bar?i:st.arr.findIndex(a=>a.b===st.bar)},stOsaT=()=>ST.arr.length<stMaxSlots(),
 stLst=L=>L.length<2?String(L[0]||''):L.slice(0,-1).join(', ')+LL(' ja ',' and ')+L[L.length-1],stMuut=()=>stBL().filter(b=>!barEmpty(ST.p,b*16)&&!ST.arr.some(a=>a.b===b)),
 stSoiK=(c,b)=>stSoiP(ST.p,c,b),
 stKanat=()=>ST_KAN.filter(c=>stU((ST_GRP.find(G=>G.id===(c==='kick'?'drums':c))||{}).req)),
 stVapaaT=st=>stBL().find(b=>stU(ST_PATREQ[b])&&barEmpty(st.p,b*16)&&!st.arr.some(a=>a.b===b)),
 stPipI=a=>{const o=stOff(a);return ST_KAN.filter(c=>stSoiK(c,a.b)).map(c=>'<u class="g-'+c+(o[c]?' x':'')+'"></u>').join('')};
function stNKiinni(){stNAuki='';if(stKoe)stop();stKoe=null;renderStudio()}
function stOsaVal(i){const a=ST.arr[i];if(!a)return;ST.slot=i;ST.bar=a.b;if(timer&&cur===ST&&!stKoe&&ST.loop==='song')stepIdx=i*16;stSfx('uiSelect',.4);renderStudio()}
function stOsa(i){if(!ST.arr[i])return;if(i!==stOsaI(ST)){if(stNAuki!=='osa')stNAuki='';stOsaVal(i)}else if(stMob())stMGo('r');else{stNAuki=stNAuki==='osa'?'':'osa';stSfx('uiSelect',.4);renderStudio();try{if(stNAuki)$('panel').scrollTop=0}catch(e){}}}
// kanava auki tai kiinni osassa
function stKan(i,c){const a=ST.arr[i];if(!a||ST_KAN.indexOf(c)<0)return;if(!stSoiK(c,a.b)){if(typeof meToast==='function')meToast('<span>'+LL('Tahdissa '+ST_AB[a.b]+' ei ole vielä nuotteja kanavalla '+ST_KANN[c]+'.','Bar '+ST_AB[a.b]+' has no notes yet on the '+ST_KANN[c]+' channel.')+'</span>');return}
 stSnap();ST.arrO=1;const o=Object.assign({},stOff(a));if(o[c])delete o[c];else o[c]=1;a.x=ST_KAN.filter(k=>o[k]);a.t=stTyyppi(o);ST.slot=i;ST.bar=a.b;stSfx('uiSelect',.4);renderStudio()}
// osan muutoksen kumoaminen palauttaa näkyviin myös sen tahdin, jota pelaaja katsoi (muuten näkymä jäisi tyhjäksi kumottuun tahtiin)
function stUndoB(b){try{const L=ST.undo,u=JSON.parse(L.pop());u.bar=b;L.push(JSON.stringify(u))}catch(e){}}
function stOsaTahti(b){const i=stOsaI(ST),v=ST.bar;if(i<0||ST.arr[i].b===+b)return;ST.slot=i;stSlot(i,'b',b);if(ST.arr[i].b===+b)stUndoB(v);if(ST.bar!==ST.arr[i].b){ST.bar=ST.arr[i].b;renderStudio()}}
function stOsaSiirra(d){const i=stOsaI(ST);if(i<0||!ST.arr[i+d])return;ST.slot=i+d;stSlotMove(i,d)}
function stOsaMon(){const i=stOsaI(ST);if(i<0||!stOsaT())return;stSnap();ST.arrO=1;ST.arr.splice(i+1,0,stOsaKop(ST.arr[i]));ST.slot=i+1;renderStudio()}
function stOsaPois(){const i=stOsaI(ST);if(i<0||ST.arr.length<2)return;const b=ST.arr[i].b;stSlotDel(i);ST.slot=Math.min(i,ST.arr.length-1);ST.bar=ST.arr[ST.slot].b;stNAuki='';renderStudio();
 stKerro('Osa poistettiin.'/*nimi*/+(ST.arr.some(a=>a.b===b)?'':' Tahdin '+ST_AB[b]+' nuotit ovat tallessa.'/*nimi*/),'The section was removed.'+(ST.arr.some(a=>a.b===b)?'':' The notes of bar '+ST_AB[b]+' are kept.'))}
// uusi osa biisin loppuun: tapa 'kopio' = uusi tahti nykyisen pohjalta, 'tyhja' = tyhjä tahti, muuten tehty tahti sellaisenaan
function stOsaLis(b,tapa){b=+b;if(!stOsaT()||!(b>=0&&b<stNB(ST))||!stU(ST_PATREQ[b]))return;stNorm(ST);stSnap();stUndoB(ST.bar);if(tapa==='kopio')stKopT(ST.bar,b);else if(tapa==='tyhja')ST.jat|=1<<b;
 ST.arrO=1;ST.arr.push({b,t:'drop'});ST.slot=ST.arr.length-1;ST.bar=b;stNAuki='';stTyhja=-1;stSfx('uiSelect',.4);renderStudio()}
// uusi muunnelma tähän osaan: vapaa tahti saa osan nykyiset nuotit, muut osat eivät muutu
function stOsaUusi(b){const i=stOsaI(ST);if(i<0||!(b>=0&&b<stNB(ST))||!stU(ST_PATREQ[b])||!barEmpty(ST.p,b*16))return;stSnap();stUndoB(ST.bar);stKopT(ST.arr[i].b,b);ST.arrO=1;ST.arr[i].b=b;ST.slot=i;ST.bar=b;stTyhja=-1;renderStudio()}
// K107: osan ▾ (nauhassa ja ruudukon otsikossa) avaa pienen listan, josta vaihtuu vain osassa soiva tahti. stVp = '' | 'n' nauhasta | 'r' ruudukon otsikosta. Lista on bodyssa, jotta nauhan vieritys ei leikkaa sitä.
let stVp='';
function stVpAuki(k,i){if(!ST.arr[i])return;const u=i!==stOsaI(ST);stVp=stVp===k&&!u?'':k;stSfx('uiSelect',.4);if(u){ST.slot=i;ST.bar=ST.arr[i].b;renderStudio()}try{stVpPiir(1)}catch(e){}}
function stVpKiinni(){stVp='';try{stVpPiir()}catch(e){}}
function stVpTee(f){stVpKiinni();stSfx('uiSelect',.4);f()}
function stVpH(st){const a=st.arr[stOsaI(st)];if(!a)return'';const n=barEmpty(st.p,a.b*16)?null:stVapaaT(st);
 return stBL().filter(b=>b===a.b||!barEmpty(st.p,b*16)).map(b=>'<button role="menuitemradio" aria-checked="'+(b===a.b)+'" class="p'+b+(b===a.b?' sel':'')+'" onclick="stVpTee(()=>stOsaTahti('+b+'))">'+LL('Tahti ','Bar ')+'<b>'+ST_AB[b]+'</b></button>').join('')+
  (n!=null?'<button role="menuitem" class="st-vu p'+n+'" onclick="stVpTee(()=>stOsaUusi('+n+'))" title="'+LL(ST_AB[n]+' alkaa '+ST_AB[a.b]+':n kopiona',ST_AB[n]+' starts as a copy of '+ST_AB[a.b])+'">＋ '/*nimi*/+LL('Uusi ','New ')+'<b>'+ST_AB[n]+'</b></button>':'')}
function stVpPiir(uusi){let e=/** @type {any} */($('st-vp'));const a=/** @type {any} */(stVp&&stOnStudio()&&!dlg&&!stKys?document.querySelector(stVp==='r'?'.st-rh.sel':'.st-nauha .sel .st-ne'):null);
 if(!a){stVp='';if(e&&e.remove)e.remove();return}
 if(!e){e=document.createElement('div');e.id='st-vp';e.onclick=x=>{if(x.target===e)stVpKiinni()};document.body.appendChild(e)}
 const h=stVpH(ST);e.innerHTML='<div role="menu"'+(h.split('<button').length>6?' class="kk"':'')+' aria-label="'+LL('Osassa soiva tahti','The bar this section plays')+'">'+h+'</div>';
 const r=(a.closest('.st-slot')||a).getBoundingClientRect(),v=e.firstChild;v.style.minWidth=Math.max(r.width,112)+'px';const al=innerHeight-r.bottom-12,yl=r.top-12,ylos=al<Math.min(v.offsetHeight,200)&&yl>al;
 v.style.maxHeight=Math.max(120,ylos?yl:al)+'px';v.style.left=Math.max(8,Math.min(r.left,innerWidth-v.offsetWidth-8))+'px';if(ylos)v.style.bottom=innerHeight-r.top+4+'px';else v.style.top=r.bottom+4+'px';
 if(uusi){const q=e.querySelector('.sel');if(q)q.focus({preventScroll:true})}}
// Esc sulkee ensin valikon tai kysymyksen, vasta sitten avautuu taukovalikko (js/meta.js)
function stEscKiinni(){if(!stOnStudio())return false;if(stVp){stVpKiinni();return true}if(stKys){stKysV(-1);return true}return false}
const stYlos=()=>{try{const p=$('panel');if(p)p.scrollTop=0}catch(e){}};
function stNAvaa(k){if(stKoe)stop();stNAuki=stNAuki===k?'':k;if(stNAuki==='ehd')stEhd={k:0,L:stArrKand()};stSfx('uiSelect',.4);renderStudio();stYlos()}
// ehdotus näytetään oman rakenteen vieressä; biisi vaihtuu vasta, kun pelaaja hyväksyy, ja oma rakenne jää talteen (ST.arrV)
function stEhdota(n){if(stKoe)stop();stEhd={k:0,n:n||0,L:stArrKand(n)};stNAuki='ehd';renderStudio()}
function stEhdSeur(){if(stKoe)stop();if(stEhd&&stEhd.L.length)stEhd.k=(stEhd.k+1)%stEhd.L.length;renderStudio()}
function stEhdKoe(arr){const oli=stKoe;if(oli)stop();else if(arr){play(ST);stKoe=arr}renderStudio()}
function stArrVaihda(arr){stop();stSnap();ST.arrV=ST.arr.map(stOsaKop);ST.arrO=1;ST.arr=arr.map(stOsaKop);ST.slot=0;ST.bar=ST.arr[0].b;stNAuki='';stSfx('unlock',.5);renderStudio()}
function stEhdOta(){const e=stEhd&&stEhd.L[stEhd.k];if(!e)return;stArrVaihda(e.arr);ST.apu=Object.assign({},ST.apu,{r:e.j});renderStudio();stYlos();if(typeof meToast==='function')meToast('<span>'+LL('Rakenne vaihtui. Aiempi rakenteesi on tallessa kohdassa 🪄 Ehdota.','The structure was changed. Your previous one is kept under 🪄 Suggest.')+'</span>')}
function stEhdPal(){if(Array.isArray(ST.arrV)&&ST.arrV.length){stArrVaihda(ST.arrV.slice(0,stMaxSlots()));stYlos()}}
// kysymys studion päällä (pelin oma dialogi jäisi HTML-paneelin alle)
function stKysy(t,x,o){stNFor=ST;stKys={t,x,o};renderStudio()}
function stKysV(i){const k=stKys&&stKys.o[i];stKys=null;if(k&&k[1])k[1]();renderStudio()}
const stKysH=()=>stKys?'<div class="st-ky" role="alertdialog" aria-modal="true"><div><b>'+stKys.t+'</b><p>'+stKys.x+'</p><div class="st-nrv">'+stKys.o.map((o,i)=>'<button class="'+(o[2]||'')+'" onclick="stKysV('+i+')">'+o[0]+'</button>').join('')+'</div></div></div>':'';
// Arvo tahti ja Mutatoi: varoitus oman työn pyyhkimisestä ja pienestä pistevähennyksestä
function stArvo(k){const b=ST.bar,on=!barEmpty(ST.p,b*16),mut=k==='mut',go=()=>{if(mut){const e=stSig(ST.p,b);if(!stMut())return;const j=stSig(ST.p,b),A=Object.assign({},ST.apu,{m:(ST.apu&&ST.apu.m|0)+1}),o=A.b&&A.b[b];if(o){const u={};ROWS.forEach(r=>{const x=(o[r.id]|0)^(e[r.id]|0)^(j[r.id]|0);if(x)u[r.id]=x});A.b=Object.assign({},A.b,{[b]:u})}ST.apu=A}else{stRandAll();ST.apu=Object.assign({},ST.apu,{b:Object.assign({},ST.apu&&ST.apu.b,{[b]:stSig(ST.p,b)})})}renderStudio()};
 if(mut&&!on){if(typeof meToast==='function')meToast('<span>'+LL('Tahti on vielä tyhjä: tee ensin muutama nuotti.','The bar is still empty: make a few notes first.')+'</span>');return}
 if(!on||ST.eik&&ST.eik[k]){go();return}
 stKysy(mut?LL('🧬 Mutatoidaanko tahti '+ST_AB[b]+'?','🧬 Mutate bar '+ST_AB[b]+'?'):LL('🎲 Arvotaanko tahti '+ST_AB[b]+' uusiksi?','🎲 Randomise bar '+ST_AB[b]+'?'),
  mut?LL('Kone siirtää, lisää tai poistaa jokaiselta soittimelta nuotin tai kaksi. Jokainen kerta vie biisistä pisteen ★, enintään kolme.','The machine moves, adds or removes a note or two on every instrument. Each time costs the track one point ★, three at most.'):LL('Tämä pyyhkii tahdin nuotit ja tekee tilalle satunnaiset. Arvottu tahti vie biisistä 3 pistettä ★, kunnes muokkaat sitä itse.','This wipes the notes of the bar and makes random ones. A random bar costs the track 3 points ★ until you edit it yourself.'),
  [[LL('Peruuta','Cancel'),null,''],[mut?LL('Mutatoi','Mutate'):LL('Pyyhi ja arvo','Wipe and randomise'),go,'main'],[LL('Kyllä, äläkä kysy enää tässä biisissä','Yes, and do not ask again for this track'),()=>{ST.eik=Object.assign({},ST.eik,{[k]:1});go()},'']])}
// tyylipohja korvaa koko biisin: kysytään ensin, jos biisissä on jo jotain
function stTplKysy(id){if(!ST_TPL[id])return;const go=()=>{stTplApply(id);ST.apu=null;ST.slot=0;ST.bar=ST.arr[0].b;renderStudio()};if(stBL().every(b=>barEmpty(ST.p,b*16))){go();return}
 stKysy(LL('🎼 Vaihdetaanko biisi pohjaan?','🎼 Replace the track with a template?'),LL('”'+ST_TPL[id].n+'” pyyhkii nuotit, rakenteen, soundit, tempon ja asteikon.','"'+ST_TPL[id].n+'" wipes the notes, structure, sounds, tempo and scale.'),[[LL('Pidä oma biisi','Keep my track'),null,''],[LL('Vaihda pohjaan','Use the template'),go,'main']])}
const stNB2=(t,fn,c,dis,ti)=>'<button class="'+(c||'')+'"'+(dis?' disabled':' onclick="'+fn+'"')+(ti?' title="'+ti+'"':'')+'>'+t+'</button>';
const stNmin=(arr,koe)=>{const K=stKanat();return'<div class="st-nm'+(koe?' koe':'')+'">'+arr.map(a=>{const o=stOff(a);return'<span class="p'+a.b+'"><b>'+ST_AB[a.b]+'</b>'+K.map(c=>'<u class="g-'+c+(o[c]?' x':stSoiK(c,a.b)?'':' ei')+'"></u>').join('')+'</span>'}).join('')+'</div>'};
const stNkB=(st,c)=>'<button class="st-nk'+(c||'')+(st.loop==='song'?' sel':'')+'" onclick="stLoop(\''+(st.loop==='song'?'bar':'song')+'\')" title="'+LL('Vaihda, soiko koko biisi vai vain valittu tahti','Switch between the whole track and the selected bar')+'"><small>'+LL('Soi','Plays')+'</small>'+(st.loop==='song'?LL('Koko biisi','Whole track'):LL('Tahti ','Bar ')+ST_AB[st.bar])+'</button>';
function stNauha(st){const I=stOsaI(st),ty=LL('tyhjä','empty');
 return'<div class="st-nauha">'+stNkB(st)+'<div class="st-nl" id="stnl">'+
  st.arr.map((a,i)=>{const o=stOff(a),soi=ST_KAN.filter(c=>stSoiK(c,a.b)&&!o[c]).map(c=>ST_KANN[c]);return'<div class="st-slot p'+a.b+(i===I?' sel':a.b===st.bar?' sama':'')+'"><button class="st-os" onclick="stOsa('+i+')" aria-label="'+LL('Osa ','Section ')+(i+1)+LL(', tahti ',', bar ')+ST_AB[a.b]+LL('. Soi: ','. Plays: ')+(soi.join(', ')||'–')+(i===I?LL('. Avaa kanavat','. Open the channels'):'')+'"><b>'+ST_AB[a.b]+'</b><i class="st-pi2">'+(barEmpty(st.p,a.b*16)?ty:stPipI(a))+'</i>'+(i===I?'<span>'+LL('Kanavat','Channels')+'</span>':'')+'</button>'+(i===I||!stMob()?'<button class="st-ne" onclick="stVpAuki(\'n\','+i+')" aria-haspopup="menu" aria-label="'+LL('Vaihda osan tahti','Change the bar of the section')+'" title="'+LL('Vaihda osan tahti','Change the bar of the section')+'">▾</button>':'')+'</div>'}).join('')+
  stMuut().concat(I<0&&barEmpty(st.p,st.bar*16)?[st.bar]:[]).map(b=>'<button class="st-nx p'+b+(b===st.bar?' sel':'')+'" onclick="setBar('+b+')"><b>'+ST_AB[b]+'</b><span>'+LL('ei soi','not in track')+'</span></button>').join('')+
  '</div><button class="st-nu st-nu1'+(stNAuki==='uusi'?' sel':'')+'" onclick="stNAvaa(\'uusi\')"><b>＋</b><span>'/*nimi*/+LL('Osa','Add')+'</span></button><button class="st-nu'+(stNAuki==='ehd'?' sel':'')+'" onclick="stNAvaa(\'ehd\')"><b>🪄</b><span>'+LL('Ehdota','Suggest')+'</span></button></div>'}
// rakenne ruudukkona: rivit ovat kanavia, sarakkeet osia
function stRak(st){const I=stOsaI(st),K=stKanat(),a=st.arr[I],muu=a?st.arr.map((q,k)=>q.b===a.b?k+1:0).filter(k=>k):[];
 return'<div class="st-rw"><div class="st-rg" style="--n:'+st.arr.length+';--k:'+K.length+'">'+stNkB(st,' st-rk')+st.arr.map((q,i)=>'<button class="st-rh p'+q.b+(i===I?' sel':'')+'" onclick="stVpAuki(\'r\','+i+')" aria-haspopup="menu" aria-label="'+LL('Osa ','Section ')+(i+1)+LL(', tahti ',', bar ')+ST_AB[q.b]+LL('. Vaihda tahti','. Change the bar')+'"><small>'+(i+1)+'</small><b>'+ST_AB[q.b]+'<i>▾</i></b></button>').join('')+
  '<button class="st-nu st-nu1" onclick="stNAvaa(\'uusi\')"'/*nimi*/+' aria-label="'+LL('Lisää osa','Add a section')+'"><b>＋</b></button>'+
  K.map(c=>'<div class="st-rl g-'+c+'">'+ST_KANN[c]+'</div>'+st.arr.map((q,i)=>{const on=!stOff(q)[c],so=stSoiK(c,q.b);return'<button class="st-rc g-'+c+(so?on?' on':'':' ei')+(i===I?' sel':'')+'" data-o="'+i+'" data-c="'+c+'" onclick="stKan('+i+',\''+c+'\')" aria-pressed="'+(so&&on)+'" aria-label="'+LL('Osa ','Section ')+(i+1)+', '+ST_KANN[c]+': '+(so?on?LL('soi','plays'):LL('ei soi','silent'):LL('ei nuotteja','no notes'))+'"></button>'}).join('')+'<i></i>').join('')+'</div></div>'+
  '<small class="st-nd">'+LL('Napauta ruutua: kanava soi tai vaikenee siinä osassa. Piste = tahdissa ei ole vielä sen kanavan nuotteja.','Tap a square: the channel plays or goes silent in that section. A dot = the bar has no notes for that channel yet.')+'</small>'+
  (a?'<div class="st-nrv"><span class="st-dim">'+LL('Osa ','Section ')+(I+1)+'</span>'+stNB2('◀','stOsaSiirra(-1)','',!I,LL('Siirrä aiemmaksi','Move earlier'))+stNB2('▶','stOsaSiirra(1)','',I>=st.arr.length-1,LL('Siirrä myöhemmäksi','Move later'))+stNB2(LL('Monista','Duplicate'),'stOsaMon()','',!stOsaT())+stNB2(LL('Poista osa','Remove'),'stOsaPois()','',st.arr.length<2)+stNB2(LL('🪄 Ehdota','🪄 Suggest'),"stNAvaa('ehd')")+'</div>'+
   (muu.length>1?'<small class="st-nd">'+LL('Tahti '+ST_AB[a.b]+' soi osissa '+stLst(muu)+'. Kun muutat sen nuotteja, muutos kuuluu niissä kaikissa.','Bar '+ST_AB[a.b]+' plays in sections '+stLst(muu)+'. When you change its notes, all of them change.')+'</small>':''):'')}
function stNBox(st){const x='<button class="st-nz" onclick="stNKiinni()" aria-label="'+LL('Sulje','Close')+'">✕</button>',mx=stMaxSlots(),H=(k,t)=>'<div class="st-box st-nb st-nb-'+k+'">'+x+t+'</div>',R=(l,t)=>'<div class="st-nrv"><span class="st-dim">'+l+'</span>'+t+'</div>';
 if(stNAuki==='osa')return stMob()?'':H('osa','<b>'+LL('Rakenne','Structure')+'</b>'+stRak(st));
 if(stNAuki==='uusi'){const T=stBL().filter(b=>!barEmpty(st.p,b*16)),n=stVapaaT(st),lk=stBL().find(b=>!stU(ST_PATREQ[b])),on=!barEmpty(st.p,st.bar*16);
  return H('uusi','<b>'+LL('Lisää osa biisin loppuun','Add a section to the end')+'</b> <small>'+st.arr.length+'/'+mx+LL(' paikkaa käytössä',' slots used')+'</small>'+
   (!stOsaT()?'<p>'+LL('Kaikki paikat ovat käytössä. Poista jokin osa'+(mx<8?' tai julkaise biisejä, niin paikkoja tulee lisää':'')+'.','All slots are in use. Remove a section'+(mx<8?' or release tracks to get more slots':'')+'.')+'</p>':
    (n!=null?R(LL('Uusi tahti','New bar'),(on?stNB2(LL('Tahti '+ST_AB[n]+', pohjana '+ST_AB[st.bar],'Bar '+ST_AB[n]+', based on '+ST_AB[st.bar]),'stOsaLis('+n+',\'kopio\')','main'):'')+stNB2(LL('Tahti '+ST_AB[n]+', tyhjä','Bar '+ST_AB[n]+', empty'),'stOsaLis('+n+',\'tyhja\')')):'')+
    (T.length?R(LL('Toista','Repeat'),T.map(b=>stNB2(LL('Tahti ','Bar ')+ST_AB[b],'stOsaLis('+b+')','p'+b)).join('')):''))+
   (lk!=null&&n==null?'<small>🔒 '+LL('Tahti ','Bar ')+ST_AB[lk]+LL(' vaatii: ',' requires: ')+stReq(ST_PATREQ[lk])+'</small>':''))}
 if(stNAuki==='ehd'){const E=stEhd||{k:0,L:[]},e=E.L[E.k],q=scoreTrack(st).q,sama=e&&e.j===JSON.stringify(st.arr),pal=Array.isArray(st.arrV)&&st.arrV.length&&JSON.stringify(st.arrV)!==JSON.stringify(st.arr);
  return H('ehd','<b>'+LL('🪄 Ehdotus rakenteeksi','🪄 Suggested structure')+'</b><p class="st-nv">'+(st.arrO?LL('Ehdotus pyyhkii rakenteen, jonka olet itse tehnyt. ','A suggestion wipes the structure you made yourself. '):'')+LL('Valmis rakenne vie biisistä 4 pistettä ★, kunnes muokkaat sitä itse. Mikään ei vaihdu ennen kuin hyväksyt.','A ready structure costs the track 4 points ★ until you edit it yourself. Nothing changes until you accept.')+'</p>'+
   (!e?'<p>'+LL('Tee ensin ainakin yksi tahti, niin siitä voi ehdottaa rakennetta.','Make at least one bar first, then a structure can be suggested from it.')+'</p>':
    R(LL('Oma nyt','Yours now')+' ★'+q,stNmin(st.arr))+R(LL('Ehdotus ','Suggestion ')+(E.L.length>1?(E.k+1)+'/'+E.L.length:'')+' ★'+e.q,stNmin(e.arr,!!stKoe&&stKoe===e.arr))+
    '<div class="st-nrv">'+stNB2(sama?LL('Tämä on jo käytössä','Already in use'):st.arrO?LL('Korvaa oma rakenteeni','Replace my structure'):LL('Ota ehdotus','Use this'),'stEhdOta()','main',sama)+stNB2(stKoe?LL('■ Seis','■ Stop'):LL('▶ Kuuntele ehdotus','▶ Listen to it'),'stEhdKoe(stEhd.L[stEhd.k].arr)')+(E.L.length>1?stNB2(LL('Näytä toinen','Show another'),'stEhdSeur()'):'')+stNB2(LL('Pidä oma','Keep mine'),'stNKiinni()')+
    [16,24].filter(n=>mx>=n).map(n=>stNB2(n+LL(' osaa',' sections'),'stEhdota('+n+')',E.n===n?'sel':'')).join('')+'</div>')+
   (pal?R(LL('Aiempi','Previous'),stNmin(st.arrV)+stNB2(LL('↩ Palauta tämä','↩ Restore this'),'stEhdPal()')):''))}
 return''}
// stFlat: sovitus → litteä kuvio (osien mykistykset leivottu sisään), pituus 16:n monikerta ja vähintään 32
function stFlat(st){const V=stView(st),p={},n=V.arr.length,len=Math.max(32,n*16);
 ROWS.forEach(r=>{const src=V.p[r.id];if(!src&&ST_BASE.indexOf(r.id)<0)return;const a=Array(len).fill(0);let any=0;
  for(let s=0;s<len;s++){const sl=V.arr[Math.floor(s/16)%n],off=stOff(sl);if(src&&src[sl.b*16+s%16]&&!off[ST_MG[r.id]]){a[s]=1;any=1}}
  if(any||ST_BASE.indexOf(r.id)>=0)p[r.id]=a});
 ST_DRR.forEach(r=>{if(!p[r])return;const a=Array(len).fill(0);let any=0;
  for(let s=0;s<len;s++){const sl=V.arr[Math.floor(s/16)%n];if(stOff(sl)[ST_MG[r]])continue;const v=stSub(V.p,r,sl.b*16+s%16);if(v){a[s]=v;any=1}}
  if(any)(p.sh=p.sh||{})[r]=a});
 // suodinkäyrät sovituspaikoittain (indeksi = paikka) ja basson kaiku; vain jos käytössä
 if(stSpOk('muuk')&&V.p.fc)['b','d'].forEach(w=>{const o=[];let any=0;for(let k=0;k<len/16;k++){const a=stFcGet(w,V.arr[k%n].b,V.p);o.push(a?a.slice():null);if(a)any=1}if(any)(p.fc=p.fc||{})[w]=o});
 if(stSpOk('ehon')&&V.p.bd){const b=stBdNorm(V.p.bd);if(b.on)p.bd=b}
 if(stAkOk()&&V.p.ak){const a=stAkNorm(V.p.ak);if(a.on)p.ak=stAkFlat(a,V.arr,len)}
 return p}
// stSwpFlat: tahtikohtaiset pyyhkäisyt → sovituksen paikkojen mukainen lista (julkaistuun biisiin)
function stSwpFlat(st){const V=stView(st),n=V.arr.length,len=Math.max(32,n*16)/16,o=[];
 for(let k=0;k<len;k++){const b=V.arr[k%n].b,s=Array.isArray(st.swp)?st.swp[b]:'off';o.push(ST_SWP[s]?s:'off')}return o}
// K82: äänikohtaiset pyyhkäisyt samaan tapaan sovituspaikoittain; null, jos laitetta tai pyyhkäisyjä ei ole
function stSvFlat(st){const v=st&&st.sv;if(!v||!stSpOk('hyd'))return null;const V=stView(st),n=V.arr.length,len=Math.max(32,n*16)/16,o={};
 ST_SVG.forEach(g=>{o[g]=[];for(let k=0;k<len;k++){const s=v[g]&&v[g][V.arr[k%n].b];o[g].push(ST_SWP[s]?s:'off')}});return o}
// stFill: täyttö tahdin viimeiselle neljäsosalle (askeleet 13–16): rumpurulla, tomit tai kläppitikitys
function stFill(){stNorm(ST);stSnap();if(stUusiT())stJatka('',1);const o=ST.bar*16,P=ST.p,tom=stSecOk('perc'),k=Math.floor(R(0,tom?3:2));
 ['snare','clap','tomh','toml','hat','ohat'].forEach(r=>{for(let i=12;i<16;i++){P[r][o+i]=0;const a=stShA(P,r);if(a)a[o+i]=0}});
 if(k===0)for(let i=12;i<16;i++)P.snare[o+i]=1;
 else if(k===1){[12,14].forEach(i=>P.clap[o+i]=1);[13,15].forEach(i=>P.snare[o+i]=1);P.hat[o+12]=1}
 else{P.tomh[o+12]=1;P.tomh[o+13]=1;P.toml[o+14]=1;P.toml[o+15]=1;P.snare[o+15]=1}
 renderStudio()}
// ---------- Tyylipohjat aloittelijalle: täyttävät tahdit, tempon, asteikon, soundit ja rakenteen; lukitut osat korvautuvat avoimilla ----------
// bars: tahti → {ryhmä: paketti-indeksi tai lista vaihtoehdoista (ensimmäinen avoin voittaa)}; sc: lista asteikkoja (ensimmäinen avoin); snd: soundi-indeksit
const ST_TPL={
 suomi:{n:LL('Suomisaundi-perus','Suomisaundi basics'),d:LL('Rullaava basso, napakka riffi, tarpeeksi outoa. Hyvä ensimmäinen pohja.','Rolling bass, a tight riff, weird enough. A good first template.'),bpm:148,sc:['frd'],key:0,w:62,sw:6,
  bars:[{drums:1,bass:0,lead:0},{drums:2,bass:2,lead:[3,0],perc:0,fx:1},{drums:[7,1],bass:[6,2],lead:[7,5],acid:[0],perc:2}],snd:{lead:[0],bass:[0]},swp:['up','arc','wob','up']},
 goa:{n:LL('Aamuliuku','Morning glide'),d:LL('Itämaista sävyä, liukuva happo ja leijuva padi.','Eastern flavour, a sliding acid line and a floating pad.'),bpm:145,sc:['arab','frd'],key:5,w:58,sw:0,
  bars:[{drums:1,bass:3,lead:11,acid:0,pad:[0]},{drums:11,bass:1,lead:[3,0],acid:[1,0],fx:3,pad:[1]},{drums:[12,0],bass:[6,3],lead:[9,3],acid:[5,1],perc:6}],snd:{lead:[3,2,0],bass:[2,0],acid:[0]},swp:['arc','up','arc','up']},
 psy:{n:LL('Yöpsy','Night psy'),d:LL('Synkkä, nopea ja tiheä: kireä asteikko, jyystävä basso.','Dark, fast and dense: a tense scale, grinding bass.'),bpm:152,sc:['hung','hm','frd'],key:2,w:68,sw:0,
  bars:[{drums:5,bass:1,lead:[10,3]},{drums:[11,5],bass:[7,4,0],lead:[7,0],acid:[3,0],fx:0},{drums:[8,2],bass:[7,1],lead:[9,3],acid:[3,0],perc:[2,1]}],snd:{lead:[4,3,0],bass:[4,2,0],acid:[2,0]},swp:['wob','up','dn','wob']},
 humppa:{n:LL('Humppatrance','Humppa trance'),d:LL('Humppakomppi ja iloinen riffi. Fanit hymyilevät, kriitikot hämmentyvät.','Humppa beat and a cheerful riff. Fans smile, critics get confused.'),bpm:143,sc:['hum','pen'],key:8,w:72,sw:14,
  bars:[{drums:3,bass:4,lead:1},{drums:3,bass:9,lead:[8,5,1],perc:4,fx:4}],snd:{lead:[1],bass:[1]},swp:['off','arc','off','arc']},
 suo:{n:LL('Hidas suosaundi','Slow bog sound'),d:LL('Leijuva, hypnoottinen ja rauhallinen. Padit ja pitkät sävelet.','Floating, hypnotic and calm. Pads and long notes.'),bpm:138,sc:['mol','dor','pen'],key:11,w:55,sw:0,
  bars:[{drums:[9,0],bass:[9,0],lead:[11,0],pad:[0]},{drums:[12,0],bass:[7,9,0],lead:[9,2,0],pad:[3,1],fx:[1]}],snd:{lead:[2,0],bass:[3,0]},swp:['up','arc','dn','arc']},
 // kierros 11: uudet pohjat
 kantele:{n:LL('Kanteleen kuutamo','Kantele moonlight'),d:LL('Helisevä kantele, leijuva padi ja kaukainen käki. Rauhallista, mutta ei nukuttavaa.','A ringing kantele, a floating pad and a distant cuckoo. Calm, but not sleepy.'),bpm:140,sc:['dor','pen'],key:4,w:48,sw:0,
  bars:[{drums:[13,0],bass:[10,9,0],lead:[13,0],pad:[5,0]},{drums:[16,12,0],bass:[12,9,0],lead:[13,3,0],pad:[6,5,0],fx:[8,7,1]},{drums:[13,0],bass:[9,0],lead:[13,0],pad:[7,5,0],perc:[8,0]}],snd:{lead:[12,2,0],bass:[8,3,0]},swp:['arc','up','arc','dn']},
 twisted:{n:LL('Väännetty vesuri','Twisted brush-cutter'),d:LL('Suomisaundin väännetty liidi: raastava, hyppelevä ja vähän vaarallinen.','The twisted lead of suomisaundi: rasping, jumpy and a little dangerous.'),bpm:150,sc:['hung','arab','frd'],key:9,w:76,sw:0,
  bars:[{drums:[1,0],bass:[1,0],lead:[15,10,0]},{drums:[2,1,0],bass:[11,1,0],lead:[15,14,0],acid:[8,7,0],perc:[9,0],fx:[0]},{drums:[8,2,0],bass:[7,1,0],lead:[17,15,3,0],acid:[9,7,0],perc:[9,2]}],snd:{lead:[13,4,0],bass:[4,2,0],acid:[4,2,0]},swp:['wob','up','wob','dn']},
 didge:{n:LL('Didge-meditaatio','Didge meditation'),d:LL('Didgeridoo-drone, hypnoottinen hitaus ja jaw harp. Tunnelmapohja pitkälle matkalle.','A didgeridoo drone, hypnotic slowness and a jaw harp. A mood base for a long journey.'),bpm:136,sc:['koko','mol','pen'],key:11,w:52,sw:0,
  bars:[{drums:[13,0],bass:[11,9,0],lead:[16,11,0]},{drums:[16,13,0],bass:[11,12,9,0],lead:[14,16,0],pad:[5,0],perc:[7,2,0]}],snd:{lead:[11,0],bass:[6,3,0]},swp:['up','arc','dn','arc']},
 lahio:{n:LL('Lähiöpolkka','Suburb polka'),d:LL('Jenkkaa, kuminauhabasso ja sielukas riffi. Parvekkeelta kuuluu hyväksyvä huuto.','Jenkka, a rubber-band bass and a soulful riff. An approving shout comes from the balcony.'),bpm:144,sc:['hum','pen'],key:8,w:70,sw:12,
  bars:[{drums:[14,3,0],bass:[13,4,0],lead:[1,8,0]},{drums:[14,3,0],bass:[13,10,0],lead:[14,1,0],perc:[9,0],fx:[9,4,1]}],snd:{lead:[1,0],bass:[7,1,0]},swp:['off','arc','off','arc']},
 acidam:{n:LL('Hapankaali-aamu','Sauerkraut morning'),d:LL('Happolinja johtaa: kuplivaa, liukuvaa ja hieman hapanta. Hyvä aamu!','The acid line leads: bubbly, sliding and slightly sour. Good morning!'),bpm:146,sc:['frd','hm'],key:3,w:66,sw:4,
  bars:[{drums:[1,0],bass:[10,0],lead:[0,3],acid:[7,0]},{drums:[11,5,0],bass:[10,1,0],lead:[7,0],acid:[8,7,0],fx:[2,0]},{drums:[8,2,0],bass:[1,0],lead:[3,0],acid:[9,8,7,0],perc:[2,0]}],snd:{lead:[3,0],bass:[2,0],acid:[4,2,0]},swp:['up','wob','arc','up']}};
function stTplApply(id){const T=ST_TPL[id];if(!T)return false;stNorm(ST);stSnap();const keep=ST.bar;
 T.bars.forEach((B,bi)=>{if(!stU(ST_PATREQ[bi]))return;ST.bar=bi;const off=bi*16;
  ROWS.forEach(r=>{for(let i=0;i<16;i++)ST.p[r.id][off+i]=0});ST_DRR.forEach(r=>stRtClr(r,off));
  for(const sec in B){if(!stSecOk(sec))continue;const c=[].concat(B[sec]).find(x=>PRE[sec][x]&&!PRE[sec][x].rand&&stU(PRE[sec][x].req));if(c!=null)stPut(presetBar(sec,c))}});
 ST.bar=keep;ST.bpm=T.bpm;ST.sc=T.sc.find(k=>ST_SC[k]&&stU(ST_SC[k].req))||'frd';ST.key=T.key;ST.w=T.w;ST.sw=T.sw;
 for(const k in T.snd){const c=T.snd[k].find(x=>ST_SND[k][x]&&stU(ST_SND[k][x].req));if(c!=null&&(k!=='acid'||stSecOk('acid')))ST.snd[k]=stSndCopy(k,c)}
 ST.swp=stBL().map(i=>ST_SWP[T.swp[i]]?T.swp[i]:'off');ST.sv=null;
 ST.arr=[{b:0,t:'drop'}];stArrAuto();return true}
// stEnergy: sovituksen osien energia 0–1 (soivien nuottien määrä)
function stEnergy(st){const V=stView(st);return V.arr.map(a=>{const m=stBarM(V.p,a.b*16,stOff(a));return st01(m.vo/70)})}
function stView(st){const p=st.p;let arr=Array.isArray(st.arr)&&st.arr.length?st.arr:null;
 if(!arr){arr=[];for(let b=0,n=patLen(p)/16;b<n;b++)arr.push({b,t:'drop'})}return{p,arr}}

// ================= Pisteytys: groove 20 + basso 18 + melodia 20 + outous 12 + sovitus 15 + miksaus 15 =================
function stBarM(p,o,off){
 const g=(r,i)=>{const a=p[r];return a&&a[o+i]&&!(off&&off[ST_MG[r]])?1:0},cnt=r=>{let c=0;for(let i=0;i<16;i++)c+=g(r,i);return c},m={};
 m.four=[0,4,8,12].filter(i=>g('kick',i)).length;m.exK=cnt('kick')-m.four;m.h=cnt('hat');
 m.oh=[2,6,10,14].filter(i=>g('ohat',i)).length;m.exO=cnt('ohat')-m.oh;
 m.bb=[4,12].filter(i=>g('snare',i)||g('clap',i)).length;m.sn=cnt('snare')+cnt('clap');m.hum=[2,6,10,14].filter(i=>g('snare',i)).length;
 m.perc=cnt('tomh')+cnt('toml')+cnt('cow')+cnt('shk')+cnt('wood');
 m.dr=['kick','hat','ohat','snare','clap','tomh','toml','cow','shk','wood'].filter(r=>cnt(r)).length;
 m.bOff=0;m.clash=0;m.bn=0;m.root=0;const bp=new Set(),beats=new Set();
 for(let q=0;q<4;q++){let s='';for(let j=0;j<4;j++){const i=q*4+j;let c='.';for(let b=0;b<ST_BR.length;b++)if(g(ST_BR[b],i)){c=b;bp.add(b);m.bn++;if(!b)m.root++;g('kick',i)?m.clash++:m.bOff++}s+=c}beats.add(s)}
 m.bp=bp.size;m.beats=beats.size;
 const mel=(pre,n)=>{const no=[],ds=new Set();let stack=0;
  for(let i=0;i<16;i++){let c=0,top=-1;for(let l=0;l<n;l++)if(g(pre+l,i)){c++;top=l;ds.add(l)}if(c)no.push([i,top]);if(c>2)stack++}
  let iv=0,gap=0;for(let k=1;k<no.length;k++){iv+=Math.abs(no[k][1]-no[k-1][1]);gap=Math.max(gap,no[k][0]-no[k-1][0]-1)}
  if(no.length)gap=Math.max(gap,no[0][0]+15-no[no.length-1][0]);
  return{n:no.length,d:ds.size,stack,iv:no.length>1?iv/(no.length-1):0,gap,odd:no.filter(x=>x[0]%2).length}};
 m.L=mel('l',8);m.A=mel('a',5);m.sl=cnt('asl');m.pad=cnt('pd0')+cnt('pd1')+cnt('pd2');
 m.fx=ST_FXR.reduce((a,r)=>a+cnt(r),0);m.acc=cnt('acc');m.hi=m.h+cnt('ohat')+cnt('shk');
 m.long=cnt('lsu');m.fill=0;{let c=0;for(let i=12;i<16;i++)if(g('snare',i)||g('clap',i)||g('tomh',i)||g('toml',i))c++;m.fill=c>=3?1:0}
 m.glit=cnt('glit');m.rt=0;m.rtE=0; // hienojaon lisäiskut: yhteensä ja tahdin viimeisellä neljäsosalla
 ST_DRR.forEach(r=>{if(off&&off[ST_MG[r]])return;for(let i=0;i<16;i++){const b=stBits(stSub(p,r,o+i));if(b){m.rt+=b;if(i>=12)m.rtE+=b}}});
 m.vo=0;m.crowd=0;for(let i=0;i<16;i++){let c=0;for(const r of ST_SNDR)c+=g(r,i);m.vo+=c;if(c>=6)m.crowd++}
 return m}
const st01=v=>Math.max(0,Math.min(1,v));
function stGroove(m,t){
 const s=.34*m.four/4-.04*Math.max(0,m.exK-3)+.14*(m.h>=4&&m.h<=12?1:m.h<4?m.h/4:Math.max(0,1-(m.h-12)/4))+.14*m.oh/4-.03*Math.max(0,m.exO-2)
  +.16*m.bb/2-.03*Math.max(0,m.sn-8)+.12*(m.perc?(m.perc<=8?1:Math.max(0,1-(m.perc-8)/6)):0)+.1*Math.min(1,m.dr/5);
 if(t){if(m.four<4)t.push(LL('Potku joka iskulle (neljä lattiaan) pitää tanssilattian liikkeessä.','A kick on every beat (four on the floor) keeps the dancefloor moving.'));
  if(m.exK>3)t.push(LL('Liikaa ylimääräisiä potkuja – lattia kompastuu.','Too many extra kicks – the floor trips.'));
  if(m.oh<3)t.push(LL('Välihaitsu iskujen väliin (tsss) tuo vauhtia.','An open hat between the beats (tsss) adds drive.'));
  if(m.h<4)t.push(LL('Lisää suljettua haitsua tikittämään.','Add some closed hi-hat to tick along.'));else if(m.h>12)t.push(LL('Haitsu tikittää joka askeleella – jätä siihen reikiä.','The hi-hat ticks on every step – leave some holes in it.'));
  if(m.bb<2)t.push(LL('Snare tai kläppi kakkoselle ja neloselle napakoittaa.','A snare or clap on beats two and four makes it snappy.'));
  if(m.sn>8)t.push(LL('Snarea ja kläppiä on jo konekiväärin verran.','There is already a machine gun\'s worth of snare and clap.'));
  if(!m.perc)t.push(stSecOk('perc')?LL('Ripaus perkussioita (tomi, ravistin, lehmänkello) elävöittää groovea.','A pinch of percussion (tom, shaker, cowbell) brings the groove to life.'):LL('Perkussiot avautuvat, kun julkaiset ensimmäisen biisin.','Percussion unlocks when you release your first track.'));
  else if(m.perc>8)t.push(LL('Perkussioita on kolinaksi asti – karsi.','So much percussion it is just clatter – trim it.'))}
 return st01(s)}
function stBassSc(m,t){
 const s=.5*Math.min(m.bOff,12)/12-.06*m.clash+.15*(m.bp>=2?1:0)+.15*Math.min(1,(m.beats-1)/2)+.2*(m.bn?Math.min(1,m.root/m.bn/.4):0);
 if(t){if(m.bOff<9)t.push(LL('Rullaava basso potkujen väleihin on genren selkäranka.','A rolling bass between the kicks is the backbone of the genre.'));
  if(m.clash>1)t.push(LL('Basso ja potku samalla askeleella puuroutuvat.','Bass and kick on the same step turn to mush.'));
  if(m.bp<2&&m.bn)t.push(LL('Kokeile bassoon toistakin säveltä.','Try another note in the bass, too.'));
  if(m.beats<2&&m.bn)t.push(LL('Basso toistaa samaa iskua neljästi – varioi yhtä iskua.','The bass repeats the same beat four times – vary one of them.'));
  if(m.bn&&m.root/m.bn<.4)t.push(LL('Basso harhailee: palaa useammin pohjanuottiin, kullanväriselle riville.','The bass wanders: come back to the root note more often, the golden row.'))}
 return st01(s)}
function stMelSc(m,t){
 const L=m.L.n?m.L:m.A,k=m.L.n?1:.7,n=L.n;let s=0;
 if(n)s=k*(.28*Math.max(0,1-Math.max(0,5-n,n-10)*.22)+.18*Math.min(L.d,4)/4+.14*(L.iv<.4?.3:L.iv<=3?1:Math.max(0,1-(L.iv-3)/3))+.1*(L.gap>=3?1:.2)+.1*(L.odd/n>=.15&&L.odd/n<=.7?1:.4))-.05*m.L.stack;
 if(m.A.n&&m.L.n)s+=.2*((m.A.n>=3&&m.A.n<=12?.7:.3)+(m.sl?.3:0));
 if(t){if(!m.L.n)t.push(LL('Liidimelodia puuttuu – piirrä riffi ylimmille riveille.','The lead melody is missing – draw a riff on the top rows.'));
  else{if(n<5)t.push(LL('Liidi on harva: 5–10 säveltä tahdissa toimii parhaiten.','The lead is sparse: 5–10 notes per bar works best.'));else if(n>10)t.push(LL('Liidi on liian täynnä – anna sen hengittää.','The lead is too crowded – let it breathe.'));
   if(L.d<4)t.push(LL('Käytä liidissä useampaa säveltä.','Use more different notes in the lead.'));
   if(L.iv>3.5)t.push(LL('Melodia loikkii holtittomasti – kokeile pienempiä askelia.','The melody jumps around wildly – try smaller steps.'));else if(L.iv<.4&&n>2)t.push(LL('Melodia junnaa yhdessä sävelessä.','The melody is stuck on one note.'));
   if(L.gap<3)t.push(LL('Jätä riffiin vähintään kolmen askeleen tauko: kysymys ja vastaus.','Leave a rest of at least three steps in the riff: question and answer.'));
   if(L.odd/n<.15)t.push(LL('Kaikki sävelet osuvat tasaiskuille – siirrä osa väleihin.','All the notes land on the even beats – move some in between.'));
   if(m.L.stack)t.push(LL('Kolme säveltä päällekkäin kuulostaa haitarilta, joka putosi portaissa.','Three notes stacked sounds like an accordion that fell down the stairs.'));}
  if(!m.A.n)t.push(stSecOk('acid')?LL('Happolinja liidin alle tuo syvyyttä (ja liu’ut hymyä).','An acid line under the lead adds depth (and the slides add a smile).'):LL('Parempi syntikka avaa happolinjan liidin kaveriksi.','A better synth unlocks an acid line to go with the lead.'));
  else if(!m.sl)t.push(LL('Lisää happolinjaan liuku (Liuku-rivi) – se on koko jutun suola.','Add a slide to the acid line (Slide row) – it is the salt of the whole thing.'))}
 return st01(s)}
const stPreC={};
function stCanned(p,used){let c=0;
 for(const sec in PRE)PRE[sec].forEach((pr,i)=>{if(pr.rand)return;const o=stPreC[sec+i]||(stPreC[sec+i]=presetBar(sec,i)),ks=Object.keys(o);
  if(ks.some(k=>o[k].some(v=>v))&&used.some(b=>ks.every(k=>o[k].every((v,j)=>v===((p[k]&&p[k][b*16+j])|0)))))c++});
 return c}
const stFpC=new WeakMap();
function stLeadStr(p,o){let s='',any=0;for(let i=0;i<16;i++){let c=0;for(let l=0;l<8;l++)if(p['l'+l]&&p['l'+l][o+i])c|=1<<l;s+=c.toString(36)+',';any|=c}return any?s:''}
function stReuse(p,used){const old=new Set();
 ((typeof S==='object'&&S&&S.tracks)||[]).slice(-12).forEach(t=>{if(!t||!t.p||!t.p.l0||t.p===p)return;let c=stFpC.get(t);
  if(!c){c=[];for(let o=0;o+16<=t.p.l0.length;o+=16){const s=stLeadStr(t.p,o);if(s)c.push(s)}stFpC.set(t,c)}c.forEach(s=>old.add(s))});
 return used.some(b=>{const s=stLeadStr(p,b*16);return s&&old.has(s)})?1:0}
function stDiff(p,a,b){let d=0;for(const k in p){const r=p[k];if(Array.isArray(r))for(let i=0;i<16;i++)if((r[a*16+i]|0)!==(r[b*16+i]|0))d++}return d}
// Laatu = sävellys × olosuhteet. Alle yhden kerroin laskee pisteitä suoraan. Yli yhden (laitteet, inspiraatio, kokemus) se hioo vain sitä, mitä sävellyksestä
// puuttuu täydestä, joten arpanappi ei enää nouse loppupelissä yli 90:n (K95, testaajan huomio 18.12.).
function stQ(raw,f){return Math.round(f<=1?raw*f:100-(100-raw)*Math.max(.5,1-(f-1)*1.2))}
function gearSum(){return S.gear.synth+S.gear.mon+S.gear.fx}
// K106: koneen apu vie vähän pisteitä. st.apu = {r: hyväksytty ehdotus (JSON), b: {tahti: arvotut nuotit}, m: mutatointien määrä}.
// Ehdotettu rakenne −4 ja arvottu tahti −3, ja vähennys pienenee, kun pelaaja muokkaa niitä itse. Mutatointi −1 kerta, enintään −3. Yhteensä enintään −10.
const stSig=(p,b)=>{const o={};ROWS.forEach(r=>{let v=0;const a=p[r.id];if(a)for(let i=0;i<16;i++)if(a[b*16+i])v|=1<<i;if(v)o[r.id]=v});return o},stBitN=v=>{let n=0;for(v=v>>>0;v;v&=v-1)n++;return n};
function stApuP(st){const A=st&&st.apu,o={n:0,L:[]};if(!A||typeof A!=='object')return o;let bs=0;
 if(typeof A.r==='string'){let R=null;try{R=JSON.parse(A.r)}catch(e){}if(Array.isArray(R)&&R.length){let d=Math.abs(R.length-st.arr.length);for(let i=0;i<Math.min(R.length,st.arr.length);i++){const x=stOff(R[i]),y=stOff(st.arr[i]);if((R[i]&&R[i].b)!==st.arr[i].b)d++;ST_KAN.forEach(c=>{if(!x[c]!==!y[c])d++})}
  const v=Math.max(0,4-d);if(v)o.L.push([v,LL('ehdotettu rakenne','suggested structure')])}}
 for(const b in A.b||{}){const x=A.b[b]||{},y=stSig(st.p,+b);if(!Object.keys(y).length||!st.arr.some(a=>a.b===+b))continue;let d=0;ROWS.forEach(r=>{d+=stBitN((x[r.id]|0)^(y[r.id]|0))});const v=Math.min(6-bs,Math.max(0,3-Math.floor(d/2)));if(v>0){bs+=v;o.L.push([v,LL('arvottu tahti ','random bar ')+ST_AB[b]])}}
 const u=Math.min(3,Math.max(0,A.m|0));if(u)o.L.push([u,LL('mutatointi','mutation')]);
 o.n=Math.min(10,o.L.reduce((a,x)=>a+x[0],0));return o}
const stApuH=ap=>ap&&ap.n?'<div class="st-apu">🤖 '+LL('Koneen apu vie ','Machine help costs ')+'<b>−'+ap.n+' ★</b>: '+ap.L.map(x=>x[1]+' −'+x[0]).join(', ')+'. '+LL('Muokkaa itse, niin rakenteen ja arvotun tahdin pisteet palautuvat.','Edit them yourself and the structure and random bar points come back.')+'</div>':'';
function scoreTrack(st){
 const V=stView(st),p=V.p,A=V.arr,n=A.length,w=(st.w==null?55:+st.w)/100,bpm=+st.bpm||148,I=stInfo(st),T={groove:[],bass:[],mel:[],weird:[],arr:[],mix:[]};
 const offOf=a=>stOff(a),mc={},M=A.map(a=>{const k=stOsaAvain(a);return mc[k]||(mc[k]=stBarM(p,a.b*16,offOf(a)))});
 // K108: vinkit tulevat osasta, jossa soi täysillä (ennen ensimmäisestä osasta, jolloin täyttö sai neuvoja, jotka eivät koskeneet biisiä). Rumpurulla nousussa on täyttö eikä pilaa groovea.
 const TY=stTyypit(p,A),avg=(fn,grp,tips,taytto)=>{const J=A.map((a,i)=>i).filter(i=>!offOf(A[i])[grp]);if(!J.length)return -1;const D=J.filter(i=>TY[i]==='drop'),t0=D.length?D[0]:J[0],v=J.map(i=>fn(M[i],i===t0?tips:null));
  if(taytto&&D.length){const d=J.reduce((s,i,x)=>TY[i]==='drop'?s+v[x]:s,0)/D.length;J.forEach((i,x)=>{const m=M[i];if(TY[i]!=='drop'&&m.fill&&(m.sn>8||m.exK>3))v[x]=Math.max(v[x],d)})}
  return v.reduce((s,x)=>s+x,0)/J.length};
 const sum=f=>M.reduce((a,m)=>a+f(m),0),used=[...new Set(A.map(a=>a.b))];
 let gr=avg(stGroove,'kick',T.groove,1),ba=avg(stBassSc,'bass',T.bass),me=avg(stMelSc,'lead',T.mel);
 if(gr<0){gr=0;T.groove.push(LL('Yhdessäkään osassa ei soi potku – avaa se rakenteessa ainakin yhteen osaan.','No kick plays in any section – switch it on for at least one section in the structure.'))}
 if(ba<0){ba=0;T.bass.push(LL('Yhdessäkään osassa ei soi basso – avaa se rakenteessa ainakin yhteen osaan.','No bass plays in any section – switch it on for at least one section in the structure.'))}
 if(me<0){me=0;T.mel.push(LL('Liidi on kiinni joka osassa – anna sen soida edes yhdessä.','The lead is off in every section – let it play in at least one.'))}
 // rumpukoneen hienojako: maltillinen täyttö tahdin lopussa palkitaan, lisäiskut joka paikassa rangaistaan
 const rtT=sum(m=>m.rt),rtE=sum(m=>m.rtE),rtO=rtT-rtE;
 if(rtT&&gr>=0){let ra=0;if(rtE>0&&rtE<=8*n)ra+=.08;if(rtO>6*n+3)ra-=Math.min(.25,.03*(rtO-6*n-3));if(rtE>12*n)ra-=.05*Math.min(4,(rtE/n-12)/3);gr=st01(gr+ra);
  if(rtO>6*n+3)T.groove.push(LL('Hienojakoa on joka paikassa – rumpukoneen väli-iskut toimivat täyttönä tahdin lopussa, ei jokaisen iskun välissä.','Subdivision is everywhere – the drum machine\'s in-between hits work as a fill at the end of a bar, not between every beat.'));else if(rtE>12*n)T.groove.push(LL('Loppuun on ripoteltu jo liikaa hienojakoa – anna täytön hengittää.','Too much subdivision is sprinkled at the end already – let the fill breathe.'))}
 const vo=sum(m=>m.vo)/n/16;
 // outous ja omaperäisyys
 const longN=sum(m=>m.long),sweepOn=A.some(a=>ST_SVG.some(g=>stSwpOf(st,a.b*16,g)!=='off')),fills=sum(m=>m.fill),en=M.map(m=>st01(m.vo/70));
 const fxa=sum(m=>m.fx)/n,canned=stCanned(p,used),reuse=stReuse(p,used),acidOn=sum(m=>m.A.n)>0,padOn=sum(m=>m.pad)>0,accN=sum(m=>m.acc);
 const spice=[I.sc!=='frd',(st.sw|0)>=8,I.k!==0,['lead','bass','acid'].some(k=>st.snd&&st.snd[k]&&(st.snd[k].pre|0)!==0),accN>0,padOn,sweepOn,longN>0].filter(Boolean).length;
 const fxs=fxa<=0?0:fxa<.5?fxa*2:fxa<=4?1:Math.max(0,1-(fxa-4)/4);
 let we=(.35*Math.max(0,1-Math.abs(w-.7)/.7)+.2*fxs+.15*Math.min(1,spice/3)+.3*Math.max(0,1-canned*.34-reuse*.5))*Math.min(1,vo/1.2);
 // erikoissoundit: Muuk 313 ja yhteistyön härö-paketti antavat pienen laatulisän
 const lN=sum(m=>m.L.n)>0,mu=(lN&&I.snd.lead.x==='muuk')||(sum(m=>m.bn)>0&&I.snd.bass.x==='muukb'),
  ha=(lN&&(I.snd.lead.x==='sirk'||I.snd.lead.x==='kuol'))||sum(m=>m.glit)>0||(st.odd|0)===1;
 if(mu)we+=.07;if(ha)we+=.06;
 if(w<.45)T.weird.push(LL('Liian siistiä! Suomisaundi kaipaa outoutta.','Too tidy! Suomisaundi needs weirdness.'));else if(w>.92)T.weird.push(LL('Outous karkasi käsistä – ihan pikkuisen vähemmän.','The weirdness got out of hand – just a tiny bit less.'));
 if(canned)T.weird.push(LL('Osa kuulostaa suoraan valmispaketilta – muokkaa siitä omasi (🧬 Mutatoi auttaa).','Part of it sounds straight from a ready-made pack – make it your own (🧬 Mutate helps).'));
 if(reuse)T.weird.push(LL('Tämä riffi on jo julkaistulla biisilläsi – fanit huomaavat kierrätyksen.','This riff is already in a track you released – fans will notice the recycling.'));
 if(!fxa)T.weird.push(stSecOk('fx')?LL('Ripottele tehosteita: zäppi, lintu tai hyttynen sinne tänne.','Sprinkle in effects: a zap, a bird or a mosquito here and there.'):LL('Efektilaatikko kaupasta avaa tehosteäänet (zäpit, linnut, höpinät).','The effects box from the shop unlocks effect sounds (zaps, birds, babble).'));
 else if(fxa>4)T.weird.push(LL('Tehosteita on sirkukseksi asti – vähempikin riittää.','There are enough effects for a circus – less would do.'));
 if(spice<2)T.weird.push(LL('Mausta: toinen asteikko tai soundi, hitunen swingiä tai eri sävellaji tekee biisistä oman.','Add spice: another scale or sound, a touch of swing or a different key makes the track your own.'));
 // sovitus
 let minD=99;for(let x=0;x<used.length;x++)for(let y=x+1;y<used.length;y++)minD=Math.min(minD,stDiff(p,used[x],used[y]));
 const patVar=used.length<2?0:(used.length>=3?1:.7)*Math.min(1,minD/6),types=new Set(TY),secVar=types.size>=3?1:types.size===2?.6:0;
 let tens=0,run=1,maxRun=1,empty=0,drops=0;
 A.forEach((a,i)=>{const o=offOf(a);if(!o.kick&&!o.bass)drops++;if(!M[i].vo)empty++;
  if(i){const b=A[i-1];if(TY[i]==='drop'&&/^(build|break|intro)$/.test(TY[i-1]))tens=1;run=stOsaAvain(a)===stOsaAvain(b)?run+1:1;maxRun=Math.max(maxRun,run)}});
 const shape=(TY[0]!=='drop'?.5:0)+(n>1&&(TY[n-1]==='outro'||TY[n-1]==='drop')?.5:0);
 const eRange=Math.max(...en)-Math.min(...en),eCurve=n>1?st01(eRange/.35):0,fillF=n>1?Math.min(1,fills/Math.max(1,Math.min(2,n/2))):0;
 const ar=(.88*(.22*Math.min(1,(n-1)/5)+.2*patVar+.2*secVar+.16*tens+.1*shape+.12*(n>1?(maxRun<3?1:.3):0))+.07*eCurve+.05*fillF-.15*empty-(drops/n<.3?.15:0))*Math.min(1,vo/1.2);
 if(n<4)T.arr.push(LL('Biisi on lyhyt: lisää osia ＋-napista. Hyvä kaari on kevyt alku → kaikki soi → hengähdys → kaikki soi.','The track is short: add sections with the ＋ button. A good arc is light start → everything plays → a breather → everything plays.'));
 if(used.length<2)T.arr.push(LL('Tee toinenkin tahti (B) ja lisää se biisiin omaksi osakseen – vaihtelu tuo pisteitä.','Make a second bar (B) and add it to the track as its own section – variety earns points.'));
 else if(minD<6)T.arr.push(LL('Tahdit ovat lähes samanlaisia – muuta toista reilummin.','The bars are almost the same – change one of them more boldly.'));
 if(types.size<2)T.arr.push(LL('Joka osassa soi sama: sulje rakenteessa kanavia joistakin osista, esimerkiksi basso alusta.','The same things play in every section: switch some channels off in some sections, for example the bass at the start.'));
 else if(!tens)T.arr.push(LL('Sulje potku tai basso yhdestä osasta ja päästä kaikki soimaan heti seuraavassa – siitä syntyy jännite.','Switch the kick or bass off in one section and let everything play right after – that creates tension.'));
 if(empty)T.arr.push(LL('Rakenteessa on hiljainen osa: siinä ei soi yksikään kanava.','The structure has a silent section: no channel plays in it.'));
 if(drops/n<.3)T.arr.push(LL('Liikaa haahuilua – tanssilattia haluaa potkun ja basson useampaan osaan.','Too much drifting – the dancefloor wants the kick and bass in more sections.'));
 if(maxRun>=3)T.arr.push(LL('Sama osa kolmesti putkeen puuduttaa.','The same section three times in a row is numbing.'));
 if(n>1&&eCurve<.6)T.arr.push(LL('Energiakäyrä on tasainen: sulje kanavia yhdestä osasta ja anna toisessa kaiken soida – kontrasti tuo jännitteen.','The energy curve is flat: switch channels off in one section and let everything play in another – contrast brings tension.'));
 if(!fills)T.arr.push(LL('Tee tahdin loppuun täyttö (🥁 Täyttö-nappi): rumpurulla ennen vaihdosta kertoo kuulijalle, että jotain tapahtuu.','Add a fill at the end of the bar (🥁 Fill button): a drum roll before the change tells the listener something is coming.'));
 if(!sweepOn&&(sum(m=>m.A.n)>0||sum(m=>m.L.n)>0))T.weird.push(LL('Kokeile suodinpyyhkäisyä (Soundit-laatikossa): liidin tai hapon suodin nousee tai laskee tahdin aikana.','Try a filter sweep (in the Sounds box): the lead or acid filter rises or falls during the bar.'));
 // miksaus
 const crowd=sum(m=>m.crowd)/n/16,clash=sum(m=>m.clash)/n,sn=I.snd,hasLow=sum(m=>m.four)>0&&sum(m=>m.bn)>0,hasMid=sum(m=>m.L.n+m.A.n+m.pad)>0,hasHi=sum(m=>m.hi)>0;
 const echo=sn.lead.dly+(acidOn?sn.acid.dly:0),harsh=(sn.lead.res>.9||acidOn&&sn.acid.res>.93)&&accN>4,boomy=sn.bass.cut>.85;
 const mx=(.3*(1-Math.min(1,crowd*2.5))+.2*Math.max(0,1-Math.min(1,clash/3)-(boomy?.3:0))+.2*((hasLow?1:0)+(hasMid?1:0)+(hasHi?1:0))/3
  +.15*Math.max(0,1-Math.max(0,142-bpm,bpm-154)/16)+.15*Math.max(0,1-Math.max(0,echo-1.1)*2-(harsh?.5:0)))*Math.min(1,vo/1.6)*(1-.6*st01((crowd-.3)/.4)); // K108: ruuhka vie ensin vain oman osansa; koko miksaus kärsii vasta, kun yli kolmannes askelista on täynnä
 if(crowd>.12)T.mix.push(LL('Puuroa! Liian monta ääntä samalla askeleella – karsi päällekkäisyyksiä.','Mush! Too many sounds on the same step – trim the overlaps.'));
 if(vo<1.6)T.mix.push(LL('Miksaus on ohut – biisissä soi vielä liian vähän.','The mix is thin – too little is playing in the track.'));
 if(clash>1)T.mix.push(LL('Potku ja basso tappelevat samasta tilasta.','The kick and bass are fighting over the same space.'));
 if(boomy)T.mix.push(LL('Basson suodin on niin auki, että se syö liidin tilan.','The bass filter is so open it eats the lead\'s space.'));
 if(!hasHi)T.mix.push(LL('Yläpää puuttuu: haitsut tai ravistin kirkastavat.','The top end is missing: hi-hats or a shaker will brighten it.'));
 if(!hasMid)T.mix.push(LL('Keskialue ammottaa tyhjänä – liidi, happo tai padi täyttää sen.','The midrange is a gaping void – a lead, acid or pad fills it.'));
 if(echo>1.1)T.mix.push(LL('Kaikua on niin paljon, että biisi kuulostaa uimahallilta.','There is so much echo the track sounds like a swimming hall.'));
 if(harsh)T.mix.push(LL('Resonanssi + aksentit viiltävät korvia – löysää jompaakumpaa.','Resonance + accents are slicing the ears – ease off one of them.'));
 if(bpm<142||bpm>154)T.mix.push(LL('Tempo toimii parhaiten noin 142–154 BPM.','The tempo works best at around 142–154 BPM.'));
 {const bd=stBdRead(st);if(bd&&sum(m=>m.bn)>0){if(bd.mix>.5)T.mix.push(LL('EHON-kaiku: pidä mix alle puolen, muuten ylä-basso hukkuu kaikuun.','EHON echo: keep the mix under half, or the upper bass drowns in the echo.'));else if(bd.fb>.6)T.mix.push(LL('EHON-kaiun palaute on korkealla – kaiku alkaa soida omiaan.','The EHON echo feedback is high – the echo starts playing on its own.'))}}
 const AK=stAkScore(st,A,used);if(AK.t)T.mix.push(AK.t);
 if(typeof S==='object'&&S&&S.gear&&!S.gear.mon&&T.mix.length)T.mix=[LL('Kirpparimonitoreilla miksausta ei kunnolla kuule – paremmat monitorit kertovat tarkat miksausvinkit.','You cannot really hear the mix on flea-market monitors – better monitors give you precise mixing tips.')];
 const parts=[['groove',LL('Groove','Groove'),gr,20],['bass',LL('Basso','Bass'),ba,18],['mel',LL('Melodia','Melody'),me,20],['weird',LL('Outous','Weirdness'),we,12],['arr',LL('Rakenne','Structure'),ar,15],['mix',LL('Miksaus','Mix'),mx,15]]
  .map(([id,nm,v,max])=>({id,n:nm,v:Math.round(st01(v)*max*10)/10,max,tips:T[id]}));
 const xb=stXBonus(st,A,used,sum(m=>m.bn)>0);
 const md=stMstD(st,parts),sa=stSmpBonus(st,p,used);
 const raw=Math.max(0,Math.min(100,parts.reduce((a,x)=>a+x.v,0)-canned*2+(mu?1.5:0)+(ha?1:0)+xb+md+sa+AK.b));
 const f=(0.7+0.05*gearSum())*(0.75+S.insp/400)*(1+Math.min(15,S.tracks.length)/100);
 const tips=[],ord=parts.slice().sort((a,b)=>a.v/a.max-b.v/b.max);
 for(let k=0;k<3&&tips.length<7;k++)ord.forEach(x=>{if(x.tips[k]&&tips.length<7&&tips.indexOf(x.tips[k])<0)tips.push(x.tips[k])});
 // ominaisuudet ja genre
 const attr={en:cl(25+(bpm-140)*2.2+vo*14+(drops/n)*18),ou:cl(w*55+st01(we)*45),ta:cl((st01(gr)*.6+st01(ba)*.4)*100),me:cl(st01(me)*100),
  hy:cl(25+(padOn?20:0)+(1-patVar)*20+st01(ba)*25+(acidOn?10:0))};
 const hum=sum(m=>m.hum)/n>=3||I.sc==='hum',dark=/^(frd|fry|hm)$/.test(I.sc);
 const genre=vo<.5?LL('Hiljaisuus','Silence'):hum?LL('Humppatrance','Humppa trance'):attr.ou>=82?LL('Sekopääsaundi','Madhead sound'):bpm>=156&&attr.en>=70?LL('Rytinämetsä','Racket forest'):padOn&&bpm<=143?LL('Suosaundi','Bog sound'):attr.me>=75&&!dark?LL('Aamusaundi','Morning sound'):dark&&attr.ta>=70?LL('Yömetsäjytä','Night forest thump'):LL('Perussuomisaundi','Plain suomisaundi');
 const ap=stApuP(st);
 return{raw:Math.round(raw),q:Math.max(0,stQ(raw,f)-ap.n),apu:ap,tips,parts,attr,genre,canned,reuse,mstD:Math.round(md*10)/10}}
// stXBonus: pieni laatubonus (enintään +3) Muuk 313 -suodinkäyristä ja EHON-kaiusta, kun niitä käytetään järkevästi
function stXBonus(st,A,used,hasBass){let b=0;
 try{const f=st&&st.p&&st.p.fc;
  if(f&&stSpOk('muuk')){const live=a=>a&&Math.max.apply(null,a)-Math.min.apply(null,a)>=.25,g=(w,x)=>stFcGet(w,x,st.p);
   if(hasBass&&used.some(x=>live(g('b',x))))b+=1.2;if(used.some(x=>live(g('d',x))))b+=.6;
   let c=0;for(let k=1;k<A.length;k++){const a=g('b',A[k-1].b),d=g('b',A[k].b);if(a&&d&&(live(a)||live(d))&&Math.abs(a[15]-d[0])<=.2)c++}if(c)b+=.6}
  const bd=hasBass?stBdRead(st):null;if(bd&&bd.mix>=.08&&bd.mix<=.5&&bd.fb<=.6)b+=.8}catch(e){b=0}
 return Math.min(3,b)}
const ST_ATTR={en:LL('Energia','Energy'),ou:LL('Outous','Weirdness'),ta:LL('Tanssittavuus','Danceability'),me:LL('Melodisuus','Melodiousness'),hy:LL('Hypnoosi','Hypnosis')};

// ================= Ääni: master (särö + kompressori), sidechain-väylä, viive, kaiku =================
let ac,master,nbuf,timer=null,stepIdx=0,nextT=0,cur=null,vol=1;
let stDuckL=null,stDuckLv=0; // K82: liidin väylä, jota Pumppu painaa
// K82 Pumppu (T.pmp / ST.pmp 0–3): potku painaa bassoa, happoa ja padia (b) sekä liidiä (l) ja päästää takaisin ajassa t. Taso 0 = vanha soundi.
const ST_PMP=[{b:.3,l:1,t:.115},{b:.18,l:.72,t:.16},{b:.08,l:.45,t:.2},{b:.03,l:.22,t:.25}];
let stDuck,stDly,stDlyIn,stRevIn,stCh={},stCurLen=16,stSlotNow=-1;
let stFcBus=null,stBdN=null,stBdKey='',stFcLive={b:0,d:0}; // suodinväylät (basso, rummut) ja EHON-bassokaiku
function actx(){
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();stAkN=null;stAkTaps={};stAkKey='';stAkCur=null;master=ac.createGain();
  const sh=ac.createWaveShaper(),c=ac.createDynamicsCompressor(),cu=new Float32Array(513),sr=+ac.sampleRate||44100;
  for(let i=0;i<513;i++){const x=i/256-1;cu[i]=Math.tanh(1.5*x)/Math.tanh(1.5)}
  sh.curve=cu;c.threshold.value=-12;c.knee.value=8;c.ratio.value=6;c.attack.value=.003;c.release.value=.14;
  master.connect(sh);sh.connect(c);stComp=c;
  // lopussa kevyt limitteri (katto ~ -2 dB): Kova-masterointi ja kasautuvat iskut eivät klippaa; kompressori ja tasot pysyvät ennallaan
  try{const lm=ac.createDynamicsCompressor();lm.threshold.value=-2;lm.knee.value=0;lm.ratio.value=20;lm.attack.value=.002;lm.release.value=.09;c.connect(lm);lm.connect(ac.destination)}catch(e){c.connect(ac.destination)}
  try{stAn=ac.createAnalyser();stAn.fftSize=256;stAn.smoothingTimeConstant=.78;c.connect(stAn)}catch(e){stAn=null}
  nbuf=ac.createBuffer(1,Math.floor(sr*1),sr);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  stDuck=ac.createGain();stDuck.connect(master);stDuckL=ac.createGain();stDuckL.connect(master);stDuckLv=0;
  // suodinväylät: basso → lowpass → stDuck, potku+rummut → lowpass → master (auki 20 kHz, kunnes käyrä ohjaa)
  stFcBus={b:stF('lowpass',20000,.707),d:stF('lowpass',20000,.707)};stFcBus.b.connect(stDuck);stFcBus.d.connect(master);stFcLive={b:0,d:0};
  // EHON-bassokaiku: suodetun basson haara → ylipäästö 200 Hz → lähetys → viive ⟲ (palaute, lowpass 3 kHz) → mix → stDuck. Kuiva basso ja sub kulkevat suoraan.
  {const hp=stF('highpass',200,.7),sd=ac.createGain(),dl=ac.createDelay(2),lp=stF('lowpass',3000,.5),fb=ac.createGain(),mx=ac.createGain();
   sd.gain.value=0;fb.gain.value=0;mx.gain.value=0;dl.delayTime.value=.3;
   stFcBus.b.connect(hp);hp.connect(sd);sd.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(mx);mx.connect(stDuck);
   stBdN={hp,send:sd,dly:dl,lp,fb,mix:mx};stBdKey=''}
  // tempoon tahdistettu viive
  stDlyIn=ac.createGain();stDly=ac.createDelay(1.5);const fb=ac.createGain(),lp=ac.createBiquadFilter(),dw=ac.createGain();
  stDly.delayTime.value=.3;fb.gain.value=.42;lp.type='lowpass';lp.frequency.value=2800;dw.gain.value=.5;
  stDlyIn.connect(stDly);stDly.connect(lp);lp.connect(fb);fb.connect(stDly);lp.connect(dw);dw.connect(master);
  // kaiku: kohinasta tehty impulssivaste
  stRevIn=ac.createGain();const cvn=ac.createConvolver(),rw=ac.createGain(),rn=Math.floor(sr*1.7),ir=ac.createBuffer(2,rn,sr);
  for(let ch=0;ch<2;ch++){const b=ir.getChannelData(ch);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*Math.pow(1-i/rn,2.6)}
  cvn.buffer=ir;rw.gain.value=.55;stRevIn.connect(cvn);cvn.connect(rw);rw.connect(master);
  const mk=(n,dst,dl,rv)=>{const g=ac.createGain(),o={in:g};g.connect(dst);
   if(dl!=null){o.dl=ac.createGain();o.dl.gain.value=dl;g.connect(o.dl);o.dl.connect(stDlyIn)}
   if(rv){o.rv=ac.createGain();o.rv.gain.value=rv;g.connect(o.rv);o.rv.connect(stRevIn)}stCh[n]=o};
  mk('kick',stFcBus.d);mk('drum',stFcBus.d,null,.07);mk('bass',stFcBus.b);mk('lead',stDuckL,.15,.12);mk('acid',stDuck,.15,.06);mk('pad',stDuck,null,.55);mk('fx',master,.3,.35)}
 acWake(ac);stMasterSync(true);return ac}
// masterin taso: kunnioittaa SETTINGS.mute/vol (myös kesken soiton) ja valitun masteroinnin (kompressori + taso)
let stComp=null;
function stMasterSync(now){if(!ac||!master)return;try{const c=cur||ST,m=ST_MST[c&&c.mst]||ST_MST.bal,sv=typeof SETTINGS==='object'&&SETTINGS&&isFinite(+SETTINGS.vol)?Math.max(0,+SETTINGS.vol):1,
  g=typeof SETTINGS==='object'&&SETTINGS&&SETTINGS.mute?0:.6*vol*sv*m.gain;
  if(now===true)master.gain.value=g;else if(Math.abs(master.gain.value-g)>.002)master.gain.setTargetAtTime(g,ac.currentTime,.02);
  if(stComp){stComp.threshold.value=m.th;stComp.ratio.value=m.ratio}}catch(e){}}
function env(g,t,v,d){g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d)}
function stEnvA(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d)}
function stO(type,f){const o=ac.createOscillator();o.type=type;if(f)o.frequency.value=f;return o}
function stF(type,f,q){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q||1;return b}
function stOut(n){const c=stCh[n]||stCh.drum||{in:master};return stAkCur?stAkTap(stAkCur,n,c):c.in}
// ---------- Emäs Akasha: stereokaiku (ping-pong), palaute-silmukassa HP + LP, LFO-modulaatio, rivikohtaiset lähetykset ----------
// Rakennetaan laiskasti vasta kun jokin biisi käyttää Akashaa (ei kuormaa muille). Rivin lähetys = rivin äänille oma tap-vahvistin (rivi|kanava), joka syöttää sekä kanavaa että Akashaa.
// Vain nollasta poikkeavat rivit saavat tapin, joten kustannus kasvaa vain käytettyjen rivien mukaan. Palaute ≤ 0,85 ja suodattimet silmukassa → kaiku ei karkaa.
let stAkN=null,stAkKey='',stAkCur=null,stAkTaps={};
function stAkBuild(){if(stAkN||!ac||!stDuck)return stAkN;
 const side=()=>{const dl=ac.createDelay(2.5),hp=stF('highpass',180,.707),lp=stF('lowpass',6000,.707),fb=ac.createGain(),lg=ac.createGain(),lf=stO('sine',.3),pan=typeof ac.createStereoPanner==='function'?ac.createStereoPanner():null;
  dl.delayTime.value=.3;fb.gain.value=0;lg.gain.value=0;lf.connect(lg);lg.connect(dl.delayTime);lf.start();dl.connect(hp);hp.connect(lp);lp.connect(fb);
  return{dl,hp,lp,fb,lg,lf,pan}},
 A=side(),B=side(),inn=ac.createGain(),out=ac.createGain();
 inn.gain.value=0;out.gain.value=0;A.lf.frequency.value=.31;B.lf.frequency.value=.43;
 inn.connect(A.dl);A.fb.connect(B.dl);B.fb.connect(A.dl);
 [A,B].forEach(x=>{if(x.pan){x.lp.connect(x.pan);x.pan.connect(out)}else x.lp.connect(out)});
 out.connect(stDuck);stAkKey='';stAkTaps={};stAkN={in:inn,out,A,B};return stAkN}
function stAkTap(cu,n,c){const N=stAkBuild();if(!N)return c.in;const k=cu.id+'|'+n;let t=stAkTaps[k];
 if(!t){const g=ac.createGain(),sd=ac.createGain();sd.gain.value=cu.lv;g.connect(c.in);g.connect(sd);sd.connect(N.in);t=stAkTaps[k]={g,sd,lv:cu.lv}}
 if(t.lv!==cu.lv){t.lv=cu.lv;t.sd.gain.setTargetAtTime(cu.lv,ac.currentTime,.02)}
 return t.g}
// kaiun asetukset askeleelle (vain kun jokin muuttuu): viive tahdistettu tempoon, sektion kertoimet setTargetAtTime-siirtyminä
function stAkStep(a,c,ts,d,i,m){if(!ac)return;
 if(!a){if(stAkN&&stAkKey!=='off')stAkOff(ts);return}
 const N=stAkBuild();if(!N)return;
 const s=stAkSecAt(a,c,i,m),iv=ST_AKIV.find(x=>x.s===a.iv)||ST_AKIV[4],T=Math.min(2.4,Math.max(.02,(iv.m||iv.s)*(+d>0?+d:.1))),fb=Math.min(ST_AKMAXFB,a.fb*s.fb),mx=Math.min(1.3,a.mix*s.mix*.85),on=s.on?1:0,
  key=[T.toFixed(4),fb.toFixed(3),mx.toFixed(3),on,a.hp,a.lp,a.w,a.mod].join('|');
 if(key===stAkKey)return;stAkKey=key;
 [N.A,N.B].forEach((x,k)=>{x.dl.delayTime.setTargetAtTime(T,ts,.05);x.fb.gain.setTargetAtTime(fb,ts,.06);x.hp.frequency.setTargetAtTime(a.hp,ts,.05);x.lp.frequency.setTargetAtTime(a.lp,ts,.05);
  x.lg.gain.setTargetAtTime(Math.min(T*.4,a.mod*.0035),ts,.1);if(x.pan)x.pan.pan.setTargetAtTime((k?1:-1)*a.w*.9,ts,.05)});
 N.in.gain.setTargetAtTime(on,ts,.012);N.out.gain.setTargetAtTime(mx,ts,.08)}
function stAkOff(ts){if(!stAkN)return;stAkKey='off';try{stAkN.in.gain.setTargetAtTime(0,ts,.02);stAkN.A.fb.gain.setTargetAtTime(0,ts,.1);stAkN.B.fb.gain.setTargetAtTime(0,ts,.1);stAkN.out.gain.setTargetAtTime(0,ts,.25)}catch(e){}}
function stAkNow(){if(!ac||!timer||cur!==ST)return;try{stAkKey='';const m=stMap(stepIdx);stAkStep(stAkRead(ST),ST,ac.currentTime+.01,60/stBpm(ST)/4,m.i,m)}catch(e){}}
function noise(t,type,freq,q,v,d,dst,a){const s=ac.createBufferSource(),f=stF(type,freq,q),g=ac.createGain();s.buffer=nbuf;a?stEnvA(g,t,a,v,d):env(g,t,v,d);
 s.connect(f);f.connect(g);g.connect(dst||stOut('drum'));s.start(t,Math.random()*.5);s.stop(t+d+(a||0)+.02);stDone(s,f,g)}
// äänisolmujen siivous: kun lähde loppuu, se ja sen apusolmut irrotetaan (ei kasaannu puhelimen muistiin); toimii myös OfflineAudioContextissa
function stDone(o){const ns=Array.prototype.slice.call(arguments,1);try{o.onended=()=>{try{o.disconnect();ns.forEach(n=>{if(n&&n.disconnect)n.disconnect()})}catch(e){}}}catch(e){}}
// pehmeä saturaatio: tanh-käyrä normalisoituna (±1 sisään → ±1 ulos), joten särö ei nosta huippua
const stSatC={};
function stSatCurve(k){return stSatC[k]||(stSatC[k]=(()=>{const c=new Float32Array(257),nm=Math.tanh(k);for(let i=0;i<257;i++)c[i]=Math.tanh(k*(i/128-1))/nm;return c})())}
// metallinen helähdys hateille: yksi korkea neliöaalto (kaistarajoitettu) kohinan päälle
function stPing(t,fr,v,d){const o=stO('square',fr),g=ac.createGain();env(g,t,v,d);o.connect(g);g.connect(stOut('kick'));o.start(t);o.stop(t+d+.01);stDone(o,g)}
// ---------- Rummut ja perkussiot ----------
// potku: pitch-verhokäyrä (napsahdus → runko → sub), pehmeä saturaatio rungossa ja kohinaklikki; ~6 solmua per isku
function kickS(t,v=1){const o=stO('sine'),g=ac.createGain(),sh=ac.createWaveShaper(),k=stOut('kick');sh.curve=stSatCurve(1.7);
 o.frequency.setValueAtTime(440,t);o.frequency.exponentialRampToValueAtTime(125,t+.02);o.frequency.exponentialRampToValueAtTime(52,t+.12);o.frequency.exponentialRampToValueAtTime(42,t+.26);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.36*v,t+.0015);g.gain.setValueAtTime(.36*v,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.26);
 o.connect(g);g.connect(sh);sh.connect(k);o.start(t);o.stop(t+.28);stDone(o,g,sh);noise(t,'bandpass',3200,.9,.1*v,.012,k);
 const P=ST_PMP[cur&&cur.pmp|0]||ST_PMP[0];
 if(stDuck){const d=stDuck.gain;d.cancelScheduledValues(t);d.setValueAtTime(P.b,t);d.linearRampToValueAtTime(1,t+P.t)}
 if(stDuckL&&(P.l<1||stDuckLv)){const d=stDuckL.gain;stDuckLv=P.l<1?1:0;d.cancelScheduledValues(t);d.setValueAtTime(P.l,t);d.linearRampToValueAtTime(1,t+P.t)}}
// virveli: kaksi kohinakerrosta (runko + sihinä), lyhyt napsahdus ja kolmio-oskillaattorin runko
function snareS(t,v=1){const dr=stOut('drum');noise(t,'bandpass',2000,.7,.58*v,.14,dr);noise(t,'highpass',6000,.8,.2*v,.09,dr);noise(t,'highpass',1500,.5,.24*v,.022,dr);
 const o=stO('triangle'),g=ac.createGain();o.frequency.setValueAtTime(250,t);o.frequency.exponentialRampToValueAtTime(160,t+.07);env(g,t,.36*v,.1);o.connect(g);g.connect(dr);o.start(t);o.stop(t+.11);stDone(o,g)}
// kläp: neljä kapeaa kohinapurskeetta (viimeinen pidempi) hieman eri taajuuksilla
function clapS(t,v=1){const dr=stOut('drum');for(let i=0;i<4;i++)noise(t+i*.0095,'bandpass',1350+i*90,1.1,.26*v,i<3?.016:.15,dr)}
// hatit: ylipäästetty kohina + yksi metallinen neliöaaltohelähdys
function hatS(t,v=1){noise(t,'highpass',7800,.9,.27*v,.034,null,.0008);stPing(t,7300,.045*v,.03)}
function ohatS(t,v=1){noise(t,'highpass',6400,.9,.14*v,.19,null,.0008);stPing(t,6100,.032*v,.14)}
function tomS(t,hi,v=1){const f=hi?205:132,o=stO('sine'),g=ac.createGain();o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);o.frequency.exponentialRampToValueAtTime(f*.72,t+.22);
 env(g,t,.5*v,.23);o.connect(g);g.connect(stOut('drum'));o.start(t);o.stop(t+.25)}
function cowS(t,v=1){const f=stF('bandpass',860,2.5),g=ac.createGain();stEnvA(g,t,.002,.3*v,.17);[545,812].forEach(fr=>{const o=stO('square',fr);o.connect(f);o.start(t);o.stop(t+.2)});f.connect(g);g.connect(stOut('drum'))}
function shkS(t,v=1){noise(t,'bandpass',7200,1.3,.13*v,.05,null,.012)}
// ---------- Basso, liidi, happo, padi ----------
function bassS(t,d,semi,sn,v=1,gl,fm=1){sn=sn||ST_SND.bass[0];if(sn.x==='didg'&&!gl)return stDidgS(t,d,82.41*Math.pow(2,semi/12),sn,v);if(sn.x==='dyyn'&&!gl)return stDyynS(t,d,82.41*Math.pow(2,semi/12),sn,v);const fr=82.41*Math.pow(2,semi/12),o=stO(sn.wv,fr),s=stO('sine',fr),sg=ac.createGain(),f=stF('lowpass',900,1+sn.res*13),g=ac.createGain(),hold=gl?gl.n*d:0,len=hold+d*(.55+sn.dec*.42),
  o2=sn.wv==='sine'||sn.x==='muukb'?null:stO(sn.wv,fr),sh=ac.createWaveShaper(); // kevyt unison (+9 snt) ja pehmeä saturaatio suotimen jälkeen
 if(o2)o2.detune.value=9;sh.curve=stSatCurve(1.4);
 if(gl){const f2=82.41*Math.pow(2,gl.semi/12),t1=t+hold,t0=Math.max(t+.01,t1-Math.min(hold*.6,d*.9));[o,s,o2].forEach(x=>{if(!x)return;x.frequency.setValueAtTime(fr,t0);x.frequency.exponentialRampToValueAtTime(f2,t1)})}
 f.frequency.setValueAtTime(fm===1?220+sn.cut*sn.cut*3800:(220+sn.cut*sn.cut*3800)*fm*fm,t);f.frequency.exponentialRampToValueAtTime(95,t+len*.9);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.27*v,t+.004);g.gain.setValueAtTime(.27*v,t+len*.55);g.gain.exponentialRampToValueAtTime(.001,t+len);
 if(sn.x==='muukb'){const m=stO('sine',fr*3.01),mg=ac.createGain(),l=stO('sine',.4),lg=ac.createGain();mg.gain.value=fr*.7;m.connect(mg);mg.connect(o.frequency);lg.gain.value=500;l.connect(lg);lg.connect(f.frequency);m.start(t);m.stop(t+len+.02);l.start(t);l.stop(t+len+.02)}
 sg.gain.value=.55;o.connect(f);if(o2)o2.connect(f);f.connect(sh);sh.connect(g);s.connect(sg);sg.connect(g);g.connect(stOut('bass'));o.start(t);o.stop(t+len+.02);s.start(t);s.stop(t+len+.02);
 if(o2){o2.start(t);o2.stop(t+len+.02)}stDone(o,o2,s,sg,f,sh,g)}
// ---------- Erikoisäänet: Muuk 313 (kuiske) ja Riekon härö-liidit ----------
// Muuk 313: kaksi hiukan irti virittynyttä sahaa, FM-kuiske, rengasmodulaatio ja hidas resonoiva suodinpyyhkäisy
function stMuukS(t,fr,d,sn,v,fm){const len=d*(1.1+sn.dec*3.2),f=stF('lowpass',500,8+sn.res*12),g=ac.createGain(),mix=ac.createGain(),rg=ac.createGain(),
  o1=stO('sawtooth',fr),o2=stO('sawtooth',fr),fo=stO('sine',fr*2.004),fg=ac.createGain(),ro=stO('sine',fr*1.4983),lf=stO('sine',.31+Math.random()*.1),lg=ac.createGain();
 o1.detune.value=-13;o2.detune.value=15;fg.gain.value=fr*(.5+sn.cut*.8);fo.connect(fg);fg.connect(o1.frequency);
 rg.gain.value=0;ro.connect(rg.gain);o1.connect(f);o2.connect(f);f.connect(mix);f.connect(rg);rg.connect(mix);mix.gain.value=.8;
 lg.gain.value=650*fm;lf.connect(lg);lg.connect(f.frequency);
 f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(Math.min(9000,(900+sn.cut*3200)*fm),t+len*.55);f.frequency.exponentialRampToValueAtTime(380,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.13*v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+len);mix.connect(g);g.connect(stOut('lead'));
 [o1,o2,fo,ro,lf].forEach(o=>{o.start(t);o.stop(t+len+.05)});
 noise(t,'bandpass',3400,9,.045*v,len*.9,stOut('lead'),.08)}
// Sirkkelikuoro: viisi ulvovaa sahaa, kaksi vokaalisuodinta ja 36 Hz:n sirkkelikatko
function stSirkS(t,fr,d,sn,v){const len=d*(.9+sn.dec*1.6),g=ac.createGain(),gl=ac.createGain(),lf=stO('square',36),lg=ac.createGain(),fs=[[700,6],[1750,8]].map(([hz,q])=>{const f=stF('bandpass',hz,q);f.frequency.setValueAtTime(hz,t);f.frequency.linearRampToValueAtTime(hz*(1.5+sn.cut),t+len*.7);f.connect(gl);return f});
 lg.gain.value=.5;gl.gain.value=.5;lf.connect(lg);lg.connect(gl.gain);
 [-30,-14,0,17,33].forEach(c=>{const o=stO('sawtooth',fr);o.detune.value=c;fs.forEach(f=>o.connect(f));o.start(t);o.stop(t+len+.05)});
 gl.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.13*v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('lead'));lf.start(t);lf.stop(t+len+.05)}
// Kuolinkorahdus: kantti, joka putoaa oktaavin alas, rahisee kohinaa ja katkeaa kolmeksi pätkäksi
function stKuolS(t,fr,d,sn,v){const len=d*(.8+sn.dec*1.4),o=stO('square'),f=stF('bandpass',1200,6+sn.res*8),g=ac.createGain();
 o.frequency.setValueAtTime(fr*1.5,t);o.frequency.exponentialRampToValueAtTime(fr*.5,t+len);f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(260,t+len);
 g.gain.setValueAtTime(.0001,t);for(let k=0;k<3;k++){const a=t+len*k/3;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(.12*v*(1-k*.2),a+.012);g.gain.exponentialRampToValueAtTime(.002,a+len/3*.85)}
 o.connect(f);f.connect(g);g.connect(stOut('lead'));o.start(t);o.stop(t+len+.05);noise(t,'highpass',2500,2,.07*v,len,stOut('lead'))}
// Munniharppu: matala sahalanka, jonka vokaalisuodin "vau-vau"-pyyhkii kahdesti nuotin aikana + napsahdus alussa
function stJawS(t,fr,d,sn,v){const len=d*(.8+sn.dec*1.5),o=stO('sawtooth',fr*.5),f=stF('bandpass',fr*3,5+sn.res*8),g=ac.createGain(),l=stO('sine',3.2+sn.cut*3),lg=ac.createGain();
 lg.gain.value=fr*2.2;l.connect(lg);lg.connect(f.frequency);f.frequency.setValueAtTime(fr*3,t);f.frequency.linearRampToValueAtTime(fr*7,t+len*.5);f.frequency.linearRampToValueAtTime(fr*3.5,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.27*v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(f);f.connect(g);g.connect(stOut('lead'));o.start(t);o.stop(t+len+.05);l.start(t);l.stop(t+len+.05);
 noise(t,'bandpass',2200,3,.05*v,.02,stOut('lead'))}
// Kanteleen helmi: kolme sointia (perus, kaksoisoktaavi ja kirkas ylä) + kohinaisku; ei viritä, vaan helisee
function stKantS(t,fr,d,sn,v){const len=d*(1.3+sn.dec*2.4),g=ac.createGain(),f=stF('lowpass',700+sn.cut*5200,.8);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.14*v,t+.003);g.gain.exponentialRampToValueAtTime(.001,t+len);f.frequency.setValueAtTime(1500+sn.cut*7000,t);f.frequency.exponentialRampToValueAtTime(500,t+len);
 [[fr,sn.wv==='square'?'square':'triangle',1],[fr*2.004,'sine',.55],[fr*3.01,'sine',.3]].forEach(([fq,ty,a])=>{const o=stO(ty,fq),og=ac.createGain();og.gain.value=a;o.connect(og);og.connect(f);o.start(t);o.stop(t+len+.05)});
 f.connect(g);g.connect(stOut('lead'));noise(t,'bandpass',4200,2,.06*v,.012,stOut('lead'))}
// Väännetty liidi (suomisaundin twisted lead): kaksi irti virittynyttä sahaa, kaareva särö, nopea pitch-liuku ylös ja rämisevä FM
let stTwC=null;
function stTwistS(t,fr,d,sn,v,fm){if(!stTwC){stTwC=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;stTwC[i]=Math.tanh(3.2*x+.6*x*x)}}
 const len=d*(.8+sn.dec*1.8),sh=ac.createWaveShaper(),f=stF('lowpass',500,4+sn.res*14),g=ac.createGain(),m=stO('sine',fr*1.5),mg=ac.createGain();
 sh.curve=stTwC;mg.gain.value=fr*(.3+sn.cut*.9);m.connect(mg);
 [-18,16].forEach(c=>{const o=stO('sawtooth');o.detune.value=c;o.frequency.setValueAtTime(fr*.5,t);o.frequency.exponentialRampToValueAtTime(fr,t+.05);mg.connect(o.frequency);o.connect(sh);o.start(t);o.stop(t+len+.05)});
 sh.connect(f);f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(Math.min(10000,(900+sn.cut*sn.cut*5200)*(fm||1)),t+d*.25);f.frequency.exponentialRampToValueAtTime(420,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.1*v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);f.connect(g);g.connect(stOut('lead'));m.start(t);m.stop(t+len+.05)}
// Didgeridoo-drone: matala kantti + sub, hidas vokaalisuodin-wobble ja puhallusrahina; kestää koko nuotin
function stDidgS(t,d,fr,sn,v){const len=d*(.9+sn.dec*.6),o=stO('sawtooth',fr),s=stO('sine',fr*.5),f=stF('lowpass',420+sn.cut*500,3+sn.res*7),g=ac.createGain(),sg=ac.createGain(),l=stO('sine',2.6+sn.cut*2.4),lg=ac.createGain();
 lg.gain.value=300+sn.cut*300;l.connect(lg);lg.connect(f.frequency);sg.gain.value=.5;o.connect(f);s.connect(sg);sg.connect(g);f.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.28*v,t+.05);g.gain.setValueAtTime(.28*v,t+len*.6);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('bass'));
 [o,s,l].forEach(x=>{x.start(t);x.stop(t+len+.03)});noise(t,'bandpass',900,2,.03*v,len*.8,stOut('bass'),.08)}
function leadS(t,semi,w,d,sn,v=1,fm=1){sn=sn||ST_SND.lead[0];w=w||0;const fr=329.63*Math.pow(2,semi/12);
 if(sn.x==='muuk')return stMuukS(t,fr,d,sn,v,fm);if(sn.x==='sirk')return stSirkS(t,fr,d,sn,v);if(sn.x==='kuol')return stKuolS(t,fr,d,sn,v);
 if(sn.x==='jaw')return stJawS(t,fr,d,sn,v);if(sn.x==='kant')return stKantS(t,fr,d,sn,v);if(sn.x==='twist')return stTwistS(t,fr,d,sn,v,fm);
 if(sn.x==='mohi')return stMohiS(t,fr,d,sn,v,fm);if(sn.x==='liek')return stLiekS(t,fr,d,sn,v);if(sn.x==='poro')return stPoroS(t,fr,d,sn,v);if(sn.x==='betk')return stBetkS(t,fr,d,sn,v);if(sn.x==='olio')return stOlioS(t,fr,d,sn,v);if(sn.x==='kangas')return stKangS(t,fr,d,sn,v);if(sn.x==='modem')return stModeS(t,fr,d,sn,v);
 const fat=typeof S==='object'&&S&&S.gear&&S.gear.synth>=2,f=stF('lowpass',400,2+sn.res*15+w*5),g=ac.createGain();
 const len=d*(.7+sn.dec*2.6),top=Math.min(12000,(500+sn.cut*sn.cut*5200+Math.random()*w*1500)*fm),bend=Math.random()<w*.5?rnd([.5,2,1.5,.75]):0,alt=Math.random()<w*.3;
 const oscs=[],mk=det=>{const o=stO(alt?(sn.wv==='square'?'sawtooth':'square'):sn.wv);o.detune.value=det;oscs.push(o);
  if(bend){o.frequency.setValueAtTime(fr*bend,t);o.frequency.exponentialRampToValueAtTime(fr,t+d*.6)}else o.frequency.value=fr;o.connect(f);o.start(t);o.stop(t+len+.05)};
 mk(0);mk(fat?11:5); // kevyt unison: parempi syntikka levittää äänen enemmän (11 snt), perussyntikka vain hiukan (5 snt)
 f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(top,t+d*.3);f.frequency.exponentialRampToValueAtTime(450,t+len);
 env(g,t,(fat?.1:.085)*v,len);f.connect(g);g.connect(stOut('lead'));stDone(oscs[0],f,g)}
function acidS(t,semi,d,sn,v=1,acc,from,fm=1){sn=sn||ST_SND.acid[0];const fr=164.81*Math.pow(2,semi/12),o=stO(sn.wv),f=stF('lowpass',400,3+sn.res*19),g=ac.createGain(),len=d*(.6+sn.dec*1.2)*(from!=null?1.3:1);
 if(from!=null){o.frequency.setValueAtTime(164.81*Math.pow(2,from/12),t);o.frequency.exponentialRampToValueAtTime(fr,t+d*.55)}else o.frequency.value=fr;
 f.frequency.setValueAtTime(Math.min(12000,(260+sn.cut*sn.cut*4200)*(acc?1.9:1)*fm),t);f.frequency.exponentialRampToValueAtTime(140,t+len);
 env(g,t,.15*v,len);o.connect(f);f.connect(g);g.connect(stOut('acid'));o.start(t);o.stop(t+len+.03)}
function padS(t,semis,dur,v=1,fm=1,fm2=0){fm2=fm2||fm;const q1=fm*fm,q2=fm2*fm2,f=stF('lowpass',600,1.5),g=ac.createGain();f.frequency.setValueAtTime(500*q1,t);f.frequency.linearRampToValueAtTime(1500*(q1+q2)/2,t+dur*.5);f.frequency.linearRampToValueAtTime(600*q2,t+dur*1.1);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05*v,t+dur*.35);g.gain.setValueAtTime(.05*v,t+dur*.75);g.gain.linearRampToValueAtTime(.0001,t+dur*1.15);
 semis.forEach(s=>[-8,8].forEach(det=>{const o=stO('sawtooth',164.81*Math.pow(2,s/12));o.detune.value=det;o.connect(f);o.start(t);o.stop(t+dur*1.2)}));f.connect(g);g.connect(stOut('pad'))}
// ---------- Tehosteet ----------
const ST_VOW=[[800,1200],[500,1900],[300,2300],[500,900],[320,800],[700,1700],[450,1500]];
function zapS(t,v=1){const o=stO('sawtooth'),f=stF('lowpass',3500,10),g=ac.createGain();o.frequency.setValueAtTime(3200,t);o.frequency.exponentialRampToValueAtTime(90,t+.2);
 f.frequency.setValueAtTime(4000,t);f.frequency.exponentialRampToValueAtTime(220,t+.2);env(g,t,.13*v,.22);o.connect(f);f.connect(g);g.connect(stOut('fx'));o.start(t);o.stop(t+.25)}
function laughS(t,v=1){const f0=380+Math.random()*120;for(let k=0;k<5;k++){const tt=t+k*.092,fr=f0*Math.pow(.93,k),o=stO('sawtooth'),f=stF('bandpass',1050,3),g=ac.createGain();
  o.frequency.setValueAtTime(fr*1.25,tt);o.frequency.exponentialRampToValueAtTime(fr*.8,tt+.07);stEnvA(g,tt,.012,.22*v,.06);o.connect(f);f.connect(g);g.connect(stOut('fx'));o.start(tt);o.stop(tt+.1)}}
function voxS(t,v=1){const f0=100+Math.random()*60,o=stO('sawtooth'),g=ac.createGain(),seg=.15;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*(.8+Math.random()*.6),t+seg*3);
 [0,1].forEach(k=>{const f=stF('bandpass',800,7);for(let j=0;j<4;j++){const vw=rnd(ST_VOW)[k];j?f.frequency.linearRampToValueAtTime(vw,t+j*seg):f.frequency.setValueAtTime(vw,t)}o.connect(f);f.connect(g)});
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.4*v,t+.03);g.gain.setValueAtTime(.4*v,t+seg*2.6);g.gain.linearRampToValueAtTime(.0001,t+seg*3.2);g.connect(stOut('fx'));o.start(t);o.stop(t+seg*3.3)}
function birdS(t,v=1){for(let k=0;k<3;k++){const tt=t+k*.075,fr=2300+Math.random()*900,o=stO('sine'),g=ac.createGain();o.frequency.setValueAtTime(fr,tt);o.frequency.exponentialRampToValueAtTime(fr*1.7,tt+.03);o.frequency.exponentialRampToValueAtTime(fr*1.1,tt+.06);
  stEnvA(g,tt,.006,.09*v,.05);o.connect(g);g.connect(stOut('fx'));o.start(tt);o.stop(tt+.08)}}
// Käki: kaksi pehmeää sinisävelkellertoa (laskeva terssi), toinen hieman lyhyempi
function cukS(t,v=1){const f0=700+Math.random()*80;[[0,f0*1.19,.17],[.23,f0,.2]].forEach(([dt,fr,dd])=>{const tt=t+dt,o=stO('sine'),g=ac.createGain();o.frequency.setValueAtTime(fr*1.04,tt);o.frequency.exponentialRampToValueAtTime(fr,tt+.04);
  g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(.16*v,tt+.02);g.gain.setValueAtTime(.16*v,tt+dd*.6);g.gain.exponentialRampToValueAtTime(.001,tt+dd);o.connect(g);g.connect(stOut('fx'));o.start(tt);o.stop(tt+dd+.02)})}
// Puuklonks: lyhyt puinen napsahdus, kaksi sointia ja kohinaisku
function woodS(t,v=1){const f=stF('bandpass',1500,6),g=ac.createGain();stEnvA(g,t,.001,.32*v,.07);[1180,1790].forEach(fr=>{const o=stO('sine',fr);o.frequency.setValueAtTime(fr*1.06,t);o.frequency.exponentialRampToValueAtTime(fr,t+.015);o.connect(f);o.start(t);o.stop(t+.09)});f.connect(g);g.connect(stOut('drum'));noise(t,'highpass',3000,1,.07*v,.01)}
function mosqS(t,v=1){const o=stO('sawtooth'),l=stO('sine',11),lg=ac.createGain(),f=stF('bandpass',2000,1.5),g=ac.createGain();lg.gain.value=28;l.connect(lg);lg.connect(o.frequency);
 o.frequency.setValueAtTime(560,t);o.frequency.linearRampToValueAtTime(650,t+.5);o.frequency.linearRampToValueAtTime(590,t+.9);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07*v,t+.3);g.gain.linearRampToValueAtTime(.0001,t+.9);o.connect(f);f.connect(g);g.connect(stOut('fx'));o.start(t);o.stop(t+.95);l.start(t);l.stop(t+.95)}
function riseS(t,dur,v=1){const s=ac.createBufferSource(),f=stF('bandpass',250,2.5),g=ac.createGain(),o=stO('sawtooth'),og=ac.createGain();s.buffer=nbuf;s.loop=true;
 f.frequency.setValueAtTime(250,t);f.frequency.exponentialRampToValueAtTime(8000,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.2*v,t+dur);g.gain.linearRampToValueAtTime(.0001,t+dur+.03);
 o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(660,t+dur);og.gain.setValueAtTime(.0001,t);og.gain.linearRampToValueAtTime(.045*v,t+dur);og.gain.linearRampToValueAtTime(.0001,t+dur+.03);
 s.connect(f);f.connect(g);g.connect(stOut('fx'));o.connect(og);og.connect(stOut('fx'));s.start(t);s.stop(t+dur+.05);o.start(t);o.stop(t+dur+.05)}
// Pätkä (Riekon härö): kuusi nopeaa terävää blippiä satunnaisilla sävelillä + kohinahäntä
function glitS(t,v=1){const f0=300+Math.random()*900;for(let k=0;k<6;k++){const tt=t+k*.034,o=stO(k%2?'square':'sawtooth'),g=ac.createGain();o.frequency.setValueAtTime(f0*(1+(k*7%5)*.37),tt);stEnvA(g,tt,.003,.12*v,.022);o.connect(g);g.connect(stOut('fx'));o.start(tt);o.stop(tt+.04)}
 noise(t,'bandpass',4000,5,.08*v,.2,stOut('fx'))}
function fxS(t){const o=stO('sine'),g=ac.createGain();o.frequency.setValueAtTime(200+Math.random()*3000,t);o.frequency.exponentialRampToValueAtTime(100+Math.random()*4000,t+.12);env(g,t,.07,.13);o.connect(g);g.connect(stOut('fx'));o.start(t);o.stop(t+.15)}
// ---------- Sekvensseri ----------
// suodinautomaatio: käyrän arvo ohjaa väylän lowpassia sujuvasti (setTargetAtTime askeleittain); ilman käyrää väylä palaa auki-asentoon
function stFcStep(p,i,ts,d){if(!stFcBus)return;
 for(const w of['b','d']){const v=stFcVal(p,w,i),fq=stFcBus[w].frequency;
  if(v==null){if(stFcLive[w]){fq.setTargetAtTime(20000,ts,.03);stFcLive[w]=0}}else{fq.setTargetAtTime(stFcF[w](v),ts,d*.45);stFcLive[w]=1}}}
// EHON-kaiku: viive = väli × askelpituus (tempoon sidottu); päivitetään vain kun jokin muuttuu
function stBdStep(c,ts,d){if(!stBdN||!c)return;const b=stBdRead(c),key=b?b.iv+'|'+b.fb+'|'+b.mix+'|'+(+d).toFixed(4):'';if(key===stBdKey)return;stBdKey=key;
 if(!b){stBdN.send.gain.setTargetAtTime(0,ts,.03);return}
 stBdN.dly.delayTime.setTargetAtTime(Math.min(1.9,Math.max(.01,b.iv*d)),ts,.05);stBdN.fb.gain.setTargetAtTime(b.fb,ts,.03);stBdN.mix.gain.setTargetAtTime(b.mix*.8,ts,.03);stBdN.send.gain.setTargetAtTime(1,ts,.03)}
function stBdNow(){if(!stBdN||!ac)return;stBdKey='';stBdStep(ST,ac.currentTime,60/stBpm(ST)/4)}
function stFcReset(){if(!stFcBus)return;
 try{['b','d'].forEach(w=>{const f=stFcBus[w].frequency;f.cancelScheduledValues(0);f.value=20000;stFcLive[w]=0});if(stBdN&&ac){stBdN.send.gain.setTargetAtTime(0,ac.currentTime,.02);stBdKey=''}if(stAkN&&ac)stAkOff(ac.currentTime)}catch(e){}}
const ST_ODD=[0,3,6,9,12,14]; // härörytmi: aksentit ryhmissä 3+3+3+3+2+2
function stFire(id,t,d,I,w,v,from,fm,fm2){fm=fm>0?fm:1;const r=ST_ROW[id];switch(r.vo||r.type){
 case'kick':kickS(t,v);break;case'snare':snareS(t,v);break;case'clap':clapS(t,v);break;case'hat':hatS(t,v);break;case'ohat':ohatS(t,v);break;
 case'tom':tomS(t,r.n,v);break;case'cow':cowS(t,v);break;case'shk':shkS(t,v);break;
 case'bass':bassS(t,d,I.bs[r.n],I.snd.bass,v,null,fm);break;case'lead':leadS(t,I.ls[r.n],w,d,I.snd.lead,v,fm);break;
 case'acid':acidS(t,I.as[r.n],d,I.snd.acid,v,v>1,from,fm);break;case'pad':padS(t,I.pd[r.n],d*8,v,fm,fm2);break;
 case'zap':zapS(t,v);break;case'laugh':laughS(t,v);break;case'vox':voxS(t,v);break;case'bird':birdS(t,v);break;case'mosq':mosqS(t,v);break;case'glit':glitS(t,v);break;case'cuk':cukS(t,v);break;case'wood':woodS(t,v);break;case'rise':riseS(t,d*16,v);break;case'smp':smpS(t,I.smp,v);break}}
function stAud(){const so=Object.keys(ST.solo||{}).filter(k=>ST.solo[k]);return so.length?r=>!!ST.solo[r]:r=>!(ST.mute&&ST.mute[r])}
const stBpm=c=>{const b=+(c&&c.bpm);return b>=60&&b<=300?b:148}; // suojaus: vanhan biisin tempo puuttuu tai on rikki
function sched(i,t,off,m){const c=cur,p=c.p,w=(c.w==null||!isFinite(+c.w)?55:+c.w)/100,d=60/stBpm(c)/4,I=stInfo(c),live=c===ST,aud=live?stAud():null;
 const fmOf=(ty,k)=>ST_SVG.indexOf(ty)<0?1:stSwpV(stSwpOf(c,i,ty),k),ts=t+(i%2?I.sw*d:0),v=p.acc&&p.acc[i]?1.3:1,FM={},FP=i%16,ov=c.odd?(ST_ODD.indexOf(i%16)>=0?1.18:.88):1;
 stFcStep(p,i,ts,d);stBdStep(c,ts,d);stAkCur=null;const ak=stAkRead(c),aks=ak?ak.snd:null;stAkStep(ak,c,ts,d,i,m);
 if(stCh.lead&&stCh.lead.dl){stCh.lead.dl.gain.value=I.snd.lead.dly*.6;stCh.acid.dl.gain.value=I.snd.acid.dly*.6}
 const tn=t+d+((i+1)%2?I.sw*d:0),sd=(tn-ts)/4; // seuraavan askeleen alku (swing mukana) → hienojaon ruudukko
 for(const id of ST_SNDR){const a=p[id],sm=stSub(p,id,i);if(!(a&&a[i])&&!sm)continue;if((off&&off[ST_MG[id]])||(aud&&!aud(id)))continue;
  stAkCur=aks&&aks[id]>0?{id,lv:aks[id]}:null;
  if(sm){const vs=id[0]==='a'?v:v*ov;for(let k=1;k<4;k++)if(sm>>(k-1)&1)stFire(id,ts+k*sd,sd,I,w,vs*ST_SUBV[k],null,1)}
  if(!(a&&a[i]))continue;let from=null;const ty=ST_ROW[id].type,fmv=FM[ty]||(FM[ty]=fmOf(ty,FP));
  if(id[0]==='a'&&p.asl&&p.asl[i]){const b=i-i%16,s=i%16;for(let k=1;k<=4&&from==null;k++){const j=b+((s-k+16)%16);for(let q=0;q<5;q++)if(p['a'+q]&&p['a'+q][j])from=I.as[q]}}
  if(ST_ROW[id].type==='bass'){const bl=stBassGl(p,i,I);if(bl.skip)continue;if(bl.gl){bassS(ts,d,I.bs[ST_ROW[id].n],I.snd.bass,v,bl.gl,fmv);continue}}
  const vv=id[0]==='a'?v:v*ov;
  stFire(id,ts,ST_ROW[id].type==='lead'&&p.lsu&&p.lsu[i]?d*2.5:d,I,w,vv,from,fmv,ty==='pad'?fmOf(ty,Math.min(15,FP+7)):0)}
 stAkCur=null;
 if(Math.random()<w*.15&&!(off&&off.fx))fxS(ts+d/2);
 if(live&&screen==='studio'){
  const run=timer;
  setTimeout(()=>{if(run&&timer===run&&cur===ST)stHead(i%16,m)},Math.max(0,(ts-ac.currentTime)*1000))
 }}
// basson liuku: liu'utettu nuotti venyy seuraavaan bassonuottiin (enint. 8 askelta, samassa tahdissa) ja tämä ei soi uudelleen
function stBassAt(p,j){for(let q=0;q<ST_BR.length;q++){const a=p[ST_BR[q]];if(a&&a[j])return q}return-1}
function stBassGl(p,i,I){const b=i-i%16,s=i%16,o={};const sl=p.bsl;if(!sl)return o;
 for(let k=1;k<=8;k++){const j=b+((s-k+16)%16);if(stBassAt(p,j)>=0){if(sl[j])o.skip=1;break}}
 if(sl[i])for(let k=1;k<=8;k++){const j=b+((s+k)%16),q=stBassAt(p,j);if(q>=0){if(j!==i)o.gl={semi:I.bs[q],n:k};break}}
 return o}
function stMap(s){
 if(cur===ST&&Array.isArray(ST.arr)&&ST.arr.length){
  if(stKoe||ST.loop==='song'){const A=stKoe||ST.arr,n=A.length,sl=Math.floor(s/16)%n,a=A[sl];return{i:a.b*16+s%16,len:n*16,off:stOff(a),slot:sl,b:a.b}}
  return{i:(ST.bar|0)*16+s%16,len:16,b:ST.bar|0}}
 const len=cur===ST?patLen(cur.p):stCurLen;return{i:s%len,len}}
function stTick(){if(!cur)return;stMasterSync();let n=0;while(nextT<ac.currentTime+.12&&n++<64){const m=stMap(stepIdx);sched(m.i,nextT,m.off,m);nextT+=60/stBpm(cur)/4;stepIdx=(stepIdx+1)%m.len}}
function play(pat){actx();stop();cur=pat;stepIdx=0;stCurLen=patLen(pat.p);nextT=ac.currentTime+.05;
 if(stDly)stDly.delayTime.value=Math.min(1.4,60/stBpm(pat)/4*3);
 timer=setInterval(stTick,25);stBtn();if(typeof stVizNow==='function')stVizNow()}
// Soittokohta näkyy myös ruudukon vierityksen ulkopuolella.
let stStepBar=-1;
function stStepMark(col,bar){
 for(const id of ['st-pos','st-pos-mini']){
  const e=$(id);if(!e||!e.children||!e.children[0])continue;
  const prev=e.querySelector('.now');if(prev)prev.classList.remove('now');
  e.children[0].textContent=col<0?'–':ST_AB[bar];
  if(col>=0&&e.children[col+1])e.children[col+1].classList.add('now')
 }
}
function stop(){stKoe=null;if(timer){clearInterval(timer);timer=null}stSlotNow=-1;stVizStep=-1;stStepBar=-1;stFcReset();try{stVizNow()}catch(e){}
 if(screen==='studio'){stStepMark(-1,-1);const g=$('stg');if(g)g.className='grid stg';document.querySelectorAll('.st-slot.now,.st-nm .now,.st-rh.now').forEach(e=>e.classList.remove('now'))}stBtn()}
function stHead(col,m){stVizStep=col;const g=$('stg');if(!g||!timer||cur!==ST)return;stStepBar=m&&m.b!=null?m.b:ST.bar;stStepMark(col,stStepBar);g.className='grid stg'+(!m||m.b==null||m.b===ST.bar?' ph'+col:'');
 if(m&&m.slot!=null&&m.slot!==stSlotNow){stSlotNow=m.slot;document.querySelectorAll(stKoe?'.st-nm.koe>span':'.st-slot').forEach((e,i)=>{e.classList.toggle('now',i===m.slot);if(i===m.slot&&!stKoe)stNVieri(e)});if(!stKoe)document.querySelectorAll('.st-rh').forEach((e,i)=>e.classList.toggle('now',i===m.slot))}}
// soiva tai valittu osa pysyy näkyvissä nauhassa (ei vieritä koko sivua)
function stNVieri(e){try{const l=$('stnl'),a=e.offsetLeft-(e.offsetParent===l?0:l.offsetLeft);if(a<l.scrollLeft)l.scrollLeft=a-6;else if(a+e.offsetWidth>l.scrollLeft+l.clientWidth)l.scrollLeft=a+e.offsetWidth-l.clientWidth+6}catch(x){}}
// soittopainike: kuvake (jos ladattu) + teksti, muuten entinen merkki
function stPlayLbl(){const on=!!(timer&&cur===ST),ic=asIcon(on?'pause-button':'sound-on',16,'st-pi');return ic?ic+' '+(on?LL('Seis','Stop'):LL('Soita','Play')):(on?LL('■ Seis','■ Stop'):LL('▶ Soita','▶ Play'))}
function stBtn(){if(screen!=='studio')return;const t=stPlayLbl();['stpl','stpl2'].forEach(i=>{const b=$(i);if(b)b.innerHTML=t});stRoomSync();try{stOpPaiv()}catch(e){}}
function stToggle(){timer&&cur===ST?stop():play(ST)}
function stLoop(m){ST.loop=m==='song'?'song':'bar';stepIdx=0;renderStudio()}
let stAudT=0;
function stAudit(id){const r=ST_ROW[id];if(!r||r.type==='slide'||id==='acc')return;const now=Date.now();if(now-stAudT<70)return;stAudT=now;
 actx();if(r.type==='bass')stBdNow();stFire(id,ac.currentTime+.01,60/ST.bpm/4,stInfo(ST),0,1,null)}
function demoTrack(){const p=emptyPat(32),put=(o,off)=>{for(const k in o)for(let j=0;j<16;j++)p[k][off+j]=o[k][j]};
 [['drums',1],['bass',0],['lead',0]].forEach(([s,i])=>put(presetBar(s,i),0));[['drums',2],['bass',2],['lead',3],['perc',0]].forEach(([s,i])=>put(presetBar(s,i),16));
 p.zap[22]=1;p.bird[3]=1;return{p,bpm:147,w:60}}

// ================= Julkaisu =================
// K108: S.stAs = 1: peli on alkanut ennen lukitusta, joten arabialainen ja unkarilainen asteikko pysyvät auki
on('load',s=>{if(s&&s.stAs==null)s.stAs=(s.tracks||[]).length||s.week>1?1:0});
on('load',s=>{if(!s)return;if(!s.stOpV&&typeof s.stOp==='number')s.stOp=Math.max(1,s.stOp-1);if(!(s.stOpV>1)){if(typeof s.stOp==='number'&&s.stOp>4)s.stOp++;if(s.stOp!==undefined)s.stOp2='ok'}s.stOpV=2}); // K126: askel 5 on ensimmäisen biisin julkaisu, ja jatkoa tarjotaan vain uuden opastuksen pelanneille · K114: ensimmäinen askel (pohjanuotti) siirtyi melodian jälkeen. Ennen kuin kortti piirtyy (stOpPaiv)
function stUnlNames(){const a=[];
 ST_GRP.forEach(G=>{if(G.req&&stU(G.req))a.push(G.n)});ROWS.forEach(r=>{if(r.req&&stSecOk(r.sec)&&stU(r.req))a.push(r.name)});
 for(const k in ST_SC)if(ST_SC[k].req&&stU(ST_SC[k].req))a.push(LL('asteikko ','scale ')+ST_SC[k].n);
 for(const k in ST_SND)ST_SND[k].forEach(s=>{if(s.req&&!stIaHid(s.req)&&(k!=='acid'||stSecOk('acid'))&&stU(s.req))a.push(LL('soundi ','sound ')+s.n)});
 for(const k in PRE)PRE[k].forEach(s=>{if(s.req&&stSecOk(k)&&stU(s.req))a.push(LL('paketti ','pack ')+s.n)});
 ST_PATREQ.forEach((q,i)=>{if(q&&stU(q))a.push(LL('tahti ','bar ')+ST_AB[i])});a.push(stMaxSlots()+LL(' paikkaa biisin osille',' slots for sections'));
 if(stSpOk('dm'))a.push(LL('rumpujen hienojako (vanha rumpukone)','drum subdivision (old drum machine)'));
 if(stSpOk('muuk'))a.push(LL('suodinkäyrät basson ja rumpujen väylille (Muuk 313)','filter curves for the bass and drum buses (Muuk 313)'));if(stSpOk('ehon'))a.push(LL('basson oma kaiku (EHON-kaikupaketti)','own echo for the bass (EHON echo pack)'));if(stSpOk('kangas'))a.push(LL('Kangastus: liidisoundi Hohde ja bassosoundi Dyynipulssi','Mirage: the lead sound Shimmer and the bass sound Dune Pulse'));return a}
// ---------- Yhteistyötila: stCollabStart('riekko') avaa studion; poistuminen päättää sen ilman tallennusta ----------
function stCollabStart(who){const C=ST_COLLAB[who];if(!C)return false;
 if(C.ok&&(!stColOk(who)||stColCd(who)>0))return false; // lisäkaverit: tutustuttava + kerran 4 viikossa (Riekko: siwa.js hoitaa omat rajansa)
 stCollab={who,q:'',lastB:'',liked:0};stNorm(ST);stSfx('bell');try{log('good',LL('🤝 '+C.full+' tulee studioon. Hänellä on mukanaan jotain outoa.','🤝 '+C.full+' is coming to the studio. They brought something weird with them.'))}catch(e){}
 setScreen('studio');stQuip('hi');if(screen==='studio')renderStudio();return true}
function stCollabEnd(){if(!stCollab)return;stCollab=null;stColSan(ST)}
// siivoaa kollabon erikoisuudet (härö-pätkät, vieraan soundit, härörytmi) luonnoksesta, kun kollabo ei ole käynnissä
function stColSan(st){try{if(st&&st.p){if(st.p.glit)st.p.glit.fill(0);for(const k in st.snd||{}){const s=st.snd[k],y=s&&s.x&&(ST_SND[k]||[]).find(z=>z.x===s.x);if(s&&s.x&&!(y&&stU(y.req)))st.snd[k]=stSndCopy(k,0)}st.odd=0}}catch(e){}}
on('screen',n=>{if(n!=='studio'&&stCollab)stCollabEnd()});
on('load',()=>{stCollab=null;stSubMode=false;stFcMode=false;stFcP=null;stAkOpen={}});
function stCollabBox(){if(!stCollab)return'';const C=ST_COLLAB[stCollab.who];if(!C)return'';if(stCollab.who!=='riekko')return stColBoxX(C);
 return''+LL('<div class="st-collab"><b>🤝 Kollabo: ','<div class="st-collab"><b>🤝 Collab: ')+esc(C.n)+'</b> <span id="stcq">'+esc(stCollab.q||'')+'</span></div>'+
  LL('<div class="st-box st-col2"><b>Härö-paketti</b> <small>– yhteistyön ajaksi avautuu vain tässä sessiossa: liidit Sirkkelikuoro ja Kuolinkorahdus (Soundit-laatikko), tehoste Pätkä (Tehosteet) ja härörytmi.</small>','<div class="st-box st-col2"><b>Weirdness pack</b> <small>– unlocked only for this session during the collab: the leads Circular saw choir and Death rattle (Sounds box), the effect Stutter (FX) and the weird rhythm.</small>')+
  '<div class="row"><button class="'+(ST.odd?'sel':'')+LL('" onclick="stOdd()" title="Aksentit ryhmissä 3+3+3+3+2+2 – jalka ei tiedä minne se on menossa">🌀 Härörytmi','" onclick="stOdd()" title="Accents in groups of 3+3+3+3+2+2 – the foot does not know where it is going">🌀 Weird rhythm')+(ST.odd?' ✓':'')+'</button></div></div>'}
function stOdd(){if(!stCollab)return;stSnap();ST.odd=ST.odd?0:1;renderStudio();if(ST.odd)stQuip('odd')}
// stVerdict: julkaisudialogin lyhyt palaute (vahvin ja heikoin osa-alue)
// kierros 11: kommentit laatutason ja biisin piirteiden mukaan (tähdet, osa-alueiden palkit, yksi lausahdus)
const ST_VQ={
 lo:[LL('Naapuri koputti seinään. Se oli joko palaute tai rytmi.','The neighbour knocked on the wall. It was either feedback or a rhythm.'),LL('Kehityskelpoinen! Kaikki suosikkibiisit ovat joskus olleet tällaisia.','Room to grow! All favourite tracks were once like this.'),LL('Sammakko kuunteli loppuun asti. Se kertoo jotain, ehkä.','The frog listened to the end. That says something, maybe.'),LL('Pohja on olemassa. Nyt sille tarvitaan talo.','A foundation exists. Now it needs a house.')],
 mid:[LL('Ihan kelpo biisi. Lähiön grillillä tätä jaksaa kuunnella kokonaan.','A decent track. You can listen to this all the way through at the suburban grill.'),LL('Tästä pidetään, mutta ei vielä huudeta.','This one gets liked, but nobody shouts yet.'),LL('Metsä nyökkäsi. Pieni nyökkäys, mutta nyökkäys kuitenkin.','The forest nodded. A small nod, but a nod all the same.'),LL('Kuulostaa siltä, että tekijä tietää mitä tekee. Melkein.','Sounds like the maker knows what they are doing. Almost.')],
 hi:[LL('Tämä soi pian jokaisen mökin saunassa. Kiuas värähtää.','This will soon play in every cabin sauna. The stove trembles.'),LL('Basso potkii, liidi vinkuu, sammakot tanssivat. Hyvä päivä.','The bass kicks, the lead squeals, the frogs dance. A good day.'),LL('Tästä tulee ilta, josta kerrotaan vielä vuosien päästä.','This becomes the kind of night people talk about years later.'),LL('Revontulet kääntyivät katsomaan. Epäilyttävän hyvä.','The northern lights turned to look. Suspiciously good.')],
 top:[LL('Kuikka lopetti huutamisen kuunnellakseen. Mestariteos.','The loon stopped calling to listen. A masterpiece.'),LL('Tämä on suomisaundia sen vaarallisimmassa muodossa: täydellistä.','This is suomisaundi in its most dangerous form: perfect.'),LL('Kiuaskivet hehkuivat ilman tulta. Tätä ei selitetä, tätä soitetaan.','The sauna stones glowed without fire. This is not explained, it is played.'),LL('Metsä vaikeni, tähdet tulivat lähemmäs. Julkaise ja pakene.','The forest fell silent, the stars came closer. Release it and run.')]};
const ST_VX=[
 {f:c=>c.bpm>=158,t:LL('Tuo tempo on jo sääilmiö.','That tempo is already a weather phenomenon.')},
 {f:c=>c.bpm<=136,t:LL('Hidas tempo: kuulija ehtii oikeasti kuulla.','A slow tempo: the listener actually has time to hear.')},
 {f:c=>c.odd,t:LL('Härörytmi jätti jalan epävarmaksi. Taiteellisesti oikein.','The weird rhythm left the foot unsure. Artistically correct.')},
 {f:c=>c.sc==='koko',t:LL('Kokosävelasteikko: avaruus kutsuu, mutta ei kerro osoitetta.','Whole-tone scale: space calls but does not give an address.')},
 {f:c=>c.sc==='hum',t:LL('Humppaduuri ilahdutti, mutta kriitikot katsoivat kenkiään.','Humppa major delighted, but the critics looked at their shoes.')},
 {f:c=>c.sc==='arab'||c.sc==='frd',t:LL('Fryyginen väre kulkee selkärankaa pitkin.','A Phrygian shiver runs down the spine.')},
 {f:c=>c.mood==='Navettarave',t:LL('Navettarave tuntuu: lehmät eivät huomauttaneet mitään.','The barn rave shows: the cows made no remarks.')},
 {f:c=>c.mood==='Saunailta',t:LL('Löylyn lomassa tämä toimii.','Between the steam bursts this works.')},
 {f:c=>c.snd==='kant',t:LL('Kantele helisi kuin jäätyneet oksat.','The kantele rang like frozen branches.')},
 {f:c=>c.snd==='jaw',t:LL('Munniharppu twangasi suoraan hampaisiin.','The jaw harp twanged straight into the teeth.')},
 {f:c=>c.snd==='twist',t:LL('Väännetty liidi väänsi myös kuulijan korvaa.','The twisted lead twisted the listener\'s ear too.')},
 {f:c=>c.snd==='didg',t:LL('Didgeridoo-drone: maa värähteli jalkojen alla.','Didgeridoo drone: the ground vibrated underfoot.')}];
function stVerdictX(r,c){c=c||{};const q=+r.q||0,tier=q>=85?'top':q>=62?'hi':q>=38?'mid':'lo',p=ST_VQ[tier],o=[rnd(p)],xs=ST_VX.filter(x=>{try{return x.f(c)}catch(e){return false}});if(xs.length)o.push(rnd(xs).t);
 const n=Math.max(0,Math.min(5,Math.round(q/20)));
 let h='<br><br><span title="'+LL('Arvosana','Rating')+'" style="color:#ffd84a;letter-spacing:2px">'+'★'.repeat(n)+'<span style="opacity:.35">'+'★'.repeat(5-n)+'</span></span> <i>'+esc(o.join(' '))+'</i>';
 try{const P=r.parts||[];if(P.length)h+='<br><small style="line-height:1.5">'+P.map(x=>{const k=Math.max(0,Math.min(10,Math.round(x.v/x.max*10)));return esc(x.n)+' <span style="color:'+(ST_PCOL[x.id]||'#fff')+'">'+'▰'.repeat(k)+'<span style="opacity:.3">'+'▰'.repeat(10-k)+'</span></span>'}).join('<br>')+'</small>'}catch(e){}
 return h}
function stVerdict(r,c){try{const P=(r.parts||[]).slice().sort((a,b)=>b.v/b.max-a.v/a.max);if(P.length<2)return'';const a=P[0],z=P[P.length-1];
 return''+LL('<br><br>👂 Tuottajakorva: vahvinta oli <b>','<br><br>👂 Producer\'s ear: the strongest was <b>')+esc(a.n)+'</b> ('+a.v+'/'+a.max+')'+(z.v/z.max<.7?LL(', heikointa <b>',', the weakest was <b>')+esc(z.n)+'</b> ('+z.v+'/'+z.max+LL('). Seuraavassa biisissä kannattaa panostaa siihen.','). Worth investing in that in the next track.'):LL('. Tasainen työ!','. Solid, even work!'))+stWhy(a,z)+stVerdictX(r,c)}catch(e){return''}}
// stWhy: miksi pisteet tulivat näin – vahvimman ja heikoimman osan selitys (ST_PEXP)
function stWhy(a,z){try{const e=x=>x&&ST_PEXP[x.id]?esc(ST_PEXP[x.id]):'';if(!a||!z||!e(a))return'';
 return'<br><small style="line-height:1.5">'+LL('Miksi näin? Vahva: ','Why? Strong: ')+e(a)+(z!==a&&e(z)?LL('. Heikko: ','. Weak: ')+e(z):'')+'.</small>'}catch(x){return''}}
// stVCtx: julkaisuhetken biisin piirteet palautteeseen (studio nollataan ennen dialogia)
function stVCtx(st){try{const s=st.snd&&st.snd.lead||{},b=st.snd&&st.snd.bass||{};return{bpm:+st.bpm||148,odd:st.odd?1:0,sc:st.sc,mood:st.mood||'',snd:s.x||b.x||''}}catch(e){return{}}}
function release(){
 stNorm(ST);stArrTayd(ST);
 if(stNoteCount(ST)<1){stSfx('bad');const eT=LL('Biisi on vielä tyhjä','The track is still empty'),eX=LL('Julkaistavaksi tarvitaan ainakin muutama nuotti. Valitse ”🎼 Tyylipohja” tai Nuottipaketti, tai maalaa itse potku ja basso. Viikkoa ei kulunut.','You need at least a few notes to release. Pick a “🎼 Style template” or a note pack, or paint a kick and bass yourself. No week passed.');
  // studio on HTML-paneeli: #dlg istuu piilotetussa #stagessa eikä näkyisi, mutta auki jäänyt dlg lukitsisi ruudukon napautukset -> ilmoitus toastina
  if(screen==='studio'&&typeof meToast==='function'){meToast('<span><b>'+eT+'</b><br>'+eX+'</span>');return false}
  openDlg({title:eT,text:eX,opts:[{t:LL('Selvä','Got it')}]});return false}
 const r=scoreTrack(ST),vc=stVCtx(ST),name=(ST.name||LL('Nimetön','Unnamed')).slice(0,50),before=stUnlNames();
 const CW=stCollab&&ST_COLLAB[stCollab.who]?stCollab.who:'',CC=CW?ST_COLLAB[CW]:null,LK=!!(CC&&CC.like&&stColLike(ST)),CB=CW?(CC.qb|0)+(LK?2:0):0,rq=Math.min(100,r.q+CB);
 const MS=ST_MST[ST.mst]||ST_MST.bal,story=stStoryClean(ST.story),smpId=ST.smp&&stRecList().indexOf(ST.smp)>=0?ST.smp:'';
 const gain=Math.round(rq*rq/60*(1+Math.sqrt(S.fans)/25)*MS.gm),pt={};r.parts.forEach(x=>pt[x.id]=x.v);
 S.tracks.push({name,q:rq,week:S.week,p:stFlat(ST),bpm:ST.bpm,w:ST.w,v:2,key:ST.key,sc:ST.sc,sw:ST.sw,swp:stSwpFlat(ST),snd:JSON.parse(JSON.stringify(ST.snd)),
  genre:r.genre,mood:ST.mood||'',attr:r.attr,raw:r.raw,parts:pt,ded:ST_DED[ST.ded]?ST.ded:''});
 {const T=S.tracks[S.tracks.length-1];if(ST.odd)T.odd=1;{const v=stSvFlat(ST);if(v)T.sv=v;if(ST.pmp>0)T.pmp=ST.pmp}if(CW){T.collab=CW;T.colQ=CB;if(LK)T.colLike=1;try{const sc=S.stCol&&typeof S.stCol==='object'?S.stCol:(S.stCol={});if(!sc.last||typeof sc.last!=='object')sc.last={};sc.last[CW]=S.week|0}catch(e){}}T.cov=stCovNew(ST.mood);
  if(ST.mst&&ST.mst!=='bal')T.mst=ST.mst;if(story)T.story=story;if(smpId&&stSmpUsed(T.p))T.smp=smpId;if(r.mstD)T.mstD=r.mstD}
 S.fans+=gain;S.energy=cl(S.energy-30);S.insp=cl(S.insp-20);
 log('good',LL('Julkaisit biisin "','You released the track "')+name+'" ('+r.genre+LL(', laatu ',', quality ')+rq+'/100). +'+gain+LL(' fania.',' fans.')+(CW?LL(' Yhteistyö: ',' Collab: ')+ST_COLLAB[CW].n+' (+'+CB+LL(' laatua).',' quality).'):''));
 const nu=stUnlNames().filter(x=>before.indexOf(x)<0);if(nu.length)log('good',LL('Studiossa avautui: ','Unlocked in the studio: ')+nu.join(', ')+'.');
 let qb=0;try{if(typeof caQBonus==='function'){qb=+caQBonus(S.tracks[S.tracks.length-1])||0;if(!isFinite(qb))qb=0}}catch(e){qb=0}
 const qf=Math.max(0,Math.min(100,Math.round(rq+qb))),LT=S.tracks[S.tracks.length-1];
 emit('release',LT);
 stop();ST=newStudio();try{delete S.stDraft}catch(e){}try{if(stDraftTimer)clearTimeout(stDraftTimer)}catch(e){}stDraftTimer=0;nextWeek();setScreen('world');stSfx('fame');stSfx('whoosh',.7);const ek=typeof caEkaKeikka==='function'&&caEkaKeikka()?caEkaDlg:null;
 openDlg({title:LL('Biisi julkaistu!','Track released!'),text:stRelHead(LT,name)+'"'+esc(name)+'" – '+esc(r.genre)+LL(', laatu ',', quality ')+qf+'/100'+(qb?LL(' (sävellys ',' (composition ')+rq+(qb>0?' +':' ')+Math.round(qb)+' bonus)':'')+'. +'+gain+LL(' fania.',' fans.')+(CW?LL('<br><br>🤝 Yhteistyö: ','<br><br>🤝 Collab: ')+esc(ST_COLLAB[CW].n)+' (+'+CB+LL(' laatua).',' quality).'):'')+(LK?LL('<br>✨ '+esc(CC.n)+' tykkäsi: ','<br>✨ '+esc(CC.n)+' liked: ')+esc(LK&&CC.likeT?CC.likeT:'')+LL(' (+2 laatua).',' (+2 quality).'):'')+(story?'<br><br><i>”'+esc(story)+'”</i>':'')+(MS.id!=='bal'?LL('<br><small>🎚 Masterointi: ','<br><small>🎚 Mastering: ')+esc(MS.n)+(r.mstD?' ('+(r.mstD>0?'+':'')+r.mstD+')':'')+'</small>':'')+(nu.length?LL('<br><br>🔓 Studiossa avautui: ','<br><br>🔓 Unlocked in the studio: ')+esc(nu.join(', '))+'.':'')+stRelCmp(LT,r)+stVerdict(r,vc),opts:[{t:LL('Jatka','Continue'),fn:ek}]});
 try{if(LT.cov&&stCoverHTML(LT,104))stSfx('paper')}catch(e){}
 if(CW)emit('collab',{who:CW,track:LT})}

// ================= Studio-UI =================
let stCss='.stg{grid-template-columns:104px repeat(16,1fr);touch-action:pan-y}'+
 '.stg .lbl{gap:2px;overflow:hidden;font-size:11px}.stg .lbl.lock{grid-column:1/-1;opacity:.6;font-style:italic}'+
 '.st-rn{flex:1;overflow:hidden;text-overflow:ellipsis;cursor:pointer}.st-rn:hover{color:var(--txt)}'+
 '.st-ms{padding:0 3px;font-size:9px;line-height:15px;border-radius:4px;min-width:16px;text-align:center;color:var(--dim)}'+
 '.st-ms.m.on{background:var(--r);color:#000;border-color:var(--r)}.st-ms.s.on{background:var(--o);color:#000;border-color:var(--o)}'+
 '.st-gh{grid-column:1/-1;display:flex;align-items:center;gap:6px;margin-top:6px;padding:2px 5px;border-left:4px solid var(--line);background:#1f1740;border-radius:5px;font-size:12px}'+
 '.st-gh.lock{color:var(--dim)}.st-gh small{color:var(--dim)}.st-gh .st-tw{padding:1px 4px;font-size:12px;border:0;background:none;font-weight:600}.st-cnt{flex:1;color:var(--dim);font-size:11px}'+
 '.st-gh.g-lead{border-color:var(--p)}.st-gh.g-acid{border-color:#b6ff3a}.st-gh.g-pad{border-color:#6ad7c9}.st-gh.g-bass{border-color:var(--b)}.st-gh.g-fx{border-color:#ff8a5c}.st-gh.g-perc{border-color:#ffd84a}.st-gh.g-drums{border-color:var(--g)}.st-gh.g-mix{border-color:#fff}'+
 '.st-ph{font-size:9px;text-align:center;color:var(--dim);height:13px;line-height:13px;border-radius:3px}.st-ph.q{color:var(--txt)}.st-phl{font-weight:700;color:var(--g)!important}'+
 '.cell.on.acid{background:#b6ff3a}.cell.on.slide{background:#e8ffb0}.cell.on.pad{background:#6ad7c9}.cell.on.perc{background:#ffd84a}.cell.on.fx{background:#ff8a5c}.cell.on.acc{background:#fff}'+
 '.st-sm button,.st-sm select{padding:5px 8px;font-size:13px}.st-sm .row{margin:6px 0;gap:6px}.st-sm label{font-size:13px;display:flex;align-items:center;gap:5px}.st-sm input[type=range]{width:110px}'+
 '.st-box{border:1px solid var(--line);border-radius:10px;padding:6px 10px;margin:8px 0}.st-box>b{color:var(--g);font-size:13px}.st-box small,.st-dim{color:var(--dim);font-size:12px}'+
 '.st-bar{display:grid;grid-template-columns:74px 1fr 58px;gap:8px;align-items:center;font-size:12px;margin:3px 0}.st-bb{height:9px;background:#000;border-radius:5px;overflow:hidden}.st-bb i{display:block;height:100%;border-radius:5px}'+
 '.st-at{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--dim);margin:6px 0}.st-at b{color:var(--txt)}'+
 '@media(max-width:560px){.stg{grid-template-columns:76px repeat(16,1fr);gap:1px}.stg .cell{height:24px}.stg .st-ms.s{display:none}.st-sm input[type=range]{width:90px}}';
// mobiili: isommat solut, vaakavieritys pystyssä, tarttuva minisoitin
stCss+='.st-mini{display:block}.st-mini>button{display:none}body.mob .st-mini>button{display:inline-block}.st-gw{position:relative}'+ // työpöydällä minisoittimesta näkyy vain miksausmittari (napit ovat muualla), puhelimessa myös napit
 '.st-tip{margin:5px 0;font-size:12px;line-height:1.4}.st-tip b{color:var(--g)}.st-tip .st-lv{font-weight:700}.st-tl{margin:4px 0 0;padding-left:18px;font-size:13px}.st-tl li{margin:3px 0}'+
 'body.mob .st-mini{display:flex;flex-wrap:wrap;align-items:center;gap:4px;position:sticky;top:0;z-index:20;padding:4px 2px;margin:0 0 4px;background:#120d26;border-bottom:1px solid var(--line)}'+
 'body.mob .st-mini button{padding:6px 10px;font-size:13px;min-height:34px}body.mob .st-mini .st-pm{display:none}body.mob.mb-port .st-mini .st-pm{display:inline-block}'+
 'body.mob .st-sm button,body.mob .st-sm select{padding:3px 6px;font-size:12px}body.mob .st-sm .row{gap:4px;margin:4px 0;flex-wrap:wrap}body.mob .st-sm label{font-size:12px}body.mob .st-sm input[type=range]{width:78px}body.mob .st-sm h2{margin:2px 0;font-size:16px}'+
 'body.mob .stg .cell{height:30px;min-width:0}body.mob .stg .st-ms{min-width:22px;line-height:22px;font-size:11px}body.mob .stg .st-ms.s{display:inline-block}'+
 'body.mob.mb-port .st-gw{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;border:1px solid var(--line);border-radius:6px}'+
 'body.mob.mb-port .st-gw.paint{touch-action:pan-y}body.mob.mb-port .st-gw.paint .stg{touch-action:pan-y}'+
 'body.mob.mb-port .stg{grid-template-columns:92px repeat(16,34px);width:max-content;min-width:100%;touch-action:inherit}body.mob.mb-port .stg .cell{height:34px}'+
 'body.mob.mb-port .stg .lbl,body.mob.mb-port .stg .st-gh{position:sticky;left:0;z-index:3;background:#1a1333}body.mob.mb-port .stg .lbl.lock{grid-column:1/-1;width:calc(100vw - 40px)}body.mob.mb-port .stg .st-gh{width:calc(100vw - 40px);box-sizing:border-box}'+
 'body.mob.mb-land .stg{grid-template-columns:96px repeat(16,minmax(0,1fr))}';
// ilme: soittimien ryhmäkohtaiset solut, otsikot, visualisoija, rakennemittari
// kapea ikkuna ilman mobiilitilaa (pieni selainikkuna): ruudukko vierii sivusuunnassa omassa säiliössään, sivu ei veny
stCss+='@media (max-width:620px){body:not(.mob) .st-gw{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:6px;touch-action:pan-x pan-y}'+
  'body:not(.mob) .st-gw.paint,body:not(.mob) .st-gw.paint .stg{touch-action:pan-y}'+
  'body:not(.mob) .stg{grid-template-columns:84px repeat(16,30px);width:max-content;min-width:100%}body:not(.mob) .stg .cell{height:30px}'+
  'body:not(.mob) .stg .lbl,body:not(.mob) .stg .st-gh{position:sticky;left:0;z-index:3;background:#1a1333}'+
  'body:not(.mob) .stg .lbl.lock,body:not(.mob) .stg .st-gh{grid-column:1/-1;width:calc(100vw - 40px);box-sizing:border-box}}'+
  '.st-mini{position:sticky;top:0;z-index:5;background:var(--panel);padding:4px 0}';
stCss+='.st-viz{display:block;width:100%;height:64px;margin:4px 0 6px;border:1px solid var(--line);border-radius:8px;background:#0d0a1e;cursor:pointer}'+
 '.stg .cell{border-radius:4px}.stg .cell.q{filter:brightness(1.25)}'+
 '.stg .cell.on.lead{background:linear-gradient(180deg,#f9a8ff,var(--p));box-shadow:0 0 7px var(--p)}.stg .cell.on.bass{background:linear-gradient(180deg,#8ab8ff,var(--b));box-shadow:0 0 7px var(--b)}'+
 '.stg .cell.on.kick{box-shadow:0 0 8px var(--g)}.stg .cell.on.snare,.stg .cell.on.clap{box-shadow:0 0 6px var(--o)}.stg .cell.on.hat,.stg .cell.on.ohat{box-shadow:0 0 5px #fff6}'+
 '.stg .cell.on.acid{box-shadow:0 0 7px #b6ff3a}.stg .cell.on.pad{box-shadow:0 0 7px #6ad7c9}.stg .cell.on.perc{box-shadow:0 0 6px #ffd84a}.stg .cell.on.fx{box-shadow:0 0 6px #ff8a5c}.stg .cell.on.lng{background:var(--p);opacity:.8}'+
 '.st-gh{font-size:13px;font-weight:600;padding:4px 8px;background:linear-gradient(90deg,#2b2058,#1f1740 70%);box-shadow:0 1px 0 #0006}.st-gh::before{font-size:14px}'+
 '.st-gh.g-lead::before{content:"🎹"}.st-gh.g-acid::before{content:"🧪"}.st-gh.g-pad::before{content:"🌫"}.st-gh.g-bass::before{content:"🔊"}.st-gh.g-fx::before{content:"✨"}.st-gh.g-perc::before{content:"🪘"}.st-gh.g-drums::before{content:"🥁"}.st-gh.g-mix::before{content:"🎚"}'+
 '.st-en{display:flex;gap:4px;align-items:flex-end;height:64px;margin-top:6px}.st-ec{flex:1;max-width:60px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;font-size:9px;text-align:center;color:var(--dim)}'+
 '.st-ec i{display:block;border-radius:4px 4px 0 0;background:var(--pc,var(--g))}.st-ec span{overflow:hidden;white-space:nowrap;text-overflow:clip}'+
 '.st-swp label{font-size:12px}body.mob .st-viz{height:44px;margin:2px 0 4px}';
// rullat (tikkimerkit solussa) ja yhteistyöpalkki
stCss+='.stg .cell{position:relative}.stg .cell[data-sh]::after{content:"";position:absolute;right:2px;bottom:2px;width:5px;height:5px;border-radius:50%;background:#ffd84a;box-shadow:0 0 0 1px #000;pointer-events:none}'+
 '.st-rl{padding:1px 6px;font-size:11px}.st-rl.sel{background:var(--g);color:#000}'+
 '.st-sub{touch-action:pan-y}.st-sub .st-sr{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.st-sub .st-sr button{padding:3px 8px;font-size:12px}'+
 '.st-sub .st-sl{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:5px 0}.st-sub .st-ss{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:auto 1fr;gap:1px;padding:2px;border-radius:5px;background:#1a1333}'+
 '.st-sub .st-sn{grid-column:1/-1;font-size:9px;text-align:center;color:var(--dim);line-height:11px}.st-sub .st-sc{height:30px;min-width:0;padding:0;border-radius:3px;border:1px solid var(--line);background:#2a2150}'+
 '.st-sub .st-sc.m{background:#33295f;border-color:var(--g)}.st-sub .st-sc.s{height:22px;align-self:end;background:#241c47}.st-sub .st-sc.on{background:var(--g);border-color:#fff}.st-sub .st-sc.s.on{background:#ffd84a}'+
 'body.mob .st-sub .st-sc{height:34px}body.mob .st-sub .st-sc.s{height:26px}body.mob .st-sub .st-sl{gap:3px}'+
 '.st-collab{margin:4px 0;padding:6px 10px;border-radius:8px;border:2px dashed #ff8a5c;background:linear-gradient(90deg,#3a1f40,#1f1740);font-size:13px}.st-collab span{color:var(--txt);font-style:italic;margin-left:6px}'+
 '.st-gh.g-drums{flex-wrap:wrap}.st-gh .st-rt{font-size:11px;color:var(--dim)}.st-col2{border-color:#ff8a5c}body.mob .st-collab{font-size:12px;padding:4px 8px}';
// kosketus: kaikki studion painikkeet ja valinnat vähintään 44 px (ruudukon solut, M/S-napit ja hienojakoruudut mukaan lukien)
stCss+='.st-tpl{max-width:100%}.st-good li::marker{content:"✔ "}'+
 '@media (max-width:620px),(pointer:coarse){.st-sm button:not(.cell):not(.st-ms):not(.st-sc),.st-sm select,.st-mini button{min-height:44px;min-width:44px}'+
 '.st-sm input[type=text]{min-height:44px}.st-sm input[type=range]{min-height:44px}'+
 '.stg .cell{height:44px!important;min-width:0}body:not(.mob) .stg{grid-template-columns:96px repeat(16,44px)}body.mob.mb-port .stg{grid-template-columns:104px repeat(16,44px)}'+
 '.stg .lbl .st-ms{min-height:40px;min-width:36px;font-size:12px;line-height:36px}.st-gh .st-ms,.st-gh .st-tw,.st-gh .st-rl{min-height:44px;min-width:44px}.stg .lbl .st-ms.s{display:none}'+
 '.st-sub .st-sl{grid-template-columns:repeat(2,1fr)}.st-sub .st-sc,.st-sub .st-sc.s,.st-sub .st-sc.m{height:44px!important;min-height:44px}.st-sub .st-sr button{min-height:44px}.st-mini button{padding:6px 12px}}'+
 '@media (max-width:420px){.st-sm .row{flex-wrap:wrap}.st-sm select{max-width:100%}}';
// rivinimet näkyviin: nimi saa rivittyä kahdelle riville ja nimisarake on leveämpi (M/S-napit eivät enää syö koko tilaa)
stCss+='.stg .lbl .st-rn{flex:1 1 auto;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.stg .lbl .st-ms{flex:0 0 auto}'+
 '.stg{grid-template-columns:128px repeat(16,1fr)}'+
 '@media(max-width:560px){.stg{grid-template-columns:112px repeat(16,1fr)}}'+
 'body.mob.mb-port .stg{grid-template-columns:118px repeat(16,34px)}body.mob.mb-land .stg{grid-template-columns:120px repeat(16,minmax(0,1fr))}'+
 '@media (max-width:620px){body:not(.mob) .stg{grid-template-columns:118px repeat(16,30px)}}'+
 '@media (max-width:620px),(pointer:coarse){body:not(.mob) .stg{grid-template-columns:132px repeat(16,44px)}body.mob.mb-port .stg{grid-template-columns:132px repeat(16,44px)}.stg .lbl .st-ms{min-width:32px;padding:0 2px}}';
// puhelinnäkymä (body.mob): koskettimen koko ei saa riippua pointer:coarse-/leveysehdosta (vaaka 812 px ja esikatselu eivät niitä täytä)
stCss+='body.mob.mb-port .st-mini{padding-top:20px}'+ // ☰- ja tietopainikkeen (mb-ui) alle ei jää minisoittimen nappeja
 'body.mob .st-mini button,body.mob .st-sm button:not(.cell):not(.st-ms):not(.st-sc),body.mob .st-sm select{min-height:44px;min-width:44px}'+
 'body.mob .st-sm input[type=text],body.mob .st-sm input[type=range]{min-height:44px}body.mob .st-sm input[type=range]{width:min(150px,38vw)}'+
 'body.mob .stg .cell{height:44px!important}body.mob .st-sub .st-sc,body.mob .st-sub .st-sc.s,body.mob .st-sub .st-sc.m{height:44px!important;min-height:44px}body.mob .st-sub .st-sr button{min-height:44px}'+
 'body.mob .stg .lbl .st-ms{min-width:38px;min-height:44px;padding:0 2px;line-height:42px}body.mob .st-gh .st-ms,body.mob .st-gh .st-tw,body.mob .st-gh .st-rl{min-height:44px;min-width:44px}'+
 'body.mob .stg .lbl:not(.st-phl){min-height:44px}body.mob .stg .lbl .st-rn{display:flex;align-items:center;align-self:stretch;min-width:0;line-height:1.15}'+ // rivin nimi (kuuntele) täyttää koko rivin korkeuden
 'body.mob .st-mini::before{content:"";position:absolute;left:-16px;right:-16px;bottom:100%;height:80px;background:#120d26}'+ // peittää HUD-palkin alle vierivän sisällön (ei vääriä napautuksia sinne)
 'body.mob.mb-port .stg{grid-template-columns:146px repeat(16,44px)}body.mob.mb-land .stg{grid-template-columns:140px repeat(16,minmax(0,1fr))}'+
 'body.mob .st-sm label:has(>input[type=checkbox]){min-height:44px}body.mob .st-sm input[type=checkbox]{width:22px;height:22px}';
// suodinkäyrän piirtoalue (touch-action:none: sormella piirtäminen ei vieritä sivua), otsikon minikäyrä, EHON-laatikko
stCss+='.st-fc canvas{display:block;width:100%;max-width:640px;height:140px;margin:6px 0;touch-action:none;border:1px solid var(--line);border-radius:8px;background:#0d0a1e;cursor:crosshair;box-sizing:border-box}'+
 '.st-fcm{width:48px;height:16px;flex:0 0 auto;margin-left:4px}.st-fcm polyline{fill:none;stroke:var(--g);stroke-width:1.6;stroke-linejoin:round}'+
 '.st-fc small,.st-bd small{display:block;line-height:1.35;margin:2px 0}.st-bd input[type=range]{width:110px;max-width:100%}.st-lk{color:var(--dim);font-size:12px;margin:6px 0;font-style:italic}'+
 '.st-fc .row,.st-bd .row{flex-wrap:wrap}.st-fc select,.st-bd select{max-width:100%}';
for(let i=0;i<16;i++)stCss+='.stg.ph'+i+' .cell[data-i="'+i+'"]{box-shadow:0 0 10px 2px rgba(255,255,255,.55);filter:brightness(1.35)}'+'.stg.ph'+i+' .cell.on[data-i="'+i+'"]{filter:brightness(1.9)}';
for(let i=0;i<16;i++)stCss+='.stg.ph'+i+' .cell[data-i="'+i+'"]{outline:1px solid rgba(255,255,255,.8)}.stg.ph'+i+' .st-ph[data-i="'+i+'"]{background:var(--g);color:#000}';
stCss+='.st-pos{display:grid;grid-template-columns:24px repeat(16,minmax(0,1fr));gap:1px;align-items:center;text-align:center;color:#e4dff4;font:600 11px/19px system-ui;font-variant-numeric:tabular-nums;margin:4px 0;background:#100b21}'+
 '.st-pos span{background:#302749}.st-pos span:nth-child(4n+2){border-left:2px solid #bca3db;background:#493560}.st-pos b{color:#92f4d0}.st-pos span.now{background:#ffdf72;color:#160f29;box-shadow:inset 0 -3px #f18928}'+
 '#st-pos-mini{display:none}body.mob #st-pos-mini{display:grid;flex:1 0 100%;margin:0}body.mob #st-pos{display:none}';
// miksausmittari: pysyvä, tiivis; kosketuslaitteella vähintään 44 px korkea napautusalue, vaakapuhelimella vain palkit (napautus avaa ohjeen)
stCss+='.st-mm{flex:1 0 100%;display:grid;grid-template-columns:auto 1fr;gap:2px 8px;align-items:center;cursor:pointer;border:1px solid var(--line);border-radius:8px;padding:3px 8px;background:#1a1333;min-height:44px;box-sizing:border-box}.st-mm:empty{display:none}'+
 '.st-mq{font-size:20px;font-weight:700;color:var(--g);min-width:30px;text-align:center}.st-mg{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}'+
 '.st-mc{display:flex;flex-direction:column;gap:1px;font-size:10px;line-height:11px;color:var(--dim);min-width:0}.st-mc b{font-weight:600}.st-mc em{font-style:normal;color:var(--txt)}'+
 '.st-mt{display:block;height:6px;background:#000;border-radius:3px;overflow:hidden}.st-mt i{display:block;height:100%}.st-mc.weak{color:var(--r)}.st-mc.weak b{text-decoration:underline}.st-mc.weak .st-mt{outline:1px solid var(--r)}'+
 '.st-mn{grid-column:1/-1;font-size:11px;line-height:13px;color:var(--txt);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.st-mm.open .st-mn{display:block;-webkit-line-clamp:unset}'+
 'body.mob .st-mn{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}body.mob .st-mm.open .st-mn{white-space:normal}body.mob.mb-land .st-mm:not(.open) .st-mn{display:none}body.mob .st-mm{padding:2px 6px}';
stCss+='.stg .lbl .st-juu{color:#f6cb64;font-weight:700}.st-sav{align-items:center;gap:6px 12px}.st-sav .st-dim b{color:#f6cb64}body:not(.mob) .st-sav select[data-sav="s"]{max-width:250px}.st-sav .st-dim{min-width:0}body.mob .st-sav{scroll-margin-top:62px}body.mob .st-sav .st-dim{flex:1 1 100%}';
stCss+='.st-hp .st-gh>:not(.st-tw,.st-cnt),.st-hp :is(.st-gh.lock,.lbl.lock,.st-rb.lock,.st-ms,.st-mm,.st-nauha,.st-mrivi,.st-mtool,.st-sav,.st-t-b,.st-t-s,.st-t-r,.st-pm,#sc),.st-hp .st-t-n>.row,.st-hp .st-mini>.st-mt,.st-hp .st-rb:not(.g-drums,.g-bass,.g-lead){display:none!important}body.mob .st-hp .st-mini .st-mr{margin-left:auto}'+
 '.st-hpn{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 6px}.st-hpn label{flex:1 1 220px}.st-hpn input{flex:1;min-width:0;min-height:40px;font-size:15px}.st-hpn button{min-height:44px;padding:6px 16px}.st-hpn small{flex:1 0 100%;color:var(--dim);font-size:12.5px}body.mob .st-hpn{padding:0 6px}body.mob .st-hpn button{min-height:44px;padding:6px 14px;font-size:14px}body.mob .st-hpn label{font-size:14px}';
addCss(stCss);
const stOpt=(v,t,sel,dis)=>'<option value="'+v+'"'+(sel?' selected':'')+(dis?' disabled':'')+'>'+(dis?'🔒 ':'')+t+'</option>';
const stScN=k=>ST_SC[k].n+' · '+ST_SC[k].s.length+'/12',stScL=()=>Object.keys(ST_SC).sort((a,b)=>(ST_SC[a].req?.tr||0)-(ST_SC[b].req?.tr||0)); // asteikon nimi ja äänten määrä, lista avautumisjärjestyksessä
const stJuuri=(r,I)=>{const v=r.type==='lead'?I.ls[r.n]:r.type==='bass'?I.bs[r.n]:r.type==='acid'?I.as[r.n]:null;return v!=null&&(v-I.k)%12===0}; // K108: pohjanuotin rivi on kullanvärinen
function stRowName(r,I){return r.type==='lead'?'L'+(r.n+1)+' '+stNote(I.ls[r.n]):r.type==='bass'?(r.n>3?'B↓'+(r.n-3):'B'+(r.n+1))+' '+stNote(I.bs[r.n]):r.type==='acid'?LL('H','A')+(r.n+1)+' '+stNote(I.as[r.n]):r.name}
// K91: puhelimessa studio on viitenä välilehtenä (nuotit, soundit, rakenne, biisi, arvio), ja ruudukossa on yksi soitinryhmä kerrallaan. Vaakanäytölle mahtuu silloin koko soitin.
let stMTab='n',stMGrp='drums';
const ST_MORD=['drums','bass','lead','acid','pad','fx','perc','mix'],ST_MIC={drums:'🥁',bass:'🔊',lead:'🎹',acid:'🧪',pad:'🌫',fx:'✨',perc:'🪘',mix:'🎚'},stMob=()=>typeof MB!=='undefined'&&MB;
function stMGo(t){stMTab=t;stSfx('uiSelect',.4);const p=$('panel');if(p)p.scrollTop=0;renderStudio()}
function stMPick(id){const G=ST_GRP.find(x=>x.id===id);if(!G)return;if(!stU(G.req)){if(typeof toast==='function')toast('🔒 '+esc(G.n)+LL(' – vaatii: ',' – requires: ')+stReq(G.req));return}stMGrp=id;stSfx('uiSelect',.4);const p=$('panel');if(p)p.scrollTop=0;renderStudio();if(!timer){const r=ROWS.find(x=>x.sec===id&&x.type!=='slide'&&stU(x.req));if(r)stAudit(r.id)}}
function stMHead(){const b=(k,l,x)=>'<button class="st-mt'+(stMTab===k?' sel':'')+'" data-m="'+k+'" onclick="stMGo(\''+k+'\')"'+(x||'')+'>'+l+'</button>';
 return'<div class="st-mini"><button class="st-mx" onclick="stop();setScreen(\'world\')" aria-label="'+LL('Takaisin kylään','Back to the village')+'">←</button><button class="main" id="stpl2" onclick="stToggle()">'+stPlayLbl()+'</button>'+
  b('n',LL('Nuotit','Notes'))+b('s',LL('Soundit','Sounds'))+b('r',LL('Rakenne','Structure'))+b('b',LL('Biisi','Track'))+b('a','★ <span id="stmq">–</span>',' aria-label="'+LL('Biisin arvio ja vinkit','Track rating and tips')+'"')+
  '<button onclick="stUndo()" aria-label="'+LL('Kumoa','Undo')+'"'+(ST.undo.length?'':' disabled')+'>↶</button><button onclick="stRedo()" aria-label="'+LL('Tee uudelleen','Redo')+'"'+(ST.redo.length?'':' disabled')+'>↷</button>'+
  '<button class="st-mr" onclick="release()">'+LL('Julkaise','Release')+'</button></div>'}
function stMTools(st){const G=stMGrp,rows=ROWS.filter(r=>r.sec===G&&stU(r.req)),gm=rows.every(r=>st.mute[r.id]),gs=rows.every(r=>st.solo[r.id]),bl=stBL().filter(b=>stU(ST_PATREQ[b])),B=(t,fn,lab,c)=>'<button class="'+(c||'')+'" onclick="'+fn+'" aria-label="'+lab+'">'+t+'</button>';
 return'<div class="st-mrivi">'+stNauha(st)+
  (PRE[G]&&stSecOk(G)?'<select class="st-mpk" onchange="applyPre(\''+G+'\',this.value)"><option value="">'+LL('Valmis kuvio…','Ready pattern…')+'</option>'+PRE[G].map((p,i)=>stOpt(i,p.n,0,!stU(p.req))).join('')+'</select>':'')+
  '<button class="st-mtk'+(stMTk?' sel':'')+'" onclick="stMTk=stMTk?0:1;renderStudio()" aria-label="'+LL('Tahdin työkalut','Bar tools')+'" aria-expanded="'+!!stMTk+'">🛠</button></div>'+(stMTab==='n'?stNBox(st):'')+
  (!stMTk&&!stPuutt().length?'':'<div class="st-mtool">'+stJatN(st)+(!stMTk?'':  (G==='mix'?'':B(LL('Hiljaa','Mute'),'stMSG(\''+G+'\',\'mute\')',LL('Mykistä soitin','Mute the instrument'),gm?'sel':'')+B(LL('Soolo','Solo'),'stMSG(\''+G+'\',\'solo\')',LL('Kuuntele vain tätä soitinta','Hear only this instrument'),gs?'sel':''))+
  (G==='drums'?B(LL('Täyttö','Fill'),'stFill()',LL('Täyttö tahdin loppuun','A fill at the end of the bar'))+(stSpOk('dm')?stSubUi():''):'')+B(LL('Muuta vähän','Vary'),'stArvo(\'mut\')',LL('Pieniä satunnaisia muutoksia','Small random changes'))+B(LL('Arvo tahti','Random bar'),'stArvo(\'arvo\')',LL('Arvo koko tahti','Randomise the whole bar'))+B('◀','stShift(-1)',LL('Siirrä askel vasemmalle','Shift one step left'))+B('▶','stShift(1)',LL('Siirrä askel oikealle','Shift one step right'))+
  '<select onchange="stCopy(this.value)"><option value="">'+LL('Kopioi tahtiin…','Copy to bar…')+'</option>'+bl.filter(b=>b!==st.bar).map(b=>stOpt(b,ST_AB[b])).join('')+'</select>'+B(LL('Tyhjennä','Clear'),'clrBar()',LL('Tyhjennä tahti','Clear the bar')))+'</div>')}
function stMRail(st,off){return'<div class="st-rail">'+ST_MORD.map(id=>{const G=ST_GRP.find(x=>x.id===id),ok=stU(G.req),on=ok&&ROWS.some(r=>r.sec===id&&st.p[r.id]&&st.p[r.id].slice(off,off+16).some(v=>v));
 return'<button class="st-rb g-'+id+(stMGrp===id?' sel':'')+(ok?'':' lock')+(on?' has':'')+'" onclick="stMPick(\''+id+'\')"><i>'+(ok?ST_MIC[id]:'🔒')+'</i>'+(ST_PREN[id]||G.n)+'</button>'}).join('')+'</div>'}
// K122: data-n = monesko isku (1–4) alkaa tästä ruudusta, data-h="2" = tahdin jälkipuolisko, joka on puhelimella pystyssä alarivillä. Näkyvät pystyssä (tyylit alla).
const stIsku=i=>(i%4?'':' data-n="'+(i/4+1)+'"')+(i>7?' data-h="2"':'');
// K126: ensimmäisen biisin studio. Näkyvissä ovat vain rummut, basso, liidi, soitto ja julkaisu. Loput tulevat esiin julkaisun jälkeen tai napista (S.stKk = 1).
// Luonnos, jossa on jo osia tai toinen tahti, näytetään aina kokonaan.
const ST_HPR=['drums','bass','lead'],stHelppo=()=>!!S&&!(S.tracks||[]).length&&!S.stKk&&!stCollab&&!ST.bar&&(ST.arr||[]).length<2&&stOpN()<6;
function stKaikki(){S.stKk=1;emit('teko','studio-kaikki');stSfx('uiSelect',.4);try{save()}catch(e){}renderStudio()}
const stHpBox=st=>'<div class="st-hpn"><label>'+LL('Biisin nimi','Track name')+' <input type="text" maxlength="50" value="'+esc(st.name)+'" oninput="ST.name=this.value"></label><button onclick="stKaikki()">'+LL('Näytä kaikki säädöt','Show all controls')+'</button>'+(stMob()?'':'<button onclick="stop();setScreen(\'world\')">'+LL('Takaisin kylään','Back to the village')+'</button>')+'<small>'+LL('Soundit, rakenne ja muut työkalut aukeavat viimeistään, kun ensimmäinen biisi on julkaistu.','Sounds, structure and the other tools open up at the latest when your first track is out.')+'</small></div>';
function renderStudio(){
 if(stDraftFor!==S){stDraftFor=S;stDraftRestore()}
 const st=stNorm(ST),off=st.bar*16,I=stInfo(st),AB=ST_AB;stSlotNow=-1;stUudel=0;stArrKat();if(stNFor!==ST){stNFor=ST;stNAuki='';stVp='';stEhd=null;stKys=null}let nx=0;try{nx=$('stnl').scrollLeft||0}catch(e){}
 let sy=0,sx=0;try{const pe=$('panel'),ge=$('stg');sy=pe&&pe.scrollTop||0;sx=ge&&ge.parentNode&&ge.parentNode.scrollLeft||0}catch(e){}
 let g='<div class="st-gw'+(stPaintMode?' paint':'')+LL('" id="stgw"><div class="grid stg" id="stg"><div class="lbl st-phl">Tahti ','" id="stgw"><div class="grid stg" id="stg"><div class="lbl st-phl">Bar ')+AB[st.bar]+'</div>';
 for(let i=0;i<16;i++)g+='<div class="st-ph'+(i%4?'':' q')+'" data-i="'+i+'">'+(i%4?'·':i/4+1)+'</div>';
 const mob=stMob(),hp=stHelppo();if(hp){stMTab='n';if(!ST_HPR.includes(stMGrp))stMGrp='drums'}const TB=(k,h)=>'<div class="st-t st-t-'+k+'">'+h+'</div>';if(mob&&!stU(ST_GRP.find(x=>x.id===stMGrp).req))stMGrp='drums';
 ST_GRP.forEach(G=>{if(mob&&G.id!==stMGrp)return;const ok=stU(G.req),col=!mob&&st.col[G.id],rows=ROWS.filter(r=>r.sec===G.id),act=rows.filter(r=>stU(r.req));
  if(!ok){g+='<div class="st-gh lock g-'+G.id+'">🔒 '+G.n+LL(' <small>– vaatii: ',' <small>– requires: ')+stReq(G.req)+'</small></div>';return}
  const cnt=rows.reduce((a,r)=>a+st.p[r.id].slice(off,off+16).reduce((x,y)=>x+y,0),0),gm=act.every(r=>st.mute[r.id]),gs=act.every(r=>st.solo[r.id]);
  if(!mob)g+='<div class="st-gh g-'+G.id+'"><button class="st-tw" onclick="stCol(\''+G.id+'\')">'+(col?'▸':'▾')+' '+G.n+'</button><span class="st-cnt">'+(col&&cnt?cnt+LL(' nuottia piilossa',' notes hidden'):'')+'</span>'+(G.id==='bass'?stFcMini('b',st):G.id==='drums'?stFcMini('d',st):'')+(G.id==='drums'?stSubUi():'')+
   (G.id==='mix'?'':'<button class="st-ms m'+(gm?' on':'')+LL('" title="Mykistä ryhmä" onclick="stMSG(\'','" title="Mute group" onclick="stMSG(\'')+G.id+'\',\'mute\')">M</button><button class="st-ms s'+(gs?' on':'')+LL('" title="Soolo" onclick="stMSG(\'','" title="Solo" onclick="stMSG(\'')+G.id+'\',\'solo\')">S</button>')+'</div>';
  if(col)return;
  rows.forEach(r=>{if(!stU(r.req)){if(!mob)g+='<div class="lbl lock">🔒 '+r.name+LL(' – vaatii: ',' – requires: ')+stReq(r.req)+'</div>';return}
   const rtA=stSpOk('dm')?stShA(st.p,r.id):null,jn=stJuuri(r,I)?' st-juu':'';
   g+=LL('<div class="lbl g-'+G.id+'"><span class="st-rn'+jn+' r-'+r.id+'" title="Kuuntele ääni" onclick="stAudit(\'','<div class="lbl g-'+G.id+'"><span class="st-rn'+jn+' r-'+r.id+'" title="Listen to the sound" onclick="stAudit(\'')+r.id+'\')">'+stRowName(r,I)+'</span>'+
    (mob||G.id==='mix'?'':'<button class="st-ms m'+(st.mute[r.id]?' on':'')+LL('" title="Mykistä (vain kuuntelussa)" onclick="stMS(this,\'','" title="Mute (listening only)" onclick="stMS(this,\'')+r.id+'\',\'mute\')">M</button><button class="st-ms s'+(st.solo[r.id]?' on':'')+LL('" title="Soolo" onclick="stMS(this,\'','" title="Solo" onclick="stMS(this,\'')+r.id+'\',\'solo\')">S</button>')+'</div>';
   for(let i=0;i<16;i++)g+='<button class="cell '+r.type+(r.cls?' '+r.cls:'')+(i%4===0?' q':'')+(st.p[r.id][off+i]?' on':'')+'" data-r="'+r.id+'" data-g="'+G.id+'" data-i="'+i+'"'+stIsku(i)+(rtA&&(rtA[off+i]&7)?' data-sh="'+(rtA[off+i]&7)+'"':'')+'></button>'})});
 g+='</div></div>'+stSubBox(st);
 const position=id=>'<div class="st-pos" id="'+id+'" role="group" aria-label="'+LL('Soiva tahti ja askel','Playing bar and step')+'"><b>–</b>'+Array.from({length:16},(_,i)=>'<span'+stIsku(i)+'>'+(i+1)+'</span>').join('')+'</div>';
 g=mob?'<div class="st-mgrid" style="--n:'+ROWS.filter(r=>r.sec===stMGrp&&stU(r.req)).length+'">'+stMRail(st,off)+'<div class="st-mcol">'+stMTools(st)+position('st-pos-mini')+g+'</div></div>':position('st-pos')+g;
 const meter='<div class="st-mm" id="stmm" role="button" tabindex="0" aria-label="'+LL('Miksausmittari: napauta näyttääksesi koko ohjeen','Mix meter: tap to show the full tip')+'" onclick="stMeterTap(this)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){stMeterTap(this);event.preventDefault()}"></div>';
 const mini=mob?stMHead():'<div class="st-mini"><button class="main" id="stpl2" onclick="stToggle()">'+stPlayLbl()+'</button>'+
  stBL().map(b=>stU(ST_PATREQ[b])?'<button class="'+(st.bar===b?'sel':'')+'" onclick="setBar('+b+')">'+AB[b]+'</button>':'').join('')+
  '<button class="st-pm'+(stPaintMode?' sel':'')+LL('" onclick="stPaintToggle(this)" title="Maalaus päällä: vetäminen maalaa nuotteja. Pois päältä: vetäminen vierittää ruudukkoa">🖌 Maalaa</button>','" onclick="stPaintToggle(this)" title="Paint on: dragging paints notes. Off: dragging scrolls the grid">🖌 Paint</button>')+
  LL('<button onclick="release()" style="margin-left:auto">','<button onclick="release()" style="margin-left:auto">')+(asIcon('compact-disc',16)||'🚀')+LL(' Julkaise</button>',' Release</button>')+
  meter+'<div class="st-dr"><button class="main" id="stpl" onclick="stToggle()">'+stPlayLbl()+'</button>'+stNauha(st)+
  '<button onclick="stUndo()" title="'+LL('Kumoa (Ctrl+Z / Z)','Undo (Ctrl+Z / Z)')+'"'+(st.undo.length?'':' disabled')+'>↶</button><button onclick="stRedo()" title="'+LL('Tee uudelleen (Ctrl+Y / Y)','Redo (Ctrl+Y / Y)')+'"'+(st.redo.length?'':' disabled')+'>↷</button><button onclick="release()">'+LL('Julkaise','Release')+'</button></div>'+stNBox(st)+position('st-pos-mini')+'</div>';
 const pk=sec=>stSecOk(sec)?'<select onchange="applyPre(\''+sec+'\',this.value)"><option value="">'+ST_PREN[sec]+'…</option>'+PRE[sec].map((p,i)=>stOpt(i,p.n,0,!stU(p.req))).join('')+'</select>':'';
 const sl=(lab,id,min,max,val,js)=>'<label>'+lab+' <b id="'+id+'">'+val+'</b><input type="range" min="'+min+'" max="'+max+'" value="'+val+'" oninput="'+js+';'+id+'.textContent=this.value;updScore()"></label>';
 const k=st.tab,s=st.snd[k],kn=(lab,f,dis)=>'<label>'+lab+' <input type="range" min="0" max="100" value="'+Math.round(s[f]*100)+'"'+(dis?' disabled':'')+' oninput="stKnob(\''+f+'\',this.value)"></label>';
 const snd=LL('<div class="st-box"><b>'+(asIcon('settings-knobs',15,'st-bi')||'🎛')+' Soundit</b> ','<div class="st-box"><b>'+(asIcon('settings-knobs',15,'st-bi')||'🎛')+' Sounds</b> ')+Object.keys(ST_SND).map(x=>x==='acid'&&!stSecOk('acid')?LL('<button disabled>🔒 Happo</button>','<button disabled>🔒 Acid</button>'):'<button class="'+(x===k?'sel':'')+'" onclick="stTab(\''+x+'\')">'+ST_SNDN[x]+'</button>').join(' ')+
  '<div class="row"><select onchange="stSndPre(this.value)">'+(s.pre<0?LL('<option selected>Oma säätö</option>','<option selected>Custom setting</option>'):'')+ST_SND[k].map((x,i)=>stIaHid(x.req)&&!stU(x.req)&&s.pre!==i?'':stOpt(i,x.n+(x.req&&!stU(x.req)?' ('+stReq(x.req)+')':''),s.pre===i,!stU(x.req))).join('')+'</select>'+stCustUi(k,s)+
  '<select onchange="stKnob(\'wv\',this.value)">'+ST_WV.map(x=>stOpt(x[0],x[1],s.wv===x[0])).join('')+'</select>'+kn(LL('Suodin','Filter'),'cut')+kn(LL('Resonanssi','Resonance'),'res')+kn(LL('Häntä','Decay'),'dec')+
  (k==='bass'?'':stU({fx:1})?kn(LL('Kaiku','Echo'),'dly'):LL('<small>🔒 Kaiun säätö: ','<small>🔒 Echo control: ')+stReq({fx:1})+'</small>')+'<button onclick="stAudit(\''+(k==='lead'?'l3':k==='bass'?'b0':'a1')+LL('\')">🔊 Kokeile</button></div>','\')">🔊 Try it</button></div>')+
  laSwpRow(st)+'</div>';
 // K108: pohjanuotti ja asteikko ovat koneella heti ruudukon yläpuolella (puhelimella Biisi-välilehdellä), koska kaikki muu rakentuu niiden päälle
 const sav='<div class="row st-sav"><label>'+LL('Pohjanuotti ','Root note ')+'<select data-sav="k" onchange="stSetKey(this.value)">'+ST_KEYS.map((x,i)=>stOpt(i,x,st.key===i)).join('')+'</select></label>'+
  '<label>'+LL('Asteikko ','Scale ')+'<select data-sav="s" onchange="stSetSc(this.value)">'+stScL().map(x=>stOpt(x,stScN(x)+(stU(ST_SC[x].req)?'':' ('+stReq(ST_SC[x].req)+')'),st.sc===x,!stU(ST_SC[x].req))).join('')+'</select></label>'+
  '<span class="st-dim">'+LL(ST_SC[st.sc].s.length+' ääntä 12:sta: ',ST_SC[st.sc].s.length+' of 12 notes: ')+ST_SC[st.sc].s.map((x,i)=>i?stNote(x+st.key):'<b>'+stNote(st.key)+'</b>').join(' ')+' · '+ST_SCD[st.sc]+'</span></div>';
 // K106: ruudukko heti ylhäällä, harvemmin tarvittavat säädöt sen alla
 $('panel').innerHTML='<div class="panel st-sm'+(mob?' st-m st-m-'+stMTab:'')+(hp?' st-hp':'')+'">'+mini+TB('b',stCollabBox())+
 (mob?'':TB('n',sav+LL('<div class="row"><span class="st-dim">Nuottipaketit:</span>','<div class="row"><span class="st-dim">Note packs:</span>')+Object.keys(PRE).map(pk).join('')+'</div>'+
  '<div class="row">'+LL('<select onchange="stCopy(this.value)"><option value="">Kopioi →…</option>','<select onchange="stCopy(this.value)"><option value="">Copy →…</option>')+stBL().filter(b=>b!==st.bar).map(b=>stOpt(b,LL('tahtiin ','to bar ')+AB[b],0,!stU(ST_PATREQ[b]))).join('')+'</select>'+stJatN(st)+
  LL('<button onclick="stShift(-1)" title="Siirrä tahtia askel vasemmalle">◀</button><button onclick="stShift(1)" title="Siirrä tahtia askel oikealle">▶</button>','<button onclick="stShift(-1)" title="Shift the bar one step left">◀</button><button onclick="stShift(1)" title="Shift the bar one step right">▶</button>')+
  LL('<button onclick="clrBar()">Tyhjennä</button><button onclick="stFill()" title="Täyttö tahdin viimeiselle neljäsosalle (askeleet 13–16)">🥁 Täyttö</button><button onclick="stArvo(\'mut\')" title="Pieniä satunnaisia muutoksia">🧬 Mutatoi</button><button onclick="stArvo(\'arvo\')">🎲 Arvo tahti</button></div>','<button onclick="clrBar()">Clear</button><button onclick="stFill()" title="A fill for the last quarter of the bar (steps 13–16)">🥁 Fill</button><button onclick="stArvo(\'mut\')" title="Small random changes">🧬 Mutate</button><button onclick="stArvo(\'arvo\')">🎲 Random bar</button></div>')))+
 TB('n',g+(hp?stHpBox(st):''))+(mob?TB('r',(stMTab==='r'?stNBox(st):'')+stRak(st)):'')+TB('s',snd+laBox(st)+stFcBox(st)+stBdBox(st)+stAkBox(st))+
 TB('b','<h2 class="st-h2">'+(asIcon('piano-keys',22)||'🎹')+' Studio</h2>'+
 '<div class="row"><input type="text" maxlength="50" value="'+esc(st.name)+LL('" oninput="ST.name=this.value"><button onclick="ST.name=rnd(NA)+\' \'+rnd(NB);renderStudio()">🎲 Nimi</button>','" oninput="ST.name=this.value"><button onclick="ST.name=rnd(NA)+\' \'+rnd(NB);renderStudio()">🎲 Name</button>')+
  LL('<button onclick="stInspire()" title="Arpoo tunnelman, asteikon, tempon ja soundit. Nuotteihin ei kosketa (Kumoa palauttaa).">💡 Inspiroidu</button>','<button onclick="stInspire()" title="Rolls a mood, scale, tempo and sounds. Your notes are not touched (Undo restores).">💡 Inspire me</button>')+
  LL('<select onchange="ST.mood=this.value" title="Tunnelma tallentuu biisiin"><option value="">Tunnelma…</option>','<select onchange="ST.mood=this.value" title="The mood is saved with the track"><option value="">Mood…</option>')+ST_MOOD.map(m=>stOpt(m,stMoodT(m),st.mood===m)).join('')+'</select>'+
  LL('<select onchange="ST.ded=this.value" title="Omista biisi jollekulle – hän huomaa sen"><option value="">Ei omistusta</option>','<select onchange="ST.ded=this.value" title="Dedicate the track to someone – they will notice"><option value="">No dedication</option>')+Object.keys(ST_DED).map(k=>stOpt(k,LL('💝 Omistettu ','💝 Dedicated to ')+ST_DED[k],st.ded===k)).join('')+'</select></div>'+(stInspMsg?'<div class="st-insp">'+stInspMsg+'</div>':'')+
 '<div class="row">'+sl(LL('Tempo','Tempo'),'bv',Math.min(120,st.bpm),Math.max(190,st.bpm),st.bpm,'ST.bpm=+this.value')+sl(LL('Outous','Weirdness'),'wv',0,100,st.w,'ST.w=+this.value')+sl(LL('Swing','Swing'),'swv',0,60,st.sw,'ST.sw=+this.value')+'</div>'+
 (mob?sav:'')+
 LL('<div class="row"><select class="st-tpl" onchange="stTplKysy(this.value)" title="Täyttää tahdit, tempon, asteikon, soundit ja rakenteen kerralla. Korvaa nykyiset tahdit (Kumoa palauttaa).">','<div class="row"><select class="st-tpl" onchange="stTplKysy(this.value)" title="Fills the bars, tempo, scale, sounds and structure in one go. Replaces your current bars (Undo restores them).">')+
  LL('<option value="">🎼 Tyylipohja (aloittelijalle)…</option>','<option value="">🎼 Style template (for beginners)…</option>')+Object.keys(ST_TPL).map(k=>stOpt(k,ST_TPL[k].n+' – '+ST_TPL[k].bpm+' BPM',0)).join('')+'</select></div>'+'<div class="st-jkp"></div>'+stToolsRow(st)+stK13Box(st))+
 TB('a',(mob?meter:'')+'<canvas id="stviz" class="st-viz" width="480" height="64" title="'+LL('Napauta: vaihda spektrin, oskilloskoopin, revontulien ja kehien välillä','Tap: switch between spectrum, oscilloscope, aurora and rings')+'" onclick="stVizMode=(stVizMode+1)%4;stVizNow()"></canvas>')+TB('a','<div id="sc"></div>')+TB('b',stRoom()+
 LL('<div class="row"><button class="main" onclick="release()">Julkaise biisi (viikko kuluu)</button><button onclick="stop();setScreen(\'world\')">Takaisin kartalle</button><button onclick="stOpAla()">🧭 Näytä opastus</button></div>','<div class="row"><button class="main" onclick="release()">Release the track (a week passes)</button><button onclick="stop();setScreen(\'world\')">Back to the map</button><button onclick="stOpAla()">🧭 Show the guide</button></div>')+
 LL('<div class="st-dim">Maalaa nuotteja vetämällä · rivin nimeä napauttamalla kuulet äänen · rivin M-nappi mykistää ja S-nappi soolottaa · Välilyönti soittaa/pysäyttää · Z kumoaa, Y tekee uudelleen · 1–4 (1–8) vaihtavat tahtia · L vaihtaa tahti- ja biisisilmukan välillä · M-näppäin mutatoi','<div class="st-dim">Drag to paint notes · tap a row name to hear its sound · the row M button mutes and S button solos · Space plays/stops · Z undoes, Y redoes · 1–4 (1–8) switch bars · L toggles bar and song loop · the M key mutates')+(stSpOk('dm')?LL(' · Hienojako-tila avaa rumpuriville neljä paikkaa askelta kohti',' · Subdivision mode opens four slots per step on a drum row'):'')+(stSpOk('muuk')?LL(' · F avaa suodinkäyrän',' · F opens the filter curve'):'')+'</div>')+stKysH()+'</div>';
 stMeterDirty=1;updScore();stVizNow();stFcDraw();
 if(timer&&cur===ST&&stVizStep>=0&&stStepBar>=0)stHead(stVizStep,{b:stStepBar});
 try{const pe=$('panel'),ge=$('stgw'),ne=$('stnl');if(sy&&pe)pe.scrollTop=sy;if(sx&&ge)ge.scrollLeft=sx;if(ne){ne.scrollLeft=nx;const v=ne.querySelector('.sel');if(v&&!(timer&&ST.loop==='song'))stNVieri(v)}if(stKys){const q=/** @type {any} */(document.querySelector('.st-ky button'));if(q)q.focus()}}catch(e){}try{stOpPaiv()}catch(e){}try{stVpPiir()}catch(e){}}
// ---------- Suodinkäyrä-editori (Muuk 313): tila päälle → piirtoalue; vedä sormella tai hiirellä koko tahdin leveydeltä ----------
let stFcMode=false,stFcWhich='b',stFcLongN=2,stFcMsg='',stFcP=null;
function stFcMini(w,st){const a=stSpOk('muuk')?stFcGet(w,st.bar):null;if(!a)return'';
 return''+LL('<svg class="st-fcm" viewBox="0 0 48 16" role="img"><title>Suodinkäyrä, tahti ','<svg class="st-fcm" viewBox="0 0 48 16" role="img"><title>Filter curve, bar ')+ST_AB[st.bar]+'</title><polyline points="'+a.map((v,i)=>(i*3.2).toFixed(1)+','+(14-v*12).toFixed(1)).join(' ')+'"/></svg>'}
function stFcBox(st){
 if(!stSpOk('muuk'))return''+LL('<div class="st-lk">🔒 Suodinkäyrä – ','<div class="st-lk">🔒 Filter curve – ')+(stIaOn()?LL('vaatii Muuk 313 -erikoissyntikan','requires the Muuk 313 special synth'):LL('vaatii erikoislaitteen','requires a special device'))+'</div>';
 const AB=ST_AB,w=stFcWhich,a=stFcGet(w,st.bar);
 let h=LL('<div class="st-box st-fc"><b>🎛 Suodinkäyrä</b> <small>Piirrä suotimen avautuminen koko tahdin mitalle. Bassolla ja rummuilla on omat käyrät. Tyhjä käyrä = suodin auki.</small>','<div class="st-box st-fc"><b>🎛 Filter curve</b> <small>Draw the filter opening across the whole bar. The bass and drums have their own curves. An empty curve = filter open.</small>')+
  '<div class="row"><button class="'+(stFcMode?'sel':'')+LL('" onclick="stFcToggle()">🎛 Suodinkäyrä','" onclick="stFcToggle()">🎛 Filter curve')+(stFcMode?' ✓':'')+'</button>';
 if(!stFcMode){const on=['b','d'].map(x=>{const l=stBL().filter(b=>stFcGet(x,b)).map(b=>AB[b]).join('');return l?ST_FCW[x]+': '+l:''}).filter(Boolean);
  return h+'<span class="st-dim">'+(on.length?LL('Käyrät tahdeissa – ','Curves in bars – ')+on.join(' · '):LL('Ei käyriä: suodin on auki','No curves: the filter is open'))+'</span></div></div>'}
 h+=['b','d'].map(x=>'<button class="'+(x===w?'sel':'')+'" onclick="stFcPick(\''+x+'\')">'+(x==='b'?'🔊 ':'🥁 ')+ST_FCW[x]+'</button>').join('')+'</div>'+
  LL('<canvas id="stfc" width="640" height="140" title="Piirrä käyrä vetämällä"></canvas>','<canvas id="stfc" width="640" height="140" title="Draw a curve by dragging"></canvas>')+
  LL('<small>Tahti ','<small>Bar ')+AB[st.bar]+' · '+ST_FCW[w]+': '+(a?LL('käyrä päällä','curve on'):LL('ei automaatiota (suodin auki)','no automation (filter open)'))+(stFcMsg?' · <b>'+esc(stFcMsg)+'</b>':'')+'</small>'+
  LL('<div class="row"><button onclick="stFcClear()" title="Poistaa käyrän: suodin on taas auki">Tyhjennä</button>','<div class="row"><button onclick="stFcClear()" title="Removes the curve: the filter is open again">Clear</button>')+
  Object.keys(ST_FCSH).map(k=>'<button onclick="stFcPreset(\''+k+'\')">'+ST_FCSH[k].n+'</button>').join('')+
  LL('<button onclick="stFcCont()" title="Aloittaa käyrän siitä, mihin edellinen tahti (tai biisissä edellinen osa) jäi">↪ Jatka edellisestä</button></div>','<button onclick="stFcCont()" title="Starts the curve where the previous bar (or the previous section of the track) left off">↪ Continue from previous</button></div>')+
  LL('<div class="row"><label>Pitkä pyyhkäisy <select onchange="stFcLongN=+this.value">','<div class="row"><label>Long sweep <select onchange="stFcLongN=+this.value">')+[2,3,4].map(n=>stOpt(n,n+LL(' tahtia',' bars'),stFcLongN===n)).join('')+'</select></label>'+
  Object.keys(ST_FCSH).map(k=>'<button onclick="stFcLong(\''+k+'\',stFcLongN)">'+ST_FCSH[k].n+'</button>').join('')+'</div>'+
  LL('<small>Pitkä pyyhkäisy levittää yhden käyrän peräkkäisille tahdeille (A, B, C…). Laita biisin osat samaan järjestykseen, niin suodin kulkee osasta toiseen.</small></div>','<small>A long sweep spreads one curve over consecutive bars (A, B, C…). Put the sections of the track in the same order and the filter flows from one section to the next.</small></div>');
 return h}
function stFcToggle(){if(!stSpOk('muuk'))return false;stFcMode=!stFcMode;stFcMsg='';renderStudio();return true}
function stFcPick(w){if(!ST_FCW[w])return false;stFcWhich=w;stFcMsg='';renderStudio();return true}
function stFcClear(){if(!stSpOk('muuk'))return false;stNorm(ST);stSnap();ST.p.fc[stFcWhich][ST.bar]=null;stFcMsg='';renderStudio();return true}
function stFcPreset(sh){const S0=ST_FCSH[sh];if(!S0||!stSpOk('muuk'))return false;stNorm(ST);stSnap();
 ST.p.fc[stFcWhich][ST.bar]=stFcArr(Array.from({length:16},(_,i)=>S0.f(i/15)));stFcMsg='';renderStudio();return true}
// Jatka edellisestä: käyrä alkaa edellisen tahdin (tai sovituksessa edellisen osan tahdin) viimeisestä arvosta
function stFcCont(){if(!stSpOk('muuk'))return false;stNorm(ST);const w=stFcWhich,pa=stFcPrevArr(w,ST.bar);
 if(!pa){stFcMsg=LL('Edellisessä tahdissa ei ole käyrää – piirrä se ensin','The previous bar has no curve – draw it first');renderStudio();return false}
 stSnap();ST.p.fc[w][ST.bar]=stFcContinue(pa,stFcGet(w,ST.bar));stFcMsg=LL('käyrä jatkuu edellisestä','the curve continues from the previous one');renderStudio();return true}
// Pitkä pyyhkäisy: yksi käyrä n peräkkäiselle tahdille (alkaen valitusta, tarvittaessa aiemmasta jos oikealla ei ole tilaa)
function stFcLong(sh,n){const S0=ST_FCSH[sh];n=Math.max(2,Math.min(4,n|0||2));if(!S0||!stSpOk('muuk'))return false;stNorm(ST);
 let b0=Math.min(ST.bar,stNB(ST)-n);while(b0>0&&!stU(ST_PATREQ[b0+n-1]))b0--;let m=0;while(m<n&&stU(ST_PATREQ[b0+m]))m++;
 if(m<2){stFcMsg=LL('Pitkä pyyhkäisy tarvitsee kaksi avointa tahtia peräkkäin','A long sweep needs two unlocked bars in a row');renderStudio();return false}
 stSnap();for(let k=0;k<m;k++)ST.p.fc[stFcWhich][b0+k]=stFcArr(Array.from({length:16},(_,i)=>S0.f((k*16+i)/(m*16-1))));
 stFcMsg=LL('pyyhkäisy kulkee tahdeista ','the sweep runs across bars ')+ST_AB[b0]+'–'+ST_AB[b0+m-1];renderStudio();return true}
// stFcStroke: yksi vedon pala (sarake 0–15, arvo 0–1); täyttää edellisen ja nykyisen sarakkeen väliin suoran. Palauttaa uuden "viimeisen pisteen".
function stFcStroke(w,bar,col,v,last){if(!ST_FCW[w]||!(bar>=0&&bar<stNB(ST))||!stSpOk('muuk'))return last||null;stNorm(ST);
 col=Math.max(0,Math.min(15,col|0));v=Math.round(stC01(+v||0)*100)/100;let a=ST.p.fc[w][bar];if(!a)a=ST.p.fc[w][bar]=Array(16).fill(v);
 const l=last?last.c:col,lv=last?last.v:v,n=Math.abs(col-l);
 for(let k=0;k<=n;k++)a[l+(col>=l?k:-k)]=Math.round((n?lv+(v-lv)*k/n:v)*100)/100;
 return{c:col,v}}
function stFcPos(e){const c=$('stfc');if(!c||!c.getBoundingClientRect)return null;const r=c.getBoundingClientRect();if(!(r.width>0&&r.height>0))return null;
 return{col:Math.floor((e.clientX-r.left)/r.width*16),v:1-(e.clientY-r.top)/r.height}}
function stFcDraw(){try{const c=$('stfc');if(!c||!c.getContext)return;const g=c.getContext('2d'),W=c.width||640,H=c.height||140,a=stFcGet(stFcWhich,ST.bar),col=stFcWhich==='b'?'#8ab8ff':'#ffd84a',pv=stFcLast(stFcWhich,ST.bar);
 g.fillStyle='#0d0a1e';g.fillRect(0,0,W,H);g.lineWidth=1;
 for(let i=0;i<=16;i++){g.strokeStyle=i%4?'rgba(255,255,255,.06)':'rgba(255,255,255,.2)';const x=Math.round(i*W/16)+.5;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 [.25,.5,.75].forEach(y=>{g.strokeStyle='rgba(255,255,255,.07)';g.beginPath();g.moveTo(0,y*H);g.lineTo(W,y*H);g.stroke()});
 if(pv!=null){const y=(1-pv)*H;g.strokeStyle='rgba(255,255,255,.5)';if(g.setLineDash)g.setLineDash([5,5]);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();if(g.setLineDash)g.setLineDash([]);
  g.fillStyle='rgba(255,255,255,.65)';g.font='12px sans-serif';g.fillText(LL('edellisen loppu','end of previous'),5,Math.max(12,y-4))}
 if(a){const bw=W/16;g.fillStyle=col+'44';a.forEach((v,i)=>g.fillRect(i*bw+2,(1-v)*H,bw-4,v*H));
  g.strokeStyle=col;g.lineWidth=3;g.lineJoin='round';g.beginPath();a.forEach((v,i)=>{const x=(i+.5)*bw,y=(1-v)*H;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
 else{g.fillStyle='rgba(255,255,255,.55)';g.font='15px sans-serif';g.textAlign='center';g.fillText(LL('Piirrä käyrä vetämällä sormella tai hiirellä','Draw a curve by dragging with a finger or mouse'),W/2,H/2);g.textAlign='left'}}catch(e){}}
document.addEventListener('pointerdown',e=>{if(screen!=='studio'||dlg||e.button>0)return;const t=e.target;if(!t||t.id!=='stfc'||!stSpOk('muuk'))return;
 const q=stFcPos(e);if(!q)return;stSnap('fc');stFcP=stFcStroke(stFcWhich,ST.bar,q.col,q.v,null)||{c:0,v:0};try{t.setPointerCapture(e.pointerId)}catch(x){}stFcDraw();if(e.cancelable)e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!stFcP||screen!=='studio')return;const q=stFcPos(e);if(q){stFcP=stFcStroke(stFcWhich,ST.bar,q.col,q.v,stFcP)||stFcP;stFcDraw();if(e.cancelable)e.preventDefault()}});
const stFcEnd=()=>{if(!stFcP)return;stFcP=null;if(screen==='studio')renderStudio()};
document.addEventListener('pointerup',stFcEnd);document.addEventListener('pointercancel',stFcEnd);
// ---------- EHON-bassokaiku ----------
function stBdBox(st){
 if(!stSpOk('ehon'))return''+LL('<div class="st-lk">🔒 Bassokaiku – ','<div class="st-lk">🔒 Bass echo – ')+(stIaOn()?LL('vaatii EHON-kaikupaketin','requires the EHON echo pack'):LL('vaatii erikoislaitteen','requires a special device'))+'</div>';
 const b=stBdNorm(st.p.bd);
 return''+LL('<div class="st-box st-bd"><b>🔊 Bassokaiku (EHON)</b> <small>Kaiku kuuluu vain basson yläosassa (ylipäästö noin 200 Hz), joten sub pysyy kuivana. Pidä mix alle puolen.</small><div class="row">','<div class="st-box st-bd"><b>🔊 Bass echo (EHON)</b> <small>The echo is heard only on the upper part of the bass (high-pass at about 200 Hz), so the sub stays dry. Keep the mix under half.</small><div class="row">')+
  '<button class="'+(b.on?'sel':'')+'" onclick="stBdSet(\'on\','+(b.on?0:1)+LL(')">Kaiku ',')">Echo ')+(b.on?LL('päällä ✓','on ✓'):LL('pois','off'))+'</button>'+
  LL('<label>Väli <select onchange="stBdSet(\'iv\',this.value)">','<label>Interval <select onchange="stBdSet(\'iv\',this.value)">')+ST_BDIV.map(x=>stOpt(x.s,x.n,b.iv===x.s)).join('')+'</select></label></div><div class="row">'+
  LL('<label>Palaute <b id="stbdfb">','<label>Feedback <b id="stbdfb">')+Math.round(b.fb*100)+' %</b><input type="range" min="0" max="70" value="'+Math.round(b.fb*100)+'" oninput="stBdSet(\'fb\',this.value)"></label>'+
  LL('<label>Määrä <b id="stbdmix">','<label>Amount <b id="stbdmix">')+Math.round(b.mix*100)+' %</b><input type="range" min="0" max="100" value="'+Math.round(b.mix*100)+'" oninput="stBdSet(\'mix\',this.value)"></label>'+
  LL('<button onclick="stBdTry()">🔊 Kokeile</button></div></div>','<button onclick="stBdTry()">🔊 Try it</button></div></div>')}
function stBdSet(f,v){if(!stSpOk('ehon'))return false;stNorm(ST);if(!/^(on|iv|fb|mix)$/.test(f))return false;stSnap('bd'+f);const b=Object.assign({},ST.p.bd);
 if(f==='on')b.on=+v?1:0;else if(f==='iv')b.iv=+v;else b[f]=+v/100;
 ST.p.bd=stBdNorm(b);
 if(f==='fb'||f==='mix'){const e=$('stbd'+f);if(e)e.textContent=Math.round(ST.p.bd[f]*100)+' %';updScore()}
 else{renderStudio();if(ST.p.bd.on&&!timer)stBdTry()}
 return true}
function stBdTry(){if(!stSpOk('ehon'))return false;
 try{actx();stBdNow();const t=ac.currentTime+.02,d=60/stBpm(ST)/4,I=stInfo(ST);stFire('b1',t,d*2,I,0,1,null);stFire('b0',t+d*4,d*2,I,0,1,null)}catch(e){}return true}
// ---------- Emäs Akasha: käyttöliittymä ("plugin-ikkuna"): tumma metalli, messinki, puu ----------
addCss('.st-h2{font-family:"Kenney Future","Kenney Future Narrow",system-ui,sans-serif;letter-spacing:.5px}.st-sm svg.gi{vertical-align:-3px;flex:0 0 auto}.st-box>b .gi{color:var(--g)}'+
 '.st-ak{--brs:#c99a4b;--brl:#f2d28a;padding:0;border:2px solid var(--brs);border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#2b2823,#15120e);box-shadow:inset 0 0 0 1px #000a,0 3px 12px #000a;max-width:100%;box-sizing:border-box}'+
 '.st-ak .ak-hd{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:8px 10px;background:repeating-linear-gradient(95deg,#4a2c17 0 7px,#573420 7px 9px,#6b4423 9px 16px),#4a2c17;border-bottom:2px solid var(--brs);box-shadow:inset 0 -2px 4px #0008}'+
 '.st-ak .ak-ttl{display:flex;align-items:center;gap:7px;font-family:"Kenney Future","Kenney Future Narrow",system-ui,sans-serif;font-size:16px;letter-spacing:1px;color:var(--brl);text-shadow:0 2px 0 #000a;text-transform:uppercase}.st-ak .ak-ttl svg{color:var(--brl);flex:0 0 auto}'+
 '.st-ak .ak-sub{color:#d9c39a;font-size:11px;opacity:.85;flex:1 1 auto}'+
 '.st-ak .ak-pw{margin-left:auto;display:inline-flex;align-items:center;gap:5px;border:2px solid #7a5a2a;background:linear-gradient(#3b342b,#241f19);color:#d9c39a;border-radius:18px;padding:4px 12px}'+
 '.st-ak .ak-pw.on{background:linear-gradient(#e0a23a,#b9781f);color:#1a0f00;border-color:var(--brl);box-shadow:0 0 12px #ffb43a99}'+
 '.st-ak .ak-bd{padding:8px 10px 10px}.st-ak .row{flex-wrap:wrap;align-items:center}.st-ak select{max-width:100%}.st-ak input[type=range]{accent-color:#d9a441;width:100%;box-sizing:border-box}'+
 '.st-ak .ak-kg{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin:6px 0}'+
 '.st-ak .ak-k{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;border-radius:10px;background:linear-gradient(#242019,#1a1712);border:1px solid #4a3c26;text-align:center}'+
 '.st-ak .ak-k b{font-size:12px;color:var(--brl);font-weight:600}.st-ak .ak-k i{font-style:normal;font-size:12px;color:#fff}'+
 '.st-ak .ak-dial{position:relative;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5b564b,#1d1a15 70%);border:2px solid var(--brs);box-shadow:0 2px 4px #000c,inset 0 0 6px #000a;--v:.5}'+
 '.st-ak .ak-dial::after{content:"";position:absolute;left:calc(50% - 1.5px);top:3px;width:3px;height:calc(50% - 3px);border-radius:2px;background:var(--brl);transform-origin:50% 100%;transform:rotate(calc(-135deg + var(--v)*270deg))}'+
 '.st-ak .ak-h{margin:10px 0 4px;color:var(--brl);font-family:"Kenney Future Narrow","Kenney Future",system-ui,sans-serif;letter-spacing:.5px;border-bottom:1px solid #4a3c26;padding-bottom:2px}.st-ak .ak-h small{color:#bda980;font-family:system-ui,sans-serif;letter-spacing:0}'+
 '.st-ak .ak-sr{display:grid;grid-template-columns:30px minmax(80px,120px) 1fr 44px;gap:6px;align-items:center;margin:2px 0}.st-ak .ak-sr.ak-r{grid-template-columns:30px minmax(80px,120px) 1fr 44px;padding-left:0;opacity:.95}'+
 '.st-ak .ak-sr .ak-n{font-size:12px;color:#e6d6b0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-ak .ak-sr.ak-r .ak-n{grid-column:1/3;padding-left:16px}.st-ak .ak-sr b{font-size:12px;text-align:right;color:#fff}.st-ak .ak-x{padding:0;min-width:28px}'+
 '.st-ak .ak-se{display:grid;grid-template-columns:minmax(70px,1fr) 64px minmax(110px,2fr) minmax(110px,2fr);gap:6px 10px;align-items:center;margin:4px 0;padding:4px 6px;border-radius:8px;background:#1d1a15;border-left:4px solid var(--brs)}.st-ak .ak-se.dim{opacity:.6}'+
 '.st-ak .ak-se b{font-size:13px;color:#fff}.st-ak .ak-se label{display:flex;flex-direction:column;font-size:11px;color:#d9c39a}.st-ak .ak-se label i{font-style:normal;color:#fff;float:right}.st-ak .ak-sw.sel{background:var(--brs);color:#1a0f00}'+
 '@media (max-width:520px){.st-ak .ak-se{grid-template-columns:1fr 70px}.st-ak .ak-se label{grid-column:1/-1}.st-ak .ak-sr{grid-template-columns:44px minmax(56px,88px) 1fr 40px}.st-ak .ak-ttl{font-size:14px}'+
 // K15: kosketuskohteet ≥44 px ja liukusäätimille tilaa sormelle (360 px)
 '.st-ak button,.st-ak select{min-height:44px}.st-ak .ak-x{min-width:44px}.st-ak input[type=range]{min-height:32px}.st-ak .ak-hd{padding:6px 8px}.st-ak .ak-bd{padding:8px 6px 10px}.st-ak .ak-sub{flex:1 1 100%}}'+
 // puhelin: Akashan napit, valinnat ja liukusäätimet ≥44 px kosketukselle (leveysehdosta riippumatta)
 'body.mob .st-ak .ak-sr .ak-n{white-space:normal;line-height:1.15}body.mob .st-ak button,body.mob .st-ak select{min-height:44px}body.mob .st-ak .ak-x{min-width:44px}body.mob .st-ak input[type=range]{min-height:44px}');
let stAkOpen={};
const stAkHz={hp:p=>Math.round(20*Math.pow(50,Math.max(0,Math.min(100,+p))/100)),lp:p=>Math.round(1000*Math.pow(16,Math.max(0,Math.min(100,+p))/100))},stAkPos={hp:h=>Math.round(100*Math.log(h/20)/Math.log(50)),lp:h=>Math.round(100*Math.log(h/1000)/Math.log(16))};
const stAkFmt=(f,v)=>f==='hp'?Math.round(v)+' Hz':f==='lp'?(v>=10000?Math.round(v/1000):Math.round(v/100)/10)+' kHz':Math.round(v*100)+' %';
function stAkSet(f,v){if(!stAkOk()||!/^(on|iv|fb|hp|lp|w|mod|mix)$/.test(f))return false;stNorm(ST);stSnap('ak'+f);const b=Object.assign({},ST.p.ak);
 if(f==='on'){b.on=+v?1:0;if(b.on&&!Object.keys(b.snd).length)b.snd=stAkDefSnd()}
 else if(f==='iv')b.iv=+v;else if(f==='hp'||f==='lp')b[f]=stAkHz[f](+v);else b[f]=+v/100;
 ST.p.ak=stAkNorm(b);
 if(f==='on'||f==='iv'){stSfx('uiToggle');renderStudio();stAkNow();if(f==='on'&&ST.p.ak.on&&!timer)stAkTry()}
 else{const e=$('stak'+f);if(e)e.textContent=stAkFmt(f,ST.p.ak[f]);updScore();stAkNow()}
 return true}
// lähetys: k = rivin id tai 'g:<ryhmä>' (kaikki ryhmän avatut rivit); v 0–100
function stAkSnd(k,v){if(!stAkOk())return false;stNorm(ST);let ids;if(/^g:/.test(k))ids=stAkRowsOf(k.slice(2));else if(ST_SNDR.indexOf(k)>=0)ids=[k];else return false;
 const x=Math.max(0,Math.min(100,+v||0))/100;stSnap('aksnd'+k);const b=Object.assign({},ST.p.ak),sn=Object.assign({},b.snd);
 ids.forEach(id=>{if(!stU(ST_ROW[id].req))return;if(x>0)sn[id]=x;else delete sn[id]});b.snd=sn;ST.p.ak=stAkNorm(b);
 try{const A=ST.p.ak.snd;ids.forEach(id=>{const e=$('staks_'+id);if(e)e.textContent=Math.round((A[id]||0)*100)+' %'});ST_AKG.forEach(g=>{const e=$('staks_g'+g);if(e){let m=0;stAkRowsOf(g).forEach(id=>{if(A[id]>m)m=A[id]});e.textContent=Math.round(m*100)+' %'}})}catch(e){}
 updScore();stAkNow();return true}
function stAkSec(t,f,v){if(!stAkOk()||!ST_SECT[t]||!/^(on|mix|fb)$/.test(f))return false;stNorm(ST);stSnap('aks'+t+f);const b=Object.assign({},ST.p.ak),sc=Object.assign({},b.sec),s=Object.assign({},sc[t]);
 if(f==='on')s.on=+v?1:0;else s[f]=+v/100;sc[t]=s;b.sec=sc;ST.p.ak=stAkNorm(b);
 if(f==='on'){stSfx('uiToggle');renderStudio()}else{const e=$('stak'+f[0]+'_'+t);if(e)e.textContent=Math.round(ST.p.ak.sec[t][f]*100)+' %'}
 updScore();stAkNow();return true}
function stAkPreset(id){const P=ST_AKPRE[id];if(!P||!stAkOk())return false;stNorm(ST);stSnap();const o=Object.assign({on:1},P.v,{snd:{},sec:{}});
 for(const g in P.g)stAkRowsOf(g).forEach(r=>{if(stU(ST_ROW[r].req))o.snd[r]=P.g[g]});
 for(const r in(P.r||{}))if(ST_ROW[r]&&stU(ST_ROW[r].req))o.snd[r]=P.r[r];
 for(const t in P.sec)o.sec[t]=P.sec[t];
 ST.p.ak=stAkNorm(o);stSfx('uiSelect');renderStudio();stAkNow();if(!timer)stAkTry();return true}
function stAkExp(g){stAkOpen[g]=!stAkOpen[g];renderStudio()}
function stAkRef(){if(Object.keys(stAkOpen).some(k=>stAkOpen[k]))renderStudio()}
function stAkDial(el){try{const d=el.parentNode.firstElementChild,mn=+el.min,mx=+el.max;d.style.setProperty('--v',((+el.value-mn)/(mx-mn)).toFixed(3))}catch(e){}}
// kuuntele: soittaa parilla liidinuotilla Akashan läpi (jos jokin soiva rivi lähettää)
function stAkTry(){if(!stAkOk())return false;
 try{actx();const a=stAkRead(ST);if(!a)return false;stAkKey='';const d=60/stBpm(ST)/4,t=ac.currentTime+.03,I=stInfo(ST);stAkStep(a,ST,t,d,0,null);
  let ids=['l3','l1','l5'].filter(id=>a.snd[id]>0&&stU(ST_ROW[id].req));if(!ids.length)ids=Object.keys(a.snd).filter(id=>ST_ROW[id]&&ST_ROW[id].type!=='slide'&&id!=='kick'&&ST_MG[id]!=='bass').slice(0,2);
  ids.slice(0,2).forEach((id,k)=>{stAkCur={id,lv:a.snd[id]};try{stFire(id,t+k*d*3,d*2,I,0,1,null)}finally{stAkCur=null}});return ids.length>0}catch(e){stAkCur=null;return false}}
function stAkBox(st){
 if(!stAkOk()){if(!(stIaOn()&&S&&S.ia&&S.ia.fxb))return'';
  return'<div class="st-lk st-found">'+'<img alt="" src="'+pxKuva('laitteet','akasha0')+'">'+' '+(S.jr&&S.jr.vst>=1?LL('Jörö tutkii laitetta…','Jörö is studying the device…'):LL('Rikkinäinen kaikulaite odottaa korjaajaa. Metsässä asuu kuulemma joku, joka osaa mallintaa sellaisen plugariksi.','A broken echo device is waiting for someone to fix it. Somebody in the forest is said to be able to model one as a plugin.'))+'</div>'}
 const a=stAkNorm(st.p.ak),I=stInfo(st),q=(f,v)=>f==='hp'||f==='lp'?stAkPos[f](v):Math.round(v*100);
 const kn=(lab,f,mx,tip)=>{const v=q(f,a[f]);return'<label class="ak-k" title="'+esc(tip)+'"><span class="ak-dial" style="--v:'+(v/mx).toFixed(3)+'"></span><b>'+lab+'</b><i id="stak'+f+'">'+stAkFmt(f,a[f])+'</i><input type="range" min="0" max="'+mx+'" value="'+v+'" oninput="stAkSet(\''+f+'\',this.value);stAkDial(this)"></label>'};
 const pre='<select onchange="if(this.value)stAkPreset(this.value);this.value=\'\'" title="'+esc(LL('Esiasetukset asettavat kaiun, lähetykset ja sektiot kerralla (Kumoa palauttaa).','Presets set the echo, sends and sections in one go (Undo restores).'))+'"><option value="">'+LL('Esiasetus…','Preset…')+'</option>'+Object.keys(ST_AKPRE).map(k=>'<option value="'+k+'" title="'+esc(ST_AKPRE[k].d)+'">'+esc(ST_AKPRE[k].n)+'</option>').join('')+'</select>';
 let h='<div class="st-box st-ak'+(a.on?' on':'')+'"><div class="ak-hd"><span class="ak-ttl">'+'<img alt="" src="'+pxKuva('laitteet','akasha')+'">'+' <span>'+'Emäs Akasha'/*nimi*/+'</span></span><small class="ak-sub">AE-7 · '+LL('Jörön mallinnus','modelled by Jörö')+'</small>'+
  '<button class="ak-pw'+(a.on?' on':'')+'" onclick="stAkSet(\'on\','+(a.on?0:1)+')" title="'+esc(LL('Kytke Akasha päälle tai pois','Switch Akasha on or off'))+'">'+(asIcon('plug',16)||'⏻')+' '+(a.on?LL('Päällä','On'):LL('Pois','Off'))+'</button></div>';
 h+='<div class="ak-bd"><div class="row">'+pre+'<label class="ak-iv">'+LL('Väli','Interval')+' <select onchange="stAkSet(\'iv\',this.value)" title="'+esc(LL('Viive on sidottu tempoon: 1/16 = yksi askel, T = trioli, 3/16 = pisteellinen 1/8','The delay is locked to the tempo: 1/16 = one step, T = triplet, 3/16 = dotted 1/8'))+'">'+ST_AKIV.map(x=>stOpt(x.s,x.n,a.iv===x.s)).join('')+'</select></label><button onclick="stAkTry()" title="'+esc(LL('Soita pari nuottia Akashan läpi','Play a couple of notes through Akasha'))+'">'+(asIcon('sound-on',16)||'🔊')+' '+LL('Kokeile','Try it')+'</button></div>';
 h+='<div class="ak-kg">'+kn(LL('Palaute','Feedback'),'fb',85,LL('Kuinka monta toistoa: enintään 85 % (suodattimet silmukassa, ei karkaa)','How many repeats: 85 % at most (filters in the loop, it cannot run away)'))+kn(LL('Ylipäästö','High-pass'),'hp',100,LL('Karsii toistoista bassoa joka kierroksella','Trims the bass from the repeats on every pass'))+kn(LL('Alipäästö','Low-pass'),'lp',100,LL('Himmentää toistot joka kierroksella: pienempi = tummempi','Darkens the repeats on every pass: lower = darker'))+
  kn(LL('Leveys','Width'),'w',100,LL('Ping-pong: toistot pomppivat vasemmalta oikealle','Ping-pong: the repeats bounce left to right'))+kn(LL('Modulaatio','Modulation'),'mod',100,LL('Viiveaika huojuu hiukan: kaiku elää','The delay time wobbles slightly: the echo lives'))+kn(LL('Märkä','Wet'),'mix',100,LL('Kaiun taso. Pidä kohtuudessa – ylilyönti laskee pisteitä','The echo level. Keep it reasonable – overdoing it lowers the score'))+'</div>';
 // lähetykset: ryhmäkohtainen liuku, napautus avaa rivit
 h+='<div class="ak-h">'+LL('Lähetykset','Sends')+' <small>'+LL('kuinka paljon kukin soitin syöttää Akashalle (0 % = kuiva)','how much each instrument feeds Akasha (0 % = dry)')+'</small></div><div class="ak-snd">';
 ST_AKG.forEach(g=>{const ids=stAkRowsOf(g).filter(id=>stU(ST_ROW[id].req));if(!ids.length)return;let m=0;ids.forEach(id=>{if(a.snd[id]>m)m=a.snd[id]});const op=!!stAkOpen[g];
  h+='<div class="ak-sr"><button class="ak-x" onclick="stAkExp(\''+g+'\')" title="'+esc(LL('Näytä rivit','Show rows'))+'">'+(op?'▾':'▸')+'</button><span class="ak-n">'+ST_AKGN[g]+'</span><input type="range" min="0" max="100" value="'+Math.round(m*100)+'" oninput="stAkSnd(\'g:'+g+'\',this.value)" onchange="stAkRef()"><b id="staks_g'+g+'">'+Math.round(m*100)+' %</b></div>';
  if(op)ids.forEach(id=>{h+='<div class="ak-sr ak-r"><span class="ak-n">'+esc(stRowName(ST_ROW[id],I))+'</span><input type="range" min="0" max="100" value="'+Math.round((a.snd[id]||0)*100)+'" oninput="stAkSnd(\''+id+'\',this.value)"><b id="staks_'+id+'">'+Math.round((a.snd[id]||0)*100)+' %</b></div>'})});
 h+='</div>';
 // sektiot
 h+='<div class="ak-h">'+LL('Osat','Sections')+' <small>'+LL('kertoimet biisin osille sen mukaan, mitkä kanavat soivat – 100 % = ennallaan. Siirtymät liukuvat.','multipliers for the sections of the track by which channels play – 100 % = unchanged. Transitions glide.')+'</small></div><div class="ak-secs">';
 Object.keys(ST_SECT).forEach(t=>{const s=a.sec[t],used=st.arr.some(x=>x.t===t);if(!used&&!stU(ST_SECT[t].req))return;
  h+='<div class="ak-se'+(used?'':' dim')+'"><b>'+ST_SECK[t]+'</b><button class="ak-sw'+(s.on?' sel':'')+'" onclick="stAkSec(\''+t+'\',\'on\','+(s.on?0:1)+')">'+(s.on?LL('Päällä','On'):LL('Pois','Off'))+'</button>'+
   '<label>'+LL('Märkä','Wet')+' <i id="stakm_'+t+'">'+Math.round(s.mix*100)+' %</i><input type="range" min="0" max="150" value="'+Math.round(s.mix*100)+'" oninput="stAkSec(\''+t+'\',\'mix\',this.value)"></label>'+
   '<label>'+LL('Palaute','Feedback')+' <i id="stakf_'+t+'">'+Math.round(s.fb*100)+' %</i><input type="range" min="0" max="120" value="'+Math.round(s.fb*100)+'" oninput="stAkSec(\''+t+'\',\'fb\',this.value)"></label></div>'});
 return h+'</div></div></div>'}
let stPaintMode=false;
function stPaintToggle(b){stPaintMode=!stPaintMode;const w=$('stgw');if(w&&w.classList)w.classList.toggle('paint',stPaintMode);if(b&&b.classList)b.classList.toggle('sel',stPaintMode)}
const ST_PCOL={groove:'var(--g)',bass:'var(--b)',mel:'var(--p)',weird:'#ff8a5c',arr:'var(--o)',mix:'var(--k)'};
function updScore(){const e=$('sc');if(!e)return;const r=scoreTrack(ST);
 stDraftSoon();stMeterSoon(r,stMeterDirty===1);stMeterDirty=0;
 if(stCollab){{const C=ST_COLLAB[stCollab.who];if(C&&C.like&&!stCollab.liked&&stColLike(ST)){stCollab.liked=1;stQuip('like')}}const bp=+ST.bpm||148,b=bp>=158||bp<=134?'tempo':r.raw>=65?'good':r.raw>0&&r.raw<35?'bad':'';if(b&&b!==stCollab.lastB){stCollab.lastB=b;stQuip(b)}else if(!b)stCollab.lastB=''}
 e.innerHTML=stGuideBox()+stCmpBox(r)+LL('<div class="st-box"><b>Tuottajakorva</b> – arvioitu laatu: <b class="q">','<div class="st-box"><b>Producer\'s ear</b> – estimated quality: <b class="q">')+r.q+LL('/100</b> <small>(sävellys ','/100</b> <small>(composition ')+r.raw+LL(' × kalusto, inspiraatio ja kokemus) · tyylilaji: <b>',' × gear, inspiration and experience) · genre: <b>')+r.genre+'</b></small>'+
  r.parts.map(p=>'<div class="st-bar" title="'+esc(ST_PEXP[p.id]||'')+'"><span>'+p.n+'</span><div class="st-bb"><i style="width:'+Math.round(p.v/p.max*100)+'%;background:'+ST_PCOL[p.id]+'"></i></div><b>'+p.v+' / '+p.max+'</b></div>').join('')+stApuH(r.apu)+stWeakLine(r)+stReadyLine(r)+
  '<div class="st-at">'+Object.keys(ST_ATTR).map(k=>'<span>'+ST_ATTR[k]+' <b>'+r.attr[k]+'</b></span>').join('')+'</div>'+
  '</div>'+stEnergyBox()+stTipsBox(r)}
// stWeakLine: heikoimman osan selitys suoraan pistepalkkien alle
function stWeakLine(r){try{const P=(r.parts||[]).slice().sort((a,b)=>a.v/a.max-b.v/b.max),z=P[0];if(!z||z.v/z.max>=.8||!ST_PEXP[z.id])return'';
 return'<div class="st-dim" style="margin:4px 0">'+LL('👉 Eniten pisteitä jäi tässä: <b>','👉 Most points were lost here: <b>')+esc(z.n)+'</b> – '+esc(ST_PEXP[z.id])+'</div>'}catch(e){return''}}
// ---------- Miksausmittari: tiivis, aina näkyvä osa-aluepalkisto (pysyvä minisoittimessa) ----------
// Osa-alueet ovat scoreTrackin kuusi osaa (Groove, Basso, Melodia, Outous, Sovitus, Miksaus). Heikoin merkitään ja sille annetaan yksi seuraava askel.
const ST_PIDS=['groove','bass','mel','weird','arr','mix'];
const ST_PSHORT={groove:LL('Rum','Drm'),bass:LL('Bas','Bas'),mel:LL('Mel','Mel'),weird:LL('Out','Wei'),arr:LL('Rak','Str'),mix:LL('Mik','Mix')};
// vinkin aihe → osa-alueet, joita se auttaa (tuottajan vinkkilistan aiheet, ks. stTipTopic)
const ST_TAREA={kick:['groove'],roll:['groove'],fill:['arr','groove'],clash:['bass','mix'],crowd:['mix'],bass:['bass'],bslide:['bass'],hat:['mix','groove'],mel:['mel'],slide:['mel'],long:['mel'],sweep:['weird','mel'],fx:['weird'],haro:['weird'],muuk:['weird'],fc:['mix','bass'],bd:['mix'],ak:['mix']};
function stNextStep(r){try{const z=(r.parts||[]).slice().sort((a,b)=>a.v/a.max-b.v/b.max)[0];
 if(!z||z.v/z.max>=.8)return{id:'',n:'',t:LL('Kaikki osa-alueet ovat hyvässä kunnossa – hio yksityiskohtia tai julkaise.','All areas are in good shape – polish the details or release.')};
 stTipList(r);const pool=stTipPoolLast||[],hit=pool.filter(x=>(ST_TAREA[x.k]||[]).indexOf(z.id)>=0)[0]||pool.filter(x=>(z.tips||[]).indexOf(x.t)>=0)[0];
 return{id:z.id,n:z.n,v:z.v,max:z.max,t:hit?hit.t:(z.tips&&z.tips[0])||ST_PEXP[z.id]||''}}catch(e){return{id:'',n:'',t:''}}}
function stMeterHTML(r){try{const P=r.parts||[],ns=stNextStep(r),wk=ns.id;
 const col=P.map(p=>{const f=Math.max(0,Math.min(1,p.v/p.max));return'<span class="st-mc'+(p.id===wk?' weak':'')+'" title="'+esc(p.n+' '+p.v+'/'+p.max)+'"><b>'+esc(ST_PSHORT[p.id]||String(p.n).slice(0,3))+'</b><span class="st-mt"><i style="width:'+Math.round(f*100)+'%;background:'+(ST_PCOL[p.id]||'#fff')+'"></i></span><em>'+Math.round(p.v)+'</em></span>'}).join('');
 return'<span class="st-mq" title="'+LL('Arvioitu laatu','Estimated quality')+'">'+(+r.q|0)+'</span><div class="st-mg">'+col+'</div><div class="st-mn" title="'+esc(ns.t)+'">'+(wk?'⚠ <b>'+esc(ns.n)+' '+ns.v+'/'+ns.max+'</b> – ':'✔ ')+esc(ns.t)+'</div>'}catch(e){return''}}
// päivitys kevyesti: viimeisin pisteytys maalataan enintään kerran ~220 ms välein (ensimmäinen maalaus heti)
let stMeterT=0,stMeterR=null,stMeterDirty=1;
function stMeterPaint(r){stMeterR=null;try{const m=$('stmm'),q=$('stmq');if(m&&r)m.innerHTML=stMeterHTML(r);if(q&&r)q.textContent=String(+r.q|0)}catch(e){}}
function stMeterSoon(r,now){stMeterR=r;
 if(now===true){if(stMeterT&&typeof clearTimeout==='function')clearTimeout(stMeterT);stMeterT=0;return stMeterPaint(r)}
 if(stMeterT||typeof setTimeout!=='function')return;stMeterT=setTimeout(()=>{stMeterT=0;if(stMeterR)stMeterPaint(stMeterR)},220)}
function stMeterFlush(){if(stMeterT&&typeof clearTimeout==='function')clearTimeout(stMeterT);stMeterT=0;if(stMeterR)stMeterPaint(stMeterR)}
function stMeterTap(el){try{if(el&&el.classList)el.classList.toggle('open')}catch(e){}}
// ---------- Julkaisun vertailu edelliseen: osa-aluekohtaiset erot ja syyt (vanhoissa biiseissä parts puuttuu → ei vertailua) ----------
function stPrevParts(T){try{const A=S.tracks||[],i=A.indexOf(T);for(let k=(i<0?A.length:i)-1;k>=0;k--){const t=A[k];if(t&&t.parts&&typeof t.parts==='object'&&ST_PIDS.every(id=>typeof t.parts[id]==='number'&&isFinite(t.parts[id])))return t}}catch(e){}return null}
const stSgn=d=>(d>0?'+':d<0?'−':'±')+Math.abs(d);
function stRelCmp(T,r){try{const pv=stPrevParts(T);if(!pv||!r||!r.parts)return'';
 const rows=r.parts.map(p=>({p,d:Math.round((p.v-pv.parts[p.id])*10)/10})).filter(x=>isFinite(x.d)),ch=rows.filter(x=>Math.abs(x.d)>=.5);if(!rows.length)return'';
 let h='<br><br><small style="line-height:1.5">📊 <b>'+LL('Edelliseen julkaisuun verrattuna','Compared to the previous release')+'</b> ('+esc(String(pv.name||'').slice(0,40))+')<br>';
 h+=ch.length?ch.map(x=>'<span style="color:'+(x.d>0?'var(--g)':'var(--r)')+'">'+esc(x.p.n)+' '+stSgn(x.d)+'</span>').join(', '):LL('Osa-alueet pysyivät lähes ennallaan.','The areas stayed almost the same.');
 const up=ch.filter(x=>x.d>0).sort((a,b)=>b.d-a.d)[0],dn=ch.filter(x=>x.d<0).sort((a,b)=>a.d-b.d)[0];
 if(up)h+='<br>▲ <b>'+esc(up.p.n)+'</b>: '+esc(up.p.v/up.p.max>=.7&&ST_GOOD[up.p.id]?ST_GOOD[up.p.id]:LL('nousi, mutta varaa on vielä – ','rose, but there is room left – ')+((up.p.tips&&up.p.tips[0])||ST_PEXP[up.p.id]||''));
 if(dn)h+='<br>▼ <b>'+esc(dn.p.n)+'</b>: '+LL('laski – ','dropped – ')+esc((dn.p.tips&&dn.p.tips[0])||ST_PEXP[dn.p.id]||'');
 return h+'</small>'}catch(e){return''}}
// ---------- Rakennemittari: energia sovituksen paikoittain ----------
function stEnergyBox(){let h='';
 try{const en=stEnergy(ST),A=ST.arr||[];
  h=LL('<div class="st-box"><b>Energiakäyrä</b> <small>– kuinka tiheästi kukin osa soi (kontrasti = jännite)</small><div class="st-en">','<div class="st-box"><b>Energy curve</b> <small>– how densely each section plays (contrast = tension)</small><div class="st-en">')+
   en.map((e,i)=>'<div class="st-ec p'+A[i].b+'" title="'+LL('Osa ','Section ')+(i+1)+LL(' · tahti ',' · bar ')+ST_AB[A[i].b]+LL(' · energia ',' · energy ')+Math.round(e*100)+'%"><i style="height:'+Math.max(4,Math.round(e*100))+'%"></i><span>'+(i+1)+' '+ST_AB[A[i].b]+'</span></div>').join('')+'</div>'+stStructView(stTyypit(ST.p,A).map(t=>({t})))+'</div>'}catch(e){h=''}
 return h}
// ---------- Visualisoija: spektri / aaltomuoto masterin AnalyserNodesta, animoi vain soidessa ----------
let stAn=null,stVizRaf=0,stVizMode=0,stVizBuf=null,stVizStep=-1,stPk=[],stCustSel=-1,stInspMsg='';
function stVizOn(){return!!(timer&&cur===ST&&screen==='studio'&&stAn&&!(typeof document==='object'&&document.hidden===true))}
function stVizNow(){stVizDraw(true)}
function stVizDraw(once){if(once!==true)stVizRaf=0;
 try{const c=/** @type {any} */($('stviz'));if(!c||!c.getContext)return;const g=c.getContext('2d'),q=Math.min(2,(typeof devicePixelRatio==='number'&&devicePixelRatio)||1),cw=Math.round(c.clientWidth*q)||0,ch=Math.round(c.clientHeight*q)||0;if(cw>0&&ch>0&&(c.width!==cw||c.height!==ch)){c.width=cw;c.height=ch}
  const w=c.width||480,h=c.height||56,on=stVizOn();
  const md=stVizMode%4,sh=Math.max(4,Math.round(h*.09)),H=h-sh-1; // alareuna: 16 askeleen merkkirivi
  g.fillStyle=md===1&&on?'rgba(13,10,30,.38)':'#0d0a1e';g.fillRect(0,0,w,h);
  if(on){const n=stAn.frequencyBinCount||128;if(!stVizBuf||stVizBuf.length!==n)stVizBuf=new Uint8Array(n);
   if(md===0||md===2){stAn.getByteFrequencyData(stVizBuf);const B=40,bw=w/B;
    for(let k=0;k<B;k++){const a=Math.floor(Math.pow(k/B,1.7)*(n*.8)),b=Math.max(a+1,Math.floor(Math.pow((k+1)/B,1.7)*(n*.8)));let s=0;for(let j=a;j<b;j++)s+=stVizBuf[j]|0;
     const v=s/(b-a)/255,hue=md===0?Math.round(280-k*4.2):Math.round(110+k*3.2);g.fillStyle='hsl('+hue+',90%,'+Math.round(45+v*20)+'%)';
     if(md===0){const bh=Math.max(2,v*H);g.fillRect(k*bw+1,H-bh,bw-2,bh);
      // huippumerkki putoaa hitaasti
      const pk=Math.max(stPk[k]||0,bh);stPk[k]=pk>bh?pk-.7:bh;g.fillStyle='rgba(255,255,255,.75)';g.fillRect(k*bw+1,H-stPk[k]-2,bw-2,2)}
     else{const bh=Math.max(1,v*H*.5);g.globalAlpha=.55+v*.45;g.fillRect(k*bw+1,H/2-bh,bw-2,bh*2);g.globalAlpha=1}}}
   else if(md===3){stAn.getByteFrequencyData(stVizBuf);const cx=w/2,cy=H/2,R0=Math.max(4,H*.18),B=48;g.lineWidth=Math.max(1.5,w/220);
    for(let k=0;k<B;k++){const a=Math.floor(Math.pow(k/B,1.6)*(n*.8)),b=Math.max(a+1,Math.floor(Math.pow((k+1)/B,1.6)*(n*.8)));let s=0;for(let j=a;j<b;j++)s+=stVizBuf[j]|0;
     const v=s/(b-a)/255,an=k/B*6.2832-1.5708,r1=R0+v*(H*.42);g.strokeStyle='hsl('+Math.round(300-k*5)+',90%,'+Math.round(48+v*22)+'%)';g.beginPath();g.moveTo(cx+Math.cos(an)*R0*1.4+0,cy+Math.sin(an)*R0);g.lineTo(cx+Math.cos(an)*(r1*1.4),cy+Math.sin(an)*r1);g.stroke();
     g.beginPath();g.moveTo(cx+Math.cos(-an)*R0*1.4,cy+Math.sin(-an)*R0);g.lineTo(cx+Math.cos(-an)*(r1*1.4),cy+Math.sin(-an)*r1);g.stroke()}}
   else{stAn.getByteTimeDomainData(stVizBuf);g.strokeStyle='#b6ff3a';g.lineWidth=2;g.beginPath();
    for(let x=0;x<w;x+=3){const v=(stVizBuf[Math.floor(x/w*(n-1))]|0)/255;x?g.lineTo(x,v*H):g.moveTo(x,v*H)}g.stroke()}}
  else{g.strokeStyle='rgba(182,255,58,.35)';g.lineWidth=1;g.beginPath();g.moveTo(0,H/2);g.lineTo(w,H/2);g.stroke();stPk.length=0}
  try{g.font='600 '+Math.round(12*q)+'px system-ui,sans-serif';g.textBaseline='top';g.fillStyle='rgba(255,255,255,.7)';g.fillText(on?stVizNames()[md]:LL('▶ Soita – tähän ilmestyy ','▶ Play – this will show ')+stVizNames()[md].toLowerCase(),8*q,5*q)}catch(e){}
  {const sw=w/16;for(let i=0;i<16;i++){const act=on&&i===stVizStep;g.fillStyle=act?'#fff':i%4?'rgba(255,255,255,.14)':'rgba(255,216,74,.42)';g.fillRect(i*sw+2,h-sh,sw-4,sh-1)}}
  if(on&&!once&&typeof requestAnimationFrame==='function')stVizRaf=requestAnimationFrame(stVizDraw);
  else if(on&&once&&!stVizRaf&&typeof requestAnimationFrame==='function')stVizRaf=requestAnimationFrame(stVizDraw)}catch(e){stVizRaf=0}}
// ---------- Tuottajan vinkit: osapisteiden selitys + 2–3 konkreettista vinkkiä nykyiselle tahdille ----------
const ST_PEXP={groove:LL('rummut: potku joka iskulle, haitsut ja kläpit kohdillaan','drums: a kick on every beat, hats and claps in place'),bass:LL('basso: soiko se potkujen välissä ja liikkuuko se','bass: does it play between the kicks and does it move'),mel:LL('liidi ja happo: riittävästi säveliä, selkeä kaari, tilaa hengittää','lead and acid: enough notes, a clear arc, room to breathe'),weird:LL('outous: omat valinnat, mausteet ja tehosteet, ei valmispaketteja','weirdness: your own choices, spice and effects, no ready-made packs'),arr:LL('rakenne: osien määrä, vaihtelu ja hengähdys ennen kuin kaikki taas soi','structure: number of sections, variety and a breather before everything plays again'),mix:LL('miksaus: ei puuroa, kaikki taajuudet katettu, järkevä tempo','mix: no mush, all frequencies covered, a sensible tempo')};
let stTipPoolLast=[]; // stTipList tallentaa tähän koko painotetun vinkkilistan {w,t,k} (mittarin "seuraava askel" valitsee sieltä)
function stTipList(r){
 const a=[],add=(w,t,k)=>a.push({w,t,k:k||stTipTopic(t)}),AB=ST_AB[ST.bar],bar=LL('tahdissa ','in bar ')+AB;let M=null;
 try{const V=stView(ST);M=stBarM(V.p,ST.bar*16,null)}catch(e){M=null}
 if(M){
  if(M.four<4)add(9,M.four?LL('Potkusta puuttuu iskuja ','The kick is missing hits ')+bar+LL(': täytä askeleet 1, 5, 9 ja 13, niin tanssilattia pysyy liikkeessä.',': fill steps 1, 5, 9 and 13 to keep the dancefloor moving.'):LL('Tahdissa ','Bar ')+AB+LL(' ei ole potkua. Laita potku askeleille 1, 5, 9 ja 13 tai valitse Rummut-paketti.',' has no kick. Put a kick on steps 1, 5, 9 and 13 or pick a Drums pack.'),'kick');
  if(M.clash>0)add(8,LL('Basso ja potku osuvat samalle askeleelle ','Bass and kick land on the same step ')+M.clash+LL(' kertaa ',' times ')+bar+LL('. Siirrä bassonuotit potkujen väliin (esim. askeleet 3, 7, 11 ja 15), sidechain-tyyliin.','. Move the bass notes between the kicks (e.g. steps 3, 7, 11 and 15), sidechain style.'),'clash');
  if(M.crowd>0)add(8,LL('Askeleilla, joilla soi kuusi ääntä tai enemmän, syntyy puuroa (','Steps with six or more sounds playing turn to mush (')+M.crowd+LL(' kpl ',' of them ')+bar+LL('). Karsi päällekkäisiä nuotteja tai kuuntele rivejä M-napilla.','). Trim overlapping notes or listen to rows with the M button.'),'crowd');
  if(M.four>0&&M.bn===0)add(7,LL('Basso puuttuu ','The bass is missing ')+bar+LL('. Kokeile Basso-pakettia ”Rullaava” ja muokkaa siitä omasi.','. Try the Bass pack “Rolling” and make it your own.'),'bass');
  if(!M.h&&!M.oh)add(6,LL('Yläpää on tyhjä: lisää välihaitsu askeleille 3, 7, 11 ja 15.','The top end is empty: add an open hat on steps 3, 7, 11 and 15.'),'hat');
  if(M.L.n+M.A.n===0&&M.bn>0)add(6,LL('Melodia puuttuu: naputa liidiin 4–6 nuottia ja jätä loppuun tauko – kuulijalle jää jotain hyräiltävää.','The melody is missing: tap 4–6 notes into the lead and leave a rest at the end – give the listener something to hum.'),'mel');
  else if(M.L.n>11)add(5,LL('Liidi soi lähes taukoamatta – poista joka toinen nuotti, niin riffi alkaa hengittää.','The lead plays almost without a break – remove every other note and the riff starts to breathe.'),'mel');
  if(M.A.n>0&&!M.sl)add(4,LL('Merkitse happolinjan Liuku-rivillä 2–3 nuottia: niistä syntyy happosaundin tyypillinen vääntö.','Mark 2–3 notes on the acid line\'s Slide row: that gives the typical acid twist.'),'slide');
  if(M.bn>2&&ST.p.bsl&&!ST.p.bsl.slice(ST.bar*16,ST.bar*16+16).some(Boolean))add(2,LL('Kokeile basson Liuku ⤵ -riviä: merkitty nuotti liukuu seuraavaan bassonuottiin.','Try the bass Slide ⤵ row: a marked note slides into the next bass note.'),'bslide');
  if(!M.fill&&M.four>0)add(3,LL('Paina 🥁 Täyttö: rumpurulla tahdin lopussa johdattaa seuraavaan osaan.','Press 🥁 Fill: a drum roll at the end of the bar leads into the next section.'),'fill');
  if(M.L.n>2&&!M.long)add(2,LL('Merkitse 1–2 liidinuottia Pitkä-rivillä, niin riffiin tulee venyvä, hengittävä sävel.','Mark 1–2 lead notes on the Long row and the riff gets a stretching, breathing note.'),'long');
  if(M.A.n+M.L.n>0&&ST_SVG.every(g=>stSwpOf(ST,ST.bar*16,g)==='off'))add(2,LL('Valitse tahdille ','Pick a filter sweep for bar ')+AB+LL(' suodinpyyhkäisy (Soundit-laatikko) – nouseva suodin juuri ennen kuin kaikki pääsee soimaan on genren klassikko.',' (Sounds box) – a rising filter just before everything comes in is a genre classic.'),'sweep');
  if(M.fx===0&&stSecOk('fx'))add(2,LL('Lisää yksi tehoste (lintu, hyttynen tai zäppi) tahdin loppupuolelle – metsä elää pienistä äänistä.','Add one effect (a bird, mosquito or zap) to the end of the bar – the forest lives on small sounds.'),'fx');
  if(stSpOk('dm')){if(M.rt-M.rtE>6)add(5,LL('Rumpukoneen hienojakoa on jo ','The drum machine subdivision already has ')+M.rt+LL(' iskua ',' hits ')+bar+LL(': säästä ne tahdin viimeiselle neljäsosalle, niin ne kuulostavat täytöltä eivätkä hälinältä.',': save them for the last quarter of the bar so they sound like a fill, not like noise.'),'roll');
   else if(M.rtE===0&&M.four>0)add(3,LL('Kokeile rumpukoneen hienojakoa: lisää snareen tai kläppiin väli-iskuja tahdin viimeiselle neljäsosalle – pieni täyttö ennen vaihtoa nostaa lattiaa.','Try the drum machine subdivision: add in-between hits to the snare or clap in the last quarter of the bar – a little fill before the change lifts the floor.'),'roll')}
  if(typeof S==='object'&&S&&S.ia&&S.ia.muuk&&M.L.n>0&&(ST.snd.lead.x!=='muuk'))add(3,LL('Muuk 313 -syntikka odottaa Soundit-laatikossa: kokeile Kuiske-liidiä pitkillä nuoteilla ja hitaalla suodinpyyhkäisyllä.','The Muuk 313 synth is waiting in the Sounds box: try the Whisper lead with long notes and a slow filter sweep.'),'muuk');
  if(stSpOk('kangas')&&M.L.n>0&&ST.snd.lead.x!=='kangas')add(3,LL('Kangastus odottaa: valitse liidiksi Kangastus – Hohde ja anna sen venyä pitkillä nuoteilla, niin äänessä väreilee aavikon kuumuus. Dyynipulssi sopii basson rullaukseen.','The Mirage is waiting: pick Mirage – Shimmer for the lead and let it stretch over long notes, and the heat of the desert shimmers in the sound. Dune Pulse suits a rolling bass.'),'kangas');
  if(stSpOk('muuk')&&M.bn>0&&!stFcGet('b',ST.bar))add(3,LL('Muuk 313:n suodinkäyrä odottaa: avaa 🎛 Suodinkäyrä ja piirrä basson suodin avautumaan tahdin aikana. ”Jatka edellisestä” venyttää pyyhkäisyn osasta toiseen.','The Muuk 313 filter curve is waiting: open 🎛 Filter curve and draw the bass filter opening over the bar. “Continue from previous” stretches the sweep from one section to the next.'),'fc');
  if(stSpOk('ehon')&&M.bn>0){const bd=stBdNorm(ST.p.bd);
   if(!bd.on)add(2,LL('EHON-kaiku odottaa: kytke basson kaiku päälle, niin vain basson yläosa kaikuu ja sub pysyy kuivana. Pidä mix alle puolen.','The EHON echo is waiting: switch the bass echo on and only the upper bass echoes while the sub stays dry. Keep the mix under half.'),'bd');
   else if(bd.mix>.5)add(5,LL('EHON-kaiku: pidä mix alle puolen, muuten basso hukkuu kaikuun.','EHON echo: keep the mix under half, or the bass drowns in the echo.'),'bd')}
  if(stAkOk()&&M.L.n>0&&!stAkNorm(ST.p.ak).on)add(2,LL('Emäs Akasha odottaa: kytke se päälle ja anna liideille lähetys – kevyissä osissa kaiku saa hengittää enemmän kuin silloin, kun kaikki soi.','Emäs Akasha is waiting: switch it on and give the leads a send – in the light sections the echo can breathe more than when everything plays.'),'ak');
  if(stCollab&&M.glit===0)add(3,LL('Riekko vinkkaa: Pätkä-tehoste (Tehosteet) rytmin keskelle tekee biisistä härön.','Riekko hints: a Stutter effect (FX) in the middle of the rhythm makes the track weird.'),'haro')}
 // pisteytyksen vinkit koko biisistä: heikoimmat osa-alueet ensin, mutta ei samaa aihetta kahdesti
 r.parts.forEach(p=>{const f=p.v/p.max;(p.tips||[]).slice(0,2).forEach((t,k)=>add(1+5*(1-f)-k,t))});
 stTipPoolLast=a.sort((x,y)=>y.w-x.w);const topic={},o=[];stTipPoolLast.forEach(x=>{if(o.length<3&&!topic[x.k]&&o.indexOf(x.t)<0){if(x.k!=='muu')topic[x.k]=1;o.push(x.t)}});
 if(!o.length)o.push(LL('Tuottajakorva sanoo: tämä toimii! Hio yksityiskohtia tai julkaise.','The producer\'s ear says: this works! Polish the details or release it.'));
 if(o.length<2)o.push(LL('Kokeile 🧬 Mutatoi-nappia ja pidä vain muutokset, joista pidät. Kumoa (Z) palauttaa edellisen version.','Try the 🧬 Mutate button and keep only the changes you like. Undo (Z) restores the previous version.'));
 return o.slice(0,3)}
// stGoodList: kehut – mikä biisissä jo toimii (vahvat osa-alueet, hienojako, rakenne); aina vähintään yksi rivi
const ST_GOOD={groove:LL('Groove kantaa: potku, haitsut ja kläppi ovat kohdillaan.','The groove carries: kick, hats and clap are in place.'),bass:LL('Basso rullaa potkujen välissä kuin kuuluukin.','The bass rolls between the kicks just as it should.'),mel:LL('Melodia hengittää ja jää mieleen.','The melody breathes and sticks in the mind.'),weird:LL('Biisissä on omaa persoonaa – ei kuulosta valmispaketilta.','The track has its own personality – it does not sound like a ready-made pack.'),arr:LL('Rakenne kuljettaa: jännite ja purkaus vuorottelevat.','The structure carries: tension and release alternate.'),mix:LL('Miksaus on selkeä: kaikki kuuluvat.','The mix is clear: everything can be heard.')};
function stGoodList(r){const o=[],P=r.parts||[];
 P.slice().sort((a,b)=>b.v/b.max-a.v/a.max).forEach(p=>{if(o.length<3&&p.v/p.max>=.7)o.push('<b>'+p.n+'</b>: '+ST_GOOD[p.id])});
 try{const V=stView(ST),M=V.arr.map(a=>stBarM(V.p,a.b*16,stOff(a)));
  if(o.length<4&&M.some(m=>m.rt>0&&m.rtE>=m.rt*.6)&&!r.parts.some(x=>/Hienojakoa on joka paikassa|Subdivision is everywhere/.test((x.tips||[]).join())))o.push(LL('Hienojako on käytetty täyttönä tahdin lopussa – juuri oikein.','Subdivision is used as a fill at the end of the bar – just right.'));
  if(o.length<4&&new Set(stTyypit(V.p,V.arr)).size>=3)o.push(LL('Eri osissa soivat eri kanavat – kuulija pysyy mukana.','Different channels play in different sections – the listener stays with it.'))}catch(e){}
 if(!o.length){const b=P.slice().sort((a,c)=>c.v/c.max-a.v/a.max)[0];o.push(b&&b.v>0?LL('Vahvin osa-alueesi on <b>','Your strongest area is <b>')+b.n+'</b> ('+b.v+'/'+b.max+LL(') – rakenna siitä eteenpäin.',') – build on it from here.'):LL('Vielä on tyhjää kangasta – valitse Tyylipohja tai nuottipaketti, niin pääset alkuun.','There is still an empty canvas – pick a Style template or a note pack to get started.'))}
 return o}
// vinkin aihe, jotta sama asia ei näy kahdesti (tahdin vinkki + koko biisin vinkki)
// kieliriippumaton: tunnistaa sekä suomen- että englanninkieliset vinkit (EN-kuviot vastaavat LL-käännöksiä)
function stTipTopic(t){return/kangastus|mirage/i.test(t)?'kangas':/ehon/i.test(t)?'bd':/suodinkäyrä|filter curve/i.test(t)?'fc':/hienojako|subdivision/i.test(t)?'roll':/muuk 313/i.test(t)?'muuk':/riekko vinkkaa|riekko hints/i.test(t)?'haro':/potku joka iskulle|neljä lattiaan|ylimääräisiä potkuja|ei soi potku|kick on every beat|four on the floor|extra kicks|no kick plays|has no kick|kick is missing/i.test(t)?'kick':/basso ja potku|tappelevat|bass and kick|kick and bass|fighting over/i.test(t)?'clash':/puuroa|mush/i.test(t)?'crowd':/rullaava basso|ei soi basso|basso puuttuu|bassoon toistakin|basso toistaa|basso harhailee|rolling bass|no bass plays|bass is missing|another note in the bass|bass repeats|bass wanders/i.test(t)?'bass':
 /haitsu|yläpää|hi-hat|open hat|top end/i.test(t)?'hat':/liidimelodia|liidi on (harva|liian)|lead melody|lead is (sparse|too)/i.test(t)?'mel':/happolinjaan liuku|liuku-rivi|slide to the acid line/i.test(t)?'slide':/täyttö|\bfill\b/i.test(t)?'fill':/pitkä-rivi|long row/i.test(t)?'long':/suodinpyyhkäisy|filter sweep/i.test(t)?'sweep':/tehoste|effect/i.test(t)?'fx':'muu'}function stTipsBox(r){let h='';
 try{h=LL('<div class="st-box"><b>🧑‍🎤 Tuottajan vinkit</b> <small>– näin pisteesi (','<div class="st-box"><b>🧑‍🎤 Producer\'s tips</b> <small>– how your score (')+r.raw+LL('/100) muodostuvat</small>','/100) is formed</small>')+
  r.parts.map(p=>{const f=p.v/p.max,lv=f>=.75?[LL('vahva','strong'),'var(--g)']:f>=.45?[LL('kohtalainen','fair'),'var(--o)']:[LL('heikko','weak'),'var(--r)'];
   return '<div class="st-tip"><b>'+p.n+' '+p.v+'/'+p.max+'</b> <span class="st-lv" style="color:'+lv[1]+'">'+lv[0]+'</span> <small>– '+ST_PEXP[p.id]+'</small></div>'}).join('')+
  LL('<div class="st-tip"><b>✅ Mikä toimii:</b></div><ul class="st-tl st-good">','<div class="st-tip"><b>✅ What works:</b></div><ul class="st-tl st-good">')+stGoodList(r).map(t=>'<li>'+t+'</li>').join('')+'</ul>'+
  LL('<div class="st-tip"><b>🔧 Tee seuraavaksi:</b></div><ol class="st-tl">','<div class="st-tip"><b>🔧 Do next:</b></div><ol class="st-tl">')+stTipList(r).map(t=>'<li>'+t+'</li>').join('')+'</ol></div>'}catch(e){h=''}
 return h}
// ---------- Ruudukon käsittely: napautus, maalaus vetämällä, mykistys/soolo ----------
function stCellSet(el,v){const r=el.dataset.r,c=+el.dataset.i,i=ST.bar*16+c,o=ST_ROW[r];if(!o||!ST.p[r]||!(c>=0&&c<16))return;
 if(v&&(o.type==='bass'||o.type==='acid'))ROWS.forEach(x=>{if(x.type===o.type&&x.id!==r&&ST.p[x.id][i]){ST.p[x.id][i]=0;const e=document.querySelector('.stg .cell[data-r="'+x.id+'"][data-i="'+c+'"]');if(e)e.classList.remove('on')}});
 const u=v&&stUusiT();ST.p[r][i]=v?1:0;el.classList.toggle('on',!!v);if(u&&stJatka(o.sec,1))stUudel=1;
 if(v&&!timer)stAudit(r);if(stCollab&&v&&r==='glit')stQuip('glit');if(stArrKat())stUudel=1;stNPaiv();updScore()}
function stNPaiv(){try{document.querySelectorAll('.st-slot').forEach((e,i)=>{const a=ST.arr[i],p=e.querySelector&&e.querySelector('.st-pi2');if(a&&a.b===ST.bar&&p)p.innerHTML=barEmpty(ST.p,a.b*16)?LL('tyhjä','empty'):stPipI(a)});document.querySelectorAll('.st-rc').forEach((/** @type {any} */e)=>{const a=ST.arr[+e.dataset.o],c=e.dataset.c;if(!a)return;const so=stSoiK(c,a.b);e.classList.toggle('ei',!so);e.classList.toggle('on',so&&!stOff(a)[c])})}catch(e){}try{stOpPaiv()}catch(e){}}
function tog(el){stSnap();const r=el.dataset.r;stCellSet(el,ST.p[r]&&ST.p[r][ST.bar*16+ +el.dataset.i]?0:1)}
let stPaint=null;
const stCellAt=e=>{const t=e&&e.target;return t&&t.closest?t.closest('.stg .cell'):null};
// ---------- Hienojako (rumpukone): yhden rumpurivin yhden tahdin zoomattu editori; jokainen askel jaetaan neljään paikkaan ----------
// paikka 0 = askeleen oma isku (p[rivi][askel]), paikat 1–3 = lisäiskut (p.sh-maskin bitit 0–2)
const stSubOn=()=>stSubMode&&stSpOk('dm');
function stSubUi(){return stSpOk('dm')?'<button class="st-rl'+(stSubMode?' sel':'')+LL('" onclick="stSubToggle()" title="Hienojako: jokainen askel jakautuu neljään paikkaan, joihin voit asettaa iskuja yksitellen (rumpukone)">🥁 Hienojako','" onclick="stSubToggle()" title="Subdivision: each step splits into four slots where you can place hits one by one (drum machine)">🥁 Subdivision')+(stSubMode?' ✓':'')+'</button>':
 stIaOn()?LL('<span class="st-rt" title="Hienojako avautuu vanhasta rumpukoneesta">🔒 Hienojako – huhutaan vanhasta rumpukoneesta Goan rannalla…</span>','<span class="st-rt" title="Subdivision unlocks from an old drum machine">🔒 Subdivision – rumour has it an old drum machine is on a beach in Goa…</span>'):
  LL('<span class="st-rt" title="Hienojako vaatii erikoislaitteen">🔒 Hienojako – vaatii erikoislaitteen</span>','<span class="st-rt" title="Subdivision requires a special device">🔒 Subdivision – requires a special device</span>')}
function stSubToggle(){if(!stSpOk('dm'))return;stSubMode=!stSubMode;renderStudio()}
function stSubPick(r){if(ST_DRR.indexOf(r)<0)return;stSubRow=r;renderStudio()}
function stSubBox(st){if(!stSubOn())return'';const r=ST_DRR.indexOf(stSubRow)>=0?stSubRow:'snare',R0=ST_ROW[r],off=st.bar*16,a=st.p[r],h=st.p.sh[r];
 let b=LL('<div class="st-box st-sub"><b>🥁 Hienojako</b> <small>– tahti ','<div class="st-box st-sub"><b>🥁 Subdivision</b> <small>– bar ')+ST_AB[st.bar]+LL(': valitse rivi ja napauta paikkoja. Iso ruutu on askeleen oma isku, kolme pientä sen perässä ovat väli-iskut (¼, ½, ¾). Muutama väli-isku tahdin lopussa kuulostaa täytöltä.</small>',': pick a row and tap the slots. The big square is the step\'s own hit, the three small ones after it are in-between hits (¼, ½, ¾). A few in-between hits at the end of the bar sound like a fill.</small>')+
  '<div class="st-sr">'+ST_DRR.slice().reverse().map(x=>'<button class="'+(x===r?'sel':'')+'" onclick="stSubPick(\''+x+'\')">'+ST_ROW[x].name+'</button>').join('')+LL('<button onclick="stSubClear()" title="Tyhjennä tämän rivin väli-iskut tästä tahdista">✂ Tyhjennä välit</button></div>','<button onclick="stSubClear()" title="Clear the in-between hits of this row in this bar">✂ Clear in-betweens</button></div>')+
  LL('<div class="st-sr"><span class="st-dim">Pikatäytöt:</span><button onclick="stSubFill(\'roll\')" title="Rumpurulla tahdin viimeiselle neljäsosalle">🥁 Rulla loppuun</button><button onclick="stSubFill(\'flam\')" title="Pieni sipaisu tahdin viimeisen iskun ympärille">✨ Sipaisu</button><button onclick="stSubFill(\'echo\')" title="Tuplaiskut tahdin väleihin (askeleet 3, 7, 11, 15)">🔁 Kaikuiskut</button></div>','<div class="st-sr"><span class="st-dim">Quick fills:</span><button onclick="stSubFill(\'roll\')" title="A drum roll for the last quarter of the bar">🥁 Roll to the end</button><button onclick="stSubFill(\'flam\')" title="A small flick around the last hit of the bar">✨ Flick</button><button onclick="stSubFill(\'echo\')" title="Double hits in the gaps of the bar (steps 3, 7, 11, 15)">🔁 Echo hits</button></div>');
 for(let q=0;q<4;q++){b+='<div class="st-sl">';
  for(let s=0;s<4;s++){const i=q*4+s;b+='<div class="st-ss"><span class="st-sn">'+(s?'·':q+1)+'</span>';
   for(let k=0;k<4;k++){const on=k?((h[off+i]>>(k-1))&1):a[off+i];b+='<button class="st-sc '+(k?'s':'m')+(on?' on':'')+'" data-sr="'+r+'" data-si="'+i+'" data-sk="'+k+'" title="'+R0.name+LL(' · askel ',' · step ')+(i+1)+(k?' · +'+k+'/4':'')+'"></button>'}
   b+='</div>'}
  b+='</div>'}
 return b+'</div>'}
// stSubSet: asettaa yhden paikan (k 0 = askeleen oma isku, 1–3 = väli-isku); palauttaa true jos arvo muuttui
function stSubSet(r,i,k,v){if(ST_DRR.indexOf(r)<0||!stSpOk('dm')||!(i>=0&&i<16)||!(k>=0&&k<4))return false;stNorm(ST);const j=ST.bar*16+i,a=ST.p[r],h=ST.p.sh[r];v=v?1:0;
 if(k===0){if((a[j]|0)===v)return false;a[j]=v}else{const m=1<<(k-1);if(((h[j]>>(k-1))&1)===v)return false;h[j]=v?(h[j]|m):(h[j]&~m)}
 try{const q=document.querySelector('.stg .cell[data-r="'+r+'"][data-i="'+i+'"]');if(q){if(k===0)q.classList.toggle('on',!!v);else if(h[j])q.dataset.sh=String(h[j]);else if(q.removeAttribute)q.removeAttribute('data-sh')}}catch(e){}
 if(v&&!timer)try{actx();const d=60/ST.bpm/4;stFire(r,ac.currentTime+.01,d,stInfo(ST),0,k?ST_SUBV[k]:1,null)}catch(e){}
 updScore();return true}
function stSubClear(){if(!stSubOn())return;stNorm(ST);stSnap();stRtClr(ST_DRR.indexOf(stSubRow)>=0?stSubRow:'snare',ST.bar*16);renderStudio()}
// stSubFill: pikatäytöt valitulle rumpuriville nykyisessä tahdissa (rulla = 4 viimeistä askelta tuplataan, sipaisu = pieni täyttö viimeisen iskun ympärille, kaiku = väli-iskut kolmansille askelille)
function stSubFill(kind){if(!stSubOn()||!stSpOk('dm'))return false;stNorm(ST);const r=ST_DRR.indexOf(stSubRow)>=0?stSubRow:'snare',o=ST.bar*16,a=ST.p[r],h=ST.p.sh[r];stSnap();
 if(kind==='roll'){for(let i=12;i<16;i++){a[o+i]=1;h[o+i]=i<15?2:5}}
 else if(kind==='flam'){a[o+15]=1;h[o+14]=(h[o+14]|0)|4;h[o+15]=(h[o+15]|0)|1}
 else if(kind==='echo'){[2,6,10,14].forEach(i=>{a[o+i]=1;h[o+i]=(h[o+i]|0)|2})}
 else return false;
 renderStudio();return true}
const stSubAt=e=>{const t=e&&e.target;return t&&t.closest?t.closest('.st-sub .st-sc'):null};
function stSubCell(el,v){const d=el&&el.dataset;return!!d&&stSubSet(d.sr,+d.si,+d.sk,v)&&(el.classList&&el.classList.toggle('on',!!v),true)}
let stSubP=null;
document.addEventListener('pointerdown',e=>{if(screen!=='studio'||dlg||e.button>0)return;const el=stSubAt(e);if(!el||!el.dataset)return;
 const d=el.dataset,cur=d.sk==='0'?ST.p[d.sr]&&ST.p[d.sr][ST.bar*16+ +d.si]:(ST.p.sh[d.sr][ST.bar*16+ +d.si]>>(+d.sk-1))&1,v=cur?0:1;
 stSubP={v,x:e.clientX,y:e.clientY,pend:e.pointerType==='touch'?el:null};if(!stSubP.pend){stSnap();stSubCell(el,v)}});
document.addEventListener('pointermove',e=>{const P=stSubP;if(!P||screen!=='studio')return;
 if(P.pend){if(Math.abs(e.clientX-P.x)>=8||Math.abs(e.clientY-P.y)>=8)stSubP=null;return}
 const t=document.elementFromPoint(e.clientX,e.clientY),c=t&&t.closest?t.closest('.st-sub .st-sc'):null;if(c&&c.dataset&&c.dataset.sr===stSubRow)stSubCell(c,P.v)});
document.addEventListener('pointerup',()=>{const P=stSubP;stSubP=null;if(P&&P.pend&&screen==='studio'){stSnap();stSubCell(P.pend,P.v)}});
document.addEventListener('pointercancel',()=>{stSubP=null});
document.addEventListener('pointerdown',e=>{if(screen!=='studio'||dlg||e.button>0)return;const el=stCellAt(e);if(!el||!el.dataset||!ST_ROW[el.dataset.r])return;
 const v=ST.p[el.dataset.r][ST.bar*16+ +el.dataset.i]?0:1;stPaint={v,g:el.dataset.g,x:e.clientX,y:e.clientY,pend:e.pointerType==='touch'?el:null};
 if(!stPaint.pend){stSnap();stCellSet(el,v)}});
document.addEventListener('pointermove',e=>{const P=stPaint;if(!P||screen!=='studio')return;
 if(P.pend){const dx=Math.abs(e.clientX-P.x);if(dx<8||dx<Math.abs(e.clientY-P.y))return;stSnap();stCellSet(P.pend,P.v);P.pend=null} // pystyveto vierittää
 const t=document.elementFromPoint(e.clientX,e.clientY),c=t&&t.closest?t.closest('.stg .cell'):null;
 if(c&&c.dataset.g===P.g&&ST_ROW[c.dataset.r]&&!!ST.p[c.dataset.r][ST.bar*16+ +c.dataset.i]!==!!P.v)stCellSet(c,P.v)});
document.addEventListener('pointerup',()=>{const P=stPaint;stPaint=null;if(screen==='studio'){if(P&&P.pend){stSnap();stCellSet(P.pend,P.v)}if(stUudel)renderStudio()}});
document.addEventListener('pointercancel',()=>{stPaint=null});
document.addEventListener('click',e=>{if(screen!=='studio'||dlg||e.detail!==0)return;const el=stCellAt(e);if(el&&el.dataset&&ST_ROW[el.dataset.r]){tog(el);if(stUudel)renderStudio();return}
 const sc=stSubAt(e);if(sc&&sc.dataset){const d=sc.dataset;stSnap();stSubCell(sc,(d.sk==='0'?ST.p[d.sr][ST.bar*16+ +d.si]:(ST.p.sh[d.sr][ST.bar*16+ +d.si]>>(+d.sk-1))&1)?0:1)}});
function stMS(el,r,k){ST[k][r]=ST[k][r]?0:1;stSfx('uiToggle',.5);if(el&&el.classList)el.classList.toggle('on',!!ST[k][r])}
function stMSG(sec,k){const rows=ROWS.filter(r=>r.sec===sec&&stU(r.req)),all=rows.every(r=>ST[k][r.id]);rows.forEach(r=>ST[k][r.id]=all?0:1);stSfx('uiToggle',.5);renderStudio()}
function stCol(sec){ST.col[sec]=ST.col[sec]?0:1;stSfx(ST.col[sec]?'uiClose':'uiOpen',.5);renderStudio()}
function stSetSwp(b,v){b=+b;if(!(b>=0&&b<stNB(ST))||!ST_SWP[v])return;stNorm(ST);stSnap();ST.swp[b]=v;renderStudio();if(!timer)stSwpAudit(v)}
function stSwpAudit(v){if(!ac&&typeof AudioContext==='undefined')return;try{actx();const t=ac.currentTime+.02,I=stInfo(ST),d=60/ST.bpm/4;
 for(let s=0;s<16;s+=4)stFire('l3',t+s*d,d*2,I,0,1,null,stSwpV(v,s))}catch(e){}}
function stSetKey(v){stSnap();ST.key=((+v|0)%12+12)%12;renderStudio()}
function stSetSc(v){if(!ST_SC[v]||!stU(ST_SC[v].req))return;stSnap();ST.sc=v;renderStudio()}
function stTab(k){if(!ST_SND[k]||(k==='acid'&&!stSecOk('acid')))return;ST.tab=k;stCustSel=-1;renderStudio()}
function stSndPre(i){const k=ST.tab,s=ST_SND[k][+i];if(!s||!stU(s.req))return;stCustSel=-1;stSnap();ST.snd[k]=stSndCopy(k,+i);renderStudio();if(stCollab)stQuip(s.x==='sirk'||s.x==='kuol'||(ST_COLLAB[stCollab.who]||{}).sig===s.x?'snd':'norm');if(!timer)stAudit(k==='lead'?'l3':k==='bass'?'b0':'a1')}
function stKnob(f,v){const k=ST.tab,s=ST.snd[k];stSnap('knob'+k+f);
 if(f==='wv'){if(!ST_WV.some(x=>x[0]===v))return;s.wv=v}else{if(f==='dly'&&(k==='bass'||!stU({fx:1})))return;s[f]=st01(+v/100)}
 s.pre=-1;updScore();if(!timer)stAudit(k==='lead'?'l3':k==='bass'?'b0':'a1')}
// ---------- Näppäinoikotiet (core ei käsittele näppäimiä paneelinäkymissä) ----------
addEventListener('keydown',e=>{const kk=typeof e.key==='string'&&e.key.length===1?e.key.toLowerCase():'',mod=e.ctrlKey||e.metaKey;
 if(screen!=='studio'||dlg||e.altKey||(mod&&kk!=='z'&&kk!=='y'))return;
 const t=e.target||{},tg=t.tagName;if(tg==='TEXTAREA'||tg==='SELECT'||(tg==='INPUT'&&t.type!=='range'))return;
 const k=typeof e.key==='string'&&e.key.length===1?e.key.toLowerCase():e.key;let hit=true;
 if(stKys||stVp){const V=stVp&&(k==='ArrowDown'||k==='ArrowUp')?[...document.querySelectorAll('#st-vp button:not(:disabled)')]:[],i=V.indexOf(/** @type {any} */(document.activeElement));
  if(k==='Escape')stEscKiinni();else if(V.length)/** @type {any} */(V[(i+(k==='ArrowDown'?1:V.length-1))%V.length]).focus();else return;if(e.preventDefault)e.preventDefault();return}
 if(k===' '){if(tg==='BUTTON'&&t.blur)t.blur();stToggle()}else if(k==='z')(e.shiftKey?stRedo():stUndo());else if(k==='y')stRedo();else if(k>='1'&&k<='8')setBar(+k-1);
 else if(k==='l')stLoop(ST.loop==='song'?'bar':'song');else if(k==='m')stArvo('mut');else if(k==='f'&&stSpOk('muuk'))stFcToggle();else if(k==='Escape')stop();else hit=false;
 if(hit)e.preventDefault()});
// K15: uusi peli / lataus vaihtaa S:n → vanha luonnos ei saa vuotaa uuteen peliin (ST nollataan, viivästetty tallennus perutaan, soitto pysäytetään)
on('load',()=>{try{stop()}catch(e){}try{if(stDraftTimer)clearTimeout(stDraftTimer)}catch(e){}ST=newStudio();stSnapTag='';stDraftFor=null;stDraftTimer=0;stCustSel=-1;stInspMsg='';stVizStep=-1});

// ================= Kierros 11: studiohuone, omat presetit, inspiraatio =================
// ---------- Laiterivi: LED-valot kertovat laitteiden tasot (huone: proto3d/daw.js) ----------
function stRoom(){const g=typeof S==='object'&&S&&S.gear||{},nm=typeof GEARLV!=='undefined'?GEARLV:[],lv=k=>Math.max(0,Math.min(3,g[k]|0)),
  sample=ST&&stRecList().includes(ST.smp)?ST_SMP[ST.smp]:null,
  icon=n=>'<img class="st-unit" src="'+pxKuva('laitteet',n)+'" alt="">',
  mod=(t,k)=>{const l=lv(k);return'<span class="st-mod" title="'+t+': '+esc(nm[l]||'')+'">'+icon(k+l)+'<span>'+t+'</span>'+[0,1,2,3].map(i=>'<i class="led'+(i<=l?' lit':'')+'"></i>').join('')+'</span>'},
  sp=(k,t)=>stSpOk(k)?'<span class="st-mod" title="'+t+'">'+icon(k)+'<span>'+t+'</span><i class="led lit sp"></i></span>':'';
 return'<div class="st-room'+(timer&&cur===ST?' play':'')+(typeof SETTINGS==='object'&&SETTINGS&&SETTINGS.reduceFx?' rfx':'')+'" id="stroom"><div class="st-rack">'+mod(LL('Syntikka','Synth'),'synth')+mod(LL('Monitorit','Monitors'),'mon')+mod(LL('Efektilaatikko','Effects box'),'fx')+
  (sample?'<span class="st-mod st-sample">'+icon('sampler')+'<strong>'+esc(sample.n)+'</strong><i class="led lit sp"></i></span>':'')+sp('dm',LL('Vanha rumpukone','Old drum machine'))+sp('muuk','Muuk 313')+sp('ehon','EHON')+sp('kangas',LL('Kangastus','Mirage'))+stSticker()+stShelf()+'</div></div>'}
function stRoomSync(){try{const e=$('stroom');if(!e||!e.classList)return;const on=!!(timer&&cur===ST);e.classList.toggle('play',on);if(on&&e.style&&e.style.setProperty)e.style.setProperty('--bd',(60/stBpm(ST)).toFixed(3)+'s')}catch(e){}}
addCss('.st-room{position:relative;margin:4px 0;border:1px solid var(--line);border-radius:10px;overflow:hidden;pointer-events:none;background:#150f30}'+
 '.st-rack{display:flex;flex-wrap:wrap;gap:4px 10px;padding:3px 8px;background:#0d0a1e;border-top:1px solid var(--line);font-size:11px;color:var(--dim)}.st-mod{display:inline-flex;align-items:center;gap:2px}.st-mod b{font-size:12px;margin-right:2px}'+
 '.led{display:inline-block;width:6px;height:6px;border-radius:50%;background:#2a2150}.led.lit{background:#b6ff3a;box-shadow:0 0 4px #b6ff3a}.led.lit.sp{background:#ff8a5c;box-shadow:0 0 4px #ff8a5c}'+
 '.st-room.play .led.lit{animation:stled calc(var(--bd,.4s)*2) steps(2,jump-none) infinite}'+
 '.st-sample strong{color:#ffb6d6;font-size:11px}.st-room.rfx *{animation:none!important}@keyframes stled{0%{opacity:1}50%{opacity:.45}}'+
 'body.mob .st-rack{padding:2px 6px}.st-insp{margin:4px 0;padding:6px 10px;border-radius:8px;border:1px dashed var(--g);font-size:13px;background:#1b1538}'+
 '.stg .lbl.g-lead{border-left:3px solid var(--p)}.stg .lbl.g-acid{border-left:3px solid #b6ff3a}.stg .lbl.g-pad{border-left:3px solid #6ad7c9}.stg .lbl.g-bass{border-left:3px solid var(--b)}.stg .lbl.g-fx{border-left:3px solid #ff8a5c}.stg .lbl.g-perc{border-left:3px solid #ffd84a}.stg .lbl.g-drums{border-left:3px solid var(--g)}.stg .lbl.g-mix{border-left:3px solid #fff}.stg .lbl{padding-left:3px}'+
 '.st-rn.r-kick::before{content:"🦶 "}.st-rn.r-clap::before{content:"👏 "}.st-rn.r-snare::before{content:"🥁 "}.st-rn.r-hat::before{content:"🎩 "}.st-rn.r-bird::before{content:"🐦 "}.st-rn.r-zap::before{content:"⚡ "}.st-rn.r-rise::before{content:"🚀 "}.st-rn.r-mosq::before{content:"🦟 "}.st-rn.r-cuk::before{content:"🕰 "}.st-rn.r-cow::before{content:"🐄 "}.st-rn.r-wood::before{content:"🪵 "}');
// Puureunainen työpöytä ja sekvensserin askelvalot. Napautusalueet pysyvät ennallaan.
addCss(`
.st-sm .st-room{background:#100b20;border:2px solid #684359;border-radius:2px;box-shadow:0 2px 0 #090717}
.st-sm .st-room .st-px-room{height:auto;max-height:180px;image-rendering:pixelated}
.st-room .st-px-room+.st-poster{left:6%;top:10%;width:7.5%;max-width:48px;transform:none;border:2px solid #986456;background:#261936;box-shadow:2px 2px #150f22}
.st-room .st-px-room+.st-poster img,.st-room .st-px-room+.st-poster canvas{image-rendering:pixelated;max-height:28px}
.st-room .st-rack{gap:4px 12px;border-top:2px solid #573b4f;background:#17112b;align-items:center}
.st-sm .st-rack .st-mod{gap:3px;min-height:22px;color:#dfd7f0}
.st-sm .st-rack .st-unit{width:42px;height:28px;object-fit:contain}
.st-room .led,.st-sm .st-mt,.st-sm .st-ec i{border-radius:0}
.st-room .led.lit{box-shadow:0 1px 0 #5c7d2c}
.st-room .led.lit.sp{box-shadow:0 1px 0 #a84e40}
.st-sm .st-found{display:flex;align-items:center;gap:8px}
.st-sm .st-found img,.st-sm .ak-ttl img{width:86px;height:57px;object-fit:contain}
.st-sm .st-box,.st-sm .st-mm,.st-sm .st-slot,.st-sm .st-gw,.st-sm .st-viz,.st-sm .st-fc canvas{border-radius:2px;border-color:#51406c}
.st-sm .st-viz{box-sizing:border-box;image-rendering:pixelated;border:2px solid #493763;box-shadow:0 2px #0e091c}
.st-sm .st-box:not(.st-ak){background:#1d1535;border-left:3px solid #8362a8;box-shadow:inset 0 1px #34234b,0 2px #100a20}
.st-sm .stg .cell,.st-sm .st-sub .st-sc,.st-sm .stg .cell[data-sh]::after{border-radius:1px}
.st-sm .stg .cell:not(.on){box-shadow:inset 0 2px #ffffff10,inset 0 -3px #100c2366}
.st-sm .stg .cell.on{box-shadow:inset 0 2px #ffffff55,inset 0 -4px #100c2344}
.st-sm .stg .st-gh{background:#2b2046;box-shadow:inset 0 -2px #140d28}
.st-sm .stg .cell:focus-visible{outline:2px solid #fff4d8;outline-offset:-2px}
body.mob .st-sm .st-room .st-px-room{max-height:105px}
body.mob .st-sm .st-rack{gap:2px 7px}
body.mob .st-sm .st-rack .st-unit{width:33px;height:22px}
body.mob .st-sm .st-rack .st-mod span{display:none}
body.mob .st-room .st-px-room+.st-poster{padding:1px;left:6%;top:6px;max-width:29px}
body.mob .st-room .st-px-room+.st-poster i{display:none}
@media(max-width:540px){.st-sm .st-rack .st-mod span,.st-room .st-px-room+.st-poster i{display:none}.st-sm .ak-ttl img{width:56px;height:36px}}
@media(prefers-reduced-motion:reduce){.st-sm .st-room.play *{animation:none}}
`/*nimi*/);
// ---------- Omat soundipresetit: S.stCust = {lead:[],bass:[],acid:[]} (enintään 6 / ryhmä), tallennetaan pelitilaan ----------
const ST_CMAX=6,ST_CN1=[LL('Pihkainen','Resinous'),LL('Sammalinen','Mossy'),LL('Hapan','Sour'),LL('Usvainen','Misty'),LL('Väännetty','Twisted'),LL('Kiukainen','Sauna-stove'),LL('Räkättävä','Cackling'),LL('Hurmaava','Charming')],
 ST_CN2=[LL('Kuikka','Loon'),LL('Piirakka','Pie'),LL('Torvi','Horn'),LL('Löyly','Steam'),LL('Hirvi','Moose'),LL('Kuisti','Porch'),LL('Pilli','Whistle'),LL('Sammakko','Frog')];
function stCustOk(o){return!!o&&typeof o==='object'&&(o.wv==='sine'||ST_WV.some(x=>x[0]===o.wv))&&['cut','res','dec','dly'].every(f=>typeof o[f]==='number'&&isFinite(o[f]))}
function stCustGet(k){const s=typeof S==='object'&&S?S:null;if(!s||!ST_SND[k])return[];
 if(!s.stCust||typeof s.stCust!=='object'||Array.isArray(s.stCust))s.stCust={};let a=s.stCust[k];if(!Array.isArray(a))a=s.stCust[k]=[];
 if(a.some(o=>!stCustOk(o)||typeof o.n!=='string')||a.length>ST_CMAX){const b=a.filter(o=>stCustOk(o)).slice(0,ST_CMAX).map(o=>({n:String(typeof o.n==='string'&&o.n?o.n:'?').slice(0,24),wv:o.wv,cut:st01(o.cut),res:st01(o.res),dec:st01(o.dec),dly:st01(o.dly),x:typeof o.x==='string'?o.x:''}));a.length=0;b.forEach(o=>a.push(o))}
 return a}
function stCustXOk(k,x){return!x||ST_SND[k].some(y=>y.x===x&&stU(y.req))}
function stCustUi(k,s){const a=stCustGet(k);
 return(a.length?'<select onchange="stCustPick(this.value)" title="'+LL('Omat tallennetut soundisi','Your saved sounds')+'"><option value="">'+LL('★ Omat…','★ Mine…')+'</option>'+a.map((o,i)=>stOpt(i,'★ '+esc(o.n),stCustSel===i)).join('')+'</select>':'')+
  '<button onclick="stCustSave()" title="'+LL('Tallentaa nykyiset säädöt omaksi presetiksi (enintään 6 per soitin)','Saves the current settings as your own preset (up to 6 per instrument)')+'">'+LL('💾 Tallenna oma','💾 Save mine')+'</button>'+
  (stCustSel>=0&&a[stCustSel]?'<button onclick="stCustDel()" title="'+LL('Poista valittu oma preset','Delete the selected preset')+'">🗑</button>':'')}
function stCustSave(){const k=ST.tab,s=ST.snd&&ST.snd[k];if(!s||!ST_SND[k])return false;const a=stCustGet(k);
 if(a.length>=ST_CMAX){try{log('bad',LL('Omat presetit ovat täynnä (6). Poista jokin ensin.','Your presets are full (6). Delete one first.'))}catch(e){}return false}
 const x=stCustXOk(k,s.x)?(s.x||''):'',n=rnd(ST_CN1)+' '+rnd(ST_CN2);
 a.push({n,wv:s.wv,cut:st01(s.cut),res:st01(s.res),dec:st01(s.dec),dly:k==='bass'?0:st01(s.dly),x});stCustSel=a.length-1;renderStudio();return true}
function stCustPick(i){const k=ST.tab,a=stCustGet(k),o=a[+i];if(!o)return false;stSnap();
 const n=Object.assign(stSndCopy(k,0),{wv:o.wv,cut:o.cut,res:o.res,dec:o.dec,dly:k==='bass'?0:o.dly,pre:-1});if(o.x&&stCustXOk(k,o.x))n.x=o.x;
 ST.snd[k]=n;stCustSel=+i;renderStudio();if(!timer)stAudit(k==='lead'?'l3':k==='bass'?'b0':'a1');return true}
function stCustDel(){const k=ST.tab,a=stCustGet(k);if(!(stCustSel>=0&&stCustSel<a.length))return false;a.splice(stCustSel,1);stCustSel=-1;renderStudio();return true}
// ---------- Satunnaisinspiraatio: arpoo tunnelman, asteikon, sävellajin, tempon ja soundit (nuotit säilyvät, Kumoa palauttaa) ----------
const ST_HINTS=[LL('Aloita bassosta ja anna sen kertoa, mihin metsä on menossa.','Start from the bass and let it tell you where the forest is going.'),LL('Jätä yksi tahti melkein tyhjäksi. Hiljaisuus on myös soitin.','Leave one bar almost empty. Silence is an instrument too.'),LL('Laita yksi outo ääni väärään paikkaan ja anna sen jäädä.','Put one weird sound in the wrong place and let it stay.'),LL('Kokeile kahta nuottia, joita et ole koskaan kokeillut yhdessä.','Try two notes you have never tried together.'),LL('Pidä riffi lyhyenä. Pitkä riffi on kuin pitkä saunavuoro: joku pyörtyy.','Keep the riff short. A long riff is like a long sauna turn: somebody faints.'),LL('Anna happolinjan liukua vähän liikaa.','Let the acid line slide a bit too much.'),LL('Jos biisi tuntuu tylsältä, lisää käki. Jos se tuntuu hyvältä, lisää käki.','If the track feels boring, add a cuckoo. If it feels good, add a cuckoo.'),LL('Tee drop, jota naapurit eivät tilanneet.','Make a drop the neighbours did not order.'),LL('Kuuntele ensin ilman rumpuja. Sitten pelkät rummut. Sitten yhdessä.','Listen without drums first. Then only drums. Then together.'),LL('Vaihda sävellaji vain yhden askeleen verran ja katso, mitä tapahtuu.','Change the key by just one step and see what happens.')];
function stInspire(){stNorm(ST);stSnap();
 const sc=Object.keys(ST_SC).filter(k=>stU(ST_SC[k].req));ST.sc=rnd(sc);ST.key=Math.floor(R(0,12))%12;ST.bpm=Math.round(R(138,157));ST.w=Math.round(R(40,86));ST.mood=rnd(ST_MOOD);ST.sw=rnd([0,0,6,12,18]);
 for(const k in ST_SND){if(k==='acid'&&!stSecOk('acid'))continue;const ok=ST_SND[k].map((x,i)=>i).filter(i=>stU(ST_SND[k][i].req));if(ok.length)ST.snd[k]=stSndCopy(k,rnd(ok))}
 ST.name=rnd(NA)+' '+rnd(NB);
 stInspMsg='<b>'+LL('💡 Inspiraatio: ','💡 Inspiration: ')+'</b>'+esc(stMoodT(ST.mood))+' · '+esc(ST_SC[ST.sc].n)+' · '+esc(stNote(ST.key))+' · '+ST.bpm+' BPM<br><small>'+esc(rnd(ST_HINTS))+'</small>';
 renderStudio();if(!timer)stAudit('l3');return true}

// ================= Kierros 12: pelaajan hahmo (juliste, tarra, kansitaide), A/B-vertailu, rivin kopiointi, rakennenäkymä, aloittelijan opas =================
// pelaajan nimi suojatusti (K12-A määrittelee pcArtist; puuttuessa tyhjä merkkijono)
function stArt(){try{const a=typeof pcArtist==='function'?pcArtist():'';return typeof a==='string'?a.slice(0,40):''}catch(e){return''}}
function stLogoHtml(px){try{if(typeof pcLogoHTML==='function'){const h=pcLogoHTML(px);if(typeof h==='string')return h}}catch(e){}return''}
// ---------- Levyn kansitaide: biisiin tallennetaan vain {s:siemen, m:tunnelma}; kuva piirretään siemenestä (vanhat biisit: siemen nimestä, viikosta ja laadusta) ----------
const ST_COVM={'Aamusumu':[335,35,[0,3]],'Yömetsä'/*nimi*/:[165,235,[2,4]],'Saunailta':[18,45,[3,1]],'Suonsilmä'/*nimi*/:[130,175,[1,2]],'Avaruusmökki'/*nimi*/:[275,190,[4,1]],'Juhannusyö'/*nimi*/:[48,215,[0,2]],'Navettarave':[315,85,[5,3]]};
function stCovHash(s){let h=2166136261>>>0;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function stCovR(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function stCovNew(mood){return{s:Math.floor(Math.random()*4294967296)>>>0,m:ST_COVM[mood]?mood:''}}
function stCovSeed(t){const c=t&&t.cov;if(c&&typeof c==='object'&&isFinite(+c.s))return(+c.s)>>>0;return stCovHash((t&&t.name||'')+'|'+((t&&t.week)|0)+'|'+((t&&t.q)|0))}
// stCovP: kannen parametrit (puhdas funktio: sama biisi -> sama kansi)
function stCovP(t){const seed=stCovSeed(t),R=stCovR(seed),mo=(t&&t.cov&&typeof t.cov.m==='string'&&t.cov.m)||(t&&typeof t.mood==='string'?t.mood:''),M=ST_COVM[mo];
 const a=R(),b=R(),c=R(),d=R(),h1=M?M[0]+Math.round(a*30-15):Math.round(a*360),h2=M?M[1]+Math.round(b*30-15):h1+120+Math.round(b*120);
 return{seed,mood:M?mo:'',h1:((h1%360)+360)%360,h2:((h2%360)+360)%360,pat:M?M[2][Math.floor(c*M[2].length)%M[2].length]:Math.floor(c*6)%6,inv:d<.3,r:R()}}
function stCovDraw(g,x,y,w,h,t){try{const P=stCovP(t),R=stCovR((P.seed^0x9e3779b9)>>>0),hs=(hh,s,l,a)=>'hsla('+hh+','+s+'%,'+l+'%,'+(a==null?1:a)+')',nm=String(t&&t.name||'?').slice(0,30),ar=stArt();
 g.save();
 try{g.translate(x,y);g.scale(w/100,h/100);g.beginPath();g.rect(0,0,100,100);g.clip();
  const gr=g.createLinearGradient(0,0,0,100);gr.addColorStop(0,hs(P.h1,70,P.inv?52:24));gr.addColorStop(1,hs(P.h2,75,P.inv?28:12));g.fillStyle=gr;g.fillRect(0,0,100,100);
  if(P.pat===0){g.fillStyle=hs(P.h2,90,66);g.beginPath();g.arc(50,44,15,0,6.283);g.fill();g.strokeStyle=hs(P.h2,90,70,.4);g.lineWidth=2;
   for(let i=0;i<16;i++){const a=i/16*6.283+P.r;g.beginPath();g.moveTo(50+Math.cos(a)*19,44+Math.sin(a)*19);g.lineTo(50+Math.cos(a)*80,44+Math.sin(a)*80);g.stroke()}}
  else if(P.pat===1){const cx=30+R()*40,cy=26+R()*30;g.lineWidth=3;for(let i=0;i<9;i++){g.strokeStyle=hs(i%2?P.h1:P.h2,80,58,.6);g.beginPath();g.arc(cx,cy,6+i*9,0,6.283);g.stroke()}}
  else if(P.pat===2){g.fillStyle=hs(P.h2,35,86);g.beginPath();g.arc(20+R()*60,22,8,0,6.283);g.fill();
   for(let L=0;L<3;L++){g.fillStyle=hs(P.h1,45,6+L*6);for(let X=-4;X<108;X+=11-L*2){const ht=16+R()*22,b=62+L*8;g.beginPath();g.moveTo(X,b);g.lineTo(X+5,b-ht);g.lineTo(X+10,b);g.closePath();g.fill()}g.fillRect(0,70+L*8,100,40)}}
  else if(P.pat===3){g.lineWidth=2.5;for(let i=0;i<8;i++){g.strokeStyle=hs(i%2?P.h1:P.h2,75,56,.7);g.beginPath();const ph=R()*6,fq=1+i*.25;for(let X=0;X<=100;X+=4){const Y=14+i*9+Math.sin(X/100*6.283*fq+ph)*5;X?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}}
  else if(P.pat===4){g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<40;i++){g.beginPath();g.arc(R()*100,R()*70,.4+R()*.9,0,6.283);g.fill()}
   g.strokeStyle=hs(P.h2,90,66,.85);g.lineWidth=2;g.beginPath();for(let k=0;k<=60;k++){const a=k*.3+P.r*6,r=k*.75;k?g.lineTo(50+Math.cos(a)*r,42+Math.sin(a)*r):g.moveTo(50,42)}g.stroke()}
  else{for(let i=-3;i<14;i++){g.fillStyle=hs(i%2?P.h1:P.h2,85,58,.42);g.beginPath();g.moveTo(i*10,0);g.lineTo(i*10+5,0);g.lineTo(i*10-35,100);g.lineTo(i*10-40,100);g.closePath();g.fill()}
   g.fillStyle=hs(P.h2,90,62,.9);g.beginPath();g.arc(50,40,17,0,6.283);g.fill()}
  g.fillStyle='rgba(0,0,0,.42)';g.fillRect(0,63,100,37);
  let lg=false;try{if(typeof pcLogoDraw==='function'){pcLogoDraw(g,14,6,72,44,{mono:'#ffffff',glow:true});lg=true}}catch(e){lg=false}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
  if(!lg&&ar){g.font='bold 11px sans-serif';g.fillText(ar,50,30,88)}
  g.font='bold '+(nm.length>18?8:10)+'px sans-serif';g.fillText(nm,50,75,92);
  if(ar&&lg){g.font='7px sans-serif';g.fillStyle='rgba(255,255,255,.8)';g.fillText(ar,50,90,90)}
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;g.strokeRect(1,1,98,98)}catch(e){}
 g.restore()}catch(e){}}
const stCovCache={};let stCovN=0;
function stCoverCanvas(t,px){try{px=Math.max(16,Math.min(512,px|0))||96;const ver=typeof pcLogoVer==='function'?pcLogoVer():0,key=stCovSeed(t)+'|'+(t&&t.name)+'|'+stCovP(t).mood+'|'+px+'|'+ver+'|'+stArt();
 let c=stCovCache[key];if(c)return c;if(typeof document==='undefined'||!document||typeof document.createElement!=='function')return null;
 c=document.createElement('canvas');c.width=px;c.height=px;const g=c.getContext&&c.getContext('2d');if(!g)return null;stCovDraw(g,0,0,px,px,t);
 if(stCovN>=40){for(const k in stCovCache)delete stCovCache[k];stCovN=0}stCovCache[key]=c;stCovN++;return c}catch(e){return null}}
// stCoverHTML(biisi,px): <img>-kansikuva HTML-dialogeihin (tyhjä merkkijono jos canvasia ei ole). Muut moduulit voivat käyttää tätä diskografiassa.
function stCoverHTML(t,px){try{const c=stCoverCanvas(t,px);if(!c)return'';let u=c._u;if(typeof u!=='string'){u=c.toDataURL('image/png');if(typeof u!=='string'||!/^data:image/.test(u))return'';c._u=u}
 const n=Math.max(16,Math.min(512,px|0))||96;return'<img class="st-cov" alt="" width="'+n+'" height="'+n+'" src="'+u+'" style="border-radius:6px;vertical-align:middle;box-shadow:0 2px 8px #0008">'}catch(e){return''}}
function stRelHead(T,name){let h='';try{const c=stCoverHTML(T,104);if(c)h+='<div style="text-align:center;margin:0 0 8px">'+c+'</div>'}catch(e){}
 const a=stArt();if(a)h+='<b>'+esc(a)+' – '+esc(name)+'</b><br>';return h}
// ---------- Studion seinä: juliste ja läppärin tarra pelaajan logolla, levyhylly ----------
function stSticker(){const l=stLogoHtml(16);return l?'<span class="st-mod" title="'+LL('Läppärin tarra','Laptop sticker')+'"><b>💻</b>'+l+'</span>':''}
function stShelf(){try{const T=(typeof S==='object'&&S&&Array.isArray(S.tracks)?S.tracks:[]).slice(-4);let h='';T.forEach(t=>{const c=stCoverHTML(t,30);if(c)h+='<span class="st-sh" title="'+esc(t&&t.name||'')+'">'+c+'</span>'});
 return h?'<span class="st-mod st-shelf" title="'+LL('Levyhylly: viimeisimmät julkaisusi','Record shelf: your latest releases')+'"><b>💿</b>'+h+'</span>':''}catch(e){return''}}
addCss('.st-poster{position:absolute;left:30%;top:5px;width:46px;padding:3px 2px 1px;border:1px solid #5a4aa0;background:#1a1333;border-radius:3px;transform:rotate(-3deg);text-align:center;box-shadow:0 2px 6px #0008}.st-poster img,.st-poster canvas{max-width:100%;height:auto;display:block;margin:0 auto}'+
 '.st-poster i{display:block;font-size:7px;font-style:normal;line-height:9px;color:var(--dim);overflow:hidden;white-space:nowrap}body.mob .st-poster{top:2px;width:36px}'+
 '.st-mod img,.st-mod canvas{max-height:16px;width:auto;vertical-align:middle}.st-shelf{gap:3px}.st-shelf img{width:26px;height:26px;margin-left:2px}'+
 '.st-guide ol{margin:4px 0 0;padding-left:0;list-style:none;font-size:13px}.st-guide li{margin:4px 0;padding-left:22px;position:relative;line-height:1.4}.st-guide li::before{content:"○";position:absolute;left:2px;color:var(--dim)}.st-guide li.ok{color:var(--dim);text-decoration:line-through}.st-guide li.ok::before{content:"✔";color:var(--g)}.st-guide li.nx{font-weight:600}.st-guide li.nx::before{content:"👉"}'+
 '.st-tools select{max-width:46%}.st-tools label{font-size:13px}');
// ---------- Rakennevinkit: osien luonne (ks. stTyypit) kerrotaan pelaajalle kanavina, ei sanoina intro/droppi ----------
function stStructHints(arr){const A=(arr||[]).map(a=>a&&a.t),h=[],n=A.length;if(!n)return h;
 let room=0;try{room=stMaxSlots()}catch(e){room=4}
 if(n<3&&room>n)h.push(LL('Lisää osia ＋-napista: biisi kaipaa kevyen alun, täyden kohdan ja hengähdyksen.','Add sections with the ＋ button: a track wants a light start, a full part and a breather.'));
 if(n>1&&A[0]!=='intro')h.push(LL('Sulje ensimmäisestä osasta basso ja liidi: kuulija tarvitsee hetken päästä sisään.','Switch off the bass and lead in the first section: the listener needs a moment to get in.'));
 const d=A.indexOf('drop');if(d>0&&A[d-1]!=='build'&&A[d-1]!=='break'&&A[d-1]!=='mini')h.push(LL('Sulje potku ja basso osasta '+d+': kun ne palaavat osassa '+(d+1)+', se tuntuu.','Switch off the kick and bass in section '+d+': when they come back in section '+(d+1)+', you feel it.'));
 for(let i=1;i<n;i++)if(A[i]==='drop'&&A[i-1]==='drop'&&n>2){h.push(LL('Osissa '+i+' ja '+(i+1)+' soi kaikki peräkkäin: sulje toisesta jokin kanava, niin paluu osuu kovempaa.','Everything plays in sections '+i+' and '+(i+1)+' in a row: switch a channel off in one of them and the return hits harder.'));break}
 if(n>2&&A[n-1]!=='outro')h.push(LL('Sulje viimeisestä osasta liidi, happo ja perkussiot, niin biisi ei pääty kuin seinään.','Switch off the lead, acid and percussion in the last section so the track does not hit a wall.'));
 if(n>2&&A.every(t=>t===A[0]))h.push(LL('Joka osassa soi sama: vaihtele kanavia, niin biisi etenee.','The same things play in every section: vary the channels so the track moves forward.'));
 return h}
function stStructView(A){try{if(A.some(a=>!ST_SECT[a.t]))return'';const h=stStructHints(A);
  return h.length?'<ul class="st-tl">'+h.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<div class="st-dim">'+LL('✔ Rakenne toimii: jännite nousee ja laskee.','✔ The structure works: tension rises and falls.')+'</div>'}catch(e){return''}}
// ---------- Rivin kopiointi raidalta toiselle (sama ryhmä; basso ja happo pysyvät monofonisina) ----------
let stRcS='',stRcD='',stRcAll=false,stRcMsg='';
function stRcRows(){return ROWS.filter(r=>{if(r.id==='acc'||!stU(r.req))return false;const g=ST_GRP.filter(x=>x.id===r.sec)[0];return!g||stU(g.req)})}
function stRowCopy(sid,did,all){const a=ST_ROW[sid],b=ST_ROW[did];if(!a||!b||sid===did||a.sec!==b.sec||(a.type==='slide')!==(b.type==='slide'))return-1;
 if(!stU(a.req)||!stU(b.req))return-1;const g=ST_GRP.filter(x=>x.id===a.sec)[0];if(g&&!stU(g.req))return-1;
 stNorm(ST);stSnap();const mono=a.type==='bass'||a.type==='acid',oth=ROWS.filter(r=>r.sec===a.sec&&r.type===a.type&&r.id!==sid&&r.id!==did);let n=0;
 for(let bar=0;bar<stNB(ST);bar++){if(!(all||bar===ST.bar)||!stU(ST_PATREQ[bar]))continue;
  for(let i=bar*16;i<bar*16+16;i++){ST.p[did][i]=0;if(ST_DRR.indexOf(did)>=0&&ST.p.sh[did])ST.p.sh[did][i]=0;
   if(!ST.p[sid][i])continue;if(mono&&oth.some(r=>ST.p[r.id][i]))continue;
   ST.p[did][i]=1;n++;if(ST_DRR.indexOf(sid)>=0&&ST_DRR.indexOf(did)>=0&&ST.p.sh[sid])ST.p.sh[did][i]=ST.p.sh[sid][i]|0}}
 return n}
function stRcGo(){const n=stRowCopy(stRcS,stRcD,stRcAll);
 stRcMsg=n<0?LL('Valitse kaksi eri riviä samasta ryhmästä (esim. Liidi 3 → Liidi 5).','Pick two different rows from the same group (e.g. Lead 3 → Lead 5).'):LL(n+' nuottia kopioitu. Kumoa palauttaa.',n+' notes copied. Undo restores.');
 renderStudio();return n}
// ---------- A/B-vertailu: tallenna nykyinen versio vertailukohdaksi, muokkaa, ja vaihda versioiden välillä ----------
let stCmp=null,stCmpMsg='';
const ST_CMPF=['p','arr','arrO','apu','snd','swp','sv','pmp','bpm','w','sw','key','sc','mood','odd'];
function stCmpClone(st){const o={};ST_CMPF.forEach(k=>{if(st[k]!==undefined)o[k]=JSON.parse(JSON.stringify(st[k]))});return o}
function stCmpSave(){stNorm(ST);stCmp=stCmpClone(ST);stCmpMsg=LL('Vertailukohta tallennettu. Muokkaa biisiä ja vaihda A/B nähdäksesi kumpi on parempi.','Comparison point saved. Edit the track, then swap A/B to see which is better.');renderStudio();return true}
function stCmpSwap(){if(!stCmp)return false;stSnap();const cur=stCmpClone(ST);ST_CMPF.forEach(k=>{if(stCmp[k]!==undefined)ST[k]=JSON.parse(JSON.stringify(stCmp[k]))});stCmp=cur;stNorm(ST);
 stCmpMsg=LL('Vaihdettu: nyt on toinen versio. Edellinen on tallessa vertailukohtana.','Swapped: you are on the other version now. The previous one is kept as the comparison.');renderStudio();return true}
function stCmpBox(r){if(!stCmp)return'';try{const o=Object.assign({undo:[],bar:0,tab:'lead',mute:{},solo:{},col:{},loop:'bar',name:'B'},JSON.parse(JSON.stringify(stCmp)));stNorm(o);const q=scoreTrack(o),d=r.q-q.q;
 return'<div class="st-box"><b>A/B</b> '+LL('nykyinen ','current ')+'<b>'+r.q+'</b> · '+LL('tallennettu ','saved ')+'<b>'+q.q+'</b> <small>('+(d>0?'+':'')+d+') '+(d>0?LL('nykyinen on parempi','the current one is better'):d<0?LL('tallennettu on parempi – vaihda A/B','the saved one is better – swap A/B'):LL('yhtä hyvät','equally good'))+'</small></div>'}catch(e){return''}}
on('release',()=>{stCmp=null;stCmpMsg='';stRcMsg=''});on('load',()=>{stCmp=null;stCmpMsg='';stRcMsg=''});
function stToolsRow(st){try{const rs=stRcRows(),I=stInfo(st);if(stRcS&&!rs.some(r=>r.id===stRcS))stRcS='';if(stRcD&&!rs.some(r=>r.id===stRcD))stRcD='';
 const op=cur=>'<option value="">…</option>'+rs.map(r=>stOpt(r.id,esc(stRowName(r,I)),cur===r.id)).join('');
 return'<div class="row st-tools"><span class="st-dim">'+LL('🔀 Kopioi rivi:','🔀 Copy row:')+'</span><select aria-label="'+LL('Lähderivi','Source row')+'" onchange="stRcS=this.value">'+op(stRcS)+'</select> → <select aria-label="'+LL('Kohderivi','Target row')+'" onchange="stRcD=this.value">'+op(stRcD)+'</select>'+
  '<label><input type="checkbox" onchange="stRcAll=this.checked"'+(stRcAll?' checked':'')+'> '+LL('kaikki tahdit','all bars')+'</label><button onclick="stRcGo()" title="'+LL('Korvaa kohderivin nuotit lähderivin nuoteilla (Kumoa palauttaa)','Replaces the target row with the source row notes (Undo restores)')+'">'+LL('Kopioi','Copy')+'</button></div>'+
  '<div class="row st-tools"><span class="st-dim">A/B:</span><button onclick="stCmpSave()" title="'+LL('Tallentaa biisin nykyisen version vertailukohdaksi','Saves the current version of the track as the comparison point')+'">'+LL('📌 Tallenna vertailuun','📌 Save for comparison')+'</button><button onclick="stCmpSwap()"'+(stCmp?'':' disabled')+'>'+LL('⇄ Vaihda A/B','⇄ Swap A/B')+'</button></div>'+
  (stRcMsg||stCmpMsg?'<div class="st-dim">'+esc(stRcMsg||stCmpMsg)+'</div>':'')}catch(e){return''}}
// ---------- K106: kädestä pitäen -opastus ensimmäisellä kerralla ----------
// K126: kahdessa osassa. Askeleet 1–5 vievät ensimmäisen biisin julkaisuun, 6–12 (sävy ja rakenne) tarjotaan toisen biisin alussa.
// S.stOp: puuttuu = ei vielä tarjottu, 1… = kesken oleva askel, 'ok' = valmis tai ohitettu. S.stOpA = mistä askeleesta aloitettiin, S.stOp2 = 'ok', kun toista osaa ei enää tarjota. Askel etenee vasta, kun pelaaja on tehnyt sen itse.
let stOpAv='',stOpHtml='',stOpMi=0,stOpSk=0,stOpUusi=0,stOpEd=-1,stOpLu=0;
const stOnStudio=()=>String(screen)==='studio',stOpN=()=>{const v=typeof S==='object'&&S&&S.stOp;return typeof v==='number'&&v>0?v:0},stOpAuki=()=>stOnStudio()&&(stOpN()>0||stOpTarj()),stOpJatko=()=>S.stOp==='ok'&&S.stOp2===undefined&&(S.tracks||[]).length>0,stOpTarj=()=>typeof S==='object'&&S&&(S.stOp===undefined||stOpJatko())&&!stCollab&&(typeof SETTINGS==='undefined'||SETTINGS.hints!==false);
const stOpNuo=(sec,b)=>ROWS.reduce((n,r)=>n+(r.sec===sec&&r.type!=='slide'?ST.p[r.id].slice(b*16,b*16+16).filter(v=>v).length:0),0),stOpEro=()=>ROWS.reduce((n,r)=>{if(r.sec==='lead')for(let i=0;i<16;i++)if(!ST.p[r.id][i]!==!ST.p[r.id][16+i])n++;return n},0),
 stOpSolu=(r,L)=>L.filter(i=>!ST.p[r][ST.bar*16+i]).map(i=>'.stg .cell[data-r="'+r+'"][data-i="'+i+'"]');
// askel: id laskurille, t teksti, k korostettavat kohdat, ok valmis, g puhelimen soitin, m puhelimen välilehti, y = kortti ylös, b = etenee napista
// K114: kortissa on aina keino eteenpäin: n = nappi, joka painaa korostettua kohtaa pelaajan puolesta, tai c = [tehty, tarvitaan] ruutuina. Ohitus on vain pieni teksti.
const ST_OPA=[
 {id:'potku',t:()=>mbPort()?LL('<b>Potku</b> on biisin syke. Yksi tahti on kahdella rivillä: iskut <b>1</b> ja <b>2</b> ylhäällä, <b>3</b> ja <b>4</b> alhaalla. Napauta hehkuvat ruudut.','The <b>kick</b> is the heartbeat of the track. One bar takes two rows: beats <b>1</b> and <b>2</b> on top, <b>3</b> and <b>4</b> below. Tap the glowing squares.'):LL('<b>Potku</b> on biisin syke. Napauta Potku-riviltä hehkuvat ruudut.','The <b>kick</b> is the heartbeat of the track. Tap the glowing squares on the Kick row.'),g:'drums',m:'n',k:()=>stOpSolu('kick',[0,4,8,12]),c:()=>[[0,4,8,12].filter(i=>ST.p.kick[ST.bar*16+i]).length,4],ok:()=>[0,4,8,12].every(i=>ST.p.kick[ST.bar*16+i]),y:1},
 {id:'soita',t:()=>LL('Paina <b>Soita</b>. Valkoinen viiva näyttää, missä kohdassa mennään. Anna sen soida, niin kuulet kaiken mitä teet.','Press <b>Play</b>. The white line shows where you are. Let it play so you hear everything you do.'),k:()=>['#stpl2','#stpl'],n:()=>LL('Soita','Play'),ok:()=>!!(timer&&cur===ST)},
 {id:'basso',t:()=>LL('<b>Basso</b> soi potkujen väleissä. Napauta hehkuvat ruudut.','The <b>bass</b> plays between the kicks. Tap the glowing squares.'),g:'bass',m:'n',k:()=>stOpSolu('b0',[2,6,10,14]),c:()=>[stOpNuo('bass',ST.bar),4],ok:()=>stOpNuo('bass',ST.bar)>=4,y:1},
 {id:'melodia',t:()=>LL('Nyt <b>melodia</b>. Napauta liidin riveiltä vähintään neljä ruutua, mistä vain haluat. Vääriä nuotteja ei ole. Ylempi rivi soi korkeammalta.','Now a <b>melody</b>. Tap at least four squares on the lead rows, anywhere you like. There are no wrong notes. A higher row sounds higher.'),g:'lead',m:'n',k:()=>['.stg .cell[data-r="l3"][data-i="0"]'],c:()=>[stOpNuo('lead',ST.bar),4],ok:()=>stOpNuo('lead',ST.bar)>=4,y:1,vk:1},
 {id:'valmis',t:()=>LL('Siinä on biisi! <b>Lyhyt riittää hyvin</b>, sillä soitto kiertää sitä ympäri. Lisää nuotteja, jos huvittaa, ja paina sitten <b>Julkaise</b>. Sen jälkeen pääset keikalle.','There is your track! <b>Short is fine</b>, because it plays round and round. Add more notes if you feel like it, then press <b>Release</b>. After that you can play a gig.'),k:()=>['.st-mr','.st-dr>button:last-child'],ok:()=>(S.tracks||[]).length>0,b:1},
 {id:'savy',t:()=>LL('Nyt biisin sävy. <b>Pohjanuotti</b> on koti, johon melodia ja basso palaavat: sen rivit ovat kullanvärisiä. <b>Asteikko</b> päättää, mitkä muut äänet ovat mukana. Vaihda kumpaakin soiton aikana: ruudut pysyvät paikoillaan, vain äänet vaihtuvat.','Now the mood. The <b>root note</b> is the home your melody and bass come back to: its rows are golden. The <b>scale</b> decides which other notes join in. Change both while it plays: the squares stay where they are, only the notes change.'),m:'b',k:()=>['.st-sav'],ok:()=>false,j:()=>LL('Tämä on hyvä','This is good')},
 {id:'osa-b',t:()=>stNAuki==='uusi'?LL('Valitse <b>Tahti B, pohjana A</b>. B alkaa A:n kopiona, joten rytmi jatkuu.','Choose <b>Bar B, based on A</b>. B starts as a copy of A, so the beat goes on.'):LL('Biisi kootaan osista. Tässä nauhassa on nyt yksi osa, <b>A</b>. Lisää toinen <b>＋</b>-napista.','A track is built from sections. This strip has one section now, <b>A</b>. Add another with the <b>＋</b> button.'),m:'n',k:()=>stNAuki==='uusi'?['.st-nb-uusi .main'/*nimi*/]:['.st-nauha .st-nu1'],n:()=>stNAuki==='uusi'?LL('Valitse B','Choose B'):LL('Lisää osa','Add a section'),ok:()=>ST.arr.length>1},
 {id:'muuta-b',t:()=>LL('Nyt muokkaat tahtia <b>B</b>. Muuta melodiaa: lisää tai poista pari nuottia, niin biisi alkaa elää.','You are now editing bar <b>B</b>. Change the melody: add or remove a couple of notes and the track comes alive.'),g:'lead',m:'n',k:()=>['.stg .cell[data-r="l5"][data-i="12"]'],c:()=>[stOpEro(),2],ok:()=>barEmpty(ST.p,16)||ST.arr.length<2||stOpEro()>=2,y:1,vk:1},
 {id:'rakenne',t:()=>stMob()?LL('Avaa <b>Rakenne</b>. Siellä päätät, mitkä kanavat missäkin osassa soivat.','Open the <b>Structure</b>. There you decide which channels play in each section.'):LL('Avaa osan <b>Kanavat</b>. Siellä päätät, mitkä kanavat missäkin osassa soivat. Viereisestä <b>▾</b>-napista vaihdat osan tahdin.','Open the <b>Channels</b> of the section. There you decide which channels play in each section. The <b>▾</b> button next to it changes the bar.'),k:()=>stMob()?['.st-mt[data-m="r"]']:['.st-nauha .sel .st-os'],n:()=>LL('Avaa','Open'),ok:()=>stMob()?stMTab==='r':stNAuki==='osa'},
 {id:'basso-pois',t:()=>LL('Rivit ovat kanavia ja sarakkeet biisin osia. Sammuta <b>basso</b> osasta 1: napauta hehkuvaa ruutua. Kun basso tulee mukaan vasta osassa 2, se tuntuu.','Rows are channels and columns are sections. Turn off the <b>bass</b> in section 1: tap the glowing square. When the bass comes in only in section 2, you feel it.'),m:'r',k:()=>['.st-rc[data-o="0"][data-c="bass"]'],n:()=>LL('Sammuta basso','Turn off the bass'),ok:()=>!!stOff(ST.arr[0]).bass||!stSoiK('bass',ST.arr[0].b)},
 {id:'kokonaan',t:()=>LL('Kuuntele kokonaisuus: vaihda <b>Soi</b>-napista koko biisi ja paina Soita, jos soitto ei ole päällä.','Listen to the whole thing: switch the <b>Plays</b> button to the whole track, and press Play if it is not playing.'),k:()=>ST.loop==='song'?['#stpl2','#stpl']:['.st-nk'],n:()=>ST.loop==='song'?LL('Soita','Play'):LL('Koko biisi','Whole track'),ok:()=>ST.loop==='song'&&!!(timer&&cur===ST)},
 {id:'valmis-2',t:()=>LL('Valmista tuli! <b>★</b> kertoo, mitä kannattaa vielä parantaa, ja <b>↶</b> kumoaa aina. Kun biisi kuulostaa omalta, paina <b>Julkaise</b>.','There it is! <b>★</b> tells you what to improve next, and <b>↶</b> always undoes. When the track sounds like yours, press <b>Release</b>.'),k:()=>[],ok:()=>false,b:1}];
addEventListener('resize',()=>{if(stVp)try{stVpPiir()}catch(e){}if(stOpHtml)setTimeout(()=>{try{stOpAv='';stOpPaiv()}catch(e){}},120)});
let stOpTb='';
const stOpNimi=()=>S.stOpA===6?'studio-opastus-2':'studio-opastus',stOpNro=n=>S.stOpA===6?[n-5,7]:n<6&&!(S.tracks||[]).length?[n,5]:[n>5?n-1:n,11]; // askeleen numero pelaajalle: ensimmäinen biisi 5, jatko 7, koko opastus Biisi-kohdan napista 11
function stOpAla(){stNAuki='';stVp='';const u=!stOpN();if(u)S.stOpA=stOpJatko()?6:1;if(S.stOpA===6)S.stOp2='ok';if(u)emit('osa',stOpNimi(),'alku');S.stOp=S.stOpA||1;S.stOpV=2;stOpSk=0;stOpUusi=0;stMTab='n';stMGrp='drums';try{save()}catch(e){}renderStudio()}
function stOpLoppu(v){const n=stOpN();S.stOp='ok';stOpUusi=0;if(!v)S.stOp2='ok';if(n){emit('osa',stOpNimi(),v?'lapi':'kesken');if(!v)emit('opasAskel','ohitti/'+stOpId(n))}if(v)stSfx('unlock',.6);else if(typeof meToast==='function')meToast('<span>'+LL('Opastuksen saat uudelleen Biisi-kohdasta: 🧭 Näytä opastus.','You can get the guide again under Track: 🧭 Show the guide.')+'</span>');try{save()}catch(e){}renderStudio()}
function stOpNap(v){if(Date.now()>stOpLu)stOpLoppu(v)}
function stOpJat(){if(Date.now()<=stOpLu)return;const n=stOpN();if(!n||!ST_OPA[n-1]||!ST_OPA[n-1].j)return;S.stOp=n+1;stOpUusi=1;stSfx('unlock',.35);try{save()}catch(e){}renderStudio()} // K108: askel, jonka pelaaja kuittaa itse
// K114: painaa korostettua kohtaa, jotta kortin oma nappi vie aina eteenpäin
function stOpTee(){if(Date.now()<=stOpLu)return;const e=/** @type {any} */([...document.querySelectorAll('.st-op-k')].find(x=>/** @type {any} */(x).offsetParent));if(e)e.click()}
const stOpId=n=>ST_OPA[Math.min(n,ST_OPA.length)-1].id,stOpC=c=>{const n=Math.min(c[0],c[1]);return'<span class="st-oc" role="img" aria-label="'+n+'/'+c[1]+'">'+Array.from({length:c[1]},(_,i)=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>'};
// julkaisu päättää opastuksen: viimeinen askel neuvoo julkaisemaan
on('release',()=>{const n=stOpN();if(!n)return;S.stOp='ok';stOpUusi=0;const l=n===5||n>=ST_OPA.length;emit('osa',stOpNimi(),l?'lapi':'kesken');if(!l)S.stOp2='ok';if(!l)emit('opasAskel','julkaisi/'+stOpId(n))});
// K122: kortin alle jäävä tila paneelin lopussa (mobile.js layout), jotta jokainen rivi vierii kortin yläpuolelle
function stOpVara(){try{const e=$('st-op');return e&&e.className==='al'?e.offsetHeight+18:0}catch(x){return 0}}
// Pystyssä kortti pysyy alhaalla. Korostetut kohdat vieritetään otsikkorivin ja kortin väliin, kun kohta vaihtuu.
function stOpNaky(N,e){const P=$('panel');if(!P||!N.length||N[0].closest('.st-mini'))return true;if(P.classList.contains('daw-move'))return false;
 P.style.paddingBottom=stOpVara()+'px';const q=$('st-pos-mini'),L=N.map(x=>x.getBoundingClientRect()),ala=e.getBoundingClientRect().top-10,yla=P.getBoundingClientRect().top+106+(q&&q.offsetHeight||0),a=Math.min(...L.map(r=>r.top)),b=Math.max(...L.map(r=>r.bottom));
 const d=b>ala?Math.min(b-ala,a-yla):a<yla?a-yla:0;if(d)P.scrollTop+=d;return true}
// Kortista vetäminen vierittää ruudukkoa
function stOpVeto(e){let y=0;e.addEventListener('touchstart',v=>{y=v.touches[0].clientY},{passive:true});e.addEventListener('touchmove',v=>{const u=v.touches[0].clientY,P=$('panel');if(P)P.scrollTop+=y-u;y=u;if(v.cancelable)v.preventDefault()},{passive:false})}
function stOpKiinni(){try{const e=/** @type {any} */($('st-op'));if(e&&e.remove)e.remove()}catch(x){}stOpHtml=stOpAv=''}
function stOpPaiv(){if(!stOpAuki()||dlg){stOpKiinni();return}
 let n=stOpN(),e=/** @type {any} */($('st-op')),h='',K=[],y=0;
 if(!n){const v=(S.tracks||[]).length,j=stOpJatko();h='<b class="st-oh">'+opIco(20)+' '+(j?LL('Nyt koko studio on auki','The whole studio is open now'):v?LL('Studio on uudistunut','The studio has a new look'):LL('Tehdään ensimmäinen biisisi','Let us make your first track'))+'</b><p>'+(j?LL('Tähän biisiin voit valita sävyn ja tehdä osia, jotka vuorottelevat. Näytänkö, miten?','For this track you can choose the mood and build sections that take turns. Shall I show you how?'):v?LL('Biisin rakenne tehdään nyt ruudukossa, josta näet heti, mitkä kanavat soivat. Haluatko lyhyen opastuksen?','The structure is now a grid that shows at a glance which channels play. Would you like a short guide?'):LL('Lyhyt pätkä riittää. Rummut, basso ja melodia: muutama napautus kuhunkin, ja biisi soi. Näytän, mitä painaa.','A short loop is enough. Drums, bass and melody: a few taps each and your track is playing. I show you what to press.'))+'</p><div><button class="main" onclick="stOpAla()">'+LL('Aloitetaan','Let us start')+'</button><button onclick="stOpLoppu(0)">'+LL('Ohita','Skip')+'</button></div>'}
 else{let g=0;while(n<=ST_OPA.length&&ST_OPA[n-1].ok()&&g++<12)n++;if(n>ST_OPA.length)n=ST_OPA.length;if(n!==S.stOp){S.stOp=n;stOpUusi=1;stSfx('unlock',.35);try{save()}catch(x){}}
  if(stOpMi!==n){stOpMi=n;emit('opasAskel',stOpId(n))}
  const A=ST_OPA[n-1],mob=stMob();let t=A.t(),nn=A.n?A.n():'',c=A.c?A.c():null;
  if(mob&&A.m&&stMTab!==A.m){nn=LL('Avaa','Open');c=null;K=['.st-mt[data-m="'+A.m+'"]'];t=A.m==='r'?LL('Palaa <b>Rakenne</b>-välilehdelle.','Go back to the <b>Structure</b> tab.'):A.m==='b'?LL('Avaa <b>Biisi</b>-välilehti.','Open the <b>Track</b> tab.'):LL('Avaa <b>Nuotit</b>-välilehti.','Open the <b>Notes</b> tab.')}
  else if(mob&&A.g&&stMGrp!==A.g){nn=LL('Valitse','Pick');c=null;K=['.st-rail .g-'+A.g];t=mbPort()?LL('Valitse ylhäältä <b>'+ST_KANN[A.g]+'</b>.','Pick <b>'+ST_KANN[A.g]+'</b> at the top.'):LL('Valitse vasemmalta <b>'+ST_KANN[A.g]+'</b>.','Pick <b>'+ST_KANN[A.g]+'</b> on the left.')}
  else if(!mob&&A.m==='r'&&stNAuki!=='osa'){nn=LL('Avaa','Open');c=null;K=['.st-nauha .sel .st-os'];t=LL('Avaa osan <b>Kanavat</b> uudelleen.','Open the <b>Channels</b> of the section again.')}
  else{K=A.k();y=A.y||0}
  h='<b class="st-oh">'+(stOpUusi?'✔ ':opIco(20)+' ')+stOpNro(n).join('/')+'</b><p>'+t+'</p><div>'+(A.j&&!(mob&&stMTab!==A.m)?'<button class="main" onclick="stOpJat()">'+A.j()+'</button>':nn?'<button class="main" onclick="stOpTee()">'+nn+'</button>':c?stOpC(c):'')+(A.b?'<button class="main" onclick="stOpNap(1)">'+LL('Selvä','Got it')+'</button>':'<button class="st-oo" onclick="stOpNap(0)" aria-label="'+LL('Ohita opastus','Skip the guide')+'">'+LL('Ohita','Skip')+'</button>')+'</div>'}
 document.querySelectorAll('.st-op-k').forEach(x=>x.classList.remove('st-op-k'));const N=[];K.forEach(q=>document.querySelectorAll(q).forEach(x=>{x.classList.add('st-op-k');N.push(x)}));const k0=N.find(x=>x.offsetParent);
 if(!e){e=document.createElement('div');e.id='st-op';e.setAttribute('role','status');document.body.appendChild(e);stOpHtml='';stOpVeto(e)}
 if(h!==stOpHtml){stOpHtml=h;e.innerHTML=pxEmo(h)}
 const pysty=!!n&&mbPort();
 if(!pysty&&(n!==stOpSk||k0&&k0.className.includes('st-sav')&&stMTab!==stOpTb)){stOpSk=n;if(k0&&(!stMob()||k0.className.includes('st-sav')))k0.scrollIntoView({block:stMob()?'start':'center'})}stOpTb=stMTab;
 let yl=!!y;if(pysty)yl=false;else if(k0){const r=k0.getBoundingClientRect();yl=r.bottom>innerHeight-(e.offsetHeight||70)-18}const cl=(n?'':'iso ')+(yl?'yl':'al');
 if(e.className!==cl||stOpEd!==n){if(e.className&&n)stOpLu=Date.now()+600;e.className=cl;stOpEd=n}
 if(pysty){const av=n+'|'+(K[0]||'');if(av!==stOpAv){if(stOpNaky(N.filter(x=>x.offsetParent),e))stOpAv=av;else setTimeout(()=>{try{stOpPaiv()}catch(x){}},300)}}} // siirtynyt kortti ei ota samaa napautusta, joka vei askeleen eteenpäin
on('screen',s=>{if(s!=='studio'){stOpKiinni();stVpKiinni()}else[600,1600].forEach(t=>setTimeout(()=>{try{stOpPaiv()}catch(e){}},t))}); // 3D-studio liukuu auki: kortti etsii paikkansa vasta sen jälkeen
// ---------- Aloittelijan opas: näkyy, kunnes olet julkaissut kolme biisiä ----------
function stGuideSteps(st){const has=sec=>ROWS.some(r=>r.sec===sec&&r.type!=='slide'&&st.p[r.id]&&st.p[r.id].some(v=>v));
 return[{ok:has('drums')||has('bass')||has('lead')||st.key!==0||st.sc!=='frd',t:LL('<b>Pohjanuotti ja asteikko:</b> valitse ne ensin'+(stMob()?' Biisi-välilehdeltä':'')+'. Tee sitten pieni kokeilumelodia ja kuuntele sitä eri asteikoilla, kunnes jokin kolahtaa.','<b>Root note and scale:</b> pick them first'+(stMob()?' on the Track tab':'')+'. Then make a small test melody and hear it in different scales until something clicks.')},
  {ok:has('drums'),t:stMob()?LL('<b>Rummut:</b> Nuotit › Rummut › ”Valmis kuvio” (esim. Perus-psy). Potku joka neljäs askel on psykedeelin syke.','<b>Drums:</b> Notes › Drums › “Ready pattern” (e.g. Basic psy). A kick every fourth step is the heartbeat of psytrance.'):LL('<b>Rummut:</b> valitse ”Nuottipaketit” › Rummut (esim. Perus-psy). Potku joka neljäs askel on psykedeelin syke.','<b>Drums:</b> pick a note pack under Drums (e.g. Basic psy). A kick every fourth step is the heartbeat of psytrance.')},
  {ok:has('bass'),t:LL('<b>Basso:</b> valitse Basso-paketti (esim. Rullaava). Sen pitää soida potkujen välissä ja levätä enimmäkseen pohjanuotilla (kullanvärinen rivi).','<b>Bass:</b> pick a bass pack (e.g. Rolling). It should play between the kicks and rest mostly on the root note (the golden row).')},
  {ok:has('lead'),t:LL('<b>Liidi:</b> valitse Liidi-paketti tai maalaa itse muutama nuotti. Vähemmän on enemmän, jätä tilaa hengittää.','<b>Lead:</b> pick a lead pack or paint a few notes yourself. Less is more, leave room to breathe.')},
  {ok:st.arr.length>=3||!barEmpty(st.p,16),t:LL('<b>Rakenne:</b> lisää biisiin osia ＋-napista ja valitse, mitkä kanavat missäkin osassa soivat.','<b>Structure:</b> add sections with the ＋ button and choose which channels play in each.')}]}
function stGuideBox(){try{if(typeof S!=='object'||!S||(S.tracks||[]).length>=3)return'';const st=stNorm(ST),A=stGuideSteps(st);let nx=-1;A.forEach((x,i)=>{if(!x.ok&&nx<0)nx=i});
 return'<div class="st-box st-guide"><b>'+LL('🧭 Aloittelijan opas','🧭 Beginner guide')+'</b> <small>'+LL('– häviää kolmen julkaistun biisin jälkeen. Oikotie: ”🎼 Tyylipohja”-valikko tekee valmiin pohjan.','– disappears after three released tracks. Shortcut: the "🎼 Style template" menu builds a ready base.')+'</small><ol>'+A.map((x,i)=>'<li class="'+(x.ok?'ok':i===nx?'nx':'')+'">'+x.t+'</li>').join('')+'</ol><small>'+(nx<0?LL('Kaikki valmista: kuuntele ▶ ja julkaise 🚀, kun tuottajakorva antaa vähintään 3 tähteä.','All set: listen ▶ and release 🚀 once the producer\'s ear gives at least 3 stars.'):LL('Seuraava askel on lihavoitu. Jokaisen soittimen nimeä napauttamalla kuulet äänen.','The next step is in bold. Tap any row name to hear its sound.'))+'</small></div>'}catch(e){return''}}
function stVizNames(){return[LL('Spektri','Spectrum'),LL('Oskilloskooppi','Oscilloscope'),LL('Revontulet','Aurora'),LL('Kehät','Rings')]}

// ================= Kierros 13: skene elää =================
// S.stDraft = keskeneräisen biisin luonnos (tallentuu pelitilaan, palautuu kun studio avataan) · S.stCol = {last:{kaveri:viikko}} (kollabojen viikkoraja)
// Biisiin lisättyjä kenttiä: T.mst (masterointi, vain jos ei 'bal'), T.story (pelaajan tarina, esc() näytettäessä), T.smp (kenttä-äänityksen id), T.colLike, T.mstD
const stSfx=(n,v)=>{try{if(typeof sfx==='function')sfx(n,v)}catch(e){}};
// ---------- Masterointi: loudness vs. dynamiikka (pieni vaikutus pisteisiin, kompressori + taso soitossa) ----------
const ST_MST={
 bal:{n:LL('Tasapainoinen','Balanced'),d:LL('Ei yllätyksiä: ei bonusta eikä sakkoa. Turvallinen valinta.','No surprises: no bonus, no penalty. The safe choice.'),gain:1,th:-12,ratio:6,gm:1},
 loud:{n:LL('Kova (loudness)','Loud (loudness)'),d:LL('Puristettu seinä: kovempi, ja fanit sekä radio tykkäävät (+10 % faneja). Mutta jos miksaus on puuroa, puuro vain kovenee: laatu laskee. Toimii, kun miksaus on kunnossa.','A squashed wall: louder, and fans and radio love it (+10 % fans). But if the mix is mush, the mush just gets louder and quality drops. Works when the mix is clean.'),gain:1.75,th:-24,ratio:14,gm:1.1}, // K18: tasonkorotus kompressorin vaimennuksen verran (ennen kova soi hiljempaa kuin tasapainoinen); masterin limitteri pitää huiput
 dyn:{n:LL('Hengittävä (dynamiikka)','Breathing (dynamics)'),d:LL('Iskut saavat tilaa ja rakenne kuuluu: kriitikot arvostavat, jos osien välillä on oikeaa kontrastia. Hiljaisempi ja vähemmän faneja (−6 %).','Hits get room and the structure shows: critics appreciate it if there is real contrast between the sections. Quieter and fewer fans (−6 %).'),gain:.95,th:-6,ratio:2.5,gm:.94}};
for(const k in ST_MST)ST_MST[k].id=k;
function stMstD(st,parts){try{const m=st&&ST_MST[st.mst];if(!m||m.id==='bal')return 0;const f=id=>{const x=(parts||[]).find(p=>p.id===id);return x&&x.max?x.v/x.max:0},mx=f('mix'),ar=f('arr');
 if(m.id==='loud')return mx>=.7?Math.min(1.8,.5+(mx-.7)*5):-Math.min(3.5,(.7-mx)*8);
 if(m.id==='dyn')return ar>=.6?Math.min(2.5,.6+(ar-.6)*5):ar<.35?-1:0;return 0}catch(e){return 0}}
function stMstSet(k){if(!ST_MST[k])return false;stSnap();ST.mst=k;stMasterSync();renderStudio();return true}
function stReadyLine(r){try{const q=+r.q||0,n=Math.max(0,Math.min(5,Math.round(q/20))),t=q>=62?LL('Valmis julkaistavaksi – fanit huomaavat tämän.','Ready to release – the fans will notice this.'):q>=38?LL('Kelpo biisi. Pari korjausta vielä, niin tästä tulee hyvä.','A decent track. A few more fixes and this becomes good.'):LL('Vielä kesken. Seuraa ”Tee seuraavaksi” -vinkkejä.','Still a work in progress. Follow the “Do next” tips.');
 return'<div class="st-dim" style="margin:4px 0"><span style="color:#ffd84a;letter-spacing:2px">'+'★'.repeat(n)+'<span style="opacity:.35">'+'★'.repeat(5-n)+'</span></span> '+t+(r.mstD?' · 🎚 '+(r.mstD>0?'+':'')+r.mstD:'')+'</div>'}catch(e){return''}}
// ---------- Kenttä-äänitykset sämpleinä: world.js:n S.wo.rec-id:t → syntetisoitu sämple (smp-rivi) ----------
const ST_SMPN=20;
const ST_SMP={};
{const nz=(t,ty,f,q,v,d,a)=>noise(t,ty,f,q,v,d,stOut('fx'),a),
  tn=(t,ty,f0,f1,v,d,a)=>{const o=stO(ty),g=ac.createGain();a=a||.005;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);stEnvA(g,t,a,v,d);o.connect(g);g.connect(stOut('fx'));o.start(t);o.stop(t+d+a+.03)},
  S1=(id,n,f)=>{ST_SMP[id]={n,f}};
 S1('puro',LL('Puron solina','Babbling brook'),(t,v)=>{for(let k=0;k<5;k++)nz(t+k*.07,'bandpass',700+Math.random()*1800,1.2,.16*v,.12)});
 S1('kaki',LL('Käen kukunta','Cuckoo call'),(t,v)=>{tn(t,'sine',760,740,.16*v,.2,.02);tn(t+.24,'sine',640,620,.16*v,.26,.02)});
 S1('traktori',LL('Traktorin tyhjäkäynti','Tractor idle'),(t,v)=>{for(let k=0;k<3;k++){tn(t+k*.085,'square',58,48,.2*v,.09,.004);nz(t+k*.085,'lowpass',300,1,.2*v,.08)}});
 S1('laine',LL('Laineen liplatus','Lapping waves'),(t,v)=>{nz(t,'lowpass',700,.8,.3*v,.55,.16)});
 S1('jaa',LL('Jään laulu','Song of the ice'),(t,v)=>{tn(t,'sine',2200,260,.12*v,.5,.01);tn(t+.02,'sawtooth',1500,200,.05*v,.45,.01);nz(t,'highpass',5000,3,.04*v,.3)});
 S1('muuntaja',LL('Muuntajan humina','Transformer hum'),(t,v)=>{tn(t,'sine',50,0,.25*v,.6,.05);tn(t,'sawtooth',100,0,.05*v,.6,.05)});
 S1('keko',LL('Muurahaiskeon rapina','Anthill rustle'),(t,v)=>{for(let k=0;k<7;k++)nz(t+k*.028+Math.random()*.01,'highpass',7000,1,.1*v,.02)});
 S1('kiuas',LL('Kiukaan sihinä','Sauna stove hiss'),(t,v)=>{nz(t,'highpass',4200,.8,.22*v,.55,.04)});
 S1('hirvi',LL('Hirven mylvintä','Moose bellow'),(t,v)=>{tn(t,'sawtooth',78,56,.2*v,.7,.08);nz(t,'bandpass',300,3,.05*v,.6,.1)});
 S1('kanto',LL('Laulavan kannon hyräily','Singing stump hum'),(t,v)=>{tn(t,'triangle',196,190,.14*v,.7,.12);tn(t,'sine',392,384,.05*v,.7,.12)});
 S1('linnut',LL('Kurkien huuto','Cranes calling'),(t,v)=>{for(let k=0;k<3;k++)tn(t+k*.14,'sawtooth',620+k*40,820+k*40,.07*v,.12,.01)});
 S1('revontulet',LL('Revontulten rätinä','Northern lights crackle'),(t,v)=>{for(let k=0;k<14;k++)nz(t+Math.random()*.5,'highpass',3500+Math.random()*3000,2,.07*v,.012);tn(t,'sine',2400,2600,.03*v,.6,.15)});
 S1('tikka',LL('Tikan rummutus','Woodpecker drumming'),(t,v)=>{for(let k=0;k<6;k++)woodS(t+k*.045,.8*v)});
 S1('sammakko',LL('Sammakkokuoro','Frog choir'),(t,v)=>{for(let k=0;k<3;k++){tn(t+k*.11,'square',210+k*25,150+k*20,.07*v,.07,.004);nz(t+k*.11,'bandpass',600,3,.05*v,.07)}});
 S1('lehma',LL('Lehmänkellot','Cowbells'),(t,v)=>{cowS(t,v);cowS(t+.09,v*.6)});
 S1('sade',LL('Sade peltikatolla','Rain on a tin roof'),(t,v)=>{for(let k=0;k<8;k++)tn(t+Math.random()*.4,'sine',1800+Math.random()*2500,0,.05*v,.04,.002)});
 S1('kummakivi',LL('Kummakiven humina','Kummakivi hum'),(t,v)=>{tn(t,'sine',41,39,.3*v,.9,.08);tn(t,'triangle',82,79,.06*v,.8,.1);nz(t,'lowpass',180,2,.08*v,.7,.12)});
 S1('pollo',LL('Huuhkajan huhuilu','Eagle-owl hooting'),(t,v)=>{tn(t,'sine',110,104,.22*v,.35,.04);tn(t,'sine',98,92,.2*v,.45,.04)});
 S1('temppelikaiku',LL('Temppelin kaiku','Temple echo'),(t,v)=>{for(let i=0;i<4;i++){tn(t+i*.18,'triangle',180-i*14,150-i*14,.16*v*Math.pow(.6,i),.25,.005);nz(t+i*.18,'bandpass',900-i*150,4,.05*v*Math.pow(.6,i),.12,.004)}});
 S1('koski',LL('Tammerkosken kuohu','Roar of Tammerkoski'),(t,v)=>{nz(t,'lowpass',420,.8,.26*v,.8,.12);nz(t+.05,'bandpass',1500,.7,.12*v,.7,.2);for(let k=0;k<4;k++)nz(t+.1+k*.13,'bandpass',2600+Math.random()*1800,1.5,.05*v,.1,.03)})} // K67, K69, K70, K88
function smpS(t,id,v=1){const s=ST_SMP[id];if(!s||!ac)return;try{s.f(t,v)}catch(e){}}
function stSmpPick(id){id=id||'';if(id&&stRecList().indexOf(id)<0)return false;stNorm(ST);stSnap();ST.smp=id;renderStudio();if(id)stSmpAudit();return true}
function stSmpAudit(){try{if(!ST.smp)return false;actx();smpS(ac.currentTime+.02,ST.smp,1);return true}catch(e){return false}}
// introon: sämple tahdin alkuun ja keskelle (soi kaikissa osissa, joissa tehosteet eivät ole mykistetty)
function stSmpIntro(){stNorm(ST);if(!ST.smp||!stU(ST_ROW.smp.req))return false;stSnap();const o=ST.bar*16;ST.p.smp[o]=1;ST.p.smp[o+8]=1;renderStudio();return true}
const stSmpUsed=p=>!!(p&&Array.isArray(p.smp)&&p.smp.some(v=>v));
function stSmpBonus(st,p,used){try{if(!st||typeof st.smp!=='string'||!ST_SMP[st.smp]||!p||!Array.isArray(p.smp))return 0;if(st===ST&&stRecList().indexOf(st.smp)<0)return 0;
 let c=0;(used||[]).forEach(b=>{for(let i=0;i<16;i++)if(p.smp[b*16+i])c++});return c?Math.min(1,.4+.2*Math.min(c,3)):0}catch(e){return 0}}
function stStoryClean(s){return String(s==null?'':s).replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,140)}
// diskografiaan muille moduuleille: tarina valmiina HTML:nä (tyhjä, jos ei tarinaa)
function stStoryHTML(t){const s=stStoryClean(t&&t.story);return s?'<i>”'+esc(s)+'”</i>':''}
function stNoteCount(st){let n=0;try{const p=st&&st.p||{};for(const k in p){if(k==='acc')continue;const a=p[k];if(Array.isArray(a))for(let i=0;i<a.length;i++)if(a[i]===1||a[i]===true)n++}}catch(e){}return n}
// ---------- Luonnoksen tallennus: keskeneräinen biisi säilyy sivun uudelleenlatauksen yli (S.stDraft) ----------
let stDraftFor=null,stDraftTimer=0;
const ST_DKEYS=['p','arr','arrO','arrV','slot','jat','apu','snd','swp','sv','pmp','bpm','w','sw','key','sc','mood','odd','name','ded','bar','loop','tab','mst','smp','story'];
const stDraftEmpty=st=>!st||(stNoteCount(st)<1&&(!st.arr||st.arr.length<2)&&!st.story);
function stDraftSoon(){if(stDraftTimer||typeof setTimeout!=='function')return;stDraftTimer=setTimeout(()=>{stDraftTimer=0;stDraftSave()},1500)}
function stDraftSave(){try{if(typeof S!=='object'||!S)return false;
 if(stDraftEmpty(ST)){if(S.stDraft){delete S.stDraft;save()}return false}
 const o={wk:S.week|0};ST_DKEYS.forEach(k=>{if(ST[k]!==undefined)o[k]=JSON.parse(JSON.stringify(ST[k]))});S.stDraft=o;save();return true}catch(e){return false}}
function stDraftRestore(){try{const d=typeof S==='object'&&S&&S.stDraft;if(!d||typeof d!=='object'||!d.p||typeof d.p!=='object'||!stDraftEmpty(ST))return false;
 const n=newStudio();ST_DKEYS.forEach(k=>{if(d[k]!==undefined&&d[k]!==null)n[k]=JSON.parse(JSON.stringify(d[k]))});if(d.arrO==null&&Array.isArray(d.arr)&&d.arr.length>1)n.arrO=1;stNorm(n);stColSan(n);if(stDraftEmpty(n))return false;
 ST=n;stInspMsg='<b>'+LL('📝 Keskeneräinen biisi palautettu: ','📝 Unfinished track restored: ')+'</b>'+esc(n.name||'')+'<br><small>'+LL('Studio muistaa luonnoksesi, vaikka sulkisit pelin. Julkaisu tai uusi biisi tyhjentää sen.','The studio remembers your draft even if you close the game. Releasing or starting over clears it.')+'</small>';return true}catch(e){return false}}
on('screen',n=>{if(n!=='studio'){try{if(timer&&cur===ST)stop()}catch(e){}if(stDraftFor===S)stDraftSave()}});
// ---------- Yhteistyökaverit: oma soundi-allekirjoitus, "tykkää"-ehto (+2 laatua), kerran 4 viikossa; tilat luetaan suojatusti ----------
const stFr=(k,sub)=>{try{return(S&&S.hm&&S.hm[k]&&+S.hm[k][sub])||0}catch(e){return 0}};
Object.assign(ST_COLLAB,{
 // K87: Archie on bändikaveri (js/archie.js), joten sessioita voi olla kahden viikon välein
 archie:{n:'Archie Jacobson'/*nimi*/,full:'Archie Jacobson'/*nimi*/,qb:5,cd:2,sig:'modem',ok:()=>!!(typeof kpBand==='function'&&kpBand()),
  like:c=>(+c.bpm||0)>=145&&(+c.bpm||0)<=149,likeT:LL('tempo 145–149 (Otakko toisen jukeboksissa kaikki on 147)','a tempo of 145–149 (everything on the Otakko toisen jukebox is 147)'),
  sigN:LL('Modeemilaulu','The modem song'),sigD:LL('Kaksi ääntä vuorottelee kuin modeemi, joka on oppinut laulamaan. Alussa rahisee yhteys.','Two tones take turns like a modem that has learned to sing. The connection crackles at the start.'),
  qp:{hi:[LL('Toin modeemin vuodelta yhdeksänkymmentäkuusi. Se on meidän laulaja.','I brought a modem from ninety-six. It is our singer.'),LL('Sä teet metsän, mä teen koneet. Kissa hoitaa miksauksen.','You do the forest, I do the machines. The cat handles the mix.')],
   snd:[LL('Modeemi laulaa! Se ottaa yhteyttä johonkin. En tiedä mihin.','The modem sings! It is connecting to something. I do not know what.')],norm:[LL('Tehdasasetus. Niissäkin on kauneutta, mutta avataan silti kansi.','Factory preset. There is beauty in those too, but let us open the lid anyway.')],
   tempo:[LL('Jukeboksi hylkää tämän. Se hyväksyy vain sataneljäkymmentäseitsemän.','The jukebox will reject this. It only accepts one hundred and forty-seven.')],good:[LL('Tämä menee suoraan jukeboksiin. Ohi jonon.','This goes straight into the jukebox. Past the queue.')],bad:[LL('Vielä beetaversio. Mutta hyvä beeta, siinä on jo bugeja.','Still a beta. But a good beta, it already has bugs.')],
   like:[LL('Noin! Juuri tuota vauhtia lautta kulkee sun musiikissa.','There! That is exactly how fast the ferry goes in your music.')]}},
 mohi:{n:'Mullet Mohikaani'/*nimi*/,full:'Mullet Mohikaani'/*nimi*/,qb:4,cd:4,sig:'mohi',ok:()=>stFr('mm','fr')>=12,
  like:c=>(+c.bpm||0)>=150,likeT:LL('tempo vähintään 150','a tempo of at least 150'),
  sigN:LL('Mohikaanin stabi','Mohikaani stab'),sigD:LL('Kolme sahaa kvintillä ja oktaavilla, napakka kuin parturin sakset: mulletin etuosa on bisnestä, takaosa juhlaa.','Three saws in fifths and octaves, crisp as barber scissors: the mullet is business at the front, party at the back.'),
  qp:{hi:[LL('Pidä tukka kuosissa, tämä on tärkeää. Edessä ammattimainen, takana juhlat.','Keep the hair in shape, this matters. Professional at the front, party at the back.'),LL('Toin stabin mukanani. Se on kuin mulletti: edestä bisnestä, takaa bileet.','I brought a stab with me. It is like a mullet: business from the front, party from behind.')],
   snd:[LL('Tuo stabi leikkaa kuin parturin sakset. Älä koske siihen.','That stab cuts like barber scissors. Do not touch it.')],norm:[LL('Perussoundi, no. Mullet on myös perusleikkaus, kunhan takaosa elää.','A basic sound, well. A mullet is a basic cut too, as long as the back is alive.')],
   tempo:[LL('Tempo huitelee. Kunhan tukka pysyy mukana.','The tempo is flailing about. As long as the hair keeps up.')],good:[LL('Nyt tää soi! Tukka nousi pystyyn ihan itsestään.','Now it plays! The hair stood up all by itself.')],bad:[LL('Tää on vielä vähän kaljuuntunut. Lisää tukkaa – siis nuotteja.','This is a bit bald still. More hair – I mean notes.')],
   like:[LL('Tuo tempo, juuri tuo! Mulletti heiluu jo.','That tempo, exactly that! The mullet is already swinging.')]}},
 liekki:{n:'Liekki Late'/*nimi*/,full:'Liekki Late'/*nimi*/,qb:4,cd:4,sig:'liek',ok:()=>stFr('lk','fr')>=12,
  like:c=>c.mood==='Saunailta'||(+c.bpm||0)<=144,likeT:LL('Saunailta-tunnelma tai tempo enintään 144','the Sauna night mood or a tempo of at most 144'),
  sigN:LL('Liekin hehku','The ember glow'),sigD:LL('Pehmeä kolmio, hidas väre ja hiilloksen rätinä. Lämmin kuin kiuas, jonka ovi on raollaan.','A soft triangle, a slow shimmer and the crackle of embers. Warm like a stove with the door ajar.'),
  qp:{hi:[LL('Lämmitin jo. Anna biisin hehkua, älä polta sitä.','I already warmed it up. Let the track glow, do not burn it.'),LL('Hiillos on valmis. Tehdään jotain, mikä lämmittää kauempaakin.','The embers are ready. Let us make something that warms from afar.')],
   snd:[LL('Tuo hehku! Kuulostaa siltä, että joku istuu kiukaan vieressä ja hymyilee.','That glow! It sounds like someone sitting by the stove, smiling.')],norm:[LL('Ihan hyvä, mutta ei vielä lämmitä. Lisää löylyä.','Good enough, but it does not warm yet. Add steam.')],
   tempo:[LL('Tämä tempo ei sovi saunaan. Löylyssä ei kiirehditä.','This tempo does not suit the sauna. Nobody hurries in the steam.')],good:[LL('Nyt lämpiää! Tästä jää hyvä olo.','Now it warms up! This leaves a good feeling.')],bad:[LL('Vielä viileää. Lisää padia ja hiljaisuutta.','Still chilly. Add pad and silence.')],
   like:[LL('Löylyn tahti! Juuri näin tämä kuuluu hengittää.','The pace of the steam! This is exactly how it should breathe.')]}},
 dimmu:{n:'Dimmu Porokiri'/*nimi*/,full:'Dimmu Porokiri'/*nimi*/,qb:4,cd:4,sig:'poro',ok:()=>!!(S&&S.sisa&&S.sisa.sp&&S.sisa.sp.met&&S.sisa.sp.met.dimmu),
  like:c=>/^(fry|hm|hung)$/.test(c.sc)&&(+c.bpm||0)>=146&&(+c.bpm||0)<=152,likeT:LL('synkkä asteikko (fryyginen, harmoninen molli tai unkarilainen) ja tempo 146–152','a dark scale (Phrygian, harmonic minor or Hungarian) and a tempo of 146–152'),
  sigN:LL('Porotorvi','The reindeer horn'),sigD:LL('Matala kantti kahden vokaalisuodattimen läpi, nuotti nousee alta ylös kuin torvi tundralla.','A low saw through two vowel filters, the note scooping up from below like a horn on the tundra.'),
  qp:{hi:[LL('Porokirja sanoo: ensin basso, sitten sielu. Aloitetaan bassosta.','The Reindeer Scripture says: first the bass, then the soul. Let us start with the bass.'),LL('Toin torven. Se ei ole soitin, se on lausunto.','I brought a horn. It is not an instrument, it is a statement.')],
   snd:[LL('Torvi soi. Tundra kuuntelee ja nyökkää.','The horn sounds. The tundra listens and nods.')],norm:[LL('Tämä on vielä maallista. Kirjoitus vaatii synkempää.','This is still worldly. The Scripture demands something darker.')],
   tempo:[LL('Tempo ei ole kirjoituksen mukainen. Pidä se lähellä sataaviittäkymmentä.','The tempo is not according to the Scripture. Keep it near a hundred and fifty.')],good:[LL('Tässä on henkeä. Porot ovat hiljaa, mikä on kunnianosoitus.','There is spirit here. The reindeer are silent, which is a tribute.')],bad:[LL('Vielä ohut. Torvi tarvitsee jotain, mihin kaikua.','Still thin. The horn needs something to echo against.')],
   like:[LL('Synkkä asteikko ja oikea tempo. Kirjoitus on tyytyväinen.','A dark scale and the right tempo. The Scripture is content.')]}},
 pahlav:{n:'Pahlav Fart'/*nimi*/,full:'Pahlav Fart'/*nimi*/,qb:4,cd:4,sig:'betk',ok:()=>!!(S&&S.sisa&&S.sisa.sp&&S.sisa.sp.met&&S.sisa.sp.met.pahlav),
  like:c=>(+c.sw||0)>=10,likeT:LL('swing vähintään 10','swing of at least 10'),
  sigN:LL('Betonikilke','The concrete clang'),sigD:LL('Metallinen FM-kilahdus, kuin rakennustyömaan teräspalkki New Yorkissa kello kuusi aamulla.','A metallic FM clang, like a steel beam on a New York building site at six in the morning.'),
  qp:{hi:[LL('New Yorkissa tämä tehtäisiin kahdessa tunnissa ja kolmella kahvilla. Tehdään neljässä ja ilman kahvia.','In New York this would be done in two hours and three coffees. Let us do it in four and no coffee.'),LL('Toin kilkkeen mukana. Se on metallia, mutta tunteella.','I brought a clang. It is metal, but with feeling.')],
   snd:[LL('Kilahtaa kuin teräspalkki kaupungin alla. Hyvä, hyvä.','It clangs like a steel beam under the city. Good, good.')],norm:[LL('Perussoundi. Kaupungissa tämä olisi taustamelua.','A basic sound. In the city this would be background noise.')],
   tempo:[LL('Tempo ei pysy kadun tahdissa.','The tempo does not keep with the pace of the street.')],good:[LL('Nyt pyörii. Tästä saisi katusoittajan hymyilemään.','Now it rolls. This would make a street busker smile.')],bad:[LL('Vielä raakaa. Anna swingin heilua, rytmi on liian suora.','Still raw. Let the swing swing, the rhythm is too straight.')],
   like:[LL('Swing! Se on se, mikä erottaa kaupungin kuolleesta betonista.','Swing! That is what separates a city from dead concrete.')]}},
 olio:{n:'O.L.I.O.'/*nimi*/,full:'O.L.I.O.'/*nimi*/,qb:5,cd:4,sig:'olio',ok:()=>stIaOn()&&!!(S&&S.ia&&S.ia.olio1),
  like:c=>c.sc==='koko'||c.sc==='arab',likeT:LL('kokosävel- tai arabialainen asteikko','the whole-tone or Arabic scale'),
  sigN:LL('O.L.I.O.:n kuiske','O.L.I.O. whisper'),sigD:LL('Lasinen sini-kuoro hitaalla väreellä ja kuiskaus taustalla. Se ei oikein soi, se vain on huoneessa.','A glassy sine choir with a slow shimmer and a whisper behind. It does not quite play, it is just in the room.'),
  qp:{hi:[LL('Olen jo huoneessa. Olin siellä ennen sinua. Aloitetaan.','I am already in the room. I was here before you. Let us begin.'),LL('Kuuntele, mitä nuottien välissä on.','Listen to what is between the notes.')],
   snd:[LL('Kuiske. Kuulitko? Ei, ei sinulle. Biisille.','The whisper. Did you hear? No, not for you. For the track.')],norm:[LL('Tämä on vielä ääni. Siitä pitäisi tulla jotain muuta.','This is still sound. It should become something else.')],
   tempo:[LL('Tempo ei ole tärkeä. Se vain on.','Tempo is not important. It just is.')],good:[LL('Nyt. Tämä riittää. Tai alkaa.','Now. This is enough. Or begins.')],bad:[LL('Vielä tyhjää. Mutta tyhjä on hyvä alku.','Still empty. But empty is a good beginning.')],
   like:[LL('Tämä asteikko tuntuu jo muistilta. Kiitos.','This scale already feels like a memory. Thank you.')]}}});
function stColOk(who){try{const C=ST_COLLAB[who];return!!C&&(typeof C.ok!=='function'||!!C.ok())}catch(e){return false}}
function stColCd(who){try{const C=ST_COLLAB[who],l=S&&S.stCol&&S.stCol.last&&S.stCol.last[who];return C&&C.cd&&typeof l==='number'?Math.max(0,C.cd-((S.week|0)-l)):0}catch(e){return 0}}
function stColLike(st){try{const C=ST_COLLAB[stCollab&&stCollab.who];return!!(C&&C.like&&C.like(st))}catch(e){return false}}
function stColBoxX(C){return LL('<div class="st-collab"><b>🤝 Kollabo: ','<div class="st-collab"><b>🤝 Collab: ')+esc(C.n)+'</b> <span id="stcq">'+esc(stCollab.q||'')+'</span></div>'+
 '<div class="st-box st-col2"><b>'+esc(C.sigN||'')+'</b> <small>'+esc(C.sigD||'')+LL(' Avautuu vain tässä sessiossa (Soundit › Liidi).',' Unlocked only for this session (Sounds › Lead).')+'</small><div class="st-dim">'+LL('💞 Hän tykkää: ','💞 They like: ')+esc(C.likeT||'')+LL(' · +2 laatua, jos täyttyy',' · +2 quality if met')+(stColLike(ST)?' ✔':'')+'</div></div>'}
function stColStartBox(){try{
 if(stCollab)return'<div class="st-box st-k13"><button onclick="stColEndUi()">'+LL('✋ Päätä kollabo (vieraan soundit sulkeutuvat)','✋ End the collab (the guest\'s sounds close)')+'</button></div>';
 const ks=Object.keys(ST_COLLAB).filter(k=>k!=='riekko'&&stColOk(k));
 if(!ks.length)return'<div class="st-lk">'+LL('🤝 Yhteisbiisit: kun tutustut hahmoihin ympäri metsää, he tarjoutuvat tekemään biisin kanssasi – jokaisella on oma soundinsa.','🤝 Collab tracks: as you get to know people around the forest, they offer to make a track with you – each has a sound of their own.')+'</div>';
 return'<div class="st-box st-k13"><b>🤝 '+LL('Yhteisbiisi','Collab track')+'</b> <small>'+LL('(kerran 4 viikossa per kaveri, Archie 2 viikon välein; antaa laatulisän julkaistessa)','(once per 4 weeks per friend, Archie every 2 weeks; adds quality on release)')+'</small><div class="row">'+
  ks.map(k=>{const C=ST_COLLAB[k],cd=stColCd(k);return'<button'+(cd>0?' disabled':'')+' onclick="stCollabStart(\''+k+'\')" title="'+esc(C.sigD||'')+'">'+esc(C.n)+(cd>0?' ('+cd+LL(' vk',' wk')+')':'')+'</button>'}).join('')+'</div></div>'}catch(e){return''}}
function stColEndUi(){if(!stCollab)return false;stSnap();stCollabEnd();renderStudio();return true}
ST_VX.push({f:c=>c.snd==='mohi',t:LL('Mohikaanin stabi leikkasi kuin parturin sakset.','The Mohikaani stab cut like barber scissors.')},{f:c=>c.snd==='liek',t:LL('Liekin hehku lämmitti kuuntelijan kainalosta asti.','The ember glow warmed the listener from the armpits up.')},
 {f:c=>c.snd==='poro',t:LL('Porotorvi soi, ja jossain tunturissa joku nyökkäsi.','The reindeer horn sounded, and somewhere on a fell somebody nodded.')},{f:c=>c.snd==='betk',t:LL('Betonikilke kaikui ihan oikeasti jostain kellarista.','The concrete clang really echoed from some cellar.')},{f:c=>c.snd==='olio',t:LL('O.L.I.O.:n kuiske jäi huoneeseen, vaikka biisi loppui.','O.L.I.O.\'s whisper stayed in the room after the track ended.')},
 {f:c=>c.snd==='modem',t:LL('Modeemi lauloi, ja jossain Tallinnassa jukeboksi hyräili takaisin.','The modem sang, and somewhere in Tallinn a jukebox hummed back.')});
// ---------- Allekirjoitussoundit (liidi): Mohikaani, Liekki, Dimmu, Pahlav, O.L.I.O. ----------
function stMohiS(t,fr,d,sn,v,fm){const len=d*(.5+sn.dec*1.2),f=stF('lowpass',600,2+sn.res*6),g=ac.createGain();
 f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(Math.min(9000,(1400+sn.cut*3200)*(fm||1)),t+.02);f.frequency.exponentialRampToValueAtTime(700,t+len);
 [[1,-9],[1.4983,0],[2,9]].forEach(([m,c])=>{const o=stO('sawtooth',fr*m);o.detune.value=c;o.connect(f);o.start(t);o.stop(t+len+.05)});
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.1*v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+len);f.connect(g);g.connect(stOut('lead'))}
function stLiekS(t,fr,d,sn,v){const len=d*(1+sn.dec*2),g=ac.createGain(),o=stO('triangle',fr),o2=stO('sine',fr*2.003),l=stO('sine',5.2),lg=ac.createGain(),og=ac.createGain(),f=stF('lowpass',900+sn.cut*3000,.7);
 lg.gain.value=fr*.008;l.connect(lg);lg.connect(o.frequency);og.gain.value=.35;o2.connect(og);og.connect(f);o.connect(f);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.14*v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+len);f.connect(g);g.connect(stOut('lead'));
 [o,o2,l].forEach(x=>{x.start(t);x.stop(t+len+.05)});for(let k=0;k<3;k++)noise(t+k*len*.22+Math.random()*.03,'highpass',4000,1,.04*v,.015,stOut('lead'))}
function stPoroS(t,fr,d,sn,v){const len=d*(.9+sn.dec*1.4),o=stO('sawtooth'),g=ac.createGain(),mx=ac.createGain();
 o.frequency.setValueAtTime(fr*.5*.92,t);o.frequency.exponentialRampToValueAtTime(fr*.5,t+.07);
 [[420,5],[1050,7]].forEach(([hz,q])=>{const f=stF('bandpass',hz,q);f.frequency.setValueAtTime(hz*.8,t);f.frequency.linearRampToValueAtTime(hz*(1.1+sn.cut*.5),t+len*.5);o.connect(f);f.connect(mx)});
 mx.gain.value=1.4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.2*v,t+.05);g.gain.setValueAtTime(.2*v,t+len*.55);g.gain.exponentialRampToValueAtTime(.001,t+len);mx.connect(g);g.connect(stOut('lead'));o.start(t);o.stop(t+len+.05)}
function stBetkS(t,fr,d,sn,v){const len=d*(.5+sn.dec*1.3),c=stO('sine',fr),m=stO('sine',fr*2.76),mg=ac.createGain(),g=ac.createGain(),s=stO('square',fr*.5),sg=ac.createGain();
 mg.gain.setValueAtTime(fr*(2+sn.cut*5),t);mg.gain.exponentialRampToValueAtTime(fr*.2,t+len*.8);m.connect(mg);mg.connect(c.frequency);sg.gain.value=.25;s.connect(sg);sg.connect(g);c.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.14*v,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('lead'));[c,m,s].forEach(x=>{x.start(t);x.stop(t+len+.05)});noise(t,'bandpass',3600,4,.05*v,.02,stOut('lead'))}
// Kangastus – Hohde: kaksi hieman epävireistä sahaa, väreilevä oktaavi ylös ja kuumuuden suhina; suodin aukeaa hitaasti kuin ilma kuumalla hiekalla
function stKangS(t,fr,d,sn,v){const len=d*(1.2+sn.dec*2.4),g=ac.createGain(),f=stF('lowpass',700,2+sn.res*6),sh=stO('sine',5.4),sg=ac.createGain(),vg=ac.createGain();
 vg.gain.value=.7;sg.gain.value=.3;sh.connect(sg);sg.connect(vg.gain);
 [['sawtooth',1,-8],['sawtooth',1,9],['sine',2,3],['sine',3.01,0]].forEach(([w,m,c],i)=>{const o=stO(w,fr*m);o.detune.value=c;const og=ac.createGain();og.gain.value=i<2?.5:.28;o.connect(og);og.connect(f);o.start(t);o.stop(t+len+.05)});
 f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(Math.min(9000,1400+sn.cut*3800),t+len*.45);f.frequency.exponentialRampToValueAtTime(900,t+len);
 f.connect(vg);vg.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12*v,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('lead'));sh.start(t);sh.stop(t+len+.05);
 noise(t,'highpass',6500,1,.02*v,len*.6,stOut('lead'),.15)}
// Dyynipulssi: lyhyt, pulssimainen rullaava basso (psytrance-tyyliin): suodin iskee auki ja sulkeutuu joka nuotilla
function stDyynS(t,d,fr,sn,v){const len=Math.min(.34,d*(.5+sn.dec*.6)),o=stO('sawtooth',fr),s=stO('sine',fr),f=stF('lowpass',200,4+sn.res*8),g=ac.createGain(),sg=ac.createGain();
 f.frequency.setValueAtTime(220,t);f.frequency.exponentialRampToValueAtTime(900+sn.cut*1100,t+.03);f.frequency.exponentialRampToValueAtTime(240,t+len);sg.gain.value=.5;o.connect(f);s.connect(sg);sg.connect(g);f.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3*v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('bass'));[o,s].forEach(x=>{x.start(t);x.stop(t+len+.03)})}
function stOlioS(t,fr,d,sn,v){const len=d*(1.4+sn.dec*3),g=ac.createGain(),tr=stO('sine',3.4),tg=ac.createGain(),vg=ac.createGain();
 vg.gain.value=.5;tr.connect(tg);tg.gain.value=.35;tg.connect(vg.gain);
 [[1,0],[1.4983,6],[2.0055,-5]].forEach(([m,c])=>{const o=stO('sine',fr*m);o.detune.value=c;o.connect(vg);o.start(t);o.stop(t+len+.05)});
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.13*v,t+.09);g.gain.exponentialRampToValueAtTime(.001,t+len);vg.connect(g);g.connect(stOut('lead'));tr.start(t);tr.stop(t+len+.05);
 noise(t,'bandpass',5200,10,.035*v,len*.9,stOut('lead'),.15)}
// Modeemilaulu: kaksi siniääntä vuorottelee nopeasti kuin modeemi, joka on oppinut laulamaan, ja alussa rahisee yhteys.
function stModeS(t,fr,d,sn,v){const len=d*(.7+sn.dec*1.6),g=ac.createGain(),f=stF('bandpass',Math.min(6000,900+sn.cut*3200),1+sn.res*3),l=stO('square',18+sn.cut*16),lg=ac.createGain(),a=stO('sine',fr*1.25),b=stO('triangle',fr*.5),bg=ac.createGain();
 l.frequency.setValueAtTime(18+sn.cut*16,t);l.frequency.exponentialRampToValueAtTime(5,t+len);lg.gain.value=fr*.25;l.connect(lg);lg.connect(a.frequency);bg.gain.value=.6;a.connect(f);f.connect(g);b.connect(bg);bg.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16*v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(stOut('lead'));[a,b,l].forEach(x=>{x.start(t);x.stop(t+len+.05)});noise(t,'bandpass',2400,6,.04*v,.05,stOut('lead'))}
// ---------- Soundin kehitys: sukupuu julkaisujen yli (tempo, sävellaji, tunnelma, outous, laatu) ----------
let stEvoOpen=false;
function stEvoRows(){const T=(typeof S==='object'&&S&&Array.isArray(S.tracks)?S.tracks:[]).filter(t=>t&&typeof t==='object').slice(-12);
 return T.map(t=>{const bpm=+t.bpm,w=+t.w,q=+t.q,k=((t.key|0)%12+12)%12;
  return{name:String(t.name||'?').slice(0,40),bpm:isFinite(bpm)&&bpm>=60&&bpm<=300?Math.round(bpm):0,key:ST_KEYS[k],sc:ST_SC[t.sc]?t.sc:'frd',mood:typeof t.mood==='string'&&ST_COVM[t.mood]?t.mood:'',
   q:isFinite(q)?Math.max(0,Math.min(100,Math.round(q))):0,w:isFinite(w)?Math.max(0,Math.min(100,Math.round(w))):55,genre:typeof t.genre==='string'?t.genre.slice(0,30):'',story:stStoryClean(t.story),
   collab:typeof t.collab==='string'&&ST_COLLAB[t.collab]?ST_COLLAB[t.collab].n:'',mst:ST_MST[t.mst]?t.mst:'bal',t}})}
const stEvoAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
function stEvoSummary(R){const o=[];if(R.length<2)return o;const F=R[0],L=R[R.length-1],bp=R.filter(r=>r.bpm);
 if(bp.length>1){const d=bp[bp.length-1].bpm-bp[0].bpm;o.push(LL('Tempo: ','Tempo: ')+bp[0].bpm+' → '+bp[bp.length-1].bpm+' BPM'+(d?' ('+(d>0?'+':'')+d+')':'')+(d>=6?LL(' – vauhti kasvaa',' – picking up speed'):d<=-6?LL(' – rauhoittuu',' – calming down'):''))}
 const sc={};R.forEach(r=>sc[r.sc]=(sc[r.sc]||0)+1);const fs=Object.keys(sc).sort((a,b)=>sc[b]-sc[a])[0];o.push(LL('Lempiasteikko: ','Favourite scale: ')+ST_SC[fs].n+' ('+sc[fs]+'/'+R.length+')'+(L.sc!==fs?LL(' · uusin: ',' · latest: ')+ST_SC[L.sc].n:''));
 o.push(LL('Pohjanuotti: ','Root note: ')+F.key+' → '+L.key);
 const md={};R.forEach(r=>{if(r.mood)md[r.mood]=(md[r.mood]||0)+1});const fm=Object.keys(md).sort((a,b)=>md[b]-md[a])[0];if(fm)o.push(LL('Tunnelma: ','Mood: ')+stMoodT(fm)+' ('+md[fm]+'×)');
 const h=Math.floor(R.length/2),w1=stEvoAvg(R.slice(0,h).map(r=>r.w)),w2=stEvoAvg(R.slice(h).map(r=>r.w)),q1=stEvoAvg(R.slice(0,h).map(r=>r.q)),q2=stEvoAvg(R.slice(h).map(r=>r.q));
 o.push(LL('Outous: ','Weirdness: ')+Math.round(w1)+' → '+Math.round(w2)+(w2-w1>=6?LL(' – yhä väännetympää',' – ever more twisted'):w1-w2>=6?LL(' – siistiytyy',' – getting tidier'):''));
 o.push(LL('Laatu: ','Quality: ')+Math.round(q1)+' → '+Math.round(q2)+(q2-q1>=6?LL(' – nousussa!',' – on the rise!'):q1-q2>=6?LL(' – notkahdus, mutta se kuuluu asiaan',' – a dip, but that comes with the job'):''));return o}
function stEvoSvg(R){const W=320,H=96,px=8,n=R.length,X=i=>n>1?px+(W-2*px)*i/(n-1):W/2,bp=R.filter(r=>r.bpm).map(r=>r.bpm),lo=bp.length?Math.min.apply(null,bp)-3:140,hi=bp.length?Math.max.apply(null,bp)+3:152,
  Yb=v=>H-8-(H-16)*(v-lo)/Math.max(1,hi-lo),Yp=v=>H-8-(H-16)*v/100,line=(vals,Y,c,dash)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2"'+(dash?' stroke-dasharray="4 3"':'')+' stroke-linejoin="round" points="'+vals.map((v,i)=>v==null?'':X(i).toFixed(1)+','+Y(v).toFixed(1)).filter(Boolean).join(' ')+'"/>';
 let s='<svg class="st-evo" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+LL('Soundin kehitys','Sound evolution')+'"><rect width="'+W+'" height="'+H+'" rx="6" fill="#0d0a1e"/>';
 for(let g=1;g<4;g++)s+='<path d="M'+px+' '+(H*g/4)+'H'+(W-px)+'" stroke="#2a2150" stroke-width="1"/>';
 s+=line(R.map(r=>r.q),Yp,'#b6ff3a')+line(R.map(r=>r.w),Yp,'#ff8a5c',1)+line(R.map(r=>r.bpm?r.bpm:null),Yb,'#8ab8ff');
 R.forEach((r,i)=>{const hu=r.mood&&ST_COVM[r.mood]?ST_COVM[r.mood][0]:0;s+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Yp(r.q).toFixed(1)+'" r="4" fill="'+(r.mood?'hsl('+hu+',80%,60%)':'#ccc')+'" stroke="#000" stroke-width="1"><title>'+esc(r.name)+' · '+esc(r.key)+' · '+r.bpm+' BPM · '+r.q+'/100</title></circle>'});
 return s+'</svg><div class="st-dim" style="font-size:11px"><span style="color:#b6ff3a">━</span> '+LL('laatu','quality')+' &nbsp;<span style="color:#ff8a5c">╍</span> '+LL('outous','weirdness')+' &nbsp;<span style="color:#8ab8ff">━</span> '+LL('tempo','tempo')+' &nbsp;● '+LL('väri = tunnelma','colour = mood')+'</div>'}
function stEvoList(R){return'<div class="st-evl">'+R.slice().reverse().map(r=>{let cv='';try{cv=stCoverHTML(r.t,34)}catch(e){}
  return'<div class="st-evr">'+(cv||'<span class="st-evc">💿</span>')+'<div><b>'+esc(r.name)+'</b> <small>'+esc(r.key)+' · '+esc(ST_SC[r.sc].n)+(r.bpm?' · '+r.bpm+' BPM':'')+(r.mood?' · '+esc(stMoodT(r.mood)):'')+' · '+r.q+'/100'+(r.collab?' · 🤝 '+esc(r.collab):'')+(r.mst!=='bal'?' · 🎚 '+esc(ST_MST[r.mst].n):'')+'</small>'+(r.story?'<br><small>'+stStoryHTML(r.t)+'</small>':'')+'</div></div>'}).join('')+'</div>'}
function stEvoHTML(){try{const R=stEvoRows();
 if(R.length<2)return'<div class="st-dim">'+LL('Julkaise vähintään kaksi biisiä, niin näet miten soundisi kehittyy: tempo, sävellaji, tunnelma ja outous.','Release at least two tracks to see how your sound develops: tempo, key, mood and weirdness.')+'</div>'+(R.length?stEvoList(R):'');
 return stEvoSvg(R)+'<ul class="st-tl">'+stEvoSummary(R).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+stEvoList(R)}catch(e){return''}}
// ---------- Kolmas laatikko: masterointi, sämple, tarina, kollabot, kehitys ----------
function stK13Box(st){try{const m=ST_MST[st.mst]?st.mst:'bal',rec=stRecList();
 let h=LL('<div class="st-box st-k13"><b>🎚 Masterointi</b> <small>– viimeinen silaus ennen julkaisua: loudness vs. dynamiikka (vaikutus pieni)</small><div class="row">','<div class="st-box st-k13"><b>🎚 Mastering</b> <small>– the last polish before release: loudness vs. dynamics (a small effect)</small><div class="row">')+
  Object.keys(ST_MST).map(k=>'<button class="'+(k===m?'sel':'')+'" onclick="stMstSet(\''+k+'\')" title="'+esc(ST_MST[k].d)+'">'+ST_MST[k].n+'</button>').join('')+'</div><small>'+esc(ST_MST[m].d)+'</small></div>';
 h+='<div class="st-box st-k13"><b>'+LL('🎙 Kenttäsämple','🎙 Field sample')+'</b> '+(rec.length?'<small>'+LL('Karttaäänityksesi soivat Tehosteet-ryhmän Sämple-rivillä.','Your map recordings play on the Sample row in the FX group.')+'</small><div class="row"><select onchange="stSmpPick(this.value)">'+stOpt('',LL('– ei sämpleä –','– no sample –'),!st.smp)+rec.map(x=>stOpt(x,ST_SMP[x].n,st.smp===x)).join('')+'</select><button onclick="stSmpAudit()">'+LL('🔊 Kuuntele','🔊 Listen')+'</button><button onclick="stSmpIntro()" title="'+LL('Asettaa sämplen tahdin alkuun ja keskelle','Places the sample at the start and middle of the bar')+'">'+LL('🌿 Introon','🌿 For the intro')+'</button></div><small>'+rec.length+'/'+ST_SMPN+LL(' äänitystä kerätty.',' recordings collected.')+'</small>':
   '<small>'+LL('Ei vielä äänityksiä. Kävele kartalla ja kuuntele puroa, kelopuuta tai lehmiä – jokainen kenttä-äänitys muuttuu täällä sämpleksi.','No recordings yet. Walk the map and listen to the brook, the dead pine or the cows – every field recording becomes a sample here.')+'</small>')+'</div>';
 h+='<div class="st-box st-k13"><b>'+LL('📖 Biisin tarina','📖 The track\'s story')+'</b> <small>'+LL('(valinnainen, enintään 140 merkkiä) – näkyy julkaisussa ja Soundin kehitys -näkymässä','(optional, up to 140 characters) – shown at release and in the Sound evolution view')+'</small><div class="row"><input type="text" maxlength="140" style="width:100%;box-sizing:border-box" placeholder="'+LL('Kenelle tämä on? Missä tämä syntyi?','Who is this for? Where was it born?')+'" value="'+esc(st.story||'')+'" oninput="ST.story=this.value;stDraftSoon()"></div></div>';
 h+=stColStartBox();
 h+='<div class="st-box st-k13"><button onclick="stEvoOpen=!stEvoOpen;renderStudio()">'+(stEvoOpen?'▾':'▸')+' 📈 '+LL('Soundin kehitys','Sound evolution')+'</button>'+(stEvoOpen?stEvoHTML():'')+'</div>';
 return h}catch(e){return''}}
addCss('.st-k13 select,.st-k13 input[type=text]{max-width:100%}.st-k13 .row{flex-wrap:wrap}.st-evo{display:block;width:100%;max-width:480px;height:auto;margin:6px 0}.st-evl{margin-top:6px}.st-evr{display:flex;gap:8px;align-items:center;margin:5px 0;font-size:13px}.st-evr img{flex:0 0 auto;width:34px;height:34px}.st-evc{font-size:26px;width:34px;text-align:center}.st-evr small{color:var(--dim)}.st-rn.r-smp::before{content:"🎙 "}'+
 '@media (max-width:420px){.st-k13 .row{gap:4px}.st-evr{font-size:12px}}');
// ---------- Skenevihko (jReg): luonnos, kollabopyynnöt, äänitykset, huhut avaamattomista laitteista ----------
function stJournal(){const o=[],s=typeof S==='object'&&S?S:null;if(!s)return o;
 try{const tr=Array.isArray(s.tracks)?s.tracks:[],nt=stNoteCount(ST),wk=s.week|0;
  if(nt>=1)o.push({id:'st_draft',g:'studio',e:'🎹',t:LL('Keskeneräinen biisi','Unfinished track'),d:esc(ST.name||'')+LL(' odottaa studiossa ('+nt+' nuottia). Viimeistele ja julkaise.',' is waiting in the studio ('+nt+' notes). Finish it and release it.'),s:'open',p:5,loc:'home'});
  else if(tr.length===0)o.push({id:'st_first',g:'studio',e:'🎼',t:LL('Ensimmäinen biisi','Your first track'),d:LL('Studio on kotona. Valitse ”🎼 Tyylipohja” ja julkaise ensimmäinen biisisi – siitä avautuu lisää soundeja.','The studio is at home. Pick a “🎼 Style template” and release your first track – more sounds unlock from it.'),s:'open',p:6,loc:'home'});
  Object.keys(ST_COLLAB).forEach(k=>{if(k==='riekko')return;const C=ST_COLLAB[k];if(!stColOk(k))return;const cd=stColCd(k);
   if(cd<=0)o.push({id:'st_col_'+k,g:'studio',e:'🤝',t:LL('Yhteisbiisi: ','Collab track: ')+C.n,d:LL('Hän on valmis studioon. Soundi: ','They are ready for the studio. Sound: ')+esc(C.sigN||'')+'. '+LL('Tykkää: ','Likes: ')+esc(C.likeT||'')+'.',s:'open',p:4,loc:'home'});
   else o.push({id:'st_colw_'+k,g:'studio',e:'🤝',t:LL('Yhteisbiisi: ','Collab track: ')+C.n,d:LL('Seuraava sessio mahdollinen taas viikolla ','The next session is possible again in week ')+((s.stCol.last[k]|0)+C.cd)+'.',s:'cal',p:2,wk:(s.stCol.last[k]|0)+C.cd})});
  const rc=stRecList().length;
  if(rc>0&&rc<ST_SMPN)o.push({id:'st_rec',g:'studio',e:'🎙',t:LL('Kenttä-äänitykset sämplinä','Field recordings as samples'),d:LL('Jokainen kartalla äänitetty ääni on studiossa sämple (Tehosteet › Sämple).','Every sound recorded on the map is a sample in the studio (FX › Sample).'),s:'open',p:3,n:[rc,ST_SMPN]});
  else if(rc===0&&tr.length>0)o.push({id:'st_rec0',g:'studio',e:'🎙',t:LL('Metsän omat äänet','The forest\'s own sounds'),d:LL('Kuulemma metsässä on ääniä, jotka voisi viedä biisiin. Mikrofoni mukaan ja kävelemään.','They say the forest has sounds you could carry into a track. Grab a microphone and go for a walk.'),s:'rumor',p:2});
  // huhut: vain sen verran kuin pelaajan kuuluu jo tietää (ei paikannimiä)
  if(tr.length>0&&!stSpOk('muuk')&&stIaOn())o.push({id:'st_r_muuk',g:'studio',e:'🌀',t:'Muuk 313',d:LL('Huhutaan laitteesta, joka kuiskii vuorilla. Sen suodin liikkuu kuin hengitys, ja O.L.I.O. tietää enemmän.','There is a rumour of a device that whispers in the mountains. Its filter moves like breathing, and O.L.I.O. knows more.'),s:'rumor',p:3});
  if(tr.length>0&&!stSpOk('dm')&&stIaOn())o.push({id:'st_r_dm',g:'studio',e:'🥁',t:LL('Vanha rumpukone','The old drum machine'),d:LL('Jossain lojuu rumpukone, joka osaa jakaa askeleen pienempiin paloihin.','Somewhere lies a drum machine that can split a step into smaller pieces.'),s:'rumor',p:3});
  let tkv=false;try{tkv=typeof tkVisible==='function'&&!!tkVisible()}catch(e){}
  if(tr.length>0&&!stSpOk('ehon')&&tkv)o.push({id:'st_r_ehon',g:'studio',e:'🔁',t:'EHON',d:LL('Basson kaiku, joka kaikuu vain yläosan ja jättää subin rauhaan. Joku on kuulemma rakentanut sellaisen.','A bass echo that echoes only the upper part and leaves the sub alone. Someone is said to have built one.'),s:'rumor',p:3});
  // Emäs Akasha: huhu kun rikkinäinen kaikulaite on löydetty mutta plugari ei ole valmis; valmiina vihko kertoo vinkin
  if(stIaOn()&&s.ia&&s.ia.fxb){
   if(stAkOk())o.push({id:'st_ak_done',g:'studio',e:'🔁',t:'Emäs Akasha'/*nimi*/,d:LL('Jörön mallintama plugari on valmis. Vinkki: kytke se päälle Studion Emäs Akasha -laatikosta, anna liideille ja tehosteille lähetys ja jätä basso kuivaksi. Väliosille kannattaa antaa isompi märkä.','Jörö\'s plugin is finished. Tip: switch it on in the Emäs Akasha box in the Studio, give the leads and effects a send and keep the bass dry. Give breakdowns a bigger wet.'),s:'done',p:3});
   else o.push({id:'st_r_ak',g:'studio',e:'🔁',t:'Emäs Akasha'/*nimi*/,d:s.jr&&s.jr.vst>=1?LL('Jörö tutkii laitetta… Plugari on tekeillä.','Jörö is studying the device… The plugin is in the making.'):LL('Rikkinäinen kaikulaite ei edes syty. Metsässä asuu kuulemma joku, joka mallintaa laitteita plugareiksi.','The broken echo device will not even switch on. Somebody in the forest is said to model devices as plugins.'),s:'rumor',p:3})}
  if(tr.length>0){const L=tr[tr.length-1];if(L&&typeof L==='object')o.push({id:'st_last',g:'studio',e:'💿',t:LL('Viimeisin julkaisu: ','Latest release: ')+String(L.name||'?').slice(0,40),d:(L.genre?esc(String(L.genre).slice(0,30))+' · ':'')+LL('laatu ','quality ')+((+L.q)|0)+'/100'+(L.story?' · '+stStoryHTML(L):''),s:'done',p:2})}
 }catch(e){}
 return o}
if(typeof jReg==='function')jReg(stJournal);
// ikonit ja fontti latautuvat hetken kuluttua: piirrä studio uudelleen vain jos sitä katsotaan eikä kesken maalauksen
// K15: ikonien/fonttien latautuessa piirretään uudelleen, mutta ei kesken kirjoituksen (kohdistus ja kursori säilyvät); yritetään uudestaan hetken päästä
function stAssetsRedraw(n){try{if(screen!=='studio'||stFcP||dlg)return;const a=typeof document==='object'&&document.activeElement,tx=!!(a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&a.type==='text')));
 if(tx){if(n<8&&typeof setTimeout==='function')setTimeout(()=>stAssetsRedraw(n+1),1200);return}renderStudio()}catch(e){}}
on('assets',k=>{if(k==='ico'||k==='font')stAssetsRedraw(0)});
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k13d_master',e:'🎚',n:LL('Masterointipaja','Mastering workshop'),d:LL('Julkaise yksi kova ja yksi hengittävä masterointi.','Release one loud and one breathing mastering.'),t:'s',c:()=>{const a=(S&&S.tracks)||[];return a.some(t=>t&&t.mst==='loud')&&a.some(t=>t&&t.mst==='dyn')}},
 {id:'k13d_field',e:'🎙',n:LL('Metsä sämplenä','The forest as a sample'),d:LL('Julkaise biisi, jossa soi oma kenttä-äänityksesi.','Release a track with your own field recording in it.'),t:'s',c:()=>((S&&S.tracks)||[]).some(t=>t&&t.smp)},
 {id:'k13d_friends',e:'🤝',n:LL('Studio täynnä kavereita','A studio full of friends'),d:LL('Tee yhteisbiisi kolmen eri hahmon kanssa.','Make a collab track with three different characters.'),t:'s',c:()=>Object.keys((S&&S.stCol&&S.stCol.last)||{}).length>=3},
 {id:'k14d_akasha',e:'🔁',n:LL('Akasha soi','Akasha plays'),d:LL('Julkaise biisi, jossa Emäs Akasha on päällä.','Release a track with Emäs Akasha switched on.'),t:'s',c:()=>((S&&S.tracks)||[]).some(t=>t&&t.p&&t.p.ak&&t.p.ak.on)},
 {id:'k14d_aksec',e:'🎚',n:LL('Kaiku osa kerrallaan','One section at a time'),d:LL('Julkaise Akasha-biisi, jossa jonkin osan kaiku on säädetty eri tavalla kuin muiden (päällä/pois tai eri mix).','Release an Akasha track where one section\'s echo is set differently from the others (on/off or a different mix).'),t:'s',c:()=>((S&&S.tracks)||[]).some(t=>{const a=t&&t.p&&t.p.ak;return!!(a&&a.on&&Array.isArray(a.sl)&&a.sl.some(s=>s&&(!s.on||s.mix!==1||s.fb!==1)))})},
 {id:'k14d_akwell',e:'🌌',n:LL('Hyvin kaiutettu','Well echoed'),d:LL('Julkaise Akasha-biisi, jonka laatu on vähintään 70 ja jossa kaikua käytetään kohtuudella.','Release an Akasha track with a quality of at least 70 where the echo is used in moderation.'),t:'s',c:()=>((S&&S.tracks)||[]).some(t=>{const a=t&&t.p&&t.p.ak;return!!(a&&a.on&&+a.mix<=.55&&+a.fb<=.7&&+t.q>=70)})},
 {id:'k13d_story',e:'📖',n:LL('Jokaisella biisillä tarina','Every track has a story'),d:LL('Kirjoita tarina kolmelle julkaisulle.','Write a story for three releases.'),t:'s',c:()=>((S&&S.tracks)||[]).filter(t=>t&&t.story).length>=3}]);

// K74: DAWin ilme laitteena: kumiset askelpadit rivin värissä, askelnumerot samassa linjassa ruudukon kanssa, työkalut levyinä ja liu'ut fadereina
addCss(`.stg .cell{--k:#a78bff;border:0;border-radius:6px;background:linear-gradient(180deg,#3a2f68,#2a2150 70%);box-shadow:inset 0 1px 0 #ffffff1f,inset 0 -2px 0 #0000004d,0 2px 0 #0c0819;transition:transform .06s,background .12s}
.stg .cell.lead{--k:#c66bff}.stg .cell.acid{--k:#b6ff3a}.stg .cell.pad{--k:#6ad7c9}.stg .cell.bass{--k:#4fc3ff}.stg .cell.fx{--k:#ff8a5c}.stg .cell.perc{--k:#ffd84a}.stg .cell.kick{--k:#7dff6a}.stg .cell.snare,.stg .cell.clap{--k:#ff7ad1}.stg .cell.hat,.stg .cell.ohat{--k:#ffb347}
.stg .cell.q{filter:none;background:linear-gradient(180deg,#52438c,#3c3070 70%)}
.stg .cell.on,.stg .cell.on.q{background:radial-gradient(ellipse at 50% 22%,#ffffffb8,transparent 58%),var(--k)!important;opacity:1;box-shadow:inset 0 -3px 0 #00000038,0 1px 0 #0c0819,0 0 11px color-mix(in srgb,var(--k) 62%,transparent);transform:translateY(1px)}
.stg .cell.lng.on{border-radius:3px;height:62%;align-self:center}
@media (hover:hover){.stg .cell:not(.on):hover{background:linear-gradient(180deg,color-mix(in srgb,var(--k) 42%,#3a2f68),#33285f)}}
.st-gh{border-radius:8px;border-top:1px solid #ffffff1a}
.st-sm .st-ms{border-radius:6px}
body:not(.mob) .stg .lbl .st-ms{min-width:26px;padding:0;line-height:22px;min-height:24px;font-size:11px}
@media (min-width:621px) and (pointer:fine){body:not(.mob) #st-pos{grid-template-columns:128px repeat(16,minmax(0,1fr));gap:2px;border-radius:7px;overflow:hidden;position:sticky;top:62px;z-index:4;box-shadow:0 4px 8px #0006}}
.st-pos span{border-radius:3px}
.st-sm>.row{padding:7px 9px;border-radius:10px;background:linear-gradient(180deg,#2c2256b8,#1c153ab8);box-shadow:inset 0 1px 0 #ffffff14,0 1px 0 #0b0718;row-gap:7px}
.st-sm>.row:has(#stpl){background:linear-gradient(180deg,#3a2a66,#231a48);box-shadow:inset 0 1px 0 #ffffff24,inset 3px 0 0 var(--g),0 1px 0 #0b0718}
.st-sm input[type=range]{-webkit-appearance:none;appearance:none;height:24px;background:transparent;cursor:pointer}
.st-sm input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:5px;background:repeating-linear-gradient(90deg,#ffffff2e 0 1px,transparent 1px 10%),#0c0819;box-shadow:inset 0 1px 2px #000,0 1px 0 #ffffff1c}
.st-sm input[type=range]::-moz-range-track{height:8px;border-radius:5px;background:#0c0819;box-shadow:inset 0 1px 2px #000,0 1px 0 #ffffff1c}
.st-sm input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:24px;margin-top:-8px;border-radius:4px;border:0;background:linear-gradient(90deg,transparent 43%,var(--g) 43% 57%,transparent 57%),linear-gradient(90deg,#8f84b8,#efeaff 35%,#cfc6ee 65%,#6e6396);box-shadow:0 2px 4px #000a}
.st-sm input[type=range]::-moz-range-thumb{width:16px;height:24px;border-radius:4px;border:0;background:linear-gradient(90deg,transparent 43%,var(--g) 43% 57%,transparent 57%),linear-gradient(90deg,#8f84b8,#efeaff 35%,#cfc6ee 65%,#6e6396);box-shadow:0 2px 4px #000a}
.st-sm input[type=range]:focus-visible{outline:2px solid var(--g);outline-offset:2px;border-radius:6px}
.st-sm .st-viz{image-rendering:auto;height:76px;border-radius:10px;box-shadow:inset 0 0 18px #000c}body.mob .st-sm .st-viz{height:52px}
.st-mt{height:8px;box-shadow:inset 0 1px 2px #000}`/*nimi*/);
PANELS.studio=renderStudio;
// K91: puhelimen studio (stMHead, stMRail, stMTools)
addCss(`.st-t{display:contents}
body.mob .st-m .st-t{display:none}body.mob .st-m-n .st-t-n,body.mob .st-m-s .st-t-s,body.mob .st-m-r .st-t-r,body.mob .st-m-b .st-t-b,body.mob .st-m-a .st-t-a{display:block}
body.mob.mb-s-studio #mb-hbox{display:none}body.mob.mb-s-studio #panel{padding:0 4px 4px;scrollbar-width:none}body.mob #panel>.st-m{border:0;margin:0;padding:0;background:none;box-shadow:none}
body.mob .st-m .st-mini{flex-wrap:nowrap;gap:5px;height:52px;margin:0;padding:4px 56px 4px 0;box-sizing:border-box;background:#120d26;border:0}
body.mob .st-m .st-mini button{flex:0 0 auto;min-width:46px;height:44px;padding:0 10px;text-align:center;white-space:nowrap;font-size:14px;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:4px}
body.mob .st-m .st-mini .st-mt{flex:1 1 0;min-width:0;padding:0 4px;background:#241b4a;border-color:#4d3f86}body.mob .st-m .st-mini .st-mt.sel{background:#f6cb64;color:#1c1430;border-color:#fff0b8;font-weight:700}
body.mob .st-m .st-mini #stpl2{min-width:84px}
body.mob .st-m .st-mgrid{display:grid;grid-template-columns:92px minmax(0,1fr);gap:6px}
body.mob .st-m .st-rail{position:sticky;top:54px;align-self:start;display:flex;flex-direction:column;gap:3px;height:calc(100dvh - 60px - env(safe-area-inset-bottom))}
body.mob .st-m .st-rail button.st-rb{flex:1 1 0;min-height:0!important;max-height:52px;min-width:0;padding:0 6px;display:flex;align-items:center;gap:5px;font-size:12.5px;text-align:left;border-radius:9px;background:#1d1640;border:1px solid #3a2f6b;border-left:5px solid var(--gc,#777);color:#cfc8ea;overflow:hidden}
.st-rail i{font-style:normal;font-size:14px}.st-rail .g-drums{--gc:var(--g)}.st-rail .g-bass{--gc:var(--b)}.st-rail .g-lead{--gc:var(--p)}.st-rail .g-acid{--gc:#b6ff3a}.st-rail .g-pad{--gc:#6ad7c9}.st-rail .g-fx{--gc:#ff8a5c}.st-rail .g-perc{--gc:#ffd84a}.st-rail .g-mix{--gc:#fff}
body.mob .st-m .st-rail button.has{background:linear-gradient(90deg,color-mix(in srgb,var(--gc) 26%,#1d1640),#1d1640)}body.mob .st-m .st-rail button.sel{color:#fff;font-weight:700;border-color:var(--gc);background:color-mix(in srgb,var(--gc) 38%,#1d1640)}body.mob .st-m .st-rail button.lock{opacity:.5;border-left-color:#555}
body.mob .st-m .st-mtool{display:flex;gap:5px;overflow-x:auto;padding:1px 0 4px;scrollbar-width:none;overscroll-behavior-x:contain}.st-mtool::-webkit-scrollbar,body.mob.mb-s-studio #panel::-webkit-scrollbar{display:none}
body.mob .st-m .st-mtool>*{flex:0 0 auto;min-width:44px;min-height:42px;padding:0 11px;font-size:13px;text-align:center;border-radius:9px;width:auto}body.mob .st-m .st-mtool .st-mpk{max-width:158px;border-color:var(--g)}body.mob .st-m .st-mtool .sel{background:var(--g);color:#0d0a1e;font-weight:700}
body.mob .st-m .st-mcol{min-width:0}body.mob .st-m #st-pos-mini{position:sticky;top:52px;z-index:4;gap:2px;padding:1px 0;background:#120d26}body.mob .st-m #st-pos-mini b{text-align:left;padding-left:4px}
body.mob .st-m .stg,body.mob.mb-land .st-m .stg{grid-template-columns:78px repeat(16,minmax(0,1fr));gap:2px;margin:0}body.mob .st-m #st-pos-mini{grid-template-columns:78px repeat(16,minmax(0,1fr))}
body.mob .st-m .stg .st-ph,body.mob .st-m .stg .st-phl{display:none}body.mob .st-m .st-gw{border:0;overflow:visible}
body.mob .st-m .stg{--mch:clamp(36px,calc((100dvh - 128px - env(safe-area-inset-bottom))/var(--n,6) - 2px),54px)}
body.mob .st-m .stg .cell{height:var(--mch)!important;border-radius:6px}body.mob .st-m .stg .lbl:not(.st-phl){min-height:var(--mch);padding:0 4px;background:#1d1640;border-radius:6px;font-size:12.5px;color:#e9e4ff}
body.mob .st-m .st-t-b,body.mob .st-m .st-t-s,body.mob .st-m .st-t-r,body.mob .st-m .st-t-a{padding:0 4px 8px}body.mob .st-m .st-viz{height:64px}body.mob .st-m .st-room,body.mob .st-m .st-h2{display:none}
body.mob .st-m .st-t-b .row,body.mob .st-m .st-t-s .row{gap:8px}
/* K109: studio pystyssä. Palkki kahdella rivillä, soittimet ruudukon yläpuolella ja tahti kahdessa kahdeksan askeleen rivissä, jotta ruutuihin osuu. */
body.mob.mb-port .st-m .st-mini{flex-wrap:wrap;height:auto;padding:4px 0}body.mob.mb-port .st-m .st-mini::after{content:'';order:1;flex:0 0 100%;height:0;margin-top:-5px}
body.mob.mb-port .st-m .st-mini button{min-width:40px;padding:0 8px}body.mob.mb-port .st-m .st-mini #stpl2{flex:1 1 auto;min-width:72px}body.mob.mb-port .st-m .st-mini .st-mr{margin-right:52px}
body.mob.mb-port .st-m .st-mini .st-mt{order:2;flex:1 1 0;min-width:0;padding:0 3px;font-size:14px}
body.mob.mb-port .st-m .st-mgrid{grid-template-columns:minmax(0,1fr);gap:4px}body.mob.mb-port .st-m .st-rail{position:static;height:auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}body.mob.mb-port .st-m .st-rail button.st-rb{min-height:40px!important;font-size:13px}
body.mob.mb-port .st-m .st-mrivi{flex-wrap:wrap}body.mob.mb-port .st-m .st-mrivi .st-nauha{flex:1 1 100%}body.mob.mb-port .st-m .st-mrivi .st-mpk{flex:1 1 0;max-width:none}
body.mob.mb-port .st-m #st-pos-mini{top:100px;grid-template-columns:76px repeat(8,minmax(0,1fr));gap:1px 3px}body.mob.mb-port .st-m #st-pos-mini b{grid-row:span 2;align-self:center}body.mob.mb-port .st-m .stg{--mch:clamp(34px,4.6dvh,42px);grid-template-columns:76px repeat(8,minmax(0,1fr));gap:3px;row-gap:3px}
body.mob.mb-port .st-m .stg .lbl:not(.st-phl):not(.lock){grid-row:span 2;margin-bottom:5px}body.mob.mb-port .st-m .stg .cell:nth-child(n){min-width:0}
/* K122: pystyssä tahti on kahdella rivillä. Alarivi (iskut 3 ja 4) on sinivihreä, ja jokaisen iskun ensimmäisessä ruudussa on iskun numero. */
body.mob.mb-port .st-m .stg .cell[data-h]:not(.on){background:linear-gradient(180deg,#22506a,#193a50 70%)}body.mob.mb-port .st-m .stg .cell.q[data-h]:not(.on){background:linear-gradient(180deg,#34809c,#276079 70%)}body.mob.mb-port .st-m .stg .cell.q:not(.on){background:linear-gradient(180deg,#6350a8,#483a88 70%)}
body.mob.mb-port .st-m .stg .cell[data-n]{text-align:center}body.mob.mb-port .st-m .stg .cell[data-n]::before{content:attr(data-n);font-size:14px;font-weight:700;color:#ffffffa6;pointer-events:none}body.mob.mb-port .st-m .stg .cell.on[data-n]::before{color:#160d2c}
body.mob.mb-port .st-m #st-pos-mini span{font-size:0}body.mob.mb-port .st-m #st-pos-mini span:not(.now){background:#33285f}body.mob.mb-port .st-m #st-pos-mini span[data-h]:not(.now){background:#1d4359}body.mob.mb-port .st-m #st-pos-mini span::before{content:'·';font-size:13px}body.mob.mb-port .st-m #st-pos-mini span[data-n]::before{content:attr(data-n);font-weight:700}
.p0{--pc:#9dff6e}.p1{--pc:#62c8ff}.p2{--pc:#d08bff}.p3{--pc:#ffbf4d}.p4{--pc:#ff8f8f}.p5{--pc:#6fe5cf}.p6{--pc:#ffe66b}.p7{--pc:#c3bdff}
.st-dr,.st-mrivi{display:flex;gap:5px;align-items:stretch;margin:2px 0 4px;min-width:0}.st-nauha{display:flex;gap:5px;flex:1 1 auto;min-width:0}.st-nl{position:relative;display:flex;gap:4px;flex:0 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain}.st-nl::-webkit-scrollbar{display:none}
.st-sm .st-nk{flex:0 0 auto;width:78px;padding:2px 4px;line-height:1.15;font-size:12.5px;font-weight:700;text-align:center}.st-nk small{display:block;font-weight:400;font-size:10.5px;opacity:.75}
.st-slot{display:flex;flex:0 0 auto;border-radius:9px;border:1px solid color-mix(in srgb,var(--pc) 45%,#2a2150);background:color-mix(in srgb,var(--pc) 15%,#1a1338);overflow:hidden}
.st-sm .st-slot button{border:0;border-radius:0;background:none;box-shadow:none;margin:0;color:#efeaff;padding:3px 8px;min-width:58px;min-height:44px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;align-content:center;gap:0 6px;text-align:left;line-height:1.15}
.st-slot b,.st-nu b,.st-nx b{font-size:15px;color:var(--pc,#efeaff)}.st-sm .st-slot span,.st-nu span,.st-nx span{grid-column:1/-1;font-size:11px;white-space:nowrap}.st-slot.sama{border-color:var(--pc)}
.st-slot.sel{border-color:var(--pc);background:color-mix(in srgb,var(--pc) 42%,#1a1338);box-shadow:inset 0 0 0 1px var(--pc)}.st-slot.now{outline:2px solid #fff;outline-offset:-2px}.st-sm .st-slot .st-ne{display:flex;align-items:center;justify-content:center;min-width:30px;padding:0;font-size:17px;border-left:1px solid color-mix(in srgb,var(--pc) 45%,transparent)}
.st-pi2{display:flex;flex-wrap:wrap;gap:2px;align-items:center;font-style:normal;font-size:10px;color:var(--dim)}.st-pi2 u{width:5px;height:5px;border-radius:50%;background:var(--gc,#fff);text-decoration:none}.st-pi2 u.x{background:none;box-shadow:inset 0 0 0 1px #6f679a}
.st-pi2 .g-drums{--gc:var(--g)}.st-pi2 .g-bass{--gc:var(--b)}.st-pi2 .g-lead{--gc:var(--p)}.st-pi2 .g-acid{--gc:#b6ff3a}.st-pi2 .g-pad{--gc:#6ad7c9}.st-pi2 .g-fx{--gc:#ff8a5c}.st-pi2 .g-perc{--gc:#ffd84a}
.st-sm .st-nu,.st-sm .st-nx{flex:0 0 auto;display:grid;align-content:center;justify-items:center;min-width:48px;min-height:44px;padding:2px 7px;line-height:1.1}.st-sm .st-nx{border-style:dashed;border-color:var(--pc);opacity:.75}.st-sm .st-nx.sel{opacity:1}
.st-nb{position:relative;padding-right:52px}.st-sm .st-nb .st-nz{position:absolute;right:4px;top:4px;min-width:44px;min-height:44px;padding:0}.st-nrv{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.st-nrv>.st-dim{flex:0 0 74px}.st-sm .st-nrv button{min-height:44px;padding:4px 11px;text-align:center}.st-sm .st-nb .st-nz{text-align:center}
.st-sm .st-nrv .sel{border-color:var(--pc,var(--g));box-shadow:inset 0 0 0 1px var(--pc,var(--g))}.st-sm .st-nt{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}.st-nd{display:block}.st-nm{display:flex;flex-wrap:wrap;gap:3px;flex:1 1 200px}
.st-nm span{border-radius:6px;padding:3px 7px;font-size:12px;background:color-mix(in srgb,var(--pc) 20%,#1a1338);border:1px solid color-mix(in srgb,var(--pc) 45%,#2a2150)}.st-nm b{color:var(--pc)}.st-nm .now{outline:2px solid #fff}
.g-kick{--gc:#ff6f91}.st-rw .g-drums,.st-nm .g-drums{--gc:var(--g)}.st-rw .g-bass,.st-nm .g-bass{--gc:var(--b)}.st-rw .g-lead,.st-nm .g-lead{--gc:var(--p)}.st-rw .g-acid,.st-nm .g-acid{--gc:#b6ff3a}.st-rw .g-pad,.st-nm .g-pad{--gc:#6ad7c9}.st-rw .g-fx,.st-nm .g-fx{--gc:#ff8a5c}.st-rw .g-perc,.st-nm .g-perc{--gc:#ffd84a}
.st-rw{overflow-x:auto;overscroll-behavior-x:contain;margin:6px 0 4px;scrollbar-width:thin}.st-rg{display:grid;grid-template-columns:96px repeat(var(--n),minmax(46px,76px)) 48px;gap:4px;width:max-content;min-width:100%;max-width:100%;align-items:stretch}.st-rg>i{display:block}
.st-sm .st-rh{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:44px;padding:2px;line-height:1.1;border:1px solid color-mix(in srgb,var(--pc) 45%,#2a2150);background:color-mix(in srgb,var(--pc) 15%,#1a1338)}.st-rh small{font-size:10.5px;opacity:.75;color:#efeaff}.st-rh b{font-size:16px;color:var(--pc)}.st-sm .st-rh.sel{border-color:var(--pc);background:color-mix(in srgb,var(--pc) 42%,#1a1338);box-shadow:inset 0 0 0 1px var(--pc)}.st-rh.now{outline:2px solid #fff;outline-offset:-2px}
.st-rl,.st-sm .st-rk{position:sticky;left:0;z-index:2}.st-rl{display:flex;align-items:center;padding:0 8px;font-size:13px;color:#efeaff;background:#1d1640;border-radius:7px;border-left:5px solid var(--gc)}.st-sm .st-rk{width:auto;min-height:44px}
.st-sm .st-rc{min-height:var(--rh,40px);min-width:0;padding:0;border-radius:8px;border:1px solid color-mix(in srgb,var(--gc) 55%,#1a1338);background:#120d26;box-shadow:none;position:relative}.st-sm .st-rc.on{background:linear-gradient(180deg,color-mix(in srgb,var(--gc) 88%,#fff),var(--gc));box-shadow:0 0 9px color-mix(in srgb,var(--gc) 45%,transparent)}.st-sm .st-rc.sel{outline:1px solid #ffffff59;outline-offset:1px}
.st-sm .st-rc.ei{border:1px dashed #3a2f6b;background:none;cursor:default}.st-rc.ei::after{content:"";position:absolute;inset:0;margin:auto;width:5px;height:5px;border-radius:50%;background:#6f679a}
.st-nm span{display:inline-grid;gap:2px;justify-items:center;min-width:26px}.st-nm u{display:block;width:20px;height:4px;border-radius:2px;background:var(--gc);text-decoration:none}.st-nm u.x{background:none;box-shadow:inset 0 0 0 1px #6f679a}.st-nm u.ei{background:#ffffff14}
.st-nv{margin:4px 0 8px;font-size:13px;line-height:1.45;color:#ffd98a}.st-apu{margin:6px 0;padding:6px 9px;border-radius:8px;border:1px solid #ffbf4d66;background:#ffbf4d14;font-size:12.5px;line-height:1.4}.st-apu b{color:#ffbf4d}
.st-ky{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:12px;background:#070412b8}.st-ky>div{width:min(440px,100%);max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;padding:16px 18px;border-radius:14px;border:1px solid #7dff6a8c;background:linear-gradient(180deg,#281e52,#110c24);box-shadow:0 12px 40px #000c}.st-ky b{font-size:17px;color:var(--g)}.st-ky p{margin:8px 0 12px;font-size:14.5px;line-height:1.5}.st-sm .st-ky button{min-height:44px;padding:8px 14px;font-size:14px}
#st-vp{position:fixed;inset:0;z-index:66}#st-vp>div{position:absolute;box-sizing:border-box;display:grid;overflow:auto;overscroll-behavior:contain;padding:4px;border-radius:9px;border:1px solid #6d5bb8;background:#1d1640;box-shadow:0 8px 22px #000c}#st-vp>.kk{grid-template-columns:1fr 1fr}
#st-vp button{min-height:34px;margin:0;padding:3px 12px;border:0;border-radius:6px;background:none;box-shadow:none;font-size:13.5px;text-align:left;white-space:nowrap;color:#efeaff}#st-vp button b{color:var(--pc)}#st-vp button:hover,#st-vp button:focus-visible{background:#ffffff1a}#st-vp .sel{background:color-mix(in srgb,var(--pc) 34%,#1a1338)}#st-vp .st-vu{color:var(--dim)}body.mob #st-vp button{min-height:44px;padding:4px 16px;font-size:15px}
.st-rh b i{font-style:normal;font-size:15px;line-height:.8;margin-left:4px;color:#efeaff;opacity:.8}
#st-op{position:fixed;left:50%;transform:translateX(-50%);z-index:65;box-sizing:border-box;width:min(660px,calc(100vw - 24px));display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;align-items:center;padding:8px 10px 8px 14px;border-radius:14px;border:1px solid #f6cb64;background:#1b1338f5;box-shadow:0 8px 28px #000c;color:#efeaff}#st-op.al{bottom:max(10px,env(safe-area-inset-bottom))}#st-op.yl{top:max(58px,env(safe-area-inset-top))}
#st-op .st-oh{color:#f6cb64;font-size:15px;white-space:nowrap}#st-op p{margin:0;font-size:14px;line-height:1.4}#st-op p b{color:#fff}#st-op div{display:flex;gap:8px}#st-op button{min-height:44px;padding:6px 12px;font-size:13px;border-radius:10px}#st-op div{align-items:center}#st-op .main{font-size:14px;white-space:nowrap}#st-op:not(.iso) .st-oo{background:none;border:0;box-shadow:none;color:#a99fd0;font-weight:400;padding:6px 8px}
#st-op .st-oc{display:flex;gap:4px;padding:0 4px}#st-op .st-oc i{width:16px;height:16px;border-radius:4px;border:2px solid #f6cb64;box-sizing:border-box}#st-op .st-oc i.on{background:#f6cb64}
#st-op.iso{top:50%;bottom:auto;transform:translate(-50%,-50%);width:min(430px,calc(100vw - 24px));grid-template-columns:1fr;gap:8px;padding:16px 18px;box-shadow:0 0 0 200vmax #070412a6}#st-op.iso .st-oh{font-size:18px}#st-op.iso p{font-size:15px}#st-op.iso button{flex:1;font-size:15px}
.st-op-k{outline:3px solid #f6cb64!important;outline-offset:1px;position:relative;z-index:3;animation:st-opv 1.1s ease-in-out infinite}@keyframes st-opv{50%{outline-color:#fff6d8;box-shadow:0 0 16px 3px #f6cb64cc}}@media (prefers-reduced-motion:reduce){.st-op-k{animation:none}}
@media (max-width:520px){#st-op:not(.iso){grid-template-columns:auto 1fr}#st-op:not(.iso) p{grid-column:1/-1;grid-row:2}#st-op:not(.iso) div{justify-self:end}}
body.mob .st-m .st-rg{grid-template-columns:88px repeat(var(--n),minmax(46px,1fr)) 48px;--rh:clamp(36px,calc((100dvh - 132px)/var(--k,6)),48px)}
body.mob .st-m .st-slot .st-ne{min-width:44px}body.mob .st-m .st-mrivi .st-mpk{flex:0 0 auto;width:112px;font-size:12.5px;border-color:var(--g);border-radius:9px}body.mob .st-m .st-mrivi .st-mtk{flex:0 0 44px;padding:0;text-align:center}body.mob .st-m .st-nb{margin:2px 0 6px}`/*nimi*/);
