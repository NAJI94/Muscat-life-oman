import json,struct,ctypes,numpy as np
L=ctypes.CDLL('./qem.so');L.simplify.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_double,ctypes.c_void_p]
b=open('/home/claude/vendor/dl/car/car.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride')
    if s and s!=k*t().itemsize:return np.stack([np.frombuffer(B,t,k,o+q*s) for q in range(a['count'])])
    return np.frombuffer(B,t,a['count']*k,o).reshape(-1,k)
def mat(n):
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    m=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);m[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
parts=[]
def walk(i,M,path):
    n=j['nodes'][i];W=M@mat(n) ;p=path+[n.get('name') or '?']
    if 'mesh' in n:
        for q in j['meshes'][n['mesh']]['primitives']:
            v=acc(q['attributes']['POSITION']);parts.append((p,q['material'],(np.c_[v,np.ones(len(v))]@W.T)[:,:3].astype(np.float32),acc(q['indices']).reshape(-1,3).astype(np.int32)))
    for c in n.get('children',[]):walk(c,W,p)
for r in j['scenes'][0]['nodes']:walk(r,np.eye(4),[])
def weld(v,t,e=2e-4):
    k=np.round(v/e).astype(np.int64);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];return v[ix].astype(np.float32).copy(),t.astype(np.int32).copy()
def simp(v,t,target,bw=.5):
    v,t=weld(v,t)
    v=np.ascontiguousarray(v);t=np.ascontiguousarray(t);n=L.simplify(v.ctypes.data,len(v),t.ctypes.data,len(t),int(target),bw,None);t=t[:n];u,inv=np.unique(t,return_inverse=True);return v[u],inv.reshape(-1,3)
