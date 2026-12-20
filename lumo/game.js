'use strict';
(()=>{
  const $=id=>document.getElementById(id),modal=document.querySelector('dialog');
  const icon=k=>'<svg class="ic" aria-hidden="true"><use href="#i-'+k+'"/></svg>';
  const key='edvault.lumo.v1',total=Valley.length;
  const worlds=['Сонячна долина','Хмарні острови'],pageSize=12;
  const page=()=>Math.floor(selected/pageSize);
  const looks=[
    ['Мандрівник',0xff7616,0x00c5c1,0],['Малина',0xdf4b20,0xeb0957,12],
    ['Сніжинка',0xfff8dd,0x268fff,26],['Зоряна ніч',0x515083,0xffad2b,45],
    ['Сакура',0xe36e9e,0x733776,60],['Океан',0x187d94,0xffbc35,84]
  ];
  const friends=[['Самостійно',0,0],['Іскра',0xffac28,3],['М’ята',0x1cd696,7],['Бузок',0xba6dff,11],['Зефір',0xf686aa,16],['Буря',0x218997,24]];
  let stored;
  try{stored=JSON.parse(localStorage.getItem(key))}catch{}
  const int=(n,hi)=>Number.isInteger(n)?Trail.clamp(n,0,hi):0;
  const data={
    cleared:int(stored?.cleared,total),gems:int(stored?.gems,100000),
    sound:stored?.sound!==false,pet:int(stored?.pet,friends.length-1),look:int(stored?.look,looks.length-1),
    bought:int(stored?.bought,(1<<looks.length)-1)|1,
    progress:Valley.map((_,i)=>{
      const p=stored?.progress?.[i];
      return {stars:int(p?.stars,7),loot:Array.isArray(p?.loot)?p.loot:[],run:p?.run||null};
    })
  };
  if(!(data.bought&(1<<data.look)))data.look=0;
  if(data.cleared<friends[data.pet][2])data.pet=0;
  let selected=Math.min(total-1,data.cleared,int(stored?.selected??data.cleared,total-1));
  let game=null,session,kind='',raf=0,prev=0,lag=0,audio,saveFailed=false,tipUntil=0;
  const count=bits=>(bits&1)+((bits>>1)&1)+((bits>>2)&1);
  const stars=bits=>'<span class="rating">'+[0,1,2].map(i=>'<svg class="ic '+(bits&(1<<i)?'':'off')+'"><use href="#i-star"/></svg>').join('')+'</span>';
  function persist(){
    try{localStorage.setItem(key,JSON.stringify({...data,selected}));saveFailed=false}
    catch{saveFailed=true}
  }
  function note(freq,duration=.16,delay=0,end=freq*1.09){
    if(!data.sound)return;
    try{
      audio??=new(window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const start=audio.currentTime+delay,gain=audio.createGain(),osc=audio.createOscillator();
      osc.type='sine';osc.frequency.setValueAtTime(freq,start);osc.frequency.exponentialRampToValueAtTime(end,start+duration*.85);
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.058,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+duration+.03);
    }catch{}
  }
  function chime(values){values.forEach((f,i)=>note(f,.28,i*.082,f))}
  function drawTitle(){
    const c=$('logo').getContext('2d');
    c.clearRect(0,0,900,510);c.save();c.translate(452,271);c.rotate(-.063);
    c.lineCap=c.lineJoin='round';c.textAlign='center';c.font='900 292px Rubik,sans-serif';
    const title='ЛУМО';
    c.save();c.scale(742/c.measureText(title).width,1.12);
    for(const [col,lift,width] of [['#fff2b9',19,61],['#fff4c5',0,60],['#59241a',23,48],['#8d3512',8,45],['#713516',0,41],['#f48217',5,16],['#fffacc',-4,12]]){
      c.strokeStyle=col;c.lineWidth=width;c.strokeText(title,0,lift);
    }
    const g=c.createLinearGradient(0,-211,0,4);
    g.addColorStop(0,'#fffcb9');g.addColorStop(.43,'#ffea3c');g.addColorStop(1,'#ff9813');
    c.fillStyle=g;c.fillText(title,0,0);c.restore();
    for(const k of [-1,1]){
      c.save();c.scale(k,1);c.translate(341,75);
      c.fillStyle='#0a6d61';c.strokeStyle='#fff0ac';c.lineWidth=11;
      const p=new Path2D('M-50 -35L57 -52 31 1 69 43 -52 52Z');c.stroke(p);c.fill(p);c.restore();
    }
    c.fillStyle='#134e4c';c.strokeStyle='#fff0ad';c.lineWidth=13;
    c.beginPath();c.roundRect(-325,27,650,120,41);c.stroke();c.fill();
    c.fillStyle='#fff5c9';c.font='800 66px Rubik,sans-serif';c.fillText(worlds[page()],0,107);
    c.restore();
  }
  function layout(){
    const W=$('map').clientWidth,H=$('map').clientHeight;
    if(!W||!H)return;
    const route=W>H?
      [[23,71],[34,71],[40,58],[27,56],[17,45],[32,42],[47,47],[60,47],[70,56],[81,55],[89,40],[82,25]]:
      [[32,78],[64,77],[84,68],[54,65],[22,65],[12,54],[42,52],[77,53],[85,42],[52,40],[21,39],[36,28]];
    const points=route.map(([x,y])=>[x*W/100,y*H/100]);
    let path='M'+points[0].join(' ');
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=points[i-2]||a,r=points[i+1]||b;
      const u=a.map((v,j)=>v+(b[j]-l[j])*.16),w=b.map((v,j)=>v-(r[j]-a[j])*.16);
      path+=' C'+u.join(' ')+' '+w.join(' ')+' '+b.join(' ');
    }
    const size=Math.max(4,Math.min(W,H)*.0085);
    $('road').innerHTML=[['#723b2288',2.55,''],['#fff2b2',1.77,''],['#d88b40',1.05,'stroke-dasharray="'+size*.18+' '+size*1.76+'"']].map(([tone,k,dash])=>
      '<path d="'+path+'" stroke="'+tone+'" stroke-width="'+size*k+'" stroke-linecap="round" fill="none" '+dash+'/>').join('');
    for(const [i,btn] of Array.from($('points').children).entries()){
      btn.style.left=route[i][0]+'%';btn.style.top=route[i][1]+'%';
    }
  }
  function look(){
    const [,coat,scarf]=looks[data.look];
    return {coat,scarf,pet:friends[data.pet][1]};
  }
  function displayMap(){
    const world=page(),first=world*pageSize;
    $('map').classList.toggle('cloudland',!!world);
    $('map').setAttribute('aria-label','Карта · '+worlds[world]);
    $('logo').setAttribute('aria-label','Лумо · '+worlds[world]);
    drawTitle();
    Fauna.portrait($('portrait'),look());
    $('stage').hidden=true;$('map').hidden=false;
    $('bank').textContent=data.gems;
    $('starTotal').textContent=data.progress.reduce((n,p)=>n+count(p.stars),0);
    $('sound').innerHTML=icon(data.sound?'sound':'muted');
    $('sound').setAttribute('aria-pressed',data.sound);
    $('points').replaceChildren(...Valley.slice(first,first+pageSize).map((l,j)=>{
      const i=first+j;
      const btn=document.createElement('button'),closed=i>data.cleared;
      const text=(i+1)+'. '+l.name;
      btn.title=text;
      btn.setAttribute('aria-label',text+(closed?', закрито':''));
      btn.className=(closed?'':'open')+(l.boss?' final':'');
      if(i===selected)btn.setAttribute('aria-current','true');
      btn.innerHTML=(l.boss?icon('crown'):'')+(i+1)+(closed?'<span class="lock">'+icon('lock')+'</span>':i<data.cleared?stars(data.progress[i].stars):'');
      btn.onclick=()=>{
        if(closed)return show('locked',i);
        if(i===selected)return start();
        selected=i;note(600);persist();displayMap();
      };
      return btn;
    }));
    $('number').textContent=(saveFailed?'Без збереження · ':'')+'Рівень '+(selected+1)+(Valley[selected].boss?' · Бос':'');
    $('location').textContent=Valley[selected].name;
    $('play').lastElementChild.textContent=data.progress[selected].run?'Далі':'Грати';
    layout();
  }
  document.fonts.load('900 170px Rubik','ЛУМО').then(drawTitle);
  $('sound').onclick=()=>{data.sound=!data.sound;note(711);persist();displayMap()};
  $('worlds').onclick=()=>show('worlds');
  $('closet').onclick=()=>show('shop');
  $('help').onclick=()=>show('help');
  $('play').onclick=()=>start();

  const held=new Set(),pointers=new Map();
  let jump=false,toggle=false;
  const actions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyE:'phase',ShiftLeft:'phase',ShiftRight:'phase'};
  const pressed=action=>held.has(action)||[...pointers.values()].includes(action);
  function trigger(action){
    if(action==='jump')jump=true;
    if(action==='phase')toggle=true;
  }
  function release(){
    jump=toggle=false;held.clear();pointers.clear();
    for(const b of document.querySelectorAll('.pad button'))b.classList.remove('pressed');
  }
  function refreshButtons(){
    for(const b of document.querySelectorAll('.pad button'))b.classList.toggle('pressed',pressed(b.id));
  }
  for(const b of document.querySelectorAll('.pad button')){
    b.addEventListener('pointerdown',e=>{
      if(!game||modal.open||e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,b.id);refreshButtons();trigger(b.id);
    });
    // The original button keeps capture as a thumb crosses the gap.
    if(b.parentElement.id==='walk')b.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId))return;
      const r=$('walk').getBoundingClientRect();
      const center=r.left+r.width/2;
      if(Math.abs(e.clientX-center)<4)return;
      const action=e.clientX<center?'left':'right';
      if(pointers.get(e.pointerId)!==action){pointers.set(e.pointerId,action);refreshButtons()}
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
      if(pointers.delete(e.pointerId))refreshButtons();
    });
    b.addEventListener('contextmenu',e=>e.preventDefault());
  }
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||modal.open)return;
    if(!game){
      if((e.key==='Enter'||e.code==='Space')&&!e.repeat&&document.activeElement===document.body){e.preventDefault();start()}
      return;
    }
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();show('pause');return}
    const action=actions[e.code];
    if(!action)return;
    e.preventDefault();
    if(!e.repeat)trigger(action);
    held.add(action);refreshButtons();
  });
  document.addEventListener('keyup',e=>{if(held.delete(actions[e.code]))refreshButtons()});
  function tip(text,duration=4){
    $('tip').textContent=text;tipUntil=game.time+duration;
  }
  function guidance(){
    if(game.owl?.hits===3)return 'Шлях відкрито! Біжи у світлу браму.';
    if(game.index===0&&game.falls&&!game.check)return 'Біжи до краю, потім натисни й тримай стрибок.';
    if(game.index===2){
      if(game.check)return game.night?'Увімкни день для сонячного мосту.':'Біжи сонячним мостом до брами.';
      if(game.night)return 'Місячний міст відкрито. Стрибай на нього!';
    }
    return game.level.tip;
  }
  function hud(){
    $('gems').textContent=data.gems;
    $('collected').innerHTML=stars(session.stars);
    $('collected').setAttribute('aria-label','Зірки '+count(session.stars)+' з 3');
    $('chapter').textContent=(selected+1)+' · '+game.level.name;
    if(!$('jump').firstChild||$('jump').dataset.level!==String(selected)){
      $('jump').dataset.level=selected;$('jump').innerHTML=icon(selected>=4?'double':'jump');
    }
    $('jump').setAttribute('aria-label',selected>=7?'Стрибок · натисни двічі або тримай для ширяння':selected>=4?'Подвійний стрибок':'Стрибок');
    $('phase').hidden=selected<2||!!game.owl;
    $('phase').innerHTML=icon(game.night?'sun':'moon');
    $('phase').setAttribute('aria-label',game.night?'Увімкнути день':'Увімкнути ніч');
    $('keys').textContent='A D · Рух    Пробіл · Стрибок'+($('phase').hidden?'':'    E · День / ніч');
  }
  function start(reset=false){
    if(modal.open)modal.close();
    stop();kind='';session=data.progress[selected];
    game=Trail.create(selected,reset?{}:session.run||{});
    // Previously banked loot must not look collectable on a replay.
    for(const item of game.items)if(session.loot.includes(item.uid))item.taken=true;
    $('jump').classList.remove('soaring','spent');
    $('map').hidden=true;$('stage').hidden=false;
    LumoView.start(game,look());
    hud();tip(guidance(),6);
    note(512);note(700,.25,.08);
    session.run=Trail.snapshot(game);persist();run();
  }
  function stop(){
    release();cancelAnimationFrame(raf);raf=0;lag=0;prev=0;
    if(game)LumoView.clear();game=null;
  }
  function toMap(){
    if(modal.open)modal.close();
    kind='';stop();persist();displayMap();
  }
  function process(e){
    LumoView.burst(e);
    switch(e.type){
      case 'jump': note(274,.15,0,518);return;
      case 'double':note(455,.18,0,890);return;
      case 'wind':
        if(game.index===pageSize)tip('Лети праворуч. У повітрі можна стрибнути ще раз!',2.8);
        note(330,.46,0,986);return;
      case 'spring':note(224,.3,0,950);return;
      case 'bounce':note(190,.17,0,626);return;
      case 'phase':
        chime(game.night?[670,520]:[610,845]);hud();
        if(game.index===2)tip(guidance(),3);
        break;
      case 'fall':note(320,.28,0,115);return;
      case 'respawn':tip(guidance(),4);return;
      case 'warn':note(438,.24);tip('Наближається хвиля. Приготуйся!',.79);return;
      case 'wave':note(240,.36,0,102);tip('Перестрибни хвилю!',1.19);return;
      case 'open':tip(guidance(),8);return;
      case 'seal':case 'star':
        session.stars|=1<<(e.type==='seal'?e.star:e.id);
        chime([689,874,1041]);break;
      case 'flag':tip(game.index===2?guidance():'Прапорець активовано',2.6);chime([523,783]);break;
      case 'gem':case 'chest':
        if(!session.loot.includes(e.uid)){
          session.loot.push(e.uid);
          data.gems+=e.type==='gem'?1:7;
          if(e.type==='chest')tip('Таємна скриня! +7 кристалів',2.6);
        }
        if(e.type==='gem')note(704+e.id%5*54,.12);else chime([659,830,988,1319]);
        break;
      case 'win':
        game.firstWin=selected>=data.cleared;
        data.cleared=Math.max(selected+1,data.cleared);
        session.run=null;persist();chime([523,659,784,1047]);show('win');return;
      default:return;
    }
    session.run=Trail.snapshot(game);persist();hud();
  }
  function frame(time){
    raf=0;
    if(modal.open||!game||document.hidden)return;
    const dt=Math.min(.1,(time-(prev||time))/1000);prev=time;
    lag+=dt;
    const move=+pressed('right')-pressed('left'),hold=pressed('jump');
    while(lag>=Trail.dt&&!game.won){
      Trail.step(game,{move,jump,hold,phase:toggle});lag-=Trail.dt;jump=toggle=false;
    }
    for(const e of game.events)process(e);
    game.events.length=0;
    $('distance').style.setProperty('--p',100*(game.owl?game.owl.hits/3:Trail.clamp(game.x/game.end))+'%');
    $('jump').classList.toggle('soaring',game.glide||game.lifted);
    $('jump').classList.toggle('spent',game.airborne&&game.ground<0);
    if(game.time>tipUntil&&$('tip').textContent)$('tip').textContent='';
    if(game.owl?.rest&&!$('tip').textContent)tip('Стрибни на сову згори!',1);
    LumoView.render(dt);
    if(!modal.open&&!game.won)raf=requestAnimationFrame(frame);
  }
  function run(){
    if(!raf&&game&&!game.won&&!modal.open){prev=0;raf=requestAnimationFrame(frame)}
  }

  function close(){
    if(kind==='win')return;
    if(kind==='retry'||kind==='instructions')return show('pause');
    modal.close();kind='';release();run();
  }
  function show(mode,id){
    if(!game&&mode==='pause')return;
    kind=mode;release();cancelAnimationFrame(raf);raf=0;
    const content=$('content'),actions=$('actions');
    content.classList.remove('results');content.replaceChildren();actions.replaceChildren();
    $('dismiss').hidden=mode==='win';
    $('heading').textContent={
      worlds:'Світи Лумо',pause:'Пауза',retry:'З початку?',help:'Пригода Лумо',instructions:'Як грати',
      shop:'Образи й друзі',locked:Valley[id]?.name,win:selected===total-1?'Долина сяє!':'Рівень пройдено!'
    }[mode];
    function add(parent,tag,text,fn){
      const el=document.createElement(tag);
      if(text)el.textContent=text;
      if(fn)el.onclick=fn;
      parent.append(el);return el;
    }
    const line=text=>add(content,'p',text);
    function button(text,fn){
      const el=add(actions,'button',text,fn);
      el.className=actions.firstElementChild===el?'primary':'secondary';return el;
    }
    if(mode==='worlds'){
      for(const [w,name] of worlds.entries()){
        const first=w*pageSize,locked=data.cleared<first;
        const completed=Trail.clamp(data.cleared-first,0,pageSize);
        const score=data.progress.slice(first,first+pageSize).reduce((n,p)=>n+count(p.stars),0);
        const card=add(content,'button','',()=>{
          if(locked)return show('locked',first);
          if(w!==page())selected=Math.min(data.cleared,first+pageSize-1);
          close();persist();displayMap();
        });
        card.className='world-card'+(w?' cloudland':'');
        card.setAttribute('aria-current',w===page()?'true':'false');
        add(card,'b',name);
        const status=add(card,'span');
        status.innerHTML=locked?icon('lock')+'Після 12-го рівня':completed+' / 12 рівнів '+icon('star')+score+' / 36';
      }
      button('До карти',close);
      const home=add(actions,'a','Каталог Edvault Games');home.href='../';
    }
    if(mode==='locked'){
      line('Щоб відкрити рівень '+(id+1)+', пройди рівень '+id+'.');
      button('Грати на рівні '+(data.cleared+1),()=>{selected=data.cleared;start()});
      button('До карти',close);
    }
    if(mode==='help'||mode==='instructions'){
      if(mode==='help'){
        const pic=add(content,'canvas');pic.width=560;pic.height=456;
        Fauna.portrait(pic,look());
        line('Допоможи Лумо звільнити двох зачарованих сов. Попереду 24 рівні в Сонячній долині й на Хмарних островах.');
      }
      line('Рухайся стрілками або A і D. Натисни пробіл для стрибка. На телефоні утримуй стрілку руху й торкайся кнопки стрибка.');
      line('З третього рівня клавіша E або кнопка місяця змінює день і ніч. З п’ятого стрибай двічі, а з восьмого тримай стрибок, щоб ширяти.');
      line('Прапорці зберігають шлях. Збирай три зірки на рівні й шукай скрині з кристалами для нових образів.');
      button('Зрозуміло',close);
    }
    if(mode==='shop'){
      let tab=0;
      function wardrobe(){
        content.replaceChildren();actions.replaceChildren();
        const balance=line('Кристали · '+data.gems);
        balance.setAttribute('role','status');
        const grid=add(content,'div');grid.className='tabs';
        const list=tab?friends:looks;
        for(const [i,[name,tone,other,price]] of list.entries()){
          const owned=tab?data.cleared>=other:!!(data.bought&(1<<i));
          const chosen=(tab?data.pet:data.look)===i;
          const label=chosen?'Вибрано':owned?'Вибрати':tab?'Після рівня '+other:'Купити за '+price;
          const b=add(grid,'button','',()=>{
            if(!owned){
              if(tab){balance.textContent='Пройди рівень '+other+', щоб знайти друга.';return}
              if(data.gems<price){balance.textContent='Бракує кристалів · '+(price-data.gems);return}
              data.gems-=price;data.bought|=1<<i;
            }
            if(tab)data.pet=i;else data.look=i;
            note(731);persist();displayMap();wardrobe();
          });
          b.setAttribute('aria-pressed',chosen);
          const swatch=add(b,'canvas');swatch.width=280;swatch.height=210;
          const outfit=tab?{...look(),pet:tone}:{coat:tone,scarf:other,pet:0};
          Fauna.portrait(swatch,outfit,!!tab);
          add(b,'b',name);add(b,'span',label).className='price';
        }
        button(tab?'Образи Лумо':'Мої друзі',()=>{tab=1-tab;wardrobe()});
        button('До карти',close);
      }
      wardrobe();
    }
    if(mode==='pause'){
      line(game.level.name);line(guidance());
      button('Продовжити',close);button('Як грати',()=>show('instructions'));
      button('Почати заново',()=>show('retry'));
      button(data.sound?'Вимкнути звук':'Увімкнути звук',()=>{data.sound=!data.sound;persist();note(600);show('pause')});
      button('До карти',toMap);
    }
    if(mode==='retry'){
      line('Ти повернешся на старт рівня. Усі знайдені зірки й кристали залишаться.');
      button('Почати заново',()=>start(true));button('Назад',close);
    }
    if(mode==='win'){
      content.innerHTML=stars(session.stars);
      content.classList.add('results');
      line(selected===total-1?'Королева бурі вільна. Сонце повернулося в обидва світи!':selected===pageSize-1?'Вартова вільна! Дорогу на Хмарні острови відкрито.':Valley[selected].name+' · Зірки '+count(session.stars)+' з 3');
      const friend=friends.find(f=>f[2]===selected+1);
      if(friend&&game.firstWin){
        const reward=add(content,'div');reward.className='reward';
        const icon=add(reward,'canvas');icon.width=280;icon.height=210;
        Fauna.portrait(icon,{...look(),pet:friend[1]},true);
        add(reward,'b','Новий друг · '+friend[0]);
        add(reward,'span','Зазирни в «Образи» на карті.');
      }else if(!game.owl){
        const found=session.loot.includes('chest0');
        line(found?'Скриню знайдено!':'На рівні ще є схована скриня.');
      }
      if(selected<total-1)button(selected===pageSize-1?'На Хмарні острови':'Наступний рівень',()=>{selected++;start()});
      button('До карти',()=>{selected=Math.min(selected+1,total-1);toMap()});
      button('Зіграти ще',()=>start(true));
    }
    if(!modal.open)modal.showModal();
    actions.firstElementChild.focus({preventScroll:true});modal.scrollTop=0;
  }
  $('pause').onclick=()=>show('pause');$('dismiss').onclick=close;
  modal.addEventListener('cancel',e=>{e.preventDefault();close()});
  window.addEventListener('resize',()=>{
    if(game){LumoView.resize();LumoView.render(0,true)}else layout();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&game&&!modal.open)show('pause');
    if(!document.hidden)run();
  });
  window.addEventListener('blur',release);
  displayMap();
})();
