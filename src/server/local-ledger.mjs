// Preserve the existing Wrangler development store. Never used by Vercel.
import { LIMIT } from './budget.mjs'

function reserve(storage, amount) {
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
    kv.put('spent', used + amount)
    return null
  })
}

export function localLedger(storage) {
  return {
    async reserve(amount) {
      const block = reserve(storage, amount)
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
