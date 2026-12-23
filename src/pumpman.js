// The man at the petrol station: waits by the pumps in the company's colours, comes to the car, fills it and waves goodbye.
import * as THREE from 'three';
import {hyp,angDiff,clamp} from './util.js';
import {BRAND,at} from './stations.js';
import {local} from './board.js';
const SAYS={hi:['حيّاك الله!','هلا والله، تفضّل.','نوّرت المحطة.'],go:['أبشر.','على راسي.','دقيقة وخلصنا.'],bye:['في أمان الله!','بالسلامة، وسوق بهداوة.','الله يحفظك.']},pick=a=>a[Math.random()*a.length|0];
export function createPumpman({scene,p,dress,looks,ground}){let b=null,seen=0,hose=null,st='wait',busy=0;const hoseM=new THREE.MeshStandardMaterial({color:'#17181a',roughness:.6}),noz=new THREE.Mesh(new THREE.BoxGeometry(.05,.12,.24),new THREE.MeshStandardMaterial({color:'#2f9e44',roughness:.4}));noz.visible=false;scene.add(noz);p.root.visible=false;p.self=1;
  const say=(k,time)=>{p.say={t:pick(SAYS[k]),until:time+2.6}},drop=()=>{if(hose){scene.remove(hose);hose.geometry.dispose();hose=null}noz.visible=false};
  const go=(x,z,h,dt,time,pose='idle')=>{const d=hyp(x-p.x,z-p.z);if(d>.15){const v=Math.min(d>4?2.6:1.7,d/dt*.8);p.x+=(x-p.x)/d*v*dt;p.z+=(z-p.z)/d*v*dt;p.h+=angDiff(Math.atan2(x-p.x,z-p.z),p.h)*Math.min(1,dt*9);p.v=v;p.pose='idle'}else{p.v=0;p.h+=angDiff(h,p.h)*Math.min(1,dt*7);p.pose=pose}p.y=ground(p.x,p.z);p.animate(dt,p.v,time);p.sync();return d<.4};
  return{p,get state(){return st},
    step(dt,time,at0,list,car,fill){if(p.down>0){drop();return}
      if((seen-=dt)<0){seen=.7;let n=null,bd=95;for(const q of list){const d=hyp(q.x-at0.x,q.z-at0.z);if(d<bd&&q.fuel.isl.length){bd=d;n=q}}if(n!==b){drop();b=n;st='wait';p.root.visible=!!b;if(b){dress(p,looks[b.fuel.brand]);const i=b.fuel.isl[0],o=b.fuel.X?[i.u+1.3,i.v]:[i.u,i.v+1.3];[p.x,p.z]=at(b,...o);p.h=b.rot;p.line=pick(SAYS.hi)}}}
      if(!b)return;const c=car,isl=c?b.fuel.isl.reduce((a,i)=>{const d=hyp(i.x-c.s.x,i.z-c.s.z);return d<a[1]?[i,d]:a},[null,4.7])[0]:null,slow=c&&Math.abs(c.s.fwd)<1.2;
      if(isl&&slow){const s=c.s,lx=(isl.x-s.x)*Math.cos(s.h)-(isl.z-s.z)*Math.sin(s.h),sd=Math.sign(lx)||1,by=fill?-c.t.L*.3:c.t.L*.02,[x,z]=local(s,sd*(c.t.W/2+.42),by);if(st==='wait'){st='come';say('hi',time)}
        const near=go(x,z,s.h-sd*Math.PI/2,dt,time,fill?'hose':'talk');
        if(fill&&near&&!hose){say('go',time);const[fx,fz]=local(s,sd*(c.t.W/2+.02),-c.t.L*.3),A=new THREE.Vector3(isl.x,1.15,isl.z),B=new THREE.Vector3(fx,.92,fz),m=A.clone().lerp(B,.5);m.y=.28;hose=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A,A.clone().lerp(m,.5).setY(.62),m,m.clone().lerp(B,.6).setY(.55),B]),26,.021,7),hoseM);hose.castShadow=true;scene.add(hose);noz.position.copy(B).setY(.95);noz.rotation.set(-.4,s.h+sd*Math.PI/2,0);noz.visible=true;st='fill'}
        if(!fill&&hose){drop();st='bye';busy=3;say('bye',time);p.pose='wave'}return}
      drop();if(busy>0){busy-=dt;p.v=0;p.pose='wave';p.animate(dt,0,time);p.sync();return}st='wait';const i=b.fuel.isl.reduce((a,i)=>{const d=hyp(i.x-p.x,i.z-p.z);return d<a[1]?[i,d]:a},[b.fuel.isl[0],1e9])[0],o=b.fuel.X?[i.u+1.35,i.v]:[i.u,i.v+1.35];go(...at(b,...o),Math.atan2(at0.x-p.x,at0.z-p.z),dt,time)}}}
