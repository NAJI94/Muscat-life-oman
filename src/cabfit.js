// Cars whose model came with dark glass and nothing behind it get a cabin: seats, dashboard, doors and wheel taken from two of our
// own licensed models (Mercedes W211, CC BY; AMG GT, CC BY, see public/licenses.txt), fitted between the windscreen, the roof and the floor.
// the two cabins as they stand in their own cars: windscreen foot, end of the roof, waist, roof, width, sill, hips
const FROM={w211:{A:1.22,C:-1.21,belt:.94,roof:1.46,W:1.82,sill:.23,seat:[.38,.53,.21]},amggt:{A:.53,C:-.95,belt:.89,roof:1.25,W:1.94,sill:.16,seat:[.38,.32,-.355]}};
// models that already have seats of their own among the trim: only the glass was too dark
const OWN='haval g70 passat maybach phantom accent evan s15 v8wag quattro a1 doblo seagull rav4 e34 eqe legacy zonda fh750 qallab nadhafa ecolin itfa titan vwbus'.split(' ');
// where the windscreen foot or the waist in the table is not where the cabin needs it
const FIX={bmw326:{A:.72},bongo:{belt:1.32},c10:{belt:1.28,dz:.3,C:.02},a4:{dz:.3},phantom:{dz:.01},doblo:{dz:.3},cyber2:{A:1.3,belt:1.2,open:1,wall:1},itfa:{add:1},nadhafa:{add:1,calm:[.2,.23,.21]},luaz:{open:1},z280:{open:1},frvan:{open:1},rs5:{glaze:1},zonda:{calm:[.018,.018,.02]},vwbus:{bare:1,calm:[.2,.17,.12]},stepvan:{bare:2,wallAt:[1,1.17]}};
// how high and how far forward the driver of a lorry or a bus sits: x, hips, z, size
const HIGH={fh750:[.6,1.75,1.5,1.12],qallab:[.73,1.33,2.42,1.12],nadhafa:[.58,1.6,2.75,1.12],itfa:[.58,1.2,2.95,1.12],cyber2:[.4,.93,.3,1.1],titan:[.4,.92,1.24,1.1],ecolin:[.6,1.2,4.3,1.12],vwbus:[.38,1.02,1.0,1.1],stepvan:[.5,1.34,.95,1.12]};
// one mesh without any glass: these stay as they are
const NOT=new Set('tanker shahina citybus mazda6'.split(' '));
export const kindOf=(k,t)=>t.moto||t.seat||t.cab||t.A===undefined||NOT.has(k)||NOT.has(t.model)?null:OWN.includes(k)||OWN.includes(t.model)?'own':t.A-t.C<1.95?'amggt':'w211';
export const maps=(kind,t0)=>{const t=t0.fix?{...t0,...t0.fix}:t0,f=FROM[kind],s=Math.max(.74,Math.min(1.12,(t.A-t.C)/(f.A-f.C))),w=t.W/f.W*.965,up=Math.min(1.05,(t.roof-t.belt)/(f.roof-f.belt));const fl=Math.max(t.sill+.03,t.belt-.8);return{f,s,w,x:v=>v*w,y:v=>v<f.belt?fl+(v-f.sill)*(t.belt-.02-fl)/(f.belt-f.sill):t.belt-.02+(v-f.belt)*up,z:v=>t.A-.07-(f.A-v)*s}};
/** marks the types that get a cabin and says where the driver sits in it; runs once over the whole list */
export function furnish(T){for(const[k,g]of[['lj70',.11],['ranger',1]])if(T[k])Object.assign(T[k],{fit:'own',fix:{glaze:g}});for(const k in T){const t=T[k],kind=kindOf(k,t);if(!kind)continue;t.cab=1;t.fit=kind;t.fix=FIX[k];const A=t.fix?.A??t.A;const q=maps(kind==='own'?(t.A-t.C<1.95?'amggt':'w211'):kind,t),y=Math.min(q.y(q.f.seat[1]),t.roof-.93);t.seat=[q.f.seat[0]*q.w,y,kind==='own'?(A+t.B)/2-.62:q.z(q.f.seat[2]),Math.max(.95,Math.min(1.18,(t.roof-.116-y)/.69))];if(HIGH[k]){t.seat=HIGH[k];t.high=1}}return T}
