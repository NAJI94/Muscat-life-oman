import test from 'node:test';import assert from 'node:assert/strict';
import {register} from 'node:module';
// the drawing library is not here: an empty one is enough for the sums
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:'data:text/javascript,export default 0',shortCircuit:true}:n(s,c)}`));
const {spread,venue,VENUES}=await import('../src/drones.js'),{seats,CAMPS,RIDDLES}=await import('../src/camp.js'),{grade,matrix,css,FILTERS}=await import('../src/studio.js');
test('drones share the picture out evenly',()=>{const w=20,h=10,p=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++)if(i%w>=10)p[i*4+3]=255;const L=spread(p,w,h,50);assert.equal(L.length,50);assert.ok(L.every(q=>q[0]>=10&&q[0]<20));assert.equal(new Set(L.map(q=>q[0]+','+q[1])).size,50)});
test('the show moves from one quarter to the next',()=>{assert.notEqual(venue(1),venue(2));assert.ok(VENUES.every(v=>v.name))});
test('everybody at the fire looks at it, one seat is free',()=>{const c=CAMPS[0],L=seats(c);assert.equal(L.filter(s=>s.mine).length,1);for(const s of L){const a=Math.atan2(c.x-s.x,c.z-s.z);assert.ok(Math.cos(a-s.h)>.999)}for(const r of RIDDLES)assert.equal(new Set(r).size,4)});
test('photo filters keep grey grey unless they tint, and stay in range',()=>{const d=grade(new Uint8ClampedArray([100,100,100,255]),[['saturate',0]]);assert.ok(Math.abs(d[0]-100)<2&&d[0]===d[1]);for(const[,f]of FILTERS){css(f);for(const q of f)assert.equal(matrix(q).length,10)}});
