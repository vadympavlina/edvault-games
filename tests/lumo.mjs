import assert from 'node:assert/strict';
import replay from './lumo.cjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('lumo/',process.argv[2]||'http://127.0.0.1:8298/').href;
const storage='edvault.lumo.v1';
const routes=Array.from({length:24},(_,i)=>replay.plan(i).map(replay.decode));
const errors=[];
async function layout(page,selectors){
  const issues=await page.evaluate(selectors=>{
    const nodes=[...document.querySelectorAll(selectors)].filter(n=>n.getBoundingClientRect().width>0);
    const bad=[];
    for(const [i,el] of nodes.entries()){
      const b=el.getBoundingClientRect(),id=el.id||el.textContent;
      if(b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)bad.push('overflow '+id);
      if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))bad.push('covered '+id);
      const j=nodes.slice(0,i).find(item=>{
        const a=item.getBoundingClientRect();
        return b.left<a.right-2&&b.right>a.left+2&&b.top<a.bottom-2&&b.bottom>a.top+2;
      });
      if(j)bad.push(id+' overlaps '+(j.id||j.textContent));
    }
    return bad;
  },selectors);
  assert.deepEqual(issues,[],JSON.stringify([page.viewportSize(),issues]));
}
for(const engine of [webkit,chromium]){
 const mobile=engine===webkit;
 const browser=await engine.launch(mobile||!process.env.CHROME?{}:{executablePath:process.env.CHROME});
 try{
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1340,height:790},hasTouch:mobile,isMobile:mobile});
  await p.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type!=='2d')throw Error('Unexpected canvas context '+type);
      return getContext.call(this,type,...args);
    };
  });
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const click=s=>mobile?p.tap(s):p.click(s);
  const saved=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storage);
  await p.goto(new URL('../',root).href);
  await click('.slide-nav [aria-label="Лумо"]');
  await click('.hero [data-play="8"]');
  await p.waitForURL(root);
  await p.evaluate(()=>document.fonts.ready);
  const sizes=mobile?[[320,568],[390,844],[430,932],[768,1024],[568,320],[844,390]]:[[1024,768],[1366,768],[1440,900]];
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await p.waitForTimeout(120);
    await layout(p,'#points button,.inventory button,#closet,#dock');
  }
  // Check compatibility with a save from the original single valley.
  await p.evaluate(key=>localStorage.setItem(key,JSON.stringify({
    cleared:12,look:2,bought:5,pet:2,gems:324,selected:2,
    progress:Array.from({length:12},(_,i)=>({stars:7,loot:[],run:i===2?{check:3,items:[],hits:0}:null}))
  })),storage);
  await p.reload();assert.equal(await p.innerText('#starTotal'),'36');
  await click('#play');assert.equal(await p.innerText('#gems'),'324');
  await click('#phase');await p.waitForFunction(key=>JSON.parse(localStorage[key]).progress[2].run.night===true,storage);
  const upgraded=await saved();
  assert.equal(upgraded.progress.length,24);
  assert.equal(upgraded.progress[2].run.check,3);
  assert.equal(upgraded.look,2);assert.equal(upgraded.pet,2);
  await p.evaluate(key=>localStorage.removeItem(key),storage);await p.reload();
  await click('#worlds');
  assert.match(await p.innerText('#content'),/Після 12-го рівня/);
  await click('#dismiss');
  await click('#points button.final');
  assert.match(await p.innerText('#content'),/пройди рівень 11/);
  await click('#dismiss');await click('#sound');
  await click('#play');await p.waitForTimeout(200);
  const mode='Canvas 2D';
  assert.ok(await p.evaluate(()=>!!document.querySelector('#fx').getContext('2d')&&!window.THREE));
  await layout(p,'.pad button,.gameHud button,#progress,#collected,#gems');
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(()=>+document.getElementById('gems').textContent>0);
  await p.keyboard.up('ArrowRight');
  await click('#pause');await click('#actions button:last-child');
  assert.ok((await saved()).gems>0);
  await p.reload();
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
  // Replay the same input sequences as the physics test, accelerated in the
  // browser to exercise all map transitions, animations, events and storage.
  await p.evaluate(plans=>{
    const step=Trail.step;
    let index=-1,pos=0;
    Trail.step=(state,input)=>{
      if(index!==state.index){pos=0;index=state.index}
      for(let j=0;j<8&&!state.won&&pos<plans[index].length;j++)step(state,plans[index][pos++]);
    };
  },routes);
  await click('#play');
  for(let i=0;i<24;i++){
    await p.waitForSelector('dialog[open]');
    const state=await saved();
    assert.equal(state.progress[i].stars,7);
    assert.equal(state.cleared,i+1);
    assert.equal(state.progress[i].run,null);
    await click('#actions button:first-child');
  }
  assert.equal(await p.innerText('#starTotal'),'72');
  await click('#worlds');await click('.world-card:first-child');
  assert.equal(await p.innerText('#points button:first-child'),'1');
  await click('#worlds');await click('.world-card:last-child');
  assert.equal(await p.innerText('#points button:first-child'),'13');
  const bank=(await saved()).gems;
  await click('#closet');await click('.tabs button:nth-child(2)');
  assert.equal((await saved()).gems,bank-12);
  await click('#actions button:first-child');await click('.tabs button:last-child');
  await p.reload();assert.equal((await saved()).pet,5);assert.equal((await saved()).look,1);
  assert.ok(await p.isVisible('#points button.final.open'));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),mode,'24 wins, 72 stars, touch targets, pause, reload and wardrobe OK');
 }finally{await browser.close()}
}
