import {shore} from './water.js';
import {seeded} from './shapes.js';
import {danced} from './plots.js';

// Kuusi 128 px lähdepintaa. Käytä valööriä, jotta sävyt sopivat kylän malleihin.
export async function prepareTerrain(){
 const image=new Image();
 image.src=new URL('./assets/terrain/pinnat.png',import.meta.url).href;
 await image.decode();
 if(image.naturalWidth!==384||image.naturalHeight!==256)throw Error('pinnat.png');
 const c=document.createElement('canvas');
 c.width=128;c.height=128;
 const g=c.getContext('2d',{willReadFrequently:true}),tiles=[];
 for(let i=0;i<6;i++){
  g.drawImage(image,-128*(i%3),-128*Math.floor(i/3));
  const data=g.getImageData(0,0,128,128).data,a=new Float32Array(128*128);
  let sum=0,sq=0;
  for(let j=0;j<a.length;j++){
   const v=a[j]=.3*data[j*4]+.6*data[j*4+1]+.1*data[j*4+2];
   sum+=v;sq+=v*v;
  }
  const mean=sum/a.length,sd=Math.sqrt(Math.max(1,sq/a.length-mean*mean));
  for(let j=0;j<a.length;j++)a[j]=Math.max(-2.6,Math.min(2.6,(a[j]-mean)/sd));
  tiles.push(a);
 }
 return tiles;
}

const clamp=x=>Math.max(0,Math.min(1,x));
const tex=(x,y)=>(x&127)+((y&127)<<7);
const wet=t=>t===3||t===5||t===6;

export function trails(d){
 return d.WO_PATHS.map((p,n)=>{
  let q=[];for(let j=1;j<p.length;j+=2)q.push([p[j]/20,p[j+1]/20]);
  for(let k=0;k<3;k++)q=q.flatMap((a,i)=>{const b=q[i+1];if(!b)return i?[a]:[a];const l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=Math.min(.25,1.1/Math.max(l,.01)),at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];return i?[at(c),at(1-c)]:[a,at(1-c)]});
  const points=[];
  q.forEach((a,i)=>{const b=q[i+1];if(!b){points.push(a);return}const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/.6));for(let j=0;j<m;j++){const u=j/m,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,w=.10*Math.sin(x*1.1+z*.7+n)+.06*Math.sin(x*2.3-z*1.9);points.push([x+w*(b[1]-a[1])/l,z-w*(b[0]-a[0])/l])}});
  return {width:p[0]/20+(p[0]>=14?.42:.16),road:p[0]>=14,points};
 });
}

const dance=d=>!!d.PLACES?.some(p=>p.id==='party'&&p.plot); // vain kylän kartalla
const blob=(g,out)=>{g.beginPath();for(let i=0;i<72;i++)g.lineTo(...danced(i*Math.PI/36,out));g.closePath()};
// Tanssipaikan jäljet: kengänpohjat kiertävät keskustaa, reunoilla sitkeimmät ruohot ja pudonnut konfetti.
function steps(g){
 const r=seeded(4108),at=(k,a)=>{const [x,z]=danced(a);return[62.6+(x-62.6)*k,39+(z-39)*k]};
 for(let i=0;i<46;i++){const [x,z]=at(Math.sqrt(r())*.86,r()*7),R=.25+.6*r();g.fillStyle=i%3?'rgba(116,76,42,.15)':'rgba(255,234,190,.18)';g.beginPath();g.ellipse(x,z,R,R*(.45+.4*r()),r()*3,0,7);g.fill()}
 for(let n=0;n<44;n++){let a=r()*7,k=.12+.78*r();const e=r()<.5?-1:1,m=3+r()*5|0;for(let i=0;i<m;i++){a+=e*.30/(.35+k);k=Math.min(.95,k+(r()-.5)*.05);const [x,z]=at(k,a),w=a+e*Math.PI/2,o=(i%2?1:-1)*.10,X=x+Math.cos(a)*o,Z=z+Math.sin(a)*o;g.save();g.translate(X,Z);g.rotate(w);g.fillStyle='rgba(84,52,30,.42)';g.beginPath();g.ellipse(.05,0,.10,.052,0,0,7);g.fill();g.beginPath();g.ellipse(-.10,0,.05,.042,0,0,7);g.fill();g.restore()}}
 for(let i=0;i<230;i++){const k=.62+.46*r(),[x,z]=at(k,r()*7);if(r()>(k-.5)*1.5)continue;g.fillStyle=['#86b34e','#6f9f40','#9cc25c'][i%3];g.fillRect(x,z,.07+.12*r(),.07+.10*r())}
 for(let i=0;i<70;i++){const [x,z]=at(Math.sqrt(r()),r()*7);g.fillStyle=['#ff5fa8','#ffd84a','#5fe0ff','#a8ff6a','#fff4dc'][i%5];g.fillRect(x,z,.055,.055)}
}

// Ajourat, keskiheinä, kivet ja juuret valmiin maapohjan päälle.
function wear(g,d,s){
 const r=seeded(771);g.save();g.scale(s,s);g.lineCap=g.lineJoin='round';
 const side=(q,i,o)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[i][0]-(b[1]-a[1])/l*o,q[i][1]+(b[0]-a[0])/l*o]};
 for(const {width,road,points:q} of trails(d)){
  if(road)for(const [o,w,c] of [[.46,.34,'rgba(120,80,44,.20)'],[.46,.17,'rgba(104,66,36,.30)'],[.60,.07,'rgba(255,232,186,.34)'],[.31,.06,'rgba(255,232,186,.26)']])for(const e of [-1,1]){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<q.length;i++)g.lineTo(...side(q,i,e*o*Math.min(1,width/1.7)));g.stroke();
  }
  for(let i=0;i<q.length-1;i++){
   const n=road?7:3;
   for(let j=0;j<n;j++){
    const u=r(),x=q[i][0]+(q[i+1][0]-q[i][0])*u,z=q[i][1]+(q[i+1][1]-q[i][1])*u,wave=Math.sin(x*.55+z*.43)+Math.sin(x*.21-z*.37);
    if(road&&j<4&&wave>-.35){const a=x+(r()-.5)*.20,b=z+(r()-.5)*.20;g.fillStyle=['#86b34e','#6f9f40','#9cc25c'][j%3];g.fillRect(a,b,.07+.09*r(),.07+.07*r());continue}
    const [a,b]=side(q,i,(r()<.5?-1:1)*width*(.30+.34*r()));
    g.fillStyle='rgba(70,44,28,.30)';g.fillRect(a+.03,b+.03,.13,.10);g.fillStyle=['#e9d6b2','#b9a58a','#cdb58f','#9a8a78'][r()*4|0];g.fillRect(a,b,.06+.08*r(),.06+.06*r());
   }
   if(!road&&r()<.10){const A=side(q,i,-width*.62),B=side(q,Math.min(q.length-1,i+1),width*.62);g.strokeStyle='rgba(92,58,34,.62)';g.lineWidth=.09;g.beginPath();g.moveTo(...A);g.quadraticCurveTo(q[i][0]+.3*(r()-.5),q[i][1]+.3*(r()-.5),...B);g.stroke()}
  }
 }
 if(dance(d))steps(g);
 g.restore();
}

// R = polku, G = puuston peitto, B = ranta tai pelto. Vain yksi lopullinen maastotekstuuri.
function masks(g,d,s){
 const {WO_G:G,WO_GW:w,WO_GH:h}=d;
 g.save();g.scale(s,s);
 g.fillStyle='black';g.fillRect(0,0,w,h);
 for(const [radius,opacity] of [[2.3,.09],[1.55,.18],[.95,.28],[.48,.46]]){
  g.fillStyle='rgba(0,255,0,'+opacity+')';
  for(const p of d.trees){
   g.beginPath();g.arc(p.x/20,p.y/20,radius,0,Math.PI*2);g.fill();
  }
 }
 const grid=document.createElement('canvas');grid.width=w;grid.height=h;
 const ctx=grid.getContext('2d'),cells=ctx.createImageData(w,h);
 for(let i=0;i<G.length;i++){
  cells.data[i*4+2]=G[i]===4?120:0;
  cells.data[i*4+3]=255;
 }
 g.lineJoin=g.lineCap='round';
 // Kuluneet keskiosat ja soran sekaan häviävät pientareet.
 const lines=trails(d);
 for(const [edge,red] of [[.85,30],[.56,65],[.28,115],[.06,161],[-.16,194],[-.43,226],[-.69,255]]){
  g.strokeStyle='rgb('+red+',0,0)';
  for(const {width,points} of lines){
   if(width+edge<=0)continue;
   g.lineWidth=width+edge;
   g.beginPath();
   for(const [x,z] of points)g.lineTo(x,z);
   g.stroke();
  }
 }
 // Tanssipaikka kuluu keskeltä paljaaksi ja vaihettuu reunoilla nurmeen.
 if(dance(d)){g.globalCompositeOperation='lighten';for(const [out,red] of [[.75,24],[.45,52],[.2,84],[-.1,116],[-.5,148],[-1,178],[-1.7,205]]){g.fillStyle='rgb('+red+',0,0)';blob(g,out);g.fill()}g.globalCompositeOperation='source-over'}
 ctx.putImageData(cells,0,0);
 g.globalCompositeOperation='lighter';
 g.drawImage(grid,0,0,w,h);
 g.restore();
}

// Ilman pintakuvaa (tiles) värit ovat samat, mutta rakeisuus puuttuu.
export function paint(g,d,s,tiles){
 tiles||=Array(6).fill(new Float32Array(128*128));
 masks(g,d,s);
 const w=d.WO_GW*s,h=d.WO_GH*s;
 // Rajaa kerralla luettava välipuskuri noin 1,3 megatavuun.
 for(let top=0;top<h;top+=128){
  const end=Math.min(h,top+128),img=g.getImageData(0,top,w,end-top),a=img.data;
  tint(a,w,top,end,d,s,tiles);
  g.putImageData(img,0,top);
 }
 wear(g,d,s);
}

function tint(a,w,top,end,d,s,[meadow,litter,gravel,sand,furrows,leaves]){
 const bank=shore(d);
 for(let y=top,i=0;y<end;y++)for(let x=0;x<w;x++,i+=4){
  const k=tex(x,y),fine=meadow[k],speck=leaves[k];
  const broad=meadow[tex(x>>3,y>>3)],mid=gravel[tex((y+x)>>2,(x-y)>>2)];
  const patch=broad*.55+mid*.45,grain=fine*4+patch*7+speck*2;
  const path=a[i],shade=a[i+1]/255,coast=a[i+2];
  const forest=clamp(shade*1.52+.11*patch);
  let r=131+grain-forest*55,gc=175+grain-forest*54,b=81+grain*.69-forest*19;
  if(forest>0){
   const leaf=litter[k]*forest;
   r+=leaf*17;gc+=leaf*9;b+=leaf*4;
  }
  if(coast){
   const t=d.WO_G[Math.floor(y/s)*d.WO_GW+Math.floor(x/s)];
   // Tunnista myös reunapikselit viereisen pellon mukaan.
   const field=t===4||nearField(d,x/s,y/s);
   if(field){
    const amount=clamp((coast-21+fine*6)/77);
    // Peilaa pitkittäissuunnassa keskiosaa, jotta poikittaisia saumoja ei synny.
    const crop=furrows[tex(24+Math.abs(x%80-40)*2,y)]*17+grain*.6;
    r+=(192+crop-r)*amount;gc+=(153+crop-gc)*amount;b+=(73+crop*.55-b)*amount;
   }
  }
  // Ranta samasta kentästä kuin vesi: järvellä hiekkaa, purolla tumma soramultainen penger.
  if(bank.S[Math.floor(y*bank.K/s)*bank.w+Math.floor(x*bank.K/s)]>-1.7){
   const m=bank.at((x+.5)/s,(y+.5)/s),lake=bank.lake(x/s,y/s)>.5,amount=clamp((m+(lake?.85:.42)+patch*.13+fine*.05)/(lake?.38:.26));
   if(amount>0){
    const damp=clamp((m+.26+mid*.05)/.2),v=sand[k]*9+patch*5;
    const [R,Q,B]=lake?[222-52*damp,196-48*damp,140-30*damp]:[158-46*damp,136-38*damp,94-22*damp];
    r+=(R+v-r)*amount;gc+=(Q+v-gc)*amount;b+=(B+v*.8-b)*amount;
   }
  }
  if(path){
   const amount=clamp((path+speck*24+mid*18-34)/127);
   const dirt=gravel[k]*10+speck*4+patch*7+(path-185)*.16-(path>240?15:0);
   r+=(213+dirt-r)*amount;gc+=(171+dirt-gc)*amount;b+=(110+dirt*.82-b)*amount;
  }
  a[i]=r;a[i+1]=gc;a[i+2]=b;
 }
}

function nearField(d,x,y){
 const i=Math.floor(x-.5)+Math.floor(y-.5)*d.WO_GW,G=d.WO_G;
 return G[i]===4||G[i+1]===4||G[i+d.WO_GW]===4||G[i+d.WO_GW+1]===4;
}
