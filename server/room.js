// One group. Positions are passed on as they come and never stored; only what a newcomer must know (looks and vehicle) is kept.
export const PHRASES=30,LIMIT={m:14,burst:30,look:1800},BOX=12000,FAR=260;
const num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):null;
/** a position: [kind, x, y, z, heading, speed, pose, extra] ; null when it is not one */
export function cleanPos(p){if(!Array.isArray(p)||p.length<7||p.length>9)return null;const k=num(p[0],0,2),x=num(p[1],-BOX,BOX),y=num(p[2],-30,120),z=num(p[3],-BOX,BOX),h=num(p[4],-1e4,1e4),v=num(p[5],-140,140),s=num(p[6],0,255);if([k,x,y,z,h,v,s].includes(null))return null;const r=(n,d)=>Math.round(n*d)/d;const o=[k|0,r(x,100),r(y,100),r(z,100),r(h,1000),r(v,10),s|0];if(p.length>7){const e=num(p[7],-2,2);if(e===null)return null;o.push(r(e,100))}return o}
/** looks and vehicle: small, plain data only — text, numbers, short lists. The game checks every value again before using it */
export function cleanLook(o,d=0){if(o===null||typeof o==='boolean')return o;if(typeof o==='number')return Number.isFinite(o)?o:0;if(typeof o==='string')return o.slice(0,40).replace(/[<>&"'`]/g,'');if(d>4||typeof o!=='object')return null;if(Array.isArray(o))return o.slice(0,40).map(v=>cleanLook(v,d+1));const r={};for(const k of Object.keys(o).slice(0,60))if(/^\w{1,24}$/.test(k)&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')r[k]=cleanLook(o[k],d+1);return r}
export class RoomCore{constructor(ctx,left,now=Date.now){this.ctx=ctx;this.left=left;this.now=now;this.live=new Map}
  get sockets(){return this.ctx.getWebSockets()}
  who(ws){try{return ws.deserializeAttachment()}catch{return null}}
  out(ws,o){try{ws.send(typeof o==='string'?o:JSON.stringify(o))}catch{}}
  all(o,but){const s=JSON.stringify(o);for(const w of this.sockets){const p=this.who(w);if(p&&!p.gone&&w!==but)this.out(w,s)}}
  async expect(t){await this.ctx.storage.put('t:'+t.t,{...t,till:this.now()+30000});if(!this.id){this.id=t.room;await this.ctx.storage.put('id',t.room)}}
  async enter(q){const k='t:'+(q.get('t')||''),t=await this.ctx.storage.get(k);if(!t)return null;await this.ctx.storage.delete(k);return t.till>=this.now()?t:null}
  async open(ws,t){for(const w of this.sockets){const p=this.who(w);if(w!==ws&&p?.uid===t.uid&&!p.gone){w.serializeAttachment({...p,gone:1});try{w.close(4001,'other')}catch{}}}
    const me={uid:t.uid,name:t.name,sex:t.sex,mute:t.mute||0,block:t.block||[]};ws.serializeAttachment(me);const L=await this.ctx.storage.list({prefix:'l:'}),people=[];for(const w of this.sockets){const p=this.who(w);if(w===ws||!p||p.gone)continue;const v=this.live.get(p.uid);people.push({u:p.uid,n:p.name,s:p.sex,l:L.get('l:'+p.uid)||null,p:v?.p||null})}
    this.out(ws,{k:'hi',u:t.uid,room:t.room,code:t.code||'',at:this.now(),people});this.all({k:'in',u:t.uid,n:t.name,s:t.sex,l:L.get('l:'+t.uid)||null},ws)}
  async roster(){return this.sockets.map(w=>this.who(w)).filter(p=>p&&!p.gone).map(p=>p.uid)}
  async drop(uid,why){for(const w of this.sockets){const p=this.who(w);if(p?.uid===uid&&!p.gone){try{w.close(why==='kick'?4003:why==='stop'?4004:4001,why)}catch{}await this.closed(w)}}}
  async setMute(uid,t){for(const w of this.sockets){const p=this.who(w);if(p?.uid===uid){w.serializeAttachment({...p,mute:t});this.out(w,{k:'mute',t})}}}
  async setBlock(uid,L){for(const w of this.sockets){const p=this.who(w);if(p?.uid===uid)w.serializeAttachment({...p,block:L})}}
  async say(m){this.all({k:'note',m})}
  async message(ws,raw){const me=this.who(ws);if(!me||me.gone||typeof raw!=='string'||raw.length>4000)return;const t=this.now();let v=this.live.get(me.uid);if(!v)this.live.set(me.uid,v={n:0,s:t,far:0});
    if(t-v.s>=1000){v.s=t;v.n=0}if(++v.n>LIMIT.m){if(v.n>LIMIT.burst*4){try{ws.close(4008,'fast')}catch{}await this.closed(ws)}return}
    let o;try{o=JSON.parse(raw)}catch{return}if(!o||typeof o!=='object')return;
    if(o.k==='p'){const p=cleanPos(o.p);if(!p)return;v.p=p;v.far=(v.far+1)%5;const s=JSON.stringify({k:'p',u:me.uid,p});for(const w of this.sockets){if(w===ws)continue;const q=this.who(w);if(!q||q.gone)continue;const a=this.live.get(q.uid)?.p;if(v.far&&a&&Math.hypot(a[1]-p[1],a[3]-p[3])>FAR)continue;this.out(w,s)}}
    else if(o.k==='l'){if(v.lt&&t-v.lt<700)return;v.lt=t;const l=cleanLook(o.l),s=JSON.stringify(l);if(!l||typeof l!=='object'||Array.isArray(l)||s.length>LIMIT.look)return;await this.ctx.storage.put('l:'+me.uid,l);this.all({k:'l',u:me.uid,l},ws)}
    else if(o.k==='w'){const i=num(o.i,0,PHRASES-1);if(i===null||me.mute>t||v.wt&&t-v.wt<1200)return;v.wt=t;const s=JSON.stringify({k:'w',u:me.uid,i:i|0});for(const w of this.sockets){const q=this.who(w);if(w!==ws&&q&&!q.gone&&!q.block?.includes(me.uid)&&!me.block?.includes(q.uid))this.out(w,s)}}}
  async closed(ws){const p=this.who(ws);if(!p||p.gone)return;ws.serializeAttachment({...p,gone:1});this.live.delete(p.uid);if(this.sockets.some(w=>{const q=this.who(w);return w!==ws&&q?.uid===p.uid&&!q.gone}))return;this.all({k:'out',u:p.uid},ws);const id=this.id||await this.ctx.storage.get('id');
    if(!this.sockets.some(w=>{const q=this.who(w);return w!==ws&&q&&!q.gone}))for(const k of(await this.ctx.storage.list({prefix:'l:'})).keys())await this.ctx.storage.delete(k);try{await this.left(id,p.uid)}catch{}}}
