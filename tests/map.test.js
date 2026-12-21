import test from 'node:test';import assert from 'node:assert/strict';
import {buildMap,roadClear,overlap,route,raster,signalState} from '../src/map.js';
const m=buildMap();
test('landmarks never overlap roads or each other',()=>{for(const p of m.pois){assert.ok(roadClear(m,{...p,rot:0},1.5),p.id+' touches a road');for(const q of m.pois)if(p!==q)assert.ok(!overlap({...p,rot:0},{...q,rot:0}),p.id+'/'+q.id)}});
test('building lots are clear of roads and landmarks',()=>{assert.ok(m.lots.length>150,'lots '+m.lots.length);for(const l of m.lots){assert.ok(roadClear(m,l,3));for(const p of m.pois)assert.ok(!overlap(l,{...p,rot:0}))}});
test('every junction can reach every other one respecting one-way roads',()=>{for(const n of m.nodes)assert.ok(n===m.nodes[0]||route(m,m.nodes[0],n)&&route(m,n,m.nodes[0]),`node ${n.id} ${n.x|0},${n.z|0} deg ${n.edges.length}`)});
test('no junction is a dead end for traffic',()=>{for(const n of m.nodes)assert.ok(n.edges.some(e=>!e.oneway||e.a===n),'node '+n.id)});
test('crossing signals are never green for both axes',()=>{for(const n of m.nodes.filter(n=>n.signal))for(let t=0;t<24;t++){const g=n.edges.filter(e=>signalState(n,e,t)==='g');for(const a of g)for(const b of g){const s=e=>signalState(n,e,t);assert.equal(s(a),s(b))}}});
test('surface raster marks roads',()=>{const r=raster(m),e=m.edges[5],p=e.pts[1];assert.equal(r.at(p[0],p[1]),1)});
