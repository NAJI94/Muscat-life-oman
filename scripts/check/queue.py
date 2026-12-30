from bg import *
import sys
# he stands in the street before a car and stays there, looking about
J="""([sp])=>{const m=__ML,G=m.G;const T=[[3000,300],[4380,1500],[420,-160],[300,500]][sp%4];const q=m.near(T[0],T[1],['street','arterial']);m.put(q.x-q.dz*(q.e.w/2+2),q.z+q.dx*(q.e.w/2+2),0);for(let i=0;i<500;i++){G.hour=13;m.tick(.033)}
 const into=(a,b)=>{let mn=9;for(const[p,q]of[[a,b],[b,a]])for(const w of[0,1]){const h=p.s.h+w*Math.PI/2,X=Math.sin(h),Z=Math.cos(h),D=Math.abs((q.s.x-p.s.x)*X+(q.s.z-p.s.z)*Z),r=o=>Math.abs(Math.sin(o.s.h)*X+Math.cos(o.s.h)*Z)*o.t.L*.485+Math.abs(Math.cos(o.s.h)*X-Math.sin(o.s.h)*Z)*o.t.W*.46;mn=Math.min(mn,r(p)+r(q)-D)}return mn};
 const c=G.cars.filter(c=>c.mode==='route'&&c.v>3&&!c.yd).sort((a,b)=>Math.hypot(a.s.x-m.P.x,a.s.z-m.P.z)-Math.hypot(b.s.x-m.P.x,b.s.z-m.P.z))[0];if(!c)return 0;m.put(c.s.x+Math.sin(c.s.h)*13,c.s.z+Math.cos(c.s.h)*13,0);let ov=0,mx=0,n=0,wait=0;const S=new Set;
 for(let i=0;i<4200;i++){G.hour=13;G.wanted=0;m.P.hp=100;G.cam.yaw+=.004;m.tick(.033);if(i%6)continue;const L=G.cars.filter(c=>!c.yd&&!(c.y>.4)&&c.mode!=='carried'&&Math.hypot(c.s.x-m.P.x,c.s.z-m.P.z)<60);n=Math.max(n,L.filter(c=>c.v<.2&&c.mode==='route').length);for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){if(L[a].mode==='parked'&&L[b].mode==='parked')continue;const d=into(L[a],L[b]);if(d>.2&&Math.hypot(L[a].s.x-m.P.x,L[a].s.z-m.P.z)<46){ov+=.2;mx=Math.max(mx,d);S.add([L[a].t.id,L[b].t.id].join('+'))}}}
 return{ov:+ov.toFixed(1),mx:+mx.toFixed(2),queue:n,S:[...S],still:c.v}}"""
with game(480,270) as pg:
    pg.on('pageerror',lambda e:print('PE',str(e)[:200]));pg.evaluate("__ML.begin(true)")
    for sd in range(int(sys.argv[1]),int(sys.argv[2])):
        pg.evaluate("s=>{let a=s*7919+1;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}",sd+1)
        print(sd,pg.evaluate(J,[sd]),flush=True)
