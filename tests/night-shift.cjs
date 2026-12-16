const assert=require('node:assert/strict');
const Night=require('../night-shift/shift.js');
assert.equal(Night.rooms.length,5);
assert.equal(new Set(Night.events.map(e=>e.id)).size,60);
let seed=17;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
for(let n=0;n<300;n++){
 const mode=n%3,start=n%5;
 const shift=Night.create(mode,start,[],rng);
 const seen=new Set();
 while(!shift.result){
  const event=shift.tick(.5);
  if(!event)continue;
  if(!seen.size)assert.equal(event.room,start);
  assert(!seen.has(event.id));seen.add(event.id);
  assert.equal(shift.report(event.room,0,0),undefined);
  assert.equal(shift.report(event.room,event.x,event.y),event);
  assert.equal(shift.report(event.room,event.x,event.y),undefined)
 }
 assert.equal(shift.result,'won');
 assert.equal(seen.size,Night.levels[mode].count);
 const idle=Night.create(mode,start,[],rng);
 while(!idle.remaining)idle.tick(1);
 assert.equal(idle.active.size,4);
 assert.equal(idle.remaining,Night.levels[mode].grace);
 idle.tick(idle.remaining);assert.equal(idle.result,'lost');
 const rescue=Night.create(mode,start,[],rng);
 while(!rescue.remaining)rescue.tick(1);
 rescue.tick(rescue.remaining-1);
 const e=rescue.active.get(start);
 assert(rescue.report(start,e.x,e.y));
 assert.equal(rescue.remaining,null);assert.equal(rescue.active.size,3);
 while(!rescue.result){
  const next=rescue.tick(.5);
  if(next)rescue.report(next.room,next.x,next.y)
 }
 assert.equal(rescue.result,'won')
}
console.log('300 перемог, 300 завершень через загрозу, 300 порятунків, унікальність подій — OK')
for(let start=0;start<5;start++){
 const shift=Night.create(3,start,[],rng);
 for(let i=0;i<5;i++){
  const e=shift.tick(3);
  assert.equal(e.room,(start+i)%5);
  shift.tick(5000);assert.equal(shift.result,null);
  assert.equal(shift.active.size,1);
  assert.equal(shift.report(e.room,e.x,e.y),e);
 }
 assert.equal(shift.result,'won')
}
console.log('Практика без обмеження часу в усіх п’яти залах — OK')
