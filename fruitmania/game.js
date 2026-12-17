'use strict';
(() => {
  const {Jar,W,H,hand,floor,line,grace,dt,fits,names,radii,points,max,clamp} = Orchard;
  const {draw,star,oval,palette} = FruitArt;
  const $ = id=>document.getElementById(id);
  const canvas=$('board'), ctx=canvas.getContext('2d'), modal=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='edvault.fruitmania.1', width=424, pad=(width-W)/2;
  let old;
  try { old=JSON.parse(localStorage.getItem(key)); } catch {}
  let best=Number.isSafeInteger(old?.best) && old.best>0 ? old.best : 0;
  let sound=old?.sound!==false, audio, lastHit=0;
  let game, aim, pointer=null, held=0, effects=[], activeDialog='', lastRect;
  let frame=0, idle=0, lastTime=0, fraction=0, time=0, saveTimer=0;
  const format=n=>n.toLocaleString('uk-UA');
  const faceTime=()=>reduced.matches?0:time;

  function save() {
    clearTimeout(saveTimer);
    saveTimer=0;
    try { localStorage.setItem(key,JSON.stringify({best,sound,aim,game:game.save()})); } catch {}
  }
  function persistSoon() {
    if (!saveTimer) saveTimer=setTimeout(save,800);
  }

  function audioOn() {
    if (!sound) return;
    try {
      if (!audio) audio=new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function note(hz,end,length,volume,delay=0) {
    if (!sound || !audio || audio.state!=='running') return;
    const now=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.frequency.setValueAtTime(hz,now);
    osc.frequency.exponentialRampToValueAtTime(end,now+length);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(volume,now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(now); osc.stop(now+length+.015);
  }

  function merge({x,y,type,gain,chain}) {
    const hz=330*2**(Math.min(chain-1,6)/4);
    note(hz*.62,hz,.15,.09);
    note(hz*1.25,hz*1.5,.29,.06,.065);
    if (type>=max) note(990,1320,.55,.065,.22);
    best=Math.max(best,game.score);
    update();
    persistSoon();
    const big=type>=max;
    const label=type===max?'Кавун!':type>max?'Феєрверк!':chain>1?'Комбо ×'+Math.min(5,chain):'';
    effects.push({x,y,r:radii[type-1],type,age:0,big,label,gain});
    if (effects.length>7) effects.shift();
  }
  function start(stored) {
    game=new Jar();
    aim=game.restore(stored)&&Number.isFinite(old?.aim)?clamp(old.aim,0,W):W/2;
    best=Math.max(game.score,best);
    game.onMerge=merge;
    game.onHit=(b,speed)=>{
      if (speed>180 && time-lastHit>.085) {
        note(190-b.r,63,.14,Math.min(.055,speed*.00009));
        lastHit=time;
      }
    };
    effects=[];
    fraction=0;
    update();
  }

  function update() {
    for (const [id,value] of [['score',game.score],['best',best]]) {
      $(id).textContent=format(value);
      $(id).classList.toggle('long',value>=10000);
    }
    $('sound').setAttribute('aria-pressed',String(sound));
    $('next').setAttribute('aria-label',names[game.next]);
    const n=$('next').getContext('2d');
    n.clearRect(0,0,168,168);
    draw(n,game.next,84,94,62,-.1,'',.6);
  }

  function decorations() {
    const logo=$('logo').getContext('2d');
    logo.clearRect(0,0,850,425);
    FruitArt.title(logo,425,236,830);
    const row=$('row').getContext('2d');
    for (let i=0;i<=max;i++) {
      const x=53+i*124;
      draw(row,i,x,78,41+i*.64,(i%3-1)*.08);
      if (i<max) {
        row.beginPath(); row.moveTo(x+57,60); row.lineTo(x+68,71); row.lineTo(x+57,82);
        row.strokeStyle='#ce9d63'; row.lineWidth=6; row.lineJoin=row.lineCap='round'; row.stroke();
      }
    }
  }

  function paintEffect(e) {
    const t=e.age, r=e.r;
    const p=palette[e.type-1], n=e.big?32:14;
    ctx.save();
    if (!reduced.matches && t<.63) {
      ctx.globalAlpha=Math.min(1,(.63-t)*4);
      for (let i=0;i<n;i++) {
        const a=2*Math.PI*i/n+t*.7;
        const dist=r*.55+(r+35+i%4*11)*(1-(1-t*1.38)**3);
        const x=e.x+Math.cos(a)*dist, y=e.y+Math.sin(a)*dist-95*t+195*t*t;
        if (i%3===0) {
          star(ctx,x,y,9*(1-t),'#ffae06');
          star(ctx,x,y,6*(1-t),'#fffbea');
        } else oval(ctx,x,y,3.6*(1-t),6*(1-t),i%2?p[1]:p[0],a);
      }
      if (t<.28) {
        ctx.globalAlpha=1-t/.28; ctx.lineWidth=4;
        ctx.strokeStyle='#fffde4'; ctx.beginPath();
        ctx.arc(e.x,e.y,r*(1.15+t*2.45),0,Math.PI*2); ctx.stroke();
      }
    }
    // Offset adjacent popups in a fast cascade.
    const x=clamp(e.x,74,W-74);
    const y=Math.max(90,e.y-r-8-(reduced.matches?16:55*t)-(e.label?32:0));
    ctx.globalAlpha=clamp((1.1-t)*3.4,0,1);
    ctx.lineJoin='round'; ctx.textAlign='center';
    ctx.font='900 '+(e.big?31:25)+'px Rubik,sans-serif';
    ctx.strokeStyle='#783240'; ctx.lineWidth=5; ctx.fillStyle='white';
    ctx.strokeText('+'+e.gain,x,y); ctx.fillText('+'+e.gain,x,y);
    if (e.label) {
      ctx.fillStyle='#ffec52';
      ctx.strokeText(e.label,x,y-28); ctx.fillText(e.label,x,y-28);
    }
    ctx.restore();
  }

  function paint() {
    ctx.clearRect(-pad,0,width,H);
    const t=faceTime(), kind=game.current, x=fits(aim,kind), r=radii[kind];
    if (!game.wait && !game.over) {
      const y=game.landing(x);
      if (y>hand+r*2) {
        ctx.save();
        ctx.setLineDash([2,9]); ctx.lineCap='round'; ctx.lineWidth=3.2;
        ctx.strokeStyle='#216f798f'; ctx.beginPath();
        ctx.moveTo(x,hand+r+6); ctx.lineTo(x,y-r); ctx.stroke();
        ctx.setLineDash([]); ctx.lineWidth=2.4;
        ctx.strokeStyle=palette[kind][3]+'aa'; ctx.fillStyle=palette[kind][1]+'3b';
        ctx.beginPath(); ctx.arc(x,y,r-1,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    for (const b of game.fruits) {
      if (floor-b.y-b.r<25) oval(ctx,b.x,floor-1,b.r*.83,b.r*.11,'#64363835');
    }
    for (const b of game.fruits) {
      const blink=(t+b.id*1.7)%(3.2+(b.id%6)*.35)<.14;
      const pose=b.pop>.15?'happy':b.hit>.5?'blink':b.vy>162?'fall':
        b.y-b.r<line && game.alert?'worry':blink?'blink':'';
      const pop=reduced.matches?0:b.pop;
      const bounce=1+.23*pop*Math.sin(9*(1-pop)-.9);
      const squash=reduced.matches?0:b.hit*.17*Math.cos((1-b.hit)*5)-Math.min(.07,Math.max(0,b.vy)/12000);
      const glancing=clamp((x-b.x)/135+Math.sin(t*1.45+b.id)*.32,-1,1);
      draw(ctx,b.kind,b.x,b.y,b.r*bounce,b.angle,pose,glancing,squash);
    }
    if (!game.over && game.wait<.12) {
      const s=reduced.matches?1:1-game.wait/.12;
      ctx.save();
      ctx.globalAlpha=s;
      const y=hand+Math.sin(t*3)*2.1;
      oval(ctx,x,90,r*.9,3.5,'#246f8040');
      draw(ctx,kind,x,y,r*(.8+.2*s),Math.sin(t*2)*.072,t%4>3.62?'wink':'');
      star(ctx,x-r-6,y-r*.66,4+Math.sin(t*4)*1.4,'#ffffeb');
      star(ctx,x+r+7,y-r*.16,5-Math.sin(t*4)*1.7,'white');
      ctx.restore();
    }
    for (const e of effects) paintEffect(e);
    const alert=game.alert;
    if (alert || !$('danger').hidden) {
      $('danger').hidden=!alert;
      $('limit').firstElementChild.style.transform='scaleX('+Math.min(1,alert/grace)+')';
    }
  }

  function wake() {
    clearTimeout(idle);
    if (!frame && !modal.open && !document.hidden && !game.over) frame=requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame); clearTimeout(idle);
    frame=lastTime=held=0; pointer=null;
  }
  function tick(now) {
    frame=0;
    const elapsed=lastTime?clamp((now-lastTime)/1000,0,.067):0;
    lastTime=now;
    time+=elapsed;
    if (held) aim=fits(aim+held*elapsed*275,game.current);
    if (!game.asleep || game.alert || game.wait) {
      fraction+=elapsed;
      while (fraction>=dt) { game.step(); fraction-=dt; }
      if (game.asleep && !game.alert) persistSoon();
    }
    for (const e of effects) e.age+=elapsed;
    while (effects.length && effects[0].age>1.1) effects.shift();
    paint();
    if (game.over) { save(); show('over'); return; }
    if (held || !game.asleep || game.alert || game.wait || effects.length) wake();
    else {
      lastTime=0;
      if (!reduced.matches) idle=setTimeout(()=>{time+=.1;wake();},100);
    }
  }

  function resize() {
    lastRect=canvas.getBoundingClientRect();
    const scale=Math.min(2,window.devicePixelRatio||1)*lastRect.width/width;
    if (!scale) return;
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(H*scale);
    ctx.setTransform(scale,0,0,scale,pad*scale,0);
    paint();
  }
  function drop() {
    if (!game.drop(aim)) return;
    audioOn(); note(460,230,.11,.036);
    update(); persistSoon(); wake();
  }
  function point(e) {
    aim=clamp((e.clientX-lastRect.left)*width/lastRect.width-pad,0,W);
    wake();
  }
  canvas.addEventListener('pointerdown',e=>{
    if (pointer!==null || e.button!==0 || !e.isPrimary || modal.open || game.over) return;
    e.preventDefault();
    audioOn(); lastRect=canvas.getBoundingClientRect();
    pointer=e.pointerId;
    try { canvas.setPointerCapture(pointer); } catch {}
    point(e);
  });
  canvas.addEventListener('pointermove',e=>{
    if (pointer===e.pointerId || (pointer===null && e.pointerType==='mouse')) point(e);
  });
  canvas.addEventListener('pointerup',e=>{
    if (pointer!==e.pointerId) return;
    pointer=null;
    point(e);
    if (e.clientY>=lastRect.top-30 && e.clientY<=lastRect.bottom+30) drop();
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,e=>{ if (pointer===e.pointerId) pointer=null; });
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  document.addEventListener('keydown',e=>{
    if (e.metaKey||e.ctrlKey||e.altKey) return;
    if (e.code==='KeyP' && !e.repeat) {
      if (activeDialog==='pause') resume();
      else if (!modal.open) show('pause');
      return;
    }
    if (modal.open || game.over) return;
    if (e.key==='Escape') { show('pause'); return; }
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      if (document.activeElement!==canvas) canvas.focus({preventScroll:true});
      held=e.key==='ArrowLeft'?-1:1;
      if (!e.repeat) aim=fits(aim+held*9,game.current);
      wake();
    }
    if ((e.key===' '||e.key==='Enter') && !e.target.closest('a,button')) {
      e.preventDefault(); if (!e.repeat) drop();
    }
  });
  document.addEventListener('keyup',e=>{ if (e.key==='ArrowLeft'||e.key==='ArrowRight') held=0; });
  window.addEventListener('blur',()=>{ pointer=null; held=0; });

  function resume() {
    activeDialog='';
    modal.close();
    wake();
  }
  function restart() {
    start(); save(); paint(); resume();
  }
  function show(which) {
    stop();
    activeDialog=which;
    const content=$('content'), actions=$('actions');
    content.replaceChildren(); actions.replaceChildren();
    function action(text,fn) {
      const b=document.createElement('button');
      b.textContent=text; b.onclick=fn; actions.append(b);
    }
    function paragraph(text) {
      const p=document.createElement('p');
      p.textContent=text; content.append(p);
    }
    const picture=document.createElement('canvas');
    picture.width=540; picture.height=202; content.append(picture);
    const c=picture.getContext('2d');
    const title={help:'Як грати',pause:'Пауза',again:'Нова гра?',over:'Банка повна!',album:'Як ростуть фрукти'};
    $('heading').textContent=title[which];
    if (which==='help') {
      draw(c,0,74,112,55,-.15,'',.8);
      draw(c,0,240,112,55,.15,'',-.8);
      draw(c,1,443,110,81,.08,'happy');
      c.fillStyle='#805144'; c.font='800 52px Rubik'; c.fillText('+',141,129); c.fillText('=',320,129);
      paragraph('Торкнися банки або веди пальцем і відпусти. На комп’ютері підійдуть миша чи стрілки й пробіл.');
      paragraph('Два однакові фрукти дають один більший. Кілька злиттів за хід множать бали до ×5.');
      paragraph('Вирости кавун! Два кавуни звільнять місце. Якщо фрукти затримаються над червоною лінією, гра завершиться.');
      action('Зрозуміло',resume);
    } else if (which==='album') {
      picture.remove();
      paragraph('Кожна пара відкриває наступний фрукт. У списку вказані бали за злиття без комбо.');
      const list=document.createElement('ol');
      names.forEach((name,i)=>{
        const item=document.createElement('li');
        const icon=document.createElement('canvas');
        icon.width=90; icon.height=95;
        draw(icon.getContext('2d'),i,45,56,35);
        const label=document.createElement('span'), value=document.createElement('b');
        label.textContent=name; value.textContent=i?'+'+points[i]:'Старт';
        label.append(value); item.append(icon,label); list.append(item);
      });
      content.append(list);
      paragraph('Два кавуни дають +800 і звільняють місце.');
      action('До гри',resume);
    } else {
      draw(c,game.high,270,121,77,-.07,which==='over'?'happy':'wink');
      if (which==='again') {
        paragraph('Поточна партія завершиться. Рекорд збережеться.');
        action('Продовжити партію',resume);
        action('Почати спочатку',restart);
      } else {
        paragraph('Рахунок '+format(game.score)+'  ·  Рекорд '+format(best));
        if (which==='over') {
          paragraph('Найбільший фрукт у цій партії — '+names[game.high].toLowerCase()+'.');
          action('Зіграти ще',restart);
          action('Усі ігри',()=>location.assign('../'));
        } else {
          action('Продовжити',resume);
          action('Нова гра',()=>show('again'));
        }
      }
    }
    if (!modal.open) modal.showModal();
    modal.scrollTop=0;
    actions.firstElementChild.focus({preventScroll:true});
  }
  modal.addEventListener('cancel',e=>{
    e.preventDefault();
    if (!game.over) resume();
  });
  for (const [id,which] of [['help','help'],['pause','pause'],['ladder','album']]) {
    $(id).onclick=()=>show(which);
  }
  $('sound').onclick=()=>{
    sound=!sound;
    if (sound) { audioOn(); note(440,660,.2,.05); }
    update(); save();
  };
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      stop(); save();
      if (game.moves && !modal.open) show('pause');
    } else wake();
  });
  window.addEventListener('storage',e=>{
    if (e.key!==key || !e.newValue) return;
    try {
      const high=JSON.parse(e.newValue).best;
      if (Number.isSafeInteger(high) && high>best) { best=high; update(); }
    } catch {}
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('pageshow',wake);
  start(old?.game);
  decorations();
  document.fonts.load('900 120px Rubik','ФРУКТ').then(decorations).catch(()=>{});
  new ResizeObserver(resize).observe(canvas);
  resize();
  if (game.over) show('over'); else wake();
})();
