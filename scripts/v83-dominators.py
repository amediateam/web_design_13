"""Strong-edge graph dominators, not DevTools ephemeron-aware retained size."""
import json, sys, hashlib, zipfile
from pathlib import Path
from collections import defaultdict
def dominators(adj, sizes):
    n=len(adj); pred=[[] for _ in adj]; seen=bytearray(n); seen[0]=1; post=[]; stack=[(0,0)]
    for u, edges in enumerate(adj):
        for v in edges: pred[v].append(u)
    while stack:
        u,i=stack[-1]
        if i<len(adj[u]):
            v=adj[u][i];stack[-1]=(u,i+1)
            if not seen[v]:seen[v]=1;stack.append((v,0))
        else:post.append(u);stack.pop()
    order=post[::-1]; rank=[-1]*n
    for i,v in enumerate(order):rank[v]=i
    dom=[-1]*n;dom[0]=0
    def intersect(a,b):
        while a!=b:
            while rank[a]>rank[b]:a=dom[a]
            while rank[b]>rank[a]:b=dom[b]
        return a
    passes=0
    while True:
        changed=False;passes+=1
        for v in order[1:]:
            parents=[p for p in pred[v] if dom[p]!=-1]
            if not parents:continue
            d=parents[0]
            for p in parents[1:]:d=intersect(p,d)
            if dom[v]!=d:dom[v]=d;changed=True
        if not changed:break
        assert passes<1000
    retained=list(sizes)
    for v in reversed(order[1:]):retained[dom[v]]+=retained[v]
    assert retained[0]==sum(sizes[v] for v in order)
    assert all(dom[v]>=0 and rank[dom[v]]<rank[v] for v in order[1:])
    return dom,retained,order,passes
assert dominators([[1,2],[3],[3],[]],[1,2,3,4])[0]==[0,0,0,0]
assert dominators([[1],[2,3],[3],[1]],[1,2,3,4])[0]==[0,0,1,1]
def analyze(raw,name):
    h=json.loads(raw);m=h['snapshot']['meta'];nf=m['node_fields'];ef=m['edge_fields'];nn=len(nf);ne=len(ef);ni={v:i for i,v in enumerate(nf)};ei={v:i for i,v in enumerate(ef)};nodes=h['nodes'];edges=h['edges'];strings=h['strings'];types=m['node_types'][ni['type']];et=m['edge_types'][ei['type']];N=len(nodes)//nn;adj=[[] for _ in range(N)];sizes=[];names=[];ids=[];k=0;weak=0
    for u in range(N):
        i=u*nn;sizes.append(nodes[i+ni['self_size']]);names.append((types[nodes[i+ni['type']]],strings[nodes[i+ni['name']]]));ids.append(nodes[i+ni['id']])
        for _ in range(nodes[i+ni['edge_count']]):
            v=edges[k+ei['to_node']]//nn;kind=et[edges[k+ei['type']]];k+=ne
            if kind=='weak':weak+=1
            else:adj[u].append(v)
    assert k==len(edges)
    dom,r,order,passes=dominators(adj,sizes);reachable=set(order)
    def item(v):
        p=dom[v];return {'id':ids[v],'type':names[v][0],'name':names[v][1],'selfBytes':sizes[v],'graphRetainedBytes':r[v],'idom':ids[p] if p>=0 else None,'idomName':names[p][1] if p>=0 else None}
    groups=defaultdict(lambda:[0,0])
    for v in order:
        a=groups[names[v]];a[0]+=1;a[1]+=sizes[v]
    targets=[v for v in order if names[v][1] in ('Performance','LayoutShift','LayoutShiftAttribution','DOMRectReadOnly','FiberNode','HTMLInputElement')]
    # Outermost same-name dominators only; avoid double counting within group.
    target_groups={}
    for name2 in sorted(set(names[v][1] for v in targets)):
        vv=[v for v in targets if names[v][1]==name2];ss=set(vv);outer=[]
        for v in vv:
            p=dom[v]
            while p!=0 and p not in ss:p=dom[p]
            if p not in ss:outer.append(v)
        target_groups[name2]={'count':len(vv),'selfBytes':sum(sizes[v] for v in vv),'outermostGraphRetainedBytes':sum(r[v] for v in outer),'outermostCount':len(outer),'examples':[item(v) for v in sorted(vv,key=lambda v:r[v],reverse=True)[:3]]}
    return {'file':name,'sha256':hashlib.sha256(raw).hexdigest(),'nodes':N,'edges':len(edges)//ne,'weakExcluded':weak,'reachable':len(order),'unreachable':N-len(order),'reachableSelfBytes':r[0],'unreachableSelfBytes':sum(sizes[v] for v in range(N) if v not in reachable),'passes':passes,'detachedFlag2':sum(nodes[v*nn+ni['detachedness']]==2 for v in range(N)) if 'detachedness' in ni else None,'topDominators':[item(v) for v in sorted(order[1:],key=lambda v:r[v],reverse=True)[:20]],'targetGroups':target_groups}
if __name__=='__main__':
    rows=[]
    for p in map(Path,sys.argv[2:]):
        if p.suffix=='.zip':
            with zipfile.ZipFile(p) as z:
                for n in sorted(z.namelist()):
                    if n.endswith('.heapsnapshot'):rows.append(analyze(z.read(n),p.name+'/'+n))
        else:rows.append(analyze(p.read_bytes(),p.name))
    Path(sys.argv[1]).write_text(json.dumps({'scope':'Immediate dominators over all non-weak edges reachable from node 0; graph-retained bytes are subtree self sizes; internal/shortcut/ephemeron semantics differ from DevTools; target groups overlap across names; unreachable nodes excluded.','rows':rows},indent=2)+'\n')
