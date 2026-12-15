const $ = id => document.getElementById(id);
const root = document.documentElement;
const paths = {
 home:'M3 10 10 4q2-2 4 0l7 6v9q0 2-2 2h-4v-6H9v6H5q-2 0-2-2Z',
 dice:'M8 4 17 2q2-.4 2.5 2l2.5 10q.5 2-2 2.5L10 19q-2 .5-2.5-2L5 7q-.5-2 3-3ZM2 10v9q0 3 3 3h10M9.7 8v.4M13.5 10.4v.4M17 12.5v.4',
 brain:'M4 4h5a3 3 0 1 0 6 0h5v6a3 3 0 1 0 0 6v5h-6a3 3 0 1 0-6 0H4v-6a3 3 0 1 0 0-6Z',
 arcade:'M4 8q1-3 4-2l4 1 4-1q3-1 4 2l2 9q0 4-4 2l-3-3H9l-3 3q-4 2-4-2zM6 11h4m-2-2v4m7-1h.2m2-2h.2',
 race:'M4 19a10 10 0 1 1 16 0ZM12 15l5-6M6 13h1M12 7v1M17 13h1',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2c0-7 16-7 16 0v2Z',
 pair:'M3 21v-2c0-6 12-6 12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17 4q5 3 0 7m1 4q4 1 4 6',
 down:'m6 9 6 6 6-6',
 new:'M10 3q1 9 9 10-8 1-9 9-1-8-8-9 7-1 8-10Zm9-1v6m-3-3h6',

 heart:'M20.5 5.5a5.6 5.6 0 0 0-8 0L12 6l-.5-.5a5.66 5.66 0 1 0-8 8L12 22l8.5-8.5a5.6 5.6 0 0 0 0-8Z',
 recent:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-1v5l3 2',
 search:'M19 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16.5 16.5l5 5',
 all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 sport:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM5 5l14 14M5 19 19 5M12 3q0 9 9 9M3 12q9 0 9 9',
 learn:'M2 8l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-3v7',
 adventure:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 8l-2.6 5.4L8 16l2.6-5.4z',
 sim:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 play:'M6 4 20 12 6 20Z',
 fire:'M13 2q1 5-4 9-2-1-2-4-8 10 2 14-2-3 3-7 4 3 3 7 12-6-2-19Z',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7', close:'M6 6l12 12M6 18 18 6',
 arrow:'M3 12h18m-7-7 7 7-7 7', list:'M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12',
 back:'M20 12H4l7-7m-7 7 7 7'
};
const icon = id => `<svg class="ic i-${id}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const categories = {all:'Усі ігри', pair:'На двох', race:'Перегони', arcade:'Аркади', brain:'Логічні', sport:'Спорт', sim:'Симулятори', adventure:'Пригоди', learn:'Навчальні'};
const normalize=text=>text.toLowerCase().replace(/[’ʼ']/g,'');
const games = [
 ['Небесні острови','adventure','Стрибай між островами разом із рудою пандою та збери 10 золотих зірок!','панда небо стрибки'],
 ['Турбо дрифт','race','Мчи уздовж узбережжя, змінюй смуги й оминай конуси на шляху до фінішу!','авто машини гонки гонка дрифт'],
 ['Желейна дуель','arcade','Кинь виклик другу! Дочекайся сигналу й натисни свою кнопку першим.','реакція желе бій',true],
 ['Кубики бум','brain','Поєднуйте кольорові кубики та звільняйте поле за найменшу кількість ходів.','кубики блоки головоломка'],
 ['Золотий гол','sport','Виберіть кут для удару та обіграйте воротаря в серії пенальті.','м’яч футбол пенальті',true],
 ['Місто на долоні','sim','Прокладайте дороги, будуйте будинки та зелені парки у власному маленькому місті.','будівництво сіті тайкун'],
 ['Роболаб','learn','Складіть маршрут із команд, щоб робот зібрав деталі та дістався зарядної станції.','програмування робот код'],
 ['Загублений храм','adventure','Розгадайте стародавні загадки й відчиніть приховані ворота посеред джунглів.','джунглі квест скарби'],
 ['Шахи','brain','Зіграйте партію за одним екраном. Захищайте свого короля та поставте мат супернику.','настільні шахмати',true],
 ['Піца від кота','sim','Приймайте замовлення, обирайте начинку й вчасно виймайте піцу з печі.','кафе їжа кухня кіт'],
 ['Зоряний ривок','arcade','Керуйте космічним кораблем серед астероїдів та пролітайте крізь світлові кільця.','космос ракета'],
 ['Острів гольфу','sport','Розрахуйте напрямок і силу удару, щоб потрапити у лунку на тропічному острові.','мінігольф гольф',true],
 ['Дракончик Шу','adventure','Досліджуйте чарівний ліс і допоможіть маленькому дракончику повернутися додому.','дракон казка'],
 ['Мікс барв','brain','Змішуйте фарби, щоб повторити відтінок із завдання. Спробуйте знайти найкоротший рецепт.','кольори малювання фарби'],
 ['Розумна сова','learn','Виберіть тему та дайте відповіді на запитання про природу, науку й космос.','вікторина знання школа'],
 ['Мотофристайл','race','Розганяйтеся на ґрунтовій трасі, стрибайте з трамплінів і втримуйте рівновагу.','мотоцикл мотокрос гонки']
].map(([title,cat,desc,keywords,pair],id)=>({id,title,cat,desc,pair,search:normalize([title,keywords,categories[cat],pair?'на двох 2 гравці':''].join(' '))}));
function read(key){
 try {
  const data=JSON.parse(localStorage.getItem('edgames-demo-'+key));
  if(Array.isArray(data)) return [...new Set(data.filter(id=>Number.isInteger(id)&&games[id]))];
 }catch{}
 return [];
}
const saved = {heart:read('heart'), recent:read('recent')};
function save(key){
 try {localStorage.setItem('edgames-demo-'+key,JSON.stringify(saved[key]));}
 catch {notice('Зміни доступні до закриття сторінки');}
}
const tabNames={home:'Головна',heart:'Обране',recent:'Нещодавні'};
const sections={
 popular:{name:'Популярні ігри',symbol:'fire',ids:[1,2,4,3,5,0,7,9,12,15]},
 fresh:{name:'Новинки',symbol:'new',ids:[12,10,9,7,6,15,11,13,14,8]},
 pair:{name:'На двох',symbol:'pair',ids:[2,4,8,11]}
};
const labels={...categories,...tabNames,play:'Можна грати',popular:sections.popular.name,fresh:sections.fresh.name};
const color={pair:'#f194cd',race:'#ffa669',arcade:'#a68cff',brain:'#55dbca',sport:'#8add80',sim:'#6cc2ff',adventure:'#ffc76b',learn:'#a797ff',play:'#c3ff72',all:'#b3a2ff',fresh:'#b59aff',popular:'#ff9459'};
const art=id=>`<div aria-hidden="true" class="art" style="--x:${(id%4)*100/3}%;--y:${Math.floor(id/4)*100/3}%"></div>`;
const fav = id => `<button class="favorite" data-heart="${id}" aria-label="Обране · ${games[id].title}" aria-pressed="${saved.heart.includes(id)}">${icon('heart')}</button>`;
function notice(msg){
 $('notice').textContent=msg; $('notice').classList.add('visible');
 clearTimeout(notice.t);notice.t=setTimeout(()=>$('notice').classList.remove('visible'),1750);
}
const dialog=$('details');
const closeButton=`<button class="dismiss" data-close aria-label="Закрити">${icon('close')}</button>`;
function modal(html){
 window.stopGame?.();
 dialog.innerHTML=closeButton+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 dialog.querySelector('.dismiss').focus({preventScroll:true});
}
dialog.onclose=()=>{window.stopGame?.();dialog.innerHTML='';};
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
});
let view='home',layout='grid',slide=0,term='';
let avatarId=0;
try{avatarId=Number(localStorage.getItem('edgames-avatar'))||0;}catch{}
const faces=['#9e78ff','#74d7ff','#ff877d','#fbc951','#46d7bb','#fc8cd9'];
function avatar(id){
 const face=faces[id]||faces[0];
 const ears=['M9 16V7l8 6m6 0 8-6v9','M19 14V5h3v9','M9 16 5 9l9 4m12 0 9-4-4 7','M10 16 9 7l7 4 4-6 4 6 7-4-1 9','M10 15V7h4v8m12 0V7h4v8','M11 16 9 4h5l3 10m6 0 3-10h5l-2 12'];
 return `<svg class="avatar" viewBox="0 0 40 40" aria-hidden="true" style="background:${face}"><path fill="#231f46" d="${ears[id]||ears[0]}"/><rect x="7" y="12" width="26" height="20" rx="8" fill="#211c3b"/><rect x="10" y="15" width="20" height="14" rx="6" fill="#120f25"/><path d="M15 20v3m10-3v3" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M18 25q2 2 4 0" stroke="${face}" stroke-width="1.7" fill="none"/></svg>`;
}
function profile(){
 $('profile').innerHTML=avatar(avatarId)+icon('down');
}
$('profile').onclick=()=>modal(`<div class="detail-body about"><h2 id="gameTitle">Мій профіль</h2>
 <p>Вибери свій аватар</p><div class="faces">${faces.map((_,i)=>`<button data-avatar="${i}" aria-label="Аватар ${i+1}" aria-pressed="${i===avatarId}">${avatar(i)}</button>`).join('')}</div>
 ${['heart','recent'].map(k=>`<button class="entry" data-page="${k}">${icon(k)}${labels[k]}<i>${saved[k].length}</i>${icon('right')}</button>`).join('')}
 <p class="hint">Аватар, обране й історія зберігаються у цьому браузері.</p></div>`);
$('about').onclick=()=>modal(`<div class="detail-body about"><h2 id="gameTitle">Edvault Games</h2>
<p>Обирай гру з лаймовою позначкою ▶ або відкрий «Можна грати». У «Желейну дуель» можна зіграти вдвох на одному екрані. На картках без позначки поки доступні лише описи.</p>
<button class="play" data-page="play">${icon('play')} Можна грати</button></div>`);
const navButton=(key,title=labels[key],symbol=key)=>`<button data-page="${key}" aria-pressed="${!term&&view===key}" style="--tone:${color[key]||'currentColor'}">${icon(symbol)}<span>${title}</span>${key==='heart'&&saved.heart.length?`<i>${saved.heart.length}</i>`:''}</button>`;
function menu(){
 $('tabs').innerHTML=['home','heart','recent'].map(k=>navButton(k)).join('');
 $('genres').innerHTML=['all','play',...Object.keys(categories).slice(1)].map(k=>navButton(k)).join('');
 $('dock').innerHTML=navButton('home')+`<button data-categories aria-pressed="${!term&&!tabNames[view]}">${icon('all')}<span>Категорії</span></button>`+navButton('heart')+navButton('recent');
}
function categorySheet(){
 modal(`<div class="detail-body about"><h2 id="gameTitle">Категорії</h2><div class="categories">${$('genres').innerHTML}</div></div>`);
}
$('home').onclick=e=>{e.preventDefault();go('home');};
$('find').innerHTML=icon('search');
$('random').innerHTML=icon('dice')+'<span>Випадкова гра</span>';
$('random').onclick=()=>openGame(Math.floor(Math.random()*3));
$('searchSlot').innerHTML=icon('search')+'<input id="query" placeholder="Знайти гру або жанр…" aria-label="Знайти гру або жанр" autocomplete="off" type="text" inputmode="search" enterkeyhint="search"><kbd>/</kbd><button id="reset" aria-label="Очистити пошук" hidden>'+icon('close')+'</button><button id="cancel" aria-label="Закрити пошук">'+icon('back')+'</button>';
const input=$('query');
function search(){
 root.classList.add('searching');input.focus();input.select();
}
$('find').onclick=search;
input.oninput=()=>{root.classList.add('searching');term=normalize(input.value.trim());render();window.scrollTo(0,0);};
$('reset').onclick=()=>{input.value='';input.oninput();input.focus()};
$('cancel').onclick=()=>go(view);
function go(key){
 if(dialog.open)dialog.close();
 root.classList.remove('searching');input.blur();
 view=key;input.value=term='';render();window.scrollTo(0,0);
}
function pool(){
 if(term)return games.filter(g=>term.split(/\s+/).every(t=>g.search.includes(t)));
 const ids=saved[view]||sections[view]?.ids;
 if(ids)return ids.map(i=>games[i]);
 return games.filter(g=>view==='all'||g.cat===view||(view==='play'&&g.id<3));
}
const player=g=>icon(g.pair?'pair':'person')+(g.pair?'На двох':'1 гравець');
function card(g){
 return `<article class="card" style="--tone:${color[g.cat]}">
 <button class="open" data-open="${g.id}" aria-label="${g.title}${g.id<3?' · Можна грати':' · Опис гри'}">
   <div class="cover">${art(g.id)}<span class="hoverplay">${icon(g.id<3?'play':'arrow')}</span></div>
   <span class="info"><strong>${g.title}</strong><small>${icon(g.cat)}${categories[g.cat]}${g.id<3?'<b title="Можна грати">'+icon('play')+'</b>':''}</small></span>
 </button>${fav(g.id)}</article>`;
}
function feature(){
 const g=games[slide];
 return `<section class="hero hero-${slide}" aria-label="Рекомендовані ігри">
   <div class="scenery"></div>
   <div class="hero-info">
     <div class="eyebrow">${icon('bolt')}${['Гра дня','На швидкість','На двох'][slide]}</div>
     <h1><button data-open="${slide}">${g.title}</button></h1>
     <div class="meta">${icon(g.cat)}${categories[g.cat]}<i></i>${player(g)}</div>
     <p>${g.desc}</p>
     <div class="game-actions"><button class="play" data-play="${slide}">${icon('play')} Грати</button>${fav(slide)}</div>
   </div>
   <div class="slide-nav">
    <button data-slide="-1" aria-label="Попередня гра">${icon('left')}</button>
    ${[0,1,2].map(i=>`<button data-to="${i}" aria-label="${games[i].title}" aria-pressed="${i===slide}">${art(i)}</button>`).join('')}
    <button data-slide="1" aria-label="Наступна гра">${icon('right')}</button>
   </div>
 </section>`;
}
function setSlide(id){
 const hero=document.querySelector('.hero');if(!hero)return;
 slide=(id+3)%3;hero.outerHTML=feature();
}
function shelf(key){
 const {name,symbol,ids}=sections[key];
 return `<section class="shelf" aria-label="${name}">
   <div class="section-title">${icon(symbol)}<h2>${name}</h2>
     <button class="more" aria-label="Усі · ${name}" data-page="${key}">Усі ${icon('right')}</button>
     <div class="stepper">
       <button data-step="-1" aria-label="Назад · ${name}">${icon('left')}</button>
       <button data-step="1" aria-label="Далі · ${name}">${icon('right')}</button>
     </div>
   </div>
   <div class="strip catalog">${ids.map(i=>card(games[i])).join('')}</div>
 </section>`;
}
function syncStrip(node){
 const controls=node.previousElementSibling.querySelector('.stepper');
 const end=node.scrollWidth-node.clientWidth;
 controls.hidden=end<=1;
 controls.firstElementChild.disabled=node.scrollLeft<1;
 controls.lastElementChild.disabled=node.scrollLeft>=end-1;
}
const observe=new ResizeObserver(entries=>entries.forEach(e=>syncStrip(e.target)));
function results(){
 const list=pool();
 const heading=term?'Результати пошуку':labels[view];
 const title=`<div class="section-title"><button class="prev" data-page="home" aria-label="На головну">${icon('back')}</button><h2>${heading}</h2><span class="count">${list.length}</span>
 <div class="views">${['grid','list'].map(k=>`<button data-view="${k}" aria-label="${k==='list'?'Список':'Плитка'}" aria-pressed="${layout===k}">${icon(k==='grid'?'all':'list')}</button>`).join('')}</div></div>`;
 if(!list.length){
   const empty=term?'Нічого не знайдено':view==='heart'?'Збережи улюблені ігри':'Тут з’являться нещодавні ігри';
   const hint=term?'Спробуй іншу назву або жанр.':view==='heart'?'Натисни сердечко на обкладинці гри.':'Відкрий будь-яку картку, щоб повернутися до неї пізніше.';
   return title+`<div class="empty">${icon(term?'search':view)}<h2>${empty}</h2><p>${hint}</p><button class="play" data-page="all">До всіх ігор</button></div>`;
 }
 return title+`<div class="catalog ${layout}">${list.map(card).join('')}</div>`;
}
function render(){
 menu();$('reset').hidden=!input.value;$('searchSlot').querySelector('kbd').hidden=!!input.value;
 observe.disconnect();
 $('content').innerHTML=view==='home'&&!term?
   feature()+Object.keys(sections).map(shelf).join('')+'<button class="browse" data-page="all">'+icon('all')+' Переглянути всі ігри '+icon('arrow')+'</button>':results();
 document.querySelectorAll('.strip').forEach(node=>{
    observe.observe(node);syncStrip(node);node.onscroll=()=>syncStrip(node);
 });
}
function openGame(id,play=false){
 const g=games[id];
 if(!g)return;
 saved.recent=[id,...saved.recent.filter(n=>n!==id)].slice(0,16);
 save('recent');
 if(play && id<3){
   modal(`<div class="game-head"><button data-open="${id}" aria-label="Про гру">${icon('back')}</button><h2 id="gameTitle">${g.title}</h2></div><div id="game"></div>`);
   window.startGame(id,$('game'));
   return;
 }
 const related=games.filter(other=>other.id!==id&&other.id<3);
 modal(`<div class="detail-art">${art(id)}</div><div class="detail-body">
    <div class="sub">${categories[g.cat]} · ${g.pair?'Двоє гравців':'Один гравець'}</div>
    <h2 id="gameTitle">${g.title}</h2>
    <p>${g.desc}</p>
    <div class="game-actions">${id<3?`<button class="play" data-play="${id}">${icon('play')} Грати</button>`:'<span class="unavailable">Поки доступний лише опис</span>'}${fav(id)}</div>
    <h3>${id<3?'Ще можна зіграти':'Можна зіграти зараз'}</h3>
    <div class="related">${related.map(r=>`<button data-open="${r.id}"><div class="cover">${art(r.id)}</div>${r.title}</button>`).join('')}</div>
 </div>`);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('close' in d){dialog.close();return;}
 if(d.open!=null){openGame(+d.open);return;}
 if(d.play!=null){openGame(+d.play,true);return;}
 if(d.heart!=null){
   const id=+d.heart,add=!saved.heart.includes(id);
   saved.heart=add?[id,...saved.heart]:saved.heart.filter(n=>n!==id);
   save('heart');
   document.querySelectorAll('[data-heart="'+id+'"]').forEach(el=>el.setAttribute('aria-pressed',add));
   if(view==='heart'&&!term)render();else menu();
   if(!dialog.open)notice(add?'Додано до обраного':'Вилучено з обраного');
   return;
 }
 if(d.avatar!=null){
   avatarId=+d.avatar;
   try{localStorage.setItem('edgames-avatar',String(avatarId));}catch{}
   profile();dialog.close();return;
 }
 if('categories' in d){categorySheet();return;}
 if(d.page){go(d.page);return;}
 if(d.view){layout=d.view;render();document.querySelector('[data-view="'+layout+'"]').focus({preventScroll:true});return;}
 if(d.step){
   const node=b.closest('.shelf').querySelector('.strip');
   const step=node.children[1].offsetLeft-node.children[0].offsetLeft;
   node.scrollBy({left:+d.step*step*Math.max(1,Math.round(node.clientWidth/step)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 if(d.slide||d.to!=null){
   setSlide(d.slide?slide+Number(d.slide):+d.to);
   if(!e.detail)document.querySelector(d.slide?'[data-slide="'+d.slide+'"]':'[data-to="'+slide+'"]').focus({preventScroll:true});
 }
});
let gesture;
$('content').addEventListener('touchstart',e=>{
 gesture=e.target.closest('.hero')&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
$('content').addEventListener('touchend',e=>{
 if(!gesture)return;
 const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)setSlide(slide-Math.sign(dx));
 gesture=null;
},{passive:true});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='/'&&document.activeElement!==input){e.preventDefault();search();}
 if(e.key==='Enter'&&document.activeElement===input)input.blur();
 if(e.key==='Escape'){
   if(input.value||root.classList.contains('searching'))go(view);
   else if(view!=='home')go('home');
 }
 if(e.target.closest('.hero')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();setSlide(slide+(e.key==='ArrowRight'?1:-1));
   document.querySelector('[data-to="'+slide+'"]').focus({preventScroll:true});
 }
});
dialog.addEventListener('close',()=>{if(view==='recent'&&!term)render()});
profile();render();
