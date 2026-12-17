'use strict';
const $=id=>document.getElementById(id);
const E=CatPuzzle, key='edvault-catcity-1',modal=$('modal'),board=$('board');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse), (max-width:820px)').matches;
document.documentElement.classList.toggle('mobile',mobile);
const dirNames={left:'ліворуч',up:'вгору',right:'праворуч',down:'вниз'};
const arrow=d=>icon(d==='down'?'arrowDown':d);
const catName=v=>kittens[Math.log2(v)-1][0];
const dayKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
let mode='classic',sound=false,buddy=32,unlocked=8,games={},saveFailed=false;
let audioCtx,drag=null,frameTimer=null,bannerTimer=null,pending=[],dialogKind='';
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(!data)return;
  if(Object.hasOwn(E.modes,data.mode))mode=data.mode;
  sound=data.sound===true;
  if(Number.isInteger(data.unlocked)&&Number.isInteger(Math.log2(data.unlocked))&&data.unlocked>=8&&data.unlocked<=2048)unlocked=data.unlocked;
  if(data.buddy===32||Number.isInteger(data.buddy)&&Number.isInteger(Math.log2(data.buddy))&&data.buddy>=2&&data.buddy<=unlocked)buddy=data.buddy;
  for(const k of Object.keys(E.modes)){
   const g=data.games?.[k];
   if(!g||!E.valid(g.s,k))continue;
   games[k]={s:g.s,day:g.day,won:g.won===true,best:Number.isSafeInteger(g.best)?Math.max(g.s.score,g.best):g.s.score,
    history:Array.isArray(g.history)?g.history.slice(-50).filter(t=>E.valid(t,k)):[]}
  }
 }catch{}
}
let saveTimer=null;
function save(){
 clearTimeout(saveTimer);saveTimer=null;
 try{localStorage.setItem(key,JSON.stringify({mode,sound,buddy,unlocked,games}))}
 catch{
  if(!saveFailed){banner('Сховище недоступне. Прогрес залишиться до закриття вкладки.');saveFailed=true}
 }
}
// Пишемо історію між серіями свайпів. Перед згортанням вкладки записуємо одразу.
function saveTurn(){
 if(!mobile)return save();
 if(saveTimer===null)saveTimer=setTimeout(save,250)
}
function flush(){if(saveTimer!==null)save()}
window.addEventListener('pagehide',flush);
function newGame(){
 const day=dayKey(),seed=mode==='daily'?day:mode==='classic'&&!games.classic?17885:Math.floor(Math.random()*4294967296);
 const old=games[mode];
 games[mode]={s:E.start(mode,seed),day,best:old?.best||0,won:old?.day===day&&old?.won||false,history:[]}
}
const current=()=>games[mode];
const config=()=>E.modes[mode];
const state=()=>current().s;
function syncDay(){
 if(mode!=='daily'||current().day===dayKey())return false;
 stop();if(modal.open)modal.close();
 newGame();paint();save();banner('Новий день, нове поле');return true
}
function choose(k){
 stop();mode=k;
 if(!games[k]||k==='daily'&&games[k].day!==dayKey())newGame();
 paint();save();outcome()
}
function play(values){
 if(!sound||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume();
  values.forEach((freq,i)=>{
   const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime+i*.065;
   osc.frequency.value=freq;osc.type='sine';
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.066,t+.013);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
   osc.connect(gain);gain.connect(audioCtx.destination);osc.start(t);osc.stop(t+.24)
  })
 }catch{}
}
function banner(text){
 clearTimeout(bannerTimer);
 const el=$('banner');
 el.textContent=text;
 el.hidden=false;bannerTimer=setTimeout(()=>el.hidden=true,2400)
}
function xy(i){
 const n=config().size;
 const x=(i%n)*(100+spacing()),y=Math.floor(i/n)*(100+spacing());
 return mobile?'translate3d('+x+'%,'+y+'%,0)':'translate('+x+'%,'+y+'%)'
}
const spacing=()=>config().size===4?7:6;
function clearHint(){
 if(!hDirection)return;
 hDirection=null;
 $('hint').innerHTML=icon('hint')+'Підказка';
 $('hint').classList.remove('showHint');
 document.querySelector('#arrows .showHint')?.classList.remove('showHint')
}
let hDirection=null;
function paint(){
 clearHint();
 const {size:n}=config();
 const unit=100/(n+(n-1)*spacing()/100);
 board.style.setProperty('--tile',unit+'%');board.style.setProperty('--g',unit*spacing()/100+'%');board.style.setProperty('--n',n);
 $('cells').innerHTML='<i></i>'.repeat(n*n);
 $('buddy').innerHTML=cat(buddy,true);
 $('mode').innerHTML=icon('grid')+'<span>'+config().title+(mode==='daily'?'':' '+n+'×'+n)+'</span>'+icon('down');
 $('mode').setAttribute('aria-label','Режим · '+config().title+' '+n+' на '+n);
 $('instruct').textContent=matchMedia('(pointer:coarse)').matches?'Проведи пальцем по полю':'Керуй стрілками або свайпом';
 updateStats();renderTiles()
}
function updateStats(){
 const g=current();
 for(const [id,num] of [['score',g.s.score],['best',g.best]]){
  if($(id).textContent!==String(num)){$(id).textContent=num;$(id).classList.toggle('long',num>9999)}
 }
 const count=Math.log2(unlocked)+' / 11';
 if($('count').textContent!==count)$('count').textContent=count;
 $('undo').disabled=!g.history.length;
 $('daily').hidden=mode!=='daily';
 if(mode==='daily')$('daily').innerHTML='Ціль · '+config().goal+'<br> Ходів · '+(config().limit-g.s.moves);
 const over=E.status(g.s,mode)!=='playing';
 $('hint').disabled=over;
 $('arrows').querySelectorAll('button').forEach(b=>b.disabled=over)
}
function animate(el,frames,duration,easing='ease-out'){
 if(!el||reduce.matches||!el.animate)return;
 return el.animate(frames,{duration,easing})
}
// Під час руху зовнішній елемент змінює місце, а всередині нього котик стискається.
const prototypes=new Map();
let useSheet=false;
if(mobile){
 // Доки зображення не завантажилось, лишаємо звичайну векторну графіку.
 const sheet=new Image();
 sheet.onload=()=>{
  if(useSheet)return;
  useSheet=true;
  prototypes.clear();
  for(const tile of $('tiles').children){
   tile.querySelector('.kitten').outerHTML=tileArt(Number(tile.dataset.value),true)
  }
 };
 sheet.src='tiles.webp';
 useSheet=sheet.complete&&sheet.naturalWidth>0
}
function makeTile(v,i){
 if(!prototypes.has(v)){
  const node=document.createElement('div');
  node.className='tile';node.dataset.value=v;node.innerHTML=tileMarkup(v,useSheet);
  prototypes.set(v,node)
 }
 const tile=prototypes.get(v).cloneNode(true);
 tile.dataset.i=i;tile.style.transform=xy(i);return tile
}
function slideTiles(result,dir,ms){
 $('sparks').replaceChildren();
 let slide=null;
 const alongX=dir==='left'||dir==='right';
 const targets=new Map(result.paths.map(({from,to})=>[from,to]));
 for(const el of $('tiles').children){
  const from=+el.dataset.i,to=targets.get(from)??from;
  if(!mobile||result.merges.includes(to))el.classList.remove('merged','discovered');
  if(from!==to){
   el.style.transform=xy(to);
   el.style.zIndex='2';
   if(ms)slide=animate(el,[{transform:xy(from)},{transform:xy(to)}],ms,'cubic-bezier(.22,.07,.38,1)')
  }
  if(mobile||!ms||!result.merges.includes(to))continue;
  const cub=el.firstElementChild;
  const squeeze=alongX?'scale(.72,1.02)':'scale(1.02,.72)';
  animate(cub,[
   {transform:'none'},{transform:alongX?'scale(1.04,.97)':'scale(.97,1.04)',offset:.52},
   {transform:squeeze}
  ],ms,'ease-in');cub.style.transform=squeeze;
 }
 return {targets,slide}
}

// Верхня межа кількості частинок спільна для всіх пар одного ходу.
function burst(i,v,count,special){
 const fx=document.createElement('div');
 fx.className='burst';fx.style.transform=xy(i);
 if(mobile){
  // Зірки та сердечка рухаються разом в одному шарі.
  fx.classList.add('puff');
  $('sparks').append(fx);
  setTimeout(()=>fx.remove(),440);
  return
 }
 const [,light,color]=kittens[coatIndex(v)];
 fx.style.setProperty('--shine',color);
 fx.innerHTML='<span class="ring"></span>';
 const amount=Math.min(special?12:8,Math.floor(24/count));
 const duration=special?620:460;
 const n=config().size;
 const offset=(cell,distance)=>{
  if(cell===0)distance=Math.max(distance,-.55);
  if(cell===n-1)distance=Math.min(distance,.59);
  return distance*100+'%'
 };
 for(let j=0;j<amount;j++){
  const angle=(j/amount+.06+i*.17)*Math.PI*2;
  const d=(j%2 ? .64 : .79)*(special?1.18:1);
  const a=document.createElement('span');
  const heart=(j===1&&count<=3)||(special&&j===7);
  a.className=heart?'heart':j%3?'glint':'dust';
  a.style.color=heart?'#ff83ac':['#fff8b5',light,'#ffce55','#fff'][j%4];
  a.style.setProperty('--dx',offset(i%n,Math.cos(angle)*d));
  a.style.setProperty('--dy',offset(Math.floor(i/n),Math.sin(angle)*d));
  a.style.setProperty('--angle',(j%2?-24:29)+'deg');
  a.style.setProperty('--wait',j%3*21+'ms');
  fx.append(a)
 }
 fx.style.setProperty('--duration',duration+'ms');
 $('sparks').append(fx);
 // Очищення працює і при переході в іншу вкладку або вимкненні анімацій.
 setTimeout(()=>fx.remove(),duration+85)
}
function cheer(result,discovery){
 const hero=$('buddy').firstElementChild;
 const large=discovery||result.merges.length>1;
 const tilt=result.merges[0]%2?1:-1;
 const jump=large?15:8;
 const length=large?520:390;
 if(!reduce.matches){
  for(const old of hero.getAnimations?.()||[])old.cancel();
  animate(hero,[
   {transform:'none'},
   {transform:'translateY(4%) scale(1.06,.90)',offset:.13},
   {transform:`translateY(-${jump}%) rotate(${tilt*7}deg) scale(.98,1.07)`,offset:.39},
   {transform:'translateY(2%) scale(1.05,.95)',offset:.7},
   {transform:'none'}
  ],length);
  if(!mobile)hero.querySelectorAll('.mitten').forEach((el,k)=>{
   animate(el,[{transform:'none'},{transform:'translateY(-8px)',offset:k ? .52 : .36},{transform:'none'}],length)
  });
  if(discovery)animate($('album'),[{transform:'none'},{transform:'scale(1.09) rotate(-3deg)'},{transform:'none'}],420)
 }
 play(discovery?[523,659,784,1047]:large?[440,554,659]:[392,523]);
 if(reduce.matches)return;
 document.querySelector('.gain')?.remove();
 const tip=document.createElement('span');
 tip.className='gain';tip.textContent='+'+result.gain;
 $('score').parentElement.append(tip);
 const anim=animate(tip,[{transform:'translateY(0)'},{transform:'translateY(-42px)',opacity:0}],680);
 if(anim)anim.onfinish=()=>tip.remove();else tip.remove()
}
function renderTiles(result,targets,discovery){
 const layer=$('tiles'),settled=new Set(),reuse=new Map();
 if(!result)layer.replaceChildren();
 // Залишаємо в DOM усі плитки, які не злились, навіть якщо вони проїхали через іншу пару.
 for(const el of Array.from(layer.children)){
  const i=targets.get(+el.dataset.i)??+el.dataset.i;
  if(result.merges.includes(i)){
   if(mobile&&useSheet&&!reuse.has(i))reuse.set(i,el);
   else el.remove();
   continue
  }
  if(i!==+el.dataset.i){el.style.zIndex='';el.dataset.i=i}
  settled.add(i)
 }
 state().board.forEach((v,i)=>{
  if(!v||settled.has(i))return;
  let el=reuse.get(i);
  if(el){
   // На телефоні змінюємо зображення й число, не перебудовуючи плитку.
   const cub=el.firstElementChild;
   cub.spawn?.cancel();
   el.dataset.i=i;el.dataset.value=v;el.style.zIndex='';
   cub.firstElementChild.style.backgroundPosition=tilePosition(v);
   cub.lastElementChild.style.fontSize=tileSize(v);
   cub.lastElementChild.textContent=v
  }else{
   el=makeTile(v,i);layer.append(el)
  }
  // Коли наступний рух уже в черзі, не запускаємо ефект, який одразу перерветься.
  if(!result||reduce.matches||pending.length)return;
  if(i===result.spawned){
   el.firstElementChild.spawn=animate(el.firstElementChild,[{transform:'scale(.43)',opacity:.15},{transform:'scale(1.04)',offset:.72},{transform:'scale(1)'}],180);
   return
  }
  const special=discovery&&v===unlocked;
  el.classList.add('merged');
  if(special)el.classList.add('discovered');
  if(!mobile||special||result.merges.indexOf(i)<3)burst(i,v,result.merges.length,special)
 });
 board.setAttribute('aria-label',config().size+' на '+config().size+'. '+state().board.map(x=>x||'пусто').join(', '));
 $('spoken').textContent='Рахунок '+state().score+'. Найбільша плитка '+Math.max(...state().board)
}
$('tiles').addEventListener('animationend',event=>{
 if(event.animationName==='land')event.target.parentElement.classList.remove('merged','discovered')
});
function stop(){
 clearTimeout(frameTimer);frameTimer=null;pending=[];drag=null;
 $('banner').hidden=true;$('sparks').replaceChildren();
 document.querySelectorAll('.gain').forEach(el=>el.remove())
}
function undo(){
 if(syncDay()||!current().history.length)return;
 stop();current().s=current().history.pop();save();paint();play([495,370])
}
function turn(dir){
 if(modal.open||syncDay())return;
 if(frameTimer!==null){if(pending.length<3)pending.push(dir);return}
 clearHint();
 const g=current(),r=E.move(g.s,mode,dir);
 $('banner').hidden=true;
 if(!r){
  if(E.status(g.s,mode)!=='playing')return outcome();
  // Заблокований напрямок не має зупиняти наступні свайпи з черги.
  if(pending.length)return turn(pending.shift());
  const dx=dir==='left'?-4:dir==='right'?4:0,dy=dir==='up'?-4:dir==='down'?4:0;
  animate($('tiles'),[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],145);return
 }
 g.history.push(g.s);if(g.history.length>50)g.history.shift();
 g.s=r.state;g.best=Math.max(g.s.score,g.best);
 const max=Math.max(...g.s.board),discovery=max>unlocked&&max<=2048;
 if(discovery)unlocked=max;
 if(E.status(g.s,mode)==='won')g.won=true;
 updateStats();
 const ms=reduce.matches?0:pending.length?88:r.gain?132:112;
 const {targets,slide}=slideTiles(r,dir,ms);
 saveTurn();
 if(!r.gain)play([310]);
 function finish(){
  frameTimer=null;
  const ended=E.status(g.s,mode)!=='playing';
  if(ended)pending=[];
  renderTiles(r,targets,discovery);
  if(r.gain&&(!pending.length||discovery))cheer(r,discovery);
  if(discovery)banner('+ '+catName(max));
  if(ended){
   // Даємо побачити останнє злиття перед появою вікна з результатом.
   if(r.gain&&!reduce.matches){
    frameTimer=setTimeout(()=>{frameTimer=null;outcome()},470)
   }else outcome();
   return
  }
  if(pending.length)turn(pending.shift())
 }
 // Об’єднуємо плитки на останньому кадрі руху, навіть коли екран пропустив кадр.
 if(!slide){finish();return}
 const settle=()=>{
  if(frameTimer!==fallback)return;
  clearTimeout(fallback);finish()
 };
 const fallback=setTimeout(settle,ms+250);
 frameTimer=fallback;
 slide.finished.then(settle,settle)
}
function toolLabel(el,k,title){
 el.innerHTML=icon(k);el.title=title;el.setAttribute('aria-label',title)
}
function updateTools(){
 toolLabel($('audio'),sound?'sound':'mute',sound?'Вимкнути звук':'Увімкнути звук');
 const full=document.fullscreenElement;
 $('expand').hidden=!document.fullscreenEnabled;
 toolLabel($('expand'),full?'exit':'fullscreen',full?'Вийти з повного екрана':'На весь екран')
}
function popup(kind,title,content,close=true){
 drag=null;pending=[];dialogKind=kind;
 modal.innerHTML=(close?'<button class="round" data-action="close" aria-label="Закрити">'+icon('close')+'</button>':'')+
  '<h2 id="heading">'+title+'</h2>'+content;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
const button=(label,act,primary=false)=>'<button class="press '+(primary?'gold':'')+'" data-action="'+act+'">'+label+'</button>';
const mini=v=>'<div class="mini"><div class="tile">'+tileMarkup(v,useSheet)+'</div></div>';
function outcome(){
 const status=E.status(state(),mode);
 if(status==='playing')return false;
 const won=status==='won',daily=mode==='daily',top=Math.max(...state().board);
 const title=won?(daily?'Виклик виконано!':'Це 2048!'):daily&&state().moves>=config().limit?'Ходи закінчилися':'Поле заповнене';
 const message=won?(daily?'Є котик 128! Завтра буде нове поле.':'У місті засяяло Сонце! Продовжуй об’єднувати плитки, щоб перевершити рекорд.'):
  'Найбільший котик — '+top+'. '+(current().history.length?'Можна повернутися на один хід і спробувати інший напрямок.':'Почни нову партію.');
 popup('end',title,'<div class="portrait">'+cat(top,true)+'</div><div class="result"><span><small>Рахунок</small>'+state().score+'</span><span><small>Ходи</small>'+state().moves+'</span></div><p>'+message+'</p>'+
  (won&&!daily?button('Грати далі','continue',true):!won&&current().history.length?button('Скасувати останній хід','undo',true):'')+
  button(daily?'Спробувати ще раз':'Нова гра','reset',won&&daily)+button('Інші режими','mode'),false);
 return true
}
function activeDialog(kind){
 const cfg=config();
 if(kind==='help')popup(kind,'Як грати',
  '<div class="rules">'+mini(2)+'+'+mini(2)+'='+mini(4)+'</div>'+
  '<p>Проведи по полю пальцем або мишею. На клавіатурі натискай стрілки чи WASD. Усі котики разом посунуться в обраному напрямку.</p>'+
  '<p>Два однакові котики стають одним. Його число додається до рахунку. Після вдалого ходу на полі з’явиться 2 або 4.</p>'+
  '<p><b>Мета · '+cfg.goal+'</b>'+(cfg.limit?' за '+cfg.limit+' ходів':' на одній плитці')+'. Якщо вільних місць і пар не залишилося, можна скасувати останній хід.</p>'+
  '<p>Натисни на котика над полем, щоб вибрати улюбленця з колекції.</p>'+button('Зрозуміло','close',true));
 if(kind==='album')popup(kind,'Колекція · '+Math.log2(unlocked)+' / 11',
  '<p>З’єднуй пари та відкривай нових котиків. Вибери, хто визиратиме над полем.</p><div class="pets">'+
  kittens.slice(0,11).map(([name],i)=>{
   const v=2**(i+1);
   return v>unlocked?'<button disabled aria-label="Відкриється на '+v+'">'+icon('lock')+v+'</button>':
    '<button data-action="cat-'+v+'" aria-pressed="'+(buddy===v)+'">'+mini(v)+'<small>'+name+'</small></button>'
  }).join('')+(buddy!==32&&unlocked<32?'<button data-action="cat-32" class="host">'+cat(32,true)+'<small>Рижик</small></button>':'')+'</div>'+button('Готово','close',true));
 if(kind==='mode')popup(kind,'Режим гри','<div class="modes">'+Object.entries(E.modes).map(([k,v])=>{
  const note=k==='daily'?('Збери '+v.goal+' за '+v.limit+' ходів'+(games.daily?.day===dayKey()&&games.daily.won?' · виконано':'')):k==='classic'?'Збери 2048 на полі 4×4':'Більше місця на полі 5×5';
  return '<button data-action="mode-'+k+'" aria-pressed="'+(mode===k)+'">'+mini(({classic:2,cozy:4,daily:8})[k])+'<span>'+v.title+'<small>'+note+'</small></span>'+(mode===k?icon('check'):'')+'</button>'
 }).join('')+'</div><p>У кожному режимі своя партія. Виклик оновлюється щодня опівночі.</p>');
 if(kind==='restart')popup(kind,'Нова гра?','<p>Поточну партію в режимі «'+cfg.title+'» буде завершено. Рекорд і колекція залишаться.</p>'+button('Почати спочатку','reset',true)+button('Продовжити гру','close'));
}
function action(k){
 if(k==='audio'){sound=!sound;updateTools();play([440,660]);save();return}
 if(k==='expand'){
  const task=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  task.catch(()=>banner('Повний екран недоступний'));return
 }
 if(syncDay())return;
 if(k==='close'){modal.close();return}
 if(k==='undo'){if(modal.open)modal.close();undo();return}
 if(k.startsWith('move-'))return turn(k.slice(5));
 if(k.startsWith('mode-')){modal.close();choose(k.slice(5));return}
 if(k.startsWith('cat-')){buddy=Number(k.slice(4));save();$('buddy').innerHTML=cat(buddy,true);modal.close();play([392,523]);return}
 if(k==='continue'){state().continued=true;modal.close();save();paint();outcome();return}
 if(k==='reset'||k==='restart'&&!state().moves){
  if(modal.open)modal.close();stop();newGame();paint();save();play([392,523]);return
 }
 if(k==='hint'){
  if(frameTimer!==null)return;
  const h=E.hint(state(),mode);
  if(!h)return outcome();
  clearHint();hDirection=h.dir;
  $('hint').innerHTML=arrow(h.dir)+dirNames[h.dir];
  $('hint').classList.add('showHint');
  document.querySelector('[data-action="move-'+h.dir+'"]').classList.add('showHint');
  $('spoken').textContent='Спробуй хід '+dirNames[h.dir]+(h.gain?' · +'+h.gain:'');return
 }
 activeDialog(k)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');
 if(b&&!b.disabled)action(b.dataset.action)
});
modal.addEventListener('cancel',e=>{if(dialogKind==='end')e.preventDefault()});
modal.addEventListener('close',()=>{if(!modal.open&&E.status(state(),mode)!=='playing'&&dialogKind!=='end')outcome()});
modal.addEventListener('click',e=>{
 if(e.target!==modal||dialogKind==='end')return;
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
});
document.addEventListener('keydown',e=>{
 if(e.altKey)return;
 const back=(e.metaKey||e.ctrlKey)&&e.code==='KeyZ'&&!e.shiftKey;
 if(back&&(!modal.open||dialogKind==='end')){e.preventDefault();if(current().history.length&&!e.repeat)action('undo');return}
 if(e.metaKey||e.ctrlKey||modal.open)return;
 const dir={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',KeyA:'left',KeyW:'up',KeyS:'down',KeyD:'right'}[e.code];
 if(dir){e.preventDefault();if(!e.repeat)turn(dir)}
});
// За виразного свайпу реагуємо ще під пальцем. Короткі жести уточнюємо при відпусканні.
function swipe(e,released){
 if(!drag||drag.id!==e.pointerId)return;
 const {x,y,threshold}=drag,dx=e.clientX-x,dy=e.clientY-y;
 const far=Math.max(Math.abs(dx),Math.abs(dy)),near=Math.min(Math.abs(dx),Math.abs(dy));
 if(released)drag=null;
 if(far<threshold||(!released&&(far<near*1.25||far<threshold*1.25)))return;
 drag=null;
 turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))
}
board.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0){drag=null;return}
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,threshold:Math.max(14,board.clientWidth*.042)};
 try{board.setPointerCapture(e.pointerId)}catch{}
};
board.onpointermove=e=>{if(e.pointerType==='touch')swipe(e,false)};
board.onpointerup=e=>swipe(e,true);
board.onlostpointercapture=board.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
board.oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',()=>{drag=null;pending=[]});
document.addEventListener('visibilitychange',()=>{if(document.hidden){drag=null;pending=[];flush()}else syncDay()});
document.addEventListener('fullscreenchange',updateTools);
$('landscape').innerHTML=catPalette()+skyline();
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('star').innerHTML=medal('star');$('cup').innerHTML=medal('best');
$('arrows').innerHTML=E.directions.map(d=>'<button data-action="move-'+d+'" aria-label="Хід '+dirNames[d]+'">'+arrow(d)+'</button>').join('');
read();updateTools();choose(mode)
