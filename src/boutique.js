// The clothes shop and the wardrobe: racks of garments, and the player's own figure trying each on before paying.
import {SHELF,PIECES,PNAME,BOTS,SHOES,SHYS,onShelf,isTop,topOnly,choose,parts,pieceOf,base} from './clothes.js';
// a small drawing of the cloth itself for the card, no 3D needed
export function swatch(l){const a=l.robe,b=l.p1||a,t=l.trim||b,k=l.pat,lg='linear-gradient',rp='repeating-linear-gradient';
  if(k==='pin')return`${rp}(90deg,${b} 0 1.5px,${a} 1.5px 8px)`;if(k==='wide')return`${rp}(90deg,${b} 0 8px,${a} 8px 16px)`;if(k==='rows')return`${rp}(0deg,${b} 0 7px,${a} 7px 14px)`;
  if(k==='plaid')return`${rp}(90deg,${b}88 0 8px,transparent 8px 20px),${rp}(0deg,${b}88 0 8px,transparent 8px 20px),${lg}(${a},${a})`;if(k==='gingham')return`${rp}(90deg,${b}77 0 5px,transparent 5px 10px),${rp}(0deg,${b}77 0 5px,transparent 5px 10px),${lg}(${a},${a})`;
  if(k==='band')return`${lg}(${a} 0 38%,${t} 38% 42%,${b} 42% 62%,${t} 62% 66%,${a} 66%)`;if(k==='raglan')return`${lg}(90deg,${b} 0 24%,${a} 24% 76%,${b} 76%)`;if(k==='side')return`${lg}(90deg,${a} 0 12%,${b} 12% 22%,${a} 22% 78%,${b} 78% 88%,${a} 88%)`;
  if(k==='dots')return`radial-gradient(circle,${b} 26%,transparent 30%) 0 0/9px 9px,${lg}(${a},${a})`;if(k==='floral')return`radial-gradient(circle,${t} 14%,${b} 16% 36%,transparent 40%) 0 0/16px 16px,radial-gradient(circle,${b} 24%,transparent 28%) 8px 8px/16px 16px,${lg}(${a},${a})`;
  if(k==='ombre')return`${lg}(${a} 20%,${b} 90%)`;if(k==='two')return`${lg}(${a} 0 48%,${b} 48%)`;if(k==='open'||k==='bisht'){const[o,i]=k==='open'?[a,b]:[b,a];return`${lg}(90deg,${o} 0 30%,${t} 30% 35%,${i} 35% 65%,${t} 65% 70%,${o} 70%)`}
  if(k==='dhofar')return`${rp}(0deg,${a} 0 11px,${b} 11px 17px)`;if(k==='embr')return`${lg}(0deg,${t} 0 22%,${a} 22%)`;if(l.trad)return`radial-gradient(circle,${t} 20%,transparent 24%) 0 0/9px 9px,${lg}(${a},${a})`;
  if(l.pants)return`${lg}(${a} 0 58%,${l.pants} 58%)`;if(l.trim)return`${lg}(90deg,${a} 0 44%,${t} 44% 56%,${a} 56%)`;return a}
/* api: {panel,wear():{set,top,bot,shoe,shy,head,list,pcs},heads,f,money():n,spend(n,w),put(r,gained),ownHeads():[],figure(cv,r),turn(cv,a),fmt} */
export function createBoutique(A){let mode='mall',shelf='',now=null,yaw=.35;const $=s=>document.querySelector(s),sx=()=>A.f()?'f':'m',names={mall:'محل الملابس · سيتي سنتر',tailor:'خياط دشاديش وعبايات',own:'خزانتي'};
  const has=id=>{const w=A.wear();return w.pcs.includes(id)||(id[0]==='p'||id[0]==='t')&&w.list.includes(id.slice(2))};
  const worn=()=>{const w=A.wear();return{top:w.top,bot:w.bot,shoe:w.shoe,shy:w.shy,head:w.head}};
  // the cards of one shelf: [action, name, price, drawing]
  function cards(){const w=A.wear(),f=A.f(),s=sx(),own=mode==='own',O=[],dot=c=>`radial-gradient(circle,${c} 24%,transparent 28%) 0 0/9px 9px,linear-gradient(#f7f3ea,#f7f3ea)`;
    if(shelf==='hat'){const o=A.ownHeads();for(const k in A.heads){if(own?!o.includes(k):mode==='mall'?k!=='cap'&&k!=='none':k==='cap')continue;const[n,p,l]=A.heads[k];O.push(['h:'+k,n,p&&!o.includes(k)?p:0,l.massar?`radial-gradient(circle,#f0e6d2 18%,transparent 22%) 0 0/9px 9px,linear-gradient(${l.massar},${l.massar})`:l.capC||(l.stitch?dot(l.stitch):'#f7f3ea')])}return O}
    const push=(id,bg)=>{const q=pieceOf(f,id),h=has(id);if(!own||h)O.push([id,q[0],h?0:q[1],bg])};
    if(shelf==='top')for(const k in w.set){const l=w.set[k][2];if(isTop(f,l))push('p:'+k,swatch({...l,pants:undefined,pat:l.pat==='two'?undefined:l.pat,trim:l.pat==='two'?undefined:l.trim}))}
    else if(shelf==='bot'||shelf==='short')for(const k in BOTS[s]){const l=BOTS[s][k][2];if(!!l.sh===(shelf==='short'))push('b:'+k,l.pants||l.p1)}
    else if(shelf==='shoe')for(const k in SHOES[s]){const[t,c,b]=SHOES[s][k][2];push('f:'+k,t==='sandal'?`linear-gradient(35deg,#e9d9bd 0 34%,${c} 34% 66%,#e9d9bd 66%)`:t==='sneaker'?`linear-gradient(0deg,${b||'#f2f0ea'} 0 24%,${c} 24%)`:`linear-gradient(160deg,${c},#0c0c0e)`)}
    else if(shelf==='shy')for(const k in SHYS)push('y:'+k,SHYS[k][2]);
    else for(const k in w.set)if((shelf==='all'||w.set[k][3]===shelf)&&(!own||w.list.includes(k)))push('t:'+k,swatch(w.set[k][2]));return O}
  function shelves(){const s=sx(),w=A.wear(),S=SHELF[s];if(mode!=='own')return[...onShelf(s,mode).map(k=>[k,S[k]]),...PIECES[mode][s].map(k=>[k,PNAME[s][k]]),...(s==='m'?[['hat','غطاء الراس']]:[])];
    const L=[['all','أطقمي'],...Object.keys(PNAME[s]).map(k=>[k,PNAME[s][k]]),...(s==='m'?[['hat','غطاء الراس']]:[])],k0=shelf,o=L.filter(([k])=>{shelf=k;return cards().length});shelf=k0;return o}
  const on=id=>{const r=now||worn(),c=id[0],k=id.slice(2);return c==='h'?r.head===k:c==='t'?r.top===k&&!r.bot:c==='p'?r.top==='~'+k:c==='b'?r.bot===k:c==='f'?r.shoe===k:r.shy===k};
  const card=([id,n,p,bg])=>`<button class="gc" data-a="${id}" aria-pressed="${on(id)}"><i style="background:${bg}"></i><b>${n}</b><small>${p?A.fmt(p)+' ر.ع':'عندك'}</small></button>`;
  function deal(){const r=now||worn(),f=A.f(),new1=parts(r).filter(id=>!has(id)),o=new1.map(id=>[id,...pieceOf(f,id)]);if(r.head&&!A.ownHeads().includes(r.head)&&A.heads[r.head][1])o.push(['h:'+r.head,A.heads[r.head][0],A.heads[r.head][1]]);const w=worn();return{r,o,sum:o.reduce((a,b)=>a+b[2],0),same:Object.keys(w).every(k=>w[k]===r[k])}}
  function side(){const f=A.f(),d=deal(),ok=A.money()>=d.sum,L=parts(d.r).map(id=>pieceOf(f,id)[0]);if(!f&&d.r.head&&d.r.head!=='none')L.push(A.heads[d.r.head][0]);$('#gInfo').innerHTML=`<b>${L[0]}</b>${L.slice(1).map(n=>`<small>${n}</small>`).join('')}<small>رصيدك ${A.fmt(A.money())} ر.ع</small>`;const b=$('#gBuy');b.disabled=d.same||!ok;b.textContent=d.same?'لابسنه الحين':!ok?`ناقصك ${A.fmt(d.sum-A.money())} ر.ع`:d.sum?`اشترِ والبس · ${A.fmt(d.sum)} ر.ع`:'البسه'}
  const acts=new Proxy({},{get:(_,a)=>()=>{const[c,k]=String(a).split(':');if(c==='s'){shelf=k;grid();for(const b of document.querySelectorAll('.gt button'))b.setAttribute('aria-pressed',b.dataset.a==='s:'+k);return}
    if(c==='buy')return buy();if(!'tpbfyh'.includes(c)||!k)return;const set=A.wear().set,f=A.f();let r=choose(f,{...(now||worn()),list:A.wear().list},c,k);
    // a cap goes with trousers, a kumma or a massar with a dishdasha
    if(!f){const p=!!set[base(r.top)][2].pants;if(c==='h'&&!['cap','none'].includes(k)&&p)r={...r,top:A.wear().list.find(x=>!set[x][2].pants)||'d_white',bot:''};else if(c!=='h'&&p&&!['cap','none'].includes(r.head))r.head='none'}
    now=r;marks();show();side()}});
  const marks=()=>{for(const b of document.querySelectorAll('.gc'))b.setAttribute('aria-pressed',on(b.dataset.a))};
  function buy(){const d=deal();if(d.same||(d.sum&&!A.spend(d.sum,'مبروك الملبس!')))return;A.put(d.r,d.o.map(q=>q[0]));now=null;const y=$('#gGrid').scrollTop;grid();$('#gGrid').scrollTop=y;side();show()}
  const grid=()=>{const L=cards();$('#gGrid').innerHTML=L.length?L.map(card).join(''):'<p>ما عندك من هذا النوع. محل الملابس في سيتي سنتر، والدشاديش والعبايات عند الخياط.</p>';$('#gGrid').scrollTop=0};
  const show=()=>A.figure($('#gFig'),now||worn(),()=>yaw);
  return{open(m){mode=m;now=null;yaw=.35;const L=shelves();shelf=L[0][0];A.panel(`<div class="gb"><div class="gs"><canvas id="gFig" width="300" height="480" aria-label="شكلك باللبس"></canvas><div class="gi"><div id="gInfo"></div><button id="gBuy" data-a="buy"></button><button class="gx" data-a="close">خلاص</button></div></div><div class="gm"><h2>${names[m]}</h2><div class="gt" role="group">${L.map(([k,l])=>`<button data-a="s:${k}" aria-pressed="${k===shelf}">${l}</button>`).join('')}</div><div id="gGrid"></div></div></div>`,acts);grid();side();show();
      const c=$('#gFig');let x=null;c.onpointerdown=e=>{x=e.clientX;c.setPointerCapture?.(e.pointerId)};c.onpointermove=e=>{if(x===null)return;yaw+=(e.clientX-x)*.014;x=e.clientX;A.turn(c,yaw)};c.onpointerup=c.onpointercancel=()=>x=null},
    count:m=>{const w=A.wear(),s=sx(),q=onShelf(s,m),P=PIECES[m][s];return Object.values(w.set).filter(x=>q.includes(x[3])).length+(P.includes('top')?Object.values(w.set).filter(x=>isTop(A.f(),x[2])).length+Object.keys(BOTS[s]).length:0)+Object.keys(SHOES[s]).length+(P.includes('shy')?Object.keys(SHYS).length:0)},state:()=>({mode,shelf,now}),deal}}
