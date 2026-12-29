// Which season it is: Ramadan, the two feasts and the National Day, by the calendar of Muscat, or as the owner of the game sets it.
export const SEASONS={ramadan:{n:'رمضان',hi:['رمضان كريم','مبارك عليكم الشهر','تقبّل الله صيامكم'],note:'مبارك عليكم الشهر الفضيل. الشوارع لبست زينة رمضان.'},
  eid:{n:'العيد',hi:['عيدكم مبارك','كل عام وأنتم بخير','من العايدين'],note:'عيدكم مبارك! الليلة الساعة 9 ألعاب نارية في سماء مسقط.',fire:1},
  national:{n:'اليوم الوطني',hi:['كل عام وعمان بخير','عيد وطني مجيد','عاشت عمان'],note:'كل عام وعمان بخير! الليلة الساعة 9 ألعاب نارية في سماء مسقط.',fire:1}};
let F=null,H=null;
/** the season of a moment and a word that is new every year. set = what the owner chose: '' by the calendar, 'off' none, or the name of one */
export function seasonOf(now=Date.now(),set=''){const g=Object.fromEntries((F??=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Muscat',year:'numeric',month:'numeric',day:'numeric'})).formatToParts(now).map(p=>[p.type,+p.value]));
  if(set==='off')return null;if(Object.hasOwn(SEASONS,set))return{k:set,id:`${set}:${g.year}`};if(g.month===11&&g.day>=18&&g.day<=21)return{k:'national',id:`national:${g.year}`};
  let h;try{H??=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'Asia/Muscat',year:'numeric',month:'numeric',day:'numeric'});if(!/islamic/.test(H.resolvedOptions().calendar))return null;h=Object.fromEntries(H.formatToParts(now).map(p=>[p.type,parseInt(p.value,10)]))}catch{return null}
  if(h.month===9)return{k:'ramadan',id:`ramadan:${h.year}`};if(h.month===10&&h.day<=4)return{k:'eid',id:`fitr:${h.year}`};if(h.month===12&&h.day>=10&&h.day<=13)return{k:'eid',id:`adha:${h.year}`};return null}
