// Procedural PBR textures and the shared surface shaders. Everything tiles and is generated once at start.
import * as THREE from 'three';
import {rng,clamp,lerp,smooth,TAU} from './util.js';
const N=512;
function field(per,oct,seed,ridge){ // tileable fractal value noise, 0..1
  const out=new Float32Array(N*N);let amp=1,sum=0;for(let o=0;o<oct;o++){const p=per<<o;if(p>N)break;const R=rng(seed+o*97),g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=R();const c=N/p;
    for(let y=0;y<N;y++){const fy=y/c,j=fy|0,v=fy-j,sv=v*v*(3-2*v),j1=(j+1)%p;for(let x=0;x<N;x++){const fx=x/c,i=fx|0,u=fx-i,su=u*u*(3-2*u),i1=(i+1)%p;let n=lerp(lerp(g[j*p+i],g[j*p+i1],su),lerp(g[j1*p+i],g[j1*p+i1],su),sv);if(ridge)n=1-Math.abs(n*2-1);out[y*N+x]+=n*amp}}sum+=amp;amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=sum;return out}
function cracks(cells,seed){ // distance to voronoi borders, tileable
  const R=rng(seed),P=[];for(let j=0;j<cells;j++)for(let i=0;i<cells;i++)P.push([(i+.15+R()*.7)/cells,(j+.15+R()*.7)/cells]);const o=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,ci=u*cells|0,cj=v*cells|0;let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[((cj+j+cells)%cells)*cells+(ci+i+cells)%cells];let dx=Math.abs(q[0]-u),dy=Math.abs(q[1]-v);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=Math.sqrt(dx*dx+dy*dy)*cells;if(d<a){b=a;a=d}else if(d<b)b=d}o[y*N+x]=b-a}return o}
function pack(fn,srgb){const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const c=fn(i,i%N,i/N|0);for(let k=0;k<4;k++)d[i*4+k]=clamp(c[k]??1,0,1)*255}const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
export const TEX={};
export function makeTextures(){
  const fine=field(64,3,1),mid=field(8,5,2),low=field(3,4,3),grit=field(128,2,4),rg=field(4,5,5,1),cr=cracks(5,6),cr2=cracks(11,7);
  // asphalt: r albedo, g height, b puddle mask, a roughness detail
  TEX.asphalt=pack(i=>{const k=smooth(.05,.0,cr[i])*smooth(.45,.62,mid[i])*.9,patch=smooth(.58,.6,low[i]);return[.5+(grit[i]-.5)*.55+(mid[i]-.5)*.28-k*.35-patch*.08,.5+(grit[i]-.5)*.8+(fine[i]-.5)*.4-k*.5,low[i]*.62+mid[i]*.38,grit[i]]});
  // plaster / stone: r fine tone, g broad stain, b height
  TEX.wall=pack(i=>[.5+(fine[i]-.5)*.5+(mid[i]-.5)*.6,low[i]*.6+mid[i]*.4,.5+(mid[i]-.5)*.7+(fine[i]-.5)*.6-smooth(.03,0,cr2[i])*smooth(.55,.7,low[i])*.4,1]);
  // interlocking paving: r tone, g height
  TEX.pave=pack((i,x,y)=>{const w=64,h=32,row=y/h|0,ox=(x+(row%2)*w/2)%w,oy=y%h,e=Math.min(ox,w-ox,oy,h-oy),id=((((x+(row%2)*w/2)%N)/w|0)*7+row*13)%9/9;return[.5+(id-.5)*.28+(fine[i]-.5)*.3-smooth(3,0,e)*.3+(mid[i]-.5)*.25,smooth(0,4,e)*.7+fine[i]*.3,low[i],1]});
  // sand and gravel: r tone, g height, b dry scrub mask
  TEX.sand=pack((i,x,y)=>{const rip=Math.sin((y/N*14+mid[i]*2.2)*TAU)*.5+.5;return[.5+(mid[i]-.5)*.55+(grit[i]-.5)*.28+(rip-.5)*.07,.45+(rip-.5)*.18+(grit[i]-.5)*.5+(fine[i]-.5)*.3,low[i],1]});
  TEX.rock=pack(i=>[.5+(rg[i]-.5)*.9+(fine[i]-.5)*.3,mid[i],rg[i]*.8+fine[i]*.2,1]);
  TEX.leaf=leafAtlas();return TEX}
function leafAtlas(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),R=rng(12);g.fillStyle='#fff';g.fillRect(0,984,60,40);
  // frond: x 100..500, tip at the top
  g.lineCap='round';for(let y=1000;y>60;y-=7){const t=(1000-y)/940,L=190*Math.pow(Math.sin(Math.PI*Math.min(1,t*.93+.07)),.6);for(const s of[-1,1]){const v=150+R()*105|0;g.strokeStyle=`rgb(${v},${v},${v*.92|0})`;g.lineWidth=5.5-t*2.2;g.beginPath();g.moveTo(300,y);g.quadraticCurveTo(300+s*L*.55,y-26,300+s*L,y-62+R()*16);g.stroke()}}g.strokeStyle='#f3e6b8';g.lineWidth=9;g.beginPath();g.moveTo(300,1010);g.lineTo(300,70);g.stroke();
  // foliage cluster: 540..1010 square at the top
  for(let i=0;i<620;i++){const a=R()*TAU,r=Math.sqrt(R())*205,x=776+Math.cos(a)*r,y=236+Math.sin(a)*r,s=11+R()*15,v=(120+R()*135)*(1-r/900)|0;g.save();g.translate(x,y);g.rotate(R()*TAU);g.fillStyle=`rgb(${v},${v},${v*.9|0})`;g.beginPath();g.ellipse(0,0,s,s*.42,0,0,TAU);g.fill();g.restore()}
  // flowering cluster below it
  for(let i=0;i<520;i++){const a=R()*TAU,r=Math.sqrt(R())*200,x=776+Math.cos(a)*r,y=760+Math.sin(a)*r,s=12+R()*13,v=150+R()*105|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();for(let k=0;k<3;k++){const b=a+k*2.09;g.ellipse(x+Math.cos(b)*s*.5,y+Math.sin(b)*s*.5,s*.6,s*.4,b,0,TAU)}g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

// uniforms shared by all surfaces: wetness, mirror image, night
export const SU={wet:{value:0},mirror:{value:null},mirrorM:{value:new THREE.Matrix4},mirrorOn:{value:0},night:{value:0},time:{value:0},roomLit:{value:0}};
const BUMP=`vec3 bmp(vec3 n,float h,float k){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,n),R2=cross(n,sx);float d=dot(sx,R1);vec3 g=sign(d)*(dFdx(h)*R1+dFdy(h)*R2)*k;return normalize(abs(d)*n-g);}`;
function hook(m,frag,after,extra='',out=''){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:m.userData.tex},tB:{value:TEX.pave},uWet:SU.wet,uMir:SU.mirror,uMirM:SU.mirrorM,uMirOn:SU.mirrorOn,uNight:SU.night,uTime:SU.time,uRoom:SU.roomLit});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vWN;varying vec4 vM;uniform mat4 uMirM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vWN=normal;vM=uMirM*vec4(position,1.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW,vWN;varying vec4 vM;uniform sampler2D tA,tB,uMir;uniform float uWet,uMirOn,uNight,uTime,uRoom;float gH=0.,gW=0.,gR=0.;${extra}`).replace('void main() {',BUMP+'\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>\n'+frag).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat bf=1.-smoothstep(12.,70.,length(vViewPosition));\n'+after).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,gW);').replace('#include <opaque_fragment>',out+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>frag+after+extra+out;return m}
// planar reflection: sharp in puddles, faint grazing sheen when dry
const MIRROR=`{float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.),fr=.03+.97*pow(1.-nv,5.);if(uMirOn>.5){vec4 q=vM;vec2 p=q.xy/q.w+normal.xy*0.+vec2(gH-.5,gR-.5)*mix(.03,.006,gW);vec3 r=texture2D(uMir,p,mix(3.6,.3,gW)).rgb;float k=mix(fr*.3,clamp(.1+fr*1.05,0.,.92),gW);outgoingLight=mix(outgoingLight,r,k);}}`;
export function solidMat(scale=1,rock){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:.55});m.userData.tex=rock?TEX.rock:TEX.wall;
  return hook(m,`{vec3 a=abs(vWN);vec2 u=a.y>.6?vW.xz:a.x>a.z?vW.zy:vW.xy;u*=${scale.toFixed(3)};vec3 t=texture2D(tA,u*.22).rgb,s=texture2D(tA,u*.037+.3).rgb;float flat_=step(.6,vWN.y)*step(vW.y,.4);
if(flat_>.5&&${rock?'false':'true'}){vec4 p=texture2D(tB,vW.xz*.32);diffuseColor.rgb*=.6+.72*p.r;diffuseColor.rgb*=.86+.24*s.g;gH=p.g;gW=uWet*smoothstep(.62,.35,p.b)*.55;diffuseColor.rgb*=1.-uWet*.32;}
else{diffuseColor.rgb*=.8+.36*t.r;diffuseColor.rgb*=.78+.4*s.g;gH=t.b;${rock?'diffuseColor.rgb*=.62+.7*s.b;':`float wl=1.-step(.6,a.y);float st=texture2D(tA,vec2(u.x*.5,u.y*.02)).r;diffuseColor.rgb*=1.-wl*.13*smoothstep(.5,.75,st);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.6,.46),wl*(1.-smoothstep(0.,1.1+t.r,vW.y))*.5);`}diffuseColor.rgb*=1.-uWet*.12;}}`,`normal=bmp(normal,gH,${rock?'1.6':'.035'}*bf);`)}
export function roadMat(){const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.88,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});m.userData.tex=TEX.asphalt;
  return hook(m,`{vec4 t=texture2D(tA,vW.xz*.16),l=texture2D(tA,vW.zx*.021+.2),z=texture2D(tA,vW.xz*.045);float tone=(.45+1.1*t.r)*(.8+.4*l.r);diffuseColor.rgb=vec3(.108,.107,.112)*tone;gH=t.g;gR=z.g;float pud=smoothstep(.53,.44,l.b+(z.b-.5)*.35);gW=uWet*mix(.34,1.,pud);diffuseColor.rgb*=1.-gW*.55;}`,`normal=bmp(normal,gH,.022*bf*(1.-gW*.92));`,'',MIRROR)}
export function markMat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});m.userData.tex=TEX.asphalt;return hook(m,`{vec4 t=texture2D(tA,vW.xz*.16),z=texture2D(tA,vW.zx*.021+.2);diffuseColor.rgb*=.55+.6*t.r;if(t.g+z.r*.35<.42)discard;gH=t.g;gR=t.r;gW=uWet*mix(.34,1.,smoothstep(.53,.44,z.b))*.8;diffuseColor.rgb*=1.-gW*.3;}`,'','',MIRROR)}
export function sandMat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,envMapIntensity:.4});m.userData.tex=TEX.sand;
  return hook(m,`{vec3 t=texture2D(tA,vW.xz*.11).rgb,l=texture2D(tA,vW.zx*.013).rgb,f=texture2D(tA,vW.xz*.55).rgb;diffuseColor.rgb*=.62+.76*mix(t.r,f.r,.4);diffuseColor.rgb*=.82+.36*l.r;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.5),smoothstep(.55,.7,l.b)*.55);gH=t.g*.6+f.g*.4;diffuseColor.rgb*=1.-uWet*.28;gW=uWet*.25*smoothstep(.5,.4,l.b);}`,'normal=bmp(normal,gH,.05*bf);')}
// windows: reflective glass with parallax rooms behind it
export function glassMat(lit){const m=new THREE.MeshStandardMaterial({color:'#0d1518',roughness:.07,metalness:.25,envMapIntensity:1.25});m.userData.tex=TEX.wall;
  return hook(m,'','',`float h1(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}`,`{vec3 n=normalize(vWN);if(abs(n.y)<.5){vec3 tg=normalize(vec3(n.z,0.,-n.x));vec3 vd=normalize(vW-cameraPosition);vec3 d=vec3(dot(vd,tg),vd.y,max(-dot(vd,n),.05));vec2 sz=vec2(3.5,3.3);vec2 q=vec2(dot(vW,tg),vW.y)/sz;vec2 id=floor(q);vec3 o=vec3(fract(q)*sz,0.);float dep=3.4;vec3 iv=1./d;float tx=((d.x>0.?sz.x:0.)-o.x)*iv.x,ty=((d.y>0.?sz.y:0.)-o.y)*iv.y,tz=dep*iv.z;float tt=min(tx,min(ty,tz));vec3 hp=o+d*tt;float r=h1(vec3(id,floor(dot(vW,n)*.3)));vec3 wc=mix(vec3(.78,.66,.5),vec3(.62,.7,.72),step(.6,r));vec3 c=wc*(tt==tz?1.:tt==tx?.72:d.y>0.?.95:.42);if(tt==tz){float cb=step(.25,fract(r*7.))*step(hp.y,1.1+r)*step(abs(hp.x-1.7),.9);c=mix(c,vec3(.24,.15,.1)*(1.+r),cb);}c*=1.-hp.z*.13;float cur=step(.45,fract(r*13.))*step(abs(fract(q.x)-.5)*2.,2.)*smoothstep(.0,.04,abs(fract(q.x+r)-.5)-.24);c=mix(c,mix(vec3(.75,.68,.55),vec3(.45,.2,.18),step(.7,r))*(.75+.25*sin(vW.x*40.+vW.z*40.)),cur);
float on=${lit?'step(.16,r)':'step(.93,r)*.6'};vec3 warm=mix(vec3(1.,.72,.4),vec3(.8,.92,1.),step(.82,fract(r*5.)));float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);outgoingLight+=c*(.1*(1.-uNight)+on*uRoom*warm*1.5)*(1.-fr);}}`)}
