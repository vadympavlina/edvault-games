// Модель без графіки. Перевіряємо маршрути, економіку, рецепти й автозбереження.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(new URL('../basil/'+file+'.js',import.meta.url),'utf8');
const ui=read('ui');
const code=[read('sim'),read('career'),read('journey'),
 ui.slice(ui.indexOf('const includedRecipes='),ui.indexOf('function equipmentPage')),
 ui.slice(ui.indexOf('function pay('),ui.indexOf("document.addEventListener('click'"))].join('\n');
let storage=null;
const localStorage={getItem:()=>storage,setItem:(k,val)=>storage=val};
const stub=()=>{};
const env={structuredClone,stub,assert,console,localStorage,activePanel:'',menuFilter:'',collection:0,fitting:-1,inspected:null,
 toast:stub,tone:stub,fitCam:stub,notifyScene:stub,drawWorld:stub,openPanel:stub,closePanel:stub,floatAt:stub};
function test(){
 let seed=45;
 Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function shift(){
  startDay();assert.ok(s.run);
  const rank=level();
  for(let i=0;s.run&&i<5000;i++){
   tick(.1);
   if(s.run?.offer?.state==='open'&&rank>=11)acceptOffer();
   if(s.run&&rank<11)assert.equal(s.run.offer,null)
  }
  assert.equal(s.run,null);
  assert.ok(s.cash>=0&&s.last.served>0);
  assert.ok(s.last.reviews.length);
  assert.equal(loadGame().xp,s.xp)
 }
 function add(type,x,y,r=0){
  const item={type,x,y,r,id:++s.seq};
  assert.equal(placement(item),'');
  assert.ok(pay(pieces[type][1]));
  s.pieces.push(item)
 }
 s=fresh('Щавель');s.assist=true;
 assert.equal(level(),1);
 shift();
 assert.equal(level(),2);
 assert.equal(s.cash,76);
 transact('equip','stove');
 assert.equal(s.gear.length,0);
 add('t2',1,2);shift();
 assert.equal(level(),3);
 const track=[];
 const nextTables=[['t2',4,3,1],['t4',6,3],['t4',2,5,1],['t4',7,5],['t4',5,6],['t4',8,8],['t4',2,9]];
 for(let j=0;level()<20&&j<70;j++){
  const rank=level();
  for(const [k,a] of Object.entries(gear)){
   if(rank<a[3]){transact('equip',k);assert.ok(!equipped(k))}
   else if(!equipped(k)&&s.cash>=a[2])transact('equip',k)
  }
  for(const [k,min] of Object.entries(roleLevel)){
   if(rank<min){transact('hire',k);assert.ok(!s.staff.some(a=>a.role===k))}
   else if(!s.staff.some(a=>a.role===k)&&s.cash>=team[k][2])transact('hire',k)
  }
  if(rank>=4&&!comfort()&&s.cash>=35)add('fig',0,4);
  if(rank>=14&&s.staff[0]?.rank===1)transact('train',0);
  if(rank>=17&&!s.stories?.includes(17))transact('promo','taste');
  transact('expand');
  for(const t of nextTables){
   const [type,x,y,r=0]=t;
   if(s.pieces.some(a=>at(a,{x,y}))||tableCount()>=tableLimit()||s.cash<pieces[type][1]||rank<pieceLevel(type)||placement({type,x,y,r}))continue;
   add(...t)
  }
  shift();
  if(rank!==level())track.push([s.day,level()])
 }
 console.log('День та рівень',JSON.stringify(track),'Каса',s.cash,'Гості',s.life.served,'Завдання',s.stories);
 assert.equal(level(),20);
 assert.equal(track.length,17);
 assert.ok(s.trophy&&s.fans&&s.stories.includes(11)&&s.stories.includes(17));
 assert.equal(s.expand,4);
 assert.equal(s.gear.length,5);
 assert.equal(s.staff.length,3);
 assert.ok(s.cash>=branchFee);
 const cash=s.cash;
 createBranch({preventDefault:stub,target:{querySelector:()=>({value:'Кріп'})}});
 assert.equal(s.name,'Кріп');assert.equal(level(),1);
 s=loadGame();switchBranch();
 assert.equal(s.name,'Щавель');assert.equal(s.cash,cash-branchFee);
 assert.equal(s.other.name,'Кріп');assert.equal(s.other.other,undefined);
 for(const step of journey){
  s.xp=step.xp;
  assert.equal(level(),step.n);
  assert.equal(toolOpen('staff'),step.n>=6);
  assert.equal(toolOpen('menu'),step.n>=3)
 }
 const old=fresh('Попередній');
 delete old.career;old.opening=false;old.expand=2;old.gear=['stove','grill'];
 restoreCareer(old);
 assert.ok(rankAt(old.xp)>=16)
}
runInNewContext(code+'\n('+test.toString()+')()',env);
