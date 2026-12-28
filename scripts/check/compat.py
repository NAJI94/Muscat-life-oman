import sys,json
from run import *
from PIL import Image
import numpy as np
# the game on browsers and chips that lack something: compat.py [profile,...]
HD="const P=HTMLCanvasElement.prototype,g0=P.getContext;const wrap=f=>{P.getContext=function(t,o){const g=g0.call(this,t,o);if(g&&/webgl/.test(t)&&!g.__w){g.__w=1;f(g)}return g}};"
FMT="const no=/color_buffer|float_blend|texture_float_linear|half_float_linear/i;"
PROF={
 'plain':"",
 'nofloat':HD+FMT+"wrap(g=>{const e=g.getExtension.bind(g);g.getExtension=n=>no.test(n)?null:e(n);const s=g.getSupportedExtensions.bind(g);g.getSupportedExtensions=()=>s().filter(n=>!no.test(n));const F=new Set([g.RGBA16F,g.RGBA32F,g.R11F_G11F_B10F,g.RG16F,g.R16F]);const T=new WeakMap;let cur=null;const bt=g.bindTexture.bind(g);g.bindTexture=(t,x)=>{cur=x;bt(t,x)};const ti=g.texImage2D.bind(g);g.texImage2D=(...a)=>{if(cur&&F.has(a[2]))T.set(cur,1);ti(...a)};const ts=g.texStorage2D.bind(g);g.texStorage2D=(...a)=>{if(cur&&F.has(a[2]))T.set(cur,1);ts(...a)};let bad=new WeakSet,fb=null;const bf=g.bindFramebuffer.bind(g);g.bindFramebuffer=(t,f)=>{fb=f;bf(t,f)};const ft=g.framebufferTexture2D.bind(g);g.framebufferTexture2D=(a,b,c,x,l)=>{if(x&&T.has(x)&&fb)bad.add(fb);ft(a,b,c,x,l)};const rs=g.renderbufferStorageMultisample.bind(g);const cs=g.checkFramebufferStatus.bind(g);g.checkFramebufferStatus=t=>fb&&bad.has(fb)?g.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:cs(t);window.__badDraw=0;for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const d=g[k].bind(g);g[k]=(...a)=>{if(fb&&bad.has(fb)){window.__badDraw++;return}d(...a)}}});",
 'halfonly':HD+"wrap(g=>{const e=g.getExtension.bind(g);g.getExtension=n=>/color_buffer_float|float_linear$/i.test(n)&&!/half/i.test(n)?null:e(n)});",
 'oldjs':"delete Array.prototype.at;delete String.prototype.at;delete Object.hasOwn;delete Array.prototype.findLast;delete Array.prototype.findLastIndex;delete window.structuredClone;delete String.prototype.replaceAll;for(const T of[Uint8Array,Uint16Array,Float32Array,Int16Array,Int8Array,Uint32Array])delete Object.getPrototypeOf(T.prototype).at;delete window.OffscreenCanvas;delete crypto.randomUUID;const c0=window.createImageBitmap;window.createImageBitmap=(b,...a)=>a.length&&typeof a[a.length-1]==='object'?Promise.reject(new TypeError('options')):c0.call(window,b,...a);",
 'nobitmap':"delete window.createImageBitmap;",
 'nostore':"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}});Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('denied','SecurityError')}});",
 'noaudio':"delete window.AudioContext;delete window.webkitAudioContext;",
 'smalltex':HD+"wrap(g=>{const p=g.getParameter.bind(g);g.getParameter=k=>k===g.MAX_TEXTURE_SIZE||k===g.MAX_CUBE_MAP_TEXTURE_SIZE||k===g.MAX_RENDERBUFFER_SIZE?4096:k===g.MAX_SAMPLES?0:p(k)});",
 'noworker':"window.Worker=function(){throw new Error('no worker')};",
 'nogl2':HD.replace('const g=g0.call(this,t,o)','if(t==="webgl2")return null;const g=g0.call(this,t,o)')+"wrap(()=>{});delete window.WebGL2RenderingContext;",
}
L=sys.argv[1].split(',') if len(sys.argv)>1 else list(PROF);touch=True
import run
for k in L:
    print('=====',k,flush=True)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(args=ARGS);cx=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=cx.new_page();pg.set_default_timeout(120000);er=[]
            pg.on('pageerror',lambda e:er.append('PE '+(e.stack or str(e))[:330]));pg.on('console',lambda m:er.append(m.type+' '+m.text[:260]) if m.type in('error','warning') and 'GL Driver' not in m.text and 'Failed to load' not in m.text else None)
            def ix(r):
                h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);r.fulfill(body=h,content_type='text/html')
            pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort());pg.add_init_script('window.__MANUAL=1;'+PROF[k]);pg.goto(f'http://127.0.0.1:{run.P}/index.html')
            try:pg.wait_for_function('window.__ML',timeout=40000)
            except Exception:
                pg.screenshot(path=f'co_{k}.jpg',type='jpeg');print('  did not start:',pg.evaluate("document.querySelector('#lead')?.textContent+' | '+document.querySelector('#play')?.textContent"));print('  ',er[:4]);b.close();continue
            r={}
            for q in['low','high'] if k in('nofloat','halfonly','smalltex','plain') else['mid']:
                pg.evaluate("q=>{const m=__ML;m.begin(true);m.setQ(q);const n=m.near(m.HOME.x,m.HOME.z,['street']);m.put(n.x,n.z,0);m.G.hour=16;for(let i=0;i<25;i++)m.tick(.033);m.render()}",q);pg.wait_for_timeout(1500);pg.evaluate("()=>{const m=__ML;for(let i=0;i<10;i++)m.tick(.033);m.render()}");pg.screenshot(path=f'co_{k}_{q}.jpg',type='jpeg',quality=80);a=np.asarray(Image.open(f'co_{k}_{q}.jpg').convert('L'));r[q]=[round(float(a.mean())),round(float(a.std()))]
            for n,js in[('car',"m.enter(m.my());m.K.KeyW=1"),('shop',"m.K.KeyW=0;m.S().money=9e3;m.enterShop()"),('salon',"m.shop().leave();m.leaveCar();m.enterSalon()"),('home',"m.salonX.leave();m.salonX.leave();m.G.mode='play';m.goIn()")]:
                try:pg.evaluate("()=>{const m=__ML;"+js+";for(let i=0;i<20;i++)m.tick(.033);m.render()}");pg.wait_for_timeout(1500);pg.evaluate("()=>{const m=__ML;for(let i=0;i<6;i++)m.tick(.033);m.render()}");pg.screenshot(path=f'co_{k}_{n}.jpg',type='jpeg',quality=80);a=np.asarray(Image.open(f'co_{k}_{n}.jpg').convert('L'));r[n]=[pg.evaluate("__ML.G.mode"),round(float(a.mean())),round(float(a.std()))]
                except Exception as e:r[n]='ERR '+str(e)[:200]
            print('  ',json.dumps(r),'badDraw',pg.evaluate("window.__badDraw"));
            for l in list(dict.fromkeys(er))[:6]:print('  ',l)
            b.close()
    except Exception as e:print('  FAIL',str(e)[:300])
