'use strict';
const assert = require('node:assert/strict');
const {Jar,W,dt,joinTime,hand,floor,grace,line,radii,max,points} = require('../fruitmania/engine.js');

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
const timestamps=[];
game.onMerge=()=>timestamps.push(game.fruits[0].age);
assert.ok(game.asleep);
const guide={};
assert.ok(Math.abs(game.landing(W/2,guide)-(floor-3*radii[0]))<1);
assert.equal(guide.match.kind,game.current);
game.landing(20,guide);
assert.equal(guide.match,null);
assert.equal(game.drop(W/2),true);
assert.equal(game.drop(W/2),false);
advance(game,5);
assert.equal(game.score,points[1]+2*points[2]);
assert.equal(game.chain,2);
assert.ok(timestamps[1]-timestamps[0]>=joinTime-dt);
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
advance(triple,joinTime*.5);
assert.equal(triple.joins.length,1);
assert.equal(triple.score,0);
const mid=JSON.parse(JSON.stringify(triple.save()));
const restored=new Jar();
assert.ok(restored.restore(mid));
assert.equal(restored.joins.length,1);
assert.ok(!restored.restore({...mid,joins:[[0,0,0]]}));
assert.ok(!restored.restore({...mid,joins:[[0,1,.1],[1,2,.1]]}));
advance(triple,.2);
advance(restored,.2);
assert.deepEqual(restored.save(),triple.save());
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

// Side impacts compress horizontally. Glancing blows should cause rotation.
const wall=empty();
const fruit=wall.add(2,radii[2]+1,200);
fruit.vx=-480; fruit.vy=260;
wall.step();
assert.ok(fruit.vx>0 && fruit.hit>0 && Math.abs(fruit.normal)===Math.PI/2);
assert.ok(fruit.spin>0);
const light=empty(),heavy=empty();
for(const [sim,tier] of [[light,1],[heavy,10]]) {
  sim.add(tier,180,floor-radii[tier]-.1).vy=485;
  sim.step();
}
assert.ok(light.fruits[0].vy<heavy.fruits[0].vy);
const old=JSON.parse(JSON.stringify(saved));
delete old.joins;
for(const b of old.fruits) delete b.spin;
assert.ok(new Jar().restore(old));
// Six physical joins in a tower. The last one must respect the ×5 cap.
const tower=empty(),gains=[];
tower.onMerge=event=>gains.push(event.gain);
let top=floor;
for (const kind of [5,4,3,2,1,0,0]) {
  tower.add(kind,W/2,top-radii[kind]);
  top-=2*radii[kind];
}
advance(tower,3);
assert.deepEqual(gains,[5,24,66,144,275,425]);
assert.equal(tower.fruits[0].kind,6);
assert.equal(tower.score,939);
assert.equal(tower.joins.length,0);
assert.ok(tower.asleep);

// A successful last-second match is already disarming the overflow timer.
const rescue=empty();
rescue.add(1,80,line).age=1;
rescue.add(1,123,line).age=1;
rescue.alert=grace-dt/2;
advance(rescue,1.5);
assert.ok(!rescue.over && rescue.score===points[2]);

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
