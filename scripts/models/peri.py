# a clump of periwinkle (Poly Haven, CC0): pictures of the real plants on crossed cards
import trees as T,fu1,numpy as np,json,struct
from PIL import Image
fu1.M['p']=T.N+'n-3/periwinkle_plant/1k';d,O,ms=fu1.load('p');im=T.tex(d+'/'+ms[0]['diff'],True);y=(im[...,0]>im[...,1]*.98)&(im[...,2]<im[...,0]*.62)&(im[...,0]>120);y[:,:110]=False;im=im.copy();im[y,:3]=(im[y,:3]*[.42,.72,.5]).astype(np.uint8);A=np.zeros((512,1024,4),np.uint8);print(len(O),(im[...,3]>0).mean())
sp=[]
O=sorted(O,key=lambda o:-np.ptp(o[2][:,1]))[:4]
for j,o in enumerate(O):
    p=o[2]-[(o[2][:,0].min()+o[2][:,0].max())/2,0,(o[2][:,2].min()+o[2][:,2].max())/2];c,q=np.cos(.6),np.sin(.6);p=p@np.array([[1,0,0],[0,c,q],[0,-q,c]]);p[:,1]-=p[:,1].min();span=max(np.ptp(p[:,1]),2*np.abs(p[:,[0,2]]).max())*1.03;q=T.far([(p[o[5]].astype('f4'),np.c_[o[4][:,0],1-o[4][:,1]][o[5]].astype('f4'),im,True)],span/2,span);A[(j//2)*256:(j//2+1)*256,(j%2)*512+128-128:(j%2)*512+256]=q;sp.append(span)
A=np.concatenate([A[:,:256],A[:,512:768]],1);f=A[...,:3].astype(float)*1.25;A=np.dstack([f.clip(0,255),A[...,3]]).astype(np.uint8);Image.fromarray(A).save(T.OUT+'perileaf.webp',quality=84,method=6,exact=True);Image.fromarray(A[:256,:256]).resize((128,128)).save(T.OUT+'perifar.webp',quality=80,exact=True);Image.new('RGB',(8,8),(60,80,40)).save(T.OUT+'periwood.webp')
R=np.random.default_rng(3)
def cards(n,k):
    V,N,U,I=[],[],[],[]
    for i in range(n):
        a=i*2.4;r=.36*np.sqrt(i/max(1,n));c=np.array([np.cos(a)*r,0,np.sin(a)*r]);j=i%4;s=sp[j]*R.uniform(.9,1.25);u0,v0=(j%2)/2,(j//2)/2
        for q in range(k):
            t=R.uniform(0,3)+q*np.pi/k;x=np.array([np.cos(t),0,np.sin(t)])*s/2;b=len(V);V+=[c-x,c+x,c+x+[0,s,0],c-x+[0,s,0]];N+=[[0,1,0]]*4;U+=[[u0+.003,v0+.497],[u0+.497,v0+.497],[u0+.497,v0+.003],[u0+.003,v0+.003]];I+=[[b,b+1,b+2],[b,b+2,b+3]]
    return[np.array(x) for x in(V,N,U,I)]
dot=[np.array([[0,-.1,0],[.001,-.1,0],[0,-.1,.001]]),np.array([[0,1,0]]*3),np.zeros((3,2)),np.array([[0,1,2]])];raw=bytearray();h=dict(span=round(float(sp[0]),3))
for k,(v,n,uv,i) in dict(t0=dot,l0=cards(16,3),t1=dot,l1=cards(8,2)).items():
    e=dict(n=len(v),i=int(i.size),o=[])
    for b in(v.astype('f4').tobytes(),np.c_[n*127,np.zeros(len(n))].astype('i1').tobytes(),uv.astype('f4').tobytes(),i.ravel().astype('<u2').tobytes()):
        while len(raw)%4:raw.append(0)
        e['o'].append(len(raw));raw+=b
    h[k]=e
H=json.dumps(h,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(T.OUT+'peri.bin','wb').write(struct.pack('<I',len(H))+H+bytes(raw))
b=np.full((512,512,3),130,np.uint8);m=A[...,3:]>110;Image.fromarray(np.where(m,A[...,:3],b)).save('pe.jpg')
