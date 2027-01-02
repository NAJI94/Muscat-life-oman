// Where the things on poles stand: signals, lamps and speed cameras keep clear of every carriageway. Pure sums, no rendering.
import {hyp,clamp} from './util.js';
import {edgeDir,heightOn} from './map.js';
import {cornerGap} from './corners.js';
const seg=(f,x,z)=>{let b=1e9;for(let i=0;i+1<f.pts.length;i++){const p=f.pts[i],q=f.pts[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1),d=hyp(p[0]+dx*t-x,p[1]+dz*t-z);if(d<b)b=d}return b};
/** metres from a point to the nearest kerb; below zero it stands on a road. Decks high above do not count */
export function kerbGap(M,x,z,not){let m=9;const seen=new Set;for(const[a,b]of[[0,0],[9,0],[-9,0],[0,9],[0,-9]])for(const f of M.near.at(x+a,z+b).e){if(f===not||seen.has(f))continue;seen.add(f);if(f.h&&heightOn(f,f.len/2)>3)continue;m=Math.min(m,seg(f,x,z)-f.w/2)}const g=cornerGap(M,x,z);return g===null?m:Math.min(m,-g)}
/** the post of the signal for the arm e of the junction n: off the road, its arm long enough to hang over the lane */
export function signalPost(M,n,e){const d=edgeDir(e,n),h=e.w/2;let best=null;
  for(const side of[1,-1])for(let a=.5;a<9;a+=1)for(const o of[.9,1.5,2.2,3,4,5.2,6.6]){const l=side*(h+o),x=n.x+d[0]*(n.r+a)+d[1]*l,z=n.z+d[1]*(n.r+a)-d[0]*l,g=Math.min(kerbGap(M,x,z),1.2),c=g*4-(a-.5)*.22-o*.5-(side<0?e.oneway?.8:6:0)-(g<.4?50-g*8:0);if(!best||c>best.c)best={c,x,z,side,out:o,back:a,gap:g}}
  return{...best,arm:Math.min(7.5,best.out+Math.max(1.8,Math.min(3.4,h*.8))),dir:d,y:heightOn(e,e.b===n?e.len:0)}}
const LIMIT={highway:34,arterial:26};
/** fixed speed cameras beside the main roads, and cameras at some of the signals. v: metres a second at which it flashes */
export function cameras(M){const L=[],far=(x,z,r,k)=>!L.some(q=>q.k===k&&hyp(q.x-x,q.z-z)<r);
  for(const[kind,len,gap,max]of[['highway',150,1000,10],['arterial',170,850,12]]){let k=0;for(const e of M.edges){if(k>=max)break;if(e.kind!==kind||e.len<len||e.h)continue;const s=e.len*.55;let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=hyp(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,t=s-e.cum[i],X=a[0]+dx*t,Z=a[1]+dz*t;if(!far(X,Z,gap,'speed'))continue;
      for(const o of[1.5,2.2,3])if(kerbGap(M,X-dz*(e.w/2+o),Z+dx*(e.w/2+o))>=1.1){L.push({k:'speed',e,x:X,z:Z,px:X-dz*(e.w/2+o),pz:Z+dx*(e.w/2+o),h:Math.atan2(-dx,-dz),dx,dz,w:e.w,v:LIMIT[kind],limit:kind==='highway'?120:80});k++;break}}}
  let k=0;for(const n of M.nodes){if(k>=14)break;if(!n.signal||n.signal.k!==undefined)continue;const e=n.edges.find(e=>e.kind==='arterial'&&(!e.oneway||e.b===n)&&e.len>60);if(!e||!far(n.x,n.z,650,'red'))continue;const d=edgeDir(e,n);for(const o of[1.5,2.4,3.4]){const l=e.w/2+o,a=n.r+13,x=n.x+d[0]*a+d[1]*l,z=n.z+d[1]*a-d[0]*l;if(kerbGap(M,x,z)<1)continue;L.push({k:'red',n,e,x:n.x+d[0]*(n.r+2),z:n.z+d[1]*(n.r+2),px:x,pz:z,h:Math.atan2(d[0],d[1]),dx:-d[0],dz:-d[1],w:e.w});k++;break}}
  return L}
/** did the car cross this camera's line since the last look, going its way? Returns its speed along the road, or 0 */
export function crossed(q,s){const a=(s.x-q.x)*q.dx+(s.z-q.z)*q.dz,b=Math.abs((s.x-q.x)*-q.dz+(s.z-q.z)*q.dx),was=q.was;q.was=a;if(was===undefined||b>q.w/2+1.5||!(was<0&&a>=0)||a-was>12)return 0;return Math.max(0,(s.vx||0)*q.dx+(s.vz||0)*q.dz)}
