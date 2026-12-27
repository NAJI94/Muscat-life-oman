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
  // a round thing with soft shading: rings from its foot (from 0) to its top, h high
  orb(x,y,z,r,h,seg,rings,col,ao=.35,from=0){const T=Math.PI*2/seg,A=Math.PI*(1-from),c=rgb(col),P=(j,i)=>{const a=A*(1-j/rings),s=Math.sin(a),t=i*T,q=Math.cos(a),X=Math.sin(t)*s,Z=Math.cos(t)*s,l=Math.hypot(s,q*2*r/h)||1;this.v(x+X*r,y+h/2+q*h/2,z+Z*r,X/l,q*2*r/h/l,Z/l,c,1-ao*(1-j/rings))};for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){if(j||from){P(j,i);P(j,i+1);P(j+1,i+1)}if(j<rings-1){P(j,i);P(j+1,i+1);P(j+1,i)}}return this}
  cyl(x,y,z,r0,r1,h,seg,col,o){return this.lathe(x,z,[[r0,y],[r1,y+h],[0,y+h]],seg,col,o)}
  dome(x,y,z,r,h,seg,col,o){const p=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;p.push([Math.cos(t)*r,y+Math.sin(t)*h])}p[8][0]=0;return this.lathe(x,z,p,seg,col,o)}
  onion(x,y,z,r,h,seg,col,o){return this.lathe(x,z,[[.86,0],[.98,.12],[1,.26],[.93,.42],[.74,.6],[.46,.76],[.2,.88],[.07,.95],[0,1]].map(([a,b])=>[a*r,y+b*h]),seg,col,o)}
  // thin beam between two points
  beam(a,b,w,col,k=1){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;let s=Math.abs(d[1])>.95?[1,0,0]:[-d[2],0,d[0]];const m=Math.hypot(...s);s=s.map(v=>v/m*w/2);let u=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];const P=(q,i,j)=>[q[0]+s[0]*i+u[0]*j,q[1]+s[1]*i+u[1]*j,q[2]+s[2]*i+u[2]*j],K=[k,k,k,k];
    for(const[i,j,g,h]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])this.quad(P(a,g,h),P(a,i,j),P(b,i,j),P(b,g,h),col,K,[.012,.006,.04,.03]);return this}
  get count(){return this.p.length/3}
  get len(){return this.p.length}
  build(uv=false){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeBoundingSphere();return g}
}
const free=function(){this.array=null},pool=[];/** how many points the shared buffers may keep between two pieces of the city */export const KEEP={n:7e5};
// the same builder for the streamed city: writes straight into shared buffers, builds compact meshes (the four corners of a quad are stored once) and lets go of its copy once the graphics card has one
export class CityGeo extends Geo{
  constructor(uv=false){super();this.uv=uv;this.k=0;this.q=0;this.cap=0;this.top=1;this.p=this.n=this.c=this.u=this.x=null}
  need(n){if(this.k+n<=this.cap)return;const old=this.b,c=Math.max(this.cap*2,6144);let i=pool.findIndex(b=>b.cap>=c);const b=i>=0?pool.splice(i,1)[0]:{cap:c,p:new Float32Array(c*3),n:new Float32Array(c*3),c:new Float32Array(c*3),u:new Float32Array(c*2),x:new Uint32Array(c*3)};if(old){const k=this.k;b.p.set(old.p.subarray(0,k*3));b.n.set(old.n.subarray(0,k*3));b.c.set(old.c.subarray(0,k*3));b.x.set(old.x.subarray(0,this.q));if(this.uv)b.u.set(old.u.subarray(0,k*2));this.give()}this.b=b;this.cap=b.cap;this.p=b.p;this.n=b.n;this.c=b.c;this.u=b.u;this.x=b.x}
  give(){const b=this.b;if(b&&pool.length<14&&pool.reduce((a,q)=>a+q.cap,b.cap)<KEEP.n)pool.push(b);this.b=this.p=this.n=this.c=this.u=this.x=null;this.cap=0}
  get len(){return this.k*3}
  get count(){return this.k}
  v(x,y,z,nx,ny,nz,c,q=1,u=0,w=0){if(this.k>=this.cap)this.need(1);const{cs,sn,p,n,c:C,k}=this,j=k*3;p[j]=this.ox+x*cs+z*sn;p[j+1]=this.oy+y;p[j+2]=this.oz-x*sn+z*cs;n[j]=nx*cs+nz*sn;n[j+1]=ny;n[j+2]=nz*cs-nx*sn;const r=C[j]=c[0]*q,g=C[j+1]=c[1]*q,b=C[j+2]=c[2]*q;if(r>this.top||g>this.top||b>this.top)this.top=Math.max(r,g,b);if(this.uv){this.u[k*2]=u;this.u[k*2+1]=w}this.x[this.q++]=k;this.k=k+1}
  quad(a,b,c,d,col,ks=ONE,uv=UNIT){col=rgb(col);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.sqrt(x*x+y*y+z*z)||1;x/=l;y/=l;z/=l;this.need(4);
    this.v(a[0],a[1],a[2],x,y,z,col,ks[0],uv[0],uv[1]);this.v(b[0],b[1],b[2],x,y,z,col,ks[1],uv[2],uv[1]);this.v(c[0],c[1],c[2],x,y,z,col,ks[2],uv[2],uv[3]);this.x[this.q++]=this.k-3;this.x[this.q++]=this.k-1;this.v(d[0],d[1],d[2],x,y,z,col,ks[3],uv[0],uv[3]);return this}
  build(){const J=this.builds();for(;;){const q=J.next();if(q.done)return q.value}}
  // the same in pieces of at most 30 000 points, for a frame that has little time
  // fine: small things are listed last, so that a quarter some way off can be drawn without what is thinner than a dot of the picture
  *builds(fine){const g=new THREE.BufferGeometry,k=this.k,N=new Int8Array(k*4),{n,p,c}=this,hi=this.top>1,D=hi?null:new Uint16Array(k*4),lo=[1/0,1/0,1/0],up=[-1/0,-1/0,-1/0];
    for(let a=0;a<k;a+=30000){const e=Math.min(k,a+30000);for(let i=a,j=a*3,o=a*4;i<e;i++,j+=3,o+=4){N[o]=Math.round(n[j]*127);N[o+1]=Math.round(n[j+1]*127);N[o+2]=Math.round(n[j+2]*127);if(D){D[o]=c[j]*65535+.5;D[o+1]=c[j+1]*65535+.5;D[o+2]=c[j+2]*65535+.5}const x=p[j],y=p[j+1],z=p[j+2];if(x<lo[0])lo[0]=x;if(x>up[0])up[0]=x;if(y<lo[1])lo[1]=y;if(y>up[1])up[1]=y;if(z<lo[2])lo[2]=z;if(z>up[2])up[2]=z}if(e<k)yield}
    let X=this.x.subarray(0,this.q);if(fine){const[x,cut]=bySize(p,X);X=x;g.userData.cut=cut;yield}
    const P=new THREE.BufferAttribute(p.slice(0,k*3),3);g.setAttribute('position',P);g.setAttribute('normal',new THREE.BufferAttribute(N,4,true).onUpload(free));if(hi)g.setAttribute('color',new THREE.BufferAttribute(c.slice(0,k*3),3).onUpload(free));else{const d=new THREE.InterleavedBuffer(D,4);d.onUpload(free);g.setAttribute('color',new THREE.InterleavedBufferAttribute(d,3,0,true))}
    if(this.uv)g.setAttribute('uv',new THREE.BufferAttribute(this.u.slice(0,k*2),2).onUpload(free));g.boundingSphere=k?new THREE.Sphere(new THREE.Vector3((lo[0]+up[0])/2,(lo[1]+up[1])/2,(lo[2]+up[2])/2),Math.hypot(up[0]-lo[0],up[1]-lo[1],up[2]-lo[2])/2):new THREE.Sphere;P.onUpload(free);g.setIndex(new THREE.BufferAttribute(k<65536?Uint16Array.from(X):X.slice(),1).onUpload(free));this.give();return g}
}
/** triangles in three groups by how thin they are: 10 cm and more, 4.5 cm and more, the rest. Gives the new list and where each group ends */
export const THIN=[.1,.045];
export function bySize(p,x){const n=x.length/3,K=new Uint8Array(n),m=[0,0,0];for(let t=0;t<n;t++){const a=x[t*3]*3,b=x[t*3+1]*3,c=x[t*3+2]*3,ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2],bx=p[c]-p[a],by=p[c+1]-p[a+1],bz=p[c+2]-p[a+2],cx=bx-ax,cy=by-ay,cz=bz-az,X=ay*bz-az*by,Y=az*bx-ax*bz,Z=ax*by-ay*bx,L=Math.max(ax*ax+ay*ay+az*az,bx*bx+by*by+bz*bz,cx*cx+cy*cy+cz*cz),h=L?Math.sqrt((X*X+Y*Y+Z*Z)/L):0,k=h>=THIN[0]?0:h>=THIN[1]?1:2;K[t]=k;m[k]+=3}
  const o=new Uint32Array(x.length),at=[0,m[0],m[0]+m[1]],cut=[m[0],m[0]+m[1],x.length];for(let t=0;t<n;t++){const k=K[t],i=at[k];at[k]=i+3;o[i]=x[t*3];o[i+1]=x[t*3+1];o[i+2]=x[t*3+2]}return[o,cut]}
/** how much of such a list is worth drawing, d metres from the nearest point of it */
export const worth=(cut,d)=>d>100?cut[0]:d>45?cut[1]:cut[2];
const ONE=[1,1,1,1],UNIT=[0,0,1,1];
// average normals between faces that meet at a shallow angle
export function smoothN(G,cosMin){const m=new Map(),K=i=>`${Math.round(G.p[i]*500)},${Math.round(G.p[i+1]*500)},${Math.round(G.p[i+2]*500)}`,n0=G.n.slice();for(let i=0;i<G.p.length;i+=3){const k=K(i);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)}for(const a of m.values())for(const i of a){let x=0,y=0,z=0;for(const j of a)if(n0[i]*n0[j]+n0[i+1]*n0[j+1]+n0[i+2]*n0[j+2]>cosMin){x+=n0[j];y+=n0[j+1];z+=n0[j+2]}const l=Math.hypot(x,y,z)||1;G.n[i]=x/l;G.n[i+1]=y/l;G.n[i+2]=z/l}}
