// Animals around the city, winning their trust, and keeping them: food, water, growth, a home, and what they do for you.
import * as THREE from 'three';
import {makeCreature,KINDS,ready,flocks} from './creatures.js';
import {nearestRoad,local,LIM,toEdge} from './map.js';
import {ITEMS} from './missions.js';
import {dietClass} from './goods.js';
import {clamp,damp,hyp,angDiff,rng,TAU} from './util.js';
const any=a=>a[Math.random()*a.length|0],MEAT=['petfood','mlahm','mdajaj','samak','kingfish','laban'],HERB=['barseem','fruit','dates','salata'],GRAIN=['grain','khubz','regag'];
export const dietOf=k=>/dog|beagle|saluki|cat/.test(k)?MEAT:/hen|sparrow/.test(k)?GRAIN:HERB;
export const MAX=8,WITH=3,isDog=k=>!!KINDS[k].guard,isCat=k=>!!KINDS[k].cat,rides=k=>k==='horse'||k==='camel';
export const USE=k=>isDog(k)?'يحرسك من السرقة، ويحرس البيت، ويدوّر المباخر':isCat(k)?'يريّح أعصابك فتتحسن صحتك، ويلقى أشياء صغيرة':k==='hen'?'بيضتين كل يوم في البيت':/goat|sheep/.test(k)?'لبن كل يوم في البيت':rides(k)?'تركبه وتتنقل عليه'+(k==='camel'?'، ويزيد أغراضك 8':''):'رفيق درب'+(k==='donkey'?'، ويزيد أغراضك 5':'');
export const newPet=(k,n,a,x,z,at='home')=>({id:Date.now().toString(36)+(Math.random()*1e3|0),k,n,a,food:80,water:80,love:60,hp:100,at,x,z});
export const grown=p=>clamp(.52+p.a*.048,.52,1);
// hours pass: hunger and thirst, then health; returns true when the animal has died of neglect
export function needs(p,h){p.food=clamp(p.food-h*1.5,0,100);p.water=clamp(p.water-h*2.1,0,100);p.a+=h/24;p.love=clamp(p.love-h*(p.food<20||p.water<20?1.1:.12),0,100);const bad=(p.food<=0?1:0)+(p.water<=0?1.5:0);p.hp=clamp(p.hp+(bad?-bad*h*1.15:p.food>30&&p.water>30?h*2:0),0,100);return p.hp<=0}
export const stateOf=p=>p.hp<30?'مريض، يحتاج عناية':p.water<20?'عطشان':p.food<20?'جوعان':p.love>85?'مخلص لك وفرحان':'بخير';

export function createPets({G,scene,audio,fx,toast,S,home,hooks}){
  const W=G.world,M=W.map,surf=W.surf,col=W.col,P=()=>G.player,pos=()=>P().car?P().car.s:P(),wild=[],live=new Map(),birds=flocks(scene);
  const gy=(x,z)=>{const d=W.deck(x,z,P().y);return d>.05?d+.02:surf.at(x,z)===2?.17:.04};
  /* ---------- the kennel in the yard ---------- */
  let ken=null,kx=0,kz=0,kh=0;const wood=new THREE.MeshStandardMaterial({color:'#8a5a34',roughness:.9}),roofM=new THREE.MeshStandardMaterial({color:'#7d2b26',roughness:.8,side:THREE.DoubleSide}),dark=new THREE.MeshStandardMaterial({color:'#1a1310'}),steel=new THREE.MeshStandardMaterial({color:'#b9bec1',metalness:.7,roughness:.35}),foodM=new THREE.MeshStandardMaterial({color:'#7a4a28',roughness:1}),waterM=new THREE.MeshStandardMaterial({color:'#5fb4cf',roughness:.1});
  function spotHome(){const H=home(),b=H.b;if(b&&b.fenced&&b.y[0]>2.2){const s=b.gate>0?-1:1,a=s*(b.w/2-1.2),q=local(b,a,b.d/2+b.y[0]-1.7);kx=q[0];kz=q[1];kh=b.rot+Math.PI}else if(b){const q=local(b,b.w/2-1.5,b.d/2+1.6);kx=q[0];kz=q[1];kh=b.rot}else{kx=H.x+3.4;kz=H.z-2.4;kh=0}
    // horses, camels and donkeys stand clear of walls: in a deep yard, otherwise along the outside of the wall
    bigAt=(i=>{const o=2.6*i;if(!b)return[H.x+Math.cos(kh)*0+6+o,H.z+4];const s=b.gate>0?-1:1,F=b.d/2+(b.fenced?b.y[0]:0);for(const[u,v]of[...(b.fenced&&b.y[0]>5.5?[[s*(b.w/2-3-o),b.d/2+b.y[0]/2]]:[]),[(b.gate||0)+s*(4.2+o),F+2.1],[(b.gate||0)-s*(4.2+o),F+2.1],[s*(b.w/2-2-o),F+3.2]]){const q=local(b,u,v),t={x:q[0],z:q[1],y:0};col.resolve(t,1.3);if(hyp(t.x-q[0],t.z-q[1])<.15&&W.surf.at(q[0],q[1])!==1)return q}return local(b,s*(b.w/2-2-o),F+2.6)})}
  let bigAt=()=>[kx,kz];const homeOf=p=>{const L=S().pets.filter(q=>q.at==='home'&&!!KINDS[q.k].big===!!KINDS[p.k].big),i=Math.max(0,L.indexOf(p));if(KINDS[p.k].big)return bigAt(i);const f=1.7+(i%2)*.9,o=((i%3)-1)*1.1;return[kx+Math.sin(kh)*f+Math.cos(kh)*o,kz+Math.cos(kh)*f-Math.sin(kh)*o]};
  function place(){spotHome();if(ken){scene.remove(ken);ken=null}const s=S();if(!s.kennel&&!s.pets.some(p=>p.at==='home'))return;ken=new THREE.Group;const box=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;ken.add(o);return o};
    if(s.kennel){box(1.2,.08,1.4,0,.08,0,wood);for(const x of[-.56,.56])box(.06,.72,1.3,x,.48,0,wood);box(1.12,.72,.06,0,.48,-.62,wood);box(.3,.72,.06,-.41,.48,.62,wood);box(.3,.72,.06,.41,.48,.62,wood);box(1.1,.2,.06,0,.94,.62,wood);box(.5,.55,.02,0,.38,.55,dark);for(const q of[-1,1]){const o=box(.86,.05,1.56,q*.34,1.08,0,roofM);o.rotation.z=-q*.62}}
    const bowl=(x,m,on)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.17,.13,.08,18,1,false),steel);o.position.set(x,.06,1.25);ken.add(o);const f=new THREE.Mesh(new THREE.CylinderGeometry(.145,.145,.02,18),m);f.position.set(x,.1,1.25);f.visible=on;ken.add(f);return f};ken.f=bowl(-.75,foodM,s.kib>0);ken.w=bowl(-.32,waterM,s.pwater>0);ken.position.set(kx,.04,kz);ken.rotation.y=kh;scene.add(ken)}
  /* ---------- moving ---------- */
  function step(c,tx,tz,sp,dt,r=.28){const dx=tx-c.x,dz=tz-c.z,d=hyp(dx,dz);if(d<.12){c.v=damp(c.v,0,10,dt);return true}c.v=damp(c.v,Math.min(sp,d*2.2+.3),7,dt);c.h+=angDiff(Math.atan2(dx,dz),c.h)*Math.min(1,dt*(c.K.big?3.2:7));const k=c.v*dt,ox=c.x,oz=c.z;c.x+=Math.sin(c.h)*k;c.z+=Math.cos(c.h)*k;if(!(c.gh>0))col.resolve(c,r*(c.K.big?1.6:1));else c.gh-=dt;const mv=hyp(c.x-ox,c.z-oz);c.stk=mv<k*.35&&c.v>.4?(c.stk||0)+dt:Math.max(0,(c.stk||0)-dt);c.y=damp(c.y,gy(c.x,c.z),14,dt);return false}
  const still=(c,dt,pose='stand')=>{c.v=damp(c.v,0,9,dt);c.pose=pose;c.y=damp(c.y,gy(c.x,c.z),14,dt)};
  const heart=(c,n=5,col2='#ff5a7a')=>{for(let i=0;i<n;i++)fx.emit(c.x+(Math.random()-.5)*.4,c.y+.5*c.scale+.2,c.z+(Math.random()-.5)*.4,{color:col2,up:1,vy:.5,sp:.3,life:1.3,size:.16,grow:.4,a:.9})};
  /* ---------- wild animals by habitat ---------- */
  let wt=2;function spawnWild(){const p=pos();for(let i=0;i<18;i++){const a=Math.random()*TAU,D=45+Math.random()*75,x=p.x+Math.sin(a)*D,z=p.z+Math.cos(a)*D;if(toEdge(x,z)<12||W.sea(x,z)>-3||col.height(x,z)>.2)continue;const v=surf.at(x,z),n=nearestRoad(M,x,z),far=!n||n.d>n.e.w/2+55,B=M.near.at(x,z).b.length;let k=null,num=1;if(v===1||v===8)continue;const r=Math.random();
      if(W.sea(x,z)>-130&&r<.4){k='sparrow';num=3}else if(far&&B<3)k=r<.42?'camel':r<.7?any(['goat','goatw']):r<.82?'donkey':r<.9?'sheep':null,num=k==='camel'?1+(Math.random()*3|0):k==='donkey'?1:2+(Math.random()*3|0);else if(v===3||v===6)k=r<.5?'sparrow':r<.75?any(['cat','cato','catw']):any(['dog','beagle']),num=k==='sparrow'?5:1;else if(B)k=r<.5?any(['cat','cato','catw','cat']):r<.68?any(['saluki','dog','beagle']):r<.86?'sparrow':'hen',num=k==='sparrow'?4:k==='hen'?3:1;
      if(!k)continue;for(let j=0;j<num&&wild.length<13;j++){const c=makeCreature(k,k==='sparrow'||k==='hen'?1:.82+Math.random()*.2);c.x=x+(Math.random()-.5)*num*2.2;c.z=z+(Math.random()-.5)*num*2.2;if(col.resolve({x:c.x,z:c.z},.4)&&j)continue;c.h=Math.random()*TAU;c.y=gy(c.x,c.z);c.trust=0;c.home=[x,z];c.wt=Math.random()*4;scene.add(c.root);wild.push(c)}return}}
  function wildUp(c,dt){const p=pos(),me=P(),dx=c.x-p.x,dz=c.z-p.z,d=hyp(dx,dz),sp=me.car?Math.abs(me.car.s.fwd):me.v||0,small=c.k==='sparrow';c.look=d<9&&c.pose!=='eat'?clamp(angDiff(Math.atan2(-dx,-dz),c.h),-1.1,1.1):0;
    if(c.fed>0){c.fed-=dt;still(c,dt,'eat');c.wag=1;if(c.fed<=0){c.pose='stand';heart(c,c.trust>=100?10:3)}return}
    if(small&&(d<(sp>3?9:4.2))||c.up){c.up=(c.up||0)+dt;c.y+=dt*(3.5+c.up);c.x+=Math.sin(c.h)*dt*6;c.z+=Math.cos(c.h)*dt*6;c.v=0;if(c.up===dt)c.h=Math.atan2(dx,dz);c.root.visible=c.up<.9;if(c.up<.9)c.animate(dt);return c.up>1.4}
    let fear=me.car?(sp>4&&d<13):sp>3.6&&d<6.5&&c.trust<30;for(const q of G.cars){const v=hyp(q.s.vx,q.s.vz);if(v>4&&hyp(q.s.x-c.x,q.s.z-c.z)<8){fear=true;break}}
    if(fear)c.run=1.3;if(c.run>0){c.run-=dt;c.pose='stand';const a=Math.atan2(dx,dz);step(c,c.x+Math.sin(a)*5,c.z+Math.cos(a)*5,c.K.big?6:5.4,dt);c.wag=0;return}
    if(c.trust>=100&&!me.car&&d<16){c.wag=1;if(d>2.6)c.pose='stand',step(c,p.x+dx/d*1.8,p.z+dz/d*1.8,3.6,dt);else{still(c,dt,isDog(c.k)||isCat(c.k)?'sit':'stand');c.h+=angDiff(Math.atan2(-dx,-dz),c.h)*Math.min(1,dt*4)}return}
    c.wag=c.trust>30&&d<6?.6:0;if((c.wt-=dt)<0){const go=Math.random()<.55;c.wt=go?6:3+Math.random()*6;c.to=go?[c.home[0]+(Math.random()-.5)*22,c.home[1]+(Math.random()-.5)*22]:null;if(c.to&&(surf.at(...c.to)===1||col.height(...c.to)>.2))c.to=null;c.idle=any(isDog(c.k)||isCat(c.k)?['sit','lie','stand']:['eat','eat','stand'])}
    if(c.to){c.pose='stand';if(step(c,c.to[0],c.to[1],c.K.big?1.2:isDog(c.k)?1.3:.8,dt)||c.stk>1)c.to=null}else still(c,dt,c.idle||'stand')}
  /* ---------- owned animals ---------- */
  const withMe=()=>S().pets.filter(p=>p.at==='with');
  function ownUp(p,dt){const q=pos(),me=P();let c=live.get(p.id);const tx=p.at==='home'?kx:p.x,tz=p.at==='home'?kz:p.z,inCar=me.car&&p.at==='with'&&!KINDS[p.k].big,show=p.at==='with'?!inCar:hyp(tx-q.x,tz-q.z)<130;
    if(inCar){p.x=q.x;p.z=q.z}if(!show||me.mount===p){if(c&&me.mount!==p){c.free();live.delete(p.id)}return}
    if(!c){c=makeCreature(p.k,grown(p));c.p=p;if(p.at==='with'&&hyp(p.x-q.x,p.z-q.z)>40){p.x=q.x-Math.sin(me.h)*3;p.z=q.z-Math.cos(me.h)*3}[c.x,c.z]=p.at==='home'?homeOf(p):[p.x,p.z];if(c.K.big&&p.at==='home')c.h=kh+Math.PI/2;c.y=gy(c.x,c.z);c.wt=0;scene.add(c.root);live.set(p.id,c)}
    c.scale=grown(p);c.wag=p.love>50?1:.2;const dx=q.x-c.x,dz=q.z-c.z,d=hyp(dx,dz);
    if(c.job){c.job(dt)}
    else if(p.at==='with'){if(me.car){if(KINDS[p.k].big&&d>70){p.at='stay';p.x=c.x;p.z=c.z;toast(`${p.n} تم في مكانه. ناده من هاتفك`)}still(c,dt)}else{const i=withMe().indexOf(p),a=me.h+Math.PI+(i-1)*.75,r=c.K.big?2.8:1.6,gx=q.x+Math.sin(a)*r,gz=q.z+Math.cos(a)*r,D=hyp(gx-c.x,gz-c.z);if(D>45||c.stk>2.4){if(D>45||d>12){c.x=q.x-Math.sin(G.cam.yaw)*7;c.z=q.z-Math.cos(G.cam.yaw)*7;col.resolve(c,.3)}else c.gh=1.6;c.stk=0}if(D>(c.on?.5:1.5)){c.on=1;c.pose='stand';c.idle=0;step(c,gx,gz,D>5?Math.max(4.4,(me.v||0)*1.25):Math.max(1.4,(me.v||0)*1.1),dt)}else{c.on=0;c.idle=(c.idle||0)+dt;still(c,dt,c.idle>4&&(isDog(p.k)||isCat(p.k))?'sit':'stand');c.look=clamp(angDiff(Math.atan2(dx,dz),c.h),-1,1)}}p.x=c.x;p.z=c.z}
    else{const[hx,hz]=p.at==='home'?homeOf(p):[p.x,p.z],B=c.K.big?1.2:3;if(!c.to&&hyp(c.x-hx,c.z-hz)>4)c.to=[hx,hz];if((c.wt-=dt)<0){c.wt=5+Math.random()*8;c.to=Math.random()<.45?[hx+(Math.random()-.5)*B,hz+(Math.random()-.5)*B]:null;c.idl=W.night>.6?'lie':any(['sit','lie','stand','eat'])}if(c.to){c.pose='stand';if(step(c,...c.to,.9,dt)||c.stk>1)c.to=null}else still(c,dt,isDog(p.k)||isCat(p.k)||c.idl==='eat'?c.idl==='eat'&&(isDog(p.k)||isCat(p.k))?'sit':c.idl:'stand');c.look=d<6?clamp(angDiff(Math.atan2(dx,dz),c.h),-1,1):0}
    c.animate(dt);c.root.visible=true}
  /* ---------- guard duty: a thief on foot ---------- */
  let thief=null,tt=150+Math.random()*120;
  function thiefUp(dt){const me=P(),s=S();if(!thief){if((tt-=dt)<0){tt=200+Math.random()*220;if(!me.car&&!me.mount&&!hooks.busy()&&s.money>60&&W.night+Math.random()>.45){const a=me.h+Math.PI+(Math.random()-.5),t=hooks.actor();t.x=me.x+Math.sin(a)*24;t.z=me.z+Math.cos(a)*24;if(col.height(t.x,t.z)>.2){hooks.release(t);return}t.h=0;thief={t,st:0,time:0}}}return}
    const{t}=thief,dx=me.x-t.x,dz=me.z-t.z,d=hyp(dx,dz),move=(x,z,sp)=>{const a=Math.atan2(x,z);t.h+=angDiff(a,t.h)*Math.min(1,dt*8);t.v=damp(t.v,sp,6,dt);t.x+=Math.sin(t.h)*t.v*dt;t.z+=Math.cos(t.h)*t.v*dt;col.resolve(t,.34);t.y=gy(t.x,t.z);t.animate(dt,t.v,G.time);t.sync()};thief.time+=dt;
    const g=withMe().filter(p=>isDog(p.k)&&p.love>25).map(p=>live.get(p.id)).find(Boolean);
    if(thief.st===0){if(me.car||thief.time>25)thief.st=3;move(dx,dz,d<9?5.6:3.4);if(g&&d<13&&!thief.dog){thief.dog=g;audio.bark?.(g.x,g.z);toast(`${g.p.n} حس بحرامي وراك ويطارده!`,3600);g.p.love=clamp(g.p.love+4,0,100);g.job=j=>{const a=thief?.t;if(!a||g.p.at!=='with'||thief.time>40){g.job=null;return}g.pose='stand';step(g,a.x,a.z,7.4,j);if(hyp(a.x-g.x,a.z-g.z)<2&&thief.st<3){audio.bark?.(g.x,g.z);thief.st=3;hooks.guarded(g.p)}}}
      if(d<1.25&&!thief.dog){const n=Math.min(60,Math.max(5,Math.round(s.money*.07)));thief.n=n;thief.st=2;thief.time=0;hooks.robbed(n);audio.fail()}}
    else if(thief.st===2){move(-dx,-dz,5.15);if(d<1.5&&thief.time>1.2){hooks.caught(thief.n);thief.st=3;thief.n=0}if(thief.time>32||d>75){hooks.release(t);thief=null}}
    else{move(-dx,-dz,6);if(d>40||thief.time>60){hooks.release(t);thief=null}}}
  /* ---------- the hours at home and on the road ---------- */
  let day=0;function hours(h){const s=S();for(let i=s.pets.length-1;i>=0;i--){const p=s.pets[i];if(p.at==='home'){if(p.food<72&&s.kib>0){const u=Math.min(s.kib,h*.09+.02);s.kib=Math.max(0,s.kib-u);p.food=clamp(p.food+u*55,0,100)}if(p.water<72&&s.pwater>0){const u=Math.min(s.pwater,h*.09+.02);s.pwater=Math.max(0,s.pwater-u);p.water=clamp(p.water+u*60,0,100)}}
      const f0=p.food,w0=p.water;if(needs(p,h)){const c=live.get(p.id);if(c){c.pose='dead';c.v=0;setTimeout(()=>c.free(),6000);live.delete(p.id)}s.pets.splice(i,1);s.st.lost=(s.st.lost||0)+1;hooks.died(p);continue}if(f0>=15&&p.food<15||w0>=15&&p.water<15)hooks.hungry(p)}
    if(ken){ken.f.visible=s.kib>.05;ken.w.visible=s.pwater>.05}}
  function newDay(){const s=S(),H=s.pets.filter(p=>p.at==='home'&&p.love>30&&p.food>15);let eggs=0,milk=0;for(const p of H){if(p.k==='hen'&&p.a>4)eggs+=2;if(/goat|sheep/.test(p.k)&&p.a>6)milk++}if(eggs||milk)hooks.produce(eggs,milk);
    if(s.money>150&&Math.random()<.16){const g=s.pets.find(p=>p.at==='home'&&isDog(p.k)&&p.love>25);g?hooks.homeSafe(g):hooks.homeRobbed(Math.min(80,Math.round(s.money*.04)))}}
  /* ---------- small help while walking together ---------- */
  let ht=20;function help(dt){if((ht-=dt)>0)return;ht=22+Math.random()*16;const s=S(),L=withMe().filter(p=>p.love>45);if(P().car)return;const dog=L.find(p=>isDog(p.k)),cat=L.find(p=>isCat(p.k));if(cat){s.body.health=clamp(s.body.health+4,0,100);s.body.energy=clamp(s.body.energy+2,0,100);if(Math.random()<.22)hooks.found(cat,1+Math.random()*4|0)}if(dog)hooks.sniff(dog,live.get(dog.id))}
  const canFeed=k=>{const L=dietOf(k),b=S().bag,w=L===MEAT?'m':L===GRAIN?'g':'h';return L.find(id=>b[id]>0)||Object.keys(b).find(id=>b[id]>0&&(dietClass(id)===w||w==='h'&&/^(fr|vg)/.test(ITEMS[id]?.[6]||'')))};
  const api={wild,live,birds,place,hours,newDay,canFeed,get thief(){return thief},forceThief(){tt=0},
    add(p){S().pets.push(p);S().st.pets=(S().st.pets||0)+1;place()},
    // what can be done with the animal in front of the player
    act(at){let b=null,bd=3.1;for(const c of wild){if(c.k==='sparrow'||c.up)continue;const d=hyp(c.x-at.x,c.z-at.z)-(c.K.big?.9:0);if(d<bd&&!(c.fed>0)){bd=d;b=c}}
      if(b){if(b.trust>=100)return{l:`❤ اقتنِ ${b.K.name}`,fn:()=>hooks.adopt(b)};const f=canFeed(b.k);return f?{l:`أطعمه ${ITEMS[f][0]} · ثقته ${Math.round(b.trust)}%`,fn(){hooks.useFood(f);const g=b.K.big?17:b.k==='hen'?50:f==='petfood'||f==='barseem'||dietClass(f)?28:34;b.trust=Math.min(100,b.trust+g);b.fed=3.4;b.run=0;b.h=Math.atan2(at.x-b.x,at.z-b.z);audio.tick();if(b.trust>=100)toast(`${b.K.name} صار مخلص لك! تقدر تقتنيه الحين`,4200)}}:{l:`${b.K.name} يبا أكل`,fn:()=>toast(`يحب: ${dietOf(b.k).slice(0,3).map(i=>ITEMS[i][0]).join('، ')}. من البقالة أو السوق أو بيت الأليف`,4200)}}
      let o=null,od=2.6;for(const[id,c]of live){const d=hyp(c.x-at.x,c.z-at.z)-(c.K.big?.9:0);if(d<od){od=d;o=c}}
      if(o){const p=o.p;const home=p.at==='with'&&!o.job?{l:`${p.n}، روح البيت`,fn:()=>api.walkHome(p)}:null;if(rides(p.k)&&p.a>8&&p.hp>30)return{l:`اركب ${p.n}`,fn:()=>api.mount(p),home};if(o.pet>G.time)return home;return{l:`داعب ${p.n}`,home,fn(){o.pet=G.time+12;p.love=clamp(p.love+7,0,100);heart(o,8);o.pose='sit';audio[isDog(p.k)?'bark':'tick']?.();P().pose='work';P().eat=1.6;P().h=Math.atan2(o.x-at.x,o.z-at.z)}}}return null},
    call(p){p.at='with';const L=withMe();if(L.length>WITH){const o=L.find(q=>q!==p);o.at='stay';toast(`${o.n} تم في مكانه، أقصى شي ${WITH} يمشوا معك`)}const c=live.get(p.id),q=pos();if(c&&hyp(c.x-q.x,c.z-q.z)<70)c.stk=0;else{if(c){c.free();live.delete(p.id)}p.x=q.x-Math.sin(G.cam.yaw)*9;p.z=q.z-Math.cos(G.cam.yaw)*9}audio.whistle?.();place()},
    stay(p){const c=live.get(p.id),q=pos();p.at='stay';p.x=c?.x??q.x;p.z=c?.z??q.z},goHome(p){p.at='home';const c=live.get(p.id);if(c){c.free();live.delete(p.id)}place()},
    // told to go home: he sets off by himself, and is there once he is out of sight
    walkHome(p){const c=live.get(p.id);if(!c)return api.goHome(p);let t=0;const[hx,hz]=homeOf(p);audio[isDog(p.k)?'bark':'tick']?.();toast(`${p.n} راجع البيت`);c.job=dt=>{const q=pos();t+=dt;c.pose='stand';if(p.at!=='with'){c.job=null;return}step(c,hx,hz,c.K.big?3.6:4.6,dt);if(hyp(c.x-hx,c.z-hz)<2.5||hyp(c.x-q.x,c.z-q.z)>34||t>14){c.job=null;api.goHome(p);hooks.saved?.()}}},
    mount(p){const me=P();if(me.car||me.mount)return;const c=live.get(p.id);if(!c)return;p.at='with';me.mount=p;me.mc=c;me.x=c.x;me.z=c.z;me.h=c.h;me.v=0;me.pose='ride';c.job=null},
    dismount(){const me=P(),p=me.mount,c=me.mc;if(!p)return;me.mount=null;me.mc=null;me.pose='idle';me.y=c.y;me.x+=Math.cos(me.h)*1.3;me.z-=Math.sin(me.h)*1.3;col.resolve(me,.34);p.x=c.x;p.z=c.z},
    carry(dt){const me=P(),c=me.mc;c.x=me.x;c.z=me.z;c.h=me.h;c.v=me.v;c.y=gy(c.x,c.z);c.pose='stand';c.look=0;c.animate(dt);const s=c.scale;me.y=c.y+(c.k==='camel'?1.86:1.3)*s-.94+.06+Math.abs(Math.sin(c.ph*TAU*2))*.05*Math.min(1,me.v/3);me.root.position.y=me.y},
    bonus:()=>withMe().reduce((a,p)=>a+(p.k==='camel'?8:p.k==='donkey'?5:0),0),
    icons(){const o=[];for(const p of S().pets){const c=live.get(p.id),x=c?.x??(p.at==='home'?kx:p.x),z=c?.z??(p.at==='home'?kz:p.z);o.push([x,z,isDog(p.k)?'🐕':isCat(p.k)?'🐈':p.k==='hen'?'🐔':p.k==='camel'?'🐪':p.k==='horse'?'🐎':'🐐','#8a5a2a'])}return o},where:p=>{const c=live.get(p.id);return{x:c?.x??(p.at==='home'?kx:p.x),z:c?.z??(p.at==='home'?kz:p.z)}},
    clear(){for(const c of live.values())c.free();live.clear();place()},
    update(dt,h){const n=pos();if((wt-=dt)<0){wt=2.6;for(let i=wild.length-1;i>=0;i--){const c=wild[i];if(hyp(c.x-n.x,c.z-n.z)>(c.trust>0?170:140)){c.free();wild.splice(i,1)}}if(wild.length<(G.q.peds>10?11:7))spawnWild()}
      for(let i=wild.length-1;i>=0;i--){const c=wild[i];if(wildUp(c,dt)){c.free();wild.splice(i,1);continue}if(!c.up)c.animate(dt)}for(const p of S().pets)ownUp(p,dt);if(h>0)hours(h);help(dt);thiefUp(dt);birds.update(dt,G.time,{x:G.cam.x,z:G.cam.z},{night:W.night,sea:W.sea(n.x,n.z),storm:W.rain>.5||W.dust>.5})}};
  return api}
