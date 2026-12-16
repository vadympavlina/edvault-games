// Окремий профіль та великий зал із повним меню. Час залежить від пристрою.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:960,height:680}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(process.argv[2]||'http://127.0.0.1:8080/basil/');
 await p.evaluate(()=>{
  s=Object.assign(fresh('Тест'),{opening:false,day:33,sound:false,assist:true,cash:7000,xp:5300,expand:4,
   gear:['stove','grill','cold','coffee','oven'],learned:recipes.map(r=>r.id),menu:recipes.map(r=>r.id)});
  for(const x of [1,4,7,10])for(const y of [5,8])s.pieces.push({x,y,r:1,type:'t4',id:++s.seq});
  for(const k in s.stock)s.stock[k]=100;
  save()
 });
 await p.reload();
 // Перше завантаження шрифтів може потребувати повторної побудови вивісок.
 await p.evaluate(async()=>{await document.fonts.ready});
 await p.waitForFunction(()=>lastRender>0&&!!hall&&!worldPending);
 const result=await p.evaluate(async()=>{
  const results={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  const frames=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const sample=async fn=>{
   const t=performance.now();fn();
   const js=performance.now()-t;
   await frames();
   return {js:+js.toFixed(1),twoFrames:Math.round(performance.now()-t)}
  };
  const oldHall=hall;
  let renders=0;
  const render=renderer.render.bind(renderer);
  renderer.render=(obj,...args)=>{if(obj===world&&panel.open)renders++;return render(obj,...args)};
  results.open=await sample(()=>openPanel('menu'));
  const card=panel.querySelector('.cookbook article'),body=panel.querySelector('.body');
  results.price=await sample(()=>{
   for(let i=0;i<8;i++)transact('price','0',i%2?-1:1)
  });
  results.retainedCard=card===panel.querySelector('.cookbook article');
  results.retainedBody=body===panel.querySelector('.body');
  results.filter=await sample(()=>{
   for(const k of ['coffee','all','active','all'])panel.querySelector('[data-act="filter:'+k+'"]').click()
  });
  const scroller=panel.querySelector('.body');
  const times=[];
  for(let i=0;i<12;i++){
   scroller.scrollTop=i*95;
   times.push(await new Promise(resolve=>requestAnimationFrame(resolve)))
  }
  results.scrollMs=Math.round(times.at(-1)-times[0]);
  results.dishes=panel.querySelectorAll('.cookbook article:not([hidden])').length;
  const click=act=>panel.querySelector('[data-act="'+act+'"]').click();
  const check=(value,message)=>{if(!value)throw Error(message)};
  check(scroller.scrollTop>0,'Прокрутка меню');
  closePanel();
  results.reopen=await sample(()=>openPanel('menu'));
  check(card===panel.querySelector('.cookbook article')&&scroller.scrollTop===0,'Повторне відкриття');
  const price=s.prices[0];
  click('price:0:1');
  const first=panel.querySelector('[data-dish="0"]');
  check(+first.querySelector('.price').textContent===price+1&&s.prices[0]===price+1,'Нова ціна');
  click('special:0');
  check(first.classList.contains('featured')&&first.querySelector('.dishCost small').textContent==='Маржа +'+dishMargin(recipes[0]),'Страва дня');
  click('filter:active');click('toggle:0');
  check(first.hidden&&specialId()!==0&&panel.querySelectorAll('.featured').length===1,'Зняття з меню');
  click('filter:all');click('toggle:0');
  check(!first.hidden&&s.menu.includes(0),'Додавання в меню');
  openPanel('stock');
  const before=s.stock.tomato,stock=panel.querySelector('[data-stock=tomato]');
  click('buy:tomato:5');
  check(s.stock.tomato===before+5&&stock.isConnected&&stock.querySelector('small').textContent.startsWith(s.stock.tomato+' шт.'),'Закупівля');
  openPanel('menu');
  check(first.isConnected&&panel.querySelector('[data-dish="25"] .needs span').textContent===String(s.stock.tomato),'Оновлення запасів у меню');
  closePanel();await frames();
  check(chalkTexture.userData.key===s.menu.slice(0,3).map(i=>i+':'+s.prices[i]).join()&&counterDisplay.userData.dish===s.menu[0],'Дошка та прилавок');
  results.retainedHall=oldHall===hall;
  s.menu=s.menu.filter(id=>id!==1);s.learned=s.learned.filter(id=>id!==1);
  openPanel('menu');click('filter:available');click('learn:1');
  check(s.learned.includes(1)&&s.menu.includes(1)&&!$('noRecipes').hidden,'Вивчення рецепта');
  click('filter:all');closePanel();startDay();openPanel('menu');
  const t=s.run.t,lastCard=panel.querySelector('[data-dish="25"]');
  s.stock.tomato=0;
  await new Promise(resolve=>setTimeout(resolve,200));
  await frames();
  check(s.run.t>t&&lastCard.isConnected&&lastCard.querySelector('.needs span').classList.contains('low'),'Робота зміни під меню');
  check(+$('cash').textContent===s.cash&&+panel.querySelector('.panelhead .price').textContent===s.cash,'Баланс');
  for(let i=0;s.run&&i<24000;i++)tick(.05);
  check(!s.run&&s.day===34,'Завершення зміни під меню');
  check(activePanel==='report','Звіт наприкінці зміни');
  check(worldPending,'Оновлення залу має зачекати закриття звіту');
  check(oldHall===hall,'Геометрія залу під меню і звітом має зберегтися');
  results.renders=renders;
  closePanel();
  return results
 });
 console.log(JSON.stringify(result));
 assert.equal(result.dishes,26);
 assert.equal(result.renders,0);
 assert.ok(result.retainedCard&&result.retainedBody&&result.retainedHall);
 const time=await p.evaluate(()=>lastRender);
 await p.waitForFunction(t=>!panel.open&&lastRender>t,time);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
