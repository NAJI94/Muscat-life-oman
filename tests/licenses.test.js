import test from 'node:test';import assert from 'node:assert/strict';import {readdirSync,readFileSync,statSync} from 'node:fs';
import {FILES,SECTIONS,txt,html} from '../scripts/licenses/build.mjs';
const root=new URL('../src/assets/',import.meta.url),walk=d=>readdirSync(new URL(d,root)).flatMap(f=>statSync(new URL(d+f,root)).isDirectory()?walk(d+f+'/'):[d+f]),all=walk(''),re=FILES.map(g=>new RegExp('^'+g.replace(/[.+]/g,'\\$&').replace(/\*/g,'.*')+'$'));
test('every file of the game has its source and licence on the licence page',()=>assert.deepEqual(all.filter(f=>!re.some(r=>r.test(f))),[]));
test('the page names no file that is gone',()=>assert.deepEqual(FILES.filter((g,i)=>!all.some(f=>re[i].test(f))),[]));
test('only licences that allow use and change, each with an author and a link',()=>{const ok=['CC BY 4.0','CC BY 3.0','CC0 1.0','MIT','Apache 2.0','SIL OFL 1.1','ODbL 1.0','Public Domain Mark'];for(const s of SECTIONS)for(const q of s.items){assert.ok(ok.includes(q.l),q.t);assert.ok(q.a&&/^https:/.test(q.u),q.t)}});
test('the published pages are up to date with the list',()=>{assert.equal(readFileSync(new URL('../public/licenses.txt',import.meta.url),'utf8'),txt());assert.equal(readFileSync(new URL('../public/licenses.html',import.meta.url),'utf8'),html())});
