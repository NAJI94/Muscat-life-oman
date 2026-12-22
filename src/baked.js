// Unpacks the baked meshes in models.js (16-bit positions, 16-bit indices).
import {INFO,DATA} from './models.js';
let buf;const raw=()=>buf||(buf=Uint8Array.from(atob(DATA),c=>c.charCodeAt(0)).buffer);
const u16=([o,n])=>new Uint16Array(raw(),o,n),pos=q=>{const a=u16(q.v),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=q.lo[i%3]+a[i]*q.s[i%3];return o};
const memo=new Map(),once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
export const bakedHead=(k,lod)=>once('h'+k+lod,()=>{const h=INFO.heads[k],q=lod?INFO.headsL[k]:h,l=lod?q.lip:INFO.lip;return{p:pos(q),t:u16(lod?q.t:INFO.headT),lip:new Uint8Array(raw(),l[0],l[1]),eye:h.eye,brow:h.brow}});
export const bakedHand=lod=>once('a'+lod,()=>{const q=INFO[lod?'hand1':'hand'];return{p:pos(q),t:u16(q.t)}});
export const bakedPart=(set,k)=>once(set+k,()=>({p:pos(INFO[set][k]),t:u16(INFO[set][k].t)}));
