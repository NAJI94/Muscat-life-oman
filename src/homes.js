// Homes: every villa and flat in the district can be rented or bought. Pure functions, no DOM.
// Prices follow asking prices for villas in this part of Muscat (about 140,000 to 150,000 OMR for a mid-size house, 2026).
import {count} from './util.js';import {local,CELL,toEdge} from './map.js';
export const PLAN_DAYS=600,DOWN=.1,SELL=.9;
export const isHome=b=>(b.ty===0||b.ty===2)&&toEdge(b.x,b.z)>20;
export const rooms=b=>b.ty===2?2+(b.seed>>4)%2:Math.max(3,Math.min(8,Math.round(b.area*b.fl/85)));
export function price(b){const k=.93+((b.seed>>9)%100)/700;return Math.round((b.ty===2?42000+rooms(b)*4500:46000+b.area*b.fl*195)*k/500)*500}
export const rent=b=>Math.max(4,Math.round(price(b)/9000));                 // per game day
export const instalment=b=>Math.round(price(b)*(1-DOWN)/PLAN_DAYS);          // per game day, no added cost
export const title=b=>b.ty===2?`شقة ${count(rooms(b),'room')}`:`${b.area*b.fl>620?'فيلا كبيرة':b.fl>1?'فيلا':'بيت أرضي'} ${count(rooms(b),'room')}`;
function around(M,x,z){const o=[];for(const i of[-1,0,1])for(const j of[-1,0,1])o.push(...M.near.at(x+i*CELL,z+j*CELL).b);return o}
// saved by position, so a later map update still finds the house
export const keyOf=b=>[Math.round(b.sx??b.x),Math.round(b.sz??b.z)].join();
export function find(M,key){if(!key)return null;const[x,z]=key.split(',').map(Number);let r=null,d=30;for(const b of around(M,x,z))if(isHome(b)){const q=Math.hypot((b.sx??b.x)-x,(b.sz??b.z)-z);if(q<d){d=q;r=b}}return r}
export function at(M,x,z,reach=18){let r=null,d=1e9;for(const b of around(M,x,z))if(isHome(b)&&!b.biz){const q=Math.max(0,Math.hypot(b.x-x,b.z-z)-Math.min(b.w,b.d)/2);if(q<d){d=q;r=b}}return d<=reach?r:null}
export const gate=b=>{const[x,z]=local(b,b.fenced?b.gate:0,b.d/2+(b.fenced?b.y[0]:0)+2.4);return{x,z}};
// S.home = key of the house lived in; S.props[key] = {how:'family'|'rent'|'own'|'plan', left:days still to pay}
export function dailyDue(M,S){let rentDue=0,plan=0;for(const k in S.props){const p=S.props[k],b=find(M,k);if(!b)continue;if(p.how==='rent')rentDue+=rent(b);if(p.how==='plan')plan+=instalment(b)}return{rent:rentDue,plan}}
export function newDay(M,S){const out=[];for(const k of Object.keys(S.props)){const p=S.props[k],b=find(M,k);if(!b)continue;if(p.how==='rent'){const r=rent(b);if(S.money>=r){S.money-=r;p.miss=0;out.push(['rent',-r])}else if((p.miss=(p.miss||0)+1)>=3){delete S.props[k];if(S.home===k)S.home=S.family||'';out.push(['evicted',0])}else out.push(['late',0])}
    else if(p.how==='plan'){const r=instalment(b);if(S.money>=r){S.money-=r;p.left--;out.push(['plan',-r]);if(p.left<=0){p.how='own';p.left=0;out.push(['paid',0])}}else out.push(['skip',0])}}return out}
export const quote=(b,how)=>how==='own'?price(b):how==='plan'?Math.round(price(b)*DOWN):how==='rent'?rent(b)*3:0;
export function take(S,b,how){const k=keyOf(b),c=quote(b,how);if(S.money<c)return false;const old=S.props[k];if(old?.how==='own'||old?.how==='plan'&&how==='rent')return false;S.money-=c;S.props[k]={how,left:how==='plan'?PLAN_DAYS:0};S.home=k;return true}
export function release(S,b){const k=keyOf(b),p=S.props[k];if(!p||p.how==='family')return null;const back=p.how==='own'?Math.round(price(b)*SELL):p.how==='plan'?Math.round(price(b)*(DOWN+(1-DOWN)*(1-p.left/PLAN_DAYS))*SELL):0;delete S.props[k];S.money+=back;if(S.home===k)S.home=S.family||'';return back}

/** a home that stood inside another house and is gone from the map: its owner keeps the house around it */
export function tidy(M,S){const to=k=>{if(!k||!k.includes?.(','))return k;const b=find(M,k);return b?keyOf(b):k};if(S.home)S.home=to(S.home);for(const k of Object.keys(S.props||{})){const n=to(k);if(n!==k){S.props[n]??=S.props[k];delete S.props[k]}}}
