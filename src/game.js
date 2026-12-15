import {preload,resize,menu,finishScene} from './paint.js';
import {fx,unlock,music,toggle,enabled} from './audio.js';
import {Race,timeStr,names,colors} from './race.js';
import {track} from './track.js';
const $=id=>document.getElementById(id);
$('portrait').alt=names[0];
$('world').setAttribute('aria-label',document.title+'　'+names.join('、'));
names.forEach((name,i)=>{
 const tag=document.createElement('span');
 tag.style.setProperty('--color',colors[i]);
 tag.textContent=name;
 $('drivers').append(tag);
});
let stage='loading',race,paused=false,last=0,clock=0;
const setStage=name=>document.body.dataset.stage=stage=name;
const showSound=()=>{
 $('sound').querySelector('use').setAttribute('href',enabled?'#speaker':'#silent');
 $('sound').setAttribute('aria-label',enabled?'音を消す':'音を出す');
};
const keys=new Map();
function clearInput(){
 keys.clear();for(const id of ['left','right'])$(id).classList.remove('pressed');
}
function start(){
 unlock();clearInput();$('dialog').hidden=true;paused=false;setStage('count');
 race=new Race();last=performance.now();
}
function dialog(kind){
 clearInput();paused=true;music(false);
 const result=kind==='result',help=kind==='help';
 $('how').hidden=!help;$('scores').hidden=!result;
 $('heading').textContent=help?'あそびかた':result?('ゴール！　'+race.rank+'位'):'一時停止';
 $('action').textContent=help?'もどる':result?'もういちど':'つづける';
 $('home').hidden=help;
 $('dialog').hidden=false;
 $('action').onclick=()=>{
  if(result){start();return}
  $('dialog').hidden=true;paused=false;last=performance.now();
  if(!help&&stage==='race')music(true);
 };
}
function result(){
 setStage('result');finishScene(race);
 let best=race.t;
 try{
  const prev=Number(localStorage.getItem('piyotto.best'));
  if(prev>0)best=Math.min(best,prev);
  localStorage.setItem('piyotto.best',String(best));
 }catch{}
 $('time').textContent=timeStr(race.t);$('best').textContent=timeStr(best);
 $('money').textContent=race.coins+'枚　'+race.coins*10+'円';
 dialog('result');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.closest('#controls'))return;
 unlock();fx('button');
});
$('sound').onclick=()=>{toggle();showSound()};
$('pause').onclick=()=>dialog('pause');
$('help').onclick=()=>dialog('help');
$('start').onclick=start;
$('home').onclick=()=>{paused=false;setStage('menu');$('dialog').hidden=true};
for(const id of ['left','right']){
 const el=$(id);
 el.onpointerdown=e=>{
  if(paused)return;
  e.preventDefault();el.setPointerCapture(e.pointerId);keys.set(e.pointerId,id==='left'?-1:1);
  el.classList.add('pressed');
 };
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  keys.delete(e.pointerId);el.classList.remove('pressed');
 };
}
addEventListener('keydown',e=>{
 const dir={KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1}[e.code];
 if(dir){e.preventDefault();if(!paused)keys.set(e.code,dir)}
 if(e.repeat)return;
 if(e.code==='Escape'){
  if(paused&&stage!=='result')$('action').click();
  else if(stage==='race'||stage==='count')dialog('pause');
 }
 if(e.code==='Space'||e.code==='Enter'){
  if(document.activeElement.tagName==='BUTTON'&&document.activeElement.offsetWidth)return;
  e.preventDefault();if(paused)$('action').click();else if(stage==='menu')start();
 }
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!paused&&['count','race'].includes(stage))dialog('pause');
});
document.addEventListener('contextmenu',e=>e.preventDefault());
function draw(){
 if(stage==='result')finishScene(race);else if(stage==='menu')menu(clock,names);else track(race,clock);
}
function frame(now){
 const dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;
 if(!paused){
  clock+=dt;
  if(stage!=='menu'){
   const input=Math.sign([...keys.values()].reduce((a,b)=>a+b,0));
   for(let remaining=dt;remaining>0&&!race.done;remaining-=1/100)race.step(Math.min(.01,remaining),input);
   if(stage==='count'&&!race.count)setStage('race');
  }
  draw();
  if(stage==='race'&&race.done)result();
 }
 requestAnimationFrame(frame);
}
// Read-only snapshots for reproducible browser checks.
export function snapshot(){
 if(!race)return {stage};
 const {t,me,rank,coins,boost,hit,off,count}=race;
 const {drifting,yaw,roll,spin,spins,mini,trail}=race;
 return {stage,paused,t,x:me.x,z:me.z,rank,coins,boost,hit,off,count,drifting,yaw,roll,spin,spins,mini,marks:trail.length};
}
await preload();
setStage('menu');resize();addEventListener('resize',()=>{resize();draw()});
requestAnimationFrame(frame);
