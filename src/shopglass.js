// The window of a shop with the shop behind it: a room is traced in the picture itself, with goods on its shelves that suit the sign.
// No geometry and no pictures; one quad per shop. uv is in metres from the left foot of the window, the colour carries what is sold.
import * as THREE from 'three';
import {glassMat} from './textures.js';
/** row of the sign (SIGNS) -> what the room holds (20: the hall of a public building, 4): 0 shelves of goods, 1 clothes on rails, 2 a counter with a menu, 3 mirrors and chairs */
const ROOM={0:[2,0],1:[0,1],2:[1,2],3:[0,3],4:[0,4],5:[2,5],6:[0,6],7:[3,7],8:[0,8],9:[1,9],10:[2,10],13:[2,13],14:[0,14],20:[4,0]};
export const HEIGHT=2.72;
/** the colour that tells the window its room: kind of room and goods, chance of this shop, width in metres */
export function shopCode(sign,seed,w){const[k,g]=ROOM[sign]||[0,1],h=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');return'#'+h(k*16+g)+h(seed%256)+h(w*20)}
export const decode=c=>{const n=i=>parseInt(c.slice(i,i+2),16);return{room:n(1)>>4,goods:n(1)&15,seed:n(3),w:n(5)/20}};
export function shopMat(){const m=glassMat(true),base=m.onBeforeCompile,key=m.customProgramCacheKey();m.vertexColors=true;m.color.set('#59656c');m.envMapIntensity=.8;
  m.onBeforeCompile=(s,r)=>{base.call(m,s,r);s.vertexShader='varying vec2 vSh;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSh=uv;');
    const f=s.fragmentShader,a=f.lastIndexOf('{vec3 n=normalize(vWN);if(abs(n.y)<.5)'),b=f.indexOf('#include <opaque_fragment>');
    s.fragmentShader=(f.slice(0,a)+INSIDE+'\n'+f.slice(b)).replace('#include <common>','#include <common>\nvarying vec2 vSh;'+GOODS).replace('#include <color_fragment>','vec3 code=floor(pow(max(vColor,vec3(0.)),vec3(1./2.4))*1.055*255.-.055*255.+.5);code=mix(floor(vColor*12.92*255.+.5),code,step(vec3(.0031308),vColor));')};
  m.customProgramCacheKey=()=>'shop'+key;return m}
const GOODS=`
float sh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
vec3 hue3(float h){vec3 k=clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);return mix(vec3(dot(k,vec3(.3,.59,.11))),k,.52)*mix(vec3(.62,.5,.4),vec3(.9),fract(h*7.3));}
// colour of one thing on a shelf, by what the shop sells
vec3 goods(float g,float r,float q){if(g>8.5&&g<9.5||g>1.5&&g<2.5)return mix(vec3(.94,.93,.89),mix(vec3(.72,.62,.48),vec3(.45,.55,.68),step(.5,q)),step(.6,r));if(g<1.5)return mix(hue3(r)*.75+.12,vec3(.9,.88,.8),step(.72,q));if(g<3.5)return mix(vec3(.85,.62,.2),vec3(.55,.1,.12),step(.6,r))*(.75+.4*q);if(g<4.5)return mix(vec3(.8,.55,.28),vec3(.55,.32,.14),r)*(.8+.3*q);if(g<6.5)return mix(vec3(.93),mix(vec3(.2,.5,.85),vec3(.2,.65,.45),step(.5,q)),step(.45,r));if(g<8.5)return mix(vec3(.85,.55,.18),mix(vec3(.45,.2,.5),vec3(.9,.8,.55),q),step(.55,r));return mix(vec3(.35,.17,.08),vec3(.75,.5,.2),step(.6,r))*(.8+.4*q);}
// a wall of shelves: p in metres from its foot
vec3 rack(vec2 p,float g,float sd,vec3 wall){float row=floor((p.y-.25)/.42),y=(p.y-.25)/.42-row;if(row<0.||row>4.)return wall*(row<0.?.45:1.);vec3 c=wall*.5;float n=g>7.5&&g<8.5?.13:g<1.5?.2:.24,q=p.x/n,i=floor(q),x=fract(q),r=sh(vec2(i,row+sd)),h=.5+.42*sh(vec2(i+7.,row*3.+sd));
  if(y<h&&y>.07&&x>.06&&x<.94&&r>.05){c=goods(g,sh(vec2(floor(i/3.),row+sd*1.7)),r);c*=.8+.25*smoothstep(0.,.5,x)-.18*step(.88,x);if(g<6.5&&abs(y-h*.55)<.07)c=mix(c,vec3(.95),.55);if(g>7.5&&g<8.5&&y>h*.8)c=vec3(.75,.6,.25);}
  return y<.07?vec3(.62,.5,.36):c;}
vec3 rail(vec2 p,float g,float sd){vec3 w=vec3(.72,.66,.58);if(p.y>1.95&&p.y<2.)return vec3(.75);if(p.y>.62&&p.y<1.95){float q=p.x/.12,i=floor(q),x=fract(q),r=sh(vec2(i,sd)),l=.7+.25*sh(vec2(floor(i/6.),sd));if(p.y>.62+l*.25&&r>.06){vec3 c=g<2.5?mix(vec3(.94,.93,.89),mix(vec3(.72,.62,.48),vec3(.5,.55,.62),step(.5,r)),step(.68,sh(vec2(floor(i/4.),sd+3.)))):mix(hue3(r)*.5+.25,vec3(.93),step(.45,r));return c*(.62+.4*sin(x*3.14159));}}return w*(p.y<.12?.5:1.);}
vec3 menu(vec2 p,float w,float g,float sd){vec3 c=g>12.5?vec3(.55,.72,.78):g>9.5?vec3(.3,.2,.14):vec3(.62,.3,.18);vec2 t=fract(p/vec2(.15,.15));c*=.86+.14*step(.05,t.x)*step(.05,t.y);if(p.y>1.45&&p.y<2.25&&abs(p.x-w*.5)<w*.36){vec2 q=vec2((p.x-w*.14)/(w*.24),(p.y-1.45)/.8);vec2 f=fract(q);c=vec3(.07,.08,.09);if(f.x>.05&&f.x<.95){float l=floor(f.y*7.);if(fract(f.y*7.)<.42&&f.x<.55+.35*sh(vec2(l,floor(q.x)+sd)))c=l>5.5?vec3(.95,.7,.25):vec3(.85);}}return c;}
// the hall of a public building: a wall of wood in the middle, doors, pictures, a plant
vec3 hall(vec2 p,float w,float sd){vec3 c=vec3(.83,.81,.77);float x=p.x-w*.5;if(abs(x)<w*.27){c=mix(vec3(.45,.29,.17),vec3(.52,.35,.21),step(.5,fract(p.x/.32)))*(.82+.18*step(.04,fract(p.x/.16)));if(abs(x)<.9&&p.y>1.5&&p.y<2.05)c=mix(vec3(.12,.36,.34),vec3(.86,.72,.42),step(abs(p.y-1.775),.215)*step(abs(x),.84)*(1.-step(abs(p.y-1.775),.2)*step(abs(x),.825)));}
 else{float q=abs(x)-w*.27,k=mod(q,2.6)-1.3;if(abs(k)<.46&&p.y<2.08)c=abs(k)>.41||p.y>2.03?vec3(.3,.2,.13):vec3(.62,.43,.27);else if(abs(k)>.75&&p.y>1.25&&p.y<1.85&&abs(abs(k)-1.02)<.24)c=mix(vec3(.2,.42,.5),vec3(.75,.6,.35),smoothstep(1.3,1.8,p.y));}
 if(p.y<.1)c=vec3(.35,.3,.26);return c;}
vec3 chairs(vec2 p,float sd){vec3 c=vec3(.82,.8,.76);float x=mod(p.x,1.35)-.675;if(p.y>1.05&&p.y<2.1&&abs(x)<.42)c=abs(x)>.38||p.y<1.09||p.y>2.06?vec3(.95,.85,.6):vec3(.52,.6,.64)+.12*smoothstep(.1,.0,abs(x+p.y*.4-.6));if(p.y<1.02&&p.y>.96)c=vec3(.3,.2,.14);if(p.y<1.35&&p.y>.5&&abs(x)<.25)c=vec3(.13,.13,.15)+.08*step(1.15,p.y);if(p.y<.5&&abs(x)<.06)c=vec3(.7);return c;}
`;
const INSIDE=`{vec3 n=normalize(vWN),tg=normalize(vec3(n.z,0.,-n.x)),vd=normalize(vW-cameraPosition);vec3 d=vec3(dot(vd,tg)+1e-5,vd.y+1.3e-5,max(-dot(vd,n),.05));
float room=floor(code.r/16.),g=code.r-room*16.,sd=code.g,w=max(code.b/20.,1.);vec3 o=vec3(vSh,0.);float dep=3.6,H=${HEIGHT.toFixed(2)};vec3 iv=1./d;
float tx=((d.x>0.?w:0.)-o.x)*iv.x,ty=((d.y>0.?H:0.)-o.y)*iv.y,tz=dep*iv.z,tt=min(tx,min(ty,tz));vec3 p=o+d*tt,c;vec3 wall=mix(vec3(.86,.82,.74),vec3(.7,.78,.8),step(.6,fract(sd*.37)));
if(tt==tz)c=room<.5?rack(p.xy,g,sd,wall):room<1.5?rail(p.xy,g,sd):room<2.5?menu(p.xy,w,g,sd):room<3.5?chairs(p.xy,sd):hall(p.xy,w,sd);
else if(tt==tx){vec2 q=vec2(p.z+(d.x>0.?9.:0.),p.y);c=(room<.5?rack(q,g,sd+5.,wall):room<1.5?rail(q,g,sd+5.):room>2.5?wall*(q.y<1.?.88:1.):wall*(q.y<1.1?.7:1.))*.8;}
else if(d.y>0.){c=wall*.9;vec2 q=vec2(mod(p.x,1.6)-.8,mod(p.z,1.2)-.6);if(abs(q.x)<.55&&abs(q.y)<.09)c=vec3(2.6);}
else{vec2 q=floor(p.xz/.5);c=mix(vec3(.6,.56,.5),vec3(.5,.47,.42),mod(q.x+q.y,2.));vec2 e=fract(p.xz/.5);c*=.8+.2*step(.03,e.x)*step(.03,e.y);}
// the counter, and in the shops with shelves an island of goods in the middle
{bool isl=room<.5||room>.5&&room<1.5;float Z=isl?1.7:2.3,h=isl?.92:1.02,m=isl?w*.24:room>3.5?w*.33:w*.1;float t=Z*iv.z;vec3 q=o+d*t;bool inn=q.x>m&&q.x<w-m;if((room<2.5||room>3.5)&&t<tt){if(inn&&q.y<h){c=isl?rack(vec2(q.x,q.y+.05),g,sd+11.,wall*.8):mix(vec3(.42,.26,.15),vec3(.8,.78,.74),step(12.5,g))*(.8+.2*step(.04,fract(q.x/.45)));p=q;if(q.y>h-.05)c=vec3(.85,.82,.76);}
else if(d.y<0.){float t2=(h-o.y)*iv.y;vec3 r=o+d*t2;if(t2>0.&&t2<tt&&r.x>m&&r.x<w-m&&r.z>Z&&r.z<Z+.6){c=vec3(.88,.85,.8);if(sh(floor(r.xz/.22)+sd)>.55&&length(fract(r.xz/.22)-.5)<.33)c=room<.5||g>12.5?goods(g>12.5?6.:g,sh(floor(r.xz/.22)),.5):vec3(.95,.93,.9);p=r;}}}}
c*=1.-p.z*.1;c=mix(c,wall*.62,.75*smoothstep(45.,120.,length(vViewPosition)));vec3 lamp=mix(vec3(1.,.86,.66),vec3(.93,.97,1.),step(.55,fract(sd*.271)));float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);
outgoingLight=outgoingLight*mix(1.,.55,1.-uNight)+c*lamp*mix(.44,.58,fract(sd*.61803))*(1.-uNight*.4)*(1.-fr)+c*lamp*uRoom*.6*(1.-fr);}
`;
