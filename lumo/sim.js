'use strict';
const Trail=(()=>{
  const levels=typeof module==='undefined'?Valley:require('./levels.js');
  const dt=1/120;
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  const active=(p,night)=>p.tag.includes('n')?night:p.tag.includes('d')?!night:true;
  const windX=p=>p.x+p.w-.92;
  const flag=p=>p.x+Math.min(1.8,p.w*.4);
  function spawn(s){
    const b=s.tiles[s.check];
    Object.assign(s,{x:s.check?flag(b):2,y:b.y,vx:0,vy:0,face:1,ground:b.id,coyote:.12,
      airborne:false,glide:false,buffer:0,immune:1,fall:0,feet:0,squash:0,boost:false,lifted:false,leaveWind:false});
    if(s.owl){s.waves=[];s.owl.time=0;s.owl.rest=false}
  }
  function create(index,save={}){
    if(!save||typeof save!=='object')save={};
    const level=levels[index],tiles=[],items=[],foes=[];
    const s={level,index,tiles,items,foes,time:0,night:index>=2&&!level.boss&&typeof save.night==="boolean"?save.night:!!level.night,check:0,events:[],
      won:false,falls:0,waves:[],owl:null,currents:[],phaseCooldown:0};
    function add(t,type,u,h,id){
      const uid=type+id;
      items.push({t,type,u,h,id,uid,taken:Array.isArray(save.items)&&save.items.includes(uid)});
    }
    level.path.forEach(([x,w,y,tag=''],id)=>{
      const p={id,x,w,y,tag,baseX:x,baseY:y,dx:0,dy:0};
      tiles.push(p);
      if(tag.includes('w'))s.currents.push(p);
      if(tag.includes('g')){s.gate=p;s.end=x+w-1.8}
      if(tag.includes('f')&&id===save.check)s.check=id;
      if(tag.includes('e'))foes.push({p,x:x+w*.5,y:y+.46,alive:true});
      if(level.boss)return;
      const star=level.stars.indexOf(id);
      if(star!==-1)add(p,'star',w*.5,level.cache===id?1.54:1.16,star);
      if(id===level.cache)add(p,'chest',w*.5,.4,0);
      if(star===-1&&id!==level.cache){
        const start=id===0?3.7:tag.includes('f')?2.8:.85;
        const stop=w-(tag.includes('g')?3:tag.includes('s')?1.7:tag.includes('w')?2.05:.6);
        for(let u=start;u<stop;u+=1.27)add(p,'gem',u,.82,items.length);
      }
    });
    if(level.boss)s.owl={x:11,y:4.4,time:0,hits:Number.isInteger(save.hits)?clamp(save.hits,0,3):0,rest:false};
    spawn(s);return s;
  }
  function snapshot(s){
    return {check:s.check,night:s.night,items:s.items.filter(o=>o.taken).map(o=>o.uid),hits:s.owl?.hits||0};
  }
  function emit(s,type,x=s.x,y=s.y+1,extra={}){
    s.events.push({type,x,y,...extra});
  }
  function fail(s){
    if(s.fall||s.won)return;
    s.falls++;s.fall=.48;emit(s,'fall');
  }
  function changeLight(s){
    if(s.index<2||s.owl||s.phaseCooldown>0||s.fall||s.won)return false;
    s.night=!s.night;s.phaseCooldown=.35;
    emit(s,'phase');return true;
  }
  function owlStep(s,prevY){
    const o=s.owl;
    if(o.hits===3)return;
    const last=o.time;
    o.time+=dt;
    const t=o.time;
    const aim=o.hits===1?5:11.5,high=4.05+.24*Math.sin(3*t);
    o.x=mix(o.from??11,aim,ease(clamp(t/.96)));
    const delay=s.level.sky?1.52:0;
    o.y=mix(high,.85,ease(clamp((t-delay-2.15)/.67)));
    o.rest=t>2.7+delay;
    const burst=delay&&t>delay?delay:0;
    o.charge=t-burst>.45&&t-burst<1.46;
    if(last-burst<.65&&t-burst>=.65)emit(s,'warn',o.x,o.y);
    if(last-burst<1.46&&t-burst>=1.46){
      const direction=s.x<o.x?-1:1;
      s.waves.push({x:o.x,y:.42,v:direction*(4.8+.6*o.hits)});
      emit(s,'wave',o.x,o.y);
    }
    for(const wave of s.waves){
      wave.x+=wave.v*dt;
      if(!s.immune&&Math.abs(wave.x-s.x)<.56&&s.y<.65)fail(s);
    }
    s.waves=s.waves.filter(w=>w.x>0&&w.x<17);
    if(o.rest&&Math.abs(s.x-o.x)<1.12&&s.vy<=0&&prevY>=o.y+.82&&s.y<=o.y+.82&&!s.fall){
      o.hits++;o.rest=false;o.from=o.x;o.time=-.86;s.vy=11;s.airborne=false;s.immune=.9;
      s.waves=[];emit(s,'seal',o.x,o.y+1.2,{star:o.hits-1});
      if(o.hits===3)emit(s,'open',s.end,2);
    }else if(t>6.9+delay){o.time=0;o.rest=false}
  }
  function step(s,input={}){
    if(s.won)return;
    if(s.fall>0){
      s.fall-=dt;
      if(s.fall<=0){spawn(s);emit(s,'respawn')}
      return;
    }
    s.time+=dt;
    s.immune=Math.max(0,s.immune-dt);
    s.squash=Math.max(0,s.squash-dt);
    s.phaseCooldown=Math.max(0,s.phaseCooldown-dt);
    if(input.phase)changeLight(s);
    for(const p of s.tiles){
      if(!p.tag.includes('x')&&!p.tag.includes('y'))continue;
      const offset=Math.sin(s.time*1.48+p.id)*.99;
      const x=p.baseX+(p.tag.includes('x')?offset:0),y=p.baseY+(p.tag.includes('y')?offset:0);
      p.dx=x-p.x;p.dy=y-p.y;p.x=x;p.y=y;
      if(s.ground===p.id){s.x+=p.dx;s.y+=p.dy}
    }
    const dir=clamp(input.move||0,-1,1);
    if(dir)s.face=Math.sign(dir);
    const acc=dir?39:s.ground>=0?54:33;
    s.vx+=clamp(dir*6.3-s.vx,-acc*dt,acc*dt);
    s.x=clamp(s.x+s.vx*dt,.38,s.gate.x+s.gate.w-.35);
    if(s.ground>=0){
      const p=s.tiles[s.ground];
      s.feet+=Math.abs(s.vx)*dt*3.7;
      if(!active(p,s.night)||s.x<p.x-.19||s.x>p.x+p.w+.19)s.ground=-1;
    }
    s.coyote=s.ground>=0?.12:Math.max(0,s.coyote-dt);
    s.buffer=input.jump?.135:Math.max(0,s.buffer-dt);
    const floor=s.tiles[s.ground];
    const flower=floor?.tag.includes('s')&&Math.abs(s.x-(floor.x+floor.w-.85))<.62;
    const jump=s.buffer&&(s.coyote||(s.index>=4&&!s.airborne));
    if(flower||jump){
      const second=!flower&&!s.coyote;
      s.vy=flower?16.9:second?11.1:11.75;
      s.boost=!!flower;s.airborne=second;s.ground=-1;s.buffer=s.coyote=0;
      emit(s,flower?'spring':second?'double':'jump',s.x,s.y+.12);
    }
    // Updrafts hold the fox near their crest until the player steers out.
    // Walking through at full speed also clears the first introductory gap.
    if(s.lifted&&jump)s.leaveWind=true;
    const wind=!s.leaveWind&&s.currents.find(p=>Math.abs(windX(p)-s.x)<1.15&&s.y>=p.y-.25&&s.y<p.y+4.9);
    if(wind){
      if(!s.lifted)emit(s,'wind',s.x,s.y+.22);
      s.ground=-1;s.coyote=0;s.boost=false;s.airborne=false;
      s.vy=clamp((wind.y+4.85-s.y)*6,0,10.8);
    }
    s.lifted=!!wind;
    if(s.leaveWind&&s.vy<=0)s.leaveWind=false;
    const prevY=s.y;
    s.glide=s.index>=7&&s.ground<0&&s.vy<0&&!!input.hold;
    if(s.ground<0){
      const gravity=s.vy>0&&!input.hold&&!s.boost?43:27;
      if(!wind)s.vy=Math.max(s.glide?-3.25:-19,s.vy-gravity*dt);
      s.y+=s.vy*dt;
      // One-way platforms catch the feet only when crossing downwards.
      let landing=null;
      for(const p of s.tiles){
        if(s.x<p.x-.19||s.x>p.x+p.w+.19||!active(p,s.night))continue;
        if(s.vy<=0&&prevY>=p.y-p.dy-.018&&s.y<=p.y&&(!landing||landing.y<p.y))landing=p;
      }
      if(landing){
        if(s.vy<-3){emit(s,'land',s.x,landing.y);s.squash=.13}
        s.ground=landing.id;s.y=landing.y;s.vy=0;s.airborne=s.boost=s.glide=false;
      }
    }
    for(const p of s.tiles){
      if(p.id>s.check&&p.tag.includes('f')&&s.x>=flag(p)-.4&&s.x<=p.x+p.w+1&&s.y>=p.y-.15){
        s.check=p.id;emit(s,'flag',flag(p),p.y+1.4);
      }
    }
    for(const f of s.foes){
      if(!f.alive)continue;
      f.x=f.p.x+f.p.w*.5+Math.sin(s.time*1.55+f.p.id)*(f.p.w*.5-.72);
      if(Math.abs(f.x-s.x)>.69||s.y>f.y+.44||s.y<f.p.y-.25)continue;
      if(s.vy<0&&prevY>=f.y+.34){
        f.alive=false;s.vy=9.45;s.ground=-1;s.airborne=false;
        emit(s,'bounce',f.x,f.y);
      }else if(!s.immune)fail(s);
    }
    if(s.owl)owlStep(s,prevY);
    if(s.y< -4.5)fail(s);
    if(s.fall)return;
    for(const o of s.items){
      if(o.taken||!active(o.t,s.night))continue;
      const x=o.t.x+o.u,y=o.t.y+o.h;
      if(Math.abs(s.x-x)<(o.type==='gem'?.57:.78)&&s.y<=y+.5&&s.y+1.4>y-.35){
        o.taken=true;emit(s,o.type,x,y,{id:o.id,uid:o.uid});
      }
    }
    if(s.x>=s.end-.35&&s.y>=s.gate.y-.12&&s.y<=s.gate.y+3.2&&(!s.owl||s.owl.hits===3)){
      s.won=true;emit(s,'win');
    }
  }
  return {levels,dt,clamp,mix,flag,windX,active,create,step,changeLight,snapshot};
})();
if(typeof module!=='undefined')module.exports=Trail;
