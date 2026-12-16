import {chromium} from '@playwright/test';
import {writeFile,mkdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base='https://www.stackerhq.com';
const old=JSON.parse(await readFile('../../evidence/v3-measured/public-structure.json','utf8'));
const out={method:'Read-only bounded original browser observations; no form submit, no external navigation, no source storage',records:[],stop:null};
if(old.stopReason||old.records.some(r=>[401,403,429].includes(r.status))){out.stop='Historical restriction; no requests';await mkdir('../../audit-output',{recursive:true});await writeFile('../../audit-output/v3-public-runtime.json',JSON.stringify(out,null,2));process.exit(0)}
const browser=await chromium.launch({headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
const digest=s=>createHash('sha256').update(s).digest('hex');
await ctx.route('**/*',r=>{const req=r.request(),u=new URL(req.url());return u.origin===base&&['GET','HEAD'].includes(req.method())?r.continue():r.abort()});
let restricted=false;
try{for(const path of ['/','/pricing']){
 if(restricted)break;
 const page=await ctx.newPage();page.on('response',r=>{if([401,403,429].includes(r.status())&&new URL(r.url()).origin===base)restricted=true});
 const row={path,attempts:[]};out.records.push(row);
 try{const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000});row.http=response?.status();if(restricted||[401,403,429].includes(row.http)){out.stop='HTTP restriction';break}if(row.http!==200)continue;
 await page.waitForTimeout(1000);
 const snapshot=async()=>{const s=await page.evaluate(()=>({tabs:[...document.querySelectorAll('[role=tab]')].map(e=>({selected:e.getAttribute('aria-selected'),controls:!!e.getAttribute('aria-controls')})),visiblePanels:[...document.querySelectorAll('[role=tabpanel]')].filter(e=>e.getClientRects().length).map(e=>e.innerText),visiblePrices:[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.getClientRects().length&&/^\s*\$\s?\d[\d,.]*(?:\s*\/\s*(?:mo|month|yr|year))?\s*$/i.test(e.innerText||'')).map(e=>e.innerText.trim()).slice(0,20),buttons:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>({text:e.innerText.trim(),pressed:e.getAttribute('aria-pressed'),expanded:e.getAttribute('aria-expanded')}))}));return {tabs:s.tabs,panelHashes:s.visiblePanels.map(digest),visiblePrices:s.visiblePrices,buttons:s.buttons.map(b=>({textHash:digest(b.text),pressed:b.pressed,expanded:b.expanded}))}};
 row.initial=await snapshot();
 if(path==='/'){
 const tabs=page.getByRole('tab');const count=Math.min(await tabs.count(),3);
 for(let i=0;i<count&&!restricted;i++){const t=tabs.nth(i);if(!await t.isVisible()||!await t.isEnabled())continue;const before=await snapshot();await t.click({timeout:3000});await page.waitForTimeout(300);const after=await snapshot();row.attempts.push({control:'tab',ordinal:i,before,after,urlUnchanged:page.url()===base+'/'})}
 }else{
 for(const label of ['Yearly','Monthly']){if(restricted)break;const b=page.getByRole('button',{name:label,exact:true});if(await b.count()!==1||!await b.isVisible()||!await b.isEnabled()){row.attempts.push({control:label,status:'NOT_FOUND_UNIQUE_BUTTON'});continue}const before=await snapshot();await b.click({timeout:3000});await page.waitForTimeout(300);const after=await snapshot();row.attempts.push({control:label,before,after,urlUnchanged:page.url()===base+'/pricing'})}
 }
 }catch(e){row.error=String(e).slice(0,400)}finally{await page.close()}
 if(restricted)out.stop='HTTP restriction observed';
}}finally{await browser.close();await mkdir('../../audit-output',{recursive:true});await writeFile('../../audit-output/v3-public-runtime.json',JSON.stringify(out,null,2));console.log(JSON.stringify({pages:out.records.length,attempts:out.records.map(r=>({path:r.path,http:r.http,attempts:r.attempts.length,error:r.error})),stop:out.stop}))}
