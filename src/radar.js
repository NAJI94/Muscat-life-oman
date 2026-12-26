// Speed cameras by the main roads and red-light cameras at some junctions: how they look, and what they catch.
import * as THREE from 'three';
import {Geo} from './geo.js';
import {hyp} from './util.js';
import {cameras,crossed,kerbGap} from './poles.js';
import {signalState} from './map.js';
const body=k=>{const G=new Geo,g='#a9adad',d='#1c1e21';G.cyl(0,0,0,.3,.28,.16,10,'#8b8d8c');
  if(k==='speed'){G.cyl(0,.1,0,.075,.07,1.35,8,g);G.box(0,1.4,0,.5,1.05,.42,'#d9d6cc');G.box(0,2.45,0,.58,.05,.5,'#6e7375');for(const[y,h]of[[1.52,.3],[1.95,.38]])G.box(0,y,.215,.36,h,.02,d);for(let i=0;i<3;i++)G.box(0,1.41+i*.02,.216,.5,.01,.02,'#f0b429');for(const x of[-1,1])G.quad([x*.251,1.6,x*.15],[x*.251,1.6,-x*.15],[x*.251,2.2,-x*.15],[x*.251,2.2,x*.15],'#f0b429')}
  else{G.cyl(0,.1,0,.08,.06,4.1,8,g);G.box(0,4.1,.12,.34,.36,.62,'#d9d6cc');G.box(0,4.16,.44,.24,.24,.02,d);G.box(0,4.48,.14,.42,.03,.74,'#6e7375');G.box(0,3.62,.1,.3,.2,.16,'#2b2e32')}return G.build()};
function face(n){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.lineWidth=15;g.strokeStyle='#c8202f';g.beginPath();g.arc(64,64,53,0,7);g.stroke();g.fillStyle='#14161a';g.font=`700 ${n>99?46:58}px Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,69);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function createRadars(scene,M,col){
  const L=cameras(M),O=new THREE.Object3D,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),lens=new THREE.MeshBasicMaterial({color:'#ff2a18',toneMapped:false});
  const many=(g,m,P)=>{const o=new THREE.InstancedMesh(g,m,Math.max(1,P.length));P.forEach(([x,z,h,y=0],i)=>{O.position.set(x,y,z);O.rotation.set(0,h,0);O.updateMatrix();o.setMatrixAt(i,O.matrix)});o.count=P.length;o.frustumCulled=false;o.castShadow=true;scene.add(o);return o};
  for(const k of['speed','red'])many(body(k),mat,L.filter(q=>q.k===k).map(q=>[q.px,q.pz,q.h]));for(const q of L)col.post(q.px,q.pz,.3);
  // the limit is written on a sign well before the camera
  const post=new Geo;post.cyl(0,0,0,.045,.045,2.5,8,'#9aa0a3');const pg=post.build(),S={};for(const q of L)if(q.k==='speed')for(const b of[85,70,55,100]){const x=q.px-q.dx*b,z=q.pz-q.dz*b;if(kerbGap(M,x,z)<.5)continue;(S[q.limit]??=[]).push([x,z,q.h]);col.post(x,z,.07);break}
  for(const n in S){many(pg,mat,S[n]);const d=many(new THREE.CircleGeometry(.38,28).translate(0,2.3,.055),new THREE.MeshStandardMaterial({map:face(+n),roughness:.5,emissive:'#fff',emissiveMap:null,emissiveIntensity:0}),S[n]);d.castShadow=false}
  const eye=many(new THREE.SphereGeometry(.045,8,6),lens,L.map(q=>[q.px+Math.sin(q.h)*(q.k==='red'?.46:.24)+Math.cos(q.h)*.14,q.pz+Math.cos(q.h)*(q.k==='red'?.46:.24)-Math.sin(q.h)*.14,0,q.k==='red'?4.4:2.38]));eye.castShadow=false;
  return{list:L,/** s: the car's motion. Returns what a camera caught: {k:'speed'|'red', v} */
    look(s,t){let hit=null;for(const q of L){if(hyp(q.x-s.x,q.z-s.z)>40){q.was=undefined;continue}const v=crossed(q,s);if(!v||(q.cd||0)>t)continue;if(q.k==='speed'?v>q.v:v>2.5&&signalState(q.n,q.e,t)==='r'){q.cd=t+10;hit={k:q.k,v,q}}}return hit}}}
