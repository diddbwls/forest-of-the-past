// Nanodollars (integers). Standard pricing including a cache-write margin.
// See README before changing the model, endpoint, tools, or pricing.
export const MODEL = 'gpt-6-luna'
const INPUT = 150,
  OUTPUT = 600
export const TOKEN_LIMIT = 300
export const SERVICE_TIER = 'default'
export const LIMIT = 2_000_000_000

const bytes = new TextEncoder()
export function estimateReservation(payload) {
  // UTF-8 bytes are a deliberately conservative token estimate for plain text.
  const maxInput =
    bytes.encode(payload.instructions + payload.input + JSON.stringify(payload.text)).length + 2048
  if (maxInput > 24_000) return null
  return maxInput * INPUT + payload.max_output_tokens * OUTPUT
}

export function reserve(storage, client, amount) {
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
    if (calls >= 30) return 'BUSY'
    const byIP = kv.get('visitors')
    const visitors = byIP?.day === day ? byIP.visitors : {}
    const count = visitors[client] ?? 0
    if (count >= 5) return 'RATE_LIMIT'
    visitors[client] = count + 1
    kv.put('visitors', { day, visitors })
    kv.put('minute', { minute, calls: calls + 1 })
    kv.put('spent', used + amount)
    return null
  })
}

export function settle(storage, amount, result) {
  const { input_tokens: input, output_tokens: output } = result.usage ?? {}
  const valid = Number.isSafeInteger(input) && Number.isSafeInteger(output) && input > 0 && output >= 0
  const mismatch =
    (result.model != null && result.model !== MODEL) ||
    (result.service_tier != null && result.service_tier !== SERVICE_TIER)
  // Incomplete usage keeps the entire reservation. Explicit changes in pricing still halt calls.
  if (!valid && !mismatch) return
  const cost = valid ? input * INPUT + output * OUTPUT : amount
  storage.transactionSync(() => {
    const total = storage.kv.get('spent')
    // Unknown tariff or invalid usage: stop further dispatch instead of silently undercharging.
    if (
      result.model !== MODEL ||
      result.service_tier !== SERVICE_TIER ||
      cost > amount ||
      !Number.isSafeInteger(total) ||
      total < amount
    ) {
      storage.kv.put('spent', LIMIT)
      storage.kv.put('halt', true)
    } else if (!storage.kv.get('halt')) {
      storage.kv.put('spent', total - amount + cost)
    }
  })
}
