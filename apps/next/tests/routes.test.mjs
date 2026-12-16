import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {routes,solutionTabs} from '../src/config/routes.js';import {filterRecords,money} from '../src/utils/records.js';import {records,plans} from '../src/services/demoData.js';
test('all observed routes mapped uniquely',()=>{const evidence=JSON.parse(readFileSync(new URL('../../../evidence/routes.json',import.meta.url)));assert.deepEqual(routes.map(r=>r.path),evidence.map(r=>r.path));assert.equal(new Set(routes.map(r=>r.path)).size,8)});
test('three use cases',()=>assert.equal(solutionTabs.length,3));
test('filter query and status',()=>{assert.equal(filterRecords(records,'cedar','Ready').length,1);assert.equal(filterRecords(records,'cedar','Review').length,0);assert.equal(filterRecords(records,'').length,4)});
test('monthly pricing reference',()=>assert.deepEqual(plans.map(p=>p.monthly),[79,179,349]));
test('currency formatting',()=>assert.equal(money(2400),'$2,400'));