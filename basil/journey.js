const safeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const artFor=k=>toolData[k]?toolIcon(k):glyph(k);
const levelAction=step=>{
 const k=step.target;
 if(['tables','plants','build'].includes(k))return btn(k==='tables'?'Вибрати столик':k==='plants'?'Обрати рослини':'До дизайну','visit:'+k,!!s.run);
 return link(titles[k],k)
};
function statusStrip(){
 const {now,next,label,pct}=progress();
 return `<section class="rankStrip"><div class="rankNo">${now.n}</div><div><small>Рівень ${now.n} з 20 · ${label}</small><h3>${now.title}</h3><em><i style="width:${pct}%"></i></em><p>${next?'Далі · '+next.title+' · ще '+Math.max(0,next.xp-s.xp)+' XP':'Усі етапи відкрито'}</p></div></section>`
}
function routePage(){
 const {now}=progress();
 const links=[['Техніка й зал','equipment'],['Книга гостей','guests'],['Акції','promo'],['Заклади','branch']];
 return statusStrip()+`<div class="shortcuts">${links.filter(([,k])=>toolOpen(k)&&(k!=='branch'||s.other||level()===20)).map(([text,k])=>link(text,k)).join('')}${link('Завдання','goals')}</div>`+
 '<div class="pathList">'+journey.map(step=>{
  const current=step===now,known=step.n<=now.n;
  return `<details class="${current?'present':known?'known':'future'}" ${current?'open':''} id="stop${step.n}"><summary><span class="stopNo">${known&&!current?icon('check'):step.n}</span><span class="postArt">${artFor(step.art)}</span><div><small>${current?'Твій рівень':known?'Відкрито':'Рівень '+step.n+' · '+step.xp+' XP'}</small><b>${step.title}</b></div>${icon('more')}</summary><div class="clue"><p>${step.copy}</p>${known?levelAction(step):''}</div></details>`
 }).join('')+'</div>'
}
function celebrate(d){
 if(s.run||!d.earnedRank||d.earnedRank<=d.rank)return '';
 return journey.slice(d.rank,d.earnedRank).map(step=>`<section class="celebrate">
  <div class="prize">${artFor(step.art)}</div><div><small>Новий рівень · ${step.n}</small>
  <h3>${step.title}</h3><p>${step.copy}</p>${levelAction(step)}</div>
  ${Array.from({length:16},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i%5)*.08}s;--turn:${i*53}deg"></i>`).join('')}</section>`).join('')
}
function guestNotes(d){
 if(!d.reviews?.length)return '';
 const notes=d.reviews.slice().sort((a,b)=>Number(b.kind==='critic')-Number(a.kind==='critic'));
 return `<h3>Відгуки гостей</h3><div class="reviews">${notes.map(a=>`<article><div><b>${safeText(a.name)}</b><span aria-label="${a.stars} з 5">${'★'.repeat(a.stars)}${'☆'.repeat(5-a.stars)}</span></div><small>${visitors[a.kind]}</small><p>${safeText(a.text)}</p></article>`).join('')}</div>`
}
function goalsIntro(){
 const [label,max,key,reward]=s.run?.goal||dailyGoal(),value=s.run?.[key]||0;
 const tasks=stories.filter(([at])=>at<=level()&&!s.stories?.includes(at));
 return statusStrip()+intro('Завдання дня · '+Math.min(max,value)+' / '+max,label+' · '+max+'. Нагорода за зміну — '+reward+' монет.')+
 '<h3>Історія бістро</h3><p>Виконай завдання до кінця зміни. Бонуси нараховуються у звіті.</p>'+
 (tasks.length?tasks.map(([n,name,,xp])=>row(artFor(journey[n-1].art),name,'+'+xp+' XP',levelAction(journey[n-1]))).join(''):'<p class="note">На цьому рівні все готово!</p>')+
 '<h3>Досягнення</h3><p>Кожен гість дає 5 XP. За 100 гостей отримаєш золоту гілочку на вивісці.</p>'
}
function taskBadge(){
 const prize=missions.findIndex(([,get,n],i)=>!s.goals.includes(i)&&get()>=n);
 const task=stories.find(([n])=>n<=level()&&!s.stories?.includes(n));
 const [title,max]=dailyGoal();
 const label=prize>=0?missions[prize][0]:task?task[1]:title+' · '+max;
 return `<span class="badge">${glyph(prize>=0?'gift':'target')}</span><span><small>${prize>=0?'Забрати нагороду':task?'Історія · +'+task[3]+' XP':'Завдання дня'}</small><b>${label}</b></span>`
}

function guestBook(){
 return intro('Наші постійні гості','Щодня на відкриття приходить хтось із трійки. Додай улюблену страву в меню заради 8 додаткових монет.')+
 regulars.map(([name])=>{
  const a=s.fans?.[name],num=a&&tableNumber(a.table);
  return row(glyph('owner'),name,a?'Візитів · '+a.visits+'<br>'+recipes[a.dish].name+(num?' · столик №'+num:''):'Завітає найближчими днями',a?link('Меню','menu'):'')
 }).join('')+(s.last?guestNotes(s.last):'')
}
function promoPage(){
 return intro('Афіша бістро','Можна провести одну акцію за зміну. Вартість враховується у звіті окремо від закупівель.')+
 Object.entries(campaigns).map(([k,[name,cost,desc]])=>row(glyph('tag'),name,desc,btn(s.campaign===k?'Заплановано':money(cost),'promo:'+k,!!s.run||!!s.campaign||s.cash<cost))).join('')
}
const branchFee=4500;
function branchPage(){
 if(s.other)return intro('Два заклади','Поточне бістро · '+safeText(s.name)+'. Обидва заклади зберігаються разом. Перемикайся між змінами.')+
 row(toolIcon('grow'),safeText(s.other.name),'День '+s.other.day+' · '+s.other.cash+' мон.',btn('Перейти','switch',!!s.run));
 return intro('Ще одна адреса','Відкриття коштує '+branchFee+' монет. Новий заклад починає з першого рівня. Перемикатися можна в налаштуваннях.')+
 `<form id="branchForm"><input aria-label="Назва другого закладу" placeholder="Назва бістро" required maxlength="19"><button class="btn" ${s.run||level()<20||s.cash<branchFee?'disabled':''}>Відкрити ${money(branchFee)}</button></form>`
}
function createBranch(e){
 e.preventDefault();
 const name=e.target.querySelector('input').value.trim();
 if(!name||name===s.name)return toast('Вибери іншу назву');
 if(s.run||s.other||level()<20||!pay(branchFee))return;
 s.other=fresh(name);s.other.avatar=structuredClone(s.avatar||{});
 switchBranch()
}
function switchBranch(){
 if(s.run||!s.other)return;
 const other=s.other;
 delete s.other;other.other=s;s=other;
 closePanel();menuFilter='all';collection=0;fitting=-1;inspected=null;
 fitCam(true);drawWorld();notifyScene();save();tone('open')
}
function skillWindow(r){
 return ({coffee:[.34,.7],oven:[.68,.94],grill:[.46,.77],stove:[.37,.73],cold:[.35,.78],board:[.22,.78]})[r.gear]
}
function showSkill(){
 const w=getOwner(s.run),p=w&&s.run.parties.find(a=>a.id===w.job),box=$('skill');
 box.hidden=!manual(s.run)||w.action!=='cook'||w.path.length||!p||p.boosted;
 if(box.hidden)return;
 const r=recipes[p.dish],[a,b]=skillWindow(r);
 write('skill',`<button data-act="boost"><strong>${boostName(r)}</strong> у зеленій зоні · +3 мон.<em style="--a:${100*a}%;--b:${100*b}%"><i></i></em></button>`);
 box.querySelector('i').style.left=Math.min(100,p.progress*100)+'%'
}
