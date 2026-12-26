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
# the fuller rig: chest, head, hands, jaw, eyes, lids, mouth corners and brows (21, the hem of a robe, is weighted in folk.py)
i=JS.index(" names=['Pelvis','Spine1','Neck','L_UpperArm'");j=JS.index("else if(kind==='bird')");
JS=JS[:i]+''' names=['Pelvis','Spine1','Neck','L_UpperArm','L_Forearm','R_UpperArm','R_Forearm','L_Thigh','L_Calf','R_Thigh','R_Calf','L_Foot','R_Foot','Head','L_Hand','R_Hand','MJaw','LEye','REye','LEyeBlinkTop','Spine2','Pelvis','MMouth','MMiddleEyebrow'];
G=n=>/^(Bip\\d*|Bip01|Pelvis|Spine)$/.test(n)?0:/^Spine1$/.test(n)?1:/^(Spine|[LR]_Clav)/.test(n)?20:/_UpperArm/.test(n)?n[0]==='L'?3:5:/_Forearm/.test(n)?n[0]==='L'?4:6:/_(Hand|Finger)/.test(n)?n[0]==='L'?14:15:/_Thigh/.test(n)?n[0]==='L'?7:9:/_Calf/.test(n)?n[0]==='L'?8:10:/_(Foot|Toe)/.test(n)?n[0]==='L'?11:12:/^Neck/.test(n)?2:/^(MJaw|MBottomLip|MTongue|[LR]MouthBottom)/.test(n)?16:n==='LEye'?17:n==='REye'?18:/BlinkTop/.test(n)?19:/MouthCorner/.test(n)?22:/brow/i.test(n)?23:13;B.MMouth=B.LMouthCorner}
'''+JS[j:]
JS=JS.replace("return{FN:Object.keys(B),J:J.map(a=>a.map(x=>x/100))","{const e=(J[17][1]+J[18][1])/2;J[19]=[0,e,(J[17][2]+J[18][2])/2];J[22][0]=0}return{FN:Object.keys(B),J:J.map(a=>a.map(x=>x/100))")
O='/home/claude/dl/pp/x2/';os.makedirs(O,exist_ok=True)
if __name__=='__main__':
    p,b,pg=ro.page();FS=float(os.environ.get('FS','1'))
    for a in sys.argv[1:]:
        n=a.split('/')[1];d=pg.evaluate(JS,[f'/rb/Avatars/{a}/Export/{n}.fbx','man',FS]);uv=np.array(d['uv']).reshape(-1,3)
        np.savez(O+n+'.npz',p=np.array(d['p'],np.float32).reshape(-1,3),uv=uv[:,:2].astype(np.float32),m=uv[:,2].astype(int),si=np.array(d['si']).reshape(-1,4),sw=np.array(d['sw'],np.float32).reshape(-1,4),ix=np.array(d['ix']).reshape(-1,3),J=np.array(d['J']),mats=np.array(d['mats']));print(n,len(uv),len(d['ix'])//3,d['mats'],np.array(d['J'])[2].round(3))
    b.close();p.stop()
