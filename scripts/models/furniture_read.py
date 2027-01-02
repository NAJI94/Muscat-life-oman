import json,numpy as np,os,glob
D='/home/claude/dl/ph/';M=json.load(open('/home/claude/dl/ph.json'))
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def load(w):
    d=D+M[w];f=glob.glob(d+'/*.gltf')[0];g=json.load(open(f));B=[np.fromfile(os.path.join(d,b['uri']),np.uint8) for b in g['buffers']]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=CT[a['componentType']];n=NC[a['type']];st=v.get('byteStride') or t().itemsize*n
        return np.ndarray((a['count'],n),t,B[v['buffer']].tobytes(),o,(st,t().itemsize)).copy()
    out=[]
    def mat(n):
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        t=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);r=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);t[:3,:3]=r@np.diag(n.get('scale',[1,1,1]));t[:3,3]=n.get('translation',[0,0,0]);return t
    def go(i,P):
        n=g['nodes'][i];T=P@mat(n)
        if 'mesh' in n:
            for p in g['meshes'][n['mesh']]['primitives']:
                a=p['attributes'];v=acc(a['POSITION'])@T[:3,:3].T+T[:3,3];nn=acc(a['NORMAL'])@np.linalg.inv(T[:3,:3]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);out.append((n.get('name',''),p.get('material'),v,nn,acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(v),2)),acc(p['indices']).reshape(-1,3).astype(np.int64)))
        for c in n.get('children',[]):go(c,T)
    for r in g['scenes'][g.get('scene',0)]['nodes']:go(r,np.eye(4))
    ms=[]
    for m in g.get('materials',[]):
        p=m.get('pbrMetallicRoughness',{});tx=lambda q:q and g['images'][g['textures'][q['index']]['source']]['uri'];ms.append(dict(name=m.get('name'),diff=tx(p.get('baseColorTexture')),arm=tx(p.get('metallicRoughnessTexture')),nor=tx(m.get('normalTexture')),col=p.get('baseColorFactor',[1,1,1,1]),alpha=m.get('alphaMode'),emi=tx(m.get('emissiveTexture')),ext=list(m.get('extensions',{}))))
    return d,out,ms
if __name__=='__main__':
    for w in M:
        d,o,ms=load(w);V=np.concatenate([x[2] for x in o]);print(w,'tris',sum(len(x[5]) for x in o),'size',np.ptp(V,0).round(2).tolist(),'min',V.min(0).round(2).tolist(),[(x[0][:26],x[1],len(x[5])) for x in o][:5] if len(o)>1 else '',len(ms),[(m['alpha'],m['ext'],m['emi']) for m in ms if m['alpha'] or m['ext']])
