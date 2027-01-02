// Small things that happen beside the player and that he can take part in: a wallet somebody lost, a driver who does not know the way,
// a kick about on an empty plot, karak brought to the window of a car, a neighbour washing his. Built like the happenings of events.js.
import * as THREE from 'three';
import {nearestRoad,shopDoor} from './map.js';
import {TYPES} from './vehicles.js';
import {realPick} from './realcars.js';
import {local as inCar} from './board.js';
import {LOOKS} from './people.js';
import {pave,walkable} from './crossings.js';
import {hyp,angDiff,clamp} from './util.js';
export const SCENES={wash:{w:2.2,cd:420,h:[6,19]},lost:{w:2.4,cd:360,h:[7,23]},wallet:{w:2.2,cd:420,h:[7,22]},karak:{w:2.6,cd:300,h:[6,24]},ball:{w:2.4,cd:420,h:[15,21]}};
/** where the ball goes next: never back to whoever has it, and to the guest about every third time */
export const passTo=(from,n,guest,rand=Math.random)=>{if(guest&&from!==n&&rand()<.34)return n;let k=rand()*(n-(from<n?1:0))|0;if(from<n&&k>=from)k++;return k};
const TEAM=[['#a3242c','#23252b'],['#f2efe6','#27324a'],['#1f6f68','#23252b'],['#2f5fa8','#3a3d44'],['#d8a531','#23252b']];
export function createScenes(C){
  const{G,scene,audio,fx,actor,free,ground,go,hold,send,driveOn,away,slam,seen,api}=C,W=G.world,M=W.map,cars=G.cars,any=a=>a[Math.random()*a.length|0],me=()=>G.player,onFoot=()=>!me().car&&!me().mount&&G.mode==='play',
    open=(x,z,r=.35)=>!W.col.resolve({x,z},r)&&W.surf.at(x,z)!==1,
    lend=p=>{p.self=1;p.cr=null;p.act2=null;p.wait=0;p.pose='idle';return p},back=p=>{p.self=0;p.pose='idle';p.to=null;p.v=0;p.look=0;const q=nearestRoad(M,p.x,p.z,['street','arterial'],1);if(!q)return;const sd=(p.x-q.x)*-q.dz+(p.z-q.z)*q.dx>0?1:-1;if(!walkable(M,q.e,sd))return;const w=pave(q.e,q.s,sd);Object.assign(p,{e:q.e,sd,s:q.s,dir:Math.random()<.5?1:-1,to:[w[0],w[1]],cr:null,xk:null,fresh:0})},
    mesh=(g,o)=>{const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial(o));m.castShadow=true;scene.add(m);return m},bin=m=>{if(!m)return;scene.remove(m);m.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})},
    sees=c=>clamp(c.win||0,0,1),
    // somebody who is driving along here anyway turns up in a few seconds; only when nobody does is a car sent from further away
    passing=q=>{const L=cars.filter(c=>c.mode==='route'&&c.auto&&!c.keep&&!c.mine&&!c.pilot&&!c.siren&&!c.leaving&&c.t.seat&&!c.t.big&&!c.t.truck&&!c.t.moto&&!c.t.bus&&!c.t.taxi&&!c.t.svc&&c.t.L<5.5&&(d=>d>18&&d<95)(hyp(c.s.x-q.x,c.s.z-q.z))).sort((a,b)=>hyp(a.s.x-q.x,a.s.z-q.z)-hyp(b.s.x-q.x,b.s.z-q.z)).slice(0,6);
      for(const c of L){const v=c.v;if(!G.ai.pilot(c,{x:q.x,z:q.z}))continue;if(c.wayLen>190){G.ai.unpilot?.(c);G.ai.depart(c);c.auto=true;continue}Object.assign(c,{keep:true,auto:false,driver:true,parked:false,age:0,near1:0,at1:[q.x,q.z],v,left:false});return c}return null};
  return{
    /* a neighbour washes the car that stands at his gate */
    wash(){const n=me().car?me().car.s:me(),L=cars.filter(c=>{if(c===G.myCar||c.mine||c.driver||!c.parked||c.v>.1||c.t.big||c.t.truck||c.t.moto||c.y>.4)return false;const d=hyp(c.s.x-n.x,c.s.z-n.z);return d>16&&d<90&&!seen(c.s.x,c.s.z,90)});const c=any(L);if(!c)return;
      const K=[[1,.6],[1,-.6],[-1,-.6],[-1,.6]].map(([a,b])=>inCar(c.s,a*(c.t.W/2+.62),b*c.t.L/2)),ok=K.map(k=>!W.col.resolve({x:k[0],z:k[1]},.3)),sd=ok[0]&&ok[1]?0:ok[2]&&ok[3]?2:-1;if(sd<0)return;const S=[K[sd],K[sd+1]],p=actor('washer',LOOKS[0]);[p.x,p.z]=S[0];p.h=c.s.h;ground(p);
      const pail=new THREE.Group,mt=(q,r=.6)=>new THREE.MeshStandardMaterial({color:q,roughness:r}),b=new THREE.Mesh(new THREE.CylinderGeometry(.15,.12,.26,16,1,true),mt('#2f6fa8',.5)),w=new THREE.Mesh(new THREE.CircleGeometry(.135,16).rotateX(-Math.PI/2),mt('#dfeef2',.15));b.material.side=THREE.DoubleSide;b.position.y=.13;w.position.y=.21;b.castShadow=true;pail.add(b,w);const m=[(S[0][0]+S[1][0])/2,(S[0][1]+S[1][1])/2],o=inCar(c.s,(sd?-1:1)*(c.t.W/2+1.05),0),at=W.col.resolve({x:o[0],z:o[1]},.2)?m:o;pail.position.set(at[0],W.surf.at(...at)===2?.17:.04,at[1]);scene.add(pail);
      const e={name:'غسيل موتر',x:c.s.x,z:c.s.z,t:0,k:0,u:0,quiet:1};c.keep0=c.keep;c.keep=true;const done=()=>{bin(pail);free(p);c.keep=c.keep0};e.end=done;
      e.up=dt=>{e.t+=dt;if(!cars.includes(c)||c.v>.3||c.driver){done();return true}const sn=Math.sin(c.s.h),cs=Math.cos(c.s.h),T=S[e.k&1];
        if(!e.on){p.pose='idle';if(go(p,...T,dt,1.3)||(e.u+=dt)>7){e.on=1;e.u=0}}else{const hose=e.k%4<2,u=(sd?-1:1)*c.t.W*.2,f=(e.k&1?-1:1)*c.t.L*.3,x=c.s.x+cs*u+sn*f,z=c.s.z-sn*u+cs*f;hold(p,hose?'hose':'work',x,z,dt);e.u+=dt;if(hose&&hyp(p.x-n.x,p.z-n.z)<60)for(let i=0;i<2;i++)if(Math.random()<dt*34){const d=hyp(x-p.x,z-p.z)||1,q=.55;fx.emit(p.x+(x-p.x)/d*q,p.y+1.15,p.z+(z-p.z)/d*q,{color:'#dcebf2',vx:(x-p.x)/d*3.6,vz:(z-p.z)/d*3.6,vy:.7,sp:.5,up:.3,life:.42,size:.07,grow:1.6,a:.55,grav:7})}
          if(e.u>8){e.u=0;e.on=0;e.k++}}
        if(e.k>7&&!seen(p.x,p.z,60)||e.t>170){done();return true}};return e},
    /* a car stops beside him: the driver does not know the way */
    lost(){if(!onFoot())return;const p=me(),q=nearestRoad(M,p.x,p.z,['street','arterial'],1);if(!q||q.d>q.e.w/2+7||q.e.h||q.s<q.e.a.r+10||q.s>q.e.len-q.e.b.r-10)return;const c=passing(q)||send(realPick(t=>!t.wear&&!t.truck&&!t.moto&&!t.big&&!t.bus&&t.L<5.3&&t.seat)||'camry',{x:q.x,z:q.z},{});if(!c)return;c.eager=.8;const e={name:'واحد ضايع',x:q.x,z:q.z,t:0,st:0,quiet:1};
      e.end=()=>{if(!c.leaving&&cars.includes(c))away(c,0)};
      e.up=dt=>{e.t+=dt;if(!cars.includes(c))return true;e.x=c.s.x;e.z=c.s.z;const P=me(),d=hyp(P.x-c.s.x,P.z-c.s.z);
        if(e.st===0){if(!onFoot()&&d>30||e.t>130){e.end();return true}if(!driveOn(c,dt))return;if(c.lost||d>22){e.end();return true}c.hz=true;c.show=true;e.st=1;e.t=0;e.icon=['؟','#1d7f86'];if(G.cam)audio.horn?.(.16,1.04,c.s.x-G.cam.x,c.s.z-G.cam.z);api.onHelp?.('lost?',c.s)}
        else if(e.st===1){c.win=clamp(sees(c)+dt*1.3,0,1);if(e.told){e.w=(e.w||0)+dt;if(e.w>2.4)e.st=2}else if(e.t>32||d>26)e.st=2}
        else{c.win=clamp(sees(c)-dt*1.6,0,1);if(!c.win){e.icon=null;c.show=false;away(c,0);return true}}};
      e.act=a=>e.st===1&&!e.told&&!a.car&&hyp(a.x-c.s.x,a.z-c.s.z)<c.t.L/2+2.2?{l:'دلّه على الدرب',fn(){e.told=1;api.onHelp?.('way',c.s)}}:null;return e},
    /* somebody walks on without his wallet */
    wallet(){if(!onFoot())return;const n=me(),L=G.peds.filter(p=>{if(p.fixed||p.self||p.down>0||p.hurt||p.cr||!p.e||p.act2||p.talk>0||p.small||p.look?.kid||p.root.visible===false||W.surf.at(p.x,p.z)===1)return false;const d=hyp(p.x-n.x,p.z-n.z);return d>5&&d<32&&Math.abs(angDiff(Math.atan2(p.x-n.x,p.z-n.z),G.cam?.yaw??n.h))<.8});const o=any(L);if(!o)return;const x=o.x-Math.sin(o.h)*.4,z=o.z-Math.cos(o.h)*.4;if(W.col.resolve({x,z},.3))return;
      const m=mesh(new THREE.BoxGeometry(.12,.028,.09),{color:'#5a3520',roughness:.55});m.position.set(x,(W.surf.at(x,z)===2?.17:.045)+.014,z);m.rotation.y=Math.random()*3;const e={name:'محفظة',x,z,t:0,st:0,quiet:1,icon:['؟','#8a5a24'],glint:0};
      const done=()=>{bin(m);if(o.self)back(o);e.icon=null};e.end=done;
      e.up=dt=>{e.t+=dt;const P=me();if(e.st===0){m.visible=true;if((e.glint-=dt)<0){e.glint=1.1;fx.emit(x,m.position.y+.12,z,{color:'#ffd76a',up:.5,sp:.12,life:.7,size:.09,grow:.4,a:.8,hot:1.6})}if(e.t>75||o.down>0||hyp(P.x-x,P.z-z)>70){if(!o.self&&!(o.down>0)&&hyp(o.x-x,o.z-z)<70){lend(o);e.st=3;e.t=0}else{done();return true}}}
        else if(e.st===1){m.visible=false;e.x=o.x;e.z=o.z;if(o.down>0||e.t>150||hyp(P.x-o.x,P.z-o.z)>160){api.onHelp?.('police',o);done();return true}/* he feels his pocket, stops and looks about */if(e.t>7&&!o.self&&!o.cr&&W.surf.at(o.x,o.z)!==1)lend(o);if(o.self)hold(o,e.t%9<4?'phone':'idle',e.t%9<4?x:P.x,e.t%9<4?z:P.z,dt)}
        else if(e.st===2){if(o.self)hold(o,'talk',P.x,P.z,dt);if(e.t>3.4){done();return true}}
        else if(e.st===3){if(go(o,x,z,dt,2.6)||e.t>40){if((e.w=(e.w||0)+dt)<1.2)o.pose='work';else{done();return true}}}};
      e.act=a=>a.car?null:e.st===0&&hyp(a.x-x,a.z-z)<1.9?{l:'خذ المحفظة',fn(){e.st=1;e.t=0;e.icon=['!','#8a5a24'];api.onHelp?.('found',o)}}:e.st===1&&hyp(a.x-o.x,a.z-o.z)<3?{l:'رجّع المحفظة',fn(){e.st=2;e.t=0;if(!o.self&&W.surf.at(o.x,o.z)!==1)lend(o);e.icon=null;api.onHelp?.('wallet',o)}}:null;return e},
    /* karak at the window of the car, as it is drunk here */
    karak(){const n=me().car?me().car.s:me(),S=new Set;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of M.near.at(n.x+i*80,n.z+j*80).b)if(b.ty===1&&(!b.biz||/^(grill|fish|swahili|halwa|omani|grocery)$/.test(b.biz)))S.add(b);const L=[...S].map(b=>{const[x,z]=shopDoor(b);return{x,z}}).filter(p=>(d=>d>12&&d<130)(hyp(p.x-n.x,p.z-n.z))).map(p=>[p,nearestRoad(M,p.x,p.z,['street','arterial','service'],1)]).filter(([,q])=>q&&q.d<32&&!q.e.h&&q.s>q.e.a.r+6&&q.s<q.e.len-q.e.b.r-6);const[p0,q]=any(L)||[];if(!p0)return;const c=passing(q)||send(realPick(t=>!t.wear&&!t.truck&&!t.moto&&!t.big&&!t.bus&&t.L<5.4&&t.seat)||'camry',{x:q.x,z:q.z},{});if(!c)return;
      const e={name:'كرك',x:q.x,z:q.z,t:0,st:0,quiet:1};let p=null,tray=null;const done=()=>{bin(tray);tray=null;free(p);p=null;if(!c.leaving&&cars.includes(c)){c.show=false;away(c,0)}};e.end=done;
      e.up=dt=>{e.t+=dt;if(!cars.includes(c)){done();return true}
        if(e.st===0){if(!driveOn(c,dt)){if(e.t>120){done();return true}return}if(c.lost||hyp(c.s.x-p0.x,c.s.z-p0.z)>40){done();return true}c.hz=true;c.show=true;if(G.cam)for(const u of[0,260])setTimeout(()=>audio.horn?.(.12,1.02,c.s.x-G.cam.x,c.s.z-G.cam.z),u);e.st=1;e.t=0}
        else if(e.st===1){c.win=clamp(sees(c)+dt,0,1);if(e.t<5)return;p=actor('waiter',{robe:'#efe6d6',pants:'#23252b',top:'shirt',hat:'none',hair:'fade',beard:'#1',bs:'must',skin:LOOKS[1].skin});p.x=p0.x;p.z=p0.z;p.h=Math.atan2(c.s.x-p.x,c.s.z-p.z);tray=new THREE.Group;const t=new THREE.Mesh(new THREE.CylinderGeometry(.16,.15,.018,20),new THREE.MeshStandardMaterial({color:'#c6ccd0',metalness:.8,roughness:.3}));tray.add(t);for(const u of[-.055,.06]){const g=new THREE.Mesh(new THREE.CylinderGeometry(.031,.025,.075,12),new THREE.MeshStandardMaterial({color:'#c98a4a',roughness:.35}));g.position.set(u,.046,u*.4);tray.add(g)}scene.add(tray);e.st=2;e.t=0;e.k=0}
        else if(e.st===2||e.st===4){const w=[inCar(c.s,c.t.W/2+1.3,(c.t.seat?.[2]??0)),inCar(c.s,c.t.W/2+.62,(c.t.seat?.[2]??0)+.05)],r=(p.x-c.s.x)*Math.cos(c.s.h)-(p.z-c.s.z)*Math.sin(c.s.h)>0,nose=inCar(c.s,0,c.t.L/2+1.1),T=e.st===2?[...(e.r??=r)?[]:[nose],...w]:[w[0],...(e.r?[]:[nose]),[p0.x,p0.z]];p.pose=e.st===2?'carry':'idle';if(go(p,...T[Math.min(e.k,T.length-1)],dt,1.9))e.k++;
          if(e.st===2){tray.position.set(p.x+Math.sin(p.h)*.4,p.y+1.12,p.z+Math.cos(p.h)*.4);tray.rotation.y=p.h}if(e.k>=T.length||e.t>32){e.k=0;e.t=0;if(e.st===2)e.st=3;else{done();return true}}}
        else if(e.st===3){const s=inCar(c.s,c.t.W*.2,c.t.seat?.[2]??0);hold(p,'talk',...s,dt);if(tray){tray.position.set(p.x+(s[0]-p.x)*.5,p.y+1.1,p.z+(s[1]-p.z)*.5);if(e.t>2.2){bin(tray);tray=null}}if(e.t>4.5){e.st=4;e.t=0;e.k=0;p.pose='idle';c.hz=false}}
        if(e.st===4){c.win=clamp(sees(c)-dt*.7,0,1)}};return e},
    /* a few young men and a ball on an empty plot; whoever comes near is asked in */
    ball(){if(W.rain>.1)return;const n=me().car?me().car.s:me();let at=null;for(let i=0;i<60&&!at;i++){const a=Math.random()*6.283,D=24+Math.random()*85,x=n.x+Math.sin(a)*D,z=n.z+Math.cos(a)*D;if(W.surf.at(x,z)!==0||seen(x,z,45))continue;const q=nearestRoad(M,x,z,['street','arterial'],1);if(!q||q.d<q.e.w/2+9||q.d>60)continue;let ok=true;for(let r=0;r<=7&&ok;r+=2.2)for(let k=0;k<10&&ok;k++){const u=x+Math.sin(k*.628)*r,v=z+Math.cos(k*.628)*r;ok=open(u,v,1)&&W.surf.at(u,v)===0}if(ok)at=[x,z]}if(!at)return;const[x,z]=at,N=5,R=4.6;
      const men=TEAM.map(([robe,pants],i)=>{const p=actor('ball'+i,{robe,pants,top:'tee',sh:1,hat:'none',hair:['crop','fade','side','short','curly'][i],skin:LOOKS[i%4].skin,beard:i%2?'#1':undefined,bs:'goat',shoe:['sneaker',i%2?'#1b1c20':'#c4c6c9']}),a=i/N*6.283;p.x=x+Math.sin(a)*R;p.z=z+Math.cos(a)*R;p.h=a+Math.PI;ground(p);return p}),b=mesh(new THREE.SphereGeometry(.11,18,12),{color:'#f1efe8',roughness:.55});
      const e={name:'كورة',x,z,t:0,quiet:1,who:0,to:0,u:1,wait:1};const pos=k=>k===N?(P=>[P.x+Math.sin(P.h)*.5,P.z+Math.cos(P.h)*.5])(me()):[men[k].x+Math.sin(men[k].h)*.5,men[k].z+Math.cos(men[k].h)*.5];let A=pos(0),B=A;const done=()=>{men.forEach(free);bin(b)};e.end=done;
      e.up=dt=>{e.t+=dt;const P=me(),d=hyp(P.x-x,P.z-z);if(e.in&&(d>11||!onFoot())){e.in=0;if(e.to===N){e.to=0;e.u=1;e.wait=.6}}
        // the ball rolls from one to the other, a little hop on the long passes
        if(e.u<1){const l=hyp(B[0]-A[0],B[1]-A[1])||1;e.u=Math.min(1,e.u+dt*7.4/l);const t=1-(1-e.u)**1.5,X=A[0]+(B[0]-A[0])*t,Z=A[1]+(B[1]-A[1])*t;b.rotation.x+=dt*22;b.position.set(X,.15+Math.sin(t*Math.PI)*(l>7?.55:.12),Z);if(e.u>=1){e.who=e.to;e.wait=.35+Math.random()*.7}}
        else if((e.wait-=dt)<0){A=pos(e.who);e.to=passTo(e.who,N,e.in);if(e.to===N){const f=hyp(P.x-x,P.z-z)||1;B=[P.x-(P.x-A[0])/(hyp(P.x-A[0],P.z-A[1])||1)*.45,P.z-(P.z-A[1])/(hyp(P.x-A[0],P.z-A[1])||1)*.45]}else B=pos(e.to);e.u=0;const q=e.who===N?P:men[e.who];q.kick=.42;if(q===P)P.h=Math.atan2(B[0]-P.x,B[1]-P.z);if(hyp(P.x-x,P.z-z)<40)audio.kick?.(.3,A[0],A[1])}else{const q=pos(e.who);b.position.set(q[0],.15,q[1])}
        men.forEach((m,i)=>{const T=e.u<1&&e.to===i?A:[b.position.x,b.position.z];m.h+=angDiff(Math.atan2(T[0]-m.x,T[1]-m.z),m.h)*Math.min(1,dt*7);m.pose='idle';m.v=0;m.animate(dt,0,G.time);ground(m);m.sync()});
        if(e.t>150&&!e.in&&(!seen(x,z,110)||e.t>320)||G.hour>22&&!e.in){done();return true}};
      e.act=a=>!a.car&&!e.in&&hyp(a.x-x,a.z-z)<8.5?{l:'العب معهم',fn(){e.in=1;api.onHelp?.('ball',men[0])}}:null;return e}}}
