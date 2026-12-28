import test from 'node:test';import assert from 'node:assert/strict';
const mem=new Map;globalThis.sessionStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
const{noCard,alive,pauseFor}=await import('../src/revive.js');
test('when the graphics card does not answer the page waits longer each time, then gives advice',t=>{t.mock.timers.enable({apis:['setTimeout']});const P=Array.from({length:6},(_,i)=>pauseFor(i));assert.ok(P.slice(0,5).every((v,i)=>v>0&&(!i||v>P[i-1])));assert.equal(P[5],-1);
  alive();let n=0;const play={},lead={};for(let i=0;i<5;i++){noCard(play,lead,()=>n++);assert.equal(play.disabled,false);assert.match(lead.textContent,/تقدمك محفوظ/);for(let k=0;k<=P[i];k++)t.mock.timers.tick(1000);assert.equal(n,i+1)}
  noCard(play,lead,()=>n++);assert.match(lead.textContent,/سكّر المتصفح/);t.mock.timers.tick(9e5);assert.equal(n,5);play.onclick();assert.equal(n,6);alive();assert.equal(mem.size,0)});
