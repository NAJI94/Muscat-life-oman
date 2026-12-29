// Shops that can be owned: price, and income a minute at the first level.
export const SHOPS={grocery:{name:'بقالة النور',price:600,rate:9},barber:{name:'حلاق الموالح',price:800,rate:12},wash:{name:'مغسلة المواتر',price:1100,rate:17},cafe:{name:'كرك الوادي',price:1500,rate:24},grill:{name:'مشاكيك بو سالم',price:1900,rate:31},halwa:{name:'حلوى خالة مريم',price:2100,rate:35},swahili:{name:'مطبخ زنجبار',price:2300,rate:38},fish:{name:'مطعم البحر',price:2500,rate:41},garage:{name:'كراج أبو ناصر',price:2800,rate:46},fuel:{name:'شيشة البترول',price:4200,rate:72},workshop:{name:'مصنع اللبان',price:7000,rate:125}};
export const shopRate=(id,l)=>Math.round(SHOPS[id].rate*(1+.6*(l-1)));
export const income=shops=>Object.entries(shops).reduce((a,[k,l])=>a+shopRate(k,l),0);
