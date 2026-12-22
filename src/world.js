// Streams the district around the player: detailed cells nearby, a light skyline beyond, plus sky and light.
import * as THREE from 'three';
import {Geo,rgb} from './geo.js';
import {buildMap,raster,BOUNDS,edgeDir,signalState,local,topOf,WALK} from './map.js';
import {building,landmarks,monument,signBoard,SIGNS} from './buildings.js';
import {makeTextures,TEX,SU,solidMat,roadMat,markMat,sandMat,glassMat} from './textures.js';
import {clamp,lerp,smooth,hyp,rng,fbm,noise,TAU} from './util.js';

const CH=130;
export const shore=()=>-1e6;
export const groundY=()=>0;

/* ---------- collision grid ---------- */
export class Collision{
  constructor(){this.g=new Map();this.S=8;const{x0,x1,z0,z1}=BOUNDS;this.w=(x1-x0)/2;this.h=(z1-z0)/2;this.H=new Uint8Array(this.w*this.h)}
  put(x0,z0,x1,z1,o){const S=this.S;for(let i=Math.floor((Math.min(x0,x1)-3)/S);i<=Math.floor((Math.max(x0,x1)+3)/S);i++)for(let j=Math.floor((Math.min(z0,z1)-3)/S);j<=Math.floor((Math.max(z0,z1)+3)/S);j++){const k=i*8192+j;let a=this.g.get(k);if(!a)this.g.set(k,a=[]);a.push(o)}}
  wall(x0,z0,x1,z1){const n=Math.max(1,Math.ceil(hyp(x1-x0,z1-z0)/12));for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(z0,z1,i/n),c=lerp(x0,x1,(i+1)/n),d=lerp(z0,z1,(i+1)/n);this.put(a,b,c,d,{a,b,c,d,r:0})}}
  post(x,z,r){this.put(x-r,z-r,x+r,z+r,{a:x,b:z,c:x,d:z,r})}
  high(x,z,w,d,rot,h){const c=Math.cos(rot),s=Math.sin(rot);for(let i=-w/2+1;i<w/2;i+=1.4)for(let j=-d/2+1;j<d/2;j+=1.4){const X=(x+i*c+j*s-BOUNDS.x0)/2|0,Z=(z-i*s+j*c-BOUNDS.z0)/2|0;if(X>=0&&Z>=0&&X<this.w&&Z<this.h){const k=Z*this.w+X;this.H[k]=Math.max(this.H[k],Math.min(255,h*4))}}}
  height(x,z){const X=(x-BOUNDS.x0)/2|0,Z=(z-BOUNDS.z0)/2|0;return X<0||Z<0||X>=this.w||Z>=this.h?0:this.H[Z*this.w+X]/4}
  // push a circle out of walls; returns contact normal * depth or null
  resolve(p,r){let hit=null;for(let it=0;it<2;it++){const a=this.g.get(Math.floor(p.x/this.S)*8192+Math.floor(p.z/this.S));if(!a)break;let any=false;for(const o of a){const dx=o.c-o.a,dz=o.d-o.b,l=dx*dx+dz*dz,t=l?clamp(((p.x-o.a)*dx+(p.z-o.b)*dz)/l,0,1):0,nx=p.x-o.a-dx*t,nz=p.z-o.b-dz*t,d=hyp(nx,nz),R=r+o.r;if(d<R&&d>1e-5){const k=(R-d)/d;p.x+=nx*k;p.z+=nz*k;hit={x:nx/d,z:nz/d,d:R-d};any=true}}if(!any)break}return hit}
  clear(a,b){const d=hyp(b.x-a.x,b.z-a.z),n=Math.ceil(d/2);for(let i=1;i<n;i++)if(this.height(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n))>1.5)return false;return true}
}

/* ---------- small vegetation, shared shapes ---------- */
const card=(G,c,ax,ay,uv,col,ctr)=>{const n=G.p.length,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[0,1,2].map(i=>c[i]+ax[i]*a+ay[i]*b));G.quad(...q,col,[.62,.62,1.05,1.05],uv);if(ctr)for(let i=n;i<G.p.length;i+=3){const X=q[0];let x=c[0]-ctr[0],y=c[1]-ctr[1]+.5,z=c[2]-ctr[2];const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const C=G.cs,S=G.sn;G.n[i]=x*C+z*S;G.n[i+1]=y;G.n[i+2]=-x*S+z*C}};
function palmShape(G,s,R){const lean=(R()-.5)*.6,H=(6.2+R()*1.6)*s;let px=0,py=0;for(let i=1;i<=9;i++){const t=i/9,x=lean*t*t*2,y=H*t,r0=.25*s*(1.25-(i-1)*.05),r1=.25*s*(1.25-i*.05);G.lathe(px,0,[[r0*.94,py],[r1*1.16,y-.1],[r1*.94,y]],8,i%2?'#8a7862':'#77664f',{ao:.25});px=x;py=y}
  const n=19;for(let i=0;i<n;i++){const a=TAU*i*.382+R()*.3,k=i/n,up=1.25-k*1.55,L=(3.1+R()*.7)*s,dx=Math.sin(a),dz=Math.cos(a),col=k>.85?'#8a7a48':['#5f7f3a','#6f9046','#557234','#7a9850'][i%4],W=.62*s,seg=5;let q=null;for(let j=0;j<=seg;j++){const t=j/seg,o=L*Math.sin(t*1.25)/.95,y=py+(up*t-1.25*t*t)*2.1*s,p=[px+dx*o,y,dz*o];if(q){const v0=.03+.92*(j-1)/seg,v1=.03+.92*t,dr=.2*s*t;for(const sd of[-1,1]){const A=[q[0]+sd*dz*W,q[1]-.24*s*(j>1?1:.4),q[2]-sd*dx*W],B=[p[0]+sd*dz*W,p[1]-.24*s-dr*.3,p[2]-sd*dx*W],u=.293+sd*.195;if(sd<0)G.quad(A,q,p,B,col,[.8,.95,1,.85],[u,v0,.293,v1]);else G.quad(q,A,B,p,col,[.95,.8,.85,1],[.293,v0,u,v1])}}q=p}}
  G.lathe(px,0,[[0,py-1.05*s],[.36*s,py-.6*s],[.18*s,py-.05*s]],6,'#a8743a')}
const CL=[.532,.542,.985,.995],FL=[.532,.03,.985,.48];
function canopy(G,x,y,z,r,h,n,cols,R,uv=CL){for(let i=0;i<n;i++){const a=i*2.4+R(),e=Math.acos(1-1.75*(i+.5)/n),d=.72,c=[x+Math.sin(e)*Math.cos(a)*r*d,y+Math.cos(e)*h*d,z+Math.sin(e)*Math.sin(a)*r*d],b=R()*TAU,t=(R()-.5)*1.1,w=r*(.5+R()*.18);card(G,c,[Math.cos(b)*w,0,Math.sin(b)*w],[-Math.sin(b)*Math.sin(t)*w,Math.cos(t)*w,Math.cos(b)*Math.sin(t)*w],uv,cols[i%cols.length],[x,y,z])}}
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=8;return t}
const speck=(base,amp,n,seed)=>canvas(256,256,(g)=>{g.fillStyle=base;g.fillRect(0,0,256,256);const R=rng(seed);for(let i=0;i<n;i++){const v=R()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${R()*amp})`;const s=1+R()*2.2;g.fillRect(R()*256,R()*256,s,s)}for(let i=0;i<16;i++){const x=R()*256,y=R()*256,r=20+R()*40,q=g.createRadialGradient(x,y,0,x,y,r),v=R()<.5?0:255;q.addColorStop(0,`rgba(${v},${v},${v},${amp*.22})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}});
export const glowTex=()=>tex(canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));
const SIGNBG=['#8a2f22','#1d6b63','#1f3358','#7a4a16','#5b2445','#0f4f55','#f4ead6','#262a30'];
export function signAtlas(){return canvas(1024,2048,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.direction='rtl';SIGNS.forEach((s,i)=>{const x=(i%2)*512,y=(i/2|0)*128;const bg=i===28||i===29?'#1565a8':i===21?'#234a86':i===31?'#0f4f55':SIGNBG[i%8];g.fillStyle=bg;g.fillRect(x,y,512,128);if(i===28||i===29){g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(x+9,y+9,494,110)}else{g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,512,10);g.fillRect(x,y+118,512,10)}g.fillStyle=bg==='#f4ead6'?'#5b2b16':'#fff6e4';let f=74;do{g.font=`700 ${f}px "Readex Pro","Geeza Pro","Noto Naskh Arabic",Tahoma,sans-serif`;f-=3}while(g.measureText(s).width>450);g.fillText(s,x+256,y+68)})})}

/* ---------- sky ---------- */
const KEY=[// hour, zenith, horizon, sun colour, sun power, ambient power, fog
 [0,'#070c1c','#16203a','#8fb0ff',.5,.72,'#121a2e'],[5,'#101a3a','#4a4560','#9fb4ff',.45,.72,'#2b2b42'],[6,'#33508a','#f0a477','#ffb37a',1.5,.8,'#c89a86'],[7.5,'#3f7dc0','#e8d3b6','#ffdcae',2.9,1.15,'#d8cbb8'],[12,'#2f77c4','#cfe0e6','#fff3dc',3.6,1.35,'#cdd8da'],[16,'#3a78bb','#e6d6bb','#ffe2b4',3.2,1.25,'#d9cfbd'],[17.6,'#40609c','#f3b06f','#ffa961',2.5,.95,'#dba77f'],[18.4,'#2b3a70','#e8795a','#ff7f4d',1.1,.7,'#a8686a'],[19.3,'#111a3c','#54466a','#8fa6ff',.45,.72,'#363452'],[20.5,'#080e20','#1a2542','#8fb0ff',.5,.72,'#141d33'],[24,'#070c1c','#16203a','#8fb0ff',.5,.72,'#121a2e']].map(k=>k.map((v,i)=>typeof v==='string'?new THREE.Color(v):v));

const at=(e,s,off)=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]};

export function createWorld(scene,renderer,q){
  const M=buildMap(),col=new Collision(),surf=raster(M),stat={n:0,cells:0};
  /* ground colour map: rgb = open ground, alpha = asphalt */
  const gw=surf.w>>1,gh=surf.h>>1,gd=new Uint8Array(gw*gh*4),PAL=[[214,190,150],[150,140,126],[176,163,144],[98,112,62],[168,157,142],[186,168,138],[84,112,56],[196,170,130]];
  for(let j=0,k=0;j<gh;j++)for(let i=0;i<gw;i++,k+=4){let r=0,g=0,b=0,a=0;for(const o of[0,1,surf.w,surf.w+1]){const v=surf.d[j*2*surf.w+i*2+o],c=PAL[v];r+=c[0];g+=c[1];b+=c[2];a+=v===1?255:0}gd[k]=r/4;gd[k+1]=g/4;gd[k+2]=b/4;gd[k+3]=a/4}
  const gmap=new THREE.DataTexture(gd,gw,gh);gmap.magFilter=THREE.LinearFilter;gmap.minFilter=THREE.LinearMipmapLinearFilter;gmap.generateMipmaps=true;gmap.anisotropy=8;gmap.needsUpdate=true;
  /* materials */
  makeTextures();const mat={solid:solidMat(),leaf:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:TEX.leaf,alphaTest:.42}),glass:glassMat(false),lit:glassMat(true),sign:new THREE.MeshLambertMaterial({emissive:'#ffffff',emissiveIntensity:.05}),road:roadMat(),mark:markMat()};mat.det=mat.walk=mat.solid;
  const atlas=tex(signAtlas());mat.sign.map=atlas;mat.sign.emissiveMap=atlas;
  document.fonts?.load?.('700 60px "Readex Pro"','كرك').then(()=>{atlas.image=signAtlas();atlas.needsUpdate=true}).catch(()=>{});
  mat.leaf.onBeforeCompile=h=>{h.uniforms.uN=SU.night;h.fragmentShader='uniform float uN;\n'+h.fragmentShader;h.fragmentShader=h.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(.2-.17*uN);\n#include <opaque_fragment>')};
  /* a kit draws in a local frame placed anywhere in the world */
  const BK=['solid','det','leaf','glass','lit','sign','road','mark','walk'];
  const buckets=()=>{const c={};for(const k of BK)c[k]=new Geo;c.solid.det=c.det;return c};
  function kit(c,bx,bz,br,R,solidProps){const BC=Math.cos(br),BS=Math.sin(br);let X=bx,Z=bz,A=br;const base=(a,b)=>[bx+a*BC+b*BS,bz-a*BS+b*BC],wp=(a,b)=>{const C=Math.cos(A),S=Math.sin(A);return[X+a*C+b*S,Z-a*S+b*C]};const all=[c.solid,c.det,c.leaf,c.glass,c.lit,c.sign];
    const k={solid:c.solid,det:c.det,glass:c.glass,lit:c.lit,sign:c.sign,lamp:true,R,frame(a,b,r=0){[X,Z]=base(a,b);A=br+r;for(const g of all)g.at(X,Z,A)},
      wall(a,b,d,e){solidProps&&col.wall(...wp(a,b),...wp(d,e))},post(a,b,r){solidProps&&col.post(...wp(a,b),r)},
      rect(cx,cz,w,d,h){if(!solidProps)return;const p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([i,j])=>wp(cx+i,cz+j));for(let i=0;i<4;i++)col.wall(...p[i],...p[(i+1)%4]);const m=wp(cx,cz);col.high(...m,w,d,A,h)},
      solidAt(a,b,w,d,h){solidProps&&col.high(...wp(a,b),w,d,A,h)},r(cx,cz,w,d,h,c1){c.solid.box(cx,0,cz,w,h,d,c1,{ao:.2,topCol:'#cabfa9'});k.rect(cx,cz,w,d,h)},
      palm(a,b,s){const p=wp(a,b);c.leaf.at(p[0],p[1],R()*TAU);palmShape(c.leaf,s,R);c.leaf.at(X,Z,A);if(solidProps)col.post(p[0],p[1],.28)},
      tree(a,b,s){const p=wp(a,b);c.leaf.at(p[0],p[1],R()*TAU);c.leaf.cyl(0,0,0,.2,.14,2.6*s,6,'#6b5138');canopy(c.leaf,0,3.4*s,0,2.3*s,1.7*s,26,['#5f7f3a','#6c8c45','#4f6c31'],R);c.leaf.at(X,Z,A);if(solidProps)col.post(p[0],p[1],.3)},
      bush(a,b,v){canopy(c.leaf,a,.5,b,.85,.7,8,v<.5?['#5f7f3a','#6f8f47']:['#7a9550','#64843c'],R)},bougain(a,b,v){canopy(c.leaf,a,1.9,b,1.25,.9,11,v<.5?['#d8458c','#c23b7a','#5f7f3a']:['#e8853c','#e0592e','#64803f'],R,FL)}};
    k.frame(0,0);return k}
  function emit(c,parent){let near=null;const flat=[];for(const k of BK){const g=c[k];if(!g.count)continue;stat.n+=g.count/3;const m=new THREE.Mesh(g.build(k==='sign'||k==='leaf'),mat[k]);m.castShadow=k==='solid'||k==='leaf';m.receiveShadow=k!=='sign';m.matrixAutoUpdate=false;if(k==='road'||k==='mark'||k==='walk'){m.layers.set(1);flat.push(m)}if(k==='det')near=m;parent.add(m)}return near}
  /* ---- everything that blocks movement is known from the start ---- */
  const cells=new Map(),cellAt=(x,z)=>{const i=Math.floor(x/CH),j=Math.floor(z/CH),k=i+','+j;let c=cells.get(k);if(!c)cells.set(k,c={i,j,x:(i+.5)*CH,z:(j+.5)*CH,b:[],p:[],e:[],g:null,job:null});return c};
  for(const b of M.buildings){cellAt(b.x,b.z).b.push(b);if(b.ty===7)continue;const P=b.pts.map(p=>local(b,...p)),h=topOf(b);P.forEach((p,i)=>col.wall(...p,...P[(i+1)%P.length]));col.high(b.x,b.z,b.w,b.d,b.rot,h);
    if(b.fenced){const L0=-b.w/2-b.y[2],L1=b.w/2+b.y[3],D0=-b.d/2-b.y[1],D1=b.d/2+b.y[0],g=b.gate,W2=(a,c,d,e)=>col.wall(...local(b,a,c),...local(b,d,e));W2(L0,D0,L1,D0);W2(L0,D0,L0,D1);W2(L1,D0,L1,D1);if(g-2.2>L0)W2(L0,D1,g-2.2,D1);if(g+2.2<L1)W2(g+2.2,D1,L1,D1);const m=local(b,(L0+L1)/2,(D0+D1)/2);col.high(...m,L1-L0,D1-D0,b.rot,1.75)}}
  /* street edges per cell, and street furniture */
  const lampPos=[],pools=[],R0=rng(2024),free=(x,z)=>surf.at(x,z)!==1&&col.height(x,z)<.2;
  const nodeNear=(x,z,e)=>hyp(e.a.x-x,e.a.z-z)<e.a.r+2||hyp(e.b.x-x,e.b.z-z)<e.b.r+2;
  const poiBox=(x,z)=>M.pois.some(p=>{const c=Math.cos(p.rot),s=Math.sin(p.rot),dx=x-p.x,dz=z-p.z;return Math.abs(dx*c-dz*s)<p.w/2+1&&Math.abs(dx*s+dz*c)<p.d/2+1});
  for(const e of M.edges){const h=e.w/2,seen=new Set;for(let s=0;s<=e.len;s+=6){const p=at(e,Math.min(s,e.len),0),c=cellAt(p[0],p[1]);if(!seen.has(c)){seen.add(c);c.e.push(e)}}
    if(e.kind==='service'||e.kind==='round')continue;const st=e.kind==='street',gap=st?40:e.kind==='highway'?30:26,H=st?5.8:9;let i=(e.id&1);
    for(let s=e.a.r+7;s<e.len-e.b.r-5;s+=gap){const sd=e.oneway?1:i++%2?1:-1,o=sd*(h+(st?.75:1)),p=at(e,s,o);if(!free(p[0],p[1])||poiBox(p[0],p[1]))continue;const dx=p[3]*sd,dz=-p[2]*sd;cellAt(p[0],p[1]).p.push({t:'lamp',x:p[0],z:p[1],dx,dz,H});lampPos.push(p[0]+dx*1.9,H+.1,p[1]+dz*1.9);pools.push([p[0]+dx*2.6,p[1]+dz*2.6,st?8:11]);col.post(p[0],p[1],.16)}
    if(e.kind==='highway'||e.kind==='arterial'||e.kind==='link')for(let s=e.a.r+12;s<e.len-e.b.r-6;s+=e.kind==='highway'?13:19)for(const sd of e.oneway?[-1,1]:[1,-1]){const med=e.kind==='highway'&&sd<0,p=at(e,s,sd*(h+(med?3.4:1.75)));if(R0()<(med?.9:.62)&&free(p[0],p[1])&&surf.at(p[0]+1.4,p[1])!==1&&surf.at(p[0]-1.4,p[1])!==1&&surf.at(p[0],p[1]+1.4)!==1&&surf.at(p[0],p[1]-1.4)!==1&&!poiBox(p[0],p[1])){cellAt(p[0],p[1]).p.push({t:'palm',x:p[0],z:p[1],s:.78+R0()*.3,bush:med});col.post(p[0],p[1],.28)}}}
  for(const a of M.areas){const xs=a.filter((_,i)=>i%2),zs=a.filter((_,i)=>i&&i%2===0);if(a[0]===3)for(let x=Math.min(...xs)+5;x<Math.max(...xs);x+=11)for(let z=Math.min(...zs)+5;z<Math.max(...zs);z+=11){const X=x+R0()*6-3,Z=z+R0()*6-3;if(surf.at(X,Z)===3&&col.height(X,Z)<.1&&R0()<.6&&!poiBox(X,Z)){cellAt(X,Z).p.push({t:R0()<.35?'palm':'tree',x:X,z:Z,s:.8+R0()*.4});col.post(X,Z,.3)}}}
  // acacia scrub and boulders on open ground
  for(let n=0;n<2600;n++){const x=lerp(BOUNDS.x0+10,BOUNDS.x1-10,R0()),z=lerp(BOUNDS.z0+10,BOUNDS.z1-10,R0()),v=surf.at(x,z);if(v!==0&&v!==5||col.height(x,z)>.1||poiBox(x,z)||fbm(x/170,z/170,2)<(v===5?.35:.5))continue;const k=R0();cellAt(x,z).p.push({t:k<.12?'acacia':k<.6?'scrub':'rock',x,z,s:.6+R0()*.7});if(k<.12)col.post(x,z,.3)}

  /* ---- landmarks and monuments: few, always resident ---- */
  const marks=[];const addMark=(x,z,fn)=>{const c=buckets(),g=new THREE.Group;fn(c);const near=emit(c,g);scene.add(g);marks.push({g,near,x,z})};
  for(const p of M.pois)addMark(p.x,p.z,c=>{const S2=rng(p.x*7+p.z|0);if(p.id==='home'){const h={id:0,ty:0,x:0,z:0,rot:0,w:15,d:12,fl:2,y:[7,3,5,5],pts:[[-7.5,-6],[7.5,-6],[7.5,6],[-7.5,6]],area:180,seed:4242,fenced:true,gate:7.2},k=kit(c,...local(p,-1,0),p.rot+Math.PI/2,S2,true);building(k,h,signBoard);k.frame(0,0);k.rect(0,0,15,12,7);for(const w of[[-12.5,-9,12.5,-9],[-12.5,-9,-12.5,13],[12.5,-9,12.5,13],[-12.5,13,5,13],[9.4,13,12.5,13]])k.wall(...w)}else landmarks[p.id](kit(c,p.x,p.z,p.rot,S2,true),{...p,x:0,z:0})});
  const rounds=[];for(const e of M.edges)if(e.kind==='round'&&!rounds.some(r=>r.has(e))){const set=new Set([e]),st=[e];while(st.length){const q=st.pop();for(const n of[q.a,q.b])for(const f of n.edges)if(f.kind==='round'&&!set.has(f)){set.add(f);st.push(f)}}rounds.push(set)}
  M.roundabouts=rounds.map(r=>{let x=0,z=0,n=0;for(const e of r)for(let s=0;s<e.len;s+=2){const p=at(e,s,0);x+=p[0];z+=p[1];n++}x/=n;z/=n;let q=0;for(const e of r)for(let s=0;s<e.len;s+=2)q+=hyp(at(e,s,0)[0]-x,at(e,s,0)[1]-z)/n;return{x,z,r:q}}).filter(r=>r.r>13).sort((a,b)=>b.r-a.r);
  M.roundabouts.forEach((r,i)=>{r.id=i%2?'mabkhara':'dallah';addMark(r.x,r.z,c=>monument(kit(c,r.x,r.z,0,rng(i+5),true),r))});
  for(const s of M.spots)if(s.id!=='pitch')0;

  /* ---- cell contents, generated a slice at a time ---- */
  const quad4=(G,e,s0,s1,o0,o1,y,c)=>{const a=at(e,s0,o0),b=at(e,s0,o1),d=at(e,s1,o0),f=at(e,s1,o1);G.quad([a[0],y,a[1]],[b[0],y,b[1]],[f[0],y,f[1]],[d[0],y,d[1]],c)};
  function edgeGeo(c,cell,e){const h=e.w/2,mine=s=>{const p=at(e,s,0);return Math.floor(p[0]/CH)===cell.i&&Math.floor(p[1]/CH)===cell.j},{road,mark,walk}=c;
    for(let i=0;i+1<e.pts.length;i++){const s0=e.cum[i],s1=e.cum[i+1],n=Math.max(1,Math.ceil((s1-s0)/16));for(let k=0;k<n;k++){const u=lerp(s0,s1,k/n)+.001,v=lerp(s0,s1,(k+1)/n)-.001;if(mine((u+v)/2))quad4(road,e,u,v,-h,h,.035,'#fff')}if(i||e.a.edges.length>1||1){const p=e.pts[i],q=e.pts[i+1];for(const w of i+2===e.pts.length?[p,q]:[p])if(Math.floor(w[0]/CH)===cell.i&&Math.floor(w[1]/CH)===cell.j)for(let t=0;t<14;t++){const a=TAU*t/14,b=TAU*(t+1)/14;road.tri([w[0],.035,w[1]],[w[0]+Math.sin(a)*h,.035,w[1]+Math.cos(a)*h],[w[0]+Math.sin(b)*h,.035,w[1]+Math.cos(b)*h],'#fff')}}}
    const s0=e.a.r+1,s1=e.len-e.b.r-1,Y='#e3b13a',Wh='#f4f1e8',clear=(s,o)=>{const p=at(e,s,o);return surf.at(p[0],p[1])===1};
    if(s1-s0>5&&e.kind!=='round'&&e.kind!=='service'){const run=(o,wd,col2,on,gap)=>{for(let s=s0;s<s1-.5;s+=on+gap){const t=Math.min(s1,s+on);if(mine((s+t)/2))quad4(mark,e,s,t,o-wd/2,o+wd/2,.06,col2)}};
      if(e.kind==='highway'){run(0,.15,Wh,4,7);run(-h+.45,.16,Y,9,0);run(h-.45,.16,Wh,9,0)}else if(e.kind==='link'){run(-h+.35,.14,Y,9,0);run(h-.35,.14,Wh,9,0)}else if(e.kind==='arterial'){if(!e.oneway){run(-.13,.12,Y,9,0);run(.13,.12,Y,9,0)}run(-h+.35,.12,Wh,9,0);run(h-.35,.12,Wh,9,0)}else run(0,.12,Wh,2,6);
      for(const[n,s]of[[e.a,s0-1.2],[e.b,s1+1.2]]){if(!n.signal||!mine(s))continue;const inb=n===e.b?1:-1;for(let o=-h+.8;o<h-.4;o+=1.05)quad4(mark,e,s-1.2,s+1.2,o-.28,o+.28,.062,Wh);if(!e.oneway||n===e.b)quad4(mark,e,s-inb*2.4-.2,s-inb*2.4+.2,e.oneway?-h+.5:inb>0?.3:-h+.5,e.oneway?h-.5:inb>0?h-.5:-.3,.062,Wh)}
      // zebra ahead of junctions on wider streets is left to signals; give humps to villa streets
      if(e.kind==='street'&&e.len>120){const s=e.len/2;if(mine(s)){quad4(mark,e,s-1.4,s-1,-h+.3,h-.3,.075,Y);quad4(mark,e,s+1,s+1.4,-h+.3,h-.3,.075,Y);quad4(walk,e,s-1,s,-h+.3,h-.3,.1,'#6a6560');quad4(walk,e,s,s+1,-h+.3,h-.3,.1,'#6a6560')}}}
    const W2=WALK(e);if(!W2)return;const step=2.5;for(const sd of[1,-1]){if(e.kind==='round'&&sd<0)continue;const N=Math.ceil(e.len/step);for(let i=0;i<N;i++){const s=e.len*i/N,t=e.len*(i+1)/N;if(!mine((s+t)/2))continue;const m=at(e,(s+t)/2,sd*(h+.55)),n=at(e,(s+t)/2,sd*(h+W2-.3));if(surf.at(m[0],m[1])===1||surf.at(n[0],n[1])===1)continue;const p0=at(e,s,sd*h),p1=at(e,t,sd*h),q0=at(e,s,sd*(h+W2)),q1=at(e,t,sd*(h+W2)),y=.17,f=e.kind==='street'?'#cfc7b8':i%2?'#2e2d2e':'#f1ede3',A=[p0[0],y,p0[1]],B=[p1[0],y,p1[1]],C2=[q1[0],y,q1[1]],D=[q0[0],y,q0[1]],tone=i%3?'#b9ad9b':'#b2a693';
      if(sd<0){walk.quad(D,A,B,C2,tone);walk.quad([p0[0],0,p0[1]],[p1[0],0,p1[1]],B,A,f);walk.quad([q1[0],0,q1[1]],[q0[0],0,q0[1]],D,C2,'#a89c8a')}else{walk.quad(A,D,C2,B,tone);walk.quad([p1[0],0,p1[1]],[p0[0],0,p0[1]],A,B,f);walk.quad([q0[0],0,q0[1]],[q1[0],0,q1[1]],C2,D,'#a89c8a')}}}}
  function* make(cell){const c=buckets(),R=rng(cell.i*7919+cell.j*104729+77);for(const e of cell.e){edgeGeo(c,cell,e);yield}
    for(const b of cell.b){building(kit(c,b.x,b.z,b.rot,R),b,signBoard);yield}
    for(const p of cell.p){const k=kit(c,p.x,p.z,0,R),G=c.solid;if(p.t==='lamp'){G.cyl(0,0,0,.14,.07,p.H,6,'#7d8286');G.beam([0,p.H-.1,0],[p.dx*1.9,p.H+.25,p.dz*1.9],.09,'#7d8286');G.box(p.dx*1.9,p.H+.18,p.dz*1.9,.5,.12,.5,'#e8e4da')}else if(p.t==='palm'){k.palm(0,0,p.s);if(p.bush){k.bush(2.6,.6,R());k.bush(-2.4,-.5,R())}}else if(p.t==='tree')k.tree(0,0,p.s);else if(p.t==='acacia'){const h=2.5*p.s;c.leaf.beam([0,0,0],[.3,h,.1],.2,'#6d5a45');c.leaf.beam([.2,h*.6,0],[-.9,h*1.15,.4],.12,'#6d5a45');canopy(c.leaf,0,h*1.25,0,2.3*p.s,.6*p.s,16,['#7d8a4e','#8c955a','#6d7a44'],R)}else if(p.t==='scrub')canopy(c.leaf,0,.3*p.s,0,.7*p.s,.5*p.s,6,['#8a8a55','#7b7f4a','#9a9562'],R);else{const s=p.s*.6;G.lathe(0,0,[[s*1.1,-.1],[s*(1+R()*.4),s*.5],[s*.6,s*1.05],[0,s*1.15]],6,['#a58d6d','#96805f','#b39a78'][R()*3|0],{flat:true,sx:1+R()*.5})}}
    yield;const g=new THREE.Group;cell.near=emit(c,g);cell.g=g;g.visible=false;scene.add(g);stat.cells++}
  const drop=c=>{c.g.traverse(o=>o.geometry?.dispose());scene.remove(c.g);c.g=c.near=null;stat.cells--};
  /* ---- skyline: one box per building, always drawn, tucked inside the detailed ones ---- */
  {const g=new Geo,cc=['#e9ddc6','#efe6d6','#ddd0ba','#f1ebdf','#d8c8ab'];for(const b of M.buildings){if(b.ty===7)continue;g.at(b.x,b.z,b.rot);const h=topOf(b)-.3,k=b.pts.length>5?.8:1;g.box(0,0,0,Math.max(1,(b.w-.7)*k),h,Math.max(1,(b.d-.7)*k),cc[b.seed%5],{ao:.25,topCol:'#c9bda6'})}const m=new THREE.Mesh(g.build(),mat.solid);m.receiveShadow=false;scene.add(m)}
  /* ---- ground ---- */
  {const xs=[],zs=[];for(let v=-4200;v<=4200;v+=Math.abs(v)<1600?200:650){xs.push(v);zs.push(v)}const g=new THREE.PlaneGeometry(9000,9000,24,24).rotateX(-Math.PI/2);const c=new Float32Array(g.attributes.position.count*3).fill(.62);for(let i=0;i<c.length;i+=3){c[i]=.67;c[i+1]=.53;c[i+2]=.35}g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Mesh(g,sandMat(gmap,BOUNDS));m.receiveShadow=true;m.layers.set(1);m.position.y=-.01;scene.add(m)}
  /* ---- mountains: high to the south and west, open towards the coast ---- */
  {const NA=300,NR=42,p=[],c=[],ix=[],rid=(x,z)=>{let a=1,f=1/560,v=0,w=1,n=0;for(let o=0;o<6;o++){let k=1-Math.abs(noise(x*f+o*17.3,z*f+o*9.1)*2-1);k*=k;v+=k*a*w;n+=a;w=clamp(k*1.6,0,1);a*=.52;f*=2.07}return v/n};
    for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=TAU*i/NA,C=Math.cos(a),S=Math.sin(a),edge=Math.min(1580/Math.max(Math.abs(C),1e-3),1220/Math.max(Math.abs(S),1e-3)),r=edge+2300*Math.pow(j/NR,1.6),x=C*r,z=S*r,base=r-edge,dir=clamp(.5+.62*S-.3*C,.07,1.15),h=smooth(20,620,base)*(30+470*rid(x,z))*dir*(1-.3*smooth(1300,2300,base))+smooth(0,60,base)*10*noise(x/22,z/22)*dir-1.5;p.push(x,h,z);const t=clamp(noise(x/120,z/120)*.6+noise(x/30,h/11)*.4,0,1),q=lerp(.36,.5,t);c.push(q,q*lerp(.73,.79,t),q*lerp(.55,.63,t));if(i&&j){const b=j*(NA+1)+i,d=b-NA-1;ix.push(d-1,b-1,b,d-1,b,d)}}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;let up=0;for(let i=0;i<n.count;i++)up+=n.getY(i);if(up<0)for(let i=0;i<n.array.length;i++)n.array[i]*=-1;const m2=solidMat(.05,true);m2.side=THREE.DoubleSide;m2.onBeforeCompile=(f=>h=>{f(h);h.fragmentShader=h.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))})(m2.onBeforeCompile);scene.add(new THREE.Mesh(g,m2))}
  /* ---- traffic signals ---- */
  const heads=[];{const c=buckets(),k0=c.solid;for(const n of M.nodes)if(n.signal)for(const e of n.edges){if(e.kind==='service'||e.oneway&&e.b!==n)continue;const d=edgeDir(e,n),x=n.x+d[0]*(n.r+.5)+d[1]*(e.w/2+.9),z=n.z+d[1]*(n.r+.5)-d[0]*(e.w/2+.9),k=k0;k.at(x,z,Math.atan2(d[0],d[1]));k.cyl(0,0,0,.11,.09,5.6,6,'#3f4447');k.beam([0,5.4,0],[-3.6,5.7,0],.12,'#3f4447');col.post(x,z,.15);for(const[px,py]of[[0,2.6],[-3.4,4.6]]){k.box(px,py,.1,.42,1.25,.3,'#17191b');const a=Math.atan2(d[0],d[1]);for(let j=0;j<3;j++){const lz=.27;heads.push({n,e,j,x:x+px*Math.cos(a)+lz*Math.sin(a),y:py+1.02-j*.39,z:z-px*Math.sin(a)+lz*Math.cos(a),a})}}}emit(c,scene)}
  const lampMesh=new THREE.InstancedMesh(new THREE.CircleGeometry(.15,12),new THREE.MeshBasicMaterial({toneMapped:false}),Math.max(1,heads.length)),O=new THREE.Object3D,cc=new THREE.Color;heads.forEach((h,i)=>{O.position.set(h.x,h.y,h.z);O.rotation.y=h.a;O.updateMatrix();lampMesh.setMatrixAt(i,O.matrix);lampMesh.setColorAt(i,cc.set('#222'))});lampMesh.frustumCulled=false;scene.add(lampMesh);
  /* ---- night lights ---- */
  const glow=glowTex(),lg=new THREE.BufferGeometry;lg.setAttribute('position',new THREE.Float32BufferAttribute(lampPos,3));const lm=new THREE.PointsMaterial({map:glow,color:'#ffd39a',size:3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,sizeAttenuation:true});const lpts=new THREE.Points(lg,lm);lpts.frustumCulled=false;scene.add(lpts);
  const pg=new Geo;for(const[x,z,r]of pools)pg.quad([x-r,.2,z+r],[x+r,.2,z+r],[x+r,.2,z-r],[x-r,.2,z-r],'#ffffff');const pm=new THREE.MeshBasicMaterial({map:glow,color:'#c98a48',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const pool=new THREE.Mesh(pg.build(true),pm);scene.add(pool);
  const U={cloud:{value:.32},top:{value:new THREE.Color},hor:{value:new THREE.Color},sunC:{value:new THREE.Color},sun:{value:new THREE.Vector3(0,1,0)},night:{value:0},t:{value:0}};
  const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunC,sun;uniform float night,t,cloud;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*8.7)*.08;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(v,sun),0.);c+=sunC*(pow(s,900.)*3.*(1.-night)+pow(s,60.)*.22*(1.-night)+pow(s,6.)*.13*(1.-night));
if(y>.012){vec2 p=v.xz/(v.y+.1);vec2 w=p*.85+vec2(t*.005,t*.002);float a=fb(w+fb(w*2.3)*.5),k=smoothstep(.72-cloud*.62,1.02-cloud*.5,a)*smoothstep(.012,.16,y);float b=fb(w+sun.xz*.16+fb(w*2.3)*.5);float lit=clamp(.55+(a-b)*2.6,0.,1.);vec3 cc=mix(hor*.62+top*.12,mix(hor,sunC*.55+.45,.6)*1.18,lit)*mix(1.,.13,night);cc+=sunC*pow(s,8.)*.45*(1.-night);c=mix(c,cc,k*.9);}
if(night>.05){vec2 g=floor(v.xz/(v.y+.4)*210.);float st=step(.9972,h(g))*smoothstep(.05,.35,y);c+=vec3(.9,.95,1.)*st*night*(.4+.6*h(g+3.));vec3 m=normalize(vec3(-.45,.55,-.6));float a=dot(v,m);c+=vec3(1.,.96,.85)*night*(smoothstep(.9993,.9996,a)*.95+pow(max(a,0.),220.)*.18);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(5200,32,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky);
  scene.fog=new THREE.FogExp2('#cccccc',.00115);const hemi=new THREE.HemisphereLight('#fff','#a08663',1);scene.add(hemi);const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun,sun.target);
  const setShadow=(size,span)=>{sun.castShadow=size>0;if(!size)return;sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null;const c=sun.shadow.camera;c.left=c.bottom=-span;c.right=c.top=span;c.near=10;c.far=460;c.updateProjectionMatrix();W.span=span};
  const pmrem=new THREE.PMREMGenerator(renderer),envScene=new THREE.Scene,envSky=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),skyMat),envG=new THREE.Mesh(new THREE.CircleGeometry(60,24),new THREE.MeshBasicMaterial({color:'#8a7a64'}));envG.rotation.x=-Math.PI/2;envG.position.y=-1;envScene.add(envSky,envG);let envT=null,envH=-9;
  const near=[];const setLights=n=>{while(near.length>n)scene.remove(near.pop());while(near.length<n){const l=new THREE.PointLight('#ffb871',0,30,1.7);scene.add(l);near.push(l)}};let lt=0,wetT=0;
  const c1=new THREE.Color,dir=new THREE.Vector3;let sigT=0;
  // build the nearest missing cell for a few milliseconds each frame; retire far ones
  function stream(x,z,all){const R=all||W.view,list=[];for(const c of cells.values()){const d=hyp(c.x-x,c.z-z);if(c.g){c.g.visible=d<W.view+CH*.6;if(c.near)c.near.visible=d<W.detail+CH*.6;if(d>W.view+CH*2.6)drop(c)}else if(d<R+CH*.6)list.push([d,c]);else c.job=null}
    if(!list.length)return;list.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[,c]of list){c.job??=make(c);for(;;){const s=c.job.next();if(s.done){c.job=null;c.g.visible=true;break}if(!all&&performance.now()-t0>3.5)return}if(!all&&performance.now()-t0>3.5)return}}
  const W={ensure:(x,z,r=190)=>stream(x,z,r),rain:0,wet:0,setLights,U,map:M,surf,col,mat,lamps:lampPos,cells,night:0,span:60,detail:150,stat,setShadow,view:q?.view||600,
    setTime(hr){let i=0;while(KEY[i+1][0]<hr)i++;const a=KEY[i],b=KEY[i+1],t=(hr-a[0])/(b[0]-a[0]),mix=(o,k)=>o.copy(a[k]).lerp(b[k],t);mix(U.top.value,1);mix(U.hor.value,2);mix(sun.color,3);U.sunC.value.copy(sun.color);sun.intensity=lerp(a[4],b[4],t)*1.3;hemi.intensity=lerp(a[5],b[5],t)*.95;mix(scene.fog.color,6);{const o=W.rain;if(o>.01){const g=lerp(.62,.05,W.night);c1.setRGB(g*.8,g*.84,g*.9);U.top.value.lerp(c1,o*.85);U.hor.value.lerp(c1.multiplyScalar(1.12),o*.8);scene.fog.color.lerp(c1,o*.8);sun.intensity*=1-o*.8;hemi.intensity*=1-o*.2}scene.fog.density=.00034+o*.0016;U.cloud.value=.32+o*.6}hemi.color.copy(U.hor.value).lerp(c1.set('#ffffff'),.45);
      const nt=clamp(Math.max(smooth(17.9,19.4,hr),1-smooth(5.3,6.5,hr)),0,1);W.night=nt;U.night.value=nt;const day=hr>5.6&&hr<18.7,an=day?(hr-5.6)/13.1*Math.PI:2.1;dir.set(Math.cos(an)*.95,Math.max(.09,Math.sin(an)*.9),.42).normalize();U.sun.value.copy(dir);if(!day)dir.set(-.45,.7,-.5).normalize();W.sunDir=dir;
      SU.night.value=nt;SU.roomLit.value=smooth(.15,.8,nt);mat.sign.emissiveIntensity=.04+nt*.75;lm.opacity=nt*.95;lpts.visible=nt>.02;pm.opacity=nt*.6;pool.visible=nt>.02;envG.material.color.set('#8a7a64').multiplyScalar(.06+.36*(1-nt));
      if(Math.abs(hr-envH)>.4||envH<0){envH=hr;const o=pmrem.fromScene(envScene,0,.1,100);scene.environment=o.texture;envT?.dispose();envT=o}},
    update(dt,time,focus,cam){U.t.value=time;sky.position.set(cam.x,0,cam.z);const s=W.span,tx=s*2/sun.shadow.mapSize.x*4;const fx=Math.round(focus.x/tx)*tx,fz=Math.round(focus.z/tx)*tx;sun.target.position.set(fx,0,fz);sun.position.set(fx+dir.x*200,dir.y*200,fz+dir.z*200);
      stream(cam.x,cam.z);for(const m of marks){const d=hyp(m.x-cam.x,m.z-cam.z);m.g.visible=d<W.view*1.9;if(m.near)m.near.visible=d<W.detail+90}
      SU.time.value=time;SU.wet.value=W.wet;if((lt-=dt)<0&&near.length){lt=.3;const on=W.night>.05,L=[];if(on)for(let i=0;i<lampPos.length;i+=3){const d=hyp(lampPos[i]-focus.x,lampPos[i+2]-focus.z);if(d<75)L.push([d,i])}L.sort((a,b)=>a[0]-b[0]);near.forEach((l,k)=>{const e=L[k];if(e){l.position.set(lampPos[e[1]],lampPos[e[1]+1]-.3,lampPos[e[1]+2]);l.intensity=W.night*95}else l.intensity=0})}
      sigT-=dt;if(sigT<0){sigT=.25;heads.forEach((h,i)=>{const s=signalState(h.n,h.e,time),on=s==='ryg'[h.j];lampMesh.setColorAt(i,cc.set(on?['#ff3b2b','#ffb52e','#35f08a'][h.j]:['#3a1512','#3a2a10','#10301e'][h.j]))});lampMesh.instanceColor.needsUpdate=true}}
  };
  return W;
}
