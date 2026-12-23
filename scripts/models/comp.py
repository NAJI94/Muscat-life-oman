import numpy as np,sys
from see import ld
def comps(p,t):
    k=np.round(p*2000).astype(int);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();n=inv.max()+1;lab=np.arange(n);f=inv[t]
    while 1:
        m=np.minimum(np.minimum(lab[f[:,0]],lab[f[:,1]]),lab[f[:,2]]);o=lab.copy()
        for c in range(3):np.minimum.at(lab,f[:,c],m)
        lab=lab[lab]
        if (o==lab).all():break
    return lab[f[:,0]]
if __name__=='__main__':
  for n in sys.argv[1:]:
    d,o=ld(n);p=d['p']
    for k,(t,m) in o.items():
        c=comps(p,t);print(n,k)
        for u in np.unique(c):
            q=t[c==u];v=p[np.unique(q)];print('   ',len(q),v.min(0).round(3),v.max(0).round(3))
