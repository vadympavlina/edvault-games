const categories={
 look:'Стилі',floor:'Підлога',wall:'Шпалери',kitchen:'Кухня',tables:'Столи',furniture:'Меблі',decor:'Декор',plants:'Рослини',rugs:'Килими',lamps:'Світло',windows:'Вікна'
};
const catalogs={
 tables:['t1','t2','t3','t4','oak2','oak4','booth','bistro'],
 furniture:['sofa','seat','console','book','screen','cart','case'],
 decor:['record','aquarium','print','vases','cart','book','screen'],
 plants:['fig','pot','flowers','palm','cactus','boxwood','olive'],
 rugs:mats,lamps:['lamp','shade','lantern']
};
let section='look',redo=[],thumbs={},thumbKey='',lastScroll=0;
const swatchCache=new Map();
function swatch(name,i){
 const key=name+i;
 if(!swatchCache.has(key)){
  const a=document.createElement('canvas');a.width=224;a.height=110;
  pattern(a.getContext('2d'),224,110,name,i);swatchCache.set(key,a.toDataURL())
 }
 return swatchCache.get(key)
}
// Малюємо лише відсутні мініатюри. Різні стилі одного предмета мають окремі картки.
const thumbId=p=>[p.type,p.style||0,p.r||0].join(':');
let thumbRequest=0;
function thumbImage(p){
 const key=thumbId(p),url=thumbs[key];
 return '<img alt="" draggable="false" '+(url?'src="'+url+'"':'data-thumb="'+key+'"')+'>'
}
function thumbnails(items){
 const stamp=JSON.stringify([s.theme,s.design.fabric,s.design.cabinets]);
 if(stamp!==thumbKey){thumbs={};thumbKey=stamp}
 const pending=new Map();
 for(const item of items)if(!thumbs[thumbId(item)])pending.set(thumbId(item),item);
 if(!pending.size)return;
 const request=thumbRequest,keys=[...pending.keys()];
 // Даємо браузеру показати кнопки до читання пікселів із відеокарти.
 function batch(){
  if(!building||request!==thumbRequest)return;
  drawThumbnails(keys.splice(0,9),pending);
  for(const img of $('builder').querySelectorAll('[data-thumb]')){
   const url=thumbs[img.dataset.thumb];
   if(url){img.src=url;delete img.dataset.thumb}
  }
  if(keys.length)requestAnimationFrame(()=>setTimeout(batch,0))
 }
 requestAnimationFrame(()=>setTimeout(batch,0))
}
function drawThumbnails(keys,pending){
 const plate=new T.Scene(),stride=Math.ceil(Math.sqrt(keys.length)),N=128,L=N*stride,step=2;
 const camera3=new T.OrthographicCamera(-stride,stride,stride,-stride,.1,60);
 camera3.position.z=30;plate.background=new T.Color('#f6edda');
 const fill3=new T.DirectionalLight('#fff3db',2.08);fill3.position.set(2,6,4);
 plate.add(new T.HemisphereLight('#fffaee','#ffe3ca',1.88),fill3);
 for(const [i,key] of keys.entries()){
  const {type,r,style}=pending.get(key);
  const pivot=group(plate),m=furniture3({type,x:0,y:0,r,style},pivot);
  m.position.set(0,0,0);pivot.rotation.order='XYZ';pivot.rotation.y=-.56;pivot.rotation.x=isMat({type})?.99:.46;
  const bounds=new T.Box3().setFromObject(pivot),size=bounds.getSize(v3()),center=bounds.getCenter(v3());
  const scale=1.74/Math.max(size.x,size.y);
  pivot.scale.setScalar(scale);
  pivot.position.set(1-stride+(i%stride)*step-center.x*scale,stride-1-Math.floor(i/stride)*step-center.y*scale,0)
 }
 const target=new T.WebGLRenderTarget(L,L,{samples:2});target.texture.colorSpace=T.SRGBColorSpace;
 const buffer=new Uint8Array(L*L*4);
 try{
  renderer.setRenderTarget(target);renderer.render(plate,camera3);
  renderer.readRenderTargetPixels(target,0,0,L,L,buffer);
  const a=document.createElement('canvas');a.width=a.height=N;
  const c=a.getContext('2d'),img=c.createImageData(N,N);
  for(const [i,type] of keys.entries()){
   for(let j=0;j<N;j++){
    const offset=((L-1-Math.floor(i/stride)*N-j)*L+i%stride*N)*4;
    img.data.set(buffer.subarray(offset,offset+4*N),j*N*4)
   }
   c.putImageData(img,0,0);thumbs[type]=a.toDataURL()
  }
 }finally{renderer.setRenderTarget(null);target.dispose();release(plate);dirtyFrame=true}
}
function enterBuild(tab=level()>=9?'look':'tables'){
 if(level()<areas[tab])return toast('Цей розділ відкриється на рівні '+areas[tab]);
 collection=0;
 if(s.run)return toast('Зал можна змінити після закриття');
 building=true;choice=null;undo=[];redo=[];lastScroll=0;section=tab;
 $('bubble').hidden=true;document.body.classList.add('building');
 $('studioView').hidden=false;$('builder').hidden=false;fitCam(true);buildTools()
}
function leaveBuild(){
 resetGestures();$('studioView').hidden=true;
 building=false;choice=null;undo=[];redo=[];document.body.classList.remove('building');
 $('builder').hidden=true;drawWorld();fitCam(true);save();notifyScene()
}
function samples(key){
 const variants=finishes[key],active=key==='theme'?s.theme:s.design[key];
 const values=key==='theme'?themes.map(t=>t[0]):variants.slice(1);
 return '<h4>'+(key==='theme'?'Акценти залу':variants[0])+'</h4><div class="samples '+key+'">'+values.map((v,i)=>{
  const bg=key==='theme'?themes[i][1]:colors[key]?.[i]||'url('+swatch(key,i)+')';
  return '<button data-act="finish:'+key+':'+i+'" aria-pressed="'+(active===i)+'"><i style="background:'+bg+'"></i>'+v+'</button>'
 }).join('')+'</div>'
}
function presets(){
 return '<h4>Готове оформлення</h4><div class="presets">'+looks.map(([name],i)=>{
  const {design:d,theme}=lookAtDesign(i);
  return '<button data-act="look:'+i+'" aria-pressed="'+(s.theme===theme&&JSON.stringify(s.design)===JSON.stringify(d))+'"><i style="background-image:url('+swatch('wall',d.wall)+')"><b style="background-image:url('+swatch('floor',d.floor)+')"></b><u style="background:'+colors.cabinets[d.cabinets]+';border-color:'+colors.top[d.top]+'"></u><span style="background:'+colors.fabric[d.fabric]+'"></span></i>'+name+'</button>'
 }).join('')+'</div>'+samples('theme')+samples('fabric')
}
function library(){
 if(section==='look')return presets();
 if(section==='kitchen')return samples('cabinets')+samples('top');
 if(section==='windows')return samples('awning');
 if(!catalogs[section])return samples(section);
 const catalog=catalogs[section].filter(k=>pieceLevel(k)<=level()).map(type=>({type,style:collection,r:choice?.type===type?choice.r:0}));
 thumbnails(catalog);
 const header=section==='lamps'?samples('pendants')+samples('trim'):'';
 return header+'<h4>'+categories[section]+'</h4><div class="objects">'+catalog.map(item=>{
  const k=item.type,[title,price]=pieces[k];
  return '<button class="goodsItem" data-act="choose:'+k+'" aria-pressed="'+(choice?.type===k&&!choice?.id)+'">'+thumbImage(item)+'<strong>'+title+'</strong>'+money(price)+'</button>'
 }).join('')+'</div>'
}
function placedList(){
 thumbnails(s.pieces);
 return '<h4>У залі · '+s.pieces.length+'</h4><div class="objects">'+s.pieces.slice().reverse().map(p=>{
  const name=pieces[p.type][0],number=capacity(p)?' №'+tableNumber(p.id):'';
  return '<button class="goodsItem installed" data-act="locate:'+p.id+'" title="'+name+number+' · '+collections[p.style||0][0]+'">'+thumbImage(p)+'<strong>'+name+number+'</strong><small>'+collections[p.style||0][0]+' · '+(p.x+1)+', '+(p.y+1)+'</small></button>'
 }).join('')+'</div>'
}
function choiceBar(){
 if(!choice){
  const tip=section==='placed'?'Вибери предмет, щоб знайти його в залі. Тут є і килими під меблями.':
   section==='rugs'?'Килими можна класти під меблі. Натисни на килим, щоб його пересунути.':
   catalogs[section]?'Перетягни картку в зал або вибери предмет і натисни на клітинку з плюсом.':
   'Вибери оздоблення або перетягни меблі в залі. Зміна кольорів безкоштовна.';
  return '<div class="designTip">'+tip+'</div>'
 }
 const existing=choice.id,[name,price]=pieces[choice.type];
 const sellName='Продати за '+Math.floor(price*.7)+' мон.';
 const sale='<button class="sellPiece" data-act="sell" title="'+sellName+'" aria-label="'+sellName+'">'+icon('sell')+'<span>Продати</span>'+money(Math.floor(price*.7))+'</button>';
 return '<div class="choiceBar"><div class="choiceName"><b>'+name+'</b><small>'+(existing?'Вкажи нове місце':'Вибери клітинку з плюсом')+'</small></div>'+
  '<div class="turns">'+tiny('rotate','rotate','Повернути ліворуч на 90° (Q)')+'<output>'+((4-choice.r)%4)*90+'°</output>'+tiny('rotateR','rotate','Повернути праворуч на 90° (R)')+'</div>'+
  (existing?tiny('copy','copy','Зробити копію за '+price+' мон.')+sale:'')+tiny('cancel','close','Скасувати вибір (Esc)')+'</div>'
}
function buildTools(reset=false){
 thumbRequest++;
 const b=$('builder'),pos=reset?0:b.querySelector('.library')?.scrollTop||0,scroll=reset?0:b.querySelector('.library')?.scrollLeft||0;
 lastScroll=b.querySelector('.categories')?.scrollLeft??lastScroll;
 $('pieceCount').textContent=s.pieces.length;
 $('studioView').querySelector('[data-act="section:placed"]').setAttribute('aria-pressed',section==='placed');
 b.innerHTML='<div class="buildhead"><strong>Інтер’єр</strong>'+money(s.cash)+'<div class="row">'+tiny('undo','undo','Скасувати')+tiny('redo','undo','Повторити')+btn('Готово','done')+'</div></div>'+
 '<div class="categories">'+Object.entries(categories).filter(([k])=>areas[k]<=level()).map(([k,v])=>'<button data-act="section:'+k+'" aria-pressed="'+(section===k)+'">'+v+'</button>').join('')+'</div>'+
 (catalogs[section]&&level()>=9?collectionPicker():'')+choiceBar()+
 '<div class="library">'+(section==='placed'?placedList():library())+'</div>';
 b.querySelector('[data-act=undo]').disabled=!undo.length;b.querySelector('[data-act=redo]').disabled=!redo.length;
 const tabs=b.querySelector('.categories'),item=tabs.querySelector('[aria-pressed=true]');
 tabs.scrollLeft=lastScroll;
 if(item&&(item.offsetLeft+item.offsetWidth>tabs.clientWidth+lastScroll||item.offsetLeft<lastScroll))tabs.scrollLeft=item.offsetLeft-28;
 const list=b.querySelector('.library');list.scrollTop=pos;list.scrollLeft=scroll;
 drawWorld();notifyScene()
}
function selectExisting(p){
 if(!p||!building)return;
 choice={...p};collection=p.style||0;
 if(!catalogs[section]?.includes(p.type))section=Object.keys(catalogs).find(k=>catalogs[k].includes(p.type));
 buildTools(true)
}
function locate(id){
 const p=s.pieces.find(a=>a.id===id);
 if(!p)return;
 selectExisting(p);
 focus=null;offsetX=p.x+.5-width()/2;offsetZ=p.y+.5-depth()/2;
 zoom=compact()?2.35:1.65;
 updateCamera()
}
const snapshot=()=>structuredClone({cash:s.cash,pieces:s.pieces,design:s.design,theme:s.theme});
function remember(){undo.push(snapshot());if(undo.length>32)undo.shift();redo=[]}
function put(pos){
 if(!building||!choice)return;
 clearPreview();
 const item={...choice,x:pos.x,y:pos.y},why=placement(item);
 if(why)return toast(why);
 const index=s.pieces.findIndex(p=>p.id===item.id);
 if(!item.id&&pieceLevel(item.type)>level())return;
 if(!item.id&&capacity(item)&&tableCount()>=tableLimit())return toast('Ліміт столиків · '+tableLimit()+'. Розвивай зал.');
 if(item.id&&index<0)return buildAction('cancel');
 if(!item.id&&s.cash<pieces[item.type][1])return toast('Недостатньо монет');
 const original=s.pieces[index];
 if(original&&at(original,item)&&original.r===item.r){
  choice=null;buildTools();return
 }
 remember();
 if(original)s.pieces[index]=item;
 else{s.cash-=pieces[item.type][1];item.id=++s.seq;s.pieces.push(item)}
 choice=null;$('toast').classList.remove('on');tone();save();buildTools()
}
function sell(){
 if(!choice?.id||!s.pieces.some(p=>p.id===choice.id))return;
 if(capacity(choice)&&!s.pieces.some(p=>p.id!==choice.id&&capacity(p)))return toast('Залиши хоча б один столик');
 remember();s.cash+=Math.floor(pieces[choice.type][1]*.7);s.pieces=s.pieces.filter(p=>p.id!==choice.id);
 choice=null;save();buildTools();toast('Продано. Можна скасувати дію')
}
function buildAction(k,v,m){
 if(k==='move'&&!s.run){enterBuild();locate(+v);return}
 if(!building)return;
 if(k==='done')return leaveBuild();
 if(k==='plan')return togglePlan();
 if(k==='locate')return locate(+v);
 if(k==='sell')return sell();
 if(k==='section'){if(!areas[v]||areas[v]>level())return;section=v;choice=null;return buildTools(true)}
 if(k==='choose'||k==='copy'){
  const type=k==='copy'?choice?.type:v;
  if(!pieces[type]||pieceLevel(type)>level())return;
  if(s.cash<pieces[type][1])return toast('Недостатньо монет');
  choice={type,r:choice?.type===type?choice.r:0,style:collection}
 }else if(k==='cancel'){resetGestures();choice=null}
 else if((k==='rotate'||k==='rotateR')&&choice){
  const dest=hoverCell&&{x:hoverCell.x,y:hoverCell.y};
  choice.r=(choice.r+(k==='rotate'?1:3))%4;
  if(choice.id&&!(grabbed&&drag)){
   const i=s.pieces.findIndex(a=>a.id===choice.id);
   if(i<0)return buildAction('cancel');
   if(placement(choice))toast('Для такого повороту вибери зелену клітинку');
   else if(s.pieces[i].r!==choice.r){
    remember();s.pieces[i]={...choice};save();$('toast').classList.remove('on')
   }
  }
  buildTools();
  if(dest)hover(dest);
  return
 }else if(k==='finish'||k==='look'){
  if(level()<9)return;
  remember();
  if(k==='look')Object.assign(s,lookAtDesign(+v));
  else if(v==='theme')s.theme=+m;
  else s.design[v]=+m;
 }else if(k==='undo'||k==='redo'){
  const [src,dest]=k==='undo'?[undo,redo]:[redo,undo];
  if(!src.length)return;
  resetGestures();$('toast').classList.remove('on');
  dest.push(snapshot());Object.assign(s,src.pop());choice=null
 }else return;
 buildTools();save()
}

// Звичайне натискання вибирає картку. Перетягування починається лише при виході в зал,
// тому список на телефоні можна гортати пальцем без покупки.
let cardDrag=null;
$('builder').addEventListener('pointerdown',e=>{
 const card=e.target.closest('.goodsItem[data-act^="choose:"]');
 if(!card||e.button!==0||!e.isPrimary||pointers.size)return;
 cardDrag={id:e.pointerId,type:card.dataset.act.split(':')[1],active:false}
});
window.addEventListener('pointermove',e=>{
 if(!cardDrag||e.pointerId!==cardDrag.id||!building)return;
 const inside=overHall(e.clientX,e.clientY);
 if(!cardDrag.active){
  if(!inside||!e.buttons)return;
  if(s.cash<pieces[cardDrag.type][1]){cardDrag=null;return toast('Недостатньо монет')}
  $('builder').setPointerCapture(e.pointerId);
  cardDrag.active=true;buildAction('choose',cardDrag.type)
 }
 if(inside)hover(floorCell(e.clientX,e.clientY));else clearPreview()
});
function endCardDrag(e){
 if(!cardDrag||e&&e.pointerId!==cardDrag.id)return;
 const {active}=cardDrag;cardDrag=null;
 if(!active)return;
 if(e?.type==='pointerup'&&building&&overHall(e.clientX,e.clientY))put(floorCell(e.clientX,e.clientY));
 else clearPreview()
}
window.addEventListener('pointerup',endCardDrag);
window.addEventListener('pointercancel',endCardDrag);
$('builder').addEventListener('lostpointercapture',e=>{if(e.target===$('builder'))endCardDrag(e)});
