// Realistic Omani people: bodies, heads, headwear, dagger and stick baked from Microsoft Rocketbox (MIT) by scripts/models/folk.py,
// put together, dyed and shaved here, and worn on the game's own walking rig.
import * as THREE from 'three';
import {clamp,smooth} from './util.js';
let F=null;try{F=import.meta.glob('./assets/folk/*.{bin,webp}',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>F?F['./assets/folk/'+n]:new URL('./assets/folk/'+n,import.meta.url).href;
export const FOLK={size:1,normal:true,on:true};
import {loadMotion} from './motion.js';
/* ---------- files ---------- */
const files=new Map,once=(k,f)=>{if(!files.has(k)){const p=f();p.catch(()=>files.delete(k));files.set(k,p)}return files.get(k)};
const shape=n=>once(n,async()=>{const r=await fetch(url(n+'.bin'));if(!r.ok)throw new Error(n);const b=await r.arrayBuffer(),L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let o=4+L;const at=(A,c)=>{const v=new A(b.slice(o,o+c*A.BYTES_PER_ELEMENT));o+=c*A.BYTES_PER_ELEMENT;return v},N=h.n,P=at(Int16Array,N*3),U=at(Uint16Array,N*2),si=at(Uint8Array,N*4),sw=at(Uint8Array,N*4),I=at(Uint16Array,h.t);o=b.byteLength-N*4;const nn=at(Int8Array,N*4),p=new Float32Array(N*3);for(let i=0;i<p.length;i++)p[i]=P[i]/32767*h.s;return{...h,p,U,si,sw,I,N:nn}});
const picture=(n,srgb,k=1)=>once('t:'+n+'@'+k,async()=>{const r=await fetch(url(n+'.webp'));if(!r.ok)throw new Error(n);const b=await r.blob();let im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});const w=Math.round(im.width*k),h=Math.round(im.height*k);if(k<1&&im.width>256)im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:w,resizeHeight:h,resizeQuality:'high'});const t=new THREE.Texture(im);t.flipY=false;t.premultiplyAlpha=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t});
/* ---------- cloth, skin and beard ---------- */
const C=c=>new THREE.Color(c),V3=c=>{const q=C(c);return new THREE.Vector3(q.r,q.g,q.b)},ZERO=()=>new THREE.Vector3;
const GL={
// alpha marks the cloth that takes the colour; thread is greener than red; the rest is skin, shoes and belts
body:`{vec4 T=texture2D(map,vMapUv);float g=dot(T.rgb,vec3(.333)),e=clamp((T.g-T.r)*1.9,0.,1.)*T.a;vec3 k=mix(g/uBase*uC1,uC2*(.35+g*1.5),e);float s=smoothstep(.035,.1,T.r-T.b)*step(T.b,T.g+.02)*(1.-T.a);diffuseColor.rgb=mix(mix(T.rgb,T.rgb*uTone,s),k,T.a);diffuseColor.a=1.;}`,
head:`{vec4 T=texture2D(map,vMapUv);vec3 c=T.rgb;float l=dot(c,vec3(.3,.59,.11)),sl=dot(uSk,vec3(.3,.59,.11)),n=fract(sin(dot(floor(vMapUv*900.),vec2(12.9898,78.233)))*43758.5453),m=T.a;float ax=abs(vR.x),y=vR.y-1.668;
 if(uStyle>1.5)m*=smoothstep(.040,.032,ax)*smoothstep(-.058,-.052,y);else if(uStyle>.5)m*=smoothstep(.050,.040,ax);
 float dark=smoothstep(sl*.75,sl*.35,l),hr=max(smoothstep(.052,.066,y),smoothstep(.03,.0,vR.z)*smoothstep(-.115,-.09,y))*uHasHair;
 c=mix(c,uSk*(.86+.16*n),clamp(uShave.x*T.a*dark*(uStyle>.5?1.-m:1.),0.,1.));c=mix(c,uSk*(.82+.1*n),clamp(uShave.y*hr*dark*mix(1.,smoothstep(.1,.06,y),uShave.z),0.,1.));
 float b=clamp(uBeard*m*(.72+.5*n),0.,1.);n=mix(fract(sin(dot(floor(vec2(vMapUv.x*760.,vMapUv.y*190.)),vec2(12.9898,78.233)))*43758.5453),.5,uGrey*.45);vec3 h=uC1*(.66+.5*n);c=mix(c,h*(uGrey>0.?.62+.5*smoothstep(-.02,-.1,y):1.),smoothstep(.12,.95,b)*(uGrey>0.?.86:.93));if(uGrey>0.){float q=max(smoothstep(.1,.5,T.a),hr)*max(dark,smoothstep(.2,.7,b));c=mix(c,uC1*(.5+.4*n),q*uGrey*.8);}
 if(uGrey>0.)c=mix(c,uC1*(.45+.35*n),dark*smoothstep(.018,.024,y)*smoothstep(.05,.042,y)*smoothstep(.055,.07,vR.z)*.5*uGrey),c=mix(c,uC1*(.45+.4*n),dark*smoothstep(.052,.062,ax)*smoothstep(-.03,.0,y)*smoothstep(.075,.06,vR.z)*.85*uGrey);
 float skin=1.-max(dark*max(hr,T.a),smoothstep(.2,.7,b));gSkin=skin;gEye=min(smoothstep(.0142,.0128,distance(vec3(ax,vR.yz),uEye)),step(uEye.z,vR.z));gLip=smoothstep(.10,.17,c.r-c.g)*smoothstep(.03,.022,ax)*smoothstep(uEye.y-.055,uEye.y-.062,vR.y)*smoothstep(uEye.y-.092,uEye.y-.084,vR.y)*(1.-smoothstep(.1,.5,b));gPore=n;
 // a little less orange than the photographs, so skins read true in warm sunlight
 c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(1.,.86,skin));diffuseColor.rgb=c*mix(vec3(1.),uTone,skin);diffuseColor.a=1.;}`,
// red, green and blue are the ground and two threads; alpha is the light in the folds
hat:`{vec4 T=texture2D(map,vMapUv);vec3 w=T.rgb/max(T.r+T.g+T.b,.6);diffuseColor.rgb=(w.r*uC1+w.g*uC2+w.b*uC3)*pow(T.a,1.7)*1.04;diffuseColor.a=1.;}`,
plain:`{vec4 T=texture2D(map,vMapUv);diffuseColor.rgb=mix(T.rgb,dot(T.rgb,vec3(.333))/uBase*uC1,T.a*uDye);diffuseColor.a=1.;}`};
// a robe drapes over the legs inside it: wherever a thigh or shin would come through, the cloth is lifted outward past it
const DRAPE=`#include <skinning_vertex>
 {float w=dot(skinWeight,vec4(equal(ivec4(skinIndex+.5),ivec4(21))));if(w>.004){mat4 B0=bindMatrixInverse*getBoneMatrix(0.);vec3 d=normalize((B0*bindMatrix*vec4(position.x,0.,position.z,0.)).xyz);float far=0.;
   for(int i=0;i<2;i++){float o=float(i)*2.;vec3 H=(bindMatrixInverse*getBoneMatrix(7.+o)*bindMatrix*vec4(uLeg[i*3],1.)).xyz,K=(bindMatrixInverse*getBoneMatrix(8.+o)*bindMatrix*vec4(uLeg[i*3+1],1.)).xyz,F=(bindMatrixInverse*getBoneMatrix(8.+o)*bindMatrix*vec4(uLeg[i*3+2],1.)).xyz;
     for(int k=0;k<2;k++){vec3 S=k==0?H:K,E=(k==0?K:F)-S;float t=clamp(dot(transformed-S,E)/dot(E,E),0.,1.);vec3 v=transformed-S-E*t;float x=dot(v,d),l=length(v-d*x);far=max(far,min(.4,max(0.,mix(.088,.07,float(k))-x))*(1.-smoothstep(.055,.17,l)));}}
   transformed+=d*far*smoothstep(.004,.05,w);}}`;
const mats=new Map;
function material(kind,map,nor,u){const key=kind+map.uuid+(nor?1:0)+JSON.stringify(u);if(mats.has(key))return mats.get(key);const U={uBase:{value:u.base??1},uC1:{value:V3(u.c1||'#ffffff')},uC2:{value:V3(u.c2||'#d9a93a')},uC3:{value:V3(u.c3||'#888888')},uTone:{value:new THREE.Vector3(...(u.tone||[1,1,1]))},uSk:{value:u.sk?new THREE.Vector3(...u.sk):ZERO()},uBeard:{value:u.beard||0},uStyle:{value:u.style||0},uShave:{value:new THREE.Vector3(...(u.shave||[0,0,0]))},uGrey:{value:u.grey||0},uHasHair:{value:u.f?0:1},uDye:{value:u.dye?1:0},uEye:{value:new THREE.Vector3(...(u.eye||[.032,1.686,.094]))}};if(u.leg)U.uLeg={value:u.leg.map(a=>new THREE.Vector3(a[0],a[1],a[2]))};
  const m=new THREE.MeshStandardMaterial({map,normalMap:nor||null,roughness:{body:.86,head:.62,hat:.92,plain:u.rough??.7}[kind],metalness:u.metal||0,envMapIntensity:kind==='plain'?.9:.55,side:kind==='body'||kind==='hat'?THREE.DoubleSide:THREE.FrontSide});if(nor)m.normalScale.setScalar(kind==='head'?.7:.85);
  m.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader='varying vec3 vR;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position/'+(u.k||1).toFixed(3)+';');if(u.leg)h.vertexShader='uniform vec3 uLeg[6];\n'+h.vertexShader.replace('#include <skinning_vertex>',DRAPE);h.fragmentShader='varying vec3 vR;uniform vec3 uC1,uC2,uC3,uTone,uSk,uShave;uniform float uDay,uBase,uBeard,uStyle,uGrey,uHasHair,uDye;uniform vec3 uEye;float gSkin=0.,gEye=0.,gLip=0.,gPore=.5;\n'+h.fragmentShader.replace('#include <map_fragment>',GL[kind])
    // where two sheets meet back to back their directions cancel out: never divide by nothing
    .replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normalize( vNormal )','normalize( vNormal + vec3( .0011, .0017, .0023 ) )'))
    // wet eyes, softer lips, skin that shines a little on brow and nose
    .replace('#include <roughnessmap_fragment>',kind==='head'?`#include <roughnessmap_fragment>
     {float tz=smoothstep(.035,.0,abs(vR.x))*smoothstep(uEye.y-.05,uEye.y-.02,vR.y);roughnessFactor=mix(roughnessFactor,mix(.6,.47,tz)+.1*(gPore-.5),gSkin);roughnessFactor=mix(roughnessFactor,.36,gLip);roughnessFactor=mix(roughnessFactor,.07,gEye);}`:'#include <roughnessmap_fragment>')
    // light that slips through skin and along the nap of cloth
    .replace('#include <opaque_fragment>',`{float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight+=diffuseColor.rgb*${kind==='head'?'mix(vec3(.08),vec3(1.,.5,.36),gSkin)*(.03+.26*pow(1.-nv,2.4))*(1.-gEye)':'vec3(.12)*pow(1.-nv,3.)'}*uDay;}\n#include <opaque_fragment>`);h.uniforms.uDay=DAY};
  m.customProgramCacheKey=()=>'folk'+kind+(u.k||1)+(u.leg?'d':'');mats.set(key,m);return m}
export const DAY={value:1};
const NONE=new THREE.MeshBasicMaterial({visible:false});
/* ---------- putting a person together ---------- */
const CAPPED={omar:1,hadi:1},geos=new Map,g2=(x,s)=>Math.exp(-x*x/(2*s*s));
async function build(s){const L=[['body',s.b],['head','h_'+s.h]];if(s.hat)L.push(['hat',s.hat]);if(s.kh)L.push(['kh','khanjar']);if(s.ts)L.push(['ts','tassel']);if(s.st)L.push(['st','stick']);const Q=await Promise.all(L.map(l=>shape(l[1]))),H=Q[1],k=H.kid&&!H.own?.79:1,key=L.map(l=>l[1]).join()+[s.fat||0,s.mus||0,s.long||0].join();if(geos.has(key))return geos.get(key);
  let n=0,t=0;for(const q of Q){n+=q.n;t+=q.t}const p=new Float32Array(n*3),N=new Int8Array(n*4),U=new Float32Array(n*2),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),I=new Uint16Array(t),g=new THREE.BufferGeometry;let o=0,ti=0;const fat=s.fat||0,mus=s.mus||0;
  Q.forEach((q,qi)=>{const part=L[qi][0],kid=part!=='head'?k:1;for(let i=0;i<q.n;i++){let x=q.p[i*3],y=q.p[i*3+1],z=q.p[i*3+2];
      if(part==='head'&&s.hat&&!H.kid){const top=smooth(1.735,1.76,y);x*=1-.07*top;z=.008+(z-.008)*(1-.07*top)}
      if(part==='head'&&s.long&&!H.f){const ax=Math.abs(x),e=y-1.668,m=smooth(-.05,-.085,e)*smooth(.03,.055,z)*smooth(.062,.045,ax)*smooth(-.15,-.128,e);z+=m*.012*s.long;y-=smooth(-.07,-.115,e)*m*.026*s.long}
      if(part==='hat'&&H.hat){const[f,a,b]=H.hat;x*=f;y=y*f+a;z=z*f+b}else if(kid!==1){x*=kid;y*=kid;z*=kid}
      if((fat||mus)&&part!=='hat'){let arm=0;for(let c=0;c<4;c++){const b=q.si[i*4+c];if(b>2&&b<7||b===14||b===15)arm+=q.sw[i*4+c]/255}if(part==='head'){const c=g2(y-1.61,.05);x*=1+.07*fat*c}else{const belly=g2(y-1.06,.17),ch=g2(y-1.32,.1),f=1+(fat>0?.2*belly+.1*ch+.08*smooth(.4,.8,y)*smooth(1,.85,y):.1*belly+.07*ch)*fat+.05*mus*ch,v=1-arm;x=x*(1+(f-1)*v)+Math.sign(x)*arm*(Math.max(0,fat)*.03+mus*.008);z*=1+(f-1)*v+(z>0&&fat>0?.16*fat*belly*v:0)}}
      p.set([x,y,z],(o+i)*3);U[(o+i)*2]=q.U[i*2]/65535;U[(o+i)*2+1]=1-q.U[i*2+1]/65535}
    N.set(q.N,o*4);si.set(q.si,o*4);sw.set(q.sw,o*4);const t0=ti;for(let i=0;i<q.t;i+=3){const a=q.I[i],b=q.I[i+1],c=q.I[i+2];if(part==='head'&&s.hat&&!H.kid&&Math.min(q.p[a*3+1],q.p[b*3+1],q.p[c*3+1])>1.752)continue;I[ti++]=a+o;I[ti++]=b+o;I[ti++]=c+o}g.addGroup(t0,ti-t0,qi);o+=q.n});
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(ti<t?I.slice(0,ti):I,1));g.computeBoundingSphere();const r={geo:g,J:(Q[0].J.map(a=>a.map(v=>v*k))).map((a,i)=>H.Jh&&(i===13||i>15&&i<20||i>21)?H.Jh[i]:a),L,Q,k};geos.set(key,r);return r}
const lin=c=>{const q=new THREE.Color().setRGB(...c,THREE.SRGBColorSpace);return[q.r,q.g,q.b]};
export async function folkOf(s){const r=await build(s),K=FOLK.size,H=r.Q[1],hs=lin(H.sk),bs=lin(r.Q[0].sk),want=s.skin?C(s.skin):null,tone=[0,1,2].map(i=>want?clamp(1+(([want.r,want.g,want.b][i]*1.02)/hs[i]-1)*.62,.35,1.5):1),gone=e=>null;
  const M=await Promise.all(r.L.map(async([part,f],i)=>{const q=r.Q[i],map=await picture(f,part!=='hat'||f==='helmet'||f==='pcap',f==='tassel'||f==='stick'?1:K),nor=FOLK.normal&&(part==='body'&&f!=='dress'||part==='head')?await picture(f+'_n',false,1).catch(gone):null;
    if(part==='body')return material('body',map,nor,{leg:/^(dish|dress|abaya)$/.test(f)?[7,8,11,9,10,12].map(j=>r.J[j].map(v=>+v.toFixed(4))):undefined,base:q.b**2.2,c1:s.t||'#f6f3ec',c2:s.tr||'#d9a93a',tone:[0,1,2].map(j=>clamp(hs[j]*tone[j]/bs[j],.2,2.2))});
    if(part==='head')return material('head',map,nor,{sk:hs,tone,c1:s.bc||'#16100c',beard:s.beard||0,style:s.style||0,shave:s.shave,grey:s.grey||0,f:H.f||H.kid?1:0,k:H.kid&&!H.own?.79:1,eye:H.Jh?H.Jh[17].map(v=>+(v/(H.kid&&!H.own?.79:1)).toFixed(4)):null});
    if(part==='hat')return f==='helmet'||f==='pcap'?material('plain',map,null,{base:q.b**2.2,c1:s.hc?.[0]||'#ffffff',dye:1,rough:f==='helmet'?.35:.85}):material('hat',map,null,{c1:s.hc[0],c2:s.hc[1],c3:s.hc[2]});
    if(part==='ts')return material('plain',map,null,{c1:s.ts,dye:1,rough:.9});return material('plain',map,null,{rough:part==='kh'?.42:.6,metal:part==='kh'?.55:0})}));return{geo:r.geo,mat:M,J:r.J,hat:r.L.findIndex(l=>l[0]==='hat'),f:!!(H.f||r.Q[0].f)}}
/* ---------- from the game's old descriptions of clothes to these people ---------- */
const MEN=['sami','nabil','saif','jaber','faris'],SKIN=['#b07c56','#96633f','#c69a74','#7a4e34','#d8b08a'],LADY=['layla','salma','noor','jokha','asma'],hashOf=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)>>>0;return h};
const MASSAR={'#7d2b3a':['#efe6d6','#8f2430','#3d4f77'],'#1d6b63':['#e6ead9','#1d6b63','#b98a3a'],'#c9a45a':['#e9d9ae','#8a5a24','#5b6b3a'],'#2f4a7a':['#1f2f55','#d8b25a','#b9c6dc'],'#24568f':['#e8ebee','#24568f','#a33a3a'],'#1d4a63':['#dfe6e6','#1d4a63','#a8763a'],'#3a5a3a':['#e6e2cd','#3a5a3a','#a3472e'],'#3a2f6a':['#ece6ee','#4a3a86','#b0803a']};
const luma=c=>{const q=parseInt(c.slice(1),16);return((q>>16)*.3+(q>>8&255)*.59+(q&255)*.11)/255},near=(a,b)=>Math.hypot(...[1,3,5].map(i=>parseInt(a.substr(i,2),16)-parseInt(b.substr(i,2),16)));
export function specOf(l){if(!l)return null;const seed=hashOf(JSON.stringify([l.robe,l.hat,l.massar,l.stitch,l.skin,l.id])),skin=l.skin||SKIN[0],si=SKIN.reduce((b,c,i)=>near(c,skin)<near(SKIN[b],skin)?i:b,0);
  if(l.kid==='g')return{b:'girl',t:l.robe,tr:l.trim||'#d9b36a',h:'reem'};
  if(l.kid)return{b:'dish',t:l.robe,h:l.kid===2?'bader':'mazin',hat:'kumma'+(seed%2||''),hc:['#f6f2e8',l.stitch||'#1f6f78','#5aa7ad'],ts:'#e9e2d2'};
  if(l.f){const trad=l.bride||l.trad;return{b:trad?'dress':'abaya',t:l.robe,tr:l.trim||'#c9a45a',h:l.hd||LADY[l.skin?(si+(l.face==='f1'?0:0))%5:seed%5],skin,...(trad?{}:{})}}
  const s={h:l.hd||MEN[si],skin,fat:l.fat,mus:l.mus},st=l.beard?l.vlong?1.25:l.long?1.1:.62:0;s.beard=st;s.long=l.vlong?1.5:l.long?.8:0;s.style=l.bs==='must'?2:l.bs==='goat'?1:0;s.shave=[l.beard?s.style?1:0:.95,l.hat==='none'&&l.hair==='bald'?1:l.hair==='side'?.8:0,l.hair==='side'?1:0];if(l.grey){s.bc='#bdb8ae';s.grey=1;s.beard=1.2;s.shave=[0,0,0]}
  if(l.own){s.beard=0;s.shave=[0,0,0]}
  if(l.pants){const L=luma(l.robe),work=l.vest&&/hair|cap/.test(l.hat||''),pol=l.pants==='#6f6248';if(pol)return{...s,b:'police',t:'#b9a57c',hat:'pcap',hc:['#1c2440'],shave:[0,0,0],beard:0};if(l.work)return{...s,b:'cover',t:l.robe,hat:'helmet',hc:[l.capC||'#f4f4f2']};
    s.b=l.short||l.stripe||seed%2&&!/shirt/.test(l.top||'')?'tee':'shirt';s.t=L<.03?'#1b1b1d':l.robe;if(l.hat==='cap'){s.h=si===3||si===1?'hadi':'omar'}return s}
  s.b='dish';s.t=l.robe;s.ts=l.tassel||(luma(l.robe)<.4?'#d9c48f':'#f4efe4');if(l.sash||l.khanjar)s.kh=1;if(l.stick)s.st=1;
  if(l.massar){s.hat='massar';s.hc=l.hc||MASSAR[l.massar]||[luma(l.massar)>.5?l.massar:'#ece4d2',l.massar,'#b98a3a']}else if(l.hat==='none'||l.hat==='hair'){}else{const c=l.stitch||'#8a4a1e';s.hat='kumma'+((hashOf(c)+seed)%2||'');s.hc=['#f7f3ea',c,'#'+C(c).lerp(C('#f3e6c8'),.45).getHexString()]}return s}
let turn=0;
// dress a walking figure as this person; until the files are here it keeps what it wears
export function dressUp(p,look,spec){if(!FOLK.on)return;loadMotion(url('motion.bin'));const s=spec||specOf(look);if(!s)return;const my=p.wearing=++turn;return folkOf(s).then(m=>{if(p.wearing!==my)return;p.become({...m,hatAt:m.hat});p.folk=s;p.old=!!(s.st||s.grey);s.f=m.f;p.hatAt=m.hat;p.hatMat=m.mat[m.hat]}).catch(e=>console.warn('folk',e.message))}
export function hatOff(p,off){if(!p.folk||p.hatAt<0||!Array.isArray(p.mesh.material))return;const want=off?NONE:p.hatMat;if(p.mesh.material[p.hatAt]!==want){p.mesh.material=p.mesh.material.slice();p.mesh.material[p.hatAt]=want}}
