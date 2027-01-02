import sys,time,run,json
from run import *
from fakefs import FS
W=[int(v) for v in (sys.argv[1] if len(sys.argv)>1 else '844x390').split('x')];TG='g%d'%W[0]
fs=FS(time.time()*1000);fs.seed();fs.put('cfg/main',{'earn':2,'fine':.5,'fuel':.5,'until':0,'note':'سباق الجمعة','nid':'n1'})
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS);cx=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=W[0]<900,is_mobile=W[0]<900);pg=cx.new_page();pg.set_default_timeout(9000);er=[]
    pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    def ix(r):
        h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);r.fulfill(body=h,content_type='text/html')
    pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort());pg.route(re.compile('identitytoolkit|securetoken'),fs.auth);pg.route(re.compile('firestore.googleapis'),fs.docs)
    pg.add_init_script("window.__MANUAL=1;if(!localStorage['muscat-life-players']){localStorage['muscat-life-players']=JSON.stringify([{key:'k0',name:'سالم',f:0,skin:1,trait:'drive',ses:{uid:'u0',refresh:'r:u0'}}]);localStorage['muscat-life-me']='\"k0\"'}")
    pg.goto(f'http://127.0.0.1:{run.P}/index.html');pg.wait_for_function('window.__ML');pg.wait_for_timeout(2500)
    I="(()=>{const m=__ML;return[m.G.mode,m.G.paused,m.S().money,m.S().owned.length,m.S().acks,document.querySelector('#menu').hidden]})()"
    T=lambda n:pg.evaluate("n=>{for(let i=0;i<n;i++)__ML.tick(.033);__ML.render()}",n)
    def sh(n):pg.wait_for_timeout(300);pg.screenshot(path=f'{TG}_{n}.png')
    pg.click('#play');pg.wait_for_timeout(1500);T(30);print('start',pg.evaluate(I))
    m0=pg.evaluate('__ML.S().money')
    # the management inside the game
    pg.evaluate("__ML.openMenu('set')");print('row before',pg.locator('[data-s=adm]').count())
    for i in range(5):pg.locator('[data-s=ver]').click()
    pg.wait_for_timeout(900);f=pg.frame_locator('#adm iframe');f.locator('#mail').fill('admin@x.com');f.locator('#pass').fill('secret1');sh('in');f.locator('#in button').click();f.locator('.sum').first.wait_for();sh('sum');print('open',pg.evaluate(I))
    f.locator('[data-tab=gift]').click();f.locator('[data-all="0"]').click();f.locator('#wq').fill('سالم');f.locator('[data-id=u0]').click();f.locator('[data-z=money]').fill('750');f.locator('[data-add]').nth(5).click();f.locator('[data-cat=it]').click();f.locator('[data-add]').nth(0).click();f.locator('[data-add]').nth(0).click();f.locator('[data-z=msg]').fill('مبروك عليك!\nالعب واستانس');sh('gift');f.locator('[data-act=gift]').click();f.locator('#af [value=ok]').click();pg.wait_for_timeout(900)
    f.locator('[data-tab=msg]').click();f.locator('[data-all="0"]').click();f.locator('[data-id=u0]').click();f.locator('#mt').fill('هلا بك في الحارة');f.locator('[data-act=msg]').click();f.locator('#af [value=ok]').click();pg.wait_for_timeout(700);f.locator('#back').click();pg.wait_for_timeout(300)
    print('row after',pg.locator('[data-s=adm]').count(),pg.evaluate(I));sh('set');pg.evaluate("document.querySelector('[data-s=adm]').scrollIntoView({block:'center'})");sh('set2');pg.click('[data-s=adm]');pg.wait_for_timeout(300);print('still in',f.locator('#tabs').is_visible());f.locator('#back').click();pg.wait_for_timeout(200);pg.evaluate("document.querySelector('#menu').click()")
    print('saves',[l for l in fs.log if l[2]=='u0'][-3:]);T(1900);[ (pg.wait_for_timeout(900),T(60)) for _ in range(7)];print('note',pg.inner_text('#pane')[:60]) if 'سباق' in pg.inner_text('#pane') else 0;[(pg.click('[data-a=ok]'),T(90)) for _ in range(1) if 'سباق' in pg.inner_text('#pane')];print('mail',pg.evaluate(I),m0,[l for l in fs.log if l[2]=='u0'][-4:],pg.evaluate("[localStorage['muscat-life-players'],navigator.onLine,document.querySelector('#notes')?.innerText]"));sh('gift1');print(pg.inner_text('#pane'))
    pg.click('[data-a=ok]');T(120);sh('gift2');print(pg.inner_text('#pane')[:80]);pg.click('[data-a=ok]');T(60);print('after',pg.evaluate(I));pg.evaluate("__ML.phone.open('msg')");sh('phone')
    s=json.loads(fs.get('players/u0')['save']);T(1900);pg.wait_for_timeout(800);T(100);s=json.loads(fs.get('players/u0')['save']);print('server',s['money'],s['acks'],'again',pg.evaluate(I));print('rules',pg.evaluate('__ML.G.rules'),pg.evaluate('__ML.S().msgs.map(m=>m.t)'));print('ERR',er);b.close()
