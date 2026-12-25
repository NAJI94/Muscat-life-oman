// Engine sounds: loops worked out in exhaust.js from each engine's firing pulses and recorded pipes, one low and one high, blended with the revs.
// The workshop's exhaust, headers and pop tune change them. Cars in the street are placed in space: brighter when near, dull when far, bent in pitch as they pass.
import {clamp,lerp} from './util.js';
import {KIND,SYSTEM,HEADER,VOICES,RATE,hash,pipes,engineLoop,pop} from './exhaust.js';
const WHICH={wrangler:'v6',rubicon:'v6',bronco:'v6',def110:'dsl',def21:'i6',lc200:'v8',lc300:'v6',lj70:'dsl',ranger:'dsl',runner4:'v6',runner06:'v8',tacoma:'v6',trackhawk:'v8s',def90:'dsl',willysmb:'i4',luaz:'i4',
  p208:'i4',s3:'i4s',compass:'i4',v60p:'i6',gt86:'gt86s',modely:'ev',deville:'v8',fleet80:'v8',z280:'i6',delorean:'v6',golf2:'i4',e2200:'dsl',bmw326:'i6',fiat147:'i4',stepvan:'dsl',sprint19:'dsl',v60n:'i4',volvo240:'i4',c10:'v8',a1:'i4',p992:'gt3',vwbus:'h4',gt500e:'v8',crownvic:'v8',uno:'i4',townbus:'trk',w461:'v8',eg6:'i4v',bongo:'dsl',rs5:'v6',grsupra:'i6',etalon:'trk',etrongt:'ev',cb500x:'twin',bros:'twin',knuckle:'twin',vespa:'twin',smoto:'twin',yz450:'twin',vario:'i4',naked:'bv4',cruiser:'twin',iron883:'twin',gsxr750:'bv4',motocompo:'i4',dt125:'twin',fatboy90:'twin',sx125:'twin',fz16:'twin',nightrod:'twin',
  pick78:'i4',lada07:'i4',octa1:'i4',taxi58:'i6',doblo:'i4',zuk:'i4',cor14:'i4',ae92:'i4s',titan:'trk',seagull:'ev',xj350:'v6',crv17:'i4',iroc:'v8',corhyb:'i4',odyssey:'v6',e36:'i6',crv25:'i4',rav4:'i4',must65:'v8',ftype:'v8',mazda6:'i4',logan:'i4',frvan:'i4',e30:'i4s',dina:'trk',citybus:'trk',esteem:'i4',e34:'i6',e90:'i4',ae86:'i4s',p408:'i4',lc70:'i6',modelt:'i4',quattro:'quat',cyber2:'ev',crf:'twin',jawa:'twin',
  accent:'i4',swift:'i4',w211:'v6',mx5:'i4',integra:'i4s',rx7fc:'rot',rx8:'rot',nvan:'dsl',malibu:'i4',navara:'dsl',s15:'s14s',willys:'i4',a4n:'i4',traverse:'v6',camaro:'v8',must15:'stang',cls:'i6',zproto:'v6',c7:'v8',x5m:'v8t',m5cs:'v8t',v8wag:'v8',brabus:'v8',count:'v12',sl300:'i6',testa:'v12f',gto288:'v8f',fordgt:'v6',aventador:'avent',revuelto:'v12',chiron2:'w16',s800:'i4s',evan:'dsl',qallab:'trk',nadhafa:'trk',ecolin:'trk',itfa:'trk',cb750:'bv4',hd72:'twin',pcx:'i4',cb500:'twin',zx6:'bv4',
  fh750:'trk',octavia:'i4',a4:'i4',passat:'i4',crown:'i6',innova:'i4',xc60:'i4',e190:'i4s',lc:'v8',gle:'i6',maybach:'v12',ghost:'v12',phantom:'v12',corolla:'i4',civic:'i4s',camry:'i4',creta:'i4',eclass:'i6',a5:'i4s',taxi:'i4',legacy:'h4',celica:'i4s',sti:'stis',m3e46:'i6',evo:'i4s',haval:'i4',g70:'v6',zeekrx:'ev',rx7:'rx7s',model3:'ev',cayman:'f6',s90:'i4',m4:'m4s',hellcat:'v8s',c63:'c63s',a7:'v6',zeekr7x:'ev',nsx:'v6',eqe:'ev',e63:'v8t',taycan:'ev',db11:'v12',gtr:'v8t',huracan:'hura',mc720:'v8f',lfa:'v10l',svj:'v12',zonda:'v12f',
  hilux:'dsl',siyana:'dsl',fj:'v6',lcgr:'v6',police:'v6',x5:'i6',raptor:'v8',gclass:'v8',p930:'f6',turbos:'f6',f40:'f40s',supra:'jz',r34:'r33s',c8:'v8',amggt:'v8t',r8:'v10',chall:'v8',gt500:'v8',van:'dsl',hafila:'dsl',esaaf:'dsl',panigale:'bv4',fatboy:'twin'};
// what is heard: the car's own engine, or the famous one the workshop tuned it to; an electric car stays silent
export const voiceOf=(t,L)=>{const k=kindOf(t);return KIND[k].ev?k:VOICES[L?.vo||0]||k};
export const kindOf=t=>t.truck?'trk':WHICH[t.id]||(t.cls==='s'?'i6':t.cls==='u'?'v6':'i4');
const GEAR=[0,8,16,26,36,52];
// revs 0..1 from speed, for cars whose gearbox is not simulated
export function revs(v,vmax,n=5){const k=vmax/50;let g=1;while(g<n&&v>GEAR[g]*k*.93)g++;const lo=GEAR[g-1]*k*.62,hi=GEAR[g]*k;return clamp((v-lo)/(hi-lo),0,1)}
const TURBO=/^(evo|sti|legacy|supra|r34|rx7|rx7fc|s15|e90|m4|m3e46x|a7|octavia|a4|a4n|passat|p930|turbos|f40|gt500|m5cs|x5m|e63|v8wag|brabus|mc720|fordgt|quattro|raptor|hilux|navara|lc70)$/;
// pop tunes: gap between shots, how long after lifting, sizes to draw from, loudness, a shot on each gear change
// dead: how fast the shots thin out; volley: strong ones one after the other right after the lift; even: a steady beat; idle: goes on while the throttle is shut
export const POPS=[null,{gap:[.05,.17],dur:1,z:[0],v:.4},{gap:[.07,.2],dur:1.6,z:[0,1,1],v:.7,shift:1,volley:2},{gap:[.08,.25],dur:2.2,z:[1,1,2],v:1,shift:2,fire:1,volley:3},
  {gap:[.2,.34],dur:2.6,z:[3],v:1.25,shift:3,fire:1,volley:4,even:1},{gap:[.045,.062],dur:1.3,z:[4,0,4],v:.72,shift:4,volley:6,even:1,fire:1},{gap:[.06,.3],dur:4.5,z:[1,3,2,0,3],v:1.1,shift:2,fire:1,volley:2,idle:1},{gap:[.1,.13],dur:1.7,z:[3,1,1,3,1,1],v:1,shift:3,fire:1,volley:3,even:1},{gap:[.035,.075],dur:2.4,z:[0,0,0,1],v:.55,shift:1},{gap:[.5,.7],dur:.05,z:[2],v:.95,shift:2,fire:1},{gap:[.04,.4],dur:2.6,z:[0,1,2,3,4,0,4],v:1.05,shift:3,fire:1,volley:3}];
// the same tunes again, softer and louder
for(const k of[.55,1.4])for(let i=1;i<11;i++)POPS.push({...POPS[i],v:POPS[i].v*k});
let PF=null;try{PF=import.meta.glob('./assets/snd/pipes.bin',{eager:true,query:'?url',import:'default'})}catch{}
const purl=()=>PF?PF['./assets/snd/pipes.bin']:new URL('./assets/snd/pipes.bin',import.meta.url).href;
export function createEngines(A,out,noise){
  /* ---- the bank: loops are made one at a time by a worker, or between frames where there is none ---- */
  const bank=new Map,want=[];let W=null,P=null,busy=null,ready=false,shots=null,n0=0;
  const buffer=d=>{const b=A.createBuffer(1,d.length,RATE);b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d);return b};
  const done=m=>{const j=busy;busy=null;if(!j)return;if(j.pop){shots=[0,1,2,3,4].map(z=>m.data.filter((q,i)=>j.pop[i][0]===z).map(buffer))}else{const e=bank.get(j.key);if(e){const q='abc'[+j.hi];e[q]=buffer(m.data[0]);e['r'+q]=m.rpm}}pump()};
  function pump(){if(busy||!ready||!want.length)return;busy=want.shift();busy.id=++n0;if(W)W.postMessage(busy);else{const j=busy;setTimeout(()=>{const r=j.pop?{data:j.pop.map(([z,q])=>pop(P,z,q))}:(q=>({data:[q.data],rpm:q.rpm}))(engineLoop(P,j.kind,j.o,j.rpm));done(r)},30)}}
  const list=[0,1,2,3,4].flatMap(z=>[1,2,3,4,5].map(s=>[z,s]));
  fetch(purl()).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const main=()=>{W=null;P??=pipes(b.slice(0));ready=true;if(busy){want.unshift(busy);busy=null}pump()};
    try{W=new Worker(new URL('./exhaust.worker.js',import.meta.url),{type:'module'});W.onmessage=e=>done(e.data);W.onerror=main;W.postMessage({pipes:b.slice(0)});ready=true;pump()}catch{main()}}).catch(()=>{});
  want.push({pop:list});
  // the two loops of an engine with its exhaust; asked for once, kept while there is room
  function loops(kind,sys,head,seed,near){const key=kind+sys+head+'_'+seed+(near?'n':'');let e=bank.get(key);if(!e){e={t:0};bank.set(key,e);const K=KIND[kind],o={sys,head,seed};for(const hi of K.ev?[0]:near&&K.hi>6000?[0,1,2]:[0,1])want.push({key,kind,o,hi,rpm:hi===2?K.hi*.93:hi?Math.min(4600,K.hi*.62):1500});if(near&&K.hi>6000)e.top=1;if(bank.size>26){let old=null;for(const[q,v]of bank)if(q!==key&&(!old||v.t<bank.get(old).t))old=q;bank.delete(old);for(let i=want.length-1;i>=0;i--)if(want[i].key===old)want.splice(i,1)}pump()}e.t=A.currentTime;return e}
  const whole=(e,ev)=>e.a&&(e.b||ev)&&(e.c||!e.top);
  /* ---- one voice: exhaust through a filter that opens with the throttle, intake air, tyres, and the shots in the pipe ---- */
  function voice(space){const lp=A.createBiquadFilter(),g=A.createGain(),hs=A.createBufferSource(),hf=A.createBiquadFilter(),hg=A.createGain(),road=A.createBufferSource(),rf=A.createBiquadFilter(),rg=A.createGain();lp.type='lowpass';lp.Q.value=.4;g.gain.value=hg.gain.value=rg.gain.value=0;hs.buffer=road.buffer=noise;hs.loop=road.loop=true;hf.type='bandpass';hf.Q.value=.7;rf.type='bandpass';rf.frequency.value=700;rf.Q.value=.35;
    let to=out,pan=null,air=null;if(space){pan=A.createPanner();pan.panningModel=space>1?'HRTF':'equalpower';pan.distanceModel='inverse';pan.refDistance=5;pan.rolloffFactor=1.15;pan.maxDistance=400;air=A.createBiquadFilter();air.type='lowpass';air.frequency.value=9000;air.connect(pan);pan.connect(out);to=air}
    lp.connect(g);g.connect(to);hs.connect(hf);hf.connect(hg);hg.connect(to);road.connect(rf);rf.connect(rg);rg.connect(to);hs.start(0,Math.random());road.start(0,Math.random()*1.5);
    let cur=null,k='',S=SYSTEM[0],pp=0,lc=0,key='',ask=null,over=0,gap=0,armed=0,pr=0,cutT=0,cut=false,turbo=false,nr=0,full=1,vol0=0,pi=0;
    const start=e=>{const t=A.currentTime,old=cur;cur={kind:k};for(const q of['a','b','c'])if(e[q]){const n=A.createBufferSource(),v=A.createGain();n.buffer=e[q];n.loop=true;v.gain.value=0;n.connect(v);v.connect(lp);n.start(0,Math.random());cur[q]=n;cur['g'+q]=v;cur['r'+q]=e['r'+q]}if(old)for(const q of['a','b','c'])if(old[q]){old['g'+q].gain.setTargetAtTime(0,t,.05);old[q].stop(t+.35);const v=old['g'+q];old[q].onended=()=>v.disconnect()}};
    const V={pan,air,get wait(){return!cur||!!ask},
      // look: what the workshop fitted {xs system, hh headers, pp pops, lc limiter}
      kind(t,L,near){const q=voiceOf(t,L),xs=L?.xs||0,hh=L?.hh||0;pp=L?.pp||0;lc=L?.lc||0;turbo=TURBO.test(t.id);const id=near?hash(t.id)%997:hash(t.id)%3,n=q+xs+hh+id;if(n!==key){key=n;k=q;S=SYSTEM[xs];nr=near;ask=loops(q,xs,hh,id,near)}if(ask){ask=loops(k,xs,hh,id,nr);if(whole(ask,KIND[k].ev)){start(ask);ask=null}}},
      shot(z,v,at=0){const L=shots?.[z];if(!L)return;const n=A.createBufferSource(),q=A.createGain();n.buffer=L[Math.random()*L.length|0];n.playbackRate.value=.84+Math.random()*.38;q.gain.value=v;n.connect(q);q.connect(to);n.start(A.currentTime+at);n.onended=()=>q.disconnect()},
      sigh(v){const t=A.currentTime,n=A.createBufferSource(),f=A.createBiquadFilter(),q=A.createGain();n.buffer=noise;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(1500,t+.28);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.015);q.gain.exponentialRampToValueAtTime(.0001,t+.32);n.connect(f);f.connect(q);q.connect(to);n.start(t,Math.random());n.stop(t+.35);n.onended=()=>q.disconnect()},
      // r revs 0..1, load 0..1, v metres a second, dop pitch bend; lim: revs at which the limiter cuts. Returns the size of a flame, 0 for none
      set(t,r,load,v,vol,dop=1,rub=0,dt=.016,lim=2){const K=KIND[cur?.kind];if(!K)return 0;const s=(p,x,q=.05)=>p.setTargetAtTime(Number.isFinite(x)?x:0,t,q);let fire=0;
        if(K.ev){s(cur.a.playbackRate,clamp((.3+v*.022)*dop,.05,1.35));s(cur.ga.gain,1);s(lp.frequency,1500);s(g.gain,vol*K.v*clamp(v/9,0,1)*(.025+load*.07));s(hg.gain,0)}
        else{const T=POPS[pp],nat=!T&&K.pop&&S.open>1?K.pop*.7:0,say=(z,x,at)=>{V.shot(z,vol*x*(.7+.6*Math.random())*(.55+.25*S.v),at);if(T?.fire&&z)fire=Math.max(fire,z)};
          if(load>.45&&r>.32)armed=Math.min(1,armed+dt*3);else if(load<.16){if(armed>.35&&r>.28){over=full=(T?T.dur:nat?.5:0)*(.55+r*.6);vol0=T?.volley||0;pi=0;gap=.03;if(turbo&&r>.35)V.sigh(vol*(.05+.05*pp)*r)}armed=0}
          if(load>.3)over=0;if(over>0){over-=dt;if((gap-=dt)<0&&(r>.12||T?.idle)){const G=T?T.gap:[.09,.26],u=1-clamp(over/full,0,1);gap=T?.even?lerp(G[0],G[1],Math.random()*.5)*(1+u*.7):vol0>0?lerp(G[0],G[1],.25+Math.random()*.2):lerp(G[0],G[1],Math.random()**1.5)*(1+u*.9);if(T){const z=vol0>0?Math.max(...T.z):T.z[T.even?pi++%T.z.length:Math.random()*T.z.length|0];vol0--;say(z,T.v*(z===2||z===3?1.15:1)*(1-u*.45));if(!T.even&&Math.random()<.4)say(0,T.v*.6,.025+Math.random()*.04)}else say(0,.2*nat)}}
          if(T?.shift&&pr-r>.12&&load>.5&&pr>.6)say(T.shift,T.v*.9);pr=r;
          if(r>=lim&&load>.4){if((cutT-=dt)<0){cut=!cut;cutT=cut?.05:.038;if(cut&&(T||lc)&&Math.random()<.75)say(T?T.z[Math.random()*T.z.length|0]:0,(T?T.v:.4)*.8)}}else{cut=false;cutT=0}
          const rpm=lerp(K.low,K.hi,r)*(cut?.965:1),x=clamp((rpm/1500-1.35)/1.15,0,1),shut=S.valve?1-clamp(load*1.5+r*.9-.75,0,1):0,op=lerp(S.open,.75,shut),loud=lerp(S.v,.72,shut);
          s(cur.a.playbackRate,rpm/cur.ra*dop,.03);s(cur.b.playbackRate,rpm/cur.rb*dop,.03);const y=cur.gc?clamp((rpm/cur.rb-1.12)/.4,0,1):0;s(cur.ga.gain,Math.cos(x*Math.PI/2));s(cur.gb.gain,Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2));if(cur.gc){s(cur.c.playbackRate,rpm/cur.rc*dop,.03);s(cur.gc.gain,Math.sin(y*Math.PI/2))}
          s(lp.frequency,clamp((420+r*2900*(1.15-K.dark)+load*2500*(1.2-K.dark))*op*dop,200,13000));s(g.gain,vol*K.v*loud*(cut?.3:1)*(.17+r*.15+load*.2),cut?.008:.04);s(hf.frequency,900+rpm*.32);s(hg.gain,vol*K.hiss*load*(.01+r*.05))}
        s(rf.frequency,(260+v*7)*dop);s(rg.gain,vol*clamp(v/34,0,1)**1.5*(rub||.16));return fire},
      hush(t){over=armed=0;for(const q of[g,hg,rg])q.gain.setTargetAtTime(0,t,.08)}};return V}
  let mine=null,street=[],fly=0,demo=null;const near=[];
  // some of the young drivers have been to the workshop too
  const fitted=c=>{if(c.look)return c.look;if(c.snd===undefined){const q=Math.random(),s=c.t.cls==='s',m=c.t.cls==='m';c.snd=c.t.truck||c.t.wear||c.t.svc?null:s&&q<.5||q<.13?{xs:1+(Math.random()*(SYSTEM.length-1)|0),hh:Math.random()*HEADER.length|0,pp:1+(Math.random()*(POPS.length-1)|0)}:(s||m)&&q<.7?{xs:1,hh:0,pp:0}:null}return c.snd};
  return{KIND,
    // o: car, revs, throttle, speed, look, hand brake. Standing on the hand brake the engine spins free, up to the limiter
    drive(o,t,dt=.016){mine??=voice(0);if(!o){mine.hush(t);fly=0;return 0}mine.kind(o.t,o.look,1);const free=o.v<1.6,lim=free?[.9,.58,.78][o.look?.lc||0]:1.01,to=free&&o.hand?o.gas*1.05:o.rev;fly+=clamp(to-fly,-dt*(free?1.5:7),dt*(free?2.6+(o.look?.hh?.6:0):6));if(free&&fly>lim)fly=lim-Math.random()*.02;
      return mine.set(t,clamp(fly,0,1),free&&!o.hand?o.gas*.4:o.gas,o.v,.62,1,.1,dt,free&&o.hand?lim-.03:lim)},
    // the workshop lets the engine be heard before it is paid for
    demo(c,look){mine??=voice(0);demo={c,look,t:0,r:0}},get playing(){return!!demo},get waiting(){return!mine||mine.wait},stop(){demo=null;mine?.hush(A.currentTime)},
    show(dt){if(!demo)return 0;const D=demo,t=A.currentTime,K=KIND[voiceOf(D.c,D.look)];mine.kind(D.c,D.look,1);if(mine.wait&&(D.w=(D.w||0)+dt)<5)return 0;D.t+=dt;
      const u=D.t,lc=D.look?.lc,gas=K.ev?0:u<.7?0:u<.95?.9:u<1.7?0:u<1.95?.95:u<2.7?0:u<(lc?5.6:4.3)?1:0,lim=[.93,.62,.8][lc||0];D.r+=clamp((gas?1.03:0)-D.r,-dt*(D.r>.4?.62:.45),dt*(u<2.6?2.3:.8));if(D.r>lim)D.r=lim;const f=mine.set(t,D.r,gas,K.ev?Math.min(24,u*7):0,.8,1,.001,dt,lim-.02);if(u>(lc?8:6.8)){demo=null;mine.hush(t)}return f},
    // ear: position, velocity and heading of the listener
    traffic(cars,ear,t,n=5){const L=A.listener;if(L.positionX){L.positionX.setTargetAtTime(0,t,.02);const fx=Math.sin(ear.yaw),fz=Math.cos(ear.yaw);L.forwardX.setTargetAtTime(fx,t,.03);L.forwardZ.setTargetAtTime(fz,t,.03);L.forwardY.value=0;L.upY.value=1}else L.setOrientation?.(Math.sin(ear.yaw),0,Math.cos(ear.yaw),0,1,0);
      near.length=0;for(const c of cars){if(c===ear.car||c.parked||c.stand||c.show&&!c.siren||c.mode==='parked')continue;const dx=c.s.x-ear.x,dz=c.s.z-ear.z,d2=dx*dx+dz*dz;if(d2<16900)near.push([d2,c,dx,dz])}near.sort((a,b)=>a[0]-b[0]);const pick=near.slice(0,n),keep=new Set(pick.map(q=>q[1]));
      while(street.length<n)street.push({v:voice(street.length<2?2:1),c:null});for(const s of street)if(s.c&&!keep.has(s.c)){s.c=null;s.v.hush(t)}
      for(const[d2,c,dx,dz]of pick){let s=street.find(q=>q.c===c);if(!s){s=street.find(q=>!q.c);if(!s)continue;s.c=c;s.ld=0;s.sp=undefined}s.v.kind(c.t,fitted(c));const d=Math.sqrt(d2)||.1,vx=c.s.vx||0,vz=c.s.vz||0,sp=Math.hypot(vx,vz),app=((ear.vx-vx)*dx+(ear.vz-vz)*dz)/d,dop=clamp(343/(343-app*1.25),.72,1.42),acc=clamp((sp-(s.sp??sp))/Math.max(.016,ear.dt)/4,-.2,1);s.sp=sp;s.ld=lerp(s.ld||0,Math.max(.12,acc),.08);const y=(c.y||0)-ear.y+.6,P=s.v.pan;if(P.positionX){P.positionX.setTargetAtTime(dx,t,.03);P.positionY.setTargetAtTime(y,t,.03);P.positionZ.setTargetAtTime(dz,t,.03)}else P.setPosition(dx,y,dz);
        s.v.air.frequency.setTargetAtTime(clamp(16000*Math.exp(-d/42),500,14000)*(ear.in?.45:1),t,.06);s.v.set(t,revs(sp,c.t.vmax),s.ld,sp,ear.in?.62:1.05,dop,.55,ear.dt)}},
    hush(t){mine?.hush(t);for(const s of street){s.v.hush(t);s.c=null}}}}
