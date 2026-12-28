import test from 'node:test';import assert from 'node:assert/strict';import {toYard,plot,snap,suggest,inPoly} from '../src/kennelmap.js';import {local} from '../src/map.js';
const b={x:100,z:-40,rot:1.1,w:20,d:16,gate:6,fenced:true,y:[6,2,3,4],pts:[[-10,-8],[10,-8],[10,8],[-10,8]]};
test('yard coordinates go there and back',()=>{const[x,z]=local(b,5,-7),[u,v]=toYard(b,x,z);assert.ok(Math.abs(u-5)<1e-6&&Math.abs(v+7)<1e-6)});
test('near a wall it lines up with the wall and stays inside',()=>{const[l,g,k,f]=plot(b);for(const[u,v]of[[l+.4,0],[g-.4,3],[0,k+.5],[2,f-.3],[l+.2,f-.2]]){const s=snap(b,u,v,.3),a=Math.abs(Math.sin(s.r))>.5;assert.ok(Math.abs(Math.sin(2*s.r))<1e-6);const U=a?.98:.78,V=a?.78:.98;assert.ok(s.u-U>=l&&s.u+U<=g&&s.v-V>=k&&s.v+V<=f,JSON.stringify(s))}});
test('the suggested place is free, else there is none',()=>{const s=suggest(b,q=>inPoly(b.pts,q.u,q.v)?'x':'');assert.ok(s&&!inPoly(b.pts,s.u,s.v));assert.equal(suggest(b,()=>'x'),null)});
