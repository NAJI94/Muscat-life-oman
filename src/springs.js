// Springs and dampers («الجامبينات»): what each car comes with, what the workshop can fit, and how the body moves on them.
// Every wheel stands on its own bit of ground; the body follows the four of them. No rendering here.
import {clamp} from './util.js';
// f: bounces a second, z: how soon they die out, roll: lean in a bend, g: grip, o: loose ground, up: travel in metres; hold/soft/off: bars out of 100
const K=(n,d,f,z,roll,g,o,up,hold,soft,off)=>({n,d,f,z,roll,g,o,up,hold,soft,off});
export const STOCK={
  std:K('نوابض عادية بتعليق مستقل','متوازنة: مريحة في الحارة وثباتها متوسط في اللفّات.',1.35,.36,1,1,1,.09,55,70,38),
  sport:K('رياضية قاسية ومشوارها قصير','الموتر ما يميل كثير ويثبت في اللفّة، بس تحس بكل مطب.',1.95,.46,.62,1,1,.06,82,40,14),
  air:K('هوائية (إير) مع مساعدات متكيّفة','أنعم شي على المطبات، والجسم يتمايل بهدوء.',1.02,.46,.92,1,1,.11,62,96,45),
  adapt:K('نوابض مع مساعدات إلكترونية متكيّفة','تشدّ في اللفّة وترخي في الدرب السيدة.',1.35,.5,.74,1,1,.09,74,82,46),
  leaf:K('ورق (سبرنق) ورا، للحمولة','تتحمل الحمل والبر، وتنطّ شوي وهي فاضية.',1.75,.25,1.15,1,1,.12,42,38,76),
  ifs:K('مستقل قدّام ومحور ثابت ورا','مشوار طويل للبر ومريح في الخط، ويميل شوي في اللفّات.',1.3,.33,1.15,1,1,.13,50,66,84),
  solid:K('محاور ثابتة ونوابض طويلة','أحسن شي للصخر والوادي، وميلانها واضح في الشارع.',1.2,.27,1.35,1,1,.16,38,54,96),
  old:K('نوابض كلاسيكية رخوة','تطفو على الشارع وتتمايل مثل المركب.',.98,.22,1.45,1,1,.12,30,74,40),
  heavy:K('ثقيلة للشاحنات والباصات','قاسية وهي فاضية، والكابينة تهتز فوق المطبات.',1.45,.3,1.05,1,1,.1,44,46,40),
  fork:K('شوكة قدّام ومساعد ورا','تغطس مع البريك وترتفع مع الدعسة.',1.7,.38,1,1,1,.12,58,56,50)};
const IS={air:'maybach ghost phantom eqe def21 taycan',adapt:'x5 x5m gle lc300 e63 m4 m5cs a7 s90 xc60 v60p v60n etrongt rs5 cls c63 zeekr7x octavia',leaf:'hilux siyana ranger tacoma pick78 c10 lc70 willys willysmb zuk bongo e2200 titan dina evan nvan van hafila esaaf sprint19 stepvan',
  ifs:'fj lcgr lc lc200 runner4 runner06 bronco raptor navara',solid:'wrangler rubicon gclass brabus w461 def90 def110 lj70',old:'deville fleet80 crownvic modelt bmw326 v8wag taxi58 vwbus frvan crown volvo240 w211 luaz lada07'};
const KIND={};for(const k in IS)for(const id of IS[k].split(' '))KIND[id]=k;
export const stockOf=t=>t.moto?'fork':KIND[t.id]||(t.big||t.truck?'heavy':t.cls==='s'?'sport':'std');
/* what can be fitted: price, factors on the car's own set, and how low and high it goes in centimetres */
const J=(n,p,d,f,z,roll,g,o,up,lo,hi,hold,soft,off)=>({n,p,d,f,z,roll,g,o,up,lo,hi,hold,soft,off});
export const KITS=[J('الأصلية',0,'مثل ما طلعت من الوكالة.',1,0,1,1,1,1,0,0,0,0,0),
  J('نوابض قصيرة رياضية',180,'تنزيل خفيف وميلان أقل، بسعر معقول.',1.25,.05,.82,1.04,.88,.75,-5,0,14,-16,-14),
  J('كويل أوفر تنضبط بالسنتي',520,'تنزّل وتشدّ مثل ما تبا، وثبات واضح في اللفّات.',1.45,.1,.66,1.08,.74,.6,-12,2,24,-22,-24),
  J('هوائية (إير) بمضخة',980,'تنزل لين الأرض وأنت واقف، وترتفع لما تتحرك. ناعمة.',.86,.08,.92,1.02,1,1,-16,9,5,16,4),
  J('برّي مشوار طويل',640,'ترفع الموتر وتبلع الحفر والرمل، وتميل أكثر في الشارع.',.92,.04,1.18,.97,1.2,1.5,0,20,-8,6,30),
  J('حلبة وسباق',1250,'أقل ميلان وأعلى ثبات، وقاسية جدًا على المطبات.',1.8,.16,.46,1.12,.55,.45,-13,-2,36,-40,-34)];
export const canStiff=k=>k===2||k===3||k===5;
export const fitHeight=(jm,dh)=>clamp(Math.round(dh||0),KITS[jm].lo,KITS[jm].hi);
/** the set a car stands on, with everything done to it */
export function setOf(t,l){const a=STOCK[stockOf(t)],k=KITS[l?.jm||0],s=canStiff(l?.jm||0)?l.jh||0:0,low=Math.max(0,-(l?.dh||0)),high=Math.max(0,l?.dh||0),cb=l?.cb||0;
  return{f:a.f*k.f*(1+.11*s),z:Math.min(.85,a.z+k.z+.02*s),roll:a.roll*k.roll*(1-.09*s)*(1-low*.008+high*.012),g:k.g*(1+.012*s)*(1+low*.002-high*.004)*(1+(cb<4?cb*.006:.024-(cb-3)*.012)),o:k.o*(1-low*.018+Math.min(high,14)*.008),up:Math.max(.03,a.up*k.up-low*.0035),
    hold:clamp(a.hold+k.hold+s*4+low*.6-high*.8,4,100),soft:clamp(a.soft+k.soft-s*7-low*.9,4,100),off:clamp(a.off+k.off-low*2.4+high*1.2,2,100),lean:clamp(a.roll*k.roll*(1-.09*s)*62,8,100),dh:(l?.dh||0)/100,kneel:l?.jm===3}}
export const NEUTRAL=setOf({cls:'f'});
/* ---------- moving ---------- */
// one step of a sprung body towards x: [place, speed]
export const spring=(x,p,v,f,z,dt)=>{const w=Math.PI*2*f;v=(v+(x-p)*w*w*dt)/(1+2*z*w*dt);return[p+v*dt,v]};
/** c.wy: height of the ground under each wheel (front left, front right, rear left, rear right); c.bh, c.bpt, c.br: lift, pitch and lean of the body from it */
export function ride(c,S,ground,dt,stood){const s=c.s,t=c.t,sn=Math.sin(s.h),cs=Math.cos(s.h),zf=t.zf??t.wb/2,zr=t.zr??-t.wb/2,w=t.moto?0:t.W/2-.2,v=Math.abs(s.fwd||0),G=c.wy||(c.wy=[NaN,NaN,NaN,NaN]),k=1-Math.exp(-Math.max(7,v/.2)*dt),n=dt>.02?2:1;let mx=0;
  for(let i=0;i<4;i++){const x=i&1?-w:w,z=i<2?zf:zr;let g;if(t.moto&&i&1)g=G[i-1];else{const X=s.x+cs*x+sn*z,Z=s.z-sn*x+cs*z;g=(ground(X+sn*.15,Z+cs*.15)+ground(X-sn*.15,Z-cs*.15))/2}if(!(G[i]===G[i]))G[i]=g;else G[i]+=(g-G[i])*k;mx=Math.max(mx,G[i])}
  const f=(G[0]+G[1])/2,r=(G[2]+G[3])/2,L=(G[0]+G[2])/2,R=(G[1]+G[3])/2,wb=Math.max(1,zf-zr),y=r+(f-r)*(-zr/wb),p=-(f-r)/wb,q=w?(L-R)/(2*w):0,first=c.bh===undefined;c.kn=(c.kn||0)+((S.kneel&&stood?1:0)-(c.kn||0))*Math.min(1,dt*1.4);const Y=y-c.kn*Math.max(0,.15+Math.min(0,S.dh));
  if(first){c.bh=Y;c.bpt=p;c.br=q;c.bhV=c.bpV=c.brV=0;return 0}
  for(let i=0;i<n;i++){const h=dt/n;[c.bh,c.bhV]=spring(Y,c.bh,c.bhV,S.f,S.z,h);[c.bpt,c.bpV]=spring(p,c.bpt,c.bpV,S.f*1.15,S.z,h);[c.br,c.brV]=spring(q,c.br,c.brV,S.f*1.2,S.z,h)}
  // at the end of the travel the body meets the rubber stops
  const d=c.bh-Y;if(Math.abs(d)>S.up){c.bh=Y+Math.sign(d)*S.up;c.bhV*=-.12}
  // a low belly over a kerb: metres it is short by
  return Math.max(0,(G[0]+G[1]+G[2]+G[3])/4*0+mx-c.bh-((t.sill||.3)*.62+S.dh)+.02)}
