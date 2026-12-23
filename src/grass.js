// Living grass round the player. One small patch of tufts slides with the camera; the graphics card reads the
// ground colour under every tuft and hides those that do not stand on a lawn, so the processor does nothing.
import * as THREE from 'three';
export function createGrass(scene,near,SU,wind){let mesh=null,R=0;const cam={value:new THREE.Vector3},uL={value:40};
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uG:{value:near},uCam:cam,uL,uTime:SU.time,uWind:wind,uNi:SU.night,uPu:SU.push});
    s.vertexShader='attribute vec4 iP;uniform sampler2D uG;uniform vec3 uCam;uniform float uL,uTime,uWind;uniform vec4 uPu[4];varying vec3 vG;varying float vH;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',`
      vec2 b=iP.xy+floor((uCam.xz-iP.xy)/uL+.5)*uL;vec4 g=textureLod(uG,b/2048.,0.);
      float lawn=smoothstep(1.06,1.16,g.g/max(g.r,.01))*step(g.a,.06),d=length(b-uCam.xz)/(uL*.5);
      float k=lawn*(1.-smoothstep(.62,.98,d))*(.65+iP.w*.75);
      float A=iP.z*6.283,c=cos(A),q=sin(A);vec3 v=position;v.xz=mat2(c,-q,q,c)*v.xz;v*=vec3(1.,k,1.);
      float w=sin(uTime*1.7+b.x*.22+b.y*.17)*.6+sin(uTime*4.1+b.x*1.3+b.y*.9)*.25;
      v.x+=w*uWind*position.y*position.y*2.6*k;v.z+=w*uWind*position.y*position.y*1.5*k;
      // whoever walks or drives here parts the blades
      for(int i=0;i<4;i++){vec2 e=b-uPu[i].xy;float l=length(e),f=uPu[i].w*smoothstep(uPu[i].z,uPu[i].z*.25,l)*step(.01,uPu[i].z);v.xz+=e/max(l,.05)*f*position.y*1.15;v.y*=1.-.72*f;}
      if(k<.02)v=vec3(0.,-9.,0.);
      vec3 transformed=v+vec3(b.x,.03,b.y);vH=position.y*6.2;vG=mix(vec3(.085,.17,.04),vec3(.17,.235,.07),fract(iP.w*7.3))*(.75+.5*iP.z);`);
    s.fragmentShader='varying vec3 vG;varying float vH;uniform float uNi;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( vG*(.55+vH*.95), opacity );').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
  function set(n,range){if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}if(!n)return;R=range;uL.value=range*2;const p=[],ix=[];
    for(let i=0;i<13;i++){const a=i*2.4+.3,q=Math.sqrt((i+.5)/13)*.19,x=Math.cos(i*2.4)*q,z=Math.sin(i*2.4)*q,h=.085+(i*7%5)*.017,w=.0065+(i%3)*.0012,l=.022+(i%4)*.013,dx=Math.cos(a),dz=Math.sin(a),b=p.length/3;p.push(x-dx*w,0,z-dz*w,x+dx*w,0,z+dz*w,x-dx*w*.75-dz*l*.4,h*.55,z-dz*w*.75+dx*l*.4,x+dx*w*.75-dz*l*.4,h*.55,z+dz*w*.75+dx*l*.4,x-dz*l,h,z+dx*l);ix.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)}
    const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const N=Math.round(Math.sqrt(n)),st=uL.value/N,d=new Float32Array(N*N*4);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<N;i++)for(let j=0;j<N;j++)d.set([(i+r())*st,(j+r())*st,r(),r()],(i*N+j)*4);g.setAttribute('iP',new THREE.InstancedBufferAttribute(d,4));g.instanceCount=N*N;
    mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh)}
  let t=0;return{get mesh(){return mesh},set,update(dt,c,isLawn){if(!mesh)return;cam.value.copy(c);if((t-=dt)<0){t=.25;let on=false;if(c.y<14)for(let i=0;i<17&&!on;i++){const a=i*.785,r=i?i>8?R*.75:R*.35:0;on=isLawn(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r)}mesh.visible=on}}}}
