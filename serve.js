import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
const types={'.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.json':'application/json','.svg':'image/svg+xml'};
const port=Number(process.env.PORT||4173);
export const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=resolve('dist',path==='/'?'index.html':'.'+path);
    if(!file.startsWith(resolve('dist')+'/')) throw Error();
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'text/plain','Cache-Control':'no-cache'});
    res.end(data);
  }catch{res.writeHead(404);res.end();}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
