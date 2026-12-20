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
    // Check both layers together. Sample every quarter cell across long runs
    // and horizontal/vertical portals, including the joins near head and tail.
    const gaps=await p.evaluate(()=>{
      const board=document.createElement('canvas'),trail=document.createElement('canvas');
      const composite=document.createElement('canvas');
      board.width=board.height=composite.width=composite.height=512;
      const c=composite.getContext('2d',{willReadFrequently:true});
      const n=Snake.size, route=Array.from({length:n*n},(_,i)=>{
        const row=Math.floor(i/n),col=row%2?n-1-i%n:i%n;
        return (row+8)%n*n+(col+6)%n;
      });
      const faults=[];
      for(const len of [5,31,32,86,190,8]){
        const s=Snake.create();
        s.body=route.slice(201-len,201).reverse();s.food=route[212];
        s.dir=Snake.dx.findIndex((_,d)=>Snake.next(s.body[0],d,false)===route[201]);
        for(const progress of [0,.45,.94]){
          Grove.render(board,s,{trail,skin:0,time:1214,angle:s.dir*Math.PI/2,progress});
          c.clearRect(0,0,512,512);
          c.drawImage(trail,0,0);c.drawImage(board,0,0);
          const data=c.getImageData(0,0,512,512).data;
          for(let i=0;i<len-3;i++){
            const a=s.body[i],b=s.body[i+1];
            const d=Snake.dx.findIndex((_,k)=>Snake.next(a,k,false)===b);
            for(let t=0;t<1;t+=.25){
              const px=Math.floor(((Snake.x(a)+.5+Snake.dx[d]*t+n)%n+.5)*32);
              const py=Math.floor(((Snake.y(a)+.5+Snake.dy[d]*t+n)%n+.5)*32);
              if(!data[(py*512+px)*4+3])faults.push([len,progress,i,t]);
            }
          }
        }
        if(len<32 && trail.width>1)faults.push(['stale trail',len]);
      }
      return faults.slice(0,8);
    });
    assert.deepEqual(gaps,[]);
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
    if(mobile){
      await click('#pause');await click('footer .link');await click('footer .secondary');
      await click('#start');
      const press=async d=>{
        const r=await p.locator('[data-dir="'+d+'"]').boundingBox();
        await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
      };
      await press(3);await p.mouse.down();await press(2);await p.mouse.up();
      await p.waitForTimeout(320);await click('#pause');
      const run=(await state()).run;
      assert.equal(run.dir,2);assert.equal(run.food,Snake.create().food);
      await click('.controls button:last-child');
      assert.ok((await state()).swipes);
      await p.reload();await p.waitForSelector('dialog[open]');
      assert.equal(await p.getAttribute('.controls button:last-child','aria-pressed'),'true');
      await click('footer .primary');
      assert.ok(await p.isHidden('#pad'));assert.ok(await p.isVisible('#swipe-zone'));
      const rect=await p.locator('#swipe-zone').boundingBox();
      await p.mouse.move(rect.x+75,rect.y+35);await p.mouse.down();
      await p.mouse.move(rect.x+76,rect.y+22);await p.mouse.up();
      await p.waitForTimeout(300);await click('#pause');
      assert.equal((await state()).run.dir,3);
      await click('.controls button:first-child');
      assert.ok(!(await state()).swipes);
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'catalog, layouts, directions, controls, pause/restore, game over, golden apple and skin OK');
  }finally{await b.close()}
}
