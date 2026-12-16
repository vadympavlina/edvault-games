'use strict';
const assert=require('node:assert/strict');
const G=require('../blockomania/engine.js');
const item=shape=>({id:G.pieces.findIndex(p=>p.shape===shape),color:2});
const game=G.create('classic',42,true);
const original=structuredClone(game);
assert.ok(G.valid(game,'classic'));
assert.equal(new Set(G.pieces.map(p=>p.shape)).size,G.pieces.length);
assert.equal(G.play(game,0,0,0),null);
assert.equal(G.play(game,0,-1,0),null);
assert.equal(G.play(game,0,6,0),null);
assert.equal(G.play(game,0,3,4.5),null);
const first=G.play(game,0,3,4);
assert.deepEqual(game,original);
assert.equal(first.gain,23);
assert.equal(first.view.lines,1);
assert.equal(first.next.lines,1);
assert.equal(first.next.hand[0],null);
assert.equal(G.play(first.next,0,3,4),null);
assert.equal(G.play(first.next,2,0,4).next.streak,0);

// Перетин зникає один раз, обидві лінії дають очки. Бонус чистого поля.
const cross={...game,board:Array(64).fill(0),hand:[item('1'),item('11'),item('11/11')]};
for(let i=0;i<8;i++)if(i!==3)cross.board[3*8+i]=cross.board[i*8+3]=1;
const double=G.play(cross,0,3,3);
assert.equal(double.view.removed.length,15);
assert.deepEqual(double.view.clears,[{first:24,step:1},{first:3,step:8}]);
assert.equal(double.next.lines,2);
assert.equal(double.gain,181);
assert.equal(double.clean,true);
assert.equal(G.play({...cross,streak:5},0,3,3).gain,501);
const finalMove={...cross,mode:'daily',moves:G.LIMIT-1,lines:G.GOAL-2};
assert.equal(G.status(G.play(finalMove,0,3,3).next),'won');
assert.equal(G.status(G.play(finalMove,1,0,0).next),'limit');
assert.equal(G.play({...finalMove,moves:G.LIMIT},0,3,3),null);
const stuck={...game,board:Array.from({length:64},(_,i)=>(Math.floor(i/8)+i)%2),hand:[null,item('11'),item('11/11')]};
assert.equal(G.status(stuck),'stuck');
assert.equal(G.hint(stuck),null);
for(const bad of [null,{}, {...game,board:[]},{...game,score:-1},{...game,hand:[null,null,null]},
 {...game,hand:[{id:-1,color:1},null,null]},{...game,board:Array(64).fill(8)}]){
 assert.equal(G.valid(bad,'classic'),false)
}
// Напівзаповнені поля та вузькі місця. Окрема перевірка кожної нової трійки.
function checkDeal(s){
 const pieces=s.hand.map(item=>G.pieces[item.id]);
 assert.equal(new Set(s.hand.map(v=>v.color)).size,3);
 assert.ok(s.hand.every(item=>G.canUse(s.board,item)));
 assert.ok(pieces.some(p=>p.compact));
 assert.ok(pieces.filter(p=>p.tricky).length<=1);
 assert.deepEqual([...s.lastShapes].sort(),s.hand.map(v=>v.id).sort())
}
const seen=new Set();
for(let seed=0;seed<96;seed++){
 let s=G.create('classic',seed);
 for(let i=0;i<18;i++){
  if(i%3===0){
   checkDeal(s);
   s.lastShapes.forEach(id=>seen.add(id))
  }
  const m=G.hint(s);
  assert.ok(m);
  s=G.play(s,m.slot,m.x,m.y).next
 }
}
assert.equal(seen.size,G.pieces.length);
// У старій партії відсутні відомості про склад попередньої трійки.
const saved={...game,hand:[item('1'),null,null]};
delete saved.lastShapes;
assert.equal(G.valid(saved,'classic'),true);
checkDeal(G.play(saved,0,2,0).next);
assert.equal(G.valid({...game,lastShapes:['1',0,-7]},'classic'),false);
const dense={...saved,board:Array.from({length:64},(_,i)=>(i%8+Math.floor(i/8))%4===0?0:1)};
const full=G.play(dense,0,0,0).next;
checkDeal(full);
assert.ok(full.hand.some(v=>v.id===0));
for(let i=0;i<365;i++){
 const seed=Number(new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10).replaceAll('-',''));
 let s=G.create('daily',seed);
 assert.deepEqual(s,G.create('daily',seed));
 while(G.status(s)==='playing'){
  if(s.moves%3===0)checkDeal(s);
  const m=G.hint(s);
  const {next,fresh}=G.play(s,m.slot,m.x,m.y);
  assert.equal(next.moves,s.moves+1);
  assert.ok(G.valid(next,'daily'));
  assert.equal(fresh,next.moves%3===0);
  assert.equal(next.hand.filter(Boolean).length,3-next.moves%3);
  s=next
 }
 assert.equal(G.status(s),'won','seed '+seed)
}
console.log('Blockomania OK · '+G.pieces.length+' shapes, scores, combos, outcomes, saves, 365 daily puzzles');
