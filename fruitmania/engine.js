'use strict';
// Simulation units never depend on the viewport or the display refresh rate.
const Orchard = (() => {
  const W = 384, H = 570, floor = 551, line = 124, hand = 51;
  const dt = 1 / 120, grace = 2.6;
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
      const b = {kind,x,y,r,id:++this.id,vx:0,vy:0,angle:0,spin:0,age:0,hit:0,pop:0};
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
    landing(x) {
      x = fits(x,this.current);
      const r = radii[this.current];
      let y = floor-r;
      for (const b of this.fruits) {
        const d = (b.r+r)**2 - (x-b.x)**2;
        if (d>0) y = Math.min(y, b.y-Math.sqrt(d));
      }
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

    merge(a,b) {
      const type = a.kind+1;
      const x = (a.x+b.x)/2, y = (a.y+b.y)/2;
      this.fruits.splice(this.fruits.indexOf(a),1);
      this.fruits.splice(this.fruits.indexOf(b),1);
      if (type<=max) {
        const r = radii[type];
        const c = this.add(type, fits(x,type), Math.min(y,floor-r));
        c.vx = (a.vx+b.vx)*.36;
        c.vy = clamp((a.vy+b.vy)*.24-64,-125,165);
        c.spin = clamp((a.vx-b.vx)*.009,-2,2);
        c.pop = 1;
        this.high = Math.max(this.high,type);
      }
      // A chain ends with the next throw. Two watermelons clear space.
      const gain = points[type]*Math.min(5,++this.chain);
      this.score += gain;
      this.onMerge({x,y,type,gain,chain:this.chain});
    }

    impact(b,speed) {
      if (speed<82 || b.hit>.36) return;
      b.hit = Math.min(1,speed/520);
      this.onHit(b,speed);
    }

    bound(b) {
      const {r} = b;
      if (b.x<r || b.x>W-r) {
        this.impact(b,Math.abs(b.vx));
        b.vx = (b.x<r ? 1 : -1)*Math.abs(b.vx)*.37;
        b.x = fits(b.x,b.kind);
      }
      if (b.y>=floor-r) {
        this.impact(b,b.vy);
        b.y = floor-r;
        if (b.vy>0) b.vy = b.vy>70 ? -b.vy*.27 : 0;
        b.vx *= Math.abs(b.vx)<9 ? .83 : .965;
      }
    }

    solve(a,b) {
      const sum = a.r+b.r, dx = b.x-a.x, dy = b.y-a.y;
      if (dx>sum || dx< -sum || dy>sum || dy< -sum) return;
      const d2 = dx*dx+dy*dy;
      if (d2>sum*sum) return;
      if (a.kind===b.kind) {
        this.merge(a,b);
        return true;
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
      const impulse = speed*(speed>65 ? 1.27 : 1);
      const friction = clamp((vy*nx-vx*ny)*.13,-speed*.36,speed*.36);
      const px = impulse*nx - friction*ny, py = impulse*ny + friction*nx;
      a.vx -= px*m; a.vy -= py*m;
      b.vx += px*k; b.vy += py*k;
      if (speed>82) {
        this.impact(a,speed*m*1.5);
        this.impact(b,speed*k*1.5);
      }
    }

    step() {
      if (this.over) return;
      this.wait = Math.max(0,this.wait-dt);
      if (!this.asleep) {
        const list = this.fruits;
        for (const b of list) {
          b.age += dt;
          b.hit = Math.max(0,b.hit-dt*5);
          b.pop = Math.max(0,b.pop-dt*2.45);
          b.vy = Math.min(1080,b.vy+1530*dt);
          b.vx *= .997;
          b.x += b.vx*dt;
          b.y += b.vy*dt;
          b.spin += (b.vx/b.r*.7-b.spin)*.12;
          b.angle = clamp(b.angle+b.spin*dt,-.57,.57)*.991;
          this.bound(b);
        }
        // One merge per pass. Restart after mutation so no deleted pair can score twice.
        for (let pass=0; pass<5; pass++) {
          outer: for (let i=0; i<list.length; i++) {
            for (let j=i+1; j<list.length; j++) {
              if (this.solve(list[i],list[j])) break outer;
            }
          }
          for (const b of list) this.bound(b);
        }
        // In a compressed pile the solver can report residual impulses even
        // when nothing moves. Test actual displacement over a quiet window.
        const moved = list.some(b=>b.restX===undefined || Math.abs(b.x-b.restX)>1.35
          || Math.abs(b.y-b.restY)>1.35 || b.pop>0);
        if (moved) {
          for (const b of list) { b.restX=b.x; b.restY=b.y; }
          this.still=0;
        } else this.still+=dt;
        if (this.still>.4 && !this.wait) {
          this.asleep = true;
          for (const b of list) b.vx = b.vy = b.spin = b.hit = 0;
        }
      }
      const full = this.fruits.some(b=>b.y-b.r<line && b.age>.36 && Math.abs(b.vy)<100);
      this.alert = full ? this.alert+dt : Math.max(0,this.alert-dt*3);
      if (this.alert>=grace) this.over = true;
    }

    save() {
      const {fruits,score,moves,current,next,bag,high,chain,wait,alert,over} = this;
      return {fruits,score,moves,current,next,bag,high,chain,wait,alert,over};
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
      this.fruits = [];
      for (const {kind,x,y,vx,vy,angle,age} of s.fruits) Object.assign(this.add(kind,x,y),{vx,vy,angle,age});
      for (const key of ['score','moves','current','next','high','chain']) this[key] = s[key];
      this.bag = s.bag.slice();
      this.wait = clamp(s.wait,0,.38);
      this.alert = clamp(s.alert,0,grace);
      this.over = s.over===true;
      return true;
    }
  }
  return {Jar,W,H,hand,floor,line,grace,dt,fits,names,radii,points,max,clamp};
})();
if (typeof module!=='undefined') module.exports = Orchard;
