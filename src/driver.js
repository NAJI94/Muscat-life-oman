// At the wheel sits the player himself, not a stand-in: hips on the seat, feet on the pedals, both hands on the wheel as it turns.
import {wear} from './creatures.js';import * as THREE from 'three';
import {plan} from './board.js';
import {clamp,damp} from './util.js';
import {SEAT} from './folk.js';
/** how a body of sitting height `need` (hip to crown) fits under the roof: hip lowered first, then the back leans, then a smaller figure */
export function fit(hip,roof,need=.97){const room=roof-.1-hip;let drop=clamp(need-room,0,Math.min(.2,Math.max(.05,hip-.25))),lean=.12;const left=need-room-drop;if(left>0)lean=clamp(.12+left*2.1,.12,.52);const k=clamp((room+drop)/(need*(1-(1-Math.cos(lean))*1.1)),.76,1);return{drop,lean,k}}
/** height of the cabin floor above the road */
export const floorOf=t=>t.fl||Math.max(.24,Math.min((t.sill||.2)+.08,(t.seat?.[1]??1)-.2));
/** somebody is at the wheel: every car of the traffic, unless it is parked or its driver has got out */
export const driven=c=>c.driver||c.driver===undefined&&!c.parked&&!['parked','player','carried'].includes(c.mode);
export function createDriver(slot=0){const T=new THREE.Matrix4,V=new THREE.Vector3,Q=new THREE.Quaternion,E=new THREE.Euler,S=new THREE.Vector3;let on=null,sc=1,st=0,lk=0,t0=0;
  let me=null;function off(P=me){if(!on)return;on=null;SEAT.value[slot].set(0,-999,0,0);P.bd=null;P.root.scale.setScalar(sc);P.root.rotation.set(0,P.h,0);P.pose='idle';P.snap=1}
  return{off,get on(){return on},
    // o.as: 'side' beside the driver, 'rear' behind on the other side; otherwise at the wheel
    update(P,car,time,o){const c=car&&!car.t.moto&&!o.hide&&car.mx&&P.hipH?.()?car:null;if(!c){off(P);return false}
      if(!on){sc=P.root.scale.x;P.snap=1}on=c;me=P;const t=c.t,s=c.s,dt=clamp(time-t0,.001,.1);t0=time;P.root.scale.setScalar(sc);const H=P.hipH(),p=plan(t,1,0,1,H);if(o.as){p.x=-p.x;if(o.as==='rear')p.z-=.84}const R=t.room||(t.seat&&!t.bus&&!t.big&&!t.truck?t.seat[1]+.69*t.seat[3]+.1:t.doorY?t.doorY[1]+.1:t.roof||1.5),f=fit(p.y,Math.min(R,t.big||t.truck||t.bus?p.y+1.3:R),.97*H/.9),k=f.k;
      st=damp(st,clamp(-s.steer*2.3,-1.5,1.5),14,dt);lk=damp(lk,clamp(-s.steer*.9,-.45,.45)+(c.rev?1.1:0),5,dt);
      const y=p.y-f.drop,cx=p.x,cy=t.wh?clamp(t.wh[0],y+.24*k,y+.44*k):y+.30*k+(t.sw?.[0]||0)+(t.big||t.bus||t.truck?.02:0),cz=t.wh?clamp(t.wh[1],p.z+.36*k,p.z+.54*k):p.z+(t.bus||t.truck?.46:.43)*k+(t.sw?.[1]||0),r=.17*k,wh=d=>[cx+Math.cos(st)*r*d,cy+Math.sin(st)*r*d*.86,cz-Math.sin(st)*r*d*.4];
      Object.assign(p,{y,bend:-f.lean,lean:clamp(s.roll*.8,-.08,.08),roof:0,nod:f.lean*1.25,h:0,g:[.95,.95],hd:[[wh(1),1],[wh(-1),1]],el:[[.7,-.8,-.3],[.7,-.8,-.3]]});
      const g=s.braking||c.braking?.03:0,fl=y-.33*k;const arch=!t.big&&!t.bus&&!t.truck&&!t.fwd?Math.max(p.z+.3,t.zf-t.wr*1.18-.2):9;p.f=[[cx+.04*k,Math.max(floorOf(t),Math.min(p.f[0][1],fl)),Math.min(arch,p.z+.62*k)],[cx-.15*k,Math.max(floorOf(t),Math.min(p.f[1][1],fl))+g,Math.min(arch,p.z+(.65-g)*k)]];p.fr=[-.35,-.45+g*3];
      if(o.as){const z=p.z+.34*k,h=y+.13*k;Object.assign(p,{g:[.3,.3],hd:[[[cx+.12*k,h,z],1],[[cx-.12*k,h,z],1]],el:[[.75,-.7,-.4],[.75,-.7,-.4]]});const w=o.as==='rear'?.42:.55;p.f=[[cx+.13*k,Math.max(floorOf(t),fl),p.z+w*k],[cx-.12*k,Math.max(floorOf(t),fl),p.z+(w+.03)*k]];p.fr=[0,0]}
      P.root.scale.setScalar(sc*k);P.bd=p;P.v=0;P.look=o.as?o.look||0:lk;const px=P.x,pz=P.z,ph=P.h;P.animate(dt,0,time);P.x=px;P.z=pz;P.h=ph;
      T.makeTranslation(p.x,0,p.z).premultiply(c.mx).decompose(V,Q,S);P.root.position.copy(V);P.root.quaternion.copy(Q);SEAT.value[slot].set(V.x,V.y,V.z,floorOf(t));P.root.visible=!(o.cam&&Math.hypot(o.cam.x-V.x,o.cam.y-V.y-y-.5,o.cam.z-V.z)<.95);return true}}}

// the four nearest cars of the traffic have real people at the wheel too: three men and a woman, and an officer in the car of the police, handed on as cars come and go
// who sits in the cars that serve: the police, the ambulance, the fire engine, and those who work on the road. Each is made only when such a car comes near
const SUIT={medic:'medic',fire:'fireman',crew:'crew1'},JOB=['cop','medic','fire','crew'],WORK={esaaf:'medic',itfa:'fire',nadhafa:'crew',siyana:'crew',satha:'crew',garb1:'crew',garb2:'crew'},jobOf=t=>t.police?'cop':WORK[t.id]||'';
export function createOthers(scene,make,LOOKS){const who=[0,0,0,1,0,0,0,0].map((f,i)=>({f,i,job:JOB[i-4]||'',d:createDriver(i>3?i+2:i+1),p:null,c:null})),S=[];let born=0;
  return{max:4,who,update(cars,me,cam,time){const day=c=>{const s=c.s;return(s.x-cam.x)**2+(s.z-cam.z)**2};S.length=0;
      if(this.max)for(const c of cars)if((c!==me||c.cab)&&driven(c)&&c.t.seat&&!c.t.moto&&c.mx&&c.seenAt===time&&day(c)<(c.sat?900:676))S.push(c);S.sort((a,b)=>day(a)-day(b)-(a.sat?60:0)+(b.sat?60:0));
      for(const w of who)if(w.c&&!S.includes(w.c)){w.d.off(w.p);w.p.root.visible=false;w.c.sat=false;w.c=null}
      let n=0;for(const w of who)if(w.c)n++;
      for(const c of S){if(c.sat||n>=this.max)continue;const w=who.find(w=>!w.c&&w.job===jobOf(c.t)&&(w.job||w.f===+(c.fem===1)));if(!w)continue;if(!w.p){if(time-born<1.2)continue;born=time;w.p=make(LOOKS[w.i],1,1);if(SUIT[w.job])wear(w.p,SUIT[w.job]);w.p.root.visible=false;scene.add(w.p.root);continue}if(!w.p.hipH?.())continue;w.c=c;c.sat=true;n++}
      for(const w of who)if(w.c){const p=w.p;p.root.visible=true;w.d.update(p,w.c,time,{cam})}}}}
