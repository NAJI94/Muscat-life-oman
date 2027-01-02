// What goes on in the city by itself, most of it ordinary: somebody stops a taxi, a driver waits beside a broken-down
// car, the rubbish truck does its round, a parcel is brought to a gate, a wedding drives past. Serious things are rare.
import {nearestRoad,local,toEdge} from './map.js';
import {TYPES} from './vehicles.js';
import {READY,ASK,realPick} from './realcars.js';
import {makeCar} from './ai.js';
import {local as inCar} from './board.js';
import {pave,walkable} from './crossings.js';
import {LOOKS,POLICE,CREW} from './people.js';
import {clamp,hyp,angDiff} from './util.js';
import {SCENES,createScenes} from './scenes.js';
import * as THREE from 'three';
// w: how often, cd: seconds before the same may come again, big: an emergency, h: hours of the day it belongs to
export const KINDS={taxi:{w:4,cd:100},drop:{w:3,cd:120},parcel:{w:2.4,cd:200,h:[8,22]},bins:{w:3,cd:420,h:[5,12]},breakdown:{w:2.6,cd:300},stop:{w:2.2,cd:320},pass:{w:2,cd:240},works:{w:1.5,cd:480,h:[7,24]},wedding:{w:1.6,cd:900,h:[16,24]},bump:{w:1.5,cd:480,big:1},sick:{w:1,cd:700,big:1},crash:{w:.9,cd:900,big:1},fire:{w:.35,cd:2400,big:1}};
if(typeof SCENES!=='undefined')Object.assign(KINDS,SCENES);
export const CALM=210; // seconds between two emergencies
/** which happening comes next. log: {kind:time it began}, big0: when the last emergency began; null when nothing suits */
export function choose(log,now,hour,rand=Math.random,K=KINDS){const last=Object.keys(log).sort((a,b)=>log[b]-log[a])[0],big=Math.max(-1e9,...Object.keys(log).filter(k=>K[k]?.big).map(k=>log[k])),L=Object.entries(K).filter(([k,q])=>k!==last&&now-(log[k]??-1e9)>q.cd&&(!q.big||now-big>CALM)&&(!q.h||hour>=q.h[0]&&hour<q.h[1]));let s=L.reduce((a,[,q])=>a+q.w,0)*rand();for(const[k,q]of L)if((s-=q.w)<=0)return k;return L.length?L[L.length-1][0]:null}

export function createEvents(C){
  const{G,scene,audio,near,actor,free,ground,go,hold,send,driveOn,away,tow,ambulance,slam,seen,spot,side,put,leaving,tasks,api}=C,W=G.world,M=W.map,cars=G.cars,any=a=>a[Math.random()*a.length|0];
  const ok=L=>{const r=L.filter(k=>!TYPES[k].real||READY.has(k));for(const k of L)if(!r.includes(k)&&Math.random()<.4)ASK.now(k);return r.length?any(r):null},
    daily=()=>realPick(t=>!t.wear&&!t.truck&&!t.moto&&!t.big&&!t.bus&&t.L<5.4&&t.seat)||'camry',
    // somebody of the street takes part for a while, and goes on walking afterwards
    lend=p=>{p.self=1;p.cr=null;p.act2=null;p.wait=0;p.pose='idle';return p},back=p=>{p.self=0;p.pose='idle';p.to=null;p.v=0;p.look=0},
    gone=p=>{back(p);p.e=null;p.root.visible=false;p.x=1e5;p.z=1e5},
    walkers=(lo,hi)=>{const n=near();return G.peds.filter(p=>{if(p.fixed||p.self||p.down>0||p.hurt||p.cr||!p.e||p.act2||p.talk>0||p.root.visible===false)return false;const d=hyp(p.x-n.x,p.z-n.z);return d>lo&&d<hi})},
    // onto the pavement, to walk on from there like anybody else
    onto=(p,x,z)=>{const q=nearestRoad(M,x,z,['street','arterial'],1);if(!q)return gone(p);const sd=(x-q.x)*-q.dz+(z-q.z)*q.dx>0?1:-1;if(!walkable(M,q.e,sd))return gone(p);const w=pave(q.e,q.s,sd);back(p);Object.assign(p,{e:q.e,sd,s:q.s,dir:Math.random()<.5?1:-1,to:[w[0],w[1]],cr:null,xk:null,fresh:0})},
    door=(c,r=1,k=0)=>inCar(c.s,r*(c.t.W/2+.5),k?-.75:(c.t.seat?.[2]??0)),
    // it drives on without stopping where it was sent
    strip=c=>{const r=c.route;if(!r)return;r.way=null;r.dst=null;r.stop=undefined;if(!r.nx)r.plan(r.e);c.pilot=0;c.leaving=1;leaving(c)},
    drop=c=>{c.keep=false;c.auto=true;c.driver=true;c.hz=false;c.show=false;c.siren=false;c.beacon=0;c.parked=false;if(!G.ai.depart(c)){c.left=true;c.mode='parked'}c.auto=true},
    // a second one that comes behind the first, on the same way to the same place
    behind=(a,type,m,T,gap,col)=>{const x=a.s.x-Math.sin(a.s.h)*m,z=a.s.z-Math.cos(a.s.h)*m;if(W.surf.at(x,z)!==1||cars.some(o=>o!==a&&hyp(o.s.x-x,o.s.z-z)<6))return null;const c=makeCar(type,x,z,a.s.h,col);if(!G.ai.pilot(c,{x:T.x,z:T.z,gap}))return null;Object.assign(c,{parked:false,keep:true,auto:false,driver:true,v:8,eager:a.eager,age:0,at1:[T.x,T.z],near1:0});cars.push(c);return c},
    face=(p,x,z,dt)=>{p.h+=angDiff(Math.atan2(x-p.x,z-p.z),p.h)*Math.min(1,dt*6);p.v=0;p.animate(dt,0,G.time);ground(p);p.sync()},
    smoke=(c,dt,k=6)=>{if(Math.random()<dt*k)C.fx.emit(c.s.x+Math.sin(c.s.h)*(c.t.L/2-.5),(c.t.hood||.9)+.1,c.s.z+Math.cos(c.s.h)*(c.t.L/2-.5),{color:'#c9c8c6',up:1.4,sp:.4,life:1.8,size:.5,grow:2.2,a:.3})};
  // an officer at the window of a car that stands before his
  const officer=(e,A,B,dt,talk=11)=>{const p=e.p;
    if(!p){e.p=actor('cop',POLICE);[e.p.x,e.p.z]=door(B,1);e.p.h=B.s.h;slam(B);e.s=0;e.u=0;return false}
    e.u+=dt;const w=inCar(A.s,A.t.W/2+.62,(A.t.seat?.[2]??0)+.05),b=[inCar(B.s,B.t.W/2+.9,B.t.L/2+.6),w];
    if(e.s===0){if(e.u>1.2)A.win=clamp((A.win||0)+dt*1.4,0,1);if(go(p,...b[Math.min(e.k||0,1)],dt,1.7)&&(e.k=(e.k||0)+1)>1||e.u>14){e.s=1;e.u=0}}
    else if(e.s===1){const i=inCar(A.s,A.t.W*.2,A.t.seat?.[2]??0);p.pose=e.u%7>4.6?'text':'talk';face(p,i[0],i[1],dt);if(e.u>talk){e.s=2;e.u=0;e.k=0;p.pose='idle'}}
    else{A.win=clamp((A.win||0)-dt*1.4,0,1);const t=[b[0],door(B,1)];if(go(p,...t[Math.min(e.k,1)],dt,1.7)&&++e.k>1||e.u>14){free(p);slam(B);A.win=0;return true}}return false};
  const EV={
    /* a taxi for somebody at the roadside */
    taxi(){const p=any(walkers(20,95));if(!p)return;const q=nearestRoad(M,p.x,p.z,['arterial','street'],1);if(!q||q.d>q.e.w/2+4||q.e.h||q.s<q.e.a.r+9||q.s>q.e.len-q.e.b.r-9)return;const c=send('taxi',{x:q.x,z:q.z},{gap:1});if(!c)return;lend(p);const l=hyp(p.x-q.x,p.z-q.z)||1,K=[q.x+(p.x-q.x)/l*(q.e.w/2+.55),q.z+(p.z-q.z)/l*(q.e.w/2+.55)],e={name:'تاكسي',x:K[0],z:K[1],t:0,st:0,quiet:1};
      e.end=()=>{if(p.self)back(p);if(!c.leaving)away(c,0)};
      e.up=dt=>{e.t+=dt;if(p.down>0){if(!c.leaving)away(c,0);p.self=0;return true}
        if(e.st===0){const d=hyp(c.s.x-p.x,c.s.z-p.z);if(go(p,...K,dt,p.walk)){p.pose=d<70&&!c.arrived?'wave':e.t%14<7?'phone':'idle';face(p,c.s.x,c.s.z,dt)}if(driveOn(c,dt)){p.pose='idle';if(c.lost||hyp(c.s.x-p.x,c.s.z-p.z)>26){e.end();return true}c.hz=true;const r=(p.x-c.s.x)*-Math.cos(c.s.h)+(p.z-c.s.z)*Math.sin(c.s.h)>0?-1:1;e.r=r;e.st=1;e.t=0}}
        else if(e.st===1){const w=door(c,e.r,1);if(go(p,...w,dt,1.7)||e.t>16){if(e.t>16&&hyp(p.x-w[0],p.z-w[1])>2){e.end();return true}slam(c);gone(p);e.st=2;e.t=0}}
        else if(e.t>1.6){away(c,0);return true}};return e},
    /* and one that brings somebody */
    drop(){const q=spot(45,130);if(!q)return;const c=send('taxi',{x:q.x,z:q.z},{});if(!c)return;const p=any(G.peds.filter(p=>!p.fixed&&!p.self&&!p.hurt&&!(p.down>0)&&(p.root.visible===false||!seen(p.x,p.z,220)&&hyp(p.x-near().x,p.z-near().z)>90)));if(!p){away(c,0);return}lend(p);p.root.visible=false;p.x=1e5;p.z=1e5;const e={name:'تاكسي',x:q.x,z:q.z,t:0,st:0,quiet:1};e.end=()=>{if(p.self)e.st?onto(p,p.x,p.z):gone(p);if(!c.leaving)away(c,0)};
      e.up=dt=>{if(e.st===0){if(!driveOn(c,dt))return;if(c.lost){e.end();return true}e.t+=dt;if(e.t<1.4)return;[p.x,p.z]=door(c,-1,1);p.h=c.s.h-Math.PI/2;p.y=0;p.down=0;p.v=0;p.root.visible=true;slam(c);e.st=1;e.t=0;e.w=inCar(c.s,-(c.t.W/2+2.2),-1)}
        else{e.t+=dt;if(go(p,...e.w,dt,1.4)||e.t>4){onto(p,p.x,p.z);away(c,0);return true}}};return e},
    /* a parcel for a house */
    parcel(){const n=near(),L=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of M.near.at(n.x+i*90,n.z+j*90).b)if(b.ty===0&&b.fenced&&b!==G.homeB&&!b.biz){const d=hyp(b.x-n.x,b.z-n.z);if(d>30&&d<130)L.push(b)}const b=any(L);if(!b)return;const g=local(b,b.gate,b.d/2+b.y[0]+1),q=nearestRoad(M,g[0],g[1],['street','arterial'],1);if(!q||q.d>q.e.w/2+9||q.e.h)return;const k=ok(['van','sprint19','e2200'].filter(k=>TYPES[k])),c=k&&send(k,{x:q.x,z:q.z},{});if(!c)return;
      const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.34),new THREE.MeshStandardMaterial({color:'#b58a56',roughness:.9}));box.castShadow=true;const e={name:'توصيل',x:g[0],z:g[1],t:0,st:0,quiet:1};let p=null;e.end=()=>{scene.remove(box);box.geometry.dispose();box.material.dispose();free(p);if(!c.leaving)away(c,0)};
      e.up=dt=>{e.t+=dt;if(e.st===0){if(!driveOn(c,dt))return;if(c.lost){e.end();return true}p=actor('hand',CREW);[p.x,p.z]=door(c,1);p.h=c.s.h;slam(c);scene.add(box);box.visible=false;e.st=1;e.t=0;e.k=0}
        else if(e.st===1||e.st===2){const s=Math.sign((g[0]-c.s.x)*Math.cos(c.s.h)-(g[1]-c.s.z)*Math.sin(c.s.h))||1,w=e.st===1?[inCar(c.s,c.t.W/2+.6,-c.t.L/2-.5),inCar(c.s,0,-c.t.L/2-.8)]:[inCar(c.s,s*(c.t.W/2+.8),-c.t.L/2-.7),g];if(e.st===2){p.pose='carry';box.visible=true;box.position.set(p.x+Math.sin(p.h)*.38,(p.y||0)+1.08,p.z+Math.cos(p.h)*.38);box.rotation.y=p.h}
          if(go(p,...w[e.k],dt,1.9))e.k++;if(e.k>1||e.t>30){e.k=0;e.t=0;if(++e.st===3){p.pose='idle';box.position.set(g[0]+(b.x-g[0])*.04,W.surf.at(g[0],g[1])===2?.31:.2,g[1]+(b.z-g[1])*.04);audio.spot?.('door',.3,g[0],g[1],{i:1,far:10})}}}
        else if(e.st===3){hold(p,e.t<2?'idle':'phone',g[0],g[1],dt);if(e.t>5){e.st=4;e.t=0;p.pose='idle'}}
        else if(e.st===4){if(go(p,...door(c,1),dt,1.9)||e.t>20){free(p);slam(c);p=null;away(c,0);e.st=5;e.t=0}}
        else if(e.t>25&&!seen(g[0],g[1])||e.t>70){e.end();return true}};return e},
    /* the rubbish truck: from bin to bin */
    bins(){const n=near(),L=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of M.near.at(n.x+i*90,n.z+j*90).p||[])if(p.t==='bin'&&!p.broken&&hyp(p.x-n.x,p.z-n.z)>30)L.push(p);const f=any(L);if(!f||!ok(['nadhafa']))return;const T=[f,...L.filter(p=>p!==f&&hyp(p.x-f.x,p.z-f.z)>25&&hyp(p.x-f.x,p.z-f.z)<140).sort((a,b)=>hyp(a.x-f.x,a.z-f.z)-hyp(b.x-f.x,b.z-f.z)).slice(0,2)],R=p=>{const q=nearestRoad(M,p.x,p.z,['street','arterial','service'],1);return q&&q.d<14&&!q.e.h?q:null};let q=R(f);if(!q)return;const c=send('nadhafa',q,{gap:-5});if(!c)return;c.beacon=1;
      const e={name:'شاحنة النظافة',x:f.x,z:f.z,t:0,st:0,i:0,quiet:1};let p=null,m=null;const rest=()=>{if(m){scene.remove(m);m.traverse(o=>o.geometry?.dispose());m=null;W.fixProp(T[e.i])}};e.end=()=>{rest();free(p);if(!c.leaving)away(c,0)};
      e.up=dt=>{e.t+=dt;const b=T[e.i],rear=()=>inCar(c.s,0,-c.t.L/2-.75);
        if(e.st===0){if(!driveOn(c,dt))return;if(c.lost||hyp(c.s.x-b.x,c.s.z-b.z)>30){e.end();return true}p=actor('crew',CREW);[p.x,p.z]=inCar(c.s,-(c.t.W/2+.5),-c.t.L/2+.6);p.h=c.s.h;e.st=1;e.t=0}
        else if(e.st===1){const d=hyp(b.x-p.x,b.z-p.z)||1;if(go(p,b.x-(b.x-p.x)/d*.75,b.z-(b.z-p.z)/d*.75,dt,2.1)||d<.95||e.t>18){if(b.broken){e.st=4;return}m=W.propMesh(b);W.breakProp(b);scene.add(m);e.st=2;e.t=0;audio.spot?.('tin',.4,b.x,b.z,{far:10})}}
        else if(e.st===2||e.st===3){const to=e.st===2?rear():[b.x,b.z];p.pose='carry';const at=go(p,...to,dt,1.7);m.position.set(p.x+Math.sin(p.h)*.72,p.y,p.z+Math.cos(p.h)*.72);m.rotation.y=p.h;
          if(at||e.t>20){if(e.st===2){if((e.w=(e.w||0)+dt)<2.6){p.v=0;p.h+=angDiff(c.s.h,p.h)*Math.min(1,dt*6);m.position.y=p.y+Math.sin(Math.min(1,e.w/1.3)*Math.PI/2)*.7;m.rotation.x=-Math.min(1,e.w/1.3)*1.1;if(!e.h&&e.w>1.2){e.h=1;audio.spot?.('metal',.4,p.x,p.z,{rate:.7,far:14});audio.spot?.('tin',.4,p.x,p.z,{at:.25,far:10})}return}m.rotation.x=0;e.w=0;e.h=0}else{rest();p.pose='idle'}e.st++;e.t=0}}
        else if(e.st===4){if(go(p,...inCar(c.s,-(c.t.W/2+.5),-c.t.L/2+.6),dt,2.1)||e.t>18){free(p);p=null;const nx=T[e.i+1],q=nx&&R(nx);if(!q||!G.ai.pilot(c,{x:q.x,z:q.z,gap:-5})||c.wayLen>420){away(c,1);c.beacon=1;return true}e.i++;e.st=0;e.x=nx.x;e.z=nx.z;Object.assign(c,{hz:false,arrived:false,age:0,near1:0,at1:[q.x,q.z],eager:.8})}}};return e},
    /* a car that will not go on: its driver mends it, somebody helps him, or the flatbed comes */
    breakdown(){let q=null;for(let i=0;i<8&&!q;i++){const s=spot(60,170);if(s&&!seen(s.x,s.z)&&!C.taken(s))q=s}if(!q)return;const o=q.e.w/2-1.1,[x,z]=side(q,o),h=Math.atan2(q.dx,q.dz),A=put(daily(),x,z,h);A.hz=true;A.driver=false;const flat=q.e.len-q.e.b.r-q.s<25||Math.random()<.45,p=actor(any(['drv0','drv1']),LOOKS[Math.random()<.5?0:3]),e={name:'موتر متعطل',x,z,t:0,st:0,icon:flat?null:['⚠','#c98a2b']};const wheel=inCar(A.s,-(A.t.W/2+.55),A.t.zf??1.3),front=inCar(A.s,-.5,A.t.L/2+.75);[p.x,p.z]=flat?wheel:front;ground(p);
      const go1=()=>{free(p);slam(A);A.hz=false;drop(A);return true};e.end=()=>{if(p.used)free(p);if(cars.includes(A)&&A.mode==='script')drop(A)};
      e.up=dt=>{e.t+=dt;if(!cars.includes(A)){free(p);return true}
        if(e.st===0){if(flat){hold(p,'work',...inCar(A.s,-A.t.W/2,A.t.zf??1.3),dt);if(e.t>42){e.st=2;e.t=0;p.pose='idle'}}else{smoke(A,dt);const n=near(),d=hyp(n.x-p.x,n.z-p.z);hold(p,d<14&&e.t%5<2.4?'wave':e.t%30<16?'phone':'work',d<14?n.x:A.s.x,d<14?n.z:A.s.z,dt);if(e.t>28){e.T=tow(A,()=>{e.tk=1});if(e.T){e.st=1;e.t=0}else e.t=12}}}
        else if(e.st===1){const T=tasks.find(t=>t.car===A);if(!T)return e.end(),true;const s=T.c.s;T.stay=1;e.k??=0;
          // off the road beside his car while they load it, and then round to the seat beside the driver
          if(T.st<7){const w=[inCar(A.s,-(A.t.W/2+.7),A.t.L/2+.5),e.g??=inCar(A.s,-(A.t.W/2+1.15),-.6)];if(e.k<2){p.pose='idle';if(go(p,...w[e.k],dt,1.8))e.k++}else hold(p,T.st<3&&e.t%20<11?'phone':e.t%14<4?'talk':'idle',T.st<3?s.x:A.s.x,T.st<3?s.z:A.s.z,dt)}
          else{p.pose='idle';e.j??=0;const w=[inCar(s,-(T.c.t.W/2+1),-T.c.t.L/2),door(T.c,-1)];if(go(p,...w[e.j],dt,2.1)&&e.j<1)e.j++;if(e.j&&hyp(p.x-w[1][0],p.z-w[1][1])<.35){free(p);T.stay=0;return true}}}
        else if(e.st===2){if(go(p,...door(A,1),dt,1.8)||e.t>9)return go1()}};
      e.act=a=>e.st===0&&!e.helped&&hyp(a.x-p.x,a.z-p.z)<3.6?{l:flat?'ساعده يبدّل التاير':'ساعده في الموتر',fn(){e.helped=1;api.onHelp?.('mend',p);setTimeout(()=>{if(e.st===0){e.st=2;e.t=0;p.pose='idle'}},4600)}}:null;return e},
    /* the police stop somebody: both come driving, the one behind the other */
    stop(){const q=spot(55,150);if(!q)return;const A=send(any(C.windows.filter(k=>READY.has(k)&&!TYPES[k].truck&&!TYPES[k].svc&&TYPES[k].L<5.6))||'camry',{x:q.x,z:q.z},{});if(!A)return;A.eager=1.2;const B=behind(A,'police',13,q,9);if(!B){cars.splice(cars.indexOf(A),1);return}B.siren=true;const e={name:'مخالفة',x:q.x,z:q.z,t:0,icon:['ش','#234a86']};e.end=()=>{if(e.p)free(e.p);drop(A);drop(B)};
      e.up=dt=>{e.t+=dt;if(!e.on){const a=driveOn(A,dt),b=driveOn(B,dt);if(A.lost||B.lost||e.t>150){e.end();return true}if(!a||!b){/* one is there and the other is held up somewhere: nobody waits for long in the middle of the street */if((e.w=a||b?(e.w||0)+dt:0)>10){e.end();return true}return}{const f=(A.s.x-B.s.x)*Math.sin(B.s.h)+(A.s.z-B.s.z)*Math.cos(B.s.h),d=hyp(A.s.x-B.s.x,A.s.z-B.s.z);if(f<d*.8||d>26){e.end();return true}}B.beacon=1;A.show=B.show=true;A.hz=true;B.hz=false;e.on=1;e.t=0;e.x=A.s.x;e.z=A.s.z;return}if(e.t<1.5)return;if(officer(e,A,B,dt)){e.p=null;B.siren=false;e.end();return true}};return e},
    /* on the way to a call somewhere else: seen and heard for a moment, and gone */
    pass(){const n=near(),q=nearestRoad(M,n.x+(Math.random()-.5)*50,n.z+(Math.random()-.5)*50,['arterial','street'],1);if(!q||q.d>70||q.e.h||q.s<q.e.a.r+4||q.s>q.e.len-q.e.b.r-4||toEdge(q.x,q.z)<60)return;const c=send(any(['police','esaaf','police','itfa']),{x:q.x,z:q.z},{siren:1});if(!c)return;const e={name:'بلاغ',x:q.x,z:q.z,t:0,quiet:1};e.up=dt=>{e.t+=dt;c.age+=dt;C.clearWay(c);if(!cars.includes(c))return true;if(hyp(c.s.x-q.x,c.s.z-q.z)<48||e.t>90){strip(c);c.eager=1.5;return true}};return e},
    /* a wedding on its way to the hall: horns and flashing lights, one behind the other */
    wedding(){const n=near();let q=null;for(let i=0;i<10&&!q;i++){const a=Math.random()*6.283,s=nearestRoad(M,n.x+Math.sin(a)*60,n.z+Math.cos(a)*60,['arterial','street'],1);if(s&&!s.e.h&&toEdge(s.x,s.z)>60&&s.s>s.e.a.r+5&&s.s<s.e.len-s.e.b.r-5)q=s}if(!q)return;const lux=['gle','lc300','lcgr','ghost','phantom','x5','lc200','crown'].filter(k=>TYPES[k]&&READY.has(k)),L=[send(lux.length?any(lux):daily(),{x:q.x,z:q.z},{})];if(!L[0])return;L[0].color='#f4f3ef';L[0].eager=.8;for(let i=1;i<(G.light?3:5);i++){const c=behind(L[i-1],daily(),10.5,q,0);if(!c)break;c.eager=.85;L.push(c)}if(L.length<2){cars.splice(cars.indexOf(L[0]),1);return}
      const e={name:'زفّة عرس',x:q.x,z:q.z,t:0,hn:3};e.up=dt=>{e.t+=dt;let left=0;for(const c of L){if(c.leaving||!cars.includes(c))continue;left++;c.hz=true;c.age+=dt;if(hyp(c.s.x-q.x,c.s.z-q.z)<30||e.t>120){strip(c);c.hz=true;c.eager=.85}}if((e.hn-=dt)<0){e.hn=.35+Math.random()*1.5;const c=any(L),P=G.cam||near(),d=hyp(c.s.x-near().x,c.s.z-near().z);if(cars.includes(c)&&d<130)audio.horn(.22,c.t.L>5?.86:1.05,c.s.x-P.x,c.s.z-P.z)}if(!left){e.o=(e.o||0)+dt;return e.o>14}};return e},
    /* nobody hurt: two drivers, their telephones, and an officer who writes it down */
    bump(){let q=null;for(let i=0;i<8&&!q;i++){const s=spot(60,170);if(s&&!seen(s.x,s.z)&&!C.taken(s))q=s}if(!q)return;const o=q.e.w/2-1.05,[x,z]=side(q,o),h=Math.atan2(q.dx,q.dz),A=put(daily(),x,z,h),B=put(daily(),0,0,h+.05),g=(A.t.L+B.t.L)/2+.25;B.s.x=x-q.dx*g;B.s.z=z-q.dz*g;A.dmg=[0,.55,0,0];B.dmg=[.5,0,0,0];A.hz=B.hz=true;A.driver=B.driver=false;A.show=B.show=true;const P=[A,B].map((c,i)=>{const p=actor('drv'+i,LOOKS[i?3:0]);[p.x,p.z]=inCar(c.s,-(c.t.W/2+1),i?c.t.L/2-.7:-c.t.L/2+.5);ground(p);return p}),e={name:'حادث بسيط',x,z,t:0,st:0,icon:['!','#c98a2b']};
      e.end=()=>{P.forEach(p=>p.used&&free(p));if(e.p)free(e.p);for(const c of[A,B])if(cars.includes(c)){drop(c)}if(e.c&&!e.c.leaving&&cars.includes(e.c))away(e.c,0)};
      e.up=dt=>{e.t+=dt;if(e.st<2)P.forEach((p,i)=>{const o=P[1-i],a=(e.t+i*4)%12;hold(p,e.st===0&&a<5?i?'phone':'film':a<9?'talk':'idle',a<5&&e.st===0&&!i?(A.s.x+B.s.x)/2:o.x,a<5&&e.st===0&&!i?(A.s.z+B.s.z)/2:o.z,dt)});
        if(e.st===0&&e.t>4&&!e.c&&(e.tr=(e.tr||0)-dt)<0){e.tr=8;e.c=send('police',{x:B.s.x,z:B.s.z},{gap:11});if(e.c){e.c.siren=true;e.c.beacon=1}else if((e.n=(e.n||0)+1)>4){e.end();return true}}
        if(e.st===0&&e.c&&driveOn(e.c,dt)){if(e.c.lost){e.end();return true}slam(e.c);e.p=actor('cop',POLICE);[e.p.x,e.p.z]=door(e.c,1);e.st=1;e.t=0;e.u=0}
        else if(e.st===1){const m=[(P[0].x+P[1].x)/2,(P[0].z+P[1].z)/2],s=inCar(B.s,-(B.t.W/2+2.1),B.t.L/2);if(e.u||go(e.p,...s,dt,1.7)||e.t>18){e.u+=dt;hold(e.p,e.u%8>4?'text':'talk',...m,dt);if(e.u>10){e.st=2;e.t=0;P.concat(e.p).forEach(p=>p.pose='idle')}}}
        else if(e.st===2){const d=[go(P[0],...inCar(A.s,-(A.t.W/2+.7),0),dt,1.7),go(P[1],...inCar(B.s,-(B.t.W/2+.7),0),dt,1.7),go(e.p,...door(e.c,1),dt,1.7)];if(d.every(Boolean)||e.t>14){slam(A);slam(B);e.end();return true}}};return e},
    /* somebody feels ill in the street; whoever is beside him calls and waits */
    sick(){const p=any(walkers(35,120));if(!p)return;const n=G.peds.filter(q=>q!==p&&!q.fixed&&!q.self&&!q.hurt&&!(q.down>0)&&q.e&&hyp(q.x-p.x,q.z-p.z)<45).sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0];Object.assign(p,{kx:0,kz:0,av:null,ay:0,down:1e4,hurt:1,cr:null});if(n)lend(n);const e={name:'حالة مرضية',x:p.x,z:p.z,t:0,p,icon:['+','#c8202f'],say:'واحد طايح في الشارع قريب، والإسعاف في الدرب.'},f=n&&(()=>{const q=nearestRoad(M,p.x,p.z,['street','arterial','service'],1),l=q?hyp(p.x-q.x,p.z-q.z)||1:0;/* on the side away from the traffic */return q?[p.x+(p.x-q.x)/l*1.15,p.z+(p.z-q.z)/l*1.15]:[p.x+1.15,p.z]})();
      const done=()=>{if(!e.T)return;p.hurt=0;p.down=0;gone(p);e.gone=1};e.end=()=>{if(n?.self)back(n);if(!e.gone&&!e.T){p.hurt=0;p.down=2}};
      e.up=dt=>{e.t+=dt;if(n&&n.self){if(n.down>0)n.self=0;else if(go(n,...f,dt,3.2)){n.pose=e.t%16<9?'phone':'work';face(n,p.x,p.z,dt)}else n.pose='idle'}if(e.t>6&&!e.T&&!e.gone&&(e.tr=(e.tr||0)-dt)<0){e.tr=8;e.T=ambulance(p,p.x,p.z,done);if(!e.T){if((e.n=(e.n||0)+1)>3){e.end();return true}}}if(e.gone||e.t>190){if(n?.self)back(n);return true}};
      e.act=a=>!e.gone&&!e.helped&&p.hurt===1&&hyp(a.x-p.x,a.z-p.z)<4?{l:'ساعد المريض',fn(){e.helped=1;api.onHelp?.('aid',p)}}:null;return e}};
  return Object.assign(EV,createScenes(C))}
