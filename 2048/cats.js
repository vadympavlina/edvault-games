// Ім’я, світло, колір шерсті, тінь, малюнок, вираз очей.
const kittens=[
 ['Ванілька','#fffcdf','#ffe5af','#db8749','tabby','bright'],
 ['М’ята','#beffeb','#68ebc7','#209d9e','mint','smile'],
 ['Зефірка','#ffdaed','#ff9cc3','#d84e96','bow','bright'],
 ['Лаванда','#e3d6ff','#ba9afb','#7654bc','moon','wink'],
 ['Рижик','#ffdb89','#ffad49','#d8622c','tabby','bright'],
 ['Хмарка','#bdf4ff','#7dccff','#3d82d1','cloud','smile'],
 ['Полуничка','#ffcbab','#ff897f','#ce3c5d','berry','bright'],
 ['Фісташка','#e8ffaf','#b3e96d','#62a639','flower','wink'],
 ['Плюшка','#ffe4be','#ffbc84','#b76249','roll','smile'],
 ['Іриска','#ffdcff','#ea99fb','#a144cb','gem','bright'],
 ['Сонце','#fff7a5','#ffd443','#f58a19','crown','bright'],
 ['Комета','#d2fbff','#86eafe','#4a83df','comet','wink']
];
const coatIndex=value=>Math.min(kittens.length-1,Math.log2(value)-1);
const ink='#3b2039';
const icons={
 back:'M19 12H5m6 6-6-6 6-6',
 retry:'M4 10a8 8 0 1 1 1.4 7M4 4v6h6',
 undo:'M10 5 3 11l7 6M4 11h9q8 0 8 9',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8.9 9a3.2 3.2 0 1 1 4.6 2.9Q12 12.5 12 14m0 3v.1',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 fullscreen:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 exit:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
 hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M9 9a3 3 0 0 1 3-3',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
 paw:'M6.7 13c1.8-3 3.1-4 5.3-4s3.5 1 5.3 4c5.7 6 1.4 9.6-3 8a7 7 0 0 0-4.6 0c-4.4 1.6-8.7-2-3-8M8 2a2 2 0 1 1 0 5 2 2 0 1 1 0-5M16 2a2 2 0 1 1 0 5 2 2 0 1 1 0-5M3 7a1.6 1.6 0 1 1 0 4 1.6 1.6 0 1 1 0-4M21 7a1.6 1.6 0 1 1 0 4 1.6 1.6 0 1 1 0-4',
 play:'m7 4 12 8-12 8z',
 left:'M19 12H5m6 6-6-6 6-6',right:'M5 12h14m-6-6 6 6-6 6',
 up:'M12 19V5m-6 6 6-6 6 6',arrowDown:'M12 5v14m-6-6 6 6 6-6'
};
const icon=k=>'<svg viewBox="0 0 24 24" class="ic '+k+'" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
function medal(kind){
 return '<svg viewBox="0 0 40 40" class="medal" aria-hidden="true">'+(kind==='best'?
 '<path d="M11 9H3q0 15 12 14m14-14h8q0 15-12 14" stroke="#ffbc3f" stroke-width="4" fill="none"/><path fill="#ec8b26" d="M17 21h6v10q8 0 8 6H9q0-6 8-6z"/><path fill="#ffcf45" d="M8 6h24q1 21-12 21T8 6"/><rect x="6" y="4" width="28" height="5" rx="2" fill="#fff0a9"/><path fill="#ed922a" d="m20 10 2 4 4 1-3 3 .5 4-3.5-2-3.5 2 .5-4-3-3 4-1z"/>':
 '<path fill="#e68028" d="M17 6q3-5 6 0l4 8 9 1q5 1 1 6l-6 6 1 9q0 4-4 2l-8-4-8 4q-5 2-4-3l1-8-6-6q-4-5 1-6l9-1z"/><path transform="translate(0 -3)" fill="#ffda57" d="M17 6q3-5 6 0l4 8 9 1q5 1 1 6l-6 6 1 9q0 4-4 2l-8-4-8 4q-5 2-4-3l1-8-6-6q-4-5 1-6l9-1z"/><path stroke="#fff6aa" stroke-width="3" stroke-linecap="round" d="m16 13 4-8"/>')+'</svg>'
}

// Усі плитки посилаються на один набір градієнтів і дрібних деталей.
function catPalette(){
 const gradients=kittens.map(([,light,fur,shadow],i)=>`
  <linearGradient id="fur-${i}" x2="0" y2="1">
   <stop stop-color="${light}"/><stop offset=".58" stop-color="${fur}"/><stop offset=".87" stop-color="${fur}"/><stop offset="1" stop-color="${shadow}"/>
  </linearGradient>`).join('');
 return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
  ${gradients}
  <radialGradient id="cat-lustre" cx=".47" cy=".36" r=".69">
   <stop offset=".67" stop-color="#fff" stop-opacity="0"/><stop offset=".92" stop-color="#753047" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/>
  </radialGradient>
  <linearGradient id="cat-ear" x2="0" y2="1"><stop stop-color="#e86978"/><stop offset=".8" stop-color="#ffb7a9"/></linearGradient>
  <linearGradient id="cat-paw" x2="0" y2="1"><stop stop-color="#fffef3"/><stop offset="1" stop-color="#ffdebb"/></linearGradient>
  <linearGradient id="cat-eye" x2="0" y2="1"><stop stop-color="#1e142c"/><stop offset=".61" stop-color="#38223f"/><stop offset="1" stop-color="#974965"/></linearGradient>
  <linearGradient id="cat-gold" x2=".15" y2="1"><stop stop-color="#fff9bb"/><stop offset=".6" stop-color="#ffd842"/><stop offset="1" stop-color="#ff962d"/></linearGradient>
  <radialGradient id="cat-cheek"><stop stop-color="#ff647d" stop-opacity=".83"/><stop offset="1" stop-color="#ff7f80" stop-opacity="0"/></radialGradient>
  <g id="cat-pupil">
   <ellipse cy="1.3" rx="6.25" ry="7.1" fill="#fff" opacity=".8"/>
   <ellipse rx="6.45" ry="7.25" fill="url(#cat-eye)"/>
   <path d="M-4 3Q0 7 4 3Q1 8-4 3" fill="#fba385"/>
   <circle cx="-2" cy="-2.8" r="2.5" fill="white"/><circle cx="2.5" cy="1.4" r="1.25" fill="white"/>
  </g>
  <path id="cat-squint" d="M-5.5 1.5Q0-7 5.5 1.5" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>
  <path id="cat-star" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>
  <g id="cat-mitten">
   <path d="M-10 0Q-9-9 0-9T10 0Q10 8 0 8T-10 0" fill="#8d4954" opacity=".42"/>
   <path d="M-10-2Q-9-10 0-10T10-2Q10 6 0 6T-10-2" fill="url(#cat-paw)" stroke="#fff8e7" stroke-width="1.3"/>
   <path d="M-3.6 5Q-4 4-3 1M3.6 5Q4 4 3 1" fill="none" stroke="#e5a78e" stroke-width="1.35" stroke-linecap="round"/>
  </g>
 </defs></svg>`
}
function markings(type,shade){
 const tabby='<path d="M35 11Q39 9 42 10L42 16Q41 22 38 17ZM45 9H55L52 18Q50 23 48 18ZM58 10Q61 9 65 11L62 17Q59 22 58 16Z"/>';
 const cap='<path d="M20 17Q50 1 80 17Q89 38 71 41C57 42 56 28 50 28S43 42 29 41Q11 38 20 17Z"/>';
 const patch='<path d="M55 12Q64 7 82 16Q91 35 75 41C55 46 50 23 55 12Z"/>';
 const pattern={
  tabby, mint:cap, bow:patch, moon:'<path d="M15 19Q22 11 51 10C46 26 35 42 23 38Q11 36 15 19"/>',
  cloud:'<path d="M15 21Q21 8 39 13Q52 4 61 14Q75 10 82 22Q76 31 60 23Q49 33 40 23Q21 32 15 21Z" fill="#fff"/>',
  berry:'<path d="M17 18Q35 4 49 14Q50 36 33 41T17 18Z"/>',
  flower:tabby,roll:cap,gem:patch,crown:tabby,comet:cap
 };
 return `<g fill="${shade}" opacity="${type==='tabby'?.78:.54}">${pattern[type]}</g>`
}
function decoration(type){
 const star='<use href="#cat-star" fill="url(#cat-gold)" stroke="#fff5bc" stroke-width="1"/>';
 const cluster=(n,color)=>Array.from({length:n},(_,i)=>`<ellipse cy="-5.4" rx="3.7" ry="5.6" transform="rotate(${360*i/n})" fill="${color}"/>`).join('');
 switch(type){
 case 'mint':return `<g transform="translate(52 16) rotate(-12)">
  <path d="M-2 0Q-16-2-14-13Q-2-15 0-4Q4-15 13-11Q13 0 2 1Z" fill="#29ad79" stroke="#096963" stroke-width="1.4"/>
  <path d="M-11-10Q-2-10-1-1M2-1Q3-9 11-9" stroke="#9fff9c" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
 case 'bow':return `<g transform="translate(71 14) rotate(19)" stroke="#bb3260" stroke-width="1.5">
  <path d="M0-2Q-14-16-13-1Q-14 13 0 3Q14 13 13-1Q13-16 0-2Z" fill="#ff558b"/>
  <path d="M-10-4Q-10-8-6-5M6-5Q10-8 10-4" stroke="#ffcfdb" stroke-linecap="round" fill="none" stroke-width="2.6"/>
  <circle r="4.2" fill="#ffb2cb"/></g>`;
 case 'moon':return `<g transform="translate(50 13) rotate(-25)"><path d="M0-10A10 10 0 1 0 10 4Q-2 6 0-10" fill="url(#cat-gold)" stroke="#fffbcc" stroke-width="1.2"/><g transform="translate(8 -5) scale(.63)">${star}</g></g>`;
 case 'cloud':return `<g transform="translate(49 13)" fill="#fffdf4"><circle cx="-8" r="5"/><circle cy="-3" r="7.5"/><circle cx="8" r="5"/></g>`;
 case 'berry':return `<g transform="translate(30 14) rotate(-20)">
  <path d="M-9-1Q-9-10 0-7Q10-10 9 0Q8 6 0 11Q-9 6-9-1Z" fill="#fa3b59" stroke="#af2553" stroke-width="1.6"/>
  <path d="M-9-7L-3-8L-4-13L1-9L8-11L6-5L1-6L-2-3L-4-6Z" fill="#4baf68" stroke="#317c51" stroke-linejoin="round"/>
  <path d="M-4-1v1M4-1v1M0 4v1" stroke="#fff9a7" stroke-linecap="round" stroke-width="2"/></g>`;
 case 'flower':return `<g transform="translate(71 15) rotate(17)">${cluster(6,'#fffdf2')}<circle r="5" fill="#ffac25"/><circle cy="-1" r="3" fill="#ffdf55"/></g>`;
 case 'roll':return '<path d="M41 11c-2 11 20 15 20 0s-19-11-15-3q5 6 8 1" fill="none" stroke="#a15339" stroke-width="4.5" stroke-linecap="round"/>';
 case 'gem':return `<g transform="translate(50 13)"><path d="M-12-2-6-8H6L12-2 0 10Z" fill="#8afff9" stroke="#7e4eb5" stroke-width="2"/><path d="M-10-2 0 9 10-2Z" fill="#5299ef"/><path d="M-4-2 0-8 4-2 0 8Z" fill="white"/></g>`;
 case 'crown':return `<g transform="translate(50 11)" stroke="#d76827" stroke-linejoin="round" stroke-width="1.6">
  <path d="M-14 7-17-7-7-1 0-10 7-1 17-7 14 7Q0 11-14 7" fill="url(#cat-gold)"/>
  <path d="M-11 4H11" stroke="#fff5ac"/><path d="M0-4 4 0 0 5-4 0Z" fill="#ff4c70"/></g>`;
 case 'comet':return `<g transform="translate(50 13) scale(1.45)">${star}</g>`;
 default:return ''
 }
}

function catFace(mood,hero){
 const eyes=[-1,1].map(side=>{
  const closed=mood==='smile'||(mood==='wink'&&side>0);
  return `<use href="#${closed?'cat-squint':'cat-pupil'}" x="${50+side*18.5}" y="30"/>`
 }).join('');
 const cheeks=[-1,1].map(side=>`<g transform="translate(${50+side*26} 38)">
  <ellipse rx="9" ry="5.6" fill="url(#cat-cheek)"/>
  <path d="M-2-1l-1 2M1-1 0 1" stroke="#fffdda" opacity=".74" stroke-linecap="round" stroke-width="1.2"/></g>`).join('');
 const happy=hero||mood==='smile';
 return `<g class="face" transform="${hero?'translate(-4 3) scale(1.08 1.19)':''}">
   ${cheeks}
   <g class="eyes">${eyes}</g>
   <path d="M41 37Q42 32 50 32T59 37Q58 44 50 42Q41 44 41 37Z" fill="#fff9e7" opacity=".92"/>
   ${happy?'<path d="M44 38Q50 33 56 38Q56 46 50 46T44 38" fill="#6d2742"/><ellipse cx="50" cy="43" rx="3.9" ry="2.1" fill="#ff8b97"/>':''}
   <path d="M42 37Q45 42 50 36Q55 42 58 37" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
   <path d="M46 33Q50 30.5 54 33Q54 35 50 37Q46 35 46 33" fill="#76374c"/>
   <ellipse cx="49.5" cy="33.2" rx="2.2" ry="1" fill="#ff9d9b"/>
  </g>`
}
function cat(value,hero=false){
 const id=coatIndex(value),[,light,fur,shadow,type,mood]=kittens[id],coat='url(#fur-'+id+')';
 const head=hero?'M5 45C5 24 25 12 50 12S95 24 95 45Q97 71 50 71T5 45Z':
  'M3.5 38Q3.5 8 50 8T96.5 38V73Q96.5 93 77 93H23Q3.5 93 3.5 73Z';
 const sides=[false,true].map(mirror=>{
  const flip=mirror?'translate(100 0) scale(-1 1)':'';
  const ear='M6 30Q4 16 7 5Q8 0 13 2Q25 6 32 14';
  return `<g transform="${flip}"><g class="ear">
   <path d="${ear}" fill="${coat}" stroke="${hero?'#4b2648':light}" stroke-width="${hero?2:1.6}"/>
   <path d="M10 24Q9 13 12 8Q17 9 24 15Q16 18 10 24" fill="url(#cat-ear)" stroke="${shadow}" stroke-width=".8"/>
   <path d="M11 21l-2-6 5 3-1-4 6 3" fill="#fff3df" opacity=".85"/>
   <path d="M8 13Q8 1 14 4L20 7" fill="none" stroke="#fff" stroke-opacity=".66" stroke-linecap="round" stroke-width="2"/>
  </g></g>`
 }).join('');
 const whiskers=[false,true].map(mirror=>`<g transform="${mirror?'translate(100 0) scale(-1 1)':''}">
  <path d="M6 28l10 3-11 2M5 36l9 1-9 4" fill="${shadow}" opacity=".66"/>
  <path d="M17 37 2 35M16 41 4 44" stroke="${hero?'#5b3247':'#743947'}" stroke-opacity=".7" stroke-width="${hero?1.9:1.4}" stroke-linecap="round"/>
 </g>`).join('');
 const paws=[-1,1].map(q=>`<g transform="translate(${50+q*(hero?27:37)} ${hero?66:82}) rotate(${q*9}) scale(${hero?1.08:.64})"><use class="mitten" href="#cat-mitten"/></g>`).join('');
 const tail=hero?`<g class="tail" fill="none" stroke-linecap="round">
  <path d="M82 58C112 62 128 31 109 29" stroke="#391c42" stroke-width="16"/>
  <path d="M82 58C112 62 128 31 109 29" stroke="${fur}" stroke-width="12"/>
  <path d="M98 56l-3-8m15 1-6-6" stroke="${shadow}" stroke-width="4.4"/>
  <path d="M116 34Q115 29 109 29" stroke="#fff5df" stroke-width="11"/>
 </g>`:'';
 return `<svg aria-hidden="true" viewBox="${hero?'-2 -3 104 81':'0 0 100 100'}" class="kitten">
  ${tail}
  <g class="cat-body">
   <path d="${head}" transform="translate(0 ${hero?1:4.3})" fill="${shadow}" stroke="${hero?'#391c42':shadow}" stroke-width="${hero?3:1.5}"/>
   <path d="${head}" fill="${coat}" stroke="${hero?'#391c42':light}" stroke-width="${hero?2:1.6}"/>
   <path d="${head}" fill="url(#cat-lustre)"/>
   ${sides}
   <g transform="${hero?'translate(0 4)':''}">${markings(type,shadow)}</g>
   <path d="M18 22Q21 18 28 16" fill="none" stroke="white" stroke-opacity=".62" stroke-linecap="round" stroke-width="3"/>
   <circle cx="14" cy="26" r="1.45" fill="white" opacity=".72"/>
   ${hero?'<path d="M15 56C37 58 36 36 50 36S63 58 85 56Q80 70 50 70T15 56" fill="url(#cat-paw)"/>':
    '<path d="M7 59Q9 87 19 87Q50 93 81 87Q91 87 93 59V74Q93 91 76 91H24Q7 91 7 74Z" fill="#fff" opacity=".28"/>'}
   <g transform="${hero?'translate(0 8)':''}">${whiskers}</g>
   ${catFace(mood,hero)}
   <g transform="${hero?'translate(0 3)':''}">${decoration(type)}</g>
  </g>
  ${hero||value<100?paws:''}
 </svg>`
}
function tilePosition(v){
 const i=coatIndex(v);
 return ((i%4)*100/3)+'% '+(Math.floor(i/4)*50)+'%'
}
function tileArt(v,useSheet){
 return useSheet?'<span aria-hidden="true" class="kitten sprite" style="background-position:'+tilePosition(v)+'"></span>':cat(v)
}
const tileSize=v=>[45,41,38,30,25,21,18,16,14][Math.min(String(v).length,9)-1]+'cqi';
function tileMarkup(v,useSheet=false){
 return `<div class="cub">${tileArt(v,useSheet)}<b style="font-size:${tileSize(v)}">${v}</b></div>`
}
