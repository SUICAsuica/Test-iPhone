// Touch the public controls, step the browser clock and read the same state the HUD uses.
import {server} from '../serve.js';
import {browser} from './check.js';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const portrait={width:390,height:844},landscape={width:844,height:390};
const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true});
const cdp=await page.context().newCDPSession(page);
const log={errors:[]};
mkdirSync('screenshots',{recursive:true});
page.on('pageerror',e=>log.errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())});
page.on('response',r=>{if(!r.ok())log.errors.push(r.url())});
const snap=()=>page.evaluate(async()=> (await import('./game.js')).snapshot());
const tick=ms=>page.clock.runFor(ms);
async function touch(id){
 const b=id?await page.locator('#'+id).boundingBox():null;
 await cdp.send('Input.dispatchTouchEvent',{type:id?'touchStart':'touchEnd',touchPoints:id?[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]:[]});
}
async function save(name){
 const state=log[name]=await snap();
 console.log(name,state.t.toFixed(2),state.x.toFixed(2),state.yaw.toFixed(2),state.spin.toFixed(2));
 await page.screenshot({path:'screenshots/'+name+'.png'});
 return state;
}
async function rotate(view){
 await page.setViewportSize(view);await tick(32);
 const bounds=await page.evaluate(()=>['left','right','pause'].map(id=>{
  const b=document.getElementById(id).getBoundingClientRect();
  return [b.x,b.y,b.right,b.bottom];
 }));
 for(const [x,y,r,b] of bounds)assert(x>=0&&y>=0&&r<=view.width&&b<=view.height);
 assert(bounds[0][2]<view.width/2&&bounds[1][0]>view.width/2);
 assert.equal((await snap()).stage,'race');
}
async function restart(){
 await page.tap('#pause');await page.tap('#home');await page.tap('#start');await tick(3010);
}
try{
 await page.goto('http://127.0.0.1:'+(process.env.PORT||4173));
 await page.waitForSelector('#start');
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+500));
 await page.tap('#start');await tick(3010);
 await touch('right');await tick(210);
 const turn=await save('portrait-turn');
 assert(turn.yaw>.25&&turn.roll<-.04&&!turn.drifting);
 await tick(466);
 const drift=await save('portrait-drift');
 assert(drift.drifting===1&&drift.marks>6&&drift.yaw>.95);
 await touch();await tick(170);
 const mini=await save('portrait-mini');
 assert(mini.mini>0&&mini.boost>0&&!mini.drifting);
 await tick(430);log.straight=await snap();assert.equal(log.straight.yaw,0);assert.equal(log.straight.roll,0);
 await rotate(landscape);
 await tick(1370);
 const impact=await snap();assert(impact.hit&&impact.spin&&impact.spins===1);
 await tick(Math.max(0,Math.round((impact.spin-.4)*1000)));
 const spin=await save('landscape-spin');
 assert(Math.abs(Math.abs(spin.yaw)-Math.PI)<.3);
 await tick(560);log.recovery=await snap();
 assert(!log.recovery.spin&&!log.recovery.hit&&log.recovery.spins===1);
 await restart();await touch('left');await tick(660);
 const left=await save('landscape-drift');
 assert(left.yaw<-.95&&left.roll>.1&&left.drifting===-1);
 await tick(440);
 const grass=await save('landscape-grass');
 assert( grass.off&&grass.spin&&grass.spins===1);
 await touch();await tick(970);log.grassEnd=await snap();
 assert(!log.grassEnd.spin&&log.grassEnd.spins===1&&!log.grassEnd.mini);
 await rotate(portrait);await touch('right');await tick(300);await touch();await tick(240);
 log.rejoin=await snap();assert(!log.rejoin.off);
 await restart();await touch('right');await tick(306);await touch();await tick(2280);
 log.through=await snap();
 assert(log.through.z>47&&Math.abs(log.through.x-1.6)<1.46&&log.through.boost>0&&!log.through.spins);
 assert.deepEqual(log.errors,[]);log.passed=true;
}finally{
 writeFileSync('motion-checks.json',JSON.stringify(log,null,2));
 await browser.close();server.close();
}
