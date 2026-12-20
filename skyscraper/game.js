'use strict';
(()=>{
  const $=id=>document.getElementById(id),modal=document.querySelector('dialog');
  const {count,styles,create,snapshot,tick,drop,zone}=Hoist;
  const storage='edvault.skyscraper.v1';
  let stored;
  try{stored=JSON.parse(localStorage.getItem(storage))}catch{}
  let game=create(stored?.run),best=Math.max(game.n,count(stored?.best));
  let style=count(stored?.style);
  if(!styles[style]||styles[style][1]>best)style=0;
  let sound=stored?.sound!==false,recordStreak=Math.max(game.longest,count(stored?.recordStreak));
  let mode='',frame=0,last=0,playing=!!game.n,prior=best,feedbackUntil=0,audio,mutedSave=false;

  function save(){
    const run=game.n&&game.phase!=='over'&&game.phase!=='miss'?snapshot(game):null;
    try{localStorage.setItem(storage,JSON.stringify({best,recordStreak,sound,style,run}));mutedSave=false}
    catch{mutedSave=true}
  }
  function play(f,offset=0,end=f*1.07,duration=.15,wave='sine'){
    if(!sound)return;
    try{
      audio??=new(window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const osc=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime+offset;
      osc.type=wave;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      volume.gain.setValueAtTime(.001,t);volume.gain.exponentialRampToValueAtTime(.064,t+.009);
      volume.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(volume);volume.connect(audio.destination);osc.start(t);osc.stop(t+duration+.02);
    }catch{}
  }
  function logo(){
    const canvas=$('title'),c=canvas.getContext('2d'),text='ХМАРОЧОС';
    const {gradient,glint,ink}=Pencils;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();ink(c);c.translate(600,188);c.rotate(-.01);c.transform(1,0,-.06,1,0,0);
    c.font='900 207px Rubik,system-ui,sans-serif';c.textAlign='center';
    c.scale(1054/c.measureText(text).width,1.02);
    for(const [w,color,y] of [[49,'#fffde1',20],[50,'#fffde1',0],[38,'#12395a',21],[38,'#12395a',0],[16,'#c9471f',14],[14,'#ff8630',7],[9,'#fff9c8',-3]]){
      c.strokeStyle=color;c.lineWidth=w;c.strokeText(text,0,y);
    }
    c.fillStyle=gradient(c,-148,0,'#fffde1','#ffef67','#ffbc18','#ff981c');c.fillText(text,0,0);c.restore();
    glint(c,72,52,25);glint(c,1139,172,27);glint(c,860,37,14);glint(c,33,90,10,'#ffe54b');
  }
  function plural(n){return n%10===1&&n%100!==11?'поверх':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'поверхи':'поверхів'}
  function update(){
    for(const id of ['intro','home','design','help'])$(id).hidden=playing;
    for(const id of ['score','pause','combo','journey'])$(id).hidden=!playing;
    $('sound').setAttribute('aria-pressed',sound);
    $('sound').querySelector('use').setAttribute('href',sound?'#on':'#off');
    $('height').textContent=game.n;
    $('label').textContent=plural(game.n);
    $('best').textContent=best;
    $('shield').toggleAttribute('hidden',!game.shield);
    const stage=zone(game.n);
    const next=Hoist.zones.find(([h])=>h>game.n);
    $('zone').textContent=stage[1];
    $('track').style.setProperty('--built',(next?(game.n-stage[0])*20:100)+'%');
    $('journey').setAttribute('aria-label',next?stage[1]+'. Далі '+next[1]+' на '+next[0]+'-му поверсі':stage[1]);
    $('chain').textContent='Серія ×'+game.streak;
    const full=Hoist.top(game).w===Hoist.WIDTH;
    $('bonus').querySelector('use').setAttribute('href',full?'#shield-icon':'#expand');
    $('bonus').setAttribute('aria-label',full?'Захист':'Розширення даху');
    $('bonus').classList.toggle('ready',game.shield&&full);
    $('combo').classList.toggle('near',game.streak%3===2);
    const chain=game.streak?((game.streak-1)%3)+1:0;
    [...$('meter').children].forEach((el,i)=>el.classList.toggle('lit',i<chain));
    $('meter').setAttribute('aria-label','Влучань поспіль · '+game.streak);
  }
  function cue(text){
    const el=$('feedback');el.textContent=text;el.classList.remove('pop');
    if(text){void el.offsetWidth;el.classList.add('pop');feedbackUntil=game.clock+.81}
  }
  function react(e){
    if(e.type==='land'){
      Panorama.landing(e,game.n,style);
      const n=game.n,unlocked=styles.find(([,at])=>at===n&&best<n);
      if(e.perfect){
        const tone=[523,659,784,880,1047,1318][Math.min(5,e.streak-1)];
        play(tone,0,tone,.26);play(tone*1.5,.074,tone*1.5,.21);
      }else if(e.rescue){
        play(390,0,840,.22);play(880,.115,1100,.19);
      }else play(145,0,62,.2,'triangle');
      let msg=e.rescue?'Захист спрацював!':e.shield?'Захист від промаху!':e.grow?'Дах став ширшим!':
        e.perfect?'Ідеально!'+(e.streak>1?' ×'+e.streak:''):n===1?'Перший поверх!':'';
      if(unlocked)msg='Новий стиль · '+unlocked[0];
      else if(n===25)msg='Вітаємо в космосі!';
      else if(n%10===0)msg=n+' '+plural(n)+'!';
      if(unlocked||n%10===0){play(880,.15);play(1175,.24);play(1397,.33)}
      cue(msg);
      best=Math.max(best,n);recordStreak=Math.max(recordStreak,game.streak);
      update();save();
    }else if(e.type==='miss'){
      cue('');play(320,0,86,.47,'triangle');save();
    }else if(e.type==='over'){show('result')}
  }
  function animate(now){
    frame=0;
    if(modal.open||document.hidden)return;
    const dt=last?Math.max(0,Math.min(.07,(now-last)/1000)):0;last=now;
    const event=tick(game,dt);
    if(event)react(event);
    if(game.clock>feedbackUntil&&$('feedback').textContent)cue('');
    Panorama.render(game,style,dt);
    if(!modal.open)frame=requestAnimationFrame(animate);
  }
  function resume(){
    if(!frame&&!modal.open&&!document.hidden){last=0;frame=requestAnimationFrame(animate)}
  }
  function release(){
    if(modal.open||document.hidden||!drop(game))return;
    if(!playing){playing=true;update()}
    cue('');play(350,0,151,.16);
  }
  function close(){
    if(modal.open)modal.close();mode='';
    $('drop').focus({preventScroll:true});resume();
  }
  function reset(){
    prior=best;playing=false;game=create();Panorama.clear();
    cue('');update();save();close();
  }
  function exit(){
    if(mode==='result')reset();
    else if(mode==='confirm'||mode==='guide')show('pause');
    else close();
  }
  function show(which){
    cancelAnimationFrame(frame);frame=0;
    mode=which;modal.dataset.mode=mode;
    const content=$('content'),actions=modal.querySelector('footer');
    content.replaceChildren();actions.replaceChildren();
    $('heading').textContent=({help:'Як грати',guide:'Як грати',design:'Стиль будівлі',pause:'Пауза',
      confirm:'Почати спочатку?',result:game.n>prior?'Новий рекорд!':'Вежу збудовано!',saved:'Твоя вежа чекає'})[mode];
    const add=(parent,el,text='',cls='')=>{
      const node=document.createElement(el);node.textContent=text;node.className=cls;parent.append(node);return node;
    };
    const info=(text,cls)=>add(content,'p',text,cls);
    const action=(text,fn)=>{const b=add(actions,'button',text);b.onclick=fn;return b};
    function card(){
      const title=game.n+' '+plural(game.n);
      const canvas=add(content,'canvas','','postcard');
      canvas.width=1200;canvas.height=630;
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Вежа · '+title);
      Panorama.postcard(canvas,game,style,title);
      const link=add(content,'a','Зберегти листівку','download');
      link.href='#';link.download='Хмарочос-'+game.n+'.png';
      link.onclick=()=>{link.href=canvas.toDataURL('image/png')};
    }
    if(mode==='design'){
      const grid=add(content,'div');grid.id='styles';
      for(const [i,[name,needed]] of styles.entries()){
        const choice=add(grid,'button','','choice');
        const canvas=add(choice,'canvas');canvas.width=456;canvas.height=154;
        const g=canvas.getContext('2d');g.scale(2,2);Pencils.ink(g);CityArt.floor(g,114,4,220,1,i,false,0);
        add(choice,'b',name);
        const status=add(choice,'span',i===style?'Вибрано':'Вибрати');
        if(best<needed){
          choice.disabled=true;status.innerHTML='<svg aria-hidden="true"><use href="#lock"/></svg>Рекорд '+needed;
        }
        choice.setAttribute('aria-pressed',i===style);
        choice.onclick=()=>{style=i;save();play(586);close()};
      }
      info('Нові стилі відкриваються за висоту однієї вежі.','hint');
      action('До гри',close);
    }else if(mode==='help'||mode==='guide'){
      info('Торкнися екрана або натисни пробіл, щоб відпустити поверх. Він падає прямо вниз.');
      info('Зелена галочка означає точне влучання. Кораловий край відколеться. Якщо бачиш хрестик, зачекай.');
      info('Збери три зірки за точні влучання поспіль, щоб розширити дах. Якщо він уже повний, отримаєш захист від одного промаху.');
      info('На 25-му поверсі починається космос. Будуй далі без обмежень!','hint');
      action('Зрозуміло',exit);
    }else if(mode==='confirm'){
      info('Поточна вежа зникне. Твій рекорд і відкриті стилі залишаться.');
      action('Продовжити гру',close);action('Почати спочатку',reset);
    }else{
      if(mode==='result'){
        card();
        const stats=add(content,'div','','stats');
        for(const [value,label] of [[game.perfect,'Точно'],[game.longest,'Найдовша серія'],[best,'Рекорд']]){
          const col=add(stats,'div');
          add(col,'b',value);add(col,'span',label);
        }
        const next=styles.find(([,at])=>at>best);
        if(next)info('Ще '+(next[1]-best)+' '+plural(next[1]-best)+' до стилю «'+next[0]+'».','hint');
        action('Ще раз',reset);action('Обрати стиль',()=>{reset();show('design')});
      }else{
        info(game.n+' '+plural(game.n),'total');
        info('Рекорд · '+best+'   /   Точних влучань поспіль · '+game.streak);
        info('Найдовша серія за весь час · '+recordStreak,'hint');
        if(game.shield)info('Є захист від одного промаху.','hint');
        action('Продовжити',close);
        action('Як грати',()=>show('guide'));action('Почати спочатку',()=>show('confirm'));
      }
      const back=add(actions,'a','До каталогу ігор');back.href='../';
    }
    if(mutedSave)info('У цьому браузері збереження недоступне.','hint');
    if(!modal.open)modal.showModal();
    actions.firstElementChild.focus({preventScroll:true});modal.scrollTop=0;
  }
  $('drop').addEventListener('pointerdown',e=>{
    if(e.button===0&&e.isPrimary){e.preventDefault();release()}
  });
  $('drop').onclick=e=>{if(e.detail===0)release()};
  $('sound').onclick=()=>{sound=!sound;save();update();play(680)};
  $('pause').onclick=()=>show('pause');
  $('design').onclick=()=>show('design');
  $('help').onclick=()=>show('help');
  $('dismiss').onclick=exit;
  modal.addEventListener('cancel',e=>{e.preventDefault();exit()});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||modal.open)return;
    if(e.code==='KeyP'||e.code==='Escape'){
      if(playing&&!e.repeat)show('pause');return;
    }
    if(!['Space','Enter','ArrowDown'].includes(e.code))return;
    if(e.target.closest('header')&&(e.code==='Enter'||e.code==='Space'&&e.target.matches(':focus-visible')))return;
    e.preventDefault();if(!e.repeat)release();
  });
  function suspend(){
    if(playing&&!modal.open&&game.phase!=='miss')show('pause');
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('resize',()=>{Panorama.resize();Panorama.render(game,style,0)});
  document.fonts.ready.then(logo);document.fonts.load('900 207px Rubik','ХМАРОЧОС').then(logo);
  logo();update();Panorama.resize();Panorama.render(game,style,0);
  if(playing)show('saved');else resume();
})();
