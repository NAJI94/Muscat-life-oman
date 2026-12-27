// Garden walls. The survey knows houses but no walls, while nearly every villa here stands behind one. This grows a yard round each villa that has
// none, as far as the neighbours, their yards and the pavement leave room, and writes src/fences.js. Run after any change of the map, after apart.mjs:
//   node scripts/fences.mjs
import {writeFileSync} from 'node:fs';import {hyp} from '../src/util.js';
writeFileSync(new URL('../src/fences.js',import.meta.url),'export const FENCE=[];\n');
const {buildMap,nearestRoad}=await import('../src/map.js'),M=buildMap(),B=M.buildings,S=40,H=new Map,key=(i,j)=>i*100003+j,box=b=>b.fenced?b.y:[0,0,0,0];
for(const b of B){const k=key(Math.floor(b.x/S),Math.floor(b.z/S));(H.get(k)||H.set(k,[]).get(k)).push(b)}
const inside=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,e]=P[i],[f,h]=P[j];if((e>z)!==(h>z)&&x<(f-a)*(z-e)/(h-e)+a)r=!r}return r};
const near=b=>{const o=[],I=Math.floor(b.x/S),J=Math.floor(b.z/S),n=2;for(let i=I-n;i<=I+n;i++)for(let j=J-n;j<=J+n;j++)for(const q of H.get(key(i,j))||[])if(q!==b&&hyp(q.x-b.x,q.z-b.z)<(hyp(q.w,q.d)+hyp(b.w,b.d))/2+16)o.push(q);return o};
// is a point free: outside every other house and yard (a hand's breadth to a wall is enough, a metre to a house), and off the pavement
const taken=(x,z,N)=>{for(const q of N){const c=Math.cos(q.rot),s=Math.sin(q.rot),dx=x-q.x,dz=z-q.z,u=dx*c-dz*s,v=dx*s+dz*c,y=box(q),m=q.fenced?.15:q.ty===3?.3:.9;if(u>-q.w/2-y[2]-m&&u<q.w/2+y[3]+m&&v>-q.d/2-y[1]-m&&v<q.d/2+y[0]+m){if(q.fenced||q.pts.length<=4)return true;/* an outline with corners: ask the outline */for(const[a,b]of[[0,0],[m,0],[-m,0],[0,m],[0,-m]])if(inside(q.pts,u+a,v+b))return true}}
  const r=nearestRoad(M,x,z);if(r&&r.d<r.e.w/2+(r.e.kind==='service'?.7:2.5))return true;for(const p of M.pois)if(p.w&&hyp(p.x-x,p.z-z)<Math.max(p.w,p.d)/2+4)return true;return M.sights.some(p=>p.r&&hyp(p.x-x,p.z-z)<p.r+3)||M.sea.at(x,z)>-4};
const lim=[5.5,3,3,3],out=[];let full=0,part=0,none=0;
for(const b of B){if(b.ty!==0||b.fenced||b.biz||b.area<85)continue;const N=near(b),C=Math.cos(b.rot),s=Math.sin(b.rot),y=[0,0,0,0],stop=[0,0,0,0];
  for(let e=.5;e<=5.5;e+=.5)for(let q=0;q<4;q++){if(stop[q]||e>lim[q])continue;const L0=-b.w/2-y[2],L1=b.w/2+y[3],D0=-b.d/2-y[1],D1=b.d/2+y[0],n=Math.ceil((q<2?L1-L0:D1-D0)/.7);let ok=true;for(let i=0;i<=n&&ok;i++){const t=i/n,[u,v]=q===0?[L0+(L1-L0)*t,b.d/2+e]:q===1?[L0+(L1-L0)*t,-b.d/2-e]:q===2?[-b.w/2-e,D0+(D1-D0)*t]:[b.w/2+e,D0+(D1-D0)*t];ok=!taken(b.x+u*C+v*s,b.z-u*s+v*C,N)}if(ok)y[q]=e;else stop[q]=1}
  // a strip narrower than a metre is no yard
  if(y[0]<1.5)y[0]=0;for(const q of[1,2,3])if(y[q]<1)y[q]=0;if(!(y[0]>1.2&&y[2]+y[3]>1)&&!y[1]&&!y[2]&&!y[3]){none++;continue}
  if(!(y[0]>1.2&&y[2]+y[3]>1))y[0]=0;b.y=y;const f=y[0]>1.2;b.fenced=true;f?full++:part++;out.push(b.id,...y.map(v=>v*2))}
writeFileSync(new URL('../src/fences.js',import.meta.url),'// written by scripts/fences.mjs: number of the house, then its yard in half metres: front, back, left, right\nexport const FENCE=['+out.join()+'];\n');
console.log({full,part,none,kb:out.join().length/1024|0});
