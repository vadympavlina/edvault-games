'use strict';
const assert=require('node:assert/strict');
const P=require('../cat-parking/engine.js');
const lots=require('../cat-parking/levels.js');

assert.equal(lots.length,60);
assert.equal(new Set(lots.map(raw=>raw[1])).size,lots.length);
assert.throws(()=>P.decode([6,'00r 10d']),/Overlapping/);
assert.throws(()=>P.decode([6,'00r 30d','20l']),/Invalid route/);
assert.throws(()=>P.decode([6,'00r 30d','',0,[0]]),/Invalid key/);
const bend=P.decode([6,'00r 32d','30d']);
assert.deepEqual(bend.cars[0].exit,[3,6]);
assert.equal(P.obstacle(bend,new Set(),0),1);
assert.deepEqual([...P.replay(bend,[1,1,0])],[1]);
assert.deepEqual([...P.replay(bend,[0,1])],[]);
assert.deepEqual([...P.replay(bend,[1,'0'])],[1]);
assert.deepEqual([...P.replay(bend,[1,0])],[1,0]);

let total=0;
for(const raw of lots){
  const level=P.decode(raw),{cars,size,turns,key}=level;
  assert.ok(cars.length<31); // one bit per car for exhaustive traversal
  if(turns.size)assert.ok(cars.some(car=>car.bends));
  const occupied=new Map();
  for(const car of cars){
    assert.equal(P.inside(car.exit,size),false);
    for(const p of car.body){
      assert.ok(P.inside(p,size)&&!occupied.has(P.cell(p)));
      occupied.set(P.cell(p),car.id);
    }
  }
  // Reconstruct dependencies directly from the positions, then visit every
  // reachable subset once. A legal move must always lead to another such subset.
  const prerequisites=cars.map(car=>{
    let mask=car.locked?1<<key:0;
    let pos=car.body.at(-1),dir=car.dir;
    for(let i=0;i<=size*size;i++){
      pos=P.point(pos,dir);
      if(!P.inside(pos,size))break;
      const tile=P.cell(pos);
      if(occupied.has(tile))mask|=1<<occupied.get(tile);
      dir=turns.get(tile)??dir;
    }
    assert.deepEqual(pos,car.exit);
    return mask;
  });
  const states=new Set([0]),full=(1<<cars.length)-1;
  for(const state of states){
    const gone=new Set(cars.filter(c=>state&(1<<c.id)).map(c=>c.id));
    const hint=P.suggestion(level,gone);
    if(state===full)assert.equal(hint,undefined);
    else assert.ok(P.free(level,gone,hint),'No legal hint for '+raw[1]+' at '+state);
    for(const {id} of cars){
      const allowed=!gone.has(id)&&(prerequisites[id]&state)===prerequisites[id];
      assert.equal(P.free(level,gone,id),allowed);
      if(allowed)states.add(state|(1<<id));
    }
  }
  assert.ok(states.has(full));
  total+=states.size;
}
console.log(lots.length+' lots, '+total+' reachable states. All nonempty lots have a legal hint.');
