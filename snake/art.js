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
  // Keep the mascot upright. Its snout and pupils lead the turn.
  function face(c,x,y,scale,skin,angle,expression='look'){
    local(c,x,y,scale/75);
    const [deep,shade,main,light]=skins[skin].colors;
    const side=Math.cos(angle), tilt=Math.sin(angle);
    const happy=expression==='happy', shut=expression==='blink', bite=expression==='bite';
    const rim='#063545';
    c.beginPath();c.moveTo(0,-34);
    c.bezierCurveTo(26,-34,38,-13,38,8);
    c.bezierCurveTo(38,41,-38,41,-38,8);
    c.bezierCurveTo(-38,-13,-26,-34,0,-34);
    const glow=c.createRadialGradient(-9,-19,2,0,-4,43);
    shape(c,shades(glow,[light,main,main,shade,deep]),rim,5);
    oval(c,-12,-25,8,3,'#ffffefa8',-.36);
    oval(c,2,-26,5,3,shade);oval(c,10,-24,2.4,2,shade);
    oval(c,side*4,16,29,14,vertical(c,7,32,main,light,'#fff7a4'));
    for(const sign of [-1,1]){
      const u=side*6+14*sign,v=-4+tilt*4;
      const eye=1-sign*side*.09;
      oval(c,side*3+26*sign,10+tilt*3,7.3,4.5,'#ff9866',sign*-.15);
      if(happy || shut){
        c.beginPath();c.moveTo(u-8,v+4);c.quadraticCurveTo(u,v-9,u+8,v+4);line(c,'#06253e',4);
      }else{
        oval(c,u,v,12*eye,14*eye,'#fffcf3',sign*.08);line(c,'#154134',2.3);
        const px=u+side*3,py=v+tilt*3+1;
        oval(c,px,py,9*eye,10*eye,vertical(c,py-9,py+10,'#090f31','#152348','#0a72a3'));
        oval(c,px,py-1,7.8*eye,8.5*eye,'#07152d');
        oval(c,px-2.8,py-4.8,3.5,3.6,'#fff');oval(c,px+4.5,py+3,1.5,1.6,'#b3f3ff');
      }
    }
    local(c,side*10,tilt*3);
    if(bite||happy){
      const height=bite?10:6.5;
      oval(c,0,19,11,height,'#611d39');line(c,'#521c29',1.7);
      oval(c,1,19+height*.52,7,height*.4,'#fe6475');
    }else{
      c.beginPath();c.moveTo(-11,16);c.quadraticCurveTo(0,27,11,16);
      line(c,'#28441b',2.7);
    }
    oval(c,0,10,12,5.5,vertical(c,6,16,light,main));
    for(const d of [-1,1])oval(c,d*4.6,10,1.6,2.1,deep,-d*.45);
    c.restore();c.restore();
  }
  // Rasterize the detailed shading once per colour. Keep only the selected set.
  function stamp(side,paint){
    const tile=document.createElement('canvas');
    tile.width=tile.height=side;
    const c=tile.getContext('2d');
    local(c,side/2,side/2,side/100);
    paint(c);c.restore();
    return tile;
  }
  let atlas;
  function sprites(skin){
    if(atlas?.skin===skin)return atlas;
    const shade=skins[skin].colors[1];
    const faces={};
    for(const pose of ['look','bite','happy','blink']){
      faces[pose]=[0,1,-1].map(dir=>stamp(128,c=>face(c,0,0,89,skin,dir*Math.PI/2,pose)));
    }
    const spot=stamp(48,c=>{
      oval(c,-4,-8,36,26,shade,-.44);
      oval(c,29,22,11,10,shade);
    });
    const fruit=[false,true].map(gold=>stamp(112,c=>apple(c,0,0,49,gold)));
    const sparks=['#fffbd6','#ffcc2c','#ff5254','#a7ff5c'].map(color=>stamp(48,c=>star(c,0,0,49,color)));
    const gulp=[false,true].map(gold=>stamp(96,c=>{
      const g=c.createRadialGradient(0,0,1,0,0,49);
      oval(c,0,0,49,49,shades(g,['#fff9a1',gold?'#ffcb0c':'#ff9560','#ffee3711']));
    }));
    atlas={skin,spot,faces,fruit,sparks,gulp};
    return atlas;
  }
  const clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=v=>v*v*(3-2*v);
  const wrap=v=>v-size*Math.floor(v/size);
  const delta=n=>Math.abs(n)>1?n-Math.sign(n)*size:n;
  // Coordinates are measured from the head along the centreline. A short
  // quadratic bend on both sides of a corner keeps the speed continuous.
  const X=new Float32Array(Snake.cells+3),Y=new Float32Array(Snake.cells+3);
  function spine(s){
    const b=s.body;
    X[2]=x(b[0])+.5;Y[2]=y(b[0])+.5;
    X[1]=X[2]+dx[s.dir];Y[1]=Y[2]+dy[s.dir];
    const ahead=s.turns[0]??s.dir;
    X[0]=X[1]+dx[ahead];Y[0]=Y[1]+dy[ahead];
    for(let i=1;i<b.length;i++){
      X[i+2]=X[i+1]+delta(x(b[i])-x(b[i-1]));
      Y[i+2]=Y[i+1]+delta(y(b[i])-y(b[i-1]));
    }
    const end=b.length+2;
    X[end]=2*X[end-1]-X[end-2];Y[end]=2*Y[end-1]-Y[end-2];
  }
  function bend(axis,i,f){
    return axis[i]+.5*((1-f)*(1-f)*(axis[i-1]-axis[i])+f*f*(axis[i+1]-axis[i]));
  }
  function blit(c,img,a,b,r){
    c.drawImage(img,a-r,b-r,r*2,r*2);
  }
  // Each sample carries two edges of a continuous, tapered ribbon.
  // Reuse the buffers. Straight runs only need endpoints.
  const capacity=Snake.cells*4+2;
  const edge=new Float32Array(capacity);
  const sx=new Float32Array(capacity),sy=new Float32Array(capacity);
  const rx=new Float32Array(capacity),ry=new Float32Array(capacity);
  function ribbon(path,from,to,ox,oy,r,h,inset=0){
    let a=sx[from]+ox+edge[from]*h*.52+rx[from]*r+ry[from]*inset;
    let b=sy[from]+oy+edge[from]*h+ry[from]*r-rx[from]*inset;
    path.moveTo(a,b);
    for(let j=from+1;j<=to;j++){
      const k=j===to?inset:0;
      const u=sx[j]+ox+edge[j]*h*.52+rx[j]*r-ry[j]*k,v=sy[j]+oy+edge[j]*h+ry[j]*r+rx[j]*k;
      path.quadraticCurveTo(a,b,(a+u)*.5,(b+v)*.5);
      a=u;b=v;
    }
    path.lineTo(a,b);
    // Keep the cut square: it meets an independently drawn section.
    a=sx[to]+ox+edge[to]*h*.52-rx[to]*r-ry[to]*inset;
    b=sy[to]+oy+edge[to]*h-ry[to]*r+rx[to]*inset;
    path.lineTo(a,b);
    for(let j=to-1;j>=from;j--){
      const k=j===from?inset:0;
      const u=sx[j]+ox+edge[j]*h*.52-rx[j]*r+ry[j]*k,v=sy[j]+oy+edge[j]*h-ry[j]*r-rx[j]*k;
      path.quadraticCurveTo(a,b,(a+u)*.5,(b+v)*.5);
      a=u;b=v;
    }
    path.lineTo(a,b);
    path.closePath();
  }
  function tube(c,p,art,time,length,gulpAt,reduced,start,end){
    let count=0;
    const steps=Math.ceil((end-start)*(length>6?2:4));
    for(let j=0;j<=steps;j++){
      const d=start+(end-start)*j/steps,z=d-p+2.5,i=Math.floor(z),f=z-i;
      const u=X[i+1]-X[i-1],v=Y[i+1]-Y[i-1];
      const tip=clamp((length-d)/2.4);
      const dist=Math.abs(gulpAt-d);
      const swell=dist<1.45 ? .07*(1+Math.cos(dist*2.16))*clamp(6-d) : 0;
      if(j>0 && j<steps && d>5 && tip===1 && dist>1.65 && (Math.abs(u)===2||Math.abs(v)===2)){
        if(Math.abs(X[i+2]-X[i-2])===4 || Math.abs(Y[i+2]-Y[i-2])===4)continue;
        if(j%2)continue;
      }
      const tx=(X[i]-X[i-1])*(1-f)+(X[i+1]-X[i])*f;
      const ty=(Y[i]-Y[i-1])*(1-f)+(Y[i+1]-Y[i])*f;
      edge[count]=tip<1?Math.sin(tip*Math.PI*.5):1;
      const radius=(.414+swell)*edge[count];
      const normal=radius/Math.max(.7,Math.sqrt(tx*tx+ty*ty));
      const wave=(reduced || (d>=5 && tip===1)) ? 0 : Math.sin(d*1.63-time*.006)*(.043*clamp(d)*clamp(5-d)+.125*(1-tip));
      sx[count]=bend(X,i,f)-v*wave;sy[count]=bend(Y,i,f)+u*wave;
      rx[count]=-ty*normal;ry[count]=tx*normal;
      count++;
    }
    const [deep,,main,light]=skins[art.skin].colors;
    const shadow=new Path2D(), base=new Path2D(), shine=new Path2D();
    function section(from,to,ox,oy){
      ribbon(shadow,from,to,ox,oy,1.10,.039,.28);
      ribbon(base,from,to,ox,oy,.94,-.014);
      ribbon(shine,from,to,ox,oy,.47,-.139);
    }
    // Split only at actual crossings. Overlap two samples at either end so
    // a turn at the edge remains continuous on the other side.
    let from=0, ox=0, oy=0;
    for(let j=0;j<count;j++){
      const a=sx[j]+ox,b=sy[j]+oy;
      if(a>=0 && a<size && b>=0 && b<size)continue;
      if(j)section(from,Math.min(j+1,count-1),ox,oy);
      from=Math.max(0,j-2);
      ox-=size*Math.floor(a/size);oy-=size*Math.floor(b/size);
    }
    section(from,count-1,ox,oy);
    c.fillStyle=deep;c.fill(shadow);
    c.fillStyle=main;c.fill(base);
    c.fillStyle=light;c.fill(shine);
  }
  // Place the joins on straight stretches so a bend is always drawn in full.
  function join(start,step){
    for(let d=start;Math.abs(d-start)<6;d+=step){
      if(Math.abs(X[d+3]-X[d+1])===2||Math.abs(Y[d+3]-Y[d+1])===2)return d;
    }
    return -1;
  }
  function body(c,s,p,art,time,age,gold,reduced,trail){
    const length=s.body.length-1+(target(s)===s.food?p:0);
    const gulpAt=age/69;
    // Between steps, only the head and taper change shape. Cache the stable
    // middle on long runs. Spots and the travelling glow stay on the live layer.
    const cache=trail && s.body.length>=32;
    const from=cache?join(6,1):-1, to=cache?join(s.body.length-5,-1):-1;
    if(from<0 || to<0){
      if(trail && trail.width>1)trail.width=trail.height=1;
      tube(c,p,art,time,length,gulpAt,reduced,0,length);
    }else{
      const width=c.canvas.width;
      if(art.head!==s.body[0] || art.route!==s.body || trail.width!==width){
        if(trail.width!==width)trail.width=trail.height=width;
        const g=trail.getContext('2d'),unit=width/(size+1);
        g.clearRect(0,0,width,width);local(g,unit/2,unit/2,unit);
        g.beginPath();g.rect(0,0,size,size);g.clip();
        tube(g,0,art,0,length,Infinity,true,from,to);
        g.restore();
        art.head=s.body[0];art.route=s.body;
      }
      tube(c,p,art,time,length,gulpAt,reduced,0,from+p+.16);
      tube(c,p,art,time,length,gulpAt,reduced,to+p-.16,length);
    }
    for(let d=1.08;d<length-.6;d+=1.36){
      const z=d-p+2.5,i=Math.floor(z),f=z-i;
      const a=wrap(bend(X,i,f)),b=wrap(bend(Y,i,f));
      const r=.242*Math.min(1,(length-d)/1.8);
      blit(c,art.spot,a,b,r);
      if(!s.walls && (a<r||a>size-r))blit(c,art.spot,a+(a<r?size:-size),b,r);
      if(!s.walls && (b<r||b>size-r))blit(c,art.spot,a,b+(b<r?size:-size),r);
    }
    if(gulpAt<Math.min(length-.25,6)){
      const z=gulpAt-p+2.5,i=Math.floor(z),f=z-i;
      blit(c,art.gulp[gold?1:0],wrap(bend(X,i,f)),wrap(bend(Y,i,f)),.46*clamp((length-gulpAt)/2)*clamp(6-gulpAt));
    }
  }
  function head(c,s,art,p,angle,time,age,approach,reduced){
    const z=2.5-p,i=Math.floor(z),f=z-i;
    const a=wrap(bend(X,i,f)),b=wrap(bend(Y,i,f));
    const opening=approach>.12||age<50;
    const pose=opening?'bite':age<185?'happy':!reduced && time%3450>3330?'blink':'look';
    const bite=age<285?Math.sin(Math.PI*age/285):0;
    const tongue=opening||reduced||age<380?0:Math.max(0,Math.sin(time*.007)*2.8-1.8);
    const u=Math.cos(angle),v=Math.sin(angle),side=Math.abs(u)>.52;
    const img=art.faces[pose][side?0:v>0?1:2];
    function paint(x,y){
      local(c,x,y,1,side?Math.sign(u)*(.29*v-.09):-.23*u);
      c.scale((side && u<0?-1:1)*(1+.09*bite),1+.08*approach-.052*bite);
      blit(c,img,0,0,.805);
      if(tongue && side){
        c.beginPath();c.moveTo(.21,.37);c.quadraticCurveTo(.41,.51,.49+.18*tongue,.32);
        c.lineTo(.5+.35*tongue,.39);c.moveTo(.49+.18*tongue,.32);c.lineTo(.5+.32*tongue,.21);
        line(c,'#922647',.091);line(c,'#ff7292',.056);
      }
      c.restore();
    }
    paint(a,b);
    if(!s.walls){
      if(a<1)paint(a+size,b);else if(a>size-1)paint(a-size,b);
      if(b<1)paint(a,b+size);else if(b>size-1)paint(a,b-size);
    }
  }
  function burst(c,art,e,t){
    const a=x(e.id)+.5,b=y(e.id)+.5,gold=e.points===3;
    const u=t/610,spread=1-(1-u)**3;
    if(u<.6){
      c.globalAlpha=.7*(1-u/.6);
      c.beginPath();c.arc(a,b,.34+spread*(gold?1.72:1.05),0,tau);
      line(c,gold?'#fff275':'#eaffae',.085);
    }
    c.globalAlpha=1-u*u;
    const count=gold?16:10;
    for(let i=0;i<count;i++){
      const phi=i*tau/count+.22,r=.47+spread*(i%2?.91:1.49)*(gold?1.3:1);
      blit(c,art.sparks[gold?i%2:i%4],a+Math.cos(phi)*r,b+Math.sin(phi)*r+u*u*.59,(i%2?.16:.25)*(1-u)+.025);
    }
    c.font='900 .77px Rubik, sans-serif';c.textAlign='center';c.lineWidth=.135;c.strokeStyle='#07383f';
    c.fillStyle=gold?'#ffef5e':'#fffee7';
    const left=Math.min(size-.75,Math.max(.75,a));
    const top=b<2?b+1.06+u:b-.72-u;
    c.strokeText('+'+e.points,left,top);c.fillText('+'+e.points,left,top);c.globalAlpha=1;
  }
  function render(canvas,s,opt){
    const {skin,time,ready,reduced}=opt;
    const art=sprites(skin),c=canvas.getContext('2d'),w=canvas.width,unit=w/(size+1);
    const blocked=danger(s);
    const p=blocked?0:opt.progress;
    const effect=opt.effect,age=effect&&!reduced?time-effect.t:Infinity;
    const approach=!reduced && s.food>=0 && target(s)===s.food?smooth(clamp((p-.09)/.88)):0;
    c.clearRect(0,0,w,w);local(c,unit/2,unit/2,unit);
    c.beginPath();c.rect(0,0,size,size);c.clip();
    if(s.food>=0){
      const a=x(s.food)+.5,b=y(s.food)+.5;
      const pulse=reduced?0:Math.sin(time*.005);
      const scale=(.585+.023*pulse)*(1-.93*approach)*(.63+.37*clamp(age/158));
      oval(c,a,b+.22,scale*.83,.23*scale,'#053f4a84');
      if(s.gold){
        oval(c,a,b,.74,.74,'#ffe43338');
        c.beginPath();c.arc(a,b,.616,-Math.PI/2,-Math.PI/2+tau*(s.gold-p)/goldenSteps);line(c,'#fff072',.074);
        blit(c,art.sparks[0],a+.39,b-.43,.22+pulse*.04);
      }
      if(!approach || s.dir===3)blit(c,art.fruit[s.gold?1:0],a,b,scale);
    }
    if(ready && !Snake.eaten(s) && s.food===s.body[0]+4*(dy[s.dir]*size+dx[s.dir])){
      local(c,x(s.body[0])+.5,y(s.body[0])+.5,1,s.dir*Math.PI/2);
      for(let j=1;j<=3;j++){
        c.beginPath();c.moveTo(j-.07,-.18);c.lineTo(j+.09,0);c.lineTo(j-.07,.18);
        line(c,'#edffbe',.09);
      }
      c.restore();
    }
    if(blocked)oval(c,x(s.body[0])+.5,y(s.body[0])+.5,.86,.86,'#ff784785');
    spine(s);
    body(c,s,p,art,time,age,effect?.points===3,reduced,opt.trail);
    head(c,s,art,p,opt.angle,time,age,approach,reduced);
    if(approach>0 && approach<1 && s.dir!==3){
      // Let the last piece of fruit disappear between the lips.
      const reach=Math.max(1,p+.93)-.66*approach*approach;
      const tx=x(s.body[0])+.5+reach*dx[s.dir];
      const ty=y(s.body[0])+.5+reach*dy[s.dir]+.4*Math.sin(approach*Math.PI*.63)*Math.abs(dx[s.dir]);
      blit(c,art.fruit[s.gold?1:0],wrap(tx),wrap(ty),.585*(1-approach)**1.35);
    }
    if(!reduced && opt.previousEffect){
      const earlier=time-opt.previousEffect.t;
      if(earlier<610)burst(c,art,opt.previousEffect,earlier);
    }
    if(age<610)burst(c,art,effect,age);
    c.restore();
  }
  return {skins,apple,star,face,logo,board,render};
})();
