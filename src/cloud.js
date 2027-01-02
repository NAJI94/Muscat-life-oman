// Accounts and cloud saves over Firebase's REST API (no SDK). Everything is optional: with an empty config the game stays local.
import {carId} from './cars.js';
import cfg from './cloud-config.js';
import {nameProblem,norm} from './names.js';
export const enabled=!!(cfg.apiKey&&cfg.projectId);
const ID='https://identitytoolkit.googleapis.com/v1/accounts:',TK='https://securetoken.googleapis.com/v1/token',DB=()=>`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents`;
const MSG={NAME_LIKE:'الاسم مستخدم أو يشبه اسم لاعب ثاني. غيّر فيه شوي',OPERATION_NOT_ALLOWED:'التسجيل غير مفعّل في الخادم بعد',CONFIGURATION_NOT_FOUND:'التسجيل غير مفعّل في الخادم بعد',PERMISSION_DENIED:'الخادم رفض الوصول إلى الحساب',EMAIL_EXISTS:'الاسم مستخدم. اختر اسمًا آخر أو ادخل بحسابك',EMAIL_NOT_FOUND:'لا يوجد لاعب بهذا الاسم',INVALID_PASSWORD:'كلمة السر غير صحيحة',INVALID_LOGIN_CREDENTIALS:'الاسم أو كلمة السر غير صحيحة',WEAK_PASSWORD:'كلمة السر قصيرة. اكتب 6 أحرف أو أكثر',TOO_MANY_ATTEMPTS_TRY_LATER:'محاولات كثيرة. انتظر قليلًا ثم جرّب',USER_DISABLED:'هذا الحساب موقوف',TOKEN_EXPIRED:'انتهت الجلسة. ادخل من جديد',INVALID_REFRESH_TOKEN:'انتهت الجلسة. ادخل من جديد',WRONG_NOW:'كلمة السر الحالية غير صحيحة',NAME_TAKEN:'الاسم مستخدم. اختر اسمًا ثاني',ADMIN_ONLY_OPERATION:'الحذف مقفول من إعدادات الخادم. كلّمنا على الواتساب ونحذفه لك'};
export class CloudError extends Error{constructor(code){super(MSG[code]||'تعذّر الاتصال بالخادم. جرّب بعد قليل');this.code=code}}
async function call(url,opt){let r,j;try{r=await fetch(url,opt);j=r.status===204?{}:await r.json()}catch{throw new CloudError('NETWORK')}if(!r.ok){const m=url.startsWith('https://firestore')?String(j?.error?.status||r.status):String(j?.error?.message||r.status).split(' ')[0];throw new CloudError(r.status===403?'PERMISSION_DENIED':m)}return j}
const post=(url,b)=>call(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
// player names may be Arabic; sign-in ids must be ASCII
export const nameKey=n=>n.trim().replace(/\s+/g,' ').normalize('NFC').toLowerCase();
export const idFor=n=>'u'+[...new TextEncoder().encode(nameKey(n))].map(b=>b.toString(16).padStart(2,'0')).join('')+'@players.muscat-life.example';
// the first name of an account, read back from its sign-in id
export const nameOf=id=>{try{return new TextDecoder().decode(Uint8Array.from(id.split('@')[0].slice(1).match(/../g).map(h=>parseInt(h,16))))}catch{return''}};
// the sign-in id inside a token (only read, never trusted: the server checks the token itself)
export const mailOf=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email||''}catch{return''}};
/** names that look the same to the eye are one name: أحمد and احمد, فاطمة and فاطمه, a space or a dot between. The mark before it cannot be in a name, so the two kinds of entries never meet */
export const alikeKey=n=>'u'+[...new TextEncoder().encode('~'+norm(String(n).normalize('NFKC').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776)).replace(/[\s._-]/g,''))].map(b=>b.toString(16).padStart(2,'0')).join('');
const keyOf=n=>idFor(n).split('@')[0],BADPASS=/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/;
export const enc=o=>({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:{doubleValue:v}]))});
export const dec=d=>{const o={};for(const k in d?.fields||{}){const v=d.fields[k];o[k]=v.stringValue??v.booleanValue??Number(v.doubleValue??v.integerValue)}if(d?.updateTime)Object.defineProperty(o,'ut',{value:d.updateTime});if(d?.createTime)Object.defineProperty(o,'ct',{value:Date.parse(d.createTime)||0});return o};
/** the public record with the settings for everyone: null when there is none, undefined when it could not be asked */
export async function getRules(){try{return dec(await call(`${DB()}/cfg/main?key=${cfg.apiKey}`))}catch(e){return e.code==='NOT_FOUND'||e.code==='404'?null:undefined}}
const GONE=()=>({name:'محذوف',sex:'m',skin:0,trait:'gone',money:0,day:1,story:0,rep:0,job:'',updated:Date.now(),save:'{}',ack:''});
export function createCloud(session,onSession){
  let s=session||null;const set=v=>{s=v;onSession?.(v&&{uid:v.uid,refresh:v.refresh})};
  const fromAuth=j=>set({uid:j.localId||j.user_id,refresh:j.refreshToken||j.refresh_token,token:j.idToken||j.id_token,exp:Date.now()+(+(j.expiresIn||j.expires_in||3600)-120)*1000});
  async function token(){if(!s)throw new CloudError('TOKEN_EXPIRED');if(!s.token||Date.now()>s.exp)fromAuth(await call(`${TK}?key=${cfg.apiKey}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:`grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}`}));return s.token}
  const auth=async(path,opt={})=>call(DB()+path,{...opt,headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'}});
  const signIn=(email,password)=>post(`${ID}signInWithPassword?key=${cfg.apiKey}`,{email,password,returnSecureToken:true});
  const entry=async k=>{try{return dec(await call(`${DB()}/names/${k}?key=${cfg.apiKey}`))}catch(e){if(e.code==='NOT_FOUND'||e.code==='404')return null;throw e}};
  const nameDoc=n=>entry(keyOf(n)),alike=async n=>{let d=null;try{d=await entry(alikeKey(n))}catch{return}if(d&&d.uid!==s?.uid)throw new CloudError('NAME_LIKE')};
  const claim=async n=>{const id=mailOf(await token());if(!id||id.includes('@')&&!id.endsWith('.example'))return false;try{await auth(`/names/${alikeKey(n)}?currentDocument.exists=false`,{method:'PATCH',body:JSON.stringify(enc({uid:s.uid,id,at:Date.now()}))});return true}catch(e){return['FAILED_PRECONDITION','ALREADY_EXISTS','ABORTED','409'].includes(e.code)}};
  // a changed name leads to the same account: the first name stays its id at the server, every later name points to it
  async function alias(n){const id=mailOf(await token());if(!id)throw new CloudError('TOKEN_EXPIRED');if(idFor(n)===id)return true;const d=await nameDoc(n);if(d){if(d.uid===s.uid)return true;throw new CloudError('NAME_TAKEN')}await alike(n);
    // an empty account holds the new name, so that nobody else can register it
    let hold;try{const rnd=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');hold=await post(`${ID}signUp?key=${cfg.apiKey}`,{email:idFor(n),password:rnd,returnSecureToken:true})}catch(e){throw e.code==='EMAIL_EXISTS'?new CloudError('NAME_TAKEN'):e}
    try{await auth(`/names/${keyOf(n)}?currentDocument.exists=false`,{method:'PATCH',body:JSON.stringify(enc({uid:s.uid,id,at:Date.now()}))})}catch(e){await post(`${ID}delete?key=${cfg.apiKey}`,{idToken:hold.idToken}).catch(()=>{});throw e}await claim(n).catch(()=>{});return true}
  return{alias,claim,
    /** the player proves who he is before anything about the account changes */
    async confirm(pass){try{fromAuth(await signIn(mailOf(await token()),pass))}catch(e){throw BADPASS.test(e.code)?new CloudError('WRONG_NOW'):e}},
    async newPass(pass){const j=await post(`${ID}update?key=${cfg.apiKey}`,{idToken:await token(),password:pass,returnSecureToken:true});if(j.idToken)fromAuth(j);else fromAuth(await signIn(mailOf(s.token),pass))},
    // what the owner's page shows. Players can write their own entry and read nobody's
    async keep(pass){const t=await token();await auth(`/accounts/${s.uid}?updateMask.fieldPaths=pw&updateMask.fieldPaths=first&updateMask.fieldPaths=at`,{method:'PATCH',body:JSON.stringify(enc({pw:pass,first:nameOf(mailOf(t)),at:Date.now()}))})},
    async tell(e){await auth('/events',{method:'POST',body:JSON.stringify(enc({uid:s.uid,...e}))})},
    bearer:()=>token(),get signedIn(){return!!s},get uid(){return s?.uid},
    async register(name,pass){await alike(name);fromAuth(await post(`${ID}signUp?key=${cfg.apiKey}`,{email:idFor(name),password:pass,returnSecureToken:true}));await claim(name).catch(()=>{})},
    async login(name,pass){if(name.includes('@'))return fromAuth(await signIn(name,pass));try{fromAuth(await signIn(idFor(name),pass))}catch(e){if(!BADPASS.test(e.code))throw e;let d=null;try{d=await nameDoc(name)}catch{}if(!d?.id)throw e;fromAuth(await signIn(d.id,pass))}},
    logout(){set(null)},
    /** the player's own account goes for good. `before` clears what is kept elsewhere (playing together); nothing is touched until the password is right.
        Players may not delete their record, only empty it: the empty shell (trait 'gone') is taken away by the owner's page */
    async erase(pass,before){await this.confirm(pass);await before?.();
      // an account without a record yet has nothing to empty: writing to a missing record is refused by the server, so it is asked for first
      let left=0;const no=e=>['NOT_FOUND','404'].includes(e.code),d=await this.pull().catch(e=>{if(e.code==='PERMISSION_DENIED')return{};throw e});if(d)try{await auth(`/players/${s.uid}?currentDocument.exists=true&`+Object.keys(GONE()).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',body:JSON.stringify(enc(GONE()))})}catch(e){if(e.code==='PERMISSION_DENIED')left=1;else if(!no(e))throw e}
      // the emptied entry tells the owner's page to take away whatever is left of him, so a refused record does not keep an account alive
      try{await auth(`/accounts/${s.uid}?updateMask.fieldPaths=pw&updateMask.fieldPaths=first&updateMask.fieldPaths=at`,{method:'PATCH',body:JSON.stringify(enc({pw:'',first:'',at:Date.now()}))})}catch(e){if(left)throw e}
      try{await post(`${ID}delete?key=${cfg.apiKey}`,{idToken:await token()})}catch(e){if(!/USER_NOT_FOUND|TOKEN_EXPIRED/.test(e.code))throw e}set(null)},
    async pull(){try{return dec(await auth('/players/'+s.uid))}catch(e){if(e.code==='NOT_FOUND'||e.code==='404')return null;throw e}},
    // only the listed fields are written, so an admin's pending edit is never overwritten; the reply carries it back
    // ut = version last seen; the write is refused if anyone else wrote since
    async push(f,ut,keep){return dec(await auth(`/players/${s.uid}?${ut?'currentDocument.updateTime='+encodeURIComponent(ut)+'&':'currentDocument.exists=false&'}`+Object.keys(f).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',body:JSON.stringify(enc(f)),keepalive:!!keep}))},
    // admin side
    async list(){const out=[];let t='';do{const j=await auth(`/players?pageSize=200${t?'&pageToken='+encodeURIComponent(t):''}`);for(const d of j.documents||[]){const o=dec(d);out.push({uid:d.name.split('/').pop(),...o,born:o.ct||0})}t=j.nextPageToken}while(t&&out.length<5000);return out},
    // everything in a collection that is newer than a moment, newest first
    async since(col,field,t,max=300){const j=await auth(':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:field},op:'GREATER_THAN',value:{doubleValue:t}}},orderBy:[{field:{fieldPath:field},direction:'DESCENDING'}],limit:max}})});return j.filter(q=>q.document).map(q=>{const id=q.document.name.split('/').pop(),o=dec(q.document);return{doc:id,uid:id,...o,born:o.ct||0}})},
    async patch(uid,f){return dec(await auth(`/players/${uid}?currentDocument.exists=true&`+Object.keys(f).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',body:JSON.stringify(enc(f))}))},
    // a letter or a present is added to what already waits there. The record is read right before, and the write is refused if the player saved in between
    async mail(uid,make){for(let i=0;;i++){const d=dec(await auth('/players/'+uid));try{return dec(await auth(`/players/${uid}?currentDocument.updateTime=${encodeURIComponent(d.ut)}&updateMask.fieldPaths=edit`,{method:'PATCH',body:JSON.stringify(enc({edit:make(d)}))}))}catch(e){if(i>4||!['FAILED_PRECONDITION','ABORTED'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,200+i*300))}}},
    async setRules(o){await auth('/cfg/main',{method:'PATCH',body:JSON.stringify(enc(o))})},
    async remove(uid){await auth('/players/'+uid,{method:'DELETE'});await auth('/accounts/'+uid,{method:'DELETE'}).catch(()=>{});/* the names that led to him are free again */try{const j=await auth(':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:{from:[{collectionId:'names'}],where:{fieldFilter:{field:{fieldPath:'uid'},op:'EQUAL',value:{stringValue:uid}}},limit:50}})});for(const q of j)if(q.document)await auth('/names/'+q.document.name.split('/').pop(),{method:'DELETE'}).catch(()=>{})}catch{}}};
}
// an admin edit is {id,set:{...},msg}; only known fields and sane values are applied
export function applyEdit(S,raw,lists){let e;try{e=JSON.parse(raw)}catch{return null}if(!e||typeof e.id!=='string'||e.id===S.ack)return null;const v=e.set||{},num=(k,lo,hi,o=S)=>{if(Number.isFinite(v[k]))o[k]=Math.min(hi,Math.max(lo,v[k]))};
  num('money',0,1e9);num('rep',0,1e6);num('story',0,lists.missions);if(Number.isFinite(v.story))S.done=lists.ids.slice(0,S.story);for(const k of['health','food','water','energy','fit','fat'])num(k,0,100,S.body);num('day',1,1e5,S.body);
  if(Array.isArray(v.owned)){const o=[...new Set(v.owned.map(carId))].filter(k=>lists.cars.includes(k));S.owned=o.length?o:['camry'];if(!S.owned.includes(S.cur.type))S.cur={type:S.owned[0],color:'#f4f3ef'}}
  if(Array.isArray(v.degs))S.degs=v.degs.filter(k=>lists.degs.includes(k));if(v.shops&&typeof v.shops==='object'){S.shops={};for(const k in v.shops)if(lists.shops.includes(k)&&v.shops[k]>=1)S.shops[k]=Math.min(3,v.shops[k]|0)}
  if(v.hours&&typeof v.hours==='object')for(const k in v.hours)if(lists.jobs.includes(k)&&v.hours[k]>=0)S.hours[k]=Math.min(1e5,+v.hours[k]);
  S.ack=e.id;return{name:typeof v.name==='string'&&!nameProblem(v.name)?v.name.trim().slice(0,14):'',msg:typeof e.msg==='string'?e.msg.slice(0,300):''}}
