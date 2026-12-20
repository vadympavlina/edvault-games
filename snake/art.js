'use strict';
const Grove = (() => {
  const {size, x, y, dx, dy, target, danger, goldenSteps} = Snake;
  const skins = [
    {name:'Лайм',at:0,colors:['#116447','#46b719','#9df114','#eaff64'],hue:0},
    {name:'Хвиля',at:5,colors:['#13368d','#016be4','#15dcff','#a7fff0'],hue:110},
    {name:'Лаванда',at:15,colors:['#512586','#9934de','#e583ff','#ffd1ff'],hue:206},
    {name:'Манго',at:30,colors:['#ab3411','#f16d05','#ffb00c','#ffef76'],hue:-42}
  ];
  const tau = Math.PI*2;
  function local(c,x,y,scale=1,angle=0) {
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(scale,scale);
    c.lineCap=c.lineJoin='round';
  }
  function shades(g,colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  const vertical=(c,a,b,...colors)=>shades(c.createLinearGradient(0,a,0,b),colors);
  function oval(c,x,y,w,h,color,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill();
  }
  function shape(c,fill,line,width=1) {
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
    c.fillStyle=fill;c.fill();
  }
  function line(c,col,width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  function star(c,x,y,r,color='#fffadc'){
    local(c,x,y,r);c.beginPath();c.moveTo(0,-1);
    for(let i=0;i<4;i++){c.quadraticCurveTo(.12,-.12,.84,0);c.rotate(Math.PI/2)}
    shape(c,color);c.restore();
  }
  function leaf(c,x,y,s,a){
    local(c,x,y,s,a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-8,-18,3,-30,19,-30);
    c.quadraticCurveTo(22,-9,0,0);
    shape(c,vertical(c,-32,0,'#e3ff44','#6cdc14','#00994b'),'#09542f',3);
    c.beginPath();c.moveTo(1,-1);c.quadraticCurveTo(2,-12,14,-25);line(c,'#217738aa',1.7);c.restore();
  }
  function flower(c,x,y,s){
    local(c,x,y,s);for(let i=0;i<6;i++){c.rotate(tau/6);oval(c,0,-9,5.3,8,'#fffde6')}
    oval(c,0,0,7,7,'#ff9410');oval(c,-1,-1,5.5,5.5,'#ffdf32');c.restore();
  }
  function apple(c,x,y,r,gold=false){
    local(c,x,y,r/50);
    c.beginPath();c.moveTo(-1,-16);c.quadraticCurveTo(-1,-34,-14,-44);
    line(c,'#501b16',8);line(c,'#b26b1a',4);
    leaf(c,0,-27,.89,.54);
    c.beginPath();c.moveTo(0,-20);c.bezierCurveTo(-55,-47,-49,31,-20,40);
    c.bezierCurveTo(-9,45,-7,39,0,39);c.bezierCurveTo(9,39,10,45,21,40);
    c.bezierCurveTo(45,29,57,-47,0,-20);
    const g=c.createRadialGradient(-13,-15,1,1,5,44);
    const colors=gold?['#ffffce','#ffe542','#ffaf00','#df6500']:['#ffb298','#ff4b44','#f21c30','#a10838'];
    shape(c,shades(g,colors),gold?'#8c4103':'#781737',4);
    c.beginPath();c.moveTo(-34,11);c.quadraticCurveTo(-44,-28,-14,-22);
    line(c,gold?'#fffdb0':'#ffcb7a',2.4);
    oval(c,-24,-10,8,4,'#fff9d9',-.85);oval(c,-29,0,2.7,2.5,'#fff7c6');
    c.beginPath();c.moveTo(18,36);c.quadraticCurveTo(33,31,36,10);line(c,gold?'#ffdd32':'#ff5455',3);
    if(gold)star(c,14,-3,13,'#fffde8');
    c.restore();
  }
  function logo(canvas){
    const c=canvas.getContext('2d');
    c.clearRect(0,0,1320,410);local(c,660,245);
    c.font='900 260px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';
    const chars=[...'ЗМІЙКА'];
    const widths=chars.map(ch=>c.measureText(ch).width);
    const width=widths.reduce((a,b)=>a+b)+25;
    c.scale(1092/width,1.12);
    leaf(c,-width/2-8,0,3.3,-1.58);leaf(c,width/2-2,-7,3,.49);
    leaf(c,width/2-4,40,2.7,1.05);
    for(const [offset,outline,paint] of [[22,50,'#05223a'],[4,50,'#05223a'],[15,28,'#b64c0b'],[0,20,'#ff9a08'],[0,7,'#fffecd'],[0,0,null]]){
      let left=-width/2;
      chars.forEach((ch,i)=>{
        const center=left+widths[i]/2;
        local(c,center,offset-35+Math.pow(i-2.5,2)*4,1,(i-2.5)*.046);
        if(outline){c.strokeStyle=paint;c.lineWidth=outline;c.strokeText(ch,0,0)}
        c.fillStyle=paint||vertical(c,-105,94,'#fffde2','#fff96e','#ffdb18','#ff9906');c.fillText(ch,0,0);
        c.restore();left+=widths[i]+5;
      });
    }
    star(c,-width*.41,-135,30);star(c,width*.27,51,27);star(c,width*.46,-119,16);
    c.restore();
  }
  function board(canvas,walls){
    const c=canvas.getContext('2d'),w=canvas.width,unit=w/(size+1);
    c.clearRect(0,0,w,w);local(c,0,0,unit/50);
    const full=(size+1)*50;
    const slab=(p,r,fill,stroke,l)=>{
      c.beginPath();c.roundRect(p,p,full-p*2,full-p*2,r);shape(c,fill,stroke,l);
    };
    slab(5,35,vertical(c,0,full,'#ffdf78','#c07530','#913912'),'#061d32',9);
    slab(9,31,vertical(c,0,full,'#fdc45d','#d6812e','#ffb345'),'#ffe186',3);
    for(let i=0;i<4;i++){
      c.save();c.translate(full/2,full/2);c.rotate(i*Math.PI/2);c.translate(-full/2,-full/2);
      for(let k=0;k<7;k++){
        const p=66+k*97;
        c.beginPath();c.moveTo(p,12);c.bezierCurveTo(p+20,17,p+32,10,p+54,15);line(c,'#aa501579',2.7);
      }
      c.restore();
    }
    slab(21,21,'#102e37','#8e4518',5);
    slab(24,17,'#207562',walls?'#ff9455':'#89f9b6',3);
    c.save();c.clip();
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const left=i*50+25,top=j*50+25;
      c.fillStyle=(i+j)%2?'#1c8272':'#218c77';c.fillRect(left,top,50.5,50.5);
      const a=(j*size+i)*131%71;
      if(a%5===0){
        local(c,left+11+a%25,top+17+a%20,1);
        c.beginPath();c.moveTo(-7,-5);c.lineTo(-2,2);c.moveTo(2,1);c.lineTo(4,-7);
        line(c,'#9dffd721',2.5);oval(c,8,-1,1.6,1.6,'#afffb125');c.restore();
      }
    }
    const light=c.createRadialGradient(385,340,70,400,400,515);
    c.fillStyle=shades(light,['#ceff680d','#00453918','#00272e7d']);c.fillRect(0,0,full,full);
    c.strokeStyle='#07233744';c.lineWidth=11;c.strokeRect(25,25,full-50,full-50);c.restore();
    for(let i=0;i<4;i++){
      c.save();c.translate(full/2,full/2);c.rotate(i*Math.PI/2);c.translate(-full/2,-full/2);
      local(c,400,14);
      if(walls){
        for(let j=-3;j<=3;j++){c.beginPath();c.moveTo(15*j-3,-4);c.lineTo(15*j+3,4);line(c,'#933810',5)}
      }else{
        c.beginPath();c.roundRect(-52,-9,104,18,9);shape(c,'#095462','#002d40',3);
        for(const a of [-21,0,21]){
          c.beginPath();c.moveTo(a-6,3);c.lineTo(a,-3);c.lineTo(a+6,3);line(c,'#7dffec',3.6);
        }
      }
      c.restore();
      leaf(c,20,19,1.28,.8);leaf(c,20,19,1.12,1.22);leaf(c,18,19,1.32,2.75);
      flower(c,18,18,.93);c.restore();
    }
    c.restore();
  }
  function face(c,x,y,scale,skin,angle,blink=false,bite=0,tongue=0){
    local(c,x,y,scale/50,angle);
    const [deep,shade,main,light]=skins[skin].colors;
    c.scale(1+.12*bite,1+.1*bite);
    if(tongue){
      local(c,25,0,tongue);
      c.beginPath();c.moveTo(0,0);c.lineTo(18,0);c.lineTo(25,5);c.moveTo(18,0);c.lineTo(25,-5);
      line(c,'#651b48',6);line(c,'#ff638d',3.8);c.restore();
    }
    oval(c,1,0,29,28,shades(c.createRadialGradient(2,-7,1,0,0,32),[light,main,main,shade]));
    line(c,'#032a38',2.5);
    oval(c,17,0,11,18,light,-.04);
    oval(c,-16,0,5,7,shade);
    for(const d of [-1,1]){
      local(c,3,16*d,1);
      oval(c,-9,6*d,4.7,2.55,'#ff9a70',.43*d);
      if(blink){c.beginPath();c.moveTo(1,-6);c.quadraticCurveTo(6,0,1,6);line(c,'#05233d',3)}
      else{
        oval(c,0,0,11.6,10.7,'#fff');line(c,deep,1.3);
        oval(c,3,-1*d,8.2,7.4,'#0b203e');
        oval(c,1,-3.4,3.2,3.1,'white');oval(c,6,2,1.4,1.4,'#8ffbff');
      }
      oval(c,17,-10*d,2.4,1.8,deep,.22*d);c.restore();
    }
    c.restore();
  }
  const delta=n=>Math.abs(n)>1?n-Math.sign(n)*size:n;
  const half=d=>Math.min(.5,Math.max(-.5,d));
  // A single curved path crosses the seams. Draw the adjoining copy at a portal.
  function snake(c,s,k,skin,angle,time,bite,reduced){
    const head=s.body[0],colors=skins[skin].colors;
    const px=x(head)+.5+k*dx[s.dir],py=y(head)+.5+k*dy[s.dir];
    const growing=target(s)===s.food;
    const nodes=[[px,py]];
    let a=x(head)+.5,b=y(head)+.5;
    const spots=[];
    for(let i=0;i<s.body.length-1;i++){
      const prev=s.body[i],next=s.body[i+1];
      const u=delta(x(next)-x(prev)),v=delta(y(next)-y(prev));
      nodes.push([a,b]);
      if(i>0){
        const [lastX,lastY]=nodes[i];
        spots.push([a+(lastX-a)*k,b+(lastY-b)*k]);
      }
      const r=i===s.body.length-2&&!growing?1-k:1;
      a+=u*r;b+=v*r;
    }
    nodes.push([a,b]);
    const path=new Path2D();
    function wrap(n){return n-size*Math.floor(n/size)}
    // Copy individual short segments, so a long winding snake stays linear in length.
    for(let i=1;i<nodes.length-1;i++){
      const [u,v]=nodes[i],l=nodes[i-1],r=nodes[i+1];
      const cx=wrap(u),cy=wrap(v);
      const mx=half(l[0]-u),my=half(l[1]-v);
      const nx=half(r[0]-u),ny=half(r[1]-v);
      const ex=cx<1?size:cx>size-1?-size:0,ey=cy<1?size:cy>size-1?-size:0;
      for(let j=0;j<1+!!ex;j++)for(let h=0;h<1+!!ey;h++){
        const X=cx+ex*j,Y=cy+ey*h;
        if(i===1){
          path.moveTo(X+l[0]-u,Y+l[1]-v);path.lineTo(X+mx,Y+my);
        }else path.moveTo(X+mx,Y+my);
        path.quadraticCurveTo(X,Y,X+nx,Y+ny);
        if(i===nodes.length-2)path.lineTo(X+r[0]-u,Y+r[1]-v);
      }
    }
    for(const [offset,w,paint] of [[.09,.86,'#002b425e'],[0,.865,'#063843'],[0,.77,colors[1]],[-.055,.63,colors[2]],[-.107,.34,colors[3]]]){
      c.save();c.translate(0,offset);c.strokeStyle=paint;c.lineWidth=w;c.stroke(path);c.restore();
    }
    for(const [u,v] of spots)oval(c,wrap(u),wrap(v),.12,.11,colors[1]);
    const blink=!reduced&&time%3610<105;
    const tongue=reduced?0:Math.max(0,Math.sin(time*.006)*2-1);
    const draw=(i,j)=>face(c,px+i,py+j,1,skin,angle,blink,bite,tongue);
    draw(0,0);
    if(!s.walls){
      if(px<1)draw(size,0);if(px>size-1)draw(-size,0);
      if(py<1)draw(0,size);if(py>size-1)draw(0,-size);
    }
  }
  function render(canvas,s,opt){
    const {skin,progress,angle,time,ready,effect,reduced}=opt;
    const c=canvas.getContext('2d'),w=canvas.width,unit=w/(size+1);
    c.clearRect(0,0,w,w);local(c,unit/2,unit/2,unit);
    c.beginPath();c.rect(0,0,size,size);c.clip();
    if(s.food>=0){
      const a=x(s.food)+.5,b=y(s.food)+.5;
      const pulse=reduced?0:Math.sin(time*.005);
      const scale=.535+.028*pulse;
      oval(c,a,b+.22,.42,.25,'#053f4a7a');
      if(s.gold){
        oval(c,a,b,.77,.77,'#ffe43344');
        c.beginPath();c.arc(a,b,.59,-Math.PI/2,-Math.PI/2+tau*s.gold/goldenSteps);line(c,'#ffe962',.08);
        star(c,a+.4,b-.4,.22+pulse*.04);
      }
      apple(c,a,b,scale,!!s.gold);
    }
    if(ready && !Snake.eaten(s) && s.food===s.body[0]+4*(dy[s.dir]*size+dx[s.dir])){
      local(c,x(s.body[0])+.5,y(s.body[0])+.5,1,s.dir*Math.PI/2);
      for(let j=1;j<=3;j++){
        c.beginPath();c.moveTo(j-.07,-.18);c.lineTo(j+.09,0);c.lineTo(j-.07,.18);
        line(c,'#edffbe',.09);
      }
      c.restore();
    }
    const blocked=danger(s);
    if(blocked||s.end==='self'){
      oval(c,x(s.body[0])+.5,y(s.body[0])+.5,.85,.85,'#ff784775');
    }
    const t=effect?(time-effect.t)/570:1;
    const bite=reduced?0:Math.max(0,1-t*2.6);
    snake(c,s,blocked?0:progress,skin,angle,time,bite,reduced);
    if(t<1&&!reduced){
      const a=x(effect.id)+.5,b=y(effect.id)+.5;
      c.globalAlpha=1-t*t;
      for(let i=0;i<10;i++){
        const phi=i*tau/10,r=.43+Math.sqrt(t)*(i%2?.88:1.4);
        star(c,a+Math.cos(phi)*r,b+Math.sin(phi)*r+t*t*.55,.17*(1-t)+.03,i%2?'#ffef53':'#fffddb');
      }
      c.textAlign='center';c.font='900 .69px Rubik, sans-serif';c.fillStyle='#fffadc';c.strokeStyle='#093441';c.lineWidth=.12;
      const pos=Math.max(.68,b-.6-t*1.15);
      c.strokeText('+'+effect.points,a,pos);c.fillText('+'+effect.points,a,pos);
    }
    c.restore();
  }
  return {skins,apple,star,face,logo,board,render};
})();
