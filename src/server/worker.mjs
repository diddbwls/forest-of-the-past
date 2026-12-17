// Local development only. Production uses vercel.mjs and Redis.
import { localLedger } from './local-ledger.mjs'
import { DurableObject } from 'cloudflare:workers'
import { route, counsel, failure } from './chat.mjs'

export default {
  async fetch(request, env) {
    try {
      if (!new URL(request.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
      return await route(request, {
        OPENAI_API_KEY: env.OPENAI_API_KEY,
        ip: request.headers.get('cf-connecting-ip'),
        personas: async () => (await env.ASSETS.fetch('https://assets.local/data/personas.json')).json(),
        dispatch: (data) =>
          env.BUDGET.get(env.BUDGET.idFromName('global-lifetime')).fetch(
            'https://internal.local/counsel',
            {
              method: 'POST',
              body: JSON.stringify(data),
            },
          ),
      })
    } catch {
      return failure('CONFIG')
    }
  },
}

// Only Worker code can reach this binding. Every user shares the same instance.
// Reserve and reconcile in this instance so no public endpoint can issue refunds.
export class CounselBudget extends DurableObject {
  async fetch(request) {
    try {
      const { client, persona, messages } = await request.json()
      return await counsel(
        localLedger(this.ctx.storage),
        this.env.OPENAI_API_KEY,
        client,
        persona,
        messages,
      )
    } catch {
      return failure('CONFIG')
    }
  }
}
