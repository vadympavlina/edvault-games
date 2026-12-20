'use strict';
const assert = require('node:assert/strict');
const S = require('../snake/engine.js');
const {create,turn,step,next,target,restore,snapshot,period,size,cells} = S;
const run = (s,n) => { for(let i=0;i<n;i++)step(s,()=>0); };
{
  const s=create(), {food}=s, body=s.body.slice();
  assert.equal(turn(s,2,true),false);
  assert.ok(turn(s,3,true));assert.equal(s.dir,3);
  assert.ok(turn(s,2,true));assert.deepEqual(s.turns,[2]);
  assert.deepEqual(s.body,body);assert.equal(s.food,food);
  step(s);assert.equal(s.body[0],body[0]-size);assert.equal(s.dir,2);
  const swipe=(u,v)=>S.swipeDirection(u,v,10);
  assert.deepEqual([swipe(6,8),swipe(11,10),swipe(15,-2),swipe(4,11),swipe(-12,-1),swipe(1,-12)],[-1,-1,0,1,2,3]);
}
for(const walls of [true,false]) for (let dir=0;dir<4;dir++){
  const s=create(walls,dir);
  assert.deepEqual(restore(snapshot(s)),s);
  assert.equal(turn(s,(dir+2)%4),false);
  run(s,4);assert.equal(s.score,1);assert.equal(s.body.length,S.initial+1);
  run(s,4);assert.equal(s.end,walls?'wall':'');
  if(!walls)assert.deepEqual(restore(snapshot(s)),s);
  else assert.equal(snapshot(s),null);
}
{
  const s=create();
  assert.ok(turn(s,3));assert.ok(!turn(s,1));assert.ok(turn(s,2));assert.ok(!turn(s,1));
  run(s,2);assert.equal(s.dir,2);assert.equal(s.body[0],98);
  // Next turn into the body, with time for one last correction.
  turn(s,1);step(s);assert.equal(S.danger(s),'self');
  const saved=restore(snapshot(s));assert.ok(turn(saved,2));
  step(saved);assert.equal(saved.end,'');
  step(s);assert.equal(s.end,'self');
}
{
  const s=create(true);
  run(s,7);assert.equal(S.danger(s),'wall');
  assert.ok(turn(s,3));step(s);assert.equal(s.end,'');
  const tail={...create(),body:[16,17,2,1],dir:3};
  step(tail);assert.equal(tail.end,'');assert.deepEqual(tail.body,[1,16,17,2]);
}
{
  const s=create();
  for(let i=0;i<4;i++){s.food=target(s);assert.equal(step(s,()=>0),1)}
  assert.equal(s.gold,S.goldenSteps);
  const test=restore(snapshot(s));test.food=target(test);
  assert.equal(step(test),3);assert.equal(test.score,7);assert.equal(test.gold,0);
  run(s,S.goldenSteps);assert.equal(s.gold,0);assert.equal(s.food,0);
  s.food=target(s);assert.equal(step(s),1);assert.equal(s.score,5);
}
for(const patch of [{body:[]},{dir:2},{dir:4},{body:[0,1,2,3,3]},{body:[1,2,3,4,6]},{score:1},{gold:1},{food:112},{walls:'0'}]){
  assert.equal(restore({...snapshot(create()),...patch}),null);
}
// Fill the board, varying which empty square is selected. No infinite spawn loop.
const path=Array.from({length:cells},(_,i)=>Math.floor(i/size)%2?i+size-1-(i%size)*2:i);
for(const random of [()=>0,()=>.999999,Math.random]){
  const s=create(true);s.body=path.slice(0,S.initial).reverse();
  for(let i=S.initial;i<cells;i++){
    s.dir=S.dx.findIndex((_,d)=>next(s.body[0],d,true)===path[i]);
    s.food=path[i];assert.deepEqual(restore(snapshot(s)),s);
    assert.equal(step(s,random),i%5===4?3:1);
    assert.ok(!s.body.includes(s.food));assert.ok(period(s)>=105);
  }
  assert.equal(s.end,'win');assert.equal(s.score,308);assert.equal(s.food,-1);
}
console.log('Snake OK: turns, seams, rescue, collisions, tail, bonus, restore, full board and 308 points');
