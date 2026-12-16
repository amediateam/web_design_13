import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const a='../../historical/v4/audit-output/v4', b='../../historical/calibration/audit-output/v4-calibration',out='../../audit-output/v41c';
const m=JSON.parse(await readFile(a+'/measurement.json')), c=JSON.parse(await readFile(b+'/comparison.json'));
const digest=x=>createHash('sha256').update(x).digest('hex');
const verified=async(path,sha)=>{const x=await readFile(path);assert.equal(digest(x),sha,path);return x};
const variants=[
  {
    "id": "control",
    "css": ""
  },
  {
    "id": "lead-min-control",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}"
  },
  {
    "id": "lead-min-gap-20",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:20px}"
  },
  {
    "id": "lead-min-gap-24",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:24px}"
  },
  {
    "id": "lead-min-gap-28",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:28px}"
  },
  {
    "id": "lead-min-gap-36",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:36px}"
  },
  {
    "id": "lead-min-gap-40",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:40px}"
  },
  {
    "id": "lead-min-gap-48",
    "css": "[data-section=solution-hero]{padding-top:27.6px}[data-section=solution-hero] .lead{font-size:18.4px;font-weight:600;line-height:25.76px;letter-spacing:-.3px;min-height:103.04px}[data-section=solution-hero]{gap:48px}"
  }
];
const records=[],regions=[],geometry=[],wrapping=[],hero=[],hashes=[];
await mkdir(out+'/screens',{recursive:true});
const browser=await chromium.launch();
const measure=async(page,original,local)=>page.evaluate(async ({a,b})=>{
 const decode=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const ctx=c.getContext('2d');ctx.drawImage(i,0,0);return {w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}};
 const [x,y]=await Promise.all([decode(a),decode(b)]);if(x.w!==y.w||x.h!==y.h)throw Error('dimension mismatch');const cuts=x.h===844?[0,100,200,350,500,650,844]:[0,100,200,350,500,650,x.h];let total=0;const bands=[];
 for(let j=0;j<cuts.length-1;j++){let sum=0;for(let k=cuts[j]*x.w*4;k<cuts[j+1]*x.w*4;k+=4)for(let t=0;t<3;t++)sum+=Math.abs(x.data[k+t]-y.data[k+t]);total+=sum;bands.push({start:cuts[j],end:cuts[j+1],contribution:sum/(x.w*x.h*3*255),mae:sum/(x.w*(cuts[j+1]-cuts[j])*3*255)})}
 return {mae:total/(x.w*x.h*3*255),bands};
},{a:original.toString('base64'),b:local.toString('base64')});
const snap=async page=>page.evaluate(()=>{
 const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height}};
 const h=document.querySelector('main h1'),s=h.closest('section'),lead=s?.querySelector('.lead'),cta=s?.querySelector('.primary'),demo=s?.querySelector('.demo'),cs=getComputedStyle(h),lines=new Map();
 const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;for(let i=0;i<n.length;i++){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect();if(!b.width)continue;const k=b.y.toFixed(2);lines.set(k,(lines.get(k)??'')+n.textContent[i])}}
 return {h1:box(h),size:parseFloat(cs.fontSize),weight:cs.fontWeight,leading:parseFloat(cs.lineHeight),spacing:cs.letterSpacing,lines:[...lines].map(([y,text])=>({y:Number(y),text})),hero:box(s),lead:box(lead),cta:box(cta),demo:box(demo),overflow:document.documentElement.scrollWidth>innerWidth,notice:!!document.querySelector('.notice')};
});
try{for(const pair of m.pairs){
 const previous=c.rows.find(r=>r.path===pair.path&&r.viewport===pair.viewport);const old=m.profiles.find(p=>p.side==='original'&&p.path===pair.path&&p.viewport.width===pair.metrics.width);const oldLocal=m.profiles.find(p=>p.side==='local'&&p.path===pair.path&&p.viewport.width===pair.metrics.width);
 const ref=await verified(a+'/'+pair.originalFile,old.sha256),baseline=await verified(a+'/'+pair.localFile,oldLocal.sha256),calibrated=await verified(b+'/'+pair.localFile.replace('-local','-calibrated'),previous.localSha256);hashes.push({path:pair.path,viewport:pair.viewport,verified:3});
 const ctx=await browser.newContext({viewport:{width:old.viewport.width,height:old.viewport.height},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4173/')?r.continue():r.abort());
 const page=await ctx.newPage();await page.goto('http://127.0.0.1:4173'+pair.path,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 const baseMetric=await measure(page,ref,baseline),calMetric=await measure(page,ref,calibrated);assert.ok(Math.abs(baseMetric.mae-pair.metrics.mae)<1e-12);assert.ok(Math.abs(calMetric.mae-previous.candidateMAE)<1e-12);
 const ob=old.samples.h1[0],lb=oldLocal.samples.h1[0];const originalLineEstimate=ob.box.h/parseFloat(ob.style.lineHeight);
 regions.push({path:pair.path,viewport:pair.viewport,before:baseMetric.mae,calibrated:calMetric.mae,bands:baseMetric.bands.map((x,i)=>({...x,calibratedContribution:calMetric.bands[i].contribution,delta:calMetric.bands[i].contribution-x.contribution}))});
 const isTarget=pair.viewport==='mobile'&&!['/','/pricing'].includes(pair.path);
 const experiments=isTarget?variants:variants.slice(0,1);
 for(const variant of experiments){
 const tag=variant.css?await page.addStyleTag({content:variant.css}):null;
 await page.evaluate(()=>document.fonts.ready);const s=await snap(page);const buf=await page.screenshot({animations:'disabled'});const metric=await measure(page,ref,buf);
 const protectedH1=Math.abs(s.size-parseFloat(previous.type.size))<.15&&s.weight===previous.type.weight&&Math.abs(s.leading-parseFloat(previous.type.leading))<.2;
 const threshold=previous.delta>0?pair.metrics.mae:previous.candidateMAE;
 const file=pair.localFile.replace('screens/','').replace('-local','-'+variant.id);
 await writeFile(out+'/screens/'+file,buf);
 const row={path:pair.path,viewport:pair.viewport,variant:variant.id,mae:metric.mae,threshold,delta:metric.mae-previous.candidateMAE,protectedH1,overflow:s.overflow,notice:s.notice,sha256:digest(buf),matchesArchive:digest(buf)===previous.localSha256,regional:metric.bands};
 records.push(row);geometry.push({path:pair.path,viewport:pair.viewport,variant:variant.id,original:ob.box,baseline:lb.box,local:s.h1,originalComputed:ob.style,localComputed:{size:s.size,weight:s.weight,leading:s.leading,spacing:s.spacing}});
 wrapping.push({path:pair.path,viewport:pair.viewport,variant:variant.id,originalLineCountEstimate:originalLineEstimate,originalTextAndExactWrap:'HOLD_NOT_ARCHIVED',localLines:s.lines,localLineCount:s.lines.length});
 hero.push({path:pair.path,viewport:pair.viewport,variant:variant.id,originalFirstSection:old.sections[0]?.box,originalHeading:ob.box,originalFirstParagraph:old.samples.p[0]?.box,local:{hero:s.hero,h1:s.h1,lead:s.lead,cta:s.cta,demo:s.demo}});
 if(tag)await tag.evaluate(e=>e.remove());
 }
 await ctx.close();
}}finally{await browser.close()}
const control=records.filter(r=>r.variant==='control');
const controlStable=control.length===16&&control.every(r=>Math.abs(r.delta)<1e-12&&r.protectedH1&&!r.overflow&&r.notice);
const summaries=variants.slice(1).map(v=>{const r=records.filter(x=>x.variant===v.id);return {id:v.id,css:v.css,pairs:r.length,pass:r.filter(x=>x.mae<=x.threshold+1e-12&&x.protectedH1&&!x.overflow&&x.notice).length,mean:r.reduce((s,x)=>s+x.mae,0)/r.length,eligible:controlStable&&r.length===6&&r.every(x=>x.mae<=x.threshold+1e-12&&x.protectedH1&&!x.overflow&&x.notice)}});
const best=summaries.filter(x=>x.eligible).sort((a,b)=>a.mean-b.mean)[0]??null;
const report={sourceArtifacts:[16961194744,16963330932],originalRequests:0,hashes,verifiedPngs:hashes.length*3,historicalMaeRecomputations:regions.length*2,controlStable,controlHashMatches:control.filter(x=>x.matchesArchive).length,experiments:records.length,summaries,eligibleCandidate:best,records};
for(const [n,v] of Object.entries({'regional-error-budget':regions,'h1-geometry-registry':geometry,'line-wrapping-registry':wrapping,'hero-layout-comparison':hero,'differential-experiments':report}))await writeFile(out+'/'+n+'.json',JSON.stringify(v,null,2)+'\n');
console.log(JSON.stringify({controlStable,controlHashMatches:report.controlHashMatches,experiments:records.length,summaries,eligibleCandidate:best?.id??null}));
