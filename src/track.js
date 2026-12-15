import {W,H,S,P,c,ink,art,clamp,sin,cos,tau,ellipse,rect,poly,grad,label,local,star,coin,racer,drivingKart,roadStrip,roadQuad,checkers,drawTree,flowers} from './paint.js';
import {lap,finish,items,bend,timeStr,colors} from './race.js';
const sq=(x)=>x*x;
function chocolate(x,y,s){
 local(x,y,s,()=>{
  ellipse(0,0,1.08,.21,'#90391678');
  rect(-.95,-1.05,1.9,1.1,'#653026',.12);
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
   const x=i*.605-.28,y=-1.14+j*.508;
   rect(x,y,.56,.49,'#83412a',.06);
   rect(x,y,.56,.36,grad(y,.36,'#d08249','#a05231'),.06);
   rect(x+.08,y+.06,.4,.25,'#914229',.03);
   rect(x+.08,y+.1,.4,.19,'#b86036',.03);
  }
  label('!',0,-1.53,.75,'#ff4b24','white',.23);
 });
}
function gate(p){
 const {x,y,w}=p;
 local(x,y,w,()=>{
  for(let d of [-1,1]){
   rect(d*1.1-.065,-.89,.13,.89,'#ec4730',.04);
   for(let j=1;j<4;j++)rect(d*1.1-.065,-j*.216,.13,.1,'#fff5cb');
  }
  rect(-1.21,-1.17,2.42,.41,ink,.11);
  rect(-1.18,-1.14,2.36,.35,'#ff542a',.09);
  for(let d of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<3;j++)rect((.64+i*.08)*d-(d<0?.08:0),-1.09+j*.08,.082,.082,(i+j)%2?'#fff7ce':'#552828');
  label('FINISH',0,-.98,.29,'#fffcd5',null);
 });
}
function boostPad(a,b,x){
 roadQuad(a,b,(x-1.23)/5,(x+1.23)/5,'#ff8c0f');
 for(let j=0;j<2;j++){
  let y=a.y+(b.y-a.y)*(.34+j*.48),r=(b.y-a.y)*.25,mid=(a.x+b.x)/2+(a.w+b.w)*x/10;
  const w=b.w*.19;
  poly('#fffb82',mid-w,y,mid,y-r,mid+w,y,mid+w,y+r*.71,mid,y-r*.29,mid-w,y+r*.71);
 }
}
function pill(x,y,w,h,fill='#fffbed'){
 rect(x,y+2,w,h,ink,h*.5);
 rect(x,y,w,h,ink,h*.5);rect(x+2.6,y+2.6,w-5.2,h-5.2,fill,h*.5);
}
function hud(r){
 const s=clamp(Math.min(W/411,H/457),.68,1.46),m=parseFloat(getComputedStyle(document.querySelector('nav')).top);
 const start=Math.max(m,W-document.querySelector('nav').getBoundingClientRect().right);
 local(start,m,s,()=>{
  pill(0,0,93,48);
  label(r.rank+'',27,23,42,'#ffcf17',ink,.119);label('位',61,24,22,ink,null);
  pill(2,56,88,31);
  label(Math.min(2,1+Math.floor(r.me.z/lap))+' / 2 周',46,71,16,ink,null);
 });
 const px=Math.max(0,W/2-((W<670)?21*s:0));
 local(px,m,s,()=>{
   label(timeStr(r.t),0,19,20,'#fffdf3',ink,.22);
   const len=clamp(W/s*.31,116,305);
   rect(-len/2,43,len,12,ink,8);rect(3-len/2,46,len-6,6,'#ffffde',4);
   rect(3-len/2,46,(len-6)*r.me.z/finish,6,'#ffae18',4);
   for(let i of [3,2,1,0]){
    const x=(len-6)*(clamp(r.cars[i].z/finish,0,1)-.5);
    ellipse(x,49,i?5:8,i?5:8,ink);ellipse(x,49,i?3:5,i?3:5,colors[i]);
   }
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)rect(len/2+j*4-2,k*4+40,4,4,(j+k)%2?'white':ink);
 });
 const nav=document.querySelector('nav').getBoundingClientRect();
 local(nav.left-99*s,m,s,()=>{
  pill(0,0,90,44);coin(22,21,18+r.flash*6,-.14);
  label('×'+r.coins,61,21,20,ink,null);
 });
 const y=H-Math.max(H*.072,parseFloat(getComputedStyle(document.querySelector('#controls')).bottom)+24*s);
 local(W/2,y,s,()=>{
  pill(-68,-21,136,42,'#813c27');
  for(let j=0;j<3;j++){
   const x=(j-1)*38;
   ellipse(x,0,15,15,'#542716');ellipse(x,0,12,12,'#a1603d');
   if((r.boost&&!r.mini&&r.coins%3===0)||j<r.coins%3)coin(x,0,16);
  }
  if(r.boost>0){
   rect(-60,10,120,6,'#4a2030',4);rect(-60,10,120*Math.min(1,r.boost/1.78),6,'#ffe64c',4);
  }
 });
 if(r.count>0){
  const a=(r.count%1)*.25+.8;
  label(''+Math.ceil(r.count),W/2,H*.38,S*.25*a,'#ffdd32',ink,.16,'Pop');
 }else if(r.message||r.off){
  const go=r.toast==='GO!'&&r.message;
  label(r.spin?'スピン！':r.off?'草むらで減速！':r.toast,W/2,H*(P?.255:.318),S*(go?.16:.067),'#ffed42',ink,.192,'Pop');
 }
}
export function track(r,t){
 const me=r.me;
 c.drawImage(art.sky,0,0,W,H);
 const w0=Math.min(W*.663,H*.732),h=H*.33,base=H*(P?.805:.854);
 const coeff=10+r.boost*.38,curve=bend(me.z+8);
 function at(z){
  const d=z-me.z,k=coeff/(d+coeff);
  return {x:W/2+w0*(curve*.465*sq(1-k)-me.x/5*(.62*k+.38)),w:w0*k,y:h+(base-h)*k};
 }
 const todo=[],lo=Math.floor((me.z-4)/2),hi=lo+64;
 
 for(let i=hi;i>=lo;i--){
  const z=i*2,a=at(z+2),b=at(z);
  roadStrip(a,b,i);
  if(z%lap===0)for(let j=0;j<3;j++)checkers(at(z+1.2-.4*j),at(z+.8-.4*j),j);
  if(z%lap===0&&z>0)todo.push([z,()=>gate(b)]);
  for(let sign of [-1,1]){
   const tx=b.x+b.w*sign*1.2;
   if(tx<-b.w*1.45||tx>W+b.w*1.45)continue;
   if((i+sign)%6===0)todo.push([z,()=>drawTree(tx+sign*b.w*.46,b.y,b.w*(.88+.23*sin(i)))]);
   if(i%2===0)todo.push([z,()=>{
    const s=b.w/248;
    if(i%6)flowers(tx,b.y,s);if(i%4===0)flowers(tx+sign*b.w*(.35+.25*cos(z)),b.y,s*.85);
   }]);
   const edge=b.x+b.w*sign*1.081;
   rect(edge-b.w*.014,b.y-b.w*.077,b.w*.028,b.w*.078,'#fffada',b.w*.01);
  }
  // irregular biscuit crumbs
  for(let j=0;j<4;j++){
   const p=at(z+.48*j),k=cos(i*813+j*33);
   ellipse(p.x+p.w*.875*k,p.y,p.w*.009,p.w*.003,j%2?'#efad5e80':'#ffdf9b');
  }
 }
 for(const o of items){
  const d=o.z-me.z;
  if(d< -3.8||d>104||r.collected.has(o))continue;
  const p=at(o.z),u=p.w/5,x=p.x+o.x*u;
  if(o.type==='pad'){boostPad(at(o.z+1.6),at(o.z-1.7),o.x);continue}
  todo.push([o.z,()=>{
   if(o.type==='choc')chocolate(x,p.y,u);
   else{
    ellipse(x,p.y,u*.59,u*.129,'#b1592088');
    const y=p.y-u*(1.14+.093*sin(t*4+o.z));
    coin(x,y,u*.72,-.123,.84+.14*sin(t*4+o.z*.3));
    star(x-u*.4,y-u*.51,u*.18);
   }
  }]);
 }
 // Trace the rear wheels and let the smoke expand where it was emitted.
 for(const side of [-1,1]){
  let last=null;
  for(const point of r.trail){
   const {x,z,angle,at:time,slide}=point,age=r.t-time;
   // Project the tyre footprint onto the sprite's shallow ground plane.
   const zz=z+.17-.21*cos(angle)-side*.24*sin(angle);
   if(zz<me.z-3.4)continue;
   const p=at(zz),unit=p.w/5;
   const tx=p.x+unit*(x+side*.75*cos(angle)-.62*sin(angle));
   if(last&&slide===last.slide){
    c.globalAlpha=.62*clamp(1-age*1.9,0,1);
    c.strokeStyle='#754432';c.lineWidth=unit*.157;c.lineCap='round';
    c.beginPath();c.moveTo(last.x,last.y);c.lineTo(tx,p.y);c.stroke();
   }
   last={x:tx,y:p.y,slide};
   const puff=unit*(.09+age*1.42);
   const px=tx+unit*(side*.09+age*(side*1.95+sin(time*53)));
   const py=p.y-unit*(.09+age*(2.8+cos(time*39)));
   c.globalAlpha=.86*clamp(1-age*3.3,0,1);
   ellipse(px,py,puff,puff*.76,'#fff9e8');
   ellipse(px+side*puff*.73,py-puff*.6,puff*.69,puff*.64,'#fffdf6');
   ellipse(px+side*puff*1.7,py-puff*1.34,puff*.23,puff*.23,'#fffdf6');
   c.globalAlpha=1;
  }
 }
 for(const a of r.cars){
  const d=a.z-me.z;
  if(d< -2.6||d>80)continue;
  todo.push([a.z,()=>{
   const p=at(a.z),x=p.x+p.w*a.x/5;
   let size=p.w*(a.i?.563:.605);
   if(a.i&&d<2.6&&Math.abs(a.x-me.x)<1.85)c.globalAlpha=clamp((d+.27)/2.7,.12,.85);
   const y=p.y+(a.i?0:sin(t*62)*r.hit*7);
   if(r.boost&&!a.i&&!r.off)for(let sign of [-1,1]){
    const fire=x+sign*.164*size;
    ellipse(fire,y+size*.04,.053*size,size*(.122+.03*sin(t*45)),'#ff5c1e');
    ellipse(fire,y+size*.02,.043*size,size*.098,'#ffe128');
    ellipse(fire,y,.033*size,size*.072,'#fffad9');
   }
   if(!r.count)for(let sign of [-1,1])for(let j=0;j<3;j++){
    let f=(t*2.6+j/3)%1;
    ellipse(x+size*sign*(.264+f*.132),y+size*f*.059,size*.05*(1-f),size*.038*(1-f),'#fffcdfac');
   }
   if(a.i)racer(a.i,x,y,size,a.turn,false,.005*sin(t*22+a.i));
   else drivingKart(x,y,size,r.yaw,r.roll,.005*sin(t*22));
   c.globalAlpha=1;
  }]);
 }
 todo.sort((a,b)=>b[0]-a[0]).forEach(pair=>pair[1]());
 rect(0,h-H*.044,W,H*.126,grad(h-H*.044,H*.126,'#fff7bb00','#fffbcb85','#fffbcb00'));
 if(r.boost&&!r.off)for(let i=0;i<28;i++){
  let a=i*2.4,v=(t*1.84+i*.13)%1;
  local(W/2,H/2,1,()=>rect(W*(.36+v*.3),-2,W*.129,4,'#fff9bbad',2),a);
 }
 if(r.flash)for(let j=0;j<10;j++){
  const a=tau*j/10,rad=(.75-r.flash)*w0*.57;
  star(W*.5+rad*sin(a),base-w0*.17+rad*cos(a),w0*r.flash*.089,'#fffcec');
 }
 hud(r);
}
