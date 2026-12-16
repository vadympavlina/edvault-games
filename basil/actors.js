// У портреті та на вулиці об’єднуємо частини моделі, в залі повторно використовуємо геометрію.
const people=new Map(),meals=new Map();
function character(parent,id,role,suit){
 const finish=parent===cast?()=>{}:part=>bake(part,false);
 const outfit=suit&&textiles[suit[0]],avatar=role==='owner'?s.avatar||{}:{};
 const root=group(parent),body=group(root),torso=group(body),head=group(body,0,.815,0);
 const player=role==='owner',chef=role==='cook',wait=role==='wait',skin=skinColors[avatar.skin??id%6],
 hair=hairColors[avatar.hair??id%7],
 shirt=outfit?outfit[1]:player?'#ffba39':role?chef?white:wait?'#fff1d6':'#80b8c3':['#f3a623','#4474c0','#eb6343','#9365bb','#149981','#f57895','#588fbb'][id%7],
 pants=role?'#24333b':['#205274','#704534','#37405c'][id%3],apron=avatar.apron!=null?apronColors[avatar.apron]:outfit?outfit[2]:player?'#1c5148':chef?white:wait?mint:'#305374';
 const arms=[],legs=[],knees=[],elbows=[];
 let spoon,fork,cloth,tray,book;
 const live=parent===cast;
 if(live&&!role)body.scale.y=.964+(id%5)*.018;
 if(live&&!role){
  book=group(body,0,.599,.247);
  for(const q of [-1,1]){
   const page=group(book,0,0,0,-q*.38);
   box(page,q*.065,0,0,.13,.157,.012,'#285947');
   box(page,q*.064,0,-.008,.113,.141,.006,cream);
   for(let i=0;i<3;i++)box(page,q*.063,.036-i*.034,-.013,.078,.008,.004,oak);
   box(page,q*.064,0,.008,.075,.084,.006,'#eab450')
  }
  book.rotation.x=-.35;book.visible=false
 }
 const eyes=group(head,0,-.021,0);
 if(player){
  ring(root,0,.021,0,.339,.016,'#ffc83a');
  ring(root,0,.022,0,.304,.008,'#fff1ae');
  box(torso,0,.517,-.127,.077,.164,.015,apron,.007);
 }
 shadow(root,0,0,.71,.53);
 cylinder(torso,0,.481,0,.131,.291,shirt,1.16);
 ball(torso,0,.349,0,.146,.068,.131,pants);
 cylinder(torso,0,.621,0,.107,.048,outfit?outfit[3]:role?red:cream);
 if(role){
  cylinder(torso,0,.402,0,.15,.165,apron,1.08);
  box(torso,0,.533,.133,.167,.15,.019,apron,.007);
  for(const q of [-1,1]){
   rod(torso,[q*.092,.603,.055],[q*.068,.558,.136],.015,apron);
   ball(torso,q*.056,.529,.144,.012,.012,.009,gold);
   if(!suit||!suit[2])ball(torso,q*.033,.609,.123,.045,.03,.024,outfit?.[3]||red);
   else if(suit[2]===1)rod(torso,[0,.625,.115],[q*.04,.552,.158],.021,outfit[3]);
   else for(let j=0;j<3;j++)ball(torso,q*.034,.576-j*.045,.146,.012,.012,.012,outfit[3],6)
  }
  // Кант і кишеня фартуха, олівець офіціанта та ґудзик.
  box(torso,0,.39,.154,.138,.071,.011,chef?'#e7c8a6':'#285348');
  box(torso,0,.425,.162,.141,.011,.01,outfit?.[3]||cream);
  if(wait)box(torso,.04,.451,.156,.014,.058,.012,gold).rotation.z=-.16;
  ball(torso,0,.394,.163,.012,.012,.006,gold,6);
  if(live){
   tray=group(root,0,.59,.267);
   cylinder(tray,0,0,0,.183,.021,wood,1,16);
   cylinder(tray,0,.011,0,.175,.008,gold,1,16);
   cylinder(tray,0,.016,0,.162,.006,'#84432e',1,16);
   tray.visible=false
  }
 }else{
  const accent=['#ffe5a7','#fcf4de','#ffb053','#8ed4c6'][id%4];
  if(id%4===0){
   for(const q of [-1,1])rod(torso,[q*.091,.612,.092],[0,.518,.139],.018,cream);
   for(let i=0;i<3;i++)ball(torso,0,.503-i*.05,.147,.012,.012,.01,cream,6)
  }else if(id%4===1){
   cylinder(torso,0,.602,0,.155,.067,accent,.95);
   box(torso,-.077,.528,.14,.065,.157,.021,accent).rotation.z=-.24;
   for(let i=0;i<2;i++)box(torso,-.092,.46+i*.024,.154,.064,.012,.009,red).rotation.z=-.24
  }else if(id%4===2){
   for(let i=0;i<3;i++)cylinder(torso,0,.395+i*.062,0,.151-i*.004,.022,cream)
  }else{
   ball(torso,0,.59,-.114,.161,.09,.093,shirt);
   for(const q of [-1,1])rod(torso,[q*.048,.602,.119],[q*.055,.516,.14],.009,accent);
   box(torso,0,.411,.148,.145,.058,.013,accent)
  }
 }
 finish(torso);
 ball(head,0,0,0,.209,.208,.194,skin,18);
 ball(head,0,-.043,.193,.022,.019,.022,skin);
 for(const q of [-1,1]){
  ball(head,q*.2,-.026,0,.039,.052,.037,skin);
  ball(eyes,q*.084,0,.176,.022,.032,.017,'#2e1b1a');
  ball(eyes,q*.083-.003,.01,.191,.006,.008,.006,white,7);
  ball(head,q*.118,-.061,.148,.029,.014,.013,'#eb8165');
  rod(head,[q*.057,.034,.184],[q*.104,.039,.161],.009,hair);
  rod(head,[0,-.092,.176],[q*.039,-.079,.174],.007,brown);
  if(!role&&id%4===1){
   const r=ring(head,q*.085,-.017,.194,.052,.007,iron);
   r.rotation.x=0;rod(head,[0,-.013,.198],[q*.035,-.012,.195],.007,iron)
  }
 }
 const covered=suit?suit[1]<3:id%3===0;
 ball(head,0,covered?.05:.089,-.036,.227,covered?.13:.178,covered?.178:.209,hair,16);
 ball(head,0,-.01,-.121,.191,.156,.11,hair,12);
 for(let i=-2;i<=2;i++){
  const a=i*.61;
  ball(head,Math.sin(a)*.164,(covered?.09:.114)-Math.abs(i)*.019,Math.cos(a)*.144,.082,covered?.046:.081+(i===-1?.032:0),.073,hair)
 }
 if(avatar.style===1)for(let i=0;i<12;i++){
  const a=i*TAU/12;
  ball(head,Math.sin(a)*.183,(covered?.074:.125)+.021*Math.sin(i*4),Math.cos(a)*.154,.08,covered?.057:.085,.08,hair)
 }
 if(avatar.style===2)for(const q of [-1,1])ball(head,q*.186,-.024,-.045,.079,.204,.135,hair);
 if(avatar.style===3){
  ball(head,0,.114,-.23,.129,.116,.118,hair);
  cylinder(head,0,.139,-.208,.1,.025,red)
 }
 if(suit)headwear(head,suit[1],apron,outfit[3]);else if(chef){
  cylinder(head,0,.217,0,.222,.163,white,.88);
  for(let i=0;i<7;i++)ball(head,.153*Math.sin(i*.9),.316,.153*Math.cos(i*.9),.114,.117,.12,white);
  ball(head,0,.339,0,.188,.138,.18,white)
 }else if(wait||id%3===2){
  ball(head,0,.217,-.165,.121,.121,.119,hair);
  ball(head,0,.165,-.134,.131,.061,.12,wait?red:shirt);
  if(wait)for(const q of [-1,1])ball(head,q*.213,-.069,.008,.02,.024,.021,gold)
 }else if(!role&&id%3===1){
  if(id%2){
   for(const q of [-1,1])ball(head,q*.185,-.039,-.056,.071,.159,.128,hair);
   ball(head,-.194,.08,.102,.044,.025,.028,'#ffb249',8)
  }else{
   ball(head,-.08,.171,.095,.136,.091,.092,hair).rotation.z=.45;
   ball(head,.065,.167,.084,.106,.079,.098,hair)
  }
 }else if(id%3===0){
  cylinder(head,0,.145,0,.228,.055,shirt,1.03);
  ball(head,0,.166,-.009,.233,.143,.229,shirt,16);
  ball(head,0,.133,.163,.207,.026,.156,shirt);
  ball(head,0,.306,-.014,.029,.016,.029,cream);
  ball(head,0,.199,.215,.036,.033,.009,cream,8)
 }
 finish(eyes);finish(head);
 for(const q of [-1,1]){
  const arm=group(body,.154*q,.565,0);arms.push(arm);
  ball(arm,0,-.041,0,.061,.088,.07,shirt);
  finish(arm);
  const elbow=group(arm,0,-.109,0);elbows.push(elbow);
  cylinder(elbow,0,-.054,0,.046,.122,role?shirt:skin);
  if(role)cylinder(elbow,0,-.101,0,.048,.029,apron);
  ball(elbow,0,-.134,.012,.054,.061,.054,skin);finish(elbow);
  if((player||chef)&&q===1){
   spoon=group(elbow,0,-.133,0);
   rod(spoon,[0,.072,.1],[0,-.301,-.182],.016,wood);
   ball(spoon,0,-.303,-.185,.046,.062,.025,oak);finish(spoon)
  }
  if(live&&q===1){
   if(role){
    cloth=group(elbow,0,-.137,.016);
    ball(cloth,0,-.008,-.052,.091,.085,.023,'#9bd9d7',8);
    box(cloth,.048,-.008,-.069,.017,.136,.009,cream);
    cloth.visible=false
   }else{
    fork=group(elbow,0,-.138,0);
    rod(fork,[0,.037,.015],[-.048,-.093,-.035],.009,'#d3e6de');
    ball(fork,-.048,-.096,-.035,.025,.036,.012,'#e0edf0',6);
    fork.visible=false
   }
  }
  const leg=group(body,.077*q,.329,0),knee=group(leg,0,-.133,0);
  legs.push(leg);knees.push(knee);
  cylinder(leg,0,-.067,0,.067,.146,pants,.83,9);
  finish(leg);
  cylinder(knee,0,-.062,0,.055,.129,pants,.89,9);
  ball(knee,0,-.142,.026,.071,.054,.104,role?brown:cream);
  finish(knee)
 }
 return {root,body,head,arms,legs,knees,elbows,eyes,spoon,tray,fork,cloth,book,stride:0,pace:0,seed:id*1.71,role}
}
const dishShapes=new Map();
function dishModel(key,parent,x,y,z,dish,scale){
 let model=meals.get(key);
 if(model&&model.dish!==dish){release(model.g);meals.delete(key);model=null}
 if(!model){
  const g=group(parent,x,y,z);g.scale.setScalar(scale);
  if(!dishShapes.has(dish)){
   const sample=group();food(sample,0,0,0,dish);bake(sample,false);
   dishShapes.set(dish,sample.children.find(obj=>obj.isMesh).geometry)
  }
  g.add(new T.Mesh(dishShapes.get(dish),standard));
  model={g,dish};meals.set(key,model)
 }
 model.alive=true
}
function person(key,id,role,x,z,yaw,action,dish,index){
 const suit=role?outfitOf(index):null;
 const mark=role?suit.join()+':'+(role==='owner'?JSON.stringify(s.avatar):id):id;
 let a=people.get(key);
 if(a&&(a.role!==role||a.mark!==mark)){
  const tray='tray'+key;if(meals.has(tray)){release(meals.get(tray).g);meals.delete(tray)}
  release(a.root);a=null
 }
 if(!a){
  a=character(cast,id,role,suit);prepareRig(a);a.mark=mark;
  if(!role)a.seed+=people.size*.367;
  people.set(key,a);a.root.rotation.y=yaw;a.root.position.set(x,0,z)
 }
 a.alive=true;a.x=x;a.z=z;a.yaw=yaw;a.action=action;
 if(action==='serve')dishModel('tray'+key,a.tray,0,.021,0,dish,1.08)
}
const heading=(p,fallback)=>p.path?.length?Math.atan2(p.path[0].x-p.x,p.path[0].y-p.y):fallback;
// Від проходу гості розходяться по дузі навколо столу, не перетинаючи стільницю.
function takeSeat(p,t,j,key,id,seat){
 const u=clamp((p.settling-seatDelay(j))/seatTime,0,1);
 const start=Math.atan2(p.stand.x-t.x,p.stand.y-t.y);
 const delta=Math.atan2(Math.sin(seat.a-start),Math.cos(seat.a-start));
 const ease=u*u*(3-2*u),angle=start+delta*ease;
 const radius=.494+.506*(1-ease);
 const face=angle+PI-Math.sign(delta)*Math.sin(PI*u)*1.1;
 person(key,id,null,t.x+.5+Math.sin(angle)*radius,t.y+.5+Math.cos(angle)*radius,face,u<.79?'walk':'sit')
}
function syncActors(){
 for(const map of [people,meals])for(const a of map.values())a.alive=false;
 const d=s.run,floor=d&&shiftFloor();
 (d?.workers||idleStaff).forEach((w,i)=>{
  const cooking=w.action==='cook'&&!w.path.length,table=floor?.byId.get(w.table);
  const yaw=heading(w,cooking?PI:table&&w.job?Math.atan2(table.x-w.x,table.y-w.y):w.facing??(w.role==='cook'?.56:.23));
  const station=cooking&&d?.workers.filter(b=>b.action==='cook'&&!b.path.length&&Math.abs(w.x-b.x)<.1);
  const dx=cooking&&station?.length>1?(station.indexOf(w)-(station.length-1)*.5)*.48:0;
  person(w.role==='owner'?'player':'staff'+i+w.role,w.role==='owner'?7:i+3,w.role,w.x+.5+dx,w.y+(cooking?.19:.5),yaw,w.action==='serve'||w.tray?'serve':w.path.length?'walk':w.action,d?.parties.find(p=>p.id===(w.tray||w.job))?.dish,w.role==='owner'?-1:i)
 });
 let queue=0;
 if(d)for(const p of d.parties){
  if(p.takeaway||p.phase==='gone')continue;
  const t=floor.byId.get(p.table);
  if(t&&!floor.places.has(t.id))floor.places.set(t.id,seatsOf(t).map(a=>({a,sn:Math.sin(a),cs:Math.cos(a)})));
  for(let j=0;j<p.n;j++){
   const groupId=p.from||p.id,key='p'+groupId+'-'+j;
   const id=j===0?p.look:(p.look+j*5+groupId*3)%23;
   if(['walk','queue','exit'].includes(p.phase)){
    const a=heading(p,PI),line=p.phase==='queue',offset=(j%2-.5)*(p.n===1?0:.455),back=Math.floor(j/2)*.49;
    person(key,id,null,p.x+.5+offset*Math.cos(a)-back*Math.sin(a),p.y+.5-offset*Math.sin(a)-back*Math.cos(a)+(line?queue:0),a,line?'idle':'walk');
   }else if(t){
    const {a,sn,cs}=floor.places.get(t.id)[j],x=t.x+.5,z=t.y+.5;
    if(p.phase==='seating')takeSeat(p,t,j,key,id,floor.places.get(t.id)[j]);
    else if(!['dirty','clear'].includes(p.phase))person(key,id,null,x+sn*.494,z+cs*.494,a+PI,p.phase==='eat'?'eat':p.phase==='choose'?'choose':'sit');
    if(['eat','dirty','clear'].includes(p.phase))dishModel(key,cast,x+sn*.192,.481,z+cs*.192,p.phase==='eat'?p.dish:-1,.86)
   }
  }
  if(p.phase==='queue')queue+=Math.ceil(p.n/2)*.56
 }
 for(const [key,a] of meals)if(!a.alive){release(a.g);meals.delete(key)}
 for(const [key,a] of people)if(!a.alive){release(a.root);people.delete(key)}
}
// Зсуваємо лише моделі у проходах. Гості за столом залишаються на своїх
// стільцях, логічні координати маршруту та доступність дій не змінюються.
const nearby=new Map();
function giveSpace(){
 nearby.clear();
 for(const a of people.values()){
  a.sx=a.x;a.sz=a.z;
  a.fixed=a.action==='sit'||a.action==='eat'||a.action==='choose';
  const cell=Math.floor(a.x*1.6)+64*Math.floor(a.z*1.6);
  a.cell=cell;a.next=nearby.get(cell);nearby.set(cell,a)
 }
 for(let pass=0;pass<2;pass++)for(const a of people.values()){
  if(a.fixed)continue;
  for(let row=-64;row<=64;row+=64)for(let col=-1;col<=1;col++){
   for(let b=nearby.get(a.cell+row+col);b;b=b.next){
    if(a===b)continue;
    let dx=a.sx-b.sx,dz=a.sz-b.sz;
    const squared=dx*dx+dz*dz;
    if(squared>=.51*.51)continue;
    const len=Math.sqrt(squared);
    if(len<.001){dx=Math.cos(a.seed);dz=Math.sin(a.seed)}
    else{dx/=len;dz/=len}
    const push=(.51-len)*(b.fixed?.91:.48);
    a.sx+=dx*push;a.sz+=dz*push;
    if(!b.fixed){b.sx-=dx*push;b.sz-=dz*push}
   }
  }
 }
}
function animatePeople(time,dt){
 const f=1-Math.exp(-dt*15),smooth=1-Math.exp(-dt*10);
 giveSpace();
 for(const a of people.values()){
  const {root,body,head,arms,legs,knees,eyes,elbows,spoon,tray,fork,cloth,x,z,yaw,action,seed}=a;
  const t=time+seed,walk=action==='walk'||action==='serve',seated=a.fixed,reading=action==='choose',eat=action==='eat',cook=action==='cook',clean=action==='clear',carry=action==='serve';
  const sx=x+clamp(a.sx-x,-.42,.42),sz=z+clamp(a.sz-z,-.38,.38);
  const dx=(sx-root.position.x)*f,dz=(sz-root.position.z)*f,dist=Math.hypot(dx,dz);
  root.position.x+=dx;root.position.z+=dz;
  root.position.y=-Math.min(.33,Math.max(0,root.position.z-depth())*.69);
  const delta=yaw-root.rotation.y,turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  root.rotation.y+=turn*smooth;
  // Фаза кроку залежить від пройденої відстані, а не від частоти кадрів.
  a.stride+=Math.min(.5,dist)*6.4;
  const speed=walk?Math.min(1,dist/Math.max(.006,dt)/1.85):0;
  a.pace+=(speed-a.pace)*smooth;
  const step=Math.sin(a.stride)*a.pace,lift=Math.cos(a.stride)*a.pace;
  const breath=Math.sin(t*2.72),reach=((1+Math.sin(t*(3.34+.32*Math.sin(seed))))*.5)**2;
  const lean=action==='take'||action==='pickup',stir=Math.sin(t*5.8);
  const tween=(o,k,value)=>o[k]+=(value-o[k])*smooth;
  tween(body.position,'y',.024*step*step+.005*breath+(seated?.025:0));
  tween(body.position,'x',lift*.018);
  tween(body.rotation,'x',clean?.42+.06*reach:cook?.115+.02*stir:lean?.185:seated?.045*reach:carry?.02:.072*a.pace);
  tween(body.rotation,'z',step*(carry?.02:.042)+(clean?.072*stir:0));
  tween(body.rotation,'y',carry?0:step*.085+(cook?.11*stir:clean?.18*stir:0));
  if(spoon){spoon.visible=cook;spoon.rotation.z=.28*stir}
  if(tray){
   tray.visible=carry;
   tray.position.y=.583+.013*step*step+.003*breath;
   tray.position.x=lift*.012
  }
  if(cloth)cloth.visible=clean;
  if(fork)fork.visible=eat;
  if(a.book)a.book.visible=reading;
  const blink=Math.abs(Math.sin(t*(1+.055*Math.sin(seed))));
  eyes.scale.y=.09+.91*Math.min(1,blink*18);
  tween(head.rotation,'y',Math.sin(t*1.24)*(walk?.043:eat?.09:seated?.28:.16)+clamp(turn,-.45,.45)*.6);
  tween(head.rotation,'x',(reading?.33:eat?.31-.23*reach:cook?.245:clean?.28:lean?.15*stir:0)+.027*breath);
  tween(head.rotation,'z',seated?.06*Math.sin(t*1.47):-step*.034);
  for(let i=0;i<2;i++){
   const q=i?1:-1,bite=eat&&i?reach:0;
   tween(legs[i].rotation,'x',seated?-1.54:.68*q*step-.09*a.pace);
   tween(knees[i].rotation,'x',seated?1.52:Math.max(0,q*lift)*.83+.052*a.pace);
   tween(arms[i].rotation,'x',carry?-1.22:cook?-1.18+.23*Math.sin(t*5.8+q):clean?-1.06+.17*reach:lean?-.87:reading?-1.25:seated?-.86-.27*bite:-.57*q*step-.065);
   tween(elbows[i].rotation,'x',carry?-.78:cook?-.58+.17*Math.cos(t*5.8+q):clean?-.34:lean?-.95:reading?-.91:seated?-.54-1.35*bite:-.18-.23*Math.abs(step));
   tween(arms[i].rotation,'z',q*(cook?.16*Math.cos(t*5.8):carry||reading?-.16:.098));
   tween(arms[i].rotation,'y',clean&&i?.52*stir:-q*(seated?.16+.38*bite:.041))
  }
 }
}
