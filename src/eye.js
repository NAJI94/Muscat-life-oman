// Is there really a picture? A phone can take the graphics card away from a page without telling it: the buttons stay, the clock runs, and
// behind them there is nothing. This looks at a few dots of every few pictures, without holding the game up, and says when they stay empty.
const AT=[[.5,.5],[.2,.3],[.8,.3],[.25,.7],[.75,.7],[.5,.12]];
/** all the dots are empty: nothing at all, or darker than the darkest night of the game */
export const empty=a=>{for(let i=0;i<a.length;i+=4)if(a[i]>1||a[i+1]>1||a[i+2]>1)return false;return true};
/** look() right after a picture was drawn to the screen; it answers how many looks in a row found nothing */
export function createEye(gl,every=2500){let buf=null,sync=null,next=0,n=0;const px=new Uint8Array(AT.length*4);
  const free=()=>{try{if(sync)gl.deleteSync(sync)}catch{}sync=null};
  return{get n(){return n},rest(){n=0;next=0;free()},
    look(now){if(gl.isContextLost())return n;try{
      if(sync){const s=gl.clientWaitSync(sync,0,0);if(s===gl.TIMEOUT_EXPIRED)return n;free();if(s===gl.WAIT_FAILED)return n;px.fill(9);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buf);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,px);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);n=empty(px)?n+1:0;next=now+(n?600:every);return n}
      if(now<next)return n;buf??=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buf);gl.bufferData(gl.PIXEL_PACK_BUFFER,px.length,gl.STREAM_READ);
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;AT.forEach(([x,y],i)=>gl.readPixels(w*x|0,h*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,i*4));gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}catch{free();next=now+20000}return n}}}
/* ---------- what went wrong on this device ---------- */
// A short list without names: what happened, on what kind of device, at what quality and near which place. It goes to the owner's page.
const KEY='muscat-life-oops',read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch{return[]}},write=a=>{try{a.length?localStorage.setItem(KEY,JSON.stringify(a)):localStorage.removeItem(KEY)}catch{}};
let told={};
export function oops(k,about={}){if((told[k]=(told[k]||0)+1)>3)return;const a=read();a.push({k:String(k).slice(0,12),at:Date.now(),...about});write(a.slice(-8))}
/** hands the list over; what could not be sent waits for the next time */
export async function sendOops(ask){const a=read();if(!a.length)return;const r=await ask('oops',{list:a});if(!r.no||r.no==='bad'){const sent=new Set(a.map(q=>q.k+q.at));write(read().filter(q=>!sent.has(q.k+q.at)))}}
/* how often the picture was lost in the last minutes: a page that loses it again and again must not go round in circles */
const LK='muscat-life-lost';
export function lostAgain(now=Date.now()){let a=[];try{a=JSON.parse(sessionStorage.getItem(LK))||[]}catch{}a=a.filter(t=>now-t<360000);a.push(now);try{sessionStorage.setItem(LK,JSON.stringify(a))}catch{return 9}return a.length}
