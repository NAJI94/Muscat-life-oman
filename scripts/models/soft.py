# tiny software renderer for checking parts: z-buffer, textured, from several angles
import numpy as np,ctypes,os,subprocess
C='''#include <math.h>
void ras(int n,const float*P,const float*U,const float*N,const unsigned char*T,int tw,int th,const float*tint,int W,int H,unsigned char*O,float*Z){for(int i=0;i<n;i++){const float*a=P+i*9,*b=a+3,*c=a+6;float d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(d)<1e-6)continue;int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/d,v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/d,w=1-u-v;if(u<0||v<0||w<0)continue;float z=u*a[2]+v*b[2]+w*c[2];if(z<=Z[y*W+x])continue;float s=u*U[i*6]+v*U[i*6+2]+w*U[i*6+4],t=u*U[i*6+1]+v*U[i*6+3]+w*U[i*6+5];int X=(int)(s*tw),Y=(int)((1-t)*th);X=((X%tw)+tw)%tw;Y=((Y%th)+th)%th;const unsigned char*q=T+(Y*tw+X)*4;if(q[3]<100&&tint[3]>0)continue;Z[y*W+x]=z;float nz=u*N[i*9+2]+v*N[i*9+5]+w*N[i*9+8],nx=u*N[i*9]+v*N[i*9+3]+w*N[i*9+6],ny=u*N[i*9+1]+v*N[i*9+4]+w*N[i*9+7];float l=.35+.75*fmaxf(0,nz*.7+nx*.35+ny*.45);for(int k=0;k<3;k++){float o=q[k]*l*tint[k];O[(y*W+x)*3+k]=o>255?255:o;}}}}'''
if not os.path.exists('/tmp/soft.so'):open('/tmp/soft.c','w').write(C);subprocess.check_call('gcc -O3 -march=native -shared -fPIC -o /tmp/soft.so /tmp/soft.c -lm',shell=True)
L=ctypes.CDLL('/tmp/soft.so')
def normals(p,ix):
    k=np.round(p*2000).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();f=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]]);n=np.zeros((inv.max()+1,3))
    for c in range(3):np.add.at(n,inv[ix[:,c]],f)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);return n[inv].astype(np.float32)
# parts: list of (p,uv,ix,img RGBA uint8,tint)
def view(parts,yaw=0,cy=.92,span=2.0,W=300,H=420,cx=0):
    O=np.full((H,W,3),(138,148,160),np.uint8);Z=np.full((H,W),-1e9,np.float32);s=H/span;c,q=np.cos(yaw),np.sin(yaw)
    for p,uv,ix,im,t in parts:
        if not len(ix):continue
        n=normals(p,ix);R=lambda v:np.stack([v[:,0]*c-v[:,2]*q,v[:,1],v[:,0]*q+v[:,2]*c],1);v=R(p);m=R(n);S=np.stack([W/2+(v[:,0]-cx)*s,H/2-(v[:,1]-cy)*s,v[:,2]*s],1).astype(np.float32);P=np.ascontiguousarray(S[ix].reshape(-1,9));U=np.ascontiguousarray(uv[ix].reshape(-1,6).astype(np.float32));N=np.ascontiguousarray(m[ix].reshape(-1,9).astype(np.float32));T=np.ascontiguousarray(im);tt=np.array(list(t)+[1],np.float32)
        L.ras(len(ix),*[x.ctypes.data_as(ctypes.c_void_p) for x in(P,U,N,T)],T.shape[1],T.shape[0],tt.ctypes.data_as(ctypes.c_void_p),W,H,O.ctypes.data_as(ctypes.c_void_p),Z.ctypes.data_as(ctypes.c_void_p))
    return O
def sheet(rows,f):
    import cv2
    cv2.imwrite(f,np.vstack([np.hstack(r) for r in rows])[:,:,::-1])
