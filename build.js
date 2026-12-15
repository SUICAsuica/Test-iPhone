import {cpSync,mkdirSync,readdirSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const limit=85_000, chunkSize=63_000;
const parts={};
const files=readdirSync('audio').filter(file=>/^(bgm|coin|boost|count|go|finish|bump|lap|spin|button|drift)\.mp3$/.test(file)).sort();

// Clean only generated output so old full-size files and retired parts never ship.
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/audio',{recursive:true});
cpSync('src','dist',{recursive:true,filter:file=>file!=='src/art/yaw.webp'});

function bundle(path,source){
 const bytes=readFileSync(source);
 if(bytes.length<=limit){
  writeFileSync('dist/'+path,bytes);
  return;
 }
 // Keep each transport payload small even after base64 expansion. Never re-encode the media.
 const stamp=createHash('sha256').update(bytes).digest('hex').slice(0,12);
 const paths=parts[path]=[];
 for(let offset=0;offset<bytes.length;offset+=chunkSize){
  const part=path+'.'+stamp+'.'+String(paths.length).padStart(3,'0')+'.bin';
  writeFileSync('dist/'+part,bytes.subarray(offset,offset+chunkSize));
  paths.push(part);
 }
 const rebuilt=Buffer.concat(paths.map(p=>readFileSync('dist/'+p)));
 if(!rebuilt.equals(bytes))throw Error('Part verification failed for '+path);
 console.log(path,bytes.length,'bytes in',paths.length,'parts, byte-for-byte match');
}
bundle('art/yaw.webp','src/art/yaw.webp');
for(const f of files)bundle('audio/'+f,'audio/'+f);
writeFileSync('dist/audio/assets.json',JSON.stringify(files));
writeFileSync('dist/parts.json',JSON.stringify(parts));

const inventory=readdirSync('dist',{recursive:true}).sort().flatMap(path=>{
 const stat=statSync('dist/'+path);
 return stat.isFile()?[{path,bytes:stat.size}]:[];
});
writeFileSync('dist-sizes.tsv','path\tbytes\n'+inventory.map(f=>f.path+'\t'+f.bytes+'\n').join(''));
for(const {path,bytes} of inventory){
 if(bytes>limit)throw Error(path+' exceeds '+limit+' bytes: '+bytes);
}
console.log('Checked',inventory.length,'files. Largest:',Math.max(...inventory.map(f=>f.bytes)),'bytes.');
