# Heads of the game refined with Google GNM Head (Apache 2.0). Needs gnm_head.npz from huggingface.co/google/gnm-v4, and the heads as folk.py writes them (kept in orig/). Order: fit.py, icp.py, sub.py are libraries; run make.py.
from sub import *
import base64,pickle,os,sys
OUT='/home/claude/game/src/assets/folk/'
MEN='sami faris nabil jaber amin hadi hamdan khalfan omar saif talal yusuf'.split();WOM='layla salma noor jokha asma zain rahma'.split();K=7
f0,ld,cd=sampler();mask=json.load(open('orig/hair.json'));newmask=dict(mask)
def me(g,n,r):
    c=np.zeros((n,cd));c[:,g]=1;c[:,2]=1;return f0(r.normal(size=(n,ld)),c)[:,:170]
mean={g:me(g,4000,np.random.default_rng(1)).mean(0) for g in(0,1)}
SM=[smile(dict(lip_corner_puller_l=.10,lip_corner_puller_r=.10,brow_lowerer_l=-.10,brow_lowerer_r=-.10)),smile(dict(lip_corner_puller_l=.17,lip_corner_puller_r=.17,brow_lowerer_l=-.16,brow_lowerer_r=-.16,cheek_raiser_l=.08,cheek_raiser_r=.08))]
if os.path.exists('fits.pkl'):FT=pickle.load(open('fits.pkl','rb'))
else:FT={}
sheet=[]
for hi,k in enumerate(MEN+WOM):
    fem=k in WOM;n='h_'+k
    if k not in FT:FT[k]=fit(n,mean[0 if fem else 1]);pickle.dump(FT,open('fits.pkl','wb'))
    f=FT[k];f['n']=n;f['N0']=n0of(n);c=dict(fem=fem,p=f['p'],t=f['t'],ey=np.array(f['h']['Jh'][17]),n0=f['N0']);_,_,_,c['si'],c['sw'],_=load(n);
    if k=='zain':f['t']=c['t']=f['t'][~((f['p'][f['t']][:,:,1].min(1)>1.65)&(f['p'][f['t']][:,:,0].max(1)<-.066)&(f['p'][f['t']][:,:,2].max(1)<.0205))] # one loose splinter over the cloth
    d0=bind(c,f)['d'];q=finer(f,deep=d0>.003);b=bind(q,f);N=len(q['p']);b['w']=b['w']
    r=np.random.default_rng(100+hi);S=me(0 if fem else 1,K,r);mu=mean[0 if fem else 1];B=[f['be']*.68+.32*mu]+[f['be']*.36+.64*(mu+.95*(x-mu)) for x in S];V=[]
    for be in B:
        P,_=pose(q,b,f,turnto(f,be,SM[1 if fem else 0]))
        if fem:
            # a finer jaw than the average of the scans
            e=P[:,1]-q['ey'][1];P[:,0]*=1-.035*b['w']*sm(-.03,-.075,e)
        P2,Nn=P,pose(q,b,f,turnto(f,be,SM[1 if fem else 0]))[1];V.append((P,normals(q,b,P,Nn)))
    p,nn=V[0];s=float(np.abs(p).max())*1.0001;h=dict(f['h']);h.update(n=N,t=int(q['t'].size),s=s,c=int(q['t0'].size));H=json.dumps(h,separators=(',',':')).encode();H+=b' '*((4-(len(H)+4)%4)%4)
    w=np.round(q['sw']*255).astype(int);w[:,0]+=255-w.sum(1);idx=np.r_[q['t'].ravel(),q['t0'].ravel()].astype('<u2').tobytes()
    o=struct.pack('<I',len(H))+H+np.round(p/s*32767).astype('<i2').tobytes()+np.round(q['uv']*65535).astype('<u2').tobytes()+q['si'].astype(np.uint8).tobytes()+w.clip(0,255).astype(np.uint8).tobytes()+idx+b'\0'*((4-len(idx)%4)%4)+np.c_[np.round(nn*127),np.zeros(N)].astype('i1').tobytes();open(OUT+n+'.bin','wb').write(o)
    # the other people of this head: how far each point moves, and its new normal. Only points that move are kept
    mv=np.where(b['w']>.004)[0];D=[v[0][mv]-p[mv] for v in V[1:]];sc=[float(np.abs(x).max())/127 for x in D];g=dict(n=len(mv),k=K,s=[round(x,8) for x in sc]);H=json.dumps(g,separators=(',',':')).encode();H+=b' '*((4-(len(H)+4)%4)%4)
    o2=struct.pack('<I',len(H))+H+mv.astype('<u2').tobytes()+b''.join(np.round(x/a).astype('i1').tobytes()+np.round(v[1][mv]*127).astype('i1').tobytes() for x,a,v in zip(D,sc,V[1:]));open(OUT+'g_'+k+'.bin','wb').write(o2)
    if k in mask:
        m=np.frombuffer(base64.b64decode(mask[k]),'u1').astype(int);newmask[k]=base64.b64encode(np.r_[m,(m[q['A']]+m[q['B']])//2].astype('u1').tobytes()).decode()
    print(k,f['p'].shape[0],'->',N,'tris',len(q['t']),len(o)>>10,len(o2)>>10,'KB move max mm',[round(a*127e3,1) for a in sc],flush=True)
    cy=q['ey'][1]-.02;z=np.array([0,0,q['ey'][2]-.05]);sheet.append([shade(f['p']-z,f['t'],.35,cy=cy,sc=1900)]+[shade(v[0]-z,q['t'],.35,cy=cy,sc=1900) for v in V])
json.dump(newmask,open(OUT+'hair.json','w'),separators=(',',':'))
W=Image.new('RGB',(150*(K+2),192*len(sheet)))
for j,L in enumerate(sheet):
    for i,y in enumerate(L):W.paste(y.resize((150,192)),(i*150,j*192))
W.save('all.png')
