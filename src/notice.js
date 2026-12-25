// Short messages: one calm style for all of them, at most two at a time, never over the hands or the road ahead.
// say() is a plain line, got() is the green tick that confirms something was bought, taken, eaten or put on.
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500"/></svg>';
export function createNotice(esc){
  const box=document.createElement('div');box.id='notes';box.setAttribute('role','status');document.body.append(box);let L=[];
  const drop=o=>{L=L.filter(q=>q!==o);clearTimeout(o.tm);o.e.classList.remove('on');setTimeout(()=>o.e.remove(),260)};
  function show(key,html,cls,ms){let o=L.find(q=>q.key===key);if(o){o.n++;const c=o.e.querySelector('.x');c.textContent='×'+o.n;c.hidden=cls!=='got'}
    else{const one=document.querySelector(':is(#menu,#phone,#tune,#deco):not([hidden])');while(L.length>(one?0:1))drop(L[0]);const e=document.createElement('p');e.className=cls;e.innerHTML=html+'<i class="x" hidden></i>';box.append(e);o={key,e,n:1};L.push(o);void e.offsetWidth;e.classList.add('on')}
    clearTimeout(o.tm);o.tm=setTimeout(()=>drop(o),ms);return o.e}
  return{box,say:(m,t=2600)=>show(String(m),`<span>${esc(m)}</span>`,'say',Math.max(t,900+String(m).length*52)),
    got:(what,sub='',ic='')=>show(what,`<em>${TICK}</em>${ic?`<b class="pi">${ic}</b>`:''}<span><b>${esc(what)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`,'got',2600),
    clear(){for(const o of[...L])drop(o)}}}
