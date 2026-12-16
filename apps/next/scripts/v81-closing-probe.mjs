import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const out='../../audit-output/v81-closing';await mkdir(out,{recursive:true});
const sha=b=>createHash('sha256').update(b).digest('hex');const browser=await chromium.launch(),readiness=[],headers=[],rootFault=[],bundles={};let blocked=0;
const paths=['/','/customer-portals','/internal-tools','/partner-apps','/pricing','/airtable','/google-sheets','/data-sources'];
async function ctx(port){const c=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await c.route('**/*',r=>{if(r.request().url().startsWith('http://127.0.0.1:'+port+'/'))return r.continue();blocked++;return r.abort()});return c}
async function files(dir,prefix=''){const rows=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+e.name,n=prefix+e.name;if(e.isDirectory())rows.push(...await files(p,n+'/'));else if(/\.(js|css|map)$/.test(n)){const b=await readFile(p);rows.push({file:n,bytes:b.length,sha256:sha(b)})}}return rows}
try{
 for(const [key,dir] of [['baseline','../../historical/v8-source/apps/next/.next'],['candidate','.next']]){
  const chunks=await files(dir+'/static');const manifests={};for(const name of ['build-manifest.json','app-build-manifest.json','server/app-paths-manifest.json','app-path-routes-manifest.json'])try{const b=await readFile(dir+'/'+name);manifests[name]={sha256:sha(b),value:JSON.parse(b)}}catch(e){if(e.code!=='ENOENT')throw e}
  bundles[key]={chunks,manifests,jsBytes:chunks.filter(x=>x.file.endsWith('.js')).reduce((n,x)=>n+x.bytes,0),cssBytes:chunks.filter(x=>x.file.endsWith('.css')).reduce((n,x)=>n+x.bytes,0),sourceMaps:chunks.filter(x=>x.file.endsWith('.map')).length};
 }
 for(let trial=1;trial<=3;trial++)for(const port of (trial%2?[4174,4173]:[4173,4174]))for(const path of ['/','/lab/center-stack/pricing']){
  const c=await ctx(port),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const s=await c.newCDPSession(p);await s.send('Performance.enable');
  await p.addInitScript(()=>{window.__probe={lcp:0,cls:0,long:[]};for(const type of ['largest-contentful-paint','layout-shift','longtask'])try{new PerformanceObserver(list=>{for(const e of list.getEntries()){if(type==='largest-contentful-paint')window.__probe.lcp=e.startTime;if(type==='layout-shift'&&!e.hadRecentInput)window.__probe.cls+=e.value;if(type==='longtask')window.__probe.long.push(e.duration)}}).observe({type,buffered:true})}catch{}});
  await p.goto('http://127.0.0.1:'+port+path,{waitUntil:'domcontentloaded'});
  const start=await p.evaluate(()=>performance.now());const target=path==='/'?p.getByRole('tab',{name:'Internal tools'}):p.getByRole('button',{name:'Yearly',exact:true});const attr=path==='/'?'aria-selected':'aria-pressed';
  let attempts=0,done=false;for(let i=0;i<6;i++){attempts++;await target.click({timeout:3000});try{await p.waitForFunction(({pricing})=>pricing?document.querySelector('button[aria-pressed="true"]')?.textContent==='Yearly':document.querySelector('[role=tab][aria-selected="true"]')?.textContent==='Internal tools',{pricing:path!=='/'},{timeout:300});done=true;break}catch{}}
  const end=await p.evaluate(()=>performance.now());const nav=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,marks:performance.getEntriesByType('mark').map(x=>({name:x.name,startTime:x.startTime})),...window.__probe}});const metrics=Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));readiness.push({port,path,trial,attempts,ready:done,start,end,actionMs:end-start,nav,cdp:{ScriptDuration:metrics.ScriptDuration,TaskDuration:metrics.TaskDuration,JSHeapUsedSize:metrics.JSHeapUsedSize},errors,scope:'Early user-action readiness proxy, not isolated React hydration duration'});await c.close()
 }
 for(const port of [4174,4173]){
  for(const path of [...paths,...paths.map(x=>'/lab/center-stack'+(x==='/'?'':x)),'/robots.txt','/missing-v81','/favicon.ico']){
   const r=await fetch('http://127.0.0.1:'+port+path,{redirect:'manual'});headers.push({port,path,status:r.status,headers:Object.fromEntries(r.headers)});if(path==='/'){const h=await r.text();const assets=[...new Set([...h.matchAll(/\/_next\/static\/[^"<>\\ ]+\.(?:js|css)/g)].map(m=>m[0]))];for(const path of assets){const a=await fetch('http://127.0.0.1:'+port+path);headers.push({port,path,status:a.status,staticAsset:true,headers:Object.fromEntries(a.headers)})}}
  }
 }
 for(let trial=1;trial<=3;trial++){const c=await ctx(4176),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const row={trial,globalFallback:false,resetRecovered:false,errors};try{await p.goto('http://127.0.0.1:4176/',{waitUntil:'networkidle'});await p.getByRole('button',{name:'Trigger root failure'}).click();await p.getByRole('heading',{name:'Unable to load the workspace'}).waitFor({timeout:8000});row.globalFallback=true;await p.getByRole('button',{name:'Try again'}).click();await p.getByRole('button',{name:'Trigger root failure'}).waitFor({timeout:8000});row.resetRecovered=true}catch(e){row.error=String(e).slice(0,500)}finally{rootFault.push(row);await c.close()}}
}finally{await browser.close();for(const [n,v] of Object.entries({readiness,headers,bundles,rootFault,summary:{readinessTrials:readiness.length,headerRecords:headers.length,rootFaultTrials:rootFault.length,originalRequests:0,blockedExternal:blocked}}))await writeFile(out+'/'+n+'.json',JSON.stringify(v,null,2)+'\n')}
assert.equal(readiness.length,12);assert.ok(readiness.every(x=>x.ready&&!x.errors.length));assert.equal(rootFault.length,3);assert.equal(blocked,0);
