const scene=$('scene'),world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,110);
let building=false,choice=null,undo=[],renderer;
try{
 renderer=new T.WebGLRenderer({canvas:scene,antialias:true,alpha:false,powerPreference:'high-performance'})
}catch(err){
 document.body.innerHTML='<div class="cream" style="max-width:420px;margin:12vh auto;padding:25px"><h2>Бістро потребує WebGL</h2><p>Увімкни апаратне прискорення в браузері й перезапусти його. Збереження не змінено.</p></div>';
 throw err
}
const clamp=T.MathUtils.clamp,cast=group(),scenery=group(world),moving=group(world),crowd=group(moving),sun=new T.DirectionalLight('#fff1d7',2.01),sky=new T.HemisphereLight('#fff9ef','#ffd6bd',1.72);
world.background=new T.Color('#c7deb0');world.add(sky,sun,sun.target);
sun.position.set(9,12,7);sun.target.position.set(4,0,3);
const shadowSize=Math.min(innerWidth,innerHeight)<600?1024:1536;
sun.castShadow=true;sun.shadow.mapSize.set(shadowSize,shadowSize);
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});
sun.shadow.normalBias=.013;sun.shadow.bias=-.00018;sun.shadow.camera.updateProjectionMatrix();
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const fill=new T.DirectionalLight('#c8efff',.75);fill.position.set(-6,5,-6);world.add(fill);
let groves=[],idleStaff=[],district,garlands,hall,back,left,decor,grid,preview,baseKey,decorKey,hoverCell;
let yaw=.635,elev=.61,zoom=1,offsetX=0,offsetZ=0,scale3=1,W=0,H=0,dirtyFrame=true,focus=null;
let planView=null,viewVersion=0,hallVersion=0,viewPivotX=0,viewPivotY=0;
const gesture={spin:0,tilt:0,panX:0,panY:0,scale:1,x:0,y:0};
let glide=null,previousView=null;
function setOverview(view){
 previousView=view;
 const b=$('zoom').querySelector('[data-act=overhead]');
 b.setAttribute('aria-pressed',String(!!view));
 b.title=view?'Повернути ракурс (T)':'Огляд згори (T)';b.setAttribute('aria-label',b.title)
}
function toggleOverview(){
 stopCamera();
 const restore=previousView;
 setOverview(restore?null:{yaw,elev,zoom,offsetX,offsetZ});
 const target=restore||{yaw:0,elev:1.18,zoom:1,offsetX:0,offsetZ:0};
 const angle=target.yaw-yaw;
 glide={...target,yaw:yaw+Math.atan2(Math.sin(angle),Math.cos(angle)),overview:true};
 dirtyFrame=true
}
function stopCamera(){
 focus=glide=null;
 gesture.spin=gesture.tilt=gesture.panX=gesture.panY=0;gesture.scale=1
}
let resolution=1,slowFrames=0,fastFrames=0,resizePending=false,resumeRendering=true;
const compact=()=>W<720&&W<H,sideStudio=()=>building&&W>=880&&H>555,rail=()=>sideStudio()?366:s.run&&!building&&!compact()&&W>=720?(W<=940?176:202):0;
function updateCamera(){
 viewVersion++;
 const w=width(),h=depth(),sn=Math.sin(yaw),cs=Math.cos(yaw),se=Math.sin(elev),ce=Math.cos(elev);
 const landscapeEdit=building&&W>H&&H<=555;
 const top=building?(sideStudio()?64:landscapeEdit?10:62):compact()?(s.run?212:155):H<540?48:78,bottom=building?(sideStudio()?38:H-$('builder').offsetTop+(landscapeEdit?8:68)):compact()?189:H<540?63:103;
 let high=0,low=0;
 for(const x of [-w/2,w/2])for(const z of [-h/2,h/2]){
  const y=-se*(sn*x+cs*z);
  low=Math.min(low,y);
  high=Math.max(high,y+ce*((cs>=0&&z<0)||(sn>=0&&x<0)?2.16:1.05))
 }
 const gutter=sideStudio()?72:landscapeEdit?168:0;
 scale3=Math.max(building?8:14,Math.min((W-rail()-gutter)/(Math.abs(cs)*w+Math.abs(sn)*h+.56),(H-top-bottom)/(high-low+.34)))*zoom;
 viewPivotX=(W+rail()-(sideStudio()?gutter:0))*.5;viewPivotY=(H+top-bottom)*.5;
 const center=v3(w/2+offsetX,0,h/2+offsetZ);
 camera.position.copy(center).addScaledVector(v3(sn*ce,se,cs*ce),32);
 camera.lookAt(center);
 const ox=-(rail()-(sideStudio()?gutter:0))*.5/scale3,oy=(top-bottom)*.5/scale3+(high+low)*.5;
 Object.assign(camera,{left:ox-W/2/scale3,right:ox+W/2/scale3,bottom:oy-H/2/scale3,top:oy+H/2/scale3});
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const showBack=!planView&&cs>-.035,showLeft=!planView&&sn>-.035;
 if(back){
  if(back.visible!==showBack||left.visible!==showLeft)renderer.shadowMap.needsUpdate=true;
  back.visible=showBack;left.visible=showLeft;groves[0].visible=showBack;groves[1].visible=showLeft
 }
 dirtyFrame=true
}
function resize3(){
 if(building)resetGestures();
 W=scene.clientWidth;H=scene.clientHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2250000/(W*H)))*resolution);
 renderer.setSize(W,H,false);updateCamera()
}
window.addEventListener('resize',()=>{resizePending=true});resize3();
function syncViewButton(){
 const b=$('studioView').querySelector('[data-act=plan]');
 b.setAttribute('aria-pressed',!!planView);
 b.querySelector('span').textContent=planView?'У 3D':'Згори'
}
function togglePlan(){
 clearPreview();stopCamera();
 if(planView){
  ({yaw,elev,zoom,offsetX,offsetZ}=planView);planView=null
 }else{
  planView={yaw,elev,zoom,offsetX,offsetZ};
  yaw=0;elev=PI/2-.0001;offsetX=offsetZ=0;zoom=1;
 }
 syncViewButton();updateCamera()
}
function fitCam(reset){
 if(building)clearPreview();
 stopCamera();if(previousView)setOverview(null);
 offsetX=offsetZ=0;zoom=1;
 if(reset){planView=null;syncViewButton();yaw=.635;elev=.61;$('bubble').hidden=true}
 updateCamera()
}
// Для ортографічної камери точку під курсором можна втримати точно,
// без повторної проєкції сцени чи двох перетинів променя з підлогою.
function zoomBy(f,x=viewPivotX,y=viewPivotY,dx=0,dy=0){
 if(building)clearPreview();
 focus=null;
 const next=clamp(zoom*f,.73,5.2),ratio=zoom/next;
 if(next===zoom&&!dx&&!dy)return;
 zoom=next;
 pan((x-viewPivotX)*(ratio-1)+dx*ratio,(y-viewPivotY)*(ratio-1)+dy*ratio)
}
function pan(dx,dy){
 const sn=Math.sin(yaw),cs=Math.cos(yaw),v=dy/Math.sin(elev);
 offsetX=clamp(offsetX-(cs*dx+sn*v)/scale3,-width()*.55,width()*.55);
 offsetZ=clamp(offsetZ+(sn*dx-cs*v)/scale3,-depth()*.55,depth()*.55);
 updateCamera()
}
function rotateView(x,y){
 if(previousView)setOverview(null);
 if(planView){planView=null;elev=1.14;syncViewButton()}
 if(building)clearPreview();
 focus=null;yaw+=x;elev=clamp(elev+y,.325,1.39);updateCamera()
}
// Колесо, клавіші й кнопки задають ціль. Жест пальцями або перетягування
// безпосередньо керують камерою, без інерції після відпускання.
function steerCamera(f=1,spin=0,tilt=0,x=viewPivotX,y=viewPivotY){
 focus=null;
 if(glide?.overview)glide=null;
 if(reducedMotion.matches||building){
  if(f!==1)zoomBy(f,x,y);
  if(spin||tilt)rotateView(spin,tilt);
  return
 }
 const goal=glide??={zoom,yaw,elev};
 goal.zoom=clamp(goal.zoom*f,.73,5.2);
 goal.yaw+=spin;goal.elev=clamp(goal.elev+tilt,.325,1.39);
 if(f!==1){goal.x=x;goal.y=y}
 dirtyFrame=true
}
function applyGesture(){
 const g=gesture;
 if(g.spin||g.tilt)rotateView(g.spin,g.tilt);
 if(g.scale!==1||g.panX||g.panY)zoomBy(g.scale,g.x,g.y,g.panX,g.panY);
 g.spin=g.tilt=g.panX=g.panY=0;g.scale=1
}
function advanceCamera(dt){
 applyGesture();
 if(!glide)return;
 const step=1-Math.exp(-dt*22);
 if(glide.overview){
  const done=reducedMotion.matches||dt>.11||Math.abs(glide.yaw-yaw)+Math.abs(glide.elev-elev)+Math.abs(glide.zoom-zoom)+Math.abs(glide.offsetX-offsetX)+Math.abs(glide.offsetZ-offsetZ)<.003;
  const k=done?1:step;
  yaw+=(glide.yaw-yaw)*k;elev+=(glide.elev-elev)*k;zoom+=(glide.zoom-zoom)*k;
  offsetX+=(glide.offsetX-offsetX)*k;offsetZ+=(glide.offsetZ-offsetZ)*k;
  if(done)glide=null;
  updateCamera();return
 }
 const dz=glide.zoom/zoom,dx=glide.yaw-yaw,dy=glide.elev-elev;
 const last=Math.abs(1-dz)+Math.abs(dx)+Math.abs(dy)<.003||dt>.11;
 if(dx||dy)rotateView(dx*(last?1:step),dy*(last?1:step));
 if(dz!==1)zoomBy(last?dz:dz**step,glide.x,glide.y);
 if(last)glide=null
}
function focusTable(id){
 const p=s.pieces.find(a=>a.id===id);if(!p)return;
 stopCamera();focus={x:p.x+.5-width()/2,z:p.y+.5-depth()/2,zoom:compact()?2.8:1.92};
 inspect(p)
}
function rebuildDecor(){
 const stamp=JSON.stringify([s.pieces,s.theme,s.design.fabric,s.design.cabinets]);
 if(stamp===decorKey)return;
 decor??=group(scenery);
 const old=new Map(decor.children.map(m=>[m.userData.piece,m]));
 // Переміщення не потребує повторної побудови геометрії решти залу.
 for(const p of s.pieces){
  const key=[p.type,p.style||0,s.theme,s.design.fabric,s.design.cabinets].join(':');
  let model=old.get(p.id);
  if(model?.userData.key!==key){
   if(model)release(model);
   model=furniture3(p,decor);
   Object.assign(model.userData,{piece:p.id,key})
  }
  old.delete(p.id);
  model.position.set(p.x+.5,0,p.y+.5);
  model.rotation.y=p.r*PI/2;
  model.visible=true
 }
 for(const removed of old.values())release(removed);
 decor.updateMatrixWorld(true);decorKey=stamp;
 renderer.shadowMap.needsUpdate=true
}
let worldPending=false,menuDisplayDirty=false;
function drawWorld(){
 if(panel.open){worldPending=true;return}
 worldPending=false;menuDisplayDirty=false;hallVersion++;
 if(!s.run)for(const {a} of floats.splice(0))a.remove();
 const outside=[s.expand,season(),s.campaign].join();
 if(district?.userData.stamp!==outside){
  if(district)release(district);
  district=group(scenery);district.userData.stamp=outside;
  const garden=group(district);groves=[group(district),group(district)];
  outdoors3(garden,groves);seasonalGarden(garden);groves.forEach(a=>bake(a));bake(garden);
  renderer.shadowMap.needsUpdate=true
 }
 // Щоденні прикраси змінюються незалежно від геометрії залу та вулиці.
 const event=[s.expand,level()<4?0:eventId()].join();
 if(garlands?.userData.stamp!==event){
  if(garlands)release(garlands);
  garlands=group(scenery);garlands.userData.stamp=event;festival(garlands);bake(garlands);
  renderer.shadowMap.needsUpdate=true
 }
 const stamp=JSON.stringify([s.expand,level()>=10,level()>=18,s.trophy,s.name,s.gear,s.theme,s.design,s.upgrades]);
 if(baseKey!==stamp){
  if(hall){release(back);release(left);release(hall)}
  pendantLights[0].position.set(width()*.5,1.45,.928);pendantLights[1].position.set(1,1.4,depth()*.5);
  baseKey=stamp;hall=group(scenery);ground(hall);kitchen3(hall);bake(hall);
  back=wall3(group(scenery),width(),false);const length=Math.min(terraceRow(),depth());
  left=wall3(group(scenery,0,0,length,PI/2),length,true);
  renderer.shadowMap.needsUpdate=true
 }
 refreshMenuDisplay();drawGrid();updateCamera()
}
const tiles=new Map();
// Спільні матеріали належать редактору, а не окремій сітці.
// Знак «+» лишається помітним і на строкатій плитці, і на дереві.
const tileMap=texture(128,128,c=>{
 c.fillStyle='#43d99265';c.fillRect(0,0,128,128);
 c.strokeStyle='#156c4ba8';c.lineWidth=3;c.strokeRect(2,2,124,124);
 c.beginPath();c.arc(64,64,18,0,TAU);
 c.fillStyle='#176447';c.fill();c.strokeStyle='#fffcdf';c.stroke();
 c.lineCap='round';c.lineWidth=4;c.beginPath();
 c.moveTo(55,64);c.lineTo(73,64);c.moveTo(64,55);c.lineTo(64,73);c.stroke()
});
const tileMaterial=(color,opacity,map=null)=>new T.MeshBasicMaterial({color,opacity,map,transparent:true,depthWrite:false});
const tileStyles={
 free:tileMaterial('#ffffff',1,tileMap),blocked:tileMaterial('#ff6849',.17),
 occupied:tileMaterial('#ff6849',.04),valid:tileMaterial('#61fda2',.66),invalid:tileMaterial('#ff6849',.66)
};
function placementMark(parent,item,color){
 const map=texture(192,192,c=>{
  c.lineJoin=c.lineCap='round';
  c.translate(96,96);
  for(let i=0;i<4;i++){
   c.beginPath();c.moveTo(-49,-85);c.lineTo(-85,-85);c.lineTo(-85,-49);
   c.lineWidth=14;c.strokeStyle='#254635bb';c.stroke();
   c.lineWidth=8;c.strokeStyle=color;c.stroke();
   c.rotate(PI/2)
  }
  c.beginPath();c.moveTo(-20,69);c.lineTo(20,69);c.lineTo(0,90);c.closePath();
  c.strokeStyle='#254635';c.lineWidth=5;c.stroke();c.fillStyle=color;c.fill()
 });
 const mark=group(parent,item.x+.5,.026,item.y+.5,item.r*PI/2);
 const m=decal(mark,0,0,0,1.05,1.05,map,true);
 m.material.depthTest=false;m.renderOrder=5;return mark
}
function drawGrid(){
 clearPreview();
 if(grid)release(grid);
 grid=group(world);tiles.clear();preview=null;
 rebuildDecor();
 idleStaff=s.staff.map((w,i)=>({...w,...kitchenSeat(i),action:'idle',path:[]}));
 idleStaff.push({...owner(),x:4,y:1,action:'idle',path:[]});
 if(!building||!choice)return;
 const original=s.pieces.find(p=>p.id===choice.id);
 if(original)placementMark(grid,original,'#ffcf4a');
 for(let x=0;x<width();x++)for(let y=2;y<depth();y++){
  const why=placement({...choice,x,y}),ok=!why;
  const normal=ok?tileStyles.free:why==='Місце вже зайняте'?tileStyles.occupied:tileStyles.blocked;
  const a=new T.Mesh(planeGeo,normal);grid.add(a);
  a.position.set(x+.5,.018,y+.5);a.rotation.x=-PI/2;a.scale.set(.917,.917,1);
  tiles.set(x+','+y,{a,ok,why,normal,x,y})
 }
 // Примірка має свою геометрію. Куплені речі завжди залишаються на місці до підтвердження.
 preview=group(grid);preview.visible=false;
 const ghost=furniture3({...choice,x:0,y:0},preview);
 ghost.position.set(0,.012,0);
 ghost.traverse(a=>{
  a.castShadow=false;
  if(a.userData.baked){
   a.material=a.material.clone();a.material.transparent=true;a.material.opacity=.8;
   a.userData.unique=true
  }
 });
 placementMark(preview,{x:-.5,y:-.5,r:choice.r},'#e9fff0')
}
function clearPreview(){
 if(hoverCell)hoverCell.a.material=hoverCell.normal;
 hoverCell=null;
 if(preview)preview.visible=false;
 $('placeHint').hidden=true;
 dirtyFrame=true
}
function hover(pos){
 const cell=pos&&tiles.get(pos.x+','+pos.y);
 if(!cell)return clearPreview();
 if(cell===hoverCell)return;
 clearPreview();
 hoverCell=cell;cell.a.material=cell.ok?tileStyles.valid:tileStyles.invalid;
 if(!preview)return;
 preview.visible=cell.ok&&!(choice.id&&at(choice,pos));
 if(preview.visible)preview.position.set(pos.x+.5,0,pos.y+.5);
 if(!cell.ok){
  $('placeHint').textContent=cell.why;$('placeHint').hidden=false
 }
 dirtyFrame=true
}
const ray=new T.Raycaster(),floorPlane=new T.Plane(v3(0,1,0),0);
function floorPoint(x,y){
 ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),camera);
 return ray.ray.intersectPlane(floorPlane,v3())
}
function floorCell(x,y){
 const p=floorPoint(x,y);
 return {x:Math.floor(p.x),y:Math.floor(p.z)}
}
function tap(x,y){
 const pos=floorCell(x,y);
 if(building&&choice)return put(pos);
 const p=furnitureAt(pos);
 if(p&&!isMat(p)){
  if(building)return selectExisting(p);
  if(manual(s.run)&&capacity(p)){
   const task=s.run.parties.find(a=>a.table===p.id);
   if(orderVisible(task)&&commands[task.phase])return ticketAction(task.id)
  }
  return inspect(p)
 }
 if(p&&building)return selectExisting(p);
 if(!building&&s.run){
  if(pos.y<=1&&kitchenTap(pos))return;
  moveOwner(pos)
 }else if(p)return inspect(p);
 $('bubble').hidden=true
}
function furnitureAt(pos){
 const here=s.pieces.filter(p=>at(p,pos));
 if(building&&section==='rugs'&&here.some(isMat))return here.find(isMat);
 let obj=ray.intersectObject(decor,true).find(a=>!a.object.material.map)?.object;
 while(obj&&!obj.userData.piece)obj=obj.parent;
 const hit=s.pieces.find(p=>p.id===obj?.userData.piece);
 return (hit&&!isMat(hit)&&hit)||here.find(p=>!isMat(p))||hit||here[0]
}
let grabbed=null;
const pointers=new Map();
let drag=false;
function resetGestures(){
 stopCamera();pointers.clear();drag=false;grabbed=null;endCardDrag();clearPreview()
}
function overHall(x,y){
 return document.elementFromPoint(x,y)===scene
}
function dragCell(x,y){
 return overHall(x,y)?floorCell(x+grabbed.dx,y+grabbed.dy):null
}
scene.oncontextmenu=e=>e.preventDefault();
scene.onwheel=e=>{
 e.preventDefault();
 const unit=e.deltaMode===1?16:e.deltaMode===2?H:1;
 steerCamera(Math.exp(-clamp(e.deltaY*unit,-140,140)*.00165),0,0,e.clientX,e.clientY)
};
scene.onpointerdown=e=>{
 scene.setPointerCapture(e.pointerId);
 applyGesture();glide=focus=null;drag=pointers.size>0;grabbed=null;
 if(building&&!drag&&e.button===0&&!e.shiftKey){
  const cell=floorCell(e.clientX,e.clientY);
  const item=choice||furnitureAt(cell);
  if(item){
   // Точка захоплення може бути високо над клітинкою, наприклад на верхівці пальми.
   const anchor=item.id&&(!choice||furnitureAt(cell)?.id===item.id);
   const [x,y]=anchor?screenAt(item.x+.5,0,item.y+.5):[e.clientX,e.clientY];
   grabbed={item,dx:x-e.clientX,dy:y-e.clientY}
  }
 }
 if(drag||!grabbed)clearPreview();
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,pan:e.button!==0||e.shiftKey})
};
scene.onpointermove=e=>{
 const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
 if(!p){
  if(!pointers.size&&building&&choice&&e.pointerType!=='touch'&&!e.buttons)hover(floorCell(x,y));
  return
 }
 if(!drag&&Math.hypot(x-p.ox,y-p.oy)<(e.pointerType==='touch'?8:5))return;
 drag=true;focus=null;
 const b=[...pointers.values()].find(a=>a!==p);
 if(grabbed&&!b){
  if(!choice)selectExisting(grabbed.item);
  hover(dragCell(x,y))
 }else if(b){
  const l=Math.hypot(p.x-b.x,p.y-b.y);
  if(l>8){
   gesture.x=(p.x+b.x)/2-gesture.panX;gesture.y=(p.y+b.y)/2-gesture.panY;
   gesture.scale*=Math.max(8,Math.hypot(x-b.x,y-b.y))/l
  }
  gesture.panX+=(x-p.x)/2;gesture.panY+=(y-p.y)/2
 }else if(p.pan||planView){
  gesture.panX+=x-p.x;gesture.panY+=y-p.y
 }else{
  gesture.spin+=(p.x-x)*.008;gesture.tilt+=(y-p.y)*.005
 }
 if(!grabbed)dirtyFrame=true;
 p.x=x;p.y=y
};
scene.onpointerleave=()=>{if(building)clearPreview()};
scene.onpointerup=e=>{
 const p=pointers.get(e.pointerId);
 if(!p)return;
 applyGesture();pointers.delete(e.pointerId);
 if(drag&&grabbed&&building&&choice){
  const pos=dragCell(e.clientX,e.clientY);
  if(pos)put(pos);else clearPreview()
 }else if(!drag&&!p.pan&&e.button===0&&overHall(e.clientX,e.clientY))tap(e.clientX,e.clientY);
 grabbed=null
};
scene.onlostpointercapture=scene.onpointercancel=e=>{
 if(!pointers.delete(e.pointerId))return;
 drag=true;grabbed=null;clearPreview()
};
window.addEventListener('blur',resetGestures);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetGestures()});
const screenAt=(x,y,z)=>{
 const a=v3(x,y,z).project(camera);
 return [(1+a.x)*W*.5,(1-a.y)*H*.5]
};
const floats=[];
function floatAt(p,label,kind){
 if(panel.open||document.hidden)return;
 const a=document.createElement('b');a.textContent=label;a.className=kind||'';
 $('effects').append(a);floats.push({a,p,start:performance.now()})
}
const puff=texture(64,64,c=>{
 const grad=c.createRadialGradient(32,32,0,32,32,30);
 grad.addColorStop(0,'#fffdf6');grad.addColorStop(1,'#fffdf600');c.fillStyle=grad;c.fillRect(0,0,64,64)
});
const steam=Array.from({length:8},()=>{
 const a=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));moving.add(a);return a
});
const pendantLights=[new T.PointLight('#ffb945',0,3),new T.PointLight('#ffbd65',0,3)];
world.add(...pendantLights);
// Не накопичуємо важкі кадри в черзі GPU, щоб інтерфейс міг реагувати одразу.
const gl=renderer.getContext();
let lastRender=0,frameFence=null;
function frameReady(){
 if(!frameFence)return true;
 if(gl.clientWaitSync(frameFence,0,0)===gl.TIMEOUT_EXPIRED)return false;
 gl.deleteSync(frameFence);frameFence=null;
 return true
}
function animateWorld(now){
 const elapsed=now-lastRender;
 if(!resizePending&&!dirtyFrame&&elapsed<(s.run||focus||glide?12:63))return;
 if(!frameReady())return;
 tuneMotion(elapsed);
 if(resizePending){resize3();resizePending=false;resumeRendering=true}
 // Довгий перегляд меню або перемикання вкладок не мають знижувати якість зображення.
 if(!resumeRendering&&!building&&resolution>.75&&elapsed>(s.run?39:115)){
  slowFrames+=elapsed>150?4:elapsed>75?2:1;
  if(slowFrames>=16){resolution=Math.max(.75,resolution-.125);slowFrames=0;resize3()}
 }else slowFrames=Math.max(0,slowFrames-1);
 // Якщо навантаження спало, повертаємо деталізацію без частих змін розміру.
 if(s.run&&resolution<1&&elapsed<21&&!resumeRendering){
  if(++fastFrames>=180){resolution=Math.min(1,resolution+.125);fastFrames=0;resize3()}
 }else fastFrames=0;
 resumeRendering=false;
 lastRender=now;const dt=Math.min(.33,elapsed/1000);
 advanceCamera(dt);
 if(focus){
  const f=1-Math.exp(-dt*9);
  offsetX+=(focus.x-offsetX)*f;offsetZ+=(focus.z-offsetZ)*f;zoom+=(focus.zoom-zoom)*f;
  if(Math.abs(offsetX-focus.x)+Math.abs(offsetZ-focus.z)+Math.abs(zoom-focus.zoom)<.002)focus=null;
  updateCamera()
 }
 syncActors();animatePeople(now*.001,dt);
 const driver=getOwner(s.run);
 if(manual(s.run)&&zoom>1.18&&!pointers.size&&!glide&&!focus&&driver&&(driver.action==='walk'||driver.path.length)){
  const [x,y]=screenAt(driver.x+.5,.5,driver.y+.5);
  const dx=x-clamp(x,rail()+W*.18,W*.82),dy=y-clamp(y,H*.34,H*.66);
  if(dx||dy){focus=null;pan(-dx*.24,-dy*.24)}
 }
 animateStreet(now);drawCrowd();
 const dusk=s.run?clamp((s.run.t-35)/28,0,1):0;
 const morning=s.run?Math.max(0,1-s.run.t/16):.24;
 sun.intensity=2.01-dusk*.94-morning*.24;
 fill.intensity=.75+dusk*.24;
 sun.color.setRGB(1,.878-dusk*.29-morning*.12,.697-dusk*.35-morning*.13);sky.intensity=1.72-dusk*.41;
 const cooking=s.run?.workers.some(a=>a.action==='cook'&&!a.path.length&&a.x===stations().stove);
 for(let i=0;i<steam.length;i++){
  const t=(now*.0008+i*.253)%1,a=steam[i];
  a.position.set(2.5+(i%2?.21:-.21)+Math.sin(t*6+i)*.044,.835+t*.61,.555);
  a.visible=s.gear.includes('stove');
  a.scale.setScalar(.066+t*.184);a.material.opacity=(cooking?.75:.235)*Math.sin(PI*t)
 }
 for(const light of pendantLights)light.intensity=dusk*1.34;
 renderBistro(dusk,morning);dirtyFrame=false;
 if(gl.fenceSync)frameFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 revealOrders();projectGuide();const labels=projectTickets();
 for(let i=floats.length-1;i>=0;i--){
  const {a,p,start}=floats[i],t=(now-start)/1520;
  if(t>1){a.remove();floats.splice(i,1);continue}
  let [x,y]=screenAt(p.x+.5,1.42,p.y+.5);
  x=clamp(x,rail()+52,W-52);y-=t*63;
  for(let k=0;k<labels.length;k++){
   const [sx,sy]=labels[k];
   if(Math.abs(x-sx)<95&&Math.abs(y-sy)<41){y=sy-41;k=-1}
  }
  labels.push([x,y]);
  a.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';a.style.opacity=Math.min(1,(1-t)*3)
 }
}
scene.addEventListener('webglcontextrestored',()=>{frameFence=null;discardBackdrop();discardTurn();renderer.shadowMap.needsUpdate=true;dirtyFrame=true});
