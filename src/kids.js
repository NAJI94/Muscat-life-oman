// The children of the quarter: small groups that walk to school in the morning, play on an empty plot in the afternoon and are home by
// the evening prayer. Every age has its own size, its own pace and its own way of talking. Nothing here can hurt a child: cars and people only move them aside.
import * as THREE from 'three';
import {nearestRoad} from './map.js';
import {pave,walkable} from './crossings.js';
import {SKIN} from './people.js';
import {passTo} from './scenes.js';
import {hyp,angDiff,clamp,damp} from './util.js';
import {KIDS,tall,group,planOf,lineOf,any,CAR,THANKS,PET,BYE,SAFE,GOT,SCHOOL,BACK} from './kiddata.js';
export function createKids(C){
  const{G,scene,make,surf,col,map:M,audio,onChange,pet,gift,rep,wet}=C,me=()=>G.player,at=()=>me().car?me().car.s:me();
  const pool=new Map,teams=[],list=[];let T=2,sayT=0;
  const ground=p=>{p.y=surf.at(p.x,p.z)===2?.17:.04},open=(x,z,r)=>!col.resolve({x,z},r)&&surf.at(x,z)===0;
  const seen=(x,z)=>{const n=at(),d=hyp(x-n.x,z-n.z);return d<30||d<120&&Math.abs(angDiff(Math.atan2(x-n.x,z-n.z),G.cam?.yaw??0))<1};
  const bag=p=>{if(p.bag)return p.bag;const m=new THREE.Mesh(new THREE.BoxGeometry(.25,.31,.12,2,2,2),new THREE.MeshStandardMaterial({color:['#24568f','#a3242c','#1f6f68','#5b3b86'][p.no%4],roughness:.8}));m.position.set(0,.13,-.155);m.castShadow=true;p.bones[1].add(m);return p.bag=m};
  const kid=i=>{let p=pool.get(i);if(!p){const k=KIDS[i],look=k.g?{robe:k.c,trim:k.s,kid:'g',skin:SKIN[k.k]}:{robe:k.c,stitch:k.s,kid:k.a>8?2:1,skin:SKIN[k.k]};
      p=make(look,tall(k.a)/(k.g?1.5:1.42));Object.assign(p,{no:i,name:k.n,age:k.a,small:1,self:1,child:1,fem:!!k.g,down:0,talk:0,v:0,look0:look,kidA:group(k.a)});if(k.a<8)p.bones[2].scale.setScalar(k.a<6?1.13:1.07);scene.add(p.root);pool.set(i,p)}
    p.root.visible=true;p.pose='idle';p.v=0;p.say=null;p.talk=0;return p};
  const plot=()=>{const n=at();for(let i=0;i<50;i++){const a=Math.random()*6.283,D=22+Math.random()*70,x=n.x+Math.sin(a)*D,z=n.z+Math.cos(a)*D;if(surf.at(x,z)!==0||seen(x,z)&&D<55)continue;if(teams.some(t=>hyp(t.x-x,t.z-z)<30))continue;const q=nearestRoad(M,x,z,['street','arterial'],1);if(!q||q.d<q.e.w/2+7||q.d>48)continue;let ok=true;for(let r=0;r<=5.6&&ok;r+=1.8)for(let k=0;k<9&&ok;k++)ok=open(x+Math.sin(k*.698)*r,z+Math.cos(k*.698)*r,.8);if(ok)return[x,z]}return null};
  const path=()=>{const n=at();for(let i=0;i<24;i++){const a=Math.random()*6.283,D=25+Math.random()*50,q=nearestRoad(M,n.x+Math.sin(a)*D,n.z+Math.cos(a)*D,['street','arterial'],1);if(!q||q.e.len<40)continue;const sd=Math.random()<.5?1:-1;if(!walkable(M,q.e,sd))continue;const s=clamp(q.s,q.e.a.r+6,q.e.len-q.e.b.r-6),w=pave(q.e,s,sd);if(seen(w[0],w[1])&&hyp(w[0]-n.x,w[1]-n.z)<45)continue;return{e:q.e,sd,s,x:w[0],z:w[1],dir:Math.random()<.5?1:-1}}return null};
  function ballOf(t){if(t.b)return t.b;const m=new THREE.Mesh(new THREE.SphereGeometry(.105,16,10),new THREE.MeshStandardMaterial({color:any(['#f1efe8','#e0702a','#d8d038']),roughness:.55}));m.castShadow=true;scene.add(m);return t.b=m}
  function start(kind){const w=kind==='school'?path():plot();if(!w)return;const free=KIDS.map((k,i)=>i).filter(i=>!list.some(p=>p.no===i)),n=kind==='few'?2:C.few?.()?2:3,ids=[];while(ids.length<n&&free.length)ids.push(...free.splice(Math.random()*free.length|0,1));
    // the very small ones are never out alone
    if(!ids.some(i=>KIDS[i].a>8)){const j=free.find(i=>KIDS[i].a>8);if(j!==undefined)ids[0]=j}
    const t={kind,act:kind==='school'?'walk':kind==='few'?any(['ball','clap']):any(['ball','tag','tag','clap']),t:0,u:1,wait:1,who:0,to:0,it:0,...(Array.isArray(w)?{x:w[0],z:w[1]}:w)};
    t.men=ids.map((i,k)=>{const p=kid(i),a=k/ids.length*6.283,r=t.act==='clap'?.62:t.act==='ball'?2.7:2;if(t.act==='walk'){const q=pave(t.e,t.s-k*1.05*t.dir,t.sd);p.x=q[0];p.z=q[1]}else{p.x=t.x+Math.sin(a)*r;p.z=t.z+Math.cos(a)*r;p.home=[p.x,p.z]}p.h=a+Math.PI;if(t.act==='walk')bag(p).visible=true;else if(p.bag)p.bag.visible=false;ground(p);return p});
    teams.push(t);list.push(...t.men);onChange()}
  function stop(t){for(const p of t.men){p.root.visible=false;p.say=null;list.splice(list.indexOf(p),1)}if(t.b){scene.remove(t.b);t.b.geometry.dispose();t.b.material.dispose()}teams.splice(teams.indexOf(t),1);onChange()}
  // one step towards a place, keeping out of walls and off the road
  const go=(p,x,z,dt,sp)=>{const dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);if(d<.18){p.v=damp(p.v,0,12,dt);return true}p.v=damp(p.v,Math.min(sp,d*2.4+.4),7,dt);p.h+=angDiff(Math.atan2(dx,dz),p.h)*Math.min(1,dt*9);const k=Math.min(d,p.v*dt)/d,o=[p.x,p.z];p.x+=dx*k;p.z+=dz*k;if(surf.at(p.x,p.z)===1&&surf.at(...o)!==1){p.x=o[0];p.z=o[1];p.v=0;return true}col.resolve(p,.22);return false};
  const face=(p,x,z,dt)=>{p.v=damp(p.v,0,10,dt);p.h+=angDiff(Math.atan2(x-p.x,z-p.z),p.h)*Math.min(1,dt*7)};
  const speak=(p,s,n=2.6)=>{p.say={t:C.gen?.(s)??s,until:G.time+n}};
  // quicker feet for shorter legs
  const pace=p=>[2.5,3.1,3.6][p.kidA];
  function step(t,dt){const P=me(),n=at(),foot=!P.car&&!P.mount&&G.mode==='play',N=t.men.length;t.t+=dt;let cx=0,cz=0;for(const p of t.men){cx+=p.x/N;cz+=p.z/N;if(p.talk>0)p.talk-=dt}
    const d=hyp(n.x-cx,n.z-cz);if(d>150||t.t>400&&!seen(cx,cz)||t.gone&&t.t>14&&(!seen(cx,cz)||d>18&&Math.abs(angDiff(Math.atan2(cx-n.x,cz-n.z),G.cam?.yaw??0))>1))return stop(t);
    const plan=planOf(G.hour,wet());if(!t.gone&&(t.act==='walk'?plan!=='school':plan!=='play'&&plan!=='few')){t.gone=1;t.t=0;t.in=0;speak(any(t.men),any(BYE),3);if(t.b)t.b.visible=false}
    if(t.in&&(!foot||hyp(P.x-t.x,P.z-t.z)>13)){t.in=0;t.chase=0;if(t.to===N){t.to=0;t.u=1}}
    for(const p of t.men){p.busy=false;p.pose='idle';if(p.talk>0){p.busy=true;face(p,P.x,P.z,dt);p.pose=p.ans==='wave'?'wave':p.talk>1.2?'talk':'idle'}
      else if(p.joy>0){p.joy-=dt;p.busy=true;face(p,P.x,P.z,dt);p.pose=p.joy%1.4>.6?'wave':'idle'}
}
    if(t.gone){const q=nearestRoad(M,t.x,t.z,['street','arterial'],1),a=q?Math.atan2(t.x-q.x,t.z-q.z):0;for(const p of t.men)if(!p.busy)go(p,t.x+Math.sin(a)*26+p.no%3,t.z+Math.cos(a)*26,dt,1.5)}
    else if(t.act==='walk'){const e=t.e;t.s+=t.dir*dt*1.15*(t.men.some(p=>p.busy)?0:1);if(t.s<e.a.r+5||t.s>e.len-e.b.r-5){t.dir*=-1;t.s=clamp(t.s,e.a.r+5,e.len-e.b.r-5)}t.men.forEach((p,i)=>{if(p.busy)return;const q=pave(e,clamp(t.s-i*1.05*t.dir,3,e.len-3),t.sd);go(p,q[0],q[1],dt,1.7)});t.x=cx;t.z=cz}
    else if(t.act==='clap'){t.men.forEach((p,i)=>{if(p.busy)return;if(go(p,...p.home,dt,1.6)){const o=t.men[(i+1)%N];face(p,o.x,o.z,dt);p.pose=(G.time*.55+i*.5)%3<1.9?'talk':'idle'}})}
    else if(t.act==='ball'){const b=ballOf(t),pos=k=>{const q=k===N?P:t.men[k];return[q.x+Math.sin(q.h)*.42,q.z+Math.cos(q.h)*.42]};t.A??=pos(0);t.B??=t.A;
      if(t.u<1){const l=hyp(t.B[0]-t.A[0],t.B[1]-t.A[1])||1;t.u=Math.min(1,t.u+dt*5/l);const u=1-(1-t.u)**1.5;b.position.set(t.A[0]+(t.B[0]-t.A[0])*u,.14+Math.sin(u*Math.PI)*.1,t.A[1]+(t.B[1]-t.A[1])*u);b.rotation.x+=dt*18;if(t.u>=1){t.who=t.to;t.wait=.5+Math.random()*.9}}
      else if((t.wait-=dt)<0){t.A=pos(t.who);t.to=N<2&&!t.in?0:passTo(t.who,N,t.in);t.B=pos(t.to);t.u=0;const q=t.who===N?P:t.men[t.who];q.kick=.42;if(q===P)P.h=Math.atan2(t.B[0]-P.x,t.B[1]-P.z);if(hyp(P.x-t.x,P.z-t.z)<36)audio.kick?.(.18,t.A[0],t.A[1])}else{const q=pos(t.who);b.position.set(q[0],.14,q[1])}
      for(const p of t.men)if(!p.busy&&go(p,...p.home,dt,2))face(p,b.position.x,b.position.z,dt)}
    else{/* tag: one chases, the others run round the plot; the player can be chased too */
      const all=t.in?[...t.men,P]:t.men;let it=all[t.it%all.length];t.cool=(t.cool||0)-dt;if(it===P){for(const p of t.men)if(t.cool<0&&hyp(p.x-P.x,p.z-P.z)<.95){t.it=t.men.indexOf(p);t.cool=1.4;speak(p,'{مسكني|مسكتني}!');rep('tag');break}}
      else if(it&&!it.busy){let o=null,b=1e9;for(const q of all)if(q!==it){const w=hyp(q.x-it.x,q.z-it.z)+(q===t.last?2.2:0);if(w<b){b=w;o=q}}if(o){if(t.cool>0)face(it,o.x,o.z,dt);else{go(it,o.x,o.z,dt,pace(it)*.95);if(hyp(o.x-it.x,o.z-it.z)<.62){t.last=it;t.it=all.indexOf(o);t.cool=1.4;speak(it,any(GOT),1.8)}}}}
      it=all[t.it%all.length];t.men.forEach((p,i)=>{if(p===it||p.busy)return;const w=hyp(it.x-p.x,it.z-p.z);p.rt=(p.rt||0)-dt;if(p.rt<0||!p.tg){p.rt=.7+Math.random()*.9;let a=Math.atan2(p.x-it.x,p.z-it.z)+(Math.random()-.5)*1.5;let x=p.x+Math.sin(a)*3,z=p.z+Math.cos(a)*3;const r=hyp(x-t.x,z-t.z);if(r>4.9){a=Math.atan2(x-t.x,z-t.z)+(i%2?.9:-.9);x=t.x+Math.sin(a)*4.4;z=t.z+Math.cos(a)*4.4}p.tg=[x,z]}if(w<3.6)go(p,...p.tg,dt,pace(p));else face(p,it.x,it.z,dt)})}
    // room between them and round the player
    for(let i=0;i<N;i++){const p=t.men[i];for(const o of[...t.men.slice(i+1),...(foot?[P]:[])]){const dx=p.x-o.x,dz=p.z-o.z,q=hyp(dx,dz),m=t.act==='clap'&&o!==P?.5:.55;if(q<m&&q>.001){const k=Math.min(.04,(m-q)*.5);p.x+=dx/q*k;p.z+=dz/q*k;if(o!==P){o.x-=dx/q*k;o.z-=dz/q*k}}}
      ground(p);p.animate(dt,p.v,G.time);p.sync()}
    // what they notice: a fast car, an animal, somebody they know
    if((t.n=(t.n||3)-dt)<0){t.n=5+Math.random()*7;const p=any(t.men);if(p.say||p.talk>0)return;const c=P.car;if(c&&d<26&&Math.abs(c.s.fwd)>3){speak(p,any(CAR[p.kidA]));p.joy=1.6}else if(foot&&d<7&&pet()&&Math.random()<.6)speak(p,any(PET[p.kidA]));else if(foot&&d<8&&!t.hi){t.hi=1;speak(p,lineOf(p.age));p.joy=1.5}else if(d<15)speak(p,t.act==='walk'?any(G.hour<9?SCHOOL:BACK):t.act==='tag'?any(['هنا! هنا!','ما تلحقني!','عدّ لين عشرة']):t.act==='ball'?any(['مرّر!','هات الكورة','قوووول!']):lineOf(p.age))}}
  return{list,teams,start,stop,speak,
    update(dt){if(G.mode!=='play')return;const plan=planOf(G.hour,wet());for(const t of[...teams])step(t,dt);if((T-=dt)<0){T=6;if(plan&&teams.length<(plan==='play'&&!C.few?.()?2:1))start(plan)}},
    clear(){for(const t of[...teams])stop(t)},
    /** a car that comes too near only moves a child to the side */
    aside(p){if(!((p.scare||0)>G.time)){p.scare=G.time+4;speak(p,any(SAFE),2.2)}},
    acts(p){const P=me(),t=teams.find(t=>t.men.includes(p));if(!t)return[];const turn=()=>{P.toward={h:Math.atan2(p.x-P.x,p.z-P.z),t:1.2}},o=[];
      if(!t.gone&&!t.in&&(t.act==='ball'||t.act==='tag'))o.push({l:t.act==='ball'?C.gen('{العب|العبي} الكورة معهم'):C.gen('{العب|العبي} معهم اللحّاق'),fn(){t.in=1;turn();if(t.act==='tag'){t.it=t.men.indexOf(p);t.cool=1.8;speak(p,'يلا، {اهرب|اهربي}!')}else speak(p,'{تعال تعال|تعالي تعالي}!');rep('play')}});
      o.push({l:C.gen(`{سولف|سولفي} مع ${p.name}`),fn(){p.talk=3;p.ans='wave';turn();speak(p,lineOf(p.age),3);rep('hi')}});
      const g=gift.has();if(g)o.push({l:C.gen('{وزّع|وزّعي} عليهم حلاوة'),fn(){if(!gift.take())return;turn();for(const q of t.men){q.joy=3}speak(p,any(THANKS[p.kidA]),3);rep('sweet')}});if(t.in)o.push({l:'خلاص، يكفي لعب',fn(){t.in=0;if(t.to===t.men.length){t.to=0;t.u=1}t.it=0;speak(p,'مع السلامة!')}});return o}}}
