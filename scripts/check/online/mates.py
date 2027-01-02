# friends in the real game against the real server code: phone, first page, and in a group
import sys,time,json,subprocess,re
from run import *
import run
from fakefs import FS
W=[int(v) for v in (sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')];TG='on/m%dx%d'%tuple(W);mob=W[0]<1100
fs=FS(time.time()*1000);fs.seed();site=f'http://127.0.0.1:{run.P}'
srv=subprocess.Popen(['node','on/srv.mjs',site],stdin=subprocess.PIPE,stdout=open('on/srv.log','w'),stderr=subprocess.STDOUT,text=True);time.sleep(1.5)
def cmd(o,t=.5):srv.stdin.write(json.dumps(o)+'\n');srv.stdin.flush();time.sleep(t)
cmd({'uid':'u0','name':'سالم','only':1})
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']);cx=b.new_context(permissions=['local-network-access'],viewport={'width':W[0],'height':W[1]},has_touch=mob,is_mobile=mob);pg=cx.new_page();pg.set_default_timeout(9000);er=[]
    pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and '404' not in m.text and '40' not in m.text[-20:] and er.append('C '+m.text[:300]))
    pg.route('**/index.html*',lambda r:r.fulfill(body=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',open(G+'/index.html').read()),content_type='text/html'));pg.route(re.compile('^https://'),lambda r:r.abort());pg.route(re.compile('identitytoolkit|securetoken'),fs.auth);pg.route(re.compile('firestore.googleapis'),fs.docs)
    pg.route('**/online/net.js',lambda r:r.fulfill(body=open(G+'/src/online/net.js').read().replace('https://muscat-life-online.omani-naji.workers.dev','http://127.0.0.1:8799'),content_type='text/javascript'))
    pg.add_init_script("window.__MANUAL=1;if(!localStorage['muscat-life-players']){localStorage['muscat-life-players']=JSON.stringify([{key:'k0',name:'سالم',f:0,skin:1,trait:'drive',ses:{uid:'u0',refresh:'r:u0'}}]);localStorage['muscat-life-me']='\"k0\"'}")
    pg.goto(site+'/index.html',timeout=60000);pg.wait_for_function('window.__ML');pg.wait_for_timeout(2500)
    ev=pg.evaluate;T=lambda n=10,d=.033:ev("([n,d])=>{for(let i=0;i<n;i++)__ML.tick(d);__ML.render()}",[n,d])
    bad=lambda:ev("""(()=>{const h=document.querySelector('.mates'),o=[];if(!h)return['no host'];const c=h.closest('.pb,#pane');if(c.scrollWidth>c.clientWidth+1)o.push('wide '+(c.scrollWidth-c.clientWidth));for(const e of h.querySelectorAll('button,b,h3,p,input')){const r=e.getBoundingClientRect();if(!r.width)continue;if(!e.closest('.fch,.mtw')&&(r.left<c.getBoundingClientRect().left-1||r.right>c.getBoundingClientRect().right+1))o.push('out '+e.textContent.slice(0,20));if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2)o.push('cut '+e.textContent.slice(0,20))}return o})()""")
    def sh(n):T(2);pg.wait_for_timeout(450);pg.screenshot(path=f'{TG}_{n}.png');print(n,bad(),flush=True)
    rq=lambda path,o,u='azBLuVlHjHaNSZBUwT2p2gLpTqy2':ev("([p,o,u])=>fetch('http://127.0.0.1:8799/'+p,{method:'POST',headers:{authorization:'Bearer a.b.'+u},body:JSON.stringify(o)}).then(r=>r.json())",[path,o,u])
    cmd({'uid':'bot001','name':'ناجي','x':0,'z':0,'look':None});cmd({'uid':'bot002','name':'مريم الموالحية','sex':'f','x':0,'z':0})
    pg.click('#play');pg.wait_for_timeout(1200);T(20)
    # the phone, alone
    ev("__ML.phone.open('mates')");pg.wait_for_timeout(700);sh('p0')
    c=rq('friends',{},'bot001')['code'];print('code',c)
    pg.fill('#mtQ',c.lower());pg.press('#mtQ','Enter');pg.wait_for_timeout(1500);sh('peek');pg.click('[data-mt=add]');pg.wait_for_timeout(500)
    print('asks',[q['n'] for q in rq('friends',{},'bot001')['ask']]);rq('answer',{'u':'u0____','yes':True},'bot001');rq('ask',{'u':'u0____'},'bot002')
    ev("__ML.TG().mates.news()");pg.wait_for_timeout(500);print('badge',ev("[document.querySelector('#btnPhone').dataset.n,__ML.TG().mates.count()]"))
    pg.click('[data-back]');pg.wait_for_timeout(200);pg.screenshot(path=f'{TG}_home.png');pg.click('[data-app=mates]');pg.wait_for_timeout(1700);sh('ask');pg.click('[data-mt=yes]');pg.wait_for_timeout(700);sh('list')
    pg.locator('[data-mt=chat]').filter(has_text='ناجي').click();pg.wait_for_timeout(500)
    pg.fill('#mtM','هلا، وينك؟');pg.press('#mtM','Enter');pg.wait_for_timeout(1300);pg.fill('#mtM','كلمني 99123456');pg.press('#mtM','Enter');pg.wait_for_timeout(500);rq('write',{'u':'u0____','m':'تعال نلعب الحين، أنا عند الدوار أتريّاك من ساعة ويا الشباب'},'bot001');pg.click('[data-back]');pg.wait_for_timeout(600);pg.locator('[data-mt=chat]').filter(has_text='ناجي').click();pg.wait_for_timeout(600);sh('chat');print('lines',ev("document.querySelectorAll('#mtL>div').length"))
    pg.click('[data-mt=more]');sh('more');pg.click('[data-mt=rep]');sh('rep');pg.click('[data-back]');pg.wait_for_timeout(400)
    rq('admin/give',{'to':'all','cash':5000,'wear':['h:k_blue'],'msg':'عيدكم مبارك','id':'giftaaaa1'});ev("__ML.TG().mates.news()");pg.wait_for_timeout(700);T(3);pg.screenshot(path=f'{TG}_box.png');print('notes',ev("document.querySelector('#notes').textContent")[:200])
    pg.locator('[data-mt=chat]').filter(has_text='مريم').click();pg.wait_for_timeout(500);pg.click('[data-mt=gift]');sh('gift');pg.click('[data-mt=gk][data-u=k]');sh('gk');pg.fill('#mtS','ذهب');pg.wait_for_timeout(200);print('found',ev("document.querySelectorAll('#mtI .mtr').length"))
    print('over others',ev("(()=>{const a=document.querySelector('.mates').getBoundingClientRect();return[a.width|0,a.height|0]})()"))
    ev("__ML.phone.close();__ML.toTitle()");pg.wait_for_timeout(1500);T(4)
    pg.click('#online');pg.wait_for_timeout(1900);sh('lobby')
    pg.locator('[data-mt=chat]').filter(has_text='ناجي').click();pg.wait_for_timeout(500);pg.click('[data-mt=join]');pg.wait_for_function('__ML.G.online',timeout=9000);T(10);print('joined',ev("[__ML.G.mode,__ML.S().money,__ML.TG().people.size,__ML.S().heads.includes('k_blue')]"))
    ev("__ML.openMenu('on')");pg.wait_for_timeout(500);T(2);pg.screenshot(path=f'{TG}_page.png');pg.click('[data-on=vw][data-v=m]');pg.wait_for_timeout(1500);sh('pmates')
    rq('write',{'u':'u0____','m':'هلا'},'bot002');pg.wait_for_timeout(600);T(3);print('dm',ev("[__ML.TG().mates.count(),document.querySelector('.ontw em')?.textContent]"));pg.locator('[data-mt=chat]').filter(has_text='مريم').click();pg.wait_for_timeout(600);rq('write',{'u':'u0____','m':'وينك؟'},'bot002') and pg.wait_for_timeout(1200);rq('write',{'u':'u0____','m':'تعال'},'bot002');pg.wait_for_timeout(600);sh('live');print('live',ev("[document.querySelectorAll('#mtL>div').length,__ML.TG().mates.count()]"))
    print('inv',pg.locator('[data-mt=inv]').count(),pg.locator('[data-mt=join]').count());rq('admin/take',{'u':'u0____','x':'h:k_blue'});pg.wait_for_timeout(500);print('taken',ev("__ML.S().heads.includes('k_blue')"))
    print('ERR',er)
finally:srv.kill()
print(open('on/srv.log').read()[-600:])
