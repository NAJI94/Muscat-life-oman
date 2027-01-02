# Measures the real tyre in every car file and writes the ones that need care into src/wheelfix.js
import struct,json,numpy as np,glob,os,re
def tyre(f):
    b=open(f,'rb').read();L=struct.unpack('<I',b[:4])[0]
    try:h=json.loads(b[4:4+L])
    except:return
    if 'nwheel' not in h.get('g',{}):return
    o=4+L;S=h.get('s') or 3.2;n,m,p0,n0,c0,i0=h['g']['nwheel'][:6];Z=h['wr']
    P=np.frombuffer(b,np.int16,n*3,o+p0).reshape(n,3)/32767*S;I=np.frombuffer(b,np.uint16,m,o+i0).reshape(-1,3).astype(int)
    q=P[I];r=np.hypot(q[...,1],q[...,2]);nn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);ar=np.linalg.norm(nn,axis=1)/2+1e-12;c=q.mean(1);rr=np.hypot(c[:,1],c[:,2])+1e-9
    rad=np.abs(nn[:,1]*c[:,1]+nn[:,2]*c[:,2])/rr/(2*ar);ok=(rad>.85)&(np.ptp(r,axis=1)<.03*Z)&(r.max(1)>.88*Z)&(r.max(1)<1.2*Z)
    H,e=np.histogram(r[ok].max(1),60,(.88*Z,1.2*Z),weights=ar[ok]);cs=np.cumsum(H)
    if cs[-1]<=0:return h,Z,0,0,0,(r.max(1)>1.06*Z).sum()
    T=e[1:][np.searchsorted(cs,.93*cs[-1])]
    return h,Z,T,cs[-1],T/Z,(r.max(1)>T*1.025).sum()
O={}
for f in sorted(glob.glob('src/assets/cars/*.bin')):
    t=tyre(f);k=os.path.basename(f)[:-4]
    if not t or k in('runner06','e90'):continue
    h,Z,T,area,q,stray=t
    if k=='ecolin':T=Z;q=1
    if q>1.012 or stray:O[k]=round(float(max(T,Z)),4)
p='src/wheelfix.js';s=open(p).read();s=re.sub(r'/\*T\*/.*?/\*T\*/',lambda m:'/*T*/'+json.dumps(O,separators=(',',':')).replace('"','')+'/*T*/',s);open(p,'w').write(s);print(len(O))
