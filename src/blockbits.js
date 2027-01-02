import {shrub} from './housebits.js';
// Blocks of flats and rows of shops: what tells one from the next. A front gets one way of being divided (frames, fins, ledges, coloured
// panels, screens or a crenellated top), an entrance for those who live there, and every shop puts something of its own outside its window.
// Everything is chosen by the number of the building, so a street looks the same every time.
const ACC=['#b8704e','#7f8f78','#c4a06a','#6f8797','#94705c','#a7ae9c'],DARK='#2c2e31',WOODS=['#6b4226','#7d5230','#4a3022'];
export const KINDS=['frames','fins','ledges','panels','screens','crown','merlons'];
/** how a front is divided; old: with arched windows */
export function kindOf(seed,old){const v=(seed>>>11)%12;return old?['merlons','panels','ledges','merlons','screens',''][v%6]:['frames','fins','ledges','panels','screens','crown'][v%6]}
const tools=k=>{const S=k.solid,D=k.det;return{S,D,slab(x,y,z,w,h,d,c,G=S){G.box(x,y,z,w,h,d,c);G.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c,[.7,.7,.7,.7])}}};
/** one front. L length, m columns of windows, y0 where the flats begin, fh their height, fl how many, H the top, bal(i): has that column balconies, keep(x): places that are taken */
export function front(k,{seed,L,m,y0,fh,fl,H,trim,clad,col,old,bal,keep,main}){const{S,D,slab}=tools(k),W=L/m,kind=kindOf(seed,old),X=i=>-L/2+(i+.5)*W,acc=ACC[(seed>>>16)%6],wood=WOODS[(seed>>>19)%3];if(L<6||fl<1)return kind;
  if(kind==='frames'){const c=seed>>>21&1?acc:trim;for(let i=0;i<m;i++){const x=X(i);if(bal(i)||keep(x,1.6)||m>3&&(i+(seed>>>5))%2)continue;const w=Math.min(3.1,W-.5),b=y0+.2,h=fh*fl-.45,z=.28,t=.2;slab(x,b,z,w,t,.56,c);slab(x,b+h-t,z,w,t,.56,c);for(const s of[-1,1])S.box(x+s*(w/2-t/2),b+t,z,t,h-2*t,.56,c,{top:false})}}
  if(kind==='fins')for(let i=1;i<m;i++){const x=-L/2+i*W;if(keep(x,.5)||W<3.2)continue;S.box(x,y0-.1,.24,.16,H-y0+.75,.48,i%2?clad:trim);if(main&&i%2)k.lit.box(x,y0+.1,.5,.05,H-y0,.03,'#fff')}
  if(kind==='ledges')for(let f=0;f<=fl;f++){const y=f===fl?H-.12:y0+f*fh-.12;slab(0,y,.26,L+.3,.17,.56,f===fl?trim:seed>>>22&1?acc:trim)}
  if(kind==='panels')for(let i=0;i<m;i++){const x=X(i);if(bal(i)||keep(x,1.5))continue;for(let f=0;f<fl;f++){const y=y0+f*fh+(old?2.75:2.62),h=f===fl-1?Math.min(.55,H-y-.1):fh-2.05;if(h<.25)continue;D.box(x,y,.03,old?1.7:2.05,h,.06,(i+f)%3?acc:clad,{skip:'b'});if(h>.7)D.box(x,y+h/2-.02,.065,old?1.5:1.85,.04,.02,trim,{skip:'b'})}}
  if(kind==='screens')for(let i=1;i<m;i++){const x=-L/2+i*W;if(i%2===(seed>>>7&1)||keep(x,.9)||W<3.4)continue;const w=Math.min(1.05,W-2.4);for(let f=0;f<fl;f++){const y=y0+f*fh+.2,h=fh-.45;for(const s of[0,1])D.box(x,y+s*(h-.1),.13,w,.1,.24,wood);const n=6;for(let q=0;q<n;q++)D.box(x-w/2+.06+q*(w-.12)/(n-1),y+.1,.16,.075,h-.2,.13,q%2?wood:acc)}}
  if(kind==='crown'&&main){const w=Math.min(L*.7,15),x=(seed>>>8&1?1:-1)*(L-w)/2*.8;slab(x,H+2.35,-.5,w,.22,2.9,trim);k.lit.box(x,H+2.3,.82,w-.6,.05,.05,'#fff');const n=Math.max(2,Math.round(w/3.4));for(let i=0;i<=n;i++)S.box(x-w/2+.25+i*(w-.5)/n,H+.9,.6,.16,1.45,.3,clad);for(let i=0;i<n*3;i++)D.box(x-w/2+.6+i*(w-1.2)/(n*3-1),H+.95,.25,.05,1.4,.05,wood)}
  if(kind==='merlons'){for(let x=-L/2+.4;x<=L/2-.3;x+=1.15){D.box(x,H+1,-.1,.6,.36,.24,trim);D.box(x,H+1.36,-.1,.3,.24,.24,trim)}for(const s of[-1,1])for(let y=y0+.1,n=0;y<H-.4;y+=.52,n++)D.box(s*(L/2-(n%2?.32:.24)),y,.045,n%2?.64:.48,.45,.09,trim)}
  return kind}
/** the way in for those who live there: glass doors under a canopy, the bells, the letter boxes and something green on either side. z: how far the wall stands out */
export function entrance(k,{seed,z,trim,clad,room=9}){/* a wall on the edge of the street gets a shallow step and no tubs */const deep=Math.max(.3,Math.min(1.5,room+.2)),d2=Math.min(1,deep*.62);const{S,D,slab}=tools(k),acc=ACC[(seed>>>16)%6];S.box(0,0,z-.2+deep/2,3.6,.15,deep,'#cbb996');S.box(0,.15,z-.2+d2/2,3.1,.15,d2,'#d8c7a8');k.lit.quad([-1,.32,z+.03],[1,.32,z+.03],[1,2.72,z+.03],[-1,2.72,z+.03],'#fff');for(const x of[-1.04,0,1.04])D.box(x,.3,z+.05,.09,2.5,.09,DARK,{skip:'b'});D.box(0,2.72,z+.05,2.2,.1,.1,DARK,{skip:'b'});D.box(0,2.2,z+.05,2,.06,.07,DARK,{skip:'b'});for(const s of[-1,1])D.box(s*.13,1,z+.13,.035,.65,.035,'#c9ced1');
  if(seed>>>9&1){slab(0,2.98,z+.85,3.7,.2,1.75,trim);k.lit.box(0,2.95,z+.9,2.4,.03,.12,'#fff')}else{slab(0,2.98,z+.8,3.3,.14,1.6,acc);for(const s of[-1,1]){S.beam([s*1.35,3.1,z+1.45],[s*1.35,4.1,z+.02],.05,DARK)}}
  D.box(1.42,1.25,z+.03,.3,.5,.06,'#3a3d40',{skip:'b'});for(let i=0;i<8;i++)D.box(1.35+(i%2)*.13,1.32+(i>>1)*.1,z+.065,.07,.045,.015,'#d9d6cc',{skip:'b'});for(let i=0;i<6;i++)D.box(-1.55+(i%2)*.3,1.05+(i>>1)*.26,z+.06,.27,.23,.12,'#8d9092',{skip:'b'}),D.box(-1.55+(i%2)*.3,1.2+(i>>1)*.26,z+.125,.17,.025,.01,DARK,{skip:'b'});
  if(room>1.2)for(const s of[-1,1]){const x=s*2.35;S.box(x,0,z+.75,.85,.5,.85,clad);D.box(x,.44,z+.75,.95,.09,.95,trim);D.cyl(x,.5,z+.75,.035,.035,.4,5,'#5b4530');D.lathe(x,z+.75,[[.08,.78],[.3,.92],[.36,1.2],[.26,1.45],[0,1.55]],9,['#4c7a38','#3f6b3a','#6a8a3c','#577f2f'][seed>>>13&3])}}
const FRUIT=['#d9532c','#e8a92f','#6f9a3a','#b52f3c','#e3c04a','#7a4a86'];
/** what stands outside one shop: x its middle, w its width, sign the row of its name (see drawSigns), z the wall */
export function shop(k,o){const L=[k.solid,k.det,k.lit];for(const G of L)G.oy-=.1;try{return outside(k,o)}finally{for(const G of L)G.oy+=.1}}
function outside(k,{seed,i,x,w,sign}){const{S,D}=tools(k),h=(seed>>>3)+i*7919>>>0,v=(h>>>2)%11,sd=h&1?1:-1,X=x+sd*(w/2-.75),acc=ACC[(h>>>5)%6];
  // a narrow sign that stands out from the wall, to be read from along the street
  if((h>>>7)%3===0&&w>3){const q=x-sd*(w/2-.06);D.box(q,3,.5,.1,.86,.86,DARK);k.lit.box(q,3.06,.5,.115,.74,.74,'#fff');D.box(q,3.28,.5,.125,.3,.46,acc);D.beam([q,3.92,.05],[q,3.92,.9],.04,DARK)}
  if(w<2.8)return'';const food=[1,14].includes(sign);
  if(food&&v<8||v===0){// crates of fruit on a sloping stand
    S.box(X,.12,.42,1.3,.35,.75,'#8a6238');for(let r=0;r<2;r++)for(let c=0;c<3;c++){const a=X-.43+c*.43,b=.5+r*.2,z=.62-r*.36,f=FRUIT[(h>>>(c+r*3))%6];D.box(a,b,z,.4,.13,.33,'#a87b48');for(let q=0;q<6;q++)D.orb(a-.125+(q%3)*.125+((h>>>q+c)&1)*.012,b+.075,z-.075+(q>2?.145:0),.062,.122,8,3,f,.4,.38)}return'fruit'}
  if([0,5,10].includes(sign)||v===1||v===2){// a table and two chairs for a glass of karak
    const T='#d8d3c8',z=.95;D.cyl(X,.12,z,.03,.03,.72,6,DARK);D.cyl(X,.12,z,.22,.2,.03,10,DARK);D.cyl(X,.83,z,.36,.36,.035,14,T);for(const s of[-1,1]){const a=X+s*.68;D.box(a,.55,z,.42,.05,.42,acc);D.box(a+s*.19,.6,z,.04,.42,.4,acc);for(const p of[-1,1])for(const q of[-1,1])D.box(a+p*.17,.12,z+q*.17,.035,.43,.035,DARK,{top:false})}D.cyl(X-.1,.865,z+.05,.035,.04,.09,7,'#c98a4a');D.cyl(X+.12,.865,z-.06,.035,.04,.09,7,'#c98a4a');return'table'}
  if(v===3){// a chest of cold drinks
    S.box(X,.12,.42,.75,1.75,.6,'#e9ecec');k.lit.quad([X-.31,.5,.725],[X+.31,.5,.725],[X+.31,1.72,.725],[X-.31,1.72,.725],'#fff');for(let r=0;r<3;r++){D.box(X,.62+r*.36,.735,.62,.025,.02,'#8d9092',{skip:'b'});for(let c=0;c<5;c++)D.box(X-.25+c*.125,.65+r*.36,.74,.07,.2,.02,FRUIT[(h>>>c+r)%6],{skip:'b'})}D.box(X,1.75,.73,.75,.12,.03,acc,{skip:'b'});return'fridge'}
  if(v===4){// bottles of water, wrapped by the dozen
    for(let q=0;q<5;q++){const a=X-.4+(q%3)*.42,b=.12+(q>2?.32:0),z=.4;D.box(q>2?a+.2:a,b,z,.39,.3,.3,'#a9cbdc');D.box(q>2?a+.2:a,b+.1,z+.155,.39,.1,.01,'#2f6fa8',{skip:'b'})}return'water'}
  if(v===5||v===6){// pots along the wall
    for(let q=0;q<3;q++){const a=X-.45+q*.45,c=q%2?'#b5653f':'#d9d2c4',r=.17+((h>>>q)&1)*.04;S.cyl(a,.12,.4,r*.7,r,.34,10,c);shrub(k,a,.42,.4,r+.09,.66,['#4c7a38','#6a8a3c','#3f6b3a'][q])}return'pots'}
  if(v===7){// a board with today's prices
    for(const s of[-1,1])D.quad([X-.3,.12,.7+s*.24],[X+.3,.12,.7+s*.24],[X+.3,1.15,.7+s*.02],[X-.3,1.15,.7+s*.02],'#2b2f2c').quad([X+.3,.12,.7+s*.23],[X-.3,.12,.7+s*.23],[X-.3,1.15,.7+s*.01],[X+.3,1.15,.7+s*.01],'#2b2f2c');for(let q=0;q<4;q++){const y=.95-q*.17,z=.7+.24-(y-.12)/1.03*.22+.006;D.quad([X-.22,y,z],[X+.05+((h>>>q)&3)*.05,y,z],[X+.05+((h>>>q)&3)*.05,y+.05,z-.01],[X-.22,y+.05,z-.01],q?'#e9e4d2':'#e8a92f')}return'board'}
  if(v===8){// a bench in the shade
    const B=WOODS[(h>>>6)%3];for(const s of[-1,1])S.box(X+s*.55,.12,.42,.09,.42,.4,DARK);for(let q=0;q<3;q++)S.box(X,.54,.28+q*.14,1.35,.05,.11,B);return'bench'}
  return''}
/** a shop that is closed: the shutter is down. d: how deep the window stands in the wall */
export const closed=(seed,i)=>((seed>>>6)+i*31)%9===0;
export function shutter(k,{x,w,d,c}){const D=k.det;D.box(x,.12,-d+.16,w-.04,2.72,.05,c,{skip:'b'});for(let y=.22;y<2.75;y+=.17)D.box(x,y,-d+.195,w-.08,.045,.03,'#8b8f92',{skip:'b'});D.box(x,.14,-d+.21,w-.1,.09,.05,'#55585a',{skip:'b'});D.box(x,.3,-d+.215,.16,.08,.04,DARK,{skip:'b'})}
