// Lays a picture drawn with fewer dots on the whole screen without the blur of plain stretching. A GLSL version of AMD FidelityFX Super Resolution 1
// (edge-directed upsampling, then contrast-adaptive sharpening), Copyright (c) 2021 Advanced Micro Devices, MIT licence.
import * as THREE from 'three';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// t holds the finished picture as the screen shows it (sRGB values), n is its size in dots
const EASU=`uniform sampler2D t;uniform vec2 n;varying vec2 u;
void tap(inout vec3 C,inout float W,vec2 o,vec2 d,vec2 l,float lob,float clp,vec3 c){vec2 v=vec2(dot(o,d),dot(o,vec2(-d.y,d.x)))*l;float d2=min(dot(v,v),clp),a=.4*d2-1.,b=lob*d2-1.;a*=a;b*=b;a=1.5625*a-.5625;float w=a*b;C+=c*w;W+=w;}
void set(inout vec2 dir,inout float len,float w,float A,float B,float C,float D,float E){float dc=D-C,cb=C-B,x=max(abs(dc),abs(cb)),dx=D-B;dir.x+=dx*w;float lx=clamp(abs(dx)/max(x,1e-4),0.,1.);len+=lx*lx*w;float ec=E-C,ca=C-A,y=max(abs(ec),abs(ca)),dy=E-A;dir.y+=dy*w;float ly=clamp(abs(dy)/max(y,1e-4),0.,1.);len+=ly*ly*w;}
float L(vec3 c){return c.b*.5+c.r*.5+c.g;}
void main(){vec2 p=u*n-.5,f=floor(p),q=p-f;ivec2 F=ivec2(f),M=ivec2(n)-1;
#define T(x,y) texelFetch(t,clamp(F+ivec2(x,y),ivec2(0),M),0).rgb
vec3 b=T(0,-1),c=T(1,-1),e=T(-1,0),g0=T(0,0),g=T(1,0),h=T(2,0),i=T(-1,1),j=T(0,1),k=T(1,1),l=T(2,1),m=T(0,2),o=T(1,2);
float bL=L(b),cL=L(c),eL=L(e),fL=L(g0),gL=L(g),hL=L(h),iL=L(i),jL=L(j),kL=L(k),lL=L(l),mL=L(m),oL=L(o);vec2 dir=vec2(0.);float len=0.;
set(dir,len,(1.-q.x)*(1.-q.y),bL,eL,fL,gL,jL);set(dir,len,q.x*(1.-q.y),cL,fL,gL,hL,kL);set(dir,len,(1.-q.x)*q.y,fL,iL,jL,kL,mL);set(dir,len,q.x*q.y,gL,jL,kL,lL,oL);
float r=dot(dir,dir);if(r<1./32768.)dir=vec2(1.,0.);else dir*=inversesqrt(r);len*=.5;len*=len;float s=dot(dir,dir)/max(abs(dir.x),abs(dir.y));vec2 l2=vec2(1.+(s-1.)*len,1.-.5*len);float lob=.5+(.21-.5)*len,clp=1./lob;
vec3 lo=min(min(g0,g),min(j,k)),hi=max(max(g0,g),max(j,k)),C=vec3(0.);float W=0.;
#define P(x,y,z) tap(C,W,vec2(x,y)-q,dir,l2,lob,clp,z);
P(0.,-1.,b)P(1.,-1.,c)P(-1.,1.,i)P(0.,1.,j)P(0.,0.,g0)P(-1.,0.,e)P(1.,1.,k)P(2.,1.,l)P(2.,0.,h)P(1.,0.,g)P(1.,2.,o)P(0.,2.,m)
gl_FragColor=vec4(clamp(C/W,lo,hi),1.);}`;
const RCAS=`uniform sampler2D t;uniform float s,ti;varying vec2 u;void main(){ivec2 p=ivec2(gl_FragCoord.xy),M=textureSize(t,0)-1;
#define T(x,y) texelFetch(t,clamp(p+ivec2(x,y),ivec2(0),M),0).rgb
vec3 b=T(0,1),d=T(-1,0),e=T(0,0),f=T(1,0),h=T(0,-1),mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h)),lo=min(mn,e)/(4.*max(mx,e)+1e-4),hi=(1.-max(mx,e))/(4.*min(mn,e)-4.-1e-4),l=max(-lo,hi);float w=max(-.1875,min(max(l.r,max(l.g,l.b)),0.))*s;vec3 c=(w*(b+d+f+h)+e)/(4.*w+1.);
c+=(fract(sin(dot(u+fract(ti),vec2(12.9,78.2)))*43758.5)-.5)*.006;gl_FragColor=vec4(c,1.);}`;
export function createUpscale(renderer,draw){
  const rt=()=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false}),A=rt(),B=rt(),
    M=(f,un)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}),
    e=M(EASU,{t:{value:A.texture},n:{value:new THREE.Vector2}}),r=M(RCAS,{t:{value:B.texture},s:{value:.85},ti:{value:0}});
  return{/** where the finished picture goes first */into:A,
    /** w,h: its size; W,H: the size of the screen */
    size(w,h,W,H){if(A.width!==w||A.height!==h){A.setSize(w,h);e.uniforms.n.value.set(w,h)}if(B.width!==W||B.height!==H)B.setSize(W,H)},
    show(ti){draw(e,B);r.uniforms.ti.value=ti;draw(r,null)},
    /** gives the memory back while every dot is drawn */
    rest(){if(B.width>4){A.setSize(4,4);B.setSize(4,4)}}}}
