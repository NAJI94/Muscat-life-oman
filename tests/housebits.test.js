import test from 'node:test';import assert from 'node:assert/strict';import {gaps} from '../src/housebits.js';
test('free stretches of a wall keep clear of windows and coolers at that height only',()=>{const c=[[-2,-1,1.3,2.9],[1,2,4.4,6]];const low=gaps(10,c,[],.3,3),up=gaps(10,c,[],4,6),all=gaps(10,c,[[3,4,1,2]],.3,7);
  assert.equal(low.length,2);assert.equal(up.length,2);assert.equal(all.length,4);for(const g of all)for(const[a,b]of[...c,[3,4]])assert.ok(g[1]<a||g[0]>b);assert.deepEqual(gaps(10,[[-6,6,0,9]],[],1,2),[])});
