// Відкрита частина залу використовує ту ж сітку й маршрути, що й ресторан.
function deck(g,w,z,end){
 for(let j=0;j<(end-z)*5;j++){
  box(g,w/2,-.011,z+.1+j*.2,w,.026,.195,['#bd8051','#cc915b','#dca16a'][j%3]);
  for(let x=1+(j%3);x<w;x+=3)box(g,x,.003,z+.1+j*.2,.012,.003,.188,brown)
 }
 for(const x of [.035,w-.035]){
  box(g,x,.136,(end+z)/2,.11,.28,end-z,mint);
  box(g,x,.29,(end+z)/2,.13,.04,end-z,oak);
  for(const y of [z+.14,end-.16]){
   cylinder(g,x,.72,y,.027,1.48,brown);
   ball(g,x,1.51,y,.098,.146,.098,'#ffe08c')
  }
  for(let j=0;j<9;j++){
   const p=j/8,h=1.37-.265*Math.sin(p*PI),a=z+.14+(end-z-.3)*p;
   if(j)rod(g,[x,h,a],[x,1.37-.265*Math.sin((j-1)/8*PI),a-(end-z-.3)/8],.01,brown);
   ball(g,x,h-.05,a,.04,.06,.04,j%2?cream:red)
  }
 }
}
function seasonalGarden(g){
 const w=width(),h=depth(),seasonId=season();
 for(const x of [-.54,w+.55]){
  const a=group(g,x,-.33,h*.65);
  if(seasonId===3){
   ball(a,0,.32,0,.34,.36,.34,white);
   ball(a,0,.79,0,.25,.25,.25,white);
   for(const i of [-1,1])ball(a,i*.085,.83,.215,.026,.027,.026,iron);
   ball(a,0,.755,.244,.041,.04,.094,'#ff8136');
   cylinder(a,0,.566,0,.24,.075,red);
   cylinder(a,0,1.021,0,.21,.13,red);
   ball(a,0,1.138,0,.066,.066,.066,white)
  }else if(seasonId===2){
   for(let i=-1;i<=1;i++){
    ball(a,0,.16,i*.34,.205,.165,.19,'#ec7d22');
    cylinder(a,0,.348,i*.34,.024,.087,leaf)
   }
  }else if(seasonId===1){
   cylinder(a,0,.69,0,.023,1.38,wood);
   for(let i=0;i<10;i++){
    const part=group(a,0,1.38,0,TAU*i/10);
    ball(part,.27,0,0,.34,.058,.178,i%2?cream:red).rotation.z=-.3
   }
  }else plant(a,0,0,0,.68,'flowers')
 }
}
function cityCar(color){
 const car=group(moving);
 box(car,0,.28,0,1.68,.388,.78,color,.108);
 box(car,-.085,.602,0,.97,.395,.728,'#33586a',.11);
 box(car,-.085,.794,0,.907,.083,.72,color,.041);
 for(const q of [-1,1]){
  box(car,-.12,.603,q*.367,.065,.33,.02,color);
  box(car,.838,.321,q*.231,.045,.109,.154,'#ffec9a');
  box(car,-.838,.321,q*.231,.045,.109,.154,'#ad3428');
  for(const x of [-.52,.52]){
   cylinder(car,x,.176,q*.381,.18,.12,iron).rotation.x=PI/2;
   cylinder(car,x,.176,q*.448,.09,.022,cream).rotation.x=PI/2
  }
 }
 shadow(car,0,0,2.4,1.1);
 return bake(car,false)
}
const movingCars=[cityCar('#f5a934'),cityCar('#508793')];
let walkers;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const drops=new T.BufferGeometry(),rainPositions=new Float32Array(240*6);
drops.setAttribute('position',new T.BufferAttribute(rainPositions,3));
const rain=new T.LineSegments(drops,new T.LineBasicMaterial({transparent:true,opacity:.62,color:'#e5faff'}));
rain.frustumCulled=false;moving.add(rain);
function animateStreet(now){
 const t=now/1000,w=width(),h=depth(),still=building||reducedMotion.matches;
 walkers??=[3,8,11].map(n=>{
  const a=character(cast,n,null);prepareRig(a);return a
 });
 movingCars.forEach((car,i)=>{
  car.visible=!still;
  car.position.set(i?w+4.76:(t*3.31)%(w+24)-12,-.412,i?h+12-(t*3.02+12)%(h+24):h+3.56);
  car.rotation.y=i?PI/2:0
 });
 walkers.forEach(({root,arms,legs,knees,body},i)=>{
  root.visible=!still;
  const a=t*(.95+i*.14)+i*8,side=i===1,step=Math.sin(a*6);
  root.position.set(side?w+.83:(a%(w+17))-9,-.33,side?h+6-a%(h+14):h+.91);
  root.rotation.y=side?PI:PI/2;body.position.y=.029*Math.abs(step);
  for(const k of [0,1]){
   legs[k].rotation.x=step*(k?.48:-.48);
   knees[k].rotation.x=Math.max(0,Math.cos(a*6)*(k?.55:-.55));
   arms[k].rotation.x=step*(k?-.42:.42)
  }
 });
 rain.visible=!still&&s.day%4===0;
 if(!rain.visible)return;
 const snow=season()===3;
 for(let i=0;i<rainPositions.length;i+=6){
  const x=((i*2.713)%(w+9))-4.5,z=((i*4.389)%(h+9))-4.5;
  const y=5-((i*.555+t*(snow?1:4))%5);
  const skip=x>-.12&&x<w+.12&&z>-.12&&z<h+.12;
  const u=x+(snow?Math.sin(t+i)*.22:0);
  rainPositions[i]=u;rainPositions[i+1]=y;rainPositions[i+2]=z;
  rainPositions[i+3]=u+(skip?0:.036);rainPositions[i+4]=y-(skip?0:snow?.045:.24);rainPositions[i+5]=z
 }
 drops.attributes.position.needsUpdate=true
}
