// Opas: mihin seuraavaksi? Opasnuoli pelaajan ympärillä, sen kohde ja pieni lista, josta kohteen voi vaihtaa.
// Kohde tulee tavoiterivin omasta tiedosta (meGoalO, js/meta.js), joten rivi, rakennuksen merkki ja nuoli osoittavat aina samaan paikkaan.
// S.me.op = {id,w}: pelaajan valitsema muu kohde. Voimassa, kunnes sinne päästään, viikko vaihtuu tai pelaaja valitsee toisin. S.me.opn = viikko, jolla lista viimeksi avattiin.
// SETTINGS.nuoli: nuoli päällä tai pois. S.wo.seen['q_'+id]: listan muissa kohteissa (OP_Q) käyty. Piirto: proto3d/opasnuoli.js.
const OP_Q=['k51_kallio','k51_mokki'],OP_NEAR=70; // OP_NEAR: näin lähellä ovea (px) opastus väistyy

// Paikan, kylän kohteen tai kyläläisen tiedot: {id, x, y (ovi), e, n, s (lyhyt nimi), q? (kohde), c? (hahmo)}. Löytämätön paikka = null.
function opPl(id){if(!id||!S)return null;const p=PLACES.find(o=>o.id===id);
 if(p)return id==='joro'&&!woJoroFound()?null:{id,x:p.x,y:woDoor(p),e:p.e,n:p.n,s:p.s||p.n};
 const q=WO_POI.find(o=>o.id===id);if(q){try{if(q.on&&!q.on(woSeason()))return null}catch(e){return null}return{id,x:q.x,y:q.y,e:'📍',n:q.n,s:q.n,q}}
 const c=WO_NPC.find(o=>o.id===id);return c?{id,x:c.ax,y:c.ay,e:c.e,n:c.n,s:c.n,c}:null}

// Tavoitteen paikka. Vanha päättely tekstin emojista on vara tavoitteille, jotka eivät kerro paikkaansa.
function opGoal(){if(!S)return null;let g=null;try{g=meGoalO()}catch(e){}if(!g||!g.t)return null;
 const id=g.loc!=null?g.loc:woGoalEmo(g.t);return id&&opPl(id)?{id,why:g.y||''}:null}

// Muut paikat: [id, mihin tarpeeseen, viekö viikon, ehto, mitä siellä oikeasti saa]. Tarpeet: e energia, i inspiraatio, r raha, x ei mitään pakollista.
/** @type {[string,string,number,()=>any,()=>string][]} */
const OP_ALT=[
 ['home','e',1,()=>true,()=>LL('Nuku ja lepää viikko: +'+(30+10*S.homeLv)+' energiaa.','Sleep and rest for a week: +'+(30+10*S.homeLv)+' energy.')],
 ['sauna','e',1,()=>true,()=>LL('Löyly ja lepo palauttavat energiaa.','Steam and rest bring your energy back.')],
 ['k51_mokki','e',0,()=>!woWk().k51_mokki,()=>LL('Kuistilla voi levätä hetken. Viikko ei kulu.','You can rest on the porch for a while. It does not take a week.')],
 ['siwa','ex',0,()=>S.money>=swMakP(),()=>LL('Makkara antaa vähän energiaa eikä vie viikkoa.','A sausage gives a little energy and does not take a week.')],
 ['forest','i',1,()=>true,()=>LL('Metsäretki antaa paljon inspiraatiota.','A forest trip gives you a lot of inspiration.')],
 ['k51_kallio','ix',0,()=>!woWk().k51_kallio,()=>LL('Näköalasta saa inspiraatiota. Viikko ei kulu.','The view gives you inspiration. It does not take a week.')],
 ['mohi','ix',0,()=>S.energy>=10,()=>LL('Mohikaanin kahvit ja tarinat antavat inspiraatiota.','Mohikaani\'s coffee and stories give you inspiration.')],
 ['lampi','ix',1,()=>S.energy>=8,()=>LL('Kalastus antaa inspiraatiota ja ehkä kalaakin.','Fishing gives you inspiration and maybe some fish.')],
 ['kirkko','i',0,()=>!hkPvOn()&&!hkW().org,()=>LL('Urkujen kuuntelu antaa inspiraatiota.','Listening to the organ gives you inspiration.')],
 ['jooga','ix',0,()=>!hkW().bowl,()=>LL('Laulukulhon soitto rauhoittaa ja antaa vähän inspiraatiota.','Playing the singing bowl calms you and gives a little inspiration.')],
 ['spuge','ix',0,()=>siS().sp.rw._train!==S.week,()=>LL('Torilla voi jutella ja katsella ohikulkijoita.','You can chat and watch passers-by on the square.')],
 ['label','r',0,()=>caCompList().length>0&&S.cr.compW!==S.week,()=>LL('Biisin voi myydä kokoelmalle: +'+caCompPay()+' €.','You can sell a track to a compilation: +'+caCompPay()+' €.')],
 ['job','r',1,()=>S.energy>=10,()=>LL('Viikko töissä tuo rahaa.','A week at work brings money.')],
 ['shop','x',0,()=>true,()=>LL('Paremmilla laitteilla biiseistä tulee parempia.','Better gear makes better tracks.')],
 ['bar','x',1,()=>S.money>=15,()=>LL('Täällä tutustuu skenen väkeen ja kuulee huhuja.','You meet people from the scene and hear rumours here.')],
 ['matka','x',0,()=>S.tracks.length>0,()=>LL('Täältä lähdetään keikoille ulkomaille.','This is where trips to gigs abroad begin.')]];
const opSeen=id=>{const s=woS().seen;return !!s[(OP_Q.includes(id)?'q_':'p_')+id]};
function opNeed(){return(S.energy<50?'e':'')+(S.insp<45?'i':'')+(S.money<60&&S.tracks.length?'r':'')||'x'}

// Lista järjestyksessä: ensin suositus (sama kuin tavoiterivillä), sitten 1–3 vaihtoehtoa. {id, why, k:'goal'|'alt', u: 1 = pelaaja ei ole käynyt siellä, m: 1 = auttaa juuri nyt}
function opList(){if(!S)return[];const g=opGoal(),out=g?[{id:g.id,why:g.why,k:'goal',u:0,m:1}]:[];
 if(S.sick>0||S.tour)return out; // sairaana ja kiertueella joka ovi vie samaan valikkoon
 const nd=opNeed(),due=!!caDue(),A=[];
 for(const [id,k,wk,ok,why] of OP_ALT){if(g&&g.id===id||due&&wk)continue;let y='';const pl=opPl(id);try{if(!pl||!ok())continue;y=why()}catch(e){continue}
  const u=opSeen(id)?0:1,m=[...nd].some(c=>k.includes(c))?1:0;if(!u&&!m)continue;
  A.push({id,why:(u?LL('Et ole vielä käynyt täällä. ','You have not been here yet. '):'')+y,k:'alt',u,m,d:Math.hypot(pl.x-wp.x,pl.y-wp.y)})}
 const uusi=A.filter(a=>a.u&&a.m).sort((a,b)=>a.d-b.d),tuttu=A.filter(a=>!a.u),muu=A.filter(a=>a.u&&!a.m).sort((a,b)=>a.d-b.d);
 const v=[...uusi.slice(0,2),...tuttu,...uusi.slice(2),...muu].slice(0,3);
 if(!v.some(a=>a.u)&&muu.length)v[v.length-1]=muu[0]; // yksi uusi paikka mukaan, jos sellainen on
 if(nd.includes('e')&&!v.some(a=>a.id==='home')){const h=tuttu.find(a=>a.id==='home');if(h)v[Math.min(v.length,2)]=h} // väsyneenä nukkumaan pääsee aina listalta
 return out.concat(v)}

// ---------- Kohde ----------
let opQuiet=null; // paikka, jonka ovella nuoli odottaa, kunnes pelaaja lähtee
const opSel=()=>{const o=S&&S.me&&S.me.op;return o&&o.id&&o.w===S.week&&opPl(o.id)?o.id:''};
function opTarget(){const c=opSel();if(c)return opPl(c);const g=opGoal();return g?opPl(g.id):null}
// id = paikka (suositus palauttaa oletuksen), '' = ei nuolta
function opPick(id){if(!S)return;if(!id){if(S.me)S.me.op=null;meSet('nuoli',false);return}
 const g=opGoal();if(S.me)S.me.op=g&&g.id===id||!opPl(id)?null:{id,w:S.week};opQuiet=null;if(SETTINGS.nuoli===false)meSet('nuoli',true);try{save()}catch(e){}}
function opGo(){const t=opTarget();if(!t)return false;if(t.q||t.c)return b3ActWith(t.q?'poi':'npc',t.id);return woGoPlace(t.id)}
const opDone=id=>{if(S&&S.me&&S.me.op&&S.me.op.id===id){S.me.op=null;opQuiet=id}};
on('teko',x=>{const t=String(x||'');if(t.startsWith('paikka-'))opDone(t.slice(7))});
on('week',()=>{if(S&&S.me)S.me.op=null;opQuiet=null;opClose()});
on('load',s=>{opQuiet=null;OP_F=null;if(!s)return;const m=s.me,z=woS().seen;if(m&&m.op&&(typeof m.op!=='object'||typeof m.op.id!=='string'))m.op=null;
 if(!z.q_on){z.q_on=1;if(s.week>1)for(const id of OP_Q)z['q_'+id]=1}}); // vanhasta pelistä ei tiedetä, missä on käyty: ei väitetä uudeksi
let opT=0;
on('frame',dt=>{if(!S||String(screen)!=='world')return;opT-=dt;if(opT>0)return;opT=.3;
 for(const id of OP_Q){const q=opPl(id);if(q&&Math.hypot(q.x-wp.x,q.y-wp.y)<60)woS().seen['q_'+id]=1}
 const c=opSel();if(c){const p=opPl(c);if(Math.hypot(p.x-wp.x,p.y-wp.y)<(p.c?60:40)&&!wp.auto)opDone(c)}
 if(opQuiet){const p=opPl(opQuiet);if(!p||Math.hypot(p.x-wp.x,p.y-wp.y)>140)opQuiet=null}
 if(opOn&&!opOk())opClose();opDot()});

// ---------- Suunta kävelyreittiä pitkin ----------
// Koko kartan reitti kohteeseen lasketaan kerran (n. 20 ms) ja vain, kun kohde tai jää vaihtuu. Sen jälkeen suunta luetaan taulukosta.
let OP_F=null,OP_A=null;
function opField(x,y){const k=[x|0,y|0,woSeason(),S.week].join();if(OP_F&&OP_F.k===k)return OP_F;
 woPath(x,y,x,y,true);const F=OP_F||(OP_F={k:'',P:new Int32Array(WO_GW*WO_GH)});F.k=k;for(let i=0;i<F.P.length;i++)F.P[i]=WO_PD[i]<2e9?WO_PP[i]:-2;OP_A=null;return F}
// Piste reitillä enintään n. 7 m edessä, johon on suora näkymä. null = reittiä ei ole.
function opAim(t){const F=opField(t.x,t.y),i0=((wp.y/20)|0)*WO_GW+((wp.x/20)|0),k=F.k+':'+i0;if(OP_A&&OP_A.k===k)return OP_A.p;
 let i=i0,p=null;if(F.P[i]===-2)for(let r=0;r<8;r++){const j=i0+WO_NX[r]+WO_NY[r]*WO_GW;if(F.P[j]>-2){i=j;break}}
 for(let n=0;n<10&&F.P[i]>=0;n++){i=F.P[i];const x=(i%WO_GW)*20+10,y=((i/WO_GW)|0)*20+10;if(n>1&&!woLos(wp.x,wp.y,x,y))break;p=[x,y]}
 OP_A={k,p};return p}
// Opastuksessa (meTutNyt) oven merkki pysyy ovelle asti.
// Sillan guide-kenttä: {id, name, x, y (kohde), dx, dy (suunta), dist (px)} tai null. Suora viiva riittää lähellä ja silloin, kun reittiä ei löydy.
function opGuide(){if(!S||SETTINGS.nuoli===false||woMg||dlg)return null;const t=opTarget();if(!t||t.id===opQuiet)return null;
 const d=Math.hypot(t.x-wp.x,t.y-wp.y);if(d<(meTutNyt()&&!opSel()?16:OP_NEAR))return null;let a=null;if(d>160||!woLos(wp.x,wp.y,t.x,t.y))a=opAim(t);
 let ux=(a?a[0]:t.x)-wp.x,uy=(a?a[1]:t.y)-wp.y,l=Math.hypot(ux,uy);if(l<8){ux=t.x-wp.x;uy=t.y-wp.y;l=d}
 return opOut(t.id,t.s,t.x,t.y,ux/l,uy/l,d)}
const opOut=(id,n,x,y,dx,dy,d)=>({id:String(id),name:b3Str(n),x:b3N(x),y:b3N(y),dx:Math.round(dx*1e3)/1e3,dy:Math.round(dy*1e3)/1e3,dist:Math.round(d)});
// Kaupungin kadut ja Astra: kohde on tehtävän paikka (kpGoalPl). Reitti haetaan uudelleen vain, kun pelaaja on poikennut siltä.
let OP_K=null;
function opCity(){if(!S||SETTINGS.nuoli===false||dlg||!KP||!KP.G)return null;const t=kpGoalPl();if(!t)return null;const p=kpPl,d=Math.hypot(t.x-p.x,t.y-p.y);if(d<OP_NEAR)return null;
 const c=Math.floor(p.y/KP_C)*KP.gw+Math.floor(p.x/KP_C),now=Date.now();let K=OP_K;
 if(!K||K.r!==KP||K.x!==t.x||K.y!==t.y)K=OP_K={r:KP,x:t.x,y:t.y,c:-1,at:0,L:null,a:null};
 if(K.c!==c){K.c=c;const L=K.L;if(L)while(L.length>1&&kpLos(KP,[p.x,p.y],L[1]))L.shift();
  if((!L||!L.length||!kpLos(KP,[p.x,p.y],L[0]))&&(!L||now-K.at>800)){K.at=now;K.L=kpPath(KP,p.x,p.y,t.x,t.y)}
  const M=K.L||[];K.a=M.find(q=>Math.hypot(q[0]-p.x,q[1]-p.y)>30)||null}
 const a=K.a||[t.x,t.y],ux=a[0]-p.x,uy=a[1]-p.y,l=Math.hypot(ux,uy)||1;return opOut(t.id,t.n,t.x,t.y,ux/l,uy/l,d)}

// Reissut (Goa ja Himalaja): suora suunta seuraavaan tuttuun paikkaan, sillä kartalla ei ole esteitä.
function opTrip(){if(!S||SETTINGS.nuoli===false||dlg)return null;const h=iaKohde();if(!h)return null;const p=IA_P,ux=h.x-p.x,uy=h.y+24-p.y,l=Math.hypot(ux,uy);
 return l<40?null:opOut('ia_'+h.x+'_'+h.y,iaNm(h),h.x,h.y+24,ux/l,uy/l,l)}

// ---------- Lista ----------
let opOn=false,opI=0,opEl=null,opDotV='',opP=false; // opP: listaan on koskettu avaamisen jälkeen (puhelimen nappi avaa jo painalluksesta, eikä sen klikkaus saa sulkea listaa)
// Napin kuvake (K121): sama keltainen nuoli kuin pelaajan ympärillä (muoto: proto3d/opasnuoli.js). Kompassi näytti pienenä taskukellolta.
const opIco=px=>'<svg width="'+px+'" height="'+px+'" viewBox="-1 -1 2 2" aria-hidden="true" focusable="false"><g transform="rotate(38)"><path fill="#241438" d="M0-.95L.72.63L0 .29L-.72.63Z"/><path fill="#ffd84a" d="M0-.68L.49.37L0 .12L-.49.37Z"/></g></svg>';
const opOk=()=>!!S&&String(screen)==='world'&&!dlg&&!woMg&&!(typeof meView!=='undefined'&&meView);
const opTeksti=()=>a11yPlain(meGoal().replace(/\s*[\p{Extended_Pictographic}\uFE0F]+/gu,'')); // koko tavoite ilman kuvakkeita
function opRows(){const sel=SETTINGS.nuoli===false?null:opSel(),g=opGoal();
 const L=opList().map(a=>{const p=opPl(a.id);return{id:a.id,e:p.e,t:p.n,sub:a.k==='goal'&&opTeksti()||a.why,tag:a.k==='goal'?LL('Suositus','Suggested'):'',on:sel!=null&&(sel?sel===a.id:a.k==='goal')}});
 if(sel&&!L.some(r=>r.on)){const p=opPl(sel);L.push({id:sel,e:p.e,t:p.n,sub:'',tag:'',on:true})}
 return L.concat({id:'',e:'✖️',t:LL('Ei nuolta','No arrow'),sub:'',tag:'',on:SETTINGS.nuoli===false})}
function opOpen(anchor){if(opOn){opClose();return true}if(!opOk())return false;const R=opRows();opOn=true;opP=false;opI=Math.max(0,R.findIndex(r=>r.on));if(S.me)S.me.opn=S.week;opDot();
 if(!opEl){opEl=document.createElement('div');opEl.id='op-bg';document.body.appendChild(opEl);opEl.addEventListener('pointerdown',()=>{opP=true});
  opEl.addEventListener('click',e=>{if(!opP&&e.detail)return;const b=/** @type {any} */(e.target)?.closest?.('[data-op]');if(b)opTake(b.getAttribute('data-op'));else opClose()})}
 opEl.innerHTML=pxEmo('<div id="op-box" role="menu" aria-label="'+LL('Mihin nuoli osoittaa?','Where should the arrow point?')+'">'+R.map(r=>'<button type="button" role="menuitemradio" aria-checked="'+r.on+'" class="op-r'+(r.on?' sel':'')+(r.id?'':' off')+'" data-op="'+r.id+'"><i>'+r.e+'</i><span><b>'+r.t+(r.tag?'<em>'+r.tag+'</em>':'')+'</b>'+(r.sub?'<small>'+esc(r.sub)+'</small>':'')+'</span></button>').join('')+'</div>');
 opEl.style.display='block';opPlace(anchor);opFocus();uiSnd('open',.45);return true}
function opClose(){if(!opOn)return;opOn=false;try{const a=document.activeElement;if(a&&opEl.contains(a))/** @type {any} */(a).blur()}catch(e){}if(opEl)opEl.style.display='none'}
function opTake(id){opClose();opPick(id);uiSnd('confirm',.5)}
// lista aukeaa napin viereen: työpöydällä alle, puhelimella vasemmalle; aina kokonaan ruudulle
function opPlace(anchor){try{const b=opEl.firstElementChild,a=anchor||(typeof MB!=='undefined'&&MB?document.getElementById('mb-op'):meDom.op),r=a&&a.getBoundingClientRect(),W=innerWidth,H=innerHeight,w=b.offsetWidth,h=b.offsetHeight;
 let x=W/2-w/2,y=H/2-h/2;if(r&&r.width>0){if(r.left>W/2){x=r.left-w-8;y=r.top+r.height/2-h/2}else{x=r.right-w;y=r.bottom+6}}
 b.style.left=Math.max(8,Math.min(W-w-8,x))+'px';b.style.top=Math.max(8,Math.min(H-h-8,y))+'px'}catch(e){}}
function opFocus(){try{const L=opEl.querySelectorAll('.op-r');opI=(opI+L.length)%L.length;L[opI].focus()}catch(e){}}
// pieni piste napissa: listalla on uusi paikka, joka auttaisi juuri nyt, eikä listaa ole vielä avattu tällä viikolla
function opDot(){try{const v=opOk()&&!meTutNyt()&&S.me&&S.me.opn!==S.week&&SETTINGS.nuoli!==false&&opList().some(a=>a.u&&a.m)?'1':'';if(v===opDotV)return;opDotV=v;
 for(const b of[meDom.op,document.getElementById('mb-op')])if(b)b.classList.toggle('op-piste',!!v)}catch(e){}}
// Ennen meta.js:n kuuntelijaa: Esc sulkee listan eikä avaa taukoa, ja nuolet liikkuvat listassa eivätkä kylässä
addEventListener('keydown',e=>{if(!opOn)return;const k=e.key,w=typeof k==='string'?k.toLowerCase():'';let hit=true;
 if(k==='Escape'||w==='n')opClose();
 else if(k==='ArrowDown'||k==='Tab'&&!e.shiftKey){opI++;opFocus()}else if(k==='ArrowUp'||k==='Tab'){opI--;opFocus()}
 else if(k==='Enter'||k===' '||w==='e'){const b=opEl.querySelectorAll('.op-r')[opI];if(b&&!e.repeat)opTake(b.getAttribute('data-op'))}
 else if(k>='1'&&k<='9'&&k.length===1){const b=opEl.querySelectorAll('.op-r')[+k-1];if(b)opTake(b.getAttribute('data-op'))}
 else{hit=false;if('wasd'.includes(w)&&w)opClose()}
 if(hit){e.preventDefault();e.stopImmediatePropagation()}},true);
on('dlg',()=>opClose());on('screen',()=>opClose());
addCss(`#op-bg{display:none;position:fixed;inset:0;z-index:56}
#op-box{position:absolute;width:min(310px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain;padding:5px;border-radius:14px;background:rgba(22,16,44,.97);border:1px solid rgba(255,216,74,.55);box-shadow:0 12px 36px #0009;animation:me-fade .12s ease-out}
#op-box .op-r{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin:0;padding:6px 10px;border:0;border-radius:10px;background:none;box-shadow:none;color:var(--txt,#ece8ff);text-align:left;cursor:pointer}
#op-box .op-r:hover,#op-box .op-r:focus-visible,#op-box .op-r:focus{background:rgba(255,255,255,.1);outline:none}
#op-box .op-r.sel{background:rgba(255,216,74,.16);box-shadow:inset 3px 0 #ffd84a}
#op-box .op-r i{flex:none;width:26px;font-style:normal;font-size:21px;line-height:1;text-align:center}#op-box .op-r span{flex:1;min-width:0;display:block}
#op-box .op-r b{display:block;font:600 14px/1.25 system-ui,sans-serif}#op-box .op-r em{margin-left:7px;font:600 11px/1 system-ui,sans-serif;color:#ffd84a}
#op-box .op-r small{display:block;margin-top:1px;font:400 12px/1.3 system-ui,sans-serif;color:var(--dim,#b7aedb)}
#op-box .op-r.off{margin-top:3px;border-top:1px solid rgba(255,255,255,.12);border-radius:0 0 10px 10px}#op-box .op-r.off b{font-weight:500}#op-box .op-r.off i{font-size:15px}
.op-piste{position:relative}.op-piste::after{content:'';position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#5bffb0;border:2px solid #15101f}`);
