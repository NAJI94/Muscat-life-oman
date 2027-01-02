import test from 'node:test';import assert from 'node:assert/strict';
import {ribbon} from '../src/bolt.js';import {rng} from '../src/util.js';
test('lightning runs from the cloud to the ground as whole triangles',()=>{const a=ribbon(500,0,400,{x:0,z:0},500,rng(4));assert.equal(a.length%9,0);let lo=1e9,hi=-1e9;for(let i=1;i<a.length;i+=3){assert.ok(Number.isFinite(a[i]));lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}assert.ok(lo<=0.01&&hi>=399)});
