import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('src/finish.js','utf8'),at=src.indexOf('export function signalPart'),signalPart=new Function(src.slice(at,src.indexOf('\n// each corner',at)).replace('export function','return function'))();
const lens=(x0,x1,y0,y1)=>{const T=[];for(let i=0;i<20;i++)for(let j=0;j<20;j++)T.push([x0+(x1-x0)*(i+.5)/20,y0+(y1-y0)*(j+.5)/20,1]);return T};
test('the indicator sits at the outer end of a wide lens and across a tall one',()=>{let s=signalPart(lens(.4,.8,.7,.85),.4,.8,.7,.85);assert.ok(s[0]>.68&&s[0]+s[2]>=.8);s=signalPart(lens(.7,.8,.6,1),.7,.8,.6,1);assert.ok(s[1]>.8&&s[1]<1&&s[3]<.1)});
test('it never lights where there is no glass',()=>{const T=lens(.4,.5,.6,.65);const s=signalPart(T,.4,.9,.6,.95);assert.ok(T.some(q=>Math.abs(q[0]-s[0])<=s[2]&&Math.abs(q[1]-s[1])<=s[3]))});
test('the game carries its own typefaces',()=>{const c=readFileSync('src/style.css','utf8');for(const m of c.matchAll(/url\(\.\/(assets\/fonts\/[^)]+)\)/g))assert.ok(readFileSync('src/'+m[1]).length>5000);assert.ok(!/googleapis/.test(readFileSync('index.html','utf8')))});

test('only the hazard switch is called hz on a car: a place once kept under that name left every passing car blinking',async()=>{const fs=await import('node:fs');const s=fs.readFileSync(new URL('../src/ai.js',import.meta.url),'utf8');for(const m of s.matchAll(/\bc\.hz=([^;,})]+)/g))assert.ok(/^(true|false|!|0|1)/.test(m[1]),m[0])});
