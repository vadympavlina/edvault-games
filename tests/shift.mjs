// Однакова сцена для порівняння кадрів. Використовуємо вбудовану статистику WebGL.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:960,height:680}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn)
 });
 await p.goto(process.argv[2]||'http://127.0.0.1:8080/basil/');
 const stats=await p.evaluate(async()=>{
  await document.fonts.ready;
  let seed=917;
  Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  s=Object.assign(fresh('Липа'),{opening:false,day:33,sound:false,assist:true,cash:7000,xp:5300,expand:4,pieces:[],
   gear:['stove','grill','cold','coffee','oven'],learned:recipes.map(r=>r.id),menu:recipes.map(r=>r.id),
   staff:['cook','cook','cook','wait','wait','wait','clean'].map((role,i)=>({role,name:'Команда '+i,rank:2}))});
  for(const y of [4,7,10])for(const x of [1,4,7,10])s.pieces.push({x,y,r:1,type:'t4',id:++s.seq});
  for(const k in s.stock)s.stock[k]=200;
  welcome.close();startDay();
  const d=s.run;
  for(const [i,t] of s.pieces.entries()){
   arrive(d);
   const a=d.parties.at(-1);
   a.n=3;selectDish(a);
   Object.assign(a,{phase:['ask','order','eat','eat','ask','ready'][i%6],table:t.id,since:0,wait:5,stand:route(door(),t,true).at(-1)})
  }
  for(let n=0;n<20;n++)tick(.05);
  notifyScene();
  const measure=(fn,n=1)=>{
   const start=performance.now();
   for(let j=0;j<n;j++)fn(j);
   return +(performance.now()-start).toFixed(2)
  };
  const cpu=measure(()=>{syncActors();animatePeople(1,1/60)});
  const frames=measure(j=>{syncActors();animatePeople(j/60,1/60)},90);
  const routes=measure(j=>route(door(),s.pieces[j%12],true),360);
  const wait=async()=>{do{await new Promise(requestAnimationFrame)}while(!frameReady())};
  async function render(n){
   dirtyFrame=true;animateWorld(1000+n*34);await wait()
  }
  await render(0);await render(1);
  let sceneryPasses=0;
  const draw=renderer.render.bind(renderer);
  renderer.render=(obj,...args)=>{
   if(obj===world&&scenery.visible)sceneryPasses++;
   return draw(obj,...args)
  };
  const start=performance.now();
  for(let n=2;n<7;n++)await render(n);
  const ms=Math.round((performance.now()-start)/5);
  return {sceneryPasses,tables:s.pieces.length,actors:people.size,plates:meals.size,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,cpu,frames,routes,ms}
 });
 console.log(stats);
 assert.equal(stats.actors,44);
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'.png'});
 assert.equal(stats.sceneryPasses,0);
 assert.ok(stats.calls<65&&stats.triangles<150000);
 const checks=await p.evaluate(async()=>{
  const seen=new Set();
  function check(ok,msg){if(!ok)throw Error(msg)}
  const frame=async()=>{
   dirtyFrame=true;animateWorld(lastRender+32);
   do{await new Promise(requestAnimationFrame)}while(!frameReady())
  };
  const table=s.pieces[0],first=route(door(),table,true),length=first.length;
  first.shift();
  check(route(door(),table,true).length===length,'Шляхи двох гостей мають бути незалежними');
  const version=backgroundVersion;
  zoomBy(2.4);rotateView(.4,.1);await frame();await frame();
  check(backgroundVersion===viewVersion&&backgroundVersion!==version,'Оновлення залу після повороту');
  fitCam(true);await frame();await frame();
  const restored=loadGame();
  check(restored.run&&restored.day===33,'Збереження зміни');
  for(let i=0;s.run&&i<3600;i++){
   tick(.05);
   if(!s.run||i%4)continue;
   syncActors();animatePeople(s.run.t,.2);
   for(const actor of people.values()){
    check(Number.isFinite(actor.root.position.x+actor.root.rotation.y),'Рух персонажа');
    if(actor.tray?.visible)seen.add('tray');
    if(actor.cloth?.visible)seen.add('cloth');
    if(actor.spoon?.visible)seen.add('spoon');
    if(actor.fork?.visible)seen.add('fork')
   }
   if(i===164){
    save();s=loadGame();drawWorld();notifyScene();
    check(s.run.t>8,'Відновлення зміни')
   }
   if(i===800||i===1220){notifyScene();await frame()}
  }
  check(!s.run&&activePanel==='report'&&s.day===34,'Звіт у переповненому залі');
  closePanel();drawWorld();notifyScene();await frame();
  check(!backdrop&&meals.size===0&&people.size===s.staff.length+1,'Очищення сцени');
  check(gl.getError()===gl.NO_ERROR,'Помилка WebGL');
  return {served:s.last.served,props:[...seen].sort()}
 });
 console.log(checks);
 assert.ok(checks.served>=36);
 assert.deepEqual(checks.props,['cloth','fork','spoon','tray']);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
