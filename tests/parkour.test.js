import test from 'node:test';import assert from 'node:assert/strict';
import {climbPlan,vaultPlan} from '../src/parkour.js';
const flat=o=>Object.values(o).flat(3).filter(v=>typeof v==='number');
const smoothRun=(f,lim)=>{let was=null;for(let i=0;i<=200;i++){const o=f(i/200);for(const v of flat(o))assert.ok(Number.isFinite(v));const h=[o.s,o.y];if(was)for(let k=0;k<2;k++)assert.ok(Math.abs(h[k]-was[k])<lim,`jump ${k} at ${i/200}: ${was[k]} -> ${h[k]}`);was=h}};
test('climbing a wall or a roof moves the body in one piece from the ground to the top',()=>{for(const top of[1.5,2.1,2.45,3])for(const roof of[0,1]){const A={s0:-.9,top,end:top-(roof?.4:0),s1:roof?.77:.15,H:.94,T:.1};smoothRun(t=>climbPlan(t,A),.09);
  const a=climbPlan(0,A),b=climbPlan(1,A);assert.ok(Math.abs(a.s-A.s0)<.02&&Math.abs(b.s-A.s1)<.03);assert.ok(Math.abs(a.y-A.H)<.05&&Math.abs(b.y-A.end-A.H)<.06)}});
test('a vault clears the wall and lands on the other side',()=>{for(const top of[.6,1.05,1.4]){const A={s0:-.9,top,s1:1.4,H:.94,sd:1};smoothRun(t=>vaultPlan(t,A),.12);for(let i=0;i<=100;i++){const o=vaultPlan(i/100,A);if(o.s>-.1&&o.s<.12)assert.ok(o.y>top+.1,`hips in the wall at ${i}`);for(const f of o.f)if(f[0]>-.05&&f[0]<.1)assert.ok(f[1]>top-.02,`foot in the wall at ${i}: ${f}`)}}});
