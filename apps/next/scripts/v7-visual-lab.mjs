import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const out='../../audit-output/v7',orig='../../historical/v4/audit-output/v4',prior='../../historical/v41/audit-output/v41-final';
await mkdir(out+'/screens',{recursive:true});
const m=JSON.parse(await readFile(orig+'/measurement.json')), accepted=JSON.parse(await readFile('../../evidence/acceptance-v41.json')), v6=JSON.parse(await readFile('../../evidence/acceptance-v6.json'));
const hash=x=>createHash('sha256').update(x).digest('hex');
const section='[data-section=solution-hero]';
const offset=section+'{align-items:start;padding-top:calc(var(--ds-section-y) - 9.921875px)}';
const stack=section+'{grid-template-columns:minmax(0,1fr);align-items:start;justify-items:center;padding-top:calc(var(--ds-section-y) - 9.921875px);text-align:center}'+section+'>div:first-child{width:min(768px,100%)}'+section+' h1,'+section+' .lead{margin-inline:auto}'+section+'>.demo,'+section+'>.sync{width:100%;max-width:920px}';
const sync=section+' >.sync{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}'+section+' .sync-label{grid-column:1/-1;grid-row:2;text-align:center}';
const variants=[{id:'control',css:''},{id:'align-start',css:section+'{align-items:start}'},{id:'align-offset',css:offset},{id:'align-offset-sync',css:offset+sync},{id:'center-stack',css:stack},{id:'center-stack-sync',css:stack+sync}];
const calibration=['/airtable','/google-sheets'],validation=['/customer-portals','/internal-tools','/partner-apps','/data-sources'];
const controls=[],atlas=[],componentRois=[],geometry=[],experiments=[],sectionRows=[];
const browser=await chromium.launch();let blocked=0;
const snap=page=>page.evaluate(()=>{
 const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height}};
 const first=s=>box(document.querySelector(s));
 const all=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(box);
 const h=document.querySelector('main h1'),c=getComputedStyle(h),hero=h.closest('section');
 const sections=[...document.querySelectorAll('main section')].map(e=>({key:e.dataset.section??null,box:box(e),headings:[...e.querySelectorAll('h1,h2,h3')].map(h=>({tag:h.tagName,length:h.textContent.trim().length})),links:e.querySelectorAll('a').length,buttons:e.querySelectorAll('button').length}));
 return {h1:box(h),size:parseFloat(c.fontSize),weight:c.fontWeight,leading:parseFloat(c.lineHeight),hero:box(hero),lead:box(hero?.querySelector('.lead')),cta:all('main .primary, main .secondary'),header:first('header'),nav:first('header nav'),footer:first('footer'),h2:all('main h2'),pricing:all('[data-plan]'),demo:all('main .demo'),sync:all('main .sync'),sections,overflow:document.documentElement.scrollWidth>innerWidth,notice:!!document.querySelector('.notice'),demoCount:document.querySelectorAll('main .demo').length,controls:document.querySelectorAll('main button,main input,main select,main summary,main a').length,splitColumns:getComputedStyle(hero).gridTemplateColumns};
});
const compare=async(page,ref,local,rois)=>page.evaluate(async({a,b,rois})=>{
 const decode=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const ctx=c.getContext('2d');ctx.drawImage(i,0,0);return {w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}};
 const [x,y]=await Promise.all([decode(a),decode(b)]);if(x.w!==y.w||x.h!==y.h)throw Error('dimension mismatch');
 const diff=new Uint16Array(x.w*x.h);let total=0,changed=0;for(let i=0;i<diff.length;i++){let n=0;for(let k=0;k<3;k++)n+=Math.abs(x.data[4*i+k]-y.data[4*i+k]);diff[i]=n;total+=n;if(n)changed++}
 const region=(id,box)=>{if(!box)return {id,box:null,status:'NOT_MAPPED'};const l=Math.max(0,Math.floor(box.x)),t=Math.max(0,Math.floor(box.y)),r=Math.min(x.w,Math.ceil(box.x+box.w)),b=Math.min(x.h,Math.ceil(box.y+box.h));if(r<=l||b<=t)return {id,box,status:'OUTSIDE_ARCHIVED_VIEWPORT'};let sum=0;for(let j=t;j<b;j++)for(let i=l;i<r;i++)sum+=diff[j*x.w+i];return {id,box,clip:{x:l,y:t,w:r-l,h:b-t},pixels:(r-l)*(b-t),mae:sum/((r-l)*(b-t)*765),contribution:sum/(x.w*x.h*765),status:'MEASURED_FIXED_ROI'}};
 const cuts=[0,100,200,350,500,650,x.h];const bands=cuts.slice(0,-1).map((t,i)=>region('band-'+i,{x:0,y:t,w:x.w,h:cuts[i+1]-t}));const tiles=[];for(let j=0;j<6;j++)for(let i=0;i<4;i++){const l=Math.floor(i*x.w/4),r=Math.floor((i+1)*x.w/4),t=Math.floor(j*x.h/6),b=Math.floor((j+1)*x.h/6);tiles.push(region('tile-'+j+'-'+i,{x:l,y:t,w:r-l,h:b-t}))}
 return {mae:total/(x.w*x.h*765),changedPixels:changed,bands,tiles,rois:rois.map(r=>({...region(r.id,r.box),basis:r.basis}))};
},{a:ref.toString('base64'),b:local.toString('base64'),rois});
function roisFor(old,s){
 const a=[];const add=(id,box,basis)=>a.push({id,box:box??null,basis});
 for(const sel of ['header','nav','h1','h2','p','footer'])add('original-'+sel,old.samples[sel]?.[0]?.box,'archived original selector ordinal 0; p/h2 semantic identity HOLD');
 for(const sel of ['header','nav','h1','lead','footer','hero'])add('local-'+sel,s[sel],'fixed V6 local box');
 for(const [name,items] of [['original-link',(old.samples.a??[]).filter(x=>x.box.y>=old.samples.h1[0].box.y).slice(0,3).map(x=>x.box)],['original-button',(old.samples.button??[]).slice(0,3).map(x=>x.box)],['original-article',(old.samples.article??[]).slice(0,3).map(x=>x.box)],['local-cta',s.cta.slice(0,3)],['local-pricing',s.pricing],['local-demo',s.demo.slice(0,3)],['local-sync',s.sync.slice(0,2)]]){if(!items.length)add(name+'-unmapped',null,'no sampled box');else items.forEach((box,i)=>add(name+'-'+i,box,'selector candidate only; no cross-site identity assertion'))}
 return a;
}
const err=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.w-b.w)+Math.abs(a.h-b.h);
try{for(const pair of m.pairs){
 const a=accepted.rows.find(x=>x.path===pair.path&&x.viewport===pair.viewport),old=m.profiles.find(x=>x.side==='original'&&x.path===pair.path&&x.viewport.width===pair.metrics.width);
 const ref=await readFile(orig+'/'+pair.originalFile),baseline=await readFile(prior+'/screens/'+pair.localFile.replace('screens/','').replace('-local','-control'));
 assert.equal(hash(ref),old.sha256);assert.equal(hash(baseline),a.sha256);
 const ctx=await browser.newContext({viewport:{width:old.viewport.width,height:old.viewport.height},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',r=>{if(r.request().url().startsWith('http://127.0.0.1:4173/'))return r.continue();blocked++;return r.abort()});
 const page=await ctx.newPage();await page.goto('http://127.0.0.1:4173'+pair.path,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 const s0=await snap(page),rois=roisFor(old,s0),target=old.samples.h1[0].box,originalType=old.samples.h1[0].style;
 const isSolution=pair.viewport==='desktop'&&[...calibration,...validation].includes(pair.path);
 const testVariants=isSolution?variants:variants.slice(0,1);
 const partition=isSolution?(calibration.includes(pair.path)?'CALIBRATION':'ARCHIVED_ROUTE_VALIDATION'):'PROTECTED_CONTROL';
 const before=await compare(page,ref,baseline,rois);assert.ok(Math.abs(before.mae-a.mae)<1e-12);
 assert.ok(Math.abs(before.bands.reduce((n,x)=>n+x.contribution,0)-before.mae)<1e-12);
 assert.ok(Math.abs(before.tiles.reduce((n,x)=>n+x.contribution,0)-before.mae)<1e-12);
 atlas.push({path:pair.path,viewport:pair.viewport,mae:before.mae,originalSha256:hash(ref),protectedSha256:hash(baseline),bands:before.bands,tiles:before.tiles});
 sectionRows.push({path:pair.path,viewport:pair.viewport,original:old.sections,local:s0.sections,originalCount:old.sections.length,localCount:s0.sections.length,status:'ORDINAL_GEOMETRY_ONLY_SEMANTIC_IDENTITY_HOLD'});
 for(const v of testVariants){
 const tag=v.css?await page.addStyleTag({content:v.css}):null;
 const s=await snap(page);const png=await page.screenshot({animations:'disabled'});const met=await compare(page,ref,png,rois);
 const file='screens/'+pair.localFile.replace('screens/','').replace('-local','-'+v.id);await writeFile(out+'/'+file,png);
 const h1Match=Math.abs(s.size-parseFloat(originalType.fontSize))<.15&&s.weight===originalType.fontWeight&&Math.abs(s.leading-parseFloat(originalType.lineHeight))<.2;
 const row={path:pair.path,viewport:pair.viewport,partition,variant:v.id,file,sha256:hash(png),mae:met.mae,strictThreshold:a.mae,delta:met.mae-a.mae,h1Match,rootOverflow:s.overflow,notice:s.notice,contentCountsPreserved:s.controls===s0.controls&&s.demoCount===s0.demoCount&&s.sections.length===s0.sections.length,baselineGeometryError:err(s0.h1,target),geometryError:err(s.h1,target),h1YDelta:s.h1.y-target.y,grid:s.splitColumns,regional:met.bands};
 row.passMAE=row.mae<=row.strictThreshold+1e-12;
 if(v.id==='control'){row.exact=hash(png)===a.sha256;controls.push(row)}
 experiments.push(row);
 geometry.push({path:pair.path,viewport:pair.viewport,partition,variant:v.id,target,local:s.h1,delta:Object.fromEntries(['x','y','w','h'].map(k=>[k,s.h1[k]-target[k]])),hero:s.hero,lead:s.lead,cta:s.cta,demo:s.demo,sync:s.sync,header:s.header,nav:s.nav,footer:s.footer,splitColumns:s.splitColumns});
 componentRois.push({path:pair.path,viewport:pair.viewport,variant:v.id,regions:met.rois.map((r,i)=>({...r,baselineMAE:before.rois[i].mae??null,delta:r.mae===undefined?null:r.mae-before.rois[i].mae}))});
 if(tag)await tag.evaluate(e=>e.remove());
 }await ctx.close();
}}finally{await browser.close()}
const eligible=r=>r.passMAE&&r.h1Match&&!r.rootOverflow&&r.notice&&r.contentCountsPreserved&&r.geometryError<=r.baselineGeometryError+1e-12;
const sums=variants.slice(1).map(v=>{const rows=experiments.filter(r=>r.variant===v.id),cal=rows.filter(r=>r.partition==='CALIBRATION'),val=rows.filter(r=>r.partition==='ARCHIVED_ROUTE_VALIDATION');return {id:v.id,css:v.css,calibrationPass:cal.filter(eligible).length,validationPass:val.filter(eligible).length,allPass:rows.filter(eligible).length,maePass:rows.filter(r=>r.passMAE).length,meanMAE:rows.reduce((n,r)=>n+r.mae,0)/rows.length,meanGeometryError:rows.reduce((n,r)=>n+r.geometryError,0)/rows.length,eligible:rows.length===6&&rows.every(eligible)}});
const calibrationRanking=sums.filter(x=>x.calibrationPass===2).sort((a,b)=>{const mean=id=>{const rows=experiments.filter(r=>r.variant===id&&r.partition==='CALIBRATION');return rows.reduce((n,r)=>n+r.mae,0)/rows.length};return mean(a.id)-mean(b.id)});
const selected=calibrationRanking[0]??null;const exact=controls.every(x=>x.exact&&x.h1Match&&x.passMAE&&!x.rootOverflow&&x.notice);
const summary={baselineCommit:'a9cc5ed01e1960fc6895e2dabdbe467f98a63203',sourceArtifacts:[16961194744,16964851210,16968725541,16967947505],originalRequests:0,blockedExternal:blocked,protectedControls:controls.length,protectedHashes:controls.filter(x=>x.exact).length,h1Matches:controls.filter(x=>x.h1Match).length*3,meanMAE:atlas.reduce((n,x)=>n+x.mae,0)/atlas.length,bandRecords:atlas.length*6,tileRecords:atlas.length*24,componentROIRecords:componentRois.reduce((n,x)=>n+x.regions.length,0),geometryRecords:geometry.length,sectionProfiles:sectionRows.length,experiments:experiments.length,candidateComparisons:experiments.length-controls.length,calibrationSelected:selected?.id??null,validationPassForSelected:selected?.validationPass??null,variants:sums,eligibleVariants:sums.filter(x=>x.eligible).map(x=>x.id),defaultIntegration:'NOT_CHANGED_PROTECTED_EXACT_PNG_AND_V6_GRID_CONTRACT',originalHoldout:'HOLD_NO_INDEPENDENT_ORIGINAL_FRAMES',limitations:['All references historical and previously available; validation is route partition not independent holdout','Fixed component ROIs overlap; only bands or tiles additive','Footer outside screenshot remains geometry only','Original text/font/assets and semantic identity HOLD','No default source changes; any candidate requires separate full V6 matrix and explicit acceptance']};
for(const [name,value] of Object.entries({'visual-difference-atlas':atlas,'component-roi-registry':componentRois,'geometry-oracle':geometry,'section-mapping-geometry':sectionRows,'differential-experiments':experiments,'summary':summary}))await writeFile(out+'/'+name+'.json',JSON.stringify(value,null,2)+'\n');
console.log(JSON.stringify(summary));
assert.equal(controls.length,16);assert.ok(exact);assert.equal(experiments.length,46);assert.ok(Math.abs(summary.meanMAE-v6.mae)<1e-12);
