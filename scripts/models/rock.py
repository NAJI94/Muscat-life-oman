import trees as T,fu1,fu2,numpy as np,json,struct,cv2,soft
from PIL import Image
fu1.M['rock']=T.N+'n/boulder_01/1k';d,O,ms=fu1.load('rock');o=O[0];print([len(x[5]) for x in O],[np.ptp(x[2],0) for x in O])
p=o[2]-[o[2][:,0].mean(),0,o[2][:,2].mean()];p=p/np.ptp(p[:,[0,2]],0).max()*2;p[:,1]-=p[:,1].min()+.14
raw=bytearray();h=dict(span=2);S=[]
for k,n in(('t0',420),('t1',70)):
    v,nn,uv,i=fu2.simp(p,o[3],o[4],o[5],n);S.append((v,uv,i));e=dict(n=len(v),i=int(i.size),o=[])
    for b in(v.astype('f4').tobytes(),np.c_[np.round(nn*127),np.zeros(len(nn))].astype('i1').tobytes(),uv.astype('f4').tobytes(),i.ravel().astype('<u2').tobytes()):
        while len(raw)%4:raw.append(0)
        e['o'].append(len(raw));raw+=b
    h[k]=e
H=json.dumps(h,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(T.OUT+'rock.bin','wb').write(struct.pack('<I',len(H))+H+bytes(raw))
im=Image.open(d+'/'+ms[o[1]]['diff']).convert('RGB').resize((512,512),Image.LANCZOS);a=np.array(im).astype(float);a=(a/a.mean((0,1))*[172,148,120]).clip(0,255).astype(np.uint8);Image.fromarray(a).save(T.OUT+'rockwood.webp',quality=82,method=6)
x=np.dstack([a,np.full(a.shape[:2],255,np.uint8)]);soft.sheet([[soft.view([(v.astype('f4'),np.c_[uv[:,0],1-uv[:,1]].astype('f4'),i,x,(1,1,1))],y,.4,2.2,400,300) for v,uv,i in S for y in(0,1.5)]],'rk.jpg')
