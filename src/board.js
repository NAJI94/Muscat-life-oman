// Getting in and out of a car or onto a bike. The whole movement is laid out in the car's own metres: where the hips, feet and hands
// are at every moment (`plan`); `limbs` in motion.js bends the body to it. Getting out is the same road walked back.
import {clamp,lerp,smooth,hyp,angDiff} from './util.js';
export const local=(s,x,z)=>[s.x+Math.cos(s.h)*x+Math.sin(s.h)*z,s.z-Math.sin(s.h)*x+Math.cos(s.h)*z];
const toLocal=(s,X,Z)=>{const dx=X-s.x,dz=Z-s.z;return[dx*Math.cos(s.h)-dz*Math.sin(s.h),dx*Math.sin(s.h)+dz*Math.cos(s.h)]};
export const seatOf=t=>t.big?[t.W*.24,Math.min(t.seat?.[1]??9,1.62,t.doorY?t.doorY[1]-.95:9),(t.A??t.L/2)-(t.truck?1.4:1.25)]:t.seat?[t.seat[0],t.seat[1],t.seat[2]]:t.moto?[0,.78,-.1]:t.truck?[t.W*.24,1.2,t.L/2-1.4]:[t.W*.2,.5,.1];
/** the driver's door: hinge, far edge, waist line, how wide it opens (radians) */
export const doorGeo=t=>{if(t.moto||t.truck||!t.wb||t.big&&!t.doorY)return null;if(t.big)return{zf:t.A-.42,len:1.12,zr:t.A-1.54,hx:t.W/2-.09,belt:Math.min(1.62,t.doorY[2]),open:1.12};const zf=t.zf-t.wr*1.2,len=t.cls==='s'?1.3:1.1;return{zf,len,zr:zf-len,hx:t.W/2-.09,belt:t.belt||.9,open:1.12}};
// where to stand for the driver's door (left-hand drive): behind the edge of the door, clear of its swing
export const stand=t=>{const q=seatOf(t),d=doorGeo(t);return d?[t.W/2+.46,t.big?d.zr+.02:Math.min(d.zr-.06,q[2]-.12)]:[t.W/2+(t.moto?.36:.5),q[2]+(t.moto?.02:-.12)]};
/** the way round the car to its left side, corners included */
export function wayRound(t,x,z){const D=stand(t),w=t.W/2+.55,l=t.L/2+.55;if(x>t.W/2-.1)return[D];const f=Math.abs(l-z)+Math.abs(l-D[1])<=Math.abs(-l-z)+Math.abs(-l-D[1])?l:-l,o=[];if(Math.abs(z)<t.L/2+.2)o.push([x<0?Math.min(x,-w):-w,f]);o.push([w,f],D);return o}
/* ---------- the plan ---------- */
const key=(K,e)=>{let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const a=K[i],b=K[i+1],p=K[i-1]||a,n=K[i+2]||b,h=b[0]-a[0],u=clamp((e-a[0])/h,0,1),u2=u*u,u3=u2*u,o=[];for(let q=1;q<a.length;q++){const m=i?(b[q]-p[q])/(b[0]-p[0])*h:0,M=K[i+2]?(n[q]-a[q])/(n[0]-a[0])*h:0;o.push(a[q]*(2*u3-3*u2+1)+m*(u3-2*u2+u)+b[q]*(3*u2-2*u3)+M*(u3-u2))}return o};
// a step: from one place over a point in the air to another
const step=(a,m,b,u)=>{u=smooth(0,1,u);const v=1-u,c=[0,1,2].map(i=>2*m[i]-(a[i]+b[i])/2);return[0,1,2].map(i=>v*v*a[i]+2*u*v*c[i]+u*u*b[i])};
const mixp=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
/** e: 0 beside the car, 1 seated; a: how far the door is open; r: how far the hand has reached for the handle */
export function plan(t,e,a,r,H){const D=stand(t),q=seatOf(t),d=doorGeo(t),w=t.W/2,Y0=-Math.PI/2+.28,ft=(x,z,y,s)=>[x+Math.cos(y)*.1*s,0,z-Math.sin(y)*.1*s],o={};
  if(t.moto){const hy=q[1]+.03,L0=ft(...D,-.5,1),R0=ft(...D,-.5,-1),b=[.31,q[1]+.22,q[2]+.58];
    const[x,y,z,h,bend,lean]=key([[0,D[0],H,D[1],-.5,.03,0],[.25,D[0]-.06,H-.02,D[1],-.25,.2,.06],[.6,.16,H+.02,q[2]-.03,-.08,.45,.2],[.85,.02,hy+.06,q[2],0,.38,0],[1,0,hy,q[2],0,.32,0]],e);
    const L1=[.3,0,q[2]+.1],R1=[-.3,0,q[2]+.08];Object.assign(o,{x,y,z,h,bend,lean});
    o.f=[e<.2?step(L0,[(L0[0]+L1[0])/2,.1,(L0[2]+L1[2])/2],L1,e/.2):step(L1,[.3,.2,q[2]+.02],[.19,.27,q[2]-.02],(e-.85)/.15),e<.75?step(R0,[.02,Math.min(H*1.02,q[1]+.24),q[2]-.72],R1,(e-.24)/.5):step(R1,[-.3,.2,q[2]],[-.19,.27,q[2]-.02],(e-.86)/.14)];o.fy=[h*.6,h*.6];
    o.hd=[[b,smooth(0,.2,e)],[[-b[0],b[1],b[2]],smooth(.3,.62,e)]];return o}
  const big=t.truck||t.big,hs=q[1]+(big?.02:0),fl=Math.max(.16,hs-(t.cls==='s'?.27:.36)),sill=Math.max(fl,t.sill||.3)+.13,roof=t.doorY?t.doorY[1]+.06:(t.roof||2.6)-.1,L0=ft(...D,Y0,1),R0=ft(...D,Y0,-1);
  // a high cab is climbed: one foot on the step first
  const st=fl>.62?[w+.06,fl*.48,q[2]+.12]:[w+.22,0,q[2]+.16],hi=st[1];
  const[x,y,z,h,bend,lean]=key([[0,D[0],H,D[1],Y0,.04,0],[.3,w+.27,H-.03+hi*.5,q[2]-.16,-.62,.16,.03],[.56,lerp(w,q[0],.35),lerp(H+hi,hs,.55)+.04,q[2]-.1,-.34,.5,.36],[.8,q[0]+.03,hs+.03,q[2]-.03,-.06,.2,.12],[1,q[0],hs,q[2],0,-.14,0]],e);
  Object.assign(o,{x,y,z,h,bend,lean});const Lin=[q[0]+.13,fl,q[2]+.6],Rin=[q[0]-.1,fl,q[2]+.62];
  o.f=[e<.5?step(L0,[(L0[0]+st[0])/2,hi+.1,(L0[2]+st[2])/2],st,(e-.03)/.24):step(st,[w-.02,sill+.05,q[2]+.44],Lin,(e-.62)/.34),step(R0,[w+.02,Math.max(sill,hi+.2)+.03,q[2]+.26],Rin,(e-.27)/.36)];o.fy=[lerp(h,0,smooth(.6,.95,e)),lerp(h,0,smooth(.3,.6,e))];
  const wh=s=>[q[0]+.16*s,hs+.36,q[2]+.44];
  if(d){const th=a*d.open,at=(r,y,off)=>[d.hx+Math.sin(th)*r+Math.cos(th)*off,y,d.zf-Math.cos(th)*r+Math.sin(th)*off],hand=at(d.len-.15,d.belt-.09,.12),grip=at(.66,d.belt-.02,-.05),inK=smooth(.05,.32,e);
    o.hd=[[mixp(hand,grip,inK),Math.max(r,inK)],[wh(-1),smooth(.34,.66,e)]]}
  else o.hd=[[mixp([w-.02,Math.min(hs+.55,H*1.65),q[2]+.42],wh(1),smooth(.7,1,e)),Math.max(r,smooth(0,.25,e))],[wh(-1),smooth(.34,.66,e)]];
  o.wh=wh(1);o.roof=roof;o.edge=w-.1;return o}
export function createBoard({P,col,audio,time,max=4.5,walk=0}){let b=null;
  const T=(t,k)=>({reach:.2,open:t.moto||!doorGeo(t)?0:.42,go:t.moto?.95:t.truck||t.big?1.5:1.08,shut:doorGeo(t)?.36:0}[k]);
  const E={get on(){return!!b},get car(){return b?.c},get kind(){return b?.kind},get e(){return b?.e||0},cancel(){if(b&&b.kind==='in'&&b.ph<2){b.c.door=0;P.bd=null;b.end?.(false);b=null}},
    start(c,done){const[x,z]=toLocal(c.s,P.x,P.z);b={c,kind:'in',ph:0,t:0,way:wayRound(c.t,x,z),done,T:0,e:0}},
    leave(c,done){b={c,kind:'out',ph:0,t:0,done,T:0,e:1,to:[P.x,P.z]};P.v=0;P.snap=1;pose(1,0,1,.016,1)},
    /** moves the player by itself; true while it has him */
    step(dt,push){if(!b)return false;const c=b.c,t=c.t,s=c.s,D=stand(t),geo=!!doorGeo(t);b.t+=dt;b.T+=dt;const door=v=>{c.door=geo?Math.max(.0001,v):0},shut=()=>{c.door=0;if(geo)audio.door()};
      if(b.kind==='in'){
        if(b.ph===0){if(push&&b.T>.35||hyp(s.vx||0,s.vz||0)>2.5){c.door=0;b=null;P.pose='idle';return false}const W=b.way[0],[gx,gz]=local(s,...W),d=hyp(gx-P.x,gz-P.z),last=b.way.length<2,face=s.h-Math.PI/2+.28;
          if(d<(last?.05:.35)||b.T>max){if(!last&&b.T<max){b.way.shift();return true}if(!last||d>.3)[P.x,P.z]=[gx,gz];if(!t.moto&&Math.abs(angDiff(face,P.h))>.5&&b.T<max+1){P.h+=clamp(angDiff(face,P.h),-dt*7,dt*7);P.v=0;P.animate(dt,0,time());return true}P.v=0;b.ph=1;b.t=0;return true}
          const v=Math.min(walk||(d>1.6||!last?4.3:Math.max(.9,d*2.2)),d/dt*.9);P.v=v;P.x+=(gx-P.x)/d*v*dt;P.z+=(gz-P.z)/d*v*dt;P.h+=angDiff(last&&d<.55&&!t.moto?face:Math.atan2(gx-P.x,gz-P.z),P.h)*Math.min(1,dt*(last&&d<.55?7:11));P.pose='idle';P.animate(dt,v,time());return true}
        if(b.ph===1){const k=b.t/T(t,'reach'),o=T(t,'open'),a=o?clamp((b.t-T(t,'reach'))/o,0,1):0;if(k>=1&&!b.h){b.h=1;if(geo)audio.handle?.()}door(a*a*(3-2*a));pose(0,c.door||0,clamp(k,0,1),dt);if(k>=1&&a>=(o?1:0)){b.ph=2;b.t=0}return true}
        if(b.ph===2){const k=clamp(b.t/T(t,'go'),0,1);b.e=k;if(geo)door(1-.3*smooth(.78,1,k));pose(k,c.door||0,1,dt);if(k>=1){b.ph=3;b.t=0}return true}
        const S=T(t,'shut'),k=S?clamp(b.t/S,0,1):1;if(push||k>=1){if(!b.gone){b.gone=1;P.bd=null;P.pose='idle';b.done?.()}if(k>=1){shut();b=null}else door(.7*(1-k*k));return false}
        if(b.gone){door(.7*(1-k*k));return false}door(.7*(1-k*k));pose(1,c.door,1,dt,smooth(.75,1,k));return true}
      // out: the door is pushed open from inside, feet first, then he stands up, turns round and shuts it
      if(b.ph===0){const S=T(t,'shut')*.9,k=S?clamp(b.t/S,0,1):1;if(!b.h){b.h=1;if(geo)audio.handle?.()}door(k*(2-k));pose(1,c.door||0,1,dt,1-smooth(0,.3,k));if(k>=1){b.ph=1;b.t=0}return true}
      if(b.ph===1){const k=clamp(b.t/(T(t,'go')*.95),0,1);b.e=1-k;pose(1-k,geo?1:0,1,dt);if(k>=1){b.ph=2;b.t=0;const q={x:P.x,z:P.z};col.resolve(q,.3);P.x=q.x;P.z=q.z;const f=b.done;if(!geo){P.bd=null;P.pose='idle';b=null}f?.()}return true}
      const S=T(t,'open')*.9,k=clamp(b.t/S,0,1);if(push){P.bd=null;P.pose='idle';b.free=1}door(1-k*k);if(!b.free)pose(0,c.door,1-smooth(.8,1,k),dt);if(k>=1){shut();if(!b.free){P.bd=null;P.pose='idle'}b=null;return false}return!b.free}};
  function pose(e,a,r,dt,wheel=0){const c=b.c,real=P.hipH?.(),H=real||.93,o=plan(c.t,e,a,r,H);if(wheel&&o.wh)o.hd[0][0]=mixp(o.hd[0][0],o.wh,wheel);[P.x,P.z]=local(c.s,o.x,o.z);P.y=c.y||0;P.h=c.s.h+o.h;P.v=0;P.pose=real?'idle':e>.55?c.t.moto?'ride':'sit':'door';if(!real)P.y+=e>.55?(o.y-.55)*smooth(.55,.8,e):0;P.bd=real?o:null;P.animate(dt,0,time());P.sync?.()}
  return E}
