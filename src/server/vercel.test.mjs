import assert from 'node:assert/strict'
import test from 'node:test'
import endpoint from '../../api/chat.js'
import { handle } from './vercel.mjs'
import { LIMIT } from './budget.mjs'

const settings = {
  VERCEL_ENV: 'production',
  OPENAI_API_KEY: 'mock-model',
  UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'mock-store',
}
function request(content = '내일 면접이 너무 불안해요.', ip = '192.0.2.1') {
  return new Request('https://test.vercel.app/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-vercel-forwarded-for': ip,
      origin: 'https://test.vercel.app',
    },
    body: JSON.stringify({ personaId: 'imhotep', messages: [{ role: 'user', content }] }),
  })
}

test('Vercel entry point loads the real profile and answers local questions without keys', async () => {
  const r = await endpoint.fetch(request('넌 무슨 모델이야?'))
  assert.match((await r.json()).reply, /임호테프/)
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
  for (const result of ['BUDGET', 'RATE_LIMIT', 'BUSY', 'CONFIG', undefined, 42, 'unexpected']) {
    const urls = []
    const r = await handle(request(), settings, async (url) => {
      urls.push(url)
      return Response.json({ result })
    })
    assert.deepEqual(urls, [settings.UPSTASH_REDIS_REST_URL])
    assert.equal(
      (await r.json()).code,
      ['BUDGET', 'RATE_LIMIT', 'BUSY'].includes(result) ? result : 'CONFIG',
    )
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
  assert.equal(reserve.body[3], settle.body[3])
  assert.equal(reserve.body[6], settle.body[4])
  assert.equal(reserve.body[7], settle.body[5])
  assert.equal(settle.body[6], 27000)
  assert.equal(reserve.body[8], LIMIT)
  assert.equal(LIMIT, 2_000_000_000)
})
