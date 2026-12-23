// Orders on the goal line speak to the player: «اركب» for a man, «اركبي» for a woman. Only words from this list change, so nouns stay as they are.
const V='اركب سوق روح انزل رجّع اعبر امش جيب عبّ ارجع استلم حصّل ضيّع ردّ الحق تم افتح خذ فك اجمع قابل صوّر احفر جرّب خلّ اتبع دوّر اسمع اشتر استقبل ولّع انفخ احرس نزّل نظّف ادع اكسر اضرب شيل اسأل ابحث وزّع ثبّت انقل شد سكّر ارفع شغّل اسحب خبّر اركض تعلّم اربط حرّك رافق اطلع اقعد أشعل اكتب ودّع اصعد سجّل ساعد بخّر وصّل كلّم وقّف'.split(' ');
const FEM={...Object.fromEntries(V.map(v=>[v,v+'ي'])),'تمشّى':'تمشّي','ابدأ':'ابدئي','ورّ':'ورّي','اجمعها':'اجمعيها','ردّه':'ردّيه','وصّله':'وصّليه','خذه':'خذيه','لاصق':'لاصقة','قريب':'قريبة'};
const NO={'تبتعد':'تبتعدي','توقف':'توقفين','تتحرك':'تتحركي'};
/** @param {string} t @param {boolean|number} f the player is a woman */
export function order(t,f){if(!f)return t;let tm=0,no=0;return t.replace(/[^\s.،:!؟]+/g,w=>{const and=w[0]==='و'&&w.length>2&&FEM[w.slice(1)]&&!FEM[w]?'و':'',k=and?w.slice(1):w;if(no&&NO[w]){no=0;return NO[w]}no=w==='لا';if(w==='تكسره')return'تكسرينه';if((k==='لاصق'||k==='قريب')&&!tm)return w;if(k==='تم')tm=1;const r=FEM[k];return r&&FEM.hasOwnProperty(k)?and+r:w})}
