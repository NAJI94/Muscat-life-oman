import json,sys,re,ctypes,numpy as np,struct,os
from scipy.spatial import cKDTree
L=ctypes.CDLL('/home/claude/m/qem.so');L.simplify.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_double,ctypes.c_void_p]
D='/home/claude/cars/'
# yaw: turns the file's nose to +z. len: real length. rules: material name -> part (first match), tyre: material(s) that give the wheel centres
def R(*a):return [(re.compile(p,re.I),r) for p,r in a]
CARS={
'p930':dict(front=1,red=1,yaw=0,len=4.29,W=1.775,tyre='930_tire',drop=[74],rules=R(('wunder|material_0|coat','-'),('^paint','paint'),('glass','glass'),('refraction','lens'),('lights','lamp'),('rim|tire','wheel'),('chrome','chr'),('plate','plate'),('.','det'))),
'gclass':dict(yaw=0,len=4.87,W=1.98,tyre='M19$|M20$',rules=R(('M0$','paint'),('M4$','glass'),('M11$','-'),('M14|M15|M16','front'),('M5$|M6$','rear'),('M19|M20|M21','wheel'),('M22','wheel'),('M12|M13|M8$','chr'),('M23','plate'),('.','det'))),
'hilux':dict(yaw=0,len=5.33,W=1.9,tyre='M31$|M32$',rules=R(('M18$','paint'),('M7$','glass'),('M4$','-'),('M9$','front'),('M44|M43','rear'),('M31|M32|M35|M36|M37','wheel'),('M1$|M2$|M42','chr'),('M50','plate'),('M2[0-9]|M10|M1[1-7]|M3$|M40|M19|M0$','int'),('M49|M52|M46|M39','-'),('.','det'))),
'camry':dict(set={28:'glass'},py=(.42,.76),yaw=-90,len=4.92,W=1.84,tyre='^tire',rules=R(('RGLASS2|EGLASS','rear'),('LED|LWD','front'),('LENS_GLASS1','-'),('SIGNALS','det'),('PAINT','paint'),('MIRROR|CHROME','chr'),('chror|ROTOR|INNER|^tire','wheel'),('RVGLASS','det'),('.','det'))),
'lcgr':dict(py=(.62,1.0),drop=[27,28,29,30],yaw=180,len=4.98,W=1.98,tyre='^toyo',rules=R(('^acc_','-'),('body_paint','paint'),('glasss$','glass'),('glasss_dark','det'),('wire_204','-'),('white_Light|lens_head','front'),('lens_tail|Red_Light','rear'),('mirror|Iron|chrome','chr'),('.','det'))),
'f40':dict(py=(.3,.42),dim=.55,yaw=0,len=4.36,W=1.97,tyre='Scene_-_Root.002',rules=R(('^material$','paint'),('GridD','-'),('Window|Glass$','glass'),('Glass.001','det'),('brakelight','rear'),('headlight|Vehiclelight','front'),('Rrims|Scene_','wheel'),('Chrome','chr'),('Cockpit|Display|Skin|gauges|Tapp|Pedali|Strelki|Mechanics','int'),('.','det'))),
'turbos':dict(red=1,py=(.31,.5),yaw=-90,len=4.535,W=1.9,squash=1,tyre='^tires',rules=R(('body_main','paint'),('PaletteMaterial009','rear'),('PaletteMaterial008|010','glass'),('tires|Discs|rim_','wheel'),('chrom','chr'),('_int|leather|belts|uphol|rug|dynamics|carbon_int|seam','int'),('number_plate','-'),('.','det'))),
}
def load(k):
    j=json.load(open(D+k+'/i.json'));o=[]
    for e in j['list']:
        b=lambda q,t:np.fromfile(f'{D}{k}/{e[0]}.{q}',t)
        o.append(dict(i=e[0],path=e[1],m=e[2],v=b('p',np.float32).reshape(-1,3),n=b('n',np.float32).reshape(-1,3),c=b('c',np.uint8).reshape(-1,3),t=b('i',np.uint32).reshape(-1,3).astype(np.int64)))
    return o

BUD=dict(paint=26000,glass=2600,det=17000,chr=9000,front=3000,rear=3000,int=9000,wheel=8000,plate=400)
FAR=dict(paint=3400,glass=500,det=1300,chr=600,front=260,rear=260,wheel=700)
def weld(v,t,e):
    k=np.round(v/e).astype(np.int64);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];return v[ix].astype(np.float32).copy(),t.astype(np.int32).copy()
def simp(v,t,target,e=2.5e-4):
    v,t=weld(v,t,e)
    if len(t)==0:return v,t
    s=np.sort(t,1);_,u=np.unique(s,axis=0,return_index=True);t=np.ascontiguousarray(t[np.sort(u)]);v=np.ascontiguousarray(v)
    if len(t)>target:n=L.simplify(v.ctypes.data,len(v),t.ctypes.data,len(t),int(target),.5,None);t=t[:n]
    u,inv=np.unique(t,return_inverse=True);return v[u],inv.reshape(-1,3)
def corner_normals(v,t,cos):
    a=v[t[:,1]]-v[t[:,0]];b=v[t[:,2]]-v[t[:,0]];f=np.cross(a,b);l=np.linalg.norm(f,axis=1,keepdims=True);u=f/np.maximum(l,1e-20)
    C=t.ravel();o=np.argsort(C,kind='stable');cs=C[o];st=np.searchsorted(cs,np.arange(len(v)));cnt=np.bincount(C,minlength=len(v));N=np.zeros((len(C),3))
    m=cnt.max();face=np.arange(len(C))//3
    for k in range(min(m,60)):
        ok=cnt[C]>k;j=o[np.minimum(st[C]+k,len(C)-1)];g=face[j];w=(np.einsum('ij,ij->i',u[face],u[g])>cos)&ok;N+=f[g]*w[:,None]
    l=np.linalg.norm(N,axis=1,keepdims=True);return np.where(l>1e-14,N/np.maximum(l,1e-20),u[face])
def group(P,target,cos=.72,col=True):
    v=np.concatenate([p['v'] for p in P]);c=np.concatenate([p['c'] for p in P]);off=np.cumsum([0]+[len(p['v']) for p in P]);t=np.concatenate([p['t']+o for p,o in zip(P,off)])
    fc=c[t].mean(1);cen=v[t].mean(1)
    vv,tt=simp(v,t,target)
    if len(tt)==0:return None
    n=corner_normals(vv,tt,cos);q=(vv[tt].reshape(-1,3))
    if col:
        T=cKDTree(cen);cc=vv[tt].mean(1);_,i=T.query(cc);C=np.repeat(fc[i],3,axis=0).round().astype(np.uint8)
    else:C=np.full((len(q),3),255,np.uint8)
    key=np.c_[np.round(q*8000).astype(np.int64),np.round(n*40).astype(np.int64),(C//6).astype(np.int64)];_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    return dict(p=q[ix],n=n[ix],c=C[ix],t=inv.reshape(-1,3))
def make(k):
    S=CARS[k];O=[o for o in load(k) if o['i'] not in S.get('drop',[])];a=np.radians(S['yaw']);M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    for o in O:
        o['v']=o['v']@M.T;o['role']=S.get('set',{}).get(o['i']) or next(r for p,r in S['rules'] if p.search(o['m']))
        if o['role']=='lens':o['role']='front';o['c']=np.full_like(o['c'],226)
    paint=np.concatenate([o['v'] for o in O if o['role']=='paint']);ty=np.concatenate([o['v'] for o in O if re.search(S['tyre'],o['m'])])
    lo,hi=np.percentile(paint,.05,0),np.percentile(paint,99.95,0);sc=S['len']/(hi[2]-lo[2]);mid=(lo+hi)/2
    inside=np.abs(ty[:,0]-mid[0])<(hi[0]-lo[0])*.56;ty=ty[inside];g=np.percentile(ty[:,1],.05)
    for o in O:o['v']=((o['v']-[mid[0],g,mid[2]])*sc).astype(np.float32)
    ty=(ty-[mid[0],g,mid[2]])*sc;pl,ph=(lo-[mid[0],g,mid[2]])*sc,(hi-[mid[0],g,mid[2]])*sc
    W={}
    for sx in(-1,1):
        for sz in(-1,1):
            q=ty[(np.sign(ty[:,0])==sx)&(np.sign(ty[:,2])==sz)&(np.abs(ty[:,2])>S['len']*.16)&(ty[:,1]<.95)&(np.abs(ty[:,0])>S['W']*.28)]
            q=q[np.abs(q[:,2]-np.median(q[:,2]))<.5];b0,b1=np.percentile(q,.3,0),np.percentile(q,99.7,0);W[sx,sz]=((b0+b1)/2,(b1-b0)/2)
    wr=float(np.mean([w[1][1] for w in W.values()]));zf=float((W[1,1][0][2]+W[-1,1][0][2])/2);zr=float((W[1,-1][0][2]+W[-1,-1][0][2])/2);xo=float(np.mean([abs(w[0][0])+w[1][0] for w in W.values()]));xi=float(np.mean([abs(w[0][0])-w[1][0] for w in W.values()]))
    G={}
    for o in O:
        r=o['role']
        if r=='-':continue
        cen=o['v'][o['t']].mean(1);pth='heel' in o['path'].split('/')[-2] if '/' in o['path'] else False
        box=(np.abs(cen[:,0])<ph[0]+.24)&(cen[:,1]<ph[1]+.3)&(cen[:,2]<ph[2]+.16)&(cen[:,2]>pl[2]-.2);wm=np.zeros(len(cen),int)
        if r=='wheel' or pth:
            for i,z in enumerate((zf,zr)):
                d=np.hypot(cen[:,1]-wr,cen[:,2]-z)<wr*1.06
                for s in(1,-1):wm[d&(cen[:,0]*s>xi-.12)&(cen[:,0]*s<xo+.06)]=(i*2+1)*s
            base='det'
        else:base=r
        for role,m in[('wheel',wm==1),(base,(wm==0)&box)]:
            if not m.any():continue
            tt=o['t'][m]
            if role=='lamp':
                z=cen[m][:,2]
                for rr,mm in[('front',z>0),('rear',z<=0)]:
                    if mm.any():G.setdefault(rr,[]).append(dict(v=o['v'],c=o['c'],t=tt[mm]))
            else:G.setdefault(role,[]).append(dict(v=o['v'],c=o['c'],t=tt))
    for p in G['wheel']:p['v']=(p['v']-np.array([(xo+xi)/2,wr,zf],np.float32))
    if S.get('front'):
        for p in G['front']:p['c']=np.maximum(p['c'],np.array([176,184,190],np.uint8))
    if S.get('red'):
        for p in G['rear']:p['c']=np.maximum((p['c']*.4).astype(np.uint8),np.array([190,18,12],np.uint8))
    if S.get('dim'):
        for p in G['wheel']:p['c']=(p['c']*S['dim']).astype(np.uint8)
    PL=None
    if S.get('py'):
        A=np.concatenate([p['v'][p['t']].mean(1) for r in('paint','det','chr') for p in G.get(r,[])]);A=A[np.abs(A[:,0])<.25];PL=[[S['py'][i],round(float(f*np.max(f*A[np.abs(A[:,1]-S['py'][i])<.07][:,2])),3)] for i,f in((0,1),(1,-1))]
    out={};stat={}
    for lod,B in(('n',BUD),('f',FAR)):
        for r,P in G.items():
            if r not in B:continue
            q=group(P,B[r],.72 if r in('paint','glass') else .8,r not in('paint','glass'))
            if q is not None:out[lod+r]=q;stat[lod+r]=len(q['t'])
    head=dict(id=k,L=round(float(ph[2]-pl[2]),3),W=round(float(ph[0]-pl[0]),3),roof=round(float(ph[1]),3),wr=round(wr,4),zf=round(zf,3),zr=round(zr,3),wx=round((xo+xi)/2,3),pl=PL,g={});raw=bytearray()
    def put(a):
        while len(raw)%4:raw.append(0)
        o=len(raw);raw.extend(a.tobytes());return o
    for r,q in out.items():
        n=len(q['p']);assert np.abs(q['p']).max()<3.2,(r,np.abs(q['p']).max(0));i=q['t'].astype(np.uint32 if n>65535 else np.uint16)
        head['g'][r]=[n,int(q['t'].size),put(np.round(q['p']/3.2*32767).astype(np.int16)),put(np.round(q['n']*127).astype(np.int8)),put(q['c']),put(i),int(n>65535)]
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);os.makedirs('/home/claude/game/src/assets/cars',exist_ok=True);open(f'/home/claude/game/src/assets/cars/{k}.bin','wb').write(struct.pack('<I',len(h))+h+bytes(raw))
    print(k,{a:head[a] for a in('L','W','roof','wr','zf','zr','wx')},stat,(len(raw)>>10),'KB',flush=True)
if __name__=='__main__':
    for k in sys.argv[1:] or CARS:make(k)
