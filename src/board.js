// Getting in and out of a car: walk to the driver's door, open it, sit down, close it, start the engine.
import {clamp,lerp,smooth,hyp,angDiff} from './util.js';
export const local=(s,x,z)=>[s.x+Math.cos(s.h)*x+Math.sin(s.h)*z,s.z-Math.sin(s.h)*x+Math.cos(s.h)*z];
const toLocal=(s,X,Z)=>{const dx=X-s.x,dz=Z-s.z;return[dx*Math.cos(s.h)-dz*Math.sin(s.h),dx*Math.sin(s.h)+dz*Math.cos(s.h)]};
export const seatOf=t=>t.seat?[t.seat[0],t.seat[1],t.seat[2]]:t.moto?[0,.75,-.1]:t.truck?[t.W*.24,1.2,t.L/2-1.4]:[t.W*.2,.5,.1];
// where to stand for the driver's door (left-hand drive), in car metres
export const stand=t=>{const q=seatOf(t);return[t.W/2+(t.moto?.42:.5),q[2]+(t.moto?0:-.12)]};
/** the way round the car to its left side, corners included */
export function wayRound(t,x,z){const D=stand(t),w=t.W/2+.55,l=t.L/2+.55;if(x>t.W/2-.1)return[D];const f=Math.abs(l-z)+Math.abs(l-D[1])<=Math.abs(-l-z)+Math.abs(-l-D[1])?l:-l,o=[];if(Math.abs(z)<t.L/2+.2)o.push([x<0?Math.min(x,-w):-w,f]);o.push([w,f],D);return o}
export function createBoard({P,col,audio,time,max=4.5,walk=0}){let b=null;const E={get on(){return!!b},get car(){return b?.c},get kind(){return b?.kind},cancel(){if(b&&b.kind==='in'&&b.ph<2){b.c.door=0;b.end?.(false);b=null}},
    start(c,done){const[x,z]=toLocal(c.s,P.x,P.z);b={c,kind:'in',ph:0,t:0,way:wayRound(c.t,x,z),done,T:0};c.door=.0001},
    leave(c,done){const q=seatOf(c.t),p=local(c.s,q[0],q[2]);b={c,kind:'out',ph:0,t:0,done,T:0,to:[P.x,P.z]};c.door=.0001;P.x=p[0];P.z=p[1];P.h=c.s.h;P.pose=c.t.moto?'ride':'sit';P.v=0},
    /** moves the player by itself; true while it has him */
    step(dt,push){if(!b)return false;const c=b.c,t=c.t,s=c.s,moto=t.moto,y0=c.y||0,seat=seatOf(t),D=stand(t),drop=t.moto?-.12:seat[1]-.62;b.t+=dt;b.T+=dt;const door=v=>{c.door=moto?0:Math.max(.0001,v)};
      const turn=(h,k)=>{P.h+=angDiff(h,P.h)*Math.min(1,dt*k)};
      if(b.kind==='in'){
        if(b.ph===0){if(push&&b.T>.35||hyp(s.vx||0,s.vz||0)>2.5){c.door=0;b=null;P.pose='idle';return false}const W=b.way[0],[gx,gz]=local(s,...W),d=hyp(gx-P.x,gz-P.z);if(d<(b.way.length>1?.35:.12)||b.T>max){if(b.way.length>1&&b.T<max){b.way.shift();return true}[P.x,P.z]=[gx,gz];P.v=0;b.ph=1;b.t=0;audio.handle?.();return true}
          const v=Math.min(walk||(d>1.5||b.way.length>1?4.3:2.4),d/dt*.9);P.v=v;P.x+=(gx-P.x)/d*v*dt;P.z+=(gz-P.z)/d*v*dt;turn(Math.atan2(gx-P.x,gz-P.z),12);P.pose='idle';P.animate(dt,v,time());return true}
        if(b.ph===1){const k=clamp(b.t/(moto?.18:.42),0,1);turn(s.h-Math.PI/2+.35,14);P.pose=moto?'idle':'door';P.v=0;door(smooth(.25,1,k));P.animate(dt,0,time());if(k>=1){b.ph=2;b.t=0;b.x=P.x;b.z=P.z}return true}
        if(b.ph===2){const k=clamp(b.t/.62,0,1),q=smooth(0,1,k),[sx,sz]=local(s,seat[0],seat[2]);P.x=lerp(b.x,sx,q);P.z=lerp(b.z,sz,q);P.y=y0+drop*smooth(.3,1,k)+(t.truck?.0:0);turn(s.h,9);P.pose=k<.22?'idle':moto?'ride':'sit';P.animate(dt,0,time());if(k>=1){b.ph=3;b.t=0;const f=b.done;P.pose='idle';f?.()}return true}
        const k=clamp(b.t/.34,0,1);door(1-k*k);if(k>=1){c.door=0;if(!moto)audio.door();b=null}return false}
      if(b.ph===0){const k=clamp(b.t/(moto?.05:.34),0,1);if(!moto)turn(s.h+1.1,6);door(smooth(0,1,k));P.y=y0+drop;P.animate(dt,0,time());if(k>=1){b.ph=1;b.t=0;b.x=P.x;b.z=P.z}return true}
      if(b.ph===1){const k=clamp(b.t/.55,0,1),q=smooth(0,1,k);P.x=lerp(b.x,b.to[0],q);P.z=lerp(b.z,b.to[1],q);P.y=y0+drop*(1-smooth(0,.7,k));turn(s.h+Math.PI/2,8);P.pose=k<.55?moto?'ride':'sit':'idle';P.animate(dt,0,time());if(k>=1){P.y=y0;P.pose='idle';b.ph=2;b.t=0;const f=b.done;f?.()}return true}
      const k=clamp(b.t/.3,0,1);door(1-k*k);if(k>=1){c.door=0;if(!moto)audio.door();b=null}return false}};return E}
