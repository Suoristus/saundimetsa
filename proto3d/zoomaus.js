// Kartan zoomaus kylässä, Astrassa ja kaupungeissa: hiiren rulla, kahden sormen nipistys ja puhelimen +/−-napit.
// Taso on kaikille näkymille yhteinen ja tallentuu asetuksiin (SETTINGS.zoom, js/meta.js).
const MAPS='#trial-map,#trial-astra,#trial-stadi',STEP=1.25,MAX=1.9;
const low=()=>document.body.classList.contains('mob')?.55:.72,fit=v=>Math.min(MAX,Math.max(low(),v));
let level=0,goal=0,last=0,saving=0,bar,plus,minus;

// Piirron taso. Napin painallus liukuu uuteen tasoon, nipistys ja rulla seuraavat kättä suoraan.
export function zoomNow(){
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 if(!level)level=goal=fit(SETTINGS.zoom||1);
 level=Math.abs(goal-level)<.002||SETTINGS.reduceFx?goal:level+(goal-level)*(1-Math.exp(-12*dt));
 return level;
}
function set(v,direct){
 if(!goal)zoomNow();
 goal=fit(v);if(direct)level=goal;
 plus.disabled=goal>=MAX-.001;minus.disabled=goal<=low()+.001;
 clearTimeout(saving);saving=setTimeout(()=>{SETTINGS.zoom=Math.round(goal*1000)/1000;meSaveSettings()},500);
}
export const zoomWheel=e=>{e.preventDefault();if(!goal)zoomNow();set(goal*Math.exp(-.001*e.deltaY),true)};
// Napit näkyvät vain puhelimella ja vain, kun kartalla voi liikkua.
export function zoomBar(on){if(bar&&bar.hidden===on){bar.hidden=!on;if(on)set(goal||zoomNow(),true)}}

export function installZoom(stage,blocked){
 addCss(`#trial-zoom{display:none}
 body.mob #trial-zoom:not([hidden]){display:flex;gap:8px;position:absolute;left:12px;bottom:132px;z-index:4}
 body.mob #trial-zoom button{width:46px;height:44px;min-height:0;padding:0;border-radius:11px;border:1px solid #9682bb;background:#2c2152e0;color:#fff;font:700 25px/1 system-ui;text-align:center}
 body.mob #trial-zoom button:disabled{opacity:.45}
 body.mob :is(#trial-map,#trial-astra,#trial-stadi),body.mob :is(#trial-map,#trial-astra,#trial-stadi) button{touch-action:none}`);
 bar=document.createElement('div');bar.id='trial-zoom';bar.hidden=true;
 const make=(text,label,k)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>{b.blur();if(!blocked())set((goal||zoomNow())*k)};bar.append(b);return b};
 minus=make('−',LL('Zoomaa kauemmas','Zoom out'),1/STEP);plus=make('+',LL('Zoomaa lähemmäs','Zoom in'),STEP);
 stage.append(bar);

 // Nipistys. Kartalla olevat nimilaput kelpaavat sormen paikaksi, minipelin taulu ei.
 let from=0,start=1,ended=0;
 const fingers=e=>[...e.touches].filter(t=>t.target.closest?.(MAPS)&&t.target.id!=='trial-game'),gap=([a,b])=>Math.max(20,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 const begin=e=>{const f=fingers(e);if(f.length===2&&!blocked()){from=gap(f);start=zoomNow();if(e.cancelable)e.preventDefault()}else end()};
 const end=()=>{if(from){from=0;ended=performance.now()}};
 stage.addEventListener('touchstart',begin,{passive:false});
 stage.addEventListener('touchmove',e=>{if(!from)return;const f=fingers(e);if(f.length!==2||blocked())return end();if(e.cancelable)e.preventDefault();set(start*gap(f)/from,true)},{passive:false});
 for(const n of ['touchend','touchcancel'])stage.addEventListener(n,end);
 stage.addEventListener('gesturestart',e=>e.preventDefault()); // Safari ei suurenna koko sivua
 // Nipistyksen lopuksi nostettu sormi ei lähetä pelaajaa kävelemään.
 stage.addEventListener('click',e=>{if(e.isTrusted&&(from||performance.now()-ended<350)&&e.target.closest?.(MAPS)){e.stopPropagation();e.preventDefault()}},true);
}
