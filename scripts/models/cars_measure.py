import struct,json,numpy as np,glob,os
def rd(k):
    b=open(f'/home/claude/game/src/assets/cars/{k}.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n;G={}
    for g,(nv,ni,p,q,c,i,big) in h['g'].items():G[g]=np.frombuffer(b,'<i2',nv*3,o+p).reshape(-1,3)/32767*3.2,np.frombuffer(b,'<u4' if big else '<u2',ni,o+i).reshape(-1,3)
    return h,G
for f in sorted(glob.glob('/home/claude/game/src/assets/cars/*.bin')):
    k=os.path.basename(f)[:-4];h,G=rd(k);L=h['L'];H=L/2;cen=lambda g:G[g][0][G[g][1]].mean(1) if g in G else np.zeros((0,3));body=np.concatenate([cen('npaint'),cen('ndet'),cen('nchr')]);gl=cen('nglass')
    v,t=G['nglass'];gv=v[np.unique(t)];roof=h['roof'];mid=gv[(np.abs(gv[:,0])<.35)&(gv[:,1]>roof*.55)];fr=mid[mid[:,2]>-.1];rr=mid[mid[:,2]<-.1]
    A=fr[:,2].max() if len(fr) else 1;D=rr[:,2].min() if len(rr) else -1.6;ay=fr[fr[:,2]>A-.12][:,1].min() if len(fr) else 1
    pv=G['npaint'][0];allv=np.concatenate([G['npaint'][0],G['ndet'][0],gv]);c=allv[np.abs(allv[:,0])<.4]
    prof=lambda z:c[np.abs(c[:,2]-z)<.09][:,1].max(initial=0)
    z=np.arange(-H+.05,H,.05);P=np.array([prof(q) for q in z]);top=z[P>roof-.09];B=top.max();C=top.min()
    side=gv[(np.abs(gv[:,0])>h['W']*.3)&(gv[:,2]<A-.3)&(gv[:,2]>-.6)];belt=np.percentile(side[:,1],3) if len(side) else ay
    hood=prof((A+H)/2);deck=prof(-H+.25);s=pv[(np.abs(pv[:,2])<.6)&(np.abs(pv[:,0])>.6)];sill=np.percentile(s[:,1],1)
    ad=np.concatenate([G['npaint'][0],G['ndet'][0]]);aa=ad[(np.abs(ad[:,2])<.6)&(np.abs(ad[:,0])>.6)][:,1].min()
    f2=lambda x:round(float(x),2)
    print(f"{k}: L:{h['L']},W:{h['W']},wr:{round(h['wr'],3)},wb:{round(h['zf']-h['zr'],3)},ax:{round((h['zf']+h['zr'])/2,3)},roof:{f2(roof)},A:{f2(A)},B:{f2(B)},C:{f2(C)},D:{f2(D)},belt:{f2(belt)},hood:{f2(hood)},deck:{f2(deck)},sill:{f2(sill)}  low {f2(aa)} int {len(G['nint'][1]) if 'nint' in G else 0} wx {h['wx']}")
