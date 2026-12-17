import { $, btn, frame } from './ui.js'
import { illuminate } from './forest.js'
import { createCounselors } from './counselors.js'
import { createLibrary, egyptCredit } from './library.js'

const sheet = $('#sheet')
const screens = new Map([
  ['guide', guide],
  ['close', () => sheet.close()],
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
    '<article><img width="56" src="/assets/lotus.svg" alt=""><h3>과거의 숲에 오신 걸 환영해요</h3>' +
      '<h4>오두막의 고민상담소</h4><p>이집트와 고대 중국, 그리스·로마의 인물에게 말을 걸어 보세요. 연대표의 초상을 누르면 대화가 시작돼요. 연결선을 누르거나 관계별 근거를 선택해 기록을 읽어 보세요. 연도는 생년·활동기나 작품과 사본의 시기를 쓰고, 이름이 겹치지 않게 시대별 간격을 조정했어요. 초상과 상담 말투는 기록을 바탕으로 새로 만들었어요. 인물마다 ‘인물과 기록’에서 근거를 볼 수 있어요.</p>' +
      '<p>AI 역할극은 실제 어록이나 전문 상담과 달라요. 답변을 위해 최근 대화 최대 7개가 OpenAI에 전송돼요. 개인정보는 적지 마세요. 이 사이트는 대화를 서버에 보관하지 않아요. 새로고침하면 대화가 사라져요.</p>' +
      '<h4>그루터기의 지혜의 책</h4><p>마음속으로 고민을 떠올리고 준비가 되면 책을 넘겨 보세요. 고대 이집트·중국·인도·그리스·로마 문헌에서 한 대목을 무작위로 펼쳐요. 출처 쪽에서 판본과 번역을 확인할 수 있어요. 책갈피는 이 브라우저에만 남아요. 상담소가 쉬는 날에도 책은 열려 있어요.</p><p class="credits">이집트 문헌은 독일어판에서 옮겼어요. ' +
      egyptCredit +
      '<br>그 밖의 문헌은 Project Gutenberg, SuttaCentral, The Latin Library의 전자판을 참고했어요.</p></article>',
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
    await illuminate(action)
    if (seq !== ticket) return
  }
  const [key, id] = action.split(':')

  if (!screens.has(key)) {
    if (!['people', 'saved', 'book'].includes(key)) return
    frame('wait', '과거의 숲', '<p role="status">기록을 불러오고 있어요…</p>')
    try {
      const room = await loadRoom(key)
      if (seq !== ticket || !sheet.open) return
      for (const [name, show] of Object.entries(room)) screens.set(name, show)
    } catch {
      if (seq === ticket && sheet.open)
        frame(
          'wait',
          '과거의 숲',
          '<p role="alert">기록을 열지 못했어요.</p>' + btn(key, '다시 불러오기', 'solid'),
        )
      return
    }
  }
  screens.get(key)(id)
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-open]')
  if (target) openPage(target.dataset.open)
  if (e.target === sheet) sheet.close()
})
sheet.addEventListener('close', () => {
  sheet.querySelector('.folio')?.remove()
  ticket++
  delete $('#forest').dataset.destination
})
