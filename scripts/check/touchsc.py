import sys
from run import *
# a real finger (touch events of the browser itself) on the lists of the phone: the row of kinds sideways, the list up and down, also starting on a button
def swipe(cd,x,y,dx,dy,n=12):
    cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,n+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/n,'y':y+dy*i/n}]})
    cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
for W,H in((390,844),(375,667),(844,390),(820,1180)):
  with game(W,H,True,True) as pg:
    cd=pg.context.new_cdp_session(pg);pg.evaluate("__ML.begin(true);for(let i=0;i<4;i++)__ML.tick(.033);__ML.phone.open('taxi')");pg.wait_for_timeout(400)
    q=lambda s:pg.evaluate(f"(()=>{{const e=document.querySelector('{s}'),r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height,e.scrollLeft,e.scrollTop,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]}})()")
    f=q('.fch');swipe(cd,f[0]+f[2]/2-60,f[1]+f[3]/2,140,0);pg.wait_for_timeout(700);a=q('.fch')
    l=q('.pb');row=pg.evaluate("(()=>{const b=document.querySelectorAll('#pfl button')[1].getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]})()");swipe(cd,row[0],row[1],0,-min(150,row[1]-20));pg.wait_for_timeout(700);b=q('.pb')
    # on the row of kinds too the list goes up
    pg.evaluate("document.querySelector('.pb').scrollTop=0")
    print(W,H,'kinds',f[4],'->',a[4],'of',a[6],'| list',l[5],'->',b[5],'of',b[7],flush=True)
    # choose a kind, leave, come back: everything again
    r=pg.evaluate("(()=>{const K=[...document.querySelectorAll('.fch button')],n0=document.querySelectorAll('#pfl .pr').length;K.find(b=>b.textContent==='محلات').click();const n1=document.querySelectorAll('#pfl .pr').length,p=document.querySelector('.fch [aria-pressed=true]').getBoundingClientRect(),f=document.querySelector('.fch').getBoundingClientRect();document.querySelector('[data-back]').click();document.querySelector('[data-app=taxi]').click();return[n0,n1,p.left>=f.left&&p.right<=f.right,document.querySelectorAll('#pfl .pr').length,document.querySelector('.fch [aria-pressed=true]').textContent]})()");print('  ',r)
    pg.evaluate("document.querySelectorAll('.fch button')[3].click()");pg.screenshot(path=f'./tx{W}.png')
