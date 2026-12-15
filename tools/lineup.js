// Render the shipped character assets side-by-side for model review.
import {browser} from './check.js';
import {server} from '../serve.js';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const page=await browser.newPage({viewport:{width:1376,height:704}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
try {
 // The menu uses a 20 degree angle. Render true front views just for inspection.
 const dir='tools/.scratch/lineup';
 mkdirSync(dir,{recursive:true});
 const exe=dir+'/render';
 execFileSync('g++',['-O3','-fopenmp','-ffast-math','tools/toys.cpp','-lpng','-o',exe]);
 const fronts=Array.from({length:4},(_,i)=>{
  const path=dir+'/front'+i+'.png';
  execFileSync(exe,[String(i),'0','572','16',path]);
  return 'data:image/png;base64,'+readFileSync(path).toString('base64');
 });
 await page.goto('http://127.0.0.1:'+(process.env.PORT||4173));
 await page.waitForSelector('#start');
 const views=await page.evaluate(async fronts=>{
  const {names,colors}=await import('./race.js');
  const {art}=await import('./paint.js');
  const sheet=document.createElement('main');
  sheet.style='position:fixed;inset:0;background:#ffe8ba;display:grid;grid-template-columns:84px repeat(4,1fr);gap:12px;padding:16px';
  const side=document.createElement('aside');
  side.style='display:grid;grid-template-rows:56px 1fr 1fr;place-items:center;font:24px Pop';
  side.innerHTML='<span></span><span>正面</span><span>背面</span>';
  sheet.append(side);
  const views=[];
  for(let i=0;i<4;i++){
   const column=document.createElement('div');
   column.style='border-radius:28px;background:#fff9e9;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px';
   const name=document.createElement('header');
   name.style='border-radius:24px;padding:5px 28px;font:25px Pop;color:#562c23;background:'+colors[i]+'45';
   name.textContent=names[i];
   column.append(name);
   for(const id of ['face','back','lean','turn']){
    const img=art[id+i];
    if(!img.complete||img.naturalWidth<350)throw Error(id+i);
    views.push(id+i);
    if(id==='face'||id==='back'){
     const show=img.cloneNode();show.width=show.height=286;
     if(id==='face')show.src=fronts[i];
     await show.decode();
     column.append(show);
    }
   }
   sheet.append(column);
  }
  document.body.append(sheet);
  await document.fonts.ready;
  return views;
 },fronts);
 assert.equal(views.length,16);
 mkdirSync('screenshots',{recursive:true});
 await page.screenshot({path:'screenshots/characters.png'});
 assert.deepEqual(errors,[]);console.log('Rendered 4 front/back pairs. All 16 asset loads passed.');
}finally{await browser.close();server.close()}
