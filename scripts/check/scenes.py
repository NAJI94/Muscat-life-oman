from bg import *
import sys,json
# the little scenes: starts each, follows it, takes part, photographs
with game(900,520) as pg:
    er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    pg.evaluate("__ML.begin(true);__ML.setQ('high');document.querySelector('#hud').style.opacity=0");N=[]
    for k,h in[('wash',9),('lost',10),('wallet',10),('karak',18.2),('ball',17)][:1]+[('lost',10),('karak',16.5)]:
        r=pg.evaluate("""async([k,h])=>{const m=__ML,C=m.city,H=m.HOME;m.G.hour=h;let e=null,n=0;const B=k==='karak'?m.M.buildings.filter(b=>b.ty===1&&!b.biz):null;for(;n<60&&!e;n++){let x=H.x,z=H.z;if(B){const b=B[(n*37)%B.length];x=b.x+20;z=b.z+20}else if(n>4){const E=m.M.edges.filter(e=>e.kind==='street'&&!e.h&&Math.hypot(e.pts[0][0]-H.x,e.pts[0][1]-H.z)<900),q=E[(n*131)%E.length],p=q.pts[q.pts.length>>1];x=p[0];z=p[1]}const q=m.near(x,z,['street','arterial']);m.put(q.x+q.dz*(q.e.w/2+1),q.z-q.dx*(q.e.w/2+1),0);for(let i=0;i<60;i++){m.G.hour=h;m.tick(.033)}for(let j=0;j<6&&!e;j++)e=C.start(k)}window.EV0=e;return e?[n,e.x|0,e.z|0]:[n,null]}""",[k,h])
        print(k,r)
        if r[1] is None:continue
        out=[]
        for j in range(9 if k!='wash' else 5):
            s=pg.evaluate("""([k,j])=>{const m=__ML,e=EV0,P=m.P;let a=null;for(let i=0;i<(k==='karak'||k==='lost'?150:200);i++){m.G.hour=Math.max(9,m.G.hour-.0);m.tick(.033);const x=m.city.act(P);if(x&&(k!=='ball'||i>20)){a=x.l;x.fn()}if(e.st===1&&k==='wallet'&&a){}}const o=m.city.evs.includes(e);
              if(k==='lost'&&e.st===1&&!e.told)m.put(e.x+2,e.z+1.6,0);if(k==='wash'||k==='karak'||k==='ball'||k==='lost'&&e.st===1){const s=k==='ball'?{x:e.x,z:e.z,h:0}:m.G.cars.reduce((b,c)=>Math.hypot(c.s.x-e.x,c.s.z-e.z)<Math.hypot(b.s.x-e.x,b.s.z-e.z)?c:b).s;const c=m.camera,R=k==='ball'?9:6.5;let bx=0,bz=0,ok=0;for(let q=0;q<12&&!ok;q++){const an=(s.h||0)+.7+q*.52;bx=s.x+Math.sin(an)*R;bz=s.z+Math.cos(an)*R;ok=!m.col.resolve({x:bx,z:bz},.4)}c.position.set(bx,2.4,bz);c.lookAt(s.x,.9,s.z);c.fov=50;c.updateProjectionMatrix();c.updateMatrixWorld()}
              if(k==='ball'&&j===1)m.put(e.x+4,e.z+4,0);if(k==='wallet'&&e.st===0)m.put(e.x+.8,e.z,0);m.fleetDraw();m.render();return{st:e.st,t:+e.t.toFixed(0),on:o,a,l:m.city.act(P)?.l,note:document.querySelector('#notes').innerText.slice(-60)}}""",[k,j]);out.append(s)
            f=f's9_{k}{j}';pg.screenshot(path=f+'.jpg',type='jpeg',quality=85);N.append(f)
            if k=='wallet' and s['st']==1:pg.evaluate("()=>{const e=EV0;__ML.put(e.x+1.4,e.z+.6,0)}")
            if k=='lost' and s['st']==1:pg.evaluate("()=>{const e=EV0;__ML.put(e.x+1.6,e.z+1.2,0)}")
        print(json.dumps(out,ensure_ascii=False))
        pg.evaluate("()=>{const c=__ML.city;for(const e of c.evs)e.end?.();c.evs.length=0}")
    print(er[:4]);sheet(N,'sc9',900,520,5)
