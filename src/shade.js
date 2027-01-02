// Where the picture is drawn without shadows, whoever and whatever stands on the ground still darkens it a little underneath.
import * as THREE from 'three';
export function createShade(scene,W,n=90){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.45,'rgba(0,0,0,.34)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,n),M=new THREE.Matrix4;m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=1;scene.add(m);
  let T=0,trees=[];
  return{mesh:m,/** on: no shadows are drawn. people: [{x,y,z}], cam: where the eye is, sun: how strong the daylight is, dir: towards the sun */
    update(on,dt,people,cam,day,dir){m.visible=on;if(!on)return;let k=0;const put=(x,y,z,r,l)=>{if(k>=n)return;const e=m.instanceMatrix.array,o=k++*16,s=Math.min(1.5,Math.hypot(dir.x,dir.z)/Math.max(.35,dir.y))*l;e.fill(0,o,o+16);e[o]=e[o+10]=r;e[o+5]=e[o+15]=1;e[o+12]=x-dir.x*s*.5;e[o+13]=y+.012;e[o+14]=z-dir.z*s*.5};
      if((T-=dt)<0){T=.5;trees=[];for(const L of W.flora.lists){if(!L.on())continue;for(const v of L.p){if(v.k==='bush'||v.k==='rock'||v.k==='peri'||v.prop?.broken)continue;const d=(v.x-cam.x)**2+(v.z-cam.z)**2;if(d<3600)trees.push([d,v])}}trees.sort((a,b)=>a[0]-b[0]);trees.length=Math.min(trees.length,48)}
      for(const p of people)if(p&&p.root?.visible!==false&&(p.x-cam.x)**2+(p.z-cam.z)**2<3600)put(p.x,p.y||W.ground?.(p.x,p.z)||.03,p.z,1.15,.9);
      for(const[,v]of trees)put(v.x,Math.max(.03,W.ground?.(v.x,v.z)||0),v.z,v.k==='palm'?4.2:3.4*(v.s||1)+1,v.k==='palm'?4:1.6);
      mat.opacity=.35+.65*day;m.count=k;m.instanceMatrix.needsUpdate=true}}}
