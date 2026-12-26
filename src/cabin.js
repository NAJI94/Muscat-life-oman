// The fitted cabins themselves: see cabfit.js for who gets which.
import * as THREE from 'three';
import {maps} from './cabfit.js';
import {url} from './realcars.js';
let data=null;
export function cabins(){return data??=fetch(url('cabins')).then(r=>{if(!r.ok)throw new Error('cabins');return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o={};for(const k in H){const h=H[k],a=4+n+h.at;o[k]={p:new Int16Array(b,a,h.n*3),i:new Uint16Array(b,a+h.n*6,h.i),n:new Int8Array(b,a+h.n*6+h.i*2,h.n*3)};if(CABIN.light)o[k]=thin(o[k])}return o}).catch(e=>{data=null;throw e})}
// charcoal, sand, grey, saddle
const TONES=[[.03,.03,.033],[.30,.23,.16],[.12,.12,.125],[.16,.075,.035]];
export function buildCabin(D,kind,t){const d=D[kind],q=maps(kind,t),n=d.p.length/3,P=new Float32Array(n*3+24),N=new Float32Array(n*3+24),C=new Float32Array(n*3+24).fill(.012),c=TONES[Math.round(t.L*100+t.W*10)%TONES.length],f=q.f;
  for(let i=0;i<n;i++){const x=d.p[i*3]/4000,y=d.p[i*3+1]/4000,z=d.p[i*3+2]/4000;P[i*3]=q.x(x);P[i*3+1]=q.y(y);P[i*3+2]=Math.max(q.z(z),(t.D??t.C)+.08);for(let j=0;j<3;j++)N[i*3+j]=d.n[i*3+j]/127;
    const dash=z>f.seat[2]+.22&&y>f.seat[1]+.1,door=Math.abs(x)>f.W*.35,low=y<f.sill+.12,k=dash||low?[.022,.022,.025]:door&&y>f.belt-.2?[.03,.03,.033]:c;for(let j=0;j<3;j++)C[i*3+j]=k[j]*(door&&k===c?.7:1)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  // a dark board on either side of the footwell: gaps between wing and door show darkness, not shoes
  const X=t.W*(t.fix?.open?.3:.43),y0=t.sill+.02,y1=t.belt-.12,z1=Math.min((t.fix?.A??t.A)-.04,(t.zf??9)-t.wr-.05),z0=z1-.95,I=new Uint16Array(d.i.length+12);I.set(d.i);[-1,1].forEach((m,k)=>{const v=n+k*4;[[y0,z0],[y1,z0],[y1,z1],[y0,z1]].forEach(([y,z],j)=>{P.set([m*X,y,z],(v+j)*3);N.set([m,0,0],(v+j)*3)});I.set([v,v+1,v+2,v,v+2,v+3],d.i.length+k*6)});g.setIndex(new THREE.BufferAttribute(I,1));if(!t.fix?.wall)return g;const A=t.fix.A-.03,w=t.W*.44,b=new THREE.BoxGeometry(w*2,t.fix.belt-t.sill-.1,.02).translate(0,(t.fix.belt+t.sill)/2-.04,A);return merge([g,tint(b,.012)])}

/** parts of the cabin that came unpainted (white) or as chrome: made charcoal, and the chrome ones moved to the dull material */
export function dull(G,t0){const t=t0.fix?{...t0,...t0.fix}:t0;const A=t.A,at=(p,v,dz)=>{const x=Math.abs(p.getX(v)),y=p.getY(v),z=p.getZ(v);return z<A+(y<t.belt+.05?dz:-.12)&&z>Math.min(t.C,t0.C)+.05&&y>t.sill+.12&&y<t.roof-.12&&x<t.W*(y<t.belt?.45:.41-.11*(y-t.belt)/(t.roof-t.belt))};
  const V=[];for(const k of['ndet','nchr']){const g=G[k];if(!g?.index)continue;const p=g.attributes.position,c=g.attributes.color,n=g.attributes.normal,x=g.index.array,keep=[];let hit=0;
    for(let i=0;i<x.length;i+=3){const a=x[i],b=x[i+1],d=x[i+2],dz=k==='ndet'?t.fix?.dz||.1:.08,inn=at(p,a,dz)&&at(p,b,dz)&&at(p,d,dz);if(!inn){keep.push(a,b,d);continue}const hi=Math.max(c.getX(a),c.getY(a),c.getZ(a)),l=hi>.3&&t.high?1:c.getX(a)*.3+c.getY(a)*.59+c.getZ(a)*.11;if(k==='ndet'&&l<.25){keep.push(a,b,d);continue}hit++;for(const v of[a,b,d])V.push(p.getX(v),p.getY(v),p.getZ(v),n.getX(v),n.getY(v),n.getZ(v))}
    if(hit)g.setIndex(new THREE.BufferAttribute(new x.constructor(keep),1))}
  if(!V.length)return;const o=G.nint,n0=o?.attributes.position.count||0,m=V.length/6,P=new Float32Array((n0+m)*3),N=P.slice(),C=P.slice(),I=o?[...o.index.array]:[],q=o?.attributes;
  for(let i=0;i<n0;i++)for(const[k,D]of[['position',P],['normal',N],['color',C]])for(let j=0;j<3;j++)D[i*3+j]=q[k]?q[k][['getX','getY','getZ'][j]](i):.05;
  for(let i=0;i<m;i++){const c=V[i*6+1]>t.belt-.12&&V[i*6+2]>A-.6?.028:.085;for(let j=0;j<3;j++){P[(n0+i)*3+j]=V[i*6+j];N[(n0+i)*3+j]=V[i*6+3+j];C[(n0+i)*3+j]=c}I.push(n0+i)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(n0+m>65535?new Uint32Array(I):new Uint16Array(I),1));G.nint=g}

/** windows that were modelled as plain black panels become glass */
export function glaze(G,t){for(const q of['n','f']){const d=G[q+'det'],w=G[q+'glass'];if(!d?.index)continue;const p=d.attributes.position,n=d.attributes.normal,c=d.attributes.color,x=d.index.array,keep=[],V=[];
    const A=t.A+.12,D=(t.D??t.C)-.12,half=y=>t.W*(.47-.13*(y-t.belt)/(t.roof-t.belt));
    for(let i=0;i<x.length;i+=3){const k=[x[i],x[i+1],x[i+2]],ok=k.every(v=>{const y=p.getY(v),z=p.getZ(v),X=Math.abs(p.getX(v));if((t.fix.glaze===1?c.getX(v)>.045:Math.abs(c.getX(v)-t.fix.glaze)>.02)||y<t.belt-.1||y>t.roof-.03||z>A||z<D)return false;const side=X>half(y)-.1,front=z>t.B-.05&&n.getZ(v)>.25,back=z<t.C+.1&&n.getZ(v)<-.12;return side||front||back});if(ok)for(const v of k)V.push(p.getX(v),p.getY(v),p.getZ(v),n.getX(v),n.getY(v),n.getZ(v));else keep.push(...k)}
    if(!V.length)continue;d.setIndex(new THREE.BufferAttribute(new x.constructor(keep),1));const o=w?.attributes,n0=o?.position.count||0,m=V.length/6,P=new Float32Array((n0+m)*3),N=P.slice(),C=P.slice().fill(1),I=w?.index?[...w.index.array]:[],get=['getX','getY','getZ'];
    for(let i=0;i<n0;i++)for(let j=0;j<3;j++){P[i*3+j]=o.position[get[j]](i);N[i*3+j]=o.normal[get[j]](i);if(o.color)C[i*3+j]=o.color[get[j]](i)}
    for(let i=0;i<m;i++){for(let j=0;j<3;j++){P[(n0+i)*3+j]=V[i*6+j];N[(n0+i)*3+j]=V[i*6+3+j]}I.push(n0+i)}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(n0+m>65535?new Uint32Array(I):new Uint16Array(I),1));G[q+'glass']=g}}
/** a lighter copy of the cabins for weak devices: points of one small cell that face the same way become one */
export function thin(d,cell=.05){const M=new Map,to=[],P=[],N=[],k=cell*4000;for(let i=0;i<d.p.length/3;i++){const a=d.n[i*3],b=d.n[i*3+1],c=d.n[i*3+2],A=Math.abs(a),B=Math.abs(b),C=Math.abs(c),f=A>B&&A>C?a>0?0:1:B>C?b>0?2:3:c>0?4:5,q=[0,1,2].map(j=>Math.round(d.p[i*3+j]/k)).join()+','+f;let v=M.get(q);if(v===undefined){M.set(q,v=P.length/3);P.push(d.p[i*3],d.p[i*3+1],d.p[i*3+2]);N.push(a,b,c)}to[i]=v}
  const I=[],seen=new Set;for(let i=0;i<d.i.length;i+=3){const a=to[d.i[i]],b=to[d.i[i+1]],c=to[d.i[i+2]];if(a===b||b===c||a===c)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);I.push(a,b,c)}
  return{p:new Int16Array(P),n:new Int8Array(N),i:new Uint16Array(I)}}
export const CABIN={light:false};

/** panels laid right behind the window panes, so that nothing shows through, are taken out */
export function bare(G,t){const g=G.nglass;if(!g?.index)return;const p=g.attributes.position,x=g.index.array,S=.25,grid=new Map,T=[];
  for(let i=0;i<x.length;i+=3){const v=[0,1,2].map(j=>new THREE.Vector3(p.getX(x[i+j]),p.getY(x[i+j]),p.getZ(x[i+j]))),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(n.lengthSq()<1e-9)continue;n.normalize();const q=T.push({v,n})-1,lo=k=>Math.floor((Math.min(v[0][k],v[1][k],v[2][k])-(t.fix.bare===2?.32:.12))/S),hi=k=>Math.floor((Math.max(v[0][k],v[1][k],v[2][k])+(t.fix.bare===2?.32:.12))/S);for(let a=lo('x');a<=hi('x');a++)for(let b=lo('y');b<=hi('y');b++)for(let c=lo('z');c<=hi('z');c++){const k=a+','+b+','+c;(grid.get(k)||grid.set(k,[]).get(k)).push(q)}}
  const tri=new THREE.Triangle,at=new THREE.Vector3,loose=t.fix.bare===1,W0=t.fix.wallAt,off=loose?.1:.045,near=c=>(grid.get([c.x,c.y,c.z].map(v=>Math.floor(v/S)).join())||[]).some(q=>{const{v,n}=T[q];if(Math.abs(at.copy(c).sub(v[0]).dot(n))> off)return false;tri.set(v[0],v[1],v[2]);return tri.closestPointToPoint(c,at).distanceTo(c)<.05});
  let cut=0;for(const k of['npaint','ndet','fpaint','fdet']){const h=G[k];if(!h?.index)continue;const P=h.attributes.position,y=h.index.array,keep=[],c=new THREE.Vector3;for(let i=0;i<y.length;i+=3){const W=[0,1,2].map(j=>new THREE.Vector3(P.getX(y[i+j]),P.getY(y[i+j]),P.getZ(y[i+j])));const low=Math.min(W[0].y,W[1].y,W[2].y);if(W0&&W.every(w=>w.z>W0[0]&&w.z<W0[1]&&Math.abs(w.x)<1.02)){cut++;continue}if(low>t.belt-.42&&(loose?[[1,1,1],[1,1,0],[0,1,1],[1,0,1]]:[[1,1,1]]).some(q=>{const n=q[0]+q[1]+q[2];c.set(0,0,0);q.forEach((w,j)=>w&&c.add(W[j]));c.divideScalar(n);return c.y>t.belt-.2&&near(c)}))cut++;else keep.push(y[i],y[i+1],y[i+2])}h.setIndex(new THREE.BufferAttribute(new y.constructor(keep),1))}return cut}
/** loud colours left over from the workshop of the model's author */
export function calm(G,[r,g,b]){for(const k of['ndet','fdet']){const c=G[k]?.attributes.color;if(!c)continue;for(let i=0;i<c.count;i++){const x=c.getX(i),y=c.getY(i),z=c.getZ(i);if(Math.max(x,y,z)-Math.min(x,y,z)>.14)c.setXYZ(i,r,g,b)}c.needsUpdate=true}}

const tint=(g,v)=>{const c=new Float32Array(g.attributes.position.count*3).fill(v);g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');return g};
function merge(L){const n=L.reduce((a,g)=>a+g.attributes.position.count,0),o=new THREE.BufferGeometry,I=[];for(const k of['position','normal','color']){const a=new Float32Array(n*3);let p=0;for(const g of L){const q=g.attributes[k];for(let i=0;i<q.count;i++){a[p++]=q.getX(i);a[p++]=q.getY(i);a[p++]=q.getZ(i)}}o.setAttribute(k,new THREE.BufferAttribute(a,3))}let at=0;for(const g of L){for(const i of g.index.array)I.push(i+at);at+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));return o}
/** a lorry whose maker left out the wheel or the seat: a plain one of each where the driver sits */
export function add(G,t){const[x,y,z]=t.seat,m=new THREE.Matrix4,L=G.nint?[G.nint]:[],W=new THREE.Matrix4().makeRotationX(-.95).setPosition(x,y+.17,z+.47),put=(g,v,q)=>L.push(tint(g.applyMatrix4(q),v));
  put(new THREE.TorusGeometry(.2,.016,8,28),.02,W);for(const a of[0,2.1,4.2])put(new THREE.BoxGeometry(.19,.03,.014),.03,m.makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(.1,0,0)).premultiply(W).clone());put(new THREE.CylinderGeometry(.03,.045,.5,10),.02,new THREE.Matrix4().makeRotationX(.62).setPosition(x,y-.04,z+.62));
  const box=(w,h,d,r)=>{const s=new THREE.Shape,a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(s,{depth:d-.06,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:5});g.translate(0,0,-(d-.06)/2);const n=g.attributes.position.count;g.setIndex([...Array(n).keys()]);return g};
  for(const s of[x,-x]){put(box(.5,.62,.16,.08),.035,new THREE.Matrix4().makeRotationX(-.14).setPosition(s,y+.26,z-.27));put(box(.28,.2,.11,.06),.035,new THREE.Matrix4().makeTranslation(s,y+.72,z-.33));put(box(.5,.5,.15,.07),.035,new THREE.Matrix4().makeRotationX(Math.PI/2-.06).setPosition(s,y-.17,z+.05))}
  G.nint=merge(L)}

/** seats and dashboards given in pure white or pure red glow behind the glass: brought down to the brightness of leather */
export function soften(G){for(const k of['nint','fint']){const c=G[k]?.attributes.color;if(!c)continue;for(let i=0;i<c.count;i++){const x=c.getX(i),y=c.getY(i),z=c.getZ(i),m=Math.max(x,y,z);if(m>.34){const f=(.34+(m-.34)*.12)/m;c.setXYZ(i,x*f,y*f,z*f)}}c.needsUpdate=true}}

/** the fitted cabin next to what the model already had inside (a soft top, roll bars) */
export const join=(a,b)=>a?.index&&a.attributes.color&&a.attributes.normal?merge([a,b]):b;
