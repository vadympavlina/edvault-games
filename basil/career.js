// Сумарні пороги XP. Рівень фіксуємо на початку зміни, відкриття показуємо у звіті.
const journey=[
 [0,'Перший день','Один столик і томатний салат. Прийми першого гостя, а потім пару.','board','event'],
 [15,'Перший прибуток','Додай другий столик. У «Дизайні» вибери стіл, потім зелену клітинку.','build','tables'],
 [40,'Маленька кухня','Придбай плиту з рецептами брускети й пасти. Тепер можна планувати меню та запаси.','stove','equipment'],
 [85,'Домашній затишок','Квіти, рослини й килими додають затишку. Гості довше чекають на вільне місце.','leaf','plants'],
 [155,'Кавовий аромат','Кавомашина відкриє еспресо. Вивчи капучино й обери напій стравою дня.','coffee','equipment'],
 [245,'Перший працівник','Найми офіціанта. Він приймає замовлення, подає страви й прибирає.','staff','staff'],
 [350,'Більше гостей','Розшир зал до 9 × 7. З’являться сімейні столи й нові меблі.','grow','equipment'],
 [485,'Італійський настрій','Придбай піч для піци. Спробуй вчасно вийняти піцу й отримати кращі чайові.','oven','equipment'],
 [640,'Власний стиль','Комбінуй підлогу, шпалери, освітлення й готові стилі залу.','build','build'],
 [835,'Справжнє бістро','Найми кухаря, відкрий більший зал і поглянь на оновлену вивіску.','cook','staff'],
 [1070,'Обід із собою','Під час зміни прийми окреме замовлення. Встигни за 18 секунд для бонусу.','tag','event'],
 [1350,'Солодке життя','Придбай морозильник. Ягідне джелато, пломбір і торти поповнять меню.','cold','equipment'],
 [1670,'Улюблене місце','Постійні гості пам’ятають улюблений стіл і страву. Поглянь у книгу гостей.','owner','guests'],
 [2030,'Велика команда','Навчай команду та наймай помічника для прибирання столів.','staff','staff'],
 [2430,'Літня тераса','Добудуй відкриту терасу. Розстав столики на дощатій підлозі для додаткових чайових.','sun','equipment'],
 [2860,'Вечірнє меню','Придбай гриль і приготуй лосося із зеленню.','grill','equipment'],
 [3330,'Популярний заклад','Запускай рекламу або влаштуй вечір дегустації на наступну зміну.','gift','promo'],
 [3850,'Ресторан','Розшир ресторан до 13 × 12 і запроси більше компаній.','grow','equipment'],
 [4420,'Висока кухня','Вивчи авторські рецепти й прикрась зал мармуром та акваріумом.','menu','menu'],
 [5050,'Майстер ресторанної справи','Відкрий друге бістро. Обидва заклади матимуть окремі зали, бюджети та команди.','grow','branch']
].map(([xp,title,copy,art,target],i)=>({xp,title,copy,art,target,n:i+1}));
const rankAt=xp=>journey.filter(step=>step.xp<=xp).length;
function progress(){
 const now=journey[level()-1],next=journey[level()];
 const pct=next?Math.min(100,100*(s.xp-now.xp)/(next.xp-now.xp)):100;
 return {now,next,pct,label:next?s.xp+' / '+next.xp+' XP':'Майстер · '+s.xp+' XP'}
}
const roleLevel={wait:6,cook:10,clean:14};
const toolLevel={build:2,grow:2,report:1,menu:3,stock:3,staff:6,guests:13,promo:17,equipment:3};
const areas={tables:2,placed:2,plants:4,rugs:4,furniture:7,decor:7,look:9,floor:9,wall:9,kitchen:9,windows:9,lamps:9};
const pieceLevel=k=>({t1:2,t2:2,t3:6,t4:7,oak2:7,oak4:7,booth:9,bistro:19,case:7,aquarium:19,record:12,
 fig:4,pot:4,flowers:4,palm:4,cactus:4,boxwood:4,olive:4,carpet:4,round:4,tile:4,lantern:9,lamp:9,shade:9})[k]||7;
const toolOpen=k=>level()>=(toolLevel[k]||1);
const tableCount=()=>s.pieces.filter(capacity).length;
const tableLimit=()=>s.expand?[0,7,9,12,18][s.expand]:level()<2?1:level()<4?2:level()<6?3:4;
const terraceRow=()=>s.expand>=3?depth()-3:Infinity;
const welcomeFoods={stove:[0,1],coffee:[13],oven:[5],cold:[7],grill:[9]};
const premium=[8,21,24];
for(const r of recipes){
 r.level=premium.includes(r.id)?19:Math.max(gear[r.gear][3],r.level);
 if(welcomeFoods[r.gear]?.includes(r.id))r.fee=0
}
// Підвищуємо ранг старих збережень до рівня придбаних можливостей.
function restoreCareer(v){
 if(v.career)return;
 const min=Math.max(v.day>1?2:1,1+Math.min(19,Math.floor(v.xp/75)),[1,7,10,15,18][v.expand],
  ...v.gear.map(k=>gear[k][3]),...v.staff.map(a=>a.rank>1?14:roleLevel[a.role]),
  ...v.learned.map(id=>recipes[id].level),...v.pieces.map(p=>p.style?Math.max(9,pieceLevel(p.type)):pieceLevel(p.type)),
  v.run?.offer?11:1);
 if(!v.opening)v.xp=Math.max(v.xp,journey[min-1].xp);
 if(v.run)v.run.rank=rankAt(v.xp);
 if(v.life.served>=100)v.trophy=true;
 v.career=true
}
restoreCareer(s);
const stories=[
 [2,'Постав другий столик',()=>tableCount()>=2,5],
 [3,'Придбай плиту',()=>s.gear.includes('stove'),20],
 [4,'Додай затишку в залі',()=>comfort()>=2,10],
 [5,'Подай першу каву',d=>soldFrom(d,'coffee'),15],
 [6,'Найми офіціанта',()=>s.staff.some(a=>a.role==='wait'),20],
 [7,'Розшир зал',()=>s.expand>0,25],
 [8,'Спечи першу піцу',d=>soldFrom(d,'oven'),25],
 [9,'Створи власний інтер’єр',()=>s.design.trim||s.design.wall!==7||s.design.floor!==0,25],
 [10,'Найми кухаря',()=>s.staff.some(a=>a.role==='cook'),30],
 [11,'Виконай замовлення з собою',d=>d.offer?.earned,30],
 [12,'Подай перший десерт',d=>soldFrom(d,'cold'),30],
 [13,'Прийми постійного гостя',d=>d.regular,35],
 [14,'Підвищ ранг працівника',()=>s.staff.some(a=>a.rank>1),35],
 [15,'Обслужи гостей на терасі',d=>d.outside,40],
 [16,'Подай страву з гриля',d=>soldFrom(d,'grill'),40],
 [17,'Проведи рекламну акцію',d=>d.campaign,45],
 [18,'Відкрий найбільший зал',()=>s.expand===4,45],
 [19,'Подай авторську страву',d=>premium.some(i=>d.orders[i]),50]
];
const soldFrom=(d,k)=>Object.keys(d.orders).some(i=>recipes[i].gear===k);
function dailyGoal(){
 const n=Math.min(14,3+tableCount()+Math.floor(level()/3));
 if(s.day%3===0)return ['Збери чайові',Math.max(3,n*2),'tips',15+level()];
 if(s.day%3===1)return ['Зароби на продажах',n*15,'sales',15+level()];
 return ['Обслужи гостей',n,'served',15+level()]
}
function settleGoals(d){
 const awards=[];
 if(!s.opening&&d.goal){
  const [name,target,key,prize]=d.goal;
  if(d[key]>=target){s.cash+=prize;awards.push(name+' · +'+prize+' мон.')}
 }
 s.stories??=[];
 for(const [at,title,done,xp] of stories){
  if(at>d.rank||s.stories.includes(at)||!done(d))continue;
  s.stories.push(at);s.xp+=xp;d.xp+=xp;awards.push(title+' · +'+xp+' XP')
 }
 if(!s.trophy&&s.life.served>=100){s.trophy=true;awards.push('100 гостей · золота гілочка на вивісці')}
 return awards
}
const visitors={
 neighbor:'Місцеві гості',student:'Студентський обід',business:'Діловий обід',family:'Родина',tourist:'Туристи',regular:'Постійний гість',critic:'Критик'
};
const regulars=[['Марія',5],['Данило',9],['Олеся',12]];
function guestProfile(d,n){
 let kind='neighbor',name=pick(['Ірина','Богдан','Софія','Олесь','Анна','Роман','Леся','Тарас']),look=Math.floor(Math.random()*16);
 if(s.opening){name=d.arrived?'Олег і Софія':'Марія';look=d.arrived?2:5}
 else{
  kind=n>=3?'family':pick(['student','business','tourist','neighbor']);
  if(level()>=10&&s.day%4===0&&d.arrived===1)kind='critic';
  if(level()>=13&&!d.arrived){
   kind='regular';[name,look]=regulars[s.day%regulars.length]
  }
 }
 return {kind,name,look}
}
function preference(p,r){
 if(p.kind==='regular'&&s.fans?.[p.name]?.dish===r.id)return 100;
 if(p.kind==='student')return (20/s.prices[r.id])**3;
 if(p.kind==='tourist'&&specialId()===r.id)return 5;
 return 1
}
function review(d,p,stars,text){
 d.reviews??=[];
 d.reviews.push({name:p.name||'Гість',kind:p.kind||'neighbor',stars:Math.round(stars),text})
}
function guestFeedback(d,p,t,stars){
 const favorite=s.fans?.[p.name],regular=p.kind==='regular';
 const text=p.wait>20?'Смачно, але замовлення довелося довго чекати.':
  p.priceRatio>1.25?'Для мене тут трохи задорого.':
  p.perfect?'Ідеальне приготування! Було дуже смачно.':
  regular&&favorite?.table===t.id?'Дякую за мій улюблений столик!':
  regular&&favorite?.dish===p.dish?'Тут пам’ятають мою улюблену страву!':
  p.kind==='business'&&p.wait<13?'Встигну на зустріч! Дякую за швидкість.':
  p.kind==='tourist'&&p.special?'Страва дня варта подорожі.':
  t.y>=terraceRow()?'Як гарно на терасі!':
  s.opening&&p.n===2?'Ми вдвох чудово пообідали. Вітаємо з відкриттям!':
  !s.gear.includes('coffee')&&s.day>1&&p.kind==='business'?'До обіду хотілося б іще кави.':
  p.kind==='family'?'Наша родина чудово провела час. Дякуємо!':
  p.kind==='student'?'Смачно й по кишені. Зайду ще після занять.':
  p.kind==='critic'?'Добра кухня, злагоджена подача. Рекомендую!':
  'Мій вибір — '+recipes[p.dish].name.toLowerCase()+'. Завітаю ще!';
 review(d,p,stars,text);
 if(regular){
  s.fans??={};d.regular=true;
  s.fans[p.name]={visits:(favorite?.visits||0)+1,table:favorite?.table&&s.pieces.some(a=>a.id===favorite.table)?favorite.table:t.id,dish:favorite?.dish??p.dish}
 }
 if(t.y>=terraceRow())d.outside=true;
 if(p.kind==='critic')d.critic=stars
}
const campaigns={ad:['Реклама в місті',55,'Три додаткові компанії завітають сьогодні.'],taste:['Вечір дегустації',75,'За кожну порцію страви дня гості доплатять 12 монет.']};
const season=()=>Math.floor((s.day-1)/8)%4;
const weather=()=>s.day%4===0?(season()===3?'Сніг':'Дощ'):['Весна','Літо','Осінь','Зима'][season()];
