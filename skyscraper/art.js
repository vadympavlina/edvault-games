'use strict';
const Pencils=(()=>{
  const navy='#163657',milk='#fff7d9',yellow='#ffc239',dark='#102c4b';
  function gradient(c,y,z,...colors){
    const g=c.createLinearGradient(0,y,0,z);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function finish(c,fill,edge,width=2){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function box(c,x,y,w,h,r,...style){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(c,...style);
  }
  function oval(c,x,y,w,h,...style){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(c,...style);
  }
  function poly(c,pts,...style){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(style[0])c.closePath();finish(c,...style);
  }
  const line=(c,a,b,x,y,color,w)=>poly(c,[a,b,x,y],null,color,w);
  function glint(c,x,y,r,tint=milk){
    c.save();c.translate(x,y);c.scale(r,r);poly(c,[0,-1.25,.21,-.21,1,0,.21,.21,0,1.25,-.21,.21,-1,0,-.21,-.21],tint);c.restore();
  }
  function ink(c){c.lineJoin=c.lineCap='round'}
  function local(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s)}
  return {gradient,box,oval,poly,line,glint,local,ink,navy,milk,yellow,dark};
})();

const CityArt=(()=>{
  const {gradient,box,oval,poly,line,glint,local,ink,navy,milk,yellow,dark}=Pencils;
  const {WIDTH,HEIGHT,BASE}=Hoist;
  const styles=[
    {walls:['#ff9268','#38c8be','#ffca56','#81baff','#ff7672'],trim:'#fff2c9',band:'#29788b',edge:'#214467',glass:'#3289b5'},
    {walls:['#cf684a','#ae5547','#db8858','#b75b4e'],trim:'#ffd69a',band:'#384762',edge:'#242f47',glass:'#5195a2'},
    {walls:['#ffb0ba','#ffd4b2','#e39bcf','#f4bfc3'],trim:'#fff6d9',band:'#9d5575',edge:'#533458',glass:'#a783b9'},
    {walls:['#3c5678','#434c89','#526bb1'],trim:'#a3fbf8',band:'#263663',edge:'#121d4f',glass:'#26d4f5'}
  ];
  function shrub(c,x,y,k,flowers=false){
    local(c,x,y,k);
    for(const [u,v,r] of [[-6,0,5],[0,-4,7],[7,0,5]]){
      oval(c,u,v,r,r,'#197060');oval(c,u-1,v-2,r*.82,r*.74,'#7ac64c');
      oval(c,u-2,v-4,r*.54,r*.37,'#c8e959');
    }
    if(flowers)for(const [a,b] of [[-7,-4],[3,-7],[9,-2]])oval(c,a,b,2,2,'#ff5b72');
    c.restore();
  }
  function plant(c,x,y,k){
    local(c,x,y,k);shrub(c,0,-10,1);
    poly(c,[-9,-10,9,-10,6,0,-6,0],'#dd5a3f',navy,1.4);
    box(c,-10,-12,20,4,1,'#ffae70',navy,1.2);c.restore();
  }
  function panes(c,x,y,w,h,p,lit,arch){
    const curve=arch?[w*.46,w*.46,2,2]:[4,4,2,2];
    box(c,x-2,y-2,w+4,h+5,curve,p.trim,p.edge,1.1);
    box(c,x,y,w,h,curve,lit?gradient(c,y,y+h,'#ffb048','#ffef95','#ffae4c'):gradient(c,y,y+h,navy,p.glass,'#9de0df'),p.edge,1.8);
    c.save();c.clip();
    poly(c,[x+2,y+h,x+w-2,y,x+w+6,y,x+10,y+h],'#ffffff47');
    poly(c,[x-10,y+h,x+w-12,y,x+w-8,y,x-5,y+h],'#ffffff42');
    if(lit){
      for(const d of [-1,1]){
        const u=x+(d===1?w:0);
        poly(c,[u,y,u-d*w*.36,y,u-d*w*.12,y+.75*h,u-d*w*.25,y+h,u,y+h],'#d95e4ca6');
      }
      line(c,x+w/2,y,x+w/2,y+6,p.edge,1.2);
      oval(c,x+w/2,y+7,4,2,p.edge);
      const glow=c.createRadialGradient(x+w/2,y+10,0,x+w/2,y+10,h*.5);
      glow.addColorStop(0,'#fffbda');glow.addColorStop(1,'#ffd14b00');
      box(c,x,y,w,h,0,glow);
    }
    c.restore();line(c,x,y+h*.29,x+w,y+h*.29,p.edge,1.6);
  }
  function lobby(c,p,style,night){
    const w=WIDTH;
    box(c,-w/2,0,w,BASE,3,gradient(c,10,BASE,p.walls[2],'#ffecc0',p.walls[0]),navy,2);
    box(c,-110,7,220,15,0,'#c49065');
    for(const x of [-107,-43,30,94]){
      box(c,x,11,13,79,2,p.trim,'#85564a',1.4);
      box(c,x+8,12,5,76,0,'#b77756a1');
      box(c,x-2,77,17,17,2,p.band,navy,1.4);
    }
    for(const x of [-92,47]){
      panes(c,x,24,45,55,p,night,false);
      line(c,x+22,32,x+22,78,navy,2);
      box(c,x-3,78,51,5,1,p.trim,navy,1.4);
      for(let n=0;n<8;n++){
        box(c,x-3+6.5*n,22,6.8,13,[0,0,3,3],n%2?'#fff4cf':'#ff6650',navy,.65);
      }
      box(c,x-4,18,54,5,1,p.band,navy,1.5);
      shrub(c,x+21,74,1.08,true);box(c,x+4,74,34,6,2,'#c45f40',navy,1.4);
    }
    box(c,-28,26,56,70,[11,11,0,0],p.band,navy,2);
    for(const x of [-24,1]){
      panes(c,x+2,35,19,46,p,true,false);
      oval(c,x<0?-5:5,67,2.6,2.6,yellow,navy,1.2);
    }
    box(c,-41,13,82,22,6,'#7d422d',navy,2);
    box(c,-40,12,80,21,5,navy,yellow,1.8);
    for(const d of [-1,1]){
      for(let i=0;i<3;i++)oval(c,d*34,17+i*5,1.45,1.45,milk);
      box(c,d*36-2,49,5,13,2,'#ffef81',navy,1.3);
      box(c,d*36-4,47,9,3,1,navy);
    }
    c.fillStyle='#ffec9d';c.font='900 11.4px Rubik, sans-serif';c.textAlign='center';
    c.fillText(['ГОТЕЛЬ','ЛОФТ','САКУРА','ОРБІТА'][style],0,27);
    box(c,-34,90,68,6,2,'#b1d2d6',navy,1.6);
    for(const d of [-1,1])plant(c,d*43,96,1.26);
  }
  function drawFloor(c,id,w,style,night){
    const p=styles[style],left=-w/2,wall=p.walls[(id-1)%p.walls.length];
    if(!id)lobby(c,p,style,night);
    else{
      box(c,left+.8,2,w-1.6,HEIGHT-4,3,gradient(c,4,65,wall,p.trim,wall),p.edge,2);
      box(c,left+2,7,w-4,57,1,wall+'9b');
      box(c,left+2,5,w-4,10,0,'#50254132');
      box(c,w/2-8,6,6,55,0,'#50254132');
      box(c,left+2,7,4,56,0,'#fff1c169');
      if(style===1){
        for(let y=14;y<62;y+=8){
          line(c,left+2,y,w/2-2,y,'#ffebc368',.8);
          for(let x=left+5+(y%16);x<w/2-3;x+=20)line(c,x,y-7,x,y,'#ffebc369',1);
        }
      }else{
        for(let i=0;i<7;i++){
          const x=left+3+((i*47+id*6)%(w-15));
          box(c,x,10+((i*17+id*7)%49),9,3,1.4,i%2?'#ffe9c359':'#61285424');
        }
      }
      const cols=Math.max(1,Math.floor(w/41));
      for(let i=0;i<cols;i++){
        const x=(i+.5)*w/cols-w/2,lit=(night||(id+i)%7===4)&&((i+id)%5!==0);
        const balconies=(i+id)%3===1;
        const y=16,h=36,pw=Math.min(style===3?36:27,w/cols-13);
        panes(c,x-pw/2,y,pw,h,p,lit,style===2||(!style&&id%3===1));
        if(!balconies){
          line(c,x,18,x,y+h,p.edge,1.6);
          if((id+i)%2===0)shrub(c,x,53,.92,true);
        }
        box(c,x-pw*.5-3,53,pw+6,5,1,p.trim,p.edge,1.5);
        if(!style&&!balconies&&(id+i)%4===3){
          const span=pw+6;
          for(let a=0;a<5;a++){
            box(c,x-span/2+a*span/5,13,span/5,9,[1,1,3,3],a%2?'#fffcdd':'#f14b3e',navy,.75);
          }
        }
        if(style===1){
          box(c,x-pw/2-2,12,pw+4,3,1,p.band,navy,.9);
          line(c,x-pw/2,32,x+pw/2,32,p.edge,1.4);
        }
        if(style===2){
          box(c,x-pw*.5-2,12,pw+4,4,2,'#b84365',p.edge,1);
          if(i%2){
            box(c,x+pw/2+1,16,4,15,1,p.edge);
            oval(c,x+pw/2+3,23,4.8,6,'#ee4553',p.edge,1);
            oval(c,x+pw/2+2,22,1.8,4,'#ffaa63');
          }
          if(i%3===0)for(const dx of [-1,1])shrub(c,x+dx*10,56,.48,true);
        }
        if(style===3){
          line(c,x-pw*.38,12,x+pw*.38,12,'#fffbd1',2.5);
          for(let n=0;n<3;n++)box(c,x-12+n*9,58,7,2.5,1,'#6dffff');
        }
        if(balconies)box(c,x-pw*.5-3,57,pw+6,3,1,p.edge);
      }
    }
    const h=id?HEIGHT:BASE;
    box(c,left,0,w,8,2,p.trim,p.edge,1.8);
    box(c,left+1,1,w-2,2,1,'#ffffffba');
    box(c,left+1,6,w-2,3,0,p.band);
    if(id)box(c,left,HEIGHT-6,w,6,1,p.band,p.edge,1.5);
    else line(c,left,h,w*.5,h,navy,2);
  }
  function cat(c,x,y,t){
    local(c,x,y,1);
    c.rotate(.07*Math.sin(2*t));
    const fur='#ffae62';
    oval(c,0,-5,7,6,milk,navy,1.3);
    poly(c,[-8,-12,-8,-20,-3,-17,3,-17,8,-20,8,-11,6,-7,0,-6,-6,-7],fur,navy,1.4);
    for(const d of [-1,1]){
      oval(c,d*3,-13,1,t%3.4<.14?.4:1.4,navy);
      oval(c,d*2,-10,2.7,2,milk);
      oval(c,d*4,-5,2.5,2,milk,navy,.7);
    }
    oval(c,0,-11,1.3,1,navy);c.restore();
  }
  function person(c,x,y,k,t,n){
    local(c,x,y,k);
    const skin=['#ffc38e','#e8935d','#a85b41','#ffd5a9'][n%4],hair=n%3?'#472b32':'#9c4825';
    const shirt=['#ff6050','#1db8b3','#f6bf34','#957bec'][n%4];
    box(c,-6,-7,12,9,4,shirt,navy,1.4);
    c.save();c.translate(5,-5);c.rotate(.24+.55*Math.sin(t*5+n));
    line(c,0,0,4,-6,navy,4);line(c,0,0,4,-6,skin,2.4);oval(c,4,-7,2,2,skin);c.restore();
    oval(c,0,-12,7,7,skin,navy,1.35);
    poly(c,[-7,-11,-8,-16,-6,-19,0,-21,7,-19,8,-15,6,-12,4,-16,0,-15,-2,-17],hair);
    if(n%3===1){
      box(c,-8,-22,16,6,[6,6,1,1],yellow,navy,1.2);
      box(c,-9,-18,18,2.5,1,'#ff9618',navy,.9);
    }else if(n%3===2)oval(c,-4,-20,4.6,4,hair,navy,.9);
    for(const d of [-1,1]){
      oval(c,d*2.7,-12,1,(t+n)%4.2<.14?.34:1.25,dark);
      oval(c,d*4.3,-10,1.5,.75,'#cf6047a8');
    }
    line(c,-1,-9,1,-9,'#943d3a',1.2);c.restore();
  }
  const cache=new Map();
  function floor(c,x,y,w,id,style,night,t,empty=false){
    const key=[id%60,w,style,+night,id===0].join(':');
    let sprite=cache.get(key);
    if(!sprite){
      sprite=document.createElement('canvas');sprite.width=Math.ceil((w+6)*2);sprite.height=((id?HEIGHT:BASE)+6)*2;
      const g=sprite.getContext('2d');ink(g);g.scale(2,2);g.translate(w/2+3,3);
      drawFloor(g,id,w,style,night);
      if(cache.size>=44){const first=cache.keys().next().value;cache.get(first).width=0;cache.delete(first)}
      cache.set(key,sprite);
    }
    c.drawImage(sprite,x-w/2-3,y-3,sprite.width/2,sprite.height/2);
    if(!id||empty)return;
    const cols=Math.max(1,Math.floor(w/41));
    for(let i=0;i<cols;i++){
      if((id+i)%3!==1)continue;
      const u=x+(i+.5)*w/cols-w/2,r=Math.min(17,w/cols*.46);
      if((id+i*2)%7===0)cat(c,u,y+52,t);
      else person(c,u,y+52,1.04,t,id+i*2);
      for(let j=-2;j<=2;j++)line(c,u+j*r*.4,y+46,u+j*r*.4,y+55,navy,1.4);
      box(c,u-r,y+45,r*2,3,1,navy);box(c,u-r,y+54,r*2,3,1,milk,navy,1);
    }
  }

  function rig(c,x,y,w,amount=1,squash=1){
    local(c,x,y);c.scale(1,squash);
    const eye=Math.min(w*.4,83);
    for(const d of [-1,1]){
      const side=d*eye*amount;
      line(c,d*9,-1200,d*9,-84,navy,4);
      line(c,d*9-1,-1200,d*9-1,-84,'#7c99af',1.3);
      line(c,0,-57,side,-56+54*amount,navy,3.4);
      oval(c,side,-56+54*amount,4.4,4.4,yellow,navy,2);
    }
    c.beginPath();c.moveTo(0,-79);c.lineTo(0,-69);c.bezierCurveTo(17,-55,-13,-50,-7,-65);c.lineWidth=7;c.strokeStyle=navy;c.stroke();
    c.lineWidth=3;c.strokeStyle='#849bae';c.stroke();
    box(c,-22,-104,44,28,6,gradient(c,-100,-78,'#fff27d','#f7a71d'),navy,3);
    for(let i=-1;i<=1;i++)poly(c,[i*11-8,-80,i*11+1,-97,i*11+7,-97,i*11-2,-80],navy);
    line(c,-16,-100,16,-100,milk,2.5);c.restore();
  }
  function tree(c,x,y,k){
    local(c,x,y,k);
    box(c,-5,-67,10,66,3,'#985239',navy,2);
    line(c,-18,-63,0,-29,'#693f3a',4);line(c,18,-54,0,-37,'#693f3a',4);
    for(const [u,v,r] of [[-15,-62,19],[15,-63,20],[0,-81,26],[-16,-83,14],[13,-91,16],[0,-101,13]]){
      oval(c,u,v,r,r+3,'#176058',navy,1.3);
      oval(c,u-1,v-4,r*.97,r*.94,gradient(c,v-r-4,v+r,'#bbe640','#60b83f','#17805b'));
      for(let j=0;j<8;j++){
        const angle=j*2.36+u*.5;
        const dx=Math.cos(angle)*r*.66,dy=Math.sin(angle)*r*.68;
        oval(c,u+dx,v+dy-4,r*(.19+j%3*.05),r*.18,dy<0?'#d9f663bb':'#13785170');
      }
    }
    shrub(c,-12,-4,1.26);shrub(c,11,-4,.87,true);c.restore();
  }
  function lamp(c,x,y,night){
    line(c,x,y,x,y-79,navy,4);
    box(c,x-6,y-23,12,23,3,navy);
    box(c,x-8,y-97,16,21,5,night?'#ffcf41':'#fff6c9',navy,2.6);
    poly(c,[x-12,y-94,x,y-106,x+12,y-94],navy);oval(c,x,y-106,2,3,yellow,navy,1);
    if(night){
      const glow=c.createRadialGradient(x,y-88,1,x,y-88,37);
      glow.addColorStop(0,'#fff1a9bd');glow.addColorStop(1,'#ffd65c00');oval(c,x,y-88,37,37,glow);
    }
  }
  function street(c,width,night){
    const l=-width/2,body=night?'#27556c':'#80c243';
    box(c,l,-15,width,19,0,body);
    line(c,l,-22,-l,-22,navy,3);
    for(let i=0;i<width;i+=26)line(c,l+i,-22,l+i,-9,navy,2);
    box(c,l,-8,width,25,0,night?'#848aa7':'#ffd094');
    box(c,l,10,width,6,0,'#b08070');
    box(c,l,16,width,340,0,night?'#283453':'#506581');
    line(c,l,17,-l,17,navy,2);
    for(let x=l+7;x<-l;x+=68){
      line(c,x,49,x+28,49,'#fef1c8',3.5);
      line(c,x,-5,x-8,8,'#9c584653',1.4);
    }
    for(const d of [-1,1]){
      for(let x=178;x<=width*.5+38;x+=235){
        tree(c,d*x,0,1.1);tree(c,d*(x+65),-1,.76);lamp(c,d*(x-43),4,night);
        shrub(c,d*(x+113),-7,1.7,true);
      }
    }
  }
  function pedestrians(c,width,t){
    for(const d of [-1,1]){
      for(let i=0;i<2;i++){
        const u=(t*18+71*i+148)%(width*.5)-4;
        if(u<125)continue;
        const x=u*d;
        for(let j=-1;j<=1;j+=2)line(c,x+j*2,0,x+j*(2+Math.sin(t*7)*2),6,navy,2.8);
        person(c,x,0,1,t,i+1+(d===1?1:0));
      }
    }
  }
  function car(c,x,y,color,bus=false){
    local(c,x,y);
    const l=bus?63:38;
    oval(c,0,1,l+5,5,'#1012265c');
    if(bus){
      box(c,-l,-47,l*2,41,6,color,navy,2);
      for(let i=0;i<6;i++)box(c,-l+6+i*20,-41,16,19,3,'#9de5ef',navy,1.9);
      for(let i=0;i<5;i++){
        const x=-l+14+i*20;
        oval(c,x,-29,4,5,'#448aa7');
        line(c,x-5,-30,x+1,-38,'#ffffff73',1.8);
      }
      line(c,-l+2,-16,l-3,-16,milk,4);
    }else{
      poly(c,[-32,-16,-18,-34,12,-34,28,-17],color,navy,2);
      poly(c,[-23,-17,-15,-31,-5,-31,-5,-17],'#82d5ee',navy,1.5);
      poly(c,[0,-17,0,-31,10,-31,22,-17],'#b5f2fa',navy,1.5);
      box(c,-39,-20,78,16,6,color,navy,2);
      line(c,-30,-17,28,-17,'#fff4cb9e',2);
      if(color===yellow)box(c,-10,-40,14,6,2,'#fff9bb',navy,1.4);
    }
    for(const d of [-1,1]){
      oval(c,(l-15)*d,-5,8,8,dark);oval(c,(l-15)*d,-5,3.7,3.7,'#a8bbc3');
      box(c,d*l-3,-15,6,6,2,d===1?'#fffce4':'#ff5b4d',navy,1.1);
    }
    c.restore();
  }
  function traffic(c,width,t){
    const span=width+215;
    for(let i=0;i<Math.ceil(width/460);i++){
      const x=((t*77+span*(i+.24)/Math.ceil(width/460))%span)-span*.5;
      car(c,x,41,i%2?'#ff7558':yellow);
    }
    local(c,0,0);c.scale(-1,1);
    car(c,(t*94+span*.31)%span-span*.5,74,'#43c9c6',true);
    c.restore();
  }
  function balloon(c,x,y,scale){
    local(c,x,y,scale);
    for(const d of [-1,1])line(c,d*20,31,d*10,62,navy,2);
    box(c,-11,57,22,16,3,'#bb6436',navy,2);
    box(c,-13,56,26,6,2,'#ffbe5e',navy,2);
    c.beginPath();c.moveTo(-10,43);c.bezierCurveTo(-78,-12,-33,-52,0,-52);c.bezierCurveTo(38,-52,74,-9,10,43);c.closePath();
    c.fillStyle='#f35945';c.fill();c.strokeStyle='#864442';c.lineWidth=2.4;c.stroke();
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.beginPath();c.moveTo(2,42);c.bezierCurveTo(22,6,20,-35,0,-51);c.bezierCurveTo(39,-46,45,6,7,42);c.fillStyle=milk;c.fill();c.restore();
    }
    oval(c,-19,-32,7,4,'#ffffffab');
    box(c,-11,40,22,6,2,'#c84e37',navy,1.6);c.restore();
  }
  function satellite(c,x,y,k,t){
    local(c,x,y,k);c.rotate(-.35+.08*Math.cos(t));
    for(const d of [-1,1]){
      line(c,0,0,d*45,0,milk,4);
      for(let i=0;i<3;i++)box(c,d*(29+i*13)-6,-14,12,28,1,'#348acb','#b7f7ff',1.5);
    }
    box(c,-14,-16,28,34,6,'#ffbb42',navy,2);
    oval(c,0,-1,10,10,'#42699d',milk,2);
    line(c,0,-16,0,-33,milk,3);oval(c,0,-33,4,4,'#ff5656',milk,1.5);
    glint(c,1,-32,5+4*Math.cos(t*4));c.restore();
  }
  return {floor,rig,tree,shrub,person,balloon,satellite,street,pedestrians,traffic};
})();
