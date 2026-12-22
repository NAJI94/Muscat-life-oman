// Procedurally modelled, bone-rigged people: one skinned mesh each. Dishdasha + kumma, massar, abaya, workwear.
import * as THREE from 'three';
import {Geo,smoothN,rgb} from './geo.js';
import {clamp,damp,smooth,TAU} from './util.js';
import {bakedHead,bakedHand} from './baked.js';
// bones: 0 hips 1 spine 2 head 3/5 upper arms 4/6 forearms 7/9 thighs 8/10 shins
const J=[[0,.94,0,-1],[0,1.14,0,0],[0,1.52,.01,1],[.176,1.395,0,1],[.196,1.14,0,3],[-.176,1.395,0,1],[-.196,1.14,0,5],[.095,.9,0,0],[.1,.49,0,7],[-.095,.9,0,0],[-.1,.49,0,9]];
export const SKIN=['#b07c56','#96633f','#c69a74','#7a4e34','#d8b08a'],cache=new Map();
const HAIR='#17100c',g2=(x,s)=>Math.exp(-x*x/(2*s*s)),mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// sculpted face: signed offsets on an ellipsoid, dense mesh at the front
function faceZ(x,y,f){ // forward displacement at face coordinates (metres from the head centre)
  const n=y>-.03?smooth(.03,-.022,y):smooth(-.047,-.021,y),w=.0065+.0055*smooth(.0,-.026,y);let d=(f?.0175:.0225)*n*g2(x,w)+.004*g2(x,.02)*g2(y+.03,.01);
  for(const s of[-1,1]){d-=.0105*g2(x-s*.033,.0155)*g2(y-.012,.0105);d+=(f?.0025:.005)*g2(x-s*.032,.02)*g2(y-.0345,.006);d+=.0045*g2(x-s*.046,.017)*g2(y+.02,.016)}
  d+=(f?.0045:.0036)*g2(x,.019)*(g2(y+.0535,.0046)+1.15*g2(y+.0655,.0054))-.0035*g2(x,.021)*g2(y+.0592,.0016);d+=(f?.004:.0075)*g2(x,.018)*g2(y+.089,.011)-.003*g2(x,.02)*g2(y+.076,.006);return d}
const HY=1.668,RX=.0815,RY=.118,RZ=.101;
function headPoint(a,b,o,off=0){const sy=Math.sin(b),cy=Math.cos(b),dx=Math.sin(a)*cy,dz=Math.cos(a)*cy;let y=sy*RY,j=smooth(.1,-1,sy),x=dx*(RX*(1-(o.f?.36:.24)*j*j)+off),z=dz*(RZ*(1-.1*j)+off);if(dz<0){z*=1+.06*smooth(-.6,.5,sy);y+=.0}
  if(dz>0){z*=.965;z+=faceZ(x,y,o.f)*smooth(.0,.45,dz)+.010*j*smooth(.2,.9,dz)}return[x,y+HY+off*sy,z+.004]}
function headShape(o,A,B){const az=i=>{const u=i/A*2-1;return Math.PI*(.42*u+.58*u*u*u)},front=(x,y)=>{const yy=y/RY,cy=Math.sqrt(1-yy*yy),k=Math.sqrt(Math.max(0,1-(x/(RX*cy))**2));return k*cy*RZ*.965+faceZ(x,y,o.f)+.004};return{front,az}}
// real face: a baked head mesh, coloured by region (skin, lips, lashes, beard, hair)
function realHead(G,o,lod,beard,grey){const hd=bakedHead(o.face||(o.f?'f0':'m0'),lod),sk=rgb(o.skin),hr=rgb(grey||HAIR),lipC=mixc(sk,rgb(o.f?'#a0443f':'#8c4238'),o.f?.62:.42),red=mixc(sk,rgb('#b04a36'),.5),dark=sk.map(v=>v*.55),lash=rgb('#140b08'),[ex,ey,ez,er]=hd.eye,n=hd.p.length/3,P=[],C=[],N=new Float32Array(n*3),t=hd.t,p=hd.p;
  for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,u=[0,1,2].map(k=>p[b+k]-p[a+k]),w=[0,1,2].map(k=>p[c+k]-p[a+k]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)N[q+k]+=m[k]}
  for(let i=0;i<n;i++){let x=p[i*3],y=p[i*3+1]-HY,z=p[i*3+2];const ax=Math.abs(x),l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1,nz=N[i*3+2]/l;let c=sk;
    c=mixc(c,red,.42*g2(ax-.042,.015)*g2(y+.022,.015)+.35*g2(x,.012)*g2(y+.02,.011));if(z>.03)c=mixc(c,dark,.3*g2(ax-ex,.02)*g2(y+HY-ey-.004,.011));
    const ear=smooth(.0755,.079,ax)*smooth(-.05,-.035,y)*smooth(.035,.025,y),lm=hd.lip[i]/255;
    if(!o.f){const line=-.031-.026*smooth(.072,.018,ax),jaw=smooth(line+.007,line-.007,y)*smooth(-.03,.0,z)*smooth(-.128,-.112,y),mus=smooth(.036,.026,ax)*smooth(-.034,-.041,y)*smooth(.05,.07,z),side=smooth(.06,.068,ax)*smooth(.045,.02,y)*smooth(-.004,.01,z)*smooth(.045,.03,z);let k=Math.max(jaw,mus,side)*(1-ear)*(1-smooth(.15,.45,lm));if(beard===0)k*=.16;else k*=beard===1?.86:.97;c=mixc(c,hr,k);
      const cap=Math.max(smooth(.052,.064,y),smooth(.012,-.004,z)*smooth(-.075,-.055,y))*(1-ear);c=mixc(c,rgb(grey||HAIR),cap);
      if(beard===2&&k>.5&&y<-.03){const g=.004+.009*smooth(-.06,-.11,y);x+=N[i*3]/l*g;y+=N[i*3+1]/l*g-.006*smooth(-.08,-.12,y);z+=N[i*3+2]/l*g}if(y>.1)y=.1+(y-.1)*.5}
    c=mixc(c,lipC,smooth(.1,.55,lm));const de=Math.hypot(ax-ex,y+HY-ey,z-ez);if(z>ez+.002&&de<er*1.16&&y+HY>ey)c=mixc(c,lash,smooth(er*1.16,er*1.05,de)*(o.f?1:.75));
    P.push([x,y+HY,z]);C.push(c)}
  for(let i=0;i<t.length;i+=3)for(const q of[t[i],t[i+1],t[i+2]]){const l=Math.hypot(N[q*3],N[q*3+1],N[q*3+2])||1;G.v(...P[q],N[q*3]/l,N[q*3+1]/l,N[q*3+2]/l,C[q])}
  const S=lod?8:14,rings=[[0,'#050404'],[.17,o.eye||'#3b2212'],[.4,'#241309'],[.47,'#ece6de'],[1.5,'#e2dad0']];
  for(const s of[-1,1]){const x=s*ex,r=er*.985;for(let k=0;k+1<rings.length;k++){const[t0,c]=rings[k],t1=rings[k+1][0];for(let i=0;i<S;i++){const a=TAU*i/S,b=TAU*(i+1)/S,Q=(q,w)=>[x+Math.sin(q)*Math.cos(w)*r,ey+Math.sin(q)*Math.sin(w)*r,ez+Math.cos(q)*r];k?G.quad(Q(t0,a),Q(t1,a),Q(t1,b),Q(t0,b),c):G.tri(Q(0,0),Q(t1,a),Q(t1,b),c)}}
    if(!lod)G.box(x+.0025,ey+.0027,ez+r+.0002,.0016,.0016,.0006,'#ffffff');
    const br=hd.brow,m=br.length-1;for(let i=0;i<m;i++){const w=i=>(o.f?.0021:.0036)*Math.pow(Math.sin(Math.PI*(.18+.8*i/m)),.6),q=(i,u)=>[s*br[i][0],br[i][1]+u*w(i),br[i][2]+.0016],A=[q(i,-1),q(i+1,-1),q(i+1,1),q(i,1)];s<0&&A.reverse();G.quad(...A,grey?'#8d877c':'#1a100b')}}
}
function body(o,lod=0){
  const key=lod+JSON.stringify(o);if(cache.has(key))return cache.get(key);
  const G=new Geo,si=[],sw=[],hi=!lod;const tag=(from,fn)=>{for(let i=from;i<G.p.length;i+=3){const w=fn(G.p[i],G.p[i+1],G.p[i+2]);const a=[0,0,0,0],b=[0,0,0,0];w.slice(0,4).forEach(([k,v],j)=>{a[j]=k;b[j]=v});si.push(...a);sw.push(...b)}};
  const part=(bone,fn)=>{const n=G.p.length;fn();tag(n,typeof bone==='function'?bone:()=>[[bone,1]])};
  // displace vertices, then rebuild their face normals
  const warpv=(from,fn)=>{const p=G.p,n=G.n;for(let i=from;i<p.length;i+=3){const q=fn(p[i],p[i+1],p[i+2]);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}for(let i=from;i<p.length;i+=9){const u=[0,1,2].map(k=>p[i+3+k]-p[i+k]),w=[0,1,2].map(k=>p[i+6+k]-p[i+k]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m)||1;for(let k=0;k<9;k++)n[i+k]=m[k%3]/l}};
  const{robe,skin:sk,hat,sash}=o,beard=o.f?0:o.long?2:o.beard?1:0,pants=o.pants,NS=hi?40:18;
  const torso=(x,y)=>{const t=smooth(1.02,1.24,y);return[[0,1-t],[1,t]]};
  const skirt=(x,y)=>{if(y>1.0)return torso(x,y);const t=smooth(.98,.62,y)*.92,l=smooth(-.09,.09,x),s=smooth(.62,.3,y);return[[7,t*l*(1-s*.75)],[9,t*(1-l)*(1-s*.75)],[8,t*l*s*.75],[10,t*(1-l)*s*.75]].concat(t<.9?[[0,1-t]]:[]).sort((a,b)=>b[1]-a[1]).slice(0,4)};
  const norm=f=>(x,y,z)=>{const w=f(x,y,z),s=w.reduce((a,b)=>a+b[1],0)||1;return w.map(([k,v])=>[k,v/s])};
  const folds=(n,amp)=>(x,y,z)=>{const a=Math.atan2(x,z),t=smooth(1.0,.25,y),u=smooth(1.0,1.15,y)*smooth(1.44,1.3,y),k=1+t*amp*(Math.sin(a*n+y*1.6)*.6+Math.sin(a*(n+4)-y*2.3+1.2)*.4)+u*.018*Math.sin(a*4+y*22);return[x*k,y,z*k]};
  if(!pants){part(norm(skirt),()=>{const n=G.p.length,w=o.f?1.12:1;if(o.f)G.lathe(0,0,[[0,.035],[.275,.035],[.268,.07],[.255,.25],[.24,.45],[.222,.65],[.205,.82],[.19,.96],[.162,1.08],[.166,1.2],[.176,1.29],[.176,1.35],[.16,1.4],[.115,1.44],[.06,1.48]],NS,robe,{sz:.74,ao:.12});else G.lathe(0,0,[[0,.09],[.236,.09],[.232,.12],[.226,.3],[.216,.5],[.207,.7],[.2,.88],[.184,1.02],[.18,1.1],[.185,1.2],[.196,1.29],[.204,1.345],[.196,1.385],[.152,1.424],[.1,1.45],[.074,1.488]],NS,robe,{sz:.72,ao:.12});if(hi)warpv(n,folds(o.f?8:6,o.f?.055:.034))});
    if(o.f){const tr=o.trim||'#c9a45a';part(norm(skirt),()=>{const n=G.p.length;G.lathe(0,0,[[.271,.075],[.268,.105]],NS,tr,{sz:.745});if(hi)warpv(n,folds(8,.055))});
      part(norm(torso),()=>{for(const s of[-1,1])for(let i=0;i<9;i++){const y0=.98+i*.045;G.box(s*.021,y0,.142+.012*Math.sin((y0-.98)*5),.009,.047,.006,tr)}})}
    else{part(norm(torso),()=>{G.box(0,1.2,.153,.02,.25,.007,robe);for(const s of[-1,1])G.box(s*.0115,1.2,.156,.002,.25,.003,'#cbbfa9');for(let i=0;i<4;i++)G.box(0,1.235+i*.055,.1575,.007,.007,.003,'#a3957d')});
      part(1,()=>{G.lathe(0,0,[[.082,1.462],[.079,1.485],[.073,1.507],[.068,1.508]],22,robe,{sz:.94});const n=o.tassel||'#c9a463';G.beam([.03,1.455,.085],[.042,1.39,.141],.008,n);G.beam([.042,1.39,.141],[.05,1.3,.153],.008,n);G.lathe(.05,.154,[[.004,1.21],[.013,1.215],[.011,1.27],[.007,1.285],[.011,1.293],[0,1.305]],8,n)})}
    if(sash)part(0,()=>{G.lathe(0,0,[[.2,.965],[.208,1.0],[.2,1.045]],NS,'#6f4a26',{sz:.76});G.lathe(0,0,[[.209,.992],[.211,1.0],[.209,1.012]],NS,'#d6d9dc',{sz:.76});G.beam([-.03,1.05,.17],[-.01,.95,.185],.052,'#d3d7da');G.beam([-.01,.95,.185],[.035,.905,.186],.05,'#c2c7cb');G.beam([.035,.905,.186],[.085,.905,.18],.036,'#d3d7da');G.box(-.034,1.05,.17,.05,.022,.034,'#c2c7cb');G.box(-.036,1.072,.17,.028,.045,.028,'#3a2415');G.box(-.037,1.117,.17,.055,.02,.034,'#d3d7da')})}
  else{part(norm(torso),()=>{const n=G.p.length;G.lathe(0,0,[[0,.9],[.164,.905],[.168,.95],[.17,1.02],[.176,1.15],[.19,1.28],[.192,1.35],[.178,1.4],[.135,1.438],[.075,1.475]],hi?30:16,robe,{sz:.68});if(hi)warpv(n,folds(5,.02))});part(1,()=>G.lathe(0,0,[[.08,1.465],[.077,1.495],[.07,1.497]],16,robe,{sz:.95}));part(0,()=>G.lathe(0,0,[[.172,.9],[.174,.94]],16,'#2a1d14',{sz:.69}));if(o.vest)part(norm(torso),()=>{G.lathe(0,0,[[.178,1.0],[.186,1.15],[.202,1.28],[.204,1.35],[.186,1.405]],18,o.vest,{sz:.7,cols:[o.vest,'#e8ecd8',o.vest,o.vest]})});
    for(const s of[1,-1]){const a=s>0?7:9,b=a+1;part((x,y)=>{const t=smooth(.56,.42,y);return[[a,1-t],[b,t]]},()=>G.lathe(s*.092,0,[[.066,.09],[.068,.2],[.071,.36],[.072,.48],[.082,.62],[.092,.78],[.094,.92]],hi?18:10,pants))}}
  const aseg=hi?18:9;for(const s of[1,-1]){const a=s>0?3:5,b=a+1,x=s*.174;part((_,y)=>{const t=smooth(1.21,1.09,y);return[[a,1-t],[b,t]]},()=>{const n=G.p.length,w=pants?.82:1;G.lathe(x+s*.012,0,[[o.f?.07:.058*w,.895],[o.f?.074:.06*w,.9],[o.f?.066:.057*w,1.0],[.056*w,1.12],[.056,1.22],[.06,1.31],[.057,1.355],[.044,1.392],[.022,1.41],[0,1.413]],aseg,o.sleeve||robe);if(o.f)G.lathe(x+s*.012,0,[[.0755,.902],[.0735,.925]],aseg,o.trim||'#c9a45a');if(hi)warpv(n,(X,y,z)=>{const c=x+s*.012,q=Math.atan2(X-c,z),k=1+.05*Math.sin(y*64+q*2)*smooth(.07,.0,Math.abs(y-1.13))+.03*Math.sin(q*4)*smooth(1.1,.9,y);return[c+(X-c)*k,y,z*k]})});
    part(b,()=>{const hx=x+s*.012,fm=o.f?.84:.94,h=bakedHand(lod),P=i=>[hx+s*h.p[i*3]*fm,.898+h.p[i*3+1]*fm,.004+h.p[i*3+2]*fm];G.lathe(hx,.002,[[.027*fm,.88],[.031*fm,.96]],10,sk);for(let i=0;i<h.t.length;i+=3){const a=P(h.t[i]),b=P(h.t[i+1]),c=P(h.t[i+2]);s>0?G.tri(a,b,c,sk):G.tri(a,c,b,sk)}});
    part(s>0?8:10,()=>{const fx=s*.095;if(o.f||pants){const n=G.p.length;G.lathe(fx,.045,[[0,.0],[.043,.004],[.046,.03],[.04,.062],[.026,.085],[0,.09]],12,o.shoe||'#1f1917',{sz:2.75});G.lathe(fx,-.012,[[.04,.05],[.038,.11],[.04,.14]],10,o.f?robe:pants)}else{G.box(fx,.0,.035,.088,.022,.262,'#4a3020');const n=G.p.length;G.lathe(fx,.045,[[0,.02],[.036,.024],[.04,.042],[.033,.064],[0,.078]],12,sk,{sz:2.7});G.lathe(fx,-.02,[[.036,.03],[.036,.08],[.036,.16]],10,sk);G.beam([fx-.041,.045,.085],[fx+.041,.045,.085],.026,'#5b3c26');G.box(fx,.04,.085,.086,.034,.032,'#5b3c26');G.box(fx,.055,-.03,.084,.016,.09,'#5b3c26')}})}
  part((x,y)=>{const t=smooth(1.49,1.56,y);return[[1,1-t],[2,t]]},()=>realHead(G,o,lod,beard,o.grey));
  part(2,()=>{const H=headShape(o,hi?58:24,hi?50:22);
    if(o.f){// shayla: a shell around the head with an oval opening for the face, then soft drapes
      const c=hat||robe,tr=o.trim||'#c9a45a',A=hi?64:28,B=hi?44:20,open=(p)=>{const x=p[0]/.0615,y=(p[1]-HY+.014)/.083;return p[2]>.02?x*x+y*y:9},pt=(i,j,d)=>{const a=H.az(i),b=Math.PI/2*(j/B*2-1),q=headPoint(a,b,{f:1},d),e=smooth(1,2.4,open(q));q[0]*=1+.05*Math.sin(b*9+a*3)*.4;return[q[0],q[1]+(b>0?.004:0),q[2]]};H.az=(i)=>{const u=i/A*2-1;return Math.PI*(.5*u+.5*u*u*u)};
      const base=headPoint,off=.0135;for(let j=2;j<B;j++)for(let i=0;i<A;i++){const q=[pt(i,j,off),pt(i+1,j,off),pt(i+1,j+1,off),pt(i,j+1,off)];if(q.filter(p=>open(p)<1).length>1)continue;G.quad(...q,c)}
      let e=null;const N=hi?44:20;for(let i=0;i<=N;i++){const t=TAU*i/N,x=Math.cos(t)*.0625,y=-.014+Math.sin(t)*.0845,yc=Math.max(-.098,Math.min(.075,y)),q=[x,HY+y,H.front(x*.98,yc)-faceZ(x,yc,1)+.011];if(e){G.beam(e,q,.0125,c);if(o.edge)G.beam([e[0]*1.02,e[1],e[2]+.005],[q[0]*1.02,q[1],q[2]+.005],.0045,tr)}e=q}}
    else if(o.massar){const c=o.massar,tr='#e6cf9a';G.lathe(0,0,[[.094,1.722],[.11,1.735],[.114,1.765],[.108,1.8],[.088,1.832],[.05,1.85],[0,1.853]],hi?30:16,c,{sz:1.14,cols:[c,tr,c,c,c,c]});for(let k=0;k<3;k++){let e=null;for(let i=0;i<=12;i++){const a=-1.1+i*.19+k*.12,y=1.742+k*.024+.03*Math.sin(i/12*Math.PI),q=[Math.sin(a)*.113,y,Math.cos(a)*.128];if(e)G.beam(e,q,.017,k===1?tr:c);e=q}}G.beam([.07,1.75,-.1],[.085,1.56,-.12],.036,c)}
    else if(hat==='cap'){G.lathe(0,0,[[.0925,1.722],[.095,1.76],[.085,1.8],[.05,1.822],[0,1.826]],20,'#c9ced1',{sz:1.14});G.box(0,1.728,.135,.14,.008,.085,'#c9ced1')}
    else if(hat==='hair'){const n=G.p.length;G.lathe(0,-.004,[[.088,1.715],[.091,1.75],[.08,1.79],[.05,1.808],[0,1.812]],22,HAIR,{sz:1.13})}
    else{const n=hi?64:24,rw=[[.0915,1.722],[.0925,1.737],[.093,1.752],[.093,1.767],[.092,1.782],[.09,1.795]];for(let r=0;r<5;r++)for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,P=(q,t)=>[Math.sin(t)*q[0],q[1],Math.cos(t)*q[0]*1.14],m=i%8,e=r===0||r===4?(i%2?'#f3ecdc':o.stitch):(r===2?(m===2||m===6||m===4):(m===3||m===5||m===0&&r===1))?o.stitch:'#f3ecdc';G.quad(P(rw[r],a),P(rw[r],b),P(rw[r+1],b),P(rw[r+1],a),e)}G.lathe(0,0,[[.09,1.795],[.055,1.806],[0,1.808]],n,'#f3ecdc',{sz:1.14})}});
  if(o.f)part((x,y)=>{const t=smooth(1.5,1.58,y);return[[1,1-t],[2,t]]},()=>{const c=hat||robe,n=G.p.length;G.lathe(0,-.004,[[.2,1.33],[.192,1.375],[.158,1.425],[.112,1.47],[.09,1.52],[.085,1.6]],hi?34:16,c,{sz:.84});if(hi)warpv(n,(x,y,z)=>{const a=Math.atan2(x,z),k=1+.05*Math.sin(a*5+y*46);return[x*k,y+.018*Math.sin(a*2),z*k+(z>0?.018*smooth(1.55,1.42,y):0)]});});
  for(let i=1;i<G.p.length;i+=3)G.p[i]-=.03*smooth(1.475,1.56,G.p[i]);smoothN(G,.45);const g=G.build();g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));cache.set(key,g);return g;
}
export const bodyFor=(look,lod=0)=>body({skin:SKIN[0],...look},lod);
const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,color:'#dadada',roughness:.78,metalness:0,envMapIntensity:.5});
export const LOOKS=[{robe:'#f6f3ec',beard:'#1d130d',stitch:'#8a4a1e'},{robe:'#f6f3ec',beard:'#1d130d',stitch:'#1d6b63',skin:SKIN[1]},{robe:'#e9dfc8',beard:'#d9d5cc',stitch:'#7d2b3a',massar:'#7d2b3a',sash:1,skin:SKIN[3]},{robe:'#cfd8de',beard:'#1d130d',stitch:'#2f4a7a',skin:SKIN[2]},{robe:'#f6f3ec',stitch:'#5b3a8a',skin:SKIN[4]},{robe:'#1b1a1f',f:1,hat:'#1b1a1f',skin:SKIN[2]},{robe:'#2b2230',f:1,hat:'#6b3d57',skin:SKIN[4]},{robe:'#24303a',f:1,hat:'#c9b79a',skin:SKIN[0]},{robe:'#3b6ea0',pants:'#2b2e33',hat:'cap',skin:SKIN[3],vest:'#e36f1e'},{robe:'#c94f3d',pants:'#3a4656',hat:'hair',skin:SKIN[1]},{robe:'#8b7b5c',beard:'#1d130d',stitch:'#8a4a1e',massar:'#1d6b63',skin:SKIN[1]},{robe:'#7f95a3',pants:'#c7b795',hat:'hair',beard:'#1d130d',skin:SKIN[0]}].map((l,i)=>({skin:SKIN[0],face:l.f?'f'+i%2:l.beard==='#d9d5cc'?'m2':'m'+i%2,...(l.beard==='#d9d5cc'?{grey:'#cfcac0',long:1}:{}),...l}));
export const POLICE={robe:'#8f7f5e',pants:'#6f6248',hat:'cap',beard:'#1d130d',skin:SKIN[1]};
export function makePerson(look,scale=1,lod=1){
  const mesh=new THREE.SkinnedMesh(bodyFor(look,lod),mat),bones=J.map(()=>new THREE.Bone);J.forEach(([x,y,z,p],i)=>{const q=p<0?[0,0,0]:J[p];bones[i].position.set(x-q[0],y-q[1],z-q[2]);if(p>=0)bones[p].add(bones[i])});mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=true;mesh.frustumCulled=false;const root=new THREE.Group;root.add(mesh);root.scale.setScalar(scale);
  const st={phase:Math.random()*6,run:0,move:0};
  const p={root,mesh,bones,x:0,z:0,y:0,h:0,pose:'idle',
    // speed in m/s drives the gait; pose: idle | talk | fall | dance | drive
    animate(dt,speed,time){const w=clamp(speed/1.5,0,1),r=smooth(2.6,5.2,speed);st.move=damp(st.move,w,9,dt);st.run=damp(st.run,r,7,dt);const m=st.move,R=st.run;st.phase+=dt*(speed>.1?4.6+speed*1.15:0);const a=Math.sin(st.phase),b=Math.cos(st.phase),amp=(.42+R*.46)*m,set=(i,x,y=0,z=0,k=14)=>{const q=bones[i].rotation;q.x=damp(q.x,x,k,dt);q.y=damp(q.y,y,k,dt);q.z=damp(q.z,z,k,dt)},br=Math.sin(time*1.7+p.h)*.02;
      if(p.pose==='fall'){set(0,-1.45,0,0,7);set(1,.1);set(2,.25);set(3,-.6,0,1);set(5,-.3,0,-1.1);set(7,-.35);set(8,.7);set(9,-.1);set(10,.3);bones[0].position.y=damp(bones[0].position.y,.2,8,dt);return}
      bones[0].position.y=damp(bones[0].position.y,.94+Math.abs(b)*.045*m*(1+R)-.03*R,18,dt);
      set(0,.05*m+R*.16,a*.09*m,0,30);set(1,.03*m+R*.08+br,-a*.16*m,0,30);set(2,-R*.18+br,a*.05*m+(p.pose==='idle'&&m<.1?Math.sin(time*.4+p.h*3)*.35:0));
      set(7,-a*amp,0,0,30);set(9,a*amp,0,0,30);set(8,Math.max(0,b)*(.55+R*.95)*m+.05,0,0,30);set(10,Math.max(0,-b)*(.55+R*.95)*m+.05,0,0,30);
      if(p.pose==='talk'){set(3,-.55+Math.sin(time*2.6+p.h)*.22,0,.12);set(4,-.95+Math.sin(time*3.3)*.25);set(5,.05,0,-.09);set(6,-.2)}
      else if(p.pose==='dance'){const d=Math.sin(time*3.1+p.x);set(3,.05,0,.1);set(4,-.15);set(5,-2.2+d*.25,0,-.15);set(6,-.35);set(0,.06*d,.2*Math.sin(time*1.55),0);bones[0].position.y=.93+Math.abs(d)*.03}
      else if(p.pose==='work'){const d=Math.sin(time*9);bones[0].position.y=damp(bones[0].position.y,.55,8,dt);set(0,.55);set(1,.3);set(7,-1.5);set(8,1.9);set(9,-1.1);set(10,1.7);set(3,-.9+d*.12);set(4,-.6);set(5,-1+d*.2);set(6,-.5+d*.2)}
      else if(p.pose==='wave'){set(3,.05,0,.1);set(4,-.1);set(5,-2.5,0,-.25);set(6,-.4+Math.sin(time*7)*.35)}
      else{set(3,a*amp*.85,0,.05+R*.05,30);set(5,-a*amp*.85,0,-.05-R*.05,30);set(4,-.12-R*1.2-m*.12);set(6,-.12-R*1.2-m*.12)}
    },
    sync(){root.position.set(p.x,p.y,p.z);root.rotation.y=p.h}
  };return p;
}
