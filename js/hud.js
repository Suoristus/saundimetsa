// ================= hud.js: työpöydän tietopalkki pelikuvan päällä (K79; ladataan mobile.js:n jälkeen) =================
// Kun ikkuna on tarpeeksi iso eikä mobiilitila ole päällä (body.hud3), peli täyttää koko ikkunan. Vanhat solmut (#hud, #me-btns, #me-goal, #me-tut, loki) siirretään
// pelikuvan päälle: palkki ylhäällä, tehtäväkortti sen alla vasemmalla, uusin lokirivi alhaalla. Pienessä ikkunassa vanha sivuasettelu palautuu.
let huOn=false;
const HU_TOP=58,HU_BOT=26; // muut kuin täysleveät näkymät (bileet, matkat…): palkin ja ohjerivin varaama tila
// Tilastojen kuvakkeet, avain = HUD_ICO:n luokka
const HU_I={
 wk:'<rect x="3" y="5" width="18" height="16" rx="4" fill="#efe6ff"/><path d="M3 10V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v1z" fill="#ff6fb0"/><path d="M8 3v4M16 3v4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M14.8 18.4a3.6 3.6 0 1 1-1.9-6 3 3 0 0 0 1.9 6z" fill="#7a55d8"/>',
 mo:'<circle cx="12" cy="12" r="9.5" fill="#e89a1c"/><circle cx="12" cy="11.4" r="8.6" fill="#ffd454"/><circle cx="12" cy="11.4" r="6.2" fill="#f7b92f"/><path d="M14.8 8.6a3.7 3.7 0 1 0 0 5.6M7.8 10.4h4.6M7.8 12.5h4.2" fill="none" stroke="#7a4a08" stroke-width="1.6" stroke-linecap="round"/>',
 fa:'<circle cx="7" cy="9" r="3" fill="#5fd4ff"/><circle cx="17" cy="9" r="3" fill="#8dffb4"/><path d="M1.5 19c0-4 2.4-6 5.5-6s4 1.4 4 1.4L9 20H2.600z" fill="#3fa8e0"/><path d="M22.500 19c0-4-2.400-6-5.500-6s-4 1.400-4 1.400l2 5.600h6.400z" fill="#43c98a"/><circle cx="12" cy="8.300" r="3.700" fill="#ffd0e8"/><path d="M5.500 21c0-5 2.800-7.500 6.500-7.500s6.500 2.500 6.500 7.500z" fill="#ff6fb0"/>',
 en:'<path d="M13.800 1.800 4.600 13.400c-.4.500 0 1.200.6 1.200h5l-1.400 7c-.1.700.7 1.100 1.200.6l9.400-11.800c.4-.500 0-1.200-.6-1.200h-5l1.200-6.800c.1-.700-.7-1.100-1.200-.6z" fill="#ffd84a" stroke="#d98a10" stroke-width="1" stroke-linejoin="round"/><path d="m12.600 5-5.800 7.400h3.600z" fill="#fff6c0"/>',
 in:'<path d="M12 1.800c.9 5 2.600 7.400 9.400 9-6.800 1.700-8.500 4.100-9.400 9.400-.9-5.300-2.600-7.700-9.400-9.400 6.800-1.600 8.500-4 9.400-9z" fill="#c98bff"/><path d="M12 6.200c.5 2.800 1.400 3.900 4.700 4.700-3.300.8-4.200 2-4.700 4.900-.5-2.900-1.400-4.100-4.700-4.900 3.300-.8 4.200-1.900 4.700-4.700z" fill="#fff"/><circle cx="19" cy="4.600" r="1.700" fill="#ff8ad0"/><circle cx="4.800" cy="19" r="1.500" fill="#6fe8ff"/>',
 tr:'<circle cx="12" cy="12" r="10" fill="#1c1430"/><circle cx="12" cy="12" r="10" fill="none" stroke="#a58cff" stroke-width="1.200"/><path d="M5.200 9A7.500 7.500 0 0 1 9 5.200M18.800 15a7.500 7.500 0 0 1-3.800 3.800" stroke="#d9ccff" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="4.300" fill="#ff7a4a"/><circle cx="12" cy="12" r="1.300" fill="#1c1430"/>',
 re:'<path d="m12 2.200 2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.100l6.600-.9z" fill="#ffc23d" stroke="#d07d10" stroke-width="1" stroke-linejoin="round"/><path d="m12 5.600 1.700 3.700 3.900.5-2.800 2.600-2.800-.4z" fill="#fff0a8"/>',
 ex:'<path d="M12.600 1.800c.7 3.600 6.400 6.100 6.400 12a7 7 0 0 1-14 .2c0-3.100 1.800-4.700 2.700-6.800.9 1 1.300 1.800 1.500 2.900 2.100-1.900 3.500-4.800 3.400-8.300z" fill="#ff6a4a"/><path d="M12.200 10.600c.4 2.200 3 3.100 3 5.900a3.200 3.200 0 0 1-6.400.1c0-2.300 2.800-3 3.400-6z" fill="#ffd84a"/>',
 hg:'<path d="M16 9h2.500a3 3 0 0 1 0 7H16" fill="none" stroke="#e9e4ff" stroke-width="2"/><path d="M4 7h13v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#f0a63a"/><path d="M3.500 8.500a2.500 2.500 0 0 1 2.300-3.400 3.300 3.300 0 0 1 6-.8 3 3 0 0 1 5.500 2.700c0 1.400-1.300 2-2.600 1.600-1 1.200-2.600 1.200-3.400.2-1 .9-2.700.9-3.400 0-1.500 1-3.700.9-4.400-.3z" fill="#fff"/>',
 co:'<path d="M12 21C5 16.500 2.500 13 2.500 9.200A5 5 0 0 1 12 7a5 5 0 0 1 9.500 2.200C21.500 13 19 16.500 12 21z" fill="#8fd8ff"/><path d="m12.500 7-2.500 4 3.500 2-2 4" fill="none" stroke="#2a4a80" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>',
 co0:'<path d="M12 21C5 16.500 2.500 13 2.500 9.200A5 5 0 0 1 12 7a5 5 0 0 1 9.500 2.200C21.500 13 19 16.500 12 21z" fill="#8fd8ff"/><path d="M6 9.500a2.500 2.500 0 0 1 2-2.300" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/>'}; // omatunto on ehjä, kunnes syntiä on 30 (K129)
const huIco=k=>{if(k==='co'&&S&&hkSyn()<30)k='co0';return HU_I[k]?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'+HU_I[k]+'</svg>':''};
let huSync=()=>{},huRects=()=>[];
(function(){
 const app=$('app'),stage=$('stage'),body=document.body,help=$('help'),logBox=$('log').parentNode;
 const el=(id,par)=>{const e=document.createElement('div');e.id=id;if(par)par.appendChild(e);return e};
 const bar=el('hu-bar'),card=el('hu-card'),low=el('hu-low'),tick=document.createElement('button');tick.id='hu-tick';tick.type='button';low.appendChild(tick);
 tick.onclick=()=>{body.classList.toggle('mb-logopen');tick.blur()};
 let home=null,rects=[],host='';
 const fits=()=>!MB&&window.innerWidth>=900&&window.innerHeight>=500;
 function build(){home=[...app.children];bar.append($('hud'),alB,$('me-btns'));card.append($('me-goal'),$('me-tut'))}
 function unbuild(){for(const e of home)app.appendChild(e);alAuki(false);bar.remove();card.remove();low.remove();home=null;host='';rects=[];body.classList.remove('hud3','hu-pn','hu-wide','mb-logopen')}
 huSync=function(){
  const on=fits(),uusi=on!==huOn,piirra=()=>{if(S)try{renderHud()}catch(e){console.error('hud',e)}};if(uusi){huOn=on;if(on){build();body.classList.add('hud3')}else{unbuild();piirra()}}
  if(!on)return;const pn=!!PANELS[screen],h=pn?'p':'s';
  if(h!==host){host=h;if(pn){app.insertBefore(bar,app.firstChild);app.insertBefore(card,$('panel'))}else{stage.append(bar,card,low,help)}
   if(pn)app.insertBefore(help,logBox);low.remove();if(!pn)stage.appendChild(low)}
  body.classList.toggle('hu-pn',pn);body.classList.toggle('hu-wide',huWide());
  body.classList.toggle('hu-party',String(screen)==='party');if(uusi)piirra();line();size()}; // piirto vasta, kun palkki on sivulla: muuten #hud ei löydy ja kuvakkeet jäävät puuttumaan (K126)
 const huWide=()=>!PANELS[screen]&&['world','kaupunki','valtaus','sisatila'].includes(String(screen));
 // uusin lokirivi alareunassa
 function line(){const l=S&&S.log&&S.log[0],t=l?a11yPlain(l[1]):'';if(tick.textContent!==t)tick.textContent=t;tick.hidden=!t;tick.className=l?String(l[0]||''):'';tick.title=LL('Avaa tapahtumaloki','Open the event log')}
 // liian leveä palkki tiivistyy vaiheittain: ensin välit ja omatunnon sana, sitten maineen sana (K129), sitten fanit ja biisit pois
 let was='';function size(force){const h=$('hud'),k=window.innerWidth+'|'+alPiilo()+'|'+h.textContent;if(k===was&&!force)return;was=k;bar.className='';for(const c of['tight','sana','mini','ahdas']){if(h.scrollWidth<=h.clientWidth+1)break;bar.classList.add(c)}}
 function measure(){const s=stage.getBoundingClientRect();rects=[];for(const e of[$('hud'),$('me-btns'),card,low]){if(!e||!e.offsetHeight)continue;const r=e.getBoundingClientRect();if(r.width)rects.push([(r.left+r.right)/2-s.left,r.bottom-s.top,r.width,r.height])}
  if(huWide()&&VW>0&&cv.clientWidth){const c=cv.clientWidth/VW,b=card.offsetHeight?card.getBoundingClientRect().bottom-s.top:HU_TOP;woTopL=Math.round((b+4)/c)}}
 huRects=()=>rects;
 on('hud',()=>{if(!huOn)return;document.querySelectorAll('#hud .stat').forEach(e=>{const m=/\bst-(\w+)/.exec(e.className),i=e.querySelector('.si');if(m&&i&&HU_I[m[1]])i.innerHTML=huIco(m[1]);e.setAttribute('title',a11yPlain(e.getAttribute('aria-label')))});line();size()});
 let t=0;on('frame',dt=>{if(!huOn)return;t+=dt;if(t>.25){t=0;measure()}});
 on('assets',()=>{if(huOn)size(true)});
 addEventListener('keydown',e=>{if(huOn&&e.key==='Escape'&&body.classList.contains('mb-logopen')){body.classList.remove('mb-logopen');e.stopPropagation();e.preventDefault()}},true);
 addEventListener('pointerdown',e=>{const n=/** @type {Element} */(e.target);if(huOn&&body.classList.contains('mb-logopen')&&!logBox.contains(n)&&!n.closest?.('#hu-tick,#mb-logb'))body.classList.remove('mb-logopen')},true);
 addCss(`
#hu-bar,#hu-card,#hu-low{display:none}
body.hud3{--hg:linear-gradient(180deg,#2b1f58d9,#150f33e0);--hl:#b7a0ff57}
body.hud3 #app>h1{display:none}
body.hud3:not(.hu-pn){overflow:hidden}
body.hud3:not(.hu-pn) #app{position:fixed;inset:0;max-width:none;margin:0;padding:0}
body.hud3:not(.hu-pn) #stage{width:100%;height:100%;overflow:hidden}
body.hud3 #stage #cv{border:0;border-radius:0}
body.hud3:not(.hu-pn):not(.hu-wide) #stage #cv{margin:${HU_TOP}px auto 0;border-radius:10px}
body.hud3 #stage #dlg{z-index:50}
body.hud3.hu-pn #app{max-width:1000px;padding:${HU_TOP+8}px 12px 12px}
/* yläpalkki: yksi lasinen nauha ja napit */
body.hud3 #hu-bar{display:flex;position:absolute;z-index:6;left:0;right:0;top:0;height:${HU_TOP}px;padding:8px 12px 0;gap:10px;align-items:flex-start;justify-content:space-between;pointer-events:none}
body.hu-pn #hu-bar{position:fixed}
body.hu-wide #hu-bar{height:auto;padding-bottom:26px;background:linear-gradient(#0a0620a6,#0a062000)}
body.hud3 #hu-bar>*{pointer-events:auto}
body.hud3 #hu-bar #hud{display:flex;align-items:center;gap:0;min-width:0;height:44px;background:var(--hg);border:1px solid var(--hl);border-radius:15px;box-shadow:inset 0 1px #ffffff26,0 5px 18px #05021a80;padding:0 5px}
body.hud3 #hud .pc-hudl{margin:0;padding:0 12px 0 7px;height:30px;display:flex;align-items:center;border-right:1px solid #ffffff1f;flex:none}
body.hud3 #hud .pc-hudl b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
body.hud3 #hud .pc-hudl>:first-child{max-width:150px;overflow:hidden}
body.hud3 #hud .stats{display:flex;grid-template-columns:none;gap:0;margin:0}
body.hud3 #hud .stat{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;height:42px;padding:0 11px 0 39px;border:0;border-radius:0;background:none;box-shadow:none;flex:none}
body.hud3 #hud .stat+.stat::before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:1px;background:#ffffff1f}
body.hud3 #hud .stat>span{position:absolute;left:11px;top:50%;width:22px;height:22px;margin-top:-11px;font-size:0;overflow:visible}
body.hud3 #hud .stat .si{display:block;width:22px;height:22px;margin:0;background:none;filter:drop-shadow(0 2px 2px #0006)}
body.hud3 #hud .stat .si svg{display:block;width:22px;height:22px}
body.hud3 #hud .stat b{font-size:calc(14.5px*var(--fk,1));line-height:1.15;white-space:nowrap;color:#fff8e6;text-shadow:0 1px 2px #0008}
body.hud3 #hud .stat .bar{width:54px;height:5px;margin:3px 0 0;background:#0a0620b0;border-radius:4px}
body.hud3 #hud .stat .bar i{border-radius:4px;background-image:linear-gradient(#ffffff66,#ffffff00 60%)}
body.hud3 #hud .st-re .bar,body.hud3 #hud .st-ex .bar{width:100%;min-width:44px}
body.hud3 #hud .stat.lv-lo b{color:#ff9aa8}body.hud3 #hud .stat.lv-mid b{color:#ffd08a}
body.hud3 #hu-bar.tight #hud .stat{padding:0 7px 0 32px}body.hud3 #hu-bar.tight #hud .stat>span{left:7px}body.hud3 #hu-bar.tight #hud .bar{width:40px}
.hk-la,.re-la{font-style:normal}body.hud3 #hu-bar.sana #hud .re-la{display:none}body.hud3 #hu-bar.tight #hud :is(.pc-hudl,.hk-la){display:none}
body.hud3 #hu-bar.mini #hud :is(.st-fa,.st-tr){display:none}body.hud3 #hu-bar.ahdas #hud :is(.st-re,.st-ex,.st-co,.st-hg):not(.lv-lo){display:none}
body.hud3 #hu-bar #me-btns{position:static;gap:6px;flex:none}
body.hud3 #hu-bar .me-ib{width:44px;height:44px;min-height:44px;padding:0;border-radius:14px;border-color:var(--hl);background:var(--hg)}
body.hud3 #hu-bar #mb-logb{display:block}
body.mb-logopen #hu-bar #mb-logb{border-color:var(--g)}
/* tehtäväkortti: tavoite ja opastus samassa */
body.hu-wide #hu-card,body.hu-party #hu-card{display:flex;flex-wrap:wrap;align-items:center;gap:7px 9px;position:absolute;z-index:4;left:12px;top:${HU_TOP+4}px;width:330px;padding:9px 12px;background:var(--hg);border:1px solid var(--hl);border-radius:15px;box-shadow:inset 0 1px #ffffff26,0 5px 18px #05021a80;font-size:calc(13px*var(--fk,1));line-height:1.4}
body.hu-party #hu-card{top:40%;width:262px}
body.hu-wide #hu-card:not(:has(#me-tut:not([style*="none"]))){width:290px}
body.hud3 #hu-card:not(:has(>:not([style*="none"]))),body.hu-party #hu-card:not(:has(#me-tut:not([style*="none"]))){display:none}
body.hu-wide #me-goal:not([style*="none"]){display:contents!important}
body.hu-wide #me-tut,body.hu-party #me-tut{display:contents}
#hu-card:has(#me-goal.pieni):not(:has(#me-tut:not([style*="none"]))){background:none!important;border-color:transparent!important;box-shadow:none!important;padding:0!important}#hu-card #me-goal.pieni .me-go{padding:6px 14px 7px}
body.hu-party #me-goal,body.hu-pn #me-goal,body.hud3 #me-goal .me-jnew{display:none!important}
#hu-card #me-goal>span{order:2;font-size:15px}#hu-card #me-goal>b{order:3;flex:1 1 82%;width:0;min-width:0;font-weight:650;color:#fff3cc;text-wrap:balance}
body:not(.hu-pn) #hu-card .me-tn{order:1;flex-basis:100%;border:0;padding:0;background:none;color:#9dffba;font-size:11px}
body:not(.hu-pn) #hu-card #me-tut>div{order:4;flex:1 1 100%;color:#e9e4ff}
body:not(.hu-pn) #hu-card .me-op{order:6;font-size:15px;min-height:34px;min-width:38px;margin-left:-4px;padding:4px 10px;border-radius:11px;background:linear-gradient(180deg,#ffe27a,#f5b638);box-shadow:inset 0 1px #fff9,0 2px 8px #0006}
body:not(.hu-pn) #hu-card .me-go{order:5;font-size:13px;min-height:34px;padding:4px 13px;border-radius:11px;background:linear-gradient(180deg,#ffe27a,#f5b638);box-shadow:inset 0 1px #fff9,0 2px 8px #0006}
body:not(.hu-pn) #hu-card #me-tut button{order:6;min-height:34px;padding:4px 12px;font-size:12.5px;border-radius:11px;background:#ffffff14;border-color:#ffffff2e;color:#dcd2ff}
body.hu-pn #hu-card{display:block}
/* alareuna: uusin tapahtuma ja näppäinohje */
body.hu-wide #hu-low{display:block;position:absolute;z-index:4;left:12px;bottom:10px;max-width:min(430px,34vw)}
#hu-tick{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:calc(12.5px*var(--fk,1));padding:5px 12px;border-radius:12px;background:var(--hg);border-color:var(--hl);color:#dcd2ff}
#hu-tick[hidden]{display:none}#hu-tick.good{color:#a8ffb0}#hu-tick.bad{color:#ffb0ba}#hu-tick.ev{color:#ffd79a}
body.hud3:not(.hu-pn) #help{position:absolute;z-index:3;left:50%;bottom:4px;transform:translateX(-50%);margin:0;width:max-content;max-width:calc(100vw - 24px);text-align:center;line-height:1.3;pointer-events:none;color:#cfc4f2;text-shadow:0 1px 3px #000}
body.hu-wide #help{bottom:15px;opacity:.9;color:#fff}
@media(max-width:1600px){body.hu-wide #help{display:none!important}}
/* loki aukeaa laatikkoon */
body.hud3 #app>.panel:has(#log){display:none}
body.hud3.mb-logopen #app>.panel:has(#log){display:block;position:fixed;z-index:40;left:12px;bottom:50px;width:min(560px,calc(100vw - 24px));max-height:56vh;margin:0;overflow:auto;background:var(--gls);border-color:var(--hl);box-shadow:0 14px 50px #04020fd0}
body.hud3.mb-logopen .log{max-height:none}
/* 3D-kylän omat valinnat oikeaan alakulmaan */
body.hud3 #trial-controls:not(.flat){left:auto;right:12px;top:auto;bottom:10px;z-index:4;display:flex;gap:6px;align-items:center}
body.hud3 #trial-controls:not(.flat)[hidden]{display:none}
body.hud3 #trial-controls.flat{top:${HU_TOP+8}px;right:12px}
body.hud3 #trial-controls :is(button,select){margin:0;border-radius:12px;background:var(--hg);border:1px solid var(--hl);color:#efe8ff;font:600 12.5px system-ui;padding:5px 11px;min-height:30px}
body.hud3 #trial-controls button:hover{border-color:#ffd98a;background:#4a3a8ae0;color:#fff}
body.hud3 #trial-map{border-radius:0}
body.hud3 #me-toasts{top:${HU_TOP+8}px}
body.hud3.hu-wide #me-hint{bottom:52px}
`/*nimi*/)})();
