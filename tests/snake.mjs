import assert from 'node:assert/strict';
import Snake from '../snake/engine.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.argv[2]||'http://127.0.0.1:8298/';
const key='edvault.snake.v1';
for(const engine of [chromium,webkit]){
  const mobile=engine===webkit;
  const b=await engine.launch(mobile||!process.env.CHROME?{}:{executablePath:process.env.CHROME});
  try{
    const width=mobile?390:1440, height=mobile?844:900;
    const p=await b.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile});
    // Keep the second fruit away from the straight path to the wall.
    await p.addInitScript(()=>{if(location.pathname.endsWith('/snake/'))Math.random=()=>0});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const click=selector=>mobile?p.tap(selector):p.click(selector);
    const state=()=>p.evaluate(key=>JSON.parse(localStorage[key]),key);
    const shot=async tag=>{
      if(!process.env.SHOTS)return;
      await p.waitForTimeout(410);
      await p.screenshot({path:process.env.SHOTS+width+'-'+tag+'.png',scale:'css'});
    };
    const checkLayout=async selectors=>{
      const error=await p.evaluate(selectors=>{
        const rects=selectors.map(q=>[q,document.querySelector(q).getBoundingClientRect()]);
        for(const [q,a] of rects){
          if(!a.width||a.left<-.1||a.top<-.1||a.right>innerWidth+.1||a.bottom>innerHeight+.1)return q+' out of bounds '+JSON.stringify(a);
          for(const [r,b] of rects)if(q!==r&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)return q+' overlaps '+r;
        }
        return '';
      },selectors);
      assert.equal(error,'',JSON.stringify(p.viewportSize()));
    };
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.slide-nav [aria-label="Змійка"]');
    await click('.slide-nav [aria-label="Змійка"]');
    await p.evaluate(()=>document.fonts.ready);
    await shot('catalog');
    const id=await p.getAttribute('.hero [data-play]','data-play');
    const fresh=await p.locator('[data-section=fresh] .open').evaluateAll(els=>els.map(el=>el.dataset.open));
    const other=await p.locator('[data-section=other] .open').evaluateAll(els=>els.map(el=>el.dataset.open));
    assert.equal(fresh.length,4);
    assert.equal(new Set([...fresh,...other]).size,fresh.length+other.length);
    assert.ok([...fresh,...other].includes(id));
    await click('.hero [data-heart]');await click('.hero [data-play]');
    await p.waitForURL('**/snake/');await p.waitForSelector('#start');
    await p.evaluate(()=>document.fonts.ready);
    assert.ok(await p.evaluate(id=>['heart','recent'].every(k=>JSON.parse(localStorage['edvault-games-'+k]).includes(+id)),id));
    await shot('intro');
    await click('#sound');assert.equal((await state()).sound,false);
    await click('#help');await click('#dismiss');
    await click('#skins');assert.equal(await p.locator('.choices button:disabled').count(),3);
    await click('footer .primary');
    const sizes=mobile?[[320,568],[375,667],[568,320],[844,390],[768,1024],[width,height]]:[[1280,720],[1024,768],[width,height]];
    for(const [w,h] of sizes){
      await p.setViewportSize({width:w,height:h});
      await checkLayout(['#start','.switch','#tip','#help','#skins','header a']);
    }
    await click('#start');
    await shot('board');
    await p.waitForFunction(()=>document.querySelector('#score').textContent==='1');
    await click('#pause');
    const saved=await state();assert.equal(saved.best[0],1);assert.equal(saved.run.body.length,6);
    await p.reload();await p.waitForSelector('dialog[open]');
    assert.equal(await p.innerText('#heading'),'Пауза');
    assert.deepEqual((await state()).run,saved.run);
    for(const [w,h] of sizes){
      await p.setViewportSize({width:w,height:h});
      await checkLayout(['#field','#hud','#pause','header a',...(mobile?['#pad']:[])]);
      await checkLayout(['footer .primary','#dismiss']);
    }
    await click('footer .primary');
    if(mobile){
      // Feed two turns in one continuous swipe, before the next simulation step.
      await p.mouse.move(150,310);await p.mouse.down();
      await p.mouse.move(150,248);await p.mouse.move(80,248);await p.mouse.up();
    }else{
      await p.keyboard.press('KeyW');await p.keyboard.press('ArrowLeft');
    }
    await p.waitForTimeout(565);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.equal((await state()).run.dir,2);
    await click('footer .primary');
    if(mobile)await click('[data-dir="3"]');else await p.keyboard.press('ArrowUp');
    await p.waitForTimeout(350);await click('#pause');
    assert.equal((await state()).run.dir,3);
    await click('footer .link');await click('footer .secondary');
    await click('[data-mode="1"]');assert.equal(await p.innerText('#best'),'0');
    await click('#start');await p.waitForSelector('dialog[open]');
    assert.match(await p.innerText('#details'),/стіни/);assert.equal((await state()).run,null);
    assert.deepEqual((await state()).best,[1,1]);await shot('result');
    await click('footer .primary');await click('#pause');await click('footer .link');await click('footer .secondary');
    // Resume one move before a golden apple, then select the newly earned skin.
    const s=Snake.create();
    for(let j=0;j<4;j++){s.food=Snake.target(s);Snake.step(s,()=>0)}
    s.food=Snake.target(s);
    await p.evaluate(([k,run])=>localStorage[k]=JSON.stringify({run,best:[4,1],sound:false}),[key,Snake.snapshot(s)]);
    await p.reload();await p.waitForSelector('dialog[open]');
    assert.ok(await p.locator('#goal.active').count());
    await click('footer .primary');
    await p.waitForFunction(()=>document.querySelector('#score').textContent==='7');
    await click('#pause');await click('footer .secondary');
    await click('.choices button:nth-child(2)');
    assert.equal((await state()).skin,1);
    await click('footer .primary');await click('footer .primary');await shot('skin');
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'catalog, layouts, directions, controls, pause/restore, game over, golden apple and skin OK');
  }finally{await b.close()}
}
