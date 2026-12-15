// Parts are byte ranges, not independent WebP images or MP3 tracks.
// Promise.all preserves file order even when the last request finishes first.
const mediaIndex=fetch('parts.json').then(r=>r.json());
export async function mediaBlob(path,type){
 const parts=(await mediaIndex)[path]??[path];
 const blobs=await Promise.all(parts.map(async url=>{
  const response=await fetch(url);
  if(!response.ok)throw Error('Cannot load '+path+' ('+response.status+')');
  return response.blob();
 }));
 return new Blob(blobs,{type});
}
