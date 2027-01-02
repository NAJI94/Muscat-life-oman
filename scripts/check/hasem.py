import run,json
from run import *
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS);cx=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=cx.new_page();pg.set_default_timeout(120000)
    def ix(r):
        h=open(G+'/index.html').read();h=re.sub(r'https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/',h);r.fulfill(body=h,content_type='text/html')
    pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort())
    pg.add_init_script("window.__MANUAL=1;const c0=CSS.supports.bind(CSS);CSS.supports=(...a)=>/:has/.test(a[0])?false:c0(...a)")
    pg.goto(f'http://127.0.0.1:{run.P}/index.html');pg.wait_for_function('window.__ML')
    CMP="""()=>{const st=[...document.querySelectorAll('style')].find(s=>/\\.has\\d/.test(s.textContent)).sheet,li=document.querySelector('link[rel=stylesheet]').sheet;
     const fl=(r,o=[])=>{for(const x of r){if(x.cssRules&&x.cssRules.length&&!x.selectorText)fl(x.cssRules,o);else if(x.selectorText)o.push(x.selectorText)}return o};const A=fl(li.cssRules),B=fl(st.cssRules);if(A.length!==B.length)return['len',A.length,B.length];
     const bad=[];let n=0;A.forEach((a,i)=>{if(!a.includes(':has('))return;n++;const x=[...document.querySelectorAll(a)],y=[...document.querySelectorAll(B[i])];if(x.length!==y.length||x.some((e,k)=>e!==y[k]))bad.push([a,B[i],x.length,y.length])});return[n,bad]}"""
    def st(n,js):
        pg.evaluate("()=>{const m=__ML;"+js+"}");pg.wait_for_timeout(500);print(n,json.dumps(pg.evaluate(CMP),ensure_ascii=False)[:600])
    st('title','');st('play',"m.begin(true);m.tick(.03)");st('car',"m.enter(m.my());m.tick(.03)");st('menu',"m.openMenu('set')")
    st('bag',"m.openMenu('bag')");st('closed',"m.closeMenu();m.leaveCar()");st('phone',"m.phone.open?.()");st('shop',"m.phone.close?.();m.S().money=9e3;m.enterShop();for(let i=0;i<20;i++)m.tick(.03)");pg.wait_for_timeout(1500);st('shop2','')
    b.close()
    # a file that does not arrive
    b=p.chromium.launch(args=ARGS);pg=b.new_page();pg.route('**/index.html*',ix);pg.route(re.compile('^https://'),lambda r:r.abort());pg.route('**/src/city.js*',lambda r:r.abort());pg.goto(f'http://127.0.0.1:{run.P}/index.html');pg.wait_for_timeout(5000);print(pg.evaluate("[lead.textContent,play.textContent,play.disabled]"));b.close()
