'use strict';
const LumoView=(()=>{
  const {clamp,active,mix}=Trail;
  const {shape,oval,star,shine,glow,ink}=Brush;
  const $=id=>document.getElementById(id);
  const fx=$('fx'),c=fx.getContext('2d'),sky=$('sky'),dusk=$('dusk');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s,style,v={},lastFloor=0,slow=0,pixelLimit=2,particles=[];
  function resize(){
    const W=fx.clientWidth,H=fx.clientHeight;
    if(!W||!H||!s)return;
    const w=Math.max(s.index>=7?13:10.9,Math.min(31,W/H*11.6)),h=w*H/W;
    Object.assign(v,{W,H,w,h,k:W/w});
    const ratio=Math.min(pixelLimit,devicePixelRatio||1,Math.sqrt(2800000/(W*H)));
    fx.width=Math.round(W*ratio);fx.height=Math.round(H*ratio);
    c.setTransform(fx.width/W,0,0,fx.height/H,0,0);ink(c);
  }
  function clear(){
    Garden.clear();particles=[];s=null;
  }
  function start(game,look){
    clear();s=game;style=look;v.shade=Number(s.night);
    $('stage').classList.toggle('cloudland',!!s.level.sky);
    const washes=['transparent','#ff9d7938','#807de72b','#c7ff9e2e','#ee826e47',
      '#9783f842','#4dbbf440','#ffe5e44d','#ff993a52','#da76f534','#ff945361','#6414523b'];
    sky.style.setProperty('--wash',washes[s.index%12]||'transparent');
    slow=0;pixelLimit=2;lastFloor=s.y;resize();render(0,true);
  }
  function burst(e){
    if(e.type==='respawn'){lastFloor=s.y;v.snap=true}
    if(reduced||e.type==='respawn')return;
    const dust=['land','jump','double'].includes(e.type);
    const tone=dust?'#fff4cf':e.type==='gem'?'#77ffff':e.type==='phase'||e.type==='fall'?'#ddbfff':'#ffea67';
    const amount=dust?6:e.type==='gem'?9:25;
    for(let i=0;i<amount;i++){
      const a=i*2.4,vel=(dust?1.7:4.2)*(.3+Math.random());
      particles.push({x:e.x,y:e.y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel+2,
        tint:i%3?tone:'#ffffff',time:0,life:dust?.29:.56,size:dust?8:15});
    }
  }
  function backdrop(){
    const t=reduced?0:s.time;
    if(v.shade>.004){
      c.save();c.globalAlpha=v.shade;
      const x=v.W*.78-v.x*.58,y=v.H*.224,k=Math.min(v.W,v.H)/750;
      c.translate(x,y);c.scale(k,k);
      glow(c,0,0,107,'#ffeb96');
      shape(c,'M11-44A45 45 0 1 0 40 17A40 40 0 0 1 11-44','#fff5c4');
      shine(c,25,-19,7);c.restore();
      c.globalAlpha=v.shade;
      for(let i=1;i<49;i++){
        shine(c,(i*.3897%1)*v.W,(i*.6045%1)*v.H*.61,1.8+Math.sin(t*1.8+i),'#fffadd');
      }
      c.globalAlpha=1;
    }
    if(reduced)return;
    if(s.level.sky){
      for(let i=0;i<17;i++){
        const k=v.k/100;
        c.save();c.translate(((i*.261+t*.024-v.x*.012)%1+1)%1*v.W,(i*.73+t*.07)%1*v.H);
        c.scale(k,k);c.rotate(t+i*1.71);
        shape(c,'M0 10Q-15-6-1-10L1-6 6-9Q15-3 0 10Z',s.night?'#ffd2e2a0':'#ff94adad');
        c.restore();
      }
    }
    for(let i=0;i<24;i++){
      const x=((i*.75+i*i*.053-t*.016-v.x*.012)%1+1)%1*v.W,y=(i*.471%1)*v.H+v.k*.36*Math.sin(t+i);
      const r=v.k*(.025+.014*Math.sin(i+t*2.4));
      oval(c,x,y,r,r,s.night?'#ffeb82cc':'#fffeccbf');
    }
  }
  function actors(){
    const t=s.time;
    for(const f of s.foes){
      if(!f.alive||Math.abs(f.x-v.x)>v.w/2+1)continue;
      c.save();c.translate(f.x*100,-f.y*100);
      oval(c,0,46,47,7,'#381c434f');
      Fauna.shade(c,t+f.x*.1);c.restore();
    }
    const o=s.owl;
    if(o&&o.hits<3){
      c.save();c.translate(o.x*100,-o.y*100);
      if(o.charge)glow(c,0,0,190,'#ff4b90');
      if(s.level.sky){
        c.save();c.translate(0,-65);
        shape(c,'M-35 9L-57-44-21-24 0-56 23-24 57-44 35 9Z','#ffcf42','#713145',4);
        star(c,0,-26,14,'#fff8b2');c.restore();
      }
      Fauna.owl(c,t,s.level.sky?0x218997:undefined,o.rest,o.charge);c.restore();
      for(const w of s.waves){
        c.save();c.translate(w.x*100,-w.y*100);c.scale(Math.sign(w.v),1);
        glow(c,-10,0,94,'#ff70f5');
        shape(c,'M-11-34Q-46-24-103-35Q-77-11-56-5L-81-2Q-47 27-15 31Z','#fd70ca');
        oval(c,0,0,36,36,'#ac36b4','#ffb9e6',5);oval(c,3,-3,23,23,'#ff82f7');
        shine(c,4,-4,19);c.restore();
      }
    }
    if(!reduced&&s.ground>=0&&Math.abs(s.vx)>4){
      for(let i=0;i<4;i++){
        const f=(s.feet*.26+i*.25)%1;
        c.globalAlpha=(1-f)*.62;
        oval(c,(s.x-s.face*(.38+f*1.32))*100,-s.y*100-f*22,6+f*8,6+f*5,'#fff3ce');
      }
      c.globalAlpha=1;
    }
    if(s.ground>=0)oval(c,100*s.x,-100*s.y+4,69,10,'#40273054');
    c.save();c.translate(s.x*100,-s.y*100);
    if(s.fall)c.globalAlpha=clamp(s.fall*2.6);
    if(s.glide||s.lifted){
      for(const dir of [-1,1])for(let j=0;j<5;j++){
        shine(c,dir*(61+j*21),-46-6*j,10-j*1.56,'#fff993');
      }
    }
    Fauna.fox(c,style,s);
    if(style.pet){
      c.translate(-135*s.face,-189+13*Math.sin(t*3.4));c.scale(.32,.32);
      Fauna.owl(c,t,style.pet);
    }
    c.restore();
  }
  function effects(dt){
    for(const p of particles){
      p.time+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=11*dt;
      const radius=p.size*clamp(1-p.time/p.life);
      if(p.size<10)oval(c,p.x*100,-p.y*100,radius,radius*.8,p.tint);
      else star(c,p.x*100,-p.y*100,radius,p.tint);
    }
    if(particles.length)particles=particles.filter(a=>a.time<a.life);
  }
  function camera(dt,snap){
    const follow=snap?1:1-Math.exp(-9*dt);
    if(s.ground>=0)lastFloor=s.y;
    const offset=v.h*(v.h>v.w?.125:.188);
    const ty=Math.max(lastFloor,s.y-1.55)+offset;
    const left=v.w*.5-(v.w<14?.45:1.95),right=Math.max(left,s.end+3.25-v.w*.5);
    let tx=clamp(s.x+v.w*.182,left,right);
    if(s.owl)tx=clamp(s.x,Math.min(8.5,v.w*.5-.75),Math.max(8.5,17.75-v.w*.5));
    v.x=snap?tx:mix(v.x,tx,follow);
    v.y=snap?ty:mix(v.y,ty,follow*.85);
    v.shade=mix(v.shade,+s.night,follow);
    sky.style.transform='translateX('+(-21.6*clamp(v.x/s.end))+'%)';
    dusk.style.opacity=v.shade.toFixed(3);
  }
  function render(dt,instant=false){
    if(!s||!v.k)return;
    if(dt>.031&&dt<.14)slow++;else slow=Math.max(0,slow-1);
    if(slow>50&&fx.width>v.W){
      pixelLimit=Math.max(1,fx.width/v.W*.78);slow=0;resize();
    }
    camera(dt,instant||v.snap);v.snap=false;
    c.clearRect(0,0,v.W,v.H);
    c.save();c.translate(v.W/2-v.x*v.k,v.H/2+v.y*v.k);c.scale(v.k/100,v.k/100);
    const lo=v.x-v.w*.5,hi=v.x+v.w*.5;
    const visible=s.tiles.filter(p=>p.x+p.w>lo-3&&p.x<hi+3);
    for(const p of visible)Garden.platform(c,p,s,(v.h*.5-v.y+p.y)*100);
    if(v.shade>.005){
      c.globalCompositeOperation='source-atop';
      c.fillStyle='rgba(32,19,100,'+v.shade*.48+')';
      c.fillRect(lo*100,-(v.y+v.h*.5)*100,v.w*100,v.h*100);
      c.globalCompositeOperation='source-over';
    }
    for(const p of visible)Garden.landmark(c,p,s,!reduced);
    for(const o of s.items){
      if(o.taken||!active(o.t,s.night)||o.t.x+o.u<lo-1||o.t.x+o.u>hi+1)continue;
      Garden.loot(c,o,s.time);
    }
    actors();effects(dt);c.restore();
    // Keep the moon and fireflies behind the landscape, out of the night tint.
    c.save();c.globalCompositeOperation='destination-over';backdrop();c.restore();
  }
  return {start,clear,resize,render,burst};
})();
