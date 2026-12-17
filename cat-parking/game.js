'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const P=Parking, G=Garage;
  const {box,drawCar,star}=G;
  const space=$('space'),lot=$('lot'),road=$('road'),canvas=$('cars'),ctx=canvas.getContext('2d');
  const modal=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storage='edvault.cat-parking.1';
  const regions=['Сонячний причал','Таємна гавань','Круті віражі','Рибний ринок','Біля маяка'];
  const directions=['праворуч','вниз','ліворуч','вгору'];
  const colors=['Червона','Блакитна','Жовта','Бірюзова','Фіолетова','Рожева','Салатова','Помаранчева'];
  const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
  let data;
  try{data=JSON.parse(localStorage.getItem(storage))}catch{}
  let sound=data?.sound!==false;
  let cleared=Number.isInteger(data?.cleared)?clamp(data.cleared,0,Lots.length):0;
  let current=Number.isInteger(data?.current)?clamp(data.current,0,Math.min(cleared,Lots.length-1)):0;
  const runs=Lots.map((_,i)=>Array.isArray(data?.runs?.[i])?data.runs[i]:[]);
  let level,gone,buttons,units,audio;
  let flights=[],blocked=null,hint=-1,hover=-1,focus=-1,keyTime=0;
  let raf=0,idle=0,winTimer=0,view='',unsaved=false;
  function save(){
    runs[current]=Array.from(gone);
    try{localStorage.setItem(storage,JSON.stringify({current,cleared,runs,sound}));unsaved=false}
    catch{unsaved=true}
  }

  function audioOn(){
    if(!sound)return;
    try{
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function note(from,to,delay=0,duration=.15,volume=.05){
    if(!audio||!sound)return;
    const start=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.setValueAtTime(from,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+duration*.75);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+duration+.02);
  }
  document.addEventListener('pointerdown',audioOn,{passive:true});

  const locked=car=>car.locked&&!gone.has(level.key);
  const done=()=>gone.size===level.cars.length;
  function tell(text,notice=false){
    $('message').textContent=text;
    $('message').classList.toggle('notice',notice);
  }
  function instructions(){
    if(unsaved)return 'Не вдалося зберегти гру в браузері.';
    if(done())return 'Всі котики в дорозі!';
    if(level.key>=0&&!gone.has(level.key))return 'Випусти котика з ключем, щоб відкрити замки.';
    if(level.turns.size)return 'Бірюзова стрілка повертає машинку.';
    return 'Торкнися машинки з вільним виїздом.';
  }
  function label(car){
    const extra=locked(car)?'Замок. ':car.hasKey?'Ключ. ':'';
    return extra+colors[car.skin]+' машинка №'+(car.id+1)+', виїзд '+directions[car.dir]+
      (car.bends?', з поворотом':'')+(hint===car.id?', підказка':'');
  }
  function hud(){
    $('levels').setAttribute('aria-label','Рівень '+(current+1)+'. Вибрати рівень');
    $('level').textContent=current+1;
    $('count').textContent=gone.size+' / '+level.cars.length;
    $('count').setAttribute('aria-label','Виїхало '+gone.size+' із '+level.cars.length);
    $('progress').style.width=(gone.size/level.cars.length*100)+'%';
    $('sound').setAttribute('aria-pressed',sound);
    for(const car of level.cars){
      buttons[car.id].hidden=gone.has(car.id);
      buttons[car.id].setAttribute('aria-label',label(car));
    }
  }
  function load(index,restart=false){
    if(!Number.isInteger(index)||!Lots[index]||index>cleared)return;
    clearTimeout(winTimer);
    current=index;
    level=P.decode(Lots[current]);
    gone=P.replay(level,restart?[]:runs[current]);
    if(done()){
      cleared=Math.max(cleared,current+1);
      gone.clear();
    }
    units=level.size*100+80;
    hover=focus=hint=-1;blocked=null;flights=[];keyTime=0;
    buttons=level.cars.map(car=>{
      car.skin=(car.id*3+current)%8;
      car.coat=(car.id+current)%6;
      const [rx,ry]=car.rear,[hx,hy]=car.body.at(-1);
      car.x=(rx+hx+1)*50; car.y=(ry+hy+1)*50;
      car.angle=car.dir*Math.PI/2;
      car.route=[...car.body,...car.path,car.exit,P.point(car.exit,car.out),P.point(car.exit,car.out,2)];
      const b=document.createElement('button');
      const pct=n=>n/units*100+'%';
      b.style.left=pct(Math.min(hx,rx)*100+40);b.style.top=pct(Math.min(hy,ry)*100+40);
      b.style.width=pct((Math.abs(hx-rx)+1)*100);b.style.height=pct((Math.abs(hy-ry)+1)*100);
      b.onclick=()=>tap(car.id);
      b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=car.id;wake()}};
      b.onpointerleave=()=>{hover=-1;wake()};
      b.onfocus=()=>{focus=b.matches(':focus-visible')?car.id:-1;wake()};
      b.onblur=()=>{focus=-1;wake()};
      return b;
    });
    $('targets').replaceChildren(...buttons);
    save();hud();tell(instructions());resize();
  }
  function resize(){
    const bounds=space.getBoundingClientRect();
    const size=Math.floor(Math.min(bounds.width,bounds.height));
    if(!size)return;
    lot.style.width=lot.style.height=size+'px';
    const px=Math.round(size*Math.min(devicePixelRatio||1,2));
    for(const el of [road,canvas]){
      el.width=el.height=px;
      const scale=px/units;el.getContext('2d').setTransform(scale,0,0,scale,40*scale,40*scale);
    }
    G.lot(road.getContext('2d'),level,Math.floor(current/12));
    wake();
  }
  function suggest(){
    if(done())return;
    blocked=null;hint=P.suggestion(level,gone);
    hud();
    tell(level.cars[hint].hasKey?'Торкнися машинки з ключем.':'Торкнися підсвіченої машинки.');
    note(525,785);wake();
  }

  // A vehicle covers several cells. Sample a smooth bend at road arrows.
  function position(car,distance){
    const path=car.route;
    const i=Math.min(path.length-2,Math.floor(distance));
    const a=path[i],b=path[i+1],f=distance-i;
    const j=f<.5?i:i+1;
    const at=path[j],prev=path[j-1],next=path[j+1];
    let dx=b[0]-a[0],dy=b[1]-a[1];
    let x=a[0]+f*dx,y=a[1]+f*dy;
    if(prev&&next&&Math.abs(distance-j)<.45){
      const u=(distance-j+.45)/.9;
      const px=at[0]-prev[0],py=at[1]-prev[1];
      const nx=next[0]-at[0],ny=next[1]-at[1];
      x=at[0]+.45*(nx*u*u-px*(1-u)**2);
      y=at[1]+.45*(ny*u*u-py*(1-u)**2);
      dx=px*(1-u)+nx*u;dy=py*(1-u)+ny*u;
    }
    return {x:x*100+50,y:y*100+50,angle:Math.atan2(dy,dx)};
  }
  function tap(id){
    if(modal.open||done()||gone.has(id))return;
    const car=level.cars[id],now=performance.now(),keyboard=focus===id;
    const other=P.obstacle(level,gone,id);
    if(other!==undefined){
      if(hint!==-1){hint=-1;hud()}
      blocked={id,other,start:now};
      tell(locked(car)?'Спершу випусти котика з ключем.':'Шлях зайнятий. Звільни дорогу попереду.',true);
      note(240,165,0,.12,.047);note(215,185,.085,.13,.04);wake();return;
    }
    hint=hover=focus=-1;blocked=null;
    gone.add(id);
    if(car.hasKey)keyTime=now;
    if(!reduced.matches){
      const duration=350+(car.path.length+car.len)*52;
      // Stagger rapid taps on crossing routes, while independent cars move together.
      let start=now;
      const cells=new Set([...car.body,...car.path].map(P.cell));
      for(const active of flights){
        if(active.end>now && active.cells.some(k=>cells.has(k)))start=Math.max(start,active.end-70);
      }
      // Bound the wait for rapid taps. Compress the remaining animation time
      // around 'now' so cars already moving keep their current position.
      if(start-now>240){
        const speed=240/(start-now);
        for(const active of flights){
          active.start=now+(active.start-now)*speed;
          active.end=now+(active.end-now)*speed;
        }
        start=now+240;
      }
      flights.push({car,start,end:start+duration,cells:[...cells]});
    }
    note(245+car.coat*22,510+car.coat*27,0,.175,.049);
    note(450+car.coat*23,372+car.coat*24,.105,.17,.033);
    if(car.hasKey)[660,880,1100].forEach((v,i)=>note(v,v,.07+i*.09,.21));
    if(done())cleared=Math.max(cleared,current+1);
    hud();save();
    tell(car.hasKey?'Замки відкрито!':instructions());
    if(keyboard&&!done()){
      const next=buttons.findIndex((b,j)=>j>id&&!b.hidden);
      buttons[next===-1?buttons.findIndex(b=>!b.hidden):next].focus({preventScroll:true});
    }
    if(done()){
      const finish=flights.reduce((t,f)=>Math.max(t,f.end),now);
      winTimer=setTimeout(()=>show('win'),Math.max(0,finish-now)+80);
    }
    wake();
  }
  function outline(car,color,r){
    const w=car.len*100;
    ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.angle);
    box(ctx,-w/2+2,-48,w-4,96,29,color+'35',color,r);
    ctx.restore();
  }
  function guide(car,t){
    ctx.save();ctx.strokeStyle='#91ffdb';ctx.fillStyle='#91ffdb';
    ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=9;ctx.setLineDash([12,17]);
    ctx.lineDashOffset=-t*50;
    ctx.beginPath();ctx.moveTo(car.x,car.y);
    for(const [x,y] of car.path) ctx.lineTo(x*100+50,y*100+50);
    const edge=P.point(car.exit,car.out,-.46);
    ctx.lineTo(edge[0]*100+50,edge[1]*100+50);ctx.stroke();ctx.restore();
    outline(car,'#93ffcb',10+2*Math.sin(t*6));
  }
  function staticCar(car,t,now){
    const {x,y,id,angle,skin,coat}=car;
    const hit=blocked?.id===id,obstacle=blocked?.other===id;
    const lit=hint===id;
    const age=blocked?(now-blocked.start)/1000:1;
    const blink=!reduced.matches && (t+id*1.37)%(3.4+id%3*.46)<.18;
    const mood=hit&&age<.5?'bump':lit||id===hover?'happy':blink?'blink':'';
    const dim=(hint!==-1&&!lit)||(blocked&&!hit&&!obstacle);
    if(dim)ctx.globalAlpha=.46;
    if(hit)outline(car,'#fff1b0',5);
    else if(obstacle)outline(car,'#ff8766',8+Math.sin(t*9)*1.8);
    else if(lit)guide(car,t);
    else if(id===focus||id===hover)outline(car,'#fff6cb',5);
    const shift=hit&&age<.32&&!reduced.matches?Math.sin(age*26)*(1-age/.32)*9:0;
    const type=car.hasKey?'key':locked(car)?'lock':'';
    drawCar(ctx,car,x+Math.cos(angle)*shift,y+Math.sin(angle)*shift,angle,skin,coat,mood,type,Math.sin(t*2.5+id)*1.1);
    if(dim)ctx.globalAlpha=1;
    if(lit){
      const [hx,hy]=car.body.at(-1);
      star(ctx,100*hx+16,100*hy+11,15,'#ffac26');
      star(ctx,100*hx+16,100*hy+11,11,'#ffffd6');
      star(ctx,100*hx+89,100*hy+83,9,'#fffccc');
    }
    const unlock=(now-keyTime)/650;
    if(car.locked && keyTime && unlock<1 && !reduced.matches){
      for(let i=0;i<8;i++){
        const dist=23+45*unlock;
        star(ctx,x+Math.cos(i*.785)*dist,y+Math.sin(i*.785)*dist,10*(1-unlock));
      }
    }
  }
  function drive({car,start,end},now){
    const p=clamp((now-start)/(end-start));
    const offset=(car.len-1)/2;
    const length=car.route.length-1-2*offset;
    const travel=p*(.32+.68*p)*length;
    let {x,y,angle}=position(car,offset+travel);
    let size=1-.46*clamp((p-.78)/.22);
    if(car.bends){
      // Steer from the front and rear positions, so the van turns gradually
      // and shortens a little around the corner instead of swinging sideways.
      const rear=position(car,travel),front=position(car,travel+2*offset);
      const dx=front.x-rear.x,dy=front.y-rear.y;
      x=(front.x+rear.x)/2;y=(front.y+rear.y)/2;
      angle=Math.atan2(dy,dx);
      size*=clamp(Math.hypot(dx,dy)/(200*offset),.65,1);
    }
    ctx.save();ctx.globalAlpha=clamp((1-p)*5);
    for(let i=1;i<=4;i++){
      const at=travel-i*.27;
      if(at<=0)continue;
      const q=position(car,at);
      const off=(i%2===1?-1:1)*(15+2*i);
      G.oval(ctx,q.x-off*Math.sin(q.angle),q.y+off*Math.cos(q.angle),16-i*2,12-i,'#fffcefa8');
    }
    drawCar(ctx,car,x,y,angle,car.skin,car.coat,'happy','',-3*Math.sin(5*p),size);
    ctx.restore();
  }
  function frame(now){
    raf=0;
    if(document.hidden)return;
    const t=reduced.matches?0:now/1000;
    if(blocked&&now-blocked.start>1470){blocked=null;tell(instructions())}
    ctx.clearRect(-40,-40,units,units);
    for(const car of level.cars)if(!gone.has(car.id))staticCar(car,t,now);
    if(flights.length){
      flights=flights.filter(f=>now<f.end);
      for(const f of flights)drive(f,now);
    }
    if(modal.open)return;
    if(flights.length || (!reduced.matches && ((blocked&&now-blocked.start<360)||(keyTime&&now-keyTime<670))))wake();
    else if(!reduced.matches||blocked)idle=setTimeout(wake,blocked||hint!==-1?63:125);
  }
  function wake(){
    clearTimeout(idle);
    if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function close(){
    modal.close();view='';wake();
  }
  function show(kind){
    if(done()&&kind!=='win'&&kind!=='levels')return;
    if(done())clearTimeout(winTimer);
    view=kind;
    const content=$('content'),actions=$('actions');
    content.replaceChildren();actions.replaceChildren();
    $('close').hidden=kind==='win';
    $('heading').textContent={win:'Дорога вільна!',levels:'Парковки',restart:'Почати заново?',help:'Як грати'}[kind];
    function add(parent,tag,text,fn){
      const node=document.createElement(tag);parent.append(node);
      if(text)node.textContent=text;
      if(fn)node.onclick=fn;
      return node;
    }
    const text=str=>add(content,'p',str);
    function choice(str,fn){
      const b=add(actions,'button',str,fn);
      if(actions.childElementCount===1)b.className='yellow';
    }
    if(kind==='levels'){
      let page=Math.floor(current/12);
      function render(){
        content.replaceChildren();
        const tabs=add(content,'div');tabs.className='pages';
        const prev=add(tabs,'button','‹',()=>{page--;render()});
        prev.setAttribute('aria-label','Попередній район');prev.disabled=!page;
        const span=add(tabs,'span',regions[page]);
        add(span,'small','Пройдено '+cleared+' із '+Lots.length);
        const next=add(tabs,'button','›',()=>{page++;render()});
        next.setAttribute('aria-label','Наступний район');next.disabled=page===regions.length-1;
        const grid=add(content,'div');grid.className='grid';
        for(let i=page*12;i<page*12+12;i++){
          const b=add(grid,'button',String(i+1),()=>{close();load(i)});
          b.disabled=i>cleared;
          b.setAttribute('aria-label','Рівень '+(i+1)+(i<cleared?', пройдено':b.disabled?', закрито':''));
          if(i===current)b.setAttribute('aria-current','true');
          if(i<cleared){
            b.className='pass';
            b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="m4 12 6 6L20 6"/></svg>');
          }
          if(b.disabled)b.innerHTML='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>';
        }
      }
      render();choice('Повернутися',dismiss);
    }else if(kind==='restart'){
      text('Усі машинки цього рівня повернуться на свої місця. Відкриті рівні залишаться доступними.');
      choice('Продовжити гру',close);
      choice('Заново',()=>{close();load(current,true)});
    }else if(kind==='help'){
      const pic=add(content,'canvas');pic.width=720;pic.height=186;
      const g=pic.getContext('2d');g.scale(1.43,1.43);
      drawCar(g,{len:2},131,66,0,0,0,'happy','key');
      drawCar(g,{len:2},374,66,0,1,1,'','lock');
      text('Торкнися машинки, щоб вона поїхала за стрілкою. Якщо шлях зайнятий, спершу випусти котика попереду.');
      text('Машинка з ключем відкриває всі замки, коли виїжджає. Бірюзові стрілки на дорозі змінюють напрямок руху.');
      text('Кнопка «Підказка» покаже вільний виїзд. На клавіатурі використовуй стрілки, Enter і H.');
      choice('До гри',close);
    }else{
      const last=current===Lots.length-1;
      if(last)$('heading').textContent='Усі парковки вільні!';
      const driver=add(content,'img');driver.src='driver.webp';driver.alt='';
      text(last?'Усі котики з п’яти районів уже в дорозі!':'Рівень '+(current+1)+' пройдено. Усі котики в дорозі!');
      if(!last)choice('Наступний рівень',()=>{close();load(current+1)});
      choice('Вибрати рівень',()=>show('levels'));
      choice('Зіграти ще',()=>{close();load(current,true)});
      if(last)choice('Усі ігри',()=>location.assign('../'));
      [523,659,784,1047].forEach((v,i)=>note(v*.9,v,.09*i,.3));
    }
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    actions.firstElementChild.focus({preventScroll:true});
  }
  function dismiss(){
    if(view==='win')return;
    if(done())show('win');else close();
  }
  $('close').onclick=dismiss;
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  $('levels').onclick=()=>show('levels');
  $('restart').onclick=()=>show('restart');
  $('hint').onclick=suggest;
  $('help').onclick=()=>show('help');
  $('sound').onclick=()=>{sound=!sound;audioOn();note(440,700);save();hud()};
  document.addEventListener('keydown',e=>{
    if(modal.open||e.metaKey||e.ctrlKey||e.altKey||done())return;
    audioOn();
    if(e.code==='KeyH'&&!e.repeat)suggest();
    if(e.key==='Escape'){blocked=null;hint=-1;hud();tell(instructions());wake()}
    const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
    if(d<0)return;
    e.preventDefault();
    const next=level.cars.filter(a=>!gone.has(a.id));
    let id=next[0].id;
    const origin=level.cars[buttons.indexOf(document.activeElement)];
    if(origin){
      const [dx,dy]=P.vectors[d];
      let best=Infinity;
      id=origin.id;
      for(const car of next){
        const x=car.x-origin.x,y=car.y-origin.y,dist=x*dx+y*dy;
        const score=dist+1.9*Math.abs(x*dy-y*dx);
        if(dist>0&&score<best){id=car.id;best=score}
      }
    }
    buttons[id].focus({preventScroll:true});
  });
  const logo=()=>{
    const c=$('title').getContext('2d');c.clearRect(0,0,1360,484);G.title(c,0,0,1360);
  };
  logo();document.fonts.load('900 112px Rubik','КОТЯЧА').then(logo);
  // A reload from a victory screen resumes at the next unlocked parking lot.
  if(current<cleared && current+1<Lots.length){
    const previous=P.decode(Lots[current]);
    if(P.replay(previous,runs[current]).size===previous.cars.length)current++;
  }
  load(current);
  new ResizeObserver(resize).observe(space);
  window.addEventListener('resize',resize);
  reduced.addEventListener('change',wake);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearTimeout(idle);cancelAnimationFrame(raf);raf=0}
    else wake()
  });
})();
