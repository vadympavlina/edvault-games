// Запускайте після зміни малюнків у cats.js. Цифри в грі залишаються текстом.
import {readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME});
const folder=new URL('../2048/',import.meta.url);
try{
 const p=await browser.newPage({viewport:{width:1280,height:960}});
 await p.addScriptTag({content:await readFile(new URL('cats.js',folder),'utf8')});
 const encoded=await p.evaluate(async()=>{
  const canvas=document.createElement('canvas'),size=320;
  canvas.width=size*4;canvas.height=size*3;
  const ctx=canvas.getContext('2d');
  const defs=catPalette().match(/<defs>[\s\S]+<\/defs>/)[0];
  for(let i=0;i<kittens.length;i++){
   const img=new Image();
   const svg=cat(2**(i+1)).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" ').replace('class="kitten">','class="kitten">'+defs);
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
   await img.decode();
   ctx.drawImage(img,i%4*size,Math.floor(i/4)*size)
  }
  return canvas.toDataURL('image/webp',.96).split(',')[1]
 });
 await writeFile(new URL('tiles.webp',folder),Buffer.from(encoded,'base64'))
}finally{await browser.close()}
