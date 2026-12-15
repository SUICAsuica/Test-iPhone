globalThis.document={querySelector:()=>({})};
globalThis.fetch=async()=>({json:()=>[]});
const {Race,items}=await import('../src/race.js');
for (const mode of ['auto','drive','right','basic']){
 const r=new Race;
 while(!r.done){
  const a=r.me;
  const o=items.filter(o=>o.z>a.z+.4&&o.z-a.z<16&&o.type!=='choc').sort((a,b)=>a.z-b.z)[0];
  const e=(o?o.x:0)-a.x-a.turn*.5;
  r.step(.01,mode==='auto'?0:mode==='right'?1:mode==='basic'?(r.t<.3?1:0):Math.abs(e)>.27?Math.sign(e):0);
 }
 console.log(mode,r.rank,r.t,r.coins,r.cars.map(a=>Math.round(a.z)));
}
