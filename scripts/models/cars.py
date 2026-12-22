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
'civic':dict(pz=.045,cyl=1,py=(.4,.62),yaw=0,len=4.68,W=1.8,tyre='^tire$',rules=R(('^paint','paint'),('^window','glass'),('^lamp','lamp'),('trans|ACC__','-'),('tire|discbrake','wheel'),('^chrome$|chromeGrille|chrome.001','chr'),('blackBody2','-'),('.','det'))),
'corolla':dict(wh=(1.3876,-1.3029,.318,.655,.868),cyl=1,red=1,py=(.42,.62),yaw=180,len=4.63,W=1.78,tyre='^F3_',rules=R(('F1_','paint'),('F4_','glass'),('F6_','rear'),('F7_','lamp'),('F8_','det'),('F5_','chr'),('F0_|F2_','-'),('.','det'))),
'eclass':dict(yaw=180,len=4.88,W=1.85,py=(.42,.72),tyre='mat_tires',rules=R(('mat_body','paint'),('mat_glass','glass'),('mat_lights_glass$','-'),('mat_lights_glass2','rear'),('mat_lights$','lamp'),('wheels|tires|brakes','wheel'),('chrome','chr'),('salon|leather|inside','int'),('.','det'))),
'a5':dict(yaw=0,len=4.76,W=1.85,py=(.44,.72),tyre='Tires',rules=R(('Ibis_White','paint'),('WindowsTrims','det'),('Line_Windows','glass'),('HeadLightsGlass|BrakeLightsGlass|Blue|^material$','-'),('DRLs','lamp'),('DarkRed|RedMain|Reflectors|Red1','rear'),('Rims|Tires|Brake|Calipers|RedBadges','wheel'),('Chrome|Mirrors|lambert1','chr'),('Interior','int'),('.','det'))),
'fj':dict(cyl=1,red=1,yaw=180,len=4.67,W=1.91,py=(.62,.86),tyre='^M19_',rules=R(('M6_','paint'),('M21_','glass'),('M9_','lamp'),('M17_','rear'),('M8_','chr'),('M0_|M1_|M2_|M3_|M15_','-'),('M18_|M5_','wheel'),('M12_|M10_|M11_|M22_|M16_','int'),('M14_','chr'),('.','det'))),
'x5':dict(cyl=1,red=1,yaw=0,len=4.94,W=2.0,py=(.52,.86),tyre='^Tire$',rules=R(('CarPaint','paint'),('^Glass$|top_glass','glass'),('Glass_2|L_glass','-'),('red_glass','rear'),('light_mat|light_emiss|lambert9SG|lambert10SG','lamp'),('rim_|Tire|caliper|disk','wheel'),('chrome|metal_light','chr'),('lambert2|inner_plastic','int'),('Color_M08','-'),('.','det'))),
'creta':dict(cyl=1,yaw=0,len=4.32,W=1.79,py=(.5,.8),tyre='TireBlack',rules=R(('carpaint','paint'),('Windows','glass'),('light_chrome','det'),('GrilleChrome','det'),('^light$|Redglass','rear'),('orange','-'),('Tire|D_Metal|wheel_Emb','wheel'),('Chrome','chr'),('LicensePlate','-'),('leth|interior|Brown|int_|int1|costura|speaker|floor|display|icons|pedal|seatbelt|roof','int'),('.','det'))),
'raptor':dict(drop=[27,28,29,30],red=1,yaw=180,len=5.83,W=2.2,py=(.86,1.0),tyre='^tire$',rules=R(('^acc_','-'),('paint','paint'),('^Window$','glass'),('Light_glass|dummy','-'),('lens_head','front'),('lens_tail','rear'),('^Light$','lamp'),('tire|Breaks|Rim_T|^material$','wheel'),('_Int|INT_|INTcloth|costuras|Cabin|Int_T|Caarb|Dashb|^Raptorgrid_a','int'),('mirror|METAL_ENG','chr'),('ENG_|Exhaust$','det'),('.','det'))),
'amggt':dict(front=1,yaw=0,len=4.55,W=1.94,py=(.42,.62),tyre='tire-low',rules=R(('ML_PAINT','paint'),('Glass_ext','glass'),('glass.headlights|Glass_-_Clear_-_Ridged','-'),('Glass_-_Red','rear'),('Light_Bulb|Clear_-_Bumps|Headlight_Metal','front'),('Alu_ext.003|Brake|tire|Calipers|Rough_0.003|material_0','wheel'),('Chrome$|Alu_ext$','chr'),('int_matt|Leather|Momo|Rough_0.2|Rubber|Alu_int','int'),('.','det'))),
'gt500':dict(yaw=0,len=4.8,W=1.96,py=(.36,.78),tyre='^tire$',rules=R(('carpaint','paint'),('tinted','glass'),('^light$','front'),('rearlight','rear'),('orange','-'),('tire|plate|lambert1|brake','wheel'),('mirror','chr'),('leather|seat|roll','int'),('.','det'))),
'c8':dict(yaw=180,len=4.63,W=1.93,py=(.3,.6),tyre='Tire_',rules=R(('Body_Color','paint'),('Windshield$','glass'),('Other_Gl|Engine_View','glass'),('^Lights$','rear'),('Headlights|Day_L','lamp'),('License','-'),('Tire|Brake|^material$|Misc_2','wheel'),('Chrome|Mirror|^Alumin','chr'),('Interior|Seats|Carpet|Gauges|Badge$|supergt','int'),('.','det'))),
'supra':dict(yaw=0,len=4.51,W=1.81,py=(.42,.66),tyre='TIRE',rules=R(('CAR_PAINT','paint'),('WINDOWS','glass'),('LIGHT_GLASS','-'),('TURNSIGNAL|MAIN_LIGHT|REVERSE|HEADLIGHT_BASE_CHROME','lamp'),('BRAKE_LIGHT','rear'),('TIRE|RIM|BRAKES','wheel'),('CHROME|MIRROR|EMBLEM','chr'),('.','det'))),
'r34':dict(yaw=0,len=4.6,W=1.785,py=(.36,.68),tyre='Material.010',rules=R(('Material.001','paint'),('Material.006','glass'),('Material$','-'),('Material.012|Material.010','wheel'),('Material.009','rear'),('Material.005|Material.011','lamp'),('Material.004|Material.032','chr'),('.','det'))),
'r8':dict(yaw=0,len=4.6,W=2.1,py=(.42,.62),tyre='^tire',rules=R(('^body','paint'),('^glass','glass'),('red_l','rear'),('white_l','front'),('tire|^material$|calipers','wheel'),('chrome','chr'),('license','-'),('.','det'))),
'chall':dict(yaw=0,len=5.02,W=1.96,py=(.5,.84),tyre='^Tire',rules=R(('Carosserie','paint'),('Material.001','glass'),('Glace|Material.015','-'),('visse|plaquette|Material.009|RIMS|Tire|^Material$|Material.012','wheel'),('Material.003|Light_RED','front'),('Material.006|Material.004','rear'),('Miror|Chrom','chr'),('.','det'))),
'sprinter':dict(cyl=1,yaw=0,len=5.9,W=1.99,py=(.62,.9),tyre='^material$',rules=R(('Carrosserie','paint'),('Vitre','glass'),('Phare','front'),('^material$','wheel'),('Interr','int'),('Porte_2','-'),('.','det'))),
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
    if S.get('wh'):a=S['wh'];zf,zr=(a[0]-mid[2])*sc,(a[1]-mid[2])*sc;wr,xi,xo=a[2]*sc,a[3]*sc,a[4]*sc
    dx=0 if S.get('wh') else float(np.mean([W[a,-1][0][0]*a+W[a,-1][1][0] for a in(1,-1)])-np.mean([W[a,1][0][0]*a+W[a,1][1][0] for a in(1,-1)]))
    G={}
    for o in O:
        r=o['role']
        if r=='-':continue
        cen=o['v'][o['t']].mean(1);pth='heel' in o['path'].split('/')[-2] if '/' in o['path'] else False
        box=(np.abs(cen[:,0])<ph[0]+.24)&(cen[:,1]<ph[1]+.3)&(cen[:,2]<ph[2]+.16)&(cen[:,2]>pl[2]-.2);wm=np.zeros(len(cen),int)
        if r=='wheel' or pth or (S.get('cyl') and r in('det','chr','int')):
            for i,z in enumerate((zf,zr)):
                d=np.hypot(cen[:,1]-wr,cen[:,2]-z)<wr*(1.06 if r=='wheel' or pth else 1.0)
                for s in(1,-1):wm[d&(cen[:,0]*s>xi-(.12 if r=='wheel' or pth else .02))&(cen[:,0]*s<xo+.06)]=(i*2+1)*s
            base='det' if r=='wheel' else r
        else:base=r
        for role,m in[('wheel',wm==1),(base,(wm==0)&box)]:
            if not m.any():continue
            tt=o['t'][m]
            if role=='lamp':
                z=cen[m][:,2]
                for rr,mm in[('front',z>0),('rear',z<=0)]:
                    if mm.any():G.setdefault(rr,[]).append(dict(v=o['v'],c=o['c'],t=tt[mm]))
            else:G.setdefault(role,[]).append(dict(v=o['v'],c=o['c'],t=tt,ty=bool(re.search(S['tyre'],o['m']))))
    for p in G['wheel']:p['v']=(p['v']-np.array([(xo+xi)/2,wr,zf],np.float32))
    if S.get('front'):
        for p in G['front']:p['c']=np.maximum(p['c'],np.array([176,184,190],np.uint8))
    if S.get('red'):
        for p in G['rear']:p['c']=np.maximum((p['c']*.4).astype(np.uint8),np.array([190,18,12],np.uint8))
    if S.get('dim'):
        for p in G['wheel']:p['c']=(p['c']*S['dim']).astype(np.uint8)
    PL=None
    if S.get('py'):
        A=np.concatenate([p['v'][p['t']].mean(1) for r in('paint','det','chr') for p in G.get(r,[])]);A=A[np.abs(A[:,0])<.25];PL=[[S['py'][i],round(float(f*np.max(f*A[np.abs(A[:,1]-S['py'][i])<.07][:,2]))+(S.get('pz',0) if i==0 else 0),3)] for i,f in((0,1),(1,-1))]
    out={};stat={}
    for lod,B in(('n',BUD),('f',FAR)):
        for r,P in G.items():
            if r not in B:continue
            if r=='wheel' and 0<sum(p['ty'] for p in P)<len(P):
                a,b=[group([p for p in P if p['ty']==w],B[r]*(.3 if w else .7),.8) for w in(True,False)];q=dict(p=np.concatenate([a['p'],b['p']]),n=np.concatenate([a['n'],b['n']]),c=np.concatenate([a['c'],b['c']]),t=np.concatenate([a['t'],b['t']+len(a['p'])]));out[lod+r]=q;stat[lod+r]=len(q['t']);continue
            q=group(P,B[r],.72 if r in('paint','glass') else .8,r not in('paint','glass'))
            if q is not None:out[lod+r]=q;stat[lod+r]=len(q['t'])
    head=dict(id=k,L=round(float(ph[2]-pl[2]),3),W=round(float(ph[0]-pl[0]),3),roof=round(float(ph[1]),3),wr=round(wr,4),zf=round(zf,3),zr=round(zr,3),wx=round((xo+xi)/2,3),dx=round(dx,3),pl=PL,g={});raw=bytearray()
    def put(a):
        while len(raw)%4:raw.append(0)
        o=len(raw);raw.extend(a.tobytes());return o
    for r,q in out.items():
        n=len(q['p']);assert np.abs(q['p']).max()<3.2,(r,np.abs(q['p']).max(0));i=q['t'].astype(np.uint32 if n>65535 else np.uint16)
        head['g'][r]=[n,int(q['t'].size),put(np.round(q['p']/3.2*32767).astype(np.int16)),put(np.round(q['n']*127).astype(np.int8)),put(q['c']),put(i),int(n>65535)]
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);os.makedirs('/home/claude/game/src/assets/cars',exist_ok=True);open(f'/home/claude/game/src/assets/cars/{k}.bin','wb').write(struct.pack('<I',len(h))+h+bytes(raw))
    print(k,{a:head[a] for a in('W','wr','wx','dx')},stat,(len(raw)>>10),'KB',flush=True)
if __name__=='__main__':
    for k in sys.argv[1:] or CARS:make(k)
