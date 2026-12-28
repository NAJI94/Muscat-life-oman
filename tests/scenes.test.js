import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/scenes.js',import.meta.url),'utf8'),cut=src.slice(src.indexOf('export const SCENES'),src.indexOf('const TEAM')).replace(/export /g,'');
const{SCENES,passTo}=new Function(cut+';return{SCENES,passTo}')();
test('the ball goes to everybody, never back to whoever has it, and to the guest only when he plays',()=>{for(const guest of[0,1])for(let from=0;from<5+guest;from++){const S=new Set;for(let i=0;i<4000;i++){const k=passTo(from,5,guest);assert.notEqual(k,from);assert.ok(k>=0&&k<=(guest?5:4));S.add(k)}assert.equal(S.size,4+guest+(from===5?0:0)+(guest&&from===5?0:0))}});
test('small scenes belong to waking hours and leave each other room',()=>{for(const q of Object.values(SCENES)){assert.ok(q.cd>=240&&!q.big&&q.h[0]>=6&&q.h[1]<=24)}});
