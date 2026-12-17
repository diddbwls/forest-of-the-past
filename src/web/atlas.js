import { $, esc, frame, link } from './ui.js'

const sheets = {
  portraits: [
    'imhotep',
    'harkhuf',
    'ptahhotep',
    'sinuhe',
    'hatshepsut',
    'akhenaten',
    'ramesses-ii',
    'nefertari',
    'amenemope',
    'cleopatra-vii',
  ],
  orient: [
    'confucius',
    'yan-hui',
    'zilu',
    'zigong',
    'mencius',
    'xunzi',
    'han-fei',
    'li-si',
    'qin-shi-huang',
    'sima-qian',
    'djoser',
    'pepi-ii',
    'thutmose-iii',
    'nefertiti',
    'tutankhamun',
  ],
  classic: [
    'socrates',
    'plato',
    'aristotle',
    'alexander',
    'xenophon',
    'caesar',
    'antony',
    'augustus',
    'cicero',
    'octavia',
  ],
}
export function portrait(p) {
  const [file, ids] = Object.entries(sheets).find(([, list]) => list.includes(p.id))
  const i = ids.indexOf(p.id),
    rows = ids.length / 5
  return (
    '<span class="face" aria-hidden="true" style="background-image:url(/assets/' +
    file +
    '.webp);background-size:500% ' +
    rows * 100 +
    '%;background-position:' +
    (i % 5) * 25 +
    '% ' +
    (Math.floor(i / 5) * 100) / (rows - 1) +
    '%"></span>'
  )
}

// Columns are staggered in date order. Nearby dates share a column to keep
// all 35 names legible. Rows within each band carry no historical meaning.
export const slots = {
  imhotep: [7, 0],
  djoser: [7, 1],
  harkhuf: [8, 2],
  'pepi-ii': [8, 3],
  ptahhotep: [21, 0],
  sinuhe: [21, 1],
  'thutmose-iii': [23, 2],
  hatshepsut: [23, 3],
  akhenaten: [34, 0],
  nefertiti: [34, 1],
  tutankhamun: [38, 2],
  'ramesses-ii': [39, 3],
  nefertari: [45, 0],
  amenemope: [49, 1],
  'cleopatra-vii': [91, 3],
  confucius: [50, 5],
  zilu: [51, 4],
  'yan-hui': [52, 6],
  zigong: [53, 7],
  mencius: [62, 5],
  xunzi: [70, 6],
  'han-fei': [72, 4],
  'li-si': [73, 7],
  'qin-shi-huang': [76, 5],
  'sima-qian': [78, 6],
  socrates: [54, 9],
  xenophon: [56, 8],
  plato: [58, 10],
  aristotle: [61, 11],
  alexander: [67, 9],
  cicero: [78, 8],
  caesar: [82, 10],
  antony: [84, 11],
  octavia: [88, 9],
  augustus: [91, 8],
}
const bands = [
  [
    '이집트',
    '고대 이집트',
    'M1 24 16 6 31 24Z M16 6 21 24 M26 18 35 9 47 24H31 M35 9 39 24 M34 4a2 2 0 1 0 .1 0',
  ],
  [
    '동양',
    '고대 중국',
    'M4 24H44 M10 23V14 M38 23V14 M21 23V15H27V23 M6 14Q16 13 24 6Q32 13 42 14Z M24 6V2 M6 14 2 11 M42 14 46 11',
  ],
  ['서양', '그리스·로마', 'M4 25H44 M7 22H41 M7 10 24 2 41 10Z M11 13V20 M20 13V20 M28 13V20 M37 13V20'],
]
const indirect = new Set(['사상 계승', '후대의 기록', '대화편의 영향', '정책 전환', '학설 비판'])
const ticks = [
  [7, '27–23'],
  [22, '19–15'],
  [38, '14–13'],
  [53, '7–5'],
  [69, '4–3'],
  [87, '2–1'],
]
const locations = Object.fromEntries(
  Object.entries(slots).map(([id, [x, row]]) => [id, [x * 10, (row + 0.5) * 50 - 6]]),
)
const bend = {
  'confucius:zigong': -146,
  'xunzi:han-fei': -22,
  'han-fei:li-si': -24,
  'plato:cicero': -75,
  'antony:cleopatra-vii': 165,
  'caesar:cleopatra-vii': -14,
  'augustus:cleopatra-vii': 38,
  'cicero:antony': -53,
  'caesar:augustus': -22,
  'antony:augustus': 58,
  'antony:octavia': 9,
  'akhenaten:tutankhamun': 105,
}
function curve({ from, to }) {
  const [x, y] = locations[from],
    [tx, ty] = locations[to]
  const key = from + ':' + to
  if (Math.abs(ty - y) === 50 && Math.abs(tx - x) <= 60) {
    // Route short links around the names, even when the two dates coincide.
    const right = [
      'djoser:imhotep',
      'hatshepsut:thutmose-iii',
      'confucius:zilu',
      'zigong:yan-hui',
      'octavia:augustus',
      'caesar:antony',
      'sima-qian:qin-shi-huang',
      'xunzi:li-si',
      'plato:aristotle',
    ]
    const d = right.includes(key) ? 68 : -68
    return 'M' + x + ' ' + y + ' C' + (x + d) + ' ' + y + ' ' + (tx + d) + ' ' + ty + ' ' + tx + ' ' + ty
  }
  const n = bend[key] ?? 0
  return (
    'M' + x + ' ' + y + ' Q' + ((x + tx) / 2 + n) + ' ' + ((y + ty) / 2 + n * 0.14) + ' ' + tx + ' ' + ty
  )
}
let zoom = 1,
  lastId = null
export function atlas(people, relations) {
  const byId = new Map(people.map((p) => [p.id, p]))
  const person = (p) => {
    const [x, row] = slots[p.id]
    const id = esc(p.id)
    return `<button class="person" data-person="${id}" data-open="person:${id}"
      style="left:${x}%;top:${((row + 0.5) * 100) / 12}%"
      aria-label="${esc(p.name + ' · ' + p.years + ' · 상담하기')}">${portrait(p)}<b>${esc(p.name)}</b></button>`
  }
  const band = ([region, title, path], i) => `
    <section class="civil civ${i}" aria-label="${title}">
      <div class="civilTitle">
        <svg viewBox="0 0 48 28"><path d="${path}"/></svg><strong>${title}</strong>
      </div>
      ${people
        .filter((p) => p.region === region)
        .map(person)
        .join('')}
    </section>`
  const label = (r) => esc(byId.get(r.from).name + ' · ' + byId.get(r.to).name + ' — ' + r.label)
  const branch = (r, i) => {
    const path = curve(r)
    return `<g class="branch ${indirect.has(r.label) ? 'indirect' : ''}" data-edge="${i}">
       <path d="${path}"/><path class="wire" vector-effect="non-scaling-stroke" d="${path}"/>
    </g>`
  }
  const scale = ticks.map(([pos, year]) => `<span style="left:${pos}%">${year}세기</span>`).join('')
  const options = relations.map((r, i) => `<option value="${i}">${label(r)}</option>`).join('')
  frame(
    'gallery',
    '고민상담소',
    `
    <div class="mapTools">
      <div><b>인물 관계도</b><small>기원전 · 시대별 간격 조정</small></div>
      <div class="mapZoom">
        <button id="shrink" aria-label="축소">−</button>
        <button id="fit">전체</button>
        <button id="grow" aria-label="확대">＋</button>
      </div>
    </div>
    <div class="mapPane">
      <div class="chart">
        <div class="dates">${scale}</div>
        <div class="plot">
          ${bands.map(band).join('')}
          <svg class="relations" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
            ${relations.map(branch).join('')}
          </svg>
        </div>
      </div>
    </div>
    <div class="mapFoot">
      <div class="mapKey"><span>인물 관계</span><span>사상·기록·정책</span></div>
      <select id="edges" aria-label="관계별 근거"><option value="">관계별 근거 보기</option>${options}</select>
    </div>
    <div class="inspect" aria-live="polite"></div>`,
  )

  const pane = $('.mapPane'),
    select = $('#edges'),
    inspect = $('.inspect')
  const nodes = [...pane.querySelectorAll('.person')],
    wires = [...pane.querySelectorAll('.branch')]
  const dim = (visible, lit) => {
    nodes.forEach((n) => n.classList.toggle('faint', !!visible && !visible.has(n.dataset.person)))
    wires.forEach((w, i) => {
      w.classList.toggle('lit', !!lit?.(i))
      w.classList.toggle('faint', !!visible && !lit?.(i))
    })
  }
  function record() {
    if (select.value === '') {
      dim()
      inspect.textContent = '인물을 누르면 바로 대화가 시작돼요. 연결선을 누르면 기록을 읽을 수 있어요.'
      return
    }
    const r = relations[+select.value]
    dim(new Set([r.from, r.to]), (i) => i === +select.value)
    inspect.innerHTML =
      '<strong>' +
      label(r) +
      '</strong> ' +
      esc(r.detail) +
      ' ' +
      link(r.url, r.title) +
      ' <button id="unpin" aria-label="관계 선택 해제">×</button>'
    $('#unpin').onclick = () => {
      select.value = ''
      record()
      select.focus()
    }
  }
  const describe = (id) => {
    const p = byId.get(id)
    const related = new Set([id])
    const incident = (r) => r.from === id || r.to === id
    for (const r of relations.filter(incident)) {
      related.add(r.from)
      related.add(r.to)
    }
    dim(related, (i) => incident(relations[i]))
    inspect.innerHTML =
      '<strong>' + esc(p.name) + '</strong> ' + esc([p.years, p.era, p.role].join(' · '))
  }
  const applyZoom = () => {
    pane.style.setProperty('--zoom', zoom)
    $('#grow').disabled = zoom >= 2.5
    $('#shrink').disabled = zoom <= 1
  }
  function change(z) {
    const x = (pane.scrollLeft + pane.clientWidth / 2) / pane.scrollWidth
    const y = (pane.scrollTop + pane.clientHeight / 2) / pane.scrollHeight
    zoom = Math.max(1, Math.min(z, 2.5))
    applyZoom()
    pane.scrollLeft = x * pane.scrollWidth - pane.clientWidth / 2
    pane.scrollTop = y * pane.scrollHeight - pane.clientHeight / 2
  }
  $('#fit').onclick = () => change(1)
  $('#grow').onclick = () => change(zoom + 0.5)
  $('#shrink').onclick = () => change(zoom - 0.5)
  for (const node of nodes) {
    const show = () => describe(node.dataset.person)
    node.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') show()
    }
    node.onpointerleave = record
    node.onfocus = show
    node.onblur = record
    node.onclick = () => {
      lastId = node.dataset.person
    }
  }
  select.onchange = record
  for (const w of wires)
    w.onclick = () => {
      select.value = select.value === w.dataset.edge ? '' : w.dataset.edge
      record()
    }
  applyZoom()
  record()
  if (lastId && zoom > 1)
    pane
      .querySelector('[data-person="' + lastId + '"]')
      .scrollIntoView({ block: 'center', inline: 'center' })
}
