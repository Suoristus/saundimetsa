// ================= DJ-setti (rytmipeli) =================
// Vaiheet: 'pick' (settilista-dialogi) → 'play' (nuotit, miksaukset, dropit) → 'res' (tulosdialogi) → endParty('set').
// Nuottityypit (n.ty): 't' napautus, 'h' pito, 'r' rullaus, 'w' suodinpyyhkäisy (välilyönti pohjassa), 'x' droppi (välilyönti iskulle).
let DJ=null;const LKEY=['D','F','J','K'];
const DJ_COL=['#7dff6a','#c66bff','#ffb347','#4fc3ff'],DJ_X0=250,DJ_LW=75,DJ_TRAVEL=1.3,
 DJ_SPEEDS=[[LL('rauhallinen','calm'),.75],[LL('normaali','normal'),1],[LL('vauhdikas','fast'),1.3],[LL('hurja','insane'),1.65]],
 DJ_KEYMAP={d:0,f:1,j:2,k:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3},
 DJ_DRUM={kick:1,snare:1,clap:1,hat:1,ohat:1},DJ_CTRL={lsu:1,asl:1,bsl:1,acc:1},DJ_GRADES='SABCDE',
 DJ_VEN={livingroom:{n:LL('olohuone','living room'),crowd:9,las:0,bm:1,smoke:0},forest:{n:LL('metsä','forest'),crowd:22,las:4,bm:2,smoke:1},club:{n:LL('klubi','club'),crowd:28,las:6,bm:4,smoke:1},festival:{n:LL('festivaali','festival'),crowd:36,las:7,bm:6,smoke:1},
 desert:{n:LL('aavikko','desert'),crowd:26,las:3,bm:3,smoke:0},jforest:{n:LL('japanilainen metsä','Japanese forest'),crowd:10,las:0,bm:1,smoke:0,jmp:1.7},beach:{n:LL('ranta','beach'),crowd:30,las:5,bm:3,smoke:0},mountain:{n:LL('vuoririnne','mountainside'),crowd:18,las:1,bm:2,smoke:1}},
 DJ_SPR={},DJ_OFFS=[-40,-20,0,20,40,60,80],
 DJ_STAR_MIN=.32,DJ_STAR_SEC=14,DJ_STX=560,DJ_STAR_K=2.2; // Metsän henki: vähimmäislataus, kesto täydellä mittarilla (s), kosketusnapin alku-x, latausyksikkö (täysi mittari = K / setin nuottipaino täydellisistä)
const DJ_3D={on:false}; // K89: proto3d/gig.js asettaa, kun lava ja yleisö näkyvät
const DJ_LAB=label; // alkuperäinen label(): drawDJ varjostaa sen puhelimella isommalla vähimmäiskoolla
let DJ_MB=null; // testikoukku: true/false pakottaa kosketustilan, null = seuraa mobile.js:n MB:tä
// Kosketustila, tärinä ja ajoituskorjaus (ms → s; positiivinen = syöte myöhässä äänestä)
function djMb(){if(DJ_MB!=null)return !!DJ_MB;try{return !!MB}catch(e){return false}}
// Asettelu: osumaviiva (HY) ja alareunan napit (MBY). Kosketustilassa nappialue on korkeampi (~98 px kanvasta = 44 px puhelimen ruudulla)
let DJ_HY=440,DJ_MBY=452;
function djLayout(){const mb=djMb();DJ_HY=mb?356:440;DJ_MBY=mb?408:452}
function djPadLane(D,i){return D.mix?i:Math.max(0,D.perm.indexOf(i))}
function djOff(){try{const o=+djStats().off;return(o>=-40&&o<=80?o:0)/1000}catch(e){return 0}}
function djVib(){try{if(djMb()&&!SETTINGS.reduceFx&&navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function djRfx(){try{return !!SETTINGS.reduceFx}catch(e){return false}}
function djSfx(n,v){try{if(typeof sfx==='function')sfx(n,v==null?1:v)}catch(e){}}
addCss('.djres{width:100%;border-collapse:collapse;margin:4px 0}.djres td{padding:2px 6px;border-bottom:1px solid rgba(255,255,255,.12)}.djres td:last-child{text-align:right;font-weight:700}.djgrade{font-size:44px;font-weight:800;color:#ffd84a;float:right;line-height:1;margin:0 4px 0 12px;text-shadow:0 0 14px rgba(255,216,74,.6)}');

// ---------- Tilastot ja asetukset (tallentuvat S.dj:hin) ----------
function djStats(){const d=S.dj??={};if(typeof d!=='object')return S.dj={sets:0,best:0,bestGrade:'',maxCombo:0,mixes:0,wrecks:0,drops:0,stars:0,speed:1,easy:false};
 d.stars??=0;d.evs??=0;d.sets??=0;d.best??=0;d.bestGrade??='';d.maxCombo??=0;d.mixes??=0;d.wrecks??=0;d.drops??=0;d.easy??=false;
 if(d.off!=null&&!DJ_OFFS.includes(d.off))d.off=DJ_OFFS.reduce((a,b)=>Math.abs(b-d.off)<Math.abs(a-d.off)?b:a,0);
 if(!(d.speed>=0&&d.speed<DJ_SPEEDS.length))d.speed=1;return d}
window.ME_EXTRA=(window.ME_EXTRA||[]).concat([
 {id:'k11a_combo100',e:'🔥',n:LL('Sata putkeen','A Hundred in a Row'),d:LL('Pidä DJ-setissä 100 osuman kombo.','Keep a 100-hit combo going in a DJ set.'),t:'s',c:()=>(S.dj?.maxCombo||0)>=100},
 {id:'k13c_sing',e:'🎤',n:LL('Yleisö laulaa mukana','The Crowd Sings Along'),d:LL('Soita oma hittibiisisi, jonka yleisö tunnistaa, kolmessa DJ-setissä.','Play your own hit that the crowd recognises in three DJ sets.'),t:'s',c:()=>(S.dj?.hits||0)>=3},
 {id:'k13c_turn',e:'🌡️',n:LL('Lattian lukija','Floor Reader'),d:LL('Käännä hyytynyt lattia takaisin tanssimaan kahdesti.','Turn a cooled-down floor back to dancing twice.'),t:'s',c:()=>(S.dj?.turns||0)>=2},
 {id:'k11a_moments',e:'🏄',n:LL('Lattian hetket','Floor Moments'),d:LL('Koe 10 yleisön hetkeä DJ-seteissä (koira, rantapallo, valomeri…).','Witness 10 crowd moments in DJ sets (dog, beach ball, sea of lights…).'),t:'s',c:()=>(S.dj?.evs||0)>=10}]);
on('load',()=>{djStats();DJ=null;try{cv.style.touchAction=''}catch(e){}}); // tallennuksen lataus kesken setin: ei jää haamu-DJ:tä eikä lukittua kosketusta
on('partyEnd',()=>{try{cv.style.touchAction=''}catch(e){}});

// ---------- Biisin lukeminen: askelkohtainen yhteenveto (toimii myös vanhoilla ja uusilla riveillä) ----------
function djLen(tr){try{const n=patLen(tr.p);if(n>0)return n}catch(e){}return(tr.p&&tr.p.kick&&tr.p.kick.length)||32}
function djBpm(tr){const b=+tr.bpm;return b>0&&isFinite(b)?b:148}
function djScan(tr){const p=tr.p||{},len=djLen(tr),o={len,K:[],S:[],H:[],B:[],L:[],X:[],E:[],dens:0},ks=Object.keys(p).filter(k=>Array.isArray(p[k]));
 for(let i=0;i<len;i++){let b=0,l=-1,ln=0,x=0;
  for(const k of ks){if(!p[k][i]||DJ_CTRL[k])continue;
   if(/^bl?\d+$/.test(k))b++;
   else{const m=/^([la])(\d+)$/.exec(k);if(m){ln++;if(l<0)l=+m[2]}else if(!DJ_DRUM[k])x++}}
  const K=p.kick?.[i]?1:0,Sn=(p.snare?.[i]||p.clap?.[i])?1:0,Hh=(p.hat?.[i]||p.ohat?.[i])?1:0,e=Math.min(1,K*.45+b*.2+ln*.25+Sn*.3+Hh*.1+x*.15);
  o.K.push(K);o.S.push(Sn);o.H.push(Hh);o.B.push(b);o.L.push(l);o.X.push(x);o.E.push(e);o.dens+=e/len}
 return o}
function djEnergy(tr){return(tr.q??45)*.5+(djBpm(tr)-140)*2+djScan(tr).dens*40}
// Settilistan arvio: nouseva energian kaari, huippu lopussa, ei isoja tempohyppyjä
function djArc(list){const n=list.length,e=list.map(djEnergy);let up=0,jump=0;
 for(let i=1;i<n;i++){if(e[i]>=e[i-1]-1)up++;if(Math.abs(djBpm(list[i])-djBpm(list[i-1]))>10)jump++}
 const peak=n>1&&e.indexOf(Math.max(...e))>=n-2,wish=!!(DJ&&DJ.wish&&list.includes(DJ.wish));
 const b=n<2?0:up/(n-1)*.03+(peak?.015:0)+(wish?.01:0)+(n-2)*.005-jump*.015;
 const txt=n<2?LL('yhden biisin setti – lyhyt ja ytimekäs','one-track set – short and sweet'):(up===n-1?LL('nouseva ✓','rising ✓'):up?LL('sahaava','sawtooth'):LL('laskeva – lattia hyytyy loppua kohti','falling – the floor dies down toward the end'))+(peak?LL(', huippu lopussa ✓',', peak at the end ✓'):'')+(jump?LL(', '+jump+' isoa tempohyppyä (vaikea miksata)',', '+jump+' big tempo jumps (hard to mix)'):'')+(wish?LL(', toivebiisi mukana ✓',', requested track included ✓'):'');
 return{b,e,up,jump,peak,wish,txt}}

// ---------- Sisääntulo ja settilista ----------
function startSet(){
 if(!P)return;const st0=djStats();djLayout();
 // mobiili: ensimmäisen setin helppo tila ja +40 ms ajoitus oletuksena (pelaaja voi vaihtaa)
 if(djMb()){if(st0.off==null)st0.off=40;if(!st0.sets&&st0.easyPref==null&&!st0.easy){st0.easy=true;st0.autoEasy=1}}
 let pool=(S.tracks||[]).filter(t=>t&&t.p).sort((a,b)=>(b.q||0)-(a.q||0)).slice(0,6);
 if(!pool.length){const d=(typeof bestTrack==='function'&&bestTrack())||demoTrack();if(!d.name)d.name=LL('Lainabiisi','Borrowed Track');pool=[d]}
 const gv=P.gig&&P.gig.venue,ven=typeof gv==='string'&&Object.prototype.hasOwnProperty.call(DJ_VEN,gv)?gv:'forest',V=DJ_VEN[ven],crowd=[];
 for(let i=0;i<V.crowd;i++)crowd.push({x:i%2?R(15,210):R(590,785),y:R(196,292),L:mkLook(),ph:Math.random()<.5?0:.5,r:(i+.5)/V.crowd}); // reunat vapaiksi: VU-mittarit (x 224–238 ja 566–576) eivät peitä yleisöä
 {const fans=+S.fans||0,pc=typeof pcArtist==='function',fr=crowd.filter(c=>c.y>235);if(pc&&fans>=100)fr.slice(0,Math.min(4,Math.floor(Math.log10(fans+1)*1.3))).forEach((c,i)=>{c.sg=1;c.sgT=i}); // fanien kyltit artistin nimellä
  if(pc&&fans>=700)crowd.filter(c=>!c.sg).slice(0,Math.min(8,Math.floor(fans/350))).forEach(c=>{c.tee=1})} // logopaidat isoilla fanimäärillä
 crowd.sort((a,b)=>a.y-b.y);
 for(const k in KEYS)KEYS[k]=0;
 DJ={ph:'pick',pool,list:pool.slice(0,Math.min(3,pool.length)),wish:pool.length>2?rnd(pool):null,ven,V,crowd,
  t:-.05,vt:0,a0:0,sync:0,k:0,segs:[],notes:[],ni:0,end:1e9,t1:1e9,trav:DJ_TRAVEL,lvl:0,dl:0,easy:false,gain:1,save:0,
  held:[0,0,0,0],press:[0,0,0,0],lf:[0,0,0,0],lfc:['#fff','#fff','#fff','#fff'],jt:null,pos:[0,1,2,3],perm:[0,1,2,3],sway:0,warn:null,swT:3,sp:0,spFx:0,ptr:{},lastPtr:null,
  fx:[],pt:[],sm:[],spec:[0,0,0,0,0,0,0,0],si:-1,banner:null,shake:0,flash:0,smT:2,
  hype:40,fSum:0,fT:0,gone:0,goneMax:0,sc:0,max:0,cnt:0,pts:0,combo:0,maxC:0,nP:0,nG:0,nM:0,early:0,late:0,lastOff:null,ghost:0,
  mix:null,mixN:0,mixSum:0,mixOk:0,wrecks:0,dropN:0,dropOk:0,req:null,rqT:5,reqOk:0,reqFail:0,setB:0,fin:0,
  star:0,su:.02,starOn:0,starN:0,starPts:0,starRdy:0,drop:0,rg:[],ember:[],th:[0,0,0],tn:[0,0,0],wishHit:0,vu:[0,0],vp:[0,0],ev:null,evT:1e9,evN:0,evOk:0,dropT:0,dropPts:0,cpop:0};
 setScreen('dj');djSetDlg()}
// Pelaajan hahmo (suojattu): artistinimi ja logo kuuluttajaan, huutoihin ja tulosdialogiin
function djArt(){try{return typeof pcArtist==='function'?String(pcArtist()||'')||LL('sinä','you'):LL('sinä','you')}catch(e){return LL('sinä','you')}}
function djPc(){return typeof pcArtist==='function'}
function djLogoHtml(px){try{if(typeof pcLogoHTML==='function'){const s=pcLogoHTML(px);return typeof s==='string'?s:''}}catch(e){}return ''}
function djSetDlg(){const D=DJ,st=djStats(),n=D.pool.length,a=djArc(D.list),full=D.list.length>=4;
 const nm=tr=>esc(String(tr.name||LL('Nimetön','Unnamed')).slice(0,34));
 const lg=djLogoHtml(42)+(typeof pxUrl==='function'&&pxUrl(49)?'<img alt="" width="96" height="62" style="display:block;margin:auto;image-rendering:pixelated" src="'+esc(pxUrl(49))+'">':'');
 // Ensiohje luetaan ennen soittoa, jolloin se ei peitä alareunan nappeja.
 const hint=SETTINGS.hints&&S.me&&S.me.hs&&!S.me.hs.dj&&typeof meHintTxt==='function'?meHintTxt('dj'):null;
 openDlg({title:LL('🎧 Settilista','🎧 Set list'),text:(lg?'<div style="float:right;margin:0 0 4px 10px">'+lg+'</div>':'')+'<b>📣 '+LL('Seuraavana lavalla: '+esc(djArt())+'!','Up next on stage: '+esc(djArt())+'!')+'</b><br>'+(hint?'<p>'+hint.d+'</p>':'')+(S.tracks.some(t=>djBars(t)>=DJ_SOLO)?LL('🚂 <b>Pitkä biisi</b> ('+DJ_SOLO+'+ tahtia) riittää yksinkin setiksi, eikä silloin tarvita yhtään vaihtoa.<br>','🚂 <b>A long track</b> ('+DJ_SOLO+'+ bars) is enough for a whole set on its own, with no transitions at all.<br>'):'')+(n>1?LL('Valitse 2–4 biisiä soittojärjestyksessä (valinta lisää biisin listan loppuun, uusi valinta poistaa sen). Hyvä setti nousee loppua kohti (alku → nousu → huippu), ja kaaresta saa pienen bonuksen. Yli 10 BPM:n hypyt ovat hankalia miksata. Biisien välissä tahdistat levyt ja painat <b>välilyöntiä</b> iskulle.','Pick 2–4 tracks in playing order (picking adds the track to the end of the list, picking again removes it). A good set builds toward the end (intro → build → peak), and the arc earns a small bonus. Jumps of more than 10 BPM are hard to mix. Between tracks you beatmatch the decks and press <b>Space</b> on the beat.'):LL('Soitat ainoan biisisi. Useammalla julkaisulla pääset miksaamaan.','You are playing your only track. With more releases you get to mix.'))
   +(D.wish&&n>1?LL('<br>Eturivi huutaa: ”Soita <b>'+nm(D.wish)+'</b>!”','<br>The front row shouts: “Play <b>'+nm(D.wish)+'</b>!”'):'')
   +LL('<br><b>🌲 Metsän henki:</b> jokainen osuma lataa mittaria – täydellinen kaksi kertaa niin paljon kuin hyvä, ja ohi menneet eivät sitä tyhjennä. Kun mittari on yli '+Math.round(DJ_STAR_MIN*100)+' %, paina <b>E</b> (tai <b>Enter</b>/<b>Shift</b>; kosketuslaitteella vihreää nappia) – henki herää ja <b>pisteet tuplaantuvat</b>, kunnes mittari tyhjenee (täysi kestää n. 14 s). Droppi ja onnistunut miksaus lataavat myös. Älä jemmaa liian pitkään: dropissa henki loistaa parhaiten.',
 '<br><b>🌲 Forest Spirit:</b> every hit charges the meter – a perfect charges twice as much as a good, and misses do not drain it. Once the meter is above '+Math.round(DJ_STAR_MIN*100)+' %, press <b>E</b> (or <b>Enter</b>/<b>Shift</b>; the green button on touch devices) – the spirit awakens and <b>your points double</b> until the meter runs out (a full meter lasts about 14 s). A drop and a successful mix charge it too. Don\'t hoard it too long: the spirit shines brightest in the drop.')
   +LL('<br><b>Setti:</b> ','<br><b>Set:</b> ')+(D.list.map((tr,i)=>(i+1)+'. '+nm(tr)).join(' → ')||LL('<i>tyhjä</i>','<i>empty</i>'))+LL('<br><b>Energian kaari:</b> ','<br><b>Energy arc:</b> ')+a.txt+djPlanTxt(D),
  opts:[{t:LL('Aloita setti!','Start the set!'),sub:D.list.length+LL(' biisiä · ',' tracks · ')+(P.gig?.n?esc(P.gig.n):DJ.V.n)+(P.gig?.loc?' · '+esc(P.gig.loc):''),dis:!djSetOk(D),fn:djBegin},
   ...(n>1?D.pool.map(tr=>{const i=D.list.indexOf(tr);return{t:(i>=0?'✔ '+(i+1)+'. ':'＋ ')+nm(tr),sub:djBpm(tr)+' BPM · '+laMs(laSec(djBars(tr),djBpm(tr)))+LL(' · laatu ',' · quality ')+(tr.q??'?')+LL(' · energia ',' · energy ')+Math.round(djEnergy(tr))+(djHitStr(tr)>=.3?LL(' · 🎤 hitti – yleisö tunnistaa',' · 🎤 hit – the crowd knows it'):'')+(i>=0?LL(' · poista setistä',' · remove from set'):full?LL(' · setti täynnä',' · set is full'):''),dis:i<0&&full,
    fn:()=>{i>=0?D.list.splice(i,1):D.list.push(tr);djSetDlg()}}}):[]),
   {t:LL('Ajoitus: ','Timing: ')+((st.off||0)>0?'+':(st.off||0)<0?'−':'')+Math.abs(st.off||0)+' ms',sub:LL('korjaa viivettä (−40…+80, 20 ms askelin). Jos osut aina myöhässä, nosta arvoa – puhelimilla yleensä +40…+60','compensates for latency (−40…+80, in 20 ms steps). If you always hit late, raise the value – on phones usually +40…+60'),fn:()=>{const i=DJ_OFFS.indexOf(st.off||0);st.off=DJ_OFFS[(i+1)%DJ_OFFS.length];djSetDlg()}},
   {t:LL('Nuottinopeus: ','Note speed: ')+DJ_SPEEDS[st.speed][0],sub:LL('vaihda (vaikuttaa vain siihen, kuinka nopeasti nuotit liukuvat)','change (only affects how fast the notes slide)'),fn:()=>{st.speed=(st.speed+1)%DJ_SPEEDS.length;djSetDlg()}},
   {t:LL('Helppo tila: ','Easy mode: ')+(st.easy?LL('päällä','on'):LL('pois','off')),sub:LL('leveämmät osumaikkunat, harvemmat nuotit, ei kaistanvaihtoja – palkkiokerroin enintään ×1,2','wider hit windows, fewer notes, no lane swaps – pay multiplier at most ×1.2')+(st.autoEasy?LL(' · päällä ensimmäisellä kerralla kosketuslaitteella',' · on by default the first time on a touch device'):''),fn:()=>{st.easy=!st.easy;st.easyPref=1;st.autoEasy=0;djSetDlg()}}]})}
function djPlanTxt(D){if(!D.list.length)return'';const R=djPlan(D.list),v=R.length-1,cut=R.some(x=>x.lg&&x.bars<x.own);
 return LL('<br><b>Kesto:</b> noin ','<br><b>Length:</b> about ')+laMs(djPlanSec(R))+' · '+(v===0?LL('ei vaihtoja','no transitions'):v===1?LL('1 vaihto','1 transition'):v+LL(' vaihtoa',' transitions'))+
  (cut?LL(' · pitkät biisit soivat lyhennettyinä, jotta setti ei veny. Ota vähemmän biisejä, niin ne soivat kokonaan.',' · long tracks play in shortened form so the set does not drag. Pick fewer tracks to hear them in full.'):'')+
  (D.pool.some(tr=>djBars(tr)>=DJ_SOLO)&&D.pool.length>1?LL(' <small>Yksikin vähintään '+DJ_SOLO+' tahdin biisi riittää settiin.</small>',' <small>A single track of at least '+DJ_SOLO+' bars is enough for a set.</small>'):'')}
function djGain(sg){return(.85+(sg.tr.q??45)/100*.4)*(.8+.45*(P.fiilis||0)/100)}
// K82: setin kesto. Enintään 8 tahdin biisit soivat kuten ennen. Pidemmät (Jonottaja 16 / jatkokortti) saavat soida pidempään, mutta koko setti pysyy DJ_MAXS sekunnissa:
// kaksi 24 tahdin tai kolme 16 tahdin biisiä mahtuu kokonaan, useammassa pitkiä lyhennetään neljän tahdin paloissa. Pitkillä biiseillä riittää siis vähemmän vaihtoja.
const DJ_MAXS=80,DJ_LONG=8,DJ_SOLO=12;
const djBars=tr=>djLen(tr)/16;
function djPlan(list){const n=list.length,target=[26,17,14,12.5][n-1]||12.5,
  R=list.map(tr=>{const bpm=djBpm(tr),d=60/bpm/4,bars=Math.max(4,Math.round(target/(16*d)/2)*2),own=djBars(tr);return{tr,bpm,d,bars,own,lg:own>DJ_LONG&&own>bars}}),
  sum=f=>R.filter(f).reduce((s,x)=>s+(x.lg?x.own:x.bars)*16*x.d,0),lg=sum(x=>x.lg),k=lg>0?Math.min(1,(DJ_MAXS-sum(x=>!x.lg))/lg):1;
 R.forEach(x=>{if(x.lg)x.bars=k>=1?x.own:Math.max(x.bars,Math.floor(x.own*k/4)*4)});return R}
const djPlanSec=R=>R.reduce((s,x)=>s+x.bars*16*x.d,0);
// Yhden biisin setti kelpaa, jos biisi on pitkä (tai muita ei ole)
const djSetOk=D=>D.list.length>1||(D.list.length===1&&(D.pool.length<2||djBars(D.list[0])>=DJ_SOLO));
function djBegin(){const D=DJ,p=P,st=djStats(),n=D.list.length;let t0=0;
 if(SETTINGS.hints&&S.me&&S.me.hs)S.me.hs.dj=1;
 D.easy=!!st.easy;D.lvl=Math.max(0,Math.min(5,+p.lvl||0));D.dl=D.lvl+(p.gig?.win?.5:0)-(D.easy?1.5:0)-(!D.easy&&djMb()&&D.lvl>=3?.5:0);/* kosketuksella korkeilla tasoilla hieman harvempi kartta (sormi peittää kaistan) */D.trav=DJ_TRAVEL/DJ_SPEEDS[st.speed][1];
 D.segs=djPlan(D.list).map(({tr,bpm,d,bars},k)=>{const last=k===n-1,
  sg={tr,sc:djScan(tr),bpm,d,t0,bars,ns:n>1?1:2,ne:last?bars:bars-2,tb:t0+bars*16*d,tm:last?1e9:t0+(bars-2)*16*d,mx:0};t0=sg.tb;return sg});
 D.segs.forEach(sg=>{const h=djHitStr(sg.tr);sg.hit=h>=.3?h:0});Object.assign(D,{hitN:0,hitPts:0,singT:0,rdS:[],rdT:1,rdLo:0,rdN:0,rdOk:0,rdMix:0,hotN:0,starHot:0}); // K13: hitit ja lattialuku
 D.end=t0+.4;djChart(D);D.su=Math.min(.12,Math.max(.012,DJ_STAR_K/Math.max(10,D.max)));D.t1=D.notes.length?D.notes[0].t:0;
 const a=djArc(D.list),avgQ=D.list.reduce((s,tr)=>s+(tr.q??45),0)/n;
 D.setB=a.b;D.hype=Math.min(70+(+p.gig?.hype>0?20:0),28+avgQ*.15+(p.fiilis||0)*.1+(a.wish?5:0)+(+p.gig?.hype>0?+p.gig.hype*.3:0));D.gain=djGain(D.segs[0]);D.save=p.fiilis>=75?2:p.fiilis>=50?1:0;
 D.k=0;D.ph='play';D.t=-.05;D.sync=0;D.swT=3;D.rqT=D.t1+R(3,5);D.evT=D.t1+R(13,21);
 for(const k in KEYS)KEYS[k]=0;
 try{cv.style.touchAction='none'}catch(e){}
 D.chT=D.t1+R(26,36);D.chN=0;
 stop();vol=1;play(D.segs[0].tr);D.a0=nextT;
 djBanner(LL('📣 Seuraavana lavalla: '+djArt()+'!','📣 Up next on stage: '+djArt()+'!'),'#ffd84a',2.6)}

// ---------- Nuottikartta: johdetaan biisin potkuista, snaresta, liidistä, bassosta ja mahdollisista uusista riveistä ----------
function djChart(D){const N=D.notes=[];let alt=0;
 D.segs.forEach(sg=>{const{sc,d,ns,ne}=sg,len=sc.len,T=s=>sg.t0+s*d,span=ne-ns,busy=[-1,-1,-1,-1];
  const dbs=span>=20?[ns+Math.round(span/3)-1,ns+Math.round(span*2/3)-1,ne-2]:span>=12?[ns+(span>>1)-1,ne-2]:span>=4?[ne-2]:[];sg.drops=dbs.map(b=>T(b*16));
  dbs.forEach(b=>N.push({ty:'w',t:T(b*16-16),e:T(b*16-4),w:2,acc:0,l:-1},{ty:'x',t:T(b*16),w:3,l:-1}));
  let skip=-1,lastL=-1,lastS=-9;
  for(let s=ns*16;s<ne*16;s++){if(s<skip)continue;
   const i=s%len,bar=s>>4,q=s&15,sw=dbs.includes(bar+1),post=dbs.some(b=>bar>=b&&bar<b+2),dl=D.dl+(post?.75:0);
   if(dbs.includes(bar)&&q<2)continue;          // droppi-isku kuuluu välilyönnille
   if(sw&&(q>=12||dl<2||s%8))continue;           // nousussa vain harvat nuotit
   const L=sc.L[i],K=sc.K[i],Sn=sc.S[i],B=sc.B[i],X=sc.X[i];let ok;
   if(s%8===0)ok=1;else if(s%4===0)ok=dl>=1?(K||L>=0||B):dl>=0&&L>=0&&bar%2;
   else if(s%2===0)ok=dl>=2&&(L>=0||X||(Sn&&B))&&(dl>=3||bar%2);
   else ok=dl>=4&&(L>=0||X)&&(dl>=5||bar%2);
   if(!ok)continue;
   const hb=busy.some(b=>b>=s);
   // rullaus: fraasin loppu tai snarefilli
   if(q===12&&!sw&&!hb&&dl>=.5&&s+4<=ne*16&&(bar%4===3||Sn+sc.S[(i+1)%len]+sc.S[(i+2)%len]+sc.S[(i+3)%len]>=3)){
    N.push({ty:'r',t:T(s),e:T(s+3),l:alt++%2?1:2,w:2,need:dl>=3?4:3,cnt:0});skip=s+4;continue}
   let l=L>=0?Math.min(3,L>>1):[0,1,2,3,2,1][alt++%6];
   if(l===lastL&&s-lastS<2)l=(l+1)%4;
   if(hb){if(dl<2.5)continue;let c=0;while(busy[l]>=s&&c++<4)l=(l+1)%4;if(busy[l]>=s)continue}
   // pito: liidin jälkeen tauko, tai joka neljännen tahdin alku
   let g=1;while(g<16&&sc.L[(i+g)%len]<0)g++;
   const nd=dbs.find(b=>b*16>s),lim=Math.min(ne*16,nd!=null?(nd-1)*16:1e9);
   let hl=s%4?0:L>=0&&g>=5?Math.min(8,(g-1)&~1):bar%4===2&&q===0?6:0;if(hl<4||s+hl>lim-1||sw)hl=0;
   lastL=l;lastS=s;
   if(hl){N.push({ty:'h',t:T(s),e:T(s+hl),l,w:2});busy[l]=s+hl+1;continue}
   N.push({ty:'t',t:T(s),l,w:1});
   if(Sn&&q%8===4&&(dl>=2||(dl>=1&&bar%2))&&busy[3-l]<s){N[N.length-1].dbl=1;N.push({ty:'t',t:T(s),l:3-l,w:1,dbl:1})}}});
 N.sort((a,b)=>a.t-b.t);N.forEach(n=>{n.h=0});D.max=N.reduce((a,n)=>a+n.w,0);D.cnt=N.length;D.ni=0;D.dropN=N.filter(n=>n.ty==='x').length}

// ---------- Osumalogiikka ----------
// K14: arvio ms:nä laulun ajasta (audio-kello). Täydellinen vähintään ±60 ms, hyvä vähintään ±135 ms (korkeillakaan tasoilla ei tiukempaa)
function djNow(){const D=DJ;try{if(D&&D.sync&&ac&&ac.state==='running')return ac.currentTime-D.a0}catch(e){}return D?D.t:0} // tuore audio-aika painalluksen hetkellä (ei framen vanhaa arvoa)
function djWin(){const D=DJ,m=(D.easy?1.35:djMb()?1.18:1)*(P.sek<20?1.12:1);/* kosketuksella +10 % ikkunat (sormi, näytön viive); helppo tila ennallaan */return[Math.max(.06,(.075-.005*D.lvl))*m,Math.max(.135,(.15-.006*D.lvl))*m]}
function djMult(){const D=DJ;return 1+Math.min(3,Math.floor(D.combo/10))+(D.hype>=85?1:0)}
function djLx(l){const D=DJ;return DJ_X0+D.pos[l]*DJ_LW+Math.sin(D.vt*2+l)*D.sway}
function djFxT(l,s,c){const D=DJ;D.fx.push({l,s,c,t:.55});if(D.fx.length>10)D.fx.shift()}
function djBurst(x,y,c,n,conf){const D=DJ;if(djRfx())n=Math.ceil(n/3);for(let i=0;i<n&&D.pt.length<170;i++){const a=R(0,6.28),v=conf?R(60,260):R(40,170);
 D.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(conf?120:40),t:conf?R(1.2,2.4):R(.25,.5),c:conf?rnd(DJ_COL):c,s:conf?R(3,6):R(2,4),g:conf?260:120,k:!conf})}}
// laajenevat renkaat (osumat, droppi, henki)
function djRing(x,y,c,v,big){const D=DJ;if(djRfx()&&!big)return;if(D.rg.length>=8)D.rg.shift();D.rg.push({x,y,r:6,v:v||160,t:1,c,big:!!big})}
// Metsän henki: aktivointi (E / Enter / Shift / kosketusnappi)
function djStar(){const D=DJ;if(!D||D.ph!=='play'||D.starOn)return;
 if(D.star<DJ_STAR_MIN){djFxT(-1,LL('HENKI EI OLE VIELÄ VALMIS','SPIRIT NOT READY YET'),'#9a8fc4');return}
 D.starOn=1;D.starN++;D.starRdy=0;D.flash=Math.max(D.flash,.25);D.drop=Math.max(D.drop,.6);
 D.starHot=D.hype>=75?1:0;if(D.starHot)D.hotN=(D.hotN||0)+1; // K13: kuuma lattia pidentää henkeä
 djBanner(D.starHot?LL('🌲 METSÄN HENKI! Kuuma lattia: henkibonus +15 %','🌲 FOREST SPIRIT! Hot floor: spirit bonus +15 %'):LL('🌲 METSÄN HENKI! Pisteet ×2','🌲 FOREST SPIRIT! Points ×2'),'#7dff6a',1.4);djBurst(400,DJ_HY,'#7dff6a',30,1);djRing(400,DJ_HY,'#7dff6a',420,1);djSnd(tt=>{fxS(tt);ohatS(tt)});djSfx('zap',.6)}
// Lataus: täydellinen = 1 yksikkö × painoarvo, hyvä = puoli yksikköä; ohi ei tyhjennä mittaria; henki päällä ei lataa
function djStarAdd(a){const D=DJ;if(!D||D.starOn||!(a>0))return;D.star=Math.min(1,D.star+a);
 if(D.star>=DJ_STAR_MIN&&!D.starRdy){D.starRdy=1;D.starFl=1;djSnd(tt=>{fxS(tt)});if(!D.banner)djBanner(LL('🌲 Metsän henki on valmis – paina '+(djMb()?'vihreää nappia':'E')+'!','🌲 Forest Spirit is ready – press '+(djMb()?'the green button':'E')+'!'),'#7dff6a',1.5)}}
// K15: bannerit jonoon – uusi ilmoitus ei peitä edellistä kesken luennan (jonossa enintään 3, edellinen vaihtuu kun se on näkynyt ≥ 0,8 s)
function djBanner(s,c,t){const D=DJ,b={s,c,t:t||1.5,T:t||1.5};if(!D.bq)D.bq=[];
 if(!D.banner||D.banner.s===s){D.banner=b;return}
 D.bq.push(b);if(D.bq.length>3)D.bq.shift()}
function djBannerNext(D){D.banner=null;const b=D.bq&&D.bq.shift();if(b){b.t=b.T=Math.min(b.T,1.4);D.banner=b}}
function djSnd(f){try{if(ac&&ac.state==='running')f(ac.currentTime+.01)}catch(e){}}
function djMiss(){const D=DJ;D.hype=Math.max(0,D.hype-(D.easy?2.2:3+.25*D.lvl));
 if(D.combo>=10&&D.save>0){D.save--;djFxT(-1,LL('FIILIS PELASTI KOMBON','VIBE SAVED THE COMBO'),'#7dff6a')}else D.combo=0;
 if(D.req&&D.req.kind==='s')D.req.got=0}
function djScore(n,q,off,note){const D=DJ,l=n.l,x=l>=0?djLx(l)+DJ_LW/2:400;n.h=q>0?1:2;n.q=q;D.sc+=q*n.w;
 const jt=(s,c,sub)=>{if(l>=0&&!note){D.jt={s,c,sub:sub||'',t:.6};return true}};
 if(l>=0){D.lf[l]=.22;D.lfc[l]=q<=0?'#ff5f7a':q>=.95?'#ffd84a':'#ffffff'}
 if(q<=0){D.nM++;djMiss();if(!jt(LL('Ohi','Miss'),'#ff5f7a'))djFxT(l,note||LL('OHI','MISS'),'#ff5f7a');return}
 const pf=q>=.95;pf?D.nP++:D.nG++;D.combo++;if(D.combo>D.maxC)D.maxC=D.combo;djVib();
 const base=Math.round(100*q*n.w*djMult()),bon=D.starOn?Math.round(base*(D.starHot?1.15:1)):0,dz=D.dropT>0?base:0;D.pts+=base+bon+dz;D.starPts+=bon;D.dropPts=(D.dropPts||0)+dz;D.cpop=.25;
 if(D.combo===25||D.combo===50||D.combo===100||D.combo===150||D.combo===200){djRing(400,DJ_HY,'#ffd84a',380,1);if(!D.banner||D.banner.t<.5)djBanner(LL('KOMBO '+D.combo+'!','COMBO '+D.combo+'!'),'#ffd84a',1);djBurst(400,DJ_HY,'#ffd84a',D.combo>=100?40:18,1)}
 djStarAdd(D.su*(pf?1:.5)*n.w);
 if(pf&&l>=0)djRing(x,DJ_HY,DJ_COL[l],150);
 D.hype=Math.min(100,D.hype+(pf?2.6:1.4)*Math.sqrt(n.w)*D.gain+(pf&&D.singT>0?.8:0));
 if(off!=null){D.lastOff=off;if(!pf)off<0?D.early++:D.late++}
 if(!jt(pf?LL('Täydellinen','Perfect'):LL('Hyvä','Good'),pf?'#ffd84a':'#fff',pf||off==null?'':off<0?LL('aikainen','early'):LL('myöhässä','late')))djFxT(l,note||(pf?LL('TÄYDELLINEN','PERFECT'):LL('HYVÄ','GOOD')+(off==null?'':off<0?LL(' · aikainen',' · early'):LL(' · myöhässä',' · late'))),pf?'#ffd84a':'#fff');
 djBurst(x,DJ_HY,l>=0?DJ_COL[l]:'#fff',pf?9:5);
 const r=D.req;if(r&&(r.kind==='s'||pf)&&++r.got>=r.need){D.req=null;D.rqT=R(7,11);D.reqOk++;djSfx('coin',.6);D.hype=Math.min(100,D.hype+10);D.pts+=500;djBanner(LL('Pyyntö täytetty! Lattia kiittää.','Request fulfilled! The floor thanks you.'),'#7dff6a',1.2)}}
// Kaistan painallus / vapautus (julkinen: djHit = djDown)
function djDown(l){const D=DJ;if(!D||D.ph!=='play'||!(l>=0&&l<4)||D.held[l])return;D.held[l]=1;D.press[l]=.15;
 if(D.mix)return;                                  // miksauksessa kaistanäppäimet säätävät tempoa
 const t=djNow()-djOff(),[wp,wg]=djWin();let n=null,roll=null;
 for(let i=D.ni;i<D.notes.length;i++){const m=D.notes[i];if(m.t>t+wg)break;if(m.h||m.l!==l)continue;
  if(m.ty==='r'){if(t>=m.t-wg&&t<=m.e+wg)roll=roll||m}else if(!m.hd&&Math.abs(m.t-t)<=wg){n=m;break}}
 if(n){const off=t-n.t,pf=Math.abs(off)<=wp;
  if(n.ty==='h'){n.hd=1;n.q0=pf?1:.6;n.off=off;D.lastOff=off;djFxT(l,pf?LL('PIDÄ!','HOLD!'):LL('PIDÄ · ','HOLD · ')+(off<0?LL('aikainen','early'):LL('myöhässä','late')),pf?'#ffd84a':'#fff');djBurst(djLx(l)+DJ_LW/2,DJ_HY,DJ_COL[l],5)}
  else djScore(n,pf?1:.6,off)}
 else if(roll){roll.cnt++;djBurst(djLx(l)+DJ_LW/2,DJ_HY,DJ_COL[l],3)}
 else if(t>D.t1-wg){D.tapsX=(D.tapsX||0)+1} /* K14: ylimääräinen napautus ikkunoiden ulkopuolella ohitetaan ilman rangaistusta */}
function djUp(l){if(DJ&&l>=0&&l<4)DJ.held[l]=0}
// Välilyönti: droppi, miksauksen crossfade tai suodinpyyhkäisy (pohjassa)
function djSpace(dn){const D=DJ;if(!D||D.ph!=='play')return;if(!dn){D.sp=0;return}if(D.sp)return;D.sp=1;D.spFx=.2;
 const t=djNow()-djOff(),[wp,wg]=djWin();
 if(D.mix){if(!D.mix.done&&Math.abs(t-D.mix.tb)<=wg*1.6)djMixJudge(t-D.mix.tb);return}
 for(let i=D.ni;i<D.notes.length;i++){const m=D.notes[i];if(m.t>t+.3)break;if(m.h)continue;
  if(m.ty==='x'&&Math.abs(m.t-t)<=wg*1.3){const off=t-m.t,pf=Math.abs(off)<=wp*1.2;D.dropOk++;djScore(m,pf?1:.6,off,pf?LL('DROPPI!!!','DROP!!!'):LL('DROPPI · ','DROP · ')+(off<0?LL('aikainen','early'):LL('myöhässä','late')));
   D.hype=Math.min(100,D.hype+(pf?12:6));djStarAdd(D.su*(pf?2:1));D.flash=.5;D.shake=.35;D.drop=pf?1.5:1;D.dropT=pf?5:3;djRing(400,300,'#fff',700,1);djRing(400,300,'#ffd84a',460,1);djBurst(400,150,'#fff',pf?70:30,1);djBanner(pf?LL('★ DROPPI! ★','★ DROP! ★'):LL('Droppi osui!','Drop hit!'),'#ffd84a',1.1);djSfx('whoosh',.7);djSnd(tt=>{kickS(tt);ohatS(tt)});djPuff(6);return}
  if(m.ty==='w'&&t>=m.t-.3&&t<=m.e)return}
 if(t>D.t1-wg)D.tapsX=(D.tapsX||0)+1}
function djPuff(n){const D=DJ;if(!D.V.smoke)return;for(let i=0;i<n&&D.sm.length<16;i++)D.sm.push({x:i%2?R(20,230):R(570,780),y:R(250,300),r:R(40,80),a:.5,vx:R(-12,12),vy:R(-22,-8)})}
// Setin hetket: 'phones' puhelinvalomeri (pidä kombo yllä → +fiilis), 'surf' yleisön käsillä kulkija, 'dog' lattialle karannut koira, 'ball' rantapallo, 'fog' savukonekohtaus
const DJ_EVS=['phones','surf','dog','ball','fog'];
function djEvStart(){const D=DJ,k=rnd(DJ_EVS),T=k==='phones'?7:k==='fog'?3:6,side=Math.random()<.5?0:1;D.evN++;D.evT=D.t+R(16,26);D.ev={k,t:T,T,side,c0:D.combo};
 const b={phones:[LL('📱 Puhelinvalomeri! Pidä kombo yllä','📱 Sea of phone lights! Keep the combo going'),'#9fe8ff'],surf:[LL('🏄 Joku nousi yleisön käsille!','🏄 Someone is crowd surfing!'),'#ff7ad1'],dog:[LL('🐕 Koira karkasi tanssilattialle!','🐕 A dog ran onto the dance floor!'),'#ffd84a'],ball:[LL('🏐 Rantapallo lentää yleisön yllä!','🏐 A beach ball flies over the crowd!'),'#4fc3ff'],fog:[LL('💨 Savukone sai kohtauksen','💨 The smoke machine had a fit'),'#cfc8ee']}[k];
 djBanner(b[0],b[1],1.3);if(k==='fog')djPuff(10);if(k!=='phones')D.hype=Math.min(100,D.hype+(k==='fog'?0:1.5))}
function djEvEnd(){const D=DJ,e=D.ev;D.ev=null;
 if(e.k==='phones'&&D.combo>=Math.min(8,e.c0+4)&&D.combo>0){D.evOk++;D.hype=Math.min(100,D.hype+4);D.pts+=300;djBanner(LL('Valomeri hohtaa – lattia kiittää! +4 fiilistä','The sea of lights glows – the floor thanks you! +4 vibe'),'#9fe8ff',1.3);djRing(400,300,'#9fe8ff',420,1)}}
function djMixJudge(te){const D=DJ,m=D.mix,[wp,wg]=djWin(),o=Math.abs(m.off);m.done=1;
 const qp=o<.06?1:o<.14?.6:0,qt=te==null?0:Math.abs(te)<=wp*1.2?1:Math.abs(te)<=wg*1.3?.6:.2,q=m.q=qp*.6+qt*.4;D.mixN++;D.mixSum+=q;
 djStarAdd(q>=.84?.07:q>=.45?.03:0);
 if(q>=.45&&m.nx&&D.segs[D.k]){const f=djFloor(),ce=djEnergy(D.segs[D.k].tr),ne=djEnergy(m.nx.tr);
  if(f.k!=='hot'?ne>ce+2:ne>=ce-4){D.rdMix++;D.hype=Math.min(100,D.hype+4);D.pts+=300;djFxT(-1,LL('LATTIA LUETTU · biisivalinta osui','FLOOR READ · the track choice landed'),'#4fc3ff')}} // K13: lattialuku
 if(q>=.84){D.mixOk++;D.hype=Math.min(100,D.hype+16);D.pts+=800*djMult()*(D.starOn?2:1);D.starOn&&(D.starPts+=800*djMult());D.combo+=5;if(D.combo>D.maxC)D.maxC=D.combo;djBanner(LL('SAUMATON MIKSAUS!','SEAMLESS MIX!'),'#7dff6a');djBurst(400,200,'#fff',40,1);djPuff(4)}
 else if(q>=.45){D.hype=Math.min(100,D.hype+5);D.pts+=300;djBanner(qp<1?LL('Ihan ok miksaus – tahdit vähän laukkasivat','Decent mix – the beats galloped a little'):te==null?LL('Ihan ok – crossfader unohtui','Decent – you forgot the crossfader'):LL('Ihan ok miksaus – '+(te<0?LL('aikainen','early'):'myöhäinen')+' vaihto','Decent mix – '+(te<0?'early':'late')+' switch'),'#ffd84a')}
 else{djSfx('scratch',.8);D.wrecks++;D.hype=Math.max(0,D.hype-20);D.combo=0;D.shake=.6;djBanner(LL('JUNAONNETTOMUUS! Potkut kolisevat ristiin.','TRAIN WRECK! The kicks clatter against each other.'),'#ff5f7a',1.8);djSnd(tt=>{for(let i=0;i<4;i++){kickS(tt+i*.13);snareS(tt+.06+i*.17)}fxS(tt)})}}

// ---------- K13: hittien tunnistus ja lattialuku ----------
// Hitti: oma julkaistu biisi, jonka laatu on kunnossa, joka on ehtinyt kiertää (vähintään 3 viikkoa) ja jolla on faneja. Yleisö tunnistaa sen ja laulaa mukana (10 s).
function djHitStr(tr){try{if(!tr||!Array.isArray(S.tracks)||!S.tracks.includes(tr))return 0;const fans=+S.fans||0,age=Math.max(0,(+S.week||1)-(+tr.week||1)),q=+tr.q||0;
 if(q<52||age<3||fans<120)return 0;const v=Math.max(0,Math.min(1,(q-45)/45))*Math.min(1,.3+fans/2500)*Math.min(1,.4+age/10);return isFinite(v)?v:0}catch(e){return 0}}
function djHitSing(sg){const D=DJ,h=sg.hit||.4;D.hitN++;D.singT=10;D.hype=Math.min(100,D.hype+4+8*h);const p=Math.round(250*h);D.pts+=p;D.hitPts+=p;
 djBanner(LL('🎤 Yleisö tunnistaa ”'+String(sg.tr.name||'').slice(0,22)+'”! Laulavat mukana','🎤 The crowd knows “'+String(sg.tr.name||'').slice(0,22)+'”! Singing along'),'#ff7ad1',2);djRing(400,300,'#ff7ad1',460,1);djBurst(400,160,'#ff7ad1',22,1);djSfx('heart',.8)}
// Lattian tila ja suositus: viileä → nosta, lämmin → rakenna, kuuma → ratsasta (henki, kombo)
function djFloor(){const D=DJ,h=D.hype,s=D.rdS,tr=s&&s.length>=3?(h-s[0])/s.length:0;return{k:h<35?'cold':h>=75?'hot':'warm',h,tr}}
function djRead(){const D=DJ,f=djFloor(),sg=D.segs[D.k];
 if(D.mix&&sg&&D.mix.nx&&!D.mix.done){const ce=djEnergy(sg.tr),ne=djEnergy(D.mix.nx.tr),up=ne>ce+2,want=f.k==='hot'?LL('pitää tason','hold the level'):LL('nostaa energiaa','lift the energy');
  return{e:up?'↗':ne<ce-4?'↘':'→',c:'#4fc3ff',t:LL('Seuraava biisi '+(up?'kovempi':ne<ce-4?'rauhallisempi':'samaa tasoa')+' · lattia haluaa '+want,'Next track is '+(up?'harder':ne<ce-4?'calmer':'the same level')+' · the floor wants to '+want)}}
 if(f.k==='cold')return{e:'🥶',c:'#ff7a8a',t:f.tr<-.4?LL('Lattia hyytyy – osu täydellisiä, täytä pyyntö','The floor is cooling – hit perfects, fill the request'):LL('Lattia viileä – kombo ja täydelliset lämmittävät','The floor is cool – combos and perfects warm it up')};
 if(f.k==='hot')return{e:'🔥',c:'#ffd84a',t:D.star>=DJ_STAR_MIN&&!D.starOn?LL('Kuuma lattia – herätä henki NYT: bonus +15 %','Hot floor – awaken the spirit NOW: bonus +15 %'):LL('Lattia kuuma – pidä kombo yllä','The floor is hot – keep the combo going')};
 return{e:'🙂',c:'#b6ff9a',t:f.tr>.4?LL('Lattia lämpenee – jatka samaan malliin','The floor is warming up – keep it up'):LL('Lattia lämmin – droppi ja pyynnöt nostavat','The floor is warm – drops and requests lift it')}}
function djReadTick(dt){const D=DJ,t=D.t;
 if((D.rdT-=dt)<=0){D.rdT=1;D.rdS.push(D.hype);if(D.rdS.length>6)D.rdS.shift()}
 // käännös: lattia romahtaa alle 30 ja nousee takaisin yli 55:n 18 sekunnissa
 if(D.hype<30){if(!D.rdLo)D.rdLo=t}
 else if(D.rdLo){if(D.hype>=55){if(t-D.rdLo<=18&&D.rdN<3){D.rdN++;D.hype=Math.min(100,D.hype+5);D.pts+=400;djBanner(LL('LATTIA KÄÄNNETTY! Väki palaa tanssimaan','FLOOR TURNED AROUND! The crowd is back'),'#7dff6a',1.6);djRing(400,300,'#7dff6a',480,1);djBurst(400,160,'#7dff6a',26,1);djSfx('pop',.9)}D.rdLo=0}
  else if(t-D.rdLo>18)D.rdLo=0}}
function djReadDraw(){const D=DJ,g=cx;if(!D||D.ph!=='play')return;const mb=djMb(),r=djRead();if(!r)return;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.9;g.fillStyle='rgba(8,6,14,.72)';g.beginPath();g.roundRect(588,134,194,mb?44:38,8);g.fill();g.strokeStyle=r.c;g.lineWidth=1.5;g.stroke();g.globalAlpha=1;
 g.font='700 '+(mb?12.5:10)+'px system-ui,sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillStyle=r.c;g.fillText(LL('LATTIALUKU ','FLOOR READ ')+r.e,596,mb?146:145);
 g.font='600 '+(mb?12.5:10)+'px system-ui,sans-serif';g.fillStyle='#e6e0ff';const lines=[''];
 for(const w of String(r.t).split(' ')){const cur=lines[lines.length-1],tst=cur?cur+' '+w:w;if(!cur||g.measureText(tst).width<=180)lines[lines.length-1]=tst;else lines.push(w)}
 if(lines.length>2){lines.length=2;lines[1]=lines[1].replace(/\s*\S*$/,'')+'…'}
 lines.forEach((l,i)=>g.fillText(l,596,(mb?162:158)+i*(mb?14:11)));g.restore()}

// ---------- Päivitys ----------
function djFxUpd(dt){const D=DJ;D.singT=Math.max(0,(D.singT||0)-dt);
 if(D.jt&&(D.jt.t-=dt)<=0)D.jt=null;
 for(let i=0;i<4;i++){D.press[i]=Math.max(0,D.press[i]-dt);D.lf[i]=Math.max(0,D.lf[i]-dt);D.pos[i]+=(D.perm[i]-D.pos[i])*Math.min(1,dt*9)}
 for(let i=0;i<8;i++)D.spec[i]*=Math.max(0,1-dt*6);
 D.dropT=Math.max(0,(D.dropT||0)-dt);D.cpop=Math.max(0,(D.cpop||0)-dt);
 {const vu=D.vu||(D.vu=[0,0]),vp=D.vp||(D.vp=[0,0]),on=D.ph==='play'?1:.2,l0=Math.min(1,((.1+.5*D.hype/100)*(.75+.25*Math.abs(Math.sin(D.vt*8.3)))+D.spec[0]*.3+D.spec[6]*.2+D.drop*.2)*on);
  for(let i=0;i<2;i++){const l=Math.min(1,l0*(i?.93+.07*Math.sin(D.vt*5.1):1));vu[i]+=(l-vu[i])*Math.min(1,dt*(l>vu[i]?16:5));vp[i]=Math.max(vu[i],vp[i]-dt*.35)}}
 D.drop=Math.max(0,D.drop-dt);D.starFl=Math.max(0,(D.starFl||0)-dt*1.5);
 let j=0;for(const r of D.rg){r.r+=r.v*dt;if((r.t-=dt*(r.big?1.1:3))>0)D.rg[j++]=r}D.rg.length=j;
 if(D.starOn&&!djRfx()&&Math.random()<dt*22&&D.ember.length<40)D.ember.push({x:DJ_X0+R(0,DJ_LW*4),y:H-40,vy:R(50,130),t:R(.8,1.6),c:Math.random()<.5?'#7dff6a':'#ffd84a'});
 j=0;for(const e of D.ember)if((e.t-=dt)>0){e.y-=e.vy*dt;e.x+=Math.sin(e.y*.05)*20*dt;D.ember[j++]=e}D.ember.length=j;
 D.spFx=Math.max(0,D.spFx-dt);D.shake=Math.max(0,D.shake-dt);D.flash=Math.max(0,D.flash-dt);
 if(D.banner){D.banner.t-=dt;if(D.banner.t<=0||(D.bq&&D.bq.length&&D.banner.T-D.banner.t>=.8))djBannerNext(D)}
 else if(D.bq&&D.bq.length)djBannerNext(D);
 j=0;for(const f of D.fx)if((f.t-=dt)>0)D.fx[j++]=f;D.fx.length=j;
 j=0;for(const q of D.pt)if((q.t-=dt)>0){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;D.pt[j++]=q}D.pt.length=j;
 j=0;for(const s of D.sm)if((s.a-=dt*.12)>0){s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*14;D.sm[j++]=s}D.sm.length=j}
function updDJ(dt){const D=DJ,p=P;p.time+=dt;D.vt+=dt;djFxUpd(dt);
 if(D.ph==='pick'){if(!dlg)djSetDlg();return}
 if(D.ph==='res'){if(!dlg)djFinish();return}
 // kello: AudioContext kun se käy, muuten dt-kertymä
 if(ac&&ac.state==='running'){const a=ac.currentTime-D.a0;if(!D.sync&&Math.abs(a-D.t)>.25)D.a0=ac.currentTime-D.t;D.sync=1;D.t=ac.currentTime-D.a0}else{D.sync=0;D.t+=dt}
 const t=D.t,tj=t-djOff(),[wp,wg]=djWin();
 p.sek=Math.max(0,p.sek-dt*.8);D.sway=p.sek>25?Math.min(10,(p.sek-25)/5):0;
 // biisin vaihto: seuraava biisi lähtee tasan edellisen viimeiseltä iskulta
 let sg=D.segs[D.k];
 if(D.k<D.segs.length-1&&t>=sg.tb-.05){sg=D.segs[++D.k];vol=1;play(sg.tr);D.a0=nextT-sg.t0;D.gain=djGain(sg);D.si=-1}
 // spektri askelista
 const si=Math.floor((t-sg.t0)/sg.d);
 if(si!==D.si&&si>=0){D.si=si;const sc=sg.sc,i=si%sc.len,S8=D.spec;if(sc.K[i])S8[0]=1;if(sc.B[i]){S8[1]=1;S8[2]=Math.max(S8[2],.6)}
  if(sc.L[i]>=0){const b=2+Math.min(3,sc.L[i]>>1);S8[b]=1;S8[b+1]=Math.max(S8[b+1],.5)}if(sc.S[i])S8[6]=1;if(sc.H[i])S8[7]=Math.max(S8[7],.8);if(sc.X[i])S8[5]=1}
 // miksaus: tahdista tuleva levy (kaistanäppäimet), sitten välilyönti vaihtoiskulle
 if(!D.mix&&!sg.mx&&t>=sg.tm&&D.segs[D.k+1]){sg.mx=1;const nx=D.segs[D.k+1],db=Math.abs(nx.bpm-sg.bpm),sgn=Math.random()<.5?-1:1,ez=D.easy?.6:1;
  D.mix={tb:sg.tb,bl:sg.d*4,off:sgn*Math.min(.46,.2+.04*D.lvl+db*.02)*ez,drift:sgn*(.012+db*.005+.006*D.lvl)*ez,done:0,q:0,nx,tick:0};
  D.warn=null;djBanner(LL('Miksaus: tahdista levyt!','Mix: beatmatch the decks!'),'#4fc3ff',1.1)}
 if(D.mix){const m=D.mix;
  if(!m.done){const nd=(D.held[2]||D.held[3]?1:0)-(D.held[0]||D.held[1]?1:0);
   m.off=Math.max(-.5,Math.min(.5,m.off+(m.drift+(p.sek>40?Math.sin(t*2.3)*(p.sek-40)/60*.1:0)+nd*.5)*dt));
   const tk=Math.floor((t-m.tb)/m.bl-m.off);if(tk!==m.tick){m.tick=tk;djSnd(tt=>ohatS(tt))}
   if(tj>m.tb+wg*1.6)djMixJudge(null)}
  else if(t>m.tb+1)D.mix=null}
 // nuottien ohitukset, pidot, rullaukset, pyyhkäisyt
 while(D.ni<D.notes.length&&D.notes[D.ni].h)D.ni++;
 for(let i=D.ni;i<D.notes.length;i++){const n=D.notes[i];if(n.t>tj+.05)break;if(n.h)continue;
  if(n.ty==='t'){if(tj>n.t+wg)djScore(n,0)}
  else if(n.ty==='x'){if(tj>n.t+wg*1.3){djSfx('glitch',.5);djScore(n,0,null,LL('DROPPI LÄSSÄHTI','DROP FIZZLED'));D.hype=Math.max(0,D.hype-6)}}
  else if(n.ty==='h'){
   if(!n.hd){if(tj>n.t+wg)djScore(n,0)}
   else{const fr=Math.min(1,(tj-n.t)/(n.e-n.t));D.hype=Math.min(100,D.hype+dt*1.2);
    if(tj>=n.e-.1||(!D.held[n.l]&&fr>=.88))djScore(n,n.q0,null,n.q0>=.95?LL('TÄYDELLINEN PITO','PERFECT HOLD'):LL('HYVÄ PITO','GOOD HOLD'));
    else if(!D.held[n.l]){const q=n.q0*(.25+.5*fr);if(fr<.5){n.h=2;n.q=q;D.sc+=q*n.w;D.nM++;djMiss();djFxT(n.l,LL('IRTI LIIAN AIKAISIN','RELEASED TOO EARLY'),'#ff5f7a')}else djScore(n,q,null,LL('melkein loppuun','almost to the end'))}
    else if(Math.random()<dt*20)djBurst(djLx(n.l)+DJ_LW/2,DJ_HY,DJ_COL[n.l],1)}}
  else if(n.ty==='r'){if(tj>n.e+wg){const fr=n.cnt/n.need;djScore(n,fr>=1?1:fr>=.5?.6:0,null,fr>=1?LL('RULLAUS!','ROLL!'):fr>=.5?LL('rullaus jäi vajaaksi','roll fell short'):LL('RULLAUS OHI','ROLL MISSED'))}}
  else if(n.ty==='w'){if(D.sp&&tj>=n.t&&tj<=n.e){n.acc+=dt;if(Math.random()<dt*14)djSnd(tt=>fxS(tt))}
   if(tj>=n.e){const fr=n.acc/((n.e-n.t)*.8);djScore(n,fr>=1?1:fr>=.45?.6:0,null,fr>=1?LL('SUODIN AUKI!','FILTER OPEN!'):fr>=.45?LL('suodin puolittain','filter half open'):LL('SUODIN UNOHTUI','FILTER FORGOTTEN'))}}}
 // lattia: hiipuu itsestään, tyhjä lattia = ihmiset lähtevät
 if(t>D.t1&&!D.mix){D.hype=Math.max(0,D.hype-dt*(.45+.1*D.lvl));D.fSum+=D.hype*dt;D.fT+=dt;
  const ti=Math.max(0,Math.min(2,Math.floor((t-D.t1)/Math.max(1,D.end-D.t1)*3)));D.th[ti]+=D.hype*dt;D.tn[ti]+=dt} // setin kolmannekset: alku, nousu, huippu
 // toivebiisi: kun eturivin pyytämä biisi alkaa, lattia villiintyy
 if(D.wish&&!D.wishHit&&D.list.length>1&&sg.tr===D.wish&&t>Math.max(sg.t0,D.t1)+(D.k===0?Math.min(7,Math.max(.4,(sg.tm-Math.max(sg.t0,D.t1))*.4)):.4)&&!D.mix){ /* K15: setin ensimmäinen biisi: huuto vasta alun jälkeen (ei "Seuraavana lavalla" -bannerin ja hitin tunnistuksen päälle) */D.wishHit=1;D.hype=Math.min(100,D.hype+8);D.pts+=300;djBanner(LL('Toivebiisi! Eturivi villiintyy.','Requested track! The front row goes wild.'),'#ffd84a',1.5);djRing(400,300,'#ffd84a',500,1);djBurst(400,150,'#ffd84a',24,1)}
 if(sg.hit&&!sg.hitDone&&t>Math.max(sg.t0,D.t1)+.5&&!D.mix){sg.hitDone=1;djHitSing(sg)} // K13: oma hitti tunnistetaan
 if(t>D.t1)djReadTick(dt);
 if(D.starOn&&!D.mix){D.star-=dt/(DJ_STAR_SEC*(1));if(D.star<=0){D.star=0;D.starOn=0;djBanner(LL('Metsän henki laantui – osumat lataavat mittarin uudelleen!','The Forest Spirit subsided – hits recharge the meter again!'),'#9a8fc4',1.3)}}
 else if(!D.starOn&&D.star<DJ_STAR_MIN)D.starRdy=0;
 if(D.hype<15)D.gone=Math.min(1,D.gone+dt*.07);else if(D.hype>35)D.gone=Math.max(0,D.gone-dt*.05);
 if(D.gone>D.goneMax)D.goneMax=D.gone;
 // yleisön pyynnöt
 if(D.req){if((D.req.tl-=dt)<=0){D.req=null;D.rqT=R(7,11);D.reqFail++;D.hype=Math.max(0,D.hype-5);djBanner(LL('Pyyntö jäi täyttämättä – eturivi mutisee.','Request unfulfilled – the front row grumbles.'),'#ff5f7a',1.2)}}
 else if(!D.mix&&t>D.rqT&&t<D.end-9&&t<sg.tm-4){const s=Math.random()<.55;
  D.req=s?{kind:'s',txt:rnd([LL('”Kädet ilmaan!”','“Hands in the air!”'),LL('”Älä päästä irti!”','“Don\'t let go!”'),LL('”Anna palaa!”','“Bring the heat!”')]),need:5+D.lvl,got:0,tl:9,T:9}
   :{kind:'p',txt:rnd([LL('”Tiukempaa!”','“Tighter!”'),LL('”Naulaa ne iskut!”','“Nail those hits!”'),LL('”Lisää tarkkuutta, velho!”','“More precision, wizard!”')]),need:3+(D.lvl>>1),got:0,tl:10,T:10}}
 // yleisön huuto: kuuma lattia huutaa artistin nimeä (enintään 3 kertaa / setti, pieni fiilispotku)
 if(djPc()&&t>(D.chT??1e9)&&D.chN<3&&!D.mix&&!D.banner&&!D.req&&D.hype>=72){D.chN++;D.chT=t+R(40,55);D.hype=Math.min(100,D.hype+2);D.pts+=150;const a=djArt();djBanner(LL('🗣️ ”'+a+'! '+a+'!”','🗣️ “'+a+'! '+a+'!”'),'#ff7ad1',1.5);djRing(400,300,'#ff7ad1',420,1)}
 // setin hetket: pieniä yleisön tapahtumia (enintään 4 / setti, vain rauhallisissa kohdissa)
 if(D.ev){if((D.ev.t-=dt)<=0)djEvEnd()}
 else if(!D.mix&&!D.req&&!D.banner&&D.evN<4&&t>D.evT&&t<D.end-9&&t<sg.tm-5)djEvStart();
 // sekavuus: kaistat vaihtavat paikkaa – aina varoituksen jälkeen
 if(D.warn){if((D.warn.t-=dt)<=0){const{a,b}=D.warn;[D.perm[a],D.perm[b]]=[D.perm[b],D.perm[a]];D.warn=null}}
 else if(!D.easy&&!D.mix&&t>D.t1){D.swT-=dt;const i=D.perm.findIndex((v,k)=>v!==k);
  if(p.sek<55&&i>=0)D.warn={a:i,b:D.perm.indexOf(i),t:1.2};
  else if(p.sek>60&&D.swT<=0){const a=Math.floor(R(0,4)),b=(a+1+Math.floor(R(0,3)))%4;D.warn={a,b,t:1.4};D.swT=p.sek>80?4.5:7.5}}
 // savukone
 if((D.smT-=dt)<=0){D.smT=R(2.5,5);if(D.hype>45)djPuff(2)}
 if(t>D.end)djResults()}

// ---------- Lopputulos ----------
// Valmentajan vinkit: valitaan kaksi osuvinta heikkoutta setin tilastoista
function djTips(D,p,acc,floor,arc){const t=[];
 if(D.early>=6&&D.early>D.late*2)t.push(LL('Painoit usein liian aikaisin: odota, että nuotti on kehyksessä. Tarvittaessa laske ajoituskorjausta.','You often pressed too early: wait until the note is in the frame. Lower the timing offset if needed.'));
 if(D.late>=6&&D.late>D.early*2)t.push(LL('Osuit usein myöhässä: nosta ajoituskorjausta settilistassa (+20…+60 ms).','You often hit late: raise the timing offset in the set list (+20…+60 ms).'));
 if(D.wrecks>0)t.push(LL('Miksauksessa D/F hidastaa ja J/K nopeuttaa tulevaa levyä. Tahdista iskut päällekkäin ennen välilyöntiä.','In a mix, D/F slows down and J/K speeds up the incoming record. Line up the kicks before pressing Space.'));
 if(D.dropN&&D.dropOk<D.dropN)t.push(LL('Dropit: paina välilyöntiä juuri silloin, kun keltainen palkki koskee viivaa.','Drops: press Space exactly when the yellow bar touches the line.'));
 if((p.sek||0)>45)t.push(LL('Sekavuus haittasi: vesi ja chill-teltta ennen settiä pitävät kaistat paikallaan.','Confusion got in the way: water and the chill tent before the set keep the lanes in place.'));
 if(D.goneMax>.3)t.push(LL('Lattia hyytyi, koska väki lähti kesken. Pidä kombo yllä ja täytä yleisön pyynnöt.','The floor went cold because people left mid-set. Keep your combo up and fulfill the crowd\'s requests.'));
 if(arc<.4&&D.tn[2]>1&&acc>=.4)t.push(LL('Setti ei kasvanut loppua kohti. Laita energisin biisi viimeiseksi ja aloita rauhallisemmin.','The set didn\'t build toward the end. Put the most energetic track last and start more calmly.'));
 if(D.reqFail>D.reqOk&&D.reqFail>=2)t.push(LL('Yleisön pyynnöt jäivät täyttämättä – katso vasemman reunan kehotus ja osu sen mukaan.','Crowd requests went unfulfilled – check the prompt on the left edge and hit accordingly.'));
 if(!D.starN&&acc>=.3)t.push(LL('Metsän henki jäi herättämättä. Paina E, kun mittari on yli kolmanneksen.','You never awakened the Forest Spirit. Press E when the meter is over a third.'));
 if(D.wish&&D.list.length>1&&!D.list.includes(D.wish)&&t.length<2)t.push(LL('Eturivin toivebiisi jäi soittamatta: toive tuo lattialle lisää kuumuutta.','The front row\'s requested track went unplayed: a request brings more heat to the floor.'));
 if(!t.length)t.push(acc>=.9?LL('Ei huomautettavaa. Kovaa työtä – kokeile seuraavaksi vauhdikkaampaa nuottinopeutta!','Nothing to criticize. Hard work – next, try a faster note speed!'):LL('Tarkkuus kasvaa harjoituksella: kokeile nuottinopeutta tai ajoituskorjausta.','Accuracy grows with practice: try adjusting the note speed or timing offset.'));
 return LL('<br><b>Valmentajan vinkki:</b> ','<br><b>Coach\'s tip:</b> ')+t.slice(0,2).join(' ')}
function djResults(){const D=DJ,p=P,st=djStats(),n=D.segs.length,c01=v=>isFinite(v)?Math.max(0,Math.min(1,v)):0;
 for(const m of D.notes)if(!m.h){m.h=2;D.nM++}
 const acc=c01(D.sc/Math.max(1,D.max+.2*D.ghost)),floor=c01(D.fT>0?D.fSum/D.fT/100:.3),mix=c01(D.mixN?D.mixSum/D.mixN:acc),cf=c01(D.maxC/Math.max(1,D.cnt));
 // setin kaari: alku → nousu → huippu. Palkitaan, jos lattia kuumenee loppua kohti eikä romahda missään vaiheessa (enintään +0,05)
 const th=D.th.map((v,i)=>D.tn[i]>1?c01(v/D.tn[i]/100):0);let arc=0;
 if(D.tn[2]>1&&D.tn[0]>1){if(th[2]>=th[0]+.05)arc+=.4;if(th[2]>=th[1]-.03&&th[2]>=.55)arc+=.4;if(Math.min(...th)>=.25)arc+=.2}
 const arcB=.05*arc*(.3+.7*acc);
 let perf=.5+.55*acc+.2*floor+.1*mix+.07*cf+D.setB*(.3+.7*acc)+arcB-.05*c01(D.goneMax);
 if(D.easy)perf=Math.min(perf,1.2);perf=isFinite(perf)?Math.max(.5,Math.min(1.4,perf)):.55;
 const grade=perf>=1.3?'S':perf>=1.15?'A':perf>=1?'B':perf>=.85?'C':perf>=.7?'D':'E';
 p.acc=acc;p.perf=perf;
 p.dj={grade,acc,perf,score:D.pts,combo:D.maxC,notes:D.cnt,perfect:D.nP,good:D.nG,miss:D.nM,mixes:D.mixOk,mixN:D.mixN,wrecks:D.wrecks,drops:D.dropOk,dropN:D.dropN,
  reqs:D.reqOk,floor,arc,th,wish:!!D.wishHit,left:Math.round(c01(D.goneMax)*100),tracks:n,easy:D.easy,venue:D.ven,stars:D.starN,starPts:Math.round(D.starPts),events:D.evN||0,eventsOk:D.evOk||0,dropPts:Math.round(D.dropPts||0),hits:D.hitN||0,hitPts:Math.round(D.hitPts||0),turns:D.rdN||0,reads:D.rdMix||0,hotSpirit:D.hotN||0};
 st.sets++;st.best=Math.max(st.best,D.pts);st.maxCombo=Math.max(st.maxCombo,D.maxC);st.mixes+=D.mixOk;st.wrecks+=D.wrecks;st.drops+=D.dropOk;st.stars+=D.starN;st.evs+=D.evN||0;st.hits=(st.hits||0)+(D.hitN||0);st.turns=(st.turns||0)+(D.rdN||0);
 if(!st.bestGrade||DJ_GRADES.indexOf(grade)<DJ_GRADES.indexOf(st.bestGrade))st.bestGrade=grade;
 st.last={grade,acc:Math.round(acc*100),score:D.pts,week:S.week};
 emit('djEnd',p.dj);
 D.ph='res';D.held.fill(0);D.sp=0;D.starOn=0;D.mix=null;D.req=null;D.warn=null;D.bq=[];D.banner=null;D.ev=null;if(st.autoEasy){st.autoEasy=0;st.easy=false}
 if(perf>=1)djBurst(400,120,'#fff',80,1);djSfx(perf>=1.15?'ach':perf>=1?'fame':'click',.8);
 const pc=v=>Math.round(v*100)+' %',row=(a,b)=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>';
 const GT={S:1.3,A:1.15,B:1,C:.85,D:.7},gi=DJ_GRADES.indexOf(grade),ng=gi>0?DJ_GRADES[gi-1]:null,lgo=djLogoHtml(40);
 openDlg({title:LL('🎧 '+esc(djArt())+' – setti soitettu!','🎧 '+esc(djArt())+' – set played!'),text:(lgo?'<div style="float:left;margin:0 10px 4px 0">'+lgo+'</div>':'')+'<span class="djgrade">'+grade+'</span>'+{S:LL('Metsä muistaa tämän yön. Joku itki onnesta kaiuttimen vieressä.','The forest will remember this night. Someone cried with joy next to a speaker.'),A:LL('Kova setti! Lattia tärisi vielä viimeisen iskun jälkeen.','Hell of a set! The floor kept shaking after the last hit.'),B:LL('Kelpo veto – jalat liikkuivat ja kädet nousivat.','Solid performance – feet moved and hands went up.'),C:LL('Ihan ok. Muutama lähti hakemaan makkaraa kesken biisin.','Pretty okay. A few wandered off for sausages mid-track.'),D:LL('Vähän haparointia. Onneksi oli pimeää.','A bit of fumbling. Luckily it was dark.'),E:LL('No… ainakin levyt pyörivät.','Well… at least the records were spinning.')}[grade]
  +'<table class="djres">'+row(LL('Tarkkuus','Accuracy'),pc(acc)+' <small>('+D.nP+LL(' täydellistä · ',' perfect · ')+D.nG+LL(' hyvää · ',' good · ')+D.nM+LL(' ohi)</small>',' missed)</small>'))
  +row(LL('Pisin kombo','Longest combo'),D.maxC+' / '+D.cnt)+row(LL('Ajoitus','Timing'),D.early+LL(' aikaista · ',' early · ')+D.late+LL(' myöhäistä',' late'))
  +(n>1?row(LL('Miksaukset','Mixes'),D.mixOk+' / '+D.mixN+LL(' saumatonta',' seamless')+(D.wrecks?' · '+D.wrecks+LL(' junaonnettomuutta',' train wrecks'):'')):'')
  +(D.dropN?row(LL('Dropit','Drops'),D.dropOk+' / '+D.dropN+(D.dropPts>0?' <small>(+'+Math.round(D.dropPts).toLocaleString(LL('fi','en'))+LL(' droppibonusta)',' drop bonus)'):'')):'')+(D.evN?row(LL('Yleisön hetket','Crowd moments'),D.evN+(D.evOk?' <small>('+D.evOk+LL(' onnistui)',' nailed)'):'')):'')+(D.reqOk+D.reqFail?row(LL('Yleisön pyynnöt','Crowd requests'),D.reqOk+' / '+(D.reqOk+D.reqFail)):'')
  +row(LL('🌲 Metsän henki','🌲 Forest Spirit'),D.starN?D.starN+LL(' × herätetty · +',' × awakened · +')+Math.round(D.starPts).toLocaleString(LL('fi','en'))+LL(' bonuspistettä',' bonus points'):LL('ei herätetty <small>(osumat lataavat mittaria, herätys: E)</small>','not awakened <small>(hits charge the meter, awaken with E)</small>'))
  +(D.hitN||D.rdN||D.rdMix?row(LL('Lattialuku','Floor reading'),(D.hitN?LL('🎤 '+D.hitN+' hittiä tunnistettiin','🎤 '+D.hitN+' hit'+(D.hitN>1?'s':'')+' recognised'):'')+(D.hitN&&(D.rdN||D.rdMix)?' · ':'')+(D.rdN?LL('lattia käännetty '+D.rdN+' ×','floor turned '+D.rdN+' ×'):'')+(D.rdN&&D.rdMix?' · ':'')+(D.rdMix?LL('biisivalinta osui '+D.rdMix+' ×','track choice landed '+D.rdMix+' ×'):'')):'')
  +row(LL('Lattia keskimäärin','Average floor'),pc(floor)+(D.goneMax>.15?LL(' <small>(väkeä valui pois)</small>',' <small>(people drained away)</small>'):''))
  +(D.tn[2]>1?row(LL('Setin kaari','Set arc'),'<span style="letter-spacing:2px">'+th.map(v=>'▁▂▃▄▅▆▇█'[Math.round(v*7)]).join(' ')+'</span> <small>'+(arc>=.8?LL('kaari kunnossa ✓','arc in good shape ✓'):arc>=.4?LL('melkein kaari','almost an arc'):LL('litteä tai laskeva','flat or falling'))+(arcB>=.005?' · +'+arcB.toFixed(2).replace('.',LL(',','.'))+LL(' kertoimeen',' to the multiplier'):'')+'</small>'):'')
  +(D.wish&&D.list.includes(D.wish)?row(LL('Toivebiisi','Requested track'),D.wishHit?LL('soitettu ✓','played ✓'):LL('soitettu','played')):'')
  +row(LL('Pisteet','Score'),Math.round(D.pts).toLocaleString(LL('fi','en')))
  +row(LL('Palkkiokerroin','Pay multiplier'),'×'+perf.toFixed(2).replace('.',LL(',','.'))+(D.easy?LL(' <small>(helppo tila)</small>',' <small>(easy mode)</small>'):''))
  +(ng&&GT[ng]!=null&&!D.easy?row(LL('Seuraava arvosana','Next grade'),ng+' <small>('+LL('vielä +','still +')+Math.max(0,GT[ng]-perf).toFixed(2).replace('.',LL(',','.'))+LL(' kertoimeen)',' to the multiplier)')+'</small>'):'')+'</table>'+djTips(D,p,acc,floor,arc),
  opts:[{t:LL('Kumarra ja poistu lavalta','Take a bow and leave the stage'),fn:djFinish}]})}
function djFinish(){const D=DJ;if(!D||D.fin)return;D.fin=1;try{cv.style.touchAction=''}catch(e){}endParty('set')}

// ---------- Piirto: esirenderöidyt spritet ----------
function djSprites(){if(DJ_SPR.vig)return;
 DJ_COL.forEach((c,i)=>{DJ_SPR['glow'+i]=spr(128,128,g=>glow(g,64,64,64,c+'aa'))});
 // nuottien hännät, kaistan hohto ja reunavinjetit
 DJ_COL.forEach((c,i)=>{
  DJ_SPR['tr'+i]=spr(DJ_LW-20,60,g=>{const gr=g.createLinearGradient(0,0,0,60);gr.addColorStop(0,c+'00');gr.addColorStop(1,c+'99');g.fillStyle=gr;g.fillRect(0,0,DJ_LW-20,60)});
  DJ_SPR['ln'+i]=spr(DJ_LW-6,200,g=>{const gr=g.createLinearGradient(0,0,0,200);gr.addColorStop(0,c+'00');gr.addColorStop(1,c+'55');g.fillStyle=gr;g.fillRect(0,0,DJ_LW-6,200)})});
 [['vig','0,0,0',.5],['vigG','125,255,106',.4]].forEach(([k,c,a])=>{DJ_SPR[k]=spr(W,H,g=>{const gr=g.createRadialGradient(400,260,190,400,260,520);gr.addColorStop(0,'rgba('+c+',0)');gr.addColorStop(1,'rgba('+c+','+a+')');g.fillStyle=gr;g.fillRect(0,0,W,H)})})}

// ---------- Piirto ----------
function drawDJ(){
 const D=DJ,g=cx,p=P,t=D.t,play=D.ph==='play',sg=D.segs[D.k],bl=sg?sg.d*4:.405,bp=play?(t-(sg?sg.t0:0))/bl:D.vt/.405,bf=bp-Math.floor(bp),pulse=1-bf,
  jump=Math.abs(Math.sin(bp*Math.PI)),hy=D.hype/100,sek=p.sek||0,wob=sek>45?Math.min(1,(sek-45)/45):0;
 djSprites();djLayout();
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
 const mb=djMb(),rfx=djRfx();
 const label=mb?(s,x,y,z,c)=>DJ_LAB(s,x,y,Math.max(z||13,12.5),c):DJ_LAB; // kanvas skaalautuu puhelimella ~0,5×: pienet tekstit vähintään 12,5
 g.clearRect(0,0,W,H);if(!play)return; // K89: paikka, yleisö ja lava ovat 3D:tä (proto3d/gig.js), tässä vain kaistat ja mittarit niiden päällä
 const dr=Math.min(1,D.drop);
 {const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(12,7,30,.5)');q.addColorStop(.35,'rgba(12,7,30,.68)');q.addColorStop(1,'rgba(12,7,30,.86)');g.fillStyle=q;g.fillRect(DJ_X0-6,0,DJ_LW*4+12,H)} // tumma pohja kaistojen alla
 // VU-mittarit: stereo-ledit kaistojen sivuilla (ei kosketustilassa), huippuarvo jää hetkeksi näkyviin
 if(!mb&&D.vu){for(let s=0;s<2;s++){const bx=s?DJ_X0+4*DJ_LW+16:DJ_X0-24,v=D.vu[s],pk=D.vp[s];g.fillStyle='rgba(0,0,0,.5)';g.fillRect(bx-2,204,14,188);
  for(let k=0;k<14;k++){const on=v*14>k;g.fillStyle=k>10?(on?'#ff5f7a':'#3a1a24'):k>7?(on?'#ffd84a':'#3a3418'):(on?'#7dff6a':'#183418');g.fillRect(bx,378-k*13,10,10)}
  g.fillStyle='#fff';g.fillRect(bx,376-Math.min(13,Math.floor(pk*14))*13,10,2)}}
 // kaistat
 const X0=DJ_X0,LW=DJ_LW,HY=DJ_HY,trav=D.trav,mixing=!!D.mix;
 const yOf=tt=>{const d=(tt-t)/trav;return HY-d*400+(wob?Math.sin(D.vt*5+tt*3)*wob*12*Math.min(1,Math.max(0,d*2)):0)};
 // kosketustila: koko leveyden neljä pystypalkkia (sama kartoitus kuin pointer()), pehmeä täyttö + osumarengas
 if(mb&&play){const bh=DJ_MBY;
  for(let pi=0;pi<4;pi++){const l=djPadLane(D,pi),c=DJ_COL[l],cx0=pi*200,on=D.held[l]||D.press[l]>0;
   g.fillStyle=c;g.globalAlpha=.05+(on?.14:0)+(rfx?0:D.lf[l]/.22*.14);g.fillRect(cx0+2,0,196,bh);
  }g.globalAlpha=1}
 for(let l=0;l<4;l++){const x=djLx(l),c=DJ_COL[l],wn=D.warn&&(D.warn.a===l||D.warn.b===l)&&Math.floor(D.vt*8)%2;
  g.fillStyle=wn?'rgba(255,95,122,.2)':'rgba(255,255,255,.045)';g.fillRect(x+3,0,LW-6,H-34);
  g.globalAlpha=Math.min(1,(rfx?.42:.35+.5*pulse*pulse)+(D.starOn?.4:0));g.drawImage(DJ_SPR['ln'+l],x+3,HY-170);g.globalAlpha=1;
  g.fillStyle=D.starOn?'rgba(125,255,106,.5)':'rgba(255,255,255,.1)';g.fillRect(x+2,0,1.5,H-34);g.fillRect(x+LW-3.5,0,1.5,H-34);
  g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.roundRect(x+8,HY-11,LW-16,22,6);g.stroke();
  if(D.press[l]>0||D.held[l]){g.fillStyle=c;g.globalAlpha=D.held[l]?.55:D.press[l]/.15*.7;g.fill();g.globalAlpha=1}
  if(D.lf[l]>0){const a=D.lf[l]/.22;g.fillStyle=D.lfc[l];g.globalAlpha=a*(rfx?.25:.45);g.fillRect(x+3,HY-70,LW-6,86);g.globalAlpha=a*.9;g.strokeStyle=D.lfc[l];g.lineWidth=4;g.beginPath();g.roundRect(x+6,HY-14,LW-12,28,8);g.stroke();g.globalAlpha=1}
  if(mb&&!mixing)label(String(D.perm[l]+1),x+LW/2,HY,15,c);
  if(!mb)label(LKEY[l],x+LW/2,HY+30,15,c)}
 if(D.warn){const xa=djLx(D.warn.a)+LW/2,xb=djLx(D.warn.b)+LW/2;label(LL('⇄ KAISTAT VAIHTUVAT','⇄ LANES SWAPPING'),(xa+xb)/2,HY-(mb?44:52),13,'#ff5f7a');g.strokeStyle='#ff5f7a';g.lineWidth=2;g.beginPath();g.moveTo(xa,HY-38);g.lineTo(xb,HY-38);g.stroke()}
 if(play){
  const lowF=(p.fiilis||0)<30;
  for(let i=D.ni;i<D.notes.length;i++){const n=D.notes[i],dt=n.t-t;if(dt>trav+.05)break;if(n.h)continue;
   const y=yOf(n.t),c=n.l>=0?DJ_COL[n.l]:'#fff',x=n.l>=0?djLx(n.l):X0;
   g.globalAlpha=lowF?Math.max(.12,Math.min(1,(1.15-dt/trav)*1.6)):1;
   // hohto ja häntä (pois reduceFx:llä)
   if(!rfx&&n.l>=0&&(n.ty==='t'||n.ty==='h')){const ga=g.globalAlpha,yy=n.ty==='h'&&n.hd?HY:y;g.globalCompositeOperation='lighter';
    g.globalAlpha=ga*(.3+.4*(1-Math.min(1,dt/trav)));g.drawImage(DJ_SPR['glow'+n.l],x-LW*.3,yy-34,LW*1.6,68);
    if(n.ty==='t'){g.globalAlpha=ga*.8;g.drawImage(DJ_SPR['tr'+n.l],x+10,yy-64,LW-20,60)}
    g.globalCompositeOperation='source-over';g.globalAlpha=ga}
   if(n.ty==='t'){
    if(wob){g.globalAlpha*=.3;g.fillStyle=c;g.fillRect(x+10+Math.sin(D.vt*3+i)*9*wob,y-9,LW-20,18);g.globalAlpha/=.3}
    if(n.dbl){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x+4,y-2,LW-8,4)}
    g.fillStyle=c;g.fillRect(x+10,y-9,LW-20,18);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+12,y-7,LW-24,3);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+10,y+6,LW-20,3);
    // haamunuotit: hyvin sekavana näkyy haaleita valenuotteja, jotka haihtuvat ennen kehystä
    if(sek>80&&!D.easy&&i%3===0&&dt>.4*trav){g.globalAlpha=.22*Math.min(1,(dt/trav-.4)*4);g.fillStyle=DJ_COL[(n.l+2)%4];g.fillRect(djLx((n.l+2)%4)+10,y-9,LW-20,18)}}
   else if(n.ty==='h'){const y0=n.hd?HY:y,y1=Math.max(-20,yOf(n.e));
    g.fillStyle=c;g.globalAlpha*=.45;g.fillRect(x+22,y1,LW-44,Math.max(0,y0-y1));g.globalAlpha/=.45;
    g.fillRect(x+18,y1-6,LW-36,12);g.fillRect(x+10,y0-9,LW-20,18);
    g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+14,y0-6,LW-28,3);if(!n.hd&&dt<trav*.8)label(LL('PIDÄ','HOLD'),x+LW/2,y-20,10)}
   else if(n.ty==='r'){const y1=Math.max(-20,yOf(n.e)),y0=Math.min(y,HY+8);
    g.fillStyle=c;g.globalAlpha*=.3;g.fillRect(x+8,y1-9,LW-16,Math.max(0,y0-y1+18));g.globalAlpha/=.3;
    for(let k=0;k<n.need;k++){const yk=y+(y1-y)*k/(n.need-1||1);if(yk>HY+12)continue;g.fillStyle=k<n.cnt?'#fff':c;g.beginPath();g.roundRect(x+12,yk-5,LW-24,10,4);g.fill()}
    label(LL('RULLAA ×','ROLL ×')+Math.max(0,n.need-n.cnt),x+LW/2,Math.max(14,y1-20),11)}
   else if(n.ty==='w'){const y1=Math.max(-20,yOf(n.e)),y0=Math.min(y,HY);if(y0>y1){g.fillStyle=D.sp&&dt<0?'rgba(79,195,255,.42)':'rgba(79,195,255,.2)';g.fillRect(X0-4,y1,LW*4+8,y0-y1);
     g.strokeStyle='#4fc3ff';g.lineWidth=2;g.strokeRect(X0-4,y1,LW*4+8,y0-y1);label(LL('SUODIN: pidä VÄLILYÖNTI pohjassa','FILTER: hold SPACE down'),400,Math.max(14,Math.min(y0-12,(y0+y1)/2)),12,'#bfeaff')}}
   else if(n.ty==='x'){g.fillStyle='#ffd84a';g.beginPath();g.roundRect(X0-6,y-8,LW*4+12,16,6);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.fillRect(X0,y-5,LW*4,3);label(LL('★ DROPPI – VÄLILYÖNTI ★','★ DROP – SPACE ★'),400,y-20,13,'#ffd84a')}}
  g.globalAlpha=1;
  // miksauspaneeli
  if(mixing){const m=D.mix,y=yOf(m.tb),ok=Math.abs(m.off)<.06,near=Math.abs(m.off)<.14,col=ok?'#7dff6a':near?'#ffd84a':'#ff5f7a';
   if(!m.done&&y>-10){g.fillStyle='#4fc3ff';g.beginPath();g.roundRect(X0-6,y-8,LW*4+12,16,6);g.fill();label(LL('⇆ MIKSAA – VÄLILYÖNTI ⇆','⇆ MIX – SPACE ⇆'),400,y-20,13,'#4fc3ff')}
   g.fillStyle='rgba(8,6,14,.85)';g.beginPath();g.roundRect(X0,96,LW*4,150,10);g.fill();g.strokeStyle=col;g.lineWidth=2;g.stroke();
   label('BEATMATCH → '+String(m.nx.tr.name||'').slice(0,22),400,112,12,'#bfeaff');label(Math.round(sg.bpm)+' BPM',X0+34,112,10,'#9a8fc4');label(Math.round(m.nx.bpm)+' BPM',X0+LW*4-34,112,10,'#9a8fc4');
   const ph=(t-m.tb)/m.bl;
   for(let k=-4;k<=4;k++){const xa=400+(k-(ph-Math.floor(ph)))*36,xb=xa+m.off*36;
    if(xa>X0+10&&xa<X0+LW*4-10){g.fillStyle='#7dff6a';g.fillRect(xa-3,132,6,30)}
    if(xb>X0+10&&xb<X0+LW*4-10){g.fillStyle=col;g.fillRect(xb-3,172,6,30)}}
   g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(400,126);g.lineTo(400,208);g.stroke();
   label(LL('soi','playing'),X0+18,147,10,'#7dff6a');label(LL('tulossa','incoming'),X0+26,187,10,col);
   label(m.done?(m.q>=.84?LL('Lukittu!','Locked in!'):m.q>=.45?LL('Menihän se.','Good enough.'):LL('Auts.','Ouch.')):ok?LL('TAHDISSA – paina välilyöntiä vaihtoiskulla','IN SYNC – press Space on the switch beat'):m.off>0?LL('◀ D / F: hidasta tulevaa levyä','◀ D / F: slow the incoming record'):LL('J / K: nopeuta tulevaa levyä ▶','J / K: speed up the incoming record ▶'),400,226,12,col)}
  // osumatekstit ja ajoitusmittari
  for(const f of D.fx)if(f.l>=0)label(f.s,djLx(f.l)+LW/2,(HY-30)-(.55-f.t)*50,11,f.c);
  // K15: keskialueen ilmoitukset omilla riveillään (banneri 268, kaistattomat tekstit 292/309, arvosana alempana) – eivät peitä toisiaan
  {const cf=D.fx.filter(f=>f.l<0).slice(mb?-1:-2);cf.forEach((f,i)=>{g.globalAlpha=Math.min(1,f.t*5);label(f.s,400,292+i*17,13,f.c)});g.globalAlpha=1}
  // arvosana hitaan viivan yläpuolella (Täydellinen / Hyvä / Ohi)
  if(D.jt){const j=D.jt,k=j.t/.6,sc=rfx?1:1+Math.max(0,k-.8)*1.5;g.globalAlpha=Math.min(1,k*3);
   g.save();g.translate(400,HY-(mb?38:72)-(1-k)*10);g.scale(sc,sc);label(j.s,0,0,mb?20:17,j.c);if(j.sub)label(j.sub,0,16,10,'#cfc8ee');g.restore();g.globalAlpha=1}
  if(!mb&&D.lastOff!=null){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(340,HY+46,120,3);g.fillStyle='#fff';g.fillRect(399,HY+42,2,11);
   const o=Math.max(-1,Math.min(1,D.lastOff/.15));g.fillStyle=Math.abs(o)<.45?'#7dff6a':'#ffb347';g.fillRect(397+o*58,HY+43,6,9);label(LL('aik.','early'),328,HY+47,9,'#9a8fc4');label(LL('myöh.','late'),476,HY+47,9,'#9a8fc4')}
  // välilyöntinappi (kosketus)
  const spOn=D.sp||D.spFx>0;
  if(mb){ // iso koko leveyden nappi alareunassa
   // Ajoituskehykset ovat erillään koko ruudun levyisistä kosketusalueista.
   for(let i=0;i<4;i++){
    const l=djPadLane(D,i),c=DJ_COL[l],u=i*200,on=D.held[l]||D.press[l]>0;
    g.fillStyle=on?c:'#141028';g.fillRect(u+3,DJ_MBY-35,194,35);
    g.strokeStyle=c;g.lineWidth=2;g.strokeRect(u+4,DJ_MBY-34,192,33);
    label(mixing?(i<2?'−':'+'):String(i+1),u+100,DJ_MBY-18,21,on?'#141028':c)
   }
   const bw=DJ_STX-16,rdy=D.star>=DJ_STAR_MIN;
   g.fillStyle='#0d0a1a';g.fillRect(0,DJ_MBY+2,W,H);g.fillStyle=spOn?'#ffd84a':'rgba(255,216,74,.18)';g.beginPath();g.roundRect(10,DJ_MBY+8,bw,H-DJ_MBY-14,14);g.fill();g.strokeStyle='#ffd84a';g.lineWidth=3;g.stroke();
   const bc=DJ_MBY+8+(H-DJ_MBY-14)/2;
   label(D.mix?LL('⇆ VAIHTO – napauta','⇆ SWITCH – tap'):LL('★ DROPPI · SUODIN · MIKSAUS','★ DROP · FILTER · MIX'),10+bw/2,bc,17,spOn?'#15101f':'#ffd84a');
   g.fillStyle=D.starOn?'rgba(125,255,106,.55)':rdy?'rgba(125,255,106,'+(rfx?.36:.25+.25*pulse).toFixed(2)+')':'rgba(125,255,106,.08)';g.beginPath();g.roundRect(DJ_STX,DJ_MBY+8,W-DJ_STX-10,H-DJ_MBY-14,14);g.fill();g.strokeStyle='#7dff6a';g.lineWidth=3;g.stroke();
   label(LL('🌲 HENKI','🌲 SPIRIT'),(DJ_STX+W-10)/2,bc-12,17,'#7dff6a');label(D.starOn?LL('PÄÄLLÄ ×2','ON ×2'):Math.round(D.star*100)+' %'+(rdy?LL(' · PAINA',' · TAP'):''),(DJ_STX+W-10)/2,bc+12,16,'#e6ffe0')}
  else{
  g.fillStyle=spOn?'#ffd84a':'rgba(255,216,74,.16)';g.beginPath();g.roundRect(X0,494,LW*4,22,8);g.fill();g.strokeStyle='#ffd84a';g.lineWidth=2;g.stroke();
  label(LL('VÄLILYÖNTI · droppi / suodin / miksaus','SPACE · drop / filter / mix'),400,505,11,spOn?'#15101f':'#ffd84a')}}
 // hiukkaset ja konfetti
 g.globalCompositeOperation='lighter';g.lineWidth=2;
 for(const q of D.pt){g.globalAlpha=Math.min(1,q.t*3);if(q.k){g.strokeStyle=q.c;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.045,q.y-q.vy*.045);g.stroke()}else{g.fillStyle=q.c;g.fillRect(q.x,q.y,q.s,q.s)}}
 for(const e of D.ember){g.globalAlpha=Math.min(1,e.t);g.fillStyle=e.c;g.fillRect(e.x,e.y,3,3)}
 g.globalCompositeOperation='source-over';
 if(D.starOn){g.globalAlpha=.55+.25*pulse;g.drawImage(DJ_SPR.vigG,0,0)}else if(hy>.5||dr>0){g.globalAlpha=Math.min(1,(hy-.3)*.8+dr);g.drawImage(DJ_SPR.vig,0,0)}
 g.globalAlpha=1;
 if(D.flash>0&&!rfx){g.fillStyle='rgba(255,255,255,'+(D.flash*.5).toFixed(2)+')';g.fillRect(0,0,W,H)}
 g.setTransform(1,0,0,1,0,0);
 // HUD
 for(const x of [8,568]){const h=x===8?(D.req?196:136):(D.dropT>0?136:118);
  g.fillStyle='rgba(12,7,30,.82)';g.fillRect(x,4,224,h);g.fillStyle=x===8?'#97ea78':'#54d4ee';g.fillRect(x,3,224,2);
  g.fillStyle='#5e466f';g.fillRect(x,h+3,224,2)}
 label(LL('Soitat ('+(D.k+1)+'/'+D.segs.length+')','Playing ('+(D.k+1)+'/'+D.segs.length+')'),120,16,11,'#9a8fc4');label(String(sg.tr.name||'').slice(0,mb?19:26),120,34,mb?17:14);
 label(Math.round(sg.bpm)+' BPM · '+D.V.n+(p.gig&&p.gig.loc?' · '+p.gig.loc:'')+(D.easy?LL(' · helppo',' · easy'):''),120,52,10,'#9a8fc4');
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(20,62,200,8);g.fillStyle='#7dff6a';g.fillRect(20,62,200*Math.max(0,Math.min(1,t/D.end)),8);
 g.fillStyle='#fff';for(let k=0;k<D.segs.length-1;k++)g.fillRect(20+200*D.segs[k].tb/D.end-1,60,2,12);
 const sober=sek<20;
 label(sober?LL('Selvä pää: tarkkuusbonus ✓','Sober: accuracy bonus ✓'):LL('Sekavuus ','Confusion ')+Math.round(sek)+(sek>80?LL(' – haamunuotteja!',' – ghost notes!'):sek>60?LL(' – kaistat vaihtelevat',' – lanes swapping'):sek>45?LL(' – nuotit huojuvat',' – notes swaying'):sek>25?LL(' – kaistat heiluvat',' – lanes wobbling'):''),120,84,11,sober?'#7dff6a':sek>45?'#ff5f7a':'#ffb347');
 if(D.save>0)label(LL('Fiilissuoja ×','Vibe shield ×')+D.save,120,100,10,'#7dff6a');else if((p.fiilis||0)<30)label(LL('Fiilis alhaalla: nuotit näkyvät myöhään','Vibe low: notes show up late'),120,100,10,'#ffb347');
 if(D.req){const r=D.req;g.fillStyle='rgba(0,0,0,.65)';g.beginPath();g.roundRect(14,112,212,50,8);g.fill();g.strokeStyle='#ffd84a';g.lineWidth=1.5;g.stroke();
  label(LL('Yleisö: ','Crowd: ')+r.txt,120,126,12,'#ffd84a');label((r.kind==='s'?LL('osu peräkkäin ','hit in a row '):LL('täydellisiä ','perfects '))+r.got+' / '+r.need,120,142,11);
  g.fillStyle='#ffd84a';g.fillRect(22,153,196*Math.max(0,r.tl/r.T),3)}
 {const sy=D.req?172:112,rdy=D.star>=DJ_STAR_MIN,sc=D.starOn?'#7dff6a':rdy?'#b6ff9a':'#6fae66',fl=D.starFl||0;
  label(D.starOn?LL('🌲 METSÄN HENKI ×2','🌲 FOREST SPIRIT ×2'):rdy?LL('🌲 HENKI VALMIS'+(mb?'':' – paina E'),'🌲 SPIRIT READY'+(mb?'':' – press E')):LL('🌲 Metsän henki '+Math.round(D.star*100)+' %','🌲 Forest Spirit '+Math.round(D.star*100)+' %'),120,sy+2,11,sc);
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(20,sy+9,200,11);g.fillStyle=sc;g.fillRect(21,sy+10,198*Math.max(0,Math.min(1,D.star)),9);
  if(rdy&&!D.starOn&&!rfx){g.strokeStyle='rgba(182,255,154,'+(.4+.5*pulse).toFixed(2)+')';g.lineWidth=2;g.strokeRect(19,sy+8,202,13)}
  if(fl>0){g.fillStyle='rgba(255,255,255,'+(fl*.5).toFixed(2)+')';g.fillRect(21,sy+10,198,9)}
  g.fillStyle='rgba(255,255,255,.7)';g.fillRect(20+200*DJ_STAR_MIN-1,sy+6,2,16);
  // valmis: pulssaava muistutus kaistojen yläpuolella, kunnes henki herätetään
  if(!mb&&rdy&&!D.starOn&&!D.mix&&!D.banner){g.globalAlpha=rfx?1:.6+.4*pulse;label(LL('🌲 '+(mb?'NAPSAUTA VIHREÄÄ NAPPIA':'PAINA E')+' – METSÄN HENKI VALMIS','🌲 '+(mb?'TAP THE GREEN BUTTON':'PRESS E')+' – FOREST SPIRIT READY'),400,mb?150:158,mb?15:13,'#b6ff9a');g.globalAlpha=1}}
 label(LL('LATTIA','FLOOR'),680,16,11,'#9a8fc4');g.fillStyle='rgba(0,0,0,.6)';g.fillRect(590,26,180,14);
 g.fillStyle=D.hype>=85?'#ffd84a':D.hype>66?'#7dff6a':D.hype>33?'#ffb347':'#ff5f7a';g.fillRect(592,28,176*hy,10);
 label(D.hype>=85?LL('LATTIA LIEKEISSÄ! +1 kerroin','FLOOR ON FIRE! +1 multiplier'):D.hype<15?LL('Väki valuu pois…','The crowd is draining away…'):D.gone>.05?LL('Osa väestä lähti','Some of the crowd left'):'',680,50,10,D.hype>=85?'#ffd84a':'#ff5f7a');
 if(D.combo>=25&&!rfx){g.globalCompositeOperation='lighter';g.globalAlpha=.22+.2*pulse;g.drawImage(DJ_SPR.glow2,590,46,180,48);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 if(D.dropT>0)label(LL('★ DROPPI ×2 · ','★ DROP ×2 · ')+Math.ceil(D.dropT)+' s',680,126,11,'#ffd84a');
 const mu=djMult(),mz=mb?4:0;label(LL('KOMBO ','COMBO ')+D.combo,650,70,(D.combo>=10?16:13)+mz+(D.cpop>0&&!rfx?Math.round(4*D.cpop/.25):0),D.combo>=30?'#ffd84a':D.combo>=10?'#7dff6a':'#fff');label('×'+mu,744,70,18+mz,mu>=4?'#ffd84a':mu>1?'#7dff6a':'#9a8fc4');
 {const full=D.combo>=30,fr=full?1:(D.combo%10)/10; // kerroinmittari: kuinka lähellä seuraava kombokerroin on
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(646,78,104,4);g.fillStyle=full?'#ffd84a':mu>1?'#7dff6a':'#9a8fc4';g.fillRect(646,78,104*fr,4)}
 label(D.pts.toLocaleString(LL('fi','en'))+LL(' p',' pts'),680,mb?96:92,mb?16:12);
 if(D.segs.length>1)label(LL('Miksaukset ','Mixes ')+D.mixOk+'/'+(D.segs.length-1)+(D.wrecks?' · 🚂💥 '+D.wrecks:''),680,110,10,'#9a8fc4');
 if(D.banner){const b=D.banner;g.globalAlpha=Math.min(1,b.t*3);label(b.s,400,268-(1-b.t/b.T)*14,b.s.length>28?14:20,b.c);g.globalAlpha=1}
 if(t<D.t1-.9)label(LL('Valmistaudu… ','Get ready… ')+Math.max(1,Math.ceil(D.t1-t)),400,mb?310:338,22,'#ffd84a')}

// ---------- Näkymä ja syöte ----------
SCREENS.dj={runInDlg:true,help:LL('DJ-setti: D F J K (tai ← ↓ ↑ →) kun nuotti osuu kehykseen · pitkät nuotit pidetään pohjassa · raidalliset rullataan · E / Enter: Metsän henki (pisteet ×2, kun mittari on yli kolmanneksen) · VÄLILYÖNTI: droppi iskulle, suodin pohjassa pitäen, miksauksen vaihto · miksauksessa D/F hidastaa ja J/K nopeuttaa tulevaa levyä · kosketus: napauta/pidä ruudun neljää pystypalkkia (usea sormi käy) ja alareunan isoa nappia','DJ set: D F J K (or ← ↓ ↑ →) when a note hits the frame · hold long notes down · striped notes are rolled · E / Enter: Forest Spirit (points ×2 when the meter is over a third) · SPACE: drop on the beat, hold for the filter, switch during a mix · in a mix D/F slows and J/K speeds up the incoming record · touch: tap/hold the four vertical bars on screen (multi-touch works) and the big button at the bottom'),
 upd(dt){if(DJ&&P)updDJ(dt)},draw(){if(!DJ||!P)return;if(!DJ_3D.on)return b3Ei();drawDJ();if(DJ.ph==='play')try{djReadDraw()}catch(e){}},
 key(k,e){if(!DJ)return false;const m=DJ_KEYMAP[k];
  if(m!=null){if(!e||!e.repeat)djDown(m);return true}
  if(k===' '){if(!e||!e.repeat)djSpace(1);return true}
  if(k==='e'||k==='E'||k==='Enter'||k==='Shift'){if(!e||!e.repeat)djStar();return true}
  return false},
 pointer(x,y){const D=DJ;if(!D||D.ph!=='play')return;D.lastPtr=null;djLayout();
  const mb=djMb();
  if(!mb&&(x<DJ_X0-12||x>DJ_X0+4*DJ_LW+12))return;
  if(mb&&y>=DJ_MBY&&x>=DJ_STX){djStar();D.lastPtr='st';return}
  if(mb?y>=DJ_MBY:y>486){D.sp=0;djSpace(1);D.lastPtr='sp';return}
  const pi=mb?Math.max(0,Math.min(3,Math.floor(x/200))):Math.max(0,Math.min(3,Math.floor((x-DJ_X0)/DJ_LW))),l=djPadLane(D,pi);
  if(Object.values(D.ptr).includes(l)){D.lastPtr=l;return} // toinen sormi samalla kaistalla: pito ei katkea
  djUp(l);djDown(l);D.lastPtr=l}};
// keyup ja pointerup pitoja varten (core ei välitä niitä)
addEventListener('keyup',e=>{if(!DJ||!e.key)return;const k=e.key.length===1?e.key.toLowerCase():e.key,m=DJ_KEYMAP[k];if(m!=null)djUp(m);else if(k===' ')djSpace(0)});
addEventListener('blur',()=>{if(DJ){DJ.held.fill(0);DJ.sp=0}});
function djPtrUp(e){const D=DJ;if(!D)return;const a=D.ptr[e.pointerId];if(a==null)return;delete D.ptr[e.pointerId];a==='sp'?djSpace(0):a==='st'?0:Object.values(D.ptr).includes(a)||djUp(a)}
cv.addEventListener('pointerdown',e=>{const D=DJ;if(D&&D.lastPtr!=null){D.ptr[e.pointerId]=D.lastPtr;D.lastPtr=null}});
['pointerup','pointercancel','pointerleave'].forEach(n=>cv.addEventListener(n,djPtrUp));
addEventListener('pointerup',djPtrUp);
