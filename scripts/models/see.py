import numpy as np,sys
from PIL import Image
import soft
X='/home/claude/dl/pp/x2/';T='/home/claude/dl/pp/tx/'
def ld(n):
    d=np.load(X+n+'.npz');o={}
    for i,m in enumerate(d['mats']):
        t=d['ix'][d['m'][d['ix'][:,0]]==i];o[str(m).split('_',1)[1]]=(t,str(m))
    return d,o
def im(m):
    return np.array(Image.open(T+m+'_color.png').convert('RGBA'))
def parts(n,skip=('keffiyeh','opacity')):
    d,o=ld(n);r=[]
    for k,(t,m) in o.items():
        if k in skip:continue
        r.append((d['p'],d['uv'],t,im(m),(1,1,1)))
    return r
if __name__=='__main__':
    R=[]
    for n in sys.argv[2:]:
        P=parts(n);R.append([soft.view(P,0),soft.view(P,.8),soft.view(P,3.14),soft.view(P,0,1.62,.42),soft.view(P,.9,1.62,.42),soft.view(P,.3,.85,.6)])
    soft.sheet(R,sys.argv[1])
