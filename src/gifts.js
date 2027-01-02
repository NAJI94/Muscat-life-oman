// Letters and presents from the game's management. They wait in the player's record as a queue ({q:[…]}), each with a number of its own,
// so that none is lost when a second one follows quickly and none is given twice. No 3D code here: the management page and the tests use it too.
import {CARS} from './cars.js';
import {ITEMS} from './missions.js';
import {WEAR,HEADS} from './clothes.js';
import {TRINKETS,fits} from './trinketlist.js';
import {BAGTOP} from './life.js';
import {applyEdit} from './cloud.js';
export const EXTRA={full:'بترول فل لكل المواتر',heal:'صحة وطاقة كاملة',bag:'شنطة أكبر'};
export const carOk=k=>!!CARS[k]&&CARS[k].price!==undefined&&!CARS[k].svc&&!CARS[k].police;
const QMAX=20,ACKS=80,list=a=>Array.isArray(a)?[...new Set(a.filter(k=>typeof k==='string'))]:[],num=n=>Math.round(n*100)/100;
export const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/** what is waiting for a player: entries of his record that his own save has not taken yet (also one written before there was a queue) */
export function waiting(raw,save){let e;try{e=JSON.parse(raw)}catch{return[]}if(!e||typeof e!=='object')return[];const L=Array.isArray(e.q)?e.q:typeof e.id==='string'?[e]:[],done=new Set([save?.ack,...list(save?.acks)]);return L.filter(q=>q&&typeof q.id==='string'&&!done.has(q.id))}
// the same entry sent again (the answer to the first try got lost on the way) is still only one
export const addMail=(raw,save,entry)=>{const L=waiting(raw,save);if(entry.id!==save?.ack&&!list(save?.acks).includes(entry.id)&&!L.some(q=>q.id===entry.id))L.push(entry);return JSON.stringify({q:L.slice(-QMAX)})};
/** names of all that is in a present: [[name, how many]], money first */
export function giftLines(g){const L=[];if(!g)return L;if(g.money)L.push([`${Math.abs(g.money).toLocaleString('en-US')} ر.ع${g.money<0?' انخصمت':''}`,1]);if(g.rep)L.push([`${Math.abs(g.rep)} سمعة${g.rep<0?' انخصمت':''}`,1]);for(const k of list(g.cars))if(carOk(k))L.push([CARS[k].name,1]);for(const k in g.items||{})if(ITEMS[k])L.push([ITEMS[k][0],g.items[k]]);
  for(const k of list(g.wm))if(WEAR.m[k])L.push([WEAR.m[k][0],1]);for(const k of list(g.wf))if(WEAR.f[k])L.push([WEAR.f[k][0],1]);for(const k of list(g.heads))if(HEADS[k])L.push([HEADS[k][0],1]);for(const k of list(g.tks))if(TRINKETS[k])L.push([TRINKETS[k][0],1]);for(const k of list(g.ex))if(EXTRA[k])L.push([EXTRA[k],1]);return L}
/** puts a present into the save; clothes go only to those they are made for, and a car already owned is not given again. Returns what was really received */
export function give(S,g,f){const r={cars:[],items:{},wm:[],wf:[],heads:[],tks:[],ex:[]},add=(from,ok,to,out)=>{for(const k of list(from))if(ok(k)&&!to.includes(k)){to.push(k);out.push(k)}};if(!g||typeof g!=='object')return r;
  if(Number.isFinite(g.money)){const a=S.money;S.money=num(Math.min(1e9,Math.max(0,a+g.money)));r.money=num(S.money-a)}if(Number.isFinite(g.rep)){const a=S.rep||0;S.rep=Math.min(1e6,Math.max(0,a+g.rep));r.rep=S.rep-a}
  add(g.cars,carOk,S.owned,r.cars);for(const k in g.items||{}){const n=Math.min(99,g.items[k]|0);if(ITEMS[k]&&n>0){S.bag[k]=(S.bag[k]||0)+n;r.items[k]=n}}
  add(g.tks,k=>fits(k,f),S.tks,r.tks);if(f)add(g.wf,k=>WEAR.f[k],S.wear,r.wf);else{add(g.wm,k=>WEAR.m[k],S.wear,r.wm);add(g.heads,k=>HEADS[k],S.heads,r.heads)}
  for(const k of list(g.ex)){if(k==='full')for(const c of S.owned)S.fuel[c]=1;else if(k==='heal')for(const b of['health','food','water','energy'])S.body[b]=100;else if(k==='bag'){if((S.bagN||0)>=BAGTOP)continue;S.bagN=(S.bagN||0)+1}else continue;r.ex.push(k)}return r}
/** everything that waits, taken once. null when there is nothing new; otherwise the new name (if any) and one entry for each letter */
export function takeMail(S,raw,lists,f){S.acks=list(S.acks);const L=waiting(raw,S);if(!L.length)return null;let name='';const out=[];for(const q of L){const a=applyEdit(S,JSON.stringify({id:q.id,set:q.set,msg:q.msg}),lists);if(!a)continue;if(a.name)name=a.name;const got=q.gift?give(S,q.gift,f):null;S.acks.push(q.id);out.push({msg:a.msg,gift:!!q.gift,got:got?giftLines(got):[],set:!!Object.keys(q.set||{}).length})}
  S.acks=S.acks.slice(-ACKS);return out.length?{name,L:out}:null}
