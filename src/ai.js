// Traffic, pedestrians and police. Cars follow lane routes built from the road graph.
import {clamp,damp,hyp,angDiff,lerp,thrown} from './util.js';
import {aside,pass,within} from './aside.js';
import {signalState,roadPath,roadWay,nearestRoad,edgeDir,heightOn,local,CELL} from './map.js';import {slot,start as startYard,run as runYard,free as yardFree,touches} from './yards.js';
import {crossings,walkable,corner,start,lane as quiet,clear,pave,OFF} from './crossings.js';
import {newCar,idm,stepCar} from './physics.js';
import {TYPES} from './vehicles.js';import {PAINTS} from './cars.js';
import {realPick,turnStreet,READY,ASK} from './realcars.js';
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export function edgeAt(e,s,off){s=clamp(s,0,e.len);let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]}
const LANES={highway:[-2.3,2.3],round:[.8],street:[1.75],service:[1.2],link:[0]},SPEED={highway:22,arterial:14,street:8.5,round:8,service:5,link:12};
const lanes=e=>e.kind==='highway'&&e.w>11?[-4,0,4]:LANES[e.kind]?(e.oneway&&e.kind!=='highway'&&e.kind!=='round'?[0]:LANES[e.kind]):e.oneway?[0]:[2.55];
// sampled lane of edge e leaving node n
// (k2: the lane it must be in at the far end; the change is one long swing in the middle of the road)
export function lane(e,n,k=0,k2=k){const L=lanes(e),o1=L[k%L.length],o2=L[k2%L.length],rev=e.a!==n,a=n.r,b=(rev?e.a:e.b).r,o=[],len=Math.max(e.len-a-b,2),N=Math.max(1,Math.ceil(len/7));for(let i=0;i<=N;i++){const d=Math.min(a,e.len*.4)+len*i/N,u=o1===o2?0:clamp((len*i/N-len*.5)/Math.min(70,len*.8)+.5,0,1),off=lerp(o1,o2,u*u*(3-2*u)),p=edgeAt(e,rev?e.len-d:d,rev?-off:off),q=[p[0],p[1],SPEED[e.kind]];if(u>0&&u<1)q[6]=Math.sign(o2-o1);o.push(q)}return o}
// which way the road x goes off from e at node n: 1 right, -1 left, 0 straight on
export function side(e,x,n){const a=edgeDir(e,n),v=edgeDir(x,n),c=-a[0]*v[1]+a[1]*v[0],f=-(a[0]*v[0]+a[1]*v[1]);return f>.985&&x.kind!=='link'||Math.abs(c)<.03?0:Math.sign(c)}
export function nextEdge(n,e,big){const ok=n.edges.filter(x=>x!==e&&!(x.oneway&&x.a!==n));if(!ok.length)return e.oneway?null:e;const d=edgeDir(e,n),w=ok.map(x=>{const q=edgeDir(x,n),c=-(d[0]*q[0]+d[1]*q[1]);return(c>.7?2.2:c<-.6?.05:1)*(x.kind==='service'?.04:1)*(big&&(x.w<8||c<.3&&x.w<10)?.06:1)*(x.kind==='highway'?1.6:1)*((x.a===n?x.b:x.a).edges.length<2?.05:1)});let t=rnd(w.reduce((a,b)=>a+b));for(let i=0;i<ok.length;i++){t-=w[i];if(t<=0)return ok[i]}return ok[0]}
// who goes first where paths cross: whoever is on the roundabout, then the wider road, then whoever arrives first
const rank=e=>e.kind==='round'?99:e.w||6;
class Route{
  constructor(e,n,s=0,way=null){this.way=way&&[...way];this.jn=[];this.k=rnd(3)|0;this.p=[];this.c=[];this.stops=[];this.s=0;this.e=e;this.n=e.a===n?e.b:e.a;this.plan(e);this.push(lane(e,n,this.k),rank(e));this.mark();this.s=clamp(s,0,this.len-1)}
  get len(){return this.c[this.c.length-1]}
  push(P,rk=0){for(const q of P){q[3]=rk;const m=this.p[this.p.length-1];if(m){const d=hyp(q[0]-m[0],q[1]-m[1]);if(d<.05)continue;this.c.push(this.len+d)}else this.c.push(0);this.p.push(q);this.bend()}}
  // the point before last now has both neighbours: its direction, and the speed at which its bend is comfortable
  bend(){const p=this.p,n=p.length-1,b=p[n];if(n<1)return;const a=p[n-1],l=this.c[n]-this.c[n-1],x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;b[4]=x;b[5]=z;if(n<2){a[4]=x;a[5]=z;return}const o=p[n-2],k=this.c[n-1]-this.c[n-2],u=(a[0]-o[0])/k,v=(a[1]-o[1])/k;let X=u*l+x*k,Z=v*l+z*k,q=hyp(X,Z);if(q<1e-6){X=x;Z=z;q=1}a[4]=X/q;a[5]=Z/q;const w=Math.abs(Math.atan2(u*z-v*x,u*x+v*z))/Math.max(1.6,(l+k)/2);if(w>.004){a[7]=Math.min(a[7]??99,Math.max(2.6,Math.sqrt(2.05/w)));a[2]=Math.min(a[2],a[7])}}
  // the road after this one is chosen on entering it, so that there is time to get into the right lane
  plan(e){this.nx=this.way?this.way.shift()||null:nextEdge(this.n,e,this.big);const L=lanes(e);if(L.length<2||!this.nx||e.len<60)return this.k;const w=side(e,this.nx,this.n);return this.k2=w>0?L.length-1:w<0?0:this.k}
  idx(s){let i=0,j=this.c.length-1;while(j-i>1){const m=i+j>>1;this.c[m]<=s?i=m:j=m}return i}
  mark(){if(this.n.signal){const x=this.e.xs?.find(q=>q.X.n===this.n&&q.X.kind==='signal'),d=x?Math.abs((this.e.b===this.n?this.e.len:0)-x.s)-this.n.r+2.6:2.4;this.stops.push({s:this.len-Math.max(0,d),n:this.n,e:this.e})}}
  extend(){const e=this.nx;if(!e||e===this.e){this.end=true;this.home=e===this.e;return}const n0=this.n,k0=this.k;this.n=e.a===n0?e.b:e.a;const k2=this.plan(e);const L=lane(e,n0,k0,k2),m=this.p.length,a=this.p[m-1],a0=this.p[m-2],b=L[0],b1=L[1]||L[0],d=hyp(b[0]-a[0],b[1]-a[1]),u=hyp(a[0]-a0[0],a[1]-a0[1])||1,v=hyp(b1[0]-b[0],b1[1]-b[1])||1,ux=(a[0]-a0[0])/u,uz=(a[1]-a0[1])/u,vx=(b1[0]-b[0])/v,vz=(b1[1]-b[1])/v,k=d*.42,turn=ux*vx+uz*vz,sp=turn>.9?Math.min(SPEED[this.e.kind],b[2]):turn>.4?10:8,B=[],way=turn<.8&&e.kind!=='round'?Math.sign(ux*vz-uz*vx):0;
    // coming out onto a bigger road or a roundabout: slow enough to look
    if(!n0.signal&&rank(e)>rank(this.e)+1.5&&this.e.kind!=='link'&&this.e.kind!=='round')a[7]=Math.min(a[7]??99,e.kind==='round'?4.6:3.4);
    for(let i=1;i<8;i++){const t=i/8,q=1-t,w=[q*q*q,3*q*q*t,3*q*t*t,t*t*t],P=[a,[a[0]+ux*k,a[1]+uz*k],[b[0]-vx*k,b[1]-vz*k],b];B.push([0,1].map(j=>w.reduce((s,c,h)=>s+c*P[h][j],0)).concat(sp));if(way)B[B.length-1][6]=way}
    {const s0=this.len;this.push(B,turn>.9?Math.min(rank(this.e),rank(e)):0);if(n0.edges.length>2&&!(this.e.kind==='round'&&e.kind==='round'))this.jn.push({s:s0,t:this.len})}this.push(L,rank(e));this.e=e;this.k=k2;this.mark();
    while(this.p.length>80&&this.c[20]<this.s-20){this.p.splice(0,12);const o=this.c[12];this.c.splice(0,12);this.c=this.c.map(x=>x-o);this.s-=o;for(const t of this.stops)t.s-=o;for(const t of this.jn){t.s-=o;t.t-=o}}this.jn=this.jn.filter(t=>t.t>this.s-3);this.stops=this.stops.filter(t=>t.s>this.s-3)}
  // begins where the car stands: its own few metres to the lane, and then the lane
  join(P,dst,ok){const o=this,K=P[P.length-1],s0=(()=>{let b=0,d0=1e9;for(let s=0;s<=Math.min(o.len,1e4);s+=2){const p=o.at(s),d=hyp(p[0]-K.x,p[1]-K.z);if(d<d0-.01){d0=d;b=s}else if(s>b+60&&d0<30)break}return{s:b,d:d0}})(),q0=o.at(s0.s+1),q1=o.at(s0.s),f=(q0[0]-q1[0])*Math.sin(K.h)+(q0[1]-q1[1])*Math.cos(K.h),turn=f<-.2,vx=Math.sin(K.h),vz=Math.cos(K.h),head=[...P.slice(0,-1).map(p=>[p.x,p.z,4.5])];let B=null,s1=0;
    // a few ways into the lane, short and long: the first that meets no wall, tree or post
    for(const add of turn?[1,5,10,-4]:[0,6,13,-3,22]){s1=Math.max(0,s0.s+add+(turn?0:Math.max(9,s0.d*1.5)));const e=o.at(s1),e2=o.at(s1+1),l=hyp(e2[0]-e[0],e2[1]-e[1])||1,ux=(e2[0]-e[0])/l,uz=(e2[1]-e[1])/l,D=hyp(e[0]-K.x,e[1]-K.z),k=turn?Math.max(8.5,D*.6):D*.42,n=Math.max(6,Math.ceil(D*(turn?1.4:1)/1.6)),Q=[];
      for(let i=0;i<n;i++){const t=i/n,u=1-t,w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];Q.push([w[0]*K.x+w[1]*(K.x+vx*k)+w[2]*(e[0]-ux*k)+w[3]*e[0],w[0]*K.z+w[1]*(K.z+vz*k)+w[2]*(e[1]-uz*k)+w[3]*e[1],turn?4:6.5])}if(!B)B=Q;if(!ok||Q.every((q,i)=>i<2||ok(q[0],q[1]))){B=Q;break}B.s1??=s1}
    if(B.s1!==undefined)s1=B.s1;B=[...head,...B];
    const old=o.p,oc=o.c,stops=o.stops;o.p=[];o.c=[];o.push(B);let shift=null;old.forEach((q,i)=>{if(oc[i]>s1+.4){o.push([q],q[3]);shift??=o.len-oc[i]}});shift??=0;o.stops=stops.map(q=>({...q,s:q.s+shift})).filter(q=>q.s>0);o.jn=o.jn.map(q=>({s:q.s+shift,t:q.t+shift})).filter(q=>q.s>0);o.s=0;o.dst=dst;return o}
  // where on the last road the ride ends (null until that road is reached)
  goal(){if(this.stop!==undefined)return this.stop;if(this.e!==this.dst.e||this.nx||this.way?.length)return null;let b=this.len,d0=1e9;for(let s=Math.max(0,this.len-this.e.len-12);s<this.len;s+=1){const p=this.p[this.idx(s)],i=this.idx(s),q=this.p[i+1]||p,t=(s-this.c[i])/((this.c[i+1]??this.c[i]+1)-this.c[i]),d=hyp(lerp(p[0],q[0],t)-this.dst.x,lerp(p[1],q[1],t)-this.dst.z);if(d<d0){d0=d;b=s}}return this.stop=Math.max(Math.min(b-(this.dst.gap||0),this.len-1.5),this.s+2)}
  at(s){while(!this.end&&s>this.len-1&&this.p.length<400)this.extend();s=clamp(s,0,this.len);const i=this.idx(s),a=this.p[i],b=this.p[i+1];if(!b)return[a[0],a[1],a[2],a[3]];const L=this.c[i+1]-this.c[i],t=(s-this.c[i])/L,u=t*t*(3-2*t),m=t*(1-t)*(1-t)*L,n=-t*t*(1-t)*L;return[lerp(a[0],b[0],u)+m*a[4]+n*b[4],lerp(a[1],b[1],u)+m*a[5]+n*b[5],b[2],b[3]]}
}
// how each driver drives: pull away, brake, distance in seconds and metres, how quickly he reacts and changes lane
export function nature(c){const t=c.t,q=Math.random,k=t.truck?[1.15,1.7]:t.big||t.L>6?[1.1,1.7]:t.moto?[2.8,3]:c.rush?[3.4,3.1]:[rnd(1.8,2.7),rnd(1.9,2.6)];return c.na={A:k[0],B:k[1],T:t.truck||t.L>6?rnd(1.5,2):c.rush?rnd(.8,1.1):rnd(1.15,1.8),s0:rnd(1.7,2.7),re:rnd(.25,.95),w:c.rush?2:t.L>6?1.05:1.4,ph:rnd(9)}}
export function makeCar(type,x,z,h,color){const t=TYPES[type];return{t,s:newCar(x,z,h),color:color||(t.wear||t.id==='tanker'?'#f4f3ef':t.id==='itfa'?'#b5161c':t.truck?pick(['#f4f3ef','#1f5a8a','#c8202f','#2f7a4a','#e0862a','#5a5f63','#f2c233']):pick(t.own||PAINTS[t.cls]||PAINTS.f)),hp:100,mode:'parked',parked:true,braking:false,siren:false,v:0,stuck:0,loose:0,ghost:0}}

export function createAI(G){
  const{map:M,col,surf}=G.world,cars=G.cars;
  const roads=M.edges.filter(e=>e.len>30&&e.kind!=='round'&&e.kind!=='service'&&e.a.core&&e.b.core);let pool=[],poolT=-9,px=0,pz=0;const around=n=>{if(G.time-poolT>1||hyp(px-n.x,pz-n.z)>40){poolT=G.time;px=n.x;pz=n.z;pool=roads.filter(e=>{const p=e.pts[e.pts.length>>1];return Math.abs(p[0]-n.x)<330&&Math.abs(p[1]-n.z)<330})}return pool.length?pool:roads};
  const few=(L,n)=>G.light?[...L].sort(()=>Math.random()-.5).slice(0,n):L,BIKE0=['panigale','fatboy','cb750','hd72','pcx','pcx','cb500','zx6','crf','jawa','cb500x','bros','vespa','vario','vario','fz16','fz16','naked','gsxr750','iron883','cruiser','fatboy90','dt125','knuckle','smoto','yz450','motocompo','sx125','nightrod'],bike=()=>{const k=pick(BIKES);if(READY.has(k))return k;ASK.now(k);return null};
  const LORRY0=['shahina','qallab','qallab','tanker','fh750','nadhafa','dina','dina','citybus','ecolin','townbus','etalon','towflat','garb2','indbus'],lorry=()=>{const k=pick(LORRY);if(!TYPES[k].real||READY.has(k))return k;ASK.now(k);return'shahina'};
  let BIKES=few(BIKE0,3),LORRY=few(LORRY0,3),turnT=60,turnN=0;
  const turn=()=>{turnT=60;if(navigator.connection?.saveData)return;turnStreet();if(++turnN%2===0&&G.light){BIKES=[...BIKES.slice(1),pick(BIKE0.filter(k=>!BIKES.includes(k)))];LORRY=[...LORRY.slice(1),pick(LORRY0.filter(k=>!LORRY.includes(k)))]}};
  function spawnTraffic(near,min,max,type,view){for(let i=0;i<24;i++){const e=pick(around(near)),n=e.oneway||Math.random()<.5?e.a:e.b,r=new Route(e,n,rnd(e.len*.8)),p=r.at(r.s),d=hyp(p[0]-near.x,p[1]-near.z);if(d<min||d>max)continue;if(view&&d<170){const a=Math.atan2(p[0]-near.x,p[1]-near.z);if(Math.abs(angDiff(a,view))<1)continue}if(cars.some(c=>hyp(c.s.x-p[0],c.s.z-p[1])<13))continue;
      const q=r.at(r.s+1.5),c=makeCar(type||(Math.random()<.05&&cars.filter(o=>o.t.moto&&o.auto).length<3&&bike())||(Math.random()<.09?lorry():realPick()||'camry'),p[0],p[1],Math.atan2(q[0]-p[0],q[1]-p[1]));c.mode='route';c.parked=false;c.route=r;if(c.t.L>6.3){r.big=1;r.plan(r.e)}c.v=p[2]*.7;c.rush=SPORT.has(c.t.id)?Math.random()<.75:!c.t.truck&&Math.random()<.22;c.eager=c.rush?rnd(1.2,1.5):rnd(.85,1.12);if(SPORT.has(c.t.id)&&!type&&Math.random()<.7)c.color=pick(['#c8202f','#f0a024','#f2d13a','#1f3f8f','#0e1013','#f4f3ef','#1f5a3a','#e2571e','#5b2a7a','#8d949a']);c.auto=true;c.y=heightOn(e,e.a===n?r.s+n.r:e.len-r.s-n.r);cars.push(c);return c}return null}
  const SPORT=new Set(Object.keys(TYPES).filter(k=>TYPES[k].cls==='s')),honk=(c,a=.34)=>{if((c.hk||0)>G.time)return;c.hk=G.time+2.6+Math.random()*2;const P=G.player.car?G.player.car.s:G.player,d=hyp(P.x-c.s.x,P.z-c.s.z);if(d<120)G.audio?.horn(a*2.2,c.t.truck?.62:c.t.moto?1.5:c.t.L>5?.84:SPORT.has(c.t.id)?1.12:1,c.s.x-(G.cam?.x??P.x),c.s.z-(G.cam?.z??P.z))},flash=(c,n=.8)=>{if((c.fl||0)<G.time-1.2)c.fl=G.time+n};
  // is the strip beside the car free, from b metres behind to f metres ahead? T = metres to the right of its lane
  const free=(c,T,b,f,all)=>{const s=c.s,sn=Math.sin(s.h),cs=Math.cos(s.h),off=T-(c.po||0);for(const o of cars){if(o===c||Math.abs((o.y||0)-(c.y||0))>3)continue;const dx=o.s.x-s.x,dz=o.s.z-s.z,u=dx*sn+dz*cs,l=-dx*cs+dz*sn-off;const l2=l-((o.T||0)-(o.po||0));if(Math.abs(l)>2.1&&!(o.mode==='route'&&Math.abs(l2)<2.1))continue;const v=(o.s.vx||0)*sn+(o.s.vz||0)*cs,rel=v-c.v;if(u>-b-Math.max(0,rel)*1.6&&u<f+Math.max(0,-rel)*(all?3.2:1.2))return false}
    const x=s.x-cs*off,z=s.z+sn*off;for(const k of[0,8,16])if(surf.at(x+sn*k,z+cs*k)!==1&&!(c.y>.4))return false;return true};
  // pass a slower car, slip past an obstacle, get out of the way of somebody coming head on
  function manners(c,dt){const s=c.s,r=c.route,sn=Math.sin(s.h),cs=Math.cos(s.h);if((c.mt=(c.mt||Math.random()*.3)-dt)>0)return;c.mt=.22;let L=null,Lu=1e9;const want=Math.min(r.at(r.s+2)[2],r.at(r.s+14)[2]+2)*c.eager,me=G.player.car;
    for(const o of cars){if(o===c||Math.abs((o.y||0)-(c.y||0))>3)continue;const dx=o.s.x-s.x,dz=o.s.z-s.z,u=dx*sn+dz*cs;if(u<2||u>60)continue;const l=-dx*cs+dz*sn,v=(o.s.vx||0)*sn+(o.s.vz||0)*cs;
      if(Math.abs(l)<2.2&&v<-3&&u/(c.v-v)<2.6&&(o===me||o.mode!=='route')){flash(c,1.1);honk(c,.4);c.T=free(c,2.3,3,9)?2.3:l>0?-1.6:1.6;c.hold=1.8;c.scare=1;return}
      if(Math.abs(l)<1.7&&u<Lu&&u<14+c.v*1.7){Lu=u;L=[o,v]}}
    if(c.T&&!(c.y>.4)){const o2=c.T;for(const k of[0,c.v*.7,c.v*1.3])if(surf.at(s.x-cs*(o2-(c.po||0))+sn*k,s.z+sn*(o2-(c.po||0))+cs*k)!==1){c.T=0;c.hold=1;c.pass=null;return}}
    c.scare=0;if(c.hold>0){c.hold-=.22;return}
    if(L&&L[1]<want-1.6){const[o,v]=L;c.wait=(c.wait||0)+.22;const q=nearestRoad(M,s.x,s.z),e=q?.e;if(o===me&&c.wait>1.5&&Lu<26&&me.s.fwd<want*.8){flash(c,.9);if(c.wait>3.2&&c.rush)honk(c,.3)}if(!e||c.wait<(c.rush?.5:1.2)||c.t.truck)return;const Q=lanes(e),near=Math.min(q.s,e.len-q.s);
      if(e.kind==='highway'&&Q.length>1){const off=Q[r.k%Q.length],cur=off+(c.T||0),opt=[...Q].filter(x=>Math.abs(x-cur)>1&&Math.abs(x-cur)<6).sort((a,b)=>a-b);for(const x of opt)if(free(c,x-off,9,26)){c.T=x-off;c.hold=2.2;c.wait=0;c.pass=o;return}}
      else if(!e.oneway&&near>e.a.r+34&&!(o.mode==='route'&&(o.krd||o.yx||o.kbl))&&v<want*.62&&e.w>6){const T=-(2*Math.abs(Q[0])+.1);if(free(c,T,5,74,1)){c.T=T;c.hold=1.1;c.wait=0;c.pass=o;if(o===me&&c.rush)honk(c,.2)}}
      return}
    c.wait=0;if(c.T){const o=c.pass,dx=o?o.s.x-s.x:0,dz=o?o.s.z-s.z:0;if(!o||dx*sn+dz*cs<-7.5||Math.abs(dx)+Math.abs(dz)>60||o.gone)if(free(c,0,7,12)){c.T=0;c.pass=null;c.hold=1.2}}}
  // do two bodies stand in each other? the depth of it, 0 when they are clear
  const into=(a,ax,az,ah,b)=>{const dx=b.s.x-ax,dz=b.s.z-az,ra=(a.t.L+b.t.L)/2+.6;if(dx*dx+dz*dz>ra*ra)return 0;const S=Math.sin(ah),C=Math.cos(ah),T=Math.sin(b.s.h),K=Math.cos(b.s.h),al=a.t.L*.485,aw=a.t.W*.46,bl=b.t.L*.485,bw=b.t.W*.46;let m=9;for(const[u,v]of[[S,C],[C,-S],[T,K],[K,-T]]){const o=al*Math.abs(S*u+C*v)+aw*Math.abs(C*u-S*v)+bl*Math.abs(T*u+K*v)+bw*Math.abs(K*u-T*v)-Math.abs(dx*u+dz*v);if(o<=0)return 0;m=Math.min(m,o)}return m};
  // somebody stands in the lane and will not move: round him, on the side with more room, when nothing comes the other way
  const round1=(c,o)=>{const t=c.t,s=c.s;along(c,o.s.x,o.s.z,AL);const lb=AL[1],q=Math.abs(Math.cos(o.s.h-s.h)),wide=(o.t.W/2)*q+(o.t.L/2)*(1-q*q)**.5,need=wide+t.W/2+.4,f=AL[0]+o.t.L/2+t.L+3;for(const T of[lb-need,lb+need].sort((a,b)=>Math.abs(a)-Math.abs(b))){if(Math.abs(T)>6.2||!free({...c,s,t,po:c.po,v:Math.max(c.v,2)},T,2,f+3,c.stuck<6))continue;const sn=Math.sin(s.h),cs=Math.cos(s.h),off=T-(c.po||0)+Math.sign(T-(c.po||0))*(t.W/2-.15);let ok=true;for(let k=2;k<f;k+=3)if(surf.at(s.x-cs*off+sn*k,s.z+sn*off+cs*k)!==1)ok=false;if(ok){c.T=T;c.pass=o;c.hold=2.4;c.dg=9;return true}}return false};
  const STEP=2.5,ahead=c=>{if((c.at0??-9)>G.time-.12&&c.at0<=G.time)return c.pts;c.at0=G.time;const r=c.route,P=c.pts||(c.pts=[]);P.length=0;for(let i=-2;i<11;i++)P.push(r.at(Math.max(0,r.s+i*STEP)));return P};
  // metres of clear road before another car's path crosses this one and it is the other's turn (99 = go)
  function giveWay(c){if(c.kgo>G.time){c.to=null;return 99}const s=c.s,P=ahead(c);let best=99;c.to=null;for(const o of cars){if(o===c||o.mode!=='route'||!o.route||o.flee||o.ghost>0||Math.abs((o.y||0)-(c.y||0))>3)continue;const dx=o.s.x-s.x,dz=o.s.z-s.z;if(dx*dx+dz*dz>1500||Math.abs(angDiff(o.s.h,s.h))<.22&&dx*Math.sin(s.h)+dz*Math.cos(s.h)>-3)continue;
      const Q=ahead(o),R=(c.t.W+o.t.W)/2+.25;let hit=0;for(let i=2;i<P.length&&!hit;i++)for(let j=o.t.L>5.6?0:1;j<Q.length;j++){const x=P[i][0]-Q[j][0],z=P[i][1]-Q[j][1];if(x*x+z*z<R*R){hit=[i-2,j-2];break}}if(!hit||hit[0]<1)continue;const[i,j]=hit,hc=c.t.L/2/STEP,ho=o.t.L/2/STEP;if(i<=hc)continue;
      if(c.urgent&&!o.urgent&&j>ho+.7)continue;if((o.urgent&&!c.urgent||o.kgo>G.time)&&j>ho+.7){if(i<=hc+1.5)continue}else if(j>ho+.7){if(o.to===c||o.v<.4||c.gwt>5)continue;const a=(i-hc)*STEP/Math.max(c.v,3),b=(j-ho)*STEP/Math.max(o.v,3);if(a-b>3.5||b-a>3.5)continue;const u=P[2][3]-Q[2][3];if(u>1.5||Math.abs(u)<=1.5&&a<b)continue}
      const g=i*STEP-c.t.L/2-3.2;if(g<best){best=g;c.to=o}}return best}
  // where a thing is along the way this car will take: metres ahead, metres to the right of its line
  const along=(c,x,z,out)=>{const P=c.pts;let b=2,bd=1e9;for(let i=2;i<P.length;i++){const d=(P[i][0]-x)**2+(P[i][1]-z)**2;if(d<bd){bd=d;b=i}}const i=Math.min(b,P.length-2),A=P[i],B=P[i+1],l=hyp(B[0]-A[0],B[1]-A[1])||1,ux=(B[0]-A[0])/l,uz=(B[1]-A[1])/l,dx=x-A[0],dz=z-A[1];out[0]=(i-2)*STEP+dx*ux+dz*uz;out[1]=dz*ux-dx*uz;return out},AL=[0,0];
  // how far to the right of its lane a car can pull over at s: off the asphalt, beside the kerb, or not at all
  const roomAt=(c,r,e,s)=>{const q=r.at(s),b=r.at(Math.max(0,s-4)),l=hyp(q[0]-b[0],q[1]-b[1])||1,ux=(q[0]-b[0])/l,uz=(q[1]-b[1])/l,L=lanes(e),o=e.w/2-Math.abs(L[r.k%L.length]),w=c.t.W/2;for(const k of[o-w-.1,o*.4]){if(k<.15)continue;let ok=true;for(const m of[4,2,0,-2,-4,-6]){const v={x:q[0]+ux*m-uz*k,z:q[1]+uz*m+ux*k};if(col.resolve(v,w+.2)||cars.some(x=>x!==c&&hyp(x.s.x-v.x,x.s.z-v.z)<3.2)){ok=false;break}}if(ok)return k}return 0};
  /* a car that drives itself to a place: same roads, signals and manners as everybody else. False when there is no way */
  function pilot(c,to){const s=c.s,P=[];let at=s;const q=nearestRoad(M,s.x,s.z,0,1);if(!q)return false;if(q.d>q.e.w/2+7){const L=G.nav(s);for(const[x,z]of L)if(hyp(x-at.x,z-at.z)>3){P.push(P.length?{x,z}:{x:s.x,z:s.z});at={x,z}}}const l=P.length>1?P[P.length-2]:null,K=P.length?{x:at.x,z:at.z,h:l?Math.atan2(at.x-l.x,at.z-l.z):s.h}:{x:s.x,z:s.z,h:s.h},w=roadWay(M,K,to,K.h);if(!w)return false;if(to.gap)w.dst.gap=to.gap;
    const r=new Route(w.e,w.from,0,w.way);r.join([...P.slice(0,-1),K],w.dst,(x,z)=>!col.resolve({x,z},c.t.W/2+.12));c.route=r;c.mode='route';c.pilot=1;c.arrived=false;c.home=undefined;c.eager=1;c.rush=false;c.na=undefined;nature(c);c.na.T=1.5;c.na.re=.3;c.v=Math.max(0,Math.min(s.fwd||0,14));c.ac=c.po=c.pv=c.T=c.hold=c.stuck=c.ghost=c.rejoin=0;c.fx=1;c.pass=null;c.at0=undefined;c.wayLen=w.len;return true}
  // from where it stands, the way it faces, back into the traffic: a smooth pull-out, and after that wherever the road goes
  function depart(c){const s=c.s,q=nearestRoad(M,s.x,s.z,0,1);if(!q)return false;const f=Math.sin(s.h)*q.dx+Math.cos(s.h)*q.dz>=0||q.e.oneway,n=f?q.e.b:q.e.a,L=n.edges.filter(e=>e!==q.e&&!(e.oneway&&e.a!==n)&&e.kind!=='service').sort((a,b)=>(b.w-a.w)+(Math.random()-.5)*6);
    for(const e of L){const m=e.pts[e.pts.length>>1];if(!pilot(c,{x:m[0],z:m[1]})||c.wayLen>e.len+(f?q.e.len-q.s:q.s)+60)continue;const r=c.route;r.way=null;r.dst=null;r.stop=undefined;if(!r.nx)r.plan(r.e);c.pilot=0;return true}
    unpilot(c);rejoin(c);c.auto=false;return true}
  function unpilot(c){if(!c.pilot)return;c.pilot=0;c.route=null;c.home=undefined;c.arrived=false;c.sig=0;c.T=c.po=0;c.s.slip=0}
  const roomBehind=c=>{const s=c.s,sn=Math.sin(s.h),cs=Math.cos(s.h);for(const o of cars){if(o===c||Math.abs((o.y||0)-(c.y||0))>2)continue;const dx=o.s.x-s.x,dz=o.s.z-s.z,u=-(dx*sn+dz*cs),l=Math.abs(dz*sn-dx*cs),q=Math.abs(Math.cos(o.s.h-s.h)),h=o.t.L/2*q+o.t.W/2*(1-q*q)**.5,w=o.t.W/2*q+o.t.L/2*(1-q*q)**.5;if(u>0&&u<c.t.L/2+h+1.1&&l<c.t.W/2+w+.1)return false}const P=G.player;if(!P.car){const dx=P.x-s.x,dz=P.z-s.z,u=-(dx*sn+dz*cs);if(u>0&&u<c.t.L/2+2&&Math.abs(dz*sn-dx*cs)<c.t.W/2+.7)return false}for(const p of G.peds){const dx=p.x-s.x,dz=p.z-s.z,u=-(dx*sn+dz*cs);if(u>0&&u<c.t.L/2+2&&Math.abs(dz*sn-dx*cs)<c.t.W/2+.6)return false}return true};
  // whose bodies stand on the next metres of this car's way
  const onWay=(c,L)=>{const r=c.route,o=[],zf=c.t.zf??c.t.wb/2;for(let k=.8;k<11;k+=1.1){const a=r.at(r.s+k),b=r.at(r.s+k+zf),h=Math.atan2(b[0]-a[0],b[1]-a[1]),q=(c.po||0)*Math.max(0,1-k/9);for(const x of L)if(x!==c&&!o.includes(x)&&into(c,a[0]-Math.cos(h)*q,a[1]+Math.sin(h)*q,h,x)>.05)o.push(x)}return o};
  /* cars that all wait for each other: one of them is let through, and whoever stands in its way backs up a little */
  let knT=0;function knots(dt){if((knT-=dt)>0)return;knT=.4;for(const c of cars){if(c.mode!=='route'||!((c.kwt||0)>2)||c.kgo>G.time)continue;
      // a neighbour's car left standing in the lane: its owner comes and drives off
      {const o=c.kbl;if(o&&o.mode==='parked'&&c.kwt>4&&o.curb&&!o.mine&&!o.yard&&!o.yd&&!o.keep&&o!==G.player.car&&(o.mvT||0)<G.time){o.mvT=G.time+20;o.left=o.curb=o.parked=false;if(depart(o)){o.auto=true;o.kgo=G.time+4;continue}}}
const L=[c];let x=c.kbl,ring=false;while(x&&L.length<9){if(L.includes(x)){ring=true;break}if(x.mode!=='route'||!((x.kwt||0)>1.2)||x.kgo>G.time)break;L.push(x);x=x.kbl}
      if(ring){const K=L.slice(L.indexOf(x));let best=null,bs=1e9,bo=null;for(const k of K){if(!k.route)continue;const o=onWay(k,cars),n=o.reduce((a,q)=>a+(q.mode==='route'?q.t.L>6?2:1:9),0)-(k===G.player.car?3.5:0)-(k.kwt||0)*.05;if(n<bs){bs=n;best=k;bo=o}}
        if(best){best.kgo=G.time+5.5;best.rx=0;best.kwt=0;for(const o of bo)clearWay(o,best,0)}}
      // nobody waits for this one and yet nothing moves: it goes first
      else if(c.kwt>6.5&&(!x||x.mode==='route'&&!x.krd&&!x.yx&&(x.v||0)<.3)){c.kgo=G.time+5;c.kwt=0;for(const o of onWay(c,cars))clearWay(o,c,0)}}}
  /* out of the player's sight: behind his back, or so far ahead that it is a dot. There a knot may come undone without all the backing and turning */
  const unseen=c=>{const p=G.player.car?G.player.car.s:G.player,k=G.cam,dx=c.s.x-k.x,dz=c.s.z-k.z,d=hyp(dx,dz),fx=p.x-k.x,fz=p.z-k.z;return d>120||d>16&&dx*fx+dz*fz<0};
  function clearWay(o,w,n){if(o===w||o.mode!=='route'||o===G.player.car&&!o.pilot||n>2)return;o.kbk=G.time+3.2;o.kgo=0;if(!roomBehind(o)){const s=o.s,sn=Math.sin(s.h),cs=Math.cos(s.h);for(const q of cars){if(q===o||q===w||q.mode!=='route')continue;const dx=q.s.x-s.x,dz=q.s.z-s.z,u=-(dx*sn+dz*cs);if(u>0&&u<(o.t.L+q.t.L)/2+2.5&&Math.abs(dz*sn-dx*cs)<1.6){q.kbk=G.time+3.6;clearWay(q,w,n+1)}}}}
  function follow(c,dt){
    manners(c,dt);
    const r=c.route,s=c.s,t=c.t,N=c.na||nature(c),sn=Math.sin(s.h),cs=Math.cos(s.h),eg=c.eager*(c.flee||1)*(1+.03*Math.sin(G.time*.13+N.ph));ahead(c);r.at(r.s+46);
    // speed: what the road allows here, and what it will allow further on, at a gentle brake
    let near=99,lim=99,i=r.idx(r.s),sig=0;const D=Math.min(75,14+c.v*c.v/(2*N.B)+c.v),be=(t.L>6?.8:c.rush?1.12:Math.min(1.04,eg))*(c.flee||1),eg2=c.rush?1+(eg-1)*.6:Math.min(1.05,eg);for(let j=i+1;j<r.c.length;j++){const d=r.c[j]-r.s;if(d>Math.max(D,30))break;const q=r.p[j],w=Math.min(q[2]*(q[2]<SPEED.service?eg2:eg),(q[7]??99)*be);if(d<D)lim=Math.min(lim,Math.sqrt(w*w+2*N.B*.85*Math.max(0,d-1-(t.zf??1.3)-c.v*.22)));if(q[6]&&!sig&&d<12+c.v*2.2)sig=q[6]}
    if(lim===99)lim=r.at(r.s+2)[2]*eg;if(c.pull>0)lim=Math.min(lim,3);if(c.pass)lim*=1.18;if(c.scare)lim=Math.min(lim,Math.max(4,c.v*.75));
    let acc=idm(N,c.v,lim,99,0),hard=99;const back=c.pull>0?1.7:c.T||0,go=(gap,u)=>{near=Math.min(near,gap);acc=Math.min(acc,gap<=.2?-7:idm(N,c.v,lim,gap+.4,u))};
    c.krd=0;if(!c.flee)for(const q of r.stops){const d=q.s-r.s-t.L/2;if(d<-1||d>c.v*c.v/5+16)continue;if(c.urgent){lim=Math.min(lim,Math.sqrt(30+4*Math.max(0,d)));continue}const g=signalState(q.n,q.e,G.time);if(g!=='g'&&d<9)c.krd=1;if(g==='r'||g==='y'&&d>c.v*c.v/6)acc=Math.min(acc,idm(N,c.v,lim,Math.max(.3,d-.6+N.s0),0),d<c.v*c.v/7?-c.v*c.v/(2*Math.max(d,.6)):9)}
    let by=null,bg=99;c.dg=Math.max(0,(c.dg||0)-dt);
    // whoever is in the way: people and the player on foot, and vehicles measured along the road, not straight ahead
    const see=(x,z,R)=>{const dx=x-s.x,dz=z-s.z;if(dx*dx+dz*dz>900)return;along(c,x,z,AL);const f=AL[0],l=Math.min(Math.abs(AL[1]-back),Math.abs(AL[1]-(c.po||0)));if(f>t.L/2-.4&&l<t.W/2+.35+R&&f<t.L/2+7+c.v*1.6){const g=f-t.L/2-1.5-R;near=Math.min(near,g);hard=Math.min(hard,Math.max(0,g*(c.flee?2.2:1)))}};
    for(const o of cars){if(o===c||Math.abs((o.y||0)-(c.y||0))>3)continue;const dx=o.s.x-s.x,dz=o.s.z-s.z,d2=dx*dx+dz*dz;if(d2>3600)continue;const f0=dx*sn+dz*cs;if(f0<-1)continue;let f=f0,l=dz*sn-dx*cs;const lo=l;if(d2<784){along(c,o.s.x,o.s.z,AL);f=AL[0];l=AL[1]-(c.po||0)}if(f<=.5)continue;
      const q=Math.abs(Math.cos(o.s.h-s.h)),half=o.t.L/2*q+o.t.W/2*(1-q*q)**.5,wide=o.t.W/2*q+o.t.L/2*(1-q*q)**.5,sh=back-(c.po||0),L=Math.min(Math.abs(l-sh),!(c.dg>0)&&f<t.L/2+half+2?Math.min(Math.abs(l),Math.abs(lo)):99);if(L>t.W/2+Math.min(wide,q>.7?1.3:3)+.22)continue;if(c.ghost>0&&o!==G.player.car)continue;const gap=f-t.L/2-half;if(gap<-t.L*.5)continue;const still=(o.mode==='parked'||o.mode==='hold'||o.mode==='script'||o.stuck>3)&&Math.abs(o.v||0)<.2&&o!==G.player.car;if(gap<bg){bg=gap;by=o}go(gap-(still&&!(c.dg>0)&&t.L<7?1.9:0),Math.max(0,o.s.vx*sn+o.s.vz*cs))}
    if(!G.player.car&&Math.abs((G.player.y||0)-(c.y||0))<3)see(G.player.x,G.player.z,.45);if(!c.flee)for(const p of G.peds)if(p.pose!=='fall'&&p.root.visible!==false)see(p.x,p.z,.35);if(G.crew)for(const p of G.crew)see(p.x,p.z,.35);
    // somebody waits at a crossing or walks over it: stop at the line, unless it is too late to do so gently
    c.yx=null;if(!c.flee&&G.xa)for(const L of G.xa){const dx=L.x-s.x,dz=L.z-s.z,d2=dx*dx+dz*dz;if(d2>4200||Math.abs(c.y||0)>1.5)continue;let f=dx*sn+dz*cs;if(f<t.L/2-1||f>62)continue;let q=r.at(r.s+f);f+=(L.x-q[0])*sn+(L.z-q[1])*cs;q=r.at(r.s+f);const q2=r.at(r.s+f+1),ux=q2[0]-q[0],uz=q2[1]-q[1],m=hyp(ux,uz)||1;if(Math.abs((L.x-q[0])*uz-(L.z-q[1])*ux)/m>L.w/2+.3||Math.abs((L.x-q[0])*ux+(L.z-q[1])*uz)/m>2.5||Math.abs(ux*L.dx+uz*L.dz)/m<.75)continue;
      if(!L.on.length&&c.stuck>5)continue;const g=f-t.L/2-2.7;if(g<-1.6)continue;if(!L.on.length&&L.X.kind==='signal'&&signalState(L.X.n,L.e,G.time)==='g')continue;
      // those who have walked past this lane no longer hold it up
      if(L.on.length&&L.on.every(w=>(q[0]-w.p.x)*w.x+(q[1]-w.p.z)*w.z<-(t.W/2+.8)))continue;const need=c.v*c.v/(2*Math.max(g,.3));if(need>(L.on.length?7.5:3.1)&&c.v>1)continue;c.yx=L;near=Math.min(near,Math.max(g,1));acc=Math.min(acc,Math.max(idm(N,c.v,lim,Math.max(.3,g+N.s0-.4),0),-Math.max(2.6,need*1.15)),need>N.B*.9?-need*1.05:9)}
    if(!c.flee&&!(c.ghost>0)){if((c.gt=(c.gt??Math.random()*.15)-dt)<0){c.gt=.14;c.gw=giveWay(c)}else c.gw-=c.v*dt;if(c.gw<60)acc=Math.min(acc,idm(N,c.v,lim,Math.max(.3,c.gw+N.s0-.4),0),c.gw<c.v*c.v/8?-c.v*c.v/(2*Math.max(c.gw,.5)):9);c.gwt=c.gw<60&&c.v<.6?(c.gwt||0)+dt:Math.max(0,(c.gwt||0)-dt*2)}else c.to=null;
    if(hard<99)acc=Math.min(acc,(Math.min(lim,hard)-c.v)*2.6);
    // the end of the road: he is home. Off the road at the side, stop, and the car stays there
    if(r.end&&r.home&&!c.flee){const d=r.len-1.2-r.s;if(d<34){const e=r.e,room=c.home??=(()=>{const q=r.at(r.len),b=r.at(r.len-5),l=hyp(q[0]-b[0],q[1]-b[1])||1,ux=(q[0]-b[0])/l,uz=(q[1]-b[1])/l,o=e.w/2+1.3-Math.abs(lanes(e)[r.k%lanes(e).length]);for(const w of[o+1.05+t.W/2,o,o*.5]){let ok=true;const gd=r.at(r.len-2.5);if(w>o+1&&(!roomy(gd[0]-uz*w,gd[1]+ux*w,Math.atan2(ux,uz),t,-uz,ux)||gateBy(gd[0]-uz*w,gd[1]+ux*w,t.L)))continue;for(const k of[2.5,0,-2.5,-5,-8]){const v={x:q[0]+ux*(k-2.5)-uz*w,z:q[1]+uz*(k-2.5)+ux*w};if(col.resolve(v,1.05)||cars.some(x=>x!==c&&hyp(x.s.x-v.x,x.s.z-v.z)<3))ok=false}if(ok)return w}return .4})();if(d<20)c.T=room;sig=1;acc=Math.min(acc,idm(N,c.v,lim,Math.max(.25,d+N.s0-.4),0));if(c.v<.15&&d<2.2){c.mode='parked';c.parked=c.left=c.curb=true;c.v=0;c.sig=0;c.T=0;c.braking=false;s.vx=s.vz=s.fwd=0;toYard(c);return}}}
    // a car that was told where to go: it stops there at the side of the road
    else if(r.dst){const g=r.goal();if(g!==null){const d=g-r.s;if(d<70){const e=r.e,room=c.home??=roomAt(c,r,e,g);if(d<24&&!e.h){c.T=room;c.hold=1;sig=1}acc=Math.min(acc,idm(N,c.v,lim,Math.max(.25,d+N.s0-.4),0));if(c.v<.2&&d<2.6||d<-2)c.arrived=true}}}
    else if(r.end&&r.s>r.len-6){c.gone=true;c.auto=true;c.v=0;return}
    // do not drive into a crossing that cannot be left again: somebody stands where this car would have to stop behind it
    c.kbx=null;if(!c.flee&&!c.urgent&&!(c.kgo>G.time)&&!(c.ghost>0))for(const j of r.jn){const d=j.s-r.s-t.L/2;if(d<-.6)continue;if(d>14+c.v*c.v/5)break;for(const o of cars){if(o===c||Math.abs(o.v||o.s.fwd||0)>.9||Math.abs((o.y||0)-(c.y||0))>2)continue;const m=j.t+(t.L+o.t.L)/2+1.2-r.s;if(Math.abs(o.s.x-s.x)+Math.abs(o.s.z-s.z)>m*1.5+12)continue;const q=r.at(j.t+o.t.L/2),u=hyp(o.s.x-q[0],o.s.z-q[1]);if(u<t.L/2+1.6&&Math.abs(angDiff(o.s.h,Math.atan2(r.at(j.t+3)[0]-r.at(j.t)[0],r.at(j.t+3)[1]-r.at(j.t)[1])))<.7){c.kbx=o;acc=Math.min(acc,idm(N,c.v,lim,Math.max(.3,d+N.s0-.6),0));break}}break}
    c.kbl=bg<5&&by?by:c.gw<7&&c.to?c.to:c.kbx;c.kwt=c.v<.4&&c.kbl&&!c.krd?(c.kwt||0)+dt:0;
    const was=c.v;acc=clamp(acc,near<3||c.scare||c.flee?-11:-6.5,c.flee?7:N.A);
    // standing still, a moment passes before the foot moves; the push builds up and fades, unless it is an emergency
    if(c.v<.12&&acc>.05){c.rx=(c.rx??N.re)-dt;if(c.rx>0)acc=0}else if(c.v>1||acc<0)c.rx=N.re;
    {const a0=c.ac||0,j=acc<-5||c.flee?60:acc<a0?7+Math.max(0,-acc)*3:c.rush?6:3.2;c.ac=a0+clamp(acc-a0,-j*dt,j*dt);c.v=Math.max(0,c.v+c.ac*dt);if(c.v<=0)c.ac=Math.max(0,c.ac);if(c.v<.1&&acc<=0){c.v=0;c.ac=0}}c.braking=c.ac<-.7||c.v<.1;
    if(c.v<.4&&near<4){c.stuck+=dt;if(by&&bg<6&&c.stuck>(by.mode==='route'?2.4:.8)&&!(by.mode==='route'&&(by.krd||by.yx||by.kbl||(by.stuck||0)<5))&&!(c.dg>0)&&!t.truck&&!(c.y>.4)&&(c.rt1||0)<G.time&&Math.hypot(by.s.vx||0,by.s.vz||0)<.3){c.rt1=G.time+1.1;if(round1(c,by))c.stuck=0}if(c.stuck>4.5&&!c.krd&&!c.yx&&c!==G.player.car&&!(c.ghost>0)&&unseen(c)){c.ghost=3;c.stuck=0}else if(c.stuck>(hyp(G.player.x-s.x,G.player.z-s.z)>45?11:15)){c.ghost=3;c.stuck=0;if(hyp(G.player.x-s.x,G.player.z-s.z)>60&&c.auto){c.gone=true;return}if(hyp(G.player.x-s.x,G.player.z-s.z)<16)honk(c,.3)}else if(c.stuck>2.5&&hyp(G.player.x-s.x,G.player.z-s.z)<9)honk(c,.22)}else c.stuck=Math.max(0,c.stuck-dt);c.ghost=Math.max(0,c.ghost-dt);
    // asked to make room: back a little the way it came, as long as nothing stands behind
    c.kbv=damp(c.kbv||0,c.kbk>G.time&&c.v<.3&&roomBehind(c)?1.7:0,5,dt);if(c.kbv<.05)c.kbv=0;if(c.kbv)c.v=0;const bk=c.kbv;
    r.s=Math.max(0,r.s+(c.v-bk)*dt);const zf=t.zf??t.wb/2,zr=t.zr??-t.wb/2,F=r.at(r.s+zf),B=r.at(Math.max(0,r.s+zf-1)),A=r.at(r.s+zf+1),h=Math.atan2(A[0]-B[0],A[1]-B[1]),ox=s.x,oz=s.z,old=s.h;c.pull=Math.max(0,(c.pull||0)-dt);
    // sideways: a lane change is one smooth swing of the wheel out and back, with a little wandering in the lane
    {// a long one swings wide before it turns in
      let sw=0;if(!t.moto&&!c.T&&!(c.y>.4)){const w=r.p[r.idx(r.s+zf+7)]?.[6]||r.p[r.idx(r.s+zf)]?.[6]||0;if(w&&r.at(r.s+zf+7)[2]<11)sw=t.wb>3.9?-w*Math.min(w>0?1.3:.5,(t.wb-3.2)*.45):w>0?-.35:0}
      const T=back+sw+(c.t.L>6?.06:.13)*Math.sin(r.s*.035+N.ph),w=c.scare?3.2:N.w,m=Math.min(c.scare?4.6:2.4,c.v*(c.dg>0?.62:.2));c.pv=clamp((c.pv||0)+((T-(c.po||0))*w*w-2*w*(c.pv||0))*dt,-m,m);c.po=(c.po||0)+c.pv*dt}
    // the front wheels follow the road, the back wheels are drawn after them and cut the corner a little, as on a real car
    const fx=F[0]-Math.cos(h)*c.po,fz=F[1]+Math.sin(h)*c.po,hh=Math.atan2(fx-(s.x+sn*zr),fz-(s.z+cs*zr)),X=fx-Math.sin(hh)*zf,Z=fz-Math.cos(hh)*zf;c.rejoin=Math.max(0,(c.rejoin||0)-dt);c.fx=c.rejoin>0?0:Math.min(1,(c.fx??1)+dt*.8);const k=1-Math.exp(-9*dt),m=c.fx>=1?1:Math.max(k*.35,c.fx*c.fx);s.x=lerp(s.x,X,m);s.z=lerp(s.z,Z,m);s.h+=c.fx>=1?angDiff(hh,s.h):angDiff(hh,s.h)*Math.min(1,k*1.8);
    // two cars never stand in each other: a move that would push into another is taken back
    if(!(c.ghost>0)&&!(c.y>.4))for(const o of cars){if(o===c||o.yd||o.ghost>0||Math.abs((o.y||0)-(c.y||0))>1.5)continue;const d=into(c,s.x,s.z,s.h,o);if(d>0){if(into(c,ox,oz,old,o)>.06){if(c.v<.5&&(o.s.x-s.x)*sn+(o.s.z-s.z)*cs>0)r.s=Math.max(0,r.s-1.6*dt);else c.ghost=2;break}s.x=ox;s.z=oz;s.h=old;r.s-=(c.v-bk)*dt;c.kbk=0;c.po-=c.pv*dt;c.pv=0;c.v=0;c.ac=0;c.stuck+=dt*.5;break}}
    if(c.ac<-5.6&&c.v>5)c.al=2.6;c.al=Math.max(0,(c.al||0)-dt);c.sig=c.al>0||c.pull>0&&c.v<3.5?2:Math.abs(back-(c.po||0))>.7&&!c.scare&&!(c.pull>0)?Math.sign(back-c.po):sig;
    s.vx=(s.x-ox)/dt;s.vz=(s.z-oz)/dt;s.fwd=c.v-bk;s.lat=0;s.spin+=(c.v-bk)*dt;const yr=angDiff(s.h,old)/dt;c.yr=damp(c.yr||0,yr,10,dt);{const go=h+(c.v>1?-c.pv/c.v:0);s.steer=damp(s.steer,clamp(angDiff(s.h,go),-.62,.62),11,dt)}
    // the body on its springs: dips under braking, sits back when it stops, leans out of a bend
    {const soft=t.boxy||t.truck?1.35:1,p1=clamp(-c.ac*.0062*soft,-.035,.045),r1=clamp(-c.yr*c.v*.0058*soft,-.06,.06),d=Math.min(dt,.034);c.pq=(c.pq||0)+((p1-s.pitch)*90-(c.pq||0)*7)*d;s.pitch+=c.pq*d;c.rq=(c.rq||0)+((r1-s.roll)*62-(c.rq||0)*6.5)*d;s.roll+=c.rq*d}}
  /* behind the garden wall: some neighbours keep their car in the yard, drive in when they come home and back out when they leave */
  const yards=(x,z,r)=>{const o=[],n=Math.ceil(r/CELL);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const b of M.near.at(x+i*CELL,z+j*CELL).b){if(b.ty!==0||!b.fenced||b===G.homeB||b.biz)continue;const d=hyp(b.x-x,b.z-z);if(d<r&&slot(b,4.4))o.push([d,b])}return o.sort((a,b)=>a[0]-b[0]).map(q=>q[1])},full=b=>cars.some(c=>c.yard===b||hyp(c.s.x-b.x,c.s.z-b.z)<Math.max(b.w,b.d)&&c.yd?.b===b),
    rest=c=>{c.mode='parked';c.parked=c.left=c.curb=true;c.auto=false;c.driver=undefined;c.keep=false;c.sig=0};
  function toYard(c){if(c.t.truck||c.t.moto||c.t.L>5.5||c.t.wear)return;const g=yards(c.s.x,c.s.z,34).filter(b=>slot(b,c.t.L)&&!full(b)).map(b=>{const q=local(b,b.gate,b.d/2+b.y[0]+3);return[hyp(q[0]-c.s.x,q[1]-c.s.z),b,Math.abs(angDiff(b.rot+Math.PI,c.s.h))]}).filter(q=>q[0]<23&&q[2]<2.4).sort((a,b)=>a[0]-b[0])[0];if(g)startYard(c,g[1],{...c.s},false,rest,col)}
  function fromYard(c){const b=c.yard;if(!b)return false;const o=local(b,b.gate,b.d/2+b.y[0]+7),q=nearestRoad(M,o[0],o[1],['street','service','arterial','link']);if(!q)return false;for(const f of[1,-1]){const sd=q.e.oneway?1:f,s={x:q.x-q.dz*sd*q.e.w*.22,z:q.z+q.dx*sd*q.e.w*.22,h:Math.atan2(q.dx*sd,q.dz*sd)};if(cars.some(x=>x!==c&&hyp(x.s.x-s.x,x.s.z-s.z)<9))continue;if(hyp(s.x-o[0],s.z-o[1])>13)return false;
      // out backwards, tail away from where he wants to go
      if(startYard(c,b,s,true,k=>{k.auto=true;k.left=k.curb=false;rejoin(k)},col)){return true}}return false}
  function rejoin(c){const q=nearestRoad(M,c.s.x,c.s.z);if(!q)return;const e=q.e,f=Math.sin(c.s.h)*q.dx+Math.cos(c.s.h)*q.dz,n=e.oneway||f>=0?e.a:e.b,r=new Route(e,n);let b=0,bd=1e9;for(let s=0;s<r.len;s+=2){const p=r.at(s),d=hyp(p[0]-c.s.x,p[1]-c.s.z);if(d<bd){bd=d;b=s}}r.s=Math.min(b+3,r.len);c.route=r;c.mode='route';c.eager??=1;c.v=Math.max(0,Math.min(5,c.s.fwd||0));c.rejoin=2.5;c.po=c.pv=c.T=0;c.ac=0}
  /* police driving: route to the suspect, then steer directly */
  function chase(c,dt){const s=c.s,T=G.player.car?G.player.car.s:G.player,d=hyp(T.x-s.x,T.z-s.z);c.think=(c.think||0)-dt;const see=d<60&&col.clear(s,T);c.see=see;
    let tx=T.x+(T.vx||0)*.35,tz=T.z+(T.vz||0)*.35;if(!see){if(c.think<=0||!c.path?.length){c.think=1.8;c.path=roadPath(M,s,T,false,G.nav);while(c.path.length>1&&(hyp(c.path[0][0]-s.x,c.path[0][1]-s.z)<14||Math.abs(angDiff(Math.atan2(c.path[0][0]-s.x,c.path[0][1]-s.z),s.h))>1.9&&hyp(c.path[1][0]-s.x,c.path[1][1]-s.z)<40))c.path.shift()}
      while(c.path.length>1&&hyp(c.path[0][0]-s.x,c.path[0][1]-s.z)<11)c.path.shift();const j=Math.min(c.path.length-1,1);[tx,tz]=c.path[j];const k2=c.path[Math.min(c.path.length-1,3)];c.bend=Math.abs(angDiff(Math.atan2(k2[0]-tx,k2[1]-tz),Math.atan2(tx-s.x,tz-s.z)))}else c.bend=0;
    const e=angDiff(Math.atan2(tx-s.x,tz-s.z),s.h),v=s.fwd,want=see&&d<9&&Math.abs(T.fwd||0)<3?0:Math.max(6,(see?Math.min(34,d<30?Math.max(5,hyp(T.vx||0,T.vz||0)+3+d*.25):34):27)*(1-Math.min(.8,Math.max(Math.abs(e)*1.05,Math.min(1.3,c.bend)*.55))));let inp={steer:clamp(-e*2.1,-1,1),gas:v<want?1:0,brake:v>want+3?1:0,hand:Math.abs(e)>1.1&&v>9};
    if(c.back>0){c.back-=dt;inp={steer:clamp(e*2,-1,1),gas:0,brake:1}}else if(Math.abs(v)<1&&want>2){c.stuck+=dt;if(c.stuck>1.4){c.back=1.3;c.stuck=0;c.fails=(c.fails||0)+1}}else c.stuck=0;
    c.braking=!!inp.brake;stepCar(s,c.t,inp,dt,surf.at(s.x,s.z));if(c.fails>4&&d>45){c.gone=true}}
  let tT=0,pT=0,outT=12,inT=9;
  /* neighbours' cars outside their houses, and nose to the shops: they stand where people live, not along empty streets */
  let seenX,seenZ;const curbs=cap=>Math.round(G.light?cap*.8:cap<12?cap:cap<16?cap*1.2:cap*1.5);
  // room for a car beside a wall: clear all round, and on the far side enough to open a door and walk past
  const roomy=(x,z,h,t,ox,oz)=>!touches(col,x,z,h,t,.4)&&!touches(col,x+ox*.95,z+oz*.95,h,t,.08);
  // it stands before nobody's gate
  const gateBy=(x,z,L)=>M.near.at(x,z).b.some(b=>b.fenced&&(()=>{const g=local(b,b.gate,b.d/2+b.y[0]);return hyp(g[0]-x,g[1]-z)<L/2+2.6})());
  function standing(near,min,max){const a=Math.random()*6.283,r=min+Math.random()*(max-min),L=M.near.at(near.x+Math.sin(a)*r,near.z+Math.cos(a)*r).b.filter(b=>(b.ty<3)&&!b.biz&&b!==G.homeB);if(!L.length)return false;const b=pick(L),t=TYPES[realPick(t=>!t.wear&&!t.truck&&t.L<5.6)||'camry'];let x,z,h;
    if(b.ty===1||b.ty===2){const u=Math.floor(rnd(b.w/3.1))*3.1-b.w/2+1.6;[x,z]=local(b,u,b.d/2+3.4+t.L/2);h=b.rot+(Math.random()<.75?Math.PI:0)}
    else{const f=local(b,b.gate||0,b.d/2+b.y[0]+4),q=nearestRoad(M,f[0],f[1],['street']);if(!q||q.d>19)return false;const e=q.e,w=e.w/2+2.35+t.W/2,sd=(f[0]-q.x)*-q.dz+(f[1]-q.z)*q.dx>0?1:-1,along=(Math.random()<.5?-1:1)*(4.6+Math.random()*4);x=q.x+q.dx*along-q.dz*sd*w;z=q.z+q.dz*along+q.dx*sd*w;h=Math.atan2(q.dx,q.dz)+(sd>0?0:Math.PI);if(hyp(x-f[0],z-f[1])<t.L/2+1.9)return false;const g=nearestRoad(M,x,z);if(g&&g.d<g.e.w/2+t.W/2+.3)return false;if(e.xs?.some(k=>Math.abs(k.s-q.s-along)<6.5)||!roomy(x,z,h,t,-q.dz*sd,q.dx*sd)||gateBy(x,z,t.L))return false}
    const d=hyp(x-near.x,z-near.z),sn=Math.sin(h),cs=Math.cos(h);if(d<min||d>max+40||cars.some(c=>hyp(c.s.x-x,c.s.z-z)<(b.ty===0?7.6:3.1))||[-1,0,1].some(k=>[-1,1].some(m=>surf.at(x+sn*k*t.L/2+cs*m*t.W/2,z+cs*k*t.L/2-sn*m*t.W/2)>=(b.ty?1:1)&&(b.ty===0||surf.at(x+sn*k*t.L/2+cs*m*t.W/2,z+cs*k*t.L/2-sn*m*t.W/2)===1)))||touches(col,x,z,h,t,.25))return false;
    if(M.biz.some(p=>hyp(p.x-x,p.z-z)<7)||M.pois.some(p=>hyp(p.x-x,p.z-z)<Math.hypot(p.w,p.d)/2))return false;const c=makeCar(t.id,x,z,h+(Math.random()-.5)*.05);c.curb=c.left=true;cars.push(c);return true}
  const police=()=>cars.filter(c=>c.mode==='chase');
  return{pilot,unpilot,depart,room:(c,T)=>free(c,T,2,24,1),yards,fromYard,toYard,spawnTraffic,rejoin,Route,police,
    update(dt){const P=G.player,near=P.car?P.car.s:P,cap=G.q.traffic;knots(dt);
      for(const c of cars){if(c.yd&&c!==P.car){runYard(c,dt,cars,P.car&&P.car!==c?G.peds:[...G.peds,...(P.car?[]:[P])]);if(c.yd?.stuck>9){const y=c.yd,home=y.w.len-y.s<3;c.yd=null;c.v=0;if(home){c.yard=y.b;rest(c)}else{c.yard=null;c.auto=true;c.left=c.curb=false;rejoin(c)}}continue}if(c===P.car&&!(c.pilot&&c.mode==='route')||c.mode==='parked')continue;if(c.mode==='route'){// far away, a car thinks at every other picture and simply rolls on in between
          const dx=c.s.x-near.x,dz=c.s.z-near.z;if(c.sk){c.s.x=c.skx;c.s.z=c.skz;c.sk=0;follow(c,dt+c.da)}else if(dt<.036&&dx*dx+dz*dz>7200&&!(c.ghost>0)&&!c.pilot){c.sk=1;c.da=dt;c.skx=c.s.x;c.skz=c.s.z;c.s.x+=(c.s.vx||0)*dt;c.s.z+=(c.s.vz||0)*dt}else follow(c,dt)}else if(c.mode==='loose'){stepCar(c.s,c.t,{brake:c.s.fwd>1?.5:0,hand:true},dt,surf.at(c.s.x,c.s.z));c.braking=true;c.sig=2;c.loose-=dt;if(c.loose<=0&&hyp(c.s.vx,c.s.vz)<1.5){if(c.driver===false){c.mode='parked';c.hz=true}else if(c.t.police&&G.wanted>=1)c.mode='chase';else rejoin(c)}}else if(c.mode==='chase')chase(c,dt)}
      if((turnT-=dt)<0)turn();if((tT-=dt)<0){tT=.35;for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c===P.car||c.keep)continue;const d=hyp(c.s.x-near.x,c.s.z-near.z);if(c.auto&&(d>330||c.gone&&(d>60||c.route?.end))||c.left&&d>250)cars.splice(i,1)}
        const n=cars.filter(c=>c.mode==='route'&&c.auto).length;if(n<cap){const cop=G.wanted<1&&!cars.some(c=>c.t.police)&&Math.random()<.3;spawnTraffic(near,75,250,cop?'police':null,G.cam.yaw)}
        if((outT-=.35)<0){outT=9+Math.random()*14;const L=cars.filter(c=>c.yard&&!c.yd&&c.mode==='parked'&&!c.mine&&hyp(c.s.x-near.x,c.s.z-near.z)>16&&hyp(c.s.x-near.x,c.s.z-near.z)<130);if(L.length)fromYard(pick(L))}
        // somebody arrives home: a passing car slows down and turns in at a gate
        if((inT-=.35)<0){inT=2;for(const c of cars){if(c.mode!=='route'||!c.auto||c.flee||c.scare||c.v>9.5||c.t.police||c.t.svc||c.route?.e?.kind!=='street'||hyp(c.s.x-near.x,c.s.z-near.z)>150||Math.random()>.5)continue;const v=c.v;toYard(c);if(c.yd){c.yd.v=Math.min(v,3.4);inT=16+Math.random()*16;break}}}
        // neighbours' cars in their yards
        if(cars.filter(c=>c.yard).length<(G.light?3:cap*.45)){const a=Math.random()*6.283,r=70+Math.random()*90,L=yards(near.x+Math.sin(a)*r,near.z+Math.cos(a)*r,60).slice(0,12),b=L.length&&pick(L);if(b&&!full(b)){const t=realPick(t=>!t.wear&&!t.truck&&!t.moto&&t.L<5.3)||'camry',q=slot(b,TYPES[t].L);if(q&&yardFree(b,TYPES[t],col)&&!touches(col,q.x,q.z,q.h,TYPES[t],.42)&&hyp(q.x-near.x,q.z-near.z)>62&&!cars.some(c=>hyp(c.s.x-q.x,c.s.z-q.z)<4)){const c=makeCar(t,q.x,q.z,q.h+Math.PI);c.yard=b;c.left=true;cars.push(c)}}}
        // neighbours' cars outside their houses
        {const jump=hyp(near.x-(seenX??1e9),near.z-(seenZ??1e9))>120;seenX=near.x;seenZ=near.z;/* nobody saw the place before: its cars may stand close by */const n=cars.filter(c=>c.curb&&hyp(c.s.x-near.x,c.s.z-near.z)<230).length,want=curbs(cap);for(let i=0,k=n;i<(jump?70:3)&&k<want;i++)if(standing(near,jump?14:70,jump?150:220))k++}
        const w=Math.floor(G.wanted),ps=police();if(w>0){for(const c of cars)if(c.t.police&&c.mode==='route'){c.mode='chase';c.siren=true;c.auto=true;c.path=null}if(ps.length<Math.min(5,w+(w>2?1:0))&&(pT-=.35)<0){pT=2.6;const c=spawnTraffic(near,85,190,'police',G.cam.yaw);if(c){c.mode='chase';c.siren=true;c.s.vx=Math.sin(c.s.h)*12;c.s.vz=Math.cos(c.s.h)*12}}}else for(const c of ps){c.siren=false;rejoin(c)}}
    }};
}

/* ---------- pedestrians ---------- */
const LINES=['حياك الله، نوّرت الموالح.','السلام عليكم! موه علومك؟','الجو اليوم زين، صح؟','كرك الوادي أحسن كرك في مسقط.','حاسب الرادار في شارع مزون.','سمعت أبو ناصر يدوّر دريول.','الحصن وقت المغرب منظره غير.','زحمة عند الدوّار اليوم.','لا تنسى تمر على سوق الموالح، التمر طازج.','سوق شوي شوي، الدووس ما ينفعك.','تعرف تدخّل الموتر الرمل؟ جرّب الجبل فور ويل.','يا أخي وين الواحد يحصّل باركن هني!'];
export const NAMES=['سالم','ناصر','حمد','سعيد','خميس','مريم','شيخة','عائشة','كومار','ياسر','سيف','أيمن'];
let pe=[],pt=0,pxx=1e9,pzz=0;function nearEdges(M,n){if(pt--<0||hyp(pxx-n.x,pzz-n.z)>45){pt=90;pxx=n.x;pzz=n.z;pe=M.edges.filter(e=>(e.kind==='arterial'||e.kind==='street')&&e.len>36&&!e.h&&hyp(e.pts[e.pts.length>>1][0]-n.x,e.pts[e.pts.length>>1][1]-n.z)<210)}return pe}
// what people around the player say and do about it
const SAY={hi:['السلام عليكم','هلا والله','كيف حالك؟','صباح النور','حياك الله'],eve:['مساء الخير','السلام عليكم','هلا والله'],wow:['ما شاء الله على الموتر!','أوه! شوف الموتر','موتر يفتح النفس','كم حصانه هذا؟'],bike:['ما شاء الله على الدراجة!','البس خوذتك دوم','صوتها حلو'],horn:['خير؟ إيش فيك؟','زين زين، سمعناك','شوي شوي!'],block:['لو سمحت، الطريق!','باركن غريب هذا!','عن إذنك','يا أخي سكّرت الدرب','ما عليه، ألف من هنا'],near:['انتبه!','هيه! شوي شوي','كدت تدعمني!'],fire:['حريق! ابعدوا','يا ستّار!','المطافي وين؟','حد داخل؟'],bang:['الله يستر!','حد تعوّر؟','اتصلوا بالشرطة!'],up:['آخ… انتبه يا أخي','الحمد لله سلامات'],rain:['المطر! الله يجعله خير','بنتبلل، يلا!']};
const tell=(G,p,k,t=2.6)=>{const L=SAY[k].filter(t=>t!==G.said);p.say={t:G.said=L[Math.random()*L.length|0],until:G.time+t}};
function react(G,p,dt,near,P){const c=P.car,s=c?c.s:P,dx=s.x-p.x,dz=s.z-p.z,d=hyp(dx,dz),v=c?Math.abs(s.fwd):P.v||0,to=Math.atan2(dx,dz),a=angDiff(to,p.h),busy=(p.rt||0)>G.time;p.look=damp(p.look||0,d<9&&Math.abs(a)<1.9?clamp(a,-1.05,1.05):0,5,dt);
  if(p.act2&&(p.act2.t-=dt)<=0){if(p.act2.k!=='run')p.pose='idle';p.act2=null}
  if(busy||p.talk>0||p.down>0||d>26)return;const again=q=>{p.rt=G.time+q};
  if(G.bang&&G.time-G.bang.t<.4&&hyp(G.bang.x-p.x,G.bang.z-p.z)<22){tell(G,p,'bang');p.act2=Math.random()<.5?{k:'film',t:5}:{k:'run',t:3.2,x:-dx/d,z:-dz/d};p.wait=p.act2.k==='film'?5:0;return again(9)}
  // something to look at: a siren going by, an accident, a fire. Close to flames he moves off instead
  if(G.focus)for(const f of G.focus){const fx=f.x-p.x,fz=f.z-p.z,q=hyp(fx,fz);if(q>f.r)continue;if(f.k==='fire'&&q<13){p.act2={k:'run',t:2.6,x:-fx/(q||1),z:-fz/(q||1)};tell(G,p,'fire');return again(6)}if(q<2.5||Math.random()>dt*(f.k==='siren'?1.4:.5))continue;const n=f.k==='siren'?2.4:rnd(4,9);p.act2={k:f.k!=='siren'&&!p.fem&&Math.random()<.35?'film':'look',t:n,at:f.at||f};p.wait=n;if(f.k!=='siren'&&d<17&&Math.random()<.5)tell(G,p,f.k==='fire'?'fire':'bang',3);return again(f.k==='siren'?14:26)}
  if(G.wanted>=2&&d<14){p.act2={k:'run',t:3,x:-dx/d,z:-dz/d};return again(7)}
  if(c&&(G.hornT||-9)>G.time-.35&&d<15&&Math.abs(angDiff(Math.atan2(-dx,-dz),s.h))<1){tell(G,p,'horn');p.act2={k:'look',t:2.2};p.wait=2.2;return again(8)}
  if(c&&d<11&&v<9&&(c.t.lux||c.t.cls==='s'||c.t.moto)&&Math.random()<dt*.9){tell(G,p,c.t.moto?'bike':'wow',3);p.act2={k:!p.fem&&Math.random()<.45?'film':'look',t:4};p.wait=4;return again(40)}
  if(!c&&d<4.2&&Math.abs(a)<1.25&&!P.down){const h=G.hour;tell(G,p,h>16||h<4?'eve':'hi');p.act2={k:p.fem?'look':'wave',t:1.8};p.wait=1.9;return again(55)}
  if(G.world.rain>.4&&Math.random()<dt*.03){tell(G,p,'rain');again(30)}}
// who is at which crossing: drivers read G.xa. The player on foot counts like anybody else
function claims(G,M){const L=G.xa||(G.xa=[]);for(const l of L){l.on.length=0;l.up=0}L.length=0;const add=(S,p,ux,uz,on)=>{for(const l of S.legs){l.on??=[];if(!l.up){l.up=1;L.push(l)}if(on)l.on.push({p,x:ux,z:uz})}};
  for(const p of G.peds){const c=p.cr;if(!c||!c.st||p.root.visible===false)continue;const S=seg(c),l=hyp(S.b[0]-S.a[0],S.b[1]-S.a[1])||1;add(S,p,(S.b[0]-S.a[0])/l*c.d,(S.b[1]-S.a[1])/l*c.d,c.st===2)}
  const P=G.player,still=P.xs??={x:0,z:0,t:0};if(hyp(P.x-still.x,P.z-still.z)>.6){still.x=P.x;still.z=P.z;still.t=G.time}
  // the player who just stands there is let go by after a while
  if(!P.car&&!(P.down>0)&&(P.y||0)<1&&G.time-still.t<12)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const X of M.near.at(P.x+i*30,P.z+j*30).xg||[])for(const S of X.segs){if(S.legs.some(l=>l.on?.some(w=>w.p===P)))continue;const l=hyp(S.b[0]-S.a[0],S.b[1]-S.a[1])||1,ux=(S.b[0]-S.a[0])/l,uz=(S.b[1]-S.a[1])/l,u=(P.x-S.a[0])*ux+(P.z-S.a[1])*uz,v=Math.abs((P.x-S.a[0])*uz-(P.z-S.a[1])*ux);if(v>1.9||u<-.7||u>l+.7)continue;const on=u>OFF-.1&&u<l-OFF+.1,k=(P.vx||0)*ux+(P.vz||0)*uz;P.xd=Math.abs(k)>.2?Math.sign(k):P.xd||(u<l/2?1:-1);
    // standing near the kerb and looking elsewhere is not waiting to cross
    if(on||Math.abs(angDiff(Math.atan2(ux,uz)+(u<l/2?0:Math.PI),P.h||0))<.75)add(S,P,ux*P.xd,uz*P.xd,on)}
  return L}
const seg=c=>c.X.segs[c.d>0?c.i:c.X.segs.length-1-c.i];
// one step of crossing: st 0 going to the kerb, 1 waiting there, 2 walking over
function over(G,p,dt){const c=p.cr,X=c.X,S=seg(c),A=c.d>0?S.a:S.b,B=c.d>0?S.b:S.a,l=hyp(B[0]-A[0],B[1]-A[1])||1,ux=(B[0]-A[0])/l,uz=(B[1]-A[1])/l,o=c.o,a=[A[0]-uz*o,A[1]+ux*o],b=[B[0]-uz*o,B[1]+ux*o];c.face=[ux,uz];c.t+=dt;
  if(c.st===0){if(hyp(a[0]-p.x,a[1]-p.z)<.45){c.st=1;c.t=0;c.look=X.kind==='quiet'?rnd(.2,.7):rnd(.5,1.3)}else{if(c.t>30)leave(p);return{t:a,hold:false,pace:1}}}
  if(c.st===1){const E=S.legs.find(l=>X.kind==='signal'&&(l.e.a===X.n||l.e.b===X.n)&&X.n?.signal),ok=c.t>c.look&&S.legs.every(L=>clear(L,G.cars,G.time,E&&L===E?t=>signalState(X.n,E.e,t):null,0,l-OFF*2));if(ok){c.st=2;c.t=0}else{if(c.t>45&&c.i===0){leave(p);p.xk=X}return{t:a,hold:true,pace:0}}}
  // nobody strolls over a road
  if((p.x-B[0])*ux+(p.z-B[1])*uz>-.35){if(++c.i<X.segs.length){c.st=0;c.t=0;return over(G,p,0)}const E=c.d>0?X.B:X.A,n=X.n;p.cr=null;p.e=E.e;p.sd=E.sd;p.s=E.s;p.xk=X;p.to=null;const to=n&&(E.e.a===n||E.e.b===n)?(E.e.b===n?1:-1):0;p.dir=X.kind==='quiet'?to:to&&Math.random()<.72?to:Math.random()<.5?1:-1;return{t:pave(p.e,p.s+p.dir*1.2,p.sd),hold:false,pace:1}}
  return{t:b,hold:false,pace:Math.max(1,(X.kind==='signal'?1.55:1.38)/p.walk)}}
// gives up a corner he cannot get round: back along the pavement he came from
function back(p){[p.e,p.sd,p.s,p.dir]=p.pe;p.pe=null;p.xk=null}
// gives up crossing: back to the pavement he came from or the one he is nearer to
function leave(p){const X=p.cr.X,q=E=>{const w=pave(E.e,E.s,E.sd);return hyp(w[0]-p.x,w[1]-p.z)},E=q(X.A)<q(X.B)?X.A:X.B;p.cr=null;p.e=E.e;p.sd=E.sd;p.s=E.s;p.xk=X;p.to=null}
export function updatePeds(G,dt){
  const{map:M,col}=G.world,P=G.player,near=P.car?P.car.s:P,E=nearEdges(M,near);
  const place=p=>{for(let i=0;i<14&&E.length;i++){const e=pick(E),sd=Math.random()<.5?1:-1,x=Math.random()<.35&&e.xs?.length?pick(e.xs):null,s=x?clamp(x.s+rnd(-16,16),Math.min(e.a.r+4,e.len/2),Math.max(e.len-e.b.r-4,e.len/2)):rnd(e.a.r+4,e.len-e.b.r-4),q=pave(e,s,sd),d=hyp(q[0]-near.x,q[1]-near.z);if(d<(p.fresh?12:38)||d>125)continue;if(!walkable(M,e,sd))continue;Object.assign(p,{x:q[0],z:q[1],e,sd,s,dir:Math.random()<.5?1:-1,to:null,cr:null,xk:null,pose:'idle',v:0,down:0,fresh:0,wait:0,walk:rnd(1.05,1.6),y:0});p.h=Math.atan2(q[2]*p.dir,q[3]*p.dir);return true}return false};
  claims(G,M);
  for(const p of G.peds){if(p.hurt===2)continue;if(p.self&&!(p.down>0)){p.cr=null;continue}
    if(p.fixed){p.v=0}
    else{const d=hyp(p.x-near.x,p.z-near.z);if(!p.e||d>140){if(G.swap&&(p.e||p.fresh&&Math.random()<.55))G.swap(p);if(!place(p)){p.root.visible=false;continue}p.root.visible=true}}
    if(p.down>0){thrown(p,dt);p.down-=dt;p.kx*=Math.exp(-3*dt);p.kz*=Math.exp(-3*dt);p.x+=p.kx*dt;p.z+=p.kz*dt;col.resolve(p,.35);p.pose=p.down>.4?'fall':'idle';p.cr=null;if(p.down<=0&&P!==p){tell(G,p,'up',3);p.wait=3.2}p.animate(dt,0,G.time);p.sync();continue}
    react(G,p,dt,near,P);
    if(p.act2?.k==='run'&&!p.fixed){p.cr=null;p.v=damp(p.v,3.6,6,dt);p.x+=p.act2.x*p.v*dt;p.z+=p.act2.z*p.v*dt;p.h+=angDiff(Math.atan2(p.act2.x,p.act2.z),p.h)*Math.min(1,dt*8);col.resolve(p,.35);p.pose='idle';p.to=null;const q=pave(p.e,p.s,p.sd);p.to=q;p.animate(dt,p.v,G.time);p.sync();continue}
    // danger check
    let dodge=null;for(const c of G.cars){const v=hyp(c.s.vx,c.s.vz);if(v<3)continue;const dx=p.x-c.s.x,dz=p.z-c.s.z,d=hyp(dx,dz);if(d>13)continue;const f=(dx*c.s.vx+dz*c.s.vz)/v,l=(-dx*c.s.vz+dz*c.s.vx)/v;if(f>-1&&f<v*1.1+3&&Math.abs(l)<2.4&&!(p.cr&&c.yx&&c.yx.X===p.cr.X&&v*v/(2*Math.max(.2,f-1))<6.5))dodge=[(l>0?-1:1)*c.s.vz/v,(l>0?1:-1)*c.s.vx/v]}
    if(dodge&&!p.fixed){p.v=damp(p.v,5,8,dt);p.x+=dodge[0]*p.v*dt;p.z+=dodge[1]*p.v*dt;p.h+=angDiff(Math.atan2(dodge[0],dodge[1]),p.h)*Math.min(1,dt*10);col.resolve(p,.35);if((p.rt||0)<G.time){tell(G,p,'near');p.rt=G.time+7}p.scare=1.5;p.pose='idle';p.animate(dt,p.v,G.time);p.sync();continue}
    if(p.talk>0){p.talk-=dt;p.v=0;p.h+=angDiff(Math.atan2(P.x-p.x,P.z-p.z),p.h)*Math.min(1,dt*6);p.pose='talk';if(p.talk<=0)p.pose=p.base||'idle';p.animate(dt,0,G.time);p.sync();continue}
    if(p.fixed){p.animate(dt,0,G.time);p.sync();continue}
    if(p.wait>0){p.wait-=dt;p.v=damp(p.v,0,6,dt);if(p.act2){const s=p.act2.at||(P.car?P.car.s:P);p.h+=angDiff(Math.atan2(s.x-p.x,s.z-p.z),p.h)*Math.min(1,dt*4.5)}}
    else{let t=p.to,far=null,hold=false,brisk=1;if(p.cr){const w=over(G,p,dt);t=w.t;hold=w.hold;brisk=w.pace;p.to=null}
      if(!p.cr&&!t){const on=pave(p.e,p.s,p.sd);const ahead=((p.x-on[0])*on[2]+(p.z-on[1])*on[3])*p.dir,s0=p.s;if(ahead>-2.2)p.s+=p.dir*(p.walk*dt+Math.max(0,ahead));
        // passing a crossing: over to the other side, or straight on
        if(p.e.xs)for(const q of p.e.xs){if(q.X===p.xk||(q.s-s0)*(q.s-p.s)>0)continue;p.xk=q.X;const A=q.X.A.e===p.e&&q.X.A.sd===p.sd,B=q.X.B.e===p.e&&q.X.B.sd===p.sd;if(!A&&!B)continue;const X=q.X,k=X.n&&(p.dir>0?p.e.b:p.e.a)!==X.n?.68:X.kind==='signal'?.4:.36;if(Math.random()<k)p.cr={X,d:A?1:-1,i:0,st:0,t:0,o:rnd(-.8,.8)}}
        if(!p.cr){const lo=Math.min(p.e.a.r+2,p.e.len*.45),hi=p.e.len-Math.min(p.e.b.r+2,p.e.len*.45);if(p.s<lo&&p.dir<0||p.s>hi&&p.dir>0){const n=p.dir<0?p.e.a:p.e.b,k=corner(M,p.e,n,p.sd);p.xk=null;
          if(!k||!k.ok){p.dir*=-1;p.s=clamp(p.s,lo,hi);if(Math.random()<.3)p.wait=rnd(1,4)}
          else{// round the corner; or, across a quiet lane that has no crossing, straight over its mouth
            const f=k.e,e=n.edges.length>2&&k.turn>.6&&k.turn<2.6&&Math.random()<.6?quiet(M,f,n):null;p.pe=[p.e,p.sd,clamp(p.s,lo,hi),-p.dir];p.e=f;p.sd=k.sd;p.dir=k.dir;p.s=start(f,n);const q=pave(f,p.s,p.sd);if(e){p.cr={X:e,d:p.sd<0?1:-1,i:0,st:0,t:0,o:0}}else if(hyp(q[0]-p.x,q[1]-p.z)>1.2)p.to=q}}}
        if(p.cr){const w=over(G,p,0);t=w.t;hold=w.hold}else t=p.to||pave(p.e,p.s+p.dir*1.2,p.sd);// the place he looks at must itself be free
        if(!p.to&&!p.cr)for(let f=3.4;f<16;f+=1.1){const s=p.s+p.dir*f;far=pave(p.e,clamp(s,0,p.e.len),p.sd);if(s<0||s>p.e.len||!G.cars.some(c=>within(c,far[0],far[1])))break}}
      const mid=p.cr?.st===2,w=hold||p.cr&&!mid&&hyp(t[0]-p.x,t[1]-p.z)<.8?null:aside(p,far||t,G.cars,(x,z)=>{const q={x,z};col.resolve(q,.28);return hyp(q.x-x,q.z-z)>.16?Infinity:G.world.surf.at(x,z)===1?1.6:0});let pace=hold?0:p.walk*(G.world.rain>.4?1.7:1)*brisk;
      if(w){const c=w.c;p.av.t+=dt;
        // he sees it, slows, looks at the driver, then goes round
        if(w.near<2.6&&!mid)pace*=.8;if(!mid&&(p.seen||0)<G.time&&w.near<1.5){p.seen=G.time+12;p.wait=w.moving?.9:rnd(.35,.8);if((c===P.car||c.driver&&c.mode!=='parked')&&(p.rt||0)<G.time&&Math.random()<.6){tell(G,p,'block');p.rt=G.time+9}}
        if(w.moving&&w.near<1.1)pace=0;if(w.at)t=w.at;else if(w.near<1.4){if(p.cr)leave(p);else if(p.to&&p.pe)back(p);else p.dir*=-1;p.to=null;p.av=null;p.wait=rnd(.5,1);t=[p.x,p.z]}}
      const dx=t[0]-p.x,dz=t[1]-p.z,d=hyp(dx,dz);if(p.to&&hyp(p.to[0]-p.x,p.to[1]-p.z)<1){p.to=null;p.pe=null}if(hold){const f=p.cr?.face;if(f)p.h+=angDiff(Math.atan2(f[0],f[1]),p.h)*Math.min(1,dt*5);p.look=damp(p.look||0,Math.sin(G.time*1.1+p.x)*.9,4,dt)}else if(d>.05){const e=pass(p,P.car?G.peds:[...G.peds,P],Math.atan2(dx,dz)),ux=dx/d+e[0]*.8,uz=dz/d+e[1]*.8,n=hyp(ux,uz)||1,k=Math.min(p.v*dt,Math.max(d,.02));p.x+=ux/n*k;p.z+=uz/n*k;p.h+=angDiff(Math.atan2(ux,uz),p.h)*Math.min(1,dt*6)}p.v=damp(p.v,pace,5,dt);col.resolve(p,.3);
      // held up by something he cannot pass: he thinks again and goes back the other way
      {const m=hyp(p.x-(p.lx??p.x),p.z-(p.lz??p.z));p.lx=p.x;p.lz=p.z;p.held=p.v>.4&&m<p.v*dt*.3?(p.held||0)+dt:Math.max(0,(p.held||0)-dt*2);if(p.held>1.1){p.held=0;if(p.cr)leave(p);else if(p.to&&p.pe)back(p);else p.dir*=-1;p.to=null;p.av=null;p.seen=G.time+8;p.s=clamp(p.s+p.dir*1.5,0,p.e.len);p.wait=rnd(.4,1)}}
      if(!w&&!p.cr&&Math.random()<dt*.02){p.idler=[null,'phone',p.fem?null:'text',null,'think'][Math.random()*5|0];p.wait=p.idler?rnd(6,13):rnd(2,5)}}
    p.y=G.world.surf.at(p.x,p.z)===2?.17:p.cr?.st===2&&p.cr.X.kind==='hump'&&hyp((p.x-p.cr.X.legs[0].x)*p.cr.X.legs[0].dx+(p.z-p.cr.X.legs[0].z)*p.cr.X.legs[0].dz,0)<1?.1:.04;p.pose=p.act2&&p.v<.6&&(p.act2.k==='wave'||p.act2.k==='film')?p.act2.k:p.wait>.6&&p.v<.2&&p.idler&&!p.act2?p.idler:'idle';p.animate(dt,p.v,G.time);p.sync();
  }
}
export const chat=p=>p.line||p.lines&&Math.random()<.8&&pick(p.lines)||pick(LINES);
