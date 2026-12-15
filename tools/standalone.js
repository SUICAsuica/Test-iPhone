// Portable preview of the bundled MP3 version, without a local web server.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const read=file=>readFileSync('dist/'+file,'utf8');
const chunks=JSON.parse(read('parts.json'));
const bytes=path=>Buffer.concat((chunks[path]??[path]).map(file=>readFileSync('dist/'+file)));
const encoded=path=>'data:'+(path.endsWith('mp3')?'audio/mpeg':path.endsWith('woff2')?'font/woff2':'image/webp')+';base64,'+bytes(path).toString('base64');
const pictures=Object.fromEntries(readdirSync('dist/art').filter(s=>s.endsWith('.webp')).map(s=>[s.slice(0,-5),encoded('art/'+s)]));
const files=JSON.parse(read('audio/assets.json'));
const media=Object.fromEntries(['art/yaw.webp',...files.map(f=>'audio/'+f)].map(path=>[path,[encoded(path)]]));
let code=['media','paint','audio','race','track','game'].map(name=>read(name+'.js').replace(/^import .*$/mg,'').replace(/^export /mg,'')).join('\n');
code=code.replace("a.src='art/'+f+i+'.webp'","a.src=pictures[f+i]")
 .replace(/^const mediaIndex=fetch.*$/m,()=> 'const mediaIndex=Promise.resolve('+JSON.stringify(media)+');')
 .replace(/^const files=fetch.*$/m,()=> 'const files=Promise.resolve('+JSON.stringify(files)+');');
const css=read('game.css').replace(/art\/[\w-]+\.woff2/g,encoded);
const licenses=['mochiy-pop-one','m-plus-rounded-1c'].map(n=>read('art/'+n+'-LICENSE.txt')).join('\n');
const html=read('index.html')
 .replaceAll('art/face0.webp',pictures.face0)
 .replace('<link rel="stylesheet" href="game.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="game.js"></script>',()=>'<script type="module">const pictures='+JSON.stringify(pictures)+';\n'+code+'</script>\n<template>'+licenses.replaceAll('<','&lt;')+'</template>');
writeFileSync('piyotto.html',html);
