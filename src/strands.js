// Combed hair: narrow ribbons of strands that grow from the scalp, are combed along it, gathered, plaited or left to fall round neck and shoulders.
// Used for the soft cuts of men and for the hair of women in their salon and at home. The styles themselves are data (hairdos.js).
import * as THREE from 'three';
import {clamp,rng,smooth,TAU} from './util.js';
const hyp=Math.hypot,mix=(a,b,t)=>a+(b-a)*t;
// skull, neck and shoulders of the two bodies, in metres above the ground
const HEAD={f:{C:[0,1.635,-.034],R:[.0775,.1005,.0905],neck:[0,-.052,.05],torso:[0,1.300,-.036,.230,.188,.152],k:.82,brow:1.655,ear:[.079,1.603,-.028]},
  m:{C:[0,1.692,.012],R:[.0935,.115,.113],neck:[0,-.012,.066],torso:[0,1.365,-.014,.27,.186,.168],k:1,brow:1.735,ear:[.097,1.672,.012]}};
// height of the hairline round the head, from the forehead (0) to the nape (pi)
const LINE=[[0,1.684],[.42,1.679],[.60,1.668],[.74,1.646],[.88,1.610],[1.08,1.597],[1.32,1.599],[1.55,1.618],[1.9,1.634],[2.15,1.606],[2.5,1.574],[3.1416,1.560]];
const lineAt=a=>{a=Math.abs(a);for(let i=1;i<LINE.length;i++)if(a<=LINE[i][0]){const[p,q]=LINE[i-1],[r,s]=LINE[i],t=(a-p)/(r-p);return mix(q,s,t*t*(3-2*t))}return 1.56};
let TX=null;
/** four bundles of strands side by side: thick at the root, thinning to single hairs at the tip */
function strandTex(){if(TX)return TX;const W=512,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=rng(91);g.clearRect(0,0,W,H);
  for(let b=0;b<4;b++){const x0=b*128+7,w=114;for(let k=0;k<330;k++){const u=R(),e=Math.abs(u-.5)*2,x=x0+u*w,len=(1-.45*e*e)*(.60+.42*R()),v=R(),l=Math.round(120+118*v*v+(R()<.05?17:0)),sw=(R()-.5)*7,t0=e>.8?R()*.05:0;g.strokeStyle=`rgba(${l},${l},${l},${k<130?1:.95})`;g.lineWidth=k<130?2.7:1.1+R()*.9;g.beginPath();g.moveTo(x,t0*H);g.bezierCurveTo(x+sw,H*len*.33,x-sw*.6,H*len*.66,mix(x,x0+w/2,.16+.16*R()),H*len);g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return TX=t}
const mats=new Map;
export function hairMat(col='#1a120d',soft=1,skin='#a87450'){const key=col+soft+skin;if(mats.has(key))return mats.get(key);const m=new THREE.MeshStandardMaterial({map:strandTex(),color:new THREE.Color(col).multiplyScalar(1.5),vertexColors:true,roughness:.72,envMapIntensity:.3,side:THREE.DoubleSide,alphaTest:.34,/* soft edges wherever the picture is drawn with several samples to a dot */alphaToCoverage:true});
  m.onBeforeCompile=h=>{h.uniforms.uSoft={value:soft};h.uniforms.uSkin={value:new THREE.Color(skin).multiplyScalar(.34)};h.vertexShader='attribute vec3 tg;varying vec3 vTg;\n'+h.vertexShader.replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nvTg=normalMatrix*(skinMatrix*vec4(tg,0.)).xyz;\n#else\nvTg=normalMatrix*tg;\n#endif');
    // light runs along a strand and not across it: two bands, one of the lamp's colour and one tinted by the hair
    h.fragmentShader='varying vec3 vTg;uniform float uSoft;uniform vec3 uSkin;\n'+h.fragmentShader.replace('#include <color_fragment>','if(vColor.r<0.)diffuseColor=vec4(uSkin,1.);else diffuseColor.rgb*=vColor;').replace('#include <opaque_fragment>',`{vec3 T=normalize(vTg),V=normalize(vViewPosition);float j=(diffuseColor.r/max(diffuse.r,.001)-.6)*.16;vec3 add=vec3(0.);
#if NUM_DIR_LIGHTS>0
for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 L=directionalLights[i].direction,H=normalize(L+V);float nl=smoothstep(-.25,.5,dot(normal,L)),th=dot(normalize(T+normal*(j-.05)),H),t2=dot(normalize(T+normal*(j+.12)),H);add+=directionalLights[i].color*nl*(pow(max(0.,1.-th*th),110.)*.022*uSoft+pow(max(0.,1.-t2*t2),26.)*.20*diffuseColor.rgb);}
#endif
outgoingLight+=add+diffuseColor.rgb*.05;}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'strands';m.shadowSide=THREE.DoubleSide;mats.set(key,m);return m}

/** the ribbons of one style on one kind of head. `skin` picks the bones; `roots` (men) are points of the real scalp: [x,y,z,nx,ny,nz] */
export function hairGeo(st,sex='f',roots=null){
  const B=HEAD[sex],[Cx,Cy,Cz]=B.C,[Rx,Ry,Rz]=B.R,R=rng(st.seed||(hash(st.id||'')%9973)+3),k=B.k,lo=st.lo?.62:1;/* lo: people in the street, fewer and broader ribbons */if(lo<1)st={...st,n:Math.round((st.n||(roots?680:210))*.46),w:(st.w||.021)*1.5,pn:Math.round((st.pn||46)*.5),fn:Math.round((st.fn||30)*.6)};
  const P=[],N=[],T=[],U=[],K=[],I=[],SI=[],SW=[];
  // how far outside the skull a point is (1 = on it), and the way out
  const out=(x,y,z)=>{const a=(x-Cx)/Rx,b=(y-Cy)/Ry,c=(z-Cz)/Rz;return hyp(a,b,c)},nrm=(x,y,z)=>{const a=(x-Cx)/Rx/Rx,b=(y-Cy)/Ry/Ry,c=(z-Cz)/Rz/Rz,l=hyp(a,b,c)||1;return[a/l,b/l,c/l]};
  const onHead=(x,y,z,o=1)=>{const q=out(x,y,z)||1;return[Cx+(x-Cx)/q*o,Cy+(y-Cy)/q*o,Cz+(z-Cz)/q*o]};
  // the brow of the head stands a little out of the round shape: hair has to lie over it
  const brow=p=>.0125*smooth(Cy+.005,Cy+.038,p[1])*smooth(Cz+.25*Rz,Cz+.65*Rz,p[2]);
  const push=(p,off,fr=1,fringe=0)=>{// keep off the skull, the face, the neck and the shoulders
    // loose hair frames the face and never hangs before the eyes
    if(sex==='f'&&!fringe&&p[2]>Cz+.02){const m=.0665*smooth(Cy+.058,Cy+.018,p[1])*smooth(Cy-.17,Cy-.11,p[1])*smooth(Cz+.02,Cz+.045,p[2]),s=p[0]>=(st.part??0)*.030*k?1:-1;if(p[0]*s<m)p[0]=s*m}
    if(sex==='f'&&p[1]>Cy&&p[2]>Cz)off+=brow(p);const o=1+off/Rz,q=out(...p);if(q<o){const e=onHead(...p,o);p[0]=e[0];p[1]=e[1];p[2]=e[2]}
    const nx=p[0],nz=p[2]-B.neck[1],nr=B.neck[2]+off;if(p[1]<Cy-.03&&p[1]>B.torso[1]+.1){const d=hyp(nx,nz);if(d<nr){const f=nr/(d||1);p[0]=nx*f;p[2]=B.neck[1]+nz*f}}
    const[tx,ty,tz,ta,tb,tc]=B.torso,a=(p[0]-tx)/(ta+off),b=(p[1]-ty)/(tb+off),c=(p[2]-tz)/(tc+off),e=a*a+b*b;if(e<1&&e+c*c<1){// it lies on the chest or on the back, whichever side of the shoulder it came down
      const zz=Math.sqrt(1-e)*(tc+off);p[2]+=(tz+fr*zz-(fr<0&&sex==='f'?.022:0)-p[2])*(b>.86?.6:1)}
    // over the collar behind the neck, not through it
    if(sex==='f'&&p[1]<1.512&&p[1]>1.415&&p[2]<-.046){const y=p[1],cr=(y>1.483?mix(.090,.056,(y-1.483)/.018):y>1.456?mix(.142,.090,(y-1.456)/.027):.152)+.011+off,dz=(p[2]+.056)/1.16,d=hyp(p[0],dz);if(y<1.501+.011&&d<cr&&d>.001){const f=Math.max(.05,Math.sqrt(Math.max(0,cr*cr-p[0]*p[0])));if(Math.abs(p[0])<cr)p[2]=Math.min(p[2],-.056-1.16*f)}}return p};
  const weight=y=>{// head above, chest below: long hair does not swing through the body when the head turns
    const t=smooth(Cy-.05,Cy-.20,y);return[13,1,0,0,Math.round(255*(1-t)),255-Math.round(255*(1-t)),0,0]};
  const vert=(p,n,t,u,v,c)=>{P.push(...p);N.push(...n);T.push(...t);U.push(u,v);K.push(c,c,c);const w=weight(p[1]);SI.push(w[0],w[1],0,0);SW.push(w[4],w[5],0,0)};
  /* one ribbon along a line of points; w its width, c how light it is, flat: it lies along the head */
  const ribbon=(L,w,c,{taper=.55,root=.8,v0=0,v1=1,side=null,cup=.3}={})=>{const n=L.length;if(n<3)return;const col=(R()*4|0)/4+.012,cw=.25-.024,fl=R()<.5,b=P.length/3;let pr=null;
    for(let i=0;i<n;i++){const p=L[i],a=L[Math.max(0,i-1)],e=L[Math.min(n-1,i+1)];let t=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],l=hyp(...t)||1;t=t.map(v=>v/l);let o=p[1]<Cy-.09?[p[0]*1.1,.03,(p[2]-(B.neck[1]))]:nrm(...p);{const d=o[0]*t[0]+o[1]*t[1]+o[2]*t[2];o=o.map((v,j)=>v-t[j]*d);l=hyp(...o)||1;o=o.map(v=>v/l)}
      let s=side||[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]];if(pr){const d=s[0]*pr[0]+s[1]*pr[1]+s[2]*pr[2];if(d<0)s=s.map(v=>-v);s=s.map((v,j)=>v*.6+pr[j]*.4);l=hyp(...s)||1;s=s.map(v=>v/l)}pr=s;
      const u=i/(n-1),W=w*mix(root,1,smooth(0,.25,u))*mix(1,taper,smooth(.45,1,u))/2,v=mix(v0,v1,u),dk=c*mix(.62,1,smooth(0,.22,u));
      for(const q of[-1,1])vert([p[0]+s[0]*W*q-o[0]*W*cup*.5,p[1]+s[1]*W*q-o[1]*W*cup*.5,p[2]+s[2]*W*q-o[2]*W*cup*.5],[o[0]+s[0]*q*.45,o[1]+s[1]*q*.45,o[2]+s[2]*q*.45].map((x,_,A)=>x/hyp(...A)),t,col+((q>0)!==fl?cw:0),v,dk);
      if(i){const a=b+i*2;I.push(a-2,a-1,a,a,a-1,a+1)}}};
  /* a closed tube of strands: plaits, knots and bands of hair */
  const tube=(L,rad,c,{seg=7,rep=2,flat=1}={})=>{const n=L.length,b=P.length/3;let ref=[0,0,1];for(let i=0;i<n;i++){const p=L[i],a=L[Math.max(0,i-1)],e=L[Math.min(n-1,i+1)];let t=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],l=hyp(...t)||1;t=t.map(v=>v/l);let s=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]];l=hyp(...s);if(l<.2){ref=[1,0,0];s=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]];l=hyp(...s)}s=s.map(v=>v/l);const o=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];ref=o;const r=typeof rad==='function'?rad(i/(n-1)):rad;
      for(let j=0;j<=seg;j++){const A=TAU*j/seg,ca=Math.cos(A),sa=Math.sin(A)*flat,nn=[s[0]*ca+o[0]*sa,s[1]*ca+o[1]*sa,s[2]*ca+o[2]*sa];vert([p[0]+nn[0]*r,p[1]+nn[1]*r,p[2]+nn[2]*r],nn,t,.02+.2*(j/seg)+.25*(i&0),.04+.40*Math.abs(((i/(n-1)*rep)%2)-1),c*(.72+.28*Math.max(0,nn[1]*.3+.7)))}
      if(i)for(let j=0;j<seg;j++){const a=b+i*(seg+1)+j;I.push(a-seg-1,a-seg,a,a,a-seg,a+1)}}};
  // the scalp itself under the ribbons (women; men have their own under-hair)
  if(sex==='f'){const A=44,Q=11,b=P.length/3;for(let i=0;i<=A;i++){const az=-Math.PI+TAU*i/A,y0=lineAt(az),e0=Math.asin(clamp((y0-Cy)/Ry,-.99,.99));for(let j=0;j<=Q;j++){const e=mix(e0,Math.PI/2,(j/Q)**.9),tm=smooth(.5,.9,Math.abs(az))*smooth(1.75,1.3,Math.abs(az)),f=1.014+.012*smooth(0,.25,j/Q)-(j?0:.022)+.035*tm*(1-smooth(0,.6,j/Q)),x=Math.cos(e)*Math.sin(az),y=Math.sin(e),z=Math.cos(e)*Math.cos(az),p=[Cx+Rx*x*f,Cy+Ry*y*f,Cz+Rz*z*f],n=nrm(...p);vert(p,n,[0,-Math.cos(e),Math.sin(e)],.04+.17*Math.abs((i%4)/2-1),.02+.4*(j/Q),.42);if(i&&j){const q=b+i*(Q+1)+j;I.push(q-1,q,q-Q-1,q-1,q-Q-1,q-Q-2)}}}}
  const px=(st.part??0)*.030*k,loose=[],tie=st.tie;
  // the way a strand is combed where it leaves the scalp
  const comb=(x,y,z,m)=>{const s=x>=px?1:-1,top=smooth(Cy+.02,Cy+.07,y);if(m==='down')return[s*mix(.35,1,top),-mix(1.3,.35,top),mix(-.15,-.28,top)];if(m==='back')return[x*1.2,mix(-.7,-.05,top),-1];if(m==='front')return[x*1.5,mix(-.8,-.15,top),z>Cz-.02?1:.55];if(m==='side')return[st.part<0?-1:1,mix(-.8,-.1,top),.12];if(m==='up')return[x*2,1,.1];if(m==='fall')return[x*6,mix(-1,-.35,top),z>Cz?1:-1];return m?[m[0]-x,m[1]-y,m[2]-z]:[0,-1,0]};
  const wv=st.wave||0,cu=st.curl||0,vol=st.vol??.35,off0=.0045+.010*vol*k+(roots?.0085:0);
  /* let one strand grow: root, way of combing, length, and what stops it */
  const grow=(r,m,L,o={})=>{const N1=Math.max(5,Math.min(26,Math.ceil(L/(cu?.009:.0145)*lo))),ds=L/N1,p=sex==='f'?push([r[0],r[1],r[2]],0):[r[0],r[1],r[2]],n=r[3]!==undefined?[r[3],r[4],r[5]]:nrm(...p),A=[],lay=o.lay??R(),lift=(o.lift??(roots?vol*.55:vol))*(roots?clamp(L/.10,.2,1):1),az=Math.atan2(p[0],p[2]-Cz);let v=comb(...p,m),l=hyp(...v)||1;v=v.map((q,i)=>q/l+n[i]*lift*1.15);l=hyp(...v);v=v.map(q=>q/l);
    const side=o.push?(o.push[2]<0?-1:1):r[2]>Cz+(o.fz??-.004)*k?1:-1;const ph=(o.ph??az*(cu?2.2:.9))+lay*(cu?6:.7),fq=TAU/(cu?.026+.022*(1-cu)+.008*lay:.098+.012*lay),am=cu?(.0075+.006*cu)*k:.0165*wv*k;A.push([...p]);let s=0;
    for(let i=1;i<=N1;i++){s+=ds;const over=out(...p)<1.45&&p[1]>Cy-.03;let d=comb(...p,m),dl=hyp(...d)||1;if(over){const g=o.stiff??.5;v=v.map((q,j)=>q+d[j]/dl*g*(ds/.0145))}v[1]-=(o.g??(over?.10:.85))*(ds/.0145);if(o.push)for(let j=0;j<3;j++)v[j]+=o.push[j]*(ds/.0145);if(st.flip&&s/L>.72&&!over){const e=(s/L-.72)/.28;v[0]+=(p[0]>=0?1:-1)*st.flip*e*1.3;v[1]+=Math.abs(st.flip)*e*.75;if(st.flip<0)v[2]+=.4*e}
      {const w=nrm(...p),q=out(...p),hug=smooth(Cy-.13*k,Cy-.05*k,p[1]);if(hug>0&&!o.free){const vn=v[0]*w[0]+v[1]*w[1]+v[2]*w[2],most=clamp((1.09+.34*vol+.07*lay-q)*3,-.7,.5+lift*.4),cut=vn>most?(vn-most)*hug:0;for(let j=0;j<3;j++)v[j]-=w[j]*cut}}
      l=hyp(...v)||1;v=v.map(q=>q/l);p[0]+=v[0]*ds;p[1]+=v[1]*ds;p[2]+=v[2]*ds;push(p,off0*(.35+.65*lay)+(o.off||0)+(over?.010*vol*smooth(0,.25,s/L):0),side,o.fr);
      const q=[...p];if(am){const e=smooth(cu?.02:.05,cu?.18:.38,s/L),w=nrm(...p),t=v,sd=[t[1]*w[2]-t[2]*w[1],t[2]*w[0]-t[0]*w[2],t[0]*w[1]-t[1]*w[0]],a=Math.sin(ph+s*fq)*am*e,b=Math.cos(ph+s*fq)*am*e*(cu?1:.35);for(let j=0;j<3;j++)q[j]+=sd[j]*a+w[j]*(b+am*e*(cu?.9:.3))}A.push(q)}
    // where it lies on the back it lies smooth
    if(sex==='f')for(let k0=0;k0<3;k0++)for(let i=1,z=A[0][2];i<A.length-1;i++){const c=A[i][2];if(A[i][1]<Cy-.08)A[i][2]=(z+2*c+A[i+1][2])/4;z=c}
    return A};
  const roots1=[];
  if(roots){/* evenly over the skull, each moved to the nearest point of the real scalp */const n=st.n||680;for(let i=0;i<n;i++){const e=1-(i+.5)/n*1.5,a=i*2.399963,h=Math.sqrt(Math.max(0,1-e*e)),x=Cx+Rx*h*Math.sin(a),y=Cy+Ry*e,z=Cz+Rz*h*Math.cos(a);let b=null,bd=.02**2;for(const q of roots){const d=(q[0]-x)**2+(q[1]-y)**2+(q[2]-z)**2;if(d<bd){bd=d;b=q}}if(b)roots1.push([mix(b[0],x,.35),mix(b[1],y,.35),mix(b[2],z,.35),b[3],b[4],b[5]])}}
  else{const n=st.n||210,G=2.399963;for(let i=0;roots1.length<n&&i<n*4;i++){const e=1-(i+.5)/(n*1.28)*1.55,az=i*G%TAU-Math.PI,E=Math.asin(clamp(e,-1,1)),y=Cy+Ry*Math.sin(E);if(y<lineAt(az)+.003)continue;roots1.push([Cx+Rx*Math.cos(E)*Math.sin(az)*1.03,y,Cz+Rz*Math.cos(E)*Math.cos(az)*1.03])}}
  // the edge of the hair gets strands of its own, so that no line shows between hair and skin
  if(!roots)for(let i=0;i<64;i++){const az=(i/63*2-1)*1.5,y=lineAt(az)+.002+.004*R(),E=Math.asin(clamp((y-Cy)/Ry,-1,1));roots1.push([Cx+Rx*Math.cos(E)*Math.sin(az)*1.035,y,Cz+Rz*Math.cos(E)*Math.cos(az)*1.035])}
  const W0=(st.w||.021)*k,F=st.fringe;
  // the parting: a fine line of scalp from the brow to the crown
  const line=sex==='f'&&(st.comb||'down')==='down'&&!st.short&&!tie&&!cu&&!/full|curtain/.test(F||'')||st.id?.endsWith('lowp');if(line){const b=P.length/3;for(let i=0;i<=10;i++){const u=i/10,z=mix(Cz+Rz*.86,Cz-Rz*.25,u),y=Cy+Ry*Math.sqrt(Math.max(0,1-((px-Cx)/Rx)**2-((z-Cz)/Rz)**2)),q=onHead(px,y,z,1.055+brow([px,y,z])/Rz),n=nrm(...q),w=.0008*Math.sin(Math.PI*mix(.12,1,u))+.0003;for(const g of[-1,1]){vert([q[0]+g*w,q[1],q[2]],n,[0,0,1],.1,.05,-1)}if(i){const a=b+i*2;I.push(a-2,a-1,a,a,a-1,a+1)}}}
  const isF=r=>F&&r[2]>Cz+.45*Rz&&r[1]>Cy+.42*Ry&&Math.abs(r[0])<.62*Rx;
  for(const r of roots1){const lay=R(),c=.62+.42*lay,hi=(r[1]-(Cy-.06))/(Ry+.06);
    if(isF(r)&&F!=='none'||line&&Math.abs(r[0]-px)<.0035&&r[2]>Cz-Rz*.2)continue;
    if(roots){const fr=smooth(Cz,Cz+.07,r[2]),bk=smooth(Cz-.01,Cz-.07,r[2]),t=smooth(Cy+.035-.030*bk,Cy+.062-.026*bk,r[1]),L=mix(mix(st.s||.01,st.b||.012,bk),mix(st.t||.05,st.f||st.t||.06,fr),t)*(.80+.30*R());if(L<.036)continue;ribbon(grow(r,st.comb||'side',L,{lay,g:st.g,stiff:st.stiff??.62}),W0*mix(.40,.62,smooth(.05,.13,L))*(.75+.5*R()),c,{taper:.75,v0:mix(.38,0,smooth(.05,.13,L)),root:.9});continue}
    if(st.short){const L=st.len*(.8+.35*R())*(st.crop?mix(.55,1,clamp(hi,0,1)):1);ribbon(grow(r,st.comb||'down',L,{lay}),W0*(.8+.4*R()),c);continue}
    if(tie&&(!st.half||r[1]>Cy+.022||r[2]>Cz+.055&&r[1]>Cy-.0)){// drawn tight over the head to where it is held
      const L=[],t0=Array.isArray(tie[0])?tie[r[0]>=0?0:1]:tie,sph=(x,y,z)=>{const a=(x-Cx)/Rx,b=(y-Cy)/Ry,c=(z-Cz)/Rz;return[Math.atan2(a,c),Math.atan2(b,hyp(a,c))]},A0=sph(...r),A1=sph(...t0),low=A1[1]<.75,D=hyp(r[0]-t0[0],r[1]-t0[1],r[2]-t0[2])*(low?1.5:1),n=Math.max(5,Math.ceil(D/.014));for(let i=0;i<=n;i++){const u=i/n;let e=[mix(r[0],t0[0],u),mix(r[1],t0[1],u),mix(r[2],t0[2],u)];if(low){/* round the back of the head, never across the face */let a1=A1[0];if(A0[0]*a1<0&&Math.abs(A0[0]-a1)<TAU)a1+=A0[0]>0?TAU:-TAU;if(Math.abs(a1-A0[0])>Math.PI*1.35&&Math.abs(A1[0])>2.6)a1=A1[0];const a=mix(A0[0],a1,u),E=mix(A0[1],A1[1],u)+.25*Math.sin(Math.PI*u)*(1-Math.abs(A0[1])/1.6);e=[Cx+Rx*Math.cos(E)*Math.sin(a),Cy+Ry*Math.sin(E),Cz+Rz*Math.cos(E)*Math.cos(a)]}const q=onHead(...e,1.03+(.03+.10*vol)*Math.sin(Math.PI*Math.min(1,u*1.05))*(.5+.5*lay)+.02*lay);const z=smooth(.8,1,u);L.push(q.map((v,j)=>mix(v,t0[j],z)))}ribbon(L,W0*.95,c,{taper:.8,v1:.55});continue}
    // left to fall
    const L=(st.blunt?Math.max(.05,r[1]-(1.60-(st.len||.3))+.05*Math.abs(r[0])/Rx):(st.len||.3)*mix(.62,1.05,1-clamp(hi,0,1)*(st.layer??.5))+.06*hi)*(.94+.10*R());ribbon(grow(r,st.comb||'down',L,{lay,off:.004*lay}),W0*(.85+.5*R()),c)}
  // the hair over the forehead
  if(F&&F!=='none'){const n=st.fn||30;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,lay=R(),az=u*.62,row=i%3,yy=lineAt(az)+.004+row*.011,E=Math.asin(clamp((yy-Cy)/Ry,-1,.98)),r=[Cx+Rx*Math.cos(E)*Math.sin(az)*1.01,yy,Cz+Rz*Math.cos(E)*Math.cos(az)*1.01],c=.66+.4*lay,s=r[0]>=px?1:-1;
      if(F==='full')ribbon(grow(r,[r[0]*1.06,1.0,r[2]+1],.062+.012*row+.004*R(),{lay,lift:.28,g:.32,stiff:.3,fr:1}),W0*.8,c,{taper:.8,v1:.86});
      else if(F==='sweep'){const d=(st.part||1)<0?1:-1;ribbon(grow(r,[d*3,1.45,.6],.105+.02*R(),{lay,lift:.35,g:.20,stiff:.55,fr:1}),W0*.9,c)}
      else if(F==='curtain')ribbon(grow(r,[s*3,1.35,.9],.125+.03*Math.abs(u)+.02*R(),{lay,lift:.42,g:.24,stiff:.42}),W0*.9,c);
      else if(F==='wisp'){if(i%3)continue;ribbon(grow([r[0]*1.25,yy-.004*Math.abs(u),r[2]],[s*2.2,1.2,.9],.13+.06*R(),{lay,lift:.2,g:.34,stiff:.25}),W0*.45,c,{taper:.3})}}
    // what grows behind the fringe goes where the rest goes
  }
  /* ---- what is done with the hair that was gathered ---- */
  if(tie){const Ts=Array.isArray(tie[0])?tie:[tie],D=st.do||'pony';for(const[ti,t0]of Ts.entries()){const away=nrm(...onHead(...t0)),sg=Ts.length>1?(ti?-1:1):st.over||0;
      if(!st.band0)tube(Array.from({length:11},(_,i)=>{const a=TAU*i/10,u=[away[1]*0+away[2],0,-away[0]],ul=hyp(...u)||1,U1=u.map(v=>v/ul),V1=[away[1]*U1[2]-away[2]*U1[1],away[2]*U1[0]-away[0]*U1[2],away[0]*U1[1]-away[1]*U1[0]],q=.0135*k;return[t0[0]+away[0]*.006+(U1[0]*Math.cos(a)+V1[0]*Math.sin(a))*q,t0[1]+away[1]*.006+(U1[1]*Math.cos(a)+V1[1]*Math.sin(a))*q,t0[2]+away[2]*.006+(U1[2]*Math.cos(a)+V1[2]*Math.sin(a))*q]}),.0045,.35,{seg:6});
      if(D==='pony'){const n=st.pn||46;for(let i=0;i<n;i++){const a=R()*TAU,q=.011*k*Math.sqrt(R()),lay=R(),r=[t0[0]+Math.cos(a)*q,t0[1]+Math.sin(a)*q,t0[2],0,0,0],d=[away[0]+Math.cos(a)*.35,away[1]*.6+.25+Math.sin(a)*.3,away[2]];r[3]=d[0];r[4]=d[1];r[5]=d[2];ribbon(grow(r,null,(st.len||.3)*(.72+.34*R()),{lay,lift:2.2,g:.42,off:.004+.022*lay,stiff:0,free:1,ph:a*.4,push:sg?[sg*.04,0,.26]:null}),W0*(.8+.4*R()),.66+.4*lay)}}
      else if(D==='braid'||D==='fish'){// three bundles over and under each other down a line that lies on the back or over a shoulder
        const L=grow([...t0,away[0],away[1]*.3,away[2]],null,st.len||.34,{lay:.6,lift:2,g:.5,off:.012,stiff:0,free:1,push:sg?[sg*(Ts.length>1?.03:.05),0,Ts.length>1?.24:.32]:null}),M=[],Lr=(st.thick||.0125)*k,n=L.length,at=u=>{const x=clamp(u,0,1)*(n-1),i=Math.min(n-2,x|0),f=x-i;return L[i].map((v,j)=>mix(v,L[i+1][j],f))},tn=Math.round((st.len||.34)/(D==='fish'?.022:.034)),seg=tn*7;
        for(let j=0;j<3;j++){const Q=[];for(let i=0;i<=seg;i++){const u=i/seg,p=at(u),a=at(u-.02),b=at(u+.02);let t=b.map((v,q)=>v-a[q]),l=hyp(...t)||1;t=t.map(v=>v/l);let o=p[1]>Cy-.08?nrm(...p):[p[0]*.6,0,p[2]-B.neck[1]],d=o[0]*t[0]+o[1]*t[1]+o[2]*t[2];o=o.map((v,q)=>v-t[q]*d);l=hyp(...o)||1;o=o.map(v=>v/l);const s=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]],A=u*tn*Math.PI+j*TAU/3,w=mix(1,.55,u);Q.push(p.map((v,q)=>v+s[q]*Math.sin(A)*Lr*1.15*w+o[q]*(Math.sin(A*2)*Lr*.55*w+Lr*.6)))}tube(Q,u=>Lr*mix(1,.5,u)*(1),.72+.14*j,{seg:7,rep:tn*.8,flat:1})}
        const e=L[n-1];for(let i=0;i<9;i++)ribbon(grow([e[0]+(R()-.5)*.008,e[1],e[2]+(R()-.5)*.008],null,.045+.02*R(),{g:1,lift:0,stiff:0,off:.01}),.010*k,.8);tube([[e[0]-.001,e[1]+.006,e[2]],[e[0],e[1],e[2]],[e[0]+.001,e[1]-.006,e[2]]],.0085*k,.3,{seg:7})}
      else if(D==='bun'||D==='top'||D==='chignon'||D==='rose'){const q=(st.size||.034)*k/.82,fl=D==='chignon'?.62:.82,c=[t0[0]+away[0]*q*.62,t0[1]+away[1]*q*.62,t0[2]+away[2]*q*.62],U1=(()=>{const u=[away[2],0,-away[0]],l=hyp(...u);return l<.05?[1,0,0]:u.map(v=>v/l)})(),V1=[away[1]*U1[2]-away[2]*U1[1],away[2]*U1[0]-away[0]*U1[2],away[0]*U1[1]-away[1]*U1[0]],at=(a,h,r)=>[0,1,2].map(j=>c[j]+(U1[j]*Math.cos(a)+V1[j]*Math.sin(a))*r+away[j]*h);
        // a full core, and long bands of hair wound round it
        tube(Array.from({length:13},(_,i)=>{const u=-Math.cos(Math.PI*i/12);return[0,1,2].map(j=>c[j]+away[j]*u*q*fl)}),u=>q*.95*Math.max(.001,Math.sin(Math.PI*u)),.62,{seg:14,rep:1});const nb=st.bands||(D==='rose'?5:9);
        for(let i=0;i<nb*3;i++){const a0=i*2.4+R(),tilt=D==='rose'?0:(R()-.5)*1.1,h0=((i%nb)/(nb-1)*2-1)*.86,Q=[];for(let j=0;j<=12;j++){const u=j/12,a=a0+u*3.0,h=clamp(h0+tilt*Math.sin(u*Math.PI*1.2)*.6,-.95,.95),rr=q*Math.sqrt(1-h*h)*(1.02+.05*Math.sin(u*Math.PI));Q.push(at(a,h*q*fl,rr))}const sd=away;const b=P.length/3;ribbon(Q,.0165*k*(q/.034),.66+.36*R(),{taper:.75,root:.7,v1:.62,side:null,cup:.15});for(let v=b;v<P.length/3;v++){const w=[P[v*3]-c[0],P[v*3+1]-c[1],P[v*3+2]-c[2]],l=hyp(...w)||1;N[v*3]=w[0]/l;N[v*3+1]=w[1]/l;N[v*3+2]=w[2]/l}void sd}
        if(st.messy)for(let i=0;i<12;i++){const a=R()*TAU,p=at(a,(R()-.3)*q,q*.9);ribbon(grow([...p,p[0]-c[0],p[1]-c[1],p[2]-c[2]],null,.03+.03*R(),{lift:3,g:.12,stiff:0,free:1}),.006,.8,{taper:.3})}}
      else if(D==='twist'){// rolled up the back of the head
        const q=.021*k,Q=[];for(let i=0;i<=14;i++){const u=i/14,y=mix(Cy-.075,Cy+.062,u),e=onHead(.012*(st.part||1),y,Cz-.09,1.09);Q.push(e)}tube(Q,u=>q*(.55+.75*Math.sin(Math.PI*clamp(u*.85+.1,0,1))),.8,{seg:10,rep:2.4});for(let i=0;i<16;i++){const u=i/15,A=[];for(let j=0;j<=6;j++){const a=-1.2+2.6*j/6,y=mix(Cy-.07,Cy+.07,clamp(u+.03*j/6,0,1)),e=onHead(.012*(st.part||1),y,Cz-.09,1.09),rr=q*(.6+.75*Math.sin(Math.PI*clamp(u*.85+.1,0,1)))*1.05;A.push([e[0]+Math.sin(a)*rr*1.15,e[1],e[2]-Math.cos(a)*rr])}ribbon(A,.017*k,.7+.3*R(),{taper:.9,v1:.55})}}
    }}
  // a plait laid round the head like a crown
  if(st.crown){const n=90,Lr=.0095*k;for(let j=0;j<3;j++){const Q=[];for(let i=0;i<=n;i++){const u=i/n,a=mix(-st.crown,st.crown,u),A=u*st.crown*7.5*Math.PI/1.6+j*TAU/3,y=Cy+.062-.034*(1-Math.cos(a))*.5-(Math.abs(a)>2?0:0),e=Math.asin(clamp((y-Cy)/Ry,-1,1)),w=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)],f=1.08+Math.sin(A*2)*.05;Q.push([Cx+Rx*w[0]*f,Cy+Ry*w[1]*f+Math.sin(A)*Lr*1.05,Cz+Rz*w[2]*f])}tube(Q,Lr,.72+.13*j,{seg:6,rep:30})}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('tg',new THREE.Float32BufferAttribute(T,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(SW,4,true));g.setIndex(I);g.computeBoundingSphere();return g}
const hash=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)>>>0;return h};
export {HEAD};
