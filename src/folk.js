// Realistic Omani people: bodies, heads, headwear, dagger and stick baked from Microsoft Rocketbox (MIT) by scripts/models/folk.py,
// put together, dyed and shaved here, and worn on the game's own walking rig.
import * as THREE from 'three';
import {growCuts,PARTS} from './cuts.js';
import {clamp,smooth} from './util.js';
let F=null;try{F=import.meta.glob('./assets/folk/*.{bin,webp,json}',{eager:true,query:'?url',import:'default'})}catch{}
const url=n=>F?F['./assets/folk/'+n]:new URL('./assets/folk/'+n,import.meta.url).href;
export const FOLK={size:1,normal:true,on:true};
import {SPLIT,loadSplit} from './rgba.js';
import {loadMotion} from './motion.js';
/* ---------- files ---------- */
const files=new Map,once=(k,f)=>{if(!files.has(k)){const p=f();p.catch(()=>files.delete(k));files.set(k,p)}return files.get(k)};
const shape=n=>once(n,async()=>{const r=await fetch(url(n+'.bin'));if(!r.ok)throw new Error(n);const b=await r.arrayBuffer(),L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let o=4+L;const at=(A,c)=>{const v=new A(b.slice(o,o+c*A.BYTES_PER_ELEMENT));o+=c*A.BYTES_PER_ELEMENT;return v},N=h.n,P=at(Int16Array,N*3),U=at(Uint16Array,N*2),si=at(Uint8Array,N*4),sw=at(Uint8Array,N*4),I=at(Uint16Array,h.t);o=b.byteLength-N*4;const nn=at(Int8Array,N*4),p=new Float32Array(N*3);for(let i=0;i<p.length;i++)p[i]=P[i]/32767*h.s;return{...h,p,U,si,sw,I,N:nn}});
const picture=(n,srgb,k=1)=>once('t:'+n+'@'+k,async()=>{if(SPLIT.has(n))return loadSplit(url(n+'.s.webp'),k,srgb);const r=await fetch(url(n+'.webp'));if(!r.ok)throw new Error(n);const b=await r.blob();let im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});const w=Math.round(im.width*k),h=Math.round(im.height*k);if(k<1&&im.width>256)im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:w,resizeHeight:h,resizeQuality:'high'});const t=new THREE.Texture(im);t.flipY=false;t.premultiplyAlpha=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t});
/* ---------- cloth, skin and beard ---------- */
const C=c=>new THREE.Color(c),V3=c=>{const q=C(c);return new THREE.Vector3(q.r,q.g,q.b)},ZERO=()=>new THREE.Vector3;
const FOLD=`float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float rg(float x,float k){return pow(.5+.5*sin(x*6.2832),k);}
float fold(vec3 p){float ax=abs(p.x),sd=step(0.,p.x)*7.3,arm=smoothstep(.150,.205,ax)*smoothstep(.76,.88,p.y);float b=atan(p.x-sign(p.x)*.195,p.z),a=atan(p.x,p.z);
 float n1=vn(vec2(b*2.2+sd,p.y*7.)),n2=vn(vec2(b*3.8-sd,p.y*14.+3.)),t1=vn(vec2(p.x*9.,p.y*6.)),t2=vn(vec2(p.x*17.+4.,p.y*11.+p.z*13.));
 float el=exp(-pow((p.y-1.13)/.09,2.))+.6*exp(-pow((p.y-.93)/.06,2.))+.16;float sl=rg(p.y*11.+b*.35*sign(p.x)+n1*1.5,1.7)*el*(.3+.9*n2);
 float ch=rg(p.y*4.+ax*6.5*sin((p.y-1.16)*5.)+t1*1.9,2.2)*smoothstep(.93,1.08,p.y)*smoothstep(1.5,1.38,p.y)*(.2+t2);
 float sk=rg(a*1.6+t1*.7+sin(p.y*3.+cos(a))*.1,1.5)*smoothstep(1.06,.55,p.y)*(.4+.8*t2)*smoothstep(.06,.15,p.y);
 return arm*sl*.0032+(1.-arm)*(ch*.0022+sk*.0042)+(t2-.5)*.0008;}
// a stripe with soft edges that settles to its average when it gets finer than the screen; a round dot
float st(float x,float d){float w=fwidth(x)*1.4;w=w>1.5?.02:w;float t=abs(fract(x)-.5)*2.;return mix(1.-smoothstep(d-w,d+w,t),d,smoothstep(.35,.9,w));}
float dt(vec2 q,float r){float w=fwidth(q.y)*1.2;return mix(1.-smoothstep(r-w,r+w,length(fract(q)-.5)),r*r*3.1,smoothstep(.3,.7,w));}\n`;
import {PAT} from './clothes.js';
const CLOTH=`float sh=0.;vec3 cB=uC1;if(uPat>.5){vec3 p=vR;float ax=abs(p.x),arm=step(.5,smoothstep(.150,.205,ax)*smoothstep(.76,.88,p.y)),ta=atan(p.x,p.z)/6.2832,ra=atan(p.x-sign(p.x)*.195,p.z)/6.2832,m=0.,m2=0.;
 #define CY(n,k) (arm>.5?ra*k:ta*n)
 if(uPat<1.5)m=st(CY(44.,15.),.16);else if(uPat<2.5)m=st(CY(18.,7.),.5);else if(uPat<3.5)m=st(p.y*13.,.5);
 else if(uPat<4.5){m=.42*st(CY(12.,4.),.42)+.42*st(p.y*11.,.42);m=max(m,.75*st(CY(12.,4.)+.5,.07));m=max(m,.75*st(p.y*11.+.5,.07));}
 else if(uPat<5.5)m=.5*st(CY(38.,13.),.5)+.5*st(p.y*37.,.5);
 else if(uPat<6.5){m=(1.-smoothstep(.055,.058,abs(p.y-1.235)))*(1.-arm*.0);m2=(1.-smoothstep(.0,.003,abs(abs(p.y-1.235)-.066)-.005));}
 else if(uPat<7.5){float sm=mix(.178,.075,smoothstep(1.30,1.50,p.y));m=max(arm*step(p.y,1.34),smoothstep(sm-.002,sm+.002,ax)*step(1.30,p.y));}
 else if(uPat<8.5){vec2 q=vec2(CY(34.,12.),p.y*33.);q.x+=.5*mod(floor(q.y),2.);m=dt(q,.24);}
 else if(uPat<9.5){vec2 q=vec2(CY(13.,5.),p.y*12.5);q.x+=.5*mod(floor(q.y),2.);vec2 c=floor(q),f=(fract(q)-.5+(vec2(h2(c),h2(c+7.))-.5)*.32)*(.95+.5*h2(c+5.));float r=length(f),t0=h2(c+3.)*6.,a=atan(f.y,f.x)+t0,w=fwidth(q.y)*1.5,R=.175+.055*cos(a*5.);m=1.-smoothstep(R-w,R+w,r);m2=1.-smoothstep(.05-w,.05+w,r);vec2 l=mat2(cos(t0),-sin(t0),sin(t0),cos(t0))*f;float lf=length(vec2(abs(l.x)-.29,l.y+.12*l.x)*vec2(1.,2.3))-.085;m2=max(m2,.7*(1.-smoothstep(-w,w,lf))*(1.-m));m*=1.-smoothstep(.35,.8,w);m2*=1.-smoothstep(.35,.8,w);}
 else if(uPat<10.5||uPat>11.5&&uPat<12.5){float x=CY(22.,8.),yb=(p.y-.045)/.17,on=(1.-arm)*step(0.,yb)*step(yb,1.)+arm*step(p.y,.895);if(arm>.5)yb=(.895-p.y)/.17;
   if(uPat>11.5){yb=fract(p.y*3.4)/.36;on=step(yb,1.);}
   float la=max(st(x+yb*1.5,.2),st(x-yb*1.5,.2)),ed=step(abs(abs(yb-.5)-.46),.035),dm=dt(vec2(x,yb*3.),.17)+dt(vec2(x+.5,yb*3.+.5),.17);m=on*clamp((uPat>11.5?.3:0.)+max(la*.9,ed),0.,1.);m2=on*clamp(dm,0.,1.)*(1.-la);}
 else if(uPat<11.5)m=smoothstep(uLegOn>.5?1.05:1.36,uLegOn>.5?.12:.98,p.y);
 else if(uPat<13.5){m=(1.-arm)*smoothstep(.815,.811,p.y);m2=(1.-arm)*(1.-smoothstep(.006,.008,abs(p.y-.813)));}
 else if(uPat<14.5){float w=.030+.085*clamp((1.42-p.y)/1.35,0.,1.),f=(1.-arm)*step(0.,p.z)*smoothstep(1.445,1.44,p.y);m=f*(1.-smoothstep(w-.002,w+.002,ax));m2=f*(1.-smoothstep(.004,.006,abs(ax-w-.004)));}
 else if(uPat<15.5){float w=.050+.045*clamp((1.44-p.y)/1.35,0.,1.),f=(1.-arm)*step(0.,p.z);float in1=f*(1.-smoothstep(w-.002,w+.002,ax));m=1.-in1*(1.-arm);m*=1.-smoothstep(1.500,1.508,p.y)*step(ax,.082);m2=f*(1.-smoothstep(.0075,.0095,abs(ax-w-.008)))*step(.06,p.y)*step(p.y,1.5)+arm*(1.-smoothstep(.006,.008,abs(p.y-.875)));}
 else{float a=abs(atan(p.x,p.z));m=(1.-arm)*smoothstep(1.30,1.36,a)*smoothstep(1.80,1.74,a)+arm*smoothstep(.10,.13,abs(ra)*sign(p.x)*sign(ra)*0.+abs(abs(ra)-.25)*-1.+.16);m=clamp(m,0.,1.);}
 cB=mix(mix(uC1,uP1,clamp(m,0.,1.)),uC2,clamp(m2,0.,1.)*.92);}
 if(uHjOn>.5){float ax=abs(vR.x),ln=1.335+ax*.62+.012*sin(vR.x*21.),q=smoothstep(ln-.003,ln+.003,vR.y);sh=q;cB=mix(cB*(1.-.38*smoothstep(ln-.045,ln,vR.y)),uHj,q);}
 if(uLegOn>.5&&(uPat>1.5&&uPat<4.5||uPat>7.5&&uPat<9.5||uPat>12.5&&uPat<13.5))sh=1.;
`;
const GL={
// alpha marks the cloth that takes the colour; thread is greener than red; the rest is skin, shoes and belts
body:`{vec4 T=texture2D(map,vMapUv);T.a=smoothstep(.04,.5,T.a);${CLOTH}float g=dot(T.rgb,vec3(.333)),e=smoothstep(.05,.42,T.g-T.r)*T.a;e*=1.-sh;float gb=g/uBase;gb=min(gb,.92+max(gb-.92,0.)*.3);vec3 k=mix(gb*cB*mix(1.,.80,smoothstep(.45,.95,dot(cB,vec3(.333)))),uC2*(.35+g*1.5),e);float s=smoothstep(.02,.07,T.r-T.b)*step(T.b,T.g+.02)*(1.-T.a);vec3 sk1=uTg*pow(clamp(dot(T.rgb,vec3(.3,.59,.11))/max(dot(uSk,vec3(.3,.59,.11)),.01),.03,1.5),.42);if(uDye>.5){float dm=smoothstep(.42,.62,(T.r-max(T.g,T.b))/max(T.r,.02));T.rgb=mix(T.rgb,uC1*(.25+1.5*g),dm);s*=1.-dm;}if(uPnOn>.5){float ax=abs(vR.x),pz=(1.-T.a)*smoothstep(1.075,1.06,vR.y)*smoothstep(uPnLo,uPnLo+.03,vR.y)*(1.-smoothstep(.17,.19,ax)*step(.62,vR.y)),lo=max(dot(textureLod(map,vMapUv,6.).rgb,vec3(.333)),.004);T.rgb=mix(T.rgb,uPn*clamp(pow(g/lo,.7),.55,1.45),pz);s*=1.-pz;}diffuseColor.rgb=mix(mix(T.rgb,sk1,s),k,T.a);vCl=T.a;float fh=fold(vR);diffuseColor.rgb*=1.+clamp(fh*46.,-.16,.07)*T.a;diffuseColor.a=1.;}`,
head:`{vec4 T=texture2D(map,vMapUv);vec3 c=T.rgb;float l=dot(c,vec3(.3,.59,.11)),sl=dot(uSk,vec3(.3,.59,.11)),n=fract(sin(dot(floor(vMapUv*900.),vec2(12.9898,78.233)))*43758.5453),m=T.a;float ax=abs(vR.x),y=vR.y-1.668;
 m*=1.-smoothstep(-.092,-.106,y)*smoothstep(.100,.078,vR.z);m*=1.-smoothstep(-.040-.30*ax,-.031-.30*ax,y)*smoothstep(.046,.038,ax)*smoothstep(.06,.075,vR.z);if(uZ[7]>.5){float ln=-.036-.026*smoothstep(.07,.02,ax),M=smoothstep(.040,.032,ax)*smoothstep(-.058,-.052,y),C=smoothstep(.036,.028,ax)*smoothstep(-.056,-.062,y),S=smoothstep(.011,.006,ax)*smoothstep(-.055,-.059,y),J=smoothstep(ln-.016,ln-.024,y)*max(uZ[4],smoothstep(.054,.044,ax)),B=smoothstep(.064,.070,ax),K=smoothstep(.046,.056,ax),N=smoothstep(.045,.038,ax)*smoothstep(.026,.033,ax);m*=clamp(max(max(max(uZ[0]*M,uZ[1]*C),max(uZ[2]*S,uZ[3]*J)),max(max(uZ[4]*B,uZ[5]*K),uZ[6]*N)),0.,1.);}else if(uStyle>1.5)m*=smoothstep(.040,.032,ax)*smoothstep(-.058,-.052,y);else if(uStyle>.5)m*=smoothstep(.050,.040,ax);else if(uStyle<-1.5)m*=1.-smoothstep(.050,.042,ax)*smoothstep(-.058,-.050,y)*smoothstep(.055,.07,vR.z);else if(uStyle<-.5){float ln=-.036-.026*smoothstep(.07,.02,ax);m*=max(smoothstep(ln-.016,ln-.024,y),max(smoothstep(.066,.071,ax),smoothstep(.044,.036,ax)*smoothstep(.055,.07,vR.z)*smoothstep(-.060,-.054,y)));}
 float dark=smoothstep(sl*.75,sl*.35,l),hr=max(smoothstep(.052,.066,y),smoothstep(.03,.0,vR.z)*smoothstep(-.115,-.09,y))*uHasHair;hr=max(hr,smoothstep(.050,.060,ax)*smoothstep(.078,.062,vR.z)*smoothstep(-.045,-.03,y)*uHasHair);
 if(uFill>0.){float fl=smoothstep(-.004,.012,y+(n-.5)*.012-hline(ax,vR.z));c=mix(c,mix(uHairK>0.?uHairC:vec3(.018,.012,.009),uSk*.8,uShave.y*mix(1.,smoothstep(.1,.06,y),uShave.z))*(.6+.5*n),fl);dark=max(dark,fl);}
 c=mix(c,uSk*(.86+.16*n),clamp(uShave.x*T.a*dark*(abs(uStyle)>.5?1.-m:1.),0.,1.));c=mix(c,uSk*(.82+.1*n),clamp(uShave.y*hr*dark*mix(1.,smoothstep(.1,.06,y),uShave.z),0.,1.));if(uHairK>0.){float hk=dark*max(hr,smoothstep(.02,.035,y)*smoothstep(.06,.045,y)*smoothstep(.03,.045,vR.z)*.55)*(1.-uShave.y*mix(1.,smoothstep(.1,.06,y),uShave.z)*.6);c=mix(c,uHairC*(.55+.5*n+l*2.2),hk*uHairK);}
 float b=clamp(uBeard*m*(.72+.5*n),0.,1.);n=mix(fract(sin(dot(floor(vec2(vMapUv.x*760.,vMapUv.y*190.)),vec2(12.9898,78.233)))*43758.5453),.5,uGrey*.45);vec3 h=uC1*(.66+.5*n);c=mix(c,h*(uGrey>0.?.62+.5*smoothstep(-.02,-.1,y):1.),smoothstep(.12,.95,b)*(uGrey>0.?.86:.93));if(uGrey>0.){float q=max(smoothstep(.1,.5,T.a),hr)*max(dark,smoothstep(.2,.7,b));c=mix(c,uC1*(.5+.4*n),q*uGrey*.8);}
 if(uGrey>0.)c=mix(c,uC1*(.45+.35*n),dark*smoothstep(.018,.024,y)*smoothstep(.05,.042,y)*smoothstep(.055,.07,vR.z)*.5*uGrey),c=mix(c,uC1*(.45+.4*n),dark*smoothstep(.052,.062,ax)*smoothstep(-.03,.0,y)*smoothstep(.075,.06,vR.z)*.85*uGrey);
 float skin=1.-max(dark*max(hr,T.a),smoothstep(.2,.7,b));gSkin=skin;gEye=min(smoothstep(.0142,.0128,distance(vec3(ax,vR.yz),uEye)),step(uEye.z,vR.z));gLip=smoothstep(.10,.17,c.r-c.g)*smoothstep(.03,.022,ax)*smoothstep(uEye.y-.055,uEye.y-.062,vR.y)*smoothstep(uEye.y-.092,uEye.y-.084,vR.y)*(1.-smoothstep(.1,.5,b));gPore=n;
 if(gEye>.01&&uEye.z>0.){vec3 ev=vec3(ax,vR.yz)-uEye;float el=dot(c,vec3(.3,.59,.11)),ir=smoothstep(.0074,.0060,length(ev.xy));vec3 br=vec3(min(el,.5))*vec3(1.05,.66,.40)*.8;float wh=smoothstep(.22,.5,el);c=mix(c,mix(c*vec3(.80,.765,.73),br,ir*(1.-smoothstep(.8,.95,el))),gEye);c*=1.-gEye*(.42*smoothstep(-.001,.0062,ev.y)+.12*wh*smoothstep(.005,.013,abs(ev.x)));}
 // one skin for one person: the photographs have a darker neck, a ruddy jaw and hands of another man. The hue comes from the person, only pores, creases and a hint of shade from the picture
 {const vec3 Y=vec3(.3,.59,.11);float lc=max(dot(c,Y),.0005),lo=max(dot(textureLod(map,vMapUv,max(0.,log2(float(textureSize(map,0).x)/40.))).rgb,Y),.0005),sh=clamp(uShave.x*T.a*dark*(abs(uStyle)>.5?1.-m:1.)+uShave.y*hr*dark,0.,1.),low=mix(clamp(lo/sl,.02,1.6),1.,sh),det=mix(clamp(lc/lo,.22,1.10),clamp(lc/sl/.94,.8,1.1),sh);
  vec3 hue=clamp((c/lc)/(uSk/sl),vec3(.88,.92,.88),vec3(1.10,1.06,1.10)),one=uTg*pow(low,.13)*pow(det,.85)*mix(vec3(1.),hue,.35);float keep=clamp(1.-gLip*.85-gEye,0.,1.)*skin;
  c=mix(c*mix(vec3(1.),uTg/max(uSk,vec3(.01)),skin*(1.-gEye)),one,keep);diffuseColor.rgb=c;}if(uHasHair<.5&&T.a<.5){gSkin=gEye=gLip=0.;diffuseColor.rgb=uC2*.55;}diffuseColor.a=1.;}`,
// red, green and blue are the ground and two threads; alpha is the light in the folds
ft:`{vec4 T=texture2D(map,vMapUv);float g=dot(T.rgb,vec3(.3,.59,.11));if(uDye>.5){float hi=smoothstep(uBase*2.2,uBase*4.,g)*uFill;vec3 c=uC1*clamp(pow(g/uBase,.55),.45,1.28);T.rgb=mix(c,uC2*clamp(pow(g/(uBase*4.),.4),.6,1.1),hi);}diffuseColor.rgb=T.rgb;diffuseColor.a=1.;}`,
sk:`{vec4 T=texture2D(map,vMapUv);const vec3 Y=vec3(.3,.59,.11);diffuseColor.rgb=uTg*pow(clamp(dot(T.rgb,Y)/max(dot(uSk,Y),.01),.03,1.5),.42);if(uDye>.5)diffuseColor.rgb=mix(diffuseColor.rgb,uC1*(.8+.2*sin(vR.y*900.)*step(.13,vR.y)),step(vR.y,.185));diffuseColor.a=1.;}`,
hat:`{vec4 T=texture2D(map,vMapUv);vec3 w=T.rgb/max(T.r+T.g+T.b,.6);diffuseColor.rgb=(w.r*uC1+w.g*uC2+w.b*uC3)*pow(T.a,1.7)*1.04;diffuseColor.a=1.;}`,
plain:`{vec4 T=texture2D(map,vMapUv);diffuseColor.rgb=mix(T.rgb,dot(T.rgb,vec3(.333))/uBase*uC1,T.a*uDye);diffuseColor.a=1.;}`};
// a robe drapes over the legs inside it: wherever a thigh or shin would come through, the cloth is lifted outward past it
const DRAPE=`#include <skinning_vertex>
 {float w=dot(skinWeight,vec4(equal(ivec4(skinIndex+.5),ivec4(21))));if(w>.004){mat4 B0=bindMatrixInverse*getBoneMatrix(0.);vec3 d=normalize((B0*bindMatrix*vec4(position.x,0.,position.z,0.)).xyz);float far=0.;
   for(int i=0;i<2;i++){float o=float(i)*2.;vec3 H=(bindMatrixInverse*getBoneMatrix(7.+o)*bindMatrix*vec4(uLeg[i*3],1.)).xyz,K=(bindMatrixInverse*getBoneMatrix(8.+o)*bindMatrix*vec4(uLeg[i*3+1],1.)).xyz,F=(bindMatrixInverse*getBoneMatrix(8.+o)*bindMatrix*vec4(uLeg[i*3+2],1.)).xyz;
     for(int k=0;k<2;k++){vec3 S=k==0?H:K,E=(k==0?K:F)-S;float t=clamp(dot(transformed-S,E)/dot(E,E),0.,1.);vec3 v=transformed-S-E*t;float x=dot(v,d),l=length(v-d*x);far=max(far,min(.4,max(0.,mix(.088,.07,float(k))-x))*(1.-smoothstep(.055,.17,l)));}}
   transformed+=d*far*smoothstep(.004,.05,w);}}`;
const mats=new Map;
// whoever sits in a car (told by where the figure stands) ends at its floor: cloth and soles rest on it and never hang out below
// slot 0 is the player, 1 to 4 the drivers of the nearest cars, 5 a friend beside him
export const SEAT={value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,-999,0,0))};
function material(kind,map,nor,u){const key=kind+map.uuid+(nor?1:0)+JSON.stringify(u);if(mats.has(key))return mats.get(key);const U={uBase:{value:u.base??1},uC1:{value:V3(u.c1||'#ffffff')},uC2:{value:V3(u.c2||'#d9a93a')},uC3:{value:V3(u.c3||'#888888')},uTone:{value:new THREE.Vector3(...(u.tone||[1,1,1]))},uSk:{value:u.sk?new THREE.Vector3(...u.sk):ZERO()},uHairC:{value:V3(u.hc||'#16100c')},uTg:{value:new THREE.Vector3(...(u.tg||[.4,.25,.16]))},uHairK:{value:u.hc?.92:0},uFill:{value:u.fill?1:0},uBeard:{value:u.beard||0},uStyle:{value:u.style||0},uShave:{value:new THREE.Vector3(...(u.shave||[0,0,0]))},uGrey:{value:u.grey||0},uZ:{value:u.bz?[...u.bz,1]:[0,0,0,0,0,0,0,0]},uHasHair:{value:u.f?0:1},uDye:{value:u.dye?1:0},uPat:{value:u.pat||0},uHj:{value:V3(u.hj||'#000000')},uHjOn:{value:u.hj?1:0},uP1:{value:V3(u.p1||'#ffffff')},uPn:{value:V3(u.pn||'#333333')},uPnOn:{value:u.pn?1:0},uPnLo:{value:u.lo??.095},uLegOn:{value:u.leg?1:0},uEye:{value:new THREE.Vector3(...(u.eye||[.032,1.686,.094]))}};if(u.leg)U.uLeg={value:u.leg.map(a=>new THREE.Vector3(a[0],a[1],a[2]))};
  const m=new THREE.MeshStandardMaterial({map,normalMap:nor||null,roughness:{body:.86,head:.62,hat:.92,plain:u.rough??.7,ft:u.rough??.6,sk:.66}[kind],metalness:u.metal||0,envMapIntensity:kind==='plain'?.9:.55,side:kind==='body'||kind==='hat'||kind==='ft'?THREE.DoubleSide:THREE.FrontSide});if(nor)m.normalScale.setScalar(kind==='head'?.7:.85);
  m.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.uniforms.uSeat=SEAT;h.vertexShader='varying vec3 vR;uniform vec4 uSeat[6];\n'+h.vertexShader.replace('#include <project_vertex>','for(int i=0;i<6;i++){vec3 q=modelMatrix[3].xyz-uSeat[i].xyz;if(dot(q,q)<.0004)transformed.y=max(transformed.y,uSeat[i].w/length(modelMatrix[1].xyz));}\n#include <project_vertex>').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position/'+(u.k||1).toFixed(3)+';');if(u.leg)h.vertexShader='uniform vec3 uLeg[6];\n'+h.vertexShader.replace('#include <skinning_vertex>',DRAPE);h.fragmentShader='float hline(float ax,float z){return mix(.045,.086+.007*exp(-pow((ax-.036)/.012,2.))-1.5*max(0.,ax-.052),smoothstep(-.01,.03,z));}varying vec3 vR;uniform float uZ[8];uniform vec3 uC1,uC2,uC3,uTone,uSk,uShave,uHairC,uTg;uniform vec3 uP1,uPn,uHj;uniform float uHjOn,uPat,uPnOn,uPnLo,uLegOn;uniform float uDay,uBase,uHairK,uFill,uBeard,uStyle,uGrey,uHasHair,uDye;uniform vec3 uEye;float gSkin=0.,gEye=0.,gLip=0.,gPore=.5,vCl=0.,gFold=0.;\n'+(kind==='body'?FOLD:'')+h.fragmentShader.replace('#include <map_fragment>',GL[kind])
    // where two sheets meet back to back their directions cancel out: never divide by nothing
    .replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normalize( vNormal )','normalize( vNormal + vec3( .0011, .0017, .0023 ) )'))
    // wet eyes, softer lips, skin that shines a little on brow and nose
    .replace('#include <roughnessmap_fragment>',kind==='head'?`#include <roughnessmap_fragment>
     {float tz=smoothstep(.035,.0,abs(vR.x))*smoothstep(uEye.y-.05,uEye.y-.02,vR.y);roughnessFactor=mix(roughnessFactor,mix(.6,.47,tz)+.1*(gPore-.5),gSkin);roughnessFactor=mix(roughnessFactor,.36,gLip);roughnessFactor=mix(roughnessFactor,.16,gEye);}`:'#include <roughnessmap_fragment>')
    // creases: rings at the elbow, pulls across the chest and waist, long folds down a robe
    .replace('#include <normal_fragment_maps>',`
#include <normal_fragment_maps>

     ${kind==='body'?`{float Dz=length(vViewPosition);gFold=0.;if(Dz<14.&&vCl>.5){float hh=fold(vR);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr),1.-smoothstep(8.,14.,Dz)));gFold=clamp(hh*150.,-1.,1.);}}`:''}`)
    // light that slips through skin and along the nap of cloth
    .replace('#include <opaque_fragment>',`{float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight+=diffuseColor.rgb*${kind==='head'?'mix(vec3(.08),vec3(1.,.62,.47),gSkin)*(.02+.17*pow(1.-nv,2.4))*(1.-gEye)':'vec3(.12)*pow(1.-nv,3.)'}*uDay;}\n#include <opaque_fragment>`);h.uniforms.uDay=DAY};
  m.customProgramCacheKey=()=>'folk'+kind+(u.k||1)+(u.leg?'d':'');mats.set(key,m);return m}
export const DAY={value:1};
// beyond nine metres the strands are left out: all of them at once, measured at the person and not at each corner, or the ones between would be drawn as a long smear
const furs=new Map;function furMat(s,K,H){const hair=!!H,c=hair?s.hcl||'#1a120d':s.bc||'#35241a',key=c+(s.grey||0)+(hair?s.h+s.cut:'');if(furs.has(key))return furs.get(key);const m=new THREE.MeshStandardMaterial({roughness:.72,envMapIntensity:.35,transparent:true,depthWrite:false});m.onBeforeCompile=h=>{Object.assign(h.uniforms,{uC1:{value:V3(c)},uGrey:{value:hair?0:s.grey||0},uDay:DAY,...hair&&{uHead:{value:H.map},uSl:{value:H.sl},uCurl:{value:H.curl||0},uSh:{value:H.sh||0}}});h.vertexShader='attribute vec2 fur;varying vec3 vF;varying vec2 vS;varying vec3 vX;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvF=vec3(fur,-mvPosition.z);vS=uv;vX=vec3(abs(position.x),position.y-1.668,position.z);if(-(modelViewMatrix*vec4(0.,1.6,0.,1.)).z>9.)gl_Position=vec4(2.,2.,2.,1.);');
  h.fragmentShader=(hair?'uniform sampler2D uHead;uniform float uSl,uCurl,uSh;float hline(float ax,float z){return mix(.045,.086+.007*exp(-pow((ax-.036)/.012,2.))-1.5*max(0.,ax-.052),smoothstep(-.01,.03,z));}\n':'')+'float gLock=.5;varying vec3 vF;varying vec2 vS;varying vec3 vX;uniform vec3 uC1;uniform float uGrey,uDay;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+h.fragmentShader.replace('#include <map_fragment>',`{vec2 fw=fwidth(vS*vec2(820.,620.));float px=max(length(fw)*.85,.001),k=exp2(max(0.,ceil(log2(px)))),aa=smoothstep(.5,3.,px);vec2 q=vS*vec2(820.,620.);q+=vF.x*vec2(sin(vS.y*160.)*.9,sin(vS.x*140.)*.7);q/=k;vec2 i=floor(q),f=fract(q)-.5;float r=hq(i),r2=hq(i+17.3),L=(.42+.58*r)*smoothstep(.10+.34*r2,.95,vF.y);f+=(vec2(r2,r)-.5)*.45;float w=mix(.56,.18,vF.x/max(L,.01))*(1.+aa*.35);${hair?'float dk=1.-smoothstep(uSl*.42,uSl*.80,dot(texture2D(uHead,vS).rgb,vec3(.3,.59,.11)));{float ed=vX.y-hline(vX.x,vX.z)+(r2-.5)*.010;dk=max(dk,smoothstep(-.002,.006,ed));}float mk=dk*smoothstep(.04,.45,vF.y);':''}float dd=dot(f,f)/(w*w),hair=(1.-smoothstep(.45,1.15,dd))*(1.-smoothstep(L*.86,L*1.06,vF.x))*smoothstep(.04+.16*r,.10+.22*r,vF.y),soft=smoothstep(.04,.62,vF.y)*(1.-smoothstep(vF.y*.45,vF.y*1.15,vF.x))*(.50+.22*r);float al=mix(hair,soft,smoothstep(.9,2.6,px));${hair?'al=mix(max(hair,.0),(1.-smoothstep(.55,1.08,vF.x))*(.62+.25*r),smoothstep(.9,2.6,px));if(uCurl>.5){vec2 cq=vS*vec2(74.,58.)+vec2(sin(vS.y*310.+vF.x*5.),cos(vS.x*290.+vF.x*5.))*.35;vec2 cf=fract(cq)-.5;float rr=length(cf+(vec2(hq(floor(cq)),hq(floor(cq)+3.))-.5)*.4);al*=1.-smoothstep(.62,.30,1.-rr)*smoothstep(.25,.95,vF.x);}{vec2 lq=vS*vec2(150.,96.)+vec2(sin(vS.y*90.),sin(vS.x*80.))*.6;vec2 li=floor(lq),lf=fract(lq);lf=lf*lf*(3.-2.*lf);float lk=mix(mix(hq(li),hq(li+vec2(1,0)),lf.x),mix(hq(li+vec2(0,1)),hq(li+vec2(1,1)),lf.x),lf.y);al*=1.-smoothstep(.50+.75*lk,.62+.75*lk,vF.x);gLock=lk;}al*=mk;':''}if(al<.02)discard;diffuseColor.a=al;
     float clump=.5+.5*sin(vS.x*190.+sin(vS.y*70.)*2.2);diffuseColor.rgb=mix(uC1*(.62+1.25*vF.x),mix(uC1,vec3(.16,.145,.13),smoothstep(.70,.95,r2)*.75)*(.34+.62*vF.x),uGrey)*(mix(.66,.80,aa)+mix(.72,.42,aa)*r2)*(.80+.28*clump)${hair?'*(.55+1.15*gLock)*(.72+.75*r2)':''};}`)
    .replace('#include <opaque_fragment>','{float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight+=diffuseColor.rgb*(.1+.35*pow(1.-nv,2.))*uDay;}\n#include <opaque_fragment>')};m.defines={USE_UV:''};m.customProgramCacheKey=()=>'fur';furs.set(key,m);return m}
const NONE=new THREE.MeshBasicMaterial({visible:false});
/* ---------- putting a person together ---------- */
const geos=new Map,g2=(x,s)=>Math.exp(-x*x/(2*s*s));
// one skull, many faces: width of jaw and cheeks, length of face, nose, mouth, chin and brow are pushed a few millimetres by the person's number.
// The eyes and lids stay where they are, so that they still close
export function features(n){if(!n)return null;let s=n*16807%2147483647;const r=()=>((s=s*16807%2147483647)/2147483647+(s=s*16807%2147483647)/2147483647-1);for(let i=0;i<5;i++)r();return{jaw:r()*.085,cheek:r()*.055,len:r()*.10,nl:r()*.006,nw:r()*.2,np:r()*.0045,nb:r()*.0028,mw:r()*.1,lip:r()*.0024,chin:r()*.0055,cw:r()*.12,brow:r()*.0022,wide:r()*.035,tip:r()*.003}}
export function morph(f,x,y,z,ey,small=1){const e=(y-ey)/small,ax=Math.abs(x)/small,face=smooth(.02,.07,z/small),eye=1-Math.exp(-((ax-.032)**2+e*e*1.3)/(2*.0125*.0125)),low=smooth(-.004,-.03,e),g=(a,b,w)=>Math.exp(-((a-b)**2)/(2*w*w));
  const nose=g(ax,0,.0135)*smooth(.075,.095,z/small),tip=nose*g(e,-.036,.013),K=1+(f.jaw*g(e,-.088,.032)*smooth(.018,.045,ax)+f.cheek*g(e,-.026,.02)*smooth(.03,.055,ax)*face+f.wide*smooth(-.13,-.09,e))*eye;let X=x*K,Y=y,Z=z;
  X*=1+f.nw*g(ax,.012,.009)*g(e,-.036,.011)*smooth(.075,.09,z/small)+f.mw*g(e,-.06,.012)*smooth(.03,.012,ax)*face*smooth(.004,.012,ax)+f.cw*g(e,-.104,.014)*smooth(.03,.014,ax)*face;
  Y+=(f.len*Math.max(-.12,Math.min(0,e+.012))*smooth(-.16,-.115,e)-f.nl*tip+f.tip*tip+f.brow*g(e,.024,.009)*face*eye)*small;
  Z+=(f.np*tip+f.nb*nose*g(e,-.012,.011)+f.lip*g(e,-.06,.008)*smooth(.03,.01,ax)*face+f.chin*g(e,-.104,.013)*smooth(.034,.01,ax)*face+f.brow*.9*g(e,.022,.008)*face*eye)*small*low+(f.brow*.9*g(e,.022,.008)*face*eye)*small*(1-low);return[X,Y,Z]}
// beards made of parts: moustache, chin, spot under the lip, edge of the jaw, sideburns, cheeks, and the bridge from moustache to chin
const BZ={vandyke:[1,1,1,0,0,0,0],anchor:[1,.0,1,1,0,0,0],balbo:[1,1,1,1,0,0,0],strap:[0,0,0,1,1,0,0],mutton:[0,0,0,0,1,1,0],friend:[1,0,0,0,1,1,0],chin:[0,1,1,0,0,0,0],soul:[1,0,1,0,0,0,0],pencil:[.8,0,1,1,1,0,1],burns:[0,0,0,0,1,0,0],walrus:[1,0,0,0,0,0,0],handle:[1,0,0,0,0,0,0],duck:null,boxed:null,vlow:null};
const zoneAt=(z,ax,y,zz,line)=>{const M=smooth(.040,.032,ax)*smooth(-.058,-.052,y),C=smooth(.036,.028,ax)*smooth(-.056,-.062,y),S=smooth(.011,.006,ax)*smooth(-.055,-.059,y),J=smooth(line-.016,line-.024,y)*(z[4]?1:smooth(.054,.044,ax)),B=smooth(.064,.070,ax),K=smooth(.046,.056,ax),N=smooth(.045,.038,ax)*smooth(.026,.033,ax);return Math.min(1,Math.max(z[0]*M,z[1]*C,z[2]*S,z[3]*J,z[4]*B,z[5]*K,z[6]*N))};
// where a beard grows and how thick, from the same outline that painted it
const beardAt=(x,y0,z,style,bz)=>{const ax=Math.abs(x),y=y0-1.668,line=-.036-.026*smooth(.07,.02,ax),jaw=smooth(line+.010,line-.008,y)*smooth(.028,.05,z)*smooth(-.135,-.118,y)*(1-smooth(-.092,-.106,y)*smooth(.100,.078,z)),mus=smooth(.038,.026,ax)*smooth(-.031-.30*ax,-.040-.30*ax,y)*(1-.45*smooth(.005,.001,ax))*smooth(.05,.07,z),side=smooth(.056,.066,ax)*smooth(.03,.005,y)*smooth(.03,.045,z)*smooth(.075,.062,z),lip=Math.exp(-((ax/.026)**4))*Math.exp(-(((y+.0535)/.0085)**4))*(z>.09?1:0);let m=Math.max(jaw,mus,side)*(1-lip);if(bz)m*=zoneAt(bz,ax,y,z,line);else if(style>1.5)m*=smooth(.040,.032,ax)*smooth(-.058,-.052,y);else if(style>.5)m*=smooth(.050,.040,ax);else if(style<-1.5)m*=1-smooth(.050,.042,ax)*smooth(-.058,-.050,y)*smooth(.055,.07,z);else if(style<-.5)m*=Math.max(smooth(line-.016,line-.024,y),smooth(.066,.071,ax),smooth(.044,.036,ax)*smooth(.055,.07,z)*smooth(-.060,-.054,y));return m};
/* ---------- hair ---------- */
// lengths in metres on top, over the forehead, at the sides and at the back; how much it stands; the way it is combed; curl; painted sides shaved
export const HAIR={
  crop:{t:.011,f:.012,s:.005,b:.006,up:.6,c:'f'},
  buzz:{t:.003,f:.003,s:.002,b:.002,up:1,c:'f'},
  fade:{t:.016,f:.018,s:0,b:.001,up:.75,c:'f',sh:1},
  side:{t:.026,f:.030,s:.006,b:.008,up:.42,c:'p'},
  quiff:{t:.030,f:.046,s:.006,b:.009,up:.8,c:'q'},
  slick:{t:.024,f:.024,s:.012,b:.016,up:.22,c:'b'},
  curly:{t:.034,f:.036,s:.014,b:.020,up:.95,c:'n',curl:1},
  curlf:{t:.040,f:.044,s:.001,b:.003,up:.95,c:'n',curl:1,sh:1},
  afro:{t:.052,f:.050,s:.042,b:.044,up:1,c:'n',curl:1},
  mid:{t:.030,f:.040,s:.052,b:.062,up:.3,c:'m'},
  crew:{t:.015,f:.019,s:.003,b:.004,up:.92,c:'f'},
  skin:{t:.005,f:.005,s:0,b:0,up:1,c:'f',sh:1},
  french:{t:.020,f:.032,s:.001,b:.002,up:.52,c:'f',sh:1},
  spiky:{t:.034,f:.036,s:.007,b:.010,up:1,c:'n',spk:1},
  hawk:{t:.034,f:.038,s:.002,b:.006,up:1,c:'q',mo:.55,sh:1},
  mohawk:{t:.052,f:.050,s:0,b:.030,up:1.05,c:'n',mo:1,sh:1},
  over:{t:.032,f:.040,s:.001,b:.002,up:.45,c:'p',sh:1},
  sider:{t:.028,f:.034,s:.007,b:.009,up:.42,c:'p',par:-1},
  pomp:{t:.036,f:.060,s:.005,b:.008,up:.85,c:'q'},
  under:{t:.038,f:.040,s:0,b:.001,up:.24,c:'b',sh:1},
  wet:{t:.013,f:.013,s:.008,b:.011,up:.06,c:'b'},
  curtain:{t:.036,f:.052,s:.014,b:.016,up:.32,c:'m'},
  mane:{t:.036,f:.048,s:.082,b:.115,up:.26,c:'m'},
  curll:{t:.056,f:.054,s:.052,b:.066,up:.85,c:'n',curl:1.3},
  flat:{t:.050,f:.050,s:.001,b:.002,up:1,c:'n',flat:.142,sh:1},
  waves:{t:.009,f:.009,s:.004,b:.005,up:1,c:'n',curl:1.6},
  mullet:{t:.024,f:.022,s:.001,b:.072,up:.5,c:'f',low:1,sh:1},
  fluffy:{t:.040,f:.048,s:.010,b:.014,up:.72,c:'f',spk:.45},
  bald:{t:0,f:0,s:0,b:0,up:1,c:'f'}};
growCuts(HAIR);
const CUT={short:'crop',long:'mid'},masks=()=>once('hairmask',async()=>{const r=await fetch(url('hair.json'));if(!r.ok)throw new Error('hair');const j=await r.json(),o={};for(const k in j)o[k]=Uint8Array.from(atob(j[k]),c=>c.charCodeAt(0));return o});
// where the tip of the hair that grows at this place ends up
const hline=(ax,z)=>{const t=smooth(-.01,.03,z);return .045*(1-t)+t*(.086+.007*Math.exp(-(((ax-.036)/.012)**2))-1.5*Math.max(0,ax-.052))};
function tip(h,k,x,y,z,nx,ny,nz){const top=smooth(.045,.09,y),fr=smooth(.0,.075,z),bk=smooth(-.01,-.06,z),ax=Math.abs(x);let l=(top*(h.t+(h.f-h.t)*fr)+(1-top)*(h.s+(h.b-h.s)*bk))*k*(1-(1-smooth(-.004,h.c==='q'?.014:.030,y-hline(ax,z)))*smooth(.01,.04,z)*.85),cx=0,cy=0,cz=0,up=h.up;
  if(h.c==='f'){cz=.8;cy=-.2;cx=x*3}else if(h.c==='p'){const d=h.par?1-2*smooth(.045,.028,x):smooth(-.045,-.028,x)*2-1;cx=d*top;cy=-.15-.75*(1-top)-.45*smooth(.02,.07,ax)*top;cz=.35*fr-.3*(1-fr)}else if(h.c==='q'){cz=fr*.25-.9*(1-fr);cy=fr*1.1-.1;up=h.up*(1-.35*fr)}else if(h.c==='b'){cz=-1;cy=-.12-.5*(1-top)*bk;up+=.16*fr*top}else if(h.c==='m'){const d=x<0?-1:1;cx=d*.8*top*(1-bk*.6);cy=-(1-top)*1.1-.5*smooth(.02,.06,ax);cz=-.35*(1-fr)-.5*bk*top+.1*fr}
  if(h.curl){const q=Math.sin(x*170+y*90)*Math.sin(z*150-y*120);l*=1+.28*h.curl*q}
  if(h.spk){const q=Math.sin(x*230+1)*Math.sin(z*210+.6);l*=1+h.spk*(q>0?.5*q:.62*q);cx+=h.spk*.5*Math.sin(z*210);cz+=h.spk*.4*Math.sin(x*230)}
  if(h.mo){const q=smooth(.036,.018,ax);l*=1-h.mo*(1-q)*top;cx-=x*9*h.mo*q}
  if(h.flat&&y+l*up>h.flat)l=Math.max(.002,(h.flat-y)/up);
  if(h.low&&bk>.2){cy-=1.4*bk*(1-top);up*=.5}
  const cl=Math.hypot(cx,cy,cz)||1,a=up,b=1-up*.75,out=h.c==='m'?.16+.1*(1-top):0;return[(nx*(a+out)+cx/cl*b)*l,(ny*(a+out)+cy/cl*b)*l,(nz*(a+out)+cz/cl*b)*l,l]}
const HULL=.42,HS=11;
/* Shoes, sandals and bare legs are islands of their own in the meshes, so they can be taken from one body and put on another:
   S shoe, F bare foot, K shin, L trouser leg */
function islands(q,weld){if(q.isl)return q.isl;const n=q.n,par=new Int32Array(n),f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};for(let i=0;i<n;i++)par[i]=i;if(weld){const M=new Map;for(let i=0;i<n;i++){const k=Math.round(q.p[i*3]*1e4)+','+Math.round(q.p[i*3+1]*1e4)+','+Math.round(q.p[i*3+2]*1e4),j=M.get(k);if(j===undefined)M.set(k,i);else par[f(i)]=f(j)}}
  for(let i=0;i<q.t;i+=3){const a=f(q.I[i]);par[f(q.I[i+1])]=a;par[f(q.I[i+2])]=f(a)}const lo={},hi={};for(let i=0;i<n;i++){const k=f(i),y=q.p[i*3+1];lo[k]=Math.min(lo[k]??9,y);hi[k]=Math.max(hi[k]??-9,y)}
  const o=new Uint8Array(n);for(let i=0;i<n;i++){const k=f(i),a=lo[k],b=hi[k];o[i]=weld?b<.128&&a<.005?1:a>.008&&b<.16?2:a>.04&&b<.78&&b>.6?3:0:b<.15?1:a<.035&&b>.9&&b<1.1?4:0}return q.isl=o}
const WELD=/^(dish|abaya|dress)$/,FEET={sandal:'abaya',sneaker:'tee',shoe:'shirt'};
// a piece of a body with only the points it uses
const piece=(n,kinds,min=-9)=>once(n+kinds+min,async()=>{const q=await shape(n),l=islands(q,WELD.test(n)),id=new Int32Array(q.n).fill(-1),V=[],I=[];for(let i=0;i<q.t;i+=3){const t=[q.I[i],q.I[i+1],q.I[i+2]];if(!t.every(v=>kinds.includes(l[v]))||Math.min(...t.map(v=>q.p[v*3+1]))<min&&t.some(v=>l[v]===2))continue;for(const v of t){if(id[v]<0){id[v]=V.length;V.push(v)}I.push(id[v])}}
  const pick=(A,k)=>{const o=new A.constructor(V.length*k);V.forEach((v,j)=>{for(let c=0;c<k;c++)o[j*k+c]=A[v*k+c]});return o};return{...q,isl:null,n:V.length,t:I.length,p:pick(q.p,3),N:pick(q.N,4),U:pick(q.U,2),si:pick(q.si,4),sw:pick(q.sw,4),I:new Uint16Array(I)}});
// the hands came with one stiff bone: whatever lies beyond the knuckles is handed over to the finger joints of people.js
function fingers(q,p,si,sw,k){const s=q.J[0][1]*k/.94;for(let i=0;i<q.n;i++)for(let c=0;c<4;c++){const b=si[i*4+c],w=sw[i*4+c];if(b!==14&&b!==15||w<140)continue;const j=q.J[b],y=(p[i*3+1]-j[1]*k)/s,z=(p[i*3+2]-j[2]*k)/s,o=b===14?24:27;
    const th=smooth(.033,.043,z)*smooth(-.028,-.05,y)*Math.max(1-smooth(-.088,-.094,y),smooth(.044,.050,z)),f1=smooth(-.076,-.096,y)*(1-th),f2=smooth(-.112,-.130,y)*(1-th);if(th<.01&&f1<.01)break;const L=th>.5?[[b,1-th],[o+2,th]]:f2>.01?[[o,1-f2],[o+1,f2]]:[[b,1-f1],[o,f1]];
    for(let e=0;e<4;e++){const[a,v]=L[e]||[0,0];si[i*4+e]=v>0?a:0;sw[i*4+e]=Math.round(255*v)}break}}
const SHELLS=9;
async function build(s){const L=[['body',s.b],['head','h_'+s.h]];if(s.hat)L.push(['hat',s.hat]);if(s.kh)L.push(['kh','khanjar']);if(s.ts)L.push(['ts','tassel']);if(s.st)L.push(['st','stick']);const fs=s.ft&&FEET[s.ft],split=!!s.pn&&/^(shirt|tee)$/.test(s.b);if(fs||split)L.push(['ft',fs||s.b]);if(fs&&(s.ft==='sandal'||s.sh)&&!WELD.test(s.b)||fs&&s.ft==='sandal'&&s.b==='dish'||s.sh)L.push(['sk','abaya']);const bare=s.ft==='sandal';const Q=await Promise.all(L.map(l=>l[0]==='ft'?piece(l[1],[1]):l[0]==='sk'?piece('abaya',s.sh?[2,3]:[2],bare?-9:.062):shape(l[1]))),H=Q[1],k=H.kid&&!H.own?.79:1,key=L.map(l=>l[1]).join()+[s.fat||0,s.mus||0,s.long||0,s.fm||0,FOLK.normal&&s.beard>.35&&!H.f&&!H.kid?Math.round(s.beard*10)+'b'+(s.style||0)+(s.bz||[]).join('')+(s.bf||''):'',s.hat?'':(s.cut||'')+(s.hl||1),s.ft||'',s.sh||0,split?1:0].join();if(geos.has(key)){const r=geos.get(key);geos.delete(key);geos.set(key,r);return r}if(geos.size>70){const[k0,r0]=geos.entries().next().value;geos.delete(k0);r0.geo.dispose()}const fc=s.fm&&!H.kid?features(s.fm):null,ey=H.Jh?H.Jh[17][1]:1.686,hairy=FOLK.normal&&s.beard>.35&&!H.f&&!H.kid,cut=!s.hat&&!H.kid&&!H.f&&HAIR[s.cut],hm=cut?(await masks().catch(()=>null))?.[s.h]:null,tips=hm?new Float32Array(H.n*3):null,hull=FOLK.normal?HULL:.8;
  let n=0,t=0;for(const q of Q){n+=q.n;t+=q.t}let p=new Float32Array(n*3),N=new Int8Array(n*4),U=new Float32Array(n*2),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),I=new Uint16Array(t);const g=new THREE.BufferGeometry;let o=0,ti=0,ho=0,fur=null;const fat=s.fat||0,mus=s.mus||0;
  const own=part=>part==='body'&&(fs||split||s.sh)?islands(Q[0],WELD.test(s.b)):null;Q.forEach((q,qi)=>{const part=L[qi][0],is=own(part),kid=part!=='head'?k:1;for(let i=0;i<q.n;i++){let x=q.p[i*3],y=q.p[i*3+1],z=q.p[i*3+2];
      if(part==='head'&&s.hat&&!H.kid){const top=smooth(1.735,1.76,y);x*=1-.07*top;z=.008+(z-.008)*(1-.07*top)}
      if(part==='head'&&s.long&&!H.f){const ax=Math.abs(x),e=y-1.668,m=smooth(-.05,-.085,e)*smooth(.03,.055,z)*smooth(.062,.045,ax)*smooth(-.15,-.128,e);z+=m*.012*s.long;y-=smooth(-.07,-.115,e)*m*.026*s.long}
      if(part==='sk'&&y>.12){const c=Math.sign(x)*.092,f=1+.11*g2(y-.37,.075)-.15*g2(y-.165,.05);x=c+(x-c)*f;z=-.008+(z+.008)*f-.006*g2(y-.37,.07)}
      if(is&&s.sh&&is[i]===4&&y<s.sh){x+=(x-Math.sign(x)*.092)*.05;z*=1.04;y=s.sh}
      if(fc&&part==='head'){const v=morph(fc,x,y,z,ey);x=v[0];y=v[1];z=v[2]}
      let nx=0,ny=0,nz=0;if(hm&&part==='head'){nx=q.N[i*4]/127;ny=q.N[i*4+1]/127;nz=q.N[i*4+2]/127;}
      if(hm&&part==='head'&&hm[i]>6){const w=hm[i]/255,T=tip(cut,s.hl||1,x,y-1.668,z,nx,ny,nz);for(let c=0;c<3;c++)tips[i*3+c]=T[c]*w;x+=tips[i*3]*hull;y+=tips[i*3+1]*hull;z+=tips[i*3+2]*hull}
      if(part==='hat'&&H.hat){const[f,a,b]=H.hat;x*=f;y=y*f+a;z=z*f+b}else if(kid!==1){x*=kid;y*=kid;z*=kid}
      if((fat||mus)&&part!=='hat'){let arm=0;for(let c=0;c<4;c++){const b=q.si[i*4+c];if(b>2&&b<7||b===14||b===15)arm+=q.sw[i*4+c]/255}if(part==='head'){const c=g2(y-1.61,.05);x*=1+.07*fat*c}else{const belly=g2(y-1.06,.17),ch=g2(y-1.32,.1),f=1+(fat>0?.2*belly+.1*ch+.08*smooth(.4,.8,y)*smooth(1,.85,y):.1*belly+.07*ch)*fat+.05*mus*ch,v=1-arm;x=x*(1+(f-1)*v)+Math.sign(x)*arm*(Math.max(0,fat)*.03+mus*.008);z*=1+(f-1)*v+(z>0&&fat>0?.16*fat*belly*v:0)}}
      p.set([x,y,z],(o+i)*3);U[(o+i)*2]=q.U[i*2]/65535;U[(o+i)*2+1]=1-q.U[i*2+1]/65535}
    N.set(q.N,o*4);si.set(q.si,o*4);sw.set(q.sw,o*4);const t0=ti;for(let i=0;i<q.t;i+=3){const a=q.I[i],b=q.I[i+1],c=q.I[i+2];if(part==='head'&&s.hat&&!H.kid&&Math.min(q.p[a*3+1],q.p[b*3+1],q.p[c*3+1])>1.752)continue;if(is){if((fs||split)&&(is[a]===1||is[a]===2&&fs))continue;if(s.sh&&is[a]===4&&Math.max(q.p[a*3+1],q.p[b*3+1],q.p[c*3+1])<=s.sh)continue}I[ti++]=a+o;I[ti++]=b+o;I[ti++]=c+o}g.addGroup(t0,ti-t0,qi);if(part==='head')ho=o;o+=q.n});
  fingers(Q[0],p,si,sw,k);
  if(hairy)({p,N,U,si,sw,I,ti,fur}=bristle(H,s,{p,N,U,si,sw,I:I.slice(0,ti),ti,o:ho},g,L.length));
  if(hm&&FOLK.normal&&s.cut!=='bald'&&s.cut!=='buzz')({p,N,U,si,sw,I,ti,fur}=strands(H,{p,N,U,si,sw,I:I.slice(0,ti),ti,o:ho,fur},g,L.length+(fur?1:0),hm,tips));const styled=!!(hm&&FOLK.normal&&s.cut!=='bald'&&s.cut!=='buzz'&&fur);
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));if(fur)g.setAttribute('fur',new THREE.BufferAttribute(fur,2,true));g.setIndex(new THREE.BufferAttribute(ti<I.length?I.slice(0,ti):I,1));g.computeBoundingSphere();const r={geo:g,J:(Q[0].J.map(a=>a.map(v=>v*k))).map((a,i)=>H.Jh&&(i===13||i>15&&i<20||i>21)?H.Jh[i]:a),L,Q,k,hairy,styled,hm:!!hm};geos.set(key,r);return r}
// hair stands on the scalp the same way: shells from the combed shape out to the tips
function strands(H,m,g,at,hm,tips){const n0=m.p.length/3,T=[],id=new Int32Array(H.n).fill(-1),V=[];for(let i=0;i<H.t;i+=3){const a=H.I[i],b=H.I[i+1],c=H.I[i+2];if(Math.max(hm[a],hm[b],hm[c])<20)continue;for(const v of[a,b,c]){if(id[v]<0){id[v]=V.length;V.push(v)}T.push(id[v])}}
  const nv=V.length,N1=n0+nv*HS;if(!nv||N1>65000)return m;const gr=(A,k)=>{const o=new A.constructor(N1*k);o.set(A);return o},p=gr(m.p,3),N=gr(m.N,4),U=gr(m.U,2),si=gr(m.si,4),sw=gr(m.sw,4),fur=m.fur?gr(m.fur,2):new Uint8Array(N1*2),I=new Uint16Array(m.ti+T.length*HS);I.set(m.I);
  for(let k=0;k<HS;k++){const h=(k+1)/HS,f=(1-HULL)*h;for(let j=0;j<nv;j++){const v=V[j],a=m.o+v,b=n0+k*nv+j;for(let c=0;c<3;c++)p[b*3+c]=m.p[a*3+c]+tips[v*3+c]*f;for(let c=0;c<4;c++){N[b*4+c]=m.N[a*4+c];si[b*4+c]=m.si[a*4+c];sw[b*4+c]=m.sw[a*4+c]}U[b*2]=m.U[a*2];U[b*2+1]=m.U[a*2+1];fur[b*2]=h*255;fur[b*2+1]=hm[v]*smooth(.0012,.0045,Math.hypot(tips[v*3],tips[v*3+1],tips[v*3+2]))}for(let i=0;i<T.length;i++)I[m.ti+k*T.length+i]=n0+k*nv+T[i]}
  g.addGroup(m.ti,T.length*HS,at);return{p,N,U,si,sw,I,ti:I.length,fur}}
// a real beard: thin shells over the skin, each strand cut to its own length, falling a little with its weight
function bristle(H,s,m,g,at){const n0=m.p.length/3,M=new Float32Array(H.n);for(let i=0;i<H.n;i++)M[i]=beardAt(H.p[i*3],H.p[i*3+1],H.p[i*3+2],s.style||0,s.bz);const T=[],id=new Int32Array(H.n).fill(-1),V=[];for(let i=0;i<H.t;i+=3){const a=H.I[i],b=H.I[i+1],c=H.I[i+2];if(Math.max(M[a],M[b],M[c])<.12||Math.min(H.p[a*3+2],H.p[b*3+2],H.p[c*3+2])<.02)continue;for(const v of[a,b,c]){if(id[v]<0){id[v]=V.length;V.push(v)}T.push(id[v])}}
  const nv=V.length,N1=n0+nv*SHELLS;if(!nv||N1>65000)return{...m,fur:null};const p=new Float32Array(N1*3),N=new Int8Array(N1*4),U=new Float32Array(N1*2),si=new Uint8Array(N1*4),sw=new Uint8Array(N1*4),I=new Uint16Array(m.ti+T.length*SHELLS),fur=new Uint8Array(N1*2);p.set(m.p);N.set(m.N);U.set(m.U);si.set(m.si);sw.set(m.sw);I.set(m.I);
  const len=.0024+.0045*Math.max(0,s.beard-.4)+.011*(s.long||0)*(s.long>1?1.3:1);for(let k=0;k<SHELLS;k++){const h=(k+1)/SHELLS;V.forEach((v,j)=>{const a=m.o+v,b=n0+k*nv+j,y=H.p[v*3+1]-1.668,x=Math.abs(H.p[v*3]),low=smooth(-.055,-.09,y),fl=s.bf==='duck'?1+1.5*smooth(.032,.006,x)*low:s.bf&&y>-.062&&x<.05?s.bf==='walrus'?4.6:2.2:1,l=(.0026+(len-.0026)*Math.max(low,s.bf==='duck'||!s.bf?.1:.5))*Math.min(1,M[v]*1.3)*fl,nx=m.N[a*4]/127,ny=m.N[a*4+1]/127,nz=m.N[a*4+2]/127,d=h*h*l*(.35+.75*low);
      const hb=s.bf==='handle'&&y>-.062&&x<.05?smooth(.012,.034,x)*h*.026:0,sg=H.p[v*3]<0?-1:1;p[b*3]=m.p[a*3]+nx*l*h*(1-.35*low*(x>.03?1:0))+sg*hb;p[b*3+1]=m.p[a*3+1]+ny*l*h*(ny<0?1:.5)-d*(s.bf==='walrus'&&x<.05?1.8:1)+hb*h*.55;p[b*3+2]=m.p[a*3+2]+nz*l*h+d*.18*low;for(let c=0;c<4;c++){N[b*4+c]=m.N[a*4+c];si[b*4+c]=m.si[a*4+c];sw[b*4+c]=m.sw[a*4+c]}U[b*2]=m.U[a*2];U[b*2+1]=m.U[a*2+1];fur[b*2]=h*255;fur[b*2+1]=Math.min(1,M[v])*255});for(let i=0;i<T.length;i++)I[m.ti+k*T.length+i]=n0+k*nv+T[i]}
  g.addGroup(m.ti,T.length*SHELLS,at);return{p,N,U,si,sw,I,ti:I.length,fur}}
const lin=c=>{const q=new THREE.Color().setRGB(...c,THREE.SRGBColorSpace);return[q.r,q.g,q.b]};
export async function folkOf(s){const r=await build(s),K=FOLK.size,H=r.Q[1],hs=lin(H.sk),bs=lin(r.Q[0].sk),want=s.skin?C(s.skin):null,tg=(q=>{const y=q[0]*.3+q[1]*.59+q[2]*.11;return q.map(v=>+(y+(v-y)*.9).toFixed(4))})(want?[want.r,want.g,want.b]:hs),tone=[1,1,1],gone=e=>null;
  const M=await Promise.all(r.L.map(async([part,f],i)=>{const q=r.Q[i],map=await picture(f,part!=='hat'||f==='helmet'||f==='pcap'||f==='beret',f==='tassel'||f==='stick'?1:K),nor=FOLK.normal&&(part==='body'&&f!=='dress'||part==='head')?await picture(f+'_n',false,1).catch(gone):null;
    if(part==='body')return material('body',map,nor,{leg:/^(dish|dress|abaya)$/.test(f)?[7,8,11,9,10,12].map(j=>r.J[j].map(v=>+v.toFixed(4))):undefined,base:q.b**2.2,c1:s.t||'#f6f3ec',c2:s.tr||'#d9a93a',sk:bs,tg,dye:s.dye?1:0,pat:PAT[s.pat]||0,p1:s.p1,pn:s.pn,lo:r.L.some(l=>l[0]==='ft')?-1:undefined,hj:f==='abaya'?s.hj:undefined});
    if(part==='head')return material('head',map,nor,{sk:hs,tg,c1:s.bc||'#16100c',c2:H.f&&!H.kid?s.hj||s.t:undefined,beard:s.beard||0,style:s.style||0,bz:s.bz,hc:s.hcl,fill:r.hm?1:0,shave:s.shave,grey:s.grey||0,f:H.f||H.kid?1:0,k:H.kid&&!H.own?.79:1,eye:H.Jh?H.Jh[17].map(v=>+(v/(H.kid&&!H.own?.79:1)).toFixed(4)):null});
    if(part==='hat')return f==='helmet'||f==='pcap'||f==='beret'?material('plain',map,null,{base:q.b**2.2,c1:s.hc?.[0]||'#ffffff',dye:1,rough:f==='helmet'?.35:.85}):material('hat',map,null,{c1:s.hc[0],c2:s.hc[1],c3:s.hc[2]});
    if(part==='ft')return material('ft',map,null,{base:{shirt:.012,tee:.02,abaya:.02}[f]||.03,c1:s.fc,c2:s.fw||'#f2f0ea',dye:s.fc?1:0,fill:f==='tee'?1:0,rough:f==='shirt'?.42:.72});if(part==='sk')return material('sk',map,null,{sk:lin(q.sk),tg,dye:s.ft&&s.ft!=='sandal'?1:0,c1:s.sock||'#eeece6'});
    if(part==='ts')return material('plain',map,null,{c1:s.ts,dye:1,rough:.9});return material('plain',map,null,{rough:part==='kh'?.42:.6,metal:part==='kh'?.55:0})}));if(r.hairy)M.push(furMat(s,K));if(r.styled){const hv=HAIR[s.cut];M.push(furMat(s,K,{map:await picture('h_'+s.h,true,K),sl:hs[0]*.3+hs[1]*.59+hs[2]*.11,curl:hv.curl,sh:hv.sh}))}return{geo:r.geo,mat:M,J:r.J,hat:r.L.findIndex(l=>l[0]==='hat'),f:!!(H.f||r.Q[0].f)}}
/* ---------- from the game's old descriptions of clothes to these people ---------- */
const MEN=['sami','nabil','saif','jaber','faris'],SKIN=['#a87450','#8c5b3b','#b5835d','#6e452e','#c1916b'],LADY=['layla','salma','noor','jokha','asma'],hashOf=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)>>>0;return h};
const MASSAR={'#7d2b3a':['#efe6d6','#8f2430','#3d4f77'],'#1d6b63':['#e6ead9','#1d6b63','#b98a3a'],'#c9a45a':['#e9d9ae','#8a5a24','#5b6b3a'],'#2f4a7a':['#1f2f55','#d8b25a','#b9c6dc'],'#24568f':['#e8ebee','#24568f','#a33a3a'],'#1d4a63':['#dfe6e6','#1d4a63','#a8763a'],'#3a5a3a':['#e6e2cd','#3a5a3a','#a3472e'],'#3a2f6a':['#ece6ee','#4a3a86','#b0803a']};
const luma=c=>{const q=parseInt(c.slice(1),16);return((q>>16)*.3+(q>>8&255)*.59+(q&255)*.11)/255},near=(a,b)=>Math.hypot(...[1,3,5].map(i=>parseInt(a.substr(i,2),16)-parseInt(b.substr(i,2),16)));
// everybody has a tone of his own: a little lighter or darker, warmer or more olive than the family it belongs to; the player keeps the tone he chose
const own=(c,l)=>{const n=l.fm||l.id;if(!n||l.pl)return c;const r=k=>{const v=Math.sin(n*k)*43758.5453;return v-Math.floor(v)},q=C(c),h={};q.getHSL(h);return'#'+q.setHSL(h.h+(r(12.9)-.5)*.016,clamp(h.s*(.9+.2*r(7.3)),0,1),clamp(h.l*(.78+.4*r(3.1)),.02,.6)).getHexString()};
export function specOf(l){if(!l)return null;const seed=hashOf(JSON.stringify([l.robe,l.hat,l.massar,l.stitch,l.skin,l.id])),skin=l.skin||SKIN[0],si=SKIN.reduce((b,c,i)=>near(c,skin)<near(SKIN[b],skin)?i:b,0);
  if(l.kid==='g')return{b:'girl',t:l.robe,tr:l.trim||'#d9b36a',h:'reem'};
  if(l.kid)return{b:'dish',t:l.robe,h:l.kid===2?'bader':'mazin',hat:'kumma'+(seed%2||''),hc:['#f6f2e8',l.stitch||'#1f6f78','#5aa7ad'],ts:'#e9e2d2'};
  if(l.f){const trad=l.bride||l.trad;return feet({b:trad?'dress':'abaya',t:l.robe,tr:l.trim||'#c9a45a',h:l.hd||LADY[l.skin?(si+(l.face==='f1'?0:0))%5:seed%5],skin:own(skin,l),fm:l.fm,pat:l.pat,p1:l.p1,hj:l.hj},l)}
  const s={h:l.hd||MEN[si],skin:own(skin,l),fat:l.fat,mus:l.mus},st=l.beard?l.vlong?1.25:l.long?1.1:.62:0;s.beard=st;s.long=l.vlong?1.5:l.long?.8:0;s.style=l.bs==='must'?2:l.bs==='goat'?1:0;if(l.bs==='line')s.style=-1;else if(l.bs==='sunna')s.style=-2;if(BZ[l.bs]){s.bz=BZ[l.bs];s.style=3}if(PARTS[l.bs]){s.bz=PARTS[l.bs].z;s.style=3;if(PARTS[l.bs].bf)s.bf=PARTS[l.bs].bf}if(l.bs==='duck'||l.bs==='walrus'||l.bs==='handle')s.bf=l.bs;if(l.stub&&l.beard)s.beard=.3;if(l.bc)s.bc=l.bc;if(s.h==='saif'&&!l.hd&&(l.pl||l.hat==='none'))s.h='faris';s.cut=CUT[l.hair]||(l.hair in HAIR?l.hair:l.hat==='none'?'crop':'');if(l.hc2)s.hcl=l.hc2;s.hl=l.hl||1;const hs=HAIR[s.cut];s.shave=[l.beard?s.style?1:0:.95,s.cut==='bald'?1:hs?.sh?hs.sh*.72:0,hs?.sh?1:0];if(l.grey){s.bc='#bdb8ae';s.grey=1;s.beard=1.2;s.shave=[0,0,0]}
  if(l.fm)s.fm=l.fm;if(l.own){s.beard=0;s.shave=[0,0,0]}
  if(l.pants){const L=luma(l.robe),work=l.vest&&/hair|cap/.test(l.hat||''),pol=l.pants==='#6f6248';if(pol)return{...s,b:'police',t:'#b9a57c',hat:'beret',hc:['#12182c'],shave:[0,0,0],beard:0};if(l.work)return{...s,b:'cover',t:l.robe,hat:'helmet',hc:[l.capC||'#f4f4f2']};
    s.b=l.short||l.stripe||seed%2&&!/shirt/.test(l.top||'')?'tee':'shirt';s.t=L<.03?'#1b1b1d':l.robe;s.pn=l.pants;if(l.pat){s.pat=l.pat;s.p1=l.p1;s.tr=l.trim}if(l.dye)s.dye=1;if(l.sh)s.sh=.52;feet(s,l);if(l.hat==='cap'){s.h=si===3||si===1?'hadi':'omar'}return s}
  s.b='dish';s.t=l.robe;feet(s,l);if(l.pat){s.pat=l.pat;s.p1=l.p1;s.tr=l.trim}s.ts=l.tassel||(luma(l.robe)<.4?'#d9c48f':'#f4efe4');if(l.sash||l.khanjar)s.kh=1;if(l.stick)s.st=1;
  if(l.massar){s.hat='massar';s.hc=l.hc||MASSAR[l.massar]||[luma(l.massar)>.5?l.massar:'#ece4d2',l.massar,'#b98a3a']}else if(l.hat==='none'||l.hat==='hair'){}else{const c=l.stitch||'#8a4a1e';s.hat='kumma'+((hashOf(c)+seed)%2||'');s.hc=['#f7f3ea',c,'#'+C(c).lerp(C('#f3e6c8'),.45).getHexString()]}return s}
const feet=(s,l)=>{if(l.shoe){s.ft=l.shoe[0];s.fc=l.shoe[1];if(l.shoe[2])s.fw=l.shoe[2]}else if(l.sh)s.ft='sneaker';return s};
let turn=0;
// dress a walking figure as this person; until the files are here it keeps what it wears
export function dressUp(p,look,spec){if(!FOLK.on)return;loadMotion(url('motion.bin'));const s=spec||specOf(look);if(!s)return;const my=p.wearing=++turn;return folkOf(s).then(m=>{if(p.wearing!==my)return;p.become({...m,hatAt:m.hat});p.folk=s;p.old=!!(s.st||s.grey);s.f=m.f;p.hatAt=m.hat;p.hatMat=m.mat[m.hat]}).catch(e=>console.warn('folk',e.message))}
export function hatOff(p,off){if(!p.folk||p.hatAt<0||!Array.isArray(p.mesh.material))return;const want=off?NONE:p.hatMat;if(p.mesh.material[p.hatAt]!==want){p.mesh.material=p.mesh.material.slice();p.mesh.material[p.hatAt]=want}}
