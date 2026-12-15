"""Bake the drivers and 37 evenly spaced yaw angles from the same 3D scene."""
from PIL import Image
import subprocess as sp
import sys
sp.run(['g++','-O3','-ffast-math','-fopenmp','tools/toys.cpp','-lpng','-o','tools/render'],check=True)

def render(i,angle,size,spp):
    sp.run(['tools/render',str(i),str(angle),str(int(size*1.6)),str(spp),'tools/sample.png'],check=True)
    return Image.open('tools/sample.png').resize((size,size),Image.Resampling.LANCZOS)

for label,angle,res,spp in [('face',20,640,32),('back',180,352,20),('turn',159,352,20),('lean',170,352,20)]:
    for i in ([0] if '--bird' in sys.argv else range(4)):
        size=res if i else int(res*1.4)
        render(i,angle,size,spp).save(f'src/art/{label}{i}.webp',quality=94)
        print(label,i,flush=True)

# Half a turn covers both directions by symmetry. Pack tightly for one mobile decode.
side=320
atlas=Image.new('RGBA',(side*7,side*6))
for n in range(37):
    atlas.paste(render(0,180-n*5,side,12),(n%7*side,n//7*side))
    print('yaw',n*5,flush=True)
atlas.save('src/art/yaw.webp',quality=92)
