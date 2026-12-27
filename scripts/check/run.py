import sys
from base import *
import base64,contextlib
P=serve()
def _w(pg):
    try:pg.wait_for_function('window.__ML',timeout=45000)
    except Exception:raise SystemExit('did not boot')
@contextlib.contextmanager
def game(w=1280,h=720,mobile=False,manual=True,storage=None):
    with sync_playwright() as p:
        b=p.chromium.launch(args=ARGS);cx=b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile);pg=cx.new_page();pg.set_default_timeout(150000)
        pg.on('pageerror',lambda e:print('PE',e.message,(e.stack or '')[:700],flush=True));pg.on('console',lambda m:m.type in('error','warning') and 'GL Driver' not in m.text and 'net::' not in m.text and print('CE',m.text[:500]))
        def ix(r):
            h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);h=re.sub(r'<link rel="(preconnect|stylesheet)" href="https[^>]*>','',h);r.fulfill(body=h,content_type='text/html')
        pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort())
        pg.on('requestfailed',lambda r:print('RF',r.url));pg.on('response',lambda r:r.status>399 and print(r.status,r.url))
        if manual:pg.add_init_script('window.__MANUAL=1')
        pg.goto(f'http://127.0.0.1:{P}/index.html');_w(pg);yield pg
def shot(pg,name,js='',n=2):
    pg.evaluate(f'(()=>{{const m=__ML;{js};for(let i=0;i<{n};i++)m.tick(.033);m.render()}})()');pg.screenshot(path=f'{name}.jpg',type='jpeg',quality=80)
