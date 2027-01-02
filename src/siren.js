// Sirens of the emergency services. Each vehicle has its own, heard from where it is: louder and brighter close by, bent by its speed.
import {clamp} from './util.js';
// [seconds, wave of the sweep, sweeps a second, middle note, how far it goes]
export const TUNE={police:[[7,'triangle',.24,1010,430],[3.4,'triangle',3.1,1050,380]],esaaf:[[8,'square',.72,690,125],[3,'triangle',2.6,980,330]],itfa:[[10,'triangle',.13,700,330],[4,'triangle',.9,760,300]]};
export const tuneOf=t=>t.police?'police':TUNE[t.id]?t.id:null;
/** is it sounding now: on its way with the lights on; quiet once it stands at the scene */
export const sounding=c=>!!(c.siren&&!c.beacon&&tuneOf(c.t)&&(c.mode==='chase'||c.mode==='player'||Math.max(c.v||0,Math.hypot(c.s.vx||0,c.s.vz||0))>1));
export const REACH=280;
export const loud=d=>d>=REACH?0:1/(1+d/26)*(1-Math.pow(d/REACH,3));
export function createSirens(A,out,n=3){
  const V=[];const voice=()=>{const o=A.createOscillator(),o2=A.createOscillator(),l=A.createOscillator(),k=A.createGain(),m=A.createGain(),horn=A.createBiquadFilter(),body=A.createBiquadFilter(),air=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;
    o.type='sawtooth';o2.type='square';o2.detune.value=7;l.connect(k);k.connect(o.frequency);k.connect(o2.frequency);const m2=A.createGain();m2.gain.value=.35;o.connect(m);o2.connect(m2);m2.connect(m);m.gain.value=.5;
    horn.type='bandpass';horn.frequency.value=1500;horn.Q.value=.75;body.type='highpass';body.frequency.value=420;air.type='lowpass';air.frequency.value=6000;g.gain.value=0;m.connect(horn);horn.connect(body);body.connect(air);air.connect(g);if(p){g.connect(p);p.connect(out)}else g.connect(out);o.start();o2.start();l.start();
    return{o,o2,l,k,air,g,p,c:null,s:0,u:0,tune:'',idle:0}};
  const set=(v,q,t)=>{v.l.type=q[1];v.l.frequency.setValueAtTime(q[2],t);v.o.frequency.setTargetAtTime(q[3],t,.04);v.o2.frequency.setTargetAtTime(q[3],t,.04);v.k.gain.setTargetAtTime(q[4],t,.04)};
  const drop=v=>{for(const q of[v.o,v.o2,v.l])try{q.stop()}catch{}v.g.disconnect()};
  return{get count(){return V.filter(v=>v.c).length},
    update(cars,ear,t,dt){const L=[];for(const c of cars)if(sounding(c)){const dx=c.s.x-ear.x,dz=c.s.z-ear.z,d=Math.hypot(dx,dz);if(d<REACH)L.push([c===ear.car?0:d,c,dx,dz])}L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(n,L.length);
      for(let i=V.length-1;i>=0;i--){const v=V[i];if(v.c&&!L.some(q=>q[1]===v.c)){v.c=null;v.idle=0;v.g.gain.setTargetAtTime(0,t,.12)}if(!v.c&&(v.idle+=dt)>4){drop(v);V.splice(i,1)}}
      for(const[d,c,dx,dz]of L){let v=V.find(q=>q.c===c)||V.find(q=>!q.c&&q.idle>.6);if(!v){if(V.length>=n+2)continue;V.push(v=voice())}
        const id=tuneOf(c.t),T=TUNE[id];if(v.c!==c||v.tune!==id){v.c=c;v.tune=id;v.s=0;v.u=(c.id??0)%3;set(v,T[0],t)}
        if((v.u+=dt)>T[v.s][0]){v.u=0;v.s=(v.s+1)%T.length;set(v,T[v.s],t)}
        const q=Math.max(1,d),app=d<1?0:((ear.vx-(c.s.vx||0))*dx+(ear.vz-(c.s.vz||0))*dz)/q,cent=clamp(1200*Math.log2(343/(343-clamp(app,-60,60))),-320,320);v.o.detune.setTargetAtTime(cent,t,.08);v.o2.detune.setTargetAtTime(cent+7,t,.08);v.l.detune.value=0;
        v.g.gain.setTargetAtTime(loud(d)*(ear.in?.16:.3)/Math.sqrt(L.length),t,.09);v.air.frequency.setTargetAtTime(clamp(7500*Math.exp(-d/95),650,7000)*(ear.in&&d>0?.4:1),t,.1);if(v.p){const cs=Math.cos(ear.yaw),sn=Math.sin(ear.yaw);v.p.pan.setTargetAtTime(d<1?0:clamp((dz*sn-dx*cs)/q*Math.min(.9,d/8),-1,1),t,.06)}}},
    hush(t){for(const v of V){v.c=null;v.g.gain.setTargetAtTime(0,t,.1)}}}}
