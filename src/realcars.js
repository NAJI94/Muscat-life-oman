// Real cars from licensed 3D models (Creative Commons Attribution; makers and authors listed in public/licenses.txt),
// reduced by scripts/models/cars.py and fetched the first time one of them is about to be drawn.
import {draw,fresh,turnPool} from './pool.js';
export {setPool} from './pool.js';
import * as THREE from 'three';
import {CARS} from './cars.js';
import {SPLIT,loadSplit} from './rgba.js';
export const CARPIC={k:1};
import {bakeLamp,bakeWheel} from './finish.js';
import {fixWheel} from './wheelfix.js';
let FILES=null;try{FILES=import.meta.glob('./assets/cars/*.bin',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>FILES?FILES[`./assets/cars/${n}.bin`]:new URL(`./assets/cars/${n}.bin`,import.meta.url).href;
let PICS=null;try{PICS=import.meta.glob('./assets/cars/*.webp',{eager:true,query:'?url',import:'default'})}catch{}
const pic=n=>(SPLIT.has(n)?loadSplit(PICS?PICS[`./assets/cars/${n}.s.webp`]:new URL(`./assets/cars/${n}.s.webp`,import.meta.url).href,CARPIC.k):new THREE.TextureLoader().loadAsync(PICS?PICS[`./assets/cars/${n}.webp`]:new URL(`./assets/cars/${n}.webp`,import.meta.url).href)).then(t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});
// a painted body that also wears a picture: the chosen colour goes only where the picture is marked as paint (its alpha)
export function pictured(m,tex){if(!tex)return m;const o=m.onBeforeCompile,k=m.customProgramCacheKey?.()||'';m.map=tex;m.onBeforeCompile=(h,r)=>{o?.call(m,h,r);h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(tx.rgb,tx.rgb*diffuseColor.rgb,tx.a);\n#ifdef HAS_AP\naP=tx.a;\n#endif')};m.customProgramCacheKey=()=>'pic'+k;return m}
// bright trim that the model keeps with its lamps, but that is no lamp: [front, rear], across, up, along
const UNLIT={w211:[x=>x<.42],innova:[(x,y)=>y<.72],a4n:[x=>x<.26,x=>x<.24],xc60:[x=>x<.24]};
const lin=new Uint16Array(256);for(let i=0;i<256;i++){const c=i/255;lin[i]=(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)*65535+.5}
async function load(id){const r=await fetch(url(id));if(!r.ok)throw new Error(id);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,G={},S=h.s||3.2;
  for(const k in h.g){const[nv,ni,p,q,c,i,big,uv]=h.g[k],g=new THREE.BufferGeometry,P=new Int16Array(b,o+p,nv*3),N=new Int8Array(b,o+q,nv*3),C=new Uint8Array(b,o+c,nv*3),a=new Float32Array(nv*3),col=new Uint16Array(nv*4),nn=new Int8Array(nv*4);for(let j=0;j<nv*3;j++)a[j]=P[j]/32767*S;for(let j=0,q=0,w=0;j<nv;j++,q+=3,w+=4)for(let e=0;e<3;e++){col[w+e]=lin[C[q+e]];nn[w+e]=N[q+e]}
    let ix=big?new Uint32Array(b,o+i,ni).slice():new Uint16Array(b,o+i,ni).slice(),F={a,nn,col,ix};if(/wheel/.test(k)&&uv===undefined)F=fixWheel(id,h.wr,a,nn,col,ix);g.setAttribute('position',new THREE.BufferAttribute(F.a,3));g.setAttribute('normal',new THREE.BufferAttribute(F.nn,4,true));g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(F.col,4),3,0,true));if(uv!==undefined)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b,o+uv,nv*2),2));g.setIndex(new THREE.BufferAttribute(F.ix,1));g.computeBoundingSphere();if(/wheel/.test(k))bakeWheel(g);G[k]=g}
  // foreign number plates, lettering and grilles that were painted as lamps in the original file
  const cut={rav4:[/front/,(x,y)=>x<.5||y<.6],odyssey:[/front/,(x,y)=>x<.42||y<.6],compass:[/front/,(x,y)=>x<.42],fire:[/front/,(x,y)=>y>1.35],crv17:[/det/,(x,y,z,c)=>x<.27&&(z<-2.2?y>.67&&y<.83:z>2.1&&y>.42&&y<.63&&c>.05)],evan:[/det|chr|front|int/,(x,y,z,c,b)=>x<.34&&z<-2.3&&y>.4&&y<.6&&b>c+.05]}[id];
  if(cut)for(const k in G)if(cut[0].test(k)){const g=G[k],a=g.attributes.position.array,q=g.attributes.color,ix=g.index.array,o=[];for(let i=0;i<ix.length;i+=3){const c=[ix[i],ix[i+1],ix[i+2]],m=e=>(a[c[0]*3+e]+a[c[1]*3+e]+a[c[2]*3+e])/3;if(!cut[1](Math.abs(m(0)),m(1),m(2),q?q.getX(c[0]):0,q?q.getZ(c[0]):0))o.push(...c)}g.setIndex(new THREE.BufferAttribute(new ix.constructor(o),1))}
  if(id==='a1'||id==='vario')for(const k of['ndet','fdet']){const g=G[k],y=g.attributes.position,x=g.index.array,o=[];for(let i=0;i<x.length;i+=3)if(Math.max(y.getY(x[i]),y.getY(x[i+1]),y.getY(x[i+2]))>.012)o.push(x[i],x[i+1],x[i+2]);g.setIndex(new THREE.BufferAttribute(new x.constructor(o),1))}// the black sheet these two stood on
  const off=UNLIT[id];for(const k in G)if(/front|rear/.test(k))bakeLamp(G[k],G[k.replace(/front|rear/,'paint')]||G.npaint,/rear/.test(k),off&&(/rear/.test(k)?off[1]:off[0]));
  if(h.img)G.tex=await pic(id);return{h,G}}
// one download per model, however many kinds of car wear it
// the outer door hinges of these two came out white: they are black iron
const hinges=G=>{for(const k of['nint','fint','ndet','fdet']){const g=G[k],c=g?.attributes.color,q=g?.attributes.position;if(!c)continue;for(let i=0;i<c.count;i++)if(Math.abs(q.getX(i))>.7&&q.getY(i)<1.25&&Math.min(c.getX(i),c.getY(i),c.getZ(i))>.6)c.setXYZ(i,.03,.03,.032);c.needsUpdate=true}};
// this one's wheel arches were lined in white
const arches=(G,h)=>{for(const k of['ndet','fdet']){const q=G[k]?.attributes.position,c=G[k]?.attributes.color;if(!c)continue;for(let i=0;i<c.count;i++){if(Math.abs(q.getX(i))<.55)continue;const y=q.getY(i)-h.wr;for(const z of[h.zf,h.zr]){const r=Math.hypot(y,q.getZ(i)-z);if(r>.29&&r<.56&&c.getX(i)>.6&&c.getY(i)>.6)c.setXYZ(i,.012,.012,.013)}}c.needsUpdate=true}};
// torn pieces of tyre that were left in the body of these two
const SHARD={e90:[1.495,-1.267,.34],fordgt:[1.322,-1.39,.42,1]};
const shards=(G,h,W)=>{for(const k of['ndet','fdet']){const g=G[k];if(!g)continue;const q=g.attributes.position,c=g.attributes.color,x=g.index.array,o=[],on=i=>Math.abs(q.getX(i))>h.wx-.16&&(W[3]||c.getX(i)<.06)&&[W[0],W[1]].some(z=>Math.hypot(q.getY(i)-h.wr,q.getZ(i)-z)<W[2]);for(let i=0;i<x.length;i+=3)if(!(on(x[i])&&on(x[i+1])&&on(x[i+2])))o.push(x[i],x[i+1],x[i+2]);g.setIndex(new THREE.BufferAttribute(new x.constructor(o),1))}};
// wheels that stood too deep in their arches, or too far out: half track in front, and how much the rear differs (measured against the body)
const TRACK={p992:[.861,-.12],ftype:[.795,0],c10:[.13,-.03,1],def110:[.08,0,1],lc200:[.07,0,1],zuk:[.07,0,1],e30:[.644,-.037],taxi58:[.762,-.023],rx7:[.702,0],etrongt:[.769,-.047],xj350:[.725,-.037],c8:[-.04,-.02,1]};
// a wheel arch that was cut roughly in the model is cut round again, a little wider, and gets a rolled edge that follows the wing
// (attributes of these files are interleaved, and this three.js has no component access for those)
const RD=['getX','getY','getZ','getW'],WR=['setX','setY','setZ','setW'],rd=(a,i,c)=>a[RD[c]](i),wr=(a,i,c,v)=>a[WR[c]](i,v);
const longer=(a,n0,m)=>{const v=a.isInterleavedBufferAttribute,st=v?a.data.stride:a.itemSize,w=new a.array.constructor((n0+m)*st);w.set(a.array.subarray(0,n0*st));return v?new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(w,st),a.itemSize,a.offset,a.normalized):new THREE.BufferAttribute(w,a.itemSize,a.normalized)};
function arch(G,h,r0,r1){const out=[],src=G.npaint;{const P=src.attributes.position,I=src.index,N0=src.attributes.normal;
  for(const zc of[h.zf,h.zr]){const T=[];for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(P.getX(a)>.6&&P.getX(b)>.6&&P.getX(c)>.6&&Math.hypot(P.getY(a)-h.wr,P.getZ(a)-zc)<.85)T.push([a,b,c])}
    const hit=(y,z)=>{let best=null;for(const[a,b,c]of T){const ay=P.getY(a),az=P.getZ(a),by=P.getY(b)-ay,bz=P.getZ(b)-az,cy=P.getY(c)-ay,cz=P.getZ(c)-az,d=by*cz-bz*cy;if(Math.abs(d)<1e-9)continue;const u=((y-ay)*cz-(z-az)*cy)/d,v=(by*(z-az)-bz*(y-ay))/d;if(u<-.001||v<-.001||u+v>1.001)continue;const x=P.getX(a)*(1-u-v)+P.getX(b)*u+P.getX(c)*v;if(!best||x>best.x)best={x,a,n:[0,1,2].map(m=>rd(N0,a,m)*(1-u-v)+rd(N0,b,m)*u+rd(N0,c,m)*v)}}return best};
    const n=56,R=[];for(let i=0;i<=n;i++){const t=(-14+208*i/n)*Math.PI/180,q=hit(h.wr+Math.sin(t)*r1,zc+Math.cos(t)*r1);let far=0;for(let r=r0+.01;r<=r1;r+=.01){const w=hit(h.wr+Math.sin(t)*r,zc+Math.cos(t)*r);if(w)far=Math.max(far,w.x)}if(q&&h.wr+Math.sin(t)*r1>.2)R.push({t,q,x:q.x,far,a:q.a,n:q.n})}
    if(R.length<20)continue;for(let k=0;k<3;k++){const X=R.map(v=>v.x);R.forEach((v,i)=>{if(i&&i<R.length-1)v.x=(X[i-1]+X[i]*2+X[i+1])/4})}
    R.forEach((v,i)=>{v.up=Math.min(.035,Math.max(0,Math.max(...R.slice(Math.max(0,i-2),i+3).map(w=>w.far))-v.x))});out.push({R,zc})}}
  const prof=[[r1+.004,-.003,0],[r1-.01,.003,0],[(r0+r1)/2,.004,0],[r0+.008,.004,-.1],[r0,-.002,-.8],[r0+.004,-.075,-1]],m=prof.length,rc=(r0+r1)/2;
  for(const k of['npaint','fpaint']){const g=G[k];if(!g?.index)continue;const A=g.attributes,P=A.position,n0=P.count,names=Object.keys(A),add=[],ix=[],I=g.index;
    const mix=(a,b,f)=>{add.push({a,b,f});return n0+add.length-1};
    for(let i=0;i<I.count;i+=3){let v=[I.getX(i),I.getX(i+1),I.getX(i+2)];const zc=[h.zf,h.zr].find(z=>v.every(q=>Math.abs(P.getX(q))>.6&&Math.hypot(P.getY(q)-h.wr,P.getZ(q)-z)<1.2)&&v.some(q=>Math.hypot(P.getY(q)-h.wr,P.getZ(q)-z)<rc));if(zc===undefined){ix.push(...v);continue}
      const D=q=>Math.hypot(P.getY(q)-h.wr,P.getZ(q)-zc),o=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3],da=D(a),db=D(b);if(da>=rc)o.push(a);if(da>=rc!==db>=rc){let lo=0,hi=1;for(let q=0;q<18;q++){const f=(lo+hi)/2,y=P.getY(a)+(P.getY(b)-P.getY(a))*f-h.wr,z=P.getZ(a)+(P.getZ(b)-P.getZ(a))*f-zc;Math.hypot(y,z)>=rc===da>=rc?lo=f:hi=f}o.push(mix(a,b,(lo+hi)/2))}}for(let j=1;j+1<o.length;j++)ix.push(o[0],o[j],o[j+1])}
    for(const{R,zc}of out)for(const sd of[1,-1]){const b=n0+add.length;for(const{t,x,n:w,up,a}of R)for(const[r,o0,ny]of prof){const o=o0+(o0>0?up:0),v=[w[0],w[1]+Math.sin(t)*ny,w[2]+Math.cos(t)*ny],l=Math.hypot(...v)||1;add.push({p:[sd*(x+o),h.wr+Math.sin(t)*r,zc+Math.cos(t)*r],n:[sd*v[0]/l,v[1]/l,v[2]/l],s:a})}for(let i=0;i+1<R.length;i++)for(let j=0;j+1<m;j++){const p=b+i*m+j,q=p+m;sd>0?ix.push(p,p+1,q,p+1,q+1,q):ix.push(p,q,p+1,p+1,q,q+1)}}
    const from={};for(const nm of names)from[nm]=src.old?.[nm]||src.attributes[nm];if(k==='npaint')src.old={...A};
    for(const nm of names){const a=A[nm],z=a.itemSize,B=longer(a,n0,add.length),F=from[nm]||a;add.forEach((v,i)=>{const e=n0+i;for(let c=0;c<z;c++)wr(B,e,c,v.f!==undefined?rd(a,v.a,c)*(1-v.f)+rd(a,v.b,c)*v.f:nm==='position'?v.p[c]:nm==='normal'?v.n[c]??0:rd(F,v.s,c))});g.setAttribute(nm,B)}
    g.setIndex(new THREE.BufferAttribute(new(n0+add.length>65535?Uint32Array:Uint16Array)(ix),1))}
  // a dark well behind it, so that nobody looks through into the car
  for(const k of['ndet','fdet']){const g=G[k];if(!g?.index)continue;const A=g.attributes,n0=A.position.count,V=[],ix=[],R=r1+.012;for(const zc of[h.zf,h.zr])for(const sd of[1,-1]){const X=[(out[0]?.R[28]?.x||.85)-.05,.5],b=n0+V.length,n=22;for(let i=0;i<=n;i++){const t=(3+174*i/n)*Math.PI/180,y=Math.max(h.wr+Math.sin(t)*R,.16),z=zc+Math.cos(t)*R;for(const x of X)V.push([sd*x,y,z,0,-Math.sin(t),-Math.cos(t)])}const c=n0+V.length;V.push([sd*.5,h.wr,zc,sd,0,0]);for(let i=0;i<n;i++){const p=b+i*2;ix.push(p,p+1,p+2,p+1,p+3,p+2,p,p+2,p+1,p+1,p+2,p+3,p+1,p+3,c,p+1,c,p+3)}}
    for(const nm in A){const a=A[nm],z=a.itemSize,B=longer(a,n0,V.length);V.forEach((v,i)=>{for(let c=0;c<Math.min(z,3);c++)wr(B,n0+i,c,nm==='position'?v[c]:nm==='normal'?v[3+c]:.012)});g.setAttribute(nm,B)}
    const o=g.index.array.subarray(0,g.index.count),w=new(n0+V.length>65535?Uint32Array:Uint16Array)(o.length+ix.length);w.set(o);w.set(ix,o.length);g.setIndex(new THREE.BufferAttribute(w,1))}
  delete src.old}
const files=new Map;export function loadCar(id){if(!files.has(id)){const p=load(id).then(r=>{if(id==='wrangler'||id==='rubicon')hinges(r.G);{const t=TRACK[id];if(t){r.h.wx=t[2]?r.h.wx+t[0]:t[0];r.h.dx=t[1]}}if(id==='w211')arches(r.G,r.h);if(id==='must65')arch(r.G,r.h,.365,.43);if(SHARD[id])shards(r.G,r.h,SHARD[id]);return r});p.catch(()=>files.delete(id));files.set(id,p)}return files.get(id)}
export const forgetCar=id=>files.delete(id);
// another car's view of the same buffers, with room for its own per-car data
export const share=g=>{const n=new THREE.BufferGeometry;for(const k in g.attributes)if(k!=='dmg'&&k!=='dim'&&k!=='rvf')n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.boundingSphere=g.boundingSphere;return n};
// which models have arrived; the street only uses those, so nobody sees a car change shape
export const MODELS=new Map,READY=new Set,ASK={now:()=>{}};
export const turnStreet=()=>{const k=turnPool();if(k)ASK.now(k)};
export function realPick(ok){{const i=fresh.findIndex(k=>READY.has(k)&&(!ok||ok(CARS[k])));if(i>=0&&Math.random()<.6)return fresh.splice(i,1)[0]}for(let i=0;i<8;i++){const k=draw();if(ok&&!ok(CARS[k]))continue;if(READY.has(k))return k;ASK.now(k)}const r=[...READY].filter(k=>CARS[k].price!==undefined&&(!ok||ok(CARS[k])));return r.length?r[Math.random()*r.length|0]:null}
