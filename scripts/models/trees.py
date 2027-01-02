# Poly Haven trees (CC0) made light: real trunk, and foliage cards baked from the real leaves cluster by cluster
import fu1,fu2,numpy as np,json,struct,ctypes,cv2,sys,soft
from comp import comps
from PIL import Image
from scipy.cluster.vq import kmeans2
from scipy.spatial import cKDTree
fu1.D='';N='/home/claude/dl/nat/';OUT='/home/claude/game/src/assets/';P=ctypes.c_void_p
rng=np.random.default_rng(5);TS=256
def rast(tris,uvs,imgs,H,W,shade):
    O=np.zeros((H,W,3),np.uint8);Z=np.full((H,W),-1e9,np.float32)
    for S,U,T,sh in zip(tris,uvs,imgs,shade):
        if not len(S):continue
        S=np.ascontiguousarray(S.reshape(-1,9),np.float32);U=np.ascontiguousarray(U.reshape(-1,6),np.float32);n=np.zeros((len(S),9),np.float32);n[:,2::3]=np.asarray(sh)[:,None];t=np.array([1,1,1,1],np.float32)
        soft.L.ras(len(S),*[x.ctypes.data_as(P) for x in(S,U,n,T)],T.shape[1],T.shape[0],t.ctypes.data_as(P),W,H,O.ctypes.data_as(P),Z.ctypes.data_as(P))
    a=(Z>-1e8).astype(np.float32);return O,a
def finish(O,a,h,w):
    f=O.astype(np.float32)*a[...,None];f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA);al=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);c=f/np.maximum(al[...,None],1e-3);m=(al>.02).astype(np.float32)
    for _ in range(40):
        k=np.ones((3,3));ww=cv2.filter2D(m,-1,k);v=cv2.filter2D(c*m[...,None],-1,k);q=(m<.5)&(ww>.5);c[q]=(v/np.maximum(ww,1)[...,None])[q];m[q]=1
    c[m<.5]=c[al>.3].mean(0);return np.dstack([c,np.clip(al*1.35,0,1)*255]).clip(0,255).astype(np.uint8)
def tex(f,key):
    a=np.array(Image.open(f).convert('RGB'));al=np.where(a.max(-1)>26,255,0).astype(np.uint8) if key else np.full(a.shape[:2],255,np.uint8);return np.ascontiguousarray(np.dstack([a,al]))
def crown(sets,K,cards,size,tint,tiles=8):
    # sets: (tri corner positions, uv, image, isleaf)
    C=np.concatenate([s[0].mean(1) for s in sets if s[3]]);samp=C[rng.choice(len(C),min(len(C),40000),False)];cen,lab=kmeans2(samp,K,minit='++',seed=3,iter=25);lab=cKDTree(cen).query(C)[1];cnt=np.bincount(lab,minlength=K);R=np.array([np.percentile(np.linalg.norm(C[lab==k]-cen[k],axis=1),96) if cnt[k]>10 else 0 for k in range(K)]);good=np.where(cnt>cnt.max()*.06)[0]
    dens=cnt/np.maximum(R,1e-3)**2;pick=good[np.argsort(-dens[good])][:max(tiles*2,1)][::2][:tiles];mid=np.array([np.median(C[:,0]),np.percentile(C[:,1],30),np.median(C[:,2])]);A=np.zeros((TS*2,TS*4,4),np.uint8);rad=float(np.median(R[good]))*1.12
    for j,k in enumerate(pick):
        d=cen[k]-mid;d=d/np.linalg.norm(d);up=np.array([0,1,0]);x=np.cross(up,d);x/=np.linalg.norm(x);y=np.cross(d,x);r=R[k]*1.06;px=TS*4;T,U,I,S=[],[],[],[]
        for tri,uv,im,leaf in sets:
            c=tri.mean(1);w=c-cen[k];h=np.arctan2(w@y,w@x);m=np.linalg.norm(w,axis=1)<r*(.82+.1*np.sin(h*5+j)+.08*np.sin(h*11+2*j))*(1 if leaf else .9);q=tri[m]-cen[k];v=np.stack([px/2+q@x/r*px/2,px/2-q@y/r*px/2,q@d/r*px/2],-1);T.append(v);U.append(uv[m]);I.append(im);S.append(.5+.55*np.clip((c[m]-cen[k])@d/r*.5+.5,0,1)*(1 if leaf else .7))
        O,a=rast(T,U,I,px,px,S);A[(j//4)*TS:(j//4+1)*TS,(j%4)*TS:(j%4+1)*TS]=finish(O,a,TS,TS)
    V,No,Uv,Ix=[],[],[],[]
    for k in good:
        for q in range(cards):
            d=cen[k]-mid;d=d/np.linalg.norm(d);n=d*(.9 if q==0 else .25)+rng.normal(size=3)*(.35 if q==0 else 1);n/=np.linalg.norm(n);x=np.cross([0,1,0],n);x/=np.linalg.norm(x);y=np.cross(n,x);t=rng.uniform(-.5,.5);x,y=x*np.cos(t)+y*np.sin(t),y*np.cos(t)-x*np.sin(t);r=max(R[k],rad*.7)*size*rng.uniform(.95,1.12);j=rng.integers(len(pick));fl=rng.integers(2);u0,v0=(j%4)/4,(j//4)/2;e=.004;c=cen[k];b=len(V)
            for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):V.append(c+x*sx*r+y*sy*r);No.append(d*.8+np.array([0,.35,0])+(x*sx+y*sy)*.3);Uv.append([u0+(e if (sx<0)!=fl else .25-e),v0+(.5-e if sy<0 else e)])
            Ix+=[[b,b+1,b+2],[b,b+2,b+3]]
    No=np.array(No);No/=np.linalg.norm(No,axis=1,keepdims=True);return A,(np.array(V),No,np.array(Uv),np.array(Ix))
def far(sets,cy,span):
    px=1024;T,U,I,S=[],[],[],[]
    for tri,uv,im,leaf in sets:
        c=tri.mean(1);z=c[:,2];v=np.stack([px/2+tri[...,0]*px/span,px/2-(tri[...,1]-cy)*px/span,tri[...,2]*px/span],-1);T.append(v);U.append(uv);I.append(im);S.append(.35+.65*np.clip((z-z.min())/(np.ptp(z)+1e-6)*.6+(c[:,1]-cy)/span*.8+.3,0,1))
    return finish(*rast(T,U,I,px,px,S),256,256)
def build(id,d,trunk,leaves,twigs,wood,K,cards,size,only=None,H=None):
    fu1.M[id]=N+d;_,O,ms=fu1.load(id);T={}
    for i,m in enumerate(ms):T[i]=tex(N+d+'/'+m['diff'],ms[i]['alpha']=='BLEND')
    if only is not None:O=[o for o in O if o[0]==only]
    V=np.concatenate([o[2] for o in O]);tr=[o for o in O if ms[o[1]]['name']==trunk];b=np.concatenate([o[2] for o in tr]);foot=b[b[:,1]<b[:,1].min()+.12].mean(0);sh=np.array([foot[0],max(0,b[:,1].min()+.02),foot[2]]);k=H/(V[:,1].max()-sh[1])
    fl=lambda uv:np.c_[uv[:,0],1-uv[:,1]]
    sets=[]
    for o in O:
        nm=ms[o[1]]['name'];p=(o[2]-sh)*k;sets.append((p[o[5]].astype(np.float32),fl(o[4])[o[5]].astype(np.float32),T[o[1]],nm in leaves))
    A,L=crown([s for s,o in zip(sets,O) if ms[o[1]]['name']!=trunk or not leaves],K,cards,size,1)
    W=[]
    for nm,n in wood:
        for o in O:
            if ms[o[1]]['name']==nm:
                p,nn,uv,ix=(o[2]-sh)*k,o[3],o[4],o[5]
                if nm!=trunk:
                    c=comps(p.astype(np.float32),ix);u,q=np.unique(c,return_counts=True);keep=u[np.argsort(-q)[:14]];ix=ix[np.isin(c,keep)]
                W.append((*fu2.simp(p,nn,uv,ix,n),o[1]))
    V=np.concatenate([s[0].reshape(-1,3) for s in sets]);span=max(np.ptp(V[:,1]),2*np.abs(V[:,[0,2]]).max())*1.02;F=far(sets,span/2-.02,span)
    return dict(id=id,leaf=A,cards=L,wood=W,T=T,far=F,span=span,H=H)
def show(R,f):
    rows=[]
    for r in R:
        v=lambda uv:np.c_[uv[:,0],1-uv[:,1]].astype(np.float32);pa=[(w[0].astype(np.float32),v(w[2]),w[3],r['T'][w[4]],(1.1,)*3) for w in r['wood']]+[(r['cards'][0].astype(np.float32),v(r['cards'][2]),r['cards'][3],r['leaf'],(1.25,)*3)]
        q=np.where(r['far'][...,3:]>100,r['far'][...,:3],150).astype(np.uint8);l=np.where(r['leaf'][...,3:]>100,r['leaf'][...,:3],150).astype(np.uint8);rows.append([soft.view(pa,.0,r['span']/2,r['span'],440,440),soft.view(pa,1.4,r['span']/2,r['span'],440,440),cv2.resize(q,(440,440)),cv2.resize(l,(880,440))]);print(r['id'],'wood',[len(w[3]) for w in r['wood']],'cards',len(r['cards'][3]),'span',round(r['span'],2))
    soft.sheet(rows,f)
if __name__=='__main__':
    if len(sys.argv)>1:
        def pink(a):
            f=a.astype(np.float32);h,w=a.shape[:2];n=cv2.GaussianBlur(rng.random((h,w)).astype(np.float32),(0,0),7);n=(n-n.mean())/n.std();l=f[...,:3].max(-1)/255;m=(np.clip((n+.75)*2.2,0,1)*(cv2.GaussianBlur(f[...,1]-f[...,0]*.97,(0,0),1.5)>0))[...,None];c=np.stack([l*1.75,l*.28,l*1.05],-1).clip(0,1)*255;f[...,:3]=f[...,:3]*(1-m)+c*m;return f.clip(0,255).astype(np.uint8)
        r=build('boug','n-2/island_tree_01/1k','island_tree_01',['island_tree_01_leaves'],[],[('island_tree_01',300),('island_tree_01_branches',260)],95,3,1.3,H=2.6);r['leaf']=pink(r['leaf']);r['far']=pink(r['far']);R=[r]
    else:
        R=[build('samr','n-5/tree_small_02/1k','tree_small_02_trunk',['tree_small_02_leaves'],[],[('tree_small_02_trunk',700),('tree_small_02_branches',500)],150,3,1.12,H=5.2),
       build('sidr','n-2/island_tree_01/1k','island_tree_01',['island_tree_01_leaves'],[],[('island_tree_01',650),('island_tree_01_branches',700)],150,3,1.15,H=5.6),
       build('bush','n-5/searsia_lucida/1k','searsia_lucida',['searsia_lucida_leaves'],[],[('searsia_lucida',220)],34,3,1.2,only='searsia_lucida_c_LOD0',H=1.6)]
    show(R,'/home/claude/t/trs.jpg')
    for r in R:
        lift=lambda a,k:np.dstack([np.clip(a[...,:3].astype(np.float32)*k,0,255),a[...,3:]]).astype(np.uint8);id=r['id'];G={'samr':(1.45,1.25,1.0),'sidr':(1.15,1.3,1.35),'bush':(1.1,1.12,1.0),'boug':(1.05,1.1,1.1)}[id]
        Image.fromarray(lift(r['leaf'],np.array(G))).save(OUT+id+'leaf.webp',quality=82,method=6,exact=True);Image.fromarray(lift(r['far'],np.array(G)*1.12)).save(OUT+id+'far.webp',quality=82,method=6,exact=True)
        n=len(r['wood']);S=512 if id not in('bush','boug') else 256;W=Image.new('RGB',(S*n,S));tv,tn,tu,ti,o=[],[],[],[],0;mv=[]
        for j,(v,nn,uv,ix,m) in enumerate(r['wood']):
            im=Image.fromarray(r['T'][m][...,:3]);im=im.crop((im.size[0]*2//3,0,im.size[0],im.size[1])) if id=='bush' else im;W.paste(im.resize((S,S),Image.LANCZOS),(j*S,0));f=uv[ix];f=f-np.floor(f.min(1,keepdims=True)+1e-3);f=np.clip(f,.004,.996)
            if id=='bush':f[...,0]=np.clip((f[...,0]-2/3)*3,.01,.99)
            f[...,0]=(f[...,0]+j)/n;k=len(ix)*3;tv.append(v[ix].reshape(-1,3));tn.append(nn[ix].reshape(-1,3));tu.append(f.reshape(-1,2));ti.append(np.arange(k).reshape(-1,3)+o);o+=k
        W.save(OUT+id+'wood.webp',quality=80,method=6);w=[np.concatenate(x) for x in(tv,tn,tu,ti)];q=np.c_[np.round(w[0]*1e4),np.round(w[2]*4096),np.round(w[1]*30)].astype(int);_,a,b=np.unique(q,axis=0,return_index=True,return_inverse=True);w=[w[0][a],w[1][a],w[2][a],b.ravel()[w[3]]]
        c=r['cards'];V,Nn,U,I=c;Q=len(V)//4;one=np.arange(0,Q,3);vi=(one[:,None]*4+np.arange(4)).ravel();V1=V[vi].reshape(-1,4,3);V1=(V1-V1.mean(1,keepdims=True))*1.3+V1.mean(1,keepdims=True);I1=(np.arange(len(one))[:,None,None]*4+np.array([[0,1,2],[0,2,3]])).reshape(-1,3)
        parts=dict(t0=w,l0=c,t1=fu2.simp(*w,260 if id not in('bush','boug') else 60),l1=(V1.reshape(-1,3),Nn[vi],U[vi],I1));raw=bytearray();h={}
        for k,(v,n,uv,i) in parts.items():
            u,i=np.unique(i,return_inverse=True);v,n,uv=v[u].astype(np.float32),n[u],uv[u].astype(np.float32);e=dict(n=len(v),i=int(i.size),o=[])
            for b in(v.tobytes(),np.c_[np.round(np.clip(n,-1,1)*127),np.zeros(len(n))].astype('i1').tobytes(),uv.tobytes(),i.ravel().astype('<u2').tobytes()):
                while len(raw)%4:raw.append(0)
                e['o'].append(len(raw));raw+=b
            h[k]=e
        h['span']=round(float(r['span']),3);H=json.dumps(h,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(OUT+id+'.bin','wb').write(struct.pack('<I',len(H))+H+bytes(raw));import os;print(id,{k:(v['n'],v['i']//3) for k,v in h.items() if k!='span'},[os.path.getsize(OUT+id+x)>>10 for x in('.bin','leaf.webp','wood.webp','far.webp')])
