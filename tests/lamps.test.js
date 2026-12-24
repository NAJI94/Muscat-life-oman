import test from 'node:test';import assert from 'node:assert/strict';import {LAMPS} from '../src/lamps.js';import {CARS as TYPES} from '../src/cars.js';
const NONE=new Set('willys willysmb v8wag modelt sl300 bmw326 c10 vwbus'.split(' ')); // built before reversing lamps
test('every car knows where its real reversing lens is',()=>{const miss=[];for(const k in TYPES){const t=TYPES[k];if(t.moto||t.truck)continue;const L=LAMPS[k]||LAMPS[t.model];if(!L?.w&&!NONE.has(k)&&!['sprinter'].includes(t.model))miss.push(k)}assert.deepEqual(miss,[])});
test('lenses lie on the tail',()=>{for(const k in LAMPS){const t=TYPES[k],L=LAMPS[k];for(const r of[L.w,...L.r||[],...L.h||[]])if(r){assert.ok(r[0]>=0&&r[1]>r[0]&&r[1]<=t.W/2+.03,k);assert.ok(r[2]>.2&&r[3]>r[2]&&r[3]<1.8,k)}}});
