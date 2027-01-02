// The city: real streets, flyovers, footprints and coast of Al Mawaleh, Al Hail and Al Sahwa, plus the game's own places.
// Pure data, no rendering. x = east, z = south, metres. Map data (c) OpenStreetMap contributors, ODbL.
import {FENCE} from './fences.js';
import {clamp,hyp} from './util.js';import {placeName} from './placename.js';import {MOVED,SLIM,CUT,KEEP,GONE} from './apart.js';
import {KINDS,NAMES,NODES,EDGES,BUILD,AREAS,WADI,PLACES,SEA,PIERS,LABELS,RAISED} from './mawaleh.js';
export const BOUNDS={x0:-2540,x1:6630,z0:-6380,z1:3560};
// the playable area ends a little before the data does, behind a barrier the player can see
export const LIM={x0:BOUNDS.x0+44,x1:BOUNDS.x1-44,z0:BOUNDS.z0+44,z1:BOUNDS.z1-44};
export const toEdge=(x,z)=>Math.min(x-LIM.x0,LIM.x1-x,z-LIM.z0,LIM.z1-z);
function nearSeg(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[hyp(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t),t]}
function graph(raw){
  const nodes=NODES.map((n,id)=>({id,x:n[0]/10,z:n[1]/10,edges:[],r:0,signal:null,core:!!n[2]}));
  const edges=EDGES.map((e,id)=>{const a=nodes[e[0]],b=nodes[e[1]],pts=[[a.x,a.z]];for(let i=6;i<e.length;i+=2)pts.push([e[i]/10,e[i+1]/10]);pts.push([b.x,b.z]);const cum=[0];for(let m=1;m<pts.length;m++)cum.push(cum[m-1]+Math.max(.01,hyp(pts[m][0]-pts[m-1][0],pts[m][1]-pts[m-1][1])));const o={id,a,b,pts,cum,len:cum[cum.length-1],kind:KINDS[e[2]],w:e[3]/10,oneway:!!(e[4]&1),bridge:e[4]>>1===1,name:NAMES[e[5]]};if(RAISED[id])o.h=RAISED[id].map(v=>v/10);a.edges.push(o);if(b!==a)b.edges.push(o);return o});
  jamea(nodes,edges);for(const e of edges)if(!e.gone&&!e.h&&SOFT.has(e.kind)){const P=soften(e.pts);if(P)setPts(e,P)}
  if(!raw){for(const[id,w]of SLIM)edges[id].w=w;keepOnly(nodes,edges,KEEP)}
  for(const n of nodes){const m=n.edges.filter(e=>e.kind!=='service');n.r=n.edges.length<3?.6:Math.max(...(m.length?m:n.edges).map(e=>e.w))/2+1.6;const big=m.filter(e=>e.kind==='arterial').length;
    if(big>=3&&!m.some(e=>e.kind==='round'||e.kind==='link'||e.kind==='highway')){const d=edgeDir(m[0],n);n.signal={ax:d[0],az:d[1],off:(Math.abs(n.x*7+n.z*3))%24}}if(n.jam!==undefined)n.signal={ax:0,az:1,off:0,k:n.jam}}
  return{nodes:nodes.filter(n=>n.edges.length),edges:edges.filter(e=>!e.gone)}}
// Al Jamea roundabout, by Jami' Al Sayyida Mazoon, drawn as the four-way signalled junction it is being turned into
export const JAMEA={x:952,z:-479};
function jamea(nodes,edges){const R=edges.filter(e=>e.kind==='round'&&hyp(e.a.x-JAMEA.x,e.a.z-JAMEA.z)<60&&hyp(e.b.x-JAMEA.x,e.b.z-JAMEA.z)<60);if(R.length!==8)return;const S=new Set(R),N=[...new Set(R.flatMap(e=>[e.a,e.b]))],arms=[];
  const cx=N.reduce((s,n)=>s+n.x,0)/N.length,cz=N.reduce((s,n)=>s+n.z,0)/N.length;JAMEA.x=cx;JAMEA.z=cz;
  for(const n of N)n.edges.filter(f=>!S.has(f)).forEach((e,i)=>{let v=n;if(i){v={id:nodes.length,x:n.x,z:n.z,edges:[e],r:0,signal:null,core:n.core};nodes.push(v);n.edges=n.edges.filter(f=>f!==e);if(e.b===n)e.b=v;else e.a=v}arms.push({n:v,e,in:e.b===v,a:Math.atan2(n.x-cx,n.z-cz)})});
  for(const e of R){e.gone=1;for(const n of[e.a,e.b])n.edges=n.edges.filter(f=>f!==e)}
  // pair the two carriageways of every street: the one leaving is next to the one arriving
  const d=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),far=q=>{const P=q.in?[...q.e.pts].reverse():q.e.pts;return P.find(p=>hyp(p[0]-cx,p[1]-cz)>85)||P[P.length-1]},ins=arms.filter(q=>q.in),outs=arms.filter(q=>!q.in),fa=q=>{const p=far(q);return Math.atan2(p[0]-cx,p[1]-cz)},used=new Set,W=[];
  for(const q of ins){const o=outs.filter(v=>!used.has(v)).sort((u,v)=>d(fa(u),fa(q))-d(fa(v),fa(q)))[0];used.add(o);const f=far(q),g=far(o),m=Math.atan2((f[0]+g[0])/2-cx,(f[1]+g[1])/2-cz),dx=Math.sin(m),dz=Math.cos(m);
    for(const v of[q,o]){const p=v===q?1:-1,X=cx+dx*25+dz*p*7,Z=cz+dz*25-dx*p*7;let P=v.in?v.e.pts:[...v.e.pts].reverse();P=P.filter(w=>hyp(w[0]-cx,w[1]-cz)>62);if(!P.length)P=[v.in?v.e.pts[0]:v.e.pts[v.e.pts.length-1]];P.push([X,Z]);if(!v.in)P.reverse();v.n.x=X;v.n.z=Z;setPts(v.e,P);v.dx=dx;v.dz=dz}W.push({q,o,m})}
  W.sort((a,b)=>a.m-b.m);W.forEach((w,i)=>w.q.n.jam=i);
  for(const a of W)for(const b of W){if(a===b)continue;const A=a.q.n,B=b.o.n,L=hyp(A.x-B.x,A.z-B.z)*.42,P=[],n=10;for(let i=0;i<=n;i++){const t=i/n,u=1-t,c0=u*u*u,c1=3*u*u*t,c2=3*u*t*t,c3=t*t*t;P.push([c0*A.x+c1*(A.x-a.q.dx*L)+c2*(B.x-b.o.dx*L)+c3*B.x,c0*A.z+c1*(A.z-a.q.dz*L)+c2*(B.z-b.o.dz*L)+c3*B.z])}const e={id:edges.length,a:A,b:B,kind:'link',w:8.6,oneway:true,bridge:false,name:'تقاطع الجامع',x:1};setPts(e,P);edges.push(e);A.edges.push(e);B.edges.push(e)}}
// the survey draws a bend as one sharp point: here it becomes a curve that stays within a metre of it, so that nothing beside the road is touched
const SOFT=new Set(['service','street','arterial']);
export function soften(P,off=1){let o=null;for(let i=1;i+1<P.length;i++){const a=P[i-1],b=P[i],c=P[i+1],x1=b[0]-a[0],z1=b[1]-a[1],x2=c[0]-b[0],z2=c[1]-b[1],l1=hyp(x1,z1),l2=hyp(x2,z2),th=Math.acos(clamp((x1*x2+z1*z2)/(l1*l2||1),-1,1));
    if(th<.17||th>2.3){o?.push(b);continue}const t=Math.min(l1*.45,l2*.45,off/Math.tan(th/4),14*Math.tan(th/2));if(t<.6){o?.push(b);continue}
    o??=P.slice(0,i);const n=Math.min(7,Math.max(2,Math.ceil(th/.2))),r=t/Math.tan(th/2),u=[x1/l1,z1/l1],A=[b[0]-u[0]*t,b[1]-u[1]*t],s=x1*z2-z1*x2>0?1:-1,C=[A[0]-u[1]*s*r,A[1]+u[0]*s*r];
    for(let k=0;k<=n;k++){const g=s*th*k/n,cs=Math.cos(g),sn=Math.sin(g),dx=A[0]-C[0],dz=A[1]-C[1];o.push([C[0]+dx*cs-dz*sn,C[1]+dx*sn+dz*cs])}}
  o?.push(P[P.length-1]);return o}
/** lanes that the survey leads through a house end at its wall: [road, from, to, from, to…] in metres are the parts that stay */
export function keepOnly(nodes,edges,K){for(const[id,...L]of K){const e=edges[id],{a,b,len,pts,cum}=e,at=s=>{let i=0;while(i<cum.length-2&&cum[i+1]<s)i++;const t=(s-cum[i])/(cum[i+1]-cum[i]),p=pts[i],q=pts[i+1];return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};for(const n of[a,b])n.edges=n.edges.filter(f=>f!==e);e.gone=1;
    for(let k=0;k<L.length;k+=2){const s=L[k],t=L[k+1],P=[at(s),...pts.filter((_,i)=>cum[i]>s+.3&&cum[i]<t-.3),at(t)],end=(v,n,p)=>{if(v)return n;const o={id:nodes.length,x:p[0],z:p[1],edges:[],r:0,signal:null,core:a.core&&b.core};nodes.push(o);return o},f={...e,id:edges.length,a:end(s<.01,a,P[0]),b:end(t>len-.02,b,P[P.length-1])};delete f.gone;delete f.dA;delete f.dB;setPts(f,P);edges.push(f);f.a.edges.push(f);f.b.edges.push(f)}}}
function setPts(e,P){e.pts=P;e.cum=[0];for(let i=1;i<P.length;i++)e.cum.push(e.cum[i-1]+Math.max(.01,hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])));e.len=e.cum[e.cum.length-1]}
// unit direction of travel leaving node n along edge e
const dirAt=(e,n)=>{const p=e.a===n?[e.pts[0],e.pts[1]]:[e.pts[e.pts.length-1],e.pts[e.pts.length-2]],l=hyp(p[1][0]-p[0][0],p[1][1]-p[0][1]);return[(p[1][0]-p[0][0])/l,(p[1][1]-p[0][1])/l]}
export const edgeDir=(e,n)=>e.a===n?e.dA??=dirAt(e,n):e.dB??=dirAt(e,n);
// 'g' | 'y' | 'r' for traffic arriving at node n along edge e
export function signalState(n,e,t){if(!n.signal)return'g';if(n.signal.k!==undefined){if(e.x)return'g';const p=(t+n.signal.k*9)%36;return p<6.5?'g':p<8?'y':'r'}const d=edgeDir(e,n),same=Math.abs(d[0]*n.signal.ax+d[1]*n.signal.az)>.7,p=(t+n.signal.off+(same?0:12))%24;return p<9?'g':p<11?'y':'r'}

// A* over the street graph with a small binary heap
export function route(graph,from,to,avoidOneway=true){
  if(from===to)return[];const D=new Map([[from,0]]),prev=new Map(),done=new Set(),H=[[hyp(from.x-to.x,from.z-to.z),from]];
  const push=x=>{let i=H.push(x)-1;while(i){const p=i-1>>1;if(H[p][0]<=x[0])break;H[i]=H[p];i=p}H[i]=x},pop=()=>{const r=H[0],x=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=x[0])break;H[i]=H[c];i=c}H[i]=x}return r};
  while(H.length){const u=pop()[1];if(u===to)break;if(done.has(u))continue;done.add(u);const du=D.get(u);
    for(const e of u.edges){if(avoidOneway&&e.oneway&&e.a!==u)continue;const v=e.a===u?e.b:e.a,c=du+e.len*(e.kind==='service'?1.6:1);if(c<(D.get(v)??1e9)){D.set(v,c);prev.set(v,{n:u,e});push([c+hyp(v.x-to.x,v.z-to.z),v])}}}
  if(!prev.has(to))return null;const o=[];let n=to;while(n!==from){const p=prev.get(n);o.unshift({n,e:p.e});n=p.n}return o;
}
// spatial index over street segments
let SEG;function index(g){SEG=new Map();for(const e of g.edges)for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1];for(let x=Math.floor(Math.min(a[0],b[0])/60);x<=Math.floor(Math.max(a[0],b[0])/60);x++)for(let z=Math.floor(Math.min(a[1],b[1])/60);z<=Math.floor(Math.max(a[1],b[1])/60);z++){const k=x*1000+z;let l=SEG.get(k);if(!l)SEG.set(k,l=[]);l.push(e,i)}}}
export function nearestRoad(g,x,z,kinds,core){let best=null,bd=1e9;const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let r=0;r<50&&bd>(r-1)*60;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const l=SEG.get((cx+i)*1000+cz+j);if(l)for(let q=0;q<l.length;q+=2){const e=l[q],m=l[q+1];if(kinds&&!kinds.includes(e.kind)||core&&!(e.a.core&&e.b.core))continue;const a=e.pts[m],b=e.pts[m+1],[d,t]=nearSeg([x,z],a,b);if(d<bd){bd=d;best={e,d,s:e.cum[m]+(e.cum[m+1]-e.cum[m])*t,x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:b[0]-a[0],dz:b[1]-a[1]}}}}
  if(best){const l=hyp(best.dx,best.dz)||1;best.dx/=l;best.dz/=l}return best}
const slice=(e,s0,s1)=>{const at=s=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const t=(s-e.cum[i])/(e.cum[i+1]-e.cum[i]);return[e.pts[i][0]+(e.pts[i+1][0]-e.pts[i][0])*t,e.pts[i][1]+(e.pts[i+1][1]-e.pts[i][1])*t]},n=Math.max(1,Math.ceil(Math.abs(s1-s0)/14)),o=[];for(let i=0;i<=n;i++)o.push(at(s0+(s1-s0)*i/n));return o};
// polyline along the streets between two arbitrary points
// trace(p) lists drivable points from p to the nearest street (see buildNav)
export function roadPath(g,p,q,oneway=true,trace){const pa=trace?trace(p):[],pb=trace?trace(q):[],A=pa[pa.length-1]||[p.x,p.z],B=pb[pb.length-1]||[q.x,q.z],a=nearestRoad(g,A[0],A[1],0,1),b=nearestRoad(g,B[0],B[1],0,1),tail=[...pb].reverse().concat([[q.x,q.z]]);let best=null,bl=1e9;
  if(a.e===b.e&&(!oneway||!a.e.oneway||b.s>=a.s)){best={same:1};bl=Math.abs(a.s-b.s)}
  for(const n of[a.e.a,a.e.b]){if(oneway&&a.e.oneway&&n===a.e.a)continue;for(const m of[b.e.a,b.e.b]){if(oneway&&b.e.oneway&&m===b.e.b)continue;const r=route(g,n,m,oneway);if(!r)continue;const l=(n===a.e.a?a.s:a.e.len-a.s)+(m===b.e.a?b.s:b.e.len-b.s)+r.reduce((s,x)=>s+x.e.len,0);if(l<bl){bl=l;best={n,m,r}}}}
  if(!best)return[...pa,...tail];if(best.same)return[...pa,...slice(a.e,a.s,b.s),...tail];const o=pa;o.push(...slice(a.e,a.s,best.n===a.e.a?0:a.e.len));let n=best.n;for(const x of best.r){o.push(...slice(x.e,x.e.a===n?0:x.e.len,x.e.a===n?x.e.len:0).slice(1));n=x.n}o.push(...slice(b.e,best.m===b.e.a?0:b.e.len,b.s).slice(1),...tail);return o}

/** the way as a list of roads, for a car that drives itself: the first road, the end it leaves from, the roads after it, and where on the last one to stop.
    Turning round on the spot counts as a long detour (h: heading of the car) */
export function roadWay(g,p,q,h){const a=nearestRoad(g,p.x,p.z,0,1),b=nearestRoad(g,q.x,q.z,0,1);if(!a||!b)return null;// q.face: it has to arrive heading that way
  const wrong=q.face===undefined?()=>0:on=>(Math.sin(q.face)*b.dx+Math.cos(q.face)*b.dz)*(on?1:-1)<0?1e4:0;const back=n=>{const s=n===a.e.b?1:-1;return(Math.sin(h)*a.dx+Math.cos(h)*a.dz)*s<-.25?420:0},dst={e:b.e,x:b.x,z:b.z};let best=null,bl=1e9;
  if(a.e===b.e)for(const n of[a.e.b,a.e.a]){const f=n===a.e.b;if(!f&&a.e.oneway||(f?b.s<a.s+6:b.s>a.s-6))continue;const l=Math.abs(a.s-b.s)+back(n)+wrong(f);if(l<bl){bl=l;best={n,L:[]}}}
  for(const n of[a.e.a,a.e.b]){if(a.e.oneway&&n===a.e.a)continue;for(const m of[b.e.a,b.e.b]){if(b.e.oneway&&m===b.e.b)continue;const r=route(g,n,m,true);if(!r||r[0]?.e===a.e||r.some((x,i)=>i&&r[i-1].e===x.e)||(r.length?r[r.length-1].e===b.e:a.e===b.e))continue;const l=(n===a.e.a?a.s:a.e.len-a.s)+(m===b.e.a?b.s:b.e.len-b.s)+r.reduce((s,x)=>s+x.e.len,0)+back(n)+wrong(m===b.e.a);if(l<bl){bl=l;best={n,L:[...r.map(x=>x.e),b.e]}}}}
  return best&&{e:a.e,from:best.n===a.e.a?a.e.b:a.e.a,x:a.x,z:a.z,off:a.d,way:best.L,dst,len:bl}}

/* ---------- buildings ---------- */
// ty: 0 villa 1 shops 2 flats 3 outbuilding 4 mosque 5 stadium stand 6 large public 7 canopy. y = yard margins front, back, left, right
// the clock tower's own base and the park pavilions are drawn by hand in sights.js
const HAND=[[4773,2594,48],[4499,2157,92]];
const buildings=BUILD.map((b,id)=>{const w=b[4]/10,d=b[5]/10,p=[];if(b.length>11)for(let i=11;i<b.length;i+=2)p.push([b[i]/10,b[i+1]/10]);else p.push([-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]);let A=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];A+=q[0]*r[1]-r[0]*q[1]});if(A<0)p.reverse();
  return{id,ty:b[0],x:b[1]/10,z:b[2]/10,rot:b[3]/1000,w,d,fl:b[6],y:b.slice(7,11).map(v=>v/2),pts:p,area:Math.abs(A)/2,seed:Math.imul(id+11,2654435761)>>>0,gate:0}}).filter(b=>!HAND.some(h=>hyp(b.x-h[0],b.z-h[1])<h[2])&&!(b.ty===8&&Math.abs(b.x-4380)<75&&b.z>1125&&b.z<1190));
{const b=buildings.find(b=>b.ty===6&&hyp(b.x-2052,b.z-2276)<12);if(b)b.ty=1}
for(const b of buildings){b.fenced=b.ty===0&&b.y[0]>1.2&&b.y[2]+b.y[3]>1;const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3];b.gate=L1-L0<7?0:(b.seed&1?L0+3.4:L1-3.4)}
export const floorH=b=>[3.35,3.3,3.25,2.9,4.2,3.4,4,5.2][b.ty];
// height of the garden wall, the same for what is drawn and what is climbed
/** the garden wall of a house whose front stands on the edge of its plot: pieces of wall [x0,z0,x1,z1] beside and behind it, and the small door in it [x,z] */
export function sideWalls(b){const[,B,L,R]=b.y,w=b.w/2,d=b.d/2,L0=-w-L,L1=w+R,D0=-d-B,o=[];if(B)o.push([L0,D0,L1,D0]);if(L){o.push([L0,D0,L0,d]);if(!B)o.push([L0,-d,-w,-d])}else if(B)o.push([-w,D0,-w,-d]);if(R){o.push([L1,D0,L1,d]);if(!B)o.push([w,-d,L1,-d])}else if(B)o.push([w,D0,w,-d]);
  // the strip beside the front is closed by a wall with a door for people
  let door=null;for(const[a,e]of[[L,-1],[R,1]])if(a){const m=e*(w+a/2);if(!door){door=[m,d];const g=.55;if(a/2-g>.15){o.push(e<0?[L0,d,m-g,d]:[w,d,m-g,d],e<0?[m+g,d,-w,d]:[m+g,d,L1,d])}}else o.push(e<0?[L0,d,-w,d]:[w,d,L1,d])}
  return{o,door,box:[L0,D0,L1,d]}}
export const fenceH=b=>1.9+((b.seed>>>4)%6)*.09;
export const topOf=b=>b.ty===4?6.5:b.ty===5?9:b.ty===1?4.1+(b.fl-1)*3.3:.45+b.fl*floorH(b);
const META={fort:['حصن الموالح',116,92,2],farm:['مزرعة النخيل',150,66,2],rig:['موقع الحفر',84,84,1],hotel:['فندق الموالح',86,62,2],market:['سوق الموالح',96,70,0],workshop:['مصنع اللبان',90,56,2],police:['مركز الشرطة',66,56,-1],showroom:['وكالة ومعرض السيارات',68,46,-1],garage:['كراج أبو ناصر',66,44,1],clinic:['المستشفى',60,50,2],college:['كلية مسقط',90,60,2],airline:['مركز الطيران',62,48,2],engineer:['مكتب الهندسة',58,44,2],park:['حديقة الموالح',150,66,2],cafe:['كرك الوادي',44,42,2],home:['بيتك',30,30,1]};
export const pois=PLACES.filter(p=>META[p[0]]).map(([id,x,z,rot])=>{const[name,w,d,front]=META[id];return{id,name,x,z,rot,w,d,front}});
export const local=(p,a,b)=>{const c=Math.cos(p.rot),s=Math.sin(p.rot);return[p.x+a*c+b*s,p.z-a*s+b*c]};
const byArea=(ty,x,z)=>buildings.filter(b=>b.ty===ty&&!b.biz).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z))[0];
const frontOf=(b,g=3)=>local(b,0,b.d/2+g);
// the main door of a big building is on its longest wall facing the front
const mainDoor=(b,out,shop)=>{let m=[-1e9,0,0];const P=b.pts;let A=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]});const g=A>0?1:-1;P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=hyp(q[0]-p[0],q[1]-p[1])||1,nx=(q[1]-p[1])/l*g,nz=-(q[0]-p[0])/l*g,x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,v=nz>.7?l+z*.6:-99;const c=Math.max(1,Math.round(l/5)),o=shop?-l/2+((c>>1)+.5)*l/c:0;if(v>m[0])m=[v,x+nx*out+nz*o,z+nz*out-nx*o]});return local(b,m[1],m[2])};
/** the ground before the door of a shop */
export const shopDoor=b=>mainDoor(b,2.7,true);
const real=(id,name,b)=>{const[x,z]=id==='mall'?mainDoor(b,9):frontOf(b,6);b.biz=id;if(id==='mall')b.fl=3;return{id,name,x,z,rot:b.rot,w:b.w,d:b.d,real:b,at:b.ty===0?local(b,b.fenced?b.gate:0,b.d/2+(b.fenced?b.y[0]:0)+2.4):mainDoor(b,id==='mall'?9:3.4,b.ty===1)}};
const BIZ=[['grocery','بقالة النور',150,-260],['barber','حلاق الموالح',60,-330],['grill','مشاكيك بو سالم',-60,-500],['wash','مغسلة المواتر',250,-350],['gym','نادي اللياقة',-300,-540],['tailor','خياط دشاديش',-150,-530],['courier','مكتب التوصيل',0,-520],['halwa','حلوى خالة مريم',120,-300],['swahili','مطبخ زنجبار',-30,-440],['fish','مطعم البحر',200,-300],['omani','المطبخ العماني',-210,-560],['pets','بيت الأليف',300,-380],['furn','أثاث الموالح',-120,-460],['decor','بيت الديكور',90,-420],['salon','صالون الياسمين',20,-380]];
import {layout,brandOf} from './stations.js';
// every petrol station of the map gets a forecourt: the mapped roof where there is one, otherwise a new one on free ground beside it
function stationsOf(g){const near=(x,z,r)=>buildings.filter(b=>hyp(b.x-x,b.z-z)<r),road=(x,z)=>nearestRoad(g,x,z)?.d??99,hard=(x,z)=>{const r=nearestRoad(g,x,z,['highway','arterial','link','street','round']);return r?r.d-r.e.w/2:99},used=new Set;let id=1+buildings.reduce((m,b)=>Math.max(m,b.id),0);
  for(const[t,n,x,z]of LABELS){if(t!=='fuel'||/الغاز/.test(n))continue;let b=near(x,z,48).filter(b=>b.ty===7&&!used.has(b)).sort((a,c)=>hyp(a.x-x,a.z-z)-hyp(c.x-x,c.z-z))[0];
    if(!b){const r=nearestRoad(g,x,z,['highway','arterial','link','street']),rot=r?Math.atan2(-r.dz,r.dx):0,all=near(x,z,95);let ok=null;for(const[w,d]of[[24,13],[17,11],[12,9]]){for(let q=0;q<90&&!ok;q++){const R=q*.42,a=q*2.4,X=x+Math.sin(a)*R,Z=z+Math.cos(a)*R,C=Math.cos(rot),S=Math.sin(rot),pt=[-1,-.5,0,.5,1].flatMap(i=>[-1,0,1].map(j=>[X+i*w/2*C+j*d/2*S,Z-i*w/2*S+j*d/2*C]));if(pt.every(p=>road(...p)>3.6&&hard(...p)>4)&&all.every(b=>{const c=Math.cos(b.rot),s=Math.sin(b.rot);return pt.every(p=>{const dx=p[0]-b.x,dz=p[1]-b.z;return Math.abs(dx*c-dz*s)>b.w/2+2.5||Math.abs(dx*s+dz*c)>b.d/2+2.5})}))ok=[X,Z,w,d]}if(ok)break}
      if(!ok)continue;const[X,Z,w,d]=ok;b={id:id++,ty:7,x:X,z:Z,rot,w,d,fl:1,y:[0,0,0,0],pts:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],area:w*d,seed:Math.imul(id+11,2654435761)>>>0,gate:0,fenced:false};buildings.push(b)}
    used.add(b);b.fuel={n:placeName(n),brand:brandOf(n),...layout(b,road)}}
  // a block of flats that the map draws under the roof of a station gives way: it is cut back to beside the forecourt
  for(const b of used)for(const q of near(b.x,b.z,90)){if(q.ty===7||q.pts.length!==4||q.area<120)continue;const c=Math.cos(q.rot),n=Math.sin(q.rot),L=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const[x,z]=local(b,i*b.w/2,j*b.d/2),dx=x-q.x,dz=z-q.z;return[dx*c-dz*n,dx*n+dz*c]});let k=0;for(let i=0;i<10;i++)for(let j=0;j<10;j++){const[x,z]=local(b,(i/9-.5)*b.w,(j/9-.5)*b.d),dx=x-q.x,dz=z-q.z;if(Math.abs(dx*c-dz*n)<q.w/2&&Math.abs(dx*n+dz*c)<q.d/2)k++}if(k<12)continue;
    const X=L.map(p=>p[0]),Z=L.map(p=>p[1]),W=q.w/2,D=q.d/2,g=1.6,o=[[-W,Math.min(...X)-g,-D,D],[Math.max(...X)+g,W,-D,D],[-W,W,-D,Math.min(...Z)-g],[-W,W,Math.max(...Z)+g,D]].filter(r=>r[1]-r[0]>8&&r[3]-r[2]>8).sort((a,b)=>(b[1]-b[0])*(b[3]-b[2])-(a[1]-a[0])*(a[3]-a[2]))[0];if(!o)continue;[q.x,q.z]=local(q,(o[0]+o[1])/2,(o[2]+o[3])/2);q.w=o[1]-o[0];q.d=o[3]-o[2];q.pts=[[-q.w/2,-q.d/2],[q.w/2,-q.d/2],[q.w/2,q.d/2],[-q.w/2,q.d/2]];q.area=q.w*q.d}}
/** houses the survey left on the asphalt, put right beforehand by scripts/apart.mjs: moved back, cut to size, or the lane beside them made narrower.
    sx, sz keep the surveyed place, by which homes are known */
function apart(){const B=new Map(buildings.map(b=>[b.id,b])),to=(b,x,z)=>{b.sx??=b.x;b.sz??=b.z;b.x=x;b.z=z};for(const[id,x,z]of MOVED)to(B.get(id),x,z);
  for(const[id,x,z,w,d,area,...p]of CUT){const b=B.get(id);to(b,x,z);b.w=w;b.d=d;b.area=area;b.pts=[];for(let i=0;i<p.length;i+=2)b.pts.push([p[i],p[i+1]]);if(b.gate)b.gate=Math.sign(b.gate)*Math.max(0,b.w/2+(b.gate<0?b.y[2]:b.y[3])-3.4)}
  const out=new Set(GONE);let n=0;for(const b of buildings)if(!out.has(b.id))buildings[n++]=b;buildings.length=n}
/** the survey as it is, for scripts/apart.mjs */
export const survey=()=>{const g=graph(1);index(g);return{g,buildings,SEG,nearSeg}};
let cache;
export function buildMap(){if(cache)return cache;const g=graph();index(g);
  apart();
  // walls round the villas that the survey shows without one (scripts/fences.mjs)
  {const B=new Map(buildings.map(b=>[b.id,b]));for(let i=0;i<FENCE.length;i+=5){const b=B.get(FENCE[i]);if(!b||b.ty!==0||b.fenced)continue;b.y=[1,2,3,4].map(k=>FENCE[i+k]/2);if(b.y[0]){b.fenced=true;const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3];b.gate=L1-L0<7?0:(b.seed&1?L0+3.4:L1-3.4)}else b.part=true}}
  // real places used by the story and jobs
  const mos=byArea(4,470,-346),fuel=byArea(7,845,-355),st=buildings.filter(b=>b.ty===5)[0],nearB=(x,z,min)=>buildings.filter(b=>b.area>min&&hyp(b.x-x,b.z-z)<260).sort((a,b)=>b.area-a.area)[0],spots=[real('mall','سيتي سنتر',nearB(4415,1236,3000)),real('mosque','جامع السيدة ميزون',mos),real('fuel','شيشة البترول',fuel),{...real('pitch','مجمع السيب الرياضي',st)}];
  // a shop front must open on free ground, not on the back of a neighbour
  const clear=b=>[2.7,5.5,8.5].every(o=>{const[x,z]=mainDoor(b,o,true);return!buildings.some(q=>{if(q===b||q.ty>=7)return false;const c=Math.cos(q.rot),s=Math.sin(q.rot),X=x-q.x,Z=z-q.z;return Math.abs(X*c-Z*s)<q.w/2+.5&&Math.abs(X*s+Z*c)<q.d/2+.5})});
  const biz=BIZ.map(([id,name,x,z])=>{const b=buildings.filter(b=>b.ty===1&&!b.biz&&hyp(b.x-x,b.z-z)<900).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z)).find(clear)||byArea(1,x,z);b.biz=id;const[X,Z]=mainDoor(b,2.7,true);return{id,name,x:X,z:Z,rot:b.rot}});
  stationsOf(g);const m={...g,buildings,pois,biz,spots,sights:SIGHTS,wadi:WADI,areas:[...AREAS].sort((a,b)=>ORD.indexOf(a[0])-ORD.indexOf(b[0])),piers:PIERS,labels:[...LABELS.map(([t,n,...r])=>[t,placeName(n),...r]),['tower','تقاطع الجامع',JAMEA.x,JAMEA.z]],poi:id=>pois.find(p=>p.id===id)||spots.find(p=>p.id===id)||SIGHTS.find(p=>p.id===id)};
  m.near=index2(m);m.sea=seaField();m.deck=decks(m);return cache=m}
const ORD=[9,3,7,6,4,8];
// real places worth a visit; x,z is where a visitor arrives
export const SIGHTS=[{id:'sahwa',name:'برج الصحوة',x:4738,z:2560},{id:'sahwapark',name:'منتزه الصحوة',x:4405,z:2160},{id:'central',name:'سوق الموالح المركزي',x:2064,z:2194,rot:0},{id:'beach',name:'شاطئ الحيل',x:3210,z:-4184},{id:'mouj',name:'مرسى الموج',x:6428,z:-2378},{id:'busstop',name:'مواقف الباصات',x:4456,z:2484}];
/* ---------- streaming cells ---------- */
export const CELL=128,ckey=(i,j)=>(i+512)*2048+j+512;
// what touches each 128 m cell
function index2(m){const C=new Map(),of=(i,j)=>{const k=ckey(i,j);let c=C.get(k);if(!c)C.set(k,c={i,j,x:(i+.5)*CELL,z:(j+.5)*CELL,b:[],e:[],a:[],w:[],r:[]});return c},fl=v=>Math.floor(v/CELL);
  const box=(x0,z0,x1,z1,k,o)=>{for(let i=fl(x0);i<=fl(x1);i++)for(let j=fl(z0);j<=fl(z1);j++){const L=of(i,j)[k];if(L[L.length-1]!==o)L.push(o)}};
  for(const b of m.buildings)of(fl(b.x),fl(b.z)).b.push(b);
  for(const e of m.edges){const g=e.w/2+4;for(let q=0;q+1<e.pts.length;q++){const a=e.pts[q],b=e.pts[q+1],n=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/90));for(let k=0;k<n;k++){const x0=a[0]+(b[0]-a[0])*k/n,z0=a[1]+(b[1]-a[1])*k/n,x1=a[0]+(b[0]-a[0])*(k+1)/n,z1=a[1]+(b[1]-a[1])*(k+1)/n;box(Math.min(x0,x1)-g,Math.min(z0,z1)-g,Math.max(x0,x1)+g,Math.max(z0,z1)+g,'e',e);if(e.h)box(Math.min(x0,x1)-g,Math.min(z0,z1)-g,Math.max(x0,x1)+g,Math.max(z0,z1)+g,'r',e)}}}
  for(const a of m.areas){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=1;i<a.length;i+=2){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);z0=Math.min(z0,a[i+1]);z1=Math.max(z1,a[i+1])}box(x0,z0,x1,z1,'a',a)}
  for(const w of m.wadi)for(let i=0;i+3<w.length;i+=2)box(Math.min(w[i],w[i+2])-9,Math.min(w[i+1],w[i+3])-9,Math.max(w[i],w[i+2])+9,Math.max(w[i+1],w[i+3])+9,'w',w);
  const none={b:[],e:[],a:[],w:[],r:[]};return{cells:C,at:(x,z)=>C.get(ckey(fl(x),fl(z)))||none,get:(i,j)=>C.get(ckey(i,j)),of}}
/* ---------- sea ---------- */
// metres to the shore: positive in the water, negative on land
function seaField(){const{s,w,h,x,z,rle}=SEA,d=new Uint8Array(w*h);let p=0;for(let i=0;i<rle.length;i+=2){d.fill(rle[i],p,p+rle[i+1]);p+=rle[i+1]}
  const at=(X,Z)=>{const a=clamp((X-x)/s-.5,0,w-1.001),b=clamp((Z-z)/s-.5,0,h-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*w+i;return(d[k]*(1-u)+d[k+1]*u)*(1-v)+(d[k+w]*(1-u)+d[k+w+1]*u)*v-128};const f={d,w,h,s,x,z};return{at,...f,field:f}}
/* ---------- flyovers ---------- */
// height of the road surface under a point; y = where the asker is now, so traffic below a bridge stays below
function decks(m){const at=(x,z,y=0,info)=>{const L=m.near.at(x,z).r;let best=0;for(let q=0;q<L.length;q++){const e=L[q],R=e.w/2+.9;for(let i=0;i+1<e.pts.length;i++){if(e.h[i]<.03&&e.h[i+1]<.03)continue;const a=e.pts[i],b=e.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t;if(ex*ex+ez*ez>R*R)continue;const h=e.h[i]+(e.h[i+1]-e.h[i])*t;if(h>best&&h<=y+2.4){best=h;if(info)info.e=e}}}return best};return at}
export const heightOn=(e,s)=>{if(!e.h)return 0;let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const t=clamp((s-e.cum[i])/(e.cum[i+1]-e.cum[i]||1),0,1);return e.h[i]+(e.h[i+1]-e.h[i])*t};

// 1 m surface raster, computed per cell when somebody asks
// 0 sand 1 asphalt 2 pavement 3 grass 4 forecourt 5 wadi gravel 6 pitch 7 cemetery 8 car park or apron 9 water
export function raster(m){const N=CELL,T=new Map();
  function make(i,j){const d=new Uint8Array(N*N),X0=i*N,Z0=j*N,c=m.near.get(i,j);
    const poly=(P,v)=>{let lo=1e9,hi=-1e9;for(const p of P){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}for(let z=Math.max(Z0,Math.floor(lo));z<Math.min(Z0+N,hi);z++){const X=[];for(let q=0;q<P.length;q++){const a=P[q],b=P[(q+1)%P.length],y=z+.5;if(a[1]>y!==b[1]>y)X.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}X.sort((a,b)=>a-b);for(let q=0;q+1<X.length;q+=2)for(let x=Math.max(X0,Math.round(X[q]));x<Math.min(X0+N,Math.round(X[q+1]));x++)d[(z-Z0)*N+x-X0]=v}};
    const line=(pts,R,v,on)=>{for(let q=0;q+1<pts.length;q++){const a=pts[q],b=pts[q+1],x0=Math.max(X0,Math.floor(Math.min(a[0],b[0])-R)),x1=Math.min(X0+N-1,Math.max(a[0],b[0])+R),z0=Math.max(Z0,Math.floor(Math.min(a[1],b[1])-R)),z1=Math.min(Z0+N-1,Math.max(a[1],b[1])+R);if(x0>x1||z0>z1)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,R2=R*R;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const px=x+.5-a[0],pz=z+.5-a[1],t=clamp((px*dx+pz*dz)/l2,0,1),ex=px-dx*t,ez=pz-dz*t;if(ex*ex+ez*ez<R2&&(on===undefined||d[(z-Z0)*N+x-X0]===on))d[(z-Z0)*N+x-X0]=v}}};
    const pairs=a=>{const o=[];for(let q=0;q<a.length;q+=2)o.push([a[q],a[q+1]]);return o};
    if(c){for(const w of c.w)line(pairs(w),8.5,5);for(const a of c.a)poly(pairs(a.slice(1)),a[0]===4?8:a[0])}
    for(const p of m.pois){const R=hyp(p.w,p.d)/2;if(p.x+R<X0||p.x-R>X0+N||p.z+R<Z0||p.z-R>Z0+N)continue;poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>local(p,a*p.w/2,b*p.d/2)),p.id==='park'||p.id==='farm'?3:p.id==='rig'?0:4)}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of m.near.get(i+a,j+b)?.b||[])if(q.ty===6&&q.pts.length>5)poly(q.pts.map(p=>{const l=hyp(p[0],p[1])||1;return local(q,p[0]*(1+7/l),p[1]*(1+7/l))}),4);else if(q.ty===1||q.ty===2||q.ty===6||q.ty>=7)poly([[-q.w/2-1,-q.d/2-1],[q.w/2+1,-q.d/2-1],[q.w/2+1,q.d/2+5],[-q.w/2-1,q.d/2+5]].map(v=>local(q,...v)),q.ty===8?8:4);
    if(c)for(const e of c.e)if(VERGE[e.kind]&&!e.x)line(e.pts,e.w/2+WALK(e)+VERGE[e.kind],3,0);
    if(m.sea.at(X0+N/2,Z0+N/2)>-100)for(let z=0;z<N;z++)for(let x=0;x<N;x++){const v=m.sea.at(X0+x+.5,Z0+z+.5);if(v>.5)d[z*N+x]=10}
    if(c){for(const e of c.e)if(e.kind!=='service')line(e.pts,e.w/2+WALK(e),2);for(const e of c.e)line(e.pts,e.w/2,1);for(const q of m.bends||[])if(q.C[0]>X0-12&&q.C[0]<X0+N+12&&q.C[1]>Z0-12&&q.C[1]<Z0+N+12)poly([q.X,...q.arc],1)}
    return d}
  let li=1e9,lj=0,ld=null;const tile=(i,j)=>{const k=ckey(i,j);let t=T.get(k);if(!t){t=make(i,j);if(T.size>900)T.delete(T.keys().next().value);T.set(k,t)}return t};
  return{tile,at:(x,z)=>{if(x<BOUNDS.x0-90||x>BOUNDS.x1+90||z<BOUNDS.z0-90||z>BOUNDS.z1+90)return 0;const i=Math.floor(x/N),j=Math.floor(z/N);if(i!==li||j!==lj){ld=tile(i,j);li=i;lj=j}return ld[(Math.floor(z)-j*N)*N+Math.floor(x)-i*N]}}}
const VERGE={highway:5.5,arterial:3.4,link:3.4};
export const WALK=e=>e.x?0:e.kind==='street'?1.7:e.kind==='service'?0:2.3;
// drivable way from any point to the nearest street, found by a small local flood
export function buildNav(surf,blocked){const S=2.5,R=110,W=R*2+1;return p=>{const seen=new Int32Array(W*W).fill(-1),Q=[R*W+R];seen[Q[0]]=-2;const X=c=>p.x+(c%W-R)*S,Z=c=>p.z+((c/W|0)-R)*S;for(let k=0;k<Q.length&&k<26000;k++){const c=Q[k];if(surf.at(X(c),Z(c))===1&&k){const o=[];let q=c,n=0;while(q>=0&&seen[q]!==-2){if(n++%4===0)o.unshift([X(q),Z(q)]);q=seen[q]}return o}const i=c%W,j=c/W|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,t=y*W+x;if(x<0||y<0||x>=W||y>=W||seen[t]!==-1||blocked(p.x+(x-R)*S,p.z+(y-R)*S))continue;seen[t]=c;Q.push(t)}}return[]}}
