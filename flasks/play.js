'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const {top,amount,won,sealed,planner,pour,moves,replay}=Alchemy;
  const {colors,oval,path,shine,tubeArt,tilt,surface,radius}=Glass;
  const scene=$('scene'), c=scene.getContext('2d'), rack=$('rack');
  const dialog=document.querySelector('dialog');
  const overlay=$('pour'), dynamic=overlay.getContext('2d');
  let backdrop=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='edvault.flasks.1';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
  const ease=x=>x*x*(3-2*x);
  const mix=(a,b,t)=>a+(b-a)*t;
  let data={};
  try { data=JSON.parse(localStorage.getItem(key))||{}; } catch {}
  const scores=Recipes.map((_,i)=>Number.isSafeInteger(data.best?.[i]) && data.best[i]>0?data.best[i]:0);
  const runs=Recipes.map((_,i)=>Array.isArray(data.runs?.[i])?data.runs[i]:[]);
  let sound=data.sound!==false, patterns=data.patterns===true;
  let current=Number.isInteger(data.current)?clamp(data.current,0,Recipes.length-1):0;
  const unlocked=i=>i===0 || !!scores[i-1] || !!scores[i];
  if(!unlocked(current)) current=0;
  let history,board,selected=-1,selectedAt=0,advice=-1,focus=-1;
  let action=null,shake=null,burst=null,record=false,modal='',audio,warning='';
  let slots=[],shelves=[],buttons=[],W,H,s,dpr,raf=0,idle=0;
  const stills=new Map();
  let suggest=planner();
  const state=()=>history.at(-1);
  function save(){
    try{ localStorage.setItem(key,JSON.stringify({current,best:scores,runs,sound,patterns})); }
    catch { warning='Прогрес доступний до закриття сторінки.'; }
  }
  function message(text,notice=false){
    $('tip').textContent=text;
    $('tip').classList.toggle('notice',notice);
  }
  function tone(hz,delay,duration,volume=.05){
    if(!sound || !audio) return;
    const at=audio.currentTime+delay, osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.setValueAtTime(hz*.86,at);
    osc.frequency.exponentialRampToValueAtTime(hz,at+.046);
    gain.gain.setValueAtTime(.0001,at); gain.gain.exponentialRampToValueAtTime(volume,at+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain); gain.connect(audio.destination); osc.start(at); osc.stop(at+duration+.02);
  }
  function enableAudio(){
    if(!sound) return;
    try{
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    }catch{}
  }
  document.addEventListener('pointerdown',enableAudio,{passive:true});
  function label(t,i){
    const desc=!t?'порожня':t.split('').reverse().map(k=>Glass.names[k]+(patterns?' ('+Glass.shapes[k]+')':'')).join(', ');
    return 'Колба '+(i+1)+', '+(sealed(t)?'готова, ':'')+desc;
  }
  function allowed(i){return selected>=0 && i!==selected && amount(board[selected],board[i])>0}
  function ready(){
    backdrop=null;
    $('sound').setAttribute('aria-pressed',sound);
    $('patterns').setAttribute('aria-pressed',patterns);
    $('number').textContent=current+1;
    $('moves').textContent=history.length-1;
    $('done').textContent=board.filter(sealed).length+' / '+(board.length-2);
    $('undo').disabled=history.length===1;
    $('undo').classList.remove('signal');
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===selected);
      b.setAttribute('aria-label',label(board[i],i)+(allowed(i)?', сюди можна перелити':''));
    });
    if(won(board)) message('Усі кольори зібрано!');
    else if(advice!==-1) message('Перелий із колби №'+(selected+1)+' у колбу №'+(advice+1)+'.',true);
    else if(selected!==-1) message('Торкнися колби, що світиться.');
    else if(!moves(board).length) backtrack();
    else message(warning || (history.length===1?'Збери кожен колір в окрему колбу.':'Переливай у порожню колбу або на такий самий колір.'));
    wake();
  }
  function backtrack(){
    $('undo').classList.add('signal');
    message('Поверни хід і спробуй інший шлях.',true);
  }
  function unselect(){selected=-1;advice=-1}
  function pick(i){
    selected=i; selectedAt=performance.now(); tone(520,.01,.14);
    ready();
  }
  function incorrect(i,text){
    shake={i,start:performance.now()};
    tone(185,0,.14,.03); message(text,true); wake();
  }
  function tap(i){
    if(dialog.open || won(board)) return;
    // Never lose the next tap while the glass is sliding back to its place.
    if(action) finish();
    shake=null;
    if(i===selected){unselect();ready();return}
    if(allowed(i)){
      const from=selected, before=board;
      const next=pour(board,from,i);
      history.push(next);
      runs[current].push([from,i]);
      board=next;
      record=false;
      if(won(board)){
        const count=history.length-1;
        record=!scores[current] || count<scores[current];
        if(record) scores[current]=count;
      }
      action={from,to:i,before,start:performance.now(),n:next[i].length-before[i].length,played:false};
      unselect();
      save(); ready();
      if(reduced.matches) finish();
      return;
    }
    if(sealed(board[i])) return incorrect(i,'Ця колба вже готова!');
    if(!board[i]) return incorrect(i,'Спочатку вибери колбу із зіллям.');
    if(selected>=0 && board[i].length<4) return incorrect(i,'Зверху має бути такий самий колір.');
    if(!board.some((t,j)=>i!==j && amount(board[i],t))) return incorrect(i,'Для цього кольору поки немає місця.');
    advice=-1;
    pick(i);
  }
  function finish(){
    if(!action) return;
    const {to}=action;
    action=null;
    if(sealed(board[to])){
      if(!reduced.matches) burst={i:to,start:performance.now()};
      [659,830,988].forEach((hz,i)=>tone(hz,.072*i,.25));
    }
    if(won(board)) show('win');
    wake();
  }
  function undo(){
    if(history.length<=1 || dialog.open) return;
    action=burst=shake=null;
    history.pop();runs[current].pop();board=state();
    unselect();tone(310,0,.17);save();ready();
  }
  function hint(){
    if(won(board)) return;
    finish();unselect();
    const step=suggest(board);
    if(!step){ready();backtrack();return}
    advice=step[1];pick(step[0]);
  }
  function enter(i){
    load(i,!!scores[i] && won(replay(Recipes[i],runs[i]).at(-1)));
  }
  function load(i,fresh=false){
    if(!unlocked(i)) return;
    current=i; unselect(); focus=-1;action=burst=shake=null;
    suggest=planner();
    history=replay(Recipes[i],fresh?[]:runs[i]);
    if(history.length>1) suggest(history[0]);
    runs[i]=runs[i].slice(0,history.length-1);
    board=state();
    if(won(board)){
      const count=history.length-1;
      if(!scores[i] || scores[i]>count) scores[i]=count;
    }
    stills.clear();
    buttons=board.map((_,j)=>{
      const b=document.createElement('button');
      b.onclick=()=>tap(j);
      b.onfocus=()=>{focus=b.matches(':focus-visible')?j:-1;wake()};
      b.onblur=()=>{focus=-1;wake()};
      return b;
    });
    rack.replaceChildren(...buttons);
    layout();ready();save();
    if(won(board)){record=false;show('win')}
  }
  function layout(){
    const area=scene.getBoundingClientRect(),box=rack.getBoundingClientRect();
    W=area.width;H=area.height;
    backdrop=null;
    if(!W||!H||box.height<=0) return;
    dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3100000/(W*H)));
    scene.width=Math.round(W*dpr);scene.height=Math.round(H*dpr);
    const res=Math.min(dpr,1.55);
    overlay.width=Math.round(W*res);overlay.height=Math.round(H*res);
    dynamic.setTransform(res,0,0,res,0,0);
    c.setTransform(dpr,0,0,dpr,0,0);
    const count=board.length;
    const rows=(W<H || (box.height>350 && box.width<Math.max(760,count*118)))?2:1;
    const cols=Math.ceil(count/rows);
    const avail=Math.min(box.width,W>1100?W*.79:box.width,1320);
    const rowHeight=box.height/rows;
    const spacing=cols>4?139:158;
    s=Math.min(1.4,rowHeight/365,avail/(cols*spacing+16));
    const step=Math.min(s*191,(avail-16*s)/cols);
    slots=[];shelves=[];stills.clear();
    for(let row=0;row<rows;row++){
      const n=Math.min(cols,count-row*cols);
      const y=box.y+rowHeight*(row+.5)-110*s;
      const base=y+271*s;
      const length=n*step+12*s;
      const tray=document.createElement('canvas');
      tray.width=Math.ceil((length+8*s)*dpr);
      tray.height=Math.ceil(68*s*dpr);
      const g=tray.getContext('2d');g.scale(dpr,dpr);
      Glass.shelf(g,tray.width/dpr/2,32*s,length,s);
      shelves.push({tray,x:W/2-tray.width/dpr/2,y:base-32*s});
      for(let j=0;j<n;j++){
        const x=W/2+step*(j-(n-1)/2);
        const hit=Math.min(step-1,Math.max(44,s*143));
        buttons[slots.length].style.cssText='left:'+(x-hit/2-box.x)+'px;top:'+(y-s*31-box.y)+'px;width:'+hit+'px;height:'+s*307+'px';
        slots.push({x,y,row});
      }
    }
    wake();
  }

  // Static glass and shell highlights are drawn once per distinct tube state.
  function glass(t){
    if(!stills.has(t)){
      const el=document.createElement('canvas');
      const scale=s*dpr;
      el.width=Math.ceil(122*scale); el.height=Math.ceil(310*scale);
      const g=el.getContext('2d');g.scale(scale,scale);g.translate(61,41);
      tubeArt(g,t,{symbols:patterns,complete:sealed(t)});
      if(stills.size>=22) stills.delete(stills.keys().next().value);
      stills.set(t,el);
    }
    return stills.get(t);
  }
  function arrow(g,y,color){
    g.save();g.translate(0,y);
    path(g,'M-8-23H8V-12H18L0 5-18-12H-8Z',color,'#291644',3);
    g.restore();
  }
  function upright(i,t,now,pouring,c){
    const pos=slots[i];
    const pulse=Math.sin(now*.005);
    const active=i===selected, lead=advice===i;
    const target=allowed(i) && (advice<0 || lead);
    const lift=active?24*(reduced.matches?1:ease(clamp((now-selectedAt)/126))):0;
    let dx=0;
    if(shake?.i===i && !reduced.matches) {
      const k=(now-shake.start)/290;
      dx=9*(1-k)*Math.sin(k*21);
    }
    c.save(); c.translate(pos.x,pos.y);c.scale(s,s);
    oval(c,0,258,59,10,'#140d369c');
    if(active||target||focus===i){
      const color=focus===i?'#fff':active?'#ffe992':'#7affde';
      oval(c,0,258,59,9,color+'48',color,3);
      c.save();c.translate(dx,-lift);
      path(c,'M-58 0V209C-58 285 58 285 58 209V0Q58-19 0-19T-58 0Z',color+'16',color,3.4);
      if(target) arrow(c,-30+(reduced.matches?0:5*pulse),lead?'#ffdb63':'#8affe1');
      if(advice!==-1 && (active || lead)){
        oval(c,0,216,22,22,'#241345ed',color,2.5);
        c.font='700 26px Rubik,sans-serif';c.textAlign='center';
        c.fillStyle='#fff'; c.fillText(i+1,0,225);
      }
      c.restore();
    }
    c.translate(dx,-lift);
    if(pouring){
      tubeArt(c,t,{units:pouring.units,symbols:patterns,ripple:pouring.wave,moving:true});
    }else{
      const img=glass(t);
      c.drawImage(img,-61,-41,img.width/(s*dpr),img.height/(s*dpr));
    }
    if(t && !reduced.matches && !pouring) Glass.bubbles(c,t,now/1000+i*.73);
    c.restore();
  }
  function transfer(now){
    const {from,to,before,n,start}=action;
    const t=now-start;
    const duration=255+n*65;
    const startVolume=before[from].length;
    const approach=ease(clamp(t/248));
    const flow=clamp((t-248)/duration);
    const back=ease(clamp((t-248-duration)/210));
    const gone=n*flow;
    const units=startVolume-gone;
    const v=approach*(1-back);
    const a=slots[from],b=slots[to];
    // Rotate about the lower lip. Pour from the roomier side on edge tubes.
    const sign=b.x>W/2?1:-1;
    const angle=sign*tilt(units)*v;
    const lipY=b.y-s*45;
    const x=mix(a.x,b.x-sign*radius*Math.cos(angle)*s,v);
    const y=mix(a.y-22*s,lipY-radius*Math.sin(Math.abs(angle))*s,v)-s*26*Math.sin(v*Math.PI);
    const fill=before[to].length+gone;
    if(flow>0 && !action.played){
      action.played=true;
      for(let i=0;i<=n;i++) tone(405+i*82,i*.077,.135,.033);
    }
    return {x,y,angle,lipY,fill,units,flow,wave:Math.sin(flow*29)*Math.sin(flow*Math.PI)*3};
  }
  function flying(c,{x,y,angle,lipY,fill,units,flow}){
    const {from,to,before}=action;
    const target=slots[to];
    if(flow>0 && flow<1){
      const liquid=colors[top(before[from])];
      const endY=target.y+surface(fill,0)*s;
      const w=s*(5+4*Math.sin(flow*Math.PI));
      c.save(); c.lineCap='round';
      c.strokeStyle=liquid[1];c.lineWidth=w;
      c.beginPath();c.moveTo(target.x,lipY-3*s);
      c.lineTo(target.x,endY);c.stroke();
      c.lineWidth=w*.28;c.strokeStyle=liquid[0];c.stroke();
      oval(c,target.x,endY,14*s,3*s,liquid[0]);
      for(let j=0;j<6;j++){
        const p=(flow*(1+action.n)+j*.17)%1;
        oval(c,target.x+(j%2?1:-1)*p*25*s,endY-s*21*4*p*(1-p),2.4*s,3.3*s,liquid[0]);
      }
      c.restore();
    }
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);
    tubeArt(c,before[from],{units,angle,moving:true});
    c.restore();
  }
  function draw(now){
    raf=0;
    if(!slots.length) return;
    if(shake && now-shake.start>290) shake=null;
    if(burst && now-burst.start>790) burst=null;
    if(action && now-action.start>=713+action.n*65) finish();
    // Freeze the shelf while the two active tubes are on the motion layer.
    dynamic.clearRect(0,0,W,H);
    if(!action || backdrop!==action) {
      backdrop=action;
      c.clearRect(0,0,W,H);
      for(const {tray,x,y} of shelves)c.drawImage(tray,x,y,tray.width/dpr,tray.height/dpr);
      board.forEach((str,i)=>{
        if(action?.from!==i && action?.to!==i) upright(i,str,now,null,c);
      });
    }
    if(action){
      const flow=transfer(now);
      upright(action.to,board[action.to],now,{units:flow.fill,wave:flow.wave},dynamic);
      flying(dynamic,flow);
    }
    if(burst){
      const {x,y}=slots[burst.i],p=clamp((now-burst.start)/790);
      for(let j=0;j<22;j++){
        const a=j*2.399;
        const d=s*(34+(j%4)*17+72*p);
        shine(dynamic,x+Math.cos(a)*d,y+(65-80*p)*s+Math.sin(a)*d, s*(1-p)*(6+j%6),j%2?'#fffad9':'#ffce5f');
      }
    }
    if(document.hidden || dialog.open) return;
    if(action || shake || burst || (selected>=0 && now-selectedAt<150)) wake();
    else if(!reduced.matches) idle=setTimeout(wake,112);
  }
  function wake(){
    clearTimeout(idle);
    if(!raf && !document.hidden) raf=requestAnimationFrame(draw);
  }
  function close(){
    modal='';dialog.close();wake();
  }
  function show(kind){
    if(action){finish();if(won(board))return}
    modal=kind;
    const content=$('content'),actions=$('buttons');
    content.replaceChildren();actions.replaceChildren();
    $('close').hidden=kind==='win';
    $('heading').textContent={levels:'Рівні',win:'Рівень пройдено!',reset:'Почати заново?',help:'Як грати'}[kind];
    function el(tag,parent,text,fn){
      const node=document.createElement(tag);parent.append(node);
      if(text)node.textContent=text;
      if(fn)node.onclick=fn;
      return node;
    }
    const p=str=>el('p',content,str);
    function add(str,fn){
      const b=el('button',actions,str,fn);
      if(actions.childElementCount===1)b.className='gold';
      return b;
    }
    if(kind==='levels'){
      let page=Math.floor(current/12);
      const render=()=>{
        content.replaceChildren();
        const tabs=el('div',content);tabs.className='tabs';
        const prev=el('button',tabs,'‹',()=>{page--;render()});
        prev.disabled=page===0;prev.setAttribute('aria-label','Попередні рівні');
        el('span',tabs,'Пройдено '+scores.filter(Boolean).length+' / '+Recipes.length);
        const next=el('button',tabs,'›',()=>{page++;render()});
        next.disabled=page>=Math.ceil(Recipes.length/12)-1;next.setAttribute('aria-label','Наступні рівні');
        const levels=el('div',content);levels.className='levels';
        for(let i=page*12;i<Math.min(Recipes.length,page*12+12);i++){
          const b=el('button',levels,String(i+1),()=>{close();enter(i)});
          b.disabled=!unlocked(i);
          if(b.disabled)b.innerHTML='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>';
          b.setAttribute('aria-label','Рівень '+(i+1)+(b.disabled?', закрито':''));
          if(scores[i]){b.className='cleared';el('small',b,'Ходи '+scores[i])}
          if(i===current)b.setAttribute('aria-current','true');
        }
      };
      render();add('Повернутися',()=>won(board)?show('win'):close());
    }else if(kind==='help'){
      const demo=el('canvas',content);demo.width=470;demo.height=168;
      const g=demo.getContext('2d');
      for(const [i,t] of ['1100','00','0000'].entries()){
        g.save();g.translate(70+164*i,23);g.scale(.51,.51);
        tubeArt(g,t,{symbols:patterns,complete:i===2});g.restore();
      }
      path(g,'M133 82h39m-15-14 15 14-15 14M300 82h39m-15-14 15 14-15 14',null,'#ffdf83',6);
      p('Торкнися колби із зіллям, а потім іншої колби. Верхній шар переллється в порожню колбу або на такий самий колір.');
      p('Заповни кожну колбу одним кольором. Готові зілля закриються корком.');
      p('Увімкни символи вгорі, якщо кольори важко розрізнити.');
      p('На клавіатурі використовуй стрілки й Enter. Z повертає хід, H дає підказку.');
      add('До гри',close);
    }else if(kind==='reset'){
      p('Поточні ходи буде скинуто. Пройдені рівні та рекорди залишаться.');
      add('Почати заново',()=>{close();load(current,true)});
      add('Продовжити гру',close);
    }else{
      const final=current===Recipes.length-1;
      $('heading').textContent=final?'Усі зілля готові!':'Чудова робота!';
      const demo=el('canvas',content);demo.width=600;demo.height=192;
      const g=demo.getContext('2d');
      const full=board.filter(sealed);
      full.forEach((str,j)=>{
        g.save();g.translate(300+(j-(full.length-1)/2)*Math.min(92,570/full.length),26);
        g.scale(.58,.58);tubeArt(g,str,{complete:true,symbols:patterns});g.restore();
      });
      p('Рівень '+(current+1)+'  ·  Ходи '+(history.length-1));
      p((record?'Новий рекорд! ':'Рекорд рівня — ')+scores[current]).className='record';
      if(!final)add('Наступний рівень',()=>{close();enter(current+1)});
      add('Вибрати рівень',()=>show('levels'));
      add('Зіграти ще раз',()=>{close();load(current,true)});
      if(record)[523,659,784,1047].forEach((hz,i)=>tone(hz,.18+i*.095,.34));
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    actions.firstElementChild.focus({preventScroll:true});
  }
  function dismiss(){
    if(modal==='win')return;
    if(won(board))show('win');else close();
  }
  $('close').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  $('level').onclick=()=>show('levels');
  $('help').onclick=()=>show('help');
  $('reset').onclick=()=>{if(history.length>1)show('reset');else load(current,true)};
  $('undo').onclick=undo;$('hint').onclick=hint;
  $('patterns').onclick=()=>{patterns=!patterns;stills.clear();save();ready()};
  $('sound').onclick=()=>{sound=!sound;enableAudio();tone(740,0,.18);save();ready()};
  document.addEventListener('keydown',e=>{
    if(e.altKey || e.metaKey || e.ctrlKey || dialog.open || won(board))return;
    enableAudio();
    if(e.key==='Escape'){unselect();ready()}
    if(e.code==='KeyZ' && !e.repeat)undo();
    if(e.code==='KeyH' && !e.repeat)hint();
    const jump={ArrowLeft:-1,ArrowRight:1,ArrowUp:-slots.filter(b=>!b.row).length,ArrowDown:slots.filter(b=>!b.row).length}[e.key];
    if(jump!==undefined){
      e.preventDefault();
      const i=buttons.indexOf(document.activeElement);
      buttons[i<0?0:(i+jump+buttons.length)%buttons.length].focus({preventScroll:true});
    }
    if(/^[0-9]$/.test(e.key) && !e.repeat)buttons[(Number(e.key)+9)%10]?.click();
  });
  function logo(){
    const g=$('title').getContext('2d');
    g.clearRect(0,0,1180,462);Glass.title(g,0,0,1180);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearTimeout(idle);cancelAnimationFrame(raf);raf=0}
    else wake();
  });
  reduced.addEventListener('change',wake);
  logo();document.fonts.load('900 88px Rubik','КОЛБИ').then(logo);
  load(current);
  new ResizeObserver(layout).observe(rack);
  window.addEventListener('resize',layout);
})();
