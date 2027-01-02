from run import *
from PIL import Image
with game(430,932,mobile=True) as pg:
    er=[];pg.on('console',lambda m:er.append(m.text[:200]) if 'hader' in m.text and 'arallel' not in m.text else None)
    pg.evaluate("()=>{const m=__ML;m.begin(true);m.setQ('high');document.querySelector('#hud').style.opacity=0;const q=m.near(m.HOME.x,m.HOME.z,['street']);m.put(q.x,q.z,Math.atan2(q.dx,q.dz));m.G.hour=14;m.G.cam.yaw=Math.atan2(q.dx,q.dz)+.5;for(let i=0;i<60;i++)m.tick(.033)}");pg.wait_for_timeout(6000)
    for o in(1,0):
        pg.evaluate("o=>{const m=__ML;m.post.old=!!o;m.post.setSamples(2);m.post.k=1;m.post.setSamples(2);m.render()}",o);pg.screenshot(path=f'mk/jag{o}.png')
    print(er)
A=[Image.open(f'mk/jag{o}.png').convert('RGB').crop((100,330,300,530)).resize((900,900),0) for o in(1,0)]
W=Image.new('RGB',(1810,900));W.paste(A[0],(0,0));W.paste(A[1],(910,0));W.save('mk/jag.png')
