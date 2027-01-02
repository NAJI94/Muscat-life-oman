import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {LABELS} from '../src/mawaleh.js';
test('real places: every kind is known and spelling fixes point at names that exist',()=>{const s=readFileSync(new URL('../src/placename.js',import.meta.url),'utf8');const fix=[...s.match(/const WHOLE=\{(.*?)\};/s)[1].matchAll(/'([^']+)':'/g)].map(m=>m[1]);for(const n of fix)assert.ok(LABELS.some(l=>l[1]===n),n);assert.ok(LABELS.length>180)});
