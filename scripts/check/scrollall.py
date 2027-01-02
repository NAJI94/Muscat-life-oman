# a real finger on every list of the game: what can move must move, also when the finger starts on a button
import sys
from run import *
W,H=[int(v) for v in (sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')]
def swipe(cd,x,y,dx,dy,n=10):
    cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,n+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/n,'y':y+dy*i/n}]})
    cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
FIND="""()=>{window.SC=[];const o=[];for(const e of document.querySelectorAll('body *')){const c=getComputedStyle(e),r=e.getBoundingClientRect();if(r.width<40||r.height<24||c.visibility==='hidden'||e.closest('[hidden]'))continue;const v=/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+12,h=/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+12;if(!v&&!h)continue;const x0=Math.max(4,r.left),x1=Math.min(innerWidth-4,r.right),y0=Math.max(4,r.top),y1=Math.min(innerHeight-4,r.bottom);if(x1-x0<60||y1-y0<20)continue;let x=(x0+x1)/2,y=(y0+y1)/2;const t=document.elementFromPoint(x,y);if(!t||!(e===t||e.contains(t)))continue;e.scrollTop=0;e.scrollLeft=0;SC.push(e);o.push([v?1:0,h?1:0,x,y,x1-x0,y1-y0,(e.id||e.className||e.tagName)+'',t.tagName])}return o}"""
n=0;bad=[]
with game(W,H,True,True) as pg:
    cd=pg.context.new_cdp_session(pg);ev=pg.evaluate;ev("__ML.begin(true);for(let i=0;i<4;i++)__ML.tick(.033)")
    S=[('m:'+t,f"__ML.phone.close();__ML.openMenu('{t}')") for t in ev("[...document.querySelectorAll('#tabs [data-t],#tabs [data-tab]')].map(b=>b.dataset.t||b.dataset.tab)") or ['map','work','set','car']]
    S+=[('p:'+a,f"__ML.closeMenu();__ML.phone.open('{a}')") for a in['','bank','msg','call','fam','taxi','food','bag','pets','life','feed','mates','car','home']]
    S+=[('shop:'+k,f"__ML.phone.close();__ML.closeMenu();(()=>{{const d=__ML.door('{k}');__ML.put(d.x,d.z,0);for(let i=0;i<4;i++)__ML.tick(.05);__ML.G.act?.fn()}})()") for k in['grocery','market','mall','tailor','pets','furn','decor','cafe','grill','clinic','gym','police','college','showroom','barber']]
    for name,js in S:
        try:ev(js)
        except Exception as e:print('X',name,str(e)[:120]);continue
        pg.wait_for_timeout(350);L=ev(FIND)
        for i,(v,h,x,y,w,hh,id,t) in enumerate(L):
            n+=1
            if v:
                swipe(cd,x,min(y+hh*.25,H-8),0,-hh*.45);pg.wait_for_timeout(260)
                if ev(f"SC[{i}].isConnected&&SC[{i}].scrollTop<3"):bad.append((name,id[:30],'down',t))
                ev(f"SC[{i}].scrollTop=0")
            if h:
                swipe(cd,x-w*.2,y,w*.4,0);pg.wait_for_timeout(260)
                if ev(f"SC[{i}].isConnected&&Math.abs(SC[{i}].scrollLeft)<3"):bad.append((name,id[:30],'side',t))
        ev("(()=>{const m=__ML;if(m.salonX?.on)try{m.salonX.leave()}catch{};if(m.inn().store)m.inn().closeStore();m.phone.close();m.closeMenu()})()")
print(W,H,'lists',n,'stuck',bad)
