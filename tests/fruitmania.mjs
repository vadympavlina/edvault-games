import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.argv[2]||'http://127.0.0.1:8080/';
const url=new URL('fruitmania/',root).href;
const storage='edvault.fruitmania.1';
const errors=[];
const snapshot=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storage);
async function layout(p) {
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(100);
  const problems=await p.evaluate(()=>{
    const problems=[];
    const boxes=['.back','nav','h1','.hud','#board','#ladder'].map(s=>[s,document.querySelector(s).getBoundingClientRect()]);
    for(const [s,b] of boxes) {
      if(b.left<-2||b.top<-2||b.right>innerWidth+2||b.bottom>innerHeight+2||!b.width) problems.push([s,b.toJSON()]);
      for(const [other,o] of boxes) {
        if(other!==s && b.right>o.left+2 && o.right>b.left+2 && b.top<o.bottom-2 && b.bottom>o.top+2) problems.push(s+' intersects '+other);
      }
    }
    return problems;
  });
  assert.deepEqual(problems,[],JSON.stringify(p.viewportSize())+' '+JSON.stringify(problems));
}
async function touch(p,engine) {
  await p.goto(root);
  await p.locator('.slide-nav [aria-label="Фруктоманія"]').tap();
  await p.locator('.hero [data-play="4"]').tap();
  await p.waitForURL(url);
  await layout(p);
  const board=p.locator('#board');
  await board.tap();
  await p.waitForFunction(()=>document.getElementById('score').textContent==='29');
  await p.tap('#pause');
  assert.equal(await p.innerText('#heading'),'Пауза');
  await p.locator('#actions button').first().tap();
  await p.tap('#sound');
  const start=await snapshot(p);
  assert.equal(start.game.moves,1);
  assert.equal(start.sound,false);
  const box=await board.boundingBox();
  const y=box.y+box.height*.62;
  if (engine===chromium) {
    const c=await p.context().newCDPSession(p);
    const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
    await send('touchStart',{x:box.x+box.width*.18,y});
    await send('touchMove',{x:box.x+box.width*.85,y});
    await send('touchEnd');
  } else {
    // Playwright supports native WebKit taps. Use pointer events for the drag.
    await board.evaluate(b=>{
      const r=b.getBoundingClientRect();
      const send=(type,x)=>b.dispatchEvent(new PointerEvent(type,{
        pointerId:17,bubbles:true,isPrimary:true,pointerType:'touch',button:0,
        clientX:r.left+r.width*x,clientY:r.top+r.height*.62
      }));
      send('pointerdown',.75);send('pointercancel',.4);send('pointerup',.4);
      send('pointerdown',.18);send('pointermove',.85);send('pointerup',.85);
    });
  }
  await p.tap('#sound');
  const state=await snapshot(p);
  assert.equal(state.game.moves,2);
  assert.ok(Math.abs(state.aim-340.4)<3,JSON.stringify(state.aim));
  assert.ok(state.game.fruits.some(b=>b.kind===1&&b.x>310));
  await p.reload();
  assert.equal(await p.innerText('#best'),'29');
  await p.tap('#help');
  await p.locator('#actions button').first().tap();
  await p.tap('#ladder');
  assert.equal(await p.locator('dialog li').count(),11);
  await p.locator('#actions button').first().tap();
  await p.tap('#pause');
  await p.getByText('Нова гра',{exact:true}).tap();
  await p.getByText('Почати спочатку',{exact:true}).tap();
  assert.equal(await p.innerText('#score'),'0');
  assert.equal(await p.innerText('#best'),'29');
  await p.addInitScript(key=>{
    const s=JSON.parse(localStorage.getItem(key));
    s.game.over=true;
    localStorage.setItem(key,JSON.stringify(s));
  },storage);
  await p.reload();
  assert.equal(await p.innerText('#heading'),'Банка повна!');
  await p.getByText('Зіграти ще').tap();
  assert.equal((await snapshot(p)).game.over,false);
}

for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
  const page=async config=>{
    const p=await browser.newPage(config);
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(8500);
    return p;
  };
  try {
    const p=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
    await touch(p,engine);
    for(const [width,height] of [[320,568],[375,667],[430,932],[844,390],[667,375],[568,320],[768,1024],[1024,768],[820,710],[1280,720],[1440,900]]) {
      await p.setViewportSize({width,height});
      await layout(p);
    }
    await p.close();
    const desktop=await page({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    await desktop.goto(url);
    await desktop.keyboard.press('Space');
    await desktop.waitForFunction(()=>document.getElementById('score').textContent==='29');
    const box=await desktop.locator('#board').boundingBox();
    await desktop.mouse.move(box.x+box.width*.8,box.y+200);
    await desktop.mouse.down();
    await desktop.mouse.move(box.x+box.width*.25,box.y+210,{steps:4});
    await desktop.mouse.up();
    await desktop.click('#sound');
    const s=await snapshot(desktop);
    assert.equal(s.game.moves,2);
    assert.ok(Math.abs(s.aim-86)<2);
    console.log(engine.name(),'passed touch, drag, combo, save, restore, pause, replay, keyboard, reflow');
  } finally { await browser.close(); }
}
assert.deepEqual(errors,[]);
