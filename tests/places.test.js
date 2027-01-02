import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('every shop of the map can be entered from the street and has a board over its door',()=>{
  const biz=[...read('map.js').match(/const BIZ=\[(.*?)\];/s)[1].matchAll(/\['(\w+)'/g)].map(m=>m[1]),main=read('main.js'),list=main.match(/const PLACES=\[(.*?)\];/s)[1],doors=read('doors.js');
  assert.ok(biz.length>=15);const food=main.match(/FOOD=\{(.*?)\};/s)?.[1]||'',missions=read('missions.js')+read('shops.js');
  for(const id of biz){assert.ok(new RegExp(`[{,\\s]${id}:\\[`).test(doors),id+' has no board');assert.ok(list.includes(`'${id}'`)||food.includes(id+':')||new RegExp(`\\b${id}:|'${id}'`).test(missions),id+' cannot be entered')}
});
test('the shops for the house are in the list of places',()=>{const l=read('main.js').match(/const PLACES=\[(.*?)\];/s)[1];for(const id of['furn','decor'])assert.ok(l.includes(`'${id}'`),id)});
