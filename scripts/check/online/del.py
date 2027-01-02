import sys,time,json,subprocess,re
from run import *
import run
from fakefs import FS
A=(sys.argv[1] if len(sys.argv)>1 else '844x390').split('x');W=[int(v) for v in A];TG='on/d%dx%d'%tuple(W);mob=W[0]<950 or W[1]>W[0]
fs=FS(time.time()*1000);fs.seed();fs.who='u0'
site=f'http://127.0.0.1:{run.P}'
srv=subprocess.Popen(['node','on/srv.mjs',site],stdin=subprocess.PIPE,stdout=open('on/srv.log','w'),stderr=subprocess.STDOUT,text=True);time.sleep(1.5)
def cmd(o):srv.stdin.write(json.dumps(o)+'\n');srv.stdin.flush();time.sleep(.5)
cmd({'uid':'u0','name':'سالم','only':1})
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']);cx=b.new_context(permissions=['local-network-access'],viewport={'width':W[0],'height':W[1]},has_touch=mob,is_mobile=mob);pg=cx.new_page();pg.set_default_timeout(20000);er=[]
    pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and er.append('C '+m.text[:300]))
    def ix(r):
        h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);r.fulfill(body=h,content_type='text/html')
    pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort());pg.route(re.compile('identitytoolkit|securetoken'),fs.auth);pg.route(re.compile('firestore.googleapis'),fs.docs)
    pg.route('**/online/net.js',lambda r:r.fulfill(body=open(G+'/src/online/net.js').read().replace('https://muscat-life-online.omani-naji.workers.dev','http://127.0.0.1:8799'),content_type='text/javascript'))
    pg.add_init_script("window.__MANUAL=1;if(!localStorage['muscat-life-players']){localStorage['muscat-life-players']=JSON.stringify([{key:'k0',name:'سالم',f:0,skin:1,trait:'drive',ses:{uid:'u0',refresh:'r:u0'}},{key:'k1',name:'مريم',f:1,skin:0,trait:'talk',ses:null},{key:'k2',name:'هلال',f:0,skin:2,trait:'drive',ses:null}]);localStorage['muscat-life-me']='\"k0\"'}")
    pg.goto(site+'/index.html');pg.wait_for_function('window.__ML');pg.wait_for_timeout(2500)
    T=lambda n,d=.033:pg.evaluate("([n,d])=>{for(let i=0;i<n;i++)__ML.tick(d);__ML.render()}",[n,d])
    def sh(n):pg.wait_for_timeout(250);pg.screenshot(path=f'{TG}_{n}.png')
    txt=lambda:pg.evaluate("document.querySelector('#notes').innerText")
    pg.wait_for_timeout(1500);sh('title');print('cards',pg.locator('.hc').count(),pg.evaluate("(()=>{const c=document.querySelector('#stCard'),h=document.querySelector('#heroes');return[document.documentElement.scrollWidth-innerWidth,h.scrollWidth,h.clientWidth,Math.round(c.getBoundingClientRect().top)]})()"))
    # play online once so that the server knows him
    cmd({'uid':'bot000','name':'خالد','path':'still','x':0,'z':0})
    pg.click('#online');pg.wait_for_timeout(900);pg.click('[data-on=now]');pg.wait_for_function('__ML.G.online',timeout=9000);pg.wait_for_timeout(500);pg.evaluate("__ML.toTitle()");pg.wait_for_timeout(1700)
    # a player kept only here
    pg.click('[data-del=k2]');pg.wait_for_timeout(300);sh('local');pg.locator('[data-a=y]').click();pg.wait_for_timeout(300);print('local gone',pg.locator('.hc').count(),pg.evaluate("[localStorage.k2??null,__ML.me?.name]"),txt())
    # the page of the account, from the title
    pg.click('#btnAcc');pg.wait_for_timeout(300);pg.evaluate("document.querySelector('#pane').scrollTop=1e5");sh('acc');pg.locator('#pane [data-del]').click();pg.wait_for_timeout(300);sh('ask')
    pg.locator('#delY').click();print('empty',pg.inner_text('#delE'));pg.fill('#delP','wrong11');pg.locator('#delY').click();pg.wait_for_timeout(600);print('wrong',pg.inner_text('#delE'),fs.get('players/u0')['name'],getattr(fs,'dead',None))
    pg.fill('#delP','mypass1');pg.locator('#delY').click();pg.wait_for_timeout(1500);print('done',getattr(fs,'dead',None),fs.get('players/u0').get('trait'),fs.get('players/u0').get('save'),fs.get('accounts/u0') if 'accounts/u0' in fs.D else None,pg.evaluate("[localStorage.k0??null,localStorage['muscat-life-players'].slice(0,60),document.querySelector('#menu').hidden]"),txt());sh('after')
    ad=lambda path,o:pg.evaluate("([p,o])=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.azBLuVlHjHaNSZBUwT2p2gLpTqy2'},body:JSON.stringify(o)}).then(r=>r.json())",[path,o]);A=ad('admin/all',{});print('server',[w['n'] for r in A['rooms'] for w in r['who']],A['gone'],ad('admin/find',{'u':'u0____'}))
    # the last one, from inside the game
    pg.click('#play');pg.wait_for_timeout(1000)
    print('mode',pg.evaluate("[__ML.G.mode,document.querySelector('#play').textContent]"));print('ERR',er[:5])
finally:srv.kill()
