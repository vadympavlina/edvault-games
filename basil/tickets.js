const stages={
 ask:['Прийняти','tag'],take:['Приймаємо','wait'],pickup:['Забираємо','wait'],tray:['Подати','wait'],order:['Готувати','cook'],cook:['Готується','cook'],ready:['Забрати','tag'],
 serve:['Подаємо','wait'],eat:['Смакують','check'],dirty:['Прибрати','clean'],clear:['Прибирання','clean']
};
// Якщо GPU відстає від симуляції, не показуємо страву поверх кадру
// з гостями у проході. Цей прапорець не блокує роботу команди у фоні.
const seatedParties=new WeakSet();
const orderVisible=p=>!!p?.table&&p.dish!=null&&!!stages[p.phase]&&(p.settling==null||seatedParties.has(p));
function revealOrders(){
 if(!s.run)return;
 let changed=false;
 for(const p of s.run.parties){
  if(!p.table||p.settling==null||seatedParties.has(p)||!stages[p.phase])continue;
  let ready=true;
  if(p.phase!=='dirty'&&p.phase!=='clear')for(let j=0;j<p.n;j++){
   const a=people.get('p'+p.id+'-'+j);
   if(!a?.fixed||Math.abs(a.root.position.x-a.x)+Math.abs(a.root.position.z-a.z)>.045||a.legs[0].rotation.x> -1.25){ready=false;break}
  }
  if(ready){seatedParties.add(p);changed=true}
 }
 if(changed){updateTickets();ownerPanel()}
}
let inspected=null;
const tableNumber=id=>s.run?shiftFloor().numbers.get(id):1+s.pieces.filter(capacity).findIndex(t=>t.id===id);
function updateTickets(){
 const d=s.run;
 $('task').hidden=!building&&!!d;
 const list=(d?.parties||[]).filter(orderVisible);
 $('orders').hidden=!list.length;
 const keys=new Set(),task=manual(d)&&suggest(d);
 for(const p of list){
  const key='ord'+p.id,t=tableNumber(p.table),r=recipes[p.dish],stage=stages[p.phase],clean=['clear','dirty'].includes(p.phase);
  keys.add(key);
  let button=$(key);
  if(!button){
   ticketRevision++;
   button=document.createElement('button');button.id=key;button.dataset.act='ticket:'+p.id;
   $('orders').append(button);
   const tag=document.createElement('button');tag.id=key+'tag';tag.dataset.act=button.dataset.act;tag.dataset.table=p.table;
   $('tags').append(tag)
  }
  const tag=$(key+'tag');
  if(button.dataset.phase!==p.phase){
   button.dataset.phase=p.phase;tag.dataset.phase=p.phase;
   button.title=({business:'Подай за 12 секунд, щоб отримати +6 монет',critic:'Відгук має більшу вагу',regular:'За улюблену страву +8 монет',family:'Додаткові чайові +4 монети',student:'Шукає доступні страви',tourist:'Хоче скуштувати страву дня'})[p.kind]||'';
   button.innerHTML='<span class="dish">'+(clean?glyph(stage[1]):r.icon)+'</span><div><small>Столик №'+t+' · '+(p.kind==='neighbor'?'':(visitors[p.kind]||'')+' · ')+(p.name||'Гість')+'</small><strong>'+(clean?'Звільнити стіл':r.name+' ×'+p.n)+'</strong><span>'+stage[0]+'</span></div><em><i></i></em>';
   tag.innerHTML='<b>№'+t+'</b> '+(['ask','ready','dirty','clear','eat'].includes(p.phase)?glyph(stage[1]):r.icon+'<span>×'+p.n+'</span>');
   tag.setAttribute('aria-label','Столик '+t+', '+r.name+', '+p.n+', '+stage[0]);tag.title='Стіл '+t+' · '+r.name+' ×'+p.n+' · '+stage[0]
  }
  if(p.phase==='cook')button.querySelector('i').style.width=Math.round(p.progress*100)+'%';
  button.classList.toggle('selected',task===p||!$('bubble').hidden&&inspected===p.table);
  tag.classList.toggle('current',task===p&&!['order','cook','ready','pickup'].includes(p.phase))
 }
 for(const b of [...$('orders').children])if(!keys.has(b.id)){ticketRevision++;$(b.id+'tag').remove();b.remove()}
 if(!$('bubble').hidden&&inspected){
  const piece=s.pieces.find(p=>p.id===inspected);
  if(piece)inspect(piece);else $('bubble').hidden=true
 }
}
let lastProjection='',ticketRevision=0,projected=[];
function projectTickets(){
 const guide=$('waypoint');
 const state=[viewVersion,ticketRevision,guide.hidden,guide.style.transform,guide.dataset.label].join();
 if(state===lastProjection)return floats.length?projected.slice():projected;
 lastProjection=state;
 const taken=[];
 if(!$('waypoint').hidden){
  const r=$('waypoint').getBoundingClientRect();
  taken.push([r.left+r.width/2,r.bottom])
 }
 const tags=$('tags'),dense=scale3<45&&tags.childElementCount>=6;
 tags.classList.toggle('dense',dense);
 const width=dense?51:compact()?80:90,height=dense?30:36;
 for(const tag of tags.children){
  const p=s.run&&shiftFloor().byId.get(Number(tag.dataset.table));if(!p)continue;
  let [x,y]=screenAt(p.x+.5,1.37,p.y+.5);
  x=Math.round(x);y=Math.round(y);
  for(let i=0;i<taken.length;i++){
   if(Math.abs(x-taken[i][0])<width&&Math.abs(y-taken[i][1])<height){y=taken[i][1]-height;i=-1}
  }
  tag.hidden=x<rail()+width/2||x>W-width/2||y<(compact()?240:98)||y>H-(compact()?165:84);
  if(tag.hidden)continue;
  taken.push([x,y]);tag.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)'
 }
 projected=taken;
 return floats.length?taken.slice():taken
}

function ownerPanel(){
 const d=s.run,w=getOwner(d),play=manual(d);
 $('owner').hidden=!w;$('stick').hidden=!play;
 if(!w)return;
 const p=suggest(d),n=serviceStep(p),r=p&&recipes[p.dish],spot=p?serviceHint(p):'';
 let headline='Чекаємо гостей',note=compact()?'Ходи джойстиком або дотиком':'WASD · E для дії',act='';
 if(!play){
  headline=d.t>=66?'Завершуємо зміну':'Автоматична робота';note='Обслужено гостей · '+d.served
 }else if(p){
  const toKitchen=['order','cook','ready','pickup'].includes(p.phase),cooking=w.action==='cook'&&!w.path.length;
  note=spot+' · '+r.name+' ×'+p.n;
  headline=toKitchen?gear[r.gear][0]:p.phase==='tray'?'На таці':spot;
  if(!w.job){
   act=btn(commands[p.phase],'help:'+p.id);
   if(p.phase==='order'||p.phase==='ready')headline=gear[r.gear][0]+' · '+spot;
   if(p.phase==='tray')headline='На таці · '+spot
  }else{
   headline=w.path.length?(toKitchen?'До кухні · '+gear[r.gear][0]:'Іду до столу №'+tableNumber(p.table)):stages[p.phase]?.[0]||spot;
   if(cooking){
    headline='Готується · '+gear[r.gear][0];
    if(!p.boosted)act=btn(boostName(r),'boost')
   }
  }
  if(s.opening&&!w.job){
   headline=({ask:p.n===1?'Гість за столиком':'Гості за столиком',order:'Овочі на дошці',tray:'Салат на таці',dirty:'Час прибрати'})[p.phase]||headline
  }
  note=r.name+' ×'+p.n+(toKitchen&&!headline.includes(spot)?' · '+spot:'')
 }else if(d.parties.some(a=>a.phase==='eat')){
  headline=d.parties.find(a=>a.phase==='eat').n===1?'Гість смакує':'Гості смакують';note='Потім прибери столик'
 }else if(d.parties.some(a=>a.phase==='choose'||a.phase==='seating'||a.phase==='walk')){
  headline=d.parties.some(a=>a.phase==='choose')?'Гості обирають страву':'Гості сідають за стіл';
  note='Дочекайся дзвіночка біля столика'
 }else if(w.action==='walk'||w.action==='move'){
  headline='У залі';note='Підійди до столика'
 }
 const steps=play&&p?'<div class="sequence">'+[1,2,3,4].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</div>':'';
 write('owner','<div class="ownerAction">'+(r?r.icon:glyph('owner'))+'<div><strong>'+headline+'</strong><small>'+note+'</small>'+steps+'</div></div>'+act+btn(play?'Авто':'Вручну','assist',d.t>=66,'soft'));
}
