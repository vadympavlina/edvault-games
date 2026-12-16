// Світ у клітинках. Вісь Y спрямована вгору, Z — у бік входу.
const T=THREE, $=id=>document.getElementById(id), PI=Math.PI, TAU=PI*2;
const cream='#fff1cf',white='#fffaf0',wood='#ac5831',oak='#df9855',gold='#e59b39',iron='#303b40',brown='#613629',mint='#39816c',red='#da4a29',leaf='#559839';
const group=(p,x=0,y=0,z=0,a=0)=>{const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);g.rotation.y=a;return g};
const v3=(...a)=>new T.Vector3(...a);
const geometries=new Map(),materials=new Map();
const standard=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
function geometry(id,make){
 if(!geometries.has(id))geometries.set(id,make());return geometries.get(id)
}
function solid(p,geo,x,y,z,w,h,d,col){
 if(!materials.has(col))materials.set(col,new T.MeshStandardMaterial({color:col,roughness:.8}));
 const a=new T.Mesh(geo,materials.get(col));a.position.set(x,y,z);a.scale.set(w,h,d);p.add(a);return a
}
function box(p,x,y,z,w,h,d,col,b=0){
 if(!b)return solid(p,geometry('b',()=>new T.BoxGeometry()),x,y,z,w,h,d,col);
 const g=geometry([w,h,d,b].join(':'),()=>{
  const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.attributes.position,n=g.attributes.normal;
  const r=Math.min(w/2,h/2,d/2,b),v=v3(),corner=v3();
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i);
   corner.set(Math.sign(v.x)*(w/2-r),Math.sign(v.y)*(h/2-r),Math.sign(v.z)*(d/2-r));
   v.sub(corner);for(const axis of ['x','y','z'])if(Math.abs(v[axis])<r-.00001||v[axis]*corner[axis]<0)v[axis]=0;
   if(!v.lengthSq())v.fromBufferAttribute(n,i);
   v.normalize();n.setXYZ(i,v.x,v.y,v.z);
   v.multiplyScalar(r).add(corner);a.setXYZ(i,v.x,v.y,v.z)
  }
  return g
 });
 return solid(p,g,x,y,z,1,1,1,col)
}
function ball(p,x,y,z,w,h,d,col,smooth=10){
 return solid(p,geometry('s'+smooth,()=>new T.SphereGeometry(1,smooth,Math.ceil(smooth*.65))),x,y,z,w,h,d,col)
}
function cylinder(p,x,y,z,r,h,col,ratio=1,sides=16){
 return solid(p,geometry('c'+ratio+':'+sides,()=>new T.CylinderGeometry(1,ratio,1,sides)),x,y,z,r,h,r,col)
}
function rod(p,a,b,r,col,sides=8){
 const start=v3(...a),end=v3(...b),center=start.clone().lerp(end,.5);
 const m=cylinder(p,center.x,center.y,center.z,r,start.distanceTo(end),col,1,sides);
 m.quaternion.setFromUnitVectors(v3(0,1,0),end.sub(start).normalize());return m
}
function ring(p,x,y,z,r,t,col){
 const a=solid(p,geometry('o'+t/r,()=>new T.TorusGeometry(1,t/r,6,24)),x,y,z,r,r,r,col);a.rotation.x=PI/2;return a
}
// Об’єднуємо тверді частини в локальних координатах. Суглоби й текст залишаються незалежними.
function bake(root,shadow=true){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),objects=[];
 let size=0,count=0;
 root.traverse(m=>{
  if(m.isMesh&&!m.userData.keep&&!m.material.map&&m.material!==standard){
   objects.push(m);size+=m.geometry.attributes.position.count;count+=m.geometry.index.count
  }
 });
 if(!size)return root;
 const pos=new Float32Array(size*3),norm=new Float32Array(size*3),colors=new Float32Array(size*3);
 const idx=size>65535?new Uint32Array(count):new Uint16Array(count);
 let i=0,j=0;const m4=new T.Matrix4(),m3=new T.Matrix3(),v=v3();
 for(const a of objects){
  const g=a.geometry,attr=g.attributes;
  m4.multiplyMatrices(inv,a.matrixWorld);m3.getNormalMatrix(m4);
  for(const k of g.index.array)idx[j++]=k+i;
  for(let l=0;l<attr.position.count;l++,i++){
   v.fromBufferAttribute(attr.position,l).applyMatrix4(m4).toArray(pos,i*3);
   v.fromBufferAttribute(attr.normal,l).applyNormalMatrix(m3).toArray(norm,i*3);
   a.material.color.toArray(colors,i*3)
  }
  a.removeFromParent()
 }
 const g=new T.BufferGeometry();
 for(const [name,buffer] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(name,new T.BufferAttribute(buffer,3));
 g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
 const m=new T.Mesh(g,standard);m.userData.baked=true;m.castShadow=shadow;m.receiveShadow=true;root.add(m);
 return root
}
function release(root){
 root.traverse(m=>{
  if(m.userData.baked)m.geometry.dispose();
  if(m.userData.unique){m.material.map?.dispose();m.material.dispose()}
 });
 root.clear();root.removeFromParent()
}
function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const planeGeo=geometry('plane',()=>new T.PlaneGeometry());
function decal(p,x,y,z,w,h,map,flat=false){
 const m=new T.Mesh(planeGeo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 m.userData.unique=true;p.add(m);m.position.set(x,y,z);m.scale.set(w,h,1);
 if(flat)m.rotation.x=-PI/2;return m
}
const blobMat=new T.MeshBasicMaterial({map:texture(64,64,ctx=>{
 const g=ctx.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'#381c0d80');g.addColorStop(.48,'#45220855');g.addColorStop(1,'#381c0d00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
}),transparent:true,depthWrite:false});
function shadow(p,x,z,w,d,y=.012){
 const m=new T.Mesh(planeGeo,blobMat);p.add(m);m.rotation.x=-PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);return m
}
function print(p,x,y,z,w,h,text,col=cream){
 const t=texture(640,160,(ctx,W,H)=>{
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 112px Rubik, sans-serif';ctx.fillStyle=col;
  ctx.fillText(text,W/2,H*.53,W*.98)
 });
 return decal(p,x,y,z,w,h,t)
}
function plant(p,x,y,z,scale=1,type='fig'){
 const a=group(p,x,y,z);a.scale.setScalar(scale);
 cylinder(a,0,.15,0,.196,.30,'#be6037',.72);cylinder(a,0,.284,0,.209,.072,'#e37b46');
 cylinder(a,0,.323,0,.178,.018,'#573522');
 if(type==='pot'){
  cylinder(a,0,.60,0,.038,.59,brown);
  for(let i=0;i<11;i++){
   const ang=i*2.4,u=.22*Math.cos(ang),v=.22*Math.sin(ang),yy=.87+.14*Math.sin(i*4.17);
   ball(a,u,yy,v,.203,.193,.206,['#42853c','#599334','#73af3b'][i%3],8);
   ball(a,u*1.81,yy-.032,v*1.81,.059,.078,.059,'#ffbb11',8)
  }
  ball(a,0,1.05,0,.28,.27,.27,'#87b335')
 }else for(let i=0;i<14;i++){
  const b=group(a,0,.3,0,i*2.4),floral=type==='flowers';
  const length=floral?.13:.235+i%3*.045;
  const item=ball(b,0,length*.83,.088+i%3*.025,.078,length,.045,['#336940','#468838','#81b431','#579639'][i%4],8);
  item.rotation.x=.32+i%4*.24;
  if(floral){
   const h=.52+i%3*.05;
   ball(b,0,h,.136,.082,.064,.069,['#ff7e63','#fff5cc','#ed4834'][i%3],8);
   ball(b,0,h+.045,.15,.034,.032,.034,'#ffb12c',6)
  }
 }
}
function bottle(p,x,y,z,col,h=.26){
 cylinder(p,x,y+h*.36,z,.047,h*.72,col,1,10);
 cylinder(p,x,y+h*.80,z,.023,h*.4,col,1,10);
 cylinder(p,x,y+h*.5,z,.048,h*.25,cream,1,10);cylinder(p,x,y+h,z,.026,.029,gold,1,8)
}
function food(p,x,y,z,dish=-1,scale=1){
 const a=group(p,x,y,z);a.scale.setScalar(scale);
 cylinder(a,0,.019,0,.122,.033,white,.73);ring(a,0,.036,0,.1,.006,'#ecd6b3');
 if(dish<0)return;
 if(dish===starterDish.id){
  for(let i=0;i<10;i++){
   const angle=i*2.4;
   ball(a,Math.sin(angle)*.061,.06,Math.cos(angle)*.06,.047,.025,.041,i%2?'#67ac35':'#98c745',8);
   if(i%2)ball(a,Math.cos(angle)*.054,.092,Math.sin(angle)*.054,.032,.027,.032,'#ef492c',8)
  }
  return
 }
 if(dish>10){
  const visual=[2,1,3,3,4,5,8,6,7,7,8,10,2,9][dish-11];
  if(dish===11){
   cylinder(a,0,.076,0,.11,.091,white,.62);
   cylinder(a,0,.122,0,.1,.005,'#d6482a');ring(a,0,.127,0,.043,.007,cream);return
  }
  if(dish===22){
   for(const [i,c] of [oak,leaf,brown,gold,red,oak].entries())cylinder(a,0,.059+i*.021,0,.083,.024,c);
   ball(a,0,.171,0,.088,.045,.088,oak);return
  }
  if(dish===24){
   for(const q of [-1,1]){
    rod(a,[q*.041,.074,-.119],[q*.041,.074,.119],.004,wood);
    for(let i=0;i<4;i++)box(a,q*.041,.072,i*.046-.075,.054,.049,.045,i%2?leaf:'#ed8551',.008)
   }
   return
  }
  dish=visual
 }
 if([3,4].includes(dish)){
  cylinder(a,0,.093,0,.068,.115,cream,.75);
  cylinder(a,0,.152,0,.057,.004,dish===4?'#d87c88':brown);
  ball(a,0,.157,0,.039,.006,.027,'#fff5d9');
  ring(a,.067,.099,0,.032,.009,white).rotation.x=0;return
 }
 if(dish===7){
  cylinder(a,0,.069,0,.086,.078,'#94d3b6',.68);
  for(let j=0;j<3;j++)ball(a,.045*Math.sin(j*2.1),.142,.045*Math.cos(j*2.1),.058,.057,.06,[cream,'#ef758a','#9cc06b'][j]);
  rod(a,[.028,.139,0],[.081,.252,0],.017,oak);
  return
 }
 if(dish===8){
  for(let j=0;j<5;j++)box(a,0,.053+.028*j,0,.142,.028,.115,j%2?'#e27a80':cream);
  ball(a,.01,.199,0,.037,.038,.034,red);return
 }
 if(dish===1){
  cylinder(a,0,.058,0,.108,.042,cream,.82);
  for(let i=0;i<5;i++)ring(a,Math.sin(i*3)*.014,.074+i*.008,0,.077-i*.009,.011,'#ffb438')
 }else if(dish===5){
  cylinder(a,0,.054,0,.102,.036,oak);cylinder(a,0,.075,0,.089,.01,'#edb438')
 }else if([0,6,9,10].includes(dish)){
  box(a,0,.065,0,.157,.055,.097,dish===9?'#fc8363':oak,.02)
 }else cylinder(a,0,.055,0,.11,.05,'#dec295',.72)
 for(let i=0;i<7;i++){
  const color=['#f74e22','#679a2b','#fff4bb'];
  const r=.023;
  ball(a,Math.sin(i*2)*.055,(dish===1?.118:.092)+(i%2)*.011,Math.cos(i*2)*.05,r,r*.84,r,color[i%3],6)
 }
}
const seatsOf=p=>seatTurns(p).map(i=>i*PI/2);
function chair(g){
 for(const x of [-.114,.114])for(const z of [-.102,.102]){
  rod(g,[x,.245,z],[x*1.2,.006,z*1.23],.021,brown);
  if(z>0)rod(g,[x,.24,z],[x,.54,z+.045],.021,wood)
 }
 box(g,0,.227,0,.307,.062,.306,wood,.025);
 box(g,0,.272,0,.31,.067,.295,fabric(),.03);
 box(g,0,.506,.148,.32,.153,.066,fabric(),.032);
 box(g,0,.58,.144,.326,.028,.074,oak,.012)
}
function furniture3(p,parent){
 const g=group(parent,p.x+.5,0,p.y+.5),n=capacity(p);
 if(!isMat(p))shadow(g,0,0,n?1.14:.78,n?1.14:.78);
 // Одна вісь для корпуса, посуду, всіх стільців та декору.
 g.rotation.y=p.r*PI/2;
 if(n){
  const r=n===1?.266:.322;
  if(p.style)customTable(g,p,r);else{
  cylinder(g,0,.036,0,.153,.068,iron,1.15);
  cylinder(g,0,.225,0,.052,.394,iron);ring(g,0,.098,0,.057,.015,gold);
  if(p.type.startsWith('oak')||p.type==='booth'){
   box(g,0,.438,0,.573,.067,.573,wood,.027);box(g,0,.461,0,.589,.024,.589,oak,.011);
   for(let k=-2;k<3;k++)box(g,k*.099,.474,0,.005,.001,.566,wood)
  }else{
   cylinder(g,0,.415,0,r,.061,wood,1,32);
   cylinder(g,0,.452,0,r+.006,.038,p.type==='bistro'?white:'#efb46b',1,32);
   ring(g,0,.472,0,r-.017,.006,gold)
  }
  const runner=group(g,0,.473,0);
  box(runner,0,0,0,.175,.008,r*1.99,'#f6e5c1');
  for(const x of [-.069,.069])box(runner,x,.005,0,.015,.004,r*1.98,themes[s.theme][4]);
  for(const z of [-r,r])box(runner,0,-.049,z,.173,.103,.01,'#f5e6be');
  }
  for(const a of seatsOf({...p,r:0})){
   const pos=group(g,0,0,0,a);
   const seat=group(pos,0,0,.493);
   if(p.style)customChair(seat,p);else if(p.type==="booth"){seat.rotation.y=PI;softSeat(seat,.715,.644)}else chair(seat);shadow(pos,0,.49,.42,.4);
   cylinder(pos,0,.481,r*.64,.103,.007,'#99603e',1,20);
   box(pos,.104,.488,.184,.018,.011,.116,'#fbe0a2');
   box(pos,.104,.498,.184,.009,.009,.085,'#c7c3bd');
  }
  cylinder(g,0,.53,0,.038,.12,white,1.3);
  for(let i=-1;i<2;i++){
   rod(g,[0,.565,0],[i*.044,.65-i*.019,.016*i],.006,leaf);
   ball(g,i*.044,.65-i*.019,.016*i,.038,.036,.038,['#ef5541','#ffbf26','#ff8046'][i+1],8)
  }
 }else if(p.type==='lamp'){
  cylinder(g,0,.03,0,.17,.06,iron);cylinder(g,0,.598,0,.021,1.15,gold);
  cylinder(g,0,1.13,0,.155,.279,'#ffb555',1.54);
  ring(g,0,.99,0,.24,.012,wood);ball(g,0,.99,0,.10,.094,.10,'#fff7b1')
 }else if(p.type==='case'){
  box(g,0,.205,0,.848,.41,.56,themes[s.theme][2],.03);
  for(const x of [-.396,.396])for(const z of [-.23,.23])box(g,x,.64,z,.026,.55,.026,gold);
  for(let j=0;j<2;j++){
   box(g,0,.415+.23*j,0,.84,.034,.56,cream);
   for(let k=-1;k<=1;k++)food(g,k*.24,.436+j*.23,.04,7+j,.86)
  }
  box(g,0,.907,0,.90,.069,.61,oak,.026)
 }else if(!furnishings(g,p))plant(g,0,0,0,.96,p.type);
 if(!n&&p.style)finishPiece(g,p.style);
 return bake(g)
}
function cabinetry(g,x,z,w,d,h){
 const cl=cabinet();
 box(g,x,h/2,z,w-.02,h,d,cl,.035);
 for(let i=0;i<2;i++){
  const u=x+(i-.5)*w*.47;
  box(g,u,h*.48,z+d*.5,w*.439,h*.75,.035,cl,.014);
  box(g,u,h*.48,z+d*.5+.021,w*.375,h*.6,.019,new T.Color(cl).multiplyScalar(1.29).getHex());
  if(s.design.cabinets===4)for(let j=-2;j<3;j++)box(g,u+.067*j,.223,.415,.019,.176,.012,wood);
  if([1,2].includes(s.design.cabinets))ball(g,u,h*.69,z+d*.5+.048,.021,.021,.026,s.design.cabinets===2?iron:gold);
  else box(g,u,h*.691,z+d*.5+.045,w*.164,.025,.046,gold);
  if(s.design.cabinets===5||s.design.cabinets===3){
   for(const y of [.16,.284])box(g,u,y,z+d*.5+.034,.381,.008,.005,iron)
  }
 }
 box(g,x,h,z,w+.009,.077,d+.064,slab(),.023)
}
function kitchen3(g){
 counterDisplay=null;
 const w=width(),dark=themes[s.theme][2],slots=stations();
 for(let i=0;i<w;i++){
  const key=s.gear.find(k=>slots[k]===i);
  if(!s.expand&&!key&&i!==slots.board&&i!==4)continue;
  const a=group(g,i+.5,0,.425);
  profUnit(a,key);
  if(key==='cold'){
   box(a,0,.831,0,.896,1.662,.751,'#9ac8ba',.072);
   box(a,0,1.093,.38,.82,1.001,.067,'#f9e9c7',.031);
   box(a,0,.998,.42,.664,.768,.03,'#37706d',.022);
   for(const y of [.68,.98,1.261]){
    box(a,0,y,.451,.665,.023,.119,'#ddd5b7');
    for(let j=-2;j<3;j++)bottle(a,j*.119,y+.012,.49,['#9ace5a','#d9733a','#fabb40'][j+2>2?1:j+2],.18)
   }
   box(a,0,.304,.39,.816,.49,.061,'#ffedce',.03);
   box(a,0,.457,.44,.31,.035,.058,iron);
   box(a,-.36,1.03,.473,.03,.378,.041,iron);
   print(a,0,1.475,.429,.58,.146,'FRESCO',dark);continue
  }
  cabinetry(a,0,0,1,.756,.551,i%2?'#bd743b':wood);
  if(key==='stove'||key==='grill'){
   box(a,0,.597,0,.915,.04,.66,iron,.018);
   box(a,0,.30,.461,.91,.49,.126,'#879998',.02);
   box(a,0,.238,.533,.75,.261,.04,'#34343d',.02);
   box(a,0,.388,.55,.69,.041,.065,'#c9c9c4');
   for(let j=0;j<5;j++)cylinder(a,-.32+j*.16,.479,.541,.041,.052,j===0?red:iron).rotation.x=PI/2;
   for(let j of [-1,1])for(let k of [-1,1]){
    const u=j*.219,b=k*.16;
    cylinder(a,u,.633,b,.13,.036,'#101921');ring(a,u,.656,b,.09,.013,'#ff7335')
   }
   for(let j of [-1,1]){
    cylinder(a,j*.212,.73,.12,.171,.145,j<0?'#c65c31':'#a5b3ab',.81);
    cylinder(a,j*.212,.807,.12,.143,.007,j<0?'#ed8834':'#c8351c');
    ring(a,j*.212,.809,.12,.168,.009,cream);
    box(a,j*.212,.75,.12,.412,.03,.047,iron);
    for(let v=0;v<4;v++)ball(a,j*.212+Math.cos(v*2)*.083,.809,.12+Math.sin(v*2)*.082,.025,.016,.025,v%2?leaf:cream,6)
   }
  }else if(key==='oven'){
   ball(a,0,.63,-.04,.427,.49,.39,'#c0532a',18);
   box(a,0,.739,.294,.58,.298,.21,'#87311c',.057);
   box(a,0,.73,.405,.497,.246,.024,'#51271e',.011);box(a,0,.69,.424,.427,.094,.021,'#ff8d2b');
   cylinder(a,0,1.131,-.11,.111,.30,iron)
  }else if(key==='coffee'){
   box(a,0,.79,0,.7,.411,.441,red,.064);box(a,0,.826,.206,.598,.201,.081,iron,.019);
   for(let j=-1;j<=1;j++)cylinder(a,j*.17,.874,.249,.032,.024,gold).rotation.x=PI/2;
   food(a,0,.619,.3,3,.83);
   box(a,0,1.001,0,.67,.026,.36,gold)
  }else if(i===4&&s.expand){
   box(a,0,.594,0,.742,.019,.464,iron,.008);
   box(a,0,.605,0,.647,.012,.389,'#638f95');
   rod(a,[0,.59,-.25],[0,.911,-.25],.026,iron);rod(a,[0,.911,-.25],[0,.911,0],.026,iron);
   cylinder(a,0,.882,0,.027,.074,'#a59368')
  }else if(i===slots.board){
   box(a,0,.614,.05,.751,.052,.39,oak,.02);
   for(let v=0;v<6;v++)ball(a,-.245+.109*v,.672,.05+Math.sin(v)*.075,.068,.053,.055,v%2?'#e94425':'#80ad2a',8);
   box(a,.21,.684,.173,.249,.014,.047,iron)
  }else if(!s.expand){
   for(let j=0;j<3;j++)food(a,0,.6+.039*j,.1)
  }else if(i===0||i===7)plant(a,0,.6,0,.68);
  else{
   for(let v=0;v<5;v++)food(a,-.22,.6+.039*v,.123);
   for(let j=0;j<3;j++)bottle(a,.21+.136*(j%2),.591,-.21+.157*j,[mint,red,gold][j],.251+j*.047)
  }
 }
 const counter=group(g,4,0,2.5);
 shadow(counter,0,0,2.64,1.31);
 box(counter,0,.302,0,1.91,.605,.682,cabinet(),.047);
 for(let i=-10;i<=10;i++)box(counter,i*.087,.318,.352,.046,.501,.04,new T.Color(cabinet()).multiplyScalar(1.37).getHex());
 for(const h of [.082,.571])box(counter,0,h,.36,1.91,.034,.04,gold);
 box(counter,0,.634,0,2,.104,.793,oak,.034);
 box(counter,0,.693,0,2,.026,.798,slab(),.012);
 box(counter,0,.326,.388,1.05,.32,.055,cream,.022);
 print(counter,0,.33,.423,.97,.263,s.name.toUpperCase(),dark);
 if(!s.expand)return;
 box(counter,-.66,.75,.07,.39,.087,.34,iron,.018);
 const term=group(counter,-.66,.918,.05);term.rotation.x=-.29;
 box(term,0,0,0,.403,.301,.065,iron,.027);box(term,0,0,.035,.352,.246,.009,'#91c2aa');
 for(let i=0;i<3;i++)box(term,-.055,.058-.06*i,.043,.181,.027,.005,cream);
 counterDisplay=group(counter,.114,.719,.069);
 plant(counter,.764,.714,0,.54,'flowers')
}
let chalkTexture,counterDisplay;
function refreshMenuDisplay(){
 menuDisplayDirty=false;
 if(!chalkTexture)return;
 const key=s.menu.slice(0,3).map(i=>i+':'+s.prices[i]).join();
 if(chalkTexture.userData.key!==key){
  const canvas=chalkTexture.image;
  paintMenu(canvas.getContext('2d'),canvas.width,canvas.height);
  chalkTexture.userData.key=key;chalkTexture.needsUpdate=true;hallVersion++
 }
 if(counterDisplay&&counterDisplay.userData.dish!==s.menu[0]){
  for(const child of [...counterDisplay.children])release(child);
  const plate=group(counterDisplay);
  food(plate,0,0,0,s.menu[0],1.38);bake(plate,false);
  counterDisplay.userData.dish=s.menu[0]
 }
 dirtyFrame=true
}
function chalk(p,x){
 const g=group(p,x,1.514,.075);
 box(g,0,0,0,1.34,.815,.119,oak,.026);
 box(g,0,0,.065,1.24,.72,.03,'#233f36');
 chalkTexture=texture(512,288,()=>{});
 decal(g,0,0,.09,1.22,.694,chalkTexture)
}
function paintMenu(a,w,h){
  a.clearRect(0,0,w,h);
  a.textAlign='center';a.fillStyle='#ffe09d';a.font='bold 59px Georgia';a.fillText('МЕНЮ',w/2,68);
  a.fillRect(71,86,370,2);a.font='600 32px Rubik';a.fillStyle='#fff6d4';
  for(let i=0;i<3;i++){
   const r=recipes[s.menu[i]??s.menu[0]];
   if(!r||!s.menu.includes(r.id)||i>=s.menu.length)continue;
   a.textAlign='left';a.fillText(r.name,49,143+i*53,313);a.textAlign='right';a.fillText(s.prices[r.id],458,143+i*53)
  }
}
function wall3(root,len,windows){
 const [_,green,dark,light,accent]=themes[s.theme];
 box(root,len/2,1,-.061,len,2.02,.151,windows?'#ffe0a8':'#f7cb92');
 surface(root,len/2,1.327,.024,len,1.286,false);
 lights(root,len);
 box(root,len/2,2.04,-.039,len+.19,.117,.2,dark,.015);
 box(root,len/2,1.936,.05,len,.056,.07,oak);
 for(let j=0;j<=len;j++)box(root,j,.35,.078,.066,.72,.08,green);
 box(root,len/2,.335,.045,len,.67,.068,dark);
 box(root,len/2,.639,.088,len,.076,.13,wood);
 box(root,len/2,.699,.097,len,.038,.153,oak);
 for(let x of [.01,len-.012]){
  box(root,x,1,.041,.15,2.12,.191,dark,.014);box(root,x,2.075,.041,.237,.121,.221,oak,.018)
 }
 if(windows){
  const count=len>8?4:len<6?2:3;
  for(let j=0;j<count;j++){
   const step=(len-.22)/count,w=step-.27;
   const bay=group(root,.11+step*(j+.5),0,0);
   if(s.design.awning===4){galleryWall(bay,w,j);continue}
   box(bay,0,1.259,.044,w+.117,1.119,.096,cream);
   box(bay,0,1.24,.107,w,1,.045,'#98dadd');
   const pane=texture(384,210,(a,W,H)=>{
    const g=a.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6bcacf');g.addColorStop(.72,'#fcf5cc');g.addColorStop(1,'#abd468');a.fillStyle=g;a.fillRect(0,0,W,H);
    for(let k=0;k<16;k++){a.beginPath();a.fillStyle=k%2?'#aaca5a':'#72ac57';a.arc(k*26,192+25*Math.sin(k),45,0,TAU);a.fill()}
    for(const x of [70,95,230,291]){a.fillStyle='#ffffff50';a.beginPath();a.moveTo(x,0);a.lineTo(x+17,0);a.lineTo(x-110,H);a.lineTo(x-127,H);a.fill()}
   });
   decal(bay,0,1.252,.133,w,1,pane);
   for(let k=0;k<4;k++)box(bay,(k/3-.5)*w,1.253,.15,.046,1.042,.075,green);
   box(bay,0,1.422,.148,w,.045,.072,green);box(bay,0,.745,.169,w+.142,.086,.309,oak,.014);
   const side=w+.175;
   curtains(bay,w);if(!s.design.awning)for(let k=0;k<11;k++){
    const col=k%2?cream:accent,x=side*((k+.5)/11-.5);
    box(bay,x,1.826,.282,side/11+.005,.056,.54,col).rotation.x=.392;
    box(bay,x,1.678,.524,side/11,.149,.067,col,.024)
   }
   for(let i=0;i<3;i++)plant(bay,(i-1)*.332,.791,.192,.397,i===1?'fig':'flowers')
  }
 }else{
  for(let z=0;z<4;z++)for(let k=0;k<len*4;k++)box(root,k*.25+.125,.308+z*.21,.028,.243,.203,.041,[(k+z)%2?'#a6c6a2':'#c9d9b4'][0]);
  chalk(root,.931);
  if(s.gear.includes('stove')){
   box(root,2.37,1.765,.186,1.19,.289,.444,'#416561',.029);
   box(root,2.37,1.603,.271,1.36,.076,.613,iron,.02);
   box(root,2.37,1.567,.269,1.409,.03,.622,gold);
   if(s.expand){
    rod(root,[3.18,1.801,.136],[4.57,1.801,.136],.021,iron);
    for(let j=0;j<4;j++){
     const x=3.311+j*.338;
     box(root,x,1.623,.127,.039,.395,.04,iron);
     cylinder(root,x,1.349,.137,.155,.083,j%2?'#bd5829':iron,1.14).rotation.x=PI/2;
     cylinder(root,x,1.349,.195,.127,.028,j%2?'#ef9551':'#655754').rotation.x=PI/2
    }
   }
  }
  const sign=group(root,s.expand?5.863:4.26,1.489,.115);
  box(sign,0,0,0,2.212,.804,.112,oak,.052);box(sign,0,0,.053,2.117,.716,.052,dark,.023);
  print(sign,0,.063,.089,1.86,.393,s.name.toUpperCase(),'#ffe4a6');
  print(sign,0,-.167,.089,1.03,.176,level()>=18?'• РЕСТОРАН •':'• БІСТРО •');
  if(level()>=10){
   for(const y of [-.345,.345])box(sign,0,y,.092,2.04,.03,.02,gold);
   for(let i=-1;i<=1;i++)ball(sign,i*.18,.418,.02,.06,i?.06:.09,.05,gold)
  }
  if(s.trophy)for(const q of [-1,1]){
   rod(sign,[.54*q,-.25,.105],[.92*q,-.16,.105],.012,gold);
   for(let i=0;i<4;i++)ball(sign,q*(.62+.08*i),-.203+i*.019,.111,.029,.065,.016,gold).rotation.z=-q*.54
  }
  if(s.expand)for(let i=0;i<2;i++){
   box(root,(len+7)/2,1.225+i*.464,.155,len-7.37,.068,.286,wood);
   for(let j=0;j<(len-7.6)*6;j++)bottle(root,7.327+j*.164,1.262+i*.465,.174,[mint,red,green,gold][(i+j)%4],.186+.054*(j%3))
  }
 }
 const lamps=len<=6?2:3;
 for(let i=0;i<lamps;i++){
  const x=!windows&&!s.expand&&i===1?5.63:len*(i+.5)/lamps,z=windows?.806:.724;
  const a=group(root,x,2.035,z);
  rod(a,[0,0,-z],[0,0,0],.022,iron);
  pendant(a,dark)
 }
 return bake(root)
}
function ground(g){
 const w=width(),h=depth();
 box(g,w/2,-.182,h/2,w+.19,.323,h+.19,'#a5613d',.03);
 box(g,w/2,-.049,h/2,w+.105,.062,h+.105,oak);
 const inside=Math.min(h,terraceRow());
 surface(g,w/2,0,inside/2,w,inside,true);
 if(inside<h)deck(g,w,inside,h);
 for(const [x,z,len,yaw] of [[0,h,3,0],[4,h,w-4,0],[w,h,h,PI/2]]){
  const a=group(g,x,0,z,yaw),green=themes[s.theme][1];
  box(a,len/2,.101,0,len,.201,.159,green);
  box(a,len/2,.208,0,len+.047,.051,.188,oak);
  for(let i=0;i<=len;i++)box(a,i,.149,0,.113,.297,.197,themes[s.theme][2],.011);
  for(let i=0;i<len*6;i++){
   const u=i*.166+.08;
   ball(a,u,.29,0,.143,.117,.135,['#629d37','#80b534','#498941'][i%3],6);
   if(i%3!==1)ball(a,u,.389,.039,.054,.056,.059,i%2?'#ffe9ae':'#ee5c43',6)
  }
 }
 for(const i of [0,1,2])box(g,3.5,-.039-i*.086,h+.12+.195*i,1.08,.099,.253,'#eec284',.014);
 box(g,3.5,.007,h-.254,.94,.016,.455,'#b44729');
 for(let j=0;j<3;j++)box(g,3.5,.019,h-.413+j*.042,.894,.006,.019,'#f69451')
}
function outdoors3(g,groves=[g,g]){
 const w=width(),h=depth();
 box(g,w/2,-.53,h/2,85,.174,85,['#9ac460','#8ebc53','#cfa653','#e4eef4'][season()]);
 box(g,w/2,-.441,h/2,w+5.3,.145,h+5.35,'#c59365',.056);
 for(let i=-3;i<=w+2;i++)for(let k=-3;k<=h+2;k++){
  if(i>=0&&i<w&&k>=0&&k<h)continue;
  const u=i===-3||i===w+2?.5:.992,v=k===-3||k===h+2?.5:.992;
  box(g,i+.5+(i===-3?.25:i===w+2?-.25:0),-.368,k+.5+(k===-3?.25:k===h+2?-.25:0),u,.066,v,(i+k)%2?'#dec294':'#e4ceaa')
 }
 box(g,0,-.446,h+4.158,80,.032,3.014,'#999493');
 box(g,w+4.177,-.447,0,3.06,.031,80,'#999493');
 for(let j=-12;j<20;j++){
  if(j<7||j>9)box(g,1.55*j,-.426,h+4.158,.878,.01,.059,cream);
  if(j<5||j>8)box(g,w+4.177,-.426,1.55*j,.059,.01,.878,cream)
 }
 for(let i=0;i<7;i++)box(g,2.51+i*.31,-.417,h+4.155,.19,.011,2.659,'#f6ebce');
 for(const [x,z,a,len] of [[-.55,-.55,PI/2,h+1.18],[-.55,-.55,0,w+1],[.05,h+1.94,0,2.57],[w-2.13,h+1.94,0,2.53],[w+1.98,.06,-PI/2,h*.41]]){
  const b=group(g,x,-.329,z,a===PI/2?-PI/2:a);
  box(b,len/2,.11,0,len,.22,.43,'#b58257',.03);
  for(let i=0;i<len*3;i++){
   ball(b,i*.329+.08,.335,0,.273,.231,.244,['#609d36','#87b637','#749e29'][i%3],7)
  }
 }
 const tree=(x,z,hue,size,parent=g)=>{
  const palette=season()===2?['#cc7435','#e79b36','#b85a30']:season()===3?['#92b7ad','#6fa297','#c6dad7']:[['#7db534','#74af44','#92c947'],['#4f994e','#489153','#77b754']][hue];
  const a=group(parent,x,-.43,z);a.scale.setScalar(size);
  shadow(a,0,0,1.9,1.72,.016);
  cylinder(a,0,.65,0,.076,1.31,'#8a5033',1.8,9);
  for(let i=0;i<6;i++){
   const x=Math.sin(i*2.7)*.45,z=Math.cos(i*2.7)*.45,y=1.2+i*.098;
   if(i%2)rod(a,[0,.73,0],[x,y,z],.062,brown);
   ball(a,x,y,z,.511,.596,.522,palette[i%3],8)
  }
  ball(a,0,1.94,0,.661,.628,.626,season()===3?'#edf6f5':season()===2?'#f1af32':hue?'#7eb74c':'#a5ca3e',9)
 };
 for(let i=-4;i<=15;i+=2){
  tree(i,-2.02,i%4?1:0,.947+Math.cos(i*3)*.157,groves[0]);
  tree(-1.94,i,i%4?0:1,.905+Math.cos(i*3)*.19,groves[1]);
  if(i%4===0){tree(w+6.98,i,0,.88);tree(i,h+7.112,1,.91)}
 }
 for(let i=0;i<160;i++){
  const x=Math.sin(i*377)*14+4,z=Math.cos(i*17)*12+4;
  if(x>-2.65&&x<w+5.95&&z>-2.65&&z<h+5.95)continue;
  const a=group(g,x,-.434,z);
  ball(a,0,0,0,.252,.015,.132,'#89b351',6);ball(a,0,.042,0,.052,.064,.051,i%2?cream:'#fff094',6)
 }
 for(const [x,z] of [[-.57,h+.76],[w+.68,-.44],[w+1.77,h+1.94]]){
  const a=group(g,x,-.336,z);
  shadow(a,0,0,.61,.52);
  cylinder(a,0,.12,0,.112,.25,iron,1.41);
  cylinder(a,0,.934,0,.041,1.7,iron);
  cylinder(a,0,1.727,0,.115,.069,gold);
  cylinder(a,0,1.923,0,.166,.365,'#ffdf87',.7,6);
  for(let i=0;i<6;i++){
   const b=group(a,0,0,0,i*PI/3);
   rod(b,[0,1.735,.124],[0,2.117,.166],.017,iron)
  }
  cylinder(a,0,2.164,0,.032,.165,iron,6.6,6);ball(a,0,2.259,0,.048,.059,.048,gold)
 }
 const board=group(g,2.45,-.331,h+.746,.38);
 for(const x of [-.288,.288])for(const z of [-1,1])rod(board,[x,0,z*.244],[x,.976,0],.038,wood);
 const m=group(board,0,.55,.134);m.rotation.x=-.234;
 box(m,0,0,0,.61,.677,.067,oak,.021);box(m,0,0,.042,.54,.606,.023,'#274338');
 print(m,0,.175,.057,.495,.144,s.campaign?'АКЦІЯ':'МЕНЮ');for(let i=0;i<4;i++)box(m,0,.029-i*.075,.059,.355+.044*Math.cos(i),.016,.008,cream);
 // Уздовж вулиці — лавка та припаркований скутер.
 const bench=group(g,w+1.65,-.33,h*.685,-PI/2);
 for(const x of [-.65,.65]){
  for(const z of [-.184,.184])box(bench,x,.18,z,.074,.36,.075,iron);
  box(bench,x,.53,-.211,.067,.691,.072,iron)
 }
 for(let i=0;i<3;i++){
  box(bench,0,.373,.165-i*.163,1.715,.061,.146,oak,.015);
  if(i!==2)box(bench,0,.635+i*.183,-.24,1.71,.155,.053,wood,.009)
 }
 const bike=group(g,w-2.95,-.333,h+1.425,.34);
 shadow(bike,0,0,1.87,.711);
 for(const x of [-.566,.569]){
  const wheel=group(bike,x,.199,0);
  cylinder(wheel,0,0,0,.201,.125,iron).rotation.x=PI/2;
  cylinder(wheel,0,0,0,.131,.144,cream).rotation.x=PI/2;
  cylinder(wheel,0,0,0,.072,.158,'#8b9696').rotation.x=PI/2;
 }
 box(bike,-.09,.299,0,1.06,.123,.331,red,.041);
 ball(bike,-.418,.417,0,.41,.231,.241,'#e74324');
 box(bike,-.323,.628,0,.593,.129,.348,brown,.058);
 rod(bike,[.554,.19,0],[.28,.925,0],.066,iron);
 box(bike,.399,.522,0,.165,.623,.33,'#ef6335',.058).rotation.z=.342;
 rod(bike,[.281,.925,-.323],[.281,.925,.323],.034,iron);
 ball(bike,.36,.883,0,.134,.127,.134,red);
 cylinder(bike,.474,.897,0,.087,.038,cream).rotation.z=PI/2
}
