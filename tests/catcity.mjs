import assert from 'node:assert/strict';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.argv[2]||'http://127.0.0.1:8080/';
const browser=await chromium.launch({executablePath:process.env.CHROME});
const errors=[];
try{
 for(const touch of [false,true]){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1360,height:825},isMobile:touch,hasTouch:touch});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  const click=selector=>touch?p.tap(selector):p.click(selector);
  const act=code=>click('[data-action="'+code+'"]');
  const shot=async name=>{if(process.env.SHOT){await p.waitForTimeout(480);await p.screenshot({path:process.env.SHOT+name+(touch?'-mobile':'-desktop')+'.png'})}};
  await p.goto(url);
  await click('.slide-nav [aria-label="Котомісто 2048"]');
  await p.waitForSelector('.hero [data-play="1"]');
  await shot('Catalog');
  if(!touch){
   await click('[data-slide="1"]');
   assert.equal(await p.locator('.hero [data-play="0"]').count(),1);
   await click('[data-slide="-1"]');
  }
  await click('.hero [data-play="1"]');
  await p.waitForURL('**/2048/');
  await p.waitForSelector('#tiles .tile');
  const get=()=>p.evaluate(()=>structuredClone(state()));
  const start=await get();
  assert.equal(start.moves,0);
  await act('help');await shot('Help');await click('dialog .gold');
  await act('hint');
  assert.equal(await p.locator('#hint.showHint').count(),1);
  assert.deepEqual(await get(),start);
  const box=await p.locator('#board').boundingBox();
  const x=box.x+box.width*.8,y=box.y+box.height/2;
  if(touch){
   const client=await p.context().newCDPSession(p);
   const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
   await send('touchStart',[{x,y}]);await send('touchMove',[{x:x-98,y}]);
   await p.waitForFunction(()=>state().moves===1);
   await send('touchMove',[{x:x-140,y}]);await send('touchEnd',[])
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-100,y,{steps:4});await p.mouse.up()
  }
  await p.waitForFunction(()=>state().moves===1&&frameTimer===null);
  const after=await get();assert.equal(after.score,4);
  await p.reload();assert.deepEqual(await get(),after);
  await act('undo');assert.deepEqual(await get(),start);
  await p.keyboard.press('ArrowLeft');assert.deepEqual(await get(),after);
  await p.keyboard.press('Control+z');assert.deepEqual(await get(),start);
  await act('mode');await shot('Modes');await act('mode-cozy');assert.equal((await get()).board.length,25);
  await act('mode');await act('mode-daily');const day=await get();
  await shot('Daily');
  await p.keyboard.press('a');await act('restart');await act('reset');
  assert.deepEqual(await get(),day);
  await act('mode');await act('mode-classic');assert.deepEqual(await get(),start);
  await act('audio');await act('album');await act('cat-4');
  await p.reload();assert.deepEqual(await p.evaluate(()=>[buddy,sound]),[4,true]);
  await p.evaluate(()=>{state().board=[1024,1024,...Array(14).fill(0)];paint()});
  await p.keyboard.press('ArrowLeft');await p.waitForSelector('[data-action=continue]');await shot('Won');
  await act('continue');assert.equal((await get()).continued,true);
  await act('restart');await act('reset');assert.equal((await get()).score,0);
  await p.evaluate(()=>{state().board=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];state().moves=15;paint();save()});
  await p.reload();await p.waitForSelector('[data-action=reset]');
  await click('dialog [data-action=mode]');await p.keyboard.press('Escape');await p.waitForSelector('[data-action=reset]');
  await act('reset');await p.waitForSelector('#modal',{state:'hidden'});
  assert.equal((await get()).moves,0);
  const rapid=await p.evaluate(async()=>{
   // Для цього поля рух угору після першого злиття неможливий.
   current().s=CatPuzzle.start(mode,18);paint();
   let expected=state();
   for(const dir of ['left','up','right','down']){
    expected=CatPuzzle.move(expected,mode,dir)?.state||expected;turn(dir)
   }
   while(frameTimer!==null)await new Promise(r=>setTimeout(r,60));
   return !pending.length&&state().moves===3&&JSON.stringify(expected)===JSON.stringify(state())&&state().board.every((v,i)=>
    v===Number(document.querySelector('#tiles [data-i="'+i+'"]')?.dataset.value||0))
  });
  assert.ok(rapid);
  // Дві пари на різних рядках. Сусід, який не зливається, має залишитись на полі.
  const merge=await p.evaluate(async()=>{
   state().board=[0,2,4,0,8,8,16,32,2,4,64,64,0,0,8,4];
   paint();
   const held=$('tiles').querySelector('[data-i="8"]');
   turn('left');
   while(frameTimer!==null)await new Promise(resolve=>setTimeout(resolve,15));
   return [held.isConnected,$('sparks').childElementCount,
    ...[...$('tiles').querySelectorAll('.merged')].map(el=>+el.dataset.value)]
  });
  assert.deepEqual(merge,[true,2,16,128]);
  await p.evaluate(()=>undo());
  assert.equal(await p.locator('#sparks > *,#tiles .merged,.gain').count(),0);
  if(touch){
   // Іскри крайніх пар не мають змінювати масштаб сторінки на телефоні.
   const width=await p.evaluate(async()=>{
    turn('right');
    while(frameTimer!==null)await new Promise(resolve=>setTimeout(resolve,15));
    for(const a of $('sparks').getAnimations({subtree:true})){a.pause();a.currentTime=220}
    return document.documentElement.scrollWidth
   });
   assert.equal(width,p.viewportSize().width);
   await p.evaluate(()=>undo())
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await p.evaluate(()=>{
   turn('left');
   return [frameTimer,$('sparks').childElementCount,$('tiles').getAnimations({subtree:true}).length,
    state().board[4],state().board[10]]
  }),[null,0,0,16,128]);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{choose('daily');current().day=19991111;turn('left')});
  assert.ok(await p.evaluate(()=>state().moves===0&&current().day===dayKey()));
  await p.evaluate(()=>{state().moves=79;state().board=[64,64,...Array(14).fill(0)];paint();turn('left')});
  await p.waitForSelector('dialog[open]');
  assert.equal(await p.locator('#heading').innerText(),'Виклик виконано!');
  assert.deepEqual(errors,[]);
  console.log(touch?'Телефон OK':'ПК OK');
  await p.close()
 }
}finally{console.log('Помилки',errors);await browser.close()}
