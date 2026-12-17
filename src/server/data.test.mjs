import assert from 'node:assert/strict'
import test from 'node:test'
import { readPeople, readCards } from '../catalog.mjs'
import { portrait, slots } from '../web/atlas.js'

const { personas: people, relations } = await readPeople()
const names = new Set(people.map((p) => p.id))

test('every advisor has a distinct portrait, dated profile and evidence', () => {
  assert.equal(names.size, people.length)
  assert.equal(new Set(people.map(portrait)).size, people.length)
  for (const key of ['personality', 'voice', 'greeting', 'invitation', 'introduction', 'outlook']) {
    assert.equal(new Set(people.map((p) => p[key])).size, people.length, key)
  }
  for (const p of people) {
    assert(
      p.introduction.includes(p.name) &&
        p.outlook &&
        Array.from(p.introduction + ' ' + p.outlook).length <= 300,
      p.id,
    )
    assert(p.personality && p.greeting && !p.greeting.includes('?') && p.invitation.includes('?'), p.id)
    assert(Number.isInteger(p.year) && p.years && p.region && p.era && p.role && p.kind, p.id)
    assert(p.lens && p.voice && p.dating && p.greeting && p.interpretation && p.limits, p.id)
    assert(p.evidence.length >= 2, p.id)
    assert(
      p.evidence.some((e) => e.review === '본문 대조'),
      p.id,
    )
    assert(
      p.evidence.every((e) => ['본문 대조', '부분 대조', '미확인'].includes(e.review)),
      p.id,
    )
    assert(
      p.evidence.every((e) => e.title && e.detail && new URL(e.url).protocol === 'https:'),
      p.id,
    )
  }
})
test('each advisor has original examples attached only to checked records', () => {
  const examples = new Set()
  for (const p of people) {
    assert(Array.from(p.introduction + ' ' + p.invitation).length <= 300, p.id)
    const records = p.evidence.filter((e) => e.counselExample !== undefined)
    assert(records.length > 0, p.id)
    for (const e of records) {
      assert.equal(e.review, '본문 대조', p.id)
      assert(e.counselExample.trim() && !examples.has(e.counselExample), p.id)
      examples.add(e.counselExample)
    }
  }
})
test('the timeline covers all advisors in chronological order and the correct band', () => {
  assert.deepEqual(new Set(Object.keys(slots)), names)
  for (const p of people) {
    const [x, row] = slots[p.id]
    assert.equal(['이집트', '동양', '서양'][Math.floor(row / 4)], p.region, p.id)
    for (const q of people.filter((other) => other.year > p.year))
      assert(x <= slots[q.id][0], p.id + ' precedes ' + q.id)
  }
})
test('all connections are unique, sourced and join distinct known advisors', () => {
  const pairs = new Set()
  for (const e of relations) {
    assert(names.has(e.from) && names.has(e.to) && e.from !== e.to)
    assert(e.label && e.title && e.detail && new URL(e.url).protocol === 'https:')
    pairs.add([e.from, e.to].sort().join('/'))
  }
  assert.equal(pairs.size, relations.length)
})
test('readings have unique text, a source locator and language-specific metadata', async () => {
  const cards = await readCards()
  for (const field of ['id', 'text', 'original', 'interpretation']) {
    assert.equal(new Set(cards.map((c) => c[field])).size, cards.length, field)
  }
  const hosts = {
    de: 'github.com',
    'zh-Hant': 'www.gutenberg.org',
    en: 'www.gutenberg.org',
    la: 'www.thelatinlibrary.com',
    pi: 'suttacentral.net',
  }
  for (const c of cards) {
    const src = new URL(c.source)
    assert.equal(src.protocol, 'https:')
    assert.equal(src.hostname, hosts[c.language])
    assert(
      src.hash &&
        c.work &&
        c.region &&
        c.witness &&
        c.location &&
        c.credit &&
        c.edition &&
        c.topic &&
        c.text &&
        c.original &&
        c.interpretation,
      c.id,
    )
    if (c.language === 'de') {
      assert.match(src.hash, /^#L[0-9]+(-L[0-9]+)?$/)
      assert(c.transliteration && c.license && c.sentenceIds.length, c.id)
    } else {
      assert(!c.transliteration && !c.hieroglyphs, c.id)
      if (['la', 'en'].includes(c.language))
        assert.equal(decodeURIComponent(src.hash.slice(9)), c.original)
    }
  }
})
