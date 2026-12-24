// Walking past what stands in the way: a parked or waiting car is gone round by its nearer end, on the pavement if there is one;
// where there is no way past, people turn back. Other people are passed on the right.
import {hyp,clamp} from './util.js';
export const boxOf=(c,m=.52)=>({x:c.s.x,z:c.s.z,s:Math.sin(c.s.h),c:Math.cos(c.s.h),w:c.t.W/2+m,l:c.t.L/2+m});
const inn=(b,x,z)=>{const X=x-b.x,Z=z-b.z;return[X*b.c-Z*b.s,X*b.s+Z*b.c]},out=(b,x,z)=>[b.x+x*b.c+z*b.s,b.z-x*b.s+z*b.c];
export const within=(c,x,z)=>{const dx=x-c.s.x,dz=z-c.s.z;if(dx*dx+dz*dz>90)return false;const b=boxOf(c,.75),a=inn(b,x,z);return Math.abs(a[0])<b.w&&Math.abs(a[1])<b.l};
/** does the way from a to q (box metres) cross the box? */
export function crosses(b,a,q,k=.06){let t0=0,t1=1;const dx=q[0]-a[0],dz=q[1]-a[1];for(const[p,d,h]of[[a[0],dx,b.w-k],[a[1],dz,b.l-k]]){if(Math.abs(d)<1e-6){if(Math.abs(p)>=h)return false;continue}let u=(-h-p)/d,v=(h-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1)return false}return true}
/** the next corner to walk to, or null when no way round is open. cost(x,z) says how bad a corner is (Infinity: closed) */
export function round(b,from,goal,cost,last){let a=inn(b,...from);const q=inn(b,...goal),g=.14;
  if(Math.abs(a[0])<b.w-.06&&Math.abs(a[1])<b.l-.06){const dx=b.w-Math.abs(a[0]),dz=b.l-Math.abs(a[1]);const e=dx<dz?[Math.sign(a[0]||1)*(b.w+g),a[1]]:[a[0],Math.sign(a[1]||1)*(b.l+g)];return{at:out(b,...e),n:-1}}
  if(!crosses(b,a,q))return{at:goal,n:-2};const K=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[i*(b.w+g),j*(b.l+g)]),D=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),C=K.map(k=>cost(...out(b,...k)));let best=null;
  const put=(d,...S)=>{const n=S[0];if(last!==undefined&&last>=0&&last!==n)d+=1.4;if(Number.isFinite(d)&&(!best||d<best.d))best={d,n,S}};
  for(let i=0;i<4;i++){if(crosses(b,a,K[i]))continue;if(!crosses(b,K[i],q))put(D(a,K[i])+D(K[i],q)+C[i],i);for(const j of[(i+1)%4,(i+3)%4]){if(!crosses(b,K[j],q))put(D(a,K[i])+D(K[i],K[j])+D(K[j],q)+C[i]+C[j],i,j);const m=(2*j-i+4)%4;put(D(a,K[i])+D(K[i],K[j])+D(K[j],K[m])+D(K[m],q)+C[i]+C[j]+C[m]+.5,i,j,m)}}
  if(!best)return null;let i=0;while(i<best.S.length&&D(a,K[best.S[i]])<.3)i++;return{at:i<best.S.length?out(b,...K[best.S[i]]):goal,n:best.S[Math.min(i,best.S.length-1)]}}
/** where to put the next step: t is the way he wants to go, far a point further on it */
export function aside(p,far,cars,cost){let b=null,c=null,bd=9;for(const q of cars){const v=hyp(q.s.vx||0,q.s.vz||0);if(v>3||Math.abs((q.y||0)-(p.y||0))>1.6)continue;const d=hyp(q.s.x-p.x,q.s.z-p.z);if(d>q.t.L/2+5||d>=bd+q.t.L/2)continue;const B=boxOf(q),a=inn(B,p.x,p.z);if(!crosses(B,a,inn(B,...far))&&!(Math.abs(a[0])<B.w-.1&&Math.abs(a[1])<B.l-.1))continue;bd=d-q.t.L/2;b=B;c=q}
  if(!b){p.av=null;return null}const near2=cars.filter(q=>q!==c&&Math.abs(q.s.x-c.s.x)+Math.abs(q.s.z-c.s.z)<16),shut=(x,z)=>{for(const q of near2){const B=boxOf(q,.4),a=inn(B,x,z);if(Math.abs(a[0])<B.w&&Math.abs(a[1])<B.l)return 1/0}return cost(x,z)},r=round(b,[p.x,p.z],far,shut,p.av?.c===c?p.av.n:undefined),first=p.av?.c!==c;const gap=inn(b,p.x,p.z),near=hyp(Math.max(0,Math.abs(gap[0])-b.w),Math.max(0,Math.abs(gap[1])-b.l));p.av={c,n:r?r.n:-3,t:first?0:p.av.t};return{c,at:r?.at||null,first,near,moving:hyp(c.s.vx||0,c.s.vz||0)>.6}}
/** a small sideways push away from people ahead */
export function pass(p,L,h){let x=0,z=0;for(const q of L){if(q===p||!q||q.down>0||q.root&&!q.root.visible)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz);if(d>1.7||d<.01)continue;const f=(dx*Math.sin(h)+dz*Math.cos(h))/d;if(f<.35)continue;const side=dx*Math.cos(h)-dz*Math.sin(h),s=side<-.12?1:-1,k=clamp((1.7-d)/1.1,0,1);x+=Math.cos(h)*s*k;z-=Math.sin(h)*s*k}return[x,z]}
