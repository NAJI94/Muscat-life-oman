// The parts of playing together that are about owning and doing: houses, buying, gifts, races and missions. together.js holds the line and the page; this file only fills it.
import {KINDS,aim,road,prize} from './party.js';import {SPOTS} from './jobs.js';
const NOG={few:'تحتاج لاعب ثاني ينضم لك أول',full:'اكتمل العدد',began:'بدأوا قبلك',gone:'انتهت قبل ما تنضم',in:'أنت داخل وحدة الحين',many:'فيه ثلاث شغالة. انضم لوحدة منها',wait:'لحظة، وجرّب مرة ثانية'},OFF={few:'توقفت، ما بقى فيها عدد كافي',late:'خلص الوقت','':'انلغت'};
export function createPlay(A,T){const{G,P,$,esc,toast}=A,games=new Map;let mine=null,now0=null,t0=0,cd='',till=300,busy=false,el=null,home=null;
  const nm=u=>u===T.me()?'أنت':T.people.all.get(u)?.n||'لاعب',f=n=>A.fmt(n),here=()=>{const s=P.car?P.car.s:P;return[0,s.x,0,s.z,0,0,0]},left=()=>mine?.st==='run'?mine.start-T.now():0,K=()=>KINDS[mine.kind];
  const count=s=>{if(s===cd)return;cd=s;if(!el){el=document.createElement('div');el.id='onCd';el.setAttribute('aria-live','assertive');A.host.append(el)}el.hidden=!s;el.textContent=s;if(s){el.classList.remove('go');void el.offsetWidth;el.classList.add('go');A.tick()}};
  const guide=force=>{const a=mine&&aim(mine,T.me(),here()),i=a?a.i:-1;if(!force&&i===(now0?.i??-1)){now0=a;return}const was=now0;now0=a;if(a)A.goal({x:SPOTS[i][1],z:SPOTS[i][2]},mine.kind==='race'&&mine.st==='run'?14:9);else if(was)A.goal(null)};
  const drop=()=>{mine=null;now0=null;count('');A.goal(null)};
  /** how he stands in the race: those further on, or nearer to the same place, are ahead */
  const rank=()=>{const at=(u,p)=>{const i=mine.n[u]||0,s=SPOTS[mine.pts[i]];return[i,p&&s?-Math.hypot(p[1]-s[1],p[3]-s[2]):0]},m=at(T.me(),here());let r=1;for(const u of mine.who)if(u!==T.me()){const q=at(u,T.people.where(u));if(mine.res.includes(u)||q[0]>m[0]||q[0]===m[0]&&q[1]>m[1])r++}return r};
  function msg(m){if(m.no)return toast(NOG[m.no]||'ما نفع. جرّب مرة ثانية');
    if(m.off!==undefined){const g=games.get(m.off);games.delete(m.off);if(mine&&g&&mine.id===m.off){drop();if(m.why!=='end')toast(`${KINDS[g.kind].n}: ${OFF[m.why]??'انتهت'}`,5000)}return}
    const g=m.g;if(!g||!Object.hasOwn(KINDS,g.kind)||!Array.isArray(g.pts)||![g.meet,...g.pts].every(i=>SPOTS[i]))return;const me=T.me(),was=mine,in0=g.who.includes(me);games.set(g.id,g);
    if(!in0){if(was?.id===g.id)drop();if(m.new)toast(`${nm(g.host)} يبا يسوي «${KINDS[g.kind].n}». انضم من صفحة اللاعبين`,6000);return}
    mine=g;T.endJob();if(!was||was.id!==g.id){guide(true);return}if(was.st!==g.st){guide(true);if(g.st==='meet')toast(`${K().n}: تجمّعوا عند ${SPOTS[g.meet][0]}`,6000);if(g.st==='run')A.tick();return}
    if((g.n[me]||0)>(was.n[me]||0)||g.k>was.k||g.done.filter(Boolean).length>was.done.filter(Boolean).length)A.tick();if(g.kind==='race'&&g.res.includes(me)&&!was.res.includes(me))toast(`وصلت! مركزك ${g.res.indexOf(me)+1}. نتريّا الباقين`,5000);guide(true)}
  function paid(m){T.money(m);const n=KINDS[m.kind]?.n||'';if(m.kind==='race'&&!m.at)return toast('انتهى السباق قبل ما توصل. الجاية أحسن',5000);if(m.cap)return toast(`${n}: كفو! وصلت حد الدخل اليوم`,5000);A.got(m.kind==='race'?`المركز ${m.at} من ${m.of}`:`${n}: كفو عليكم`,`+${f(m.pay)} ر.ع`,m.kind==='race'?'🏁':'🤝')}
  /* ---------- houses ---------- */
  const setHome=h=>{const a=JSON.stringify([home?.key,home?.how]),b=JSON.stringify([h?.key,h?.how]);home=h||null;if(a!==b)A.home(home)};
  const TOLD={sold:n=>`${n} باع البيت. اختر سكن ثاني`,ask:n=>`${n} يبا يسكن معك. الرد من صفحة اللاعبين`,yes:n=>`صرت ساكن مع ${n}`,out:n=>`ما عدت ساكن مع ${n}`,admin:()=>'الإدارة رجّعت البيت، ورجعت لصاحبه فلوسه'};
  async function told(m){if(m.k==='cash'){T.money(m);return A.got(`هدية من ${esc(m.n)}`,`+${f(m.c)} ر.ع`,'🎁')}if(TOLD[m.why])toast(TOLD[m.why](String(m.n||'')),6000);T.money(m);const r=await ask({a:'mine'});if(!r.no)T.redraw()}
  async function ask(o){const r=await T.net.ask('house',o);if(!r.no){T.money(r);if('home'in r)setHome(r.home)}return r}
  const act=async(o,ok)=>{if(busy)return;busy=true;const r=await ask(o);busy=false;if(r.no)toast(T.why(r),5000);else if(ok)ok(r);return r};
  /** the page of one house on the map */
  async function card(b){const i=A.houseOf(b);A.panel(`<h2>${i.title}</h2><p>لحظة…</p><div class="row"><button class="dk" data-a="close">رجوع</button></div>`,{});const r=await ask({a:'see',key:i.key});if(!$('#pane h2')||A.menu()===false)return;
    if(r.no)return A.panel(`<h2>${i.title}</h2><p>${r.no==='nohome'?'هذا البيت مب للبيع في الأون لاين':esc(T.why(r))}</p><div class="row"><button class="dk" data-a="close">رجوع</button></div>`,{});
    const h=r.home,my=h?.key===i.key,own=my&&h.how!=='mate',L=[],say=t=>()=>{A.win();A.close();toast(t,4600)};
    if(my)L.push(A.row(own?'بيتك':`ساكن مع ${esc(h.owner)}`,own?h.left?`باقي ${h.left} قسط، كل يوم ${f(h.step)} ر.ع`:'مدفوع كامل':'','',''),A.row(own?'بيع البيت':'اطلع من السكن',own?`يرجع لك ${f(Math.round(h.paid*.9))} ر.ع`:'','',''));
    else if(r.taken)L.push(A.row(`صاحبه ${esc(r.owner)}`,r.n>=3?'السكن مكتمل':`معه ${r.n} من 3 ساكنين`,'',''));
    const can=!r.taken&&!(h&&h.key&&h.how!=='mate'),pay=can?[[`اشتره كامل · ${f(r.price)} ر.ع`,'buy',r.cash<r.price],[`أقساط · مقدّم ${f(r.plan.down)}`,'plan',r.cash<r.plan.down]]:[];
    A.panel(`<h2>${i.title}</h2><p>${i.sub}${r.taken||my?'':' · فاضي'}</p>${L.length?`<div class="list">${L.join('')}</div>`:''}${can?`<p>الأقساط ${f(r.plan.step)} ر.ع كل يوم، بدون زيادة. بيت واحد لكل لاعب.</p>`:!my&&!r.taken?'<p>عندك بيت. بيعه أول إذا تبا هذا.</p>':''}<p style="margin-top:10px">رصيدك ${f(r.cash)} ر.ع</p><div class="row">${pay.map(([t,a,no])=>`<button data-a="${a}"${no?' disabled':''}>${t}</button>`).join('')}${own?'<button data-a="sell">بيعه</button>':my?'<button data-a="leave">اطلع من السكن</button>':r.taken&&r.n<3&&!r.asked&&!(h?.key&&h.how!=='mate')?'<button data-a="ask">اطلب تسكن معه</button>':''}<button data-a="way">دلّني عليه</button><button class="dk" data-a="close">رجوع</button></div>${r.asked?'<p>طلبك وصله. نتريّا رده.</p>':''}`,
      {buy:()=>act({a:'buy',key:i.key},say('مبروك البيت الجديد!')),plan:()=>act({a:'buy',key:i.key,plan:true},say('مبروك! وأول قسط باكر')),sell:()=>sure(()=>card(b)),leave:()=>act({a:'leave'},say('طلعت من السكن')),ask:()=>act({a:'ask',key:i.key},say(`انرسل طلبك إلى ${r.owner}`)),way:()=>A.way(i.gate)},'')}
  const sure=back=>A.panel(`<h2>تبيع بيتك؟</h2><p>يرجع لك ${f(Math.round(home.paid*.9))} ر.ع، واللي ساكنين معك يطلعون.</p><div class="row"><button data-a="y">بيعه</button><button class="dk" data-a="n">رجوع</button></div>`,{y:()=>act({a:'sell'},r=>{A.win();A.close();toast(`انباع البيت +${f(r.back)} ر.ع`)}),n:back});
  /* ---------- buying ---------- */
  async function buy(o){if(busy)return false;busy=true;const r=await T.net.ask('buy',o);busy=false;if(r.no){toast(T.why(r),4600);return false}T.money(r);return true}
  /* ---------- the page of the players ---------- */
  const alone=()=>!T.people.size,btn=(k,t,u='',c='')=>`<button ${c?`class="${c}" `:''}data-on="${k}"${u!==''?` data-u="${esc(u)}"`:''}>${t}</button>`;
  function games_(){const o=[],item=(b,s,x)=>`<div class="item"><div><b>${b}</b><small>${s}</small></div><span class="two">${x}</span></div>`;
    if(mine){const a=now0,s=mine.st==='open'?`معك: ${mine.who.map(u=>esc(nm(u))).join('، ')}`:a?`${a.t} · ${SPOTS[a.i][0]}`:'نتريّا الباقين';o.push(item(K().n,s,btn('gx','اطلع','','ghost2')+(mine.st==='open'&&mine.host===T.me()?`<button data-on="gg"${mine.who.length<K().min?' disabled':''}>ابدأ</button>`:'')))}
    else{for(const g of games.values())if(g.st==='open'){const k=KINDS[g.kind],full=g.who.length>=k.max;o.push(item(`${k.n} مع ${esc(nm(g.host))}`,`${k.d} · ${g.who.length} من ${k.max}`,full?'':btn('gi','انضم',String(g.id))))}
      for(const[k,q]of Object.entries(KINDS))o.push(item(q.n,`${q.d} <span class="nw">· من ${q.min} إلى ${q.max} لاعبين</span>`,`<button data-on="gn" data-u="${k}"${alone()?' disabled':''}>سوّها</button>`))}
    return`<h2 class="onh">نلعب مع بعض</h2>${alone()&&!mine?'<p>تفتح لما يدخل لاعب ثاني.</p>':''}<div class="list">${o.join('')}</div>`}
  function home_(){const h=home,I=(b,s,x)=>`<div class="item"><div><b>${b}</b><small>${s}</small></div><span class="onb">${x}</span></div>`;let o='';
    if(!h?.key)o=I('ما عندك بيت هني',h?.asked?`طلبك عند ${esc(h.owner)}`:'اختر بيت من الخريطة، أو اسكن مع لاعب',(h?.asked?btn('hl','اسحب الطلب','','ghost2'):'')+btn('hm','افتح الخريطة'));
    else{const own=h.how!=='mate';o=I(own?'بيتك':`بيت ${esc(h.owner)}`,own?h.left?`باقي ${h.left} قسط، كل يوم ${f(h.step)} ر.ع`:'ملكك':'ساكن معه',btn('hw','دلّني')+(own?btn('hs','بيعه','','ghost2'):btn('hl','اطلع من السكن','','ghost2')));for(const q of h.ask||[])o+=I(esc(q.n),'يبا يسكن معك',btn('hn','لا',q.u,'ghost2')+btn('hy','وافق',q.u));if(own)for(const q of h.mates)o+=I(esc(q.n),'ساكن معك',btn('ho','طلّعه',q.u,'ghost2'))}
    return`<h2 class="onh">السكن</h2><div class="list">${o}</div>`}
  function click(d,b){const u=d.u,s=m=>T.net.send({k:'g',...m});if((d.on==='gn'||d.on==='gi')&&G.mode==='home')return toast('اطلع من البيت أول'),true;switch(d.on){
    case'gn':s({a:'new',t:u});break;case'gi':s({a:'in',id:+u});break;case'gx':s({a:'out'});break;case'gg':s({a:'go'});break;
    case'hm':A.map();break;case'hw':{const g=A.gate();if(g)A.way(g);break}case'hs':sure(()=>A.open());break;case'hl':act({a:'leave'},()=>T.redraw());break;case'hy':act({a:'yes',u},()=>T.redraw());break;case'hn':act({a:'no',u},()=>T.redraw());break;case'ho':act({a:'out',u},()=>T.redraw());break;
    case'gift':{const n=T.people.all.get(u)?.n||'';A.panel(`<h2>هدية إلى ${esc(n)}</h2><p>من رصيدك في الأون لاين، ولين 500 ر.ع في اليوم.</p><div class="row">${[50,100,200,500].map(v=>`<button data-a="g${v}">${v} ر.ع</button>`).join('')}<button class="dk" data-a="n">رجوع</button></div>`,{...Object.fromEntries([50,100,200,500].map(v=>['g'+v,async()=>{if(busy)return;busy=true;const r=await T.net.ask('gift',{u,n:v});busy=false;if(r.no)return toast(T.why(r),4600);T.money(r);toast(`وصلت هديتك إلى ${r.n}`);A.open()}])),n:()=>A.open()});break}
    default:return false}return true}
  return{get housemates(){return[home?.ou,...(home?.mates||[]).map(q=>q.u)]},msg,paid,told,card,buy,click,games:games_,house:home_,get mine(){return mine},get home(){return home},list:games,
    hi(L,h){games.clear();const was=mine;mine=null;now0=null;for(const g of L||[])games.set(g.id,g);for(const g of games.values())if(g.who.includes(T.me()))msg({g});if(was&&!mine){A.goal(null);count('')}},
    enter(h){home=null;setHome(h);if(!h?.key)A.home(null);home=h||null;till=300},end(){if(mine)drop();games.clear();home=null;count('')},
    /** what the line under the clock says */
    goal(){if(!mine)return null;const l=left();if(l>0)return{t:K().n,x:`يبدأ بعد ${Math.ceil(l/1000)}`};if(mine.st==='open')return{t:K().n,x:`نتريّا اللاعبين · ${mine.who.length} من ${K().max}`};const a=now0;if(!a)return{t:K().n,x:'نتريّا الباقين'};return{t:K().n+(mine.kind==='race'&&mine.st==='run'?` · مركزك ${rank()}`:''),x:`${a.t} · ${SPOTS[a.i][0]}`,m:1,i:a.i}},
    update(dt){if((till-=dt)<0){till=300;if(A.shops())T.net.ask('till').then(r=>{if(r.no)return;T.money(r);if(r.got)toast(`دخل محلاتك +${f(r.got)} ر.ع`)})}if(!mine)return;const l=left();count(l>0&&l<=5000?String(Math.ceil(l/1000)):l<=0&&l>-900&&mine.st==='run'?'يالله!':'');
      if(l>0&&P.car){const s=P.car.s;s.vx=s.vz=0;if('fwd'in s)s.fwd=0}if((t0-=dt)<0){t0=.6;guide()}}}}
