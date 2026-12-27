import test from 'node:test';import assert from 'node:assert/strict';import {kindOf,KINDS,closed} from '../src/blockbits.js';
test('blocks of flats come in several kinds and keep theirs',()=>{const n={};for(let i=0;i<6000;i++){const s=(i*2654435761)>>>0,k=kindOf(s,i%2===0);assert.equal(k,kindOf(s,i%2===0));n[k]=(n[k]||0)+1}for(const k of KINDS)assert.ok(n[k]>200,k+' '+n[k])});
test('few shops have their shutter down',()=>{let c=0;for(let s=0;s<9000;s++)for(let i=0;i<4;i++)c+=closed(s*7,i);assert.ok(c/36000>.06&&c/36000<.18)});
