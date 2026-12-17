import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile,readdir} from 'node:fs/promises'
import {portrait,slots} from '../web/atlas.js'

async function records(folder){
  const dir=new URL('../../data/'+folder+'/',import.meta.url)
  const files=(await readdir(dir)).filter(file=>file.endsWith('.json'))
  return (await Promise.all(files.map(async file=>JSON.parse(await readFile(new URL(file,dir),'utf8'))))).flat()
}
const people=await records('persona'), relations=await records('relations')
const names=new Set(people.map(p=>p.id))

test('every advisor has a distinct portrait, dated profile and evidence',()=>{
  assert.equal(names.size,people.length)
  assert.equal(new Set(people.map(portrait)).size,people.length)
  for(const p of people){
    assert(Number.isInteger(p.year)&&p.years&&p.region&&p.era&&p.role&&p.kind,p.id)
    assert(p.lens&&p.voice&&p.dating&&p.greeting&&p.interpretation&&p.limits,p.id)
    assert(p.evidence.length>=2,p.id)
    assert(p.evidence.some(e=>e.review==='본문 대조'),p.id)
    assert(p.evidence.every(e=>['본문 대조','부분 대조','미확인'].includes(e.review)),p.id)
    assert(p.evidence.every(e=>e.title&&e.detail&&new URL(e.url).protocol==='https:'),p.id)
  }
})
test('the timeline covers all advisors in chronological order and the correct band',()=>{
  assert.deepEqual(new Set(Object.keys(slots)),names)
  for(const p of people){
    const [x,row]=slots[p.id]
    assert.equal(['이집트','동양','서양'][Math.floor(row/4)],p.region,p.id)
    for(const q of people.filter(other=>other.year>p.year))assert(x<=slots[q.id][0],p.id+' precedes '+q.id)
  }
})
test('all connections are unique, sourced and join distinct known advisors',()=>{
  const pairs=new Set()
  for(const e of relations){
    assert(names.has(e.from)&&names.has(e.to)&&e.from!==e.to)
    assert(e.label&&e.title&&e.detail&&new URL(e.url).protocol==='https:')
    pairs.add([e.from,e.to].sort().join('/'))
  }
  assert.equal(pairs.size,relations.length)
})
test('every reading has a named manuscript, source line and translation',async()=>{
  for(const c of await records('wisdom')){
    assert.match(c.id,/^[AP]\d+/)
    assert(c.text&&c.work&&c.location&&c.original&&c.transliteration,c.id)
    assert.match(c.source,/#L\d+/)
  }
})
