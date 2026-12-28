"""Generate approved content, category listings, RSS and sitemap without third-party dependencies."""
from pathlib import Path
from html import escape
from html.parser import HTMLParser
import json, re, sys, datetime, xml.etree.ElementTree as ET
from urllib.parse import urlparse
from email.utils import formatdate
from time import mktime
ROOT=Path(__file__).resolve().parents[1]
BASE="https://drsampang.pages.dev"
LAYOUT=json.loads((ROOT/'.editorial/layout.json').read_text())
PUBLIC_CATS={'ai':'AI & Tools','technology':'Technology, Science & Innovation','social':'Social Media Growth','business':'Creator Business & Monetization'}
# Legacy category URLs remain available; new articles must use the four public categories.
CATS={**PUBLIC_CATS,'marketing':'Digital Marketing','science':'Science & Innovation','education':'Education & Digital Skills','world':'World News & Public Policy'}
ALIASES={'science':'technology','marketing':'business'}
def public_category(key):return ALIASES.get(key,key)
def e(x):return escape(str(x),quote=True)
def url(slug):return f'{BASE}/blog/{slug}'
def metadata(title,desc,canonical,image=None):
 return f'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)} | D. Sampang</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{e(canonical)}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{e(canonical)}"><meta property="og:image" content="{e(BASE+(image or "/marketing.webp"))}"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/favicon.svg"><link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Digital Insights RSS">'
def wrap(title,desc,canonical,body,lang='en',extra='',image=None):
 return f'<!doctype html><html lang="{lang}" data-fixed-lang="{lang}"><head>{metadata(title,desc,canonical,image)}{extra}</head><body>{LAYOUT["nav"]}<main class="read-body">{body}</main>{LAYOUT["footer"]}<script src="/blog.js"></script><script src="/analytics.js" defer></script></body></html>\n'
def validate(d,slug):
 assert d['slug']==slug and re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',slug),f'Invalid slug: {slug}'
 assert d['status']=='published','Move reviewed articles to posts only after approval.'
 assert d['reviewed_by'].strip() and d['reviewed_by']!='AI', 'Human reviewer required'
 assert d['review_notes'].strip(),'Review notes required'
 assert d['category'] in PUBLIC_CATS, 'New posts must match one of the four current public categories.'
 assert d['language'] in ('en','ne')
 assert d['type'] in ('BlogPosting','NewsArticle','Article')
 for k in ['title','description','author','keyword','image_alt','image_credit']:
  assert isinstance(d[k],str) and d[k].strip(),f'Missing {k}'
 assert len(d['title'])<=150 and len(d['description'])<=300
 assert isinstance(d['keywords'],list) and all(isinstance(x,str) for x in d['keywords'])
 assert d['published'] and datetime.date.fromisoformat(d['published'])<=datetime.date.today()
 assert datetime.date.fromisoformat(d['modified'])>=datetime.date.fromisoformat(d['published'])
 assert datetime.date.fromisoformat(d['modified'])<=datetime.date.today()
 img=d['image']; assert re.fullmatch(r'/[a-zA-Z0-9_./-]+\.(webp|jpg|jpeg|png|avif)',img) and '..' not in img
 assert (ROOT/img.lstrip('/')).is_file(),f'Image missing: {img}'
 assert isinstance(d['sections'],list) and len(d['sections'])>=2
 for sec in d['sections']:
  assert sec['heading'].strip() and isinstance(sec['paragraphs'],list) and sec['paragraphs']
  assert all(isinstance(x,str) and x.strip() for x in sec['paragraphs'])
 assert d['sources'] and all(urlparse(x['url']).scheme=='https' and urlparse(x['url']).netloc and x['title'].strip() for x in d['sources'])
 assert isinstance(d.get('ai_assisted'),bool)
 assert d['intro'].strip()
def article(d):
 slug=d['slug'];title=d['title'];canonical=url(slug)
 body=f'<a class="back" href="/blog/">All articles</a><div class="article-meta">{e(CATS[d["category"]])}</div><h1>{e(title)}</h1><p class="article-meta">By {e(d["author"])} · Reviewed by {e(d["reviewed_by"])} · Published <time datetime="{d["published"]}">{d["published"]}</time> · Updated <time datetime="{d["modified"]}">{d["modified"]}</time></p><p class="intro">{e(d["intro"])}</p><figure><img class="editorial-image" src="{e(d["image"])}" alt="{e(d["image_alt"])}" decoding="async"><figcaption>{e(d["image_credit"])}</figcaption></figure>'
 for sec in d['sections']:
  body+=f'<h2>{e(sec["heading"])}</h2>'+''.join(f'<p>{e(x)}</p>' for x in sec['paragraphs'])
 body+='<h2>Sources</h2><ul>'+''.join(f'<li><a href="{e(x["url"])}" rel="noopener noreferrer">{e(x["title"])}</a></li>' for x in d['sources'])+'</ul>'
 if d['ai_assisted']:body+='<p class="tip">AI-assisted preparation; reviewed before publication.</p>'
 body+='<div class="end-links"><a href="/editorial">Editorial policy</a><a href="/topics#'+e(d['category'])+'">Explore related topics</a><a href="/blog/">More articles</a></div>'
 schema={'@context':'https://schema.org','@type':d['type'],'headline':title,'description':d['description'],'author':{'@type':'Person','name':d['author']},'datePublished':d['published'],'dateModified':d['modified'],'image':BASE+d['image'],'inLanguage':d['language'],'mainEntityOfPage':canonical,'publisher':{'@type':'Organization','name':'D. Sampang | Digital Marketing & Media'}}
 return wrap(title,d['description'],canonical,body,d['language'],'<meta property="og:type" content="article"><script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')+'</script>',d['image'])
def card(d):
 slug=d['slug'];return f'<article class="article-card" data-category="{e(public_category(d["category"]))}"><div class="article-thumb marketing"><img loading="lazy" decoding="async" src="{e(d["image"])}" alt="{e(d["image_alt"])}"></div><div class="article-content"><small>{e(CATS[public_category(d["category"])])}</small><h2>{e(d["title"])}</h2><p>{e(d["description"])}</p><a href="/blog/{e(slug)}">Read article</a></div></article>'
legacy=[
 {'slug':'google-ads-basics','title':'Planning your first Google Ads campaign','description':'A practical preparation checklist for setting up a campaign with a clear goal, budget and measurement plan.','category':'marketing','image':'/marketing.webp','image_alt':'Illustrative marketing workspace'},
 {'slug':'social-media-optimization','title':'A practical social media optimization checklist','description':'Improve your brand profile, content planning and engagement before spending on promotion.','category':'social','image':'/marketing.webp','image_alt':'Illustrative marketing workspace'},
 {'slug':'ai-for-content','title':'Using AI to create better digital content','description':'A responsible workflow for drafting, fact-checking and editing content with AI assistance.','category':'ai','image':'/marketing.webp','image_alt':'Illustrative marketing workspace'}]
def write(path,data):
 if isinstance(data,bytes):
  if path.exists() and path.read_bytes()==data:return
  if '--check' in sys.argv:raise SystemExit(f'Generated file out of sync: {path.relative_to(ROOT)}')
  path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(data)
 else:
  if path.exists() and path.read_text()==data:return
  if '--check' in sys.argv:raise SystemExit(f'Generated file out of sync: {path.relative_to(ROOT)}')
  path.parent.mkdir(parents=True,exist_ok=True);path.write_text(data)
posts=[]
for f in sorted((ROOT/'.editorial/posts').glob('*.json')):
 d=json.loads(f.read_text());validate(d,f.stem)
 assert d['slug'] not in [x['slug'] for x in legacy], 'Do not overwrite existing guides'
 posts.append(d)
posts.sort(key=lambda d:(d['published'],d['slug']),reverse=True)
for d in posts:write(ROOT/f'blog/{d["slug"]}.html',article(d))
all_posts=posts+legacy
# Publication homepage: static, crawler-visible latest article cards.
home=ROOT/'index.html'
h=home.read_text()
if '<!-- HOME ARTICLES START -->' in h:
 block='<!-- HOME ARTICLES START -->'+''.join(card(d) for d in all_posts[:6])+'<!-- HOME ARTICLES END -->'
 h=re.sub(r'<!-- HOME ARTICLES START -->.*?<!-- HOME ARTICLES END -->',lambda _:block,h,flags=re.S)
 write(home,h)
# Static listing, without removing existing bilingual cards.
index=ROOT/'blog/index.html'
s=index.read_text()
block='<!-- GENERATED CARDS START -->'+''.join(card(d) for d in posts)+'<!-- GENERATED CARDS END -->'
if '<!-- GENERATED CARDS START -->' in s:s=re.sub(r'<!-- GENERATED CARDS START -->.*?<!-- GENERATED CARDS END -->',lambda _:block,s,flags=re.S)
else:s=s.replace('<div class="articles">','<div class="articles">'+block,1)
category_links='<div class="category-links">'+''.join(f'<a href="/blog/category/{k}">{e(v)}</a>' for k,v in PUBLIC_CATS.items() if any(public_category(x['category'])==k for x in all_posts))+'</div>'
if '<!-- CATEGORY LINKS START -->' in s:s=re.sub(r'<!-- CATEGORY LINKS START -->.*?<!-- CATEGORY LINKS END -->',lambda _:'<!-- CATEGORY LINKS START -->'+category_links+'<!-- CATEGORY LINKS END -->',s,flags=re.S)
else:s=s.replace('<div class="blog-tools">','<!-- CATEGORY LINKS START -->'+category_links+'<!-- CATEGORY LINKS END --><div class="blog-tools">',1)
buttons='<!-- FILTERS START -->'+''.join(f'<button class="filter-btn" data-filter="{k}" aria-pressed="false">{e(v)}</button>' for k,v in PUBLIC_CATS.items())+'<!-- FILTERS END -->'
if '<!-- FILTERS START -->' in s:s=re.sub(r'<!-- FILTERS START -->.*?<!-- FILTERS END -->',lambda _:buttons,s,flags=re.S)
else:s=re.sub(r'(<button class="filter-btn" data-filter="all".*?</button>).*?(</div><p id="empty")',lambda m:m[1]+buttons+m[2],s,count=1,flags=re.S)
if 'href="/feed.xml" title="Digital Insights RSS"' not in s:s=s.replace('</head>','<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Digital Insights RSS"></head>')
write(index,s)
for k,v in CATS.items():
 items=[d for d in all_posts if (public_category(d['category'])==k if k in PUBLIC_CATS else d['category']==k)]
 if not items:continue
 body=f'<a class="back" href="/blog/">All articles</a><h1>{e(v)}</h1><p class="intro">Explore guides and articles in {e(v)}.</p><div class="articles">'+''.join(card(d) for d in items)+'</div>'
 write(ROOT/f'blog/category/{k}.html',wrap(v,f'{v} articles and practical guides.',f'{BASE}/blog/category/{k}',body))
rss=ET.Element('rss',version='2.0');ch=ET.SubElement(rss,'channel')
for k,v in [('title','D. Sampang – Digital Insights'),('link',BASE+'/blog/'),('description','Practical insights on digital marketing, AI, technology and media.')]:ET.SubElement(ch,k).text=v
for d in all_posts:
 item=ET.SubElement(ch,'item')
 for k,v in [('title',d['title']),('link',url(d['slug'])),('guid',url(d['slug'])),('description',d['description']),('category',CATS[d['category']])]:ET.SubElement(item,k).text=v
 if 'published' in d:ET.SubElement(item,'pubDate').text=datetime.datetime.fromisoformat(d['published']).replace(tzinfo=datetime.timezone.utc).strftime('%a, %d %b %Y %H:%M:%S GMT')
write(ROOT/'feed.xml',ET.tostring(rss,encoding='utf-8',xml_declaration=True))
# Sitemap from canonical HTML pages, excluding the local studio and 404.
class Canon(HTMLParser):
 def __init__(self):super().__init__();self.canonical=None;self.noindex=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='link' and a.get('rel')=='canonical':self.canonical=a.get('href')
  if tag=='meta' and a.get('name')=='robots' and 'noindex' in a.get('content',''):self.noindex=True
sm=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
urls=set()
for f in sorted(ROOT.rglob('*.html')):
 if any(x.startswith('.') for x in f.relative_to(ROOT).parts):continue
 parser=Canon();parser.feed(f.read_text())
 if parser.canonical and not parser.noindex:
  assert parser.canonical.startswith(BASE+'/')
  assert parser.canonical not in urls,f'Duplicate canonical: {parser.canonical}'
  urls.add(parser.canonical)
  ent=ET.SubElement(sm,'url');ET.SubElement(ent,'loc').text=parser.canonical
  d=next((x for x in posts if url(x['slug'])==parser.canonical),None)
  if d:ET.SubElement(ent,'lastmod').text=d['modified']
write(ROOT/'sitemap.xml',ET.tostring(sm,encoding='utf-8',xml_declaration=True))
print(f'{len(posts)} approved new articles, {len(all_posts)} total articles, {len(urls)} canonical URLs.')
