// When the graphics card falls over, the browser keeps 3D away from the page for up to two minutes. This waits, tries again by itself, and says so.
const KEY='muscat-life-glt',WAIT=[6,15,40,70,125];
const get=()=>{try{return+sessionStorage.getItem(KEY)||0}catch{return 9}},put=n=>{try{n?sessionStorage.setItem(KEY,n):sessionStorage.removeItem(KEY)}catch{}};
/** seconds until try n, or -1 when waiting no longer helps */
export const pauseFor=n=>WAIT[n]??-1;
export const alive=()=>put(0);
export function noCard(play,lead,reload=()=>location.reload()){const n=get();let left=pauseFor(n);play.disabled=false;play.onclick=()=>{put(n+1);reload()};
  const say=()=>{if(left<0){play.textContent='جرّب مرة ثانية';lead.textContent='كرت الشاشة ما يستجيب. سكّر المتصفح كامل وافتحه من جديد. تقدمك محفوظ.';return}
    play.textContent='جرّب الحين';lead.textContent=`كرت الشاشة يرتاح شوي. نفتح اللعبة من نفسها بعد ${left} ث. تقدمك محفوظ.`;if(left--<=0){put(n+1);reload();return}setTimeout(say,1000)};say()}
