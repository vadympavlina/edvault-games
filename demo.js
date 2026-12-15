// Невеликі ігрові сцени для перевірки переходу з каталогу.
(() => {
  let cleanup = () => {};
  window.stopGame = () => { cleanup(); cleanup = () => {}; };
  window.startGame = (id, mount) => {
    window.stopGame();
    const labels = [
      'Натискайте на зірки або пробіл. Зберіть 10 зірок за 15 секунд.',
      'Змінюйте смуги стрілками або торкніться потрібної смуги. Оминіть 12 конусів.',
      'Коли з’явиться «Старт», натисніть свою половину екрана або клавішу A чи L. Хто поспішить, віддає бал супернику. Гра до трьох балів.'
    ];
    mount.innerHTML=`<p>${labels[id]}</p><div class="stage"><div class="hud"><strong></strong><span></span></div>
      ${id===2?'<div class="duel"><button class="red">A</button><button class="blue">L</button><strong></strong></div>':'<canvas width="800" height="580" tabindex="0"></canvas>'}
      <div class="curtain"><strong></strong><button class="play">Почати</button></div></div>`;
    const find = selector => mount.querySelector(selector);
    const overlay = find('.curtain'), start = find('.play'), score = find('.hud strong'), clock = find('.hud span');
    const pad = find('canvas'), g = pad?.getContext('2d');
    const events = new AbortController();
    let running=false, frame=0, timer=0, previous=0;
    function on(target, type, fn){ target.addEventListener(type, fn, {signal:events.signal}); }
    cleanup=()=>{ running=false;clearTimeout(timer);cancelAnimationFrame(frame);events.abort(); };
    function finish(text){
      running=false;
      cancelAnimationFrame(frame);clearTimeout(timer);
      find('.curtain strong').textContent=text;
      overlay.hidden=false; start.textContent='Ще раз'; start.focus({preventScroll:true});
    }
    function loop(t){
      if (!running) return;
      const dt=Math.max(0,Math.min(.08,(t-previous)/1000));
      previous=t; draw(dt);
      if(running) frame=requestAnimationFrame(loop);
    }
    let reset, draw, act;
    function circle(x,y,r,color){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    function box(x,y,w,h,r,color){
      g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
    }
    function poly(points,color){
      g.fillStyle=color;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill();
    }
    if(id===0){
      let from,to,jump,n,seconds;
      function island([x,y]){
        poly([[x-75,y+43],[x+75,y+43],[x+34,y+103],[x-17,y+117],[x-57,y+84]],'#884560');
        box(x-82,y+28,164,31,15,'#258976');box(x-84,y+21,168,23,14,'#a4ef65');
      }
      function panda(x,y){
        circle(x,y,34,'#cf4826');
        for(const i of [-1,1]){
          circle(x+i*34,y-59,16,'#ad4024');circle(x+i*34,y-59,9,'#ffe9cf');
          circle(x+i*19,y+15,13,'#422c38');
        }
        box(x-39,y-14,78,15,7,'#0aa9b0');
        box(x-46,y-66,92,59,28,'#f36328');
        for(const i of [-1,1]){
          circle(x+i*22,y-30,16,'#fff3e1');circle(x+i*21,y-32,7,'#302336');
          circle(x+i*21+2,y-34,2,'white');
        }
        circle(x,y-22,12,'#fff3e1');circle(x,y-24,5,'#362132');
      }
      reset=()=>{from=[155,397];to=[610,220];jump=0;n=0;seconds=15;};
      draw=dt=>{
        seconds-=dt;
        const bg=g.createLinearGradient(0,0,0,580);bg.addColorStop(0,'#177eba');bg.addColorStop(1,'#a6f4e5');
        g.fillStyle=bg;g.fillRect(0,0,800,580);
        for(let k=0;k<5;k++){
          const x=(100+k*243+seconds*8)%900-60,y=125+(k%3)*156;
          box(x,y,166,34,17,'#ffffff55');circle(x+60,y,32,'#ffffff55');
        }
        island(from);island(to);
        const t=Math.min(jump,1), x=from[0]+(to[0]-from[0])*t, y=from[1]+(to[1]-from[1])*t-412*t*(1-t);
        panda(x,y);
        circle(to[0],to[1]-39,64,'#fff6be50');
        poly(Array.from({length:10},(_,i)=>{
          const a=i*Math.PI/5-Math.PI/2,r=i%2?24:51;
          return [to[0]+Math.cos(a)*r,to[1]-39+Math.sin(a)*r];
        }),'#ffeb56');
        if(jump){
          jump+=dt*3.1;
          if(jump>=1){
            n++;from=to;to=[from[0]>400?135+Math.random()*175:506+Math.random()*160,200+Math.random()*216];jump=0;
          }
        }
        score.textContent='Зірки  '+n+' / 10';clock.textContent=Math.max(0,Math.ceil(seconds))+' с';
        if(n===10)finish('Усі зірки зібрано!');
        else if(seconds<=0)finish('Зібрано зірок — '+n);
      };
      act=(x,y)=>{if(!jump && (x==null||Math.hypot(x-to[0],y-to[1]+39)<88))jump=.01;};
    } else if(id===1){
      let lane,cone,cx,cy,offset,n;
      reset=()=>{lane=1;cx=400;cone=1;cy=-35;offset=n=0;};
      draw=dt=>{
        const v=290+n*20;
        offset=(offset+dt*v)%108;
        cy+=dt*v;
        cx+=(200+lane*200-cx)*Math.min(1,dt*17);
        g.fillStyle='#44385b';g.fillRect(0,0,800,580);
        for(const x of [0,706]){
          box(x,0,94,580,0,'#ba5673');
          for(let j=-1;j<=6;j++)box(x+42,j*108+offset,14,61,3,'#ffb680');
        }
        for(const x of [300,500])for(let j=-1;j<=6;j++)box(x-4,j*108+offset,8,64,3,'#fff5e796');
        const tx=200+cone*200;
        box(tx-53,cy+26,106,19,7,'#231f38');
        poly([[tx-40,cy+26],[tx-9,cy-53],[tx+9,cy-53],[tx+40,cy+26]],'#ff692c');
        poly([[tx-22,cy-18],[tx+22,cy-18],[tx+30,cy+2],[tx-30,cy+2]],'#fff5df');
        for(const x of [cx-54,cx+35])for(const y of [411,491])box(x,y,19,37,7,'#12132b');
        box(cx-48,387,96,163,24,'#e34328');box(cx-45,379,90,160,22,'#ff9a25');
        box(cx-6,379,12,157,3,'#ffe685');box(cx-35,418,70,82,15,'#213550');
        box(cx-32,441,64,39,7,'#ff9a25');
        for(const x of [cx-36,cx+13])box(x,389,23,13,5,'#fff9d9');
        if(Math.abs(tx-cx)<76 && cy>348&&cy<563)finish('Пройдено конусів — '+n);
        else if(cy>=635){cy=-48;cone=Math.floor(Math.random()*3);n++;}
        score.textContent='Конуси  '+n+' / 12';clock.textContent='Смуга '+(lane+1);
        if(n>=12)finish('Фініш! Усі конуси позаду.');
      };
      act=(x,y,key)=>{lane=key?Math.max(0,Math.min(2,lane+(key==='ArrowLeft'?-1:1))):x<300?0:x<500?1:2;};
    } else {
      const text=find('.duel strong');
      let points,phase;
      const show=()=>{score.textContent='A   '+points[0];clock.textContent=points[1]+'   L';};
      const round=()=>{
        phase='wait';text.textContent='Чекайте…';
        timer=setTimeout(()=>{phase='go';text.textContent='Старт!';},1200+Math.random()*2100);
      };
      reset=()=>{points=[0,0];show();round();};
      function hit(i){
        if(!running||phase==='pause')return;
        clearTimeout(timer);
        const win=phase==='go'?i:1-i;
        points[win]++;show();
        text.textContent=(phase==='wait'?'Зарано! ':'')+'+1 для '+(win?'L':'A');
        phase='pause';
        if(points[win]===3)finish('Перемога '+(win?'L':'A')+'!');
        else timer=setTimeout(round,1050);
      }
      on(find('.red'),'click',()=>hit(0));on(find('.blue'),'click',()=>hit(1));
      on(document,'keydown',e=>{if(!e.repeat&&['KeyA','KeyL'].includes(e.code))hit(e.code==='KeyA'?0:1);});
    }
    if(pad){
      reset();draw(0);
      on(pad,'pointerdown',e=>{
        if(!running)return;
        const r=pad.getBoundingClientRect();
        act((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*580/r.height);
      });
      on(document,'keydown',e=>{
        if(!running||e.repeat||!(id===0?e.code==='Space':['ArrowLeft','ArrowRight'].includes(e.code)))return;
        e.preventDefault();act(null,null,e.code);
      });
    }
    start.onclick=()=>{
      overlay.hidden=true;running=true;reset();
      if(pad){pad.focus({preventScroll:true});previous=performance.now();frame=requestAnimationFrame(loop);}
    };
    start.focus({preventScroll:true});
  };
})();
