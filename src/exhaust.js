// What a car sounds like from behind: the firing pulses of its engine, sent down real recorded exhaust pipes.
// Pure sums, no audio device: every loop is exactly one second and closes on itself, so it can be tested without a browser.
export const RATE=32000,SIZE=32768,PIPE=8000;
// uneven firing, revs, tone and character of each kind of engine
export const KIND={
  i4:{fire:[0,1,2,3],n:4,low:850,hi:6600,body:[110,260,640],dark:.62,growl:.25,hiss:.3,v:.8},
  i4s:{fire:[0,1,2,3],n:4,low:950,hi:7800,body:[130,350,980],dark:.42,growl:.4,hiss:.4,v:1,pop:.5},
  h4:{fire:[0,.72,2,2.72],n:4,low:900,hi:7200,body:[85,210,560],dark:.45,growl:.6,hiss:.3,v:1,pop:.4},
  rot:{fire:[0,1,2,3,4,5],n:6,low:900,hi:9000,body:[150,520,1500],dark:.22,growl:.75,hiss:.35,v:1.05,pop:1},
  i6:{fire:[0,1,2,3,4,5],n:6,low:800,hi:7200,body:[95,280,820],dark:.48,growl:.3,hiss:.35,v:.95,pop:.4},
  v6:{fire:[0,1.08,2,3.08,4,5.08],n:6,low:760,hi:6500,body:[85,230,650],dark:.55,growl:.4,hiss:.3,v:.9},
  f6:{fire:[0,1,2,3,4,5],n:6,low:900,hi:8600,body:[130,420,1250],dark:.3,growl:.45,hiss:.4,v:1,pop:.6},
  v8:{fire:[0,1.35,2,3,4.35,5,6,7.35],n:8,low:680,hi:6600,body:[62,155,430],dark:.5,growl:.85,hiss:.25,v:1.15,pop:.4},
  v8f:{fire:[0,1,2,3,4,5,6,7],n:8,low:900,hi:8600,body:[125,390,1300],dark:.28,growl:.4,hiss:.4,v:1.05,pop:.6},
  v10:{fire:[0,1.12,2,3.12,4,5.12,6,7.12,8,9.12],n:10,low:950,hi:8800,body:[145,470,1500],dark:.24,growl:.45,hiss:.4,v:1.08,pop:.7},
  v12:{fire:[0,1,2,3,4,5,6,7,8,9,10,11],n:12,low:900,hi:8700,body:[135,490,1700],dark:.24,growl:.35,hiss:.45,v:1.05,pop:.5},
  dsl:{fire:[0,1,2,3],n:4,low:720,hi:4200,body:[70,190,900],dark:.6,growl:.55,hiss:.2,knock:1,v:1},
  trk:{fire:[0,1,2,3,4,5],n:6,low:560,hi:2500,body:[48,120,520],dark:.62,growl:.9,hiss:.3,knock:1.2,v:1.35},
  twin:{fire:[0,.78],n:2,low:780,hi:5600,body:[60,150,430],dark:.5,growl:1.1,hiss:.2,v:1.2,pop:.4},
  bv4:{fire:[0,.5,2,2.55],n:4,low:1300,hi:13500,body:[150,520,1700],dark:.25,growl:.5,hiss:.45,v:1,pop:.4},
  // engines people know by ear alone. whine: a tone geared to the crank [turns, strength]; lope: a big cam that hunts at idle; half: every other pulse weak
  i6t:{fire:[0,1,2,3,4,5],n:6,low:850,hi:8200,body:[105,340,1050],dark:.34,growl:.55,hiss:.6,v:1.05,pop:.8,whine:[13,.05]},
  v10l:{fire:[0,1,2,3,4,5,6,7,8,9],n:10,low:1000,hi:9600,body:[190,640,2100],dark:.12,growl:.22,hiss:.45,v:1.1,pop:.7},
  v12f:{fire:[0,1,2,3,4,5,6,7,8,9,10,11],n:12,low:950,hi:9300,body:[170,620,2300],dark:.13,growl:.25,hiss:.5,v:1.08,pop:.6},
  v8x:{fire:[0,1.42,2,2.9,4.42,5,6,7.42],n:8,low:640,hi:6800,body:[52,130,370],dark:.52,growl:1.05,hiss:.25,v:1.25,pop:.6,lope:.45},
  v8s:{fire:[0,1.35,2,3,4.35,5,6,7.35],n:8,low:700,hi:6700,body:[60,160,470],dark:.42,growl:.9,hiss:.5,v:1.2,pop:.6,whine:[11,.13]},
  v8t:{fire:[0,1.22,2,3,4.22,5,6,7.22],n:8,low:640,hi:7000,body:[72,205,560],dark:.4,growl:.7,hiss:.4,v:1.15,pop:.9},
  f6g:{fire:[0,1,2,3,4,5],n:6,low:950,hi:9400,body:[150,560,1750],dark:.18,growl:.5,hiss:.5,v:1.08,pop:.7},
  w16:{fire:[0,1.1,2,3.1,4,5.1,6,7.1,8,9.1,10,11.1,12,13.1,14,15.1],n:16,low:700,hi:6900,body:[80,260,780],dark:.36,growl:.6,hiss:.7,v:1.15,pop:.5,whine:[17,.04]},
  rotb:{fire:[0,1,2,3,4,5],n:6,low:1150,hi:10400,body:[165,640,1900],dark:.1,growl:1,hiss:.45,v:1.15,pop:1.3,half:.55},
  i5:{fire:[0,1,2,3,4],n:5,low:850,hi:7800,body:[115,330,1080],dark:.3,growl:.6,hiss:.5,v:1.08,pop:.8,half:.2},
  h4x:{fire:[0,.62,2,2.62],n:4,low:850,hi:7600,body:[75,190,620],dark:.4,growl:.85,hiss:.45,v:1.1,pop:.7},
  i4v:{fire:[0,1,2,3],n:4,low:950,hi:9300,body:[150,480,1500],dark:.22,growl:.45,hiss:.6,v:1.05,pop:.5},
  v10f:{fire:[0,1,2,3,4,5,6,7,8,9],n:10,low:2600,hi:17500,body:[260,900,2900],dark:.05,growl:.3,hiss:.6,v:1.1,pop:.9},
  drag:{fire:[0,1.3,2,2.95,4.3,5,6,7.3],n:8,low:900,hi:7800,body:[45,115,900],dark:.3,growl:1.5,hiss:.35,v:1.4,pop:1.4,lope:.7},
  ev:{ev:1,low:0,hi:12000,v:.5}
};
// systems: how much of each recorded pipe (quiet silencer, sport silencer, short pipe, open pipe, reference), edge, loudness, treble let through
export const SYSTEM=[{mix:[.8,.35,0,0,.35],edge:.6,v:1,open:1,hi:1.05},{mix:[.35,1,.12,0,.1],edge:1.1,v:1.3,open:1.35,hi:1},{mix:[.2,.75,.7,.1,0],edge:1.5,v:1.55,open:1.8,hi:.92},{mix:[.1,.75,.7,.12,0],edge:1.5,v:1.5,open:1.75,hi:.9,valve:1},{mix:[0,.35,.75,.9,0],edge:2.1,v:1.95,open:2.7,hi:.9},
  // titanium race pipe: thin and bright; big chambered boxes: deep and round; side pipes under the sills: raw and close
  {mix:[.05,.3,1,.25,0],edge:1.8,v:1.6,open:2.6,hi:.72},{mix:[.55,.9,.1,0,.25],edge:1.35,v:1.6,open:1.15,hi:1.22},{mix:[0,.6,.35,1,0],edge:2.4,v:1.85,open:2.1,hi:1},
  // an extra box that hushes everything; one big Japanese can; thin race alloy; a straight pipe from the turbo; tuned silencer with a hum
  {mix:[1,.12,0,0,.3],edge:.5,v:.7,open:.68,hi:1.25},{mix:[.15,.8,.2,.65,.1],edge:1.9,v:1.8,open:1.75,hi:1.16},{mix:[0,.15,1,.5,0],edge:2.1,v:1.7,open:3.1,hi:.62},{mix:[0,0,.45,1,.12],edge:2.9,v:2.05,open:3,hi:.98},{mix:[.75,.3,.35,0,.1],edge:1.2,v:1.35,open:1.45,hi:1.1}];
// the famous voices the workshop offers, in its order; the first is the car's own
export const VOICES=['','i6t','v10l','v12f','v8f','v8x','v8s','v8t','f6g','w16','rotb','i5','h4x','i4v','v10f','drag'];
// headers: reflection in the first pipe (metres, strength), how far apart the cylinders arrive (ms), sharpness of each pulse
export const HEADER=[{L:.22,k:.12,gap:.35,snap:1},{L:.42,k:.42,gap:.1,snap:1.35},{L:.92,k:.6,gap:0,snap:1.55},{L:.7,k:.4,gap:2.4,snap:1.4,un:.3},{L:.58,k:.5,gap:.7,snap:1.42,un:.1},{L:.66,k:.62,gap:0,snap:1.8}];
let COS=null,SIN=null,REV=null;
function table(){if(COS)return;const n=SIZE;COS=new Float64Array(n/2);SIN=new Float64Array(n/2);for(let i=0;i<n/2;i++){COS[i]=Math.cos(2*Math.PI*i/n);SIN[i]=Math.sin(2*Math.PI*i/n)}REV=new Uint32Array(n);const b=Math.log2(n);for(let i=0;i<n;i++){let r=0;for(let k=0;k<b;k++)r|=(i>>k&1)<<(b-1-k);REV[i]=r}}
export function fft(re,im,inv){table();const n=SIZE;for(let i=0;i<n;i++){const j=REV[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let s=2;s<=n;s<<=1){const h=s>>1,q=n/s;for(let i=0;i<n;i+=s)for(let k=0,w=0;k<h;k++,w+=q){const c=COS[w],d=inv?SIN[w]:-SIN[w],a=i+k,b=a+h,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}
  if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
export const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483629;return h||1};
// recorded pipes as spectra
export function pipes(bytes){const I=new Int16Array(bytes),out=[];for(let p=0;(p+1)*PIPE<=I.length;p++){const re=new Float64Array(SIZE),im=new Float64Array(SIZE);for(let i=0;i<PIPE;i++)re[i]=I[p*PIPE+i]/32768;fft(re,im);let m=0;for(let i=0;i<SIZE/2;i++)m=Math.max(m,re[i]*re[i]+im[i]*im[i]);m=1/Math.sqrt(m);for(let i=0;i<SIZE;i++){re[i]*=m;im[i]*=m}out.push([re,im])}return out}
const through=(P,mix,shape,x)=>{const re=new Float64Array(SIZE),im=new Float64Array(SIZE),n=SIZE;re.set(x);fft(re,im);for(let i=0;i<=n/2;i++){let a=0,b=0;for(let p=0;p<mix.length;p++)if(mix[p]){a+=P[p][0][i]*mix[p];b+=P[p][1][i]*mix[p]}const g=shape(i*RATE/n),r=re[i],m=im[i];a*=g;b*=g;re[i]=r*a-m*b;im[i]=r*b+m*a;if(i&&i<n/2){re[n-i]=re[i];im[n-i]=-im[i]}}im[0]=im[n/2]=0;fft(re,im,true);return re};
// whole cycles in the loop nearest to the wanted revs
export const cyclesAt=rpm=>Math.max(1,Math.round(rpm/120*SIZE/RATE)),rpmOf=c=>c*120*RATE/SIZE;
export function engineLoop(P,kind,{sys=0,head=0,seed=1}={},rpm=1500){
  const K=KIND[kind],S=SYSTEM[sys],H=HEADER[head],out=new Float32Array(SIZE),R=rnd(seed*7919+kind.length*31+11),N=SIZE;
  if(K.ev){for(let i=0;i<N;i++){const t=i/N;out[i]=.5*Math.sin(6.2832*420*t)+.22*Math.sin(6.2832*843*t)+.1*Math.sin(6.2832*1270*t)}return{data:out,rpm:1500}}
  const C=cyclesAt(rpm),cyc=N/C,p=new Float64Array(N),q0=hash(seed+kind),off=K.fire.map((f,i)=>((q0>>(i*3))%7-3)/3),amp=K.fire.map((f,i)=>1+(((q0>>(i*2))%5-2)/2)*(.05+.1*K.growl+(H.un||0)));
  const rise=RATE*.00035/H.snap,fall=Math.min(cyc/K.n*.42,RATE*.0034*(1+K.dark))/Math.sqrt(H.snap);
  for(let c=0;c<C;c++)for(let j=0;j<K.n;j++){const at=(c+K.fire[j]/K.n)*cyc+off[j]*H.gap*RATE/1000+(R()-.5)*cyc*.004,a=amp[j]*(.9+.2*R())*(K.half&&j%2?1-K.half:1)*(K.lope?1-K.lope*Math.max(0,1-rpm/2600)*(.5+.5*Math.sin(c*2.4+j*.3)):1),i0=Math.floor(at),fr=at-i0,L=Math.ceil(fall*7);
    for(let i=0;i<L;i++){const x=i-fr;if(x<0)continue;const w=a*(1-Math.exp(-x/rise))*(Math.exp(-x/fall)-.42*Math.exp(-x/(fall*2.4)));p[(i0+i+N)%N]+=w*(1+(R()-.5)*(.16+.3*K.growl)*H.snap)}
    if(K.knock)for(let i=0;i<RATE*.003;i++)p[(i0+i+N)%N]+=(R()-.5)*K.knock*.5*Math.exp(-i/(RATE*.0008))}
  // the first length of pipe throws part of each pulse back, upside down
  const d=Math.max(2,Math.round(2*H.L/430*RATE)),x=new Float64Array(N);for(let z=0;z<2*N;z++){const i=z%N;x[i]=p[i]-H.k*x[(i-d+N)%N]*.82}
  let m=0;for(const v of x)m+=v;m/=N;for(let i=0;i<N;i++)x[i]-=m;
  const tune=.88+.24*((q0%97)/96),B=K.body.map((f,i)=>[f*tune,[1.5+K.growl,1.1,1.1-K.dark][i],[.5,.45,.6][i]]),top=(1900+3900*(1-K.dark))*(.6+.4*S.open);
  const y=through(P,S.mix,f=>{if(f<18)return 0;let g=.32;for(const[b,k,w]of B){const u=Math.log2(f/b)/w;g+=k*Math.exp(-u*u)}return g*Math.max(.5,f/140)**(S.hi*(1.12-.4*K.dark))/(1+(f/top)**4)**.5*(f<45?(f-18)/27:1)},x);
  let r=0;for(const v of y)r+=v*v;r=Math.sqrt(r/N)||1;
  // blower or turbine: a tone that turns a whole number of times in the loop, stronger with the revs
  if(K.whine){const w=Math.round(K.whine[0]*2*C),g=r*1.41*K.whine[1]*Math.min(3,.6+rpm/2200);for(let i=0;i<N;i++){const u=6.283185307*w*i/N;y[i]+=g*(Math.sin(u)+.35*Math.sin(2*u))}}
  let s=0;for(let i=0;i<N;i++){out[i]=Math.tanh(y[i]/r*S.edge*.4);s+=out[i]}s/=N;r=0;for(let i=0;i<N;i++){out[i]-=s;r+=out[i]*out[i]}r=.26/Math.sqrt(r/N);for(let i=0;i<N;i++)out[i]=Math.max(-1,Math.min(1,out[i]*r));return{data:out,rpm:rpmOf(C)}}
// unburnt fuel going off in the pipe: 0 crackle, 1 pop, 2 bang, 3 a deep thump («طخ»), 4 a dry metallic crack. A crack, the pipe ringing after it, then the street answering
const SHOT={rise:[.0005,.0009,.0019,.0026,.0004],hiss:[.005,.010,.022,.016,.006],amt:[.9,1,1.1,.75,1.2],mix:[[.1,.7,.6,.1,0],[.15,.45,.8,.7,0],[.15,.45,.8,.7,0],[.45,.7,.3,.75,.2],[0,.1,1,.35,0]],low:[.2,1.1,2.6,3.6,.5],at:[260,150,85,68,420],top:[7000,8000,9000,3600,11000],len:[.16,.3,.62,.5,.24],echo:[0,1,2,1.6,.7]};
export function pop(P,size=1,seed=1){const Q=SHOT,R=rnd(seed*104729+size*17+3),x=new Float64Array(SIZE),n=size===2||size===3?1:1+(R()*2|0);for(let k=0;k<n;k++){const at=8+Math.floor(k*RATE*(.012+.02*R())),a=k?.6*R()+.2:1,w=RATE*Q.rise[size]*(.8+.5*R());for(let i=0;i<w*9;i++){const u=i/w;x[at+i]+=a*(u<1?u:Math.exp(1-u)*(1.35-u*.38))}const l=RATE*Q.hiss[size];for(let i=0;i<l*5;i++)x[at+i]+=(R()-.5)*a*Q.amt[size]*Math.exp(-i/l)}
  const y=through(P,Q.mix[size],f=>f<28?0:(1+Q.low[size]*Math.exp(-((Math.log2(f/Q.at[size])/.8)**2)))/(1+(f/Q.top[size])**4)**.5,x),L=Math.floor(RATE*Q.len[size]),o=new Float32Array(L);
  let lp=0;const e=[[.043,.16],[.071,.12],[.118,.1],[.19,.07]];for(let i=0;i<L;i++){let v=y[i];if(Q.echo[size])for(const[t,g]of e){const j=i-Math.floor(t*RATE*(.8+.4*((seed*7)%5)/4));if(j>0)v+=y[j]*g*Q.echo[size]*.6}lp+=(v-lp)*.75;o[i]=lp}let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<L;i++)o[i]=Math.tanh(o[i]/m*1.8)/.947*Math.min(1,(L-i)/(L*.3));return o}
