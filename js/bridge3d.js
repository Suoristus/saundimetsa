// ================= bridge3d.js: pelisilta Three.js-näkymälle (K72) =================
// window.SM3D (versio 1, minor 2 = v1.2: kaupunki vain luku): 3D-näkymä lukee pelin tilaa ja lähettää ohjauskomentoja. Pelilogiikka ja ainoa kello pysyvät
// world.js:ssä (main.js frame → SCREENS.world.upd → updWorld). Silta ei käynnistä omaa silmukkaa, ei piirrä mitään eikä
// palauta viitteitä muokattavaan pelitilaan: jokainen vastaus on uusi, JSON-kelpoinen olio. Ks. BRIDGE3D.md.
// Koordinaatit ovat pelipikseleitä (3D: X=x/20, Z=y/20, Y = korkeus). Tunnisteet (home, siwa, spruce, moose …) ovat vakaita.
const B3_SEAS=['spring','summer','autumn','winter'];
const B3_HAIR=['short','long','dreads','mullet','mohawk','pigtails','bald','bun','slicked','bob']; // gfx.js hs 0–9
const B3_TREE=['pine','spruce','broadleaf','birch']; // world.js puun k 0–3
const B3_PICK=['woodsorrel','blueberry','chanterelle','lingonberry','pinecone']; // WO_PKK
const B3_CELL=['grass','path','blocked','water','field','brook','plank']; // WO_G-arvot
// Esineet, jotka näkyvät vain joskus. Avain = esineen tunniste dr tai woPFan-laji (k2), arvo = ehto(vuodenaika).
const B3_PCOND=/** @type {Map<any,(s:number)=>boolean>} */(new Map(/** @type {any} */([['woPSnowman',s=>s===3],['woPXmas',s=>s===3],['woPAvanto',s=>s===3],['woPCow',s=>s===1||s===2],['stall',_s=>!!woFest()],['woK69Tent',_s=>woTier()>=3],['woK69Lights2',_s=>woTier()>=2]])));
const B3_EVS=['sceneChanged','worldChanged','appearanceChanged','dialogOpened','dialogClosed','interactionChanged','saveLoaded','toast','cityChanged']; // v1.1: toast lopussa, v1.2: cityChanged
const B3_L={};for(const e of B3_EVS)B3_L[e]=[];
const B3_DIR={}; // liikkuvien kohteiden viimeisin suunta (id → [dx,dy])
let b3Rev=1,b3Sig='',b3SigT=0,b3Dlg=false,b3Int='',b3Scene='world',b3Rnd=null,b3Look='',b3Shown=false,b3Bl=false;

// palauttaa true, jos joku kuuntelija palautti true (v1.1 toast: aktiivinen näkymä hoiti ilmoituksen itse)
function b3Emit(e,d){let h=false;for(const f of B3_L[e].slice())try{if(f(d)===true)h=true}catch(err){console.error('SM3D '+e,err)}return h}
const b3N=v=>Math.round(v*100)/100;
const b3Str=v=>a11yPlain(v==null?'':String(v));
function b3On(o){try{return !o.on||!!o.on(woSeason())}catch(e){return false}}
const b3Menu=()=>typeof meView!=='undefined'&&!!meView; // K72: pelin HTML-valikko (meta.js: aloitus, tauko, asetukset, vihko, hahmon luonti) on auki
function b3Blocked(){return !S||!!dlg||b3Menu()||String(screen)!=='world'||!!woMg||!SCREENS.world}
function b3Stop(){woMv3=null}
function b3Place(id){const p=PLACES.find(q=>q.id===id);return p&&(p.id!=='joro'||woJoroFound())?p:null}
// suunta: liikkeen vektori, muuten viimeisin tunnettu, muuten katse (±1) tai kohti kameraa
function b3Dir(id,vx,vy,fd){const l=Math.hypot(vx,vy);if(l>1e-3)return B3_DIR[id]=[b3N(vx/l),b3N(vy/l)];
 return B3_DIR[id]||(fd===1||fd===-1?[fd,0]:[0,1])}
function b3Mob(id,modelId,o,speed,ex){let vx=0,vy=0;const wk=o===WO_WALK&&!!o.on,mv=!!o.mv||wk; // K72/T43: ohikulkijalla ei mv/tx-kenttiä, se kulkee aina suuntaan d
 if(mv&&o.flee>0&&isFinite(o.fa)){vx=Math.cos(o.fa);vy=Math.sin(o.fa)}else if(wk)vx=o.d;else if(mv&&isFinite(o.tx)&&isFinite(o.ty)){vx=o.tx-o.x;vy=o.ty-o.y}
 const d=b3Dir(id,vx,vy,o.d);
 return Object.assign({id,modelId,x:b3N(o.x),y:b3N(o.y),dx:d[0],dy:d[1],speed:mv?Math.round(speed):0,animation:mv?'walk':'idle'},ex||{})}

// ---------- Maailma (staattinen data) ----------
function b3Kind(o){if(o.dr==='woK67Stone')return'kummakivi';if(o.im)return String(o.im);if(o.pi!=null)return'img'+o.pi;if(o.px!=null)return'img'+o.px;
 let n=String(o.dr||'').replace(/^wo(K\d+|P|Dr)?/,'').toLowerCase();if(n==='deco'&&o.k2)n+='_'+o.k2;return n||'prop'}
function b3PropOn(o){if(!b3On(o))return false;if(o.need&&woTier()<o.need)return false;const c=B3_PCOND.get(o.dr)||(o.k2&&B3_PCOND.get(o.k2));return !c||!!c(woSeason())}
// näkyvyyden allekirjoitus: muuttuu, kun rakennukset, ruudukko, vuodenaika, kylän taso tai ehdollisten kohteiden näkyvyys muuttuu
function b3Sign(){if(!S)return'';let g=0;for(let i=0;i<WO_G.length;i++)if(WO_G[i])g=(g*31+i*7+WO_G[i])|0;
 const o=woS();let poi='',pr='';for(const q of WO_POI)poi+=b3On(q)?(q.t==='once'&&!o.seen[q.id]?2:woPoiDone(q)?3:1):0; // K72/T47, K87: done mukaan
 for(const e of WO_STAT)if(e.on||e.need||B3_PCOND.has(e.dr)||B3_PCOND.has(e.k2))pr+=b3PropOn(e)?1:0;
 let z='',v='';for(const q of WO_K67Z)z+=o.seen['z_'+q.id]?1:0;for(const p of PLACES)v+=o.seen['p_'+p.id]?1:0; // K72: käydyt paikat (buildings[].visited)
 return[PLACES.length,woJoroFound()?1:0,woSeason(),woTier(),woFest()?1:0,g,poi,pr,z,v].join('|')}
function b3WorldChk(){if(!S)return b3Rev;const s=b3Sign();if(s===b3Sig)return b3Rev;const first=!b3Sig;b3Sig=s;if(!first){b3Rev++;b3Emit('worldChanged',{revision:b3Rev})}return b3Rev}
function b3World(){const rev=b3WorldChk(),o=S?woS():{seen:{}},seen=o.seen||{},used={};
 const uid=id=>{let k=id,n=2;while(used[k])k=id+'_'+n++;used[k]=1;return k};
 const trees=[],props=[];
 for(const e of WO_STAT){if(e===WO_K69F||e.p)continue;
  if(e.dr==='woDrTree'||e.dr==='woDrFt'){const h=woHash(Math.round(e.x),Math.round(e.y)),sp=e.kelo?'deadpine':e.koivu?'birch':B3_TREE[e.k]||'spruce';
   trees.push({id:uid('tree_'+Math.round(e.x)+'_'+Math.round(e.y)),modelId:sp,species:sp,x:b3N(e.x),y:b3N(e.y),variant:e.ft?String(e.ft):(h*4)|0,
    scale:e.ft==='big'?1.3:e.ft==='tall'?1.2:b3N(.9+h*.25),landmark:e.k69?String(e.k69):e.k69o?'owl':null});continue}
  if(!b3PropOn(e))continue;const k=b3Kind(e);
  const q={id:uid(k+'_'+Math.round(e.x)+'_'+Math.round(e.y)),modelId:k,kind:k,x:b3N(e.x),y:b3N(e.y),blocks:!!(e.b||e.bw)};
  if(e.l)q.light=e.l|0;if(e.sid)q.poiId=String(e.sid);if(e.k2&&k.indexOf(e.k2)<0)q.variant=String(e.k2);props.push(q)}
 for(const r of WO_ROCKS)props.push({id:uid('boulder_'+r[0]+'_'+r[1]),modelId:'boulder',kind:'boulder',x:r[0],y:r[1],rx:r[2],ry:r[3],blocks:true});
 // Kummakiven kyltti ÄLÄ TYÖNNÄ: 2D piirtää sen kiven kuvaan (woK67Stone), tässä oma esine 2D-paikan mukaan
 props.push({id:uid('kummakivi_sign'),modelId:'sign',kind:'sign',x:WO_K67S.x-33,y:WO_K67S.y+57,blocks:false,variant:'ala_tyonna'});
 const ell=a=>({x:a[0],y:a[1],rx:a[2],ry:a[3]}),plank=(a,k)=>({kind:k,width:a[0],x0:a[1],y0:a[2],x1:a[3],y1:a[4]});
 return{id:'world',revision:rev,width:WO_W,height:WO_H,cellSize:20,gridWidth:WO_GW,gridHeight:WO_GH,cellTypes:B3_CELL.slice(),grid:Array.from(WO_G),
  iceWalkable:woSeason()===3,
  paths:WO_PATHS.map(p=>({width:p[0],narrow:p[0]<14,points:p.slice(1)})),
  trees,
  buildings:PLACES.map(p=>({id:p.id,modelId:p.id,name:b3Str(p.n),emoji:p.e||'',x:p.x,y:p.y,doorX:p.x,doorY:woDoor(p),
   discovered:p.id!=='joro'||woJoroFound(),visited:!!seen['p_'+p.id],fastTravel:!p.noFast})),
  props,
  water:{lakes:WO_LAKE.map(ell),island:ell(WO_ISLE),brooks:[{id:'brook',points:WO_BROOK.slice()},{id:'brook_deep',points:WO_BROOK2.slice()}],bogs:WO_BOG.map(ell),frozen:woSeason()===3},
  fields:[{id:'field',x0:WO_FIELD[0],y0:WO_FIELD[1],x1:WO_FIELD[2],y1:WO_FIELD[3]}],
  bridges:WO_PLANK.map(a=>plank(a,'bridge')).concat([plank(WO_PIER2,'pier')]),
  pointsOfInterest:WO_POI.filter(b3On).map(q=>({id:q.id,type:q.t,x:q.x,y:q.y,radius:q.r||30,label:b3Str(q.n),
   secret:q.t==='once'&&!seen[q.id],done:woPoiDone(q)})),
  zones:WO_K67Z.map(z=>({id:z.id,name:b3Str(z.n),emoji:z.e,x0:z.r[0],y0:z.r[1],x1:z.r[2],y1:z.r[3],discovered:!!seen['z_'+z.id]})),
  landmarks:[{id:'kummakivi',x:WO_K67S.x,y:WO_K67S.y,radius:WO_K67S.a},{id:'stone_circle',x:WO_KK[0],y:WO_KK[1],radius:60}]}}

// ---------- Ruutukohtainen tila ----------
function b3Inter(){if(woMg)return{type:'minigame',id:'minigame',text:''};const n=woNearC;if(!n||!n.k)return null;return{type:n.k,id:String(n.id),text:b3Str(n.t)}}
function b3NpcModel(n){return n.id==='h_mirri'?'cat':n.dr==='woDrPoster'?'poster':/^joro_lapsi/.test(n.id)?'child':'villager'}
function b3Crowd(){const a=[];if(!S)return a;
 if(WO_WALK.on)a.push(['walker',WO_WALK,'passerby']);
 if(woBarOn())WO_BARX.forEach((b,i)=>a.push(['bar_'+i,b,'crowd']));
 if(woTier()>=5&&woDay>.3&&woDay<.8)WO_FANG.forEach((b,i)=>a.push(['fan_'+i,b,'crowd']));
 return a}
function b3NpcObj(id){if(!S)return null;return WO_NPC.find(n=>n.id===id&&n.on!==false)||woVisList().find(n=>n.id===id)||(id==='h_pelimanni'?kyPaavo():null)}
function b3Npcs(){if(!S)return[];const a=[],m=woMg&&woMg.n;
 // K85: say = puhekupla tai null, gesture = liike paikallaan, talking = dialogi tämän hahmon kanssa on auki
 for(const n of WO_NPC)if(n.on!==false){const q=b3Mob(n.id,b3NpcModel(n),n,n.sp||40,{name:b3Str(n.n),kind:'villager',talk:true,say:b3Str(kySay(n)||'')||null,gesture:n.ge||null,talking:!!dlg&&KY.tn===n});if(m===n&&woMg.nd)[q.dx,q.dy]=B3_DIR[n.id]=[b3N(woMg.nd[0]),b3N(woMg.nd[1])];
  if(n.id===HK_PV.id){const v=hkPvView();if(v){q.view=v;q.say=hkPvMark(v)||q.say;q.gesture=v.state==='see'?'kuvaa':q.gesture;if(!q.speed)[q.dx,q.dy]=B3_DIR[n.id]=[b3N(Math.cos(v.angle)),b3N(Math.sin(v.angle))]}} // view = näkökeila (js/henki.js)
  a.push(q)}
 const VL=woVisList(),pm=kyPaavo(); // raise = korkeus maasta metreinä (Paavo lavalla)
 for(const n of pm&&!VL.includes(pm)?VL.concat([pm]):VL){const q=b3Mob(n.id,b3NpcModel(n),n,40,{name:b3Str(n.n),kind:'visitor',talk:true,raise:n.raise||0});if(n.raise){q.dx=0;q.dy=1}a.push(q)}
 for(const [id,o,k] of b3Crowd())a.push(b3Mob(id,'villager',o,o.sp||40,{kind:k,talk:false}));
 return a}
function b3Animals(){if(!S)return[];const a=[],M=WO_MOOSE,F=WO_FOX;
 a.push(b3Mob('moose','moose',M,M.flee>0?150:40));
 if(F.on)a.push(b3Mob('fox','fox',F,F.flee>0?190:52));
 WO_HARE.forEach((h,i)=>{if(!h.hide)a.push(b3Mob('hare_'+i,'hare',h,h.flee>0?240:26))});
 WO_HEDGE.forEach((h,i)=>{if(!h.hide)a.push(b3Mob('hedgehog_'+i,'hedgehog',h,15,{curled:h.ball>0}))});
 WO_SQ.forEach((q,i)=>{if(q.st!==2)a.push(b3Mob('squirrel_'+i,'squirrel',q,60))});
 WO_BIRDS.forEach((b,i)=>a.push({id:'birds_'+i,modelId:'birds',x:b3N(b.x),y:b3N(b.y),dx:b.vx<0?-1:1,dy:0,speed:b.st?Math.round(Math.abs(b.vx||0)):0,animation:b.st?'fly':'idle',count:b.n|0}));
 if(woK69Day())a.push({id:'fox_koivikko',modelId:'fox',x:b3N(WO_K69F.x),y:b3N(WO_K69F.y),dx:WO_K69F.d<0?-1:1,dy:0,speed:30,animation:'walk'});
 return a}
function b3Player(bl){const vx=bl?0:wp.vx||0,vy=bl?0:wp.vy||0,sp=Math.hypot(vx,vy),walk=!bl&&woWalking&&sp>1,d=woMg&&woMg.pd?B3_DIR.player=[b3N(woMg.pd[0]),b3N(woMg.pd[1])]:b3Dir('player',walk?vx:0,walk?vy:0),p=wp.path,e=p&&p.length?p[p.length-1]:null;
 return{id:'player',modelId:'player',x:b3N(wp.x),y:b3N(wp.y),dx:d[0],dy:d[1],speed:walk?Math.round(sp):0,animation:walk?'walk':'idle',
  target:e&&wp.tx!=null?{x:e[0],y:e[1],place:wp.auto||null}:null,steering:!!woMv3}}
// v1.1: fest, storm, trip (jäljellä olevat sekunnit, 0 = ei), fullMoon, lightning (salaman vaihe 0–0,6 s tai null), reduceFx (pelaajan asetus). K111: home = mökin laajennukset (0–2) ja works = talkoot tällä viikolla
function b3Env(){if(!S)return{dayTime:0,night:0,season:'summer',weather:'clear',week:0,fest:false,storm:false,trip:0,fullMoon:false,lightning:null,reduceFx:!woFx(),home:{level:0,works:false},fireworks:[]};const s=woSeason(),l=woLtnQ(time);
 return{dayTime:Math.round(woDay*1e4)/1e4,night:b3N(woNight()),season:B3_SEAS[s]||'summer',seasonIndex:s,weather:woWeather(),aurora:!!woAurora(),week:S.week|0,year:woYear(),villageTier:woTier(),
  fest:!!woFest(),storm:!!woStormW(),trip:woTrip>0?b3N(woTrip):0,fullMoon:!!woK67Moon(),lightning:l>=0?b3N(l):null,reduceFx:!woFx(),home:{level:S.homeLv|0,works:S.homeLv>0&&S.homeW===S.week},fireworks:woRkNyt()}}
// v1.1: nuolen kohteena oleva paikka (piilossa, kun opasnuoli on pois, ja alle 70 px ovesta; kylän muut kohteet ovat vain guide-kentässä) ja Skenevihon kiinnitys (sykkivä rengas, woPinGet)
function b3Goal(){if(!S||woMg||SETTINGS.nuoli===false)return null;const p=opTarget();if(!p||p.q||p.c||Math.hypot(p.x-wp.x,p.y-wp.y)<70)return null;
 return{placeId:p.id,name:b3Str(p.s),text:b3Str(woGoalTxt()),doorX:p.x,doorY:p.y}}
function b3Pin(){if(!S)return null;const n=woPinGet();if(!n||!n.pl)return null;const p=n.pl;return{placeId:p.id,emoji:String(n.e||''),text:b3Str(n.t),doorX:p.x,doorY:woDoor(p)}}
// K85: käynnissä oleva minipeli. 3D näyttää kylän sen taustalla. camera = kuvattava paikka, pieces/bat = kyykät ja karttu (metreinä)
function b3Game(){const m=woMg;if(!m)return null;const g={id:m.k,camera:m.cam||null,gesture:m.pg||null,beat:m.beat==null?null:m.beat,npc:m.n?m.n.id:null};
 if(m.K)Object.assign(g,{phase:m.ph,thrower:m.turn?m.n.id:'player',angle:m.a,power:m.p,bat:m.K.b,pieces:m.K.p});return g}
function b3Frame(){b3Sync();const bl=b3Blocked();
 return{scene:String(screen),player:S?b3Player(bl):null,npcs:b3Npcs(),animals:b3Animals(),
  vehicles:S&&WO_BIKE.on?[{id:'bike',modelId:'bike',x:b3N(WO_BIKE.x),y:b3N(WO_BIKE.y),dx:WO_BIKE.d<0?-1:1,dy:0,speed:125,animation:'ride'}]:[],
  pickups:S?woPkList().map(q=>({id:'forage_'+q.i,modelId:B3_PICK[q.k]||'berry',kind:'forage',x:q.x,y:q.y})).concat(woBotList().map(q=>({id:'bottle_'+q.i,modelId:'bottle',kind:'bottle',x:b3N(q.x),y:b3N(q.y)}))):[],
  environment:b3Env(),interaction:bl&&!woMg?null:b3Inter(),dialogOpen:!!dlg,inputBlocked:bl,goal:b3Goal(),pinned:b3Pin(),guide:bl?null:opGuide(),game:b3Game(),calm:alUusi()}} // calm: ura on ihan alussa, kuplat ja löydöt näkyvät vasta lähellä (K126)

// ---------- Ulkonäkö ----------
function b3LookOf(L){if(!L)return null;
 return{colors:{skin:L.skin||null,hair:L.hair||null,shirt:L.shirt||null,pants:L.pants||null,hat:L.hc||null},hair:B3_HAIR[L.hs|0]||'short',
  hat:L.hat||null,accessory:L.acc||null,shirtPattern:L.dt|0,hood:!!L.hood,big:!!L.big}}
function b3PlayerLook(){const L=pcSeasonLook(PLOOK),o=Object.assign({id:'player',custom:pcHas(),seasonal:L!==PLOOK},b3LookOf(L));if(L.x)o.outfit=JSON.parse(JSON.stringify(L.x));return o} // outfit (K75): tarkka 3D-asu, vain jos pelaaja on tehnyt sen
function b3NpcLook(id){let n=b3NpcObj(String(id));if(!n){const c=b3Crowd().find(a=>a[0]===id);n=c&&c[1]}if(!n||!n.L)return null;
 return Object.assign({id:String(id)},b3LookOf(woSeason()===3&&n.LW?n.LW:n.L))}
function b3LookChk(){if(!S)return;const a=b3PlayerLook(),k=JSON.stringify(a);if(k!==b3Look){const first=!b3Look;b3Look=k;if(!first)b3Emit('appearanceChanged',a)}}

// ---------- Tapahtumat olemassa olevista lähteistä ----------
function b3Sync(){const d=!!dlg,bl=b3Blocked();if(bl&&!b3Bl)b3Stop();b3Bl=bl; // K72: lukituksen alkaessa (dialogi, valikko, näkymä) ohjaussyöte nollataan
 if(d!==b3Dlg){b3Dlg=d;if(d){b3Stop();b3Emit('dialogOpened',{title:b3Str(dlg.title)})}else b3Emit('dialogClosed',{})}
 const n=b3Blocked()&&!woMg?null:b3Inter(),k=n?n.type+':'+n.id:'';if(k!==b3Int){b3Int=k;b3Emit('interactionChanged',n)}}
on('frame',dt=>{b3Sync();b3CityTick();if((b3SigT+=dt||0)>=.5){b3SigT=0;b3WorldChk()}});
on('screen',n=>{b3Stop();n=String(n);if(n!==b3Scene){b3Scene=n;b3Emit('sceneChanged',{scene:n})}b3Sync();b3CityTick()});
on('week',()=>{b3WorldChk();b3LookChk()});
on('pc',()=>b3LookChk());
on('load',s=>{b3Stop();for(const k in B3_DIR)delete B3_DIR[k];b3Dlg=!!dlg;b3Int='';b3Scene=String(screen);if(!s)return;
 b3Emit('saveLoaded',{week:s.week|0});b3WorldChk();b3LookChk()});
try{addEventListener('blur',b3Stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)b3Stop()})}catch(e){}

// ---------- Komennot ----------
function b3MoveIn(dx,dy){dx=+dx;dy=+dy;if(!isFinite(dx)||!isFinite(dy))dx=dy=0;const l=Math.hypot(dx,dy);
 if(l<1e-3){b3Stop();return true} // nolla vapauttaa ohjauksen eikä katkaise napautusreittiä
 if(b3Blocked()){b3Stop();return false}
 if(l>1){dx/=l;dy/=l}woMv3=[dx,dy];return true}
function b3GoTo(x,y){x=+x;y=+y;if(b3Blocked()||!isFinite(x)||!isFinite(y)||x<0||y<0||x>=WO_W||y>=WO_H)return false;
 b3Stop();wp.tries=0;woAuto=null;return woGo(x,y,null)}
function b3GoPlace(id){const p=b3Place(String(id));if(!p||b3Blocked())return false;b3Stop();return woGoPlace(p.id)}
function b3Act(){if(!S||dlg||b3Menu()||String(screen)!=='world'||!SCREENS.world)return false;if(!woMg&&!woNear())return false;
 b3Stop();SCREENS.world.interact();b3Sync();return true}
// osoitettu kohde: normaali lähestyminen (reitti ja perillä toiminto updWorldissa), ei koskaan suoraa aktivointia kaukaa
function b3ActWith(type,id){if(b3Blocked())return false;id=String(id);
 if(type==='place')return b3GoPlace(id);
 if(type==='npc'){const n=b3NpcObj(id);if(!n)return false;b3Stop();wp.tries=0;woAuto=null;if(!woGo(n.x,n.y,null))return false;woAuto={n,rt:1,gx:n.x,gy:n.y};return true}
 if(type==='poi'){const q=WO_POI.find(o=>o.id===id);if(!q||!b3On(q))return false;b3Stop();wp.tries=0;woAuto=null;if(!woGo(q.x,q.y,null))return false;woAuto={q};return true}
 return false}

// ---------- Kaupunki (v1.2, vain luku; Villen lupa 21.12.2026, Codexin JATKO-CLAUDELLE.md kohta 2) ----------
// Data vain siitä alueesta, jossa pelaaja on (KP, näkymä kaupunki): ei muita alueita, matkakohteita eikä pääsyehtojen ohitusta.
// Kaupungin pelaaja on kpPl (ei kylän wp:tä). Komennot pysyvät kaupungissa lukittuina (isInputBlocked = true).
let b3CRev=0,b3CSig='',b3CPrev=null;const B3_CV=[0,0];
const b3InCity=()=>!!S&&String(screen)==='kaupunki'&&!!KP&&!!KP.G&&!!KP.B;
const b3CId=()=>Object.keys(KP_R).find(k=>KP_R[k]===KP)||'';
const b3Pts=a=>Array.from(a,b3N);
function b3CitySig(){return b3InCity()?b3CId()+':'+KP.imN+':'+KP.gw+'x'+KP.gh+':'+KP.B.length+':'+(KP.P||[]).length:''}
function b3CityChk(){const s=b3CitySig();if(s===b3CSig)return;b3CSig=s;if(!s)return;b3CRev++;b3Emit('cityChanged',{id:b3CId(),revision:b3CRev})}
function b3City(){if(!b3InCity())return null;const r=KP;
 return{id:b3CId(),name:b3Str(r.n),revision:b3CRev,width:r.w,height:r.h,cellSize:KP_C,gridWidth:r.gw,gridHeight:r.gh,cellTypes:['free','blocked'],grid:Array.from(r.G,v=>v?1:0),
  roads:r.roads.map(q=>({width:q[0],points:b3Pts(q.slice(1))})),paths:r.paths.map(q=>({points:b3Pts(q)})),
  water:r.water.map(b3Pts),parks:r.parks.map(b3Pts),plazas:r.plaza.map(b3Pts),rails:r.rails.map(b3Pts),bridges:r.bridges.map(b3Pts),
  buildings:r.B.map((b,i)=>{const d=kpDoor(b);return{id:String(b.id||'auto_'+i),modelId:b.im||null,name:b.n?b3Str(b.n):null,x:b3N(b.x),y:b3N(b.y),
   doorX:b3N(d[0]),doorY:b3N(d[1]),halfSize:b3N(kpF(b)),height:b.h||null,action:b.act||null,station:b.st?String(b.st.id):null,generated:!!b.auto}}),
  props:(r.P||[]).map((p,i)=>({id:'prop_'+i,modelId:p.im||null,kind:p.lamp?'lamp':p.tree?'tree':'prop',x:b3N(p.x),y:b3N(p.y),blocks:!!p.blk,action:p.act||null,name:p.n?b3Str(p.n):null}))}}
function b3CityInter(){const n=kpNear;if(!n||!n.o)return null;const r=KP,o=n.o;let type='building',id='';
 if(o.ch){type='character';id=o.ch}else if(o.npc){type='npc';id='walker_'+r.N.indexOf(o.npc)}
 else{const i=r.B.indexOf(o);if(i>=0)id=String(o.id||'auto_'+i);else{type='prop';id='prop_'+(r.P||[]).indexOf(o)}}
 return{type,id,text:b3Str(n.t)}}
function b3CityFrame(){if(!b3InCity())return null;const r=KP,p=kpPl,d=b3Dir('city_player',B3_CV[0],B3_CV[1],0),e=p.path&&p.path.length?p.path[p.path.length-1]:null;
 return{id:b3CId(),player:{x:b3N(p.x),y:b3N(p.y),dx:d[0],dy:d[1],speed:p.walk?170:0,animation:p.walk?'walk':'idle',target:p.tx!=null&&e?{x:b3N(e[0]),y:b3N(e[1])}:null},
  people:r.N.map((n,i)=>{const q=n.q,L=Math.hypot(q[n.i+2]-q[n.i],q[n.i+3]-q[n.i+1])||1;
   return{id:'walker_'+i,modelId:'villager',x:b3N(n.x),y:b3N(n.y),dx:b3N((q[n.i+2]-q[n.i])/L*n.dir),dy:b3N((q[n.i+3]-q[n.i+1])/L*n.dir),speed:Math.round(n.sp*L),animation:'walk'}}),
  vehicles:(r.V||[]).map((v,i)=>({id:'vehicle_'+i,modelId:v.R.im||(v.R.bike?'bike':v.R.car==='van'?'van':'car'),x:b3N(v.x),y:b3N(v.y),dx:b3N(v.ux||0),dy:b3N(v.uy||0),
   speed:v.stop?0:Math.round(v.R.sp),animation:v.stop?'idle':'drive',stopped:!!v.stop})),
  characters:kpChars().map(c=>({id:String(c.ch),name:b3Str(KP_CHN[c.ch]||c.ch),x:b3N(c.x),y:b3N(c.y)})),
  interaction:dlg?null:b3CityInter(),goal:b3Str(kpGoalTxt())||null,guide:opCity(),dialogOpen:!!dlg,inputBlocked:b3Blocked()}}
function b3CityTick(){if(!b3InCity()){b3CPrev=null;B3_CV[0]=B3_CV[1]=0;if(b3CSig)b3CSig='';return}
 const p=kpPl;if(b3CPrev){B3_CV[0]=p.x-b3CPrev[0];B3_CV[1]=p.y-b3CPrev[1]}b3CPrev=[p.x,p.y];b3CityChk()}

// ---------- Valinnainen 3D-piirto (sovitaan Codexin kanssa) ----------
// setRenderer(fn): SCREENS.world.draw kutsuu fn(); true = kylä on piirretty. Muuten näytetään odotus- tai virheilmoitus (b3Ei). Virheen jälkeen fn:ää ei enää kutsuta.
(function(){const sc=SCREENS.world,d0=sc.draw;sc.draw=function(){if(b3Rnd){let ok=false;try{ok=b3Rnd()===true}catch(e){console.error('SM3D draw',e);b3Rnd=null}b3Shown=ok;if(ok)return}b3Shown=false;return d0.apply(this,arguments)}})();
// Kylän ilmoitus (woToast) lähetetään toast-tapahtumana (v1.1). Jos kuvaa ei ole tai yksikään kuuntelija ei palauta true,
// se näytetään pelin HTML-ilmoituksena. world.js kutsuu tätä.
function b3Toast(t){if(String(screen)!=='world')return;const s=b3Str(t);if(!s)return;if(b3Shown&&b3Emit('toast',{text:s,duration:2.8}))return;
 if(typeof meToast!=='function')return;try{meToast('<div><b>'+esc(String(t))+'</b></div>')}catch(e){}}

// K89: odotuskuva, kun 3D-näkymä ei ole vielä valmis. Vanhoja 2D-kuvia ei enää ole. Jos kuvaa ei tule, kerrotaan mitä voi tehdä.
let b3ET=0,b3EL=0;
function b3Ei(){const n=performance.now(),g=cx,w=g.canvas.width,h=g.canvas.height;if(n-b3EL>500)b3ET=n;b3EL=n;if(window.SM3D_LATAA)b3ET=n-400;const d=window.SM3D_EI?1e5:n-b3ET;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='#120c1e';g.fillRect(0,0,w,h);
 if(d>350){g.fillStyle='#ffe9b8';g.textAlign='center';g.textBaseline='middle';g.font='700 '+Math.round(w/42)+'px system-ui';
  if(d<9000)g.fillText('🌲 '+LL('Hetki vain…','Just a moment…'),w/2,h/2);
  else{g.fillText(LL('3D-kuva ei käynnistynyt.','The 3D view did not start.'),w/2,h/2-w/42);g.fillText(LL('Tallennuksesi on turvassa. Lataa sivu uudelleen.','Your save is safe. Please reload the page.'),w/2,h/2+w/42)}}
 g.restore()}

// K85: 3D-näkymä voi antaa kameran. fn({from:[x,y],to:[x,y]}) palauttaa kuvan data-osoitteena tai tyhjän.
let b3Cam=null;
function b3Snap(q){if(!b3Cam||!b3Shown)return'';const u=b3Cam(q);return typeof u==='string'&&/^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(u)?u:''}
window.SM3D=Object.freeze({version:1,minor:2, // v1.1 ja v1.2 (kaupunki): lisäykset ovat valinnaisia, v1-näkymä toimii ennallaan
 getCurrentScene:()=>String(screen),
 getWorldData:b3World,
 getFrameState:b3Frame,
 getPlayerAppearance:b3PlayerLook,
 getNpcAppearance:b3NpcLook,
 getCityData:b3City,getCityFrame:b3CityFrame, // v1.2: null kaupungin ulkopuolella
 setMoveInput:b3MoveIn,
 goTo:b3GoTo,goToPlace:b3GoPlace,
 interact:b3Act,interactWith:b3ActWith,
 isInputBlocked:b3Blocked,
 setSnapshot(fn){b3Cam=typeof fn==='function'?fn:null;return true},
 setRenderer(fn){b3Rnd=typeof fn==='function'?fn:null;return true},
 subscribe(ev,fn){const L=B3_L[ev];if(!L)throw new Error('SM3D: tuntematon tapahtuma '+ev);if(typeof fn!=='function')throw new Error('SM3D: kuuntelija puuttuu');
  L.push(fn);let live=true;return()=>{if(!live)return;live=false;const i=L.indexOf(fn);if(i>=0)L.splice(i,1)}}}); // K72: peruutus vain kerran (sama fn voi olla tilattuna kahdesti)
