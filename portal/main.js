const $=id=>document.getElementById(id);
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function saved(){
 try{
  const data=JSON.parse(localStorage.getItem('aone-catalog')||'{}');
  for(const r of data.records||[]){if(Number(r.price)>0){r.hasDownload=Boolean(r.hasDownload||r.url);delete r.url;delete r.fileId}}
  localStorage.setItem('aone-catalog',JSON.stringify(data));return data;
 }catch{return {}}
}
export async function api(action,data={}){
 const r=await fetch('/api/library',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data}),cache:'no-store'});
 if(!(r.headers.get('content-type')||'').includes('application/json'))throw Error('The publishing service is unavailable.');
 const j=await r.json();if(!r.ok||!j.ok)throw Error(j.message||'Publishing service unavailable.');return j;
}
const json=async name=>{const r=await fetch('/portal/'+name+'.json');if(!r.ok)throw Error('Connect to download this collection.');return r.json()};
export const kinds=['Scheme','Lesson','Worked example','CBT','Essay','Practical','Past question','Textbook','Video','PDF','Audio'];
const paths=[['Junior secondary','JSS1 – JSS3 · BECE','∑'],['Senior secondary','SS1 – SS3 · WAEC / NECO / NABTEB','∆'],['College STEM Series','Colleges · Polytechnics · Undergraduates','⌬']];
const groups=[['JSS1','JSS2','JSS3'],['SS1','SS2','SS3'],['College']];
let group=0,level='JSS1',rows=[],visible=[],count=16,subjects={},extra=[],catalog=saved(),generation=0;
export function merged(base,updates){const map=new Map(base.map(r=>[r.id,r]));for(const r of updates||[])map.set(r.id,r);return [...map.values()].filter(r=>!r.hidden)}
export async function baseRows(l){return [...await json(l),...extra.filter(r=>r.level===l)]}
function options(select,values){select.replaceChildren(...values.map(v=>new Option(v,v)))}
function settings(){const s=catalog.settings||{};$('guideLink').href=/^https:\/\//i.test(s.guideUrl||'')?s.guideUrl:'/books.pdf';$('headline').textContent=s.headline||'The learning library.';$('lead').textContent=s.lead||'Weekly school lessons, exam practice and the College STEM Series, all in one place.'}
function pathsUI(){const box=$('paths');box.replaceChildren();paths.forEach(([originalTitle,originalBlurb,icon],i)=>{const title=catalog.settings?.['pathTitle'+i]||originalTitle;const blurb=catalog.settings?.['pathNote'+i]||originalBlurb;const b=el('button',null,'path');b.type='button';b.setAttribute('aria-pressed',String(i===group));b.append(el('span',icon,'symbol'),el('strong',title),el('small',blurb));b.onclick=()=>{group=i;level=groups[i][0];filters();load()};box.append(b)});}
function filters(){pathsUI();$('collection').textContent=(catalog.settings?.['pathTitle'+group]||paths[group][0]).toUpperCase();const form=$('filters');form.replaceChildren();for(const [id,label,items] of [['level','Class / series',groups[group]],['subject','Subject',['All subjects']],['term',group===2?'Semester':'Term',['All',1,2,3]],['week','Week',['All',...Array.from({length:16},(_,i)=>i+1)]],['kind','Format',['All formats',...kinds]],['board','Exam board',['All boards','BECE','WAEC','NECO','NABTEB']]]){const l=el('label',label),s=el('select');s.id=id;options(s,items);l.append(s);form.append(l);if(id==='board'&&group===2)l.hidden=true;s.onchange=()=>{if(id==='level'){level=s.value;load()}else{count=16;list()}}} $('level').value=level}
async function load(){const turn=++generation;const current=level;$('tuition').textContent='Monthly tuition · ₦'+Number(catalog.settings?.[['juniorRate','seniorRate','collegeRate'][group]]??[5000,10000,20000][group]).toLocaleString()+(group===2?' for the College STEM Series':' per subject');$('results').replaceChildren();$('more').hidden=true;$('resultStatus').textContent='Opening collection…';try{const base=await baseRows(current);if(turn!==generation)return;rows=merged(base,catalog.records).filter(r=>r.level===level);const previous=$('subject').value;options($('subject'),['All subjects',...new Set([...(subjects[level]||[]),...rows.map(r=>r.subject)])]);if([...$('subject').options].some(o=>o.value===previous))$('subject').value=previous;count=16;list()}catch{if(turn===generation)$('resultStatus').textContent='This class has not been saved on this device. Open it once while connected.'}}
function list(){const value=id=>$(id).value;visible=rows.filter(r=>(value('subject')==='All subjects'||r.subject===value('subject'))&&(value('term')==='All'||r.term===+value('term'))&&(value('week')==='All'||r.week===+value('week'))&&(value('board')==='All boards'||r.board===value('board'))&&(value('kind')==='All formats'||r.kind===value('kind'))).sort((a,b)=>(a.kind==='Scheme')-(b.kind==='Scheme')||a.term-b.term||a.week-b.week);
 $('practice').hidden=!visible.some(r=>r.kind==='CBT');$('practice').onclick=practice;
 $('resultStatus').textContent=visible.length?visible.length+' resources · '+level:'No published resources for this selection.';$('results').replaceChildren(...visible.slice(0,count).map(r=>{const b=el('button',null,'row');b.append(el('span',[r.subject,r.kind,(group===2?'Semester ':'Term ')+r.term,'Week '+r.week].join(' · '),'meta'),el('b',r.title+'  ↗'),el('small','eCatalogue ID · '+catalogueId(r),'catalogue-id'));b.onclick=()=>read(r);return b}));$('more').hidden=count>=visible.length}
export const catalogueId=r=>'EC-'+r.id;
function lessonLinks(r){
 const panel=el('section',null,'lesson-links');
 const url=new URL('/',location.origin);
 url.search=new URLSearchParams({level:r.level,lesson:catalogueId(r)});
 const link=el('a','eCatalogue ID · '+catalogueId(r));
 link.href=url.href;
 const copy=el('button','Copy lesson link');
 const status=el('span');
 status.setAttribute('role','status');
 const field=el('input');
 field.readOnly=true;
 field.value=url.href;
 field.hidden=true;
 field.setAttribute('aria-label','Lesson link');
 field.onclick=()=>field.select();
 function manual(){
  status.textContent='Copy the selected link below.';
  field.hidden=false;
  field.focus();
  field.select();
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(url.href);status.textContent='Link copied.'}
  catch{manual()}
 };
 panel.append(link,copy);
 if(navigator.share){
  const share=el('button','Share lesson');
  share.onclick=async()=>{
   try{await navigator.share({title:r.title,text:r.title+' · '+catalogueId(r),url:url.href})}
   catch(err){if(err.name!=='AbortError')manual()}
  };
  panel.append(share);
 }
 panel.append(status,field);
 return panel;
}
function read(r){const box=$('reading');box.replaceChildren(el('p',[r.level,r.subject,r.kind,r.board].filter(Boolean).join(' / '),'meta'),el('h2',r.title),lessonLinks(r),el('p',r.body));const feedback=el('p');feedback.setAttribute('role','status');if(r.kind==='CBT')r.options.forEach((v,i)=>{const b=el('button',v);b.onclick=()=>feedback.textContent=(i===r.answer?'Correct. ':'Correct answer: '+r.options[r.answer]+'. ')+(r.solution||'');box.append(b)});else if(r.solution){const d=el('details');d.append(el('summary','View worked solution'),el('p',r.solution));box.append(d)}box.append(feedback);if(r.source)box.append(el('p',r.source,'muted'));if(Number(r.price)>0 && (r.hasDownload||r.url)){
 const button=el('button','Download','cta');
 button.onclick=()=>checkout(box,r);box.append(button);
 }else if(!(Number(r.price)>0)&&r.url&&(/^https:\/\//i.test(r.url)||/^\/(books\.pdf|Library\/[\w%. -]+\.pdf)(#page=\d+)?$/.test(r.url))){const a=el('a','Open '+r.kind.toLowerCase()+' resource ↗');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';box.append(a);addMedia(box,r)}if(r.price!=null&&r.price!=='')box.append(el('p','Price · ₦'+Number(r.price).toLocaleString(),'price'));$('reader').showModal();$('reader').scrollTop=0}
function checkout(box,r){
 box.replaceChildren(el('p',r.level+' / '+r.subject,'meta'),el('h2',r.title));
 const status=el('p');status.setAttribute('role','status');
 const button=(label,fn)=>{const b=el('button',label);b.onclick=async()=>{b.disabled=true;status.textContent='Checking…';try{await fn()}catch(e){status.textContent=e.message}finally{b.disabled=false}};return b};
 const deliver=file=>{const bytes=Uint8Array.from(atob(file.raw),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:file.mime}));const a=el('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='Download started.'};
 box.append(el('p','Active subscription for '+r.level+(r.level==='College'?' STEM Series':' · '+r.subject)));
 if(OfflineDB.isLoggedIn())box.append(button('Download with my subscription',async()=>deliver(await api('download',{id:r.id,code:OfflineDB.getCode(),deviceId:OfflineDB.getDeviceId()}))));
 else{const link=el('a','Sign in with my learner code','cta');link.href='/account.html?'+new URLSearchParams({download:r.id,level:r.level,signin:'1'});box.append(link)}
 const form=el('form');const field=(label,type,max)=>{const l=el('label',label),input=el('input');input.type=type;input.maxLength=max;input.required=true;l.append(input);form.append(l);return input};
 const amount=el('h3','One-time download'),bank=el('p','Checking the current price and payment details…');form.hidden=true;
 box.append(amount,bank,form);
 let quote;
 api('paymentQuote',{id:r.id}).then(data=>{quote=data;amount.textContent='One-time download · ₦'+Number(data.price).toLocaleString();bank.textContent='Transfer to '+data.bank+' · '+data.accountNumber+' · '+data.accountName+'. Enter your transfer reference for confirmation.';form.hidden=false}).catch(()=>{bank.textContent='Payment details are currently unavailable. Please check back before transferring.'});
 const email=field('Email address','email',200),reference=field('Transfer reference','text',100);
 const key='aone-purchase-'+r.id;
 const submit=el('button','Submit payment request');form.append(submit);
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{let ticket=localStorage.getItem(key)||crypto.randomUUID();localStorage.setItem(key,ticket);
 await api('requestPayment',{id:r.id,ticket,email:email.value,reference:reference.value,price:quote.price});status.textContent='Request received. Return here on this browser after the centre confirms your transfer.'}catch(error){status.textContent=error.message}finally{submit.disabled=false}};
 box.append(button('Collect my approved download',async()=>{const ticket=localStorage.getItem(key);if(!ticket)throw Error('Use the browser where you submitted the transfer reference.');const attempt=sessionStorage.getItem(key)||crypto.randomUUID();sessionStorage.setItem(key,attempt);deliver(await api('collectPayment',{id:r.id,ticket,attempt}));sessionStorage.removeItem(key);localStorage.removeItem(key)}),status);
}
function addMedia(box,r){
 const url=new URL(r.url,location.origin);
 const drive=url.hostname==='drive.google.com' && url.pathname.match(/^\/file\/d\/([\w-]+)\//);
 if(!['Video','Audio','PDF'].includes(r.kind)&&!drive)return;
 const play=el('button','Open viewer');box.append(play);
 play.onclick=()=>{let node;if(drive||r.kind==='PDF'){node=el('iframe');node.title=r.title;node.src=drive?'https://drive.google.com/file/d/'+drive[1]+'/preview':url.href;node.setAttribute('referrerpolicy','no-referrer')}else{node=el(r.kind==='Audio'?'audio':'video');node.controls=true;node.preload='metadata';node.src=url.href}node.style.width='100%';play.replaceWith(node)};
}
function practice(){
 const pool=visible.filter(r=>r.kind==='CBT');
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const questions=pool.slice(0,10),answers=[],box=$('reading');
 function next(){
  const n=answers.length;
  if(n===questions.length){
   const score=questions.filter((q,i)=>q.answer===answers[i]).length;
   box.replaceChildren(el('p',level+' / CBT PRACTICE','meta'),el('h2','Score · '+score+' / '+n));
   questions.forEach((q,i)=>{const section=el('details');section.append(el('summary',(answers[i]===q.answer?'✓ ':'× ')+q.body),el('p','Your answer: '+q.options[answers[i]]),el('p','Correct answer: '+q.options[q.answer]),el('p',q.solution));box.append(section)});return;
  }
  const q=questions[n];box.replaceChildren(el('p',q.subject+' · Question '+(n+1)+' of '+questions.length,'meta'),el('h2',q.body));
  q.options.forEach((text,i)=>{const b=el('button',text);b.onclick=()=>{answers.push(i);next()};box.append(b)});
 }
 if(questions.length){next();$('reader').showModal()}
}
function draw(){const ctx=$('diagram').getContext('2d');ctx.strokeStyle='#b9ccaf';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,38);ctx.lineTo(64,260);ctx.lineTo(574,260);ctx.stroke();ctx.font='20px Georgia';ctx.fillStyle='#e8dcb8';ctx.fillText('y',45,42);ctx.fillText('x',577,268);ctx.setLineDash([6,7]);ctx.beginPath();ctx.moveTo(310,65);ctx.lineTo(310,260);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#efd295';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(64,260);ctx.quadraticCurveTo(310,-125,556,260);ctx.stroke();for(const t of [0,.25,.5,.75,1]){ctx.beginPath();ctx.arc(64+492*t,260-770*t*(1-t),6,0,2*Math.PI);ctx.fillStyle='#f3d599';ctx.fill()}ctx.font='italic 24px Georgia';ctx.fillText('vᵧ = 0',325,60)}
let prompt;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});$('install').onclick=async()=>{if(prompt){await prompt.prompt();prompt=null}else{$('reading').replaceChildren(el('h2','Install A-One'),el('p','On iPhone or iPad, open in Safari, choose Share, then Add to Home Screen. On supported desktop and Android browsers, use the browser menu’s install option. Open a class while online to read its lessons offline.'));$('reader').showModal()}};$('close').onclick=()=>$('reader').close();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{addEventListener('online',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),{once:true})});
async function start(){[subjects,extra]=await Promise.all([json('subjects'),json('extra')]);if(/^\/admin\/?(?:index\.html)?$/.test(location.pathname)){const {admin}=await import('./admin.js');admin(subjects);return}if(location.hash==='#admin'){location.replace('/admin/');return}if(['#register','#dashboard'].includes(location.hash)){location.replace('/account.html'+location.hash);return}const params=new URLSearchParams(location.search);const requested=params.get('level');if(groups.flat().includes(requested)){level=requested;group=groups.findIndex(g=>g.includes(level))}settings();draw();filters();if(kinds.includes(params.get('format')))$('kind').value=params.get('format');$('more').onclick=()=>{count+=16;list()};await load();try{const fresh=await api('catalog');catalog=fresh;try{localStorage.setItem('aone-catalog',JSON.stringify(fresh))}catch{}settings();pathsUI();$('collection').textContent=(catalog.settings?.['pathTitle'+group]||paths[group][0]).toUpperCase();await load()}catch{}const lesson=params.get('lesson');
 if(lesson){
  const item=rows.find(r=>catalogueId(r)===lesson)||catalog.records?.find(r=>!r.hidden&&catalogueId(r)===lesson);
  $('library').scrollIntoView();
  if(item)read(item);
  else $('resultStatus').textContent='This lesson is unavailable. Reconnect or check the eCatalogue link.';
  return;
 }
 const material=params.get('material')||params.get('download');if(material){const item=rows.find(r=>r.id===material)||catalog.records?.find(r=>r.id===material&&!r.hidden);if(item){read(item);if(Number(item.price)>0)checkout($('reading'),item)}else $('resultStatus').textContent='This material is unavailable. Reconnect and reopen the link.'}}
start().catch(()=>{$('resultStatus').textContent='Reconnect and reload to open the library.'});
