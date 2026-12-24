// Sitting and lying down, worked out from the furniture itself: how high the seat is, where its front edge and its back are.
// Everything here is in the furniture's own frame: x to the side, y up, z to the front.
import {clamp,lerp,smooth} from './util.js';
/** cast(x,z) gives the height of the furniture at a point. Returns {y,front,back} of the seat round the line x = lx */
export function seatFrom(cast,lx,z0,z1){
  const H=[];for(let z=z1;z>=z0-1e-6;z-=.03){const a=[-.1,0,.1].map(d=>cast(lx+d,z)).sort((p,q)=>p-q);H.push([z,a[1]])}
  const i=H.findIndex(h=>h[1]>.16&&h[1]<.98);if(i<0)return null;
  const med=L=>{L=L.filter(h=>h>.16&&h<.98).sort((a,b)=>a-b);return L[L.length>>1]},lip=med(H.slice(i,i+8).map(h=>h[1]));let back=z0,top=0,e=H.length;for(let k=i+4;k<H.length;k++)if(H[k][1]>lip+.19){back=H[k][0];top=1;e=k;break}
  // where the body really rests: a little behind the front edge, short of the back
  const y=med(H.slice(i+3,Math.max(i+5,e-2)).map(h=>h[1]))||lip;
  return{y,front:H[i][0],back,rest:top}}
/** the body on that seat. k: 0 standing in front of it, 1 seated. J: joints of the body, rs its size */
export function seated(st,lx,k,H,J,rs,time=0){
  const deep=(J[7][1]-J[8][1])*rs,low=(J[8][1]-J[11][1])*rs,hz=Math.min(Math.max(st.back+(st.rest?.17:.2),st.front-deep-.02),st.front-.1),hy=st.y+.095*rs+(J[0][1]-J[7][1])*rs*.6,
    drop=st.y>.58,fz=Math.max(st.front+.09,hz+deep*.93+clamp((low+.05-st.y)*.55,0,.2)),fy=drop?Math.max(0,st.y-low-.03):0,gap=Math.max(0,hz-.17-st.back),lean=st.rest?-clamp(gap*.75,.03,.26):.03,
    e=smooth(0,1,k),b=Math.sin(Math.PI*clamp(k,0,1)),breath=Math.sin(time*1.35)*.007;
  return{x:lx,z:lerp(fz+.02,hz,smooth(.12,.95,k)),y:lerp(H,hy,e),bend:lerp(.02,lean,e)+b*.52+breath*e,lean:0,
    f:[[lx+.115,lerp(0,fy,smooth(.7,1,k)),fz],[lx-.115,lerp(0,fy,smooth(.7,1,k)),fz-.03]],fr:drop?[.25,.25]:[0,0],
    hd:[[[lx+.125,hy+.095*rs,hz+deep*.62],smooth(.35,1,k)],[[lx-.125,hy+.095*rs,hz+deep*.55],smooth(.35,1,k)]],hw:[e*.9,e*.9],ht:[.05,.05],el:[[.8,-.35,-.7],[.8,-.35,-.7]],g:[.22,.22]}}
/** lying on the back, in the body's own upright frame: hands on the belly, one leg a little bent */
export function lying(J,rs,time=0){const H=J[0][1]*rs,b=Math.sin(time*1.15)*.012;return{x:0,z:0,h:0,y:H,bend:-.02,lean:0,f:[[.09,-.0,-.01],[-.09,.012,.012]],fr:[.75,.75],fy:[.25,-.25],hd:[[[.225,H-.10*rs,.03+b],1],[[-.225,H-.09*rs,.03+b],1]],hw:[0,0],el:[[.5,0,-1],[.5,0,-1]],g:[.18,.18],q:1}}
