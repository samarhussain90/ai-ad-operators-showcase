'use strict';
const $ = selector => document.querySelector(selector);
function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
function button(label, action, className) {
  const element = node('button', className, label);
  element.type = 'button';
  element.addEventListener('click', action);
  return element;
}
function picture(src, alt, lazy = false) {
  const img = node('img');
  img.alt = alt;
  img.src = src;
  if (lazy) img.loading = 'lazy';
  return img;
}
const labels = {image:'Image',video:'Video',audio:'Audio',html:'Interactive HTML',compare:'Compare',text:'Report',table:'Data',code:'Source',flow:'DM flow'};
const stages = ['before','input','output'];
const categories = ['All 11','Research & Cloner Spine','Mastered AI Ad Studios','Funnels & Copy','Media Buying & Scaling'];
const featureList = [
  ['09','Shady Rays PDP → Solis clone','Funnel cloner'],['06','MAGI-2 1080p · lip-sync 9/10','AI UGC studio'],
  ['05','14.7 s → 8.7 s retention cut','Reel finisher'],['08','Packshot → 2 campaign heroes','Photoshoot studio'],
  ['04','Melted shades vs Solis','Talking objects'],['07','Left on the Dock · 15s drama MP4','Singing drama V4'],
  ['18','Hooks That BANG','DR scripts'],['13','3:2:2 Broad DCT + Champions','Media buying']
];
const heroProofs = [
  ['09','Live funnel clone','Carepod PDP → Solis PDP','media/skill-09/proof/carepod-before.jpg','media/skill-09/proof/carepod-after.jpg','50% 0%'],
  ['06','MAGI-2 1080p triple-ref UGC','TikTok motion → original creator · lip-sync 9/10','media/skill-06/before-frame0.png','media/skill-06/after-poster.png','50% 30%'],
  ['02','Zero-text static clone','Shady Rays ad → Solis carbon copy','media/skill-02/spy-shady-rays-5.jpg','media/skill-02/carbon-2-shady5-lifestyle-pure.png','50% 35%'],
  ['04','Talking Objects MP4','Packshot → melted shades vs Solis','media/skill-04/before-keyframe.jpg','media/skill-04/after-poster.png','50% 40%']
];
let skills = [], activeCategory = categories[0], currentSkill, stage, observers = [];
const inspector = $('#inspector'), lightbox = $('#lightbox');
const verdictClass = s => /fail/i.test(s.status) ? 'finding fail' : /finding|draft|dry run/i.test(s.status) ? 'finding' : 'pass';
const byId = id => skills.find(skill => skill.id === id);
const stageItems = (skill,key) => skill[key];
function comparison(item, hero = false) {
  const area = node('div','comparison');
  const after = picture(item.afterSrc,'After — '+item.title), before = picture(item.beforeSrc,'Before — '+item.title);
  before.className = 'original';
  if (!hero) {
    const sizeToImage = () => {
      if (after.naturalWidth) area.style.setProperty('--ratio', after.naturalWidth / after.naturalHeight);
    };
    after.addEventListener('load',sizeToImage);
    sizeToImage();
  }
  const line = node('div','split-line');
  line.append(node('span','','↔'));
  const range = node('input');
  range.type = 'range'; range.min = '0'; range.max = '100'; range.value = '50';
  range.setAttribute('aria-label','Reveal before and after — '+item.title);
  range.oninput = () => area.style.setProperty('--split',range.value+'%');
  const tags = node('div','feature-labels');
  tags.append(node('span','',hero?'Before / Shady Rays':'Before'),node('span','',hero?'After / Solis':'After'));
  area.append(after,before,line,range,tags);
  return area;
}
function featured() {
  const head = node('div','proof-head');
  head.append(node('span','micro','Before → After  /  real live runs'),node('h3','','Four proofs, one product'));
  const grid = node('div','proof-grid');
  for (const [id,kind,title,before,after,pos] of heroProofs) {
    const skill = byId(id), tile = button('',()=>openSkill(skill,'output'),'proof-tile');
    tile.setAttribute('aria-label','Open Skill '+id+' — '+title);
    const pair = node('span','proof-pair');
    for (const [src,label] of [[before,'Before'],[after,'After']]) {
      const half = node('span','proof-half'), img = picture(src,label+' — '+title);
      img.style.objectPosition = pos;
      half.append(img,node('span','proof-tag',label));
      pair.append(half);
    }
    pair.append(node('span','proof-arrow','→'));
    const words = node('span','proof-words');
    words.append(node('span','queue-kicker','Skill '+id+'  /  '+kind),node('strong','',title));
    tile.append(pair,words);
    grid.append(tile);
  }
  $('#hero').append(head,grid);
  for (const [id,title,kind] of featureList) {
    const skill = byId(id), card = button('',()=>openSkill(skill,'output'),'queue-card');
    const words = node('span');
    words.append(node('span','queue-kicker','Skill '+id+'  /  '+kind),node('strong','',title));
    card.append(picture(skill.thumbnail,''),words,node('span','arrow','↗'));
    $('#queue').append(card);
  }
}
function buildCard(s) {
  const card = button('',()=>openSkill(s,'before'),'card');
  const art = node('div','card-art');
  art.append(picture(s.thumbnail,'',true),node('span','mini-tag',s.mediaType));
  const content = node('div','card-content'), meta = node('div','meta');
  meta.append(node('span','','Skill '+s.id),node('span',verdictClass(s),s.status));
  const foot = node('div','card-foot'); foot.append(node('span','','Vault · '+s.tier),node('span','','↗'));
  content.append(meta,node('h3','',s.name),node('p','',s.summary),foot);
  card.append(art,content); return card;
}
function filterLibrary() {
  const search = $('#search').value.trim().toLowerCase(), tier = $('#tier').value;
  const results = skills.filter(s => (!tier || s.tier===tier) && (activeCategory===categories[0] || s.categories.includes(activeCategory)) &&
    [s.id,s.name,s.summary,s.qa,s.tier,s.mediaType,...stages.flatMap(k=>stageItems(s,k).map(i=>i.title))].join(' ').toLowerCase().includes(search));
  $('#result-count').textContent = results.length+' of '+skills.length;
  const lanes = activeCategory===categories[0] ? categories.slice(1) : [activeCategory];
  $('#grid').replaceChildren(...lanes.flatMap(lane=>{
    const inLane = results.filter(s=>s.lane===lane);
    if (!inLane.length) return [];
    const head = node('div','lane-head');
    head.append(node('h3','',lane),node('span','feature-count',inLane.map(s=>s.id).join(' · ')));
    return [head,...inLane.map(buildCard)];
  }));
  if (!results.length) {
    const empty=node('div','empty','No matching skills. ');
    empty.append(button('Clear filters',()=>{ $('#search').value='';$('#tier').value='';selectCategory(categories[0]); },'copy'));
    $('#grid').append(empty);
  }
}
function selectCategory(category) {
  activeCategory = category;
  for (const btn of $('#categories').children) btn.setAttribute('aria-pressed',btn.textContent===category);
  filterLibrary();
}
function pauseMedia() {
  $('#artifacts').querySelectorAll('audio,video').forEach(player=>{
    player.pause();
    player.removeAttribute('src');
    player.load();
  });
  observers.forEach(o=>o.disconnect()); observers=[];
}
function frame(item) {
  const tools=node('div','frame-tools'), viewport=node('div','frame-view'), iframe=node('iframe');
  iframe.title=item.title; iframe.referrerPolicy='no-referrer';
  const link=node('a','','Open full '+(/pitch deck/i.test(item.title)?'pitch deck':'page')+' ↗');
  link.href=item.src; link.target='_blank'; link.rel='noopener noreferrer';
  let width=1440;
  function layout() {
    const scale=Math.min(1,viewport.clientWidth/width);
    const height=Math.min(590,Math.max(320,innerHeight*.55));
    viewport.style.height=height+'px';
    Object.assign(iframe.style,{width:width+'px',height:height/Math.max(scale,.01)+'px',transform:'scale('+scale+')',marginLeft:-(width*scale/2)+'px'});
    for (const b of tools.querySelectorAll('button')) b.setAttribute('aria-pressed',Number(b.value)===width);
  }
  for (const [n,label] of [[1440,'Desktop'],[390,'Mobile']]) {
    const b=button(label,()=>{width=n;layout()}); b.value=n;tools.append(b);
  }
  tools.append(link);viewport.append(iframe);iframe.src=item.src;
  const observer=new ResizeObserver(layout);observer.observe(viewport);observers.push(observer);
  return [tools,viewport];
}
function table(item) {
  const wrap=node('div','table-wrap'), t=node('table'), head=t.createTHead().insertRow(), body=t.createTBody();
  for (const col of item.columns) head.append(node('th','',col));
  for (const row of item.rows) {
    const tr=body.insertRow();for (const cell of row) tr.append(node('td','',cell));
  }
  wrap.append(t);return wrap;
}
function sourceBlock(item) {
  const el=node('pre','',item.body), copy=button('Copy',async()=>{
    try {await navigator.clipboard.writeText(item.body);copy.textContent='Copied ✓'}
    catch {const selection=getSelection(),range=document.createRange();range.selectNodeContents(el);selection.removeAllRanges();selection.addRange(range);copy.textContent='Selected · use Copy'}
  },'copy');return [el,copy];
}
// The archive contains short clips. Loading the whole clip keeps seeking reliable on
// simple static hosts that do not implement HTTP range requests.
async function loadPlayable(player,item) {
  try {
    const response=await fetch(item.src);
    if (!response.ok) throw Error('Media request failed');
    const blob=await response.blob();
    if (!player.isConnected) return;
    const reader=new FileReader();
    reader.onload=()=>{ if (player.isConnected) player.src=reader.result; };
    reader.readAsDataURL(blob);
  } catch {
    if (player.isConnected) player.replaceWith(node('p','','Could not load '+item.title+'. Reopen this stage to retry.'));
  }
}
function artifact(item) {
  const card=node('article','artifact');
  if (['table','html','code'].includes(item.type) || (currentSkill.id==='09' && item.type==='compare')) card.classList.add('wide');
  card.append(node('span','asset-kind',labels[item.type]||'Evidence'),node('h3','',item.title));
  switch(item.type) {
    case 'video': case 'audio': {
      const player=node(item.type);player.controls=true;player.preload='metadata';player.setAttribute('aria-label',item.title);
      if (item.type==='video'){player.playsInline=true;if(item.poster)player.poster=item.poster}
      card.append(player);
      loadPlayable(player,item);
      break;
    }
    case 'compare':card.append(comparison(item));break;
    case 'image':{
      const zoom=button('',()=>{const img=lightbox.querySelector('img');img.src=item.src;img.alt=item.title;lightbox.querySelector('p').textContent=item.title;lightbox.showModal()},'zoom');
      zoom.setAttribute('aria-label','Enlarge '+item.title);zoom.append(picture(item.src,item.title));card.append(zoom);break;
    }
    case 'html':card.append(...frame(item));break;
    case 'table':card.append(table(item));break;
    case 'code':card.append(...sourceBlock(item));break;
    case 'flow':
      (item.steps||[]).forEach((step,index)=>{
        const d=node('details'), parts=String(step).split(/\s+[—–•]\s+|:\s+/);
        d.open=index===0;
        d.append(node('summary','','Step '+(index+1)+(parts.length>1?' · '+parts.shift():'')),node('p','',parts.join(' — ')));card.append(d);
      });break;
  }
  if(item.body && item.type!=='code')card.append(node('p','',item.body));
  if(item.src && !['html','image','video','audio'].includes(item.type)){
    const a=node('a','copy','Open source ↗');a.href=item.src;a.target='_blank';a.rel='noopener';card.append(a);
  }
  return card;
}
function showStage(k,focusItem) {
  pauseMedia();stage=k;
  for(const b of $('#stages').children)b.setAttribute('aria-pressed',b.value===k);
  let items=stageItems(currentSkill,k);
  if(k==='output' && currentSkill.id==='05'){
    const references=currentSkill.before.filter(i=>i.type==='video').map(i=>({...i,title:'Before · '+i.title}));
    items=[items[0],...references,...items.slice(1)];
  }
  $('#artifacts').classList.toggle('triple',k==='output' && currentSkill.id==='05');
  $('#artifacts').replaceChildren(...items.map(artifact));
  $('.inspect-scroll').scrollTop=0;
  if(focusItem && items.indexOf(focusItem)>0)$('#artifacts').children[items.indexOf(focusItem)].scrollIntoView({block:'start',behavior:'instant'});
}
function openSkill(s,k='before',focusItem) {
  currentSkill=s;
  $('#ins-label').textContent='Pipeline inspector  /  Skill '+s.id+'  /  '+s.tier;
  $('#ins-title').textContent=s.name;$('#qa').className='qa '+verdictClass(s);$('#qa').replaceChildren(node('strong','','QA verdict · '),document.createTextNode(s.qa));
  inspector.showModal();showStage(k,focusItem);
}
async function init() {
  const response=await fetch('data/skills.json');if(!response.ok)throw Error('Archive unavailable');
  skills=(await response.json()).skills;
  const all=skills.flatMap(s=>stages.flatMap(k=>stageItems(s,k)));
  const total=type=>new Set(all.filter(x=>x.type===type).map(x=>x.src)).size;
  for(const [n,label] of [[skills.length,'Lean core skills'],[total('video'),'Playable MP4s'],[all.filter(x=>x.type==='compare').length,'Before → After proofs'],[total('html'),'Live interactive pages']]){
    const stat=node('div','stat');stat.append(node('strong','',String(n).padStart(2,'0')),node('span','',label));$('#stats').append(stat);
  }
  stages.forEach((k,i)=>{const b=button((i+1)+'. '+k.toUpperCase(),()=>showStage(k));b.value=k;$('#stages').append(b)});
  categories.forEach(c=>$('#categories').append(button(c,()=>selectCategory(c))));
  $('#search').oninput=filterLibrary;$('#tier').onchange=filterLibrary;
  featured();selectCategory(categories[0]);
  for(const d of [inspector,lightbox]){
    d.querySelector('.close').onclick=()=>d.close();
    d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
  }
  inspector.addEventListener('close',()=>{pauseMedia();$('#artifacts').replaceChildren()});
}
init().catch(error=>{console.error(error);$('#grid').textContent='The archive could not load. Refresh to try again.'});
