// A kick about on the nearest ground: two sides, a ball, and room for the player to join in.
import * as THREE from 'three';
import {hyp,angDiff,clamp} from './util.js';
import {toWorld,toField} from './pitches.js';
export const G0=9.8,open=(h,rain,friday)=>rain<.3&&(friday?h>=8&&h<22.7:h>=15.7&&h<22.7);
// flight and roll of the ball, in the axes of the field; returns 'goal' | 'out' | ''
export function roll(b,p,dt){const in0=Math.abs(b.u)<=p.l;b.vy-=G0*dt;b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt;if(b.y<.11){b.y=.11;b.vy=b.vy<-1.1?-b.vy*.52:0;}const k=Math.exp(-(b.y<.13?.95:.12)*dt);b.vu*=k;b.vv*=k;if(b.y<.13&&hyp(b.vu,b.vv)<.12)b.vu=b.vv=0;
  const s=Math.sign(b.u);if(in0&&Math.abs(b.u)>p.l){if(Math.abs(b.v)<p.gw-.05&&b.y<p.gh-.05)return'goal';if(Math.abs(b.v)<p.gw+.13&&b.y<p.gh+.13){b.u=s*(p.l-.05);b.vu*=-.55;return''}}
  if(Math.abs(b.u)>p.l+(Math.abs(b.v)<p.gw?1.3:4)){b.u=s*(p.l+(Math.abs(b.v)<p.gw?1.3:4));b.vu*=-.1;b.vv*=.4}
  return Math.abs(b.u)>p.l+.12||Math.abs(b.v)>p.w+.12?'out':''}
// velocity that carries a ball from a to b along the ground, or lifted
export const aim=(b,u,v,pow,lift)=>{const d=hyp(u-b.u,v-b.v)||1;b.vu=(u-b.u)/d*pow;b.vv=(v-b.v)/d*pow;b.vy=lift};
function ballTex(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d'),I=g.createImageData(128,64),f=(1+Math.sqrt(5))/2,V=[];for(const a of[-1,1])for(const b of[-f,f])V.push([0,a,b],[a,b,0],[b,0,a]);for(let j=0;j<64;j++)for(let i=0;i<128;i++){const t=(j+.5)/64*Math.PI,a=(i+.5)/128*Math.PI*2,x=Math.sin(t)*Math.cos(a),y=Math.cos(t),z=Math.sin(t)*Math.sin(a);let m=-1;for(const q of V)m=Math.max(m,(x*q[0]+y*q[1]+z*q[2])/1.902);const w=m>.925?34:m>.91?120:236,k=(j*128+i)*4;I.data[k]=w;I.data[k+1]=w;I.data[k+2]=w*.99;I.data[k+3]=255}g.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const KIT=[['#a3242c','#f2efe6','الأحمر'],['#1f6f68','#17191d','الأخضر']],SAY={goal:['قووول!','ما شاء الله!','وين الحارس؟!'],pass:['هات هات!','لي لي!','شوت!'],join:['تعال معنا!','ناقصنا واحد!']},any=a=>a[Math.random()*a.length|0];
export function createMatch({scene,list,make,add,skins,names,ground,audio,on}){let p=null,seen=0,men=[],b={u:0,v:0,y:.11,vu:0,vv:0,vy:0},sc=[0,0],still=0,outT=0,joined=0,mine=0,time=0,cool=0,last=0;
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.11,20,14),new THREE.MeshStandardMaterial({map:ballTex(),roughness:.55}));ball.castShadow=true;ball.visible=false;scene.add(ball);const ax=new THREE.Vector3,dq=new THREE.Quaternion;
  const say=(m,k)=>{m.say={t:any(SAY[k]),until:time+2.4}},home=(m,i,n)=>{const s=m.team?1:-1;m.keep=i===0;m.hu=m.keep?s*.95:s*(.22+.36*((i*7)%3)/2);m.hv=n<3?0:((i-1)/(n-2)-.5)*1.3};
  const centre=()=>{b={u:0,v:0,y:.11,vu:0,vv:0,vy:0};still=1.4;outT=0};
  const put=()=>{const n=men.length/2;men.forEach((m,i)=>{home(m,i>>1,n);const[x,z]=toWorld(p,m.hu*p.l,m.hv*p.w);m.x=x;m.z=z;m.h=p.h+(m.team?Math.PI:0);m.v=0;m.y=ground(x,z);m.down=0;m.root.visible=true;m.pose='idle'});ball.visible=true;centre();sc=[0,0];mine=0;joined=0};
  const off=()=>{p=null;joined=0;ball.visible=false;for(const m of men)m.root.visible=false};
  const run=(m,u,v,sp,dt)=>{let[x,z]=toWorld(p,u,v);let dx=x-m.x,dz=z-m.z;const d=hyp(dx,dz);for(const o of men)if(o!==m){const ex=m.x-o.x,ez=m.z-o.z,e=hyp(ex,ez);if(e<1&&e>.01){dx+=ex/e*(1-e)*2.2;dz+=ez/e*(1-e)*2.2}}const t=d<.35?0:Math.min(sp,d*1.6);m.v+=(t-m.v)*Math.min(1,dt*5);if(t){m.h+=angDiff(Math.atan2(dx,dz),m.h)*Math.min(1,dt*8);m.x+=Math.sin(m.h)*m.v*dt;m.z+=Math.cos(m.h)*m.v*dt}else{const[bx,bz]=toWorld(p,b.u,b.v);m.h+=angDiff(Math.atan2(bx-m.x,bz-m.z),m.h)*Math.min(1,dt*5)}return d};
  const hit=(pow,x,z)=>{audio.kick?.(pow/18,x,z)};
  return{get on(){return!!p},get men(){return men},get ball(){return b},get score(){return sc},get field(){return p},
    act(P){if(!p||P.car||P.mount)return null;const[u,v]=toField(p,P.x,P.z);if(Math.abs(u)>p.l+3||Math.abs(v)>p.w+3)return null;const[gx,gz]=toWorld(p,p.l,0),mk={x:gx,z:gz,y:0,h:p.gh+.5},[bx,bz]=toWorld(p,b.u,b.v);
      if(!joined)return{l:'العب معهم كورة',fn(){joined=1;on.join(KIT[0][2]);say(men[0],'join')},mk:{x:bx,z:bz,y:0,h:.8}};
      if(hyp(bx-P.x,bz-P.z)<1.9&&b.y<1.2)return{l:'اشوت',fn(){let a=P.h-p.h;const g=Math.atan2(clamp(b.v,-p.gw+.5,p.gw-.5)*.6-b.v,p.l-b.u);if(Math.abs(angDiff(a,g))<.6)a=g+(Math.random()-.5)*.09;const pow=Math.min(21,11+hyp(p.l-b.u,b.v)*.22);b.vu=Math.cos(a)*pow;b.vv=Math.sin(a)*pow;b.vy=1.6+Math.random()*1.8;P.kick=.42;cool=.7;last=1;hit(pow,P.x,P.z)},mk};return null},
    step(dt,t,at,hour,rain,friday,n,P){time=t;if((seen-=dt)<0){seen=.6;let q=null,bd=p?150:115;if(open(hour,rain,friday))for(const o of list){const d=hyp(o.x-at.x,o.z-at.z)-(o===p?0:0);if(d<bd){bd=d;q=o}}if(q!==p){if(!q)off();else if(men.length){off();p=q;put()}else p=q}}
      if(!p)return;if(men.length<n*2){const i=men.length,tm=i&1,m=make({robe:KIT[tm][0],pants:KIT[tm][1],p1:KIT[tm][1],pat:'side',short:1,sh:1,hat:'none',skin:skins[(i*3+1)%skins.length],shoe:['sneaker',i%3?'#1b1c20':'#c4c6c9'],beard:i%3===1?'#1d130d':0,stub:i%3===1});Object.assign(m,{name:names[i%names.length],line:'تعال العب معنا! وقف داخل الملعب وعوّرنا رجولك.'.replace(' وعوّرنا رجولك',''),fixed:true,self:1,base:'idle',down:0,talk:0,team:tm,x:0,z:0,cd:0});add(m);men.push(m);if(men.length===n*2)put();else m.root.visible=false;return}
      dt=Math.min(dt,.05);cool-=dt;if(still>0)still-=dt;
      if(outT>0){outT-=dt;if(outT<=0){b.u=clamp(b.u,-p.l+1.2,p.l-1.2);b.v=clamp(b.v,-p.w+.8,p.w-.8);b.y=.11;b.vu=b.vv=b.vy=0}}
      const u0=b.u,v0=b.v,ev=roll(b,p,dt);if(ev==='goal'){const s=b.u>0?0:1;sc[s]++;still=4;outT=0;b.goal=3;for(const m of men)if(m.team===s){m.cheer=3;if(Math.random()<.6)say(m,'goal')}const me=joined&&last===1&&s===0;if(me)mine++;if(joined)on.goal(s,me,sc,KIT);if(sc[s]>=5){if(joined)on.end(s===0,mine,sc);sc=[0,0];mine=0}}
      else if(ev==='out'&&!(b.goal>0)&&outT<=0)outT=1.1;if(b.goal>0){b.goal-=dt;if(b.goal<=0)centre()}
      // who goes for the ball on each side
      const live=!(b.goal>0)&&still<=0;const D=men.map(m=>{const[u,v]=toField(p,m.x,m.z);m.u=u;m.w=v;return hyp(u-b.u-b.vu*.25,v-b.v-b.vv*.25)}),go=[-1,-1];men.forEach((m,i)=>{if(m.down>0||m.keep&&(Math.abs(b.u-m.hu*p.l)>p.l*.28||Math.abs(b.v)>p.gw+2))return;if(go[m.team]<0||D[i]<D[go[m.team]])go[m.team]=i});
      men.forEach((m,i)=>{if(m.down>0)return;m.cd-=dt;m.kick>0||(m.kick=0);const s=m.team?-1:1;if(m.cheer>0){m.cheer-=dt;m.v=0;m.pose=i%2?'cheer':'clap';m.animate(dt,0,t);m.sync();return}m.pose='idle';if(m.talk>0){m.talk-=dt;m.v=0;m.pose='talk';if(P)m.h+=angDiff(Math.atan2(P.x-m.x,P.z-m.z),m.h)*Math.min(1,dt*6);m.animate(dt,0,t);m.sync();return}
        if(!live)run(m,m.hu*p.l,m.hv*p.w,2.4,dt);
        else if(go[m.team]===i){const gx=s*p.l,off2=.32;run(m,b.u+b.vu*.2-s*off2,b.v+b.vv*.2,m.cd>.6?2.2:D[i]>5?5.6:p.big?5.6:4.8,dt);
          if(D[i]<.95&&hyp(m.u-b.u,m.w-b.v)<.85&&b.y<.9&&m.cd<=0&&cool<=0&&outT<=0){const dg=hyp(gx-b.u,b.v),foe=men.reduce((a,o,j)=>o.team!==m.team&&D[j]<a[1]?[o,D[j]]:a,[null,2.6]),press=foe[0];if(press)foe[0].cd=1.3+Math.random()*1.2;m.cd=.5;cool=.22;last=0;const mate=men.filter(o=>o.team===m.team&&o!==m&&!o.keep&&(o.u-m.u)*s>2).sort((a,c)=>hyp(a.u-m.u,a.w-m.w)-hyp(c.u-m.u,c.w-m.w))[0];
            if(dg<Math.min(26,p.l*.62)||m.keep){m.keep?aim(b,b.u+s*20,(Math.random()-.5)*p.w*1.4,15,4):aim(b,gx,(Math.random()-.5)*p.gw*2.5,11+dg*.32,1+Math.random()*2.4);m.kick=.42;hit(13,m.x,m.z)}
            else if(mate&&Math.random()<(p.big?.5:press?.4:.12)){const d=hyp(mate.u-b.u,mate.w-b.v);aim(b,mate.u+s*1.5,mate.w,Math.min(16,4+d*.75),d>14?2.6:.2);m.kick=.42;hit(8,m.x,m.z);if(Math.random()<.12)say(mate,'pass')}
            else{const a=Math.atan2(clamp(b.v*.6,-p.w*.7,p.w*.7)-b.v+(Math.random()-.5)*3,s*6);const q=(press?8.2:6.6)*(p.big?1.25:1);b.vu=Math.cos(a)*q;b.vv=Math.sin(a)*q;b.vy=.3;m.cd=.25}}}
        else if(m.keep)run(m,m.hu*p.l,clamp(b.v*.35,-p.gw+.5,p.gw-.5),3.2,dt);
        else run(m,clamp(m.hu*p.l*.55+b.u*.62+s*p.l*.1,-p.l*.88,p.l*.88),clamp(m.hv*p.w*.8+b.v*.25,-p.w*.9,p.w*.9),3.6,dt);
        m.y=ground(m.x,m.z);m.animate(dt,m.v,t);m.sync()});
      // the player's own feet
      if(P&&!P.car&&live&&cool<=0){const[u,v]=toField(p,P.x,P.z),d=hyp(u-b.u,v-b.v);if(d<.55&&b.y<.6&&P.v>.3&&Math.abs(u)<p.l+1&&Math.abs(v)<p.w+1){const a=P.h-p.h,q=P.v*1.22+.9;b.vu=Math.cos(a)*q;b.vv=Math.sin(a)*q;joined=joined||0;last=1;cool=.12}}
      const[x,z]=toWorld(p,b.u,b.v),y=ground(x,z),[x0,z0]=toWorld(p,u0,v0),dx=x-x0,dz=z-z0,l=hyp(dx,dz);ball.position.set(x,y+b.y,z);if(l>1e-4){ax.set(dz/l,0,-dx/l);ball.quaternion.premultiply(dq.setFromAxisAngle(ax,l/.11))}}}}
