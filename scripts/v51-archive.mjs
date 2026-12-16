import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {riseState} from '../apps/next/src/utils/timelineOracle.js';
const input=await readFile('evidence/v5-retest/runtime-observations.json');const r=JSON.parse(input);
const out='evidence/v51-measured';await mkdir(out,{recursive:true});const save=(n,v)=>writeFile(out+'/'+n+'.json',JSON.stringify(v,null,2)+'\n');
const targets=[],instances=[],oracle=[],scroll=[],header=[],states=[];
let contexts=0,frames=0,originalFrames=0;
for(const c of r.contexts){const id={side:c.side,path:c.path,viewport:c.viewport,motion:c.motion};contexts++;
 const snapshots=[...(c.initial?[{label:'initial',s:c.initial}]:[]),...c.actions.flatMap(a=>[...(a.before?[{label:a.name+':before',s:a.before}]:[]),...(a.frames??[]).map(s=>({label:a.name+':'+s.targetMs,s}))])];
 for(const a of c.actions){frames+=(a.frames??[]).length;if(c.side==='original')originalFrames+=(a.frames??[]).length;
 const fs=a.frames??[];
 if(a.name.startsWith('scroll-'))scroll.push({...id,action:a.name,cssScrollBehavior:a.before?.samples.html?.[0]?.css.scrollBehavior,start:a.before?.scrollY,points:fs.map(s=>({targetMs:s.targetMs,actualMs:s.actualMs,y:s.scrollY,header:s.samples.header?.[0]?.box??null})),finalSample:fs.at(-1)?.scrollY,controller:'HOLD',targetCoordinate:'NOT_ARCHIVED',completion:'NOT_INFERRED_FROM_LAST_SAMPLE'});
 if(/menu|faq/.test(a.name))states.push({...id,action:a.name,status:a.status,error:a.error??null,visibleNavBefore:a.before?.samples.nav?.length??null,visibleNavAfter:fs.at(-1)?.samples.nav?.length??null,headerBefore:a.before?.samples.header?.[0]?.box??null,headerAfter:fs.at(-1)?.samples.header?.[0]?.box??null,detailsBefore:a.before?.samples.details?.map(x=>x.open)??null,detailsAfter:fs.at(-1)?.samples.details?.map(x=>x.open)??null});
 }
 if(c.side!=='original')continue;
 for(const {label,s} of snapshots){
 for(const [selector,items] of Object.entries(s.samples))for(const [ordinal,e] of items.entries())if(e.css.animationName!=='none')targets.push({...id,label,selector,ordinal,tag:e.tag,css:e.css,box:e.box,identity:'OBSERVED_SELECTOR_ORDINAL_NOT_STABLE_DOM_ID'});
 for(const [ordinal,a] of s.animations.entries())instances.push({...id,label,ordinal,...a,target:'HOLD_NOT_ARCHIVED',identity:'PER_SNAPSHOT_ORDINAL_ONLY'});
 if(s.samples.header?.[0])header.push({...id,label,scrollY:s.scrollY,box:s.samples.header[0].box,css:s.samples.header[0].css});
 if(label.endsWith(':before'))continue;
 const h=s.samples.h1?.[0]?.css;if(h?.animationName!=='rise-in'||Number(h.opacity)>=1)continue;
 const delay=parseFloat(h.animationDelay)*1000;const y=Number(h.transform.split(',').at(-1).replace(')','').trim());const opacity=Number(h.opacity);
 const candidates=s.animations.filter(a=>a.type==='CSSAnimation'&&a.timing.duration===900&&a.timing.delay===delay&&typeof a.currentTime==='number').map(a=>{const p=riseState(a.currentTime,delay);return {time:a.currentTime,predicted:p,opacityError:Math.abs(p.opacity-opacity),yError:Math.abs(p.y-y)}});
 const distinct=[...new Map(candidates.map(x=>[x.time,x])).values()];const matches=distinct.filter(x=>x.opacityError<=1e-6&&x.yError<=1e-6);
 oracle.push({...id,label,delay,opacity,y,amplitudeEstimate:y/(1-opacity),candidates:distinct,matches,status:matches.length===1?'PASS_UNIQUE_CLOCK_VALUE_NOT_INSTANCE':'HOLD'});
 }
}
assert.equal(contexts,10);assert.equal(frames,240);assert.equal(originalFrames,90);assert.equal(oracle.length,6);assert.ok(oracle.every(x=>x.status.startsWith('PASS')));
const timingGroups=Object.values(instances.reduce((m,a)=>{const k=[a.type,a.timing?.duration,a.timing?.delay,a.timing?.endTime].join('|');m[k]??={type:a.type,duration:a.timing?.duration,delay:a.timing?.delay,endTime:a.timing?.endTime,observations:0,target:'HOLD_NOT_ARCHIVED'};m[k].observations++;return m},{}));
const summary={sourceSha256:createHash('sha256').update(input).digest('hex'),contexts,frames,originalFrames,targetRecords:targets.length,animationObservations:instances.length,timingGroups:timingGroups.length,oracleSamples:oracle.length,maxOpacityError:Math.max(...oracle.map(x=>x.matches[0].opacityError)),maxYError:Math.max(...oracle.map(x=>x.matches[0].yError)),scrollResponses:scroll.length,headerSamples:header.length,menuFaqRecords:states.length,originalRequests:0,limitations:['Six late-phase samples only; model selection and clock matching on same archive; no independent original holdout','Computed H1 identity is direct; document.getAnimations lacks effect.target and stable IDs','Null endTime is serialized non-finite or null; iteration count not archived','No exact original scroll controller or header trajectory inferred']};
await save('animation-target-registry',{targets,instances,timingGroups});await save('timeline-oracle',{model:{duration:900,amplitude:12,curve:[.22,1,.36,1]},samples:oracle,scope:'Fitted late-phase CSS model, not original keyframe source'});await save('scroll-response-registry',scroll);await save('header-registry',header);await save('menu-faq-registry',states);await save('summary',summary);console.log(JSON.stringify(summary));
