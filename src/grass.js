// Living grass round the player. One small patch of tufts slides with the camera; the graphics card reads the
// ground colour under every tuft and hides those that do not stand on a lawn, so the processor does nothing.
import * as THREE from 'three';
export function createGrass(scene,near,SU,wind){let mesh=null,R=0;const cam={value:new THREE.Vector3},uL={value:40};
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uG:{value:near},uCam:cam,uL,uTime:SU.time,uWind:wind,uNi:SU.night,uPu:SU.push});
    s.vertexShader='float gh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}attribute vec4 iP;uniform sampler2D uG;uniform vec3 uCam;uniform float uL,uTime,uWind,uNi;uniform vec4 uPu[4];varying vec3 vG;varying float vH;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',`
      vec2 b=iP.xy+floor((uCam.xz-iP.xy)/uL+.5)*uL;vec4 g=textureLod(uG,b/2048.,0.);
      float lawn=smoothstep(1.06,1.16,g.g/max(g.r,.01))*step(g.a,.06),d=length(b-uCam.xz)/(uL*.5);
      // on open sand a few dry tufts stand in loose groups
      vec2 q0=b*.09,qi=floor(q0),qf=fract(q0);qf=qf*qf*(3.-2.*qf);float hz=mix(mix(gh(qi),gh(qi+vec2(1.,0.)),qf.x),mix(gh(qi+vec2(0.,1.)),gh(qi+vec2(1.,1.)),qf.x),qf.y);
      float dry=(1.-lawn)*step(g.a,.02)*step(g.b+.15,g.r)*step(.55,hz)*step(.88,fract(iP.w*17.3+iP.z*5.1)),gr=mix(.72+.75*hz,1.5,dry);
      float k=max(lawn,dry)*(1.-smoothstep(.62,.98,d))*(.65+iP.w*.75)*gr;
      float A=iP.z*6.283,c=cos(A),q=sin(A);vec3 v=position;v.xz=mat2(c,-q,q,c)*v.xz;v*=vec3(1.,k,1.);
      float w=sin(uTime*1.7+b.x*.22+b.y*.17)*.6+sin(uTime*4.1+b.x*1.3+b.y*.9)*.25;
      v.x+=w*uWind*position.y*position.y*2.6*k;v.z+=w*uWind*position.y*position.y*1.5*k;
      // whoever walks or drives here parts the blades
      for(int i=0;i<4;i++){vec2 e=b-uPu[i].xy;float l=length(e),f=uPu[i].w*smoothstep(uPu[i].z,uPu[i].z*.25,l)*step(.01,uPu[i].z);v.xz+=e/max(l,.05)*f*position.y*1.15;v.y*=1.-.72*f;}
      if(k<.02)v=vec3(0.,-9.,0.);
      vec3 transformed=v+vec3(b.x,.03,b.y);vH=position.y*6.2;vG=mix(vec3(.085,.17,.04),vec3(.17,.235,.07),fract(iP.w*7.3))*(.75+.5*iP.z);vG=mix(vG,vec3(.25,.235,.085),smoothstep(.55,.95,fract(iP.z*9.7+hz))*.55*lawn);vG*=.86+.3*hz;vG=mix(vG,mix(vec3(.52,.4,.22),vec3(.37,.32,.17),iP.z)*(1.+uNi*.5),dry);`);
    s.fragmentShader='varying vec3 vG;varying float vH;uniform float uNi;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( vG*(.55+vH*.95), opacity );').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
  function set(n,range){if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}if(!n)return;R=range;uL.value=range*2;const p=[],ix=[];
    for(let i=0;i<13;i++){const a=i*2.4+.3,q=Math.sqrt((i+.5)/13)*.19,x=Math.cos(i*2.4)*q,z=Math.sin(i*2.4)*q,h=.085+(i*7%5)*.017,w=.0065+(i%3)*.0012,l=.022+(i%4)*.013,dx=Math.cos(a),dz=Math.sin(a),b=p.length/3;p.push(x-dx*w,0,z-dz*w,x+dx*w,0,z+dz*w,x-dx*w*.75-dz*l*.4,h*.55,z-dz*w*.75+dx*l*.4,x+dx*w*.75-dz*l*.4,h*.55,z+dz*w*.75+dx*l*.4,x-dz*l,h,z+dx*l);ix.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)}
    const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const N=Math.round(Math.sqrt(n)),st=uL.value/N,d=new Float32Array(N*N*4);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<N;i++)for(let j=0;j<N;j++)d.set([(i+r())*st,(j+r())*st,r(),r()],(i*N+j)*4);g.setAttribute('iP',new THREE.InstancedBufferAttribute(d,4));g.instanceCount=N*N;
    mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh)}
  let t=0;return{get mesh(){return mesh},set,update(dt,c,isLawn){if(!mesh)return;cam.value.copy(c);if((t-=dt)<0){t=.25;let on=false;if(c.y<14)for(let i=0;i<17&&!on;i++){const a=i*.785,r=i?i>8?R*.75:R*.35:0;on=isLawn(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r)}mesh.visible=on}}}}

// Small stones on open sand and along the edges of the roads, sliding with the camera the same way.
export function createPebbles(scene,near,SU){let mesh=null,R=0;const cam={value:new THREE.Vector3},uL={value:30};
  const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.5});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uG:{value:near},uCam:cam,uL,uWet:SU.wet});
    s.vertexShader='float gh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}attribute vec4 iP;uniform sampler2D uG;uniform vec3 uCam;uniform float uL;varying vec3 vG;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`float A=iP.z*6.283,cA=cos(A),sA=sin(A);mat2 RT=mat2(cA,-sA,sA,cA);vec3 objectNormal=normal;objectNormal.xz=RT*objectNormal.xz;`).replace('#include <begin_vertex>',`
      vec2 b=iP.xy+floor((uCam.xz-iP.xy)/uL+.5)*uL;vec4 g=textureLod(uG,b/2048.,0.);float d=length(b-uCam.xz)/(uL*.5);
      vec2 q0=b*.13,qi=floor(q0),qf=fract(q0);qf=qf*qf*(3.-2.*qf);float hz=mix(mix(gh(qi),gh(qi+vec2(1.,0.)),qf.x),mix(gh(qi+vec2(0.,1.)),gh(qi+vec2(1.,1.)),qf.x),qf.y);
      float sand=step(g.a,.02)*step(g.b+.15,g.r)*step(g.g,g.r*1.04)*step(.06,g.r),big=step(.985,fract(iP.w*31.7));
      float k=sand*(1.-smoothstep(.7,.98,d))*step(fract(iP.w*13.1),.3+.8*smoothstep(.3,.7,hz))*(.42+iP.w*iP.w*1.0+big*2.4);
      vec3 v=position;v.xz=RT*v.xz;v*=vec3(1.,.55+.35*iP.z,.75+.4*fract(iP.z*7.))*.034*k;v.y+=.008*k;if(k<.02)v=vec3(0.,-9.,0.);
      vec3 transformed=v+vec3(b.x,.02,b.y);vec3 sc=pow(g.rgb,vec3(2.2));vG=mix(sc*1.05,vec3(dot(sc,vec3(.34)))*vec3(1.08,.98,.84),.05+.4*fract(iP.w*5.3))*(.95+.55*fract(iP.z*3.7))*(.78+.22*smoothstep(-.4,.6,position.y));`);
    s.fragmentShader='varying vec3 vG;uniform float uWet;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( vG*(1.-uWet*.35), opacity );')};
  function set(n,range){if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}if(!n)return;R=range;uL.value=range*2;const e=new THREE.IcosahedronGeometry(1,0),q=e.attributes.position;e.setAttribute('normal',q.clone());/* twenty faces and round shading: a pebble is a few dots wide */
    for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=.9+.1*Math.sin(x*2.1+y*2.7+1)+.07*Math.sin(z*2.9+x*1.7);q.setXYZ(i,x*k,y*k,z*k)}e.computeVertexNormals();
    const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',q);g.setAttribute('normal',e.attributes.normal);const N=Math.round(Math.sqrt(n)),st=uL.value/N,d=new Float32Array(N*N*4);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<N;i++)for(let j=0;j<N;j++)d.set([(i+r())*st,(j+r())*st,r(),r()],(i*N+j)*4);g.setAttribute('iP',new THREE.InstancedBufferAttribute(d,4));g.instanceCount=N*N;
    mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh)}
  return{get mesh(){return mesh},set,update(c,on){if(!mesh)return;cam.value.copy(c);mesh.visible=on&&c.y<9}}}
