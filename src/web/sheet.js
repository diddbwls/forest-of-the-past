import { spring, track, projected, reducedMotion } from './motion.js'

// The dialog stays modal (and grabbable) until the closing spring actually lands.
export function setupSheet(sheet) {
  const shade = document.querySelector('#shade')
  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)')
  let distance,
    sliding,
    grab,
    offset,
    closing = false
  const travel = spring((y) => {
    const progress = Math.max(0, Math.min(1, y / distance))
    const fade = reducedMotion() || !sliding
    shade.style.opacity = 1 - progress
    sheet.style.opacity = fade ? 1 - progress : 1
    sheet.style.transform =
      reducedMotion() || !y
        ? ''
        : sliding
          ? 'translate3d(0,' + y + 'px,0)'
          : 'scale(' + (1 - 0.16 * progress) + ')'
  })

  function show(trigger) {
    if (sheet.open) return
    closing = false
    const origin = trigger?.getBoundingClientRect()
    sheet.showModal()
    const rect = sheet.getBoundingClientRect()
    sliding = phone.matches
    distance = sliding ? rect.height + 16 : 100
    if (origin)
      sheet.style.transformOrigin =
        origin.left +
        origin.width / 2 -
        rect.left +
        'px ' +
        (origin.top + origin.height / 2 - rect.top) +
        'px'
    travel.set(distance)
    travel.to(0)
  }
  function settle() {
    closing = false
    travel.set(0)
    shade.style.opacity = 0
    sheet.close()
  }
  function close(velocity) {
    if (!sheet.open || closing) return
    closing = true
    if (sliding) distance = innerHeight - sheet.offsetTop + 12
    travel.to(distance, settle, velocity, 0.23)
  }
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  sheet.addEventListener('pointerdown', (e) => {
    if (closing && e.target.closest('button, a, input, textarea, select')) {
      closing = false
      travel.to(0)
    }
  })
  track(sheet.querySelector('#shell'), 'y', {
    start(e) {
      if (!phone.matches || !e.target.closest('.bar') || e.target.closest('button')) return false
      closing = false
      grab = travel.stop()
      if (grab === 0) {
        sliding = true
        distance = innerHeight - sheet.offsetTop + 12
      }
      offset = grab
      sheet.dataset.dragging = ''
    },
    move(delta) {
      const y = grab + delta
      offset = y >= 0 ? y : (y * 0.35) / (1 + Math.abs(y) / 95)
      travel.set(offset)
    },
    end({ cancel, moved, velocity }) {
      delete sheet.dataset.dragging
      if (!sheet.open || closing) return
      const threshold = Math.min(distance * 0.4, 160)
      if (moved && !cancel && offset > 8 && projected(offset, velocity) > threshold) close(velocity)
      else travel.to(0, undefined, velocity)
    },
  })
  return { show, close }
}
