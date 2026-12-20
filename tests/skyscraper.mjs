import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8298/';
const key='edvault.skyscraper.v1';
for(const engine of [chromium,webkit]){
  const mobile=engine===webkit,errors=[];
  const b=await engine.launch(mobile||!process.env.CHROME?{}:{executablePath:process.env.CHROME});
  try{
    const p=await b.newPage({isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,
      viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
    p.setDefaultTimeout(20000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const click=sel=>mobile?p.tap(sel):p.click(sel);
    const state=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key);
    const capture=async tag=>{
      if(!process.env.SHOTS)return;
      await p.waitForTimeout(490);
      await p.screenshot({path:process.env.SHOTS+p.viewportSize().width+'-'+tag+'.png',scale:'css'});
    };
    await p.goto(base,{waitUntil:'domcontentloaded'});
    await click('.slide-nav [aria-label="Хмарочос"]');
    await capture('catalog');
    await click('.hero [data-play="9"]');
    await p.waitForURL('**/skyscraper/');
    await p.evaluate(()=>document.fonts.ready);
    await capture('start');
    const sizes=mobile?[[320,568],[375,667],[430,932],[568,320],[844,390],[390,844]]:[[1024,768],[1440,900]];
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});await p.waitForTimeout(110);
      const blocked=await p.evaluate(()=>{
        const nodes=document.querySelectorAll('header button, header a, #prompt');
        return [...nodes].filter(e=>{
          const r=e.getBoundingClientRect();
          if(!r.width)return false;
          const at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
            !(e.id==='prompt'?document.querySelector('#drop'):e).contains(at);
        }).map(e=>e.id);
      });
      assert.deepEqual(blocked,[],width+'x'+height);
    }
    await click('#sound');assert.equal((await state()).sound,false);
    await click('#design');assert.equal(await p.locator('.choice:disabled').count(),3);
    await click('#dismiss');await click('#help');await click('footer button');
    if(mobile)await click('#drop');else await p.keyboard.press('Space');
    await p.waitForFunction(()=>document.querySelector('#height').textContent==='1');
    await click('#pause');assert.equal((await state()).run.n,1);
    await p.reload();await p.waitForSelector('dialog[open]');
    assert.equal(await p.innerText('#heading'),'Твоя вежа чекає');
    await click('footer button');await click('#pause');
    await click('footer button:nth-child(3)');await click('footer button:last-child');
    assert.equal((await state()).run,null);assert.equal((await state()).best,1);
    // Set up a late-game save. Keep the normal renderer and input path.
    await p.evaluate(k=>{
      const s=Hoist.create();
      for(let i=0;i<26;i++){
        s.loadX=Hoist.top(s).x;Hoist.drop(s);Hoist.tick(s,.25);Hoist.tick(s,.45);
      }
      localStorage[k]=JSON.stringify({run:Hoist.snapshot(s),best:26,sound:false,style:3});
    },key);
    await p.reload();await click('footer button');
    assert.equal(await p.innerText('#zone'),'Відкритий космос');
    assert.ok(await p.isVisible('#shield'));
    assert.equal(await p.locator('#meter .lit').count(),2);
    assert.equal(await p.innerText('#chain'),'Серія ×26');
    assert.ok(await p.evaluate(()=>{
      const zone=document.querySelector('#zone').getBoundingClientRect();
      const track=document.querySelector('#track').getBoundingClientRect();
      return zone.bottom<=track.top&&zone.right<=innerWidth;
    }));
    await capture('space');
    await click('#pause');await click('footer button:nth-child(3)');await click('footer button:last-child');
    await click('#design');assert.equal(await p.locator('.choice:disabled').count(),0);
    await click('.choice:nth-child(3)');assert.equal((await state()).style,2);
    // Deliver two unambiguous edge drops through the on-screen button.
    await p.evaluate(()=>{
      const draw=Panorama.render;
      Panorama.render=(s,style,dt)=>{
        if(s.phase==='swing')s.loadX=Hoist.top(s).x+(s.n?-95:136);
        draw(s,style,dt);
        window.edgeReady=s.phase==='swing'?s.n:-1;
      };
    });
    await p.waitForFunction(()=>window.edgeReady===0);
    await click('#drop');
    await p.waitForFunction(()=>window.edgeReady===1);
    assert.equal((await state()).run.stack[1].w,84);
    await click('#drop');
    await p.waitForSelector('dialog[open]');
    assert.equal((await state()).run,null);assert.equal((await state()).best,26);
    await capture('end');
    const [png]=await Promise.all([p.waitForEvent('download'),click('.download')]);
    assert.equal(png.suggestedFilename(),'Хмарочос-1.png');
    const bytes=await readFile(await png.path());
    assert.equal(bytes.toString('ascii',1,4),'PNG');
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1200,630]);
    if(mobile){
      for(const [width,height] of [[320,568],[568,320],[844,390]]){
        await p.setViewportSize({width,height});await p.waitForTimeout(100);
        await capture('card');
        const heading=await p.locator('#heading').boundingBox();
        const dismiss=await p.locator('#dismiss').boundingBox();
        assert.ok(heading.x+heading.width+4<=dismiss.x,'heading too close to dismiss button');
        const button=await p.locator('footer button:first-child').boundingBox();
        assert.ok(button.y>=0&&button.y+button.height<=height,'retry button out of reach');
      }
    }
    await click('footer button:first-child');
    assert.ok(await p.isVisible('#intro'));assert.deepEqual(errors,[]);
    console.log(engine.name(),'catalog, layout, controls, resume, progression, space, styles, game over, PNG download, retry OK');
  }finally{await b.close()}
}
