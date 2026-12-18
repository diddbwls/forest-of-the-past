import { LIMIT } from './budget.mjs'

// The first key must be initialized once by the operator, never by a request.
// Hash tags keep every key in a transaction on the same Redis shard.
const prefix = 'forest:{counsel}:'
const budgetKey = prefix + 'budget'
const readScript = `
if redis.call('TTL', KEYS[1]) ~= -1 then return '' end
return redis.call('HGET', KEYS[1], 'spent') or ''
`
const reserveScript = `
local spent = tonumber(redis.call('HGET', KEYS[1], 'spent'))
local amount, cap = tonumber(ARGV[1]), tonumber(ARGV[2])
if not spent or spent < 0 or spent ~= math.floor(spent) or redis.call('TTL', KEYS[1]) ~= -1 then return 'CONFIG' end
if redis.call('HEXISTS', KEYS[1], 'halt') == 1 or spent + amount > cap then return 'BUDGET' end
if redis.call('EXISTS', KEYS[2]) == 1 then return 'CONFIG' end
redis.call('HINCRBY', KEYS[1], 'spent', amount)
redis.call('SET', KEYS[2], ARGV[1], 'EX', 180)
return 'RESERVED'
`

// A refund requires the exact, single-use reservation. Losing the ticket or an
// ambiguous network result leaves the full charge in the permanent counter.
const settleScript = `
local spent = tonumber(redis.call('HGET', KEYS[1], 'spent'))
if not spent or redis.call('HEXISTS', KEYS[1], 'halt') == 1 then return 'CLOSED' end
if redis.call('GET', KEYS[2]) ~= ARGV[1] then return 'CLOSED' end
local amount, cost = tonumber(ARGV[1]), tonumber(ARGV[2])
redis.call('DEL', KEYS[2])
if not cost or cost < 0 or cost > amount or spent < amount then
  redis.call('HSET', KEYS[1], 'halt', '1', 'spent', ARGV[3])
  return 'CLOSED'
end
redis.call('HINCRBY', KEYS[1], 'spent', cost - amount)
return 'SETTLED'
`

export function redisLedger(env, send = fetch) {
  const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim()
  const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim()
  if (!token || !/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url))
    throw Error('Redis configuration missing')
  const ticket = prefix + 'hold:' + crypto.randomUUID()
  async function execute(script, keys, args) {
    const response = await send(url, {
      method: 'POST',
      redirect: 'error',
      cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', script, keys.length, ...keys, ...args]),
      signal: AbortSignal.timeout(2500),
    })
    if (!response.ok) throw Error('Redis unavailable')
    const data = await response.json()
    if (data.error || typeof data.result !== 'string') throw Error('Redis command failed')
    return data.result
  }
  return {
    async spent() {
      const value = await execute(readScript, [budgetKey], [])
      return /^\d+$/.test(value) ? Number(value) : null
    },
    async reserve(amount) {
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > LIMIT) return 'BUDGET'
      const status = await execute(reserveScript, [budgetKey, ticket], [amount, LIMIT])
      if (status === 'RESERVED') return null
      return status === 'BUDGET' ? status : 'CONFIG'
    },
    async settle(amount, cost) {
      const status = await execute(settleScript, [budgetKey, ticket], [amount, cost, LIMIT])
      if (status !== 'SETTLED') throw Error('Settlement closed')
    },
  }
}
