// Рух і поява плиток не залежать від анімації. Кожна позиція містить свій стан генератора.
const CatPuzzle = (() => {
 const modes={
  classic:{size:4,goal:2048,title:'Класика'},
  cozy:{size:5,goal:2048,title:'Простір'},
  daily:{size:4,goal:128,limit:80,title:'Виклик дня'}
 };
 const directions=['left','up','right','down'];
 function random(state){
  state.seed=(Math.imul(1664525,state.seed)+1013904223)>>>0;
  return state.seed/4294967296
 }
 function free(board){
  const empty=[];
  board.forEach((v,i)=>{if(!v)empty.push(i)});
  return empty
 }
 function spawn(s,value){
  const empty=free(s.board);
  if(!empty.length)return -1;
  const at=empty[Math.floor(random(s)*empty.length)];
  s.board[at]=value??(random(s)<.9?2:4);
  return at
 }
 function start(mode,seed){
  const n=modes[mode].size,s={board:Array(n*n).fill(0),score:0,moves:0,seed:seed>>>0,continued:false};
  // Перша пара завжди лежить на одній лінії.
  const row=1+Math.floor(random(s)*(n-2)),col=Math.floor(random(s)*(n-1));
  s.board[row*n+col]=s.board[row*n+col+1]=2;
  for(const value of [4,8,4])spawn(s,value);
  return s
 }
 function slide(board,n,dir){
  if(!directions.includes(dir))throw Error('Напрямок не підтримується');
  const next=Array(board.length).fill(0),paths=[],merges=[];
  let gain=0,changed=false;
  const step=dir==='left'?1:dir==='right'?-1:dir==='up'?n:-n;
  for(let j=0;j<n;j++){
   const edge=dir==='left'?j*n:dir==='right'?j*n+n-1:dir==='up'?j:(n-1)*n+j;
   let dest=edge,pending=false;
   for(let i=edge,k=0;k<n;k++,i+=step){
    const value=board[i];
    if(!value)continue;
    // Утворена цієї ходи плитка не може злитися ще раз.
    if(pending&&next[dest-step]===value){
     const to=dest-step;
     next[to]=value*2;gain+=next[to];merges.push(to);
     paths.push({from:i,to});pending=false;changed=true
    }else{
     next[dest]=value;
     if(i!==dest){changed=true;paths.push({from:i,to:dest})}
     dest+=step;pending=true
    }
   }
  }
  return {board:next,changed,paths,merges,gain}
 }
 function canMove(board,n){
  return board.some((v,i)=>!v||(i%n!==n-1&&v===board[i+1])||v===board[i+n])
 }
 function status(s,mode){
  const {size,goal,limit}=modes[mode];
  if(!s.continued&&Math.max(...s.board)>=goal)return 'won';
  if(s.moves>=limit||!canMove(s.board,size))return 'over';
  return 'playing'
 }
 function move(s,mode,dir){
  if(status(s,mode)!=='playing')return null;
  const result=slide(s.board,modes[mode].size,dir);
  if(!result.changed)return null;
  const state={...s,board:result.board,score:s.score+result.gain,moves:s.moves+1};
  return {state,paths:result.paths,merges:result.merges,gain:result.gain,spawned:spawn(state)}
 }
 function valid(s,mode){
  return !!s&&Array.isArray(s.board)&&s.board.length===modes[mode].size**2&&s.board.some(Boolean)&&
   s.board.every(x=>x===0||Number.isSafeInteger(x)&&x>=2&&Number.isInteger(Math.log2(x)))&&
   [s.score,s.moves,s.seed].every(v=>Number.isSafeInteger(v)&&v>=0)&&typeof s.continued==='boolean'
 }
 // Порада оцінює вільне місце, сусідні пари та можливості наступного ходу.
 function assess(board,n){
  const max=Math.max(...board);
  let grade=free(board).length*30;
  if([0,n-1,n*n-n,n*n-1].some(i=>board[i]===max))grade+=26;
  for(let i=0;i<board.length;i++)if(board[i]){
   for(const j of [i%n===n-1?-1:i+1,i+n])if(board[j]){
    grade+=board[i]===board[j]?9:-Math.abs(Math.log2(board[i]/board[j]))*1.5
   }
  }
  return grade
 }
 function hint(s,mode){
  const {size:n,goal}=modes[mode];
  let best=null;
  for(const dir of directions){
   const r=slide(s.board,n,dir);
   if(!r.changed)continue;
   const spaces=free(r.board);
   let lookahead=0;
   for(const at of spaces){
    r.board[at]=2;
    const options=directions.map(d=>slide(r.board,n,d)).filter(t=>t.changed);
    lookahead+=Math.max(-500,...options.map(t=>assess(t.board,n)+Math.sqrt(t.gain)));
    r.board[at]=0
   }
   const rank=assess(r.board,n)+Math.sqrt(r.gain)*2+lookahead/spaces.length+
    (!s.continued&&Math.max(...r.board)>=goal?10000:0);
   if(!best||rank>best.rank)best={dir,rank,gain:r.gain,merges:r.merges.length}
  }
  return best
 }
 return {modes,directions,start,slide,canMove,status,move,valid,hint}
})();
if(typeof module!=='undefined')module.exports=CatPuzzle;
