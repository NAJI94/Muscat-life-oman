// Builds and lights the district: terrain, roads, buildings, sea, sky and the static collision grid.
import * as THREE from 'three';
import {Geo,smoothN} from './geo.js';
import {buildMap,raster,BOUNDS,edgeDir,signalState,warp} from './map.js';
import {villa,shops,landmarks,monument,signBoard,SIGNS} from './buildings.js';
import {makeTextures,TEX,SU,solidMat,roadMat,markMat,sandMat,glassMat} from './textures.js';
import {clamp,lerp,smooth,hyp,rng,fbm,noise,TAU} from './util.js';

const CH=150;
export const shore=x=>-492+warp(x,-470)[1]+470;
export function groundY(x,z){const s=shore(x)-z;return s<0?0:-Math.min(4,s*s*.0035+s*.02)}

/* ---------- collision grid ---------- */
export class Collision{
  constructor(){this.g=new Map();this.S=8;const{x0,x1,z0,z1}=BOUNDS;this.w=(x1-x0)/2;this.h=(z1-z0)/2;this.H=new Uint8Array(this.w*this.h)}
  put(x0,z0,x1,z1,o){const S=this.S;for(let i=Math.floor((Math.min(x0,x1)-3)/S);i<=Math.floor((Math.max(x0,x1)+3)/S);i++)for(let j=Math.floor((Math.min(z0,z1)-3)/S);j<=Math.floor((Math.max(z0,z1)+3)/S);j++){const k=i*4096+j;let a=this.g.get(k);if(!a)this.g.set(k,a=[]);a.push(o)}}
  wall(x0,z0,x1,z1){const n=Math.max(1,Math.ceil(hyp(x1-x0,z1-z0)/12));for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(z0,z1,i/n),c=lerp(x0,x1,(i+1)/n),d=lerp(z0,z1,(i+1)/n);this.put(a,b,c,d,{a,b,c,d,r:0})}}
  post(x,z,r){this.put(x-r,z-r,x+r,z+r,{a:x,b:z,c:x,d:z,r})}
  high(x,z,w,d,rot,h){const c=Math.cos(rot),s=Math.sin(rot);for(let i=-w/2+1;i<w/2;i+=1.4)for(let j=-d/2+1;j<d/2;j+=1.4){const X=(x+i*c+j*s-BOUNDS.x0)/2|0,Z=(z-i*s+j*c-BOUNDS.z0)/2|0;if(X>=0&&Z>=0&&X<this.w&&Z<this.h){const k=Z*this.w+X;this.H[k]=Math.max(this.H[k],Math.min(255,h*4))}}}
  height(x,z){const X=(x-BOUNDS.x0)/2|0,Z=(z-BOUNDS.z0)/2|0;return X<0||Z<0||X>=this.w||Z>=this.h?0:this.H[Z*this.w+X]/4}
  // push a circle out of walls; returns contact normal * depth or null
  resolve(p,r){let hit=null;for(let it=0;it<2;it++){const a=this.g.get(Math.floor(p.x/this.S)*4096+Math.floor(p.z/this.S));if(!a)break;let any=false;for(const o of a){const dx=o.c-o.a,dz=o.d-o.b,l=dx*dx+dz*dz,t=l?clamp(((p.x-o.a)*dx+(p.z-o.b)*dz)/l,0,1):0,nx=p.x-o.a-dx*t,nz=p.z-o.b-dz*t,d=hyp(nx,nz),R=r+o.r;if(d<R&&d>1e-5){const k=(R-d)/d;p.x+=nx*k;p.z+=nz*k;hit={x:nx/d,z:nz/d,d:R-d};any=true}}if(!any)break}return hit}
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
function signAtlas(){return canvas(1024,2048,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.direction='rtl';SIGNS.forEach((s,i)=>{const x=(i%2)*512,y=(i/2|0)*128;const bg=i===28||i===29?'#1565a8':i===21?'#234a86':i===31?'#0f4f55':SIGNBG[i%8];g.fillStyle=bg;g.fillRect(x,y,512,128);if(i===28||i===29){g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(x+9,y+9,494,110)}else{g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,512,10);g.fillRect(x,y+118,512,10)}g.fillStyle=bg==='#f4ead6'?'#5b2b16':'#fff6e4';let f=74;do{g.font=`700 ${f}px "Readex Pro","Geeza Pro","Noto Naskh Arabic",Tahoma,sans-serif`;f-=3}while(g.measureText(s).width>450);g.fillText(s,x+256,y+68)})})}

/* ---------- sky ---------- */
const KEY=[// hour, zenith, horizon, sun colour, sun power, ambient power, fog
 [0,'#070c1c','#16203a','#8fb0ff',.5,.72,'#121a2e'],[5,'#101a3a','#4a4560','#9fb4ff',.45,.72,'#2b2b42'],[6,'#33508a','#f0a477','#ffb37a',1.5,.8,'#c89a86'],[7.5,'#3f7dc0','#e8d3b6','#ffdcae',2.9,1.15,'#d8cbb8'],[12,'#2f77c4','#cfe0e6','#fff3dc',3.6,1.35,'#cdd8da'],[16,'#3a78bb','#e6d6bb','#ffe2b4',3.2,1.25,'#d9cfbd'],[17.6,'#40609c','#f3b06f','#ffa961',2.5,.95,'#dba77f'],[18.4,'#2b3a70','#e8795a','#ff7f4d',1.1,.7,'#a8686a'],[19.3,'#111a3c','#54466a','#8fa6ff',.45,.72,'#363452'],[20.5,'#080e20','#1a2542','#8fb0ff',.5,.72,'#141d33'],[24,'#070c1c','#16203a','#8fb0ff',.5,.72,'#121a2e']].map(k=>k.map((v,i)=>typeof v==='string'?new THREE.Color(v):v));

export function createWorld(scene,renderer,q){
  const M=buildMap(),R=rng(77),col=new Collision(),surf=raster(M),solidTris={n:0};
  /* materials */
  makeTextures();const mat={solid:solidMat(),leaf:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:TEX.leaf,alphaTest:.42}),glass:glassMat(false),lit:glassMat(true),
    sign:new THREE.MeshLambertMaterial({emissive:'#ffffff',emissiveIntensity:.05})};
  const atlas=tex(signAtlas());mat.sign.map=atlas;mat.sign.emissiveMap=atlas;
  // redraw the sign lettering once the web font arrives
  document.fonts?.load?.('700 60px "Readex Pro"','كرك').then(()=>{atlas.image=signAtlas();atlas.needsUpdate=true}).catch(()=>{});
  mat.leaf.onBeforeCompile=h=>{h.uniforms.uN=SU.night;h.fragmentShader='uniform float uN;\n'+h.fragmentShader;h.fragmentShader=h.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(.2-.17*uN);\n#include <opaque_fragment>')};
  /* chunked kit */
  const chunks=new Map(),lampPos=[],pools=[];
  const chunkOf=(x,z)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);let c=chunks.get(k);if(!c)chunks.set(k,c={solid:new Geo,det:new Geo,leaf:new Geo,glass:new Geo,lit:new Geo,sign:new Geo,x:(Math.floor(x/CH)+.5)*CH,z:(Math.floor(z/CH)+.5)*CH});c.solid.det=c.det;return c};
  function kit(x,z){const c=chunkOf(x,z);let X=x,Z=z,A=0;const wp=(a,b)=>{const C=Math.cos(A),S=Math.sin(A);return[X+a*C+b*S,Z-a*S+b*C]};
    const k={solid:c.solid,det:c.det,glass:c.glass,lit:c.lit,sign:c.sign,lamp:true,frame(a,b,r=0){X=a;Z=b;A=r;for(const g of[c.solid,c.det,c.leaf,c.glass,c.lit,c.sign])g.at(a,b,r)},
      wall(a,b,d,e){col.wall(...wp(a,b),...wp(d,e))},post(a,b,r){col.post(...wp(a,b),r)},
      rect(cx,cz,w,d,h){const p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([i,j])=>wp(cx+i,cz+j));for(let i=0;i<4;i++)col.wall(...p[i],...p[(i+1)%4]);const m=wp(cx,cz);col.high(...m,w,d,A,h)},
      solidAt(a,b,w,d,h){col.high(...wp(a,b),w,d,A,h)},r(cx,cz,w,d,h,c1){c.solid.box(cx,0,cz,w,h,d,c1,{ao:.2,topCol:'#cabfa9'});k.rect(cx,cz,w,d,h)},
      palm(a,b,s){const p=wp(a,b);c.leaf.at(p[0],p[1],R()*TAU);palmShape(c.leaf,s,R);c.leaf.at(X,Z,A);col.post(p[0],p[1],.28)},
      tree(a,b,s){const p=wp(a,b);c.leaf.at(p[0],p[1],R()*TAU);c.leaf.cyl(0,0,0,.2,.14,2.6*s,6,'#6b5138');canopy(c.leaf,0,3.4*s,0,2.3*s,1.7*s,30,['#5f7f3a','#6c8c45','#4f6c31'],R);c.leaf.at(X,Z,A);col.post(p[0],p[1],.3)},
      bush(a,b,v){canopy(c.leaf,a,.5,b,.85,.7,9,v<.5?['#5f7f3a','#6f8f47']:['#7a9550','#64843c'],R)},bougain(a,b,v){canopy(c.leaf,a,1.9,b,1.25,.9,12,v<.5?['#d8458c','#c23b7a','#5f7f3a']:['#e8853c','#e0592e','#64803f'],R,FL)}};
    k.frame(x,z,0);return k}
  for(const l of M.lots){const k=kit(l.x,l.z);k.frame(l.x,l.z,l.rot);k.solid.quad([-l.w/2,.03,l.d/2],[l.w/2,.03,l.d/2],[l.w/2,.03,-l.d/2],[-l.w/2,.03,-l.d/2],l.type==='shop'?'#a99f90':'#c4b08c');(l.type==='shop'?shops:villa)(k,l);if(l.type==='villa')col.high(l.x,l.z,l.w,l.d,l.rot,1.75)}
  for(const p of M.pois)landmarks[p.id](kit(p.x,p.z),p);
  for(const r of M.roundabouts){const k=kit(r.x,r.z);const base=k.post;k.post=(a,b,rr,c)=>base(a,b,rr);monument(k,r)}

  /* roads */
  const road=new Geo,mark=new Geo,walk=new Geo;
  const roadUV=(a,b,c,d)=>{const n=road.p.length/3;road.quad(a,b,c,d,'#ffffff');for(let i=n;i<road.p.length/3;i++){road.u[i*2]=road.p[i*3]/9;road.u[i*2+1]=road.p[i*3+2]/9}};
  const at=(e,s,off)=>{let i=0;while(i<e.cum.length-2&&e.cum[i+1]<s)i++;const a=e.pts[i],b=e.pts[i+1],l=e.cum[i+1]-e.cum[i],t=(s-e.cum[i])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]};
  const strip=(G,e,s0,s1,o0,o1,y,c)=>{const n=Math.max(1,Math.ceil((s1-s0)/9));for(let i=0;i<n;i++){const u=lerp(s0,s1,i/n),v=lerp(s0,s1,(i+1)/n),a=at(e,u,o0),b=at(e,u,o1),d=at(e,v,o0),f=at(e,v,o1);G.quad([a[0],y,a[1]],[b[0],y,b[1]],[f[0],y,f[1]],[d[0],y,d[1]],c)}};
  for(const e of M.edges){const h=e.w/2,P=e.pts;
    // mitred ribbon
    const off=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l*h,(b[0]-a[0])/l*h]});
    for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],u=off[i],v=off[i+1];roadUV([a[0]-u[0],.035,a[1]-u[1]],[a[0]+u[0],.035,a[1]+u[1]],[b[0]+v[0],.035,b[1]+v[1]],[b[0]-v[0],.035,b[1]-v[1]])}
    const s0=e.a.r+1,s1=e.len-e.b.r-1,Y='#e3b13a',W='#f4f1e8';
    if(s1-s0>5&&e.kind!=='round'){
      const dash=(o,c=W,on=3,gap=6)=>{for(let s=s0+1;s<s1-on;s+=on+gap)strip(mark,e,s,s+on,o-.07,o+.07,.06,c)};
      if(e.kind==='highway'){dash(-2,W,4,7);dash(2,W,4,7);strip(mark,e,s0,s1,-h+.35,-h+.52,.06,Y);strip(mark,e,s0,s1,h-.52,h-.35,.06,W)}
      else if(e.kind==='arterial'){strip(mark,e,s0,s1,-.2,-.07,.06,Y);strip(mark,e,s0,s1,.07,.2,.06,Y);if(e.w>11){dash(-3.1);dash(3.1)}strip(mark,e,s0,s1,-h+.3,-h+.42,.06,W);strip(mark,e,s0,s1,h-.42,h-.3,.06,W)}
      else dash(0,W,2,5);
      for(const[n,s]of[[e.a,s0-1.2],[e.b,s1+1.2]]){if(!n.signal)continue;const inb=n===e.b?1:-1;for(let o=-h+.9;o<h-.4;o+=1.05)strip(mark,e,s-1.2,s+1.2,o-.28,o+.28,.062,W);if(!e.oneway||n===e.b)strip(mark,e,s-inb*2.4-.2,s-inb*2.4+.2,e.oneway?-h+.5:inb>0?.3:-h+.5,e.oneway?h-.5:inb>0?h-.5:-.3,.062,W)}
    }
    // pavements and painted kerbs, skipped wherever another road crosses
    const step=2;for(const sd of[1,-1]){if(e.kind==='round'&&sd<0)continue;for(let s=0;s<e.len-.1;s+=step){const t=Math.min(e.len,s+step),p0=at(e,s,sd*h),p1=at(e,t,sd*h),q0=at(e,s,sd*(h+2.2)),q1=at(e,t,sd*(h+2.2)),m=at(e,(s+t)/2,sd*(h+.55)),n=at(e,(s+t)/2,sd*(h+2));if(surf.at(m[0],m[1])===1||surf.at(n[0],n[1])===1)continue;const y=.17,f=e.kind==='street'?'#cfc7b8':(s/step|0)%2?'#2e2d2e':'#f1ede3';
      const A=[p0[0],y,p0[1]],B=[p1[0],y,p1[1]],C2=[q1[0],y,q1[1]],D=[q0[0],y,q0[1]];const tone=(s/step|0)%3?'#b9ad9b':'#b2a693';if(sd<0){walk.quad(D,A,B,C2,tone);walk.quad([p0[0],0,p0[1]],[p1[0],0,p1[1]],B,A,f);walk.quad([q1[0],0,q1[1]],[q0[0],0,q0[1]],D,C2,'#a89c8a')}else{walk.quad(A,D,C2,B,tone);walk.quad([p1[0],0,p1[1]],[p0[0],0,p0[1]],A,B,f);walk.quad([q0[0],0,q0[1]],[q1[0],0,q1[1]],C2,D,'#a89c8a')}}}
    // street lamps and pavement palms
    const free=(x,z)=>surf.at(x,z)!==1&&M.nodes.every(n=>hyp(n.x-x,n.z-z)>n.r-1);
    const lamp=(s,sd,arms=1)=>{const o=arms>1?0:sd*(h+.7),p=at(e,s,o);if(arms===1&&!free(p[0],p[1]))return;const k=chunkOf(p[0],p[1]).solid,H=e.kind==='street'?5.6:8.6,dx=p[3]*sd,dz=-p[2]*sd;k.at(p[0],p[1]);k.cyl(0,0,0,.14,.07,H,6,'#7d8286');k.beam([0,H-.1,0],[dx*1.9,H+.25,dz*1.9],.09,'#7d8286');k.box(dx*1.9,H+.18,dz*1.9,.5,.12,.5,'#e8e4da');lampPos.push(p[0]+dx*1.9,H+.1,p[1]+dz*1.9);pools.push([p[0]+dx*2.6,p[1]+dz*2.6,e.kind==='street'?8:11]);col.post(p[0],p[1],.16)};
    if(e.kind!=='round'){const gap=e.kind==='street'?38:34;let i=0;for(let s=s0+6;s<s1-4;s+=gap/(e.kind==='street'?1:2))lamp(s,i++%2?1:-1);
      if(e.kind==='arterial')for(let s=s0+13;s<s1-6;s+=17)for(const sd of[1,-1]){const p=at(e,s,sd*(h+1.75));if(R()<.72&&surf.at(p[0],p[1])===2&&free(p[0],p[1])){const k=kit(p[0],p[1]);k.palm(0,0,.72+R()*.22)}}}
  }
  for(const n of M.nodes){const r=n.edges.length>1?Math.max(...n.edges.map(e=>e.w))/2:0;for(let i=0;i<20&&r;i++){const a=TAU*i/20,b=TAU*(i+1)/20;const k=road.p.length/3;road.tri([n.x,.035,n.z],[n.x+Math.sin(a)*r,.035,n.z+Math.cos(a)*r],[n.x+Math.sin(b)*r,.035,n.z+Math.cos(b)*r],'#fff');for(let j=k;j<k+3;j++){road.u[j*2]=road.p[j*3]/9;road.u[j*2+1]=road.p[j*3+2]/9}}}
  // highway median: palms, planting and barrier
  for(let x=-545;x<=545;x+=9){if([-480,0,480].some(c=>Math.abs(x-c)<17))continue;const a=warp(x-4.5,-330),b=warp(x+4.5,-330),m=warp(x,-330),k=kit(m[0],m[1]),g=k.solid;g.quad([a[0]-m[0],.2,a[1]-m[1]+3.6],[b[0]-m[0],.2,b[1]-m[1]+3.6],[b[0]-m[0],.2,b[1]-m[1]-3.6],[a[0]-m[0],.2,a[1]-m[1]-3.6],'#8d9a55');for(const s of[1,-1]){const c=(x/9|0)%2?'#2e2d2e':'#f1ede3',A=[a[0]-m[0],0,a[1]-m[1]+s*3.6],B=[b[0]-m[0],0,b[1]-m[1]+s*3.6];if(s>0)g.quad(A,B,[B[0],.25,B[2]],[A[0],.25,A[2]],c);else g.quad(B,A,[A[0],.25,A[2]],[B[0],.25,B[2]],c);col.wall(a[0],a[1]+s*3.4,b[0],b[1]+s*3.4)}k.palm(0,0,.95+R()*.25);k.bush(3,1,R());k.bush(-3,-1,R())}
  // corniche balustrade with beach openings
  for(let x=-470;x<470;x+=5){const a=warp(x,-470),b=warp(x+5,-470),gap=Math.abs(((x+1000)%95)-40)<8;if(gap)continue;const z0=a[1]-8.4,z1=b[1]-8.4,k=kit(a[0],z0);k.solid.beam([0,1.05,0],[b[0]-a[0],1.05,z1-z0],.2,'#fbf7ef');k.solid.beam([0,.2,0],[b[0]-a[0],.2,z1-z0],.26,'#e9dfcc');for(let i=0;i<5;i++)k.solid.box((b[0]-a[0])*i/5,.2,(z1-z0)*i/5,.13,.85,.13,'#fbf7ef',{top:false});k.solid.box(0,0,0,.4,1.35,.4,'#e9dfcc');col.wall(a[0],z0,b[0],z1)}
  // direction signs
  for(const[x,z,i,rot]of[[14,-300,29,0],[-14,-362,28,Math.PI],[-10,-94,17,0],[12,214,27,0],[-240,-72,16,0],[430,-72,20,0]]){const p=warp(x,z),k=kit(p[0],p[1]);k.frame(p[0],p[1],rot);for(const s of[-1.8,1.8]){k.solid.cyl(s,0,0,.08,.08,4.6,6,'#7d8286')}signBoard(k,0,2.7,.1,4.6,1.7,i);k.post(0,0,.6)}
  // jetty
  {const k=kit(-235,-505),g=k.solid,s=shore(-235);for(let i=0;i<12;i++){g.box(0,-.05,s+9-(-505)-i*4,5,.22,3.9,i%2?'#9a7350':'#8f6a49');for(const d of[-2.3,2.3])g.cyl(d,-4,s+9+505-i*4,.16,.16,5,5,'#6b4a32')}}

  /* traffic signals */
  const heads=[];for(const n of M.nodes)if(n.signal)for(const e of n.edges){if(e.oneway&&e.b!==n)continue;const d=edgeDir(e,n),x=n.x+d[0]*(n.r+.5)+d[1]*(e.w/2+.9),z=n.z+d[1]*(n.r+.5)-d[0]*(e.w/2+.9),k=chunkOf(x,z).solid;k.at(x,z,Math.atan2(d[0],d[1]));k.cyl(0,0,0,.11,.09,5.6,6,'#3f4447');k.beam([0,5.4,0],[-3.6,5.7,0],.12,'#3f4447');col.post(x,z,.15);for(const[px,py]of[[0,2.6],[-3.4,4.6]]){k.box(px,py,.1,.42,1.25,.3,'#17191b');const a=Math.atan2(d[0],d[1]);for(let j=0;j<3;j++){const lx=px,lz=.27;heads.push({n,e,j,x:x+lx*Math.cos(a)+lz*Math.sin(a),y:py+1.02-j*.39,z:z-lx*Math.sin(a)+lz*Math.cos(a),a})}}}
  const lampMesh=new THREE.InstancedMesh(new THREE.CircleGeometry(.15,12),new THREE.MeshBasicMaterial({toneMapped:false}),heads.length),O=new THREE.Object3D,cc=new THREE.Color;heads.forEach((h,i)=>{O.position.set(h.x,h.y,h.z);O.rotation.y=h.a;O.updateMatrix();lampMesh.setMatrixAt(i,O.matrix);lampMesh.setColorAt(i,cc.set('#222'))});lampMesh.frustumCulled=false;scene.add(lampMesh);
  /* emit meshes */
  const statics=new THREE.Group;scene.add(statics);const cells=[];
  for(const c of chunks.values()){const g=new THREE.Group;let near=null;for(const k of['solid','det','leaf','glass','lit','sign']){if(!c[k].count)continue;solidTris.n+=c[k].count/3;const m=new THREE.Mesh(c[k].build(k==='sign'||k==='leaf'),mat[k]||mat.solid);if(k==='solid'||k==='leaf')m.castShadow=true;m.receiveShadow=k!=='sign';m.matrixAutoUpdate=false;if(k==='det')near=m;g.add(m);c[k]=null}statics.add(g);cells.push({g,near,x:c.x,z:c.z})}
  const rm=new THREE.Mesh(road.build(),roadMat());rm.receiveShadow=true;scene.add(rm);
  const mm=new THREE.Mesh(mark.build(),markMat());mm.receiveShadow=true;scene.add(mm);const wm=new THREE.Mesh(walk.build(),mat.solid);wm.receiveShadow=true;scene.add(wm);

  /* terrain */
  {const xs=[],zs=[];for(let x=-1500;x<=1500;x+=Math.abs(x)<700?25:100)xs.push(x);for(let z=-640;z<=1500;z+=z<-440?6:z<700?50:100)zs.push(z);const p=[],u=[],c=[],ix=[];zs.forEach((z,j)=>xs.forEach((x,i)=>{const y=groundY(x,z)-(Math.abs(x)>620?smooth(620,700,Math.abs(x))*0:0);p.push(x,y,z);u.push(x/14,z/14);const wet=smooth(4,14,shore(x)-z),n=.86+.22*fbm(x/60+40,z/60+40,3),k=lerp(1,.66,wet);c.push(.80*n*k,.69*n*k,.53*n*k);if(i&&j){const a=j*xs.length+i,b=a-xs.length;ix.push(b-1,a-1,a,b-1,a,b)}}));const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,sandMat());m.receiveShadow=true;scene.add(m)}
  /* mountains: eroded ridges, indexed and smooth, coloured by slope and height */
  {const NA=300,NR=44,A0=-.42,A1=Math.PI+.42,p=[],c=[],ix=[],rid=(x,z)=>{let a=1,f=1/420,v=0,w=1,n=0;for(let o=0;o<6;o++){let k=1-Math.abs(noise(x*f+o*17.3,z*f+o*9.1)*2-1);k*=k;v+=k*a*w;n+=a;w=clamp(k*1.6,0,1);a*=.52;f*=2.07}return v/n};
    for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=lerp(A0,A1,i/NA),C=Math.cos(a),S=Math.sin(a),edge=Math.min(642/Math.max(Math.abs(C),1e-3),S>0?628/Math.max(S,1e-3):1e9),r=edge+1250*Math.pow(j/NR,1.7),x=C*r,z=S*r,base=r-edge,h=z<-505?-8:smooth(0,360,base)*(24+300*rid(x,z))*(1-.35*smooth(700,1250,base))+smooth(0,40,base)*14*noise(x/22,z/22)-1.5;p.push(x,h,z);const t=clamp(noise(x/90,z/90)*.6+noise(x/26,h/9)*.4,0,1),q=lerp(.36,.5,t);c.push(q,q*lerp(.72,.78,t),q*lerp(.54,.62,t));if(i&&j){const b=j*(NA+1)+i,d=b-NA-1;ix.push(d-1,b-1,b,d-1,b,d)}}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;if(n.getY(NA*3)<0)for(let i=0;i<n.array.length;i++)n.array[i]*=-1;const mm2=solidMat(.05,true);mm2.side=THREE.DoubleSide;mm2.onBeforeCompile=(f=>h=>{f(h);h.fragmentShader=h.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))})(mm2.onBeforeCompile);scene.add(new THREE.Mesh(g,mm2))}
  /* sea, islands, dhows */
  const nrm=tex(canvas(256,256,(g,W)=>{const im=g.createImageData(W,W),H=(x,y)=>{let v=0;for(const[a,b,k,p]of[[1,2,1,0],[3,-1,.7,1],[-2,5,.5,2],[7,3,.3,3],[5,-8,.25,4],[11,9,.15,5]])v+=k*Math.sin(TAU*(a*x+b*y)/W+p);return v};for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;im.data[i]=128+(H(x-1,y)-H(x+1,y))*95;im.data[i+1]=128+(H(x,y-1)-H(x,y+1))*95;im.data[i+2]=235;im.data[i+3]=255}g.putImageData(im,0,0)}),1);nrm.colorSpace=THREE.NoColorSpace;nrm.repeat.set(170,90);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(4200,2200),new THREE.MeshStandardMaterial({color:'#1c7f8c',roughness:.16,metalness:.15,normalMap:nrm,normalScale:new THREE.Vector2(.55,.55),transparent:true,opacity:.93}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-.75,-1585);scene.add(sea);scene.userData.flat=[rm,mm,wm,sea];
  {const g=new Geo;for(const[x,z,r,h]of[[-420,-1150,90,60],[-300,-1220,60,34],[520,-1300,130,85],[60,-1480,80,40]])for(let i=0;i<12;i++){const a=TAU*i/12,b=TAU*(i+1)/12,f=t=>.75+.5*noise(Math.sin(t)*2+x,Math.cos(t)*2+z),p=t=>[x+Math.sin(t)*r*f(t),-2,z+Math.cos(t)*r*.6*f(t)];const e=i%2?.6:1;g.tri(p(a),p(b),[x+r*.15,h,z],'#8f6d52',.8+e*.2)}scene.add(new THREE.Mesh(g.build(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))}
  const dg=new Geo;{const w='#7a4a2a',L=9,S=t=>[1.9*Math.pow(1-Math.pow(Math.abs(t),2.4),.7),1.1+1.5*t*t+(t<0?.8*t*t:0)];for(let i=0;i<14;i++){const a=-1+i/7,b=a+1/7,[wa,ya]=S(a),[wb,yb]=S(b);for(const s of[1,-1]){const A=[s*wa,ya,a*L],B=[s*wb,yb,b*L],C=[s*wb*.35,-.9,b*L*.86],D=[s*wa*.35,-.9,a*L*.86],q=s>0?[D,A,B,C]:[A,D,C,B];dg.quad(...q,w,[.7,1,1,.7])}dg.quad([-wa*.9,ya-.35,a*L],[-wb*.9,yb-.35,b*L],[wb*.9,yb-.35,b*L],[wa*.9,ya-.35,a*L],'#b98a56')}dg.cyl(0,.5,1,.16,.1,10,6,w);dg.beam([0,4,6],[0,11.5,-5.5],.16,w);dg.tri([.05,4.1,5.8],[.05,11.3,-5.4],[1.3,2.6,-4.6],'#f6eeda');dg.box(0,1.6,-6,2.4,1.5,2.6,'#e9dcc0');}
  const dhG=dg.build(),dhM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),dhows=[[-250,-560,.6],[-190,-585,2.2],[90,-600,1.2],[260,-575,-.5],[-20,-690,1.7],[380,-720,.2]].map(([x,z,r],i)=>{const m=new THREE.Mesh(dhG,dhM);m.position.set(x,-.6,z);m.rotation.y=r;scene.add(m);return{m,x,z,r,i}});
  /* night lights */
  const glow=glowTex(),lg=new THREE.BufferGeometry;lg.setAttribute('position',new THREE.Float32BufferAttribute(lampPos,3));const lm=new THREE.PointsMaterial({map:glow,color:'#ffd39a',size:3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,sizeAttenuation:true});const lpts=new THREE.Points(lg,lm);lpts.frustumCulled=false;scene.add(lpts);
  const pg=new Geo;for(const[x,z,r]of pools)pg.quad([x-r,.2,z+r],[x+r,.2,z+r],[x+r,.2,z-r],[x-r,.2,z-r],'#ffffff');const pm=new THREE.MeshBasicMaterial({map:glow,color:'#c98a48',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const pool=new THREE.Mesh(pg.build(true),pm);scene.add(pool);
  /* sky + lights */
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
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1900,32,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky);
  scene.fog=new THREE.FogExp2('#cccccc',.00115);const hemi=new THREE.HemisphereLight('#fff','#a08663',1);scene.add(hemi);const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun,sun.target);
  const setShadow=(size,span)=>{sun.castShadow=size>0;if(!size)return;sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null;const c=sun.shadow.camera;c.left=c.bottom=-span;c.right=c.top=span;c.near=10;c.far=420;c.updateProjectionMatrix();W.span=span};
  const pmrem=new THREE.PMREMGenerator(renderer),envScene=new THREE.Scene,envSky=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),skyMat),envG=new THREE.Mesh(new THREE.CircleGeometry(60,24),new THREE.MeshBasicMaterial({color:'#8a7a64'}));envG.rotation.x=-Math.PI/2;envG.position.y=-1;envScene.add(envSky,envG);let envT=null,envH=-9;
  const near=[];const setLights=n=>{while(near.length>n)scene.remove(near.pop());while(near.length<n){const l=new THREE.PointLight('#ffb871',0,30,1.7);scene.add(l);near.push(l)}};let lt=0,wetT=0;
  const c1=new THREE.Color,dir=new THREE.Vector3;let sigT=0;
  const W={rain:0,wet:0,setLights,U,map:M,surf,col,mat,lamps:lampPos,night:0,span:60,detail:150,statics,tris:solidTris,sea,setShadow,view:q?.view||600,
    setTime(hr){let i=0;while(KEY[i+1][0]<hr)i++;const a=KEY[i],b=KEY[i+1],t=(hr-a[0])/(b[0]-a[0]),mix=(o,k)=>o.copy(a[k]).lerp(b[k],t);mix(U.top.value,1);mix(U.hor.value,2);mix(sun.color,3);U.sunC.value.copy(sun.color);sun.intensity=lerp(a[4],b[4],t)*1.3;hemi.intensity=lerp(a[5],b[5],t)*.95;mix(scene.fog.color,6);{const o=W.rain;if(o>.01){const g=lerp(.62,.05,W.night);c1.setRGB(g*.8,g*.84,g*.9);U.top.value.lerp(c1,o*.85);U.hor.value.lerp(c1.multiplyScalar(1.12),o*.8);scene.fog.color.lerp(c1,o*.8);sun.intensity*=1-o*.8;hemi.intensity*=1-o*.2}scene.fog.density=.00062+o*.0018;U.cloud.value=.32+o*.6}hemi.color.copy(U.hor.value).lerp(c1.set('#ffffff'),.45);
      const nt=clamp(Math.max(smooth(17.9,19.4,hr),1-smooth(5.3,6.5,hr)),0,1);W.night=nt;U.night.value=nt;const day=hr>5.6&&hr<18.7,an=day?(hr-5.6)/13.1*Math.PI:2.1;dir.set(Math.cos(an)*.95,Math.max(.09,Math.sin(an)*.9),.42).normalize();U.sun.value.copy(dir);if(!day)dir.set(-.45,.7,-.5).normalize();W.sunDir=dir;
      SU.night.value=nt;SU.roomLit.value=smooth(.15,.8,nt);mat.sign.emissiveIntensity=.04+nt*.75;lm.opacity=nt*.95;lpts.visible=nt>.02;pm.opacity=nt*.6;pool.visible=nt>.02;envG.material.color.set('#8a7a64').multiplyScalar(.15+.85*(1-nt));
      if(Math.abs(hr-envH)>.4||envH<0){envH=hr;const o=pmrem.fromScene(envScene,0,.1,100);scene.environment=o.texture;envT?.dispose();envT=o}},
    update(dt,time,focus,cam){U.t.value=time;sky.position.set(cam.x,0,cam.z);nrm.offset.set(time*.012,time*.02);const s=W.span,tx=s*2/sun.shadow.mapSize.x*4;const fx=Math.round(focus.x/tx)*tx,fz=Math.round(focus.z/tx)*tx;sun.target.position.set(fx,0,fz);sun.position.set(fx+dir.x*200,dir.y*200,fz+dir.z*200);
      for(const d of dhows){d.m.position.y=-.7+Math.sin(time*.8+d.i)*.16;d.m.rotation.z=Math.sin(time*.7+d.i*2)*.035;d.m.position.x=d.x+Math.sin(time*.02+d.i)*14}
      for(const c of cells){const d=hyp(c.x-cam.x,c.z-cam.z);c.g.visible=d<W.view+CH*.7;if(c.near)c.near.visible=d<W.detail+CH*.7}
      SU.time.value=time;SU.wet.value=W.wet;if((lt-=dt)<0&&near.length){lt=.3;const on=W.night>.05,L=[];if(on)for(let i=0;i<lampPos.length;i+=3){const d=hyp(lampPos[i]-focus.x,lampPos[i+2]-focus.z);if(d<75)L.push([d,i])}L.sort((a,b)=>a[0]-b[0]);near.forEach((l,k)=>{const e=L[k];if(e){l.position.set(lampPos[e[1]],lampPos[e[1]+1]-.3,lampPos[e[1]+2]);l.intensity=W.night*95}else l.intensity=0})}
      sigT-=dt;if(sigT<0){sigT=.25;heads.forEach((h,i)=>{const s=signalState(h.n,h.e,time),on=s==='ryg'[h.j];lampMesh.setColorAt(i,cc.set(on?['#ff3b2b','#ffb52e','#35f08a'][h.j]:['#3a1512','#3a2a10','#10301e'][h.j]))});lampMesh.instanceColor.needsUpdate=true}}
  };
  return W;
}
