'use strict';
const Panorama=(()=>{
  const {WIDTH,HEIGHT,BASE,clamp,ease,top,progress,alignment}=Hoist;
  const {gradient,box,oval,poly,line,glint,local,ink,navy,milk,yellow}=Pencils;
  const canvas=document.querySelector('#city'),c=canvas.getContext('2d');
  const sea=document.querySelector('#sea'),space=document.querySelector('#space');
  const sunset=document.querySelector('#sunset'),dusk=document.querySelector('#dusk');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w=0,h=0,k=1,loadHeight=0,sling=1,ratio=2,slow=0,particles=[],age=0,lastSky=-1;
  function resize(){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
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
  function landing(e){
    if(reduced)return;
    for(let i=0;i<(e.perfect?38:14);i++){
      const d=i%2?1:-1;
      particles.push({d,x:d*e.w*.45,y:HEIGHT,vx:d*(25+Math.random()*130),vy:-40-Math.random()*(e.perfect?206:95),
        a:0,r:2+Math.random()*4,tint:e.perfect?[yellow,'#74ffe2','#fff','#ff795e'][i%4]:milk});
    }
    if(!e.perfect&&!e.rescue){
      const cut=e.previous.w-e.w;
      if(cut>2){
        const d=Math.sign(e.x-e.previous.x);
        particles.push({d,x:d*(e.w+cut)*.5,y:HEIGHT/2,vx:d*72,vy:0,a:0,cut});
      }
    }
  }
  function effects(dt,y){
    for(const f of particles){
      f.a+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*(f.cut?1410:545);
      local(c,f.x,y+f.y);c.rotate(f.a*f.d*5);
      c.globalAlpha=clamp(1-f.a/.78);
      if(f.cut){
        box(c,-f.cut/2,-31,f.cut,62,2,'#e99a65',navy,1.5);
        box(c,-f.cut/2,-32,f.cut,8,2,milk,navy,1.3);
        if(f.cut>21)box(c,-f.cut*.3,-14,f.cut*.6,31,2,'#669bba',navy,2);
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
  function atmosphere(t,level){
    const space=clamp((level-15)/8),night=clamp((level-6)/5);
    if(space<1){
      for(let i=0;i<6;i++){
        const x=(t*(i%2?4:7)+w*(i*.314+.4))%(w+300)-150;
        const y=((i*.197+.31+level*.034)%1)*h*.93;
        clouds(x,y,.56+(i%3)*.32,(1-space)*(.32-night*.19));
      }
      if(level<12){
        const x=w*(w<h?.22:.185)+w*.039*Math.sin(t*.23);
        CityArt.balloon(c,x,h*(.344+Math.sin(t*.56)*.024),w<h?.68:.85);
        for(let i=0;i<5;i++){
          const u=(t*12+w*.78)%(w+180)-84+i*18,v=h*.285+Math.abs(i-2)*9;
          const a=4*Math.sin(t*4+i*.37);
          poly(c,[u-7,v-a,u,v+2,u+7,v-a],null,'#174571a8',1.8);
        }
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
      CityArt.satellite(c,w*.84+w*.06*Math.sin(t*.28),h*.39+Math.cos(t*.65)*23,.85,t);
      const x=(t*127)%(w+480)-130;
      line(c,x,h*.63-x*.21,x+116,h*.63-x*.21-24,'#c7ffff5e',3);
      glint(c,x,h*.63-x*.21,7);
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
    const w=top(s).w,a=alignment(s);
    const outside=a.miss||a.rescue;
    const tone=a.perfect?'#34ffc1':outside?(a.rescue?'#67fff2':'#ff6c55'):'#fffad7';
    c.save();c.setLineDash([6,7]);
    for(const d of [-1,1])line(c,s.loadX+d*w*.5,y,s.loadX+d*w*.5,roof,outside||a.perfect?tone:'#fffef1cf',outside?3:2);
    c.setLineDash([]);
    if(outside){
      box(c,s.loadX-w/2,roof-6,w,6,2,tone,navy,1.5);
      if(a.miss){
        oval(c,s.loadX,roof-22,12,12,tone,navy,2);
        for(const d of [-1,1])line(c,s.loadX-4,roof-22-d*4,s.loadX+4,roof-22+d*4,milk,2.6);
      }
    }else{
      const m=Math.min(a.w,w);
      box(c,a.x-m/2,roof-5,m,6,3,tone,a.perfect?'#037774':navy,1.25);
    }
    if(a.perfect){
      c.fillStyle='#8fffd343';c.fillRect(top(s).x-w/2,y,w,roof-y);
      for(const d of [-1,1])glint(c,top(s).x+d*w/2,roof,11);
    }
    c.restore();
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
    if(ground<h+120){
      local(c,w/2-cameraX,ground);
      CityArt.street(c,w+2*Math.abs(cameraX)+28,night,t);
      c.restore();
    }
    local(c,w/2-cameraX,0);
    const yTop=roof-(1-fraction)*HEIGHT;
    for(const b of s.stack){
      const y=yTop+(s.n-b.id)*HEIGHT;
      if(y>h+4)continue;
      CityArt.floor(c,b.x,y,b.w,b.id,style,night,t);
    }
    if(s.phase==='swing'||s.phase==='drop'){
      const drop=s.phase==='drop',motion=drop?p*p:0;
      const y=start+(roof-HEIGHT-start)*motion;
      let x=s.loadX;
      if(drop&&!s.hit.miss){
        const offset=Math.sign(x-base.x)*Math.max(0,base.w-s.hit.w);
        x+=(base.x+offset-x)*(s.hit.rescue?ease(p):motion);
      }
      if(!drop)guide(s,roof,start+HEIGHT);
      if(!drop||p<.85)CityArt.rig(c,s.loadX,start-(drop?p*p*start:0),base.w,drop?1-p:1,sling);
      CityArt.floor(c,x,y,base.w,s.n+1,style,night,t);
    }else if(settling){
      const show=clamp((p-.32)/.68);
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
  function clear(){particles=[]}
  return {resize,render,landing,clear};
})();
