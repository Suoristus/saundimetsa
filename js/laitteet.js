// ================= laitteet.js: Stadin musakauppa ja sen laitteet studioon (K82) =================
// Kauppa: Vonkuva Transistori Kalliossa (kartalla id 'soitinkauppa', sisällä huone 'soitin'). Ostot: S.stg={laite:ostoviikko}, avaukset stSpOk('<laite>') (js/studio.js ST_STG).
// seq/seq2 = 16/24 sovituspaikkaa, mem = tahdit E–H, hyd = pyyhkäisy joka äänelle (ST.sv), pump = potkun pumppaus (ST.pmp), arp = arpeggiot (vain nuotteja).
const LA_GEAR=[
 {id:'hyd',e:'🐉',p:500,n:LL('Nelipää-suodin','Four-Headed Filter'),d:LL('Oma suodinpyyhkäisy liidille, hapolle, bassolle ja padille','A separate filter sweep for the lead, acid, bass and pad'),
  x:LL('"Neljä suodinta, neljä mielipidettä", myyjä sanoo. "Aiemmin kaikki kääntyivät samasta nupista. Se oli diktatuuri."','"Four filters, four opinions," the shopkeeper says. "Before this, one knob turned them all. That was a dictatorship."')},
 {id:'seq',e:'🎞️',p:600,n:LL('Jonottaja 16','Queuemaster 16'),d:LL('Pidemmät biisit: 8 sovituspaikkaa lisää, enintään 16 tahtia','Longer tracks: 8 more arrangement slots, up to 16 bars'),
  x:LL('Harmaa laatikko, jossa on kuusitoista valoa. Ne syttyvät järjestyksessä, ja se on yllättävän koskettavaa.','A grey box with sixteen lights. They come on in order, which is surprisingly moving.')},
 {id:'seq2',e:'🃏',p:1200,rq:'seq',n:LL('Jonottajan jatkokortti','Queuemaster expansion card'),d:LL('Vielä 8 paikkaa: enintään 24 tahtia','Another 8 slots: up to 24 bars'),
  x:LL('Kortin mukana tulee ohje: "Paina, kunnes naksahtaa. Jos ei naksahda, hyräile."','The card comes with instructions: "Press until it clicks. If it does not click, hum."')},
 {id:'mem',e:'💾',p:800,n:LL('Muistipala','Memory Morsel'),d:LL('Neljä tahtia lisää sävellettäväksi: E, F, G ja H','Four more bars to compose: E, F, G and H'),
  x:LL('Muistipala muistaa kaiken, minkä sille soittaa. Myyjän kappale muistaa myös edellisen omistajan yskän.','The Memory Morsel remembers everything you play to it. The demo unit also remembers its previous owner\'s cough.')},
 {id:'pump',e:'🫀',p:450,n:LL('Pumppu','The Pump'),d:LL('Potku painaa bassoa, padia ja liidiä: soundi alkaa hengittää','The kick ducks the bass, pad and lead: the sound starts to breathe'),
  x:LL('Laitteessa on yksi iso nuppi. Asteikko alkaa kohdasta "huokaus" ja päättyy kohtaan "palje".','It has one big knob. The scale starts at "sigh" and ends at "bellows".')},
 {id:'arp',e:'🪜',p:350,n:LL('Arppikone','Arp Machine'),d:LL('Tekee liidille tai hapolle juoksevan soinnun napin painalluksella','Writes a running chord for the lead or acid at the press of a button'),
  x:LL('Painat yhden koskettimen, ja kone juoksee portaat puolestasi. Ylös, alas tai sekaisin.','You press one key and the machine runs the stairs for you. Up, down or all over the place.')}];
const laN=()=>LA_GEAR.filter(g=>stSpOk(g.id)).length;
on('load',s=>{if(!s)return;if(!s.stg||typeof s.stg!=='object'||Array.isArray(s.stg))s.stg={}});

// ---------- Kauppa ----------
function laBuy(id){const g=LA_GEAR.find(x=>x.id===id);if(!g||stSpOk(id)||(g.rq&&!stSpOk(g.rq))||S.money<g.p)return false;
 S.money-=g.p;(S.stg=S.stg&&typeof S.stg==='object'?S.stg:{})[id]=S.week|0||1;try{stNorm(ST)}catch(e){}stSfx('coin');
 log('good',LL('Ostit Stadin musakaupasta: '+g.n+'. '+g.d+'.','You bought from the music shop in Stadi: '+g.n+'. '+g.d+'.'));save();return true}
function laShop(id){const g=LA_GEAR.find(x=>x.id===id),n=laN();
 openDlg({title:'🎛️ Vonkuva Transistori'/*nimi*/,text:(g?'<b>'+g.e+' '+g.n+'</b><br>'+g.x+'<br><br>'+LL('Laite odottaa studiossasi.','The device is waiting in your studio.'):
   n>=LA_GEAR.length?LL('Myyjä levittää kätensä: "Sulla on nyt kaikki. Seuraavaksi pitäisi varmaan tehdä musiikkia."','The shopkeeper spreads their arms: "You have everything now. Next you should probably make some music."'):
   LL('Hyllyt notkuvat syntikoita, joista puolet on korjattu ja puolet odottaa. Myyjä katsoo kenkiäsi: "Metsästä? Hyvä. Nämä eivät pelkää kosteutta."','The shelves sag with synths, half of them repaired and half of them waiting. The shopkeeper looks at your shoes: "From the forest? Good. These are not afraid of damp."'))+
   '<br>'+LL('Rahaa '+S.money+' €. Laitteet avaavat studioon uusia toimintoja.','Money '+S.money+' €. The devices unlock new features in the studio.'),
  opts:[...LA_GEAR.map(q=>{const own=stSpOk(q.id),lk=!!q.rq&&!stSpOk(q.rq);return{t:q.e+' '+q.n,sub:caGearImg(q.id)+q.d+' · '+(lk?LL('vaatii: ','requires: ')+LA_GEAR.find(z=>z.id===q.rq).n:q.p+' €'),...dlgCost(q.p,lk?LL('Vaatii ensin: ','Requires first: ')+LA_GEAR.find(z=>z.id===q.rq).n:'',own),fn:()=>{laShop(laBuy(q.id)?q.id:'')}}}),CLOSE]})}
KP_ACT.soitin=()=>{if(!siHkIn('soitin'))laShop()};
siHkRoom('soitin',{n:'🎛️ Vonkuva Transistori'/*nimi*/,
 hi:[LL('Vonkuva Transistori. Jokin surisee E-duurissa.','Vonkuva Transistori. Something is humming in E major.'),LL('Myyjä nostaa katseen kolvista ja nyökkää.','The shopkeeper looks up from the soldering iron and nods.'),LL('Astuit Vonkuvaan Transistoriin. Seinällinen syntikoita vilkkuu eri tahtiin, ja silti se kuulostaa biisiltä.','You stepped into Vonkuva Transistori. A wall of synths blinks out of time with itself, and somehow it still sounds like a track.')],
 blocks:[[96,196,330,44],[540,214,156,50],[196,322,190,46],[448,196,60,50],[560,386,96,46]],
 spots:()=>[{x:618,y:306,n:LL('Osta laitteita','Buy gear'),e:'🛒',fn:()=>laShop()},
  {x:290,y:410,n:LL('Kokeile syntikoita','Try out the synths'),e:'🎹',fn:()=>kpWeekly('soitin','🎹 '+LL('Kokeilupöytä','The demo table'),LL('Pöydän syntikat on viritetty eri sävellajeihin, jotta kukaan ei jäisi liian pitkäksi aikaa. Sinä jäät.','The synths on the table are tuned to different keys so that nobody stays too long. You stay.'),LL('Soita, kunnes joku yskäisee','Play until someone coughs'),'insp',4)},
  {x:236,y:286,...siHkTxt('🎚️',LL('Syntikkaseinä','The wall of synths'),[LL('Ylähyllyn vanhin kone soittaa vain yhtä nuottia, mutta myyjän mukaan se on oikea nuotti.','The oldest machine on the top shelf only plays one note, but according to the shopkeeper it is the right one.'),LL('Lapussa lukee: "Älä säädä. Tai säädä, mutta kerro mitä teit."','A note says: "Do not adjust. Or do, but tell us what you did."'),LL('Yksi syntikka on kytketty sammaleeseen. Sammal soi hiukan alavireisesti.','One synth is wired to a patch of moss. The moss plays slightly flat.')])},
  {x:512,y:428,...siHkTxt('🔧',LL('Korjauspöytä','The repair bench'),[LL('Pöydällä on avattu rumpukone ja muki, jossa lukee "ÄLÄ JUO: RUUVEJA". Mukissa on kahvia.','On the bench there is an opened drum machine and a mug that says "DO NOT DRINK: SCREWS". There is coffee in the mug.'),LL('Myyjä kolvaa ja hyräilee. Joka kerta kun kolvi koskettaa piirilevyä, hyräily vaihtaa sävellajia.','The shopkeeper solders and hums. Every time the iron touches the board, the humming changes key.')])}]});

// ---------- Studio: Nelipää-suodin ----------
const laSvN=()=>({lead:LL('Liidi','Lead'),acid:LL('Happo','Acid'),bass:LL('Basso','Bass'),pad:LL('Padi','Pad')});
function laSvToggle(){if(!stSpOk('hyd'))return false;stNorm(ST);stSnap();ST.sv=ST.sv?null:stSvNorm({lead:ST.swp,acid:ST.swp},stNB(ST));renderStudio();return true}
function laSvSet(g,b,v){b=+b;if(!stSpOk('hyd')||ST_SVG.indexOf(g)<0||!ST_SWP[v]||!(b>=0&&b<stNB(ST)))return false;stNorm(ST);stSnap();
 if(!ST.sv)ST.sv=stSvNorm({lead:ST.swp,acid:ST.swp},stNB(ST));ST.sv[g][b]=v;renderStudio();if(!timer&&v!=='off')laSvAudit(g,v);return true}
function laSvAudit(g,v){if(!ac&&typeof AudioContext==='undefined')return;try{actx();const t=ac.currentTime+.02,I=stInfo(ST),d=60/stBpm(ST)/4;
 if(g==='pad')return stFire('pd0',t,d*2,I,0,1,null,stSwpV(v,0),stSwpV(v,15));
 for(let s=0;s<16;s+=2)stFire(g==='lead'?'l3':g==='acid'?'a1':'b0',t+s*d,d*1.6,I,0,1,null,stSwpV(v,s))}catch(e){}}
function laSwpRow(st){const sel=(cur,b,js)=>'<label>'+ST_AB[b]+' <select onchange="'+js+'">'+Object.keys(ST_SWP).map(x=>stOpt(x,st.sv&&x==='off'?'–':ST_SWP[x].n,cur===x)).join('')+'</select></label>',B=stBL().filter(b=>stU(ST_PATREQ[b])),ok=stSpOk('hyd'),N=laSvN();
 const head='<b title="'+LL('Suodin liikkuu tahdin aikana','The filter moves during the bar')+'">'+LL('Suodinpyyhkäisy','Filter sweep')+'</b>';
 if(!st.sv)return'<div class="row st-swp">'+head+B.map(b=>sel(st.swp[b],b,'stSetSwp('+b+',this.value)')).join('')+(ok?'<button onclick="laSvToggle()">🐉 '+LL('Erota äänet','Split the voices')+'</button>':'<small>'+(kpAuki()?LL('ohjaa liidiä ja happoa yhdessä · 🔒 erikseen: ','moves the lead and acid together · 🔒 separately: ')+ST_SPN.hyd:LL('ohjaa liidiä ja happoa yhdessä','moves the lead and acid together'))+'</small>')+'</div>';
 return'<div class="row st-swp">'+head+' <small>🐉 '+LL('jokaisella äänellä oma','each voice has its own')+'</small>'+(ok?'<button onclick="laSvToggle()">'+LL('Yhdistä taas','Join them again')+'</button>':'<small>🔒 '+ST_SPN.hyd+'</small>')+'</div>'+
  ST_SVG.filter(g=>g==='lead'||stSecOk(g)).map(g=>'<div class="row st-swp la-sv"><span>'+N[g]+'</span>'+B.map(b=>sel(st.sv[g][b],b,'laSvSet(\''+g+'\','+b+',this.value)')).join('')+'</div>').join('')}

// ---------- Studio: Pumppu ja Arppikone ----------
const LA_PN=[LL('Pois','Off'),LL('Huokaus','Sigh'),LL('Hengitys','Breath'),LL('Palje','Bellows')];
function laPump(v){v=+v;if(!stSpOk('pump')||!LA_PN[v])return false;stNorm(ST);stSnap();ST.pmp=v;renderStudio();return true}
const LA_A={g:'lead',sh:'up',dn:'16',mv:0},LA_SH={up:LL('Ylös ↗','Up ↗'),dn:LL('Alas ↘','Down ↘'),ud:LL('Ylös ja alas ↕','Up and down ↕'),mix:LL('Sekaisin 🎲','Shuffled 🎲')},
 LA_DN={16:LL('Joka askel','Every step'),8:LL('Joka toinen','Every other'),lau:LL('Laukka (potkun välissä)','Gallop (between the kicks)'),syn:LL('Keinu 3+3+3+3+4','Swing 3+3+3+3+4')};
function laArpSteps(k){const o=[];for(let i=0;i<16;i++)if(k==='8'?i%2===0:k==='lau'?i%4!==0:k==='syn'?[0,3,6,9,12].indexOf(i)>=0:true)o.push(i);return o}
// Kirjoittaa valittuun tahtiin soinnun sävelet juoksuna. Äänen vanhat nuotit ja liu'ut korvautuvat (Kumoa palauttaa).
function laArp(){if(!stSpOk('arp')||!stSecOk(LA_A.g)||!stU(ST_PATREQ[ST.bar]))return 0;stNorm(ST);stSnap();const ld=LA_A.g==='lead',o=ST.bar*16,pre=ld?'l':'a',top=ld?7:4;
 ROWS.forEach(r=>{if(r.sec===LA_A.g)for(let i=0;i<16;i++)ST.p[r.id][o+i]=0});
 let ch=ld?[0,2,4,7]:[0,2,3,4];if(LA_A.sh==='dn')ch=ch.slice().reverse();if(LA_A.sh==='ud')ch=ch.concat(ch.slice(1,-1).reverse());
 let n=0,last=-1;laArpSteps(String(LA_A.dn)).forEach((i,k)=>{let v=ch[k%ch.length];if(LA_A.sh==='mix'){do v=rnd(ch);while(v===last)}last=v;
  if(LA_A.mv&&i>=8)v=v>=top?top-1:v+1; // toinen puolisko nousee asteikolla yhden askeleen
  if(ST.p[pre+v]&&stU(ST_ROW[pre+v].req)){ST.p[pre+v][o+i]=1;n++}});
 renderStudio();return n}
function laBox(st){const own=LA_GEAR.filter(g=>stSpOk(g.id));
 if(!own.length)return!kpAuki()?'':'<div class="st-lk">🔒 '+LL('Pidemmät biisit, lisää tahteja, Pumppu ja Arppikone – laitteet Stadin musakaupasta','Longer tracks, more bars, the Pump and the Arp Machine – gear from the music shop in Stadi')+'</div>';
 const sel=(k,O)=>'<select onchange="LA_A.'+k+'=this.value">'+Object.keys(O).map(x=>stOpt(x,O[x],String(LA_A[k])===x)).join('')+'</select>';let h='';
 if(stSpOk('pump'))h+='<div class="row"><b>🫀 '+LL('Pumppu','The Pump')+'</b>'+LA_PN.map((n,i)=>'<button class="'+((st.pmp|0)===i?'sel':'')+'" onclick="laPump('+i+')">'+n+'</button>').join('')+'<small>'+LL('potku painaa muita ääniä alas ja päästää ne takaisin','the kick pushes the other sounds down and lets them back up')+'</small></div>';
 if(stSpOk('arp'))h+='<div class="row"><b>🪜 '+LL('Arppikone','Arp Machine')+'</b>'+sel('g',stSecOk('acid')?{lead:laSvN().lead,acid:laSvN().acid}:{lead:laSvN().lead})+sel('sh',LA_SH)+sel('dn',LA_DN)+
  '<label><input type="checkbox" onchange="LA_A.mv=this.checked?1:0"'+(LA_A.mv?' checked':'')+'> '+LL('nousee puolivälissä','steps up halfway')+'</label><button class="main" onclick="laArp()">'+LL('Tee arpeggio tahtiin ','Write an arpeggio into bar ')+ST_AB[st.bar]+'</button></div>';
 return h?'<div class="st-box la-box">'+h+'</div>':''}
// Biisin kesto sekunteina ja muodossa m:ss
const laSec=(bars,bpm)=>bars*16*60/(+bpm||148)/4,laMs=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0');
addCss('.la-sv>span{display:inline-block;min-width:52px;font-weight:700}.la-box .row{align-items:center}.la-box .row+.row{margin-top:6px}@media(max-width:640px){.la-sv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 6px}.la-sv>span{grid-column:1/-1}.la-sv label{display:block;min-width:0}.la-sv select{width:100%;min-width:0;padding-left:6px;padding-right:2px}}');
