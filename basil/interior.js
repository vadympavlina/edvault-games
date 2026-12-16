// Матеріали залу й кухні. Малюнки для зразків та поверхонь будуються одним кодом.
const finishes={
 floor:['Підлога','Медовий дуб','Горіх','Лазурна плитка','Шахівниця','Терацо','Теракота','Клен','Паркет'],
 wall:['Шпалери','Оливкове листя','Прованс','Цегла','Пальми','Ар-деко','Блакитна смуга','Квіти','Штукатурка'],
 cabinets:['Фасади кухні','Шавлія','Вишня','Молочний','Індиго','Горіх','Графіт'],
 top:['Стільниці','Мармур','Дуб','Базальт','Фісташка'],
 fabric:['Оббивка','Смарагд','Гірчиця','Вино','Індиго','Персик','Бузок'],
 awning:['Вікна','Смугасті маркізи','Штори','Жалюзі','Відкриті','Галерея'],
 pendants:['Світильники','Латунь','Скло','Ротанг','Лофт'],
 trim:['Гірлянда','Без вогників','Теплі лампочки','Ліхтарики']
};
const colors={
 cabinets:['#477868','#913e35','#ffe7bc','#284563','#99552f','#414248'],
 top:['#f4e6ca','#ca8244','#484856','#9fc1af'],
 fabric:['#247466','#d89226','#b84949','#416798','#e88155','#9675ac'],
 awning:['#d95936','#ac5444','#c8975f','#8fd1df','#b36244'],pendants:['#9a6b33','#ffe4a9','#d5a15c','#32353b'],trim:['#bac4a6','#ffc355','#d86443']
};
const looks=[
 ['Сад на Сицилії',0,0,0,0,0,0,0,0,1],['Паризьке кафе',1,3,1,1,0,2,1,1,1],
 ['Узбережжя',2,2,5,2,1,3,3,2,1],['Міський лофт',0,1,2,5,1,4,2,3,0],
 ['Лавандовий дім',3,6,6,2,0,5,1,1,2],['Золота доба',1,7,4,3,2,1,4,0,2]
];
function lookAtDesign(i){
 const [name,theme,floor,wall,cabinets,top,fabric,awning,pendants,trim]=looks[i];
 return {theme,design:{floor,wall,cabinets,top,fabric,awning,pendants,trim}}
}
const fabric=()=>colors.fabric[s.design.fabric],cabinet=()=>colors.cabinets[s.design.cabinets],slab=()=>colors.top[s.design.top];
function pattern(c,w,h,kind,n){
 const unit=128;
 const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
 const dot=(x,y,rx,ry,col,angle=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill()};
 const random=i=>Math.sin(i*76.847)*.5+.5;
 if(kind==='floor'&&[0,1,6,7].includes(n)){
  const palette=({0:['#d99b5e','#e1a969','#e8b37a','#e3ac70'],1:['#985335','#854332','#ac6941','#9d6040'],6:['#e9c996','#f2d7a8','#e1c294','#f5dcae'],7:['#b87346','#cd8954','#c47f48','#aa6342']})[n];
  rect(0,0,w,h,'#865337');
  function plank(x,y,len,ht,i){
   rect(x+1,y+1,len-2,ht-2,palette[i%4]);
   rect(x+1,y+1,len-2,2,'#fff5c755');
   for(let j=0;j<13;j++)rect(x+5+random(j+i)*len*.33,y+2+(ht-4)*random(i*31+j*4),len*(.14+.48*random(i*3+j)),1,j%4?'#55252312':'#fff2bb44')
  }
  if(n===7){
   for(let y=-1;y<h/unit+2;y++)for(let x=0;x<w/unit;x++){
    c.save();c.translate(x*unit,y*unit);if((x+y)%2){c.translate(unit,0);c.rotate(PI/2)}
    for(let j=0;j<4;j++)plank(0,j*32,128,32,(x*3+y+8+j)%4);
    c.restore()
   }
  }else for(let j=0;j<h/42+1;j++)for(let i=-1;i<w/192;i++)plank(192*i+(j%3)*64,j*42,192,42,Math.floor(random(13*i+j*3)*3.999))
 }else if(kind==='floor'){
  rect(0,0,w,h,'#f7dcad');
  for(let j=0;j<h/80;j++)for(let i=0;i<w/80;i++){
   const x=i*80,y=j*80;
   rect(x+1,y+1,78,78,n===3?((i+j)%2?'#3d5655':'#ffebc6'):n===5?((i+j)%2?'#c76f50':'#d37f53'):'#fff0d4');
   if(n===2||n===5){
    const ink=n===2?'#317783':'#f3bf84';
    for(let m=0;m<4;m++){
     const a=m*PI/2;
     dot(x+40+Math.sin(a)*21,y+40+Math.cos(a)*21,7,15,ink,a);
     dot(x+(m%2)*80,y+Math.floor(m/2)*80,10,10,ink)
    }
    dot(x+40,y+40,6,6,'#d88a47')
   }
  }
  if(n===4)for(let j=0;j<w*h/195;j++)dot(random(j)*w,random(7+j*88)*h,random(j*36)*4+1,3,['#c77353','#bdad8f','#95af93','#e9b96c'][j%4],j);
 }else{
  const base=['#ffe8be','#ffdfbe','#a15637','#285e50','#294350','#e8f3ea','#ffebdc','#efd8b2'][n];
  rect(0,0,w,h,base);
  for(let y=-1;y<h/48+1;y++)for(let x=-1;x<w/48+1;x++){
   const a=x*48+24*(y%2),b=y*48;
   if(n===2){rect(a,b,48,24,'#d29775');rect(a+1,b+1,46,22,'#b96849');rect(a+20,b+24,46,22,'#c57858')}
   if(n===1||n===5)rect(x*48,b,n===5?17:6,48,n===5?'#86bdc8':'#c6775e');
   if(n===0||n===3){
    for(let j=0;j<3;j++)for(const q of [-1,1])dot(a+q*(n===3?9:6),b+j*10,n===3?5:3,n===3?15:9,n===3?'#6ea367':'#9faa68',q*.82);
    dot(a,b+24,3,3,'#e38a38')
   }
   if(n===4)for(const r of [11,16,21]){c.beginPath();c.arc(a,b,r,PI,TAU);c.strokeStyle='#daa15d';c.lineWidth=2;c.stroke()}
   if(n===6){for(let i=0;i<5;i++)dot(a+8*Math.cos(i*1.257),b+8*Math.sin(i*1.257),5,5,'#bd7c98');dot(a,b,5,5,'#f6b332')}
  }
 }
}
function surface(p,x,y,z,w,h,flat){
 const kind=flat?'floor':'wall',n=s.design[kind];
 const map=texture(Math.round(w*128),Math.round(h*128),(c,W,H)=>{
  pattern(c,W,H,kind,n);
  if(!flat)return;
  const inset=13;
  c.fillStyle='#f7e8c7';c.fillRect(0,0,W,240);
  for(let i=0;i<W;i+=32)for(let j=0;j<240;j+=32){
   c.fillStyle=(i+j)%64?'#f7ecd2':'#d7d8ba';c.fillRect(i+1,j+1,30,30)
  }
  for(const [dy,col,size] of [[2,'#824732',11],[12,'#fbdca4',5],[18,'#885632',3]]){
   c.strokeStyle=col;c.lineWidth=size;c.strokeRect(dy,240+dy,W-2*dy,H-240-dy*2)
  }
 });
 const m=new T.Mesh(planeGeo,new T.MeshStandardMaterial({map,roughness:.94}));
 m.userData.unique=true;m.position.set(x,y,z);m.scale.set(w,h,1);if(flat)m.rotation.x=-PI/2;
 m.receiveShadow=true;p.add(m)
}
function curtains(bay,w){
 const green=themes[s.theme][1];
 if(s.design.awning===1){
  rod(bay,[-w/2,1.849,.28],[w/2,1.849,.28],.024,gold);
  for(const q of [-1,1])for(let j=0;j<4;j++){
   const x=q*(w/2-.044-j*.063);
   box(bay,x,1.351,.24+(j%2)*.055,.098,.967,.087,j%2?green:themes[s.theme][2],.033).rotation.z=-q*j*.05;
   box(bay,x,1.174,.312,.078,.047,.056,gold)
  }
 }else if(s.design.awning===2){
  for(let j=0;j<7;j++)box(bay,0,1.82-j*.073,.216,w,.061,.095,j%2?oak:'#c67e47').rotation.x=.28
 }
}
function pendant(a,dark){
 const style=s.design.pendants;
 rod(a,[0,0,0],[0,-.32,0],.012,iron);
 cylinder(a,0,-.302,0,.042,.09,gold);
 if(style===1)ball(a,0,-.43,0,.162,.162,.162,'#ffe19c',16);
 else if(style===2){
  cylinder(a,0,-.438,0,.095,.226,'#ce803d',2.17);
  for(let j=0;j<7;j++)ring(a,0,-.335-.033*j,0,.103+.017*j,.009,'#f8bc75')
 }else{
  cylinder(a,0,-.413,0,.081,.161,style===3?iron:dark,2.53,24);
  ring(a,0,-.495,0,.206,.015,gold);
  if(style===3)for(let i=0;i<6;i++){
   const q=group(a,0,0,0,i*PI/3);
   rod(q,[0,-.49,.18],[0,-.66,.085],.007,iron)
  }
 }
 ball(a,0,-.489,0,.091,.089,.091,'#fff2bc')
}
function lights(g,len){
 if(!s.design.trim)return;
 const count=Math.ceil(len*3);
 let last;
 for(let i=0;i<=count;i++){
  const x=i*len/count,y=2.18-.142*Math.abs(Math.sin(PI*3*i/count)),z=.182;
  if(last)rod(g,last,[x,y,z],.009,iron,5);
  if(i%Math.round(count/3)===0)rod(g,[x,2,0],[x,y,z],.018,gold);
  last=[x,y,z];
  if(i%2===1&&s.design.trim===2){
   ball(g,x,y-.076,z,.084,.105,.084,'#ec6640');
   ring(g,x,y-.122,z,.078,.007,gold)
  }else{
   cylinder(g,x,y-.026,z,.022,.047,iron,1,6);
   ball(g,x,y-.079,z,.047,.056,.047,'#ffdf78',8)
  }
 }
}
function profUnit(a,key){
 if(!key||!s.gear.includes(key)||tier(key)===1)return;
 const rank=tier(key);
 const metal=rank===3?gold:'#d0e1e0';
 if(key==='coffee'||key==='oven'){
  const z=key==='coffee'?.23:.396;
  for(const q of [-1,1])box(a,q*.314,.804,z,.043,.378,.07,metal,.014);
  box(a,0,.995,z,.691,.05,.064,metal,.018)
 }
 if(key==='stove'||key==='grill'){
  for(const q of [-1,1])box(a,.439*q,.62,0,.027,.066,.658,metal);
  box(a,0,.632,.336,.899,.025,.043,metal)
 }
 if(key==='cold')for(const q of [-1,1])box(a,q*.395,1.09,.44,.045,.958,.021,metal)

 box(a,0,.442,.559,.68,.105,.066,rank===3?'#2a4141':'#567b7c',.025);
 box(a,0,.443,.595,.19,.056,.008,'#85ffdf');
 for(const q of [1,-1])for(const off of [.174,.265])cylinder(a,q*off,.445,.6,.03,.032,rank===3?gold:cream).rotation.x=PI/2;
 if(rank===3){
  box(a,0,.075,.516,.845,.037,.057,gold);
  for(const q of [1,-1])box(a,q*.436,.304,.514,.026,.523,.045,gold)
 }
}
function softSeat(g,w=.75,h=.65){
 for(const q of [-1,1])for(const d of [-1,1])cylinder(g,q*(w*.5-.08),.095,d*.135,.025,.18,brown,.87,8);
 box(g,0,.204,0,w,.189,.426,fabric(),.05);
 box(g,0,.305,0,w-.035,.067,.414,fabric(),.03);
 box(g,0,h/2+.11,-.207,w,h-.18,.128,fabric(),.055);
 for(let i=0;i<5;i++)ball(g,(i-2)*w/6,.461,-.14,.014,.015,.014,gold,6)
}
function furnishings(g,p){
 const k=p.type,accent=themes[s.theme][4],dark=themes[s.theme][2];
 if(isMat(p)){
  const round=k==='round',col=k==='carpet'?'#aa4431':round?'#b47945':'#347381';
  for(const [r,c] of [[.494,col],[.461,cream],[.437,col],[.378,cream],[.358,col]]){
   if(round)cylinder(g,0,.002+(1-r)*.009,0,r,.003,c,1,36);
   else box(g,0,.002+(1-r)*.009,0,2*r,.003,2*r,c)
  }
  for(let j=0;j<12;j++){
   const q=group(g,0,.012,0,j*PI/6);
   ball(q,0,0,.197,.041,.002,.12,cream,8)
  }
  cylinder(g,0,.012,0,.068,.002,oak);
 }else if(k==='seat'||k==='sofa'){
  const w=k==='seat'?.48:.884;
  softSeat(g,w);
  for(const q of [-1,1]){
   box(g,q*w*.45,.363,0,.096,.221,.441,fabric(),.045);
   if(k==='sofa')box(g,q*.244,.423,-.068,.192,.18,.065,q===1?gold:cream,.032).rotation.z=q*.26
  }
 }else if(k==='book'||k==='console'||k==='screen'){
  const n=k==='console'?2:4;
  for(const q of [-1,1])box(g,q*.407,n*.161,0,.047,n*.322,.307,brown);
  for(let j=0;j<=n;j++){
   const y=.082+j*.299;
   box(g,0,y,0,.861,.042,.331,oak,.012);
   if(j===n){
    if(k!=='screen'){plant(g,-.224,y+.022,0,.42);plant(g,.23,y+.022,0,.36,'flowers')}
   }else if(k==='book')for(let i=0;i<10;i++){
    const h=.122+.112*Math.abs(Math.sin(i*7+j));
    box(g,i*.074-.329,y+.021+h/2,0,.067,h,.172,[accent,cream,dark,'#789db1',gold][(i+j)%5]);
    box(g,i*.074-.329,y+.071,.09,.062,.017,.01,cream)
   }else if(k==='console'){
    for(const q of [-1,1]){box(g,.194*q,y+.139,0,.371,.249,.312,cabinet(),.013);box(g,.194*q,y+.14,.166,.096,.025,.027,gold)}
   }else{
    for(let i=0;i<8;i++)box(g,i*.096-.338,y+.149,0,.026,.293,.065,wood);
    if(j%2===0)plant(g,j?.19:-.18,y+.018,0,.36)
   }
  }
 }else if(k==='cart'||k==='record'||k==='aquarium'){
  const table=k==='cart';
  for(const q of [-1,1])for(const d of [-1,1]){
   cylinder(g,q*.356,.315,d*.186,.021,.55,table?gold:brown);
   if(table)cylinder(g,q*.356,.068,d*.186,.062,.034,iron).rotation.x=PI/2
  }
  for(const y of [.157,.54])box(g,0,y,0,.824,.062,.456,oak,.024);
  if(table){
   for(const y of [.19,.573])for(let i=-1;i<2;i++)food(g,i*.231,y,0,i===0?17:y>.5?3:8,.84);
   rod(g,[-.358,.591,.189],[-.358,.777,.189],.022,gold);
   rod(g,[-.358,.591,-.189],[-.358,.777,-.189],.022,gold);
   rod(g,[-.358,.777,.189],[-.358,.777,-.189],.022,gold)
  }else{
   box(g,0,.342,0,.785,.34,.411,cabinet(),.025);
   for(let i=-4;i<=4;i++)box(g,i*.081,.352,.207,.034,.273,.018,oak);
   if(k==='record'){
    box(g,0,.632,0,.663,.117,.43,brown,.024);
    cylinder(g,-.066,.702,0,.185,.019,iron,1,32);
    cylinder(g,-.066,.716,0,.058,.017,accent);
    rod(g,[.219,.71,-.141],[.028,.75,.099],.014,gold);
    const horn=group(g,.25,.894,-.091,-.41);horn.rotation.x=1.21;
    cylinder(horn,0,0,0,.194,.32,gold,.175);cylinder(horn,0,.161,0,.166,.01,wood)
   }else{
    box(g,0,.821,0,.762,.491,.385,'#57b5b7',.025);
    box(g,0,1.091,0,.829,.062,.45,iron,.016);
    for(const q of [-1,1]){
     box(g,q*.39,.813,.195,.031,.508,.033,iron);
     for(let j=0;j<3;j++)ball(g,q*(.18+j*.047),.695,.202,.034,.094+j*.035,.021,leaf).rotation.z=q*j*.15
    }
    for(let j=0;j<3;j++){
     const x=j*.185-.179,y=j===1?.754:.914;
     ball(g,x,y,.21,.069,.044,.021,j===1?cream:gold);ball(g,x-.072,y,.21,.021,.039,.022,red);
     ball(g,x+.032,y,.233,.008,.009,.008,iron,6)
    }
   }
  }
 }else if(k==='shade'||k==='lantern'){
  const tall=k==='shade',y=tall?.979:.49;
  cylinder(g,0,.04,0,.175,.08,iron);cylinder(g,0,y*.52,0,.024,y,gold);
  cylinder(g,0,y+.068,0,tall?.164:.155,.345,'#ffe09b',tall?1.58:1,16);
  for(let j=0;j<10;j++){
   const a=group(g,0,y,0,j*PI/5);
   rod(a,[0,.241,.163],[0,-.108,tall?.26:.163],.009,tall?oak:iron)
  }
  ring(g,0,y+.241,0,.165,.014,gold);ring(g,0,y-.108,0,tall?.26:.163,.014,gold);
  if(!tall)cylinder(g,0,y+.327,0,.022,.169,iron,9,8)
 }else if(k==='print'){
  for(const q of [-1,1])rod(g,[q*.287,0,.094],[q*.088,1.24,-.061],.026,brown);
  rod(g,[0,0,-.281],[0,1.2,0],.023,wood);
  box(g,0,.759,.052,.726,.764,.078,oak,.023);
  box(g,0,.757,.096,.653,.672,.023,cream);
  ball(g,.117,.911,.115,.119,.119,.012,'#f3864f',16);
  for(let i=0;i<4;i++)ball(g,(i%2?.1:-.1),.529+i*.047,.128-i*.002,.212,.101,.006,[mint,dark,'#a3bf63','#edb553'][i],16)
 }else if(k==='vases'){
  cylinder(g,0,.182,0,.304,.36,cream);
  for(let i=0;i<3;i++){
   const x=i*.192-.192,h=[.232,.424,.315][i],c=[mint,accent,gold][i];
   ball(g,x,.36+h*.327,0,.099,h*.351,.099,c);cylinder(g,x,.36+h*.728,0,.048,h*.47,c);
   ring(g,x,.36+h*.946,0,.05,.011,gold)
  }
 }else if(k==='boxwood'){
  box(g,0,.185,0,.92,.352,.338,wood,.033);
  for(let i=-4;i<=4;i++)box(g,i*.095,.196,.177,.08,.293,.029,oak);
  for(let i=-2;i<=2;i++)plant(g,i*.166,.266,0,.452,'flowers')
 }else if(['cactus','palm','olive'].includes(k)){
  cylinder(g,0,.19,0,.201,.38,cream,.71);ring(g,0,.356,0,.205,.018,oak);
  cylinder(g,0,.388,0,.185,.018,brown);
  if(k==='cactus'){
   ball(g,0,.652,0,.108,.386,.11,'#428b57');
   for(const q of [-1,1]){
    ball(g,.123*q,.664,0,.146,.06,.061,leaf);
    ball(g,.206*q,.747,0,.062,.142,.069,leaf);ball(g,.206*q,.886,0,.043,.046,.042,accent)
   }
  }else{
   cylinder(g,0,.769,0,.045,.78,wood,1.6);
   for(let j=0;j<16;j++){
    const a=group(g,0,1.07,0,j*2.4);
    if(k==='palm')ball(a,0,j%3*.092,.181,.075,.289,.056,[mint,leaf,'#86aa52'][j%3]).rotation.x=1.99-j%4*.39;
    else{
     const h=j%4*.099;
     rod(a,[0,-.315,0],[0,h,.211],.014,brown);
     ball(a,0,h,.193,.113,.122,.135,['#738d45','#4d743d','#96ae59'][j%3],8);
     ball(a,0,h,.323,.023,.037,.022,iron,6)
    }
   }
  }
 }else return false;
 return true
}
function galleryWall(bay,w,index){
 const size=Math.min(w*.72,1.25);
 box(bay,0,1.32,.083,size+.12,.918,.095,brown,.023);
 box(bay,0,1.32,.136,size+.065,.863,.021,gold);
 box(bay,0,1.32,.15,size+.036,.836,.017,white);
 const paint=texture(480,320,(c,W,H)=>{
  const palette=[['#efc887','#b85936','#bc8048','#39664f','#315045'],['#81c9cf','#ffe5a6','#528798','#386577','#23465e'],['#ffcfc0','#c46343','#9a6563','#68515a','#443341']][index%3];
  c.fillStyle=palette[0];c.fillRect(0,0,W,H);
  c.fillStyle=palette[1];c.beginPath();c.arc(280-index*39,95,58,0,TAU);c.fill();
  for(let j=0;j<3;j++){
   c.fillStyle=palette[j+2];c.beginPath();c.moveTo(0,H);
   for(let i=0;i<=W;i++)c.lineTo(i,168+j*54+36*Math.sin(i*.012+j*3+index));
   c.lineTo(W,H);c.fill()
  }
  for(let i=0;i<5;i++){
   const x=46+i*47+index*28,y=169+i%3*19;
   c.fillStyle='#ffebba';c.fillRect(x,y,37,42);
   c.fillStyle='#b45634';c.beginPath();c.moveTo(x-6,y);c.lineTo(x+17,y-22);c.lineTo(x+43,y);c.fill();
   c.fillStyle=palette[4];c.fillRect(x+12,y+17,11,25)
  }
  for(let j=0;j<4;j++){
   c.fillStyle=palette[4];c.beginPath();c.ellipse(337+j*29,184,11,50+j%2*22,0,0,TAU);c.fill()
  }
 });
 decal(bay,0,1.32,.161,size-.081,.716,paint);
 box(bay,0,.82,.161,size+.23,.051,.272,oak);
 plant(bay,-.416,.853,.183,.429,'flowers');
 for(let j=0;j<3;j++)bottle(bay,.2+j*.096,.853,.18,[mint,red,gold][j],.17+j*.046)
}
