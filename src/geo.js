// Tiny geometry builder: everything static is merged into a few vertex-coloured meshes.
import * as THREE from 'three';
const C=new THREE.Color(),cache=new Map();
export const rgb=c=>{let v=cache.get(c);if(!v){C.set(c);v=[C.r,C.g,C.b];cache.set(c,v)}return v};
export class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.at(0,0,0)}
  at(x,z,rot=0,y=0){this.ox=x;this.oz=z;this.oy=y;this.cs=Math.cos(rot);this.sn=Math.sin(rot);return this}
  v(x,y,z,nx,ny,nz,c,k=1,u=0,w=0){const{cs,sn}=this;this.p.push(this.ox+x*cs+z*sn,this.oy+y,this.oz-x*sn+z*cs);this.n.push(nx*cs+nz*sn,ny,-nx*sn+nz*cs);this.c.push(c[0]*k,c[1]*k,c[2]*k);this.u.push(u,w)}
  // corners counter-clockwise seen from outside; uv = [u0,v0,u1,v1] for a-b-c-d = bl,br,tr,tl
  quad(a,b,c,d,col,ks=[1,1,1,1],uv=[0,0,1,1]){col=rgb(col);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    const A=()=>this.v(...a,x,y,z,col,ks[0],uv[0],uv[1]),B=()=>this.v(...b,x,y,z,col,ks[1],uv[2],uv[1]),D=()=>this.v(...d,x,y,z,col,ks[3],uv[0],uv[3]),E=()=>this.v(...c,x,y,z,col,ks[2],uv[2],uv[3]);A();B();E();A();E();D();return this}
  tri(a,b,c,col,k=1){col=rgb(col);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;for(const q of[a,b,c])this.v(...q,x/l,y/l,z/l,col,k);return this}
  // box centred on x,z with its base at y. ao darkens the foot of the walls.
  box(x,y,z,w,h,d,col,{ao=0,top=true,topCol,skip=''}={}){const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h,k=[1-ao,1-ao,1,1];
    if(!skip.includes('f'))this.quad([a,y,f],[b,y,f],[b,t,f],[a,t,f],col,k);if(!skip.includes('b'))this.quad([b,y,e],[a,y,e],[a,t,e],[b,t,e],col,k);
    if(!skip.includes('r'))this.quad([b,y,f],[b,y,e],[b,t,e],[b,t,f],col,k);if(!skip.includes('l'))this.quad([a,y,e],[a,y,f],[a,t,f],[a,t,e],col,k);
    if(top)this.quad([a,t,f],[b,t,f],[b,t,e],[a,t,e],topCol||col);return this}
  // lathe around the vertical axis: prof = [[r,y],...] bottom to top
  lathe(x,z,prof,seg,col,{ao=0,cols,sx=1,sz=1,flat=false}={}){const T=Math.PI*2/seg;
    for(let j=0;j+1<prof.length;j++){const[r0,y0]=prof[j],[r1,y1]=prof[j+1],nr=y1-y0,ny=r0-r1,l=Math.hypot(nr,ny)||1,c=rgb(cols?cols[j]:col),k0=j?1:1-ao;
      for(let i=0;i<seg;i++){const a=i*T,b=a+T,m=flat?a+T/2:a,q=flat?m:b,P=(r,y,t,nt,k)=>this.v(x+Math.sin(t)*r*sx,y,z+Math.cos(t)*r*sz,Math.sin(nt)*nr/l,ny/l,Math.cos(nt)*nr/l,c,k);
        if(r0>1e-4){P(r0,y0,a,m,k0);P(r0,y0,b,q,k0);P(r1,y1,b,q,1)}if(r1>1e-4){P(r0,y0,a,m,k0);P(r1,y1,b,q,1);P(r1,y1,a,m,1)}}}return this}
  cyl(x,y,z,r0,r1,h,seg,col,o){return this.lathe(x,z,[[r0,y],[r1,y+h],[0,y+h]],seg,col,o)}
  dome(x,y,z,r,h,seg,col,o){const p=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;p.push([Math.cos(t)*r,y+Math.sin(t)*h])}p[8][0]=0;return this.lathe(x,z,p,seg,col,o)}
  onion(x,y,z,r,h,seg,col,o){return this.lathe(x,z,[[.86,0],[.98,.12],[1,.26],[.93,.42],[.74,.6],[.46,.76],[.2,.88],[.07,.95],[0,1]].map(([a,b])=>[a*r,y+b*h]),seg,col,o)}
  // thin beam between two points
  beam(a,b,w,col,k=1){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;let s=Math.abs(d[1])>.95?[1,0,0]:[-d[2],0,d[0]];const m=Math.hypot(...s);s=s.map(v=>v/m*w/2);let u=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];const P=(q,i,j)=>[q[0]+s[0]*i+u[0]*j,q[1]+s[1]*i+u[1]*j,q[2]+s[2]*i+u[2]*j],K=[k,k,k,k];
    for(const[i,j,g,h]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])this.quad(P(a,g,h),P(a,i,j),P(b,i,j),P(b,g,h),col,K,[.012,.006,.04,.03]);return this}
  get count(){return this.p.length/3}
  build(uv=false){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeBoundingSphere();return g}
}
// average normals between faces that meet at a shallow angle
export function smoothN(G,cosMin){const m=new Map(),K=i=>`${Math.round(G.p[i]*500)},${Math.round(G.p[i+1]*500)},${Math.round(G.p[i+2]*500)}`,n0=G.n.slice();for(let i=0;i<G.p.length;i+=3){const k=K(i);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)}for(const a of m.values())for(const i of a){let x=0,y=0,z=0;for(const j of a)if(n0[i]*n0[j]+n0[i+1]*n0[j+1]+n0[i+2]*n0[j+2]>cosMin){x+=n0[j];y+=n0[j+1];z+=n0[j+2]}const l=Math.hypot(x,y,z)||1;G.n[i]=x/l;G.n[i+1]=y/l;G.n[i+2]=z/l}}
