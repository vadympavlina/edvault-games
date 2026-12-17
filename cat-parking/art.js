'use strict';
// Geometry uses 100 units per parking space. Cars are drawn facing east.
// The driver's head stays upright independently of the car's direction.
const Garage=(()=>{
  const paint=[
    ['#ffabad','#ff5358','#db263e','#9e253b'],
    ['#8cf4ff','#30c9f6','#2086e5','#1655ae'],
    ['#fff894','#ffcf3d','#fa931c','#b9521a'],
    ['#a6ffec','#36deaa','#03a981','#137268'],
    ['#efc9ff','#bb8aff','#8455e6','#523a9f'],
    ['#ffbfdf','#ff79bf','#f73391','#b6206a'],
    ['#e9ff96','#a5e342','#61b82b','#387b38'],
    ['#ffdf97','#ff9951','#ff6333','#b5312a']
  ];
  const fur=[
    ['#ffda84','#ff9d32','#cf5c18','#fff5dc'],
    ['#fffdfa','#ffeed9','#cf9f82','#fffdfa'],
    ['#b4c7de','#7586a4','#435170','#fbf1e5'],
    ['#fffad2','#f1cf94','#a47758','#ffffe5'],
    ['#89879b','#50475f','#272238','#f9ede6'],
    ['#ffe8af','#fff8eb','#e38834','#fff6e5']
  ];
  const ink='#162b50';
  const cache=new Map();
  function grad(c,x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function shape(c,d,fill,stroke,w=2){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function box(c,x,y,w,h,r,fill,stroke,line=2){
    const p=new Path2D();
    const a=Math.min(r,h/2,w/2);
    p.moveTo(x+a,y);p.arcTo(x+w,y,x+w,y+h,a);p.arcTo(x+w,y+h,x,y+h,a);
    p.arcTo(x,y+h,x,y,a);p.arcTo(x,y,x+w,y,a);p.closePath();
    shape(c,p,fill,stroke,line);
  }
  function oval(c,x,y,w,h,fill,stroke,line=2){
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);shape(c,p,fill,stroke,line)
  }
  const spark=new Path2D('M0-1.24Q.16-.14 1 0Q.14.13 0 1.24Q-.17.15-1 0Q-.14-.17 0-1.24Z');
  function star(c,x,y,size,color='#fff7b2'){
    c.save();c.translate(x,y);c.scale(size,size);shape(c,spark,color);c.restore()
  }
  function paw(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    shape(c,'M0-1C-4-1-11 7-6 9Q-3 10 0 8Q5 11 8 8C11 5 4-1 0-1Z',color);
    for(const k of [-1,1]){
      oval(c,k*8,-2,2.6,3.6,color); oval(c,k*3,-7,2.6,3.8,color);
    }
    c.restore()
  }
  function cat(c,t,mood){
    const p=fur[t], line='#4b2b36';
    c.lineJoin=c.lineCap='round';
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      shape(c,'M9-23Q24-44 32-38Q39-31 35-6Z',grad(c,26,-38,31,-14,p[0],p[1]),line,2.8);
      shape(c,'M17-23Q25-34 30-33Q34-33 32-12Z','#ff9897');
      c.restore();
    }
    const head='M0-28C-25-29-38-14-38 6C-43 41 43 41 38 6C38-14 25-29 0-28Z';
    shape(c,head,grad(c,0,-29,0,28,p[0],p[1],p[1]),line,2.6);
    if(t===5)shape(c,'M-34-11Q-19-30-6-25Q-7-3-34-11M7-26Q22-25 33-9Q12-4 7-26','#464155');
    else if(t===3)shape(c,'M0-22C-22-22-30-11-28 6Q0 15 28 6C30-11 22-22 0-22Z','#94604e');
    else if(t!==1){
      for(const i of [-1,0,1]) {
        c.save();c.translate(i*10,-26+Math.abs(i)*2);c.rotate(-i*.24);
        shape(c,'M-3 0Q-3 9 0 11Q4 8 3 0Z',p[2]);c.restore();
      }
    }
    shape(c,'M-34 14Q-29 0-14 6Q0-2 14 6Q32 0 34 14C25 34-25 34-34 14Z',p[3]);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      oval(c,23,11,7,4,'#ff9b9b');
      if(mood==='happy'||mood==='blink'||mood==='bump'){
        shape(c,mood==='bump'?'M19-4 9 1 19 5':mood==='happy'?'M8 2Q14-9 20 1':'M8 1Q14 7 21 0',null,line,3.5);
      }else{
        oval(c,15,-1,8.1,9.4,'#fff8ec');
        oval(c,14,-1,7.1,9,grad(c,15,-5,15,9,'#291c30','#341e26','#98512b'));
        oval(c,14-side*2.3,-4,2.9,3,'white');oval(c,14+side*2,1,1.35,1.4,'#fffbd9');
      }
      shape(c,'M31 6 41 4M30 12l10 3',null,line,1.6);
      oval(c,19,28,8,5.8,p[3],line,1.7);
      c.restore();
    }
    if(mood==='happy'){
      shape(c,'M-8 10Q0 6 8 10Q6 22 0 22Q-6 22-8 10Z','#652232',line,1.5);
      oval(c,0,17,4.5,3.4,'#fb767a');
    }else if(mood==='bump')oval(c,0,14,3.6,4,line);
    else shape(c,'M-8 10Q-6 16 0 10Q6 16 8 10',null,line,2);
    shape(c,'M-4 6Q0 3 4 6L0 10Z','#ce696d',line,1.6);
  }
  function body(c,len,theme){
    const w=len*100-14,h=w/2,p=paint[theme],x=h-49;
    c.lineJoin=c.lineCap='round';
    for(const v of [-1,1]){
      for(const u of [-1,1]){
        const X=u*(h-35)-17,Y=v*38-7;
        box(c,X,Y,34,14,5,'#1a2539',ink,2.5);
        box(c,X+4,Y+3,26,7,3,'#43506a');
      }
    }
    box(c,-h,-40,w,80,26,grad(c,0,-41,0,40,p[0],p[1],p[2],p[3]),ink,3.5);
    box(c,-h+3,-37,w-6,72,23,grad(c,0,-37,0,35,p[0],p[1],p[1],p[2]),'#ffffff55',2);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      box(c,h-18,-28,13,16,6,'#fff29f',p[3],2);
      box(c,h-16,-24,7,10,3,'#fffff6');
      box(c,-h+4,-27,8,15,4,'#ff314e','#90203f',1.8);
      box(c,-h+6,-24,3,7,1.4,'#ffd4a0');
      box(c,x-37,-45,15,10,4,p[2],ink,2);
      box(c,x-35,-44,11,5,2,p[0]);
      box(c,-h+27,-37,w-53,3,1.4,'#ffffff85');
      c.restore();
    }
    box(c,h-9,-11,6,22,3,'#173752');
    box(c,-h+4,-10,7,20,3,'#ecf8ff');
    box(c,x-109,-34,95,68,23,grad(c,0,-34,0,33,'#346186','#11223e','#365b82'),p[3],3);
    box(c,x-51,-31,33,62,12,grad(c,x-51,0,x-17,0,'#2a4b75','#9aeafe','#3077ad'));
    shape(c,'M'+(x-40)+'-25l16 12v9l-16-14Z','#e9ffffa6');
    if(len===3){
      box(c,-h+14,-32,90,64,14,p[3],p[0],2);
      box(c,-h+17,-30,84,58,12,grad(c,0,-28,0,27,p[0],p[1]));
      box(c,-h+51,-30,12,58,2,'#fff7d8b3');box(c,-h+17,-6,84,12,2,'#fff7d8b3');
      oval(c,-h+57,0,20,20,p[2],p[3],2);
      paw(c,-h+57,0,12,'#fff6d2');
    }
    c.save();c.translate(x+4,0);
    const d='M-21-8H0V-21L24 0 0 21V8H-21Z';
    c.translate(0,2.6);shape(c,d,'#1b324b8c',p[3],6);
    c.translate(0,-3);shape(c,d,'#fffdf0',ink,4.1);
    c.restore();
  }
  function cached(name,w,h,fn){
    if(!cache.has(name)){
      const el=document.createElement('canvas');
      el.width=w*2;el.height=h*2;
      const g=el.getContext('2d');g.scale(2,2);g.translate(w/2,h/2);fn(g);
      cache.set(name,el);
    }
    return cache.get(name);
  }
  function badge(c,type,x,y){
    c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
    oval(c,0,1,20,20,ink);
    oval(c,0,-1,18,18,type==='key'?'#ffb726':'#e34c63','#fff7cd',2.6);
    if(type==='key'){
      oval(c,-5,-6,6,6,null,'#fffbe3',4.6);
      shape(c,'M0-1 10 9m-6-6 4-4m-1 7 4-4',null,'#fffbe3',4.4);
    }else{
      shape(c,'M-6-3V-8a6 6 0 1 1 12 0v5',null,'#fff',3);
      box(c,-10,-4,20,15,3,'#fff4d6');oval(c,0,2,2.6,3,'#733342');
    }
    c.restore();
  }
  function drawCar(c,car,x,y,angle,skin,kind,mood='',tag='',nod=0,size=1){
    const w=car.len*100;
    const base=cached('v'+car.len+'-'+skin,w,100,g=>body(g,car.len,skin));
    const face=cached('c'+kind+mood,88,88,g=>cat(g,kind,mood));
    c.save();c.translate(x,y);c.scale(size,size);
    c.save();c.translate(0,6);c.rotate(angle);
    box(c,-w/2+5,-40,w-10,84,25,'#15244077');c.restore();
    c.save();c.rotate(angle);c.drawImage(base,-w/2,-50,w,100);c.restore();
    const offset=w/2-122;
    c.save();c.translate(Math.cos(angle)*offset,Math.sin(angle)*offset-4+nod);
    c.rotate(Math.cos(angle)*.073);
    c.drawImage(face,-44,-44,88,88);c.restore();
    if(tag)badge(c,tag,-Math.cos(angle)*(w/2-19),-Math.sin(angle)*(w/2-19));
    c.restore();
  }

  const streets=[['#7e96b3','#627b9a'],['#759baf','#537885'],['#838ab5','#696d9c'],['#819dad','#597b94'],['#8583a6','#596789']];
  function lot(c,level,district){
    const w=level.size*100, p=streets[district];
    c.lineJoin=c.lineCap='round';
    box(c,-28,-16,w+56,w+55,49,'#203d6085');
    box(c,-26,-19,w+52,w+54,47,'#697387','#18304d',4);
    box(c,-26,-26,w+52,w+51,47,'#f4e8ce',ink,4);
    box(c,-21,-22,w+42,w+40,42,'#fff9e9');
    for(let side=0;side<4;side++){
      c.save(); c.translate(w/2,w/2);c.rotate(side*Math.PI/2);c.translate(-w/2,-w/2);
      for(let k=0;k<level.size;k++){
        const x=k*100;
        box(c,x+18,-24,57,19,3,'#ffbc38');
        box(c,x+19,-24,54,4,2,'#ffdc6b');
        shape(c,'M'+(x+78)+'-24v18',null,'#b195733e',2);
      }
      oval(c,-5,-6,6,6,'#e0cba8');oval(c,-5,-7,3,3,'#9e9584');
      c.restore();
    }
    box(c,-7,-7,w+14,w+14,24,grad(c,0,-5,w*.3,w,p[0],p[1]),'#3a5675',3);
    shape(c,'M-3 15Q-3-3 15-3H'+(w-8),null,'#34436246',5);
    for(let i=1;i<level.size;i++) {
      c.setLineDash([13,12]); c.lineDashOffset=-6;
      shape(c,'M'+i*100+' 4V'+(w-4)+'M4 '+i*100+'H'+(w-4),null,'#e0f5ff67',3.5);
    }
    c.setLineDash([]);
    for(let i=1;i<level.size;i++) for(let j=1;j<level.size;j++){
      const x=i*100,y=j*100;
      shape(c,'M'+(x-10)+' '+y+'h20M'+x+' '+(y-10)+'v20',null,'#f8ffff8a',3.5);
    }
    for(const [k,d] of level.turns){
      c.save();c.translate((k%10+.5)*100,(Math.floor(k/10)+.5)*100);
      oval(c,0,3,39,39,'#254a72');
      oval(c,0,0,38,38,'#07b1ad','#a2fff2',4);
      c.rotate(d*Math.PI/2);
      shape(c,'M-24-7H-3V-21L22 0-3 21V7H-24Z','#ffffed',ink,3);
      c.restore();
    }
  }
  function title(c,x,y,w) {
    c.save();c.translate(x,y);c.scale(w/680,w/680);
    c.lineJoin='round'; c.textAlign='center';c.textBaseline='alphabetic';
    function line(text,baseline,width,size,tones){
      c.font='900 '+size+'px Rubik,sans-serif';
      c.save();c.translate(340,baseline);c.scale(width/c.measureText(text).width,1);
      for(const [color,t,dy] of [['#fff9ed',29,9],['#fff9ed',29,-1],['#142849',21,9],['#28487a',20,3],['#1c3054',17,-1],['#fff8d6',4,0]]){
        c.lineWidth=t;c.strokeStyle=color;c.strokeText(text,0,dy);
      }
      c.fillStyle=grad(c,0,-size*.72,0,2,...tones);c.fillText(text,0,0);c.restore();
    }
    line('КОТЯЧА',111,512,128,['#ffffdd','#ffed6a','#ffbc2e','#ff9234']);
    line('ПАРКОВКА',209,629,119,['#ffffff','#f5fdff','#c6faff','#53d9ff']);
    for(const side of [-1,1]){
      c.save();c.translate(340,0);c.scale(side,1);
      shape(c,'M278 90H318L283 101ZM277 66H330L280 77Z','#fff8d4',ink,3);
      star(c,287,37,15,'#ffad38');star(c,287,37,10,'#fffac4');c.restore()
    }
    c.restore()
  }
  return {paint,fur,box,shape,oval,grad,star,paw,drawCar,cat,title,lot};
})();
