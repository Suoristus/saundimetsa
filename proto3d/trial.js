// Kylän 3D-näkymä ja muiden 3D-näkymien käynnistys. peli.js lataa tämän. Pelin oma silmukka ja näppäimet säilyvät.
import {pinArt} from './pins.js';
import {installZoom,zoomBar,zoomNow,zoomWheel} from './zoomaus.js';
import * as T from './lib/three.module.js';
import {attachWorld,nearby,approach} from './bridge.js';
import {bridgeView,frameMeter} from './bridge-view.js';
import {residents} from './residents.js';
import {modelCache} from './models.js';
import {options,dev} from './options.js';
import {setFine} from './folk.js';
import {enlist} from './folk-cast.js';
import {assets} from './k73.js';
import {prepareLand} from './land.js';
import {installPlots} from './plots.js';
import {decorate} from './grove.js';
import {critters} from './critters.js';
import {pickups,undergrowth} from './trinkets.js';
import {barrel,moose,homestead} from './places.js';
import {siwa} from './shopfront.js';
import {cabin,pond} from './homes.js';
import {church} from './kirkko.js';
import {mall,tori} from './tori.js';
import {yard} from './yard.js';
import {station} from './station.js';
import {villageGames} from './kylapeli.js';
import {snapshot,watcher} from './vahti.js';
import {dressVillage} from './dress.js';
import {installShop} from './shop.js';
import {installDaw} from './daw.js';

const api=window.SM3D,base=document.getElementById('cv'),dialog=document.getElementById('dlg');
const layer=document.createElement('div'),tools=document.createElement('div');
layer.id='trial-map';tools.id='trial-controls';
layer.hidden=tools.hidden=true;
dialog.before(layer,tools);
addCss(`
#trial-map{position:absolute;overflow:hidden;border-radius:10px;isolation:isolate}
#stage #trial-map canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0}
#trial-map button,#trial-controls button{position:absolute;background:#152b29ef;color:#fff4cd;border:1px solid #e8dfaa72;border-radius:9px;padding:5px 9px;min-height:28px;font-size:13px;font-weight:bold;white-space:nowrap;line-height:1.15;cursor:pointer}
#trial-map button{transform:translate(-50%,-100%);background:#fff7deeb;color:#19352b}
#trial-map button:hover,#trial-controls button:hover{background:#f9dd79;color:#1c342f}
#trial-map button.goal{background:#ffd84a;border-color:#241438;color:#241438}
#trial-map button[hidden],#trial-controls [hidden]{display:none}
#trial-controls{position:absolute;left:8px;top:8px}
#trial-controls select{max-width:145px;margin-left:4px;padding:4px;background:#152b29ef;color:#fff4cd;border-radius:8px;font-size:13px}
#trial-controls button{position:static}
#trial-controls button.quality{margin-left:4px}
body.mob #trial-controls button.quality{display:none}
#trial-controls output{display:block;color:white;background:#142522dc;font:11px monospace;padding:3px 6px;border-radius:5px;pointer-events:none}
#trial-map button.action{bottom:6%;left:50%;transform:translateX(-50%);background:#f6cb64;max-width:95%;white-space:normal}
#trial-map button.talk{padding:0 6px;min-width:25px;min-height:23px;border:1px solid #fff9d8;background:#284950;color:white;border-radius:12px 12px 12px 3px}
#trial-map button.talk.say{padding:2px 10px;min-height:25px;background:#fffbe8;color:#22313a;border-color:#284950;font-weight:600;border-radius:13px 13px 13px 3px;z-index:3;box-shadow:0 2px 5px #0f241c55}
#stage #trial-map canvas#trial-game{background:none;box-shadow:none;z-index:4;touch-action:none;cursor:pointer}
#stage #trial-map canvas#trial-game[hidden]{display:none}
#trial-map button.talk:is(:focus-visible,:hover){background:#f6cb64;color:#142522;z-index:2}
#trial-map button.talk:is(:focus-visible,:hover)::after{content:attr(data-name);padding-left:4px}
#trial-map button.find{padding:0;width:36px;height:44px;min-height:0;border:0;background:none;filter:drop-shadow(0 3px 2px #0f241c88);transform-origin:50% 100%;transition:scale .16s}
#trial-map button.find svg{display:block;width:100%;height:100%;animation:find-bob 2.6s ease-in-out infinite;animation-delay:var(--d)}
#trial-map button.find:is(:hover,:focus-visible){scale:1.22;z-index:3;background:none}
#trial-map button.find.near{scale:1.18;z-index:2;filter:drop-shadow(0 0 5px #ffe08a) drop-shadow(0 3px 2px #0f241c88)}
#trial-map button.find.near:hover{scale:1.3}
#trial-map button.find:focus-visible{outline:2px solid #ffe08a;outline-offset:1px;border-radius:14px}
@keyframes find-bob{50%{transform:translateY(-3px)}}
@media(prefers-reduced-motion:reduce){#trial-map button.find svg{animation:none}}
.me-rfx #trial-map button.find svg{animation:none}
body.mob #trial-map button.find{width:42px;height:51px}
body.mob #trial-controls{position:absolute;left:auto;right:calc(6px + env(safe-area-inset-right));top:calc(55px + env(safe-area-inset-top))}
body.mob #trial-controls output{display:none}
body.mob #trial-controls button,body.mob #trial-controls select{display:block;width:44px;height:44px;margin:0 0 5px;padding:0;border:1px solid #9682bb;background:#2c2152ee;color:white;border-radius:11px}
body.mob #trial-controls select{appearance:none;opacity:0;cursor:pointer}
body.mob #trial-controls label{display:block;position:relative;width:44px;height:44px;background:#2c2152ee;border:1px solid #9682bb;border-radius:11px}
body.mob #trial-controls label::before{content:'➜';position:absolute;inset:0;display:grid;place-items:center;font-size:23px;pointer-events:none}
body.mob #trial-controls label:focus-within{outline:2px solid #f6cb64}
body.mob #trial-controls [hidden]{display:none}
body.mob #trial-controls button{font-size:0;text-align:center;padding:0;display:grid;place-content:center}
body.mob #trial-controls button::after{content:attr(data-mode);font-size:14px}
body.mob #trial-map button.action{bottom:auto;top:calc(54% + 18px);max-width:65%;min-height:38px;z-index:1}
body.mob #trial-map button.talk{min-width:34px;min-height:30px}
body.mob #trial-map button.talk:not(:focus-visible)::after{content:none}
`);
function button(parent,label,fn){
 const b=document.createElement('button');
 b.type='button';b.textContent=label;
 b.onclick=()=>{b.blur();fn()};
 parent.append(b);
 return b;
}
let renderer,view,link,world,dirty=true,last=0,lost=0;
// Kylän mallit. Talot, eläimet, marjat ja pihat tehdään koodista, loput tiedostoista (k73-list.js, models.js).
const buildings=modelCache(),plots=installPlots(),coarse=matchMedia('(pointer:coarse)').matches,shadows=()=>renderer.shadowMap.enabled;
const made={home:()=>buildings('home'),siwa,spuge:mall,mohi:cabin,lampi:pond,sauna:barrel,party:moose,joro:homestead,kirkko:church};
for(const [id,make] of Object.entries({...critters,...pickups}))made[id]=()=>make;
// Vene, traktori, lippu ja mökki ovat pihan omia malleja (yard.js, dress.js)
for(const id of ['boat','tractor','flag','pispala_puutalo'])made[id]=()=>new T.Group();
const village=assets(made);
// Kylä näytetään, kun mallit ovat valmiina. Hitaalla verkolla puuttuvat mallit tulevat perässä.
let loaded=false;
export const ready=Promise.race([Promise.all([village.ready,prepareLand(),...['brush','reed','rock'].map(buildings)]),new Promise(r=>setTimeout(r,12000))]).then(()=>{loaded=true});
const grove=decorate(village.attach,buildings,WO_PKP,shadows);
spUlos(1); // Sillanpään tori on ulkoalue kylässä (tori.js)
SM3D.setSnapshot(q=>view&&renderer?snapshot(renderer,view,[crowdNow?.rig?.('pahlav_k')?.root],q):''); // kirkon vahdin kamera (vahti.js)
const addAll=(...a)=>{
 const v=a[0],parts=[grove(...a),dressVillage(v,LL),yard(v),tori(v),station(v),villageGames(v,id=>crowdNow?.rig?.(id)),watcher(v),undergrowth(v,WO_PKP,shadows,options.get('mobile')!=='1'&&!coarse)];
 return {update(...q){for(const p of parts)p.update(...q)},dispose(){for(const p of parts)p.dispose()}};
};
let detail=options.get('quality'),sample='';
const measure=frameMeter(options.get('sample')==='60'?60000:5000);
function resetMeter(){measure(null);sample='';last=0}
document.addEventListener('visibilitychange',resetMeter);
const labels=new Map(),stats=document.createElement('output'),reserved=[];
let width,height,phone;
// Laske peitot ilman selaimen uutta asettelua jokaisella piirrolla.
function reserve(x,y,w,h){
 const rect={left:x-w/2,right:x+w/2,top:y-h,bottom:y};
 if(reserved.some(r=>r.left<rect.right+3&&rect.left<r.right+3&&r.top<rect.bottom+3&&rect.top<r.bottom+3))return false;
 reserved.push(rect);return true;
}
function place(b,p,w,h){
 const x=(1+p.x)*width/2,y=(1-p.y)*height/2;
 b.hidden=x<w/2||x>width-w/2||y<h||y>height||!reserve(x,y,w,h);
 if(!b.hidden){
  b.style.left=Math.round(x)+'px';
  b.style.top=Math.round(y)+'px';
 }
}
if(coarse||options.get('mobile')==='1')setFine(.7);
const models=enlist(new Map());
function talkPin({id,name,modelId}){
 const poster=modelId==='poster';
 const b=button(layer,poster?'ⓘ':'•••',()=>link.interact('npc',id));
 b.className='talk';b.dataset.name=name||'';
 b.setAttribute('aria-label',(poster?LL('Lue ','Read '):LL('Juttele ','Talk to '))+(name||LL('kyläläinen','villager')));
 // K85: puhe näkyy kuplassa hetken. Vieressä oleva ja puhuva hahmo pitää kuplansa aina näkyvissä.
 let said=null;
 b.say=t=>{if(t===said)return;said=t;b.textContent=t||(poster?'ⓘ':'•••');b.classList.toggle('say',!!t)};
 b.place=(p,near)=>{
  if(!said&&!near)return place(b,p,phone?38:32,phone?32:25);
  const w=Math.min(width-12,said?said.length*(phone?7.6:7.1)+20:phone?38:32),x=(1+p.x)*width/2,y=(1-p.y)*height/2;
  if(said&&!near&&(x<0||x>width||y<30||y>height))return b.hidden=true;
  nearPin(b,p);b.style.left=Math.round(Math.min(width-w/2-4,Math.max(w/2+4,x)))+'px';
 };
 return b;
}
// K85: pelin omat minipelit (kyykkä, lavatanssit, avanto, revontulet) piirtyvät läpinäkyvälle pinnalle 3D-kylän päälle.
const board=document.createElement('canvas');board.id='trial-game';board.hidden=true;layer.append(board);
board.addEventListener('pointerdown',e=>{e.preventDefault();api.interact()});
function drawBoard(game){
 if(board.hidden!==!game)board.hidden=!game;
 if(!game)return;
 const k=Math.min(2,devicePixelRatio||1),w=Math.round(width*k),h=Math.round(height*k);
 if(board.width!==w||board.height!==h){board.width=w;board.height=h}
 const g=board.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(w/VW,0,0,h/VH,0,0);woMgDraw(g);
}
const walk=document.createElement('select'),route=document.createElement('label');
walk.setAttribute('aria-label',LL('Kävele kohteeseen','Walk to a destination'));
route.title=walk.getAttribute('aria-label');
route.append(walk);
walk.onchange=()=>{
 const id=walk.value;
 walk.selectedIndex=0;walk.blur();
 if(labels.has(id))link?.interact('place',id);
 else if(link)approach(link,targets,id);
};
tools.append(route);
const quality=button(tools,'',()=>{
 detail=renderer.shadowMap.enabled?'low':'high';dirty=true;
});
quality.className='quality';
stats.setAttribute('aria-live','off');
if(dev)tools.append(stats);
const action=button(layer,'',()=>link?.interact());
action.className='action';action.hidden=true;
const point=new T.Vector3(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
const finds=new Map(),nearGroup=document.createElement('optgroup');
nearGroup.label=LL('Lähellä','Nearby');
const items={
 woodsorrel:LL('Ketunleipä','Wood sorrel'),blueberry:LL('Mustikka','Blueberry'),
 chanterelle:LL('Suppilovahvero','Funnel chanterelle'),lingonberry:LL('Puolukka','Lingonberry'),
 pinecone:LL('Jäinen käpy','Frosty pinecone'),bottle:LL('Pullo','Bottle')
};
let targets=new Map();
// Pelaajan vieressä kuvake ei koskaan katoa: se nousee hahmon pään yläpuolelle ja pysyy klikattavana.
const PIN_NEAR=110;
function nearPin(b,p){
 const x=(1+p.x)*width/2,y=(1-p.y)*height/2,head=height*.54-60;
 const lift=Math.min(1,Math.max(0,(64-Math.abs(x-width/2))/34));
 b.hidden=false;
 b.style.left=Math.round(x)+'px';
 b.style.top=Math.round(y+(Math.min(y,head)-y)*lift)+'px';
}
function showFinds(state){
 targets=nearby(state);
 for(const [key,f] of finds)if(!targets.has(key)){
  f.pin.remove();f.option.remove();finds.delete(key);
 }
 for(const [key,p] of targets){
  let f=finds.get(key);
  if(!f){
   const symbol=p.kind==='bottle'?'♻':p.kind==='forage'?'♧':p.type==='post'?'✉':p.type==='rec'?'♪':'ⓘ';
   const text=p.label||items[p.modelId]||LL('Tutki','Inspect');
   // Vieressä oleva kohde toimii heti, kauempana oleva kävellään ensin luokse.
   const pin=button(layer,'',()=>pin.classList.contains('near')&&key.startsWith('poi/')?link.interact():approach(link,targets,key));
   pin.innerHTML=pinArt(p);pin.style.setProperty('--d',-(finds.size*.37%2.6)+'s');
   pin.className='find';pin.title=text;pin.setAttribute('aria-label',text);
   const option=new Option(symbol+' '+text,key);
   nearGroup.append(option);f={pin,option};finds.set(key,f);
  }
  const {interaction,inputBlocked,player}=state.frame,own=interaction?.type==='poi'&&interaction.id===p.id;
  const gap=Math.hypot(p.x-player.x,p.y-player.y);
  f.pin.classList.toggle('near',own);
  point.set(p.x/20,p.kind ? .13 : .68,p.y/20).project(view.camera);
  if(inputBlocked||Math.abs(point.z)>1)f.pin.hidden=true;
  else if(own||gap<PIN_NEAR)nearPin(f.pin,point);
  else place(f.pin,point,phone?40:34,phone?50:42);
 }
 nearGroup.hidden=!finds.size;
}
function release(){
 view?.dispose();view=world=null;
 for(const {pin} of finds.values())pin.remove();
 finds.clear();targets.clear();nearGroup.replaceChildren();
 for(const b of labels.values())b.remove();
 labels.clear();
}
let displayed,crowdNow;
function show(on){
 if(!on)sync();
 if(on===displayed)return;
 displayed=on;
 layer.hidden=!on;
 if(on){
  if(!base.hasAttribute('aria-hidden'))base.setAttribute('aria-hidden','true');
 }else base.removeAttribute('aria-hidden');
 stats.hidden=route.hidden=quality.hidden=!on;
 if(!on){dirty=true;resetMeter()}
}
function init(){
 renderer=new T.WebGLRenderer({antialias:!matchMedia('(pointer:coarse)').matches});
 renderer.shadowMap.type=T.PCFShadowMap;
 const cv=renderer.domElement;
 cv.setAttribute('aria-label',LL('Käkiaho 3D','Käkiaho 3D'));
 layer.prepend(cv);
 cv.addEventListener('click',e=>{
  if(!displayed||!view||api.isInputBlocked())return;
  const r=cv.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},view.camera);
  if(ray.ray.intersectPlane(ground,point))link.walkTo(point.x,point.z);
 });
 cv.addEventListener('wheel',e=>{
  if(!api.isInputBlocked())zoomWheel(e);
 },{passive:false});
 // Näytönohjain voi viedä kuvan hetkeksi (puhelimen tausta, ajurin nollaus). Näkymät kootaan uudelleen, enintään kolmesti.
 cv.addEventListener('webglcontextlost',()=>{
  link?.detach();link=null;renderer.dispose();renderer=null;cv.remove();dirty=true;
  if(++lost<4)setTimeout(connect,1200);
 });
}
function layout(){
 const r=base.getBoundingClientRect(),s=base.parentElement.getBoundingClientRect();
 const w=Math.round(r.width),h=Math.round(r.height);
 if(!w||!h)return false;
 Object.assign(layer.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:w+'px',height:h+'px'});
 width=w;height=h;phone=document.body.classList.contains('mob');
 const mobile=phone||matchMedia('(pointer:coarse)').matches||w<600;
 const high=detail==='high'||(detail!=='low'&&!mobile);
 renderer.shadowMap.enabled=high;
 quality.textContent=high?LL('Korkea','High'):LL('Matala','Low');
 quality.title=LL('Vaihda 3D-laatua','Change 3D quality');
 resetMeter();
 renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.5:1,Math.sqrt((high?2200000:940000)/(w*h))));
 renderer.setSize(w,h,false);view?.resize(w,h,mobile);dirty=false;
 return true;
}
const resize=new ResizeObserver(()=>{dirty=true});
resize.observe(base);resize.observe(base.parentElement);
function draw(state){
 if(!loaded)return false;
 if(world!==state.world){
  for(const p of state.world.PLACES)p.plot=plots(p.id);
 }
 if(!renderer)init();
 if(!view){
  crowdNow=residents(api,models,talkPin);
  view=bridgeView(state.world,renderer,crowdNow,addAll);dirty=true;
 }
 if(dirty&&!layout())return false;
 const now=performance.now();
 const {frame}=state;
 reserved.length=0;
 const center=height*.54;
 reserve(width/2,center+6,44,68);
 const secret=frame.interaction?.type==='poi'&&state.world.WO_POI.some(p=>p.id===frame.interaction.id&&p.secret);
 const text=secret?LL('[E] Tutki','[E] Inspect'):frame.interaction?.text?'[E] '+frame.interaction.text:'';
 action.hidden=!text||frame.inputBlocked;
 if(!action.hidden){
  if(action.textContent!==text)action.textContent=text;
  const w=Math.min(width*(phone ? .65 : .95),30+text.length*8.6);
  reserve(width/2,phone?center+72:height*.94,w,phone?54:33);
 }
 if(phone){
  reserve(width-29,155,56,155);
  reserve(62,height-128,108,50);
  reserve(width/2,height,width,Math.min(135,height*.22));
  reserve(Math.min(235,width/2),width>height?100:170,Math.min(470,width),width>height?100:170);
 }else if(typeof huOn!=='undefined'&&huOn){for(const r of huRects())reserve(...r)}
 else reserve(174,64,348,64);
 if(!view.draw(state,now/1000,zoomNow()))return false;
 if(tools.hidden!==frame.inputBlocked)tools.hidden=frame.inputBlocked;
 if(world!==state.world){
  world=state.world;
  walk.replaceChildren(new Option(LL('Kävele…','Walk to…'),''),nearGroup);
  for(const p of world.PLACES){
   if(!p.discovered){labels.get(p.id)?.remove();labels.delete(p.id);continue}
   walk.add(new Option(p.nimi,p.id));
   if(!labels.has(p.id))labels.set(p.id,button(layer,p.nimi,()=>link.interact('place',p.id)));
  }
 }
 for(const p of view.stops){
  const b=labels.get(p.id);
  if(!b)continue;
  point.set(p.x,p.h+.18,p.z).project(view.camera);
  const atDoor=frame.interaction?.type==='place'&&frame.interaction.id===p.id;b.classList.toggle('goal',frame.guide?.id===p.id);
  if(atDoor||frame.inputBlocked||Math.abs(point.z)>1)b.hidden=true;
  else place(b,point,28+b.textContent.length*8.6,32);
 }
 showFinds(state);drawBoard(frame.game);
 const measurement=measure(frame.inputBlocked||document.body.classList.contains('me-open')?null:now);
 if(measurement)sample=Math.round(measurement.fps)+' FPS · p95 '+measurement.p95.toFixed(1)+' ms · ';
 if(now-last>500){
  const {geometries,textures}=renderer.info.memory;
  stats.dataset.calls=renderer.info.render.calls;
  stats.dataset.triangles=renderer.info.render.triangles;
  stats.textContent=sample+geometries+' geo · '+textures+' tex';
  last=now;
 }
 return true;
}
function connect(){
 link=attachWorld(api,{draw,show,release});
}
function sync(){tools.hidden=api.getCurrentScene()!=='world'||api.isInputBlocked()}
for(const event of ['sceneChanged','dialogOpened','dialogClosed'])api.subscribe(event,sync);
connect();sync();
// Zoomausnapit näkyvät, kun jokin 3D-kartta on esillä eikä valikko tai minipeli ole päällä.
// Kaupungissa isInputBlocked on aina tosi (bridge3d.js), joten siellä katsotaan dialogi ja valikko.
const mapOpen=()=>api.getCurrentScene()==='world'?!!displayed&&!api.isInputBlocked():KP_3D.vis===true&&!dlg&&!meView;
installZoom(base.parentElement,()=>!mapOpen());
on('frame',()=>zoomBar(document.body.classList.contains('mob')&&mapOpen()));
// Muut näkymät käyttävät samaa piirtäjää. prepare antaa sen valmiina tai tyhjän, restore palauttaa kylän koon.
const enabled=()=>!!link,restore=()=>{dirty=true};
function prepare(resize){if(!renderer)init();if((dirty||resize)&&!layout())return null;return renderer}
const shared={base,layer,dialog,models,button,enabled,prepare,restore};
installDaw({layer,enabled,borrow(){if(!link)return null;if(!renderer)init();dirty=true;return renderer}}); // kotistudio ja DAW läppärin ruudulla
export const puuttuu=[]; // näkymät, joiden koodi ei latautunut (peli.js hakee tiedostot uudelleen)
const add=(file,name,start)=>import(file).catch(e=>{puuttuu.push(name);throw e}).then(start).catch(e=>console.error(name+' 3D',e));
export const scenes=Promise.all([
 add('./rooms.js','Sisätilat',rooms=>installShop({...shared,rooms,high:()=>!phone})),
 add('./astra.js','Astra',m=>m.installAstra(shared)),
 ...(kpAuki()?[add('./stadi.js','Kaupunki',m=>m.installStadi(shared))]:[]), // K92: kaupungit kiinni versiossa 0.5
 add('./gig.js','Keikka',m=>m.installGig(shared)),
 add('./trip.js','Opastusmatka',m=>m.installTrip(shared)),
 add('./matkat.js','Matkat',m=>m.installTravel(shared)),
 add('./fish.js','Kalastus',m=>m.installFish(shared)),
 add('./bileet.js','Bileet',m=>m.installParty(shared))
]);
if(dev){ // ?dev=1: oikotiet Astraan, Stadiin ja harjoituskeikalle ilman palkkiota
 button(tools,LL('🌲 Astraan','🌲 To Astra'),()=>kpGo('astra')).dataset.mode='🌲';
 if(kpAuki())button(tools,LL('🏙️ Stadiin','🏙️ To Helsinki'),()=>kpGo('stadi')).dataset.mode='🏙️';
 const gigs=document.createElement('select');gigs.setAttribute('aria-label',LL('Kokeile keikkaa','Try a gig'));
 gigs.append(new Option(LL('🎧 Keikalle…','🎧 To a gig…'),''),...Object.entries(DJ_VEN).map(([id,v])=>new Option(v.n,id)));const gigBox=document.createElement('label');gigBox.className='gig';gigBox.append(gigs);tools.append(gigBox);addCss("body.mob #trial-controls label.gig{margin-top:5px}body.mob #trial-controls label.gig::before{content:'🎧'}");
 gigs.onchange=()=>{const venue=gigs.value;gigs.selectedIndex=0;gigs.blur();if(!venue||dlg)return;startParty('gig',{n:LL('Harjoituskeikka','Practice gig'),venue,pay:0,gain:0,hype:0,loc:DJ_VEN[venue].n,...(venue==='festival'?{stage:'astra_ss'}:{})},1);startSet()};
}
