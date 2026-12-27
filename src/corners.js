// The kerb runs round every street corner in a curve. For two neighbouring roads of a junction: where the curve begins and ends,
// what it adds to the asphalt and what is left for the pavement. Pure sums, no rendering.
import {hyp,clamp} from './util.js';
import {WALK,edgeDir,heightOn} from './map.js';
const OFF=.95,S=40,K=(i,j)=>i*4096+j; // OFF as in crossings.js: whoever walks round the corner keeps to the pavement
const cover=(f,x,z)=>{for(let i=0;i+1<f.pts.length;i++){const p=f.pts[i],q=f.pts[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1);if(hyp(p[0]+dx*t-x,p[1]+dz*t-z)<f.w/2+.25)return true}return false};
const far=(e,n,s)=>{s=e.a===n?s:e.len-s;let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],t=(s-e.cum[i])/(e.cum[i+1]-e.cum[i]);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
/** list of corners; each road also learns in e.curb from where on its pavements are straight: {a:{1:s,-1:s},b:{…}} */
export function corners(M){if(M.bends)return M.bends;const L=[],grid=new Map,fit=e=>(e.kind==='street'||e.kind==='arterial'||e.kind==='service'&&e.w>3)&&!e.x;
  for(const n of M.nodes){if(n.edges.length<3||n.edges.length>5||n.edges.some(e=>e.kind==='round'||e.a===e.b))continue;const E=n.edges.map(e=>({e,d:edgeDir(e,n)})).map(q=>({...q,a:Math.atan2(q.d[0],q.d[1])})).sort((p,q)=>p.a-q.a);
    for(let i=0;i<E.length;i++){const A=E[i],B=E[(i+1)%E.length];if(!fit(A.e)||!fit(B.e)||!WALK(A.e)&&!WALK(B.e)||heightOn(A.e,A.e.a===n?0:A.e.len)>.02||heightOn(B.e,B.e.a===n?0:B.e.len)>.02)continue;let th=B.a-A.a;if(th<=0)th+=Math.PI*2;if(th<.75||th>2.45)continue;
      const d1=A.d,d2=B.d,sn=Math.sin(th),cs=Math.cos(th),h1=A.e.w/2,h2=B.e.w/2,w1=WALK(A.e),w2=WALK(B.e),P=(a,b)=>[n.x+d1[0]*a+d2[0]*b,n.z+d1[1]*a+d2[1]*b],X=P(h2/sn,h1/sn),I=P((h2+w2)/sn,(h1+w1)/sn),half=Math.sin(th/2),top=Math.min(3.2,OFF/(1-half)*.98),
        foot=(h,g)=>h/sn+g*cs/sn; // how far along its own road the crossing point of the two kerbs lies
      for(const r of[top,top*.65,top*.4,top*.24]){if(r<.55)break;const t=r/Math.tan(th/2),s1=foot(h2,h1)+t,s2=foot(h1,h2)+t,l1=Math.max(s1,foot(h2+w2,h1+w1))+.05,l2=Math.max(s2,foot(h1+w1,h2+w2))+.05;
        if([[A,l1,s1],[B,l2,s2]].some(([q,l,t0])=>{const e=q.e;if(l<.5||l>e.len/2-1||e.h&&heightOn(e,e.a===n?l:e.len-l)>.02)return true;for(const s of[l*.5,l]){const p=far(e,n,s);if(hyp(p[0]-n.x-q.d[0]*s,p[1]-n.z-q.d[1]*s)>.14)return true}return e.xs?.some(x=>(e.a===n?x.s:e.len-x.s)<t0+1.9)}))continue;
        const bl=hyp(d1[0]+d2[0],d1[1]+d2[1]),bx=(d1[0]+d2[0])/bl,bz=(d1[1]+d2[1])/bl,C=[X[0]+bx*r/half,X[1]+bz*r/half],T1=[X[0]+d1[0]*t,X[1]+d1[1]*t],T2=[X[0]+d2[0]*t,X[1]+d2[1]*t],arc=[];
        const a0=Math.atan2(T1[0]-C[0],T1[1]-C[1]);let da=Math.atan2(T2[0]-C[0],T2[1]-C[1])-a0;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;const N=Math.max(3,Math.ceil(Math.abs(da)*r/.62));for(let k=0;k<=N;k++){const a=a0+da*k/N;arc.push([C[0]+Math.sin(a)*r,C[1]+Math.cos(a)*r])}
        // start of the straight pavement on either road: at the kerb and at its back
        const n1=[(X[0]-n.x-d1[0]*foot(h2,h1))/h1,(X[1]-n.z-d1[1]*foot(h2,h1))/h1],n2=[(X[0]-n.x-d2[0]*foot(h1,h2))/h2,(X[1]-n.z-d2[1]*foot(h1,h2))/h2],Q=(d,m,l,o)=>[n.x+d[0]*l+m[0]*o,n.z+d[1]*l+m[1]*o],k1=Q(d1,n1,l1,h1),q1=Q(d1,n1,l1,h1+w1),k2=Q(d2,n2,l2,h2),q2=Q(d2,n2,l2,h2+w2);
        let bad=false;for(const f of M.near.at(X[0],X[1]).e.concat(n.edges)){if(f===A.e||f===B.e||f.h&&heightOn(f,f.len/2)>2)continue;if([X,T1,T2,I,k1,k2,q1,q2].some(p=>cover(f,p[0],p[1]))){bad=true;break}}if(bad)break;
        const c={n,X,C,I,r,arc,k1,q1,k2,q2,both:A.e.kind==='arterial'&&B.e.kind==='arterial',top:hyp(X[0]-C[0],X[1]-C[1]),bx,bz,cos:Math.cos(Math.abs(da)/2)};L.push(c);
        for(const[q,m,l]of[[A,n1,l1],[B,n2,l2]]){const e=q.e,fwd=e.a===n,o=(q.d[0]*m[1]-q.d[1]*m[0]>0?1:-1)*(fwd?1:-1);((e.curb??={})[fwd?'a':'b']??={})[o]=l}
        const seen=new Set;for(const p of[X,I,k1,k2,q1,q2]){const k=K(Math.floor(p[0]/S),Math.floor(p[1]/S));if(!seen.has(k)){seen.add(k);(grid.get(k)||grid.set(k,[]).get(k)).push(c)}}break}}}
  L.at=(x,z)=>grid.get(K(Math.floor(x/S),Math.floor(z/S)))||[];return M.bends=L}
/** inside the piece of asphalt that a curve adds? gives the metres to its kerb (below zero: on the pavement side), or null where no corner is near */
export function cornerGap(M,x,z){let b=null;if(M.bends)for(const c of M.bends.at(x,z)){const dx=x-c.C[0],dz=z-c.C[1],d=hyp(dx,dz);if(d>c.top||d<.01||(-dx*c.bx-dz*c.bz)/d<c.cos)continue;const g=d-c.r;if(b===null||g>b)b=g}return b}
