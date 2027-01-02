from bg import *
JS="""()=>{const c=document.createElement('canvas').getContext('2d'),o={};for(const e of document.querySelectorAll('body *')){if(e.offsetParent===null&&getComputedStyle(e).position!=='fixed')continue;const T=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data.trim()).join(' ').trim();if(!T||!/[\\u0600-\\u06ff]/.test(T))continue;const s=getComputedStyle(e);let h=e,room=null;const fs=parseFloat(s.fontSize);c.font=`${s.fontWeight} ${fs}px ${s.fontFamily}`;const m=c.measureText(T),A=m.fontBoundingBoxAscent,D=m.fontBoundingBoxDescent;const lh=s.lineHeight==='normal'?A+D:parseFloat(s.lineHeight);const bl=(lh-(A+D))/2+A,need=m.actualBoundingBoxDescent-(lh-bl);if(need<=.6)continue;
 // nearest clipper
 const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();const inkB=b.bottom-((b.height%lh)?0:0)+ (s.display==='inline'?0:0);let q=e;while(q&&q!==document.body){const z=getComputedStyle(q);if(z.overflowY!=='visible'||z.overflowX!=='visible'){if(q!==e&&/auto|scroll/.test(z.overflowY))break;const qb=q.getBoundingClientRect(),last=[...r.getClientRects()].pop();if(!last)break;const mid=(last.top+last.bottom)/2,line=mid+lh/2;if(line+need>qb.bottom+.6&&line-lh*.6<qb.bottom){o[(e.id||e.className||e.tagName)+' in '+(q.id||q.className||q.tagName)]=T.slice(0,30)+' '+need.toFixed(1)+' over '+(line+need-qb.bottom).toFixed(1)}break}q=q.parentElement}}return o}"""
seen={}
for W,H in((390,844),(844,390),(1366,768)):
    with game(W,H,mobile=W<1000) as pg:
        pg.evaluate("()=>{const m=__ML;m.who([{key:'zz1',name:'علي',f:1,skin:0,trait:'style',ses:null}]);m.begin(true);m.setQ('low');m.S().money=5000;for(let i=0;i<20;i++)m.tick(.033)}")
        for js in ["","m.openMenu('map')","m.openMenu('real')","m.openMenu('jobs')","m.openMenu('work')","m.openMenu('garage')","m.openMenu('me')","m.openMenu('set')","m.openMenu('acc')","m.closeMenu?.();m.enterSalon?.()","m.salonX.leave?.();m.phone?.open?.();document.querySelector('#btnPhone')?.click()"]:
            pg.evaluate("js=>{const m=__ML;try{(new Function('m',js))(m)}catch(e){}for(let i=0;i<8;i++)m.tick(.033)}",js);pg.wait_for_timeout(250)
            for k,v in pg.evaluate(JS).items():seen.setdefault(k,(W,v))
        for i in range(16):
            n=pg.locator('#phone .pg button, #phone .pg [data-app]')
            if i>=n.count():break
            try:n.nth(i).click(timeout=1500)
            except Exception:break
            pg.wait_for_timeout(200)
            for k,v in pg.evaluate(JS).items():seen.setdefault(k,(W,v))
            pg.evaluate("()=>{document.querySelector('#phone .pbk,#phone [data-back],#phone [aria-label*=رجوع]')?.click()}");pg.wait_for_timeout(120)
for k,v in seen.items():print(k,v)
