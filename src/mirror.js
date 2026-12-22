// One planar reflection at street level, shared by every road surface.
import * as THREE from 'three';
import {SU} from './textures.js';
export function createMirror(renderer,scene,hide){
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),v=new THREE.PerspectiveCamera,P=.04,s=new THREE.Vector2;
  const plane=new THREE.Plane,vec=new THREE.Vector4,q=new THREE.Vector4,up=new THREE.Vector3,look=new THREE.Vector3;let W=0,H=0;SU.mirror.value=rt.texture;
  return{off(){SU.mirrorOn.value=0},render(camera,k=.4){renderer.getDrawingBufferSize(s);const w=Math.max(64,s.x*k|0),h=Math.max(64,s.y*k|0);if(w!==W||h!==H)rt.setSize(W=w,H=h);
      const e=camera.matrixWorld.elements,c=camera.position;look.set(-e[8],-e[9],-e[10]);v.position.set(c.x,2*P-c.y,c.z);up.set(e[4],-e[5],e[6]);v.up.copy(up);look.y*=-1;look.add(v.position);v.lookAt(look);v.near=camera.near;v.far=camera.far;v.projectionMatrix.copy(camera.projectionMatrix);v.updateMatrixWorld();
      SU.mirrorM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
      // clip everything below the street
      plane.normal.set(0,1,0);plane.constant=-P;plane.applyMatrix4(v.matrixWorldInverse);vec.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);const m=v.projectionMatrix.elements;q.set((Math.sign(vec.x)+m[8])/m[0],(Math.sign(vec.y)+m[9])/m[5],-1,(1+m[10])/m[14]);vec.multiplyScalar(2/vec.dot(q));m[2]=vec.x;m[6]=vec.y;m[10]=vec.z+1;m[14]=vec.w;
      const vis=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);SU.mirrorOn.value=0;const a=renderer.shadowMap.autoUpdate,t=renderer.toneMapping;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(rt);renderer.render(scene,v);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=a;renderer.toneMapping=t;hide.forEach((o,i)=>o.visible=vis[i]);SU.mirrorOn.value=1}};
}
