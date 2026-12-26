# Omani people from Microsoft Rocketbox (MIT): robes joined and made whole, heads with full skulls, and headwear, dagger and stick made here
import numpy as np,json,struct,io,sys,os,cv2
from PIL import Image,ImageDraw,ImageFilter
from see import ld,T
from comp import comps
import soft
rng=np.random.default_rng(7);ARM=[3,4,5,6,14,15];X2='/home/claude/dl/pp/x2/'
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def tex(m,s=1024,k='color'):return np.array(Image.open(T+m+'_'+k+'.png').convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255
class Part:
    def __init__(s,p,uv,si,sw,t):
        u,i=np.unique(t,return_inverse=True);s.p=p[u].astype(np.float32).copy();s.uv=uv[u].copy();s.si=si[u].copy();s.sw=sw[u].copy();s.t=i.reshape(-1,3)
    def keep(s,mask):return Part(s.p,s.uv,s.si,s.sw,s.t[mask])
    def w(s,g):return (s.sw*np.isin(s.si,g)).sum(1)
def P(n,k):
    d,o=ld(n);t,m=o[k];a=Part(d['p'],np.c_[d['uv'][:,0]%1.0000001,d['uv'][:,1]%1.0000001],d['si'],d['sw'],t);return (relax(a) if k=='body' else a),m
def relax(a):
    # the hands of the source stand flat and open; here the fingers bend a little, the small ones more
    for g,s in((14,1),(15,-1)):
        m=a.w([g])>.5
        if m.sum()<80:continue
        q=a.p[m]*[s,1,1];y0,y1=q[:,1].min(),q[:,1].max();L=(y1-y0)*.52;yk=y0+L;f=q[:,1]<yk+.004;ref=q[(np.abs(q[:,1]-yk)<.012)&(q[:,2]<np.percentile(q[f][:,2],92))];xk=np.median(ref[:,0]);tip=q[q[:,1]<y0+L*.18];lean=(np.median(tip[:,0])-xk)/L
        z=q[:,2];zr=(z-np.percentile(q[f][:,2],3))/max(np.ptp(np.percentile(q[f][:,2],[3,97])),1e-6);amt=np.radians(58+22*(1-np.clip(zr,0,1)))
        t=np.clip(yk-q[:,1],0,None);n=24;u=(np.arange(n)+.5)/n;ph=amt[:,None]*((t[:,None]*u)/L)**1.05
        cx=(np.sin(ph).mean(1))*t;cy=np.cos(ph).mean(1)*t;pe=amt*(t/L)**1.05;o=q[:,0]-(xk+lean*t);X=xk+lean*t*(1-.6*t/L)-cx+o*np.cos(pe);Y=yk-cy-o*np.sin(pe);k=(t>0)
        q[k,0]=X[k];q[k,1]=Y[k];a.p[m]=(q*[s,1,1]).astype(np.float32)
    return a
def join(L):
    o=0;t=[]
    for a in L:t.append(a.t+o);o+=len(a.p)
    r=Part.__new__(Part);r.p=np.concatenate([a.p for a in L]);r.uv=np.concatenate([a.uv for a in L]);r.si=np.concatenate([a.si for a in L]);r.sw=np.concatenate([a.sw for a in L]);r.t=np.concatenate(t);return r
from scipy.spatial import cKDTree
def nrm(a,seam=None):
    n=soft.normals(a.p,a.t)
    if seam is not None:
        i=np.where(seam(a.p)&(a.w(ARM)<.3))[0];T=cKDTree(a.p[i]);q=T.query_ball_point(a.p[i],.05);m=n.copy()
        for j,k in zip(i,q):
            k=i[k];k=k[(n[k]*n[j]).sum(1)>.2];v=n[k].sum(0);m[j]=v/max(np.linalg.norm(v),1e-6)
        n=m
    return n
# where on the body every pixel of a texture lies
def posmap(a,W,H):
    pm=np.zeros((H,W,3),np.float32);mk=np.zeros((H,W),bool);U=np.c_[a.uv[:,0]*W-.5,(1-a.uv[:,1])*H-.5]
    for t in a.t:
        q=U[t];x0,y0=np.floor(q.min(0)).astype(int)-1;x1,y1=np.ceil(q.max(0)).astype(int)+2;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W),min(y1,H)
        if x1<=x0 or y1<=y0 or x1-x0>W*.7:continue
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[1,1]-q[0,1])*(q[2,0]-q[0,0])
        if abs(d)<1e-9:continue
        b=((X-q[0,0])*(q[2,1]-q[0,1])-(Y-q[0,1])*(q[2,0]-q[0,0]))/d;c=((q[1,0]-q[0,0])*(Y-q[0,1])-(q[1,1]-q[0,1])*(X-q[0,0]))/d;i=(b>-.08)&(c>-.08)&(b+c<1.08)
        pm[Y[i],X[i]]=a.p[t[0]]*(1-b[i]-c[i])[:,None]+a.p[t[1]]*b[i][:,None]+a.p[t[2]]*c[i][:,None];mk[Y[i],X[i]]=1
    return pm,mk
def pad(img,mk,it=14):
    # colours run past the seams, so no pale line shows where two pieces of cloth meet
    img=img.copy();m=mk.astype(np.float32);k=np.ones((3,3),np.float32)
    for _ in range(it):
        w=cv2.filter2D(m,-1,k,borderType=cv2.BORDER_CONSTANT);v=cv2.filter2D(img*m[...,None],-1,k,borderType=cv2.BORDER_CONSTANT);n=(m<.5)&(w>.5);img[n]=(v/np.maximum(w,1)[...,None])[n];m[n]=1
    return img
def grow(c,mk):
    c=c.astype(np.float32);b=pad(c[...,None].repeat(3,2),mk)[...,0];return b
lum=lambda c:c@np.array([.3,.59,.11],np.float32)
def sat(c):return c.max(-1)-c.min(-1)
def png(a):return np.array(a*255).clip(0,255).astype(np.uint8)
OUT='/home/claude/game/src/assets/folk/';os.makedirs(OUT,exist_ok=True)
def skinOf(a,img,hand):
    pm,mk=posmap(a,img.shape[1],img.shape[0]);x,y,z=np.abs(pm[...,0]),pm[...,1],pm[...,2]
    if hand:m=mk&(x>.19)&(y<.84)&(y>.6)
    else:
        t=np.percentile(a.p[:,1],99.7);e=1.686 if t>1.76 else (1.612 if t>1.6 else None)
        if e is None:e=np.median(a.p[a.p[:,2]>np.percentile(a.p[:,2],97)][:,1])+.02
        m=mk&(x<.05)&(x>.02)&(np.abs(y-(e-.035))<.012)&(z>.03)
    c=img[...,:3][m];c=c[(c.max(1)-c.min(1))>.06];return np.median(c,0).round(3).tolist() if len(c)>20 else [.6,.45,.35]
def heads():
    d={k:v[0] for k,v in HEAD.items()};d.update(FF);d.update(mazin='Male_Child_01',bader='Male_Child_02',reem='Female_Child_02');return d
def top4(si,sw):
    i=np.argsort(-sw,1)[:,:4];w=np.take_along_axis(sw,i,1);return np.take_along_axis(si,i,1),w/np.maximum(w.sum(1,keepdims=True),1e-6)
# the face bones move only the face; the skirt of a robe hangs partly on its own bone, so it swings and lags behind the legs
def rig(name,a,extra):
    si,sw=a.si.astype(int).copy(),a.sw.astype(float).copy()
    if name[:2]!='h_':si[np.isin(si,[16,17,18,19,22,23])]=13
    if name in('dish','dress','abaya'):
        y=a.p[:,1];foot=(sw*np.isin(si,[11,12])).sum(1);arm=(sw*np.isin(si,ARM)).sum(1);h=(1-sm(.42,.86,y))*(.2 if name=='dish' else .42)*(foot<.45)*(arm<.2)
        # feet and the legs under the robe do not swing with its hem
        if hasattr(a,'still'):h=h*~a.still
        si=np.c_[si,np.full(len(si),21)];sw=np.c_[sw*(1-h)[:,None],h];si,sw=top4(si,sw)
    a.si,a.sw=si,sw
    return {**extra,'Jh':np.load(X2+heads()[name[2:]]+'.npz')['J'].round(4).tolist()} if name[:2]=='h_' else extra
def save(name,a,img,nor=None,q=84,extra={}):
    extra=rig(name,a,extra)
    if 'J' in extra or name[:2]=='h_':extra={**extra,'sk':skinOf(a,img,'J' in extra)};print(extra['sk'],end=' ')

    S=float(np.abs(a.p).max())*1.0001;n=len(a.p);h=dict(n=n,t=int(a.t.size),s=S,**extra);assert n<65536
    w=np.round(a.sw/np.maximum(a.sw.sum(1,keepdims=True),1e-6)*255).astype(int);w[:,0]+=255-w.sum(1)
    H=json.dumps(h,separators=(',',':')).encode();H+=b' '*((4-(len(H)+4)%4)%4);U=np.clip(a.uv,0,1)
    nn=getattr(a,'n',None);nn=nrm(a) if nn is None else nn;b=struct.pack('<I',len(H))+H+np.round(a.p/S*32767).astype('<i2').tobytes()+np.round(U*65535).astype('<u2').tobytes()+a.si.astype(np.uint8).tobytes()+w.clip(0,255).astype(np.uint8).tobytes()+a.t.astype('<u2').tobytes()+(b'\0'*((4-(a.t.size*2)%4)%4))+np.c_[np.round(nn*127),np.zeros(n)].astype('i1').tobytes()
    open(OUT+name+'.bin','wb').write(b);Image.fromarray(png(img)).save(OUT+name+'.webp',quality=q,method=6,alpha_quality=80,exact=True)
    if nor is not None:Image.fromarray(png(nor)).save(OUT+name+'_n.webp',quality=78,method=6)
    print(name,n,a.t.size//3,os.path.getsize(OUT+name+'.bin')>>10,os.path.getsize(OUT+name+'.webp')>>10,'KB',flush=True)
J=np.load('/home/claude/dl/pp/x2/Male_Adult_15.npz')['J'];JF=np.load('/home/claude/dl/pp/x2/Female_Adult_10.npz')['J']
def rowkeep(a,m):return a.keep(m[a.t].all(1))
def dense(a,i=None):
    si,sw=(a.si,a.sw) if i is None else (a.si[i],a.sw[i]);D=np.zeros((len(si),24));np.add.at(D,(np.repeat(np.arange(len(si)),si.shape[1]),si.ravel().astype(int)),sw.ravel());return D
def clip(a,y):
    # everything of the trunk below a level is cut away along a straight line; gives back the part and its new edge
    arm=a.w(ARM)>.4;P_,U_,S_,W_=list(a.p),list(a.uv),list(a.si),list(a.sw);T=[];M={}
    def mid(i,j):
        k=(min(i,j),max(i,j))
        if k not in M:t=(y-a.p[i][1])/(a.p[j][1]-a.p[i][1]);M[k]=len(P_);P_.append(a.p[i]+(a.p[j]-a.p[i])*t);U_.append(a.uv[i]+(a.uv[j]-a.uv[i])*t);q=i if t<.5 else j;S_.append(a.si[q]);W_.append(a.sw[q])
        return M[k]
    for t in a.t:
        if arm[t].any():T.append(t);continue
        up=a.p[t][:,1]>=y;n=up.sum()
        if n==3:T.append(t)
        elif n:
            k=int(np.where(up)[0][0]) if n==1 else int(np.where(~up)[0][0]);i,j,l=t[k],t[(k+1)%3],t[(k+2)%3]
            if n==1:T.append([i,mid(i,j),mid(i,l)])
            else:p,q=mid(i,j),mid(i,l);T+=[[p,j,l],[p,l,q]]
    r=Part(np.array(P_,np.float32),np.array(U_),np.array(S_),np.array(W_),np.array(T));e=np.array([P_[i] for i in M.values()]);D=np.zeros((0,24));w=dense(Part.__new__(Part) if 0 else a)
    we=np.array([w[i] if abs(a.p[i][1]-y)<abs(a.p[j][1]-y) else w[j] for i,j in M]);an=np.arctan2(e[:,0],e[:,2]);o=np.argsort(an);e,we,an=e[o],we[o],an[o];keep=[0]
    for i in range(1,len(e)):
        if np.linalg.norm(e[i]-e[keep[-1]])>2e-3:keep.append(i)
    # only the outer edge: points well inside the outline belong to linings
    e,we,an=e[keep],we[keep],an[keep];r0=np.hypot(e[:,0],e[:,2]);md=np.array([np.median(r0[np.abs(np.angle(np.exp(1j*(an-t))))<.3]) for t in an]);ok=r0>md*.93;return r,(e[ok],we[ok],an[ok])
def skirt(loop,RT,TH,YS,YC,src):
    e,we,an=loop;o=[],[],[]
    for i in range(len(e)):
        j=(i+1)%len(e);g=(an[j]-an[i])%(2*np.pi);m=max(1,int(np.ceil(g/(2*np.pi/84))))
        for q in range(m):t=q/m;o[0].append(e[i]+(e[j]-e[i])*t);o[1].append(we[i]+(we[j]-we[i])*t);o[2].append(an[i]+g*t)
    e,we=np.array(o[0]),np.array(o[1]);an=np.array(o[2]);n=len(e);H=34;ys=np.r_[YC,YC-np.cumsum(np.linspace(.6,1.25,H-1)/np.linspace(.6,1.25,H-1).sum()*(YC-.072))];r0=np.hypot(e[:,0],e[:,2]);T=cKDTree(src.p);D=dense(src);cols=list(range(n))+[0];X=np.zeros((H,n+1,3));U=np.zeros((H,n+1));V=np.zeros((H,n+1));WW=np.zeros((H*(n+1),24))
    u=np.r_[(an-an[0]),2*np.pi]/(2*np.pi)
    for j,y in enumerate(ys):
        jf=np.clip((y-YS[0])/(YS[1]-YS[0]),0,len(YS)-1.001);j0=int(jf);R=RT[j0]*(1-jf+j0)+RT[j0+1]*(jf-j0);R=np.interp((an+np.pi)%(2*np.pi)-np.pi,TH,R);k=float(sm(YC,.78,y));r=(r0*(1-k)+R*k)*(1+.07*float(sm(.6,.1,y)))*(1+float(sm(.95,.15,y))*(.022*np.sin(an*9+1.2*np.sin(an*2+.6)+y*1.3)+.012*np.sin(an*17+y*2.1+.8)))
        for c,i in enumerate(cols):X[j,c]=[np.sin(an[i])*r[i],y,np.cos(an[i])*r[i]] if j else e[i]
        U[j]=u;V[j]=(y-.072)/(YC-.072);d,q=T.query(X[j],k=6);w=1/(d+.01);w/=w.sum(1,keepdims=True);A=(D[q]*w[...,None]).sum(1);B=we[cols];g=float(sm(.88,YC,y));A[:,ARM]=0;A/=np.maximum(A.sum(1,keepdims=True),1e-6);WW[j*(n+1):(j+1)*(n+1)]=A*(1-g)+B*g
    # neighbouring threads pull together: weights are evened out round the robe and along it
    Q=WW.reshape(H,n+1,24)[:,:n];G=np.hstack([Q]*3);G=np.stack([cv2.GaussianBlur(G[...,k].astype(np.float32),(0,0),sigmaX=2.6,sigmaY=1.6) for k in range(24)],-1)[:,n:2*n];f=sm(YC,YC-.12,ys)[:,None,None];Q=Q*(1-f)+G*f;WW=np.concatenate([Q,Q[:,:1]],1).reshape(-1,24)
    a=grid(X,U,V);a.t=a.t[:,::-1].copy();i=np.argsort(-WW,1)[:,:4];w=np.take_along_axis(WW,i,1);a.si=i;a.sw=w/w.sum(1,keepdims=True);return a
def skirtTex():
    y,x=np.mgrid[0:512,0:512]/511.;v=1-y;t=x*2*np.pi;n=cv2.GaussianBlur(rng.random((512,512)).astype(np.float32),(0,0),2.2)-.5;f=(.5*np.sin(t*7+1.3*np.sin(t*2)+v*2)+.5*np.sin(t*13+v*3.1))*(1-v)**.8*.022;hem=.03*np.exp(-((v-.028)/.0035)**2);g=.84+f+n*.05*.8-hem+.012*np.sin(x*2*np.pi*170)*np.sin(y*np.pi*340)
    return np.repeat(np.clip(g,0,1)[...,None],3,2).astype(np.float32)*np.array([1,.995,.985],np.float32),np.ones((512,512),np.float32)
# ---- dishdasha: chest and sleeves of one robe, the long skirt of another
def dish():
    A,ma=P('Male_Adult_15','body');B,mb=P('Male_Adult_21','body');arm=A.w(ARM)>.4;foot=(A.p[:,1]<.13)
    up=A.keep(((A.p[:,1]>.93)|arm)[A.t].all(1));ft=A.keep((foot&~arm)[A.t].all(1));lo=B.keep(((B.p[:,1]<1.03)&(B.w(ARM)<.4)&(B.p[:,1]>.06)&(B.w([11,12])<.6))[B.t].all(1))
    im0=tex(ma);uv=ft.uv[ft.t].mean(1);col=im0[np.clip(((1-uv[:,1])*1024).astype(int),0,1023),np.clip((uv[:,0]*1024).astype(int),0,1023)];ft=ft.keep(~((lum(col)>.42)&(sat(col)<.16)))
    YC=1.09;up,loop=clip(up,YC);src=lo;TH=np.linspace(-np.pi,np.pi,97);YS=np.linspace(.07,1.03,40);a=np.arctan2(lo.p[:,0],lo.p[:,2]);r=np.hypot(lo.p[:,0],lo.p[:,2]);RT=np.zeros((40,97),np.float32)
    # the outline of the full skirt as a table of radii, taken from outside so folds stay
    for j,y in enumerate(YS):
        for i,t in enumerate(TH):
            d=np.abs(np.angle(np.exp(1j*(a-t))))/.09;e=np.abs(lo.p[:,1]-y)/.03;w=np.exp(-d*d-e*e);w=w*np.exp((r-r[w>.05].max() if (w>.05).any() else 0)*60);RT[j,i]=(w*r).sum()/max(w.sum(),1e-9)
    RT=cv2.GaussianBlur(np.hstack([RT[:,:-1]]*3),(3,3),0)[:,96:193];RT=np.hstack([RT[:,:96],RT[:,:1]])
    lo=skirt(loop,RT,TH,YS,YC,src)
    ia,ib=tex(ma),tex(mb);
    def cloth(im,a,ref):
        pm,mk=posmap(a,1024,1024);c=(1-sm(.13,.24,sat(im)))*sm(.18,.4,lum(im))*(pm[...,1]>.14)|0 if 0 else (1-sm(.13,.24,sat(im)))*sm(.18,.42,lum(im));c=c*mk*(pm[...,1]>(.12 if ref==0 else 0));L=lum(im);med=np.median(L[c>.9]);det=np.clip(L/med,0,1.25);g=np.clip(.86*det,0,1);fl=(np.exp(-((pm[...,1]-1.09)/.05)**2)*(np.abs(pm[...,0])<.19))*mk;g=g*(1-fl)+.84*fl;out=im*(1-c[...,None])+g[...,None]*np.array([1,.995,.985],np.float32)*c[...,None];return pad(out,mk),grow(c,mk),pm,mk
    oa,ca,pa,ka=cloth(ia,join([up,ft]),0);ob,cb=skirtTex()
    # the embroidered neck line and front of an Omani dishdasha
    x,y,z=pa[...,0],pa[...,1],pa[...,2];fr=(z>.04)&(ca>.5);line=(np.exp(-((np.abs(x)-.017)/.0022)**2)*fr*(y>1.2)*(y<1.5));st=.5+.5*np.sin(y*900);oa=oa*(1-.32*(line*(.6+.4*st))[...,None])
    W=np.zeros((1024,1536,4),np.float32);W[:,:1024,:3]=oa;W[:,:1024,3]=ca;W[:512,1024:,:3]=cv2.resize(ob,(512,512),interpolation=cv2.INTER_AREA);W[:512,1024:,3]=cv2.resize(cb.astype(np.float32),(512,512),interpolation=cv2.INTER_AREA)
    N=np.zeros((1024,1536,3),np.float32)+[.5,.5,1];N[:,:1024]=tex(ma,k='normal');N[:512,1024:]=[.5,.5,1]
    for q in(up,ft):q.uv[:,0]*=2/3
    lo.uv[:,0]=2/3+.002+lo.uv[:,0]*(1/3-.004);lo.uv[:,1]=.5+lo.uv[:,1]*.5
    # shins, so a foot that steps out from under the hem belongs to a leg
    hand=join([up,ft]);m=(hand.w([14,15])>.95)&(hand.p[:,1]<.84)&(hand.p[:,1]>.78);su=np.median(hand.uv[m&(hand.p[:,0]>0)],0);legs=[]
    for k,b in((1,8),(-1,10)):
        yy=np.array([.06,.10,.16,.26,.36,.44,.49,.54,.62,.74]);rr=np.array([.034,.032,.033,.036,.036,.034,.034,.036,.042,.048]);q=bind(sweep([(k*.092,y,-.012+.004*np.sin(y*6)) for y in yy],rr,12),b);kn=sm(.44,.54,q.p[:,1]);q.si[:,1]=b-1;q.sw[:,0]=1-kn;q.sw[:,1]=kn;q.uv=np.tile(su,(len(q.p),1))+np.c_[q.uv[:,0]-.5,q.uv[:,1]-.5]*.006;q.uv=q.uv.astype(np.float32);legs.append(q)
    b=join([up,ft,lo,*legs]);b.still=hold(up,ft,lo,legs);b.n=nrm(b,lambda p:(p[:,1]>1.045)&(p[:,1]<1.135)&(np.abs(p[:,0])<.2));_,i=np.unique(np.round(b.p*2e4),axis=0,return_inverse=True);i=i.ravel();q=np.zeros((i.max()+1,3));low=(b.p[:,1]<1.1);np.add.at(q,i[low],b.n[low]);q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6);b.n[low]=q[i[low]];return b,W,cv2.resize(N,(768,512),interpolation=cv2.INTER_AREA)

# ---- heads: skull, ears and face; the caps are taken off. Alpha marks where a beard grows
HEAD=dict(sami=('Police_Male_01',340),omar=('Male_Adult_17','cap'),nabil=('Business_Male_05',0),faris=('Business_Male_06',0),jaber=('Male_Adult_12',0),saif=('Male_Adult_15','kumma'),hadi=('Wood_Male_01','cap'),talal=('Male_Adult_07',0),yusuf=('Male_Adult_20',0),hamdan=('Gardener_Male_01',0),khalfan=('Medical_Male_01',0),amin=('Business_Male_02',0))
def beard(pm,im):
    x,y,z=np.abs(pm[...,0]),pm[...,1]-1.668,pm[...,2]
    line=-.036-.026*sm(.07,.02,x);jaw=sm(line+.010,line-.008,y)*sm(.028,.05,z)*sm(-.135,-.118,y);mus=sm(.036,.024,x)*sm(-.030,-.040,y)*sm(.05,.07,z);side=sm(.056,.066,x)*sm(.03,.005,y)*sm(.03,.045,z)*sm(.075,.062,z);lip=np.exp(-((x/.026)**4))*np.exp(-(((y+.0535)/.0085)**4))*(z>.09);chin=1-.0*x
    return np.clip(np.maximum(np.maximum(jaw,mus),side)*(1-lip),0,1)
def head(k,hair=None):
    n,cut=HEAD[k];h,m=P(n,'head');im=tex(m)
    if cut==340:
        c=comps(h.p,h.t);h=h.keep(~np.isin(c,[u for u in np.unique(c) if (c==u).sum()==340]))
    pm,mk=posmap(h,1024,1024);return h,im,pm,mk,m

# ---- headwear
CZ=.008
def envelope(names=('Police_Male_01','Business_Male_05','Business_Male_06','Male_Adult_12')):
    P0=np.concatenate([P(n,'head')[0].p for n in names]);P0=P0[(P0[:,1]>1.68)&(P0[:,1]<1.83)]
    A=np.linspace(-np.pi,np.pi,73);ys=np.linspace(1.69,1.80,12);E=np.zeros((12,73));a=np.arctan2(P0[:,0],P0[:,2]-CZ);r=np.hypot(P0[:,0],P0[:,2]-CZ)
    for i,y in enumerate(ys):
        m=np.abs(P0[:,1]-y)<.012
        for j,b in enumerate(A):
            q=m&(np.abs(np.angle(np.exp(1j*(a-b))))<.16)&(np.abs(P0[:,0])<.0905);E[i,j]=np.percentile(r[q],96) if q.any() else .095
    E=cv2.GaussianBlur(np.hstack([E[:,:-1]]*3).astype(np.float32),(9,5),0)[:,72:145]
    return lambda th,y:cv2.remap(E.astype(np.float32),(np.float32((th+np.pi)/(2*np.pi)*72)%72),np.float32(np.clip((y-1.69)/.01,0,11)),cv2.INTER_LINEAR)
ENV=envelope()
def grid(X,U,V,closed=True):
    h,w=X.shape[:2];a=Part.__new__(Part);a.p=X.reshape(-1,3).astype(np.float32);a.uv=np.c_[U.ravel(),V.ravel()].astype(np.float32);i=np.arange((h-1)*w).reshape(h-1,w)[:,:-1].ravel();a.t=np.concatenate([np.c_[i,i+1,i+w+1],np.c_[i,i+w+1,i+w]]);return a
def bind(a,g):
    a.si=np.tile([g,0,0,0],(len(a.p),1));a.sw=np.tile([1.,0,0,0],(len(a.p),1));return a
def kumma():
    W,H=65,11;th=np.linspace(-np.pi,np.pi,W);X=np.zeros((H,W,3));U=np.zeros((H,W));V=np.zeros((H,W));prof=[(0,-.0035),(0,.004),(.25,.0055),(.5,.0055),(.75,.005),(.95,.0035),(1.0,.0),(1.015,-.012),(1.03,-.035),(1.035,-.06),(1.035,-.3)]
    lo=1.7+.022*np.cos(th)
    for j,(v,o) in enumerate(prof):
        y=lo*(1-min(v,1))+(1.813+.004*np.cos(th))*min(v,1)+max(0,v-1)*.12;b=ENV(th.astype(np.float32),np.clip(y,1.752-.03*(1-np.cos(th))/2,1.758).astype(np.float32)).ravel()*(1-.03*min(v,1));r=np.maximum(b+o,0);X[j]=np.c_[np.sin(th)*r,y,np.cos(th)*r+CZ];U[j]=(th+np.pi)/(2*np.pi)*3;V[j]=min(.86,min(v,1)*.76+max(0,-(o if v>1 else 0))*1.6)
    a=grid(X,U,V);a.uv[:,0]/=3;return bind(a,13)
# which wrap a point of the turban is in, and how far up that wrap: used by the shape and by the picture alike
def wraps(t,v,xp=np):
    q=v*3.1+.55*np.sin(t+.35)+.16*np.sin(2*t+1.1);q2=v*3.5-.95*np.sin(t-.5);c=sm(.15,.8,np.cos(t-.25))*sm(.04,.16,v)*(1-sm(.52,.7,v));return q,q2,c
def massar(turn=1):
    W,H=97,40;th=np.linspace(-np.pi,np.pi,W);vv=np.linspace(0,1,H);X=np.zeros((H,W,3));U=np.zeros((H,W));V=np.zeros((H,W))
    for j,v in enumerate(vv):
        t=th;front=np.cos(t)
        # the rim sits on the brow and dips to the nape; the cloth swells out wide, leans to one side and closes low on top
        base=1.707+.021*front;top=1.823+.012*np.sin(t)*turn+.003*front
        y=base+(top-base)*(v**.78 if v<.78 else .78**.78+(1-.78**.78)*(1-((1-v)/.22)**2))
        b=ENV(t.astype(np.float32),np.clip(y,1.752-.03*(1-front)/2,1.758).astype(np.float32)).ravel();bul=np.interp(v,[0,.05,.16,.32,.5,.66,.78,.88,.95,1],[-.002,.007,.017,.026,.0285,.0225,.008,-.018,-.055,-.13])*(1+.10*np.abs(np.sin(t)))
        q,q2,cross=wraps(t,np.full_like(t,v));f1,f2=q%1,q2%1;roll=lambda f:np.sin(np.clip(f*1.12,0,1)*np.pi)**.55
        lift=(.0100*roll(f1)+.0016*np.sin(q*2*np.pi*3+t*2))*(1-cross)+cross*(.0112*roll(f2)+.0014*np.sin(q2*2*np.pi*3+t*3))
        r=np.maximum(b+bul+lift*sm(0,.05,v)*(1-sm(.86,1,v)),0);X[j]=np.c_[np.sin(t)*r,y,np.cos(t)*r+CZ];U[j]=(t+np.pi)/(2*np.pi);V[j]=v
    return bind(grid(X,U,V),13)
def beret():
    # a leather rim round the brow, soft wool above it that is pulled over the wearer's right ear, and a small plain silver button over the left eye
    W,H=73,26;th=np.linspace(-np.pi,np.pi,W);vv=np.linspace(0,1,H);X=np.zeros((H,W,3));U=np.zeros((H,W));V=np.zeros((H,W));R=-np.sin(th+.25)
    for j,v in enumerate(vv):
        f=np.cos(th);base=1.712+.017*f;u=np.clip((v-.14)/.86,0,1);rim=min(v/.14,1);side=.5+.5*R
        b=ENV(th.astype(np.float32),np.full(W,1.752,np.float32)-.02*(1-f).astype(np.float32)/2).ravel()
        out=np.interp(u,[0,.12,.3,.5,.7,.85,1],[.004,.014,.022,.014,-.018,-.052,-.13])+side*np.interp(u,[0,.15,.35,.55,.8,1],[0,.010,.022,.018,.006,0])
        hi=np.interp(u,[0,.12,.3,.5,.7,.85,1],[.020,.036,.058,.077,.088,.092,.093]);y=base+(rim*.020 if v<.14 else hi+.012*(1-side)*np.sin(u*np.pi/2)-side*np.interp(u,[0,.2,.45,.7,1],[0,.012,.026,.020,.012]))
        cr=.0022*np.sin(th*7+u*5)*np.sin(u*np.pi)*side;r=np.maximum(b+(out if v>=.14 else .0045)+cr,0);X[j]=np.c_[np.sin(th)*r,y,np.cos(th)*r+CZ];U[j]=(th+np.pi)/(2*np.pi);V[j]=v
    a=grid(X,U,V)
    # the button
    t0=.36;k=ENV(np.float32([t0]),np.float32([1.752])).ravel()[0]+.0195;c=np.array([np.sin(t0)*k,1.757,np.cos(t0)*k+CZ]);n=np.array([np.sin(t0),.12,np.cos(t0)]);n/=np.linalg.norm(n);e=np.cross([0,1,0],n);e/=np.linalg.norm(e);w=np.cross(n,e);P_=[c+n*.0045];Q=[(.95,.96)]
    for rr,h in((.0125,.0032),(.0150,-.004)):
        for i in range(16):q=i/16*2*np.pi;P_.append(c+e*np.cos(q)*rr*.86+w*np.sin(q)*rr+n*h);Q.append((.95+.03*np.cos(q)*rr/.015,.96+.03*np.sin(q)*rr/.015))
    T_=[[0,1+i,1+(i+1)%16] for i in range(16)]+sum([[[1+i,17+i,17+(i+1)%16],[1+i,17+(i+1)%16,1+(i+1)%16]] for i in range(16)],[])
    m=Part.__new__(Part);m.p=np.array(P_,np.float32);m.uv=np.array(Q,np.float32);m.t=np.array(T_);bind(m,13);a.uv[:,1]*=.9;return join([bind(a,13),m])
def beretTex():
    w,h=512,256;y,x=np.mgrid[0:h,0:w].astype(np.float32);v=(1-y/h)/.9;nz=cv2.GaussianBlur(rng.random((h,w)).astype(np.float32),(0,0),.8);nz=(nz-nz.mean())/nz.std();g=.7+.05*nz;g*=1-.35*np.exp(-((v-.145)/.012)**2);rim=v<.135;g[rim]=.42+.02*nz[rim];o=np.repeat(g[...,None],3,2);c=np.ones((h,w));c[rim]=.9
    m=(v>1.0);d=np.hypot((x/w-.95)/.03,((1-y/h)-.96)/.03);sv=.62+.25*np.clip(1-d,0,1)+.10*(np.cos(np.arctan2(1-y/h-.96,x/w-.95)*8)>.2)*(d>.35);o[m]=(sv[...,None]*np.array([.93,.95,1.]))[m];c[m]=0;return np.dstack([o,c])
S=3
def cv(w,h):return Image.new('RGB',(w*S,h*S),(255,0,0))
def boteh(d,x,y,r,a,cols,flip=1):
    def pts(k):
        o=[]
        for i in range(40):
            t=i/39*2*np.pi;R=r*k*(1-.0*np.sin(t));px=R*.62*np.sin(t)*np.sin(t/2)**.7*flip;py=-R*np.cos(t);c=max(0,(-py/R))**2.2;px+=c*R*.75*flip;o.append((px,py))
        return [((x+p*np.cos(a)-q*np.sin(a))*S,(y+p*np.sin(a)+q*np.cos(a))*S) for p,q in o]
    for k,c in zip((1,.78,.52,.26),cols):d.polygon(pts(k),fill=c)
def flower(d,x,y,r,c1,c2,n=6,a0=0):
    for i in range(n):
        a=a0+2*np.pi*i/n;px,py=x+np.cos(a)*r*.6,y+np.sin(a)*r*.6;d.ellipse([(px-r*.36)*S,(py-r*.36)*S,(px+r*.36)*S,(py+r*.36)*S],fill=c1)
    d.ellipse([(x-r*.3)*S,(y-r*.3)*S,(x+r*.3)*S,(y+r*.3)*S],fill=c2)
G_,A_,B_=(255,0,0),(0,255,0),(0,0,255);M_=(150,105,0)
# red = the ground colour, green and blue = the two threads; the painter in the game gives them their colours
def bandTex(w=1024,h=256):
    # one width of the shawl: running stems with big botehs between, rosettes, and a border along each edge
    im=cv(w,h);d=ImageDraw.Draw(im);d.rectangle([0,24*S,w*S,(h-24)*S],fill=(168,34,53));dot=lambda x,y,r,c:d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=c);n=8;st=w/n
    def stroke(P,c,r):
        for x,y in P:dot(x%w,y,r,c)
    for c,r,o in((A_,5.5,0),(B_,2.5,0)):stroke([(x,h/2+46*np.sin(x/st*np.pi)+o) for x in np.arange(0,w,1.2)],c,r)
    for i in range(-1,n+1):
        x=(i+.5)*st;up=1 if i%2 else -1;y=h/2-up*20;c1,c2=(A_,B_) if i%2 else (B_,A_)
        boteh(d,x,y,50,(.0 if up>0 else np.pi)+.18*up,(c1,c2,G_,c1),up);boteh(d,x,y,20,(.0 if up>0 else np.pi)+.18*up,(c1,G_,c1,c1),up);flower(d,x+st*.5,h/2-up*52,19,c2,G_,8);flower(d,x+st*.5,h/2-up*52,8,c1,c2,5)
        for k in range(9):
            t=k/8*2*np.pi;dot(x+np.cos(t)*39,y+np.sin(t)*62,3.2,c2 if k%2 else c1)
        for k,(a,b) in enumerate(((.5,30),(.5,44),(.28,70),(.72,70),(.36,-60),(.64,-60))):
            u=x+(a)*st-st*.0;flower(d,u,h/2+up*b*.9,8,(c1,c2)[k%2],G_,5);d.line([(u*S,(h/2+up*b*.9)*S),((u+9)*S,(h/2+up*b*.9+13)*S)],fill=c1,width=2*S)
    for y,k in((13,1),(h-13,-1)):
        d.rectangle([0,(y-9)*S,w*S,(y-6.4)*S],fill=A_);d.rectangle([0,(y+6.4)*S,w*S,(y+9)*S],fill=B_)
        for i in range(w//16):d.polygon([((i*16+8)*S,(y-5)*S),((i*16+13)*S,y*S),((i*16+8)*S,(y+5)*S),((i*16+3)*S,y*S)],fill=A_ if i%2 else B_)
    return np.array(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
def massarTex():
    # a fine all-over pattern: about eighteen motifs round the head, two rows to a wrap
    w,h=2048,1024;P=bandTex();ph,pw=P.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);th=x/w*2*np.pi-np.pi;v=1-y/h;q,q2,cr=wraps(th,v);A=np.zeros((h,w,3),np.float32);sh=np.ones((h,w),np.float32)
    nz=cv2.GaussianBlur(np.hstack([rng.random((h,w)).astype(np.float32)]*3),(0,0),9)[:,w:2*w];nz=(nz-nz.mean())/nz.std()
    Pw=np.hstack([P,P[:,:8]]).astype(np.float32);Pw=cv2.GaussianBlur(Pw,(0,0),.55)
    smp=lambda u,t:cv2.remap(Pw,(u%pw).astype(np.float32),np.clip(t*(ph-1),0,ph-1).astype(np.float32),cv2.INTER_LINEAR)
    def lay(q,k):
        i=np.floor(q);f=q-i;u=(th/(2*np.pi)*2.6*pw+i*377+nz*2.2);fv=(1-f)*1.5+.02;row=np.floor(fv);p=smp(u+row*211,(fv-row))
        # creases run along each wrap; the edge of the next wrap throws a shadow on it
        c=.5+.5*np.sin(f*2*np.pi*3.2+nz*1.3+3*np.sin(th*2+i*2.1));c2=.5+.5*np.sin(f*2*np.pi*7.5+nz*2.4+4*np.sin(th*1.5+i));s=(.5+.5*sm(0,.2,f))*(1-.42*sm(.84,1,f))*(1-.13*c**3-.07*c2**4)
        plain=((np.mod(i,3)==0)&(k==1))|((k==0)&(i<=0));pl=np.maximum(plain.astype(np.float32),1-sm(.0,.05,f))[...,None];return p*(1-pl)+np.array([1,0,0],np.float32)*pl,s
    a1,s1=lay(q,0);a2,s2=lay(q2,1);m=sm(.46,.54,cr)[...,None];A=a1*(1-m)+a2*m;sh=s1*(1-m[...,0])+s2*m[...,0];sh*=1-.3*np.exp(-((cr-.5)/.05)**2);wv=.95+.05*np.sin(x*2.1)*np.sin(y*2.1);return A,(sh*wv*(1-.25*sm(.9,1,v)))
def kummaTex(kind=0):
    w,h=1024,256;im=cv(w,h);d=ImageDraw.Draw(im);top=int(h*.24)
    def L(p,c,wd):d.line([(x*S,y*S) for x,y in p],fill=c,width=int(wd*S),joint='curve')
    for y,c,wd in((h-8,A_,5),(h-20,B_,2),(top+2,A_,5),(top+13,B_,2)):L([(0,y),(w,y)],c,wd)
    n=16;st=w/n;m=(h+top)/2
    for i in range(n):
        x=(i+.5)*st
        if kind==0:
            for s in(1,-1):L([(x-st*.34,m+s*8),(x-st*.16,m+s*34),(x,m+s*52),(x+st*.16,m+s*34),(x+st*.34,m+s*8)],A_,6);L([(x-st*.17,m+s*4),(x,m+s*30),(x+st*.17,m+s*4)],B_,4)
            flower(d,x,m,11,A_,G_,8);flower(d,x+st/2,m-40,9,B_,G_,6);flower(d,x+st/2,m+40,9,B_,G_,6);L([(x+st/2-14,m),(x+st/2,m-14),(x+st/2+14,m),(x+st/2,m+14),(x+st/2-14,m)],A_,4)
        else:
            boteh(d,x,m,40,0,(A_,G_,B_,G_),1 if i%2 else -1);flower(d,x+st/2,m-34,8,A_,G_,6);flower(d,x+st/2,m+34,8,A_,G_,6);L([(x+st/2,m-22),(x+st/2,m+22)],B_,3)
    for i in range(0,w,7):d.ellipse([(i-1.1)*S,(h-14-1.1)*S,(i+1.1)*S,(h-14+1.1)*S],fill=A_)
    for r in range(3):
        for i in range(48):flower(d,(i+.5*(r%2))*w/48,12+r*17,4.5,A_ if r%2 else B_,G_,5)
    a=np.array(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255;y,x=np.mgrid[0:h,0:w];return a,(.95+.05*np.sin(x*1.1)*np.sin(y*1.1))
def paint(a,sh,c):
    c=[np.array([int(q[i:i+2],16) for i in(1,3,5)])/255 for q in c];o=a[...,:1]*c[0]+a[...,1:2]*c[1]+a[...,2:3]*c[2];o/=np.maximum(a.sum(-1,keepdims=True),.6);return o*sh[...,None]

# ---- the khanjar with its belt, the walking stick, the scented tassel
def sweep(C,R,n=14,flat=1.,up=(0,0,1),cap=True,v0=0,v1=1):
    C=np.array(C,float);m=len(C);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True);X=np.zeros((m,n+1,3));th=np.linspace(0,2*np.pi,n+1)
    for i in range(m):
        b=np.cross(T_[i],up);b/=np.linalg.norm(b);u=np.cross(b,T_[i]);X[i]=C[i]+np.outer(np.cos(th),b)*R[i]+np.outer(np.sin(th),u)*R[i]*flat
    U,V=np.meshgrid(np.linspace(0,1,n+1),np.linspace(v0,v1,m));a=grid(X,U,V);a.t=a.t[:,::-1].copy();return a
def place(a,u0,v0,u1,v1):a.uv=np.c_[u0+a.uv[:,0]*(u1-u0),v0+a.uv[:,1]*(v1-v0)].astype(np.float32);return a
def khanjar(b):
    ring=b.p[(np.abs(b.p[:,1]-1.0)<.035)&(b.w(ARM)<.3)];a=np.arctan2(ring[:,0],ring[:,2]);r=np.hypot(ring[:,0],ring[:,2]);n=49;th=np.linspace(-np.pi,np.pi,n);R=np.array([np.percentile(r[np.abs(np.angle(np.exp(1j*(a-t))))<.2],85) if (np.abs(np.angle(np.exp(1j*(a-t))))<.2).any() else .17 for t in th]);R=np.convolve(np.r_[R[-4:-1],R,R[1:4]],np.ones(5)/5,'same')[3:-3]
    H=np.array([[.0,-.024],[.007,-.024],[.009,-.012],[.009,.012],[.007,.024],[0,.024]]);X=np.zeros((6,n,3))
    for j,(o,y) in enumerate(H):X[j]=np.c_[np.sin(th)*(R+o),1.0+y-.012*np.cos(th)*0+0*th,np.cos(th)*(R+o)]
    U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,6));belt=place(grid(X,U*1,V),0,.0,1,.25);z=np.interp(0,th,R)+.022
    t=np.linspace(0,1,18);px=np.interp(t,[0,.35,.6,.8,1],[-.012,-.004,.018,.052,.088]);py=np.interp(t,[0,.35,.6,.8,1],[1.055,.975,.93,.912,.925]);k=np.ones(5)/5;px=np.convolve(np.pad(px,2,'edge'),k,'valid');py=np.convolve(np.pad(py,2,'edge'),k,'valid');zz=z-.05*np.maximum(0,px)**1.0*.9
    sh=place(sweep(np.c_[px,py,zz],np.interp(t,[0,.05,.1,.5,.85,.96,1],[.027,.030,.0265,.0245,.017,.012,.002]),16,.5,up=(0,0,1)),0,.25,1,.75)
    h=np.linspace(0,1,14);hil=place(sweep(np.c_[-.012-.010*h,1.048+.112*h,np.full(14,z)],np.interp(h,[0,.08,.2,.5,.72,.8,.92,1],[.022,.0235,.015,.0115,.017,.029,.032,.004]),16,.55),0,.75,1,1)
    rings=[]
    for x0,y0 in((-.05,.99),(-.028,.99),(.03,.985),(.05,.985)):
        q=np.linspace(0,2*np.pi,13);rings.append(place(sweep(np.c_[x0+np.cos(q)*.009,y0+np.sin(q)*.009,np.full(13,z-.006)],np.full(13,.0022),6),0,.6,.1,.62))
    
    for q in(sh,hil,*rings):q.p[:,0]*=1.18;q.p[:,1]=1.0+(q.p[:,1]-1.0)*1.18;q.p[:,2]=z+(q.p[:,2]-z)*1.18+.003
    a=join([bind(x,0) for x in(belt,sh,hil,*rings)]);return a
def khanjarTex():
    w,h=512,512;im=Image.new('RGB',(w*2,h*2),(196,198,200));d=ImageDraw.Draw(im);G=(206,164,84);D=(92,90,92)
    def dot(x,y,r,c):d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    # belt: woven silver thread on brown, bottom quarter
    y0=h*2*.75
    d.rectangle([0,y0,w*2,h*2],fill=(112,72,44))
    for i in range(0,w*2,16):
        for j in range(9):
            y=y0+20+j*24;c=(214,214,212) if (i//16+j)%3 else G;d.polygon([(i,y),(i+8,y-9),(i+16,y),(i+8,y+9)],fill=c)
    for y in(y0+7,h*2-9):d.line([0,y,w*2,y],fill=(224,222,216),width=9)
    # sheath: bands of filigree
    a,b=h*2*.25,h*2*.75
    for k in range(22):
        y=a+(b-a)*k/22;gold=k%7 in(0,1);d.rectangle([0,y,w*2,y+(b-a)/22-3],fill=G if gold else (202,204,206));d.line([0,y,w*2,y],fill=D,width=4)
        for i in range(0,w*2,20):
            c=(238,236,230) if not gold else (240,212,140);dot(i+(k%2)*10,y+12,6.5,D);dot(i+(k%2)*10,y+11,4.2,c)
    # hilt: horn and silver with studs
    d.rectangle([0,0,w*2,a],fill=(210,206,196))
    for k in range(9):
        y=a*k/9;d.line([0,y,w*2,y],fill=(150,140,120) if k%2 else G,width=6)
        for i in range(0,w*2,34):dot(i+(k%2)*17,y+14,6,G if k%2 else (236,234,230))
    a=np.array(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255;n=cv2.GaussianBlur(rng.random((h,w)).astype(np.float32),(0,0),1.2);return a*(.9+.35*(n-.5))[...,None]
def stick():
    x0=-.262;t=np.linspace(0,1,10);c=[(x0,.0,.03)]+[(x0,.0+.86*k,.03+.02*k) for k in t[1:]]+[(x0,.86+.035*np.sin(a),.05+.035-.035*np.cos(a)) for a in np.linspace(.5,3.0,8)];return bind(place(sweep(c,[.009]*10+[.0115]*7+[.009],9,up=(1,0,0)),0,0,1,1),15)
def tassel(b):
    q=b.p[(b.p[:,2]>.0)&(b.w(ARM)<.3)&(np.abs(b.p[:,0])<.09)];T=cKDTree(q[:,:2]);z=lambda y:float((lambda d,k:np.average(q[k,2],weights=1/(d+.004)))(*T.query([.028,min(y,1.475)],4)))+.007
    ys=np.array([1.487,1.47,1.44,1.40,1.37,1.362,1.355,1.345,1.32,1.29,1.285]);r=np.array([.0022,.0025,.0025,.0025,.003,.0062,.0065,.004,.0068,.0082,.001]);return bind(place(sweep([(.028+.004*np.sin(i),y,float(z(y))+rr*.6) for i,(y,rr) in enumerate(zip(ys,r))],r,8),0,0,1,1),20)

# ---- working clothes and everyday clothes: the cloth that takes a colour is marked in alpha
def outfit(n,kind):
    a,m=P(n,'body');im=tex(m);pm,mk=posmap(a,1024,1024);x,y,z=pm[...,0],pm[...,1],pm[...,2];L=lum(im);h=sat(im)
    hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);H=hsv[...,0];blue=sm(180,195,H)*(1-sm(245,260,H))*sm(.12,.25,hsv[...,1])
    skin=sm(.12,.2,h)*(1-sm(40,60,H))
    if kind in('cover','police'):c=blue
    elif kind=='shirt':c=sm(180,192,H)*sm(.28,.36,L)*(1-sm(245,260,H))
    else:c=np.maximum((1-skin)*(y>.925)*(np.where(np.abs(x)>.2,y>1.12,1)),(np.abs(x)<.185)*(((y>.93)&(y<1.40))|((y>.875)&(L<.2)&(h<.07))))
    c=cv2.GaussianBlur(grow(c*mk,mk),(0,0),1.0);c=np.clip(c*1.3-.12,0,1);L=np.clip(cv2.GaussianBlur(L,(0,0),14)+.0,.02,1)*.0+.5+.35*(cv2.GaussianBlur(L,(0,0),3)-cv2.GaussianBlur(L,(0,0),16)) if kind=='tee' else L;med=np.median(L[c>.9]);g=np.clip(.74*np.clip(L/med,0,1.35),0,1);out=im*(1-c[...,None])+g[...,None]*c[...,None];band=np.zeros_like(L)
    if kind=='cover':
        arm=np.abs(x)>.2;
        for y0,w,q in((1.205,.026,arm),(.98,.024,arm),(.42,.028,~arm),(1.13,.026,~arm)):band=np.maximum(band,(np.abs(y-y0)<w)*q)
        band=band*(c>.3);gr=.80+.06*np.sin(x*900)*np.sin(y*900);out=out*(1-band[...,None])+(gr*np.clip(L/med,.7,1.15))[...,None]*band[...,None];c=c*(1-band)
    if kind=='police':
        # plain shoulders and sleeves: no badge of any real force
        b=(np.abs(x)>.17)&(y>1.2)&(y<1.45);out[b]=.74*np.clip(cv2.GaussianBlur(L,(0,0),9)[b]/med,.8,1.1)[:,None];c[b]=1;sh=(np.abs(x)>.088)&(np.abs(x)<.162)&(y>1.42)&(np.abs(z+.022)<.024);out[sh]=np.array([.07,.09,.17]);c[sh]=0
    if kind=='police':
        # silver stars on the shoulders, a silver buckle and a plain name strip that only says «police»
        from PIL import ImageFont
        f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',58);im2=Image.new('L',(320,96),0);ImageDraw.Draw(im2).text((160,46),'شرطة',font=f,fill=255,anchor='mm');ti=np.array(im2).astype(np.float32)/255
        for cx in(.112,.138):
            r=np.hypot(np.abs(x)-cx,z+.022);t=np.arctan2(z+.022,np.abs(x)-cx);k=(r<.0072*(.62+.38*np.cos(t*5)))&(y>1.41);out[k]=np.array([.86,.88,.92]);c[k]=0
        k=(np.abs(x)<.027)&(z>.04)&(y>.93)&(y<1.06)&(L<.16)&(c<.3);yb=np.median(y[k]) if k.any() else 0;k=(np.abs(x)<.027)&(z>.04)&(np.abs(y-yb)<.019)&(c<.5);e=np.maximum(np.abs(x)/.027,np.abs(y-yb)/.019);out[k]=(.60+.16*np.cos(y*1900)[...,None]*(e<.7)[...,None]+.16*(e>.8)[...,None])[k]*np.array([.95,.97,1.]);print('buckle',yb,k.sum())
        u=(x+.128)/.078;v=(1.372-y)/.0235;k=(u>0)&(u<1)&(v>0)&(v<1)&(z>.02);ed=(np.minimum(u,1-u)<.035)|(np.minimum(v,1-v)<.1);tx=cv2.remap(ti,np.clip(u*320,0,319).astype(np.float32),np.clip(v*96,0,95).astype(np.float32),cv2.INTER_LINEAR);col=np.array([.05,.09,.24])*(1-tx[...,None])+tx[...,None]*.92;col[ed]=.8;out[k]=col[k];c[k]=0;print('tag',k.sum())
    q=pad(np.dstack([out,c]),mk);return a,q,tex(m,512,'normal')
# ---- women: face, abaya, and the long embroidered dress
FF=dict(layla='Female_Adult_10',noor='Female_Adult_06',salma='Female_Adult_09',huda='Female_Adult_03',amal='Female_Adult_11',rahma='Medical_Female_01',jokha='Medical_Female_02',asma='Business_Female_04',zain='Business_Female_01')
_ref=None
def fhead(k):
    global _ref
    if _ref is None:
        q=P('Female_Adult_10','head')[0];_ref=cKDTree(q.p)
    h,m=P(FF[k],'head');c=h.p[h.t].mean(1);d=_ref.query(c)[0];im=tex(m);uv=h.uv[h.t].mean(1);col=im[np.clip(((1-uv[:,1])*1024).astype(int),0,1023),np.clip((uv[:,0]*1024).astype(int),0,1023)]
    keep=(d<.021)&(c[:,1]>1.47)&~((lum(col)<.13)&(np.abs(c[:,0])>.047))&~((sat(col)<.12)&(lum(col)>.4)&((c[:,1]<1.55)|(np.abs(c[:,0])>.05)))
    iris=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);bl=sm(90,120,iris[...,0])*(1-sm(250,270,iris[...,0]))*sm(.12,.2,iris[...,1]);im=im*(1-bl[...,None])+lum(im)[...,None]*np.array([.75,.45,.28])*bl[...,None]
    if k=='noor':keep&=~((sat(col)<.1)&(c[:,2]<.055)&((np.abs(c[:,0])>.05)|(c[:,1]>1.665)))
    return h.keep(keep),im,m
def brown(im,cx=270,cy=955,R=19):
    # every eye lies at the same spot of these pictures: its iris turns a deep brown, light and lashes stay
    y,x=np.mgrid[0:1024,0:1024];L=cv2.GaussianBlur(lum(im).astype(np.float32),(0,0),3);w=np.hypot(x-cx,y-cy)<16;q=np.where(w,L,9);cy1,cx1=np.unravel_index(q.argmin(),q.shape)
    if np.hypot(cx1-cx,cy1-cy)>6:print('iris elsewhere',end=' ');return im
    cy,cx=cy1,cx1;d=np.hypot(x-cx,y-cy);m=(sm(R+1.5,R-2,d)*(1-sm(.62,.8,lum(im))))[...,None];g=lum(im)[...,None];print('iris',cx,cy,end=' ');return (im*(1-m)+np.clip(g*np.array([1.12,.66,.38])*.92,0,1)*m).astype(np.float32)
def under(h,im,k):
    # the snug cap worn below a scarf: a strip laid over brow and temples, so no gap shows between face and cloth
    ey=np.load(X2+FF[k]+'.npz')['J'][17][1];W,H=41,9;th=np.radians(np.linspace(-98,98,W));p=h.p;a=np.arctan2(p[:,0],p[:,2]-CZ);rr=np.hypot(p[:,0],p[:,2]-CZ);lo=ey+np.interp(np.abs(np.degrees(th)),[0,25,45,62,78,98],[.066,.063,.050,.018,-.030,-.075]);X=np.zeros((H,W,3));R=np.zeros((H,W))
    Tk=cKDTree(np.c_[a*.09,p[:,1]])
    for j in range(H):
        y=lo+(j/(H-1))**.9*(.030+.034*sm(25,60,np.abs(np.degrees(th))))
        for i in range(W):
            d,n=Tk.query([th[i]*.09,min(y[i],ey+.070)],5);R[j,i]=np.average(rr[n],weights=1/(d+.003))*np.sqrt(max(.05,1-(max(0,y[i]-(ey+.056))/.058)**2))-.004*(j/(H-1))**2
        X[j,:,1]=y
    R=cv2.GaussianBlur(cv2.copyMakeBorder(R.astype(np.float32),0,0,4,4,cv2.BORDER_REPLICATE),(9,1),1.6)[:,4:-4]+np.array([.0022,.0042,.0046]+[.0044]*(H-3))[:,None];X[...,0]=np.sin(th)*R;X[...,2]=np.cos(th)*R+CZ
    mk=posmap(h,1024,1024)[1];D=cv2.distanceTransform((~mk).astype(np.uint8)[4:-4,4:-4],cv2.DIST_L2,5);yy,xx=np.unravel_index(D.argmax(),D.shape);q=int(min(D.max()-3,26));yy+=4;xx+=4;im=brown(im);al=np.ones((1024,1024));al[max(yy-q,0):yy+q,max(xx-q,0):xx+q]=0;print('cap',k,q)
    c=bind(grid(X,np.full((H,W),(xx+.5)/1024),np.full((H,W),1-(yy+.5)/1024)),13);return join([h,c]),np.dstack([im,al])
def gold(x,y,z,kind,sleeves=1):
    """embroidery laid out on the body itself, 0..1"""
    f=lambda u,v:(np.maximum(np.cos(u)*np.cos(v),0)**6*.9+.7*(np.abs(np.cos(u*.5+v*.5))>.985)+.7*(np.abs(np.cos(u*.5-v*.5))>.985))
    front=z>.0;ax=np.abs(x);arm=(ax>.185)&bool(sleeves)
    if kind=='abaya':
        tw=.036*np.clip((1.385-y)/.075,0,1)**.6;e=((ax<tw-.002)&(ax>.004)&front&(y<1.385)&(y>.06))*np.clip(f(x*420,y*210),0,1)+((np.abs(ax-tw)<.0022)&front&(y<1.385)&(tw>.004));cu=(y<.93)&(y>.865)&arm;e=np.maximum(e,cu*np.clip(f(np.arctan2(z,ax-.21)*9,y*260),0,1));return np.clip(e,0,1)
    p=((ax<.095)&front&~arm)*np.clip(f(x*130,y*78),0,1);p=np.maximum(p,((np.abs(ax-.098)<.004)&front&~arm));th=np.arctan2(x,z)
    hem=(y<.40)&~arm;p=np.maximum(p,hem*np.clip(f(th*18,y*95),0,1));
    for y0 in(.405,.30,.10):p=np.maximum(p,(np.abs(y-y0)<.005)&~arm)
    p=np.maximum(p,arm*(y<1.06)*np.clip(f(np.arctan2(z,ax-.21)*7,y*170)*1.2,0,1));dots=(np.cos(th*24)*np.cos(y*70)>.93)&~arm;p=np.maximum(p,dots*.9);return np.clip(p,0,1)
def clothmap(im,a,sel,base=.62):
    pm,mk=posmap(a,1024,1024);L=lum(im);c=sel(im,pm)*mk;c=np.clip(cv2.GaussianBlur(grow(c,mk),(0,0),1)*1.3-.12,0,1);med=np.median(L[c>.9]);L2=cv2.GaussianBlur(L,(0,0),.7);g=np.clip(base*np.clip(L2/med,.25,1.5),0,1);return pad(im*(1-c[...,None])+g[...,None]*c[...,None],mk),c,pm
def enc(o,c,e):
    # gold thread is told by green above red
    o=o.copy();e=(e*c)[...,None];return np.dstack([o*(1-e)+np.array([.25,.95,.25])*o.mean(-1,keepdims=True).clip(.45,.7)*1.4*e,c])
def outline(lo):
    """the outside of a hanging robe as radii by height and direction, folds included"""
    TH=np.linspace(-np.pi,np.pi,97);YS=np.linspace(.07,1.03,40);a=np.arctan2(lo.p[:,0],lo.p[:,2]);r=np.hypot(lo.p[:,0],lo.p[:,2]);RT=np.zeros((40,97),np.float32)
    for j,y in enumerate(YS):
        for i,t in enumerate(TH):
            d=np.abs(np.angle(np.exp(1j*(a-t))))/.09;e=np.abs(lo.p[:,1]-y)/.03;w=np.exp(-d*d-e*e);w=w*np.exp((r-r[w>.05].max() if (w>.05).any() else 0)*60);RT[j,i]=(w*r).sum()/max(w.sum(),1e-9)
    RT=cv2.GaussianBlur(np.hstack([RT[:,:-1]]*3),(3,3),0)[:,96:193];return np.hstack([RT[:,:96],RT[:,:1]]),TH,YS
def robe(up,YC,kind,wide=1.):
    """a woman's robe from shoulder to hem in one length: skirt, its embroidery, sandals and the trousers above them"""
    s,_=P('Male_Adult_21','body');s.p=s.p*np.float32([.93,.956,.93]);F,mf=P('Female_Adult_10','body');fc=comps(F.p,F.t);im=tex(mf);uv=F.uv[F.t].mean(1);col=im[np.clip(((1-uv[:,1])*1024).astype(int),0,1023),np.clip((uv[:,0]*1024).astype(int),0,1023)];sole=np.isin(fc,[u for u in np.unique(fc) if (fc==u).sum()==170])
    toes=(F.p[F.t][:,:,1].max(1)<.16)&(F.w([11,12,8,10])[F.t].min(1)>.5)&(sat(col)>.22);ft=F.keep(sole|toes);print('feet',toes.sum())
    src=s.keep(((s.p[:,1]<1.01)&(s.w(ARM)<.4)&(s.p[:,1]>.05)&(s.w([11,12])<.6))[s.t].all(1));RT,TH,YS=outline(src);up,loop=clip(up,YC);lo=skirt(loop,RT*wide,TH,YS,YC,src)
    pl,mk=posmap(lo,1024,1024);g,_=skirtTex();g=cv2.resize(g[...,0],(1024,1024))/.84*(.60 if kind=='abaya' else .66);A2=enc(np.repeat(pad(g[...,None],mk),3,2) if g.ndim==2 and 0 else np.repeat(g[...,None],3,2),np.ones((1024,1024),np.float32),gold(pl[...,0],pl[...,1],pl[...,2],kind,0)*mk);legs=[]
    for sg,b in((1,8),(-1,10)):
        q=F.p[np.unique(F.t[toes])];q=q[q[:,0]*sg>0];an=q[(q[:,1]>q[:,1].max()-.02)].mean(0);yy=np.array([max(.05,q[:,1].max()-.03),.12,.2,.3,.4,.46,.52,.62,.74]);rr=np.array([.036,.040,.043,.045,.045,.043,.043,.046,.05])
        l=bind(sweep([(an[0]*(1-.1*y),y,an[2]*(1-min(1,y*2))-.006) for y in yy],rr,12),b);kn=sm(.44,.54,l.p[:,1]);l.si[:,1]=b-1;l.sw[:,0]=1-kn;l.sw[:,1]=kn;l.uv=np.c_[l.uv[:,0]*.1+.02,.985-.01*l.uv[:,1]].astype(np.float32);legs.append(l)
    return up,ft,lo,legs,A2,mf
def hold(up,ft,lo,legs,rest=0):return np.r_[np.zeros(len(up.p),bool),np.ones(len(ft.p),bool),np.zeros(len(lo.p),bool),np.ones(sum(len(l.p) for l in legs),bool),np.zeros(rest,bool)]
def sew(b,YC):
    # one surface to the light across the seam and round the back
    b.n=nrm(b,lambda p:(np.abs(p[:,1]-YC)<.045)&(np.abs(p[:,0])<.22));_,i=np.unique(np.round(b.p*2e4),axis=0,return_inverse=True);i=i.ravel();q=np.zeros((i.max()+1,3));low=(b.p[:,1]<YC+.01);np.add.at(q,i[low],b.n[low]);q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6);b.n[low]=q[i[low]];return b
def abaya():
    a,m=P('Female_Adult_10','body');im=tex(m);o,c,pm=clothmap(im,a,lambda im,p:((sat(im)<.09)&(lum(im)<.35)&(p[...,1]>.085)).astype(np.float32),.6);YC=1.0;arm=a.w(ARM)>.4;D=dense(a);f=(1-sm(1.02,1.22,a.p[:,1]))*~arm;D[:,ARM]*=(1-f)[:,None];D/=np.maximum(D.sum(1,keepdims=True),1e-6);k=np.argsort(-D,1)[:,:a.si.shape[1]];a.si=k;a.sw=np.take_along_axis(D,k,1)
    seam=np.exp(-((pm[...,1]-1.0)/.07)**2)*(np.abs(pm[...,0])<.22)*c;o=o*(1-seam[...,None])+.6*seam[...,None]
    u=a.keep(((a.p[:,1]>.86)|arm)[a.t].all(1));u,ft,lo,legs,A2,mf=robe(u,YC,'abaya',1.03)
    A1=enc(o,c,gold(pm[...,0],pm[...,1],pm[...,2],'abaya'));W=np.zeros((1024,1536,4),np.float32);W[:,:1024]=A1;W[:512,1024:]=cv2.resize(A2,(512,512),interpolation=cv2.INTER_AREA);N=np.zeros((1024,1536,3),np.float32)+[.5,.5,1];nm=tex(m,k='normal');nm=nm*(1-seam[...,None])+np.array([.5,.5,1],np.float32)*seam[...,None];N[:,:1024]=nm
    for q in(u,ft):q.uv[:,0]*=2/3
    for q in(lo,*legs):q.uv[:,0]=2/3+.002+q.uv[:,0]*(1/3-.004);q.uv[:,1]=.5+q.uv[:,1]*.499
    b=join([u,ft,lo,*legs]);b.still=hold(u,ft,lo,legs);return sew(b,YC),W,cv2.resize(N,(768,512),interpolation=cv2.INTER_AREA)
def dress():
    a,m=P('Female_Adult_06','body');h,mh=P('Female_Adult_06','head');f,_,_=fhead('noor');T_=cKDTree(f.p[f.t].mean(1));sc=h.keep(T_.query(h.p[h.t].mean(1))[0]>1e-4);eye=comps(sc.p,sc.t);sc=sc.keep(~np.isin(eye,[u for u in np.unique(eye) if (eye==u).sum()<130]))
    YC=.97;arm=a.w(ARM)>.4;up=a.keep(((a.p[:,1]>.80)|arm)[a.t].all(1));up,ft,lo,legs,A2,mf=robe(up,YC,'dress',1.04)
    o,c,pm=clothmap(tex(m),a,lambda im,p:((cv2.cvtColor(im,cv2.COLOR_RGB2HSV)[...,0]>40)&(p[...,1]>.1)).astype(np.float32),.66);A1=enc(o,c,gold(pm[...,0],pm[...,1],pm[...,2],'dress'))
    o,c,ps=clothmap(tex(mh),sc,lambda im,p:np.ones(im.shape[:2],np.float32),.72);xx,yy=ps[...,0],ps[...,1];th=np.arctan2(xx,ps[...,2]-CZ);dots=((np.cos(th*30)*np.cos(yy*170)>.9)*.9);A3=enc(o,c,dots)
    W=np.zeros((1024,2048,4),np.float32);W[:,:1024]=A1;W[:512,1024:1536]=cv2.resize(A2,(512,512),interpolation=cv2.INTER_AREA);W[512:,1024:1536]=np.dstack([tex(mf,512),np.zeros((512,512))]);W[:512,1536:]=cv2.resize(A3,(512,512),interpolation=cv2.INTER_AREA)
    up.uv[:,0]*=.5;ft.uv=np.c_[.5+ft.uv[:,0]*.25,ft.uv[:,1]*.5].astype(np.float32)
    for q in(lo,*legs):q.uv=np.c_[.501+q.uv[:,0]*.248,.5+q.uv[:,1]*.499].astype(np.float32)
    sc.uv=np.c_[.75+sc.uv[:,0]*.25,.5+sc.uv[:,1]*.5];b=join([up,ft,lo,*legs,sc]);b.scarf=len(sc.p);b.still=hold(up,ft,lo,legs,len(sc.p));return sew(b,YC),W,None
def dye(W,t,g=(.85,.66,.3)):
    o=W[...,:3];c=W[...,3:];e=np.clip((o[...,1:2]-o[...,:1])*3,0,1)*c;b=o.mean(-1,keepdims=True)*np.array(t)*1.5;return png(np.dstack([np.clip(o*(1-c)+c*(b*(1-e)+np.array(g)*e),0,1),np.ones(W.shape[:2])]))

def kid(k):
    n=dict(mazin='Male_Child_01',bader='Male_Child_02')[k];h,m=P(n,'head');return h,tex(m),m
def child_fit(h):
    j=1.201;top=np.percentile(h.p[:,1],99.7);q=h.p[(h.p[:,1]>top-.09)&(h.p[:,1]<top-.05)];wx=np.percentile(np.abs(q[:,0]),97)
    A=head('sami')[0];ta=np.percentile(A.p[:,1],99.7);qa=A.p[(A.p[:,1]>ta-.09)&(A.p[:,1]<ta-.05)];wa=np.percentile(np.abs(qa[:,0]),97);sx=wx/wa*1.03;zc=(np.percentile(q[:,2],98)+np.percentile(q[:,2],2))/2;za=(np.percentile(qa[:,2],98)+np.percentile(qa[:,2],2))/2
    return [round(float(sx),4),round(float(top-ta*sx),4),round(float(zc-za*sx),4)]
def girl():
    b,mb=P('Female_Child_02','body');h,mh=P('Female_Child_02','head');JG=np.load('/home/claude/dl/pp/x2/Female_Child_02.npz')['J']
    def green(im,p):q=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);return ((q[...,0]>70)&(q[...,0]<190)&(p[...,1]>.09)).astype(np.float32)
    def red(im,p):q=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);return (((q[...,0]>320)|(q[...,0]<3))&(q[...,1]>.45)).astype(np.float32)
    k=.76;o,c,p=clothmap(tex(mb),b,green,.66);save('girl',b,enc(o,c,gold(p[...,0]/k,p[...,1]/k,p[...,2]/k,'dress')),tex(mb,512,'normal'),86,dict(b=.66,J=JG.round(4).tolist(),f=1))
    save('h_reem',h,tex(mh),tex(mh,512,'normal'),86,dict(kid=1,own=1))
def more():
    for k in('talal','yusuf','hamdan','khalfan','amin'):
        h,im,pm,mk,m=head(k);b=beard(pm,im)*mk;im=brown(im);save('h_'+k,h,np.dstack([im,b]),tex(m,512,'normal'),86)
    h,im,m=fhead('zain');h,im=under(h,im,'zain');save('h_zain',h,im,tex(m,512,'normal'),86,dict(f=1));girl()
def build():
    b,W,N=dish();kh=khanjar(b);save('dish',b,W,N,86,dict(b=.86,J=J.round(4).tolist()));save('khanjar',kh,khanjarTex());save('stick',stick(),np.full((8,8,3),1.)*np.array([.34,.2,.11]));save('tassel',tassel(b),np.full((8,8,3),.93))
    mt,ms=massarTex();save('massar',massar(),np.dstack([mt,ms]),q=44)
    for i in(0,1):
        t,q=kummaTex(i);save('kumma'+str(i or ''),kumma(),np.dstack([t,q]),q=90)
    for n,kd,o in(('Construction_Male_05','cover','cover'),('Police_Male_01','police','police'),('Male_Adult_08','shirt','shirt'),('Male_Adult_09','tee','tee')):
        a,W,N=outfit(n,kd);save(o,a,W,N,86,dict(b=.74,J=J.round(4).tolist()))
    a,W,N=abaya();save('abaya',a,W,N,88,dict(b=.6,J=JF.round(4).tolist(),f=1));a,W,_=dress();save('dress',a,W,None,88,dict(b=.66,J=JF.round(4).tolist(),f=1))
    a,m=P('Construction_Male_05','helmet');im=tex(m,512);save('helmet',a,np.dstack([np.repeat(np.clip(lum(im)[...,None]/np.median(lum(im)[lum(im)>.5])*.86,0,1),3,2),(sat(im)<.12)*1.]),extra=dict(b=.86))
    h,m=P('Police_Male_01','head');c=comps(h.p,h.t);a=h.keep(np.isin(c,[u for u in np.unique(c) if (c==u).sum()==340]));im=tex(m);o,cc,_=clothmap(im,a,lambda i,p:np.ones(i.shape[:2],np.float32),.7);u0=a.uv.min(0)-.004;u1=a.uv.max(0)+.004;X0,X1,Y0,Y1=int(u0[0]*1024),int(u1[0]*1024),int((1-u1[1])*1024),int((1-u0[1])*1024);a.uv=(a.uv-[X0/1024,1-Y1/1024])/[(X1-X0)/1024,(Y1-Y0)/1024];save('pcap',a,np.dstack([o,cc])[Y0:Y1,X0:X1],extra=dict(b=.7))
    for k in HEAD:
        h,im,pm,mk,m=head(k);b=beard(pm,im)*mk;im=brown(im);save('h_'+k,h,np.dstack([im,b]),tex(m,512,'normal'),86)
    for k in FF:
        if k in('huda','amal'):continue
        h,im,m=fhead(k);h,im=under(h,im,k);save('h_'+k,h,im,tex(m,512,'normal'),86,dict(f=1))
    for k in('mazin','bader'):
        h,im,m=kid(k);save('h_'+k,h,im,tex(m,512,'normal'),84,dict(kid=1,hat=child_fit(h)))
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='hats':mt,ms=massarTex();save('massar',massar(),np.dstack([mt,ms]),q=44);sys.exit()
    if len(sys.argv)>1 and sys.argv[1]=='police':
        a,W,N=outfit('Police_Male_01','police');save('police',a,W,N,90,dict(b=.74,J=J.round(4).tolist()));save('beret',beret(),beretTex(),extra=dict(b=.7),q=88);sys.exit()
    if len(sys.argv)>1 and sys.argv[1]=='men':
        for k in [*HEAD,'talal','yusuf','hamdan','khalfan','amin']:
            h,im,pm,mk,m=head(k);b=beard(pm,im)*mk;im=brown(im);save('h_'+k,h,np.dstack([im,b]),tex(m,512,'normal'),86)
        sys.exit()
    if len(sys.argv)>1 and sys.argv[1]=='women':
        for k in FF:
            if k in('huda','amal'):continue
            h,im,m=fhead(k);h,im=under(h,im,k);save('h_'+k,h,im,tex(m,512,'normal'),86,dict(f=1))
        a,W,N=abaya();save('abaya',a,W,N,88,dict(b=.6,J=JF.round(4).tolist(),f=1));sys.exit()
    if len(sys.argv)>1 and sys.argv[1]=='robes':
        b,W,N=dish();save('dish',b,W,N,86,dict(b=.86,J=J.round(4).tolist()));a,W,N=abaya();save('abaya',a,W,N,88,dict(b=.6,J=JF.round(4).tolist(),f=1));a,W,_=dress();save('dress',a,W,None,88,dict(b=.66,J=JF.round(4).tolist(),f=1));sys.exit()
    if len(sys.argv)>1:
        if sys.argv[1]!='more':build()
        else:more()
        sys.exit()
    R=[];al=lambda x:png(np.dstack([x,np.ones(x.shape[:2])]));V=lambda Q:[soft.view(Q,0),soft.view(Q,.8),soft.view(Q,3.14),soft.view(Q,0,1.6,.42),soft.view(Q,.9,1.6,.42),soft.view(Q,.2,.8,.7)]
    ab=abaya();dr=dress()
    for k,(b,W,_),t in(('salma',ab,(.12,.2,.28)),('rahma',ab,(.10,.10,.12)),('noor',dr,(.42,.07,.12)),('jokha',dr,(.1,.3,.25))):
        h,im,m=fhead(k);R.append(V([(h.p,h.uv,h.t,al(im),(1,1,1)),(b.p,b.uv,b.t,dye(W,t),(1,1,1))]))
    for k,n,kd,t in(('nabil','Male_Adult_09','tee',(.9,.9,.88))):
        b,W,_=outfit(n,kd);h,im,pm,mk,m=head(k);R.append(V([(h.p,h.uv,h.t,al(im),(1,1,1)),(b.p,b.uv,b.t,dye(W,t),(1,1,1))]))
    b,W,N=dish();I=png(W);I[...,3]=255;K=kumma()
    for k in('mazin','bader'):
        h,im,m=kid(k);f=child_fit(h);print(k,f);kp=K.p*f[0]+np.array([0,f[1],f[2]]);R.append([*V([(h.p,h.uv,h.t,al(im),(1,1,1)),(kp,K.uv,K.t,al(paint(*kummaTex(0),('#f6f2e8','#1f6f78','#5aa7ad'))),(1.1,1.1,1.1)),(b.p*.79,b.uv,b.t,I,(1,1,1))])[:3],*[soft.view([(h.p,h.uv,h.t,al(im),(1,1,1)),(kp,K.uv,K.t,al(paint(*kummaTex(0),('#f6f2e8','#1f6f78','#5aa7ad'))),(1.1,1.1,1.1)),(b.p*.79,b.uv,b.t,I,(1,1,1))],y,1.33,.42) for y in(0,.9,1.6)]])
    soft.sheet(R,'fo7.jpg')
