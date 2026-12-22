// Traffic, pedestrians and police. Cars follow lane routes built from the road graph.
import {clamp,damp,hyp,angDiff,lerp,thrown} from './util.js';
import {signalState,roadPath,nearestRoad,edgeDir,heightOn} from './map.js';
import {newCar,stepCar} from './physics.js';
import {TYPES,PAINT} from './vehicles.js';
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export function edgeAt(e,s,off){s=clamp(s,0,e.len);let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]}
const LANES={highway:[-2.3,2.3],round:[.8],street:[1.75],service:[1.2],link:[0]},SPEED={highway:22,arterial:14,street:8.5,round:8,service:5,link:12};
const lanes=e=>e.kind==='highway'&&e.w>11?[-4,0,4]:LANES[e.kind]?(e.oneway&&e.kind!=='highway'&&e.kind!=='round'?[0]:LANES[e.kind]):e.oneway?[0]:[2.55];
// sampled lane of edge e leaving node n
export function lane(e,n,k=0){const L=lanes(e),off=L[k%L.length],rev=e.a!==n,a=n.r,b=(rev?e.a:e.b).r,o=[],len=Math.max(e.len-a-b,2),N=Math.max(1,Math.ceil(len/7));for(let i=0;i<=N;i++){const d=Math.min(a,e.len*.4)+len*i/N,p=edgeAt(e,rev?e.len-d:d,rev?-off:off);o.push([p[0],p[1],SPEED[e.kind]])}return o}
export function nextEdge(n,e){const ok=n.edges.filter(x=>x!==e&&!(x.oneway&&x.a!==n));if(!ok.length)return e.oneway?null:e;const d=edgeDir(e,n),w=ok.map(x=>{const q=edgeDir(x,n),c=-(d[0]*q[0]+d[1]*q[1]);return(c>.7?2.2:c<-.6?.05:1)*(x.kind==='service'?.04:1)*(x.kind==='highway'?1.6:1)*((x.a===n?x.b:x.a).edges.length<2?.05:1)});let t=rnd(w.reduce((a,b)=>a+b));for(let i=0;i<ok.length;i++){t-=w[i];if(t<=0)return ok[i]}return ok[0]}
class Route{
  constructor(e,n,s=0){this.k=rnd(3)|0;this.p=[];this.c=[];this.stops=[];this.s=0;this.e=e;this.push(lane(e,n,this.k));this.n=e.a===n?e.b:e.a;this.mark();this.s=clamp(s,0,this.len-1)}
  get len(){return this.c[this.c.length-1]}
  push(P){for(const q of P){const m=this.p[this.p.length-1];if(m){const d=hyp(q[0]-m[0],q[1]-m[1]);if(d<.05)continue;this.c.push(this.len+d)}else this.c.push(0);this.p.push(q)}}
  mark(){if(this.n.signal)this.stops.push({s:this.len,n:this.n,e:this.e})}
  extend(){const e=nextEdge(this.n,this.e);if(!e){this.end=true;return}const L=lane(e,this.n,this.k),m=this.p.length,a=this.p[m-1],a0=this.p[m-2],b=L[0],b1=L[1]||L[0],d=hyp(b[0]-a[0],b[1]-a[1]),u=hyp(a[0]-a0[0],a[1]-a0[1])||1,v=hyp(b1[0]-b[0],b1[1]-b[1])||1,ux=(a[0]-a0[0])/u,uz=(a[1]-a0[1])/u,vx=(b1[0]-b[0])/v,vz=(b1[1]-b[1])/v,k=d*.42,turn=ux*vx+uz*vz,sp=turn>.9?Math.min(a[2],b[2]):turn>.4?8:5.5,B=[];
    for(let i=1;i<8;i++){const t=i/8,q=1-t,w=[q*q*q,3*q*q*t,3*q*t*t,t*t*t],P=[a,[a[0]+ux*k,a[1]+uz*k],[b[0]-vx*k,b[1]-vz*k],b];B.push([0,1].map(j=>w.reduce((s,c,h)=>s+c*P[h][j],0)).concat(sp))}
    this.push(B);this.push(L);this.n=e.a===this.n?e.b:e.a;this.e=e;this.mark();
    while(this.p.length>80&&this.c[20]<this.s-20){this.p.splice(0,12);const o=this.c[12];this.c.splice(0,12);this.c=this.c.map(x=>x-o);this.s-=o;for(const t of this.stops)t.s-=o}this.stops=this.stops.filter(t=>t.s>this.s-3)}
  at(s){while(!this.end&&s>this.len-1&&this.p.length<400)this.extend();s=clamp(s,0,this.len);let i=0,j=this.c.length-1;while(j-i>1){const m=i+j>>1;this.c[m]<=s?i=m:j=m}const a=this.p[i],b=this.p[i+1]||a,t=(s-this.c[i])/((this.c[i+1]??s+1)-this.c[i]);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),b[2]]}
}
export function makeCar(type,x,z,h,color){const t=TYPES[type];return{t,s:newCar(x,z,h),color:color||(t.taxi||t.police||t.truck?'#f4f3ef':pick(PAINT)),hp:100,mode:'parked',parked:true,braking:false,siren:false,v:0,stuck:0,loose:0,ghost:0}}

export function createAI(G){
  const{map:M,col,surf}=G.world,cars=G.cars;
  const roads=M.edges.filter(e=>e.len>30&&e.kind!=='round'&&e.kind!=='service'&&e.a.core&&e.b.core);let pool=[],poolT=-9,px=0,pz=0;const around=n=>{if(G.time-poolT>1||hyp(px-n.x,pz-n.z)>40){poolT=G.time;px=n.x;pz=n.z;pool=roads.filter(e=>{const p=e.pts[e.pts.length>>1];return Math.abs(p[0]-n.x)<330&&Math.abs(p[1]-n.z)<330})}return pool.length?pool:roads};
  function spawnTraffic(near,min,max,type,view){for(let i=0;i<24;i++){const e=pick(around(near)),n=e.oneway||Math.random()<.5?e.a:e.b,r=new Route(e,n,rnd(e.len*.8)),p=r.at(r.s),d=hyp(p[0]-near.x,p[1]-near.z);if(d<min||d>max)continue;if(view&&d<170){const a=Math.atan2(p[0]-near.x,p[1]-near.z);if(Math.abs(angDiff(a,view))<1)continue}if(cars.some(c=>hyp(c.s.x-p[0],c.s.z-p[1])<13))continue;
      const q=r.at(r.s+1.5),c=makeCar(type||pick(['saif','saif','saif','najma','najma','wadi','wadi','jabal','jabal','hisn','hisn','rimal','rimal4','sahra','sahra','taxi','hafila','sadaf','asifa','barq',pick(['saif_m','najma_m','sahra_m','rimal_m']),pick(['sultana','sarookh','saif_m','rimal_m'])]),p[0],p[1],Math.atan2(q[0]-p[0],q[1]-p[1]));c.mode='route';c.parked=false;c.route=r;c.v=p[2]*.7;c.eager=rnd(.85,1.12);c.auto=true;c.y=heightOn(e,e.a===n?r.s+n.r:e.len-r.s-n.r);cars.push(c);return c}return null}
  function follow(c,dt){
    const r=c.route,s=c.s,sn=Math.sin(s.h),cs=Math.cos(s.h);let a=r.at(r.s+2),lim=Math.min(a[2],r.at(r.s+4+c.v*1.1)[2]+1.5)*c.eager*(c.flee||1),near=99;if(c.pull>0)lim=Math.min(lim,3);
    if(!c.flee)for(const t of r.stops){const d=t.s-r.s-c.t.L/2;if(d<-1||d>c.v*c.v/9+7)continue;const g=signalState(t.n,t.e,G.time);if(g==='r'||g==='y'&&d>c.v*.9)lim=Math.min(lim,Math.sqrt(Math.max(0,d-.6)*8))}
    const scan=(x,z,R,car,y=0)=>{const dx=x-s.x,dz=z-s.z;if(dx*dx+dz*dz>1600||Math.abs(y-(c.y||0))>3)return;const f=dx*sn+dz*cs,l=Math.abs(-dx*cs+dz*sn);if(f>0&&l<1.15+R&&f<7+c.v*1.5){const gap=f-c.t.L/2-(car?2.6:.8)-1.4;if(car&&c.ghost>0&&car!==G.player.car)return;near=Math.min(near,gap);lim=Math.min(lim,Math.max(0,gap*(c.flee?2.2:.95)))}};
    for(const o of cars)if(o!==c)scan(o.s.x,o.s.z,.95,o,o.y||0);if(!G.player.car)scan(G.player.x,G.player.z,.5,null,G.player.y);if(!c.flee)for(const p of G.peds)if(p.pose!=='fall')scan(p.x,p.z,.4);
    if(r.end&&r.s>r.len-6){c.gone=true;c.auto=true;c.v=0;return}
    const was=c.v;c.v=c.v<lim?Math.min(lim,c.v+dt*(c.flee?7:3.4)):Math.max(lim,c.v-dt*(near<4?16:8));if(c.v<.15&&lim<.2)c.v=0;c.braking=lim<was-.4||c.v<.1;
    if(c.v<.4&&near<4){c.stuck+=dt;if(c.stuck>5){c.ghost=3;c.stuck=0;if(G.player.car&&hyp(G.player.x-s.x,G.player.z-s.z)<14)G.audio?.horn(.25,s)}}else c.stuck=Math.max(0,c.stuck-dt);c.ghost=Math.max(0,c.ghost-dt);
    r.s+=c.v*dt;const wb=c.t.wb/2,F=r.at(r.s+wb),B=r.at(Math.max(0,r.s-wb)),h=Math.atan2(F[0]-B[0],F[1]-B[1]),ox=s.x,oz=s.z,old=s.h,k=1-Math.exp(-9*dt);c.pull=Math.max(0,(c.pull||0)-dt);c.po=damp(c.po||0,c.pull>0?1.7:0,2.2,dt);const ox2=-Math.cos(h)*c.po,oz2=Math.sin(h)*c.po;s.x=lerp(s.x,(F[0]+B[0])/2+ox2,c.rejoin>0?k*.35:Math.max(k,.5));s.z=lerp(s.z,(F[1]+B[1])/2+oz2,c.rejoin>0?k*.35:Math.max(k,.5));c.rejoin=Math.max(0,(c.rejoin||0)-dt);s.h+=angDiff(h,s.h)*Math.min(1,k*1.6);
    s.vx=(s.x-ox)/dt;s.vz=(s.z-oz)/dt;s.fwd=c.v;s.lat=0;s.spin+=c.v*dt;const yr=angDiff(s.h,old)/dt;s.steer=damp(s.steer,clamp(-yr*c.t.wb/Math.max(c.v,2),-.6,.6),8,dt);s.pitch=damp(s.pitch,clamp(-(c.v-was)/dt*.0045,-.03,.04),6,dt);s.roll=damp(s.roll,clamp(-yr*c.v*.005,-.05,.05),6,dt)}
  function rejoin(c){const q=nearestRoad(M,c.s.x,c.s.z);if(!q)return;const e=q.e,f=Math.sin(c.s.h)*q.dx+Math.cos(c.s.h)*q.dz,n=e.oneway||f>=0?e.a:e.b,r=new Route(e,n);let b=0,bd=1e9;for(let s=0;s<r.len;s+=2){const p=r.at(s),d=hyp(p[0]-c.s.x,p[1]-c.s.z);if(d<bd){bd=d;b=s}}r.s=Math.min(b+3,r.len);c.route=r;c.mode='route';c.eager??=1;c.v=Math.max(0,Math.min(5,c.s.fwd||0));c.rejoin=2.5}
  /* police driving: route to the suspect, then steer directly */
  function chase(c,dt){const s=c.s,T=G.player.car?G.player.car.s:G.player,d=hyp(T.x-s.x,T.z-s.z);c.think=(c.think||0)-dt;const see=d<60&&col.clear(s,T);c.see=see;
    let tx=T.x+(T.vx||0)*.35,tz=T.z+(T.vz||0)*.35;if(!see){if(c.think<=0||!c.path?.length){c.think=1.8;c.path=roadPath(M,s,T,false,G.nav);while(c.path.length>1&&(hyp(c.path[0][0]-s.x,c.path[0][1]-s.z)<14||Math.abs(angDiff(Math.atan2(c.path[0][0]-s.x,c.path[0][1]-s.z),s.h))>1.9&&hyp(c.path[1][0]-s.x,c.path[1][1]-s.z)<40))c.path.shift()}
      while(c.path.length>1&&hyp(c.path[0][0]-s.x,c.path[0][1]-s.z)<11)c.path.shift();const j=Math.min(c.path.length-1,1);[tx,tz]=c.path[j];const k2=c.path[Math.min(c.path.length-1,3)];c.bend=Math.abs(angDiff(Math.atan2(k2[0]-tx,k2[1]-tz),Math.atan2(tx-s.x,tz-s.z)))}else c.bend=0;
    const e=angDiff(Math.atan2(tx-s.x,tz-s.z),s.h),v=s.fwd,want=see&&d<9&&Math.abs(T.fwd||0)<3?0:Math.max(6,(see?Math.min(34,d<30?Math.max(5,hyp(T.vx||0,T.vz||0)+3+d*.25):34):27)*(1-Math.min(.8,Math.max(Math.abs(e)*1.05,Math.min(1.3,c.bend)*.55))));let inp={steer:clamp(-e*2.1,-1,1),gas:v<want?1:0,brake:v>want+3?1:0,hand:Math.abs(e)>1.1&&v>9};
    if(c.back>0){c.back-=dt;inp={steer:clamp(e*2,-1,1),gas:0,brake:1}}else if(Math.abs(v)<1&&want>2){c.stuck+=dt;if(c.stuck>1.4){c.back=1.3;c.stuck=0;c.fails=(c.fails||0)+1}}else c.stuck=0;
    c.braking=!!inp.brake;stepCar(s,c.t,inp,dt,surf.at(s.x,s.z));if(c.fails>4&&d>45){c.gone=true}}
  let tT=0,pT=0;
  const police=()=>cars.filter(c=>c.mode==='chase');
  return{spawnTraffic,rejoin,Route,police,
    update(dt){const P=G.player,near=P.car?P.car.s:P,cap=G.q.traffic;
      for(const c of cars){if(c===P.car||c.mode==='parked')continue;if(c.mode==='route')follow(c,dt);else if(c.mode==='loose'){stepCar(c.s,c.t,{brake:c.s.fwd>1?.5:0,hand:true},dt,surf.at(c.s.x,c.s.z));c.braking=true;c.loose-=dt;if(c.loose<=0&&hyp(c.s.vx,c.s.vz)<1.5){if(c.driver===false)c.mode='parked';else if(c.t.police&&G.wanted>=1)c.mode='chase';else rejoin(c)}}else if(c.mode==='chase')chase(c,dt)}
      if((tT-=dt)<0){tT=.35;for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c===P.car||c.keep)continue;const d=hyp(c.s.x-near.x,c.s.z-near.z);if(c.auto&&(d>330||c.gone&&(d>60||c.route?.end))||c.left&&d>250)cars.splice(i,1)}
        const n=cars.filter(c=>c.mode==='route'&&c.auto).length;if(n<cap){const cop=G.wanted<1&&!cars.some(c=>c.t.police)&&Math.random()<.3;spawnTraffic(near,75,250,cop?'police':null,G.cam.yaw)}
        // neighbours' cars outside their houses
        if(cars.filter(c=>c.curb).length<cap*.8)for(let i=0;i<5;i++){const L=pool.filter(e=>e.kind==='street'&&!e.h);if(!L.length)break;const e=pick(L),s=rnd(e.a.r+6,Math.max(e.a.r+7,e.len-e.b.r-6)),sd=Math.random()<.5?1:-1,q=edgeAt(e,s,sd*(e.w/2+2.9)),d=hyp(q[0]-near.x,q[1]-near.z);if(d<70||d>230||surf.at(q[0],q[1])===1||cars.some(c=>hyp(c.s.x-q[0],c.s.z-q[1])<7)||[-1.8,0,1.8].some(k=>col.resolve({x:q[0]+q[2]*k,z:q[1]+q[3]*k},1.05)))continue;const c=makeCar(pick(['saif','wadi','najma','jabal','sahra','hafila','sadaf','hisn','rimal','rimal4']),q[0],q[1],Math.atan2(q[2],q[3])+(sd>0?0:Math.PI));c.curb=true;c.left=true;cars.push(c)}
        const w=Math.floor(G.wanted),ps=police();if(w>0){for(const c of cars)if(c.t.police&&c.mode==='route'){c.mode='chase';c.siren=true;c.auto=true;c.path=null}if(ps.length<Math.min(5,w+(w>2?1:0))&&(pT-=.35)<0){pT=2.6;const c=spawnTraffic(near,85,190,'police',G.cam.yaw);if(c){c.mode='chase';c.siren=true;c.s.vx=Math.sin(c.s.h)*12;c.s.vz=Math.cos(c.s.h)*12}}}else for(const c of ps){c.siren=false;rejoin(c)}}
    }};
}

/* ---------- pedestrians ---------- */
const LINES=['حياك الله، نوّرت الموالح.','السلام عليكم! موه علومك؟','الجو اليوم زين، صح؟','كرك الوادي أحسن كرك في مسقط.','حاسب الرادار في شارع مزون.','سمعت أبو ناصر يدوّر دريول.','الحصن وقت المغرب منظره غير.','زحمة عند الدوّار اليوم.','لا تنسى تمر على سوق الموالح، التمر طازج.','سوق شوي شوي، الدووس ما ينفعك.','تعرف تدخّل الموتر الرمل؟ جرّب الجبل فور ويل.','يا أخي وين الواحد يحصّل باركن هني!'];
export const NAMES=['سالم','ناصر','حمد','سعيد','خميس','مريم','شيخة','عائشة','كومار','ياسر','سيف','أيمن'];
let pe=[],pt=0,pxx=1e9,pzz=0;function nearEdges(M,n){if(pt--<0||hyp(pxx-n.x,pzz-n.z)>45){pt=90;pxx=n.x;pzz=n.z;pe=M.edges.filter(e=>(e.kind==='arterial'||e.kind==='street')&&e.len>36&&!e.h&&hyp(e.pts[e.pts.length>>1][0]-n.x,e.pts[e.pts.length>>1][1]-n.z)<210)}return pe}
export function updatePeds(G,dt){
  const{map:M,col}=G.world,P=G.player,near=P.car?P.car.s:P,E=nearEdges(M,near);
  const place=p=>{for(let i=0;i<14&&E.length;i++){const e=pick(E),sd=Math.random()<.5?1:-1,s=rnd(e.a.r+4,e.len-e.b.r-4),q=edgeAt(e,s,sd*(e.w/2+.95)),d=hyp(q[0]-near.x,q[1]-near.z);if(d<(p.fresh?12:38)||d>125)continue;Object.assign(p,{x:q[0],z:q[1],e,sd,s,dir:Math.random()<.5?1:-1,to:null,pose:'idle',v:0,down:0,fresh:0,wait:0,walk:rnd(1.05,1.6),y:0});p.h=Math.atan2(q[2]*p.dir,q[3]*p.dir);return true}return false};
  for(const p of G.peds){
    if(p.fixed){p.v=0}
    else{const d=hyp(p.x-near.x,p.z-near.z);if(!p.e||d>140){if(!place(p)){p.root.visible=false;continue}p.root.visible=true}}
    if(p.down>0){thrown(p,dt);p.down-=dt;p.kx*=Math.exp(-3*dt);p.kz*=Math.exp(-3*dt);p.x+=p.kx*dt;p.z+=p.kz*dt;col.resolve(p,.35);p.pose=p.down>.4?'fall':'idle';p.animate(dt,0,G.time);p.sync();continue}
    // danger check
    let dodge=null;for(const c of G.cars){const v=hyp(c.s.vx,c.s.vz);if(v<3)continue;const dx=p.x-c.s.x,dz=p.z-c.s.z,d=hyp(dx,dz);if(d>13)continue;const f=(dx*c.s.vx+dz*c.s.vz)/v,l=(-dx*c.s.vz+dz*c.s.vx)/v;if(f>-1&&f<v*1.1+3&&Math.abs(l)<2.4)dodge=[(l>0?-1:1)*c.s.vz/v,(l>0?1:-1)*c.s.vx/v]}
    if(dodge&&!p.fixed){p.v=damp(p.v,5,8,dt);p.x+=dodge[0]*p.v*dt;p.z+=dodge[1]*p.v*dt;p.h+=angDiff(Math.atan2(dodge[0],dodge[1]),p.h)*Math.min(1,dt*10);col.resolve(p,.35);p.scare=1.5;p.pose='idle';p.animate(dt,p.v,G.time);p.sync();continue}
    if(p.talk>0){p.talk-=dt;p.v=0;p.h+=angDiff(Math.atan2(P.x-p.x,P.z-p.z),p.h)*Math.min(1,dt*6);p.pose='talk';if(p.talk<=0)p.pose=p.base||'idle';p.animate(dt,0,G.time);p.sync();continue}
    if(p.fixed){p.animate(dt,0,G.time);p.sync();continue}
    if(p.wait>0){p.wait-=dt;p.v=damp(p.v,0,6,dt)}
    else{let t=p.to;if(!t){p.s+=p.dir*p.walk*dt;const lo=Math.min(p.e.a.r+2,p.e.len*.45),hi=p.e.len-Math.min(p.e.b.r+2,p.e.len*.45);if(p.s<lo||p.s>hi){const n=p.s<lo?p.e.a:p.e.b,o=n.edges.filter(e=>E.includes(e)),e=o.length?pick(o):p.e;p.dir=e.a===n?1:-1;p.e=e;p.sd=Math.random()<.5?1:-1;p.s=p.dir>0?Math.min(e.a.r+2,e.len*.45):e.len-Math.min(e.b.r+2,e.len*.45);if(Math.random()<.3)p.wait=rnd(1,4);const q=edgeAt(e,p.s,p.sd*(e.w/2+.95));if(hyp(q[0]-p.x,q[1]-p.z)>2)p.to=q}t=p.to||edgeAt(p.e,p.s+p.dir*1.2,p.sd*(p.e.w/2+.95))}
      const dx=t[0]-p.x,dz=t[1]-p.z,d=hyp(dx,dz);if(p.to&&d<1)p.to=null;p.v=damp(p.v,p.walk,5,dt);if(d>.05){const k=Math.min(p.v*dt,d)/d;p.x+=dx*k;p.z+=dz*k;p.h+=angDiff(Math.atan2(dx,dz),p.h)*Math.min(1,dt*6)}col.resolve(p,.3);if(Math.random()<dt*.02)p.wait=rnd(2,5)}
    p.y=G.world.surf.at(p.x,p.z)===2?.17:.04;p.pose='idle';p.animate(dt,p.v,G.time);p.sync();
  }
}
export const chat=p=>p.line||pick(LINES);
