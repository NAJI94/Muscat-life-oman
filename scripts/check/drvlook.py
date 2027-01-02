from bg import *
import sys
from PIL import Image
I=[]
with game(700,460,mobile=False) as pg:
    pg.evaluate("()=>{const m=__ML;m.begin(true);m.setQ('high');document.querySelector('#hud').style.opacity=0}")
    for i,t in enumerate([*sys.argv[1].split(',')]):
        print(t,pg.evaluate("""async([t])=>{const{makeCar}=await import("/src/ai.js");const m=__ML,p=m.HOME,q=m.near(p.x,p.z,['street']);m.put(q.x+14,q.z,0);window.C&&m.G.cars.splice(m.G.cars.indexOf(C),1);const c=window.C=makeCar(t,q.x-q.dz*1.7,q.z+q.dx*1.7,Math.atan2(q.dx,q.dz));c.keep=true;c.mode='script';c.driver=true;c.show=true;c.win=1;m.G.cars.push(c);for(let i=0;i<130;i++){m.G.hour=14;m.tick(.033);if(i%10==0){m.render();await new Promise(r=>setTimeout(r,120))}}return[c.t.id,c.sat,m.others.who.map(w=>[w.job,!!w.p,!!w.c,!!w.p?.hipH?.(),w.p?.mesh?.visible,w.p?.root.visible,w.p?.root.position.y.toFixed(2)].join())]}""",[t]))
        pg.evaluate("""()=>{const m=__ML,s=C.s;const t=C.t,w=m.others.who.find(w=>w.c===C);const c=m.camera,p=w?w.p.root.position:{x:s.x,y:1,z:s.z},sd=1;const X=Math.cos(s.h),Z=-Math.sin(s.h);c.position.set(p.x+X*1.9+Math.sin(s.h)*1.1,p.y+2.1,p.z+Z*1.9+Math.cos(s.h)*1.1);c.lookAt(p.x,p.y+1.5,p.z);c.fov=42;c.updateProjectionMatrix();c.updateMatrixWorld();m.render()}""");n=f'mk/dl{i}.png';pg.screenshot(path=n);I.append(n)
W=Image.new('RGB',(2100,920))
for i,n in enumerate(I):W.paste(Image.open(n).convert('RGB'),(i%3*700,i//3*460))
W.save('mk/dl.png')
