'use strict';
const G=BlockGame,$=id=>document.getElementById(id),act=k=>document.querySelector('[data-act="'+k+'"]');
const board=$('board'),dialog=$('dialog'),motion=matchMedia('(prefers-reduced-motion:reduce)');
const paths={
 back:'M19 12H5m6-6-6 6 6 6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1',
 paint:'M12 2a10 10 0 1 0 0 20q4 0 2-4t3-4q5 0 5-4Q21 2 12 2ZM7 12v.4M10 7v.4M16 8v.4',
 sound:'M11 4 6 9H3v6h3l5 5zM15 9q3 3 0 6m3-9q6 6 0 12',
 mute:'M11 4 6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 undo:'M10 5 3 11l7 6M4 11h9q8 0 8 9',bulb:'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM12 17v-5l3-3m-3 3L9 9',
 reset:'M4 10a8 8 0 1 1 1.4 7M4 4v6h6',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
 day:'M7 2v4m10-4v4M3 9h18M4 4h16q1 0 1 1v15q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM9 15l2 2 4-5'
};
const medals={
 star:'<path fill="#ec7f14" d="M17 7Q20 1 23 7l4 8 9 1q5 1 1 6l-6 6 1 8q0 5-4 3l-8-4-8 4q-5 2-4-3l1-8-7-7q-3-4 2-5l9-1Z"/><path fill="#ffda38" d="M17 4Q20-2 23 4l4 8 9 1q5 1 1 6l-6 6 1 8q0 5-4 3l-8-4-8 4q-5 2-4-3l1-8-7-7q-3-4 2-5l9-1Z"/><path d="M14 14l5-9" stroke="#fff7ae" stroke-width="3.5" stroke-linecap="round"/>',
 cup:'<path d="M11 9H3q0 15 12 14m14-14h8q0 15-12 14" stroke="#ffbb35" stroke-width="4" fill="none"/><path fill="#e5892a" d="M17 21h6v10q8 0 8 6H9q0-6 8-6z"/><path fill="#ffcb36" d="M8 6h24q1 21-12 21T8 6"/><rect x="6" y="4" width="28" height="5" rx="2" fill="#fff19f"/><path fill="#e98227" d="m20 10 2 4 4 1-3 3 .5 4-3.5-2-3.5 2 .5-4-3-3 4-1z"/><rect x="9" y="35" width="22" height="3" rx="1.5" fill="#ffdb40"/>'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 '+(medals[k]?'40 40':'24 24')+'">'+(medals[k]||'<path d="'+paths[k]+'"/>')+'</svg>';
const icon=k=>'<i>'+svg(k)+'</i>';
const title=mode=>mode==='classic'?'Класика':'Виклик дня';
const themeNames={space:'Космос',lagoon:'Лагуна',berry:'Сутінки'};
const color=['порожньо','бірюзовий','жовтий','рожевий','зелений','синій','фіолетовий','помаранчевий'];
const key='edvault-blockomania-1',sessions={};
let mode='classic',theme='space',sound=true,storageOK=true,audio;
let cursor=null,selected=-1,drag=null,preview=null,hinted=false,locked=false,kind='',endTimer=0,noteTimer=0;
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const session=()=>sessions[mode],state=()=>session().game;
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(key));if(!data)return;
  if(data.mode==='daily')mode='daily';
  if(Object.hasOwn(themeNames,data.theme))theme=data.theme;
  sound=data.sound!==false;
  for(const id of ['classic','daily']){
   const p=data.sessions?.[id];
   if(!p||!G.valid(p.game,id))continue;
   sessions[id]={game:p.game,date:p.date,best:Number.isSafeInteger(p.best)?Math.max(p.best,p.game.score):p.game.score,
    history:Array.isArray(p.history)?p.history.filter(h=>G.valid(h,id)).slice(-30):[]}
  }
 }catch{storageOK=false}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify({sessions,theme,mode,sound}))}catch{storageOK=false}
}
function fresh(tutorial=false){
 const seed=mode==='daily'?day():Math.floor(Math.random()*4294967296);
 sessions[mode]={game:G.create(mode,seed,tutorial),date:day(),best:session()?.best||0,history:[]}
}
function syncDay(){
 if(mode!=='daily'||session().date===day())return false;
 closePopup();reset();note('Новий день — нове поле!');return true
}
function tone(notes){
 if(!sound||!window.AudioContext)return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  notes.forEach((f,i)=>{
   const t=audio.currentTime+i*.065,osc=audio.createOscillator(),gain=audio.createGain();
   osc.frequency.value=f;osc.type='sine';
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.066,t+.014);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.31);
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.32)
  })
 }catch{}
}
const gem=c=>'<span class="gem" data-c="'+c+'"></span>';
function piece(item){
 const p=G.pieces[item.id],f=Math.min(.078,.253/p.w,.187/p.h);
 return '<span class="piece" style="--w:'+p.w+';--fraction:'+f+'">'+p.tiles.map(([x,y])=>
  '<span class="block" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'">'+gem(item.color)+'</span>').join('')+'</span>'
}
const cells=Array.from({length:64},(_,i)=>{
 const el=document.createElement('div');el.id='cell-'+i;el.className='cell';el.setAttribute('role','gridcell');el.dataset.index=i;
 el.setAttribute('aria-rowindex',1+Math.floor(i/8));el.setAttribute('aria-colindex',i%8+1);
 board.append(el);return el
});
const slots=Array.from({length:3},(_,i)=>{
 const el=document.createElement('button');el.className='slot';el.dataset.slot=i;
 $('tray').append(el);return el
});
function controls(){
 document.body.dataset.theme=theme;
 const full=!!document.fullscreenElement;
 act('full').hidden=!document.fullscreenEnabled;
 for(const [id,sym,label] of [['full',full?'exit':'full',full?'Вийти з повного екрана':'На весь екран'],['sound',sound?'sound':'mute',sound?'Вимкнути звук':'Увімкнути звук']]){
  act(id).innerHTML=icon(sym);act(id).setAttribute('aria-label',label);act(id).title=label
 }
}
function guide(){
 clearTimeout(noteTimer);
 $('note').textContent=hinted?'Натисни на підсвічене місце.':selected>=0?'Торкнися місця для фігури.':
  state().moves===0&&state().tutorial?
  'Встав жовту смужку між бірюзовими й синіми блоками.':mode==='daily'?'Перетягни фігуру на поле.':'Перетягни фігуру на поле або вибери її та натисни на клітинку.'
}
function note(text,ms=2400){
 clearTimeout(noteTimer);$('note').textContent=text;noteTimer=setTimeout(guide,ms)
}
function paintCell(i,c){
 const el=cells[i];el.className='cell';
 if(Number(el.dataset.color)!==c){el.innerHTML=c?gem(c):'';el.dataset.color=c}
 el.setAttribute('aria-label','Рядок '+(Math.floor(i/8)+1)+', стовпчик '+(i%8+1)+', '+color[c])
}
function paint(){
 const s=state();
 s.board.forEach((v,i)=>paintCell(i,v));
 for(const [id,num] of [['score',s.score],['best',session().best]]){
  $(id).textContent=num;$(id).classList.toggle('long',num>99999)
 }
 slots.forEach((el,i)=>{
  const item=s.hand[i],fit=G.canUse(s.board,item);
  el.className='slot'+(item&&!fit?' unsuited':'');el.disabled=!item;
  el.setAttribute('aria-pressed','false');
  el.innerHTML=item?'<small>'+ (i+1)+'</small>'+piece(item):'<span class="tick">'+icon('check')+'</span>';
  el.setAttribute('aria-label',item?'Фігура '+(i+1)+', '+color[item.color]+', блоків '+G.pieces[item.id].tiles.length+(fit?'':', поки немає місця'):'Фігуру поставлено')
 });
 $('mode').innerHTML=icon(mode==='daily'?'day':'grid')+title(mode)+icon('down');
 $('daily').hidden=mode!=='daily';
 if(mode==='daily')$('daily').textContent='Лінії '+s.lines+'/'+G.GOAL+' · Залишилося ходів '+(G.LIMIT-s.moves);
 act('undo').disabled=!session().history.length;
 act('hint').disabled=G.status(s)!=='playing';
 guide()
}
function unpreview(){
 if(!preview)return;
 for(const i of preview.dirty)paintCell(i,state().board[i]);
 board.removeAttribute('aria-activedescendant');preview=null
}
function release(){
 if(!drag)return;
 const old=drag;drag=null;
 slots[old.slot].classList.remove('dragging');
 $('ghost').className='';$('ghost').replaceChildren();
 if(old.el.hasPointerCapture(old.id))old.el.releasePointerCapture(old.id)
}
function cancel(){
 release();unpreview();selected=-1;cursor=null;hinted=false;
 board.classList.remove('target');
 for(const el of slots){el.classList.remove('chosen');el.setAttribute('aria-pressed','false')}
 guide()
}
function stop(){
 clearTimeout(endTimer);locked=false;cancel();
 $('sparks').replaceChildren();$('praise').hidden=true
}
function choose(id){
 if(session())stop();
 mode=id;
 if(!session()||(mode==='daily'&&session().date!==day()))fresh(mode==='classic'&&!session());
 controls();save();paint();outcome()
}
function reset(){
 stop();fresh();save();paint();tone([392,523])
}
function undo(){
 if(syncDay()||!session().history.length)return;
 stop();session().game=session().history.pop();save();paint();tone([440,330])
}

// Під час наведення змінюються тільки клітинки попереднього перегляду.
function previewAt(x,y){
 if(selected<0)return;
 if(preview?.x===x&&preview.y===y)return preview.view;
 unpreview();
 const s=state(),item=s.hand[selected],p=G.pieces[item.id],dirty=new Set();
 const view=G.project(s.board,item,x,y);
 if(view){
  for(const i of view.added){paintCell(i,item.color);cells[i].classList.add('preview');dirty.add(i)}
  for(const i of view.removed){cells[i].classList.add('ready');dirty.add(i)}
  if(hinted)for(const i of view.added)cells[i].classList.add('recommended')
 }else{
  for(const [a,b] of p.tiles){
   if(x+a<0||x+a>=8||y+b<0||y+b>=8)continue;
   const i=(y+b)*8+x+a;cells[i].classList.add('wrong');dirty.add(i)
  }
 }
 const anchor=(y+p.anchor[1])*8+x+p.anchor[0];
 if(cells[anchor])board.setAttribute('aria-activedescendant',cells[anchor].id);
 preview={x,y,view,dirty};return view
}
function select(slot){
 if(dialog.open||locked||syncDay()||!state().hand[slot])return false;
 cancel();
 if(!G.canUse(state().board,state().hand[slot])){note('Замало місця. Вибери іншу фігуру.');return false}
 selected=slot;board.classList.add('target');slots[slot].classList.add('chosen');slots[slot].setAttribute('aria-pressed','true');guide();
 return true
}
function hint(){
 if(dialog.open||locked||syncDay())return;
 const move=state().tutorial&&state().moves===0?{slot:0,x:3,y:4}:G.hint(state());if(!move||!select(move.slot))return;
 hinted=true;cursor=move;previewAt(move.x,move.y);guide();tone([659,784])
}
function animate(el,items,duration){
 if(!el?.animate||motion.matches)return;
 return el.animate(items,{duration,easing:'ease-out'})
}
function celebrate(result){
 const {view,gain,next,clean,fresh}=result;
 const clearing=view.removed.length>0;
 tone(clearing?[523,659,784,...(next.streak>1||view.lines>1?[1047]:[])]:[294+20*view.added.length]);
 if(motion.matches)return;
 for(const i of view.added)if(next.board[i])animate(cells[i].firstChild,[{transform:'scale(.79)'},{transform:'scale(1.1)'},{transform:'none'}],210);
 if(fresh)for(const el of slots)animate(el.firstElementChild?.nextElementSibling,[{opacity:0,transform:'scale(.5) translateY(20%)'},{opacity:1,transform:'scale(1.06)'},{transform:'none'}],240);
 animate($('score'),[{transform:'scale(.94)'},{transform:'scale(1.16)',color:'#ffde60'},{transform:'none'}],250);
 if(!clearing)return;
 const layer=$('sparks');layer.replaceChildren();
 const banner=$('praise');
 banner.textContent=(clean?'Чисте поле! ':view.lines>1?'Лінії ×'+view.lines+' ':'')+(next.streak>1?'Комбо ×'+next.streak+' ':'')+'+'+gain;
 banner.hidden=false;
 const pop=animate(banner,[{opacity:0,scale:'.62',translate:'0 14px'},{opacity:1,scale:'1.13',offset:.24},{opacity:1,scale:'1',offset:.67},{opacity:0,translate:'0 -32px'}],840);
 if(pop)pop.onfinish=()=>{if(!banner.getAnimations().length)banner.hidden=true};
 else banner.hidden=true;
 animate($('bot'),[{transform:'translateY(0)'},{transform:'translateY(-19%) rotate(-8deg)'},{transform:'translateY(2%)'},{transform:'translateY(0)'}],460);
 for(const [k,i] of view.removed.entries()){
  const burst=document.createElement('div');
  burst.className='burst';burst.style.left=i%8*12.5+'%';burst.style.top=Math.floor(i/8)*12.5+'%';
  burst.style.setProperty('--delay',Math.min(k*15,150)+'ms');
  burst.dataset.c=view.filled[i];burst.innerHTML=gem(view.filled[i]);
  const count=Math.min(5,Math.ceil(42/view.removed.length));
  for(let j=0;j<count;j++){
   const star=document.createElement('b'),a=(j/count+i*.31)*2*Math.PI,d=.8+Math.random()*.86;
   star.className=j%2?'shard':'flash';
   star.style.setProperty('--x',Math.cos(a)*d*100+'%');star.style.setProperty('--y',Math.sin(a)*d*100+'%');
   burst.append(star)
  }
  layer.append(burst);setTimeout(()=>burst.remove(),850)
 }
}
function commit(){
 if(!preview?.view||selected<0||locked||dialog.open||syncDay())return false;
 const r=G.play(state(),selected,preview.x,preview.y);if(!r)return false;
 cancel();
 const p=session();
 p.history.push(p.game);if(p.history.length>30)p.history.shift();
 p.game=r.next;p.best=Math.max(p.best,r.next.score);
 save();paint();celebrate(r);
 const summary='+'+r.gain+' · Рахунок '+r.next.score;
 $('spoken').textContent=summary;
 if(r.view.lines)note((r.clean?'Чисте поле! ':'')+'Лінії ×'+r.view.lines+(r.next.streak>1?' · Комбо ×'+r.next.streak:'')+' · +'+r.gain,2050);
 else if(r.fresh)note('Нова трійка фігур!',1500);
 if(G.status(state())!=='playing'){
  locked=true;endTimer=setTimeout(()=>{locked=false;outcome()},motion.matches?0:r.view.lines?850:260)
 }
 return true
}
// При натисканні підбираємо найближчий варіант, що накриває саме вибрану клітинку.
function atCell(i){
 if(selected<0)return;
 const item=state().hand[selected],p=G.pieces[item.id],x=i%8,y=Math.floor(i/8);
 const parts=p.tiles.slice().sort(([a,b],[c,d])=>Math.hypot(a-p.anchor[0],b-p.anchor[1])-Math.hypot(c-p.anchor[0],d-p.anchor[1]));
 const [a,b]=parts.find(([u,v])=>G.fits(state().board,p,x-u,y-v))||p.anchor;
 return previewAt(x-a,y-b)
}
function cellIndex(e){
 const r=board.getBoundingClientRect();
 const x=Math.floor(8*(e.clientX-r.left)/r.width),y=Math.floor(8*(e.clientY-r.top)/r.height);
 return x<0||x>=8||y<0||y>=8?-1:y*8+x
}
function track(e){
 const d=drag;
 if(!d||e.pointerId!==d.id)return;
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
 const p=G.pieces[state().hand[d.slot].id],rect=board.getBoundingClientRect(),unit=rect.width/8;
 const ghost=$('ghost');
 if(!d.moved){
  d.moved=true;d.el.classList.add('dragging');
  ghost.innerHTML=piece(state().hand[d.slot]);ghost.style.setProperty('--unit',unit+'px');ghost.className='show'
 }
 // На сенсорному екрані нижній край фігури залишається над пальцем.
 const px=e.clientX-p.w*unit/2,py=e.clientY-(d.touch?p.h*unit+Math.min(25,unit*.48):p.h*unit/2);
 ghost.style.transform='translate3d('+px+'px,'+py+'px,0)';
 // Фігура прилягає до краю, поки її центр у межах поля.
 const cx=px+p.w*unit/2,cy=py+p.h*unit/2;
 if(cx<rect.left||cx>rect.right||cy<rect.top||cy>rect.bottom){unpreview();ghost.classList.remove('match');return}
 const x=Math.max(0,Math.min(8-p.w,Math.round((px-rect.left)/unit)));
 const y=Math.max(0,Math.min(8-p.h,Math.round((py-rect.top)/unit)));
 const valid=previewAt(x,y);ghost.classList.toggle('match',!!valid)
}
slots.forEach((el,slot)=>{
 el.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button!==0)return;
  const same=slot===selected;
  if(!select(slot))return;
  el.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,el,slot,moved:false,same,touch:e.pointerType!=='mouse'}
 };
 el.onpointermove=track;
 el.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  track(e);
  const {moved,same}=drag;release();
  if(moved){
   if(!commit()){cancel();note('Вибери вільне місце для фігури.')}
  }else if(same)cancel()
 };
 el.onpointercancel=el.onlostpointercapture=e=>{if(drag&&e.pointerId===drag.id)cancel()};
 el.onclick=e=>{if(!e.detail)keyboardSelect(slot)}
});
board.onpointermove=e=>{
 if(drag||e.pointerType!=='mouse'||selected<0||hinted)return;
 const i=cellIndex(e);if(i>=0)atCell(i)
};
board.onpointerleave=()=>{if(!hinted&&!drag&&!cursor)unpreview()};
board.onclick=e=>{
 if(drag||locked||dialog.open)return;
 const i=cellIndex(e);if(i<0)return;
 if(selected<0){note('Спочатку вибери фігуру знизу.');return}
 if(!preview?.view?.added.includes(i)){hinted=false;atCell(i)}
 if(!commit()){unpreview();note('Тут замало місця. Спробуй іншу клітинку.')}
};
function keyboardSelect(slot){
 if(!select(slot))return;
 const p=G.pieces[state().hand[slot].id];
 for(let i=0;i<64;i++)if(G.fits(state().board,p,i%8,Math.floor(i/8))){
  cursor={x:i%8,y:Math.floor(i/8)};previewAt(cursor.x,cursor.y);break
 }
 board.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||drag)return;
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'&&!e.shiftKey){e.preventDefault();if(!e.repeat)undo();return}
 if(e.ctrlKey||e.metaKey||locked)return;
 if(e.key==='Escape')return cancel();
 if(e.code==='KeyH')return hint();
 if(/^[1-3]$/.test(e.key))return keyboardSelect(Number(e.key)-1);
 if(selected<0)return;
 if(e.key==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)commit();return}
 const step={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(!step)return;
 e.preventDefault();hinted=false;
 const p=G.pieces[state().hand[selected].id];
 cursor={x:Math.max(0,Math.min(8-p.w,(preview?.x??0)+step[0])),y:Math.max(0,Math.min(8-p.h,(preview?.y??0)+step[1]))};
 previewAt(cursor.x,cursor.y)
});

const button=(k,text,style='')=>'<button class="'+style+'" data-act="'+k+'">'+text+'</button>';
function popup(id,heading,content){
 cancel();kind=id;
 dialog.innerHTML=(id==='result'?'':button('close',icon('close'),'close'))+
  '<h2 id="heading">'+heading+'</h2>'+content;
 const x=dialog.querySelector('.close');if(x)x.setAttribute('aria-label','Закрити');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
function closePopup(){if(dialog.open)dialog.close();kind=''}
function outcome(){
 const status=G.status(state());if(status==='playing')return;
 const won=status==='won';
 const text=won?'Виклик виконано!':status==='limit'?'Ходи закінчились':'Немає вільного ходу';
 const s=state();
 popup('result',text,'<img alt="" class="robot" src="robot.svg"><div class="results"><div>Рахунок<b>'+s.score+'</b></div><div>Лінії<b>'+s.lines+'</b></div><div>Ходи<b>'+s.moves+'</b></div></div><p>'+
  (won?'Усі потрібні лінії зібрано! Завтра чекатиме новий виклик.':session().history.length?'Поверни останню фігуру й спробуй інше місце.':'Спробуй знову, попереду нові фігури.')+'</p>'+
  (!won&&session().history.length?button('undo',icon('undo')+'Скасувати хід','gold'):'')+
  button('reset',mode==='daily'?'Зіграти ще раз':'Нова гра',won?'gold':'')+button('mode','Інший режим'))
}
function action(k){
 if(k==='sound'){sound=!sound;controls();tone([440,659]);save();return}
 if(k==='full'){
  (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>note('Повний екран недоступний.'));return
 }
 if(locked&&k!=='undo')return;
 if(k==='close'){closePopup();outcome();return}
 if(k==='undo'){closePopup();undo();return}
 if(syncDay())return;
 if(k==='hint')return hint();
 if(k==='reset'||(k==='restart'&&!state().moves)){closePopup();reset();return}
 if(k==='restart'){
  popup(k,'Нова гра?', '<p>Поточна партія завершиться. Твій рекорд залишиться.</p>'+button('reset','Почати спочатку','gold')+button('close','Продовжити гру'));return
 }
 if(k==='help'){
  popup(k,'Як грати','<div class="example" aria-hidden="true">'+[1,1,3,3,2,2,2,2].map(c=>'<span class="block">'+gem(c)+'</span>').join('')+'</div>'+
  '<p>Перетягни фігуру знизу на вільні клітинки. Можна також вибрати фігуру й торкнутися місця на полі.</p>'+
  '<p>Заповни рядок або стовпчик будь-якими кольорами. Постав усі три фігури, щоб отримати новий набір.</p>'+
  '<p>Кожен блок дає 1 очко, одна лінія — 20, дві одночасно — 80. Збирай лінії кілька ходів поспіль, щоб підняти множник до ×5. Чисте поле дає ще 100 очок.</p>'+
  '<p>'+(mode==='daily'?'Збери '+G.GOAL+' ліній за '+G.LIMIT+' ходів.':'Грай, доки хоч одна фігура вміщується на полі.')+'</p>'+
  '<p class="keys">1–3 вибирають фігуру, стрілки рухають, Enter ставить, H підказує, Ctrl або ⌘ з Z скасовує.</p>'+
  (!storageOK?'<p>Сховище недоступне. Партія залишиться до закриття сторінки.</p>':'')+button('close','Зрозуміло','gold'))
 }
 if(k==='mode'){
  popup(k,'Режим гри',['classic','daily'].map(id=>button('choose-'+id,icon(id==='classic'?'grid':'day')+'<span>'+title(id)+'<small>'+
   (id==='classic'?'Збирай лінії у власному темпі й побий свій рекорд.':'Збери '+G.GOAL+' ліній за '+G.LIMIT+' ходів. Нове поле щодня.')+'</small></span>'+(mode===id?icon('check'):''),'option '+(mode===id?'on':''))).join('')+'<p>Партії зберігаються окремо.</p>')
 }
 if(k.startsWith('choose-')){closePopup();choose(k.slice(7))}
 if(k==='theme')popup(k,'Оформлення',Object.entries(themeNames).map(([id,text])=>
  button('set-'+id,'<span class="sample '+id+'"></span>'+text+(theme===id?icon('check'):''),'option '+(theme===id?'on':''))).join(''));
 if(k.startsWith('set-')){theme=k.slice(4);controls();save();closePopup();tone([440,659])}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(el&&!el.disabled)action(el.dataset.act)
});
dialog.oncancel=e=>{e.preventDefault();if(kind!=='result')action('close')};
dialog.onclick=e=>{
 if(e.target!==dialog||kind==='result')return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)action('close')
};
document.addEventListener('fullscreenchange',controls);
window.addEventListener('blur',()=>{if(drag)cancel()});
window.addEventListener('resize',()=>{if(drag)cancel()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDay()});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
for(const el of document.querySelectorAll('nav button,.actions button'))el.title=el.getAttribute('aria-label')||el.textContent.trim();
read();choose(mode);
if(!storageOK)note('Збереження недоступне в цьому браузері.',4800)
