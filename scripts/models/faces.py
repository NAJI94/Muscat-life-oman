# one small picture of every face for the list in the maker: src/assets/faces.webp, women above, 8 a row. Run beside bg.py of scripts/check after any change to the heads
from bg import *
import io,numpy as np
from PIL import Image
S=144;W=Image.new('RGB',(S*8,S*10))
for f in(1,0):
  with game(480,480) as pg:
    pg.evaluate("f=>{const m=__ML;m.who([{key:'zz'+f,name:f?'مريم':'سالم',f,skin:0,trait:'drive',ses:null}]);m.begin(true);m.setQ?.('high');m.S().vo=0;m.maker(1);}",f);pg.wait_for_timeout(700)
    pg.add_style_tag(content='#tuBox{left:0!important;right:0!important;width:0!important;padding:0!important;border:0!important;overflow:hidden;opacity:0}#tune header,#notes{opacity:0!important}')
    L=pg.evaluate("__ML.salonX.state.faces")
    for i,k in enumerate(L):
        pg.evaluate("([k,f])=>{const m=__ML,s=m.salonX;document.querySelector('#tuTabs [data-t=face]').click();s.state.now={...s.state.now,tn:'#b5835d',beard:'none',hat:'none',hair:'crop'};document.querySelector(`#tuPane [data-v='${k}']`).click()}",[k,f]);pg.wait_for_timeout(700)
        pg.evaluate("f=>{const m=__ML;for(let t=0;t<9;t++){for(let i=0;i<30;i++)m.tick(.033)}m.salonX.zoom(f?.70:.70);m.tick(.001);m.render()}",f)
        best=None
        for t in range(4):
            im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');e=im.crop((170,190,310,265)).convert('L')
            q=np.asarray(e,float);v=np.abs(np.diff(q,axis=1)).sum()
            if best is None or v>best[0]:best=(v,im)
            pg.evaluate("()=>{const m=__ML;for(let i=0;i<9;i++)m.tick(.033);m.render()}")
        im=best[1];c=(240,275 if f else 226);h=128 if f else 140;im=im.crop((c[0]-h,c[1]-h,c[0]+h,c[1]+h));W.paste(im.resize((S,S),Image.LANCZOS),(i%8*S,(i//8+(0 if f else 6))*S))
    print(f,len(L))
W.save('mk/faces.png');W.save('/home/claude/game/src/assets/faces.webp',quality=82,method=6)
