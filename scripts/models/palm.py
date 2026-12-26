# date palm by evolveduk (CC BY 4.0): one trunk and one leaf mesh for near, a lighter crown for further, a picture for far away
import fu1,fu2,numpy as np,json,struct,ctypes,cv2,os,soft
from comp import comps
from PIL import Image
fu1.M['palm']='palm';d,O,ms=fu1.load('palm');OUT='/home/claude/game/src/assets/'
T=[Image.open(d+'/'+m['diff']).convert('RGBA') for m in ms];L=[o for o in O if o[1]!=0];tr=[o for o in O if o[1]==0][0]
# leaf atlas: frond on the left, stalks and husk on the right
A=Image.new('RGBA',(1024,512));A.paste(T[1].resize((512,512)),(0,0));A.paste(T[2].resize((480,512)),(512,0));A.paste(T[3].resize((32,512)),(992,0))
a=np.array(A).astype(np.float32);al=a[...,3:]/255;rgb=a[...,:3];w=(al>.5).astype(np.float32)
for _ in range(24):
    k=np.ones((3,3));ww=cv2.filter2D(w[...,0],-1,k)[...,None];v=cv2.filter2D(rgb*w,-1,k);n=(w<.5)&(ww>.5);rgb=np.where(n,v/np.maximum(ww,1),rgb);w=np.where(n,1,w)
# fronds a little livelier than the source
g=rgb.copy();m=(rgb[...,1]>rgb[...,0]*1.0);g[m]=np.clip(rgb[m]*[1.5,1.32,1.12]+[6,6,2],0,255);A=np.dstack([g,a[...,3]]).astype(np.uint8);Image.fromarray(A).save(OUT+'palmleaf.webp',quality=86,method=6,exact=True)
t=T[0].convert('RGB');t.save(OUT+'palmwood.webp',quality=84,method=6)
MAP={1:(0,.5),2:(.5,480/1024),3:(992/1024,32/1024)};V,N,U,I=[],[],[],[];off=0
for o in L:
    p,nn,uv,ix=o[2],o[3],o[4].copy(),o[5];q=uv[ix];s=np.floor(q[...,1].min(1)+1e-3);q=q.copy();q[...,1]-=s[:,None];q=np.clip(q,.002,.998)
    if o[1]==1:q[...,0]=np.clip(q[...,0],.02,.965)
    x0,w0=MAP[o[1]];q[...,0]=x0+q[...,0]*w0
    V.append(p[ix].reshape(-1,3));N.append(nn[ix].reshape(-1,3));U.append(q.reshape(-1,2));I.append(np.arange(len(ix)*3).reshape(-1,3)+off);off+=len(ix)*3
V,N,U,I=map(np.concatenate,(V,N,U,I))
def weld(V,N,U,I):
    k=np.c_[np.round(V*2e3),np.round(U*4096),np.round(N*20)].astype(int);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();return V[ix],N[ix],U[ix],inv[I]
V,N,U,I=weld(V,N,U,I);C=comps(V.astype(np.float32),I);u,c=np.unique(C,return_counts=True);print('pieces',len(u),sorted(c)[-12:],len(I))
parts={}
def put(name,V,N,U,I):
    u,i=np.unique(I,return_inverse=True);parts[name]=(V[u].astype(np.float32),N[u].astype(np.float32),U[u].astype(np.float32),i.reshape(-1,3));print(name,len(u),len(I))
TV,TN,TU,TI=tr[2],tr[3],tr[4],tr[5]
# straighten the foot onto the origin
c0=TV[TV[:,1]<.1].mean(0);sh=np.array([c0[0],0,c0[2]]);TV=TV-sh;V=V-sh
put('t0',TV,TN,TU,TI);put('l0',V,N,U,I)
tv,tn,tu,ti=fu2.simp(TV,TN,TU,TI,130);put('t1',tv,tn,tu,ti)
# every frond again as a strip of a few wide leaves, sampled from the full one across its own picture
from scipy.interpolate import LinearNDInterpolator as LI,NearestNDInterpolator as NI
sv,sn,su,si,so=[],[],[],[],0
for q in u:
    f=I[C==q];f=f[U[f][...,0].max(1)<.5]
    if len(f)<20:continue
    k=np.unique(f);uv=U[k];
    lo,hi=uv.min(0),uv.max(0)
    if (hi-lo).min()<.05:continue
    lon=int(hi[1]-lo[1]<(hi[0]-lo[0])*.6);nu,nv=(3,6) if not lon else (6,3);g=np.stack(np.meshgrid(np.linspace(lo[0],hi[0],nu),np.linspace(lo[1],hi[1],nv)),-1).reshape(-1,2);_,j=np.unique(np.round(uv*512),axis=0,return_index=True);A1=LI(uv[j],V[k][j]);B1=NI(uv[j],V[k][j]);p=A1(np.clip(g,lo+1e-3,hi-1e-3));z=np.isnan(p[:,0]);p[z]=B1(g[z]);n=NI(uv[j],N[k][j])(g);t=[]
    for y in range(nv-1):
        for x in range(nu-1):b=y*nu+x;t+=[[b,b+1,b+nu+1],[b,b+nu+1,b+nu]]
    sv.append(p);sn.append(n);su.append(g);si.append(np.array(t)+so);so+=len(p)
print('fronds',len(sv));put('l1',*map(np.concatenate,(sv,sn,su,si)))
raw=bytearray();h={}
for k,(v,n,uv,i) in parts.items():
    e=dict(n=len(v),i=int(i.size),o=[])
    for b in(v.tobytes(),np.c_[np.round(n*127),np.zeros(len(n))].astype('i1').tobytes(),uv.tobytes(),i.astype('<u2').tobytes()):
        while len(raw)%4:raw.append(0)
        e['o'].append(len(raw));raw+=b
    h[k]=e
h['span']=6.3
H=json.dumps(h,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(OUT+'palm.bin','wb').write(struct.pack('<I',len(H))+H+bytes(raw))
# far picture
import types
def shot(parts,W=512,Hh=512,span=6.3,cy=3.05):
    O=soft.view(parts,.4,cy,span,W,Hh);return O
fl=lambda i:i.astype(np.int32);vv=lambda uv:np.c_[uv[:,0],1-uv[:,1]].astype(np.float32)
P=[(TV.astype(np.float32),vv(TU),fl(TI),np.array(T[0]),(1.25,1.25,1.25)),(V.astype(np.float32),vv(U),fl(I),A,(1.25,1.25,1.25))];im=shot(P);bg=np.array([138,148,160]);mask=(np.abs(im.astype(int)-bg).sum(-1)>6);f=im.astype(np.float32);w=mask.astype(np.float32)[...,None]
for _ in range(30):
    k=np.ones((3,3));ww=cv2.filter2D(w[...,0],-1,k)[...,None];v=cv2.filter2D(f*w,-1,k);n=(w<.5)&(ww>.5);f=np.where(n,v/np.maximum(ww,1),f);w=np.where(n,1,w)
im=np.dstack([f,mask*255]).clip(0,255).astype(np.uint8);im=np.array(Image.fromarray(im).resize((256,256),Image.LANCZOS));Image.fromarray(im).save(OUT+'palmfar.webp',quality=82,method=6,exact=True)
soft.sheet([[soft.view([(p[0],vv(p[2]),fl(p[3]),x,(1,1,1)) for p,x in((parts['t'+s],np.array(T[0])),(parts['l'+s],A))],.4,3.05,6.3,600,600) for s in '01']+[cv2.resize(np.where(im[...,3:]>110,im[...,:3],150),(600,600))]],'/home/claude/t/plm.jpg')
for x in('palm.bin','palmleaf.webp','palmwood.webp','palmfar.webp'):print(x,os.path.getsize(OUT+x)>>10)
