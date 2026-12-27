// 'three' is not installed here: the little of it that these sums need
import {test} from 'node:test';import assert from 'node:assert/strict';import {soften} from '../src/map.js';
test('a bend becomes a curve close to the survey, and keeps its ends',()=>{for(const g of[.3,.8,1.4,2])for(const s of[1,-1]){const B=[20,0],E=[20+Math.cos(g)*20,s*Math.sin(g)*20],P=soften([[0,0],B,E]);assert.ok(P.length>4);assert.deepEqual(P[0],[0,0]);assert.deepEqual(P.at(-1),E);
  let last=0;for(let i=1;i<P.length;i++){const a=Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])*s;assert.ok(a>=last-1e-6&&a<=g+1e-6);assert.ok(a-last<.5);last=a}assert.ok(Math.min(...P.map(p=>Math.hypot(p[0]-B[0],p[1]-B[1])))<1.15)}
  assert.equal(soften([[0,0],[10,0],[20,.1]]),null)});
