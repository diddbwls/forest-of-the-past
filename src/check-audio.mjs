// Integration test only. No counseling requests or system audio settings.
import { webkit, devices } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await webkit.launch()
try {
  for (const firstTap of ['#soundBtn', '.hut', '.stump', '.hut span', '.stump span', '#forest']) {
    const page = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' })
    page.setDefaultTimeout(8000)
    const button = page.locator('#soundBtn')
    const audio = page.locator('#ambience')
    const expectPlayback = async () => {
      await page.waitForSelector('#soundBtn[aria-pressed=true]')
      const time = await audio.evaluate((a) => a.currentTime)
      await page.waitForFunction((before) => {
        const player = document.querySelector('#ambience')
        return !player.paused && !player.muted && player.volume > 0 && player.currentTime > before + 0.15
      }, time)
    }

    // Enforce a rejected first attempt even if the runner allows autoplay.
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        HTMLMediaElement.prototype.play = play
        return Promise.reject(new DOMException('Tap required', 'NotAllowedError'))
      }
    })
    await page.goto(process.env.AUDIO_TEST_URL || 'http://localhost:8787/')
    await page.waitForSelector('#forest.arrived')
    assert.equal(await button.getAttribute('aria-pressed'), 'false')
    if (firstTap === '#forest') await page.touchscreen.tap(190, 158)
    else await page.locator(firstTap).tap()
    await expectPlayback()
    if (['.hut', '.stump'].includes(firstTap)) {
      assert(!(await page.isVisible('[role=tooltip]')))
      assert(!(await page.isVisible('#sheet')))
    }
    if (firstTap.endsWith(' span')) {
      await page.locator('dialog[open] [data-open=close]').first().tap()
    }
    await button.tap()
    await page.waitForSelector('#soundBtn[aria-pressed=false]')
    await page.touchscreen.tap(190, 158)
    assert(await audio.evaluate((a) => a.paused && a.loop))
    await button.tap()
    await expectPlayback()
    await page.close()
    console.log('WebKit touch playback, pause and restart passed:', firstTap)
  }
} finally {
  await browser.close()
}
