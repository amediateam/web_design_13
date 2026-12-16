import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../../../evidence/'+p,import.meta.url)));
test('component registry paths exist and no unproven original identity',()=>{const rows=read('v3-component-registry.json');assert.equal(rows.length,15);for(const row of rows){assert.ok(existsSync(new URL('../../../'+row.file,import.meta.url)));assert.equal(row.originalIdentity,'HOLD')}});
test('page section registry covers eight routes',()=>{const rows=read('v3-page-section-registry.json');assert.equal(rows.length,8);assert.equal(new Set(rows.map(r=>r.path)).size,8);assert.equal(rows.reduce((n,r)=>n+r.localSections.length,0),31)});
test('interaction register keeps original unknowns',()=>{assert.equal(read('v3-interaction-registry.json').length,9);assert.ok(read('v3-interaction-registry.json').every(r=>r.originalRuntime==='HOLD'))});
