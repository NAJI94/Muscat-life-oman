// Finishes of car paint: what the metal does in the light, two colours on one body, and lamps with something inside them.
import * as THREE from 'three';
// metalness, roughness, clear coat, its roughness, reflections, pattern drawn into the paint
export const FIN=[[.3,.42,1,.045,1.25,0],[.72,.36,1,.04,1.35,1],[.15,.78,0,.5,.7,0],[.45,.32,1,.03,1.4,3],[1,.09,1,.02,1.5,0],
  [.35,.52,.22,.4,.95,0],[.8,.3,1,.03,1.4,6],[.6,.3,1,.03,1.4,7],[1,.13,1,.03,1.25,8],[.35,.32,1,.03,1.2,9],[.3,.62,0,.5,.8,9],[.4,.3,1,.04,1.25,11],[1,.36,0,.3,1.15,12],[.6,.32,1,.03,1.35,13]];
// GLSL: weave of carbon, forged chips, brushed lines, flakes; q = place on the body, n = its normal. Patterns fade before they get finer than a pixel
export const PATTERN=`float h31(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}
vec2 flat2(vec3 q,vec3 n){n=abs(n);return n.y>.62?q.xz:n.x>n.z?q.zy:q.xy;}
float weave(vec3 q,vec3 n){vec2 u=flat2(q,n)*92.;float fw=max(fwidth(u.x),fwidth(u.y));vec2 g=floor(u),f=fract(u);float w=step(mod(g.x+g.y,4.),1.5),r=mix(1.-abs(f.x-.5)*1.1,1.-abs(f.y-.5)*1.1,w);return mix(mix(.16,1.,w)*r,.45,smoothstep(.35,1.1,fw));}
float chips(vec3 q,vec3 n){vec2 u=flat2(q,n)*26.;u+=vec2(sin(u.y*1.7),cos(u.x*1.3))*.55;vec2 g=floor(u),f=fract(u);float d=9.,v=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(float(i),float(j));vec3 s=vec3(g+o,3.);vec2 r=o+vec2(h31(s),h31(s+7.))-f;float a=h31(s+2.)*3.14;r=mat2(cos(a),-sin(a),sin(a),cos(a))*r;float e=abs(r.x)*.7+abs(r.y)*1.5;if(e<d){d=e;v=h31(s+5.);}}return mix(v,.45,smoothstep(.4,1.2,max(fwidth(u.x),fwidth(u.y))));}
vec3 finish(float k,vec3 c,vec3 q,vec3 n,inout float ro,inout float me){
if(k<.5)return c;if(k<1.5)return c*(1.+.5*(h31(floor(q*320.))-.45));if(k<3.5)return c*(1.+.22*(h31(floor(q*320.))-.45));if(k<7.5)return c;if(k<8.5)return c*.1+.035;
if(k<10.){float w=weave(q,n);ro=mix(ro+.1,ro,w);return vec3(.011)+w*(vec3(.03)+c*.075);}
if(k<11.5){float w=chips(q,n);ro=mix(ro+.18,ro-.08,w);return vec3(.012)+w*w*(vec3(.06)+c*.14);}
if(k<12.5){vec2 u=flat2(q,n);float a=h31(vec3(floor(u.y*900.),floor(u.x*3.),1.)),fw=fwidth(u.y)*900.;a=mix(a,.5,smoothstep(.5,1.6,fw));ro=ro+(a-.5)*.26;return c*(.86+a*.28);}
float g=h31(floor(q*150.)),s=step(.9,g);ro=mix(ro,.12,s);me=mix(me,1.,s);return mix(c*.9,min(c*1.7+.16,vec3(1.)),s);}
`;
// where the second colour lies: mode, place, normal, D = belt, roof, tail glass, windscreen, L2 = half length
export const TWO=`float twoTone(float t,vec3 o,vec3 n,vec4 D,float L2,float mid){float a=.006;
if(t<.5)return 0.;if(t<1.5)return smoothstep(D.x+.02-a,D.x+.02+a,o.y);
if(t<2.5)return smoothstep(mid+a,mid-a,o.y+o.z*.02);
if(t<3.5)return smoothstep(-a,a,o.x);
if(t<4.5)return smoothstep(-a*2.,a*2.,o.z*.8+(o.y-mid)*.9);
if(t<5.5)return smoothstep(L2*.75,-L2*.75,o.z+(fract(sin(dot(floor(o*90.),vec3(12.9,78.2,37.7)))*43758.5)-.5)*.05);
if(t<6.5)return max(step(D.w+.12,o.z),step(o.z,D.z+.1))*smoothstep(.45,.6,n.y);
return smoothstep(a,-a,abs(o.y-mid-.13-o.z*.035)-.09)*smoothstep(.4,.6,abs(n.x));}
`;
/** the sun in a flat pane of glass is a small sharp glint, not a white cloud */
export const GLINT='#include <lights_fragment_end>\nreflectedLight.directSpecular=smoothstep(vec3(300.),vec3(14000.),reflectedLight.directSpecular)*1.6+min(reflectedLight.directSpecular,vec3(.12));';
/* ---- lamps ---- */
// one number per car tells its lamps what to do: 1 in reverse, +2 the signal on its +x side is lit, +4 the one on its -x side
export const SIGNAL=`float sgOn(float k,float x){k=floor(k+.5);return x>0.?step(1.5,mod(k,4.)):step(3.5,k);}\nfloat rvOn(float k){return mod(floor(k+.5),2.);}\n`;
// Which part of a lens is the indicator, in metres: [x, y, half width, half height]. The outer end of a wide lens, a band across a tall
// one; where the glass has a hole there, the next best place. T = pieces of glass as [x, y, area]
export function signalPart(T,x0,x1,y0,y1){const w=x1-x0,h=y1-y0,tall=w/h<.75,hw=tall?w/2+.04:Math.min(.25*w+.03,.085),hh=tall?Math.min(.17*h,.075):Math.min(h/2+.02,.075),cx=tall?(x0+x1)/2:x1-hw+.02,C=(tall?[.69,.5,.85,.3,.12]:[.5,.75,.25,.95,.05]).map(k=>[cx,y0+h*k,hw,hh]);if(!tall)for(const k of[.6,.3])C.push([x0+w*k,(y0+y1)/2,hw,hh]);
  const A=C.map(c=>T.reduce((s,q)=>s+(Math.abs(q[0]-c[0])<c[2]&&Math.abs(q[1]-c[1])<c[3]?q[2]:0),0)),m=Math.max(...A);if(m<=0){const q=T.reduce((a,b)=>b[2]>a[2]?b:a);return[q[0],q[1],hw,hh]}return C[A.findIndex(a=>a>m*.16)]}
// each corner of a lamp learns where it lies in its own cluster: across, up, width, height
// clear glass more than a metre behind the nose is a mirror or a rear lens, not a headlamp: it never lights with them
export function bakeLamp(g,body,back,off){const p=g.attributes.position,ix=g.index?.array,n=p.count,o=new Float32Array(n*4);g.setAttribute('lq',new THREE.BufferAttribute(o,4));g.setAttribute('sv',new THREE.BufferAttribute(new Float32Array(n*2).fill(9),2));if(!ix||!n)return g;const S=[];let nose=-99,side=99,tail=99;if(body){const q=body.attributes.position;side=0;for(let i=0;i<q.count;i++){nose=Math.max(nose,q.getZ(i));tail=Math.min(tail,q.getZ(i));if(q.getY(i)<.75)side=Math.max(side,Math.abs(q.getX(i)))}nose=back?0:nose-1.25;side=side<.4?99:side+.03}const far=i=>off&&off(Math.abs(p.getX(i)),p.getY(i),p.getZ(i))?true:back?p.getZ(i)>Math.min(.6,tail+1.15):p.getZ(i)<nose||Math.abs(p.getX(i))>side-(p.getY(i)>1?.09:0);if(body)back=back?1:0;for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i],ix[i+1],ix[i+2]],ux=p.getX(b)-p.getX(a),uy=p.getY(b)-p.getY(a),vx=p.getX(c)-p.getX(a),vy=p.getY(c)-p.getY(a),w=Math.abs(ux*vy-uy*vx);if(w>1e-9&&!far(a))S.push([Math.abs(p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getY(a)+p.getY(b)+p.getY(c))/3,w,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3])}
  if(!S.length){if(body)for(let i=0;i<n;i++)if(far(i))o[i*4+3]=-1;return g}{const lo=S.filter(q=>q[1]<1.75);if(lo.length&&lo.length<S.length)S.splice(0,S.length,...lo)}{const hi=S.filter(q=>q[1]>.62),A=L=>L.reduce((s,q)=>s+q[2],0);if(hi.length&&hi.length<S.length&&A(hi)>A(S)*.2)S.splice(0,S.length,...hi)}const pick=(k,f)=>{const L=[...S].sort((a,b)=>a[k]-b[k]),T=L.reduce((s,q)=>s+q[2],0);let s=0;for(const q of L){s+=q[2];if(s>=T*f)return q[k]}return L[L.length-1][k]},x0=pick(0,.03),x1=pick(0,.97),y0=pick(1,.05),y1=pick(1,.95),w=Math.max(.04,x1-x0),h=Math.max(.03,y1-y0);const on=(x,y)=>{let b=null,bd=1e9;for(const q of S){const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=q}}return[b[0],b[1],b[3]]},sp=signalPart(S,x0,x1,y0,y1),sv=new Float32Array(n*2);g.setAttribute('sv',new THREE.BufferAttribute(sv,2));for(let i=0;i<n;i++){sv[i*2]=far(i)?9:(Math.abs(p.getX(i))-sp[0])/sp[2];sv[i*2+1]=(p.getY(i)-sp[1])/sp[3]}g.userData.sg=on(sp[0],sp[1]);g.userData.at=on(pick(0,.5),pick(1,.5));for(let i=0;i<n;i++){o[i*4]=(Math.abs(p.getX(i))-x0)/w;o[i*4+1]=(p.getY(i)-y0)/h;o[i*4+2]=w;o[i*4+3]=far(i)?-h:h}return g}
// how far out on the wheel a corner lies, 1 = the tread
export function bakeWheel(g){const p=g.attributes.position,n=p.count,o=new Float32Array(n);let R=.01;for(let i=0;i<n;i++)R=Math.max(R,Math.hypot(p.getY(i),p.getZ(i)));for(let i=0;i<n;i++)o[i]=Math.hypot(p.getY(i),p.getZ(i))/R;g.setAttribute('wq',new THREE.BufferAttribute(o,1));return g}
const hook=(m,k,f)=>{const o=m.onBeforeCompile,pk=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey():'';m.onBeforeCompile=(h,r)=>{o?.call(m,h,r);f(h)};m.customProgramCacheKey=()=>pk+'|'+k;return m};
// a lens over reflectors in front; ribs, a bright bar for braking and a clear window for reversing behind. rvf = in reverse
export const lamp=rear=>hook(new THREE.MeshStandardMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide,roughness:.1,metalness:0,envMapIntensity:.8}),'lamp'+!!rear,h=>{h.vertexShader='attribute vec4 lq;attribute vec2 sv;attribute float rvf;varying vec2 vSv;varying vec4 vLq;varying float vRv;varying float vSx;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLq=lq;vRv=rvf;vSx=position.x;vSv=sv;');
  h.fragmentShader='varying vec2 vSv;varying vec4 vLq;varying float vRv;varying float vSx;\n'+SIGNAL+h.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(vLq.w<0.)diffuseColor.rgb=${rear?'vec3(.5,.13,.03)':'vec3(.4,.42,.44)'};else{vec3 L=diffuseColor.rgb;vec2 q=vLq.xy;float a=vLq.z/max(vLq.w,.01),in1=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*step(.001,vLq.z),fw=max(fwidth(q.x)*a,fwidth(q.y));
${rear?`/* a guide of light along the rim of the cluster, small reflectors inside it, and a dark tinted glass over both when nothing is lit */
float hot=smoothstep(.75,1.05,L.r),night=smoothstep(.3,.5,L.r),rim=min(min(q.x,1.-q.x)*a,min(q.y,1.-q.y)),line=smoothstep(.085,.03,abs(rim-.17)),rib=.86+.14*sin(q.y*vLq.w*420.);rib=mix(rib,.93,smoothstep(.05,.2,fw));
vec2 cl=(fract(vec2(q.x*a,q.y)*6.)-.5)*2.;float cell=smoothstep(.95,.35,length(cl))*step(.24,rim),fine=smoothstep(.22,.07,fw);cell=mix(.45,cell,fine);
float off=(.62+.42*q.y)*rib+line*.5+cell*.22,on=.46+line*1.25+cell*.2,br=.95+line*.55+cell*.75;L*=mix(1.,mix(mix(off,on,night),br,hot),in1*smoothstep(.45,.15,fw));
`:`float n=clamp(floor(a+.35),1.,3.);vec2 c=vec2(fract(q.x*n)-.5,q.y-.5)*vec2(a/n,1.);float r=length(c),on=smoothstep(.85,1.25,max(L.r,L.g)),bowl=smoothstep(.47,.42,r),lens=smoothstep(.25,.21,r),ring=smoothstep(.05,.0,abs(r-.33)),rays=.9+.1*sin(atan(c.y,c.x)*26.),drl=smoothstep(.13,.07,abs(q.y-.1));
float off=.34+bowl*.3*rays+ring*.45-lens*.22+lens*smoothstep(.12,.0,length(c-vec2(-.05,.07)))*.5+drl*.35,lit=.62+bowl*.35+1.1*exp(-r*r*16.)+drl*.5;L*=mix(1.,mix(off,lit,on),in1*smoothstep(.5,.2,fw));`}
{float sg=sgOn(vRv,vSx);if(sg>.5){vec2 e=max(fwidth(vSv),vec2(.02)),k=smoothstep(1.+e,1.-e,abs(vSv));float z=k.x*k.y*step(.001,vLq.z);
L=mix(L,vec3(1.,.36,.02)*(1.9+.5*sin(q.y*vLq.w*420.)*smoothstep(.2,.05,fw)),z);}}
totalEmissiveRadiance+=L;diffuseColor.rgb=L*.06;}`)});
// tyres are dull rubber with a tread and a moulded wall, rims are metal
export const wheelMat=()=>hook(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45,side:THREE.DoubleSide}),'wheel',h=>{h.vertexShader='attribute float wq;varying float vWq;varying vec3 vWp;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWq=wq;vWp=position;');
  h.fragmentShader='varying float vWq;varying vec3 vWp;float ty=0.,wl=0.;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{wl=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));ty=smoothstep(.62,.68,vWq)*smoothstep(.075,.045,wl);float an=atan(vWp.y,vWp.z),fa=fwidth(an);if(fa>3.)fa=.0;float g=an*13.4+sign(vWp.x)*vWp.x*9.,bl=smoothstep(.12,.2,abs(fract(g)-.5)*2.)*smoothstep(.0,.05,abs(fract(vWp.x*14.)-.5));bl=mix(bl,.8,smoothstep(.01,.05,fa));
float wall=smoothstep(.965,.94,vWq),line=smoothstep(.006,.0,abs(vWq-.9))+smoothstep(.006,.0,abs(vWq-.76)),txt=step(.80,vWq)*step(vWq,.86)*step(.5,fract(an*4.6))*step(.0,sin(an*2.))*step(.4,fract(an*23.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.017,.018)*mix(mix(.35,1.,bl),1.+line*.5+txt*.55*smoothstep(.05,.01,fa),wall),ty);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.55,.24,smoothstep(.02,.35,wl)),.93,ty);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(mix(.35,.9,smoothstep(.02,.3,wl)),0.,ty);')});
// light seldom reaches the underside and the bottom of the doors: gives the body weight on the road
export const ground=m=>hook(m,'ground',h=>{h.vertexShader='varying vec2 vGr;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGr=vec2(position.y,normal.y);');h.fragmentShader='varying vec2 vGr;\n'+h.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=mix(.42,1.,smoothstep(-.95,.05,vGr.y))*mix(.74,1.,smoothstep(.12,.55,vGr.x));\n#include <opaque_fragment>')});
