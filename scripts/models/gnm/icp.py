from fit import *
from PIL import Image,ImageDraw
SK=grp('skin_exterior');FACE=grp('hockey_mask')|grp('chin_region')
NB=170
def closest(p,t,q):
    # nearest point of a surface: through its corners' triangles
    a=p[t];c=a.mean(1);tr=cKDTree(c);_,k=tr.query(q,k=12);A=a[k];P=q[:,None];ab=A[:,:,1]-A[:,:,0];ac=A[:,:,2]-A[:,:,0];ap=P-A[:,:,0]
    d00=(ab*ab).sum(-1);d01=(ab*ac).sum(-1);d11=(ac*ac).sum(-1);d20=(ap*ab).sum(-1);d21=(ap*ac).sum(-1);de=np.maximum(d00*d11-d01*d01,1e-18);v=(d11*d20-d01*d21)/de;w=(d00*d21-d01*d20)/de;u=1-v-w
    B=np.stack([u,v,w],-1).clip(0,None);B/=B.sum(-1,keepdims=True);X=(B[...,None]*A).sum(2);D=((X-P)**2).sum(-1);j=D.argmin(1);r=np.arange(len(q));return X[r,j],k[r,j],B[r,j],np.sqrt(D[r,j])
def rod(r):
    a=np.linalg.norm(r)+1e-12;k=r/a;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def fit(n,mean,lam=.00006,it=40,vb=0):
    h,p,uv,si,sw,t=load(n);ey=np.array(h['Jh'][17]);fem=h.get('f',0);ax=np.abs(p[:,0])
    # rough landmarks from the profile
    y0=ey[1];mid=p[ax<.004];mid=mid[(mid[:,1]<ey[1]-.015)&(mid[:,1]>ey[1]-.062)];tip=mid[np.argmax(mid[:,2])]
    ids=np.where(SK&FACE)[0];ids=ids[::2];Bv=IB[:,ids];L_=[30];lmv=lm(V0);lmb=np.stack([lm(b) for b in IB])
    s=ey[0]*2/.0617;be=mean.copy();v=V0+np.tensordot(be,IB,1);l=lm(v);t0=tip-s*l[30];t0[0]=0;R=np.eye(3)
    tp=p[t];fn=np.cross(tp[:,1]-tp[:,0],tp[:,2]-tp[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12);vn=nrm(p,t)
    for i in range(it):
        cur=s*(V0[ids]+np.tensordot(be,Bv,1))@R.T+t0;X,k,bc,d=closest(p,t,cur);N=(vn[t[k]]*bc[...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)
        full=s*(V0+np.tensordot(be,IB,1))@R.T+t0;gnv=nrm(full,T)[ids];th=max(.0035,.02*.85**i);w=np.where((gnv*N).sum(1)>.55,1,0)*np.exp(-(d/th)**2)
        # point to plane plus a little point to point
        def row(M,wt,y):return M*wt[:,None],y*wt
        base=(cur-t0);JB=s*np.einsum('kj,mnj->mnk',R,Bv) # m n 3
        rows=[];ys=[]
        pc=base;c=base.mean(0)*0
        Jr=np.stack([np.cross(np.eye(3)[a][None],base) for a in range(3)],0) # 3 n 3
        Jt=np.broadcast_to(np.eye(3)[:,None,:],(3,len(ids),3));Js=(base/s)[None]
        J=np.concatenate([JB,Jr,Jt,Js],0)
        r=X-cur;A=[(np.einsum('mnk,nk->nm',J,N))*w[:,None],J[...,0].T*w[:,None]*.25,J[...,1].T*w[:,None]*.25,J[...,2].T*w[:,None]*.25];y=[(r*N).sum(1)*w,r[:,0]*w*.25,r[:,1]*w*.25,r[:,2]*w*.25]
        # the nose tip and the level of the eyes
        vv=V0+np.tensordot(be,IB,1);l=lm(vv);wl=np.sqrt(len(ids))*(.35 if i<12 else .08)
        tl=s*R@l[30]+t0;Jl=np.concatenate([s*(lmb[:,30]@R.T),np.stack([np.cross(np.eye(3)[a],tl-t0) for a in range(3)]),np.eye(3),((tl-t0)/s)[None]],0);A.append(Jl.T*wl);y.append((tip-tl)*wl)
        je=.5*(G['jv'][2]+G['jv'][3])+np.tensordot(be,.5*(G['jb'][:170,2]+G['jb'][:170,3]),1);te=s*R@je+t0;Je=np.concatenate([s*(.5*(G['jb'][:170,2]+G['jb'][:170,3])@R.T),np.stack([np.cross(np.eye(3)[a],te-t0) for a in range(3)]),np.eye(3),((te-t0)/s)[None]],0);A.append(Je.T[1:2]*wl*2);y.append((np.array([ey[1]-te[1]]))*wl*2)
        reg=np.zeros((NB+7,NB+7));rl=np.sqrt(len(ids))*lam*(12 if i<10 else 4 if i<20 else 1);reg[np.arange(NB),np.arange(NB)]=rl;yr=np.zeros(NB+7);yr[:NB]=-(be-mean)*rl;reg[NB+6,NB+6]=np.sqrt(len(ids))*.05;yr[NB+6]=0
        A.append(reg);y.append(yr);x=np.linalg.lstsq(np.concatenate(A),np.concatenate(y),rcond=None)[0];be+=x[:NB];R=rod(x[NB:NB+3])@R;t0+=x[NB+3:NB+6];s+=x[NB+6]
        if vb and i%10==9:print(i,'rms mm',round(1000*np.sqrt((d[w>.1]**2).mean()),2),'used',(w>.1).mean().round(2),'|b|',np.abs(be-mean).mean().round(2),'s',round(s,3))
    return dict(h=h,p=p,uv=uv,t=t,be=be,R=R,s=s,t0=t0)
def place(f,be):return f['s']*(V0+np.tensordot(be,IB,1))@f['R'].T+f['t0']
def shade(v,t,yaw,W=360,H=460,c=None,cy=None,sc=1500,col=None):
    # flat little picture: painter's order, light from the front
    a=yaw;x=v[:,0]*np.cos(a)-v[:,2]*np.sin(a);z=v[:,0]*np.sin(a)+v[:,2]*np.cos(a);P=np.c_[W/2+(x)*sc,H/2-(v[:,1]-cy)*sc];n=nrm(v,t);im=Image.new('RGB',(W,H),(60,62,66));d=ImageDraw.Draw(im)
    vz=z[t].mean(1);l=np.array([.35,.45,.82]);nn=np.c_[n[:,0]*np.cos(a)-n[:,2]*np.sin(a),n[:,1],n[:,0]*np.sin(a)+n[:,2]*np.cos(a)];li=(nn@l).clip(0,1)[t].mean(1);fz=nn[:,2][t].mean(1)
    for i in np.argsort(vz):
        if fz[i]<-.15:continue
        q=int(40+200*li[i]);cc=(q,int(q*.85),int(q*.72)) if col is None else tuple(int(k*(.25+.85*li[i])) for k in col[i]);d.polygon([tuple(P[j]) for j in t[i]],fill=cc)
    return im
def sampler():
    z=np.load('/home/claude/google/gnm/gnm/shape/data/semantic_sampler/identity_decoder_model.npz');print({k:z[k].shape for k in z.files})
    n=len(z['activations']);ld=int(z['latent_dim'])
    def f(lat,cond):
        o=np.concatenate([lat,cond],1)
        for i in range(n):
            o=o@z[f'kernel_{i}']+z[f'bias_{i}']
            if str(z['activations'][i])=='relu' or z['activations'][i]==b'relu':o=np.maximum(o,0)
        return o
    return f,ld,int(z['condition_dim'])
