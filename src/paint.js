import {mediaBlob} from './media.js';
export let c,W,H,S,P,D;
export const art={},sin=Math.sin,cos=Math.cos,PI=Math.PI,tau=PI*2;
export const ink='#602d1e';
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const canvas=document.querySelector('canvas');
export async function preload(){
 const tasks=[];
 for(let f of ['face','back','lean','turn','turnReverse','leanReverse'])for(let i=0;i<4;i++){
  if(f.endsWith('Reverse') && i!==3)continue;
  const a=art[f+i]=new Image();a.src='art/'+f+i+'.webp';tasks.push(a.decode());
 }
 tasks.push(mediaBlob('art/yaw.webp','image/webp').then(async blob=>{
  const yaw=art.yaw=new Image();
  const url=URL.createObjectURL(blob);
  try{yaw.src=url;await yaw.decode()}finally{URL.revokeObjectURL(url)}
 }));
 for(let f of ['Pop','Round'])tasks.push(document.fonts.load('40px '+f,document.title+'123'));
 await Promise.all(tasks);
}
export function layer(w,h,fn,ratio=1){
 const prev=c,a=document.createElement('canvas');
 a.width=Math.ceil(w*ratio);a.height=Math.ceil(h*ratio);
 c=a.getContext('2d');c.scale(ratio,ratio);c.lineJoin=c.lineCap='round';fn();c=prev;return a;
}
export function ellipse(x,y,w,h,color,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
}
export function rect(x,y,w,h,color,r=0){
 c.fillStyle=color;
 if(!r)c.fillRect(x,y,w,h);
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
export function poly(color,...p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=color;c.fill();
}
function line(color,width,...p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
export function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
export function local(x,y,s,fn,a=0,sx=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s*sx,s);fn();c.restore();
}
export function label(str,x,y,size,color='white',edge=ink,width=.16,font='Round'){
 c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';
 if(edge){c.strokeStyle=edge;c.lineWidth=size*width;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y);
}
export function star(x,y,r,col='#fffde7',angle=0){
 local(x,y,r,()=>{
  c.beginPath();c.moveTo(0,-1.32);
  for(let i=0;i<4;i++){c.quadraticCurveTo(.12,-.14,1,0);c.rotate(PI/2)}
  c.closePath();c.fillStyle=col;c.fill();
 },angle);
}
function copper(){
 ellipse(0,4,47,47,'#a6421a');ellipse(0,0,47,47,grad(-47,94,'#fff4ba','#fdad57','#ac491a','#ffb461'));
 ellipse(0,0,42,42,'#ae4518');ellipse(0,2,41,40,'#ffcf83');
 ellipse(0,0,40,39,grad(-38,80,'#e87939','#ffc67b','#f48e43'));
 for(let k=0;k<32;k++)ellipse(36*sin(k*PI/16),36*cos(k*PI/16),1.23,1.23,'#cd6425');
 label('10',0,3,45,'#ffdf99',null,0);
 label('10',0,0,45,'#a3431b',null,0);
 ellipse(-19,-39,9,2,'white',-.46);
}
export function coin(x,y,r,tilt=0,aspect=1){
 local(x,y,r/50,()=>c.drawImage(art.coin,-52,-52,104,104),tilt,aspect);
}
function shadow(x,y,w,h){
 c.drawImage(art.shadow,x-w,y-h,w*2,h*2);
}
export function racer(i,x,y,size,turn=0,face=false,bob=0){
 let view=face?'face':Math.abs(turn)>.64?'turn':Math.abs(turn)>.22?'lean':'back';
 let flip=(turn<0?-1:1)*(face?1:-1);
 // The honey mark stays on the cub's right hip when the kart turns.
 if(i===3&&!face){
  if(view==='back')flip=1;
  else if(flip<0)view+='Reverse';
 }
 shadow(x,y-size*.052,size*.5,size*.116);
 local(x,y,size,()=>{c.drawImage(art[view+i],-.5,-.954+bob,1,1)},face?turn*.03:turn*.052,flip);
}
// Orbit views are rendered at 5° steps around the common kart/driver pivot.
// The model is mirror symmetric. Fold the signed yaw onto a half-turn.
export function drivingKart(x,y,size,yaw,roll,bob){
 const angle=Math.atan2(sin(yaw),cos(yaw));
 const frame=Math.round(Math.abs(angle)*36/PI),tile=art.yaw.width/7;
 shadow(x,y-size*.052,size*.5,size*.116);
 local(x,y-size*.145,size,()=>{
  c.drawImage(art.yaw,frame%7*tile,Math.floor(frame/7)*tile,tile,tile,-.5,-.809+bob,1,1);
 },roll,angle>0?-1:1);
}
function cloud(x,y,s){
 local(x,y,s,()=>{
  for(let [a,b,r] of [[-57,-6,28],[-31,-23,29],[6,-32,41],[40,-15,28],[67,-4,19]])ellipse(a,b,r,r,'#fffef1');
  rect(-78,-5,156,29,'#fffef1',15);
 });
}
function balloon(x,y,s,col,a){
 local(x,y,s,()=>{
  line('#aa734f',2,-10,21,-7,42,7,42,10,21);
  rect(-8,37,16,11,'#de8b38',3);rect(-9,36,18,4,'#a95c29',2);
  for(let k of [1,.74,.31]){
   c.beginPath();c.moveTo(-9*k,28);c.bezierCurveTo(-55*k,-23,-24*k,-41,0,-41);
   c.bezierCurveTo(24*k,-41,55*k,-23,9*k,28);c.closePath();
   c.fillStyle=k===.74?'#fff6d3':col;c.fill();
  }
  rect(-9,25,18,5,col,2);ellipse(-14,-28,6,3,'#fffa',-.64);
 },a);
}
function daisy(x,y,s,col='#fffced'){
 for(let j=0;j<5;j++)ellipse(x+s*6*sin(j*tau/5),y+s*6*cos(j*tau/5),s*4.8,s*4.8,col);
 ellipse(x,y,s*4.8,s*4.8,'#ffab19');
}
function tree(){
 ellipse(0,-2,72,12,'#438e483e');
 rect(-11,-112,22,112,grad(-110,110,'#8e4928','#c9793a'),8);
 for(let [x,y,r] of [[0,-138,63],[-32,-101,49],[34,-105,49],[0,-86,48]]){
   ellipse(x,y,r,r,grad(y-r,2*r,'#d7f564','#81d745','#38ad5b'));
 }
 for(let [x,y] of [[-44,-129],[26,-156],[50,-101],[-8,-86]]){
  ellipse(x,y,10,10,'#ff6742');ellipse(x-2,y-4,3,3,'#fff4cd');
  ellipse(x+5,y-11,6,3,'#2f905e',-.5);
 }
 daisy(-33,-12,1.4);daisy(35,-7,1,'#ffa3b4');
}
function bunting(x,y,s,dir){
 local(x,y,s,()=>{
  const v=t=>t*.58-t*t*.0012;
  for(let i=0;i<11;i++){
    let j=i*34;
    line('#ad7848',2,j,v(j),j+34,v(j+34));
    poly(['#ff604d','#ffcf27','#40c6d0','#ff8194','#fffbe6'][i%5],j,v(j),j+30,v(j+30),j+17,v(j+15)+35);
  }
 },0,dir);
}
function scenery(menu){
 const h=menu?(P?.456:.445):.33;
 const y=H*h,u=Math.min(W,H*1.6)/1000;
 rect(0,0,W,H,grad(0,y,'#4cc9fb','#86e6ff','#fffaca'));
 if(menu){
  local(W/2,y*.6,W,()=>{
   for(let i=0;i<26;i++){c.rotate(tau/26);poly('#fff9d622',0,0,1,.066,1,-.066)}
  });
 }
 for(let i=-1;i<10;i++)cloud(W*(i+.5)/9,y-(.075+.11*(1+sin(7*i+4)))*H,u*(.77+.23*sin(i*39)));
 for(let i=0;i<9;i++){
  let x=(i-.29)*W/7,r=(.125+.044*sin(i*19.69))*Math.min(W*1.22,H);
  ellipse(x,y,W*.132,r,grad(y-r,r,'#68d8bf','#a3ecd1'));
  for(let j=0;j<3;j++)ellipse(x-W*(.036+j*.022),y-r*(.694+.105*sin(i*7+j*14)),.005*W,.009*W,'#e7ffcf7d',.4);
 }
 for(let i=0;i<7;i++){
  let r=(.06+.03*cos(9*i))*Math.min(W*1.21,H);
  ellipse((i-.45)*W/5,y,W*.173,r,grad(y-r,r,'#aaea72','#74d876'));
 }
 rect(0,y,W,H,grad(y,H-y,'#80cf51','#a2dd41','#deee58'));
 if(!menu){
  for(let j=0;j<3;j++){
   local(W*[.247,.594,.807][j],y+H*.023,Math.min(W,H)*[.00116,.00051,.00073][j],()=>{
    poly('#ffefbe',-26,0,-16,-65,16,-65,26,0);
    poly('#ff7650',-27,-61,0,-97,27,-61);
    rect(-6,-26,12,26,'#aa5428',5);
    local(0,-60,1,()=>{
     for(let i=0;i<4;i++){
      c.rotate(PI/2);
      rect(-2,-55,4,53,'#d48138');
      rect(-5,-57,15,36,'#fffde6',3);
      rect(-5,-53,15,6,'#ffb94c');
     }
     ellipse(0,0,7,7,'#c76034');
    },j+.64);
   });
  }
 }
 for(let i=0;i<15;i++){
  const x=(i-.3)*W/13,sz=(.159+.096*cos(i*8))*u;
  c.drawImage(art.tree,x-sz*90,y-171*sz+(menu?0:.02*H)+sin(i*4)*H*.006,180*sz,220*sz);
 }
 if(menu){
  const s=Math.min(W/670,H/650);
  balloon(W*(P?.075:.114),H*(P?.348:.138),s*1.05,'#ff7450',-.16);
  balloon(W*(P?.891:.832),H*(P?.308:.156),s*.83,'#ffad17',.16);
  if(!P)balloon(W*.899,H*.209,s*.46,'#fa7b99',.12);
  for(let d of [1,-1])bunting(d<0?W:0,y-H*.185,s*(P?.36:.83),d);
 }else{balloon(W*.19,H*.178,u*.83,'#ff7450',-.14);balloon(W*.85,H*.23,u*.54,'#ffa92d',.14)}
}
export function roadQuad(a,b,l,r,color){
 poly(color,a.x+a.w*l,a.y,a.x+a.w*r,a.y,b.x+b.w*r,b.y+.65,b.x+b.w*l,b.y+.65);
}
export function roadStrip(a,b,n){
 roadQuad(a,b,-1.08,1.08,n%2?'#ff6244':'#fffced');
 roadQuad(a,b,-1,1,n%2?'#ffcc80':'#ffcf85');
 for(let d of [-1,1]){
   roadQuad(a,b,.96*d,1*d,'#ffeaa8');
   if(n%3===0)roadQuad(a,b,.81*d,.832*d,'#fff4c0');
 }
}
export function checkers(a,b,n){
 for(let i=-12;i<12;i++)roadQuad(a,b,i/12,(i+1)/12,(i+n)%2?'#88412d':'#fffced');
}
export function drawTree(x,y,size){c.drawImage(art.tree,x-size*.45,y-size*1.01,size*.9,size*1.10)}
export function flowers(x,y,s){c.drawImage(art.flower,x-32*s,y-21*s,64*s,28*s)}
function plaza(){
 const y=H*(P?.427:.41),half=Math.max(W*.85,H*.963);
 function proj(t){return {x:W*.5+sin(t*6)*W*.035,w:half*(.098+t),y:y+H*.62*t}}
 const road=grad(y,H-y,'#ffbb70','#ffd586','#ffb95c');
 for(let j=0;j<16;j++){
   const a=proj((j/16)**2),b=proj(((j+1)/16)**2);
   for(let d of [-1,1]){
    const x=b.x+d*b.w*1.16,r=(b.y-y)/H+.035;
    for(let k of [0,1]){
      let t=(b.w*.065),z=(a.w*.065);
      poly('#fff3cd',a.x+d*a.w*1.16,a.y-z*(1+k*1.4),x,b.y-t*(1+k*1.4),x,b.y-t*(1.6+k*1.4),a.x+d*a.w*1.16,a.y-z*(1.6+k*1.4));
    }
    rect(x-b.w*.026,b.y-b.w*.24,b.w*.052,b.w*.24,grad(b.y-b.w*.24,b.w*.24,'#ffffeb','#ffe3a6'),b.w*.026);
    if(j%3===1)drawTree(b.x+d*b.w*1.59,b.y-b.w*.06,b.w*(j%2?.72:.48));
    flowers(x+d*b.w*.13,b.y,b.w*.005);
   }
   roadQuad(a,b,-1.077,1.077,j%2?'#ff644d':'#fffef3');
   roadQuad(a,{...b,y:b.y+1.3},-1.005,1.005,road);
   for(let d of [-1,1])roadQuad(a,b,.95*d,.97*d,'#fff1bd');
 }
 for(let i=0;i<3;i++)checkers(proj(.3+.033*i),proj(.333+.033*i),i);
 for(let i=0;i<230;i++){
   let t=(i*.618)%1,p=proj(t);
   ellipse(p.x+p.w*.91*sin(17*i),p.y,(1+t)*S*.003,t*S*.002,i%2?'#fff4c76e':'#dc762739');
 }
}
function flag(dir){
 local(dir*181,-43,1,()=>{
  line('white',15,0,0,0,-81);line(ink,8,0,0,0,-81);ellipse(0,-81,6,6,'#ff9731');
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   let x=j*13,y=i*13-77,b=8*sin(j*1.16),d=8*sin((j+1)*1.16);
   poly((i+j)%2?'#fffafa':'#4d3032',x,y+b,x+13.4,y+d,x+13.4,y+13.4+d,x,y+13.4+b);
  }
 },dir*.53,dir);
}
function logo(){
 for(let d of [-1,1])flag(d);
 const words=['キイロイトリの','コインレース'];
 for(let [weight,col,down] of [[.34,ink,6],[.33,ink,0],[.248,'#fffbe1',0],[.113,'#702b13',0],[.033,'fill',0]]){
  words.forEach((txt,j)=>{
   const size=j?86:51;
   [...txt].forEach((ch,i)=>{
    let v=i-(txt.length-1)/2;
    let x=v*size*.991,y=(j?26:-62)+v*v*(j?2.4:1.6)+down;
    local(x,y,1,()=>{
      const fill=col==='fill'?j?grad(-42,79,'#ff9741','#ff5d26','#f8321c'):grad(-42,80,'#fff77a','#ffdf22','#ffae09'):col;
      label(ch,0,0,size,fill,fill,weight,'Pop');
    },v*.048+(i%2?-.035:.033));
   });
  });
 }
}
function menuBackground(){
 scenery(true);plaza();
 // Leave a row for the name above the rear kart and keep flags below the buttons.
 const lw=Math.min(W*.951,P?Math.min(H*.55,Math.max(H*.35,(H*.274-64)/.345)):H*.806);
 const y=P?Math.max(Math.min(H*.208,H*.26-lw*.14),64+lw*.203):H*.19;
 local(W*.5,y,lw/600,logo,-.037);
}
export function resize(){
 W=innerWidth;H=innerHeight;S=Math.min(W,H);P=W/H<.91;D=Math.min(2,devicePixelRatio,Math.sqrt(3200000/W/H));
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 c=canvas.getContext('2d',{alpha:false});c.scale(D,D);c.lineJoin=c.lineCap='round';
 if(!art.coin){
  art.coin=layer(104,104,()=>local(52,52,1,copper),2);
  art.tree=layer(180,220,()=>local(90,202,1,tree),2);
  art.flower=layer(64,28,()=>{daisy(15,15,1.2);daisy(35,10,.9,'#ff9673');daisy(50,19,.69)});
  art.shadow=layer(160,40,()=>local(80,20,20,()=>{
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#62201db8');g.addColorStop(.65,'#8936138d');g.addColorStop(1,'#b0441200');ellipse(0,0,1,1,g);
  },0,4));
 }
 art.menu=layer(W,H,menuBackground,D);
 art.sky=layer(W,H,()=>scenery(false),D);
}
export function menu(t,names){
 c.drawImage(art.menu,0,0,W,H);
 let u=Math.min(W,H*1.53);
 // Keep the moving confetti behind the drivers, especially on narrow screens.
 for(let i=0;i<31;i++){
   const x=(i*.618+.04)%1,y=(i*.391+t*.048)%1;
   if(Math.abs(x-.5)<.16||y>.84||y<.1)continue;
   const r=S*(.006+.004*cos(i*9));
   local(W*x,H*y,r,()=>rect(-.5,-1,1,2,['#ff6a47','#ffdb27','#fffcee','#18cdbc','#ff8099'][i%5],.16),i+t);
 }
 const racers=P?[[3,.49,.465,.376,-1],[1,.192,.596,.429,-1],[2,.811,.606,.431,1],[0,.48,.737,.741,1]]:
 [[3,.843,.58,.293,1],[2,.702,.652,.352,1],[1,.26,.643,.344,-1],[0,.48,.734,.489,1]];
 for(let [i,x,y,size,d] of racers){
   const s=P?Math.min(W,H*.512)*size:Math.min(W/1.37,H)*size;
   const px=W/2+(x-.5)*u;
   for(let side of [-1,1])for(let k=0;k<5;k++){
    let v=(k*.19+t*1.28)%1;
    ellipse(px+(v*.32+.28)*s*side,H*y-s*(.055+.142*v),s*.062*(1-v),s*.049*(1-v),'#fffbe9c9');
   }
   racer(i,px,H*y,s,d,true,sin(t*5+i)*.004);
 }
 const coins=P?[[.13,.691,.083,-.31],[.907,.672,.068,.37],[.181,.323,.042,.29],[.798,.329,.048,-.22]]:
 [[.145,.716,.082,-.32],[.879,.754,.105,.28],[.072,.494,.046,.29],[.927,.436,.042,-.35],[.154,.315,.04,-.37],[.699,.799,.048,-.28]];
 for(let [x,y,r,a] of coins){
   const sz=S*r,tx=W*x,ty=H*y+sin(t*2.8+x*15)*sz*.084;
   shadow(tx,ty+sz*1.52,sz*.94,sz*.23);
   coin(tx,ty,sz,a,.86+.102*cos(t*2+x*17));
   star(tx-sz*.73,ty-sz*.64,sz*(.25+.1*sin(x*14+t*5)));
   star(tx+sz*.84,ty+sz*.36,sz*.18);
 }
 // The title names Kiiroitori. Keep the three other labels clear of faces.
 const fs=clamp(S*.031,10,22);
 for(const [i,x,y,size] of racers){
   if(!i)continue;
   const px=W/2+(x-.5)*u;
   const top=H*y-Math.min(W,H*.512)*size*[0,.922,.874,.825][i];
   const ty=P?top-fs*.86:H*y+fs*.9;
   const tx=px+(P?0:[0,-.02,.013,.023][i]*u);
   label(names[i],tx,ty+1.5,fs,ink,'#ad572b9c',.44);
   label(names[i],tx,ty,fs,ink,'#fffbe4',.37);
 }
}
export function finishScene(r){
 scenery(true);plaza();
 for(let j=0;j<100;j++){
  const x=((.102+j*.618)%1)*W,y=(.5+.49*sin(j*431.7))*H;
  local(x,y,S*.009,()=>rect(-.5,-1.3,1,2.6,['#ff6a47','#ffdb27','#fffcee','#18cdbc','#ff8099'][j%5],.16),j*.5);
 }
 if(W/H>1.35){
  for(let [x,d] of [[.16,-1],[.84,1]]){
   const size=Math.min(W*.295,H*.52);
   const index=d<0?0:(r.rank===1?3:r.cars.find(a=>a.finish)?.i||2);
   racer(index,W*x,H*.78,size,d,true);
   coin(W*x,H*.198,H*.077,d*.31);
   star(W*x-.057*H,.15*H,.03*H);
  }
 }
}
