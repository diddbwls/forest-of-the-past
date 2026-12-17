import { pressFeedback } from './motion.js'
import { $, btn, frame, anchor, closeSheet } from './ui.js'
import { illuminate } from './forest.js'
import { createCounselors } from './counselors.js'
import { createLibrary, egyptCredit } from './library.js'

pressFeedback()
const sheet = $('#sheet')
const screens = new Map([
  ['guide', guide],
  ['close', closeSheet],
])

async function load(name) {
  const res = await fetch('/data/' + name + '.json')
  if (!res.ok) throw Error()
  return res.json()
}

function guide() {
  frame(
    'guide',
    '숲 안내',
    `<article class="forest-guide">
      <img width="56" src="/assets/lotus.svg" alt="">
      <h3>과거의 숲에 오신 걸 환영해요</h3>
      <p class="conversation-badge">이 숲은 대화를 보관하지 않아요. 새로고침하면 고민과 함께 사라집니다.</p>

      <h4>오두막의 고민상담소</h4>
      <ul>
        <li>연대표에서 인물을 누르고 고민을 털어놓아 보세요.</li>
        <li>두 인물을 잇는 선을 눌러 관계를 살펴보세요.</li>
        <li>‘인물과 기록’에서 상담자의 이야기를 읽어 보세요.</li>
      </ul>

      <h4>그루터기의 지혜의 책</h4>
      <ul>
        <li>고대 이집트, 중국, 인도, 그리스, 로마에서 전해 내려온 지혜가 담겨 있어요.</li>
        <li>마음속으로 고민을 하나 떠올려 보세요.</li>
        <li>준비가 되면 ‘책장 넘기기’를 눌러 한 구절과 그 출처를 확인해 보세요.</li>
        <li>마음에 닿는 구절에는 책갈피를 꽂아 두세요.</li>
      </ul>
      <p class="credits">${egyptCredit}<br>그 밖의 출처는 각 구절의 ‘문헌과 번역 보기’에서 확인할 수 있어요.</p>
    </article>`,
  )
}

// The first click loads only the selected room's data. Keep its state until page reload.
async function loadRoom(key) {
  if (key === 'people') {
    const [people, relations] = await Promise.all([load('personas'), load('relations')])
    return createCounselors(people, relations)
  }
  return createLibrary(await load('cards'))
}

// A later click or closing the dialog cancels outstanding navigation.
let ticket = 0
async function openPage(action) {
  const seq = ++ticket
  if (!sheet.open && ['people', 'book'].includes(action)) {
    illuminate(action)
  }
  const [key, id] = action.split(':')

  if (!screens.has(key)) {
    if (!['people', 'saved', 'book'].includes(key)) return
    // Don't flash a loading sheet for cached or fast responses.
    const waiting = setTimeout(() => {
      if (seq === ticket) frame('wait', '과거의 숲', '<p role="status">기록을 불러오고 있어요…</p>')
    }, 180)
    try {
      const room = await loadRoom(key)
      if (seq !== ticket) return
      for (const [name, show] of Object.entries(room)) screens.set(name, show)
    } catch {
      if (seq === ticket)
        frame(
          'wait',
          '과거의 숲',
          '<p role="alert">기록을 열지 못했어요.</p>' + btn(key, '다시 불러오기', 'solid'),
        )
      return
    } finally {
      clearTimeout(waiting)
    }
  }
  screens.get(key)(id)
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-open]')
  if (target) {
    anchor(target)
    openPage(target.dataset.open)
  }
  if (e.target === sheet) closeSheet()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.open) {
    ticket++
    delete $('#forest').dataset.destination
  }
})
sheet.addEventListener('close', () => {
  if (sheet.open) return
  sheet.querySelector('.folio')?.remove()
  ticket++
  delete $('#forest').dataset.destination
})
