from bg import *
import json
# home by itself, then into the yard: walls, poles and the button for parking inside
with game(844,390,mobile=True) as pg:
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.evaluate("__ML.begin(true)");pg.wait_for_timeout(1200)
    for i in range(6):
        r=pg.evaluate("""i=>{const m=__ML,M=m.M,b=m.homeB(),h=m.HOME;let sd=i*7919+13;const R=()=>(sd=sd*16807%2147483647)/2147483647;const E=M.edges.filter(e=>e.kind==='street'&&!e.h&&(d=>d>150&&d<500)(Math.hypot(e.pts[0][0]-h.x,e.pts[0][1]-h.z)));const e=E[R()*E.length|0],p=e.pts[e.pts.length>>1];if(m.P.car)m.leaveCar();m.put(p[0],p[1],0);for(let k=0;k<5;k++)m.tick(1/30);m.S().cur.type=['camry','lc300','gtr'][i%3];const k0=m.kerb(p[0],p[1]),c=m.giveCar0(k0.x,k0.z,k0.h);m.enter(c);m.G.way={x:h.x,z:h.z};for(let k=0;k<3;k++)m.tick(1/30);if(!m.autoGo({view:0}))return{fail:1};let t=0,wall={};const hit=()=>{const s=c.s,L=c.t.L/2,W=c.t.W/2,sn=Math.sin(s.h),cs=Math.cos(s.h);for(const[u,v]of[[L,W],[L,-W],[-L,W],[-L,-W],[0,W],[0,-W],[L*.5,W],[L*.5,-W],[-L*.5,W],[-L*.5,-W],[L,0],[-L,0]])if(m.col.resolve({x:s.x+sn*u*.97-cs*v*.97,z:s.z+cs*u*.97+sn*v*.97},.03)){const w=(s.x|0)+','+(s.z|0);wall[w]=(wall[w]||0)+1}};while(m.AP()&&t<300){m.tick(1/30);t+=1/30;hit()}
          for(let k=0;k<30;k++)m.tick(1/30);const A=[m.G.act?.l,m.G.act2?.l,(m.G.more||[]).map(q=>q.l)],btn=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/البيت/.test(b.textContent)).map(b=>b.id+':'+b.textContent.trim().slice(0,30));const a=[m.G.act,m.G.act2,...(m.G.more||[])].find(q=>q&&/داخل/.test(q.l));let y=0,wd=wall;wall={};if(a){a.fn();while(c.yd&&y<90){m.tick(1/30);y+=1/30;hit()}}return{t:Math.round(t),d:+Math.hypot(c.s.x-h.x,c.s.z-h.z).toFixed(1),wd,A,btn,y:Math.round(y),wy:wall,inY:m.inYard?.(c,m.homeB()),notes:document.querySelector('#notes').innerText.slice(-80)}}""",i)
        print(json.dumps(r,ensure_ascii=False),flush=True)
        if i==0:pg.screenshot(path='ah.jpg',type='jpeg')
    print(er)
