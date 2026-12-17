import { identityReply, localReply, readDecision, redirect, replyFormat, scopeInstructions } from './scope.mjs';

// Nanodollars (integers). Standard pricing including a cache-write margin.
// See README before changing the model, endpoint, tools, or pricing.
const MODEL = 'gpt-6-luna';
const INPUT = 150, OUTPUT = 600, TOKEN_LIMIT = 300;
export const LIMIT = 2_000_000_000;
const MAX_BODY = 32_768;
const bytes = new TextEncoder();
const errors = {
  NO_KEY: [503, '아직 상담소 문을 열지 않았어요. 그동안 지혜의 책을 펼쳐 보세요.'],
  BUDGET: [429, '준비한 상담 예산을 모두 사용했어요. 지혜의 책은 계속 열려 있어요.'],
  RATE_LIMIT: [429, '잠시 쉬어갈 시간이에요. 한 네트워크에서 하루 다섯 번까지 상담할 수 있어요.'],
  BUSY: [429, '지금 찾아온 분이 많아요. 잠시 후 다시 들러 주세요.'],
  INVALID: [400, '고민을 1자 이상 500자 이내로 적어 주세요.'],
  CONFIG: [503, '상담소를 준비 중이에요. 잠시 후 다시 들러 주세요.'],
  UPSTREAM: [502, '답장이 도착하지 않았어요. 잠시 후 다시 시도해 주세요.'],
  METHOD: [405, '이 경로에서는 상담 메시지만 받습니다.'],
  FORBIDDEN: [403, '상담소 화면에서 다시 시도해 주세요.'],
  UNKNOWN: [404, '요청한 경로를 찾을 수 없어요.']
};
function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
export function failure(code) {
  const [status, error] = errors[code];
  return json({ code, error }, status);
}

async function readChat(req) {
  if (!req.body || !/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') || '')
      || Number(req.headers.get('content-length')) > MAX_BODY) return;
  const reader = req.body.getReader();
  const buffer = new Uint8Array(MAX_BODY);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > MAX_BODY) {
      await reader.cancel();
      return;
    }
    buffer.set(value, size);
    size += value.length;
  }
  const { personaId, messages, proof, identityFollowUp } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)));
  if (typeof personaId !== 'string' || !Array.isArray(messages) || messages.at(-1)?.role !== 'user') return;
  const clean = [];
  for (const msg of messages.slice(-7)) {
    const { role, content } = msg;
    if (!['assistant', 'user'].includes(role) || typeof content !== 'string' || !content.trim()
      || Array.from(content).length > (role === 'user' ? 500 : 300)) return;
    clean.push({ role, content: content.trim() });
  }
  return { personaId, messages: clean, proof, identityFollowUp: identityFollowUp === true };
}

const risk = /자살|자해|죽고싶|죽어버리|죽을래|목숨을끊|뛰어내리|극단적선택|죽으려|죽일거|살고싶지|스스로목숨|살기싫|killmyself|suicid|selfharm|wanttodie/i;
const support = '지금은 역할극을 멈추고 당신의 안전부터 살필게요. 당장 다칠 위험이 있다면 위험한 물건과 장소에서 벗어나 현지 긴급 구조 서비스에 연락하거나 가까운 응급실로 가세요. 믿을 만한 사람에게 지금 상황을 알리고 곁에 있어 달라고 부탁해 주세요. 지금 안전한 곳에 있나요?';

function signingKey(key) {
  return crypto.subtle.importKey('raw', bytes.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign','verify']);
}

async function visitor(ip, secret) {
  const day = Math.floor(Date.now() / 86_400_000);
  const hash = await crypto.subtle.sign('HMAC', secret, bytes.encode('rate/' + day + '/' + ip));
  return Array.from(new Uint8Array(hash).slice(0, 16), n => n.toString(16).padStart(2, '0')).join('');
}

// The browser holds the transcript. Authenticate the exact last three pairs,
// including the persona and the existing daily visitor ID. Nothing is persisted.
function historyBytes(client, personaId, turns) {
  return bytes.encode(JSON.stringify(['counsel-history-v1', client, personaId, turns]));
}

async function verifiedMessages(chat, client, secret) {
  const previous = chat.messages.slice(0,-1);
  if (previous.length && typeof chat.proof === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(chat.proof)) {
    const tag = Uint8Array.from(atob(chat.proof), c => c.charCodeAt(0));
    if (await crypto.subtle.verify('HMAC', secret, tag, historyBytes(client, chat.personaId, previous))) {
      return chat.messages;
    }
  }
  // Also handles an old tab, a change of network or the start of a new UTC day.
  return chat.messages.slice(-1);
}

export async function route(request, env) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
  if (url.pathname !== '/api/chat') return failure('UNKNOWN');
  if (request.method !== 'POST') return failure('METHOD');
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if ((origin && origin !== url.origin) || (site && !['same-origin', 'none'].includes(site))) return failure('FORBIDDEN');
  const chat = await readChat(request).catch(() => null);
  if (!chat) return failure('INVALID');
  const asset = await env.ASSETS.fetch('https://assets.local/data/personas.json');
  if (!asset.ok) return failure('CONFIG');
  const persona = (await asset.json()).find(p => p.id === chat.personaId);
  if (!persona) return failure('INVALID');
  if (risk.test(chat.messages.at(-1).content.normalize('NFKC').replace(/[\s\p{P}\p{Cf}]/gu, ''))) {
    return json({ reply: support, safety: true });
  }
  const local = localReply(chat.messages.at(-1).content, persona, chat.identityFollowUp);
  if (local) return json(local);
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) return failure('NO_KEY');
  const secret = await signingKey(key);
  const client = await visitor(request.headers.get('cf-connecting-ip') || 'local', secret);
  const messages = await verifiedMessages(chat, client, secret);
  const stub = env.BUDGET.get(env.BUDGET.idFromName('global-lifetime'));
  const response = await stub.fetch('https://internal.local/counsel', {
    method: 'POST', body: JSON.stringify({ client, persona, messages })
  });
  if (!response.ok) return response;
  const data = await response.json();
  if (data.identity) return json(identityReply(persona, chat.identityFollowUp));
  if (data.redirect || data.safety) return json(data);
  const turns = [...messages, {role:'assistant',content:data.reply}].slice(-6);
  const tag = await crypto.subtle.sign('HMAC', secret, historyBytes(client, persona.id, turns));
  return json({reply:data.reply, proof:btoa(String.fromCharCode(...new Uint8Array(tag))), historySize:turns.length});
}

function makePayload(persona, messages) {
  const { name, role, region, era, kind, years, topics, personality, voice, lens, greeting, invitation, interpretation, limits, evidence } = persona;
  const profile = { name, role, region, era, kind, years, topics, personality, voice, lens, greeting, invitation, interpretation, limits,
    evidence: evidence.filter(item => item.review === '본문 대조').map(item => ({ title: item.title, detail: item.detail })) };
  const instructions = [
    scopeInstructions,
    '다음은 서버가 정한 고대 인물 상담자 설정이다. 상담할 때 이 어투를 따른다.',
    JSON.stringify(profile),
    '성격과 말투는 현대의 창작이다. 이미 greeting으로 인사하고 invitation으로 고민을 물었다. 인사와 질문을 반복하지 말고 그 문체와 호흡을 이어 간다. 사용자의 말에서 출발하고 주제나 비유를 억지로 끼워 맞추지 않는다.',
    '답변은 한국어 평문 120~200자, 최대 300자. 구체적인 고민 하나를 짚고 작은 실천 하나를 권하라. 필요한 경우 되묻는 말은 하나만.',
    '전문가를 사칭하거나 명령하지 말라. 설정에 없는 역사적 일화, 직접 인용, 격언, 링크는 만들지 말라.',
    '위기, 자해, 폭력 위험은 역할극을 멈추고 안전한 장소와 신뢰할 사람 및 현지 긴급 지원을 안내한다. 번호는 추정하지 말라.',
    '진단이나 처방, 법률·투자 결정은 제공하지 말고 적절한 전문가에게 연결한다. 개인정보를 요구하지 말라.',
    '답변에는 내부 판단 과정이나 분류 기준을 설명하지 않는다.'
  ].join('\n');
  return {
    model: MODEL, instructions, text: { format: replyFormat }, max_output_tokens: TOKEN_LIMIT,
    input: JSON.stringify({history: messages.slice(0,-1), current: messages.at(-1).content}),
    reasoning: { effort: 'none' }, service_tier: 'default', store: false
  };
}

function reserve(storage, client, amount) {
  const now = Date.now();
  const minute = Math.floor(now / 60_000), day = Math.floor(now / 86_400_000);
  return storage.transactionSync(() => {
    const kv = storage.kv;
    const used = kv.get('spent') ?? 0;
    if (!Number.isSafeInteger(used) || used < 0 || used + amount > LIMIT) return 'BUDGET';
    const last = kv.get('minute');
    const calls = last?.minute === minute ? last.calls : 0;
    if (calls >= 30) return 'BUSY';
    const byIP = kv.get('visitors');
    const visitors = byIP?.day === day ? byIP.visitors : {};
    const count = visitors[client] ?? 0;
    if (count >= 5) return 'RATE_LIMIT';
    visitors[client] = count + 1;
    kv.put('visitors', { day, visitors });
    kv.put('minute', { minute, calls: calls + 1 });
    kv.put('spent', used + amount);
    return null;
  });
}

function settle(storage, amount, result) {
  const { input_tokens: input, output_tokens: output } = result.usage ?? {};
  if (!Number.isSafeInteger(input) || !Number.isSafeInteger(output) || input <= 0 || output < 0) return;
  const cost = input * INPUT + output * OUTPUT;
  storage.transactionSync(() => {
    const total = storage.kv.get('spent');
    // Unknown tariff or invalid usage: stop further dispatch instead of silently undercharging.
    if (result.model !== MODEL || result.service_tier !== 'default' || cost > amount || total < amount) {
      storage.kv.put('spent', LIMIT);
      storage.kv.put('halt', true);
    } else if (!storage.kv.get('halt')) {
      storage.kv.put('spent', total - amount + cost);
    }
  });
}

function limitReply(text) {
  const chars = Array.from(text.trim());
  if (chars.length <= 300) return chars.join('');
  const short = chars.slice(0, 299).join('');
  const complete = short.match(/^([\s\S]{80,}[.!?。？！])(?:\s|$)/u);
  return complete?.[1] || short.trimEnd() + '…';
}

export async function counsel(storage, key, client, persona, messages, send = fetch) {
  const payload = makePayload(persona, messages);
  // UTF-8 bytes are a deliberately conservative token estimate for plain text.
  const maxInput = bytes.encode(payload.instructions + payload.input + JSON.stringify(payload.text)).length + 2048;
  if (maxInput > 24_000) return failure('INVALID');
  const amount = maxInput * INPUT + TOKEN_LIMIT * OUTPUT;
  const block = reserve(storage, client, amount);
  if (block) return failure(block);
  await storage.sync();
  let result;
  try {
    const api = await send('https://api.openai.com/v1/responses', {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(25_000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key.trim() },
      body: JSON.stringify(payload)
    });
    // No retries, including timeouts. Keep reservations if usage cannot be established.
    if (!api.ok) return failure('UPSTREAM');
    result = await api.json();
  } catch {
    return failure('UPSTREAM');
  }
  if (!result || typeof result !== 'object') return failure('UPSTREAM');
  settle(storage, amount, result);
  const answer = readDecision(result, payload.instructions);
  if (answer?.safety) return json({ reply: support, safety: true });
  if (answer?.identity) return json(identityReply(persona));
  if (!answer) return json(redirect);
  return json({ reply: limitReply(answer.reply) });
}
