const fs=require("node:fs"),path=require('node:path')
const dist=__dirname,src=path.join(__dirname,'data')
const config=[['places','PLACES'],['routes','ROUTES'],['logistics','DATA']]
fs.writeFileSync(path.join(dist,'v2','content.js'),config.map(([k,name])=>'const '+name+'='+JSON.stringify(JSON.parse(fs.readFileSync(path.join(src,k+'.json'))))+';').join('\n'))
