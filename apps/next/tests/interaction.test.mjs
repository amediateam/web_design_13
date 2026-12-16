import test from 'node:test';import assert from 'node:assert/strict';
import {selectIndex,tabKey,selectPeriod,menuState} from '../src/utils/interactionState.js';
test('tab selection accepts valid index only',()=>{for(let i=0;i<3;i++)for(const v of [-1,0,1,2,3,1.5,NaN,null])assert.equal(selectIndex(i,v,3),Number.isInteger(v)&&v>=0&&v<3?v:i)});
test('tab keyboard wraps and supports endpoints',()=>{for(let i=0;i<3;i++){assert.equal(tabKey(i,'ArrowRight',3),(i+1)%3);assert.equal(tabKey(i,'ArrowLeft',3),(i+2)%3);assert.equal(tabKey(i,'Home',3),0);assert.equal(tabKey(i,'End',3),2);assert.equal(tabKey(i,'Escape',3),null)}assert.equal(tabKey(0,'ArrowRight',0),null)});
test('pricing transitions are idempotent and reject unknown periods',()=>{for(const p of ['monthly','yearly'])for(const n of ['monthly','yearly','invalid'])assert.equal(selectPeriod(p,n),n==='invalid'?p:n)});
test('menu transitions close on navigation',()=>{for(const s of [true,false]){assert.equal(menuState(s,'toggle'),!s);assert.equal(menuState(s,'navigate'),false);assert.equal(menuState(s,'unknown'),s)}});
