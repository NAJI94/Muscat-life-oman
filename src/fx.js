// Particles and tyre marks.
import * as THREE from 'three';
export function createFX(scene){
  const N=480,pos=new Float32Array(N*3),col=new Float32Array(N*4),size=new Float32Array(N),P=Array.from({length:N},()=>({life:0}));let k=0;
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('c',new THREE.BufferAttribute(col,4));g.setAttribute('s',new THREE.BufferAttribute(size,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 c;attribute float s;varying vec4 v;uniform float h;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*h/max(-p.z,.5);}',fragmentShader:'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=v.a*smoothstep(1.,.15,d);if(a<.01)discard;gl_FragColor=vec4(v.rgb,a);\n#include <colorspace_fragment>\n}'});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);const C=new THREE.Color;
  const SK=420,sp=new Float32Array(SK*18),sg=new THREE.BufferGeometry;sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const sm=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:'#111',transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));sm.frustumCulled=false;scene.add(sm);let si=0,last={};
  return{
    emit(x,y,z,o){const p=P[k=(k+1)%N];C.set(o.color||'#cbb48c');Object.assign(p,{x,y,z,vx:(o.vx||0)+(Math.random()-.5)*(o.sp||1),vy:(o.vy||0)+Math.random()*(o.up||.5),vz:(o.vz||0)+(Math.random()-.5)*(o.sp||1),life:o.life||1,t:0,s0:o.size||.5,g:o.grow??1.5,a:o.a||.5,grav:o.grav||0,r:C.r,gg:C.g,b:C.b})},
    sparks(x,y,z,n=10){for(let i=0;i<n;i++)this.emit(x,y,z,{color:'#ffc35a',sp:9,up:4,life:.45,size:.11,grow:0,a:1,grav:14})},
    firework(x,y,z){const c=['#ff8a24','#ffd76a','#3de0c8','#ff4f7a','#fff3dc'][Math.random()*5|0];for(let i=0;i<46;i++){const a=Math.random()*6.28,b=Math.acos(Math.random()*2-1),v=11+Math.random()*3;this.emit(x,y,z,{color:c,vx:Math.sin(b)*Math.cos(a)*v,vy:Math.cos(b)*v,vz:Math.sin(b)*Math.sin(a)*v,sp:.4,up:0,life:1.7,size:.8,grow:-.35,a:1,grav:4})}},
    skid(id,x,z,h,on,w=.11){const l=last[id];if(on&&l&&l.on){const d=Math.hypot(x-l.x,z-l.z);if(d<.35)return;if(d<4){const nx=-(z-l.z)/d*w,nz=(x-l.x)/d*w,y=.075,q=[l.x-nx,y,l.z-nz,l.x+nx,y,l.z+nz,x+nx,y,z+nz,l.x-nx,y,l.z-nz,x+nx,y,z+nz,x-nx,y,z-nz];sp.set(q,si*18);si=(si+1)%SK;sg.attributes.position.needsUpdate=true}}last[id]={x,z,on}},
    update(dt,h){m.uniforms.h.value=h;for(let i=0;i<N;i++){const p=P[i];if(p.life>0&&p.t<p.life){p.t+=dt;p.vy-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=p.t/p.life;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;size[i]=Math.max(.02,p.s0*(1+p.g*u));col[i*4]=p.r;col[i*4+1]=p.gg;col[i*4+2]=p.b;col[i*4+3]=p.a*(1-u)}else{size[i]=0;col[i*4+3]=0}}for(const a of['position','c','s'])g.attributes[a].needsUpdate=true}
  };
}
