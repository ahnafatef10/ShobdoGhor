import json,re,collections,unicodedata as U
P='../package/dict/';F=list(zip('nvar',['noun','verb','adj','adv']))
S={};E=collections.defaultdict(lambda:['',[]]);B=collections.defaultdict(list)
for p,f in F:
  for l in open(P+'data.'+f):
    if l[0]==' ':continue
    a,g=l.split(' | ',1);a=a.split();x=re.search(r'"([^"]+)"',g)
    S[p,a[0]]=([re.sub(r'\(\w+\)$','',w).replace('_',' ').lower() for w in a[4:4+2*int(a[3],16):2]],g.split('; "')[0].strip(),x[1] if x else '')
for p,f in F:
  for l in open(P+'index.'+f):
    if l[0]==' ':continue
    a=l.split();w=a[0].replace('_',' ')
    for o in a[-int(a[2]):][:3]:
      ws,d,x=S[p,o];E[w][1].append([p,d,x,[s for s in ws if s!=w][:6]])
for r in json.load(open('../bd/BengaliDictionary.json',encoding='utf-8-sig')):
  w=(r.get('en') or '').strip().lower();b=(r.get('bn') or '').strip()
  if not w or not b:continue
  m=list(dict.fromkeys(U.normalize('NFC',s.strip()) for s in [b]+(r.get('bn_syns') or [])[:3] if s.strip()))
  E[w][0]=', '.join(m)
  for s in m:
    if w not in B[s]:B[s].append(w)
import csv
def extra(w,b):
  w=w.strip().lower();b=U.normalize('NFC',b.strip())
  if w and b and not E.get(w,[''])[0]:
    E[w][0]=b;B[b].append(w)
for r in csv.reader(open('../bd/BengaliDictionary_93..csv',encoding='utf-8-sig'),delimiter=';'):
  if len(r)>2:extra(r[1],r[2])
for l in open('../bd/BengaliDictionary_17.txt',encoding='utf-8-sig'):
  r=l.strip().split('|')
  if len(r)>2:extra(r[1],r[2])
C=collections.defaultdict(dict)
for w in sorted(E):C[w[0] if 'a'<=w[0]<='z' else '_'][w]=E[w]
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
for k in 'abcdefghijklmnopqrstuvwxyz_':open(f'assets/d/{k}.js','w').write(f'L("{k}",{J(C[k])})')
open('assets/d/bn.js','w').write('BN='+J(B))
print('total',len(E),'single',sum(' ' not in w for w in E),'bangla',sum(bool(v[0]) for v in E.values()))
