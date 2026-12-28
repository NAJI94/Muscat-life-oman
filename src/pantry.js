// Food and water put aside at home for each animal, counted in days it lasts. Plain sums: no Three.js, no page.
import {clamp} from './util.js';
export const TOP=30;
// what a day costs: [food, water] in rials, and how many days one thing from the player's bag lasts it
const kind=k=>k==='hen'||k==='sparrow'?0:/^cat/.test(k)?1:k==='camel'||k==='horse'||k==='donkey'?4:/goat|sheep/.test(k)?3:2,DAY=[[.25,.05],[.6,.1],[.9,.15],[.7,.15],[1.8,.3]],BAG=[4,3,2,2,1];
export const bagDays=k=>BAG[kind(k)];
export const foodOf=p=>clamp(+p.sf||0,0,TOP),waterOf=p=>clamp(+p.sw||0,0,TOP);
/** what it costs to put `food` and `water` more days aside, never more than fits */
export function price(p,food,water){const f=Math.min(food,TOP-foodOf(p)),w=Math.min(water,TOP-waterOf(p)),[a,b]=DAY[kind(p.k)];return{food:f,water:w,cost:Math.ceil((f*a+w*b)*10)/10}}
export function add(p,food,water){p.sf=Math.round(clamp(foodOf(p)+food,0,TOP)*100)/100;p.sw=Math.round(clamp(waterOf(p)+water,0,TOP)*100)/100}
/** h hours at home: it eats and drinks from what was put aside. Returns 'low' when a store has just come under two days, 'out' when one has just run out, or '' */
export function eat(p,h){const d=h/24,f0=foodOf(p),w0=waterOf(p),f=Math.min(f0,d),w=Math.min(w0,d);
  if(f>0){p.sf=f0-f;p.food=clamp(p.food+f/d*h*(1.5+(p.food<85?6:0)),0,100)}if(w>0){p.sw=w0-w;p.water=clamp(p.water+w/d*h*(2.1+(p.water<85?8:0)),0,100)}
  const out=f0>0&&p.sf<=0||w0>0&&p.sw<=0,low=(a,b)=>a>=2&&b<2;return out?'out':low(f0,p.sf||0)||low(w0,p.sw||0)?'low':''}
/** saves from before: one sack and one tank for all become a share for each animal at home */
export function share(s){if(!(s.kib>0||s.pwater>0)||!s.pets.length)return;const L=s.pets.filter(p=>p.at==='home'),T=L.length?L:s.pets;for(const p of T)add(p,s.kib/T.length,s.pwater/T.length);s.kib=0;s.pwater=0}
