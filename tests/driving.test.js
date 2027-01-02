import test from 'node:test';import assert from 'node:assert/strict';import {idm} from '../src/physics.js';
const n={A:2,B:2.2,T:1.4,s0:2};
test('a driver settles at the road speed and stops gently behind a standing car',()=>{let v=0;for(let i=0;i<3000;i++)v+=idm(n,v,14,99,0)*.02;assert.ok(v>12.5&&v<=14.1);let x=0,least=0;const wall=150;v=13;for(let i=0;i<4000;i++){const a=Math.max(-7,idm(n,v,14,wall-x,0));least=Math.min(least,a);v=Math.max(0,v+a*.02);x+=v*.02}assert.ok(x<wall-1&&x>wall-5,String(x));assert.ok(least>-3.6,String(least))});
test('too fast for the road means a gentle slowing, not a stamp on the brake',()=>{assert.ok(idm(n,20,14,99,0)>=-3.8);assert.ok(idm(n,20,14,99,0)<0)});
