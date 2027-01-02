// Recorded sound (licences in public/licenses.txt): long beds that loop without a seam, and a strip of single sounds.
// A bed is fetched the first time it is needed; until then, and wherever a file cannot be read, the game's own synthesis plays.
let F=null;try{F=import.meta.glob('./assets/snd/*.{mp3,json}',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>F?F['./assets/snd/'+n]:new URL('./assets/snd/'+n,import.meta.url).href;
export const STEP={stone:.34,sand:.4,grass:.36,wood:.34,rug:.26,wet:.4};
export function createBank(A,out,light){
  const RATE=light?24000:32000,beds={},buf={},wait={};let strip=null,index=null;
  // decoding at a modest rate keeps the whole bank small in memory
  async function read(n){const r=await fetch(url(n));if(!r.ok)throw new Error(n);const b=await r.arrayBuffer();
    const by=C=>new Promise((ok,no)=>{const p=C.decodeAudioData(b.slice(0),ok,no);p?.then?.(ok,no)});
    try{return await by(new OfflineAudioContext(1,1,RATE))}catch{return by(A)}}
  // the end is folded over the beginning at equal power, so the loop has no seam whatever the encoder added
  function seam(b){const cut=Math.floor(b.sampleRate*.06),f=Math.floor(b.sampleRate*1.4),n=b.length-cut*2-f,ch=light?1:b.numberOfChannels,o=A.createBuffer(ch,n,b.sampleRate);
    for(let c=0;c<ch;c++){const s=b.getChannelData(c),d=o.getChannelData(c);for(let i=0;i<n;i++)d[i]=s[i+cut];for(let i=0;i<f;i++){const k=i/f*Math.PI/2;d[i]=s[i+cut]*Math.sin(k)+s[n+cut+i]*Math.cos(k)}}return o}
  const fetchBed=n=>wait[n]??=read(n+'.mp3').then(b=>{buf[n]=seam(b)}).catch(()=>{setTimeout(()=>delete wait[n],20000)});
  const api={
    has:n=>!!buf[n],get ready(){return!!strip},
    async load(){try{const[b,j]=await Promise.all([read('shots.mp3'),fetch(url('shots.json')).then(r=>r.json())]);strip=b;index=j}catch{}},
    warm:n=>{fetchBed(n)},
    // how loud a bed is now; k = seconds to get there, f = how much of the treble comes through
    bed(n,v,k=.8,f=20000,rate=1,pan=0){const t=A.currentTime,e=beds[n];if(!(v>.0015)){if(e){e.g.gain.setTargetAtTime(0,t,k);if((e.q??=t)<t-k*6-2){try{e.s.stop()}catch{}e.g.disconnect();delete beds[n]}}return}
      if(!buf[n])return fetchBed(n);let b=e;if(!b){const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=buf[n];s.loop=true;l.type='lowpass';l.frequency.value=f;g.gain.value=0;s.connect(l);l.connect(g);const p=n==='waves'&&A.createStereoPanner?A.createStereoPanner():null;if(p){g.connect(p);p.connect(out)}else g.connect(out);s.start(0,Math.random()*buf[n].duration);b=beds[n]={s,l,g,p}}
      b.q=undefined;b.g.gain.setTargetAtTime(v,t,k);b.p?.pan.setTargetAtTime(pan,t,.4);b.l.frequency.setTargetAtTime(Math.min(f,A.sampleRate*.45),t,Math.min(k,.3));b.s.playbackRate.setTargetAtTime(rate,t,k)},
    // one sound off the strip. pan -1..1, d = metres away, far = distance at which it is half as loud
    shot(n,v=1,o={}){const L=index?.[n];if(!strip||!L)return false;let i=o.i??(Math.random()*L.length|0);if(o.i===undefined&&L.length>1&&i===L.last)i=(i+1)%L.length;L.last=i;const[a,d]=L[i%L.length],t=A.currentTime+(o.at||0),s=A.createBufferSource(),g=A.createGain(),m=o.d||0;let x=s;s.buffer=strip;s.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*(o.vary??.1));
      if(m>12||o.lp){const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=Math.min(o.lp||20000,18000/(1+m*.016));x.connect(l);x=l}
      if(o.pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));x.connect(p);x=p}
      g.gain.value=v/(1+m/(o.far||9));x.connect(g);g.connect(out);s.start(t,Math.max(0,a-.004),d+.03);s.onended=()=>g.disconnect();return true}};
  return api}
