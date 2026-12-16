// Базилік — одна секунда симуляції дорівнює десяти хвилинам у бістро.
const ingredients={
 flour:['Борошно','',2],tomato:['Томати','',3],cheese:['Сир','',4],leaf:['Зелень','',2],
 milk:['Молоко','',3],bean:['Кава','',4],berry:['Ягоди','',4],fish:['Риба','',6]
};
const gear={
 board:['Дошка','',0,1],stove:['Плита','',70,3],coffee:['Кавомашина','',135,5],oven:['Піч для піци','',235,8],
 cold:['Морозильник','',640,12],grill:['Гриль','',980,16]
};
const recipes=[
 ['Брускета','','stove',['flour','tomato'],14,0,1,3],
 ['Паста Наполі','','stove',['flour','tomato','cheese'],23,0,1,5],
 ['Салат капрезе','','stove',['tomato','cheese','leaf'],25,45,1,3],
 ['Капучино','','coffee',['bean','milk'],22,35,1,3],
 ['Ягідне лате','','coffee',['milk','bean','berry'],32,60,2,4],
 ['Піца Маргарита','','oven',['flour','tomato','cheese','leaf'],36,85,2,6],
 ['Фокача','','oven',['flour','cheese','leaf'],29,50,2,4],
 ['Ягідне джелато','','cold',['milk','berry'],32,90,3,4],
 ['Торт «Літо»','','cold',['berry','flour','milk'],40,100,3,6],
 ['Лосось із зеленню','','grill',['fish','leaf','tomato'],49,125,4,6],
 ['Паніні з рибою','','grill',['fish','flour','cheese'],56,150,5,7],
 ['Томатний крем-суп','','stove',['tomato','milk','leaf'],22,30,1,3],
 ['Равіолі з сиром','','stove',['flour','cheese','leaf'],27,55,1,4],
 ['Еспресо','','coffee',['bean'],15,25,1,2],
 ['Кава з вершками','','coffee',['bean','milk'],26,60,2,3],
 ['Ягідний фрапе','','coffee',['bean','berry','milk'],34,80,3,4],
 ['Піца «Чотири сири»','','oven',['flour','cheese','milk'],39,95,2,5],
 ['Тарт із ягодами','','oven',['flour','berry','milk'],38,90,2,5],
 ['Кальцоне','','oven',['flour','cheese','tomato'],39,105,3,6],
 ['Вершковий пломбір','','cold',['milk','cheese'],29,60,3,3],
 ['Ягідний сорбет','','cold',['berry','leaf'],33,85,3,4],
 ['Тірамісу','','cold',['bean','milk','cheese','flour'],48,115,4,6],
 ['Бургер на грилі','','grill',['flour','cheese','leaf','fish'],54,135,4,6],
 ['Овочі на грилі','','grill',['tomato','leaf','cheese'],34,75,4,4],
 ['Рибні шпажки','','grill',['fish','tomato','leaf'],52,140,5,6],
 ['Томатний салат','','board',['tomato','leaf'],16,0,1,2]
].map(([name,icon,gear,needs,price,fee,level,time],id)=>({id,name,icon,gear,needs,price,fee,level,time,cost:needs.reduce((n,k)=>n+ingredients[k][2],0)}));
// Дошка є частиною стільниці. Вона не потребує купівлі чи оновлень.
const starterDish=recipes.find(r=>r.gear==='board');
const equipped=k=>k==='board'||s.gear.includes(k);
const pieces={
 t1:['Столик на 1',45,1],t2:['Столик на 2',75,2],t3:['Столик на 3',115,3],t4:['Столик на 4',160,4],
 fig:['Фікус',35,0,1],pot:['Лимонне дерево',65,0,2],flowers:['Квіти',50,0,1],lamp:['Торшер',55,0,1],case:['Вітрина',105,0,3],
 oak2:['Дуб на двох',82,2],oak4:['Дуб на чотирьох',165,4],booth:['Диванчики',126,2,2],bistro:['Мармур',135,3,1],
 seat:['Крісло',45,0,1],sofa:['Канапа',78,0,2],cart:['Чайний візок',85,0,2],book:['Книгозбірня',83,0,3],
 record:['Програвач',90,0,3],aquarium:['Акваріум',125,0,4],screen:['Перегородка',50,0,1],console:['Консоль',52,0,2],
 palm:['Пальма',65,0,2],cactus:['Кактус',40,0,1],boxwood:['Квітник',65,0,2],olive:['Олива',70,0,2],
 lantern:['Ліхтар',39,0,1],shade:['Торшер «Льон»',58,0,2],vases:['Кераміка',55,0,2],print:['Мольберт',75,0,3],
 carpet:['Килим «Кілім»',35,0,1],round:['Плетений килим',35,0,1],tile:['Килим «Море»',35,0,1]
};
const mats=['carpet','round','tile'],isMat=p=>mats.includes(p.type);
const owner=(state=s)=>({role:'owner',name:state.avatar?.name||'Власник',rank:1});
const designDefaults=()=>({floor:0,wall:0,cabinets:0,top:0,awning:0,pendants:0,fabric:0,trim:1});
const tier=k=>s.upgrades[k]||1;
const cookTime=(r,n=1,rank=1)=>(r.time+n*.6)*(1-.2*(tier(r.gear)-1))/(1+(rank-1)*.32);
const upgradeCost=k=>tier(k)*65+Math.floor(gear[k][2]/5);
const team={cook:['Кухар','',130,17,'Готує ще одне замовлення одночасно.'],wait:['Офіціант','',105,13,'Несе страви й прибирає столи.'],clean:['Помічник','',80,10,'Прибирає столи, звільняючи офіціантів.']};
const themes=[['Оливковий','#387b65','#20574c','#8db995','#e8683e'],['Вишневий','#ad4750','#6e3442','#e69078','#eeb853'],['Лагуна','#42859c','#25546d','#88c3cb','#f2924f'],['Лаванда','#8c699e','#514673','#d6b1d5','#f6af4e']];
const occasions=[
 ['Відкриття','Прийми замовлення, приготуй страву й подай її. Гості замовляють страву дня частіше.',''],
 ['Сімейна неділя','Більше компаній по троє та четверо. Сім’ї залишають додаткові чайові.',''],
 ['Кавовий ранок','Кавові напої замовляють частіше. За кожен напій гості доплачують 6 монет.',''],
 ['Італійський фестиваль','Додаткові гості та 7 монет за кожну піцу або фокачу.',''],
 ['День ласунів','Попит на десерти зростає. Бонус за кожен десерт — 8 монет.',''],
 ['Ярмарок','Сьогодні на ринку всі продукти дешевші на 25%.',''],
 ['Вечір удвох','Більше пар. За кожну обслужену пару отримаєш 8 монет чайових.',''],
 ['Свято ліхтариків','За кожну порцію страви дня гості доплачують 10 монет замість 4.',''],
 ['Весняний пікнік','Страви із зеленню замовляють частіше. Доплата за порцію становить 5 монет.',''],
 ['День народження бістро','Кожна компанія залишає ще 12 монет чайових.',''],
 ['Фестиваль гриля','Гості частіше замовляють гриль і доплачують 9 монет за порцію.',''],
 ['Зимові канікули','Гості купують гарячі напої та супи з доплатою 8 монет.',''],
 ['Свято врожаю','Страви з томатами й ягодами приносять по 5 додаткових монет.','']
];
// Спершу обираємо події, для яких вистачає одного столика й салату.
const starterEvents=[5,7,8,6];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function fresh(name=''){
 return {self:{},outfits:{},special:null,design:{...designDefaults(),trim:0,wall:7,awning:3,top:1},career:true,upgrades:{},assist:false,relief:0,v:2,name,opening:true,theme:0,cash:10,xp:0,day:1,rating:4.5,expand:0,
 pieces:[{id:1,type:'t2',x:2,y:3,r:1,style:0}],
 seq:1,gear:[],learned:[starterDish.id],menu:[starterDish.id],prices:recipes.map(r=>r.price),auto:true,
 stock:{flour:0,tomato:8,cheese:0,leaf:8,milk:0,bean:0,berry:0,fish:0},
 staff:[],
 life:{served:0,income:0,tips:0},expenses:0,goals:[],last:null,run:null,history:[],sound:true};
}
const saveKey='edvault-basil-bistro-v1';
function loadGame(){
 try{const v=JSON.parse(localStorage.getItem(saveKey));if([1,2].includes(v?.v)&&Array.isArray(v.pieces)&&v.stock){
  // У версії 1 початковий зал мав розмір 9 × 7. Не звужуємо вже облаштовані зали.
  if(v.v===1){v.expand=(v.expand||0)+1;v.v=2}
  // Старі збереження могли не мати кута, стилю або актуального лічильника.
  v.seq=Number.isSafeInteger(v.seq)?v.seq:0;
  for(const p of v.pieces){
   if(Number.isSafeInteger(p.id))v.seq=Math.max(v.seq,p.id);
   if(!Number.isInteger(p.r))p.r=0;
   if(!Number.isInteger(p.style)||p.style<0||p.style>6)p.style=0
  }
  const seen=new Set();
  for(const p of v.pieces){
   if(!Number.isSafeInteger(p.id)||p.id<1||seen.has(p.id))p.id=++v.seq;
   seen.add(p.id)
  }
  v.assist??=true;v.self??={};v.outfits??={};v.special??=null;
  if(v.run){
   if(!v.run.workers.some(w=>w.role==='owner'))v.run.workers.push({...owner(v),id:-1,x:4,y:1,path:[],job:null,action:'idle'});
   for(const w of v.run.workers)if(w.action==='pickup'){
    const p=v.run.parties.find(a=>a.id===w.job);if(p)p.phase='pickup'
   }
  }v.design={...designDefaults(),...v.design};v.upgrades??={};
  v.prices=recipes.map((r,i)=>v.prices[i]??r.price);
  return v
 }}catch{}
 return fresh();
}
let s=loadGame(),storageFail=false;
function save(){
 if(!s.name)return;
 try{localStorage.setItem(saveKey,JSON.stringify(s))}catch{if(!storageFail){storageFail=true;toast('Сховище недоступне. Гра триває без збереження.')}}
}
// Ширина, глибина, ціна та рівень для переходу до наступного залу.
const halls=[[6,5,190,7],[9,7,780,10],[10,8,1750,15],[11,11,3600,18],[13,12]];
const level=()=>s.run?.rank??rankAt(s.xp), width=()=>halls[s.expand][0],depth=()=>halls[s.expand][1],
 door=()=>({x:3,y:depth()-1}), pass=()=>({x:4,y:1}),
 eventId=(day=s.day)=>day===1?0:(!s.expand&&starterEvents[day-2])||1+(day-2)%(occasions.length-1),
 unit=k=>eventId()===5?Math.max(1,Math.round(ingredients[k][2]*.75)):ingredients[k][2],
 capacity=p=>pieces[p.type][2], comfort=()=>s.pieces.reduce((a,p)=>a+(pieces[p.type][3]||0),0),
 seats=()=>s.pieces.reduce((n,p)=>n+capacity(p),0),
 at=(a,b)=>a.x===b.x&&a.y===b.y,
 dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),
 wage=a=>team[a.role][3]+(a.rank-1)*4,
 wages=()=>s.staff.reduce((n,a)=>n+wage(a),0),
 neighbors=p=>[[1,0],[0,1],[-1,0],[0,-1]].map(([x,y])=>({x:x+p.x,y:y+p.y}));
const missions=[
 ['Прийми 10 гостей',()=>s.life.served,10,85],
 ['Відкрий 3 рецепти',()=>s.learned.length,3,90],
 ['Збери команду з 3 людей',()=>s.staff.length,3,100],
 ['Облаштуй 16 місць',seats,16,120],
 ['Додай затишку',comfort,10,130],
 ['Зароби 150 на чайових',()=>s.life.tips,150,140],
 ['Розшир зал до 10 × 8',()=>Math.max(0,s.expand-1),1,180],
 ['Пригости 100 гостей',()=>s.life.served,100,250],
 ['Збери всі рецепти',()=>s.learned.length,recipes.length,400]
];
// Під час зміни меблі нерухомі. Індекс і маршрути належать одній зміні,
// не потрапляють у збереження та перебудовуються після редагування залу.
const shiftFloors=new WeakMap();
function shiftFloor(){
 let map=shiftFloors.get(s.run);
 if(map)return map;
 const tables=s.pieces.filter(capacity),blocked=new Set();
 for(const p of s.pieces)if(!isMat(p))blocked.add(p.y*32+p.x);
 map={tables,blocked,byId:new Map(tables.map(t=>[t.id,t])),
  numbers:new Map(tables.map((t,i)=>[t.id,i+1])),paths:new Map(),places:new Map(),staffSeats:new Map()};
 shiftFloors.set(s.run,map);
 return map
}
function walkable(x,y,ps=s.pieces){
 if(x<0||x>=width()||y<1||y>=depth()||y===2&&(x===3||x===4))return false;
 if(s.run&&ps===s.pieces)return !shiftFloor().blocked.has(y*32+x);
 return !ps.some(p=>!isMat(p)&&p.x===x&&p.y===y)
}
// Відновлюємо лише знайдений шлях. Кожен виконавець знімає кроки зі своєї копії.
function route(a,b,near=false,ps=s.pieces){
 const paths=s.run&&ps===s.pieces?shiftFloor().paths:null;
 const key=paths&&[a.x,a.y,b.x,b.y,+near].join();
 if(paths?.has(key))return paths.get(key)?.slice()??null;
 const q=[a],parent=[-1],seen=new Set([a.y*32+a.x]);
 for(let j=0;j<q.length;j++){
  const pos=q[j];
  if(dist(pos,b)<=(near?1:0)){
   const path=[];
   for(let i=j;i>0;i=parent[i])path.push(q[i]);
   path.reverse();
   if(paths)paths.set(key,path.slice());
   return path
  }
  for(const n of neighbors(pos)){
   const cell=n.y*32+n.x;
   if(!seen.has(cell)&&walkable(n.x,n.y,ps)){seen.add(cell);q.push(n);parent.push(j)}
  }
 }
 if(paths)paths.set(key,null);
 return null
}
function chairFaces(p,other){
 return seatTurns(p).some(i=>p.x+[0,1,0,-1][i]===other.x&&p.y+[1,0,-1,0][i]===other.y)
}
function seatTurns(p){return (({1:[0],2:[0,2],3:[0,1,3],4:[0,1,2,3]})[capacity(p)]||[]).map(i=>(i+p.r)%4)}
function placement(item){
 if(!Number.isInteger(item.x)||!Number.isInteger(item.y)||item.x<0||item.x>=width()||item.y<0||item.y>=depth())return 'Вибери клітинку всередині залу';
 if(item.y<2||item.y===2&&[3,4].includes(item.x))return 'Залиш місце для кухні';
 if(at(item,door()))return 'Це вхід до бістро';
 const rest=s.pieces.filter(p=>p.id!==item.id);
 if(rest.some(p=>at(item,p)&&isMat(item)===isMat(p)))return 'Місце вже зайняте';
 if(isMat(item))return '';
 if(!capacity(item)&&rest.some(p=>capacity(p)&&dist(item,p)===1&&chairFaces(p,item)))return 'Тут стоїть стілець. Вибери інше місце';
 if(capacity(item)){
  const obstacle=rest.find(p=>!capacity(p)&&!isMat(p)&&dist(item,p)===1&&chairFaces(item,p));
  if(obstacle)return 'Стільцю заважає предмет «'+pieces[obstacle.type][0]+'». Поверни столик'
 }
 if(capacity(item)&&rest.some(p=>capacity(p)&&dist(item,p)===1))return 'Залиш проміжок між столами для стільців';
 if(capacity(item)&&seatTurns(item).some(i=>{
  const x=item.x+[0,1,0,-1][i],y=item.y+[1,0,-1,0][i];
  return x<0||x>=width()||y>=depth()||y===2&&(x===3||x===4)||at({x,y},door())
 }))return 'Стілець виходить за межі залу або заважає проходу. Поверни стіл';
 // Один обхід від входу перевіряє кухню та всі столи, навіть у розширеному залі.
 const w=width(),h=depth(),state=new Uint8Array(w*h),ps=[...rest,item];
 const index=p=>p.y*w+p.x;
 state[2*w+3]=state[2*w+4]=1;
 for(const p of ps)if(!isMat(p))state[index(p)]=1;
 const queue=[index(door())];
 state[queue[0]]=2;
 function visit(i){
  if(state[i]===0){state[i]=2;queue.push(i)}
 }
 for(let j=0;j<queue.length;j++){
  const i=queue[j];
  if(i%w)visit(i-1);
  if(i%w<w-1)visit(i+1);
  if(i>=2*w)visit(i-w);
  if(i+w<state.length)visit(i+w)
 }
 if(state[index(pass())]!==2)return 'Потрібен прохід від входу до кухні';
 if(ps.some(t=>capacity(t)&&!neighbors(t).some(n=>n.x>=0&&n.x<w&&state[index(n)]===2)))return 'До одного зі столиків немає проходу';
 return '';
}
function plates(r){return Math.min(...r.needs.map(k=>s.stock[k]))}
function specialId(){return s.menu.includes(s.special)?s.special:s.menu[(s.day-1)%s.menu.length]}
function tipBonus(r){
 const id=eventId();
 const bonus=({2:'coffee',3:'oven',4:'cold'})[id]===r.gear?id+4:
  id===8&&r.needs.includes('leaf')?5:id===10&&r.gear==='grill'?9:
  id===11&&[3,11,13,14].includes(r.id)?8:id===12&&r.needs.some(k=>k==='tomato'||k==='berry')?5:0;
 return bonus+(specialId()===r.id?(id===7?10:4):0)
}
function needsHelp(){
 return !s.run&&s.relief!==s.day&&s.cash<35&&!s.menu.some(i=>plates(recipes[i])>=2)
}
function kitchenSeat(i){
 const saved=s.run?shiftFloor().staffSeats:null;
 if(saved?.has(i))return saved.get(i);
 const staff=s.staff[i],slot=s.staff.slice(0,i).filter(w=>w.role===staff.role).length;
 if(staff.role==='cook')return {x:2+slot*1.45,y:1};
 const options=[{x:5,y:2},{x:2,y:2},{x:6,y:2},{x:5,y:1},{x:6,y:1},{x:7,y:1},{x:1,y:1}].filter(p=>walkable(p.x,p.y)&&route(pass(),p));
 const n=s.staff.slice(0,i).filter(w=>w.role!=='cook').length;
 const spot=options[n]||pass();
 if(saved)saved.set(i,spot);
 return spot
}
function startDay(){
 if(s.run||!s.name)return;
 if(!s.pieces.some(p=>capacity(p)))return toast('Додай хоча б один столик');
 if(!s.menu.length)return toast('Спочатку обери страви в меню');
 if(level()<3&&!s.menu.some(i=>plates(recipes[i]))&&needsHelp()){s.stock.tomato+=5;s.stock.leaf+=5;s.relief=s.day}
 if(!s.menu.some(i=>plates(recipes[i])||s.auto&&shortage(recipes[i],1)<=s.cash)){openPanel('stock');toast('Потрібні продукти для першого замовлення');return}
 const tables=s.pieces.filter(capacity).length,extra=Math.max(0,s.expand-1)*2;
 const helpers=s.staff.filter(a=>s.assist||a.role==='cook'&&!s.self.order||a.role==='wait'&&(!s.self.ready||!s.self.ask)).length;
 const demand=7+level()+extra+(eventId()===3?3:0)+Math.round(s.rating-4);
 const pace=(s.assist?7:5)+extra+helpers*4+Math.min(6,s.day-1);
 const count=s.opening?2:Math.min(23,2*tables+1,pace,demand)+(s.campaign==='ad'?3:0);
 s.run={rank:level(),goal:dailyGoal(),reviews:[],campaign:s.campaign,offer:null,t:0,next:0,count,arrived:0,serial:0,parties:[],served:0,miss:0,sales:0,tips:0,supply:0,orders:{},reasons:{},xp:0,wages:wages(),stars:0,
 workers:s.staff.map((w,i)=>({...w,id:i,...kitchenSeat(i),path:[],job:null,action:'idle'})).concat({...owner(),id:-1,x:4,y:1,path:[],job:null,action:'idle'})};
 save();drawWorld();notifyScene();tone('open');
}
function shortage(r,n){
 return r.needs.reduce((v,k)=>v+Math.max(0,n-s.stock[k])*(unit(k)+1),0);
}
function selectDish(p){
 const options=s.menu.map(id=>recipes[id]).filter(r=>plates(r)>=p.n||(s.auto&&shortage(r,p.n)<=s.cash));
 let best=null,value=-1;
 for(const r of options){
  const premium=s.prices[r.id]/r.price;
  const score=(.5+Math.random())*(tipBonus(r)?2.25:1)/premium**3;
  const choice=score*preference(p,r);
  if(choice>value){value=choice;best=r}
 }
 if(!best)return false;
 const r=best,extra=shortage(r,p.n);
 if(extra){s.cash-=extra;s.run.supply+=extra}
 for(const k of r.needs)s.stock[k]=Math.max(0,s.stock[k]-p.n);
 p.dish=r.id;p.special=r.id===specialId();p.bonus=tipBonus(r)+(p.special&&s.run.campaign==='taste'?12:0);p.price=s.prices[r.id]+p.bonus;p.priceRatio=s.prices[r.id]/r.price;
 return true;
}
// Усі гості спершу доходять до своїх стільців, потім разом обирають страву.
// Час за ігровим годинником, тож посадка не залежить від FPS або відкритого меню.
const seatDelay=j=>.07*j;
const seatTime=.68,chooseTime=.55;
const groupSeatTime=p=>seatTime+seatDelay(p.n-1);
function arrive(d){
 let requested;
 if(s.opening)requested=[1,2][d.arrived];
 else if(eventId()===1)requested=pick([2,3,3,4]);
 else if(eventId()===6)requested=2;
 else if(s.day===1)requested=[2,1,3,2,1,2,3,1,2][d.arrived%9];
 else requested=d.arrived<4?[2,1,3,2][d.arrived]:pick([1,1,2,2,2,3,3,4]);
 // У малому залі приймаємо бронювання лише на наявні місця.
 const profile=guestProfile(d,requested);
 const n=['regular','critic'].includes(profile.kind)?1:Math.min(requested,Math.max(...s.pieces.map(capacity)));
 if(n<3&&profile.kind==='family')profile.kind='neighbor';
 d.parties.push({id:++d.serial,n,phase:'queue',born:d.t,...profile,path:[],x:3,y:depth()});
 d.arrived++;d.next=d.t+((eventId()===3?52:56)/d.count)*(.87+Math.random()*.25)
}
function stepTo(a,dt,v){
 let m=dt*v;
 while(a.path.length){
  const b=a.path[0],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
  if(l>m){a.x+=dx*m/l;a.y+=dy*m/l;return false}
  a.x=b.x;a.y=b.y;a.path.shift();m-=l;
 }
 return true;
}
function lose(p,why){
 const d=s.run;d.miss+=p.n;d.reasons[why]=(d.reasons[why]||0)+p.n;
 review(d,p,2,why==='Черга'?'Не вдалося дочекатися вільного столика.':why==='Замалий стіл'?'Для нас не було великого стола.':'Моє замовлення закінчилося.');
 if(p.kind==='critic')d.critic=2;
 p.phase='gone';floatAt(door(),why,'bad')
}
function paid(p,t){
 const d=s.run,r=recipes[p.dish],value=p.price*p.n;
 const patience=p.kind==='business'?9:p.kind==='family'?17:13;
 const stars=Math.max(2,Math.min(5,5.1+(p.perfect?.5:0)+Math.min(.6,comfort()*.045)-Math.max(0,p.wait-patience)*.09-(p.priceRatio-1)*3));
 const extraTips=(p.perfect?3*p.n:0)+(p.kind==='business'&&p.wait<=12?6:0)+(p.kind==='family'?4:0)+(t.y>=terraceRow()?5:0)+(p.kind==='regular'&&s.fans?.[p.name]?.dish===p.dish?8:0);
 const tips=extraTips+(eventId()===9?12:0)+Math.max(0,Math.floor(value*(stars-3)*.058))+(eventId()===1&&p.n>=3?9:eventId()===6?8:0);
 guestFeedback(d,p,t,stars);
 s.cash+=value+tips;d.extra=(d.extra||0)+(p.bonus||0)*p.n+(eventId()===9?12:0);d.sales+=value;d.tips+=tips;d.served+=p.n;d.stars+=stars*p.n;d.orders[r.id]=(d.orders[r.id]||0)+p.n;
 s.life.income+=value;s.life.served+=p.n;s.life.tips+=tips;s.xp+=p.n*5;d.xp+=p.n*5;
 tone('coin');
 floatAt(t,'+'+(value+tips)+' мон.');p.phase='dirty';p.since=d.t;
 leaveTable(d,p)
}
function leaveTable(d,p){
 const exit=route(p.stand,door())||[];
 d.parties.push({id:++d.serial,n:p.n,from:p.id,look:p.look,phase:'exit',...p.stand,path:[...exit,{x:3,y:depth()}]});
}
// Один власник, одна таця. Стан столика резервує роботу за виконавцем.
const commands={ask:'Прийняти',order:'Готувати',ready:'Забрати',tray:'Подати',dirty:'Прибрати'};
const getOwner=d=>d?.workers.find(a=>a.role==='owner');
const stations=()=>({board:3,stove:2,coffee:5,oven:1,cold:s.expand?7:4,grill:s.expand?6:0});
const stationFor=p=>({x:stations()[recipes[p.dish].gear],y:1});
const manual=d=>!!d&&!s.assist&&d.t<66&&!!getOwner(d);
const drive={x:0,z:0};
function nextTask(d){
 const w=getOwner(d);
 if(w?.tray)return d.parties.find(p=>p.id===w.tray);
 const priority=d.parties.some(a=>a.phase==='queue')?['ready','dirty','order','ask']:['ready','order','ask','dirty'];
 for(const phase of priority){
  const task=d.parties.find(p=>p.phase===phase);
  if(task)return task
 }
}
function pathFor(w,b,near=false){
 const a={x:Math.round(w.x),y:Math.round(w.y)};
 const path=route(a,b,near);
 if(!path)return null;
 return at(a,w)?path:[a,...path]
}
function targetFor(p){
 return ['order','ready','cook','pickup'].includes(p.phase)||p.takeaway?stationFor(p):shiftFloor().byId.get(p.table)
}
function orderOwner(id){
 const d=s.run,w=getOwner(d),p=d?.parties.find(a=>a.id===id);
 if(!w||!p||!commands[p.phase])return toast('Команда вже працює над цим');
 if(w.job)return toast('Спершу заверши поточну дію');
 if(w.tray&&w.tray!==id)return toast('Спочатку подай страву з таці');
 if(d.t<66)s.assist=false;
 w.direct=false;assign(w,d,p);save();notifyScene();tone()
}
function moveOwner(pos){
 const w=getOwner(s.run);
 if(!manual(s.run)||w.job||!walkable(pos.x,pos.y))return;
 const path=pathFor(w,pos);
 if(path){w.path=path;w.action='move';w.direct=true}
}
function steer(w,dt){
 const len=Math.hypot(drive.x,drive.z);
 if(!len)return false;
 w.action='walk';w.direct=true;w.path=[];w.facing=Math.atan2(drive.x,drive.z);
 const fits=(x,y)=>{
  for(const dx of [-.19,.19])for(const dy of [-.19,.19])if(!walkable(Math.round(x+dx),Math.round(y+dy)))return false;
  return true
 };
 const step=dt*2.85/Math.max(1,len);
 if(fits(w.x+drive.x*step,w.y))w.x+=drive.x*step;
 if(fits(w.x,w.y+drive.z*step))w.y+=drive.z*step;
 return true
}
function availableJob(w,d){
 const find=phase=>manual(d)&&s.self[phase]?null:d.parties.find(p=>p.phase===phase);
 if(w.role==='cook')return find('order');
 if(w.role==='wait')return find('ready')||find('ask')||find('dirty');
 if(w.role==='clean')return find('dirty');
 return nextTask(d)
}
function assign(w,d,p){
 p??=availableJob(w,d);if(!p)return;
 const own=w.role==='owner',phase=p.phase;
 const action={ask:'take',order:'cook',ready:'pickup',tray:'serve',dirty:'clear'}[phase];
 if(!action)return;
 const near=['take','serve','clear'].includes(action),where=targetFor(p);
 const path=w.role==='cook'?[where]:pathFor(w,where,near);
 if(!path)return;
 w.job=p.id;w.table=p.table;w.timer=0;w.path=path;w.action=action;
 p.phase=action==='pickup'?'pickup':action;
 if(action==='cook'){
  p.progress=0;p.boosted=false;
  w.time=cookTime(recipes[p.dish],p.n,w.rank)
 }
 if(own&&action==='serve')w.tray=null
}
function boostCooking(){
 const w=getOwner(s.run),p=s.run?.parties.find(a=>a.id===w?.job);
 if(!p||w.action!=='cook'||w.path.length||p.boosted)return;
 const [lo,hi]=skillWindow(recipes[p.dish]),ratio=w.timer/w.time;
 p.boosted=true;p.perfect=ratio>=lo&&ratio<=hi;
 w.timer+=w.time*(p.perfect?.35:.12);tone(p.perfect?'coin':'tap');
 floatAt(stationFor(p),p.perfect?'Ідеально! +3 за порцію':'Швидше на 12%')
}
function work(w,d,dt){
 const own=w.role==='owner';
 if(!w.job){
  if(own){
   if(manual(d)&&steer(w,dt))return;
   if(w.action==='move'&&!stepTo(w,dt,3.1))return;
   w.action='idle';
   if(manual(d))return
  }
  assign(w,d);return
 }
 if(!stepTo(w,dt,(own?3.15:2.6)+(w.rank-1)*.7))return;
 const done=()=>{w.action='idle';w.job=null;w.timer=0};
 if(w.action==='back'){done();return}
 const p=d.parties.find(a=>a.id===w.job);
 if(!p){done();return}
 const table=shiftFloor().byId.get(p.table);
 w.timer+=dt;
 w.facing=w.action==='cook'||w.action==='pickup'?Math.PI:table?Math.atan2(table.x-w.x,table.y-w.y):0;
 if(w.action==='take'){
  if(w.timer<.46)return;
  p.phase='order';floatAt(table,'Замовлено');done();return
 }
 if(w.action==='pickup'){
  if(w.timer<.18)return;
  if(own&&manual(d)){p.phase='tray';w.tray=p.id;w.facing=Math.atan2(table.x-w.x,table.y-w.y);done();return}
  w.action='serve';p.phase='serve';w.timer=0;w.path=pathFor(w,table,true)||[];return
 }
 if(w.action==='cook'){
  p.progress=Math.min(1,w.timer/w.time);
  if(w.timer<w.time)return;
  if(p.takeaway){
   const value=(p.price+(p.perfect?3:0))*p.n+(d.t<=d.offer.due?30:0);
   s.cash+=value;s.life.income+=value;d.sales+=value;
   d.orders[p.dish]=(d.orders[p.dish]||0)+p.n;
   d.offer.state='done';d.offer.earned=value;p.phase='gone';
   floatAt(pass(),'+'+value+' мон.');tone('coin')
  }else if(own&&manual(d)&&(s.self.ready||!d.workers.some(a=>a.role==='wait'))){
   p.phase='tray';w.tray=p.id;w.facing=Math.atan2(table.x-w.x,table.y-w.y);floatAt(stationFor(p),'На таці');tone()
  }else p.phase='ready';
  done();return
 }
 if(w.action==='serve'){
  if(w.timer<.4)return;
  p.phase='eat';p.since=d.t;p.wait=Math.max(0,d.t-p.born-(p.settling||0));floatAt(table,'Смачного!')
 }else if(w.action==='clear'){
  if(w.timer<(w.role==='clean'?.7:1.1)/w.rank)return;
  p.phase='gone'
 }
 if(own)done();
 else{w.action='back';w.path=route(w,kitchenSeat(w.id))||[]}
}

function acceptOffer(){
 const d=s.run,o=d?.offer;
 if(!o||o.state!=='open')return;
 const r=recipes[o.dish],extra=shortage(r,o.n);
 if(extra&&(!s.auto||extra>s.cash)){toast('Для цього замовлення поповни комору');return}
 s.cash-=extra;d.supply+=extra;
 for(const k of r.needs)s.stock[k]=Math.max(0,s.stock[k]-o.n);
 o.state='cooking';o.due=d.t+18;
 d.parties.unshift({id:++d.serial,takeaway:true,phase:'order',n:o.n,dish:o.dish,price:o.price});
 closePanel();save();notifyScene()
}
function tick(dt){
 const d=s.run;if(!d)return;
 // Урок не забирає час, поки гравець розглядається або читає підказку.
 if(!s.opening||s.assist||getOwner(d).job||!nextTask(d))d.t+=dt;
 if(level()>=11&&!s.opening&&!d.offer&&d.t>=15){
  const r=recipes[pick(s.menu)];
  d.offer={dish:r.id,n:3+s.day%3,price:r.price+4,state:'open'};
 }
 if(d.offer?.state==='open'&&d.t>49)d.offer.state='closed';
 if(d.arrived<d.count&&(s.opening?!d.parties.length:d.t>=d.next))arrive(d);
 const floor=shiftFloor();
 let taken;
 for(const p of d.parties){
  if(p.phase==='queue'){
   taken??=new Set(d.parties.filter(a=>a.phase!=='gone').map(a=>a.table));
   const preferred=p.kind==='regular'&&s.fans?.[p.name]?.table;
   let seat;
   for(const t of floor.tables){
    if(capacity(t)<p.n||taken.has(t.id))continue;
    if(t.id===preferred){seat=t;break}
    if(!seat||capacity(t)<capacity(seat)||capacity(t)===capacity(seat)&&dist(t,door())<dist(seat,door()))seat=t
   }
   if(!seat){
    if(d.t-p.born>(s.day===1?34:p.kind==='business'?10:14)+Math.min(6,comfort()))lose(p,s.pieces.some(a=>capacity(a)>=p.n)?'Черга':'Замалий стіл');
    continue
   }
   taken.add(seat.id);p.table=seat.id;p.phase='walk';p.path=[door(),...route(door(),seat,true)];p.stand=p.path.at(-1)
  }else if(p.phase==='walk'&&stepTo(p,dt,2.15)){
   p.phase='seating';p.settling=0
  }else if(p.phase==='seating'){
   p.settling+=dt;
   if(p.settling>=groupSeatTime(p))p.phase='choose'
  }else if(p.phase==='choose'){
   p.settling+=dt;
   if(p.settling<groupSeatTime(p)+chooseTime)continue;
   // У збереженнях попередньої версії інгредієнти могли вже списати при вході.
   if(p.dish==null&&!selectDish(p)){
    lose(p,'Немає продуктів');leaveTable(d,p);continue
   }
   p.phase='ask'
  }else if(p.phase==='eat'&&d.t-p.since>5.4)paid(p,floor.byId.get(p.table));
  else if(p.phase==='exit'&&stepTo(p,dt,2.25))p.phase='gone'
 }
 d.parties=d.parties.filter(a=>a.phase!=='gone');
 for(const w of d.workers)work(w,d,dt);
 if(d.arrived===d.count&&!d.parties.length)finishDay();
}
function finishDay(){
 const d=s.run;
 const weight=d.critic?5:0;
 const score=d.served?Math.max(1,(d.stars+d.miss*2+weight*(d.critic||0))/(d.served+d.miss+weight)):2;
 s.rating=+(s.rating*.65+score*.35).toFixed(2);
 const net=d.sales+d.tips-d.supply-d.wages-s.expenses-(campaigns[d.campaign]?.[1]||0);
 const rank=d.rank??level();
 const awards=settleGoals(d);
 const aid=Math.max(0,60-(s.cash-d.wages));
 s.cash+=aid-d.wages;
 s.last={rank,earnedRank:rankAt(s.xp),awards,reviews:d.reviews||[],goal:d.goal,campaign:d.campaign,extra:d.extra||0,takeaway:d.offer?.earned||0,day:s.day,net,aid,market:s.expenses,served:d.served,miss:d.miss,sales:d.sales,tips:d.tips,supply:d.supply,wages:d.wages,xp:d.xp,reasons:d.reasons,orders:d.orders};
 s.history.unshift(s.last);s.history.length=Math.min(7,s.history.length);
 s.campaign=null;s.opening=false;s.day++;s.special=null;s.expenses=0;s.run=null;save();tone(level()>rank?'level':'coin');openPanel('report');drawWorld();
}
