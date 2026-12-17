import { $, btn, esc, frame, icon, link } from './ui.js'
import { fanPages } from './folio.js'

export const egyptCredit =
  'Peter Dils 편집 · Simon D. Schweitzer 변환 · ' +
  link('https://github.com/simondschweitzer/aed-tei', 'AED-TEI (2019)') +
  ' · ' +
  link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')
const sources = (c) =>
  '<p class="credits">' +
  (c.language === 'de' ? egyptCredit : esc(c.credit)) +
  '<br>' +
  esc(c.edition) +
  '에서 고른 대목을 한국어로 옮겼어요. 번역과 오늘의 해석은 AI가 작성했고 전문가 감수 전이에요.</p>'

export function createLibrary(cards) {
  const byId = new Map(cards.map((card) => [card.id, card]))
  const recent = []
  let current,
    saved = [],
    fromSaved = false,
    memoryOnly = false
  try {
    const v = JSON.parse(localStorage.getItem('forest:saved') || '[]')
    if (Array.isArray(v)) saved = [...new Set(v)].filter((id) => byId.has(id))
  } catch {
    memoryOnly = true
  }
  function prepare() {
    frame(
      'ritual',
      '지혜의 책',
      '<article><div class="cover"><div><img src="/assets/lotus.svg" alt=""><i></i>' +
        icon('star') +
        '</div></div>' +
        '<h3>고민을 마음속으로<br>떠올려 보세요.</h3><p>준비가 되면 지혜의 책을 넘겨 보세요.</p>' +
        btn('reveal', '책장 넘기기 ' + icon('next'), 'solid') +
        '</article>',
    )
  }
  function draw() {
    const sheet = $('#sheet.ritual[open]')
    if (!sheet) return
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
    const cover = $('.cover'),
      origin = cover.getBoundingClientRect(),
      oldDialog = sheet.getBoundingClientRect()
    fromSaved = false
    const pool = cards.filter((c) => !recent.includes(c))
    current = pool[Math.floor(Math.random() * pool.length)]
    recent.push(current)
    if (recent.length > Math.min(12, cards.length - 1)) recent.shift()
    book()
    if (animate) fanPages(sheet, origin, oldDialog, cover)
  }
  function markLabel() {
    const on = saved.includes(current.id)
    $('#mark').innerHTML = icon('bookmark') + (on ? '책갈피 해제' : '책갈피')
    $('#mark').setAttribute('aria-pressed', String(on))
    $('#saveNote').textContent = memoryOnly ? '이 창에서만 저장할 수 있어요.' : ''
  }
  function book() {
    const c = current
    frame(
      'reader',
      '지혜의 책',
      `
      <div class="spread">
        <article class="leaf left">
          <small>${esc(c.region)} · ${esc(c.topic)}</small>
          <img src="/assets/lotus.svg" width="64" alt="">
          <blockquote>${esc(c.text)}</blockquote>
        </article>
        <article class="leaf right">
          <small>이 구절의 출처</small>
          <h3>『${esc(c.work)}』</h3>
          <cite>${esc(c.witness)}<br>${esc(c.location)}</cite>
          <div class="sourceDetail">${esc(c.credit)}<br>${link(c.source, '해당 구절 확인')}</div>
          ${btn('source', '문헌과 번역 보기')}
        </article>
      </div>
      <div class="booknav">
        <button id="mark" data-open="mark"></button>
        ${btn('book', '다른 고민 떠올리기' + icon('next'), 'turn')}
      </div>
      <small id="saveNote" role="status"></small>`,
      fromSaved ? 'saved' : '',
    )
    markLabel()
  }
  function source() {
    const c = current
    const glyphs = c.hieroglyphs
      ? `<h4>상형문자 부호</h4><p class="glyphs">${esc(c.hieroglyphs)}</p>`
      : ''
    const transliteration = c.transliteration
      ? `<h4>고대 이집트어를 옮겨 쓴 표기</h4><p>${esc(c.transliteration)}</p>`
      : ''
    frame(
      'guide',
      '문헌과 번역',
      `
      <article>
        <h3>${esc(c.work)} ${esc(c.location)}</h3>
        ${glyphs}
        ${transliteration}
        <h4>${esc(c.edition)}</h4>
        <p class="passage" lang="${esc(c.language)}">${esc(c.original)}</p>
        <h4>한국어 번역</h4><p>${esc(c.text)}</p>
        <h4>오늘의 해석 · 창작</h4><p>${esc(c.interpretation)}</p>
        ${link(c.source, '판본의 해당 구절')}
        ${sources(c)}
      </article>`,
      'reading',
    )
  }

  function bookmarks() {
    const list = saved.map((id) => byId.get(id)).filter(Boolean)
    frame(
      'saved',
      '책갈피',
      (list.length
        ? '<div class="saves">' +
          list
            .map((c) =>
              btn(
                'savedCard:' + c.id,
                '<small>' + esc(c.topic) + '</small>' + esc(c.text) + icon('next'),
                'savedItem',
              ),
            )
            .join('') +
          '</div>'
        : '<div class="empty">' +
          icon('bookmark') +
          '<h3>아직 꽂아 둔 책갈피가 없어요.</h3><p>다시 읽고 싶은 구절에 책갈피를 꽂아 보세요.</p></div>') +
        btn('book', '지혜의 책 펼치기', 'solid'),
    )
  }

  function mark() {
    saved = saved.includes(current.id) ? saved.filter((x) => x !== current.id) : [current.id, ...saved]
    try {
      localStorage.setItem('forest:saved', JSON.stringify(saved))
    } catch {
      memoryOnly = true
    }
    markLabel()
  }

  function savedCard(id) {
    current = byId.get(id)
    fromSaved = true
    book()
  }
  return { book: prepare, reveal: draw, reading: book, saved: bookmarks, source, mark, savedCard }
}
