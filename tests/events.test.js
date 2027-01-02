import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
// the module itself needs a browser; its two tables and the choosing of the next happening do not
const src=readFileSync(new URL('../src/events.js',import.meta.url),'utf8'),cut=src.slice(src.indexOf('export const KINDS'),src.indexOf('export function createEvents')).replace(/export /g,'');
const {KINDS,CALM,choose}=new Function(cut+';return{KINDS,CALM,choose}')();
const {found}=await import('../src/util.js');
const day=(n,h0=7)=>{let s=1;const R=()=>(s=s*16807%2147483647)/2147483647,log={},out=[];let t=0;while(t<n*3600){const h=(h0+t/50)%24,k=choose(log,t,h,R);if(k){log[k]=t;out.push([k,t])}t+=16+R()*26+45}return out};
test('a day in the city is mostly ordinary: emergencies are few and a house fire is rare',()=>{const L=day(20),n=k=>L.filter(q=>q[0]===k).length,big=L.filter(q=>KINDS[q[0]].big).length;assert.ok(L.length>400);assert.ok(big/L.length<.3,String(big/L.length));assert.ok(n('fire')/L.length<.05);for(const k in KINDS)assert.ok(n(k)>0,k)});
test('nothing happens twice in a row, and two emergencies never come close together',()=>{const L=day(20);let b=-1e9;for(let i=0;i<L.length;i++){if(i)assert.notEqual(L[i][0],L[i-1][0]);if(KINDS[L[i][0]].big){assert.ok(L[i][1]-b>CALM);b=L[i][1]}}});
test('the rubbish truck comes in the morning and weddings in the evening',()=>{for(let i=0;i<300;i++){assert.notEqual(choose({},0,21),'bins');assert.notEqual(choose({},0,9),'wedding')}});
test('search in lists forgives the ways a word is written',()=>{assert.ok(found('كراج أبو ناصر','ابو ناصر'));assert.ok(found('المستشفى','مستشفي'));assert.ok(!found('كراج أبو ناصر','مطعم'))});
