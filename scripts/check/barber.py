from bg import *
import sys,json,numpy as np
from PIL import Image
# every cut or beard on one head, and which of them cannot be told apart: uq.py hair|beard|len
kind=sys.argv[1];N=8;R=5;C=130
with game(N*C,R*160) as pg:
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:600]))
    pg.evaluate("__ML.begin(true);"+H)
    keys=pg.evaluate("async k=>{const m=await import('/src/missions.js');return k==='hair'?Object.keys(m.HAIRS).map(x=>[x,m.HAIRS[x][0]]):k==='beard'?Object.keys(m.BEARDS).filter(x=>x!=='none').map(x=>[x,m.BEARDS[x][0]]):Object.keys(m.BEARDS).filter(x=>x!=='none').flatMap(x=>Object.keys(m.BLEN).map(l=>[x+':'+l,m.BEARDS[x][0]+' '+m.BLEN[l][0]]))}",kind)
    pg.evaluate("""async()=>{const m=__ML,T=m.THREE;globalThis.PP=await import('/src/people.js');globalThis.MI=await import('/src/missions.js');m.renderer.setPixelRatio(1);const sc=globalThis.sc=new T.Scene;sc.background=new T.Color('#9fb0ba');sc.environment=m.scene.environment;sc.environmentIntensity=.55;const k=new T.DirectionalLight('#fff0da',2.5);k.position.set(1.4,3,2.6);sc.add(k,new T.HemisphereLight('#fff3df','#5a4636',1.05));m.renderer.setRenderTarget(null);m.renderer.toneMapping=T.ACESFilmicToneMapping}""")
    out=[]
    for a in range(0,len(keys),N*R):
        B=keys[a:a+N*R]
        for tr in range(2):
            pg.evaluate("""async([B,N,R,kind])=>{const m=__ML,T=m.THREE;for(const p of globalThis.ps||[])sc.remove(p.root);const D=MI.BDAYS,S={stub:.5,short:1,mid:2,long:3};
             const ps=globalThis.ps=B.map(([q])=>{const[k,l]=q.split(':');return PP.makePerson({robe:'#f4f3ef',hat:'none',pl:1,skin:'#b98a63',hair:kind==='hair'?k:'crop',hd:'sami',beard:kind==='hair'?0:1,...(kind==='hair'?{}:{bs:k,bd:D[l||'short'],...(l==='mid'?{long:1}:l==='long'?{long:1,vlong:1}:{})})},1,0)});await Promise.all(ps.map(p=>p.ready));await new Promise(r=>setTimeout(r,1500));
             ps.forEach((p,i)=>{p.animate(.05,0,1);p.sync?.();p.root.position.set((i%N-(N-1)/2)*.32,((R-1)/2-(i/N|0))*.394-1.66,0);p.root.rotation.y=.6;sc.add(p.root);if(p.mesh.material.length)p.mesh.material=p.mesh.material.map((q,j)=>j>=1?q:new T.MeshBasicMaterial({visible:false}))});
             const w=.32*N/2,h=.394*R/2,C=new T.OrthographicCamera(-w,w,h,-h,.1,20);C.position.set(0,0,5);globalThis.HS=()=>m.renderer.render(sc,C);HS()}""",[B,N,R,kind]);
            break
        pg.evaluate("HS()");f=f'uq_{kind}_{a}.png';pg.screenshot(path=f);im=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
        for i,(k,n) in enumerate(B):y=(i//N)*160;x=(i%N)*C;out.append((k,n,im[y:y+158,x:x+128]))
    print(len(out),er[:2])
    A=np.stack([o[2] for o in out]);bad=[]
    for i in range(len(A)):
        d=(np.abs(A[i+1:]-A[i]).max(-1)>28).mean((1,2)) if i+1<len(A) else []
        for j,v in enumerate(d):
            if kind=='len' and out[i][0].split(':')[0]!=out[i+1+j][0].split(':')[0]:continue
            if v<(.004 if kind!='hair' else .008):bad.append((round(float(v)*100,2),out[i][0],out[i][1],out[i+1+j][0],out[i+1+j][1]))
    bad.sort();print(len(bad));[print(*b) for b in bad[:70]]
