// Запуск на локальному сервері, як у tests/furniture.mjs.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME,
 args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
const url=process.argv[2]||'http://127.0.0.1:8080/basil/';
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(url);
 const act=code=>p.tap('[data-act="'+code+'"]');
 await p.keyboard.press('Escape');
 await p.fill('#bistroName','  ');
 await p.tap('.create');
 assert.deepEqual(await p.evaluate(()=>[welcome.open,s.run,localStorage.getItem(saveKey)]),[true,null,null]);
 await p.tap('#suggestName');
 assert.ok(await p.evaluate(()=>bistroName.value&&bistroName.value===$('shopSign').textContent));
 await p.fill('#bistroName','  Сіль і сонце  ');
 await p.keyboard.press('Enter');
 await p.waitForSelector('#ownerName');
 assert.deepEqual(await p.evaluate(()=>[s.name,s.pieces.length,seats(),s.gear,s.staff,s.menu,s.cash,s.run,width(),depth(),placement(s.pieces[0])]),
  ['Сіль і сонце',1,2,[],[],[25],10,null,6,5,'']);
 await p.fill('#ownerName','Максим');
 await act('avatar:style:2');
 await p.waitForFunction(()=>$('portrait').naturalWidth>0);
 await p.tap('.uniformEnd [data-act=close]');
 await p.reload();
 await p.waitForFunction(()=>lastRender>0);
 assert.deepEqual(await p.evaluate(()=>[s.avatar.name,s.avatar.style]),['Максим',2]);
 assert.equal(await p.textContent('#title'),'Сіль і сонце');
 await p.tap('#start');
 // Прискорюємо переходи, але всі дії вибирає гравець через інтерфейс.
 const advance=phase=>p.evaluate(phase=>{
  for(let n=0;s.run&&n<900;n++){
   const task=nextTask(s.run);
   if(task?.phase===phase)break;
   tick(.05)
  }
  notifyScene();
  return s.run?nextTask(s.run)?.phase:'done'
 },phase);
 for(const size of [1,2]){
  for(const phase of ['ask','order','tray','dirty']){
   assert.equal(await advance(phase),phase);
   if(size===1&&phase==='order'){
    await p.evaluate(()=>{save()});
    await p.reload();
    await p.waitForFunction(()=>lastRender>0);
    assert.equal(await p.evaluate(()=>{
     const before=s.run.t;
     for(let i=0;i<1600;i++)tick(.05);
     return manual(s.run)&&s.run.t===before&&!s.run.offer
    }),true)
   }
   assert.equal(await p.evaluate(()=>nextTask(s.run).n),size);
   await p.tap('#owner [data-act^="help:"]')
  }
 }
 assert.equal(await advance('done'),'done');
 assert.deepEqual(await p.evaluate(()=>[s.day,s.last.served,s.last.miss,s.cash,s.last.takeaway,s.opening]),[2,3,0,76,0,false]);
 assert.deepEqual(await p.evaluate(()=>{
  transact('equip','stove');
  return [level(),s.gear,s.last.reviews.length,!!document.querySelector('.celebrate'),toolOpen('menu'),toolOpen('staff')]
 }),[2,[],2,true,false,false]);
 await act('visit:tables');
 assert.equal(await p.evaluate(()=>section),'tables');
 await p.waitForFunction(()=>document.querySelector('[data-act="choose:t2"] img')?.naturalWidth>0);
 await act('choose:t2');
 await p.evaluate(()=>put({x:1,y:2}));
 await act('done');
 assert.deepEqual(await p.evaluate(()=>[seats(),s.cash,s.gear]),[4,1,[]]);
 await p.evaluate(()=>{
  s.assist=true;startDay();for(let i=0;s.run&&i<3000;i++)tick(.05);notifyScene()
 });
 assert.equal(await p.evaluate(()=>level()),3);
 await p.tap('.celebrate [data-panel=equipment]');
 await act('equip:stove');
 assert.deepEqual(await p.evaluate(()=>[s.gear,s.menu,s.learned]),[['stove'],[25,0,1],[25,0,1]]);
 await p.tap('.panelhead [data-act=close]');
 await p.tap('#settings');await act('reset');await act('confirm');
 await p.tap('#keepBistro');
 assert.equal(await p.evaluate(()=>s.name==='Сіль і сонце'&&s.gear.includes('stove')),true);
 await p.tap('#settings');await act('reset');await act('confirm');
 await p.fill('#bistroName','М’ята');await p.tap('.create');
 assert.deepEqual(await p.evaluate(()=>[s.name,s.day,seats(),s.gear,s.cash]),['М’ята',1,2,[],10]);
 assert.deepEqual(errors,[]);
 console.log('Назва, перша зміна, збереження, рівні 2–3, покупки та нова гра — OK')
}finally{
 console.log('Помилки браузера',errors);
 await browser.close()
}
