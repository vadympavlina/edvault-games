'use strict';
const assert = require('node:assert/strict');
const {Jar,W,dt,hand,floor,grace,line,radii,max,points} = require('../fruitmania/engine.js');

function advance(j,seconds) {
  for (let i=0;i<Math.round(seconds/dt);i++) j.step();
}
function empty() {
  const j=new Jar();
  j.fruits=[];
  return j;
}
function seeded(seed) {
  return ()=>((seed=seed*16807%2147483647)-1)/2147483646;
}
function inside(j) {
  for (const b of j.fruits) {
    assert.ok(Number.isFinite(b.x+b.y+b.vx+b.vy+b.angle));
    assert.ok(b.x>=b.r-.001 && b.x<=W-b.r+.001 && b.y<=floor-b.r+.001);
  }
}

// Default aim, actual first target, one throw -> two merges, no extra drop.
const game=new Jar(seeded(1));
assert.ok(game.asleep);
assert.ok(Math.abs(game.landing(W/2)-(floor-3*radii[0]))<1);
assert.equal(game.drop(W/2),true);
assert.equal(game.drop(W/2),false);
advance(game,5);
assert.equal(game.score,points[1]+2*points[2]);
assert.equal(game.chain,2);
assert.equal(game.moves,1);
assert.ok(game.asleep);
assert.equal(game.bag.length,8);

const j=empty();
j.current=4;
assert.equal(j.drop(-100),true);
assert.equal(j.fruits[0].x,radii[4]);
assert.equal(j.fruits[0].y,hand);
let bounce=false;
for(let i=0;i<240;i++) {
  j.step();
  inside(j);
  if(j.fruits[0].vy<0) bounce=true;
}
assert.ok(bounce && j.asleep);
assert.equal(j.over,false);
j.drop(W+45);
assert.equal(j.fruits[1].x,W-j.fruits[1].r);
const saved=JSON.parse(JSON.stringify(j.save()));
const copy=new Jar();
assert.ok(copy.restore(saved));
assert.equal(copy.moves,j.moves);
assert.equal(copy.current,j.current);
assert.equal(copy.fruits[1].vx,j.fruits[1].vx);
assert.ok(!copy.restore({...saved,current:-1}));
assert.ok(!copy.restore({...saved,fruits:[{kind:5,x:NaN}]}));
assert.ok(!copy.restore({...saved,bag:[max]}));
assert.ok(!copy.restore(null));

// Each tier can be produced. Even overlapping large fruit must not double-score.
for (let i=0;i<=max;i++) {
  const test=empty();
  test.add(i,W/2-radii[i]+15,350);
  test.add(i,W/2+radii[i]-15,350);
  advance(test,.4);
  assert.equal(test.score,points[i+1]);
  assert.equal(test.fruits.length,i===max?0:1);
  if (test.fruits.length) assert.equal(test.fruits[0].kind,i+1);
}
const triple=empty();
for (let x of [90,121,152]) triple.add(0,x,400);
advance(triple,.1);
assert.equal(triple.fruits.length,2);
assert.equal(triple.score,points[1]);

// A falling fruit above the line never ends the round. A settled stack gets a grace period.
const danger=empty();
danger.add(0,110,hand);
advance(danger,1);
assert.equal(danger.alert,0);
const b=danger.fruits[0];
b.y=line;
danger.asleep=true;
advance(danger,grace*.65);
assert.ok(danger.alert>0 && !danger.over);
b.y=floor-b.r;
advance(danger,grace);
assert.equal(danger.alert,0);
b.y=line;
advance(danger,grace+.1);
assert.ok(danger.over);
assert.equal(danger.drop(110),false);

let peak=0,throws=0;
for(let i=1;i<=8;i++) {
  const rng=seeded(i*91);
  const jar=new Jar(rng);
  const bag=Array.from({length:9},()=>jar.drawKind());
  assert.deepEqual(bag.sort(),[0,0,1,1,2,2,3,3,4]);
  while(!jar.over && jar.moves<250) {
    assert.ok(jar.drop(rng()*W));
    throws++;
    for(let k=0;k<72;k++) {
      jar.step();
      inside(jar);
      peak=Math.max(peak,jar.fruits.length);
    }
  }
  assert.ok(jar.over);
}
console.log('Fruitmania engine passed',{throws,peak});
