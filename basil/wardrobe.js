const textiles=[
 ['Базилік','#ffbc4b','#185446','#e05338'],['Сомельє','#fff1cc','#912f43','#242730'],
 ['Пекар','#fffdf4','#f2e0c3','#a73432'],['Нічне кафе','#3f5064','#26323f','#e8a32b'],
 ['Прованс','#f6ecdf','#73709b','#f8ac51'],['Морський','#f3eddf','#267b98','#243550'],
 ['Матча','#ddedbc','#607651','#e3bb6d'],['Джинс','#faf2e7','#304f7a','#b47546']
];
const hats=['Кепка','Ковпак','Берет','Пов’язка','Без шапки'];
const badges=['Метелик','Хустинка','Ґудзики'];
function outfitOf(id){
 const role=id<0?'owner':s.staff[id]?.role;
 return s.outfits[id]||({owner:[0,0,1],wait:[1,2,0],cook:[2,1,2],clean:[5,3,1]})[role]||[0,0,1]
}
function headwear(g,n,fabric,accent){
 if(n===0){
  cylinder(g,0,.182,0,.226,.082,fabric,1.08);
  ball(g,0,.219,0,.245,.081,.22,fabric);
  ball(g,0,.169,.146,.192,.024,.162,fabric);
  ball(g,0,.207,.218,.032,.031,.011,accent)
 }else if(n===1){
  cylinder(g,0,.215,0,.223,.163,white,.88);cylinder(g,0,.171,0,.218,.036,fabric);
  for(let i=0;i<7;i++)ball(g,.153*Math.sin(i*.9),.316,.153*Math.cos(i*.9),.114,.117,.12,white);
  ball(g,0,.339,0,.188,.138,.18,white)
 }else if(n===2){
  cylinder(g,0,.155,0,.223,.045,fabric);
  ball(g,-.037,.225,0,.267,.102,.223,fabric,16).rotation.z=-.18;
  ball(g,-.053,.326,0,.025,.022,.023,accent);
  ball(g,.117,.224,.177,.024,.024,.014,gold)
 }else if(n===3){
  cylinder(g,0,.119,0,.233,.077,accent);
  for(const q of [-1,1])ball(g,-.196,.121+q*.035,.065,.107,.045,.044,accent).rotation.z=q*.39
 }
}
let fitting=-1;
function outfitPage(){
 if(fitting>=s.staff.length)fitting=-1;
 const [color,hat,detail]=outfitOf(fitting);
 const tabs=([owner(),...s.staff]).map((a,i)=>'<button aria-pressed="'+(fitting===i-1)+'" data-act="person:'+(i-1)+'">'+(i?' '+a.name:'Мій персонаж')+'</button>').join('');
 const options=(items,axis,index)=>items.map((n,i)=>'<button aria-pressed="'+(index===i)+'" data-act="dress:'+axis+':'+i+'">'+n+'</button>').join('');
 return '<div class="filters">'+tabs+'</div><div class="fitting"><div class="mirror"><img alt="Уніформа в 3D" id="portrait"><strong>'+ (fitting===-1?'Власник':team[s.staff[fitting].role][0])+'</strong></div><div><h4>Уніформа</h4><div class="textiles">'+textiles.map(([name,a,b,c],i)=>'<button aria-label="'+name+'" title="'+name+'" data-act="dress:0:'+i+'" aria-pressed="'+(i===color)+'"><i style="background:linear-gradient(135deg,'+a+' 40%,'+b+' 40% 86%,'+c+' 86%)"></i></button>').join('')+'</div><small>'+textiles[color][0]+'</small><h4>Головний убір</h4><div class="filters">'+options(hats,1,hat)+'</div><h4>Деталі</h4><div class="filters">'+options(badges,2,detail)+'</div></div></div><div class="row uniformEnd">'+link('Команда','staff')+btn('Готово','close')+'</div>'
}
function showOutfit(){
 const pic=new T.Scene(),camera=new T.OrthographicCamera(-.57,.57,1.35,-.056,.1,20);
 const role=fitting===-1?'owner':s.staff[fitting].role;
 const a=character(pic,fitting===-1?7:fitting+3,role,outfitOf(fitting));
 a.root.rotation.y=-.35;a.arms[1].rotation.z=.21;a.arms[0].rotation.z=-.21;
 if(a.spoon)a.spoon.visible=false;
 camera.position.set(0,.36,4);camera.rotation.x=-.08;
 const lamp=new T.DirectionalLight('#fff4dc',2.16);lamp.position.set(-3,6,4);pic.add(lamp,new T.HemisphereLight('#fff','#ffe1c0',1.98));
 pic.background=new T.Color('#efe7cc');
 const w=320,h=400,target=new T.WebGLRenderTarget(w,h,{samples:2});target.texture.colorSpace=T.SRGBColorSpace;
 try{
  renderer.setRenderTarget(target);renderer.render(pic,camera);
  const buffer=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(target,0,0,w,h,buffer);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)out.data.set(buffer.subarray((h-j-1)*4*w,(h-j)*4*w),j*4*w);
  ctx.putImageData(out,0,0);$('portrait').src=canvas.toDataURL()
 }finally{renderer.setRenderTarget(null);target.dispose();release(pic);dirtyFrame=true}
}
