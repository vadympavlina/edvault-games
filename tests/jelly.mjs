import assert from 'node:assert/strict';
import J from '../jelly/engine.js';
import S from '../jelly/levels.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.argv[2]||'http://127.0.0.1:8080/';
const errors=[];
const shape=id=>'#targets button:nth-child('+(id+1)+')';
const screens=[[320,568],[568,320],[375,667],[390,844],[430,932],[844,390],[740,620],[768,1024],[1024,768],[1100,631],[1280,720],[1440,900]];
async function checkLayout(p){
  await p.waitForTimeout(130);
  const issues=await p.evaluate(()=>{
    const errors=[];
    const elements=Array.from(document.querySelectorAll('header a,nav,h1,.stats,#grid,.tip,.tools'));
    const rects=elements.map(el=>el.getBoundingClientRect());
    for(const [i,b] of rects.entries()){
      if(b.x< -1||b.y< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)errors.push('overflow '+i);
      for(let j=0;j<i;j++){
        const a=rects[j];
        if(b.left<a.right-2&&b.right>a.left+2&&b.top<a.bottom-2&&b.bottom>a.top+2)errors.push(i+' overlaps '+j);
      }
    }
    for(const b of document.querySelectorAll('button:not([hidden]),a')){
      if(b.closest('dialog'))continue;
      const r=b.getBoundingClientRect();
      if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push('covered '+b.outerHTML.slice(0,68));
      if(b.scrollWidth>b.clientWidth+1)errors.push('too narrow '+b.id);
    }
    return errors;
  });
  assert.deepEqual(issues,[],JSON.stringify([p.viewportSize(),issues]));
}
const key='edvault.jelly.1';
for(const engine of [webkit,chromium]){
  const touch=engine===webkit;
  const browser=await engine.launch(!touch&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
  try{
    const initial=touch?{width:390,height:844}:{width:1440,height:900};
    const p=await browser.newPage({viewport:initial,isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?3:1});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
    p.setDefaultTimeout(7500);
    const click=selector=>touch?p.tap(selector):p.click(selector);
    const tap=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
    const point=async(x,y,n=5)=>{
      const b=await p.locator('#grid').boundingBox(),k=b.width/(n+1.38);
      return [b.x+(x+.69)*k,b.y+(y+.69)*k];
    };
    const text=id=>p.textContent('#'+id);
    const drag=async points=>{
      const [first,...rest]=points;
      await p.mouse.move(...await point(...first));await p.mouse.down();
      for(const target of rest)await p.mouse.move(...await point(...target),{steps:4});
      await p.mouse.up();
    };
    const next=()=>click('#actions button:first-child');
    await p.goto(root);
    await click('.slide-nav [aria-label="Желейний переполох"]');
    await click('.hero [data-play="7"]');
    await p.waitForURL('**/jelly/');
    await p.waitForSelector(shape(0));
    await checkLayout(p);
    await click('#sound');
    await click('#levels');
    assert.equal(await p.locator('.levels button:enabled').count(),1);
    await click('.pages button:last-child');
    assert.equal(await p.locator('.levels button:enabled').count(),0);
    await click('#close');await click('#help');await next();
    await click('#hint');
    assert.equal(await p.getAttribute(shape(0),'aria-pressed'),'true');
    await tap(...await point(2,-.3));
    assert.equal(await text('rescued'),'1 / 4');
    await p.reload();
    assert.equal(await text('rescued'),'1 / 4');
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
    await click('#undo');
    assert.equal(await text('rescued'),'0 / 4');
    await drag([[2,1.5],[4,1.5]]); // blocked by blue
    assert.equal(await text('steps'),'0');
    await drag([[2,1.5],[2,-.45]]);
    assert.equal(await text('rescued'),'1 / 4');
    await click('#restart');await next();
    assert.equal(await text('steps'),'1');
    await click('#restart');await click('#actions button:last-child');
    assert.equal(await text('steps'),'0');
    if(!touch){
      await p.focus(shape(0));
      await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');
      assert.equal(await text('rescued'),'1 / 4');
      await p.keyboard.press('z');await p.keyboard.press('z');
      assert.equal(await text('steps'),'0');
    }
    await click(shape(0));
    await tap(...await point(2,-.3));
    await drag([[3.5,2],[5.4,2]]);
    await drag([[3,3.5],[3,5.3]]);
    await drag([[1.5,3],[-.3,3]]);
    await p.waitForSelector('dialog[open]');
    assert.match(await text('content'),/4 ходи/);
    await next();
    assert.equal(await text('level'),'2');
    await p.emulateMedia({reducedMotion:'reduce'});
    const routes=S.map(raw=>{
      const L=J.level(raw),plan=[];
      let pos=L.start;
      while(J.count(pos)<pos.length){
        const m=J.route(L,pos)[0],b=L.shapes[m.id];
        const edge=m.to<0||m.via!=null;
        const cell=m.to<0?b.gate:m.via!=null?L.holes[m.via].p:m.to;
        const x=cell%L.n+b.w/2+J.dx[m.d]*(b.w/2+(edge?.3:-.5));
        const y=Math.floor(cell/L.n)+b.h/2+J.dy[m.d]*(b.h/2+(edge?.3:-.5));
        plan.push([m.id,x,y,L.n]);pos=J.apply(pos,m);
      }
      return plan;
    });
    // The same hint and board hit testing as a two-tap move, for every puzzle.
    for(let i=1;i<S.length;i++){
      if([20,40,60].includes(i))await p.emulateMedia({reducedMotion:'no-preference'});
      if([21,41,61].includes(i))await p.emulateMedia({reducedMotion:'reduce'});
      if(i===20){
        const id=J.level(S[i]).shapes.find(b=>b.ice).id;
        await click(shape(id));assert.match(await text('tip'),/розтопити/);
        assert.equal(await text('steps'),'0');
      }
      if(i===119){
        for(const [width,height] of screens){await p.setViewportSize({width,height});await checkLayout(p)}
        await p.setViewportSize(initial);await p.waitForTimeout(140);
      }
      await p.evaluate(async({i,route})=>{
        const get=id=>document.getElementById(id);
        const grid=get('grid'),buttons=get('targets').children;
        if(+get('level').textContent!==i+1)throw Error('Unexpected level '+(i+1));
        for(const [step,[id,x,y,n]] of route.entries()){
          get('hint').click();
          if(buttons[id].getAttribute('aria-pressed')!=='true')throw Error('Wrong hint '+i+'/'+step);
          const r=grid.getBoundingClientRect(),unit=r.width/(n+1.38);
          grid.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+(x+.69)*unit,clientY:r.y+(y+.69)*unit,isPrimary:true,bubbles:true}));
          if([20,40,60].includes(i)&&step<route.length-1)await new Promise(r=>setTimeout(r,100));
          if(+get('steps').textContent!==step+1)throw Error('Missed target '+i+'/'+step);
        }
        if(get('targets').querySelector('button:not([hidden])'))throw Error('Unfinished level '+i);
        const dialog=document.querySelector('dialog');
        await new Promise(resolve=>{
          if(dialog.open)return resolve();
          const observer=new MutationObserver(()=>{observer.disconnect();resolve()});
          observer.observe(dialog,{attributes:true,attributeFilter:['open']});
        });
        if(i<119)get('actions').firstElementChild.click();
      },{i,route:routes[i]});
    }
    assert.equal(await text('heading'),'Солодка перемога!');
    assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).cleared,key),120);
    await next();
    assert.equal(await p.locator('.levels .pass').count(),20);
    assert.deepEqual(errors,[]);
    console.log(engine.name()+' passed catalog, drag, taps, persistence, 120 levels and '+screens.length+' sizes');
  }finally{await browser.close()}
}
