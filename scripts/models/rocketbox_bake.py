# reads Microsoft Rocketbox FBX models (MIT) and writes small rigged meshes for the game
import sys,struct,base64,json,glob,os
from rocketbox_open import *
from PIL import Image
OUT='/home/claude/game/src/assets';os.makedirs(OUT,exist_ok=True)
JS=r"""async([u,kind,tf])=>{const g=await load(u);let mesh=null;g.traverse(n=>{if(n.isSkinnedMesh&&(!mesh||n.geometry.attributes.position.count>mesh.geometry.attributes.position.count))mesh=n});const B={};g.traverse(n=>{if(n.isBone)B[n.name.replace(/^[a-z]+_(?=[A-Z])/,'').replace(/^Bip01_/,'')]=n});g.updateMatrixWorld(true);
const wp=n=>new T.Vector3().setFromMatrixPosition(B[n].matrixWorld),aim=(a,b,d)=>{const v=wp(b).sub(wp(a)).normalize(),q=new T.Quaternion().setFromUnitVectors(v,new T.Vector3(...d).normalize()),pw=new T.Quaternion(),w=new T.Quaternion();B[a].getWorldQuaternion(w);B[a].parent.getWorldQuaternion(pw);B[a].quaternion.copy(pw.invert().multiply(q.multiply(w)));g.updateMatrixWorld(true)};
let names,G;
if(kind==='man'){for(const[s,k]of[['L',1],['R',-1]]){aim(s+'_UpperArm',s+'_Forearm',[k*.07,-1,-.02]);aim(s+'_Forearm',s+'_Hand',[k*.03,-1,.07]);aim(s+'_Hand',s+'_Finger2',[k*-.02,-1,.1]);aim(s+'_Thigh',s+'_Calf',[k*.01,-1,.02]);aim(s+'_Calf',s+'_Foot',[0,-1,-.03])}
 names=['Pelvis','Spine1','Neck','L_UpperArm','L_Forearm','R_UpperArm','R_Forearm','L_Thigh','L_Calf','R_Thigh','R_Calf','L_Foot','R_Foot'];G=n=>/^(Bip01|Pelvis|Spine)$/.test(n)?0:/^(Spine|[LR]_Clav)/.test(n)?1:/_UpperArm/.test(n)?n[0]==='L'?3:5:/_(Forearm|Hand|Finger)/.test(n)?n[0]==='L'?4:6:/_Thigh/.test(n)?n[0]==='L'?7:9:/_Calf/.test(n)?n[0]==='L'?8:10:/_(Foot|Toe)/.test(n)?n[0]==='L'?11:12:2}
else if(kind==='bird'){names=['Pelvis','Spine1','Neck','Head','L_Thigh','L_Calf',B.L_HorseLink?'L_HorseLink':'L_Foot','R_Thigh','R_Calf',B.R_HorseLink?'R_HorseLink':'R_Foot','Tail'];G=n=>/^(Bip01|Pelvis|Spine)$/.test(n)?0:/Tail/.test(n)?10:/Thigh/.test(n)?n[0]==='L'?4:7:/Calf/.test(n)?n[0]==='L'?5:8:/(HorseLink|Foot|Toe)/.test(n)?n[0]==='L'?6:9:/Clav|Arm|Hand|Finger|Spine1/.test(n)?1:/^Neck/.test(n)?2:3}
else{names=['Pelvis','Spine2','Neck','Head','L_UpperArm','L_Forearm','L_Hand','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot','Tail','Tail1','Neck1'].map(n=>B[n]?n:n==='Spine2'?'Spine1':n==='Tail1'?'Tail':n==='Neck1'?'Neck':n);G=n=>/^(Bip01|Pelvis|Spine|Spine1)$/.test(n)?0:/^(Spine|XtraBack|Xtra_Back)/.test(n)?1:/Clav/.test(n)?1:/_UpperArm/.test(n)?n[0]==='L'?4:7:/_Forearm/.test(n)?n[0]==='L'?5:8:/_(Hand|Finger)/.test(n)?n[0]==='L'?6:9:/_Thigh/.test(n)?n[0]==='L'?10:13:/_Calf/.test(n)?n[0]==='L'?11:14:/_(Foot|Toe|HorseLink)/.test(n)?n[0]==='L'?12:15:n==='Tail'?16:/Tail/.test(n)?17:n==='Neck'?2:/^Neck/.test(n)?18:3}
names=names.map(n=>B[n]?n:B[n.replace('Spine1','Spine')]?n.replace('Spine1','Spine'):B[n.replace('Neck1','Neck')]?n.replace('Neck1','Neck'):Object.keys(B).find(k=>k.startsWith(n))||Object.keys(B).find(k=>k.endsWith(n.slice(2)))||'Spine');g.updateMatrixWorld(true);mesh.skeleton.update();const J=names.map(n=>wp(n).toArray()),sk=mesh.skeleton.bones.map(b=>G(b.name.replace(/^[a-z]+_(?=[A-Z])/,'').replace(/^Bip01_/,''))),geo=mesh.geometry,P=geo.attributes.position,U=geo.attributes.uv,SI=geo.attributes.skinIndex,SW=geo.attributes.skinWeight,mats=[].concat(mesh.material).map(m=>m.name),grp=geo.groups.length?geo.groups:[{start:0,count:P.count,materialIndex:0}],map=new Map(),p=[],uv=[],si=[],sw=[],ix=[],v=new T.Vector3(),idx=geo.index;
for(const q of grp)for(let k=q.start;k<q.start+q.count;k++){const i=idx?idx.getX(k):k;v.fromBufferAttribute(P,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);const a=U.getX(i),b=U.getY(i),K=[v.x*50|0,v.y*50|0,v.z*50|0,a*4096|0,b*4096|0,q.materialIndex].join();let o=map.get(K);if(o===undefined){o=p.length/3;map.set(K,o);p.push(v.x/100,v.y/100,v.z/100);uv.push(a,b,q.materialIndex);const W={};for(let c=0;c<4;c++){const w=SW.getComponent(i,c);if(w>0){const z=sk[SI.getComponent(i,c)];W[z]=(W[z]||0)+w}}const L=Object.entries(W).sort((x,y)=>y[1]-x[1]).slice(0,4);while(L.length<4)L.push([0,0]);const t=L.reduce((s,x)=>s+x[1],0)||1;si.push(...L.map(x=>+x[0]));sw.push(...L.map(x=>x[1]/t))}ix.push(o)}
return{J:J.map(a=>a.map(x=>x/100)),p,uv,si,sw,ix,mats}}"""
def tex(files,mats,size,name,q=84):
    ims=[]
    for m in mats:
        f=[x for x in files if m.lower() in os.path.basename(x).lower()] or [x for x in files if os.path.basename(x).split('_')[1][:4]==m.split('_')[-1][:4]] or files
        x=Image.open(f[0]);ims.append((x if 'opacity' in m and x.mode=='RGBA' else x.convert('RGB').convert('RGBA')).resize((size,size),Image.LANCZOS))
    W=Image.new('RGBA',(size*len(ims),size))
    for i,x in enumerate(ims):W.paste(x,(i*size,0))
    W=W if any('opacity' in m for m in mats) else W.convert('RGB');W.save(f'{OUT}/{name}.webp',quality=q,method=6);return W
def write(name,d,scale=1):
    n=len(d['p'])//3;m=len(d['mats']);S=max(abs(v) for v in d['p'])*1.0001;o=b''
    o+=struct.pack(f'<{n*3}h',*[int(round(v/S*32767)) for v in d['p']])
    o+=struct.pack(f'<{n*2}H',*[int(max(0,min(1,x))*65535) for i in range(n) for x in(((d['uv'][i*3]%1 if not 0<=d['uv'][i*3]<=1 else d['uv'][i*3])+d['uv'][i*3+2])/m,(d['uv'][i*3+1]%1 if not 0<=d['uv'][i*3+1]<=1 else d['uv'][i*3+1]))])
    o+=bytes(d['si']);w=[]
    for i in range(n):
        q=[int(round(x*255)) for x in d['sw'][i*4:i*4+4]];q[0]+=255-sum(q);w+=q
    o+=bytes(w);o+=struct.pack(f'<{len(d["ix"])}H',*d['ix'])
    h=json.dumps({'n':n,'t':len(d['ix']),'s':S*scale,'J':[[round(v*scale,4) for v in j] for j in d['J']]}).encode();h+=b' '*((4-(len(h)+4)%4)%4)
    open(f'{OUT}/{name}.bin','wb').write(struct.pack('<I',len(h))+h+o);print(name,n,len(d['ix'])//3,d['mats'],os.path.getsize(f'{OUT}/{name}.bin')//1024,'KB',os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
if __name__=='__main__':
    p,b,pg=page();RBA=RB
    A=[('dog','Dog_GermanShepard_01','quad',1024),('beagle','Dog_Beagle_01','quad',1024),('camel','Camel_OneHump_01','quad',1024),('goat','Goat_Brown_01','quad',512),('goatw','Goat_White_01','quad',512),('hen','Bird_Chicken_Brown_01','bird',512),('sparrow','Bird_Sparrow_01','bird',256),('horse','Horse_Brown_01','quad',1024),('donkey','Donkey_Grey_01','quad',512),('sheep','Sheep_White_01','quad',512)]
    for n,f,k,s in A:
        d=pg.evaluate(JS,[f'/rb/Animals/{f}/Export/{f}.fbx',k,None]);tex(glob.glob(f'{RB}/Animals/{f}/Textures/*color*'),d['mats'],s,n);write(n,d)
    M=[('crew1','Professions/Construction_Male_07'),('crew2','Professions/Construction_Male_08'),('medic','Professions/Medical_Male_02'),('fireman','Professions/Fire_Male_01'),('man1','Adults/Male_Adult_04'),('man2','Adults/Male_Adult_08'),('man3','Adults/Male_Adult_12'),('man4','Adults/Male_Adult_14'),('man5','Adults/Male_Adult_15'),('man6','Adults/Male_Adult_16'),('gulf','Adults/Male_Adult_19'),('man7','Professions/Business_Male_05')]
    for n,f in M:
        e=f.split('/')[1];d=pg.evaluate(JS,[f'/rb/Avatars/{f}/Export/{e}.fbx','man',None]);tex(glob.glob(f'{RB}/Avatars/{f}/Textures/*color*'),d['mats'],512,n);write(n,d)
    b.close();p.stop()
