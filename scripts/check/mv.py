from bg import *
import io,base64,sys
from PIL import Image,ImageDraw
SC={'jump':"P.v=0;K.Space=1;",'run':"K.KeyW=1;K.ShiftLeft=1;",'turn':"K.KeyW=1;",'wall':""}
with game(420,420) as pg:
    E=[];pg.on('pageerror',lambda e:E.append(str(e)[:300]))
    pg.evaluate("__ML.begin(true);"+H);pg.wait_for_timeout(1500);pg.evaluate("async()=>{const m=__ML;for(let i=0;i<20;i++)m.tick(.033);await m.P.ready}");pg.wait_for_timeout(2500)
    out=[]
    for s in (sys.argv[1].split(',') if len(sys.argv)>1 else SC):
        r=pg.evaluate("""async s=>{const m=__ML,G=m.G,P=m.P,K=m.K,pics=[];G.mode='play';G.hour=9.5;if(P.car)m.leaveCar();const d=m.door('home');m.put(m.G.S0?.[0]??d.x,d.z,0);G.S0=[P.x];const q=m.M.edges.find(e=>e.len>90&&Math.hypot(e.a.x-d.x,e.a.z-d.z)<260);const W=m.W;let info='';
          const e=q,u=.4,ax=e.a.x+(e.b.x-e.a.x)*u,az=e.a.z+(e.b.z-e.a.z)*u;P.x=ax;P.z=az;P.y=.04;P.h=Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z);G.cam.yaw=P.h;for(const k in K)K[k]=0;P.v=0;for(let i=0;i<40;i++)m.tick(1/60);
          if(s==='wall'){m.W.ensure(P.x,P.z,120);let best=null;for(const L of m.col.g.values())for(const o of L){if(o.off||o.low||!(o.top>1.5&&o.top<2.7)||o.r)continue;const l=Math.hypot(o.c-o.a,o.d-o.b),D=Math.hypot(o.a-P.x,o.b-P.z);if(l>7&&(!best||D<best.D))best={o,D,l}}if(!best)return['no wall',[]];const o=best.o,tx=(o.c-o.a)/best.l,tz=(o.d-o.b)/best.l;P.x=(o.a+o.c)/2+tz*.8;P.z=(o.b+o.d)/2-tx*.8;P.h=Math.atan2(-tz,tx);G.cam.yaw=P.h;P.st=9;m.tick(1/60);P.st=9;info=String(m.pk.tryUp())+o.top.toFixed(2)}
          const N=s==='turn'?90:s==='wall'?300:s==='run'?150:70,ev=s==='wall'?15:s==='run'?7:5;
          for(let i=0;i<N;i++){
            if(s==='jump')K.Space=i>5&&i<9?1:0;if(s==='run'){K.KeyW=1;K.ShiftLeft=1;K.Space=i>78&&i<82?1:0}if(s==='turn'){K.KeyW=i<30||i>=60?1:0;K.KeyS=i>=30&&i<60?1:0;if(i>=60){K.KeyW=0;K.KeyA=1}}if(s==='wall'&&i>120){G.cam.yaw=P.hW??=Math.atan2(1,0);K.KeyW=1}
            m.tick(1/60);if(s==='run'&&i<74)continue;if(i%ev===0&&pics.length<20){const C=m.camera,a=(s==='turn'?G.cam.yaw:P.h),f=s==='wall'?4.2:3.4;C.position.set(P.x+Math.cos(a)*f,P.y+1.2,P.z-Math.sin(a)*f);C.lookAt(P.x,P.y+.85,P.z);C.fov=42;C.aspect=1;C.updateProjectionMatrix();C.updateMatrixWorld();document.querySelector('#hud').style.display='none';m.render();pics.push([m.renderer.domElement.toDataURL('image/jpeg',.9),(P.act||'')+' y'+P.y.toFixed(2)+' v'+P.v.toFixed(1)+' h'+P.h.toFixed(1)])}}
          for(const k in K)K[k]=0;P.hW=undefined;m.pk.clear();return[info,pics]}""",s)
        print(s,r[0],len(r[1]));out.append((s,r[1]))
    print('ERR',E[:3])
W=Image.new('RGB',(10*190,sum(((len(p)+9)//10)*190 for _,p in out) or 10));y=0
for s,p in out:
    for i,(u,t) in enumerate(p):
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((190,190));ImageDraw.Draw(im).text((3,3),s+' '+t,fill='yellow');W.paste(im,(i%10*190,y+i//10*190))
    y+=((len(p)+9)//10)*190
W.save('./mv.png')
