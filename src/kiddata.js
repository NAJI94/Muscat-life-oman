// Who the children of the quarter are, how tall they are at each age, when they are out and what they say. No Three.js here.
import {clamp} from './util.js';
/** id, name, girl, age, colour, second colour, skin */
export const KIDS=[
  {n:'يزن',a:5,c:'#f4f1e8',s:'#1f6f78',k:0},{n:'رزان',g:1,a:6,c:'#1f6b52',s:'#e0b45a',k:2},{n:'المهند',a:9,c:'#cfd8de',s:'#8a4a1e',k:1},{n:'حور',g:1,a:10,c:'#7a2450',s:'#e6c98a',k:0},{n:'عزان',a:12,c:'#e8dcc0',s:'#24568f',k:3},{n:'الريم',g:1,a:13,c:'#27456f',s:'#d9b36a',k:1},
  {n:'قيس',a:7,c:'#dbe5dc',s:'#1d6b63',k:2},{n:'ميار',g:1,a:8,c:'#a2532a',s:'#f0d9a0',k:3},{n:'أحمد',a:13,c:'#f6f3ec',s:'#7d2b3a',k:0},{n:'غلا',g:1,a:5,c:'#5b3b86',s:'#e6c98a',k:1},{n:'سلطان',a:10,c:'#d5cbb6',s:'#2f5fa8',k:2},{n:'شوق',g:1,a:11,c:'#1f5a6a',s:'#e0b45a',k:0}];
/** height in metres by age, for a boy or a girl of the gulf */
export const tall=a=>clamp(.83+a*.057,1.02,1.6);
export const group=a=>a<7?0:a<11?1:2;
/** what the children do at an hour of the day; nothing means they are at home or in class */
export const planOf=(h,wet=0)=>wet>.12?null:h>=6&&h<7.4||h>=13&&h<14.3?'school':h>=16&&h<19.4?'play':h>=9&&h<11?'few':null;
export const HELLO=[['السلام عليكم!','هلا! شحالك؟','شوف نعالي الجديدة!','أنا كبير، عمري {a} سنين','ماما قالت لا أبعد من البيت'],['وعليكم السلام!','هلا والله!','{تعال العب|تعالي العبي} ويانا','اليوم خلصت الواجب كله','بكرة عندنا إملاء'],['وعليكم السلام والرحمة','{حيّاك|حيّاش} الله','عندنا مباراة بعد شوي','إن شاء الله أسوق {مثلك|مثلش} لما أكبر','المدرسة زينة بس الرياضيات صعبة']];
export const CAR=[['وااو سيارة!','بيب بيب!'],['شوف الموتر!','دعّس! دعّس!'],['موتر زين والله','كم حصان هذا؟']],THANKS=[['شكراً!','يمي حلاوة!'],['{مشكور|مشكورة} وايد!','الله، حلاوة!'],['{مشكور، ما تقصّر|مشكورة، ما تقصّرين}','{تسلم|تسلمين} والله']],
  PET=[['الله! ممكن ألمسه؟'],['شو اسمه؟ يعض؟'],['{حيوانك|حيوانش} مرتب ما شاء الله']],BYE=['يلا، أذّن المغرب','أمي تناديني','باكر نكمل'],SAFE=['انتبه الموتر!','عدّوا على الجنب!'],GOT=['{مسكتك|مسكتش}! {دورك|دورش}','عليك الدور!'],SCHOOL=['صباح الخير!','تأخرنا عن الطابور','حليت الواجب؟','عندنا رياضة اليوم'],BACK=['وأخيراً خلصت المدرسة','جوعان، شو الغدا؟','نلعب العصر؟'];
export const any=a=>a[Math.random()*a.length|0];
export const lineOf=(age,h=16,rand=Math.random)=>{const L=HELLO[group(age)];return L[rand()*L.length|0].replace('{a}',age)};
