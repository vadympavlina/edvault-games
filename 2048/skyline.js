// Панорама складається один раз. Ширина міста та розміщення місяця незалежні.
function skyline(){
 let seed=184;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const rect=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'"/>';
 function sky(){
  const stars=times(124,i=>{
   const x=Math.round(rand()*1600),y=Math.round(rand()*548),size=rand()*1.8;
   return i%9?'<circle cx="'+x+'" cy="'+y+'" r="'+size+'" fill="white" opacity="'+(.2+.7*rand())+'"/>':
   '<use href="#twinkle" transform="translate('+x+' '+y+') scale('+(.3+.8*rand())+')" fill="#fff5be"/>'
  });
  const clouds=times(14,i=>{
   const x=Math.round(rand()*1800)-130,y=270+Math.round(rand()*354);
   return '<path transform="translate('+x+' '+y+') scale('+(.45+rand())+')" d="M-165 10Q-133 8-100 1C-70-4-88-30-44-27C-12-66 32-38 36-24Q68-33 85-10Q132-6 161 8Q5 2-165 10" fill="url(#cloud)" opacity="'+(.27+.5*rand())+'"/>'
  });
  return '<svg class="skyArt" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs>'+
  '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#191540"/><stop offset=".32" stop-color="#49358b"/><stop offset=".59" stop-color="#ae60b4"/><stop offset=".8" stop-color="#ff9e88"/><stop offset="1" stop-color="#ffca94"/></linearGradient>'+
  '<linearGradient id="cloud" x2="0" y2="1"><stop stop-color="#ffc0cf" stop-opacity=".55"/><stop offset=".95" stop-color="#d79dea" stop-opacity="0"/></linearGradient>'+
  '<path id="twinkle" d="M0-9Q1-1 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9Z"/></defs>'+
  rect(0,0,1600,900,'url(#sky)')+stars+clouds+'</svg>'+
  '<svg class="moon" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="glow"><stop stop-color="#ffcd8a" stop-opacity=".46"/><stop offset="1" stop-color="#ffdfac" stop-opacity="0"/></radialGradient></defs>'+
  '<circle cx="100" cy="100" r="100" fill="url(#glow)"/><path d="M105 58A42 42 0 1 0 142 115Q100 128 94 91Q91 72 105 58Z" fill="#fff4b1"/><use href="#twinkle" x="131" y="81" fill="#fff0b5"/><use href="#twinkle" x="155" y="63" fill="#fff"/></svg>'
 }
 function far(t){
  const color=['#99599e','#614288','#3d326d'][t];
  let html='',x=-22;
  while(x<1600){
   const w=25+Math.round(rand()*56),y=300+58*t-Math.round(rand()*(115+t*26));
   html+=rect(x,y,w,520-y,color);
   if(rand()<.6)html+=rect(x+w*.25,y-10,w*.5,10,color)+rect(x+w*.41,y-27,3,29,color);
   else html+='<path d="M'+x+' '+y+'l'+w/2+' -28 '+w/2+' 28Z" fill="'+color+'"/>';
   for(let b=7;b<w-8;b+=12)for(let j=y+10;j<500;j+=17)if(rand()<.4)html+=rect(x+b,j,5,8,rand()<.5?'#ffca87':'#ef97af',1);
   x+=w-1
  }
  return '<g opacity="'+[.54,.83,1][t]+'">'+html+'</g>'
 }
 function windowArt(x,y,isCat=false){
  return '<g transform="translate('+x+' '+y+')">'+rect(-6,-6,53,79,'#191735',7)+rect(0,0,41,69,'url(#lamp)',3)+rect(18,0,4,69,'#6e3b57')+rect(0,24,41,4,'#6e3b57')+rect(-10,69,61,7,'#433467',2)+
   (isCat?'<path d="M9 69Q9 61 14 55L12 46L18 49H25L30 46L29 56Q35 60 34 69Z" fill="#28204f"/>':'')+'</g>'
 }
 function house(x,y,w,body,roof,flip){
  const rows=times(6,j=>'<path d="M'+(-7+j*6)+' '+(-6-j*11)+'h'+(w+14-j*10)+'" stroke="#181739" stroke-width="3" opacity=".48"/>');
  const side='<path d="M-14 4L20-65H'+(w-20)+'L'+(w+19)+' 4Z" fill="'+roof+'"/>';
  return '<g transform="translate('+x+' '+y+')">'+rect(0,0,w,315,body)+
   times(Math.floor((w-15)/69),j=>windowArt(21+j*70,30,j===1&&flip))+
   rect(w*.67,-106,25,65,body)+rect(w*.67-5,-112,35,11,'#523769',2)+
   side+rows+rect(-18,2,w+39,9,'#171638',3)+rect(20,-68,w-40,5,'#ce779c',2)+
   '<path d="M30-18V-64L56-84L82-64V-18Z" fill="'+body+'"/><path d="M25-61L56-88L87-61" stroke="#171633" stroke-width="9" fill="none" stroke-linejoin="round"/>'+
   rect(43,-62,26,36,'url(#lamp)',2)+rect(54,-62,3,36,body)+rect(43,-46,26,3,body)+rect(30,-24,52,6,'#181637')+'</g>'
 }
 function aerial(x,y){
  return '<path transform="translate('+x+' '+y+')" d="M0 0V-91M-39-68L39-89M-29-87V-42M-8-92V-48M14-98V-56M-34 0Q-3-12 0-55" stroke="#261d4b" stroke-width="4" fill="none" stroke-linecap="round"/>'
 }
 function wire(flip){
  return '<svg class="lights '+(flip?'mirror':'')+'" viewBox="0 0 320 182" aria-hidden="true"><defs><radialGradient id="bulb"><stop stop-color="#ffae59" stop-opacity=".88"/><stop offset="1" stop-color="#ffb164" stop-opacity="0"/></radialGradient></defs><path d="M-5 49Q124 142 315-8" stroke="#1b1536" stroke-width="4" fill="none"/>'+
   times(6,i=>{
    const t=(i+.5)/6,x=-5*(1-t)**2+248*(1-t)*t+315*t*t,y=49*(1-t)**2+284*(1-t)*t-8*t*t;
    return '<g transform="translate('+x+' '+y+') rotate('+(12-i*6)+')">'+rect(-2,-1,4,12,'#22183b')+rect(-5,8,10,8,'#22183b',2)+'<circle cy="22" r="26" fill="url(#bulb)"/><ellipse cy="22" rx="6" ry="8" fill="'+(i%3===1?'#ffb1bd':'#ffe08c')+'"/><ellipse cy="21" rx="3" ry="5" fill="#fffbe0"/></g>'
   })+'</svg>'
 }
 const panorama='<svg class="city" viewBox="0 0 1600 520" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lamp" x2="0" y2="1"><stop stop-color="#fff0a0"/><stop offset="1" stop-color="#ef8048"/></linearGradient></defs>'+
 far(0)+far(1)+far(2)+aerial(128,300)+aerial(1480,290)+
 house(-42,342,260,'#38255a','#62417d',true)+house(223,437,244,'#33265d','#4b3671')+
 house(444,493,255,'#30245d','#463168')+house(769,515,236,'#38245b','#4f3478')+
 house(1170,429,209,'#3c2b59','#5e3979',true)+house(1394,323,266,'#352750','#6b386e',true)+
 '<path d="M0 388L300 514H1220L1600 396V520H0Z" fill="#161534"/><path d="M0 389L300 514M1220 515L1600 396" fill="none" stroke="#794377" stroke-width="8"/>'+
 rect(58,370,63,79,'#221938')+rect(50,366,79,14,'#492c58',2)+rect(1515,353,52,86,'#221938')+rect(1509,349,64,11,'#492c58',2)+'</svg>';
 return sky()+panorama+wire(false)+wire(true)
}
