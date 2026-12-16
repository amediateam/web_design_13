import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const old=JSON.parse(await readFile('historical/v1/discovery.json'));
const v2=JSON.parse(await readFile('historical/v2/architecture-v2.json'));
const lock=await readFile('historical/next/package-lock.json');
assert.equal(sha(lock),'6963a22d253d1cdc8149fbd8387f784ad373743571c393c3957240566a1a5cb7');
assert.equal(old.records.length,30);assert.equal(old.records.filter(x=>x.sha256).length,20);
const hashes=new Map(old.records.filter(x=>x.sha256).map(x=>[x.url,x.sha256]));
assert.equal(v2.records.length,19);assert.ok(v2.records.every(x=>x.sha256===hashes.get(x.url)));
assert.equal(v2.pageChunkEdges.length,66);assert.equal(v2.routeLinkEdges.length,56);assert.equal(v2.sitemapCandidates.length,8);
const ids=new Map();for(const c of v2.chunkSignals)for(const id of c.moduleMarkerCandidates){if(!ids.has(id))ids.set(id,[]);ids.get(id).push(c.url)}
assert.equal(ids.size,172);
await copyFile('historical/next/package-lock.json','apps/next/package-lock.json');
await mkdir('evidence/v3-history',{recursive:true});
for(const [n,src] of [['v1-discovery.json','historical/v1/discovery.json'],['v2-architecture.json','historical/v2/architecture-v2.json']])await copyFile(src,'evidence/v3-history/'+n);
await writeFile('evidence/v3-module-candidate-registry.json',JSON.stringify([...ids].map(([id,chunks])=>({id,chunks,sourceArtifact:16962765116,status:'HEURISTIC_NOT_MODULE_ID_PROOF',componentIdentity:null})),null,2)+'\n');
await writeFile('evidence/v3-history/integrity.json',JSON.stringify({lockSha256:sha(lock),historicalHashMatches:19,markerCandidates:ids.size,pageChunkEdges:66,routeLinks:56,sitemap:8},null,2)+'\n');
