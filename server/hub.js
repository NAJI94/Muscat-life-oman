// The one book everybody shares: online accounts, who sits in which group, friends, blocks, reports, and what the owner of the game may do.
import {account,place,R,talkFine,settle,fromSolo,tune,wage} from '../src/online/rules.js';
import {nameKey} from './names.js';
const HOLD=120000,KICK=600000,DAY=86400000,MAXF=60;
const word=(n,a='abcdefghijkmnpqrstuvwxyz23456789')=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>a[b%a.length]).join('');
const isUid=u=>typeof u==='string'&&/^[\w-]{6,128}$/.test(u),WHY=['كلام مسيء','مضايقة','غش','اسم غير لائق','شي ثاني'];
export class HubCore{constructor(store,room,now=Date.now){this.s=store;this.room=room;this.now=now;this.rooms=null}
  day(){return Math.floor((this.now()+14400000)/DAY)}                         // a day begins at midnight in Muscat
  async load(){if(!this.rooms){const r=new Map(await this.s.get('rooms')||[]);this.rooms=r}return this.rooms}
  async keep(){await this.s.put('rooms',[...this.rooms])}
  acc(uid){return this.s.get('a:'+uid)}put(a){return this.s.put('a:'+a.uid,a)}
  async rules(){return this.cfg??={...R,...(await this.s.get('cfg')||{})}}
  // a message that broke the rules, told by the group it was sent in
  async bad(uid,kind,text){const a=await this.acc(uid);if(!a)return null;const r=await this.rules(),d=this.day(),w=talkFine(a,kind,d,this.now(),r),L=await this.s.get('bad')||[];L.unshift({id:word(10),at:this.now(),u:uid,n:a.name,k:kind,t:text,c:w.cost});await this.s.put('bad',L.slice(0,150));await this.put(a);return{cost:w.cost,warn:w.warn,...this.pub(a),mute:w.mute?a.mute:0}}
  async paid(uid,n){const a=await this.acc(uid);if(!a)return null;const got=wage(a,n,this.day(),await this.rules());await this.put(a);return{got,...this.pub(a)}}
  live(r){const t=this.now();for(const u in r.seat)if(r.seat[u]&&r.seat[u]<t)delete r.seat[u];return Object.keys(r.seat).length}
  at(uid){for(const[id,r]of this.rooms){this.live(r);if(uid in r.seat)return[id,r]}return null}
  // a group that was restarted forgets to say who left; ask it before trusting the count
  async check(id,r){let on=[];try{on=await this.room(id).roster()}catch{}const t=this.now();for(const u in r.seat)if(!r.seat[u]&&!on.includes(u))r.seat[u]=(r.in?.[u]||0)+30000>t?0:t+HOLD;this.live(r);return Object.keys(r.seat).length}
  tidy(){for(const[id,r]of this.rooms)if(!this.live(r))this.rooms.delete(id)}
  pub(a){return{cash:a.cash,debt:a.debt,out:a.out,mute:a.mute||0}}
  async join(p,b){await this.load();if(!isUid(p.uid))return{no:'bad'};const t=this.now(),v=await this.s.get('v');if(v?.shut)return{no:'shut',note:v.note||''};
    let a=await this.acc(p.uid);if(!a)a=account(p.uid,p.sex,this.day());a.name=p.name;a.sex=p.sex;a.seen=t;if(a.stop){await this.put(a);return{no:'stop'}}if(a.kick>t){await this.put(a);return{no:'kick',ms:a.kick-t}}if(a.out){await this.put(a);return{no:'debt',...this.pub(a)}}
    await this.put(a);const nk='n:'+nameKey(p.name);if(await this.s.get(nk)!==p.uid)await this.s.put(nk,p.uid);if(a.nk&&a.nk!==nk&&await this.s.get(a.nk)===p.uid)await this.s.delete(a.nk);if(a.nk!==nk){a.nk=nk;await this.put(a)}
    const mine=this.at(p.uid),mode=b.mode;let id='',code='';
    if(mode==='back'&&mine)id=mine[0];
    else if(mode==='code'){code=String(b.code||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);const q=[...this.rooms].find(([,r])=>r.code&&r.code===code);if(!q)return{no:'gone'};id=q[0]}
    else if(mode==='friend'){const f=(a.friends||[]).includes(b.friend)&&this.at(b.friend);if(!f)return{no:'gone'};id=f[0]}
    else if(mode==='private'){id=word(12);code=word(5,'ABCDEFGHJKMNPQRSTUVWXYZ');this.rooms.set(id,{code,seat:{},in:{}})}
    if(id&&mode!=='private'){const r=this.rooms.get(id);await this.check(id,r);if(!(p.uid in r.seat)&&Object.keys(r.seat).length>=R.room)return{no:'full'}}
    if(!id){const no=new Set;for(const[rid,r]of this.rooms)if(!r.code)for(const u in r.seat)if((a.block||[]).includes(u)||(await this.acc(u))?.block?.includes(p.uid)){no.add(rid);break}
      for(let i=0;i<4&&!id;i++){const L=[...this.rooms].filter(([k])=>!no.has(k)).map(([k,r])=>({id:k,code:r.code,n:Object.keys(r.seat).filter(u=>u!==p.uid&&(!r.seat[u]||r.seat[u]>t)).length})),q=place(L);if(q.fresh)break;await this.check(q.id,this.rooms.get(q.id));const n=Object.keys(this.rooms.get(q.id).seat).filter(u=>u!==p.uid).length;if(n<R.room)id=q.id;else no.add(q.id)}
      if(!id){id=word(12);this.rooms.set(id,{code:'',seat:{},in:{}})}}
    const r=this.rooms.get(id);r.seat[p.uid]=0;(r.in??={})[p.uid]=t;           // the seat is taken before anything else is waited for
    if(mine&&mine[0]!==id){delete mine[1].seat[p.uid];try{await this.room(mine[0]).drop(p.uid,'other')}catch{}}this.tidy();await this.keep();const tk=word(28);await this.room(id).expect({t:tk,room:id,code:r.code||'',uid:p.uid,name:p.name,sex:p.sex,mute:a.mute||0,block:a.block||[],words:(await this.rules()).words||[]});
    return{room:id,t:tk,code:r.code||'',...this.pub(a),block:a.block||[],friends:a.friends||[]}}
  async left(id,uid){await this.load();const r=this.rooms.get(id);if(!r||!(uid in r.seat))return;r.seat[uid]=this.now()+HOLD;await this.keep()}
  async card(u){const a=await this.acc(u);if(!a)return null;const q=this.at(u),on=!!q&&!q[1].seat[u];return{u,n:a.name,s:a.sex,on,n8:on?Object.keys(q[1].seat).length:0}}
  async act(k,uid,b){await this.load();const a=await this.acc(uid);if(!a)return k==='erase'?{ok:1}:{no:'new'};a.friends??=[];a.ask??=[];a.block??=[];const o=b.u;
    if(k==='me')return{...this.pub(a),stop:!!a.stop,max:(await this.rules()).debt,left:a.soloDay===this.day()?Math.max(0,R.fromSolo-a.solo):R.fromSolo};
    // debt: from what he has here, or from the money of playing alone (for debt only, and only so much a day)
    if(k==='pay'){const n=+b.n,r=await this.rules(),got=b.from==='solo'?fromSolo(a,n,n,this.day(),r):settle(a,n,r);if(got)await this.put(a);return got?{got,...this.pub(a)}:{no:a.debt>0?'limit':'nodebt'}}
    // the player deletes his account: his seat, his name, his money, and every place another player's page mentions him
    if(k==='erase'){const q=this.at(uid);if(q){try{await this.room(q[0]).drop(uid,'other')}catch{}delete q[1].seat[uid];await this.keep()}const cut=async u=>{const c=await this.acc(u);if(!c)return;for(const f of['friends','ask','block'])c[f]=(c[f]||[]).filter(v=>v!==uid);await this.put(c)};
      for(const key of(await this.s.list({prefix:'a:'})).keys())if(key!=='a:'+uid)await cut(key.slice(2));if(a.nk&&await this.s.get(a.nk)===uid)await this.s.delete(a.nk);await this.s.delete('a:'+uid);for(const n of['rep','bad'])await this.s.put(n,(await this.s.get(n)||[]).filter(r=>r.u!==uid&&r.by!==uid));const g=await this.s.get('gone')||[];g.unshift({n:a.name,at:this.now()});await this.s.put('gone',g.slice(0,40));return{ok:1}}
    if(k==='friends'){const f=[],s=[];for(const u of a.friends){const c=await this.card(u);if(c)f.push(c)}for(const u of a.ask){const c=await this.card(u);if(c)s.push({u,n:c.n,s:c.s})}const bl=[];for(const u of a.block){const c=await this.card(u);if(c)bl.push({u,n:c.n})}return{friends:f,ask:s,block:bl}}
    if(k==='ask'){let u=o;if(!u&&typeof b.name==='string')u=await this.s.get('n:'+nameKey(b.name.slice(0,20)));if(!isUid(u))return{no:'who'};if(u===uid)return{no:'self'};const c=await this.acc(u);if(!c)return{no:'who'};if(a.friends.includes(u))return{no:'already',n:c.name};if(a.friends.length>=MAXF)return{no:'many'};if((c.block||[]).includes(uid)||a.block.includes(u))return{no:'who'};
      if(a.ask.includes(u))return this.act('answer',uid,{u,yes:true});c.ask??=[];if(!c.ask.includes(uid)){if(c.ask.length>=40)return{no:'many'};c.ask.push(uid);await this.put(c)}return{ok:1,n:c.name}}
    if(!isUid(o)||o===uid)return{no:'who'};const c=await this.acc(o);if(!c)return{no:'who'};
    if(k==='answer'){if(!a.ask.includes(o))return{no:'gone'};a.ask=a.ask.filter(u=>u!==o);if(b.yes===true&&a.friends.length<MAXF&&(c.friends||[]).length<MAXF){a.friends.push(o);c.friends=[...(c.friends||[]).filter(u=>u!==uid),uid];c.ask=(c.ask||[]).filter(u=>u!==uid);await this.put(c)}await this.put(a);return{ok:1,n:c.name}}
    if(k==='unfriend'){a.friends=a.friends.filter(u=>u!==o);c.friends=(c.friends||[]).filter(u=>u!==uid);await this.put(a);await this.put(c);return{ok:1}}
    if(k==='block'){if(b.off===true)a.block=a.block.filter(u=>u!==o);else{if(!a.block.includes(o))a.block=[...a.block,o].slice(-100);a.friends=a.friends.filter(u=>u!==o);a.ask=a.ask.filter(u=>u!==o);c.friends=(c.friends||[]).filter(u=>u!==uid);c.ask=(c.ask||[]).filter(u=>u!==uid);await this.put(c)}await this.put(a);const q=this.at(uid);if(q)try{await this.room(q[0]).setBlock(uid,a.block)}catch{}return{ok:1,block:a.block}}
    if(k==='report'){const d=this.day();if(a.repDay!==d){a.repDay=d;a.reps=0}if(a.reps>=10)return{no:'many'};a.reps++;await this.put(a);let said=[];const q=this.at(o);if(q)try{said=await this.room(q[0]).lines(o)}catch{}const w=WHY[b.why|0]||WHY[4],L=await this.s.get('rep')||[];L.unshift({id:word(10),at:this.now(),by:uid,byN:a.name,u:o,n:c.name,w,said});await this.s.put('rep',L.slice(0,200));return{ok:1}}
    return{no:'path'}}
  // the owner's page
  async admin(k,b){await this.load();if(k==='all'){const rooms=[];for(const[id,r]of this.rooms){await this.check(id,r);const who=[];for(const u in r.seat){const a=await this.acc(u);if(a)who.push({u,n:a.name,away:!!r.seat[u],mute:a.mute||0})}if(who.length)rooms.push({id,code:r.code||'',who})}this.tidy();await this.keep();const v=await this.s.get('v')||{};return{rooms,rep:await this.s.get('rep')||[],shut:!!v.shut,note:v.note||'',bad:(await this.s.get('bad')||[]).slice(0,60),gone:await this.s.get('gone')||[],cfg:(({fines,debt,work,words})=>({fines,debt,work,words:words||[]}))(await this.rules())}}
    if(k==='cfg'){const o=tune(b,await this.s.get('cfg')||{});await this.s.put('cfg',o);this.cfg=null;for(const id of this.rooms.keys())try{await this.room(id).setWords(o.words||[])}catch{}return{ok:1}}
    if(k==='refund'){const L=await this.s.get('bad')||[],q=L.find(x=>x.id===b.id);if(!q||q.back)return{no:'gone'};const a=await this.acc(q.u);if(a){const d=Math.min(a.debt,q.c);a.debt=Math.round((a.debt-d)*100)/100;a.cash=Math.round((a.cash+q.c-d)*100)/100;if(a.debt<=(await this.rules()).back)a.out=false;await this.put(a)}q.back=1;await this.s.put('bad',L);return{ok:1}}
    if(k==='find'){const u=isUid(b.u)&&b.u;const a=u&&await this.acc(u);if(!a)return{no:'who'};const q=this.at(u);return{u,n:a.name,on:!!q&&!q[1].seat[u],stop:!!a.stop,friends:(a.friends||[]).length,...this.pub(a)}}
    if(k==='shut'){await this.s.put('v',{shut:b.on===true,note:String(b.note||'').slice(0,200)});if(b.on===true)for(const[id,r]of this.rooms)for(const u in r.seat)try{await this.room(id).drop(u,'stop')}catch{}return{ok:1}}
    if(k==='say'){const m=String(b.m||'').trim().slice(0,200);if(!m)return{no:'bad'};let n=0;for(const id of this.rooms.keys())try{await this.room(id).say(m);n++}catch{}return{ok:1,n}}
    if(k==='done'){const L=await this.s.get('rep')||[];await this.s.put('rep',L.filter(r=>r.id!==b.id));return{ok:1}}
    if(!isUid(b.u))return{no:'who'};const a=await this.acc(b.u);if(!a)return{no:'who'};const q=this.at(b.u),room=q&&this.room(q[0]);
    if(k==='mute'){const m=Math.min(43200,Math.max(0,+b.min||0));a.mute=m?this.now()+m*60000:0;await this.put(a);if(room)try{await room.setMute(b.u,a.mute)}catch{}return{ok:1,mute:a.mute}}
    if(k==='kick'){a.kick=this.now()+KICK;await this.put(a);if(room){try{await room.drop(b.u,'kick')}catch{}delete q[1].seat[b.u];await this.keep()}return{ok:1}}
    if(k==='stop'){a.stop=b.on===true;if(!a.stop)a.kick=0;await this.put(a);if(a.stop&&room){try{await room.drop(b.u,'stop')}catch{}delete q[1].seat[b.u];await this.keep()}return{ok:1}}
    if(k==='money'){const n=(v,m)=>typeof v==='number'&&Number.isFinite(v)?Math.min(m,Math.max(0,Math.round(v*100)/100)):null,c=n(b.cash,1e8),d=n(b.debt,1e7);if(c!==null)a.cash=c;if(d!==null){a.debt=d;const r=await this.rules();a.out=d>r.debt||a.out&&d>r.back}await this.put(a);return{ok:1,...this.pub(a)}}
    return{no:'path'}}}
