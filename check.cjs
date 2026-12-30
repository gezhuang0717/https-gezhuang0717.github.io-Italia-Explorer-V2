const assert = require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const root=__dirname+'/'
const html=fs.readFileSync(root+'index.html','utf8')
const ctx=vm.createContext({Intl,URLSearchParams,console,Date,document:{body:{classList:{add(){}}},querySelector(){return {showModal(){},classList:{},addEventListener(){}}},documentElement:{},addEventListener(){}},localStorage:{getItem(){return null},setItem(){}}})
for (const [,file] of html.matchAll(/<script src="([^"]+)"/g))vm.runInContext(fs.readFileSync(root+file,'utf8'),ctx,{filename:file})
ctx.assert=assert
ctx.files=['guide-en.pdf','guide-en.docx','guide-zh.pdf','guide-zh.docx','bulletin-en.pdf','bulletin-en.docx','bulletin-zh.pdf','bulletin-zh.docx'].map(f=>'v2/'+f)
const report=vm.runInContext(String.raw`(()=>{
assert.equal(DAYS.length,6)
assert.ok(DAYS[3].rows.some(r=>r[0]==="14:00"&&r[2].includes("Example")))
assert.ok(!JSON.stringify(DAYS).includes("11:28"))
assert.equal(PLACES.length,40)
assert.equal(DATA.stays.length,3)
assert.equal(DATA.rail.length,2)
assert.equal(DATA.bulletin.length,5)
assert.equal(DATA.bulletin.reduce((sum,x)=>sum+x.links.length,0),7)
assert.equal(bookList.length,12)
assert.equal(Object.keys(ROUTES).length,9)
assert.equal(sum(prefs.plan),0)
for (let [i,p] of PLACES.entries()){
 assert.equal(p.id,i+1)
 assert.equal(p.names.length,3)
 assert.ok(p.names.every(Boolean)&&p.guide.length===2&&p.guide.every(Boolean))
 if(ROUTES[p.id])assert.equal(sum(ROUTES[p.id].map(r=>r[0])),p.minutes)
}
const pages=[]
for(L=0;L<2;L++){
 for(day=0;day<6;day++){
 const variants=new Set()
 for (const pace of [0,1,2]){
 prefs.paces[day]=pace
 const rows=visibleRows(day)
 assert.ok(rows.every((r,i)=>rowName(r)&&(!i||r[0]>rows[i-1][0])))
 variants.add(JSON.stringify(rows));pages.push(home());tripMap(day);pages.push(hold.innerHTML)
 assert.ok(hold.innerHTML.includes('google.com/maps/dir/'))
 }
 assert.equal(variants.size,3)
 }
 for(const p of PLACES){placeDetail(p.id);pages.push(hold.innerHTML)}
 for(tool=0;tool<toolDefs.length;tool++){pages.push(toolsView());if(tool===4)for(const f of files)assert.ok(pages.at(-1).includes(f));if(tool===0||tool===2){for(const x of DATA.bulletin.filter(x=>x.section===(tool===0?'transport':'booking'))){assert.ok(pages.at(-1).includes(x.title[L]));for(const l of x.links)assert.ok(pages.at(-1).includes(l[2]))}}}
 for(filter=0;filter<4;filter++)pages.push(placesView(false))
 pages.push(placesView(true))
}
for (const page of pages){assert.ok(!/undefined|NaN|\[object Object\]/.test(page))}
return pages
})()`,ctx)
for(const page of report){
for(const [,file] of page.matchAll(/(?:href|src)="(?!https:)([^"]+)"/g))assert.ok(fs.existsSync(root+file),file)
for(const [,url] of page.matchAll(/href="(https:[^"]+)"/g)){
 const parsed=new URL(url.replaceAll('&amp;','&'))
 if(parsed.searchParams.has('waypoints'))assert.ok(parsed.searchParams.get('waypoints').split('|').length<=3)
}
}
for(const [,file] of fs.readFileSync(root+'style.css','utf8').matchAll(/url\((?!["']data:)([^)]+)\)/g))assert.ok(fs.existsSync(root+file),file)
for(let i=1;i<=5;i++)assert.ok(fs.existsSync(root+'art/stamp'+i+'.webp'))
console.log('PASS',report.length,'bilingual view renders, 18 day variants, 40 places, 9 matched routes, 12 booking tasks, 4 preserved public pocket guides and 4 dated supplements, local files and map link structure.')

for(const f of fs.readdirSync(root+'v2/')){
 if(f.endsWith('.js')){
 const source=fs.readFileSync(root+'v2/'+f,'utf8')
 assert.doesNotMatch(source,/\b(checkin|checkout|group_adults|group_children|no_rooms)=|\d{4}-\d\d-\d\d|handbooks\/|mailto:/i)
 }
}
assert(!fs.existsSync(root+'handbooks'))
assert.deepEqual(vm.runInContext('[prefs.books,prefs.saved,prefs.visited].map(a=>a.length).join(",")',ctx),'0,0,0')
assert.equal(vm.runInContext('sum(prefs.spent)',ctx),0)
console.log('PASS blank visitor records and generic travel links')
