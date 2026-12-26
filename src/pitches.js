// The real football grounds of the map: goals with nets, painted lines and lamp posts, and in the late afternoon the lads of the quarter playing on them.
import {hyp} from './util.js';
// smallest box round an outline: centre, heading of its long side, length and width
export function boxOf(P){let b=null;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=Math.atan2(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(hyp(P[i][0]-P[j][0],P[i][1]-P[j][1])<2)continue;const s=Math.sin(a),c=Math.cos(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of P){const u=x*s+z*c,v=x*c-z*s;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!b||A<b.A){const u=(u0+u1)/2,v=(v0+v1)/2,l=u1-u0,w=v1-v0;b={A,x:u*s+v*c,z:u*c-v*s,h:l>=w?a:a+Math.PI/2,L:Math.max(l,w),W:Math.min(l,w)}}}return b}
const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return Math.abs(a)/2};
// those that are long and wide enough for football, and nearly a rectangle
export function pitches(areas){const o=[];for(const a of areas){if(a[0]!==6)continue;const P=[];for(let i=1;i<a.length;i+=2)P.push([a[i],a[i+1]]);const b=boxOf(P);if(!b||b.L<24||b.L>125||b.W<13||b.L/b.W<1.15||b.L/b.W>2.6||area(P)/b.A<.82)continue;const m=b.L>60?3:1.2,l=b.L/2-m,w=b.W/2-m,big=b.L>70;o.push({x:b.x,z:b.z,h:b.h,l,w,gw:big?3.66:b.L>38?2.5:1.75,gh:big?2.44:2.1,big})}return o}
export const toWorld=(p,u,v)=>{const s=Math.sin(p.h),c=Math.cos(p.h);return[p.x+v*c+u*s,p.z-v*s+u*c]};
export const toField=(p,x,z)=>{const s=Math.sin(p.h),c=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return[dx*s+dz*c,dx*c-dz*s]};
/** what stands on a ground: k is a kit turned so that its z runs along the long side */
export function drawPitch(c,k,p){const G=k.solid,D=k.det,{l,w,gw,gh}=p,W='#f1efe7',P='#f4f4f2',q=p.big?.12:.08;c.mark.at(p.x,p.z,p.h);
  const L=(x0,z0,x1,z1)=>c.mark.quad([x0,.035,z1],[x1,.035,z1],[x1,.035,z0],[x0,.035,z0],W),box=(x0,z0,x1,z1)=>{L(x0,z0-q/2,x1,z0+q/2);L(x0,z1-q/2,x1,z1+q/2);L(x0-q/2,z0,x0+q/2,z1);L(x1-q/2,z0,x1+q/2,z1)},ring=(z,r,a0,a1,n)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,f=(t,e)=>[Math.sin(t)*(r+e),.035,z+Math.cos(t)*(r+e)];c.mark.quad(f(a,q/2),f(b,q/2),f(b,-q/2),f(a,-q/2),W)}};
  box(-w,-l,w,l);L(-w,-q/2,w,q/2);const R=p.big?9.15:Math.min(5,w*.32);ring(0,R,0,Math.PI*2,40);ring(0,.12,0,Math.PI*2,8);
  for(const s of[-1,1]){const d=p.big?16.5:Math.min(8,l*.3),b=Math.min(w*.86,p.big?20.15:gw+3.2),z=s*l,y0=Math.min(z,z-s*d),y1=Math.max(z,z-s*d);box(-b,y0,b,y1);if(p.big)box(-9.16,Math.min(z,z-s*5.5),9.16,Math.max(z,z-s*5.5));
    // posts, bar and a net that hangs back to the ground
    for(const e of[-gw,gw]){G.cyl(e,0,z,.055,.055,gh,8,P);D.beam([e,gh,z],[e,gh,z+s*.7],.03,P);D.beam([e,gh,z+s*.7],[e,0,z+s*1.7],.03,P);D.beam([e,.03,z],[e,.03,z+s*1.7],.03,P);k.post(e,z,.09)}G.beam([-gw,gh,z],[gw,gh,z],.055,P);D.beam([-gw,.03,z+s*1.7],[gw,.03,z+s*1.7],.03,P);
    const N='#dfe2e2',n=Math.round(gw*2/.42);for(let i=1;i<n;i++){const x=-gw+gw*2*i/n;D.beam([x,gh,z+s*.02],[x,gh,z+s*.7],.008,N);D.beam([x,gh,z+s*.7],[x,0,z+s*1.7],.008,N)}for(let i=0;i<6;i++){const t=i/6;D.beam([-gw,gh*(1-t),z+s*(.7+t)],[gw,gh*(1-t),z+s*(.7+t)],.008,N)}for(const e of[-gw,gw])for(let i=1;i<6;i++){const y=gh*i/6;D.beam([e,y,z],[e,y,z+s*(1.7-i/6)],.008,N)}
    for(const e of[-1,1]){D.cyl(e*w,0,z,.02,.02,1.3,5,'#e9c23a');D.quad([e*w,1.3,z],[e*w,1.02,z],[e*w-e*.34,1.1,z],[e*w-e*.34,1.26,z],'#c8202f');D.quad([e*w,1.02,z],[e*w,1.3,z],[e*w-e*.34,1.26,z],[e*w-e*.34,1.1,z],'#c8202f')}}
  // benches at the halfway line
  for(const s of[-1,1]){const z=s*Math.min(7,l*.35),x=w+(p.big?3.2:2);G.box(x,.42,z,.42,.06,3,'#8a6a44');G.box(x+.24,.62,z,.05,.34,3,'#8a6a44');for(const e of[-1.2,1.2]){G.box(x,0,z+e,.36,.42,.07,'#5c6165');G.box(x+.24,.4,z+e,.05,.5,.07,'#5c6165')}k.rect(x,z,.5,3,.6)}}
/** the lamp posts round a ground: place, the way the arm points, height */
export const posts=p=>{const o=[],n=p.big?[-.62,0,.62]:[-.6,.6];for(const s of[-1,1])for(const u of n){const[x,z]=toWorld(p,u*p.l,s*(p.w+(p.big?4.5:3))),[a,b]=toWorld(p,u*p.l,0),d=hyp(a-x,b-z);o.push({x,z,dx:(a-x)/d,dz:(b-z)/d,H:p.big?13:8.5,r:p.big?25:Math.max(12,p.w*.95),in:p.big?14:Math.min(8,p.w*.7)})}return o};
