// What may be given to a friend, with its name and its price, from the same lists the shops show; and the names of things that were given.
import {CARS,CARS_FOR_SALE} from '../cars.js';import {WEAR,HEADS,BOTS,SHOES,SHYS} from '../clothes.js';import {TRINKETS,fits} from '../trinketlist.js';import {carPrice,wearPrice} from './shop.js';
const own=(o,k)=>Object.hasOwn(o,k);
export const KIND=f=>[['t','ملابس'],...(f?[['y','شيل']]:[['h','كميم ومصار']]),['b',f?'تنانير وبناطلين':'بناطلين ووزرة'],['f','نعول وأحذية'],['k','إكسسوارات'],['c','مواتر']];
const LISTS=(f,c)=>{const s=f?'f':'m';return c==='c'?CARS_FOR_SALE:Object.keys(c==='t'?WEAR[s]:c==='h'?HEADS:c==='b'?BOTS[s]:c==='f'?SHOES[s]:c==='y'?SHYS:TRINKETS)};
/** the name of a car or of a garment, '' when there is no such thing */
export function thing(x,f){if(own(CARS,x))return CARS[x].name;const c=x[0],k=x.slice(2),q=c==='h'?own(HEADS,k)&&HEADS[k]:c==='k'?own(TRINKETS,k)&&TRINKETS[k]:c==='t'||c==='p'?WEAR[f?'f':'m'][k]||WEAR[f?'m':'f'][k]:c==='b'?BOTS[f?'f':'m'][k]:c==='f'?SHOES[f?'f':'m'][k]:c==='y'?SHYS[k]:null;return q?q[0]:''}
/** what fits him in one kind, cheapest first: [id, name, price] */
export function gifts(f,c){return LISTS(f,c).filter(k=>c!=='k'||fits(k,f)).map(k=>{const id=c==='c'?k:`${c}:${k}`;return[id,thing(id,f),c==='c'?carPrice(k):wearPrice(id,f)]}).filter(q=>q[1]&&q[2]>0).sort((a,b)=>a[2]-b[2])}
