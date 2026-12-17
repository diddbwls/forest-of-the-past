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

export function frame(type, title, body, back = '') {
  const sheet = $('#sheet'),
    shell = $('#shell')
  sheet.querySelector('.folio')?.remove()

  sheet.className = type
  const backButton = back
    ? '<button data-open="' + esc(back) + '" aria-label="뒤로">' + icon('back') + '</button>'
    : '<i></i>'
  shell.innerHTML = `
    <div class="bar">
      ${backButton}
      <h2 id="title" tabindex="-1">${esc(title)}</h2>
      <button aria-label="숲으로 돌아가기" data-open="close">${icon('close')}</button>
    </div>
    <div class="body">${body}</div>`
  if (!sheet.open) sheet.showModal()
  $('#title').focus({ preventScroll: true })
}
