'use strict';
// Coordinates start at the rear of each car. Uppercase directions are vans.
const Parking=(()=>{
  const dirs='r d l u'.split(' ');
  const vectors=[[1,0],[0,1],[-1,0],[0,-1]];
  const point=(p,d,n=1)=>[p[0]+vectors[d][0]*n,p[1]+vectors[d][1]*n];
  const inside=([x,y],n)=>x>=0&&y>=0&&x<n&&y<n;
  const cell=([x,y])=>x+10*y;
  function parse(code) {
    if(!/^[0-9]{2}[rdlu]$/i.test(code))throw Error('Invalid parking item');
    return {rear:[+code[0],+code[1]],dir:dirs.indexOf(code[2].toLowerCase()),len:code[2]===code[2].toUpperCase()?3:2};
  }
  function trace(code,n,turns) {
    const {rear,dir,len}=parse(code);
    const body=Array.from({length:len},(_,i)=>point(rear,dir,i));
    if(body.some(p=>!inside(p,n)||turns.has(cell(p))))return null;
    const path=[],visited=new Set(body.map(cell));
    let d=dir, pos=body[len-1], bends=0;
    while(true){
      pos=point(pos,d);
      if(!inside(pos,n))break;
      const key=cell(pos);
      if(visited.has(key))return null;
      visited.add(key);
      path.push(pos);
      if(turns.has(key)){
        const next=turns.get(key);
        if((next+2)%4===d)return null;
        if(d!==next)bends++;
        d=next;
      }
    }
    return {code,rear,dir,len,body,path,bends,exit:pos,out:d};
  }
  function decode([size,layout,arrows='',key=-1,locks=[]]) {
    const turns=new Map();
    if(arrows) for(const code of arrows.split(' ')){
      const {rear,dir}=parse(code);
      if(!inside(rear,size)||turns.has(cell(rear)))throw Error('Invalid turn');
      turns.set(cell(rear),dir);
    }
    const occupied=new Map();
    const cars=layout.split(' ').map((code,id)=>{
      const car=trace(code,size,turns);
      if(!car)throw Error('Invalid route '+code);
      for(const p of car.body){
        if(occupied.has(cell(p)))throw Error('Overlapping cars');
        occupied.set(cell(p),id);
      }
      return {...car,id,locked:locks.includes(id),hasKey:key===id};
    });
    if(locks.length && (!cars[key]||locks.some(i=>i===key||!cars[i])))throw Error('Invalid key');
    for(const car of cars){
      car.ahead=car.path.map(p=>occupied.get(cell(p))).filter(i=>i!==undefined);
    }
    return {size,cars,turns,key};
  }
  // The only state change is removing a vehicle. Dependencies never grow.
  function obstacle(level,gone,id){
    const car=level.cars[id];
    if(!car || gone.has(id)) return id;
    if(car.locked && !gone.has(level.key))return level.key;
    return car.ahead.find(other=>!gone.has(other));
  }
  const free=(level,gone,id)=>Number.isInteger(id)&&!!level.cars[id]&&!gone.has(id)&&obstacle(level,gone,id)===undefined;
  function suggestion(level,gone) {
    const scores=level.cars.map(car=>car.hasKey?100:0);
    for(const car of level.cars){
      if(gone.has(car.id))continue;
      const first=obstacle(level,gone,car.id);
      if(first!==undefined)scores[first]++;
    }
    return level.cars.filter(car=>free(level,gone,car.id))
      .sort((a,b)=>scores[b.id]-scores[a.id]||b.path.length-a.path.length)[0]?.id;
  }
  function replay(level,ids) {
    const gone=new Set();
    if(Array.isArray(ids))for(const id of ids){
      if(!free(level,gone,id))break;
      gone.add(id);
    }
    return gone;
  }
  return {dirs,vectors,point,inside,cell,parse,trace,decode,obstacle,free,suggestion,replay};
})();
if(typeof module!=='undefined')module.exports=Parking;
