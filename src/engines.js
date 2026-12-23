// Engine sounds: each kind of engine is worked out from its own firing pulses, then played faster or slower with the revs.
// Cars in the street are placed in space: louder and brighter when near, dull when far, and the pitch bends as they fly past.
import {clamp,lerp} from './util.js';
// cyl: pulses in two turns; un: uneven firing; low, hi: revs per minute; dark: softness; growl: rough low part; hiss: intake air
const KIND={
  i4:{fire:[0,1,2,3],n:4,low:850,hi:6600,body:[95,240,620],dark:.62,growl:.25,hiss:.3,v:.8},
  i4s:{fire:[0,1,2,3],n:4,low:950,hi:7800,body:[110,330,900],dark:.42,growl:.4,hiss:.4,v:1},
  h4:{fire:[0,.72,2,2.72],n:4,low:900,hi:7200,body:[85,210,560],dark:.45,growl:.6,hiss:.3,v:1},
  i6:{fire:[0,1,2,3,4,5],n:6,low:800,hi:7200,body:[90,260,760],dark:.48,growl:.3,hiss:.35,v:.95},
  v6:{fire:[0,1.08,2,3.08,4,5.08],n:6,low:760,hi:6500,body:[85,230,650],dark:.55,growl:.4,hiss:.3,v:.9},
  f6:{fire:[0,1,2,3,4,5],n:6,low:900,hi:8600,body:[130,420,1250],dark:.3,growl:.45,hiss:.4,v:1},
  v8:{fire:[0,1.35,2,3,4.35,5,6,7.35],n:8,low:680,hi:6600,body:[58,150,420],dark:.5,growl:.85,hiss:.25,v:1.15},
  v8f:{fire:[0,1,2,3,4,5,6,7],n:8,low:900,hi:8600,body:[120,380,1300],dark:.28,growl:.4,hiss:.4,v:1.05},
  v10:{fire:[0,1.12,2,3.12,4,5.12,6,7.12,8,9.12],n:10,low:950,hi:8800,body:[140,460,1500],dark:.24,growl:.45,hiss:.4,v:1.08},
  v12:{fire:[0,1,2,3,4,5,6,7,8,9,10,11],n:12,low:900,hi:8700,body:[130,480,1700],dark:.24,growl:.35,hiss:.45,v:1.05},
  dsl:{fire:[0,1,2,3],n:4,low:720,hi:4200,body:[70,190,900],dark:.6,growl:.55,hiss:.2,knock:1,v:1},
  trk:{fire:[0,1,2,3,4,5],n:6,low:560,hi:2500,body:[48,120,520],dark:.62,growl:.9,hiss:.3,knock:1.2,v:1.35},
  twin:{fire:[0,.78],n:2,low:780,hi:5600,body:[55,140,430],dark:.5,growl:1.1,hiss:.2,v:1.2},
  bv4:{fire:[0,.5,2,2.55],n:4,low:1300,hi:13500,body:[150,520,1700],dark:.25,growl:.5,hiss:.45,v:1},
  ev:{ev:1,low:0,hi:12000,v:.5}
};
const WHICH={mazda6:'i4',logan:'i4',frvan:'i4',e30:'i4s',dina:'trk',citybus:'trk',esteem:'i4',e34:'i6',e90:'i4',ae86:'i4s',p408:'i4',lc70:'i6',modelt:'i4',quattro:'i4s',cyber2:'ev',crf:'twin',jawa:'twin',
  accent:'i4',swift:'i4',w211:'v6',mx5:'i4',integra:'i4s',rx7fc:'i6',rx8:'i6',nvan:'dsl',malibu:'i4',navara:'dsl',s15:'i4s',willys:'i4',a4n:'i4',traverse:'v6',camaro:'v8',must15:'v8',cls:'i6',zproto:'v6',c7:'v8',x5m:'v8',m5cs:'v8',v8wag:'v8',brabus:'v8',count:'v12',sl300:'i6',testa:'v12',gto288:'v8f',fordgt:'v6',aventador:'v12',revuelto:'v12',chiron2:'v12',s800:'i4s',evan:'dsl',qallab:'trk',nadhafa:'trk',ecolin:'trk',itfa:'trk',cb750:'bv4',hd72:'twin',pcx:'i4',cb500:'twin',zx6:'bv4',
  fh750:'trk',octavia:'i4',a4:'i4',passat:'i4',crown:'i6',innova:'i4',xc60:'i4',e190:'i4s',lc:'v8',gle:'i6',maybach:'v12',ghost:'v12',phantom:'v12',corolla:'i4',civic:'i4s',camry:'i4',creta:'i4',eclass:'i6',a5:'i4s',taxi:'i4',legacy:'h4',celica:'i4s',sti:'h4',m3e46:'i6',evo:'i4s',haval:'i4',g70:'v6',zeekrx:'ev',rx7:'i6',model3:'ev',cayman:'f6',s90:'i4',m4:'i6',hellcat:'v8',c63:'v8',a7:'v6',zeekr7x:'ev',nsx:'v6',eqe:'ev',e63:'v8',taycan:'ev',db11:'v12',gtr:'v8',huracan:'v10',mc720:'v8f',lfa:'v10',svj:'v12',zonda:'v12',
  hilux:'dsl',siyana:'dsl',fj:'v6',lcgr:'v6',police:'v6',x5:'i6',raptor:'v8',gclass:'v8',p930:'f6',turbos:'f6',f40:'v8f',supra:'i6',r34:'i6',c8:'v8',amggt:'v8',r8:'v10',chall:'v8',gt500:'v8',van:'dsl',hafila:'dsl',esaaf:'dsl',panigale:'bv4',fatboy:'twin'};
export const kindOf=t=>t.truck?'trk':WHICH[t.id]||(t.cls==='s'?'i6':t.cls==='u'?'v6':'i4');
const GEAR=[0,8,16,26,36,52];
// revs 0..1 from speed, for cars whose gearbox is not simulated
export function revs(v,vmax,n=5){const k=vmax/50;let g=1;while(g<n&&v>GEAR[g]*k*.93)g++;const lo=GEAR[g-1]*k*.62,hi=GEAR[g]*k;return clamp((v-lo)/(hi-lo),0,1)}
export function createEngines(A,out,noise){
  const SR=A.sampleRate,bank=new Map;
  // sixteen cycles, no two alike, so that the ear hears an engine and not a note
  function wave(k){if(bank.has(k))return bank.get(k);const K=KIND[k],RPM=1500,cyc=120/RPM*SR|0,N=12,L=cyc*N,b=A.createBuffer(1,L,SR),d=b.getChannelData(0);let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647;
    if(K.ev){for(let i=0;i<L;i++){const t=i/SR;d[i]=.5*Math.sin(6.2832*Math.round(410*L/SR)/(L/SR)*t)+.22*Math.sin(6.2832*Math.round(823*L/SR)/(L/SR)*t)+.1*Math.sin(6.2832*Math.round(1240*L/SR)/(L/SR)*t)}bank.set(k,b);return b}
    const p=new Float32Array(L);for(let c=0;c<N;c++)for(const[q,f]of K.fire.entries()){const at=(c+f/K.n)*cyc+(R()-.5)*cyc*.006,amp=(.86+.28*R())*(q%2?1-.12*K.growl:1),w=cyc/K.n*.22*(1+K.dark);for(let i=0;i<w*4;i++){const j=(Math.round(at)+i+L)%L,x=i/w;p[j]+=amp*x*Math.exp(1-x*2.1)*2.1}if(K.knock)for(let i=0;i<SR*.003;i++)p[(Math.round(at)+i+L)%L]+=(R()-.5)*K.knock*.5*Math.exp(-i/(SR*.0008))}
    // pipes and body ring at a few pitches; go round twice so that the loop has no seam
    const y=new Float32Array(L);K.body.forEach((f,m)=>{const r=Math.exp(-Math.PI*(f*.55)/SR),a1=2*r*Math.cos(6.2832*f/SR),a2=-r*r,g=(1-r)*[2.4*(.6+K.growl),1.5,1.0*(1.1-K.dark)][m]*2;let y1=0,y2=0;for(let z=0;z<2*L;z++){const i=z%L,v=p[i]*g+a1*y1+a2*y2;y2=y1;y1=v;if(z>=L)y[i]+=v}});
    let m=0,hp=0,s=0;for(const v of y)s+=v;s/=L;for(let i=0;i<L;i++){d[i]=Math.tanh((y[i]-s)*(.9+K.growl*.8));hp+=d[i]}hp/=L;for(let i=0;i<L;i++){d[i]-=hp;m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<L;i++)d[i]*=.8/m;bank.set(k,b);return b}
  // one voice: exhaust and intake through a filter that opens with the throttle
  function voice(space){const src=A.createBufferSource(),lp=A.createBiquadFilter(),g=A.createGain(),hs=A.createBufferSource(),hf=A.createBiquadFilter(),hg=A.createGain(),road=A.createBufferSource(),rf=A.createBiquadFilter(),rg=A.createGain();lp.type='lowpass';lp.Q.value=.4;g.gain.value=hg.gain.value=rg.gain.value=0;hs.buffer=road.buffer=noise;hs.loop=road.loop=src.loop=true;hf.type='bandpass';hf.Q.value=.7;rf.type='bandpass';rf.frequency.value=700;rf.Q.value=.35;
    let to=out,pan=null,air=null;if(space){pan=A.createPanner();pan.panningModel=space>1?'HRTF':'equalpower';pan.distanceModel='inverse';pan.refDistance=5;pan.rolloffFactor=1.15;pan.maxDistance=400;air=A.createBiquadFilter();air.type='lowpass';air.frequency.value=9000;air.connect(pan);pan.connect(out);to=air}
    lp.connect(g);g.connect(to);hs.connect(hf);hf.connect(hg);hg.connect(to);road.connect(rf);rf.connect(rg);rg.connect(to);hs.start(0,Math.random());road.start(0,Math.random()*1.5);let cur=null,k='';
    return{pan,air,kind(q){if(q===k)return;k=q;const n=A.createBufferSource();n.buffer=wave(q);n.loop=true;n.connect(lp);n.start(0,Math.random()*n.buffer.duration);cur?.stop();cur=n},
      // r revs 0..1, load 0..1, v metres a second, dop pitch bend, near 0..1
      set(t,r,load,v,vol,dop=1,rub=0){const K=KIND[k];if(!K||!cur)return;const s=(p,x,q=.05)=>p.setTargetAtTime(Number.isFinite(x)?x:0,t,q);if(K.ev){s(cur.playbackRate,clamp((.18+v*.045)*dop,.05,4));s(lp.frequency,2600);s(g.gain,vol*K.v*clamp(v/9,0,1)*(.05+load*.1));s(hg.gain,0)}else{const rpm=lerp(K.low,K.hi,r);s(cur.playbackRate,rpm/1500*dop);s(lp.frequency,clamp((320+r*2600*(1.15-K.dark)+load*2100*(1.2-K.dark))*dop,200,12000));s(g.gain,vol*K.v*(.16+r*.17+load*.2));s(hf.frequency,900+rpm*.32);s(hg.gain,vol*K.hiss*load*(.01+r*.05))}s(rf.frequency,(420+v*18)*dop);s(rg.gain,vol*clamp(v/34,0,1)**1.5*(rub||.16))},
      hush(t){for(const q of[g,hg,rg])q.gain.setTargetAtTime(0,t,.08)}}}
  let mine=null,street=[],hd=false;const near=[];
  return{KIND,drive(o,t){mine??=voice(0);if(!o){mine.hush(t);return}mine.kind(kindOf(o.t));mine.set(t,o.rev,o.gas,o.v,.62,1,.1)},
    // ear: position, velocity and heading of the listener
    traffic(cars,ear,t,n=5){const L=A.listener;if(L.positionX){L.positionX.setTargetAtTime(0,t,.02);const fx=Math.sin(ear.yaw),fz=Math.cos(ear.yaw);L.forwardX.setTargetAtTime(fx,t,.03);L.forwardZ.setTargetAtTime(fz,t,.03);L.forwardY.value=0;L.upY.value=1}else L.setOrientation?.(Math.sin(ear.yaw),0,Math.cos(ear.yaw),0,1,0);
      near.length=0;for(const c of cars){if(c===ear.car||c.parked||c.stand||c.show&&!c.siren||c.mode==='parked')continue;const dx=c.s.x-ear.x,dz=c.s.z-ear.z,d2=dx*dx+dz*dz;if(d2<16900)near.push([d2,c,dx,dz])}near.sort((a,b)=>a[0]-b[0]);const pick=near.slice(0,n),keep=new Set(pick.map(q=>q[1]));
      while(street.length<n)street.push({v:voice(street.length<2?2:1),c:null});for(const s of street)if(s.c&&!keep.has(s.c)){s.c=null;s.v.hush(t)}
      for(const[d2,c,dx,dz]of pick){let s=street.find(q=>q.c===c);if(!s){s=street.find(q=>!q.c);if(!s)continue;s.c=c;s.v.kind(kindOf(c.t))}const d=Math.sqrt(d2)||.1,vx=c.s.vx||0,vz=c.s.vz||0,sp=Math.hypot(vx,vz),app=((ear.vx-vx)*dx+(ear.vz-vz)*dz)/d,dop=clamp(343/(343-app*1.25),.72,1.42),acc=clamp((sp-(s.sp??sp))/Math.max(.016,ear.dt)/4,-.2,1);s.sp=sp;s.ld=lerp(s.ld||0,Math.max(.12,acc),.08);const y=(c.y||0)-ear.y+.6,P=s.v.pan;if(P.positionX){P.positionX.setTargetAtTime(dx,t,.03);P.positionY.setTargetAtTime(y,t,.03);P.positionZ.setTargetAtTime(dz,t,.03)}else P.setPosition(dx,y,dz);
        s.v.air.frequency.setTargetAtTime(clamp(16000*Math.exp(-d/42),500,14000)*(ear.in?.45:1),t,.06);s.v.set(t,revs(sp,c.t.vmax),s.ld,sp,ear.in?.62:1.05,dop,.55)}},
    hush(t){mine?.hush(t);for(const s of street){s.v.hush(t);s.c=null}}}}
