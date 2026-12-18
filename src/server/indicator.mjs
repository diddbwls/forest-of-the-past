import { LIMIT } from './budget.mjs'
import { redisLedger } from './redis.mjs'

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }

// Return only the small number that is painted on the scene.
export function indicator(spent) {
  if (!Number.isSafeInteger(spent) || spent < 0 || spent > LIMIT)
    return new Response(null, { status: 204, headers })
  const value = ((LIMIT - spent) / 100_000_000_000).toFixed(6).slice(2)
  return new Response(value, { headers })
}

export async function readIndicator(request, env, send = fetch) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } })
  if (env.VERCEL_ENV !== 'production') return indicator()
  try {
    return indicator(await redisLedger(env, send).spent())
  } catch {
    return indicator()
  }
}

export default {
  fetch(request) {
    return readIndicator(request, process.env)
  },
}
