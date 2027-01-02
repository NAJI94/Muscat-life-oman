import test from 'node:test';import assert from 'node:assert/strict';import {cleanRules,RULES0,blow} from '../src/rules.js';
test('rubbish or nothing leaves the game as it was',()=>{for(const o of[null,5,'x',{},{earn:'9',fine:NaN,note:4}])assert.deepEqual(cleanRules(o),RULES0)});
test('values stay within reason and end on their day',()=>{const o={earn:50,fine:-4,fuel:0,until:1000};assert.deepEqual([cleanRules(o,500).earn,cleanRules(o,500).fine,cleanRules(o,500).fuel],[3,0,.25]);assert.deepEqual([cleanRules(o,2000).earn,cleanRules(o,2000).fine],[1,1])});
test('the faster the blow the dearer',()=>{let a=0;for(const v of[5,12,20,40]){const c=blow('person',v)[1];assert.ok(c>a);a=c}assert.ok(blow('car',30)[1]>blow('car',8)[1])});
