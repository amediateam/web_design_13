import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const historic='../../historical/v4/audit-output/v4';
const source=JSON.parse(await readFile(historic+'/measurement.json','utf8'));
const out='../../audit-output/v4-calibration';await mkdir(out+'/screens',{recursive:true});
const rows=[];const browser=await chromium.launch();
try{for(const pair of source.pairs){const old=source.profiles.find(p=>p.side==='original'&&p.path===pair.path&&p.viewport.width===pair.metrics.width);const v=old.viewport;
const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},deviceScaleFactor:1,reducedMotion:'reduce'});
await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4173/')?r.continue():r.abort());
const page=await ctx.newPage();await page.goto('http://127.0.0.1:4173'+pair.path,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
const candidate=await page.screenshot({animations:'disabled'});const reference=await readFile(historic+'/'+pair.originalFile);if(createHash('sha256').update(reference).digest('hex')!==old.sha256)throw Error('historical PNG hash mismatch');
const metrics=await page.evaluate(async({a,b})=>{const load=async x=>{const i=new Image();i.src='data:image/png;base64,'+x;await i.decode();return i};const [i,j]=await Promise.all([load(a),load(b)]);const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const ctx=c.getContext('2d');ctx.drawImage(i,0,0);const x=ctx.getImageData(0,0,c.width,c.height).data;ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(j,0,0);const y=ctx.getImageData(0,0,c.width,c.height).data;let sum=0;for(let k=0;k<x.length;k+=4)for(let q=0;q<3;q++)sum+=Math.abs(x[k+q]-y[k+q]);return {mae:sum/(c.width*c.height*3*255),pixels:c.width*c.height}}, {a:candidate.toString('base64'),b:reference.toString('base64')});
const type=await page.locator('h1').evaluate(e=>{const c=getComputedStyle(e);return {size:c.fontSize,weight:c.fontWeight,leading:c.lineHeight}});
const file=pair.localFile.replace('-local','-calibrated');await writeFile(out+'/'+file,candidate);rows.push({path:pair.path,viewport:pair.viewport,baselineMAE:pair.metrics.mae,candidateMAE:metrics.mae,delta:metrics.mae-pair.metrics.mae,type,referenceSha256:old.sha256,localSha256:createHash('sha256').update(candidate).digest('hex')});await ctx.close()
}}finally{await browser.close();await writeFile(out+'/comparison.json',JSON.stringify({sourceArtifact:16961194744,originalRequests:0,rows,parity:'HOLD'},null,2));console.log(JSON.stringify({pairs:rows.length,meanBefore:rows.reduce((a,r)=>a+r.baselineMAE,0)/rows.length,meanAfter:rows.reduce((a,r)=>a+r.candidateMAE,0)/rows.length}))}
