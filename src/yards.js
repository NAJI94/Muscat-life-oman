// Cars behind the garden wall: which houses have room for one inside their gate, and the way in and out.
import {local} from './map.js';import {clamp,hyp,damp,angDiff} from './util.js';
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if(p[1]>z!==q[1]>z&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
/** free depth behind the gate, or 0. The car port and the palms stand clear of the gate already */
export function depth(b){if(!b?.fenced)return 0;const D1=b.d/2+b.y[0],D0=-b.d/2-b.y[1],g=b.gate;let d=0;for(let z=D1-.3;z>D0+.5;z-=.2){if([-1.15,0,1.15].some(k=>inside(b.pts,g+k,z)))break;d=D1-z}return d}
/** houses drawn into each other's yard on the map: no car is kept there. Runs once, when the map is ready */
export function tidy(M){const S=40,g=new Map,key=(i,j)=>i*100003+j;for(const b of M.buildings){const k=key(Math.floor(b.x/S),Math.floor(b.z/S));(g.get(k)||g.set(k,[]).get(k)).push(b)}let n=0;for(const b of M.buildings){if(!b.fenced||b.ty!==0)continue;const q=slot(b,4.6);if(!q)continue;const I=Math.floor(b.x/S),J=Math.floor(b.z/S),sn=Math.sin(q.h),cs=Math.cos(q.h);out:for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(const o of g.get(key(i,j))||[]){if(o===b||hyp(o.x-q.x,o.z-q.z)>(o.w+o.d)/2+4)continue;const C=Math.cos(o.rot),D=Math.sin(o.rot);for(const[u,v]of[[0,0],[.9,2.2],[-.9,2.2],[.9,-2.2],[-.9,-2.2]]){const dx=q.x+cs*u+sn*v-o.x,dz=q.z-sn*u+cs*v-o.z;if(inside(o.pts,dx*C-dz*D,dx*D+dz*C)){b.dep=0;n++;break out}}}}return n}
/** where a car of length L stands inside: world position, heading out to the street; null when it does not fit */
export function slot(b,L=4.8){const f=b&&(b.dep??=depth(b));if(!f||f<L+.75)return null;const D1=b.d/2+b.y[0],z=D1-Math.min(f-.45-L/2,L/2+2.4),[x,Z]=local(b,b.gate,z);return{x,z:Z,h:b.rot,lz:z,D1}}
/** the way of the middle of the car between a place on the street and the slot, nose first */
export function way(b,s,L,bend=.55,lead=.6){const q=slot(b,L);if(!q)return null;const dir=[Math.sin(b.rot),Math.cos(b.rot)],gate=k=>local(b,b.gate,q.D1+k),A=gate(L*.5+lead),far=hyp(s.x-A[0],s.z-A[1]),h=[Math.sin(s.h),Math.cos(s.h)],k=clamp(far*bend,1.6,9),P0=[s.x,s.z],P1=[s.x+h[0]*k,s.z+h[1]*k],P2=[A[0]+dir[0]*k*.8,A[1]+dir[1]*k*.8],pts=[];
  for(let i=0;i<=24;i++){const t=i/24,u=1-t;pts.push([0,1].map(c=>u*u*u*P0[c]+3*u*u*t*P1[c]+3*u*t*t*P2[c]+t*t*t*A[c]))}const n=Math.ceil(hyp(q.x-A[0],q.z-A[1])/.5);for(let i=1;i<=n;i++)pts.push([A[0]+(q.x-A[0])*i/n,A[1]+(q.z-A[1])*i/n]);
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum[cum.length-1],
    at(d){d=clamp(d,0,this.len);let i=1;while(i<cum.length-1&&cum[i]<d)i++;const a=pts[i-1],c=pts[i],t=(d-cum[i-1])/(cum[i]-cum[i-1]||1);return[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]},
    // heading from the two axles, so that the car swings round like a car
    head(d,wb=2.6){const a=this.at(Math.max(0,d-wb*.5)),c=this.at(Math.min(this.len,d+wb*.5));return Math.atan2(c[0]-a[0],c[1]-a[1])}}}
/* moving along it. c.yd = {w,s,back,done,wait} */
// the whole outline of the car, a hand's breadth wider, against walls, gate leaves, posts and palms
const RIM=[];for(let i=-1;i<=1;i+=.5)for(let j=-1;j<=1;j+=.25)if(Math.abs(i)===1||Math.abs(j)===1)RIM.push([i,j]);
export function touches(col,x,z,h,t,air=.06){const C=Math.cos(h),S=Math.sin(h),o={x:0,z:0,y:0};for(const[i,j]of RIM){const u=i*(t.W/2+air),v=j*(t.L/2+air),a=x+C*u+S*v,b=z-S*u+C*v;o.x=a;o.z=b;const n=col.resolve(o,.05);if(n&&!n.o?.low&&hyp(o.x-a,o.z-b)>.008)return n}return null}
const clear=(w,col,t,from=.8)=>{for(let d=from;d<w.len;d+=.35){const p=w.at(d);if(touches(col,p[0],p[1],w.head(d,t.wb||t.L*.58),t,.09))return false}return true};
// does the car stand free behind this gate? A little nearer to or further from the gate is tried as well
export function free(b,t,col){const q=slot(b,t.L);return !!q&&!touches(col,q.x,q.z,q.h,t,.04)}
export function start(c,b,s,back,done,col){let w=way(b,s,c.t.L);if(!w)return false;if(col){if(!free(b,c.t,col)&&!back)return false;if(!clear(w,col,c.t)){let ok=null;out:for(const l of[.6,1.5,2.6,3.8])for(const k of[.55,.8,.38,1.1,.25,1.4]){const q=way(b,s,c.t.L,k,l);if(clear(q,col,c.t)){ok=q;break out}}if(ok)w=ok;else if(!back)return false}}c.yd={w,b,s:back?w.len:0,back,done,v:0};c.yard=back?null:b;c.mode='script';c.parked=false;c.driver=true;c.curb=false;return true}
export function run(c,dt,cars,P){const y=c.yd,s=c.s,left=y.back?y.s:y.w.len-y.s,sgn=y.back?-1:1,h=y.w.head(y.s,c.t.wb);
  // somebody in the way? then he waits
  const px=s.x+Math.sin(s.h)*sgn*(c.t.L/2+1.4),pz=s.z+Math.cos(s.h)*sgn*(c.t.L/2+1.4),stop=cars.some(o=>o!==c&&hyp(o.s.x-px,o.s.z-pz)<(y.back&&hyp(o.s.vx||0,o.s.vz||0)>2?7:2.3))||P.some(p=>p.root?.visible&&hyp(p.x-px,p.z-pz)<1.7),want=stop?0:Math.min(y.back?2.1:3.1,.45+left*.9);
  y.stuck=stop?(y.stuck||0)+dt:0;y.v=damp(y.v,want,want<y.v?7:2.2,dt);y.s=clamp(y.s+y.v*dt*sgn,0,y.w.len);const p=y.w.at(y.s),ox=s.x,oz=s.z,h1=y.w.head(y.s,c.t.wb),k=1-Math.exp(-14*dt);s.x+=(p[0]-s.x)*k;s.z+=(p[1]-s.z)*k;s.h+=angDiff(h1,s.h)*k;s.vx=(s.x-ox)/Math.max(dt,.001);s.vz=(s.z-oz)/Math.max(dt,.001);s.fwd=y.v*sgn;s.lat=0;s.spin+=y.v*sgn*dt;s.steer=damp(s.steer,clamp(angDiff(y.w.head(y.s+1.6),h)*1.3,-.6,.6),9,dt);c.braking=stop||left<1.2;c.sig=y.back?0:c.sig;c.v=y.v;
  if(left<.06&&y.v<.6){const f=y.done;c.yd=null;c.v=0;s.vx=s.vz=s.fwd=0;s.steer=0;c.braking=false;f?.(c);return true}return false}
