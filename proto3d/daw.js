// Kotistudio pelissä: kamera ajaa huoneesta läppärille, ja pelin oma DAW (#panel) avautuu sen ruudulle.
// Biisi, ääni, tallennus ja kaikki DAW:n napit ovat pelin (studio.js). Tämä vain lukee tilaa ja siirtää paneelin paikalleen.
import {MathUtils as T} from './lib/three.module.js';
import {dawRoom,warp} from './daw-room.js';

const INK={lead:'#c66bff',slide:'#8a6ad8',acid:'#b6ff3a',pad:'#6ad7c9',bass:'#4fc3ff',fx:'#ff8a5c',perc:'#ffd84a',ohat:'#ffb347',hat:'#ffb347',clap:'#ff7ad1',snare:'#ff7ad1',kick:'#7dff6a',acc:'#ffffff'};
const get=(f,or)=>{try{return f()??or}catch{return or}};

// Kopio kaikesta, mikä näkyy huoneessa.
export function roomState(){
 const s=S||{},g=s.gear||{},lv=k=>Math.max(0,Math.min(3,g[k]|0)),env=get(()=>window.SM3D.getFrameState().environment,{}),sp={},tracks=Array.isArray(s.tracks)?s.tracks:[];
 for(const k of['dm','muuk','ehon','kangas','rec'])sp[k]=!!get(()=>stSpOk(k),false);
 const own={};for(const k of['chair','decks','ctrl','pa','press','smoke','phones','lights','deco','recorder'])own[k]=!!s.own?.[k];
 const season=['spring','summer','autumn','winter'].includes(env.season)?env.season:'summer';
 return {gear:{synth:lv('synth'),mon:lv('mon'),fx:lv('fx')},home:Math.max(0,Math.min(2,s.homeLv|0)),own,sp,season,winter:season==='winter',night:Math.round(2*Math.max(0,Math.min(1,+env.night||0)))/2,stress:Math.max(0,Math.min(100,+s.stress||0)),
  tracks:tracks.length,titles:tracks.slice(-4).map(t=>String(t?.name)),guest:get(()=>({mohi:'mohikaani',pahlav:'pahlav_k'})[stCollab.who]||stCollab.who,null),art:get(()=>stArt(),''),logoAt:get(()=>pcLogoVer(),0)};
}
export const keyOf=o=>JSON.stringify({...o,stress:Math.min(5,Math.floor(o.stress/18))});

// Pieni kuva oikeasta biisistä läppärin ruudulle. Näkyy vain kamera-ajon ja huoneen aikana.
function sketch(cv,step){
 const g=cv.getContext('2d'),w=cv.width,h=cv.height,p=ST?.p||{},off=(ST?.bar|0)*16;g.fillStyle='#1a1430';g.fillRect(0,0,w,h);g.fillStyle='#2b2150';g.fillRect(0,0,w,34);
 g.fillStyle=step>=0?'#7dff6a':'#9a8fc4';g.fillRect(10,9,54,17);g.fillStyle='#e9e4ff';g.font='bold 17px sans-serif';g.textBaseline='middle';g.fillText(String(ST?.name||'').slice(0,34),78,18);
 const rows=ROWS.filter(r=>get(()=>stU(r.req),true)),top=46,rh=(h-top-10)/rows.length,cw=(w-84)/16;
 rows.forEach((r,j)=>{const y=top+j*rh,c=INK[r.type]||INK[r.sec]||'#c66bff';g.fillStyle=c;g.globalAlpha=.55;g.fillRect(10,y+rh*.25,44,rh*.45);g.globalAlpha=1;for(let i=0;i<16;i++){const on=p[r.id]?.[off+i];g.fillStyle=on?c:i%4?'#241b45':'#33285f';g.fillRect(70+i*cw,y,cw-2,rh-1.5)}});
 if(step>=0){g.fillStyle='#ffffff40';g.fillRect(70+step%16*cw,top-4,cw-2,h-top-4)}
}

export function installDaw({layer,borrow,enabled}){
 const panel=document.getElementById('panel'),root=document.body,back=document.createElement('div'),pins=document.createElement('div');
 back.id='daw-room';pins.id='daw-pins';back.hidden=pins.hidden=true;back.setAttribute('aria-hidden','true');root.prepend(back);root.append(pins);
 addCss(`
 #daw-room{position:fixed;inset:0;z-index:0;overflow:hidden;background:#120c20}
 #daw-room canvas{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0;transform:none}
 #daw-pins{position:fixed;inset:0;z-index:4;pointer-events:none}
 #daw-pins button{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;font:600 13px system-ui;min-height:34px;padding:5px 11px;border-radius:17px;white-space:nowrap;background:#1a1430e6;color:#fff4d2;border:1px solid #8a7ac0;box-shadow:0 2px 8px #0006}
 #daw-pins .foot{position:absolute;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px}
 #daw-pins .foot button{position:static;transform:none}
 body:not(.mob):has(#me-hint:not([style*="none"])) #daw-pins .foot{bottom:118px}
 body.mob #daw-pins .foot{bottom:auto;top:calc(56px + env(safe-area-inset-top))}
 body.mob.mb-port #daw-pins .foot{top:calc(92px + env(safe-area-inset-top))}
 #daw-pins button.go{background:#f6cb64;color:#1c1430;border-color:#fff0b8;font-size:15px;min-height:44px;border-radius:22px;padding:8px 16px}
 #daw-pins button:is(:hover,:focus-visible){background:#ffe08a;color:#1c1430}
 #daw-pins button i{font-style:normal;color:#b6ff3a;letter-spacing:1px;margin-left:5px}
 #daw-pins button:is(:hover,:focus-visible) i{color:#3a5a10}
 #daw-pins.slim button:not(.go) span{display:none}
 #daw-pins.slim button:not(.go){min-width:44px;min-height:44px;padding:0;text-align:center}
 body.daw-on #app{pointer-events:none}
 body.daw-on:not(.mob):not(.hud3) #hud{background:#120c20d9;border-radius:6px;box-shadow:0 0 0 6px #120c20d9}
 body.daw-on #me-tut{background:linear-gradient(90deg,#28502ff5,#461e64f5)}
 body.daw-on #app>*{pointer-events:auto}
 body.daw-on:not(.mob) #panel{height:var(--daw-h,560px);overflow:auto;overscroll-behavior:contain;scrollbar-color:#5a4a90 #150f28;border-radius:3px;background:#1a1430}
 body.daw-on:not(.mob) #panel>.panel{border:0;border-radius:0;margin:0;min-height:100%}
 body.daw-on #panel.daw-move{pointer-events:none;transform-origin:0 0;will-change:transform,opacity;overflow:hidden}
 body.daw-on #panel.daw-away{visibility:hidden;pointer-events:none}
 #panel .daw-bar{display:flex;margin:4px 0}
 body:not(.daw-on) #panel .daw-bar{display:none}
 `);
 let room,key='',cv,k=0,to=1,hold=0,wait=0,failed=false,size='',look,sketched=-9,rect,tall=0,since=0,late=0,laid=-1;
 const picture=document.createElement('canvas');picture.width=528;picture.height=352;
 const calm=()=>!!get(()=>SETTINGS.reduceFx,false)||matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>root.classList.contains('mob');
 const here=()=>!failed&&enabled()&&window.SM3D.getCurrentScene()==='studio';
 const bars=n=>'●'.repeat(n+1)+'○'.repeat(3-n);
 function pin(id,icon,text,fn,go,level){const b=document.createElement('button'),t=document.createElement('span');b.type='button';b.append(icon+' ',t);t.textContent=text;if(level!==undefined){const i=document.createElement('i');i.textContent=bars(level);t.append(i)}b.setAttribute('aria-label',text+(level!==undefined?', '+GEARLV[level]:''));b.title=b.getAttribute('aria-label');if(go)b.className='go';b.onclick=()=>{b.blur();fn()};b.dataset.spot=id;pins.append(b);return b}
 function label(){
  pins.replaceChildren();const g=room.state.gear;
  const foot=document.createElement('div');foot.className='foot';pins.append(foot);
  foot.append(pin('laptop','💻',LL('Istu koneelle','Sit at the laptop'),sit,true),pin('door','🚪',LL('Kylään','To the village'),()=>{stop();setScreen('world')},true));
  pin('synth','🎹',LL('Syntikka','Synth'),()=>stAudit('l3'),false,g.synth);pin('mon','🔈',LL('Monitorit','Monitors'),()=>stAudit('kick'),false,g.mon);pin('fx','🎛',LL('Efektilaatikko','Effects box'),()=>stAudit(get(()=>stU({fx:1}),false)?'zap':'hat'),false,g.fx);
 }
 function sit(){to=1;if(calm())k=1;pins.hidden=true}
 function stand(){to=0;panel.scrollTop=0;if(calm())k=0}
 // Nappi DAW:n yläosaan. Peli rakentaa paneelin usein uudelleen.
 function bar(){const at=panel.querySelector('#stroom');if(!at||at.previousElementSibling?.classList.contains('daw-bar'))return;const d=document.createElement('div'),b=document.createElement('button');d.className='daw-bar';b.type='button';b.textContent='🪑 '+LL('Katso huonetta','Look around the room');b.onclick=stand;d.append(b);at.before(d)}
 new MutationObserver(()=>{if(here())bar()}).observe(panel,{childList:true});
 function build(){
  const o=roomState();if(room&&keyOf(o)===key)return;key=keyOf(o);room?.dispose();
  const covers=get(()=>S.tracks.slice(-4).map(t=>stCoverCanvas(t,128)).filter(Boolean),[]),logo=get(()=>S.pc?.logo||+S.fans>=100?pcLogoImg(512,186):null,null);
  room=dawRoom({...o,covers,logo},{screen:picture});room.state=o;sketched=-9;label();
 }
 function open(renderer){
  build();cv=renderer.domElement;look=cv.getAttribute('aria-label');back.append(cv);back.hidden=false;root.classList.add('daw-on');size='';rect=null;tall=0;laid=-1;k=0;to=1;hold=.45;if(calm()||late>.5){k=1;hold=0}late=0; // 3D valmistui vasta, kun DAW oli jo käytössä: ei kamera-ajoa
  bar();
 }
 function finish(){
  root.classList.remove('daw-on');back.hidden=pins.hidden=true;panel.classList.remove('daw-move','daw-away');panel.style.transform=panel.style.opacity='';panel.style.removeProperty('--daw-h');
  if(cv){if(cv.parentNode===back)layer.prepend(cv);cv=null;borrow()}
  room?.dispose();room=null;key='';
 }
 // Paneelin paikka ilman muunnosta. Työpöydällä korkeus täyttää ikkunan, puhelimessa paneeli on jo koko ruutu.
 function measure(){
  const was=panel.style.transform;if(was)panel.style.transform='';
  if(!phone()){const y=panel.getBoundingClientRect().top+scrollY,h=Math.max(340,Math.round(innerHeight-y-(root.classList.contains('hud3')?14:58)));if(h!==tall){tall=h;panel.style.setProperty('--daw-h',h+'px')}}
  const r=panel.getBoundingClientRect(),next={x:r.left,y:r.top,w:r.width,h:r.height};if(was)panel.style.transform=was;
  const moved=!rect||Math.abs(rect.x-next.x)+Math.abs(rect.y-next.y)+Math.abs(rect.w-next.w)+Math.abs(rect.h-next.h)>.6;rect=next;return moved;
 }
 // laid = missä vaiheessa paneeli on viimeksi aseteltu. Napautus kesken ajon hyppää loppuun kehysten välissä, ja paneeli pitää silti vielä asetella (K114).
 function place(vw,vh){laid=k;
  const gone=k<.42;panel.classList.toggle('daw-away',gone);panel.classList.toggle('daw-move',k<1);
  if(k>=1){panel.style.transform=panel.style.opacity='';return}
  if(gone)return;const q=room.corners(vw,vh).map(([x,y])=>[x-rect.x,y-rect.y]);panel.style.transform='matrix3d('+warp(rect.w,rect.h,q).map(n=>+n.toFixed(8)).join()+')';panel.style.opacity=T.smoothstep(k,.42,.70).toFixed(3);
 }
 function update(dt){
  if(!here()){if(cv||room)finish();late=window.SM3D.getCurrentScene()==='studio'?late+dt:0;return}
  if(root.classList.contains('me-open'))return;
  const renderer=cv?(borrow()||null):borrow();if(!renderer){if(cv)finish();return}
  if(!cv)open(renderer);else if((since+=dt)>.5){since=0;build()}
  const vw=innerWidth,vh=innerHeight,moving=k!==to,quiet=calm();
  if(hold>0)hold-=dt;else if(moving)k=quiet?to:to?Math.min(1,k+dt/1.55):Math.max(0,k-dt/1.15);
  // Puhelimessa DAW peittää huoneen kokonaan: lopeta piirto.
  const covered=k>=1&&phone();if(back.hidden!==covered)back.hidden=covered;
  wait+=dt;const shifted=k>0?measure():!rect&&measure(),next=vw+'x'+vh+'@'+devicePixelRatio;
  if(k>=1&&laid===k&&!moving&&!shifted&&next===size&&(covered||wait<.05))return;
  if(next!==size){size=next;const coarse=phone()||matchMedia('(pointer:coarse)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1:1.5,Math.sqrt((coarse?940000:2200000)/(vw*vh))));renderer.setSize(vw,vh,false);renderer.shadowMap.enabled=!coarse}
  const play=!!get(()=>timer&&cur===ST,false),step=play?Math.max(0,get(()=>stVizStep,0)):-1;
  if(k<1&&(step!==sketched||moving&&sketched===-9)){sketch(picture,step);room.map.needsUpdate=true;sketched=step}
  room.pose(k,rect,vw,vh,quiet);room.update(Math.min(.1,wait),{play,step:Math.max(0,step),bpm:+get(()=>ST.bpm,145)||145,calm:quiet});wait=0;place(vw,vh);
  if(!covered)renderer.render(room.scene,room.camera);
  const free=k<=0&&to===0&&!dlg;pins.hidden=!free;
  if(free){pins.classList.toggle('slim',vw<820);for(const b of pins.querySelectorAll(':scope>button')){const p=room.spot(b.dataset.spot,vw,vh);b.hidden=!p.on;const half=b.offsetWidth/2+6;b.style.left=Math.max(half,Math.min(vw-half,p.x))+'px';b.style.top=Math.max(phone()?124:60,Math.min(vh-34,p.y))+'px'}}
 }
 addEventListener('pointerdown',()=>{if(cv&&to===1&&k<1){hold=0;k=1}},true);
 addEventListener('keydown',e=>{if(!cv||dlg||e.repeat)return;if(to===1&&k<1&&hold<=0&&['Enter','Escape'].includes(e.key))k=1;else if(to===0&&['Enter','e','E'].includes(e.key)&&!e.target.closest?.('button')){sit();e.preventDefault()}});
 on('frame',dt=>{if(failed)return;try{update(dt)}catch(e){failed=true;finish();console.warn('DAW-huone',e)}});
 return {stand,sit,get k(){return k},get room(){return room}};
}
