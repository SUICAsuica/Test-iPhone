import {clamp,sin,cos,tau} from './paint.js';
import {fx,music} from './audio.js';
export const lap=432,finish=lap*2;
export const names=['キイロイトリ','リラックマ','コリラックマ','チャイロイコグマ'];
export const colors=['#ff5022','#ff73ae','#1dbba2','#8666e2'];
export const bend=z=>sin(z*tau/lap*3)*.77+sin(z*tau/lap*5)*.37;
export function timeStr(t){
 const n=Math.floor(t*100);
 return [Math.floor(n/6000),Math.floor(n/100)%60,n%100].map(x=>String(x).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1');
}
export const items=[];
for(let round=0;round<2;round++){
 const add=(type,z,x)=>items.push({type,z:z+round*lap,x});
 const row=(z,x,count=3)=>{for(let j=0;j<count;j++)add('coin',z+j*5.5,x)};
 row(13,1.8,4);row(9,-4.08,2);add('pad',34,-2.6);
 add('choc',47,1.6);row(53,-1.3);add('choc',74,-3.6);
 row(82,3.2);add('pad',104,0);add('choc',110,3.2);
 row(121,-2.7,4);add('choc',144,0);add('pad',160,3);
 row(175,1.3);add('choc',198,-1.4);add('choc',198,3.4);
 row(210,-3.2);add('pad',232,0);row(246,2.8,4);
 add('choc',274,2);row(285,-1.7);add('pad',311,-3.4);
 add('choc',320,.5);row(333,3,4);add('choc',361,-2.7);
 add('pad',375,1.8);row(392,2.35,5);add('choc',403,-1.3);
}
export class Race{
 constructor(){
  this.cars=[[0,0],[-2.75,5],[3,7],[.1,11]].map(([x,z],i)=>({x,z,i,turn:0,speed:0}));
  this.me=this.cars[0];this.t=0;this.count=3;this.coins=0;this.boost=0;this.hit=0;
  this.toast='';this.message=0;this.flash=0;this.collected=new Set();this.rank=4;
  this.held=this.drifting=this.direction=this.spin=this.spins=this.mini=0;
  this.yaw=this.roll=this.slide=this.lastMark=0;this.trail=[];this.off=false;
  this.elapsed=0;this.done=false;fx('count');
 }
 note(text,duration){this.toast=text;this.message=duration}
 spinOut(reason){
  if(this.spin)return;
  this.spin=.8;this.spins++;
  this.spinDir=Math.sign(this.yaw||this.me.turn)||1;
  this.startAngle=this.yaw;
  this.drifting=0;this.held=0;this.boost=0;this.mini=0;
  this.hit=.82;this.me.speed=5;
  if(reason==='choc')fx('bump');
  fx('spin');this.note('スピン！',.8);
 }
 drive(dt,input){
  const me=this.me;
  // A held turn breaks rear traction. Release on the road to cash it in.
  if(this.drifting&&this.drifting!==input){
   this.drifting=0;
   if(!this.off&&!this.spin){
    this.mini=.58;this.boost=Math.min(3,this.boost+this.mini);
    this.note('ミニブースト！',.65);fx('boost');
   }
  }
  if(!input||input!==this.direction||this.off||this.spin)this.held=0;
  this.direction=input;
  if(input&&!this.off&&!this.spin)this.held+=dt;
  if(!this.drifting&&this.held>=.34){
   this.drifting=input;this.slide++;fx('drift');this.note('ドリフト！',.6);
  }
  me.turn+=((this.spin>.44?0:input)-me.turn)*(1-Math.exp(-dt*17));
  const steering=this.drifting?3.1:8.5;
  me.x=clamp(me.x+(me.turn*steering-bend(me.z)*.86)*dt,-5.66,5.66);
  const wasOff=this.off;
  this.off=Math.abs(me.x)>4.83;
  if(this.off){
   this.drifting=0;
   if(!wasOff&&me.speed>12)this.spinOut('grass');
  }
  if(this.spin){
   this.spin=Math.max(0,this.spin-dt);
   const p=1-this.spin/.8;
   this.yaw=this.startAngle+(this.spin?this.spinDir*tau*(p-.42*sin(tau*p)/tau):0);
   this.roll=sin(tau*p)*.074;
  }else{
   const yaw=this.drifting?1.04*this.drifting:me.turn*.405;
   this.yaw+=(yaw-this.yaw)*(1-Math.exp(-dt*16));
   this.roll+=(-me.turn*(this.drifting?.153:.083)-this.roll)*(1-Math.exp(-dt*14));
   if(!input&&Math.abs(this.yaw)<.003)this.yaw=this.roll=0;
  }
  // Keep tyre contact points in course coordinates as the camera moves.
  if(this.drifting&&this.t-this.lastMark>.018){
   this.trail.push({x:me.x,z:me.z,angle:this.yaw,at:this.t,slide:this.slide});
   this.lastMark=this.t;
  }
  while(this.trail.length&&this.trail[0].at<this.t-.68)this.trail.shift();
 }
 step(dt,input){
  const me=this.me;
  if(this.count>0){
   const prev=Math.ceil(this.count);this.count=Math.max(0,this.count-dt);
   if(!this.count){fx('go');music(true);this.note('GO!',.74)}
   else if(prev!==Math.ceil(this.count))fx('count');
   return;
  }
  this.t+=dt;
  for(const key of ['message','boost','hit','flash','mini'])this[key]=Math.max(0,this[key]-dt);
  this.drive(dt,input);
  const speed=this.off?8.3:this.hit?8.8:this.boost?26:16.8;
  me.speed+=(speed-me.speed)*(1-Math.exp(-dt*5.2));
  const prior=me.z;me.z+=me.speed*dt;
  if(prior<lap&&me.z>=lap){this.note('ラスト1周！',1.35);fx('lap')}
  for(const o of items){
   if(this.collected.has(o)||o.z<prior-.4||o.z>me.z+.6)continue;
   if(Math.abs(o.x-me.x)>(o.type==='coin'?1.13:1.46))continue;
   this.collected.add(o);
   if(o.type==='choc'){
    if(!this.boost)this.spinOut('choc');
   }else{
    if(o.type==='coin'){this.coins++;this.flash=.45;fx('coin')}
    if(!this.spin&&(o.type==='pad'||this.coins%3===0)){
     this.hit=0;this.boost=Math.min(3,this.boost+1.78);fx('boost');this.note('ブースト！',1.05);
    }
   }
  }
  for(const a of this.cars.slice(1)){
   if(a.finish)continue;
   const gap=me.z-a.z;
   const rubber=clamp(gap*.238,-9.3,7.9)*(1-.84*clamp((me.z-finish+90)/90,0,1));
   const pace=18.63+a.i*.36+.58*sin(this.t*1.7+a.i*11)+rubber+Math.min(1.58,Math.max(0,gap*.115));
   const target=(a.i===1?-2.83:a.i===2?2.83:0)+sin(a.z*.074+a.i*3)*.86;
   const steer=clamp((target-a.x)*2,-3,3);
   a.x+=steer*dt;a.turn=steer*.35+bend(a.z)*.25;
   a.speed+=(pace-a.speed)*(1-Math.exp(-dt*4.6));
   a.z+=a.speed*dt;
   if(a.z>=finish)a.finish=this.t-(a.z-finish)/a.speed;
  }
  if(me.z>=finish){
   this.t-=(me.z-finish)/me.speed;me.z=finish;this.done=true;music(false);fx('finish');
  }
  this.rank=1+this.cars.slice(1).filter(a=>a.finish?a.finish<=this.t:a.z>me.z).length;
 }
}
