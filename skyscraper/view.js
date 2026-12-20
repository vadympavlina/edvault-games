'use strict';
const Panorama=(()=>{
  const {WIDTH,HEIGHT,BASE,clamp,ease,top,progress,alignment}=Hoist;
  const {gradient,box,oval,poly,line,glint,local,ink,navy,milk,yellow}=Pencils;
  const canvas=document.querySelector('#city'),c=canvas.getContext('2d');
  const sea=document.querySelector('#sea'),space=document.querySelector('#space');
  const sunset=document.querySelector('#sunset'),dusk=document.querySelector('#dusk');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w=0,h=0,k=1,loadHeight=0,sling=1,ratio=2,slow=0,particles=[],age=0,lastSky=-1;
  // Bake the skyline's street once per size. Traffic and pedestrians stay live.
  const shore=document.createElement('canvas');
  let roadWidth=0,roadScale=1,afterDark=false;
  function promenade(cameraX,ground,night,t){
    if(roadWidth<w+2*Math.abs(cameraX)+4||afterDark!==night){
      roadWidth=w+2*Math.abs(cameraX)+272;
      roadScale=Math.min(canvas.width/w,2,4096/roadWidth);
      shore.width=Math.ceil(roadWidth*roadScale);shore.height=Math.ceil(256*roadScale);
      const g=shore.getContext('2d');ink(g);
      g.scale(roadScale,roadScale);g.translate(roadWidth/2,154);afterDark=night;
      CityArt.street(g,roadWidth,night);
    }
    local(c,w/2-cameraX,ground);
    c.drawImage(shore,-roadWidth/2,-154,shore.width/roadScale,shore.height/roadScale);
    CityArt.pedestrians(c,w+36,t);
    c.restore();
  }
  function resize(){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
    roadWidth=0;
    k=Math.min(W/510,H/625);
    w=W/k;h=H/k;
    // Keep the moving hook clear of the counter on short landscape screens.
    sling=clamp((h-425)/285,.66,1);
    loadHeight=Math.max(.295*h,(H<560?83:132)/k+104*sling);
    loadHeight=Math.min(h*.35,loadHeight);
    const scale=Math.min(ratio,devicePixelRatio||1,Math.sqrt(2600000/(W*H)));
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ink(c);
    document.documentElement.style.setProperty('--prompt',((h-82-BASE+h*.404+HEIGHT)*k/2)+'px');
  }
  function sky(level){
    if(level===lastSky)return;
    lastSky=level;
    const blend=(a,b)=>ease(clamp((level-a)/(b-a)));
    sea.style.transform='translateY('+Math.min(55,level*3)+'%)';
    sunset.style.opacity=String(blend(2,6)*(1-blend(6,11)));
    dusk.style.opacity=String(blend(6,12)*.85);
    space.style.opacity=String(blend(15,24));
  }
  function landing(e,id,style){
    if(reduced)return;
    for(let i=0;i<(e.perfect?38:14);i++){
      const d=i%2?1:-1;
      particles.push({d,x:d*e.w*.45,y:HEIGHT,vx:d*(25+Math.random()*130),vy:-40-Math.random()*(e.perfect?206:95),
        a:0,r:2+Math.random()*4,tint:e.perfect?[yellow,'#74ffe2','#fff','#ff795e'][i%4]:milk});
    }
    if(!e.perfect&&!e.rescue){
      const cut=e.previous.w-e.contact;
      const d=e.direction;
      if(cut>2)particles.push({d,x:e.contactX-e.x+d*e.previous.w/2,y:HEIGHT/2,
        vx:d*74,vy:0,a:0,cut,original:e.previous.w,id,style,night:id>=10});
    }
  }
  function effects(dt,y){
    for(const f of particles){
      f.a+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*(f.cut?1410:545);
      local(c,f.x,y+f.y);c.rotate(f.a*f.d*5);
      c.globalAlpha=clamp(1-f.a/.78);
      if(f.cut){
        // Clip the original façade so the detached piece keeps its own design.
        c.beginPath();c.rect(-f.cut/2,-HEIGHT/2,f.cut,HEIGHT);c.clip();
        CityArt.floor(c,-f.d*(f.original-f.cut)/2,-HEIGHT/2,f.original,f.id,f.style,f.night,0,true);
      }else if(f.r>4)glint(c,0,0,f.r*1.7,f.tint);
      else oval(c,0,0,f.r,f.r*.76,f.tint);
      c.restore();
    }
    if(particles.length)particles=particles.filter(f=>f.a<.78);
  }
  function clouds(x,y,scale,alpha){
    local(c,x,y,scale);c.globalAlpha=alpha;
    c.beginPath();
    c.moveTo(-84,8);
    c.bezierCurveTo(-86,-8,-72,-16,-56,-13);
    c.bezierCurveTo(-50,-30,-34,-28,-28,-24);
    c.bezierCurveTo(-18,-69,36,-65,39,-28);
    c.bezierCurveTo(58,-33,65,-16,65,-10);
    c.bezierCurveTo(92,-14,102,15,72,16);
    c.quadraticCurveTo(-48,25,-84,8);
    c.fillStyle=gradient(c,-57,18,'#fffde8','#fffefa','#c5efff');c.fill();c.restore();
  }
  function daylight(level){
    const sun=level<9;
    const alpha=sun?clamp((level-1)/2)*clamp((9-level)/2):clamp((level-9)/2)*clamp((19-level)/3);
    if(!alpha)return;
    const x=w*(sun?.77:.2),y=h*(sun?.24+level*.045:.26+(level-9)*.017);
    local(c,x,y,Math.min(1,w/750));c.globalAlpha=alpha;
    const halo=c.createRadialGradient(0,0,15,0,0,130);
    halo.addColorStop(0,sun?'#ffec83dc':'#8bfff7aa');
    halo.addColorStop(1,sun?'#ffb65f00':'#72baff00');
    oval(c,0,0,130,130,halo);
    if(sun){
      oval(c,0,0,44,44,'#fff7ba');
      for(let i=-1;i<=3;i++)box(c,-65+i*7,11+i*9,109-i*12,3,1,'#ffab728c');
    }else{
      c.beginPath();c.moveTo(8,-39);c.bezierCurveTo(-44,-47,-63,37,-2,41);
      c.quadraticCurveTo(24,44,36,15);c.bezierCurveTo(-2,28,-21,-22,8,-39);
      c.fillStyle='#fff2bd';c.fill();glint(c,19,-20,9);glint(c,29,-4,4);
    }
    c.restore();
  }
  function atmosphere(t,level){
    daylight(level);
    const space=clamp((level-15)/8),night=clamp((level-6)/5);
    if(space<1){
      for(let i=0;i<6;i++){
        const x=(t*(i%2?4:7)+w*(i*.314+.4))%(w+300)-150;
        const y=((i*.197+.31+level*.034)%1)*(h+140)-50;
        clouds(x,y,.56+(i%3)*.32,(1-space)*(.32-night*.19));
      }
      if(level<9){
        c.save();c.globalAlpha=clamp((9-level)*.6);
        const x=w*(w<h?.15:.185)+w*.039*Math.sin(t*.23);
        CityArt.balloon(c,x,h*((.344-(w<h?.139*clamp(level):0))+Math.sin(t*.56)*.024),w<h?.62:.85);
        for(let i=0;i<5;i++){
          const u=(t*12+w*.78)%(w+180)-84+i*18,v=h*.285+Math.abs(i-2)*9;
          const a=4*Math.sin(t*4+i*.37);
          poly(c,[u-7,v-a,u,v+2,u+7,v-a],null,'#174571a8',1.8);
        }
        c.restore();
      }
    }
    if(level>8){
      const n=Math.min(1,(level-8)*.34);
      c.save();
      for(let i=0;i<50;i++){
        c.globalAlpha=n*(.58+Math.sin(i+t*2)*.33);
        glint(c,(i*.269%1)*w,(i*.437%1)*h*.86,1+i%4);
      }
      c.restore();
    }
    if(level>=21){
      c.save();c.globalAlpha=clamp(level-21);
      CityArt.satellite(c,w*.84+w*.06*Math.sin(t*.28),h*.39+Math.cos(t*.65)*23,.85,t);
      const x=(t*127)%(w+480)-130;
      line(c,x,h*.63-x*.21,x+116,h*.63-x*.21-24,'#c7ffff5e',3);
      glint(c,x,h*.63-x*.21,7);c.restore();
    }
    if(level>12&&level<21&&!reduced){
      c.save();c.globalAlpha=Math.min(1,level-12,(21-level)*.6);
      for(let i=1;i<=76;i++){
        const y=(i*.271*h+t*459)%h,x=((i*.391*w+t*53)%w);
        line(c,x,y,x-3,y-17,'#daffff68',1.4);
      }
      c.restore();
    }
  }
  function guide(s,roof,y){
    const b=top(s),a=alignment(s),x=s.loadX;
    const tone=a.perfect?'#40ffbe':a.rescue?'#71faff':a.miss?'#ff735f':'#ffdc58';
    const outside=a.miss||a.rescue;
    c.save();
    const left=x-b.w/2;
    const beam=gradient(c,y,roof,tone+'04',tone+'11',tone+(a.perfect?'77':'40'));
    c.fillStyle=beam;c.fillRect(left,y,b.w,roof-y);
    c.setLineDash([6,7]);
    for(const d of [-1,1]){
      const xx=x+d*b.w/2;
      line(c,xx,y,xx,roof,'#0b31594d',4);
      line(c,xx,y,xx,roof,outside||a.perfect?tone:'#fffbea',2);
    }
    c.setLineDash([]);
    // Show both the supported segment and the exact excess in a contrasting colour.
    if(!a.perfect&&!outside){
      const cut=b.w-a.contact;
      const edge=a.direction>0?b.x+b.w/2:left;
      box(c,edge,roof-6,cut,6,2,'#ff8267',navy,1.4);
    }
    if(outside){
      box(c,left,roof-7,b.w,7,3,tone,navy,1.6);
    }else{
      box(c,a.contactX-a.contact/2,roof-7,a.contact,7,3,tone,navy,1.6);
    }
    if(a.miss||a.rescue||a.perfect){
      const centre=outside?x:b.x;
      const v=roof-26;
      oval(c,centre,v,14,14,tone,navy,2.4);
      if(a.miss){
        for(const d of [-1,1])line(c,centre-5,v-5*d,centre+5,v+5*d,navy,3.3);
      }else if(a.rescue){
        poly(c,[centre-7,v-5,centre,v-8,centre+7,v-5,centre+6,v+3,centre,v+9,centre-6,v+3],navy);
      }else{
        poly(c,[centre-6,v,centre-1,v+5,centre+7,v-5],null,navy,3.7);
        for(const d of [-1,1])glint(c,b.x+d*b.w/2,roof,10);
      }
    }else{
      // The green centre marks are always visible, including against light clouds.
      poly(c,[b.x-9,roof-20,b.x,roof-10,b.x+9,roof-20],'#53ffc5',navy,2);
    }
    c.restore();
  }
  function touchDown(s,b,p,y,style,night,t){
    const a=s.hit;
    const stretch=ease(clamp(p/.51));
    const x=a.rescue?b.x:a.contactX+(b.x-a.contactX)*stretch;
    const width=a.rescue?b.w:a.contact+(b.w-a.contact)*stretch;
    const squash=1-.11*Math.sin(p*10)*Math.pow(1-p,3);
    local(c,x,y+HEIGHT);
    c.scale(Math.max(.01,width/b.w),squash);
    CityArt.floor(c,0,-HEIGHT,b.w,b.id,style,night,t);
    c.restore();
    if(a.perfect||a.rescue){
      c.save();
      c.globalAlpha=1-p;
      const color=a.rescue?'#5bedff':a.grow?'#ffe060':'#75ffe1';
      const gap=14*ease(p);
      box(c,x-width/2-gap,y-gap,width+2*gap,HEIGHT+2*gap,6+gap,color+'2a',color,4);
      for(const d of [-1,1])glint(c,x+width*d*.5,y+HEIGHT*(1-p),10+6*p);
      c.restore();
    }
  }
  function render(s,style,dt){
    if(!w)resize();
    if(dt>.031&&dt<.12)slow++;else slow=Math.max(0,slow-1);
    if(slow>38&&canvas.width>canvas.clientWidth){
      ratio=Math.max(1,canvas.width/canvas.clientWidth*.78);slow=0;resize();
    }
    age+=dt;
    const t=reduced?0:age,settling=s.phase==='settle',p=progress(s);
    const fraction=settling?ease(p):1;
    const level=s.n-1+fraction,base=top(s);
    const previous=settling?s.stack[s.stack.length-2]:base;
    const cameraX=base.x+(previous.x-base.x)*(1-fraction);
    const rise=Math.min((h-82-BASE)-h*.607,level*HEIGHT);
    const roof=h-82-BASE-rise;
    const start=s.n===0?h*.404:loadHeight;
    const ground=roof+BASE+level*HEIGHT;
    c.clearRect(0,0,w,h);
    sky(level);atmosphere(t,level);
    const night=level>=9;
    if(ground<h+154)promenade(cameraX,ground,night,t);
    local(c,w/2-cameraX,0);
    const yTop=roof-(1-fraction)*HEIGHT;
    for(const b of s.stack){
      const y=yTop+(s.n-b.id)*HEIGHT;
      if(y>h+4)continue;
      if(b===base&&settling&&!reduced)touchDown(s,b,p,y,style,night,t);
      else CityArt.floor(c,b.x,y,b.w,b.id,style,night,t);
    }
    if(s.phase==='swing'||s.phase==='drop'){
      const drop=s.phase==='drop',motion=drop?p*p:0;
      const y=start+(roof-HEIGHT-start)*motion;
      const x=drop?Hoist.fallingX(s,p):s.loadX;
      if(drop&&s.hit.rescue){
        box(c,x-base.w/2-5,y-5,base.w+10,HEIGHT+10,12,'#61fff343','#6af8ff',4);
      }
      if(!drop)guide(s,roof,start+HEIGHT);
      if(!drop||p<.85)CityArt.rig(c,s.loadX,start-(drop?p*p*start:0),base.w,drop?1-p:1,sling);
      CityArt.floor(c,x,y,base.w,s.n+1,style,night,t);
    }else if(settling){
      const show=clamp((p-.24)/.76);
      const yy=start-(1-ease(show))*(start+HEIGHT);
      const nextX=Hoist.position(s,0);
      CityArt.rig(c,nextX,yy,base.w,1,sling);
      CityArt.floor(c,nextX,yy,base.w,s.n+1,style,night,t);
    }else if(s.phase==='miss'){
      local(c,s.loadX,roof-HEIGHT+p*p*h*.65);c.rotate(Math.sign(s.loadX-base.x)*p*.88);
      CityArt.floor(c,0,0,base.w,s.n+1,style,night,t);c.restore();
    }
    c.restore();
    if(ground<h+20){
      local(c,w/2,ground);CityArt.traffic(c,w,t);c.restore();
    }
    local(c,w/2+base.x-cameraX,0);effects(dt,yTop);c.restore();
  }
  // Use the same floor geometry as the run. A tall tower continues below the frame.
  function postcard(canvas,s,style,caption){
    const g=canvas.getContext('2d'),night=s.n>=9;
    const bg=new Image();
    function paint(){
      g.save();ink(g);
      g.fillStyle=gradient(g,0,630,'#2494ea','#bceffa');g.fillRect(0,0,1200,630);
      if(bg.naturalWidth)g.drawImage(bg,0,0,1200,630);
      const overlay=night?'#201c5ca8':s.n>=5?'#fc84516b':'#08375c0c';
      if(s.n<20){g.fillStyle=overlay;g.fillRect(0,0,1200,630)}
      const scale=Math.min(1.98,537/(Math.min(s.n,6)*HEIGHT+BASE));
      const highest=top(s);
      const roof=Math.max(122,550-(s.n*HEIGHT+BASE)*scale);
      const shown=s.stack.filter(b=>roof+(s.n-b.id)*HEIGHT*scale<635);
      const left=Math.min(...shown.map(b=>b.x-b.w/2));
      const right=Math.max(...shown.map(b=>b.x+b.w/2));
      const xScale=Math.min(scale,494/(right-left));
      const ground=roof+(s.n*HEIGHT+BASE)*scale;
      if(ground<=630){
        local(g,600,ground);CityArt.street(g,1200,night);g.restore();
      }
      local(g,903,roof);g.scale(xScale,scale);g.translate(-(right+left)*.5,0);
      for(const b of shown)CityArt.floor(g,b.x,(s.n-b.id)*HEIGHT,b.w,b.id,style,night,2);
      g.restore();
      const flag=903+(highest.x-(right+left)*.5)*xScale;
      line(g,flag,roof,flag,roof-79,navy,7);
      poly(g,[flag,roof-76,flag+82,roof-57,flag,roof-35],yellow,navy,4);
      oval(g,flag,roof-80,7,7,milk,navy,3);glint(g,flag+20,roof-57,9,navy);
      if(ground<=630){local(g,600,ground);CityArt.traffic(g,1200,3);g.restore()}
      local(g,320,170);g.rotate(-.045);g.drawImage(document.querySelector('#title'),-296,-65,592,130);g.restore();
      box(g,65,273,512,164,35,'#102d50ef',milk,6);
      g.textAlign='center';g.fillStyle='#ffda55';g.font='900 65px Rubik, sans-serif';
      g.fillText(caption,321,357,466);
      g.fillStyle=milk;g.font='700 28px Rubik, sans-serif';
      g.fillText(Hoist.zone(s.n)[1]+'  ·  '+Hoist.styles[style][0],321,405,456);
      g.restore();
    }
    paint();
    bg.onload=paint;
    bg.src=s.n>=20?'cosmos.webp':'harbor.webp';
  }
  function clear(){particles=[]}
  return {resize,render,landing,clear,postcard};
})();
