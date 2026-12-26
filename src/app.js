// The game as an installed app: install prompt, files kept on the device, and updates that arrive by themselves.
const BUILD=typeof __BUILD__==='string'?__BUILD__:'',URLV='./version.json',FLAG='muscat-life-files',ua=navigator.userAgent;
export const VERSION=BUILD.split('-')[0]||'تجريبي';
export const platform=/android/i.test(ua)?'android':/iphone|ipad|ipod/i.test(ua)||/macintosh/i.test(ua)&&navigator.maxTouchPoints>1?'ios':'pc';
export const mb=n=>(n/1048576).toFixed(n<1e7?1:0);
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
export function createApp({installed,onChange,onUpdate,onLook,quiet=()=>true,gentle=false}){let prompt=null,ver=null,busy=0,done=0,total=0,told='';const hasSW=!!BUILD&&'serviceWorker'in navigator&&isSecureContext,change=()=>onChange?.();
  if(hasSW)navigator.serviceWorker.register('./sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;change()});addEventListener('appinstalled',()=>{prompt=null;A.installed=true;change();download()});
  async function look(){if(!BUILD)return null;const r=await fetch(`${URLV}?t=${Date.now()}`,{cache:'no-store'});if(!r.ok)return null;const j=await r.json();if(typeof j.id!=='string'||!Array.isArray(j.files))return null;ver=j;return j}
  // fetches every file of a version that is not on the device yet, a few at a time, and drops those of older versions
  // files that come by themselves wait while somebody is playing: the drawing needs the memory and the line
  async function download(quiet1){if(busy||!hasSW||!('caches'in window))return false;busy=1;change();try{const v=ver||await look();if(!v)throw 0;try{await navigator.storage?.persist?.()}catch{}const c=await caches.open('hayat-files'),base=new URL('./',location.href).pathname,have=new Set((await c.keys()).map(r=>new URL(r.url).pathname)),need=v.files.filter(f=>!have.has(base+f[0]));done=0;total=need.reduce((s,f)=>s+f[1],0);change();let bad=0;
      const next=async()=>{for(;;){while(quiet1&&!quiet())await new Promise(r=>setTimeout(r,2500));const f=need.shift();if(!f)return;try{const r=await fetch('./'+f[0]);if(!r.ok)throw 0;await c.put(base+f[0],r)}catch{bad++}done+=f[1];change()}};await Promise.all(gentle?[next(),next()]:[next(),next(),next(),next()]);if(bad)throw 0;
      if(v.id===BUILD){const now=new Set(v.files.map(f=>base+f[0]));for(const r of await c.keys())if(!now.has(new URL(r.url).pathname))await c.delete(r)}set(FLAG,v.id);return true}catch{if(!quiet1)A.error='ما اكتمل التحميل. تأكد من الإنترنت وجرّب مرة ثانية.';return false}finally{busy=0;change()}}
  async function check(byHand){try{const v=await look();if(!v)return byHand?'':null;if(v.id===BUILD){onLook?.('same');return'same'}if(told!==v.id){told=v.id;onUpdate?.(v);if(A.kept||A.installed)download(true)}else if(byHand)onUpdate?.(v);return'new'}catch{onLook?.('offline');return byHand?'offline':null}}
  const A={installed,error:'',hasSW,download,check,get canPrompt(){return!!prompt},get kept(){return!!get(FLAG)},get ready(){return get(FLAG)===BUILD},get busy(){return!!busy},get part(){return total?done/total:0},get size(){return ver?.size||0},
    async install(){if(!prompt)return false;const p=prompt;prompt=null;p.prompt();const r=await p.userChoice.catch(()=>null);change();return r?.outcome==='accepted'},
    // start the new version; the page comes back where the player was
    restart(resume){if(resume)try{sessionStorage.setItem('muscat-life-resume','1')}catch{}location.reload()},
    resumed(){try{const r=sessionStorage.getItem('muscat-life-resume');sessionStorage.removeItem('muscat-life-resume');return!!r}catch{return false}},
    how(){return platform==='ios'?['افتح اللعبة في متصفح Safari.','اضغط زر المشاركة (مربع وفيه سهم فوق).','اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».']:platform==='android'?['افتح اللعبة في متصفح Chrome.','اضغط النقاط الثلاث فوق.','اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».']:['افتح اللعبة في متصفح Edge أو Chrome.','اضغط علامة التثبيت في طرف شريط العنوان، أو من القائمة اختر «تثبيت حياة مسقط».','يطلع لك اختصار على سطح المكتب مثل أي لعبة.']}};
  if(BUILD){look().then(v=>{change();if(v&&v.id===BUILD)onLook?.('same');if(v&&v.id!==BUILD)check();else if(A.kept&&!A.ready)download(true)}).catch(()=>{});setInterval(()=>check(),240e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});addEventListener('online',()=>check())}
  return A}
