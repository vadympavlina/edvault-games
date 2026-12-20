'use strict';
// Simulation coordinates don't depend on screen size or pixel density.
const Hoist=(()=>{
  const WIDTH=220, MIN=40, HEIGHT=68, BASE=96, VISIBLE=24;
  const styles=[['Рів’єра',0],['Лофт',5],['Сакура',12],['Орбіта',24]];
  const zones=[[0,'Набережна'],[5,'Захід сонця'],[10,'Вечірні вогні'],[15,'Дощові хмари'],[20,'Зоряне небо'],[25,'Відкритий космос']];
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const ease=x=>x*x*(3-2*x);
  const top=s=>s.stack[s.stack.length-1];
  const zone=n=>zones[Math.min(zones.length-1,Math.floor(n/5))];
  const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
  function create(save){
    const s={n:0,stack:[{x:0,w:WIDTH,id:0}],age:0,clock:0,phase:'swing',streak:0,
      perfect:0,longest:0,shield:false,loadX:0,hit:null};
    const n=count(save?.n);
    if(n&&Array.isArray(save.stack)&&save.stack.length===Math.min(n+1,VISIBLE)&&
      save.stack.every((p,i)=>p&&p.id===n+1-save.stack.length+i&&Number.isFinite(p.x)&&
      Math.abs(p.x)<=WIDTH*count(p.id)&&p.w>=MIN&&p.w<=WIDTH&&Number.isFinite(p.w))){
      const perfect=Math.min(n,count(save.perfect)),longest=Math.min(perfect,count(save.longest));
      Object.assign(s,{n,stack:save.stack.map(({id,x,w})=>({id,x,w})),shield:save.shield===true,
        streak:Math.min(longest,count(save.streak)),longest,perfect});
    }
    s.loadX=position(s);
    return s;
  }
  // Store only stable floors. After a reload the next block starts a new pass.
  function snapshot({n,stack,perfect,longest,streak,shield}){
    return {n,stack:stack.slice(),perfect,longest,streak,shield};
  }
  const range=s=>Math.min(137,top(s).w*.52+58);
  // Keep the centre pass readable as the crane speeds up or the roof narrows.
  const tolerance=s=>Math.max(8,14-Math.min(s.n,21)*.2-(WIDTH-top(s).w)*.011);
  function position(s,age=s.age){
    const sign=s.n%2?-1:1;
    const speed=1.66+Math.min(1.34,s.n*.042);
    const u=Math.cos(age*speed);
    // The period and endpoints stay fixed. Slow down near the centre mark.
    return top(s).x+sign*range(s)*u*(.42+.58*u*u);
  }
  function alignment(s){
    const b=top(s),dx=s.loadX-b.x,amount=Math.abs(dx);
    const perfect=amount<=tolerance(s),lost=amount>=b.w;
    const streak=perfect?s.streak+1:0;
    const reward=streak>0&&streak%3===0;
    const grow=reward?Math.min(34,WIDTH-b.w):0;
    const w=perfect?b.w+grow:lost?b.w:Math.max(MIN,b.w-amount);
    const overlap=Math.max(0,b.w-amount);
    // The true contact patch can be smaller than the minimum playable roof.
    // Show it during aiming, then extend the ledge only after contact.
    const contact=perfect?b.w:overlap;
    const contactX=perfect?b.x:b.x+dx*.5;
    return {contact,contactX,direction:Math.sign(dx),perfect,miss:lost&&!s.shield,rescue:lost&&s.shield,streak,grow,
      shield:reward&&!grow&&!s.shield,x:b.x+Math.sign(dx)*Math.max(0,b.w-w)*.5,w};
  }
  function drop(s){
    if(s.phase!=='swing')return false;
    // Lock the last rendered coordinate, even between two animation frames.
    s.hit=alignment(s);s.phase='drop';s.age=0;return true;
  }
  function progress(s){
    return clamp(s.age/({drop:.24,settle:.42,miss:.51}[s.phase]||1));
  }
  function fallingX(s,p){
    // Only an active shield can divert a falling floor.
    if(!s.hit?.rescue)return s.loadX;
    return s.loadX+(s.hit.x-s.loadX)*ease(p);
  }
  function tick(s,dt){
    if(s.phase==='over')return;
    s.clock+=dt;s.age+=dt;
    if(s.phase==='swing'){s.loadX=position(s);return}
    if(progress(s)<1)return;
    s.age=0;
    if(s.phase==='settle'){
      s.phase='swing';s.hit=null;s.loadX=position(s);return;
    }
    if(s.phase==='miss'){s.phase='over';return {type:'over'}}
    const a=s.hit;
    if(a.miss){s.phase='miss';return {type:'miss'}}
    const previous=top(s);
    s.n++;s.stack.push({id:s.n,x:a.x,w:a.w});
    if(s.stack.length>VISIBLE)s.stack.shift();
    if(a.perfect)s.perfect++;
    s.shield=a.shield||(s.shield&&!a.rescue);
    s.streak=a.streak;s.longest=Math.max(s.longest,s.streak);
    s.phase='settle';
    return {type:'land',previous,...a};
  }
  return {WIDTH,MIN,HEIGHT,BASE,VISIBLE,styles,zones,zone,count,clamp,ease,top,create,snapshot,position,alignment,fallingX,progress,drop,tick};
})();
if(typeof module!=='undefined')module.exports=Hoist;
