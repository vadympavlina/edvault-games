'use strict';
// The simulation advances one square per step, independently of frame rate.
const Snake = (() => {
  const size = 15, cells = size * size, initial = 5, goldenSteps = 32;
  // Right, down, left, up. Opposites differ by 2.
  const dx = [1,0,-1,0], dy = [0,1,0,-1];
  const x = cell => cell % size;
  const y = cell => Math.floor(cell / size);
  const valid = cell => Number.isInteger(cell) && cell >= 0 && cell < cells;
  const direction = value => Number.isInteger(value) && value >= 0 && value < 4;
  function next(cell, dir, walls) {
    const col = x(cell) + dx[dir], row = y(cell) + dy[dir];
    if (walls && (col < 0 || row < 0 || col >= size || row >= size)) return -1;
    return (row + size) % size * size + (col + size) % size;
  }
  function create(walls = false, dir = 0) {
    const head = 7 * size + 7;
    const delta = dy[dir] * size + dx[dir];
    return {
      walls, dir, turns:[], score:0, gold:0, end:'',
      body:Array.from({length:initial}, (_,i) => head - delta*i),
      food:head + delta*4
    };
  }
  const eaten = s => s.body.length - initial;
  const period = s => Math.max(105, 214 - Math.floor(eaten(s) / 3) * 7);
  const target = s => next(s.body[0], s.dir, s.walls);
  function danger(s, cell = target(s)) {
    if (cell === -1) return 'wall';
    // Moving into the last square is legal when the tail vacates it.
    if (cell !== s.body[s.body.length - 1] && s.body.includes(cell)) return 'self';
    return '';
  }
  function turn(s, dir, early=false) {
    if (s.end || !direction(dir)) return false;
    const last = s.turns.length ? s.turns[s.turns.length - 1] : s.dir;
    if ((dir - last) % 2 === 0 || s.turns.length >= 2) return false;
    // A turn near the centre of a square can start immediately. Don't spend
    // both turns of a fast swipe on the same square.
    const straight=next(s.body[0],(s.dir+2)%4,s.walls)===s.body[1];
    if (!s.turns.length && (danger(s) || (early && straight))) {
      if (next(s.body[0],dir,s.walls) === s.body[1]) return false;
      s.dir = dir;
    } else s.turns.push(dir);
    return true;
  }
  function swipeDirection(u,v,threshold){
    const a=Math.abs(u),b=Math.abs(v);
    if(Math.max(a,b)<threshold)return -1;
    // Wait for a clear axis when a thumb first touches down diagonally.
    if(Math.abs(a-b)<threshold*.23 && Math.max(a,b)<threshold*1.8)return -1;
    return a>b?(u>0?0:2):(v>0?1:3);
  }
  function spawn(body, random) {
    const used = new Set(body);
    let rank = Math.floor(random() * (cells - used.size));
    for (let id = 0; id < cells; id++) if (!used.has(id) && rank-- === 0) return id;
    return -1;
  }
  function step(s, random = Math.random) {
    if (s.end) return 0;
    const cell = target(s);
    s.end = danger(s, cell);
    if (s.end) return 0;
    const points = cell === s.food ? (s.gold ? 3 : 1) : 0;
    s.body.unshift(cell);
    if (points) {
      s.score += points;
      s.food = spawn(s.body, random);
      if (s.food === -1) s.end = 'win';
      s.gold = !s.end && eaten(s) % 5 === 4 ? goldenSteps : 0;
    } else {
      s.body.pop();
      if (s.gold) s.gold--;
    }
    if (s.turns.length) s.dir = s.turns.shift();
    return points;
  }
  function snapshot({walls,body,dir,score,food,gold,end}) {
    return end ? null : {walls,body:body.slice(),dir,score,food,gold};
  }
  function restore(data) {
    if (!data || !Array.isArray(data.body)) return null;
    const {walls,body,dir,score,food,gold} = data;
    if (typeof walls !== 'boolean' || !direction(dir) || !valid(food) ||
        body.length < initial || body.length >= cells || body.includes(food) ||
        new Set(body).size !== body.length || !body.every(valid)) return null;
    const count = eaten(data), bonus = score - count;
    if (!Number.isInteger(score) || bonus < 0 || bonus % 2 || bonus > Math.floor(count/5)*2 ||
        !Number.isInteger(gold) || gold < 0 || gold > goldenSteps || (gold && count%5 !== 4)) return null;
    for (let i=1; i<body.length; i++) {
      if (!dx.some((_,d) => next(body[i-1],d,walls) === body[i])) return null;
    }
    if (next(body[0],dir,walls) === body[1]) return null;
    return {walls,body:body.slice(),dir,score,food,gold,turns:[],end:''};
  }
  return {size,cells,initial,goldenSteps,dx,dy,x,y,next,create,eaten,period,target,danger,turn,swipeDirection,step,snapshot,restore};
})();
if (typeof module !== 'undefined') module.exports = Snake;
