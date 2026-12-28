
// Reititä vain tässä huoneessa. Pelin siMove säilyttää viimeisen sanan.
export function shopRoute(room,blocked,p,end){
 const [left,right,back,front]=room.b;
 const free=({x,y})=>x>=left&&x<=right&&y>=back&&y<=front&&!blocked(room,x,y);
 if(!free(end))return [];
 const points=[p,end];
 for(const [x,y,w,h] of room.blocks){
  for(const a of [x-16,x+w+16])for(const b of [y-10,Math.min(front,y+h+14)]){
   const corner={x:a,y:b};
   if(free(corner))points.push(corner);
  }
 }
 const cost=points.map(()=>Infinity),via=[],done=new Set();
 cost[0]=0;
 for(;;){
  let i=-1;
  for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
  if(i<0)return [];
  if(i===1){
   const path=[];
   while(i){path.unshift(points[i]);i=via[i]}
   return path;
  }
  done.add(i);
  const a=points[i];
  for(let j=1;j<points.length;j++){
   if(done.has(j))continue;
   const b=points[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(cost[j]<=cost[i]+d)continue;
   let clear=true;
   for(let s=1;s<d;s++)if(blocked(room,a.x+dx*s/d,a.y+dy*s/d)){clear=false;break}
   if(clear){cost[j]=cost[i]+d;via[j]=i}
  }
 }
}

// Ohjaus käyttää samoja välipisteitä ja lopuksi samaa toimintoa kuin pelin oma painallus.
export function shopWalk(room,blocked,p){
 let path=[],target;
 function advance(){
  target=path.shift();
  p.tx=target.x;p.ty=target.y;p.auto=target.fn?target:null;
 }
 return {
  start(end){
   path=shopRoute(room,blocked,p,end);
   if(!path.length)return false;
   advance();return true;
  },
  update(manual){
   if(manual||!target||p.tx!=null&&(p.tx!==target.x||p.ty!==target.y)){path=[];target=null;return}
   if(p.tx==null&&path.length){
    if(Math.hypot(p.x-target.x,p.y-target.y)<7)advance();
    else path=[];
   }
  },
  stop(){
   if(target&&p.tx===target.x&&p.ty===target.y){p.auto=null;p.tx=null}
   path=[];target=null;
  }
 };
}

// Sisätilat (huoneet: rooms.js). Kuunnellaan pelin omaa frame-tapahtumaa ja luetaan huonetta (SI) sen oman päivityksen jälkeen.
export function installShop({base,layer,dialog,button,prepare,restore,enabled,rooms,high=()=>true}){
 const has=id=>rooms.rooms.includes(id),plain=id=>SI_IN[id].n.replace(/^[^\p{L}]+/u,'');
 const panel=document.createElement('div'),menu=document.createElement('div');
 panel.id='trial-room';menu.id='trial-room-tools';panel.hidden=menu.hidden=true;
 dialog.before(panel,menu);
 addCss(`
 #trial-room{position:absolute;overflow:hidden;border-radius:14px}
 #stage #trial-room canvas{width:100%;height:100%;position:absolute;inset:0;transform:none;border:0}
 #trial-room button,#trial-room-tools button,#trial-room-tools select{font:600 13px system-ui;color:#fff4e0;background:#20164aeb;border:1px solid #a58cff80;border-radius:999px;cursor:pointer;padding:5px 11px}
 #trial-room button{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;box-shadow:0 2px 6px #0003}
 #trial-room button:hover,#trial-room button.near{background:#ffd98a;border-color:#fff4d0;color:#2a1640}
 #trial-room-tools{position:absolute;top:8px;left:8px}
 #trial-room-tools select{margin-left:5px;max-width:155px}
 body.mob #trial-room-tools{top:auto;bottom:32%;left:auto;right:calc(5px + var(--mbOik,0px))}
 body.mob #trial-room-tools select{max-width:110px}
 #trial-room button{display:flex;align-items:center;gap:6px;min-width:34px;min-height:34px;justify-content:center;padding:3px 7px}
 #trial-room button i{font-style:normal;font-size:17px;line-height:1}
 #trial-room button b{display:none;font-weight:600}
 #trial-room button:is(.near,:hover,:focus-visible){z-index:2}
 #trial-room button:is(.near,:hover,:focus-visible) b{display:inline}
 #trial-room.compact button{min-width:40px;min-height:40px}
 `);
 let active,room,walk,cv,failed=false,bugs=0,dirty=true;
 const pins=[],select=document.createElement('select');
 select.setAttribute('aria-label',LL('Kävele huoneessa','Walk in the room'));
 menu.append(select);
 const observer=new ResizeObserver(()=>{dirty=true});observer.observe(base);
 function choose(i){
  if(inside()&&!dlg&&walk)walk.start(siSpots()[i]);
 }
 select.onchange=()=>{
  const i=select.selectedIndex-1;
  select.selectedIndex=0;select.blur();
  if(i>=0)choose(i);
 };
 function point(e){
  if(!inside()||dlg||!room||e.target!==cv)return;
  const r=cv.getBoundingClientRect();
  const end=room.ground((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  if(!end)return;
  const i=siSpots().findIndex(h=>Math.hypot(end.x-h.x,end.y-h.y)<26);
  if(i>=0)choose(i);else walk.start(end);
 }
 // Peli kysyy tästä, voiko huoneen avata
 SI_KY.on=id=>enabled()&&!failed&&has(id);
 function inside(){return enabled()&&!!SI&&has(SI.id)&&window.SM3D.getCurrentScene()==='inside'}
 function finish(){
  panel.hidden=true;SI_KY.vis=false;
  if(cv){
   cv.removeEventListener('click',point);
   if(cv.parentNode===panel)layer.prepend(cv);
   cv.setAttribute('aria-label',LL('Käkikylä 3D','Käkikylä 3D'));
   cv=null;
   if(layer.hidden)base.removeAttribute('aria-hidden');
   restore();
  }
  walk?.stop();walk=null;room?.dispose();room=null;active=null;
  for(const pin of pins)pin.remove();
  pins.length=0;select.replaceChildren();
 }
 function open(){
  active=SI;dirty=true;
  const D=SI_IN[SI.id];room=rooms.roomView(SI.id,D,{npcs:SI.npcs,high:high(),rfx:()=>!!SETTINGS.reduceFx});walk=shopWalk(D,siBlk,SI.p);
  select.append(new Option(LL('Kävele…','Walk to…'),''));
  for(const [i,h] of siSpots().entries()){
   const pin=button(panel,'',()=>choose(i)),e=document.createElement('i'),n=document.createElement('b');e.textContent=h.e;n.textContent=h.n;pin.append(e,n);
   pin.setAttribute('aria-label',h.n);pin.title=h.n;
   pins.push(pin);select.append(new Option(h.e+' '+h.n,i));
  }
 }
 function update(dt){
  if(!inside()){
   menu.hidden=true;
   if(active)finish();
   return;
  }
  if(active&&(active!==SI||pins.length&&pins.length!==siSpots().length))finish();
  menu.hidden=!!dlg;
  if(!room)open();
  const renderer=prepare(dirty);
  if(!renderer)return;
  if(!cv){
   cv=renderer.domElement;panel.prepend(cv);
   cv.setAttribute('aria-label',LL('Sisätila: ','Interior: ')+plain(SI.id)+' 3D');
   cv.addEventListener('click',point);
  }
  if(dirty){
   const r=base.getBoundingClientRect(),s=base.parentElement.getBoundingClientRect();
   Object.assign(panel.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});
   room.resize(r.width,r.height);
   const compact=r.width<715;
   panel.classList.toggle('compact',compact);
   dirty=false;
  }
  panel.hidden=false;SI_KY.vis=true;base.setAttribute('aria-hidden','true');
  if(!dlg)walk.update(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>KEYS[k]));
  const near=siNear();
  siSpots().forEach((h,i)=>{
   const b=pins[i],me=near?.x===h.x&&near.y===h.y,[x,y]=room.project(h);
   b.hidden=!!dlg||x<-.05||x>1.05||y<-.05||y>1.05;b.style.left=x*100+'%';b.style.top=y*100+'%';
   b.classList.toggle('near',me);
  });
  window.MB_FX=room.project(SI.p)[0]*W; // K109: pystynäytöllä kuva seuraa pelaajaa (js/mobile.js)
  room.draw(renderer,SI.p,Math.min(dt,.05),SI,time);
 }
 on('frame',dt=>{
  if(failed)return;
  try{update(dt)}catch(error){
   failed=++bugs>2;menu.hidden=true;finish();
   console.warn('Sisätila 3D',error.message);
  }
 });
}
