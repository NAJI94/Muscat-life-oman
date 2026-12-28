from bg import *
import sys
from PIL import Image,ImageDraw
F=int(sys.argv[2]) if len(sys.argv)>2 else 0
S=sys.argv[1].split(',');A=[-.45,-1.57,2.5] if len(sys.argv)<4 else [float(v) for v in sys.argv[3].split('/')]
with game(460,460) as pg:
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.evaluate("f=>{const m=__ML;m.who([{key:'zz0',name:'سالم',f,skin:0,trait:'drive',ses:null}]);m.begin(true);m.setQ?.('high');m.maker(1)}",F);pg.add_style_tag(content='#tune header,#tuBox,#notes{opacity:0!important}');pg.wait_for_timeout(700);I=[]
    for s in S:
        pg.evaluate("([k,f])=>{const m=__ML,p=m.salonX.people[0];p.x=0;(f?__ML.dressWoman:__ML.dressMan)(p,f?{top:'d_abaya',bare:1,wh:k}:{top:'d_white',head:'none',beard:1,hair:k})}",[s,F]);pg.wait_for_timeout(1500)
        for a in A:
            pg.evaluate("""([a,f])=>{const m=__ML;for(let i=0;i<4;i++)m.tick(.033);const c=m.camera,y=f?1.6:1.70,d=f?1.5:1.0;c.clearViewOffset();c.aspect=1;c.fov=24;c.position.set(Math.sin(a)*d,y+.08,Math.cos(a)*d);c.lookAt(0,y-(f?.08:0),0);c.updateProjectionMatrix();c.updateMatrixWorld();m.render()}""",[a,F]);n=f'./hs_{len(I)}.png';pg.screenshot(path=n);I.append((n,s))
    print(er[:3],len(I))
N=6 if len(A)==3 else 4;W=Image.new('RGB',(330*N,330*((len(I)+N-1)//N)))
for i,(n,s) in enumerate(I):W.paste(Image.open(n).convert('RGB').resize((330,330)),(i%N*330,i//N*330));ImageDraw.Draw(W).text((i%N*330+5,i//N*330+5),s,fill='yellow')
W.save('./hs.png')
