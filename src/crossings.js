// Where people cross the road, and how they walk about: along the pavement, round the corner, and over at a crossing.
// Pure data and geometry, no rendering. A crossing is a straight way from one pavement (A) to the other (B) over one road,
// or over both halves of a divided one with a wait in the middle: pts = kerb points, two for each leg.
import {hyp,clamp} from './util.js';
export const OFF=.95;                       // people walk this far from the kerb
const FOOT=new Set(['arterial','street']);
export function on(e,s,off=0){s=clamp(s,0,e.len);let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]}
/** the line people walk along on one side of e, mitred at the bends so that it never jumps or runs over the road */
export function pave(e,s,sd){const k=sd>0?'pr':'pl',o=sd*(e.w/2+OFF),P=e.pts,L=e[k]??=(()=>{const N=[];for(let i=0;i+1<P.length;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],l=hyp(dx,dz)||1;N.push([-dz/l,dx/l])}return P.map((p,i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(N.length-1,i)],x=a[0]+b[0],z=a[1]+b[1],q=x*x+z*z,m=q<.5?1:2/q;return[p[0]+x*(q<.5?.5:1)*m*o,p[1]+z*(q<.5?.5:1)*m*o]})})();
  s=clamp(s,0,e.len);let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,a=L[i],b=L[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(P[i+1][0]-P[i][0])/l,(P[i+1][1]-P[i][1])/l]}
const near=(e,x,z)=>{let b=1e9,S=0,D=null;for(let i=0;i+1<e.pts.length;i++){const p=e.pts[i],q=e.pts[i+1],dx=q[0]-p[0],dz=q[1]-p[1],l=dx*dx+dz*dz||1,t=clamp(((x-p[0])*dx+(z-p[1])*dz)/l,0,1),d=hyp(p[0]+dx*t-x,p[1]+dz*t-z);if(d<b){b=d;S=e.cum[i]+(e.cum[i+1]-e.cum[i])*t;const L=Math.sqrt(l);D=[dx/L,dz/L]}}return[b,S,D]};
const high=(e,s)=>{if(!e.h)return 0;let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;return Math.max(e.h[i],e.h[i+1])};
const main=n=>n.edges.filter(e=>e.kind!=='service');
// the road at ground level that covers a point, other than those given
const roadAt=(M,x,z,not,pad=0)=>{for(const f of M.near.at(x,z).e){if(not.includes(f))continue;const[d,s,D]=near(f,x,z);if(d<f.w/2+pad&&high(f,s)<2.5)return{f,s,D}}return null};
const built=(M,x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const b of M.near.at(x+i*40,z+j*40).b){if(b.ty>=7)continue;const c=Math.cos(b.rot),s=Math.sin(b.rot),X=x-b.x,Z=z-b.z,u=X*c-Z*s,v=X*s+Z*c,Y=b.fenced?b.y:[0,0,0,0];if(u>-b.w/2-Y[2]-.2&&u<b.w/2+Y[3]+.2&&v<b.d/2+Y[0]+.2&&v>-b.d/2-Y[1]-.2)return true}return false};
/** a crossing over e at s, or null where the ground does not allow one */
export function span(M,e,s,kind){if(high(e,s)>.05)return null;const c=on(e,s),nx=-c[3],nz=c[2],side=sg=>{const h=e.w/2;let legs=[],from=h,last={e,s,sd:sg};
    if(e.oneway)for(let o=h+.4;o<h+24;o+=.4){const x=c[0]+nx*sg*o,z=c[1]+nz*sg*o,r=roadAt(M,x,z,[e]);if(!r)continue;const k=r.D[0]*c[2]+r.D[1]*c[3];if(!r.f.oneway||r.f.x||!FOOT.has(r.f.kind)||k>-.86||high(r.f,r.s)>.05)return null;
      const q=on(r.f,r.s),v=((q[0]-c[0])*nx+(q[1]-c[1])*nz)*sg;legs=[{e:r.f,s:r.s,o:v*sg}];if(v<.8)return null;from=Math.max(h,v+r.f.w/2);last={e:r.f,s:r.s,sd:-1*sg*-1*Math.sign(k)};break}
    const o=(from+OFF)*sg,x=c[0]+nx*o,z=c[1]+nz*o;const E=[e,...legs.map(l=>l.e)];for(const u of[-1.6,0,1.6])if(roadAt(M,x+c[2]*u,z+c[3]*u,E,.15))return null;if(built(M,x,z))return null;return{legs,end:{...last,x,z},E}};
  const L=side(-1),R=side(1);if(!L||!R||L.legs.length&&R.legs.length)return null;
  const legs=[...L.legs,{e,s,o:0},...R.legs].map(l=>{const q=on(l.e,l.s);return{e:l.e,s:l.s,x:q[0],z:q[1],dx:q[2],dz:q[3],w:l.e.w,o:l.o,seen:-9,wk:[]}});
  for(const E of[L.end,R.end])if(roadAt(M,E.x,E.z,[],.3))return null;
  // no other road may run through it
  const all=legs.map(l=>l.e),a=L.end,b=R.end,len=hyp(b.x-a.x,b.z-a.z);for(let t=1;t<len;t+=1.2)for(const u of[-1.2,1.2])if(roadAt(M,a.x+(b.x-a.x)*t/len+c[2]*u,a.z+(b.z-a.z)*t/len+c[3]*u,all,-.2))return null;
  const pts=[];for(const l of legs)for(const g of[-1,1]){const o=l.o+g*(l.w/2+OFF);pts.push([c[0]+nx*o,c[1]+nz*o])}
  // a narrow middle has one place to stand, and where there is hardly any, both halves are crossed in one go (two points for two legs)
  if(legs.length===2){const gap=hyp(pts[1][0]-pts[2][0],pts[1][1]-pts[2][1]),in2=(pts[2][0]-pts[1][0])*(b.x-a.x)+(pts[2][1]-pts[1][1])*(b.z-a.z);if(in2<0&&gap>OFF*2-.9){pts.splice(1,2)}else if(in2<0){const m=[(pts[1][0]+pts[2][0])/2,(pts[1][1]+pts[2][1])/2];pts[1]=m;pts[2]=[...m]}}
  return{kind,x:(a.x+b.x)/2,z:(a.z+b.z)/2,A:a,B:b,legs,pts,len,segs:segsOf(pts,legs)}}
// one stretch without a stop: from a to b over these legs
const segsOf=(P,L)=>P.length===2?[{a:P[0],b:P[1],legs:L}]:L.map((l,i)=>({a:P[i*2],b:P[i*2+1],legs:[l]}));
const FAR={arterial:125,street:230};
/** every crossing of the town */
export function crossings(M){if(M.cross)return M.cross;const list=[],grid=new Map,K=(x,z)=>Math.floor(x/60)*4096+Math.floor(z/60),close=(x,z,r)=>{const n=Math.ceil(r/60);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const X of grid.get(K(x+i*60,z+j*60))||[])if(hyp(X.x-x,X.z-z)<r)return X;return null};
  const put=(e,s,kind,gap,extra)=>{if(s<1||s>e.len-1||e.x||!FOOT.has(e.kind))return null;const p=on(e,s);if(e.xs?.some(q=>Math.abs(q.s-s)<9)||gap&&close(p[0],p[1],gap))return null;const X=span(M,e,s,kind);if(!X||gap&&close(X.x,X.z,gap)||X.legs.some(l=>l.e.xs?.some(q=>Math.abs(q.s-l.s)<9)))return null;Object.assign(X,extra,{id:list.length});list.push(X);X.legs.forEach((l,i)=>{l.X=X;l.i=i;(l.e.xs??=[]).push({s:l.s,X,i})});const k=K(X.x,X.z);(grid.get(k)||grid.set(k,[]).get(k)).push(X);return X};
  const at=(e,n,d)=>e.a===n?d:e.len-d;
  // at lights the lines lie as near to the junction as the pavement allows: divided roads only part some way out
  for(const n of M.nodes)if(n.signal)for(const e of main(n))for(const d of[1,2.5,4.5,7,10,14,18,23,28])if(e.xs?.some(q=>q.X.n===n)||e.len>n.r+d+5&&put(e,at(e,n,n.r+d),'signal',0,{n}))break;
  for(const n of M.nodes){const L=main(n);if(n.signal||L.length<3)continue;const ring=L.some(e=>e.kind==='round'),art=L.filter(e=>e.kind==='arterial');
    if(ring){for(const e of L)if(FOOT.has(e.kind))for(const d of[4.5,8,12,17])if(e.xs?.some(q=>q.X.kind==='ring')||e.len>n.r+d+4&&put(e,at(e,n,n.r+d),'ring',9,{n}))break;continue}
    if(L.some(e=>e.kind==='highway'||e.kind==='link'))continue;if(!art.length)continue;
    // the mouth of a street on a main road, so that whoever walks along the main road has a way on
    for(const e of L)if(e.kind==='street')for(const d of[2.4,4.5,7])if(e.len>n.r+d+5&&put(e,at(e,n,n.r+d),'mouth',9,{n}))break;
    const w=art.filter(e=>e.len>n.r+14).sort((a,b)=>b.len-a.len)[0];if(w)for(const d of[3.2,6,10])if(w.len>n.r+d+5&&put(w,at(w,n,n.r+d),'mouth',62,{n}))break}
  // in front of mosques, schools, clinics, parks, shops and the places of the game
  const spot=(x,z,r,gap)=>{let b=null,bd=r;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const e of M.near.at(x+i*70,z+j*70).e){if(!FOOT.has(e.kind)||e.len<24||e.x)continue;const[d,s]=near(e,x,z);if(d<bd){bd=d;b=[e,s]}}if(!b)return;const[e,s]=b,lo=Math.min(e.a.r+6,e.len/2),hi=Math.max(e.len-e.b.r-6,e.len/2);for(const o of[0,9,-9,18,-18]){const q=clamp(s+o,lo,hi);if(put(e,q,'place',gap))return}};
  for(const[t,,x,z]of M.labels||[])if(/mosque|school|clinic|park|market|mall|hotel|bus|sport/.test(t))spot(x,z,95,42);for(const p of[...M.pois,...M.spots,...M.biz])spot(p.x,p.z,110,42);for(const b of M.buildings)if(b.ty===4)spot(b.x,b.z,80,42);
  // the humps of the villa streets are raised crossings
  for(const e of M.edges)if(e.kind==='street'&&e.len>120)put(e,e.len/2,'hump',30);
  // long stretches with nothing
  for(const e of M.edges)if(FOOT.has(e.kind)&&e.len>(e.kind==='street'?88:46)&&!(e.kind==='street'&&e.len>120))put(e,e.len/2,'mid',FAR[e.kind]);
  M.cross=list;return list}
/** may people walk on this side of e (1 right of a→b, -1 left)? not between the halves of a divided road */
export function walkable(M,e,sd){const k=sd>0?'wr':'wl';if(e[k]!==undefined)return e[k];if(e.x||e.h&&Math.max(...e.h)>.3||!(FOOT.has(e.kind)||e.kind==='round'&&sd>0))return e[k]=false;let ok=true;
  {const a=Math.min(e.a.r+2,e.len*.45),b=e.len-Math.min(e.b.r+2,e.len*.45),n=Math.max(1,Math.ceil((b-a)/4));for(let i=0;i<=n&&ok;i++){const p=pave(e,a+(b-a)*i/n,sd);if(roadAt(M,p[0],p[1],[e],-.1))ok=false}}
  if(ok&&e.oneway&&e.kind!=='round'){const c=on(e,e.len/2);for(let o=e.w/2+1;o<e.w/2+15&&ok;o+=1){const x=c[0]-c[3]*sd*o,z=c[1]+c[2]*sd*o,r=roadAt(M,x,z,[e]);if(r){if(r.f.oneway&&r.f.kind!=='service'&&r.D[0]*c[2]+r.D[1]*c[3]<-.8)ok=false;break}}}
  return e[k]=ok}
/** round the corner: from side sd of e, arriving at n, to the next pavement without stepping on a road. null: the way ends here */
export function corner(M,e,n,sd){const key=n.id*2+(sd>0?1:0),C=e.cn??=new Map;if(C.has(key))return C.get(key);const k=corner0(M,e,n,sd);
  // the short way between the two pavements must not lie on a road itself
  if(k?.ok){const lo=start(e,n),a=pave(e,lo,sd),b=pave(k.e,start(k.e,n),k.sd),l=hyp(b[0]-a[0],b[1]-a[1]),m=Math.ceil(l/.8);for(let i=0;i<=m&&k.ok;i++){const x=a[0]+(b[0]-a[0])*i/(m||1),z=a[1]+(b[1]-a[1])*i/(m||1);for(const f of M.near.at(x,z).e){if(f.kind==='service')continue;const[d,s]=near(f,x,z);if(d<f.w/2-.25&&high(f,s)<2.5){k.ok=false;break}}}}
  C.set(key,k);return k}
function corner0(M,e,n,sd){const r=sd*(e.b===n?1:-1),out=(f,m)=>{const p=f.a===m?on(f,Math.min(f.len,6)):on(f,Math.max(0,f.len-6)),d=hyp(p[0]-m.x,p[1]-m.z)||1;return[(p[0]-m.x)/d,(p[1]-m.z)/d]},u=out(e,n),R=[u[1]*r,-u[0]*r];let best=null,bt=9;
  for(const f of n.edges){if(f===e||f.kind==='service')continue;const w=out(f,n);let t=Math.atan2(w[0]*R[0]+w[1]*R[1],w[0]*u[0]+w[1]*u[1]);if(t<=1e-6)t+=Math.PI*2;if(t<bt){bt=t;best=f}}
  if(!best)return null;const dir=best.a===n?1:-1,s2=r*dir;return{e:best,sd:s2,dir,ok:walkable(M,best,s2),turn:bt}}
export const start=(e,n)=>e.a===n?Math.min(n.r+2,e.len*.45):e.len-Math.min(n.r+2,e.len*.45);
/** a quiet lane with no crossing near its mouth is crossed straight over */
export function lane(M,f,n){if(f.kind!=='street'||f.w>7.7||f.h||f.oneway&&f.w>6)return null;if(f.xs?.some(q=>Math.abs(q.s-(f.a===n?0:f.len))<46))return null;const s=start(f,n),q=on(f,s);if(!walkable(M,f,1)||!walkable(M,f,-1))return null;const P=[on(f,s,-(f.w/2+OFF)),on(f,s,f.w/2+OFF)],leg={e:f,s,x:q[0],z:q[1],dx:q[2],dz:q[3],w:f.w,o:0,seen:-9,wk:[]};const X={kind:'quiet',x:q[0],z:q[1],A:{e:f,s,sd:-1},B:{e:f,s,sd:1},pts:P.map(p=>[p[0],p[1]]),legs:[leg],n};X.segs=segsOf(X.pts,X.legs);leg.X=X;return X}
/** is there time to walk over this leg? cars: things with s, t, route state */
export function clear(L,cars,time,sig,y=0,len=L.w){const need=(len+1.4)/1.35;if(sig){const n=Math.min(need,8.5);if(!(sig(time)==='r'&&sig(time+n*.5)==='r'&&sig(time+n)==='r'))return false}
  for(const c of cars){if(Math.abs((c.y||0)-y)>2)continue;const s=c.s,X=L.x-s.x,Z=L.z-s.z,d2=X*X+Z*Z;if(d2>4900)continue;const v=hyp(s.vx||0,s.vz||0),half=c.t.L/2,al=X*L.dx+Z*L.dz,ac=Math.abs(X*L.dz-Z*L.dx);
    if(v<.6){if(Math.abs(al)<half+1&&ac<L.w/2+.4)return false;continue}
    const u=(X*s.vx+Z*s.vz)/v,off=Math.abs(X*s.vz-Z*s.vx)/v;if(u<-half-1.3||off>L.w/2+1.5)continue;const g=u-half-1.4;if(g<=0)return false;if(c.yx===L&&(v<3.4||v*v/(2*g)<1.6))continue;if(g/v<need+.4)return false}
  return true}
