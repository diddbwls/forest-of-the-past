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
// Folding is a viewing preference, not part of the signed transcript.
const expanded = new WeakSet()
function foldLongLine(node, message) {
  const words = node.querySelector('.words')
  if (words.scrollHeight <= parseFloat(getComputedStyle(words).lineHeight) * 6 + 1) return
  const button = document.createElement('button')
  button.className = 'expand'
  function paint() {
    const open = expanded.has(message)
    words.classList.toggle('folded', !open)
    button.setAttribute('aria-expanded', String(open))
    button.textContent = open ? '접기' : '더 보기'
  }
  button.onclick = () => {
    if (expanded.has(message)) expanded.delete(message)
    else expanded.add(message)
    paint()
    node.scrollIntoView({ block: 'nearest' })
  }
  paint()
  words.after(button)
  return button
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
  const line = (m) =>
    '<div class="line ' +
    m.role +
    '"><span class="words">' +
    esc(m.content) +
    '</span>' +
    citation(m) +
    '</div>'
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
  log.querySelectorAll('.line').forEach((node, i) => foldLongLine(node, entries[i]))
  function update() {
    send.disabled = chat.loading || !!chat.animation || !input.value.trim()
    $('#count').textContent = input.value.length + ' / 500'
    const pinned = log.scrollHeight - log.clientHeight - log.scrollTop < 42
    input.style.height = 'auto'
    input.style.height = input.scrollHeight + 'px'
    if (pinned) log.scrollTop = log.scrollHeight
  }
  input.disabled = !!chat.loading
  input.oninput = () => {
    chat.draft = input.value
    update()
  }
  update()
  log.scrollTop = log.scrollHeight
  if (!anim) return
  const node = log.lastElementChild
  const words = document.createElement('span')
  words.className = 'words'
  let more
  let written = 0
  function tick() {
    if (!node.isConnected || chat.animation !== anim || !log.closest('dialog[open]')) return
    const { begin, letters, pace } = anim
    let n = reduce.matches
      ? letters.length
      : Math.min(letters.length, Math.floor((performance.now() - begin) / pace) + 1)
    if (n > written) {
      const follow = log.scrollHeight - log.clientHeight - log.scrollTop < 42
      if (!written) {
        node.className = 'line ' + last.role
        node.removeAttribute('role')
        node.removeAttribute('aria-label')
        node.setAttribute('aria-live', 'off')
        words.textContent = last.content
        node.replaceChildren(words)
        more = foldLongLine(node, last)
        if (more) more.hidden = true
        node.setAttribute('aria-label', last.content)
      }
      words.textContent = letters.slice(0, n).join('')
      if (more && words.scrollHeight > words.clientHeight + 1) {
        words.textContent = last.content
        n = letters.length
      }
      if (n === letters.length) {
        if (more) more.hidden = false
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
