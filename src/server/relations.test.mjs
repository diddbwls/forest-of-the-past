import test from 'node:test'
import assert from 'node:assert/strict'
import { readPeople } from '../catalog.mjs'
import { relationship } from './relations.mjs'

test('each timeline edge resolves in both directions with its own source', async () => {
  const { personas, relations } = await readPeople()
  for (const edge of relations) {
    for (const [a, b] of [
      [edge.from, edge.to],
      [edge.to, edge.from],
    ]) {
      const p = personas.find((p) => p.id === a)
      const name = personas.find((p) => p.id === b).name
      const record = relationship(p, personas, [{ content: '너랑 ' + name + ' 사이' }])
      assert.equal(record?.detail, edge.detail, a + ' / ' + b)
      assert.equal(record?.url, edge.url)
    }
  }
})

test('resolve an earlier assistant mention, avoid guessing in personal or ambiguous requests', async () => {
  const { personas } = await readPeople()
  const p = personas.find((p) => p.id === 'cleopatra-vii')
  const find = (...texts) =>
    relationship(
      p,
      personas,
      texts.map((content) => ({ content })),
    )
  assert.equal(
    find('어떤 일이 있었어?', '아우구스투스와 맞섰어요.', '너네 둘은 무슨 사이야?')?.pair[1],
    '아우구스투스',
  )
  assert.equal(find('너랑 옥타비아누스는 무슨 관계였어?')?.pair[1], '아우구스투스')
  for (const text of [
    '우리 둘은 무슨 사이야?',
    '너랑 나랑 무슨 사이야?',
    '그 친구랑 내 사이가 걱정돼',
    '너랑 내 친구는 무슨 사이야?',
    '카이사르와 안토니우스는 무슨 사이야?',
  ]) {
    assert.equal(find('아우구스투스', '네', text), undefined, text)
  }
  assert.equal(find('둘이 뭔 사이였냐고'), undefined)
})
