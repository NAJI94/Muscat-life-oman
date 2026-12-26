import test from 'node:test';import assert from 'node:assert/strict';import {badName,nameProblem} from '../src/names.js';
const b=s=>Buffer.from(s,'base64').toString();
test('ordinary Omani and foreign names pass',()=>{for(const n of['ناجي','سالم','نورة أحمد','عبدالله','عبد الرحمن','محمد','بو سالم','أم خالد','الزبير','زبيدة','كلثوم','عبدالرب','كسرى','جمانة','سكينة','حمد 99','Naji','Said','Ali 2','Hassan','Cassandra','Nicole','خليفة','زينب','شيخة','قاسم','مازن','عيسى','نيكول','Zainab','ناصر','مزنة','الخطاب','خزيمة','Moza'])assert.equal(nameProblem(n),'',n)});
test('offensive names, spellings and tricks are refused',()=>{for(const e of['ZnVjaw==','RnVVY2s=','c2gxdA==','2YPZhNio','2YPYs9mF2YM=','2K3Zhdin2LE=','2YbZgNmK2YPZgA==','2YIg2K0g2Kg=','2LTYsdmF2YjZiNmI2Lc='])assert.ok(badName(b(e)),e)});
test('empty, symbols and impersonation are refused',()=>{for(const n of['',' ','ا','12','<b>','المدير','Admin','الله'])assert.ok(nameProblem(n),n)});
