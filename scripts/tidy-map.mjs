// Second pass over src/mawaleh.js: keeps footprints off streets and neighbours, and works out flyover heights.
import fs from 'node:fs';
const F=new URL('../src/mawaleh.js',import.meta.url),src=fs.readFileSync(F,'utf8');
if(!/export const RAISED=/.test(src))fs.appendFileSync(F,'export const RAISED={};\n');
const D=await import('../src/mawaleh.js'),{buildMap,nearestRoad,local}=await import('../src/map.js'),{hyp,smooth}=await import('../src/util.js');
const M=buildMap(),buildings=M.buildings;
// the survey has a few footprints that touch a street or a neighbour: nudge and trim those so nothing overlaps
const corners=(b,g=0)=>b.pts.map(p=>{const l=hyp(p[0],p[1])||1;return local(b,p[0]+p[0]/l*g,p[1]+p[1]/l*g)}),shrink=(b,k)=>{b.pts=b.pts.map(p=>[p[0]*k,p[1]*k]);b.w*=k;b.d*=k;b.area*=k*k};
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const edgePts=P=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],n=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/2));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});return o};
function tidy(g){const K=['highway','arterial','street','round','link'];
  const hit=b=>{let m=0,v=null;for(const[x,z]of edgePts(corners(b))){const r=nearestRoad(g,x,z,K);if(!r)continue;const o=r.e.w/2+.5-r.d;if(o>m){m=o;const l=hyp(b.x-r.x,b.z-r.z)||1;v=[(b.x-r.x)/l,(b.z-r.z)/l]}}return m?[m,v]:null};
  for(const b of buildings){if(b.ty===5||b.ty>=7)continue;let h=hit(b);if(!h)continue;for(let i=0;i<4&&h;i++){const s=Math.min(4,h[0]);b.x+=h[1][0]*s;b.z+=h[1][1]*s;h=hit(b)}for(let i=0;i<9&&h;i++){shrink(b,.9);h=hit(b)}}
  const cell=new Map(),key=(x,z)=>Math.floor(x/70)*1000+Math.floor(z/70);for(const b of buildings){const k=key(b.x,b.z);cell.has(k)?cell.get(k).push(b):cell.set(k,[b])}
  const near=b=>{const o=[];for(const i of[-1,0,1])for(const j of[-1,0,1])for(const q of cell.get(key(b.x+i*70,b.z+j*70))||[])if(q!==b&&hyp(q.x-b.x,q.z-b.z)<(hyp(q.w,q.d)+hyp(b.w,b.d))/2)o.push(q);return o};
  for(const b of buildings){if(b.ty>=7)continue;for(const q of near(b)){if(q.ty>=7||q.id<b.id)continue;const s=b.area<q.area?b:q,l=s===b?q:b;for(let i=0;i<10;i++){const S=corners(s),L=corners(l);if(!edgePts(S).some(p=>inside(L,...p))&&!edgePts(L).some(p=>inside(S,...p)))break;shrink(s,.93)}}}
  // garden walls stop short of streets and neighbours
  for(const b of buildings){if(!b.fenced)continue;const N=near(b).filter(q=>q.ty<7).map(q=>corners(q)),bad=()=>{const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3],D0=-b.d/2-b.y[1],D1=b.d/2+b.y[0],o=new Set,t=(a,c,s)=>{const[x,z]=local(b,a,c),r=nearestRoad(g,x,z,K);if(r&&r.d<r.e.w/2+1.2||N.some(P=>inside(P,x,z)))s.forEach(i=>o.add(i))};for(let k=0;k<=8;k++){const u=k/8,x=L0+(L1-L0)*u,z=D0+(D1-D0)*u;t(x,D1,[0]);t(x,D0,[1]);t(L0,z,[2]);t(L1,z,[3])}return o};
    for(let i=0;i<8;i++){const o=bad();if(!o.size)break;for(const s of o)b.y[s]=Math.max(0,b.y[s]-Math.max(.5,b.y[s]*.25))}
    b.fenced=b.y[0]>1.2&&b.y[2]+b.y[3]>1;const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3];b.gate=L1-L0<7?0:(b.seed&1?L0+3.4:L1-3.4)}
}

const t0=Date.now();const before=buildings.map(b=>[b.x,b.z,b.w].join());tidy(M);
let moved=0;const BUILD=buildings.map((b,i)=>{const r=[b.ty,Math.round(b.x*10),Math.round(b.z*10),Math.round(b.rot*1000),Math.round(b.w*10),Math.round(b.d*10),b.fl,...b.y.map(v=>Math.round(v*2))];if(before[i]!==[b.x,b.z,b.w].join())moved++;if(D.BUILD[i].length>11)for(const p of b.pts)r.push(Math.round(p[0]*10),Math.round(p[1]*10));return r});
console.log('tidied',moved,'of',buildings.length,Date.now()-t0,'ms');
/* ---------- flyovers ---------- */
const HB=6.6,RAMP=135,E=M.edges,cross=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],k=r[0]*s[1]-r[1]*s[0];if(Math.abs(k)<1e-6)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k;return t>.001&&t<.999&&u>.001&&u<.999?[t,u]:null};
const grid=new Map();for(const e of E)for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1];for(let x=Math.floor(Math.min(a[0],b[0])/80);x<=Math.floor(Math.max(a[0],b[0])/80);x++)for(let z=Math.floor(Math.min(a[1],b[1])/80);z<=Math.floor(Math.max(a[1],b[1])/80);z++){const k=x+','+z;(grid.get(k)||grid.set(k,[]).get(k)).push([e,i])}}
const crossings=e=>{const o=[],seen=new Set;for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1];for(let x=Math.floor(Math.min(a[0],b[0])/80);x<=Math.floor(Math.max(a[0],b[0])/80);x++)for(let z=Math.floor(Math.min(a[1],b[1])/80);z<=Math.floor(Math.max(a[1],b[1])/80);z++)for(const[f,j]of grid.get(x+','+z)||[]){if(f===e||f.a===e.a||f.b===e.a||f.a===e.b||f.b===e.b)continue;const c=cross(a,b,f.pts[j],f.pts[j+1]);const k=i+'/'+f.id+'/'+j;if(c&&!seen.has(k)){seen.add(k);o.push({f,s:e.cum[i]+(e.cum[i+1]-e.cum[i])*c[0],t:f.cum[j]+(f.cum[j+1]-f.cum[j])*c[1]})}}}return o};
// a bridge that only spans a wadi stays level; neighbours of a real flyover on the same deck rise with it
let up=new Set(E.filter(e=>e.bridge&&crossings(e).some(c=>!c.f.bridge)));for(let ch=true;ch;){ch=false;for(const e of E)if(e.bridge&&!up.has(e)&&[e.a,e.b].some(n=>n.edges.some(f=>up.has(f)))){up.add(e);ch=true}}
const dist=new Map(),Q=[];for(const e of up)for(const n of[e.a,e.b])if(!dist.has(n)){dist.set(n,0);Q.push(n)}
while(Q.length){Q.sort((a,b)=>dist.get(b)-dist.get(a));const n=Q.pop(),d=dist.get(n);for(const e of n.edges){if(up.has(e))continue;const m=e.a===n?e.b:e.a,v=d+e.len;if(v<RAMP&&v<(dist.get(m)??1e9)){dist.set(m,v);Q.push(m)}}}
const hAt=(e,s)=>{if(up.has(e))return HB;const d=Math.min((dist.get(e.a)??1e9)+s,(dist.get(e.b)??1e9)+e.len-s);return d>=RAMP?0:HB*(1-smooth(0,RAMP,d))};
const RAISED={},EDGES=D.EDGES.map(e=>e.slice());let n=0;
for(const e of E){if(!up.has(e)&&!dist.has(e.a)&&!dist.has(e.b))continue;const P=[],H=[];for(let i=0;i+1<e.pts.length;i++){const l=e.cum[i+1]-e.cum[i],k=Math.max(1,Math.ceil(l/11));for(let j=0;j<k;j++){const t=j/k;P.push([e.pts[i][0]+(e.pts[i+1][0]-e.pts[i][0])*t,e.pts[i][1]+(e.pts[i+1][1]-e.pts[i][1])*t]);H.push(hAt(e,e.cum[i]+l*t))}}P.push(e.pts[e.pts.length-1]);H.push(hAt(e,e.len));if(Math.max(...H)<.12)continue;n++;EDGES[e.id]=[...D.EDGES[e.id].slice(0,6),...P.slice(1,-1).flatMap(p=>[Math.round(p[0]*10),Math.round(p[1]*10)])];RAISED[e.id]=H.map(v=>Math.round(v*10))}
let bad=0,ok=0;for(const e of E)if(RAISED[e.id])for(const c of crossings(e)){const g=Math.abs(hAt(e,c.s)-hAt(c.f,c.t));if(g<4.4&&Math.max(hAt(e,c.s),hAt(c.f,c.t))>.3){bad++;if(bad<12)console.log('low crossing',e.kind,e.name,c.f.kind,c.f.name,hAt(e,c.s).toFixed(1),hAt(c.f,c.t).toFixed(1),Math.round(e.pts[0][0]),Math.round(e.pts[0][1]))}else ok++}
console.log('flyover edges',up.size,'of',E.filter(e=>e.bridge).length,'raised',n,'clear crossings',ok,'low',bad);
let out=src.replace(/export const RAISED=.*\n/,'');for(const[k,v]of[['BUILD',BUILD],['EDGES',EDGES]])out=out.replace(new RegExp('export const '+k+'=.*;'),()=>'export const '+k+'='+JSON.stringify(v)+';');
fs.writeFileSync(F,out+'export const RAISED='+JSON.stringify(RAISED)+';\n');
