from bg import *
import json,sys
# is the player seen at every place and from every side?
with game(320,180) as pg:
    pg.evaluate("()=>{__ML.begin(true);__ML.setQ('low');document.body.style.background='#000'}");pg.wait_for_timeout(2500)
    seed=int(sys.argv[1]) if len(sys.argv)>1 else 1
    ids=['home','market','mall','mosque','cafe','garage','clinic','showroom','farm','college','police','bank','gym','barber','hotel','salon','tailor']
    r=pg.evaluate("""([ids,seed])=>{const m=__ML,c=document.createElement('canvas');c.width=160;c.height=90;const g=c.getContext('2d',{willReadFrequently:true}),D=m.renderer.domElement;const grab=()=>{m.render();g.drawImage(D,0,0,160,90);return g.getImageData(0,0,160,90).data};const bad=[];let n=0;const S=[];for(const d of ids){try{const q=m.door(d);if(q)S.push([d,q.x,q.z])}catch{}}let s=seed*7919;const R=()=>(s=s*16807%2147483647)/2147483647;const B=m.M.buildings.filter(b=>b.ty<4&&b.fenced);for(let i=0;i<30;i++){const b=B[R()*B.length|0],a=R()*6.28;S.push(['b'+i,b.x+Math.sin(a)*(b.w/2+3),b.z+Math.cos(a)*(b.d/2+3)])}
      for(const[d,x,z]of S){m.put(x,z,0);m.W.ensure(x,z,90);m.G.hour=12;for(let i=0;i<6;i++)m.tick(.033);const px=m.P.x,pz=m.P.z;for(let k=0;k<8;k++){m.G.cam.yaw=k*.785;m.G.cam.pitch=.17;m.G.cam.hold=9;for(let i=0;i<24;i++){m.P.x=px;m.P.z=pz;m.tick(.033)}m.P.root.visible=true;const A=grab().slice();m.P.root.visible=false;const Z=grab();m.P.root.visible=true;let q=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-Z[i])+Math.abs(A[i+1]-Z[i+1])+Math.abs(A[i+2]-Z[i+2])>24)q++;n++;if(q<70)bad.push([d,k,q,+m.G.cam.dist.toFixed(1),Math.round(x),Math.round(z)])}}return[n,S.length,bad]}""",[ids,seed])
    print(r[0],r[1],len(r[2]));[print(b) for b in r[2][:60]]
