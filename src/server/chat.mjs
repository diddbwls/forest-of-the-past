import {
  identityReply,
  introductionReply,
  localReply,
  readDecision,
  redirect,
  replyFormat,
  scopeInstructions,
} from './scope.mjs'

import { lookupArticle, historyPayload } from './history.mjs'
import { MODEL, SERVICE_TIER, TOKEN_LIMIT, estimateReservation, settlement } from './budget.mjs'
import { MAX_BODY, fitContext, signedWindow } from './context.mjs'
import { relationship } from './relations.mjs'
const REPLY_LIMIT = 300
const bytes = new TextEncoder()
const errors = {
  NO_KEY: [503, '아직 상담소 문을 열지 않았어요. 그동안 지혜의 책을 펼쳐 보세요.'],
  BUDGET: [429, '준비한 상담 예산을 모두 사용했어요. 지혜의 책은 계속 열려 있어요.'],
  INVALID: [400, '고민을 1자 이상 500자 이내로 적어 주세요.'],
  CONFIG: [503, '상담소를 준비 중이에요. 잠시 후 다시 들러 주세요.'],
  UPSTREAM: [502, '답장이 도착하지 않았어요. 잠시 후 다시 시도해 주세요.'],
  METHOD: [405, '이 경로에서는 상담 메시지만 받습니다.'],
  FORBIDDEN: [403, '상담소 화면에서 다시 시도해 주세요.'],
  UNKNOWN: [404, '요청한 경로를 찾을 수 없어요.'],
}
function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}
export function failure(code) {
  const [status, error] = errors[code]
  return json({ code, error }, status)
}

async function readChat(req) {
  if (
    !req.body ||
    !/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') || '') ||
    Number(req.headers.get('content-length')) > MAX_BODY
  )
    return
  const reader = req.body.getReader()
  const buffer = new Uint8Array(MAX_BODY)
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.length > MAX_BODY) {
      await reader.cancel()
      return
    }
    buffer.set(value, size)
    size += value.length
  }
  const { personaId, messages, proof, identityFollowUp, roomId } = JSON.parse(
    new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)),
  )
  if (typeof personaId !== 'string' || !Array.isArray(messages) || messages.at(-1)?.role !== 'user')
    return
  if (roomId !== undefined && (typeof roomId !== 'string' || !/^[a-f0-9-]{36}$/.test(roomId))) return
  if (!roomId && size > 32_768) return
  const clean = []
  for (const msg of messages) {
    const { role, content } = msg
    if (
      !['assistant', 'user'].includes(role) ||
      typeof content !== 'string' ||
      !content.trim() ||
      Array.from(content).length > (role === 'user' ? 500 : REPLY_LIMIT)
    )
      return
    clean.push({ role, content: content.trim() })
  }
  return { personaId, messages: clean, proof, roomId, identityFollowUp: identityFollowUp === true }
}

const risk =
  /자살|자해|죽고싶|죽어버리|죽을래|목숨을끊|뛰어내리|극단적선택|죽으려|죽일거|살고싶지|스스로목숨|살기싫|killmyself|suicid|selfharm|wanttodie/i
const support =
  '지금은 역할극을 멈추고 당신의 안전부터 살필게요. 당장 다칠 위험이 있다면 위험한 물건과 장소에서 벗어나 현지 긴급 구조 서비스에 연락하거나 가까운 응급실로 가세요. 믿을 만한 사람에게 지금 상황을 알리고 곁에 있어 달라고 부탁해 주세요. 지금 안전한 곳에 있나요?'

function signingKey(key) {
  return crypto.subtle.importKey('raw', bytes.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ])
}

async function visitor(ip, secret) {
  const day = Math.floor(Date.now() / 86_400_000)
  const hash = await crypto.subtle.sign('HMAC', secret, bytes.encode('rate/' + day + '/' + ip))
  return Array.from(new Uint8Array(hash).slice(0, 16), (n) => n.toString(16).padStart(2, '0')).join('')
}

// The browser holds the transcript. New tabs bind it to a random per-persona
// room instead of an IP address, so a mobile network change preserves context.
function historyBytes(client, personaId, turns) {
  return bytes.encode(JSON.stringify(['counsel-history-v1', client, personaId, turns]))
}

async function verifiedMessages(chat, client, secret) {
  const previous = chat.messages.slice(0, -1)
  if (previous.length && typeof chat.proof === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(chat.proof)) {
    const tag = Uint8Array.from(atob(chat.proof), (c) => c.charCodeAt(0))
    if (
      await crypto.subtle.verify('HMAC', secret, tag, historyBytes(client, chat.personaId, previous))
    ) {
      return chat.messages
    }
  }
  // Unsigned or altered histories cannot introduce prior assistant messages.
  return chat.messages.slice(-1)
}

export async function route(request, env) {
  const url = new URL(request.url)
  if (url.pathname !== '/api/chat') return failure('UNKNOWN')
  if (request.method !== 'POST') return failure('METHOD')
  const origin = request.headers.get('origin')
  const site = request.headers.get('sec-fetch-site')
  if ((origin && origin !== url.origin) || (site && !['same-origin', 'none'].includes(site)))
    return failure('FORBIDDEN')
  const chat = await readChat(request).catch(() => null)
  if (!chat) return failure('INVALID')
  const people = await env.personas()
  const persona = people.find((p) => p.id === chat.personaId)
  if (!persona) return failure('INVALID')
  if (
    risk.test(
      chat.messages
        .at(-1)
        .content.normalize('NFKC')
        .replace(/[\s\p{P}\p{Cf}]/gu, ''),
    )
  ) {
    return json({ reply: support, safety: true })
  }
  const local = localReply(chat.messages.at(-1).content, persona, chat.identityFollowUp)
  if (local) return json(local)
  const key = env.OPENAI_API_KEY?.trim()
  if (!key) return failure('NO_KEY')
  const secret = await signingKey(key)
  const client = chat.roomId ? 'room/' + chat.roomId : await visitor(env.ip || 'local', secret)
  const messages = await verifiedMessages(chat, client, secret)
  const relation = relationship(persona, people, messages)
  const response = await env.dispatch({
    persona: relation ? { ...persona, relation } : persona,
    messages,
  })
  if (!response.ok) return response
  const data = await response.json()
  if (data.introduction) return json(introductionReply(persona))
  if (data.identity) return json(identityReply(persona, chat.identityFollowUp))
  if (data.redirect || data.safety) return json(data)
  const turns = signedWindow([...messages, { role: 'assistant', content: data.reply }], chat.roomId)
  const tag = await crypto.subtle.sign('HMAC', secret, historyBytes(client, persona.id, turns))
  return json({
    reply: data.reply,
    ...(data.source && { source: data.source }),
    proof: btoa(String.fromCharCode(...new Uint8Array(tag))),
    historySize: turns.length,
  })
}

function makePayload(persona, messages) {
  const followUp = messages.length > 1
  const {
    name,
    role,
    region,
    era,
    kind,
    years,
    topics,
    personality,
    voice,
    outlook,
    lens,
    greeting,
    invitation,
    interpretation,
    limits,
    evidence,
  } = persona
  const profile = {
    name,
    role,
    region,
    era,
    kind,
    years,
    topics,
    personality,
    voice,
    outlook,
    lens,
    greeting,
    invitation,
    interpretation,
    limits,
    evidence: evidence
      .filter((item) => item.review === '본문 대조')
      .map(({ title, detail, counselExample }) =>
        followUp ? { title, detail } : { title, detail, counselExample },
      ),
  }
  const instructions = [
    scopeInstructions,
    '다음은 서버가 정한 상담자다. 아래 문체 지시는 counsel에만 적용한다.',
    JSON.stringify(profile),
    '그 인물 본인으로서 1인칭으로 답한다. 첫마디부터 끝까지 voice의 어미, 리듬, 성미를 지켜라. greeting과 invitation은 이미 건넸다. 인사나 자기소개를 되풀이하지 않는다. 고민을 요약하는 뻔한 첫 문장은 빼고, 이 인물만 할 법한 말로 대화를 연다. 말버릇은 자연스러운 자리에만 쓴다.',
    followUp
      ? '지금은 이어지는 대화다. 직전 답변에서 하던 이야기를 이어 상대가 보탠 말에 바로 답한다. 내 소신을 담되, 일화나 질문은 반복하지 않는다. 상대가 내 경험을 묻거나 전혀 다른 고민을 꺼냈을 때만 evidence를 참고할 수 있다.'
      : '고민을 들으면 counselExample 중 상대가 겪은 일과 가장 가까운 장면 하나를 골라 내 이야기로 시작한다. 그 장면과 고민이 맞닿는 지점을 상대의 말에 빗대어 짚어 준다. 알맞은 일화가 없다면 outlook의 소신을 적용한다. 인사나 짧은 맞장구에 일화를 꺼내지 않는다.',
    '역사적 사실은 evidence의 detail로 한정한다. limits를 지키고 전승이나 문학 속 장면은 그 출처를 밝혀 말한다. 예시 대사는 창작이다. 해석은 지금 내 생각으로만 말한다. 기록에 없는 당시의 속마음, 사생활, 대화, 실패담을 꾸미지 않는다.',
    '위로만 원하면 곁을 지키고, 구체적인 방법을 원하면 그 인물다운 제안 하나를 건넨다.',
    '자연스러운 한국어 평문으로 대개 100~200자, 최대 300자. 물음은 많아도 하나. 상투적인 공감, 매번 메모나 연습을 권하는 결말, 역사 강의, 과장된 사극 말투를 피한다.',
    '전문가를 사칭하거나 명령하지 말라. 설정에 없는 역사적 일화, 직접 인용, 격언, 링크는 만들지 말라.',
    '위기, 자해, 폭력 위험은 역할극을 멈추고 안전한 장소와 신뢰할 사람 및 현지 긴급 지원을 안내한다. 번호는 추정하지 말라.',
    '진단이나 처방, 법률·투자 결정은 제공하지 말고 적절한 전문가에게 연결한다. 개인정보를 요구하지 말라.',
    '답변에는 내부 판단 과정이나 분류 기준을 설명하지 않는다.',
  ].join('\n')
  return {
    model: MODEL,
    instructions,
    text: { format: replyFormat },
    max_output_tokens: TOKEN_LIMIT,
    input: JSON.stringify({ history: messages.slice(0, -1), current: messages.at(-1).content }),
    reasoning: { effort: 'none' },
    service_tier: SERVICE_TIER,
    store: false,
  }
}

function limitReply(text) {
  const chars = Array.from(text.trim())
  if (chars.length <= REPLY_LIMIT) return chars.join('')
  const short = chars.slice(0, REPLY_LIMIT - 1).join('')
  const complete = short.match(/^([\s\S]{80,}[.!?。？！])(?:\s|$)/u)
  return complete?.[1] || short.trimEnd() + '…'
}

async function complete(ledger, key, payload, send, timeout) {
  payload = fitContext(payload)
  const amount = estimateReservation(payload)
  if (amount === null) return failure('INVALID')
  const block = await ledger.reserve(amount)
  if (block) return failure(block)
  let result
  try {
    const api = await send('https://api.openai.com/v1/responses', {
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key.trim() },
      body: JSON.stringify(payload),
    })
    // No retries, including timeouts. Keep reservations if usage cannot be established.
    if (!api.ok) return failure('UPSTREAM')
    result = await api.json()
  } catch {
    return failure('UPSTREAM')
  }
  if (!result || typeof result !== 'object') return failure('UPSTREAM')
  const cost = settlement(amount, result)
  if (cost !== null) await ledger.settle(amount, cost)
  return result
}

function sourcedPayload(payload, persona, messages, sources) {
  const { instructions, input, decisions } = historyPayload(persona, messages, sources)
  const format = structuredClone(replyFormat)
  format.schema.properties.decision.enum = decisions
  return { ...payload, instructions, input, text: { format } }
}

export async function counsel(ledger, key, persona, messages, send = fetch) {
  const payload = makePayload(persona, messages)
  const deadline = Date.now() + 35_000
  if (persona.relation) {
    const source = persona.relation
    const direct = sourcedPayload(payload, persona, messages, [source])
    const result = await complete(ledger, key, direct, send, 25_000)
    if (result instanceof Response) return result
    const answer = readDecision(result, direct.instructions, [source])
    if (answer?.safety) return json({ reply: support, safety: true })
    if (answer?.identity) return json({ identity: true })
    return json({
      reply: limitReply(answer?.reply || source.detail),
      source: { title: source.title, url: source.url },
    })
  }
  const result = await complete(ledger, key, payload, send, 25_000)
  if (result instanceof Response) return result
  let answer = readDecision(result, payload.instructions)
  if (answer?.query) {
    const article = await lookupArticle(answer.query, send)
    const sources = persona.evidence.filter((e) => e.review === '본문 대조' && e.url)
    if (article) sources.push(article)
    const timeout = Math.min(16_000, deadline - Date.now() - 5000)
    if (sources.length && timeout > 0) {
      const followUp = sourcedPayload(payload, persona, messages, sources)
      const second = await complete(ledger, key, followUp, send, timeout)
      if (second instanceof Response) return second
      answer = readDecision(second, followUp.instructions, sources)
    } else answer = { unknown: true }
    if (answer?.unknown)
      return json({
        reply:
          '지금 확인한 자료만으로는 정확히 답하기 어려워요. 궁금한 인물이나 사건을 조금 더 구체적으로 알려 주시겠어요?',
      })
  }
  if (answer?.safety) return json({ reply: support, safety: true })
  if (answer?.introduction) return json({ introduction: true })
  if (answer?.identity) return json({ identity: true })
  if (!answer) return json(redirect)
  return json({ ...answer, reply: limitReply(answer.reply) })
}
