// Імена, шерсть, тінь, плями, тип малюнка й вираз мордочки.
const kittens=[
 ['Ванілька','#fff1cb','#e4a570','#f7bd80','stripes','open'],
 ['М’ята','#87f0d5','#38b8b2','#35bbab','mask','happy'],
 ['Зефірка','#ffaecb','#da669e','#e76699','patch','open'],
 ['Лаванда','#c3a8ff','#8c70db','#9670e1','stripes','wink'],
 ['Рижик','#ffbd60','#ea753c','#e5833e','stripes','open'],
 ['Хмарка','#88d8ff','#498ce2','#58a3ea','mask','happy'],
 ['Полуничка','#ff8f85','#d45264','#da4855','patch','wink'],
 ['Фісташка','#c6ef7b','#80b63c','#82bb44','stripes','open'],
 ['Плюшка','#ffce97','#c67960','#c37551','mask','happy'],
 ['Іриска','#f3b1ff','#ab5ad1','#c965cb','patch','open'],
 ['Сонце','#ffe76f','#f19424','#ffad27','stripes','happy'],
 ['Комета','#aef8fd','#4299ce','#697af7','patch','wink']
];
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
function eyes(kind){
 return [-1,1].map(q=>'<g transform="translate('+(50+q*18)+' 32)">'+(kind==='happy'||(kind==='wink'&&q===1)?
 '<path d="M-4 1Q0-6 4 1" stroke="#422537" stroke-width="3.2" fill="none" stroke-linecap="round"/>':
 '<ellipse rx="4" ry="5.3" fill="#392438"/><circle cx="-1.1" cy="-2.5" r="1.45" fill="white"/>')+'</g>').join('')
}
function cat(value,hero=false){
 const [name,fur,shade,spot,pattern,mood]=kittens[Math.min(kittens.length-1,Math.log2(value)-1)];
 const shape=hero?'M7 53Q5 43 9 35L9 9Q10-1 18 3L35 13Q50 9 65 13L82 3Q90-1 91 9L91 35Q102 60 80 69H20Q10 67 7 53Z':
 'M3 36Q3 29 6 22L6 8Q6-1 14 2L30 9Q50 5 70 9L86 2Q94-1 94 8L94 22Q97 29 97 36V77Q97 93 80 93H20Q3 93 3 77Z';
 const face=hero?'translate(0 4)':'translate(0 -1)';
 const ear=hero?'M15 11L28 17L15 26Z':'M11 8L23 13L11 20Z';
 const paws=hero?[-1,1].map(d=>'<g transform="translate('+(50+d*28)+' 66)"><rect x="-11" y="-7" width="22" height="16" rx="8" fill="'+shade+'" stroke="#392440" stroke-width="2"/><rect x="-10" y="-9" width="20" height="16" rx="8" fill="#fff3db"/><path d="M-3 6V3M3 6V3" stroke="#e9baa1" stroke-linecap="round" stroke-width="1.5"/></g>').join(''):'';
 return '<svg aria-hidden="true" viewBox="'+(hero?'-1 -2 102 80':'0 0 100 100')+'" class="kitten">'+
 '<path d="'+shape+'" fill="'+shade+'" transform="translate(0 4)" stroke="'+(hero?'#372245':shade)+'" stroke-width="'+(hero?3:1.5)+'"/>'+
 '<path d="'+shape+'" fill="'+fur+'" stroke="'+(hero?'#49283c':'#fff')+'" stroke-opacity="'+(hero?1:.62)+'" stroke-width="'+(hero?1.8:1.2)+'"/>'+
 (hero?'<path d="M17 56Q30 48 36 40Q50 24 64 40Q70 48 83 56L76 65H24Z" fill="#fff4de"/>':'')+
 '<g fill="'+spot+'">'+(pattern==='stripes'?'<path d="M37 10q6-2 8-1l-2 8q-3 5-4-1zm9-2h8l-2 11q-2 5-4 0zm9 1 8 1-2 6q-1 6-4 1Z" transform="translate(0 '+(hero?4:0)+')"/>':
 pattern==='mask'?'<path d="M21 16Q50 3 79 16Q86 37 70 39C57 39 56 27 50 27S41 39 30 39Q14 37 21 16Z"/>':
 '<path d="M57 12Q63 5 84 15Q92 38 73 41Q50 41 57 12Z"/>')+'</g>'+
 [-1,1].map(d=>'<g transform="translate('+(d<0?100:0)+' 0) scale('+d+' 1)"><path d="'+ear+'" fill="#f88886" stroke="#f88886" stroke-linejoin="round" stroke-width="2"/><path d="M9 32l9 2m-8 6 8-1" stroke="'+spot+'" stroke-linecap="round" stroke-width="2.8" opacity=".72"/></g>').join('')+
 '<g transform="'+face+'"><g class="eyes">'+eyes(mood)+'</g><g fill="#ff7486" opacity=".57"><ellipse cx="24" cy="39" rx="5" ry="2.8"/><ellipse cx="76" cy="39" rx="5" ry="2.8"/></g>'+
 (hero?'<path fill="#703243" d="M44 41q6 0 6-3 0 3 6 3-1 10-6 10t-6-10"/><ellipse cx="50" cy="47" rx="4" ry="2.6" fill="#ff8992"/>':'')+
 '<path d="M47 34q3-2 6 0l-3 3z" fill="#613542"/><path d="M43 39q3 5 7-2 4 7 7 2" fill="none" stroke="#472435" stroke-width="2.1" stroke-linecap="round"/></g>'+paws+'</svg>'
}
function tileMarkup(v){
 const size=[48,44,39,31,26,21,18,16,14][Math.min(String(v).length,9)-1];
 return cat(v)+'<b style="font-size:'+size+'cqi">'+v+'</b>'
}
