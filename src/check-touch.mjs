// Real browser touch events for the sheet and the book. No paid API calls.
import { chromium, devices } from 'playwright-core'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ ...devices['iPhone 13'], deviceScaleFactor: 1 })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/api/**', (r) => r.abort())
  const session = await p.context().newCDPSession(p)
  const touch = (type, x, y) =>
    session.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: x == null ? [] : [{ x, y, id: 1 }],
    })
  const rect = (selector) => p.locator(selector).boundingBox()
  const rest = () =>
    p.waitForFunction(() => document.querySelector('#sheet[open]')?.style.transform === '')
  const closed = () => p.waitForSelector('#sheet[open]', { state: 'detached' })
  await p.goto(process.env.TOUCH_TEST_URL || 'http://localhost:8787/')
  await p.waitForSelector('#gate.ready')
  // Sample the two layers before skipping. The clearing must approach with
  // the tunnel, then cover the screen before the foreground fades away.
  const flight = await p.evaluate(() => {
    const animations = document
      .getAnimations()
      .filter((a) => ['camera', 'path'].includes(a.effect.target.id))
    return [0.38, 0.58, 0.8].map((progress) => {
      for (const a of animations) {
        a.pause()
        a.currentTime = a.effect.getTiming().duration * progress
      }
      const path = document.querySelector('#path')
      const view = document.querySelector('#view').getBoundingClientRect()
      return {
        path: path.getBoundingClientRect().width,
        view: view.width,
        fading: Number(getComputedStyle(path).opacity) < 1,
        covered:
          view.left <= 0 && view.top <= 0 && view.right >= innerWidth && view.bottom >= innerHeight,
      }
    })
  })
  for (const key of ['path', 'view']) {
    assert(flight[0][key] < flight[1][key] && flight[1][key] < flight[2][key], key + ' moves forward')
  }
  assert(flight[2].fading && flight[2].covered, 'no exposed corners during the fade')
  const hut = await rect('.hut')
  await touch('Start', hut.x + hut.width / 2, hut.y + hut.height / 3)
  assert(await p.isVisible('#forest.arrived'), 'a touch skips the flight')
  assert(!(await p.isVisible('#people-hint')), 'skip must not preview hidden artwork')
  await touch('End')
  await delay(200)
  assert(!(await p.isVisible('#sheet')), 'skip must not open a room')
  await p.reload()
  await p.waitForSelector('#gate.ready')
  await p.waitForSelector('#forest.arrived')
  assert(!(await p.isVisible('#gate')), 'the flight ends without a tap')
  for (const place of ['.hut', '.stump']) {
    const art = await rect(place)
    const x = art.x + art.width / 2,
      y = art.y + art.height / 3
    const hint = p.locator(place + ' [role="tooltip"]')
    for (const end of ['End', 'Cancel']) {
      await touch('Start', x, y)
      assert(await hint.isVisible(), 'artwork previews on contact')
      await touch(end)
      assert(!(await hint.isVisible()), 'release hides immediately')
      await delay(150)
      assert.equal(await p.isVisible('#sheet'), false, 'artwork must not enter the room')
    }
  }
  const entry = await rect('.stump span')
  await touch('Start', entry.x + entry.width / 2, entry.y + entry.height / 2)
  await delay(400)
  assert(!(await p.isVisible('#book-hint')), 'holding the label does not preview')
  assert(
    await p.locator('.stump span').evaluate((el) => parseFloat(getComputedStyle(el).scale) < 1),
    'touch-down feedback',
  )
  await touch('End')
  await rest()
  const bar = await rect('.bar')
  const y = bar.y + 24
  const x = 195
  await touch('Start', x, y)
  await touch('Move', x, y + 65)
  assert(Math.abs((await rect('.bar')).y - bar.y - 65) < 2, 'sheet tracks drag')
  await delay(115)
  await touch('End')
  await rest()
  await touch('Start', x, y)
  await touch('Move', x, y - 60)
  const up = bar.y - (await rect('.bar')).y
  assert(up > 0 && up < 35, 'upper edge resists')
  await touch('Cancel')
  await rest()
  // Sample a known frame, so a slow test host cannot miss the moving grab handle.
  const now = Date.now()
  await p.clock.install({ time: now })
  await p.clock.pauseAt(now + 1000)
  await touch('Start', x, y)
  await touch('Move', x, y + 180)
  await delay(110)
  await touch('End')
  await p.clock.runFor(48)
  const current = (await rect('.bar')).y + 30
  assert(current > y + 180)
  await touch('Start', x, current)
  assert(await p.locator('#sheet[data-dragging]').count())
  await p.clock.resume()
  await touch('Move', x, y)
  await touch('End')
  await rest()
  assert(await p.isVisible('.ritual'))
  const cover = await rect('.ritual .cover')
  const cx = cover.x + cover.width * 0.75,
    cy = cover.y + cover.height / 2
  await touch('Start', cx, cy)
  await touch('Move', cx - 54, cy)
  assert.match(await p.locator('.cover div').evaluate((e) => e.style.transform), /rotateY\(-/)
  await touch('Move', cx - 2, cy)
  await touch('End')
  await delay(350)
  assert(await p.isVisible('.ritual'))
  await touch('Start', cx, cy)
  await touch('Move', cx - 88, cy)
  await touch('End')
  await p.waitForSelector('.reader .paper')
  await p.waitForSelector('.folio', { state: 'detached' })
  assert(await p.isVisible('blockquote'))
  console.log('Touch tracking, edge resistance, cancellation, cover reversal and swipe passed')
  const top = (await rect('.bar')).y + 22
  await touch('Start', x, top)
  await touch('Move', x, top + 50)
  await touch('Move', x, top + 95)
  await touch('End')
  await closed()
  await p.tap('[data-open=guide]')
  await rest()
  const guide = await rect('.guide .body')
  await touch('Start', x, guide.y + 300)
  await touch('Move', x, guide.y + 120)
  await touch('End')
  await delay(160)
  assert(await p.isVisible('.guide'))
  await p.keyboard.press('Escape')
  await closed()
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.tap('.stump span')
  await p.tap('.ritual .cover')
  assert(await p.isVisible('blockquote'))
  assert.equal(await p.locator('.folio').count(), 0)
  await p.tap('[data-open=close]')
  await closed()
  assert.deepEqual(errors, [])
  console.log('Flick dismissal, article scroll, reduced motion and cover tap passed')
} finally {
  await browser.close()
}
