// A hundred choices in every section of the workshop: each shape comes in several finishes and sizes, each colour in several uses.
// An option after the plain ones stands for (shape, finish, size); the numbers never move, so saved cars keep their parts.
export const FINISH=[['بلون الموتر',1,''],['كربون',1.35,'#1a1c1f','c'],['أسود لامع',1.1,'#0b0c0e','c'],['أحمر',1.12,'#c0202c','c'],['ذهبي',1.6,'#c99a3c','m'],['فضي',1.3,'#c4c9cd','m'],['أبيض',1.1,'#efeee9','c'],['أزرق',1.12,'#1f55b0','c'],['برتقالي',1.12,'#e2611c','c'],['أصفر',1.12,'#eebc1c','c'],['أخضر',1.12,'#2a7d46','c'],['نحاسي',1.5,'#b06a3c','m'],['بنفسجي',1.12,'#6a35a0','c'],['كروم مدخّن',1.45,'#5a5f66','m'],['رمادي حربي',1.1,'#6d7274','c'],['فيروزي',1.12,'#1c9aa0','c'],['زيتي',1.1,'#565c36','c'],['وردي',1.12,'#d25a90','c'],['تيتانيوم أزرق',1.7,'#6f86c4','m']];
const SIZED={sp:['','أعلى','أوطى'],ra:['','أعلى','أوطى'],fb:['','أطول','أقصر'],bn:['','أكبر','أصغر'],sk:['','أعرض','أنحف'],ex:['','أكبر','أصغر'],rr:['']},SCALE={sp:[1,1.38,.68],ra:[1,1.22,.84],fb:[1,1.7,.65],bn:[1,1.45,.65],sk:[1,1.5,.65],ex:[1,1.32,.8],rr:[1]};
// what tells the variants of a rim and of a tyre apart: [name, code]
export const RIMV=[['مقعّر لداخل','cv'],['حافة مصقولة','ps'],['خط أحمر على الحافة','rl'],['خط ذهبي على الحافة','gl'],['براغي مكشوفة','bt'],['غطا أحمر في النص','cp']];
export const TYV=[['حلقة بيضا رفيعة','l','#efece2'],['كتابة بيضا','t','#f1efe8'],['كتابة صفرا','t','#e8c020'],['خط أزرق','l','#2f6fd0'],['كتابة حمرا','t','#d0202c'],['خط أصفر','l','#e8c020'],['خط أخضر','l','#2f9a50'],['كتابة برتقالية','t','#e2701c'],['خط برتقالي','l','#e2701c']];
const cyc=(k,i)=>i%SIZED[k].length;
/** adds the variants of n-1 shapes until the list holds a hundred; every new entry is [name, price, {b,f,z}] */
export function grow(k,L){const n=L.length,V=k==='w'?RIMV:k==='ty'?TYV:null,O=L.map(q=>q);for(let u=0;O.length<100;u++){if(V&&u>=V.length)break;const f=u%FINISH.length,z=V?0:(u+(u/FINISH.length|0))%SIZED[k].length;for(let b=1;b<n;b++){const[nm,p]=L[b];O.push(V?[`${nm.split(':')[0]}، ${V[u][0]}`,p+[30,45,35,40,60,25,30,45,35][u],{b,v:u}]:[`${nm}، ${FINISH[f][0]}${SIZED[k][z]?`، ${SIZED[k][z]}`:''}`,Math.round(p*FINISH[f][1]*(z===1?1.2:1)/5)*5,{b,f,z}])}}return O}
export const scaleOf=(k,m)=>m&&SCALE[k]?SCALE[k][m.z||0]:1;
/* ---- colours ---- */
const hex=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
export const shades=(n,rows)=>rows.flatMap(([s,l,o=0])=>Array.from({length:n},(_,i)=>hex((i/n+o)%1,s,l)));
/* ---- glass ---- */
// how much light the film lets through, in the order of the saved numbers, and how dark the glass is drawn for it
export const PASS=[100,50,20,5,70,35,90,85,80,75,65,60,55,45,40,30,25,15,10,2];
export const darkOf=p=>{const T=[[0,1],[5,.97],[20,.8],[35,.66],[50,.52],[70,.34],[100,.16]];for(let i=1;i<T.length;i++)if(p<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(p-a)/(c-a)}return .16};
const GC=[['وردي','#e08aa8'],['أخضر','#4fae74'],['بنفسجي','#9a6ad8'],['برتقالي','#e68a3c'],['أحمر','#d84848'],['فيروزي','#3cc0c0'],['برونزي','#a87a4c'],['أسود','#4a4e54']];
// [name, price, colour, shine, roughness, kind for the shader: 0 plain, .9 mirror, 2 changing]
export const FILM=[...GC.map(([n,c])=>[`مرايا ${n}`,120,c,2.3,.03,.9]),...GC.slice(0,7).map(([n,c])=>[`مدخّن على ${n}`,70,c,.8,.06,0]),...GC.slice(0,7).map(([n,c])=>[`سيراميك يعكس ${n}`,165,c,1.5,.035,.35]),...GC.slice(0,6).map(([n,c])=>[`متلوّن على ${n}`,200,c,1.9,.04,2])];
// strips over the windscreen: [name, price, height, colour]
export const STRIP=[['رفيع',.2],['وسط',.34],['عريض',.5]].flatMap(([n,h],i)=>[['أسود','#000000'],...GC.slice(0,7),['أزرق','#3c78e0'],['ذهبي','#d0a040'],['أبيض','#e8e8e8'],['أصفر','#e8d040'],['كحلي','#24386a'],['بنّي','#6a4a30']].map(([c,k])=>[`شريط ${n} ${c}`,25+i*10,h,k]));
/* ---- lamps ---- */
const LC=[['أزرق ثلجي','#b8dcff'],['أزرق','#5a96ff'],['كحلي','#3a50ff'],['بنفسجي','#a060ff'],['وردي','#ff70b8'],['أحمر','#ff4038'],['برتقالي','#ff9030'],['كهرماني','#ffb030'],['ذهبي','#ffd050'],['ليموني','#e8ff50'],['أخضر','#50ff80'],['نعناعي','#90ffd0'],['فيروزي','#40f0f0'],['أبيض دافي','#fff0d0'],['أبيض صافي','#ffffff'],['مشمشي','#ffc090'],['سماوي','#80d0ff']];
export const HEADS=[['خافت',.7,35],['عادي',1.15,50],['قوي',1.75,90]].flatMap(([n,k,p])=>LC.map(([c,h])=>[`${c} ${n}`,p,h,k]));
// how the light under the car behaves: [name, price]
export const GLOWS=[['ثابتة',0],['تتنفّس بهدوء',30],['نبضة مع دقّة القلب',35],['قوس قزح يتبدّل',80],['تقوى مع السرعة',60],['تومض مع البريك',60],['موجة سريعة',45],['خافتة طول الوقت',20],['قوية طول الوقت',40],['شمعة ترمش',35]];
export function glowAt(mode,t,v=0,brake=0){const S=Math.sin;return mode===1?.55+.45*S(t*1.6):mode===2?.35+.65*Math.max(0,S(t*6.2))**6+.4*Math.max(0,S(t*6.2+.9))**8:mode===4?.35+Math.min(1,v/30)*1.1:mode===5?(brake?1.5:.55):mode===6?.6+.4*S(t*9):mode===7?.4:mode===8?1.5:mode===9?.7+.18*S(t*11)+.12*S(t*17.3):1}
/* ---- plate frames ---- */
const FC=[['أسود','#101113'],['كروم','#d4d9dc'],['ذهبي','#c99a3c'],['أحمر','#c0202c'],['أبيض','#efeee9'],['أزرق','#1f55b0'],['أخضر','#2a7d46'],['برتقالي','#e2611c'],['نحاسي','#b06a3c'],['وردي','#d25a90'],['بنفسجي','#6a35a0'],['فيروزي','#1c9aa0'],['أصفر','#eebc1c'],['رمادي','#6d7274'],['كحلي','#1b2a55'],['عنابي','#5e1522'],['زيتي','#565c36'],['بيج','#c9b48c'],['تيتانيوم','#6f86c4'],['بنّي','#5a3a24']];
export const FRAMES=[['بدون',0,'',0],...[['إطار رفيع',15],['إطار عريض',22],['إطارين',30],['زوايا بس',18],['إطار ببراغي',26]].flatMap(([n,p],s)=>FC.map(([c,h])=>[`${n} ${c}`,p,h,s+1]))];
/* ---- stripes: [name, price, kind for the shader, a, b, c] ---- */
export const STRIPES=[...[['خط واحد رفيع',.0,.05,0],['خط واحد عريض',0,.2,0],['خطين رفيعة قريبة',.04,.09,0],['خطين عريضة',.05,.4,0],['خطين بعيدة',.3,.38,0],['خط على اليمين',0,.09,-.42],['خط على اليسار',0,.09,.42],['خطين على اليسار',.03,.12,.38],['البونيت والسقف كامل',0,.62,0]].map(([n,...p])=>[n,45,10,...p]),
  ...[['خط جنب رفيع',0,.02,0],['خط جنب عريض',0,.11,0],['خط جنب عالي',.16,.035,0],['خط جنب نازل',-.2,.05,0],['خطين جنب',0,.03,.12],['خطين جنب بعيدة',.05,.03,.26],['ثلاث خطوط جنب',0,.022,.075],['حزام فوق الدعسات',-.28,.075,0]].map(([n,...p])=>[n,40,11,...p]),
  ...[['ثلث تحتي',-.22,0,0],['ربع تحتي',-.34,0,0],['نص فوقي',.02,1,0],['ثلث فوقي',.16,1,0],['حزام في النص كامل',-.1,2,.16]].map(([n,...p])=>[n,75,12,...p]),
  ...[['ضربات رفيعة ورا',4.6,.5,1],['ضربات عريضة ورا',1.6,.5,1.2],['ضربات على طول الجنب',2.6,.55,9],['ضربات متفرقة',2.2,.8,9],['ضربتين ورا',1.9,.62,.9],['ضربات قدّام وورا',3.2,.45,2.2]].map(([n,...p])=>[n,65,13,...p]),
  ...[['شطرنج صغير على الجنب',.06,.12,0],['شطرنج وسط على الجنب',.1,.2,0],['شطرنج كبير على الجنب',.16,.32,0],['شطرنج على السقف',.12,0,1],['شطرنج على البونيت',.1,0,2]].map(([n,...p])=>[n,90,14,...p]),
  ...[['تمويه كبير',1.6,.52,0],['تمويه وسط',2.8,.5,0],['تمويه صغير',5,.5,0],['بقع متفرقة',3.4,.64,0],['رشّة لون',9,.68,0]].map(([n,...p])=>[n,150,15,...p]),
  ...[['نقاط تتلاشى لقدّام',9,0,0],['نقاط كبيرة تتلاشى',5,0,0],['خلية نحل تتلاشى',7,1,0],['خلية نحل كبيرة',4,1,0]].map(([n,...p])=>[n,130,16,...p]),
  ...[['وشاح مايل عند الباب',.1,.28,1.1],['وشاحين مايلة',.2,.14,1.1],['وشاح عريض ورا',-.9,.55,1.4],['سهم على الباب',.3,.2,-9],['وشاح رفيع',.0,.1,.8]].map(([n,...p])=>[n,70,17,...p]),
  ...[['موجة على الجنب',.05,.05,3],['موجة عالية',.1,.04,2.2],['موجتين',.05,.03,4],['خط متعرّج',.05,.035,-6],['أسنان على طول الجنب',.1,.06,-10]].map(([n,...p])=>[n,75,18,...p])];
export const STRIPE_GLSL=`float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float bandS(float d,float w){return smoothstep(.006,-.006,abs(d)-w);}
float stripeX(vec4 P,vec3 o,vec3 n,vec4 S,vec4 D,float hl){float up=smoothstep(.28,.5,n.y),sd=smoothstep(.45,.7,abs(n.x)),k=P.x,m=0.,y=o.y-S.w;vec2 fl=vec2(o.z,o.y);
if(k<10.5){float x=P.w==0.?abs(o.x):o.x-P.w*D.w*0.-P.w;x=abs(x);m=max(up,smoothstep(.45,.7,abs(n.z)))*smoothstep(P.y-.006,P.y+.006,x+(P.y==0.?.02:0.))*smoothstep(P.z+.006,P.z-.006,x);}
else if(k<11.5){float d=y-P.y-o.z*.02;m=bandS(d,P.z);if(P.w>0.){m=max(m,bandS(d+P.w,P.z));if(P.w<.1)m=max(m,bandS(d+P.w*2.,P.z));}m*=sd;}
else if(k<12.5){float d=o.y-D.x-P.y;m=P.z<.5?smoothstep(.01,-.01,d):P.z<1.5?smoothstep(-.01,.01,d):bandS(d,P.w);}
else if(k<13.5){float q=fract((o.z+o.y*.75)*P.y),e=P.w>5.?1.:step(o.z,D.z+(P.w-1.)*.5)*step(D.z-P.w,o.z+o.y*.75);if(P.w>2.&&P.w<5.)e=step(.9,abs(o.z));m=sd*e*smoothstep(P.z,P.z+.02,q);}
else if(k<14.5){vec2 g=P.w<.5?fl:o.xz;float w=max(fwidth(g.x),fwidth(g.y))/P.y;float c=mod(floor(g.x/P.y)+floor(g.y/P.y),2.);m=mix(c,.5,smoothstep(.3,1.,w))*(P.w<.5?sd*step(abs(y),P.z*.5):up*(P.w<1.5?step(D.y-.12,o.y):step(D.w+.1,o.z)));}
else if(k<15.5){vec3 q=o*P.y;float v=n2(q.xz+q.y)*.6+n2(q.zy*1.7+7.)*.4;m=smoothstep(P.z-.015,P.z+.015,v);}
else if(k<16.5){vec2 g=(sd>.5?fl:o.zx)*P.y;if(P.z>.5)g.y+=.5*mod(floor(g.x),2.);vec2 f=fract(g)-.5;float r=clamp((hl*.35-o.z)/(hl*1.35),0.,1.)*.62,w=fwidth(g.x);m=mix(smoothstep(r+.04,r-.04,P.z>.5?max(abs(f.x)*1.1,abs(f.y)):length(f)),r*r*2.,smoothstep(.4,1.2,w));}
else if(k<17.5){float d=P.w<-5.?o.z-P.y+abs(y)*1.4:o.z-P.y+o.y*P.w-.7;m=sd*bandS(d,P.z);if(P.z<.15&&P.z>.12)m=max(m,sd*bandS(d+.42,P.z));}
else{float v=P.w>0.?sin(o.z*P.w):abs(fract(o.z*-P.w*.25)-.5)*4.-1.;float d=y-v*P.y;m=sd*bandS(d,P.z);if(P.w>3.5)m=max(m,sd*bandS(d+.12,P.z));}
return m;}
`;
/* ---- ready made stances ---- */
export function stances(off){const O=[],add=(n,p)=>O.push([n,p]),cm=v=>`${Math.abs(v)} سم`;if(off){for(const d of[3,5,7,9,11,13,15,17,20])for(const o of[0,2,4,6])add(`رفع ${cm(d)}${o?`، تواير طالعة ${o} سم`:''}`,{jm:4,dh:d,cb:0,of:o,or:o,jh:0});for(const d of[-2,-4,-6,-8,-10,-12])for(const c of[0,2,4])add(`تنزيل ${cm(d)}${c?`، ميلان ${c}°`:''}`,{jm:2,dh:d,cb:c,of:0,or:0,jh:0})}
  for(const d of[-2,-4,-6,-8,-10,-12])for(const c of[0,2,4,6])if(!off)add(`كويل أوفر نازل ${cm(d)}${c?`، ميلان ${c}°`:''}`,{jm:2,dh:d,cb:c,of:c?1:0,or:c?2:0,jh:0});
  for(const d of[-6,-8,-10,-12,-14,-16])for(const c of[0,3,5,8])add(`هوائية نازلة ${cm(d)}${c?`، ميلان ${c}°`:''}`,{jm:3,dh:d,cb:c,of:c>4?2:0,or:c>4?3:0,jh:0});
  for(const d of[-1,-2,-3,-4,-5])for(const o of[0,2,4])add(`نوابض قصيرة نازلة ${cm(d)}${o?`، تواير طالعة ${o} سم`:''}`,{jm:1,dh:d,cb:0,of:o,or:o,jh:0});
  for(const d of[-5,-7,-9,-11,-13])for(const j of[-1,1,2])add(`حلبة نازلة ${cm(d)}، ${j<0?'أنعم':j>1?'أقسى شي':'قاسية'}`,{jm:5,dh:d,cb:3,of:1,or:2,jh:j});
  if(!off)for(const d of[0,3,6,9,12,15])for(const o of[0,3,6])add(`مرفوع ${cm(d)}${o?`، تواير طالعة ${o} سم`:''}`,{jm:4,dh:d,cb:0,of:o,or:o,jh:0});return O.slice(0,100-6)}
