// The other players of the group in this world: who they are, where they are, what they wear and drive. What arrives is checked again here:
// anything unknown becomes something ordinary, so nobody can break another player's game with it.
import {validLook,LOOK0} from '../looks.js';import {cleanFace} from '../faces.js';import {fits} from '../trinketlist.js';import {WEAR,HEADS,base} from '../clothes.js';
const HEX=/^#[0-9a-f]{6}$/i,num=(v,a,b,d=a)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,str=v=>typeof v==='string'?v:'',hex=(v,d='')=>HEX.test(v)?v:d;
export const POSES=['idle','talk','fall','dance','work','wave','eat','stand','sit','ride','salam'];
export const WORDS=['السلام عليكم','وعليكم السلام','هلا والله','تعال عندي','جايك الحين','جاهزين؟','جاهز','انتظرني','اتبعني','يالله نسابق','كفو عليك','مشكور','العفو','آسف، ما قصدت','أحتاج فزعة','أبشر','موترك حلو','نروح البحر؟','نشرب كرك؟','لازم أطلع، مع السلامة'];
/** what goes to the others about oneself */
export const pack=(me,look,car)=>({f:me.f?1:0,k:me.skin|0,o:look,c:car?{t:car.t,c:car.c,l:Object.fromEntries(Object.entries(car.l||{}).filter(([k,v])=>v!==LOOK0[k]))}:null});
/** what came about another one, made safe. has = the kinds of vehicles that exist and may be owned; hairs = known hairstyles */
export function unpack(l,{has,hairs,women}){if(!l||typeof l!=='object')l={};const f=l.f===1?1:0,o=l.o&&typeof l.o==='object'?l.o:{},set=WEAR[f?'f':'m'],keys=Object.keys(set),top=str(o.top),head=str(o.head),b0=base(top);
  const r={top:b0&&keys.includes(b0)?top:keys[0],bot:str(o.bot),shoe:str(o.shoe),shy:str(o.shy),head:HEADS[head]?head:f?'':'kumma',out:0,beard:f?0:num(o.beard,0,6,0),bs:str(o.bs),hair:hairs[o.hair]?o.hair:'crop',hc:hex(o.hc),bc:hex(o.bc),gr:num(o.gr,-2,12,0),hz:Array.isArray(o.hz)&&o.hz.length===4&&o.hz.every(v=>Number.isFinite(v)&&v>=0&&v<=260)?o.hz:[],bd:num(o.bd,0,400,0),face:cleanFace(o.face),fat:num(o.fat,-1,1,0),mus:num(o.mus,0,1,0),worn:0};
  r.tk=Array.isArray(o.tk)?o.tk.filter(k=>typeof k==='string'&&fits(k,f)).slice(0,8):[];if(f){r.wh=women[o.wh]?o.wh:'soft_mid';r.bare=o.bare===1?1:0}
  const c=l.c&&typeof l.c==='object'&&has(l.c.t)?{t:l.c.t,c:hex(l.c.c,'#f4f3ef'),l:l.c.l&&typeof l.c.l==='object'?validLook(l.c.l):null}:null;return{f,skin:num(l.k,0,4,0)|0,o:r,car:c}}
const angle=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k};
/** where somebody is at a moment, between two reports, or a little beyond the last one */
export function between(q,t){const n=q.length;if(!n)return null;if(n===1||t<=q[0].t)return q[0].p;for(let i=n-1;i>0;i--){const a=q[i-1],b=q[i];if(t>=b.t){if(i<n-1)continue;const dt=Math.min(.35,(t-b.t)/1000),p=[...b.p],v=p[5];if(Math.abs(v)>.2){p[1]+=Math.sin(p[4])*v*dt;p[3]+=Math.cos(p[4])*v*dt}return p}
    if(t>=a.t){if(a.p[0]!==b.p[0]||Math.hypot(a.p[1]-b.p[1],a.p[3]-b.p[3])>45)return b.p;const k=(t-a.t)/Math.max(1,b.t-a.t),L=j=>a.p[j]+(b.p[j]-a.p[j])*k;return[b.p[0],L(1),L(2),L(3),angle(a.p[4],b.p[4],k),L(5),b.p[6],...(b.p.length>7?[b.p[7]]:[])]}}return q[0].p}
const DELAY=240,NEAR=140;
export function createPeople(A){const all=new Map;let left=0;const{G,scene}=A,ctx={has:A.has,hairs:A.hairs,women:A.women};
  const body=q=>{if(q.man)return q.man;let look;try{look=A.lookOf({f:q.k.f,skin:q.k.skin,key:q.u},q.k.o)}catch{look=A.lookOf({f:q.k.f,skin:q.k.skin,key:q.u},unpack({f:q.k.f},ctx).o)}const p=q.man=Object.assign(A.makePerson(look,q.k.f?.96:1,0),{down:0,net:q.u});p.root.visible=false;scene.add(p.root);return p};
  const strip=q=>{if(q.man){q.man.root.removeFromParent();q.man=null}},park=q=>{const i=G.cars.indexOf(q.car);if(i>=0)G.cars.splice(i,1);q.car=null};
  const ride=(q,p)=>{const w=q.k.car;if(!w)return null;const key=JSON.stringify(w);if(q.car&&q.carKey!==key)park(q);if(!q.car){const c=q.car=A.makeCar(w.t,p[1],p[3],p[4],w.c);c.look=w.l;c.mode='net';c.keep=true;c.parked=false;c.net=q.u;c.y=p[2];q.carKey=key;G.cars.push(c)}return q.car};
  const tag=q=>{if(!q.tag){const e=q.tag=document.createElement('div');e.className='ntag';const b=document.createElement('b'),s=document.createElement('span');b.textContent=q.n;s.hidden=true;e.append(s,b);A.host.append(e)}return q.tag};
  const drop=u=>{const q=all.get(u);if(!q)return;strip(q);if(q.car)park(q);q.tag?.remove();all.delete(u)};
  const V=A.vec;
  return{all,/** looks that came from elsewhere, made safe */plain:l=>unpack(l,ctx),get size(){return all.size},drop,clear(){for(const u of[...all.keys()])drop(u)},
    add(m){drop(m.u);const q={u:m.u,n:String(m.n||'لاعب').slice(0,20),s:m.s,k:unpack(m.l,ctx),q:[],say:'',until:0};if(m.p)q.q.push({t:A.now(),p:m.p});all.set(m.u,q);return q},
    look(u,l){const q=all.get(u);if(!q)return;const o=q.k;q.k=unpack(l,ctx);if(JSON.stringify([o.f,o.skin,o.o])!==JSON.stringify([q.k.f,q.k.skin,q.k.o]))strip(q)},
    move(u,p){const q=all.get(u);if(!q||!Array.isArray(p)||p.length<7||!p.every(Number.isFinite))return;const t=A.now(),e=q.q.at(-1);
      // after a rest the wait is not played as a slow walk
      if(e&&t-e.t>900)q.q.push({t:t-200,p:e.p});q.q.push({t,p});while(q.q.length>10)q.q.shift()},
    say(u,i){const q=all.get(u),t=typeof i==='string'?i.slice(0,120):WORDS[i];if(!q||!t)return null;q.say=t;q.until=A.now()+Math.max(5200,2500+t.length*70);return q},
    where(u){const p=all.get(u)?.at;return p&&p[0]!==2?p:null},
    update(dt,time,eye,max){const t=A.now()-DELAY;const L=[];for(const q of all.values()){const p=between(q.q,t);q.at=p;if(!p)continue;q.d=Math.hypot(p[1]-eye.x,p[3]-eye.z);L.push(q)}L.sort((a,b)=>a.d-b.d);
      L.forEach((q,i)=>{const p=q.at,car=p[0]===1?ride(q,p):null;
        if(car){const s=car.s;s.x=p[1];s.z=p[3];s.h=p[4];s.fwd=p[5];s.vx=Math.sin(p[4])*p[5];s.vz=Math.cos(p[4])*p[5];if(p.length>7)s.steer=p[7];car.parked=false;car.driver=true;car.v=Math.abs(p[5]);car.braking=!!(p[6]&1);car.hz=!!(p[6]&8);car.sig=p[6]&2?-1:p[6]&4?1:0;car.id=q.k.f?q.fid??=A.fem(car):undefined;if(q.man)q.man.root.visible=false}
        else{if(q.car){const c=q.car;c.parked=true;c.driver=false;c.braking=c.hz=false;c.sig=0;c.v=c.s.fwd=c.s.vx=c.s.vz=0;if(Math.hypot(c.s.x-p[1],c.s.z-p[3])>220)park(q)}
          const show=p[0]!==2&&q.d<NEAR&&i<max;if(!show){if(q.man)q.man.root.visible=false;if(p[0]===2){const m=A.inside?.has(q.u)?body(q):null;if(m)A.inside.show(m,p,dt)}else if(q.d>NEAR*2)strip(q)}else{const m=body(q);if(m.root.parent!==scene){scene.add(m.root);m.root.rotation.x=0;m.mv3=null;m.asleep=0;m.chair=null}m.root.visible=true;m.x=p[1];m.y=p[2];m.z=p[3];m.h=p[4];m.pose=POSES[p[6]]||'idle';m.animate(dt,Math.min(9,Math.abs(p[5])),time);m.sync()}}})},
    tags(cam,w,h,home){for(const q of all.values()){const p=q.at,e=tag(q);let on=!!p&&(home?p[0]===2&&A.inside.has(q.u):p[0]!==2&&q.d<70);if(on){V.set(p[1],p[2]+(p[0]===1?(q.car?.t.roof||1.5)+.45:2.08),p[3]).project(cam);on=V.z<1&&Math.abs(V.x)<.97&&Math.abs(V.y)<.94}if(e.hidden!==!on)e.hidden=!on;if(!on)continue;const s=e.firstChild,say=q.until>A.now();if(s.hidden===say)s.hidden=!say;if(say&&s.textContent!==q.say)s.textContent=q.say;e.style.transform=`translate(-50%,-100%) translate(${((V.x*.5+.5)*w).toFixed(1)}px,${((.5-V.y*.5)*h).toFixed(1)}px)`}},
    dots(g,r,names){for(const q of all.values())if(q.at&&q.at[0]!==2){g.beginPath();g.arc(q.at[1],q.at[3],r,0,7);g.fillStyle='#1fa79a';g.fill();g.lineWidth=r*.35;g.strokeStyle='#fff';g.stroke();if(names){g.save();g.font=`700 ${r*2}px "Readex Pro",Tahoma,sans-serif`;g.textAlign='center';g.textBaseline='bottom';g.lineWidth=r*.7;g.strokeStyle='#fff';g.strokeText(q.n,q.at[1],q.at[3]-r*1.5);g.fillStyle='#0d5a52';g.fillText(q.n,q.at[1],q.at[3]-r*1.5);g.restore()}}}}}
/** the same sky and the same hour for everyone, from the clock of the server alone */
export const hourAt=ms=>(ms/50000+8)%24;
export function skyAt(ms){const n=Math.floor(ms/240000),h=hourAt(n*240000);let s=n*2654435761>>>0;s^=s>>>15;s=Math.imul(s,2246822519)>>>0;s^=s>>>13;const r=(s>>>0)/4294967296;return h>4&&h<7&&r<.3?'fog':r<.62?'clear':r<.82?'cloud':r<.92?'rain':h>10&&h<17?'dust':'cloud'}
