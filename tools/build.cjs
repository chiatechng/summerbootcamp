const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {college, school} = require('../portal/starter.cjs');
const out = path.resolve(__dirname, '../dist');
process.chdir(path.dirname(out));
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
function copy(from,to=from) {
 const target=path.join(out,to);
 fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.copyFileSync(from,target);
}
function json(name,value){fs.writeFileSync(path.join(out,name),JSON.stringify(value));}
for(const name of ['index.html','account.html','manifest.json','_headers','_redirects','css/styles.css','js/app.js','js/pwa.js','js/sheet-api.js','js/offline-db.js','js/curriculum-data.js','portal/main.js','portal/admin.js','portal/ui.css','portal/brand.webp','portal/icon-192.png','portal/icon-512.png']) copy(name);
copy('index.html','admin/index.html');
fs.writeFileSync(path.join(out,'admin/enrolment.html'),fs.readFileSync('account.html','utf8').replace('<head>','<head><base href="/">'));
for(const file of ['NERDC-approved-subjects-notice.pdf','Press Release On New FG Curriculum.pdf','JSS 1 TO 3 NEW NERDC CURRICULUM SCHEME OF WORK.pdf','2026 Complete-Scheme-of-Work-JSS n SSS New Curriculum.pdf','SSS 1 TO 3 NEW APPROVED CURRICULUM SCHEME OF WORK.pdf','chiatech SENIOR SECONDARY SCHOOL subjects.pdf','SSS1-3 Scheme of Work.pdf','Solar-PV-Installation-and-Maintenance-ss1-3.pdf','WAEC COMPUTER STUDIES.pdf',...['SS1','SS2','SS3'].map(s=>'Digital-Technology-Scheme-of-work-'+s+'.pdf')])copy('Library/'+file);
copy('Library/Approved Textbooks for Basic Education and Senior Secondary for 2026  to 2028.pdf','books.pdf');
const context={window:{}};
vm.runInNewContext(fs.readFileSync('js/curriculum-data.js','utf8'),context);
const {curriculumData,CURRICULUM}=context.window;
const subjects={};
for(const [key,rows] of Object.entries(curriculumData)){
 const level=key.toUpperCase().replace('SSS','SS');
 subjects[level]=[...new Set([...rows.map(r=>r.title),...CURRICULUM.getSubjectsForClass(key).map(r=>r.title)])].sort();
 const lessons=[];
 rows.forEach((row,i)=>row.terms.forEach((term,t)=>term.weeks.forEach((w,j)=>{
  const numbers=String(w.week).match(/\d+/g)||[j+1];
  for(let week=+numbers[0];week<=+(numbers[1]||numbers[0])&&week<=16;week++)
   lessons.push({id:[level,i,t,j,week].join('-'),level,term:t+1,week,subject:row.title,kind:'Scheme',title:w.topic,body:String(w.objectives||'')});
 })));
 const [subject,title,body,answer,b,c,d,solution]=school[level];
 lessons.push({id:level+'-practice',subject,title,body,level,term:1,week:1,kind:'CBT',options:[b,answer,c,d],answer:1,solution});
 const existing = new Set(lessons.map(r=>[r.subject.toLowerCase(),r.term,r.week].join('|')));
 lessons.push(...require('../portal/references.json').filter(r=>r.level===level && (r.kind==='Textbook'||!existing.has([r.subject.toLowerCase(),r.term,r.week].join('|')))));
 lessons.push(...require('../portal/course-material.json').filter(r=>r.level===level));
 json('portal/'+level+'.json',lessons);
}
subjects.College=college.map(r=>r[0]);
const extra=[
 {id:'essay-1',level:'SS1',subject:'Physics',term:1,week:1,kind:'Essay',title:'Distance and displacement',body:'A runner goes 60 m east and 20 m west. Distinguish distance from displacement using this journey.',solution:'Distance counts the full path, 60 + 20 = 80 m. Displacement is the change in position, 60 − 20 = 40 m east. Award one mark each for the two values and one for direction.'},
 {id:'practical-1',level:'SS1',subject:'Physics',term:1,week:1,kind:'Practical',title:'Measure the thickness of a sheet',body:'Count 100 sheets, align the edges, and measure the stack with a ruler. Repeat at three positions. Why measure a stack?',solution:'If the three readings are 9, 10 and 11 mm, the mean stack thickness is 10 mm. Divide by 100 to obtain 0.10 mm per sheet. The stack reduces the relative effect of ruler resolution.'}
];
json('portal/extra.json',extra);
json('portal/College.json',college.map(([subject,title,body,solution],i)=>({id:'college-'+i,level:'College',subject,title,body,solution,kind:'Worked example',term:1,week:1})));
json('portal/subjects.json',subjects);
const hash=crypto.createHash('sha256');
for(const f of ['account.html','js/app.js','js/curriculum-data.js','js/offline-db.js','js/sheet-api.js','js/pwa.js','css/styles.css','index.html','sw.js','manifest.json','portal/main.js','portal/admin.js','portal/ui.css'])hash.update(fs.readFileSync(f));
for(const f of fs.readdirSync(path.join(out,'portal')).sort())hash.update(fs.readFileSync(path.join(out,'portal',f)));
fs.writeFileSync(path.join(out,'sw.js'),fs.readFileSync('sw.js','utf8').replace('BUILD_VERSION',hash.digest('hex').slice(0,12)));
