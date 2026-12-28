from bg import *
import sys
from PIL import Image,ImageDraw
# hair: grow.py h id ; beard: grow.py b style
k,ids=sys.argv[1],sys.argv[2].split(',');D=[0,12,27,45,75,120] if k=='h' else [.6,2,5,10,18,30,60]
with game(460,460) as pg:
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.evaluate("f=>{const m=__ML;m.who([{key:'zz0',name:'سالم',f:0,skin:0,trait:'drive',ses:null}]);m.begin(true);m.setQ?.('high');m.maker(1)}",0);pg.add_style_tag(content='#tune header,#tuBox,#notes{opacity:0!important}');pg.wait_for_timeout(700);I=[]
    for s in ids:
        for d in D:
            o={'top':'d_white','head':'none','beard':1,'hair':s,'gr':d} if k=='h' else {'top':'d_white','head':'none','beard':0 if d<.35 else .5 if d<1.2 else 1 if d<7 else 2 if d<18 else 3,'bd':d,'bs':s,'hair':'crop'}
            pg.evaluate("o=>{const m=__ML,p=m.salonX.people[0];p.x=0;m.dressMan(p,o)}",o);pg.wait_for_timeout(1300)
            for a in (-.45,-1.57):
                pg.evaluate("""a=>{const m=__ML;for(let i=0;i<4;i++)m.tick(.033);const c=m.camera,y=1.68,d=1.0;c.clearViewOffset();c.aspect=1;c.fov=24;c.position.set(Math.sin(a)*d,y+.05,Math.cos(a)*d);c.lookAt(0,y,0);c.updateProjectionMatrix();c.updateMatrixWorld();m.render()}""",a);n=f'./gw_{len(I)}.png';pg.screenshot(path=n);I.append((n,f'{s} {d}'))
    print(er[:3],len(I))
N=len(D)*2;C=min(N,14);w=160 if C>12 else 165;W=Image.new('RGB',(w*C,w*((len(I)+C-1)//C)))
for i,(n,s) in enumerate(I):W.paste(Image.open(n).convert('RGB').resize((w,w)),(i%C*w,i//C*w));ImageDraw.Draw(W).text((i%C*w+3,i//C*w+3),s,fill='yellow')
W.save('./grow.png')
