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
  // the big ones the Gulf knows by ear: a straight six with one huge turbo, a big petrol V8, a truck V6 with two turbos, a pushrod V8, three diesels and a German V8 in a tall box
  tb48:{fire:[0,1,2,3,4,5],n:6,low:700,hi:6400,body:[78,240,620],dark:.4,growl:.95,hiss:.8,v:1.3,pop:1,whine:[15,.12]},
  vk56:{fire:[0,1.3,2,3,4.3,5,6,7.3],n:8,low:620,hi:6200,body:[66,175,340],dark:.46,growl:1.1,hiss:.35,v:1.3,pop:.6},
  ecob:{fire:[0,1.22,2,3.22,4,5.22],n:6,low:680,hi:6000,body:[72,300,900],dark:.42,growl:.9,hiss:.7,v:1.25,pop:.9,whine:[14,.07]},
  hemi:{fire:[0,1.48,2,2.85,4.48,5,6,7.48],n:8,low:600,hi:6000,body:[50,128,300],dark:.55,growl:1.35,hiss:.3,v:1.35,pop:.8,lope:.25},
  cumm:{fire:[0,1,2,3,4,5],n:6,low:640,hi:3600,body:[60,150,720],dark:.5,growl:.9,hiss:.6,knock:.9,v:1.35,whine:[30,.12]},
  scan:{fire:[0,1.35,2,3,4.35,5,6,7.35],n:8,low:520,hi:2500,body:[45,105,420],dark:.52,growl:1.5,hiss:.45,knock:.6,v:1.5,whine:[34,.05]},
  jimmy:{fire:[0,1,2,3,4,5,6,7,8,9,10,11],n:12,low:700,hi:2900,body:[90,420,1300],dark:.3,growl:.9,hiss:.5,knock:.4,v:1.4,whine:[22,.05]},
  g63:{fire:[0,1.3,2,3,4.3,5,6,7.3],n:8,low:620,hi:6800,body:[58,210,480],dark:.44,growl:1.05,hiss:.45,v:1.35,pop:1.1},
  ev:{ev:1,low:0,hi:12000,v:.5}
};
// The balance of tone, in decibels per third of an octave from 40 Hz up, measured on recordings of real modified cars and put on the computed pulses.
// REAL is the middle of all of them and is used for every other petrol engine
const REAL=[6,6,9,9,9,7,3,-1,-2,-3,-3,-3,-2,1,1,-1,0,1,-2,-7,-8,-6,-6,-7,-8],EQ0=40,
 HEARD={
  jz:['i6t',{pop:0.59},[6,6,12,12,12,10,12,12,3,-6,-8,-3,2,3,-1,-3,-1,1,1,-3,-6,-5,-2,-2,-3]],
  gt3:['f6g',{pop:0.56},[6,0,1,12,12,10,10,12,12,1,-11,-11,-7,0,-2,-10,-12,-12,-13,-14,-13,-8,-7,-7,-8]],
  v6s:['v6',{pop:0.98},[6,6,12,12,12,10,2,-4,-3,-3,-1,1,2,6,9,11,12,12,9,4,6,12,12,12,12]],
  s2k:['i4v',{pop:1.3,hi:9000},[6,6,12,12,12,12,3,-3,0,7,-3,-11,-2,2,-5,-10,-9,-7,-11,-17,-17,-15,-15,-16,-17]],
  urus:['v8t',{pop:0.91},[4,6,12,12,9,8,7,-3,-12,-17,-21,-21,-14,-5,-4,-4,-1,0,-6,-13,-15,-13,-11,-14,-19]],
  cupra:['i4s',{pop:0.82,hi:7000,whine:[14,.03]},[6,6,12,12,12,5,5,6,3,-4,-6,-4,-5,-5,-8,-9,-5,-2,-6,-13,-15,-13,-13,-16,-17]],
  r33s:['i6t',{pop:1.26},[6,6,12,12,12,12,12,11,0,-11,-14,-7,-1,-2,-8,-9,-5,-2,-4,-9,-9,-5,-3,-3,-4]],
  f40s:['v8f',{pop:0.85},[6,6,12,12,12,12,11,12,3,-4,-6,-6,2,11,7,0,1,3,1,-4,-4,1,4,1,-2]],
  avent:['v12f',{pop:0.4},[6,6,12,12,12,12,10,7,9,10,1,-5,-7,-3,-1,-6,-11,-17,-21,-22,-22,-18,-16,-17,-18]],
  e60:['v10',{pop:0.43,hi:8300},[3,6,12,12,12,12,8,9,12,6,-3,-8,-4,3,-3,-12,-12,-10,-11,-14,-15,-16,-14,-16,-17]],
  stang:['v8',{pop:1.23},[6,6,12,6,1,-5,-11,-6,-1,-2,-4,-5,1,11,12,12,12,12,11,4,3,5,6,4,1]],
  ttrs:['i5',{pop:1.04},[6,6,12,12,12,0,-1,1,-1,-5,-7,0,7,8,5,3,10,12,6,-5,-8,-4,-2,-5,-9]],
  hura:['v10l',{pop:0.4},[6,6,12,12,12,7,8,10,11,-5,-22,-22,-22,-17,-15,-22,-22,-22,-22,-22,-22,-19,-16,-17,-18]],
  vr6:['v6',{pop:0.82,fire:[0,.9,2,2.9,4,4.9]},[6,6,12,12,12,10,3,-4,-5,-5,-4,-5,-4,-4,-6,-6,-2,0,-6,-14,-13,-8,-4,-3,-2]],
  z350:['v6',{pop:0.4},[6,6,12,12,12,12,3,-5,-5,-2,0,0,1,5,7,8,11,11,8,0,0,4,6,3,1]],
  rx7s:['rotb',{pop:0.46},[6,6,12,12,12,10,-3,-9,-10,-13,-19,-22,-21,-17,-18,-22,-22,-22,-22,-22,-22,-22,-22,-22,-22]],
  r32s:['v6',{pop:0.91,fire:[0,.9,2,2.9,4,4.9]},[5,6,6,5,8,8,6,-2,-4,0,3,-2,-6,-1,4,3,5,5,-1,-9,-10,-7,-7,-8,-10]],
  m3v8:['v8f',{pop:0.43,hi:8400},[6,6,12,12,12,12,10,9,-2,-11,-12,-11,-6,-5,-16,-22,-20,-16,-20,-22,-22,-19,-17,-21,-22]],
  quat:['i5',{pop:0.56},[6,6,12,12,12,8,-2,-5,-4,-4,-6,-6,-4,-4,-11,-18,-16,-12,-16,-19,-18,-15,-10,-12,-15]],
  m4s:['i6',{pop:1.01,hi:7600},[6,6,12,12,8,5,3,4,5,5,7,4,2,7,10,10,12,12,12,11,12,12,12,12,12]],
  m5f:['v8t',{pop:0.88},[2,6,12,12,10,11,10,-1,-3,-4,-6,-5,2,12,12,11,10,11,8,3,1,2,5,6,4]],
  gt86s:['h4',{pop:0.53},[2,6,12,12,8,11,6,-6,-11,-8,-2,1,0,-1,-2,-2,-1,1,-3,-8,-9,-8,-8,-9,-10]],
  c63s:['v8t',{pop:1.2},[6,6,12,12,12,12,12,1,-8,-12,-14,-12,-7,1,6,4,4,2,-3,-9,-12,-13,-11,-11,-11]],
  cla:['i4s',{pop:1.5,hi:7000,whine:[14,.03]},[5,6,12,12,8,1,-5,-1,7,1,-4,2,8,12,10,7,11,12,12,6,6,9,9,4,2]],
  is200:['i6t',{pop:0.5},[6,6,12,12,9,10,12,10,-1,-13,-17,-13,-10,-11,-12,-12,-8,-7,-11,-16,-17,-14,-13,-16,-18]],
  s14s:['i4s',{pop:0.59,hi:7000,whine:[14,.03]},[6,6,12,12,9,5,3,-2,-7,-17,-22,-19,-13,-7,-5,-7,-7,-7,-10,-15,-17,-18,-16,-15,-17]],
  stis:['h4x',{pop:0.4},[6,6,12,10,5,3,-4,-9,-8,0,4,-1,-2,7,8,4,4,3,-3,-9,-9,-6,-5,-8,-10]],
  r35:['v6',{pop:0.46,hi:7200,whine:[15,.03]},[6,6,12,12,7,5,-2,-4,-4,-4,5,6,1,7,12,12,10,6,-1,-9,-8,-2,2,1,0]],
  lbgt:['v6',{pop:1.3,hi:7200,whine:[15,.03]},[6,6,12,12,10,8,0,-4,0,3,5,4,2,4,4,4,9,12,8,-2,-2,3,4,3,2]]};
KIND.dsl.whine=[26,.05];KIND.trk.whine=[36,.05];
for(const k in KIND)if(!/^(ev|trk|dsl|drag|v10f)$/.test(k))KIND[k].eq=REAL.map(v=>v*.6);
{const Q={tb48:[4,6,9,10,10,6,3,2,6,8,4,-2,-4,0,3,2,-2,-5,-8,-9,-8,-7,-7,-8,-9],vk56:[6,8,11,11,9,6,8,9,5,0,3,4,-2,-6,-6,-4,-6,-9,-11,-12,-12,-12,-12,-12,-12],ecob:[4,6,8,8,6,3,-2,2,7,9,3,-4,-1,5,6,1,-3,-4,-6,-8,-8,-8,-8,-8,-9],hemi:[8,10,12,11,8,10,9,3,-2,1,6,5,-1,-7,-8,-4,-3,-6,-10,-12,-13,-13,-13,-13,-13],cumm:[6,8,9,7,5,8,6,0,-4,-2,2,4,6,4,0,-3,-2,2,4,0,-6,-9,-10,-11,-12],scan:[9,11,12,12,10,7,9,10,4,-3,-1,3,2,-3,-7,-8,-9,-10,-11,-12,-13,-13,-13,-13,-13],jimmy:[2,3,5,6,4,2,0,-1,3,8,10,8,3,6,9,7,2,0,-2,-4,-6,-8,-9,-10,-10],g63:[6,9,12,10,7,4,7,10,8,2,-4,-2,3,4,0,-2,2,1,-4,-8,-9,-8,-8,-9,-10]};for(const k in Q)KIND[k].eq=Q[k]}
for(const k in HEARD){const[b,o,eq]=HEARD[k];KIND[k]={...KIND[b],...o,eq}}
const eqAt=(q,f)=>{if(!q)return 1;const x=Math.max(0,Math.min(q.length-1.001,Math.log2(f/EQ0)*3)),i=x|0;return 10**((q[i]+(q[i+1]-q[i])*(x-i))/20)};
// systems: how much of each recorded pipe (quiet silencer, sport silencer, short pipe, open pipe, reference), edge, loudness, treble let through.
// q: what the box itself does to every sound that goes through it, whatever the revs: its own notes and holes [Hz, dB, sharpness]; cb: a chamber that
// throws the sound back [ms, strength]; rasp: a rough edge on every pulse. These follow how each kind of silencer is built and described; they are not recordings of the makers' products
export const SYSTEM=[{mix:[.8,.35,0,0,.35],edge:.6,v:1,open:1,hi:1.05,q:[[2600,-9,.6]]},{mix:[.35,1,.12,0,.1],edge:1.1,v:1.3,open:1.35,hi:1,q:[[320,5,1.1],[1200,-5,1]]},{mix:[.2,.75,.7,.1,0],edge:1.5,v:1.55,open:1.8,hi:.92,q:[[620,7,1.3],[2700,4,1]]},{mix:[.1,.75,.7,.12,0],edge:1.5,v:1.5,open:1.75,hi:.9,valve:1,q:[[380,6,1.6],[1600,8,1.4],[800,-5,1.6]]},{mix:[0,.35,.75,.9,0],edge:2.1,v:1.95,open:2.7,hi:.9,q:[[950,6,.7],[4000,8,.8],[300,-3,1]],rasp:.35},
  // titanium race pipe: thin and bright; big chambered boxes: deep and round; side pipes under the sills: raw and close
  {mix:[.05,.3,1,.25,0],edge:1.8,v:1.6,open:2.6,hi:.72,q:[[260,-8,.8],[2300,11,2.4],[4300,9,2.8]]},{mix:[.55,.9,.1,0,.25],edge:1.35,v:1.6,open:1.15,hi:1.22,q:[[185,9,1.1],[430,-6,1.6],[820,6,1.8],[1800,-11,.6]]},{mix:[0,.6,.35,1,0],edge:2.4,v:1.85,open:2.1,hi:1,q:[[330,-8,1.2],[600,10,1.7],[1250,7,2.2],[2500,-7,1.2],[5200,4,1]],rasp:.5},
  // an extra box that hushes everything; one big Japanese can; thin race alloy; a straight pipe from the turbo; tuned silencer with a hum
  {mix:[1,.12,0,0,.3],edge:.5,v:.7,open:.68,hi:1.25,q:[[900,-10,.5],[3000,-12,.6]]},{mix:[.15,.8,.2,.65,.1],edge:1.9,v:1.8,open:1.75,hi:1.16,q:[[430,11,2.4],[950,-7,1.1],[2600,3,1]]},{mix:[0,.15,1,.5,0],edge:2.1,v:1.7,open:3.1,hi:.62,q:[[280,-9,.8],[1200,-4,1.4],[3200,14,3.2],[5600,9,2.4]]},{mix:[0,0,.45,1,.12],edge:2.9,v:2.05,open:3,hi:.98,q:[[560,7,.6],[1400,7,1.4],[2400,-6,1.6]],rasp:.8},{mix:[.75,.3,.35,0,.1],edge:1.2,v:1.35,open:1.45,hi:1.1,q:[[330,13,5],[660,7,5],[1300,-9,.8]]},
  // the ways of the well known makers: American straight-through and chambered boxes
  {mix:[.1,.6,.8,.2,0],edge:1.7,v:1.75,open:2.1,hi:.95,q:[[290,3,1.2],[640,9,2],[1280,8,2.6],[2100,-6,1.6],[3600,-4,1]]},{mix:[.3,.9,.3,0,.2],edge:1.2,v:1.35,open:1.5,hi:1.05,q:[[310,6,1.4],[600,-4,1.6],[1050,8,1.9],[2300,-10,.8],[4200,-6,.8]]},{mix:[.4,1,.25,.1,.2],edge:1.35,v:1.55,open:1.35,hi:1.2,q:[[215,10,.9],[480,5,1.2],[900,-7,1],[2600,-9,.6]]},{mix:[.2,.7,.2,.6,.3],edge:2.2,v:1.75,open:1.8,hi:1.1,q:[[260,9,3],[520,-12,2.6],[840,12,2.6],[1650,-7,1.8],[2900,6,1.6]],cb:[1.9,.55],rasp:.7},{mix:[0,.4,.4,1,.2],edge:2.8,v:2,open:2.4,hi:.95,q:[[360,11,2.2],[700,-10,3],[1500,12,2],[2300,-5,2],[4300,6,1.2]],cb:[1.35,.5],rasp:1},
  // Japanese: one big can, a hushed one, a mellow box, titanium
  {mix:[.1,.7,.3,.7,0],edge:2,v:1.8,open:1.9,hi:1.1,q:[[240,-7,1],[500,13,2],[1050,5,1.8],[2200,-8,1]],cb:[2.6,.35]},{mix:[.7,.7,0,.1,.2],edge:1,v:1.15,open:1.1,hi:1.2,q:[[370,10,1.8],[1500,-12,.7],[3500,-6,1]]},{mix:[.1,.6,.6,.4,0],edge:1.9,v:1.75,open:2.2,hi:.95,q:[[560,10,1.6],[1900,8,2.4],[1050,-7,1.8],[250,-4,1]],rasp:.3},{mix:[0,.1,1,.7,0],edge:2.4,v:1.9,open:3,hi:.7,q:[[320,-9,1],[800,-5,1.4],[1500,10,1.8],[3400,11,3],[5400,8,3]],rasp:.6},
  // European: ringing titanium, a pipe tuned to scream, a clear German note
  {mix:[.1,.5,.9,.1,0],edge:1.6,v:1.65,open:2.4,hi:.85,q:[[390,8,1.8],[800,-9,1.6],[1900,12,3.4],[3800,8,4]]},{mix:[0,.2,1,.3,0],edge:1.8,v:1.75,open:3,hi:.66,q:[[260,-13,.7],[620,-5,1.4],[1250,12,2],[2500,13,2.4],[4600,-3,1.4]]},
  // glass-packed tube; no hum inside; for heavy pickups and diesels; a mellow long box; a stack behind the cab; a buzzing open can; a sharp German note
  {mix:[0,.5,.5,1,0],edge:2.7,v:1.9,open:2.2,hi:1,q:[[430,-10,1.4],[1000,12,1.4],[2100,9,1.6],[3300,-5,2]],rasp:1.1},{mix:[.3,.9,.4,.1,.1],edge:1.4,v:1.6,open:1.7,hi:1,q:[[230,-9,2],[430,11,1.6],[870,4,2],[2000,4,1.4],[1250,-6,2]]},{mix:[.2,.8,.1,.8,.3],edge:2.1,v:2,open:1.6,hi:1.3,q:[[205,11,1.2],[400,9,1.5],[760,-6,1.4],[1300,5,1.6],[3000,-7,.8]],rasp:.5},{mix:[.5,.9,.2,0,.1],edge:1.1,v:1.3,open:1.35,hi:1.1,q:[[260,-4,1.4],[410,6,1.4],[760,11,4],[1500,-9,1],[3200,-9,.7]]},{mix:[.1,.4,0,1,.4],edge:2.6,v:2.2,open:1.9,hi:1.35,q:[[230,12,1.4],[530,12,1.8],[1000,-8,1.4],[1900,4,1.4],[3600,-8,.8]],cb:[3.4,.4],rasp:.9},{mix:[0,.5,.6,.9,0],edge:2.6,v:1.95,open:2.6,hi:.95,q:[[380,9,1.4],[760,9,2.4],[1150,-9,2],[3000,10,1.2]],rasp:1},{mix:[.2,.8,.6,0,.1],edge:1.5,v:1.55,open:1.9,hi:.95,q:[[460,9,2.4],[720,-10,2.2],[1350,11,2.8],[2700,-7,1.4]]}];
// how much louder the box makes a note of this pitch (a bell filter, as the sound card works it out), its chamber included
const bell=([f0,db,q],f)=>{const A=10**(db/40),w=f/f0,a=1-w*w,b=w/q;return Math.sqrt((a*a+(b*A)**2)/(a*a+(b/A)**2))};
export function gainAt(S,f){let g=1;for(const k of S.q||[])g*=bell(k,f);if(S.cb){const w=6.2832*f*S.cb[0]/1000;g*=Math.hypot(1+S.cb[1]*Math.cos(w),S.cb[1]*Math.sin(w))}return g}
// and the trim that keeps them all about as loud as each other
for(const S of SYSTEM){let e=0,n=0;for(let f=80;f<4500;f*=1.12){const w=(300/(f+100))**1.3;e+=gainAt(S,f)**2*w;n+=w}S.trim=Math.max(.35,Math.min(2.4,Math.sqrt(n/e)))}
// the famous voices the workshop offers, in its order; the first is the car's own
export const VOICES=['','i6t','v10l','v12f','v8f','v8x','v8s','v8t','f6g','w16','rotb','i5','h4x','i4v','v10f','drag',
  'jz','r33s','is200','rx7s','s2k','s14s','stis','gt86s','r35','lbgt','z350','m3v8','e60','m5f','m4s','c63s','cla','urus','avent','hura','gt3','f40s','stang','quat','ttrs','cupra','vr6','r32s','v6s','tb48','vk56','ecob','hemi','g63','cumm','scan','jimmy'];
// headers: reflection in the first pipe (metres, strength), how far apart the cylinders arrive (ms), sharpness of each pulse
export const HEADER=[{L:.22,k:.12,gap:.35,snap:1},{L:.42,k:.42,gap:.1,snap:1.35},{L:.92,k:.6,gap:0,snap:1.55},{L:.7,k:.4,gap:2.4,snap:1.4,un:.3},{L:.58,k:.5,gap:.7,snap:1.42,un:.1},{L:.66,k:.62,gap:0,snap:1.8},{L:.74,k:.3,gap:.5,snap:1.05},{L:1.15,k:.5,gap:3.2,snap:1.2,un:.35},{L:.34,k:.66,gap:0,snap:2},{L:1.05,k:.68,gap:.15,snap:1.6}];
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
export function engineLoop(P,kind,{sys=0,head=0,seed=1,load=0}={},rpm=1500){
  const K=KIND[kind],S=SYSTEM[sys],H=HEADER[head],out=new Float32Array(SIZE),R=rnd(seed*7919+kind.length*31+11),N=SIZE;
  if(K.ev){for(let i=0;i<N;i++){const t=i/N;out[i]=.5*Math.sin(6.2832*420*t)+.22*Math.sin(6.2832*843*t)+.1*Math.sin(6.2832*1270*t)}return{data:out,rpm:1500}}
  const C=cyclesAt(rpm),cyc=N/C,p=new Float64Array(N),q0=hash(seed+kind),off=K.fire.map((f,i)=>((q0>>(i*3))%7-3)/3),amp=K.fire.map((f,i)=>1+(((q0>>(i*2))%5-2)/2)*(.05+.1*K.growl+(H.un||0)));
  const rise=RATE*.00035/H.snap,fall=Math.min(cyc/K.n*.42,RATE*.0034*(1+K.dark))/Math.sqrt(H.snap);
  for(let c=0;c<C;c++)for(let j=0;j<K.n;j++){const at=(c+K.fire[j]/K.n)*cyc+off[j]*H.gap*RATE/1000+(R()-.5)*cyc*.004,a=amp[j]*(.9-.12*load+(.2+.24*load)*R())*(K.half&&j%2?1-K.half:1)*(K.lope?1-K.lope*Math.max(0,1-rpm/2600)*(.5+.5*Math.sin(c*2.4+j*.3)):1),i0=Math.floor(at),fr=at-i0,L=Math.ceil(fall*7);
    for(let i=0;i<L;i++){const x=i-fr;if(x<0)continue;const w=a*(1-Math.exp(-x/rise))*(Math.exp(-x/fall)-.42*Math.exp(-x/(fall*2.4)));p[(i0+i+N)%N]+=w*(1+(R()-.5)*(.16+.3*K.growl)*H.snap*(1+load*1.4))}
    if(K.knock)for(let i=0;i<RATE*.003;i++)p[(i0+i+N)%N]+=(R()-.5)*K.knock*.5*Math.exp(-i/(RATE*.0008))}
  // the first length of pipe throws part of each pulse back, upside down
  const d=Math.max(2,Math.round(2*H.L/430*RATE)),x=new Float64Array(N);for(let z=0;z<2*N;z++){const i=z%N;x[i]=p[i]-H.k*x[(i-d+N)%N]*.82}
  let m=0;for(const v of x)m+=v;m/=N;for(let i=0;i<N;i++)x[i]-=m;
  const tune=.88+.24*((q0%97)/96),B=K.body.map((f,i)=>[f*tune,[1.5+K.growl,1.1,1.1-K.dark][i],[.5,.45,.6][i]]),top=(1900+3900*(1-K.dark))*(.6+.4*S.open);
  const y=through(P,S.mix,f=>{if(f<18)return 0;let g=.32;for(const[b,k,w]of B){const u=Math.log2(f/b)/w;g+=k*Math.exp(-u*u)}return g*eqAt(K.eq,f)*Math.max(.5,f/140)**(S.hi*(1.12-.4*K.dark))/(1+(f/top)**4)**.5*(f<45?(f-18)/27:1)},x);
  let r=0;for(const v of y)r+=v*v;r=Math.sqrt(r/N)||1;
  // blower or turbine: a tone that turns a whole number of times in the loop, stronger with the revs
  if(K.whine){const w=Math.round(K.whine[0]*2*C),g=r*1.41*K.whine[1]*Math.min(3,.6+rpm/2200);for(let i=0;i<N;i++){const u=6.283185307*w*i/N;y[i]+=g*(Math.sin(u)+.35*Math.sin(2*u))}}
  // the foot down: the gas rushes with every pulse and the edge gets rough; some boxes are rough all the time
  const ro=(S.rasp||0)+load*(.7+.5*K.growl);if(ro){let h=0;for(let i=0;i<N;i++){const v=y[i]/r,z=(R()-.5)*Math.max(0,v)**1.4*ro*2.6;h+=(z-h)*.62;y[i]+=h*r}}
  let s=0;for(let i=0;i<N;i++){out[i]=Math.tanh(y[i]/r*S.edge*.4*(1+load*.75))+(load?.12*load*Math.tanh(y[i]/r*3):0);s+=out[i]}s/=N;r=0;for(let i=0;i<N;i++){out[i]-=s;r+=out[i]*out[i]}r=.26/Math.sqrt(r/N);for(let i=0;i<N;i++)out[i]=Math.max(-1,Math.min(1,out[i]*r));return{data:out,rpm:rpmOf(C)}}
// unburnt fuel going off in the pipe: 0 crackle, 1 pop, 2 bang, 3 a deep thump («طخ»), 4 a dry metallic crack. A crack, the pipe ringing after it, then the street answering
const SHOT={rise:[.0005,.0009,.0019,.0026,.0004],hiss:[.005,.010,.022,.016,.006],amt:[.9,1,1.1,.75,1.2],mix:[[.1,.7,.6,.1,0],[.15,.45,.8,.7,0],[.15,.45,.8,.7,0],[.45,.7,.3,.75,.2],[0,.1,1,.35,0]],low:[.2,1.1,2.6,3.6,.5],at:[260,150,85,68,420],top:[7000,8000,9000,3600,11000],len:[.16,.3,.62,.5,.24],echo:[0,1,2,1.6,.7]};
export function pop(P,size=1,seed=1){const Q=SHOT,R=rnd(seed*104729+size*17+3),x=new Float64Array(SIZE),n=size===2||size===3?1:1+(R()*2|0);for(let k=0;k<n;k++){const at=8+Math.floor(k*RATE*(.012+.02*R())),a=k?.6*R()+.2:1,w=RATE*Q.rise[size]*(.8+.5*R());for(let i=0;i<w*9;i++){const u=i/w;x[at+i]+=a*(u<1?u:Math.exp(1-u)*(1.35-u*.38))}const l=RATE*Q.hiss[size];for(let i=0;i<l*5;i++)x[at+i]+=(R()-.5)*a*Q.amt[size]*Math.exp(-i/l)}
  const y=through(P,Q.mix[size],f=>f<28?0:(1+Q.low[size]*Math.exp(-((Math.log2(f/Q.at[size])/.8)**2)))/(1+(f/Q.top[size])**4)**.5,x),L=Math.floor(RATE*Q.len[size]),o=new Float32Array(L);
  let lp=0;const e=[[.043,.16],[.071,.12],[.118,.1],[.19,.07]];for(let i=0;i<L;i++){let v=y[i];if(Q.echo[size])for(const[t,g]of e){const j=i-Math.floor(t*RATE*(.8+.4*((seed*7)%5)/4));if(j>0)v+=y[j]*g*Q.echo[size]*.6}lp+=(v-lp)*.75;o[i]=lp}let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<L;i++)o[i]=Math.tanh(o[i]/m*1.8)/.947*Math.min(1,(L-i)/(L*.3));return o}
