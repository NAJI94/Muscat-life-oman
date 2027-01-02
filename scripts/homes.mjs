// The price list of houses for the server of playing together, which has no map. Run after any change of the map, of apart.mjs or of prices in homes.js:
//   node scripts/homes.mjs
import {writeFileSync} from 'node:fs';import {buildMap} from '../src/map.js';import * as H from '../src/homes.js';
const M=buildMap(),seen=new Map;for(const b of M.buildings)if(H.isHome(b)&&!b.biz)seen.set(H.keyOf(b),H.price(b)/500);
export const text=[...seen].map(([k,p])=>`${k},${p}`).join(';');
if(process.argv[1]?.endsWith('homes.mjs')){writeFileSync(new URL('../server/homes.js',import.meta.url),`// written by scripts/homes.mjs: x,z,price in units of 500\nconst T='${text}';\nlet P;export const homePrice=k=>{if(!P){P=new Map;for(const q of T.split(';')){const[x,z,p]=q.split(',');P.set(x+','+z,p*500)}}return P.get(k)||0};\nexport const all=T;\n`);console.log(seen.size,'homes',text.length>>10,'KB')}
