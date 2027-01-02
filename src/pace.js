// Even steps. The clock of a browser jitters by a millisecond or two and a late frame is often followed by an early one; moving the
// world by those raw gaps makes a steady car tremble. Each step here is a whole number of screen refreshes, and what is left over is paid back slowly.
export function evenly(){const R=[];let i=0,gap=1/60,debt=0;
  return raw=>{if(!(raw>0)||raw>.12){debt=0;return raw}R[i++%31]=raw;if(R.length>8&&i%8===0){const s=[...R].sort((a,b)=>a-b);let g=s[s.length>>2];gap=Math.min(.05,Math.max(1/165,g))}
    const n=Math.max(1,Math.round(raw/gap)),fit=Math.abs(raw-n*gap)<gap*.3,base=fit?n*gap:raw;debt+=raw-base;const pay=Math.max(-gap*.08,Math.min(gap*.08,debt*.15));debt-=pay;return Math.max(.001,base+pay)}}
/** a machine that cannot hold the full rate looks smoother at a steady half than at a wandering 35 to 45 */
export function halver(){let t=0,on=false,last=0;return{get on(){return on},set(v){on=v;t=0},
  watch(fps,floor,raw){if(!on&&floor&&fps>21&&fps<43){if((t+=raw)>5){on=true;return true}}else t=Math.max(0,t-raw);return false},
  skip(now){if(!on)return false;if(now-last<30.5)return true;last=now;return false}}}
