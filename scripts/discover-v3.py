import json, hashlib, urllib.request, urllib.error, re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlsplit
ROOT='https://www.stackerhq.com'
old=json.loads(Path('evidence/v3-history/v2-architecture.json').read_text())
expected={r['url']:r['sha256'] for r in old['records']}
report={'records':[],'pages':[],'registrationSignals':[],'limitations':['HTMLParser token counts, not rendered DOM','registration regex is heuristic, no module identity inference','no original source or labels stored','no runtime interaction sampled']}
stopped=False
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect())
def get(url):
 global stopped
 if stopped or urlsplit(url).netloc!='www.stackerhq.com': return None
 row={'url':url};report['records'].append(row)
 try:
  with opener.open(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=12) as r:
   row['status']=r.status;row['type']=r.headers.get('content-type');data=r.read(4000001)
   if len(data)>4000000:row['skipped']='limit';return None
   row['bytes']=len(data);row['sha256']=hashlib.sha256(data).hexdigest();row['matchesV2']=row['sha256']==expected.get(url)
   return data.decode('utf-8','replace')
 except urllib.error.HTTPError as e:
  row['status']=e.code
  if e.code in (401,403,429):stopped=True;report['stopReason']=e.code
 except Exception as e:row['error']=str(e)
class Profile(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.sections=[];self.active=[];self.landmarks={};self.controls={};self.hrefs=set();self.headings=[];self.current=None
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t in ('header','nav','main','footer','section','h1','h2','h3','button','details','summary','a','input','select','form'):self.landmarks[t]=self.landmarks.get(t,0)+1
  if t=='section':
   s={'ordinal':len(self.sections)+1,'depth':len(self.active),'headings':[],'buttons':0,'links':0,'images':0,'details':0}
   self.sections.append(s);self.active.append(s)
  if t in ('h1','h2','h3','h4','h5','h6'):
   self.current={'level':int(t[1]),'text':''}
  if t in ('button','input','select','summary') or a.get('role') in ('tab','button'):
   k=t+':'+str(a.get('role','native'));self.controls[k]=self.controls.get(k,0)+1
  if t=='a' and a.get('href'):
   u=urljoin(ROOT,a['href']);p=urlsplit(u)
   if p.scheme in ('http','https'):self.hrefs.add('same-origin' if p.netloc=='www.stackerhq.com' else 'external')
  if self.active:
   s=self.active[-1]
   if t in ('button','a','img','details'):s[{'button':'buttons','a':'links','img':'images','details':'details'}[t]]+=1
 def handle_data(self,d):
  if self.current is not None:self.current['text']+=d
 def handle_endtag(self,t):
  if self.current and t=='h'+str(self.current['level']):
   h={'level':self.current['level'],'textSha256':hashlib.sha256(' '.join(self.current['text'].split()).encode()).hexdigest(),'characters':len(' '.join(self.current['text'].split()))}
   self.headings.append(h)
   if self.active:self.active[-1]['headings'].append(h)
   self.current=None
  if t=='section' and self.active:self.active.pop()
for row in old['pages']:
 u=row['url'];b=get(u)
 if b is None or 'text/html' not in (report['records'][-1].get('type') or ''):continue
 p=Profile();p.feed(b);report['pages'].append({'url':u,'landmarks':p.landmarks,'sections':p.sections,'headings':p.headings,'controls':p.controls,'linkKinds':sorted(p.hrefs)})
for c in old['chunkSignals']:
 u=c['url'];b=get(u)
 if b is None or 'javascript' not in (report['records'][-1].get('type') or ''):continue
 report['registrationSignals'].append({'url':u,'turbopackTokenCount':len(re.findall(r'\bTURBOPACK\b',b)),'pushMarkerCount':len(re.findall(r'TURBOPACK[^;\n]{0,120}\.push\s*\(',b)),'heuristicHistoricalCandidates':len(c['moduleMarkerCandidates']),'originalModuleIdentity':'HOLD'})
Path('audit-output').mkdir(exist_ok=True);Path('audit-output/v3-public-structure.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'requests':len(report['records']),'pages':len(report['pages']),'sections':sum(len(p['sections']) for p in report['pages']),'matches':sum(r.get('matchesV2',False) for r in report['records']),'registrationChunks':len(report['registrationSignals']),'stop':report.get('stopReason')}))
