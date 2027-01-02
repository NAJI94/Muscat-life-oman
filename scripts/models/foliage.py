# foliage atlas of the game, composed from photographed leaves and bark of a CC BY 4.0 model:
# "More Realistic Trees Free!" by Nicholas-3D
import cv2,numpy as np,sys,math
from PIL import Image
T,out=sys.argv[1:3];S=2048;R=np.random.default_rng(12)
rgba=lambda f:np.array(Image.open(f).convert('RGBA')).astype(np.float32)/255
A=rgba(T+'/A_3.webp');leaf=[A[80:940,20:560],A[100:870,560:1010]]
def norm(l,sat=.35):  # keep veins and a little hue; the colour itself comes from the plant
    a=l[...,3:];g=l[...,:3];y=(g*[.3,.59,.11]).sum(-1,keepdims=True);m=(y*a).sum()/a.sum();mc=(g*a).sum((0,1))/a.sum();h=g/np.maximum(mc,1e-3)*m;q=(y+(h-y)*sat)/m*.74;return np.dstack([np.clip(q,0,1),a])
leaf=[norm(l) for l in leaf];C=np.zeros((S,S,4),np.float32)
def put(img,cx,cy,ang,w,h,shade,box):
    H,W=img.shape[:2];ca,sa=math.cos(ang),math.sin(ang);M=np.array([[ca*w/W,-sa*h/H,cx-ca*w/2+sa*h/2],[sa*w/W,ca*h/H,cy-sa*w/2-ca*h/2]],np.float32)
    r=math.hypot(w,h)/2+2;x0,y0,x1,y1=[int(v) for v in(max(box[0],cx-r),max(box[1],cy-r),min(box[2],cx+r),min(box[3],cy+r))]
    if x1<=x0 or y1<=y0:return
    M[0,2]-=x0;M[1,2]-=y0;k=max(1,int(min(W/w,H/h)/1.5));src=img if k<2 else cv2.resize(img,(W//k,H//k),interpolation=cv2.INTER_AREA)
    if k>1:M[:,0]*=W/(W//k);M[:,1]*=H/(H//k)
    q=cv2.warpAffine(src,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);a=q[...,3:];D=C[y0:y1,x0:x1];rgb=q[...,:3]*shade
    D[...,:3]=D[...,:3]*(1-a)+rgb*a;D[...,3:]=D[...,3:]*(1-a)+a
def pre(l):l=l.copy();l[...,:3]=np.where(l[...,3:]>.05,l[...,:3],.6);return l
leaf=[pre(l) for l in leaf]
def cluster(cx,cy,r,n,size,asp,box,bract=0):
    for i in range(26):  # twigs
        a=R.random()*math.tau;L=r*(.5+R.random()*.45);x,y=cx+math.cos(a)*L,cy+math.sin(a)*L;B=C[...].copy() if 0 else None
        m=np.zeros((S,S),np.uint8) if 0 else None
        p0=(int(cx+math.cos(a)*r*.05),int(cy+math.sin(a)*r*.05));ov=C[box[1]:box[3],box[0]:box[2]];cv2.line(ov,(p0[0]-box[0],p0[1]-box[1]),(int(x)-box[0],int(y)-box[1]),(.42,.36,.3,1),5,cv2.LINE_AA)
    for i in range(n):
        t=i/n;a=R.random()*math.tau;d=math.sqrt(R.random())*r*(1-.12*t);lump=.86+.14*math.sin(a*5+1.3);x,y=cx+math.cos(a)*d*lump,cy+math.sin(a)*d*lump
        s=size*(.7+R.random()*.6);sh=(.5+.55*t)*(.86+R.random()*.28)*(1.06-.16*(y-cy)/r)
        if bract:
            b=R.random()*math.tau
            for k in range(3):put(leaf[k%2],x+math.cos(b+k*2.094)*s*.36,y+math.sin(b+k*2.094)*s*.36,b+k*2.094+math.pi/2+(0 if k else .2),s*.78,s*.92,sh*(1.15 if k else 1.02),box)
            cv2.circle(C,(int(x),int(y)),3,(1,.97,.8,1),-1,cv2.LINE_AA)
        else:put(leaf[i%2],x,y,R.random()*math.tau,s*asp,s,sh,box)
cluster(1552,472,410,560,86,.62,(1066,2,2046,950));cluster(1552,1520,402,270,74,1,(1066,1040,2046,2000),1)
# palm frond: midrib up the middle, folded leaflets in two ranks, each cut from the photographed leaf
rib=lambda t:600
for y in range(1996,118,-9):
    t=(1996-y)/1880;L=392*math.sin(math.pi*min(1,t*.9+.09))**.55*(1-.25*t);
    for s in(-1,1):
        an=math.radians(34+t*26+R.normal(0,3.2));l=L*(.93+R.random()*.1);w=15-t*5;cx,cy=600+s*math.cos(an)*l/2,y-math.sin(an)*l/2;put(leaf[R.integers(2)],cx,cy,s*(math.pi/2-an),w,l,(.82+R.random()*.34)*(1 if s>0 else .9),(200,60,1000,2040))
for k in range(1,40):cv2.line(C,(600,2040-int(k*48)),(600,2040-int((k+1)*48)),(.98,.93,.74,1),max(4,int(17-k*.33)),cv2.LINE_AA)
# palm trunk: old leaf bases in a diamond pattern over photographed bark
bk=np.array(Image.open(T+'/A_0.webp').convert('RGB')).astype(np.float32)/255;bk=cv2.resize(np.tile(bk,(2,1,1)),(184,1940),interpolation=cv2.INTER_AREA);y=(bk*[.3,.59,.11]).sum(-1,keepdims=True);bk=(y+(bk-y)*.3)/y.mean()*.62;tr=np.clip(bk,0,1)
sh=np.ones((1940,184),np.float32)
for r,yy in enumerate(range(-40,1960,46)):
    for xx in range(-62,250,61):
        x=xx+(r%2)*30.5;P=np.array([[x,yy],[x+31,yy+34],[x,yy+66],[x-31,yy+34]],np.float32);cv2.fillConvexPoly(sh,P.astype(np.int32),float(1.02+R.random()*.3),cv2.LINE_AA);cv2.polylines(sh,[P[1:].astype(np.int32)],False,.34,5,cv2.LINE_AA);cv2.polylines(sh,[(P[1:]*[1,1]+[0,-7]).astype(np.int32)],False,.66,4,cv2.LINE_AA)
C[0:1940,0:184,:3]=np.clip(tr*cv2.GaussianBlur(sh,(0,0),1.6)[...,None],0,1);C[0:1940,0:184,3]=1
C[1968:2048,0:120]=1
# spread colour under the transparent parts so that edges never turn dark
rgb,a=C[...,:3].copy(),C[...,3].copy();rgb=np.where(a[...,None]>.02,rgb/np.maximum(a[...,None],.02),0)
w=(a>.4).astype(np.float32)[...,None];acc=rgb*w;cw=w.copy();fill=acc.copy();fw=w.copy()
for s in(4,12,40,160):
    b=cv2.GaussianBlur(acc,(0,0),s);bw=cv2.GaussianBlur(cw,(0,0),s);bw=bw[...,None] if bw.ndim==2 else bw;m=(fw<.5)&(bw>.004);fill=np.where(m,b/np.maximum(bw,1e-4),fill);fw=np.where(m,1,fw)
rgb=np.where(a[...,None]>.4,rgb,fill);o=np.dstack([np.clip(rgb,0,1),np.clip(a,0,1)]);o=(o*255+.5).astype(np.uint8)
Image.fromarray(o,'RGBA').save(out,quality=88,alpha_quality=90,exact=True,method=6);p=Image.new('RGB',(S,S),(120,150,190));im=Image.fromarray(o,'RGBA');p.paste(im,(0,0),im);p.resize((1100,1100)).save('/home/claude/t/atl.jpg')
