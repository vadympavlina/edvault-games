'use strict';
const assert=require('node:assert/strict');
const A=require('../flasks/engine'), recipes=require('../flasks/levels');
assert.equal(recipes.length,60);
assert.equal(new Set(recipes).size,60);
assert.equal(A.amount('0011','1'),2);
assert.equal(A.amount('0111','221'),1);
assert.equal(A.amount('0011','21'),2);
assert.equal(A.amount('0011','2'),0);
assert.equal(A.amount('',''),0);
assert.equal(A.amount('1111',''),0);
assert.equal(A.amount('01','2121'),0);
assert.equal(A.pour(['01',''],0,0),null);
assert.equal(A.pour(['01',''],0,9),null);
assert.equal(A.pour(['01',''],-1,0),null);
assert.deepEqual(A.pour(['0111','221'],0,1),['011','2211']);
assert.deepEqual(A.replay(recipes[0],[[0,4],[0,99],[1,0]])[1],['00','1200','2233','3312','11','']);
let total=0;
for(const [level,layout] of recipes.entries()) {
  const start=A.initial(layout), count=start.length-2;
  assert.equal(count,4+Math.floor(level/12));
  assert.ok(start.slice(0,-2).every(t=>t.length===4 && !A.sealed(t)));
  const all=Array.from({length:count},(_,i)=>String(i).repeat(4)).join('');
  const inventory=board=>board.join('').split('').sort().join('');
  assert.equal(inventory(start),all);
  assert.ok(A.solve(start,200),'Verify #'+(level+1)+' has a short search');
  const next=A.planner();
  let board=start;
  const moves=[],seen=new Set();
  while(!A.won(board)) {
    const id=board.join('/');
    assert.ok(!seen.has(id),'Hint loop on '+(level+1));
    seen.add(id);
    const pair=next(board);
    assert.deepEqual(next(board),pair);
    assert.ok(pair,'No hint for level '+(level+1));
    moves.push(pair);
    board=A.pour(board,...pair);
    assert.equal(inventory(board),all);
    assert.ok(board.every(t=>t.length<=4));
    total++;
  }
  assert.equal(board.filter(A.sealed).length,count);
  const replayed=A.replay(layout,moves);
  assert.deepEqual(replayed.at(-1),board);
  assert.deepEqual(replayed[0],start);
  assert.equal(replayed.length,moves.length+1);
}
// Canvas drawing is not required for the area math.
global.Path2D=class {};
const G=require('../flasks/art.js');
for(let n=.01;n<=4;n+=.01) {
  const a=G.tilt(n), y=G.surface(n,a);
  assert.ok(Math.abs(y-G.radius*Math.sin(a))<1e-6);
  assert.ok(Math.abs(G.surface(n,0)-(G.height-G.measure*n))<1e-6);
  assert.equal(G.surface(n,-a),y);
}
console.log(recipes.length,'solvable levels,',total,'hinted pours, tilted surfaces OK');
