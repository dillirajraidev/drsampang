'use strict';
const $=id=>document.getElementById(id),form=$('editor'),msg=$('message');
const fields=['slug','category','language','type','title','description','keyword','author','intro','image','image_alt','image_credit'];
function read(){
 if(!form.reportValidity())throw Error('Complete the required fields.');
 const d=Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]));
 d.status='draft';d.reviewed_by='';d.review_notes='';d.published='';d.modified='';d.ai_assisted=$('ai_assisted').checked;
 d.keywords=$('keywords').value.split('\n').map(x=>x.trim()).filter(Boolean);
 d.sections=$('body').value.trim().split(/^##\s+/m).filter(Boolean).map(x=>{const [heading,...lines]=x.split('\n');return{heading:heading.trim(),paragraphs:lines.join('\n').split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean)}});
 if(!$('body').value.trim().startsWith('## ')||d.sections.length<2||d.sections.some(s=>!s.heading||!s.paragraphs.length))throw Error('Use at least two ## headings, each with a paragraph.');
 d.sources=$('sources').value.split('\n').filter(x=>x.trim()).map(x=>{const [title,...rest]=x.split('|'),url=rest.join('|').trim();if(!title.trim()||!/^https:\/\/[^\s/]+/.test(url))throw Error('Use Title | https://URL for each source.');return{title:title.trim(),url}});
 if(!d.sources.length)throw Error('Add at least one real source.');
 return d;
}
function populate(d){for(const k of fields)if(typeof d[k]==='string')$(k).value=d[k];$('ai_assisted').checked=Boolean(d.ai_assisted);$('keywords').value=Array.isArray(d.keywords)?d.keywords.join('\n'):'';$('body').value=Array.isArray(d.sections)?d.sections.map(s=>'## '+s.heading+'\n'+s.paragraphs.join('\n\n')).join('\n\n'):'';$('sources').value=Array.isArray(d.sources)?d.sources.map(s=>s.title+' | '+s.url).join('\n'):'';}
function snapshot(){return Object.fromEntries([...fields,'keywords','body','sources'].map(k=>[k,$(k).value]).concat([['ai_assisted',$('ai_assisted').checked]]))}
function drafts(){try{return JSON.parse(localStorage.getItem('ds-studio-drafts')||'{}')}catch{return {}}}
function restore(d){for(const [k,v] of Object.entries(d))if($(k)){if(k==='ai_assisted')$(k).checked=v;else $(k).value=v;}$('slug').dataset.edited='1'}
function save(){const d=snapshot(),id=d.slug.trim();if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))throw Error('Enter a valid slug before saving.');const store=drafts();Object.defineProperty(store,id,{value:d,enumerable:true,writable:true,configurable:true});localStorage.setItem('ds-studio-drafts',JSON.stringify(store));msg.textContent='Saved locally on this device. Not published.';showDrafts()}
function showDrafts(){const list=$('draft-list');list.replaceChildren();const store=drafts();for(const [id,d] of Object.entries(store)){const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');open.type=remove.type='button';open.className=remove.className='secondary';open.textContent=d.title||id;remove.textContent='Delete local draft';open.addEventListener('click',()=>{restore(d);msg.textContent='Opened saved draft.'});remove.addEventListener('click',()=>{if(confirm('Delete this local draft?')){delete store[id];localStorage.setItem('ds-studio-drafts',JSON.stringify(store));showDrafts()}});row.append(open,remove);list.append(row)}if(!list.children.length)list.textContent='No local drafts yet.'}
$('new-draft').addEventListener('click',()=>{form.reset();delete $('slug').dataset.edited;$('preview').hidden=true;msg.textContent='New draft. Save locally to keep it.'});
showDrafts();
fetch('/feed.xml').then(r=>{if(!r.ok)throw Error();return r.text()}).then(xml=>{const doc=new DOMParser().parseFromString(xml,'application/xml'),host=$('published-list');host.replaceChildren();for(const item of doc.querySelectorAll('item')){const a=document.createElement('a'),p=document.createElement('p'),url=item.querySelector('link')?.textContent||'';if(!url.startsWith(location.origin+'/blog/')&&!url.startsWith('https://drsampang.pages.dev/blog/'))continue;a.href=url;a.textContent=item.querySelector('title')?.textContent||'Article';p.append(a);host.append(p)}}).catch(()=>{$('published-list').textContent='Feed unavailable. Use View blog.'});
function preview(d){const host=$('preview-content');host.replaceChildren();const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;host.append(el)};add('h2',d.title);add('p',d.description);add('p',d.intro);for(const s of d.sections){add('h3',s.heading);for(const p of s.paragraphs)add('p',p)}add('h3','Sources');for(const s of d.sources)add('p',s.title+' — '+s.url);$('preview').hidden=false;}
function act(fn){try{fn()}catch(err){msg.textContent=err.message}}
form.addEventListener('submit',ev=>{ev.preventDefault();act(()=>{const d=read();preview(d);msg.textContent='Draft preview ready. Nothing published.'})});
$('save').addEventListener('click',()=>act(save));
$('export').addEventListener('click',()=>act(()=>{const d=read(),blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=d.slug+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);msg.textContent='Draft exported. Review before publishing.'}));
$('import').addEventListener('change',async()=>{try{const f=$('import').files[0];if(!f)return;populate(JSON.parse(await f.text()));msg.textContent='Draft imported. Review all fields.'}catch(e){msg.textContent='Could not import: '+e.message}});
$('title').addEventListener('input',()=>{if(!$('slug').dataset.edited)$('slug').value=$('title').value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')});$('slug').addEventListener('input',()=>$('slug').dataset.edited='1');
try{const d=JSON.parse(localStorage.getItem('ds-studio-draft')||'null');if(d){for(const [k,v] of Object.entries(d))if($(k)){if(k==='ai_assisted')$(k).checked=v;else $(k).value=v;}$('slug').dataset.edited='1'}}catch{}
