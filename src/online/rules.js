// The rules of playing together: groups, money, debt, houses, rewards. Pure functions; the server alone calls them and keeps the result.
export const R={room:8,start:1000,shops:.5,debt:25000,back:20000,fromSolo:5000,mates:3,away:90,gift:500,giftAge:7,fines:[50,100,250],hush:60,work:2000,shopDay:3000,prize:100};
const cents=n=>Math.round(n*100)/100,good=n=>Number.isFinite(n)&&n>0;
export const account=(uid,sex,day)=>({uid,sex,born:day,cash:R.start,debt:0,out:false,soloDay:-1,solo:0,badDay:-1,bad:0,warned:-1,mute:0,done:[],cars:[],wear:[]});
/** a fine: taken from the cash, the rest becomes debt; above the ceiling online stops */
export function fine(a,n,r=R){if(!good(n))return a;const c=Math.min(a.cash,n);a.cash=cents(a.cash-c);a.debt=cents(a.debt+n-c);if(a.debt>r.debt)a.out=true;return a}
const lower=(a,n,r)=>{a.debt=cents(a.debt-n);if(a.debt<=r.back)a.out=false};
export function settle(a,n,r=R){n=Math.min(n,a.cash,a.debt);if(!good(n))return 0;a.cash=cents(a.cash-n);lower(a,n,r);return n}
/** from the money of playing alone, for debt only and with a limit a day */
export function fromSolo(a,n,has,day,r=R){if(a.soloDay!==day){a.soloDay=day;a.solo=0}n=Math.min(n,has,a.debt,r.fromSolo-a.solo);if(!good(n))return 0;a.solo=cents(a.solo+n);lower(a,n,r);return n}
/** a bad message: words cost at once, sharing a number or an account is warned the first time that day */
export function talkFine(a,kind,day,now,r=R){if(a.badDay!==day){a.badDay=day;a.bad=0}if(kind==='contact'&&a.warned!==day){a.warned=day;return{cost:0,warn:true,mute:0}}a.bad++;const cost=r.fines[Math.min(a.bad,3)-1],mute=a.bad>=3?r.hush*60000:0;fine(a,cost,r);if(mute)a.mute=now+mute;return{cost,warn:false,mute}}
/** what the owner may change, checked: fines, ceiling, extra words */
export function tune(b,old={}){const n=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):null,o={...old};if(Array.isArray(b?.fines)){const f=b.fines.slice(0,3).map(v=>n(v,0,5000));if(f.length===3&&!f.includes(null))o.fines=f}const d=n(b?.debt,1000,1000000);if(d!==null){o.debt=d;o.back=Math.round(d*.8)}const w=n(b?.work,0,100000);if(w!==null)o.work=w;const sh=n(b?.shops,0,100);if(sh!==null)o.shops=sh/100;const sd=n(b?.shopDay,0,100000);if(sd!==null)o.shopDay=sd;const pz=n(b?.prize,0,500);if(pz!==null)o.prize=pz;if(Array.isArray(b?.words))o.words=[...new Set(b.words.map(x=>String(x).trim().slice(0,24)).filter(x=>x.length>1))].slice(0,200);return o}
/** pay for work, up to so much a day */
export function wage(a,n,day,r=R){if(a.workDay!==day){a.workDay=day;a.earned=0}n=Math.min(n,r.work-a.earned);if(!good(n))return 0;a.earned=cents(a.earned+n);a.cash=cents(a.cash+n);return n}
/** the shops he owns when he plays alone bring part of their income here, while he is in, up to so much a day. rate = money a minute alone */
export function till(a,now,day,r=R){const m=Math.min(6,Math.max(0,(now-(a.till||now))/60000));a.till=now;if(a.tillDay!==day){a.tillDay=day;a.tillGot=0}const n=Math.min(Math.floor((a.rate||0)*r.shops*m*100)/100,cents(r.shopDay-(a.tillGot||0)));if(!good(n))return 0;a.tillGot=cents((a.tillGot||0)+n);a.cash=cents(a.cash+n);return n}
/** the instalments of the days gone by, as far as the money lasts */
export function dues(h,a,day){let n=0;for(let i=h.last??day;i<day&&instal(h,a);i++)n++;h.last=day;return n}
/** the table of the week, from Sunday to Saturday: five points for winning a race, three and two for the next, one for arriving, three for a mission done together, one for a delivery */
export const weekOf=day=>Math.floor((day+4)/7),points=(kind,at,race)=>kind==='job'?1:race?[5,3,2][at-1]||1:3;
export function score(T,uid,name,day,kind,at,race){const w=weekOf(day);if(T.w!==w){const L=table(T);T.last=T.w===w-1?L.slice(0,3).map(q=>({n:q.n,p:q.p,u:q.u})):[];T.w=w;T.r={}}const q=T.r[uid]??={n:name,p:0,w:0,m:0};q.n=name;q.p+=points(kind,at,race);if(race&&at===1)q.w++;if(!race&&kind!=='job')q.m++;return q}
export const table=T=>Object.entries(T.r||{}).map(([u,q])=>({u,...q})).sort((a,b)=>b.p-a.p||b.w-a.w||(a.u<b.u?-1:1));
/** which group: a friend's, by code, or the fullest open one with room. rooms: [{id,n,code}] ; code = private */
export function place(rooms,{friend,code}={},r=R){if(friend||code){const q=rooms.find(x=>code?x.code===code:x.id===friend);return!q?{no:'gone'}:q.n>=r.room?{no:'full'}:{id:q.id}}const q=rooms.filter(x=>!x.code&&x.n<r.room).sort((a,b)=>b.n-a.n)[0];return q?{id:q.id}:{fresh:true}}
/** every reward is paid once, in equal shares, to those who finished */
export function reward(accts,id,total){if(!accts.length||!good(total))return 0;const each=Math.floor(total/accts.length*100)/100;for(const a of accts)if(!a.done.includes(id)){a.done=[...a.done,id].slice(-200);a.cash=cents(a.cash+each)}return each}
export function gift(from,to,n,day,r=R){if(!good(n)||from.uid===to.uid)return'bad';if(day-from.born<r.giftAge)return'new';if(from.debt>0)return'debt';if(from.giftDay!==day){from.giftDay=day;from.gave=0}if(from.gave+n>r.gift)return'limit';if(from.cash<n)return'poor';from.gave=cents(from.gave+n);from.cash=cents(from.cash-n);to.cash=cents(to.cash+n);return''}
// houses: Map key → {uid,paid,left,step,mates:[uid],ask:[uid],seen}
export const ownedBy=(H,uid)=>[...H].find(([,h])=>h.uid===uid)?.[0]||'',livesIn=(H,uid)=>ownedBy(H,uid)||[...H].find(([,h])=>h.mates.includes(uid))?.[0]||'';
const leaveAll=(H,uid)=>{for(const[,h]of H){h.mates=h.mates.filter(u=>u!==uid);h.ask=h.ask.filter(u=>u!==uid)}};
/** price: the full price; plan: {down,step,days} for instalments. '' when bought */
export function buy(H,key,a,price,day,plan){if(H.has(key))return'taken';if(ownedBy(H,a.uid))return'one';if(a.debt>0)return'debt';const c=plan?plan.down:price;if(!good(c)||a.cash<c)return'poor';leaveAll(H,a.uid);a.cash=cents(a.cash-c);H.set(key,{uid:a.uid,paid:c,left:plan?plan.days:0,step:plan?plan.step:0,mates:[],ask:[],seen:day});return''}
export function instal(h,a){if(!h.left||a.cash<h.step)return false;a.cash=cents(a.cash-h.step);h.paid=cents(h.paid+h.step);h.left--;return true}
/** the owner sells and gets 90% of what he paid; those who lived with him are returned so they can be told */
export function sell(H,key,a,share=.9){const h=H.get(key);if(!h||h.uid!==a.uid)return null;H.delete(key);const back=cents(h.paid*share);a.cash=cents(a.cash+back);return{back,out:h.mates}}
export function askIn(H,key,a){const h=H.get(key);if(!h)return'gone';if(h.uid===a.uid||ownedBy(H,a.uid))return'own';if(h.ask.length>=20)return'full';if(h.mates.includes(a.uid))return'in';if(!h.ask.includes(a.uid))h.ask.push(a.uid);return''}
export function letIn(H,key,owner,a,r=R){const h=H.get(key);if(!h||h.uid!==owner.uid||!h.ask.includes(a.uid))return'gone';if(ownedBy(H,a.uid))return'own';if(owner.sex!==a.sex)return'sex';if(h.mates.length>=r.mates)return'full';leaveAll(H,a.uid);h.mates.push(a.uid);return''}
/** houses whose owner has been away too long go back on sale and he gets back all he paid */
export function sweep(H,accts,day,r=R){const o=[];for(const[k,h]of[...H])if(day-h.seen>=r.away){const a=accts.get(h.uid);if(a)a.cash=cents(a.cash+h.paid);H.delete(k);o.push(k)}return o}
