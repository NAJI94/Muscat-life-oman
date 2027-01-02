import sys,time
from run import *
# the card falls over in the street, in front of the shop: does the game come back by itself
mode=sys.argv[1]
with game(390,844,True,False) as pg:
    if mode=='born':
        # a page whose card is lost from the start, as a phone short of memory gives after a reload
        pg.add_init_script("""if(!sessionStorage.getItem('t')){sessionStorage.setItem('t',1);const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const c=g.call(this,k,o);if(this.id==='view'&&c&&!c.__x){c.__x=1;this.addEventListener('webglcontextlost',e=>e.stopImmediatePropagation(),true);c.getExtension('WEBGL_lose_context').loseContext()}return c}}""")
    nav=[0];pg.on('framenavigated',lambda f:nav.__setitem__(0,nav[0]+1))
    pg.evaluate("__ML.begin(true)");pg.wait_for_timeout(4000)
    pg.evaluate("const d=__ML.door('furn');__ML.put(d.x,d.z,0)") if pg.evaluate("!!__ML.door") else print('no door')
    pg.wait_for_timeout(3000)
    if mode=='born':pg.evaluate("sessionStorage.setItem('muscat-life-resume','1')");pg.reload()
    if mode=='event':pg.evaluate("__ML.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()")
    if mode=='quiet':pg.evaluate("document.querySelector('#view').addEventListener('webglcontextlost',e=>{e.stopImmediatePropagation();e.stopPropagation()},true);__ML.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()")
    for i in range(7):
        pg.wait_for_timeout(5000)
        try:print(i*5+5,nav[0],pg.evaluate("window.__ML?[__ML.G.mode,__ML.G.paused,__ML.renderer.getContext().isContextLost(),document.querySelector('#lead')?.textContent?.slice(0,40),document.querySelector('#hud').hidden,document.querySelector('#toast')?.textContent]:null"),flush=True)
        except Exception as e:print(i,str(e)[:90])
    pg.screenshot(path=f'lose_{mode}.png')
    print(pg.evaluate("localStorage.getItem('muscat-life-oops')") if 1 else '')
