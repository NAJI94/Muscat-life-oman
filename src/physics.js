// Arcade-realistic car handling. Pure functions so they can be tested without a renderer.
import {clamp,damp,hyp} from './util.js';
import {spring} from './springs.js';
export const GEARS=[0,8,16,26,36,52];
export const newCar=(x,z,h=0)=>({x,z,h,vx:0,vz:0,steer:0,yaw:0,pitch:0,roll:0,spin:0,fwd:0,lat:0,slip:0,acc:0});
// c = spec {vmax,acc,brake,grip,wb,off}, inp = {gas:0..1, brake:0..1, steer:-1(left)..1(right), hand}
export function stepCar(s,c,inp,dt,surface=1){
  const sn=Math.sin(s.h),cs=Math.cos(s.h);let f=s.vx*sn+s.vz*cs,l=-s.vx*cs+s.vz*sn; // l = velocity to the right
  const soft=surface===0||surface===3,vmax=c.vmax*(soft?c.off:1),old=f;
  let a=0;const g=inp.gas||0,b=inp.brake||0;
  // a driver's car also has a gearbox, wet tyres and one budget of grip shared by braking, pulling and turning
  const pro=c.pro,wet=pro?c.wet||0:0;let tq=1,wetB=1,wetG=1;if(pro){wetB=1-.24*wet;wetG=1-.3*wet;const n=GEARS.length-1,k=c.vmax/50,v=Math.abs(f);s.gear=s.gear||1;s.sh=Math.max(0,(s.sh||0)-dt);if(s.sh<=0){if(s.gear<n&&v>GEARS[s.gear]*k*.97&&g>.05){s.gear++;s.sh=.2}else if(s.gear>1&&v<GEARS[s.gear-1]*k*(b?.86:.72)){s.gear--;s.sh=.13}}const lo=GEARS[s.gear-1]*k*.6,hi=GEARS[s.gear]*k;s.rev=clamp((v-lo)/(hi-lo),0,1);tq=s.sh>0?.18:.86+.3*Math.sin(Math.PI*(.12+.74*s.rev));s.wsp=g>.85&&f>=0&&f<7&&c.acc*tq*(1+wet*.6)>8.6&&!soft?1:0}
  if(g&&f>=-.5)a+=g*c.acc*tq*(soft?.72:1)*Math.max(0,1-Math.pow(Math.max(f,0)/vmax,2.2));else if(g)a+=c.brake;
  if(b){if(f>.6)a-=b*c.brake*wetB*(soft?.7:1);else if(f>-9)a-=b*c.acc*.6}
  a-=f*.045+Math.sign(f)*(g||b?.1:Math.min(Math.abs(f)*2,1.1));if(f>vmax)a-=(f-vmax)*1.4;
  if(inp.hand)a-=Math.sign(f)*Math.min(Math.abs(f)*4,7);
  f+=a*dt;if(!g&&!b&&Math.abs(f)<.12)f=0;
  const load=pro?Math.min(1,Math.abs(a)/c.brake):0,grip=c.grip*wetG*(soft?.55:1)*(inp.hand?.2:1)*(1-.34*load*load);{/* a car turns about its rear axle: the middle is carried a little to the side, less as speed builds */const lt=pro&&!inp.hand?(s.yaw||0)*(c.lr??c.wb*.5)*(1-Math.min(1.25,(f/21)**2)):0;s.lt=lt;l=lt+(l-lt)*Math.exp(-grip*dt)}
  // how hard the tyres can pull it round: the player's car holds more, and good rubber holds more still
  const V=Math.abs(f),side=(inp.hand?17:pro?clamp(11.9+(c.grip-8)*.7-Math.max(0,(c.mass||1.5)-2.4)*.55,6.2,15.5):11.5)*(soft?.75:1)*wetG*(pro&&b>.2&&b<.9?1.09:1),lim=side/Math.max(V,3);
  // at speed the whole travel of the stick stays useful: full lock asks for just over what the tyres can give
  let max=(pro?.59:.62)/(1+V*(pro?.047:.052))*(pro&&g>.6&&f>12?.97:1);if(pro&&!inp.hand&&V>6)max=Math.min(max,Math.atan(side*1.14*c.wb/(V*V)));s.steer=damp(s.steer,clamp(inp.steer||0,-1,1)*max,pro?inp.steer?(s.steer*inp.steer<0?15:10):14:inp.steer?7:10,dt);
  let yaw=f*Math.tan(s.steer)/c.wb;yaw=clamp(yaw,-lim,lim)*(inp.hand&&Math.abs(f)>5?1.45:1);
  s.yaw=damp(s.yaw,yaw,inp.hand?5:pro?clamp(15.5-(c.mass||1.5)*1.5,5,14):11,dt);s.h-=s.yaw*dt; // steering right turns clockwise
  const n=Math.sin(s.h),m=Math.cos(s.h);
  // carry momentum in world space through the rotation so the tail can step out
  const wx=f*sn-l*cs,wz=f*cs+l*sn,keep=Math.exp(-grip*1.15*dt);let F=wx*n+wz*m,L=(s.lt||0)+((-wx*m+wz*n)-(s.lt||0))*keep;const tot=hyp(f,l),now=hyp(F,L);if(now>1e-4&&!inp.hand){const k=Math.min(1.04,tot/now);F*=k}
  s.vx=F*n-L*m;s.vz=F*m+L*n;s.x+=s.vx*dt;s.z+=s.vz*dt;
  if(pro&&V>9&&!inp.hand){const k=1-dt*.055*Math.min(1,Math.abs(s.yaw)/lim);F*=k;s.vx*=k;s.vz*=k}
  s.fwd=F;s.lat=L;s.slip=Math.abs(L-(s.lt||0));s.acc=damp(s.acc,(F-old)/Math.max(dt,1e-3),8,dt);s.spin+=F*dt;
  // the body leans and dives on its springs, each car on its own set
  const J=c.sus,soft2=J?J.roll:1,tp=clamp(-s.acc*(c.boxy?.0085:.0062)*soft2,-.085,.095),tr=clamp(s.yaw*F*(c.boxy?.0092:.0066)*soft2,-.13,.13);if(J){[s.pitch,s.pV]=spring(tp,s.pitch,s.pV||0,J.f*1.05,J.z+.12,dt);[s.roll,s.rV]=spring(tr,s.roll,s.rV||0,J.f*1.1,J.z+.14,dt)}else{s.pitch=damp(s.pitch,tp,7,dt);s.roll=damp(s.roll,tr,7,dt)}return s;
}
export const kmh=v=>Math.round(Math.abs(v)*3.6);
// two cars touching at (x,z), n points from b to a: an off-centre hit turns them, metal drags along metal. Returns how fast they closed in (negative)
const inertia=t=>t.mass*(t.L*t.L+t.W*t.W)/12*1.15;
export function bump(a,b,x,z,nx,nz,fixed=false){
  const A=a.s,B=b.s,ax=x-A.x,az=z-A.z,bx=x-B.x,bz=z-B.z,wa=a.w||0,wb=b.w||0,vx=A.vx+wa*az-(B.vx+wb*bz),vz=A.vz-wa*ax-(B.vz-wb*bx),rv=vx*nx+vz*nz;if(rv>=0)return 0;
  const ia=1/a.t.mass,ib=fixed?0:1/b.t.mass,Ia=1/inertia(a.t),Ib=fixed?0:1/inertia(b.t),ca=az*nx-ax*nz,cb=bz*nx-bx*nz,e=rv<-3?.16:.05,j=-(1+e)*rv/(ia+ib+ca*ca*Ia+cb*cb*Ib);
  const tx=-nz,tz=nx,vt=vx*tx+vz*tz,ta=az*tx-ax*tz,tb=bz*tx-bx*tz,f=clamp(-vt/(ia+ib+ta*ta*Ia+tb*tb*Ib),-j*.32,j*.32),X=nx*j+tx*f,Z=nz*j+tz*f;
  A.vx+=X*ia;A.vz+=Z*ia;a.w=clamp(wa+(az*X-ax*Z)*Ia,-5,5);if(!fixed){B.vx-=X*ib;B.vz-=Z*ib;b.w=clamp(wb-(bz*X-bx*Z)*Ib,-5,5)}return rv}
// the fastest speed that still lets a driver stop behind the one ahead without a jolt
// acceleration for a clear road up to speed w, and behind something gap metres ahead going at u
export const idm=(n,v,w,gap,u)=>{const f=v<w?n.A*(1-Math.pow(v/Math.max(w,.1),4)):-Math.min(n.B*1.7,(v-w)*1.3);if(gap>=90)return f;const q=n.s0+Math.max(0,v*n.T+v*(v-u)/(2*Math.sqrt(n.A*n.B)));return Math.min(f,n.A*(1-(q/Math.max(gap,.25))**2))};
