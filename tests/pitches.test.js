import test from 'node:test';import assert from 'node:assert/strict';
import {boxOf,pitches,toWorld,toField,posts} from '../src/pitches.js';
const rect=(x,z,h,L,W)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>toWorld({x,z,h},a*L/2,b*W/2));
test('a turned ground is measured along its long side',()=>{const b=boxOf(rect(100,-40,.7,60,34));assert.ok(Math.abs(b.L-60)<.01&&Math.abs(b.W-34)<.01);assert.ok(Math.hypot(b.x-100,b.z+40)<.01);assert.ok(Math.abs(Math.sin(b.h-.7))<.001)});
test('only grounds fit for football are taken',()=>{assert.equal(pitches([[6,...rect(0,0,.2,50,30).flat()],[6,...rect(0,0,0,10,9).flat()],[3,...rect(0,0,0,50,30).flat()]]).length,1)});
test('field and world agree both ways, and lamps stand off the field',()=>{const p=pitches([[6,...rect(9,7,1.1,100,64).flat()]])[0],[x,z]=toWorld(p,12,-5),[u,v]=toField(p,x,z);assert.ok(Math.abs(u-12)<1e-9&&Math.abs(v+5)<1e-9);for(const q of posts(p))assert.ok(Math.abs(toField(p,q.x,q.z)[1])>p.w+2)});
