import { reducedMotion } from './motion.js'
import { setupSheet } from './sheet.js'

let controller, trigger
export function anchor(element) {
  trigger = element
}
export function closeSheet() {
  controller?.close()
}

// Query lazily so non-DOM helpers can also be used by the data tests.
export const $ = (selector) => document.querySelector(selector)
export const icon = (n) => '<svg aria-hidden="true"><use href="#' + n + '"/></svg>'
export const esc = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const link = (url, label) =>
  '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>'
export const btn = (key, label, cls = 'text') =>
  '<button class="' + cls + '" data-open="' + esc(key) + '">' + label + '</button>'

export function frame(type, title, body, back = '', heading = '') {
  const sheet = $('#sheet'),
    shell = $('#shell')
  sheet.querySelector('.folio')?.remove()

  const previous = sheet.open && sheet.className
  sheet.className = type
  const backButton = back
    ? '<button data-open="' + esc(back) + '" aria-label="뒤로">' + icon('back') + '</button>'
    : '<i></i>'
  shell.innerHTML = `
    <div class="bar">
      ${backButton}
      ${heading || `<h2 id="title" tabindex="-1">${esc(title)}</h2>`}
      <button aria-label="숲으로 돌아가기" data-open="close">${icon('close')}</button>
    </div>
    <div class="body">${body}</div>`
  controller ??= setupSheet(sheet)
  controller.show(trigger)
  if (previous && previous !== 'wait' && type !== 'reader' && !reducedMotion()) {
    const direction = trigger?.closest('.bar') ? -1 : 1
    shell.querySelector('.body').animate(
      [
        { opacity: 0.35, transform: 'translateX(' + direction * 14 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 200, easing: 'cubic-bezier(.2,.75,.22,1)' },
    )
  }
  $('#title').focus({ preventScroll: true })
}
