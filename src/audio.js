// Every sound is synthesised at runtime: engines, tyres, sirens, sea, and an original oud-and-drums radio.
import {clamp,lerp} from './util.js';
import {createEngines,revs} from './engines.js';
export function createAudio(){
  let A=null,out,mus,noise,eng,skid,sea,wind,siren,birds,town,crick,birdT=2,on=true,vol=.8,radio=0,next=0,step=0,bar=0;
  const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n};
  function init(){if(A){if(A.state!=='running')A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C;const lim=A.createDynamicsCompressor();lim.connect(A.destination);out=g(on?vol:0,lim);mus=g(.0,out);
    const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
    const loop=(type,f,q)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const v=g(0,out);s.connect(l);l.connect(v);s.start();return{v:v.gain,f:l.frequency}};
    skid=loop('bandpass',1150,3);sea=loop('lowpass',420,.4);wind=loop('bandpass',500,.4);
    eng=createEngines(A,out,b);birds=g(0,out);town=loop('lowpass',240,.3);crick=loop('bandpass',4300,14);
    const so=A.createOscillator();so.type='triangle';const sv=g(0,out);so.connect(sv);so.start();siren={o:so,v:sv.gain}}
  const env=(p,a,d,t=A.currentTime)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(a,t+.008);p.exponentialRampToValueAtTime(.0001,t+d)};
  const burst=(f,a,d,type='lowpass',t=A.currentTime,to=out)=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;const v=g(0,to);env(v.gain,a,d,t);s.connect(l);l.connect(v);s.start(t,Math.random());s.stop(t+d+.05)};
  const tone=(f,a,d,type='sine',t=A.currentTime,to=out,f2)=>{const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const v=g(0,to);env(v.gain,a,d,t);o.connect(v);o.start(t);o.stop(t+d+.05)};
  const chirp=()=>{const p=A.createStereoPanner?.(),t=A.currentTime;if(p){p.pan.value=Math.random()*1.6-.8;p.connect(out)}const f=2600+Math.random()*1900,n=2+(Math.random()*4|0);for(let i=0;i<n;i++)tone(f*(1+Math.random()*.12),.014+Math.random()*.014,.07+Math.random()*.06,'sine',t+i*(.09+Math.random()*.05),p||out,f*(1.15+Math.random()*.3))};
  // a horn, bell or crash somewhere in the street: x,z from the listener
  const place=(x,z)=>{const p=A.createPanner();p.panningModel='equalpower';p.refDistance=6;p.rolloffFactor=1.1;if(p.positionX){p.positionX.value=x;p.positionZ.value=z}else p.setPosition(x,0,z);p.connect(out);return p};
  // plucked string: bright attack over a decaying body
  const pluck=(f,t,a=.16)=>{tone(f,a,.75,'triangle',t,mus);tone(f*2.003,a*.4,.35,'sawtooth',t,mus);burst(3200,a*.25,.03,'highpass',t,mus)};
  const pluckTo=(f,t,a)=>{tone(f,a,.5,'triangle',t);tone(f*2,a*.3,.25,'sine',t)};
  const HIJAZ=[0,1,4,5,7,8,10,12,13,16],PH=[[0,2,3,4,3,2,1,0],[4,5,4,3,2,3,1,0],[7,6,5,4,5,4,3,2],[4,3,2,1,2,1,0,0],[0,0,3,4,6,5,4,7]];let ph=PH[0];
  function music(){if(!radio||!A)return;const T=radio===1?.155:.2,root=radio===1?146.8:110;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.25){const s=step%12,t=next;
      if(s===0||s===7)tone(95,.42,.22,'sine',t,mus,48);if([3,5,9,10].includes(s))burst(1900,.14,.07,'bandpass',t,mus);if(s%2===0)burst(6500,.035,.04,'highpass',t,mus);if(radio===1&&[0,4,6,10].includes(s))burst(1100,.13,.05,'bandpass',t,mus);
      if(s===0){bar++;if(bar%2===0)ph=PH[Math.random()*PH.length|0];tone(root/2*(bar%4===3?1.0595:1),.17,T*5,'triangle',t,mus)}
      const m={0:0,2:1,3:2,5:3,6:4,8:5,9:6,11:7}[s];if(m!==undefined&&(radio===1||m%2===0||Math.random()<.4)&&Math.random()<.9){const n=ph[m];pluck(root*Math.pow(2,HIJAZ[n]/12)*(radio===2&&Math.random()<.2?2:1),t+Math.random()*.008)}step++;next+=T}}
  // scenes: a slow oud over a held note; sadder and lower for memories
  let moodT=0,moodK=0,moodG=null;const SAD=[0,2,3,5,7,8,10,12],WARM=[0,2,4,5,7,9,10,12],MP=[[4,3,2,1,0],[0,2,3,4,3],[7,6,4,5,4],[2,1,0,1,2],[4,6,7,6,4],[3,2,1,0,0]];
  const oud=(f,t,a)=>{const n=Math.round(A.sampleRate/f),len=Math.floor(A.sampleRate*2.4),b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=.55*p+.45*(Math.random()*2-1);d[i]=p}for(let i=n;i<len;i++)d[i]=(d[i-n]*.5+d[i-n+1]*.5)*.9965;const s=A.createBufferSource(),v=A.createGain();s.buffer=b;v.gain.setValueAtTime(a,t);v.gain.exponentialRampToValueAtTime(.0005,t+2.3);s.connect(v);v.connect(moodG);s.start(t)};
  function phrase(){if(!moodK||!A)return;const S=moodK===2?SAD:WARM,root=moodK===2?146.8:164.8,P=MP[Math.random()*MP.length|0],t=A.currentTime+.1,b=moodK===2?.62:.5;oud(root/2,t,.5);P.forEach((n,i)=>{const T=t+i*b+(Math.random()-.5)*.03;oud(root*Math.pow(2,S[n]/12),T,.42);if(i%2===0)oud(root*Math.pow(2,S[n]/12),T+.11,.14)});moodT=setTimeout(phrase,(P.length*b+.9)*1000)}
  return{init,mood(k){if(!A||k===moodK)return;clearTimeout(moodT);const o=moodG;if(o)o.gain.setTargetAtTime(0,A.currentTime,.5);moodK=k;if(k){moodG=g(.55,out);phrase()}},get ready(){return!!A},get radio(){return radio},setOn(v){on=v;if(A)out.gain.setTargetAtTime(v?vol:0,A.currentTime,.05)},get on(){return on},
    setRadio(r){radio=r;if(A)mus.gain.setTargetAtTime(r?.5:0,A.currentTime,.1)},
    update(o){if(!A||A.state!=='running')return;const t=A.currentTime,s=(p,v,k=.06)=>p.setTargetAtTime(Number.isFinite(v)?v:0,t,k);const v=o.speed;
      eng.drive(o.car?{t:o.t,rev:o.s?.gear?o.s.rev*(o.s.sh>0?.82:1)+(v<1?o.gas*.35:0):revs(v,o.t.vmax),gas:o.gas||0,v}:null,t);if(o.cars)eng.traffic(o.cars,o.ear,t,o.voices||5);
      // the place itself: a far hum of town by day, crickets by night, birds in the morning and before sunset
      const n=o.night||0,out2=o.car?.4:1;s(town.v,(.05+.05*(1-n))*out2,.5);s(crick.v,n*.022*out2*(.6+.4*Math.sign(Math.sin(t*38))),.01);if((birdT-=o.dt||.016)<0){birdT=1.4+Math.random()*5;if(n<.3&&!o.car&&o.rain<.3)chirp()}
      s(skid.v,o.car?clamp((o.slip-2.6)*.055,0,.24):0,.04);s(wind.v,clamp((v-14)*.0035,0,.12));s(sea.v,o.sea*.16*(.7+.3*Math.sin(t*.7)),.3);
      s(siren.v,clamp(1-o.cop/110,0,1)*.07,.1);siren.o.frequency.setTargetAtTime(760+320*Math.sin(t*(Math.floor(t/4)%2?3.2:11)),t,.02);if(radio&&o.car)music();mus.gain.setTargetAtTime(radio&&o.car?.5:0,t,.12)},
    hush(){if(A){eng.hush(A.currentTime);for(const q of[skid,wind,town,crick])q.v.setTargetAtTime(0,A.currentTime,.1)}},
    crash(p,x,z){if(!A)return;const a=clamp(p/18,.08,.75),t=A.currentTime,to=x===undefined?out:place(x,z);burst(420,a*1.1,.3,'lowpass',t,to);burst(2400,a*.55,.16,'bandpass',t,to);tone(72,a,.24,'sine',t,to,34);for(let i=0;i<3+a*7;i++)burst(2600+Math.random()*4200,a*.22,.05+Math.random()*.1,'bandpass',t+.03+Math.random()*.32,to);if(p>9)for(let i=0;i<9;i++)tone(3200+Math.random()*4600,a*.05,.12,'sine',t+.06+Math.random()*.5,to)},
    // two notes with the bite of a metal horn; lorries lower, bikes higher
    horn(a=.3,p=1,x,z){if(!A)return;const t=A.currentTime,to=x===undefined?out:place(x,z),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2600*p;f.connect(to);for(const[n,g2]of[[405,.5],[506,.42],[810,.12]]){tone(n*p,a*g2,.46,'sawtooth',t,f);tone(n*p*1.006,a*g2*.5,.46,'square',t,f)}},
    step(k=0){if(!A)return;const t=A.currentTime;if(k===0||k===3||k===5)burst(1500,.045,.09,'highpass',t);else{burst(260+Math.random()*90,.09,.05);burst(2100+Math.random()*700,.022,.03,'bandpass',t+.012)}},door(){if(A){const t=A.currentTime;burst(1900,.07,.03,'bandpass',t);burst(230,.42,.13,'lowpass',t+.09);tone(92,.28,.14,'sine',t+.09,out,46)}},
    ring(){if(A){const t=A.currentTime;for(const[d,n]of[[0,0],[.14,4],[.28,7],[.42,12],[.7,7],[.84,12]])pluckTo(622*Math.pow(2,n/12),t+d,.13)}},note(){if(A){tone(988,.08,.12,'sine');tone(1319,.08,.2,'sine',A.currentTime+.09)}},
    ping(k=0){if(A)[0,4,7].forEach((n,i)=>tone(523*Math.pow(2,(n+k)/12),.13,.35,'triangle',A.currentTime+i*.07))},win(){if(A)[0,4,7,12,7,12,16].forEach((n,i)=>tone(392*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.11))},fail(){if(A)[7,3,0].forEach((n,i)=>tone(220*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.16))},bark(){if(A)for(const d of[0,.23]){const t=A.currentTime+d;tone(410,.22,.13,'sawtooth',t,out,190);burst(900,.16,.1,'bandpass',t)}},whistle(){if(A){tone(1500,.09,.22,'sine',A.currentTime,out,2500);tone(2500,.09,.3,'sine',A.currentTime+.24,out,1400)}},thunder(){if(A){burst(160,.6,2.8);burst(420,.28,.7);tone(48,.4,2,'sine',A.currentTime,out,26)}},boom(){if(A){burst(300,.4,.9);tone(60,.4,.6,'sine',A.currentTime,out,30)}},tick(){if(A)tone(880,.06,.05,'square')}};
}
