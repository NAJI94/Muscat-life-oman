# two-wheelers: the same file format as the cars, with a front wheel (wheel) and a rear one (wheelr)
from conv import *
import conv
hexc=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.uint8)
def tri(o,m,col=None):
    c=o['c']
    if col:c=np.tile(hexc(col),(len(o['v']),1))
    return dict(v=o['v'],c=c,t=o['t'][m])
def build(k,src,yaw,front,rear,split,py):
    O=load(src);a=np.radians(yaw);M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);G={}
    for o in O:o['v']=(o['v']@M.T).astype(np.float32)
    def add(role,o,m,col=None):
        if m.any():G.setdefault(role,[]).append(tri(o,m,col))
    for o in O:
        c=o['v'][o['t']].mean(1);u=np.cross(o['v'][o['t'][:,1]]-o['v'][o['t'][:,0]],o['v'][o['t'][:,2]]-o['v'][o['t'][:,0]]);n=u/np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-20)
        df=np.hypot(c[:,2]-front[0],c[:,1]-front[1]);dr=np.hypot(c[:,2]-rear[0],c[:,1]-rear[1]);split(o,c,n,df,dr,lambda *q:add(q[0],o,*q[1:]))
    for r,ax in(('wheel',front),('wheelr',rear)):
        for p in G[r]:p['v']=p['v']-np.array([0,ax[1],ax[0]],np.float32)
    B=dict(paint=16000,glass=900,det=34000,chr=12000,front=600,rear=600,wheel=9000,wheelr=9000);F=dict(paint=2200,glass=200,det=3000,chr=900,front=80,rear=80,wheel=700,wheelr=700);out={}
    for lod,Q in(('n',B),('f',F)):
        for r,P in G.items():
            q=group(P,Q[r],.72 if r in('paint','glass') else .8,r not in('paint','glass'))
            if q:out[lod+r]=q
    V=np.concatenate([p['v'][p['t'].ravel()] for r,P in G.items() if r not in('wheel','wheelr') for p in P])
    head=dict(id=k,L=round(float(front[0]+front[1]-rear[0]+rear[1]),3),W=round(float(np.ptp(V[:,0])),3),roof=round(float(V[:,1].max()),3),wr=front[1],wr2=rear[1],zf=front[0],zr=rear[0],wx=0,dx=0,moto=1,pl=[None,py],g={});raw=bytearray()
    def put(a):
        while len(raw)%4:raw.append(0)
        o=len(raw);raw.extend(a.tobytes());return o
    for r,q in out.items():
        n=len(q['p']);i=q['t'].astype(np.uint32 if n>65535 else np.uint16);head['g'][r]=[n,int(q['t'].size),put(np.round(q['p']/3.2*32767).astype(np.int16)),put(np.round(q['n']*127).astype(np.int8)),put(q['c']),put(i),int(n>65535)]
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'/home/claude/game/src/assets/cars/{k}.bin','wb').write(struct.pack('<I',len(h))+h+bytes(raw));print(k,{x:head[x] for x in('L','W','roof','zf','zr')},{r:len(q['t']) for r,q in out.items()},len(raw)>>10,'KB')
def panigale(o,c,n,df,dr,add):
    m=o['m'];g=o['path'].split('/')[0];x,y,z=c.T;ax=np.abs(x);A=np.ones(len(c),bool)
    if g=='wheel_FL':
        if m=='head_lamp':
            ty=(df<.287)&(ax<.064);add('wheel',ty&(df>.205),'#17181a');add('wheel',ty&(df<=.205)&(ax<.045),'#1d1d1f');add('wheel',ty&(df<=.205)&(ax>=.045),'#b9bdc0');add('paint',~ty)
        elif m in('Material.038','Material.028'):add('det',A)
        else:add('wheel',A,'#17181a' if 'tyre' in m else '#1d1d1f' if 'plastic' in m else None)
    elif g=='wheel_RL':
        if m=='tail_lamp':
            ty=(dr<.333)&(ax<.104);add('wheelr',ty&(dr>.225),'#17181a');add('wheelr',ty&(dr<=.225),'#1d1d1f');add('det',~ty,'#1c1c1e')
        elif m=='Material.038':add('wheelr',(dr<.105));add('det',dr>=.105)
        elif m=='hard_plastic_black':add('det',A,'#1c1c1e')
        elif m=='rubber_tyre':add('wheelr',A,'#17181a')
        elif m=='Material_black_plastic':add('wheelr',A)
        else:add('wheelr',A)
    elif m=='head_lamp':
        l=(ax>.045)&(ax<.17)&(y>.70)&(y<.765)&(n[:,2]>.35);add('front',l,'#ffffff');add('paint',~l)
    elif m=='tail_lamp':add('det',A,'#1b1b1d')
    elif m=='Material.034':add('rear',A,'#d8201a')
    elif m in('body_red_paint','body_red_paint.005'):add('paint',A)
    elif m=='glass.005':add('glass',A)
    elif m in('mirror.001','heavy_mattle','polish_matle.001'):add('chr',A)
    else:add('det',A)
def fatboy(o,c,n,df,dr,add):
    m=o['m'];g=o['path'].split('/')[0];x,y,z=c.T;ax=np.abs(x);A=np.ones(len(c),bool)
    if g=='wheel_RL':
        if m=='M_Structure':add('chr',A)
        elif m=='M_Tires':ty=(df<.312);add('wheel',ty);add('det',~ty)
        else:ty=(df<.312)&(ax<.085);add('wheel',ty,'#17181a');add('paint',~ty)
    elif g=='wheel_FL':
        add('wheelr',A,'#17181a' if m=='head_lamp' else None)
    elif m=='tail_lamp':f=(df>.3)&(df<.42);add('paint',f);add('chr',~f,'#aeb3b6')
    elif m=='head_lamp':
        b=(ax>.105)&(z>-.96);s=(y>.70)&(z>-.86)&~b;l=(z<-1.0)&(ax<.06)&(y>.55)&(y<.66);add('rear',l,'#d8201a');add('det',b&~l,'#1d1512');add('det',s&~l,'#33201a');add('paint',~(b|s|l))
    elif m=='M_Structure':
        cc=o['c'][o['t']].mean(1);tank=(z>-.02)&(z<.62)&(y>.6)&(y<.93)&(ax<.2)&(cc.max(1)<60);fe=((df>.318)&(df<.43)&(z>.5)&(y>.2)&(ax<.115)|(np.abs(dr-.38)<.07)&(z<-.8))&(cc.max(1)<95);l=(z>.72)&(y>.86)&(y<1.1)&(ax<.11)&(n[:,2]>.75);add('front',l,'#ffffff');p=(tank|fe)&~l;add('paint',p);br=cc.max(1)>105;add('chr',br&~p&~l);add('det',~br&~p&~l)
    else:add('det',A)

# bikes whose parts have clear material names: tyre centres are measured, everything near them that turns goes to the wheels
SPIN=dict(
 cb750=dict(yaw=0,L=2.14,tyre='^tire',wheel='tire|brakedisc|^material$|tex_chrome',paint='boby|hondaside$|^front_wing$',front='headlights',rear='brakelight',chr='chrome|mirrors|aluminium|front_wing_d',skip='hondaside|hondabac|lines|hondaseat',rim=.075),
 hd72=dict(yaw=0,L=2.35,tyre='^tire',wheel='tire|brakedisc|^chrome|black_chrome',paint='body_color|wingblack',front='^headlight',rear='brakelight|reflectors',chr='chrome|Mirror|aluminium',skip='spdglass',rim=.08),
 pcx=dict(yaw=-90,L=1.92,tyre='borracha.001',wheel='borracha.001|disco|aluminio|preto_metalico$|^Metal$|preto_fosco',paint='^Body',front='FarolPCX|^Material$',rear='LanternaPCX|parte_escura',glass='bolha',chr='aluminio|^Metal$|motor.003',skip='Placa|logo|PCX_AZUL|Chrome|tranparente|Material.005|^lanterna|Material.009',rim=.085),
 crf=dict(yaw=0,L=2.18,tyre='^TIRE',wheel='TIRE|RIMS|brakes|METAL',paint='FENDERS|SHROUDS|Honda_Red|FORKGUARD',front='NUMBERPLATES',rear='zz',chr='METAL|FORK_LOW|EXHAUST',skip='zz',rim=.06),
 jawa=dict(yaw=90,L=1.98,tyre='^Material.00[14]$',wheel='^Material.00[14]$|diskl|chrome|metall|black_paint|greu',paint='^material$|bak.001',front='^fara',rear='zz',chr='chrome|metall',skip='^hild$',rim=.075),
 cb500=dict(yaw=-90,L=2.1,tyre='rezina',wheel='rezina|Black_disk|TormozDisk|Krepezh',paint='Benzobak',front='Prozrach|FonarR',rear='zz',chr='Glysh|Dvigatel_ser|Tormoz_kr|phong',skip='zz',rim=.09),
 zx6=dict(yaw=0,L=2.03,tyre='zz',wheel='Mesh',paint='zz',front='zz',rear='zz',chr='zz',skip='zz',rim=.1,hue=('Panels|Decal',1),ax=((.70,.30),(-.70,.315))))
def spin(k):
    import re
    S=SPIN[k];O=load(k);a=np.radians(S['yaw']);M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);m=lambda r,o:re.search(r,o['m'])
    use=[o for o in O if not m(S['skip'],o)];V=np.concatenate([o['v'][np.unique(o['t'])]@M.T for o in use]);lo,hi=V.min(0),V.max(0);sc=S['L']/(hi[2]-lo[2])
    T=[o['v'][np.unique(o['t'])]@M.T for o in use if m(S['tyre'],o)];T=np.concatenate(T) if T else V;mz=(T[:,2].min()+T[:,2].max())/2;g=T[:,1].min();mx=(np.percentile(T[:,0],1)+np.percentile(T[:,0],99))/2
    if S.get('ax'):ax=S['ax']
    else:
        ax=[]
        for s in(1,-1):q=T[(T[:,2]-mz)*s>0];q=q[(q[:,1]-g)*sc<.8];r=(q[:,1].max()-g)/2;zc=(q[:,2].max()-r) if s>0 else (q[:,2].min()+r);ax.append((round(float((zc-mz)*sc),3),round(float(r*sc),3)))
    for o in use:o['v']=((o['v']-np.array([mx,g,mz])@M)*sc).astype(np.float32)
    def split(o,c,n,df,dr,add):
        x=np.abs(c[:,0]);A=np.ones(len(c),bool);w=np.zeros(len(c),bool)
        if m(S['wheel'],o):
            for role,d,q in(('wheel',df,ax[0]),('wheelr',dr,ax[1])):t=(d<q[1]*1.02)&(x<S['rim'])&~w;add(role,t,'#17181a' if m(S['tyre'],o) else None);w|=t
        A&=~w
        if S.get('hue') and m(S['hue'][0],o):f=o['c'][o['t']].mean(1)[...];q=A&(f[:,S['hue'][1]]>90)&(f[:,S['hue'][1]]>1.5*f[:,0]);add('paint',q);A&=~q
        for role,cl in(('paint',None),('front','#ffffff'),('rear','#d8201a'),('glass',None),('chr',None)):
            if role in S and m(S[role],o):return add(role,A,cl)
        add('det',A)
    import conv;keep=conv.load;globals()['load']=lambda _:use
    build(k,k,S['yaw'],ax[0],ax[1],split,[.55,-ax[0][0]-.2]);globals()['load']=keep
if __name__=='__main__':
    import sys
    if len(sys.argv)>1:
        for q in sys.argv[1:]:spin(q)
        sys.exit()
    build('panigale','r_panigale_v4',-90,(.765,.285),(-.72,.33),panigale,[.72,-.99])
    build('fatboy','r_vtwin_cruiser',90,(.89,.306),(-.79,.311),fatboy,[.44,-1.13])
