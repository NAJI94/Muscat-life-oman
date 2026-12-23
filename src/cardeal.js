// Buying a car by instalments and selling one back to the agency. No added cost: the price is only spread over the days.
export const DOWN=.2,DAYS=20;
export const quote=price=>{const down=Math.ceil(price*DOWN);return{down,per:Math.ceil((price-down)/DAYS)}};
export const take=price=>{const q=quote(price);return{l:DAYS,p:q.per,m:0}};
export const owed=plan=>plan?plan.l*plan.p:0;
/** what the agency pays for a used one, less what is still owed on it */
export const resale=(price,plan,hp=100)=>Math.max(0,Math.round((price*.68*(.7+.3*hp/100)-owed(plan))/5)*5);
export const clean=(o,has)=>{const r={};if(o&&typeof o==='object')for(const k in o){const q=o[k];if(has(k)&&q&&Number.isFinite(q.l)&&q.l>0&&Number.isFinite(q.p)&&q.p>0)r[k]={l:Math.min(DAYS,q.l|0),p:q.p,m:Math.min(3,q.m|0)}}return r};
/** one day: what is due is paid while the money lasts; four days missed in a row and the car goes back */
export function day(plans,money){const next={},paid=[],late=[],lost=[];let cost=0;for(const k in plans){const q={...plans[k]};if(money-cost>=q.p){cost+=q.p;q.l--;q.m=0;if(q.l>0)next[k]=q;else paid.push(k)}else if(++q.m>=4)lost.push(k);else{late.push(k);next[k]=q}}return{plans:next,cost,paid,late,lost}}
