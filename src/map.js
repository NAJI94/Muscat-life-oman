// The district: real streets and building footprints of South Al Mawaleh, plus the game's own landmarks.
// Pure data, no rendering. x = east, z = south, metres. Map data (c) OpenStreetMap contributors, ODbL.
import {TAU,clamp,hyp} from './util.js';
import {KINDS,NAMES,NODES,EDGES,BUILD,AREAS,WADI,PLACES} from './mawaleh.js';
export const BOUNDS={x0:-1500,x1:1500,z0:-1130,z1:1130};
function nearSeg(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[hyp(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t),t]}
function graph(){
  const nodes=NODES.map((n,id)=>({id,x:n[0]/10,z:n[1]/10,edges:[],r:0,signal:null,core:!!n[2]}));
  const edges=EDGES.map((e,id)=>{const a=nodes[e[0]],b=nodes[e[1]],pts=[[a.x,a.z]];for(let i=6;i<e.length;i+=2)pts.push([e[i]/10,e[i+1]/10]);pts.push([b.x,b.z]);const cum=[0];for(let m=1;m<pts.length;m++)cum.push(cum[m-1]+Math.max(.01,hyp(pts[m][0]-pts[m-1][0],pts[m][1]-pts[m-1][1])));const o={id,a,b,pts,cum,len:cum[cum.length-1],kind:KINDS[e[2]],w:e[3]/10,oneway:!!e[4],name:NAMES[e[5]]};a.edges.push(o);if(b!==a)b.edges.push(o);return o});
  for(const n of nodes){const m=n.edges.filter(e=>e.kind!=='service');n.r=n.edges.length<3?.6:Math.max(...(m.length?m:n.edges).map(e=>e.w))/2+1.6;const big=m.filter(e=>e.kind==='arterial').length;
    if(big>=3&&!m.some(e=>e.kind==='round'||e.kind==='link'||e.kind==='highway')){const d=edgeDir(m[0],n);n.signal={ax:d[0],az:d[1],off:(Math.abs(n.x*7+n.z*3))%24}}}
  return{nodes,edges}}
// unit direction of travel leaving node n along edge e
export function edgeDir(e,n){const p=e.a===n?[e.pts[0],e.pts[1]]:[e.pts[e.pts.length-1],e.pts[e.pts.length-2]],l=hyp(p[1][0]-p[0][0],p[1][1]-p[0][1]);return[(p[1][0]-p[0][0])/l,(p[1][1]-p[0][1])/l]}
// 'g' | 'y' | 'r' for traffic arriving at node n along edge e
export function signalState(n,e,t){if(!n.signal)return'g';const d=edgeDir(e,n),same=Math.abs(d[0]*n.signal.ax+d[1]*n.signal.az)>.7,p=(t+n.signal.off+(same?0:12))%24;return p<9?'g':p<11?'y':'r'}

export function route(graph,from,to,avoidOneway=true){
  const D=new Map([[from,0]]),prev=new Map(),open=new Set([from]);
  while(open.size){let u=null,b=1e9;for(const n of open)if(D.get(n)<b){b=D.get(n);u=n}open.delete(u);if(u===to)break;
    for(const e of u.edges){if(avoidOneway&&e.oneway&&e.a!==u)continue;const v=e.a===u?e.b:e.a,c=b+e.len;if(c<(D.get(v)??1e9)){D.set(v,c);prev.set(v,{n:u,e});open.add(v)}}}
  if(from!==to&&!prev.has(to))return null;const o=[];let n=to;while(n!==from){const p=prev.get(n);o.unshift({n,e:p.e});n=p.n}return o;
}
// spatial index over street segments
let SEG;function index(g){SEG=new Map();for(const e of g.edges)for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1];for(let x=Math.floor(Math.min(a[0],b[0])/60);x<=Math.floor(Math.max(a[0],b[0])/60);x++)for(let z=Math.floor(Math.min(a[1],b[1])/60);z<=Math.floor(Math.max(a[1],b[1])/60);z++){const k=x*1000+z;let l=SEG.get(k);if(!l)SEG.set(k,l=[]);l.push(e,i)}}}
export function nearestRoad(g,x,z,kinds){let best=null,bd=1e9;const cx=Math.floor(x/60),cz=Math.floor(z/60);for(let r=0;r<50&&bd>(r-1)*60;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const l=SEG.get((cx+i)*1000+cz+j);if(l)for(let q=0;q<l.length;q+=2){const e=l[q],m=l[q+1];if(kinds&&!kinds.includes(e.kind))continue;const a=e.pts[m],b=e.pts[m+1],[d,t]=nearSeg([x,z],a,b);if(d<bd){bd=d;best={e,d,s:e.cum[m]+(e.cum[m+1]-e.cum[m])*t,x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:b[0]-a[0],dz:b[1]-a[1]}}}}
  if(best){const l=hyp(best.dx,best.dz)||1;best.dx/=l;best.dz/=l}return best}
export const nearestNode=(g,x,z)=>g.nodes.reduce((b,n)=>{const d=hyp(n.x-x,n.z-z);return d<b[1]?[n,d]:b},[null,1e9])[0];
const slice=(e,s0,s1)=>{const at=s=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const t=(s-e.cum[i])/(e.cum[i+1]-e.cum[i]);return[e.pts[i][0]+(e.pts[i+1][0]-e.pts[i][0])*t,e.pts[i][1]+(e.pts[i+1][1]-e.pts[i][1])*t]},n=Math.max(1,Math.ceil(Math.abs(s1-s0)/14)),o=[];for(let i=0;i<=n;i++)o.push(at(s0+(s1-s0)*i/n));return o};
// polyline along the streets between two arbitrary points
// trace(p) lists drivable points from p to the nearest street (see buildNav)
export function roadPath(g,p,q,oneway=true,trace){const pa=trace?trace(p):[],pb=trace?trace(q):[],A=pa[pa.length-1]||[p.x,p.z],B=pb[pb.length-1]||[q.x,q.z],a=nearestRoad(g,A[0],A[1]),b=nearestRoad(g,B[0],B[1]),tail=[...pb].reverse().concat([[q.x,q.z]]);let best=null,bl=1e9;
  if(a.e===b.e&&(!oneway||!a.e.oneway||b.s>=a.s)){best={same:1};bl=Math.abs(a.s-b.s)}
  for(const n of[a.e.a,a.e.b]){if(oneway&&a.e.oneway&&n===a.e.a)continue;for(const m of[b.e.a,b.e.b]){if(oneway&&b.e.oneway&&m===b.e.b)continue;const r=route(g,n,m,oneway);if(!r)continue;const l=(n===a.e.a?a.s:a.e.len-a.s)+(m===b.e.a?b.s:b.e.len-b.s)+r.reduce((s,x)=>s+x.e.len,0);if(l<bl){bl=l;best={n,m,r}}}}
  if(!best)return[...pa,...tail];if(best.same)return[...pa,...slice(a.e,a.s,b.s),...tail];const o=pa;o.push(...slice(a.e,a.s,best.n===a.e.a?0:a.e.len));let n=best.n;for(const x of best.r){o.push(...slice(x.e,x.e.a===n?0:x.e.len,x.e.a===n?x.e.len:0).slice(1));n=x.n}o.push(...slice(b.e,best.m===b.e.a?0:b.e.len,b.s).slice(1),...tail);return o}


/* ---------- buildings ---------- */
// ty: 0 villa 1 shops 2 flats 3 outbuilding 4 mosque 5 stadium stand 6 large public 7 canopy. y = yard margins front, back, left, right
const buildings=BUILD.map((b,id)=>{const w=b[4]/10,d=b[5]/10,p=[];if(b.length>11)for(let i=11;i<b.length;i+=2)p.push([b[i]/10,b[i+1]/10]);else p.push([-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]);let A=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];A+=q[0]*r[1]-r[0]*q[1]});if(A<0)p.reverse();
  return{id,ty:b[0],x:b[1]/10,z:b[2]/10,rot:b[3]/1000,w,d,fl:b[6],y:b.slice(7,11).map(v=>v/2),pts:p,area:Math.abs(A)/2,seed:Math.imul(id+11,2654435761)>>>0,gate:0}});
for(const b of buildings){b.fenced=b.ty===0&&b.y[0]>1.2&&b.y[2]+b.y[3]>1;const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3];b.gate=L1-L0<7?0:(b.seed&1?L0+3.4:L1-3.4)}
export const floorH=b=>[3.35,3.3,3.25,2.9,4.2,3.4,4,5.2][b.ty];
export const topOf=b=>b.ty===4?6.5:b.ty===5?9:b.ty===1?4.1+(b.fl-1)*3.3:.45+b.fl*floorH(b);
const META={fort:['حصن الموالح',116,92,2],farm:['مزرعة النخيل',150,66,2],rig:['موقع الحفر',84,84,1],mall:['مول الموالح',150,96,0],hotel:['فندق الموالح',86,62,2],market:['سوق الموالح',96,70,0],workshop:['مصنع اللبان',90,56,2],police:['مركز الشرطة',66,56,-1],showroom:['معرض المركبات',68,46,-1],garage:['كراج أبو ناصر',66,44,1],clinic:['المستشفى',60,50,2],college:['كلية مسقط',90,60,2],airline:['مركز الطيران',62,48,2],engineer:['مكتب الهندسة',58,44,2],park:['حديقة الموالح',150,66,2],cafe:['كرك الوادي',44,42,2],home:['بيتك',30,30,1]};
export const pois=PLACES.map(([id,x,z,rot])=>{const[name,w,d,front]=META[id];return{id,name,x,z,rot,w,d,front}});
export const local=(p,a,b)=>{const c=Math.cos(p.rot),s=Math.sin(p.rot);return[p.x+a*c+b*s,p.z-a*s+b*c]};
const byArea=(ty,x,z)=>buildings.filter(b=>b.ty===ty&&!b.biz).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z))[0];
const frontOf=(b,g=3)=>local(b,0,b.d/2+g);
const real=(id,name,b)=>{const[x,z]=frontOf(b,6);b.biz=id;return{id,name,x,z,rot:b.rot,w:b.w,d:b.d,real:b}};
const BIZ=[['grocery','بقالة النور',150,-260],['barber','حلاق الموالح',60,-330],['grill','مشاكيك بو سالم',-60,-500],['wash','مغسلة المواتر',250,-350],['gym','نادي اللياقة',-300,-540],['tailor','خياط دشاديش',-150,-530],['courier','مكتب التوصيل',0,-520]];
// the survey has a few footprints that touch a street or a neighbour: nudge and trim those so nothing overlaps
const corners=(b,g=0)=>b.pts.map(p=>{const l=hyp(p[0],p[1])||1;return local(b,p[0]+p[0]/l*g,p[1]+p[1]/l*g)}),shrink=(b,k)=>{b.pts=b.pts.map(p=>[p[0]*k,p[1]*k]);b.w*=k;b.d*=k;b.area*=k*k};
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const edgePts=P=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],n=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/2));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});return o};
function tidy(g){const K=['highway','arterial','street','round','link'];
  const hit=b=>{let m=0,v=null;for(const[x,z]of edgePts(corners(b))){const r=nearestRoad(g,x,z,K);if(!r)continue;const o=r.e.w/2+.5-r.d;if(o>m){m=o;const l=hyp(b.x-r.x,b.z-r.z)||1;v=[(b.x-r.x)/l,(b.z-r.z)/l]}}return m?[m,v]:null};
  for(const b of buildings){if(b.ty===5||b.ty===7)continue;let h=hit(b);if(!h)continue;for(let i=0;i<4&&h;i++){const s=Math.min(4,h[0]);b.x+=h[1][0]*s;b.z+=h[1][1]*s;h=hit(b)}for(let i=0;i<9&&h;i++){shrink(b,.9);h=hit(b)}}
  const cell=new Map(),key=(x,z)=>Math.floor(x/70)*1000+Math.floor(z/70);for(const b of buildings){const k=key(b.x,b.z);cell.has(k)?cell.get(k).push(b):cell.set(k,[b])}
  const near=b=>{const o=[];for(const i of[-1,0,1])for(const j of[-1,0,1])for(const q of cell.get(key(b.x+i*70,b.z+j*70))||[])if(q!==b&&hyp(q.x-b.x,q.z-b.z)<(hyp(q.w,q.d)+hyp(b.w,b.d))/2)o.push(q);return o};
  for(const b of buildings){if(b.ty===7)continue;for(const q of near(b)){if(q.ty===7||q.id<b.id)continue;const s=b.area<q.area?b:q,l=s===b?q:b;for(let i=0;i<10;i++){const S=corners(s),L=corners(l);if(!edgePts(S).some(p=>inside(L,...p))&&!edgePts(L).some(p=>inside(S,...p)))break;shrink(s,.93)}}}
  // garden walls stop short of streets and neighbours
  for(const b of buildings){if(!b.fenced)continue;const N=near(b).filter(q=>q.ty!==7).map(q=>corners(q)),bad=()=>{const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3],D0=-b.d/2-b.y[1],D1=b.d/2+b.y[0],o=new Set,t=(a,c,s)=>{const[x,z]=local(b,a,c),r=nearestRoad(g,x,z,K);if(r&&r.d<r.e.w/2+1.2||N.some(P=>inside(P,x,z)))s.forEach(i=>o.add(i))};for(let k=0;k<=8;k++){const u=k/8,x=L0+(L1-L0)*u,z=D0+(D1-D0)*u;t(x,D1,[0]);t(x,D0,[1]);t(L0,z,[2]);t(L1,z,[3])}return o};
    for(let i=0;i<8;i++){const o=bad();if(!o.size)break;for(const s of o)b.y[s]=Math.max(0,b.y[s]-Math.max(.5,b.y[s]*.25))}
    b.fenced=b.y[0]>1.2&&b.y[2]+b.y[3]>1;const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3];b.gate=L1-L0<7?0:(b.seed&1?L0+3.4:L1-3.4)}
}
let cache;
export function buildMap(){if(cache)return cache;const g=graph();index(g);tidy(g);
  // real places used by the story and jobs
  const mos=byArea(4,470,-346),fuel=byArea(7,845,-355),st=buildings.filter(b=>b.ty===5)[0],spots=[real('mosque','جامع السيدة ميزون',mos),real('fuel','شيشة البترول',fuel),{...real('pitch','مجمع السيب الرياضي',st)}];
  const biz=BIZ.map(([id,name,x,z])=>{const b=byArea(1,x,z);b.biz=id;const[X,Z]=frontOf(b,2.6);return{id,name,x:X,z:Z,rot:b.rot}});
  return cache={...g,buildings,pois,biz,spots,wadi:WADI,areas:AREAS,poi:id=>pois.find(p=>p.id===id)||spots.find(p=>p.id===id)}}

// 1 m surface raster: 0 sand 1 asphalt 2 pavement 3 grass 4 forecourt 5 wadi gravel 6 pitch 7 cemetery
export function raster(m){const{x0,x1,z0,z1}=BOUNDS,w=x1-x0,h=z1-z0,d=new Uint8Array(w*h);
  const poly=(P,v)=>{const zs=P.map(p=>p[1]);for(let z=Math.max(z0,Math.floor(Math.min(...zs)));z<Math.min(z1,Math.max(...zs));z++){const X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],y=z+.5;if(a[1]>y!==b[1]>y)X.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)for(let x=Math.max(x0,Math.round(X[i]));x<Math.min(x1,Math.round(X[i+1]));x++)d[(z-z0)*w+x-x0]=v}};
  const line=(pts,R,v)=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,R2=R*R;for(let z=Math.max(z0,Math.floor(Math.min(a[1],b[1])-R));z<=Math.min(z1-1,Math.max(a[1],b[1])+R);z++)for(let x=Math.max(x0,Math.floor(Math.min(a[0],b[0])-R));x<=Math.min(x1-1,Math.max(a[0],b[0])+R);x++){const px=x+.5-a[0],pz=z+.5-a[1],t=clamp((px*dx+pz*dz)/l2,0,1),ex=px-dx*t,ez=pz-dz*t;if(ex*ex+ez*ez<R2)d[(z-z0)*w+x-x0]=v}}};
  const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
  for(const c of m.wadi)line(pairs(c),8.5,5);for(const a of m.areas)poly(pairs(a.slice(1)),a[0]);
  for(const p of m.pois){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>local(p,a*p.w/2,b*p.d/2));poly(c,p.id==='park'||p.id==='farm'?3:p.id==='rig'?0:4)}
  for(const b of m.buildings)if(b.ty===1||b.ty===2||b.ty===6)poly([[-b.w/2-1,-b.d/2-1],[b.w/2+1,-b.d/2-1],[b.w/2+1,b.d/2+5],[-b.w/2-1,b.d/2+5]].map(q=>local(b,...q)),4);
  for(const e of m.edges)if(e.kind!=='service')line(e.pts,e.w/2+WALK(e),2);for(const e of m.edges)line(e.pts,e.w/2,1);
  return{d,w,h,at:(x,z)=>{const i=Math.floor(x-x0),j=Math.floor(z-z0);return i<0||j<0||i>=w||j>=h?0:d[j*w+i]}}}
export const WALK=e=>e.kind==='street'?1.7:e.kind==='service'?0:2.3;
// drivable way from any point to the nearest street, found by a small local flood
export function buildNav(surf,blocked){const S=2.5,R=110,W=R*2+1;return p=>{const seen=new Int32Array(W*W).fill(-1),Q=[R*W+R];seen[Q[0]]=-2;const X=c=>p.x+(c%W-R)*S,Z=c=>p.z+((c/W|0)-R)*S;for(let k=0;k<Q.length&&k<26000;k++){const c=Q[k];if(surf.at(X(c),Z(c))===1&&k){const o=[];let q=c,n=0;while(q>=0&&seen[q]!==-2){if(n++%4===0)o.unshift([X(q),Z(q)]);q=seen[q]}return o}const i=c%W,j=c/W|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,t=y*W+x;if(x<0||y<0||x>=W||y>=W||seen[t]!==-1||blocked(p.x+(x-R)*S,p.z+(y-R)*S))continue;seen[t]=c;Q.push(t)}}return[]}}
