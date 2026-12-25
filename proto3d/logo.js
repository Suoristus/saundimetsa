// Saundimetsä-logo 3D-kirjaimina. Kirjaimet ovat vinolla terällä vedettyjä viivoja: kentästä haetaan ääriviiva, ja ääriviiva pursotetaan.
import * as T from './lib/three.module.js';
const {min,max,abs,cos,sin,PI,floor,hypot}=Math,R=.165,NIB=.62;
// Viivat [x,y]: x-korkeus 1, ylös 1,85. Luku viivan perässä = paksuuskerroin.
const bowl=[[.80,.90],[.50,1.05],[.16,.84],[.06,.42],[.28,.03],[.60,.14],[.82,.52]],A=[bowl,[[.90,1.10],[.82,.55],[.86,.14],[1.10,-.02]]];
const GLYPH={
 S:[1.42,[[1.32,1.62],[1.10,1.98],[.62,2.02],[.24,1.66],[.44,1.24],[.92,.92],[1.10,.48],[.78,.02],[.22,-.02],[-.20,.34]]],
 a:[1.08,...A],u:[1.10,[[.04,1.08],[.06,.46],[.26,.03],[.58,.10],[.82,.48]],[[.90,1.10],[.82,.50],[.88,.12],[1.10,-.02]]],
 n:[1.02,[[.02,1.08],[.10,.60],[.04,-.02]],[[.12,.62],[.40,1.02],[.72,.98],[.78,.55],[.76,.16],[.98,-.04]]],
 d:[1.10,bowl,[[1.02,1.92],[.90,1.25],[.82,.55],[.88,.12],[1.10,-.02]]],i:[.46,[[.12,1.06],[.08,.50],[.14,.10],[.38,-.03]]],
 m:[1.52,[[.02,1.08],[.10,.60],[.04,-.02]],[[.12,.62],[.36,1.02],[.62,.96],[.68,.5],[.64,-.02]],[[.70,.62],[.94,1.02],[1.22,.98],[1.28,.55],[1.26,.16],[1.48,-.04]]],
 e:[.92,[[.10,.46],[.50,.58],[.80,.78],[.60,1.06],[.28,1.00],[.05,.58],[.16,.14],[.46,-.02],[.92,.22]]],
 t:[.82,[[.42,1.66],[.30,1.05],[.26,.42],[.42,.02],[.80,.14]],[[-.10,1.02],[.34,1.12],[.80,1.22]]],
 s:[.82,[[.76,.90],[.46,1.08],[.14,.86],[.38,.58],[.70,.34],[.48,-.02],[-.02,.12]]]};GLYPH['ä']=GLYPH.a;
const word='Saundimetsä',lift=[.02,.02,-.05,.05,.02,.0,-.04,.05,.0,.04,.10],tilt=[-.04,.05,-.05,.03,.05,-.03,.04,-.05,.04,-.04,.06];
const smooth=(p,n=22)=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(q[0],q[1],0)),false,'centripetal');return c.getPoints((p.length-1)*n)};
// Kaikki kirjaimet paikoillaan: [{ch, pts:[[x,y,r]…], box}]
export function layout(){
 let x=0;const out=[];
 [...word].forEach((ch,i)=>{const [w,...lines]=GLYPH[ch],k=i?1:1.12,a=tilt[i],c=cos(a),s=sin(a),pts=[];
  for(const l of lines){const p=smooth(l),n=p.length-1;p.forEach((q,j)=>{const u=j/n,r=R*k*(.62+.62*sin(PI*min(1,u*.86+.12)));const X=(q.x-w/2)*k,Y=(q.y-.5)*k;pts.push([x+w*k/2+X*c-Y*s+.16*Y,Y*c+X*s+.5+lift[i],r])})}
  out.push({ch,pts,x:x+w*k/2,y:.5+lift[i],a});x+=w*k-.05;
 });
 const half=x/2;for(const l of out){l.x-=half;for(const p of l.pts){p[0]-=half;const v=p[0]/half;p[1]+=.16*(1-v*v)*1.4}l.y+=.22*(1-(l.x/half)**2)}
 // Alleviivaus: heilahtava pohjaveto
 out.swoosh=smooth([[-half*.80,-.62],[-half*.35,-.42],[.2,-.40],[half*.45,-.52],[half*.86,-.34]],60).map((q,j,a)=>[q.x,q.y,.03+.12*sin(PI*j/(a.length-1))]);
 out.half=half;return out;
}
// Vinon terän etäisyys: vinoneliö, jonka pitkä sivu on 40° kulmassa
const ca=cos(.72),sa=sin(.72),nib=(dx,dy)=>{const u=abs(dx*ca+dy*sa),v=abs(-dx*sa+dy*ca)/NIB;return .55*max(u,v)+.45*hypot(u,v)};
// Marssivat neliöt → suljetut ääriviivat
export function trace(pts,iso,step){
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y,r] of pts){const m=r+iso+step*3;x0=min(x0,x-m);x1=max(x1,x+m);y0=min(y0,y-m);y1=max(y1,y+m)}
 const w=floor((x1-x0)/step)+2,h=floor((y1-y0)/step)+2,f=new Float32Array(w*h).fill(step*3);
 for(const [px,py,r] of pts){const m=r+iso+step*3,a=max(0,floor((px-m-x0)/step)),b=min(w-1,floor((px+m-x0)/step)+1),d=min(h-1,floor((py+m-y0)/step)+1);for(let j=max(0,floor((py-m-y0)/step));j<=d;j++)for(let i=a;i<=b;i++){const q=nib(x0+i*step-px,y0+j*step-py)-r-iso,k=j*w+i;if(q<f[k])f[k]=q}}
 const next=new Map(),key=(i,j,v)=>(j*w+i)*2+v,pos=new Map();
 const vert=(i,j,v)=>{const k=key(i,j,v);if(!pos.has(k)){const a=f[j*w+i],b=v?f[(j+1)*w+i]:f[j*w+i+1],t=a/(a-b);pos.set(k,v?[x0+i*step,y0+(j+t)*step]:[x0+(i+t)*step,y0+j*step])}return k};
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
  const a=f[j*w+i]<0,b=f[j*w+i+1]<0,c=f[(j+1)*w+i+1]<0,d=f[(j+1)*w+i]<0,n=a|b<<1|c<<2|d<<3;if(!n||n===15)continue;
  const B=()=>vert(i,j,0),Rr=()=>vert(i+1,j,1),U=()=>vert(i,j+1,0),L=()=>vert(i,j,1),go=(p,q)=>next.set(p,q); // sisus vasemmalla
  if(n===1)go(B(),L());else if(n===2)go(Rr(),B());else if(n===3)go(Rr(),L());else if(n===4)go(U(),Rr());else if(n===5){go(B(),L());go(U(),Rr())}else if(n===6)go(U(),B());else if(n===7)go(U(),L());
  else if(n===8)go(L(),U());else if(n===9)go(B(),U());else if(n===10){go(Rr(),B());go(L(),U())}else if(n===11)go(Rr(),U());else if(n===12)go(L(),Rr());else if(n===13)go(B(),Rr());else go(L(),B());
 }
 const loops=[];while(next.size){let [s]=next.keys(),k=s;const l=[];while(next.has(k)){l.push(pos.get(k));const n=next.get(k);next.delete(k);k=n}if(l.length>8)loops.push(slim(l,step*.22))}
 return loops;
}
function slim(l,tol){ // karsi pisteet, jotka ovat melkein suoralla
 const keep=new Set([0,floor(l.length/2)]);const go=(a,b)=>{const A=l[a],B=l[b%l.length],dx=B[0]-A[0],dy=B[1]-A[1],n=hypot(dx,dy)||1;let w=0,k=-1;for(let i=a+1;i<b;i++){const d=abs((l[i][0]-A[0])*dy-(l[i][1]-A[1])*dx)/n;if(d>w){w=d;k=i}}if(w>tol){keep.add(k);go(a,k);go(k,b)}};
 go(0,floor(l.length/2));go(floor(l.length/2),l.length);return[...keep].sort((a,b)=>a-b).map(i=>l[i]);
}
const area=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2,within=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>p[1]!==l[j][1]>p[1]&&p[0]<(l[j][0]-l[i][0])*(p[1]-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c};
export function shapes(loops,least=.004){
 const big=[],holes=[];for(const l of loops){const a=area(l);if(abs(a)<least)continue;(a>0?big:holes).push(l)}
 return big.map(l=>{const s=new T.Shape(l.map(p=>new T.Vector2(...p)));for(const h of holes)if(within(h[0],l))s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))));return s});
}
const FACE=`varying vec3 p,n,vw;uniform float t,beat;uniform vec3 key;
float h1(float x){return fract(sin(x*91.7)*4373.5);}
float pine(vec2 q,float w){float i=floor(q.x/w),f=fract(q.x/w)-.5,H=.16+.30*h1(i+3.),y=q.y/H;if(y>1.)return 0.;float tier=fract(y*4.),r=.46*(1.-y)*(.62+.38*(1.-tier));return step(abs(f),r);}
void main(){float y=clamp((p.y+.15)/1.75,0.,1.);vec3 c=mix(vec3(.10,.78,.95),vec3(.42,.30,.98),smoothstep(.0,.26,y));c=mix(c,vec3(.86,.52,1.),smoothstep(.24,.50,y));c=mix(c,vec3(1.,.93,.72),smoothstep(.46,.72,y));c=mix(c,vec3(1.,.99,.90),smoothstep(.75,1.,y));
 float front=smoothstep(.80,.97,n.z);if(front>0.){float q=p.y+.02;c=mix(c,c*vec3(.30,.20,.62),front*max(pine(vec2(p.x+.3,q),.17),pine(vec2(p.x,q+.05),.23))*.85*smoothstep(.62,.30,y));}
 vec3 N=normalize(n);float l=.62+.55*max(0.,dot(N,normalize(vec3(-.35,.75,.55))));float edge=1.-front;c*=l;c+=edge*vec3(.55,.35,.85)*max(0.,N.y)*.7;c=mix(c,c*vec3(.55,.45,.80),edge*step(N.y,-.2)*.6);
 float shine=smoothstep(.10,.0,abs(fract((p.x*.32+p.y*.5)*.32-t*.11)-.5));c+=shine*front*.45;c+=beat*vec3(.10,.07,.16);
 gl_FragColor=vec4(c,1.);}`;
export function logo(fine=1){
 const g=new T.Group(),all=layout(),own=[],u={t:{value:0},beat:{value:0}},letters=[];
 const face=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 p,n,vw;attribute vec3 home;void main(){p=home;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FACE});own.push(face);
 const step=.028/fine;
 for(const l of all){const geom=new T.ExtrudeGeometry(shapes(trace(l.pts,0,step)),{depth:.20,bevelEnabled:true,bevelThickness:.10,bevelSize:.055,bevelOffset:-.055,bevelSegments:3,curveSegments:1});geom.setAttribute('home',geom.attributes.position.clone());geom.translate(-l.x,-l.y,0);
  const o=new T.Mesh(geom,face);o.position.set(l.x,l.y,.10);o.userData.home=o.position.clone();g.add(o);letters.push(o);own.push(geom)}
 // Yhteinen tausta: tumma pohja ja neonreuna
 const every=[...all.flatMap(l=>l.pts),...all.swoosh],i=all.at(-1),dot=l=>[l.x+.02,l.y+1.02],eyes=[[i.x-.26,i.y+1.0],[i.x+.28,i.y+1.04]],id=dot(all[5]);
 for(const e of eyes)every.push([e[0],e[1],.27]);every.push([id[0]+.12,id[1]+.02,.20]);
 const plate=(iso,z,depth,mat)=>{const geom=new T.ExtrudeGeometry(shapes(trace(every,iso,step*1.7),.05).map(s=>{s.holes=s.holes.filter(h=>abs(area(h.getPoints().map(p=>[p.x,p.y])))>.05);return s}),{depth,bevelEnabled:false,curveSegments:1}),o=new T.Mesh(geom,mat);o.position.z=z;g.add(o);own.push(geom,mat);return o};
 plate(.13,-.10,.22,new T.MeshBasicMaterial({color:0x0d0722}));
 const rimU={t:u.t,beat:u.beat},rim=new T.ShaderMaterial({uniforms:rimU,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float t,beat;void main(){float k=.5+.5*sin(p.x*.9+p.y*1.4-t*1.3);vec3 c=mix(vec3(.05,.95,.95),vec3(.95,.25,.85),k);gl_FragColor=vec4(c*(.80+.45*beat),1.);}'});plate(.185,-.16,.10,rim);
 // Alleviivaus omana kappaleenaan
 {const geom=new T.ExtrudeGeometry(shapes(trace(all.swoosh,0,step)),{depth:.10,bevelEnabled:true,bevelThickness:.05,bevelSize:.03,bevelOffset:-.03,bevelSegments:1});geom.setAttribute('home',geom.attributes.position.clone());const o=new T.Mesh(geom,face);o.position.z=.08;g.add(o);own.push(geom)}
 // i:n piste on pallo, ä:n pisteet katsovat ympärilleen
 const ball=new T.IcosahedronGeometry(1,4),white=new T.MeshLambertMaterial({color:0xfffbef,emissive:0x8a80a0}),ink=new T.MeshBasicMaterial({color:0x140a2a}),iris=new T.MeshBasicMaterial({color:0x8a4fff}),glint=new T.MeshBasicMaterial({color:0xffffff});own.push(ball,white,ink,iris,glint);
 const pip=new T.Mesh(ball,new T.MeshLambertMaterial({color:0xfff0c0,emissive:0x9a7a50}));own.push(pip.material);pip.scale.setScalar(.15);pip.position.set(id[0]+.12,id[1]+.02,.28);g.add(pip);
 const look=eyes.map(([x,y])=>{const e=new T.Group();e.position.set(x,y,.26);const a=new T.Mesh(ball,white);a.scale.setScalar(.225);const q=new T.Group();for(const [m,s,z] of[[iris,.125,.145],[ink,.075,.215]]){const o=new T.Mesh(ball,m);o.scale.set(s,s,s*.6);o.position.z=z;q.add(o)}const o=new T.Mesh(ball,glint);o.scale.setScalar(.026);o.position.set(.045,.055,.265);q.add(o);const lid=new T.Mesh(new T.SphereGeometry(.24,18,8,0,PI*2,0,PI/2),new T.MeshLambertMaterial({color:0xb884ff,emissive:0x3a2060}));own.push(lid.geometry,lid.material);e.add(a,q,lid);g.add(e);return{e,q,lid}});
 g.userData={half:all.half,top:2.35,low:-.80};
 return{root:g,half:all.half,letters,tick(t,beat,px=0,py=0,fx=true){u.t.value=t;u.beat.value=beat;
   letters.forEach((o,i)=>{const h=o.userData.home,k=fx?1:.25;o.position.set(h.x,h.y+k*(.035*sin(t*1.6-i*.55)+.05*beat*(i&1?1:.4)),h.z+k*.05*beat);o.rotation.set(k*.05*sin(t*.9+i),k*.10*sin(t*.8-i*.5),0)});
   pip.position.y=id[1]+.02+(fx?.10*abs(sin(t*2.6)):0);
   const shut=t%5.3<.13||t%5.3>.30&&t%5.3<.40&&floor(t/5.3)%3===0;for(const l of look){l.q.rotation.set(max(-.6,min(.6,-py*.7)),max(-.75,min(.75,px*.8)),0);l.lid.rotation.x=shut?1.35:-.30+.06*sin(t)}},
  dispose(){for(const o of own)o.dispose()}};
}
