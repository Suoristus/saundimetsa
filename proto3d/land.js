import * as T from './lib/three.module.js';
import {paved} from './plots.js';
import {kit,seeded} from './shapes.js';
import {prepareTerrain,paint,trails} from './terrain.js';
import {waterSurface} from './water.js';
import {RINGS} from './saa.js';

let tiles=null;
export const prepareLand=()=>prepareTerrain().then(t=>{tiles=t}).catch(e=>console.warn('Maasto',e.message));

const APRON=36,RAIL=115; // metriä kartan reunan yli, radan keskilinja (WO_K51.rail)
function ground(scene,d){
 const {WO_GW:w,WO_GH:h}=d,canvas=document.createElement('canvas'),s=16;
 canvas.width=w*s;canvas.height=h*s;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 paint(g,d,s,tiles);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 // Kartan reunan yli jatkuva maa on saman kuvan peilikuvaa.
 const over=APRON,plane=new T.PlaneGeometry(w+2*over,h+2*over);
 texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;const a=plane.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,(a.getX(i)*(w+2*over)-over)/w,(a.getY(i)*(h+2*over)-over)/h);
 const land=new T.Mesh(plane,new T.MeshLambertMaterial({map:texture}));
 land.rotation.x=-Math.PI/2;land.position.set(w/2,0,h/2);land.receiveShadow=true;scene.add(land);
 const snow={value:0},autumn={value:0},wet={value:0},drops={value:0},clock={value:0},shine={value:new T.Color()};
 land.material.onBeforeCompile=shader=>{
  shader.uniforms.snow=snow;
  shader.uniforms.autumn=autumn;Object.assign(shader.uniforms,{wet,drops,clock,shine});
  shader.vertexShader='varying vec2 spot;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspot=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='uniform float autumn,snow,wet,drops,clock;uniform vec3 shine;varying vec2 spot;\n'+RINGS+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float grass=smoothstep(-.05,.08,diffuseColor.g-diffuseColor.r);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(diffuseColor.g*1.16,diffuseColor.g*.65,diffuseColor.b*.72),grass*autumn*.58);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.80,.91)*(.58+.62*diffuseColor.g),snow*(.38+.62*grass));
   // Sade: maa tummuu, poluille kertyy lätäköitä, ja pisarat osuvat maahan
   if(wet>.01){
    vec2 e=spot*vec2(.62,.62);vec2 i=floor(e),f=fract(e);f=f*f*(3.-2.*f);
    float pool=mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);
    pool+=.07*sin(spot.x*5.1+2.*sin(spot.y*3.3))+.05*sin(spot.y*7.7+spot.x*2.1);
    float edge=1.06-.36*wet,rim=smoothstep(edge-.12,edge,pool)*(1.-grass);pool=smoothstep(edge,edge+.05,pool)*(1.-grass);
    diffuseColor.rgb*=1.-wet*mix(.30,.20,grass)-.22*rim*wet;
    diffuseColor.rgb=mix(diffuseColor.rgb,shine*(.86+.22*sin((spot.x-spot.y)*3.1+sin(spot.x*2.3))),pool*.80);
    float hit=rings(spot,clock,.62)*drops;
    diffuseColor.rgb+=hit*mix(.16,.42,pool);
   }`);
 };
 return {season(s){snow.value=s==='winter'?1:0;autumn.value=s==='autumn'?1:0},rain(m,t,day){wet.value=m.wet;drops.value=m.rain;clock.value=t%600;shine.value.setRGB(.16+.24*day,.22+.30*day,.32+.32*day)}};
}

// Metsä jatkuu kartan reunan yli. Radan ja puron linja jätetään auki.
function border(d){
 const r=seeded(6100),out=[],{WO_GW:w,WO_GH:h}=d;
 for(let i=0;i<9000;i++){
  const x=-24+r()*(w+48),z=-24+r()*(h+48);
  if(x>-.5&&x<w+.5&&z>-.5&&z<h+.5||Math.abs(z-RAIL)<3.2||r()<.30||z<0&&x>9&&x<15)continue;
  const k=r();out.push({x:x*20,y:z*20,species:k<.5?'spruce':k<.72?'pine':k<.88?'birch':'broadleaf',variant:k<.25?'tall':'x',scale:.85+.35*r()});
 }
 return out;
}
// Kameran puolella polkua, kohdetta tai rantaa metsä on matalaa taimikkoa. Palauttaa korkeuskertoimen.
export function skyline(d,trees,trails){
 const spots=[],size=24,bins=new Map(),add=(x,z,low=.5)=>spots.push([x,z,low]);
 for(const {points} of trails(d))points.forEach((p,i)=>{if(i%2===0)add(...p)});
 for(const p of d.WO_POI||[])add(p.x/20,p.y/20,.35);
 for(const p of d.props||[])if(p.modelId!=='boulder')add(p.x/20,p.y/20,.45);
 for(const p of d.PLACES)if(p.doorX){for(const a of [-2,0,2])add(p.doorX/20+a,p.doorY/20,.6)}
 for(let i=0;i<d.WO_G.length;i++)if(d.WO_G[i]===3&&i%3===0)add(i%d.WO_GW+.5,Math.floor(i/d.WO_GW)+.5,.3);
 for(let x=-20;x<d.WO_GW+20;x+=1.5)add(x,RAIL,.9);
 if(d.WO_GW===170)for(let x=115;x<=130;x+=1.5)for(let z=81;z<=90;z+=1.5)add(x,z,.2); // Jörön piha on avoin
 if(d.WO_GW===170)for(let x=155;x<=162;x+=1.5)for(let z=94.5;z<=97.5;z+=1.5)add(x,z,.2); // kesämökin kasvot näkyvät
 for(const s of spots){const b=Math.floor((s[0]-s[1])/2);if(!bins.has(b))bins.set(b,[]);bins.get(b).push(s)}
 return trees.map(o=>{
  // Rata ja laituri näkyvät: aseman edustalla radan takana on niittyä.
  if(d.WO_GW===170&&o.y/20>RAIL-2&&o.x/20>43&&o.x/20<88&&o.y/20-RAIL<16-Math.abs(o.x/20-66)*.35)return 0;
  if(o.landmark||o.k69||o.k69o)return 1;
  const x=o.x/20,z=o.y/20,b=Math.floor((x-z)/2);let top=9;
  for(let i=b-1;i<=b+1;i++)for(const [a,c,low] of bins.get(i)||[]){
   const ahead=(x+z-a-c)*Math.SQRT1_2,off=Math.abs(x-z-a+c)*Math.SQRT1_2;
   if(ahead<.2||ahead>8||off>1.55)continue;
   top=Math.min(top,low+ahead*.577+Math.max(0,off-.95)*3);
  }
  return Math.max(.3,Math.min(1,top/4.7));
 });
}

function forest(scene,d,chunkSize){
 const r=seeded(850),chunks=new Map(),blank=new T.BufferGeometry(),matrix=new T.Object3D(),color=new T.Color();
 blank.setAttribute('position',new T.Float32BufferAttribute([],3)); // puun malli tulee k73.js:stä (useTrees)
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 // Väistä katseen peittävä puu myös tiheässä metsässä.
 const focus={value:new T.Vector3()},breeze={value:.2},clock={value:0},{min,max}=Math;let last=0; // vaihe kertyy, joten puuska ei hyppäytä latvoja
 mat.onBeforeCompile=shader=>{
  shader.uniforms.focus=focus;shader.uniforms.breeze=breeze;shader.uniforms.clock=clock;
  shader.vertexShader='uniform vec3 focus;uniform float breeze,clock;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 base=instanceMatrix[3].xyz;
   vec3 toCam=cameraPosition-focus;
   float u=clamp(dot((base-focus).xz,toCam.xz)/max(.001,dot(toCam.xz,toCam.xz)),0.,1.);
   if(u>.015 && distance(base.xz,(focus+u*toCam).xz)<1.32 && (focus.y+u*toCam.y)<6.5)
    transformed*=.0;
   // Latvat huojuvat tuulessa, myrskyssä kunnolla. Tuuli käy ruudun oikealta vasemmalle, puun kiertokulmasta riippumatta
   {float h=max(0.,transformed.y-.5),g=clock+base.x*.35+base.z*.22;transformed+=normalize(vec3(-.707,0.,.707)*mat3(instanceMatrix))*breeze*.010*h*h*(.55+sin(g)+.35*sin(g*2.3+1.));}
   #include <project_vertex>`);
 };
 const all=[...d.trees,...border(d)],open=skyline(d,all,trails);
 for(const [n,o] of all.entries()){
  if(open[n]===0)continue;
  const {species:t,variant,scale:full}=o,scale=full*open[n],x=o.x/20,z=o.y/20;
  const tall=t==='spruce'&&variant!=='pine';
  const key=Math.floor(x/chunkSize)+','+Math.floor(z/chunkSize)+','+(tall?'tallSpruce':t);
  if(!chunks.has(key))chunks.set(key,{t,trees:[]});
  chunks.get(key).trees.push([x,z,scale,variant]);
 }
 const groups=[];
 for(const {t,trees} of chunks.values()){
  const a=new T.InstancedMesh(blank,mat,trees.length);
  a.userData.species=t;
  a.userData.second=groups.length%2===1;
  trees.forEach(([x,z,s,variant],i)=>{
   const w=variant==='tall'?s*.82:s;
   matrix.position.set(x,0,z);matrix.rotation.y=r()*6.28;matrix.scale.set(w,s,w);matrix.updateMatrix();
   a.setMatrixAt(i,matrix.matrix);
   a.setColorAt(i,color.setRGB(.73+r()*.48,.74+r()*.41,.64+r()*.5));
  });
  a.visible=false;a.receiveShadow=true;scene.add(a);groups.push(a);
 }
 const swept=new T.Box3(),fall=new T.Vector3(),offset=new T.Vector3();
 function cull(target,high,view,sun){
  focus.value.copy(target);
  if(view&&high){
   fall.subVectors(sun.target.position,sun.position);
   fall.divideScalar(-fall.y);
  }
  for(const a of groups){
   if(a.geometry===blank)continue;
   const box=a.boundingBox;
   if(!view){
    const dist=box.distanceToPoint(target);
    a.visible=dist<(high?40:29);
    a.castShadow=high&&dist<19;
    continue;
   }
   a.visible=view.intersectsBox(box);
   if(high&&!a.visible){
    // Myös ruudun ulkopuolinen puu voi varjostaa näkyvää maata.
    offset.copy(fall).multiplyScalar(box.max.y);
    swept.copy(box).translate(offset).union(box);
    a.visible=view.intersectsBox(swept);
   }
   a.castShadow=high&&a.visible;
  }
 }
 function useTrees(get){
  const removed=new Set();
  for(const a of groups){
   const next=get(a.userData.species,a.userData.second);
   if(!next||a.geometry===next)continue;
   removed.add(a.geometry);a.geometry=next;
   a.computeBoundingBox();a.boundingSphere=null;
  }
  for(const g of removed)if(!groups.some(a=>a.geometry===g))g.dispose();
 }
 return {cull,useTrees,blow(wind,t){clock.value=(clock.value+max(0,min(.1,t-last))*(1.1+.9*wind))%6283.1853;last=t;breeze.value=wind}};
}
// K72:n woStormSync sulkee yhden sarakkeen 26 pelipikseliä rungon molemmin puolin.
export function stormCells(d){
 const p=d.WO_POI?.find(o=>o.id==='myrsky'&&!o.done);
 const cells=new Set();
 if(p)for(let y=Math.floor((p.y-26)/20);y<=Math.floor((p.y+26)/20);y++){
  const i=y*d.WO_GW+Math.floor(p.x/20);
  if(d.WO_G[i]===2)cells.add(i);
 }
 return cells;
}
export function landscape(scene,d,chunkSize=21){
 const soil=ground(scene,d),water=waterSurface(scene,d),{cull,useTrees,blow}=forest(scene,d,chunkSize);
 const r=seeded(229),k=kit(),p=k.part;
 // Lankut ja kaidepylväät.
 d.WO_G.forEach((t,i)=>{
  if(t!==6)return;
  const x=i%d.WO_GW,z=Math.floor(i/d.WO_GW);
  if(d.PLACES.some(({plot})=>plot?.pier&&x>=plot.pier[0]&&x<plot.pier[2]&&z>=plot.pier[1]&&z<plot.pier[3]))return; // lammen laituri: homes.js
  for(let j=0;j<4;j++)k.box(j%2?0xc58b53:0xb7744a,x+.125+j*.25,.061,z+.5,.235,.085,1);
  if(i%2)for(const side of [0,1])p('log',0x65443e,x+.12,.19,z+side,.067,.4,.067);
 });
 // Leveiden esineiden puolileveys, keskikohdan etäisyys pohjoiseen ja puolisyvyys (m).
 const WIDE={masala:[5,3.3,5],pispala:[5,3.3,5],kerttula:[2.9,2.2,2.4],reiskala:[2.9,2.2,2.4],kalavaja:[2.4,1.5,1.9],kasvimaa:[2.8,0,1.5]};
 // Esineiden, aseman ja radan estesolut saavat omat mallinsa, eivät harmaata kiveä.
 const mall=d.PLACES.some(p=>p.id==='spuge'&&p.plot);
 const own=(x,z)=>mall&&paved(x,z)||Math.abs(z-RAIL)<1.6||(d.props||[]).some(p=>{const [w,up,h]=WIDE[p.modelId.split('_')[0]]||[1.7,0,1.7];return Math.abs(p.x/20-x)<w&&Math.abs(p.y/20-up-z)<h});
 const blocked=new Set(d.trees.map(o=>Math.floor(o.y/20)*d.WO_GW+Math.floor(o.x/20)));
 for(const i of stormCells(d))blocked.add(i);
 const places=[...d.PLACES,d.WO_K67S];
 d.WO_G.forEach((t,i)=>{
  const x=i%d.WO_GW+.5,z=Math.floor(i/d.WO_GW)+.5;
  if(t!==2||blocked.has(i)||own(x,z)||places.some(({plot,x:px,y:py})=>plot
   ? x>=plot.left&&x<plot.right&&z>=plot.top&&z<plot.bottom
   : Math.abs(x-px/20)<2.6&&Math.abs(z-py/20)<2.6))return;
  p('leaf',r()>.5?0x788079:0x566a62,x,.17,z,.58,.29+r()*.39,.51,0,r()*5);
 });
 k.add(scene);
 // Matalat ruohotupsut ja kukat ryhmissä.
 const tufts=kit();
 for(let j=0;j<5;j++){
  const a=j*2.4;
  tufts.part('blade',j%2?0x79a73c:0x518747,Math.sin(a)*.11,.095,Math.cos(a)*.11,.05,.16+j*.016,.049,.4*Math.cos(a),0,-.45*Math.sin(a));
 }
 const flower=kit();
 for(let j=0;j<4;j++){
  const x=r()*.39,y=.12+r()*.19,z=r()*.38;
  flower.part('blade',0x4f893f,x,y/2,z,.046,y,.045);
  flower.part('leaf',j%2?0xffbe30:0xfff5dc,x,y,z,.077,.055,.077);
 }
 const flora=[],grassMat=new T.MeshLambertMaterial({vertexColors:true});
 // Teiden reunoille sorakiviä ja heinää, ajourien väliin matala heinäraita. Hirvilavan edusta (62, 39) jää tanssilattialle.
 const verge=[],gravel=kit();
 {
  for(let j=0;j<4;j++)gravel.part('stone',[0xcbb795,0xa2968a,0xe0cda8,0x8c8078][j],(r()-.5)*.5,.02,(r()-.5)*.5,.05+.05*r(),.04+.03*r(),.05+.04*r(),0,r()*6);
  for(const {width,road,points} of trails(d))for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[x,z]=points[i],l=Math.hypot(x-a,z-b)||1;
   for(const e of [-1,1]){const o=e*(width/2+.02+.22*r()),X=x-(z-b)/l*o,Z=z+(x-a)/l*o;if(r()<(road?.62:.30)){const v=[r()<.40?gravel:tufts,X,Z,.8+.7*r()];if(!(X>59.9&&X<64.5&&Z>35.8&&Z<42.3))verge.push(v)}}
   if(road&&!(x>59.9&&x<64.5&&z<42.3&&z>35.8)&&Math.sin(x*.55+z*.43)+Math.sin(x*.21-z*.37)>-.1&&r()<.5)verge.push([tufts,x+(r()-.5)*.16,z+(r()-.5)*.16,.62]);
  }
 }
 const kinds=[[tufts,11000],[flower,1900],[gravel,0]];
 for(const [model,n] of kinds){
  const batches=new Map(),geo=model.geo();
  for(let j=0;j<n;j++){
   const x=r()*d.WO_GW,z=r()*d.WO_GH;
   if(d.WO_G[Math.floor(z)*d.WO_GW+Math.floor(x)]!==0)continue;
   const key=Math.floor(x/15)+','+Math.floor(z/15);
   if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push(new T.Matrix4().makeRotationY(r()*6).setPosition(x,0,z));
  }
  for(const [k,x,z,s] of verge)if(k===model&&!(Math.abs(x-58)<3.1&&Math.abs(z-43.9)<1.95)&&d.WO_G[Math.floor(z)*d.WO_GW+Math.floor(x)]<2){
   const key=Math.floor(x/15)+','+Math.floor(z/15);if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push(new T.Matrix4().makeRotationY(r()*6).scale(new T.Vector3(s,s,s)).setPosition(x,0,z));
  }
  for(const list of batches.values()){
   const mesh=new T.InstancedMesh(geo,grassMat,list.length);
   list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingBox();scene.add(mesh);flora.push(mesh);
  }
 }
 const frustum=new T.Frustum(),projection=new T.Matrix4();
 let season='summer';
 function climate(next,frozen){
  water.frozen.value=frozen?1:0;
  if(next===season)return;
  season=next;soil.season(next);
 }
 function update(t,day,target,high,camera,sun,mood){
  const view=camera.isOrthographicCamera?
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)):null;
  water.range.value.set(scene.fog.near,scene.fog.far);
  if(mood){soil.rain(mood,t,day);blow(.25+mood.wind,t);water.rain.value=season==='winter'?0:mood.rain;water.dull.value=mood.grey}
  water.time.value=t;water.day.value=day;cull(target,high,view,sun);
  for(const m of flora){
   m.visible=season!=='winter'&&(view?view.intersectsBox(m.boundingBox):m.boundingBox.distanceToPoint(target)<(high?15:8));
  }
 }
 return {update,climate,useTrees};
}
