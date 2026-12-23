// Real cars from licensed 3D models (Creative Commons Attribution; makers and authors listed in public/licenses.txt),
// reduced by scripts/models/cars.py and fetched the first time one of them is about to be drawn.
import * as THREE from 'three';
import {CARS} from './cars.js';
let FILES=null;try{FILES=import.meta.glob('./assets/cars/*.bin',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>FILES?FILES[`./assets/cars/${n}.bin`]:new URL(`./assets/cars/${n}.bin`,import.meta.url).href;
let PICS=null;try{PICS=import.meta.glob('./assets/cars/*.webp',{eager:true,query:'?url',import:'default'})}catch{}
const pic=n=>new THREE.TextureLoader().loadAsync(PICS?PICS[`./assets/cars/${n}.webp`]:new URL(`./assets/cars/${n}.webp`,import.meta.url).href).then(t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});
// a painted body that also wears a picture: the chosen colour goes only where the picture is marked as paint (its alpha)
export function pictured(m,tex){if(!tex)return m;const o=m.onBeforeCompile,k=m.customProgramCacheKey?.()||'';m.map=tex;m.onBeforeCompile=(h,r)=>{o?.call(m,h,r);h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(tx.rgb,tx.rgb*diffuseColor.rgb,tx.a);')};m.customProgramCacheKey=()=>'pic'+k;return m}
const lin=new Uint16Array(256);for(let i=0;i<256;i++){const c=i/255;lin[i]=(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)*65535+.5}
async function load(id){const r=await fetch(url(id));if(!r.ok)throw new Error(id);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,G={},S=h.s||3.2;
  for(const k in h.g){const[nv,ni,p,q,c,i,big,uv]=h.g[k],g=new THREE.BufferGeometry,P=new Int16Array(b,o+p,nv*3),N=new Int8Array(b,o+q,nv*3),C=new Uint8Array(b,o+c,nv*3),a=new Float32Array(nv*3),col=new Uint16Array(nv*4),nn=new Int8Array(nv*4);for(let j=0;j<nv*3;j++)a[j]=P[j]/32767*S;for(let j=0,q=0,w=0;j<nv;j++,q+=3,w+=4)for(let e=0;e<3;e++){col[w+e]=lin[C[q+e]];nn[w+e]=N[q+e]}
    g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(col,4),3,0,true));if(uv!==undefined)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b,o+uv,nv*2),2));g.setIndex(new THREE.BufferAttribute(big?new Uint32Array(b,o+i,ni).slice():new Uint16Array(b,o+i,ni).slice(),1));g.computeBoundingSphere();G[k]=g}
  if(h.img)G.tex=await pic(id);return{h,G}}
// one download per model, however many kinds of car wear it
const files=new Map;export function loadCar(id){if(!files.has(id)){const p=load(id);p.catch(()=>files.delete(id));files.set(id,p)}return files.get(id)}
// another car's view of the same buffers, with room for its own per-car data
export const share=g=>{const n=new THREE.BufferGeometry;for(const k in g.attributes)if(k!=='dmg'&&k!=='dim')n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.boundingSphere=g.boundingSphere;return n};
// which models have arrived; the street only uses those, so nobody sees a car change shape
export const MODELS=new Map,READY=new Set,ASK={now:()=>{}};
// how often each is met; a session draws a few of the rare ones by lot so slower devices carry fewer models
const COMMON={camry:5,corolla:5,lcgr:5,hilux:4,creta:3,taxi:2.4,fj:2,hafila:1.6},RARE={civic:3,x5:3,gclass:2.4,eclass:2.4,a5:2,raptor:1.6,van:1.4,chall:1,gt500:1,supra:.8,r34:.8,turbos:.9,c8:.8,amggt:.8,r8:.7,p930:.6,f40:.4,legacy:1.2,celica:.8,sti:1,m3e46:1,evo:1,haval:2.2,g70:1.8,zeekrx:1,rx7:.7,model3:2.2,cayman:1,s90:1.4,m4:1.2,hellcat:.9,c63:1,a7:1.8,zeekr7x:1.2,nsx:.6,eqe:1.2,e63:.9,taycan:1.1,db11:.7,gtr:.7,huracan:.8,mc720:.6,lfa:.4,svj:.5,zonda:.25,octavia:1.2,a4:1,passat:1.3,crown:1.6,innova:2.2,xc60:1.4,e190:.6,lc:4,gle:1.6,maybach:.9,ghost:.5,phantom:.35,mazda6:2,e30:.5,logan:1.6,frvan:.25,esteem:1.6,e34:1.2,e90:2.2,ae86:.5,p408:1.8,lc70:.5,modelt:.08,quattro:.3,cyber2:.4,accent:2,swift:2,w211:1.4,mx5:.8,integra:.8,rx7fc:.5,rx8:.8,nvan:2.2,malibu:1.8,navara:2.2,s15:.7,willys:.2,a4n:1.4,traverse:1.8,camaro:1,must15:1.2,cls:1.1,zproto:.9,c7:.7,x5m:.9,m5cs:.8,v8wag:.12,brabus:.6,count:.15,sl300:.12,testa:.15,gto288:.12,fordgt:.2,aventador:.4,revuelto:.3,chiron2:.12,s800:.2,evan:.5};
let pool=[],sum=0;export function setPool(n){const r=Object.keys(RARE).map(k=>[k,RARE[k]*(.35+Math.random())]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(q=>q[0]);pool=[...Object.entries(COMMON),...r.map(k=>[k,RARE[k]])];sum=pool.reduce((s,q)=>s+q[1],0)}setPool(9);
const draw=()=>{let v=Math.random()*sum;for(const[k,w]of pool)if((v-=w)<0)return k;return pool[0][0]};
export function realPick(ok){for(let i=0;i<8;i++){const k=draw();if(ok&&!ok(CARS[k]))continue;if(READY.has(k))return k;ASK.now(k)}const r=[...READY].filter(k=>CARS[k].price!==undefined&&(!ok||ok(CARS[k])));return r.length?r[Math.random()*r.length|0]:null}
