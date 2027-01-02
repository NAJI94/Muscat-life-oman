# fit Google's GNM head (Apache 2.0) to each head of the game, and look at how well it sits
import numpy as np,struct,json,sys
from scipy.spatial import cKDTree
F='/home/claude/gnmw/orig/';G=np.load('/home/claude/gnmh.npz');gn=[str(x) for x in G['gn']];grp=lambda n:G['g'][gn.index(n)]>.5
V0=G['v'].astype(float);IB=G['idb'][:170].astype(float);T=G['t']
LM=[]
for l in open('/home/claude/google/gnm/gnm/shape/data/landmarks/head_sparse_68.txt'):
    a=l.split()
    if len(a)>=6:LM.append(([int(a[0]),int(a[2]),int(a[4])],[float(a[1]),float(a[3]),float(a[5])]))
def lm(v):return np.array([np.dot(w,v[i]) for i,w in LM])
def load(n):
    b=open(F+n+'.bin','rb').read();L=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+L]);o=4+L;N=h['n']
    p=np.frombuffer(b,'<i2',N*3,o).reshape(-1,3)/32767*h['s'];o+=N*6;uv=np.frombuffer(b,'<u2',N*2,o).reshape(-1,2)/65535;o+=N*4;si=np.frombuffer(b,'u1',N*4,o).reshape(-1,4);o+=N*4;sw=np.frombuffer(b,'u1',N*4,o).reshape(-1,4)/255.;o+=N*4;t=np.frombuffer(b,'<u2',h['t'],o).reshape(-1,3)
    return h,p.astype(float),uv,si,sw,t
def nrm(v,t):
    f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v)
    for k in range(3):np.add.at(n,t[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
if __name__=='__main__':
    print(len(LM));print(lm(V0)[[8,30,33,36,39,42,45,48,54,51,57]].round(4))
    for n in sys.argv[1:]:
        h,p,uv,si,sw,t=load(n);print(n,h['n'],len(t),{k:h[k] for k in h if k not in('Jh','n','t')},'eyes',h['Jh'][17],h['Jh'][18],'jaw',h['Jh'][16],h['Jh'][22],h['Jh'][23]);ax=np.abs(p[:,0]);f=p[(ax<.012)&(p[:,2]>.05)];ey=h['Jh'][17][1];q=f[np.argsort(-f[:,2])[:3]];print(' nose',q.round(3).tolist(),'bbox',p.min(0).round(3),p.max(0).round(3))
