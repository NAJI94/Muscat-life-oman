#!/usr/bin/env python3
"""Turn an OpenStreetMap export (.osm XML) of South Al Mawaleh into src/mawaleh.js.
Usage: python3 scripts/build-map.py map.osm     Map data (c) OpenStreetMap contributors, ODbL."""
import sys,math,json,random,collections
import xml.etree.ElementTree as ET
import numpy as np
LAT,LON=23.6105,58.205; KX,KZ=111320*math.cos(math.radians(LAT)),110780
X0,X1,Z0,Z1=-1520,1520,-1150,1150
root=ET.parse(sys.argv[1]).getroot()
P={n.get('id'):((float(n.get('lon'))-LON)*KX,-(float(n.get('lat'))-LAT)*KZ) for n in root.iter('node')}
NT={n.get('id'):{t.get('k'):t.get('v') for t in n.findall('tag')} for n in root.iter('node') if n.find('tag') is not None}
ways=[({t.get('k'):t.get('v') for t in w.findall('tag')},[x.get('ref') for x in w.findall('nd') if x.get('ref') in P]) for w in root.iter('way')]
hyp=math.hypot
W,H=X1-X0,Z1-Z0; occ=np.zeros((H,W),np.uint8) # 1 road, 2 building, 3 yard, 4 landmark
inb=lambda p:X0<p[0]<X1 and Z0<p[1]<Z1
def disc(x,z,r,v):
    i0,i1,j0,j1=int(max(0,x-r-X0)),int(min(W,x+r-X0+1)),int(max(0,z-r-Z0)),int(min(H,z+r-Z0+1))
    if i0>=i1 or j0>=j1:return
    g=np.hypot(np.arange(i0,i1)[None]+X0+.5-x,np.arange(j0,j1)[:,None]+Z0+.5-z)<r
    s=occ[j0:j1,i0:i1];s[g&(s==0)]=v
def poly(pts,v,test=False):
    xs=[p[0] for p in pts];zs=[p[1] for p in pts]
    i0,i1,j0,j1=int(max(0,min(xs)-X0)),int(min(W,max(xs)-X0+1)),int(max(0,min(zs)-Z0)),int(min(H,max(zs)-Z0+1))
    if i0>=i1 or j0>=j1:return 0 if test else None
    X,Z=np.meshgrid(np.arange(i0,i1)+X0+.5,np.arange(j0,j1)+Z0+.5);m=np.zeros(X.shape,bool);n=len(pts)
    for k in range(n):
        (a,b),(c,d)=pts[k],pts[k-1]
        if b!=d:m^=((b>Z)!=(d>Z))&(X<(c-a)*(Z-b)/(d-b)+a)
    s=occ[j0:j1,i0:i1]
    if test:return int((s[m]>0).sum()),int(m.sum())
    s[m]=v
# ---------------------------------------------------------------- roads
SPEC={'primary':('highway',9.6),'primary_link':('link',6.4),'tertiary':('arterial',10.2),'tertiary_link':('link',6.4),'secondary':('arterial',10.2),'unclassified':('street',7.4),'residential':('street',7.4),'service':('service',5.4)}
hw=[]
for t,nd in ways:
    k=t.get('highway')
    if k not in SPEC or len(nd)<2:continue
    kind,w=SPEC[k]
    if kind=='arterial' and t.get('oneway')=='yes':w=7.6
    if t.get('junction')=='roundabout':kind,w='round',8.6
    nd=nd[::-1] if t.get('oneway')=='-1' else nd
    hw.append([nd,kind,w,t.get('oneway') in('yes','-1') or kind in('round','link'),t.get('name','')])
use=collections.Counter(n for nd,*_ in hw for n in set(nd))
for nd,*_ in hw:
    use[nd[0]]+=1;use[nd[-1]]+=1
nodes={};edges=[]
def node(n,p=None):
    if n not in nodes:nodes[n]=p or P[n]
    return n
def clipseg(a,b):
    t0,t1=0,1;d=(b[0]-a[0],b[1]-a[1])
    for p,q in((-d[0],a[0]-X0-4),(d[0],X1-4-a[0]),(-d[1],a[1]-Z0-4),(d[1],Z1-4-a[1])):
        if p==0:
            if q<0:return None
        elif p<0:t0=max(t0,q/p)
        else:t1=min(t1,q/p)
    return None if t0>=t1 else(t0,t1)
def simp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];l=hyp(b[0]-a[0],b[1]-a[1]) or 1e-9;m,k=0,0
    for i in range(1,len(p)-1):
        q=p[i];d=abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/l if l>.1 else hyp(q[0]-a[0],q[1]-a[1])
        if d>m:m,k=d,i
    return [a,b] if m<e else simp(p[:k+1],e)[:-1]+simp(p[k:],e)
cid=0
for nd,kind,w,ow,name in hw:
    cur=[]
    def flush():
        global cur
    seq=[]
    for i,n in enumerate(nd):
        if i:
            c=clipseg(P[nd[i-1]],P[n])
            if c is None:
                if len(seq)>1:edges.append([seq,kind,w,ow,name])
                seq=[];continue
            a,b=P[nd[i-1]],P[n];at=lambda t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
            if not seq:
                if c[0]>0:cid+=1;q=f'c{cid}';P[q]=at(c[0]);seq=[q]
                else:seq=[nd[i-1]]
            if c[1]<1:
                cid+=1;q=f'c{cid}';P[q]=at(c[1]);seq.append(q);edges.append([seq,kind,w,ow,name]);seq=[];continue
            seq.append(n)
            if use[n]>1 and i<len(nd)-1:edges.append([seq,kind,w,ow,name]);seq=[n]
    if len(seq)>1:edges.append([seq,kind,w,ow,name])
# merge nodes closer than 4 m, drop slivers and isolated service loops
par={}
def find(a):
    while par.get(a,a)!=a:a=par[a]
    return a
L=lambda s:sum(hyp(P[a][0]-P[b][0],P[a][1]-P[b][1]) for a,b in zip(s,s[1:]))
for e in edges:
    if L(e[0])<7:par[find(e[0][0])]=find(e[0][-1])
E=[]
for s,kind,w,ow,name in edges:
    if L(s)<7:continue
    a,b=find(s[0]),find(s[-1])
    if a==b and L(s)<40:continue
    pts=[P[a]]+[P[n] for n in s[1:-1]]+[P[b]];E.append([a,b,simp(pts,.35),kind,w,ow,name])
deg=collections.Counter()
for e in E:deg[e[0]]+=1;deg[e[1]]+=1
E=[e for e in E if not(e[3]=='service' and (deg[e[0]]==1 or deg[e[1]]==1) and sum(hyp(p[0]-q[0],p[1]-q[1]) for p,q in zip(e[2],e[2][1:]))<18)]
def scc():
    out=collections.defaultdict(list);inn=collections.defaultdict(list)
    for i,e in enumerate(E):
        out[e[0]].append(e[1]);inn[e[1]].append(e[0])
        if not e[5]:out[e[1]].append(e[0]);inn[e[0]].append(e[1])
    seen=set();best=set()
    ns=set(out)|set(inn)
    def reach(s,g):
        r={s};st=[s]
        while st:
            for v in g[st.pop()]:
                if v not in r:r.add(v);st.append(v)
        return r
    while ns-seen:
        s=next(iter(ns-seen));c=reach(s,out)&reach(s,inn);seen|=c
        if len(c)>len(best):best=c
    return best
core=scc();print('edges',len(E),'core nodes',len(core))
for e in E:
    for p,q in zip(e[2],e[2][1:]):
        l=hyp(q[0]-p[0],q[1]-p[1]);n=max(1,int(l))
        for i in range(n+1):disc(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,e[4]/2+2.6,1)
# ---------------------------------------------------------------- buildings
segs=[(p,q,e) for e in E for p,q in zip(e[2],e[2][1:])]
SA=np.array([(p[0],p[1],q[0],q[1]) for p,q,_ in segs]);SK=[s[2][3] for s in segs]
def near(x,z,kinds=None):
    a,b,c,d=SA.T;dx,dz=c-a,d-b;t=np.clip(((x-a)*dx+(z-b)*dz)/np.maximum(dx*dx+dz*dz,1e-9),0,1);D=np.hypot(a+dx*t-x,b+dz*t-z)
    if kinds:D=np.where([k in kinds for k in SK],D,1e9)
    i=int(D.argmin());return D[i],a[i]+dx[i]*t[i],b[i]+dz[i]*t[i],i
area=lambda p:sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2
def obb(p):
    best=None
    for i in range(len(p)):
        a,b=p[i-1],p[i];l=hyp(b[0]-a[0],b[1]-a[1])
        if l<1.5:continue
        c,s=(b[0]-a[0])/l,(b[1]-a[1])/l;u=[q[0]*c+q[1]*s for q in p];v=[-q[0]*s+q[1]*c for q in p]
        A=(max(u)-min(u))*(max(v)-min(v))
        if best is None or A<best[0]-1e-6:
            mu,mv=(max(u)+min(u))/2,(max(v)+min(v))/2;best=(A,mu*c-mv*s,mu*s+mv*c,math.atan2(s,c),max(u)-min(u),max(v)-min(v))
    return best
B=[]
for t,nd in ways:
    b=t.get('building')
    if not b or len(nd)<4:continue
    p=[P[n] for n in nd];p=p[:-1] if nd[0]==nd[-1] else p
    if not all(inb(q) for q in p):continue
    p=simp(p+[p[0]],.4)[:-1]
    if len(p)<3:continue
    A=abs(area(p))
    if A<18:continue
    o=obb(p)
    if not o:continue
    B.append([t,p,A,o])
B.sort(key=lambda b:-b[2]);keep=[]
for b in B:
    r=poly(b[1],0,True)
    x=poly(b[1],0,True)
    # skip duplicates drawn on top of one another; road overlap is tolerated a little
    c=[int(b[3][1]-X0),int(b[3][2]-Z0)]
    if occ[min(H-1,c[1]),min(W-1,c[0])]==2:continue
    keep.append(b);poly(b[1],2)
B=keep;print('buildings',len(B))
out=[];rnd=random.Random(7)
for t,p,A,(oa,cx,cz,ang,w,d) in B:
    D,nx,nz,si=near(cx,cz)
    # local +z faces the nearest street
    best=None
    for k in range(4):
        r=ang+k*math.pi/2;f=(-math.sin(r),math.cos(r));s=f[0]*(nx-cx)+f[1]*(nz-cz)
        if best is None or s>best[0]:best=(s,k,f)
    k,f=best[1],best[2]
    if k%2:w,d=d,w
    rot=math.atan2(f[0],f[1]);C,S=math.cos(rot),math.sin(rot)
    loc=[((q[0]-cx)*C-(q[1]-cz)*S,(q[0]-cx)*S+(q[1]-cz)*C) for q in p]
    if area(loc)>0:loc=loc[::-1]            # wall order expected by the game
    da=near(cx,cz,('arterial',))[0]-d/2;dh=near(cx,cz,('highway',))[0]
    b=t.get('building');am=t.get('amenity','')
    if b=='mosque' or am=='place_of_worship':ty=4
    elif b=='stadium':ty=5
    elif b=='roof' or am=='fuel':ty=7
    elif b in('retail','hospital','school','commercial') or t.get('shop') or am or A>900:ty=6
    elif A<48:ty=3
    elif A>150 and(dh<85 or da<24 and A>360):ty=1
    elif A>520:ty=2
    else:ty=0
    yard=[0,0,0,0]
    if ty==0:
        lim=[6.5,4,4,4]                       # front, back, left(-x), right(+x)
        for step in range(13):
            for q in range(4):
                if yard[q]<0 or yard[q]>=lim[q]:continue
                e=yard[q]+.5;L0,L1=-w/2-yard[2],w/2+yard[3];M0,M1=-d/2-yard[1],d/2+yard[0]
                line=[(L0+(L1-L0)*i/12,d/2+e if q==0 else -d/2-e) for i in range(13)] if q<2 else [(-w/2-e if q==2 else w/2+e,M0+(M1-M0)*i/12) for i in range(13)]
                ok=True
                for a,c in line:
                    X,Z=cx+a*C+c*S,cz-a*S+c*C;i,j=int(X-X0),int(Z-Z0)
                    if not(0<=i<W and 0<=j<H) or occ[j,i]!=0:ok=False;break
                if ok:yard[q]=e
        L0,L1,M0,M1=-w/2-yard[2],w/2+yard[3],-d/2-yard[1],d/2+yard[0]
        pts=[(cx+a*C+c*S,cz-a*S+c*C) for a,c in((L0,M0),(L1,M0),(L1,M1),(L0,M1))]
        sv=occ.copy() if False else None
        xs=[q[0] for q in pts];zs=[q[1] for q in pts]
        n=int(max(1,(L1-L0)/.8));m=int(max(1,(M1-M0)/.8))
        for i in range(n+1):
            for j in range(m+1):
                a,c=L0+(L1-L0)*i/n,M0+(M1-M0)*j/m;X,Z=int(cx+a*C+c*S-X0),int(cz-a*S+c*C-Z0)
                if 0<=X<W and 0<=Z<H and occ[Z,X]==0:occ[Z,X]=3
    fl=int(t.get('building:levels') or 0) or {0:2 if A>85 or rnd.random()<.5 else 1,1:rnd.choice([2,3,3,4]),2:rnd.choice([3,4,4,5]),3:1,4:1,5:1,6:2,7:1}[ty]
    r=[ty,round(cx*10),round(cz*10),round(rot*1000),round(w*10),round(d*10),fl]+[round(y*2) for y in yard]
    rectish=A/oa>.93 and len(loc)<=5
    if not rectish:r+=[round(v*10) for q in loc[:22] for v in q]
    out.append(r)
print('types',collections.Counter(r[0] for r in out),'poly',sum(len(r)>11 for r in out),'fenced',sum(sum(r[7:11])>4 for r in out if r[0]==0))
def fill0(pts):  # reserve parks, pitches and above all the cemetery, wherever nothing stands yet
    global occ
    old=occ.copy();poly(pts,6);occ=np.where(old==0,occ,old)
# ---------------------------------------------------------------- areas
AR=[]
def addarea(k,nd):
    p=simp([P[n] for n in nd],.6)[:-1]
    if len(p)>2 and any(inb(q) for q in p):AR.append([k]+[round(v) for q in p for v in(max(X0,min(X1,q[0])),max(Z0,min(Z1,q[1])))])
for t,nd in ways:
    if nd[0]!=nd[-1]:continue
    if t.get('amenity')=='parking':addarea(4,nd)
    elif t.get('landuse')=='grass' or t.get('leisure')=='park':addarea(3,nd)
    elif t.get('leisure')=='pitch':addarea(6,nd)
    elif t.get('landuse')=='cemetery':addarea(7,nd)
WD=[[round(v) for q in simp([P[n] for n in nd],1.5) if inb(q) for v in q] for t,nd in ways if t.get('waterway')]
WD=[w for w in WD if len(w)>3]
for w in WD:
    for i in range(0,len(w)-3,2):
        l=hyp(w[i+2]-w[i],w[i+3]-w[i+1]);n=max(1,int(l/3))
        for j in range(n+1):disc(w[i]+(w[i+2]-w[i])*j/n,w[i+1]+(w[i+3]-w[i+1])*j/n,9,5)
for a in AR:
    poly_pts=list(zip(a[1::2],a[2::2]))
    if a[0] in(3,6,7):fill0(poly_pts)
# ---------------------------------------------------------------- landmarks for the game, only on empty ground
LM=[('fort',116,92,2,(700,900)),('farm',150,66,2,(300,0)),('rig',84,84,1,(-900,950)),('mall',150,96,0,(-1000,-700)),('hotel',86,62,2,(800,-500)),('market',96,70,0,(0,-200)),('workshop',90,56,2,(-600,600)),('police',66,56,-1,(400,-300)),('showroom',68,46,-1,(900,-300)),('garage',66,44,1,(-120,-200)),('clinic',60,50,2,(-900,-300)),('college',90,60,2,(-200,-500)),('airline',62,48,2,(1000,-600)),('engineer',58,44,2,(500,-600)),('park',150,66,2,(-300,300)),('cafe',44,42,2,(850,-260)),('home',30,30,1,(-330,-330))]
near2=[]
for e in E:
    if e[3] not in('arterial','street'):continue
    for p,q in zip(e[2],e[2][1:]):
        l=hyp(q[0]-p[0],q[1]-p[1])
        for i in range(int(l/9)+1):
            t=min(1,(i*9+4)/max(l,1));near2.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,(q[0]-p[0])/l,(q[1]-p[1])/l,e[4],e[3]))
place=[]
for id,w,d,f,(tx,tz) in LM:
    fw,fd=(d,w) if f in(1,-1) else (w,d) # width along the street, depth away from it
    best=None
    for gap in(4,12,24,40):
        for x,z,dx,dz,rw,kd in sorted(near2,key=lambda c:(c[0]-tx)**2+(c[1]-tz)**2):
            if id in('mall','police','showroom','hotel') and kd!='arterial' and gap<24:continue
            for s in(1,-1):
                o=s*(rw/2+gap+fd/2);cx,cz=x-dz*o,z+dx*o
                if not(X0+70<cx<X1-70 and Z0+60<cz<Z1-60):continue
                u=(dx,dz);v=(-dz*s,dx*s);n1,n2=int(fw/3),int(fd/3);ok=True
                for a in(0,n1,n1//2,*range(n1+1)):
                    for b in range(0,n2+1):
                        A=-fw/2+fw*a/n1;C2=-fd/2+fd*b/n2;i,j=int(cx+u[0]*A+v[0]*C2-X0),int(cz+u[1]*A+v[1]*C2-Z0)
                        if not(0<=i<W and 0<=j<H) or occ[j,i]!=0:ok=False;break
                    if not ok:break
                if ok:
                    fr=math.atan2(-v[0],-v[1]);rot=fr-{0:0,1:math.pi/2,2:math.pi,-1:-math.pi/2}[f];best=(cx,cz,rot,u,v);break
            if best:break
        if best:break
    if not best:print('NO SPACE',id);continue
    cx,cz,rot,u,v=best
    for a in np.arange(-fw/2-2,fw/2+2,.7):
        for b in np.arange(-fd/2-2,fd/2+2,.7):
            i,j=int(cx+u[0]*a+v[0]*b-X0),int(cz+u[1]*a+v[1]*b-Z0)
            if 0<=i<W and 0<=j<H and occ[j,i]==0:occ[j,i]=4
    place.append([id,round(cx,1),round(cz,1),round(math.atan2(math.sin(rot),math.cos(rot)),4)]);print(id,round(cx),round(cz),'gap',gap,'from target',round(hyp(cx-tx,cz-tz)))
names=sorted({e[6] for e in E});ni={n:i for i,n in enumerate(names)};ids={};NL=[]
for e in E:
    for k,q in((e[0],e[2][0]),(e[1],e[2][-1])):
        if k not in ids:ids[k]=len(NL);NL.append([round(q[0]*10),round(q[1]*10),1 if k in core else 0,1 if NT.get(k,{}).get('highway')=='traffic_signals' else 0])
KIN=['highway','arterial','street','service','link','round']
EL=[[ids[e[0]],ids[e[1]],KIN.index(e[3]),round(e[4]*10),int(e[5]),ni[e[6]]]+[round(v*10) for q in e[2][1:-1] for v in q] for e in E]
js='// Generated by scripts/build-map.py. Map data (c) OpenStreetMap contributors, ODbL 1.0: https://www.openstreetmap.org/copyright\n// Coordinates are decimetres east / south of 23.6105 N, 58.2050 E.\n'
for k,v in(('KINDS',KIN),('NAMES',names),('NODES',NL),('EDGES',EL),('BUILD',out),('AREAS',AR),('WADI',WD),('PLACES',place)):js+=f'export const {k}='+json.dumps(v,ensure_ascii=False,separators=(',',':'))+';\n'
open('src/mawaleh.js','w').write(js);print('bytes',len(js.encode()),'signals',sum(n[3] for n in NL),'len km',round(sum(hyp(p[0]-q[0],p[1]-q[1]) for p,q,_ in segs)/1000,1))
