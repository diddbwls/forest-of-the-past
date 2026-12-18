import { $, btn, esc, frame, icon, link } from './ui.js'
import { refreshIndicator } from './indicator.js'
import { renderChat, reveal } from './dialogue.js'
import { portrait, atlas } from './atlas.js'

async function sendMessage(personaId, chat, messages, sent) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      personaId,
      messages,
      proof: chat.proof,
      roomId: chat.roomId,
      identityFollowUp: chat.identityFollowUp,
    }),
    signal: AbortSignal.timeout(41000),
  })
  const data = await response.json()
  if (!response.ok || !data.reply) {
    chat.error = data.error
    throw Error()
  }
  const answer = { role: 'assistant', content: data.reply }
  chat.messages.push({ ...answer, source: data.source })
  chat.identityFollowUp = !!data.identity
  // Display redirects but never send them (or the blocked text) back.
  if (data.proof && data.historySize) {
    chat.context = [...messages, answer].slice(-data.historySize)
    chat.proof = data.proof
  } else if (data.safety) {
    chat.context = []
    chat.proof = undefined
  }
  if (!data.safety) reveal(chat, data.reply, sent)
}

export function createCounselors(people, relations) {
  const chats = new Map()
  let active
  function person(id) {
    active = people.find((p) => p.id === id)
    chatView()
  }

  function evidence() {
    const p = active
    const records = p.evidence
      .map(
        (e) =>
          `<p><small>${esc(e.review || '확인 중')}</small> · ${esc(e.detail)}<br>${link(e.url, e.title)}</p>`,
      )
      .join('')
    frame(
      'guide',
      '인물과 기록',
      `
      <article>
        ${portrait(p)}
        <h3>${esc(p.name)}</h3>
        <p class="sub">${[p.era, p.role, p.kind].map(esc).join(' · ')}</p>
        <p>${esc(p.dating)}</p>
        <h4>기록에 남은 이야기</h4>
        ${records}
        <h4>성격과 말투 · 창작 설정</h4>
        <p><strong>${esc(p.personality)}</strong></p>
        <p>“${esc(p.greeting)}”<br>“${esc(p.invitation)}”</p>
        <p>문헌에서 착안해 만든 상담자예요. 실제 성격과 발언은 알 수 없어요.</p>
        <p><strong>${esc(p.lens)}</strong><br>${esc(p.interpretation)}</p>
        <p>${esc(p.limits)}</p>
        ${btn('chat', '대화로 돌아가기', 'solid')}
      </article>`,
      'chat',
    )
  }

  function transcript(chat) {
    if (!$('#sheet.chat[open]') || chat !== chats.get(active.id)) return
    renderChat({ chat, greeting: active.greeting, invitation: active.invitation })
  }
  function chatView() {
    const p = active
    if (!chats.has(p.id)) {
      const first = { roomId: crypto.randomUUID?.(), messages: [], context: [], draft: '' }
      reveal(first, p.greeting, performance.now(), p.invitation)
      chats.set(p.id, first)
    }
    const chat = chats.get(p.id)
    frame(
      'chat',
      '고민상담소',
      `
      <div id="log" role="log" aria-label="대화"></div>
      <form>
        <div class="compose">
          <textarea aria-label="고민" placeholder="어떤 고민이 있나요?" rows="1" maxlength="500"></textarea>
          <small id="count"></small>
          <button id="sendBtn" aria-label="보내기">${icon('send')}</button>
        </div>
      </form>`,
      'people',
      `<div class="profile">
        ${portrait(p)}
        <div class="profile-name">
          <h2 id="title" tabindex="-1" aria-label="고민상담소 · ${esc(p.name)}">${esc(p.name)}</h2>
          <small>${esc(p.era)}<span> · ${esc(p.kind)}</span></small>
        </div>
        ${btn('evidence', '인물과 기록')}
      </div>`,
    )
    const input = $('textarea'),
      form = $('form')
    input.value = chat.draft
    input.onkeydown = (e) => {
      if (
        e.key === 'Enter' &&
        !e.isComposing &&
        !e.shiftKey &&
        !matchMedia('(pointer:coarse)').matches
      ) {
        e.preventDefault()
        form.requestSubmit()
      }
    }
    transcript(chat)
    form.onsubmit = async (e) => {
      e.preventDefault()
      if (!input.value.trim() || chat.loading || chat.animation) return
      const sent = performance.now()
      const content = input.value.trim()
      chat.loading = true
      chat.error = ''
      chat.draft = input.value = ''
      const question = { role: 'user', content }
      const messages = [...chat.context, question]
      chat.messages.push(question)
      transcript(chat)
      try {
        await sendMessage(p.id, chat, messages, sent)
      } catch {
        chat.messages.pop()
        chat.error ||= '답장을 받지 못했어요. 연결을 확인한 뒤 다시 보내 주세요.'
        chat.draft = content
      } finally {
        chat.loading = false
        refreshIndicator()
        if (active === p && $('#sheet.chat[open]')) {
          $('textarea').value = chat.draft
          transcript(chat)
          if (!matchMedia('(pointer:coarse)').matches) $('textarea').focus()
        }
      }
    }
  }

  return { people: () => atlas(people, relations), person, chat: chatView, evidence }
}
