'use strict';
const Jelly=(()=>{
  // Directions are clockwise from the top. A gate address is 10*side+offset.
  const dx=[0,1,0,-1],dy=[-1,0,1,0];
  const count=pos=>pos.reduce((sum,p)=>sum+(p<0),0);
  function level([n,walls,pieces,portals=[]]){
    const edge=(d,k,w=1,h=1)=>[k,k*n+n-w,(n-h)*n+k,k*n][d];
    const shapes=pieces.map(([color,w,h,p,d,k,flag=0],id)=>({
      id,color,w,h,p,d,k,gate:edge(d,k,w,h),span:d%2?h:w,
      ice:Math.max(0,flag),key:flag===-1,lock:flag===-2
    }));
    const holes=portals.map(code=>({d:Math.floor(code/10),k:code%10,p:edge(Math.floor(code/10),code%10)}));
    const key=shapes.findIndex(b=>b.key);
    const start=shapes.map(b=>b.p);
    const stone=new Uint8Array(n*n);
    for(const p of walls)stone[p]=1;
    return {n,walls,stone,shapes,holes,key,start};
  }
  function filled(L,pos,skip=-1){
    const {n,shapes}=L,mask=L.stone.slice();
    for(let i=0;i<pos.length;i++){
      if(i===skip||pos[i]<0)continue;
      const {w,h}=shapes[i];
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)mask[pos[i]+y*n+x]=1;
    }
    return mask;
  }
  function fits(n,mask,b,x,y){
    if(x<0||y<0||x+b.w>n||y+b.h>n)return false;
    for(let j=y;j<y+b.h;j++)for(let i=x;i<x+b.w;i++)if(mask[j*n+i])return false;
    return true;
  }
  function valid(L,pos){
    if(!Array.isArray(pos)||pos.length!==L.shapes.length)return false;
    const {n}=L;
    return pos.every((v,i)=>Number.isInteger(v)&&(v===-1||v>=0&&v<n*n&&fits(n,filled(L,pos,i),L.shapes[i],v%n,Math.floor(v/n))));
  }
  function moves(L,pos,id){
    const {n,shapes,holes,key}=L,b=shapes[id],out=[];
    if(!b||pos[id]<0||b.ice>count(pos))return out;
    const board=filled(L,pos,id);
    for(let d=0;d<4;d++){
      let x=pos[id]%n,y=Math.floor(pos[id]/n);
      while(fits(n,board,b,x+dx[d],y+dy[d])){
        x+=dx[d];y+=dy[d];
        out.push({id,d,to:y*n+x});
      }
      const at=y*n+x;
      if(b.d===d&&at===b.gate&&(!b.lock||pos[key]<0))out.push({id,d,to:-1});
      if(b.w*b.h===1&&holes.length){
        for(let i=0;i<2;i++){
          const from=holes[i],end=holes[1-i].p;
          if(d===from.d&&at===from.p&&!board[end]&&end!==pos[id])out.push({id,d,to:end,via:i});
        }
      }
    }
    return out;
  }
  function apply(pos,m){
    const next=pos.slice();next[m.id]=m.to;return next;
  }
  function match(L,pos,m){
    if(!m||!Number.isInteger(m.id))return;
    return moves(L,pos,m.id).find(a=>a.d===m.d&&a.to===m.to&&a.via===m.via);
  }
  function replay(L,run,start=L.start){
    const history=[start],steps=[];
    if(Array.isArray(run))for(const saved of run){
      const pos=history.at(-1),m=match(L,pos,saved);
      if(!m)break;
      history.push(apply(pos,m));steps.push(m);
    }
    return {history,steps};
  }
  // Slides and portals are reversible. Removing a jelly only opens space,
  // melts ice or unlocks a gate, so we can search for one rescue at a time.
  function route(L,start,limit=5000){
    const queue=[{pos:start}],seen=new Set([start.join(',')]);
    for(let k=0;k<queue.length&&k<limit;k++){
      const current=queue[k];
      for(let i=0;i<start.length;i++){
        const options=moves(L,current.pos,i);
        for(let j=options.length-1;j>=0;j--){
          const m=options[j];
          if(m.to<0){
            const path=[m];
            for(let node=current;node.m;node=node.parent)path.push(node.m);
            return path.reverse();
          }
          const pos=apply(current.pos,m),code=pos.join(',');
          if(!seen.has(code)){
            seen.add(code);
            queue.push({pos,m,parent:current});
          }
        }
      }
    }
    return null;
  }
  return {dx,dy,level,filled,fits,valid,moves,match,apply,count,replay,route};
})();
if(typeof module!=='undefined')module.exports=Jelly;
