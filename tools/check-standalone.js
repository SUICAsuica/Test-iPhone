import {browser} from './check.js';
import assert from 'node:assert/strict';
const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
const errors=[];
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
p.on('pageerror',e=>errors.push(e.message));
try{
 await p.addInitScript(()=>{
  window.buffers=0;window.soundtrack=false;
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   window.buffers++;if(this.loop&&this.buffer.duration>20)window.soundtrack=true;
   return start.apply(this,args);
  };
 });
 await p.context().setOffline(true);
 await p.goto(new URL('../piyotto.html',import.meta.url).href);
 await p.tap('#start',{timeout:4500});
 await p.waitForSelector('body[data-stage=race]',{timeout:9000});
 await p.waitForFunction(()=>window.soundtrack&&window.buffers>=5,null,{timeout:3000});
 await p.tap('#right');await p.tap('#pause');await p.tap('#home');
 await p.waitForSelector('#start',{timeout:3000});assert.equal(errors.length,0);
 console.log('Standalone offline OK');
}finally{console.log(errors);await browser.close()}
