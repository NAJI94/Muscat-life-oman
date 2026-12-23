# extract every chosen avatar: arms down, 13 game bones, one part per material -> npz
import sys,json,numpy as np,os
sys.path.insert(0,'/home/claude/game/scripts/models')
import rocketbox_open as ro
ro.RB='/home/claude/dl/pp/Microsoft-Rocketbox/Assets'
src=open('/home/claude/game/scripts/models/rocketbox_bake.py').read();JS=src[src.index('r"""')+4:src.index('"""',src.index('r"""')+4)]
# natural hands: every finger joint bends a little towards the palm
JS=JS.replace(" names=['Pelvis','Spine1','Neck','L_UpperArm'","""for(const s of['L','R']){const h=B[s+'_Hand'],pal=wp(s+'_Finger1').sub(wp(s+'_Finger4')),down=wp(s+'_Finger2').sub(wp(s+'_Hand')),ax=new T.Vector3().crossVectors(down,pal).cross(down).normalize();for(const[n,a]of[['1',.2],['2',.26],['3',.32],['4',.4]])for(const[j,k]of[['',1],['1',1.35],['2',.9]]){const b=B[s+'_Finger'+n+j];if(!b)continue;const q=new T.Quaternion().setFromAxisAngle(ax,(s==='L'?1:-1)*a*k*FS),pw=new T.Quaternion(),w=new T.Quaternion();b.getWorldQuaternion(w);b.parent.getWorldQuaternion(pw);b.quaternion.copy(pw.invert().multiply(q.multiply(w)));g.updateMatrixWorld(true)}}
 names=['Pelvis','Spine1','Neck','L_UpperArm'""",1).replace("async([u,kind,tf])=>{","async([u,kind,FS])=>{").replace("return{J:","return{FN:Object.keys(B),J:")
JS=JS.replace('/^Bip01_/','/^Bip\\d+_/')
O='/home/claude/dl/pp/x/';os.makedirs(O,exist_ok=True)
if __name__=='__main__':
    p,b,pg=ro.page();FS=float(os.environ.get('FS','1'))
    for a in sys.argv[1:]:
        n=a.split('/')[1];d=pg.evaluate(JS,[f'/rb/Avatars/{a}/Export/{n}.fbx','man',FS]);uv=np.array(d['uv']).reshape(-1,3)
        np.savez(O+n+'.npz',p=np.array(d['p'],np.float32).reshape(-1,3),uv=uv[:,:2].astype(np.float32),m=uv[:,2].astype(int),si=np.array(d['si']).reshape(-1,4),sw=np.array(d['sw'],np.float32).reshape(-1,4),ix=np.array(d['ix']).reshape(-1,3),J=np.array(d['J']),mats=np.array(d['mats']));print(n,len(uv),len(d['ix'])//3,d['mats'],np.array(d['J'])[2].round(3))
    b.close();p.stop()
