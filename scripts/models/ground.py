import numpy as np,cv2
from PIL import Image
D='/home/claude/dl/ph/';OUT='/home/claude/game/src/assets/'
def go(name,d,n,s=1024):
    a=np.array(Image.open(D+d).convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255;q=np.array(Image.open(D+n).convert('RGB').resize((s,s),Image.LANCZOS))
    l=(a**2.2)@np.array([.3,.59,.11],np.float32);b=np.tile(l,(3,3));b=cv2.GaussianBlur(b,(0,0),90)[s:2*s,s:2*s];r=np.clip(l/b*.5,0,1);Image.fromarray(np.dstack([np.round(r*255).astype(np.uint8),q[...,0],q[...,1]])).save(OUT+name+'.webp',quality=88,method=6);print(name,r.std(),__import__('os').path.getsize(OUT+name+'.webp')>>10)
go('g_asphalt','BuCia/3godot/assets/3d/polyhaven/textures/asphalt_02/asphalt_02_diff_1k.jpg','BuCia/3godot/assets/3d/polyhaven/textures/asphalt_02/asphalt_02_nor_gl_1k.jpg')
go('g_sand','toonlab/public/water-lab/cc0/polyhaven/coast-sand-01-diff-1k.jpg','toonlab/public/water-lab/cc0/polyhaven/coast-sand-01-nor-gl-1k.jpg')
go('g_pave','BuCia/3godot/assets/3d/polyhaven/textures/pavement_02/pavement_02_diff_1k.jpg','BuCia/3godot/assets/3d/polyhaven/textures/pavement_02/pavement_02_nor_gl_1k.jpg',512)
