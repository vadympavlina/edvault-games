'use strict';
// Simulation units never depend on the viewport or the display refresh rate.
const Orchard = (() => {
  const W = 384, H = 570, floor = 551, line = 124, hand = 51;
  const dt = 1 / 120, grace = 2.6;
  const joinTime = .125;
  // Lighter berries spring back more than large, heavier fruit.
  const bounce = [.36,.39,.26,.34,.3,.28,.21,.25,.2,.23,.18];
  const names = ['Вишня','Лохина','Полуниця','Мандарин','Лимон','Яблуко','Персик','Пітахая','Ананас','Диня','Кавун'];
  const radii = [17,22,28,34,40,48,56,65,76,88,102];
  const points = [0,5,12,22,36,55,85,125,180,260,400,800];
  const max = radii.length - 1;
  const clamp = (v,a,b) => Math.max(a, Math.min(v,b));
  const fits = (x,kind) => clamp(x, radii[kind], W - radii[kind]);

  class Jar {
    constructor(random = Math.random) {
      this.random = random;
      this.onMerge = this.onHit = () => {};
      this.fruits = [];
      this.bag = [];
      this.joins = [];
      this.near = [];
      this.id = this.score = this.moves = this.wait = this.chain = this.alert = this.still = 0;
      this.over = this.asleep = false;
      this.current = 0;
      this.next = 1;
      this.high = 6;
      // First target is directly under the guide, even on the smallest screen.
      for (const [kind,x,y] of [[6,56],[3,143.3],[0,192],[1,231],[5,328],[2,131,455],[4,344,416],[0,270]]) {
        this.add(kind,x,y ?? floor-radii[kind]);
      }
      this.asleep = true;
    }

    add(kind,x,y) {
      const r = radii[kind];
      const b = {kind,x,y,r,id:++this.id,vx:0,vy:0,angle:0,spin:0,age:0,hit:0,normal:0,pop:0,join:null,px:x,py:y,prevAngle:0};
      this.fruits.push(b);
      this.asleep = false;
      this.still = 0;
      return b;
    }

    drawKind() {
      if (!this.bag.length) {
        this.bag.push(0,0,1,1,2,2,3,3,4);
        for (let i=this.bag.length-1; i>0; i--) {
          const j = Math.floor(this.random()*(i+1));
          [this.bag[i],this.bag[j]] = [this.bag[j],this.bag[i]];
        }
      }
      return this.bag.pop();
    }

    // First intersection of the falling circle with the actual pile.
    landing(x,guide) {
      x = fits(x,this.current);
      const r = radii[this.current];
      let y = floor-r, target=null;
      for (const b of this.fruits) {
        const d = (b.r+r)**2 - (x-b.x)**2;
        if (d<=0) continue;
        const contact=b.y-Math.sqrt(d);
        if (contact<y) { y=contact; target=b; }
      }
      if (guide) guide.match=target?.kind===this.current ? target : null;
      return Math.max(hand,y);
    }

    drop(x) {
      if (this.over || this.wait>0 || !Number.isFinite(x)) return false;
      const b = this.add(this.current,fits(x,this.current),hand);
      b.vy = 68;
      this.current = this.next;
      this.next = this.drawKind();
      this.moves++;
      this.chain = 0;
      this.wait = .38;
      return true;
    }

    bond(a,b,age=0) {
      const pair = {a,b,age};
      this.joins.push(pair);
      a.join = b.join = pair;
      this.asleep = false;
    }

    // Close a pair along its contact normal. Preserve its centre-of-mass
    // velocity and let surrounding fruit support both halves until fusion.
    pull({a,b,age}) {
      const dx=b.x-a.x, dy=b.y-a.y, d=Math.sqrt(dx*dx+dy*dy) || .001;
      const nx=dx/d, ny=dy/d;
      const t=age/joinTime;
      const delta=(d-(a.r+b.r)*(1-.48*t*t))*.5;
      a.x+=delta*nx; a.y+=delta*ny;
      b.x-=delta*nx; b.y-=delta*ny;
      const closing=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.5;
      a.vx-=closing*nx; a.vy-=closing*ny;
      b.vx+=closing*nx; b.vy+=closing*ny;
    }

    merge(a,b) {
      const type = a.kind+1;
      const x = (a.x+b.x)/2, y = (a.y+b.y)/2;
      this.fruits.splice(this.fruits.indexOf(a),1);
      this.fruits.splice(this.fruits.indexOf(b),1);
      if (type<=max) {
        const r = radii[type];
        const c = this.add(type, fits(x,type), Math.min(y,floor-r));
        c.vx = clamp((a.vx+b.vx)*.46,-440,440);
        c.vy = clamp((a.vy+b.vy)*.37-85,-170,320);
        c.spin = clamp((a.spin+b.spin)*.41+(a.vx-b.vx)*.004,-3,3);
        c.angle = c.prevAngle = (a.angle+b.angle)/2;
        c.pop = 1;
        this.high = Math.max(this.high,type);
      }
      // A chain ends with the next throw. Two watermelons clear space.
      const gain = points[type]*Math.min(5,++this.chain);
      this.score += gain;
      this.onMerge({x,y,type,gain,chain:this.chain});
    }

    impact(b,speed,nx,ny) {
      if (speed<95 || b.hit>.36) return;
      b.hit = Math.min(1,speed/480);
      b.normal = Math.atan2(-nx,ny);
      this.onHit(b,speed);
    }

    bound(b) {
      const {r} = b;
      if (b.x<r || b.x>W-r) {
        const side=b.x<r ? -1 : 1;
        b.x = fits(b.x,b.kind);
        const speed=b.vx*side;
        if (speed>0) {
          this.impact(b,speed,side,0);
          b.vx = speed>45 ? -b.vx*(bounce[b.kind]+.07) : 0;
          const grip=clamp((b.vy+side*r*b.spin)/3,-speed*.18,speed*.18);
          b.vy-=grip;
          b.spin-=side*2*grip/r;
        }
      }
      if (b.y>=floor-r) {
        b.y = floor-r;
        if (b.vy<=0) return;
        this.impact(b,b.vy,0,1);
        const grip=clamp((b.vx-r*b.spin)/3,-b.vy*.32,b.vy*.32);
        b.vx-=grip;
        b.spin+=2*grip/r;
        b.vy = b.vy>75 ? -b.vy*bounce[b.kind] : 0;
      }
    }

    solve(a,b) {
      const sum = a.r+b.r, dx = b.x-a.x, dy = b.y-a.y;
      if (dx>sum || dx< -sum || dy>sum || dy< -sum) return;
      const d2 = dx*dx+dy*dy;
      if (d2>sum*sum) return;
      if (a.kind===b.kind) {
        if (!a.join && !b.join) this.bond(a,b);
        if (a.join && a.join===b.join) return;
      }
      const dist = Math.sqrt(d2);
      const nx = dist ? dx/dist : 1, ny = dist ? dy/dist : 0;
      // Inverse mass weighted by disk area. Correct overlap without adding energy.
      const m = b.r*b.r/(a.r*a.r+b.r*b.r), k = 1-m;
      const overlap = sum-dist;
      a.x -= nx*overlap*m; a.y -= ny*overlap*m;
      b.x += nx*overlap*k; b.y += ny*overlap*k;
      const vx = a.vx-b.vx, vy = a.vy-b.vy;
      const speed = vx*nx+vy*ny;
      if (speed<=0) return;
      const elastic = speed>90 ? (bounce[a.kind]+bounce[b.kind])*.5 : 0;
      const impulse = speed*(1+elastic);
      // Solid disks. Translational and angular motion share the tangent impulse.
      const slip=vy*nx-vx*ny+a.spin*a.r+b.spin*b.r;
      const friction=clamp(slip/3,-impulse*.27,impulse*.27);
      const px=impulse*nx-friction*ny, py=impulse*ny+friction*nx;
      a.vx-=px*m; a.vy-=py*m;
      b.vx+=px*k; b.vy+=py*k;
      a.spin-=2*friction*m/a.r;
      b.spin-=2*friction*k/b.r;
      if (speed>95) {
        this.impact(a,speed*m*1.55,nx,ny);
        this.impact(b,speed*k*1.55,-nx,-ny);
      }
    }

    contacts(list) {
      // Reuse nearby pairs across solver passes. Keep a margin for positional
      // corrections and rebuild every fixed step, including after each fusion.
      let end=0;
      const pairs=this.near;
      for (let i=0; i<list.length; i++) {
        const a=list[i];
        for (let j=i+1; j<list.length; j++) {
          const b=list[j], range=a.r+b.r+9;
          if (Math.abs(a.x-b.x)>range || Math.abs(a.y-b.y)>range) continue;
          pairs[end++]=i;
          pairs[end++]=j;
        }
      }
      for (let pass=0; pass<5; pass++) {
        for (let i=0;i<end;i+=2) this.solve(list[pairs[i]],list[pairs[i+1]]);
        for (const pair of this.joins) this.pull(pair);
        for (const b of list) this.bound(b);
      }
    }

    step() {
      if (this.over) return;
      this.wait = Math.max(0,this.wait-dt);
      if (!this.asleep) {
        const list = this.fruits;
        for (let i=this.joins.length-1;i>=0;i--) {
          const pair=this.joins[i];
          pair.age+=dt;
          if (pair.age>=joinTime-1e-8) {
            this.joins.splice(i,1);
            this.merge(pair.a,pair.b);
          }
        }
        for (const b of list) {
          b.px=b.x; b.py=b.y; b.prevAngle=b.angle;
          b.age += dt;
          b.hit = Math.max(0,b.hit-dt*5);
          b.pop = Math.max(0,b.pop-dt*2.45);
          b.vy = Math.min(1080,b.vy+1530*dt);
          // Apply rolling resistance once per step, independent of solver iterations.
          const rolling=b.y>=floor-b.r-.01 && Math.abs(b.vy)<75;
          const drag=rolling ? (Math.abs(b.vx)<10 ? .78 : .961) : .998;
          b.vx *= drag;
          b.spin = clamp(b.spin,-13,13)*(rolling ? drag : .978);
          b.x += b.vx*dt;
          b.y += b.vy*dt;
          b.angle=clamp(b.angle+b.spin*dt,-.76,.76)*.987;
          this.bound(b);
        }
        this.contacts(list);
        // In a compressed pile the solver can report residual impulses even
        // when nothing moves. Test actual displacement over a quiet window.
        const moved = list.some(b=>b.restX===undefined || Math.abs(b.x-b.restX)>1.35
          || Math.abs(b.y-b.restY)>1.35 || b.pop>0);
        if (moved) {
          for (const b of list) { b.restX=b.x; b.restY=b.y; }
          this.still=0;
        } else this.still+=dt;
        if (this.still>.4 && !this.wait && !this.joins.length) {
          this.asleep = true;
          for (const b of list) b.vx = b.vy = b.spin = b.hit = 0;
        }
      }
      const full = this.fruits.some(b=>!b.join && b.y-b.r<line && b.age>.36 && Math.abs(b.vy)<100);
      this.alert = full ? this.alert+dt : Math.max(0,this.alert-dt*3);
      if (this.alert>=grace) this.over = true;
    }

    save() {
      const {score,moves,current,next,bag,high,chain,wait,alert,over,asleep} = this;
      const fruits=this.fruits.map(({kind,x,y,vx,vy,spin,angle,age})=>({kind,x,y,vx,vy,spin,angle,age}));
      const joins=this.joins.map(({a,b,age})=>[this.fruits.indexOf(a),this.fruits.indexOf(b),age]);
      return {fruits,joins,score,moves,current,next,bag,high,chain,wait,alert,over,asleep};
    }

    restore(s) {
      const integer = (n,limit) => Number.isSafeInteger(n) && n>=0 && n<=limit;
      const valid = b=>b && integer(b.kind,max) && [b.x,b.y,b.vx,b.vy,b.angle,b.age].every(Number.isFinite)
        && b.x>=0 && b.x<=W && b.y>=-H && b.y<=floor && Math.abs(b.vx)<=2000 && Math.abs(b.vy)<=2000;
      if (!s || !Array.isArray(s.fruits) || s.fruits.length>200 || !s.fruits.every(valid)
        || !Array.isArray(s.bag) || s.bag.length>9 || !s.bag.every(n=>integer(n,4))
        || !integer(s.score,1e12) || !integer(s.moves,1e9) || !integer(s.high,max)
        || !integer(s.current,4) || !integer(s.next,4) || !integer(s.chain,200)
        || !Number.isFinite(s.wait) || !Number.isFinite(s.alert)) return false;
      // Older saves predate bonds and did not persist spin.
      const joins=s.joins??[], used=new Set();
      if (!Array.isArray(joins)) return false;
      for (const pair of joins) {
        if (!Array.isArray(pair)) return false;
        const [a,b,t]=pair;
        if (!integer(a,s.fruits.length-1) || !integer(b,s.fruits.length-1) || a===b ||
            used.has(a) || used.has(b) || s.fruits[a].kind!==s.fruits[b].kind ||
            !Number.isFinite(t) || t<0 || t>=joinTime) return false;
        used.add(a); used.add(b);
      }
      this.fruits = [];
      this.joins = [];
      for (const {kind,x,y,vx,vy,angle,age,spin} of s.fruits) {
        Object.assign(this.add(kind,x,y),{vx,vy,angle,age,prevAngle:angle,spin:Number.isFinite(spin)?spin:0});
      }
      for (const [a,b,t] of joins) this.bond(this.fruits[a],this.fruits[b],t);
      this.asleep=s.asleep===true && !joins.length && !s.wait;
      for (const key of ['score','moves','current','next','high','chain']) this[key] = s[key];
      this.bag = s.bag.slice();
      this.wait = clamp(s.wait,0,.38);
      this.alert = clamp(s.alert,0,grace);
      this.over = s.over===true;
      return true;
    }
  }
  return {Jar,W,H,hand,floor,line,grace,dt,joinTime,fits,names,radii,points,max,clamp};
})();
if (typeof module!=='undefined') module.exports = Orchard;
