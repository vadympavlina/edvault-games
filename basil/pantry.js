const produce={
 flour:'<path fill="#be8043" d="M12 3h24l-5 10q13 14 8 28H9Q4 27 17 13Z"/><path fill="#f3d99e" d="M13 3h21l-5 9H20Zm5 11h11q11 17 6 25H11q-3-10 7-25"/><path fill="none" stroke="#b88030" stroke-width="2" d="M23 36V18m-6 2 6 5 6-5m-12 7 6 5 6-5"/><path stroke="#8c5637" stroke-width="3" d="M15 13h18"/>',
 tomato:'<circle cx="24" cy="26" r="18" fill="#cc392b"/><circle cx="22" cy="23" r="16" fill="#f65d3d"/><path fill="#397049" d="M21 12 9 7l10 1 5-6 2 7 12-1-10 5 2 8-7-7-10 4z"/><ellipse cx="14" cy="23" rx="3" ry="5" fill="#ffac81"/>',
 cheese:'<path fill="#d48827" d="M4 21 34 8l10 9v19L4 40Z"/><path fill="#ffca47" d="M4 21 34 8v25L4 40Z"/><path fill="#ffe38c" d="M4 21 29 5q12 3 15 12Z"/><g fill="#d98c22"><circle cx="25" cy="25" r="4"/><circle cx="13" cy="33" r="3"/><circle cx="31" cy="12" r="3"/></g>',
 leaf:'<path fill="#236840" d="M22 40Q5 23 21 2q21 10 1 38"/><path fill="#79b33b" d="M24 41Q1 38 3 14q25 4 21 27"/><path fill="#479847" d="M24 40q-4-27 21-30 1 25-21 30"/><path stroke="#d7e985" stroke-width="2" fill="none" d="M24 45V14m0 26L10 24m14 15 13-19"/>',
 milk:'<path fill="#adcbd8" d="M16 5h16v10l5 9v18H11V24l5-9Z"/><path fill="#fffdf1" d="M17 9h12v7l4 7v16H13V23l4-7Z"/><path fill="#4886ae" d="M11 22h26v13H11zm4-19h18v6H15Z"/><path fill="#fff" d="M24 23q-9 10 0 10t0-10"/>',
 bean:'<g fill="#80452e" stroke="#542d22" stroke-width="2"><ellipse cx="16" cy="17" rx="10" ry="14" transform="rotate(35 16 17)"/><ellipse cx="31" cy="29" rx="10" ry="14" transform="rotate(34 31 29)"/></g><path d="M23 6C12 9 21 21 9 28M38 18C27 21 36 33 24 40" fill="none" stroke="#dfa371" stroke-width="2.6"/>',
 berry:'<path fill="#5b8e43" d="M23 20Q3 15 7 4q15-2 16 16M23 18Q26 0 44 6q-4 13-21 12"/><g fill="#a32947"><circle cx="15" cy="25" r="10"/><circle cx="32" cy="24" r="10"/><circle cx="23" cy="35" r="10"/></g><g fill="#f06272"><circle cx="13" cy="22" r="6"/><circle cx="30" cy="21" r="6"/><circle cx="21" cy="32" r="6"/></g>',
 fish:'<path fill="#287482" d="M5 24Q19 3 35 21l10-7v21l-10-7Q19 44 5 24"/><path fill="#73c2bd" d="M5 24Q17 13 35 27Q17 42 5 24"/><circle cx="13" cy="22" r="3" fill="#fff"/><circle cx="13" cy="22" r="1.6" fill="#213e41"/><path fill="#fa925f" d="m20 17 2-8 10 8zm0 11 10-6v9Z"/>'
};
for(const [key,p] of Object.entries(produce)){
 ingredients[key][1]='<svg class="produce" viewBox="0 0 48 48" aria-hidden="true">'+p+'</svg>'
}
occasions.forEach((o,i)=>o[2]=glyph(['sun','owner','coffee','oven','cold','gift','wait','tag','leaf','gift','grill','cold','leaf'][i]));
function market(){
 const relief=needsHelp()?row(glyph('gift'),'Допомога для бістро','Додамо томати й зелень для 8 порцій салату.',btn('Отримати','relief')):'';
 return relief+row(glyph('wait'),'Автодокупівля','Якщо продуктів бракує, доставка коштує ще 1 монету за одиницю.',btn(s.auto?'Увімкнено':'Вимкнено','auto',false,s.auto?'':'soft'))+
 '<div class="pantry">'+Object.entries(ingredients).filter(([k])=>recipes.some(r=>r.level<=level()&&r.needs.includes(k))).map(([k,[title,art]])=>{
  const stock=s.stock[k],needed=s.menu.some(i=>recipes[i].needs.includes(k));
  return '<article><div>'+art+'<div><b>'+title+'</b><small class="'+(stock<4&&needed?'low':'')+'">'+stock+' шт. · '+money(unit(k))+' за шт.</small></div></div><em><i style="width:'+Math.min(100,stock*4)+'%"></i></em><div>'+[5,20].map(n=>btn('+'+n+' '+money(unit(k)*n),'buy:'+k+':'+n,false,n===5?'soft':'')).join('')+'</div></article>'
 }).join('')+'</div>'
}
let menuFilter='all';
function featureDish(){
 const r=recipes[specialId()],event=occasions[eventId()];
 return '<div class="special">'+r.icon+'<div><small>Страва дня · '+event[0]+'</small><h3>'+r.name+'</h3><p>Вищий попит і +'+tipBonus(r)+' мон. за порцію з урахуванням події.</p></div></div>'
}
function menuPage(){
 const filters={all:'Усі',active:'У меню',available:'Вивчити',board:'Без техніки',stove:'Плита',coffee:'Напої',oven:'Випічка',cold:'Десерти',grill:'Гриль'};
 const valid=r=>menuFilter==='all'||r.gear===menuFilter||menuFilter==='active'&&s.menu.includes(r.id)||menuFilter==='available'&&!s.learned.includes(r.id)&&level()>=r.level&&equipped(r.gear);
 const list=recipes.filter(r=>(r.level<=level()||s.learned.includes(r.id))&&valid(r));
 return featureDish()+'<div class="filters dishFilters">'+Object.entries(filters).filter(([k])=>!gear[k]||gear[k][3]<=level()).map(([k,v])=>'<button data-act="filter:'+k+'" aria-pressed="'+(k===menuFilter)+'">'+v+'</button>').join('')+'</div>'+
 (!list.length?intro('Немає доступних рецептів','Відкрий нову техніку або перейди на наступний рівень.')+link('Розвиток','grow'):'')+
 '<div class="cookbook">'+list.sort((a,b)=>Number(s.learned.includes(b.id))-Number(s.learned.includes(a.id))).map(r=>{
  const have=s.learned.includes(r.id),on=s.menu.includes(r.id),equip=equipped(r.gear),ready=level()>=r.level,featured=r.id===specialId();
  const needs=r.needs.map(k=>'<span title="'+ingredients[k][0]+'" class="'+(!s.stock[k]?'low':'')+'">'+ingredients[k][1]+s.stock[k]+'</span>').join('');
  const action=have?btn(on?'Зняти з меню':'Додати в меню','toggle:'+r.id,false,on?'soft':''):!ready?btn('Рівень '+r.level,'',true):!equip?link(gear[r.gear][0],'grow'):btn('Вивчити '+money(r.fee),'learn:'+r.id);
  const stats=gear[r.gear][0]+' · '+Number(cookTime(r).toFixed(1))+' с';
  const income=s.prices[r.id]+tipBonus(r)-r.needs.reduce((sum,k)=>sum+unit(k),0);
  return '<article class="'+(featured?'featured':'')+'"><div class="dishTitle">'+r.icon+'<div><b>'+r.name+'</b><small>'+stats+'</small></div></div><div class="needs">'+needs+'<small>'+plates(r)+' порц.</small></div>'+
   '<div class="dishCost">'+(have?'<div class="row step">'+tiny('price:'+r.id+':-1','minus','Знизити ціну')+money(s.prices[r.id])+tiny('price:'+r.id+':1','plus','Підняти ціну')+'</div>':money(s.prices[r.id]))+'<small title="Ціна з бонусами за мінусом вартості продуктів">Маржа +'+income+'</small></div><div class="dishActions">'+action+(on?btn(featured?'Страва дня':'На сьогодні','special:'+r.id,featured,featured?'':'soft'):'')+'</div></article>'
 }).join('')+'</div><p class="note">«На сьогодні» робить страву популярнішою до кінця зміни. Маржа враховує ринкову вартість продуктів. Доставка та зарплати оплачуються окремо.</p>'+link('Запаси','stock')
}
function calendarPage(){
 const cards=Array.from({length:6},(_,i)=>{
  const [title,copy,art]=occasions[eventId(s.day+i)];
  return '<article>'+art+'<div><small>'+(i?'День '+(s.day+i):'Сьогодні')+'</small><b>'+title+'</b><p>'+copy+'</p></div></article>'
 }).join('');
 return featureDish()+'<div class="row planner">'+link('Обрати страву','menu')+link('Керування','event')+'</div><h3>Календар подій</h3><div class="calendar">'+cards+'</div>'
}
function festival(g){
 const day=eventId();
 if(!day||level()<4)return;
 const palette=day===11?['#5ba2c6','#ffffff','#bddcf7']:day===7?['#ffd571','#d6381a','#e88a35']:day===8||day===12?['#ffbc53','#8db447','#ea8e95']:['#ffbe49','#ea593a','#2e987f','#f7e4c1'];
 const h=depth();
 const garland=group(g,0,0,h+.042);
 for(const x of [.095,2.87,4.13,width()-.095]){
  cylinder(garland,x,.634,0,.022,1.24,wood);
  ball(garland,x,1.257,0,.059,.066,.059,gold)
 }
 for(const [x0,x1] of [[.095,2.87],[4.13,width()-.095]]){
  const n=Math.floor((x1-x0)/.29);let before;
  for(let i=0;i<=n;i++){
   const t=i/n,x=x0+(x1-x0)*t,y=1.21-.402*Math.sin(t*PI),col=palette[i%palette.length];
   if(i){
    rod(garland,before,[x,y,0],.009,brown,5);
    if(day===7||day===11){
     ball(garland,x,y-.091,0,.079,.108,.081,col,8);ring(garland,x,y-.16,0,.061,.007,gold)
    }else{
     const flag=box(garland,x,y-.108,0,.147,.147,.017,col);flag.rotation.z=PI/4
    }
   }
   before=[x,y,0]
  }
 }
 if([1,4,9].includes(day))for(const x of [2.855,4.133]){
  for(let j=-1;j<2;j++){
   const y=1.56+.19*Math.cos(j*2);
   rod(garland,[x,1,0],[x+j*.153,y,0],.006,brown);
   ball(garland,x+j*.153,y,0,.121,.174,.121,palette[j+1])
  }
 }
}
