import test from 'node:test';import assert from 'node:assert/strict';
import {HAIRS,BEARDS,DYES,PETSHOP} from '../src/missions.js';import {FLOORS,WALLS,cleanRoom} from '../src/decor.js';import {COATS,painter} from '../src/coats.js';import {PARTS,growCuts} from '../src/cuts.js';
test('the barber, the pet shop, floors and wall paint offer a hundred choices each',()=>{const n={hair:Object.keys(HAIRS).length,beard:Object.keys(BEARDS).length,dye:DYES.length,floor:Object.keys(FLOORS).length,wall:WALLS.length,pets:Object.keys(PETSHOP).length+Object.values(COATS).reduce((a,l)=>a+l.length,0)};for(const k in n)assert.ok(n[k]>=100,k+n[k]);for(const L of[HAIRS,BEARDS])assert.equal(new Set(Object.values(L).map(q=>q[0])).size,Object.keys(L).length);assert.equal(new Set(DYES.map(d=>d[0])).size,DYES.length);assert.ok(DYES.slice(1).every(d=>/^#[0-9a-f]{6}$/.test(d[0])));assert.ok(WALLS.every(c=>/^#[0-9a-f]{6}$/.test(c)))});
test('coats paint within range and parts of a beard are weights',()=>{for(const k in COATS)COATS[k].forEach((q,i)=>{assert.ok(q.n&&q.c,k+i);const o=painter(k,i)(.4,.3,.4,90,80,70);assert.ok(o.every(v=>v>=0&&v<=1),k+i)});for(const k in PARTS)assert.ok(PARTS[k].z.length===7&&PARTS[k].z.every(v=>v>=0&&v<=1));assert.equal(cleanRoom({fl:['oak~dk','x']}).fl[0],'oak~dk')});
test('every car that can be bought has a driver seat behind clear glass, but for those without any, or with tinted glass over a closed cab',async()=>{const {CARS}=await import('../src/cars.js');const dark=Object.keys(CARS).filter(k=>!CARS[k].moto&&!CARS[k].seat&&!CARS[k].bus);assert.deepEqual(dark.filter(k=>!['mazda6','tanker','shahina','citybus','towflat','garb2'].includes(k)),[])});

test('the walk to the door never depends on what the drawing code leaves on a type',async()=>{
  const v=(await import('node:fs')).readFileSync(new URL('../src/vehicles.js',import.meta.url),'utf8');
  assert.ok(!/\bt\.at\s*(\?\?)?=/.test(v),'t.at belongs to board.js wayRound');
});
test('measured seats lie inside their cars and the wheel is ahead of the hips',async()=>{
  const{SEATS}=await import('../src/seats.js'),{CARS}=await import('../src/cars.js');
  for(const k in SEATS){const t=CARS[k],q=SEATS[k];assert.ok(t,k);assert.ok(q[4]-q[2]>.2&&q[4]-q[2]<.6,k+' wheel');assert.ok(q[1]>t.sill-.05&&q[1]<t.roof-.7,k+' height')}
});

test('far lights: every lamp and car of light lies on the map',async()=>{
  const{lampPoints,flow}=await import('../src/farpaths.js');
  const M={edges:[{id:1,kind:'highway',oneway:true,w:12,len:200,pts:[[0,0],[0,200]],cum:[0,200]},{id:2,kind:'street',w:7,len:100,pts:[[0,0],[100,0]],cum:[0,100]}],deck:()=>0};
  const P=lampPoints(M);assert.ok(P.length>=4*6&&P.length%4===0&&P.every(Number.isFinite));
  let s=1;const F=flow(M,50,()=>(s=s*16807%2147483647)/2147483647);assert.equal(F.length,50);assert.ok(F.every(f=>f.e.kind==='highway'&&f.k===1&&f.s>=0&&f.s<=200));
});
