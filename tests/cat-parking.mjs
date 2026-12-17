import assert from 'node:assert/strict';
import P from '../cat-parking/engine.js';
import lots from '../cat-parking/levels.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.argv[2]||'http://127.0.0.1:8080/';
const errors=[];
const car=id=>'#targets button:nth-child('+(id+1)+')';
function solve(index){
  const level=P.decode(lots[index]),gone=new Set();
  while(gone.size<level.cars.length){
    const id=P.suggestion(level,gone);
    assert.ok(P.free(level,gone,id));
    gone.add(id);
  }
  return [...gone];
}
async function layout(p){
  await p.waitForTimeout(125);
  const issues=await p.evaluate(()=>{
    const bad=[];
    const elements=Array.from(document.querySelectorAll('header a,nav,h1,.stats,#lot,.tip,.actions'));
    const rects=elements.map(el=>el.getBoundingClientRect());
    for(const [i,b] of rects.entries()){
      if(b.x< -1||b.y< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)bad.push('overflow '+i);
      for(let j=0;j<i;j++){
        const a=rects[j];
        if(b.left<a.right-2&&b.right>a.left+2&&b.top<a.bottom-2&&b.bottom>a.top+2)bad.push(i+' overlaps '+j);
      }
    }
    for(const button of document.querySelectorAll('button:not([hidden]),a')){
      if(button.closest('dialog'))continue;
      const r=button.getBoundingClientRect();
      if(!button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push('covered '+button.outerHTML.slice(0,68));
    }
    return bad;
  });
  assert.deepEqual(issues,[],JSON.stringify([p.viewportSize(),issues]));
}
for(const engine of [webkit,chromium]){
  const touch=engine===webkit;
  const browser=await engine.launch(!touch&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
  try{
    const p=await browser.newPage(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}:{viewport:{width:1366,height:768}});
    p.setDefaultTimeout(10000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
    const click=s=>touch?p.tap(s):p.click(s);
    const text=id=>p.textContent('#'+id);
    const win=()=>p.waitForSelector('dialog[open] #actions button');
    const next=()=>click('#actions button:first-child');
    await p.goto(root);
    await click('.slide-nav [aria-label="Котяча парковка"]');
    await click('.hero [data-play="6"]');
    await p.waitForURL('**/cat-parking/');
    await p.waitForSelector('#targets button');
    await layout(p);
    await click(car(1));
    assert.equal(await text('count'),'0 / 12');
    assert.match(await text('message'),/зайнятий/);
    await click('#sound');
    await click('#hint');
    const first=solve(0)[0];
    assert.match(await p.getAttribute(car(first),'aria-label'),/підказка/);
    await click(car(first));
    assert.equal(await text('count'),'1 / 12');
    await p.reload();
    assert.equal(await text('count'),'1 / 12');
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
    await click('#levels');
    assert.equal(await p.locator('.grid button:enabled').count(),1);
    await click('.pages button:last-child');
    assert.equal(await p.locator('.grid button:enabled').count(),0);
    await click('#close');
    await click('#help');await next();
    await click('#restart');await next();
    assert.equal(await text('count'),'1 / 12');
    await click('#restart');await click('#actions button:last-child');
    assert.equal(await text('count'),'0 / 12');
    if(!touch){
      await p.keyboard.press('ArrowRight');
      await p.keyboard.press('Enter');
      assert.equal(await text('count'),'1 / 12');
      await p.keyboard.press('h');
      assert.equal(await p.locator('#targets [aria-label*="підказка"]').count(),1);
    }
    for(const id of solve(0))if(await p.locator(car(id)).isVisible())await click(car(id));
    await win();
    assert.equal(await text('heading'),'Дорога вільна!');
    await next();
    assert.equal(await text('level'),'2');
    await click('#levels');
    assert.equal(await p.locator('.grid button:enabled').count(),2);
    await click('#close');
    // Use the actual controls and persisted progress through the remaining districts.
    await p.emulateMedia({reducedMotion:'reduce'});
    for(let i=1;i<lots.length;i++){
      assert.equal(await text('level'),String(i+1));
      if(i===53){
        await p.emulateMedia({reducedMotion:'no-preference'});
        for(const [width,height] of [[320,568],[568,320],[375,667],[390,844],[844,390],[740,620],[768,1024],[1024,768],[1100,625],[1280,720],[1440,900]]){
          await p.setViewportSize({width,height});await layout(p);
        }
        await p.setViewportSize(touch?{width:390,height:844}:{width:1366,height:768});
        const locked=P.decode(lots[i]).cars.find(c=>c.locked);
        await click(car(locked.id));
        assert.match(await text('message'),/ключем/);
      }
      await p.evaluate(ids=>{
        const buttons=document.querySelectorAll('#targets button');
        for(const id of ids)buttons[id].click();
      },solve(i));
      await win();
      assert.equal(await p.locator('#targets button:not([hidden])').count(),0);
      if(i===12)await p.reload();
      else if(i<lots.length-1)await next();
    }
    assert.equal(await text('heading'),'Усі парковки вільні!');
    await next();
    assert.equal(await p.locator('.grid .pass').count(),12);
    assert.deepEqual(errors,[]);
    console.log(engine.name()+' passed catalog, gameplay, saves, controls, 60 wins and viewport checks');
  }finally{await browser.close()}
}
