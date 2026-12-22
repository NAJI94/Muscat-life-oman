import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('every animal and person the game names has its model file',()=>{const s=src('creatures.js')+src('main.js')+src('city.js');for(const n of['dog','beagle','camel','goat','goatw','hen','sparrow','horse','donkey','sheep','crew1','crew2','medic','fireman','man1','man7','gulf']){assert.ok(s.includes(n));for(const e of['bin','webp'])assert.ok(existsSync(new URL(`../src/assets/${n}.${e}`,import.meta.url)),n+'.'+e)}});
test('animal food is kept apart from people food',async()=>{const{ITEMS,FOOD}=await import('../src/missions.js');for(const k of['petfood','barseem','grain'])assert.equal(ITEMS[k][4],3);assert.ok(FOOD.pets.includes('petfood'))});
test('the save keeps animals and life counters',()=>{const s=src('main.js');for(const k of['pets:[]','kennel:0','pwater:0','st:{}'])assert.ok(s.includes(k),k)});
