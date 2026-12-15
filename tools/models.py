"""Bake the karts once, then project the inked drivers at the matching angles."""
import hashlib, json, subprocess as sp
from pathlib import Path

cache = Path('tools/.scratch/karts') / hashlib.sha256(Path('tools/toys.cpp').read_bytes()).hexdigest()[:12]
cache.mkdir(parents=True, exist_ok=True)
sp.run(['g++','-O3','-ffast-math','-fopenmp','tools/toys.cpp','-lpng','-o','tools/render'],check=True)
frames=[]
def render(i,label,angle,size,spp):
    path=cache/f'{i}-{angle}-{size}-{spp}.png'
    if not path.exists():
        sp.run(['tools/render',str(i),str(angle),str(int(size*1.6)),str(spp),str(path)],check=True)
    frames.append(dict(i=i,label=label,angle=angle,size=size,path=str(path)))
    print(label,i,angle,flush=True)

for label,angle,res,spp in [('face',20,640,32),('back',180,352,20),('turn',159,352,20),('lean',170,352,20)]:
    for i in range(4):
        render(i,label,angle,res if i else int(res*1.4),spp)
for n in range(37):
    render(0,'yaw',180-n*5,320,12)
manifest=cache/'frames.json'
manifest.write_text(json.dumps(frames))
sp.run(['node','tools/bake.js',str(manifest)],check=True)
