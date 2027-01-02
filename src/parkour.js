// Moving over things: vault low walls, climb and balance on high ones, reach low roofs, kick off a wall, land and roll.
// How far the body can go depends on fitness, strength, weight and breath.
import {clamp,hyp,lerp,smooth,angDiff} from './util.js';
import {key} from './board.js';
const G9=13;
// how high somebody can pull himself up, metres above his feet
export const reachOf=(b,running)=>2.35+.0075*(b.fit||0)+.004*(b.str||0)-.008*Math.max(0,(b.fat||0)-45)+(running?.55:0);
// harm from a landing at speed v (m/s): nothing under a storey, a lot from a roof
export const landing=(v,rolls)=>{const k=rolls?.55:1;return v<8?0:Math.round((v-8)*7*k)};
// where a straight step from p along (dx,dz) meets a wall
export function hitWall(list,p,dx,dz,reach){let r=null,best=reach;for(const o of list){if(o.off||o.low||o.top===undefined||o.top<=(p.y||0)+.35)continue;const ex=o.c-o.a,ez=o.d-o.b,D=dx*ez-dz*ex;if(Math.abs(D)<1e-5)continue;const qx=o.a-p.x,qz=o.b-p.z,t=(qx*ez-qz*ex)/D,u=(qx*dz-qz*dx)/D;if(t<0||t>best||u<-.02||u>1.02)continue;const l=hyp(ex,ez)||1;let nx=-ez/l,nz=ex/l;if(nx*dx+nz*dz>0){nx=-nx;nz=-nz}if(-(nx*dx+nz*dz)<.38)continue;best=t;r={o,t,u,x:p.x+dx*t,z:p.z+dz*t,nx,nz,top:o.top}}return r}
/* ---------- where the body is during a move ----------
   s: metres past the face of the wall (minus: before it), y: metres above the ground the move starts from */
const arc=(a,b,u,h)=>{u=smooth(0,1,u);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+h*4*u*(1-u)]};
/** pulling oneself up: reach, hang, feet on the wall, pull, turn the palms, one knee over, stand. H hip height, T depth of the edge */
export function climbPlan(t,{s0,top,end,s1,H,T=.1}){const hang=Math.max(H*.86,top-1.03),low=top-hang<.98,K=[[0,s0,H,.04],[.1,s0*.96,H-.15,.24],[.24,-.34,Math.max(H,hang+.06),-.02],[.33,-.31,hang,.0],[.44,-.33,hang+.05,.06],[.6,-.25,top-.42,.24],[.72,-.17,top+.10,.62],[.84,lerp(-.1,s1,.22),top+.46,.58],[.93,lerp(0,s1,.72),lerp(top,end,.45)+H*.86,.26],[1,s1,end+H,.03]];
  const[s,y,bend]=key(K,t),o={s,y,bend,lean:0};
  // hands: up, over the edge, palms flat for the push, and off
  const on=smooth(.05,.2,t)*(1-smooth(.86,.95,t)),push=smooth(.56,.7,t),hy=top+lerp(-.012,.055,push),hs=lerp(-.045,.05,push);o.hand=[.225,hs,hy];o.hw=[on,on];o.flat=smooth(.2,.27,t);o.tip=lerp(.28,-.05,push);o.g=lerp(.85,.05,push)*smooth(.16,.24,t);
  // feet: off the ground, soles against the wall one after the other, then up and over
  const g=[s0,0],hold=h=>[-.085,Math.max(.1,h)],a=hold(hang-.72),b=hold(hang-.52),c=hold(top-.95),d=hold(top-.72),up=[Math.max(.06,T),top+.0],E=[s1,end];
  const L=t<.12?g:t<.36?arc([s0,.0],a,(t-.12)/.22,.05):t<.52?a:t<.66?arc(a,c,(t-.52)/.12,.0):t<.8?c:t<.95?arc(c,[E[0]+.02,E[1]],(t-.8)/.14,.38):[E[0]+.02,E[1]];
  const R=t<.12?g:t<.4?arc([s0,.0],b,(t-.12)/.26,.04):t<.58?b:t<.7?arc(b,d,(t-.58)/.1,.0):t<.82?arc(d,up,(t-.7)/.11,.16):t<.9?up:arc(up,[E[0]-.04,E[1]],(t-.9)/.1,.05);
  o.f=[L,R];const wall=(p,q)=>p[0]<-.03&&p[1]>.08&&p[1]<top-.05?-.95*q:0;o.fr=[wall(L,smooth(.18,.32,t)),wall(R,smooth(.2,.36,t))];return o}
/** over a low wall: the near hand plants on top, the legs swing past on the other side, feet first to the ground */
export function vaultPlan(t,{s0,top,s1,H,sd}){const lift=Math.max(H+.05,top+.40),[s,y,bend,lean]=key([[0,s0,H,.12,0],[.16,lerp(s0,0,.45),H-.03,.3,0],[.42,.0,lift,.52,.34],[.6,lerp(0,s1,.35),lift+.02,.42,.38],[.82,lerp(0,s1,.78),H+.02,.2,.1],[1,s1,H,.08,0]],t),o={s,y,bend,lean:lean*sd};
  const plant=smooth(.06,.2,t)*(1-smooth(.6,.76,t));o.plant=plant;o.flat=plant;o.tip=-.05;o.g=.08;o.hand=[.26,.03,top+.055];
  // the feet stay gathered under him while he is over the wall
  const m=smooth(.08,.34,t)*(1-smooth(.68,.95,t)),q=(ahead,side,lag)=>{const u=clamp(t-lag,0,1),g=u<.5?s0:s1+.05,up=smooth(.06,.3,u)*(1-smooth(.72,.97,u));return[lerp(g,s+ahead,Math.max(up,m*.9)),Math.max(0,lerp(0,Math.max(top+.13,y-.62),up)),side*m]};
  o.f=[q(.24,.16,0),q(.06,.10,.05)];return o}
export function createParkour({P,col,M,fx,audio,toast,body,hurtBody}){
  const inside=(b,x,z)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot),dx=x-b.x,dz=z-b.z,u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)>b.w/2+.1||Math.abs(v)>b.d/2+.1)return false;let r=false;const p=b.pts;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>v!==p[j][1]>v&&u<(p[j][0]-p[i][0])*(v-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
  // a roof under the feet
  const roof=(x,z,y)=>{if(y<1.6)return 0;const i=Math.floor(x/128),j=Math.floor(z/128);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=M.near.get(i+a,j+b);if(!c)continue;for(const q of c.b)if(q.ty<7&&q.roof!==undefined&&y>q.roof-.5&&Math.abs(q.x-x)<q.w+q.d&&Math.abs(q.z-z)<q.w+q.d&&inside(q,x,z))return q.roof}return 0};
  const cell=p=>{col.need(p.x,p.z,1);return col.g.get(Math.floor(p.x/8)*8192+Math.floor(p.z/8))||[]};
  const probe=(reach,h=P.h)=>hitWall(cell(P),P,Math.sin(h),Math.cos(h),reach);
  const free=(x,z,y)=>{const t={x,z,y};const r=col.resolve(t,.3);return!r||hyp(t.x-x,t.z-z)<.03};
  let A=null,air=0,vmax=0,kicks=0,drop=0;const st={get act(){return A},perch:null};
  const begin=(k,dur,o={})=>{A={k,t:0,dur,x:P.x,z:P.z,y:P.y,h:P.h,...o};P.act=k;P.pt=0;P.vy=0};
  const end=()=>{A=null;P.act=null;P.mv3=null;P.pose='idle'};
  // the plan laid out in the world: the frame starts at the face of the wall and looks over it
  const lay=(o,A,k)=>{const W=A.fr,dx=A.vx,dz=A.vz,at=(s,y,side=0)=>[W[0]+dx*s+dz*side,y+A.y-P.y,W[1]+dz*s-dx*side],H=A.H;P.x=W[0]+dx*o.s+dz*(o.side||0);P.z=W[1]+dz*o.s-dx*(o.side||0);P.y=A.y+o.y-H;const y0=(y)=>y;
    const B={q:1,x:P.x,z:P.z,h:P.h,y:H,bend:o.bend,lean:o.lean,fy:[P.h+.12,P.h-.12],fr:o.fr||[.15,.35],g:[o.g,o.g]};B.f=o.f.map((f,i)=>at(f[0],f[1],(i?-.105:.105)+(f[2]||0)*(A.side||0)));
    if(A.k==='climb'){B.hd=[1,-1].map((q,i)=>[at(o.hand[1],o.hand[2],o.hand[0]*q),o.hw[i]]);B.hw=[o.flat*o.hw[0],o.flat*o.hw[1]];B.ht=[o.tip,o.tip];B.el=[[.75,-.55,-.45],[.75,-.55,-.45]]}
    else{const n=A.side>0?1:0,H1=[at(o.hand[1],o.hand[2],n?-o.hand[0]:o.hand[0]),o.plant],H2=[at(o.s+.28,o.y+.36,(n?1:-1)*.52),.85*Math.sin(Math.PI*k)];B.hd=n?[H2,H1]:[H1,H2];B.hw=n?[0,o.plant]:[o.plant,0];B.ht=[o.tip,o.tip];B.g=n?[.15,o.g]:[o.g,.15]}
    P.mv3=B};
  const facing=(w,T)=>[w.x+w.nx*T,w.z+w.nz*T],before=(w,T)=>(P.x-w.x)*-w.nx+(P.z-w.z)*-w.nz+T;
  function tryUp(){const run=P.v>2.8,w=probe(1.45+P.v*.1);if(!w)return false;const dh=w.top-P.y,B=body(),slow=1+Math.max(0,(B.fat||0)-40)*.006;if(P.st<.4&&dh>1.3)return false;
    const dx=-w.nx,dz=-w.nz,over=[w.x+dx*1.05,w.z+dz*1.05];
    if(dh<=1.4&&free(over[0],over[1],P.y)&&roof(over[0],over[1],w.top)===0){begin('vault',(run?.5:.72)*slow,{to:[over[0]+dx*(run?.5:0),over[1]+dz*(run?.5:0),P.y],top:w.top,vx:dx,vz:dz,fr:facing(w,.1),H:P.hipH?.()||0,s0:before(w,.1),s1:1.15+(run?.5:0),keep:run?P.v:1.6,side:Math.random()<.5?1:-1});P.h=Math.atan2(dx,dz);P.st-=.35;audio.step();return true}
    if(dh<=reachOf(B,run||P.y>.4)){const r=roof(w.x+dx*.9,w.z+dz*.9,w.top+.2),tx=r?w.x+dx*.75:w.x+dx*.05,tz=r?w.z+dz*.75:w.z+dz*.05;begin('climb',(.72+dh*.34)*slow,{fr:facing(w,r?.02:.1),H:P.hipH?.()||0,s0:Math.min(-.3,before(w,r?.02:.1)),T:r?.02:.1,s1:r?.77:.15,wall:[w.x+w.nx*.36,w.z+w.nz*.36],to:[tx,tz,r||w.top],top:w.top,o:r?null:w.o,vx:dx,vz:dz});P.h=Math.atan2(dx,dz);P.st-=.9;B.energy=Math.max(0,B.energy-.25);audio.step();return true}return false}
  // one frame of a move; returns true while it owns the body
  function run(dt,I){if(!A)return st.perch?perch(dt,I):false;A.t+=dt;const t=clamp(A.t/A.dur,0,1),e=t*t*(3-2*t);P.pt=t;
    if(A.H&&(A.k==='vault'||A.k==='climb')){const c=A.k==='climb',o=c?climbPlan(t,{s0:A.s0,top:A.top-A.y,end:A.to[2]-A.y,s1:A.s1,H:A.H,T:A.T}):vaultPlan(t,{s0:A.s0,top:A.top-A.y,s1:A.s1,H:A.H,sd:-A.side});
      // side to side he moves from where he stood to where he is going
      const q=((A.x-A.fr[0])*A.vz-(A.z-A.fr[1])*A.vx);o.side=q*(1-smooth(0,.3,t));lay(o,A,t);P.v=c?0:A.keep;if(c&&!A.s2&&t>.24){A.s2=1;audio.step()}if(c&&!A.s3&&t>.86){A.s3=1;audio.step()}
      if(t>=1){P.y=A.to[2];const k=A.o,v=A.keep;end();audio.step();if(c){if(k){st.perch={o:k,wait:.22};P.vy=0}P.v=0}else P.v=v}}
    else if(A.k==='vault'){P.x=lerp(A.x,A.to[0],t);P.z=lerp(A.z,A.to[1],t);const h=Math.max(.25,A.top-A.y-.42);P.y=A.y+(t<.5?h*Math.sin(Math.PI*t):h*Math.sin(Math.PI*t))+0;P.v=A.keep;P.sd=A.side;if(t>=1){P.y=A.to[2];P.v=A.keep;end();audio.step()}}
    else if(A.k==='climb'){const a=smooth(0,.28,t),b=smooth(.28,.72,t),c=smooth(.7,1,t),hang=Math.max(A.y,A.top-1.95);P.x=lerp(lerp(A.x,A.wall[0],a),A.to[0],c);P.z=lerp(lerp(A.z,A.wall[1],a),A.to[1],c);P.y=lerp(lerp(lerp(A.y,hang,a),A.top-.75,b),A.to[2],c);P.v=0;if(!A.s1&&t>.3){A.s1=1;audio.step()}if(t>=1){P.y=A.to[2];const o=A.o;end();if(o){st.perch={o,wait:.22};P.vy=0}}}
    else if(A.k==='roll'){P.v=lerp(4.6,2.6,t);P.x+=Math.sin(P.h)*P.v*dt;P.z+=Math.cos(P.h)*P.v*dt;col.resolve(P,.34);if(t>=1)end()}
    else if(A.k==='land'){P.v=0;if(t>=1)end()}
    return true}
  // balancing along the top of a wall
  function perch(dt,I){const q=st.perch,o=q.o,ex=o.c-o.a,ez=o.d-o.b,l=hyp(ex,ez)||1,tx=ex/l,tz=ez/l;q.wait-=dt;if(o.off){st.perch=null;return false}P.y=o.top;P.vy=0;P.act='balance';
    const al=I.fx*tx+I.fz*tz,cr=Math.abs(I.fx*tz-I.fz*tx),want=I.l>.12&&Math.abs(al)>.35?Math.sign(al):0;P.v+=(want*(I.run?2.6:1.5)*I.l-(P.v*(q.dir||1)))*Math.min(1,dt*8)*(q.dir||1);if(want){q.dir=want;const h=Math.atan2(tx*want,tz*want);P.h+=angDiff(h,P.h)*Math.min(1,dt*8)}P.v=Math.max(0,P.v);
    if(P.v>.02){const s=(q.dir||1)*P.v*dt;P.x+=tx*s;P.z+=tz*s}let u=((P.x-o.a)*tx+(P.z-o.b)*tz);
    if(u<0||u>l){const end=u<0?[o.a,o.b]:[o.c,o.d],n=cell({x:end[0],z:end[1]}).find(w=>w!==o&&!w.off&&w.top!==undefined&&Math.abs(w.top-o.top)<.3&&(hyp(w.a-end[0],w.b-end[1])<.35||hyp(w.c-end[0],w.d-end[1])<.35)&&!(w.r));if(n){q.o=n;P.x=end[0];P.z=end[1];const f=hyp(n.a-end[0],n.b-end[1])<.35?1:-1,nx=(n.c-n.a)*f,nz=(n.d-n.b)*f,L=hyp(nx,nz)||1;P.x+=nx/L*.12;P.z+=nz/L*.12;q.dir=f;P.h=Math.atan2(nx,nz);return true}u=clamp(u,0,l);P.v=0}
    P.x=o.a+tx*u;P.z=o.b+tz*u;
    if(q.wait<0&&I.jump){st.perch=null;P.act=null;if(I.l>.12)P.h=Math.atan2(I.fx,I.fz);const up=probe(1.1);if(up&&up.top>P.y+.4&&tryUp())return true;P.vy=4.4;P.v=3.8+(I.run?1:0);P.y+=.05;audio.step();return false}
    q.off=I.l>.5&&cr>.82?(q.off||0)+dt:0;if(q.off>.28&&q.wait<0){st.perch=null;P.act=null;P.h=Math.atan2(I.fx,I.fz);P.v=1.8;P.vy=1.2;P.x+=I.fx*.42;P.z+=I.fz*.42;return false}
    return true}
  // in the air: remember the fastest fall, allow a kick off a wall, then land
  function fly(dt,gy,I){const up=P.y>gy+.08;if(up){air+=dt;vmax=Math.max(vmax,-P.vy);if((air>.16||air>.02&&P.vy>1.2)&&!P.act)P.act='air';P.pt=clamp(-P.vy/8+.4,0,1);
      if((I.jump||I.hold&&I.l>.12)&&air>.12){if(P.st>.4){const w=probe(.95);if(w&&w.top-P.y>.5){if(w.top-P.y<=reachOf(body(),true)-.3&&tryUp()){air=0;vmax=0;return}if(I.jump&&kicks<2){kicks++;P.h=Math.atan2(w.nx+(I.fx||0)*.5,w.nz+(I.fz||0)*.5);P.vy=5.2;P.v=5.4;P.st-=.5;vmax=0;audio.step();for(let i=0;i<5;i++)fx.emit(w.x,P.y+.4,w.z,{color:'#d9cbb0',sp:.8,up:.5,life:.6,size:.25,grow:1.6,a:.4})}}}}return}
    if(P.act==='air')P.act=null;if(air>.16){const v=vmax,go=P.v>2.6,h=landing(v,go);if(v>6.4){for(let i=0;i<10;i++)fx.emit(P.x,.15+gy,P.z,{color:'#d2bd95',sp:1.7,up:.5,life:.8,size:.4,grow:2,a:.4});if(h)hurtBody(h);if(v>14.5){P.down=2.4;P.kx=P.vx*.3;P.kz=P.vz*.3}else if(go&&v>7.4)begin('roll',.72);else begin('land',v>9?.62:.34)}audio.step();P.dip=clamp(v/8.5,.22,1)}air=0;vmax=0;kicks=0}
  return Object.assign(st,{tryUp,run,fly,roof,probe,clear(){A=null;P.mv3=null;st.perch=null;P.act=null;air=vmax=kicks=0},get air(){return air}})}
