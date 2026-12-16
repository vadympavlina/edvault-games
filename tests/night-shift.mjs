import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME});
const errors=[];
try{
 for(const touch of [false,true]){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())});
  const url=process.argv[2]||'http://127.0.0.1:8080/night-shift/';
  await p.goto(new URL('../',url).href);
  await p.click('.slide-nav [aria-label="Нічна зміна"]');
  await p.waitForSelector('.hero [data-play="2"]');
  if(process.env.SHOT){
   await p.waitForTimeout(700);
   await p.screenshot({path:process.env.SHOT+'Catalog-'+(touch?'phone':'desktop')+'.png'})
  }
  await p.click('.hero [data-heart="2"]');
  await p.click('.card [data-open="2"]');
  assert.equal(await p.locator('#gameTitle').innerText(),'Нічна зміна');
  await p.click('dialog [data-play="2"]');
  await p.waitForURL('**/night-shift/');
  await p.waitForSelector('#list button');
  assert.ok(await p.evaluate(()=>['heart','recent'].every(k=>JSON.parse(localStorage.getItem('edvault-games-'+k))[0]===2)));
  const click=id=>p.locator('[data-act="'+id+'"]:visible')[touch?'tap':'click']();
  const point=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  await click('help');await p.locator('dialog .primary').click();
  await click('level');await click('set-1');await click('sound');await click('cam-2');
  await click('start');await p.waitForFunction(()=>round.active.size===1,null,{timeout:10000});
  const e=await p.evaluate(()=>round.active.get(room));
  assert.equal(e.room,2);
  await click('compare');
  assert(await p.locator('body').evaluate(node=>node.classList.contains('archive')));
  await click('compare');await click('cam-4');await click('hint');
  assert.equal(await p.evaluate(()=>room),2);
  await p.waitForSelector('#mark');
  await click('zoom');await click('zoom');
  const b=await p.locator('#monitor').boundingBox();
  await point(b.x+b.width*e.x/1672,b.y+b.height*e.y/941);
  assert.deepEqual(await p.evaluate(()=>[round.history.length,round.active.size,prefs.seen]),[1,0,[e.id]]);
  await click('pause');
  const paused=await p.evaluate(()=>round.time);
  await p.waitForTimeout(320);assert.equal(await p.evaluate(()=>round.time),paused);
  await p.locator('dialog .primary').click();
  // Програємо решту зміни через той самий годинник без очікування чотирьох хвилин.
  await p.evaluate(()=>{
   while(!round.result){
    const e=round.tick(.5);
    if(e)round.report(e.room,e.x,e.y)
   }
   end()
  });
  await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#heading').innerText(),/Світає/);
  await click('start');
  await p.evaluate(()=>{while(!round.result)round.tick(1);end()});
  assert.match(await p.locator('#heading').innerText(),/перервано/);
  await p.locator('dialog .entry').first().click();await click('locate');
  assert(await p.isVisible('#playback #mark'));await click('before');
  assert(await p.isHidden('#playback #effect'));await click('before');
  assert(await p.isVisible('#playback #effect'));
  await p.locator('dialog .primary').click();
  await click('home');await p.reload();await click('journal');
  assert.equal(await p.locator('.entry').count(),1);
  assert.deepEqual(await p.evaluate(()=>[prefs.sound,prefs.level,prefs.wins]),[false,1,1]);
  await p.locator('dialog .entry').first().click();await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');await click('level');await click('set-3');await click('start');
  assert(await p.isVisible('#monitor #lens'));
  assert(await p.isVisible('#progress'));assert(await p.isHidden('#watch'));
  // Збільшення й перетягування не можуть зарахувати випадкову знахідку.
  await p.evaluate(()=>clearInterval(timer));
  const area=await p.locator('#monitor').boundingBox();
  const x=area.x+area.width/2,y=area.y+area.height/2;
  if(touch){
   const client=await p.context().newCDPSession(p);
   const send=(type,dist)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:dist?[{x:x-dist,y,id:1},{x:x+dist,y,id:2}]:[]});
   await send('touchStart',25);await send('touchMove',55);await send('touchEnd',0)
  }else{
   await p.mouse.move(x,y);await p.mouse.wheel(0,-250)
  }
  await p.waitForFunction(()=>scale>1.4);
  await click('zoom');assert.equal(await p.evaluate(()=>scale),1);
  const first=await p.evaluate(()=>room);assert.equal(first,0);
  for(let i=0;i<5;i++){
   const e=await p.evaluate(()=>{
    for(let j=0;j<6&&!round.active.size;j++){
     lastTime=performance.now()-550;advance()
    }
    // Компас розташований під майбутньою кнопкою старту. Один дотик
    // має завершити практику, не активуючи цю кнопку в новому діалозі.
    if(round.history.length===4&&room===4){
     round.active.set(room,Night.events.find(event=>event.id==='north'));
     switchRoom(room,true)
    }
    return round.active.get(room)
   });
   assert.equal(e.room,(first+i)%5);
   await point(area.x+area.width*e.x/1672,area.y+area.height*e.y/941);
   assert.equal(await p.evaluate(()=>round.history.length),i+1)
  }
  await p.waitForSelector('dialog[open]');assert.match(await p.locator('#heading').innerText(),/Усі зали/);
  await click('rookie');assert.ok(await p.isVisible('#watch'));
  assert.equal(await p.evaluate(()=>prefs.wins),1);
  await p.close();console.log(touch?'Сенсорне керування OK':'Миша OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
