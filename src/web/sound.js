import { $ } from './ui.js'

const audio = $('#ambience')
const button = $('#soundBtn')
const notice = $('#soundNotice')
const gestures = ['touchend', 'click', 'keydown']
let enabled = true
let attempt = 0

function showPlaying(on) {
  button.setAttribute('aria-pressed', String(on))
  button.querySelector('use').setAttribute('href', on ? '#sound' : '#mute')
  button.querySelector('span').textContent = on ? '소리 끄기' : '소리 켜기'
}

function start(explicit = false) {
  const id = ++attempt
  notice.textContent = ''
  if (audio.error) audio.load()
  // Call play synchronously inside the gesture. Safari can reject the initial
  // attempt even when this exact same file can be played on a tap.
  audio.play().catch((error) => {
    if (id !== attempt || !enabled || error.name === 'AbortError') return
    showPlaying(false)
    if (explicit || error.name !== 'NotAllowedError')
      notice.textContent = '숲 소리를 재생하지 못했어요. 스피커 버튼을 다시 눌러 주세요.'
  })
}

audio.addEventListener('playing', () => {
  if (!enabled || audio.paused) return
  for (const event of gestures) document.removeEventListener(event, unlock, true)
  notice.textContent = ''
  showPlaying(true)
})
audio.addEventListener('pause', () => {
  if (audio.paused) showPlaying(false)
})
audio.addEventListener('error', () => showPlaying(false))

button.addEventListener('click', () => {
  enabled = audio.paused
  if (enabled) start(true)
  else {
    attempt++
    audio.pause()
    showPlaying(false)
    notice.textContent = ''
  }
})

function unlock(event) {
  if (!enabled || !audio.paused || button.contains(event.target)) return
  if (event.type === 'keydown' && (event.repeat || event.metaKey || event.ctrlKey || event.altKey))
    return
  start()
}
for (const event of gestures) {
  document.addEventListener(event, unlock, { capture: true, passive: true })
}
start()
