# Thinning a model can leave slivers open between its panels. This closes the small ones with the corners that are already there.
# python3 scripts/models/heal.py [names]  (no names: all; --dry only counts)
import json,struct,sys,glob,os
import numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/assets/cars/')
def loops(p,t):
    key={};w=np.zeros(len(p),int)
    for i,q in enumerate(map(tuple,p.tolist())):w[i]=key.setdefault(q,len(key))
    T=w[t];ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);N=len(key)
    E=np.concatenate([np.stack([T[ok][:,a],T[ok][:,b]],1) for a,b in((0,1),(1,2),(2,0))]);src=np.concatenate([np.stack([t[ok][:,a],t[ok][:,b]],1) for a,b in((0,1),(1,2),(2,0))])
    k=np.minimum(E[:,0],E[:,1])*N+np.maximum(E[:,0],E[:,1]);u,c=np.unique(k,return_counts=True);one=np.isin(k,u[c==1]);nx={}
    for (a,b),(sa,sb) in zip(E[one].tolist(),src[one].tolist()):nx.setdefault(a,[]).append((b,sa))
    out=[];seen=set()
    for a in list(nx):
        if a in seen:continue
        # walk; at a corner shared by several holes take the way that closes soonest
        path=[a];pos={a:0};cur=a
        while True:
            c=[q for q in nx.get(cur,[]) if (cur,q[0]) not in seen]
            if not c:break
            b=next((q for q in c if q[0] in pos),c[0]);seen.add((cur,b[0]))
            if b[0] in pos:
                L=path[pos[b[0]]:]
                out.append(L)
                for q in L[1:]:pos.pop(q,None)
                path=path[:pos[b[0]]+1];cur=b[0];continue
            path.append(b[0]);pos[b[0]]=len(path)-1;cur=b[0]
            if len(path)>400:break
    inv={}
    for i,q in enumerate(w):inv.setdefault(int(q),i)
    return out,inv
def tri(L,P):
    # ears with the best shape first
    L=L[::-1];R=[]
    while len(L)>3:
        b=None
        for i in range(len(L)):
            A,B,C=P[L[i-1]],P[L[i]],P[L[(i+1)%len(L)]];d=np.linalg.norm(A-C)
            if b is None or d<b[0]:b=(d,i)
        i=b[1];R.append((L[i-1],L[i],L[(i+1)%len(L)]));L.pop(i)
    R.append(tuple(L));return R
def heal(p,nrm,t,S):
    P=p/32767*S;new=[];n=0;area=0
    out,inv=loops(p,t)
    for L in out:
        if not 3<=len(L)<=18:continue
        Q=[inv[i] for i in L];X=P[Q];per=np.linalg.norm(X-np.roll(X,1,0),axis=1).sum()
        if per>.75:continue
        T=tri(Q,P);a=sum(np.linalg.norm(np.cross(P[b]-P[a],P[c]-P[a]))/2 for a,b,c in T)
        if a>.0016 and not(a<.005 and a/per**2<.012):continue
        if a<1e-8:continue
        new+=T;n+=1;area+=a
    return np.array(new,int).reshape(-1,3),n,area
def run(f,dry):
    b=open(f,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n;S=h.get('s') or 3.2;raw=bytearray();G={};msg=[]
    ks=sorted(h['g'],key=lambda k:h['g'][k][2])
    def put(x):
        while len(raw)%4:raw.append(0)
        i=len(raw);raw.extend(x);return i
    for k in ks:
        nv,ni,po,q,c,i,big,*uv=h['g'][k];P=np.frombuffer(b,'<i2',nv*3,o+po).reshape(-1,3);N=np.frombuffer(b,'i1',nv*3,o+q).reshape(-1,3);T=np.frombuffer(b,'<u4' if big else '<u2',ni,o+i).astype(int).reshape(-1,3)
        if k in('npaint','fpaint'):
            A,m,ar=heal(P.astype(float),N,T,S)
            if m:msg.append(f'{k}:{m}/{ar*1e4:.0f}cm2')
            T=np.concatenate([T,A])
        e=[nv,int(T.size),put(P.tobytes()),put(N.tobytes()),put(b[o+c:o+c+nv*3]),put(T.astype('<u4' if big else '<u2').tobytes()),big]
        if uv and uv[0] is not None:e.append(put(b[o+uv[0]:o+uv[0]+nv*8]))
        elif uv:e.append(uv[0])
        G[k]=e
    # anything else in the file, such as a picture, is kept as it is
    return h,G,raw,b,o,msg
if __name__=='__main__':
    dry='--dry' in sys.argv;A=[a for a in sys.argv[1:] if a[0]!='-'] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(D+'*.bin'))]
    for k in A:
        try:h,G,raw,b,o,msg=run(D+k+'.bin',dry)
        except Exception as e:print('skip',k,repr(e)[:80]);continue
        extra=[q for q in h if q not in('g',) and isinstance(h[q],(list,dict))]
        print(k,msg,extra if extra!=['pl'] else '')
        if not dry and msg:
            h['g']=G;H=json.dumps(h,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(D+k+'.bin','wb').write(struct.pack('<I',len(H))+H+bytes(raw))
