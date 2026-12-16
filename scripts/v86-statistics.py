"""Predeclared strict zero-margin paired evaluation. No pooling across conditions."""
import json,sys,statistics as st,itertools,math,hashlib,random
from pathlib import Path
p=Path(sys.argv[1]); data=json.loads((p/'registry.json').read_text());rows=data['rows']; results=[]
def analyze(d):
    n=len(d);assert n==10
    s=sorted(d);mean=st.mean(d);median=st.median(d)
    # Exact distribution-free 97.85% median interval [2nd,9th] at n=10, for continuous paired differences.
    ci=[s[1],s[-2]]
    # Exact two-sided sign-flip test of mean under exchangeability, not a noninferiority test.
    perms=[abs(sum(v*a for v,a in zip(d,signs))/n) for signs in itertools.product((-1,1),repeat=n)]
    prob=sum(x>=abs(mean)-1e-10 for x in perms)/len(perms)
    rng=random.Random(8601);boot=sorted(st.mean(rng.choices(d,k=n)) for _ in range(20000))
    return dict(values=d,median=median,mean=mean,medianCI97_85=ci,bootstrapMeanCI95=[boot[499],boot[19499]],signFlipP=prob,negative=sum(v<0 for v in d),zero=sum(v==0 for v in d),positive=sum(v>0 for v in d),strictNonregression=median<=0 and ci[1]<=0)
for c in data['conditions']:
    cid=c['id'];rs=[r for r in rows if r['condition']['id']==cid];assert len(rs)==20
    pairs=[{r['mode']:r for r in rs if r['trial']==t} for t in range(1,11)];assert all(len(x)==2 for x in pairs)
    assert sum(x['historical']['order']=='HS' for x in pairs)==5
    metrics={}
    for k in ('lcp','fcp','excessLongTaskMs','responseStart','load'):
        h=[x['historical']['metrics'][k] for x in pairs];s=[x['supported']['metrics'][k] for x in pairs]
        d=[b-a for a,b in zip(h,s)];metrics[k]=dict(historical=h,supported=s,historicalMedian=st.median(h),supportedMedian=st.median(s),paired=analyze(d),orderMeanHS=st.mean(d[::2]),orderMeanSH=st.mean(d[1::2]))
    results.append(dict(condition=c,metrics=metrics))
for r in rows:
    raw=(p/(r['id']+'.trace.json')).read_bytes();assert hashlib.sha256(raw).hexdigest()==r['traceSHA256'];t=json.loads(raw);assert len(t['traceEvents'] if isinstance(t,dict) else t)==r['traceEvents']
out=dict(scope='Zero margin; primary actual LCP and observed long-task excess, not Lighthouse TBT. Interval is conservative distribution-free median interval under independent continuous paired differences; ties/discretization reduce inferential precision. Bootstrap mean interval descriptive. Sign-flip p not evidence of equivalence. No multiplicity-adjusted claim. All conditions must pass primary strict gates, historical simulated gates remain separate.',groups=results,traceHashes=len(rows),events=sum(r['traceEvents'] for r in rows),strictAllPrimary=all(g['metrics'][k]['paired']['strictNonregression'] for g in results for k in ('lcp','excessLongTaskMs')),blockedExternal=data['blockedExternal'])
(p/'statistics.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps({g['condition']['id']:{k:v['paired'] for k,v in g['metrics'].items() if k in ('lcp','excessLongTaskMs')} for g in results},indent=2))
