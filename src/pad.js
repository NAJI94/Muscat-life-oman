// Game controllers: Xbox, PlayStation 3/4/5 and generic USB/Bluetooth pads through the browser's Gamepad API.
const DEAD=.16,KEY='muscat-life-pad';
// button order of the standard layout
const STD={a:0,b:1,x:2,y:3,lb:4,rb:5,lt:6,rt:7,back:8,start:9,ls:10,rs:11,up:12,down:13,left:14,right:15};
export const STEPS=[['a','الزر السفلي (A أو ✕)'],['b','الزر اليمين (B أو ○)'],['x','الزر اليسار (X أو □)'],['y','الزر العلوي (Y أو △)'],['lb','الزر الخلفي الأيسر العلوي (LB أو L1)'],['rb','الزر الخلفي الأيمن العلوي (RB أو R1)'],['lt','الزناد الأيسر (LT أو L2)'],['rt','الزناد الأيمن (RT أو R2)'],['back','زر الخريطة (Back أو Select)'],['start','زر القائمة (Start)'],['up','السهم فوق'],['down','السهم تحت'],['left','السهم يسار'],['right','السهم يمين'],['cx','حرّك العصا اليمنى إلى اليمين'],['cy','حرّك العصا اليمنى إلى تحت']];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
export function createPad(){
  let maps=load(),prev={},learn=null,used=false,shaken=0;const st={on:false,active:false,ps:false,x:0,y:0,cx:0,cy:0,gas:0,brake:0,held:{},hit:{},name:''};
  const pick=()=>{let best=null;for(const p of navigator.getGamepads?.()||[])if(p&&p.connected&&(!best||p.timestamp>best.timestamp))best=p;return best};
  const axis=v=>{const a=Math.abs(v||0);return a<DEAD?0:Math.sign(v)*(a-DEAD)/(1-DEAD)};
  // a source is a button number, or {a:axis,s:sign,r:rest} for triggers and arrows that report as axes
  const read=(p,m)=>{if(m===undefined||m===null)return 0;if(typeof m==='number'){const b=p.buttons[m];return b?Math.max(b.value,b.pressed?1:0):0}const v=p.axes[m.a];return v===undefined?0:Math.max(0,Math.min(1,(v-m.r)*m.s/Math.max(.5,Math.abs(m.s-m.r))))};
  const poll=()=>{const p=pick();st.hit={};if(!p){st.on=st.active=false;st.x=st.y=st.cx=st.cy=st.gas=st.brake=0;st.held={};prev={};return st}
    st.on=true;st.name=p.id;st.ps=/054c|playstation|dualshock|dualsense|wireless controller|sony/i.test(p.id);const own=maps[p.id],m=own||STD;st.known=!!own||p.mapping==='standard';
    if(learn){teach(p);st.x=st.y=st.cx=st.cy=st.gas=st.brake=0;st.held={};return st}
    st.x=axis(p.axes[0]);st.y=-axis(p.axes[1]);const c=own?[m.cx,m.cy]:[{a:2,s:1},{a:3,s:1}];st.cx=c[0]?axis(p.axes[c[0].a])*c[0].s:0;st.cy=c[1]?axis(p.axes[c[1].a])*c[1].s:0;
    const h={};for(const k in STD)h[k]=read(p,m[k]);st.gas=h.rt>.06?h.rt:0;st.brake=h.lt>.06?h.lt:0;for(const k in h){const d=h[k]>.5;st.hit[k]=d&&!prev[k];h[k]=d}
    // the left stick doubles as arrows in menus
    for(const[k,v]of[['nu',st.y>.6],['nd',st.y<-.6],['nl',st.x<-.6],['nr',st.x>.6]]){st.hit[k]=v&&!prev[k];h[k]=v}prev=st.held=h;
    if(st.x||st.y||st.cx||st.cy||Object.values(h).some(Boolean)){used=true;st.active=true}return st};
  function teach(p){const L=learn;if(!L.rest){L.rest=[...p.axes];L.wait=true}const down=p.buttons.findIndex(b=>b.pressed||b.value>.6),ax=p.axes.findIndex((v,i)=>Math.abs(v-L.rest[i])>.6);if(L.wait){if(down<0&&ax<0)L.wait=false;return}
    const k=STEPS[L.i][0],stick=k==='cx'||k==='cy';let src=null;if(ax>=0&&(stick||down<0))src={a:ax,s:Math.sign(p.axes[ax]-L.rest[ax]),r:stick?0:L.rest[ax]};else if(down>=0&&!stick)src=down;if(src===null)return;save(p,k,src)}
  function save(p,k,src){const L=learn;if(src!==null)L.map[k]=src;L.wait=true;if(++L.i>=STEPS.length){maps[p.id]={...L.map,ls:L.map.ls??10,rs:L.map.rs??11};try{localStorage.setItem(KEY,JSON.stringify(maps))}catch{}learn=null;L.done?.(true)}else L.step?.(STEPS[L.i][1],L.i)}
  return{st,poll,steps:STEPS.length,get learning(){return!!learn},
    learn(step,done){learn={i:0,map:{},step,done};step(STEPS[0][1],0)},skip(){const p=pick();if(learn&&p)save(p,STEPS[learn.i][0],null)},cancel(){learn=null},reset(){const p=pick();if(p){delete maps[p.id];try{localStorage.setItem(KEY,JSON.stringify(maps))}catch{}}},idle(){st.active=false},
    rumble(k){const n=performance.now();if(n-shaken<90)return;shaken=n;const p=used&&pick(),a=p&&p.vibrationActuator;a?.playEffect?.('dual-rumble',{duration:90+k*260,strongMagnitude:Math.min(1,k*1.4),weakMagnitude:Math.min(1,k)})?.catch?.(()=>{})}};
}
// ---- menus with a controller ----
// everything that can be chosen on a page, in reading order
export const choices=root=>[...root.querySelectorAll('button,input,textarea,select,a[href],summary,.mv canvas')].filter(e=>!e.disabled&&e.type!=='color'&&e.offsetParent!==null&&!e.closest('.osm,.mvb'));
const tag=e=>JSON.stringify([e.tagName,e.id,{...e.dataset},e.dataset&&Object.keys(e.dataset).length||e.id?'':e.textContent.slice(0,40)]),mem=new WeakMap;
const show=e=>{e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})};
// pages redraw themselves after a choice; the highlight goes back to the same control, or to what now stands in its place
export function keepFocus(root){const cur=document.activeElement,L=choices(root);if(!L.length)return null;if(L.includes(cur)){const r=cur.getBoundingClientRect();mem.set(root,{t:tag(cur),x:r.left+r.width/2,y:r.top+r.height/2});return cur}
  const m=mem.get(root);let e=null;if(m){e=L.find(q=>tag(q)===m.t);if(!e){let d=1e9;for(const q of L){const r=q.getBoundingClientRect(),v=Math.hypot(r.left+r.width/2-m.x,(r.top+r.height/2-m.y)*2);if(v<d){d=v;e=q}}}}e??=L.find(q=>q.id==='play')||L.find(q=>q.matches('.mv canvas'))||L.find(q=>q.getAttribute('aria-selected')==='true')||L[0];show(e);return e}
export const forget=root=>mem.delete(root);
// moves the highlight: dir is [dx,dy]. False when nothing lies that way
// a list that scrolls is walked to its end before the buttons outside it
const scroller=(e,root)=>{for(let n=e.parentElement;n&&n!==root.parentElement;n=n.parentElement)if(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY))return n;return null};
export function moveFocus(root,dir){const L=choices(root);if(!L.length)return false;const cur=document.activeElement;if(!L.includes(cur)){keepFocus(root);return true}
  const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;let best=null,bd=1e9;const box=dir[1]?scroller(cur,root):null;for(const e of L){if(e===cur)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let u,v;
    if(dir[0]){u=dir[0]>0?Math.max(r.left-c.right,(x-cx)*.3):Math.max(c.left-r.right,(cx-x)*.3);if((x-cx)*dir[0]<6)continue;v=Math.max(0,r.top-c.bottom,c.top-r.bottom);if(v>c.height*.9)continue;v+=Math.abs(y-cy)*.4}
    else{u=dir[1]>0?Math.max(r.top-c.bottom,(y-cy)*.3):Math.max(c.top-r.bottom,(cy-y)*.3);if((y-cy)*dir[1]<6)continue;v=Math.max(0,r.left-c.right,c.left-r.right)+Math.abs(x-cx)*.25}
    const d=u+v*1.6+(box&&!box.contains(e)?4e3:0);if(d<bd){bd=d;best=e}}if(!best)return false;show(best);return true}
// letters for a controller: opens over the page when a text box is chosen
const SETS={ع:['ضصثقفغعهخحجد','شسيبلاتنمكطذ','ئءؤرىةوزظأإآ'],A:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],a:['qwertyuiop','asdfghjkl','zxcvbnm'],'1':['1234567890','-_.@!?#+*','،؛:()/=&%']};
export function createKeys(){const el=document.createElement('section');el.id='osk';el.hidden=true;document.body.append(el);let to=null,set='ع';
  const draw=()=>{const v=to.type==='password'?'•'.repeat(to.value.length):to.value;el.innerHTML=`<div class="kb"><p dir="auto"></p>${SETS[set].map(r=>`<div>${[...r].map(c=>`<button data-c="${c==='&'?'&amp;':c}">${c}</button>`).join('')}</div>`).join('')}<div class="fn">${Object.keys(SETS).map(k=>`<button data-set="${k}" aria-pressed="${k===set}">${{ع:'عربي',A:'ABC',a:'abc','1':'123'}[k]}</button>`).join('')}<button data-c=" " class="sp">مسافة</button><button data-del="1">امسح</button><button data-ok="1" class="ok">تم</button></div></div>`;el.querySelector('p').textContent=v||to.placeholder||'اكتب هنا'};
  const type=v=>{const m=to.maxLength;if(m>0&&v.length>m)return;to.value=v;to.dispatchEvent(new Event('input',{bubbles:true}));draw()},close=()=>{el.hidden=true;const t=to;to=null;t?.dispatchEvent(new Event('change',{bubbles:true}));t?.isConnected&&t.focus()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!to)return;const d=b.dataset;if(d.set){set=d.set;draw()}else if(d.del)type(to.value.slice(0,-1));else if(d.ok)close();else type(to.value+d.c)});
  return{el,get on(){return!el.hidden},open(i){to=i;set=i.inputMode==='numeric'?'1':i.type==='password'||i.id==='plL'?'a':'ع';forget(el);el.hidden=false;draw()},close,del(){to&&type(to.value.slice(0,-1))}}}
