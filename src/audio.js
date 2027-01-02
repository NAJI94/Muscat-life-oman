// Engines, tyres, sirens and the oud-and-drums radio are synthesised; weather, places, animals, steps and knocks are recordings (sounds.js).
import {clamp} from './util.js';
import {createEngines,revs} from './engines.js';
import {createBank,STEP} from './sounds.js';
import {createSirens} from './siren.js';
const BEDS=['rain','wind','palms','night','waves','birds','crowd','souq','town'];
export function createAudio(){
  let light=false,bank=null,ear={x:0,z:0,yaw:0},A=null,out,mus,noise,eng,skid,sea,wind,siren,birds,town,crick,birdT=2,on=true,vol=.8,radio=0,next=0,step=0,bar=0;
  const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n};
  function init(){if(A){if(A.state!=='running')A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C;const lim=A.createDynamicsCompressor();lim.connect(A.destination);out=g(on?vol:0,lim);mus=g(.0,out);
    const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
    const loop=(type,f,q)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const v=g(0,out);s.connect(l);l.connect(v);s.start();return{v:v.gain,f:l.frequency}};
    // rubber on asphalt: three close tones that waver, over a soft scrub
    function squeal(b){const v=g(0,out),F=[[760,26,.9],[1140,30,.55],[1620,24,.22],[420,1.2,.5]].map(([f,q,a],i)=>{const s=A.createBufferSource(),l=A.createBiquadFilter(),k=g(a*(q>9?2.6:.5),v),o=A.createOscillator(),d=A.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=.9+i*.07;l.type='bandpass';l.frequency.value=f;l.Q.value=q;if(q>9){o.frequency.value=5.3+i*1.7;d.gain.value=f*.035;o.connect(d);d.connect(l.frequency);o.start()}s.connect(l);l.connect(k);s.start(0,i*.37);return l});return{v:v.gain,F}}
    skid=squeal(b);sea=loop('lowpass',420,.4);wind=loop('bandpass',500,.4);
    eng=createEngines(A,out,b);birds=g(0,out);town=loop('lowpass',240,.3);crick=loop('bandpass',4300,14);
    siren=createSirens(A,out,light?2:3);bank=createBank(A,out,light);bank.load()}
  const env=(p,a,d,t=A.currentTime)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(a,t+.008);p.exponentialRampToValueAtTime(.0001,t+d)};
  const burst=(f,a,d,type='lowpass',t=A.currentTime,to=out)=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;const l=A.createBiquadFilter();l.type=type;l.frequency.value=f;const v=g(0,to);env(v.gain,a,d,t);s.connect(l);l.connect(v);s.start(t,Math.random());s.stop(t+d+.05)};
  const tone=(f,a,d,type='sine',t=A.currentTime,to=out,f2)=>{const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const v=g(0,to);env(v.gain,a,d,t);o.connect(v);o.start(t);o.stop(t+d+.05)};
  const chirp=()=>{const p=A.createStereoPanner?.(),t=A.currentTime;if(p){p.pan.value=Math.random()*1.6-.8;p.connect(out)}const f=2600+Math.random()*1900,n=2+(Math.random()*4|0);for(let i=0;i<n;i++)tone(f*(1+Math.random()*.12),.014+Math.random()*.014,.07+Math.random()*.06,'sine',t+i*(.09+Math.random()*.05),p||out,f*(1.15+Math.random()*.3))};
  // a horn, bell or crash somewhere in the street: x,z from the listener
  const place=(x,z)=>{const p=A.createPanner();p.panningModel='equalpower';p.refDistance=6;p.rolloffFactor=1.1;if(p.positionX){p.positionX.value=x;p.positionZ.value=z}else p.setPosition(x,0,z);p.connect(out);return p};
  // a recorded sound at a place on the map
  const spot=(n,v,x,z,o={})=>{if(!bank)return false;const dx=x-ear.x,dz=z-ear.z,d=Math.hypot(dx,dz),c=Math.cos(ear.yaw),s=Math.sin(ear.yaw);return bank.shot(n,v,{...o,d,pan:d<1?0:(dz*s-dx*c)/d*Math.min(.85,d/9)})};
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
    update(o){if(!A||A.state!=='running')return;if(o.ear)ear=o.ear;const B=bank,b=o.beds||{};const t=A.currentTime,s=(p,v,k=.06)=>p.setTargetAtTime(Number.isFinite(v)?v:0,t,k);const v=o.speed;
      const fire=eng.drive(o.car?{t:o.t,look:o.look,hand:o.hand,rev:o.s?.gear?o.s.rev*(o.s.sh>0?.82:1)+(v<1?o.gas*.3:0):revs(v,o.t.vmax),gas:o.gas||0,v}:null,t,o.dt);if(o.cars)eng.traffic(o.cars,o.ear,t,o.voices||5);
      // the place itself: a far hum of town by day, crickets by night, birds in the morning and before sunset
      const n=o.night||0,out2=o.car?.4:1;for(const q in b)B.bed(q,b[q][0],b[q][1],b[q][2],b[q][3],b[q][4]);s(town.v,B.has('town')?0:(.05+.05*(1-n))*out2,.5);s(crick.v,B.has('night')?0:(b.night?.[0]>.02?1:0)*n*.022*out2*(.6+.4*Math.sign(Math.sin(t*38))),.01);if(!B.has('birds')&&(birdT-=o.dt||.016)<0){birdT=1.4+Math.random()*5;if(b.birds?.[0]>.03&&!o.car)chirp()}
      s(skid.v,o.car&&!o.air?clamp((o.slip-2.9)*.06,0,.24)*(o.soft?.15:1):0,o.slip>2.9?.05:.09);s(wind.v,o.car?clamp((v-16)*.0018,0,.055):0,.3);s(sea.v,B.has('waves')?0:o.sea*.16*(.7+.3*Math.sin(t*.7)),.3);
      if(o.cars&&o.ear)siren.update(o.cars,{...o.ear,in:o.car},t,o.dt||.016);if(radio&&o.car)music();mus.gain.setTargetAtTime(radio&&o.car?.5:0,t,.12);return fire},
    /* small sounds of the place that have no recording: k = which, v = how loud, x,z on the map */
    amb(k,v,x,z){if(!A||A.state!=='running')return;const t=A.currentTime,X=x-ear.x,Z=z-ear.z,c=Math.cos(ear.yaw),n=Math.sin(ear.yaw),d=Math.hypot(X,Z),p=A.createStereoPanner?.(),g0=g(v/(1+d/26),p||out);if(p){p.pan.value=d<1?0:clamp((Z*n-X*c)/d*Math.min(.85,d/9),-1,1);p.connect(out)}
      const swell=(type,f0,f1,q,up,down,a)=>{const s=A.createBufferSource(),l=A.createBiquadFilter(),e=A.createGain();s.buffer=noise;s.loop=true;l.type=type;l.Q.value=q;l.frequency.setValueAtTime(f0,t);l.frequency.linearRampToValueAtTime(f1,t+up+down);e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(a,t+up);e.gain.exponentialRampToValueAtTime(.0001,t+up+down);s.connect(l);l.connect(e);e.connect(g0);s.start(t,Math.random());s.stop(t+up+down+.05)},
        hoot=(f,at,len,a)=>{const o=A.createOscillator(),e=A.createGain();o.frequency.setValueAtTime(f*.94,t+at);o.frequency.linearRampToValueAtTime(f,t+at+len*.35);o.frequency.linearRampToValueAtTime(f*.93,t+at+len);e.gain.setValueAtTime(.0001,t+at);e.gain.linearRampToValueAtTime(a,t+at+len*.3);e.gain.linearRampToValueAtTime(.0001,t+at+len);o.connect(e);e.connect(g0);o.start(t+at);o.stop(t+at+len+.02)};
      if(k==='dove')for(const[at,f,l]of[[0,520,.22],[.3,560,.5],[.95,500,.24],[1.3,500,.24]])hoot(f,at,l,.5);
      else if(k==='owl')for(const[at,l]of[[0,.28],[.55,.16],[.8,.5]])hoot(365,at,l,.6);
      else if(k==='ship'){for(const[f,a]of[[98,.5],[147,.26],[196,.12]])hoot(f,0,2.6,a)}
      else if(k==='jet'){swell('lowpass',240,150,.3,6,9,1);swell('bandpass',760,330,.6,5,6,.18)}
      else if(k==='fire'){swell('lowpass',420,300,.4,.25,.5,.7);for(let i=0;i<5;i++)burst(1800+Math.random()*2600,.25+Math.random()*.4,.03,'bandpass',t+Math.random()*.6,g0)}
      // the air pushed aside by something fast and close
      else if(k==='whoosh'){swell('bandpass',900,300,.7,.07,.34,1);swell('lowpass',260,120,.5,.06,.4,.8)}
      setTimeout(()=>{g0.disconnect();p?.disconnect()},k==='jet'?16000:4200)},
    hear(t,look){if(A)eng.demo(t,look)},show(dt){return A?eng.show(dt):0},quiet(){if(A)eng.stop()},get playing(){return!!eng?.playing},
    hush(b={}){if(A){if(!eng.playing)eng.hush(A.currentTime);siren.hush(A.currentTime);for(const q of[skid,wind,town,crick])q.v.setTargetAtTime(0,A.currentTime,.1);for(const q of BEDS)bank.bed(q,b[q]?.[0]||0,.5,b[q]?.[1]||20000)}},
    set light(v){light=v},spot,warm(n){bank?.warm(n)},shot(n,v,o){return bank?bank.shot(n,v,o):false},
    crash(p,x,z){if(!A)return;const a=clamp(p/18,.08,.75),t=A.currentTime,to=x===undefined?out:place(x,z);{const X=ear.x+(x||0),Z=ear.z+(z||0),v=Math.min(1,.25+a);spot('metal',v,X,Z,{rate:p>9?.72:.95,far:14});if(p>4)spot('tin',v*.7,X,Z,{far:12,at:.03});if(p>8){spot('glass',v*.8,X,Z,{far:12,at:.05});spot('thud',v,X,Z,{far:16,rate:.8})}}burst(420,a*1.1,.3,'lowpass',t,to);burst(2400,a*.55,.16,'bandpass',t,to);tone(72,a,.24,'sine',t,to,34);for(let i=0;i<3+a*7;i++)burst(2600+Math.random()*4200,a*.22,.05+Math.random()*.1,'bandpass',t+.03+Math.random()*.32,to);if(p>9)for(let i=0;i<9;i++)tone(3200+Math.random()*4600,a*.05,.12,'sine',t+.06+Math.random()*.5,to)},
    // two notes with the bite of a metal horn; lorries lower, bikes higher
    horn(a=.3,p=1,x,z){if(!A)return;const t=A.currentTime,to=x===undefined?out:place(x,z),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2600*p;f.connect(to);for(const[n,g2]of[[405,.5],[506,.42],[810,.12]]){tone(n*p,a*g2,.46,'sawtooth',t,f);tone(n*p*1.006,a*g2*.5,.46,'square',t,f)}},
    step(k=0,w=0,run=0){if(!A)return;const n=k===10||w>.55&&k!==3?'wet':k===3||k===6?'grass':k===0||k===5||k===7?'sand':k==='rug'||k==='wood'?k:'stone';if(bank?.shot(n,STEP[n]*(run?1.5:1)*(n==='wet'&&k!==10?.55:1),{rate:run?1.08:1,vary:.16}))return;const t=A.currentTime;if(k===0||k===3||k===5)burst(1500,.045,.09,'highpass',t);else{burst(260+Math.random()*90,.09,.05);burst(2100+Math.random()*700,.022,.03,'bandpass',t+.012)}},door(k){if(bank?.shot('door',.55,{i:k??1}))return;if(A){const t=A.currentTime;burst(1900,.07,.03,'bandpass',t);burst(230,.42,.13,'lowpass',t+.09);tone(92,.28,.14,'sine',t+.09,out,46)}},
    // small mechanical sounds of a car: handle, relay of the signals, reversing beep, starter, remote lock
    handle(){if(A){burst(2600,.09,.03,'bandpass');burst(900,.12,.05,'bandpass',A.currentTime+.05)}},
    blink(on){if(A)burst(on?3200:2300,.055,.018,'bandpass')},
    beep(x,z){if(A)tone(1050,.05,.28,'square',A.currentTime,x===undefined?out:place(x,z))},
    lock(){if(A){tone(2100,.05,.06,'square');tone(2100,.05,.06,'square',A.currentTime+.14)}},
    starter(ev,big){if(!A)return .1;const t=A.currentTime;if(ev){[523,784,1047].forEach((f,i)=>tone(f,.07,.32,'sine',t+i*.11));return .45}tone(880,.03,.12,'sine',t);const n=big?7:5;for(let i=0;i<n;i++){burst(big?240:330,.2,.07,'lowpass',t+.12+i*.085);tone(big?70:96,.09,.07,'sawtooth',t+.12+i*.085)}burst(big?300:520,.32,.4,'lowpass',t+.12+n*.085);return .16+n*.085},
    ring(){if(A){const t=A.currentTime;for(const[d,n]of[[0,0],[.14,4],[.28,7],[.42,12],[.7,7],[.84,12]])pluckTo(622*Math.pow(2,n/12),t+d,.13)}},note(){if(A){tone(988,.08,.12,'sine');tone(1319,.08,.2,'sine',A.currentTime+.09)}},
    ping(k=0){if(A)[0,4,7].forEach((n,i)=>tone(523*Math.pow(2,(n+k)/12),.13,.35,'triangle',A.currentTime+i*.07))},win(){if(A)[0,4,7,12,7,12,16].forEach((n,i)=>tone(392*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.11))},fail(){if(A)[7,3,0].forEach((n,i)=>tone(220*Math.pow(2,n/12),.17,.5,'triangle',A.currentTime+i*.16))},bark(x,z){if(bank?.ready){const f=x===undefined?(i,at)=>bank.shot('dog',.6,{i,at}):(i,at)=>spot('dog',.6,x,z,{i,at,far:16});f(1,0);f(2,.32+Math.random()*.1);return}if(A)for(const d of[0,.23]){const t=A.currentTime+d;tone(410,.22,.13,'sawtooth',t,out,190);burst(900,.16,.1,'bandpass',t)}},whistle(){if(A){tone(1500,.09,.22,'sine',A.currentTime,out,2500);tone(2500,.09,.3,'sine',A.currentTime+.24,out,1400)}},thunder(d=400,p=0){if(bank?.shot('thunder',Math.min(1,.35+260/(200+d)),{i:d<420?2:Math.random()*2|0,pan:p*.6,lp:9000/(1+d/500),vary:.16})){if(d<420)bank.shot('thunder',.8,{i:0,at:.5,pan:p*.4,lp:2600});return}if(A){burst(160,.6,2.8);burst(420,.28,.7);tone(48,.4,2,'sine',A.currentTime,out,26)}},boom(){if(A){burst(300,.4,.9);tone(60,.4,.6,'sine',A.currentTime,out,30)}},tick(){if(A)tone(880,.06,.05,'square')}};
}
