import numpy as np,json,base64,sys
from hu import *
from car import simp,weld,parts,L
HY=1.668
mixes={ # invented faces, blended from the CC0 base shapes
 'm0':('male',{'young':1},(.55,.2,.25),{'nose-hump-incr':.35,'head-oval':.4}),
 'm1':('male',{'young':.75,'old':.25},(.35,.45,.2),{'nose-scale-horiz-incr':.3,'head-square':.35}),
 'm2':('male',{'young':.15,'old':.85},(.55,.25,.2),{'nose-hump-incr':.5}),
 'f0':('female',{'young':1},(.6,.15,.25),{'head-oval':.5}),
 'f1':('female',{'young':1},(.35,.4,.25),{'mouth-upperlip-volume-incr':.4})}
P={k:person(*m) for k,m in mixes.items()}
B=tris('body');ref=P['m0'];S=.1*1.04
ey=lambda v:v[np.unique(tris('helper-l-eye'))].mean(0)
def mp(v):
    e=ey(v);o=v.copy();o[:,1]=HY+.0115+(v[:,1]-e[1])*S;o[:,0]=v[:,0]*S;o[:,2]=(v[:,2]-e[2])*S+.071;return o
r=mp(ref);bv=r[B]
keep=(bv[:,:,1].min(1)>1.452)&(np.abs(bv[:,:,0]).max(1)<.12)&(bv[:,:,2].min(1)>-.14)
nk=np.hypot(bv[:,:,0],(bv[:,:,2]+.02)*.9);keep&=~((bv[:,:,1]<HY-.105)&(nk>.074)).any(1)
T=B[keep]
def front_z(v,T,x,y):
    a,b,c=v[T[:,0]],v[T[:,1]],v[T[:,2]];d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);d=np.where(np.abs(d)<1e-14,1e-14,d);u=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/d;w=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/d;m=(u>=-1e-6)&(w>=-1e-6)&(u+w<=1+1e-6);z=u*a[:,2]+w*b[:,2]+(1-u-w)*c[:,2];return z[m].max() if m.any() else None
# drop the inside of the mouth
cen=r[T].mean(1);drop=np.zeros(len(T),bool)
for i,c in enumerate(cen):
    if c[2]>.02 and abs(c[0])<.04 and c[1]<HY-.02:
        z=front_z(r,T,c[0],c[1])
        if z is not None and z-c[2]>.012:drop[i]=1
T=T[~drop];u,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3)
print('head',len(u),len(T))
lip=lambda n:np.linalg.norm(tgt(n),axis=1)
ll=lip('mouth-lowerlip-volume-incr');ul=lip('mouth-upperlip-volume-incr');eb=lip('eyebrows-trans-up')
ml=np.clip(ll/ll.max()*1.6,0,1);mu=np.clip(ul/ul.max()*1.6,0,1)
out={'heads':{},'bufs':[]};raw=bytearray()
def put(a):
    global raw
    while len(raw)%4:raw+=b'\0'
    o=len(raw);raw+=a.tobytes();return[o,a.size]
def pack(v):
    lo=v.min(0);hi=v.max(0);return{'lo':lo.round(5).tolist(),'s':((hi-lo)/65535).tolist(),'v':put(np.round((v-lo)/(hi-lo)*65535).astype(np.uint16))}
for k,v in P.items():
    m=mp(v);h=m[u];e=m[np.unique(tris('helper-l-eye'))];q=pack(h);q['eye']=[*e.mean(0).round(5).tolist(),round(float((e.max(0)-e.min(0)).mean()/2),5)]
    lashU=m[np.unique(tris('helper-l-eyelashes-2'))]
    # brow ridge: strongest eyebrow influence, sampled across x
    q['brow']=[]
    for i,x in enumerate(np.linspace(.0125,.0515,9)):
        u1=i/8;y=e.mean(0)[1]+.0185+.0065*np.sin(u1*2.3)-.004*u1;z=front_z(h,T,x,y);q['brow'].append([round(float(x),5),round(float(y),5),round(float(z),5)])
    out['heads'][k]=q;print(k,h.min(0).round(4),h.max(0).round(4),q['eye'],q['brow'][0],q['brow'][-1])
out['headT']=put(T.astype(np.uint16));out['lip']=put(np.round(np.maximum(ml,mu)[u]*255).astype(np.uint8))
from scipy.spatial import cKDTree
lm=np.maximum(ml,mu)[u];out['headsL']={}
for k,v in P.items():
    h=mp(v)[u];a,t=simp(h.astype(np.float32),T.astype(np.int32),2300,2);q=pack(a);q['t']=put(t.astype(np.uint16));q['lip']=put(np.round(lm[cKDTree(h).query(a)[1]]*255).astype(np.uint8));out['headsL'][k]=q
# hands
def hand(v,tn):
    J=lambda n:v[np.unique(tris(n))].mean(0)
    w=J('joint-l-hand');mid=J('joint-l-finger-3-1');d=w-mid;d/=np.linalg.norm(d);th=J('joint-l-finger-1-2')-J('joint-l-finger-5-1');th-=d*(th@d);th/=np.linalg.norm(th);R=np.stack([np.cross(d,th),d,th]);o=(v-w)@R.T*.1
    sel=(o[B][:,:,1].max(1)<.035)&(v[B][:,:,0].min(1)>4);t=B[sel];h,t=simp(o.astype(np.float32),t.astype(np.int32),tn);return h,t
for k,n in(('hand',900),('hand1',170)):
    h,t=hand(P['m0'],n);print(k,len(h),len(t),h.min(0),h.max(0));out[k]=pack(h);out[k]['t']=put(t.astype(np.uint16))
# car
G={'paint':[11],'dark':[10],'glass':[1],'front':[14],'rear':[13],'amber':[12],'trim':[2,0,15]}
bud={'paint':9500,'dark':3200,'glass':1300,'front':140,'rear':140,'amber':80,'trim':2600};out['car']={}
for g,ms in G.items():
    vs=[];ts=[];n=0
    for p,m,v,t in parts:
        s='/'.join(p)
        if m not in ms or 'Wheel' in s or 'Interior' in s or 'Wiper' in s or 'License' in s:continue
        vs.append(v);ts.append(t+n);n+=len(v)
    v=np.concatenate(vs);t=np.concatenate(ts);v2,t2=simp(v,t,bud[g],3);out['car'][g]=pack(v2);out['car'][g]['t']=put(t2.astype(np.uint16));print(g,len(t),'->',len(t2),len(v2))
# wheel: centred on the axle, outer face towards +x
wh={'rim':[21,20],'tyre':[18,19],'disc':[17],'pad':[16]};wb={'rim':2300,'tyre':504,'disc':160,'pad':140};out['wheel']={}
W=[q for q in parts if 'WheelFrontL' in q[0]];c=np.concatenate([q[2] for q in W if q[1]==19]);ce=(c.min(0)+c.max(0))/2;rad=(c[:,1].max()-c[:,1].min())/2;print('wheel',ce,rad)
for g,ms in wh.items():
    vs=[];ts=[];n=0
    for p,m,v,t in W:
        if m in ms:vs.append((v-ce)/rad);ts.append(t+n);n+=len(v)
    v2,t2=simp(np.concatenate(vs),np.concatenate(ts),wb[g],2);out['wheel'][g]=pack(v2);out['wheel'][g]['t']=put(t2.astype(np.uint16));print(g,sum(map(len,ts)),'->',len(t2),v2.min(0),v2.max(0))
del out['bufs']
js="// Baked meshes. People: MakeHuman base mesh (CC0). Sports car and wheel: \"Car Concept\" by Eric Chadwick, (c) 2024 Darmstadt Graphics Group GmbH, CC BY 4.0, simplified and recoloured, marks removed.\nexport const INFO="+json.dumps(out,separators=(',',':'))+";\nexport const DATA='"+base64.b64encode(bytes(raw)).decode()+"';\n"
open('/home/claude/game/src/models.js','w').write(js);print(len(js),len(raw))
