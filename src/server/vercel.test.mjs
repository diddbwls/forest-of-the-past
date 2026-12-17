import assert from 'node:assert/strict'
import test from 'node:test'
import endpoint from '../../api/chat.js'
import { handle } from './vercel.mjs'
import { LIMIT } from './budget.mjs'
import { readPeople } from '../catalog.mjs'

const settings = {
  VERCEL_ENV: 'production',
  OPENAI_API_KEY: 'mock-model',
  UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'mock-store',
}
function request(content = '내일 면접이 너무 불안해요.', ip = '192.0.2.1', personaId = 'imhotep') {
  return new Request('https://test.vercel.app/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-vercel-forwarded-for': ip,
      origin: 'https://test.vercel.app',
    },
    body: JSON.stringify({ personaId, messages: [{ role: 'user', content }] }),
  })
}

test('Vercel entry point loads the real profile and answers local questions without keys', async () => {
  const r = await endpoint.fetch(request('넌 무슨 모델이야?'))
  assert.match((await r.json()).reply, /임호테프/)
})

test('all advisors introduce themselves in first person without Redis or OpenAI', async () => {
  const { personas } = await readPeople()
  for (const p of personas) {
    const questions = [
      '넌 누구냐?',
      '당신은 누구세요?',
      '자기소개 좀 해줘',
      'Who are you?',
      p.name + '님은 어떤 분이세요?',
    ]
    if (p.id === 'pepi-ii')
      questions.push('페피야 넌 누구야?', '페피는 누구야', '너에 대해 알려줘', '넌 누구야ㅋㅋ')
    for (const q of questions) {
      const r = await handle(request(q, undefined, p.id), {})
      const data = await r.json()
      assert.deepEqual(
        data,
        { introduction: true, reply: p.introduction + ' ' + p.outlook },
        p.name + ' ' + q,
      )
      if (p.id === 'pepi-ii') {
        assert.match(data.reply, /이집트의 왕/)
        assert.match(data.reply, /궁금한 게/)
        assert.match(data.reply, /솔직하게 물어봐야/)
      }
    }
    for (const q of ['너는 어떤 성격이야?', '어떤 생각을 갖고 살아?', '뭘 중요하게 생각해?']) {
      const r = await handle(request(q, undefined, p.id), {})
      assert.deepEqual(await r.json(), { introduction: true, reply: p.outlook }, p.name + ' ' + q)
    }
  }
})

test('preview, missing configuration and malformed Redis responses cannot reach the provider', async () => {
  for (const [override, ip, code] of [
    [{ VERCEL_ENV: 'preview' }, undefined, 'NO_KEY'],
    [{ OPENAI_API_KEY: '' }, undefined, 'NO_KEY'],
    [{ UPSTASH_REDIS_REST_TOKEN: '' }, undefined, 'CONFIG'],
    [{ UPSTASH_REDIS_REST_URL: 'http://example.upstash.io' }, undefined, 'CONFIG'],
    [{}, '', 'CONFIG'],
  ]) {
    let attempts = 0
    const r = await handle(request(undefined, ip), { ...settings, ...override }, async () => {
      attempts++
    })
    assert.equal((await r.json()).code, code)
    assert.equal(attempts, 0)
  }
  for (const result of ['BUDGET', 'CONFIG', undefined, 42, 'unexpected']) {
    const urls = []
    const r = await handle(request(), settings, async (url) => {
      urls.push(url)
      return Response.json({ result })
    })
    assert.deepEqual(urls, [settings.UPSTASH_REDIS_REST_URL])
    assert.equal((await r.json()).code, result === 'BUDGET' ? result : 'CONFIG')
  }
})
test('one backend call between reservation and settlement, no conversation in Redis', async () => {
  const events = []
  const response = await handle(request(), settings, async (url, options) => {
    events.push({ url, body: JSON.parse(options.body), auth: options.headers.Authorization })
    if (events.length === 1) return Response.json({ result: 'RESERVED' })
    if (events.length === 3) return Response.json({ result: 'SETTLED' })
    return Response.json({
      status: 'completed',
      model: 'gpt-6-luna',
      service_tier: 'default',
      usage: { input_tokens: 100, output_tokens: 20 },
      output: [
        {
          type: 'message',
          role: 'assistant',
          content: [
            {
              type: 'output_text',
              text: JSON.stringify({ decision: 'counsel', reply: '면접이 걱정되는군요.' }),
            },
          ],
        },
      ],
    })
  })
  assert.ok((await response.json()).proof)
  assert.equal(events.length, 3)
  const [reserve, model, settle] = events
  for (const event of [reserve, settle]) {
    assert.equal(event.url, settings.UPSTASH_REDIS_REST_URL)
    assert.equal(event.auth, 'Bearer mock-store')
    assert.equal(event.body[0], 'EVAL')
    assert.doesNotMatch(JSON.stringify(event.body), /면접|192\.0\.2\.1|mock-model/)
  }
  assert.equal(model.url, 'https://api.openai.com/v1/responses')
  assert.equal(model.auth, 'Bearer mock-model')
  assert.equal(model.body.max_output_tokens, 300)
  assert.match(model.body.instructions, /임호테프/)
  assert.deepEqual(reserve.body.slice(2, 5), settle.body.slice(2, 5))
  assert.equal(reserve.body[2], 2)
  assert.equal(reserve.body[3], 'forest:{counsel}:budget')
  assert.ok(reserve.body[4].startsWith('forest:{counsel}:hold:'))
  assert.equal(reserve.body[5], settle.body[5])
  assert.equal(settle.body[6], 27000)
  assert.deepEqual(reserve.body.slice(6), [LIMIT])
  assert.equal(LIMIT, 2_000_000_000)
})
