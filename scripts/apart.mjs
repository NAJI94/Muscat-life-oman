// Houses that the survey leaves on the asphalt, put right once and for all: writes src/apart.js. Run after any change of the map or of the bends:
//   node scripts/apart.mjs
import {writeFileSync} from 'node:fs';import {survey} from '../src/map.js';import {hyp} from '../src/util.js';
const {g,buildings,SEG,nearSeg}=survey(),N=v=>Math.round(v*100)/100,local=(p,a,b)=>{const c=Math.cos(p.rot),s=Math.sin(p.rot);return[p.x+a*c+b*s,p.z-a*s+b*c]};
const cross=(p,q,a,b)=>{const c=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return c(p,q,a)*c(p,q,b)<0&&c(a,b,p)*c(a,b,q)<0};
/** how far apart two pieces of line are, and where they are nearest: [metres, point on the first, point on the second] */
function gapOf(p,q,a,b){if(cross(p,q,a,b))return[0,p,a];let m=[1e9];for(const[v,s,t,f]of[[p,a,b,0],[q,a,b,0],[a,p,q,1],[b,p,q,1]]){const[d,k]=nearSeg(v,s,t);if(d<m[0]){const o=[s[0]+(t[0]-s[0])*k,s[1]+(t[1]-s[1])*k];m=f?[d,o,v]:[d,v,o]}}return m}
// an outline with c metres taken off its left, right, back or front side, around its new middle
function trim(P,side,c){const k=side>>1,sg=side&1?1:-1,lim=Math.max(...P.map(p=>p[k]*sg))-c,o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],a=lim-p[k]*sg,b=lim-q[k]*sg;if(a>=0)o.push(p);if(a>1e-6&&b<-1e-6||a<-1e-6&&b>1e-6){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}
  if(o.length<3)return null;const X=o.map(p=>p[0]),Z=o.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),x=(x0+x1)/2,z=(z0+z1)/2,pts=o.map(p=>[p[0]-x,p[1]-z]).filter((p,i,L)=>{const q=L[(i+1)%L.length];return hyp(p[0]-q[0],p[1]-q[1])>.05});let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});return{x,z,w:x1-x0,d:z1-z0,pts,area:Math.abs(A)/2}}
/** The survey lets some houses stand on the asphalt. Such a house moves back by as much as is missing, three metres at most and only where it
    then touches nothing else; where there is no room, the lane beside it becomes narrower. sx, sz keep the surveyed place, by which homes are known */
function apart(g){const S=48,H=new Map,cell=(x,z)=>Math.floor(x/S)*4096+Math.floor(z/S),near=(x,z,r)=>{const o=[];for(let i=Math.floor((x-r)/S);i<=Math.floor((x+r)/S);i++)for(let j=Math.floor((z-r)/S);j<=Math.floor((z+r)/S);j++){const l=H.get(i*4096+j);if(l)o.push(...l)}return o};
  for(const b of buildings){const k=cell(b.x,b.z);(H.get(k)||H.set(k,[]).get(k)).push(b)}
  const roads=(x,z,r)=>{const o=[],seen=new Set;for(let i=Math.floor((x-r)/60);i<=Math.floor((x+r)/60);i++)for(let j=Math.floor((z-r)/60);j<=Math.floor((z+r)/60);j++){const l=SEG.get(i*1000+j);if(l)for(let q=0;q<l.length;q+=2){const e=l[q],k=e.id*4096+l[q+1];if(e.h||e.bridge||seen.has(k))continue;seen.add(k);if(nearSeg([x,z],e.pts[l[q+1]],e.pts[l[q+1]+1])[0]<r+e.w/2)o.push([e,l[q+1]])}}return o},
    ring=(b,x,z)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot);return b.pts.map(([p,q])=>[x+p*c+q*s,z-p*s+q*c])},yard=(b,x,z)=>{if(!b.fenced)return ring(b,x,z);const c=Math.cos(b.rot),s=Math.sin(b.rot),l=-b.w/2-b.y[2],r=b.w/2+b.y[3],u=-b.d/2-b.y[1],v=b.d/2+b.y[0];return[[l,u],[r,u],[r,v],[l,v]].map(([p,q])=>[x+p*c+q*s,z-p*s+q*c])},
    worst=(P,R)=>{let m=null;for(const[e,i]of R)for(let k=0;k<P.length;k++){const w=gapOf(P[k],P[(k+1)%P.length],e.pts[i],e.pts[i+1]),v=e.w/2-w[0];if(v>.05&&(!m||v>m.v))m={v,e,p:w[1],q:w[2],d:w[0]}}return m},
    between=(P,Q)=>{let m=1e9;for(let i=0;i<P.length;i++)for(let k=0;k<Q.length;k++)m=Math.min(m,gapOf(P[i],P[(i+1)%P.length],Q[k],Q[(k+1)%Q.length])[0]);return m};
  const out={moved:[],slim:[],cut:[],left:[]};
  for(const b of buildings){if(b.ty===7||b.ty===5||b.ty===8)continue;const r=hyp(b.w,b.d)/2,R0=roads(b.x,b.z,r);if(!R0.length)continue;const m0=worst(ring(b,b.x,b.z),R0);if(!m0)continue;const R=roads(b.x,b.z,r+9);const far=b.ty===3?8:b.area<260?5:3;let x=b.x,z=b.z,m=m0,ok=false;
    for(let n=0;n<7&&m&&m.d>0;n++){const l=m.d,k=m.v+.3;x+=(m.p[0]-m.q[0])/l*k;z+=(m.p[1]-m.q[1])/l*k;if(hyp(x-b.x,z-b.z)>far)break;m=worst(ring(b,x,z),R);ok=!m}
    if(ok){const Y0=yard(b,b.x,b.z),Y1=yard(b,x,z);for(const q of near(b.x,b.z,r+60)){if(q===b||hyp(q.x-b.x,q.z-b.z)>r+hyp(q.w,q.d)/2+22)continue;const Q=yard(q,q.x,q.z),d1=between(Y1,Q);if(d1<1.2&&d1<between(Y0,Q)-.02){ok=false;break}}}
    if(ok){b.x=N(x);b.z=N(z);out.moved.push([b.id,b.x,b.z])}else if(m0.e.kind==='service'&&m0.d>1.75&&m0.v<1.3&&!R.some(([e,i])=>e!==m0.e&&worst(ring(b,b.x,b.z),[[e,i]]))){m0.e.w=Math.min(m0.e.w,Math.floor(m0.d*20-1)/10);out.slim.push([m0.e.id,m0.e.w])}else{// no room and too much of it on the road: the side that stands there is taken off
      let best=null;for(let side=0;side<4;side++)for(let c=1;c<30;c++){const Q=trim(b.pts,side,c*.5);if(!Q||Q.area<b.area*.4||Q.w<6||Q.d<6)break;const[X,Z]=local(b,Q.x,Q.z);if(!worst(ring({pts:Q.pts,rot:b.rot},X,Z),R)){if(!best||Q.area>best.area)best={...Q,X,Z};break}}
      if(best&&b.area<9000){b.x=N(best.X);b.z=N(best.Z);out.cut.push([b.id,b.x,b.z,N(best.w),N(best.d),N(best.area),...best.pts.flat().map(N)])}else{out.left.push([b.id,b.ty,b.x|0,b.z|0,m0.e.kind,b.area|0])}}}
  return out}
const o=apart(g);const slim=new Map(o.slim.map(([i,w])=>[i,w]));
writeFileSync(new URL('../src/apart.js',import.meta.url),`// made by scripts/apart.mjs: [house, x, z], [road, width], [house, x, z, w, d, area, outline…]
export const MOVED=${JSON.stringify(o.moved)};
export const SLIM=${JSON.stringify([...slim])};
export const CUT=${JSON.stringify(o.cut)};
`);
console.log('moved',o.moved.length,'narrowed',slim.size,'cut',o.cut.length,'left',o.left.length);console.log(o.left.map(x=>x.join(' ')).join('\n'));
