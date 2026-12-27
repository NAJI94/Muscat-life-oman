from run import *
from v import sheet
import time
H="document.querySelector('#hud').style.display='none';document.querySelector('#notes').style.display='none';"
CAM="const cam=(x,y,z,tx,ty,tz,hr,wet=0)=>{m.G.hour=hr;m.W.wet=wet;if(m.P.car)m.leaveCar();m.put(tx,tz,0);m.W.ensure(tx,tz,520);for(let i=0;i<4;i++)m.tick(.033);m.P.root.visible=false;m.camera.position.set(x,y,z);m.camera.lookAt(tx,ty,tz);m.camera.fov=55;m.camera.updateProjectionMatrix();m.camera.updateMatrixWorld();m.W.update(.03,m.G.time,m.P,m.camera.position);m.W.ensure(tx,tz,520);m.renderer.shadowMap.needsUpdate=true;m.render()};"
def sh(pg,n,js):
    t=time.time();pg.evaluate(f'(()=>{{const m=__ML;{CAM}{js}}})()');pg.screenshot(path=f'{n}.jpg',type='jpeg',quality=85);print(n,round(time.time()-t,1),pg.evaluate("[__ML.post.info.calls,__ML.post.info.tris,__ML.W.stat.cells]"))
if __name__=='__main__':
  t=time.time()
  with game(1280,720) as pg:
    print('boot',round(time.time()-t,1));pg.evaluate("__ML.begin(true);"+H)
    sh(pg,'g0',"cam(4650,14,2700,4773,24,2594,16.6)")
    sh(pg,'g1',"cam(4380,45,2300,4499,0,2157,9)")
    sh(pg,'g2',"const x=3210,z=-4184;cam(x-40,7,z+26,x+60,1,z-30,17.2)")
    sh(pg,'g3',"const e=m.M.edges.filter(e=>e.bridge&&e.h&&e.kind!=='link').sort((a,b)=>b.len-a.len)[0],p=e.pts[e.pts.length>>1],q=e.pts[0],l=Math.hypot(p[0]-q[0],p[1]-q[1])||1,nx=-(p[1]-q[1])/l,nz=(p[0]-q[0])/l;cam(p[0]+nx*75+(q[0]-p[0])/l*60,13,p[1]+nz*75+(q[1]-p[1])/l*60,p[0],4,p[1],10)")
    sh(pg,'g4',"cam(4368-60,30,1077+260,4415,14,1236,16.8)")
    sh(pg,'g5',"cam(4773+120,40,2594+140,4773,22,2594,19.7,1)")
    sheet(['g0','g1','g2','g3','g4','g5'],'gs',960,540)
