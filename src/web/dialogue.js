import { $, btn, esc, link } from './ui.js'

// The transcript remains in memory. An unfinished animation belongs to one
// conversation, never to a DOM node reused by the next counselor.
const reduce = matchMedia('(prefers-reduced-motion:reduce)')
const segmenter =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null
const dots =
  '<div class="typing" role="status" aria-label="답장을 쓰고 있어요"><i></i><i></i><i></i></div>'
export function reveal(chat, text, start = performance.now(), next = null) {
  if (reduce.matches) return
  const letters = segmenter ? Array.from(segmenter.segment(text), (g) => g.segment) : Array.from(text)
  chat.animation = {
    letters,
    next,
    begin: Math.max(start + 880, performance.now()),
    pace: Math.min(42, 6200 / letters.length),
  }
}
export function renderChat(view) {
  const { chat, greeting, invitation } = view
  const log = $('#log')
  const input = $('textarea')
  const send = $('#sendBtn')
  const anim = chat.animation
  const entries = [{ role: 'greeting', content: greeting }]
  if (!anim?.next) entries.push({ role: 'invitation', content: invitation })
  entries.push(...chat.messages)
  const last = anim ? entries.pop() : null
  function citation(m) {
    if (!m.source?.url?.startsWith('https://')) return ''
    return '<span class="chat-source">' + link(m.source.url, m.source.title) + '</span>'
  }
  const line = (m) => '<div class="line ' + m.role + '">' + esc(m.content) + citation(m) + '</div>'
  log.innerHTML =
    entries.map(line).join('') +
    (chat.loading || anim ? dots : '') +
    (chat.error
      ? '<div class="fail" role="alert">' +
        esc(chat.error) +
        ' ' +
        btn('book', '지혜의 책 열기') +
        '</div>'
      : '')
  log.scrollTop = log.scrollHeight
  function update() {
    send.disabled = chat.loading || !!chat.animation || !input.value.trim()
    $('#count').textContent = input.value.length + ' / 500'
  }
  input.disabled = !!chat.loading
  input.oninput = () => {
    chat.draft = input.value
    update()
  }
  update()
  if (!anim) return
  const node = log.lastElementChild
  let written = 0
  function tick() {
    if (!node.isConnected || chat.animation !== anim || !log.closest('dialog[open]')) return
    const { begin, letters, pace } = anim
    const n = reduce.matches
      ? letters.length
      : Math.min(letters.length, Math.floor((performance.now() - begin) / pace) + 1)
    if (n > written) {
      const follow = log.scrollHeight - log.clientHeight - log.scrollTop < 42
      if (!written) {
        node.className = 'line ' + last.role
        node.removeAttribute('role')
        node.removeAttribute('aria-label')
        node.setAttribute('aria-live', 'off')
        node.setAttribute('aria-label', last.content)
      }
      node.textContent = letters.slice(0, n).join('')
      if (n === letters.length && last.source) {
        node.removeAttribute('aria-label')
        node.insertAdjacentHTML('beforeend', citation(last))
      }
      written = n
      if (follow) log.scrollTop = log.scrollHeight
    }
    if (n < letters.length) requestAnimationFrame(tick)
    else {
      chat.animation = null
      if (anim.next) {
        reveal(chat, anim.next, performance.now() - 300)
        renderChat(view)
      } else update()
    }
  }
  tick()
}
