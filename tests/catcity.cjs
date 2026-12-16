const assert=require('node:assert/strict');
const E=require('../2048/engine.js');
const row=(...a)=>a.concat(Array(12).fill(0));
for(const [before,after,gain] of [
 [[2,2,2,2],[4,4,0,0],8],
 [[2,2,4,4],[4,8,0,0],12],
 [[2,0,2,4],[4,4,0,0],4],
 [[2,2,4,8],[4,4,8,0],4],
 [[4,2,2,2],[4,4,2,0],4],
 [[4,8,0,0],[4,8,0,0],0],
 [[2,0,0,0],[2,0,0,0],0]
]){
 const r=E.slide(row(...before),4,'left');
 assert.deepEqual(r.board,row(...after));
 assert.equal(r.gain,gain)
}
const sum=b=>b.reduce((a,x)=>a+x,0);
for(const [mode,{size:n}] of Object.entries(E.modes)){
 const start=E.start(mode,20261216);
 assert.deepEqual(start,E.start(mode,20261216));
 assert.equal(start.board.filter(Boolean).length,5);
 for(let attempt=0;attempt<12;attempt++){
  let s=E.start(mode,attempt);
  for(let i=0;i<240&&E.status(s,mode)==='playing';i++){
   const old=structuredClone(s);
   const available=[];
   for(const d of E.directions){
    const r=E.move(s,mode,d);
    assert.deepEqual(s,old);
    const raw=E.slide(s.board,n,d);
    assert.equal(raw.changed,!!r);
    if(!r)continue;
    assert.equal(sum(raw.board),sum(s.board));
    assert.deepEqual(r,E.move(old,mode,d));
    assert.equal(raw.board[r.spawned],0);
    assert.ok([2,4].includes(r.state.board[r.spawned]));
    assert.ok(E.valid(r.state,mode));
    assert.equal(r.state.moves,s.moves+1);
    assert.equal(r.state.score-s.score,sum(r.merges.map(k=>r.state.board[k])));
    const replay=s.board.map(()=>0);
    for(let i=0;i<s.board.length;i++)replay[r.paths.find(p=>p.from===i)?.to??i]+=s.board[i];
    assert.deepEqual(replay,raw.board);
    available.push(r.state)
   }
   if(i%12===0)assert.ok(E.move(s,mode,E.hint(s,mode).dir));
   s=available[(i+attempt)%available.length];assert.ok(s)
  }
 }
}
const s=E.start('classic',6);
s.board=row(1024,1024,0,0);
assert.equal(E.move(s,'classic','up'),null);
const win=E.move(s,'classic','left').state;
assert.equal(E.status(win,'classic'),'won');
assert.equal(E.status({...win,continued:true},'classic'),'playing');
s.board=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];
assert.equal(E.status(s,'classic'),'over');
s.board[12]=2;
assert.equal(E.status(s,'classic'),'playing');
s.moves=79;s.board=row(64,64,0,0);
assert.equal(E.status(E.move(s,'daily','left').state,'daily'),'won');
assert.equal(E.status({...s,moves:80},'daily'),'over');
console.log('Котомісто · злиття, очки, траєкторії, підказки, повторюваність, виграш і завершення гри — OK')
