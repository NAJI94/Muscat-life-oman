// When many things are near at once (the house, the dog, a neighbour, the car, a job) they are all offered in one short list.
const S=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICON={
  job:S('<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>'),home:S('<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10.500 19v-5h3v5"/>'),
  door:S('<path d="M7 20V4h10v16M4.500 20h15M14 12h.01"/>'),car:S('<path d="M4 15.500v-3l2-5h12l2 5v3zM4 12.500h16M6.500 15.500v2M17.500 15.500v2"/>'),
  pet:S('<circle cx="7" cy="10" r="1.700"/><circle cx="12" cy="7.500" r="1.700"/><circle cx="17" cy="10" r="1.700"/><path d="M12 11.500c-2.600 0-4.600 3-4.600 5s2.300 1.900 4.600 1.900 4.600.1 4.600-1.900-2-5-4.600-5z"/>'),
  man:S('<circle cx="12" cy="8" r="3.400"/><path d="M5.500 19.500c.7-3.700 3.300-5.500 6.500-5.500s5.800 1.800 6.500 5.500"/>'),phone:S('<path d="M8 3.500h8a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 19V5A1.500 1.500 0 0 1 8 3.500zM11 17.500h2"/>'),
  bag:S('<path d="M5.500 8.500h13l-1 11h-11zM9 8.500V7a3 3 0 0 1 6 0v1.500"/>'),map:S('<path d="M12 20.500s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11z"/><circle cx="12" cy="9.500" r="2.300"/>'),
  fuel:S('<path d="M6 20V5h8v15M4.500 20h11M6 10.500h8M14 8l4 3v6.500a1.500 1.500 0 0 1-3 0V14"/>'),tool:S('<path d="M14.500 6.500a4 4 0 0 0-5 5L4 17l3 3 5.500-5.500a4 4 0 0 0 5-5L15 12l-3-3z"/>'),
  out:S('<path d="M10 5H5v14h5M10 12h10M16 8l4 4-4 4"/>'),hand:S('<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11V5a1.500 1.500 0 0 1 3 0v6V7a1.500 1.500 0 0 1 3 0v7c0 3.500-2 6-5 6s-4.300-1.500-6.500-5.500a1.400 1.400 0 0 1 2.500-1.500z"/>')};
// a label seen twice is one choice; the ones without a purpose of their own go last
export const tidy=L=>{const s=new Set;return L.filter(q=>q&&q.l&&!s.has(q.l)&&s.add(q.l))};
export function createChoices({esc,here,onOpen}){
  const el=document.createElement('section');el.id='pick';el.hidden=true;el.setAttribute('aria-label','وش تبي تسوي؟');document.body.append(el);let L=[],W=[],at=null;
  const close=()=>{el.hidden=true;L=[]};
  function open(near,more=[],wants=[]){W=wants;L=[...tidy([...near,null,...more])];if(!L.length)return;at=here();const n=tidy(near).length,b=(q,i)=>`<button data-i="${i}"><i>${ICON[q.ic]||ICON.door}</i><span>${esc(q.l)}</span>${i<9?`<kbd>${i+1}</kbd>`:''}</button>`;
    el.innerHTML=`<header><b>وش تبي تسوي؟</b><button class="px" data-x aria-label="إغلاق">✕</button></header><div class="pl">${n?`<h3>قريب منك</h3>${L.slice(0,n).map(b).join('')}`:''}${L.length>n?`<h3>وتقدر بعد</h3>${L.slice(n).map((q,i)=>b(q,i+n)).join('')}`:''}${W.length?`<h3>في خاطرك الحين</h3>${W.map((q,i)=>`<button class="wn" ${q.go?`data-w="${i}"`:'disabled'}><i>💛</i><span>${esc(q.t)}${q.n?`<small>${q.n}</small>`:''}</span>${q.go?'<small>دلّني</small>':''}</button>`).join('')}`:''}</div>`;el.hidden=false;el.querySelector('.pl').scrollTop=0;onOpen?.()}
  const go=i=>{const q=L[i];if(!q)return;close();q.fn()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.w!==undefined){const q=W[+b.dataset.w];close();return q.go()}b.dataset.x!==undefined?close():go(+b.dataset.i)});
  return{el,open,close,go,get on(){return!el.hidden},
    // it goes away by itself when he walks off
    step(ok){if(el.hidden)return;const p=here();if(!ok||p.k!==at.k||Math.hypot(p.x-at.x,p.z-at.z)>4)close()}}}
