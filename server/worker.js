// The server of playing together. Worker = the door (who are you, are you allowed), Hub = one book for everybody (accounts, friends, groups,
// reports), Room = one group of up to eight, passing on where each one is. Nothing a player sends is trusted: it is measured, cut and checked.
import {DurableObject} from 'cloudflare:workers';
import {whois} from './token.js';
import {HubCore} from './hub.js';
import {RoomCore} from './room.js';import {shopMoney} from '../src/online/shop.js';
const HEAD=(env,o)=>({'access-control-allow-origin':env.SITE,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST','access-control-max-age':'86400','vary':'origin','cache-control':'no-store',...o});
const send=(env,j,status=200)=>new Response(JSON.stringify(j),{status,headers:HEAD(env,{'content-type':'application/json'})});
const shopsOf=t=>{try{return shopMoney(JSON.parse(t).shops)}catch{return 0}};
// name, sex, the shops he owns and a stop by the owner come from the player's own record, read with his own ticket
async function record(env,uid,token){const r=await fetch(`https://firestore.googleapis.com/v1/projects/${env.PROJECT}/databases/(default)/documents/players/${uid}?mask.fieldPaths=name&mask.fieldPaths=sex&mask.fieldPaths=ban&mask.fieldPaths=save`,{headers:{authorization:'Bearer '+token}});if(!r.ok)return null;const f=(await r.json()).fields||{};return{name:String(f.name?.stringValue||'').slice(0,20),sex:f.sex?.stringValue==='f'?'f':'m',ban:f.ban?.booleanValue===true,rate:shopsOf(f.save?.stringValue)}}
export default{async fetch(req,env){const u=new URL(req.url);if(req.method==='OPTIONS')return new Response(null,{headers:HEAD(env)});
  if(u.pathname==='/')return send(env,{ok:true,game:'muscat-life'});
  if(u.pathname==='/ws'){if(req.headers.get('upgrade')!=='websocket')return send(env,{no:'ws'},426);if(req.headers.get('origin')!==env.SITE)return send(env,{no:'origin'},403);const id=u.searchParams.get('r')||'';if(!/^[a-z0-9]{8,24}$/.test(id))return send(env,{no:'gone'},404);return env.ROOM.get(env.ROOM.idFromName(id),{locationHint:'me'}).fetch(req)}
  if(req.method!=='POST')return send(env,{no:'path'},404);
  const most=u.pathname.startsWith('/admin/')?60000:8000;if(+(req.headers.get('content-length')||0)>most)return send(env,{no:'big'},413);
  const token=(req.headers.get('authorization')||'').replace(/^Bearer /,''),uid=await whois(token,env.PROJECT);if(!uid)return send(env,{no:'login'},401);
  let b={};try{const t=await req.text();if(t.length>most)return send(env,{no:'big'},413);b=JSON.parse(t||'{}')}catch{return send(env,{no:'bad'},400)}if(!b||typeof b!=='object')b={};
  const hub=env.HUB.get(env.HUB.idFromName('main'),{locationHint:'me'}),path=u.pathname.slice(1);
  try{if(path.startsWith('admin/')){if(uid!==env.ADMIN)return send(env,{no:'admin'},403);return send(env,await hub.admin(path.slice(6),b))}
    if(path==='join'){const p=await record(env,uid,token);if(!p||!p.name)return send(env,{no:'record'},409);if(p.ban)return send(env,{no:'ban'},403);return send(env,await hub.join({uid,...p},b))}
    if(['me','friends','ask','answer','unfriend','block','report','pay','erase','buy','house','till','gift','top','oops','who','chat','write','invite','treat','seen','news'].includes(path)){let r=await hub.act(path,uid,b);/* his first look at his friends: the account is made from his own record */if(r.no==='new'&&['friends','who','ask'].includes(path)){const p=await record(env,uid,token);if(!p||!p.name)return send(env,{no:'record'},409);if(p.ban)return send(env,{no:'ban'},403);await hub.greet({uid,...p});r=await hub.act(path,uid,b)}return send(env,r)}
    return send(env,{no:'path'},404)}catch(e){console.error(path,e?.stack||e);return send(env,{no:'server'},500)}}};
export class Hub extends DurableObject{constructor(ctx,env){super(ctx,env);this.core=new HubCore(ctx.storage,id=>env.ROOM.get(env.ROOM.idFromName(id),{locationHint:'me'}))}
  join(p,b){return this.core.join(p,b)}greet(p){return this.core.greet(p)}act(k,uid,b){return this.core.act(k,uid,b)}admin(k,b){return this.core.admin(k,b)}left(room,uid){return this.core.left(room,uid)}bad(u,k,t){return this.core.bad(u,k,t)}paid(u,n,k,x){return this.core.paid(u,n,k,x)}}
export class Room extends DurableObject{constructor(ctx,env){super(ctx,env);const hub=()=>env.HUB.get(env.HUB.idFromName('main'));this.core=new RoomCore(ctx,(room,uid)=>hub().left(room,uid),Date.now,{bad:(...a)=>hub().bad(...a),paid:(...a)=>hub().paid(...a)})}
  tell(u,o){return this.core.tell(u,o)}expect(t){return this.core.expect(t)}roster(){return this.core.roster()}drop(uid,why){return this.core.drop(uid,why)}setMute(uid,t){return this.core.setMute(uid,t)}setBlock(uid,L){return this.core.setBlock(uid,L)}say(m){return this.core.say(m)}setWords(L){return this.core.setWords(L)}lines(u){return this.core.lines(u)}
  async fetch(req){const p=await this.core.enter(new URL(req.url).searchParams);if(!p)return new Response('gone',{status:403});const[a,b]=Object.values(new WebSocketPair);this.ctx.acceptWebSocket(b,[p.uid]);await this.core.open(b,p);return new Response(null,{status:101,webSocket:a})}
  webSocketMessage(ws,m){return this.core.message(ws,m)}async webSocketClose(ws,c){try{ws.close(c===1005||c===1006?1000:c)}catch{}await this.core.closed(ws)}webSocketError(ws){return this.core.closed(ws)}}
