// K72:n paikallinen karttaversio. Ovi pelipikseleinä ja sokkelin estealue
// ruutuina [vasen, ylä, oikea, ala). Räystäs ja kuljettava kynnys eivät ole seinää.
export const plots={
 home:  [420,350,15,13,24,17], // K111: vasemmalla kivijalka ja studiosiipi (koti.js), oikea kylki vapaana autotallille
 shop:  [740,350,34,13,40,17],
 siwa:  [630,600,26,26,31,34,1],
 bar:   [1060,350,50,12,56,17],
 label: [1340,330,64,12,70,16],
 job:   [1640,370,79,13,85,18],
 sauna: [820,950,38,43,43,47],
 party: [1210,780,55,36,60,42,1], // K108: lava katsoo itään tanssialueelle, ei tielle
 forest:[1700,930,83,45,87,46],
 mohi:  [1860,1250,90,57,96,62],
 lampi: [2040,910,100,42,104,45], // K77: syvällä metsässä Kummakuusen takana (pelin oma 2D-kartta: 1260,640)
 matka: [1500,610,72,26,78,30],
 joro:  [2400,1650,117,78,123,82],
 spuge: [770,640,34,25,43,27], // ostari, aukio sen edessä (tori.js)
 kirkko:[320,770,13,29,19,38],
 jooga: [660,850,30,37,36,42]
};

// Mikä jäi rakennuksen taakse, siirtyy näkyviin [vanha x, y, uusi x, y]. Sama siirto esineelle ja käyntipisteelle.
const shifts=[
 [2390,1510,2396,1420],[2390,1500,2396,1410], // Jörön kolmas viitta talon takaa polun varteen
 [1806,1044,1776,1010],[1806,1034,1776,1000], // Mohikaanin viitta
 [1250,770,1270,694],[1240,843,1312,690], // kaapelikelat tanssialueelta lavan pohjoispuolelle
 [1466,566,1466,606],[1444,566,1444,606] // pysäkin tarra matkatoimiston mukana
];

// Tunnista muutettava tie sen pisteistä. Vanha Siwan lenkki ja laitekaupan umpipää poistuvat.
const roads=[
 [700,430,[18,740,350,740,430]],
 [640,430,[18,650,430,650,600,630,600]],
 [1160,832,[18,1210,780,1244,800,1244,880]], // tanssialueelta tielle
 [1500,430,[18,1580,430,1580,610,1500,610]],
 [1260,430,null], // lammen vanha tie poistuu, uudet polut: trails
 [420,430,[16,420,430,420,890]], // kirkkotie jatkuu järven rantaan
 [420,648,[16,420,780,320,780,320,770]],
 [420,800,[14,900,720,810,760,710,862,660,862,660,850]], // joogapaikka niityllä
 [890,797,null]
];


// K77: kapeat polut metsälammelle. Kummakuuselta länsirantaa pitkin ja Jörön polulta suoraan etelästä.
const trails=[
 [10,1920,765,1866,830,1872,920,1940,968,2040,930],
 [10,2040,910,2040,1000,2022,1060,2030,1120]
];

// Lampi ei ole rakennus: kaksi pyöreää lahtea ja käveltävä laituri oven kohdalla.
// water < 1 on vettä. Syvä metsä ympärillä, katselusuunta auki kaakkoon.
// home = mallin oma koordinaatisto (homes.js), at = siirto kartalle ruutuina.
export const pondAt=[39,12];
const pond={pond:true,pier:[101,42,103,45],water:(x,z)=>{
 x-=pondAt[0];z-=pondAt[1];
 const a=Math.atan2(z-30,x-61),w=1+.05*Math.sin(3*a+1)+.03*Math.sin(5*a);
 return Math.min(Math.hypot((x-61.7)/3.35,(z-29.9)/2.55),Math.hypot((x-59.2)/3.5,(z-31.9)/2.35))/w;
}};

export function plotData(id){
 const p=plots[id];
 if(!p)return;
 const [doorX,doorY,left,top,right,bottom,turn=0]=p;
 return {doorX,doorY,left,top,right,bottom,turn,...id==='lampi'?pond:null};
}

// Torin aukio: puut pois ja kalusteiden alle esteruudut [x, y].
export const paved=(x,z)=>Math.abs((x-38.5)/5.35)**5+Math.abs((z-30.65)/4)**5<1&&z>27;
const square={left:33,top:25,right:45,bottom:36,blocks:[[36,30],[37,30],[40,32],[41,32],[39,29],[36,33],[42,30],[34,32],[34,28],[36,27],[42,28]]};

// K108: Hirvilavan eteen tampattu tanssipaikka. Säde suunnassa a (metreinä), out laajentaa reunaa.
export const danced=(a,out=0)=>{const w=1+.09*Math.sin(3*a+1)+.06*Math.sin(5*a+2.4)+.03*Math.sin(9*a);return[62.6+(3.5*w+out)*Math.cos(a),39+(3.75*w+out)*Math.sin(a)]};

export function redesign({places,grid,width,paths,objects,points=[],squirrels,tree,lineDistance}){
 const lots=places.map(p=>plotData(p.id)).filter(Boolean);
 const changes=roads.map(([x,y,next])=>{
  const index=paths.findIndex(p=>p[1]===x&&p[2]===y);
  if(index<0)throw Error('Kylän tie puuttuu '+x+','+y);
  return {index,old:paths[index],next};
 });
 const index=(x,y)=>Math.floor(y/20)*width+Math.floor(x/20);
 const on=(p,x,y)=>lineDistance(x,y,p,1)<=Math.max(11,p[0]/2+3);
 const gone=[];
 for(const {index:i,next} of changes.sort((a,b)=>b.index-a.index)){
  if(next)paths[i]=next;
  else paths.splice(i,1);
 }
 // Uuden polun puut kaadetaan, muu metsä jää.
 for(const t of trails){
  paths.push(t);
  for(let i=objects.length-1;i>=0;i--){
   const o=objects[i];
   if(!tree(o)||o.k69||o.k69o||lineDistance(o.x,o.y,t,1)>22)continue;
   gone.push(o);objects.splice(i,1);
   if(grid[index(o.x,o.y)]===2)grid[index(o.x,o.y)]=0;
  }
  for(let i=0;i<grid.length;i++)if(grid[i]===0&&on(t,i%width*20+10,Math.floor(i/width)*20+10))grid[i]=1;
 }
 // Vapauta vain aiemmat sokkelit. Pelin paikkahaku käyttää x:ää ja y+30:tä ovipisteenä.
 for(const p of places){
  const lot=plotData(p.id);
  if(!lot)continue;
  for(let y=p.y-10;y<p.y+20;y+=20)for(let x=p.x-30;x<p.x+40;x+=20){
   const i=index(x,y);
   if(grid[i]===2)grid[i]=0;
  }
  const obj=objects.find(o=>o.p===p);
  p.x=lot.doorX;p.y=lot.doorY-30;
  if(obj){obj.x=p.x;obj.y=p.y+22}
 }
 // Samat esineet ovat myös WO_PROPS-listassa. Siirrä ne, älä luo kopioita.
 for(const o of objects){
  if(o.x>=780&&o.x<=880&&o.y>=810&&o.y<=820&&['bed','lant'].includes(o.k2)){
   o.x-=90;o.y-=460;
  }else if(o.y===528&&[556,604].includes(o.x)&&o.k2==='lant'){
   o.y=600+(o.x-580);o.x=640;
  }else if(o.x===532&&o.y===518){o.x=636;o.y=536
  }else if(o.x===628&&o.y===556){o.x=636;o.y=664
  }else if(o.x===768&&o.y===938&&o.k2==='wood'){o.x=752
  }else if(o.y===836&&[1112,1208].includes(o.x)&&o.k2==='lant'){o.y=780+(1160-o.x);o.x=1214
  }else if(o.x===350&&o.y===462&&o.k2==='wel'){o.x=398
  }else if(o.x===2346&&o.y===1612&&o.b===1){
   // Vanha este jää uuden sokkelin alle. Tynnyrit nostetaan talon takaa pihan reunaan.
   o.x=2300;o.y=1668;grid[index(o.x,o.y-1)]=2;
  }
 }
 for(const [x,y,u,v] of shifts)for(const list of [objects,points])for(const o of list)if(Math.abs(o.x-x)<3&&Math.abs(o.y-y)<3&&!tree(o)){
  const i=index(o.x,o.y-1),solid=list===objects&&o.pi&&o.w&&grid[i]===2;if(list===objects&&grid[i]===2)grid[i]=0;
  if(solid&&grid[i+1]===2)grid[i+1]=0; // iso esine vie kaksi ruutua
  o.x+=u-x;o.y+=v-y;if(solid){const j=index(o.x,o.y-1);grid[j]=grid[j+1]=2}
 }
 // Katseen suunta on +X,+Z. Säästä taustan puut ja kaikki tapahtumapuut.
 const inView=(x,y)=>lots.some(({left,top,right,bottom,doorX,doorY,water})=>{
  if(water?.(x,y)<1.35)return true;
  if(x>square.left&&x<square.right&&y>square.top&&y<square.bottom)return true;
  if(x>left-1&&x<right+1&&y>top-1&&y<bottom+1)return true;
  const dx=x-doorX/20,dz=y-doorY/20;
  // Mohikaanin mökin edessä metsä on tihein, joten näköala avataan leveämmin.
  const wide=doorX===1860;
  return dx+dz>(wide?-1.5:-.5)&&dx+dz<(wide?12:10)&&Math.abs(dx-dz)<(wide?8:4.4);
 });
 const removed=new Set(gone);
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(!tree(o)||o.k69||o.k69o||!inView(o.x/20,o.y/20))continue;
  removed.add(o);objects.splice(i,1);
  const j=index(o.x,o.y);
  if(grid[j]===2)grid[j]=0;
 }
 for(const list of squirrels)for(let i=list.length-1;i>=0;i--)if(removed.has(list[i]))list.splice(i,1);
 for(let i=0;i<grid.length;i++){
  const x=i%width*20+10,y=Math.floor(i/width)*20+10;
  if(grid[i]>1||x>1700||y>900)continue;
  if(!changes.some(c=>on(c.old,x,y)||c.next&&on(c.next,x,y)))continue;
  grid[i]=paths.some(p=>on(p,x,y))||Math.hypot(x-900,y-430)<52?1:0;
 }
 for(const {left,top,right,bottom,water,pier} of lots){
  if(water){
   for(let y=top-5;y<bottom+3;y++)for(let x=left-7;x<right+1;x++){
    const i=y*width+x,deck=x>=pier[0]&&x<pier[2]&&y>=pier[1]&&y<pier[3];
    if(deck)grid[i]=6;
    else if(grid[i]===0&&water(x+.5,y+.5)<1)grid[i]=3;
   }
   continue;
  }
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
   const i=y*width+x;
   if([3,5,6].includes(grid[i]))throw Error('Rakennus osuu veteen tai siltaan');
   grid[i]=2;
  }
 }
 if(places.some(p=>p.id==='spuge')){
  for(let y=27;y<35;y++)for(let x=33;x<44;x++)if(paved(x+.5,y+.5)&&!grid[y*width+x])grid[y*width+x]=1; // kiveys: ei heinää eikä kiviä
  for(const [x,y] of square.blocks)grid[y*width+x]=2;
 }
 return removed.size;
}

// Ainoastaan erillinen 3D-kokeilu kutsuu tätä. Lähdepelin tiedostoja tai tallennusta ei kirjoiteta.
export function installPlots(){
 woSyncPlaces();
 redesign({places:PLACES,grid:WO_G,width:WO_GW,paths:WO_PATHS,objects:WO_STAT,points:WO_POI,
  squirrels:[WO_SQT,WO_SQT2],tree:o=>o.dr==='woDrTree'||o.dr==='woDrFt',lineDistance:woLineD});
 WO_FANG.forEach((f,i)=>{[f.x,f.y]=[[772,686],[806,700],[786,708]][i]}); // fanit torin reunalle
 for(const p of WO_PKP)if(paved(p.x/20,p.y/20))p.y=710; // marjat kasvavat kiveyksen vieressä
 for(const [x,y,u,v] of [[1910,850,1930,1010],[2010,790,2090,770]]){const p=WO_PKP.find(p=>p.x===x&&p.y===y);if(p){p.x=u;p.y=v}} // K77: lammen alta rannalle
 if(typeof kyAsenna==='function')kyAsenna(); // K85: uudet pihat, kyykkäkenttä ja kyläläisten kulku (js/kyla.js)
 return plotData;
}
