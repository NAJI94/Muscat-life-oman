// Arcade-realistic car handling. Pure functions so they can be tested without a renderer.
import {clamp,damp,hyp} from './util.js';
const GEARS=[0,8,16,26,36,52];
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
  const load=pro?Math.min(1,Math.abs(a)/c.brake):0,grip=c.grip*wetG*(soft?.55:1)*(inp.hand?.2:1)*(1-.34*load*load);l*=Math.exp(-grip*dt);
  const max=.62/(1+Math.abs(f)*.052)*(pro&&g>.6&&f>12?.94:1);s.steer=damp(s.steer,clamp(inp.steer||0,-1,1)*max,inp.steer?7:10,dt);
  let yaw=f*Math.tan(s.steer)/c.wb;const lim=(inp.hand?17:11.5)*(soft?.75:1)*wetG*(pro&&b>.2&&b<.9?1.09:1)/Math.max(Math.abs(f),3);yaw=clamp(yaw,-lim,lim)*(inp.hand&&Math.abs(f)>5?1.45:1);
  s.yaw=damp(s.yaw,yaw,inp.hand?5:11,dt);s.h-=s.yaw*dt; // steering right turns clockwise
  const n=Math.sin(s.h),m=Math.cos(s.h);
  // carry momentum in world space through the rotation so the tail can step out
  const wx=f*sn-l*cs,wz=f*cs+l*sn,keep=Math.exp(-grip*1.15*dt);let F=wx*n+wz*m,L=(-wx*m+wz*n)*keep;const tot=hyp(f,l),now=hyp(F,L);if(now>1e-4&&!inp.hand){const k=Math.min(1.04,tot/now);F*=k}
  s.vx=F*n-L*m;s.vz=F*m+L*n;s.x+=s.vx*dt;s.z+=s.vz*dt;
  s.fwd=F;s.lat=L;s.slip=Math.abs(L);s.acc=damp(s.acc,(F-old)/Math.max(dt,1e-3),8,dt);s.spin+=F*dt;
  s.pitch=damp(s.pitch,clamp(-s.acc*(c.boxy?.0085:.0062),-.075,.085),7,dt);s.roll=damp(s.roll,clamp(s.yaw*F*(c.boxy?.0092:.0066),-.12,.12),7,dt);return s;
}
export const kmh=v=>Math.round(Math.abs(v)*3.6);
