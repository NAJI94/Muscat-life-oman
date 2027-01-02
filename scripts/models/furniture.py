# licensed furniture (Poly Haven, CC0) -> one compact file each: positions 16 bit, normals 8 bit, uv, index, and its pictures as webp
import sys,json,struct,os,io,ctypes,re
import numpy as np
from PIL import Image
from furniture_read import load,M
L=ctypes.CDLL('/home/claude/m/qem.so');L.simplify.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_double,ctypes.c_void_p]
OUT='/home/claude/game/src/assets/home/';os.makedirs(OUT,exist_ok=True)
SC=dict(chinese_commode=.42,brass_vase_01=1);ONLY=dict(calathea_orbifolia_01='_a$',anthurium_botany_01='_a$',pachira_aquatica_01='_a$')
BUD=dict(potted_plant_01=16000,potted_plant_02=14000,anthurium_botany_01=12000,pachira_aquatica_01=14000,chess_set=9000,tea_set_01=8000,GothicBed_01=9000,vintage_cabinet_01=11000,Chandelier_01=9000,Chandelier_02=9000,Chandelier_03=9000)
def simp(v,n,uv,t,target):
    k=np.c_[np.round(v*1e5),np.round(uv*4096)].astype(np.int64);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[t];v,n,uv=v[ix],n[ix],uv[ix];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    if len(t)>target:
        V=np.ascontiguousarray(v.astype(np.float32)).copy();T=np.ascontiguousarray(t.astype(np.int32)).copy();c=L.simplify(V.ctypes.data,len(V),T.ctypes.data,len(T),int(target),4.0,None);t=T[:c];v=V
    u,i=np.unique(t,return_inverse=True);return v[u],n[u],uv[u],i.reshape(-1,3)
def img(p,size,q,mode='RGB'):
    im=Image.open(p);im=im.convert(mode).resize((size,size),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=q,method=5);return b.getvalue()
def run(w):
    d,O,ms=load(w)
    if w in ONLY:O=[o for o in O if re.search(ONLY[w],o[0])]
    s=SC.get(w,1);V=np.concatenate([o[2] for o in O])*s;lo,hi=V.min(0),V.max(0);mid=np.array([(lo[0]+hi[0])/2,0 if lo[1]>-.05 else 0,(lo[2]+hi[2])/2]);big=(hi-lo).max();tot=sum(len(o[5]) for o in O);B=BUD.get(w,6500 if big>.9 else 4200 if big>.4 else 2600);kr=min(1,B/tot)
    if w in('Chandelier_02','modern_ceiling_lamp_01'):mid[1]=hi[1]
    raw=bytearray();head=dict(id=w,size=(hi-lo).round(3).tolist(),lo=(lo-mid).round(3).tolist(),parts=[],img=[]);R=float(np.abs(V-mid).max())*1.001;head['r']=round(R,4)
    def put(a):
        while len(raw)%4:raw.append(0)
        o=len(raw);raw.extend(a);return o
    G={}
    for o in O:G.setdefault(o[1],[]).append(o)
    n=0
    for mi,P in G.items():
        m=ms[mi];off=0;vs=[];ns=[];us=[];ts=[]
        for o in P:vs.append(o[2]*s-mid);ns.append(o[3]);us.append(o[4]);ts.append(o[5]+off);off+=len(o[2])
        v,nn,uv,t=np.concatenate(vs),np.concatenate(ns),np.concatenate(us),np.concatenate(ts);v,nn,uv,t=simp(v,nn,uv,t,max(60,int(len(t)*kr)));n+=len(t)
        assert len(v)<65536;glass=m['alpha']=='BLEND' and not (m['emi'] and 'diya' in w);im={}
        px=1024 if big>1.9 and not glass else 512 if big>.3 else 384
        if not glass:
            for k,z,q,mode in(('diff',px,80,'RGBA' if m['alpha']=='MASK' else 'RGB'),('nor',min(px,512),74,'RGB'),('arm',256,70,'RGB')):
                if m[k]:
                    p=os.path.join(d,m[k])
                    if m[k] not in im:b=img(p,z,q,mode);head['img'].append([put(b),len(b)]);im[k]=len(head['img'])-1
        u=uv.astype(np.float32);head['parts'].append(dict(n=len(v),i=int(t.size),p=put(np.round(v/R*32767).astype(np.int16).tobytes()),q=put(np.round(nn*127).astype(np.int8).tobytes()),u=put(u.tobytes()),x=put(t.astype(np.uint16).tobytes()),im=im,g=int(glass),m=int(m['alpha']=='MASK'),c=[round(c,3) for c in m['col'][:3]],e=int(bool(m['emi']) or 'bulb' in (m['name'] or ''))))
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(OUT+w.lower()+'.bin','wb').write(struct.pack('<I',len(h))+h+bytes(raw));print(w,tot,'->',n,(len(raw)>>10),'KB',head['size'],flush=True)
if __name__=='__main__':
    for w in sys.argv[1:] or M:
        try:run(w)
        except Exception as e:print('FAIL',w,repr(e)[:200])
