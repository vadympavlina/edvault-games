'use strict';
const assert=require('node:assert/strict');
const J=require('../jelly/engine.js'),S=require('../jelly/levels.js');
assert.equal(S.length,120);
assert.equal(new Set(S.map(lot=>JSON.stringify(lot))).size,S.length);
let seed=29,turns=0,detours=0,portals=0;
const choose=list=>list[((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*list.length)|0];
for(const [index,raw] of S.entries()){
  const L=J.level(raw),{n,shapes,start,holes}=L;
  assert.ok(J.valid(L,start));
  assert.equal(new Set(shapes.map(b=>b.color)).size,shapes.length);
  const occupied=new Set();
  for(const b of [...shapes,...holes]){
    for(let j=0;j<(b.span||1);j++){
      const key=b.d*10+b.k+j;
      assert.ok(!occupied.has(key)&&key%10<n,'Conflicting gate at level '+(index+1));
      occupied.add(key);
    }
  }
  assert.ok(holes.length===0||holes.length===2);
  for(const b of shapes){
    if(b.ice)assert.deepEqual(J.moves(L,start,b.id),[]);
    if(b.lock)assert.ok(L.key!==-1&&L.key!==b.id);
  }
  let pos=start,usedPortal=false;
  while(J.count(pos)<shapes.length){
    const route=J.route(L,pos);
    assert.ok(route?.length,'Unsolvable level '+(index+1));
    for(const m of route){
      assert.deepEqual(J.route(L,pos)[0],m);
      assert.ok(J.match(L,pos,m));
      const b=shapes[m.id];
      assert.ok(J.count(pos)>=b.ice);
      if(m.to<0){
        assert.ok(!b.lock||pos[L.key]===-1);
        assert.equal(b.d,m.d);
      }
      if(m.via!=null){
        assert.equal(b.w*b.h,1);
        assert.equal(holes[1-m.via].p,m.to);
        usedPortal=true;portals++;
      }
      pos=J.apply(pos,m);
      assert.ok(J.valid(L,pos));turns++;
    }
  }
  assert.equal(usedPortal,holes.length>0);
  assert.deepEqual(J.replay(L,[null,{},2]).steps,[]);
  assert.equal(J.match(L,start,{id:0,d:0,to:100}),undefined);
  // Leave the intended route and test that hints still take the player home.
  for(let round=0;round<12;round++){
    pos=start;
    for(let step=0;step<24;step++){
      const options=shapes.flatMap(b=>J.moves(L,pos,b.id)).filter(m=>m.to>=0||step%7===6);
      if(!options.length)break;
      const m=choose(options),next=J.apply(pos,m);
      assert.ok(J.valid(L,next));
      if(m.to>=0){
        const inverse=J.moves(L,next,m.id);
        if(m.via!=null)assert.ok(inverse.some(a=>a.via===1-m.via));
        else assert.ok(inverse.some(a=>a.to===pos[m.id]));
      }
      pos=next;
    }
    while(J.count(pos)<shapes.length){
      const path=J.route(L,pos);
      assert.ok(path&&path.at(-1).to===-1);
      for(const m of path)pos=J.apply(pos,m);
    }
    detours++;
  }
}
console.log(S.length+' puzzles, '+turns+' solution moves, '+portals+' portal jumps, '+detours+' detours passed.');
