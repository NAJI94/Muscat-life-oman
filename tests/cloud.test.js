import test from 'node:test';import assert from 'node:assert/strict';
import {idFor,enc,dec,applyEdit} from '../src/cloud.js';
const lists={missions:8,ids:['m1','m2','m3','m4','m5','m6','m7','m8'],cars:['camry','supra'],degs:['eng'],shops:['cafe'],jobs:['rig']};
const S=()=>({money:5,rep:0,story:0,done:[],body:{health:50},owned:['saif'],cur:{type:'saif'},degs:[],shops:{},hours:{},ack:''});
test('sign-in ids are ASCII, short enough and spacing-insensitive',()=>{const a=idFor('عبدالرحمن محمد');assert.match(a,/^[\x21-\x7e]+$/);assert.ok(a.split('@')[0].length<=64);assert.equal(idFor(' Ali  B '),idFor('ali b'))});
test('fields survive encoding',()=>assert.deepEqual(dec(enc({a:'x',b:2.5,c:true})),{a:'x',b:2.5,c:true}));
test('admin edits apply once and are clamped',()=>{const s=S(),e=JSON.stringify({id:'1',set:{money:-9,health:900,story:3,owned:['barq','hack'],shops:{cafe:9,x:1}}});assert.ok(applyEdit(s,e,lists));assert.equal(s.money,0);assert.equal(s.body.health,100);assert.deepEqual(s.done,['m1','m2','m3']);assert.deepEqual(s.owned,['supra']);assert.deepEqual(s.shops,{cafe:3});s.money=7;assert.equal(applyEdit(s,e,lists),null);assert.equal(s.money,7);assert.equal(applyEdit(s,'{bad',lists),null)});
