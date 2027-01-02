// The city at night beyond the streets that are built: a point for every distant street lamp, and the head and tail lights of
// distant traffic running along the main roads. Two draw calls, nothing by day.
import * as THREE from 'three';
import {hyp} from './util.js';
import {at,lampPoints,flow} from './farpaths.js';
export function createFarLights(scene,M,near){
  const U={night:{value:0},px:{value:900},r0:{value:300},fogD:{value:.0004}};
  const mat=k=>new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,vertexShader:`attribute float a;${k?'attribute vec3 tint;':''}varying vec3 c;uniform float px,r0,fogD,night;
void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=length(p.xyz);gl_Position=projectionMatrix*p;float s=${k?'1.5':'1.9'}*px/max(d,1.);gl_PointSize=clamp(s,2.,9.);float dim=clamp(s/2.,.12,1.);
float f=exp(-d*d*fogD*fogD*.55)*smoothstep(r0,r0*1.18,d)*(1.-smoothstep(4200.,5200.,d));c=${k?'tint':`mix(vec3(1.,.74,.42),vec3(1.,.93,.82),fract(position.x*.137))`}*a*f*dim*night*${k?'5.':'4.'};if(f*night<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec3 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);gl_FragColor=vec4(c*exp(-r*3.2)*step(r,1.),1.);\n#include <colorspace_fragment>\n}'});
  const P=lampPoints(M),n=P.length/4,g=new THREE.BufferGeometry,pos=new Float32Array(n*3),al=new Float32Array(n);for(let i=0;i<n;i++){pos.set(P.slice(i*4,i*4+3),i*3);al[i]=P[i*4+3]}g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('a',new THREE.BufferAttribute(al,1));
  const lamps=new THREE.Points(g,mat(0));lamps.frustumCulled=false;lamps.renderOrder=2;scene.add(lamps);
  let sd=7;const N=900,F=flow(M,N,()=>(sd=sd*16807%2147483647)/2147483647),g2=new THREE.BufferGeometry,fp=new Float32Array(N*3).fill(-9999),fa=new Float32Array(N),ft=new Float32Array(N*3);for(const[k,a,s]of[['position',fp,3],['a',fa,1],['tint',ft,3]])g2.setAttribute(k,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));
  const cars=new THREE.Points(g2,mat(1));cars.frustumCulled=false;cars.renderOrder=2;scene.add(cars);lamps.visible=cars.visible=false;let turn=0;
  return{lamps,cars,update(dt,cam,night,view,fog,height){const on=night>.04;lamps.visible=cars.visible=on;if(!on)return;U.night.value=night;U.px.value=height;U.r0.value=view*.86;U.fogD.value=fog;
    // a third of the lights is moved each frame
    turn=(turn+1)%3;for(let i=turn;i<N;i+=3){const q=F[i],e=q.e;q.s+=q.v*q.k*dt*3;if(q.s>e.len)q.s-=e.len;else if(q.s<0)q.s+=e.len;const p=at(e,q.s),x=p[0]-p[3]*q.o,z=p[1]+p[2]*q.o,dx=x-cam.x,dz=z-cam.z,d=hyp(dx,dz);if(d>4200){fa[i]=0;continue}const c=(dx*p[2]+dz*p[3])*q.k/(d||1),w=Math.abs(c);fp[i*3]=x;fp[i*3+1]=.8+(e.h?M.deck(x,z,50)||0:0);fp[i*3+2]=z;fa[i]=.35+.65*w;if(c>0)ft.set([1,.06,.03],i*3);else ft.set([1,.95,.85],i*3)}
    for(const k of['position','a','tint'])g2.attributes[k].needsUpdate=true}}}
