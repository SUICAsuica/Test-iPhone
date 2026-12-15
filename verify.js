import {browser} from './tools/check.js';
import {server} from './serve.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import assert from 'node:assert/strict';
const errors=[],log={browser:browser.version(),errors},port=Number(process.env.PORT||4173);
mkdirSync('screenshots',{recursive:true});
const portrait={width:390,height:844},landscape={width:844,height:390};
const drivers=['キイロイトリ','リラックマ','コリラックマ','チャイロイコグマ'];
log.screens={};
const page=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true});
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
page.on('response',r=>{if(!r.ok())errors.push(r.url())});
const cdp=await page.context().newCDPSession(page);
const snap=()=>page.evaluate(async()=> (await import('./game.js')).snapshot());
async function shot(name){
 if(/-(help|result)$/.test(name)){
  assert(await page.isVisible('#drivers'));
  assert.deepEqual(await page.locator('#drivers span').allTextContents(),drivers);
  const bounds=await page.locator('.card').boundingBox();
  assert(bounds.y>=0&&bounds.y+bounds.height<=page.viewportSize().height);
 }
 const buf=await page.screenshot({path:'screenshots/'+name+'.png',timeout:10000});
 const png=PNG.sync.read(buf);
 const values=new Set();
 for(let n=0;n<png.data.length;n+=400)values.add(png.data.readUInt32BE(n));
 assert(values.size>90);
 log.screens[name]={width:png.width,height:png.height,sampledColors:values.size};
 console.log(name,values.size,await snap());
}
async function steer(dir){
 const points=[];
 if(dir){
  const box=await page.locator('#'+dir).boundingBox();
  // The finish can hide both controls between a snapshot and the next input.
  if(!box && (await snap()).stage==='result')return;
  assert(box,'Steering button missing: '+dir);
  points.push({x:box.x+box.width/2,y:box.y+box.height/2,id:0});
 }
 await cdp.send('Input.dispatchTouchEvent',{type:dir?'touchStart':'touchEnd',touchPoints:points});
}
async function until(key,value){
 const started=Date.now();
 while((await snap())[key]<value){
  assert(Date.now()-started<8000,'Timed out waiting for '+key);
  await page.waitForTimeout(16);
 }
}
const rotate=async size=>{await page.setViewportSize(size);await page.waitForTimeout(140)};
try{
 await page.goto('http://127.0.0.1:'+port);
 await page.waitForSelector('#start');
 assert.equal(await page.title(),'キイロイトリのコインレース');
 assert.equal(await page.getAttribute('#portrait','alt'),drivers[0]);
 assert((await page.getAttribute('#world','aria-label')).includes(drivers.join('、')));
 log.drivers=drivers;
 await shot('portrait-start');
 await page.tap('#help');await shot('portrait-help');await page.tap('#action');
 await page.tap('#sound');assert.equal(await page.getAttribute('#sound','aria-label'),'音を出す');await page.tap('#sound');
 await rotate(landscape);await shot('landscape-start');
 await page.tap('#help');await shot('landscape-help');await page.tap('#action');
 await rotate({width:1280,height:800});await shot('desktop-start');
 await rotate(portrait);
 // Virtual time controls only the browser clock. No game state is modified.
 await page.clock.install();
 await page.clock.pauseAt(new Date(Date.now()+500));
 const tick=async ms=>page.clock.runFor(ms);
 await page.tap('#start',{timeout:3000});
 await tick(1750);await shot('portrait-countdown');
 await tick(2090);await shot('portrait-race');
 await rotate(landscape);await tick(60);await shot('landscape-race');
 await page.tap('#pause');const paused=await snap();await tick(650);assert.equal(paused.t,(await snap()).t);
 await page.tap('#action');await rotate(portrait);
 log.before=await snap();
 await steer('right');await tick(300);await steer(null);await tick(300);
 log.after=await snap();
 assert(log.after.x>log.before.x+1);assert(log.after.coins>log.before.coins);
 await tick(500);log.boost=await snap();
 if(log.boost.boost)await shot('portrait-boost');
 await steer('left');await tick(290);await steer(null);
 assert((await snap()).x<log.after.x);
 await page.clock.resume();
 let prior='';let samples=0,boosted=false,lap2=false;
 const goals=[[34,-2.6],[65,-1.3],[94,3.2],[104,0],[139,-2.7],[160,3],[187,1.3],[222,-3.2],[232,0],[263,2.8],[297,-1.7],[311,-3.4],[350,3],[375,1.8],[416,2.35],[432,0]];
 let begin=Date.now();
 while(Date.now()-begin<125000){
  const st=await snap();assert.equal(errors.length,0,JSON.stringify(errors));
  if(st.stage==='result')break;
  boosted||=st.boost>0;lap2||=st.z>=432;
  const x=goals.find(([z])=>st.z%432<=z)[1];
  const dir=st.z>858||Math.abs(x-st.x)<.68?'':x<st.x?'left':'right';
  if(prior!==dir){
   if(prior)await steer(null);
   if(dir)await steer(dir);
   prior=dir;
  }
  await page.waitForTimeout(86);samples++;
 }
 if(prior)await steer(null);
 log.finish=await snap();log.samples=samples;
 assert(boosted&&lap2);assert.equal(log.finish.stage,'result');
 await shot('portrait-result');await rotate(landscape);await shot('landscape-result');
 await page.tap('#action');log.retry=await snap();
 assert(log.retry.stage==='count'&&log.retry.coins===0);
 await until('t',.1);
 await steer('right');
 try{await until('x',1.39)}finally{await steer(null)}
 await until('coins',1);
 log.landscape=await snap();
 assert(log.landscape.coins>0 && log.landscape.x>0);
 await page.tap('#pause');await page.tap('#home');await page.waitForSelector('#start');
 assert.equal(errors.length,0,JSON.stringify(errors));
 log.passed=true;console.log(JSON.stringify(log,null,2));
}finally{
 writeFileSync('verification.json',JSON.stringify(log,null,2));
 await browser.close();server.close();
}
