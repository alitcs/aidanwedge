"""Reproducible migration from the original Cargo snapshots; no invented project copy."""
from pathlib import Path
from html import unescape
from urllib.parse import quote, urlparse, parse_qs
import json,re,subprocess,concurrent.futures

raw=json.loads(Path('research/crawl.json').read_text(encoding='utf-8'))
pages={p['purl']:p for v in raw.values() for p in v.get('pages',{}).values() if p.get('purl')}
render_snapshot=Path('research/raw/render.json')
if render_snapshot.exists():
 pages.update({p['purl']:p for p in json.loads(render_snapshot.read_text(encoding='utf-8'))['pages']['byId'].values() if p.get('purl')})
out=Path('public/media');out.mkdir(parents=True,exist_ok=True)
downloads=[]

def clean(s):
 s=unescape(s).replace('\xa0',' ')
 s=re.sub(r'[ \t]+',' ',s)
 s=re.sub(r' *\n *','\n',s)
 return s.strip()

def plain(html):
 # Whitespace in the HTML source is not a rendered line break; only <br>
 # and block boundaries create the author's intentional lineation.
 html=re.sub(r'\s+',' ',html)
 html=re.sub(r'<br\s*/?>','\n',html,flags=re.I)
 html=re.sub(r'</(?:div|p)>','\n\n',html,flags=re.I)
 html=re.sub(r'<[^>]*>','',html)
 return clean(html)

def textblocks(html):
 html=re.sub(r'<a[^>]+class="icon-link"[^>]*>.*?</a>','',html,flags=re.S)
 html=re.sub(r'<media-item\b[^>]*>.*?</media-item>','',html,flags=re.S)
 txt=plain(html)
 groups=[p.strip() for p in re.split(r'\n\s*\n+',txt) if p.strip()]
 blocks=[]
 for s in groups:
  lines=s.split('\n')
  if re.fullmatch(r'(?:\d{4}|Present Day|\d\.\d)',lines[0]):
   blocks.append({'type':'heading','text':lines[0]})
   if len(lines)>1:blocks.append({'type':'paragraph','text':'\n'.join(lines[1:])})
  else:blocks.append({'type':'paragraph','text':s})
 return blocks

def ytid(url):
 m=re.search(r'(?:embed/|youtu\.be/|[?&]v=)([a-zA-Z0-9_-]{11})',url)
 return m.group(1) if m else None

def cover(slug,url):
 path='/media/'+slug+'.jpg';downloads.append((url,out/(slug+'.jpg')));return path

def media_for(p):
 data=[];lookup={m['hash']:m for m in p.get('media',[])}
 for tag in re.findall(r'<media-item\b[^>]*>',p.get('content') or ''):
  attrs=dict(re.findall(r'([\w-]+)="([^"]*)"',tag))
  m=lookup.get(attrs.get('hash'),{});src=attrs.get('src') or m.get('url')
  if not src and (m.get('is_image') or m.get('is_video')):src=f'https://freight.cargo.site/original/i/{m["hash"]}/{quote(m["name"])}'
  if not src:continue
  v=ytid(src)
  if v:
   title=m.get('name') or p['title']
   if v=='syx1wacEu8U':title='Coyote'
   poster=f'https://i.ytimg.com/vi/{v}/maxresdefault.jpg'
   data.append({'type':'video','src':src,'provider':'youtube','title':clean(title),'poster':poster})
  elif src.lower().endswith(('.mp4','.mov')):
   entry={'type':'video','src':src,'provider':'file','title':clean(m.get('name') or (src.rsplit('/',1)[-1] if p['purl']=='render' else p['title']))}
   if m.get('poster'):
    thumb=m['poster'];entry['poster']=f'https://freight.cargo.site/w/1000/i/{thumb["hash"]}/{quote(thumb["name"])}'
   data.append(entry)
  elif m.get('is_image'):
   data.append({'type':'image','src':src,'title':m['name']})
 return data

projects=[]
def project(slug,title,type,category,source=None,**kw):
 p=pages.get(source or slug,{})
 item={'id':p.get('id',slug),'slug':slug,'title':title,'type':type,'category':category,'sourceUrl':'https://aidanwedge.com/'+quote(source or slug,safe='-(),'), 'blocks':textblocks(p.get('content','')),'media':media_for(p),**kw}
 # Use original first paragraph as an excerpt, never a synthesized description.
 if item['blocks']:item['excerpt']=item['blocks'][0]['text']
 projects.append(item);return item

film=project('death-of-the-western-icon','Death of the Western Icon','film','Film',description='A Film by Aidan Wedge',related=['rollout','lore'],cover=cover('death-of-the-western-icon','https://i.ytimg.com/vi/lIWeb_kX9N0/maxresdefault.jpg'))
for m in film['media']:
 if m['type']=='video':m['poster']=film['cover']
film['blocks']=[{**m,'type':'video'} for m in film['media'] if m['type']=='video']+[{'type':'paragraph','text':'A Film by Aidan Wedge'},{'type':'paragraph','text':'Accompanied by UST/Wax - The Truth (Electronic)'}]
rollout=project('rollout','Rollout','collection','Film rollout',parent='death-of-the-western-icon',children=[])
rollout['blocks']=[]
trailers=[('retrospective-1','retrospective','Retrospective'),('the-gift-of-fire-1','the-gift-of-fire','The Gift of Fire'),('the-divine-punishment-1','the-divine-punishment','The Divine Punishment'),('pandora’s-box-1','pandoras-box','Pandora’s Box'),('the-release-of-evil-1','the-release-of-evil','The Release of Evil'),('the-allegory-of-the-cave-1','the-allegory-of-the-cave','The Allegory of the Cave'),('as-above,-so-below','as-above-so-below','As Above, So Below'),('the-last-real-rockstar','the-last-real-rockstar','The Last Real Rockstar')]
legacyAliases={}
for original,slug,title in trailers:
 p=project(slug,title,'video','Rollout',source=original,parent='rollout',related=['death-of-the-western-icon'])
 for alt in [original.removesuffix('-1'),'as-above,-so-below-(good-evil)' if slug=='as-above-so-below' else '']:
  if alt in pages and alt!=original:
   p['media']+=media_for(pages[alt]);legacyAliases[alt]=slug
 for m in p['media']:
  if m['provider']=='youtube':
   p['cover']=cover(slug,m['poster']);m['poster']=p['cover'];p['blocks'].insert(0,{**m,'type':'video'});break
 # Add captions as original prose after primary video.
 p['excerpt']=' '.join(b['text'].replace('\n',' ') for b in p['blocks'] if 'text' in b)[:300]
 rollout['children'].append(slug);legacyAliases[original]=slug
rollout['cover']=projects[2]['cover']
lore=project('lore','Lore','writing','Film lore',parent='death-of-the-western-icon',related=['rollout','death-of-the-western-icon'])
micros=project('micros','Micros','collection','Moving image',children=[]);micros['blocks']=[]
for m in media_for(pages['micros']):
 slug=re.sub(r'[^a-z0-9]+','-',m['title'].lower()).strip('-')
 c=cover(slug,m['poster']);m['poster']=c
 p=project(slug,m['title'],'video','Micros',source='micros',parent='micros',cover=c)
 p['id']=ytid(m['src']);p['media']=[m];p['blocks']=[{**m,'type':'video'}];p.pop('excerpt',None)
 micros['children'].append(slug)
micros['media']=[];micros['cover']=get_micros_cover=next(p['cover'] for p in projects if p['slug']=='perfect-blue')
scripture=project('scripture','Scripture','collection','Writing',children=[]);scripture['blocks']=[]
essays=[('other-side-of-embarrassment','The Other Side of Embarrassment','2026-11-11'),('the-want-to-be-wanted','The Want to Be Wanted','2026-09-24'),('copy-paste-consume','Copy, Paste, Consume','2026-08-22'),('burger-music-stifles','Burger Music Stifles','2026-07-12'),('the-over-optimization-of-everything','The Over-Optimization of Everything','2026-06-14'),('the-future-of-art-metaphysics','The Future of Art: Metaphysics','2026-05-24'),('monoculture-exists,-and-always-will','Monoculture Exists, and Always Will','2026-05-11')]
for original,title,date in essays:
 slug=original.replace(',','')
 p=project(slug,title,'essay','Scripture',source=original,parent='scripture',date=date,displayDate=date[5:7]+'/'+date[8:]+'/'+date[2:4]);scripture['children'].append(slug);legacyAliases[original]=slug
 # Preserve Substack links in reusable blocks.
 urls=re.findall(r'<a[^>]*href="(https://[^"]+)"[^>]*>(.*?)</a>',pages[original]['content'],re.S)
 for href,label in urls:p['blocks'].append({'type':'link','href':href,'label':plain(label) or 'Substack'})
clients=project('clients','Clients','collection','Collaborations',children=['lior-iliaev','first-class-fest']);clients['blocks']=[]
for slug,title in [('lior-iliaev','Lior Iliaev'),('first-class-fest','First Class Fest')]:
 p=project(slug,title,'video','Collaboration',parent='clients')
 p['displayDate']='November 2024 - July 2025' if slug=='lior-iliaev' else 'October 2024'
 for m in p['media']:
  if m.get('provider')=='youtube':
   c=cover(slug,m['poster']);m['poster']=c;p['cover']=c;p['blocks'].insert(0,{**m,'type':'video'})
clients['cover']=next(p['cover'] for p in projects if p['slug']=='lior-iliaev')
legacyAliases.update({'trailers-1':'rollout','trailers':'rollout','writings':'scripture','people':'clients'})
if 'render' in pages:
 render=project('render','Render','mixed-media','Video')
 render['blocks']=[{**m,'type':'video'} for m in render['media']]
 render.pop('excerpt',None)
bio_cover=cover('aidan-wedge','https://freight.cargo.site/w/1200/i/D3086743808369154109444261963970/IMG_1815.JPG')
site={'name':'Aidan Wedge','email':'crackshotdude007@gmail.com','instagram':'https://www.instagram.com/crackshotdude007/','substack':'https://substack.com/@crackshotdude007','youtube':'https://www.youtube.com/@crackshotdude007','bio':['Born in Moorseville, North Carolina.','Currently lives and works out of the Toronto area.','Writer, Director, Filmmaker.','Silent Film, Visual Allegory, Performance Lecture.','Proficient in Premiere Pro, Photoshop, After Effects, Davinci Resolve, and Touchdesigner.'],'quote':'As humanity moves toward unprecedented upheaval, I believe in a bright future through art.\n\nThe trumpets shall not fade.','portrait':bio_cover,'originalUrl':'https://aidanwedge.com/'}

homePhotos=[]
for idx,m in enumerate(pages['home-page']['media']):
 src=f'https://freight.cargo.site/w/1600/i/{m["hash"]}/{quote(m["name"])}'
 homePhotos.append({'src':cover('original-home-'+str(idx+1),src),'alt':m['name'],'sourceUrl':src})

head='''/** Verified migration from aidanwedge.com on 2026-11-21. See research/CONTENT-AUDIT.md. */
export type ProjectType = 'film' | 'video' | 'essay' | 'poetry' | 'photography' | 'mixed-media' | 'collection' | 'writing';
export type ContentBlock =
 | { type: 'paragraph' | 'heading' | 'quote' | 'poetry'; text: string; attribution?: string }
 | { type: 'image'; src: string; alt: string; caption?: string }
 | { type: 'video'; src: string; provider: 'youtube' | 'file'; title: string; poster?: string }
 | { type: 'link'; href: string; label: string };
export interface Media { type: 'image' | 'video'; src: string; title: string; provider?: 'youtube' | 'file'; poster?: string }
export interface Project {
 id: string; slug: string; title: string; type: ProjectType; category: string;
 date?: string; displayDate?: string; description?: string; excerpt?: string; cover?: string;
 sourceUrl: string; parent?: string; children?: string[]; related?: string[];
 blocks: ContentBlock[]; media: Media[];
}
'''
Path('src/data/content.ts').write_text(head+'\nexport const site = '+json.dumps(site,ensure_ascii=False,indent=2)+';\n\nexport const projects: Project[] = '+json.dumps(projects,ensure_ascii=False,indent=2)+';\n\nexport const collections = projects.filter(project => project.type === "collection");\n\nexport const legacyAliases: Record<string, string> = '+json.dumps(legacyAliases,ensure_ascii=False,indent=2)+';\n\nexport const homePhotos = '+json.dumps(homePhotos,ensure_ascii=False,indent=2)+';\n\nexport function getProject(slug: string) { return projects.find(project => project.slug === (legacyAliases[slug] ?? slug)); }\n',encoding='utf-8')

def download(pair):
 url,path=pair
 if path.exists() and path.stat().st_size>1000:return str(path),'cached'
 r=subprocess.run(['curl.exe','-sS','-L','--fail','--max-time','45',url,'-o',str(path)],capture_output=True)
 if r.returncode and 'maxresdefault' in url:
  url=url.replace('maxresdefault','hqdefault');r=subprocess.run(['curl.exe','-sS','-L','--fail','--max-time','45',url,'-o',str(path)],capture_output=True)
 return str(path),r.returncode
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 for result in pool.map(download,downloads):print(result,flush=True)
print('PROJECTS',len(projects),'COLLECTIONS',len([p for p in projects if p['type']=='collection']))
