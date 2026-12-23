import numpy as np,cv2
from PIL import Image
D='/home/claude/dl/walls/';OUT='/home/claude/game/src/assets/'
def go(name,d,n,s=1024):
    a=np.array(Image.open(D+d).convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255;q=np.array(Image.open(D+n).convert('RGB').resize((s,s),Image.LANCZOS))
    l=(a**2.2)@np.array([.3,.59,.11],np.float32);b=np.tile(l,(3,3));b=cv2.GaussianBlur(b,(0,0),90)[s:2*s,s:2*s];r=np.clip(l/b*.5,0,1);Image.fromarray(np.dstack([np.round(r*255).astype(np.uint8),q[...,0],q[...,1]])).save(OUT+name+'.webp',quality=88,method=6);print(name,r.std(),__import__('os').path.getsize(OUT+name+'.webp')>>10)
go('g_plaster','c/beige_wall_002/1k/beige_wall_002_diff_1k.jpg','c/beige_wall_002/1k/beige_wall_002_nor_gl_1k.jpg',768)
go('g_tiles','stone/floor_tiles_04/1k/floor_tiles_04_diff_1k.jpg','stone/floor_tiles_04/1k/floor_tiles_04_nor_gl_1k.jpg',1024)
go('g_wood','wood/dark_wood/1k/dark_wood_diff_1k.jpg','wood/dark_wood/1k/dark_wood_nor_gl_1k.jpg',512)
