from bg import *
import json,sys
w,h=map(int,(sys.argv[1] if len(sys.argv)>1 else '932x430').split('x'))
# every screen the player can open: opens, has content, closes, no exception
with game(w,h,True) as pg:
    er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:260]))
    pg.evaluate("__ML.begin(true)");pg.wait_for_timeout(800)
    r=pg.evaluate("""async()=>{const m=__ML,o=[],bad=[],W=t=>new Promise(r=>setTimeout(r,t));m.S().money=90000;m.S().body.beard=9;const q=s=>document.querySelector(s),vis=s=>{const e=q(s);return !!e&&!e.hidden&&e.getClientRects().length>0};
     const T=async(n,open,ok,close)=>{try{m.card()&&m.pickCard(1);await open();for(let i=0;i<(n==='home'?400:60)&&!ok();i++){await W(50);m.tick(.033)}const g=ok();if(g)o.push(n);else bad.push(n+' did not open, mode '+m.G.mode);await close?.();for(let i=0;i<4;i++)m.tick(.033);if(m.G.mode!=='play'||m.G.paused){bad.push(n+' did not close '+m.G.mode+m.G.paused);m.G.mode='play';m.G.paused=false;for(const s of['#menu','#tune','#deco','#phone'])q(s).hidden=true}}catch(e){bad.push(n+' '+(e.stack||e).slice(0,200));m.G.mode='play';m.G.paused=false;for(const s of['#menu','#tune','#deco','#phone'])q(s).hidden=true}};
     const out=async()=>{q('#tuOut').click();await W(60);if(!q('#tune').hidden)q('#tuOut').click();await W(60)};
     const c=m.G.cars.find(c=>c.mine);await T('workshop',()=>m.enterShop(),()=>vis('#tune')&&q('#tuPane').children.length>0,out);await T('showroom',()=>m.enterSale(),()=>vis('#tune')&&q('#tuPane').children.length>0,out);await T('barber',()=>m.enterSalon(),()=>vis('#tune')&&q('#tuPane button'),out);
     for(const k of['tailor','mall','own'])await T('clothes '+k,()=>m.boutique().open(k),()=>vis('#menu')||vis('#tune'),async()=>{for(const s of['#tabs .x','#menu .x']){const e=q(s);if(e&&vis('#menu')){e.click();break}}if(vis('#menu')){q('#menu').hidden=true;m.G.paused=false}});
     for(const p of['cafe','grill','fish','swahili','halwa','market','pets','omani','grocery','workshop','mall','hotel','clinic','police','college','gym','barber','tailor','courier','wash','garage','showroom','furn','decor','airline','engineer','farm'])await T('place '+p,()=>m.place(p),()=>vis('#menu')&&q('#pane').textContent.trim().length>5,()=>q('#tabs .x')?.click());
     for(const k of['furn','decor'])await T('store '+k,()=>{m.place(k);q('#pane [data-a]').click()},()=>vis('#deco')&&q('#dePane [data-it]'),async()=>{q('#deOut').click();await W(80)});
     await T('home',()=>m.goIn(),()=>m.G.mode==='home'&&m.inn().open,async()=>{m.tick(.05);m.goOut();await W(50)});
     for(const a of['map','set','news','help','garage','work','acc'])await T('menu '+a,()=>{m.openMenu?m.openMenu(a):q('#btnMenu').click()},()=>vis('#menu')&&q('#pane').children.length>0,()=>q('#tabs .x')?.click());
     for(const a of['car','home','bank','msg','call','fam','taxi','food','bag','pets','life','feed'])await T('phone '+a,()=>m.phone.open(a),()=>vis('#phone')&&q('.pb').textContent.length>3,()=>m.phone.close());
     await T('photo',()=>m.studio.open(),()=>m.studio.on,()=>m.studio.close());const dbg=[m.G.mode,m.G.paused,!!m.dlg(),m.cine.on,!!m.AP(),m.BD.on,m.P.down,m.phone.shown,m.chooser.on];await T('choices',()=>{m.chooser.on||m.openPick()},()=>m.chooser.on,()=>m.openPick());return{ok:o.length,bad,dbg}}""");print(json.dumps(r,ensure_ascii=False,indent=0));print(er)
