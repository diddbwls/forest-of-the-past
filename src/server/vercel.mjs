import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isIP } from 'node:net'
import { route, counsel, failure } from './chat.mjs'
import { redisLedger } from './redis.mjs'

let profiles
async function personas() {
  if (profiles) return profiles
  const dir = join(process.cwd(), 'data', 'persona')
  const files = (await readdir(dir)).filter((name) => name.endsWith('.json'))
  const rows = await Promise.all(
    files.map(async (file) => JSON.parse(await readFile(join(dir, file), 'utf8'))),
  )
  profiles = rows.flat()
  return profiles
}

export async function handle(request, env, send = fetch) {
  try {
    const key = env.VERCEL_ENV === 'production' ? env.OPENAI_API_KEY?.trim() : undefined
    const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()
    return await route(request, {
      OPENAI_API_KEY: key,
      personas,
      ip,
      dispatch: ({ client, persona, messages }) => {
        if (!ip || !isIP(ip)) return failure('CONFIG')
        return counsel(redisLedger(env, send), key, client, persona, messages, send)
      },
    })
  } catch {
    // Never expose tokens, upstream errors or conversation text.
    return failure('CONFIG')
  }
}

export default {
  fetch(request) {
    return handle(request, process.env)
  },
}
