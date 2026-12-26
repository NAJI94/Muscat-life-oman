import test from 'node:test';import assert from 'node:assert/strict';
import {buildMap} from '../src/map.js';import {depth,slot,way} from '../src/yards.js';
const M=buildMap(),L=M.buildings.filter(b=>b.ty===0&&b.fenced);
test('many houses have room for a car behind the gate, clear of the house and inside the wall',()=>{const ok=L.filter(b=>slot(b,4.8));assert.ok(ok.length>L.length*.2,`${ok.length} of ${L.length}`);for(const b of ok){const q=slot(b,4.8);assert.ok(depth(b)>=5.5);assert.ok(q.lz+2.4<=q.D1-.2,'tail in the gate');assert.ok(q.lz-2.4>=q.D1-depth(b)+.2,'nose in the wall')}assert.equal(slot(L.find(b=>depth(b)<4.5)||{},4.8),null)});
test('the way in starts at the car, passes the middle of the gate and ends in the slot',()=>{for(const b of L.filter(b=>slot(b,4.8)).slice(0,300)){const q=slot(b,4.8),c=Math.cos(b.rot),s=Math.sin(b.rot),P={x:b.x+(b.gate-6)*c+(q.D1+8)*s,z:b.z-(b.gate-6)*s+(q.D1+8)*c,h:b.rot+Math.PI/2},w=way(b,P,4.8);assert.ok(Math.hypot(w.at(0)[0]-P.x,w.at(0)[1]-P.z)<.01);const e=w.at(w.len);assert.ok(Math.hypot(e[0]-q.x,e[1]-q.z)<.01);
  for(let d=0;d<=w.len;d+=.3){const p=w.at(d),dx=p[0]-b.x,dz=p[1]-b.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lz-q.D1)<1.2)assert.ok(Math.abs(lx-b.gate)<.9,`off the gate by ${lx-b.gate}`)}}});

import {tidy as tidyY,slot as slotY} from '../src/yards.js';import {safeSource} from '../src/glsafe.js';
test('no car is kept in a yard that another house is drawn into',()=>{const H=(x,z,o={})=>({ty:0,x,z,rot:0,w:12,d:10,y:[8,2,2,2],gate:0,fenced:true,pts:[[-6,-5],[6,-5],[6,5],[-6,5]],...o});const a=H(0,0),b=H(100,0),c=H(0,9,{fenced:false});assert.ok(slotY(a,4.6));assert.equal(tidyY({buildings:[a,b,c]}),1);assert.equal(slotY(a,4.6),null);assert.ok(slotY(b,4.6))});
test('normalize of nothing stays a number in every shader',()=>{const s=safeSource('precision highp int;\nvoid main(){vec3 n=normalize(v);}');assert.ok(s.includes('n=normS(v)')&&s.includes('vec3 normS(vec3 v)'))});
