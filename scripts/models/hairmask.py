# Which vertices of the men's heads carry hair, and how much: read from the darkness of the painted hair. Writes src/assets/folk/hair.json
import struct,json,sys,base64
import numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1] if len(sys.argv)>1 else 'src/assets/folk';out={};sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for h in 'sami nabil jaber faris amin'.split():
    b=open(f'{D}/h_{h}.bin','rb').read();L=struct.unpack('<I',b[:4])[0];j=json.loads(b[4:4+L]);n,t=j['n'],j['t'];o=4+L
    P=np.frombuffer(b,np.int16,n*3,o).reshape(-1,3)/32767*j['s'];o+=n*6;U=np.frombuffer(b,np.uint16,n*2,o).reshape(-1,2)/65535;o+=n*4+n*8;I=np.frombuffer(b,np.uint16,t,o).reshape(-1,3)
    im=Image.open(f'{D}/h_{h}.webp').convert('RGB').filter(ImageFilter.GaussianBlur(6));A=np.asarray(im)/255.;H,W=A.shape[:2];c=A[np.clip(((1-U[:,1])*H).astype(int),0,H-1),np.clip((U[:,0]*W).astype(int),0,W-1)]
    lin=c@[.3,.59,.11];sl=np.dot(j['sk'],[.3,.59,.11]);dark=1-sm(sl*.35,sl*.75,lin);x,y,z=np.abs(P[:,0]),P[:,1]-1.668,P[:,2]
    m=dark*np.maximum(sm(.045,.066,y),sm(.035,.0,z)*sm(-.115,-.09,y))
    line=(.086+.007*np.exp(-((x-.036)/.012)**2)-1.5*np.maximum(0,x-.052))*sm(-.01,.03,z)+.045*(1-sm(-.01,.03,z));m=np.maximum(m,sm(line-.004,line+.012,y)*np.where(z>.0,1,x<.2)) # a full hairline
    # same place, same value; then a little smoothing over the mesh, never beyond the painted hair
    K={};idx=np.array([K.setdefault(tuple(np.round(p*2000).astype(int)),i) for i,p in enumerate(P)]);m2=np.zeros(n);np.maximum.at(m2,idx,m);m=m2[idx]
    for _ in range(2):
        s=np.zeros(n);w=np.zeros(n)
        for a,b2 in((0,1),(1,2),(2,0)):
            for p,q in((a,b2),(b2,a)):np.add.at(s,idx[I[:,p]],m[I[:,q]]);np.add.at(w,idx[I[:,p]],1)
        g=(s/np.maximum(w,1))[idx];m=np.minimum(m,.35*m+.65*g)if _ else .6*m+.4*g*(m>.3)
    e=m>.3;print(h,n,'hair verts',e.sum(),'y',y[e].min().round(3),y[e].max().round(3),'z',z[e].min().round(3),z[e].max().round(3),'front hairline y',y[(z>.07)&e].min().round(3) if ((z>.07)&e).any() else None,'topmost',y.max().round(3),'x',x[e].max().round(3))
    out[h]=base64.b64encode((m*255).astype(np.uint8).tobytes()).decode()
json.dump(out,open(f'{D}/hair.json','w'))
