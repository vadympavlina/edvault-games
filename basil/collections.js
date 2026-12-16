// Оформлення зберігається на предметі. Палітра залу впливає тільки на базову колекцію.
const collections=[
 ['Базова','#603120','#ebb774','#2d7662','#e89b34'],
 ['Лофт','#26333c','#ac623c','#995336','#363839'],
 ['Азія','#47251f','#b86939','#b92a25','#e8af4a'],
 ['Франція','#204459','#fff1ce','#367ca1','#cc984a'],
 ['США','#b7c5c9','#fff3d9','#d93536','#697d84'],
 ['Мінімалізм','#e4bc86','#fff9e9','#99b498','#ceb183'],
 ['Бруталізм','#434851','#9ca2a0','#484a4d','#ed7c28']
];
function customTable(g,p,r){
 const style=p.style,[,frame,top,seat,trim]=collections[style];
 const radius=r*.95;
 if([1,2,5].includes(style)){
  for(const q of [-1,1]){
   for(const z of [-1,1])rod(g,[q*.187,.03,z*.186],[q*.162,.414,z*.174],style===2?.033:.022,frame);
   if(style===1)box(g,q*.185,.039,0,.049,.035,.432,frame);
   if(style===2)box(g,0,.154,q*.171,.417,.039,.039,frame)
  }
 }else if(style===6){
  box(g,0,.217,0,.258,.43,.31,frame,.008);
  box(g,0,.063,0,.268,.039,.318,trim)
 }else{
  cylinder(g,0,.034,0,.152,.054,frame,1.22);
  cylinder(g,0,.237,0,.052,.382,frame,1.1);
  ring(g,0,.093,0,.061,.012,trim);
  if(style===3)for(let j=0;j<4;j++){
   const b=group(g,0,0,0,j*PI/2);rod(b,[0,.218,0],[0,.043,.169],.016,frame)
  }
 }
 if((style===3||style===5)&&!p.type.startsWith('oak')&&p.type!=='booth'||p.type==='bistro'){
  cylinder(g,0,.433,0,r,.079,top,1,32);ring(g,0,.451,0,r,.012,trim);
  if(style===3)ring(g,0,.473,0,r*.9,.005,trim)
 }else{
  box(g,0,.431,0,radius*2,.084,radius*2,style===4?frame:top,style===6?.004:.026);
  if(style===4){
   box(g,0,.463,0,1.96*radius,.023,1.96*radius,top,.011);
   for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)if((i+j)%2===0)box(g,.062*i,.476,.062*j,.062,.002,.062,seat)
  }
  if(style===1||p.type.startsWith('oak'))for(let j=-2;j<=2;j++)box(g,j*.092,.474,0,.006,.002,radius*1.92,frame);
  if(style===2){
   box(g,0,.475,0,.177,.004,radius*2,seat);
   for(const q of [-1,1])box(g,q*.071,.478,0,.009,.003,radius*2,trim)
  }
  if(style===6)for(let i=0;i<18;i++)cylinder(g,Math.sin(i*17)*.201,.473,Math.cos(i*39)*.223,.006,.002,'#707374',1,5)
 }
}
function customChair(g,p){
 const n=p.style,[,frame,top,seat,trim]=collections[n],w=p.type==='booth'?.649:.329;
 if(p.type==='booth'){
  box(g,0,.166,0,w,.219,.36,frame,.026);
  box(g,0,.263,0,w,.083,.364,seat,.035);
  box(g,0,.455,.148,w,.376,.1,seat,.042);
  for(let j=-2;j<=2;j++)box(g,j*.118,.465,.198,.013,.286,.015,n===4?top:trim);
  return
 }
 if(n===6){
  for(const q of [-1,1])box(g,w*.36*q,.132,0,.063,.26,.284,top);
  box(g,0,.261,0,w,.08,.312,frame);
  box(g,0,.423,.127,w,.233,.06,top);box(g,0,.492,.161,w,.019,.01,trim);
  return
 }
 for(const q of [-1,1]){
  for(const d of [-1,1])rod(g,[q*w*.393,.004,d*.14],[q*w*.32,.259,d*.094],n===4?.016:.022,frame);
  if(n!==5)rod(g,[q*w*.345,.236,.098],[q*w*.339,.553,.147],.017,frame);
  if(n===1)rod(g,[q*w*.393,.021,-.141],[q*w*.393,.021,.141],.018,frame);
  if(n===2)box(g,q*w*.458,.357,.01,.036,.03,.26,frame)
 }
 box(g,0,.228,0,w,.068,.3,frame,.017);
 box(g,0,.273,0,w,.054,.297,seat,.026);
 if(n===1||n===2){
  for(const y of [.405,.502])box(g,0,y,.143,w,.075,.037,n===2?seat:top,.008);
  if(n===1)for(const q of [-1,1])rod(g,[q*w*.342,.319,.149],[-q*w*.342,.526,.149],.011,frame)
 }else if(n===3){
  ball(g,0,.473,.151,w*.482,.129,.043,frame);
  ball(g,0,.473,.171,w*.406,.108,.036,seat);
  for(const q of [-1,1])rod(g,[-q*w*.214,.41,.212],[q*w*.214,.54,.212],.009,top)
 }else if(n===4){
  box(g,0,.454,.143,w+.024,.298,.101,seat,.045);
  for(const x of [-.057,.057])box(g,x,.454,.195,.019,.245,.007,top);
  box(g,0,.567,.198,w*.882,.016,.012,frame)
 }else box(g,0,.373,.144,w,.204,.056,seat,.026)
}
function finishPiece(g,n){
 const [,frame,top,seat,trim]=collections[n];
 const palette=new Map([[oak,top],[wood,frame],[brown,frame],[gold,trim],[iron,frame],[fabric(),seat],[cabinet(),seat],
  [themes[s.theme][2],frame],['#be6037',seat],['#e37b46',trim],['#ffb555',top],['#aa4431',seat],['#347381',seat],['#b47945',seat]]);
 g.traverse(a=>{
  if(!a.isMesh||a.material.map)return;
  const tone=palette.get('#'+a.material.color.getHexString());
  if(!tone)return;
  if(!materials.has(tone))materials.set(tone,new T.MeshStandardMaterial({color:tone}));
  a.material=materials.get(tone)
 })
}
let collection=0;
function collectionPicker(){
 return '<label class="collection"><span>Стиль предмета</span><select id="selectedStyle" aria-label="Стиль предмета">'+collections.map(([title],i)=>'<option value="'+i+'" '+(collection===i?'selected':'')+'>'+title+'</option>').join('')+'</select><i style="background:linear-gradient(90deg,'+collections[collection][1]+' 33%,'+collections[collection][2]+' 33% 66%,'+collections[collection][3]+' 66%)"></i></label>'
}
document.addEventListener('change',e=>{
 if(e.target.id!=='selectedStyle'||!building)return;
 collection=Number(e.target.value);
 if(choice){
  choice.style=collection;
  if(choice.id){
   remember();s.pieces.find(p=>p.id===choice.id).style=collection;save()
  }
 }
 buildTools()
});
