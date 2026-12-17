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
  const skinTones = ['#ff5470','#849cff','#ff6357','#ffc031','#ffeb36','#ff6652','#ffbc88','#ff77bb','#ffd441','#d3f573','#8ada57'];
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
    path(c,'M0 0C9-40 47-34 75-22C63-16 53 21 0 0Z',gradient(c.createLinearGradient(30,-30,37,7),'#edff90','#9bea31','#24b745','#118644'),'#187142',3.2);
    path(c,'M3 0Q29-15 59-19',null,'#217941',3.2);
    path(c,'M12-11Q22-31 57-25Q31-24 12-11Z','#fffeb091');
    path(c,'M25-10l5-10m-4 10 14 4M44-16l6-6',null,'#1f90428f',1.9);
    c.restore();
  }
  function body(c,t) {
    const p=palette[t];
    c.lineCap=c.lineJoin='round';
    const skin=c.createRadialGradient(-36,-61,0,-7,-24,130);
    skin.addColorStop(0,p[0]); skin.addColorStop(.4,skinTones[t]);
    skin.addColorStop(.7,p[1]); skin.addColorStop(.91,p[2]); skin.addColorStop(1,p[3]);
    const contour = new Path2D(t===2
      ? 'M0-95C-65-102-114-62-92 11C-73 75-30 99 0 99C35 99 80 65 94 8C110-59 63-102 0-95Z'
      : t===5 || t===0 || t===6
      ? 'M0-85C-47-115-109-67-97 12C-90 69-47 109 0 94C41 110 88 71 97 12C111-67 57-114 0-85Z'
      : 'M-98 0a98 98 0 1 0 196 0a98 98 0 1 0-196 0');
    c.fillStyle=skin; c.fill(contour);
    c.save(); c.clip(contour);
    if (t===10 || t===9) {
      for (let i=-3;i<=3;i++) {
        c.save();
        if (i<0) c.scale(-1,1);
        const x=Math.abs(i);
        c.beginPath();
        for (let j=-12;j<=12;j++) {
          const y=j*8.5;
          const xx=x*(36-y*y*.0027)+Math.sin(j*1.5+x)*2.2;
          if (j===-12) c.moveTo(xx,y);
          else c.lineTo(xx,y);
        }
        c.strokeStyle=t===9?'#ffffc98c':'#03755091';
        c.lineWidth=t===9?5:14;
        c.stroke(); c.restore();
      }
      if (t===9) {
        for (let j=-85;j<98;j+=18) {
          path(c,'M-98 '+j+'q98 36 196 0',null,'#fff9b453',2);
        }
      }
    }
    if (t===8) {
      for (let row=-3;row<=3;row++) {
        for (let i=-3;i<=3;i++) {
          c.save(); c.translate(i*39+row%2*19.5,row*31);
          path(c,'M-20-4Q-19 8 0 16Q19 8 20-4Q7 0 0-14Q-8 1-20-4Z',
            gradient(c.createLinearGradient(0,-10,0,15),'#ffffa1bb','#ffbc1766','#d7670d99'));
          path(c,'M-7 5L0 1L7 5L0 9Z','#a5501580');
          c.restore();
        }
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
    if (t===6 || t===5) {
      path(c,'M-2-88Q25-66 6-23Q39-71 11-92Z',t===6?'#ef737899':'#b5263566');
      path(c,'M7-78Q16-60 11-45',null,'#fff8b484',3.4);
    }
    if (t===7) {
      for (let i=0;i<8;i++) {
        c.rotate(Math.PI/4);
        path(c,'M-21-101Q-18-83 4-64Q17-77 22-101Z',gradient(c.createLinearGradient(0,-92,0,-63),'#5fcf46','#dafe53','#ffce83'),'#d4327460',3);
        path(c,'M-9-93L1-72L-3-95Z','#ffffc898');
      }
    }
    // Curved edge, peach-coloured bounce light and a broad soft reflection.
    const shade=c.createRadialGradient(0,1,16,0,1,101);
    shade.addColorStop(0,'#fff0c61c'); shade.addColorStop(.68,'#ffccad00');
    shade.addColorStop(.9,'#60224324'); shade.addColorStop(1,'#731e462b');
    c.fillStyle=shade; c.fillRect(-101,-101,202,202);
    c.strokeStyle='#ffed9d68'; c.lineWidth=11; c.stroke(contour);
    c.strokeStyle='#fffff9a8'; c.lineWidth=4.2; c.stroke(contour);
    const glow=c.createRadialGradient(-46,-63,1,-46,-63,55);
    glow.addColorStop(0,'#fffdeb91'); glow.addColorStop(1,'#fffef000');
    oval(c,-46,-63,55,55,glow);
    path(c,'M-79 35C-59 91 33 102 74 45C50 103-58 115-79 35Z','#fffcc547');
    path(c,'M-59 59Q-36 84 3 83Q-30 93-59 59Z','#ffefb891');
    oval(c,34,77,11,3.1,'#ffebb567',-.42);
    c.restore();
    c.strokeStyle=p[3]; c.lineWidth=3.6; c.stroke(contour);
    path(c,'M-76-41C-73-61-40-83-23-72C-17-65-35-63-48-54Q-81-18-76-41Z','#fffef2ce');
    oval(c,-64,-54,9.7,4.3,'#fff',-.83);
    oval(c,-80,-26,5,6.6,'#fffcf6e3',.32);
    oval(c,63,-48,8,4,'#fff8bd97',.78);
    oval(c,73,-37,3,3,'#fffcd6ae');
    oval(c,0,-84,24,5,'#68241325');
  }

  function crown(c,t) {
    c.lineJoin=c.lineCap='round';
    if ([0,3,4,5,6].includes(t)) {
      const y=(t===3||t===4)?-91:-80;
      oval(c,0,y+1,16,6,'#9d421955');
      path(c,'M0 '+y+'q-4 -22 11 -41',null,'#783b27',10);
      path(c,'M-2 '+(y-4)+'q-3 -15 10 -34',null,'#d28336',3.5);
      leaf(c,5,y-17,.12,t===0?.94:.8);
      if (t===6 || t===4) leaf(c,1,y-15,3.85,.73);
      if (t===3) leaf(c,-2,y-8,3.52,.52);
    }
    if (t===9) {
      path(c,'M-4-92Q-11-108-22-112M-34-109Q-21-116-8-118',null,'#648038',8);
      leaf(c,-10,-104,.18,.68);
    }
    if (t===1) {
      oval(c,0,-80,31,13,'#404abe');
      path(c,'M-27-83L-32-102L-9-94L3-109L13-92L35-96L24-79L8-83L-4-74L-14-84Z','#4842a3','#373996',3);
      oval(c,-1,-88,12,5,'#2f256c');
    }
    if (t===2 || t===7 || t===8 || t===10) {
      if (t===10) {
        path(c,'M-3-87Q-9-103 3-125',null,'#19653a',9);
        path(c,'M-4-106C28-142 52-111 32-113S31-151 62-132',null,'#1b863a',5);
        leaf(c,-3,-99,3.91,.8);
        leaf(c,1,-101,.3,.55);
        return;
      }
      const tall=t===8?1.27:t===7?.89:.7;
      for (const i of [-2,2,-1,1,0]) leaf(c,0,-86,-1.2+i*(t===8?.53:.88),tall*(1-.11*Math.abs(i)));
    }
  }
  const ink='#391b32';
  function eye(c,t,pose,side) {
    const x=side*(t===0||t===1?36:38);
    c.save(); c.translate(x,0);
    const closed=pose==='happy'||(pose==='wink'&&side===-1);
    if (closed || pose==='blink' || pose==='squish') {
      if (pose==='squish') {
        c.scale(side,1);
        path(c,'M10-10L-9 1L10 11',null,ink,6.5);
      } else path(c,closed?'M-13 5Q0-15 13 4':'M-12 1Q0 10 12 1',null,ink,6.8);
    } else {
      if (pose==='worry' || pose==='fall' || t===5 || t===8 || t===2) {
        c.save(); c.scale(side,1);
        const d=pose==='worry'?'M-10-31Q-3-25 9-24':pose==='fall'?'M-10-27Q0-35 10-27':
          t===5?'M-9-25Q-1-29 9-24':'M-8-24Q1-30 9-24';
        path(c,d,null,'#562234da',4.6);
        c.restore();
      }
      const wide=pose==='shine'||pose==='fall'||t===1;
      c.scale(wide?1.13:1,wide?1.1:1);
      oval(c,0,1,15.8,18.7,'#fff4df');
      oval(c,0,-.5,15.1,18.4,ink);
      const iris=gradient(c.createLinearGradient(0,-6,0,17),ink,t===1?'#523da3':'#81344b',t===1?'#5ac5ff':'#ffab53');
      oval(c,0,1,12.3,15,iris);
      oval(c,0,-3,10.9,13.2,'#271226');
      if (t===2 || t===6 || t===7) {
        c.save(); c.scale(side,1);
        path(c,'M10-10Q16-10 18-15',null,ink,3.4);
        c.restore();
      }
      if (pose==='shine') {
        star(c,0,-1,11,'#fff7a2');
        star(c,-1,-2,7,'#fff');
      } else {
        oval(c,-5.2,-8.3,5.4,5.3,'white');
        oval(c,5.1,3.2,2.9,3,'#fffce7');
        oval(c,-3,10.9,3.9,1.9,'#ffefdcaf',.25);
      }
    }
    c.restore();
  }

  function face(c,t,pose) {
    c.lineJoin=c.lineCap='round';
    for (const side of [-1,1]) {
      const x=side*55;
      const blush=[0,2,5,7].includes(t)?'#ffb397':'#ff6581';
      const g=c.createRadialGradient(x,20,0,x,20,22);
      g.addColorStop(0,blush); g.addColorStop(.53,blush+'dc'); g.addColorStop(1,blush+'00');
      oval(c,x,20,22,16,g);
      oval(c,x,21,15,8,blush+'ba');
      if ([2,4,6,9].includes(t)) {
        for (let i=-1;i<2;i++) {
          c.beginPath(); c.moveTo(x+i*6+1,18); c.lineTo(x+i*6-1,23);
          c.strokeStyle='#fff4dcbf'; c.lineWidth=2.5; c.stroke();
        }
      } else {
        oval(c,x-4,19,4,2.4,'#ffefdae6');
        oval(c,x+4,22,2,1.6,'#ffefdab0');
      }
      eye(c,t,pose,side);
    }
    if (pose==='fall'||pose==='worry') {
      const s=pose==='fall'?1:.63;
      oval(c,0,23,10*s,13*s,ink);
      oval(c,0,23+7*s,6*s,3.5*s,'#ff8f98');
    } else if (pose==='squish') {
      path(c,'M-10 21Q-5 15 0 20Q5 25 10 19',null,ink,4.6);
    } else if (['happy','wink','shine'].includes(pose)||[3,6,8,10].includes(t)) {
      const small=pose==='' && t!==10;
      c.save(); c.translate(0,13); c.scale(small?.85:1,small?.8:1);
      path(c,'M-20 0Q0 5 20 0C19 37-18 37-20 0Z',ink,ink,4);
      path(c,'M-14 18Q-3 9 14 17Q1 33-14 18Z','#ff8691');
      path(c,'M-12 2Q0 5 12 2Q10 10-2 8Q-11 8-12 2Z','#fff8e9');
      c.restore();
    } else if (t===1 || t===5 || t===7) {
      path(c,'M-17 16Q-11 31 0 18Q11 31 17 16',null,ink,5.4);
    } else {
      path(c,'M-15 15Q-2 35 15 14',null,ink,5.7);
      if (t===4) path(c,'M3 24Q8 39 15 21Z','#ff8195',ink,2.6);
    }
  }

  // Separate transparent layers keep eyes and stems moving without re-painting
  // gradients, peel patterns or outlines every frame. Large art is for posters.
  const layers=[
    {x:-104,y:-104,w:208,h:208,paint:body},
    {x:-90,y:-191,w:180,h:125,paint:crown},
    {x:-81,y:-42,w:162,h:95,paint:face}
  ];
  function sprite(t,large,part,pose='') {
    const key=(t+(large?20:0))*10+part+pose;
    if (!cache.has(key)) {
      const canvas=document.createElement('canvas');
      const {x,y,w,h,paint}=layers[part];
      const scale=large?2.7:Math.max(.76,Math.min(part===2?1.65:2.35,Orchard.radii[t]*.026));
      canvas.width=Math.ceil(w*scale); canvas.height=Math.ceil(h*scale);
      const c=canvas.getContext('2d');
      c.scale(canvas.width/w,canvas.height/h); c.translate(-x,-y);
      paint(c,t,pose);
      cache.set(key,canvas);
    }
    return cache.get(key);
  }

  // The local vertical follows the collision normal during deformation.
  function draw(c,t,x,y,r,angle=0,pose='',look=0,squeeze=0,large=false,normal=0,leafTilt=0,lookY=0) {
    c.save(); c.translate(x,y);
    if (squeeze) {
      if (normal) c.rotate(normal);
      c.scale(1+squeeze,1/(1+squeeze));
      c.rotate(angle-normal);
    } else if (angle) c.rotate(angle);
    c.scale(r/100,r/100);
    c.drawImage(sprite(t,large,0),-104,-104,208,208);
    c.save();
    if (leafTilt) { c.translate(0,-83); c.rotate(leafTilt); c.translate(0,83); }
    c.drawImage(sprite(t,large,1),-90,-191,180,125);
    c.restore();
    const faceY=(t===2?-6:4)+lookY*7;
    c.drawImage(sprite(t,large,2,pose),-81+look*9,-42+faceY,162,95);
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
