# reads the library's motion capture: the turn of every bone away from the standing rest pose, at 24 frames a second
import rbx,sys,os,json,numpy as np
from rbx import ro
O='/home/claude/dl/pp/mo/';os.makedirs(O,exist_ok=True)
BN=['Pelvis','Spine1','Neck','L_UpperArm','L_Forearm','R_UpperArm','R_Forearm','L_Thigh','L_Calf','R_Thigh','R_Calf','L_Foot','R_Foot','Head','L_Hand','R_Hand','Spine2','Spine']
PRE="""const strip=n=>n.name.replace(/^[a-z]+_(?=[A-Z])/,'').replace(/^Bip\\d+_/,'');const g=await load(u),B={};g.traverse(n=>{if(/^Bip/.test(n.name)&&!B[strip(n)])B[strip(n)]=n});g.updateMatrixWorld(true);const Q=()=>BN.map(n=>{const q=new T.Quaternion();B[n].getWorldQuaternion(q);return q.toArray()}).flat();"""
REST="async([u,BN])=>{"+PRE+"""const wp=n=>new T.Vector3().setFromMatrixPosition(B[n].matrixWorld),aim=(a,b,d)=>{const v=wp(b).sub(wp(a)).normalize(),q=new T.Quaternion().setFromUnitVectors(v,new T.Vector3(...d).normalize()),pw=new T.Quaternion(),w=new T.Quaternion();B[a].getWorldQuaternion(w);B[a].parent.getWorldQuaternion(pw);B[a].quaternion.copy(pw.invert().multiply(q.multiply(w)));g.updateMatrixWorld(true)};
for(const[s,k]of[['L',1],['R',-1]]){aim(s+'_UpperArm',s+'_Forearm',[k*.07,-1,-.02]);aim(s+'_Forearm',s+'_Hand',[k*.03,-1,.07]);aim(s+'_Hand',s+'_Finger2',[k*-.02,-1,.1]);aim(s+'_Thigh',s+'_Calf',[k*.01,-1,.02]);aim(s+'_Calf',s+'_Foot',[0,-1,-.03])}return Q()}"""
CLIP="async([u,BN,fps])=>{"+PRE+"""const a=g.animations[0],m=new T.AnimationMixer(g);m.clipAction(a).play();const n=Math.max(2,Math.round(a.duration*fps)),q=[],p=[],W=k=>new T.Vector3().setFromMatrixPosition(B[k].matrixWorld).toArray();for(let i=0;i<=n;i++){m.setTime(Math.min(a.duration*.99999,a.duration*i/n));g.updateMatrixWorld(true);q.push(...Q());p.push(...W('Pelvis'),...W('L_Foot'),...W('R_Foot'),...W('L_Toe0'),...W('R_Toe0'),...W('Head'))}return{d:a.duration,n:n+1,q,p}}"""
if __name__=='__main__':
    p,b,pg=ro.page()
    for k,f in(('m','Adults/Male_Adult_12/Export/Male_Adult_12'),('f','Adults/Female_Adult_10/Export/Female_Adult_10')):np.save(O+'rest_'+k,np.array(pg.evaluate(REST,[f'/rb/Avatars/{f}.fbx',BN])).reshape(-1,4))
    for f in open('/tmp/co.txt').read().split('\n'):
        if not f:continue
        n=f.split('/')[-1][:-8]
        try:d=pg.evaluate(CLIP,['/rb/'+f[7:],BN,24])
        except Exception as e:print('ERR',n,str(e)[:200]);continue
        q=np.array(d['q']).reshape(d['n'],-1,4);P=np.array(d['p']).reshape(d['n'],-1,3)/100;np.savez(O+n,q=q,p=P,d=d['d']);print(n,round(d['d'],2),'pelvis',P[0,0].round(2),P[-1,0].round(2),'feet',P[:,1:3,1].min().round(3),flush=True)
    b.close();p.stop()
