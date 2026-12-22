# decodes the FJ Cruiser and Corolla meshes of the "driveland" repository into the plain geometry the converter reads
import gzip,struct,numpy as np,os,json,sys
R='/home/claude/dl/driveland/'
FJ='e9e8d9 323837 ffffff 242827 202324 707371 ffb719 8d9191 bfc4c5 e1ece9 434342 363b3c 292c2d 3e4444 9bb6ba faaa2d 383c3d ac1b18 9ba0a1 242525 e9e9e3 263c43 fffcf3'.split()
CO='d6dcdf 345b78 f0ece0 1d242b 172e3e a8b1b4 80352d d9e4e5 c24426 4b5051'.split()
rgb=lambda h:[int(h[i:i+2],16) for i in(0,2,4)]
def out(k,P):
    d=f'/home/claude/cars/{k}/';os.makedirs(d,exist_ok=True);L=[]
    for i,(name,path,v,n,t,c) in enumerate(P):
        v.astype(np.float32).tofile(d+f'{i}.p');n.astype(np.float32).tofile(d+f'{i}.n');np.tile(np.uint8(rgb(c)),(len(v),1)).tofile(d+f'{i}.c');t.astype(np.uint32).tofile(d+f'{i}.i')
        a,b=v.min(0),v.max(0);L.append([i,path,name,len(t)//3,c,0,0,1,0,'000000',False,a.tolist(),b.tolist()])
    A=np.min([e[-2] for e in L],0);B=np.max([e[-1] for e in L],0);json.dump(dict(size=[(B-A).tolist(),((A+B)/2).tolist()],list=L),open(d+'i.json','w'));print(k,B-A,len(L))
def fj():
    b=gzip.open(R+'fj-mesh.gz').read();o=0;P=[];n=struct.unpack_from('<I',b,0)[0];o=4
    for _ in range(n):
        w,m,c,ic=struct.unpack_from('<4I',b,o);o+=16;q=np.frombuffer(b,'<i2',c*6,o).reshape(-1,6);o+=c*12;t=np.frombuffer(b,'<u4',ic,o);o+=ic*4
        v=q[:,:3]/100.;v=(v-[0,0,-16.75])*.013;P.append((f'M{m}_',f'wheel{w}/x' if w else 'body/x',v,q[:,3:]/32000.,t,FJ[m]))
    out('fj',P)
def corolla():
    b=gzip.open(R+'corolla-traffic.gz').read();c,ic=struct.unpack_from('<2I',b);q=np.frombuffer(b,np.dtype([('p','<i2',3),('n','i1',3),('m','u1')]),c,8);t=np.frombuffer(b,'<u2',ic,8+c*10).astype(np.int64).reshape(-1,3);P=[];m=q['m'][t[:,0]]
    for k in np.unique(m):
        T=t[m==k];u,i=np.unique(T,return_inverse=True);P.append((f'F{k}_','body/x',q['p'][u]*.001,q['n'][u]/127.,i.ravel(),CO[k]))
    out('corolla',P)
fj();corolla()
