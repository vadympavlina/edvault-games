// Мініатюри страв та піктограми інтерфейсу.
const glyphs={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 owner:'M3 21v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M8 14l4 4 4-4',
 cook:'M6 13a4.5 4.5 0 0 1 1-9 6 6 0 0 1 10 0 4.5 4.5 0 1 1 1 9v8H6zm0 4h12m-8-4v-3m4 3v-3',
 wait:'M2 17h20M4 17a8 8 0 0 1 16 0M12 9V5m-2 0h4M5 20h14',
 clean:'M17 2l-5 10m-5 0 5 1 3 3-3 6-10-4 5-6Zm0 8 2-3M20 6v6m-3-3h6',
 target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4',
 gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8Q2 7 6 3q4-3 6 5Zm0 0q10-1 6-5-4-3-6 5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0m-9-5v5l4 2',
 board:'M3 8h18v13H3zM10 8V5a2 2 0 0 1 4 0v3M7 12v5m4-5v5m4-5v5',
 stove:'M3 4h18v17H3zM3 10h18M7 7h1m4 0h1m4 0h1M7 14h10',
 oven:'M2 20h20v-6a10 10 0 0 0-20 0zm5 0v-5a5 5 0 0 1 10 0v5',
 grill:'M3 11h18a9 8 0 0 1-18 0m5 7-2 4m10-4 2 4M7 3q-2 2 0 4m5-4q-2 2 0 4m5-4q-2 2 0 4',
 cold:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m0 16-3-3-3 3',
 coffee:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zm14 1h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2',
 tag:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',
 sound:'M3 9h4l6-5v16l-6-5H3ZM17 8q4 4 0 8m3-11q6 7 0 14',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-7h10v7',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 leaf:'M5 19Q1 4 21 4q-1 19-16 15Zm-2 2 12-11',
 check:'M4 12l5 5L20 6'
};
function glyph(k){
 return '<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><path d="'+(glyphs[k]||glyphs.leaf)+'"/></svg>'
}
function foodIcon(id){
 const coffee=[3,4,13,14,15].includes(id),sweet=[7,8,17,19,20,21].includes(id),pizza=[5,16].includes(id),fish=[9,10,22,24].includes(id);
 let content='<circle cx="20" cy="21" r="17" fill="#fffdf3" stroke="#d9b58a" stroke-width="1.5"/>';
 const path=(d,color,stroke='',width=1)=>'<path fill="'+color+'" d="'+d+'" stroke="'+(stroke||'none')+'" stroke-width="'+width+'" stroke-linecap="round"/>';
 const disc=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 if(id===starterDish.id){
  for(let i=0;i<9;i++)content+=disc(20+Math.sin(i*2.4)*8,21+Math.cos(i*2.4)*8,5.3,i%2?'#63a93d':'#98c745');
  for(const [x,y] of [[14,17],[25,15],[22,26],[12,26],[30,23]])content+=disc(x,y,4.2,'#da4529')+disc(x-1,y-1,2.5,'#ff7650')+disc(x-1.4,y-1.6,1,'#ffd898')
 }else if([0,6,10,18].includes(id)){
  content+='<g transform="rotate(-32 20 20)"><rect x="6" y="14" width="28" height="16" rx="6" fill="#ae5c28"/><rect x="6" y="11" width="28" height="15" rx="6" fill="#f1b457"/>';
  if(id===0)for(let i=0;i<7;i++)content+=disc(11+i*3,16+i%2*5,3,['#ca3a21','#5c8837','#e04431'][i%3]);
  if(id===6)for(let i=0;i<5;i++)content+=disc(11+i*4,17+(i%2)*3,1.9,'#786036');
  if(id===10)content+=path('M7 21h26v4H7z','#68a143')+path('M8 21h24','none','#ec765a',3);
  if(id===18)content+=path('M14 14v7m6-7v7m6-7v7','none','#b46c34',2);
  content+='</g>'
 }else if(id===1){
  for(let i=0;i<5;i++)content+=path('M'+(10+i*3)+' 14q-6 4 0 10t6-5q5-7 0-8','none',i%2?'#dc6030':'#eba72f',2.6);
  content+=disc(23,14,3,'#529047')+disc(14,25,3,'#d54f27')
 }else if(id===11){
  content+=disc(20,21,13,'#d24c2c')+path('M16 13q16 0 11 11t-13 1q-4-8 5-8t3 5','none','#ffe4a9',2)+disc(14,12,3,'#5d903f')
 }else if(id===12){
  for(let i=0;i<4;i++)content+='<rect x="'+(10+i%2*11)+'" y="'+(11+Math.floor(i/2)*11)+'" width="10" height="10" rx="3" fill="#f6c865" stroke="#d98a31"/>'+disc(15+i%2*11,16+Math.floor(i/2)*11,2,'#bc6341')
 }else if(id===22){
  content+=path('M7 25h26q0 7-6 7H13q-6 0-6-7M7 16c0-12 26-12 26 0z','#e09a39');
  for(const [i,c] of ['#598237','#e75a36','#77452d'].entries())content+=path('M8 '+(18+i*3)+'h24','none',c,3)
 }else if(id===24){
  for(const x of [13,24]){
   content+=path('M'+x+' 6v28','none','#a35d2c',2);
   for(let i=0;i<4;i++)content+=disc(x,i*5+12,3.7,i%2?'#e47149':'#93ae4e')
  }
 }else if(id===8||id===17||id===21){
  content+=path('M8 15l24 5v10H8z',id===21?'#7b412e':'#d67d50')+path('M8 24h23','none','#fff5c1',2.8);
  content+=path('M8 14l16-6 9 11H8Z',id===21?'#ac6c42':'#f0adbc')+disc(19,12,4,id===21?'#733526':'#c72f51')
 }else if(coffee){
  content+='<path d="M27 11q17 2 0 12" fill="none" stroke="#b06540" stroke-width="3"/><path fill="#db8952" d="M8 11v10q0 10 11 10t11-10V11Z"/><ellipse cx="19" cy="12" rx="11" ry="6" fill="'+([4,15].includes(id)?'#b94e5e':'#83422b')+'" stroke="#fff0d2" stroke-width="2"/><path d="M12 11q4-4 7 0 5-4 7 0l-7 4Z" fill="#fff2d2"/>'
  if(id===13)content+=disc(19,12,7,'#61361e');
  if(id===14||id===15)for(let j=0;j<5;j++)content+=disc(11+4*j,11-Math.sin(j*.767)*4,4,id===15?'#f6b3d4':'#f9e3b9')
 }else if(sweet){
  content+='<path d="M7 20h26L26 32H14Z" fill="#50a69a"/>';
  for(const [x,y,c] of [[13,18,'#ed8a94'],[26,18,'#e6a042'],[19,12,'#b35847']])content+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(id===19?'#f4d992':id===20?'#c2446e':c)+'"/>'
 }else if(fish){
  content+='<rect x="8" y="14" width="24" height="14" rx="5" fill="#e97949" transform="rotate(-32 20 20)"/><path d="m12 17 8 9m-3-12 8 9m-3-12 7 7" stroke="#ffdbad" stroke-width="2"/>'
 }else{
  content+='<circle cx="20" cy="21" r="13" fill="'+(id===11?'#dc5539':id===2||id===23?'#6d953b':'#f5b748')+'" stroke="#c77b39"/>';
  for(let i=0;i<8;i++)content+='<circle cx="'+(20+Math.sin(i*2.4)*(i+4))+'" cy="'+(21+Math.cos(i*2.4)*(i+4))+'" r="'+(pizza?3:2.6)+'" fill="'+(id===16?['#ffe784','#fffade','#e89033']:id===23?['#db7f27','#cf3426','#85bd50']:['#c63720','#47763d','#fff1ae'])[i%3]+'"/>'
 }
 return '<svg class="foodIcon" viewBox="0 0 40 40" aria-hidden="true">'+content+'</svg>'
}
for(const r of recipes)r.icon=foodIcon(r.id);
for(const k in gear)gear[k][1]=glyph(k);
for(const k in team)team[k][1]=glyph(k);
occasions.forEach((o,i)=>o[2]=glyph(['sun','owner','coffee','oven','cold','gift','wait'][i]));
Object.values(ingredients).forEach((a,i)=>a[1]='<strong class="ingredient" style="--c:'+['#b29153','#cb482c','#c38916','#497335','#4b8395','#875030','#ba435b','#42769a'][i]+'">'+a[0][0]+'</strong>');
