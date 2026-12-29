// What may be bought with the money of playing together, and for how much. The same lists the shops in the game show, so there is one price only.
import {CARS,CARS_FOR_SALE} from '../cars.js';import {pieceOf,HEADS} from '../clothes.js';import {TRINKETS,fits} from '../trinketlist.js';import {SHOPS,income} from '../shops.js';
const SALE=new Set(CARS_FOR_SALE),own=(o,k)=>Object.hasOwn(o,k);
export const carPrice=k=>SALE.has(k)&&own(CARS,k)&&CARS[k].price>0?CARS[k].price:0;
/** a garment: t: whole outfit, p: b: f: y: pieces, h: headwear for men, k: something to wear besides. null when there is no such thing for him */
export function wearPrice(id,f){if(typeof id!=='string'||!/^[tpbfyhk]:\w{1,30}$/.test(id))return null;const c=id[0],k=id.slice(2);if(c==='h')return!f&&own(HEADS,k)?HEADS[k][1]:null;if(c==='k')return own(TRINKETS,k)&&fits(k,f)?TRINKETS[k][1]:null;const q=pieceOf(f,id);return q&&Number.isFinite(q[1])?q[1]:null}
/** the shops in a save, checked, as money a minute when he plays alone */
export function shopMoney(shops){const o={};if(shops&&typeof shops==='object')for(const k of Object.keys(shops))if(own(SHOPS,k)){const l=Math.min(3,Math.max(0,shops[k]|0));if(l)o[k]=l}return income(o)}
/** a house: the whole price, or a tenth now and the rest over six hundred days, as in homes.js */
export const PLAN=600,housePlan=p=>({down:Math.round(p*.1),step:Math.round(p*.9/PLAN),days:PLAN});
