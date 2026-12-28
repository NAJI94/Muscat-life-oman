import sys,time,json,subprocess,re
from run import *
import run
from fakefs import FS,ADMIN
W=[int(v) for v in sys.argv[1].split('x')];TG='on/a%d'%W[0]
fs=FS(time.time()*1000);fs.seed();site=f'http://127.0.0.1:{run.P}'
srv=subprocess.Popen(['node','on/srv.mjs',site],stdin=subprocess.PIPE,stdout=open('on/srva.log','w'),stderr=subprocess.STDOUT,text=True);time.sleep(1.5)
def cmd(o):srv.stdin.write(json.dumps(o)+'\n');srv.stdin.flush();time.sleep(.4)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--disable-features=LocalNetworkAccessChecks']);cx=b.new_context(permissions=['local-network-access'],viewport={'width':W[0],'height':W[1]});pg=cx.new_page();pg.set_default_timeout(9000);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.route(re.compile('^https://'),lambda r:r.abort());pg.route(re.compile('identitytoolkit|securetoken'),fs.auth);pg.route(re.compile('firestore.googleapis'),fs.docs)
    pg.route('**/online/net.js',lambda r:r.fulfill(body=open(G+'/src/online/net.js').read().replace('https://muscat-life-online.omani-naji.workers.dev','http://127.0.0.1:8799'),content_type='text/javascript'))
    for i,(n,s) in enumerate([('خالد','m'),('مريم','f'),('سيف بن سالم الموالحي','m')]):cmd({'uid':f'bot00{i}','name':n,'sex':s,'x':0,'z':0})
    cmd({'uid':'bot009','name':'هلال','mode':'private','x':0,'z':0})
    pg.goto(site+'/admin.html');pg.fill('#mail','admin@x.com');pg.fill('#pass','secret1');pg.click('#in button');pg.wait_for_selector('.sum')
    pg.evaluate("async()=>{for(const why of[0,2])await fetch('http://127.0.0.1:8799/report',{method:'POST',headers:{authorization:'Bearer a.b.bot001'},body:JSON.stringify({u:'bot000',why})})}")
    def sh(n):pg.wait_for_timeout(300);pg.screenshot(path=f'{TG}_{n}.png',full_page=True)
    pg.click('[data-tab=on]');pg.wait_for_selector('.onr');sh('on');print(pg.locator('.onr').count(),'ov',pg.evaluate("document.documentElement.scrollWidth-innerWidth"),pg.evaluate("document.querySelector('.sum').innerText"))
    msg=lambda:pg.locator('#msg').inner_text()
    pg.locator('[data-onx=mute]').first.click();pg.wait_for_timeout(500);print(msg(),pg.locator('[data-onx=mute0]').count())
    pg.locator('[data-onx=done]').first.click();pg.wait_for_timeout(500);print('rep',pg.locator('[data-onx=done]').count())
    pg.locator('.box:nth-of-type(3) [data-onx=kick], [data-onx=kick][data-u=bot002]').first.click();pg.wait_for_timeout(700);print(msg())
    pg.fill('#onm','سباق بعد 5 دقايق');pg.click('[data-onx=say]');pg.wait_for_timeout(500);print(msg())
    pg.locator('[data-onx=stop][data-u=bot001]').first.click();pg.wait_for_timeout(300);sh('ask');pg.click('#af [value=ok]');pg.wait_for_timeout(700);print(msg());cmd({'uid':'bot001','name':'مريم','x':0,'z':0})
    pg.click('[data-onx=shut]');pg.wait_for_timeout(200);pg.click('#af [value=ok]');pg.wait_for_timeout(800);print(msg());cmd({'uid':'bot005','name':'x1','x':0,'z':0});sh('shut');pg.click('[data-onx=shut]');pg.wait_for_timeout(500);print(msg());print('ERR',er)
finally:srv.kill()
print(open('on/srva.log').read()[-900:])
