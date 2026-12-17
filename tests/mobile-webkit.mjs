// WebKit у мобільному режимі. Для безперервних жестів відтворюємо Pointer Events.
import assert from 'node:assert/strict';
const {webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8080/';
const browser=await webkit.launch();
const errors=[];
try{
 for(const [width,height,dpr] of [[390,844,3],[375,667,2],[844,390,3]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  const shot=async label=>{
   if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+label+'-'+width+'.png'})
  };
  await p.goto(new URL('2048/',base).href);
  await p.waitForSelector('#tiles .sprite');await p.evaluate(()=>document.fonts.ready);
  await shot('cats');
  // Хід має початися до відпускання. Один довгий жест не повинен дати два ходи.
  const swipe=await p.evaluate(()=>{
   const box=board.getBoundingClientRect();
   const send=(type,x)=>board.dispatchEvent(new PointerEvent(type,{
    bubbles:true,pointerId:65,isPrimary:true,pointerType:'touch',button:0,clientX:box.x+x*box.width,clientY:box.y+box.height/2
   }));
   send('pointerdown',.85);send('pointermove',.84);
   const before=state().moves;
   send('pointermove',.54);const during=state().moves;
   send('pointermove',.41);send('pointerup',.25);
   return [before,during,state().moves,state().score]
  });
  assert.deepEqual(swipe,[0,1,1,4]);
  await p.reload();await p.waitForSelector('#tiles .sprite');
  assert.deepEqual(await p.evaluate(()=>[state().moves,state().score]),[1,4]);
  await p.tap('#undo');
  assert.equal(await p.evaluate(()=>state().moves),0);
  await p.evaluate(()=>{
   choose('cozy');
   state().board=Array.from({length:25},(_,i)=>2**(1+i%12));
   paint()
  });
  await shot('all');
  // Навантаження при 10 одночасних злиттях і кількох серіях швидких жестів.
  await p.evaluate(()=>{
   state().board.fill(2);paint();turn('left')
  });
  await p.waitForFunction(()=>frameTimer===null);
  assert.equal(await p.evaluate(()=>state().score),40);
  // Після десяти пар гра також додає одну випадкову плитку 2 або 4.
  assert.equal(await p.locator('#tiles .tile').count(),16);
  const stress=await p.evaluate(async()=>{
   let expected=state();
   for(let n=0;n<6;n++){
    for(const dir of ['up','right','down','left']){
     expected=E.move(expected,mode,dir)?.state||expected;turn(dir)
    }
    while(frameTimer!==null)await new Promise(resolve=>requestAnimationFrame(resolve));
    const tiles=[...$('tiles').children];
    const area=$('tiles').getBoundingClientRect();
    if(tiles.length!==expected.board.filter(Boolean).length||tiles.some(tile=>{
     const i=+tile.dataset.i,v=expected.board[i],r=tile.getBoundingClientRect();
     return Number(tile.dataset.value)!==v||Number(tile.textContent)!==v||
       Math.abs(r.left-area.left-(i%5)*r.width*1.06)>1||Math.abs(r.top-area.top-Math.floor(i/5)*r.height*1.06)>1
    }))return false;
    if(state().score!==expected.score||state().moves!==expected.moves)return false
   }
   return !pending.length
  });
  assert.ok(stress);
  await p.waitForFunction(()=>!document.querySelector('.merged,.gain,.burst'));
  await p.goto(new URL('blockomania/',base).href);
  await p.waitForSelector('#tray .slot');await p.evaluate(()=>document.fonts.ready);
  // Багато подій за один кадр, а також завершення до найближчого кадру.
  await p.evaluate(()=>{
   const bar=slots[0],piece=bar.querySelector('.block').getBoundingClientRect(),r=board.getBoundingClientRect();
   window.sendDrag=(type,x,y)=>bar.dispatchEvent(new PointerEvent(type,{bubbles:true,isPrimary:true,
    pointerId:67,pointerType:'touch',button:0,clientX:r.left+x*r.width/8,clientY:r.top+y*r.height/8}));
   window.holdBar=()=>sendDrag('pointerdown',(piece.left+piece.width/2-r.left)*8/r.width,(piece.top+piece.height/2-r.top)*8/r.height);
   holdBar();
   for(let i=0;i<60;i++)sendDrag('pointermove',i%8+.5,i%4+.5);
   sendDrag('pointermove',3.5,4.5)
  });
  await p.waitForSelector('#ghost.snapped');
  assert.deepEqual(await p.evaluate(()=>preview.view.added),[35,36,37]);
  assert.equal(await p.locator('#scope .held').count(),3);
  assert.equal(await p.locator('#aim .path:visible').count(),1);
  assert.ok(await p.evaluate(()=>{
   const ghost=$('ghost').getBoundingClientRect(),cell=cells[35].getBoundingClientRect();
   const grid=board.getBoundingClientRect();
   return Math.abs(grid.width-grid.height)<1&&Math.abs(ghost.x-cell.x)<1&&Math.abs(ghost.y-cell.y)<1
  }));
  await shot('drag');
  await p.evaluate(()=>{
   sendDrag('pointercancel',3.5,4.5);
   holdBar();
   sendDrag('pointermove',2.5,.5);
   sendDrag('pointerup',3.5,4.5)
  });
  await p.waitForTimeout(100);
  assert.deepEqual(await p.evaluate(()=>[state().moves,state().score,drag,preview]),[1,23,null,null]);
  assert.equal(await p.locator('#ghost:visible,#aim:visible,#scope:visible').count(),0);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  console.log(width+'×'+height+' WebKit OK');
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
