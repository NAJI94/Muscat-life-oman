// Cars behind the garden wall: which houses have room for one inside their gate, and the way in and out.
import {local} from './map.js';import {clamp,hyp,damp,angDiff} from './util.js';import {seek,undo,track,bendOf} from './park.js';
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if(p[1]>z!==q[1]>z&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
/** free depth behind the gate, or 0. The car port and the palms stand clear of the gate already */
export function depth(b){if(!b?.fenced)return 0;const D1=b.d/2+b.y[0],D0=-b.d/2-b.y[1],g=b.gate;let d=0;for(let z=D1-.3;z>D0+.5;z-=.2){if([-1.15,0,1.15].some(k=>inside(b.pts,g+k,z)))break;d=D1-z}return d}
/** houses drawn into each other's yard on the map: no car is kept there. Runs once, when the map is ready */
export function tidy(M){const S=40,g=new Map,key=(i,j)=>i*100003+j;for(const b of M.buildings){const k=key(Math.floor(b.x/S),Math.floor(b.z/S));(g.get(k)||g.set(k,[]).get(k)).push(b)}let n=0;for(const b of M.buildings){if(!b.fenced||b.ty!==0)continue;const q=slot(b,4.6);if(!q)continue;const I=Math.floor(b.x/S),J=Math.floor(b.z/S),sn=Math.sin(q.h),cs=Math.cos(q.h);out:for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(const o of g.get(key(i,j))||[]){if(o===b||hyp(o.x-q.x,o.z-q.z)>(o.w+o.d)/2+4)continue;const C=Math.cos(o.rot),D=Math.sin(o.rot);for(const[u,v]of[[0,0],[.9,2.2],[-.9,2.2],[.9,-2.2],[-.9,-2.2]]){const dx=q.x+cs*u+sn*v-o.x,dz=q.z-sn*u+cs*v-o.z;if(inside(o.pts,dx*C-dz*D,dx*D+dz*C)){b.dep=0;n++;break out}}}}return n}
/** where a car of length L stands inside: world position, heading out to the street; null when it does not fit */
export function slot(b,L=4.8){const f=b&&(b.dep??=depth(b));if(!f||f<L+.75)return null;const D1=b.d/2+b.y[0],z=D1-Math.min(f-.45-L/2,L/2+2.4),[x,Z]=local(b,b.gate,z);return{x,z:Z,h:b.rot,lz:z,D1}}
/* moving along it. c.yd = {w: the way, s: how far along it, back: out of the yard, job: the search for it while it runs, lead: only the first metres of a longer ride} */
// the whole outline of the car, a hand's breadth wider, against walls, gate leaves, posts and palms
const RIM=[];for(let i=-1;i<=1;i+=.5)for(let j=-1;j<=1;j+=.25)if(Math.abs(i)===1||Math.abs(j)===1)RIM.push([i,j]);
export function touches(col,x,z,h,t,air=.06){const C=Math.cos(h),S=Math.sin(h),o={x:0,z:0,y:0};for(const[i,j]of RIM){const u=i*(t.W/2+air),v=j*(t.L/2+air),a=x+C*u+S*v,b=z-S*u+C*v;o.x=a;o.z=b;const n=col.resolve(o,.05);if(n&&!n.o?.low&&hyp(o.x-a,o.z-b)>.008)return n}
  // a thin post can stand between two points of the outline: the body itself is asked as well
  const w=t.W/2-.02,l=t.L/2-w,k=Math.max(2,Math.ceil(l*2/.9));for(let i=0;i<=k;i++){const v=-l+2*l*i/k,a=x+S*v,b=z+C*v;o.x=a;o.z=b;const n=col.resolve(o,w);if(n&&!n.o?.low&&hyp(o.x-a,o.z-b)>.01)return n}return null}
// does the car stand free behind this gate? A little nearer to or further from the gate is tried as well
export function free(b,t,col){const q=slot(b,t.L);return !!q&&!touches(col,q.x,q.z,q.h,t,.04)}
const inCar=(o,x,z,m)=>{const dx=x-o.s.x,dz=z-o.s.z,S=Math.sin(o.s.h),C=Math.cos(o.s.h);return Math.abs(dx*C-dz*S)<o.t.W/2+m&&Math.abs(dx*S+dz*C)<o.t.L/2+m};
/** the way a driver would take from a pose of the car (its middle) into the yard of b, or out of it to that pose */
export function* routes(b,s,t,col,cars=[],me){const q=slot(b,t.L);if(!q)return null;const zr=t.zr??-(t.wb||t.L*.58)/2,axle=p=>({x:p.x+Math.sin(p.h)*zr,z:p.z+Math.cos(p.h)*zr,h:p.h}),end=axle({x:q.x,z:q.z,h:b.rot+Math.PI}),near=cars.filter(o=>o!==me&&(o.mode==='parked'||Math.abs(o.v||0)<.2&&o.mode!=='route')&&hyp(o.s.x-q.x,o.s.z-q.z)<26),
    via=[.1,.8,1.6,2.6,3.8].map(l=>{const p=local(b,b.gate,q.D1+t.L*.5+l);return axle({x:p[0],z:p[1],h:b.rot+Math.PI})}),
    hit=p=>{const x=p.x-Math.sin(p.h)*zr,z=p.z-Math.cos(p.h)*zr;if(touches(col,x,z,p.h,t,.045))return true;if(near.length){const C=Math.cos(p.h),S=Math.sin(p.h);for(const[i,j]of RIM){const u=i*(t.W/2),v=j*(t.L/2),X=x+C*u+S*v,Z=z-S*u+C*v;for(const o of near)if(inCar(o,X,Z,.12))return true}}return false};
  const a=axle(s),P=yield* seek(a,end,via,t,hit);return P&&{P,zr}}
export const route=(...o)=>{const j=routes(...o);for(;;){const q=j.next();if(q.done)return q.value}};
/** the search for the way takes a few pictures: the car stands meanwhile. fail(c): there is none */
export function start(c,b,s,back,done,col,cars,fail){if(!slot(b,c.t.L)||!back&&!free(b,c.t,col))return false;const was={mode:c.mode,parked:c.parked,driver:c.driver,curb:c.curb,yard:c.yard};c.yd={job:routes(b,s,c.t,col,cars,c),was,fail,w:{len:9},b,s:0,back,done,v:0,rest:.25,st:c.s.steer||0};c.yard=back?null:b;c.mode='script';c.parked=false;c.driver=true;c.curb=false;return true}
/** from where a car stands, however it stands, to a place on the road it is to take: the first of `ends` (poses of its middle) that can be driven to. done(c, i) with its number */
export function lead(c,ends,col,cars,done){const t=c.t,zr=t.zr??-(t.wb||t.L*.58)/2,axle=p=>({x:p.x+Math.sin(p.h)*zr,z:p.z+Math.cos(p.h)*zr,h:p.h}),near=cars.filter(o=>o!==c&&o.mode==='parked'&&hyp(o.s.x-c.s.x,o.s.z-c.s.z)<30),via=ends.map(axle);
  const hit=p=>{const x=p.x-Math.sin(p.h)*zr,z=p.z-Math.cos(p.h)*zr;if(touches(col,x,z,p.h,t,.04))return true;const C=Math.cos(p.h),S=Math.sin(p.h);for(const o of near)if(hyp(o.s.x-x,o.s.z-z)<(o.t.L+t.L)/2)for(const[i,j]of RIM)if(inCar(o,x+C*i*t.W/2+S*j*t.L/2,z-S*i*t.W/2+C*j*t.L/2,.1))return true;return false},job=(function*(){const P=yield* seek(axle(c.s),null,via,t,hit,3000);return P&&{P,zr}})();
  c.yd={job,was:{},lead:1,flow:1,w:{len:9},b:null,s:0,back:0,v:0,rest:.1,st:c.s.steer||0,done:k=>{const e=k.s;let m=0,d0=1e9;ends.forEach((q,i)=>{const d=hyp(q.x-e.x,q.z-e.z);if(d<d0){d0=d;m=i}});done(k,m)}}}
/** one moment of it. The car takes the speed a person would: slow in a bend and through the gate, a short stop where the gear changes while the wheel is turned */
export function run(c,dt,cars,P){const y=c.yd,s=c.s;if(y.job){s.vx=s.vz=s.fwd=0;c.v=0;c.braking=true;const t0=performance.now();let q;do q=y.job.next();while(!q.done&&performance.now()-t0<4);if(!q.done)return false;y.job=null;if(!q.value){Object.assign(c,y.was);c.yd=null;y.fail?.(c);return false}y.w=track(y.back?undo(q.value.P):q.value.P);y.zr=q.value.zr;return false}
  const w=y.w,q0=w.at(y.s+.03),g=q0.g,sgn=g,wb=c.t.wb||c.t.L*.58,end=w.stop(y.s),left=end-y.s,last=end>=w.len-.02,flow=y.flow&&last;
  const px=s.x+Math.sin(s.h)*sgn*(c.t.L/2+1.2),pz=s.z+Math.cos(s.h)*sgn*(c.t.L/2+1.2),stop=cars.some(o=>o!==c&&o.mode!=='parked'&&hyp(o.s.x-px,o.s.z-pz)<(g<0&&hyp(o.s.vx||0,o.s.vz||0)>2?7:2.2))||P.some(p=>p.root?.visible&&hyp(p.x-px,p.z-pz)<1.6);
  // the wheel is turned at the speed of two hands; until it stands nearly right the car hardly rolls
  const k=w.bend(y.s),aim=clamp(Math.atan(k*wb),-.62,.62);y.st+=clamp(aim-y.st,-1.5*dt,1.5*dt);const off=Math.abs(aim-y.st);y.rest=Math.max(0,(y.rest||0)-dt);
  const top=g<0?1.9-Math.abs(k/bendOf(c.t))*.5:3.4-Math.abs(k/bendOf(c.t))*1.3,want=stop||y.rest>0?0:Math.min(top,flow?9:Math.sqrt(1.7*Math.max(0,left-.02))+.12)*(off>.12?clamp(1.25-off*1.6,.25,1):1);
  y.stuck=stop?(y.stuck||0)+dt:0;y.v+=clamp(want-y.v,-3.2*dt,1.35*dt);if(y.v<0)y.v=0;y.s=Math.min(end,y.s+y.v*dt);if(end-y.s<.03&&!last){y.s=end+.001;y.v=0;y.rest=.5}
  const p=w.at(y.s),ox=s.x,oz=s.z;s.x=p.x-Math.sin(p.h)*y.zr;s.z=p.z-Math.cos(p.h)*y.zr;s.h+=angDiff(p.h,s.h);s.vx=(s.x-ox)/Math.max(dt,.001);s.vz=(s.z-oz)/Math.max(dt,.001);s.fwd=y.v*sgn;s.lat=0;s.spin+=y.v*sgn*dt;s.steer=y.st;c.braking=stop||y.rest>0||!flow&&left<.9&&y.v>.3;if('rev'in c||g<0)c.rev=g<0;c.v=y.v;
  if(last&&w.len-y.s<.05&&(flow||y.v<.6)){const f=y.done;c.yd=null;c.rev=false;if(!flow){c.v=0;s.vx=s.vz=s.fwd=0}c.braking=false;f?.(c);return true}return false}
