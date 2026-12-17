import assert from 'node:assert/strict';
import A from '../flasks/engine.js';
import recipes from '../flasks/levels.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.argv[2]||'http://127.0.0.1:8080/';
const errors=[];
async function layout(p){
  await p.waitForTimeout(150);
  const issues=await p.evaluate(()=>{
    const bad=[];
    const items=Array.from(document.querySelectorAll('header a,nav,h1,.stats,#rack button,#tip,.actions button'));
    const rects=items.map(el=>el.getBoundingClientRect());
    rects.forEach((b,i)=>{
      if(!b.width) return;
      const name=items[i].id||items[i].tagName+i;
      if(b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)bad.push('overflow '+name);
      if(items[i].closest('#rack') && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)!==items[i])bad.push('covered '+name);
      for(let j=0;j<i;j++){
        const a=rects[j];
        if(a.width && b.left<a.right-2 && b.right>a.left+2 && b.top<a.bottom-2 && b.bottom>a.top+2)bad.push(name+' overlaps '+(items[j].id||j));
      }
    });
    return bad;
  });
  assert.deepEqual(issues,[],JSON.stringify([p.viewportSize(),issues]));
}
for(const engine of [webkit,chromium]){
 const browser=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
  const touch=engine===webkit;
  const page=async cfg=>{
    const p=await browser.newPage(cfg);
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
    return p;
  };
  const p=await page(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}:{viewport:{width:1366,height:768}});
  const click=s=>touch?p.tap(s):p.click(s);
  const tube=i=>click('#rack button:nth-child('+(i+1)+')');
  const value=id=>p.textContent('#'+id);
  const shot=async name=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+engine.name()+'-'+name+'.png',scale:'css'})};
  await p.goto(root);
  await click('.slide-nav [aria-label="Кольорові колби"]');
  await click('.hero [data-play="5"]');
  await p.waitForURL('**/flasks/');
  await p.waitForSelector('#rack button');
  await layout(p);await shot('start');
  assert.equal(await p.locator('#rack button').count(),6);
  await tube(5);assert.equal(await value('moves'),'0');
  await click('#patterns');await click('#sound');
  await click('#hint');
  assert.equal(await p.getAttribute('#rack button','aria-pressed'),'true');
  await tube(4);await p.waitForTimeout(375);await shot('pour');
  assert.equal(await value('moves'),'1');
  await p.reload();
  assert.equal(await value('moves'),'1');
  assert.equal(await p.getAttribute('#patterns','aria-pressed'),'true');
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
  await tube(1);await tube(4);
  assert.equal(await value('moves'),'1');
  await click('#undo');
  assert.equal(await value('moves'),'0');
  await click('#level');
  assert.equal(await p.locator('.levels button:enabled').count(),1);
  await click('#close');await click('#help');await click('#buttons button');
  if(!touch){
    await p.keyboard.press('1');await p.keyboard.press('5');
    await p.keyboard.press('z');
    assert.equal(await value('moves'),'0');
  }
  await tube(0);await tube(4);await click('#reset');
  await click('#buttons button:first-child');
  assert.equal(await value('moves'),'0');
  const route=A.solve(A.initial(recipes[0]));
  for(const [i,j] of route){await tube(i);await tube(j)}
  await p.waitForSelector('dialog[open]');await shot('win');
  assert.equal(await value('moves'),String(route.length));
  assert.equal(await value('done'),'4 / 4');
  await click('#buttons button:first-child');
  assert.equal(await value('number'),'2');
  await click('#level');
  assert.equal(await p.locator('.levels button:enabled').count(),2);
  await click('.levels button:first-child');assert.equal(await value('moves'),'0');
  await p.close();

  const q=await page({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  await q.addInitScript(()=>{
    localStorage.setItem('edvault.flasks.1',JSON.stringify({current:59,best:Array(59).fill(12),sound:false,patterns:true}));
  });
  await q.goto(new URL('flasks/',root).href);
  await q.waitForSelector('#rack button:nth-child(10)');
  for(const [width,height] of [[390,844],[320,568],[375,667],[430,932],[844,390],[667,375],[568,320],[768,1024],[1024,768],[1280,720],[1440,900]]) {
    await q.setViewportSize({width,height}); await layout(q);
    if(process.env.SHOT && (width===390||width===568||width===1440))await q.screenshot({path:process.env.SHOT+engine.name()+'-'+width+'-last.png',scale:'css'});
  }
  await q.evaluate(()=>{
    for(let k=0;k<90 && !document.querySelector('dialog[open]');k++){
      document.getElementById('hint').click();
      const j=Number(document.querySelector('#tip').textContent.match(/№(\d+)\./)?.[1]);
      if(!j)throw Error('No target offered');
      document.querySelectorAll('#rack button')[j-1].click();
    }
  });
  assert.equal(await q.innerText('#heading'),'Усі зілля готові!');
  console.log(engine.name()+': passed catalog, pour, undo, autosave, level selection, hints, final level and 11 viewport sizes');
 }finally{await browser.close()}
}
assert.deepEqual(errors,[]);
