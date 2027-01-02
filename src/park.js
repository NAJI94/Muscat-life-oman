// Driving in and out of a yard the way a person does it: the back wheels never slide, the wheel turns only as far as it goes, and where
// one swing is not enough the car backs up and tries again. A way is a list of points of the middle of the back axle with the heading there.
import {clamp,hyp,angDiff} from './util.js';
const TAU=Math.PI*2,mod=a=>((a%TAU)+TAU)%TAU;
/** how sharply a car can turn (1/metres at the back axle): the front wheels reach some 33 degrees */
export const bendOf=t=>Math.tan(.58)/(t.wb||t.L*.58);
/** shortest way forward between two poses made of arcs and a straight piece: [[bend, length], ...], or null */
export function arcs(a,b,k){const R=1/k,dx=(b.x-a.x)/R,dz=(b.z-a.z)/R,D=hyp(dx,dz),th=Math.atan2(dx,dz),A=mod(a.h-th),B=mod(b.h-th),sa=Math.sin(A),sb=Math.sin(B),ca=Math.cos(A),cb=Math.cos(B),cab=Math.cos(A-B),W=[];
  {const p=2+D*D-2*cab+2*D*(sa-sb);if(p>=0){const t=Math.atan2(cb-ca,D+sa-sb);W.push([1,mod(t-A),0,Math.sqrt(p),1,mod(B-t)])}}
  {const p=2+D*D-2*cab+2*D*(sb-sa);if(p>=0){const t=Math.atan2(ca-cb,D-sa+sb);W.push([-1,mod(A-t),0,Math.sqrt(p),-1,mod(t-B)])}}
  {const p=-2+D*D+2*cab+2*D*(sa+sb);if(p>=0){const q=Math.sqrt(p),t=Math.atan2(-ca-cb,D+sa+sb)-Math.atan2(-2,q);W.push([1,mod(t-A),0,q,-1,mod(t-B)])}}
  {const p=D*D-2+2*cab-2*D*(sa+sb);if(p>=0){const q=Math.sqrt(p),t=Math.atan2(ca+cb,D-sa-sb)-Math.atan2(2,q);W.push([-1,mod(A-t),0,q,1,mod(B-t)])}}
  let best=null,bl=1e9;for(const w of W){const l=w[1]+w[3]+w[5];if(l<bl){bl=l;best=w}}return best&&{len:bl*R,turn:best[1]+best[5],p:[[best[0]*k,best[1]*R],[0,best[3]*R],[best[4]*k,best[5]*R]]}}
/** d metres along a bend k from a pose; d < 0 goes backwards */
export const roll=(q,k,d)=>{const h=q.h+k*d;if(Math.abs(k)<1e-5)return{x:q.x+Math.sin(q.h)*d,z:q.z+Math.cos(q.h)*d,h};return{x:q.x+(Math.cos(q.h)-Math.cos(h))/k,z:q.z+(Math.sin(h)-Math.sin(q.h))/k,h}};
/** a: pose of the back axle now; b: where it is to stand (null: any of via is the end); via: poses in front of the gate, any will do; hit(q) says whether the car touches something there.
    Gives points {x,z,h,k,g} (bend, gear) every 20 cm, or null */
export function* seek(a,b,via,t,hit,max=8000){const K=bendOf(t),ST=.2,ok=new Map,free=q=>{const key=Math.round(q.x*5)+','+Math.round(q.z*5)+','+Math.round(mod(q.h)*14);let v=ok.get(key);if(v===undefined){v=!hit(q);ok.set(key,v)}return v},
    trace=(q,P,g=1)=>{const o=[];for(const[k,l]of P){const n=Math.max(1,Math.ceil(l/ST));if(l<.01)continue;for(let i=1;i<=n;i++){const e=roll(q,k,g*l*i/n);o.push({...e,k,g})}q=roll(q,k,g*l)}return o},
    // straight on through the gate, from each of the poses before it
    gates=via.map(v=>{const d=b?hyp(b.x-v.x,b.z-v.z):0,T=d?trace(v,[[0,d]]):[];return free(v)&&T.every(free)?{v,T,d}:null}).filter(Boolean);if(!gates.length)return null;
  const shot=(q,lim)=>{let best=null;for(const e of gates)for(const k of[K*.72,K]){const w=arcs(q,e.v,k);if(!w||w.turn>Math.PI*1.15||w.len+e.d>lim||best&&w.len+e.d>=best.l)continue;const T=trace(q,w.p);if(T.every(free)){best={l:w.len+e.d,T:[...T,...e.T]};break}}return best};
  const s0=shot(a,1e9);const e0=b||via[0];if(s0&&s0.l<hyp(e0.x-a.x,e0.z-a.z)*1.5+6)return[{...a,k:0,g:1},...s0.T];
  // otherwise a search over short moves, forward and back
  const mid=gates[0].v,H=q=>{let m=1e9;for(const e of gates)m=Math.min(m,Math.max(hyp(q.x-e.v.x,q.z-e.v.z),Math.abs(angDiff(e.v.h,q.h))/K)+e.d);return m},key=(q,g)=>Math.round(q.x*1.6)+','+Math.round(q.z*1.6)+','+Math.round(mod(q.h)*24/TAU)+','+g,heap=[],
    push=n=>{let i=heap.push(n)-1;while(i){const p=i-1>>1;if(heap[p].f<=heap[i].f)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[i].f<=heap[c].f)break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return r},seen=new Map;
  let best=s0?{f:s0.l+4,n:null,T:s0.T}:null;push({q:a,g:0,k:0,c:0,f:H(a),p:null});
  for(let it=0;it<max&&heap.length;it++){const n=pop();if(best&&n.f>=best.f)break;if(it%24===23)yield;const kk=key(n.q,n.g);if((seen.get(kk)??1e9)<=n.c)continue;seen.set(kk,n.c);
    if(it%2===0||n.g<0){const s=shot(n.q,(best?.f??1e9)-n.c-(n.g<0?2.5:0));if(s){const f=n.c+s.l+(n.g<0?2.5:0);if(!best||f<best.f)best={f,n,T:s.T}}}
    for(const g of[1,-1])for(const k of[-K,-K/2,0,K/2,K]){const L=.8,T=trace(n.q,[[k,L]],g),e=T[T.length-1];if(hyp(e.x-mid.x,e.z-mid.z)>17||!T.every(free))continue;const c=n.c+L*(g<0?1.25:1)+(n.g&&g!==n.g?2.5:0)+Math.abs(k-n.k)/K*.12+(Math.abs(k)/K)*.06;if((seen.get(key(e,g))??1e9)<=c)continue;push({q:e,g,k,c,f:c+H(e),p:n,T})}}
  if(!best)return null;const o=[];for(let n=best.n;n&&n.p;n=n.p)o.unshift(...n.T);return[{...a,k:0,g:(o[0]||best.T[0]).g},...o,...best.T]}
/** the same in one go */
export const plan=(...o)=>{const j=seek(...o);for(;;){const q=j.next();if(q.done)return q.value}};
/** the same way driven from its end to its start */
export const undo=P=>P.map((q,i)=>({x:q.x,z:q.z,h:q.h,k:(P[i+1]||q).k,g:-(P[i+1]||q).g})).reverse().map((q,i,L)=>i?{...q}:{...q,g:(L[1]||q).g,k:(L[1]||q).k});
/** something to drive along: places by distance, where the gear changes, and how the wheel stands (eased in and out over a metre) */
export function track(P){const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+hyp(P[i].x-P[i-1].x,P[i].z-P[i-1].z));const stops=[];for(let i=1;i<P.length-1;i++)if(P[i].g!==P[i+1].g)stops.push(cum[i]);const len=cum[cum.length-1];stops.push(len);
  const idx=d=>{let a=0,b=cum.length-1;while(b-a>1){const m=a+b>>1;if(cum[m]<=d)a=m;else b=m}return a};
  return{P,cum,len,stops,at(d){d=clamp(d,0,len);const i=idx(d),a=P[i],b=P[Math.min(i+1,P.length-1)],t=clamp((d-cum[i])/((cum[i+1]??cum[i])-cum[i]||1),0,1);return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,h:a.h+angDiff(b.h,a.h)*t,k:b.k,g:b.g}},
    // the end of the stretch in this gear
    stop(d){for(const s of stops)if(s>d+.02)return s;return len},
    // bend felt at a place, averaged over the last and next half metre of the same stretch
    bend(d){const e=this.stop(d);let s=0;for(let i=-2;i<=2;i++)s+=this.at(clamp(d+.05+i*.22,0,e-.01)).k;return s/5}}}
