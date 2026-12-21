// District layout: roads, junction graph, landmarks and building lots. Pure data, no rendering.
// The plan is INSPIRED by South Al Mawaleh (highway, arterials, villa blocks, coast to the north,
// mountains to the south). It is not a survey map. x = east, z = south, metres.
import {TAU,clamp,hyp,rng} from './util.js';

export const BOUNDS={x0:-606,x1:606,z0:-512,z1:592};
export const warp=(x,z)=>[x+9*Math.sin(z/115+1)+4*Math.sin(x/140),z+8*Math.sin(x/125+.6)+3*Math.sin(z/150)];

const RB=[{id:'dallah',x:0,z:-60,r:24},{id:'mabkhara',x:0,z:260,r:22}];
export const roundabouts=RB.map(r=>{const[x,z]=warp(r.x,r.z);return{...r,x,z}});

const line=(x0,z0,x1,z1)=>{const n=Math.max(2,Math.round(hyp(x1-x0,z1-z0)/16)),o=[];for(let i=0;i<=n;i++)o.push(warp(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n));return o};
const NAMES={main:'شارع الموالح',b:'شارع السوق',c:'شارع الحصن',hw:'شارع السلطان قابوس',co:'الكورنيش',w:'شارع الوادي',e:'شارع النخيل',d:'شارع الجبل'};

function ways(){
  const W=[],add=(pts,w,kind,name,oneway=false)=>W.push({pts,w,kind,name,oneway});
  // dual carriageway: right-hand traffic, so the northern one runs west. Ends loop round.
  add(line(-560,-318,560,-318),13,'highway',NAMES.hw,true);
  add(line(560,-342,-560,-342),13,'highway',NAMES.hw,true);
  const loop=(x,dir)=>{const a=warp(x,-318),b=warp(x,-342),o=[],cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,r=(a[1]-b[1])/2;for(let i=0;i<=10;i++){const t=Math.PI*i/10;o.push([cx+dir*Math.sin(t)*26,cz+dir*Math.cos(t)*r])}o[0]=dir>0?a:b;o[10]=dir>0?b:a;return o};
  add(loop(560,1),13,'highway',NAMES.hw,true);add(loop(-560,-1),13,'highway',NAMES.hw,true);
  const A=(x0,z0,x1,z1,n)=>add(line(x0,z0,x1,z1),13,'arterial',n);
  A(0,-470,0,-60,NAMES.main);A(0,-60,0,260,NAMES.main);A(0,260,0,520,NAMES.main);
  A(-480,-60,0,-60,NAMES.b);A(0,-60,480,-60,NAMES.b);A(-480,260,0,260,NAMES.c);A(0,260,480,260,NAMES.c);
  A(-480,-470,-480,520,NAMES.w);A(480,-470,480,520,NAMES.e);
  add(line(-480,520,480,520),10,'arterial',NAMES.d);
  add(line(-480,-470,480,-470),10,'arterial',NAMES.co);
  const R=(...p)=>add(line(...p),7.4,'street','');
  for(const x of[-360,-240,-120,120,240,360])R(x,-60,x,260);
  R(-480,100,0,100);R(0,100,480,100);
  for(const x of[-320,-160])R(x,260,x,520);R(-480,390,0,390);R(200,260,200,520);
  R(-240,-318,-240,-60);R(240,-318,240,-60);R(240,-190,480,-190);
  R(130,-470,130,-342);R(-280,-470,-280,-342);
  // cut arterials at the roundabouts, then add the circles (counter-clockwise for right-hand traffic)
  for(const w of W)for(const c of roundabouts){
    const out=p=>hyp(p[0]-c.x,p[1]-c.z)>=c.r;let p=w.pts;if(p.every(out))continue;
    const ins=out(p[0])?p.findIndex(q=>!out(q)):-1;
    if(ins>0)p=p.slice(0,ins);else{const k=p.findIndex(out);p=p.slice(k)}
    const end=ins>0?p[p.length-1]:p[0],l=hyp(end[0]-c.x,end[1]-c.z),q=[c.x+(end[0]-c.x)/l*c.r,c.z+(end[1]-c.z)/l*c.r];
    if(ins>0)p.push(q);else p.unshift(q);w.pts=p;
  }
  for(const c of roundabouts){const o=[];for(let i=0;i<=40;i++){const a=TAU*i/40+.11;o.push([c.x+Math.cos(a)*c.r,c.z-Math.sin(a)*c.r])}o[40]=o[0];add(o,10,'round','',true)}
  return W;
}

function segHit(a,b,c,d){const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],k=rx*sz-rz*sx;if(Math.abs(k)<1e-6)return null;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/k;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+rx*t,a[1]+rz*t,t,u]:null}
function nearSeg(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[hyp(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t),t]}

// Split ways wherever they cross and build a routable graph.
export function buildGraph(W){
  const nodes=[],edges=[],cuts=W.map(()=>[]);
  const node=(x,z)=>{for(const n of nodes)if(hyp(n.x-x,n.z-z)<5)return n;const n={id:nodes.length,x,z,edges:[],r:0,signal:null};nodes.push(n);return n};
  for(let i=0;i<W.length;i++){const P=W[i].pts;cuts[i].push([0,P[0]],[P.length-1,P[P.length-1]]);
    for(let j=0;j<W.length;j++){if(i===j)continue;const Q=W[j].pts;
      for(let a=0;a+1<P.length;a++){
        for(let b=0;b+1<Q.length;b++){const h=segHit(P[a],P[a+1],Q[b],Q[b+1]);if(h)cuts[i].push([a+h[2],[h[0],h[1]]])}
        for(const e of[Q[0],Q[Q.length-1]]){const[d,t]=nearSeg(e,P[a],P[a+1]);if(d<2.5)cuts[i].push([a+t,e])}
      }}}
  W.forEach((w,i)=>{const c=cuts[i].sort((p,q)=>p[0]-q[0]).filter((v,k,all)=>!k||hyp(v[1][0]-all[k-1][1][0],v[1][1]-all[k-1][1][1])>5||k===all.length-1&&w.kind!=='x');
    for(let k=0;k+1<c.length;k++){
      const n0=node(...c[k][1]),n1=node(...c[k+1][1]);if(n0===n1)continue;
      const pts=[[n0.x,n0.z]];for(let m=Math.floor(c[k][0])+1;m<c[k+1][0];m++){const p=w.pts[m];if(hyp(p[0]-n0.x,p[1]-n0.z)>3&&hyp(p[0]-n1.x,p[1]-n1.z)>3)pts.push(p)}
      pts.push([n1.x,n1.z]);const cum=[0];for(let m=1;m<pts.length;m++)cum.push(cum[m-1]+hyp(pts[m][0]-pts[m-1][0],pts[m][1]-pts[m-1][1]));
      const e={id:edges.length,a:n0,b:n1,pts,cum,len:cum[cum.length-1],w:w.w,kind:w.kind,name:w.name,oneway:w.oneway};edges.push(e);n0.edges.push(e);n1.edges.push(e);
    }});
  for(const n of nodes){n.r=n.edges.length<3?1:Math.max(...n.edges.map(e=>e.w))/2+2.5;
    const big=n.edges.filter(e=>e.kind==='arterial'||e.kind==='highway').length;
    if(n.edges.length>=3&&big>=3&&!n.edges.some(e=>e.kind==='round')){const e=n.edges[0],d=edgeDir(e,n);n.signal={ax:d[0],az:d[1],off:(n.x*7+n.z*3)%20}}}
  return{nodes,edges};
}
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
export const nearestNode=(g,x,z)=>g.nodes.reduce((b,n)=>{const d=hyp(n.x-x,n.z-z);return d<b[1]?[n,d]:b},[null,1e9])[0];
export function nearestRoad(g,x,z,kinds){let best=null,bd=1e9;for(const e of g.edges){if(kinds&&!kinds.includes(e.kind))continue;for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1],[d,t]=nearSeg([x,z],a,b);if(d<bd){bd=d;best={e,d,s:e.cum[i]+(e.cum[i+1]-e.cum[i])*t,x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:b[0]-a[0],dz:b[1]-a[1]}}}}
  if(best){const l=hyp(best.dx,best.dz);best.dx/=l;best.dz/=l}return best}

const slice=(e,s0,s1)=>{const at=s=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const t=(s-e.cum[i])/(e.cum[i+1]-e.cum[i]);return[e.pts[i][0]+(e.pts[i+1][0]-e.pts[i][0])*t,e.pts[i][1]+(e.pts[i+1][1]-e.pts[i][1])*t]},n=Math.max(1,Math.ceil(Math.abs(s1-s0)/14)),o=[];for(let i=0;i<=n;i++)o.push(at(s0+(s1-s0)*i/n));return o};
// polyline along the streets between two arbitrary points
// trace(p) lists drivable points from p to the nearest street (see buildNav)
export function roadPath(g,p,q,oneway=true,trace){const pa=trace?trace(p):[],pb=trace?trace(q):[],A=pa[pa.length-1]||[p.x,p.z],B=pb[pb.length-1]||[q.x,q.z],a=nearestRoad(g,A[0],A[1]),b=nearestRoad(g,B[0],B[1]),tail=[...pb].reverse().concat([[q.x,q.z]]);let best=null,bl=1e9;
  if(a.e===b.e&&(!oneway||!a.e.oneway||b.s>=a.s)){best={same:1};bl=Math.abs(a.s-b.s)}
  for(const n of[a.e.a,a.e.b]){if(oneway&&a.e.oneway&&n===a.e.a)continue;for(const m of[b.e.a,b.e.b]){if(oneway&&b.e.oneway&&m===b.e.b)continue;const r=route(g,n,m,oneway);if(!r)continue;const l=(n===a.e.a?a.s:a.e.len-a.s)+(m===b.e.a?b.s:b.e.len-b.s)+r.reduce((s,x)=>s+x.e.len,0);if(l<bl){bl=l;best={n,m,r}}}}
  if(!best)return[...pa,...tail];if(best.same)return[...pa,...slice(a.e,a.s,b.s),...tail];const o=pa;o.push(...slice(a.e,a.s,best.n===a.e.a?0:a.e.len));let n=best.n;for(const x of best.r){o.push(...slice(x.e,x.e.a===n?0:x.e.len,x.e.a===n?x.e.len:0).slice(1));n=x.n}o.push(...slice(b.e,best.m===b.e.a?0:b.e.len,b.s).slice(1),...tail);return o}

// Landmarks: w × d footprints, door = where missions and interactions happen.
const P=[
  ['mall','مول الموالح',-362,-195,150,96,0],['market','سوق الموالح',-120,-215,96,70,0],['fuel','محطة الوقود',58,-255,64,58,-1],
  ['garage','كراج أبو ناصر',-64,-124,66,44,1],['showroom','معرض المركبات',66,-124,68,46,-1],['mosque','جامع الموالح',-68,34,72,66,0],
  ['police','مركز الشرطة',66,34,66,56,-1],['home','بيتك',-90,150,30,30,1],['park','حديقة الكورنيش',-140,-407,150,66,2],
  ['cafe','كرك الكورنيش',52,-424,44,42,2],['hotel','فندق البحر',222,-408,86,62,2],['fort','حصن الموالح',338,440,116,92,2],
  ['farm','مزرعة النخيل',340,318,150,66,2],['pitch','ملعب الفريق',100,440,96,66,2],['workshop','مصنع اللبان',-400,-405,90,56,2],['clinic','المستوصف',-420,452,60,50,2],['rig','موقع الحفر',-548,60,84,84,1]];
export const pois=P.map(([id,name,x,z,w,d,f])=>{const[X,Z]=warp(x,z);return{id,name,x:X,z:Z,w,d,front:f}});

const corners=(l,g=0)=>{const c=Math.cos(l.rot),s=Math.sin(l.rot),w=l.w/2+g,d=l.d/2+g;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[l.x+x*c+z*s,l.z-x*s+z*c])};
export function overlap(a,b){const A=corners(a),B=corners(b);for(const P of[A,B])for(let i=0;i<2;i++){const ax=P[i+1][0]-P[i][0],az=P[i+1][1]-P[i][1];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A){const v=p[0]*ax+p[1]*az;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const p of B){const v=p[0]*ax+p[1]*az;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<=b0||b1<=a0)return false}return true}
export function roadClear(g,l,gap){const c=corners(l),t=[...c,[l.x,l.z]];for(let i=0;i<4;i++)for(const k of[.25,.5,.75])t.push([c[i][0]+(c[(i+1)%4][0]-c[i][0])*k,c[i][1]+(c[(i+1)%4][1]-c[i][1])*k]);
  for(const e of g.edges)for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1];if(Math.abs(a[0]-l.x)>140&&Math.abs(b[0]-l.x)>140)continue;for(const p of t)if(nearSeg(p,a,b)[0]<e.w/2+gap)return false}return true}

function lots(g){
  const R=rng(968),out=[],taken=pois.map(p=>({x:p.x,z:p.z,w:p.w,d:p.d,rot:0}));
  for(const r of roundabouts)taken.push({x:r.x,z:r.z,w:r.r*2+14,d:r.r*2+14,rot:0});
  const run=(kind,type,W,D,ok=()=>true)=>{for(const e of g.edges){if(e.kind!==kind||!ok(e))continue;for(const side of[1,-1])for(let s=W/2+9;s<e.len-W/2-6;s+=3){
    let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=hyp(b[0]-a[0],b[1]-a[1]),t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
    const off=side*(e.w/2+3.6+D/2),x=a[0]+(b[0]-a[0])*t-dz*off,z=a[1]+(b[1]-a[1])*t+dx*off;
    // lot faces the street: local +z points to the road
    const lot={x,z,w:W,d:D,rot:Math.atan2(dz*side,-dx*side),type,seed:Math.floor(R()*1e9),e};
    if(z<-450||z>560||Math.abs(x)>560||!roadClear(g,lot,3.2)||taken.some(o=>overlap(lot,o)))continue;
    out.push(lot);taken.push(lot);s+=W-3+(R()<.12?9:.5)}}};
  run('arterial','shop',28,25,e=>[NAMES.main,NAMES.b,NAMES.c].includes(e.name));run('street','villa',23,25);run('street','villa',19,21);run('arterial','villa',21,22);
  return out;
}
// named businesses take over ordinary shop lots close to these spots
const BIZ=[['grocery','بقالة النور',-60,-60],['barber','حلاق الموالح',60,-60],['grill','مشاكيك بو سالم',0,130],['wash','مغسلة السيارات',-220,-60],['gym','نادي اللياقة',200,-60],['tailor','خياط دشاديش',0,190],['courier','مكتب التوصيل',0,330]];
let cache;
export function buildMap(){if(cache)return cache;const g=buildGraph(ways());const L=lots(g),biz=BIZ.map(([id,name,x,z])=>{const[X,Z]=warp(x,z),l=L.filter(l=>l.type==='shop'&&!l.biz).sort((a,b)=>hyp(a.x-X,a.z-Z)-hyp(b.x-X,b.z-Z))[0];l.biz=id;return{id,name,x:l.x+Math.sin(l.rot)*(l.d/2-1.4),z:l.z+Math.cos(l.rot)*(l.d/2-1.4),rot:l.rot}});return cache={...g,lots:L,biz,pois,roundabouts,poi:id=>pois.find(p=>p.id===id)}}

// 1 m surface raster: 0 sand, 1 asphalt, 2 pavement, 3 grass, 4 forecourt
export function raster(m){
  const{x0,x1,z0,z1}=BOUNDS,w=x1-x0,h=z1-z0,d=new Uint8Array(w*h);
  const rect=(l,v,g=0)=>{const c=corners(l,g),xs=c.map(p=>p[0]),zs=c.map(p=>p[1]),C=Math.cos(l.rot||0),S=Math.sin(l.rot||0);for(let z=Math.max(z0,Math.floor(Math.min(...zs)));z<Math.min(z1,Math.max(...zs));z++)for(let x=Math.max(x0,Math.floor(Math.min(...xs)));x<Math.min(x1,Math.max(...xs));x++){const dx=x+.5-l.x,dz=z+.5-l.z;if(Math.abs(dx*C-dz*S)<=l.w/2+g&&Math.abs(dx*S+dz*C)<=l.d/2+g)d[(z-z0)*w+x-x0]=v}};
  for(const l of m.lots)rect(l,4);for(const p of m.pois)rect({...p,rot:0},p.id==='park'||p.id==='farm'?3:p.id==='pitch'||p.id==='rig'?0:4);
  const road=(gap,v)=>{for(const e of m.edges)for(let i=0;i+1<e.pts.length;i++){const a=e.pts[i],b=e.pts[i+1],R=e.w/2+gap;for(let z=Math.max(z0,Math.floor(Math.min(a[1],b[1])-R));z<=Math.min(z1-1,Math.max(a[1],b[1])+R);z++)for(let x=Math.max(x0,Math.floor(Math.min(a[0],b[0])-R));x<=Math.min(x1-1,Math.max(a[0],b[0])+R);x++)if(nearSeg([x+.5,z+.5],a,b)[0]<R)d[(z-z0)*w+x-x0]=v}};
  road(2.4,2);road(0,1);
  return{d,w,h,at:(x,z)=>{const i=Math.floor(x-x0),j=Math.floor(z-z0);return i<0||j<0||i>=w||j>=h?0:d[j*w+i]}};
}

// flood fill from the streets over everything a car can physically reach
export function buildNav(surf,blocked){const S=3,w=surf.w/S|0,h=surf.h/S|0,par=new Int32Array(w*h).fill(-2),X=i=>BOUNDS.x0+(i+.5)*S,Z=j=>BOUNDS.z0+(j+.5)*S,Q=new Int32Array(w*h);let n=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(surf.at(X(i),Z(j))===1&&!blocked(X(i),Z(j))){par[j*w+i]=-1;Q[n++]=j*w+i}
  for(let k=0;k<n;k++){const c=Q[k],i=c%w,j=c/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,t=y*w+x;if(x<0||y<0||x>=w||y>=h||par[t]!==-2||blocked(X(x),Z(y)))continue;par[t]=c;Q[n++]=t}}
  return p=>{let i=Math.floor((p.x-BOUNDS.x0)/S),j=Math.floor((p.z-BOUNDS.z0)/S),c=-1;for(let r=0;r<4&&c<0;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<w&&y<h&&par[y*w+x]!==-2){c=y*w+x;break}}const o=[];if(c<0||par[c]===-1)return o;let k=0;while(par[c]>=0&&k++<300){if(k%4===0)o.push([X(c%w),Z(c/w|0)]);c=par[c]}o.push([X(c%w),Z(c/w|0)]);return o}}
