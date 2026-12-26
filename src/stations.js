// Petrol stations at the places the open map gives them: where the islands stand, prices, and the tank of a car.
import {hyp,clamp} from './util.js';
// a colour pair per company, as they describe their own identity (Al Maha: red and white; Oman Oil: kingfisher blue,
// platinum and white). Names are written out, no company's mark is copied
export const BRAND={maha:['المها','#c4141c','#ffffff'],omanoil:['نفط عمان','#0b78b8','#c8d0d6'],shell:['شل','#f2c21a','#c4201c'],local:['محطة وقود','#1d6b63','#e8c46a']};
export const brandOf=n=>/المها|الها/.test(n)?'maha':/نفط عمان/.test(n)?'omanoil':/شل/.test(n)?'shell':'local';
// rial per litre, and per kilowatt hour for electric cars
// December 2026 pump prices in Oman, diesel at the subsidised rate
export const PRICE={m91:.229,m95:.239,m98:.327,dsl:.258,ev:.045};
export const at=(b,u,v)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot);return[b.x+u*c+v*s,b.z-u*s+v*c]};
/* islands run across the long side so cars pass between them; none stands on a road of the map */
export function layout(b,road){const X=b.w>=b.d,L=X?b.w:b.d,D=X?b.d:b.w,P=(a,c)=>X?[a,c]:[c,a],n=clamp(Math.round(L/8.6),1,4),rows=D>17?[-D*.25,D*.25]:[0],isl=[];
  for(let i=0;i<n;i++)for(const v of rows){const u=(i-(n-1)/2)*Math.min(8.6,(L-3)/n);for(const j of[0,1.6,-1.6,3.2,-3.2]){if(Math.abs(u+j)>L/2-1.4)continue;const p=P(u+j,v),w=at(b,...p);if(road(...w)<2.6||isl.some(q=>q.row===v&&Math.abs(q.a-u-j)<6.2))continue;isl.push({u:p[0],v:p[1],a:u+j,row:v,x:w[0],z:w[1]});break}}
  return{X,L,D,isl}}
export const solids=b=>b.fuel.isl.flatMap(i=>[-1.5,0,1.5].map(o=>[...at(b,b.fuel.X?i.u:i.u+o,b.fuel.X?i.v+o:i.v),.62]));
/* ---- the tank ---- */
export const EV='ev',tankOf=(t,kind)=>kind===EV?75:t.moto?12:t.big?160:t.cls==='u'?80:t.cls==='s'?60:48;
// litres (or kWh) for a stretch driven: heavier and harder driven cars drink more
export const burn=(t,kind,metres,gas,dt)=>{const m=Math.sqrt(t.mass||1.4);return kind===EV?metres/1000*.85*m*(.7+.6*gas):metres/1000*(t.moto?.28:.95)*m*(.65+.75*gas)+dt*.0004*m};
export const fuelPrice=kind=>kind===EV?PRICE.ev:/dsl|trk/.test(kind)?PRICE.dsl:/v10|v12|v8f|w16|drag|avent|hura|e60|urus|f40s|gt3/.test(kind)?PRICE.m98:/v8|f6|i6|i4v|h4x|i5|c63|m4s|m5f|jz|r3|stis|quat|ttrs|rx7s|lbgt|stang|s2k/.test(kind)?PRICE.m95:PRICE.m91;
// what a part of a tank comes to: never more than there is room for or money for
export const serve=(have,part,T,price,money)=>{const l=Math.max(0,Math.min((1-have)*T,part*T,money/price));return{l,cost:Math.round(l*price*1000)/1000,full:l>=(1-have)*T-.01}};
export const fuelName=kind=>kind===EV?'كهرباء':/dsl|trk/.test(kind)?'ديزل':/v10|v12|v8f|w16|drag|avent|hura|e60|urus|f40s|gt3/.test(kind)?'ممتاز ٩٨':/v8|f6/.test(kind)?'ممتاز ٩٥':'ممتاز ٩١';
