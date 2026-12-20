'use strict';
(()=>{
  const J=Jelly,A=Sugar,$=id=>document.getElementById(id);
  const grid=$('grid'),board=$('board'),scene=$('scene'),c=scene.getContext('2d');
  const dialog=document.querySelector('dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const colors=['Рожева','Блакитна','Жовта','Зелена','Бузкова'];
  const signs=['серце','ромб','зірка','коло','плюс'];
  const directions=['вгору','праворуч','вниз','ліворуч'];
  const worlds=['Цукрова затока','Крижаний сад','Карамельні замки','Вир порталів','Ягідні острови','Палац солодощів'];
  const pad=69,storage='edvault.jelly.1',max=Sweets.length;
  const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
  let data;
  try{data=JSON.parse(localStorage.getItem(storage))}catch{}
  let sound=data?.sound!==false,failed=false;
  let cleared=Number.isInteger(data?.cleared)?clamp(data.cleared,0,max):0;
  let current=Number.isInteger(data?.current)?clamp(data.current,0,Math.min(cleared,max-1)):0;
  const runs=Sweets.map((_,i)=>Array.isArray(data?.runs?.[i])?data.runs[i]:[]);
  let L,pos,history,buttons,units,selected=-1,focus=-1,drag,hint,animation,bump;
  let frameId=0,idle=0,winTimer=0,view='',audio;
  const won=()=>J.count(pos)===pos.length;
  function save(){
    try{
      localStorage.setItem(storage,JSON.stringify({current:won()?Math.min(max-1,current+1):current,cleared,runs,sound}));
      failed=false;
    }catch{failed=true}
  }
  function tone(freq,delay=0,len=.15){
    if(!sound)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const a=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
      osc.frequency.setValueAtTime(freq*.78,a);osc.frequency.exponentialRampToValueAtTime(freq,a+.045);
      gain.gain.setValueAtTime(.001,a);gain.gain.exponentialRampToValueAtTime(.062,a+.012);
      gain.gain.exponentialRampToValueAtTime(.001,a+len);
      osc.connect(gain);gain.connect(audio.destination);osc.start(a);osc.stop(a+len+.01);
    }catch{}
  }
  function message(text,notice=false){
    $('tip').textContent=text;$('tip').classList.toggle('notice',notice);
  }
  const ice=b=>Math.max(0,b.ice-J.count(pos));
  const locked=b=>b.lock&&pos[L.key]>=0;
  function tip(){
    if(failed)return message('Прогрес не вдалося зберегти в браузері.',true);
    if(won())return message('Усі желейки на волі!');
    if(L.holes.length&&current<65)return message('Проведи маленьку желейку крізь вир на краю поля.');
    if(L.shapes.some(locked))return message('Виведи желейку з ключем, щоб відкрити замок.');
    if(L.shapes.some(ice))return message('Кожен вихід розтоплює один шар льоду.');
    if(L.holes.length)return message('Крізь портали проходять лише маленькі желейки.');
    if(current===0)return message('Тягни кожну желейку до воріт з її знаком.');
    message('Тягни желейку або торкнися її й вибери місце.');
  }
  function hud(){
    $('level').textContent=current+1;
    $('levels').setAttribute('aria-label','Рівень '+(current+1)+'. Вибрати рівень');
    $('rescued').textContent=J.count(pos)+' / '+pos.length;
    $('steps').textContent=history.length;
    $('sound').setAttribute('aria-pressed',sound);
    $('undo').disabled=!runs[current].length||won();
    $('hint').disabled=$('restart').disabled=won();
    for(const b of L.shapes){
      const {id,color,w,h}=b,p=pos[id],button=buttons[id];
      button.hidden=p<0;
      if(p<0)continue;
      const pct=k=>(pad+k*100)/units*100+'%';
      button.style.left=pct(p%L.n);button.style.top=pct(Math.floor(p/L.n));
      button.style.width=w*10000/units+'%';button.style.height=h*10000/units+'%';
      button.setAttribute('aria-pressed',selected===id);
      const extra=b.key?', з ключем':ice(b)?', шарів льоду '+ice(b):locked(b)?', ворота замкнено':'';
      button.setAttribute('aria-label',colors[color]+' желейка, '+signs[color]+extra+'. Ворота '+directions[b.d]+', позиція '+(b.k+1));
    }
  }
  function resetGesture(){
    selected=-1;drag=hint=bump=animation=null;
  }
  function load(index){
    if(!Number.isInteger(index)||index<0||index>cleared||index>=max)return;
    clearTimeout(winTimer);resetGesture();focus=-1;
    current=index;L=J.level(Sweets[index]);pos=L.start;units=L.n*100+2*pad;history=[];
    // Saved gestures are replayed as legal moves only. Drop an invalid suffix.
    for(const group of runs[index]){
      if(!Array.isArray(group)||!group.length)break;
      const replay=J.replay(L,group,pos);
      if(replay.steps.length!==group.length)break;
      history.push(pos);pos=replay.history.at(-1);
    }
    if(won()){pos=L.start;history=[]}
    runs[index].length=history.length;
    buttons=L.shapes.map(({id})=>{
      const el=document.createElement('button');
      el.onfocus=()=>{focus=el.matches(':focus-visible')?id:-1;wake()};
      el.onblur=()=>{focus=-1;wake()};
      el.onclick=e=>{if(!e.detail&&!drag&&!won())select(id)};
      return el;
    });
    $('targets').replaceChildren(...buttons);
    save();hud();tip();resize();
  }
  function resize(){
    const area=$('area').getBoundingClientRect(),size=Math.floor(Math.min(area.width,area.height));
    if(!size)return;
    if(drag)cancelDrag();
    grid.style.width=grid.style.height=size+'px';
    const pixels=Math.round(size*Math.min(devicePixelRatio||1,2)),scale=pixels/units;
    for(const el of [board,scene]){
      el.width=el.height=pixels;
      el.getContext('2d').setTransform(scale,0,0,scale,pad*scale,pad*scale);
    }
    A.board(board.getContext('2d'),L);wake();
  }
  const point=p=>[p%L.n,Math.floor(p/L.n)];
  const center=(b,p)=>[(p%L.n+b.w/2)*100,(Math.floor(p/L.n)+b.h/2)*100];
  const edgeMove=m=>m.to<0||m.via!=null;
  const endCell=m=>m.to<0?L.shapes[m.id].gate:m.via!=null?L.holes[m.via].p:m.to;
  function marker(m){
    const b=L.shapes[m.id],p=endCell(m);
    const x=(p%L.n+b.w/2)*100,y=(Math.floor(p/L.n)+b.h/2)*100;
    const reach=edgeMove(m)?30: -50;
    return [x+J.dx[m.d]*(b.w*50+reach),y+J.dy[m.d]*(b.h*50+reach)];
  }
  function bounce(id,text){
    bump={id,time:performance.now()};tone(159);message(text,true);wake();
  }
  function select(id){
    if(ice(L.shapes[id]))return bounce(id,'Щоб розтопити лід, виведи '+(ice(L.shapes[id])===1?'ще одну желейку.':'ще дві желейки.'));
    hint=null;selected=selected===id?-1:id;
    hud();tip();
    if(selected!==-1){
      const b=L.shapes[id];
      if(!J.moves(L,pos,id).length)return bounce(id,'Звільни місце поруч іншою желейкою.');
      message(locked(b)?'Спершу виведи желейку з ключем.':'Торкнися крапки або потягни желейку до воріт.');
      tone(485);
    }
    wake();
  }
  function commit(group,origin){
    if(!group.length||won())return;
    const last=group.at(-1),{id}=last;
    let next=pos;
    for(const step of group){
      if(!J.match(L,next,step))return;
      next=J.apply(next,step);
    }
    if(next[id]===pos[id])return;
    history.push(pos);runs[current].push(group);resetGesture();
    const b=L.shapes[id],rescued=last.to<0,portal=last.via!=null;
    const start=origin||center(b,pos[id]),end=center(b,endCell(last));
    if(edgeMove(last)){
      end[0]+=J.dx[last.d]*(b.w*50+25);
      end[1]+=J.dy[last.d]*(b.h*50+25);
    }
    const length=reduced.matches?0:portal?410:rescued?345:190;
    if(length)animation={id,start,end,move:last,time:performance.now(),length};
    pos=next;
    if(won()){cleared=Math.max(cleared,current+1);runs[current]=[]}
    save();hud();tip();
    if(rescued){
      tone(580);tone(840,.08);tone(1080,.14);
      if(!won()&&b.key)message('Замок відкрито!');
    }else if(portal){tone(390);tone(670,.08);tone(930,.17)}
    else tone(350+id*55);
    if(won()){
      if(length)winTimer=setTimeout(()=>show('win'),length+110);
      else show('win');
    }
    wake();
  }
  function undo(){
    if(!history.length||won())return;
    resetGesture();pos=history.pop();runs[current].pop();
    tone(260);save();hud();tip();wake();
  }
  function suggest(){
    if(won()||drag)return;
    resetGesture();
    const steps=J.route(L,pos);
    if(!steps){
      message('Поверни останній хід і спробуй інший шлях.',true);
    }else{
      hint=steps[0];selected=hint.id;
      const b=L.shapes[selected];
      const action=hint.to<0?'до воріт':hint.via!=null?'у портал':'до стрілки';
      const name=['рожеву','блакитну','жовту','зелену','бузкову'][b.color];
      message('Посунь '+name+' желейку '+directions[hint.d]+' '+action+'.',true);
    }
    tone(620);hud();wake();
  }

  // Each dot is centered on the leading cell of its destination. Longer
  // jellies can also use the rest of that leading row or column as a target.
  function atTarget(x,y){
    if(selected<0)return;
    const b=L.shapes[selected];
    let best,dist=Infinity;
    for(const m of J.moves(L,pos,selected)){
      const [cx,cy]=marker(m);
      const a=Math.abs(x-cx),v=Math.abs(y-cy);
      if(a>(m.d%2?51:b.w*50)||v>(m.d%2?b.h*50:51))continue;
      const delta=a+v;
      if(delta<dist){dist=delta;best=m}
    }
    return best;
  }
  function coords(e,bounds){
    return [(e.clientX-bounds.x)*units/bounds.width-pad,(e.clientY-bounds.y)*units/bounds.height-pad];
  }
  grid.addEventListener('pointerdown',e=>{
    if(drag||dialog.open||won()||!e.isPrimary||e.button!==0)return;
    const rect=grid.getBoundingClientRect(),[x,y]=coords(e,rect);
    const id=buttons.indexOf(e.target);
    if(id<0){
      const m=atTarget(x,y);
      if(m)return commit([m]);
      resetGesture();hud();tip();wake();return;
    }
    e.preventDefault();grid.setPointerCapture(e.pointerId);
    if(ice(L.shapes[id]))return select(id);
    animation=bump=null;
    const [cx,cy]=center(L.shapes[id],pos[id]);
    drag={id,pointer:e.pointerId,x,y,rect,cx,cy,drawX:cx,drawY:cy,active:false,steps:[],state:pos};
    wake();
  });
  function follow(e){
    const g=drag;
    if(!g||e.pointerId!==g.pointer)return;
    const [px,py]=coords(e,g.rect),x=px-g.x,y=py-g.y;
    if(!g.active&&Math.hypot(x,y)<13)return;
    if(!g.active){selected=g.id;hint=null;g.active=true;hud();tip()}
    const b=L.shapes[g.id],tx=x+g.cx,ty=y+g.cy;
    const mask=J.filled(L,pos,b.id);
    // Traverse one cell at a time even when a fast swipe skips pointer events.
    // Resolve the larger axis first, then slide along any blocking wall.
    for(let i=0;i<L.n*2;i++){
      const p=g.state[b.id],[a,v]=point(p),[cx,cy]=center(b,p);
      const u=tx-cx,r=ty-cy;
      const horizontal=u>0?1:3,vertical=r>0?2:0;
      const order=Math.abs(u)>Math.abs(r)?[horizontal,vertical]:[vertical,horizontal];
      const d=order.find(k=>Math.abs(k%2?u:r)>54&&J.fits(L.n,mask,b,a+J.dx[k],v+J.dy[k]));
      if(d===undefined)break;
      const m={id:b.id,d,to:p+J.dx[d]+J.dy[d]*L.n};
      if(g.steps.at(-1)?.d===d)g.steps.pop();
      g.steps.push(m);g.state=J.apply(g.state,m);
    }
    const p=g.state[b.id],[cx,cy]=center(b,p);
    const out=J.moves(L,g.state,b.id).filter(m=>edgeMove(m)&&endCell(m)===p);
    g.exit=out.find(m=>{
      const along=J.dx[m.d]*(tx-cx)+J.dy[m.d]*(ty-cy);
      return along>19||g.steps.at(-1)?.d===m.d&&along>=-34;
    });
    const fraction=(v,d)=>{
      const [a,r]=point(p);
      const allowed=J.fits(L.n,mask,b,a+J.dx[d],r+J.dy[d]);
      return clamp(v,-1,1)*Math.min(Math.abs(v),allowed?54:g.exit?.d===d?30:8);
    };
    g.drawX=cx+fraction(tx-cx,tx>cx?1:3);g.drawY=cy+fraction(ty-cy,ty>cy?2:0);
    wake();
  }
  grid.addEventListener('pointermove',follow);
  grid.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    follow(e);
    const g=drag;drag=null;
    if(!g.active)return select(g.id);
    if(g.exit)g.steps.push(g.exit);
    if(!g.exit&&g.state[g.id]===pos[g.id]){
      if(locked(L.shapes[g.id]))bounce(g.id,'Спершу виведи желейку з ключем.');
      else if(!g.steps.length)bounce(g.id,'Посунь желейку на вільну клітинку.');
      wake();return;
    }
    commit(g.steps,[g.drawX,g.drawY]);
  });
  function cancelDrag(){
    if(!drag)return;
    drag=null;selected=-1;hint=null;hud();tip();wake();
  }
  for(const type of ['pointercancel','lostpointercapture'])grid.addEventListener(type,e=>{
    if(drag?.pointer===e.pointerId)cancelDrag();
  });

  function guide(m,time){
    const [x,y]=center(L.shapes[m.id],pos[m.id]),[u,v]=marker(m);
    c.save();c.lineCap=c.lineJoin='round';
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.strokeStyle='#550f81';c.lineWidth=14;c.stroke();
    c.strokeStyle='#ffffcf';c.lineWidth=8;c.setLineDash([6,14]);c.lineDashOffset=-time*40;c.stroke();c.setLineDash([]);
    c.translate(u,v);c.rotate(m.d*Math.PI/2);
    A.oval(c,0,0,24,24,'#fffbea','#5e1981',4);
    A.path(c,'M-13 2L0-11 13 2M0-9V12',null,'#76209b',7);
    c.restore();
  }
  function drawMotion(now){
    const {id,start,end,move:m,length,time}=animation;
    const f=clamp((now-time)/length),b=L.shapes[id];
    const via=m.via!=null,leaving=edgeMove(m);
    const u=via?Math.min(1,f*1.75):f;
    const t=1-(1-u)**2;
    let x=start[0]+(end[0]-start[0])*t,y=start[1]+(end[1]-start[1])*t;
    let scale=leaving?1-clamp((u-.53)/.47):1;
    if(via&&u>=1){
      [x,y]=center(b,m.to);scale=clamp((f-.58)/.42);
    }
    const squash=Math.sin(u*Math.PI*2)*.11;
    if(scale>.015)A.candy(c,b,x,y,{happy:true,sx:(1+squash)*scale,sy:(1-squash)*scale,turn:via?u*2.4*(u<1?1:0):0});
    if(m.to<0){
      const saved=J.count(pos);
      for(const other of L.shapes){
        const thaw=other.ice===saved;
        if(!thaw&&!(other.lock&&b.key))continue;
        const [cx,cy]=thaw?center(other,pos[other.id]):marker({id:other.id,d:other.d,to:-1});
        for(let k=0;k<9;k++){
          const r=(thaw?23:12)+f*(30+(k%3)*12),a=k*2.4;
          A.star(c,cx+Math.sin(a)*r,cy+Math.cos(a)*r+18*f*f,(1-f)*(12+k%4),thaw?'#c4fbff':'#ffec65');
        }
      }
    }
    if(leaving&&f>.28){
      const p=(f-.28)/.72;
      for(let k=0;k<14;k++){
        const r=15+p*(65+k%5*17),a=k*2.4;
        A.star(c,end[0]+Math.sin(a)*r,end[1]+Math.cos(a)*r+20*p*p,(1-p)*(10+k%5),k%2?'#fff8b2':A.colors[b.color][0]);
      }
    }
  }
  function frame(now){
    frameId=0;
    if(document.hidden)return;
    if(animation&&now-animation.time>=animation.length)animation=null;
    if(bump&&now-bump.time>1350){bump=null;tip()}
    const time=reduced.matches?0:now/1000;
    c.clearRect(-pad,-pad,units,units);
    const active=drag?.active?drag.id:selected;
    for(const b of L.shapes){
      if(pos[b.id]>=0||animation?.id===b.id)A.gate(c,L,b,b.id===active,locked(b));
    }
    for(const hole of L.holes)A.portal(c,L,hole,time);
    if(hint)guide(hint,time);
    else if(active!==-1&&!drag?.active){
      for(const m of J.moves(L,pos,active)){
        const [x,y]=marker(m);
        if(edgeMove(m))continue;
        A.oval(c,x,y,14,14,A.colors[L.shapes[active].color][1],'#fff6ee',3);
        A.oval(c,x-2,y-3,5,4,'#fff9f7');
      }
    }
    function draw(b){
      const id=b.id;
      if(pos[id]<0||id===animation?.id)return;
      const picked=drag?.id===id,hit=bump?.id===id&&now-bump.time<345;
      let [x,y]=center(b,pos[id]);
      const opts={ice:ice(b),blink:!reduced.matches&&(time+b.color*1.07)%(3.2+id*.25)<.15,bump:hit};
      if(picked){
        x=drag.drawX;y=drag.drawY;
        const [a,v]=center(b,drag.state[id]);
        opts.lookX=clamp((x-a)*.11,-4,4);opts.lookY=clamp((y-v)*.1,-3,3);
        opts.sx=1.015+(Math.abs(x-a)-Math.abs(y-v))*.0013;opts.sy=2.03-opts.sx;
        opts.happy=true;
      }else if(hit&&!reduced.matches)x+=Math.sin((now-bump.time)*.046)*5;
      if(id===active||id===focus||picked)opts.halo='#fff8b1';
      if(hint&&id!==active)c.globalAlpha=.55;
      A.candy(c,b,x,y,opts);
      c.globalAlpha=1;
      if(hint&&id===active)A.star(c,x+b.w*46,y-b.h*41,13+3*Math.sin(6*time));
    }
    for(const b of L.shapes)if(b.id!==active)draw(b);
    if(active!==-1)draw(L.shapes[active]);
    if(animation)drawMotion(now);
    if(dialog.open)return;
    if(animation||(!reduced.matches&&bump&&now-bump.time<365))wake();
    else if(!reduced.matches||bump)idle=setTimeout(wake,hint||L.holes.length?70:125);
  }
  function wake(){
    clearTimeout(idle);
    if(!frameId&&!document.hidden)frameId=requestAnimationFrame(frame);
  }
  function close(){
    dialog.close();view='';wake();
  }
  function dismiss(){
    if(view==='win')return;
    if(won())show('win');else close();
  }
  function show(kind){
    if(won()&&kind!=='win'&&kind!=='levels')return;
    cancelDrag();clearTimeout(winTimer);
    view=kind;
    const content=$('content'),actions=$('actions');
    content.replaceChildren();actions.replaceChildren();
    $('close').hidden=kind==='win';
    $('heading').textContent={levels:'Вибери рівень',help:'Як грати',restart:'Почати заново?',win:'Усі на волі!'}[kind];
    function add(parent,tag,text,fn){
      const el=document.createElement(tag);parent.append(el);
      if(text)el.textContent=text;
      if(fn)el.onclick=fn;
      return el;
    }
    function option(text,fn){
      const el=add(actions,'button',text,fn);
      if(actions.firstChild===el)el.className='gold';
    }
    const line=text=>add(content,'p',text);
    function picture(){
      const el=add(content,'canvas');el.width=720;el.height=373;
      A.friends(el.getContext('2d'),360,190,640);
    }
    if(kind==='levels'){
      let page=Math.floor(current/20);
      function render(){
        content.replaceChildren();
        const nav=add(content,'div');nav.className='pages';
        const back=add(nav,'button','‹',()=>{page--;render()});
        back.setAttribute('aria-label','Попередній розділ');back.disabled=page===0;
        const title=add(nav,'span',worlds[page]);
        add(title,'small','Пройдено '+cleared+' із '+max);
        const next=add(nav,'button','›',()=>{page++;render()});
        next.setAttribute('aria-label','Наступний розділ');next.disabled=page===worlds.length-1;
        const list=add(content,'div');list.className='levels';
        for(let i=page*20;i<page*20+20;i++){
          const el=add(list,'button',String(i+1),()=>{close();load(i)});
          el.disabled=i>cleared;
          el.setAttribute('aria-label','Рівень '+(i+1)+(el.disabled?', закрито':i<cleared?', пройдено':''));
          if(i===current)el.setAttribute('aria-current','true');
          if(i<cleared){
            el.className='pass';el.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="m4 12 6 6L20 6"/></svg>');
          }
          if(el.disabled)el.innerHTML='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>';
        }
      }
      render();option('До гри',dismiss);
    }else if(kind==='help'){
      picture();
      line('Тягни желейку до воріт такого ж кольору й знака. Можна ще торкнутися желейки, а потім крапки чи воріт на її шляху.');
      line('Обходь шоколадні плитки. Кожна врятована желейка знімає один шар льоду. Желейка з ключем відкриє замок, коли вийде.');
      line('Маленька квадратна желейка може пройти крізь вир на інший бік поля. Звільни місце біля другого виру.');
      line('Tab вибирає желейку, стрілки рухають її. H дає підказку, Z повертає хід.');
      option('Зрозуміло',close);
    }else if(kind==='restart'){
      line('Желейки повернуться на початкові місця. Пройдені рівні залишаться відкритими.');
      option('Продовжити гру',close);
      option('Заново',()=>{runs[current]=[];close();load(current)});
    }else{
      const last=current===max-1;
      if(last)$('heading').textContent='Солодка перемога!';
      picture();
      line(last?'Усі '+max+' рівнів пройдено!':'Рівень '+(current+1)+' пройдено за '+history.length+' '+plural(history.length)+'.');
      if(!last)option('Наступний рівень',()=>{close();load(current+1)});
      option('Вибрати рівень',()=>show('levels'));
      option('Зіграти ще',()=>{close();load(current)});
      if(last)option('Усі ігри',()=>location.assign('../'));
      if(!dialog.open)[523,659,784,1047].forEach((n,i)=>tone(n,.085*i,.28));
    }
    if(!dialog.open)dialog.showModal();
    actions.firstElementChild.focus({preventScroll:true});dialog.scrollTop=0;
  }
  function plural(n){
    if(n%100>=11&&n%100<=14)return 'ходів';
    return n%10===1?'хід':n%10>=2&&n%10<=4?'ходи':'ходів';
  }
  $('sound').onclick=()=>{sound=!sound;tone(650);save();hud()};
  $('undo').onclick=undo;$('hint').onclick=suggest;
  for(const type of ['levels','help','restart'])$(type).onclick=()=>show(type);
  $('close').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  document.addEventListener('keydown',e=>{
    if(dialog.open||won()||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){resetGesture();tip();hud();wake();return}
    if(drag)return;
    if(e.code==='KeyH'&&!e.repeat){
      suggest();
      if(hint)buttons[hint.id].focus({preventScroll:true});
      return;
    }
    if(e.code==='KeyZ'&&!e.repeat)return undo();
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(d===-1)return;
    e.preventDefault();
    const id=focus>=0?focus:selected>=0?selected:pos.findIndex(p=>p>=0);
    const m=J.moves(L,pos,id).find(m=>m.d===d);
    if(!m)return bounce(id,ice(L.shapes[id])?'Спершу розтопи лід.':'Цей шлях закритий.');
    commit([m]);
    if(!won()){
      const next=pos[id]>=0?id:pos.findIndex(p=>p>=0);
      buttons[next].focus({preventScroll:true});focus=next;wake();
    }
  });
  const logo=()=>{
    const ctx=$('title').getContext('2d');ctx.clearRect(0,0,1480,520);A.title(ctx,0,0,1480);
  };
  A.friends($('friends').getContext('2d'),600,355,1110);
  logo();document.fonts.load('900 112px Rubik','ЖЕЛЕЙНИЙ').then(logo);
  load(current);
  new ResizeObserver(resize).observe($('area'));
  window.addEventListener('resize',resize);
  reduced.addEventListener('change',wake);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelDrag();clearTimeout(idle);cancelAnimationFrame(frameId);frameId=0}
    else wake();
  });
})();
