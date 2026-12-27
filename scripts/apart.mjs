// Houses that the survey leaves on the asphalt, put right once and for all: writes src/apart.js. Run after any change of the map or of the bends:
//   node scripts/apart.mjs
import {writeFileSync} from 'node:fs';import {survey,keepOnly} from '../src/map.js';import {hyp} from '../src/util.js';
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
  for(const b of buildings){if(b.ty===7||b.ty===5||b.ty===8)continue;const r=hyp(b.w,b.d)/2,R0=roads(b.x,b.z,r);if(!R0.length)continue;const m0=worst(ring(b,b.x,b.z),R0);if(!m0)continue;const R=roads(b.x,b.z,r+9);const small=b.ty===3||b.area<110,far=small?9:b.area<260?5:3;let x=b.x,z=b.z,m=m0,ok=false;
    for(let n=0;n<7&&m&&m.d>0;n++){const l=m.d,k=m.v+.3;x+=(m.p[0]-m.q[0])/l*k;z+=(m.p[1]-m.q[1])/l*k;if(hyp(x-b.x,z-b.z)>far)break;m=worst(ring(b,x,z),R);ok=!m}
    if(ok){const Y0=yard(b,b.x,b.z),Y1=yard(b,x,z);for(const q of near(b.x,b.z,r+60)){if(q===b||hyp(q.x-b.x,q.z-b.z)>r+hyp(q.w,q.d)/2+22)continue;const Q=yard(q,q.x,q.z),d1=between(Y1,Q);if(d1<(small?.25:1.2)&&d1<between(Y0,Q)-.02){ok=false;break}}}
    if(ok){b.x=N(x);b.z=N(z);out.moved.push([b.id,b.x,b.z])}else if(m0.e.kind==='service'&&m0.d>1.75&&m0.v<1.3&&!R.some(([e,i])=>e!==m0.e&&worst(ring(b,b.x,b.z),[[e,i]]))){m0.e.w=Math.min(m0.e.w,Math.floor(m0.d*20-1)/10);out.slim.push([m0.e.id,m0.e.w])}else{// no room and too much of it on the road: the side that stands there is taken off
      let best=null;const lo=Math.min(6,Math.min(b.w,b.d)*.55),ok2=Q=>Q&&Q.area>=b.area*.3&&Q.w>=Math.min(lo,b.w)&&Q.d>=Math.min(lo,b.d),free=Q=>{const[X,Z]=local(b,Q.x,Q.z);return!worst(ring({pts:Q.pts,rot:b.rot},X,Z),R)},step=b.area<110?.25:.5;
      for(let side=0;side<4;side++)for(let c=0;c<40;c++){const Q=c?trim(b.pts,side,c*step):{pts:b.pts,x:0,z:0,area:b.area,w:b.w,d:b.d};if(!ok2(Q)||best&&Q.area<=best.area)break;if(free(Q)){best=Q;break}for(let s2=side+1;s2<4;s2++)for(let c2=1;c2<40;c2++){const V=trim(Q.pts,s2,c2*step);if(!V)break;V.x+=Q.x;V.z+=Q.z;if(!ok2(V)||best&&V.area<=best.area)break;if(free(V)){best=V;break}}}
      if(best){const[X,Z]=local(b,best.x,best.z);best={...best,X,Z}}
      if(best&&b.area<9000){b.x=N(best.X);b.z=N(best.Z);out.cut.push([b.id,b.x,b.z,N(best.w),N(best.d),N(best.area),...best.pts.flat().map(N)])}else{out.left.push([b.id,b.ty,b.x|0,b.z|0,m0.e.kind,b.area|0])}}}
  return out}
const o=apart(g);
// two houses on one spot: the survey drew some twice, or let one run into the next. What stands inside another is left out, the rest is cut back
const insideP=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,e]=P[i],[f,h]=P[j];if((e>z)!==(h>z)&&x<(f-a)*(z-e)/(h-e)+a)r=!r}return r};
const ringOf=(b,pts=b.pts,x=b.x,z=b.z)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot);return pts.map(([p,q])=>[x+p*c+q*s,z-p*s+q*c])};
const touch=(P,Q)=>{for(let i=0;i<P.length;i++)for(let k=0;k<Q.length;k++)if(cross(P[i],P[(i+1)%P.length],Q[k],Q[(k+1)%Q.length]))return true;return P.some(p=>insideP(Q,...p))||Q.some(q=>insideP(P,...q))};
const gone=[],moved=new Map(o.moved.map(m=>[m[0],m])),cut=new Map(o.cut.map(m=>[m[0],m])),cells=new Map;for(const b of buildings){const r=hyp(b.w,b.d)/2;for(let i=Math.floor((b.x-r)/50);i<=(b.x+r)/50;i++)for(let j=Math.floor((b.z-r)/50);j<=(b.z+r)/50;j++){const k=i+','+j;(cells.get(k)||cells.set(k,[]).get(k)).push(b)}}
const pairs=new Map;for(const L of cells.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],id=a.id+'-'+b.id;if(pairs.has(id)||[a,b].some(q=>q.ty===7||q.ty===5||q.ty===8)||hyp(a.x-b.x,a.z-b.z)>(hyp(a.w,a.d)+hyp(b.w,b.d))/2){continue}const[s,l]=a.area<b.area?[a,b]:[b,a],Q=ringOf(l);if(!touch(ringOf(s),Q))continue;let n=0,t=0;for(let u=-.475;u<.5;u+=.05)for(let v=-.475;v<.5;v+=.05){const p=[u*s.w,v*s.d];if(!insideP(s.pts,...p))continue;t++;if(insideP(Q,...local(s,...p)))n++}pairs.set(id,[n/t,s,l])}
const out=new Set;let trimmed=0,stay=0;for(const[f,s,l]of[...pairs.values()].sort((a,b)=>b[0]-a[0])){if(out.has(s)||out.has(l))continue;if(f>.5){out.add(s);gone.push(s.id);continue}
  const fit=(b,q)=>{const Q=ringOf(q);let best=null;for(let side=0;side<4;side++)for(let c=1;c<80;c++){const V=trim(b.pts,side,c*.15);if(!V||V.area<b.area*.55||V.w<2||V.d<2||best&&V.area<=best.area)break;const[X,Z]=local(b,V.x,V.z);if(!touch(ringOf(b,V.pts,X,Z),Q)){best={...V,X,Z};break}}return best};
  if(!touch(ringOf(s),ringOf(l)))continue;const a=fit(s,l),b=fit(l,s),la=a?s.area-a.area:1e9,lb=b?l.area-b.area:1e9;if(!a&&!b){stay++;continue}const[q,V]=la<=lb?[s,a]:[l,b];q.x=N(V.X);q.z=N(V.Z);q.w=N(V.w);q.d=N(V.d);q.area=N(V.area);q.pts=V.pts.map(p=>p.map(N));moved.delete(q.id);cut.set(q.id,[q.id,q.x,q.z,q.w,q.d,q.area,...q.pts.flat()]);trimmed++}
for(const id of gone){moved.delete(id);cut.delete(id)}o.moved=[...moved.values()];o.cut=[...cut.values()];o.left=o.left.filter(([id])=>!gone.includes(id));console.log('pairs',pairs.size,'inside another',gone.length,'cut back',trimmed,'as they are',stay);
// a lane that still runs through a house ends at the wall on either side of it
const inside=(b,x,z)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot),dx=x-b.x,dz=z-b.z,X=dx*c-dz*s,Z=dx*s+dz*c;let r=false;for(let i=0,j=b.pts.length-1;i<b.pts.length;j=i++){const[a,e]=b.pts[i],[f,h]=b.pts[j];if((e>Z)!==(h>Z)&&X<(f-a)*(Z-e)/(h-e)+a)r=!r}return r};
const keep=new Map,byId=new Map(buildings.map(b=>[b.id,b])),cutIn=new Map;for(const[id]of o.left){const b=byId.get(id),r=hyp(b.w,b.d)/2+4;for(const e of g.edges){if(e.kind!=='service'||e.h||e.bridge||!e.pts.some((p,i)=>i&&nearSeg([b.x,b.z],e.pts[i-1],p)[0]<r))continue;const A=cutIn.get(e)||new Uint8Array(Math.ceil(e.len*2)+1);let n=0;for(let k=0;k<A.length;k++){const s=Math.min(e.len,k/2);let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const t=(s-e.cum[i])/(e.cum[i+1]-e.cum[i]),p=e.pts[i],q=e.pts[i+1];if(inside(b,p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)){n++;for(let v=-4;v<=4;v++)if(A[k+v]!==undefined)A[k+v]=1}}if(n>2)cutIn.set(e,A)}}
for(const[e,A]of cutIn){const L=[];let s=-1;for(let k=0;k<=A.length;k++){if(k<A.length&&!A[k]){if(s<0)s=k}else if(s>=0){const a=s?s/2:0,b=k>=A.length?N(e.len+.005):(k-1)/2;if(b-a>9||a===0&&b-a>4||k>=A.length&&b-a>4)L.push(a,b);s=-1}}keep.set(e.id,L)}
// whatever is no longer joined to the rest of the town goes as well
const parts=E=>{const seen=new Map;let c=0;for(const e of E){if(seen.has(e))continue;const Q=[e];seen.set(e,++c);while(Q.length){const f=Q.pop();for(const n of[f.a,f.b])for(const h of n.edges)if(!seen.has(h)){seen.set(h,c);Q.push(h)}}}return seen};
const big=P=>{const m=new Map;for(const[e,c]of P)m.set(c,(m.get(c)||0)+e.len);return[...m].sort((a,b)=>b[1]-a[1])[0][0]};
const P0=parts(g.edges),m0=big(P0),was=new Set(g.edges.filter(e=>P0.get(e)===m0).map(e=>e.id));let lost=0;
for(let turn=0;turn<4;turn++){const{g:h}=survey(),n1=Math.max(...h.edges.map(e=>e.id))+1,nodes=[...new Set(h.edges.flatMap(e=>[e.a,e.b]))],E=[];for(const e of h.edges)E[e.id]=e;E.length=n1;const K=[...keep].map(([id,L])=>[id,...L]);keepOnly(nodes,E,K);const V=E.filter(e=>e&&!e.gone),P1=parts(V),m1=big(P1);let id=n1,ch=0;const from=new Map;for(const[k,...L]of K)for(let i=0;i<L.length;i+=2)from.set(id++,[k,i]);const drop=[];
  for(const e of V){if(P1.get(e)===m1)continue;const f=from.get(e.id);if(f)drop.push(f);else if(was.has(e.id)){keep.set(e.id,[]);lost++;ch=1}}for(const[k,i]of drop.sort((a,b)=>b[1]-a[1])){keep.get(k).splice(i,2);ch=1}if(!ch)break}
const slim=new Map(o.slim.map(([i,w])=>[i,w]));
writeFileSync(new URL('../src/apart.js',import.meta.url),`// made by scripts/apart.mjs: [house, x, z], [road, width], [house, x, z, w, d, area, outline…], [road, from, to…] what is left of a lane, houses that stand inside another
export const MOVED=${JSON.stringify(o.moved)};
export const SLIM=${JSON.stringify([...slim])};
export const CUT=${JSON.stringify(o.cut)};
export const GONE=${JSON.stringify(gone)};
export const KEEP=${JSON.stringify([...keep].map(([id,L])=>[id,...L]))};
`);
console.log('moved',o.moved.length,'narrowed',slim.size,'cut',o.cut.length,'left',o.left.length,'lanes ended',keep.size,'of them gone',[...keep].filter(k=>!k[1].length).length,'cut off',lost);console.log(o.left.map(x=>x.join(' ')).join('\n'));
