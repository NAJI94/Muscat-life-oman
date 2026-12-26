import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const b=fs.readFileSync(new URL('../src/assets/folk/motion.bin',import.meta.url)),L=b.readUInt32LE(0),C=JSON.parse(b.subarray(4,4+L));
test('every clip lies inside the file and every way of moving has its clips',()=>{for(const[k,c]of Object.entries(C)){assert.ok(4+L+c.o+c.n*(17*3+3)*2<=b.length,k);assert.ok(c.d>0&&c.n>1,k)}
  const src=fs.readFileSync(new URL('../src/motion.js',import.meta.url),'utf8');for(const m of src.slice(src.indexOf('const WALK='),src.indexOf('const HOLD=')).matchAll(/'([mf][a-z]+\d?)'/g))assert.ok(C[m[1]],m[1])});
test('normals of the people are read from the end of their files',()=>{const s=fs.readFileSync(new URL('../src/folk.js',import.meta.url),'utf8');assert.ok(s.includes('b.byteLength-N*4'))});
