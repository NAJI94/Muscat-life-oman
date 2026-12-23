import numpy as np,json
from scipy.optimize import least_squares
J=[[0,.94,0,-1],[0,1.14,0,0],[0,1.52,.01,1],[.176,1.395,0,1],[.196,1.14,0,3],[-.176,1.395,0,1],[-.196,1.14,0,5],[.095,.9,0,0],[.1,.49,0,7],[-.095,.9,0,0],[-.1,.49,0,9],[.1,.085,-.012,8]]
P=np.array([j[:3] for j in J],float)
def R(x,y,z):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]);return X@Y@Z
def fk(rot,hy,pt):  # pt: bone, rest point
    b,q=pt;q=np.array(q,float);
    while True:
        a=P[b];par=J[b][3];q=R(*rot.get(b,(0,0,0)))@(q-a)
        if par<0:return q+[0,hy,0]
        q=q+P[b];b=par
out={}
for k,hip,hz,lean,sp,hand,elb,foot,knee in[('panigale',.98,-.25,.52,.42,(.315,.915,.385),(.36,.98,.17),(.175,.385,-.33),(.27,.74,.12)),('fatboy',.88,-.3,.02,.10,(.40,1.05,.14),(.36,.98,-.13),(.215,.33,.2),(.27,.72,.12)),('cb750',.99,-.35,.12,.16,(.39,1.08,.04),(.38,1.0,-.2),(.24,.33,-.12),(.27,.73,.12)),('hd72',.90,-.38,.0,.10,(.39,1.14,.07),(.38,1.02,-.2),(.23,.30,.2),(.27,.72,.1)),('pcx',.89,-.28,.02,.08,(.33,1.0,.15),(.34,.95,-.1),(.17,.30,.17),(.2,.72,.2)),('cb500',1.02,-.3,.34,.3,(.42,.98,.17),(.42,1.0,-.05),(.24,.36,-.25),(.26,.75,.08)),('zx6',.97,-.28,.5,.42,(.30,.87,.38),(.35,.95,.15),(.19,.40,-.36),(.27,.74,.1))]:
    T=lambda p:np.array(p)-[0,0,hz]
    def f(v):
        r={0:(lean,0,0),1:(sp,0,0),3:tuple(v[:3]),4:(v[3],0,0),7:(v[4],v[5],v[6]),8:(v[7],0,0)}
        return np.concatenate([(fk(r,hip,(4,(.2,.86,.01)))-T(hand))*4,(fk(r,hip,(4,P[4]))-T(elb))*.5,(fk(r,hip,(8,P[11]))-T(np.add(foot,(0,.07,-.02))))*4,(fk(r,hip,(8,P[8]))-T(knee))*.7,np.array(v)*.01])
    lo=[-2.6,-1.2,-1.2,-2.3,-2.4,-1,-1,0];hi=[.6,1.2,1.2,0,.2,1,1.2,2.6]
    s=least_squares(f,[-1,0,.2,-.7,-1.2,0,.4,1.4],bounds=(lo,hi));e=f(s.x);print(k,s.x.round(3).tolist(),'hand err',np.linalg.norm(e[:3])/4,'foot',np.linalg.norm(e[6:9])/4)
    ank=-(lean+s.x[4]+s.x[7]);out[k]=dict(hip=hip,z=hz,h=lean,s=sp,a=s.x[:4].round(3).tolist(),l=s.x[4:].round(3).tolist(),f=round(float(ank),3))
print(json.dumps(out))
