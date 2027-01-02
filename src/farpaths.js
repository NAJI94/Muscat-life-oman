// Where the far lights stand and run. Pure sums, no rendering.
import {clamp} from './util.js';
export const at=(e,s)=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i]||1,t=clamp((s-e.cum[i])/l,0,1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]};
/** every lamp of the map as x, y, z and strength; streets of villas are thinned out */
export function lampPoints(M){const o=[];for(const e of M.edges){const g={highway:[30,11,1],arterial:[28,9,.85],link:[34,9,.8],street:[46,5.9,.5]}[e.kind];if(!g||e.len<24)continue;let n=e.id&1;for(let s=10;s<e.len-6;s+=g[0]){const p=at(e,s),sd=e.oneway?1:n++%2?1:-1,d=e.w/2-1;o.push(p[0]-p[3]*sd*d,g[1]+(e.h?M.deck(p[0],p[1],50)||0:0),p[1]+p[2]*sd*d,g[2])}}return o}
/** cars of light: which road, where along it, how fast, which way */
export function flow(M,n,rnd){const R=M.edges.filter(e=>(e.kind==='highway'||e.kind==='arterial')&&e.len>110),W=[];let t=0;for(const e of R){t+=e.len*(e.kind==='highway'?3:1);W.push(t)}const L=[];for(let i=0;i<n;i++){const r=rnd()*t;let a=0,b=W.length-1;while(a<b){const m=a+b>>1;W[m]<r?a=m+1:b=m}const e=R[a],k=e.oneway||rnd()<.5?1:-1;L.push({e,s:rnd()*e.len,k,v:(e.kind==='highway'?24:14)*(.8+rnd()*.4),o:k*(e.oneway?(rnd()-.5)*e.w*.5:e.w*.25)})}return L}
