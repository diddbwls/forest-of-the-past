// Preserve the existing Wrangler development store. Never used by Vercel.
import { LIMIT, DAILY_CALLS, MINUTE_CALLS } from './budget.mjs'

function reserve(storage, client, amount) {
  const now = Date.now()
  const minute = Math.floor(now / 60_000),
    day = Math.floor(now / 86_400_000)
  return storage.transactionSync(() => {
    const kv = storage.kv
    const used = kv.get('spent') ?? 0
    if (
      kv.get('halt') ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !Number.isSafeInteger(used) ||
      used < 0 ||
      used + amount > LIMIT
    )
      return 'BUDGET'
    const last = kv.get('minute')
    const calls = last?.minute === minute ? last.calls : 0
    if (calls >= MINUTE_CALLS) return 'BUSY'
    const byIP = kv.get('visitors')
    const visitors = byIP?.day === day ? byIP.visitors : {}
    const count = visitors[client] ?? 0
    if (count >= DAILY_CALLS) return 'RATE_LIMIT'
    visitors[client] = count + 1
    kv.put('visitors', { day, visitors })
    kv.put('minute', { minute, calls: calls + 1 })
    kv.put('spent', used + amount)
    return null
  })
}

export function localLedger(storage) {
  return {
    async reserve(client, amount) {
      const block = reserve(storage, client, amount)
      if (!block) await storage.sync()
      return block
    },
    settle(amount, cost) {
      storage.transactionSync(() => {
        const total = storage.kv.get('spent')
        if (cost === 'halt' || !Number.isSafeInteger(total) || total < amount) {
          storage.kv.put('spent', LIMIT)
          storage.kv.put('halt', true)
        } else if (!storage.kv.get('halt')) {
          storage.kv.put('spent', total - amount + cost)
        }
      })
    },
  }
}
