# pictures for vehicles whose painted body wears a texture: python3 -I skins.py <folder with the downloads> <out folder>
# alpha marks the painted panels (tinted with the chosen colour in the game); operator names, numbers and plates are removed
import cv2,numpy as np,sys
from PIL import Image
V,O=sys.argv[1]+'/',sys.argv[2]+'/'
el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def save(rgb,a,n):Image.fromarray((np.dstack([rgb[...,::-1],a]).clip(0,1)*255).astype(np.uint8)).save(O+n+'.webp',quality=88,exact=True,method=6)
def bus():
    i=cv2.imread(V+'citybus/textures/RoAZ_5236_baseColor.png',-1);k=1024/1400;b=i[...,:3];alpha=i[...,3];f=b.astype(np.float32)/255;l=f.mean(-1)
    m=np.zeros(l.shape,np.uint8)   # badges, numbers, plates
    for x0,y0,x1,y1 in[(715,104,764,140),(676,438,724,474),(1300,398,1360,468),(660,704,772,740),(560,850,592,882),(505,888,556,990),(1110,688,1226,718),(950,828,1004,862),(1335,826,1386,862),(810,892,884,914),(1215,118,1290,140),(1085,110,1110,135),(1262,452,1284,474),(644,816,668,842),(700,690,765,714)]:m[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=255
    g=cv2.inpaint(b,m,5,cv2.INPAINT_TELEA);l2=g.astype(np.float32).mean(-1)/255
    dark=((l2<.4)|(alpha<128)).astype(np.uint8);dark=cv2.morphologyEx(cv2.morphologyEx(dark,cv2.MORPH_CLOSE,el(7)),cv2.MORPH_OPEN,el(13))
    cv2.rectangle(dark,(int(553*k),int(914*k)),(int(676*k),int(1062*k)),1,-1);cv2.rectangle(dark,(int(1206*k),int(472*k)),(int(1256*k),int(640*k)),1,-1);cv2.rectangle(dark,(int(1210*k),int(620*k)),(int(1300*k),int(662*k)),1,-1);dark=cv2.dilate(dark,el(5))
    keep=np.zeros(l.shape,np.uint8);c=lambda x,y,r:cv2.circle(keep,(round(x*k),round(y*k)),round(r*k),1,-1)
    for x in(532,904):
        for y in(764,789,813,838,1058):c(x,y,12)
    for s in(1,-1):
        for x,y,r in((980,758,14),(1004,747,12),(965,775,8)):c(x if s>0 else 2336-x,y,r)
    for x,y in((1006,706),(1332,706)):cv2.rectangle(keep,(int((x-15)*k),int((y-14)*k)),(int((x+15)*k),int((y+14)*k)),1,-1)
    for x,y in((108,37),(292,37),(491,37),(780,37),(1066,37),(1272,37),(1253,97),(115,373),(296,373),(502,373),(807,373),(1074,373),(1285,373),(1272,433)):cv2.rectangle(keep,(int((x-8)*k),int((y-5)*k)),(int((x+8)*k),int((y+5)*k)),1,-1)
    soft=cv2.GaussianBlur(l2,(0,0),12);w=np.clip(.88+(l2-soft)*.55,.5,1);bars=np.clip(l*.5,.03,.16)
    D=cv2.GaussianBlur(dark.astype(np.float32),(0,0),.6);K=cv2.GaussianBlur(keep.astype(np.float32),(0,0),.6)
    out=w[...,None]*(1-D[...,None])+np.dstack([bars*1.1,bars,bars*.95])*D[...,None];out=out*(1-K[...,None])+np.clip(f*1.1,0,1)*K[...,None];save(out,(1-D)*(1-K),'citybus')
def mazda():
    j=cv2.imread(V+'mazda6/textures/Scene_-_Root_baseColor.jpeg');j=cv2.resize(j,(2048,2048),interpolation=cv2.INTER_AREA);f=j.astype(np.float32)/255;l=f.mean(-1);s=f.max(-1)-f.min(-1);body=np.clip((l-.38)/.12,0,1)*np.clip((.14-s)/.05,0,1);S=2048/900;m=np.zeros(l.shape,np.uint8)
    for ox,oy,P in((130,700,[[(163,155),(230,235),(300,330),(372,465),(290,410),(225,360),(180,280)],[(1083,125),(1080,210),(1040,300),(980,380),(895,447),(920,360),(1000,235)],[(135,372),(230,455),(285,615),(110,520)],[(1123,342),(1160,480),(990,590),(1000,500),(1050,400)]]),(80,20,[[(280,583),(285,490),(320,410),(430,345),(530,318),(500,390),(425,450),(340,530)],[(1185,550),(1180,460),(1130,380),(1025,322),(915,303),(940,370),(1030,435),(1120,500)]])):
        for q in P:cv2.fillPoly(m,[np.array([[int(ox*S)+x/1.6,int(oy*S)+y/1.6] for x,y in q]).round().astype(np.int32)],1)
    body*=1-m;body[:,int(576*S):]=0;body=cv2.GaussianBlur(body,(0,0),.7);save(f*(1+.2*body[...,None]),body,'mazda6')
def logan():
    j=cv2.resize(cv2.imread(V+'logan/textures/Kuzov1_baseColor.png')[...,:3],(2048,2048),interpolation=cv2.INTER_AREA);f=j.astype(np.float32)/255;l=f.mean(-1);k=2048/1300
    red=((f[...,2]-f[...,:2].max(-1))>.1).astype(np.uint8)
    for x0,y0,x1,y1 in((55,250,162,386),(228,256,262,362),(505,612,662,688),(1028,60,1118,345)):red[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=0
    red=cv2.morphologyEx(red,cv2.MORPH_CLOSE,el(9));red=cv2.morphologyEx(red,cv2.MORPH_OPEN,el(5));a=cv2.GaussianBlur(red.astype(np.float32),(0,0),.7);soft=cv2.GaussianBlur(l,(0,0),10);w=np.clip(.9+(l-soft)*.7,.45,1)
    save(np.clip(f*1.12,0,1)*(1-a[...,None])+w[...,None]*a[...,None],a,'logan')
def van():
    f=cv2.imread(V+'frvan/textures/body_baseColor.png')[...,:3].astype(np.float32)/255;n=cv2.imread(V+'frvan/textures/body_normal.png')[...,:3].astype(np.float32)/127.5-1;l=f.mean(-1);s=f.max(-1)-f.min(-1);a=np.clip((l-.3)/.1,0,1)*np.clip((.12-s)/.04,0,1)
    w=np.clip(l*1.33*(1+n[...,1]*.55+n[...,2]*.2),0,1);out=f*(1-a[...,None])+w[...,None]*a[...,None];r=lambda q:cv2.resize(q,(1024,1024),interpolation=cv2.INTER_AREA);save(r(out),r(a),'frvan')

def hued(src,name,hue,size,smin=.35,vmin=.12,cut=(),blank=(),fill=(),deep=1.):
    # panels are found by their own colour; what is left of light and dirt stays in them, so any other colour can be laid over
    f=cv2.resize(cv2.imread(src)[...,:3],(size,size),interpolation=cv2.INTER_AREA)
    for x0,y0,x1,y1 in fill:  # signs painted on the panel take the panel's own colour
        r=np.s_[int(y0*size):int(y1*size),int(x0*size):int(x1*size)];q=f[r];g=cv2.cvtColor(q,cv2.COLOR_BGR2HSV);q[:]=np.median(q[(g[...,2]>150)],axis=0)
    f=f.astype(np.float32)/255;h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);d=np.abs((h[...,0]-hue+180)%360-180);m=((d<17)&(h[...,1]>smin)&(h[...,2]>vmin)).astype(np.uint8);m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,el(5)),cv2.MORPH_OPEN,el(5))
    for x0,y0,x1,y1 in cut:m[int(y0*size):int(y1*size),int(x0*size):int(x1*size)]=0
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8);l=h[...,2]
    for x0,y0,x1,y1 in blank:f[int(y0*size):int(y1*size),int(x0*size):int(x1*size)]=.75
    med=np.median(l[m>0]);w=np.clip(.92*(l/med)**.8,.3,1);save(np.clip(f**deep*1.05,0,1)*(1-a[...,None])+w[...,None]*a[...,None],a,name);print(name,m.mean())
if sys.argv[3:]==['7']:
    hued(V+'05f2a2/textures/surfaceShader9SG_baseColor.jpeg','must65',215,2048,.5,.25);hued(V+'9e8f92/textures/Taxi_old_bodycolour_baseColor.png','taxi58',41,1024,.5,.45);hued(V+'56f462/textures/MatMetal_baseColor.png','zuk',41,1024,.45,.28,blank=((.067,.14,.165,.18),(.69,.46,.735,.57)))
elif sys.argv[3:]==['8']:
    def near(src,name,col,size,tol,w=None):  # panels that share one plain colour (BGR 0-255)
        f=cv2.resize(cv2.imread(src)[...,:3],size,interpolation=cv2.INTER_AREA).astype(np.float32)/255;d=np.abs(f-np.array(col)/255).max(-1);m=(d<tol).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,el(7));a=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8);save(f*(1-a[...,None])+np.clip(f.mean(-1,keepdims=True)/(np.mean(col)/255)*.93,0,1)*a[...,None],a,name);print(name,m.mean())
    hued(V+'2429a8/textures/main_frame_baseColor.png','crownvic',46,2048,.6,.5,fill=((0.3149,0.1147,0.3955,0.1382),(0.4810,0.1709,0.5811,0.1875),(0.4941,0.1919,0.5664,0.2422),(0.6006,0.1934,0.6924,0.2441),(0.8301,0.2158,0.8633,0.2363),(0.2441,0.3311,0.2676,0.3496),(0.4028,0.3076,0.4961,0.3516),(0.5137,0.2832,0.6113,0.2998),(0.5293,0.3047,0.6006,0.3545)));hued(V+'w_vehicle/textures/luaz_diffuse_baseColor.png','luaz',184,1024,.3,.3);near(V+'cf685e/textures/Material.004_baseColor.png','uno',(216,217,212),(1024,1024),.06)
elif sys.argv[3:]==['9']:
    hued(V+'l_tow/pic1.png','towflat',41,1024,.55,.55,deep=1.7);hued(V+'l_garb/pic1.png','garb2',162,1024,.45,.1)
else:bus();mazda();van();logan()
