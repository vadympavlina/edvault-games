'use strict';
const T=require('../lumo/sim.js'),assert=require('node:assert/strict');
function trial(state,target,lead,second,glide,aim,wait=0){
 const s=structuredClone(state),inputs=[];
 const to=s.tiles[target],from=s.tiles[s.ground];
 const start=to.baseX<from.baseX+from.w?state.x:from.x+from.w-lead;
 let launched=-1;
 if(!T.active(to,s.night)){T.step(s,{phase:true});inputs.push(16)}
 for(let t=0;t<440;t++){
   if(wait>t){T.step(s,{});inputs.push(0);continue}
   const want=to.x+to.w*aim,delta=want-(s.x+s.vx*Math.abs(s.vx)/75);
   let move=Math.abs(delta)<.08?0:Math.sign(delta);
   let jump=false;
   if(launched<0&&s.ground===-1)launched=t;
   if(launched<0&&s.x>=start){launched=t;jump=true}
   if(launched>=0&&t-launched===second)jump=true;
   const hold=s.vy>0||jump||glide;
   T.step(s,{move,jump,hold});
   inputs.push((move>0?1:move<0?2:0)+(jump?4:0)+(hold?8:0));
   s.events.length=0;
   if(s.fall||s.y< -2)break;
   if(s.ground===target&&Math.abs(s.x-to.x-to.w*.5)<.56){
     if(s.items.some(o=>o.t.id===target&&o.type!=='gem'&&!o.taken))return;
     return {s,inputs};
   }
 }
}
function run(index){
 let s=T.create(index),inputs=[];
 for(let i=1;i<=s.gate.id;i++){
  const seq=[i];
  for(const b of s.tiles.slice(s.gate.id+1)){
    const main=s.tiles[i];if(b.x>main.x-1&&b.x<main.x+main.w-1)seq.push(b.id);
  }
  for(const target of seq){
    let result;
    outer:for(const wait of [0,80,190,290])for(const t2 of index>=4?[-1,47,68,31]:[-1])for(const glide of index>=7?[false,true]:[false])for(const lead of [.35,1.1,1.8,.03,2.55,3.7,4.5]){
       result=trial(s,target,lead,t2,glide,.5,wait);
       if(result)break outer;
    }
    if(!result){console.log('failed',index+1,'from',s.ground,s.x,s.y,'to',s.tiles[target]);return}
    inputs.push(...result.inputs);s=result.s;
  }
 }
 while(!s.won&&inputs.length<20000){T.step(s,{move:1});inputs.push(1)}
 return inputs;
}
function encodeBoss(index){
  const s=T.create(index),inputs=[];
  while(!s.won&&inputs.length<4000){
    const o=s.owl,aim=o.hits===3?16:o.hits===1?5:11.5;
    const move=Math.abs(aim-s.x)<.12?0:Math.sign(aim-s.x-s.vx*Math.abs(s.vx)/75);
    const jump=s.ground===0&&((o.time>=1.14&&o.time<1.3)||(s.level.sky&&o.time>=2.66&&o.time<2.83)||o.rest);
    T.step(s,{move,jump,hold:true});
    inputs.push((move>0?1:move<0?2:0)+(jump?4:0)+8);
  }
  return inputs;
}
function decode(bits){
  return {move:(bits&1)-(bits>>1&1),jump:!!(bits&4),hold:!!(bits&8),phase:!!(bits&16)};
}
function plan(index){return T.levels[index].boss?encodeBoss(index):run(index)}
module.exports={plan,decode};
if(require.main===module){
  assert.equal(T.levels.length,24);
  let stars=0,chests=0;
  for(let index=0;index<T.levels.length;index++){
    const s=T.create(index),route=plan(index);
    for(const input of route){
      T.step(s,decode(input));
      if(s.events.some(e=>e.type==='flag')){
        const saved=T.snapshot(s),copy=T.create(index,JSON.parse(JSON.stringify(saved)));
        assert.equal(copy.ground,s.check);
        assert.deepEqual(T.snapshot(copy),saved);
      }
      s.events.length=0;
    }
    assert.ok(s.won,'incomplete level '+(index+1));
    assert.equal(s.falls,0,'avoidable fall in level '+(index+1));
    const found=s.owl?s.owl.hits:s.items.filter(o=>o.type==='star'&&o.taken).length;
    assert.equal(found,3);
    stars+=found;
    chests+=s.items.filter(o=>o.type==='chest'&&o.taken).length;
  }
  assert.equal(chests,22);
  const s=T.create(0);
  for(let t=0;t<300&&!s.fall;t++)T.step(s,{move:1});
  assert.ok(s.fall>0);
  for(let t=0;t<65;t++)T.step(s,{});
  assert.equal(s.ground,0);
  assert.equal(T.changeLight(s),false);
  const night=T.create(2);
  assert.ok(!T.active(night.tiles[1],night.night));
  assert.ok(T.changeLight(night)&&T.active(night.tiles[1],night.night));
  assert.ok(T.create(2,T.snapshot(night)).night,'resume the current light at the checkpoint');
  const wind=T.create(12);
  for(let t=0;t<240&&wind.x<6.4;t++)T.step(wind,{move:1});
  for(let t=0;t<220;t++)T.step(wind);
  assert.ok(wind.lifted&&wind.y>4.7&&wind.y<4.9,'hover inside the first current');
  const hover=structuredClone(wind);
  T.step(hover,{jump:true,hold:true});
  assert.ok(!hover.lifted&&hover.vy>10,'jump out of an updraft');
  for(let t=0;t<220&&wind.x<10.6;t++)T.step(wind,{move:1});
  for(let t=0;t<120;t++)T.step(wind);
  assert.equal(wind.ground,1,'land on the first cloud island');
  for(const i of [11,23]){
    const boss=T.create(i);
    for(let t=0;t<530&&!boss.owl.rest;t++)T.step(boss);
    assert.equal(boss.events.filter(e=>e.type==='wave').length,i===11?1:2);
  }
  console.log('24 levels completed without falls, '+stars+' stars and '+chests+' chests. Checkpoints, night and respawn passed.');
}
