// Real cars from licensed 3D models (Creative Commons Attribution; makers and authors listed in public/licenses.txt),
// reduced by scripts/models/cars.py and fetched the first time one of them is about to be drawn.
import * as THREE from 'three';
let FILES=null;try{FILES=import.meta.glob('./assets/cars/*.bin',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>FILES?FILES[`./assets/cars/${n}.bin`]:new URL(`./assets/cars/${n}.bin`,import.meta.url).href;
const lin=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;lin[i]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
export async function loadCar(id){const r=await fetch(url(id));if(!r.ok)throw new Error(id);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,G={};
  for(const k in h.g){const[nv,ni,p,q,c,i,big]=h.g[k],g=new THREE.BufferGeometry,P=new Int16Array(b,o+p,nv*3),N=new Int8Array(b,o+q,nv*3),C=new Uint8Array(b,o+c,nv*3),a=new Float32Array(nv*3),col=new Float32Array(nv*3);for(let j=0;j<nv*3;j++){a[j]=P[j]/32767*3.2;col[j]=lin[C[j]]}
    g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('normal',new THREE.BufferAttribute(N.slice(),3,true));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(big?new Uint32Array(b,o+i,ni).slice():new Uint16Array(b,o+i,ni).slice(),1));g.computeBoundingSphere();G[k]=g}
  return{h,G}}
export const REAL_CARS={
  p930:{name:'بورش 911 تيربو 1975',base:'waseet',price:14500,L:4.29,W:1.84,wr:.321,wb:2.332,ax:.052,roof:1.29,vmax:73,acc:13.4,brake:18.5,grip:9.8,off:.5,mass:1.3,cab:1},
  turbos:{name:'بورش 911 تيربو S',base:'waseet',price:88000,L:4.535,W:1.95,wr:.344,wb:2.454,ax:.026,roof:1.31,vmax:92,acc:19,brake:23,grip:12,mass:1.64,cab:1},
  f40:{name:'فيراري F40',base:'waseet',price:240000,L:4.36,W:1.98,wr:.32,wb:2.449,ax:-.07,roof:1.13,vmax:90,acc:17.8,brake:21,grip:11.4,mass:1.25,cab:1,own:'#a51414'},
  lcgr:{name:'لاندكروزر 300 GR',base:'hisn',price:39000,L:4.98,W:1.98,wr:.41,wb:2.897,ax:.158,roof:1.98,vmax:60,acc:10.8,brake:16,grip:8,off:1,mass:2.6,cab:1},
  gclass:{name:'مرسيدس G',base:'layth',price:72000,L:4.87,W:1.98,wr:.409,wb:2.921,ax:.09,roof:1.98,vmax:63,acc:13,brake:17,grip:8.2,off:1,mass:2.5},
  hilux:{name:'تويوتا هايلوكس',base:'sahra',price:12500,L:5.33,W:1.88,wr:.383,wb:3.124,ax:.112,roof:1.82,vmax:50,acc:8.4,brake:14.5,grip:7.6,off:.96,mass:2.1,cab:1,rails:0},
  camry:{name:'تويوتا كامري',base:'saif',price:11800,L:4.92,W:1.86,wr:.337,wb:2.832,ax:.048,roof:1.435,vmax:58,acc:9.4,brake:16,grip:8.8,mass:1.6}
};
for(const k in REAL_CARS)REAL_CARS[k].real=1;
// which models have arrived; the street only uses those, so nobody sees a car change shape
export const READY=new Set,ASK={now:()=>{}};
const POOL=['camry','camry','camry','lcgr','lcgr','lcgr','hilux','hilux','gclass','gclass','gclass','turbos','p930','f40'];
export function realPick(){const k=POOL[Math.random()*POOL.length|0];if(READY.has(k))return k;ASK.now(k);const r=[...READY];return r.length?r[Math.random()*r.length|0]:null}
