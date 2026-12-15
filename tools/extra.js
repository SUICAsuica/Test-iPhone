import {browser} from './check.js';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
const result={errors:[]};
page.on('pageerror',e=>result.errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text())});
await page.addInitScript(()=>{
 window.audioNodes=0;window.samples=0;window.loops=0;
 const play=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){window.samples++;if(this.loop)window.loops++;return play.apply(this,args)};
 const start=OscillatorNode.prototype.start;
 OscillatorNode.prototype.start=function(...args){window.audioNodes++;return start.apply(this,args)};
});
const snap=()=>page.evaluate(async()=> (await import('./game.js')).snapshot());
async function waitForGrass(off){
 for(let i=0;i<120;i++){
  if((await snap()).off===off)return;
  await page.waitForTimeout(35);
 }
 throw Error('Grass transition failed');
}
try{
 await page.goto('http://127.0.0.1:4173');
 await page.waitForSelector('#start');
 for(let [width,height] of [[320,568],[360,800],[768,1024],[1024,768],[667,375],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(150);
  const bounds=await page.locator('#start').boundingBox();
  assert(bounds.x>0&&bounds.y>0&&bounds.y+bounds.height<height);
  await page.tap('#help');
  const help=await page.locator('.card').boundingBox();
  assert(help.y>=0&&help.y+help.height<=height);
  await page.tap('#action');
 }
 result.sizes=6;
 await page.keyboard.press('Space');await page.waitForSelector('body[data-stage=race]');
 await page.keyboard.down('ArrowRight');await waitForGrass(true);
 await page.keyboard.up('ArrowRight');result.right=await snap();assert(result.right.off);
 await page.keyboard.down('a');await waitForGrass(false);await page.waitForTimeout(250);await page.keyboard.up('a');
 result.left=await snap();assert(result.left.x<result.right.x-1);
 result.oscillators=await page.evaluate(()=>window.audioNodes);
 result.samples=await page.evaluate(()=>window.samples);
 result.loops=await page.evaluate(()=>window.loops);
 assert(result.samples>=6&&result.loops===1&&result.oscillators===0);
 const fps=await page.evaluate(()=>new Promise(resolve=>{
  let start,count=0;
  function loop(t){
   if(!start)start=t;
   else count++;
   if(t-start<3000)requestAnimationFrame(loop);
   else resolve(Math.round(10000*count/(t-start))/10);
  }
  requestAnimationFrame(loop);
 }));
 result.browserFPS=fps;assert(!result.errors.length);
 result.passed=true;
}finally{console.log(result);writeFileSync('extra-checks.json',JSON.stringify(result,null,2));await browser.close()}
