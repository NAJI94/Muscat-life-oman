import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {setPool,turnPool} from '../src/pool.js';import {CARS} from '../src/cars.js';
test('every vehicle on sale is met in the street sooner or later',()=>{const met=new Set(['camry','corolla','lcgr','hilux','creta','taxi','fj','hafila']);setPool(3);let n=0;while(n<400){met.add(turnPool());n++}
const ai=fs.readFileSync(new URL('../src/ai.js',import.meta.url),'utf8'),miss=Object.keys(CARS).filter(k=>CARS[k].price!==undefined&&!met.has(k)&&!ai.includes(`'${k}'`));assert.deepEqual(miss,[])});
