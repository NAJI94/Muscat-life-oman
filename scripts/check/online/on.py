import sys,time,json,subprocess,re
from run import *
import run
from fakefs import FS
A=(sys.argv[1] if len(sys.argv)>1 else '844x390').split('x');W=[int(v) for v in A];TG='on/%dx%d'%tuple(W);mob=W[0]<950 or W[1]>W[0]
fs=FS(time.time()*1000);fs.seed()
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
    pg.add_init_script("window.__MANUAL=1;if(!localStorage['muscat-life-players']){localStorage['muscat-life-players']=JSON.stringify([{key:'k0',name:'سالم',f:0,skin:1,trait:'drive',ses:{uid:'u0',refresh:'r:u0'}}]);localStorage['muscat-life-me']='\"k0\"'}")
    pg.goto(site+'/index.html');pg.wait_for_function('window.__ML');pg.wait_for_timeout(2500)
    T=lambda n,d=.033:pg.evaluate("([n,d])=>{for(let i=0;i<n;i++)__ML.tick(d);__ML.render()}",[n,d])
    def sh(n):pg.wait_for_timeout(250);pg.screenshot(path=f'{TG}_{n}.png')
    # his own life first
    pg.click('#play');pg.wait_for_timeout(1200);T(30);pg.evaluate("__ML.toTitle()");pg.wait_for_timeout(1800);own=pg.evaluate("(()=>{const o=JSON.parse(localStorage.k0);delete o.last;return JSON.stringify(o)})()");srv0=fs.get('players/u0')['save']
    sh('title');print('btn',pg.locator('#online').is_visible())
    for i,(n,s) in enumerate([('خالد','m'),('مريم','f'),('سيف','m')]):cmd({'uid':f'bot00{i}','name':n,'sex':s,'x':0,'z':0,'path':'still','only':1})
    pg.click('#online');pg.wait_for_timeout(900);sh('lobby')
    ov=pg.evaluate("(()=>{const p=document.querySelector('#pane');return[p.scrollWidth-p.clientWidth,p.scrollHeight,p.clientHeight]})()");print('lobby ov',ov)
    pg.click('[data-on=now]')
    try:pg.wait_for_function('__ML.G.online',timeout=9000)
    except Exception:print('NO',er,pg.evaluate("[...document.querySelectorAll('[role=status]')].map(e=>e.textContent).join('|')"));print(pg.evaluate("__ML.TG().net.ask('join',{mode:'now'})"),er,open('on/srv.log').read()[-600:]);raise SystemExit;pg.wait_for_timeout(1200)
    m=pg.evaluate("(()=>{const P=__ML.P,s=Math.sin(P.h),c=Math.cos(P.h);return{x:P.x+s*6,z:P.z+c*6,h:P.h}})()")
    L={'f':0,'k':2,'o':{'top':'d_navy','head':'m_gold','beard':3,'bs':'full','hair':'crop','face':{'h':'','m':0,'s':'','e':''},'hz':[],'fat':.1,'mus':.2},'c':{'t':'lc300','c':'#7d1f22','l':{'w':3}}}
    cmd({'uid':'bot000','name':'خالد','path':'walk','x':m['x']+2,'z':m['z']+6,'look':L,'words':0});cmd({'uid':'bot001','name':'مريم','sex':'f','path':'still','pose':5,'x':m['x']-1,'z':m['z']+3,'look':{'f':1,'k':1,'o':{'top':'a_wine','wh':'soft_mid','face':{'h':'','m':0,'s':'','e':''}},'c':None}})
    cmd({'uid':'bot002','name':'سيف','path':'drive','x':m['x']-20*0,'z':m['z']+0,'h':m['h'],'len':40,'look':{**L,'k':'<b>','o':{'top':'<img>','head':'zz','face':5,'hz':'x','hc':'red'},'c':{'t':'supra','c':'#1f3f8f','l':{'w':'x'}}}})
    st=lambda:pg.evaluate("(()=>{const m=__ML,t=m.TG();return{on:m.G.online,mode:m.G.mode,n:t.people.size,cash:m.S().money,hour:+m.G.hour.toFixed(2),paused:m.G.paused,cars:m.G.cars.filter(c=>c.mode==='net').map(c=>c.t.id),men:[...t.people.all.values()].map(q=>[q.n,!!q.at,q.man?.root.visible,q.k.o.top,q.k.car&&q.k.car.t]),toast:document.body.innerText.slice(0,0)}})()")
    for i in range(12):T(8);pg.wait_for_timeout(120)
    print(st());pg.evaluate("p=>{const P=__ML.P;}",m)
    for i in range(14):T(8);pg.wait_for_timeout(130)
    pg.wait_for_timeout(1500)
    for i in range(6):T(8);pg.wait_for_timeout(130)
    pg.evaluate("__ML.TG().sky=()=>'clear'");sh('play');print(st());print('dbg',pg.evaluate("(()=>{const m=__ML;return[[...m.TG().people.all.values()].map(q=>[q.n,q.d,q.at,q.q.length]),m.P.x,m.P.z,m.G.time]})()"))
    pg.evaluate("__ML.openMenu('on')");pg.wait_for_timeout(900);sh('page');print('page ov',pg.evaluate("(()=>{const p=document.querySelector('#pane');return[p.scrollWidth-p.clientWidth,p.scrollHeight,p.clientHeight]})()"))
    pg.evaluate("document.querySelector('#pane').scrollTop=1e5");sh('page2')
    pg.evaluate("document.querySelector('#pane').scrollTop=0");pg.fill('#onT','هلا شباب، من يبا سباق؟');pg.wait_for_timeout(200);print('kept',pg.input_value('#onT'));pg.keyboard.press('Enter');pg.wait_for_timeout(500);print('log',pg.inner_text('#onLog'),'| left',repr(pg.input_value('#onT')))
    pg.wait_for_timeout(1300);pg.fill('#onT','رقمي 99887766');pg.locator('[data-on=txt]').click();pg.wait_for_timeout(600);sh('talk');print('notes',pg.evaluate("document.querySelector('#notes').innerText"))
    pg.evaluate("document.activeElement.blur()");pg.wait_for_timeout(1300);pg.evaluate("__ML.closeMenu()");T(12);pg.wait_for_timeout(500);pg.evaluate("__ML.openMenu('on')");pg.wait_for_timeout(400);pg.locator('[data-on=job]').click();pg.wait_for_timeout(500);T(6);sh('job');print('job',pg.evaluate("[__ML.TG().job,__ML.G.goal,document.querySelector('#goal').innerText,document.querySelector('#menu').hidden]"))
    for k in range(2):
        if not pg.evaluate("!!__ML.TG().job"):print('no job');break
        cmd({'warp':90});print('way',pg.evaluate("(()=>{const m=__ML,j=m.TG().job;if(m.P.car)m.leaveCar(1);m.put(m.G.goal.x,m.G.goal.z,0);return[j.t,Math.hypot(m.G.goal.x-j.x,m.G.goal.z-j.z)|0]})()"));T(20);pg.wait_for_timeout(700);T(20);pg.wait_for_timeout(500);print('j',pg.evaluate("[__ML.TG().job,document.querySelector('#notes').innerText,__ML.S().money]"))
    pg.evaluate("__ML.openMenu('on')");pg.wait_for_timeout(300)
    pg.locator('[data-on=w]').nth(3).click();pg.wait_for_timeout(200);pg.evaluate("document.querySelector('#menu [data-t=map]').click()");pg.wait_for_timeout(900);sh('map');pg.evaluate("document.querySelector('#menu [data-t=set]').click()");pg.wait_for_timeout(300);sh('set');pg.evaluate("document.querySelector('#pane').scrollTop=1e5");sh('set2');pg.evaluate("document.querySelector('#menu [data-t=garage]').click()");pg.wait_for_timeout(300);sh('gar')
    pg.evaluate("__ML.closeMenu()");T(5)
    # drive his own car: others see it
    pg.evaluate("(()=>{const m=__ML;m.enter(m.my());m.I.gas=1})()")
    for i in range(20):T(6);pg.wait_for_timeout(80)
    sh('drive');print('car',pg.evaluate("[!!__ML.P.car,__ML.P.car?.s.fwd,__ML.S().fuel]"));pg.evaluate("__ML.I.gas=0;__ML.I.brake=1")
    for i in range(12):T(6)
    # nothing may be bought, begun or fined
    print('guards',pg.evaluate("(()=>{const m=__ML,a=m.S().money;m.startMission(m.MISSIONS[0]);m.newFare('taxi');m.crime(3);m.goIn();m.phone.open('bank');return[a,m.S().money,!!m.run(),!!m.fare(),m.G.wanted,m.G.mode,document.querySelector('#phone').hidden]})()"));pg.evaluate("__ML.closeMenu()")
    # the line drops and returns
    import urllib.request as Q
    Q.urlopen('http://127.0.0.1:8799/_down1').read();pg.wait_for_timeout(1500);T(3);print('down',pg.evaluate("[__ML.TG().net.live,__ML.G.online]"));Q.urlopen('http://127.0.0.1:8799/_down0').read();pg.wait_for_timeout(9000);T(5);print('back',pg.evaluate("[__ML.TG().net.live,__ML.G.online]"))
    pg.evaluate("__ML.save();__ML.sync()");pg.wait_for_timeout(500)
    print('own untouched while on',own==pg.evaluate("(()=>{const o=JSON.parse(localStorage.k0);delete o.last;return JSON.stringify(o)})()"),srv0==fs.get('players/u0')['save'])
    pg.evaluate("__ML.TG().net.leave;__ML.toTitle()");pg.wait_for_timeout(1500);sh('title2');now=pg.evaluate("(()=>{const o=JSON.parse(localStorage.k0);delete o.last;return JSON.stringify(o)})()");a,c=json.loads(own),json.loads(now);print('own after',a==c,[k for k in a if a[k]!=c.get(k)],pg.evaluate("[__ML.G.online,__ML.G.cars.filter(c=>c.mode==='net').length,document.querySelectorAll('.ntag').length,document.body.className]"))
    ad=lambda path,o:pg.evaluate("([p,o])=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.azBLuVlHjHaNSZBUwT2p2gLpTqy2'},body:JSON.stringify(o)}).then(r=>r.json())",[path,o])
    print('set',ad('admin/money',{'u':pg.evaluate("__ML.me.uid||'u0____'"),'cash':0,'debt':25500}),ad('admin/money',{'u':'u0____','cash':0,'debt':25500}));pg.click('#online');pg.wait_for_timeout(1200);sh('debt');print('purse',pg.inner_text('#onM'))
    pg.evaluate("__ML.S().money=9000");pg.click('[data-on=now]');pg.wait_for_timeout(900);print('refused',pg.evaluate("[__ML.G.online,document.querySelector('#notes').innerText]"))
    pg.evaluate("__ML.closeMenu()");pg.click('#online');pg.wait_for_timeout(1200);pg.locator('[data-on=solo]').click();pg.wait_for_timeout(1500);print('paid',pg.inner_text('#onM'),pg.evaluate("__ML.S().money"));sh('debt2');pg.evaluate("__ML.closeMenu()")
    pg.click('#play');pg.wait_for_timeout(1200);T(30);print('solo',pg.evaluate("(()=>{const m=__ML;return[m.G.mode,m.S().money,m.S().home,m.HOME.x,!!m.my(),m.S().pets.length]})()"));sh('solo')
    print('stat',Q.urlopen('http://127.0.0.1:8799/_stat').read().decode());print('ERR',er[:6])
finally:srv.kill()
print(open('on/srv.log').read()[-900:])
