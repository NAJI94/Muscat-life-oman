# a head of the game made finer: the face cut into smaller triangles and laid on the smooth surface of the fitted scan model; the photographs, bones and seams stay
from icp import *
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def merge(si,sw,i,j):
    S=np.c_[si[i],si[j]].astype(int);W=np.c_[sw[i],sw[j]]*.5;o=np.zeros((len(i),24));r=np.repeat(np.arange(len(i)),8);np.add.at(o,(r,S.ravel()),W.ravel());k=np.argsort(-o,1)[:,:4];w=np.take_along_axis(o,k,1);return k.astype(np.uint8),w/w.sum(1,keepdims=True)
def weld(p):
    _,inv=np.unique(np.round(p*20000).astype(int),axis=0,return_inverse=True);return inv.ravel()
def regions(p,ey,fem,si,sw):
    """w: how far a point follows the model; a: how far it lies on its surface"""
    z=p[:,2]-(ey[2]-.094);e=p[:,1]-ey[1];ax=np.abs(p[:,0]);k=ey[0]/.0319
    w=sm(.012,.046,z)*sm(.078,.045,e)*sm(-.150,-.112,e+.0*z)*(1-sm(-.095,-.112,e)*sm(.085,.055,z))
    if fem:w=w*sm(.058,.030,e)*sm(.018,.052,z)*sm(.060,.050,ax*(1+1.2*np.maximum(0,e)/.05*.25)) # the edge of the cloth stays as it was cut
    ball=(sw*np.isin(si,[17,18])).sum(1)>.5;lid=(sw*(si==19)).sum(1)
    r=np.sqrt((ax-ey[0])**2+(e*1.25)**2);eye=sm(.0135*k,.0235*k,r);w=w*eye*(1-lid);w[ball]=0
    m=1-(sm(.036,.028,ax)*sm(-.038,-.046,e)*sm(-.082,-.074,e));nos=1-sm(.022,.016,ax)*sm(-.028,-.034,e)*sm(-.052,-.046,e)
    return w,w*m*nos*sm(.0205*k,.029*k,r),ball
def finer(q,minl=.0045,deep=None):
    h,p,uv,t=q['h'],q['p'],q['uv'],q['t'];_,_,_,si,sw,_=load(q['n']);b=None;ey=np.array(h['Jh'][17]);n0=q['N0'];inv=weld(p);nw=np.zeros((inv.max()+1,3));np.add.at(nw,inv,nrm(p,t)*1);nw/=np.maximum(np.linalg.norm(nw,axis=1,keepdims=True),1e-9);nw=nw[inv]
    w,a,ball=regions(p,ey,h.get('f'),si,sw);isl=(w>.02)|((np.abs(np.abs(p[:,0])-ey[0])<.03)&(np.abs(p[:,1]-ey[1])<.022)&(p[:,2]>ey[2]-.045)&~ball)
    if deep is not None:isl=isl&~deep
    E={};P=list(p);UV=list(uv);A=[];B=[]
    def mid(i,j):
        k=(min(i,j),max(i,j))
        if not(isl[i] and isl[j]) or np.linalg.norm(p[i]-p[j])<minl:return -1
        if k not in E:E[k]=len(p)+len(A);A.append(k[0]);B.append(k[1])
        return E[k]
    o=[]
    for x,y,z in t:
        m=[mid(x,y),mid(y,z),mid(z,x)];c=[x,y,z];s=sum(v>=0 for v in m)
        if s==0:o.append((x,y,z))
        elif s==3:o+=[(x,m[0],m[2]),(m[0],y,m[1]),(m[2],m[1],z),(m[0],m[1],m[2])]
        elif s==1:
            i=[v>=0 for v in m].index(True);u,v,g=c[i],c[(i+1)%3],c[(i+2)%3];o+=[(u,m[i],g),(m[i],v,g)]
        else:
            i=[v<0 for v in m].index(True);u,v,g=c[i],c[(i+1)%3],c[(i+2)%3];m1,m2=m[(i+1)%3],m[(i+2)%3];o+=[(m1,g,m2),(u,v,m1),(u,m1,m2)]
    A=np.array(A);B=np.array(B);M=(p[A]+p[B])/2;proj=lambda c:M-(((M-p[c])*nw[c]).sum(1,keepdims=True))*nw[c];M=M*.35+.65*(proj(A)+proj(B))/2
    s2,w2=merge(si,sw,A,B);P=np.r_[p,M];UV=np.r_[uv,(uv[A]+uv[B])/2];n0=np.r_[n0,(n0[A]+n0[B])];n0/=np.maximum(np.linalg.norm(n0,axis=1,keepdims=True),1e-9)
    return dict(fem=h.get('f',0),h=h,p=P,uv=UV,si=np.r_[si,s2],sw=np.r_[sw,w2],t=np.array(o),t0=t,A=A,B=B,n0=n0,ey=ey)
def n0of(n):
    b=open(F+n+'.bin','rb').read();L=struct.unpack('<I',b[:4])[0];N=json.loads(b[4:4+L])['n'];return np.frombuffer(b[-N*4:],'i1').reshape(-1,4)[:,:3]/127.
def bind(q,f):
    """every point of the fine head tied to a triangle of the model"""
    V=place(f,f['be']);sk=np.where(SK[T].all(1)&~grp('ears')[T].any(1))[0];Ts=T[sk];X,k,bc,d=closest(V,Ts,f2p:=q['p']);vn=nrm(V,T);N=(vn[Ts[k]]*bc[...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)
    w,a,ball=regions(q['p'],q['ey'],q['fem'],q['si'],q['sw']);a=a*sm(.0045,.002,d)*((N*q['n0']).sum(1)>.3);return dict(T=Ts[k],bc=bc,X=X,N=N,w=w,a=a,d=d)
def smile(k):
    g=[str(x) for x in G['xrn']];v=np.zeros_like(V0)
    for a,c in k.items():v+=c*G['xr'][g.index(a)]
    return v
def turnto(f,be,extra=0):
    """the model as another person, its eyes where this head has them"""
    J=lambda b:G['jv'][2:4]+np.tensordot(b,G['jb'][:170,2:4],1);j0,j1=J(f['be']),J(be);k=np.linalg.norm(j0[0]-j0[1])/np.linalg.norm(j1[0]-j1[1]);v=(V0+np.tensordot(be,IB,1)+extra-j1.mean(0))*k+j0.mean(0);return f['s']*v@f['R'].T+f['t0']
def pose(q,b,f,V):
    vn=nrm(V,T);X=(V[b['T']]*b['bc'][...,None]).sum(1);N=(vn[b['T']]*b['bc'][...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)
    # on the surface where the face is plain; near lids, lips and nostrils the old form is carried along
    D=X-b['X'];P=q['p']+b['w'][:,None]*D+(b['a']*b['w'])[:,None]*(b['X']-q['p']);return P,N
def normals(q,b,P,N):
    inv=weld(q['p']);n=np.zeros((inv.max()+1,3));f=np.cross(P[q['t'][:,1]]-P[q['t'][:,0]],P[q['t'][:,2]]-P[q['t'][:,0]]);
    for k in range(3):np.add.at(n,inv[q['t'][:,k]],f)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);n=n[inv];w=b['w'][:,None];a=(b['a'])[:,None];keep=q['n0']
    o=keep*(1-w)+w*(n*(1-a)+N*a);return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9)
