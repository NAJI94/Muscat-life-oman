import {CHAPTERS,ORDER} from './story.js';
import {PART2,PART3} from './saga1.js';import {PART4,PART5} from './saga2.js';
export {PARTS} from './story.js';
// Story and side work as plain data. Steps are executed by the runner in game.js.
// where a car can pull up at each landmark (offsets from its centre)
export const DOORS={market:[0,-10],garage:[14,0],showroom:[-26,0],home:[4,10.5],park:[0,28],hotel:[0,-23],cafe:[-8,2],police:[-21,2],fort:[0,-41],farm:[60,14],workshop:[0,14],clinic:[0,-17],rig:[29,0],college:[0,-20],airline:[-6,-15],engineer:[0,-14]};
const JOBS0=[
 {id:'m1',title:'رجعة الحي',from:'home',giver:'أبو ناصر',pay:150,intro:'رديت الموالح بعد سنين. أبو ناصر يتريّاك في الكراج.',steps:[
   {t:'say',lines:[['أبو ناصر','(مكالمة) {N}! الحمد لله على السلامة.'],['أبو ناصر','موترك القديم واقف قدام بيتك. {تعال|تعالي} الكراج، عندي لك شغل.']]},
   {t:'car',text:'اركب موترك'},{t:'go',at:'garage',text:'سوق إلى كراج أبو ناصر'},
   {t:'say',lines:[['أبو ناصر','ما شاء الله، بعدها تمشي! هالموتر يعيش أكثر عنّا.'],['أبو ناصر','الحارة تغيّرت، والكل يبا {سوّاق أمين|سوّاقة أمينة}. من اليوم {أنت|أنتِ} معنا.'],['{N}','على بركة الله. من وين نبدأ؟']]}]},
 {id:'m2',title:'حلوى قبل العصر',from:'halwa',giver:'خالة مريم',pay:260,intro:'ثلاث طلبيات حلوى لازم توصل وهي حارة.',steps:[
   {t:'say',lines:[['خالة مريم','يا {ولدي|بنتي}، الحلوى طلعت من المرجل الحين. ثلاث بيوت يتريّوك!'],['خالة مريم','{وصّلها|وصّليها} قبل ما تبرد، ولا {تكسر|تكسرين} الصحون.']]},{t:'car',text:'اركب أي موتر'},
   {t:'race',time:135,text:'وصّل الطلبيات',houses:3,stop:1},{t:'say',lines:[['خالة مريم','(مكالمة) كلهم مدحوك. حصّتك محفوظة، حارة بالزعفران.']]}]},
 {id:'m3',title:'مشوار الكابتن',from:'cafe',giver:'الكابتن ماجد',pay:340,intro:'نوخذة قديم يحتاج يوصل قبل فوات الموعد.',steps:[
   {t:'say',lines:[['الكابتن ماجد','عندي موعد مع تاجر اللبان، وبعده لازم أرجع لصاحبي في الفندق.'],['الكابتن ماجد','وأنا راكب معك، لا أشوف خدش واحد!']]},{t:'car',text:'اركب موتر للكابتن'},
   {t:'go',at:'workshop',text:'وصّل الكابتن إلى مصنع اللبان',time:75,care:55},{t:'say',lines:[['الكابتن ماجد','تشم؟ لبان حوجري. ريحة البلاد كلها في حصاة.']]},{t:'go',at:'hotel',text:'رجّع الكابتن إلى فندق الموالح',time:95,care:55},{t:'say',lines:[['الكابتن ماجد','يدك ثابتة على السكان. لو كنت أصغر، {خذتك|خذتش} معي السفينة.']]}]},
 {id:'m4',title:'سباق شارع مزون',from:'showroom',giver:'راشد البرق',pay:600,intro:'راشد يقول محد يسبقه على شارع مزون.',steps:[
   {t:'say',lines:[['راشد البرق','{أنت|أنتِ} {N}؟ يقولون {سوّاق|سوّاقة}. خلّنا نشوف.'],['راشد البرق','مسار كامل: شارع مزون، الدوّارات، ورجعة للمعرض. موتري لك، وأنا أحسب الوقت.']]},{t:'spawn',type:'supra',color:'#a51414',near:'showroom',text:'اركب السوبرا الحمراء'},
   {t:'race',time:150,text:'اعبر كل النقاط',via:['fuel','mall','market','showroom']},{t:'say',lines:[['راشد البرق','لا لا… الساعة غلطانة أكيد!'],['راشد البرق','خلاص، كلمتي كلمة. الجائزة لك.']]}]},
 {id:'m5',title:'تنكر المزرعة',from:'farm',giver:'العم خميس',pay:480,intro:'الفلج ضعيف والنخيل عطشان. لازم تنكر ماي.',steps:[
   {t:'say',lines:[['العم خميس','النخل ما يصبر يا {ولدي|بنتي}. التنكر واقف عند شيشة البترول.'],['العم خميس','{سوقه|سوقيه} بهدوء، تراه ثقيل وبريكه ما يرحم.']]},{t:'spawn',type:'tanker',near:'fuel',text:'استلم تنكر الماي من شيشة البترول'},{t:'go',at:'farm',text:'وصّل الماي للمزرعة بدون خراب',time:190,care:50},{t:'say',lines:[['العم خميس','تسمع صوت الماي؟ هذا أحلى صوت. {خذ|خذي} معك قلّة تمر.']]}]},
 {id:'m6',title:'موتر المعرس',from:'garage',giver:'أبو ناصر',pay:700,intro:'موتر العرس اختفى، وبلاغ غلط يخلّي الدوريات تلحقك.',steps:[
   {t:'say',lines:[['أبو ناصر','موتر المعرس انسرق من الكراج، وواحد شافه عند الحصن!'],['أبو ناصر','{ردّه|ردّيه} قبل العرس.']]},{t:'spawn',type:'amggt',color:'#f4f3ef',near:'fort',text:'حصّل الموتر الأبيض عند الحصن'},{t:'say',lines:[['{N}','المفتاح فيه… اصبر، ليش أسمع صفّارة؟'],['أبو ناصر','(مكالمة) البلاغ بعده مفتوح! ضيّعهم لين أكلّم المركز.']]},{t:'lose',stars:2,text:'ضيّع الدوريات'},{t:'go',at:'garage',text:'ردّ الموتر الكراج',care:25},{t:'say',lines:[['أبو ناصر','انحلّت مع المركز، والمعرس يدعي لك من الحين.']]}]},
 {id:'m7',title:'خنجر الجد',from:'mosque',giver:'الشيخ سعيد',pay:900,intro:'خنجر عمره مئة سنة، والحرامي على الدرب الحين.',steps:[
   {t:'say',lines:[['الشيخ سعيد','خنجر جدّي انسرق من المجلس. فضّة نزوى، وما له ثمن.'],['الشيخ سعيد','الولد طلع بموتر أسود. لا {تأذيه|تأذينه}، بس {وقّفه|وقّفيه}.']]},{t:'car',text:'اركب موتر سريع'},{t:'catch',type:'chall',color:'#15181c',time:170,text:'الحق الموتر الأسود وتم لاصق فيه'},{t:'say',lines:[['الحرامي','خلاص، خلاص! خذ الخنجر… والله ندمان.'],['{N}','رجّعه بنفسك للشيخ واعتذر. أنا أوصلك.']]},{t:'go',at:'mosque',text:'ارجع إلى الجامع',time:150},{t:'say',lines:[['الشيخ سعيد','رجع الخنجر، ورجع معه ولد تاب. هذا المكسب الحقيقي.']]}]},
 {id:'m8',title:'ليلة الحصن',from:'fort',giver:'أهل الحي',pay:2500,intro:'الحارة كلها تجتمع الليلة. ناقصهم الفرقة والحلوى… وأنت.',steps:[
   {t:'say',lines:[['أبو ناصر','الليلة عرضة في الحصن، والكل جاي. بقي نجمع الناس.']]},{t:'car',text:'اركب موترك'},{t:'race',time:260,stop:1,text:'اجمع أهل الحي',pts:['cafe','halwa','farm'],say:['الكابتن ماجد: الطبل معي!','خالة مريم: الحلوى جاهزة.','العم خميس: وهذا التمر.']},{t:'go',at:'fort',text:'إلى الحصن!',time:150},{t:'party'},{t:'say',lines:[['أبو ناصر','{شفت|شفتي} يا {N}؟ الحارة ما تغيّرت. نحن اللي كنّا ناسيين.'],['{N}','هني البيت.']]}]}
];
// a hundred missions in five parts; the first part keeps its order, so older saves go on where they were
export const MISSIONS=[...ORDER.map(id=>({part:1,...(CHAPTERS[id]||JOBS0.find(m=>m.id===id))})),...PART2,...PART3,...PART4,...PART5];
// how far a player is: the first piece of the story not yet done
export const progress=done=>{const i=MISSIONS.findIndex(m=>!done.includes(m.id));return i<0?MISSIONS.length:i};
export {CARS_FOR_SALE} from './cars.js';
export const SHOPS={grocery:{name:'بقالة النور',price:600,rate:9},barber:{name:'حلاق الموالح',price:800,rate:12},wash:{name:'مغسلة المواتر',price:1100,rate:17},cafe:{name:'كرك الوادي',price:1500,rate:24},grill:{name:'مشاكيك بو سالم',price:1900,rate:31},halwa:{name:'حلوى خالة مريم',price:2100,rate:35},swahili:{name:'مطبخ زنجبار',price:2300,rate:38},fish:{name:'مطعم البحر',price:2500,rate:41},garage:{name:'كراج أبو ناصر',price:2800,rate:46},fuel:{name:'شيشة البترول',price:4200,rate:72},workshop:{name:'مصنع اللبان',price:7000,rate:125}};
// pay is per real hour on shift; fit = minimum fitness; tire = energy used per real hour
// pay is per real hour on shift. fit = minimum fitness, deg = diploma, xp = hours needed in another job
export const JOBS={
 seller:{at:'mall',role:'بائع في المول',pay:210},cashier:{at:'market',role:'محاسب في السوق',pay:200},farmer:{at:'farm',role:'عامل مزرعة',pay:190,sport:1},luban:{at:'workshop',role:'فني في مصنع اللبان',pay:230},hotel:{at:'hotel',role:'موظف استقبال',pay:250},mechanic:{at:'garage',role:'ميكانيكي',pay:275,fit:15},
 medic:{at:'clinic',role:'مسعف',pay:310,fit:25},police:{at:'police',role:'رجل شرطة',pay:350,fit:45,sport:1},rig:{at:'rig',role:'فني حفر نفط',pay:430,fit:35,sport:1,ranks:['عامل حفر','مساعد حفّار','حفّار','مشرف حفر','مدير موقع']},
 teacher:{at:'college',role:'محاضر في الكلية',pay:400,deg:'biz',alt:1,ranks:['معيد','محاضر','أستاذ مساعد','أستاذ','عميد']},
 engineer:{at:'engineer',role:'مهندس',pay:560,deg:'eng',ranks:['مهندس متدرب','مهندس','مهندس أول','مدير مشروع','مدير هندسي']},
 drilling:{at:'rig',role:'مهندس حفر',pay:690,deg:'eng',fit:30,xp:['rig',2],ranks:['مهندس حفر متدرب','مهندس حفر','مهندس حفر أول','مشرف آبار','مدير عمليات الحفر']},
 doctor:{at:'clinic',role:'طبيب',pay:640,deg:'med',ranks:['طبيب امتياز','طبيب عام','أخصائي','استشاري','كبير الاستشاريين']},
 pilot:{at:'airline',role:'طيار',pay:740,deg:'avi',fit:35,ranks:['طيار متدرب','مساعد طيار','مساعد طيار أول','كابتن','كبير الطيارين']},
 manager:{at:'mall',role:'مدير أعمال',pay:520,deg:'biz',ranks:['منسق','مسؤول','مدير قسم','مدير فرع','رئيس تنفيذي']}};
export const RANKS=[[0,'متدرب',1],[1,'موظف',1.15],[6,'موظف أول',1.35],[20,'مشرف',1.6],[50,'مدير',2]];
// study runs on the same real clock as work: hours needed and fee per hour
export const DEGREES={biz:{name:'دبلوم إدارة الأعمال',h:2,fee:40},eng:{name:'بكالوريوس الهندسة',h:3,fee:60},avi:{name:'رخصة الطيران',h:4,fee:90},med:{name:'بكالوريوس الطب',h:5,fee:80}};
// Everything that can be eaten or drunk: price in OMR, kcal, and what it does. t: 0 meal, 1 drink, 2 snack or sweet
export const ITEMS={
 karak:['كرك',.3,150,{water:14,energy:12,food:3},1],rakhal:['خبز رخال بالجبن والعسل',.8,340,{food:20,energy:9,fat:1},2],regag:['خبز رقاق بالبيض',.7,290,{food:18,energy:7,fat:.7},2],qahwa:['قهوة عمانية وتمر',1,130,{food:7,water:8,energy:20},1],
 water:['ماي بارد',.1,0,{water:36},1],laban:['لبن',.3,120,{water:24,food:6,energy:3},1],lemon:['ليمون بالنعناع',1,110,{water:34,energy:7},1],juice:['عصير برتقال طازج',1.2,170,{water:32,energy:11,health:3},1],
 mlahm:['مشكاك لحم',1,360,{food:24,energy:9,fat:1.1},0],mdajaj:['مشكاك دجاج',.9,290,{food:22,energy:8,fat:.4},0],mhabbar:['مشكاك حبار',1.2,210,{food:19,energy:8,health:3},0],mrubyan:['مشكاك روبيان',1.5,220,{food:20,energy:9,health:4},0],khubz:['خبز وصلصة تمر هندي',.3,240,{food:13,energy:5,fat:.4},2],
 samak:['سمك مشوي مع أرز',3.5,620,{food:52,energy:17,health:8},0],kingfish:['كنعد مقلي وأرز بالليمون',3.8,740,{food:56,energy:18,fat:1.6,health:4},0],sharba:['شوربة سمك',1.4,210,{food:18,water:16,energy:7,health:6},0],salata:['سلطة خضرا',1,90,{food:9,water:9,health:8,fat:-.8},2],
 shuwa:['شواء عماني وأرز',4.5,960,{food:66,energy:20,fat:2.6},0],majboos:['مجبوس دجاج',2.5,780,{food:55,energy:18,fat:1.6},0],mishkak2:['قبولي لحم',3,860,{food:60,energy:19,fat:2.1},0],harees:['هريس',1.5,430,{food:34,energy:14,fat:.9},0],arsia:['عرسية',1.8,520,{food:38,energy:14,fat:1.3},0],
 pilau:['بيلاو زنجباري',2.2,720,{food:52,energy:18,fat:1.4},0],kuku:['دجاج بجوز الهند',2.6,690,{food:50,energy:16,fat:1.6},0],samaki:['سمك بجوز الهند',2.8,610,{food:48,energy:16,health:6,fat:.8},0],urojo:['أوروجو (شوربة زنجبار)',1.3,320,{food:24,water:14,energy:10},0],mohogo:['موهوجو بجوز الهند',1,380,{food:26,energy:13,fat:.6},0],ndizi:['موز مطبوخ بجوز الهند',1.1,340,{food:23,energy:13,fat:.7},0],mandazi:['مندازي',.3,220,{food:12,energy:9,fat:.8},2],vitumbua:['فيتومبوا',.4,200,{food:11,energy:9,fat:.6},2],sambusa:['سمبوسة لحم',.3,190,{food:11,energy:6,fat:.8},2],chaimasala:['شاي زنجبيل بالحليب',.3,120,{water:14,energy:12},1],madafu:['ماي نارجيل',.8,60,{water:40,energy:8,health:3},1],
 halwa:['حلوى عمانية بالزعفران',2.5,420,{food:14,energy:20,fat:1.9},2],halwas:['حلوى عمانية سودا',2,410,{food:14,energy:19,fat:1.9},2],
 dates:['تمر خلاص',.9,280,{food:15,energy:16,health:2},2],fruit:['فواكه مشكّلة',1.5,190,{food:18,water:16,energy:9,health:9,fat:-.6},2],nuts:['مكسرات',1.2,320,{food:14,energy:12,fat:.6},2],
 sandwich:['سندويتش فلافل',.6,390,{food:26,energy:9,fat:.9},0],chips:['بطاطس وبسكوت',.4,310,{food:10,energy:5,fat:1.4},2],
 luban:['لبان حوجري',6,0,{},4],bukhoor:['بخور عماني',9,0,{},4],ward:['باقة ورد',5,0,{},4],itr:['عطر شرقي',22,0,{},4],
 petfood:['أكل كلاب وقطط',.8,0,{},3],barseem:['برسيم',.4,0,{},3],grain:['حب طيور ودجاج',.3,0,{},3],egg:['بيض بلدي',.2,140,{food:11,energy:6},0],
 burger:['برجر وبطاطس',2.8,980,{food:55,energy:14,fat:3.2},0],shawarma:['شاورما دجاج',.9,480,{food:30,energy:11,fat:1.2},0],buffet:['بوفيه مفتوح',11,1500,{food:100,water:55,energy:30,fat:3.2,health:6},0]};
// who sells what
export const FOOD={cafe:['karak','rakhal','regag','qahwa','water'],grill:['mlahm','mdajaj','mhabbar','mrubyan','khubz','laban','water'],fish:['samak','kingfish','sharba','salata','lemon','water'],swahili:['pilau','kuku','samaki','urojo','mohogo','ndizi','mandazi','vitumbua','sambusa','chaimasala','madafu'],halwa:['halwa','halwas','qahwa','dates'],market:['fruit','dates','nuts','salata','laban','water','barseem','grain'],pets:['petfood','barseem','grain','water'],omani:['shuwa','majboos','mishkak2','harees','arsia','laban','qahwa'],grocery:['sandwich','chips','laban','juice','dates','water','petfood'],workshop:['luban','bukhoor'],mall:['ward','itr','burger','shawarma','juice','salata','water'],hotel:['buffet','juice','qahwa']};
// animals for sale, and what each one is good for
export const PETSHOP={cat:45,cato:45,catw:60,beagle:120,dog:170,saluki:380,hen:6,goat:75,goatw:75,sheep:85,donkey:260,camel:900,horse:1300};
/* clothes: [name, price, look]. men wear a robe or a shirt and trousers; heads are chosen apart */
const D=(robe,stitch)=>({robe,stitch}),S=(robe,pants,o={})=>({robe,pants,hat:'none',...o});
export const WEAR={m:{
 d_white:['دشداشة بيضاء',12,D('#f6f3ec','#8a4a1e')],d_cream:['دشداشة سكرية',12,D('#e9dfc8','#1d6b63')],d_sky:['دشداشة سماوية',12,D('#cfd8de','#2f4a7a')],d_navy:['دشداشة كحلية شتوية',16,D('#2f3d4f','#c9a45a')],d_brown:['دشداشة بنية',14,D('#6f5a48','#e9dfc8')],d_grey:['دشداشة رمادية',14,D('#8d949a','#24568f')],d_event:['دشداشة المناسبات مع الخنجر',90,{robe:'#f6f3ec',sash:1,stitch:'#8a4a1e'}],
 c_blue:['بولو أزرق وبنطلون بيج',18,S('#2f4a7a','#c7b795',{short:1,logo:'#ffffff'})],c_white:['قميص أبيض وجينز',20,S('#eceae4','#2f3f5c',{})],c_green:['تيشيرت زيتي وجينز',16,S('#5d6640','#2b3446',{short:1})],c_red:['تيشيرت أحمر وبنطلون أسود',16,S('#a5342b','#1d1f23',{short:1,logo:'#ffffff'})],c_shirt:['قميص مقلّم وبنطلون رمادي',22,S('#7f95a3','#565c63',{})],
 s_black:['بدلة رياضة سوداء',25,S('#1b1d22','#1b1d22',{stripe:'#e9e6de'})],s_teal:['بدلة رياضة خضراء',25,S('#1f6f68','#17191d',{stripe:'#f2efe6'})],s_grey:['بدلة رياضة رمادية',25,S('#7c8288','#7c8288',{stripe:'#1b1d22'})]},
f:{a_gold:['عباية سوداء بتطريز ذهبي',15,{robe:'#1a191e',hat:'#1a191e',edge:1}],a_navy:['عباية كحلية وشيلة بيج',15,{robe:'#26324a',hat:'#dccbb0',trim:'#dccbb0'}],a_emer:['عباية زمردية وشيلة عاجية',18,{robe:'#1f5650',hat:'#eadfca',edge:1}],a_wine:['عباية عنابية',18,{robe:'#5a2234',hat:'#3c1a28',trim:'#d9a56b',edge:1}],a_grey:['عباية رمادية وشيلة وردية',18,{robe:'#5d6069',hat:'#d9aeb0',trim:'#d9aeb0'}],a_dhofar:['ثوب ظفاري ملوّن',35,{robe:'#a8472f',hat:'#e0a43a',trim:'#f0cf6a',edge:1}],a_sand:['عباية رملية وشيلة بنية',20,{robe:'#b59a76',hat:'#6b4d39',trim:'#e6d3b1'}],a_blue:['عباية زرقاء هادئة',20,{robe:'#4d6d8c',hat:'#e7edf1',trim:'#e7edf1'}],a_olive:['عباية زيتية وشيلة سوداء',20,{robe:'#5b6146',hat:'#1a191e',edge:1}],a_sport:['عباية رياضية',22,{robe:'#23262c',hat:'#7c8288',trim:'#7c8288'}]}};
export const HEADS={kumma:['كمّة',0,{}],k_blue:['كمّة زرقاء',8,{stitch:'#2f4a7a'}],k_green:['كمّة خضراء',8,{stitch:'#1d6b63'}],m_wine:['مصرّ عنابي',14,{massar:'#7d2b3a'}],m_green:['مصرّ أخضر',14,{massar:'#1d6b63'}],m_gold:['مصرّ ذهبي',16,{massar:'#c9a45a'}],m_blue:['مصرّ أزرق',14,{massar:'#2f4a7a'}],cap:['كاب رياضي',6,{hat:'cap',capC:'#1b1d22'}],none:['بدون غطاء راس',0,{hat:'none'}]};
export const HAIRS={crop:['قصير مرتب',2],buzz:['ماكينة على واحد',2],fade:['تدريج',3],side:['فرقة جنب',3],quiff:['مرفوع قدّام',4],slick:['مسرّح لورا',3],curly:['كيرلي',4],curlf:['كيرلي وتدريج',5],afro:['كشّة',5],mid:['طويل',4],bald:['حلاقة كاملة',2]};
export const BEARDS={full:['لحية محددة',2],line:['خط رفيع',3],goat:['سكسوكة',2],must:['شنب بس',2],sunna:['لحية بدون شنب',2],none:['وجه نظيف',2]};
// how long the beard is left, in days of growth
export const BLEN={stub:['خفيفة',2],short:['قصيرة',2],mid:['متوسطة',2],long:['طويلة',2]},BDAYS={stub:.7,short:3,mid:10,long:20};
export const DYES=[['','أسود طبيعي'],['#2e1b10','بني غامق'],['#43270f','كستنائي'],['#5c2a10','حناء'],['#6b6863','رمادي'],['#c4c0b8','أبيض']];
// what breaking public property costs
export const COSTS={lamp:['عمود إنارة',180],palm:['نخلة',120],tree:['شجرة',70],bin:['صندوق قمامة البلدية',35],acacia:['شجرة سمر',60],end:['حاجز طريق',45],wall:['جدار مبنى',90],person:['دعم شخص',150],car:['صدم موتر',60]};
export const MODS={eng:['المحرك',[180,420,900],'سرعة وتسارع أقوى'],brk:['البريكات',[90,200,420],'يوقف أسرع'],tyre:['التواير',[80,190,400],'ثبات في اللفّات والرمل'],body:['الحماية',[120,260,520],'خراب أقل في الحوادث']};
