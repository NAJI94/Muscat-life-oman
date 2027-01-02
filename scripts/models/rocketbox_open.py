# opens FBX files in the browser with three's own loader and writes plain data the game can read
import sys,json,http.server,threading,functools,os
sys.path.insert(0,'/home/claude/t')
from playwright.sync_api import sync_playwright
from base import ARGS
RB='/home/claude/microsoft/microsoft-rocketbox/Assets';TH='/home/claude/vendor/three'
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        from urllib.parse import unquote
        p=unquote(p)
        if p.startswith('/three/'):return TH+p[6:]
        if p.startswith('/rb/'):return RB+p[3:]
        return '/home/claude/m2'+p
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();PORT=srv.server_port
open('/home/claude/m2/p.html','w').write('''<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module">import*as T from 'three';import{FBXLoader}from'/three/examples/jsm/loaders/FBXLoader.js';window.T=T;window.load=u=>new Promise((r,j)=>{const m=new T.LoadingManager;m.setURLModifier(x=>/fbx/i.test(x)?x:'data:image/gif;base64,R0lGODlhAQABAAAAACw=');new FBXLoader(m).load(u,r,null,j)});window.ok=1</script>''')
def page():
    p=sync_playwright().start();b=p.chromium.launch(args=ARGS);pg=b.new_page();pg.on('requestfailed',lambda r:print('RF',r.url));pg.on('response',lambda r:r.status>399 and print(r.status,r.url));pg.on('console',lambda m:m.type=='error' and print(m.text[:200]));pg.on('pageerror',lambda e:print('PE',e.message[:200]));pg.goto(f'http://127.0.0.1:{PORT}/p.html');pg.wait_for_function('window.ok');return p,b,pg
