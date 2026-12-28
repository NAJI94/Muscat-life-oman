from bg import *
with game(640,360,mobile=True) as pg:
    er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    pg.evaluate("()=>{const m=__ML;m.begin(true);m.setQ('low');m.S().money=9000}")
    for r in range(10):
        o=pg.evaluate("""r=>{const m=__ML,P=m.P,G=m.G;let s=r*911+7;const R=()=>(s=s*16807%2147483647)/2147483647;const M=m.M,e=M.edges[R()*M.edges.length|0];if(P.car)m.leaveCar();if(G.mode==='play'){m.W.ensure(e.a.x,e.a.z,200);m.put(e.a.x+5,e.a.z+5,0)}G.hour=[6.5,17,21,9][r%4];let nan=0,maxK=0,slow=0,t0=performance.now(),worst=0;for(let i=0;i<2400;i++){if(i%90===0){for(const k of['KeyW','KeyA','KeyD','ShiftLeft','Space'])m.K[k]=R()<(k==='KeyW'?.8:.25)?1:0}if(i%400===0&&!P.car&&R()<.5){try{const c=m.my();c.s.x=P.x+4;c.s.z=P.z;m.enter(c)}catch{}}const a=performance.now();m.tick(.05);const d=performance.now()-a;if(d>40)slow++;worst=Math.max(worst,d);maxK=Math.max(maxK,m.kids.list.length);if(!Number.isFinite(P.x+P.y+P.z))nan++}for(const k in m.K)m.K[k]=0;let n=0;m.scene?.traverse?.(()=>n++);return{r,mode:G.mode,ms:Math.round((performance.now()-t0)/2400*100)/100,worst:Math.round(worst),slow,nan,cars:G.cars.length,peds:G.peds.length,kids:maxK,crew:(G.crew||[]).length,n,day:m.S().body.day,hair:+m.S().body.hair.toFixed(1),y:+P.y.toFixed(1)}}""",r);print(o,flush=True)
    print('ERR',er[:4])
