'use strict';
const assert=require('node:assert/strict');
const H=require('../skyscraper/engine.js');
const copy=s=>JSON.parse(JSON.stringify(H.snapshot(s)));
function place(s,dx){
  const x=H.top(s).x+dx;
  s.loadX=x;
  const before=H.alignment(s);
  assert.ok(H.drop(s));
  assert.deepEqual(s.hit,before);
  if(!before.rescue)for(const t of [0,.15,.6,.99,1])assert.equal(H.fallingX(s,t),x);
  else assert.equal(H.fallingX(s,1),H.top(s).x);
  assert.ok(!H.drop(s));
  H.tick(s,.21);
  assert.equal(s.loadX,x);
  const event=H.tick(s,.031);
  assert.ok(!H.drop(s));
  H.tick(s,.55);
  return event;
}
{
  const s=H.create();
  assert.ok(place(s,4).perfect);
  place(s,-46);assert.deepEqual(H.top(s),{x:-23,w:174,id:2});
  place(s,22);assert.deepEqual(H.top(s),{x:-12,w:152,id:3});
  assert.equal(s.streak,0);
  place(s,0);place(s,0);
  assert.equal(place(s,0).grow,34);assert.equal(H.top(s).w,186);
  for(let i=0;i<3;i++)place(s,0);
  assert.equal(H.top(s).w,H.WIDTH);assert.ok(!s.shield);
  for(let i=0;i<3;i++)place(s,0);
  assert.ok(s.shield);
  const saved=copy(s),restored=H.create(saved);
  assert.deepEqual(copy(restored),saved);
  place(restored,133);assert.equal(H.top(restored).w,87);
  assert.ok(place(restored,-90).rescue);
  assert.ok(!restored.shield);assert.equal(restored.streak,0);
  assert.equal(place(restored,87).type,'miss');
  assert.equal(restored.phase,'over');
  assert.equal(restored.n,14);assert.ok(!H.drop(restored));
  assert.equal(H.create({n:2,stack:[{}]}).n,0);
  assert.equal(H.create({n:1,stack:[{id:0,x:0,w:220},{id:1,x:999,w:0}]}).n,0);
}
{
  const s=H.create();
  for(let i=0;i<10000;i++){
    place(s,i%5===0?22:0);
    assert.ok(H.top(s).w>=H.MIN&&H.top(s).w<=H.WIDTH);
    assert.equal(s.n,i+1);
    assert.ok(s.stack.length<=H.VISIBLE);
  }
  assert.equal(H.zone(s.n)[0],25);
  assert.deepEqual(copy(H.create(copy(s))),copy(s));
}
for(const side of [-1,1]){
  const s=H.create();
  const first=place(s,side*136);
  assert.equal(first.contact,84);
  assert.equal(first.contactX,side*68);
  const narrow=place(s,-side*81);
  assert.equal(narrow.contact,3);
  assert.equal(narrow.w,H.MIN);
  const nearEdge=place(s,side*39);
  assert.equal(nearEdge.contact,1);
  assert.equal(nearEdge.w,H.MIN);
  assert.equal(place(s,side*40).type,'miss');
}
for(const n of [0,10,25,100]){
  const s=H.create();s.n=n;
  const hz=1000;
  let inTarget=0;
  for(let i=0;i<hz*2;i++){
    s.loadX=H.position(s,i/hz);
    if((n%2?-1:1)*s.loadX<0)break;
    if(H.alignment(s).perfect)inTarget++;
  }
  assert.ok(inTarget*2>=(n===0?230:100),'target window too short');
}
for(const fps of [30,60,90,120]){
  const s=H.create();
  for(let i=0;i<fps;i++)H.tick(s,1/fps);
  assert.ok(Math.abs(s.loadX-H.position(s,1))<1e-8);
}
console.log('Placement, snapping, trimming, combos, rescue, miss, save roundtrip, 30–120 Hz and 10,000-storey run OK');
