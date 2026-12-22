// Car bodies built from a side profile and a plan outline: shell with real wheel arches, a greenhouse whose
// pillars and windows are separate panels, and drawn detail (seams, lamps, grilles, plates) in one texture per type.
// Every design is the game's own; none copies a maker's grille, badge or name.
import * as THREE from 'three';
import {Geo,smoothN} from './geo.js';
import {lerp,smooth,clamp,TAU} from './util.js';
const TRIM='#17191b',CHROME='#c9ced1',BLACK='#0c0d0f';
export function carbody(t){
  const paint=new Geo,glass=new Geo,det=new Geo,front=new Geo,rear=new Geo,decal=new Geo,{L,W,wr,zf,zr}=t,h=L/2,hw=W/2,box=!!t.boxy;
  const rc=t.rc??(box?.2:.42),rx=t.rx??(box?.13:.34),nr=t.nr??(box?.09:.2),tr=t.tr??(box?.05:.12),R=wr+(t.arch??(box?.1:.055)),sill=t.sill;
  const top=z=>{let y;if(z>=t.A)y=lerp(t.nose,t.hood,Math.pow((h-z)/(h-t.A),box?.45:.62));else if(z>t.D)y=lerp(t.beltR??t.belt,t.hood,(z-t.D)/(t.A-t.D));else y=lerp(t.tail??t.deck,t.beltR??t.belt,Math.pow(clamp((z+h)/(t.D+h||1),0,1),.8));
    let d=(z-(h-nr))/nr;if(d>0)y-=(box?.05:.13)*(1-Math.sqrt(Math.max(0,1-d*d)));d=(-z-(h-tr))/tr;if(d>0)y-=(box?.03:.07)*(1-Math.sqrt(Math.max(0,1-d*d)));return y};
  const w0=z=>hw*(1-(box?.02:.045)*Math.pow(Math.abs(z)/h,3)),half=z=>{const d=(Math.abs(z)-(h-rc))/rc;return w0(z)-(d>0?rx*(1-Math.sqrt(Math.max(0,1-d*d))):0)};
  const low=z=>{let y=sill+(z>0?t.apF??.02:t.apR??.06)*smooth(h-.6,h,Math.abs(z));for(const c of[zf,zr]){const d=Math.abs(z-c);if(d<R)y=Math.max(y,wr+Math.sqrt(R*R-d*d))}return y};
  const crown=box?.018:.04,sh=t.sh??(box?.12:.17);
  const sec=z=>{const w=half(z),T=top(z),b=Math.min(low(z),T-.06),g=y=>Math.max(b+.003,y),ar=Math.max(...[zf,zr].map(c=>1-smooth(R*.85,R*1.5,Math.abs(z-c))))*(t.fl??(box?.012:.028)),H=T-sill;
    return[[w-.055+ar*.8,b],[w-.018+ar,g(sill+H*.16)],[w-.014+ar,g(sill+H*.36)],[w-.004+ar*.9,g(sill+H*.56)],[w+ar*.6,g(T-sh-.012)],[w-.008+ar*.4,g(T-sh+.012)],[w-(box?.014:.035),g(T-.05)],[w-(box?.03:.07),g(T-.012)],[w-(box?.075:.16),T+.004],[w*.62,T+crown*.62],[w*.3,T+crown*.92],[0,T+crown]].map(([x,y])=>[x,y,z])};
  const zs=new Set;for(let i=0;i<=46;i++)zs.add(lerp(-h+rc,h-rc,i/46));for(let i=0;i<=12;i++){const s=rc*Math.sin(i/12*Math.PI/2);zs.add(h-rc+s);zs.add(-h+rc-s)}for(let i=0;i<=6;i++){zs.add(h-nr+nr*Math.sin(i/6*Math.PI/2));zs.add(-h+tr-tr*Math.sin(i/6*Math.PI/2))}for(const c of[zf,zr])for(let i=0;i<=18;i++)zs.add(c+R*Math.cos(Math.PI*i/18));for(const c of[zf,zr]){zs.add(c-R-.002);zs.add(c+R+.002)}for(const v of[t.A,t.D])zs.add(v);
  const Z=[...zs].sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>1e-4),rows=Z.map(sec),N=rows[0].length,m=p=>[-p[0],p[1],p[2]],bed0=t.bed?t.D-.06:0,bed1=-h+.09;
  for(let i=0;i+1<rows.length;i++)for(let j=0;j+1<N;j++){if(t.bed&&j>=8&&Z[i]>=bed1-.01&&Z[i+1]<=bed0+.01)continue;const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1];if(Math.abs(a[1]-d[1])+Math.abs(b[1]-c[1])<1e-4&&Math.abs(a[0]-d[0])<1e-4)continue;paint.quad(b,a,d,c,'#fff');paint.quad(m(a),m(b),m(c),m(d),'#fff')}
  for(const[r,s]of[[rows[0],-1],[rows.at(-1),1]])for(let j=0;j+1<N;j++){const q=[m(r[j]),r[j],r[j+1],m(r[j+1])];paint.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'#fff')}
  smoothN(paint,box?.86:.8);
  /* wheel wells and floor */
  for(const c of[zf,zr])for(let i=0;i<14;i++){const a=Math.PI*i/14,b=Math.PI*(i+1)/14,p=(q,x)=>[x,wr+Math.sin(q)*R,c+Math.cos(q)*R];for(const s of[1,-1]){const x0=s*(half(c)-.03),x1=s*(hw-.52),q=[p(a,x0),p(b,x0),p(b,x1),p(a,x1)];s>0?det.quad(q[3],q[2],q[1],q[0],'#0a0b0c'):det.quad(...q,'#0a0b0c')}}
  det.box(0,sill+.02,(zf+zr)/2,W*.84,.3,zf-zr-R*2,BLACK);det.box(0,sill+.04,0,W*.44,.34,L*.88,BLACK);
  if(t.bed){const w=hw-.075,y0=t.belt-.46,y1=t.deck+.004,zA=bed0,zB=bed1;det.quad([-w,y0,zA],[w,y0,zA],[w,y0,zB],[-w,y0,zB],'#26282a');det.quad([-w,y0,zB],[w,y0,zB],[w,y0,zA],[-w,y0,zA],'#26282a');for(const s of[1,-1]){const a=[s*w,y0,zA],b=[s*w,y0,zB],c=[s*w,y1,zB],d=[s*w,y1,zA];s>0?det.quad(b,a,d,c,'#1c1e20'):det.quad(a,b,c,d,'#1c1e20')}det.quad([w,y0,zA],[-w,y0,zA],[-w,y1,zA],[w,y1,zA],'#1c1e20');det.quad([-w,y0,zB],[w,y0,zB],[w,y1,zB],[-w,y1,zB],'#1c1e20');for(let i=-5;i<=5;i++)det.box(i*w/6,y0,(zA+zB)/2,.04,.02,zA-zB,'#1c1e20')}
  /* greenhouse */
  const by=z=>top(clamp(z,-h+tr,h-nr))-.004,bw=hw-(t.tum??(box?.03:.085)),rw=t.rw??hw*(box?.88:.68),ry=t.roof,rcv=box?.03:.055,X=v=>lerp(bw,rw,Math.pow(v,box?1:1.25)),yv=(z,v)=>lerp(by(z),ry,v);
  const pt=(s,zb,zt,v,o=0)=>[s*(X(v)+o),yv(zb,v),lerp(zb,zt,v)];
  const band=(G,l0,l1,v0,v1,o,col,n=4)=>{for(let i=0;i<n;i++){const a=lerp(v0,v1,i/n),b=lerp(v0,v1,(i+1)/n);for(const s of[1,-1]){const q=[pt(s,...l0,a,o),pt(s,...l1,a,o),pt(s,...l1,b,o),pt(s,...l0,b,o)];s>0?G.quad(...q,col):G.quad(q[1],q[0],q[3],q[2],col)}}};
  const pc=t.pillar||'#fff',PG=pc==='#fff'?paint:det,top1=.9,L0=[t.A,t.B],LE=[t.D,t.C];let pr=L0;const segs=t.win;
  band(PG,L0,LE,top1,1,0,pc,2);band(det,L0,LE,0,.035,.004,t.lux||t.chrome?CHROME:TRIM,1);
  segs.forEach(([a,b,c,d],i)=>{band(i&&!t.paintB?det:PG,pr,[a,b],.03,top1,0,i&&!t.paintB?'#0e1011':pc);band(glass,[a,b],[c,d],.035,top1,-.014,'#fff');for(const s of[1,-1]){const P=(q,v)=>pt(s,...q,v,-.002);det.beam(P([a,b],.035),P([a,b],top1),.022,TRIM);det.beam(P([c,d],.035),P([c,d],top1),.022,TRIM);det.beam(P([a,b],top1),P([c,d],top1),.018,t.lux||t.chrome?CHROME:TRIM)}pr=[c,d]});band(PG,pr,LE,.03,top1,0,pc);
  const us=[-1,-.94,-.7,-.45,-.2,0,.2,.45,.7,.94,1],vs=[0,.08,.3,.55,.78,.94,1],scr=(zb,zt,bg,f)=>{const P=(u,v)=>[u*X(v),yv(zb,v)+rcv*(1-u*u)*v-.004,lerp(zb,zt,v)+bg*(1-u*u)*(1-.35*v)];for(let i=0;i+1<us.length;i++)for(let j=0;j+1<vs.length;j++){const e=i===0||i===us.length-2||j===0||j===vs.length-2,q=[P(us[i],vs[j]),P(us[i+1],vs[j]),P(us[i+1],vs[j+1]),P(us[i],vs[j+1])];(e?det:glass).quad(...(f?q:[q[1],q[0],q[3],q[2]]),e?'#0b0c0d':'#fff')}return u=>P(u,1)};
  const wb0=box?.05:.13,fr=scr(t.A,t.B,wb0,1),bk=scr(t.D,t.C,box?-.02:-.09,0),RG=t.soft?det:t.blackRoof?det:paint,rcol=t.soft?'#23211f':t.blackRoof?'#101214':'#fff',nz=9;
  for(let i=0;i<us.length-1;i++)for(let j=0;j<nz;j++){const P=(u,k)=>{const a=fr(u),b=bk(u),q=k/nz;return[a[0],lerp(a[1],b[1],q)+(box?.012:.03)*(1-(q*2-1)**2),lerp(a[2],b[2],q)]};RG.quad(P(us[i],j),P(us[i+1],j),P(us[i+1],j+1),P(us[i],j+1),rcol)}
  smoothN(glass,.7);
  /* panels that follow the nose or the tail */
  const xAt=(z,y)=>{const r=sec(z);for(let i=0;i+1<8;i++)if(y>=r[i][1]&&y<=r[i+1][1])return lerp(r[i][0],r[i+1][0],(y-r[i][1])/Math.max(1e-5,r[i+1][1]-r[i][1]));return y<r[0][1]?r[0][0]:r[6][0]},outline=f=>{const o=[];for(let i=1;i<=12;i++)o.push(h-rc+rc*Math.sin(i/12*Math.PI/2));for(let i=1;i<=6;i++)o.push(h-nr+nr*Math.sin(i/6*Math.PI/2));o.sort((a,b)=>a-b);return o.filter((z,i)=>!i||z-o[i-1]>1e-4).map(z=>[half(z),f*z])},len=o=>{let s=0;const c=[0];for(let i=1;i<o.length;i++){s+=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);c.push(s)}return[c,s+o.at(-1)[0]]};
  const OF=outline(1),OR=outline(-1),LF=len(OF),LR=len(OR); // u: 0 at the centre, 1 at the outer end of the wrap
  const at=(f,u,y,o)=>{const O=f>0?OF:OR,[c,tot]=f>0?LF:LR,s=Math.sign(u)||1,d=tot*(1-Math.abs(u));let z,x;if(d>=c.at(-1)){z=f*h;x=tot-d;return[s*x,y,z+f*o]}let i=0;while(i<c.length-2&&c[i+1]<d)i++;const k=(d-c[i])/(c[i+1]-c[i]);z=lerp(O[i][1],O[i+1][1],k);const nx=Math.abs(O[i+1][1]-O[i][1]),nz=Math.abs(O[i+1][0]-O[i][0]),l=Math.hypot(nx,nz)||1;x=xAt(Math.abs(z)*Math.sign(z),y);return[s*(x+o*nx/l),y,z+f*o*nz/l]};
  const patch=(G,f,u0,u1,y0,y1,o,col,uv)=>{const[cc,tt]=f>0?LF:LR,lo=Math.min(u0,u1),hi=Math.max(u0,u1),us=[lo,hi];for(const c of cc){const u=1-c/tt;for(const v of[u,-u])if(v>lo+1e-3&&v<hi-1e-3)us.push(v)}us.sort((a,b)=>a-b);const nv=Math.max(1,Math.ceil((y1-y0)/.07));for(let i=0;i+1<us.length;i++)for(let k=0;k<nv;k++){const a=us[i],b=us[i+1],v0=k/nv,v1=(k+1)/nv,Y0=lerp(y0,y1,v0),Y1=lerp(y0,y1,v1),q=[at(f,a,Y0,o),at(f,b,Y0,o),at(f,b,Y1,o),at(f,a,Y1,o)],U=x=>(f>0?.25+x*.25:.75-x*.25),w=uv?[U(a),v0*.5,U(b),v1*.5]:undefined;f>0?G.quad(...q,col,undefined,w):G.quad(q[1],q[0],q[3],q[2],col,undefined,w&&[w[2],w[1],w[0],w[3]])}};
  const yF0=Math.max(sill+(t.apF??.02)+.005,.05),yF1=t.nose-(box?.075:.15),yR0=sill+(t.apR??.06)+.005,yR1=(t.tail??t.deck)-(box?.05:.09);patch(decal,1,-1,1,yF0,yF1,.01,'#fff',1);patch(decal,-1,-1,1,yR0,yR1,.01,'#fff',1);
  const F=t.face,HF=yF1-yF0,HR=yR1-yR0,fy=v=>yF0+v*HF,ryy=v=>yR0+v*HR;
  for(const s of[-1,1]){const[a,b,c,d]=F.drl;patch(front,1,s*a,s*b,fy(c),fy(d),.016,'#fff',0);const[e,g,i,j]=F.tl;patch(rear,-1,s*e,s*g,ryy(i),ryy(j),.016,'#fff',0)}
  if(F.bar)patch(rear,-1,-F.tl[0],F.tl[0],ryy(F.tl[3])-.02,ryy(F.tl[3]),.015,'#fff',0);
  /* fittings */
  const blob=(G,x,y,z,a,b,c,col)=>{const S=10,Q=6,p=(i,j)=>{const u=TAU*i/S,v=Math.PI*(j/Q-.5),e=q=>Math.sign(q)*Math.pow(Math.abs(q),.62);return[x+a*e(Math.cos(v))*e(Math.sin(u)),y+b*e(Math.sin(v)),z+c*e(Math.cos(v))*e(Math.cos(u))]};for(let i=0;i<S;i++)for(let j=0;j<Q;j++)G.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),col)};
  const mz=t.A-(t.mir??.34),my=by(mz)+.1;for(const s of[-1,1]){det.beam([s*(bw-.02),my-.07,mz],[s*(hw+.05),my-.03,mz],.035,TRIM);blob(t.darkMir?det:paint,s*(hw+.1),my+.02,mz,.105,box?.1:.075,.07,t.darkMir?TRIM:'#fff');det.quad(...(s>0?[[hw+.19,my-.04,mz-.073],[hw+.02,my-.04,mz-.073],[hw+.02,my+.08,mz-.073],[hw+.19,my+.08,mz-.073]]:[[-hw-.02,my-.04,mz-.073],[-hw-.19,my-.04,mz-.073],[-hw-.19,my+.08,mz-.073],[-hw-.02,my+.08,mz-.073]]),'#8fa0a8');
    for(const z of t.hand){const y=by(z)-(box?.13:.15);det.beam([s*(xAt(z,y)+.022),y,z+.085],[s*(xAt(z,y)+.022),y,z-.085],.024,box&&!t.lux?TRIM:t.lux||t.chrome?CHROME:'#3a3d40')}
    if(!t.noex)det.beam([s*hw*(t.exh??.55),sill+.07,-h+.3],[s*hw*(t.exh??.55),sill+.07,-h+.03],t.mod?.1:.06,t.mod?'#dfe3e5':CHROME);
    det.beam([s*.06-.28,by(t.A)+.035,t.A+wb0*.95],[s*.06+.28,by(t.A)+.05,t.A+wb0*.8],.014,BLACK);
    if(t.rails){det.beam([s*rw*.9,ry+.075,t.B-.12],[s*rw*.9,ry+.075,t.C+.12],.035,t.lux?CHROME:TRIM);for(const z of[t.B-.14,(t.B+t.C)/2,t.C+.14])det.beam([s*rw*.9,ry-.01,z],[s*rw*.9,ry+.075,z],.03,TRIM)}
    if(t.flare)for(const c of[zf,zr])flare(det,s,xAt(c,wr+R+.05),wr,c,R-.012,t.flare);
    if(t.board){det.box(s*(hw+.02),sill+.02,(zf+zr)/2,.2,.045,zf-zr-R*2-.1,TRIM);det.box(s*(hw+.02),sill+.066,(zf+zr)/2,.17,.006,zf-zr-R*2-.2,'#8d9296')}
    if(t.hinge)for(const z of t.hinge)for(const y of[.3,.62])det.box(s*(hw-.004),lerp(sill,by(z),y),z,.03,.05,.09,'#0f1011')}
  if(t.steel){for(const f of[1,-1]){const z=f*(h+.1),w=W*(t.steel>1?.82:.98);det.box(0,sill+.12,z,w,.19,.18,'#1c1e20');det.box(0,sill+.31,z-f*.02,w*.94,.02,.16,'#33363a');for(const s of[-1,1]){det.beam([s*.42,sill+.2,z+f*.08],[s*.42,sill+.2,z+f*.15],.06,'#b3271e');if(f>0)det.lathe(0,0,[],3,TRIM)}}
    if(t.steel>1){det.box(0,sill+.17,h+.2,.42,.1,.1,'#6c7175');det.beam([-.5,sill+.31,h+.13],[-.42,sill+.62,h+.1],.05,'#1c1e20');det.beam([.5,sill+.31,h+.13],[.42,sill+.62,h+.1],.05,'#1c1e20');det.beam([-.42,sill+.62,h+.1],[.42,sill+.62,h+.1],.05,'#1c1e20')}}
  if(t.spare)spare(det,t.sill+.62,-h-(t.steel?.16:.12),wr*.9);
  if(t.wing){const y=(t.tail??t.deck);paint.box(0,y+.24,-h+.2,W*.86,.03,.3,'#fff');for(const s of[-1,1]){det.box(s*W*.43,y+.16,-h+.2,.025,.17,.34,TRIM);det.box(s*.5,y-.03,-h+.24,.045,.28,.12,TRIM)}}
  if(t.lip)det.box(0,(t.tail??t.deck)+.012,-h+.13,W*.74,.03,.13,TRIM);
  if(t.kit){for(const s of[-1,1]){det.box(s*(hw-.005),sill-.05,(zf+zr)/2,.05,.12,zf-zr-R*2-.04,BLACK)}det.box(0,sill-.03,h-.08,W*.66,.025,.24,BLACK);for(let i=-2;i<=2;i++)det.box(i*.18,sill-.03,-h+.06,.02,.14,.26,BLACK)}
  if(t.snork){det.beam([hw-.02,by(t.A)+.0,t.A+.25],[hw+.01,by(t.A)+.05,t.A-.02],.075,TRIM);det.beam([hw+.01,by(t.A)+.05,t.A-.02],[rw+.05,ry+.06,t.B+.02],.075,TRIM);det.box(rw+.05,ry+.03,t.B+.05,.1,.16,.12,TRIM)}
  if(t.lbar){det.box(0,ry+.07,t.B+.02,rw*1.7,.085,.07,TRIM);front.quad([-rw*.82,ry+.085,t.B+.06],[rw*.82,ry+.085,t.B+.06],[rw*.82,ry+.142,t.B+.06],[-rw*.82,ry+.142,t.B+.06],'#fff')}
  if(t.rack){const a=t.B-.3,b=t.C+.1;for(const x of[-1,-.5,0,.5,1])det.beam([x*rw*.92,ry+.13,a],[x*rw*.92,ry+.13,b],.03,TRIM);for(let i=0;i<=4;i++)det.beam([-rw*.92,ry+.13,lerp(a,b,i/4)],[rw*.92,ry+.13,lerp(a,b,i/4)],.03,TRIM);for(const s of[-1,1])for(const z of[a,b])det.beam([s*rw*.9,ry,z],[s*rw*.92,ry+.22,z],.03,TRIM);det.box(-.3,ry+.15,b+.35,.34,.34,.16,'#6b7440');det.box(.12,ry+.15,b+.35,.34,.34,.16,'#6b7440');det.box(.3,ry+.15,a-.5,.5,.16,.7,'#8a6f47')}
  if(t.taxi){det.box(0,ry+.05,(t.B+t.C)/2+.3,.62,.17,.2,'#f0791a')}
  if(t.bar)det.box(0,ry+.035,t.barZ??(t.B-.18),1.2,.05,.3,TRIM);
  /* one drawing per type: lower half nose and tail, upper half side and top shading */
  const uvP=G=>{for(let i=0;i<G.p.length;i+=9){let x=0,y=0;for(let k=0;k<9;k+=3){x+=Math.abs(G.n[i+k]);y+=G.n[i+k+1]}const side=x/3>.5,up=y/3>.6;for(let k=0;k<3;k++){const X=G.p[i+k*3],Y=G.p[i+k*3+1],Q=G.p[i+k*3+2],j=(i/3+k)*2;if(side){G.u[j]=clamp((h-Q)/L,.002,.998);G.u[j+1]=.5+clamp(Y/2.4,.002,.99)*.25}else if(up){G.u[j]=clamp((h-Q)/L,.002,.998);G.u[j+1]=.755+clamp(X/W+.5,.01,.99)*.24}else{G.u[j]=.5;G.u[j+1]=.7495}}}};uvP(paint);
  return{paint,glass,det,front,rear,decal,tex:drawing(t,{sill,by,top,R,h,yF0,yF1,yR0,yR1})}}
function flare(G,s,x,y,z,R,[w,d]){const n=26,P=(a,r,X)=>[s*X,Math.max(.18,y+Math.sin(a)*r),z+Math.cos(a)*r];for(let i=0;i<n;i++){const a=-.18+(Math.PI+.36)*i/n,b=-.18+(Math.PI+.36)*(i+1)/n,o=[[R,x-.03],[R,x+d],[R+w*.75,x+d*.9],[R+w,x-.03]];for(let k=0;k<3;k++){const q=[P(a,...o[k]),P(b,...o[k]),P(b,...o[k+1]),P(a,...o[k+1])];s>0?G.quad(q[0],q[1],q[2],q[3],'#1b1d1f'):G.quad(q[1],q[0],q[3],q[2],'#1b1d1f')}}}
function spare(G,y,z,r){const n=22;for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,p=(t,R,Z)=>[-Math.cos(t)*R,y+Math.sin(t)*R,Z];G.tri([0,y,z-.12],p(a,r*.58,z-.1),p(b,r*.58,z-.1),i%4<2?'#b9bec1':'#7f8589');G.quad(p(b,r*.58,z-.1),p(a,r*.58,z-.1),p(a,r*.95,z-.13),p(b,r*.95,z-.13),TRIM);G.quad(p(b,r*.95,z-.13),p(a,r*.95,z-.13),p(a,r,z+.1),p(b,r,z+.1),'#0f1012')}}

/* ---------- drawn detail ---------- */
function drawing(t,d){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),{h}=d,F=t.face,seed=[...t.id].reduce((a,v)=>a*31+v.charCodeAt(0)>>>0,7);
  g.fillStyle='#fff';g.fillRect(0,0,1024,512);
  const L=t.L,sx=z=>(h-z)/L*1024,sy=y=>512-y/2.4*256,tx=sx,ty=x=>(1-(.755+(x/t.W+.5)*.24))*1024;
  g.save();g.beginPath();g.rect(0,258,1024,254);g.clip();
  let q=g.createLinearGradient(0,sy(d.sill+.45),0,sy(d.sill));q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=q;g.fillRect(0,sy(d.sill+.45),1024,260);
  if(t.clad){g.fillStyle='#202224';g.fillRect(0,sy(d.sill+t.clad),1024,200);for(const z of[t.zf,t.zr]){g.beginPath();g.ellipse(sx(z),sy(t.wr),(d.R+.075)/L*1024,(d.R+.075)/2.4*256,0,0,7);g.fill()}}
  for(const z of[t.zf,t.zr]){g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=3;g.beginPath();g.ellipse(sx(z),sy(t.wr),(d.R+.012)/L*1024,(d.R+.012)/2.4*256,0,0,7);g.stroke()}
  const seam=(pts,w=2.6)=>{g.lineJoin='round';for(const[o,s]of[[1.6,'rgba(255,255,255,.55)'],[0,'rgba(0,0,0,.82)']]){g.strokeStyle=s;g.lineWidth=o?1.4:w;g.beginPath();pts.forEach(([z,y],i)=>i?g.lineTo(sx(z)+o,sy(y)):g.moveTo(sx(z)+o,sy(y)));g.stroke()}};
  const bot=d.sill+(t.clad?t.clad*.5:.1);for(const[z0,z1]of t.doors){const near=z1-(t.zr+d.R),cut=near<.12;seam([[z0,d.by(z0)],[z0+.02,bot+.1],[z0-.04,bot],[cut?t.zr+d.R+.1:z1+.04,bot],...(cut?[[t.zr+d.R+.04,bot+.12],[t.zr+d.R*.72+.03,t.wr+d.R*.76],[z1,t.wr+d.R+.02]]:[[z1,bot+.1]]),[z1,d.by(z1)]])}
  seam([[t.A+.02,d.by(t.A)],[t.zf-d.R*.2,d.top(t.zf)-.02]],2);{const y=d.sill+(d.by(0)-d.sill)*.86-.05;q=g.createLinearGradient(0,sy(y+.02),0,sy(y-.1));q.addColorStop(0,'rgba(0,0,0,.26)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(sx(h-.3),sy(y+.02),(L-.6)/L*1024,sy(y-.1)-sy(y+.02));g.strokeStyle='rgba(255,255,255,.7)'}
  g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.strokeRect(sx(t.zr-.05)-12,sy(t.wr+d.R+.24),20,15);
  if(t.stripe){g.fillStyle=t.stripe[0];const y=t.stripe[1];g.fillRect(0,sy(y+t.stripe[2]),1024,sy(y)-sy(y+t.stripe[2]));if(t.stripe[3]){g.fillStyle=t.stripe[3];g.fillRect(0,sy(y+t.stripe[2]+.06),1024,5)}}
  if(t.word){g.fillStyle=t.word[1];g.font=`700 ${t.word[4]||34}px "Readex Pro",Tahoma,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t.word[0],sx(t.word[2]??0),sy(t.word[3]??1.1))}
  g.restore();
  /* bonnet and boot from above */
  g.save();g.beginPath();g.rect(0,0,1024,252);g.clip();const ln=(P,w=2.4,s='rgba(0,0,0,.78)')=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();P.forEach(([z,x],i)=>i?g.lineTo(tx(z),ty(x)):g.moveTo(tx(z),ty(x)));g.stroke()},w=t.W/2;
  for(const s of[-1,1]){ln([[t.A+.02,s*w*.86],[h-.3,s*w*.8],[h-.1,s*w*.66]]);ln([[t.A+.1,s*w*.46],[h-.18,s*w*.36]],5,'rgba(0,0,0,.13)');if(!t.bed&&t.D>-h+.25)ln([[t.D-.1,s*w*.74],[-h+.02,s*w*.7]])}ln([[h-.1,-w*.66],[h-.1,w*.66]]);if(t.vent)for(const s of[-1,1])for(let i=0;i<4;i++)ln([[t.A+.5+i*.07,s*w*.2],[t.A+.5+i*.07,s*w*.44]],4);
  g.fillStyle='rgba(8,9,10,.92)';g.fillRect(tx(t.A+(t.boxy?.07:.15)),0,(t.boxy?.09:.2)/L*1024,252);if(t.hoodC){g.fillStyle=t.hoodC;g.fillRect(tx(h-.02),ty(w*.62),tx(t.A+.16)-tx(h-.02),ty(-w*.62)-ty(w*.62))}g.restore();
  /* nose: x 0..512, tail: x 512..1024, both y 512..1024 */
  const HF=d.yF1-d.yF0,HR=d.yR1-d.yR0;g.clearRect(0,512,1024,512);
  const pane=(ox,fn)=>{for(const s of[1,-1]){g.save();g.beginPath();g.rect(ox,512,512,512);g.clip();g.translate(ox+256,1024);g.scale(s,1);fn((u,v)=>[u*256,-v*512]);g.restore()}},poly=(P,M,r=0)=>{g.beginPath();P.forEach((p,i)=>{const a=M(...p);i?g.lineTo(...a):g.moveTo(...a)});g.closePath()},lamp=(P,M,cols,rim='#0b0c0d')=>{poly(P,M);const y=P.map(p=>M(...p)[1]),gr=g.createLinearGradient(0,Math.min(...y),0,Math.max(...y));cols.forEach((c2,i)=>gr.addColorStop(i/(cols.length-1),c2));g.fillStyle=gr;g.fill();g.strokeStyle=rim;g.lineWidth=7;g.stroke()},disc=(M,u,v,r,k,cols)=>{const[x,y]=M(u,v),rr=r*256,gr=g.createRadialGradient(x-rr*.2,y-rr*.2*k,0,x,y,rr);cols.forEach((c2,i)=>gr.addColorStop(i/(cols.length-1),c2));g.save();g.translate(x,y);g.scale(1,k);g.translate(-x,-y);g.beginPath();g.arc(x,y,rr,0,7);g.fillStyle=gr;g.fill();g.restore()};
  // pixel aspect: how much taller a circle is in the picture than it is wide
  const wF=t.W/2+.2,kF=(2*wF/512)/(HF/512)/1,kR=(2*wF/512)/(HR/512);
  pane(0,M=>{const lo=F.low;poly([[0,0],[lo?.86:.7,0],[lo?.8:.66,lo??.12],[0,lo??.12]],M);g.fillStyle='#121416';g.fill();
    if(F.intake){poly(F.intake,M);g.fillStyle='#0a0b0c';g.fill();g.save();g.clip();g.strokeStyle='rgba(120,126,130,.35)';g.lineWidth=2;for(let i=0;i<40;i++){g.beginPath();g.moveTo(i*14-40,0);g.lineTo(i*14+140,-512);g.moveTo(i*14+140,0);g.lineTo(i*14-40,-512);g.stroke()}g.restore()}
    if(F.grille){poly(F.grille,M);g.fillStyle='#08090a';g.fill();g.save();g.clip();g.strokeStyle=F.gc||'rgba(150,156,160,.55)';g.lineWidth=F.gw||5;const ys=F.grille.map(p=>p[1]),a=Math.min(...ys),b=Math.max(...ys),n=F.gn||5;if(F.gv)for(let i=0;i<n;i++){const x=M(F.gs*(i+.5),0)[0];g.beginPath();g.moveTo(x,0);g.lineTo(x,-512);g.stroke()}else for(let i=1;i<=n;i++){const y=M(0,lerp(a,b,i/(n+1)))[1];g.beginPath();g.moveTo(0,y);g.lineTo(300,y);g.stroke()}g.restore();poly(F.grille,M);g.strokeStyle=F.rim||'#c9ced1';g.lineWidth=F.rw||7;g.stroke()}
    if(F.round){const[u,v,r]=F.round;disc(M,u,v,r*1.18,kF,['#0c0d0e','#0c0d0e']);disc(M,u,v,r,kF,['#ffffff','#cfd8dc','#7f8b92','#d5dcdf']);disc(M,u,v,r*.45,kF,['#ffffff','#9fb0b8'])}
    if(F.lamp){lamp(F.lamp,M,['#2b3034','#8f9aa0','#dfe6e9']);for(const[u,v,r]of F.eyes||[]){disc(M,u,v,r*1.25,kF,['#15181a','#24282b']);disc(M,u,v,r,kF,['#ffffff','#b9c8d0','#46525a'])}}
    if(F.fog)disc(M,F.fog[0],F.fog[1],F.fog[2],kF,['#ffffff','#c4ced3','#3a4247']);
    if(F.lines)for(const P of F.lines){g.beginPath();P.forEach((p,i)=>i?g.lineTo(...M(...p)):g.moveTo(...M(...p)));g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.stroke()}});
  pane(512,M=>{const lo=F.rlow??.2;poly([[0,0],[.9,0],[.86,lo],[0,lo]],M);g.fillStyle='#141618';g.fill();lamp(F.tail,M,['#e01f14','#7d0d08','#c21a10'],'#120404');if(F.amb){lamp(F.amb,M,['#f3a13a','#b0641a'],'#120404')}g.save();poly(F.tail,M);g.clip();g.strokeStyle='rgba(255,190,180,.35)';g.lineWidth=2;for(let i=0;i<30;i++){const y=-i*17;g.beginPath();g.moveTo(0,y);g.lineTo(260,y);g.stroke()}g.restore();
    const[a,b]=F.boot||[.62,.3];g.strokeStyle='rgba(0,0,0,.72)';g.lineWidth=3.5;g.beginPath();g.moveTo(...M(0,b));g.lineTo(...M(a*.96,b));g.lineTo(...M(a,b+.08));g.lineTo(...M(a,1));g.stroke();disc(M,.72,lo*.6,.03,kR,['#d21d12','#7d0d08'])});
  // plates: yellow, as private cars carry in Oman
  const plate=(x,v,k)=>{const y=1024-v*512,w=74,hh=w*.25*k;g.fillStyle='#111';g.fillRect(x-w-3,y-hh-3,w*2+6,hh*2+6);g.fillStyle=t.plate||'#f0b91e';g.fillRect(x-w,y-hh,w*2,hh*2);g.save();g.translate(x,y+2);g.scale(1,k);g.fillStyle='#15110a';g.font='700 34px "Readex Pro",Tahoma,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(1000+seed%8999)+' '+'ABDHRWY'[seed%7],0,1);g.restore()};if(!t.noplate){plate(256,F.pf??.2,kF);plate(768,F.pr??.36,kR)}
  return c}
