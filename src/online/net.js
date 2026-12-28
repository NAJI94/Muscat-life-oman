// The line to the server: asks for a seat, keeps the connection, and comes back by itself when it drops. No drawing and no game rules here.
export const SERVER='https://muscat-life-online.omani-naji.workers.dev';
const NO={login:'انتهت الجلسة. ارجع ادخل بحسابك',record:'حسابك ما وصل السيرفر بعد. جرّب بعد شوي',ban:'هذا الحساب موقوف من الإدارة',stop:'الأون لاين موقوف على حسابك من الإدارة',kick:'طلعتك الإدارة. ترجع بعد 10 دقايق',debt:'دينك وصل الحد. سدد منه من صفحة الأون لاين عشان ترجع',full:'المجموعة ممتلئة. جرّب بعد شوي',gone:'ما لقينا هذي المجموعة',shut:'الأون لاين مغلق الحين',net:'تعذّر الاتصال. تأكد من النت وجرّب',server:'السيرفر مشغول. جرّب بعد شوي',who:'ما لقينا لاعب بهذا الاسم. لازم يكون دخل الأون لاين مرة',self:'هذا اسمك أنت',already:'هو من أصحابك',many:'وصلت الحد. جرّب باكر',limit:'وصلت حد اليوم للسداد، أو رصيدك ما يكفي',nodebt:'ما عليك دين'};
/** everything the server of playing together keeps about a player; ok as well when it never saw him */
export async function wipeOnline(bearer,server=SERVER){try{const r=await fetch(server+'/erase',{method:'POST',headers:{authorization:'Bearer '+await bearer(),'content-type':'application/json'},body:'{}'});return await r.json()}catch{return{no:'net'}}}
export const why=j=>j.no==='shut'&&j.note?`${NO.shut}: ${j.note}`:NO[j.no]||NO.server;
export function createNet({bearer,on,server=SERVER,Socket=globalThis.WebSocket,wait=(f,t)=>setTimeout(f,t),now=()=>performance.now()}){let ws=null,live=false,tries=0,turn=0,lost=0,back=0;
  async function ask(path,b={}){let r;try{r=await fetch(server+'/'+path,{method:'POST',headers:{authorization:'Bearer '+await bearer(),'content-type':'application/json'},body:JSON.stringify(b)})}catch(e){return{no:/TOKEN|USER|REFRESH/.test(e?.code||'')?'login':'net'}}try{return await r.json()}catch{return{no:'server'}}}
  function open(j,my){return new Promise(done=>{let s;try{s=new Socket(`${server.replace(/^http/,'ws')}/ws?r=${j.room}&t=${j.t}`)}catch{return done(false)}let hi=0;ws=s;const t=wait(()=>{if(!hi){try{s.close()}catch{}done(false)}},9000);
    s.onmessage=e=>{if(s!==ws||my!==turn)return;let m;try{m=JSON.parse(e.data)}catch{return}if(!m||typeof m!=='object')return;if(m.k==='hi'){hi=1;clearTimeout(t);live=true;tries=0;lost=0;on.message(m);return done(true)}if(hi)on.message(m)};
    s.onclose=e=>{if(s!==ws||my!==turn)return;live=false;if(!hi){clearTimeout(t);return done(false)}if([4001,4003,4004,4005].includes(e.code)){turn++;ws=null;return on.end(e.code===4001?'فتحت حسابك من جهاز ثاني':e.code===4003?NO.kick:e.code===4005?NO.debt:NO.stop)}again()};s.onerror=()=>{}})}
  // two minutes of trying: that is how long the seat is kept
  function again(){if(back)return;if(!lost){lost=now();on.lost()}if(now()-lost>125000){turn++;ws=null;return on.end('انقطع الاتصال بالأون لاين')}const my=turn;back=1;wait(async()=>{back=0;if(my!==turn)return;const j=await ask('join',{mode:'back'});if(my!==turn)return;if(j.no&&!['net','server','login'].includes(j.no)){turn++;ws=null;return on.end(why(j))}if(j.no||!await open(j,my)){if(my===turn)again()}else on.back(j)},Math.min(8000,700*2**tries++))}
  return{ask,get live(){return live},
    async join(o){const my=++turn;try{ws?.close(1000)}catch{}ws=null;live=false;const j=await ask('join',o);if(my!==turn)return{no:'net'};if(j.no)return j;return await open(j,my)?j:{no:'net'}},
    send(m){if(live&&ws?.readyState===1)try{ws.send(JSON.stringify(m))}catch{}},
    // a phone that slept may hold a line that is long dead
    wake(){if(ws&&live&&ws.readyState>1){live=false;again()}},
    leave(){turn++;live=false;back=0;const s=ws;ws=null;try{s?.close(1000,'bye')}catch{}}}}
