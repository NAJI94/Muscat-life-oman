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
    pg.evaluate("async()=>{const q=(p,u,o)=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.'+u},body:JSON.stringify(o)});await q('admin/money','azBLuVlHjHaNSZBUwT2p2gLpTqy2',{u:'bot000',cash:400000,debt:0});await q('house','bot000',{a:'buy',key:'1686,-928'});await q('buy','bot000',{car:'civic'});await q('buy','bot000',{wear:['t:d_white']})}")
    def sh(n):pg.wait_for_timeout(300);pg.screenshot(path=f'{TG}_{n}.png',full_page=True)
    pg.click('[data-tab=on]');pg.wait_for_selector('.onr');sh('on');print('homes',pg.locator('[data-onx=evict]').count(),pg.inner_text('#app').count('اشترى'));print(pg.locator('.onr').count(),'ov',pg.evaluate("document.documentElement.scrollWidth-innerWidth"),pg.evaluate("document.querySelector('.sum').innerText"))
    cmd({'uid':'bot007','name':'راشد','x':0,'z':0,'talk':['واتساب 99887766','رقمي 99887766']});pg.wait_for_timeout(4500);pg.click('[data-tab=on]');pg.wait_for_timeout(5000);pg.click('[data-tab=on]');pg.wait_for_timeout(1200);sh('bad');print('bad',pg.locator('[data-onx=refund]').count())
    pg.locator('[data-onx=refund]').first.click();pg.wait_for_timeout(700);print('refund',pg.inner_text('#msg'),pg.locator('[data-onx=refund]').count());pg.fill('#onwords','بطاطس\nخيار');pg.fill('#onf0','75');pg.click('[data-onx=cfg]');pg.wait_for_timeout(900);print('cfg',pg.inner_text('#msg'),pg.input_value('#onwords').split(),pg.input_value('#onf0'))
    msg=lambda:pg.locator('#msg').inner_text()
    pg.locator('[data-onx=mute]').first.click();pg.wait_for_timeout(500);print(msg(),pg.locator('[data-onx=mute0]').count())
    pg.locator('[data-onx=done]').first.click();pg.wait_for_timeout(500);print('rep',pg.locator('[data-onx=done]').count())
    pg.locator('.box:nth-of-type(3) [data-onx=kick], [data-onx=kick][data-u=bot002]').first.click();pg.wait_for_timeout(700);print(msg())
    pg.fill('#onm','سباق بعد 5 دقايق');pg.click('[data-onx=say]');pg.wait_for_timeout(500);print(msg())
    pg.locator('[data-onx=stop][data-u=bot001]').first.click();pg.wait_for_timeout(300);sh('ask');pg.click('#af [value=ok]');pg.wait_for_timeout(700);print(msg());cmd({'uid':'bot001','name':'مريم','x':0,'z':0})
    pg.click('[data-onx=shut]');pg.wait_for_timeout(200);pg.click('#af [value=ok]');pg.wait_for_timeout(800);print(msg());cmd({'uid':'bot005','name':'x1','x':0,'z':0});sh('shut');pg.click('[data-onx=shut]');pg.wait_for_timeout(500);print(msg());print('ERR',er)
    # gifts for playing together, and taking back
    pg.click('[data-onx=shut]') if pg.locator('[data-onx=shut]').inner_text()=='افتحه' else None;pg.wait_for_timeout(400)
    pg.click('[data-tab=gift]');pg.click('[data-on1="1"]');pg.wait_for_timeout(200);print('cats',pg.locator('[data-cat]').all_inner_texts());pg.fill('[data-z=money]','300');pg.locator('#shop [data-add]').nth(2).click();pg.click('[data-cat=heads]');pg.locator('#shop [data-add]').nth(1).click();pg.fill('[data-z=msg]','مبارك عليكم');sh('ongift');print('ov',pg.evaluate("document.documentElement.scrollWidth-innerWidth"));pg.click('[data-act=gift]');pg.wait_for_timeout(300);sh('ongiftask');pg.click('#af [value=ok]');pg.wait_for_timeout(1200);print('gift',msg())
    pg.click('[data-tab=on]');pg.wait_for_timeout(4500);pg.click('[data-tab=on]');pg.wait_for_timeout(1200);print('deal','هدية إلى' in pg.inner_text('#app'))
    print('pick',pg.locator('#onpick option').count());f=pg.evaluate("fetch('http://127.0.0.1:8799/admin/find',{method:'POST',headers:{authorization:'Bearer a.b.azBLuVlHjHaNSZBUwT2p2gLpTqy2'},body:JSON.stringify({u:'bot000'})}).then(r=>r.json())");print('find',f.get('carL'),f.get('wearL'),f.get('cash'))
    pg.evaluate("fetch('http://127.0.0.1:8799/oops',{method:'POST',headers:{authorization:'Bearer a.b.bot000'},body:JSON.stringify({list:[{k:'quiet',at:Date.now(),v:'2.8.0',q:'high* 1.00 m0',w:'390x844@3.0',g:'Apple GPU',d:'iPhone',p:'أثاث الموالح',s:'play',u:900,n:'240/900',x:''},{k:'stall',at:Date.now(),v:'2.8.0',d:'iPhone',p:'الخوض',x:'3.1s تاكسي > محلات'}]})})");pg.click('[data-tab=sum]');pg.wait_for_timeout(4200);pg.click('[data-tab=on]');pg.wait_for_timeout(1500);print('oops','راحت الصورة' in pg.inner_text('#app'));sh('onoops');print('ov',pg.evaluate("document.documentElement.scrollWidth-innerWidth"),er)
finally:srv.kill()
print(open('on/srva.log').read()[-900:])
