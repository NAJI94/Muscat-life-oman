// Lightweight cinematic finish: bloom, warm grade and vignette in one pass.
import * as THREE from 'three';
export function createPost(renderer){
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene;sc.add(quad);quad.frustumCulled=false;
  const rt=(s=0)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:!!s});const main=rt(4),a=rt(),b=rt(),a2=rt(),b2=rt();
  const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,un)=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
  const bright=M('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*p;c+=min(texture2D(t,u+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}',{t:{value:null},p:{value:new THREE.Vector2}});
  const blur=M('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2}});
  const comp=M(`varying vec2 u;uniform sampler2D t,b,c;uniform float e;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 k=texture2D(t,u).rgb+texture2D(b,u).rgb*.5+texture2D(c,u).rgb*.55;k=aces(k*e);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.04);k=mix(k*vec3(.95,.98,1.07),k*vec3(1.05,1.0,.95),smoothstep(.1,.75,l));vec2 q=u-.5;k*=1.-dot(q,q)*.5;gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}`,{t:{value:main.texture},b:{value:a.texture},c:{value:a2.texture},e:{value:.8}});
  const draw=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(sc,cam)},s=new THREE.Vector2;let W=0,H=0;
  return{render(scene,camera){renderer.getDrawingBufferSize(s);if(s.x!==W||s.y!==H){W=s.x;H=s.y;main.setSize(W,H);for(const[r,k]of[[a,4],[b,4],[a2,12],[b2,12]])r.setSize(Math.max(2,W/k|0),Math.max(2,H/k|0))}
      const tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(main);renderer.render(scene,camera);const n=renderer.info.render.calls,t=renderer.info.render.triangles;this.info={calls:n,tris:t};
      const sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;bright.uniforms.t.value=main.texture;bright.uniforms.p.value.set(1/W,1/H);draw(bright,a);const bl=(x,y,w,h)=>{blur.uniforms.t.value=x.texture;blur.uniforms.d.value.set(1/w,0);draw(blur,y);blur.uniforms.t.value=y.texture;blur.uniforms.d.value.set(0,1/h);draw(blur,x)};bl(a,b,W/4,H/4);blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(0,0);draw(blur,a2);bl(a2,b2,W/12,H/12);bl(a2,b2,W/14,H/14);draw(comp,null);renderer.shadowMap.autoUpdate=sh;renderer.toneMapping=tm}};
}
