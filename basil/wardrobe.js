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
const skinColors=['#ffc08d','#bd7146','#ffcf9d','#e89961','#955133','#f8af7a'];
const hairColors=['#512820','#201e29','#ad4626','#623327','#372327','#f7b544','#823529'];
const apronColors=['#185446','#a3452c','#435480','#ede3b9','#624048','#305374'];
function avatarPage(){
 const a=s.avatar||{};
 const colors=(label,key,palette,current)=>`<h4>${label}</h4><div class="swatchRow">${palette.map((c,i)=>`<button aria-label="${label} ${i+1}" data-act="avatar:${key}:${i}" aria-pressed="${i===current}" style="--tone:${c}"></button>`).join('')}</div>`;
 return `<h4>Зачіска</h4><div class="filters">${['Коротка','Кучері','Каре','Пучок'].map((title,i)=>`<button data-act="avatar:style:${i}" aria-pressed="${i===(a.style||0)}">${title}</button>`).join('')}</div>`+
 colors('Волосся','hair',hairColors,a.hair??0)+colors('Тон шкіри','skin',skinColors,a.skin??1)+colors('Фартух','apron',apronColors,a.apron??0)
}
function outfitPage(){
 if(fitting>=s.staff.length)fitting=-1;
 const [color,hat,detail]=outfitOf(fitting),me=fitting===-1;
 const tabs=s.staff.length?([owner(),...s.staff]).map((a,i)=>`<button aria-pressed="${fitting===i-1}" data-act="person:${i-1}">${i?a.name:'Мій персонаж'}</button>`).join(''):'';
 const options=(items,axis,index)=>items.map((n,i)=>{
  const min=axis===1?[1,10,6,1,1][i]:[5,1,9][i];
  const locked=level()<min&&i!==index;
  return `<button ${locked?'disabled':''} aria-pressed="${index===i}" data-act="dress:${axis}:${i}">${n}${locked?' · р. '+min:''}</button>`
 }).join('');
 const uniforms=textiles.map(([name,a,b,c],i)=>{
  const need=[1,1,1,5,7,10,14,19][i];
  return `<button aria-label="${name}" title="${name} · рівень ${need}" data-act="dress:0:${i}" aria-pressed="${i===color}" ${need>level()?'disabled':''}><i style="background:linear-gradient(135deg,${a} 40%,${b} 40% 86%,${c} 86%)"></i></button>`
 }).join('');
 return `${tabs?'<div class="filters">'+tabs+'</div>':''}<div class="fitting"><div><div class="mirror"><img alt="Образ у 3D" id="portrait">
 ${me?'<label for="ownerName">Твоє ім’я</label><input placeholder="Власник" id="ownerName" maxlength="16" autocomplete="off">':'<strong>'+team[s.staff[fitting].role][0]+'</strong>'}
 </div></div><div>${me?avatarPage():''}<h4>Одяг</h4><div class="textiles">${uniforms}</div><small>${textiles[color][0]}${level()<19?' · нові кольори з рівнями':''}</small><h4>Головний убір</h4><div class="filters">${options(hats,1,hat)}</div><h4>Деталі</h4><div class="filters">${options(badges,2,detail)}</div></div></div>
 <div class="row uniformEnd">${link('Команда','staff')}${btn(s.opening?'До бістро':'Готово','close')}</div>`
}
function setupOutfit(){
 if(fitting===-1){
  const input=$('ownerName');
  input.value=s.avatar?.name||'';
  input.oninput=()=>{
   s.avatar??={};s.avatar.name=input.value.trim();
   const w=getOwner(s.run);if(w)w.name=owner().name;
   save()
  }
 }
 const img=$('portrait');
 const avatar=fitting===-1?s.avatar:null;
 const key=JSON.stringify([fitting,s.staff[fitting]?.role,outfitOf(fitting),avatar?.style,avatar?.hair,avatar?.skin,avatar?.apron]);
 if(portraits.has(key)){img.src=portraits.get(key);return}
 // Спочатку показуємо керування, а після швидких перемикань малюємо тільки останній образ.
 function preview(){
  if(!panel.open||$('portrait')!==img)return;
  if(!frameReady())return requestAnimationFrame(preview);
  img.src=showOutfit();
  if(portraits.size>=8)portraits.delete(portraits.keys().next().value);
  portraits.set(key,img.src)
 }
 requestAnimationFrame(()=>setTimeout(preview,0))
}

const portraits=new Map();
function showOutfit(){
 const pic=new T.Scene(),camera=new T.OrthographicCamera(-.57,.57,1.35,-.056,.1,20);
 const role=fitting===-1?'owner':s.staff[fitting].role;
 const a=character(pic,fitting===-1?7:fitting+3,role,outfitOf(fitting));
 a.root.rotation.y=-.35;a.arms[1].rotation.z=.21;a.arms[0].rotation.z=-.21;
 if(a.spoon)a.spoon.visible=false;
 camera.position.set(0,.36,4);camera.rotation.x=-.08;
 const lamp=new T.DirectionalLight('#fff4dc',2.16);lamp.position.set(-3,6,4);pic.add(lamp,new T.HemisphereLight('#fff','#ffe1c0',1.98));
 pic.background=new T.Color('#efe7cc');
 const w=256,h=320,target=new T.WebGLRenderTarget(w,h,{samples:2});target.texture.colorSpace=T.SRGBColorSpace;
 try{
  renderer.setRenderTarget(target);renderer.render(pic,camera);
  const buffer=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(target,0,0,w,h,buffer);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)out.data.set(buffer.subarray((h-j-1)*4*w,(h-j)*4*w),j*4*w);
  ctx.putImageData(out,0,0);return canvas.toDataURL()
 }finally{renderer.setRenderTarget(null);target.dispose();release(pic);dirtyFrame=true}
}
