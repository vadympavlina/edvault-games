'use strict';
const Garden=(()=>{
  const {shape,oval,rect,wash,star,shine,glow,ink}=Brush;
  const bark='#683841',leaf='#22563f',sun='#ffcf48',pale='#fff5bd';
  const oak=new Image();oak.src='oak.webp';
  const tiles=new Map();
  // The same level always grows the same flowers, including after a respawn.
  function random(seed){
    return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296};
  }
  function sprig(c,x,y,angle,k,green,vein){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
    shape(c,'M0 0Q-19-19 0-39Q19-19 0 0',green);
    shape(c,'M0 0L1-27',null,vein,1.8);
    c.restore();
  }
  function daisy(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);
    for(let j=0;j<5;j++){c.rotate(1.2566);oval(c,0,-6,4.4,6,col)}
    oval(c,0,0,4,4,'#ffaf20');c.restore();
  }
  function mushroom(c,x,y,k){
    c.save();c.translate(x,y);c.rotate(-.18);c.scale(k,k);
    shape(c,'M-8-2Q0-19-9-29L7-34Q19-16 11 0Z','#ffe5ae',bark,2.6);
    shape(c,'M-31-28C-26-58 8-78 28-35Q37-19-17-22Q-32-21-31-28Z',wash(c,-58,-18,'#ff944c','#ee3d2e','#a52323'),bark,2.6);
    oval(c,-8,-48,6,4,pale);oval(c,11,-37,5,5,pale);oval(c,-20,-34,4,4,pale);c.restore();
  }
  function vine(c,x,y,n,r){
    c.save();c.translate(x,y);
    for(let i=0;i<n;i++){
      const dx=Math.sin(i*.9)*6;
      const stem=new Path2D();stem.moveTo(0,0);stem.lineTo(dx,19);shape(c,stem,null,leaf,5);
      sprig(c,0,0,(i%2?-1:1)*(2+r()*.6),.53+r()*.39,i%3?'#67a82f':'#96c93c','#c4dc4e');
      c.translate(dx,17);
    }
    c.restore();
  }
  function stone(c,x,y,w,h,r,colors){
    const p=new Path2D();p.moveTo(x+6,y+h*.32);p.lineTo(x+w*.21,y+5*r());p.lineTo(x+w*.79,y+8*r());
    p.lineTo(x+w-3,y+h*.23);p.lineTo(x+w-8,y+h*.87);p.lineTo(x+w*.71,y+h);
    p.lineTo(x+w*.17,y+h*.94);p.lineTo(x+3,y+h*.7);p.closePath();
    shape(c,p,colors[Math.floor(r()*colors.length)]);
    const rim=new Path2D();rim.moveTo(x+12,y+h*.29);rim.lineTo(x+w*.24,y+8);rim.lineTo(x+w*.64,y+8);
    shape(c,rim,null,'#ffd58836',4);
  }
  function cliff(c,w,r){
    c.save();
    const rock=new Path2D();rock.moveTo(4,16);rock.lineTo(w-4,16);
    for(let y=35;y<470;y+=26)rock.lineTo(w-3-r()*14,y);
    rock.lineTo(w-10,470);rock.lineTo(10,470);
    for(let y=450;y>20;y-=25)rock.lineTo(4+r()*12,y);
    rock.closePath();
    shape(c,rock,'#653748','#422941',7);c.clip(rock);
    let y=34;
    while(y<435){
      const h=55+r()*54;let x=-r()*92;
      while(x<w){
        const width=65+r()*110;
        stone(c,x,y,width,h,r,['#9d5142','#a85f47','#c3784f','#b86848','#a45948']);
        for(let i=0;i<8;i++){
          const u=x+width*r(),v=y+h*r();
          oval(c,u,v,r()*9+1,r()*4+1,r()<.51?'#ffba623d':'#4f2d3b41');
        }
        x+=width-5;
      }
      y+=h-2;
    }
    c.fillStyle=wash(c,35,440,'#411531b0','#a35b4120','#45254299','#32243fef','#32243f');
    c.fillRect(0,35,w,450);c.restore();
  }
  function emblem(c,x,tag){
    c.save();c.translate(x,51);
    const moon=tag.includes('n'),day=tag.includes('d');
    if(moon||day){
      oval(c,0,0,35,35,moon?'#413a81':'#a94912',pale,4);
      if(moon)shape(c,'M5-22A22 22 0 1 0 20 9A20 20 0 0 1 5-22',pale);
      else{
        oval(c,0,0,12,12,'#ffe546',pale);
        for(let i=0;i<8;i++){c.rotate(.7854);shape(c,'M0 21V26',null,pale,4)}
      }
    }else if(/[xy]/.test(tag)){
      if(tag.includes('y'))c.rotate(Math.PI/2);
      shape(c,'M-12-14L-30 0-12 14M12-14L30 0 12 14',null,pale,7);
    }else star(c,0,0,19,pale);
    c.restore();
  }
  function island(c,w,tag,r,ghost){
    const moon=tag.includes('n'),day=tag.includes('d'),tint=moon?'#abaaff':day?'#ffc545':'#84bc42';
    if(ghost){
      c.setLineDash([13,12]);rect(c,0,0,w,94,39,'#44364142',pale,4);c.setLineDash([]);
      emblem(c,w/2,tag);return;
    }
    const g=wash(c,0,110,tint,moon?'#7765c2':day?'#d17125':'#854743',moon?'#433580':'#632f44');
    const base=new Path2D();base.moveTo(0,11);base.lineTo(w,11);
    base.quadraticCurveTo(w-18,108,w*.54,104);base.quadraticCurveTo(42,126,0,11);
    shape(c,base,g,moon?'#353176':bark,5);
    if(day||moon){
      rect(c,-2,0,w+4,26,13,tint,pale,4);
      for(let i=40;i<w/2-42;i+=38){shine(c,i,44,8);shine(c,w-i,44,8)}
    }else{
      turf(c,w,r,true);vine(c,52,33,3,r);vine(c,w-24,30,2,r);
    }
    emblem(c,w/2,tag);
  }
  function turf(c,w,r,short){
    const p=new Path2D();p.moveTo(-4,6);p.quadraticCurveTo(-3,0,10,0);p.lineTo(w-9,0);p.quadraticCurveTo(w+10,-1,w+5,24);
    let x=w+5;
    while(x>0){
      const next=Math.max(-4,x-32-r()*48);
      const y=(short?26:42)+r()*23;
      p.bezierCurveTo(x+4,y+13,next+4,y+8,next,28);x=next;
    }
    p.closePath();shape(c,p,wash(c,0,68,'#f2ec58','#95cd30','#50a335','#297346'),leaf,4);
    shape(c,p,null,'#17373044',2);
    for(let x=8;x<w-4;x+=r()*10+5){
      const h=7+r()*17;
      sprig(c,x,6,r()*1.8-.9,h/39,r()>.5?'#a2d330':'#81ba31','#d6ee52');
      oval(c,x,6,8+r()*16,4+r()*6,'#c6e841');
      if(r()>.34)oval(c,x,15+r()*16,3+r()*9,2+r()*4,r()>.42?'#d6ef4d':'#519837');
    }
    rect(c,1,-1,w-2,6,3,'#fbf890');
    if(!short){
      for(let x=27;x<w-20;x+=90+r()*143)vine(c,x,37,2+Math.floor(6*r()),r);
      for(let x=40;x<w-10;x+=23+r()*39){
        const color=r()<.44?'#fffbe0':r()>.5?'#ffd642':'#ffa6a3';
        daisy(c,x,-4-r()*13,.45+r()*.4,color);
      }
    }
  }
  function meadow(c,w,r){
    for(let x=24;x<w-22;x+=54+r()*123){
      const k=.45+r()*.81;
      for(let i=0;i<9;i++){
        const x1=x+r()*63-31;
        oval(c,x1,3,24*k,(16+35*r())*k,'#307342');
        sprig(c,x1,7,r()*2.5-1.25,k*(.77+r()*.88),i%2?'#3a9148':'#69b138','#a6d742');
      }
      if(r()>.5){mushroom(c,x,1,k);mushroom(c,x+29*k,2,k*.72)}
      else for(let i=0;i<4;i++)daisy(c,x+r()*46-21,-k*(r()*28+6),.6+r()*.45,i%2?'#ffae44':'#fff8e1');
    }
  }
  function cloudIsland(c,w,r){
    // Broad, floating banks, with ice-blue hanging crystals under the turf.
    c.save();
    const edge=new Path2D();
    edge.moveTo(7,13);edge.lineTo(w-8,13);
    for(let x=w-38;x>18;x-=26+r()*36){
      const depth=84+Math.sin(x/w*Math.PI)*(73+r()*107);
      edge.lineTo(x,depth);
    }
    edge.closePath();
    shape(c,edge,wash(c,28,250,'#50365c','#925667','#533966','#35274e'),'#4a3053',6);
    c.clip(edge);
    for(let y=27;y<252;y+=60){
      for(let x=-r()*85;x<w;x+=85)stone(c,x,y,92,64,r,['#d79069','#c6745f','#b96569','#b77474']);
    }
    c.fillStyle=wash(c,45,228,'#77335760','#a44c5520','#552854cc');
    c.fillRect(0,20,w,242);c.restore();
    for(let x=78;x<w-55;x+=90+r()*133){
      c.save();c.translate(x,87+Math.sin(x/w*Math.PI)*59);
      const k=.7+r()*.91;c.scale(k,k);c.rotate((r()-.5)*.31);
      shape(c,'M-21 14L-15-13 18-6 22 18 3 82Z','#4bc3d9','#493766',3);
      shape(c,'M-16 12L-11-10 5-6 1 67Z','#b4fffb');
      shape(c,'M3 77L18 18 7 11Z','#617ad0');
      shine(c,-11,14,9);c.restore();
    }
    for(let x=60;x<w-14;x+=52+r()*97){
      for(let i=0;i<6;i++){
        const xx=x+r()*55-27,h=13+r()*37;
        sprig(c,xx,5,r()*1.7-.85,h*.033,i%2?'#489143':'#297a6e','#9bd27e');
        daisy(c,xx,-h*.7,.6+r()*.74,i%3?'#ff83a6':'#fff1d3');
      }
    }
    turf(c,w,r,false);
  }
  function spinner(c,x,t){
    c.save();c.translate(x,0);
    rect(c,-5,-189,10,193,4,'#fcc580',bark,3);
    c.translate(0,-186);c.rotate(t*1.5);
    for(const color of ['#f2596c','#3ac6c6','#ffc146','#b395f8']){
      shape(c,'M0 0L-27-59Q-2-82 41-62L16-38Z',color,'#69364d',3.2);
      shape(c,'M0 0L-15-26 28-53Z','#fff5de91');
      c.rotate(Math.PI/2);
    }
    oval(c,0,0,10,10,pale,bark,3);c.restore();
  }
  function wind(c,t){
    c.save();
    const g=wash(c,-484,0,'#51e8ef00','#49d6ee73','#21cacaab','#30cace55');
    rect(c,-97,-484,194,484,28,g);
    for(let i=0;i<8;i++){
      const f=(i*.31+t*.69)%1;
      c.save();c.translate(Math.sin(i*3.74)*82,-36-f*395);
      c.globalAlpha=Math.sin(Math.PI*f)*.88;
      shape(c,'M0 16Q-18-24 0-42Q16-55 19-42Q22-30 9-32',null,'#ebffff',4);
      c.restore();
    }
    for(let i=0;i<3;i++){
      const f=(t*.85+i/3)%1;
      c.save();c.translate(0,-68-f*352);
      c.globalAlpha=.12+Math.sin(f*Math.PI)*.88;
      shape(c,'M-29 13L0-10 29 13',null,'#116a81',16);
      shape(c,'M-29 13L0-10 29 13',null,'#f2fffa',9);
      c.restore();
    }
    rect(c,-94,-14,188,25,12,'#137786','#224659',4);
    for(let i=-3;i<=3;i++)oval(c,i*25,-3,8,5,'#7efff4');
    c.restore();
  }
  // Cache only ledges near the camera. Tall cliffs continue in flat shadow below the texture.
  // Only the starting bank grows behind the tree, before the left movement limit.
  const rootBank=p=>p.id===0?126:0;
  function makeTile(p,small,ghost,index){
    const w=p.w*100+rootBank(p),h=small?163:471,canvas=document.createElement('canvas');
    canvas.width=Math.ceil(w)+110;canvas.height=h+96;
    const c=canvas.getContext('2d');ink(c);c.translate(55,96);
    const r=random((p.id+5)*13807+index*713);
    if(small)island(c,w,p.tag,r,ghost);
    else if(Valley[index].sky)cloudIsland(c,w,r);
    else{meadow(c,w,r);cliff(c,w,r);turf(c,w,r,false)}
    return canvas;
  }
  function clear(){
    for(const img of tiles.values())img.width=0;
    tiles.clear();
  }
  function platform(c,p,s,depth){
    const w=100*p.w,small=p.id>s.gate.id||/[ndxy]/.test(p.tag),ghost=!Trail.active(p,s.night);
    const key=p.id*2+Number(ghost);
    let img=tiles.get(key);
    if(!img)img=makeTile(p,small,ghost,s.index);
    else tiles.delete(key);
    tiles.set(key,img);
    if(tiles.size>8){
      const first=tiles.keys().next().value;tiles.get(first).width=0;tiles.delete(first);
    }
    c.save();c.translate(p.x*100,-p.y*100);
    if(!small&&!s.level.sky){
      if(!p.id||(!p.tag&&w>470&&p.id%3===2)){
        if(oak.naturalWidth){
          const h=p.id?345:536;
          const ow=h*oak.naturalWidth/oak.naturalHeight;
          c.drawImage(oak,(p.id?w*.78:36)-ow*.5,15-h,ow,h);
        }
      }
      if(depth>459){c.fillStyle='#32243f';c.fillRect(9-rootBank(p),458,w+rootBank(p)-18,depth-456)}
    }
    c.drawImage(img,-55-rootBank(p),-96);
    c.restore();
  }

  function spring(c,t){
    c.save();
    for(let i=-2;i<=2;i++){
      c.save();c.rotate(i*(.55+.055*Math.sin(5*t)));
      oval(c,0,-32,15,29,'#ff7390','#9e275a',3.5);
      oval(c,0,-38,9,17,'#ffbbac');
      c.restore();
    }
    oval(c,0,-16,24,17,sun,bark,3);
    shape(c,'M-15-71L0-85 15-71',null,'#a13959',10);
    shape(c,'M-15-71L0-85 15-71',null,'#fff49d',5);
    c.restore();
  }
  function pennant(c,on,t){
    rect(c,-5,-174,10,174,4,'#e7a151',bark,3);
    c.save();c.translate(3,-164);c.rotate(Math.sin(5*t)*.056);
    shape(c,'M0 0C31-18 53 11 87-5L71 23 87 50C53 67 32 36 0 53Z',on?'#11b6a2':'#c84a38','#6b3942',4);
    star(c,33,24,18,pale);c.restore();
    oval(c,0,-178,11,11,sun,bark,3);
    if(on)glow(c,0,-177,39,'#ffe560');
  }
  function portal(c,open,t){
    const portal='M-100 0V-152Q-100-226 0-262Q100-226 100-152V0Z';
    if(open)glow(c,0,-130,219,'#fff4a1');
    shape(c,portal,open?wash(c,-244,0,'#f8b041','#fffde1','#fffda2'):wash(c,-234,0,'#251e4c','#703874'),'#483249',44);
    shape(c,portal,null,'#cb8244',34);shape(c,portal,null,'#ffe083',25);
    shape(c,portal,null,'#996554',5);
    for(const d of [-1,1]){
      const x=d*99;
      rect(c,x-26,-29,52,29,6,'#d49053',bark,4);
      rect(c,x-24,-165,48,18,5,sun,bark,4);
      oval(c,x,-86,11,21,'#ed8e43',bark,3);
      sprig(c,x,0,d*.85,1.6,'#548d3c','#b6de4d');
      mushroom(c,x-d*18,0,.81);
    }
    if(open){
      for(let j=0;j<12;j++){
        const h=(t*.39+j*.277)%1;
        shine(c,Math.sin(j*2.4)*56,-25-166*h,4+9*Math.sin(h*Math.PI),j%2?'#fff':'#ffbd32');
      }
    }else{
      shape(c,'M-19-99V-130A19 19 0 1 1 19-130V-99',null,pale,11);
      rect(c,-32,-113,64,51,10,sun,bark,3);oval(c,0,-88,6,10,bark);
    }
    star(c,0,-256,47,'#f39322',bark);star(c,0,-258,36,pale);
  }
  function butterfly(c,x,y,t,night){
    c.save();c.translate(x+36*Math.sin(t*1.5),y+18*Math.sin(t*2.7));c.rotate(.3*Math.sin(t*2));
    if(night)glow(c,0,0,33,'#fff0a9');
    for(const d of [-1,1]){
      c.save();c.scale(d*(.67+.3*Math.sin(t*13)),1);
      shape(c,'M1 4Q11 22 17 10Q20 4 15 2Q33-13 20-17Q9-18 1-2Z',night?'#fff8ae':'#ff8841','#693146',2.4);
      oval(c,14,-8,3.7,3,night?'#ffdd5b':'#fff5c4');c.restore();
    }
    oval(c,0,0,2.5,8,'#502436');
    c.restore();
  }
  function landmark(c,p,s,animate){
    const y=-100*p.y;
    if(p.tag.includes('w')){
      c.save();c.translate(Trail.windX(p)*100,y);wind(c,animate?s.time:.15);c.restore();
    }
    if(s.level.sky&&(p.id===0||p.tag===''&&p.w>=5&&p.id<s.gate.id)){
      c.save();c.translate(p.x*100,y);spinner(c,p.id?p.w*76:28,animate?s.time:.45);c.restore();
    }
    if(animate&&!p.tag&&p.id<s.gate.id&&p.id%3===0){
      butterfly(c,(p.x+p.w*.78)*100,y-172,s.time+p.id,s.night);
    }
    if(p.tag.includes('g')){
      c.save();c.translate(s.end*100,y);portal(c,!s.owl||s.owl.hits===3,s.time);c.restore();
    }
    if(p.tag.includes('s')){
      c.save();c.translate((p.x+p.w-.85)*100,y);spring(c,s.time);c.restore();
    }
    if(p.tag.includes('f')){
      c.save();c.translate(100*Trail.flag(p),y);
      if(s.tiles.some(q=>q.id>s.gate.id&&q.y-p.y<3&&q.x<Trail.flag(p)+.9&&q.x+q.w>Trail.flag(p)))c.scale(-.82,.82);
      pennant(c,s.check>=p.id,s.time);c.restore();
    }
  }
  function loot(c,o,t){
    const x=o.t.x+o.u,y=o.t.y+o.h,dt=3*t+x*1.7;
    c.save();c.translate(100*x,-100*y);
    if(o.type==='chest'){
      rect(c,-53,-31,106,69,14,'#a7432f','#452435',6);
      rect(c,-52,-40,104,38,15,'#dc6c2a','#542839',4);
      for(const x of [-36,36])rect(c,x-7,-40,14,77,5,sun,bark,3);
      rect(c,-56,-12,112,14,5,sun,bark,3);
      rect(c,-13,-10,26,24,6,pale,bark,3);oval(c,0,1,4,6,bark);
      shine(c,38,-33,12, 'white');
    }else if(o.type==='star'){
      c.translate(0,8*Math.sin(dt));c.rotate(.15*Math.sin(dt*.64));
      glow(c,0,0,103,'#ffff8f');
      star(c,0,1,53,'#ff8319','#802e1a');
      star(c,0,-3,48,'#ffd634','#fff6ac');
      star(c,0,-4,34,'#ffed71');
      shape(c,'M-34-11L-12-15-3-34',null,'#fffbd4',6);
      shine(c,44,-21+6*Math.cos(dt),8+6*Math.sin(dt),'#fff');
      shine(c,-48,22,7-4*Math.cos(dt));
    }else{
      c.translate(0,6*Math.sin(dt));glow(c,0,-2,41,'#c1fffe');
      shape(c,'M-30-8L-16-24H16L30-8 0 26Z','#1081d2','#123965',5);
      shape(c,'M-28-8L-16-23H16L28-8Z','#79fffa');
      shape(c,'M-11-7L0 23 12-7 0-22Z','#3ee4ff');
      shape(c,'M-27-8H28M-14-22L-10-8 0 23 11-8 15-22',null,'#defdff',2.6);
      shine(c,-13,-19,7+3*Math.sin(dt),'white');
    }
    c.restore();
  }
  return {clear,platform,landmark,loot};
})();
