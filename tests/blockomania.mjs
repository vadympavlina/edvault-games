import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME});
const url=process.argv[2]||'http://127.0.0.1:8080/';
const errors=[];
try{
 for(const touch of [false,true]){
  const label=touch?'phone':'desktop';
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch});
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  const click=sel=>touch?p.tap(sel):p.click(sel);
  const act=name=>click('[data-act="'+name+'"]:visible');
  const get=()=>p.evaluate(()=>structuredClone(state()));
  const shot=async name=>{
   if(!process.env.SHOT)return;
   await p.waitForTimeout(440);
   await p.screenshot({path:process.env.SHOT+name+'-'+label+'.png'})
  };
  await p.goto(url);
  await click('.slide-nav [aria-label="Блокоманія"]');
  await p.waitForSelector('.hero [data-play="3"]');
  await shot('Catalog');
  await click('.hero [data-heart="3"]');
  await click('.card [data-open="3"]');
  assert.equal(await p.locator('#gameTitle').innerText(),'Блокоманія');
  await click('dialog [data-play="3"]');
  await p.waitForURL('**/blockomania/');
  await p.waitForSelector('#board .cell');
  await p.evaluate(()=>document.fonts.ready);
  assert.ok(await p.evaluate(()=>['heart','recent'].every(k=>JSON.parse(localStorage.getItem('edvault-games-'+k))[0]===3)));
  assert.equal(await p.locator('.cell').count(),64);
  const start=await get();
  const fixture=()=>p.evaluate(start=>{
   stop();session().game=structuredClone(start);paint()
  },start);
  async function noRollback(){
   const current=await get();
   assert.equal(await p.locator('[data-act=undo]').count(),0);
   assert.doesNotMatch(await p.locator('body').innerText(),/скасув|поверни останню/i);
   for(const key of ['Control+z','Meta+z'])await p.keyboard.press(key);
   assert.deepEqual(await get(),current)
  }
  // Імітація збереження попередньої версії. Партія та рекорд залишаються.
  await p.evaluate(()=>{
   const old=JSON.parse(localStorage.getItem(key));
   const classic=old.sessions.classic;
   classic.history=[classic.game];delete classic.game.lastShapes;classic.best=17;
   localStorage.setItem(key,JSON.stringify(old))
  });
  await p.reload();
  assert.equal(await p.evaluate(()=>session().best),17);
  assert.equal(await p.evaluate(()=>Object.hasOwn(JSON.parse(localStorage.getItem(key)).sessions.classic,'history')),false);
  assert.deepEqual((await get()).board,start.board);
  await fixture();
  assert.equal(start.moves,0);
  await shot('Game');
  const client=await p.context().newCDPSession(p);
  const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function dragBar(x,y,lines,tile=1,finish='drop'){
   const r=await p.locator('#board').boundingBox();
   const slot=await p.locator('[data-slot="0"] .block').nth(tile).boundingBox();
   const from={x:slot.x+slot.width/2,y:slot.y+slot.height/2};
   const u=r.width/8,to={x:r.x+x*u,y:r.y+y*u};
   if(touch){
    await send('touchStart',[from]);
    await send('touchMove',[{x:from.x,y:from.y-u}]);
    await send('touchMove',[to])
   }else{
    await p.mouse.move(from.x,from.y);await p.mouse.down();
    await p.mouse.move(to.x,to.y,{steps:6})
   }
   await p.waitForFunction(n=>!document.getElementById('aim').hidden&&document.querySelectorAll('.ready').length===n,lines*8);
   assert.equal(await p.locator('#scope').isVisible(),touch);
   if(lines){
    assert.deepEqual(await p.evaluate(()=>preview.view.added),[35,36,37]);
    if(tile===0)await shot('Dragging')
   }
   if(finish==='outside'){
    const away={x:r.x+u*3,y:r.y-1.2*u};
    if(touch)await send('touchMove',[away]);else await p.mouse.move(away.x,away.y)
   }
   if(finish==='cancel'&&!touch)await p.keyboard.press('Escape');
   if(touch)await send(finish==='cancel'?'touchCancel':'touchEnd',[]);else await p.mouse.up();
   assert.equal(await p.locator('#aim:visible,#scope:visible,#ghost:visible,.cell.preview,.slot.dragging').count(),0)
  }
  await dragBar(1.5,.5,0);
  assert.deepEqual(await get(),start);
  for(const how of ['cancel','outside']){
   await dragBar(4.5,4.5,1,1,how);
   assert.deepEqual(await get(),start)
  }
  for(const tile of [0,2]){
   await dragBar(3.5+tile,4.5,1,tile);
   assert.equal((await get()).score,23);
   await fixture()
  }
  await dragBar(4.5,4.5,1);
  assert.equal((await get()).score,23);
  await p.reload();
  assert.equal((await get()).lines,1);
  assert.equal(await p.locator('#lines').textContent(),'1');
  await noRollback();
  await fixture();
  await dragBar(.1,1.5,0);
  assert.equal((await get()).moves,0);
  await dragBar(7.9,3.5,0);
  assert.equal((await get()).score,3);
  await fixture();
  // Біля кута для Т є місце поруч, але саму зайняту клітинку використати не можна.
  await p.evaluate(()=>{state().board.fill(0);state().board[56]=4;paint()});
  await click('[data-slot="1"]');await click('[data-index="56"]');
  assert.equal((await get()).moves,0);
  await fixture();
  // Після вибору в лотку можна посунути фігуру вже на полі.
  await click('[data-slot="0"]');
  const box=await p.locator('#board').boundingBox(),unit=box.width/8;
  const pt=(x,y)=>({x:box.x+unit*x,y:box.y+unit*y});
  const hold=async pos=>{
   if(touch)await send('touchStart',[pos]);
   else{await p.mouse.move(pos.x,pos.y);await p.mouse.down()}
  };
  const move=pos=>touch?send('touchMove',[pos]):p.mouse.move(pos.x,pos.y);
  await hold(pt(2.5,1.5));
  await p.waitForSelector('#aim:visible');
  assert.equal((await get()).moves,0);
  await move(pt(4.5,4.5));
  await p.waitForSelector('#frame.charged');
  await move(pt(5.02,4.5)); // Незначне тремтіння на межі.
  assert.deepEqual(await p.evaluate(()=>preview?.view?.added),[35,36,37]);
  if(touch)await send('touchEnd',[]);else await p.mouse.up();
  assert.equal((await get()).score,23);
  await fixture();
  await act('hint');
  assert.equal(await p.locator('.recommended').count(),3);
  await click('[data-index="35"]');
  assert.equal((await get()).score,23);
  await fixture();
  await click('[data-slot="0"]');
  await click('[data-index="36"]');
  assert.equal((await get()).lines,1);
  await noRollback();
  await fixture();
  await p.keyboard.press('2');await p.keyboard.press('ArrowDown');await p.keyboard.press('Escape');
  assert.equal(await p.locator('.chosen').count(),0);
  await p.keyboard.press('h');await p.keyboard.press('Enter');
  assert.equal((await get()).score,23);
  await act('restart');await click('dialog [data-act=close].close');
  await p.evaluate(()=>{
   stop();const s=state();s.streak=1;s.hand[0]={id:0,color:2};
   for(let i=0;i<8;i++)if(i!==3)s.board[3*8+i]=s.board[i*8+3]=2;
   s.board[27]=0;paint();select(0);previewAt(3,3)
  });
  assert.equal(await p.locator('.ready').count(),15);
  await click('[data-index="27"]');
  assert.equal(await p.locator('.beam').count(),2);
  assert.match(await p.locator('#praise').innerText(),/Комбо ×2/);
  await p.waitForSelector('#praise[hidden]',{state:'attached'});
  await p.waitForSelector('.beam',{state:'detached'});
  await fixture();
  await p.keyboard.press('h');await p.keyboard.press('Enter');
  await act('theme');await act('set-lagoon');await act('sound');
  await act('mode');await act('choose-daily');
  const daily=await get();
  assert.equal(daily.mode,'daily');
  await p.reload();
  assert.deepEqual(await get(),daily);
  assert.equal(await p.evaluate(()=>theme==='lagoon'&&!sound),true);
  await shot('Daily');
  await act('theme');await act('set-berry');
  await act('help');await click('dialog .gold');
  await p.emulateMedia({reducedMotion:'reduce'});
  await act('hint');await click('.recommended>>nth=0');
  assert.equal(await p.locator('#sparks > *').count(),0);
  assert.equal((await get()).moves,1);
  await act('restart');await click('dialog [data-act=reset]');
  assert.deepEqual(await get(),daily);
  await p.evaluate(()=>{
   const h=G.hint(state());
   session().game={...state(),moves:G.LIMIT-1,lines:0};
   select(h.slot);previewAt(h.x,h.y);commit()
  });
  await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#heading').textContent(),/Ходи закінчились/);
  assert.equal((await get()).moves,25);
  await noRollback();
  await click('dialog [data-act=reset]');
  await p.evaluate(()=>{
   session().game=G.create('daily',20261216);
   for(let i=0;i<G.LIMIT&&G.status(state())==='playing';i++){
    const m=G.hint(state());
    select(m.slot);previewAt(m.x,m.y);commit()
   }
  });
  await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#heading').textContent(),/виконано/);
  await shot('Won');
  await click('dialog [data-act=mode]');await act('choose-classic');
  assert.equal((await get()).score,23);
  await p.evaluate(()=>{
   // Після заповнення єдиного місця для квадрата ходів більше немає.
   const s=state();
   s.board=Array.from({length:64},(_,i)=>(Math.floor(i/8)+i)%2);
   for(const i of [0,1,8,9])s.board[i]=0;
   s.hand=[{id:G.pieces.findIndex(p=>p.shape==='11/11'),color:2},{id:G.pieces.findIndex(p=>p.shape==='111'),color:1},null];
   paint()
  });
  await click('[data-slot="0"]');await click('[data-index="0"]');
  await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#heading').textContent(),/вільного ходу/);
  await noRollback();
  await p.reload();await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#heading').textContent(),/вільного ходу/);
  await noRollback();
  await click('dialog [data-act=reset]');
  assert.equal((await get()).moves,0);
  assert.equal(await p.evaluate(()=>session().best),184);
  await p.close();
  console.log(label,'OK · catalog, drag, tap, keys, hints, final moves, storage, modes, themes, results')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
