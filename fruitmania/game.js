'use strict';
(() => {
  const {Jar,W,H,hand,floor,line,grace,dt,joinTime,fits,names,radii,points,max,clamp} = Orchard;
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
  let badge=null, slow=0, economy=false;
  const guide={match:null};
  const halo=document.createElement('canvas');
  halo.width=halo.height=160;
  const light=halo.getContext('2d');
  const glow=light.createRadialGradient(80,80,0,80,80,80);
  glow.addColorStop(0,'#fffaddfc'); glow.addColorStop(.55,'#ffeb84bf'); glow.addColorStop(1,'#fff69c00');
  light.fillStyle=glow; light.fillRect(0,0,160,160);
  const sparkles=Array.from({length:32},(_,i)=>{
    const a=i*2.39996+.38;
    return {dx:Math.sin(a),dy:Math.cos(a),angle:a,reach:.66+(i*11%17)/34};
  });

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
    const r=radii[Math.min(type,max)];
    const total=gain+(chain>1 && badge && badge.age<.9 ? badge.total : 0);
    const width=label?163:94;
    const offset=r+34;
    const center=clamp(x,width/2,W-width/2);
    badge={x:center,y:y-offset<106 ? y+offset : y-offset,age:0,total,width,
      image:makeBadge(total,label,width)};
    if (reduced.matches) return;
    effects.push({x,y,r,type,age:0,big,chain});
    if (effects.length>5) effects.shift();
    for (const b of game.fruits) {
      if (b.pop || b.join) continue;
      const dx=b.x-x, dy=b.y-y;
      if (dx*dx+dy*dy<(b.r+r+48)**2) {
        b.cheerUntil=time+.46;
        b.cheerX=x;
      }
    }
    $('score').animate?.([{transform:'scale(1)'},{transform:'scale(1.17)',color:'#ef5629',offset:.32},
      {transform:'scale(1)'}],{duration:270,easing:'ease-out'});
  }
  function makeBadge(total,label,width) {
    const el=document.createElement('canvas');
    el.width=width*2; el.height=130;
    const c=el.getContext('2d');
    c.scale(2,2); c.translate(width/2,32); c.lineJoin='round'; c.textAlign='center';
    const words=(text,y,size,color)=>{
      c.font='900 '+size+'px Rubik,sans-serif';
      c.strokeStyle='#6c2842'; c.lineWidth=5.4; c.strokeText(text,0,y,width-8);
      c.fillStyle=color; c.fillText(text,0,y,width-8);
    };
    if (label) words(label,-5,24,'#ffeb51');
    words('+'+total,label?23:10,27,'#fffdeb');
    return el;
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
    effects=[]; badge=null;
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

  function paintEffect({age,x,y,r,big,type,chain}) {
    const t=age/.72, p=palette[type-1];
    const count=economy?(big?18:9):(big?32:17);
    ctx.save();
    ctx.translate(x,y);
    if (big || (chain>=3 && !economy)) {
      // An extra arc of confetti clears the face, even against the floor.
      const n=economy?10:big?24:14;
      ctx.globalAlpha=Math.min(1,(1-t)*3);
      for (let i=0;i<n;i++) {
        const s=sparkles[i];
        const reach=(r+106)*s.reach;
        const u=s.dx*reach*(.36+1.2*t);
        const v=-r*.5-(.52+Math.abs(s.dy))*reach*3.4*t*(1-t)+50*t*t;
        const size=(1-t)*6;
        oval(ctx,u,v,size*.62,size*1.45,palette[i%palette.length][1],s.angle+t*9);
        if (i%4===0) star(ctx,u+5,v-11,size*1.5,'#ffffe6');
      }
    }
    if (t<.46) {
      const f=t/.46;
      ctx.globalAlpha=1-f;
      ctx.lineWidth=5-4*f;
      ctx.strokeStyle='#ffffe9';
      ctx.beginPath();
      ctx.arc(0,0,r*(.63+.88*f)+17*f,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.globalAlpha=Math.min(1,(1-t)*2.8);
    const scale=1-t*t;
    const speed=big?1.4:1;
    for (let i=0;i<count;i++) {
      const s=sparkles[i];
      const d=r*.55+(r*.7+62)*s.reach*(1-(1-t)**3)*speed;
      const u=s.dx*d, v=s.dy*d-105*t+164*t*t;
      if (i%3===0) {
        const size=(9+3*(i%2))*scale;
        star(ctx,u,v,size,'#ffb214');
        star(ctx,u,v,size*.76,'#fffdeb');
      } else if (i%3===1) {
        oval(ctx,u,v,4.2*scale,8*scale,p[2],-s.angle);
        oval(ctx,u-.6*scale,v-scale,3.4*scale,6.6*scale,p[0],-s.angle);
      } else {
        oval(ctx,u,v,3.6*scale,3.6*scale,'#fffde5');
        if (!economy) oval(ctx,u*1.14,v*1.14,2.2*scale,2.2*scale,p[1]);
      }
    }
    ctx.restore();
  }

  function paintBadge() {
    const {x,y,width,age,image}=badge;
    const t=Math.min(1,age*5.4);
    const size=reduced.matches?1:1-Math.cos(5*t)*.36*(1-t);
    ctx.save(); ctx.globalAlpha=clamp((1.07-age)*4.5,0,1);
    ctx.translate(x,y-(reduced.matches?0:37*age));
    ctx.scale(size,size);
    ctx.drawImage(image,-width/2,-32,width,65);
    ctx.restore();
  }

  function paintFruit(b,x,y,angle,t,target) {
    const still=reduced.matches;
    const phase=t*2.65+b.id*2.29;
    const blink=!still && (t+b.id*1.7)%(3.2+(b.id%6)*.35)<.14;
    const cheer=!still && b.cheerUntil>time;
    let face=blink?'blink':'',normal=0,squash=0,scale=1;
    let look=clamp((target-x)/139+Math.sin(phase*.48)*.3,-1,1);
    let lookY=still?0:-.28+.16*Math.sin(phase);
    let tilt=still?0:.05*Math.sin(phase);
    if (b.join) {
      const mate=b.join.a===b ? b.join.b : b.join.a;
      const progress=clamp(b.join.age/joinTime,0,1);
      face=progress<.52?'shine':'happy';
      look=clamp((mate.x-b.x)/b.r,-1,1);
      lookY=clamp((mate.y-b.y)/b.r,-1,1);
      if (!still) {
        normal=Math.atan2(b.x-mate.x,mate.y-b.y);
        squash=.29*progress*progress;
        scale=1-.11*progress;
        tilt+=look*progress*.3;
      }
    } else if (b.pop>0) {
      const p=1-b.pop;
      face=p<.56?'shine':'happy';
      if (!still) {
        scale=1-.39*Math.cos(10.5*p)*b.pop*b.pop;
        squash=.16*Math.sin(11*p)*b.pop;
        tilt+=Math.sin(p*13)*b.pop*.46;
      }
    } else if (b.hit>.12) {
      face=b.hit>.47?'squish':'blink';
      if (!still) {
        normal=b.normal;
        squash=b.hit*.21*Math.cos((1-b.hit)*6.3);
        tilt+=b.hit*.28*Math.sin(phase*2);
        if (floor-b.y-b.r<1 && !normal) y+=b.r*squash/(1+squash);
      }
    } else if (b.vy>156) {
      face='fall'; lookY=1;
      if (!still) {
        squash=-Math.min(.11,b.vy/8200);
        tilt+=Math.sin(t*24)*.18;
      }
    } else if (b.y-b.r<line && game.alert) {
      face='worry'; lookY=-.8;
    } else if (guide.match===b && !still && !blink) {
      face='shine'; lookY=-.95;
      tilt+=.1*Math.sin(t*7);
    } else if (cheer) {
      look=clamp((b.cheerX-x)/85,-1,1);
      face=b.id%2?'wink':'happy';
      tilt+=Math.sin((b.cheerUntil-time)*14)*.17;
    } else if (!still) {
      // Breathing stays anchored at the point of support.
      squash=.009*Math.sin(phase);
      y+=b.r*squash;
      angle+=.019*Math.sin(phase*.78);
    }
    if (economy && !b.join && !b.pop) tilt=0;
    draw(ctx,b.kind,x,y,b.r*scale,angle,face,look,squash,false,normal,tilt,lookY);
  }

  function paint() {
    ctx.clearRect(-pad,0,width,H);
    const t=faceTime(), kind=game.current, x=fits(aim,kind), r=radii[kind];
    guide.match=null;
    if (!game.wait && !game.over) {
      const y=game.landing(x,guide);
      if (y>hand+r*2) {
        ctx.save();
        ctx.setLineDash([2,9]); ctx.lineCap='round'; ctx.lineWidth=3.2;
        const match=guide.match;
        if (match && !reduced.matches) ctx.lineDashOffset=-t*20;
        ctx.strokeStyle=match?'#00896ab0':'#216f798f'; ctx.beginPath();
        ctx.moveTo(x,hand+r+6); ctx.lineTo(x,y-r); ctx.stroke();
        ctx.setLineDash([]); ctx.lineWidth=2.4;
        ctx.strokeStyle=palette[kind][3]+'aa'; ctx.fillStyle=palette[kind][1]+'3b';
        ctx.beginPath(); ctx.arc(x,y,r-1,0,Math.PI*2); ctx.fill(); ctx.stroke();
        if (match) {
          const u=match.x,v=match.y,d=match.r;
          ctx.strokeStyle='#fffcdb';
          ctx.lineWidth=2.4;
          ctx.beginPath(); ctx.arc(u,v,d+3+Math.sin(t*4),0,Math.PI*2); ctx.stroke();
          star(ctx,u+d*.94,v-d*.58,5,'#fffcaf');
          star(ctx,u-d*.93,v-d*.78,3.7,'white');
        }
        ctx.restore();
      }
    }
    for (const b of game.fruits) {
      const gap=floor-b.y-b.r;
      if (gap<38) {
        ctx.globalAlpha=1-Math.max(0,gap)/38;
        oval(ctx,b.x,floor-1,b.r*.83,b.r*.11,'#6436383b');
      }
    }
    ctx.globalAlpha=1;
    for (const pair of game.joins) {
      if (reduced.matches) break;
      const {a,b}=pair, d=a.r*2.24;
      ctx.drawImage(halo,(a.x+b.x)/2-d,(a.y+b.y)/2-d,d*2,d*2);
    }
    for (const e of effects) {
      if (e.age>.32) continue;
      ctx.globalAlpha=1-e.age/.32;
      const d=e.r*2+28;
      ctx.drawImage(halo,e.x-d,e.y-d,d*2,d*2);
    }
    ctx.globalAlpha=1;
    // Blend between fixed physics steps, including on 90/120 Hz displays.
    const lerp=game.asleep || game.over ? 1 : clamp(fraction/dt,0,1);
    for (const b of game.fruits) {
      paintFruit(b,b.px+(b.x-b.px)*lerp,b.py+(b.y-b.py)*lerp,
        b.prevAngle+(b.angle-b.prevAngle)*lerp,t,x);
    }
    if (!game.over && game.wait<.12) {
      const s=reduced.matches?1:1-game.wait/.12;
      ctx.save();
      ctx.globalAlpha=s;
      const y=hand+Math.sin(t*3)*2.1;
      oval(ctx,x,90,r*.9,3.5,'#246f8040');
      const aiming=held || pointer!==null;
      const pose=aiming?'shine':t%4>3.62?'wink':'';
      draw(ctx,kind,x,y,r*(.8+.2*s),Math.sin(t*2)*.072,pose,0,0,false,0,.12*Math.sin(t*4),.9);
      star(ctx,x-r-6,y-r*.66,4+Math.sin(t*4)*1.4,'#ffffeb');
      star(ctx,x+r+7,y-r*.16,5-Math.sin(t*4)*1.7,'white');
      ctx.restore();
    }
    for (const e of effects) paintEffect(e);
    if (badge) paintBadge();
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
    // Shed decorative particles if several frames run long. Physics is identical.
    if (elapsed) {
      slow=clamp(slow+(elapsed>.024?3:-1),0,60);
      if (slow>24) economy=true;
      else if (slow<3) economy=false;
    }
    if (held) aim=fits(aim+held*elapsed*275,game.current);
    if (!game.asleep || game.alert || game.wait) {
      fraction+=elapsed;
      while (fraction>=dt) { game.step(); fraction-=dt; }
      if (game.asleep && !game.alert) persistSoon();
    }
    for (const e of effects) e.age+=elapsed;
    while (effects.length && effects[0].age>=.72) effects.shift();
    if (badge && (badge.age+=elapsed)>1.07) badge=null;
    paint();
    if (game.over) { save(); show('over'); return; }
    if (held || (pointer!==null && !reduced.matches) || !game.asleep || game.alert || game.wait || effects.length || badge) wake();
    else {
      lastTime=0;
      if (!reduced.matches) {
        const interval=economy?125:80;
        idle=setTimeout(()=>{time+=interval/1000; wake();},interval);
      }
    }
  }

  function resize() {
    lastRect=canvas.getBoundingClientRect();
    const scale=Math.min(2,window.devicePixelRatio||1)*lastRect.width/width;
    if (canvas.width===Math.round(width*scale) && canvas.height===Math.round(H*scale) && ctx.getTransform().e) return;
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
