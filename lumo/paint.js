'use strict';
// Coordinates in this file and garden.js are hundredths of a game metre, Y down.
const Brush=(()=>{
  const outlines=new Map();
  function shape(c,d,fill,line,w=3){
    let p=d;
    if(typeof d==='string'){
      if(!outlines.has(d))outlines.set(d,new Path2D(d));
      p=outlines.get(d);
    }
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
  }
  function oval(c,x,y,w,h,...args){
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);shape(c,p,...args);
  }
  function rect(c,x,y,w,h,r,...args){
    const p=new Path2D();p.roundRect(x,y,w,h,r);shape(c,p,...args);
  }
  function wash(c,top,bottom,...tones){
    const g=c.createLinearGradient(0,top,0,bottom);
    tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));return g;
  }
  function glow(c,x,y,r,tint){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint+'b0');g.addColorStop(1,tint+'00');
    oval(c,x,y,r,r,g);
  }
  function star(c,x,y,r,fill='#ffde45',stroke){
    c.save();c.translate(x,y);c.scale(r/50,r/50);
    shape(c,'M-5-45Q0-55 5-45L17-20 44-16Q54-15 47-7L26 13 31 41Q32 50 23 45L0 32-23 45Q-32 50-31 41L-26 13-47-7Q-54-15-44-16L-17-20Z',fill,stroke,5);
    c.restore();
  }
  function shine(c,x,y,r,tint='#fffbd3'){
    c.save();c.translate(x,y);c.scale(r,r);
    shape(c,'M0-1.42Q.12-.13 1 0Q.12.13 0 1.42Q-.12.13-1 0Q-.12-.13 0-1.42Z',tint);
    c.restore();
  }
  function ink(c){c.lineCap=c.lineJoin='round'}
  return {shape,oval,rect,wash,glow,star,shine,ink};
})();

const Fauna=(()=>{
  const {shape,oval,star,wash,ink}=Brush;
  const dark='#451f31',milk='#fff3ce';
  const hex=n=>'#'+n.toString(16).padStart(6,'0');
  const colors={
    0xff7616:['#ffb134','#ff761c','#c94018','#77232a'],
    0xdf4b20:['#ff9b46','#ed501d','#ae2925','#68172d'],
    0xfff8dd:['#ffffed','#fff5d7','#d7bfa9','#70515b'],
    0xe36e9e:['#ffbacc','#ea6796','#c73e72','#752346'],
    0x187d94:['#4ee0db','#238ea0','#235172','#142b50'],
    0x515083:['#898de9','#545293','#383065','#271645']
  };
  function eye(c,x,y,size,blink){
    c.save();c.translate(x,y);c.scale(size,size);
    if(blink)shape(c,'M-10 0Q0-9 10 0',null,dark,4);
    else{
      oval(c,0,0,11.2,14.4,'#fffaf1',dark,2);
      oval(c,1,-1.2,10.1,13,'#36182b');
      oval(c,2,5.8,7.7,5.9,'#98422a');
      oval(c,2,-2,8.1,10,'#27142b');
      oval(c,-2,-7,4.25,4.1,'#fffdf1');
      oval(c,6,3.8,1.8,1.9,'#fff9cb');
    }
    c.restore();
  }
  function face(c,p,blink,wind,speed){
    const [light,coat,shade,edge]=p;
    c.save();c.rotate(.05+wind);
    shape(c,'M9-38Q24-66 50-80Q58-84 58-73L53-13Z',coat,edge,3.8);
    shape(c,'M32-65Q46-82 56-79L56-50L47-55 45-50Z',dark);
    shape(c,'M24-41L48-63Q50-39 43-25Z','#ffae9c');
    c.restore();
    c.save();c.translate(-32,-28);c.rotate(-speed*.1+wind);
    shape(c,'M-19 16Q-40-26-25-54Q-22-59-15-54C6-42 25-21 25-7Z',coat,edge,3.8);
    shape(c,'M-30-24Q-29-59-21-55Q-14-53-1-39L-12-39-11-32-19-36Z',dark);
    shape(c,'M-16 4Q-26-20-20-39Q-1-25 10-4Z',milk);
    shape(c,'M-13-4L-18-31-1-8Z','#f69580');
    c.restore();
    shape(c,'M-52-13C-49-34-34-44-15-48L-19-55Q-4-57 5-50L2-59Q18-57 24-47C43-45 55-25 55-7L64 1 58 5 64 11Q47 39 9 40C-23 40-47 32-65 11L-55 9-66-2-55-1Z',wash(c,-51,38,light,coat,shade),edge,3.8);
    shape(c,'M-45-26Q-24-50-6-42L-1-45 12-38Q-17-42-45-26',light);
    shape(c,'M-62 0L-44 6-47 0Q-23-2-13 7Q4 15 15 8Q34-2 47 4L54 0 53 7 60 10C48 28 35 36 8 38C-20 38-44 31-61 12L-49 10Z',milk);
    shape(c,'M-37 24Q-7 47 36 30Q18 40-2 37Q-21 35-37 24','#f2c394');
    shape(c,'M-25-23Q-17-29-9-25M29-27Q35-29 41-24',null,edge,3);
    eye(c,-13,-6,1,blink);eye(c,36,-7,.89,blink);
    oval(c,-32,9,9,4,'#ffab7d');oval(c,46,7,6,3.6,'#ffad82');
    for(const [x,y] of [[-35,6],[-29,10],[-37,11],[43,8],[48,5]])oval(c,x,y,1.45,1.45,'#b95032');
    shape(c,'M7 17Q16 21 28 16Q21 33 13 27Z',dark,dark,1.7);
    shape(c,'M12 23Q18 20 22 24Q17 30 12 23','#ff7b83');
    shape(c,'M7 6Q16 2 26 6Q27 11 17 15Q6 12 7 6',dark,dark,1.6);
    oval(c,13,7,3,1.55,'#febd99');
    shape(c,'M16 14Q9 21 2 15M17 14Q25 20 31 14',null,dark,2);
  }
  function tail(c,p,angle){
    const [light,coat,shade,edge]=p;
    c.save();c.translate(-23,-4);c.rotate(angle);
    shape(c,'M16 10Q-42 51-93 18C-132-8-119-47-143-73Q-126-73-116-65L-124-80Q-46-83-38-27Q-33-6-17-9Z',wash(c,-63,32,light,coat,shade),edge,4);
    shape(c,'M-138-71L-111-61-120-78Q-74-79-57-55L-76-51-68-45-89-44-80-31-100-33-95-21Q-109-23-115-14Q-124-50-138-71',milk);
    shape(c,'M-111-13Q-96 14-69 17Q-42 21-13 8Q-71 56-111-13',shade);
    shape(c,'M-77-27Q-72-18-62-17M-94-11L-84-5',null,light,3);
    c.restore();
  }
  // Leg pairs reach forward, plant and sweep back under the body.
  function leg(c,p,x,a,raise,far,front){
    c.save();c.translate(x,3-raise);c.rotate(a);
    shape(c,front?'M-12 0Q-13 19-6 41L11 41 14 0':'M-14-5Q-22 10-9 26L-13 38 8 43 11 19 18 1',far?p[2]:p[1],p[3],3);
    shape(c,'M-10 28L0 32 9 27 10 39Q23 41 16 49Q2 54-11 49L-13 35Z',far?'#4d2431':'#662b2a',dark,2.8);
    if(!far)shape(c,'M1 49L0 45M9 49L8 46',null,'#aa5d3e',2);
    c.restore();
  }
  function fox(c,look,pose={}){
    const p=colors[look.coat]||colors[0xff7616],scarf=hex(look.scarf);
    const {time=0,feet=0,vx=0,vy=0,ground=0,face:dir=1,squash=0,glide=false}=pose;
    const air=ground<0,speed=Math.min(1,Math.abs(vx)/6.3),run=air?0:speed;
    const bob=Math.sin(2.7*time),cycle=feet*.78,stride=Math.sin(cycle),wind=Math.sin(time*5.2);
    const bounce=run*7*Math.abs(stride)+squash*-49;
    c.save();ink(c);c.scale(dir,1);c.translate(0,-54-bounce);
    tail(c,p,(air?(glide||pose.lifted?-.42:-.19-vy*.021):.3-run*.56)+wind*.09+run*.12*stride);
    function pair(far){
      const phase=far?-1:1;
      for(const k of [-1,1]){
        const swing=k*phase*stride,plant=Math.max(0,phase*k*Math.cos(cycle));
        const a=air?(pose.lifted?1.39:glide?1.21:.74)*-k+.19*phase:k*-.07+run*swing*1.02;
        const lift=air?9:run*plant*15-(1-plant)*bounce*.3;
        leg(c,p,k*29+(far?10:-5),a,lift,far,k>0);
      }
    }
    pair(true);
    shape(c,'M-49-1C-43-30-24-31 1-37L35-43C64-31 51 19 23 25C-2 29-55 32-49-1Z',p[1],p[3],3.6);
    shape(c,'M-36 18Q5 24 12-17L48-20Q51 6 28 22Q12 30-36 18',milk);
    pair(false);
    c.save();c.translate(2,-31);c.rotate(.15*wind+.55*(1-speed));
    shape(c,'M9-3C-30 5-39-26-73-12L-61-4-70 7C-39-5-15 32 14 9Z',scarf,'#203047',3.5);
    shape(c,'M0 7Q-29 10-49-6',null,'#ffffff6b',3.4);
    c.restore();
    c.save();c.translate(24+speed*5,-65+bob*2+squash*47);
    c.rotate(air?Math.max(-.22,Math.min(.21,-vy*.022)):run*.067+.027*bob);
    face(c,p,time%3.91>3.765,wind*.045,air?1:speed);
    c.restore();
    shape(c,'M-18-35Q18-19 55-32L54-16Q14-1-18-19Z',scarf,'#203047',3.5);
    shape(c,'M-11-29Q16-19 46-25',null,'#ffffff7d',3.4);
    oval(c,16,-17,11,11,'#f3a11b','#793718',2.2);star(c,16,-17,8,'#fffaaf');
    c.restore();
  }

  function owl(c,t,tone=0x8860bc,rest=false,charge=false){
    const color=hex(tone),edge='#321e52',gold='#ffc046';
    c.save();ink(c);
    const beat=Math.sin(t*10);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(55,2);
      c.rotate(rest?1.06:beat*.51+(charge?-.44:.07));
      shape(c,'M-12 5C25-30 44-7 83-46Q106-6 63 4Q90 20 46 31Q58 63 4 48Z',color,edge,4);
      shape(c,'M0 4Q62 0 81-38Q88-2 41 3L61 10Q50 25 22 23L40 33Q27 42 1 34','#41285a80');
      shape(c,'M28-7Q53-7 75-31',null,milk,4);
      c.restore();
      oval(c,30*d,72,17,10,gold,edge,3);
    }
    oval(c,0,15,67,61,color,edge,4);
    oval(c,0,38,42,32,'#e5bfed');
    shape(c,'M-70-13Q-71-45-81-69L-42-57Q-3-80 42-57L81-69Q70-45 70-16Q87 29 0 44Q-85 32-70-13Z',color,edge,4);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      oval(c,31,-5,31,32,milk,edge,3);
      shape(c,'M3-18Q40-20 72-53Q66-24 38-21L46-15Q25-11 3-18',charge?'#ff6846':gold,edge,3);
      eye(c,28,0,1.39,rest||t%4.5>4.35);
      oval(c,50,10,8,4,'#ffad94');
      c.restore();
    }
    shape(c,'M-11 3Q0-8 11 3L0 22Z',gold,edge,3);
    shape(c,'M-19-60L0-88 19-60 0-34Z',charge?'#ff575c':'#b1fbff',edge,4);
    shape(c,'M0-81L11-60 0-43Z',charge?'#ffeb62':'#7395fa');
    star(c,0,41,18,'#ffce41',edge);star(c,0,39,11,'#fff4a6');
    if(rest)for(let i=0;i<3;i++){
      const a=t*3+i*2.094;star(c,53*Math.cos(a),-105+Math.sin(a)*10,12,gold,edge);
    }
    c.restore();
  }
  function shade(c,t){
    c.save();ink(c);c.translate(0,-Math.abs(Math.sin(t*6))*8);
    const edge='#261839';
    shape(c,'M-44 10Q-38-8-49-42Q-24-41-15-32Q4-38 15-32Q27-41 49-42Q39-10 44 11Q54 44 17 38L4 43-14 37Q-58 44-44 10Z',wash(c,-38,40,'#895094','#372554',edge),edge,4);
    shape(c,'M-38-31L-34-17-26-25ZM38-31L34-17 26-25Z','#f38eb1');
    for(const d of [-1,1]){
      oval(c,16*d,1,11,14,'#ffc72c');oval(c,14*d,3,5,9,edge);
      oval(c,16*d,-4,3,3,'white');
    }
    shape(c,'M-9 22Q-4 17 0 21Q5 17 9 22',null,milk,3);
    c.restore();
  }
  function portrait(canvas,look,friend=false){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    c.clearRect(0,0,w,h);c.save();
    c.translate(w*.5,h*.5);
    if(friend&&look.pet){
      const scale=Math.min(w/305,h/190);
      c.scale(scale,scale);owl(c,0,look.pet);
    }else{
      const scale=Math.min(w/280,h/228);
      c.scale(scale,scale);c.translate(31,101);
      oval(c,-3,0,71,9,'#49253340');fox(c,look,{time:.75});
      if(look.pet){
        c.translate(-114,-180);c.scale(.31,.31);owl(c,.18,look.pet);
      }
    }
    c.restore();
  }
  return {fox,owl,shade,portrait};
})();
