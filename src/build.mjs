import {readFile,writeFile,cp,mkdir,readdir,copyFile,rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const readJSON = async path => JSON.parse(await readFile(path,'utf8'))
const files=(await readdir('data/persona')).filter(f=>f.endsWith('.json')).sort()
const personas=(await Promise.all(files.map(f=>readJSON('data/persona/'+f)))).flat()
const relations=(await Promise.all((await readdir('data/relations')).filter(f=>f.endsWith('.json')).sort()
  .map(f=>readJSON('data/relations/'+f)))).flat()
const ids=new Set(personas.map(p=>p.id))
for(const r of relations) {
  assert(ids.has(r.from) && ids.has(r.to) && r.from!==r.to && r.label && r.detail && r.title && /^https?:/.test(r.url),r.from+' to '+r.to)
}
personas.sort((a,b)=>a.year-b.year)
const cards=await readJSON('data/wisdom/cards.json')
for(const list of [personas,cards]){
  assert(list.length && new Set(list.map(x=>x.id)).size===list.length,'Empty or duplicate ids')
}
for(const p of personas){
  assert(Number.isInteger(p.year) && p.years && p.region && p.name && p.personality && p.voice && p.greeting && p.invitation && p.topics.length && p.evidence.length,p.id)
  for(const e of p.evidence) assert(e.title && e.detail && /^https?:\/\//.test(e.url),p.id)
}
for(const c of cards) assert(c.region && c.witness && c.location && c.edition && c.language && c.credit && c.work && c.text && c.interpretation && c.original && /^https?:\/\//.test(c.source),c.id)
await rm('dist',{recursive:true,force:true})
await cp('src/web','dist',{recursive:true})
await mkdir('dist/data')
for(const [name,data] of Object.entries({cards,personas,relations}))
  await writeFile('dist/data/'+name+'.json',JSON.stringify(data))
let fonts=''
for(const family of ['noto-serif-kr','noto-sans-egyptian-hieroglyphs']){
const font='node_modules/@fontsource/'+family+'/'
await mkdir('dist/files',{recursive:true})
await copyFile(font+'LICENSE','dist/files/'+family+'-LICENSE.txt')
const css=(await readFile(font+'400.css','utf8')).replace(/, url\(.+?\.woff\) format\('woff'\)/g,'')
for(const [,f] of css.matchAll(/url\(\.\/(files\/[\w.-]+\.woff2)\)/g)) await copyFile(font+f,'dist/'+f)
fonts+=css+'\n'
}
await writeFile('dist/fonts.css',fonts)
console.log(personas.length,'personas,', cards.length,'readings')
