// Finding the way on foot or paw: look a little ahead, go round what stands there, never through it.
import {hyp,angDiff} from './util.js';
export function createSteer({col,cars}){
  const t={x:0,z:0,y:0},FAN=[.4,-.4,.8,-.8,1.2,-1.2,1.65,-1.65,2.2,-2.2];
  const inCar=(x,z,r)=>{for(const c of cars()){const s=c.s,dx=x-s.x,dz=z-s.z;if(Math.abs(dx)+Math.abs(dz)>9)continue;const n=Math.sin(s.h),k=Math.cos(s.h),u=Math.abs(dx*k-dz*n),v=Math.abs(dx*n+dz*k);if(u<c.t.W/2+r&&v<c.t.L/2+r)return c}return null};
  // is there no room here for a body of this radius?
  const blocked=(x,z,r,y=0)=>{t.x=x;t.z=z;t.y=y;col.resolve(t,r);return hyp(t.x-x,t.z-z)>.03||col.height(x,z)-y>.6||!!inCar(x,z,r*.8)};
  const ray=(c,h,L,r)=>{const s=Math.sin(h),k=Math.cos(h);for(let d=Math.min(.55,L);;d+=.55){d=Math.min(d,L);if(blocked(c.x+s*d,c.z+k*d,r,c.y||0))return false;if(d>=L)return true}};
  const sees=(a,x,z,r)=>{const d=hyp(x-a.x,z-a.z);return d<.3||ray(a,Math.atan2(x-a.x,z-a.z),Math.min(d,24),r)};
  // the heading to take towards a place; keeps to one side of an obstacle until it is passed
  function heading(c,x,z,r,dt){const d=hyp(x-c.x,z-c.z),w=Math.atan2(x-c.x,z-c.z);c.sT=(c.sT||0)-dt;if(c.sT>0&&c.sO!==undefined)return w+c.sO;c.sT=.16;const L=Math.min(d,1.7+(c.v||0)*.35);
    if(ray(c,w,L,r)){c.sO=0;return w}const F=c.sO?FAN.map(f=>f*Math.sign(c.sO)):FAN;for(const f of F)if(ray(c,w+f,Math.min(1.5,L+.3),r)){c.sO=f;return w+f}c.sO=c.sO?-c.sO:2.6;return w+c.sO}
  // the whole body stays out of walls and cars, not only its middle; l is half its length
  function body(c,r,l){let hit=0;for(const o of l>.2?[l,-l,0]:[0]){const s=Math.sin(c.h)*o,k=Math.cos(c.h)*o;t.x=c.x+s;t.z=c.z+k;t.y=c.y||0;const X=t.x,Z=t.z;col.resolve(t,r);const q=inCar(t.x,t.z,r*.8);if(q){const p=q.s,dx=t.x-p.x,dz=t.z-p.z,n=Math.sin(p.h),m=Math.cos(p.h),u=dx*m-dz*n,v=dx*n+dz*m,a=q.t.W/2+r*.8-Math.abs(u),b=q.t.L/2+r*.8-Math.abs(v),g=a<b?[Math.sign(u)*a||a,0]:[0,Math.sign(v)*b||b];t.x+=g[0]*m+g[1]*n;t.z+=-g[0]*n+g[1]*m}
      const dx=t.x-X,dz=t.z-Z;if(dx||dz){c.x+=dx;c.z+=dz;hit+=hyp(dx,dz);if(o)c.h+=Math.max(-.12,Math.min(.12,(dx*k-dz*s)/(l*l)*.5))}}return hit}
  // a free place near a point, nearest first; null when there is none
  function free(x,z,r,max=6,y=0){if(!blocked(x,z,r,y))return[x,z];for(let R=.8;R<=max;R+=.8)for(let i=0;i<10;i++){const a=i*.628+R,X=x+Math.sin(a)*R,Z=z+Math.cos(a)*R;if(!blocked(X,Z,r,y))return[X,Z]}return null}
  return{blocked,sees,heading,body,free,inCar}}
// the steps someone took: a follower walks them one after another, so he passes where his friend passed
export function createTrail(max=70){const L=[];let n=0;return{L,add(x,z){const q=L[L.length-1];if(q){const d=hyp(q.x-x,q.z-z);if(d<.7)return;if(d>9){L.length=0}}L.push({x,z,n:++n});if(L.length>max)L.shift()},
  // the furthest step that can be reached in a straight line
  next(c,see,r){for(let i=L.length-1;i>=0;i-=i>8?3:1){const q=L[i];if(hyp(q.x-c.x,q.z-c.z)<16&&see(c,q.x,q.z,r))return q}return null},clear(){L.length=0}}}
