import {mediaBlob} from './media.js';
// Download during the menu. Unlock audio and decode only on a user gesture.
let ctx,out,loop,timer,beat,next,playing=false;
const clips={},loaded={};
export let enabled=true;
const files=fetch('audio/assets.json').then(r=>r.json()).catch(()=>[]);
const assets=files.then(list=>Object.fromEntries(list.map(file=>[
 file.split('.')[0],mediaBlob('audio/'+file,'audio/mpeg').then(blob=>blob.arrayBuffer()).catch(()=>null)
])));
function decode(id){
 return loaded[id]??=assets.then(bank=>bank[id]).then(data=>data?ctx.decodeAudioData(data):null)
  .then(buffer=>clips[id]=buffer).catch(()=>null);
}
export function unlock(){
 if(!ctx){
  const Factory=window.AudioContext||window.webkitAudioContext;
  if(!Factory)return;
  ctx=new Factory();out=ctx.createGain();out.connect(ctx.destination);out.gain.value=enabled?.68:0;
  files.then(list=>list.forEach(file=>decode(file.split('.')[0])));
 }
 ctx.resume().catch(()=>{});
}
export function toggle(){
 unlock();enabled=!enabled;if(out)out.gain.value=enabled?.68:0;
}
function tone(hz,duration,vol,type='sine',delay=0,end=hz){
 const osc=ctx.createOscillator(),amp=ctx.createGain(),at=ctx.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
 amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(vol,at+.008);
 amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(amp);amp.connect(out);osc.start(at);osc.stop(at+duration+.01);
}
function clip(id){
 const node=ctx.createBufferSource();node.buffer=clips[id];node.loop=id==='bgm';
 const gain=ctx.createGain();gain.gain.value=node.loop?.68:id==='coin'?.62:.78;
 node.connect(gain);gain.connect(out);node.start();return node;
}
export async function fx(id){
 if(!ctx||!enabled)return;
 const when=ctx.currentTime;
 const buffer=clips[id]||await decode(id);
 if(!enabled||ctx.currentTime-when>.42)return;
 if(buffer){clip(id);return}
 // Emergency fallback only for missing or undecodable files.
 if(id==='drift'||id==='spin'||id==='button')tone(500,.14,.11,'triangle',0,id==='button'?740:112);
 if(id==='bump')tone(235,.36,.36,'triangle',0,43);
 if(id==='boost')for(let j=0;j<4;j++)tone(115+j*46,.65,.1,'triangle',j*.056,890+j*256);
 const notes={count:[523],go:[1046,1568],coin:[1319,1760],finish:[523,659,784,1047,784,1047,1318,1568],lap:[784,988,1175]};
 notes[id]?.forEach((f,i)=>tone(f,id==='finish'?.64:.36,.32,'sine',i*(id==='coin'?.075:.117)));
}
function schedule(){
 const bar=[[0,4,7,12],[7,11,14,19],[-3,0,4,9],[-5,-1,2,7],[5,9,12,17],[0,4,7,12],[2,5,9,14],[-5,-1,2,7]];
 const note=n=>261.626*2**(n/12);
 if(next<ctx.currentTime)next=ctx.currentTime;
 while(next<ctx.currentTime+.11){
  const delay=next-ctx.currentTime,b=beat%8,k=beat>>3,ch=bar[k];
  let m=[[2,1,2,-1,3,-1,1,0],[1,-1,0,1,2,-1,-1,1],[3,2,1,2,-1,3,-1,2],[1,-1,0,1,2,-1,3,-1]][k%4][b];
  if(m!==-1)tone(note(ch[m]+(k===7?12:0)),.29,.118,'triangle',delay);
  if(b%2===0)tone(note(ch[b===4?2:0]-12),.31,.17,'sine',delay);
  if(b%4===0)tone(130,.15,.21,'sine',delay,39);
  if(b%4===2)ch.slice(1).forEach(n=>tone(note(n),.175,.043,'triangle',delay));
  if(b%2===1)tone(4400,.048,.016,'triangle',delay,3300);
  beat=(beat+1)%64;next+=.2083333;
 }
}
let musicRequest=0;
export async function music(on){
 const request=++musicRequest;
 playing=on;
 if(!ctx)return;
 if(loop)loop.stop();loop=null;clearInterval(timer);
 if(!on)return;
 if(!clips.bgm)await decode('bgm');
 if(request!==musicRequest)return;
 if(clips.bgm){loop=clip('bgm');return}
 beat=0;next=ctx.currentTime;schedule();timer=setInterval(schedule,50);
}
