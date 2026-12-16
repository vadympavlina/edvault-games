'use strict';
const BlockGame=(()=>{
 const SIZE=8,GOAL=10,LIMIT=25;
 // Фігури задані масками по рядках. Усі повороти стають окремими варіантами.
 const pieces=[];
 function define(shape,family){
  const tiles=[];
  shape.split('/').forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')tiles.push([x,y])}));
  const w=shape.split('/')[0].length,h=shape.split('/').length;
  const dist=([x,y])=>(x-(w-1)/2)**2+(y-(h-1)/2)**2;
  const anchor=tiles.reduce((a,b)=>dist(b)<dist(a)?b:a);
  const compact=tiles.length<=3&&Math.min(w,h)<=2&&family!=='10/01';
  const tricky=tiles.length>=5||family==='10/01'||family==='100/010/001';
  pieces.push({shape,w,h,tiles,anchor,family,compact,tricky})
 }
 for(const base of ['1','11','111','1111','11111','11/11','111/111','111/111/111','10/11','10/10/11','01/01/11','111/010','110/011','011/110','100/100/111','10/01','100/010/001','010/111/010']){
  let rows=base.split('/');
  for(let n=0;n<4;n++){
   const shape=rows.join('/');
   if(!pieces.some(p=>p.shape===shape))define(shape,base);
   rows=[...rows[0]].map((_,i)=>rows.map(r=>r[i]).reverse().join(''))
  }
 }
 function random(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
  return s.seed/4294967296
 }
 const pick=(s,items)=>items[Math.floor(random(s)*items.length)];
 function fits(board,p,x,y){
  return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x+p.w<=SIZE&&y+p.h<=SIZE&&
   p.tiles.every(([a,b])=>board[(y+b)*SIZE+x+a]===0)
 }
 // Рядки та стовпчики перевіряються до очищення перетинів.
 function project(board,item,x,y){
  if(!item)return null;
  const p=pieces[item.id];
  if(!fits(board,p,x,y))return null;
  const filled=board.slice(),added=[],rows=new Set(),cols=new Set();
  for(const [a,b] of p.tiles){
   const i=(y+b)*8+x+a;added.push(i);filled[i]=item.color;
   rows.add(y+b);cols.add(x+a)
  }
  const removed=new Set(),clears=[];
  function check(first,step){
   for(let j=0;j<8;j++)if(!filled[first+j*step])return;
   clears.push({first,step});
   for(let j=0;j<8;j++)removed.add(first+j*step)
  }
  for(const r of rows)check(r*8,1);
  for(const col of cols)check(col,8);
  const next=filled.slice();
  for(const i of removed)next[i]=0;
  return {board:next,filled,added,removed:[...removed],lines:clears.length,clears}
 }
 function canUse(board,item){
  if(!item)return false;
  const p=pieces[item.id];
  for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++)if(fits(board,p,x,y))return true;
  return false
 }
 // Оцінка ходу віддає перевагу заповненим лініям і компактним групам біля країв.
 function choices(board,item){
  const p=pieces[item.id],options=[];
  for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++){
   const view=project(board,item,x,y);if(!view)continue;
   let rank=100*view.lines+view.added.length;
   for(const i of view.added){
    rank+=Number(i<8||!!board[i-8])+Number(i>=56||!!board[i+8]);
    rank+=Number(i%8===0||!!board[i-1])+Number(i%8===7||!!board[i+1])
   }
   options.push({x,y,rank,lines:view.lines,next:view.board})
  }
  return options.sort((a,b)=>b.rank-a.rank)
 }
 // Надаємо шанс кожній формі, незалежно від кількості її поворотів.
 function draw(s,ids,pressure){
  const counts=new Map();
  for(const id of ids){
   const key=pieces[id].family;
   counts.set(key,(counts.get(key)||0)+1)
  }
  const weights=ids.map(id=>{
   const p=pieces[id];
   let weight=p.tricky ? .55 : 1;
   if(p.tiles.length===1)weight=pressure ? .7 : .08;
   else if(p.tiles.length===2)weight=pressure ? 1.2 : .42;
   return weight/counts.get(p.family)
  });
  let ticket=random(s)*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<ids.length;i++)if((ticket-=weights[i])<0)return ids[i];
  return ids[ids.length-1]
 }
 function prefer(ids,test){
  const filtered=ids.filter(test);
  return filtered.length?filtered:ids
 }
 function deal(s){
  // Кожна фігура має місце на початковому полі. На копії розігруємо цілу трійку.
  const available=pieces.map((_,id)=>id).filter(id=>canUse(s.board,{id}));
  const pressure=s.board.filter(Boolean).length>=34;
  const group=[];
  let board=s.board;
  for(let n=0;n<3;n++){
   let ids=n?available.filter(id=>canUse(board,{id})):available;
   if(!n&&pressure){
    // Коли місця мало, шукаємо спосіб звільнити лінію вже першим ходом.
    ids=prefer(ids,id=>choices(board,{id,color:1})[0].lines>0)
   }
   if(n===1&&!pieces[group[0].id].compact)ids=prefer(ids,id=>pieces[id].compact);
   if(group.some(item=>pieces[item.id].tricky))ids=prefer(ids,id=>!pieces[id].tricky);
   ids=prefer(ids,id=>!group.some(item=>pieces[item.id].family===pieces[id].family));
   ids=prefer(ids,id=>!group.some(item=>item.id===id));
   ids=prefer(ids,id=>!s.lastShapes?.includes(id));
   const id=draw(s,ids,pressure);
   const color=pick(s,[1,2,3,4,5,6,7].filter(c=>!group.some(v=>v.color===c)));
   const item={id,color};group.push(item);
   if(n<2)board=choices(board,item)[0].next
  }
  s.lastShapes=group.map(item=>item.id);
  for(let i=group.length-1;i>0;i--){
   const j=Math.floor(random(s)*(i+1));[group[i],group[j]]=[group[j],group[i]]
  }
  return group
 }
 function startingBoard(mode,seed,tutorial=false){
  const s={mode,tutorial,seed:seed>>>0,board:Array(64).fill(0),hand:[],lines:0,score:0,moves:0,streak:0};
  if(tutorial){
   s.board=[ '33....22','3.....2.','...66.2.','...6....','111...55','..1...55','....44..','777..44.' ].join('').split('').map(x=>Number(x)||0);
   s.hand=['111','111/010','10/11'].map((shape,i)=>({id:pieces.findIndex(p=>p.shape===shape),color:[2,4,3][i]}));
   s.lastShapes=s.hand.map(item=>item.id)
  }else{
   for(let i=0;i<6;i++){
    const item={id:pick(s,pieces.map((_,i)=>i).filter(id=>pieces[id].tiles.length<=4&&canUse(s.board,{id}))),color:i+1};
    const placements=choices(s.board,item).filter(m=>!m.lines);
    if(placements.length)s.board=pick(s,placements).next
   }
   s.hand=deal(s)
  }
  return s
 }
 function create(mode,seed,tutorial=false){
  if(mode!=='daily')return startingBoard(mode,seed,tutorial);
  // Перевіряємо виклик до першого ходу. За однієї дати всі отримають той самий варіант.
  for(let i=0;i<4;i++){
   const start=startingBoard(mode,seed+Math.imul(i,0x9e3779b9));
   let probe=start;
   while(status(probe)==='playing'){
    const m=hint(probe);
    probe=play(probe,m.slot,m.x,m.y).next
   }
   if(status(probe)==='won')return start
  }
  // На випадок чотирьох невдалих спроб є перевірена задача.
  return startingBoard(mode,20261216)
 }
 function status(s){
  if(s.mode==='daily'){
   if(s.lines>=GOAL)return 'won';
   if(s.moves>=LIMIT)return 'limit'
  }
  return s.hand.some(p=>canUse(s.board,p))?'playing':'stuck'
 }
 function play(s,slot,x,y){
  if(status(s)!=='playing')return null;
  const view=project(s.board,s.hand[slot],x,y);
  if(!view)return null;
  const next={...s,hand:s.hand.slice(),board:view.board,moves:s.moves+1,lines:s.lines+view.lines};
  next.hand[slot]=null;
  next.streak=view.lines?Math.min(5,s.streak+1):0;
  const clean=!next.board.some(Boolean);
  const gain=view.added.length+20*view.lines**2*next.streak+(clean?100:0);
  next.score+=gain;
  const fresh=next.hand.every(v=>!v);
  if(fresh)next.hand=deal(next);
  return {next,view,gain,clean,fresh}
 }
 function hint(s){
  if(status(s)!=='playing')return null;
  const moves=[];
  s.hand.forEach((item,slot)=>{
   if(item)for(const opt of choices(s.board,item))moves.push({...opt,slot})
  });
  moves.sort((a,b)=>b.rank-a.rank);
  // Перевіряємо обидва порядки розміщення решти, якщо вони ще доступні.
  return moves.find(({next,slot})=>{
   const left=s.hand.filter((v,i)=>v&&i!==slot);
   if(left.length<2)return !left.length||canUse(next,left[0]);
   return left.some((item,i)=>choices(next,item).some(m=>canUse(m.next,left[1-i])))
  })||moves[0]
 }
 function valid(s,mode){
  return s?.mode===mode&&[s.seed,s.lines,s.moves,s.streak,s.score].every(x=>Number.isSafeInteger(x)&&x>=0)&&s.streak<=5&&
   (s.lastShapes===undefined||Array.isArray(s.lastShapes)&&s.lastShapes.length===3&&s.lastShapes.every(id=>Number.isInteger(id)&&!!pieces[id]))&&
   Array.isArray(s.board)&&s.board.length===64&&s.board.every(v=>Number.isInteger(v)&&v>=0&&v<=7)&&
   Array.isArray(s.hand)&&s.hand.length===3&&s.hand.some(Boolean)&&s.hand.every(v=>v===null||
    (Number.isInteger(v?.id)&&!!pieces[v.id]&&Number.isInteger(v.color)&&v.color>=1&&v.color<=7))
 }
 return {SIZE,GOAL,LIMIT,pieces,fits,project,canUse,create,status,play,hint,valid}
})();
if(typeof module!=='undefined')module.exports=BlockGame;
