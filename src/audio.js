// Every sound is synthesised at runtime: engines, tyres, sirens, sea, and an original oud-and-drums radio.
import {clamp,lerp} from './util.js';
export function createAudio(){
  let A=null,out,mus,noise,eng,skid,sea,wind,siren,on=true,vol=.8,radio=0,next=0,step=0,bar=0;
  const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n};
  function init(){if(A){if(A.state!=='running')A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C;const lim=A.createDynamicsCompressor();lim.connect(A.destination);out=g(on?vol:0,lim);mus=g(.0,out);
    const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
    const loop=(type,f,q)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const v=g(0,out);s.connect(l);l.connect(v);s.start();return{v:v.gain,f:l.frequency}};
    skid=loop('bandpass',1150,3);sea=loop('lowpass',420,.4);wind=loop('bandpass',500,.4);
    const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const v=g(0,out);f.connect(v);const os=[['sawtooth',1,.5],['square',.5,.35],['sawtooth',1.503,.16]].map(([t,m,a])=>{const o=A.createOscillator();o.type=t;const q=g(a,f);o.connect(q);o.start();return[o,m]});eng={os,f,v:v.gain};
    const so=A.createOscillator();so.type='triangle';const sv=g(0,out);so.connect(sv);so.start();siren={o:so,v:sv.gain}}
  const env=(p,a,d,t=A.currentTime)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(a,t+.008);p.exponentialRampToValueAtTime(.0001,t+d)};
  const burst=(f,a,d,type='lowpass',t=A.currentTime,to=out)=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;const v=g(0,to);env(v.gain,a,d,t);s.connect(l);l.connect(v);s.start(t,Math.random());s.stop(t+d+.05)};
  const tone=(f,a,d,type='sine',t=A.currentTime,to=out,f2)=>{const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const v=g(0,to);env(v.gain,a,d,t);o.connect(v);o.start(t);o.stop(t+d+.05)};
  // plucked string: bright attack over a decaying body
  const pluck=(f,t,a=.16)=>{tone(f,a,.75,'triangle',t,mus);tone(f*2.003,a*.4,.35,'sawtooth',t,mus);burst(3200,a*.25,.03,'highpass',t,mus)};
  const HIJAZ=[0,1,4,5,7,8,10,12,13,16],PH=[[0,2,3,4,3,2,1,0],[4,5,4,3,2,3,1,0],[7,6,5,4,5,4,3,2],[4,3,2,1,2,1,0,0],[0,0,3,4,6,5,4,7]];let ph=PH[0];
  function music(){if(!radio||!A)return;const T=radio===1?.155:.2,root=radio===1?146.8:110;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.25){const s=step%12,t=next;
      if(s===0||s===7)tone(95,.42,.22,'sine',t,mus,48);if([3,5,9,10].includes(s))burst(1900,.14,.07,'bandpass',t,mus);if(s%2===0)burst(6500,.035,.04,'highpass',t,mus);if(radio===1&&[0,4,6,10].includes(s))burst(1100,.13,.05,'bandpass',t,mus);
      if(s===0){bar++;if(bar%2===0)ph=PH[Math.random()*PH.length|0];tone(root/2*(bar%4===3?1.0595:1),.17,T*5,'triangle',t,mus)}
      const m={0:0,2:1,3:2,5:3,6:4,8:5,9:6,11:7}[s];if(m!==undefined&&(radio===1||m%2===0||Math.random()<.4)&&Math.random()<.9){const n=ph[m];pluck(root*Math.pow(2,HIJAZ[n]/12)*(radio===2&&Math.random()<.2?2:1),t+Math.random()*.008)}step++;next+=T}}
  return{init,get ready(){return!!A},get radio(){return radio},setOn(v){on=v;if(A)out.gain.setTargetAtTime(v?vol:0,A.currentTime,.05)},get on(){return on},
    setRadio(r){radio=r;if(A)mus.gain.setTargetAtTime(r?.5:0,A.currentTime,.1)},
    update(o){if(!A||A.state!=='running')return;const t=A.currentTime,s=(p,v,k=.06)=>p.setTargetAtTime(Number.isFinite(v)?v:0,t,k);const v=o.speed;
      if(o.car){const gear=[9,18,28,39,99].findIndex(x=>v<x),lo=[0,8,16,26,36][gear],hi=[10,20,30,41,75][gear],r=clamp((v-lo)/(hi-lo),0,1),f=lerp(42,112,r)*(o.sport?1.3:o.truck?.7:1)+(o.gas?8:0);for(const[q,m]of eng.os)s(q.frequency,f*m);s(eng.f.frequency,300+r*900+(o.gas?700:0));s(eng.v,.055+(o.gas?.075:0)+r*.03)}else s(eng.v,0);
      s(skid.v,o.car?clamp((o.slip-2.6)*.055,0,.24):0,.04);s(wind.v,clamp((v-14)*.0035,0,.12));s(sea.v,o.sea*.16*(.7+.3*Math.sin(t*.7)),.3);
      s(siren.v,clamp(1-o.cop/110,0,1)*.07,.1);siren.o.frequency.setTargetAtTime(760+320*Math.sin(t*(Math.floor(t/4)%2?3.2:11)),t,.02);if(radio&&o.car)music();mus.gain.setTargetAtTime(radio&&o.car?.5:0,t,.12)},
    crash(p){if(A){const a=clamp(p/18,.08,.7);burst(700,a,.35);burst(3000,a*.5,.18,'highpass');tone(80,a,.25,'sine',A.currentTime,out,35)}},horn(a=.3,p=1){if(A){tone(415*p,a*.5,.42,'sawtooth');tone(523*p,a*.5,.42,'sawtooth')}},step(){if(A)burst(900,.05,.05)},door(){if(A){burst(420,.25,.12);tone(120,.2,.1,'sine',A.currentTime,out,60)}},
    ping(k=0){if(A)[0,4,7].forEach((n,i)=>tone(523*Math.pow(2,(n+k)/12),.13,.35,'triangle',A.currentTime+i*.07))},win(){if(A)[0,4,7,12,7,12,16].forEach((n,i)=>tone(392*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.11))},fail(){if(A)[7,3,0].forEach((n,i)=>tone(220*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.16))},bark(){if(A)for(const d of[0,.23]){const t=A.currentTime+d;tone(410,.22,.13,'sawtooth',t,out,190);burst(900,.16,.1,'bandpass',t)}},whistle(){if(A){tone(1500,.09,.22,'sine',A.currentTime,out,2500);tone(2500,.09,.3,'sine',A.currentTime+.24,out,1400)}},thunder(){if(A){burst(160,.6,2.8);burst(420,.28,.7);tone(48,.4,2,'sine',A.currentTime,out,26)}},boom(){if(A){burst(300,.4,.9);tone(60,.4,.6,'sine',A.currentTime,out,30)}},tick(){if(A)tone(880,.06,.05,'square')}};
}
