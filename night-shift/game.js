'use strict';
const $=id=>document.getElementById(id),act=id=>document.querySelector('[data-act="'+id+'"]');
const symbols={
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 sound:'M11 4 6 9H3v6h3l5 5zM15 9q3 3 0 6m3-9q6 6 0 12',
 mute:'M11 4 6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5',
 play:'M5 4q0-2 2-1l13 8q2 1 0 2L7 21q-2 1-2-1Z',
 moon:'M21 14a9 9 0 0 1-11-11 9.6 9.6 0 1 0 11 11Z',
 pause:'M8 5v14m8-14v14M6 5v14m8-14v14',
 level:'M5 19v-5m7 5V9m7 10V4M7 19v-5m7 5V9m7 10V4',
 right:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',close:'M5 5l14 14M19 5 5 19',
 camera:'M2 6h13v12H2zM15 10l7-3v10l-7-3z',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',
 zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6 10h8m-4-4v8',
 shrink:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6 10h8',
 bulb:'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM12 17v-5l3-3m-3 3L9 9',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 1v5m0 12v5m-11-11h5m12 0h5M12 12h.01',
 check:'M4 13l5 5L21 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[k]+'"/></svg>';
const icon=k=>'<i>'+svg(k)+'</i>';
const two=n=>String(n).padStart(2,'0'),hours=m=>two(Math.floor(m/60))+':'+two(Math.floor(m%60));
const art=r=>'art/'+Night.rooms[r].id+'.webp';
const dialog=$('dialog'),monitor=$('monitor'),lens=$('lens');
const key='edvault-night-shift-v1';
let prefs={level:0,sound:true,seen:[],wins:0},stored=true;
try{
 const p=JSON.parse(localStorage.getItem(key));
 if(p&&Number.isInteger(p.level)&&Night.levels[p.level]&&Array.isArray(p.seen)){
  prefs.level=p.level;prefs.sound=p.sound!==false;
  prefs.seen=Night.events.filter(e=>p.seen.includes(e.id)).map(e=>e.id);
  prefs.wins=Number.isSafeInteger(p.wins)?p.wins:0
 }
}catch{stored=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(prefs))}catch{stored=false}
 $('found').textContent=prefs.seen.length+' / '+Night.events.length
}
// Власна тиха звукова доріжка. Контекст відкривається лише після дії гравця.
const audio=(()=>{
 let ctx,master,bed;
 function init(){
  if(!prefs.sound||!window.AudioContext)return;
  if(!ctx){
   try{ctx=new AudioContext()}catch{return}
   master=ctx.createGain();master.connect(ctx.destination);
   bed=ctx.createGain();bed.gain.value=0;bed.connect(master);
   for(const freq of [55,82.45,110.3,164.6]){
    const source=ctx.createOscillator(),lfo=ctx.createOscillator(),depth=ctx.createGain(),vol=ctx.createGain();
    source.frequency.value=freq;lfo.frequency.value=freq*.00069;depth.gain.value=.013;vol.gain.value=.019;
    lfo.connect(depth).connect(vol.gain);source.connect(vol).connect(bed);lfo.start();source.start()
   }
   const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buf.getChannelData(0);
   let v=0;for(let i=0;i<data.length;i++){v=.951*v+.022*(Math.random()-.5);data[i]=v*.35}
   const wind=ctx.createBufferSource();wind.buffer=buf;wind.loop=true;wind.connect(bed);wind.start()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  sync()
 }
 function sync(){
  if(!ctx)return;
  master.gain.setTargetAtTime(prefs.sound&&!document.hidden ? .78:0,ctx.currentTime,.06);
  bed.gain.setTargetAtTime(playing()?1:0,ctx.currentTime,.28)
 }
 function play(type){
  if(!ctx||!prefs.sound)return;
  const pattern={tap:[622,413],new:[220,207,146],no:[130,111],yes:[440,659,880],start:[220,330,440],win:[330,440,554,659,880],lost:[294,233,175,110],warn:[190,190],hint:[784,523]}[type];
  const short=type==='tap';
  pattern?.forEach((f,i)=>{
   const t=ctx.currentTime+i*(short ? .03:.145),source=ctx.createOscillator(),g=ctx.createGain();
   source.frequency.value=f;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(short ? .045:.103,t+.022);g.gain.exponentialRampToValueAtTime(.0001,t+(short ? .12:1.4));
   source.connect(g).connect(master);source.start(t);source.stop(t+(short ? .14:1.45))
  })
 }
 return {init,play,sync}
})();
let round=null,room=0,archive=false,zoom=false,dx=0,dy=0,drag=null,mode='',cool=0,locked=0,until=0,markUntil=0,tipUntil=0,lastTime=0,timer=0;
const playing=()=>round&&!round.result&&!dialog.open&&!document.hidden;
function options(){
 const label=(k,s)=>{act(k).title=s;act(k).setAttribute('aria-label',s)};
 act('sound').innerHTML=icon(prefs.sound?'sound':'mute');label('sound',prefs.sound?'Вимкнути звук':'Увімкнути звук');
 act('full').hidden=!document.fullscreenEnabled;act('full').innerHTML=icon(document.fullscreenElement?'exit':'full');
 label('full',document.fullscreenElement?'Звичайний екран':'На весь екран');
 act('start').innerHTML=icon('play')+(Night.levels[prefs.level].practice?'Тренуватися':'Почати зміну');
 $('level').innerHTML=icon('level')+Night.levels[prefs.level].name+icon('down');label('level','Режим · '+Night.levels[prefs.level].name);
 $('found').textContent=prefs.seen.length+' / '+Night.events.length
}
function animateSwitch(el){
 el.classList.remove('switch');void el.offsetWidth;el.classList.add('switch')
}
// Координати зсуву задаються в частках ширини й висоти монітора.
let scale=1;
const touches=new Map();
function position(){
 const limit=(scale-1)/2;
 dx=Math.max(-limit,Math.min(limit,dx));dy=Math.max(-limit,Math.min(limit,dy));
 lens.style.transform=zoom?'translate('+dx*100+'%,'+dy*100+'%) scale('+scale+')':'none'
}
function setScale(next,x=0,y=0){
 const wasZoom=zoom;
 const value=Math.max(1,Math.min(3.5,next));
 dx=x-(x-dx)*value/scale;dy=y-(y-dy)*value/scale;
 scale=value;zoom=scale>1;position();
 if(wasZoom===zoom)return;
 act('zoom').setAttribute('aria-pressed',String(zoom));
 act('zoom').innerHTML=icon(zoom?'shrink':'zoom')+(zoom?'Віддалити':'Наблизити')
}
function magnify(value){
 setScale(value?2:1);
 if(value)say('Перетягни кадр, щоб роздивитися деталі.',3)
}
function compare(value){
 archive=value;document.body.classList.toggle('archive',archive);
 act('compare').setAttribute('aria-pressed',String(archive));
 act('compare').querySelector('span').textContent=archive?'Наживо':'Звірити';
 $('feedback').hidden=true;$('focus').hidden=true;
 NightFX.pause(archive||!playing());
 if(round){tipUntil=0;update()}
}
function switchRoom(index,silent=false){
 room=(index+5)%5;
 const number=two(room+1);
 Array.from($('list').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===room)));
 if(!silent)audio.play('tap');
 if(!round){
  $('status').textContent=number+' / 05';
  $('vista').src=art(room);$('code').textContent='CAM '+number;
  if(!silent)animateSwitch($('vista'));return
 }
 drag=null;touches.clear();markUntil=0;$('mark').hidden=true;magnify(false);
 lens.dataset.room=room;
 $('photo').src=art(room);$('photo').alt=Night.rooms[room].name;
 $('name').innerHTML='<span class="led"></span><small>CAM '+number+'</small>'+Night.rooms[room].name;
 NightFX.show(round.active.get(room));compare(false);animateSwitch(lens)
}
function start(){
 closeDialog();round=Night.create(prefs.level,room,prefs.seen);document.body.classList.add('play');
 $('progress').hidden=!round.cfg.practice;
 $('watch').hidden=!!round.cfg.practice;
 cool=locked=until=tipUntil=markUntil=0;
 switchRoom(room,true);audio.init();audio.play('start');audio.sync();
 lastTime=performance.now();clearInterval(timer);timer=setInterval(advance,100);
 window.scrollTo(0,0);
 say(round.cfg.practice?'Практика без таймера. Знайди по одній зміні в кожній залі.':'Запам’ятай залу. Перша аномалія з’явиться тут.',5);
 if(document.hidden)popup('pause')
}
function home(){
 $('progress').hidden=true;
 round=null;clearInterval(timer);NightFX.show(null);closeDialog();document.body.classList.remove('play','archive');
 for(const b of $('list').children)b.classList.remove('alert');
 switchRoom(room,true);audio.sync();window.scrollTo(0,0);act('start').focus({preventScroll:true})
}
function advance(){
 const now=performance.now();
 if(!playing()){lastTime=now;return}
 const e=round.tick(Math.min(.6,(now-lastTime)/1000));lastTime=now;
 if(round.result){end();return}
 if(e){
  if(round.cfg.practice)switchRoom(e.room,true);
  else if(e.room===room)NightFX.show(e);
  tipUntil=0;audio.play(round.remaining!==null?'warn':'new');
  if(!archive&&!round.history.length&&round.active.size===1&&e.room===room)say('Щось змінилося. Знайди відмінність і натисни на неї.',6)
 }
 update()
}
function say(text,duration=4,style=''){
 $('message').textContent=text;$('message').className=style;
 tipUntil=round.time+duration
}
function update(){
 const {active,cfg,time,remaining}=round;
 if(cfg.practice)$('progress').textContent='Практика · '+round.history.length+' / '+cfg.count;
 else{
  document.querySelector('#watch time').textContent=hours(360*time/cfg.seconds);
  document.querySelector('#watch b').style.width=time*100/cfg.seconds+'%'
 }
 const count=$('count');
 if(cfg.practice){
  count.dataset.n='practice';count.classList.remove('danger');count.textContent=active.size?'Знайди зміну':'Знайдено '+round.history.length+' / '+cfg.count
 }else if(count.dataset.n!==String(active.size)){
  count.dataset.n=active.size;count.innerHTML='Аномалії '+active.size+'/4 '+Array.from({length:4},(_,i)=>'<b class="'+(i<active.size?'on':'')+'"></b>').join('');
  count.classList.toggle('danger',active.size===4)
 }
 $('status').textContent='0'+(room+1)+' / 05';
 Array.from($('list').children).forEach((b,i)=>b.classList.toggle('alert',(cfg.practice||prefs.level===0)&&active.has(i)));
 if(time>=until){$('feedback').hidden=true;$('focus').hidden=true}
 if(time>=markUntil)$('mark').hidden=true;
 const delay=Math.ceil(cool-time);
 act('hint').disabled=delay>0;
 act('hint').querySelector('span').textContent=delay>0?'Ще '+delay+' с':'Підказка';
 if(remaining!==null)say('Знайди будь-яку з 4 аномалій за '+remaining+' с, щоб урятувати зміну.',0,'warn');
 else if(time>=tipUntil){
  const msg=archive?'Це архівний кадр. Натисни «Наживо», щоб повернутися.':
   !active.size?'Усе спокійно. Запам’ятай деталі на інших камерах.':
   prefs.level===0&&!active.has(room)?'Перейди на камеру з помаранчевою позначкою.':
   'Натисни на аномалію. «Звірити» покаже залу на початку ночі.';
  if($('message').textContent!==msg)say(msg,0)
 }
}
function feedback(text,error=false){
 $('feedback').classList.toggle('error',error);$('feedback').textContent=text;$('feedback').hidden=false;until=round.time+1.45
}
function inspect(x,y){
 if(!playing())return;
 if(archive){compare(false);return}
 if(locked>round.time)return;
 const rect=lens.getBoundingClientRect();
 const e=round.report(room,x,y,Math.max(3,Math.min(45,1672*9/rect.width)));
 const target=$('focus');
 target.hidden=false;
 target.style.left=(50+(x/16.72-50)*scale+dx*100)+'%';
 target.style.top=(50+(y/9.41-50)*scale+dy*100)+'%';
 target.classList.toggle('miss',!e);animateSwitch(target);
 if(!e){locked=round.time+(round.cfg.practice ? .35:1.15);feedback('Тут усе гаразд',true);audio.play('no');return}
 audio.play('yes');NightFX.show(null);$('mark').hidden=true;locked=round.time+.4;
 if(!prefs.seen.includes(e.id)){prefs.seen.push(e.id);save()}
 feedback('Усунено · '+e.title);
 say(e.description,4.2,'ok');update();if(round.result)end()
}
function hint(){
 if(!playing()||cool>round.time)return;
 const e=round.active.get(room)||round.active.values().next().value;
 if(!e){say('Зараз на всіх камерах спокійно. Підказка залишилася.',3);return}
 switchRoom(e.room,true);audio.play('hint');
 highlight(e);
 markUntil=round.time+6;cool=round.time+round.cfg.hint;say('Придивись до позначеної ділянки.',6);update()
}
function end(){
 clearInterval(timer);
 const won=round.result==='won';
 if(won&&!round.cfg.practice){prefs.wins++;save()}
 audio.play(won?'win':'lost');popup('result')
}

const button=(id,label,css='')=>'<button data-act="'+id+'" class="'+css+'">'+label+'</button>';
const row=(i,title,copy)=>icon(i)+'<div>'+title+'<small>'+copy+'</small></div>';

const entry=e=>button('view-'+e.id,'<img alt="" src="'+art(e.room)+'"><span>'+e.title+'<small>'+Night.rooms[e.room].name+'</small></span>'+icon('right'),'entry');
// У журналі та після зміни можна повторно оглянути експонат. Перегляд не відкриває знахідку в колекції.
let review=null;
function replay(id){
 const event=Night.events.find(e=>e.id===id);
 if(!event||!['journal','result'].includes(mode))return;
 review={id,origin:mode,scroll:dialog.scrollTop};
 mode='replay';dialog.classList.add('wide');
 dialog.innerHTML='<button class="close" data-act="close" aria-label="Назад">'+icon('close')+'</button><h2 id="heading">'+event.title+'</h2>'+
  '<p>'+Night.rooms[event.room].name+' · '+event.description+'</p>'+
  '<div id="playback"></div><div class="replay-tools">'+button('before',icon('copy')+'До зміни')+button('locate',icon('target')+'Де саме?')+'</div>'+button('close','Назад','primary');
 document.body.classList.remove('archive');$('mark').hidden=true;
 lens.dataset.room=event.room;lens.style.transform='none';$('photo').src=art(event.room);$('photo').alt=Night.rooms[event.room].name;
 $('playback').append(lens);dialog.scrollTop=0;
 NightFX.show(event);NightFX.pause(false);act('before').focus({preventScroll:true})
}
function restore(){
 const {origin,scroll,id}=review;
 review=null;NightFX.show(null);NightFX.pause(true);
 monitor.prepend(lens);$('mark').hidden=true;dialog.classList.remove('wide');
 popup(origin);dialog.scrollTop=scroll;act('view-'+id)?.focus({preventScroll:true})
}
function highlight(e){
 const m=$('mark');m.hidden=false;
 Object.assign(m.style,{left:e.x/16.72+'%',top:e.y/9.41+'%',width:(e.rx+30)/8.36+'%',height:(e.ry+30)/4.705+'%'})
}

function popup(kind){
 mode=kind;drag=null;touches.clear();let title='',html='';
 if(kind==='level'){
  title='Режим гри';
  html=Night.levels.map((l,i)=>button('set-'+i,row(prefs.level===i?'check':'level',l.name+(l.practice?' · без таймера':' · '+l.seconds/60+' хв'),l.note+(l.practice?'':' Подій за ніч — '+l.count+'.')),'item '+(prefs.level===i?'chosen':''))).join('')
 }else if(kind==='help'){
  title='Як грати';
  html='<p>Ти на чергуванні в музеї «Орбіта». Протримайся з опівночі до 06:00. У меню режимів є практика без таймера.</p>'+
  [['camera','Перевіряй п’ять камер','Вибирай залу на панелі або клавішами 1–5 чи стрілками. Кількість аномалій спільна для музею.'],
   ['copy','Звіряй з архівом','Кнопка «Звірити» або пробіл перемикає між початковим кадром і прямим ефіром. Час іде далі.'],
   ['target','Натискай на дивні деталі','У прямому ефірі натисни на змінений об’єкт. Якщо важко знайти, збільш кадр двома пальцями або коліщатком миші. Кнопка «Підказка» покаже місце.'],
   ['clock','Стеж за загрозою','Коли накопичиться 4 аномалії, почнеться відлік. Встигни усунути хоча б одну до його завершення. Пауза — Esc.']
  ].map(a=>'<div class="row">'+row(...a)+'</div>').join('')+button('close',round?'Продовжити':'Зрозуміло','primary')
 }else if(kind==='journal'){
  title='Знахідки · '+prefs.seen.length+'/'+Night.events.length;
  html='<p>Успішних змін — '+prefs.wins+'. '+(stored?'Колекція зберігається в цьому браузері.':'Сховище недоступне. Колекція діє до закриття вкладки.')+'</p>';
  for(const room of Night.rooms){
   const known=room.events.filter(e=>prefs.seen.includes(e.id));
   html+='<h3>'+room.name+' · '+known.length+'/'+room.events.length+'</h3>'+(known.length?known.map(entry).join(''):'<small>Знайди першу аномалію в цій залі.</small>')
  }
  html+=button('close','Назад')
 }else if(kind==='pause'){
  title=round.cfg.practice?'Практика на паузі':'Зміна на паузі';
  html='<p>'+round.cfg.name+' · '+(round.cfg.practice?'знайдено '+round.history.length+' з 5':hours(360*round.time/round.cfg.seconds)+' / 06:00')+'</p>'+button('close','Продовжити','primary')+button('help','Як грати')+button('leave','Завершити зміну')
 }else if(kind==='leave'){
  title='Залишити чергування?';html='<p>Зміну буде завершено достроково. Знайдені аномалії залишаться в колекції.</p>'+button('close','Продовжити зміну','primary')+button('home','До меню')
 }else if(kind==='result'){
  const won=round.result==='won';
  const practice=round.cfg.practice;
  title=practice?'Усі зали перевірено!':won?'Світає. Зміну завершено!':'Зв’язок перервано';
  html='<p>'+(practice?'Ти знайшов усі п’ять аномалій. Спробуй чергування до світанку.':won?'Музей знову відчиняє двері. Дякуємо за чергування!':'Одночасно діяли чотири аномалії. Наступного разу спробуй частіше звіряти кадри або попроси підказку.')+'</p>'+
   '<div class="summary">'+(practice?'':'<div><b>'+hours(360*round.time/round.cfg.seconds)+'</b><small>Час</small></div>')+'<div><b>'+round.history.length+'</b><small>Знайдено</small></div><div><b>'+prefs.seen.length+'/'+Night.events.length+'</b><small>Колекція</small></div></div>'+
   (practice?button('rookie','Почати зміну · Стажер','primary')+button('start','Повторити практику'):button('start','Ще одна ніч','primary'))+button('home','До меню')+
   (round.active.size?'<h3>Що залишилось у залах</h3>'+[...round.active.values()].map(entry).join(''):'')+
   (round.history.length?'<h3>Твої знахідки</h3>'+round.history.map(item=>entry(item.event)).join(''):'')
 }
 dialog.innerHTML=(kind==='result'?'':'<button class="close" aria-label="Закрити" data-act="close">'+icon('close')+'</button>')+'<h2 id="heading">'+title+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;NightFX.pause(true);audio.sync()
}
function closeDialog(){
 if(review)return restore();
 mode='';if(dialog.open)dialog.close();lastTime=performance.now();
 NightFX.pause(archive||!playing());audio.sync()
}
function action(id){
 if(id.startsWith('view-'))return replay(id.slice(5));
 if(id==='before'||id==='locate'){
  const still=id==='before'&&$('playback').classList.toggle('still');
  if(!still)$('playback').classList.remove('still');
  act('before').innerHTML=icon('copy')+(still?'З аномалією':'До зміни');
  NightFX.pause(still);
  if(id==='locate')highlight(Night.events.find(e=>e.id===review.id));
  else $('mark').hidden=true;
  return
 }
 if(id==='sound'){
  prefs.sound=!prefs.sound;options();save();audio.init();audio.sync();audio.play('tap');return
 }
 if(id==='full'){
  const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  p.catch(()=>{});return
 }
 if(id==='close'){closeDialog();return}
 if(id==='home'){home();return}
 if(id==='rookie'){prefs.level=0;options();save();start();return}
 if(id==='start'){start();return}
 if(id.startsWith('set-')){prefs.level=Number(id.slice(-1));save();options();closeDialog();return}
 if(id.startsWith('cam-')){switchRoom(+id.slice(-1));return}
 if(id==='compare')compare(!archive);
 else if(id==='zoom')magnify(!zoom);
 else if(id==='hint')hint();
 else popup(id)
}
document.addEventListener('click',ev=>{
 const control=ev.target.closest('[data-act]');
 if(control&&!control.disabled)action(control.dataset.act)
});
document.addEventListener('fullscreenchange',options);
dialog.addEventListener('cancel',ev=>{ev.preventDefault();if(mode!=='result')closeDialog()});
dialog.addEventListener('click',ev=>{
 if(ev.target!==dialog||mode==='result')return;
 const b=dialog.getBoundingClientRect();
 if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)closeDialog()
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&round&&!round.result&&!dialog.open)popup('pause');
 if(review)NightFX.pause(document.hidden||$('playback').classList.contains('still'));
 audio.sync();lastTime=performance.now()
});
document.addEventListener('keydown',ev=>{
 if(dialog.open||ev.metaKey||ev.ctrlKey||ev.altKey||ev.repeat)return;
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();switchRoom(room+(ev.key==='ArrowRight'?1:-1))}
 else if(/^[1-5]$/.test(ev.key))switchRoom(Number(ev.key)-1);
 else if(playing()){
  if(ev.code==='Space'){ev.preventDefault();compare(!archive)}
  if(ev.code==='Escape')popup('pause');
  if(ev.code==='KeyH')hint();
  if(ev.code==='KeyZ')magnify(!zoom)
 }
});
function midpoint(){
 const [a,b]=touches.values();
 const rect=monitor.getBoundingClientRect();
 return {x:((a.x+b.x)/2-rect.left)/rect.width-.5,y:((a.y+b.y)/2-rect.top)/rect.height-.5,
  distance:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))}
}
monitor.addEventListener('wheel',e=>{
 if(!playing()||e.ctrlKey||!e.deltaY)return;
 e.preventDefault();
 const r=monitor.getBoundingClientRect();
 const amount=e.deltaMode?Math.sign(e.deltaY)*105:e.deltaY;
 setScale(scale*Math.exp(-amount*.0024),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)
},{passive:false});
// Усі жести обробляють Pointer Events. Інакше браузер після останнього дотику
// може надіслати ще й click на кнопку щойно відкритого діалогу результатів.
monitor.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
monitor.addEventListener('pointerdown',e=>{
 if(e.button!==0||!playing()||touches.size>=2)return;
 monitor.setPointerCapture(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 drag=touches.size===2?null:{x:e.clientX,y:e.clientY,dx,dy,moved:false}
});
monitor.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId)||!playing())return;
 const prev=touches.size===2?midpoint():null;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(prev){
  const now=midpoint();
  dx+=now.x-prev.x;dy+=now.y-prev.y;
  setScale(scale*now.distance/prev.distance,now.x,now.y);
  return
 }
 if(!zoom||!drag)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(Math.hypot(x,y)>6)drag.moved=true;
 if(drag.moved){dx=drag.dx+x/monitor.clientWidth;dy=drag.dy+y/monitor.clientHeight;position()}
});
monitor.addEventListener('pointerup',e=>{
 if(!touches.delete(e.pointerId)||!drag)return;
 const old=drag;drag=null;
 if(old.moved)return;
 const x=e.clientX-old.x,y=e.clientY-old.y;
 if(!zoom&&Math.abs(x)>45&&Math.abs(x)>1.6*Math.abs(y)){switchRoom(room+(x<0?1:-1));return}
 if(Math.hypot(x,y)>20)return;
 const rect=lens.getBoundingClientRect();
 inspect(1672*(e.clientX-rect.left)/rect.width,941*(e.clientY-rect.top)/rect.height)
});
monitor.onpointercancel=monitor.onlostpointercapture=e=>{
 if(touches.delete(e.pointerId))drag=null
};
monitor.oncontextmenu=()=>false;
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=svg(node.dataset.icon));
$('list').innerHTML=Night.rooms.map((r,i)=>button('cam-'+i,'<img src="'+art(i)+'" alt=""><small>CAM 0'+(i+1)+'</small><strong>'+r.name+'</strong>','cam')).join('');
options();switchRoom(0,true)
