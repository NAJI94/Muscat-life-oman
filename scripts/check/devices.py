from bg import *
import sys,json
# the gate for every addition: each kind of device at each quality. Screens that open, buttons that overlap, lie outside or are too small to hit, words cut off, errors, time per step
D={'se':(375,667,1),'ip':(393,852,1),'ipl':(852,393,1),'max':(430,932,1),'pad':(820,1180,1),'padl':(1180,820,1),'tab':(1200,752,1),'lap':(1366,768,0),'pc':(1920,1080,0)}
AUD="""(tag)=>{const O=[],W=innerWidth,H=innerHeight,vis=e=>{if(!e.getClientRects().length)return 0;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity<.05||s.pointerEvents==='none')return 0;let p=e;while(p&&p!==document.body){if(+getComputedStyle(p).opacity<.05)return 0;p=p.parentElement}return 1};
 const clip=e=>{let r=e.getBoundingClientRect(),x0=r.left,y0=r.top,x1=r.right,y1=r.bottom,p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowX+s.overflowY)){const q=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowX)){x0=Math.max(x0,q.left);x1=Math.min(x1,q.right)}if(/auto|scroll|hidden|clip/.test(s.overflowY)){y0=Math.max(y0,q.top);y1=Math.min(y1,q.bottom)}}p=p.parentElement}return[x0,y0,x1,y1,r]};
 const nm=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+' «'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,18)+'»';
 const B=[...document.querySelectorAll('button,[role=button],select,input,textarea,a[href]')].filter(vis).map(e=>[e,clip(e)]).filter(([e,c])=>c[2]-c[0]>2&&c[3]-c[1]>2);
 // what lies on top at its middle must be itself
 const T=[];for(const[e,c]of B){const x=(c[0]+c[2])/2,y=(c[1]+c[3])/2,r=c[4];if(x<0||y<0||x>W||y>H){O.push(tag+' outside '+nm(e));continue}if(r.left<-2||r.right>W+2)if(c[0]<-2||c[2]>W+2)O.push(tag+' over the edge '+nm(e)+[r.left|0,r.right|0]);const t=document.elementFromPoint(x,y);if(t&&t!==e&&!e.contains(t)&&!t.contains(e)&&!t.closest('label')){const mode=t.closest('#menu,#phone,#tune,#deco,#card,#pick,dialog');let sk=t,st=0;while(sk&&sk!==document.body){if(getComputedStyle(sk).position==='sticky')st=1;sk=sk.parentElement}/* a list runs under its heading, and under the bar at the foot of the phone */if(!st&&!t.closest('.phome')&&(!mode||mode.contains(e)))O.push(tag+' covered '+nm(e)+' by '+nm(t))}else T.push([e,c]);
  if(matchMedia('(pointer:coarse)').matches&&r.height<30&&c[3]-c[1]>r.height-2&&e.tagName!=='A'&&!e.matches('.phome,.sw'))O.push(tag+' small '+nm(e)+(r.width|0)+'x'+(r.height|0));if(e.tagName==='BUTTON'&&!e.matches('.phome')&&(e.scrollWidth>e.clientWidth+3))O.push(tag+' cut '+nm(e)+e.scrollWidth+'>'+e.clientWidth)}
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const[a,p]=T[i],[b,q]=T[j];if(a.contains(b)||b.contains(a)||a.tagName==='A'&&b.tagName==='A')continue;const w=Math.min(p[2],q[2])-Math.max(p[0],q[0]),h=Math.min(p[3],q[3])-Math.max(p[1],q[1]);if(w>5&&h>5){const s=w*h/Math.min((p[2]-p[0])*(p[3]-p[1]),(q[2]-q[0])*(q[3]-q[1]));if(s>.12){const A=a.closest('#menu,#phone,#tune,#deco,#card'),C=b.closest('#menu,#phone,#tune,#deco,#card');if(A===C)O.push(tag+' overlap '+nm(a)+' + '+nm(b)+' '+(s*100|0)+'%')}}}
 return O}"""
devs=(sys.argv[1] if len(sys.argv)>1 else ','.join(D)).split(',');qs=(sys.argv[2] if len(sys.argv)>2 else 'low,mid,high,ultra').split(',')
ALL={}
for d in devs:
    w,h,t=D[d]
    with game(w,h,mobile=bool(t)) as pg:
        er=[];pg.on('pageerror',lambda e:er.append('PE '+str(e)[:200]));pg.on('console',lambda m:er.append('C '+m.text[:160]) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None)
        F=[];F+=pg.evaluate(AUD,'title');pg.evaluate("()=>{__ML.begin(true);__ML.S().money=90000}");pg.wait_for_timeout(1500);N=[]
        for i,q in enumerate(qs):
            r=pg.evaluate("""async q=>{const m=__ML,G=m.G;m.setQ(q);if(m.P.car)m.leaveCar();const p=m.near(3000,300);const T=[];for(const[h,car,wet]of[[12,0,0],[20.5,1,0],[17.5,1,1]]){G.hour=h;m.W.rain=wet;if(car){const c=m.my();Object.assign(c.s,{x:p.x-p.dz*2,z:p.z+p.dx*2,h:Math.atan2(p.dx,p.dz),fwd:8});m.enter(c);m.K.KeyW=1}else m.put(p.x-p.dz*6,p.z+p.dx*6,0);for(let i=0;i<70;i++){const a=performance.now();m.tick(.033);if(i>9)T.push(performance.now()-a);if(i%20===0){m.render();await new Promise(r=>setTimeout(r,5))}}}m.K.KeyW=0;m.W.rain=0;const gl=m.renderer.getContext();T.sort((a,b)=>a-b);const bad=m.renderer.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).length;return{q,med:+T[T.length>>1].toFixed(1),p95:+T[T.length*.95|0].toFixed(1),err:gl.getError(),bad,calls:m.post.info?.calls,tris:m.post.info?.tris}}""",q)
            n=f'mx_{d}_{q}';pg.evaluate("__ML.render()");pg.screenshot(path=n+'.jpg',type='jpeg',quality=80);N.append(n);print(d,json.dumps(r),flush=True)
        F+=pg.evaluate(AUD,'driving');pg.evaluate("()=>{const m=__ML;m.leaveCar();for(let i=0;i<20;i++)m.tick(.033)}");F+=pg.evaluate(AUD,'walking')
        S=[("menu "+a,f"__ML.openMenu('{a}')","document.querySelector('#tabs .x')?.click()") for a in('map','set','news','help','garage','work','acc')]+[("phone "+a,f"__ML.phone.open('{a}')","__ML.phone.close()") for a in('','car','home','bank','msg','call','fam','taxi','food','bag','pets','life','feed')]+[(p,f"__ML.place('{p}')","document.querySelector('#tabs .x')?.click()") for p in('cafe','market','clinic','hotel','police','college','farm','pets')]+[('workshop',"__ML.enterShop()","document.querySelector('#tuOut').click()"),('showroom',"__ML.enterSale()","document.querySelector('#tuOut').click()"),('barber',"__ML.enterSalon()","document.querySelector('#tuOut').click()"),('maker',"__ML.maker(0)","document.querySelector('#tuOut').click()"),('choices',"__ML.openPick()","__ML.openPick()"),('card',"__ML.card()||0","0")]
        for n,o,c in S:
            try:
                pg.evaluate(f"()=>{{{o};for(let i=0;i<3;i++)__ML.tick(.033)}}");pg.wait_for_timeout(260);F+=pg.evaluate(AUD,n)
                # to the end of the page too
                pg.evaluate("()=>{for(const s of['#pane','.pb','#tuPane'])for(const e of document.querySelectorAll(s))e.scrollTop=1e5}");pg.wait_for_timeout(60);F+=[x for x in pg.evaluate(AUD,n+' end') if 'covered' in x or 'outside' in x]
            except Exception as e:er.append(n+' '+str(e)[:160])
            pg.evaluate(f"()=>{{{c};for(let i=0;i<3;i++)__ML.tick(.033);const t=document.querySelector('#tuOut');if(t&&!document.querySelector('#tune').hidden)t.click()}}");pg.wait_for_timeout(60)
        F=list(dict.fromkeys(F));print(d,'errors',er[:6],'| screens',len(S)+3,'| findings',len(F))
        for x in F[:40]:print('    ',x)
        sheet(N,f'mx_{d}',w,h,4)
