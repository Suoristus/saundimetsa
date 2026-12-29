// Matkojen 3D-näkymät yhdessä paikassa: Goa ja Himalaja, shamaanimatka, lennot, kohdemaisemat, Israelin kohtaukset ja Turkin vuoret.
// Pelin omat piirrot (js/intia.js, ulkomaat.js, turkki.js) piirtävät window.MK3:n aikana vain tekstit ja mittarit läpinäkyvälle kankaalle.
import {preload} from './esilataus.js';
const VIEWS={ // näkymä → [tilaolio, avain (vaihtuessa näkymä kootaan uudelleen), rakentaja]
 intia:[()=>iaT(),D=>D.map,async()=>{const g=await import('./goa.js'),v=await import('./vuoret.js');return(D,o)=>(D.map==='goa'?g.goaView:D.map==='cove'?g.coveView:v.himalayaView)(D,o)}],
 shaman:[()=>IA_SH,()=>'shaman',async()=>(await import('./vuoret.js')).shamanView],
 fest:[()=>FE,()=>'fest',async()=>(await import('./festari.js')).festivalView],
 yoga:[()=>hkY,()=>'yoga',async()=>(await import('./jooga.js')).yogaView],
 lento:[()=>UL_FL,D=>'lento'+D.cc+D.id,async()=>(await import('./lento.js')).flightView],
 matka:[()=>UL_TB,D=>[D.cc,D.id,D.kind,!!D.post].join(),async()=>(await import('./lento.js')).destView],
 jrscene:[()=>UL_JS,D=>D.k,async()=>(await import('./israel.js')).storyView],
 turkki:[()=>tkT(),D=>[D.ph,D.ph==='drive'?D.intro?3:D.ob|0:0,D.ph==='follow'?Math.min(2,D.fs|0):0].join(),async()=>(await import('./turkki3d.js')).turkeyView]
};
export function installTravel({base,layer,prepare,restore,enabled}){
 const panel=document.createElement('div'),stageEl=base.parentElement;panel.id='trial-travel';panel.hidden=true;base.before(panel);
 addCss(`#stage.travel3d{isolation:isolate}#stage.travel3d #cv{background:transparent}#trial-travel{position:absolute;overflow:hidden;border-radius:12px;z-index:-1;background:#120c1e}#trial-travel[hidden]{display:none}
 #stage #trial-travel canvas{position:absolute;inset:0;width:100%;height:100%;transform:none;border:0;border-radius:0;outline:0}`);
 const api=window.SM3D,made={},bad={},wait={};let view=null,key='',name='',cv=null,dirty=true,shown=false,ready=null,odota=false;
 new ResizeObserver(()=>{dirty=true}).observe(base);
 const now=()=>{const n=api.getCurrentScene();return VIEWS[n]&&enabled()?n:''},data=n=>{try{return VIEWS[n][0]()}catch(e){return null}},ok=n=>!(bad[n]>2)&&enabled(),oops=n=>{bad[n]=(bad[n]||0)+1},rfx=()=>typeof SETTINGS!=='undefined'&&!!SETTINGS.reduceFx;
 function finish(){panel.hidden=true;shown=odota=false;ready=null;stageEl.classList.remove('travel3d');if(cv){if(cv.parentNode===panel)layer.prepend(cv);cv=null;restore()}try{view?.dispose()}catch(e){console.warn('Matkat 3D',e)}view=null;key=name=''}
 const load=n=>made[n]?made[n]:(wait[n]||=VIEWS[n][2]().then(f=>made[n]=f).catch(e=>{oops(n);wait[n]=null;console.warn('Matkat 3D',n,e)}),null);
 function update(dt){
  const n=now(),D=n&&data(n);if(!n||!D){if(view)finish();return}
  const r=base.getBoundingClientRect(),s=stageEl.getBoundingClientRect();
  if(!ok(n))return;const make=load(n);if(!make)return;const k=n+':'+VIEWS[n][1](D);if(view&&k!==key)finish();
  const renderer=prepare(dirty);if(!renderer)return;
  if(!view){view=make(D,{high:renderer.shadowMap.enabled});key=k;name=n;dirty=true;const osat=view.osat||(view.A?[view.A]:[]);ready=osat.length?preload({scenes:osat.map(a=>[a.scene,a.cam])}):()=>true}
  if(odota=!ready(renderer))return;
  if(!cv){cv=renderer.domElement;panel.prepend(cv);cv.setAttribute('aria-label',LL('Matka 3D','Trip 3D'))}
  if(dirty){Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});view.resize(r.width,r.height);dirty=false}
  view.draw(renderer,{dt:Math.min(.05,dt),fx:!rfx()});panel.hidden=false;stageEl.classList.add('travel3d');shown=true;
 }
 for(const n of Object.keys(VIEWS)){const sc=SCREENS[n];if(!sc)continue;const draw=sc.draw,point=sc.pointer,upd=sc.upd;
  if(upd)sc.upd=function(){if(odota&&name===n&&now()===n)return;return upd.apply(this,arguments)}; // peli odottaa, kun paikka latautuu (K115)
  sc.draw=function(){const D=data(n),on=shown&&name===n&&view&&key===n+':'+(D?VIEWS[n][1](D):'');if(!on)return b3Ei();
   const g=cx;g.save();g.setTransform(base.width/W,0,0,base.width/W,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);window.MK3=view;try{draw.apply(this,arguments)}finally{window.MK3=null;g.restore()}};
  sc.pointer=function(x,y){const q=shown&&name===n&&view?.tap?.(x,y);return q?point.call(this,q[0],q[1]):point.apply(this,arguments)}}
 on('frame',dt=>{try{update(dt)}catch(e){if(now())oops(now());finish();console.warn('Matkat 3D',e)}});
 // Moduulit haetaan valmiiksi, kun matkalle voi lähteä, jotta lento alkaa heti 3D:nä.
 setTimeout(()=>{if(enabled())for(const n of['lento','intia'])load(n)},9000);
}
