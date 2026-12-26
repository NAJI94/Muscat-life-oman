# Safari blackens every pixel whose alpha is 0. Pictures that keep a mask in alpha are stored opaque: colour above, mask below.
import sys,os
from PIL import Image
for f in sys.argv[1:]:
    im=Image.open(f)
    if im.mode!='RGBA' or im.getchannel('A').getextrema()[0]==255:continue
    w,h=im.size;o=Image.new('RGB',(w,h*2));o.paste(Image.merge('RGB',im.split()[:3]),(0,0));a=im.getchannel('A');o.paste(Image.merge('RGB',(a,a,a)),(0,h))
    g=f[:-5]+'.s.webp';o.save(g,quality=91,method=6);print(os.path.basename(f)[:-5],os.path.getsize(f)//1024,os.path.getsize(g)//1024);os.remove(f)
