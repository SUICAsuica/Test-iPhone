import {browser} from './check.js';
import {server} from '../serve.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
const result={errors:[]};
p.on('pageerror',e=>result.errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')result.errors.push(m.text())});
p.on('response',r=>{if(!r.ok())result.errors.push(r.url())});
p.on('requestfailed',r=>result.errors.push(r.url()));
await p.addInitScript(()=>{
 window.played=[];window.beeps=0;
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.loop)window.loopSource=this;
  const {duration,numberOfChannels,sampleRate}=this.buffer;
  let peak=0,sum=0,edge=0;
  for(let c=0;c<numberOfChannels;c++){
   const a=this.buffer.getChannelData(c);
   for(const v of a){peak=Math.max(peak,Math.abs(v));sum+=v*v}
   edge=Math.max(edge,Math.abs(a[0]-a.at(-1)));
  }
  window.played.push({duration,numberOfChannels,sampleRate,loop:this.loop,peak,rms:Math.sqrt(sum/this.buffer.length/numberOfChannels),edge});
  return start.apply(this,args);
 };
 const osc=OscillatorNode.prototype.start;
 OscillatorNode.prototype.start=function(...args){window.beeps++;return osc.apply(this,args)};
});
try{
 await p.goto('http://127.0.0.1:'+(process.env.PORT||4173));
 await p.tap('#help');await p.waitForFunction(()=>window.played.length>0,null,{timeout:5000});
 const files=await p.evaluate(()=>fetch('audio/assets.json').then(r=>r.json()));
 assert.equal(files.length,11);
 result.clips={};
 for(const file of files){
  const id=file.split('.')[0];
  const data=await p.evaluate(async id=>{
   const mod=await import('./audio.js');
   window.played=[];
   if(id==='bgm')await mod.music(true);
   else await mod.fx(id);
   return window.played[0];
  },id);
  assert(data&&data.peak<1&&data.rms>.01&&data.loop===(id==='bgm'),id);
  result.clips[id]=data;
 }
 // Render the actual decoded buffer through two wrap points. Check every PCM
 // sample against the unbroken repetition, including the first sample after each wrap.
 result.loopCheck=await p.evaluate(async()=>{
  const player=window.loopSource;
  const {buffer}=player;
  const {sampleRate,length,numberOfChannels}=buffer;
  const ctx=new OfflineAudioContext(numberOfChannels,length*2+4096,sampleRate);
  const source=ctx.createBufferSource();
  source.buffer=buffer;source.loop=player.loop;
  source.connect(ctx.destination);source.start();
  const audio=await ctx.startRendering();
  let maxError=0;
  for(let channel=0;channel<numberOfChannels;channel++){
   const input=buffer.getChannelData(channel),output=audio.getChannelData(channel);
   for(let n=0;n<output.length;n++)maxError=Math.max(maxError,Math.abs(output[n]-input[n%length]));
  }
  return {frames:audio.length,wraps:Math.floor(audio.length/length),maxError};
 });
 assert.equal(result.loopCheck.wraps,2);
 assert(result.loopCheck.maxError<1e-6);
 await p.evaluate(async()=> (await import('./audio.js')).music(false));
 result.media=await p.evaluate(async()=>{
  const {mediaBlob}=await import('./media.js');
  const index=await fetch('parts.json').then(r=>r.json());
  const details={};
  for(const [path,parts] of Object.entries(index)){
   const data=await (await mediaBlob(path,path.endsWith('.webp')?'image/webp':'audio/mpeg')).arrayBuffer();
   const hash=await crypto.subtle.digest('SHA-256',data);
   details[path]={parts:parts.length,bytes:data.byteLength,sha256:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')};
  }
  return details;
 });
 for(const [path,details] of Object.entries(result.media)){
  const input=readFileSync(path.startsWith('art/')?'src/'+path:path);
  assert.equal(details.sha256,createHash('sha256').update(input).digest('hex'));
 }
 result.oscillators=await p.evaluate(()=>window.beeps);
 assert.equal(result.oscillators,0);assert.deepEqual(result.errors,[]);
 assert(Math.abs(result.clips.bgm.duration-64*60/144)<.02);
 result.passed=true;console.log('All 11 MP3s decoded and played',result.clips.bgm);
}finally{
 writeFileSync('audio-checks.json',JSON.stringify(result,null,2));
 await browser.close();server.close();
}
