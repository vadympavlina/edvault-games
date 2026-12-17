'use strict';
const Glass=(()=>{
  const colors=[
    ['#ff98d4','#ff2983','#d60760','#860e56'],
    ['#a2ffff','#0ce9fe','#0591f7','#0755b8'],
    ['#fffda0','#ffda27','#ff8c00','#ae4208'],
    ['#baffac','#5af379','#06bd7c','#087865'],
    ['#eeacff','#bb52ff','#8427e1','#5f1aac'],
    ['#ffbb85','#ff7835','#f03f19','#be182c'],
    ['#b6beff','#657afe','#2845e6','#182294'],
    ['#f2ffba','#c5f82a','#7abd00','#4b7900']
  ];
  const names=['рожеве','блакитне','жовте','зелене','фіолетове','помаранчеве','синє','салатове'];
  const shapes=['серце','крапля','зірка','листок','ромб','місяць','хрестик','трикутник'];
  const marks=[
    'M0 10C-24-5-7-15 0-6C7-15 24-5 0 10',
    'M0-12C-30 19 30 19 0-12',
    'M0-12 4-4 12-3 6 3 8 11 0 7-8 11-6 3-12-3-4-4Z',
    'M-7 7Q-14-8 11-11Q10 12-5 9L4-4Z',
    'M0-12 10 0 0 12-10 0Z',
    'M6-10A11 11 0 1 0 11 6Q-8 9 6-10Z',
    'M-4-11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z',
    'M0-12 12 9H-12Z'
  ].map(d=>new Path2D(d));
  const height=246, radius=43, measure=53;
  const tube=new Path2D('M-49 0L-49 212C-49 276 49 276 49 212L49 0Z');
  const inner=new Path2D('M-43 0L-43 206C-43 259 43 259 43 206L43 0Z');
  const gleam=new Path2D('M0-1.3Q.13-.14 1 0Q.13.14 0 1.3Q-.13.14-1 0Q-.13-.14 0-1.3Z');
  const palette=(ctx,x,y,X,Y,...stops)=>{
    const g=ctx.createLinearGradient(x,y,X,Y);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  };
  function path(c,d,fill,stroke,w=2) {
    const obj=typeof d==='string'?new Path2D(d):d;
    if (fill) {c.fillStyle=fill;c.fill(obj)}
    if (stroke) {c.strokeStyle=stroke;c.lineWidth=w;c.stroke(obj)}
  }
  function oval(c,x,y,rx,ry,fill,stroke,w=2) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function shine(c,x,y,r,color='#fff9d4') {
    c.save(); c.translate(x,y); c.scale(r,r); path(c,gleam,color); c.restore();
  }
  function gold(c,w) {return palette(c,-w,0,w,0,'#874039','#ffab3b','#fffbc0','#ffcb54','#ab4824','#ffe183','#8c4226')}
  function jewel(c,x,y,s) {
    c.save(); c.translate(x,y); c.scale(s,s);
    path(c,'M0-12 11 0 0 12-11 0Z',palette(c,0,-11,0,11,'#ffe198','#b1552f','#ffbb4f'),'#633258',1.5);
    path(c,'M0-8 6.6 0 0 8-6.6 0Z',palette(c,0,-8,0,7,'#ecffff','#79c4ff','#9953f1','#5c2d95'),'#763d54',1.4);
    path(c,'M-5 0 0-6 1 0Z','#f1ffff');
    c.restore();
  }

  // Invert the submerged area of a rotated rectangle. The height along the
  // screen vertical is a sum of two uniform intervals, with triangular ends.
  function surface(units,angle) {
    const v=height*Math.cos(angle), w=2*radius*Math.abs(Math.sin(angle));
    const s=Math.min(v,w), l=Math.max(v,w);
    const f=units*measure/height;
    const depth=z=>z*l<s/2 ? Math.sqrt(2*z*s*l) : z*l+s/2;
    return f<=.5 ? v+w/2-depth(f) : depth(1-f)-w/2;
  }
  function tilt(units) {
    const h=measure*units;
    return h>height/2?Math.atan((height-h)/radius):Math.atan2(height*height,4*radius*h);
  }

  function liquid(c,str,units,angle,symbols,ripple) {
    c.save(); c.clip(inner); c.rotate(-angle);
    let end=units;
    const upright=Math.abs(angle)<.001;
    const left=upright?-radius:-290, w=upright?2*radius:580;
    while (end>.001) {
      let i=Math.ceil(end)-1;
      const k=str[i], p=colors[k];
      while(i && str[i-1]===k) i--;
      const y=surface(end,angle);
      const bottom=surface(i,angle);
      c.fillStyle=palette(c,0,y,0,Math.max(y+.8,bottom),p[1],p[1],p[2]);
      c.fillRect(left,y,w,320);
      if (upright) {
        const ry=end===units?7.7:5.6;
        oval(c,0,y,radius,ry+ripple,palette(c,0,y-ry,0,y+ry,p[2],p[0],p[1]));
        path(c,'M-43 '+y+'q43 14 86 0',null,p[0]+'bc',1.5);
        oval(c,-16,y-1,13,1.6,'#ffffffa8');
        oval(c,12,y+1,4,1.25,'#ffffffbd');
        if (symbols) {
          for(let j=i;j<Math.floor(end+.01);j++) {
            c.save(); c.translate(0,height-(j+.47)*measure);
            path(c,marks[k],'#fffde9ed','#21093f9c',2);
            c.restore();
          }
        }
      } else {
        c.fillStyle=p[0];
        c.fillRect(left,y,w,Math.min(3,bottom-y));
      }
      end=i;
    }
    c.restore();
  }
  function back(c) {
    c.save(); c.lineJoin=c.lineCap='round';
    path(c,tube,palette(c,0,0,0,258,'#a5c3ff3a','#838df137','#545fbe4a','#90dcff60'),'#140e4194',7);
    path(c,inner,'#251c554a','#bfcaff4f',2);
    c.restore();
  }
  function front(c,complete) {
    c.save(); c.lineJoin=c.lineCap='round';
    path(c,tube,palette(c,-49,0,49,0,'#dcfbffbf','#a5dbff27','#fff2','#fff0','#fff0','#51358020','#21096355','#99ccff99'),'#cdeeffeb',3);
    path(c,'M-43 16V211C-43 262 43 262 43 211V15',null,'#e8fcff87',1.8);
    path(c,'M-36 24V180',null,'#ffffff55',9);
    path(c,'M-36 24V103M-36 112v15',null,'#f9feffba',5.5);
    path(c,'M-35 198Q-36 230-15 234',null,'#ffffff68',6);
    path(c,'M39 43V174M39 190v12',null,'#f8feff84',2.7);
    path(c,'M-36 240Q-7 267 27 245Q-3 261-36 240Z','#fffdebe0');
    for (let i=1;i<=4;i++) {
      const y=height-i*measure;
      path(c,'M30 '+y+'h8',null,'#fffdeeae',2.4);
    }
    // Flared glass rim, a thin gilt band and a short glint.
    path(c,'M-49 12H49V21Q0 30-49 21Z',gold(c,49),'#813954',1.4);
    path(c,'M-49 15Q0 22 49 15',null,'#fffac5bd',1.5);
    path(c,'M-55 0C-55 12 55 12 55 0V9C55 22-55 22-55 9Z',
      palette(c,-55,0,55,0,'#9483ef','#efffff','#a0c3ff','#8a86ee','#c3f0ff','#6963ba'),'#bfddff',1.7);
    oval(c,0,0,55,9.6,palette(c,0,-9,0,9,'#e6fcff','#9584ec','#d3f7ff'),'#ffffffed',1.8);
    oval(c,0,0,45,6.6,palette(c,0,-6,0,7,'#1c133b','#473575','#9182da'));
    path(c,'M-42 8q7 3 26 3',null,'#fff',3.2);
    jewel(c,0,21,.64);
    if (complete) {
      path(c,'M-37-27H37L34 3Q0 9-34 3Z',palette(c,-37,0,37,0,'#914a3a','#f69955','#c6773f','#783525'),'#522449',2);
      oval(c,0,-27,37,7,'#ffbf6b','#ffdf9e',2);
      for (let j=-3;j<=3;j++) oval(c,j*9,-15+Math.sin(j*7)*5,2,1.5,'#8b4f3b9a');
      path(c,'M-13-17L0-14 13-17V18H-13Z',gold(c,13));
      oval(c,0,8,18,18,palette(c,0,-10,0,20,'#fffca1','#ffbc24','#ff7b2a'),'#81382f',2.5);
      path(c,marks[2],'#fff8cc','#d5731b',1.7);
    }
    c.restore();
  }
  // Rotating glass needs only two transparent sprites. The liquid is the
  // only part whose geometry changes while the bottle tips.
  function shell(paint) {
    const el=document.createElement('canvas');
    el.width=244; el.height=620;
    const g=el.getContext('2d');g.scale(2,2);g.translate(61,41);paint(g);
    return el;
  }
  let layers;
  function tubeArt(c,str,{angle=0,units=str.length,symbols=false,complete=false,ripple=0,moving=false}={}) {
    if(moving) {
      if(!layers) layers=[shell(back),shell(front)];
      c.drawImage(layers[0],-61,-41,122,310);
    }else back(c);
    if(units>.001) liquid(c,str,units,angle,symbols,ripple);
    if(moving) c.drawImage(layers[1],-61,-41,122,310);
    else front(c,complete);
  }
  function bubbles(c,str,t,units=str.length) {
    for (let i=0;i<str.length*2;i++) {
      const p=(t*(.18+.04*(i%4))+i*.417)%1;
      const y=height-10-p*(units*measure-16);
      const x=Math.sin(i*134+str.length*4)*26+Math.sin(t*2+i)*3;
      if (y>231 && Math.abs(x)>19) continue;
      const d=1.6+i%3;
      c.globalAlpha=.65*Math.sin(p*Math.PI);
      oval(c,x,y,d,d,'#ffffff25','#ffffff95',1.1);
      oval(c,x-.5*d,y-.4*d,d*.34,d*.34,'#fff');
    }
    c.globalAlpha=1;
  }

  function shelf(c,x,y,w,s) {
    c.save(); c.translate(x,y); c.scale(s,s);
    const h=w/s/2;
    const edge=(a,b)=>'M'+(-a)+' '+b+'H'+a;
    const shape='M'+(-h)+' 0H'+h+'l-12 19Q'+(h-16)+' 24 '+(h-29)+' 24H'+(28-h)+'Q'+(16-h)+' 24 '+(12-h)+' 19Z';
    path(c,shape,palette(c,0,0,0,25,'#db8899','#865077','#492957','#271438'),'#1b1238',3);
    path(c,'M'+(-h)+' 0l15-22H'+(h-15)+'l15 22Z',palette(c,0,-23,0,0,'#604979','#a46592','#cc7d86'),'#462358',2);
    path(c,edge(h-3,1),null,palette(c,-h,0,h,0,'#ffa14c','#ffe19d','#ffc173','#ffe29b','#ff9652'),3.8);
    path(c,edge(h-15,16),null,'#e7906d85',2.2);
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1); c.translate(h,0);
      path(c,'M-2-2L-14 20H-35L-27-2Z',gold(c,38),'#632b44',1.6);
      jewel(c,-20,9,.72); c.restore();
    }
    jewel(c,0,10,1.28);
    c.restore();
  }
  function title(c,x,y,w) {
    c.save(); c.translate(x,y);c.scale(w/590,w/590); c.lineJoin='round';
    c.textAlign='center'; c.textBaseline='alphabetic';
    const line=(text,size,width,y,curve,tones)=>{
      c.font='900 '+size+'px Rubik, sans-serif';
      const len=c.measureText(text).width;
      c.save(); c.translate(295,0); c.scale(width/len,1);
      const drawLetters=fn=>{
        let pen=-len/2;
        for(let i=0;i<text.length;i++) {
          const a=text[i],d=c.measureText(a).width,u=pen+d/2;
          c.save(); c.translate(u,y+curve*(2*u/len)**2);
          c.rotate(u*8*curve/(len*len));
          fn(a,i); c.restore(); pen+=d;
        }
      };
      for (const [color,d,o] of [['#1e0e47',21,9],['#130b3b',21,2],['#8247c3',13,7],['#351364',11,2],['#fff4ff',6,0]]) {
        c.lineWidth=d; c.strokeStyle=color;
        drawLetters(a=>c.strokeText(a,0,o));
      }
      drawLetters((a,i)=>{
        const p=tones[i%tones.length];
        c.fillStyle=palette(c,0,-.74*size,0,2,...p); c.fillText(a,0,0);
      });
      c.restore();
    };
    line('КОЛЬОРОВІ',84,535,80,19,[0,5,2,3,1,4,0,5,2].map(i=>['#fffde2',colors[i][0],colors[i][1],colors[i][2]]));
    line('КОЛБИ',136,421,188,10,[['#fffef6','#fffac0','#ffdb48','#ff9224']]);
    for(const [sx,sy,sr] of [[50,152,15],[531,139,12],[25,125,6],[551,159,6],[170,18,6],[425,24,9]]) {
      shine(c,sx,sy,sr+3,'#ffb43f'); shine(c,sx,sy,sr,'#fffece');
    }
    c.restore();
  }
  return {colors,names,shapes,height,radius,measure,surface,tilt,oval,shine,path,palette,tubeArt,bubbles,shelf,title};
})();
if(typeof module!=='undefined') module.exports=Glass;
