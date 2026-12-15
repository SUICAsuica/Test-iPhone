// Review the same projected drivers that are baked into each kart.
// Only the optional comparison page reads the local sheet.
import {browser} from './check.js';
import {mkdirSync,readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const page=await browser.newPage({viewport:{width:1260,height:1440}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sheet='reference/characters_setting_sheet.jpg';
const measurements='setting-measurements.json';
mkdirSync('screenshots',{recursive:true});
try{
 await page.addScriptTag({path:'tools/drivers.js'});
 await page.evaluate(()=>{
  document.body.style='margin:0';
  const canvas=document.createElement('canvas');
  document.body.append(canvas);
  canvas.width=1260;canvas.height=1440;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff8e7';c.fillRect(0,0,1260,1440);
  c.fillStyle='#462113';c.textAlign='center';
  c.font='900 32px "Noto Sans CJK JP",sans-serif';
  const xs=[430,746,1062];
  ['FRONT','SIDE','BACK'].forEach((label,j)=>c.fillText(label,xs[j],70));
  const rows=[[1,'リラックマ',106,436],[0,'キイロイトリ',558,250],[3,'チャイロイコグマ',824,290],[2,'コリラックマ',1130,290]];
  for(const [i,label,y,h] of rows){
   c.fillStyle='#fff';c.beginPath();c.roundRect(20,y,1220,h,30);c.fill();
   c.font='900 28px "Noto Sans CJK JP",sans-serif';c.fillStyle='#462113';
   c.fillText(label,158,y+h/2+10);
   for(let j=0;j<3;j++){
    const size=[[211,211,208],[398,400,397],[257,263,257],[260,267,257]][i][j];
    drawDriver(c,i,90*j,xs[j],y+(h+size)/2,size);
   }
  }
 });
 const shot=path=>page.locator('canvas').screenshot({path:'screenshots/'+path+'.png'});
 await shot('characters');
 if(existsSync(sheet)&&existsSync(measurements)){
  await page.evaluate(async({jpg,data})=>{
   const canvas=document.querySelector('canvas');
   canvas.width=1812;canvas.height=1420;
   const c=canvas.getContext('2d'),img=new Image();img.src=jpg;await img.decode();
   c.fillStyle='white';c.fillRect(0,0,1812,1420);
   c.textAlign='center';c.fillStyle='#421e10';c.font='bold 23px "Noto Sans CJK JP",sans-serif';
   const y0=[72,507,746,1041];
   for(const j of [0,1,2]){
    const x=604*j;
    c.fillStyle='#fff4d7';c.fillRect(x,0,604,80);
    c.fillStyle='#421e10';
    c.fillText(['FRONT','SIDE','BACK'][j],x+302,31);
    c.fillText('設定画',x+150,65);c.fillText('ゲーム',x+454,65);
    c.fillStyle='#f6e5bf';c.fillRect(x,0,2,1420);
    ['リラックマ','キイロイトリ','チャイロイコグマ','コリラックマ'].forEach((name,k)=>{
     const {bounds:[left,top,right,bottom],head:[l,,r]}=data[name][j];
     const y=[104,545,800,1107][k],h=bottom-top;
     const refX=Math.round((l+r)/2),sy=top-y0[k]+y;
     c.drawImage(img,left-4,top-5,right-left+8,h+10,x+150+left-refX-4,sy-5,right-left+8,h+10);
     drawDriver(c,[1,0,3,2][k],j*90,x+454,sy+h,h);
     c.fillStyle='#f6e5bf';c.fillRect(x,y-16,604,2);
    });
   }
  },{jpg:'data:image/jpeg;base64,'+readFileSync(sheet).toString('base64'),data:JSON.parse(readFileSync(measurements))});
  await shot('setting-comparison');
 }
 assert.deepEqual(errors,[]);
 console.log('12 driver views, no console or page errors');
}finally{await browser.close()}
