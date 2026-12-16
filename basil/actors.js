// Кожен рухомий сегмент об'єднуємо окремо.
const people=new Map(),meals=new Map();
function character(parent,id,role,suit){
 const outfit=suit&&textiles[suit[0]],avatar=role==='owner'?s.avatar||{}:{};
 const root=group(parent),body=group(root),torso=group(body),head=group(body,0,.815,0);
 const player=role==='owner',chef=role==='cook',wait=role==='wait',skin=skinColors[avatar.skin??id%6],
 hair=hairColors[avatar.hair??id%7],
 shirt=outfit?outfit[1]:player?'#ffba39':role?chef?white:wait?'#fff1d6':'#80b8c3':['#f3a623','#4474c0','#eb6343','#9365bb','#149981','#f57895','#588fbb'][id%7],
 pants=role?'#24333b':['#205274','#704534','#37405c'][id%3],apron=avatar.apron!=null?apronColors[avatar.apron]:outfit?outfit[2]:player?'#1c5148':chef?white:wait?mint:'#305374';
 const arms=[],legs=[],knees=[],elbows=[];let spoon;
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
  box(torso,0,.39,.154,.138,.067,.011,chef?'#e7c8a6':'#285348')
 }else{
  for(let i=0;i<2;i++)cylinder(torso,0,.413+i*.066,0,.151-i*.005,.024,cream);
  if(id%2)ball(torso,0,.59,-.114,.161,.09,.093,shirt)
 }
 bake(torso,false);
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
   r.rotation.x=PI/2;rod(head,[0,-.013,.198],[q*.035,-.012,.195],.007,iron)
  }
 }
 ball(head,0,.089,-.036,.227,.178,.209,hair,16);
 ball(head,0,-.01,-.121,.191,.156,.11,hair,12);
 for(let i=-2;i<=2;i++){
  const a=i*.61;
  ball(head,Math.sin(a)*.164,.114-Math.abs(i)*.019,Math.cos(a)*.144,.082,.081+(i===-1?.032:0),.073,hair)
 }
 if(avatar.style===1)for(let i=0;i<12;i++){
  const a=i*TAU/12;
  ball(head,Math.sin(a)*.183,.125+.021*Math.sin(i*4),Math.cos(a)*.154,.08,.085,.08,hair)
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
 }else if(id%3===0){
  ball(head,0,.155,-.021,.239,.15,.228,shirt);
  ball(head,0,.117,.145,.207,.029,.155,shirt);
  ball(head,0,.303,-.036,.029,.016,.029,cream)
 }
 bake(eyes,false);bake(head,false);
 for(const q of [-1,1]){
  const arm=group(body,.154*q,.565,0);arms.push(arm);
  ball(arm,0,-.041,0,.061,.088,.07,shirt);
  bake(arm,false);
  const elbow=group(arm,0,-.109,0);elbows.push(elbow);
  cylinder(elbow,0,-.054,0,.046,.122,role?shirt:skin);
  if(role)cylinder(elbow,0,-.101,0,.048,.029,apron);
  ball(elbow,0,-.134,.012,.054,.061,.054,skin);bake(elbow,false);
  if((player||chef)&&q===1){
   spoon=group(elbow,0,-.133,0);
   rod(spoon,[0,.072,.1],[0,-.301,-.182],.016,wood);
   ball(spoon,0,-.303,-.185,.046,.062,.025,oak);bake(spoon,false)
  }
  const leg=group(body,.077*q,.329,0),knee=group(leg,0,-.133,0);
  legs.push(leg);knees.push(knee);
  cylinder(leg,0,-.067,0,.067,.146,pants,.83,9);
  bake(leg,false);
  cylinder(knee,0,-.062,0,.055,.129,pants,.89,9);
  ball(knee,0,-.142,.026,.071,.054,.104,role?brown:cream);
  bake(knee,false)
 }
 return {root,body,head,arms,legs,knees,elbows,eyes,spoon,stride:0,pace:0,seed:id*1.71,role}
}
function dishModel(key,parent,x,y,z,dish,scale){
 let model=meals.get(key);
 if(model&&model.dish!==dish){release(model.g);meals.delete(key);model=null}
 if(!model){
  const g=group(parent,x,y,z);food(g,0,0,0,dish,scale);bake(g,false);
  model={g,dish};meals.set(key,model)
 }
 model.alive=true
}
function person(key,id,role,x,z,yaw,action,dish,index){
 const suit=role?outfitOf(index):null,mark=(suit?.join()||'')+(role==='owner'?JSON.stringify(s.avatar):id);
 let a=people.get(key);
 if(a&&(a.role!==role||a.mark!==mark)){
  const tray='tray'+key;if(meals.has(tray)){release(meals.get(tray).g);meals.delete(tray)}
  release(a.root);a=null
 }
 if(!a){a=character(cast,id,role,suit);a.mark=mark;people.set(key,a);a.root.rotation.y=yaw;a.root.position.set(x,0,z)}
 a.alive=true;a.x=x;a.z=z;a.yaw=yaw;a.action=action;
 if(action==='serve')dishModel('tray'+key,a.body,0,.588,.317,dish,1.18)
}
const heading=(p,fallback)=>p.path?.length?Math.atan2(p.path[0].x-p.x,p.path[0].y-p.y):fallback;
function syncActors(){
 for(const map of [people,meals])for(const a of map.values())a.alive=false;
 const d=s.run;
 (d?.workers||idleStaff).forEach((w,i)=>{
  const cooking=w.action==='cook'&&!w.path.length,table=s.pieces.find(t=>t.id===w.table);
  const yaw=heading(w,cooking?PI:table&&w.job?Math.atan2(table.x-w.x,table.y-w.y):w.facing??(w.role==='cook'?.56:.23));
  const station=d?.workers.filter(b=>b.action==='cook'&&!b.path.length&&Math.abs(w.x-b.x)<.1);
  const dx=cooking&&station?.length>1?(station.indexOf(w)-(station.length-1)*.5)*.48:0;
  person(w.role==='owner'?'player':'staff'+i+w.role,w.role==='owner'?7:i+3,w.role,w.x+.5+dx,w.y+(cooking?.19:.5),yaw,w.action==='serve'||w.tray?'serve':w.path.length?'walk':w.action,d?.parties.find(p=>p.id===(w.tray||w.job))?.dish,w.role==='owner'?-1:i)
 });
 let queue=0;
 if(d)for(const p of d.parties){
  if(p.takeaway||p.phase==='gone')continue;
  const t=s.pieces.find(a=>a.id===p.table),angles=t?seatsOf(t):[];
  for(let j=0;j<p.n;j++){
   const key='p'+(p.from||p.id)+'-'+j,id=p.look+j;
   if(['walk','queue','exit'].includes(p.phase)){
    const a=heading(p,PI),line=p.phase==='queue',offset=(j%2-.5)*(p.n===1?0:.455),back=Math.floor(j/2)*.49;
    person(key,id,null,p.x+.5+offset*Math.cos(a)-back*Math.sin(a),p.y+.5-offset*Math.sin(a)-back*Math.cos(a)+(line?queue:0),a,line?'idle':'walk');
   }else if(t){
    const a=angles[j],x=t.x+.5,z=t.y+.5,sn=Math.sin(a),cs=Math.cos(a);
    if(!['dirty','clear'].includes(p.phase))person(key,id,null,x+sn*.494,z+cs*.494,a+PI,p.phase==='eat'?'eat':'sit');
    if(['eat','dirty','clear'].includes(p.phase))dishModel(key,cast,x+sn*.192,.481,z+cs*.192,p.phase==='eat'?p.dish:-1,.86)
   }
  }
  if(p.phase==='queue')queue+=Math.ceil(p.n/2)*.56
 }
 for(const [key,a] of meals)if(!a.alive){release(a.g);meals.delete(key)}
 for(const [key,a] of people)if(!a.alive){release(a.root);people.delete(key)}
}
function animatePeople(time,dt){
 const f=1-Math.exp(-dt*15),smooth=1-Math.exp(-dt*10);
 const list=[...people.values()];
 for(const a of list){
  const {root,body,head,arms,legs,knees,eyes,elbows,spoon,x,z,yaw,action,seed}=a;
  const t=time+seed,walk=action==='walk'||action==='serve',seated=action==='sit'||action==='eat',eat=action==='eat',cook=action==='cook',clean=action==='clear',carry=action==='serve';
  let sx=x,sz=z;
  if(walk||action==='idle'){
   for(const b of list){
    if(a===b)continue;
    const dx=x-b.x,dz=z-b.z,l=Math.hypot(dx,dz);
    if(l<.406){
     const pressure=(.413-l)*.49;
     sx+=pressure*(l<.001?(a.seed>b.seed?1:-1):dx/l);
     sz+=pressure*(l<.001?0:dz/l)
    }
   }
  }
  const dx=(sx-root.position.x)*f,dz=(sz-root.position.z)*f,dist=Math.hypot(dx,dz);
  root.position.x+=dx;root.position.z+=dz;
  root.position.y=-Math.min(.33,Math.max(0,root.position.z-depth())*.69);
  const delta=yaw-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*smooth;
  a.stride+=Math.min(.5,dist)*8.6;
  a.pace+=(Math.min(1,dist/Math.max(.01,dt)/1.62)-a.pace)*smooth;
  const step=Math.sin(a.stride)*a.pace,reach=Math.pow((1+Math.sin(t*3.9))*.5,2);
  const tween=(o,k,value)=>o[k]+=(value-o[k])*smooth;
  tween(body.position,'y',Math.abs(step)*.034+.006*Math.sin(t*3.3)+(seated?.027:0));
  tween(body.rotation,'x',clean?.37+.089*reach:cook?.092:seated?.045*reach:walk?.056:0);
  tween(body.rotation,'z',step*.045);
  tween(body.rotation,'y',carry?0:step*.091+cook*.072*Math.sin(t*5.2));
  if(spoon)spoon.visible=cook;
  eyes.scale.y=.1+.9*Math.min(1,Math.abs(Math.sin(t*1.063))*18);
  tween(head.rotation,'y',Math.sin(t*1.32)*(walk?.061:seated?.25:.172));
  tween(head.rotation,'x',(eat?.245*reach:cook?.237:clean?.28:0)+.036*Math.sin(t*3));
  for(let i=0;i<2;i++){
   const q=i?1:-1;
   tween(legs[i].rotation,'x',seated?-1.54:.69*q*step-.097*a.pace);
   tween(knees[i].rotation,'x',seated?1.52:Math.max(0,q*Math.sin(a.stride+.9))*.71*a.pace);
   tween(arms[i].rotation,'x',carry?-1.18:cook?-1.21+.18*Math.sin(t*6+q):clean?-.99+.4*reach:seated?-.85-(eat&&i?reach*.24:0):-.54*q*step-.06);
   tween(elbows[i].rotation,'x',carry?-.71:cook?-.62+.21*Math.sin(t*6+q):clean?-.47:seated?-.51-(eat&&i?reach*1.24:0):-.19-.22*Math.abs(step));
   tween(arms[i].rotation,'z',q*(cook?.16*Math.cos(t*6):carry?-.14:.098));
   tween(arms[i].rotation,'y',-q*(eat?.31*reach:.041))
  }
 }
}
