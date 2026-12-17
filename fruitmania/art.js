'use strict';
// Painted once at sprite resolution. The face, tilt and squash are animated separately.
const FruitArt = (() => {
  const palette = [
    ['#ffa8ba','#ff3656','#c60845','#9b1440'],
    ['#b5ddff','#698bfc','#5144c7','#372b92'],
    ['#ffb1a0','#ff585b','#e51e48','#ab2246'],
    ['#ffe687','#ffac1a','#fb6202','#d9560f'],
    ['#fffcca','#ffeb32','#ffae10','#db8b08'],
    ['#ffb889','#ff5244','#d81727','#aa2130'],
    ['#fff7c3','#ffbd86','#ff7687','#dc5461'],
    ['#ffb6d4','#fc61ac','#dc2a7c','#a72064'],
    ['#fff897','#ffd14a','#fa8611','#d5700f'],
    ['#f7ffa4','#c1ea52','#69b74b','#448e40'],
    ['#d6ff83','#6bdb58','#16985e','#116750']
  ];
  const cache = new Map();
  function oval(c,x,y,w,h,fill,angle=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,angle,0,Math.PI*2);
    c.fillStyle=fill;
    c.fill();
  }
  function path(c,d,fill,stroke,width=3) {
    const shape=new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(shape); }
  }
  function gradient(g,...colors) {
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function leaf(c,x,y,angle,size=1) {
    c.save();
    c.translate(x,y); c.rotate(angle); c.scale(size,size);
    path(c,'M0 0Q12-40 75-22Q55 23 0 0Z',gradient(c.createLinearGradient(32,-26,36,8),'#d6ff53','#71d52a','#18a34a'),'#268139',3.4);
    path(c,'M3 0Q24-14 55-17',null,'#278a3e',3);
    c.restore();
  }
  function body(c,t) {
    const p=palette[t];
    c.lineCap=c.lineJoin='round';
    const skin=gradient(c.createRadialGradient(-37,-58,3,-10,-23,124),p[0],p[1],p[1],p[2]);
    const contour = new Path2D(t===2
      ? 'M0-95C-65-102-114-62-92 11C-73 75-30 99 0 99C35 99 80 65 94 8C110-59 63-102 0-95Z'
      : t===5 || t===0 || t===6
      ? 'M0-85C-47-115-109-67-97 12C-90 69-47 109 0 94C41 110 88 71 97 12C111-67 57-114 0-85Z'
      : 'M-98 0a98 98 0 1 0 196 0a98 98 0 1 0-196 0');
    c.fillStyle=skin; c.fill(contour);
    c.save(); c.clip(contour);
    if (t===10 || t===9) {
      for (let i=-3;i<=3;i++) {
        c.save(); c.translate(0,-2); c.scale(i<0?-1:1,1);
        const x=Math.abs(i);
        c.beginPath(); c.moveTo(x*10,-103);
        c.bezierCurveTo(x*46,-65,x*45,62,x*11,105);
        c.strokeStyle=t===9?'#fff9ae7a':'#0b825e83'; c.lineWidth=t===9?6:16; c.stroke();
        c.restore();
      }
    }
    if (t===8) {
      for (let x=-220;x<220;x+=46) {
        for (const a of [-1,1]) path(c,'M'+x+' -100l'+(a*178)+' 200',null,'#ee750b77',5);
      }
    }
    if (t===2 || t===3 || t===4 || t===5 || t===9) {
      for (let row=-3;row<=3;row++) {
        for (let col=-3;col<=3;col++) {
          const x=col*31+(row%2)*15, y=27*row;
          if (x*x+y*y>86*86 || (Math.abs(x)<63&&y>-29&&y<60)) continue;
          if (t===2) {
            oval(c,x,y+2,4.3,6.5,'#cf2f37',x*.006);
            oval(c,x,y,3.8,5.6,'#fff397',x*.006);
          } else {
            oval(c,x,y,2+Math.cos(y+x),2.4,'#fff6be99');
            oval(c,x-7,y+6,1.65,1.65,'#97410b33');
          }
        }
      }
    }
    if (t===6) path(c,'M-1-88Q28-69 12-29Q36-69 11-92Z','#ec776f97');
    if (t===7) {
      for (let i=0;i<8;i++) {
        c.rotate(Math.PI/4);
        path(c,'M-16-98Q0-41 18-98Z',gradient(c.createLinearGradient(0,-92,0,-73),'#99e537','#fff47e'));
      }
    }
    c.strokeStyle='#fff9b63d'; c.lineWidth=12; c.stroke(contour);
    c.restore();
    c.strokeStyle=p[3]; c.lineWidth=4; c.stroke(contour);
    // A crescent of reflected light and a glossy, curved highlight.
    path(c,'M-69 48Q-43 89 7 85Q-40 96-69 48Z','#fff5ac71');
    oval(c,-53,-57,21,10,'#fffef5ba',-.68);
    oval(c,-73,-35,5,6,'#fffdf2cf');
    oval(c,61,-43,5,5,'#fff9c886');
    if ([0,3,4,5,6].includes(t)) {
      const y=(t===3||t===4)?-91:-80;
      oval(c,0,y+1,16,6,'#9d421955');
      path(c,'M0 '+y+'q-4 -22 11 -41',null,'#783b27',10);
      path(c,'M-2 '+(y-4)+'q-3 -15 10 -34',null,'#d28336',3.5);
      leaf(c,5,y-17,.12,t===0?.94:.8);
      if (t===6 || t===4) leaf(c,1,y-15,3.85,.73);
    }
    if (t===1) {
      oval(c,0,-80,31,13,'#404abe');
      path(c,'M-27-83L-32-102L-9-94L3-109L13-92L35-96L24-79L8-83L-4-74L-14-84Z','#4842a3','#373996',3);
      oval(c,-1,-88,12,5,'#2f256c');
    }
    if (t===2 || t===7 || t===8 || t===10) {
      const tall=t===8?1.27:t===7?.89:.7;
      for (const i of [-2,2,-1,1,0]) leaf(c,0,-86,-1.2+i*(t===8?.53:.88),tall*(1-.11*Math.abs(i)));
    }
  }
  function sprite(t,large) {
    const key=t+(large?20:0);
    if (!cache.has(key)) {
      const canvas=document.createElement('canvas');
      const scale=large?3:Math.max(.8,Orchard.radii[t]*.025);
      canvas.width=Math.ceil(224*scale);
      canvas.height=Math.ceil(305*scale);
      const c=canvas.getContext('2d');
      c.scale(scale,scale); c.translate(112,190);
      body(c,t);
      cache.set(key,canvas);
    }
    return cache.get(key);
  }

  // Angles are in radians. Expression includes a little glance towards the next drop.
  function draw(c,t,x,y,r,angle=0,face='',look=0,squeeze=0,large=false) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.scale(r/100*(1+squeeze),r/100*(1-squeeze));
    c.drawImage(sprite(t,large),-112,-190,224,305);
    const ink='#402031';
    c.translate(look*6, t===2 ? -4 : 5);
    c.lineCap=c.lineJoin='round';
    const cheek=t===0||t===2||t===5||t===7?'#ffb3ab':'#ff8381';
    for (const side of [-1,1]) {
      const x=side*36;
      oval(c,side*53,22,16,9,cheek,side*.12);
      if (r>=30) oval(c,side*53-4,20,4.2,2.6,'#fff6dc94');
      if (face==='happy'||face==='blink'||(face==='wink'&&side===-1)) {
        c.beginPath(); c.moveTo(x-11,6);
        c.quadraticCurveTo(x,face==='blink'?14:-13,x+11,6);
        c.lineWidth=7; c.strokeStyle=ink; c.stroke();
      } else {
        const w=t===1||t===0?14:12.8;
        oval(c,x,2,w,17,ink);
        oval(c,x+1,10,w*.66,5,'#803e49');
        oval(c,x-4+look*3,-5,5,5,'white');
        if (r>=21) oval(c,x+4,6,2.7,2.7,'#fff4ce');
      }
    }
    if (face==='fall'||face==='worry') {
      oval(c,0,23,face==='worry'?6:9,face==='worry'?6:12,ink);
      if (face==='worry') path(c,'M-46-23l16-6M46-23l-16-6',null,ink,5);
    } else if (face==='happy'||face==='wink'||[3,6,8,10].includes(t)) {
      path(c,'M-18 14Q0 20 18 14Q16 39 0 39Q-16 39-18 14Z',ink,ink,4);
      path(c,'M-11 32Q0 22 11 32Q2 44-11 32Z','#ff8a8c');
    } else if (t===1 || t===5) {
      path(c,'M-17 17Q-11 31 0 19Q11 31 17 17',null,ink,5.6);
    } else path(c,'M-14 16Q0 35 14 16',null,ink,6.2);
    c.restore();
  }

  function star(c,x,y,r,fill) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    path(c,'M0-13Q2-2 10 0Q2 2 0 13Q-2 2-10 0Q-2-2 0-13Z',fill);
    c.restore();
  }

  function title(c,x,y,w) {
    c.save(); c.translate(x,y); c.scale(w/600,w/600); c.rotate(-.055);
    c.lineJoin='round'; c.textAlign='center'; c.textBaseline='alphabetic';
    c.font='900 120px Rubik, sans-serif';
    leaf(c,117,-106,-.64,1.02); leaf(c,114,-111,-1.74,.82);
    for (const [text,dy,width,colors] of [
      ['ФРУКТО',-7,535,['#fffed6','#ffe738','#ffad10']],
      ['МАНІЯ',94,465,['#ffce8a','#ff7950','#fd394f']]
    ]) {
      c.save(); c.translate(0,dy); c.scale(width/c.measureText(text).width,1.17);
      for (const [stroke,size,offset] of [['#fffdea',36,9],['#fffdea',36,0],['#74303b',25,9],['#74303b',25,0],['#fff0a7',6,0]]) {
        c.lineWidth=size; c.strokeStyle=stroke; c.strokeText(text,0,offset);
      }
      c.fillStyle=gradient(c.createLinearGradient(0,-86,0,2),...colors);
      c.fillText(text,0,0);
      c.restore();
    }
    star(c,-260,67,21,'#fffbe0'); star(c,263,48,15,'white');
    c.restore();
  }
  return {draw,title,star,oval,palette};
})();
