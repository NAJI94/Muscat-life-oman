# buying, a house and a race in the real game against the real server code
import sys,time,json,subprocess,re
from run import *
import run
from fakefs import FS
W=[int(v) for v in (sys.argv[1] if len(sys.argv)>1 else '844x390').split('x')];TG='on/w%dx%d'%tuple(W);mob=W[0]<1100
fs=FS(time.time()*1000);fs.seed();site=f'http://127.0.0.1:{run.P}'
srv=subprocess.Popen(['node','on/srv.mjs',site],stdin=subprocess.PIPE,stdout=open('on/srv.log','w'),stderr=subprocess.STDOUT,text=True);time.sleep(1.5)
def cmd(o,t=.5):srv.stdin.write(json.dumps(o)+'\n');srv.stdin.flush();time.sleep(t)
cmd({'uid':'u0','name':'سالم','only':1})
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']);cx=b.new_context(permissions=['local-network-access'],viewport={'width':W[0],'height':W[1]},has_touch=mob,is_mobile=mob);pg=cx.new_page();pg.set_default_timeout(20000);er=[]
    pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and '404' not in m.text and er.append('C '+m.text[:300]))
    def ix(r):
        h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);r.fulfill(body=h,content_type='text/html')
    pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort());pg.route(re.compile('identitytoolkit|securetoken'),fs.auth);pg.route(re.compile('firestore.googleapis'),fs.docs)
    pg.route('**/online/net.js',lambda r:r.fulfill(body=open(G+'/src/online/net.js').read().replace('https://muscat-life-online.omani-naji.workers.dev','http://127.0.0.1:8799'),content_type='text/javascript'))
    pg.add_init_script("window.__MANUAL=1;if(!localStorage['muscat-life-players']){localStorage['muscat-life-players']=JSON.stringify([{key:'k0',name:'سالم',f:0,skin:1,trait:'drive',ses:{uid:'u0',refresh:'r:u0'}}]);localStorage['muscat-life-me']='\"k0\"'}")
    pg.goto(site+'/index.html');pg.wait_for_function('window.__ML');pg.wait_for_timeout(2500)
    ev=pg.evaluate;T=lambda n=10,d=.033:ev("([n,d])=>{for(let i=0;i<n;i++)__ML.tick(d);__ML.render()}",[n,d])
    def sh(n):T(3);pg.wait_for_timeout(300);pg.screenshot(path=f'{TG}_{n}.png')
    ad=lambda path,o:ev("([p,o])=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.azBLuVlHjHaNSZBUwT2p2gLpTqy2'},body:JSON.stringify(o)}).then(r=>r.json())",[path,o])
    pg.click('#play');pg.wait_for_timeout(1200);T(20);ev("__ML.toTitle()");pg.wait_for_timeout(1500);T(4)
    own=ev("(()=>{const o=JSON.parse(localStorage.k0);delete o.last;return JSON.stringify(o)})()")
    def join():
        if ev("!document.querySelector('#menu').hidden"):ev("__ML.closeMenu()")
        pg.click('#online');pg.wait_for_timeout(700);pg.click('[data-on=now]');pg.wait_for_function('__ML.G.online',timeout=9000);T(10)
    join();print('joined',ev("[__ML.G.mode,__ML.S().money,__ML.S().home,__ML.S().owned.length]"))
    print('cash',ad('admin/money',{'u':'u0____','cash':400000,'debt':0}));ev("__ML.toTitle()");pg.wait_for_timeout(1200);T(3);join();print('rich',ev("__ML.S().money"))
    # a house from the map
    hk=ev("(()=>{const m=__ML,b=m.M.buildings.filter(b=>m.H.isHome(b)&&!b.biz&&b.ty===0&&b.fenced&&Math.hypot(b.x-m.P.x,b.z-m.P.z)<900)[3];window.hb=b;m.openMenu('map');m.homeCard(b);return[m.H.keyOf(b),m.H.price(b)]})()");pg.wait_for_timeout(700);sh('house');print('house',hk,pg.inner_text('#pane')[:260].replace('\n',' | '))
    print('fits',ev("(()=>{const p=document.querySelector('#pane');return p.scrollWidth-p.clientWidth})()"))
    pg.locator('[data-a=buy]').click();pg.wait_for_timeout(700);T(5);print('bought',ev("[__ML.S().money,__ML.S().home,document.body.className,__ML.HOME.b===hb,document.querySelector('#menu').hidden]"))
    ev("(()=>{const m=__ML;if(m.P.car)m.leaveCar(1);m.put(m.HOME.x,m.HOME.z,0)})()");T(12);print('acts',ev("[__ML.G.act?.l,__ML.G.act2?.l,__ML.G.more.map(q=>q.l)]"));sh('gate')
    ev("__ML.goIn()")
    for i in range(80):
        T(3)
        if ev("__ML.G.mode==='home'&&__ML.inn().open"):break
        pg.wait_for_timeout(120)
    T(20);sh('inside');print('in',ev("[__ML.G.mode,__ML.inn().open,__ML.TG().net.live,+__ML.G.hour.toFixed(1),+__ML.TG().hour().toFixed(1)]"))
    ev("__ML.openMenu('on')");pg.wait_for_timeout(500);sh('inpage');print('tabs',pg.inner_text('#tabs').replace('\n',' '));ev("__ML.closeMenu()");T(3);ev("__ML.goOut()");T(6);print('out',ev("[__ML.G.mode,Math.hypot(__ML.P.x-__ML.HOME.x,__ML.P.z-__ML.HOME.z)|0]"))
    # somebody asks to live with him
    m=ev("({x:__ML.P.x,z:__ML.P.z})");L={'f':0,'k':2,'o':{'top':'d_navy','head':'m_gold','beard':3,'bs':'full','hair':'crop','face':{'h':'','m':0,'s':'','e':''},'hz':[],'fat':.1,'mus':.2},'c':{'t':'lc300','c':'#7d1f22','l':{}}}
    cmd({'uid':'bot000','name':'خالد','path':'still','x':m['x']+2.5,'z':m['z']+1,'look':L});cmd({'uid':'bot001','name':'سيف','path':'still','x':m['x']+6,'z':m['z']+4,'look':L});pg.wait_for_timeout(600);T(10)
    bot=lambda u,path,o:ev("([u,p,o])=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.'+u},body:JSON.stringify(o)}).then(r=>r.json())",[u,path,o])
    print('ask',bot('bot000','house',{'a':'ask','key':hk[0]}).get('ok'));pg.wait_for_timeout(900);ev("__ML.openMenu('on')");pg.wait_for_timeout(500);print('reqs',pg.locator('[data-on=hy]').count());ev("document.querySelector('[data-on=hy]')?.scrollIntoView({block:'center'})");sh('ask');pg.locator('[data-on=hy]').click();pg.wait_for_timeout(700);print('mates',ev("__ML.TG().play.home.mates.map(q=>q.n)"));sh('page')
    ev("document.querySelector('#pane').scrollTop=0;document.querySelector('[data-on=gn]').scrollIntoView({block:'center'})");sh('games')
    # both at home at once: walking, on a chair, in bed; outside he is not to be seen
    ev("(()=>{const m=__ML;m.closeMenu();m.put(m.HOME.x,m.HOME.z,0);m.goIn()})()")
    for i in range(80):
        T(3)
        if ev("__ML.G.mode==='home'&&__ML.inn().open"):break
        pg.wait_for_timeout(120)
    st=ev("(()=>{const n=__ML.inn(),P=__ML.P,u=w=>n.items.filter(q=>q.g&&(q.i.includes(w))).map(q=>[q.i,q.x,q.z])[0];return{p:[P.x,P.z],r:n.plan.rooms.map(r=>[(r.x0+r.x1)/2,(r.z0+r.z1)/2]),bed:u('bed'),sofa:u('sofa')||u('chair')}})()");print('plan',st)
    MM="(()=>{const q=__ML.TG().people.all.get('bot000'),m=q.man;return[q.at?.map(v=>+v.toFixed(2)),!!m,m?.root.visible,m&&m.root.parent===__ML.inn().scene,m&&[m.root.position.x.toFixed(2),m.root.position.y.toFixed(2),m.root.position.z.toFixed(2),m.root.rotation.x.toFixed(2)],!q.tag?.hidden]})()"
    def look(x,z,n):
        ev("([x,z])=>{const m=__ML,P=m.P,r=m.inn().plan.rooms.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1),cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;let dx=cx-x,dz=cz-z,l=Math.hypot(dx,dz)||1;P.x=x+dx/l*2;P.z=z+dz/l*2;P.h=Math.atan2(x-P.x,z-P.z);(m.C||{}).yaw=P.h}",[x,z]);T(12);pg.wait_for_timeout(400);sh(n);print(n,ev(MM))
    x,z=st['r'][0];cmd({'bot':'bot000','raw':[2,x,0,z,1,0,0]},.8);look(x,z,'mate1')
    if st['sofa']:_,x,z=st['sofa'];cmd({'bot':'bot000','raw':[2,x,0,z,0,0,64]},.8);look(x,z,'mate2')
    if st['bed']:_,x,z=st['bed'];cmd({'bot':'bot000','raw':[2,x,.62,z,0,0,65]},.8);look(x,z,'mate3')
    ev("__ML.goOut()");T(8);pg.wait_for_timeout(400);T(8);print('from outside',ev(MM));cmd({'bot':'bot000','raw':None},.6);T(12);pg.wait_for_timeout(400);T(5);print('out again',ev(MM));ev("__ML.openMenu('on')");pg.wait_for_timeout(500)
    # the race
    pg.locator('[data-on=gn][data-u=loop]').click();pg.wait_for_timeout(500);g=ev("(()=>{const g=__ML.TG().play.mine;return g&&{id:g.id,st:g.st,meet:g.meet}})()");print('open',g,ev("document.querySelector('[data-on=gg]')?.disabled"));cmd({'bot':'bot000','send':{'k':'g','a':'in','id':g['id']}});cmd({'bot':'bot001','send':{'k':'g','a':'in','id':g['id']}});pg.wait_for_timeout(500);pg.locator('[data-on=gg]').click();pg.wait_for_timeout(500);ev("__ML.closeMenu()");T(8);sh('meet')
    print('meet',ev("(()=>{const m=__ML;return[m.TG().play.mine.st,m.TG().job,m.G.goal,document.querySelector('#goal').innerText]})()"))
    go=lambda:ev("(()=>{const m=__ML,j=m.TG().job;if(m.P.car)m.leaveCar(1);m.put(j.x,j.z,0);return[j.x,j.z]})()")
    x,z=go()
    for u in('bot000','bot001'):cmd({'bot':u,'at':[x+3,z]},.3)
    for i in range(20):
        T(8);pg.wait_for_timeout(200)
        if ev("__ML.TG().play.mine?.st")=='run':break
    pg.wait_for_timeout(1300);T(4);sh('count');print('cdbox',ev("(()=>{const e=document.querySelector('#onCd'),r=e.getBoundingClientRect(),c=getComputedStyle(e);return[r.x|0,r.y|0,r.width|0,r.height|0,c.opacity,c.color,c.display,c.fontSize,e.parentNode.id]})()"));print('count',ev("[__ML.TG().play.mine.st,document.querySelector('#onCd')?.textContent,document.querySelector('#goal').innerText]"));pg.wait_for_timeout(5500);T(4)
    for k in range(5):
        cmd({'warp':120},.2);x,z=go();T(8);pg.wait_for_timeout(500);T(8);pg.wait_for_timeout(300)
        if k==1:sh('race');print('goal',ev("document.querySelector('#goal').innerText"))
        if k<2:cmd({'bot':'bot000','at':[x,z]},.3)
    print('done?',ev("[__ML.TG().play.mine?.res.length,document.querySelector('#notes').innerText]"));cmd({'bot':'bot000','send':{'k':'g','a':'out'}},.4);cmd({'bot':'bot001','send':{'k':'g','a':'out'}},.4);T(4);pg.wait_for_timeout(1300);T(8);pg.wait_for_timeout(400);sh('won');print('won',ev("[__ML.TG().play.mine,__ML.S().money,__ML.G.goal,document.querySelector('#notes').innerText]"))
    ev("__ML.openMenu('on')");pg.wait_for_timeout(500);pg.locator('[data-on=top]').click();pg.wait_for_timeout(900);sh('top');print('top',pg.inner_text('#pane').replace('\n',' | '));ev("document.querySelector('#pane').scrollTop=9999");sh('top2');pg.locator('#pane [data-a=n]').click();pg.wait_for_timeout(500);print('back',pg.locator('[data-on=top]').count());ev("__ML.closeMenu()")
    # the agency and the shop for clothes
    ev("(()=>{const m=__ML,d=m.door('showroom');m.put(d.x,d.z,0)})()");T(12);print('acts',ev("__ML.G.act?.l"));ev("__ML.place('showroom')");pg.wait_for_timeout(300);sh('agency');pg.locator('#pane [data-a=in]').click();pg.wait_for_timeout(1500)
    k=ev("(()=>{const S=__ML.S(),b=[...document.querySelectorAll('#tuPane [data-car]')].map(e=>e.dataset.car).filter(k=>!S.owned.includes(k)&&__ML.TY(k).price<30000)[4];document.querySelector(`#tuPane [data-car=\"${b}\"]`).click();return b})()")
    for i in range(40):
        T(2);pg.wait_for_timeout(200)
        if ev("!document.querySelector('#tuBuy').disabled"):break
    c0=ev("__ML.S().money");print('plan hidden',ev("document.querySelector('#tuPlan').hidden"));pg.locator('#tuBuy').click();pg.wait_for_timeout(900);T(3);sh('sale');print('car',k,ev("k=>[__ML.S().owned.includes(k),__ML.TY(k).price]",k),c0-ev("__ML.S().money"),pg.inner_text('#tuBuy'));pg.locator('#tuOut').click();pg.wait_for_timeout(300);T(5);print('mode',ev("__ML.G.mode"))
    ev("__ML.boutique().open('mall')");pg.wait_for_timeout(600);pg.locator('.gc').nth(3).click();pg.wait_for_timeout(300);t=pg.inner_text('#gBuy');c0=ev("__ML.S().money");pg.locator('#gBuy').click();pg.wait_for_timeout(700);sh('wear');print('wear',t.replace('\n',' '),c0-ev("__ML.S().money"),pg.inner_text('#gBuy').replace('\n',' '),ev("[__ML.S().top,__ML.S().bot]"));ev("__ML.closeMenu()")
    # out and in again: everything bought is there; his own life is not touched
    ev("__ML.toTitle()");pg.wait_for_timeout(1500);T(3);now=ev("(()=>{const o=JSON.parse(localStorage.k0);delete o.last;return JSON.stringify(o)})()");a,c=json.loads(own),json.loads(now);print('own life same',a==c,[q for q in a if a[q]!=c.get(q)])
    join();print('again',ev("k=>[__ML.S().owned.includes(k),__ML.S().home,Math.hypot(__ML.P.x-__ML.HOME.x,__ML.P.z-__ML.HOME.z)|0,__ML.S().money,document.body.className]",k));sh('again')
    ev("__ML.openMenu('on')");pg.wait_for_timeout(500);ev("document.querySelector('[data-on=hs]').click()");pg.wait_for_timeout(300);sh('sell');pg.locator('#pane [data-a=y]').click();pg.wait_for_timeout(700);T(3);print('sold',ev("[__ML.S().home,__ML.S().money,document.body.className]"));ev("__ML.toTitle()");pg.wait_for_timeout(800);T(3)
    print('ERR',er[:6])
finally:srv.kill()
print(open('on/srv.log').read()[-500:])
