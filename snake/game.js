'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const panel = $('panel'), footer = panel.querySelector('footer'), details = $('details');
  const key = 'edvault.snake.v1', reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const buttonIcon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const safeBest = n => Number.isInteger(n) && n >= 0 && n <= 308 ? n : 0;
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); } catch {}
  const best=[safeBest(data?.best?.[0]),safeBest(data?.best?.[1])];
  let game=Snake.restore(data?.run), mode=game ? Number(game.walls) : Number(data?.mode===1);
  const unlocked = i => Grove.skins[i].at <= Math.max(...best);
  let skin=Grove.skins.findIndex((_,i)=>i===data?.skin && unlocked(i));
  if(skin<0) skin=0;
  let sound=data?.sound!==false, audio, frame=0, last=0, elapsed=0, clock=0, ready=0;
  let angle=0, effect=null, previousEffect=null, previous=best[mode], dialogType='', pointer, message, opening=false;
  let swipes=data?.swipes===true, slowFrames=0, pixelLimit=2, paintedMode=-1, threshold=10;
  const arrows=Array.from(document.querySelectorAll('[data-dir]'));
  const board=$('board'), grass=$('grass'), field=$('field'), trail=$('trail');
  const gestures=new Map();
  const isPlaying=()=>game && !game.end && !panel.open;
  function save(){
    try {
      localStorage.setItem(key,JSON.stringify({best,mode,skin,sound,swipes,run:game && Snake.snapshot(game)}));
    } catch {}
  }
  function note(frequency,duration=.11,delay=0){
    if(!sound) return;
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume();
      const osc=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime+delay;
      osc.type='sine';osc.frequency.value=frequency;
      volume.gain.setValueAtTime(.001,t);volume.gain.exponentialRampToValueAtTime(.105,t+.008);
      volume.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(volume).connect(audio.destination);osc.start(t);osc.stop(t+duration+.02);
    } catch {}
  }
  function updateSound(){
    $('sound').innerHTML=buttonIcon(sound?'speaker':'mute');
    $('sound').title=sound?'Вимкнути звук':'Увімкнути звук';
    $('sound').setAttribute('aria-label',$('sound').title);
  }
  function paintApple(el,gold){
    const c=el.getContext('2d'),r=el.width/2;
    Grove.apple(c,r,r,r*.97,gold);
  }
  function homeUI(){
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===mode));
    $('best').textContent=best[mode];
    $('tip').textContent=mode?'Оминай стіни та власний хвіст':'Перетни край і з’явись з іншого боку';
    $('sprout').style.filter=skin?'hue-rotate('+Grove.skins[skin].hue+'deg) drop-shadow(0 6px 3px #00404446)':'';
  }
  function hud(){
    $('score').textContent=game.score;$('best').textContent=best[mode];
    const n=Snake.eaten(game)%5;
    Array.from($('pips').children).forEach((dot,i)=>dot.classList.toggle('lit',n>i && (n!==4||game.gold>0)));
    $('goal').classList.toggle('active',!!game.gold);
    $('goal').setAttribute('aria-label',game.gold?'Золоте яблуко на полі':n===4?'Золоте яблуко стало звичайним':'До золотого яблука залишилося зібрати '+(4-n));
  }
  function toast(text){
    clearTimeout(message);$('toast').textContent=text;$('toast').classList.add('visible');
    message=setTimeout(()=>$('toast').classList.remove('visible'),1600);
  }
  function stage(active){
    $('app').dataset.screen=active?'play':'home';
    $('arena').hidden=$('pause').hidden=!active;
    $('lobby').hidden=$('help').hidden=$('skins').hidden=active;
    $('toast').classList.remove('visible');
    $('arena').classList.toggle('swipes',swipes);
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function draw(){
    if(!game)return;
    Grove.render(board,game,{trail,skin,progress:Math.min(elapsed/Snake.period(game),1),angle,time:clock,ready,effect,previousEffect,reduced});
  }
  function fit(){
    if(!game)return;
    const w=field.getBoundingClientRect().width;
    threshold=Math.max(8,Math.min(16,w*.026));
    const pixels=limit=>Math.max(16,Math.round(Math.min(1456,w*Math.min(devicePixelRatio||1,limit))/16)*16);
    if(grass.width!==pixels(2) || grass.height!==grass.width || paintedMode!==mode){
      grass.width=grass.height=pixels(2);
      Grove.board(grass,!!mode);
      paintedMode=mode;
    }
    if(board.width!==pixels(pixelLimit)||board.height!==board.width)board.width=board.height=pixels(pixelLimit);
    draw();
  }
  new ResizeObserver(fit).observe(field);
  function stop(){
    cancelAnimationFrame(frame);frame=last=0;pointer=null;gestures.clear();
    arrows.forEach(b=>b.classList.remove('pressed'));
  }
  function loop(){
    if(!frame && isPlaying() && !document.hidden)frame=requestAnimationFrame(update);
  }
  function update(now){
    frame=0;
    if(!isPlaying()||document.hidden)return;
    const dt=last?Math.min(now-last,100):0;last=now;clock+=dt;
    // Lower only the moving layer after sustained slow frames. A single
    // delayed frame (e.g. rotation) must not reduce the detail of the field.
    if(pixelLimit>1 && devicePixelRatio>1){
      // Preserve detail on devices that deliberately limit rAF to 30 Hz.
      const budget=pixelLimit===2?24:41;
      slowFrames=dt>budget?slowFrames+1:Math.max(0,slowFrames-2);
      if(slowFrames>=24){pixelLimit-=.5;slowFrames=0;fit()}
    }
    if(ready){
      ready=Math.max(0,ready-dt);
      if(!ready)opening=false;
    }
    else elapsed+=dt;
    const interval=Snake.period(game)+(Snake.danger(game)?125:0);
    if(elapsed>=interval){
      elapsed-=interval;
      const gold=game.gold,high=Math.max(...best);
      const points=Snake.step(game);
      directionUI();
      if(points){
        previousEffect=effect;
        effect={id:game.body[0],points,t:clock};
        note(points===3?880:587);note(points===3?1175:784,.16,.065);
        best[mode]=Math.max(best[mode],game.score);
        const fresh=Grove.skins.find(s=>s.at>high && s.at<=best[mode]);
        if(fresh)toast('Відкрито колір «'+fresh.name+'»');
        hud();save();
        if(!reduced)$('score').animate([{transform:'scale(1)'},{transform:'scale(1.35)',color:'#ffe150'},{transform:'scale(1)'}],{duration:235});
      }else if(gold && !game.gold)hud();
      if(game.end){
        elapsed=0;draw();save();stop();
        if(game.end==='win'){note(1047,.25,.15);note(1568,.36,.35)}
        else {note(330,.2);note(247,.31,.13)}
        setTimeout(()=>{if(game?.end)show('result')},390);
        return;
      }
    }
    const dir=game.dir*Math.PI/2;
    const turn=(game.turns[0]??game.dir)*Math.PI/2-dir;
    const lean=Math.max(0,elapsed/Snake.period(game)-.57);
    const diff=dir+Math.sin(turn)*lean*1.5-angle;
    angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(reduced?1:1-Math.exp(-dt/43));
    draw();loop();
  }
  function start(dir,restore=false){
    stop();close();
    if(!restore)game=Snake.create(!!mode,dir);
    opening=!restore && dir===undefined;
    ready=opening?880:0;
    angle=game.dir*Math.PI/2;previous=best[mode];effect=previousEffect=null;elapsed=0;
    stage(true);hud();directionUI();fit();save();note(392);note(659,.15,.07);
    if(restore)show('pause');else loop();
  }
  function home(){
    stop();close();game=null;stage(false);homeUI();save();
  }
  function directionUI(){
    const next=game.turns[0]??game.dir;
    if($('pad').dataset.heading!==String(next))$('pad').dataset.heading=next;
  }
  function steer(dir){
    if(panel.open || game?.end)return;
    if(!game){start(dir);return}
    if(opening){
      if(dir===2)return;
      opening=false;ready=0;
    }
    const old=game.dir;
    if(Snake.turn(game,dir,elapsed<Math.min(34,Snake.period(game)*.17))){
      if(old!==game.dir)elapsed=0;
      ready=0;
      directionUI();
    }
  }
  function close(){
    if(panel.open)panel.close();
    dialogType='';
  }
  function resume(){
    close();
    ready=720;last=0;loop();
  }
  function dismiss(){
    if(dialogType==='result')home();
    else if(dialogType==='pause')resume();
    else if(game)show('pause');
    else close();
  }
  function element(tag,cls,text,parent=details){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
  }
  function action(text,fn,cls='secondary'){
    const b=element('button',cls,text,footer);b.onclick=fn;return b;
  }
  function show(type){
    stop();dialogType=type;details.replaceChildren();footer.replaceChildren();save();
    const title=$('heading');
    if(type==='help'){
      title.textContent='Як грати';
      const row=(pic,txt)=>{
        const p=element('p','row','');
        if(pic==='arrow'||pic==='walls')p.innerHTML=buttonIcon(pic);
        else{
          const el=element('canvas','','',p);el.width=el.height=100;paintApple(el,pic==='gold');
        }
        p.append(document.createTextNode(txt));
      };
      row('arrow','Проведи пальцем по екрану або ковзай між стрілками. На паузі можна сховати кнопки. На ПК працюють стрілки й WASD.');
      row('red','З’їж яблуко, щоб вирости й отримати 1 очко. Оминай власний хвіст.');
      row('gold','Кожне п’яте яблуко ненадовго стає золотим. Устигни з’їсти його за 3 очки!');
      row('walls','У класиці бережися стін. У режимі «Без стін» можна пройти крізь край поля.');
      action('Зрозуміло',dismiss,'primary');
    }else if(type==='skins'){
      title.textContent='Колір змійки';
      const list=element('div','choices','');
      Grove.skins.forEach(({name,at},i)=>{
        const b=element('button','','',list);
        b.disabled=!unlocked(i);b.setAttribute('aria-pressed',skin===i);
        const a=element('canvas','','',b);a.width=a.height=160;
        Grove.face(a.getContext('2d'),80,80,118,i,-.6);
        b.append(document.createTextNode(name));
        const sub=element('span','','',b);
        if(b.disabled)sub.innerHTML=buttonIcon('lock')+'Рекорд від '+at;
        else if(skin===i)sub.innerHTML=buttonIcon('check')+'Обрано';
        b.onclick=()=>{skin=i;note(650+i*65);save();homeUI();draw();show('skins')};
      });
      action('Готово',dismiss,'primary');
    }else if(type==='confirm'){
      title.textContent='Завершити гру?';
      element('p','','Партія завершиться. Рекорд і відкриті кольори збережуться.');
      action('Продовжити гру',resume,'primary');action('До меню',home);
    }else{
      const over=type==='result';
      title.textContent=over?(game.end==='win'?'Поле заповнено!':game.score>previous?'Новий рекорд!':'Ще спроба?'):'Пауза';
      element('p','',over?(game.end==='win'?'Ти зібрав усі яблука!':game.end==='wall'?'Змійка торкнулася стіни.':'Змійка натрапила на свій хвіст.'):(mode?'Класика':'Без стін'));
      const stats=element('div','stats','');
      for(const [name,number] of [['Рахунок',game.score],['Рекорд',best[mode]]]){
        const item=element('span','','',stats);element('b','',number,item);item.append(document.createTextNode(name));
      }
      const next=Grove.skins.find((_,i)=>!unlocked(i));
      if(over && next)element('p','','Набери '+next.at+' за одну гру, щоб відкрити колір «'+next.name+'».');
      if(!over){
        const choice=element('div','controls','');
        choice.setAttribute('role','group');choice.setAttribute('aria-label','Керування на телефоні');
        for(const [i,text] of ['Стрілки','Лише свайпи'].entries()){
          const opt=element('button','',text,choice);
          opt.setAttribute('aria-pressed',swipes===!!i);
          opt.onclick=()=>{
            swipes=!!i;$('arena').classList.toggle('swipes',swipes);
            for(const item of choice.children)item.setAttribute('aria-pressed',item===opt);
            save();
          };
        }
      }
      action(over?'Ще раз':'Продовжити',over?()=>start():resume,'primary');
      if(!over)action('Колір змійки',()=>show('skins'));
      action('До меню',over?home:()=>show('confirm'),over?'secondary':'link');
      if(over)element('a','link','До каталогу ігор',footer).href='../';
    }
    if(!panel.open)panel.showModal();
    footer.firstElementChild.focus({preventScroll:true});panel.scrollTop=0;
  }
  $('start').onclick=()=>start();
  $('sound').onclick=()=>{sound=!sound;updateSound();note(650);save()};
  $('pause').onclick=()=>{if(isPlaying())show('pause')};
  $('help').onclick=()=>show('help');
  $('skins').onclick=()=>show('skins');
  $('dismiss').onclick=dismiss;
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
    mode=Number(b.dataset.mode);homeUI();save();note(mode?494:587);
  });
  const keys={ArrowRight:0,KeyD:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowUp:3,KeyW:3};
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(panel.open)return;
    if(Object.hasOwn(keys,e.code)){
      e.preventDefault();if(!e.repeat)steer(keys[e.code]);return;
    }
    if(e.code==='Escape' && isPlaying()){e.preventDefault();show('pause')}
    if((e.code==='Space'||e.code==='Enter') && !e.target.closest('a,button:focus-visible')){
      e.preventDefault();if(e.repeat)return;
      if(!game)start();else if(isPlaying())show('pause');
    }
  });
  const pad=$('pad');
  const byDirection=arrows.slice().sort((a,b)=>a.dataset.dir-b.dataset.dir);
  function press(id,dir){
    const tracked=gestures.get(id);
    if(tracked.dir===dir)return;
    const old=tracked.dir;tracked.dir=dir;
    if(old!==undefined && !Array.from(gestures.values()).some(t=>t.dir===old))byDirection[old].classList.remove('pressed');
    if(dir!==undefined){byDirection[dir].classList.add('pressed');steer(dir)}
  }
  function slideKey(e){
    const tracked=gestures.get(e.pointerId);
    if(!tracked)return;
    const box=tracked.box;
    const u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height;
    if(u<-.08 || u>1.08 || v<-.1 || v>1.1)return;
    const dir=u<1/3?2:u>2/3?0:v<.5?3:1;
    // Hysteresis prevents an accidental second press along a shared edge.
    if(tracked.dir!==undefined && (Math.abs(u-1/3)<.025||Math.abs(u-2/3)<.025||
       ((dir===1||dir===3) && Math.abs(v-.5)<.045)))return;
    press(e.pointerId,dir);
  }
  pad.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !isPlaying())return;
    e.preventDefault();e.stopPropagation();
    gestures.set(e.pointerId,{box:pad.getBoundingClientRect()});
    pad.setPointerCapture(e.pointerId);
    const key=e.target.closest('[data-dir]');
    if(key)press(e.pointerId,Number(key.dataset.dir));else slideKey(e);
  });
  pad.addEventListener('pointermove',slideKey);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    pad.addEventListener(type,e=>{
      if(!gestures.has(e.pointerId))return;
      press(e.pointerId,undefined);gestures.delete(e.pointerId);
    });
  }
  // Keyboard / assistive activation produces a click without a pointer press.
  for(const key of arrows)key.onclick=e=>{if(!e.detail)steer(Number(key.dataset.dir))};
  $('app').addEventListener('pointerdown',e=>{
    if(!isPlaying()||!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
    $('app').setPointerCapture(e.pointerId);
  });
  function swipe(e){
    if(!pointer || e.pointerId!==pointer.id || !isPlaying())return;
    const u=e.clientX-pointer.x,v=e.clientY-pointer.y;
    const dir=Snake.swipeDirection(u,v,threshold);
    if(dir<0)return;
    steer(dir);
    pointer.x=e.clientX;pointer.y=e.clientY;
  }
  $('app').addEventListener('pointermove',swipe);
  $('app').addEventListener('pointerup',swipe);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    $('app').addEventListener(type,e=>{if(pointer?.id===e.pointerId)pointer=null});
  }
  function suspend(){if(isPlaying())show('pause')}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  if(!reduced){
    for(let i=1;i<=17;i++){
      const m=element('i','','',$('motes'));
      m.style.cssText='left:'+((i*37)%98)+'%;top:'+((i*63)%97)+'%;width:'+(i%4+3)+'px;aspect-ratio:1;animation-delay:-'+(i*.75)+'s';
    }
  }
  document.querySelectorAll('canvas.apple,canvas.gold,canvas#treat').forEach(el=>paintApple(el,el.classList.contains('gold')));
  Grove.star($('treat').getContext('2d'),59,79,25);
  Grove.logo($('logo'));
  document.fonts.ready.then(()=>Grove.logo($('logo')));
  updateSound();homeUI();
  if(game)start(undefined,true);
})();
