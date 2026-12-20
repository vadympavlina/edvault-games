'use strict';
// All artwork is in board space. One candy square is 100 units wide.
const Sugar=(()=>{
  const colors=[
    ['#ffb6d9','#ff588f','#f61465','#b40753','#730a4e'],
    ['#baffff','#35dfff','#1596ff','#2352d2','#182775'],
    ['#fffaa4','#ffde34','#ffad0c','#e96200','#983707'],
    ['#dfff94','#8cf143','#25d770','#00a279','#005950'],
    ['#ffd0ff','#e680ff','#bc40ff','#7a28cc','#490c85']
  ];
  const ink='#301146';
  const symbols=[
    'M0 10C-23-3-7-17 0-8C7-17 23-3 0 10Z','M0-12L10 0 0 12-10 0Z',
    'M0-12L3.7-4 12-4 5.5 2 7.6 10.5 0 6-7.6 10.5-5.5 2-12-4-3.7-4Z',
    'M0-10A10 10 0 1 0 .1-10Z','M-4-11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z'
  ].map(d=>new Path2D(d));
  function path(c,d,fill,stroke,width=2){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function box(c,x,y,w,h,r,...args){
    const p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,...args);
  }
  function oval(c,x,y,w,h,...args){
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);path(c,p,...args);
  }
  function grad(c,y,h,...stops){
    const g=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
  }
  function star(c,x,y,r,col='#fff8ca'){
    c.save();c.translate(x,y);c.scale(r,r);
    path(c,'M0-1.35Q.14-.16 1 0Q.14.16 0 1.35Q-.14.16-1 0Q-.14-.16 0-1.35Z',col);
    c.restore();
  }
  function sign(c,index,x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);c.lineJoin='round';
    path(c,symbols[index],'#fffcee',colors[index][4],3);
    c.restore();
  }
  function body(c,w,h,i){
    const p=colors[i],x=-w/2,y=-h/2;
    c.lineJoin=c.lineCap='round';
    box(c,x+1,y+4,w-2,h,25,'#36105055');
    box(c,x,y,w,h,25,grad(c,y,h,p[1],p[2],p[3],p[4]),p[4],3);
    box(c,x+1.5,y+1.5,w-3,h-9,24,grad(c,y,h,p[0],p[1],p[2],p[1],p[0]));
    box(c,x+5,y+4,w-10,h-16,22,grad(c,y,h-12,p[1],p[2],p[2],p[1]));
    box(c,x+5,y+3,w-10,h*.46,20,grad(c,y,h*.46,'#ffffffaa','#ffffff21','#ffffff08'));
    box(c,x+2,y+2,w-4,h-11,23,null,'#ffffff77',1.8);
    c.save();c.translate(x+16,y+13);c.rotate(-.58);
    oval(c,0,0,8.5,4,'#ffffffea');c.restore();
    oval(c,x+29,y+7,3,1.8,'white');oval(c,-x-10,-y-21,2.6,5,'#ffffff6c');
    box(c,x+w*.25,-y-12,w*.5,3,1.5,'#ffffff77');
    for(const [a,b,r] of [[.13,.32,2],[.18,.82,1.7],[.79,.19,2],[.87,.71,2.6],[.29,.13,1]]){
      oval(c,x+w*a,y+h*b,r,r,'#fff9e968');
    }
    sign(c,i,0,y+14,.79);
  }
  const cache=new Map();
  function candy(c,b,x,y,opts={}){
    const w=b.w*100-9,h=b.h*100-9,i=b.color;
    c.save();c.translate(x,y);c.rotate(opts.turn||0);
    c.scale(opts.sx??1,opts.sy??1);
    const label=i+'-'+w+'-'+h;
    if(opts.halo){
      const rim=opts.halo;
      box(c,-w/2-2,-h/2-2,w+4,h+4,27,rim,rim,6);
    }
    if(opts.print)body(c,w,h,i);
    else{
      if(!cache.has(label)){
        const el=document.createElement('canvas');el.width=(w+16)*2;el.height=(h+16)*2;
        const g=el.getContext('2d');g.scale(2,2);g.translate(w/2+8,h/2+8);
        body(g,w,h,i);cache.set(label,el);
      }
      c.drawImage(cache.get(label),-w/2-8,-h/2-8,w+16,h+16);
    }
    c.save();c.translate(opts.lookX||0,3+(opts.lookY||0));
    const zoom=w>100&&h>100?1.62:w>100?1.12:1;
    c.scale(zoom,zoom);c.lineJoin=c.lineCap='round';
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(18,0);
      oval(c,8,9,7.5,4.5,i===0?'#fd235c':'#ff6597c7');
      oval(c,8,8,3.5,1.2,'#ffccc9a6');
      if(opts.blink||opts.bump||opts.wink&&side===1){
        path(c,opts.bump?'M-6-3L5 0-6 3':'M-6 1Q0-7 6 1',null,ink,3.8);
      }else{
        oval(c,0,-1,8,10,'#fff5f6');
        oval(c,0,-1.6,7.6,9.6,grad(c,-10,18,'#20102e','#311642','#743067'),ink,1);
        oval(c,-2,-5.5,3.1,3.1,'white');oval(c,3,.8,1.45,1.45,'#fffde5');
        if(i===4)path(c,'M5-7L9-10',null,ink,2.6);
      }
      c.restore();
    }
    if(opts.bump)oval(c,0,8,4.4,5,ink);
    else if(opts.happy||i===0||i===2){
      path(c,'M-8 5Q0 7 8 5C7 19-7 19-8 5Z',ink,ink,1.6);
      path(c,'M-5 12Q0 7 5 12Q0 18-5 12Z','#ff8791');
    }else path(c,i===3?'M-9 5Q-6 12 0 6Q6 12 9 5':'M-7 6Q0 15 7 6',null,ink,3.4);
    c.restore();
    if(opts.ice){
      box(c,-w/2,-h/2,w,h,19,grad(c,-h/2,h,'#a1edffad','#64bbff80','#bcf5ffd8'),'#e0fdff',4);
      path(c,'M-33 26L-16 9M21-9L34-22M28-5L38-15',null,'#ecffffb5',5);
      c.save();c.translate(0,h/2-15);
      box(c,-25,-13,50,27,13,'#3356ba','#e5feff',2);
      for(let k=0;k<3;k++){
        c.save();c.translate(-11,0);c.rotate(k*Math.PI/3);
        path(c,'M0-9V9M-3-7L0-4 3-7M-3 7L0 4 3 7',null,'white',1.7);c.restore();
      }
      c.font='800 21px Rubik,sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(opts.ice,10,7);
      c.restore();
    }
    if(b.key){
      c.save();c.translate(w/2-13,-h/2+14);
      oval(c,0,0,17,17,'#572484','#ffe477',2.6);
      oval(c,-4,-4,5,5,null,'#ffdf32',4);
      path(c,'M0 0L8 8M3 3L7-1M7 7L11 3',null,'#ffdf32',4);c.restore();
    }
    c.restore();
  }
  function board(c,L){
    const w=L.n*100;
    c.lineJoin=c.lineCap='round';
    box(c,-55,-43,w+110,w+105,51,'#3b0c78','#2d0a59',5);
    box(c,-55,-55,w+110,w+110,51,grad(c,-55,w+110,'#fff4fb','#ffb0e6','#dc75f8'),'#511484',4);
    box(c,-49,-50,w+98,w+100,47,grad(c,-50,w+100,'#a677ec','#8446c4','#6d32b7'),'#ffedff',4);
    box(c,-39,-40,w+78,w+77,36,null,'#f5b3ff5a',3);
    for(const x of [-26,w+26])for(const y of [-26,w+26]){
      oval(c,x,y,13,13,'#50158c');oval(c,x,y-2,11,11,grad(c,y-14,22,'#ffecb1','#ff9b32','#ff5a8a'));
      star(c,x-1,y-3,7);
    }
    box(c,-7,-7,w+14,w+14,16,'#381968','#e5afff',3);
    for(let p=0;p<L.n*L.n;p++){
      const x=p%L.n*100,y=Math.floor(p/L.n)*100;
      box(c,x+1,y+1,98,98,12,grad(c,y,100,'#60369c','#7143ab'),'#452180',2);
      oval(c,x+50,y+50,4,4,'#ccaaf943');
      if(!L.stone[p])continue;
      box(c,x+3,y+4,94,93,17,'#562347','#451636',3);
      box(c,x+4,y+2,92,87,15,grad(c,y,95,'#ffc697','#ce744b','#98435a'),'#6c3047',2);
      box(c,x+12,y+11,76,69,11,'#9c4840','#ffce994e',2);
      box(c,x+17,y+16,66,59,9,grad(c,y+17,60,'#e28a5c','#b75546'),'#8f3636',2);
      box(c,x+19,y+18,61,5,2,'#ffdb9f70');
      c.save();c.translate(x+50,y+46);c.scale(1.6,1.6);
      path(c,'M-10 7L-1-2M-3 10L9-2M-9-1L-3-7',null,'#a44339',3.4);
      path(c,'M-10 8L-1-1M-3 11L9-1M-9 0L-3-6',null,'#ffae73',1.5);c.restore();
    }
  }
  function edge(c,L,d,k,span){
    c.translate(L.n*50,L.n*50);c.rotate(d*Math.PI/2);
    c.translate(((d>1?L.n-k-span:k)+span/2-L.n/2)*100,-L.n*50-30);
  }
  function gate(c,L,b,lit=false,locked=false){
    const p=colors[b.color],w=b.span*100-6;
    c.save();edge(c,L,b.d,b.k,b.span);
    c.lineCap=c.lineJoin='round';
    box(c,-w/2,-25,w,50,17,grad(c,-25,51,p[0],p[1],p[2],p[3]),lit?'#fffca5':p[4],lit?7:4);
    box(c,-w/2+5,-21,w-10,41,13,null,'#ffffff94',2);
    for(const s of [-1,1]){
      c.save();c.translate(s*(w/2-19),0);
      path(c,'M-7 3L0-5 7 3',null,p[4],9);
      path(c,'M-7 3L0-5 7 3',null,'white',5);c.restore();
    }
    c.rotate(-b.d*Math.PI/2);
    if(locked){
      box(c,-15,-7,30,23,6,'#ffdf5a',ink,3);
      path(c,'M-9-7V-11A9 9 0 0 1 9-11V-7',null,ink,5);
      oval(c,0,4,3,5,ink);
    }else sign(c,b.color,0,0,1.3);
    c.restore();
  }
  function portal(c,L,a,t){
    c.save();edge(c,L,a.d,a.k,1);
    box(c,-46,-25,92,50,20,grad(c,-25,50,'#f2b8ff','#6622ac','#431769'),'#a1ffff',3);
    c.scale(1.6,1);c.rotate(t*2);
    for(let i=0;i<3;i++){
      path(c,'M-3 0C-6-14 9-21 16-10C13-16 1-12 2 0Z',i===1?'#fe9bf0':'#a0ffff');
      c.rotate(2*Math.PI/3);
    }
    c.restore();
  }
  function title(c,x,y,width){
    c.save();c.translate(x,y);c.scale(width/740,width/740);
    c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic';
    function line(text,baseline,w,size,tones){
      c.font='900 '+size+'px Rubik,sans-serif';
      c.save();c.translate(370,baseline);c.scale(w/c.measureText(text).width,1);
      for(const [fill,lift,stroke] of [['#fff6fc',11,34],['#fff6fc',-2,34],['#351262',11,26],['#5e168a',4,25],['#431263',-1,19],['#fffbda',0,4]]){
        c.lineWidth=stroke;c.strokeStyle=fill;c.strokeText(text,0,lift);
      }
      c.fillStyle=grad(c,-size*.76,size*.8,...tones);c.fillText(text,0,0);c.restore();
    }
    line('ЖЕЛЕЙНИЙ',118,590,113,['#fffff9','#fff994','#ffdd32','#ff9f25']);
    line('ПЕРЕПОЛОХ',221,684,123,['#fff4fe','#ffdcf9','#ff90d9','#ff58b1']);
    for(const side of [-1,1]){
      star(c,370+side*334,80,27,'#fb9e37');star(c,370+side*334,80,21,'#fffedc');
    }
    c.restore();
  }
  function friends(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w/560,w/560);
    for(const [a,b,col,turn,s] of [[-175,8,1,-.31,2.12],[168,-3,2,.26,2.2],[0,10,0,-.06,2.58]]){
      c.save();c.translate(a,b);c.rotate(turn);c.scale(s,s);
      candy(c,{color:col,w:1,h:1},0,0,{happy:true,wink:col===2,print:true});
      c.restore();
    }
    for(const [a,b,r] of [[-208,-127,18],[113,-109,16],[256,92,13],[-130,99,9],[-95,-86,10],[157,72,9]]){
      star(c,a,b,r+5,'#ffb429');star(c,a,b,r,'#ffffee');
    }
    c.restore();
  }
  return {colors,path,box,oval,star,sign,candy,board,gate,portal,title,friends};
})();
