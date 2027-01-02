import glob,os
from PIL import Image
R='/home/claude/dl/pp/Microsoft-Rocketbox/Assets/Avatars/'
for f in glob.glob(R+'*/*/Textures/*color.tga')+glob.glob(R+'*/*/Textures/*normal.tga'):
    o='/home/claude/dl/pp/tx/'+os.path.basename(f)[:-4]+'.png'
    if not os.path.exists(o):
        im=Image.open(f);im=im.resize((1024,1024),Image.LANCZOS) if im.size[0]>1024 else im;im.save(o)
