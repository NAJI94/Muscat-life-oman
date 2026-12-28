// The player's own account page: a new name, a new password, and help from the people behind the game.
import {nameProblem} from './names.js';
export const HELP='96895907074';
export const helpLink=(name,v)=>`https://wa.me/${HELP}?text=${encodeURIComponent(`السلام عليكم، أحتاج مساعدة في لعبة حياة مسقط.${name?`\nاسمي في اللعبة: ${name}`:''}${v?`\nالإصدار: ${v}`:''}\n`)}`;
// players must be able to know, before they type it, that the team keeps the password: worded kindly, never left out
export const SEEN='فريق اللعبة يحتفظ بكلمة السر عشان يرجّع لك حسابك إذا نسيتها. اختر كلمة للعبة بس.';
export const CHAT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200a8.700 8.700 0 0 0-7.500 13.100L3.300 20.700l4.500-1.200A8.700 8.700 0 1 0 12 3.200z"/><path d="M9.100 8.200c-.9.700-1 1.900-.3 3.200a8.300 8.300 0 0 0 3.500 3.400c1.300.7 2.500.5 3.100-.4l-1.800-1.500-1.100.7a6 6 0 0 1-2.300-2.300l.6-1.200z" class="f"/></svg>';
/** what is wrong with a change, or '' */
export function problem(k,v,me){if(!v.cur)return'اكتب كلمة السر الحالية أول';if(k==='name'){if(v.name.trim()===me)return'هذا اسمك الحين';return nameProblem(v.name)}
  if(v.a.length<6)return'كلمة السر الجديدة 6 أحرف أو أكثر';if(v.a.length>60)return'كلمة السر طويلة. 60 حرف أو أقل';if(v.a===v.cur)return'هذي نفس كلمة السر الحالية';return v.a!==v.b?'كلمة السر الجديدة ما تطابقت في الخانتين':''}
/** cloud steps of both changes, kept apart from the page so that they can be tested */
export async function change(k,v,me,cloud,put){await cloud.confirm(v.cur);const at=Date.now();
  if(k==='pass'){await cloud.newPass(v.a);await cloud.keep(v.a).catch(()=>{});put({k:'pass',from:'',to:'',by:'player',at});return{ok:1}}
  const from=me.name,to=v.name.trim();let login=true;try{await cloud.alias(to)}catch(e){if(e.code!=='PERMISSION_DENIED')throw e;login=false}
  me.name=to;me.nw=1;me.al=login?0:1;await cloud.keep(v.cur).catch(()=>{});put({k:'name',from,to,by:'player',at});return{ok:1,login,from}}
export function drawAccount(p,{me,cloud,esc,toast,done,put,play,version,remove}){
  const box=(id,l,ac,ph='')=>`<label for="${id}">${l}</label><span class="pwb"><input id="${id}" type="password" dir="ltr" maxlength="60" autocomplete="${ac}" placeholder="${ph}"><button type="button" class="eye" data-eye="${id}" aria-label="أظهر كلمة السر"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></svg></button></span>`,
    help=`<h2 style="margin-top:22px">تحتاج مساعدة؟</h2><p>مشكلة أو اقتراح؟ راسلنا.</p><div class="row"><a class="wa" href="${helpLink(me.name,version)}" target="_blank" rel="noopener">${CHAT}<span>راسلنا على الواتساب</span></a></div>`;
  const del=me.key?`<div class="acdel"><button class="dk" data-del="1">${cloud?.signedIn?'احذف حسابي':'احذف هذا اللاعب'}</button></div>`:'';
  if(!cloud?.signedIn){p.innerHTML=`<h2>حسابي</h2><p>${me.key?`«${esc(me.name)}» ما عنده حساب متصل على هذا الجهاز. اضغط «تابع اللعب» في الشاشة الرئيسية وفعّل الحساب، وبعدها تقدر تغيّر اسمك وكلمة السر من هنا.`:'سجّل اسمك أول من الشاشة الرئيسية، وبعدها تقدر تغيّر اسمك وكلمة السر من هنا.'}</p>${help}${del}`;p.onclick=e=>{if(e.target.closest('[data-del]'))remove()};return}
  p.innerHTML=`<h2>حساب ${esc(me.name)}</h2><p>كل ما عندك يبقى مثل ما هو.</p><div class="acc"><form data-f="name" class="ac"><h3>غيّر اسمك</h3><label for="acN">الاسم الجديد</label><input id="acN" maxlength="14" autocomplete="username" placeholder="${esc(me.name)}">${box('acC1','كلمة السر الحالية','current-password')}<p class="er" role="alert"></p><button class="go">احفظ الاسم</button></form>
  <form data-f="pass" class="ac"><h3>غيّر كلمة السر</h3>${box('acC2','كلمة السر الحالية','current-password')}${box('acA','كلمة السر الجديدة','new-password','كلمة من 6 أحرف أو أكثر')}${box('acB','اكتبها مرة ثانية','new-password')}<small>${SEEN}</small><p class="er" role="alert"></p><button class="go">احفظ كلمة السر</button></form></div>${help}${del}`;
  p.onclick=e=>{if(e.target.closest('[data-del]'))return remove();const b=e.target.closest('[data-eye]');if(!b)return;const i=p.querySelector('#'+b.dataset.eye),on=i.type==='password';i.type=on?'text':'password';b.classList.toggle('on',on);b.setAttribute('aria-label',on?'اخف كلمة السر':'أظهر كلمة السر')};
  for(const f of p.querySelectorAll('form'))f.onsubmit=async e=>{e.preventDefault();const k=f.dataset.f,$=i=>p.querySelector(i)?.value||'',v=k==='name'?{name:$('#acN'),cur:$('#acC1')}:{cur:$('#acC2'),a:$('#acA'),b:$('#acB')},er=f.querySelector('.er'),b=f.querySelector('.go'),t=b.textContent;er.textContent=problem(k,v,me.name);if(er.textContent)return;
    for(const q of p.querySelectorAll('form button'))q.disabled=true;b.textContent='اصبر شوي…';try{const r=await change(k,v,me,cloud,put);done(k);toast(k==='pass'?'تغيّرت كلمة السر. أجهزتك الثانية بتطلب الجديدة':r.login?`صار اسمك ${me.name}. ادخل به من أي جهاز`:`صار اسمك ${me.name}. الدخول من جهاز جديد يبقى بالاسم الأول حاليًا`,5200)}catch(x){er.textContent=x.message}
    for(const q of p.querySelectorAll('form button'))q.disabled=false;b.textContent=t}}
