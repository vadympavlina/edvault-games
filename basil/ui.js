const ico={overhead:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',sell:'M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14m-9 4v6m4-6v6',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 gear:'M9 4l1-2h4l1 2 3 1 2-.2 2 4-2 2v2l2 2-2 4-2-.2-3 1-1 2h-4l-1-2-3-1-2 .2-2-4 2-2v-2L2 9l2-4 2 .2ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 play:'M7 4L20 12 7 20Z',left:'M19 12H5l6-6m-6 6 6 6',plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
 close:'M6 6l12 12M6 18 18 6',fit:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M9 12h6',
 check:'M4 12l5 5L20 6',rotate:'M21 12a9 9 0 1 1-3-7l2 2M20 2v5h-5',
 undo:'M10 5L3 11l7 6M4 11h10q7 0 7 8',more:'M9 5l7 7-7 7',chart:'M4 20V10h3v10zm7 0V4h3v16zm7 0V7h3v13z'
};
function icon(k){return '<svg class="ic '+k+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ico[k]+'"/></svg>'}
const toolData={
 build:['Дизайн','<path fill="#b25f3e" d="M8 13h23L29 33h-4L24 17H14l-1 16H9Z"/><ellipse cx="20" cy="14" rx="17" ry="8" fill="#ae502a"/><ellipse cx="20" cy="11" rx="17" ry="8" fill="#fdba62"/><path d="M5 11Q18 17 35 9" fill="none" stroke="#ffdc88" stroke-width="2"/>'],
 menu:['Меню','<rect x="7" y="4" width="27" height="32" rx="4" fill="#ac4031"/><rect x="9" y="6" width="23" height="27" rx="3" fill="#fff6d9"/><rect x="6" y="2" width="25" height="29" rx="4" fill="#ed6945"/><rect x="9" y="3" width="3" height="28" rx="1" fill="#c34638"/><circle cx="21" cy="14" r="6" fill="#ffe9ba"/><path d="M16 24h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'],
 stock:['Запаси','<path d="M10 19Q13-7 29 17" fill="none" stroke="#8a552b" stroke-width="4"/><circle cx="11" cy="16" r="7" fill="#ec6443"/><circle cx="21" cy="14" r="7" fill="#f7b929"/><ellipse cx="29" cy="14" rx="7" ry="11" fill="#589557" transform="rotate(28 29 14)"/><path d="M4 18H36L32 34H8Z" fill="#c2793d"/><path d="M4 19H36M10 25h20M12 30h16" stroke-width="4" stroke="#f2b455" stroke-linecap="round"/>'],
 staff:['Команда','<path d="M9 16Q-1 16 4 8Q7 4 12 6Q20-5 27 6Q38 4 37 13Q36 17 31 17V28H9Z" fill="#ece3d1" stroke="#cdb79c" stroke-width="2"/><path d="M10 21H30V30H10Z" fill="#fbf7ea"/><path d="M9 27H31V34H9Z" fill="#41815f"/><path d="M16 12v10m8-10v10" stroke="#cfbfac" stroke-width="2.5"/>'],
 grow:['Розвиток','<rect x="5" y="16" width="29" height="18" rx="3" fill="#e1a050"/><rect x="9" y="19" width="9" height="11" rx="2" fill="#81baba"/><path d="M22 34V20h8v14" fill="#884237"/><path d="M6 5h27l4 10q-4 7-9 0-4 7-8 0-4 7-8 0-4 7-10 0Z" fill="#dc5a3e"/><path d="M13 5h4l-1 10H9zm10 0h4l4 10h-7z" fill="#fff1bf"/>'],
 report:['Звіт','<rect x="3" y="22" width="8" height="13" rx="2" fill="#e89344"/><rect x="15" y="15" width="8" height="20" rx="2" fill="#64ad79"/><rect x="27" y="9" width="8" height="26" rx="2" fill="#398267"/><path d="M5 16l9-9 5 2L30 2" stroke="#dc773e" stroke-width="3" fill="none" stroke-linecap="round"/>']
};
const toolIcon=k=>'<svg viewBox="0 0 40 40">'+toolData[k][1]+'</svg>';
const money=v=>'<span class="price"><i class="coin"></i>'+v+'</span>';
const btn=(label,code,off=false,cls='')=>`<button class="btn ${cls}" data-act="${code}" ${off?'disabled':''}>${label}</button>`;
const tiny=(name,k,label)=>`<button data-act="${name}" title="${label}" aria-label="${label}">${icon(k)}</button>`;
const titles={equipment:'Техніка й зал',guests:'Книга гостей',promo:'Акції',branch:'Мої заклади',calendar:'Події та свята',outfit:'Гардероб',offer:'Замовлення з собою',goals:'Завдання',event:'План на день',settings:'Моє бістро',new:'Нова гра',team:'Команда',...Object.fromEntries(Object.entries(toolData).map(([k,v])=>[k,v[0]]))};
$('settings').innerHTML=icon('gear');
$('tools').innerHTML=Object.keys(toolData).map(k=>`<button data-panel="${k}">${toolIcon(k)}${toolData[k][0]}</button>`).join('');
$('zoom').innerHTML=tiny('in','plus','Наблизити')+tiny('fit','fit','Показати весь зал')+tiny('out','minus','Віддалити')+tiny('turnL','rotate','Обернути ліворуч')+tiny('turnR','rotate','Обернути праворуч')+tiny('overhead','overhead','Огляд згори (T)');
setOverview(null);
const panel=$('panel'),welcome=$('welcome'),bistroName=$('bistroName');
const ideas=['Базилік','Тепла тарілка','М’ята','Добрий ранок','Сіль і сонце','У затінку','Сусіди','Материнка','Помідорчик','Зелений двір'];
function previewName(){
 const sign=$('shopSign'),name=bistroName.value.trim();
 bistroName.setCustomValidity(name?'':'Введи назву або натисни на кубик.');
 sign.textContent=name||ideas[0];
 sign.style.fontSize='40px';
 const size=sign.getComputedTextLength();
 if(size>282)sign.style.fontSize=40*282/size+'px'
}
function showWelcome(){
 clearControl();
 bistroName.value='';
 $('keepBistro').hidden=!s.name;
 welcome.setAttribute('closedby',s.name?'closerequest':'none');
 welcome.showModal();
 previewName()
}
bistroName.oninput=previewName;
$('suggestName').onclick=()=>{
 bistroName.value=pick(ideas.filter(n=>n!==$('shopSign').textContent));
 previewName()
};
welcome.oncancel=e=>{if(!s.name)e.preventDefault()};
welcome.onclose=()=>{
 previous=performance.now();
 if(!s.name&&!welcome.open)welcome.showModal()
};
window.addEventListener('resize',()=>{if(welcome.open)previewName()});
$('keepBistro').onclick=()=>welcome.close();
$('createBistro').onsubmit=e=>{
 e.preventDefault();
 const name=bistroName.value.trim();
 if(!name)return;
 s={...fresh(name),other:s.other};fitting=-1;menuFilter='all';collection=0;inspected=null;
 welcome.close();fitCam(true);save();tone('open');
 openPanel('outfit');worldPending=true
};
let activePanel='',toastTimer,context;
function toast(t){
 const node=panel.open?$('msg'):$('toast');if(!node)return;
 node.textContent=t;node.classList.add('on');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>node.classList.remove('on'),2450)
}
function tone(k='tap'){
 if(!s.sound)return;
 try{
 context??=new (window.AudioContext||window.webkitAudioContext)();
 if(context.state==='suspended')context.resume();
 const notes={open:[392,494,587],coin:[740,988],level:[523,659,784,1047],tap:[590]};
 (notes[k]||notes.tap).forEach((hz,i)=>{
 const o=context.createOscillator(),v=context.createGain(),t=context.currentTime+i*.09;
 o.frequency.value=hz;v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.0001,t+.23);
 o.connect(v);v.connect(context.destination);o.start(t);o.stop(t+.25)
 })}catch{}
}
// Не записуємо великі SVG вдруге в data-атрибути під час кожного оновлення.
const displayed=new WeakMap();
function write(id,content){
 const node=$(id);
 if(displayed.get(node)===content)return;
 displayed.set(node,content);node.innerHTML=content
}
function notifyScene(){
 if(panel.open)return;
 document.body.classList.toggle('opening',!!s.opening);
 const page=s.opening?'event':'calendar';
 if($('day').dataset.panel!==page)$('day').dataset.panel=$('daily').dataset.panel=page;
 const d=s.run,clock=d?Math.min(1260,600+Math.floor(d.t*10)):600;
 if($('title').textContent!==s.name)$('title').textContent=s.name;
 const xp=progress(),full='Рівень '+level()+' · '+xp.label;
 const label=compact()?'Рів. '+level()+' · '+(xp.next?xp.label.replace(' / ','/'):s.xp+' XP'):full;
 if($('lvl').textContent!==label){$('lvl').textContent=label;$('lvl').title=full}
 $('xp').style.width=xp.pct+'%';
 for(const b of $('tools').children){
  const locked=!toolOpen(b.dataset.panel);
  if(b.hidden!==locked)b.hidden=locked
 }
 write('cash',money(s.cash));write('stars','<svg class="star" viewBox="0 0 24 24"><path d="M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z"/></svg>'+s.rating.toFixed(1));
 $('daily').hidden=!!d||building;
 if(!d&&!building)write('daily',recipes[specialId()].icon+'<div><small>'+occasions[eventId()][0]+' · '+weather()+'</small><strong>'+recipes[specialId()].name+'</strong><span>Страва дня · +'+tipBonus(recipes[specialId()])+' мон.</span></div>'+icon('more'));
 write('day',s.opening?'<span>'+glyph('sun')+'</span><div>День 1<small>Відкриття</small></div>':'<span>'+occasions[eventId()][2]+'</span><div>День '+s.day+'<small>'+Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0')+'</small></div>');

 write('start',!d?icon('play')+'Відкрити бістро':icon('chart')+'За зміну '+money(d.sales+d.tips));
 $('start').classList.toggle('live',!!d);
 if(!d)write('task',taskBadge());
 const o=d?.offer;
 $('offer').hidden=!o||!['open','cooking'].includes(o.state);
 if(!$('offer').hidden)write('offer',o.state==='open'?glyph('tag')+' Замовлення ×'+o.n+'  ›':glyph('cook')+' На кухні · '+(d.t<o.due?Math.ceil(o.due-d.t)+' с':'без бонусу'));
 if(d){
 const waiting=d.parties.filter(p=>p.phase==='queue');
 write('tips',s.opening?'Гості · '+d.served+' / 3':d.t>=66?'Завершуємо замовлення':waiting.length?glyph('clock')+' У черзі · '+waiting.map(p=>p.n+' ос.').join(', '):glyph('wait')+' Обслужено '+d.served+'  ·  Групи '+d.arrived+'/'+d.count);
 }else write('tips','');
 updateTickets();ownerPanel();showSkill();
}
function inspect(p){
 inspected=p.id;
 const g=s.run?.parties.find(a=>a.table===p.id);
 const detail=g?.settling!=null&&stages[g.phase]&&!orderVisible(g)?'Гості обирають страву':g?.phase==='cook'&&getOwner(s.run)?.job===g.id?'Ти готуєш страву':g?({ask:'Прийми замовлення',take:'Приймаємо замовлення',tray:'Страва на таці',pickup:'На видачі',walk:'Гості йдуть до столу',seating:'Гості сідають',choose:'Гості обирають страву',order:'Замовлення на кухні',cook:'Кухар готує',ready:'Готово до подачі',serve:'Офіціант несе страву',eat:'Гості смакують',dirty:'Потрібно прибрати',clear:'Прибирання'})[g.phase]:'Вільний';
 const box=$('bubble');box.hidden=false;
 write('bubble',tiny('hide','close','Закрити')+'<b>'+(capacity(p)?'Столик №'+tableNumber(p.id):pieces[p.type][0])+'</b><p>'+(capacity(p)?detail:'Затишок +'+pieces[p.type][3])+(orderVisible(g)?'<br>'+recipes[g.dish].icon+' '+recipes[g.dish].name+' × '+g.n:'')+'</p>'+(!s.run&&toolOpen('build')?btn('Переставити','move:'+p.id):orderVisible(g)&&commands[g.phase]&&getOwner(s.run)?btn(commands[g.phase],'help:'+g.id,!!getOwner(s.run).job):''))
}
function row(em,title,copy,act='',cls=''){
 return '<article class="entry '+cls+'"><div class="pic">'+em+'</div><div class="details"><strong>'+title+'</strong><p>'+copy+'</p></div><div class="end">'+act+'</div></article>'
}
function intro(title,p){return '<div class="intro"><h3>'+title+'</h3><p>'+p+'</p></div>'}
function link(name,key){if(!toolOpen(key))return '';return '<button class="btn soft" data-panel="'+key+'">'+name+icon('more')+'</button>'}
function duties(){
 if(!s.staff.length)return '';
 const actions={ask:'Приймати замовлення',order:'Готувати',ready:'Подавати страви',dirty:'Прибирати'};
 return '<section class="duties"><h4>Мої обов’язки</h4><p>Вибери дії, які хочеш виконувати самостійно. У режимі «Авто» команда бере всі доступні завдання. Розпочаті дії працівники завершують.</p><div>'+Object.entries(actions).map(([k,name])=>{
  const qualified=s.staff.some(a=>a.role==='cook'?k==='order':a.role==='clean'?k==='dirty':k!=='order');
  return '<button data-act="duty:'+k+'" '+(qualified?'':'disabled')+' aria-pressed="'+!!(s.self[k]||!qualified)+'"><strong>'+name+'</strong><small>'+(!qualified?'Потрібен працівник':s.self[k]?'Виконую я':'Доручено команді')+'</small></button>'
 }).join('')+'</div></section>'
}
function staffPage(){
 return '<div class="dressLink">'+glyph('owner')+'<b>Уніформа команди</b>'+link('Гардероб','outfit')+'</div>'+row(glyph('owner'),safeText(owner().name)+' · без зарплати','Ходи клавішами WASD, стрілками або натискай на підлогу. Клавіша E виконує підказану дію. Кожен працівник бере на себе свою частину роботи.',btn(s.assist?'Керувати вручну':'Увімкнути авто','assist'))+duties()+intro('Виплати за зміну · '+wages()+' монет','Нові працівники й навчання доступні до відкриття. Вищий ранг прискорює роботу.')+
 s.staff.map((w,i)=>row(team[w.role][1],w.name+' · '+team[w.role][0], 'Ранг '+w.rank+' / 3 · '+wage(w)+' за день', (level()<14?'<small>Навчання · рівень 14</small>':w.rank<3?btn('Навчити '+money(w.rank*65),'train:'+i,!!s.run):'<small>Майстер</small>')+btn('Звільнити','fire:'+i,!!s.run,'soft'))).join('')+
 '<h3>Найм</h3>'+Object.entries(team).filter(([k])=>level()>=roleLevel[k]).map(([k,a])=>row(a[1],a[0],a[4]+' '+a[3]+' монет за день.',btn('Найняти '+money(a[2]),'hire:'+k,!!s.run||s.staff.filter(v=>v.role===k).length>=(k==='clean'?1:3)))).join('')
}
const appliances=Object.entries(gear).filter(([key])=>key!=='board');
const includedRecipes=k=>welcomeFoods[k]||[];
function equipmentPage(){
 const [,,cost,required]=halls[s.expand],next=halls[s.expand+1];
 return intro('Місць у залі · '+seats()+' · Затишок '+comfort(),'Більший зал приваблює нових гостей. Рослини й декор додають затишку, тому гості довше чекають і краще оцінюють ресторан.')+
 row(glyph('check'),(s.expand>=3?'Зал із терасою ':'Зал ')+width()+' × '+depth(),cost?'Новий розмір '+next[0]+' × '+next[1]+(s.expand===2?' · тераса на три ряди':' · більше місця для столиків'):'Максимальний розмір',cost?btn(level()<required?'Рівень '+required:'Розширити '+money(cost),'expand',!!s.run||level()<required):'Готово')+
 link('Оформити зал','build')+'<h3>Техніка</h3>'+appliances.filter(([k,a])=>level()>=a[3]||equipped(k)).map(([k,a])=>{
  const have=s.gear.includes(k),rank=tier(k),max=rank>=3;
  const desc=(!have?'У комплекті · '+includedRecipes(k).map(id=>recipes[id].name).join(', ')+(k==='stove'?' та продукти на три порції':'')+'.<br>':'')+'Рецепти · '+recipes.filter(r=>r.gear===k&&r.level<=level()).map(r=>r.name).join(', ');
  const progress='<br><b>'+['Базова модель','Покращена модель','Професійна модель'][rank-1]+' · '+rank+'/3</b><br>'+(max?'Час приготування зменшено на 40%':'Після оновлення час скоротиться на '+(rank*20)+'% від базового.');
  const upgrade=max||level()<a[3]+1?'':btn('Покращити '+money(upgradeCost(k)),'upgrade:'+k,!!s.run);
  const locked=level()<a[3];
  const purchase=btn(locked?'Рівень '+a[3]:'Базова '+money(a[2]),'equip:'+k,locked||!!s.run)+(level()<a[3]+1?'':btn('Покращена '+money(a[2]+upgradeCost(k)),'better:'+k,!!s.run,'soft'));
  return row(a[1],a[0],desc+(have?progress:level()<=a[3]?'':'<br>Покращена модель скорочує час на 20%.'),have?upgrade+btn('Рецепти','filter:'+k,false,'soft'):purchase)
 }).join('')
}
function goalsPage(){
 return goalsIntro()+missions.map(([title,get,max,prize],i)=>{
 const got=s.goals.includes(i),v=Math.min(get(),max);
 return row(got?glyph('check'):v===max?glyph('gift'):glyph('target'),title,got?'Виконано':v+' / '+max+'<em><i style="width:'+v/max*100+'%"></i></em>',got?'':btn((v===max?'Забрати ':'')+money(prize),'claim:'+i,v<max))}).join('')
}
function offerPage(){
 const o=s.run.offer,r=recipes[o.dish],extra=shortage(r,o.n);
 return intro('Обід для сусідів','Приготуй це замовлення самостійно або доручи кухарю. Для гостей в залі очікування може зрости.')+
 row(r.icon,r.name+' × '+o.n,'Виручка '+o.n*o.price+' монет + 30 за готовність протягом 18 ігрових секунд.')+
 (o.state==='open'?'<p class="note">'+r.needs.map(k=>ingredients[k][0]+' '+s.stock[k]+'/'+o.n).join(' · ')+(extra?'<br>Бракує інгредієнтів. Доставка коштує '+extra+' монет.':'')+'</p><div class="row">'+
 (extra&&(!s.auto||s.cash<extra)?link('До комори','stock'):btn('Прийняти','accept'))+btn('Пропустити','skip',false,'soft')+'</div>':btn('Готуємо · Повернутися в зал','close'))
}
function reportPage(){
 const d=s.run||s.last;
 if(!d&&s.opening)return eventPage();
 if(!d)return intro('Перша зміна попереду','Почни самостійно або найми працівників у «Команді». Натисни «Відкрити бістро». Після зміни тут буде звіт.')+link('План на день','event');
 const fee=campaigns[d.campaign]?.[1]||0;
 const net=d.net??(d.sales+d.tips-d.supply-d.wages-s.expenses-fee);
 const note=!s.run&&d.day===1&&d.served===3&&!d.miss?'Усі троє гостей поїли. Першу зміну пройдено!':d.miss?Object.keys(d.reasons).map(k=>({'Черга':'Додай столики або найми працівника.','Замалий стіл':'Постав більший столик для компаній.','Немає продуктів':'Поповни комору або ввімкни автодокупівлю.'})[k]).join(' '):s.run?'Стеж за замовленнями й часом очікування.':'Для всіх гостей знайшлося місце!';
 return celebrate(d)+intro((s.run?'Зміна триває':'День '+d.day+' завершено')+' · '+(net>0?'+':'')+net+' монет',note)+(d.awards||[]).map(t=>'<div class="award">'+glyph('gift')+t+'</div>').join('')+
 '<div class="stats">'+[['Гості',d.served],['Пішли',d.miss],['Досвід','+'+d.xp]].map(([k,n])=>'<div><b>'+n+'</b>'+k+'</div>').join('')+'</div>'+
 guestNotes(d)+'<h3>Каса</h3>'+
 [['Продажі',d.sales],...(fee?[['Акція',-fee]]:[]),['Чайові',d.tips],['Продукти з ринку',-(d.market??s.expenses)],['Доставка',-d.supply],['Зарплати',-d.wages],['Прибуток зміни',net]].map(([k,v])=>'<div class="bill"><span>'+k+'</span>'+money(v)+'</div>').join('')+
 (d.takeaway||d.offer?.earned?'<p class="note">У продажах враховано замовлення з собою · '+(d.takeaway||d.offer.earned)+' монет.</p>':'')+
 '<p class="note">Меблі, обладнання, навчання та нагороди змінюють баланс окремо від прибутку зміни.'+(d.aid?' Підтримка бістро +'+d.aid+' монет.':'')+'</p>'+
 Object.entries(d.reasons).map(([k,v])=>'<p class="note">'+k+' · '+v+' гостей</p>').join('')+
 '<p class="note">Бонуси дня у виручці та чайових · '+(d.extra||0)+' мон.</p><h3>Продані страви</h3>'+Object.entries(d.orders).map(([i,n])=>'<div class="bill"><span>'+recipes[i].icon+' '+recipes[i].name+'</span><b>× '+n+'</b></div>').join('')+
 (s.history.length>1?'<h3>Прибуток за останні зміни</h3><div class="history">'+[...s.history].reverse().map(a=>'<div><b>'+a.net+'</b><i style="height:'+Math.max(3,64*Math.abs(a.net)/Math.max(1,...s.history.map(z=>Math.abs(z.net))))+'px;background:'+(a.net>=0?'#559469':'#ed8058')+'"></i>Д'+a.day+'</div>').join('')+'</div>':'')+
 (!s.run?link('План на день '+s.day,'event'):'')
}
function eventPage(){
 if(s.opening)return intro('Перші троє гостей','Спершу завітає один гість, а за ним — пара. Продуктів вистачить на всіх. Можеш не поспішати.')+
 row(starterDish.icon,'Томатний салат','Для салату потрібні тільки томати й зелень. Наріж їх на дошці біля стіни.')+
 row(glyph('wait'),'Як обслужити гостя','Натисни «Прийняти», потім «Готувати» й «Подати». Після оплати натисни «Прибрати». Персонаж сам підійде куди треба.')+
 row(glyph('clock'),'Бонус за влучність','Коли готуєш, натисни «Нарізати» в зеленій зоні шкали. За влучність отримаєш ще 3 монети за порцію.')+
 btn(s.run?'До гостей':'Відкрити бістро','begin',false,'wide');
 const e=occasions[eventId()];
 return intro(e[2]+' '+e[0]+' · '+weather(),e[1])+(level()>=11?row(glyph('tag'),'Обід із собою','О 12:30 з’явиться пропозиція. Встигни приготувати за 18 секунд і отримай 30 монет.'):'')+row(glyph('wait'),'Місць у залі · '+seats(), 'Підбирай столи під розмір груп і залишай вільні проходи. Змінювати зал можна між змінами.',link('Зал','build'))+
 row(glyph('cook'),'Страв у меню · '+s.menu.length,'Група замовляє одну страву для кожного гостя. Ціни й запаси можна змінювати впродовж дня.',link('Меню','menu'))+
 row(glyph('clock'),'Зміна з 10 до 21 години','Натисни на гостя або «Прийняти». Потім на підсвічене місце на кухні і на столик для подачі. Повертайся прибрати після оплати. Кнопка «Авто» доручає ці дії персонажу. Після 21:00 команда завершує останні замовлення.')+
 row(glyph('camera'),'Огляд залу','Перетягни для обертання й нахилу. Крути коліщатко або розведи пальці для наближення. Пересувай камеру правою кнопкою миші чи двома пальцями.')+
 btn(s.run?'Повернутися до зміни':'Відкрити бістро','begin',false,'wide')
}
function optionsPage(){
 return '<h3>Назва закладу</h3><form id="naming"><input aria-label="Назва" maxlength="19" required id="newName"><button class="btn">Готово</button></form>'+
 row(glyph('owner'),safeText(owner().name),'Ім’я, зовнішність та уніформа',link('Змінити','outfit'))+
 (s.other||level()===20?link('Мої заклади','branch'):'')+
 row(glyph('sound'),'Звуки','Короткі сигнали під час гри.',btn(s.sound?'Увімкнено':'Вимкнено','audio'))+
 row(glyph('save'),'Автозбереження',storageFail?'У браузері недоступне сховище.':'Прогрес зберігається в цьому браузері. Після перезавантаження зміна продовжиться автоматично.',btn('Зберегти','save',false,'soft'))+
 link('Як грати','event')+' '+link('Завдання','goals')+'<div class="reset">'+btn('Почати спочатку','reset',false,'soft')+'</div>'
}
function openPanel(k){
 if(!toolOpen(k))return toast('Доступно з рівня '+toolLevel[k]);
 if(k==='outfit'&&activePanel==='settings')fitting=-1;
 if(k==='build'){closePanel();enterBuild();return}
 $('bubble').hidden=true;
 const same=panel.open&&activePanel===k;
 const old=same?panel.querySelector('.body').scrollTop:0;
 activePanel=k;
 panel.dataset.page=k;const pages={calendar:calendarPage,outfit:outfitPage,offer:offerPage,stock:market,staff:staffPage,report:reportPage,goals:goalsPage,grow:routePage,equipment:equipmentPage,guests:guestBook,promo:promoPage,branch:branchPage,settings:optionsPage,event:eventPage,new:()=>intro('Почати заново?','Поточне бістро й усі його досягнення заміняться, коли ти введеш назву та натиснеш «Створити бістро».')+btn('Лишити ресторан','close',false,'soft')+' '+btn('Почати заново','confirm')};
 if(!panel.firstElementChild)panel.innerHTML='<div class="panelhead"><h2 id="heading"></h2>'+money(s.cash)+tiny('close','close','Закрити')+'</div><div class="body"></div><div id="msg" role="status"></div>';
 $('heading').textContent=k==='outfit'&&s.opening?'Твій персонаж':titles[k];
 $('msg').classList.remove('on');
 let body=panel.querySelector('.body');
 if(k==='menu')body=showMenu(body);
 else{
  if(body===menuBody){
   body=document.createElement('div');body.className='body';menuBody.replaceWith(body)
  }
  body.innerHTML=pages[k]()
 }
 syncCash();lastPanelState=panelState();
 if(!panel.open){clearControl();panel.showModal()}
 body.scrollTop=old;
 if(k==='grow'&&!old&&level()>3)panel.querySelector('.pathList').scrollTop=panel.querySelector('.present').offsetTop-68;
 if(k==='branch'&&$('branchForm'))$('branchForm').onsubmit=createBranch;
 if(k==='outfit')setupOutfit();
 if(k==='settings'){
  $('newName').value=s.name;
  $('naming').onsubmit=e=>{e.preventDefault();const name=$('newName').value.trim();if(name){s.name=name;closePanel();drawWorld();notifyScene();save()}};
 }
}
function closePanel(){if(panel.open)panel.close();activePanel=''}
panel.addEventListener('close',()=>{
 if(panel.open)return;
 activePanel='';dirtyFrame=true;resumeRendering=true;
 if(!welcome.open)notifyScene()
});
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}});
function pay(amount){
 if(s.cash<amount){toast('Бракує '+(amount-s.cash)+' монет');return false}
 s.cash-=amount;return true
}
function transact(k,v,m){
 const i=+v,r=recipes[i];
 if(k==='switch')return switchBranch();
 if(k==='accept')return acceptOffer();
 if(k==='skip'&&s.run?.offer?.state==='open'){s.run.offer.state='closed';closePanel();save();return notifyScene()}
 if(k==='promo'){
  if(level()<17||s.run||s.campaign||!campaigns[v]||!pay(campaigns[v][1]))return;
  s.campaign=v;drawWorld()
 }else if(k==='relief'&&needsHelp()){
  s.relief=s.day;s.stock.tomato+=8;s.stock.leaf+=8;
  if(!s.learned.includes(starterDish.id))s.learned.push(starterDish.id);
  if(!s.menu.includes(starterDish.id))s.menu.push(starterDish.id);
 }else if(k==='buy'){
  const cost=unit(v)*m;
  if(!pay(cost))return;s.stock[v]+=m;s.expenses+=cost
 }else if(k==='auto')s.auto=!s.auto;
 else if(k==='price'){
  const next=s.prices[i]+m;
  if(next<r.cost+2||next>Math.ceil(r.price*1.5))return toast('Досягнуто межі ціни');
  s.prices[i]=next
 }else if(k==='toggle'){
  if(s.menu.includes(i)&&s.menu.length===1)return toast('Залиши в меню хоча б одну страву');
  s.menu=s.menu.includes(i)?s.menu.filter(a=>a!==i):[...s.menu,i]
  if(!s.menu.includes(s.special))s.special=null;
 }else if(k==='learn'){
  if(s.learned.includes(i)||!equipped(r.gear)||level()<r.level||!pay(r.fee))return;
  s.learned.push(i);s.menu.push(i);tone('level')
 }else if(k==='equip'||k==='better'){
  if(s.run||k==='better'&&level()<=gear[v][3]||equipped(v)||level()<gear[v][3]||!pay(gear[v][2]+(k==='better'?upgradeCost(v):0)))return;
  if(k==='better')s.upgrades[v]=2;
  s.gear.push(v);
  if(v==='stove'){s.stock.flour+=3;s.stock.cheese+=3}
  for(const id of includedRecipes(v)){
   if(!s.learned.includes(id))s.learned.push(id);
   if(!s.menu.includes(id))s.menu.push(id)
  }
  drawWorld();tone('level');
  if(activePanel==='report')closePanel()
 }else if(k==='upgrade'){
  if(s.run||level()<=gear[v][3]||!s.gear.includes(v)||tier(v)>=3||!pay(upgradeCost(v)))return;
  s.upgrades[v]=tier(v)+1;drawWorld();tone('level')
 }else if(k==='hire'){
  if(s.run||level()<roleLevel[v]||s.staff.filter(a=>a.role===v).length>=(v==='clean'?1:3)||!pay(team[v][2]))return;
  const name=['Мія','Остап','Аліса','Давид','Юля','Мирон','Емма'].find(n=>!s.staff.some(w=>w.name===n));
  s.staff.push({role:v,name,rank:1});drawWorld()
 }else if(k==='train'){
  const w=s.staff[i];if(s.run||level()<14||w.rank>=3||!pay(w.rank*65))return;w.rank++
 }else if(k==='fire'){
  if(s.run||!s.staff[i])return;s.staff.splice(i,1);
  for(let j=i;j<s.staff.length;j++){
   if(s.outfits[j+1])s.outfits[j]=s.outfits[j+1];else delete s.outfits[j]
  }
  delete s.outfits[s.staff.length];drawWorld()
 }else if(k==='theme'){s.theme=i;drawWorld()}
 else if(k==='expand'){
  const [,,cost,required]=halls[s.expand];
  if(s.run||!cost||level()<required||!pay(cost))return;
  s.expand++;fitCam(true);drawWorld();tone('level')
 }else if(k==='claim'){
  const [,get,max,prize]=missions[i];
  if(get()<max||s.goals.includes(i))return;s.goals.push(i);s.cash+=prize;tone('level')
 }else if(k==='audio'){s.sound=!s.sound;tone()}
 else if(k==='save'){save();return toast(storageFail?'Сховище недоступне':'Ресторан збережено')}
 else if(k==='reset')return openPanel('new');
 else if(k==='confirm'){
  closePanel();showWelcome();return
 }else return;
 save();
 if(activePanel==='menu'&&['price','toggle','learn'].includes(k)){
  syncCash();updateDish(k,i);menuDisplayDirty=true;return
 }
 if(activePanel==='stock'&&k==='buy'){
  syncCash();syncIngredients();
  if(!!panel.querySelector('[data-act=relief]')!==needsHelp())openPanel('stock');
  return
 }
 if(k==='relief')menuDisplayDirty=true;
 notifyScene();
 if(activePanel)openPanel(activePanel);
 if(k==='equip'&&v==='stove')toast('У меню тепер є брускета й паста!')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.panel&&!building)return openPanel(b.dataset.panel);
 if(b.id==='start'){
  $('bubble').hidden=true;
  if(!s.run)return startDay();
  return openPanel('report')

 }
 if(!b.dataset.act)return;
 const [k,v,m]=b.dataset.act.split(':');
 if(k==='close')return closePanel();
 if(k==='visit'){closePanel();return enterBuild(v==='build'?'look':v)}
 if(k==='avatar'){
  s.avatar??={};s.avatar[v]=+m;save();return openPanel('outfit')
 }
 if(k==='duty'){
  s.self[v]=!s.self[v];if(s.self[v])s.assist=false;
  save();notifyScene();return openPanel('staff')
 }
 if(k==='person'){fitting=+v;return openPanel('outfit')}
 if(k==='dress'){
  const suit=outfitOf(fitting).slice();suit[+v]=+m;s.outfits[fitting]=suit;save();return openPanel('outfit')
 }
 if(k==='ticket')return ticketAction(+v);
 if(k==='boost')return boostCooking();
 if(k==='focus')return focusTable(+v);
 if(k==='turnL'||k==='turnR')return steerCamera(1,k==='turnL'?-.52:.52,0);
 if(k==='assist'){
  s.assist=!s.assist;save();notifyScene();
  if(activePanel==='staff'&&panel.open)openPanel('staff');
  return
 }
 if(k==='special'){
  if(!s.menu.includes(+v))return;
  s.special=+v;save();return updateDish('special',+v)
 }
 if(k==='filter'){
  menuFilter=v;
  if(activePanel!=='menu')return openPanel('menu');
  filterDishes();panel.querySelector('.body').scrollTop=0;return
 }
 if(k==='help'){
  $('bubble').hidden=true;orderOwner(+v);return
 }
 if(k==='hide'){$('bubble').hidden=true;return}
 if(k==='begin'){closePanel();if(!s.run)startDay();return notifyScene()}
 if(k==='in'||k==='out')return steerCamera(k==='in'?1.22:1/1.22);
 if(k==='fit')return fitCam(true);
 if(k==='overhead'&&!building)return toggleOverview();


 if(building||k==='move')return buildAction(k,v,m);
 transact(k,v,+m)
});
document.addEventListener('keydown',e=>{
 if(welcome.open||panel.open||e.target.matches('input,select,textarea'))return;
 if(building&&(e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){e.preventDefault();return buildAction(e.shiftKey?'redo':'undo')}
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(building&&!e.repeat){
  if(e.code==='KeyT')return togglePlan();
  if(choice&&['KeyQ','KeyR'].includes(e.code))return buildAction(e.code==='KeyQ'?'rotate':'rotateR')
 }
 if(!building&&!e.repeat&&e.code==='KeyT')return toggleOverview();
 if(e.key==='Home')fitCam(true);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')steerCamera(1,e.key==='ArrowLeft'?-.11:.11,0);
 if(e.key==='ArrowDown'||e.key==='ArrowUp')steerCamera(1,0,e.key==='ArrowDown'?-.065:.065);
 if(e.key==='+'||e.key==='-')steerCamera(e.key==='+'?1.12:1/1.12);
 if(e.key==='Escape'){
  if(choice)buildAction('cancel');else if(building)leaveBuild();else $('bubble').hidden=true;
 }

});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{previous=performance.now();resumeRendering=true}});
let lastPanelState='',previous=performance.now(),lastSave=0,lastFrame=0;
function syncCash(){
 const node=panel.querySelector('.panelhead .price').lastChild;
 if(node.nodeValue!==String(s.cash))node.nodeValue=s.cash;
 write('cash',money(s.cash))
}
function panelState(){
 const d=s.run;
 if(!d)return '';
 switch(activePanel){
  case 'stock':case 'menu':return Object.values(s.stock).join();
  case 'goals':return [s.life.served,s.life.tips].join();
  case 'report':return [d.sales,d.tips,d.served,d.xp,d.miss,d.supply,s.expenses].join();
  case 'offer':return [d.offer?.state,s.cash,...Object.values(s.stock)].join();
  default:return ''
 }
}
function syncPanel(){
 syncCash();
 if(activePanel==='offer'&&['done','closed'].includes(s.run.offer?.state)){
  closePanel();toast(s.run.offer.state==='done'?'Замовлення готове':'Час на прийняття замовлення минув');return
 }
 const state=panelState();
 if(state===lastPanelState)return;
 lastPanelState=state;
 if(activePanel==='stock'||activePanel==='menu')syncIngredients();
 else if(state)openPanel(activePanel)
}
function loop(now){
 const dt=Math.max(0,Math.min(2,(now-previous)/1000));previous=now;
 if(!welcome.open&&!document.hidden){
  // Гості й команда продовжують працювати, але за діалогом зберігаємо останній кадр.
  if(s.run){
   if(!panel.open)readDrive();
   for(let t=0;t<dt&&s.run;t+=.05)tick(Math.min(.05,dt-t));
   if(now-lastFrame>130||!s.run){
    lastFrame=now;
    if(!panel.open)notifyScene();
    else if(s.run)syncPanel()
   }
   if(now-lastSave>1300){save();lastSave=now}
  }
  if(!panel.open){
   if(worldPending)drawWorld();
   else if(menuDisplayDirty)refreshMenuDisplay();
   animateWorld(now)
  }
 }
 requestAnimationFrame(loop)
}

if(s.name){worldPending=true;notifyScene()}else showWelcome();
requestAnimationFrame(loop);
document.fonts.ready.then(()=>{
 if(welcome.open)previewName();
 if(s.name&&hall&&!worldPending){baseKey=null;worldPending=true}
});
