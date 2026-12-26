// People you know, one phone call away: ask where they are, send a message, have them come over, visit you at home, or go to them.
// The first part is plain rules; createFriends below moves the one friend who is on his way or with you.
import {clamp,hyp,damp,angDiff} from './util.js';
import {seatOf} from './board.js';
const pick=(L,r=Math.random)=>L[r()*L.length|0],hash=s=>{let h=7;for(const c of String(s))h=h*31+c.charCodeAt(0)>>>0;return h};
// [he|she] is about the friend, {he|she} about the player
export const friendly=(t,fem)=>t.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>fem?f:m);
export const KNOWN=k=>!!k&&(k.b>=15||k.n>=2);
const SPOTS=[[6,12,['cafe','market','grocery','mall','college']],[12,16,['omani','mall','cafe','grill']],[16,19,['park','cafe','halwa','fort','market']],[19,23,['cafe','mall','grill','park']]];
/** where somebody is at an hour of a day; '' = at home asleep */
export function whereIs(id,hour,day,has=()=>true){const s=SPOTS.find(q=>hour>=q[0]&&hour<q[1]);if(!s)return'';const L=s[2].filter(has);return L.length?L[(hash(id)+day*3+(hour|0))%L.length]:''}
/** kind: come | visit | host | where | hi. o: {b bond, hour, cross: a man and a woman who are not married, sp: husband or wife, busy} */
export function reply(kind,o,rnd=Math.random){const late=o.hour>=23||o.hour<6;
  if(kind==='hi')return{ok:1,t:pick(o.sp?['وعليكم السلام يا أغلى الناس. لا {تتأخر|تتأخرين} عليّ.','هلا والله! كنت أفكّر فيك.']:['وعليكم السلام! هلا والله، من زمان ما سمعنا صوتك.','هلا ومرحبا! كل شي زين الحمد لله، وأنت علومك؟','وعليكم السلام. الله يسعدك على السؤال.','حيّ هالصوت! كنت بتصل فيك الحين.'],rnd)};
  if(late&&!o.sp)return{ok:0,t:'الوقت تأخر، نتكلم باكر إن شاء الله. تصبح على خير.'};
  if(o.busy)return{ok:0,t:'أشوفك مشغول الحين. خلّص اللي عندك وكلّمني.'};
  if(o.cross&&kind!=='where')return{ok:0,meet:1,t:pick(['الزيارة تكون مع الأهل إن شاء الله. الحين أنا مع أهلي في {P}، مرّ سلّم.','ما أقدر أجي بروحي، بس نحن كلنا في {P} إذا قريب.'],rnd)};
  if(kind==='where')return{ok:1,meet:1,t:pick(['أنا في {P}. تعال، المكان زين!','في {P} الحين. إذا قريب مرّ عليّ.','قاعد في {P}، وعندي مكان لك.'].map(t=>t.replace('قاعد','[قاعد|قاعدة]')),rnd)};
  if(!o.sp&&o.b<25)return{ok:0,t:pick(['اليوم مشغول شوي، خلّها يوم ثاني.','ودّي والله، بس عندي ارتباط. نتقابل قريب.'].map(t=>t.replace('مشغول','[مشغول|مشغولة]')),rnd)};
  if(kind==='come')return{ok:1,t:pick(['مسافة الطريق وأنا عندك!','جاي لك الحين، لا تتحرك من مكانك.','أنا قريب منك، دقيقة وأوصل.'].map(t=>t.replace('جاي','[جاي|جاية]').replace('قريب','[قريب|قريبة]')),rnd)};
  if(kind==='visit')return{ok:1,t:pick(['أبشر، بجي بيتكم الحين. جهّز القهوة!','حيّاك، أنا عند بابكم بعد شوي.','زين إنك عزمتني! دقايق وأنا عند الباب.'],rnd)};
  if(kind==='host')return{ok:1,t:pick(['حيّاك الله! أنا أتريّاك عند الباب، والقهوة على النار.','البيت بيتك، تعال. حطّيت لك الموقع على الخريطة.','يا مرحبا! القهوة والحلوى جاهزة.'],rnd)};
  return{ok:0,t:''}}
export const RIDE={easy:['والله الجو معك حلو!','شغّل لنا شي نسمعه.','تعال نمر كرك الوادي؟','هالموتر مريح ما شاء الله.','وين رايحين؟ أنا معك وين ما تبا.','شوف البحر من هني، سبحان الله.'],fast:['هدّ السرعة يا الغالي!','شوي شوي، وراي أهل!','الله يستر! الرادار قدّام.']};
export const GREET={come:['وصلت! شو علومك؟','السلام عليكم! ما طوّلت عليك؟','ها أنا جيت، وين نروح؟'],wait:['هلا! زين إنك جيت.','يا مرحبا! اقعد معي.','وصلت؟ حيّاك الله.'],visit:['السلام عليكم يا أهل الدار!','يا مرحبا، جبت معي شوية تمر.'],host:['حيّاك الله في بيتنا!','تفضّل، القهوة جاهزة.'],bye:['يلا، نشوفك على خير!','في أمان الله. لا تقطع!','استانست معك. مع السلامة!']};
/* A: {G,P,scene,col,W,person(id),name(id),fem(id),cross(id),say,choose,note,toast,talk(id,end),bond(id,n),door(id),has(id),home():{x,z,rot},house(id):{x,z,rot},route(p,t),enter(p),coffee(),peds(),busy()} */
export function createFriends(A){const{G,P,col}=A;let q=null;const at=()=>P.car?P.car.s:P,bubble=(t,s=3.2)=>{q.p.say={t:friendly(t,A.fem(q.id)),until:G.time+s}},y=(x,z)=>A.W.surf.at(x,z)===2?.17:.04;
  const clear=(x,z,X,Z)=>{const n=Math.ceil(hyp(X-x,Z-z)/1.1);for(let i=0;i<=n;i++){const o={x:x+(X-x)*i/n,z:z+(Z-z)*i/n},a=o.x,b=o.z;col.resolve(o,.32);if(hyp(o.x-a,o.z-b)>.12)return false}return true};
  // a free place in plain sight of a point, behind the player's back when there is one
  function spot(x,z,r0,r1){let best=null;for(let i=0;i<40;i++){const a=Math.random()*6.283,r=r0+(r1-r0)*Math.random(),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,front=Math.cos(angDiff(a,G.cam.yaw||0));if(!clear(X,Z,x,z))continue;const v=(front>.35?2:0)+(A.W.surf.at(X,Z)===1?1.5:0)+Math.random()*.5;if(!best||v<best[0])best=[v,X,Z]}return best}
  function show(id,x,z,mode,o={}){if(q)drop();const p=A.person(id);Object.assign(p,{x,z,y:y(x,z),h:0,v:0,pose:'idle',down:0,talk:0,say:null,mv3:null});p.root.visible=true;A.scene.add(p.root);q={id,p,mode,t:0,st:0,...o};A.peds();return q}
  function drop(){if(!q)return;if(q.sc)q.p.root.scale.setScalar(q.sc);q.p.root.visible=false;q.p.root.removeFromParent();const id=q.id;q=null;A.peds(id)}
  const leave=()=>{if(!q)return;bubble(pick(GREET.bye));q.mode='go';q.t=0};
  // he walks to a point; true when he is there
  function step(dt,x,z,stop,run){const p=q.p,dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);if(d<stop){p.v=damp(p.v,0,9,dt);return true}const want=run?3.4:d>7?2.6:1.55;p.v=damp(p.v,Math.min(want,.5+(d-stop)*2.2),6,dt);p.h+=angDiff(A.nav?A.nav().heading(p,x,z,.3,dt):Math.atan2(dx,dz),p.h)*Math.min(1,dt*7);const X=p.x,Z=p.z;p.x+=Math.sin(p.h)*p.v*dt;p.z+=Math.cos(p.h)*p.v*dt;col.resolve(p,.3);for(const c of G.cars)if(hyp(c.s.x-p.x,c.s.z-p.z)<c.t.L*.62){const e=hyp(c.s.x-p.x,c.s.z-p.z)||1;p.x-=(c.s.x-p.x)/e*dt*2.4;p.z-=(c.s.z-p.z)/e*dt*2.4}
    q.st=hyp(p.x-X,p.z-Z)<p.v*dt*.35?q.st+dt:Math.max(0,q.st-dt);return false}
  const near=(m)=>{const a=at();return hyp(q.p.x-a.x,q.p.z-a.z)<m},met=n=>{if(q.met)return;q.met=1;A.bond(q.id,n)};
  const room=c=>!c.t.moto&&!c.t.big&&!c.t.truck&&!c.t.bus&&!!c.t.wb;
  return{get now(){return q},leave,drop,
    // after the cars are placed: the friend sits exactly where the car now is
    seat(mate,cam){const c=q?.mode==='ride'&&q.car;if(!c||c.t.seat&&c.mx&&P.car===c){if(!c){if(mate?.on)mate.off();return}if(mate.update(q.p,c,G.time,{as:'side',cam,look:Math.sin(G.time*.31)*.5}))return}else mate?.on&&mate.off();const p=q.p,s=c.s,S=seatOf(c.t),r=p.root;p.x=s.x-Math.cos(s.h)*S[0]+Math.sin(s.h)*S[2];p.z=s.z+Math.sin(s.h)*S[0]+Math.cos(s.h)*S[2];p.h=s.h;q.sc??=r.scale.x;const k=clamp(((c.t.roof||1.6)-.1-S[1])/1.02,.72,1)*q.sc;r.scale.setScalar(k);p.y=(c.y||0)+S[1]-.55*k;r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.h,0)},
    come(id){const a=at(),s=spot(a.x,a.z,13,24)||spot(a.x,a.z,6,13);if(!s)return false;show(id,s[1],s[2],'come');return true},
    wait(id,x,z,h,mode='wait'){let s=null;for(const r of[1.9,2.6,3.6]){s=spot(x,z,r,r+.6);if(s)break}show(id,s?.[1]??x,s?.[2]??z,mode,{h,far:1})},
    // the button when he is within reach
    act(){if(!q||q.mode==='go'||q.mode==='ride'||P.car||!near(2.5))return null;const p=q.p,n=A.name(q.id);return{l:q.mode==='visit'?`رحّب بـ${n}`:`كلّم ${n}`,mk:{x:p.x,z:p.z,y:p.y||0,h:2.02},fn:()=>{const f=A.fem(q.id),m=q.mode,o=[];P.h=Math.atan2(p.x-P.x,p.z-P.z);p.talk=1;
        if(m==='visit')o.push([f?'تفضّلي داخل':'تفضّل داخل',()=>{met(8);A.enter(p)}]);if(m==='host')o.push(['خذ القهوة معه'.replace('معه',f?'معها':'معه'),()=>{A.coffee();met(9);q.mode='wait';bubble('بالعافية! نوّرت البيت.')}]);
        o.push(['سولف',()=>A.talk(q.id,()=>{})]);if(m!=='visit'&&m!=='host')o.push(m==='with'?[f?'خلّيك هني':'خلّك هني',()=>{q.mode='stay';q.t=0}]:[f?'امشي معي':'امش معي',()=>{q.mode='with';q.t=0;bubble('يلا، أنا معك!');met(5)}]);o.push(['مع السلامة',()=>{met(3);leave()}]);
        A.choose(n,friendly(pick(GREET[m]||GREET.wait),f),o.slice(0,4))}}},
    update(dt){if(!q)return;const p=q.p,a=at(),d=hyp(p.x-a.x,p.z-a.z);q.t+=dt;p.root.visible=d<150;
      if(q.mode==='come'){if(step(dt,a.x,a.z,P.car?3.4:1.7,d>16)){q.mode='stay';q.t=0;met(4);bubble(pick(GREET.come))}else if(q.st>1.3||d>60||q.t>45){const s=spot(a.x,a.z,4,11);q.st=0;q.t=0;if(s){p.x=s[1];p.z=s[2]}else if((q.no=(q.no||0)+1)>4){A.note(A.name(q.id),'ما قدرت أوصل لك، المكان صعب. كلّمني من الشارع.');return drop()}}}
      else if(q.mode==='with'){const side=G.cam.yaw+1.9,tx=a.x+Math.sin(side)*1.5,tz=a.z+Math.cos(side)*1.5;const c=P.car;if(c&&room(c)&&!q.sulk){// he gets in on the other side once the car waits for him
          const s=c.s,o=c.t.W/2+.55,z=seatOf(c.t)[2]-.1,ds=[s.x-Math.cos(s.h)*o+Math.sin(s.h)*z,s.z+Math.sin(s.h)*o+Math.cos(s.h)*z];q.bt=(q.bt||0)+dt;if(hyp(s.vx||0,s.vz||0)<6&&(step(dt,ds[0],ds[1],.5,d>4)||q.bt>4&&d<9)){q.mode='ride';q.car=c;q.bt=0;q.say=G.time+9;met(6);A.door2?.();A.peds();return}if(d>28){A.note(A.name(q.id),'سبقتني بالموتر! نتقابل وقت ثاني.');return drop()}}
        else if(c){step(dt,p.x,p.z,1);if(d>28){A.note(A.name(q.id),'سبقتني بالموتر! نتقابل وقت ثاني.');return drop()}}else{q.bt=0;step(dt,tx,tz,.7,d>4.5);if(q.st>1.6||d>34){const s=spot(a.x,a.z,2.5,6);q.st=0;if(s){p.x=s[1];p.z=s[2]}}}if(q.t>420)leave()}
      else if(q.mode==='ride'){const c=q.car,s=c.s;p.root.visible=true;p.v=0;if(P.car===c){q.t=0;p.x=s.x;p.z=s.z;if(G.time>q.say){q.say=G.time+34+Math.random()*30;bubble(pick(hyp(s.vx||0,s.vz||0)>30?RIDE.fast:RIDE.easy),4)}if(!p.bd){p.pose='sit';p.animate(dt,0,G.time)}return}
        if(q.t>.9){const z=seatOf(c.t)[2],o=c.t.W/2+.6;p.x=s.x-Math.cos(s.h)*o+Math.sin(s.h)*z;p.z=s.z+Math.sin(s.h)*o+Math.cos(s.h)*z;col.resolve(p,.32);p.h=s.h+Math.PI/2;p.root.rotation.set(0,p.h,0);p.pose='idle';p.root.scale.setScalar(q.sc||1);q.car=null;q.mode='with';q.t=0;A.door2?.();A.peds()}else{p.pose='sit';p.animate(dt,0,G.time);return}}
      else if(q.mode==='go'){const g=q.g??=Math.atan2(p.x-a.x,p.z-a.z);step(dt,p.x+Math.sin(g)*9,p.z+Math.cos(g)*9,.2);if(q.st>.8){q.g=g+1.3;q.st=0}if(q.t>16||d>38)return drop()}
      else{// standing somewhere: he looks round, waves when you come into view, and turns to you up close
        p.v=damp(p.v,0,8,dt);if(d<16&&!q.hail){q.hail=1;q.w=2.2;bubble(pick(GREET[q.mode]||GREET.wait))}if(d<16)p.h+=angDiff(Math.atan2(a.x-p.x,a.z-p.z),p.h)*Math.min(1,dt*4);if(q.w>0)q.w-=dt;if(q.mode==='stay'&&(q.t>110||d>18))leave();
        if(q.far&&q.t>(q.mode==='visit'?260:640)&&d>25){A.note(A.name(q.id),q.mode==='visit'?'دقّيت بابكم وما حد ردّ. المرة الجاية إن شاء الله.':'تريّيتك وما جيت. خير إن شاء الله؟');return drop()}}
      p.y=y(p.x,p.z);if(p.talk>0){p.talk-=dt;p.pose='talk'}else p.pose=q.w>0?'wave':'idle';p.animate(dt,p.v,G.time);p.sync()}}}
