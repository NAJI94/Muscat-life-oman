// Keeps a chosen level of graphics fluent. Everything that gives the picture its look stays on; when the graphics card falls behind,
// the picture is drawn with fewer dots and laid on the whole screen with its edges rebuilt (upscale.js), and when there is time to spare the dots come back.
// The smooth edges are the last thing to go: few dots with clean edges look far better on a big screen than many with ragged ones.
/** k: share of the dots in each direction, aa: samples per dot */
export const STEPS=[{k:1,aa:4},{k:.86,aa:4},{k:.77,aa:4},{k:.68,aa:4},{k:.67,aa:2},{k:.59,aa:2},{k:.52,aa:2}];
/** what the samples cost beside a picture without */
export const AACOST={0:1,2:1.35,4:1.7};
/** graphics built into the processor, or no graphics card at work at all */
export const chipOf=n=>/SwiftShader|llvmpipe|Basic Render|Software/i.test(n)?'none':/Intel(?!.*Arc)|UHD|Iris|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Radeon(\(TM\))? \d{3}M\b/i.test(n)?'shared':'own';
// part of the time does not depend on the number of dots
const cost=(gpu,a,b)=>gpu*(.3+.7*(STEPS[b].k/STEPS[a].k)**2*AACOST[STEPS[b].aa]/AACOST[STEPS[a].aa]);
/** which: called with the new step. floor: the last step allowed. tick() gives 'over' when even that is too slow or the dots are not the reason, 'spare' when everything fits with ease */
export function createBudget({step=1,which}){
  let at=step,fps=60,wait=3,slow=0,good=0,over=0,rich=0,lock=0,floor=STEPS.length-1,trial=null,rise=null;const bad=new Set;
  const go=(n,w=2.2)=>{n=Math.max(0,Math.min(floor,n));slow=good=0;wait=w;if(n!==at){at=n;which(n)}};
  return{get step(){return at},get fps(){return fps},
    reset(s,f=STEPS.length-1){floor=f;at=Math.min(s,f);fps=60;wait=3;slow=good=over=rich=lock=0;trial=rise=null;bad.clear();which(at)},
    /** raw: seconds since the last picture, gpu: milliseconds the card worked on one (0 when the browser does not tell) */
    tick(raw,gpu=0){if(raw>.7)return'';if((wait-=raw)>0){fps+=(1/Math.max(raw,.004)-fps)*.08;return''}fps+=(1/Math.max(raw,.004)-fps)*(raw>.1?.1:.04);if(lock>0)lock-=raw;if(rise&&(rise.t+=raw)>25)rise=null;
      if(fps<50){good=rich=0;if((slow+=raw)<1.1)return'';slow=0;
        if(rise){bad.add(rise.n);rise=null}
        // the card is not the one that is late
        if(lock>0||gpu&&gpu<Math.min(9,600/fps))return'over';
        // fewer dots did not help twice: something else holds the game up, and they come back
        if(!gpu&&trial?.n>1&&fps<trial.fps*1.07){lock=90;go(trial.from,3);trial=null;return'over'}
        if(at>=floor)return++over>1?'over':'';
        let n=at+(fps<32?2:1);if(gpu){n=at+1;while(n<floor&&cost(gpu,at,n)>14)n++}else{trial??={from:at,fps,n:0};trial.n++}
        go(n);return''}
      over=0;slow=0;if(fps<=56){good=Math.max(0,good-raw);return''}
      trial=null;good+=raw;if(at<=1)rich+=raw;const n=at-1;
      if(n>=0&&good>(gpu?5:12)&&lock<=0&&!bad.has(n)&&(gpu?cost(gpu,at,n)<(n?12:9):n>0)){rise={n,t:0};go(n,3);return''}
      if(rich>12&&(!gpu||gpu<10)){rich=0;return'spare'}return''}}}
/** how long the card really works on a picture, where the browser tells (Chrome and Edge on a computer) */
export function cardTime(gl){let x=null;try{x=gl.getExtension('EXT_disjoint_timer_query_webgl2')}catch{}const Q=[];let on=null,n=0,ms=0;return{get ms(){return ms},
  begin(){if(!x||on||Q.length>3||n++%3)return;on=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,on)},end(){if(!on)return;gl.endQuery(x.TIME_ELAPSED_EXT);Q.push(on);on=null},
  read(){while(Q.length&&gl.getQueryParameter(Q[0],gl.QUERY_RESULT_AVAILABLE)){const q=Q.shift(),off=gl.getParameter(x.GPU_DISJOINT_EXT),v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(!off&&v>0&&v<900)ms=ms?ms+(v-ms)*.12:v}return ms},clear(){ms=0}}}
