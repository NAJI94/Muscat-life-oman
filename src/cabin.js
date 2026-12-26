// The fitted cabins themselves: see cabfit.js for who gets which.
import * as THREE from 'three';
import {maps} from './cabfit.js';
let data=null;const url=()=>new URL('./assets/cars/cabins.bin',import.meta.url).href;
export function cabins(){return data??=fetch(url()).then(r=>{if(!r.ok)throw new Error('cabins');return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o={};for(const k in H){const h=H[k],a=4+n+h.at;o[k]={p:new Int16Array(b,a,h.n*3),i:new Uint16Array(b,a+h.n*6,h.i),n:new Int8Array(b,a+h.n*6+h.i*2,h.n*3)}}return o}).catch(e=>{data=null;throw e})}
// charcoal, sand, grey, saddle
const TONES=[[.03,.03,.033],[.30,.23,.16],[.12,.12,.125],[.16,.075,.035]];
export function buildCabin(D,kind,t){const d=D[kind],q=maps(kind,t),n=d.p.length/3,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),c=TONES[Math.round(t.L*100+t.W*10)%TONES.length],f=q.f;
  for(let i=0;i<n;i++){const x=d.p[i*3]/4000,y=d.p[i*3+1]/4000,z=d.p[i*3+2]/4000;P[i*3]=q.x(x);P[i*3+1]=q.y(y);P[i*3+2]=q.z(z);for(let j=0;j<3;j++)N[i*3+j]=d.n[i*3+j]/127;
    const dash=z>f.seat[2]+.22&&y>f.seat[1]+.1,door=Math.abs(x)>f.W*.35,low=y<f.sill+.12,k=dash||low?[.022,.022,.025]:door&&y>f.belt-.2?[.03,.03,.033]:c;for(let j=0;j<3;j++)C[i*3+j]=k[j]*(door&&k===c?.7:1)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(d.i.slice(),1));return g}

/** parts of the cabin that came unpainted (white) or as chrome: made charcoal, and the chrome ones moved to the dull material */
export function dull(G,t0){const t=t0.fix?{...t0,...t0.fix}:t0;const A=t.A,at=(p,v,dz)=>{const x=Math.abs(p.getX(v)),y=p.getY(v),z=p.getZ(v);return z<A+(y<t.belt+.05?dz:-.12)&&z>Math.min(t.C,t0.C)+.05&&y>t.sill+.12&&y<t.roof-.12&&x<t.W*(y<t.belt?.45:.41-.11*(y-t.belt)/(t.roof-t.belt))};
  const V=[];for(const k of['ndet','nchr']){const g=G[k];if(!g?.index)continue;const p=g.attributes.position,c=g.attributes.color,n=g.attributes.normal,x=g.index.array,keep=[];let hit=0;
    for(let i=0;i<x.length;i+=3){const a=x[i],b=x[i+1],d=x[i+2],dz=k==='ndet'?t.fix?.dz||.1:.08,inn=at(p,a,dz)&&at(p,b,dz)&&at(p,d,dz);if(!inn){keep.push(a,b,d);continue}const l=c.getX(a)*.3+c.getY(a)*.59+c.getZ(a)*.11;if(k==='ndet'&&l<.25){keep.push(a,b,d);continue}hit++;for(const v of[a,b,d])V.push(p.getX(v),p.getY(v),p.getZ(v),n.getX(v),n.getY(v),n.getZ(v))}
    if(hit)g.setIndex(new THREE.BufferAttribute(new x.constructor(keep),1))}
  if(!V.length)return;const o=G.nint,n0=o?.attributes.position.count||0,m=V.length/6,P=new Float32Array((n0+m)*3),N=P.slice(),C=P.slice(),I=o?[...o.index.array]:[],q=o?.attributes;
  for(let i=0;i<n0;i++)for(const[k,D]of[['position',P],['normal',N],['color',C]])for(let j=0;j<3;j++)D[i*3+j]=q[k]?q[k][['getX','getY','getZ'][j]](i):.05;
  for(let i=0;i<m;i++){const c=V[i*6+1]>t.belt-.12&&V[i*6+2]>A-.6?.028:.085;for(let j=0;j<3;j++){P[(n0+i)*3+j]=V[i*6+j];N[(n0+i)*3+j]=V[i*6+3+j];C[(n0+i)*3+j]=c}I.push(n0+i)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(n0+m>65535?new Uint32Array(I):new Uint16Array(I),1));G.nint=g}
