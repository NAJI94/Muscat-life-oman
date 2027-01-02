// How people move: motion capture of real people (Microsoft Rocketbox, MIT, packed by scripts/models/mobake.py) blended by speed and mood,
// living faces (blinking, glances, speech), robes that swing, and bodies that really tumble when a car throws them.
import * as THREE from 'three';
import {clamp,smooth,lerp,damp,angDiff,hyp,TAU} from './util.js';
export const MO={C:null,cam:{x:0,z:0},on:true};
export const PARENT=[-1,0,20,20,3,20,5,0,7,0,9,8,10,2,4,6,13,13,13,13,1,0,13,13];
// the clips hold these bones, in this order
const RB=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,20],NB=17,IX=new Int8Array(24).fill(-1);RB.forEach((b,i)=>IX[b]=i);
let A=null,loading=null;
export function loadMotion(url){return loading??=fetch(url).then(r=>{if(!r.ok)throw new Error('motion');return r.arrayBuffer()}).then(b=>{const L=new DataView(b).getUint32(0,true),C=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));A=new Int16Array(b.slice(4+L));for(const k in C){C[k].o/=2;C[k].k=k}MO.C=C}).catch(e=>{loading=null;console.warn(e.message)})}
/* ---------- quaternion arithmetic on plain arrays ---------- */
const mul=(o,i,a,j,b,k)=>{const x=a[j],y=a[j+1],z=a[j+2],w=a[j+3],X=b[k],Y=b[k+1],Z=b[k+2],W=b[k+3];o[i]=w*X+x*W+y*Z-z*Y;o[i+1]=w*Y-x*Z+y*W+z*X;o[i+2]=w*Z+x*Y-y*X+z*W;o[i+3]=w*W-x*X-y*Y-z*Z};
const mix=(o,i,b,k,t)=>{const s=o[i]*b[k]+o[i+1]*b[k+1]+o[i+2]*b[k+2]+o[i+3]*b[k+3]<0?-t:t,u=1-t;let x=o[i]*u+b[k]*s,y=o[i+1]*u+b[k+1]*s,z=o[i+2]*u+b[k+2]*s,w=o[i+3]*u+b[k+3]*s;const l=1/Math.sqrt(x*x+y*y+z*z+w*w);o[i]=x*l;o[i+1]=y*l;o[i+2]=z*l;o[i+3]=w*l};
const T1=new Float32Array(4),T2=new Float32Array(4),eul=(x,y,z)=>{const a=Math.cos(x/2),b=Math.cos(y/2),c=Math.cos(z/2),d=Math.sin(x/2),e=Math.sin(y/2),f=Math.sin(z/2);T1[0]=d*b*c+a*e*f;T1[1]=a*e*c-d*b*f;T1[2]=a*b*f+d*e*c;T1[3]=a*b*c-d*e*f;return T1};
const first=(Q,b,x,y,z)=>{const i=IX[b]*4;mul(T2,0,eul(x,y,z),0,Q,i);Q[i]=T2[0];Q[i+1]=T2[1];Q[i+2]=T2[2];Q[i+3]=T2[3]};
const ID=new Float32Array([0,0,0,1]);
// one moment of a clip; Q gets the turns, P the place of the hips
function sample(c,t,Q,P){const n=c.n,f=c.loop?((t%1)+1)%1*n:clamp(t/c.d,0,1)*(n-1),i=Math.min(n-1,Math.floor(f)),j=c.loop?(i+1)%n:Math.min(n-1,i+1),k=f-i,a=c.o+i*NB*3,b=c.o+j*NB*3;
  for(let q=0;q<NB;q++){const u=a+q*3,v=b+q*3,x=A[u]/32767,y=A[u+1]/32767,z=A[u+2]/32767,X=A[v]/32767,Y=A[v+1]/32767,Z=A[v+2]/32767,w=Math.sqrt(Math.max(0,1-x*x-y*y-z*z)),W=Math.sqrt(Math.max(0,1-X*X-Y*Y-Z*Z)),s=x*X+y*Y+z*Z+w*W<0?-k:k,r=1-k,e=x*r+X*s,g=y*r+Y*s,h=z*r+Z*s,m=w*r+W*s,l=1/Math.sqrt(e*e+g*g+h*h+m*m),o=q*4;Q[o]=e*l;Q[o+1]=g*l;Q[o+2]=h*l;Q[o+3]=m*l}
  const u=c.o+n*NB*3+i*3,v=c.o+n*NB*3+j*3;for(let q=0;q<3;q++)P[q]=lerp(A[u+q],A[v+q],k)/1e4}
/* ---------- which clips suit whom ---------- */
const WALK={m:[['mstroll2','mslow1','mwalk1','mrun0','mrun','msprint'],['mstroll','mslow2','mwalk3','mrun0','mrun','msprint'],['mstroll2','mslow1','mcool','mwalk1','mrun0','mrun','msprint'],['mstroll','mslow2','mwalk2','mfast','mrun0','mrun','msprint']],f:[['fslow','fwalk1','ffast','frun0','frun'],['fslow','fwalk2','ffast','frun0','frun'],['fstroll','fwalk1','ffast','frun0','frun']]};
const POOL={m:{idle:['midle1','midle2','midle3','midle4','midle5','midle6'],now:['mlook1','mlook2','mscratch','mface','mstretch','mdust','mthink'],talk:['mtalk1','mtalk2','mtalk3','mtalk4','mtalk5'],glad:['mglad'],sad:['msad'],angry:['mangry'],hear:['mhear1','mhear2'],nod:['mnod1','mnod2'],no:['mno'],laugh:['mlaugh'],shrug:['mshrug'],think:['mthink'],wave:['mwave1'],clap:['mclap'],cheer:['mcheer'],phone:['mphone'],text:['mtext'],pic:['mpic'],sit:['msit1','msit2','msit3'],work:['mwork'],rise:['mrise']},
  f:{idle:['fidle1','fidle2','fidle3','fidle4'],now:['flook','fthink'],talk:['ftalk1','ftalk2','ftalk3','ftalk4'],glad:['fglad'],sad:['fsad'],angry:['ftalk3'],hear:['fhear'],nod:['fnod'],laugh:['flaugh'],think:['fthink'],wave:['fwave'],clap:['fclap'],cheer:['fclap'],phone:['fphone'],sit:['fsit1','fsit2']}};
// what the hands do on top of the rest: [bone, x, y, z]
const HOLD={carry:[[3,-.95,0,.05],[4,-.55,0,0],[5,-.95,0,-.05],[6,-.55,0,0],[14,0,0,0],[15,0,0,0]],hose:[[3,-1.05,-.35,.1],[4,-.55,0,0],[5,-.8,.45,-.1],[6,-.95,0,0],[14,0,0,0],[15,0,0,0]],film:[[3,-1.18,-.42,.08],[4,-.82,0,0],[5,-1.05,.5,-.08],[6,-1,0,0],[14,0,0,0],[15,0,0,0]],eat:t=>{const d=Math.max(0,Math.sin(t*4.2));return[[3,-.75-d*.35,.35,.1],[4,-1.35-d*.75,0,0],[14,0,0,0]]}};
const LEGACY={door:1,ride:1,dance:1};
// in the air, landing and along the top of a wall: the captured walk goes on underneath, these only bend it
const AIRY={air:1,land:1,balance:1};
/** the body in a jump: vy how fast it rises (m/s), run 0..1, sd which leg leads. Angles for [thigh, shin, foot] of both legs, the arms, the chest */
export function jumpPose(vy,run,sd){const up=clamp(vy/4.5,0,1),dn=clamp(-vy/5,0,1),top=1-Math.max(up,dn),A={},L=sd>0?[7,8,11,3,4]:[9,10,12,5,6],R=sd>0?[9,10,12,5,6]:[7,8,11,3,4],m=(a,b,c)=>a*up+b*top+c*dn,put=(b,x,y=0,z=0)=>{A[b]=[x,y,z]},s=sd>0?1:-1;
  // standing: legs push long, gather under him, and reach for the ground
  const S={t:m(-.12,-.72,-.42),k:m(.18,1.18,.55),f:m(.55,.25,-.10)};
  // running: a long stride held in the air
  put(L[0],lerp(S.t,m(-1.10,-1.05,-.62),run),0,.05*s);put(L[1],lerp(S.k,m(1.20,.80,.28),run));put(L[2],lerp(S.f,m(.30,.15,-.18),run));
  put(R[0],lerp(S.t*.86,m(.52,.38,-.05),run),0,-.05*s);put(R[1],lerp(S.k*1.08,m(.35,.95,.95),run));put(R[2],lerp(S.f,m(.60,.45,.15),run));
  // arms swing up with the push, spread at the top, come down to steady him
  put(L[3],lerp(m(-1.25,-.70,-.35),m(.75,.50,.15),run),0,s*m(.22,.55,.62));put(L[4],m(-.55,-.60,-.65));put(R[3],lerp(m(-1.25,-.70,-.35),m(-1.05,-.75,-.45),run),0,-s*m(.22,.55,.62));put(R[4],m(-.75,-.75,-.70));
  A[20]=[lerp(m(-.06,.16,.14),m(.10,.18,.16),run),run*.12*s*(1-dn),0];A[13]=[m(-.10,.02,.16),0,0];return A}
const NBODY={},smile={glad:1,laugh:1.3,wave:1,cheer:1.2,clap:.9,nod:.5};
/* ---------- a tumbling body: joints held together by rods, falling under gravity ---------- */
const JP=[0,7,9,2,3,5,-1,4,6,14,15,8,10,11,12],RAD=[.12,.09,.09,.07,.07,.07,.1,.05,.05,.045,.045,.06,.06,.055,.055],LIMB=[[4,7],[7,9],[5,8],[8,10],[1,11],[11,13],[2,12],[12,14]];
const vA=new THREE.Vector3,vB=new THREE.Vector3,vC=new THREE.Vector3,qA=new THREE.Quaternion,qB=new THREE.Quaternion,mA=new THREE.Matrix4;
function ragStart(p,J,bones,root){root.updateMatrixWorld(true);const N=15,x=new Float32Array(N*3),v=new Float32Array(N*3),c=Math.cos(p.h),s=Math.sin(p.h),k=root.scale.x;
  const put=(i,b,up=0)=>{vA.set(0,up,0).applyMatrix4(bones[b].matrixWorld);const X=vA.x-root.position.x,Z=vA.z-root.position.z;x[i*3]=X*c-Z*s;x[i*3+1]=vA.y-p.y;x[i*3+2]=X*s+Z*c};
  JP.forEach((b,i)=>b<0?put(i,13,.16):put(i,b));const vx=(p.kx||0)*c-(p.kz||0)*s,vz=(p.kx||0)*s+(p.kz||0)*c,up=p.av||1,sp=hyp(vx,vz),R=Math.random;
  // the car takes the legs away first, so the body turns over it
  for(let i=0;i<N;i++){const h=clamp(x[i*3+1]/(1.6*k),0,1),f=1.28-.55*h;v[i*3]=vx*f+(R()-.5)*1.2;v[i*3+1]=up*(1.12-.35*h)+(R()-.5)*.8;v[i*3+2]=vz*f+(R()-.5)*1.2}
  const d=(a,b)=>Math.hypot(x[a*3]-x[b*3],x[a*3+1]-x[b*3+1],x[a*3+2]-x[b*3+2]),rod=[],pos=i=>{const q=JP[i],r=q<0?[J[13][0],J[13][1]+.16,J[13][2]]:J[q];return r},rest=(a,b)=>{const A=pos(a),B=pos(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])*k};
  for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)rod.push([a,b,rest(a,b),1]);for(const[a,b]of[[3,6],...LIMB])rod.push([a,b,rest(a,b),1]);
  for(const[a,b,m]of[[6,4,.8],[6,5,.8],[6,0,.86],[9,4,.42],[10,5,.42],[13,1,.42],[14,2,.42]])rod.push([a,b,rest(a,b)*m,0]);for(const[a,b,m]of[[11,12,.13],[13,14,.11],[9,0,.2],[10,0,.2],[7,3,.2],[8,3,.2]])rod.push([a,b,m*k,0]);
  return{x,v,rod,k,N,t:0,still:0}}
function ragStep(r,dt,p){const{x,v,N,rod,k}=r,n=Math.max(1,Math.ceil(dt/.0111)),h=dt/n,o=r.o||(r.o=new Float32Array(N*3));r.t+=dt;
  for(let q=0;q<n;q++){o.set(x);for(let i=0;i<N;i++){v[i*3+1]-=9.81*h;for(let a=0;a<3;a++)x[i*3+a]+=v[i*3+a]*h}
    for(let it=0;it<7;it++){for(const[a,b,L,eq]of rod){const A=a*3,B=b*3,X=x[B]-x[A],Y=x[B+1]-x[A+1],Z=x[B+2]-x[A+2],d=Math.sqrt(X*X+Y*Y+Z*Z)||1e-4;if(!eq&&d>=L)continue;const f=(d-L)/d*.5;x[A]+=X*f;x[A+1]+=Y*f;x[A+2]+=Z*f;x[B]-=X*f;x[B+1]-=Y*f;x[B+2]-=Z*f}
      // knees bend forwards only, elbows backwards only
      {const ux=x[9]-x[0],uy=x[10]-x[1],uz=x[11]-x[2],sx=x[3]-x[6],sy=x[4]-x[7],sz=x[5]-x[8];let fx=sy*uz-sz*uy,fy=sz*ux-sx*uz,fz=sx*uy-sy*ux;const l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;
        for(const[a,m,b,s]of[[1,11,13,1],[2,12,14,1],[4,7,9,-1],[5,8,10,-1]]){const e=((x[m*3]-(x[a*3]+x[b*3])/2)*fx+(x[m*3+1]-(x[a*3+1]+x[b*3+1])/2)*fy+(x[m*3+2]-(x[a*3+2]+x[b*3+2])/2)*fz)*s;if(e<.012){const w=(.012-e)*s*.5;x[m*3]+=fx*w;x[m*3+1]+=fy*w;x[m*3+2]+=fz*w;for(const g of[a,b]){x[g*3]-=fx*w*.5;x[g*3+1]-=fy*w*.5;x[g*3+2]-=fz*w*.5}}}}
      for(let i=0;i<N;i++){const g=RAD[i]*k;if(x[i*3+1]<g)x[i*3+1]=g}}
    for(let i=0;i<N;i++){for(let a=0;a<3;a++)v[i*3+a]=(x[i*3+a]-o[i*3+a])/h*.9985;if(x[i*3+1]<=RAD[i]*k+.004){const f=Math.exp(-h*(r.t>1.2?9:4.2));v[i*3]*=f;v[i*3+2]*=f;if(v[i*3+1]<0)v[i*3+1]*=-.12}const s=Math.hypot(v[i*3],v[i*3+1],v[i*3+2]);if(s>16)for(let a=0;a<3;a++)v[i*3+a]*=16/s}}
  // the person's place in the world follows the hips
  const X=x[0],Z=x[2],c=Math.cos(p.h),s=Math.sin(p.h);p.x+=X*c+Z*s;p.z+=-X*s+Z*c;for(let i=0;i<N;i++){x[i*3]-=X;x[i*3+2]-=Z}}
const frame=(q,lx,ly,lz,ux,uy,uz)=>{vA.set(lx,ly,lz).normalize();vB.set(ux,uy,uz);vC.crossVectors(vA,vB).normalize();vB.crossVectors(vC,vA);mA.makeBasis(vA,vB,vC);return q.setFromRotationMatrix(mA)};
const WQ=Array.from({length:24},()=>new THREE.Quaternion);
function ragPose(r,J,bones){const x=r.x,k=r.k,g=(a,b)=>[x[a*3]-x[b*3],x[a*3+1]-x[b*3+1],x[a*3+2]-x[b*3+2]],up=g(3,0);frame(WQ[0],...g(1,2),...up);frame(WQ[20],...g(4,5),...up);WQ[1].copy(WQ[0]).slerp(WQ[20],.5);
  const turn=(b,par,from,to,d)=>{vA.set(J[to][0]-J[from][0],J[to][1]-J[from][1],J[to][2]-J[from][2]).normalize().applyQuaternion(WQ[par]);vB.set(...d).normalize();WQ[b].setFromUnitVectors(vA,vB).multiply(WQ[par])};
  vA.set(0,1,0).applyQuaternion(WQ[20]);vB.set(...g(6,3)).normalize();qA.setFromUnitVectors(vA,vB);WQ[13].copy(qA).multiply(WQ[20]);WQ[2].copy(WQ[20]).slerp(WQ[13],.5);
  turn(3,20,3,4,g(7,4));turn(4,3,4,14,g(9,7));turn(5,20,5,6,g(8,5));turn(6,5,6,15,g(10,8));turn(7,0,7,8,g(11,1));turn(8,7,8,11,g(13,11));turn(9,0,9,10,g(12,2));turn(10,9,10,12,g(14,12));
  for(const[b,q]of[[14,4],[15,6]])WQ[b].copy(WQ[q]);for(const[b,q]of[[11,8],[12,10]])WQ[b].copy(WQ[q]).multiply(qA.setFromAxisAngle(vA.set(1,0,0),.45));WQ[21].copy(WQ[0]);
  for(const b of RB){const q=PARENT[b];q<0?bones[b].quaternion.copy(WQ[b]):bones[b].quaternion.copy(qB.copy(WQ[q]).invert().multiply(WQ[b]))}bones[21].quaternion.identity();bones[0].position.set(x[0]/k,x[1]/k,x[2]/k)}
// a body bent to a plan (board.js): hips, chest, feet and hands are given in the car's metres, elbows and knees follow
const Q9=new THREE.Quaternion,E9=new THREE.Euler,X9=Array.from({length:24},()=>new THREE.Vector3),W9=new THREE.Vector3;
// the hand laid on something level: fingers away from the body, palm down
const HANDQ=[1,-1].map(s=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,s,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(-s,0,0))));
function limbs(o,J,bones,rs,k){const c=Math.cos(o.h),s=Math.sin(o.h),loc=(v,p)=>{const x=p[0]-o.x,z=p[2]-o.z;return v.set((x*c-z*s)/rs,p[1]/rs,(x*s+z*c)/rs)},rot=(q,x,y,z)=>q.setFromEuler(E9.set(x,y,z,'YXZ')),at=(b,a)=>X9[b].set(J[b][0]-J[a][0],J[b][1]-J[a][1],J[b][2]-J[a][2]).applyQuaternion(WQ[a]).add(X9[a]);
  let bend=o.bend,lean=o.lean;const trunk=()=>{rot(WQ[0],bend*.42,0,lean*.4);rot(WQ[1],bend*.7,0,lean*.7);rot(WQ[20],bend,0,lean);rot(WQ[2],bend*.75,0,lean*.6);rot(WQ[13],bend*.45-.02+(o.nod||0),0,lean*.35);X9[0].set(0,o.y/rs,0);at(20,0);at(2,20);at(13,2)};
  trunk();
  // the head goes under the edge of the roof, not through it
  if(o.roof)for(let i=0;i<9;i++){const X=o.x+(X9[13].x*c+X9[13].z*s)*rs,top=(X9[13].y+.25)*rs;if(top<o.roof||X>o.edge+.42||bend>1.15)break;bend+=.09;trunk()}
  for(const b of[3,5])at(b,20);for(const b of[7,9])at(b,0);
  const two=(a,m,e,par,T,pole)=>{const A=Math.hypot(J[m][0]-J[a][0],J[m][1]-J[a][1],J[m][2]-J[a][2]),C=Math.hypot(J[e][0]-J[m][0],J[e][1]-J[m][1],J[e][2]-J[m][2]);vC.copy(T).sub(X9[a]);const d=clamp(vC.length(),Math.abs(A-C)+.03,A+C-.003);vC.normalize();const x=(A*A-C*C+d*d)/(2*d),h=Math.sqrt(Math.max(0,A*A-x*x));W9.set(...pole).addScaledVector(vC,-W9.set(...pole).dot(vC)).normalize();X9[m].copy(X9[a]).addScaledVector(vC,x).addScaledVector(W9,h);X9[e].copy(X9[a]).addScaledVector(vC,d);
    for(const[f,g,p]of[[a,m,par],[m,e,a]]){vA.set(J[g][0]-J[f][0],J[g][1]-J[f][1],J[g][2]-J[f][2]).normalize().applyQuaternion(WQ[p]);vB.copy(X9[g]).sub(X9[f]).normalize();WQ[f].setFromUnitVectors(vA,vB).multiply(WQ[p])}};
  const F=new THREE.Vector3,fd=o.fr;[[7,8,11,1],[9,10,12,-1]].forEach(([a,m,e,sd],i)=>{loc(F,o.f[i]);F.y+=J[e][1];two(a,m,e,0,F,[.16*sd,.35,1]);const up=clamp((o.f[i][1]-.02)*1.2,0,.25);rot(WQ[e],fd?fd[i]:up,o.fy[i]-o.h,0)});
  [[3,4,14,1],[5,6,15,-1]].forEach(([a,m,e,sd],i)=>{const[p,w]=o.hd[i];F.set(X9[a].x+.05*sd,X9[a].y-(J[3][1]-J[14][1])*.985,X9[a].z+.07);if(w>.001){loc(vA,p);F.lerp(vA,w)}two(a,m,e,20,F,o.el?[o.el[i][0]*sd,o.el[i][1],o.el[i][2]]:[.55*sd,-.75,-.65]);WQ[e].copy(WQ[m]);const hw=o.hw?.[i]||0;if(hw>0){Q9.copy(HANDQ[i]).premultiply(qB.setFromEuler(E9.set(o.ht?.[i]||0,0,0)));WQ[e].slerp(Q9,hw)}});
  for(const b of RB){const q=PARENT[b];Q9.copy(WQ[b]);if(q>=0)Q9.premultiply(qB.copy(WQ[q]).invert());bones[b].quaternion.slerp(Q9,k)}
  // the robe folds over the thighs
  const th=(X9[0].y-(X9[8].y+X9[10].y)/2),fold=clamp(1-th/.42,0,1);bones[21].quaternion.slerp(rot(Q9,-fold*.95-bend*.42,0,-lean*.4),k);
  const B=bones[0].position;B.x+=(X9[0].x-B.x)*k;B.y+=(X9[0].y-B.y)*k;B.z+=(X9[0].z-B.z)*k}
/* ---------- the person who moves ---------- */
// how far the hands close: 0 flat, 1 a fist. Left and right
const GRIP={carry:[.95,.95],hose:[1,1],film:[.8,.35],eat:[.75,.3],phone:[.8,.8],text:[.75,.75],pic:[.75,.75],wave:[.2,-.12],clap:[-.08,-.08],talk:[.12,.16],work:[.9,.9],ride:[1.05,1.05],door:[.3,.8]};
const fingers=(bones,g)=>{for(let h=0;h<2;h++){const o=24+h*3,s=h?1:-1,c=g[h],a=bones[o];if(!a)return;const k=clamp(c,-.2,1.2);a.quaternion.setFromAxisAngle(vA.set(0,0,1),s*(.10+k*1.12));bones[o+1].quaternion.setFromAxisAngle(vA,s*(.12+Math.max(0,k)*1.45));bones[o+2].quaternion.setFromEuler(E9.set(-.06+.50*Math.max(0,k),s*.25*Math.max(0,k),s*.72*Math.max(0,k),'XYZ'))}};
// the arm that holds an umbrella
const UMB=[[5,-.62,.12,-.16],[6,-1.62,.3,0],[15,0,0,0]];
// a hand laid on the chest: the Omani way of answering a greeting
HOLD.salam=t=>[[5,-.29,.37,-.29],[6,-1.29,-.73,1.08],[15,.04,.03,.18],[13,.10+.05*Math.sin(t*2),0,0]];GRIP.salam=[.2,.02];smile.salam=1;
export function createMover(p,mesh,bones,root){const s={Q:new Float32Array(NB*4),L:new Float32Array(NB*4),M:new Float32Array(NB*4),N:new Float32Array(NB*4),O:new Float32Array(NB*4),R:new Float32Array(NB*4),P:[0,0,0],PL:[0,0,0],PM:[0,0,0],PN:[0,0,0],run:0,PO:[0,0,0],PR:[0,0,0],ot:9,od:.4,ph:Math.random(),mv:0,seed:Math.random(),hx:0,hz:0,hvx:0,hvz:0,hold:0,legacy:true,cat:'',v:0,blink:1+Math.random()*3,bl:-1,sx:0,sy:0,st:0,jaw:0,sm:0,eyx:0,eyy:0};
  for(let i=0;i<NB;i++)s.R[i*4+3]=1;p.hipH=()=>MO.C&&MO.on&&p.real&&p.J?p.J[0][1]*root.scale.x:0;
  const pick=(cat,sex)=>{const L=POOL[sex][cat]||POOL.m[cat]||POOL[sex].idle;let k=p.still?L[0]:L[Math.random()*L.length|0];if(!p.still&&L.length>1&&k===s.clip?.k)k=L[(L.indexOf(k)+1)%L.length];return MO.C[k]};
  // take the old pose along and let it melt into the new one, so nothing ever jumps
  const gr=[.25,.25],grip=(dt,l,r,q=11)=>{if(hyp(p.x-MO.cam.x,p.z-MO.cam.z)>16)return;const n=p.near??0,w=Math.sin((s.gt=(s.gt||s.seed*20)+dt)*.55)*.05;gr[0]=damp(gr[0],l+w,q,dt);gr[1]=damp(gr[1],r-w*.7,q,dt);fingers(bones,gr)};
  const melt=(d=.4)=>{s.fresh=1;s.od=d;s.ot=0};
  const face=(dt,time,talking,mood)=>{const J=p.J,d=hyp(p.x-MO.cam.x,p.z-MO.cam.z);if(d>18){if(s.fa){s.fa=0;for(const b of[16,17,18,19])bones[b].quaternion.identity();for(const b of[22,23])bones[b].position.set(J[b][0]-J[13][0],J[b][1]-J[13][1],J[b][2]-J[13][2])}return}s.fa=1;
    if((s.blink-=dt)<0){s.blink=Math.random()<.18?.28:1.6+Math.random()*4.2;s.bl=0}let lid=0;if(s.bl>=0){s.bl+=dt/.2;lid=s.bl<.35?s.bl/.35:Math.max(0,1-(s.bl-.35)/.65);if(s.bl>1)s.bl=-1}if(s.rag||p.asleep)lid=1;
    if((s.st-=dt)<0){s.st=.5+Math.random()*(talking?1.6:2.8);const w=p.look?.05:.24;s.sx=(Math.random()-.5)*w*2;s.sy=(Math.random()-.55)*w*.7}
    const over=p.look?clamp((p.look-(s.ly||0))*1,-.42,.42):0;s.eyx=damp(s.eyx,s.sx+over,28,dt);s.eyy=damp(s.eyy,s.sy,28,dt);for(const b of[17,18]){const e=eul(-s.eyy,s.eyx,0);bones[b].quaternion.set(e[0],e[1],e[2],e[3])}
    {const e=eul(lid*MO.lid+clamp(-s.eyy,-.1,.25)*.5+.02+(1-lid)*.13*MO.lid,0,0);bones[19].quaternion.set(e[0],e[1],e[2],e[3])}
    // speech: syllables of uneven strength with short breaths between them
    let o=0;if(talking){const a=time*1.1+s.seed*50,br=smooth(-.55,-.2,Math.sin(a*1.7)+Math.sin(a*.63));o=br*(.35+.65*Math.abs(Math.sin(time*8.7+s.seed*9)*Math.sin(time*3.9+1)))*(.7+.5*Math.sin(time*5.3+s.seed*20))}s.jaw=damp(s.jaw,Math.max(0,o),24,dt);const e=eul(s.jaw*MO.jaw,0,0);bones[16].quaternion.set(e[0],e[1],e[2],e[3]);
    s.sm=damp(s.sm,mood,4,dt);const m=J[22],h=J[13],br=talking?.0025*Math.sin(time*1.9+s.seed*7):0;bones[22].position.set(0,m[1]-h[1]+s.sm*.0042-s.jaw*.004,m[2]-h[2]-s.sm*.0022);bones[23].position.set(0,J[23][1]-h[1]+br+s.sm*.0012,J[23][2]-h[2])};
  const write=()=>{for(let i=0;i<NB;i++)bones[RB[i]].quaternion.set(s.Q[i*4],s.Q[i*4+1],s.Q[i*4+2],s.Q[i*4+3])};
  // the hem of a robe trails behind, swings past and settles
  const hem=(dt,acc,turn,v)=>{const n=Math.max(1,Math.ceil(dt/.02)),h=dt/n,tx=clamp(v*.062-.0*acc,0,.34),K=70,D=5.2;s.hvx+=clamp(acc,-14,14)*dt*.32;s.hvz+=clamp(turn*v,-8,8)*dt*.22;for(let i=0;i<n;i++){s.hvx+=((tx-s.hx)*K-s.hvx*D)*h;s.hvz+=((0-s.hz)*K-s.hvz*D)*h;s.hx=clamp(s.hx+s.hvx*h,-.3,.42);s.hz=clamp(s.hz+s.hvz*h,-.28,.28)}const e=eul(s.hx,0,s.hz);bones[21].quaternion.set(e[0],e[1],e[2],e[3])};
  return{s,
    // true when it has posed the body; false leaves the work to the older way of moving
    step(dt,speed,time){const C=MO.C;if(!C||!MO.on||!p.real||!p.J)return false;
      if(p.pose==='fall'){if(!s.rag){s.rag=ragStart(p,p.J,bones,root);p.kx=p.kz=0;p.av=null;p.ay=0}ragStep(s.rag,Math.min(dt,.05),p);ragPose(s.rag,p.J,bones);p.fell=1;s.legacy=true;face(dt,time,0,-.6);return true}
      const bd=p.bd||p.mv3;if(bd){limbs(bd,p.J,bones,root.scale.x,p.snap?1:1-Math.exp(-dt*(s.bdT=bd.q?Math.min(60,(s.bdT||16)+dt*260):Math.min(26,(s.bdT||9)+dt*60))));grip(dt,...(bd.g||[.45+.4*(bd.hd?.[0]?.[1]||0),.45+.4*(bd.hd?.[1]?.[1]||0)]),18);p.snap=0;s.rag=null;s.legacy=true;s.cat='';s.mv=0;s.run=0;s.v=0;s.h=p.h;face(dt,time,0,.1);return true}s.bdT=0;
      const pose=p.pose||'idle';if(p.act&&!AIRY[p.act]||LEGACY[pose]||pose==='work'&&p.f){s.rag=null;if(!s.legacy){s.legacy=true}for(const b of[13,14,15,20,21])bones[b].quaternion.slerp(qA.set(0,0,0,1),1-Math.exp(-12*dt));bones[0].position.z=damp(bones[0].position.z,0,12,dt);face(dt,time,0,0);s.cat='';{const G=p.act?p.act==='balance'?[.05,.05]:p.act==='air'?[.1,.1]:[.5,.5]:GRIP[pose]||[.3,.3];grip(dt,G[0],G[1])}return false}
      const sex=p.folk?.f||p.fem?'f':'m',B=p.body||NBODY,J=p.J,rs=root.scale.x,size=J[0][1]/.895*rs,v=speed/size;
      if(s.rag){s.rag=null;s.up=1}
      // what is this person doing?
      let cat=pose==='talk'?(p.mood&&POOL[sex][p.mood]?p.mood:'talk'):HOLD[pose]?'idle':POOL[sex][pose]||POOL.m[pose]?pose:'idle';
      if(s.up){if(s.up===1){s.up=2;s.rt=0}s.rt+=dt;cat='rise';if(v>.3&&s.rt>.45||s.rt>2.7)s.up=0}
      if(v>.25&&cat!=='idle'&&!s.up)cat='idle';
      if(cat!==s.cat||s.legacy||s.t>=s.clip.d){const again=cat===s.cat;let c=again&&cat==='idle'&&!p.calm&&s.mv<.1&&Math.random()<.3?pick('now',sex):pick(cat,sex);s.cat=cat;s.clip=c;s.t=p.still?0:cat==='idle'&&!again&&s.legacy?Math.random()*c.d*.8:!again&&/talk|glad|sad|angry/.test(cat)?Math.random()*c.d*.5:0;if(cat==='rise')s.t=.2;melt(s.legacy?s.up?.75:.35:again?.5:.38)}
      s.t+=dt*(cat==='rise'?1.55:.94+s.seed*.14);sample(s.clip,s.t,s.Q,s.P);
      // walking and running, in step at every speed
      s.mv=damp(s.mv,v>.12?1:0,v>.12?10:8,dt);const acc=clamp((v-s.v)/Math.max(dt,.004),-9,9);s.v=v;s.acc=damp(s.acc||0,acc,7,dt);const dh=angDiff(p.h,s.h??p.h)/Math.max(dt,.004);s.h=p.h;s.turn=damp(s.turn||0,clamp(dh,-5,5),8,dt);
      // turning on the spot takes small steps too
      const spin=v<.12?smooth(1.1,2.6,Math.abs(s.turn))*.55:0;s.sp=damp(s.sp||0,spin,8,dt);const w=Math.max(s.mv,s.sp);
      if(w>.01){const W=WALK[sex],G=W[(p.gait??Math.floor(s.seed*97))%W.length],u=Math.max(v,s.sp>.05?.6:0);const nw=G.findIndex(g=>/run|sprint/.test(g)),wv=C[G[nw-1]].v,rv=C[G[nw]].v,to=u>wv+(rv-wv)*(s.run>.5?.68:.86)?1:0;s.run=clamp(damp(s.run||0,to,6,dt)+(to?.4:-.4)*dt,0,1);
        // a pair of neighbouring clips for walking, another for running; changing from one to the other takes a few steps
        const two=(lo,hi,Q,P)=>{let i=lo;while(i<hi-1&&C[G[i+1]].v<u)i++;const a=C[G[i]],b=C[G[Math.min(hi,i+1)]],k=a===b?0:clamp((u-a.v)/(b.v-a.v),0,1);sample(a,s.ph,Q,P);if(k>.01){sample(b,s.ph,s.N,s.PN);for(let q=0;q<NB;q++)mix(Q,q*4,s.N,q*4,k);for(let q=0;q<3;q++)P[q]=lerp(P[q],s.PN[q],k)}return[lerp(a.v*a.d,b.v*b.d,k),lerp(a.d,b.d,k)]};
        let g=[0,0];const R=s.run;if(R<.995)g=two(0,nw-1,s.L,s.PL);if(R>.005){const h=two(nw,G.length-1,s.M,s.PM);if(R<.995){g=[lerp(g[0],h[0],R),lerp(g[1],h[1],R)];for(let q=0;q<NB;q++)mix(s.L,q*4,s.M,q*4,R);for(let q=0;q<3;q++)s.PL[q]=lerp(s.PL[q],s.PM[q],R)}else{g=h;s.L.set(s.M);for(let q=0;q<3;q++)s.PL[q]=s.PM[q]}}
        s.ph=(s.ph+dt*(u>.15?Math.max(u/g[0],.42/g[1]):.5))%1;
        const e=w*clamp(u/(C[G[0]].v*.75),.35,1);for(let q=0;q<NB;q++)mix(s.Q,q*4,s.L,q*4,e);for(let q=0;q<3;q++)s.P[q]=lerp(s.P[q],s.PL[q],e)}
      // a low seat: the knees rise so the feet stay on the floor
      if(cat==='sit'){const a=Math.asin(clamp((p.sunk||0)/.42,-.2,.75));s.P[1]-=.045;for(const[t,k]of[[7,8],[9,10]]){first(s.Q,t,-a,0,0);first(s.Q,k,a,0,0)}}
      if(s.fresh){s.fresh=0;for(let q=0;q<NB;q++){const i=q*4;let S=s.R;if(s.legacy){const z=bones[RB[q]].quaternion;T1[0]=z.x;T1[1]=z.y;T1[2]=z.z;T1[3]=z.w;S=T1}const n=[-s.Q[i],-s.Q[i+1],-s.Q[i+2],s.Q[i+3]];mul(s.O,i,S,S===T1?0:i,n,0)}const b=bones[0].position;for(let q=0;q<3;q++)s.PO[q]=(s.legacy?[b.x,b.y-J[0][1],b.z][q]/(J[0][1]/.895):s.PR[q])-s.P[q];s.legacy=false}
      if(s.ot<s.od){s.ot+=dt;const x=clamp(s.ot/s.od,0,1),k=1-x*x*x*(x*(x*6-15)+10);for(let q=0;q<NB;q++){const i=q*4;T2.set(ID);const y=[s.O[i],s.O[i+1],s.O[i+2],s.O[i+3]];mix(T2,0,y,0,k);const z=[s.Q[i],s.Q[i+1],s.Q[i+2],s.Q[i+3]];mul(s.Q,i,T2,0,z,0)}for(let q=0;q<3;q++)s.P[q]+=s.PO[q]*k}
      s.R.set(s.Q);for(let q=0;q<3;q++)s.PR[q]=s.P[q];
      // leaning into turns and speed; a full belly or tiredness shows
      const sl=(B.slouch||0)+(p.old?.55:0);first(s.Q,0,clamp(s.acc*.016,-.12,.13)*w,0,clamp(-s.turn*Math.min(v,4)*.026,-.16,.16));if(p.kick>0){p.kick-=dt;const a=clamp(1-p.kick/.42,0,1),f=a<.3?.6*a/.3:a<.58?.6-1.75*(a-.3)/.28:-1.15*(1-(a-.58)/.42),k=a<.3?1.1*a/.3:a<.55?1.1-1.05*(a-.3)/.25:.05;first(s.Q,9,f,0,0);first(s.Q,10,k,0,0)}if(sl)first(s.Q,20,sl*.22,0,0),first(s.Q,13,-sl*.16,0,0);if(cat==='idle'||cat==='hear'){const a=(sex==='m'?.085:.04)*(1-w*.6);first(s.Q,3,0,0,-a);first(s.Q,5,0,0,a)}if(B.heavy){first(s.Q,3,0,0,.12);first(s.Q,5,0,0,-.12)}
      s.ly=damp(s.ly||0,clamp((p.look||0)+(p.lead||0),-1.05,1.05),7,dt);if(Math.abs(s.ly)>.01){first(s.Q,20,0,s.ly*.16,0);first(s.Q,2,0,s.ly*.32,0);first(s.Q,13,0,s.ly*.46,0)}
      // off the ground, down again, and along a wall
      {const air=p.act==='air',bal=p.act==='balance',land=p.act==='land'?Math.sin(Math.PI*Math.min(1,(p.pt||0)*1.15+.18)):0;s.air=damp(s.air||0,air?1:0,air?15:13,dt);if(air&&!s.was){s.jr=smooth(2.2,3.8,p.v||0);s.js=s.ph<.5?1:-1}s.was=air;
        if(p.dip>0){s.dv=(s.dv||0)+p.dip*9;p.dip=0}{const K=150,D=17,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){s.dv=(s.dv||0)+(-K*(s.dp||0)-D*(s.dv||0))*h;s.dp=clamp((s.dp||0)+s.dv*h,-.12,1)}}
        if(s.air>.01){const A=jumpPose(p.vy||0,s.jr||0,s.js||1);for(const b in A)mix(s.Q,IX[b]*4,eul(...A[b]),0,s.air*(b==20||b==13?.7:.93))}
        const q=Math.max(land,clamp(s.dp||0,0,1)*(1-s.air));if(q>.01){/* knees, hips and ankles give together, so the soles stay where they are */const a=q*(land>.01?.95:.62);first(s.Q,20,a*.42,0,0);first(s.Q,13,-a*.25,0,0);for(const[t,k,f]of[[7,8,11],[9,10,12]]){first(s.Q,t,-a,0,0);first(s.Q,k,a*1.95,0,0);first(s.Q,f,-a*.95,0,0)}first(s.Q,3,a*.15,0,a*.35);first(s.Q,5,a*.15,0,-a*.35);s.P[1]-=.80*(1-Math.cos(a))+.0;s.P[2]-=.10*a}
        s.bal=damp(s.bal||0,bal?1:0,9,dt);if(s.bal>.01){/* arms out, one foot before the other, small corrections of the trunk */const k=s.bal,w=Math.sin(time*2.1+s.seed*9)*.10+Math.sin(time*3.7)*.05,st=Math.sin(s.ph*TAU)*.10*s.mv;mix(s.Q,IX[3]*4,eul(-.10,0,1.18+w+st),0,.94*k);mix(s.Q,IX[4]*4,eul(-.22,0,.08),0,.94*k);mix(s.Q,IX[5]*4,eul(-.10,0,-1.18+w+st),0,.94*k);mix(s.Q,IX[6]*4,eul(-.22,0,-.08),0,.94*k);first(s.Q,7,0,0,-.075*k);first(s.Q,9,0,0,.075*k);first(s.Q,20,.05*k,0,-(w+st)*.42*k);first(s.Q,13,.20*k,0,(w+st)*.35*k)}}
      // things held in the hands
      const H=HOLD[pose];if(H){s.hd=typeof H==='function'?H(time):H}s.hold=damp(s.hold,H?1:0,9,dt);if(s.hold>.01&&s.hd)for(const[b,x,y,z]of s.hd)mix(s.Q,IX[b]*4,eul(x,y,z),0,s.hold);
      if(p.folk?.st&&!H&&cat!=='rise'){const sw=Math.sin(s.ph*TAU)*.2*w;mix(s.Q,IX[5]*4,eul(-.12+sw,0,-.05),0,.9);mix(s.Q,IX[6]*4,eul(-.08-Math.max(0,sw)*.4,0,0),0,.9);mix(s.Q,IX[15]*4,eul(-sw*.6,0,0),0,.92)}
      if(p.umK>.02&&!H)for(const[b,x,y,z]of UMB)mix(s.Q,IX[b]*4,eul(x,y,z),0,p.umK);
      if(p.ph)p.ph.visible=pose==='film';if(pose==='film'&&!p.ph)p.phone?.();
      {const G=GRIP[pose]||GRIP[cat],R=s.run*w,b=.24+.16*s.mv+R*.62;grip(dt,H||G?(G||[b,b])[0]:b,p.folk?.st||p.umK>.3?1.05:H||G?(G||[b,b])[1]:b)}
      write();const g=J[0][1]/.895;bones[0].position.set(s.P[0]*g,J[0][1]+s.P[1]*g,s.P[2]*g);hem(dt,s.acc,s.turn,v);
      face(dt,time,pose==='talk',Math.max(smile[pose]??smile[cat]??(p.look&&cat==='idle'?.35:p.mood==='sad'?-.8:.1),p.mood==='sad'||p.mood==='angry'?-1:p.smile||0));return true}}}
MO.lid=.62;MO.jaw=.12;
