from run import *
from PIL import Image
def sheet(names,out,w,h,cols=2):
    o=Image.new('RGB',(w*cols,h*((len(names)+cols-1)//cols)))
    for i,n in enumerate(names):o.paste(Image.open(n+'.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h))
    o.save(out+'.jpg',quality=85)
AP="const go=(id,dx,dz,h,hr)=>{const d=m.door(id);m.G.hour=hr;const c=m.my();Object.assign(c.s,{x:d.x+dx,z:d.z+dz,h,vx:0,vz:0,fwd:0});if(!m.P.car)m.enter(c);m.G.cam.yaw=h;m.snapCam();m.dlg()&&m.nextLine()};"
if __name__=="__main__":
  with game(1280,720) as pg:
      pg.evaluate("__ML.begin(true);document.querySelector('#notes').style.display='none'")
      shot(pg,'v1',AP+"go('mosque',30,60,2.75,16.4);m.K.KeyW=1",45)
      shot(pg,'v2',AP+"m.K.KeyW=0;go('cafe',-40,-45,1.5,17.7);m.K.KeyW=1",45)
      shot(pg,'v3',AP+"m.K.KeyW=0;go('fort',3,-24,0,9);",10)
      shot(pg,'v4',AP+"go('rig',30,0,-1.57,19.6)",20)
      shot(pg,'v5',AP+"go('grill',0,0,0,12);m.leaveCar();const b=m.M.biz.find(b=>b.id=='grill');m.put(b.x+Math.sin(b.rot)*7,b.z+Math.cos(b.rot)*7,b.rot+Math.PI)",60)
      shot(pg,'v6',"m.put(m.door('mall').x,m.door('mall').z+8,Math.PI)",40)
      sheet(['v1','v2','v3','v4','v5','v6'],'s1',960,540)
  