from bg import *
import sys,json
# what an iPhone has to hold: every byte handed to the graphics card, counted at the call, plus the page's own memory
HOOK="""(()=>{const P=WebGL2RenderingContext.prototype,T=new Map,B=new Map,R=new Map,cur={};globalThis.GPU={T,B,R};const bpp=f=>({0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x8229:1,0x822B:2,0x822D:2,0x822F:4,0x8CAC:4,0x88F0:4,0x81A6:4,0x81A5:2,0x8C3A:4,0x8D62:2,0x83F1:.5,0x83F3:1,0x9278:1,0x93B0:1,0x8E8C:1}[f]||4);
const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f.call(this,a,r)}catch(e){}return r}};let unit=0;const bt={};
w('activeTexture',a=>{unit=a[0]});w('bindTexture',a=>{bt[unit+'_'+a[0]]=a[1]});const ct=t=>bt[unit+'_'+(t>=0x8515&&t<=0x851A?0x8513:t)];
w('texStorage2D',a=>{const t=ct(a[0]);let b=0,W=a[3],H=a[4];for(let i=0;i<a[1];i++){b+=Math.max(1,W>>i)*Math.max(1,H>>i)*bpp(a[2])}T.set(t,[b*(a[0]===0x8513?6:1),W,H])});w('texStorage3D',a=>{T.set(ct(a[0]),[a[3]*a[4]*a[5]*bpp(a[2])*1.33,a[3],a[4]])});
w('texImage2D',a=>{const t=ct(a[0]);let W,H;if(a.length>=9||a.length===8){W=a[3];H=a[4]}else{const s=a[5];W=s.width||s.videoWidth;H=s.height}const o=T.get(t);if(a[1]===0)T.set(t,[(a[0]>=0x8515&&a[0]<=0x851A?(o?.[0]||0):0)+W*H*bpp(a[2]),W,H]);else if(o)o[0]+=W*H*bpp(a[2])});w('generateMipmap',a=>{const o=T.get(ct(a[0]));if(o&&!o[3]&&!0){o[3]=1}});w('deleteTexture',a=>T.delete(a[0]));
const bb={};w('bindBuffer',a=>{bb[a[0]]=a[1]});w('bufferData',a=>{B.set(bb[a[0]],typeof a[1]==='number'?a[1]:a[1]?.byteLength||0)});w('deleteBuffer',a=>B.delete(a[0]));w('bindVertexArray',a=>{});
let rb;w('bindRenderbuffer',a=>{rb=a[1]});w('renderbufferStorageMultisample',a=>R.set(rb,[a[1]*a[3]*a[4]*bpp(a[2]),a[3],a[4],a[1]]));w('renderbufferStorage',a=>R.set(rb,[a[2]*a[3]*bpp(a[1]),a[2],a[3],1]));w('deleteRenderbuffer',a=>R.delete(a[0]));})()"""
Q=sys.argv[1]
with game(393,852,mobile=True) as pg:
    pg.context.add_init_script(HOOK);pg.reload();pg.wait_for_function("window.__ML",timeout=120000)
    cd=pg.context.new_cdp_session(pg);cd.send('HeapProfiler.enable')
    def rep(n):
        cd.send('HeapProfiler.collectGarbage');h=cd.send('Runtime.getHeapUsage')
        r=pg.evaluate("()=>{const s=(M,f)=>{let a=0;for(const v of M.values())a+=f(v);return Math.round(a/1048576)};return[s(GPU.T,v=>v[0]),s(GPU.B,v=>v),s(GPU.R,v=>v[0]),GPU.T.size,GPU.B.size,__ML.renderer.info.programs.length]}")
        print(f"{n:9} JS {h['usedSize']/1048576:.0f} arrays {h.get('backingStorageSize',0)/1048576:.0f} | tex {r[0]} buf {r[1]} rb {r[2]} | n {r[3:]}  sum {h['usedSize']/1048576+h.get('backingStorageSize',0)/1048576+sum(r[:3]):.0f}",flush=True)
    pg.evaluate("q=>{__ML.begin(true);__ML.setQ(q)}",Q);pg.wait_for_timeout(5000);rep('start')
    pg.evaluate("()=>{const o=CanvasRenderingContext2D;const C=document.createElement.bind(document);globalThis.CV=[]}")
    J="""async([x,z])=>{const m=__ML,G=m.G;const c=m.my();const p=m.near(x,z,['arterial','street']);const h=Math.atan2(p.dx,p.dz);if(c&&m.P.car!==c)m.enter(c);m.put(p.x,p.z,h);if(c)Object.assign(c.s,{x:p.x-p.dz*2.5,z:p.z+p.dx*2.5,h});m.K.KeyW=1;for(let i=0;i<90;i++){m.tick(.033);if(i%12===0){m.render();await new Promise(r=>setTimeout(r,8))}}m.K.KeyW=0}"""
    for rd in range(4):
        for x,z in [(3000,300),(-600,-1500),(4400,2200),(6000,-1900),(900,1000)]:
            pg.evaluate(J,[x,z]);pg.wait_for_timeout(1200);pg.evaluate("__ML.render()")
        rep('round%d'%rd)
        pg.evaluate("()=>{__ML.leaveCar();__ML.goIn()}");pg.wait_for_timeout(2500);pg.evaluate("()=>{for(let i=0;i<20;i++)__ML.tick(.033);__ML.render()}")
        if rd==0:pg.screenshot(path='lph.jpg',type='jpeg',quality=85)
        rep('home%d'%rd);pg.evaluate("()=>{__ML.goOut();for(let i=0;i<9;i++)__ML.tick(.033)}")
