// The management page inside the game: a frame over the whole screen that stays signed in as long as the game is open.
// It is reached by five taps on the version line in the settings; once its owner has signed in, the settings on that device show it by name.
// Nothing is protected by hiding it: what the page may read and change is decided at the server (firestore.rules).
const KEY='muscat-life-adm';
export function createAdminBox({store,onOpen,onClose}){let box=null,taps=0,at=0;
  const shut=()=>{if(!box||box.hidden)return;box.hidden=true;if(!box.dataset.in){box.remove();box=null}onClose()};
  addEventListener('message',e=>{if(!box||e.origin!==location.origin||e.source!==box.firstChild.contentWindow)return;const k=e.data?.adm;if(k==='close')shut();else if(k==='in'){box.dataset.in='1';store.set(KEY,1)}else if(k==='out')delete box.dataset.in});
  return{get known(){return!!store.get(KEY)},get open(){return!!box&&!box.hidden},shut,
    show(){if(!box){box=document.createElement('div');box.id='adm';box.innerHTML='<iframe title="إدارة لعبة حياة مسقط" allow="clipboard-write"></iframe>';document.body.append(box);box.firstChild.src='./admin.html'}box.hidden=false;onOpen();box.firstChild.focus()},
    /** a tap on the version line; true at the fifth in a row */
    tap(now=Date.now()){taps=now-at<1500?taps+1:1;at=now;if(taps<5)return false;taps=0;return true}}}
