from pathlib import Path
from html import escape
import json,re
root=Path(__file__).resolve().parents[2]
import os
os.chdir(root)
lessons=json.loads(Path('.editorial/learning/lessons.json').read_text())
assert 1 <= len(lessons) <= 100
assert len({l['slug'] for l in lessons})==len(lessons)
def e(s):return escape(str(s),quote=True)
cards=[]
for l in lessons:
 slug=l['slug'];category=l['category'];steps=l['steps'];assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',slug);duration=int(l['duration_seconds']);assert duration>0;stamp=f'{duration//60}:{duration%60:02d}';assert Path(f'members/media/{slug}.mp4').is_file() and Path(f'members/media/{slug}.jpg').is_file();notes=[f'# {l["title"]} / {l["title_ne"]}', 'Digital Insights — Member Practice Notebook', '', '## Learning goal', l['goal'],l['ne'],'','## Demo walkthrough']
 for j,(h,eg,tip) in enumerate(steps,1):notes += [f'{j}. **{h}** — {eg}',f'   {tip}']
 notes += ['','## Working example',l['example'],'','## Practice checklist']
 for a,b in zip(l['practice'],l['practice_ne']):notes += [f'- [ ] {a}',f'  {b}']
 notes += ['','## My project / मेरो अभ्यास','- Goal / उद्देश्य:','- Audience / पाठक:','- My first draft / पहिलो ड्राफ्ट:','- What I improved / सुधार:','- Result and next step / नतिजा र अर्को कदम:','','## Reflection','- What worked?','- What needs verification?','- What will I try next?','','Original learning material by Digital Insights. Use this notebook for your own practice.']
 Path(f'members/notebooks/{slug}.md').write_text('\n'.join(notes)+'\n')
 practice=''.join(f'<li>{e(a)}<small lang="ne">{e(b)}</small></li>' for a,b in zip(l['practice'],l['practice_ne']))
 cards.append(f'''<article class="lesson-card"><div class="lesson-media"><video controls playsinline preload="none" poster="/members/media/{slug}.jpg" aria-label="{e(l['title'])} — silent instructional demo"><source src="/members/media/{slug}.mp4" type="video/mp4">Your browser does not support video playback.</video><span class="lesson-time">{stamp} · Video</span></div><div class="lesson-body"><p class="lesson-category">{e(category)}</p><h3>{e(l['title'])}</h3><p class="lesson-ne" lang="ne">{e(l['title_ne'])}</p><p>{e(l['goal'])}</p><details class="lesson-notes"><summary>Open practice notebook</summary><p lang="ne">{e(l['ne'])}</p><h4>Working example</h4><div class="lesson-example">{e(l['example'])}</div><h4>Practice checklist</h4><ul>{practice}</ul></details><a class="lesson-download" href="/members/notebooks/{slug}.md" download>Download notebook <span aria-hidden="true">↓</span></a></div></article>''')
p=Path('functions/_lib/pages.js');out=[]
for line in p.read_text().splitlines():
 name,value=line.split(' = ',1);s=json.loads(value[:-1])
 if name=='export const members':
  start=re.search(r'<main class="member-wrap(?: learning-hub)?">',s).start();end=s.index('</main>',start)+7
  s=s[:start]+'''<main class="member-wrap learning-hub"><div class="member-top"><div><p class="learning-eyebrow">Digital Insights · Learning Hub</p><h1>Learn by doing.</h1><p>Explore practical lessons, video demonstrations and bilingual practice notebooks. Watch, try the exercise and keep your own notes.</p></div><button id="member-logout" type="button" class="member-action secondary" data-auth-action>Sign out</button></div><p id="auth-status" class="member-status" role="status"></p><div class="learning-banner"><div><h2>Your practice library</h2><p>Each lesson includes a video and an accompanying practice notebook. The accompanying notebook gives you examples, exercises and space to plan your own work.</p><p lang="ne">छोटो डेमो हेर्नुहोस्, अभ्यास गर्नुहोस् र नोटबुक डाउनलोड गरेर आफ्नै काममा प्रयोग गर्नुहोस्।</p></div><div class="learning-banner-meta"><strong>'''+str(len(lessons))+'''</strong><span>lessons</span><strong>'''+str(len(lessons))+'''</strong><span>practice notebooks</span></div></div><section aria-label="Mini-lessons"><div class="lesson-grid">'''+''.join(cards)+'''</div></section><section class="member-resource learning-more"><h2>Explore more</h2><p>Read the latest public articles, explore creator resources or meet the person behind Digital Insights.</p><div class="learning-links"><a href="/topics">Browse topics</a><a href="/blog/">Read articles</a><a href="/profile">Personal profile</a></div></section><section class="member-resource" style="margin-top:24px"><h2>Account settings</h2><p>To permanently remove your membership, use the button below. You may need to sign in again before confirming deletion.</p><button class="member-text-btn" id="delete-account" type="button" data-auth-action>Delete my account</button></section></main>'''+s[end:]
 out.append(name+' = '+json.dumps(s,ensure_ascii=False)+';')
p.write_text('\n'.join(out)+'\n')
