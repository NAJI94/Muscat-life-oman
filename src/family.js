// Getting to know someone, asking for her hand, the wedding and life together. Plain data and rules, no rendering.
// Everyone here is a grown person; a man marries a woman, with her own yes and her family's blessing.
import {clamp} from './util.js';
import {ROSTER} from './roster.js';
const w=(name,fam,age,job,temper,loves,wish,line)=>({name,fam,age,job,temper,loves,wish,line});
// temper: warm | fun | bold. wish: what matters to the family. loves: an item from the shops
export const WOMEN=[
 w('مريم','الهنائي',26,'معلمة','warm','dates',['job','home'],'أحب الأولاد يوم يفهموا الدرس وتلمع عيونهم.'),
 w('شيخة','البلوشي',28,'ممرضة في المستوصف','warm','fruit',['clean','rep'],'دوام الليل يعلّمك قيمة النوم!'),
 w('عائشة','المعمري',25,'مصمّمة عبايات','fun','halwa',['home','clean'],'كل عباية لها حكاية قبل ما تنلبس.'),
 w('زينب','الحارثي',30,'مهندسة نفط','bold','qahwa',['study','job'],'أول يوم في الحقل كنت البنت الوحيدة. الحين صرنا عشر.'),
 w('ميّاء','الكندي',27,'رسّامة','fun','karak',['rep','clean'],'أرسم الحصن كل خميس، وكل مرة يطلع غير.'),
 w('فاطمة','الشحي',29,'صاحبة محل بخور','bold','luban',['rep','money'],'أمي علمتني أخلط البخور قبل ما أتعلم أقرا.'),
 w('ثريا','الوهيبي',31,'مرشدة سياحية','bold','juice',['rep','fit'],'السياح يسألوني: ليش الناس هني يبتسموا؟'),
 w('هاجر','العبري',26,'صيدلانية','warm','laban',['study','home'],'أحب الجبل الأخضر وقت الورد.')];
export const MEN=[
 w('سيف','الحبسي',29,'مهندس طرق','warm','qahwa',['rep'],'أحب أشوف شارع كان زحمة وصار يمشي.'),
 w('مازن','الرواحي',27,'طيار متدرب','bold','juice',['rep'],'من فوق، مسقط مثل عقد أبيض على البحر.'),
 w('يوسف','الزدجالي',30,'طبّاخ','fun','fruit',['rep'],'سر القبولي؟ الصبر والهيل.'),
 w('خالد','البوسعيدي',32,'مدرّس تاريخ','warm','dates',['rep'],'كل حصن في عمان فيه قصة ما انكتبت.'),
 w('طلال','الريامي',28,'مدرّب خيل','bold','laban',['rep'],'الخيل تعرف قلبك قبل ما تركبها.'),
 w('أحمد','السيابي',26,'مبرمج','fun','karak',['rep'],'أسوي تطبيق لمواعيد الأفلاج. جد!'),
 w('حمود','الغافري',31,'غوّاص','bold','lemon',['rep'],'تحت الماي ما في إشعارات. بس سلاحف.'),
 w('ناصر','المقبالي',29,'ضابط إطفاء','warm','halwa',['rep'],'أحسن يوم عندنا هو اليوم اللي ما يصير فيه شي.'),
 w('عمر','الفارسي',27,'مصوّر','fun','qahwa',['rep'],'الضوء بعد العصر في الموالح ما له مثيل.'),
 w('بدر','النبهاني',30,'نجّار مندوس','warm','luban',['rep'],'المندوس الزين يعيش أكثر من صاحبه.'),
 w('هلال','المعولي',28,'مزارع ورد','warm','fruit',['rep'],'في أبريل الجبل كله يصير ريحة وحدة.'),
 w('راشد','اليحيائي',33,'محامي','bold','nuts',['rep'],'أكثر المشاكل تنحل بفنجان قهوة قبل المحكمة.')];
export const BOND=60,TALKS=6;
// each question has answers with a flavour; the flavour that suits the person counts more
const q=(t,...a)=>({t,a});
export const TOPICS=[
 q('السلام عليكم. أول مرة أشوفك هني، {أنت من الموالح؟|أنتِ من الموالح؟}',['وعليكم السلام. رجعت للحارة من قريب','حيّاك الله بين أهلك.','warm'],['من الموالح وأفتخر!','هههه، أهل الموالح ينعرفوا من بعيد.','fun']),
 q('{تفضّل|تفضّلين} البحر ولا الجبل؟',['البحر، يفتح الصدر','صدقت. البحر يسمعك وما يرد عليك.','warm'],['الجبل، أحب التحدي','جرّبت تطلع جبل شمس وقت الشروق؟ شي ثاني.','bold'],['المكان اللي فيه أكل زين','هههه إجابة صادقة!','fun']),
 q('إيش أكثر شي يعجبك في الحارة؟',['الجيران، بيوتهم مفتوحة','هذا اللي ما تلقاه في أي مكان.','warm'],['كرك الوادي بعد العصر','{لا تقول|لا تقولين} لي… بالهيل؟','fun'],['إن كل واحد يقدر يبني نفسه','كلام كبير. يعجبني.','bold']),
 q('لو عندك يوم كامل فاضي، إيش {تسوي|تسوين}؟',['أزور أهلي وأقعد معهم','الله يخليهم لك.','warm'],['أطلع رحلة بدون خطة','وأحلى الرحلات اللي بدون خطة!','fun'],['أتعلم شي جديد','نفسي. ما أحب الوقت يضيع.','bold']),
 q('أمس شفت رجال كبير يعبر الشارع والمواتر ما وقفت له.',['كان لازم أحد يمسك إيده','إي والله. الدنيا بعدها بخير بناس مثلك.','warm'],['لازم إشارة هناك، بكتب للبلدية','تكتب؟ ما شاء الله، أنا أتكلم بس.','bold']),
 q('{تتذكر|تتذكرين} أول عيد في طفولتك؟',['العيدية وريحة الشواء','الشواء من التنور! رجّعتني سنين ورا.','warm'],['ضيّعت نعالي في الزحمة','ههههه كلنا ضاعت نعالنا!','fun']),
 q('يقولون إن الناس تغيّرت. {أنت|أنتِ} إيش رايك؟',['القلوب نفسها، بس الوقت أسرع','حلوة… بكتبها عندي.','warm'],['نحن اللي نقرر كيف نكون','أحب هالثقة.','bold'],['الواي فاي تغيّر، الناس نفسهم','ههههه إي والله.','fun']),
 q('إيش {تتمنى|تتمنين} بعد خمس سنين؟',['بيت هادي وأهل حولي','أمنية بسيطة، وهي أكبر أمنية.','warm'],['مشروعي الخاص','وإن شاء الله يكبر ويسمّع.','bold'],['موتر ما يخرب!','ههههه أبو ناصر بيزعل.','fun']),
 q('سمعت العازي يوم العيد الوطني؟ قشعر بدني.',['نفس الشعور. البلاد غالية','عمان نعمة، الله يحفظها.','warm'],['حفظت نصه ورددت معهم!','لازم أسمعك مرة.','fun'],['وأتمنى أخدمها بشغلي','والله إنك كفو.','bold']),
 q('مرات أحس إن الأيام تركض.',['نحتاج نوقف ونشرب قهوة','وهذا اللي يفرق.','warm'],['نركض معها ونسبقها','هههه طيب، نشوف من يسبق.','bold'],['أنا أركض ورا الباص بس','ههههه ضحكتني، الله يسعدك.','fun']),
 q('أمي تقول: اللي يحترم الصغير قبل الكبير، قلبه أبيض.',['أمك حكيمة، سلّم عليها','يوصل السلام.','warm'],['وأنا أقول: ورزقه واسع','آمين يا رب.','bold']),
 q('عندك أكلة ما تقاومها؟',['قبولي أمي','محد يغلب طبخ الأم.','warm'],['مشاكيك بو سالم، عشرة أسياخ','عشرة! وين يروحوا؟','fun'],['أي شي طبخته بنفسي','{تطبخ|تطبخين}؟ هذي مفاجأة.','bold'])];
export const LATER=['خلّنا نكمّل وقت ثاني، عندي مشوار.','سعدت بالكلام معك. نشوفك على خير.','لازم أمشي الحين، يتريّوني في البيت.'];
export const WISH={job:['شغل ثابت',s=>s.job],home:['بيت باسمك',s=>s.home],rep:['سمعة طيبة (20 وفوق)',s=>s.rep>=20],clean:['مظهر مرتب ونظافة',s=>s.clean>=60],fit:['صحة ولياقة (35 وفوق)',s=>s.fit>=35],study:['شهادة من الكلية',s=>s.degs>0],money:['ادّخار 1500 ر.ع',s=>s.money>=1500]};
export const MAHR=[600,1100,1800];
export const newFam=()=>({know:{},sp:null,ask:null,log:[]});
// the shopkeepers one meets at their place
export const HOSTS={garage:['أبو ناصر','صاحب الكراج',58],market:['خالة مريم','تبيع الحلوى',55],cafe:['الكابتن ماجد','صاحب كوفي',47],showroom:['راشد البرق','صاحب المعرض',44],farm:['العم خميس','صاحب المزرعة',66],mosque:['الشيخ سعيد','إمام المسجد',63]};
// everybody grown who lives here can be known, not only the nearest neighbours. What the list of people does not say follows from the person's number and never changes
const made=new Map,TEMP=['warm','fun','bold'],LOVE=['dates','fruit','halwa','qahwa','karak','luban','juice','laban','nuts'],WISHES=[['job','home'],['clean','rep'],['home','clean'],['study','job'],['rep','fit'],['rep','money']];
function person(k,n){if(k==='c'){const h=HOSTS[n];return h?{name:h[0],fam:'',age:h[2],job:h[1],temper:'warm',loves:'qahwa',wish:['rep'],line:'حيّاك الله.',old:1,fem:n==='market'}:null}
  const e=ROSTER.find(e=>e.id==='r'+n);if(!e||e.small)return null;const i=+n,gran=!!(e.look.grey||e.fem&&e.look.trad&&/^الوالدة/.test(e.name));return{name:e.name,fam:e.fam||'',age:gran?61+i*7%16:/طالب/.test(e.job)?20+i%4:24+i*5%15,job:e.job,temper:TEMP[i%3],loves:LOVE[i*4%9],wish:WISHES[i%6],line:e.lines?.[0]||'',lines:e.lines,old:gran?1:0,guest:!e.fam&&!e.fem?1:0,fem:!!e.fem,look:e.look,k:e.k}}
export const profile=(id)=>{const[k,n]=String(id).split(':'),L=k==='w'?WOMEN:k==='m'?MEN:null;if(L)return L[n]||null;if(k!=='r'&&k!=='c')return null;if(!made.has(id))made.set(id,person(k,n));return made.get(id)};
export const femOf=id=>String(id)[0]==='w'||!!profile(id)?.fem;
export const full=p=>`${p.name} ${p.fam}`.trim();
export const suits=(id,f)=>{const p=profile(id);return!!p&&!p.old&&!p.guest&&femOf(id)!==!!f};
const num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
export function cleanFam(o,f){const r=newFam();if(!o||typeof o!=='object')return r;for(const id in o.know||{})if(profile(id)){const k=o.know[id]||{};r.know[id]={b:num(k.b,0,100),n:num(k.n,0,999),l:Array.isArray(k.l)?k.l.filter(Number.isInteger).slice(-6):[],no:num(k.no,0,1e6)}}
  if(o.sp&&suits(o.sp.id,f))r.sp={id:o.sp.id,love:num(o.sp.love,0,100,60),day:num(o.sp.day,0,1e6,1),fed:num(o.sp.fed,0,1e6),up:o.sp.up?1:0,n:num(o.sp.n,0,1e6),w:typeof o.sp.w==='string'?o.sp.w.slice(0,20):'',s:num(o.sp.s,0,1e6)};
  if(!r.sp&&o.ask&&suits(o.ask.id,f)&&[1,2,3].includes(o.ask.st))r.ask={id:o.ask.id,st:o.ask.st,m:num(o.ask.m,0,1e5),v:Number.isFinite(o.ask.x)&&Number.isFinite(o.ask.z)?1:0,x:num(o.ask.x,-2e4,2e4),z:num(o.ask.z,-2e4,2e4)};
  return r}
/** taken out of the list for good: they start again as strangers. The one he is married or promised to stays */
export const forget=(F,id)=>{if(F.sp?.id===id||F.ask?.id===id||!F.know[id])return false;delete F.know[id];return true};
export const met=(F,id)=>F.know[id]||(F.know[id]={b:0,n:0,l:[],no:0});
// the next question: nothing repeated from the last few talks; the first one is always a greeting
export function topic(F,id,rnd=Math.random){const k=met(F,id);if(!k.n)return 0;const L=TOPICS.map((_,i)=>i).filter(i=>i&&!k.l.includes(i));return L[rnd()*L.length|0]}
export function answer(F,id,t,i){const k=met(F,id),p=profile(id),a=TOPICS[t].a[i],g=a[2]===p.temper?11:6;k.n++;k.l=[...k.l,t].slice(-6);k.b=clamp(k.b+g,0,100);return{reply:a[1],gain:g}}
export const gift=(F,id,item)=>{const k=met(F,id),g=item===profile(id).loves?12:5;k.b=clamp(k.b+g,0,100);return g};
export const ready=(F,id,f)=>{const k=F.know[id];return(f===undefined||suits(id,f))&&!F.sp&&!F.ask&&!!k&&k.b>=BOND&&k.n>=TALKS};
export const wants=(id,s)=>profile(id).wish.map(x=>({k:x,t:WISH[x][0],ok:!!WISH[x][1](s)}));
export const mahrOf=id=>MAHR[(profile(id).age+profile(id).name.length)%2?0:1];
/* ---------- together ---------- */
export const wed=(F,id,day)=>{F.sp={id,love:70,day,fed:day,up:0,n:0,w:'',s:0};F.ask=null;return F.sp};
// a new day: love fades a little when nobody pays attention; very low, and they stay with their family until you make peace
export function morning(F,day){const s=F.sp;if(!s)return'';const idle=day-(s.s||s.day);s.love=clamp(s.love-(idle>1?6:3),0,100);if(!s.up&&s.love<14){s.up=1;return'left'}return s.love<34?'sad':'ok'}
export const care=(F,n,day)=>{const s=F.sp;if(!s)return 0;s.love=clamp(s.love+n,0,100);s.s=day;s.n++;return s.love};
export const moodOf=s=>s.up?'{زعلانة في بيت أهلها|زعلان في بيت أهله}':s.love>84?'سعادة ما توصف':s.love>64?'{مرتاحة ومبسوطة|مرتاح ومبسوط}':s.love>38?'عادي':'{خاطرها مكسور|خاطره مكسور}';
export const HOME_TALK=[
 q('كيف كان يومك؟',['تعبت، بس يوم شفتك ارتحت','الله لا يحرمني منك.',8],['زين الحمد لله، {وأنتِ|وأنت}؟','يومي صار أحلى الحين.',6],['ما فيني أتكلم','طيب… القهوة جاهزة يوم {ترتاح|ترتاحين}.',-3]),
 q('أمي تبانا نتغدى عندهم الجمعة.',['أكيد، وناخذ معنا حلوى','{تعرف كيف تفرّحها|تعرفين كيف تفرّحينها}!',9],['إذا خلّصت شغلي','إن شاء الله، بس {لا تنسى|لا تنسين}.',2]),
 q('أفكر نغيّر ترتيب الصالة.',['يلا، الحين نرتّبها سوا','أحب حماسك!',7],['خلّها على ذوقك','ذوقي؟ {لا تندم|لا تندمين} بعدين!',6]),
 q('{تتذكر|تتذكرين} أول مرة سولفنا؟',['كل كلمة','وأنا كنت أسوي نفسي {مستعجلة|مستعجل}.',9],['ما أنسى ضحكتك','(ابتسامة طويلة)',9]),
 q('حلمت إننا في البحر على مركب.',['نروح الجمعة، وعد','وعد الحر دين!',8],['أنا أدوخ من المراكب','ههههه بنقعد على الرمل.',5]),
 q('سمعت الجيران محتاجين فزعة.',['نساعدهم سوا','هذا اللي أحبه فيك.',9],['باكر نشوفهم','{لا تنسى|لا تنسين}، الجار قبل الدار.',2]),
 q('إذا الله رزقنا، إيش نسمّي؟',['على اسم الوالد','يستاهل، الله يرحمه.',9],['اسم خفيف وحلو','عندي قايمة من عشرين اسم!',7]),
 q('أحس إنك {تتعب|تتعبين} نفسك في الشغل.',['عشان بيتنا','بيتنا يباك قبل ما يبا فلوسك.',7],['صدقت، بخفف','وعد؟ بمسكك عليها.',8])];
export const WANTED=['laban','dates','halwa','fruit','juice','qahwa'];
export const CALLS=['وينك؟ الغدا جاهز ولا ناكل بروحنا؟','{لا تتأخر|لا تتأخرين}، والسواقة على مهلك.','شفت القمر الليلة؟ {اطلع وشوفه|اطلعي وشوفيه}.','رتّبت المجلس. {تعال شوف|تعالي شوفي} بنفسك!','الجيران سألوا عنك اليوم، والكل يمدح.'];
