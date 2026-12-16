const held=new Set(),stick=$('stick'),lever=stick.firstElementChild;
let stickId=null,stickX=0,stickY=0;
function clearControl(){
 held.clear();stickId=null;stickX=stickY=drive.x=drive.z=0;lever.style.transform=''
}
function readDrive(){
 if(!manual(s.run)||panel.open){clearControl();return}
 const pressed=(a,b)=>Number(held.has(a)||held.has(b));
 const x=stickX+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
 const z=stickY+pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
 drive.x=Math.cos(yaw)*x+Math.sin(yaw)*z;
 drive.z=-Math.sin(yaw)*x+Math.cos(yaw)*z
}
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
document.addEventListener('keydown',e=>{
 if(!manual(s.run)||panel.open||welcome.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(movement.includes(e.code)){
  e.preventDefault();e.stopImmediatePropagation();held.add(e.code);$('bubble').hidden=true;readDrive()
 }else if(e.code==='KeyE'||e.code==='Space'&&e.target===document.body){
  e.preventDefault();if(e.repeat)return;
  const w=getOwner(s.run),p=suggest(s.run);
  if(w.action==='cook')boostCooking();
  else if(!w.job&&p)orderOwner(p.id)
 }
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',clearControl);
document.addEventListener('visibilitychange',clearControl);
function joystick(e){
 const q=stick.getBoundingClientRect(),dx=e.clientX-q.x-q.width/2,dy=e.clientY-q.y-q.height/2;
 const l=Math.hypot(dx,dy),k=Math.max(26,l);
 stickX=l<5?0:dx/k;stickY=l<5?0:dy/k;
 lever.style.transform='translate('+stickX*24+'px,'+stickY*24+'px)'
}
stick.onpointerdown=e=>{
 if(stickId!==null)return;
 stickId=e.pointerId;stick.setPointerCapture(stickId);joystick(e)
};
stick.onpointermove=e=>{if(stickId===e.pointerId)joystick(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(stickId===e.pointerId)clearControl()};

function suggest(d){
 const p=suggestTask(d);
 return p?.table&&!orderVisible(p)?null:p
}
function suggestTask(d){
 const w=getOwner(d);
 if(!w)return null;
 if(w.job)return d.parties.find(a=>a.id===w.job);
 const first=nextTask(d);
 if(!manual(d)||w.tray||!first)return first;
 // Вибір поблизу персонажа має перевагу, коли він сам підійшов до столу.
 if(!w.direct)return first;
 let best=first,limit=.81;
 for(const p of d.parties){
  if(!commands[p.phase])continue;
  const t=targetFor(p);
  const distance=Math.hypot(t.x-w.x,t.y-w.y)-(['order','ready'].includes(p.phase)?0:.55);
  if(distance<limit){best=p;limit=distance}
 }
 return best
}
function ticketAction(id){
 const d=s.run,w=getOwner(d),p=d?.parties.find(a=>a.id===id);
 if(!p||p.table&&!orderVisible(p))return;
 $('bubble').hidden=true;
 if(manual(d)&&!w.job&&commands[p.phase])return orderOwner(id);
 if(manual(d)&&p.phase==='cook'&&w.job===id&&!w.path.length&&!p.boosted)return boostCooking();
 if(p.table)focusTable(p.table)
}
function kitchenTap(pos){
 const d=s.run,w=getOwner(d),p=suggest(d);
 if(!manual(d)||!p)return false;
 if(w.action==='cook'&&!w.path.length){boostCooking();return true}
 if(w.job||w.tray)return false;
 const target=d.parties.find(a=>(a.takeaway||orderVisible(a))&&['ready','order'].includes(a.phase)&&stationFor(a).x===pos.x);
 if(target){orderOwner(target.id);return true}
 if(['ready','order'].includes(p.phase)&&pos.y<=0){orderOwner(p.id);return true}
 return false
}
function serviceHint(p){
 if(p.takeaway)return 'Із собою';
 return 'Стіл №'+tableNumber(p.table)
}
function serviceStep(p){
 return ({ask:1,take:1,order:2,cook:2,ready:3,pickup:3,tray:3,serve:3,dirty:4,clear:4})[p?.phase]||0
}
function projectGuide(){
 const d=s.run,w=getOwner(d),p=manual(d)&&suggest(d),node=$('waypoint');
 const kitchen=p&&['order','cook','ready','pickup'].includes(p.phase);
 const hideGuide=!kitchen;
 if(node.hidden!==hideGuide)node.hidden=hideGuide;
 if(kitchen){
  const pos=stationFor(p),r=recipes[p.dish];
  let [x,y]=screenAt(pos.x+.5,r.gear==='cold'?1.93:1.33,.55);
  const label=p.phase==='order'?gear[r.gear][0]:p.phase==='ready'?'Забрати':p.phase==='pickup'?'Видача':w.job===p.id&&!p.boosted&&!w.path.length?boostName(r):'На кухні';
  if(node.dataset.label!==label){node.dataset.label=label;node.innerHTML=glyph(r.gear)+' '+label}
  if(node.dataset.act!=='ticket:'+p.id)node.dataset.act='ticket:'+p.id;
  const topY=compact()?($('offer').hidden?210:239):H<540?55:84;
  node.style.transform='translate('+clamp(x,75+rail(),W-85)+'px,'+clamp(y,topY,H-160)+'px) translate(-50%,0)'
 }
 const marker=$('marker');
 const hide=!manual(d)||!w?.path.length;
 if(marker.hidden!==hide)marker.hidden=hide;
 if(!marker.hidden){
  const dest=w.path.at(-1);
  const [x,y]=screenAt(dest.x+.5,.04,dest.y+.5);
  marker.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
 }
}
function boostName(r){
 return ({board:'Нарізати',coffee:'Збити',oven:'Вийняти',grill:'Перевернути',cold:'Змішати',stove:'Помішати'})[r.gear]
}
