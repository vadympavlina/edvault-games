'use strict';
// Прозорі ефекти відділені від нерухомого кадру. Працює лише камера, яку зараз дивиться гравець.
const NightFX=(()=>{
 const layer=document.getElementById('effect'), c=layer.getContext('2d');
 const holder=document.getElementById('mesh'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const tau=2*Math.PI, mint='#6effef',gold='#ffcd6a',blue='#83beff',violet='#c58aff';
 const shapes={relic:290,glass:240,hatter:198,crown:157,book:255,key:217,lotus:218,lantern:196,saturn:293,moonstone:205,rings:335,orbitClock:240,system:246};
 let frame=0,selected=null,frozen=false,renderer,model,scene,camera,off=false;
 const rand=i=>Math.abs(Math.sin(i*489.2+19)*199.4)%1;
 function glow(x,y,r,color,a=1,ratio=1){
  c.save();c.translate(x,y);c.scale(1,ratio);
  const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 function ellipse(x,y,w,h,color,stroke=0,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function line(points,color,w=3,close=false){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(close){c.closePath();c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 }
 function stars(r,n,t,color,stretch=1){
  for(let i=0;i<n;i++){
   const a=rand(i)*tau+t*.21,d=(.19+rand(i+11)*.81)*r,x=Math.cos(a)*d,y=Math.sin(a)*d*stretch;
   const s=2+rand(i+17)*2+Math.sin(i+t*3)*1.3;
   glow(x,y,3*s,color,.65);ellipse(x,y,s*.5,s*.62,'#fffcea')
  }
 }
 function shine(x,y,size,color){
  glow(x,y,size*1.75,color,.78);
  line([x,y-size,x+size*.13,y-size*.12,x+size*.8,y,x+size*.13,y+size*.12,x,y+size,x-size*.13,y+size*.12,x-size*.8,y,x-size*.13,y-size*.12],'#ffffed',0,true)
 }
 function iris(x,y,r,hue){
  glow(x,y,r*3,hue,.85);
  ellipse(x,y,r,r*.84,hue);ellipse(x,y,r*.25,r*.76,'#100e1e');
  ellipse(x-r*.43,y-r*.36,r*.19,r*.18,'#fff');glow(x,y,r*2,hue,.26)
 }
 function apparition(id,t){
  const ghost=id==='spectre',hat=id==='observer';
  if(ghost)glow(0,12,97,mint,.47,1.55);
  c.translate(0,Math.sin(t*2)*6);c.scale(.85,hat ? .72:1);
  const g=c.createLinearGradient(0,-64,0,148);
  g.addColorStop(0,ghost?'#ecfffc':'#01050a');g.addColorStop(.58,ghost?'#95faf1af':'#050510f7');g.addColorStop(1,'#06122300');
  c.fillStyle=g;c.beginPath();c.moveTo(-66,139);c.bezierCurveTo(-16,54,-61,-50,-25,-53);
  c.quadraticCurveTo(0,-74,24,-54);c.bezierCurveTo(63,-35,23,72,74,146);c.closePath();c.fill();
  ellipse(0,-79,21,30,ghost?'#e9fffd':'#01050a');
  if(hat){ellipse(0,-96,43,6,'#0a0911');line([-24,-97,-23,-124,22,-124,24,-97],'#080811',0,true)}
  for(const x of [-8,8]){glow(x,-79,11,ghost?'#1287ac':'#fc8139');ellipse(x,-79,3,2,ghost?'#073b45':'#ffe9ac')}
  if(ghost)stars(81,25,t,mint,1.6)
 }
 function draw(e,t,real){
  const id=e.id,k=Math.sin(t*2.6),bob=k*5;
  c.clearRect(e.x-370,e.y-410,740,820);c.save();c.translate(e.x,e.y);c.lineCap='round';c.lineJoin='round';
  if(shapes[id]){
   const w=shapes[id]*.48,col=['moonstone','glass','saturn'].includes(id)?violet:['book','rings','lantern'].includes(id)?mint:gold;
   if(['relic','book','hatter','lotus','lantern','rings'].includes(id))glow(0,w*.83,w,'#01050e',.83,.22);
   if(id!=='hatter'){glow(0,0,w*1.3,col,.42+k*.12);stars(w,22,t,col)}
   if(!real)fallback(id,t,w,col);
   c.restore();return
  }
  switch(id){
   case 'scarab':case 'morpho':{
    const beetle=id==='scarab';
    c.translate(0,beetle?0:17*Math.cos(t*1.6));glow(0,0,148,mint,.29);
    for(const side of [-1,1]){
     c.save();c.scale(side*(beetle?1:.76+.22*Math.cos(t*4)),1);
     const wing=c.createLinearGradient(0,0,103,23);
     wing.addColorStop(0,'#043241');wing.addColorStop(.56,beetle?'#16dccd':'#339dff');wing.addColorStop(1,'#121833');
     if(beetle){
      for(let j=0;j<8;j++){
       const y=18-j*9+Math.cos(3*t)*3;
       ellipse(47+j*4,y,41+4*j,7,gold,0,-.19);
       ellipse(47+j*4,y,39+4*j,5,wing,0,-.19)
      }
     }else{
      ellipse(57,-26,72,32,wing,0,-.66);ellipse(45,35,45,31,wing,0,.83);
      for(let j=0;j<8;j++)ellipse(85+j*3,-63+j*3.6,3.8,2.2,'#c4efff',0,-.5);
      ellipse(67,51,11,12,'#162142');ellipse(67,51,6,6,mint)
     }
     line([0,-13,9,-33,22,-42],beetle?gold:'#091927',3);
     c.restore()
    }
    ellipse(0,-2,beetle?21:7,32,'#101525');
    if(beetle){ellipse(0,0,17,28,gold,4);ellipse(0,-1,12,24,'#008d82');shine(-4,-11,10,gold)}
    break
   }
   case 'spider':{
    const y=42*Math.sin(t);line([0,-229,0,y],'#fffac4af',2);c.translate(0,y);
    for(const s of [-1,1])for(let j=0;j<4;j++){
     const dy=(j-2)*26+Math.sin(t*3+j)*6;
     const path=[0,0,47*s,dy,78*s,dy+23,86*s,dy+46];
     line(path,'#261817',8);line(path,gold,4);ellipse(47*s,dy,6,6,'#ffdc8f')
    }
    ellipse(0,-16,31,39,'#25122f');ellipse(0,-16,30,38,gold,4);
    ellipse(0,17,24,21,'#4f2928');iris(-10,19,8,gold);iris(10,19,8,gold);break
   }
   case 'aurora':
    for(let i=0;i<84;i++){
     const x=-64+i*1.71,y=44*Math.sin(t+x/56)+x*.32;
     const g=c.createLinearGradient(x,y-116,x,y+14);
     g.addColorStop(0,'#751cff00');g.addColorStop(.64,'#8852ff91');g.addColorStop(.94,'#00ffeeee');g.addColorStop(1,'#77fff000');
     c.fillStyle=g;c.fillRect(x,y-116,2,130)
    }
    stars(70,28,t,mint,1.37);break;
   case 'roses':
    for(let j=0;j<5;j++){
     const x=(j-2)*23+Math.sin(j+t)*4+20,y=-29+Math.abs(j-2)*23;
     line([22,66,x,y],'#378c51',5);ellipse(x-10,y+18,19,7,'#1d8756',0,.61);
     glow(x,y,43,'#fe2d56',.52);
     for(let i=0;i<8;i++)ellipse(x+11*Math.cos(i*2.4),y+11*Math.sin(i*2.4),16-i,11-i*.64,['#9d1037','#ec2a44','#ff796e'][i%3],0,i);
     ellipse(x,y,6,6,'#800f2e')
    }break;
   case 'paper':
    for(let j=0;j<6;j++){
     c.save();const a=t*1.15+j*tau/6;
     c.translate(96*Math.cos(a),89*Math.sin(a));c.rotate(a*.83);c.scale(.92,.71+.25*Math.cos(3*a));
     c.shadowBlur=12;c.shadowColor='#031014';c.fillStyle='#f3d7a1';c.fillRect(-29,-45,58,90);c.shadowBlur=0;
     for(let n=0;n<9;n++)line([-21,-31+n*7,19-rand(n)*11,-31+n*7],'#6241219a',2);
     c.restore()
    }break;
   case 'fountain':
    ellipse(0,97,86+7*k,15,'#aafaff',3);
    for(let i=0;i<44;i++){
     const v=(rand(i)+t*.38)%1,x=Math.sin(i*17)*(9+67*v),y=98-v*207;
     glow(x,y,14,mint,.84);ellipse(x,y,3,5,'#ddfffc')
    }break;
   case 'nova':
    glow(0,0,139,blue,.85);glow(0,0,139,mint,.68,.07);shine(0,0,71+15*k,blue);stars(104,30,t,blue);break;
   case 'eye':iris(0,0,27,'#ff5324');glow(0,0,115,'#ff3b13',.42+k*.13);break;
   case 'dial':
    ellipse(0,0,42,47,'#ebc988');ellipse(0,0,42,46,'#563927',2);
    for(let i=0;i<12;i++){c.rotate(tau/12);line([0,32,0,40],'#352119',3)}
    c.rotate(-t*3);line([0,7,0,-35],'#1a0e00',5);c.rotate(t*2.25);line([0,0,0,-25],'#811d00',7);
    glow(0,0,66,gold,.26);break;
   case 'wraith':case 'spectre':case 'observer':apparition(id,t);break;
   case 'prints':case 'steps':case 'paws':
    for(let i=0;i<7;i++){
     c.save();const a=id==='paws',foot=id==='prints';
     c.translate((i-3)*(a?-47:foot?39:-30), (i-3)*(a?-18:-35)+(i%2?13:-13));c.rotate(a?-.98:foot ? .74:-.48);
     const col=id==='steps'?mint:gold;
     c.globalAlpha=.78+Math.sin(i-t*3)*.2;glow(0,0,36,col,.53);
     if(foot){ellipse(0,9,11,8,'#4b2518');ellipse(0,-9,13,14,'#4b2518');ellipse(0,-9,13,14,col,1.6)}
     else{ellipse(0,4,13,9,col);for(let j=0;j<4;j++)ellipse(-15+10*j,Math.abs(j-1.5)*6-16,4,6,col)}
     c.restore()
    }break;
   case 'twin':case 'eclipse':{
    const col=id==='twin'?'#ccfbff':'#86fc77';
    glow(0,0,136,col,.78+k*.13);ellipse(0,0,42,42,col);
    for(let i=0;i<16;i++)ellipse((rand(i)-.5)*54,(rand(i+6)-.5)*53,rand(i)*9,rand(i)*7,'#0b4a6940');
    if(id==='eclipse')ellipse(-10,-6,35,36,'#13222e');
    break
   }
   case 'beam':case 'laser':{
    const col=id==='laser'?'#ff503d':mint;
    const dx=id==='laser'?-183:103,dy=id==='laser'?103:-37;
    if(id==='laser')c.translate(63,-46);
    for(let i=0;i<24;i++)glow(dx*i/24,dy*i/24,24,col,.3);
    line([0,0,dx,dy],'#fffbd7',4);shine(0,0,33+k*8,col);
    if(id==='beam')stars(90,27,t,col,.39);
    break
   }
   case 'moths':
    for(let i=0;i<15;i++){
     const x=Math.cos(i+t*.78)*rand(i)*147,y=Math.sin(i+t*.58)*114,w=10+Math.sin(i+t*6)*6;
     glow(x,y,26,gold,.68);
     for(const j of [-1,1])ellipse(x+j*w*.5,y,w*.65,11,'#ffe794',0,j*.78)
    }break;
   case 'breach':case 'north':case 'glyph':case 'gate':case 'blackhole':{
    const hot=id==='breach'||id==='blackhole',col=hot?'#ff8c36':id==='gate'?violet:mint;
    const r=id==='gate'?78:id==='blackhole'?91:195;
    c.scale(1,id==='gate'?1.54:id==='blackhole'?1:.38);
    glow(0,0,r*1.5,col,.8+k*.12);
    if(id==='north'||id==='glyph'){
     c.rotate(t*.84);ellipse(0,0,r,r,col,4);ellipse(0,0,r-17,r-17,col,2);
     for(let i=0;i<12;i++){c.rotate(tau/12);line([0,r-27,0,r-12],col,3)}
     if(id==='north')line([-26,0,0,-163,26,0,0,149],'#e4fffe',0,true);
     else for(let i=0;i<3;i++){c.rotate(tau/3);line([0,-147,127,74,-127,74,0,-147],col,6)}
    }else{
     ellipse(0,0,r*.95,r*.95,'#040410');
     for(let i=0;i<14;i++){
      c.rotate(.46);c.beginPath();c.arc(0,0,r*(.84+.16*Math.sin(i+t)),t+i*.17,t+i*.17+2.4);c.strokeStyle=i%4?col:'#fff';c.lineWidth=2+i%4;c.stroke()
     }
     if(id==='blackhole'){ellipse(0,0,142,12,col,9,-.29);ellipse(0,-6,56,52,'#060611')}
     stars(r*1.13,39,t,col)
    }break
   }
   case 'mask':
    c.rotate(.08);line([-72,-8,-37,-20,7,-8,43,-24,33,7,7,18,-15,9,-38,23,-66,11],'#160f1b',0,true);
    for(const x of [-21,18]){ellipse(x,0,12,6,'#f3b851');iris(x,-1,5,gold)}
    for(let i=0;i<10;i++)ellipse(-58+i*10,-13+5*Math.sin(i),2,2,gold);break;
   case 'veil':
    line([-66,-137,62,-102,56,123,-68,130],'#0a0e22',0,true);glow(0,-18,64,violet,.63,1.6);stars(62,74,t,blue,1.72);shine(3,-34,25,mint);break;
   case 'chandelier':case 'smoke':case 'redLamp':{
    const col=id==='chandelier'?'#45dcff':id==='smoke'?'#18f193':'#ff183c';
    // Кольоровий фільтр на прозорому шарі зберігає дрібні деталі світильника.
    if(id==='redLamp'){
     line([-40,-1,-36,-19,-24,-28,29,-28,39,-20,45,-1],col,0,true);
     glow(0,-6,142,col,.83+.1*k,.82);glow(0,50,103,col,.67,.28)
    }else if(id==='smoke'){
     glow(9,13,136,col,.94);
     for(let i=0;i<9;i++)glow(Math.sin(i*4)*49,45-((i*43+t*84)%115),27,col,.89,1.7)
    }else{
     glow(0,0,224,col,.98+.02*k);
     for(let j=-2;j<=2;j++)glow(j*43,-6,50,col,1,2.3)
    }
    break
   }
   case 'web':case 'cracks':
    for(let j=0;j<11;j++){
     c.rotate(tau/11);const d=id==='web'?115:66+rand(j)*88;
     if(id==='web'){
      line([0,0,0,d],'#d8fffbad',2);
      for(let n=24;n<120;n+=21)line([0,n,n*.29,n*.82,n*.54,n*.84],'#edfffaa1',2)
     }else line([0,0,6,d*.35,-10,d*.55,2,d*.7,-8,d],'#dffafaaf',2)
    }
    if(id==='web'){line([0,0,0,114+bob],'#ffffffae',1);ellipse(0,114+bob,9,14,'#0d1119')}
    break;
   case 'cry':
    for(let i=0;i<3;i++){const x=7*i-2;line([x,-38,x-5,11+i*7,x-17,45+i*4],gold,3);glow(x,-25,25,gold,.61);ellipse(x-17,56+bob+i*4,4,8,gold)}
    break;
   case 'polar':c.rotate(-.36);ellipse(0,0,251,80,blue,11);ellipse(0,0,267,96,'#b1fff7',3);shine(Math.cos(t)*251,Math.sin(t)*80,24,blue);break;
   case 'watcher':case 'owl':case 'signal':
    if(id!=='signal')glow(0,0,114,'#020809',1,.82);
    for(const x of [-1,1]){
     const screen=id==='signal',r=screen?11:24;
     if(screen)ellipse(x*35,0,27,20,'#17242e');
     iris(x*(screen?35:31),screen?x*3:bob,r,id==='watcher'?mint:gold)
    }break;
   case 'cat':
    glow(0,0,136,violet,.56);ellipse(2,31,107,53,'#171325');ellipse(-47,-7,52,48,'#161324');
    for(const j of [-1,1]){
     line([-47+j*49,-12,-47+j*48,-76,-47+j*12,-49],'#171325',0,true);
     iris(-47+j*19,-8,9,mint)
    }
    c.beginPath();c.moveTo(75,40);c.bezierCurveTo(160,7,61,-57,119+bob,-71);c.strokeStyle='#171325';c.lineWidth=24;c.stroke();break;
   case 'pendulum':
    c.translate(0,-364);c.rotate(Math.sin(t*1.85)*.31);line([0,0,0,417],gold,5);glow(0,417,83,gold,.45);
    ellipse(0,417,43,43,'#996429');ellipse(0,417,40,40,gold,4);shine(-18,400,15,gold);break;
   case 'notes':
    for(let i=0;i<10;i++){
     const y=98-(i*23+t*45)%230,x=Math.sin(i*4+t)*61;
     glow(x,y,32,gold,.58);c.fillStyle='#fffacb';c.font='bold 27px Georgia';c.fillText('ТАЄМНИЦЯМИ'[i],x,y)
    }break;
   case 'fish':
    c.translate(Math.sin(t)*20,bob);glow(0,0,160,blue,.57);
    const fin=22+k*14;
    line([50,0,140,-54+fin,108,0,142,56,58,15],'#79f4ecbb',0,true);
    line([-28,-30,44,-75,27,-27],'#cdfafab0',0,true);
    const scales=c.createLinearGradient(0,-46,0,48);
    scales.addColorStop(0,'#fbffff');scales.addColorStop(.35,'#73dbf7e8');scales.addColorStop(.72,'#357cbed8');scales.addColorStop(1,'#c2fffc');
    ellipse(-12,0,96,45,scales);c.strokeStyle='#d5ffff9c';c.lineWidth=2;
    for(let j=0;j<5;j++){c.beginPath();c.arc(-58+j*24,0,37,-.92,.92);c.stroke()}
    ellipse(-78,-4,10,10,'#022642');ellipse(-81,-7,3,3,'white');
    line([-48,1,11,21,-11,28],'#95f3ffcf',1,true);stars(80,18,t,blue,.41);break;
   case 'rain':
    for(let i=0;i<17;i++)shine(rand(i)*132-66,(i*19+80*t)%280-113,rand(i+18)*10+5,gold);
    break;
   case 'vine':
    for(let i=0;i<44;i++){
     const x=49*Math.sin(i*.27+t*.3),y=i*8-146;
     ellipse(x,y,11,13,'#65213f');
     if(i%6===0){for(let j=0;j<7;j++)ellipse(x+Math.cos(j)*21,y+Math.sin(j)*20,17,13,'#ff3061',0,j);shine(x,y,17,gold)}
    }break;
   case 'halo':
    glow(0,bob,88,gold,.55);ellipse(0,bob,68,15,'#fffa8f',6,-.08);stars(85,15,t,gold,.63);break;
   case 'comet':
    for(let i=0;i<62;i++)glow(-84+i*3.4,35-i*1.61,17+i/4,blue,.98-i/62);
    shine(-84,35,46+bob,'#a8fff7');break;
   case 'stardial':
    c.rotate(t*.2);for(let i=0;i<8;i++){
     const a=i*tau/8,b=a+tau*3/8,x=88*Math.cos(a),y=88*Math.sin(a);
     line([x,y,88*Math.cos(b),88*Math.sin(b)],'#ffdf72af',2);shine(x,y,13+k*3,gold)
    }break;
  }
  c.restore()
 }

 // Тривимірні експонати мають той самий центр і зону пошуку в режимі без WebGL.
 function fallback(id,t,r,col){
  c.translate(0,5*Math.sin(t*2));
  switch(id){
   case 'system':
    shine(0,0,43,gold);
    for(let i=1;i<=3;i++){
     const a=i*3+t/i;ellipse(0,0,32*i,18*i,'#efefda99',2);ellipse(32*i*Math.cos(a),18*i*Math.sin(a),9+i,9+i,[gold,mint,blue,violet][i])
    }break;
   case 'orbitClock':
    c.rotate(t*.74);line([-43,-61,43,-61,-43,61,43,61],'#b1ffded2',0,true);
    for(const s of [-1,1]){line([-54,s*65,54,s*65],gold,10);line([50*s,-65,50*s,65],gold,5)}
    break;
   case 'saturn':case 'lantern':
    ellipse(0,0,r*.51,r*.51,id==='saturn'?'#c17780':'#67fff388');ellipse(-15,-16,r*.28,r*.24,'#fff5b144');
    ellipse(0,0,r*.91,r*.18,gold,7,-.29);ellipse(0,0,r*.99,r*.23,col,3,-.29);break;
   case 'key':
    c.rotate(.56);ellipse(0,-55,28,28,gold,11);line([0,-22,0,79,31,79,31,58],gold,12);break;
   case 'hatter':
    ellipse(0,36,83,22,'#101221');c.fillStyle='#21192b';c.fillRect(-48,-58,96,97);c.fillStyle='#712f3d';c.fillRect(-48,4,96,19);
    ellipse(0,-56,48,11,'#564561');break;
   case 'book':
    c.rotate(-.25);c.fillStyle='#692423';c.fillRect(-55,-71,110,142);c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(-44,-60,88,120);
    shine(0,0,30,gold);break;
   case 'crown':line([-60,21,-67,-33,-28,0,0,-49,27,0,68,-33,58,21],gold,0,true);iris(0,5,11,'#ff3a54');break;
   case 'lotus':
    for(let i=0;i<12;i++){c.rotate(tau/12);ellipse(0,42,17,45,'#ff9bbacc')}shine(0,0,28,gold);break;
   case 'rings':
    for(let i=0;i<7;i++)ellipse(0,0,42+i*14,42+i*14,mint,4,t);break;
   default:
    c.scale(.7+.23*Math.cos(t),1);line([0,-r*.88,r*.68,0,0,r*.88,-r*.68,0],col,0,true);
    line([0,-r*.88,0,r*.88,-r*.68,0],'#1d205392',0,true);line([-r*.68,0,r*.68,0,0,-r*.88],'#fffeef65',0,true)
  }
 }
 function release(){
  holder.hidden=true;
  if(!model)return;
  scene.remove(model);
  const dispose=new Set();
  model.traverse(o=>{if(o.geometry)dispose.add(o.geometry);if(o.material)dispose.add(o.material)});
  for(const item of dispose)item.dispose();
  model=null
 }
 function make3D(e){
  if(off||!window.THREE)return;
  const T=window.THREE;
  if(!renderer){
   const canvas=document.createElement('canvas');
   if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){off=true;return}
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
   renderer.setSize(384,384,false);holder.append(canvas);
   canvas.addEventListener('webglcontextlost',()=>{off=true;release();if(selected)draw(selected,0,false)});
   scene=new T.Scene();camera=new T.PerspectiveCamera(31,1,.1,30);camera.position.z=7.5;
   scene.add(new T.HemisphereLight(0xfff1c4,0x485681,1.6));
   for(const [x,y,z,v,intensity] of [[-4,6,3,0xffda9e,2.1],[3,2,-4,0x63fffc,3.8],[1,-3,1,0xb7536b,.6]]){
    const key=new T.DirectionalLight(v,intensity);key.position.set(x,y,z);scene.add(key)
   }
  }
  const id=e.id,w=shapes[id];
  holder.hidden=false;
  Object.assign(holder.style,{left:(e.x-w/2)/16.72+'%',top:(e.y-w/2)/9.41+'%',width:w/16.72+'%',height:w/9.41+'%'});
  model=new T.Group();scene.add(model);
  const paint=(color,metalness=.13,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness:.24,...extra});
  const brass=paint(0xffc452,.44,{emissive:0x3d2002}),aqua=paint(0x83fff5,.12,{emissive:0x0d7777});
  const ruby=paint(0xb72450,.18,{emissive:0x651124});
  const stone=paint(0x8751e8,.18,{flatShading:true,emissive:0x3c1168});
  function put(geo,mat,x=0,y=0,z=0){const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);model.add(mesh);return mesh}
  const box=(w,h,d,m,x,y,z)=>put(new T.BoxGeometry(w,h,d),m,x,y,z);
  const hoop=(r,w,m,x,y,z)=>put(new T.TorusGeometry(r,w,9,60),m,x,y,z);
  const orb=(r,m,x,y,z)=>put(new T.SphereGeometry(r,32,18),m,x,y,z);
  const disc=(a,b,h,m,y)=>put(new T.CylinderGeometry(a,b,h,48),m,0,y);
  switch(id){
   case 'orbitClock':{
    const crystal=paint(0xabfaff,.12,{transparent:true,opacity:.42});
    for(const s of [-1,1]){
     disc(.97,.97,.12,brass,1.34*s);
     disc(s>0?.78:.06,s>0?.06:.78,1.24,crystal,s*.64);
     disc(s>0?.52:.07,s>0?.07:.52,.77,paint(0xffb340),s*.43)
    }
    for(let j=0;j<3;j++)put(new T.CylinderGeometry(.059,.059,2.64,10),brass,.88*Math.cos(j*tau/3),0,.88*Math.sin(j*tau/3));
    break
   }
   case 'system':
    orb(.43,paint(0xffdf99,.1,{emissive:0xff8831}));
    for(let j=0;j<3;j++){
     const r=.8+j*.44;
     hoop(r,.014,brass).rotation.x=Math.PI/2;
     const planet=orb(.15+j*.022,[aqua,ruby,stone][j]);
     planet.userData.orbit={r,j}
    }break;
   case 'relic':
    put(new T.IcosahedronGeometry(1.06),aqua);
    put(new T.IcosahedronGeometry(1.1),paint(0xffd576,.2,{wireframe:true}));
    for(let i=0;i<3;i++){const ring=hoop(1.47+i*.12,.029,brass);ring.rotation.set(i*.74,i*.91,.4)}
    break;
   case 'glass':
    put(new T.OctahedronGeometry(1),stone).scale.set(.83,1.72,.86);
    for(const s of [-1,1])put(new T.OctahedronGeometry(.49),aqua,s*.78,-.7,0).scale.y=1.8;
    break;
   case 'hatter':{
    const felt=paint(0x201a2d,.1);
    disc(1.67,1.65,.1,felt,-.75);disc(1.09,1,1.92,felt,.2);
    disc(1.04,1.03,.36,ruby,-.47);box(.38,.31,.11,brass,0,-.45,1.04);break
   }
   case 'crown':
    disc(1.19,1.18,.55,brass,-.26);
    for(let i=0;i<9;i++){
     const x=Math.sin(tau*i/9),z=Math.cos(tau*i/9);
     put(new T.ConeGeometry(.43,.99,4),brass,x,.5,z);orb(.12,aqua,x,1,z);orb(.16,ruby,x*1.17,-.22,z*1.17)
    }break;
   case 'book':{
    const leather=paint(0x651f26);
    box(1.69,2.25,.35,paint(0xf8d694));box(.18,2.38,.55,leather,-.86);
    for(const z of [-.233,.233]){
     box(1.79,2.39,.1,leather,0,0,z);
     for(const s of [-1,1]){
      box(1.52,.035,.015,brass,0,s*1.04,z*1.23);box(.035,2.08,.015,brass,s*.75,0,z*1.23)
     }
     hoop(.42,.048,brass,0,0,z*1.24);put(new T.OctahedronGeometry(.29),aqua,0,0,z*1.29)
    }break
   }
   case 'key':
    hoop(.52,.11,brass,0,.98);hoop(.28,.069,brass,0,.98);
    disc(.11,.11,2,brass,-.48);
    for(const y of [-1.32,-.93])box(.52,.18,.18,brass,.26,y);
    disc(.19,.19,.11,brass,.27);break;
   case 'lotus':
    for(let i=0;i<16;i++){
     const a=tau*i/8+(i<8 ? .3:0),r=i<8 ? .54:1;
     const petal=orb(.38,paint(i<8?0xffc2ba:0xef84b6),r*Math.sin(a),i<8 ? .4:0,r*Math.cos(a));
     petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=i<8 ? .45:1.15;petal.scale.y=2.2
    }
    orb(.47,brass,0,.55);break;
   case 'lantern':
    orb(1.12,paint(0x71f5ef,.45,{transparent:true,opacity:.55}));put(new T.OctahedronGeometry(.87),aqua);
    hoop(1.42,.054,brass);hoop(1.4,.044,brass).rotation.x=1.4;orb(.19,brass,0,1.45);break;
   case 'saturn':
    orb(.98,paint(0xde8954,.18));
    for(let i=0;i<7;i++)hoop(1.24+i*.085,.032,i%2?brass:stone).rotation.x=1.57;
    for(const y of [-.54,.22,.45])disc(Math.sqrt(.97-y*y),Math.sqrt(.97-y*y),.073,brass,y);
    break;
   case 'moonstone':
    put(new T.DodecahedronGeometry(1.12,1),stone);
    for(let i=0;i<11;i++)put(new T.DodecahedronGeometry(rand(i)*.23),stone,Math.cos(i*4)*1.32,Math.sin(i*4)*1.32,rand(i)-.5);
    break;
   case 'rings':
    for(let i=0;i<8;i++)hoop(1.68-i*.135,.035,i%2?aqua:brass,0,0,.2-i*.26);
    break
  }
 }
 function render(time){
  const id=selected.id;
  draw(selected,time,!!model);
  if(model){
   const fixed=['saturn','lotus','hatter','crown'].includes(id);
   model.rotation.set(id==='saturn' ? .33:fixed ? .32:.15+Math.sin(time*.53)*.27,
    fixed?Math.sin(time*.78)*.41:id==='rings'?Math.sin(time)*.44:time*.61,
    id==='saturn'?-.38:id==='key'?-.48:id==='book' ? .22:.09);
   model.position.y=id==='hatter'?-.21:.1*Math.sin(time*1.66);
   if(id==='orbitClock')model.rotation.z=time*.75;
   if(id==='system'){
    model.rotation.set(.62,0,-.36);
    for(const object of model.children){
     if(!object.userData.orbit)continue;
     const {r,j}=object.userData.orbit,angle=j*2+time*1.46/(1+j);
     object.position.set(Math.cos(angle)*r,0,Math.sin(angle)*r)
    }
   }
   renderer.render(scene,camera)
  }
 }
 let last=0;
 function run(now){
  if(frozen||!selected||reduce.matches)return;
  if(now-last>=1000/24){last=now;render(now/1000)}
  frame=requestAnimationFrame(run)
 }
 function pause(value){
  frozen=value;cancelAnimationFrame(frame);
  if(!value&&selected&&!reduce.matches)frame=requestAnimationFrame(run)
 }
 function show(e){
  cancelAnimationFrame(frame);release();selected=e;
  layer.style.mixBlendMode=['redLamp','smoke','chandelier'].includes(e?.id)?'color':'normal';
  c.clearRect(0,0,1672,941);
  if(!e)return;
  // Зменшуємо витрати GPU на маленьких дисплеях, лишаючи запас для збільшення.
  const width=Math.min(1672,Math.max(768,Math.round((layer.clientWidth||835)*2)));
  if(layer.width!==width){
   layer.width=width;layer.height=Math.round(width*941/1672);
   c.setTransform(width/1672,0,0,layer.height/941,0,0)
  }
  if(shapes[e.id])try{make3D(e)}catch{off=true;release()}
  render(reduce.matches ? .7:performance.now()/1000);pause(frozen)
 }
 reduce.addEventListener('change',()=>show(selected));
 return {show,pause}
})();
