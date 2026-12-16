// Запуск із кореня каталогу з Playwright і локальним сервером, див. README.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
 executablePath: process.env.CHROME,
 args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const errors = [];
const url = process.argv[2] || 'http://127.0.0.1:8080/basil/';
async function game(options){
 const p = await browser.newPage(options);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(url);
 // Перевіряємо попередній набір меблів і ціни на збереженні з версії 1.
 await p.evaluate(()=>{
  const v=fresh('Базилік');
  delete v.opening;delete v.career;
  Object.assign(v,{v:1,seq:11,cash:560,gear:['stove'],learned:[0,1],menu:[0,1]});
  v.pieces=[['fig',0,2],['t2',1,3],['t1',1,5],['t3',3,4],['t2',5,3],['t4',6,5],['t2',7,2],['flowers',0,6],['pot',8,4],['lamp',5,6],['case',8,2]]
   .map(([type,x,y],i)=>({id:i+1,type,x,y,r:i%2}));
  localStorage.setItem(saveKey,JSON.stringify(v))
 });
 await p.reload();
 await p.waitForFunction(()=>lastRender>0);
 assert.deepEqual(await p.evaluate(()=>[welcome.open,width(),depth(),s.cash,s.pieces.length]),[false,9,7,560,11]);
 await p.evaluate(()=>{s.xp=journey.at(-1).xp;notifyScene()});
 return p;
}
try{
 const page=await game({viewport:{width:1180,height:800}});
 const stats=await page.evaluate(()=>{
  const check=(value,msg)=>{if(!value)throw Error(msg)};
  const model=id=>decor.children.find(a=>a.userData.piece===id);
  function verify(phase){
   check(decor.children.length===s.pieces.length,'кількість · '+phase);
   for(const p of s.pieces){
    const a=model(p.id);
    check(a?.visible&&a.parent===decor&&a.position.x===p.x+.5&&a.position.z===p.y+.5&&a.rotation.y===p.r*PI/2,p.type+' · '+phase);
    check(a.children.some(m=>m.visible&&m.userData.baked&&m.geometry.attributes.position.count>0),p.type+' · геометрія')
   }
  }
  s.sound=false;s.cash=100000;s.expand=halls.length-1;
  enterBuild();
  const all=Object.keys(pieces);
  check(all.every(k=>Object.values(catalogs).flat().includes(k)),'повнота каталогу');
  const origin={x:7,y:8},dest={x:9,y:8};
  for(const type of all){
   const cash=s.cash;
   buildAction('section',Object.keys(catalogs).find(k=>catalogs[k].includes(type)));
   buildAction('choose',type);
   hover(origin);put(origin);
   const id=s.pieces.at(-1).id;
   check(s.pieces.at(-1).type===type&&s.cash===cash-pieces[type][1],type+' · купівля');
   verify('після купівлі');
   const select=()=>selectExisting(s.pieces.find(p=>p.id===id));
   select();hover(origin);put(origin);verify('те саме місце');
   select();hover(dest);verify('примірка');check(preview.visible,type+' · примірка');
   buildAction('cancel');verify('скасування');
   select();hover(dest);buildAction('section','look');verify('зміна розділу');
   select();put(door());verify('вхід');check(at(s.pieces.at(-1),origin),'рух до входу');
   for(let n=0;n<4;n++){
    buildAction('rotate');verify('поворот');
    check(s.pieces.at(-1).r===(n+1)%4,type+' · напрям')
   }
   buildAction('rotateR');check(s.pieces.at(-1).r===3,type+' · праворуч');
   hover(dest);put(dest);check(at(s.pieces.at(-1),dest),'перенесення');
   buildAction('undo');verify('назад');check(at(s.pieces.at(-1),origin),'позиція');
   buildAction('redo');verify('вперед');
   select();buildAction('copy');put(origin);verify('копія');
   check(s.cash===cash-2*pieces[type][1],type+' · ціна');
   buildAction('undo');select();buildAction('sell');verify('продаж');
   buildAction('undo');verify('відновлення після продажу');
   while(undo.length)buildAction('undo');
   check(s.cash===cash&&s.pieces.length===11,type+' · баланс')
  }
  // Всі моделі та їхні стилі, включно з килимами під іншими предметами.
  const location={x:7,y:8};
  for(let style=0;style<collections.length;style++){
   const sample=group(world);
   for(const type of all){
    const m=furniture3({...location,type,style,r:0},sample);
    for(let r=0;r<4;r++){
     m.rotation.y=r*PI/2;
     const size=new T.Box3().setFromObject(m).getSize(v3());
     check(size.x>0&&size.y>0&&size.z>0&&Number.isFinite(size.length()),type+' · стиль '+style)
    }
   }
   release(sample)
  }
  // Перевіряємо сумісність із попередніми збереженнями без стилю й кута.
  const saved=structuredClone(s);
  saved.seq=0;delete saved.pieces[0].r;delete saved.pieces[1].style;
  saved.pieces[3].id=saved.pieces[0].id;
  localStorage.setItem(saveKey,JSON.stringify(saved));
  const restored=loadGame();
  check(restored.pieces.length===11&&new Set(restored.pieces.map(p=>p.id)).size===11&&restored.pieces[0].r===0&&restored.pieces[1].style===0,'старе збереження');
  save();
  buildAction('section','rugs');buildAction('choose','round');put({x:1,y:3});
  const rug=s.pieces.at(-1);
  check(isMat(rug)&&s.pieces.filter(p=>at(p,rug)).length===2,'килим під столом');
  buildAction('section','placed');buildAction('locate',rug.id);
  hover(dest);leaveBuild();verify('закриття');
  return {types:all.length,variants:all.length*collections.length*4,cash:s.cash,id:rug.id}
 });
 console.log('Моделі, стилі, повороти та збереження',stats);
 await page.reload();await page.waitForFunction(()=>lastRender>0);
 assert.deepEqual(await page.evaluate(()=>[s.cash,s.pieces.at(-1).id,decor.children.every(a=>a.visible)]),[stats.cash,stats.id,true]);
 await page.close();
 for(const touch of [false,true]){
  const p=await game({viewport:touch?{width:390,height:844}:{width:1250,height:780},isMobile:touch,hasTouch:touch});
  const click=selector=>touch?p.tap(selector):p.click(selector);
  const act=k=>click('[data-act="'+k+'"]');
  const point=(x,y,h=0)=>p.evaluate(([x,y,h])=>screenAt(x+.5,h,y+.5),[x,y,h]);
  const tap=async(x,y)=>{const a=await point(x,y);return touch?p.touchscreen.tap(...a):p.mouse.click(...a)};
  await click('#tools [data-panel=build]');await act('plan');await act('section:furniture');await act('choose:sofa');
  await tap(0,4);await tap(0,4);await act('rotateR');
  if(touch)await act('rotate');else await p.keyboard.press('q');
  await act('cancel');await act('section:rugs');await act('choose:carpet');await tap(0,4);
  await act('section:placed');await act('locate:13');
  assert.equal(await p.evaluate(()=>choice.type),'carpet');
  await act('cancel');await act('fit');
  if(!touch){
   const a=await point(0,4,.32),b=await point(2,2,.32);
   await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:4});await p.mouse.up();
   const positions=()=>p.evaluate(()=>s.pieces.filter(p=>p.id>=12).map(p=>[p.x,p.y]));
   assert.deepEqual(await positions(),[[0,4],[2,2]]); // У розділі килимів захоплюємо нижній шар.
   await act('undo');await act('section:furniture');
   await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:4});await p.mouse.up();
   assert.deepEqual(await positions(),[[2,2],[0,4]]);
   await act('undo')
  }
  await act('plan');await act('section:plants');
  const card=await p.locator('[data-act="choose:fig"]').boundingBox();
  const start=[card.x+card.width/2,card.y+card.height/2],end=await point(2,2);
  if(touch){
   const cdp=await p.context().newCDPSession(p);
   const send=(type,...coords)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({x,y,id}))});
   await send('touchStart',start);await send('touchMove',[start[0],start[1]-38]);
   await send('touchMove',end);await send('touchEnd');
   await send('touchStart',end);await send('touchMove',await point(0,5));
   await send('touchCancel');
   await act('cancel')
  }else{
   await p.mouse.move(...start);await p.mouse.down();await p.mouse.move(...end,{steps:5});await p.mouse.up();
   await p.mouse.move(...end);await p.mouse.down();await p.mouse.move(...start,{steps:4});await p.mouse.up();
   await act('cancel')
  }
  assert.deepEqual(await p.evaluate(()=>{const a=s.pieces.at(-1);return [a.type,a.x,a.y,s.cash]}),['fig',2,2,412]);
  await act('undo');await act('done');
  assert.deepEqual(await p.evaluate(()=>[s.cash,s.pieces.at(-2).type,s.pieces.at(-2).r,s.pieces.at(-1).type,decor.children.every(a=>a.visible)]),[447,'sofa',0,'carpet',true]);
  await p.close();console.log(touch?'Дотик':'Миша та клавіатура','OK')
 }
 assert.deepEqual(errors,[])
}finally{
 console.log('Помилки браузера',errors);
 await browser.close()
}
