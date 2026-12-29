// Hahmonluonti 3D:nä: pyöritettävä hahmo pienellä metsälavalla ja jokaisesta vaihtoehdosta pikkukuva omalla hahmolla.
// Tiedot, tallennus ja logon tekijä ovat pelin (js/meta.js: meCr, crSet, crSync ja js/core.js: PC_X). Tämä piirtää ja antaa valinnat.
import * as T from './lib/three.module.js';
import {folk} from './folk.js';
import {heroLook,outfitLook,seedOf,someone} from './folk-cast.js';
import {mushroom} from './trip-worlds.js';
import {geo,sculpt,shared} from './astra-kit.js';
import {blend,tone} from './puppet.js';
import {sheet as faceSheet,ready as faceReady} from './kuvaamo.js';

const {sin,cos,abs,min,max,PI,floor}=Math,TAU=PI*2;
const css=c=>'#'+(c&0xffffff).toString(16).padStart(6,'0');
// Vuodenajat: taivas ylhäältä alas, ruoho, lehdet, hiutaleet
const SEASON=[{sky:[0x3a6ad0,0xffc2dc],grass:0x5cae4c,leaf:0xffa8d0,bit:0xffc4de},{sky:[0x2f8ae0,0xffe49a],grass:0x4da846,leaf:0x4aa04a,bit:0xfff2a0},{sky:[0x4a3a86,0xff9a55],grass:0xa8843c,leaf:0xe8782a,bit:0xf08a30},{sky:[0x16255a,0x8fb8ea],grass:0xe4eefc,leaf:0xf2f7ff,bit:0xffffff}];

// ---- näyttämö: mätäs, lava, kaiutin ja kuuset
function mound(n){const S=SEASON[n];return sculpt(s=>{const p=s.p;
 p.put(geo.cyl(1.12,26),(x,y,z)=>y<-.12?tone(0x6a4632,.8+.3*abs(sin(x*7+z*5))):blend(S.grass,tone(S.grass,.8),.5+.5*sin(x*5+z*7)),0,-.30,0,[2.5,.52,2.5]);
 for(let i=0;i<9;i++)p.box(i&1?0xa87446:0x96643a,-1+i*.25,-.01,.05,.24,.09,2.0-.16*abs(i-4)**1.5*.5);
 for(let i=0;i<16;i++){const a=i*2.4,r=1.45+.75*((i*7%10)/10);p.beam(S.grass,[r*sin(a),-.05,r*cos(a)],[r*sin(a)+.05,.10+.05*(i%3),r*cos(a)],.022,.2,4)}
 // Kaiutintorni ja lyhty
 for(let i=0;i<2;i++){const y=.36+i*.70;p.box(0x241c3a,-1.62,y,-.78,.72,.68,.55,.35);const c=s.move(-1.62+.27*sin(.35),y,-.78+.27*cos(.35)+.02,q=>{q.p.put(geo.cyl(.5,16),0x54486e,0,0,0,[.25,.08,.25],PI/2);q.u.put(geo.ring(.08,16),i?0xff5fb0:0x4fe0ff,0,0,.03,.26)});c.rotation.y=.35;s.tick((t,e)=>c.scale.setScalar(1+.07*(e.beat||0)))}
 const tree=(x,z,h,k)=>{p.beam(0x5a3c2c,[x,-.1,z],[x,h*.4,z],h*.035,.8,6);for(let i=0;i<5;i++){const w=h*(.25-.045*i),y=h*(.24+.17*i);p.put(geo.cyl(.05,9),(a,b)=>b<-.3?tone(S.leaf===0xf2f7ff?0x2f6a5c:0x2c6b50,.8+k*.1):n===3&&b>0?0xeef5ff:tone(0x34805a,.85+.06*i),x,y,z,[w,h*.26,w],0,i)}};tree(1.75,-1.15,2.5,1);tree(1.25,-1.85,3.3,2);tree(-.9,-1.9,2.9,3);
 if(n!==3)for(let i=0;i<7;i++)p.put(geo.ball(0),S.leaf,1.5*sin(i*2.1+.4),0,1.5*cos(i*2.1+.4),.055);
 mushroom(s,1.45,-.05,.55,.62,0xff4f8a,3);mushroom(s,1.78,-.05,.15,.38,0x4fc3ff,5);mushroom(s,-1.6,-.05,.75,.42,0xffb347,8);
})}

// ---- valinnat: [arvo, suomi, englanti]
const N={h:[['short','Lyhyt','Short'],['long','Pitkä','Long'],['dreads','Rastat','Dreads'],['puolidreadit','Puolirastat','Half dreads'],['mullet','Takatukka','Mullet'],['mohawk','Irokeesi','Mohawk'],['pigtails','Saparot','Pigtails'],['bun','Nuttura','Bun'],['slicked','Taakse','Slicked back'],['bob','Polkka','Bob'],['kihara','Kihara','Curly'],['afro','Afro','Afro'],['siili','Siili','Buzz cut'],['pystö','Pystötukka','Spiky'],['munkki','Munkki','Monk'],['bald','Kalju','Bald']],
 bt:[['','Ei','None'],['sänki','Sänki','Stubble'],['lyhyt','Lyhyt','Short'],['pitkä','Pitkä','Long'],['letti','Letti','Braided'],['viikset','Viikset','Moustache'],['mursu','Mursuviikset','Walrus'],['pukki','Pukinparta','Goatee']],
 ht:[['','Ei','None'],['beanie','Pipo','Beanie'],['cap','Lippis','Cap'],['wiz','Velhonhattu','Wizard hat'],['kärpässieni','Kärpässieni','Fly agaric'],['sarvet','Sarvet','Antlers'],['sauna','Saunahattu','Sauna hat'],['fur','Karvalakki','Fur hat'],['tonttu','Tonttulakki','Gnome cap'],['lieri','Lierihattu','Wide brim'],['olki','Olkihattu','Straw hat'],['tophat','Silinteri','Top hat'],['crown','Kruunu','Crown'],['band','Otsapanta','Headband'],['huivi','Päähuivi','Headscarf'],['huppu','Huppu','Hood'],['otsalamppu','Otsalamppu','Headlamp'],['kypärä','Kypärä','Helmet'],['police','Virkalakki','Police cap']],
 tp:[['tee','T-paita','T-shirt'],['huppari','Huppari','Hoodie'],['flanelli','Flanelli','Flannel'],['villapaita','Villapaita','Jumper'],['liivi','Liivi','Vest'],['takki','Takki','Coat'],['tuulipuku','Tuulipuku','Tracksuit'],['mekko','Mekko','Dress'],['haalari','Haalari','Dungarees'],['poncho','Poncho','Poncho']],
 pt:[['sileä','Tasainen','Plain'],['raita','Raita','Stripe'],['raidat','Raidat','Stripes'],['pallo','Pallot','Dots'],['tasku','Tasku','Pocket'],['ruutu','Ruutu','Check'],['norja','Norjalainen','Nordic'],['spiraali','Spiraali','Spiral'],['siksak','Siksak','Zigzag'],['solmu','Solmuvärjäys','Tie-dye'],['sieni','Sieni','Mushroom'],['silmä','Silmä','Eye'],['kukka','Kukka','Flower'],['maasto','Maasto','Camo'],['huomio','Huomio','Hi-vis']],
 lg:[['suora','Suorat','Straight'],['pussi','Pussihousut','Baggy'],['leveä','Leveät','Wide'],['trikoo','Trikoot','Leggings'],['shortsi','Shortsit','Shorts'],['hame','Hame','Skirt']],
 lp:[['sileä','Tasainen','Plain'],['raidat','Raidat','Stripes'],['ruutu','Ruutu','Check'],['siksak','Siksak','Zigzag'],['solmu','Solmuvärjäys','Tie-dye'],['maasto','Maasto','Camo']],
 sh:[['maihari','Maiharit','Combat boots'],['tossu','Tossut','Trainers'],['kumisaapas','Kumisaappaat','Wellies'],['huopikas','Huopikkaat','Felt boots'],['sandaali','Sandaalit','Sandals'],['villasukka','Villasukat','Wool socks'],['paljas','Paljain jaloin','Barefoot']],
 fc:[['pyöreä','Pyöreä','Round'],['pitkä','Pitkä','Long'],['kantti','Kantikas','Square'],['muna','Muna','Egg'],['nauris','Nauris','Turnip']],ns:[['peruna','Peruna','Potato'],['pitkä','Pitkä','Long'],['nappi','Nappi','Button'],['koukku','Koukku','Hooked'],['leveä','Leveä','Wide']],
 bd:[['normi','Tavallinen','Regular'],['hintelä','Hoikka','Slim'],['honkkeli','Honkkeli','Lanky'],['tukeva','Tukeva','Sturdy'],['pallo','Pyöreä','Round'],['karhu','Karhu','Bear'],['päärynä','Päärynä','Pear'],['mummo','Lyhyt','Short']],
 es:[['normi','Tavalliset','Regular'],['isot','Suuret','Big'],['uniset','Uniset','Sleepy'],['vinot','Vinot','Slanted'],['surumieli','Lempeät','Gentle'],['pienet','Pienet','Small']],
 br:[['normi','Tavalliset','Regular'],['ohuet','Ohuet','Thin'],['tuuheat','Tuuheat','Bushy'],['kulmikkaat','Kulmikkaat','Angular'],['huolestuneet','Kohotetut','Raised']],
 su:[['hymy','Hymy','Smile'],['virne','Virne','Grin'],['totinen','Totinen','Serious'],['vino','Vino hymy','Smirk'],['avoin','Suu auki','Open smile'],['irvi','Hammashymy','Toothy grin'],['kieli','Kieli ulkona','Tongue out']],
 gr:[['reppu','Reppu','Backpack'],['phones','Kuulokkeet','Headphones'],['kaulakuulokkeet','Kuulokkeet kaulalla','Neck headphones'],['glasses','Lasit','Glasses'],['shades','Aurinkolasit','Shades'],['rose','Värilasit','Tinted glasses'],['scarf','Kaulahuivi','Scarf'],['chain','Ketju','Chain'],['glowneck','Hehkukaula','Glow necklace'],['bag','Olkalaukku','Shoulder bag'],['vyölaukku','Vyölaukku','Bum bag'],['kamera','Kamera','Camera'],['essu','Essu','Apron'],['siivet','Siivet','Wings'],['häntä','Häntä','Tail']],
 fx:[['freckles','Pisamat','Freckles'],['paint','UV-maalaus','UV paint'],['earring','Korvakoru','Earring'],['lash','Ripset','Lashes'],['trip','Spiraalisilmät','Spiral eyes'],['gloves','Lapaset','Mittens']]};
// Mistä kohdasta pikkukuva otetaan: [katseen korkeus osuutena pituudesta, kuvan korkeus metreinä, kiertokulma]
const SHOT={h:[.86,.95,.55],bt:[.80,.78,.35],ht:[.92,1.12,.45],fc:[.84,.78,.25],ns:[.84,.62,.7],es:[.86,.50,.2],br:[.88,.50,.2],su:[.79,.46,.2],tp:[.50,1.2,.35],pt:[.53,.85,.12],lg:[.24,1.02,.35],lp:[.26,.85,.25],sh:[.07,.62,.75],bd:[.5,2.12,.2],gr:[.6,1.45,.4],fx:[.83,.72,.3]};
const NEAR={'gr:reppu':[.60,1.4,2.6],'gr:siivet':[.60,1.6,2.9],'gr:häntä':[.35,1.3,2.6],'gr:phones':SHOT.h,'gr:glasses':SHOT.fx,'gr:shades':SHOT.fx,'gr:rose':SHOT.fx,'gr:scarf':[.72,.9,.35],'gr:chain':[.68,.8,.2],'gr:glowneck':[.70,.8,.2],'gr:kaulakuulokkeet':[.68,.85,.3],'fx:gloves':[.42,1.2,.4]};
const TABS=[['body','🧍','Keho','Body'],['hair','💇','Hiukset','Hair'],['cloth','👕','Vaatteet','Clothes'],['gear','🎩','Varusteet','Gear']];
const PAL={eye:['#5a3826','#2f2018','#7a5a2a','#4a7a3a','#2f7fc0','#6a8aa0','#8a5ac8','#e0a82a','#d8486a','#3fd0b8'],skin:['#fde3c8','#f2c9a0','#e0a878','#c68650','#8d5a34','#5a3a22','#8fd07a','#9ab8ff'],hair:['#2b1d0e','#7a4a1c','#d9b24a','#d9541e','#111111','#9a9aa0','#eeeeee','#c66bff','#4fc3ff','#ff7ad1','#7dff6a','#ffd84a'],
 any:['#f4f4f4','#15131c','#4a3426','#7a5a40','#2a6a4a','#20747b','#1f3b5a','#2d6cdf','#4a2a5a','#c66bff','#ff7ad1','#e2504c','#b8432f','#f17729','#ffb347','#ffd84a','#b6ff3a','#7dff6a','#41aba2','#4fc3ff']};
const POSE=[['idle','🧍','Seiso','Stand'],['walk','🚶','Kävele','Walk'],['dance','🕺','Tanssi','Dance'],['wave','👋','Vilkuta','Wave'],['cheer','🙌','Hurraa','Cheer']];

// Hahmon resepti (folk) tarkaksi asuksi. X = oletusasu, josta puuttuvat arvot otetaan.
const known=(k,v)=>N[k].some(a=>a[0]===v)?v:null,hex=(c,d)=>c==null?d:css(c);
function pack(r,X){
 const g=(r.gear||[]).map(a=>Array.isArray(a)?a:[a]),lead=g.find(a=>a[1]&&a[0]!=='scarf'&&a[0]!=='phones')||g.find(a=>a[1]);
 return{h:known('h',r.hair.type)||'short',h2:r.hair.second?css(r.hair.second):null,bt:r.beard?known('bt',r.beard.type):null,bc:null,ht:r.hat?known('ht',r.hat.type):null,tp:known('tp',r.top.type)||'tee',pt:known('pt',r.top.pattern)||'sileä',lg:known('lg',r.legs.type)||'suora',lp:known('lp',r.legs.pattern)||'sileä',sh:known('sh',r.shoes.type)||'tossu',fc:known('fc',r.face)||'pyöreä',ns:known('ns',r.nose)||'peruna',bd:known('bd',r.body)||'hintelä',es:known('es',r.eyes?.kind)||'normi',br:known('br',r.brows2)||'normi',su:known('su',r.mouth)||'hymy',ec:hex(r.eyes?.color,X.ec),
  gr:g.map(a=>known('gr',a[0])).filter(Boolean),fx:[r.freckles&&'freckles',r.paint&&'paint',r.earring&&'earring',r.eyes?.lash&&'lash',r.eyes?.trip&&'trip',r.gloves&&'gloves'].filter(Boolean),c2:hex(r.top.colors[1],X.c2),c3:hex(r.top.colors[2],X.c3),l2:hex(r.legs.second??r.top.colors[1],X.l2),sc:hex(r.shoes.color,X.sc),hc2:hex(r.hat?.second,'#fff4d8'),gc:hex(lead?.[1],X.gc),gc2:hex(lead?.[2]??(r.earring===true?null:r.earring),X.gc2)};
}
// Vanha ulkonäkö: sama resepti, jolla kylä on hahmon tähän asti piirtänyt. Ulkonäkö ei siis muutu avattaessa.
export const outfitOf=(look,X)=>look.x||pack(heroLook(b3LikeLook(look)),X);
const HS=['short','long','dreads','mullet','mohawk','pigtails','bald','bun','slicked','bob'];
const b3LikeLook=L=>({custom:true,colors:{skin:L.skin,hair:L.hair,shirt:L.shirt,pants:L.pants,hat:L.hc},hair:HS[L.hs|0],hat:L.hat,accessory:L.acc,shirtPattern:L.dt,hood:!!L.hood,big:!!L.big});
// Satunnainen asu metsänväen omasta arvonnasta. style: 'kylä', 'bile' tai 'talvi'.
export function randomLook(style,seed,X,look){
 const r=someone(seed,style),x=pack(r,X);if(seed%2&&!x.gr.includes('phones'))x.gr.push('phones');
 return{...look,skin:css(r.skin),hair:css(r.hair.color),shirt:css(r.top.colors[0]),pants:css(r.legs.color),hc:css(r.hat?.color??r.top.colors[1]),x};
}
// Arvonnan osat: mitkä kentät kuuluvat mihinkin. Muut jäävät niin kuin pelaaja on ne tehnyt.
export const PARTS={cloth:[['shirt','pants'],['tp','pt','lg','lp','sh','c2','c3','l2','sc']],gear:[['hc'],['ht','hc2','gr','gc','gc2']],hair:[['hair'],['h','h2','bt','bc']],body:[['skin'],['bd','fc','ns','es','br','su','ec','fx']]};
export function dress(look,other,mix){const out={...look,x:{...look.x}};for(const k in PARTS)if(mix[k]){for(const f of PARTS[k][0])out[f]=other[f];for(const f of PARTS[k][1])out.x[f]=Array.isArray(other.x[f])?[...other.x[f]]:other.x[f]}
 return out}
// Kuusi keskenään erilaista ehdotusta. used = jo näytetyt siemenet, jotta samat eivät toistu heti.
export function outfitIdeas(style,X,look,mix,used=new Set(),n=6,rand=Math.random){const out=[],seen=new Set();for(let i=0;i<220&&out.length<n;i++){const seed=1+floor(rand()*9000);if(used.has(seed))continue;const L=randomLook(style,seed,X,look),key=mix.cloth?L.x.tp+L.x.pt:mix.gear?L.x.ht+L.x.gr.join():mix.hair?L.x.h:L.x.bd+L.x.fc;
  if(seen.has(key)&&i<160||mix.cloth&&out.some(o=>o.shirt===L.shirt)&&i<120)continue;seen.add(key);used.add(seed);out.push(dress(look,L,mix))}if(used.size>400)used.clear();return out}
export const choices=N;
const asLook=(L,season)=>({colors:{skin:L.skin,hair:L.hair,shirt:L.shirt,pants:L.pants,hat:L.hc},hat:L.hat,accessory:L.acc,custom:true,seasonal:!!season,outfit:L.x});
export const recipeOf=(L,season)=>outfitLook(asLook(L,season));

// ---- näyttämö ja kuvaaja
export function creatorView({high=true}={}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,.8,.1,60),hemi=new T.HemisphereLight(0xfff4ff,0xc89484,1.95),key=new T.DirectionalLight(0xffe6c0,2.35),rim=new T.DirectionalLight(0xff86e4,2.4),turn=new T.Group();
 key.position.set(2.4,4.6,4.2);key.castShadow=high;Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:3.4,bottom:-1.2,near:.5,far:14});key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.03;rim.position.set(-3,3,-4);scene.add(hemi,key,rim,turn);
 const dome=new T.Mesh(new T.SphereGeometry(30,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying float h;void main(){vec3 c=mix(b,a,smoothstep(-.12,.42,h));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));scene.add(dome);
 const NB=high?60:26,bg=new T.BufferGeometry(),bp=new Float32Array(NB*3),bm=new T.PointsMaterial({size:.05,transparent:true,opacity:.9,depthWrite:false}),bits=new T.Points(bg,bm);bg.setAttribute('position',new T.BufferAttribute(bp,3));bits.frustumCulled=false;scene.add(bits);
 let set=null,season=-1,rig=null,rkey='',t=0,yaw=.35,want=.35,zoom=[.5,2.75],goal=[.5,2.75],hop=0;
 const v=new T.Vector3();
 function weather(n){if(n===season)return;season=n;if(set){set.root.removeFromParent();set.root.traverse(o=>o.isMesh&&o.geometry.dispose())}set=mound(n);set.root.traverse(o=>{if(o.isMesh)o.receiveShadow=true});scene.add(set.root);dome.material.uniforms.a.value.set(SEASON[n].sky[0]);dome.material.uniforms.b.value.set(SEASON[n].sky[1]);bm.color.set(SEASON[n].bit)}
 function wear(recipe){const k=JSON.stringify(recipe);if(k===rkey)return;const old=rig;rig=folk(recipe);if(old){old.root.removeFromParent();old.dispose();hop=1}rkey=k;rig.root.traverse(o=>{if(o.isMesh){o.castShadow=high;o.receiveShadow=false}});turn.add(rig.root)}
 function look(tab){goal=tab==='hair'?[.83,1.25]:tab==='gear'?[.56,2.35]:tab==='logo'?[.62,1.9]:[.49,2.75]}
 function aimCam(h,at,tallM,back=0){const d=tallM/2/Math.tan(cam.fov*PI/360);cam.position.set(0,at*h+.10*d*.35+back,d);cam.lookAt(v.set(0,at*h,0));cam.updateMatrixWorld()}
 function draw(renderer,dt,{pose='idle',rfx=false,w=1,h=1}={}){
  t+=dt;yaw+=(want-yaw)*(1-Math.exp(-9*dt));for(const i of[0,1])zoom[i]+=(goal[i]-zoom[i])*(1-Math.exp(-6*dt));hop=max(0,hop-dt*3.2);turn.rotation.y=yaw;turn.position.y=.035+.10*sin(hop*PI);
  rig?.step(dt,pose==='walk'?1.35:0,pose==='idle'?(floor(t/6)%3===1?'tahti':'seiso'):pose==='walk'?null:pose,.3,t*2.3);
  for(let i=0;i<NB;i++){const a=i*2.399,r=1+2.4*((i*37%100)/100),f=season===1?.5+.5*sin(t*.5+i):1-((t*(rfx?.02:.10)*(.6+i%5*.12)+i*.137)%1);bp[i*3]=r*sin(a)+.25*sin(t*.7+i);bp[i*3+1]=f*3.4-.05;bp[i*3+2]=r*cos(a)-.6}bg.attributes.position.needsUpdate=true;
  cam.aspect=w/h;const need=max(zoom[1],zoom[1]<1.6?0:1.55/cam.aspect);cam.updateProjectionMatrix();aimCam(rig?.height||1.8,zoom[0],need);
  shot(renderer,()=>{set?.tick(t,{beat:max(0,1-(t*2.3)%1)*(pose==='dance'?1:.35),night:.4})});
 }
 // Yhteiset arvot palautetaan, koska pelin muut näkymät käyttävät samoja materiaaleja.
 function shot(renderer,before){const u=shared.uv.value,r=shared.radius.value;shared.uv.value=.30;shared.radius.value=0;try{before?.();renderer.render(scene,cam)}finally{shared.uv.value=u;shared.radius.value=r}}
 // Pikkukuva: sama valaistus ilman näyttämöä. Piirretään kankaan nurkkaan ja kopioidaan heti.
 function thumb(renderer,recipe,[at,tallM,ry],size,target,W=size){
  const f=folk(recipe),hidden=[turn,dome,bits,set?.root].filter(Boolean),was=hidden.map(o=>o.visible);for(const o of hidden)o.visible=false;f.step(0,0,'seiso',0);f.step(.4,0,'seiso',0);f.root.rotation.y=ry;f.root.traverse(o=>{o.receiveShadow=false});scene.add(f.root);
  const auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false; // varjot pois ilman uutta varjostinta
  cam.aspect=W/size;cam.updateProjectionMatrix();aimCam(f.height,at,tallM);
  const pr=renderer.getPixelRatio(),full=renderer.getSize(new T.Vector2()),alpha=renderer.getClearAlpha();renderer.setScissorTest(true);renderer.setViewport(0,full.y-size/pr,W/pr,size/pr);renderer.setScissor(0,full.y-size/pr,W/pr,size/pr);renderer.setClearColor(0,0);renderer.clear();
  try{shot(renderer);const g=target.getContext('2d');g.clearRect(0,0,target.width,target.height);g.drawImage(renderer.domElement,0,0,W,size,0,0,target.width,target.height)}
  finally{renderer.setScissorTest(false);renderer.setViewport(0,0,full.x,full.y);renderer.setClearColor(0,alpha);renderer.shadowMap.autoUpdate=auto;f.root.removeFromParent();f.dispose();hidden.forEach((o,i)=>{o.visible=was[i]})}
 }
 function dispose(){rig?.dispose();rig=null;scene.traverse(o=>{if((o.isMesh&&!o.isSkinnedMesh)||o.isPoints)o.geometry.dispose()});dome.material.dispose();bm.dispose();key.shadow.map?.dispose()}
 return{scene,cam,weather,wear,look,draw,thumb,dispose,spin(d){want+=d},face(a){want=a},get rig(){return rig},get yaw(){return want}};
}

// ---- kytkentä valikkoon (js/meta.js kysyy window.CR_3D:ltä)
export function installCreator(){
 const LLL=a=>LL(a.at(-2),a.at(-1)),STYLES=()=>[['kylä','🌲',LL('Arkiasu','Everyday')],['bile','🍄',LL('Bileasu','Party')],['talvi','❄️',LL('Talviasu','Winter')]],rfx=()=>!!SETTINGS.reduceFx,coarse=matchMedia('(pointer:coarse)').matches;let renderer,cv,view,ready=0,raf=0,last=0,pose='idle',until=0,dead=false,drag=null,sizeKey='';
 const chip=(k,o,multi)=>`<button type="button" class="cr-t" data-a="cr" data-v="${multi?'xt':'x'}.${k}:${o[0]}" aria-pressed="false"><canvas width="112" height="112" data-th="${k}:${o[0]}"></canvas><span>${LLL(o)}</span></button>`;
 const group=(t,h,c='')=>`<div class="cr-g ${c}"><h4>${t}</h4><div class="cr-row" role="group" aria-label="${t}">${h}</div></div>`;
 const pick=(k,t,multi)=>group(t,N[k].map(o=>chip(k,o,multi)).join(''),'cr-tg');
 // Väririvi: valmiit värit ja oma väri. none = väri voi puuttua.
 const color=(p,t,set=PAL.any,none)=>group(t,(none?`<button type="button" class="cr-sw cr-no" data-a="cr" data-v="${p}:" aria-pressed="false" aria-label="${t}: ${LL('ei','none')}">∅</button>`:'')+set.map((c,i)=>`<button type="button" class="cr-sw" data-a="cr" data-v="${p}:${c}" style="background:${c}" aria-pressed="false" aria-label="${t} ${i+1}"></button>`).join('')+`<label class="cr-own" title="${LL('Oma väri','Own colour')}"><input type="color" data-i="cr-col" data-k="${p}" aria-label="${t}: ${LL('oma väri','own colour')}"><i>🎨</i></label>`,'cr-cg');
 const page={body:()=>pick('bd',LL('Vartalo','Build'))+color('look.skin',LL('Iho','Skin'),PAL.skin)+pick('fc',LL('Kasvot','Face'))+pick('es',LL('Silmät','Eyes'))+color('x.ec',LL('Silmien väri','Eye colour'),PAL.eye)+pick('br',LL('Kulmakarvat','Eyebrows'))+pick('ns',LL('Nenä','Nose'))+pick('su',LL('Suu','Mouth'))+pick('fx',LL('Piirteet (voit valita monta)','Features (pick as many as you like)'),1),
  hair:()=>pick('h',LL('Hiukset','Hair'))+color('look.hair',LL('Hiusten väri','Hair colour'),PAL.hair)+color('x.h2',LL('Raitojen väri','Streak colour'),PAL.hair,1)+pick('bt',LL('Parta','Beard'))+color('x.bc',LL('Parran väri (∅ = sama kuin hiukset)','Beard colour (∅ = same as hair)'),PAL.hair,1),
  cloth:()=>pick('tp',LL('Yläosa','Top'))+pick('pt',LL('Kuvio','Pattern'))+color('look.shirt',LL('Yläosan väri','Top colour'))+color('x.c2',LL('Kuvion väri 1','Pattern colour 1'))+color('x.c3',LL('Kuvion väri 2','Pattern colour 2'))+pick('lg',LL('Alaosa','Bottoms'))+pick('lp',LL('Alaosan kuvio','Bottoms pattern'))+color('look.pants',LL('Alaosan väri','Bottoms colour'))+color('x.l2',LL('Alaosan kuvion väri','Bottoms pattern colour'))+pick('sh',LL('Kengät','Shoes'))+color('x.sc',LL('Kenkien väri','Shoe colour')),
  gear:()=>pick('ht',LL('Päähine','Headwear'))+color('look.hc',LL('Päähineen väri','Headwear colour'))+color('x.hc2',LL('Päähineen toinen väri','Second headwear colour'))+pick('gr',LL('Varusteet (voit valita monta)','Gear (pick as many as you like)'),1)+color('x.gc',LL('Varusteiden väri','Gear colour'))+color('x.gc2',LL('Varusteiden toinen väri','Second gear colour'))};
 addCss(`.me-box.me-v-create{max-width:1080px}.cr-3 .cr-wrap{grid-template-columns:minmax(260px,380px) 1fr;gap:18px}
 #cr-stage{position:relative;width:100%;height:min(54vh,470px);border-radius:16px;overflow:hidden;background:#1a1440;cursor:grab;touch-action:pan-y}#cr-stage:active{cursor:grabbing}#cr-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:0}
 #cr-stage em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;color:#d8ccff}#cr-stage em[hidden]{display:none}
 #cr-stage small{position:absolute;left:0;right:0;bottom:7px;text-align:center;color:#fff;text-shadow:0 1px 4px #000c;font-size:12px;pointer-events:none}
 .cr-3 .cr-pv{border-radius:20px;border-color:#a58cff4d;background:#ffffff0d;padding:10px}.cr-3 .cr-pvr{flex-wrap:wrap;justify-content:center;gap:6px;margin:0}.cr-3 #cr-logo{border-radius:12px}.cr-3:not([data-tab=logo]) .cr-mini{display:none}.cr-3 .cr-foot{z-index:5;background:linear-gradient(0deg,#17103a 72%,#17103a00)}.cr-3 .cr-foot button{background-color:#2c2258}
 .cr-sug{margin:0 0 14px;padding:10px 12px 12px;border-radius:16px;border:1px solid #a58cff40;background:#ffffff0a}.cr-sug h4{margin:0 0 8px}.cr-sug h4 small{font-weight:400;opacity:.8}
 #cr-ideas{margin:0 0 10px}#cr-ideas[hidden]{display:none}#cr-ideas .cr-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}#cr-ideas .cr-t canvas{aspect-ratio:112/150;max-width:none}#me-ov button.cr-more{margin:8px 0 0;width:100%}.cr-mix{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cr-mix .cr-c[aria-pressed=false]{opacity:.62}
 .cr-3 .cr-dice.on{box-shadow:0 0 0 2px #8dffc0}@media (max-width:640px){#cr-ideas .cr-row{grid-template-columns:repeat(3,minmax(0,1fr))}}
 .cr-rnd{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.cr-rnd .cr-dice{margin:0;flex:1;white-space:nowrap}
 .cr-3 .cr-tabs{position:sticky;top:-2px;z-index:3;display:flex;gap:6px;padding:6px 0;margin:0 0 10px;background:linear-gradient(#20164a 82%,#20164a00)}.cr-3 .cr-tabs .me-tab{min-width:0;padding:6px 8px}
 body.mob .cr-3 .cr-tabs .me-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font-size:12px;line-height:1.2;padding:4px 0;white-space:nowrap}
 .cr-tg .cr-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}
 #me-ov button.cr-t{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px 6px;min-width:0;min-height:44px;border-radius:14px;font-size:12.5px;line-height:1.15;text-align:center;background:linear-gradient(180deg,#4a3c8f8c,#241a4f8c)}
 .cr-t canvas{width:100%;max-width:96px;aspect-ratio:1;height:auto;display:block;border-radius:10px;background:radial-gradient(circle at 50% 35%,#8f7ae0,#4a3a98 75%)!important}.cr-t span{overflow-wrap:anywhere}
 #me-ov button.cr-t.on{border-color:#8dffc0;background:linear-gradient(180deg,#2fa87899,#17665f99);box-shadow:0 0 0 2px #8dffc0,0 0 18px #38f5b04d}
 .cr-cg .cr-row{gap:7px}.cr-3 .cr-sw{width:34px;height:34px;min-height:34px!important;border-radius:50%!important}.cr-no{background:#1a1430!important;color:#fff;line-height:1}
 .cr-own{position:relative;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#ff5f7a,#ffe14a,#7dff6a,#4fc3ff,#c66bff,#ff5f7a);cursor:pointer}.cr-own input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.cr-own i{font-style:normal;font-size:16px;pointer-events:none}.cr-own:focus-within{outline:3px solid #ffe08a;outline-offset:2px}
 @media (pointer:coarse){.cr-3 .cr-sw,.cr-own{width:44px;height:44px;min-height:44px!important}}
 @media (max-width:640px){.cr-3 .cr-wrap{grid-template-columns:1fr;gap:10px}.cr-3 .cr-pv{display:grid;grid-template-columns:1fr 48px;padding:6px;gap:6px;top:0;background:#1c1440f2}#cr-stage{height:34vh;min-height:210px;grid-row:1/3;grid-column:1}.cr-3 .cr-pvr{flex-direction:column;flex-wrap:nowrap;grid-column:2;grid-row:1;gap:4px;align-self:center}.cr-3 .cr-un{position:absolute;grid-area:auto;left:12px;top:12px;flex-direction:row;gap:6px}.cr-3 .cr-un button{white-space:nowrap;min-height:40px;padding:4px 10px;background:#241a4fd9}.cr-3 .cr-un span{display:none}.cr-3 .cr-pvr .cr-ib{min-width:44px;min-height:38px;padding:0}.cr-3 #cr-logo{display:none}.cr-3[data-tab=logo] #cr-logo{display:block;grid-column:1/3}
  .cr-3 .cr-tabs{top:calc(max(34vh,210px) + 8px)}.cr-cg .cr-row{flex-wrap:nowrap;overflow-x:auto;padding:3px 2px 7px;scrollbar-width:thin}.cr-cg .cr-row>*{flex:0 0 auto}.cr-tg .cr-row{grid-template-columns:repeat(auto-fill,minmax(74px,1fr))}}
 @media (max-height:520px) and (min-width:560px){#cr-stage{height:52vh}.cr-3 #cr-logo{display:none}}`);
 const api={
  tabs:()=>TABS.map(a=>[a[0],'<b>'+a[1]+'</b> '+LLL(a)]),
  pages:()=>TABS.map(a=>`<div class="cr-p" data-p="${a[0]}">${page[a[0]]()}</div>`).join(''),
  stage:()=>`<div id="cr-stage" role="img" aria-label="${LL('Hahmon esikatselu','Character preview')}"><em>${LL('Hahmo pukeutuu…','Getting dressed…')}</em><small>${LL('Pyöritä vetämällä','Drag to turn')}</small></div><div class="cr-pvr">`+POSE.map(a=>`<button type="button" class="cr-ib" data-a="cr" data-v="pose:${a[0]}" aria-pressed="false" aria-label="${LLL(a)}" title="${LLL(a)}">${a[1]}</button>`).join('')+`<button type="button" class="cr-ib" id="cr-sea" data-a="cr" data-v="season:" aria-label="${LL('Vaihda vuodenaikaa','Change season')}" title="${LL('Vaihda vuodenaikaa','Change season')}">🌸</button></div>`+(typeof crUndoB==='function'?crUndoB():''),
  dice:()=>`<section class="cr-sug" aria-label="${LL('Asuideat','Outfit ideas')}"><h4>💡 ${LL('Asuideat','Outfit ideas')} <small>${LL('katso ehdotukset oman hahmosi päällä','see suggestions on your own character')}</small></h4><div class="cr-rnd">`+STYLES().map(a=>`<button type="button" class="cr-dice" data-a="cr" data-v="style:${a[0]}" aria-pressed="false">${a[1]} ${a[2]}</button>`).join('')+
   `</div><div id="cr-ideas" hidden></div><div class="cr-mix" role="group" aria-label="${LL('Mitä ehdotukset vaihtavat','What suggestions change')}"><small>${LL('Ehdotus vaihtaa:','A suggestion changes:')}</small>`+[['cloth','👕',LL('Vaatteet','Clothes')],['gear','🎩',LL('Varusteet','Gear')],['hair','💇',LL('Hiukset','Hair')],['body','🧍',LL('Keho ja kasvot','Body and face')]].map(a=>`<button type="button" class="cr-c" data-a="cr" data-v="mix:${a[0]}" aria-pressed="false">${a[1]} ${a[2]}</button>`).join('')+`</div></section>`,
  start:()=>JSON.parse(JSON.stringify(PC_LOOK3)),fill(look){look.x=pcX(outfitOf(look,PC_LOOK3.x));return look},
  mix:{cloth:1,gear:1,hair:0,body:0},shown:new Set(),
  // Ehdotukset eivät muuta hahmoa ennen kuin pelaaja napauttaa niistä yhtä.
  style(d,s){d.sty=s;d.idea=null;d.ideaMix={...api.mix};d.ideas=outfitIdeas(s,PC_LOOK3.x,d.look,api.mix,api.shown).map(l=>{l.x=pcX(l.x);pcFlat(l);return l});api.ideas(d)},
  // Koko hahmo kerralla (js/meta.js "Valitse puolestani", K109)
  auto(d){const l=randomLook(Math.random()<.5?'kylä':'bile',1+floor(Math.random()*9000),PC_LOOK3.x,d.look);l.x=pcX(l.x);pcFlat(l);d.look=l;d.ideas=null;d.sty='';api.ideas(d);api.pose('dance',2600)},
  toggle(d,k){if(!(k in api.mix))return;api.mix[k]=api.mix[k]?0:1;if(!Object.values(api.mix).some(Boolean))api.mix[k]=1;if(d.sty)api.style(d,d.sty)},
  pick(d,i){const l=d.ideas?.[i];if(!l)return;d.look=dress(d.look,l,d.ideaMix);d.idea=String(i);api.pose('dance',2200)},
  ideas(d){const box=document.getElementById('cr-ideas');if(!box)return;box.hidden=!d.ideas;if(!d.ideas)return;box.innerHTML='<div class="cr-row">'+d.ideas.map((_,i)=>`<button type="button" class="cr-t" data-a="cr" data-v="idea:${i}" aria-pressed="false" aria-label="${LL('Asuehdotus','Outfit suggestion')} ${i+1}"><canvas width="112" height="150" data-idea="${i}"></canvas></button>`).join('')+`</div><button type="button" class="cr-more" data-a="cr" data-v="style:${d.sty}">🎲 ${LL('Näytä uudet ehdotukset','Show new suggestions')}</button>`},
  pose(p,ms=0){pose=p;until=ms?performance.now()+ms:0},get posed(){return pose},
  // Kokovartalokuva pelin muihin kohtiin ja kuva-arkki dialogin naamakuvaksi. Oma piirtopinta vapautetaan heti.
  picture,sheet,warm:()=>{if(!dead)studio().catch(()=>{})}
 };
 const pics=new Map();
 // Dialogin puhuja, jolla ei ole valmista kuvaa: 'player' tai bilevieras 'npc:Nimi' samannäköisenä kuin tanssilattialla.
 async function sheet(key){
  if(dead)return null;let r;
  if(key==='player')r=heroLook(window.SM3D.getPlayerAppearance());
  else{const name=key.slice(4),n=typeof P==='object'&&P?.npcs?.find(q=>q.name===name&&q.type!=='dog');r=n?(await import('./bileet.js')).recipe({...n},0,()=>({})):someone(seedOf(name),'bile')}
  try{return faceSheet(await studio(),r,{once:true})}catch(e){console.warn('Muotokuva 3D',e);studioPois();return null}
 }
 // Muotokuvien piirtäjä on yhteinen ja pysyy valmiina, kunnes sitä ei ole tarvittu hetkeen: uuden avaaminen joka kuvalle pysäytti pelin.
 let kuvaGL=null,kuvaT=0;
 const studioPois=()=>{clearTimeout(kuvaT);const k=kuvaGL;kuvaGL=null;k?.then(rd=>{rd.dispose();rd.forceContextLoss()},()=>{})};
 function studio(){clearTimeout(kuvaT);kuvaT=setTimeout(studioPois,240000);return kuvaGL||=(async()=>{const rd=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rd.domElement.addEventListener('webglcontextlost',()=>{kuvaGL=null},{once:true});try{await faceReady(rd)}catch(e){rd.dispose();rd.forceContextLoss();kuvaGL=null;throw e}return rd})()}
 function picture(look,{w=192,h=192,full=false}={}){
  const r=heroLook(look),k=JSON.stringify([r,w,h,full]);if(pics.has(k))return pics.get(k);if(dead)return null;let rd=null,vw=null;
  try{rd=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rd.setPixelRatio(1);rd.setSize(w*2,h*2,false);vw=creatorView({high:false});const c=document.createElement('canvas');c.width=w;c.height=h;
   vw.thumb(rd,full?r:{...r,gear:(r.gear||[]).filter(g=>g[0]!=='reppu')},full?[.5,2.35,.35]:[.84,.92,.3],h*2,c,w*2);pics.set(k,c);if(pics.size>12)pics.delete(pics.keys().next().value);return c}
  catch(e){console.warn('Muotokuva 3D',e);pics.set(k,null);return null}finally{vw?.dispose();rd?.dispose();rd?.forceContextLoss?.()}
 }
 // Jos varjostimien käännös on kesken, vapautetaan vasta sen jälkeen: Three.js kyselee vielä materiaalien tilaa.
 function stop(){cancelAnimationFrame(raf);raf=0;const v=view,r=renderer,pois=()=>{v?.dispose();r?.dispose();r?.forceContextLoss?.()};if(ready===1&&warm)warm.then(pois);else pois();warm=null;view=null;renderer=null;cv?.remove();cv=null;sizeKey='';ready=0;done.clear()}
 let warm=null; // käännöksen lupaus
 const done=new Map(); // pikkukuva → resepti, jolla se on piirretty
 const variant=(L,k,o)=>{const x={...L.x};if(k==='gr'||k==='fx')x[k]=[...new Set([...x[k].filter(a=>!(k==='gr'&&['glasses','shades','rose'].includes(a)&&['glasses','shades','rose'].includes(o))),o])];else x[k]=o||null;
  if(k==='h'||k==='fc'||k==='ns'||k==='es'||k==='br'||k==='su')x.ht=null;if(k==='es'||k==='br')x.gr=x.gr.filter(a=>!['glasses','shades','rose'].includes(a));if(k==='pt'||k==='tp'||k==='lg'||k==='lp')x.gr=x.gr.filter(a=>a!=='essu'&&a!=='bag'&&a!=='vyölaukku'&&a!=='kamera');if(k==='lp'||k==='lg'||k==='sh')if(x.tp==='takki'||x.tp==='mekko')x.tp='tee';if(k==='gr'&&['reppu','siivet'].includes(o))x.gr=[o];return{...L,x}};
 function thumbs(d,budget){const t1=performance.now();for(const c of document.querySelectorAll('#cr-ideas:not([hidden]) canvas[data-idea]')){const l=d.ideas?.[+c.dataset.idea];if(!l)continue;const r=recipeOf(dress(d.look,l,d.ideaMix)),key=JSON.stringify(r);if(done.get(c)===key)continue;view.thumb(renderer,r,[.5,2.2,.25],150,c,112);done.set(c,key);if(performance.now()-t1>budget)return}
  const list=document.querySelectorAll('.cr-3 .cr-p:not([hidden]) canvas[data-th]'),box=document.getElementById('me-ov').getBoundingClientRect(),t0=performance.now();
  for(const c of list){const b=c.getBoundingClientRect();if(b.bottom<box.top-80||b.top>box.bottom+160)continue;const i=c.dataset.th.indexOf(':'),k=c.dataset.th.slice(0,i),o=c.dataset.th.slice(i+1),r=recipeOf(variant(d.look,k,o)),key=JSON.stringify(r);if(done.get(c)===key)continue;view.thumb(renderer,r,NEAR[c.dataset.th]||SHOT[k],112,c);done.set(c,key);if(performance.now()-t0>budget)return}}
 function loop(now){raf=0;const host=document.getElementById('cr-stage'),d=meCr;if(meView!=='create'||!d||!host||dead){stop();return}raf=requestAnimationFrame(loop);if(document.hidden)return;const dt=last?min(.05,(now-last)/1000):.016;last=now;
  try{if(!renderer){cv=document.createElement('canvas');renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=!coarse;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0,0);view=creatorView({high:!coarse});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(view){dead=true;stop();window.CR_3D=null;meShow('create')}})}
   if(cv.parentNode!==host)host.prepend(cv);host.querySelector('em').hidden=ready>2;const w=host.clientWidth,h=host.clientHeight,k=w+'x'+h;if(!w||!h)return;if(k!==sizeKey){sizeKey=k;renderer.setPixelRatio(min(devicePixelRatio||1,2));renderer.setSize(w,h,false)}
   if(until&&now>until){until=0;pose='idle';api.sync?.()}
   const se=(d.season|0)%4,L=d.sea?pcSeasonLook({...d.look,cust:1},se,true):d.look;view.weather(se);view.wear(outfitLook({...asLook({...d.look,hat:L.hat,acc:L.acc},L!==d.look&&d.sea)}));view.look(d.tab);host.closest('.cr-3').dataset.tab=d.tab;
   // Varjostimet käännetään taustalla ennen ensimmäistä kuvaa, jotta valikko ei jähmety.
   if(!ready){const me=view;ready=1;const go=()=>{if(view===me)ready=2};warm=renderer.compileAsync(view.scene,view.cam).then(go,go)}if(ready<2)return;
   if(ready===2){view.draw(renderer,0,{w,h});ready=3}else thumbs(d,coarse?5:9);view.draw(renderer,dt,{pose,rfx:rfx(),w,h})
  }catch(e){console.warn('Hahmonluonti 3D',e);dead=true;stop();window.CR_3D=null;if(meView==='create')meShow('create')}}
 document.addEventListener('pointerdown',e=>{const s=e.target.closest?.('#cr-stage');if(s){drag=e.clientX;s.setPointerCapture?.(e.pointerId)}});
 document.addEventListener('pointermove',e=>{if(drag!==null&&view){view.spin((e.clientX-drag)*.012);drag=e.clientX}});for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{drag=null});
 api.open=()=>{last=0;pose='idle';if(!raf)raf=requestAnimationFrame(loop)};api.face=k=>{const n=NEAR[k];if(view)view.face(n&&n[2]>2?2.6:.35)};
 window.CR_3D=api;
 // Näkymä ehti aueta 2D:nä ennen tämän latausta: vaihdetaan se kesken kaiken, valinnat säilyvät.
 if(typeof meView!=='undefined'&&meView==='create'&&meCr){const fresh=meCr.mode==='new'&&JSON.stringify(pcNorm({look:meCr.look}).look)===JSON.stringify(pcNorm({}).look);meCr.look=fresh?api.start():api.fill(meCr.look);meShow('create')}
 return api;
}
