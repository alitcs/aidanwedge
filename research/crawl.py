from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urlparse, urljoin, unquote
import json,re,time,concurrent.futures,subprocess

ROOT='https://aidanwedge.com/'
OUT=Path('research/raw'); OUT.mkdir(parents=True,exist_ok=True)
class Links(HTMLParser):
 def __init__(self): super().__init__(); self.links=[];self.text=[]
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if attrs.get('href'): self.links.append(attrs['href'])
 def handle_data(self,d): self.text.append(d)
def fetch(slug):
 url=urljoin(ROOT,slug)
 try:
  raw=subprocess.run(['curl.exe','-sS','-L','--max-time','45','-A','Mozilla/5.0',url],capture_output=True,check=True).stdout.decode('utf-8')
  match=re.search(r'window\.__PRELOADED_STATE__=(.*?)</script>',raw,re.S)
  if not match: return slug,{'error':'No preloaded state','url':url},[]
  state=json.loads(match.group(1));(OUT/f'{slug or "home"}.json').write_text(json.dumps(state,indent=2,ensure_ascii=False),encoding='utf-8')
  pages={**state.get('pages',{}).get('byId',{}),**state.get('sets',{}).get('byId',{})}
  links=[]
  for p in pages.values():
   parser=Links();parser.feed(p.get('content') or '');links+=parser.links
   if p.get('purl'): links.append(p['purl'])
  return slug,{'url':url,'pages':pages,'structure':state.get('structure'),'active':state.get('frontendState',{}).get('activePID')},links
 except Exception as e: return slug,{'error':str(e),'url':url},[]

queue=['','death-of-the-western-icon','rollout','lore','micros','scripture','bio'];seen=set();results={}
while queue:
 batch=list(dict.fromkeys(s for s in queue if s not in seen));queue=[]; seen.update(batch)
 with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
  for slug,data,links in pool.map(fetch,batch):
   results[slug]=data;print(slug or 'home', len(data.get('pages',{})),data.get('active'),data.get('error',''),flush=True)
   for l in links:
    u=urlparse(urljoin(ROOT,l)); s=unquote(u.path.strip('/'))
    if u.netloc=='aidanwedge.com' and s and not u.fragment and s not in seen and not s.startswith(('stylesheet','rss')) and '/' not in s: queue.append(s)
 Path('research/crawl.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf-8')
print('DONE',len(results))
